import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { serverModules } from "./helpers/server-module.mjs";
import { hashOwnerPassword, verifyOwnerPassword, isOwnerPasswordHash } from "../src/lib/owner-password.mjs";

const fixturePassword = "test-only-passphrase";
const fixtureHash = await hashOwnerPassword(fixturePassword);
const env = { OWNER_PASSWORD_HASH_B64: Buffer.from(fixtureHash).toString("base64"), OWNER_SESSION_SCOPE: "unit-test", NODE_ENV: "development" };
const token = `owner_v2_${"a".repeat(43)}`;
const digest = (value) => createHash("sha256").update(value).digest("hex");
const request = (path, body, origin = "http://localhost:3000") => new Request(`http://localhost:3000${path}`, {
  method: "POST", headers: { origin, "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body ?? {}),
});

test("passwords use salted scrypt, verify exact input, and reject malformed hashes and oversized input", async () => {
  assert.equal(isOwnerPasswordHash(fixtureHash), true);
  assert.equal(await verifyOwnerPassword(fixturePassword, fixtureHash), true);
  assert.equal(await verifyOwnerPassword(fixturePassword.toUpperCase(), fixtureHash), false);
  assert.equal(await verifyOwnerPassword("x".repeat(257), fixtureHash), false);
  assert.equal(await verifyOwnerPassword(fixturePassword, "bad"), false);
  const second = await hashOwnerPassword(fixturePassword);
  assert.notEqual(second, fixtureHash);
  await assert.rejects(hashOwnerPassword("short"));
});

test("sessions persist only token digests and credential fingerprints, reject legacy/placeholder formats, and fail closed", async () => {
  const calls = [];
  let accepted = true;
  const session = serverModules({ env, mocks: { "@/lib/owner-db": { ownerRpc: async (name, body) => { calls.push({ name, body }); return accepted; } } } })("src/lib/session.ts");
  const fresh = await session.createSessionToken();
  assert.match(fresh, /^owner_v2_[A-Za-z0-9_-]{43}$/);
  assert.equal(calls[0].body.p_token_hash, digest(fresh));
  assert.equal(calls[0].body.p_version, digest(fixtureHash));
  assert.ok(!JSON.stringify(calls).includes(fresh));
  assert.equal(await session.verifySessionToken(fresh), true);
  for (const invalid of [null, "", `${fresh}.extra`, "legacy.signed", "id.expiry.placeholder", "owner_v2_short"]) {
    assert.equal(await session.verifySessionToken(invalid), false);
  }
  accepted = false;
  assert.equal(await session.verifySessionToken(fresh), false);
  const unavailable = serverModules({ env, mocks: { "@/lib/owner-db": { ownerRpc: async () => { throw new Error("private upstream failure"); } } } })("src/lib/session.ts");
  assert.equal(await unavailable.verifySessionToken(fresh), false);
  await assert.rejects(unavailable.createSessionToken());
  const unconfigured = serverModules({ env: {}, mocks: { "@/lib/owner-db": { ownerRpc: async () => assert.fail("storage called") } } })("src/lib/session.ts");
  assert.equal(await unconfigured.verifySessionToken(fresh), false);
});

test("production requires an explicit session scope and configured exact origin", () => {
  const load = serverModules({ env: { ...env, NODE_ENV: "production", OWNER_SESSION_SCOPE: "" } });
  assert.throws(() => load("src/lib/session.ts").ownerScope());
  assert.equal(load("src/lib/owner-access.ts").isSameOrigin(request("/api/auth/login", {})), false);
  const configured = serverModules({ env: { ...env, NODE_ENV: "production", OWNER_APP_ORIGIN: "https://example.com" } })("src/lib/owner-access.ts");
  assert.equal(configured.isSameOrigin(new Request("https://example.com/api/auth/logout", { method: "POST", headers: { origin: "https://example.com" } })), true);
  assert.equal(configured.isSameOrigin(request("/api/auth/logout", {})), false);
});

test("login rate limits before hashing, validates bounded input, handles failures, and sets only a secure opaque session", async () => {
  let allowed = true;
  let fail = false;
  let hashes = 0;
  const rpc = async (name) => { if (fail) throw new Error("unavailable"); return name === "owner_login_attempt" ? allowed : true; };
  const load = serverModules({ env, mocks: {
    "@/lib/owner-entry": { hasOwnerEntry: async () => true, OWNER_ENTRY_COOKIE: "portfolio_owner_entry_v1" },
    "@/lib/owner-db": { ownerRpc: rpc },
    "@/lib/owner-password.mjs": { isOwnerPasswordHash, verifyOwnerPassword: async (value, hash) => { hashes++; return verifyOwnerPassword(value, hash); } },
  } });
  const { POST } = load("src/app/api/auth/login/route.ts");
  assert.equal((await POST(request("/api/auth/login", { password: fixturePassword }, "https://evil.test"))).status, 403);
  allowed = false;
  const throttled = await POST(request("/api/auth/login", { password: fixturePassword }));
  assert.equal(throttled.status, 429);
  assert.equal(throttled.headers.get("retry-after"), "300");
  assert.equal(hashes, 0);
  allowed = true;
  for (const invalid of ["not json", "null", "[]", { password: 5 }, { password: "x".repeat(257) }, "x".repeat(2049)]) {
    assert.equal((await POST(request("/api/auth/login", invalid))).status, 400);
  }
  assert.equal(hashes, 0);
  const wrong = await POST(request("/api/auth/login", { password: "incorrect" }));
  assert.equal(wrong.status, 401);
  assert.equal(wrong.headers.get("set-cookie"), null);
  const good = await POST(request("/api/auth/login", { password: fixturePassword }));
  assert.equal(good.status, 200);
  const cookie = good.headers.get("set-cookie");
  assert.match(cookie, /portfolio_owner_v2=owner_v2_/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=strict/i);
  assert.match(cookie, /Max-Age=86400/i);
  assert.match(cookie, /portfolio_owner_entry_v1=;[^,]*Max-Age=0/i);
  assert.ok(!cookie.includes(fixturePassword));
  fail = true;
  assert.equal((await POST(request("/api/auth/login", { password: fixturePassword }))).status, 503);
});

test("all existing private APIs reject missing sessions before touching content, and pages redirect", async () => {
  const load = serverModules({ env, mocks: {
    "@/lib/kv": { getSiteContent: () => assert.fail("read"), saveSiteContent: () => assert.fail("write") },
    "@/lib/messages": { getMessages: () => assert.fail("read"), updateMessage: () => assert.fail("write"), deleteMessage: () => assert.fail("delete") },
  } });
  assert.equal((await load("src/app/api/site-content/route.ts").PATCH(request("/api/site-content", { name: "changed" }))).status, 401);
  assert.equal((await load("src/app/api/messages/route.ts").GET()).status, 401);
  const params = { params: Promise.resolve({ id: "fixture-id" }) };
  const messages = load("src/app/api/messages/[id]/route.ts");
  assert.equal((await messages.PATCH(request("/api/messages/fixture-id", {}), params)).status, 401);
  assert.equal((await messages.DELETE(request("/api/messages/fixture-id", {}), params)).status, 401);
  assert.equal((await load("src/app/api/studio/session/route.ts").GET()).status, 401);
  assert.equal((await load("src/app/api/studio/profile/route.ts").GET()).status, 401);
  assert.equal((await load("src/app/api/studio/profile/route.ts").PATCH(request("/api/studio/profile", { version: 1, patch: { name: "changed" } }))).status, 401);
  assert.equal((await load("src/app/api/auth/revoke-all/route.ts").POST(request("/api/auth/revoke-all", {}))).status, 401);
  await assert.rejects(load("src/lib/owner-access.ts").requireOwnerPage(), /REDIRECT:\/owner\/code/);
});

test("production login marks its cookie Secure and has no public credential response", async () => {
  const load = serverModules({ env: { ...env, NODE_ENV: "production", OWNER_APP_ORIGIN: "http://localhost:3000" }, mocks: {
    "@/lib/owner-entry": { hasOwnerEntry: async () => true, OWNER_ENTRY_COOKIE: "portfolio_owner_entry_v1" },
    "@/lib/owner-db": { ownerRpc: async () => true },
    "@/lib/owner-password.mjs": { isOwnerPasswordHash, verifyOwnerPassword: async () => true },
  } });
  const response = await load("src/app/api/auth/login/route.ts").POST(request("/api/auth/login", { password: "fixture" }));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie"), /; Secure;/i);
  assert.deepEqual(await response.json(), { ok: true });
});

test("password submissions without a valid code entry are blocked before rate-limit/storage/hash work", async () => {
  const load = serverModules({ env, mocks: {
    "@/lib/owner-db": { ownerRpc: async () => assert.fail("storage called before code entry") },
    "@/lib/owner-password.mjs": { isOwnerPasswordHash, verifyOwnerPassword: async () => assert.fail("password checked before code entry") },
  } });
  const response = await load("src/app/api/auth/login/route.ts").POST(request("/api/auth/login", { password: fixturePassword }));
  assert.equal(response.status, 403);
  assert.match((await response.json()).error, /owner code first/);
  assert.equal(response.headers.get("set-cookie"), null);
});

test("code entry expires, resists tampering and cross-scope replay, rechecks the route, and never authorizes Studio", async () => {
  let now = Date.now();
  class Clock extends Date { static now() { return now; } }
  let active = true;
  const routeId = "12345678-1234-1234-1234-123456789abc";
  const entryEnv = { ...env, SESSION_SECRET: "entry-test-secret" };
  const mocks = { "@/lib/code-routes": { isActiveOwnerRoute: async (id) => { assert.equal(id, routeId); return active; } } };
  const load = serverModules({ env: entryEnv, mocks, clock: Clock });
  const entry = load("src/lib/owner-entry.ts");
  const ticket = entry.createOwnerEntryToken(routeId);
  assert.equal(entry.readOwnerEntryToken(ticket), routeId);
  for (const bad of [token, "legacy.signed", ticket + ".extra", ticket.replace(routeId, routeId.replace("abc", "abd")), undefined]) {
    assert.equal(entry.readOwnerEntryToken(bad), null);
  }
  assert.equal(await load("src/lib/session.ts").verifySessionToken(ticket), false);
  const withCookie = serverModules({ env: entryEnv, mocks, cookie: { [entry.OWNER_ENTRY_COOKIE]: ticket }, clock: Clock })("src/lib/owner-entry.ts");
  assert.equal(await withCookie.hasOwnerEntry(), true);
  active = false;
  assert.equal(await withCookie.hasOwnerEntry(), false);
  const otherScope = serverModules({ env: { ...entryEnv, OWNER_SESSION_SCOPE: "other-scope" }, mocks, clock: Clock })("src/lib/owner-entry.ts");
  assert.equal(otherScope.readOwnerEntryToken(ticket), null);
  now += entry.OWNER_ENTRY_MAX_AGE * 1000;
  assert.equal(entry.readOwnerEntryToken(ticket), null);
});

test("Studio proxy sends anonymous deep links to the code screen, while APIs stay 401", async () => {
  const proxy = serverModules({ env })("src/proxy.ts").proxy;
  const anonymous = (path) => ({ url: `http://localhost:3000${path}`, nextUrl: { pathname: path }, cookies: { get: () => undefined } });
  for (const path of ["/studio", "/studio/profile", "/owner/login"]) {
    const response = await proxy(anonymous(path));
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "http://localhost:3000/");
    assert.match(response.headers.get("set-cookie"), /portfolio_open_code=[a-f0-9-]{36}/);
    assert.match(response.headers.get("set-cookie"), /Max-Age=60/);
    assert.match(response.headers.get("cache-control"), /no-store/);
  }
  const denied = await proxy(anonymous("/api/studio/session"));
  assert.equal(denied.status, 401);
  assert.equal(denied.headers.get("set-cookie"), null);
});

