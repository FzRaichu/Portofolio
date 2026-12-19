// Opt-in integration test: only the isolated local Docker Supabase stack.
// Run after scripts/setup-quick-transfer-local.mjs; not part of npm test.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { serverModules } from "./helpers/server-module.mjs";

const config = JSON.parse(await readFile(new URL("../private/quick-transfer/status.json", import.meta.url), "utf8"));
const url = new URL(config.API_URL);
assert.ok(url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname));
const key = config.SERVICE_ROLE_KEY || config.SECRET_KEY;
const scope = `qt-integration-${randomUUID()}`;
const headers = { apikey: key, Authorization: `Bearer ${key}` };
const api = serverModules({ env: { NODE_ENV: "development", QUICK_TRANSFER_SUPABASE_URL: url.origin, QUICK_TRANSFER_SUPABASE_SECRET_KEY: key },
  mocks: { fetch, "@/lib/session": { ownerScope: () => scope } } })("src/lib/quick-transfer.ts");
const sql = (query) => execFileSync("docker", ["exec", "-i", "supabase_db_quick-transfer", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-At"], { input: query, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
const bucket = "quick-transfer-private";
let ids = [];
try {
  assert.equal((await api.readTransfer()).active, null);
  const bytes = new TextEncoder().encode("Synthetic local transfer fixture\n");
  const first = await api.prepareTransfer({ version: 0, title: "", fileName: "fixture.txt", size: bytes.length });
  ids.push(first.id);
  const upload = await fetch(first.uploadUrl, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream", "x-upsert": "false" } });
  assert.equal(upload.ok, true, `Upload status ${upload.status}`);
  const active = await api.completeTransfer(first.id);
  assert.equal(active.active.title, null);
  assert.equal(active.active.fileName, "fixture.txt");
  assert.ok(Math.abs(Date.parse(active.active.expiresAt) - Date.parse(active.active.createdAt) - 86400000) < 1000);
  const response = await api.transferFileResponse(first.id);
  assert.equal(await response.text(), new TextDecoder().decode(bytes));
  assert.match(response.headers.get("Content-Disposition"), /attachment/);
  for (const path of [`/storage/v1/object/public/${bucket}/${first.id}`, `/storage/v1/object/authenticated/${bucket}/${first.id}`]) {
    assert.equal((await fetch(`${url.origin}${path}`)).ok, false);
  }
  assert.equal((await api.completeTransfer(first.id)).version, 1); // Retry is idempotent.
  await assert.rejects(api.saveTransferLink({ version: 0, url: "https://example.com/stale" }), (error) => error.status === 409);
  const failed = await api.prepareTransfer({ version: 1, fileName: "failed.txt", size: 5 });
  ids.push(failed.id);
  await api.abandonTransfer(failed.id);
  assert.equal((await api.readTransfer()).active.id, first.id);
  const link = await api.saveTransferLink({ version: 1, title: "", url: "https://example.com/material" });
  assert.equal(link.active.kind, "link");
  assert.equal(link.active.title, null);
  assert.equal((await api.transferAccess(link.active.id)).url, "https://example.com/material");
  await assert.rejects(api.transferAccess(first.id), (error) => error.status === 410);
  // Run the same installed cleanup function used by cron; check actual Storage deletion.
  sql("select private.cleanup_quick_transfer();");
  assert.equal((await fetch(`${url.origin}/storage/v1/object/info/${bucket}/${first.id}`, { headers })).ok, false);
  assert.equal(sql(`select count(*) from public.quick_transfer_items where id='${first.id}'::uuid and state='garbage';`), "1");
  // A still-valid upload capability cannot revive access. Retained tombstones clean late bytes.
  const replay = await fetch(first.uploadUrl, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } });
  if (replay.ok) {
    await assert.rejects(api.transferAccess(first.id), (error) => error.status === 410);
    sql(`update public.quick_transfer_items set cleanup_after=now() where id='${first.id}'::uuid and scope='${scope}'; select private.cleanup_quick_transfer();`);
    assert.equal((await fetch(`${url.origin}/storage/v1/object/info/${bucket}/${first.id}`, { headers })).ok, false);
  }
  const second = await api.prepareTransfer({ version: 2, title: "Expiry fixture", fileName: "expiry.txt", size: bytes.length });
  ids.push(second.id);
  assert.equal((await fetch(second.uploadUrl, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } })).ok, true);
  await api.completeTransfer(second.id);
  sql(`update public.quick_transfer_items set expires_at=clock_timestamp()-interval '1 second' where id='${second.id}'::uuid and scope='${scope}';`);
  assert.equal((await api.readTransfer()).active, null);
  await assert.rejects(api.transferAccess(second.id), (error) => error.status === 410);
  sql("select private.cleanup_quick_transfer();");
  assert.equal((await fetch(`${url.origin}/storage/v1/object/info/${bucket}/${second.id}`, { headers })).ok, false);
  const third = await api.prepareTransfer({ version: 3, title: "Manual deletion fixture", fileName: "delete.txt", size: bytes.length });
  ids.push(third.id);
  assert.equal((await fetch(third.uploadUrl, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } })).ok, true);
  await api.completeTransfer(third.id);
  const cleared = await api.clearTransfer({ version: 4, id: third.id });
  assert.equal(cleared.active, null);
  assert.equal(cleared.version, 5);
  await assert.rejects(api.transferAccess(third.id), (error) => error.status === 410);
  const next = await api.saveTransferLink({ version: 5, url: "https://example.com/after-clear" });
  await assert.rejects(api.clearTransfer({ version: 4, id: third.id }), (error) => error.status === 409);
  assert.equal((await api.readTransfer()).active.id, next.active.id);
  assert.equal((await api.clearTransfer({ version: 6, id: next.active.id })).active, null);
  sql("select private.cleanup_quick_transfer();");
  assert.equal((await fetch(`${url.origin}/storage/v1/object/info/${bucket}/${third.id}`, { headers })).ok, false);
  console.log("Local integration passed: private upload/download, replacement/expiry, confirmed file/link clear, stale-delete protection and physical cleanup.");
} finally {
  // Only this script's randomly scoped disposable fixtures; never hosted data.
  if (ids.length) await fetch(`${url.origin}/storage/v1/object/${bucket}`, { method: "DELETE", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: ids }) });
  sql(`delete from public.quick_transfer_slots where scope='${scope}'; delete from public.quick_transfer_items where scope='${scope}';`);
  ids = [];
}
