import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { ownerApiGuard } from "@/lib/owner-access";
import { readProfile, saveProfile, profileCacheTag, ProfileConflictError } from "@/lib/profile-store";
import { PROFILE_FIELDS, validateContentField, type ProfileField } from "@/lib/site-content";
import { readLimitedJson } from "@/lib/request-json";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  try { return NextResponse.json(await readProfile(true), { headers }); }
  catch { return NextResponse.json({ error: "Profile storage is unavailable. Please try again." }, { status: 503, headers }); }
}

export async function PATCH(request: Request) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;
  let body: unknown;
  try { body = await readLimitedJson(request, 65_536); }
  catch { return NextResponse.json({ error: "Invalid or oversized request." }, { status: 400, headers }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request." }, { status: 400, headers });
  const input = body as Record<string, unknown>;
  if (Object.keys(input).some((key) => !["version", "patch"].includes(key)) || !Number.isSafeInteger(input.version) || Number(input.version) < 0 ||
    !input.patch || typeof input.patch !== "object" || Array.isArray(input.patch)) return NextResponse.json({ error: "A valid version and profile patch are required." }, { status: 400, headers });
  const patch: Partial<Record<ProfileField, string>> = {};
  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(input.patch)) {
    if (!PROFILE_FIELDS.includes(key as ProfileField) || typeof value !== "string") return NextResponse.json({ error: "Only supported profile text fields can be changed." }, { status: 400, headers });
    const field = key as ProfileField;
    const trimmed = value.trim();
    const error = validateContentField(field, trimmed);
    if (error) fields[field] = error;
    patch[field] = trimmed;
  }
  if (Object.keys(fields).length) return NextResponse.json({ error: "Please check the highlighted fields.", fields }, { status: 400, headers });
  if (!Object.keys(patch).length) return NextResponse.json({ error: "No changes provided." }, { status: 400, headers });
  try {
    const saved = await saveProfile(patch, Number(input.version));
    let warning: string | undefined;
    try {
      // Explicit immediate expiration for read-after-save, without deprecated one-argument revalidation.
      revalidateTag(profileCacheTag(), { expire: 0 });
      revalidatePath("/", "layout");
    } catch { warning = "Saved. Public cache refresh is delayed; your changes may take a few minutes to appear."; }
    return NextResponse.json({ ...saved, ...(warning ? { warning } : {}) }, { headers });
  } catch (error) {
    const conflict = error instanceof ProfileConflictError;
    return NextResponse.json({ error: conflict ? error.message : "Couldn't save the profile. Your edits are still here; please try again." }, { status: conflict ? 409 : 503, headers });
  }
}
