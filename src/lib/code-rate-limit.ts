import "server-only";
import { Redis } from "@upstash/redis";
import { createHash } from "crypto";

const WINDOW_MS = 60_000;
const LIMIT = 10;
const attempts = new Map<string, { count: number; reset: number }>();

export async function allowCodeAttempt(identity: string): Promise<boolean> {
  const key = `portfolio:code-attempt:${createHash("sha256").update(identity).digest("hex")}`;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const redis = new Redis({ url, token });
      const count = await redis.eval(
        "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end; return n",
        [key], [WINDOW_MS],
      );
      return typeof count === "number" && count <= LIMIT;
    } catch {
      return false;
    }
  }
  // Local/single-process fallback. Configure Redis for shared deployment limits.
  const now = Date.now();
  for (const [entry, value] of attempts) if (value.reset <= now) attempts.delete(entry);
  const current = attempts.get(key);
  if (current) return ++current.count <= LIMIT;
  if (attempts.size >= 5000) return false;
  attempts.set(key, { count: 1, reset: now + WINDOW_MS });
  return true;
}
