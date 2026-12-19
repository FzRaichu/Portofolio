import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";

export async function GET() {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  return NextResponse.json({ owner: true }, { headers: { "Cache-Control": "private, no-store" } });
}
