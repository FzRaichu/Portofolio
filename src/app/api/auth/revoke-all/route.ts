import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";
import { LEGACY_SESSION_COOKIE, revokeSession, SESSION_COOKIE } from "@/lib/session";
import { OWNER_ENTRY_COOKIE } from "@/lib/owner-entry";
import { markCodeDialog } from "@/lib/code-dialog-server";

export async function POST(request: Request) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;
  try {
    if (!(await revokeSession((await cookies()).get(SESSION_COOKIE)?.value, true))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    for (const name of [SESSION_COOKIE, LEGACY_SESSION_COOKIE, OWNER_ENTRY_COOKIE]) res.cookies.set(name, "", { path: "/", httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 0 });
    return markCodeDialog(res);
  } catch {
    return NextResponse.json({ error: "Couldn't revoke sessions. Please try again." }, { status: 503 });
  }
}
