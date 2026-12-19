import "server-only";
import { ownerScope } from "@/lib/session";
import { TRANSFER_MAX_BYTES, type TransferSnapshot } from "@/lib/quick-transfer-types";

export const TRANSFER_BUCKET = "quick-transfer-private";
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export class TransferError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

function connection() {
  const override = process.env.QUICK_TRANSFER_SUPABASE_URL;
  const overrideKey = process.env.QUICK_TRANSFER_SUPABASE_SECRET_KEY;
  if (!!override !== !!overrideKey) throw new Error("Transfer unavailable");
  const base = override || process.env.SUPABASE_URL;
  const key = overrideKey || process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Transfer unavailable");
  const url = new URL(base);
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) throw new Error("Transfer unavailable");
  return { base: url.origin, key };
}

async function backend(path: string, method = "GET", body?: unknown) {
  const { base, key } = connection();
  try {
    const response = await fetch(new URL(path, base), {
      method, headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }), cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error("Transfer unavailable");
    return response;
  } catch { throw new Error("Transfer unavailable"); }
}

async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const data = await (await backend(`/rest/v1/rpc/${name}`, "POST", { p_scope: ownerScope(), ...body })).json();
  if (data?.error === "conflict") throw new TransferError("The transfer changed on another device. Refresh and try again.", 409);
  if (data?.error === "busy") throw new TransferError("There are already uploads in progress. Please try again later.", 429);
  if (data?.error === "expired") throw new TransferError("This upload expired. Please select the file again.", 410);
  return data as T;
}

export function validateTransferId(value: unknown): string {
  if (typeof value !== "string" || !UUID.test(value)) throw new TransferError("Invalid transfer.");
  return value;
}

export function validateTransferVersion(value: unknown): number {
  if (!Number.isSafeInteger(value) || Number(value) < 0) throw new TransferError("Refresh Quick Transfer before saving.");
  return Number(value);
}

export function validateTransferTitle(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.trim().length > 120 || /[\u0000-\u001f\u007f]/.test(value)) throw new TransferError("Use at most 120 characters for the optional name.");
  return value.trim() || null;
}

export function validateTransferUrl(value: unknown): string {
  if (typeof value !== "string" || value.length > 2048 || /\s/.test(value)) throw new TransferError("Enter a complete HTTPS link.");
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error();
    return url.href;
  } catch { throw new TransferError("Enter a complete HTTPS link without embedded credentials."); }
}

function validateFileName(value: unknown): string {
  if (typeof value !== "string") throw new TransferError("Select a file.");
  const name = value.replace(/[\\/\u0000-\u001f\u007f]/g, "_").trim();
  if (!name || name.length > 180) throw new TransferError("Use a file name of at most 180 characters.");
  return name;
}

export async function readTransfer() { return rpc<TransferSnapshot>("quick_transfer_read", {}); }

export async function clearTransfer(input: Record<string, unknown>) {
  return rpc<TransferSnapshot>("quick_transfer_clear", {
    p_version: validateTransferVersion(input.version), p_id: validateTransferId(input.id),
  });
}

export async function abandonTransfer(id: string) {
  return rpc<boolean>("quick_transfer_abandon", { p_id: validateTransferId(id) });
}

export async function prepareTransfer(input: Record<string, unknown>) {
  const version = validateTransferVersion(input.version);
  const title = validateTransferTitle(input.title);
  const fileName = validateFileName(input.fileName);
  if (!Number.isSafeInteger(input.size) || Number(input.size) < 1 || Number(input.size) > TRANSFER_MAX_BYTES) throw new TransferError("Select one nonempty file up to 25 MB.");
  const intent = await rpc<{ id: string; path: string }>("quick_transfer_prepare", { p_version: version, p_title: title, p_file_name: fileName, p_size: input.size });
  validateTransferId(intent.id);
  if (intent.path !== intent.id) throw new Error("Transfer unavailable");
  try {
    const signed = await (await backend(`/storage/v1/object/upload/sign/${TRANSFER_BUCKET}/${intent.path}`, "POST", {})).json();
    const { base } = connection();
    if (typeof signed.url !== "string") throw new Error();
    const uploadUrl = new URL(`${base}/storage/v1${signed.url}`);
    if (uploadUrl.origin !== base || uploadUrl.pathname !== `/storage/v1/object/upload/sign/${TRANSFER_BUCKET}/${intent.path}` || !uploadUrl.searchParams.get("token")) throw new Error();
    // An upload-only capability; no public/signed download URL is ever issued.
    return { id: intent.id, uploadUrl: uploadUrl.href };
  } catch {
    await abandonTransfer(intent.id).catch(() => {});
    throw new Error("Transfer unavailable");
  }
}

export async function completeTransfer(value: unknown) {
  const id = validateTransferId(value);
  const intent = await rpc<{ path: string; size: number; version: number } | null>("quick_transfer_intent", { p_id: id });
  if (!intent || intent.path !== id) throw new TransferError("This upload is no longer available. Refresh and try again.", 410);
  const info = await (await backend(`/storage/v1/object/info/${TRANSFER_BUCKET}/${id}`)).json();
  const size = Number(info.size ?? info.metadata?.size);
  if (!Number.isSafeInteger(size) || size !== Number(intent.size) || size > TRANSFER_MAX_BYTES) {
    await abandonTransfer(id);
    throw new TransferError("The uploaded file could not be verified. Please upload it again.");
  }
  return rpc<TransferSnapshot>("quick_transfer_commit", { p_version: intent.version, p_id: id, p_title: null, p_url: null });
}

export async function saveTransferLink(input: Record<string, unknown>) {
  return rpc<TransferSnapshot>("quick_transfer_commit", {
    p_version: validateTransferVersion(input.version), p_id: null,
    p_title: validateTransferTitle(input.title), p_url: validateTransferUrl(input.url),
  });
}

export async function transferAccess(id: string) {
  const item = await rpc<{ kind: "file" | "link"; path: string | null; fileName: string | null; url: string | null; size: number | null } | null>("quick_transfer_access", { p_id: validateTransferId(id) });
  if (!item) throw new TransferError("This transfer expired or was replaced.", 410);
  return item;
}

export async function transferFileResponse(id: string) {
  const item = await transferAccess(id);
  if (item.kind !== "file" || item.path !== id || !item.fileName) throw new TransferError("File not found.", 404);
  const upstream = await backend(`/storage/v1/object/authenticated/${TRANSFER_BUCKET}/${id}`);
  // Recheck after opening the stream, so expiry/replacement during the upstream request is denied.
  try { await transferAccess(id); } catch (error) { await upstream.body?.cancel(); throw error; }
  const ascii = item.fileName.replace(/[^\x20-\x7e]|["\\]/g, "_");
  const encoded = encodeURIComponent(item.fileName).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(upstream.body, { headers: {
    "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`,
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
    ...(item.size ? { "Content-Length": String(item.size) } : {}),
  } });
}
