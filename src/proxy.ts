import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { OWNER_ENTRY_COOKIE, verifyOwnerEntryToken } from "@/lib/owner-entry";
import { redirectToCodeDialog } from "@/lib/code-dialog-server";

export async function proxy(request: NextRequest) {
  const isOwner = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = request.nextUrl.pathname === "/owner/login";
  if (isLogin && isOwner) return NextResponse.redirect(new URL("/studio", request.url));
  if (!isOwner) {
    if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    if (!isLogin || !(await verifyOwnerEntryToken(request.cookies.get(OWNER_ENTRY_COOKIE)?.value))) {
      return redirectToCodeDialog(request.url);
    }
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

// Pages and APIs also check the server-side session near their data access.
export const config = { matcher: ["/studio/:path*", "/api/studio/:path*", "/owner/login"] };
