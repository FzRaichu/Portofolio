import test from "node:test";
import assert from "node:assert/strict";
import { serverModules } from "./helpers/server-module.mjs";

const id = "12345678-1234-1234-1234-123456789abc";
const env = { SUPABASE_URL: "https://fixture.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_fixture", NODE_ENV: "development" };
const snapshot = { version: 1, serverNow: "2026-12-17T00:00:00Z", active: { id, kind: "file", title: null, fileName: "fixture.txt", size: 7,
  url: null, createdAt: "2026-12-17T00:00:00Z", expiresAt: "2026-12-18T00:00:00Z" } };
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
function store(fetch, extraEnv = {}) {
  return serverModules({ env: { ...env, ...extraEnv }, mocks: { fetch, "@/lib/session": { ownerScope: () => "test-scope" } } })("src/lib/quick-transfer.ts");
}

test("optional names fall back to filename/domain and countdown clamps at expiry", () => {
  const types = serverModules()("src/lib/quick-transfer-types.ts");
  assert.equal(types.transferLabel(snapshot.active), "fixture.txt");
  assert.equal(types.transferLabel({ ...snapshot.active, title: "My material" }), "My material");
  assert.equal(types.transferLabel({ ...snapshot.active, fileName: null, kind: "link", url: "https://example.com/path" }), "example.com");
  assert.equal(types.transferTimeLeft(snapshot.active.expiresAt, Date.parse(snapshot.serverNow)), "24:00:00");
  assert.equal(types.transferTimeLeft(snapshot.active.expiresAt, Date.parse(snapshot.active.expiresAt) + 1), "00:00:00");
});

test("transfer validation rejects unsafe links, IDs, versions and oversized files before backend work", async () => {
  const api = store(() => assert.fail("unexpected backend request"));
  assert.equal(api.validateTransferTitle("  "), null);
  assert.equal(api.validateTransferTitle(undefined), null);
  assert.equal(api.validateTransferTitle(" Name "), "Name");
  for (const url of ["http://example.com", "javascript:alert(1)", "https://user:pass@example.com", "//example.com", "https://example.com/a b"]) {
    assert.throws(() => api.validateTransferUrl(url), api.TransferError);
  }
  for (const version of [-1, 1.2, "1", null]) assert.throws(() => api.validateTransferVersion(version));
  assert.throws(() => api.validateTransferId("../private"));
  assert.throws(() => api.validateTransferTitle("x".repeat(121)));
  for (const size of [0, -1, 25 * 1024 * 1024 + 1]) await assert.rejects(api.prepareTransfer({ version: 0, fileName: "fixture.txt", size }));
});

test("private reads are scope-bound and uncached, with no request to the saved external link", async () => {
  const calls = [];
  const api = store(async (url, options) => { calls.push({ url, options }); return json(snapshot); });
  assert.equal((await api.readTransfer()).version, 1);
  await api.saveTransferLink({ version: 1, title: "", url: "https://example.com/material" });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options.cache, "no-store");
  assert.equal(JSON.parse(calls[0].options.body).p_scope, "test-scope");
  assert.equal(calls[1].url.pathname, "/rest/v1/rpc/quick_transfer_commit");
  assert.equal(JSON.parse(calls[1].options.body).p_url, "https://example.com/material");
});

test("upload preparation exposes only an upload capability; failed signing abandons the candidate", async () => {
  const paths = [];
  let fail = false;
  const api = store(async (url, options) => {
    paths.push(url.pathname);
    if (url.pathname.endsWith("quick_transfer_prepare")) {
      assert.equal(JSON.parse(options.body).p_file_name, "folder_fixture.txt");
      return json({ id, path: id });
    }
    if (url.pathname.includes("/upload/sign/")) return fail ? json({ error: "do-not-expose" }, 500)
      : json({ url: `/object/upload/sign/quick-transfer-private/${id}?token=upload-only-fixture` });
    return json(true);
  });
  const result = await api.prepareTransfer({ version: 0, fileName: "folder/fixture.txt", size: 7 });
  assert.deepEqual(Object.keys(result).sort(), ["id", "uploadUrl"]);
  assert.match(result.uploadUrl, /object\/upload\/sign/);
  assert.ok(!result.uploadUrl.includes(env.SUPABASE_SECRET_KEY));
  fail = true;
  await assert.rejects(api.prepareTransfer({ version: 0, fileName: "folder/fixture.txt", size: 7 }), /Transfer unavailable/);
  assert.ok(paths.at(-1).endsWith("quick_transfer_abandon"));
  assert.ok(!paths.some((path) => path.endsWith("quick_transfer_commit")));
});

test("completion verifies stored size before atomically replacing the slot", async () => {
  const paths = [];
  let actualSize = 7;
  const api = store(async (url) => {
    paths.push(url.pathname);
    if (url.pathname.endsWith("quick_transfer_intent")) return json({ path: id, size: 7, version: 0 });
    if (url.pathname.includes("/object/info/")) return json({ size: actualSize });
    if (url.pathname.endsWith("quick_transfer_commit")) return json(snapshot);
    return json(true);
  });
  assert.equal((await api.completeTransfer(id)).version, 1);
  assert.ok(paths[1].includes("/object/info/"));
  assert.ok(paths[2].endsWith("quick_transfer_commit"));
  paths.length = 0; actualSize = 8;
  await assert.rejects(api.completeTransfer(id), /could not be verified/);
  assert.ok(paths.at(-1).endsWith("quick_transfer_abandon"));
  assert.ok(!paths.some((path) => path.endsWith("quick_transfer_commit")));
});

