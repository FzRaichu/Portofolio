import "server-only";

/** Privileged transport: callers must authorize before private reads/writes. */
export async function ownerRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Owner storage unavailable");
  const url = new URL(`/rest/v1/rpc/${name}`, base);
  if (url.protocol !== "https:") throw new Error("Owner storage unavailable");
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}), "Content-Type": "application/json" },
      body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Owner storage unavailable");
    return await response.json() as T;
  } catch {
    // Never expose upstream response bodies, tokens or privileged request headers.
    throw new Error("Owner storage unavailable");
  }
}
