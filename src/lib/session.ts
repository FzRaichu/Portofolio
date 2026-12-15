import "server-only";
import { createHash, randomBytes } from "crypto";
import { ownerRpc } from "@/lib/owner-db";
import { isOwnerPasswordHash } from "@/lib/owner-password.mjs";

// A new name and token format intentionally reject all legacy signed sessions.
export const SESSION_COOKIE = "portfolio_owner_v2";
export const LEGACY_SESSION_COOKIE = "portfolio_session";
export const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;
export const SESSION_IDLE_SECONDS = 30 * 60;
const TOKEN = /^owner_v2_[A-Za-z0-9_-]{43}$/;

export function ownerScope() {
  const scope = process.env.OWNER_SESSION_SCOPE;
  if (scope && /^[a-zA-Z0-9_.:-]{1,120}$/.test(scope)) return scope;
  if (process.env.NODE_ENV !== "production") return "local-development";
  throw new Error("Owner session scope unavailable");
}

export function getOwnerPasswordHash() {
  const hash = Buffer.from(process.env.OWNER_PASSWORD_HASH_B64 || "", "base64").toString("utf8");
  if (!isOwnerPasswordHash(hash)) throw new Error("Owner password unavailable");
  return hash;
}

export function credentialVersion() {
  return createHash("sha256").update(getOwnerPasswordHash()).digest("hex");
}

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSessionToken(): Promise<string> {
  const token = `owner_v2_${randomBytes(32).toString("base64url")}`;
  const created = await ownerRpc<boolean>("owner_session_create", {
    p_token_hash: tokenHash(token), p_scope: ownerScope(), p_version: credentialVersion(),
  });
  if (created !== true) throw new Error("Owner session unavailable");
  return token;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !TOKEN.test(token)) return false;
  try {
    // Expiry, idle timeout, revocation and last_seen update are atomic in Postgres.
    return await ownerRpc<boolean>("owner_session_check", {
      p_token_hash: tokenHash(token), p_scope: ownerScope(), p_version: credentialVersion(),
    }) === true;
  } catch {
    return false;
  }
}

export async function revokeSession(token: string | undefined, all = false): Promise<boolean> {
  if (!token || !TOKEN.test(token)) return !all;
  return await ownerRpc<boolean>("owner_session_revoke", {
    p_token_hash: tokenHash(token), p_scope: ownerScope(), p_version: credentialVersion(), p_all: all,
  }) === true;
}
