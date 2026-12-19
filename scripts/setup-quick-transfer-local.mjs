import { readFile, writeFile } from "node:fs/promises";

// Local-only setup. Never send a hosted credential to this script's backend.
// Generate the ignored status file using the Supabase CLI; do not print it.
const root = new URL("../", import.meta.url);
const statusPath = new URL("private/quick-transfer/status.json", root);
const envPath = new URL(".env.local", root);

try {
  const status = JSON.parse(await readFile(statusPath, "utf8"));
  const base = status.API_URL;
  const key = status.SERVICE_ROLE_KEY || status.SECRET_KEY;
  const url = new URL(base);
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname) || typeof key !== "string" || key.length < 40) throw new Error();
  const headers = { apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}), "Content-Type": "application/json" };
  const bucket = "quick-transfer-private";
  const existing = await fetch(`${url.origin}/storage/v1/bucket/${bucket}`, { headers });
  if (existing.ok) {
    const info = await existing.json();
    if (info.public !== false || Number(info.file_size_limit) !== 26214400) throw new Error();
  } else {
    if (![400, 404].includes(existing.status)) throw new Error();
    const created = await fetch(`${url.origin}/storage/v1/bucket`, { method: "POST", headers,
      body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: 26214400, allowed_mime_types: ["application/octet-stream"] }) });
    if (!created.ok) throw new Error();
  }
  const configured = await fetch(`${url.origin}/rest/v1/rpc/quick_transfer_configure_cleanup`, {
    method: "POST", headers, body: JSON.stringify({ p_url: "http://supabase_kong_quick-transfer:8000", p_key: key }),
  });
  if (!configured.ok || await configured.json() !== true) throw new Error();
  let env = await readFile(envPath, "utf8");
  for (const [name, value] of Object.entries({ QUICK_TRANSFER_SUPABASE_URL: url.origin, QUICK_TRANSFER_SUPABASE_SECRET_KEY: key })) {
    env = env.replace(new RegExp(`^${name}=.*(?:\\r?\\n|$)`, "gm"), "").trimEnd() + `\n${name}=${value}\n`;
  }
  await writeFile(envPath, env, { mode: 0o600 });
  console.log("Local private transfer bucket and automatic cleanup configured. Local credentials saved only in ignored .env.local.");
} catch {
  console.error("Local Quick Transfer setup failed. Check the local Supabase stack and ignored status file; no credential values were displayed.");
  process.exitCode = 1;
}
