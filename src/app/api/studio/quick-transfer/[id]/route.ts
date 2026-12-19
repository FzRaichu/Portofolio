import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";
import { transferAccess, transferFileResponse, validateTransferUrl, TransferError } from "@/lib/quick-transfer";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  try {
    const { id } = await params;
    const item = await transferAccess(id);
    if (item.kind === "file") return await transferFileResponse(id);
    const response = NextResponse.redirect(validateTransferUrl(item.url));
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof TransferError ? error.message : "Couldn't open this transfer. Please try again." }, {
      status: error instanceof TransferError ? error.status : 503, headers: { "Cache-Control": "private, no-store" },
    });
  }
}
