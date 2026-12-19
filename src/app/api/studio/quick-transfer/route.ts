import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";
import { readLimitedJson } from "@/lib/request-json";
import { readTransfer, prepareTransfer, completeTransfer, saveTransferLink, clearTransfer, abandonTransfer, validateTransferId, TransferError } from "@/lib/quick-transfer";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
function failure(error: unknown) {
  return NextResponse.json({ error: error instanceof TransferError ? error.message : "Quick Transfer is unavailable. Refresh to check the current transfer before retrying." }, { status: error instanceof TransferError ? error.status : 503, headers });
}

export async function GET() {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  try { return NextResponse.json(await readTransfer(), { headers }); }
  catch (error) { return failure(error); }
}

export async function POST(request: Request) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;
  let body: unknown;
  try { body = await readLimitedJson(request, 8192); }
  catch { return NextResponse.json({ error: "Invalid or oversized request." }, { status: 400, headers }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request." }, { status: 400, headers });
  const input = body as Record<string, unknown>;
  try {
    if (input.action === "prepare") return NextResponse.json(await prepareTransfer(input), { headers });
    if (input.action === "complete") return NextResponse.json(await completeTransfer(input.id), { headers });
    if (input.action === "link") return NextResponse.json(await saveTransferLink(input), { headers });
    if (input.action === "clear") return NextResponse.json(await clearTransfer(input), { headers });
    if (input.action === "abandon") return NextResponse.json({ ok: await abandonTransfer(validateTransferId(input.id)) }, { headers });
    return NextResponse.json({ error: "Invalid transfer action." }, { status: 400, headers });
  } catch (error) { return failure(error); }
}
