import { readFile, writeFile } from "node:fs/promises";
import { emitKeypressEvents } from "node:readline";
import { hashOwnerPassword } from "../src/lib/owner-password.mjs";

async function hiddenPrompt(label) {
  if (!process.stdin.isTTY) throw new Error("Run this command in an interactive terminal.");
  process.stdout.write(label);
  emitKeypressEvents(process.stdin);
  const previousRaw = process.stdin.isRaw;
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise((resolve, reject) => {
    let value = "";
    function finish(error) {
      process.stdin.off("keypress", onKey);
      process.stdin.setRawMode(previousRaw);
      process.stdin.pause();
      process.stdout.write("\n");
      if (error) reject(error); else resolve(value);
      value = "";
    }
    function onKey(text, key) {
      if (key.ctrl && key.name === "c") return finish(new Error("Cancelled."));
      if (key.name === "return") return finish();
      if (key.name === "backspace") value = Array.from(value).slice(0, -1).join("");
      else if (text && !key.ctrl && !key.meta && !/[\r\n\x1b]/.test(text) && value.length < 256) value += text;
    }
    process.stdin.on("keypress", onKey);
  });
}

try {
  let password = await hiddenPrompt("New owner password (hidden): ");
  let confirmation = await hiddenPrompt("Confirm password (hidden): ");
  if (password !== confirmation) throw new Error("Passwords do not match.");
  const hash = await hashOwnerPassword(password);
  password = confirmation = "";
  const envPath = new URL("../.env.local", import.meta.url);
  const existing = await readFile(envPath, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  const setting = `OWNER_PASSWORD_HASH_B64=${Buffer.from(hash).toString("base64")}`;
  // Do not print the hash, password or existing environment file.
  const next = existing.replace(/^OWNER_PASSWORD_HASH_B64=.*(?:\r?\n|$)/gm, "").replace(/\s*$/, "\n") + setting + "\n";
  await writeFile(envPath, next, { mode: 0o600 });
  console.log("Owner hash saved privately to .env.local. Restart the local server; previous owner sessions will be rejected.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Password setup failed.");
  process.exitCode = 1;
}