test("conflict, expired upload and cleanup-safe errors do not reveal upstream details", async () => {
  const conflict = store(async () => json({ error: "conflict" }));
  await assert.rejects(conflict.saveTransferLink({ version: 0, url: "https://example.com" }), (error) => error.status === 409);
  const expired = store(async () => json(null));
  await assert.rejects(expired.completeTransfer(id), (error) => error.status === 410);
  const failed = store(async () => json({ error: "private backend credential" }, 500));
  await assert.rejects(failed.readTransfer(), /^Error: Transfer unavailable$/);
});

test("local test backend is opt-in and never accepts insecure production or non-loopback connections", async () => {
  const noNetwork = () => assert.fail("unexpected network");
  await assert.rejects(store(noNetwork, { QUICK_TRANSFER_SUPABASE_URL: "http://127.0.0.1:54321" }).readTransfer());
  await assert.rejects(store(noNetwork, { QUICK_TRANSFER_SUPABASE_URL: "http://example.com", QUICK_TRANSFER_SUPABASE_SECRET_KEY: "fixture" }).readTransfer());
  await assert.rejects(store(noNetwork, { NODE_ENV: "production", QUICK_TRANSFER_SUPABASE_URL: "http://127.0.0.1:54321", QUICK_TRANSFER_SUPABASE_SECRET_KEY: "fixture" }).readTransfer());
  const local = store(async () => json(snapshot), { QUICK_TRANSFER_SUPABASE_URL: "http://127.0.0.1:54321", QUICK_TRANSFER_SUPABASE_SECRET_KEY: "fixture" });
  assert.equal((await local.readTransfer()).version, 1);
});

test("downloads are attachments, have no public cache, and recheck access after opening storage", async () => {
  let accessCount = 0;
  let denySecond = false;
  const api = store(async (url) => {
    if (url.pathname.endsWith("quick_transfer_access")) { accessCount++; return json(denySecond && accessCount > 1 ? null : { kind: "file", path: id, fileName: "materi résumé.txt", size: 7 }); }
    return new Response("fixture");
  });
  const response = await api.transferFileResponse(id);
  assert.equal(await response.text(), "fixture");
  assert.match(response.headers.get("content-disposition"), /^attachment;/);
  assert.match(response.headers.get("content-disposition"), /filename\*=UTF-8/);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(accessCount, 2);
  accessCount = 0; denySecond = true;
  await assert.rejects(api.transferFileResponse(id), (error) => error.status === 410);
});

test("all transfer endpoints deny an absent owner session before storage or metadata access", async () => {
  const load = serverModules({ mocks: { fetch: () => assert.fail("unauthorized backend access") } });
  const route = load("src/app/api/studio/quick-transfer/route.ts");
  assert.equal((await route.GET()).status, 401);
  assert.equal((await route.POST(new Request("http://localhost:3001/api/studio/quick-transfer", { method: "POST", body: '{}' }))).status, 401);
  assert.equal((await route.POST(new Request("http://localhost:3001/api/studio/quick-transfer", { method: "POST", body: JSON.stringify({ action: "clear", version: 1, id }) }))).status, 401);
  assert.equal((await load("src/app/api/studio/quick-transfer/[id]/route.ts").GET(new Request("http://localhost:3001"), { params: Promise.resolve({ id }) })).status, 401);
});

test("clear validates confirmation identity/version and binds deletion to the server owner scope", async () => {
  const calls = [];
  const api = store(async (url, options) => { calls.push({ url, body: JSON.parse(options.body), cache: options.cache }); return json({ ...snapshot, version: 2, active: null }); });
  await assert.rejects(api.clearTransfer({ version: -1, id }));
  await assert.rejects(api.clearTransfer({ version: 1, id: "../another-file" }));
  assert.equal(calls.length, 0);
  assert.equal((await api.clearTransfer({ version: 1, id, scope: "attacker-scope" })).active, null);
  assert.equal(calls[0].url.pathname, "/rest/v1/rpc/quick_transfer_clear");
  assert.deepEqual(calls[0].body, { p_scope: "test-scope", p_version: 1, p_id: id });
  assert.equal(calls[0].cache, "no-store");
  const conflict = store(async () => json({ error: "conflict" }));
  await assert.rejects(conflict.clearTransfer({ version: 1, id }), (error) => error.status === 409);
});

test("clear refuses cross-origin authenticated requests before backend access", async () => {
  const load = serverModules({ env: { OWNER_APP_ORIGIN: "http://localhost:3010" }, mocks: {
    fetch: () => assert.fail("cross-origin mutation reached backend"),
    "@/lib/session": { SESSION_COOKIE: "portfolio_owner_v2", verifySessionToken: async () => true },
  } });
  const route = load("src/app/api/studio/quick-transfer/route.ts");
  const request = new Request("http://localhost:3010/api/studio/quick-transfer", { method: "POST", headers: { Origin: "https://untrusted.example" }, body: JSON.stringify({ action: "clear", version: 1, id }) });
  assert.equal((await route.POST(request)).status, 403);
});
