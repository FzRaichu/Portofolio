import { readFile, writeFile } from "node:fs/promises";

// Reuse the existing isolated Docker stack, never a hosted connection.
try {
  const config = JSON.parse(await readFile(new URL("../private/quick-transfer/status.json", import.meta.url), "utf8"));
  const url = new URL(config.API_URL);
  const key = config.SERVICE_ROLE_KEY || config.SECRET_KEY;
  if (url.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(url.hostname) || typeof key !== "string" || key.length < 40) throw new Error();
  const response = await fetch(`${url.origin}/rest/v1/code_routes?select=version&limit=0`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error();
  const path = new URL("../.env.local", import.meta.url);
  const existing = await readFile(path, "utf8");
  const lines = existing.split(/\r?\n/).filter(line => !/^CODES_SUPABASE_(URL|SECRET_KEY)=/.test(line));
  await writeFile(path, `${lines.join("\n").trimEnd()}\nCODES_SUPABASE_URL=${url.origin}\nCODES_SUPABASE_SECRET_KEY=${key}\n`, { mode: 0o600 });
  console.log("Isolated local codes connection configured in ignored .env.local. Owner/session connection unchanged.");
} catch {
  console.error("Local code setup failed. Check the isolated stack, schema migration and ignored status file. No credentials were displayed.");
  process.exitCode = 1;
}
