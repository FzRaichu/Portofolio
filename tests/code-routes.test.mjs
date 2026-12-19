import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as crypto from "node:crypto";

function load(file, { mocks = {}, env = {}, fetch = globalThis.fetch, clock = Date } = {}) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, {
    exports, Buffer, URL, URLSearchParams, AbortSignal, Date: clock, fetch, process: { env },
    require(id) {
      if (id === "server-only") return {};
      if (id === "crypto") return crypto;
      if (Object.hasOwn(mocks, id)) return mocks[id];
      if (id === "@/lib/owner-entry") return {};
      if (["@/lib/code-input", "@/lib/codes-backend"].includes(id)) return load(`src/lib/${id.split("/").pop()}.ts`, { mocks, env, fetch, clock });
      throw new Error(`Unexpected dependency ${id}`);
    },
  });
  return exports;
}
const env = { SUPABASE_URL: "https://example.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_test" };
const active = { type: "hyperlink", destination_url: "https://example.com/wheel", is_active: true, expires_at: null };
function resolver(rows = [active], overrides = {}) {
  return load("src/lib/code-routes.ts", {
    env, fetch: async () => ({ ok: true, json: async () => rows }), ...overrides,
  }).resolveCode;
}

test("lookup normalizes lowercase and whitespace and filters active, unexpired rows without caching", async () => {
  const resolve = resolver([], { fetch: async (url, options) => {
    assert.equal(url.searchParams.get("code"), "eq.ABC123");
    assert.equal(url.searchParams.get("is_active"), "eq.true");
    assert.match(url.searchParams.get("or"), /^\(expires_at.is.null,expires_at.gt\./);
    assert.equal(url.searchParams.get("select"), "id,title,type,destination_url,is_active,expires_at");
    assert.equal(options.cache, "no-store");
    assert.equal(options.headers.apikey, env.SUPABASE_SECRET_KEY);
    return { ok: true, json: async () => [active] };
  } });
  assert.equal((await resolve(" abc123 ")).destination, active.destination_url);
});

test("unknown, inactive, expired, and malformed expiry records never redirect", async () => {
  for (const rows of [[], [{ ...active, is_active: false }], [{ ...active, expires_at: "2000-01-01" }],
    [{ ...active, expires_at: new Date().toISOString() }], [{ ...active, expires_at: "invalid" }]]) {
    const result = await resolver(rows)("ABC123");
    assert.equal(result.destination, undefined);
    assert.match(result.message, /not recognized, inactive, or expired/);
  }
  assert.equal((await resolver([{ ...active, expires_at: "2099-01-01" }])("ABC123")).destination, active.destination_url);
});

test("spaces normalize to a canonical hyphenated key without relaxing input validation", async () => {
  let lookedUp;
  const resolve = resolver([], { fetch: async (url) => {
    lookedUp = url.searchParams.get("code");
    return { ok: true, json: async () => [active] };
  } });
  for (const code of ["Example Case", " example   case ", "EXAMPLE-CASE"]) {
    assert.equal((await resolve(code)).destination, active.destination_url);
    assert.equal(lookedUp, "eq.EXAMPLE-CASE");
  }
  for (const code of ["Example\tCase", "Example\nCase", "Example ,or=(true)", "EXAMPLE / CASE"]) {
    lookedUp = undefined;
    assert.equal((await resolve(code)).destination, undefined);
    assert.equal(lookedUp, undefined);
  }
  for (const rows of [[{ ...active, is_active: false }], [{ ...active, expires_at: "2000-01-01" }]]) {
    assert.equal((await resolver(rows)("Example Case")).destination, undefined);
  }
});

test("input cannot inject filters or supply a destination", async () => {
  let requests = 0;
  const resolve = resolver([], { fetch: async () => { requests++; throw new Error(); } });
  for (const input of [null, {}, "", "x", "a".repeat(129), "ABC,or=(true)", "https://example.com"]) {
    assert.equal((await resolve(input)).destination, undefined);
  }
  assert.equal(requests, 0);
});

test("unsafe stored URLs never grant access; owner routes open only the password step", async () => {
  for (const destination_url of ["http://example.com", "javascript:alert(1)", "//example.com", "https://", "https://user:pass@example.com", "https://example.com/ bad", null]) {
    assert.equal((await resolver([{ ...active, destination_url }])("ABC123")).destination, undefined);
  }
  const owner = { ...active, id: "12345678-1234-1234-1234-123456789abc", type: "owner", destination_url: null };
  for (const code of ["FER", "fer", " FeR "]) {
    const result = await resolver([owner])(code);
    assert.equal(result.destination, "/owner/login");
    assert.equal(result.giftRouteId, undefined);
    assert.equal(result.ownerRouteId, owner.id);
  }
  assert.equal((await resolver([{ ...owner, destination_url: "https://evil.test" }])("FER")).destination, undefined);
  for (const type of ["other"]) {
    const result = await resolver([{ ...active, type }])("ABC123");
    assert.equal(result.destination, undefined);
    assert.match(result.message, /not available yet/);
  }
});

test("missing configuration, upstream errors, malformed data, and network timeouts fail safely", async () => {
  for (const options of [{ env: {} }, { fetch: async () => ({ ok: false }) },
    { fetch: async () => { throw new Error("private upstream failure"); } }]) {
    const result = await resolver([], options)("ABC123");
    assert.equal(result.destination, undefined);
    assert.match(result.message, /temporarily unavailable/);
    assert.ok(!result.message.includes("private"));
  }
  assert.match((await resolver({ error: "bad payload" })("ABC123")).message, /temporarily unavailable/);
});

test("server action redirects only to the resolver's stored URL and rate-limits before lookup", async () => {
  let allowed = true;
  let input;
  const submit = load("src/app/actions/code.ts", { mocks: {
    "next/headers": { headers: async () => new Headers() },
    "next/navigation": { redirect: (url) => { throw new Error(`REDIRECT:${url}`); } },
    "@/lib/code-rate-limit": { allowCodeAttempt: async () => allowed },
    "@/lib/gift-placeholder": {},
    "@/lib/code-routes": { resolveCode: async (code) => { input = code; return { destination: active.destination_url }; } },
  } }).submitCode;
  const form = new FormData();
  form.set("code", "abc123");
  form.set("destination_url", "https://attacker.example");
  await assert.rejects(submit({}, form), /REDIRECT:https:\/\/example.com\/wheel/);
  assert.equal(input, "abc123");
  allowed = false;
  input = undefined;
  assert.match((await submit({}, form)).message, /Too many attempts/);
  assert.equal(input, undefined);
});

test("owner code action issues only a temporary password-step cookie, never an owner session", async () => {
  const issued = [];
  const routeId = "12345678-1234-1234-1234-123456789abc";
  const submit = load("src/app/actions/code.ts", { env: { NODE_ENV: "production" }, mocks: {
    "next/headers": { headers: async () => new Headers(), cookies: async () => ({ set: (...args) => issued.push(args) }) },
    "next/navigation": { redirect: (url) => { throw new Error(`REDIRECT:${url}`); } },
    "@/lib/code-rate-limit": { allowCodeAttempt: async () => true },
    "@/lib/code-routes": { resolveCode: async () => ({ destination: "/owner/login", ownerRouteId: routeId }) },
    "@/lib/gift-placeholder": {},
    "@/lib/owner-entry": { OWNER_ENTRY_COOKIE: "portfolio_owner_entry_v1", OWNER_ENTRY_MAX_AGE: 600,
      createOwnerEntryToken: (id) => { assert.equal(id, routeId); return "signed-entry-only"; } },
  } }).submitCode;
  await assert.rejects(submit({}, new FormData()), /REDIRECT:\/owner\/login/);
  assert.equal(issued.length, 1);
  assert.equal(issued[0][0], "portfolio_owner_entry_v1");
  assert.equal(issued[0][2].maxAge, 600);
  assert.equal(issued[0][2].httpOnly, true);
  assert.equal(issued[0][2].secure, true);
  assert.equal(issued[0][2].sameSite, "strict");
});

const giftId = "12345678-1234-1234-1234-123456789abc";
const gift = { ...active, id: giftId, type: "gift", destination_url: null, title: "gift:devil" };

test("gift codes use a fixed internal destination and reject malformed routes", async () => {
  const result = await resolver([gift])("EXAMPLE");
  assert.equal(result.destination, "/birthday");
  assert.equal(result.giftRouteId, giftId);
  for (const route of [{ ...gift, id: "//evil.test" }, { ...gift, destination_url: "https://evil.test" },
    { ...gift, is_active: false }, { ...gift, expires_at: "2000-01-01" }]) {
    assert.equal((await resolver([route])("EXAMPLE")).destination, undefined);
  }
});

test("placeholder rechecks active gift by ID and defaults to empty without private table reads", async () => {
  let rows = [gift];
  const { getGiftPlaceholder } = load("src/lib/code-routes.ts", { env, fetch: async (url, options) => {
    assert.equal(url.pathname, "/rest/v1/code_routes");
    assert.equal(url.searchParams.get("id"), `eq.${giftId}`);
    assert.equal(options.cache, "no-store");
    return { ok: true, json: async () => rows };
  } });
  assert.equal((await getGiftPlaceholder(giftId)).artwork, "devil");
  rows = [{ ...gift, title: "gift:annabel" }];
  assert.equal((await getGiftPlaceholder(giftId)).artwork, "annabel");
  for (const artwork of ["santa", "clown"]) {
    rows = [{ ...gift, title: `gift:${artwork}` }];
    assert.equal((await getGiftPlaceholder(giftId)).artwork, artwork);
    rows = [{ ...gift, title: `gift:${artwork}`, is_active: false }];
    assert.equal(await getGiftPlaceholder(giftId), null);
    rows = [{ ...gift, title: `gift:${artwork}`, expires_at: "2000-01-01" }];
    assert.equal(await getGiftPlaceholder(giftId), null);
  }
  rows = [{ ...gift, title: "Birthday" }];
  assert.equal((await getGiftPlaceholder(giftId)).artwork, null);
  for (const route of [{ ...gift, is_active: false }, { ...gift, expires_at: "2000-01-01" },
    { ...gift, type: "owner" }, { ...gift, type: "hyperlink" }]) {
    rows = [route];
    assert.equal(await getGiftPlaceholder(giftId), null);
  }
  assert.equal(await getGiftPlaceholder("bad-id"), null);
});

test("placeholder token resists tampering, expires, and cannot grant an owner session", () => {
  let now = Date.now();
  class Clock extends Date { static now() { return now; } }
  const options = { env: { SESSION_SECRET: "test-only-secret" }, clock: Clock };
  const { createGiftPlaceholderToken, readGiftPlaceholderToken } = load("src/lib/gift-placeholder.ts", options);
  const token = createGiftPlaceholderToken(giftId);
  assert.equal(readGiftPlaceholderToken(token), giftId);
  assert.equal(readGiftPlaceholderToken(token.replace(giftId, giftId.replace("abc", "abd"))), null);
  assert.equal(readGiftPlaceholderToken(token + ".extra"), null);
  assert.equal(readGiftPlaceholderToken(undefined), null);
  assert.equal(readGiftPlaceholderToken(`owner_v2_${"a".repeat(43)}`), null);
  now += 900001;
  assert.equal(readGiftPlaceholderToken(token), null);
});

test("gift action issues only a scoped HttpOnly placeholder cookie before internal navigation", async () => {
  let cookie;
  let allowed = true;
  const submit = load("src/app/actions/code.ts", { env: { NODE_ENV: "production" }, mocks: {
    "next/headers": { headers: async () => new Headers(), cookies: async () => ({ set: (...args) => { cookie = args; } }) },
    "next/navigation": { redirect: (url) => { throw new Error(`REDIRECT:${url}`); } },
    "@/lib/code-rate-limit": { allowCodeAttempt: async () => allowed },
    "@/lib/code-routes": { resolveCode: async () => ({ destination: "/birthday", giftRouteId: giftId }) },
    "@/lib/gift-placeholder": { createGiftPlaceholderToken: () => "signed", GIFT_COOKIE: "portfolio_gift_placeholder", GIFT_MAX_AGE: 900 },
  } }).submitCode;
  await assert.rejects(submit({}, new FormData()), /REDIRECT:\/birthday/);
  assert.equal(cookie[0], "portfolio_gift_placeholder");
  assert.equal(cookie[2].path, "/birthday");
  assert.equal(cookie[2].httpOnly, true);
  assert.equal(cookie[2].secure, true);
  assert.equal(cookie[2].sameSite, "lax");
  allowed = false;
  cookie = undefined;
  assert.match((await submit({}, new FormData())).message, /Too many attempts/);
  assert.equal(cookie, undefined);
});

test("local rate limit caps attempts, isolates clients, and resets after one minute", async () => {
  let now = 1000;
  class Clock extends Date { static now() { return now; } }
  const { allowCodeAttempt } = load("src/lib/code-rate-limit.ts", { clock: Clock, mocks: { "@upstash/redis": {} } });
  for (let i = 0; i < 10; i++) assert.equal(await allowCodeAttempt("a"), true);
  assert.equal(await allowCodeAttempt("a"), false);
  assert.equal(await allowCodeAttempt("b"), true);
  now += 60_000;
  assert.equal(await allowCodeAttempt("a"), true);
});

test("distributed rate limiter rejects over-limit attempts and fails closed on Redis errors", async () => {
  let count = 10;
  const { allowCodeAttempt } = load("src/lib/code-rate-limit.ts", {
    env: { UPSTASH_REDIS_REST_URL: "https://redis.example", UPSTASH_REDIS_REST_TOKEN: "test" },
    mocks: { "@upstash/redis": { Redis: class { async eval() { if (count < 0) throw new Error(); return count; } } } },
  });
  assert.equal(await allowCodeAttempt("a"), true);
  count = 11;
  assert.equal(await allowCodeAttempt("a"), false);
  count = -1;
  assert.equal(await allowCodeAttempt("a"), false);
});
