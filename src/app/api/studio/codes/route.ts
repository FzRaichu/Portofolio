import { NextResponse } from "next/server";
import { ownerApiGuard } from "@/lib/owner-access";
import { listCodes, writeCode, hyperlinkInput, CodeError } from "@/lib/studio-codes";
import { codeHeaders, codeFailure } from "@/lib/studio-codes-api";
import { readLimitedJson } from "@/lib/request-json";

export async function GET() {
  const denied = await ownerApiGuard();
  if (denied) return denied;
  try { return NextResponse.json({ codes: await listCodes() }, { headers: codeHeaders }); }
  catch (error) { return codeFailure(error); }
}
export async function POST(request: Request) {
  const denied = await ownerApiGuard(request);
  if (denied) return denied;
  try {
    let input: unknown;
    try { input = await readLimitedJson(request, 16_384); }
    catch { throw new CodeError("Invalid or oversized request."); }
    const saved = await writeCode("create", hyperlinkInput(input));
    return NextResponse.json(saved, { status: 201, headers: codeHeaders });
  } catch (error) { return codeFailure(error); }
}
