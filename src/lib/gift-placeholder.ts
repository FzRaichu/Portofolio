import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

export const GIFT_COOKIE = "portfolio_gift_placeholder";
export const GIFT_MAX_AGE = 15 * 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function signature(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Placeholder access unavailable");
  return createHmac("sha256", secret).update(`gift-placeholder:v1:${payload}`).digest("hex");
}

// Separate scope and cookie from owner authentication. Never use for private gifts.
export function createGiftPlaceholderToken(id: string) {
  if (!UUID.test(id)) throw new Error("Invalid route");
  const payload = `${id}.${Date.now() + GIFT_MAX_AGE * 1000}`;
  return `${payload}.${signature(payload)}`;
}

export function readGiftPlaceholderToken(token: string | undefined): string | null {
  if (!token || token.length > 180 || !process.env.SESSION_SECRET) return null;
  const [id, expiry, sig, extra] = token.split(".");
  if (extra !== undefined || !UUID.test(id || "") || !/^\d+$/.test(expiry || "") || !/^[a-f0-9]{64}$/.test(sig || "")) return null;
  const remaining = Number(expiry) - Date.now();
  if (remaining <= 0 || remaining > GIFT_MAX_AGE * 1000) return null;
  const expected = signature(`${id}.${expiry}`);
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id : null;
}
