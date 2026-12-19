import { NextResponse } from "next/server";
import { getMessages } from "@/lib/messages";
import { ownerApiGuard } from "@/lib/owner-access";

export async function GET() {
  const denied = await ownerApiGuard();
  if (denied) return denied;

  const messages = await getMessages();
  return NextResponse.json(messages, { headers: { "Cache-Control": "private, no-store" } });
}
