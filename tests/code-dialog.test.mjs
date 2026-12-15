import test from "node:test";
import assert from "node:assert/strict";
import { serverModules } from "./helpers/server-module.mjs";

const marker = "12345678-1234-1234-1234-123456789abc";

test("dialog marker is consumed once and cannot reopen after Skip, Strict Mode replay, or cached-page arrival", () => {
  const dialog = serverModules()("src/lib/code-dialog.ts");
  let cookieText = `another_cookie=1; ${dialog.CODE_DIALOG_COOKIE}=${marker}`;
  const cookieDocument = {
    get cookie() { return cookieText; },
    set cookie(value) { assert.match(value, /Max-Age=0/); cookieText = "another_cookie=1"; },
  };
  let notifications = 0;
  const unsubscribe = dialog.subscribeCodeDialog(() => { notifications++; });
  assert.equal(dialog.getCodeDialogRequest(), null);
  assert.equal(dialog.consumeCodeDialogMarker(marker, cookieDocument), true);
  assert.equal(dialog.getCodeDialogRequest(), marker);
  assert.ok(!cookieDocument.cookie.includes(dialog.CODE_DIALOG_COOKIE));
  assert.equal(dialog.consumeCodeDialogMarker(marker, cookieDocument), false);
  // Skip clears just the in-memory UI intent; the consumed cookie cannot restore it.
  dialog.clearCodeDialogRequest();
  assert.equal(dialog.getCodeDialogRequest(), null);
  assert.equal(dialog.consumeCodeDialogMarker(marker, cookieDocument), false);
  assert.equal(dialog.consumeCodeDialogMarker(undefined, cookieDocument), false);
  assert.equal(notifications, 2);
  unsubscribe();
  const next = "12345678-1234-1234-1234-123456789abd";
  cookieText = `${dialog.CODE_DIALOG_COOKIE}=${next}`;
  assert.equal(dialog.consumeCodeDialogMarker(marker, cookieDocument), false);
  assert.equal(dialog.consumeCodeDialogMarker(next, cookieDocument), true);
  assert.equal(notifications, 2);
});

test("redirect helper and render-guard fallback use a clean root URL and short-lived UI-only marker", () => {
  const load = serverModules({ env: { NODE_ENV: "production" } });
  const response = load("src/app/owner/code/route.ts").GET(new Request("https://example.com/owner/code"));
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "https://example.com/");
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /portfolio_open_code=[a-f0-9-]{36}/);
  assert.match(cookie, /Max-Age=60/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=lax/i);
  assert.ok(!cookie.includes("HttpOnly"));
  assert.ok(!cookie.includes("portfolio_owner_entry"));
  assert.ok(!cookie.includes("portfolio_owner_v2"));
});

test("a forged dialog marker grants neither Studio access nor FER proof and never reaches password checks", async () => {
  const cookie = { portfolio_open_code: marker };
  const load = serverModules({ env: { NODE_ENV: "development" }, cookie, mocks: {
    "@/lib/owner-db": { ownerRpc: () => assert.fail("UI intent reached owner storage") },
  } });
  assert.equal(await load("src/lib/owner-access.ts").hasOwnerSession(), false);
  assert.equal(await load("src/lib/owner-entry.ts").hasOwnerEntry(), false);
  const response = await load("src/app/api/auth/login/route.ts").POST(new Request("http://localhost:3000/api/auth/login", {
    method: "POST", headers: { origin: "http://localhost:3000", "content-type": "application/json" }, body: '{"password":"fixture-only"}',
  }));
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("set-cookie"), null);
});

test("an authenticated owner can visit Studio directly without dialog intent", async () => {
  const load = serverModules({ mocks: { "@/lib/session": { SESSION_COOKIE: "portfolio_owner_v2", verifySessionToken: async () => true } } });
  const response = await load("src/proxy.ts").proxy({
    url: "http://localhost:3000/studio", nextUrl: { pathname: "/studio" }, cookies: { get: () => ({ value: "owner-session" }) },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("location"), null);
  assert.equal(response.headers.get("set-cookie"), null);
});
