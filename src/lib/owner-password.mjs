import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const pattern = /^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

/** @param {string} password */
export async function hashOwnerPassword(password) {
  if (password.length < 10 || Buffer.byteLength(password, "utf8") > 256) {
    throw new Error("Use at least 10 characters and at most 256 UTF-8 bytes.");
  }
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64, options);
  return `scrypt-v1$${salt}$${key.toString("hex")}`;
}

/** @param {unknown} hash */
export function isOwnerPasswordHash(hash) {
  return typeof hash === "string" && pattern.test(hash);
}

/** @param {string} password @param {string} hash */
export async function verifyOwnerPassword(password, hash) {
  const parts = pattern.exec(hash);
  if (!parts || Buffer.byteLength(password, "utf8") > 256) return false;
  const key = await derive(password, parts[1], 64, options);
  return timingSafeEqual(key, Buffer.from(parts[2], "hex"));
}
