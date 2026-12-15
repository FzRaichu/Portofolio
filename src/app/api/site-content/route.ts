import { NextResponse } from "next/server";
import { getSiteContent } from "@/lib/kv";

// Existing clients retain the public content endpoint; all writes use the same
// owner/origin/field/version checks as Studio. Contact editing is a later feature.
export { PATCH } from "@/app/api/studio/profile/route";

export async function GET() {
  return NextResponse.json(await getSiteContent(), { headers: { "Cache-Control": "no-store" } });
}
