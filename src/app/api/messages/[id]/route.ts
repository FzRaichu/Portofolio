import { NextResponse } from "next/server";
import { deleteMessage, updateMessage } from "@/lib/messages";
import { ownerApiGuard } from "@/lib/owner-access";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { read, priority } = (body ?? {}) as {
    read?: unknown;
    priority?: unknown;
  };

  const patch: { read?: boolean; priority?: boolean } = {};
  if (typeof read === "boolean") patch.read = read;
  if (typeof priority === "boolean") patch.priority = priority;

  const next = await updateMessage(id, patch);
  if (!next) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  return NextResponse.json(next);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;

  const { id } = await params;
  await deleteMessage(id);
  return NextResponse.json({ ok: true });
}
