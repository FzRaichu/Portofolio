import "server-only";

const UNAVAILABLE = "Code not recognized, inactive, or expired. Please check it and try again.";
const RETRY = "Code access is temporarily unavailable. Please try again later.";

type Resolution = { destination: string; giftRouteId?: string; ownerRouteId?: string; message?: never } | { message: string; destination?: never; giftRouteId?: never; ownerRouteId?: never };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function isActiveOwnerRoute(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const route = await lookupRoute("id", id);
  return !!route && route.type === "owner" && route.destination_url === null;
}

/** Public artwork only. This must never fetch gift_pages or authorize private content. */
export async function getGiftPlaceholder(id: string) {
  if (!UUID.test(id)) return null;
  const route = await lookupRoute("id", id);
  if (!route || route.type !== "gift" || route.destination_url !== null) return null;
  return { artwork: route.title === "gift:devil" ? "devil" as const
    : route.title === "gift:annabel" ? "annabel" as const
    : route.title === "gift:santa" ? "santa" as const
    : route.title === "gift:clown" ? "clown" as const : null };
}

async function lookupRoute(field: "id" | "code", value: string) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Lookup unavailable");
  const endpoint = new URL("/rest/v1/code_routes", base);
  if (endpoint.protocol !== "https:") throw new Error("Lookup unavailable");
  endpoint.search = new URLSearchParams({
    select: "id,title,type,destination_url,is_active,expires_at",
    [field]: `eq.${value}`,
    is_active: "eq.true",
    or: `(expires_at.is.null,expires_at.gt.${new Date().toISOString()})`,
    limit: "1",
  }).toString();
  const response = await fetch(endpoint, {
    headers: { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}) },
    cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Lookup unavailable");
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) throw new Error("Lookup unavailable");
  const route = rows[0];
  if (!route || route.is_active !== true || (route.expires_at !== null &&
    !(typeof route.expires_at === "string" && Date.parse(route.expires_at) > Date.now()))) return null;
  return route;
}

/** Only the server can read route records. Never cache revocable access. */
export async function resolveCode(input: unknown): Promise<Resolution> {
  if (typeof input !== "string" || input.length > 128) return { message: UNAVAILABLE };
  // Store one canonical key while accepting human-readable words in the gate.
  const code = input.trim().toUpperCase().replace(/ +/g, "-");
  if (!/^[A-Z0-9][A-Z0-9_-]{1,30}[A-Z0-9]$/.test(code)) return { message: UNAVAILABLE };

  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) return { message: RETRY };

  try {
    const route = await lookupRoute("code", code);
    if (!route) return { message: UNAVAILABLE };
    if (route.type === "gift") {
      if (typeof route.id !== "string" || !UUID.test(route.id) || route.destination_url !== null) return { message: RETRY };
      return { destination: "/birthday", giftRouteId: route.id };
    }
    // Owner codes open a public password step; they never create sessions.
    if (route.type === "owner") {
      if (typeof route.id !== "string" || !UUID.test(route.id) || route.destination_url !== null) return { message: RETRY };
      return { destination: "/owner/login", ownerRouteId: route.id };
    }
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
