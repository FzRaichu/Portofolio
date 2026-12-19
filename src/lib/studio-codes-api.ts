import "server-only";
import { NextResponse } from "next/server";
import { CodeError } from "@/lib/studio-codes";
export const codeHeaders = { "Cache-Control": "private, no-store" };
export function codeFailure(error: unknown) {
  const known = error instanceof CodeError;
  return NextResponse.json({ error: known ? error.message : "Code storage is unavailable. Reload saved data before retrying.",
    ...(known && error.fields ? { fields: error.fields } : {}) }, { status: known ? error.status : 503, headers: codeHeaders });
}
