import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/owner-access";
import { LEGACY_SESSION_COOKIE, revokeSession, SESSION_COOKIE } from "@/lib/session";
import { OWNER_ENTRY_COOKIE } from "@/lib/owner-entry";
import { markCodeDialog } from "@/lib/code-dialog-server";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    await revokeSession((await cookies()).get(SESSION_COOKIE)?.value);
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    for (const name of [SESSION_COOKIE, LEGACY_SESSION_COOKIE, OWNER_ENTRY_COOKIE]) {
      res.cookies.set(name, "", { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 0 });
    }
    return markCodeDialog(res);
  } catch {
    // Preserve the cookie on failure so revocation can be retried honestly.
    return NextResponse.json({ error: "Couldn't revoke this session. Please try again." }, { status: 503 });
  }
}
