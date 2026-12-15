import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function hasOwnerSession() {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function requireOwnerPage() {
  if (!(await hasOwnerSession())) redirect("/?access=code");
}

export function isSameOrigin(request: Request): boolean {
  try {
    const expected = process.env.OWNER_APP_ORIGIN;
    const url = new URL(request.url);
    if (!expected && (process.env.NODE_ENV === "production" ||
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return false;
    const origin = expected || url.origin;
    return new URL(origin).origin === origin && request.headers.get("origin") === origin &&
      request.headers.get("sec-fetch-site") !== "cross-site";
  } catch { return false; }
}

export async function ownerApiGuard(request?: Request) {
  if (!(await hasOwnerSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (request && !isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  return null;
}
