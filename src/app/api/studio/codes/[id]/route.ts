import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";
import { readCode, writeCode, hyperlinkInput, codeId, codeVersion, CodeError } from "@/lib/studio-codes";
import { codeHeaders, codeFailure } from "@/lib/studio-codes-api";
import { readLimitedJson } from "@/lib/request-json";

type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, context: Context) {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  try { return NextResponse.json(await readCode((await context.params).id), { headers: codeHeaders }); }
  catch (error) { return codeFailure(error); }
}
async function mutate(request: Request, context: Context, deleting: boolean) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;
  try {
    const id = codeId((await context.params).id);
    let body: unknown;
    try { body = await readLimitedJson(request, 16_384); }
    catch { throw new CodeError("Invalid or oversized request."); }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new CodeError("Invalid request.");
    const input = body as Record<string, unknown>;
    const version = codeVersion(input.version);
    if (deleting && Object.keys(input).some(key => key !== "version")) throw new CodeError("Only a version is accepted for deletion.");
    const saved = await writeCode(deleting ? "delete" : "update", deleting ? undefined : hyperlinkInput(input, true), id, version);
    return NextResponse.json(deleting ? { deleted: true } : saved, { headers: codeHeaders });
  } catch (error) { return codeFailure(error); }
}
export async function PATCH(request: Request, context: Context) { return mutate(request, context, false); }
export async function DELETE(request: Request, context: Context) { return mutate(request, context, true); }
