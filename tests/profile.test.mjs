import test from "node:test";
import assert from "node:assert/strict";
import { serverModules } from "./helpers/server-module.mjs";

const env = { SUPABASE_URL: "https://example.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_fixture", SITE_CONTENT_SCOPE: "profile-test" };
const row = { content: { name: "Fixture Developer", studyTitle: "Computer Science", workTitle: "Assistant", email: "fixture@example.com" }, version: 3, updated_at: "2026-12-15T00:00:00Z" };
const request = (body) => new Request("http://localhost:3001/api/studio/profile", { method: "PATCH", headers: { origin: "http://localhost:3001", "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });

test("public profile fetch uses tagged cross-request cache; the editor explicitly bypasses it", async () => {
  const calls = [];
  const load = serverModules({ env, mocks: { fetch: async (url, options) => { calls.push({ url, options }); return { ok: true, json: async () => [row] }; } } });
  const store = load("src/lib/profile-store.ts");
  assert.equal((await store.getSiteContent()).name, row.content.name);
  assert.equal(calls[0].url.pathname, "/rest/v1/site_profile");
  assert.equal(calls[0].url.searchParams.get("scope"), "eq.profile-test");
  assert.equal(calls[0].options.cache, "force-cache");
  assert.equal(calls[0].options.next.revalidate, 300);
  assert.equal(calls[0].options.next.tags[0], "site-profile:profile-test");
  const fresh = await store.readProfile(true);
  assert.equal(fresh.version, 3);
  assert.equal(calls[1].options.cache, "no-store");
  assert.equal(calls[1].options.next, undefined);
});

test("public DTO excludes unexpected/private keys; unsafe stored fields fail safely", async () => {
  let record = { ...row, content: { ...row.content, pin_hash: "must-not-leak", session_token: "must-not-leak" } };
  const store = serverModules({ env, mocks: { fetch: async () => ({ ok: true, json: async () => [record] }) } })("src/lib/profile-store.ts");
  const snapshot = await store.readProfile();
  assert.equal(snapshot.content.pin_hash, undefined);
  assert.equal(snapshot.content.session_token, undefined);
  record = { ...row, content: { ...row.content, githubUrl: "javascript:alert(1)" } };
  await assert.rejects(store.readProfile(), /Profile storage unavailable/);
  record = { ...row, version: -1 };
  await assert.rejects(store.readProfile());
});

test("storage failures never masquerade as a fresh empty editor; only public reads may use safe defaults", async () => {
  const load = serverModules({ env, mocks: { fetch: async () => { throw new Error("private upstream failure"); } } });
  const store = load("src/lib/profile-store.ts");
  await assert.rejects(store.readProfile(true), /Profile storage unavailable/);
  const content = await store.getSiteContent();
  assert.equal(content.name, load("src/lib/site-content.ts").defaultSiteContent.name);
  assert.ok(!JSON.stringify(content).includes("private upstream"));
});

test("first save imports legacy public edits without overwriting them; existing rows never read Redis", async () => {
  let rows = [];
  let redisReads = 0;
  let write;
  const store = serverModules({ env: { ...env, UPSTASH_REDIS_REST_URL: "https://fixture.redis.test", UPSTASH_REDIS_REST_TOKEN: "fixture" }, mocks: {
    fetch: async () => ({ ok: true, json: async () => rows }),
    "@upstash/redis": { Redis: class {
      async get() { redisReads++; return { name: "Earlier edit", email: "saved@example.com" }; }
      async hgetall() { redisReads++; return { bio: "Earlier biography" }; }
    } },
    "@/lib/owner-db": { ownerRpc: async (_name, body) => { write = body; return { ...row, content: { ...body.p_initial, ...body.p_patch }, version: 1 }; } },
  } })("src/lib/profile-store.ts");
  const saved = await store.saveProfile({ location: "New location" }, 0);
  assert.equal(saved.content.name, "Earlier edit");
  assert.equal(saved.content.email, "saved@example.com");
  assert.equal(saved.content.bio, "Earlier biography");
  assert.equal(write.p_version, 0);
  rows = [row];
  redisReads = 0;
  await store.readProfile(true);
  assert.equal(redisReads, 0);
});

test("database compare-and-swap conflicts remain distinguishable from storage errors", async () => {
  const store = serverModules({ env, mocks: { "@/lib/owner-db": { ownerRpc: async () => null } } })("src/lib/profile-store.ts");
  await assert.rejects(store.saveProfile({ name: "Fixture" }, 2), store.ProfileConflictError);
});

function api({ save, read, conflictError = false, invalidate = () => {}, path = () => {} } = {}) {
  const conflict = class extends Error {};
  const load = serverModules({ env, mocks: {
    "@/lib/owner-access": { ownerApiGuard: async () => null },
    "@/lib/profile-store": { readProfile: read || (async () => ({ content: row.content, version: 3, updatedAt: row.updated_at })),
      saveProfile: conflictError ? async () => { throw new conflict("Profile changed in another tab."); } : save || (async () => ({ content: row.content, version: 4, updatedAt: row.updated_at })), profileCacheTag: () => "site-profile:profile-test", ProfileConflictError: conflict },
    "next/cache": { revalidateTag: invalidate, revalidatePath: path },
  } });
  return { ...load("src/app/api/studio/profile/route.ts"), Conflict: conflict };
}

test("profile API bounds and validates fields/version before saving; it never accepts contact/private/unknown fields", async () => {
  let writes = 0;
  const route = api({ save: async () => { writes++; return row; } });
  for (const bad of ["null", "[]", "broken json", { patch: { name: "Fixture" } }, { version: -1, patch: { name: "Fixture" } },
    { version: 1, patch: {} }, { version: 1, patch: { email: "other@example.com" } }, { version: 1, patch: { pin_hash: "bad" } },
    { version: 1, patch: { bio: "x".repeat(6001) } }, { version: 1, patch: { name: " " } }, { version: 1, patch: { role: 5 } }, "x".repeat(65537)]) {
    const response = await route.PATCH(request(bad));
    assert.equal(response.status, 400);
  }
  assert.equal(writes, 0);
});

test("body limits apply to streamed data too, while valid multilingual profile fields fit", async () => {
  const body = { version: 3, patch: { name: "名".repeat(500), bio: "文".repeat(6000), tagline: "文".repeat(500), location: "文".repeat(500) } };
  assert.equal((await api().PATCH(request(body))).status, 200);
  const { readLimitedJson } = serverModules()("src/lib/request-json.ts");
  await assert.rejects(readLimitedJson(request('"' + "x".repeat(101) + '"'), 100), /Request too large/);
});

test("confirmed saves invalidate public data immediately and request a fresh public layout", async () => {
  const events = [];
  const route = api({ save: async (patch, version) => {
    events.push("save"); assert.equal(patch.name, "New name"); assert.equal(version, 3);
    return { content: row.content, version: 4, updatedAt: row.updated_at };
  }, invalidate: (tag, profile) => { events.push("invalidate"); assert.equal(tag, "site-profile:profile-test"); assert.equal(profile.expire, 0); }, path: (value, type) => {
    events.push("layout"); assert.equal(value, "/"); assert.equal(type, "layout");
  } });
  const response = await route.PATCH(request({ version: 3, patch: { name: "  New name  " } }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).version, 4);
  assert.deepEqual(events, ["save", "invalidate", "layout"]);
  assert.match(response.headers.get("cache-control"), /no-store/);
});

test("cache failure after a committed save reports saved-with-warning; failed writes never invalidate", async () => {
  const success = api({ invalidate: () => { throw new Error("cache unavailable"); } });
  const response = await success.PATCH(request({ version: 3, patch: { name: "Fixture" } }));
  assert.equal(response.status, 200);
  assert.match((await response.json()).warning, /Saved/);
  const failed = api({ save: async () => { throw new Error("secret backend details"); }, invalidate: () => assert.fail("invalidated failed save") });
  const error = await failed.PATCH(request({ version: 3, patch: { name: "Fixture" } }));
  assert.equal(error.status, 503);
  assert.ok(!(await error.text()).includes("secret backend"));
  const conflict = api({ conflictError: true, invalidate: () => assert.fail("invalidated conflict") });
  assert.equal((await conflict.PATCH(request({ version: 3, patch: { name: "Fixture" } }))).status, 409);
  const unavailable = api({ read: async () => { throw new Error("offline"); } });
  assert.equal((await unavailable.GET()).status, 503);
});
