import "server-only";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { CODE_DIALOG_COOKIE, CODE_DIALOG_MAX_AGE } from "@/lib/code-dialog";

/** A short-lived, browser-readable UI marker. It grants no authentication. */
export function markCodeDialog(response: NextResponse) {
  response.cookies.set(CODE_DIALOG_COOKIE, randomUUID(), {
    path: "/", maxAge: CODE_DIALOG_MAX_AGE, sameSite: "lax",
    secure: process.env.NODE_ENV === "production", httpOnly: false,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export function redirectToCodeDialog(requestUrl: string) {
  return markCodeDialog(NextResponse.redirect(new URL("/", requestUrl)));
}
