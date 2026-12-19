# Quick Transfer — owner-only personal device transfer

Quick Transfer appears on Studio home and is absent on Profile & About and other pages. It sits above the OWNER WORKSPACE introduction. The inline panel accepts one file (including ZIP for a folder) or one HTTPS link, with an optional material name. A blank name falls back to the original file name or link domain. The limit is 25 MiB per nonempty file.

The layout gives the active material a separate accent panel and Ready badge. Desktop distributes its identity, size/type, countdown and download/open action horizontally; smaller screens stack the identity/action around a two-column details row. The input area is separated below, with optional name and file/link side by side on wider screens and the submit action aligned right. Empty/unavailable states are centered. This visual revision was released to `ferciano.dev` on 17 December 2026; see `docs/PROGRESS.md` for verification.

The released compact revision reduces spacing and anchors Studio content near the top. Quick Transfer's title is a native disclosure button: click, Enter or Space toggles the panel between its open body and a rectangular header with a Ready/Working indicator. It defaults open on entry and refresh; collapse preference is not stored. The hidden body stays mounted to preserve drafts and selected files, while its controls leave the tab order. Collapse does not cancel a transfer or trigger a network request. Both closed headers use reduced padding (about 38px for the outer panel and 33px for the composer). This revision is live on `ferciano.dev` as application commit `cfd8081`, released on 17 December 2026.

When material is active, the Send a new transfer section starts collapsed and can be opened separately. With no active/unexpired material, the input form is always shown. Successful submission collapses the composer again. Its draft/input remains mounted when hidden.

The understated underlined Delete action opens a confirmation modal for the displayed item, with initial focus on Cancel. Cancel/Escape leave the material untouched. Confirmed clear sends the captured item ID and version through the guarded owner API; a stale confirmation returns 409 instead of deleting a newer replacement. Service-only `quick_transfer_clear` atomically retires the slot, increments its version and queues existing cleanup. Access ends immediately; private bytes are deleted by the existing cleanup job with retry/tombstone protection. Clearing a link does not affect its external destination. A failed request keeps the modal open with an error; refresh resolves uncertain outcomes. The clear migration is active in hosted Supabase under the owner-authorized release: hosted version `20261217113647_quick_transfer_clear` corresponds to checked-in `20261217111858_quick_transfer_clear.sql`. Hosted rolled-back synthetic SQL tests and service-only grants passed; the actual active production file was preserved during browser confirmation/cancellation checks.

Only one item is active per owner environment scope. A successful replacement restarts its 24-hour lifetime; staging an upload or a failed upload does not replace the old item. The database sets creation/expiry times at activation, not at the beginning of the upload. Compare-and-swap rejects stale device versions and asks the owner to Refresh transfer before retrying. Separate devices can log in through FER/password and use Refresh transfer to load the latest item.

All metadata, prepare/complete operations and downloads/open-link actions require the existing owner session; mutations also require the exact permitted Origin. FER proof alone cannot access a transfer. No public share route or signed download URL is generated. Files are streamed through the owner API as attachments with no-store/nosniff headers. Every new access checks the current item, scope and database expiry. A replaced or expired ID is rejected even if its private object is awaiting physical cleanup. Already downloaded copies and in-flight bytes cannot be recalled. Expiration of a saved link removes it from Quick Transfer, not from the external site it points to.

## Storage and automatic cleanup

The dedicated `quick-transfer-private` Storage bucket must be private, restricted to application/octet-stream uploads and capped at 26,214,400 bytes. The RLS-protected `quick_transfer_items`/`quick_transfer_slots` tables and service-only RPCs hold the private metadata. They are not part of the public profile content or its cache. A unique partial index enforces at most one active item per scope. Optional title is separate from the random object path, so filenames do not control Storage paths.

After owner authorization, prepare reserves a random UUID path and issues an upload-only capability. The browser sends bytes directly to Storage without receiving a server credential. Finalization requires an owner session again and checks the stored size before committing the replacement. Candidates expire after ten minutes. Storage's signed upload capability itself lasts two hours, so garbage records are retained for 125 minutes and retried: a late upload replay cannot become an active transfer or leave an untracked file behind.