test("authenticated mutations require same origin; private API reads are uncached", async () => {
  const load = serverModules({ env, cookie: token, mocks: { "@/lib/owner-db": { ownerRpc: async () => true } } });
  const guard = load("src/lib/owner-access.ts");
  assert.equal((await guard.ownerApiGuard(request("/api/site-content", {}, "https://evil.test"))).status, 403);
  assert.equal((await guard.ownerApiGuard(new Request("http://localhost:3000/api/site-content", { method: "PATCH" }))).status, 403);
  assert.equal(await guard.ownerApiGuard(request("/api/site-content", {})), null);
  const response = await load("src/app/api/studio/session/route.ts").GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
});

test("logout revokes before deleting cookies; revoke-all is scoped and a storage failure does not claim success", async () => {
  let fail = false;
  const calls = [];
  const load = serverModules({ env, cookie: token, mocks: { "@/lib/owner-db": { ownerRpc: async (name, body) => {
    if (fail) throw new Error("unavailable"); calls.push({ name, body }); return true;
  } } } });
  const logout = load("src/app/api/auth/logout/route.ts").POST;
  assert.equal((await logout(request("/api/auth/logout", {}, "https://evil.test"))).status, 403);
  assert.equal(calls.length, 0);
  const response = await logout(request("/api/auth/logout", {}));
  assert.equal(response.status, 200);
  assert.equal(calls[0].name, "owner_session_revoke");
  assert.equal(calls[0].body.p_token_hash, digest(token));
  assert.match(response.headers.get("set-cookie"), /Max-Age=0/i);
  assert.match(response.headers.get("set-cookie"), /portfolio_open_code=[a-f0-9-]{36}/);
  assert.equal((await load("src/app/api/auth/revoke-all/route.ts").POST(request("/api/auth/revoke-all", {}))).status, 200);
  assert.equal(calls.at(-1).body.p_all, true);
  assert.equal(calls.at(-1).body.p_scope, env.OWNER_SESSION_SCOPE);
  fail = true;
  const failed = await logout(request("/api/auth/logout", {}));
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.get("set-cookie"), null);
});
