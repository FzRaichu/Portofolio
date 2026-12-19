import "server-only";
import { hasOwnerSession } from "@/lib/owner-access";
import { codesConnection } from "@/lib/codes-backend";
import { normalizeAccessCode, httpsDestination } from "@/lib/code-input";
import type { StudioCode, HyperlinkInput } from "@/lib/studio-codes-types";

export class CodeError extends Error {
  constructor(message: string, public status = 400, public fields?: Record<string, string>) { super(message); }
}
export function codeReadTime() { return Date.now(); }
export function codeId(value: unknown): string {
  if (typeof value !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value)) throw new CodeError("Invalid code ID.");
  return value;
}
export function codeVersion(value: unknown): number {
  if (!Number.isSafeInteger(value) || Number(value) < 1) throw new CodeError("Load the latest code before saving.");
  return Number(value);
}
export function hyperlinkInput(value: unknown, editing = false): HyperlinkInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new CodeError("Invalid request.");
  const input = value as Record<string, unknown>;
  const allowed = ["code", "title", "destination_url", "is_active", "expires_at", ...(editing ? ["version"] : [])];
  if (Object.keys(input).some(key => !allowed.includes(key))) throw new CodeError("Only hyperlink fields can be changed.");
  const fields: Record<string, string> = {};
  const code = normalizeAccessCode(input.code);
  if (!code) fields.code = "Use 3–32 letters, numbers, hyphens or underscores. Spaces between words become hyphens.";
  if (code === "FER") fields.code = "FER is reserved for owner sign-in.";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title || title.length > 120 || /[\u0000-\u001f\u007f]/.test(title)) fields.title = "Enter a title of 1–120 characters.";
  const destination = httpsDestination(input.destination_url);
  if (!destination) fields.destination_url = "Enter a complete HTTPS URL without spaces or embedded credentials.";
  if (typeof input.is_active !== "boolean") fields.is_active = "Choose whether this code is active.";
  let expiry: string | null = null;
  if (input.expires_at !== null) {
    if (typeof input.expires_at !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(input.expires_at) || !Number.isFinite(Date.parse(input.expires_at))) fields.expires_at = "Enter a valid expiry with a timezone, or clear it.";
    else {
      const calendarDay = input.expires_at.slice(0, 10);
      if (calendarDay.startsWith("0000") || new Date(`${calendarDay}T00:00:00Z`).toISOString().slice(0, 10) !== calendarDay) fields.expires_at = "Enter a valid calendar date.";
      else expiry = new Date(input.expires_at).toISOString();
    }
  }
  if (Object.keys(fields).length) throw new CodeError("Check the highlighted fields.", 400, fields);
  return { code: code!, title, destination_url: destination!, is_active: input.is_active as boolean, expires_at: expiry };
}

async function backend(path: string, body?: unknown) {
  if (!(await hasOwnerSession())) throw new CodeError("Unauthorized", 401);
  try {
    const { base, key } = codesConnection(true);
    const response = await fetch(new URL(path, base), {
      method: body === undefined ? "GET" : "POST",
      headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error();
    return await response.json();
  } catch { throw new CodeError("Code storage is unavailable. Reload saved data before retrying a change whose result is uncertain.", 503); }
}
const columns = "id,code,type,title,destination_url,is_active,expires_at,created_at,updated_at,version";
function record(value: unknown): StudioCode {
  const row = value as StudioCode | null;
  if (!row || typeof row !== "object" || !["owner", "hyperlink", "gift"].includes(row.type) ||
    typeof row.code !== "string" || typeof row.title !== "string" || typeof row.is_active !== "boolean" ||
    (row.destination_url !== null && typeof row.destination_url !== "string") ||
    (row.expires_at !== null && (typeof row.expires_at !== "string" || !Number.isFinite(Date.parse(row.expires_at)))) ||
    !Number.isSafeInteger(row.version) || row.version < 1 || typeof row.created_at !== "string" || typeof row.updated_at !== "string") throw new CodeError("Code storage returned invalid data.", 503);
  codeId(row.id);
  return Object.fromEntries(columns.split(",").map(key => [key, row[key as keyof StudioCode]])) as StudioCode;
}
export async function listCodes(): Promise<StudioCode[]> {
  const all: StudioCode[] = [];
  for (let offset = 0; ; offset += 500) {
    const rows: unknown = await backend(`/rest/v1/code_routes?${new URLSearchParams({ select: columns, order: "created_at.desc,id.asc", limit: "500", offset: String(offset) })}`);
    if (!Array.isArray(rows)) throw new CodeError("Code storage returned invalid data.", 503);
    all.push(...rows.map(record));
    if (rows.length < 500) return all;
  }
}
export async function readCode(id: string): Promise<StudioCode> {
  const rows: unknown = await backend(`/rest/v1/code_routes?${new URLSearchParams({ select: columns, id: `eq.${codeId(id)}`, limit: "1" })}`);
  if (!Array.isArray(rows)) throw new CodeError("Code storage returned invalid data.", 503);
  if (!rows.length) throw new CodeError("This code no longer exists.", 404);
  return record(rows[0]);
}
export async function writeCode(operation: "create" | "update" | "delete", input?: HyperlinkInput, id?: string, version?: number): Promise<StudioCode | null> {
  const data = await backend("/rest/v1/rpc/studio_hyperlink_write", { p_operation: operation, p_input: input || {}, p_id: id || null, p_version: version || null });
  const errors: Record<string, [string, number]> = {
    conflict: ["This code changed in another tab. Load the latest saved version before trying again.", 409],
    duplicate: ["That code is already in use. Choose another code.", 409],
    protected: ["Owner and gift routes are read-only. Linked gift data cannot be changed here.", 403],
    missing: ["This code no longer exists. Reload the list.", 404],
    invalid: ["Invalid hyperlink fields.", 400],
  };
  if (data?.error) {
    const [message, status] = errors[data.error] || ["Code storage is unavailable.", 503];
    throw new CodeError(message, status, data.error === "duplicate" ? { code: message } : undefined);
  }
  if (operation === "delete" && data?.deleted === true) return null;
  return record(data);
}