Database-time access expires at exactly 24 hours, independently of the UI countdown and cleanup schedule. A Supabase Cron job runs `private.cleanup_quick_transfer()` every minute. It retires expired slots/candidates and deletes garbage objects through the Storage API, never by deleting `storage.objects` rows. Physical deletion normally follows within one job interval; failures remain queued for retry. Short-lived upload capabilities may recreate only their old private candidate path; retained cleanup records remove such late objects too. The previous transfer is inaccessible immediately after replacement. Temporary staging/cleanup objects do not count as additional active items.

Cleanup uses the `http` and `pg_cron` database extensions and credentials stored encrypted in Vault. The cleanup function is SECURITY INVOKER, lives in the non-public private schema, and is revoked from public/anon/authenticated/service_role; the database job executes it. Application RPCs are SECURITY INVOKER and service-role-only. The setup RPC installs the Storage URL/key privately into Vault and never returns decrypted values. Migration/configuration contain no real secret.

The countdown runs in the browser using the database timestamp as its reference. There is no periodic authenticated background fetch or keep-alive: Refresh transfer is explicit, preserving the owner session's 30-minute idle policy.

## Local-only testing

The initial implementation was local-only. Hosted activation was blocked by automatic approval review until the owner explicitly approved the dedicated private bucket, Vault configuration and permanent 24-hour/replacement deletion on 17 December 2026. The hosted migration and cleanup configuration have now been installed under that approval. The separate local test stack remains isolated in ignored `private/quick-transfer`, using the existing Docker installation; unrelated containers must not be stopped or altered.

Use the installed Supabase CLI's help before running commands. A fresh local setup is:

```powershell
New-Item -ItemType Directory -Force private/quick-transfer/supabase/migrations
npx --yes supabase init --workdir private/quick-transfer
Copy-Item supabase/migrations/20261217022156_quick_transfer.sql private/quick-transfer/supabase/migrations/
Copy-Item supabase/migrations/20261217111858_quick_transfer_clear.sql private/quick-transfer/supabase/migrations/
npx --yes supabase start --workdir private/quick-transfer --exclude realtime,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor *> private/quick-transfer/start.log
npx --yes supabase status --workdir private/quick-transfer --output json > private/quick-transfer/status.json
node scripts/setup-quick-transfer-local.mjs
```

The private status/log files can contain local credentials; never commit or paste them. The setup script creates only a loopback/local private bucket and configures local cleanup, then writes the two override settings to ignored `.env.local`. It refuses a non-loopback backend. Restart the existing Next development server if it does not reload the environment. Local owner login/profile continue using the pre-existing main connection; Quick Transfer alone uses the isolated local database and Storage. Keep the local Docker stack running to use this local feature and its cleanup job.

`QUICK_TRANSFER_SUPABASE_URL` and `QUICK_TRANSFER_SUPABASE_SECRET_KEY` must be set together. When absent, the app uses the main Supabase connection, which needs a separately authorized hosted activation before this feature works there. HTTP backend URLs are accepted only for loopback in nonproduction development; production requires HTTPS. The server scope comes from `OWNER_SESSION_SCOPE`, so environments cannot read one another's transfer slots.

Production uses the main hosted connection with no local transfer overrides. The owner/content scopes are `ferciano-production` / `production`; the permitted mutation origin is `https://ferciano.dev`. Preview uses separate scopes. Owner hashes and backend keys are sensitive server environment variables, never public configuration. Future credential rotation must also update cleanup's Vault configuration privately. The native direct upload path avoids routing large file bodies through a Vercel function; downloads stream through the guarded server route. See `docs/PROGRESS.md` for release status and observed verification; a Git commit alone never activates hosted storage.

## Checks

Run lint, typecheck, `npm test` and a local build. `tests/quick-transfer-db.sql` is intended only for the isolated local database and rolls back its fixture scope. After local setup, run `node tests/quick-transfer-local.mjs` for real Storage/database checks. It refuses hosted URLs, uses a random disposable scope, verifies upload/download bytes, private access, replacement/expiry and late upload replay cleanup, then removes only its own fixtures. It invokes the installed cleanup function directly; separately verify successful scheduled runs in `cron.job_run_details`. Record observed results and limitations in `docs/PROGRESS.md`.
