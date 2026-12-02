import "server-only";

const UNAVAILABLE = "Code not recognized, inactive, or expired. Please check it and try again.";
const RETRY = "Code access is temporarily unavailable. Please try again later.";

type Resolution = { destination: string; message?: never } | { message: string; destination?: never };

/** Only the server can read route records. Never cache revocable access. */
export async function resolveCode(input: unknown): Promise<Resolution> {
  if (typeof input !== "string" || input.length > 128) return { message: UNAVAILABLE };
  const code = input.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9_-]{1,30}[A-Z0-9]$/.test(code)) return { message: UNAVAILABLE };

  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) return { message: RETRY };

  try {
    const endpoint = new URL("/rest/v1/code_routes", base);
    if (endpoint.protocol !== "https:") return { message: RETRY };
    endpoint.search = new URLSearchParams({
      select: "type,destination_url,is_active,expires_at",
      code: `eq.${code}`,
      is_active: "eq.true",
      or: `(expires_at.is.null,expires_at.gt.${new Date().toISOString()})`,
      limit: "1",
    }).toString();
    const response = await fetch(endpoint, {
      headers: {
        apikey: key,
        ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { message: RETRY };
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) return { message: RETRY };
    const route = rows[0];
    // Recheck at response time, including expiration while the request was in flight.
    if (!route || route.is_active !== true || (route.expires_at !== null &&
      !(typeof route.expires_at === "string" && Date.parse(route.expires_at) > Date.now()))) {
      return { message: UNAVAILABLE };
    }
    // Owner codes never create sessions; gift verification is not implemented yet.
    if (route.type !== "hyperlink") return { message: "This code's access flow is not available yet. You can still explore the portfolio." };
    if (typeof route.destination_url !== "string" || route.destination_url.length > 2048 ||
      /\s/.test(route.destination_url) || !/^https:\/\//i.test(route.destination_url)) return { message: RETRY };
    const destination = new URL(route.destination_url);
    if (destination.protocol !== "https:" || destination.username || destination.password) return { message: RETRY };
    return { destination: destination.href };
  } catch {
    // Do not log the privileged request, credentials, route, or submitted code.
    return { message: RETRY };
  }
}
