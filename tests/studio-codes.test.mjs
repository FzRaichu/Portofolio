import test from "node:test";
import assert from "node:assert/strict";
import { serverModules } from "./helpers/server-module.mjs";

const env = { NODE_ENV: "development", CODES_SUPABASE_URL: "http://127.0.0.1:54321", CODES_SUPABASE_SECRET_KEY: "local-fixture", OWNER_APP_ORIGIN: "http://localhost:3010" };
const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const input = { code: " demo link ", title: "Demo", destination_url: "https://example.com/", is_active: false, expires_at: null };
const row = { ...input, code: "DEMO-LINK", id, type: "hyperlink", version: 1, created_at: "2026-12-18T00:00:00Z", updated_at: "2026-12-18T00:00:00Z" };
function modules(fetch = () => { throw new Error("unexpected storage access"); }, authorized = true, extraEnv = {}) {
  return serverModules({ env: { ...env, ...extraEnv }, mocks: { fetch, "@/lib/owner-access": { hasOwnerSession: async () => authorized, ownerApiGuard: async request => {
    if (!authorized) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (request && request.headers.get("origin") !== env.OWNER_APP_ORIGIN) return Response.json({ error: "Invalid origin" }, { status: 403 });
    return null;
  } } } });
}
const request = (method, body, origin = env.OWNER_APP_ORIGIN) => new Request(`${env.OWNER_APP_ORIGIN}/api/studio/codes/${id}`, { method, headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) });
const context = { params: Promise.resolve({ id }) };

test("Studio validation shares canonical normalization and rejects unsafe URLs, owner reservation, type/private fields and missing status", () => {
  const api = modules()("src/lib/studio-codes.ts");
  assert.equal(api.hyperlinkInput(input).code, "DEMO-LINK");
  for (const bad of [{ ...input, code: "fer" }, { ...input, code: "A\tB" }, { ...input, code: "a)or(true" }, { ...input, type: "owner" }, { ...input, pin_hash: "hidden" }, { ...input, title: " " }, { ...input, is_active: "true" }, { ...input, expires_at: "tomorrow" }, { ...input, expires_at: "2026-12-18T12:00" }]) assert.throws(() => api.hyperlinkInput(bad), api.CodeError);
  for (const url of ["http://example.com", "javascript:alert(1)", "data:text/plain,x", "https://user:pass@example.com", "https://example.com/\n", "https://example.com/\u0000", "https:///", "https://" + "a".repeat(2049)]) assert.throws(() => api.hyperlinkInput({ ...input, destination_url: url }));
  assert.equal(api.hyperlinkInput({ ...input, expires_at: "2027-01-01T08:00:00+08:00" }).expires_at, "2027-01-01T00:00:00.000Z");
  assert.throws(() => api.hyperlinkInput({ ...input, expires_at: "2026-02-31T00:00:00Z" }), api.CodeError);
});

test("code status consistently prioritizes inactive and treats the exact expiry boundary as expired", () => {
  const { codeStatus } = modules()("src/lib/studio-codes-types.ts");
  const now = Date.parse("2026-12-18T00:00:00Z");
  assert.equal(codeStatus({ is_active: false, expires_at: "2000-01-01" }, now), "Inactive");
  assert.equal(codeStatus({ is_active: true, expires_at: new Date(now).toISOString() }, now), "Expired");
  assert.equal(codeStatus({ is_active: true, expires_at: null }, now), "Active");
});

test("private data functions and every codes endpoint deny absent sessions before storage", async () => {
  const load = modules(undefined, false);
  const api = load("src/lib/studio-codes.ts");
  for (const task of [() => api.listCodes(), () => api.readCode(id), () => api.writeCode("create", input)]) await assert.rejects(task(), error => error.status === 401);
  const collection = load("src/app/api/studio/codes/route.ts");
  const detail = load("src/app/api/studio/codes/[id]/route.ts");
  assert.equal((await collection.GET()).status, 401);
  assert.equal((await collection.POST(request("POST", input))).status, 401);
  assert.equal((await detail.GET(request("GET"), context)).status, 401);
  for (const method of ["PATCH", "DELETE"]) assert.equal((await detail[method](request(method, { ...input, version: 1 }), context)).status, 401);
});

test("all code mutations reject a foreign origin before reading or saving data", async () => {
  const load = modules();
  const collection = load("src/app/api/studio/codes/route.ts");
  const detail = load("src/app/api/studio/codes/[id]/route.ts");
  assert.equal((await collection.POST(request("POST", input, "https://foreign.example"))).status, 403);
  for (const method of ["PATCH", "DELETE"]) assert.equal((await detail[method](request(method, { version: 1 }, "https://foreign.example"), context)).status, 403);
});

test("local management refuses implicit hosted fallback, incomplete overrides and non-loopback overrides", async () => {
  for (const config of [{ CODES_SUPABASE_URL: "", CODES_SUPABASE_SECRET_KEY: "", SUPABASE_URL: "https://hosted.example", SUPABASE_SECRET_KEY: "hosted-fixture" }, { CODES_SUPABASE_SECRET_KEY: "" }, { CODES_SUPABASE_URL: "https://hosted.example" }, { NODE_ENV: "production" }]) {
    const api = modules(undefined, true, config)("src/lib/studio-codes.ts");
    await assert.rejects(api.listCodes(), error => error.status === 503);
  }
});

test("private list selects only route metadata, never gift content, and strips unexpected response keys", async () => {
  const api = modules(async (url, options) => {
    assert.equal(url.pathname, "/rest/v1/code_routes");
    assert.ok(!url.searchParams.get("select").includes("gift_pages"));
    assert.equal(options.cache, "no-store");
    return Response.json([{ ...row, pin_hash: "must-not-leak", message: "must-not-leak" }]);
  })("src/lib/studio-codes.ts");
  const rows = await api.listCodes();
  assert.equal(rows[0].code, row.code);
  assert.equal(rows[0].pin_hash, undefined);
  assert.equal(rows[0].message, undefined);
});

test("API requires a version, rejects unknown fields, and distinguishes duplicate, conflict, protection and storage failure", async () => {
  let result = row;
  let offline = false;
  const load = modules(async () => { if (offline) throw new Error("secret upstream detail"); return Response.json(result); });
  const collection = load("src/app/api/studio/codes/route.ts");
  const detail = load("src/app/api/studio/codes/[id]/route.ts");
  assert.equal((await detail.PATCH(request("PATCH", input), context)).status, 400);
  assert.equal((await detail.DELETE(request("DELETE", { version: 1, type: "gift" }), context)).status, 400);
  assert.equal((await collection.POST(request("POST", { ...input, type: "owner" }))).status, 400);
  assert.equal((await collection.POST(request("POST", input))).status, 201);
  for (const [error, status] of [["duplicate", 409], ["conflict", 409], ["protected", 403], ["missing", 404]]) {
    result = { error };
    assert.equal((await detail.PATCH(request("PATCH", { ...input, version: 1 }), context)).status, status);
  }
  offline = true;
  const failed = await detail.PATCH(request("PATCH", { ...input, version: 1 }), context);
  assert.equal(failed.status, 503);
  assert.ok(!(await failed.text()).includes("secret upstream"));
  assert.equal((await collection.GET()).status, 503);
});
