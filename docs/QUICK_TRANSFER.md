# Quick Transfer — owner-only personal device transfer

Quick Transfer appears directly above the other cards on the Studio home page. It is absent on Profile & About and other pages. The inline panel accepts one file (including ZIP for a folder) or one HTTPS link, with an optional material name. A blank name falls back to the original file name or link domain. The limit is 25 MiB per nonempty file.

Only one item is active per owner environment scope. A successful replacement restarts its 24-hour lifetime; staging an upload or a failed upload does not replace the old item. The database sets creation/expiry times at activation, not at the beginning of the upload. Compare-and-swap rejects stale device versions and asks the owner to Refresh transfer before retrying. Separate devices can log in through FER/password and use Refresh transfer to load the latest item.

All metadata, prepare/complete operations and downloads/open-link actions require the existing owner session; mutations also require the exact permitted Origin. FER proof alone cannot access a transfer. No public share route or signed download URL is generated. Files are streamed through the owner API as attachments with no-store/nosniff headers. Every new access checks the current item, scope and database expiry. A replaced or expired ID is rejected even if its private object is awaiting physical cleanup. Already downloaded copies and in-flight bytes cannot be recalled. Expiration of a saved link removes it from Quick Transfer, not from the external site it points to.

## Storage and automatic cleanup

The dedicated `quick-transfer-private` Storage bucket must be private, restricted to application/octet-stream uploads and capped at 26,214,400 bytes. The RLS-protected `quick_transfer_items`/`quick_transfer_slots` tables and service-only RPCs hold the private metadata. They are not part of the public profile content or its cache. A unique partial index enforces at most one active item per scope. Optional title is separate from the random object path, so filenames do not control Storage paths.

After owner authorization, prepare reserves a random UUID path and issues an upload-only capability. The browser sends bytes directly to Storage without receiving a server credential. Finalization requires an owner session again and checks the stored size before committing the replacement. Candidates expire after ten minutes. Storage's signed upload capability itself lasts two hours, so garbage records are retained for 125 minutes and retried: a late upload replay cannot become an active transfer or leave an untracked file behind.

Database-time access expires at exactly 24 hours, independently of the UI countdown and cleanup schedule. A Supabase Cron job runs `private.cleanup_quick_transfer()` every minute. It retires expired slots/candidates and deletes garbage objects through the Storage API, never by deleting `storage.objects` rows. Physical deletion normally follows within one job interval; failures remain queued for retry. Short-lived upload capabilities may recreate only their old private candidate path; retained cleanup records remove such late objects too. The previous transfer is inaccessible immediately after replacement. Temporary staging/cleanup objects do not count as additional active items.

Cleanup uses the `http` and `pg_cron` database extensions and credentials stored encrypted in Vault. The cleanup function is SECURITY INVOKER, lives in the non-public private schema, and is revoked from public/anon/authenticated/service_role; the database job executes it. Application RPCs are SECURITY INVOKER and service-role-only. The setup RPC installs the Storage URL/key privately into Vault and never returns decrypted values. Migration/configuration contain no real secret.

The countdown runs in the browser using the database timestamp as its reference. There is no periodic authenticated background fetch or keep-alive: Refresh transfer is explicit, preserving the owner session's 30-minute idle policy.

## Local-only testing

The hosted migration/cron installation was rejected by automatic approval review because the current instruction permits local testing and commit without deployment. Do not work around this through another hosted API. Hosted schema, buckets, Vault values and cron jobs were not changed by this feature. The local test stack is isolated in ignored `private/quick-transfer`, using the existing Docker installation; unrelated containers must not be stopped or altered.

Use the installed Supabase CLI's help before running commands. A fresh local setup is:

```powershell
New-Item -ItemType Directory -Force private/quick-transfer/supabase/migrations
npx --yes supabase init --workdir private/quick-transfer
Copy-Item supabase/migrations/20261217022156_quick_transfer.sql private/quick-transfer/supabase/migrations/
npx --yes supabase start --workdir private/quick-transfer --exclude realtime,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor *> private/quick-transfer/start.log
npx --yes supabase status --workdir private/quick-transfer --output json > private/quick-transfer/status.json
node scripts/setup-quick-transfer-local.mjs
```

The private status/log files can contain local credentials; never commit or paste them. The setup script creates only a loopback/local private bucket and configures local cleanup, then writes the two override settings to ignored `.env.local`. It refuses a non-loopback backend. Restart the existing Next development server if it does not reload the environment. Local owner login/profile continue using the pre-existing main connection; Quick Transfer alone uses the isolated local database and Storage. Keep the local Docker stack running to use this local feature and its cleanup job.

`QUICK_TRANSFER_SUPABASE_URL` and `QUICK_TRANSFER_SUPABASE_SECRET_KEY` must be set together. When absent, the app uses the main Supabase connection, which needs a separately authorized hosted activation before this feature works there. HTTP backend URLs are accepted only for loopback in nonproduction development; production requires HTTPS. The server scope comes from `OWNER_SESSION_SCOPE`, so environments cannot read one another's transfer slots.

Future hosted activation requires separate authorization for the migration/extensions, private bucket, private Vault configuration and scheduled deletion job. It must not happen as a side effect of a local commit. Current Vercel application/DNS/environment settings are unchanged. The native direct upload path avoids routing large file bodies through a future Vercel function; downloads are streamed through the guarded server route.

## Checks

Run lint, typecheck, `npm test` and a local build. `tests/quick-transfer-db.sql` is intended only for the isolated local database and rolls back its fixture scope. After local setup, run `node tests/quick-transfer-local.mjs` for real Storage/database checks. It refuses hosted URLs, uses a random disposable scope, verifies upload/download bytes, private access, replacement/expiry and late upload replay cleanup, then removes only its own fixtures. It invokes the installed cleanup function directly; separately verify successful scheduled runs in `cron.job_run_details`. Record observed results and limitations in `docs/PROGRESS.md`.
