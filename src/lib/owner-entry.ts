import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { credentialVersion, ownerScope } from "@/lib/session";
import { isActiveOwnerRoute } from "@/lib/code-routes";

export const OWNER_ENTRY_COOKIE = "portfolio_owner_entry_v1";
export const OWNER_ENTRY_MAX_AGE = 10 * 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sign(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Owner entry unavailable");
  return createHmac("sha256", secret)
    .update(`owner-login-entry:v1:${ownerScope()}:${credentialVersion()}:${payload}`).digest("hex");
}

/** Permission to see/submit the password form only. Never an owner session. */
export function createOwnerEntryToken(routeId: string) {
  if (!UUID.test(routeId)) throw new Error("Invalid owner route");
  const payload = `${routeId}.${Date.now() + OWNER_ENTRY_MAX_AGE * 1000}.${randomBytes(16).toString("hex")}`;
  return `${payload}.${sign(payload)}`;
}

export function readOwnerEntryToken(token: string | undefined): string | null {
  if (!token || token.length > 180) return null;
  const [id, expiry, nonce, signature, extra] = token.split(".");
  if (extra !== undefined || !UUID.test(id || "") || !/^\d{13}$/.test(expiry || "") ||
    !/^[a-f0-9]{32}$/.test(nonce || "") || !/^[a-f0-9]{64}$/.test(signature || "")) return null;
  const remaining = Number(expiry) - Date.now();
  if (remaining <= 0 || remaining > OWNER_ENTRY_MAX_AGE * 1000) return null;
  try {
    return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(sign(`${id}.${expiry}.${nonce}`), "hex")) ? id : null;
  } catch { return null; }
}

export async function verifyOwnerEntryToken(token: string | undefined) {
  const id = readOwnerEntryToken(token);
  if (!id) return false;
  // Deactivated/expired/type-changed routes must also close the password step.
  try { return await isActiveOwnerRoute(id); }
  catch { return false; }
}

export async function hasOwnerEntry() {
  return verifyOwnerEntryToken((await cookies()).get(OWNER_ENTRY_COOKIE)?.value);
}
