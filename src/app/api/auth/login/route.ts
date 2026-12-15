import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { createSessionToken, credentialVersion, getOwnerPasswordHash, LEGACY_SESSION_COOKIE, ownerScope, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/session";
import { ownerRpc } from "@/lib/owner-db";
import { isSameOrigin } from "@/lib/owner-access";
import { verifyOwnerPassword } from "@/lib/owner-password.mjs";
import { hasOwnerEntry, OWNER_ENTRY_COOKIE } from "@/lib/owner-entry";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  if (!(await hasOwnerEntry())) return NextResponse.json({ error: "Enter your owner code first." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  try {
    const scope = ownerScope();
    credentialVersion();
    const identity = process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown"
      : "local";
    const allowed = await ownerRpc<boolean>("owner_login_attempt", {
      p_identity: createHash("sha256").update(identity).digest("hex"), p_scope: scope,
    });
    if (allowed !== true) return NextResponse.json({ error: "Too many attempts. Please wait five minutes." }, {
      status: 429, headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
    if (Number(request.headers.get("content-length")) > 2048) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    const reader = request.body?.getReader();
    let length = 0;
    const chunks: Uint8Array[] = [];
    if (!reader) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 2048) {
        await reader.cancel();
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
      }
      chunks.push(value);
    }
    let body: unknown;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
    if (!body || typeof body !== "object" || Array.isArray(body) ||
      !("password" in body) || typeof body.password !== "string" || Buffer.byteLength(body.password, "utf8") > 256) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    if (!(await verifyOwnerPassword(body.password, getOwnerPasswordHash()))) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }
    const token = await createSessionToken();
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_MAX_AGE_SECONDS,
    });
    res.cookies.set(LEGACY_SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    res.cookies.set(OWNER_ENTRY_COOKIE, "", { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 0 });
    return res;
  } catch {
    return NextResponse.json({ error: "Login is temporarily unavailable. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
