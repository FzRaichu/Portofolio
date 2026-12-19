// Opt-in integration: requires only the isolated local code schema.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { serverModules } from "./helpers/server-module.mjs";

const config = JSON.parse(await readFile(new URL("../private/quick-transfer/status.json", import.meta.url), "utf8"));
const base = new URL(config.API_URL);
assert.ok(base.protocol === "http:" && ["localhost", "127.0.0.1"].includes(base.hostname), "Only isolated loopback database is allowed");
const key = config.SERVICE_ROLE_KEY || config.SECRET_KEY;
const env = { NODE_ENV: "development", CODES_SUPABASE_URL: base.origin, CODES_SUPABASE_SECRET_KEY: key };
const load = serverModules({ env, mocks: { fetch, "@/lib/owner-access": { hasOwnerSession: async () => true } } });
const api = load("src/lib/studio-codes.ts");
const resolver = load("src/lib/code-routes.ts");
const code = `TEST-${randomUUID().slice(0, 8).toUpperCase()}`;
const input = api.hyperlinkInput({ code: code.toLowerCase().replace("-", " "), title: "Disposable local integration", destination_url: "https://example.com/fixture", is_active: false, expires_at: null });
let id;
try {
  let saved = await api.writeCode("create", input);
  id = saved.id;
  assert.equal(saved.code, code);
  assert.equal((await api.readCode(id)).is_active, false);
  assert.equal((await resolver.resolveCode(code)).destination, undefined);
  await assert.rejects(api.writeCode("create", input), error => error.status === 409 && !!error.fields.code);
  saved = await api.writeCode("update", { ...input, is_active: true }, id, saved.version);
  assert.equal((await resolver.resolveCode(code.toLowerCase().replace("-", "   "))).destination, input.destination_url);
  const concurrent = await Promise.allSettled([
    api.writeCode("update", { ...input, title: "Concurrent A", is_active: true }, id, saved.version),
    api.writeCode("update", { ...input, title: "Concurrent B", is_active: true }, id, saved.version),
  ]);
  assert.equal(concurrent.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(concurrent.find(result => result.status === "rejected").reason.status, 409);
  await assert.rejects(api.writeCode("delete", undefined, id, saved.version), error => error.status === 409);
  saved = await api.readCode(id);
  saved = await api.writeCode("update", { ...input, is_active: true, expires_at: "2000-01-01T00:00:00.000Z" }, id, saved.version);
  assert.equal((await resolver.resolveCode(code)).destination, undefined);
  saved = await api.writeCode("update", { ...input, code: `${code}-NEW`, is_active: true }, id, saved.version);
  assert.equal(saved.expires_at, null);
  assert.equal((await resolver.resolveCode(code)).destination, undefined);
  assert.equal((await resolver.resolveCode(saved.code)).destination, input.destination_url);
  assert.equal((await api.readCode(id)).code, saved.code);
  const owner = (await api.listCodes()).find(row => row.type === "owner");
  assert.ok(owner);
  await assert.rejects(api.writeCode("update", input, owner.id, owner.version), error => error.status === 403);
  await assert.rejects(api.writeCode("delete", undefined, owner.id, owner.version), error => error.status === 403);
  assert.equal(await api.writeCode("delete", undefined, id, saved.version), null);
  await assert.rejects(api.readCode(id), error => error.status === 404);
  assert.equal((await resolver.resolveCode(saved.code)).destination, undefined);
  console.log("Local codes integration passed: persisted CRUD, resolver, duplicates, concurrent edit/delete conflicts, expiry removal, rename and owner protection.");
} finally {
  if (id) {
    const response = await fetch(`${base.origin}/rest/v1/code_routes?id=eq.${id}&type=eq.hyperlink`, { method: "DELETE", headers: { apikey: key, Authorization: `Bearer ${key}` } });
    assert.ok(response.ok, "Disposable local fixture cleanup failed");
  }
}
