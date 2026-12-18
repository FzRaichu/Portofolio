import "server-only";

/** Public resolver and private management must use the same route database. */
export function codesConnection(management = false) {
  const override = process.env.CODES_SUPABASE_URL;
  const overrideKey = process.env.CODES_SUPABASE_SECRET_KEY;
  if (!!override !== !!overrideKey) throw new Error("Code storage unavailable");
  // Local management must explicitly use an isolated loopback backend.
  // Hosted activation is a separate release; production uses the main connection.
  if (management && process.env.NODE_ENV !== "production" && !override) throw new Error("Configure the isolated local code database first.");
  const base = override || process.env.SUPABASE_URL;
  const key = overrideKey || process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Code storage unavailable");
  const url = new URL(base);
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (override && !local) throw new Error("Code database overrides must be local.");
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) throw new Error("Code storage unavailable");
  return { base: url.origin, key };
}
