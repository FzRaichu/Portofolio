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
    exports, URL, URLSearchParams, AbortSignal, Date: clock, fetch, process: { env },
    require(id) {
      if (id === "server-only") return {};
      if (id === "crypto") return crypto;
      if (Object.hasOwn(mocks, id)) return mocks[id];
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
    assert.equal(url.searchParams.get("select"), "type,destination_url,is_active,expires_at");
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

test("input cannot inject filters or supply a destination", async () => {
  let requests = 0;
  const resolve = resolver([], { fetch: async () => { requests++; throw new Error(); } });
  for (const input of [null, {}, "", "x", "a".repeat(129), "ABC,or=(true)", "https://example.com"]) {
    assert.equal((await resolve(input)).destination, undefined);
  }
  assert.equal(requests, 0);
});

test("unsafe stored URLs and unavailable owner/gift flows never grant access", async () => {
  for (const destination_url of ["http://example.com", "javascript:alert(1)", "//example.com", "https://", "https://user:pass@example.com", "https://example.com/ bad", null]) {
    assert.equal((await resolver([{ ...active, destination_url }])("ABC123")).destination, undefined);
  }
  for (const type of ["owner", "gift", "other"]) {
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
