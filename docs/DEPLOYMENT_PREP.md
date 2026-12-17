# Deployment preparation

Updated: 17 December 2026. The release below supersedes the historical preparation notes.

## Current production release — 17 December 2026

- [ferciano.dev](https://ferciano.dev) serves READY production deployment `dpl_7K3AJcuNXMYDY2Tf7DdRVhMBz3Qz`, immutable URL `https://ferciano-portfolio-fyqupi4x3-fz-raichu.vercel.app`, exact commit `100e65bd76e93ce0d34102b8ec682cf74e3cf14a` from `codex/day-04-owner-access`, runtime region `sin1`. This releases owner login/sessions, clean FER entry, Profile & About editing and private Quick Transfer. Previous production deployment `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn` remains the rollback reference.
- Branch is pushed; [draft PR #1](https://github.com/FzRaichu/Portofolio/pull/1) is stacked on `codex/code-hyperlink`. `main` remains the older baseline. Git automation is still unconnected; deployments use exact reviewed commits. A later documentation-only commit records verification without changing the deployed application.
- Production uses `OWNER_APP_ORIGIN=https://ferciano.dev`, `OWNER_SESSION_SCOPE=ferciano-production`, `SITE_CONTENT_SCOPE=production`, and the current owner hash in sensitive `OWNER_PASSWORD_HASH_B64`. Preview uses separate scopes. Main Supabase/server secrets remain sensitive; no local Quick Transfer override or private fixture was uploaded. HTTPS/www redirects and existing DNS/protection settings were preserved.
- Owner explicitly approved hosted private transfer storage, Vault configuration and irreversible scheduled 24-hour/replacement deletion after automatic review requested that specific approval. Hosted migration `20261217030402_quick_transfer` corresponds to checked-in `20261217022156_quick_transfer.sql`. Dedicated bucket `quick-transfer-private` is private, 25 MiB, application/octet-stream only. Cleanup job is active every minute; Vault stores its configuration privately. No auth/profile migration was rerun.
- GitHub CI passes after generating Next route types before standalone typecheck. Protected preview `dpl_GqmjQP5fPGypptqAJGBse4CbzoMW` reached READY; platform-authenticated public/redirect/API smoke checks passed without disabling deployment protection. Browser checks ran against the final public domain after release. See [PROGRESS.md](PROGRESS.md), [OWNER_ACCESS.md](OWNER_ACCESS.md) and [QUICK_TRANSFER.md](QUICK_TRANSFER.md) for verification details, private access and cleanup behavior.
- Hosted real-file upload/download bytes, private URL denial, replacement/conflict and scheduled physical deletion passed using disposable scoped fixtures. Final-domain FER/password, Skip redirects, persisted profile save, persisted optional-name link, desktop/mobile, logout and FER-only/API denials passed. Final HTTPS root is 200; HTTP/www redirect 308 to the apex. Error/fatal runtime scan returned no groups in the checked release window. This is smoke verification, not a load test or monitoring setup.
- Redis/contact delivery and Supabase inbox migration remain separate outstanding work. Skills/projects/contact editors and private recipient/PIN gifts have not been added by this release. Do not use public gift placeholders as private access.

## Historical checkpoint — 4 December 2026

- Supabase project: `ferciano-portfolio` in Singapore (`ap-southeast-1`), project ref `iuwkqlmkmvuhmlvadmkb`.
- Hosted migration `20261201191624_create_code_routes_and_gift_pages` has been applied. Its schema is recorded in [`supabase/migrations/20261201191624_create_code_routes_and_gift_pages.sql`](../supabase/migrations/20261201191624_create_code_routes_and_gift_pages.sql). Do not apply that migration a second time to the existing hosted project.
- `code_routes` supports `owner`, `hyperlink`, and `gift`; only one owner row can exist. `gift_pages` holds a greeting and a PIN hash for a gift route. Both tables have RLS enabled and expose no `anon`/`authenticated` table permissions or access policies. The requested active hyperlink record was inserted and verified on 2 December 2026; gift pages remain unimplemented. Supabase's earlier security issue check returned no warnings.
- Code entry is deployed with a server-only Supabase lookup, stored HTTPS hyperlink redirects, and internal public gift placeholders. Optional Upstash Redis still serves editable content/inbox and the existing owner authentication remains separate. Owner route codes remain unavailable; a gift code never grants an owner session or private gift access.
- Vercel project `ferciano-portfolio` (`prj_qAsVAqAKg8OBHrP84sMOD5dPbBqX`) belongs to team `FzRaichu` (`team_mWMw0JV57qrUNTXfhcpwbcl4`), using Next.js and Node.js 22. Deployment `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn` is READY in Production, in Singapore (`sin1`), from exact GitHub commit `35698f091292488dfa29d622c56e24332f6f83f6` on `codex/code-hyperlink`. Full animation now defaults on regardless of the device reduced-motion preference; visitors can still choose Still view manually. Previous production deployment: `dpl_38eNJL4gqGD1FdSDu11A7ZCSCjz2` from `09720ed`.
- The public site is [ferciano.dev](https://ferciano.dev). `http://ferciano.dev` and `https://www.ferciano.dev` redirect with 308 to the HTTPS apex. The Vercel alias [ferciano-portfolio.vercel.app](https://ferciano-portfolio.vercel.app) also serves this deployment.
- Deployment was created directly from the reviewed commit, without persistent Git automation. `main` remains the older baseline; do not deploy it until the dependent branches are reviewed and merged. Vercel's Git deployment context confirms no linked projects. Future pushes do not automatically publish.
- The owner explicitly approved copying `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SESSION_SECRET`, and `AUTH_PASSWORD_HASH_B64` from local configuration to this project's Preview and Production environments. Secrets are stored as sensitive; no values were printed or committed. Redis and Resend remain unconfigured: throttling is per process, editor/inbox persistence is unavailable, and the contact form falls back to a direct-email message instead of reporting successful delivery.

## Verified production behavior

- The latest remote build completed successfully in Vercel. The immutable deployment URL is `https://ferciano-portfolio-c5qho3u7c-fz-raichu.vercel.app` and remains subject to existing deployment protection. This update reused the existing domain and environment configuration; no migrations or secret changes were required.
- Full-motion release on 4 December: lint, explicit typecheck, 30 existing tests, and the local Webpack production build passed. On both the local build and final domain, Chrome with reduced motion on/off at 1440×1000 and 390×844 verified default entrance canvas painting, CSS animation, live 3D, manual pause/resume, explicit pause surviving reload, device-preference changes preserving the site choice, no overflow and no page errors. A storage-denied browser context also passed. Final-domain gift/T246/Skip/owner-denial checks passed at both sizes. WebGL availability remains a browser/GPU requirement; default full motion does not bypass a WebGL failure.
- On 4 December, lint, explicit typecheck, all 30 tests, and the local Webpack production build passed before release. Chrome at 1440×1000 and 390×844 passed on both the local production build and `ferciano.dev`: Santa/clown artwork, lowercase Enter/button submission, refresh, cookie-based access and denial, unknown codes, T246 regression, Skip, owner API denial, live WebGL, and no overflow/page errors. The HTTPS apex returned 200, `www` returned 308 to the apex, and direct `/birthday` without a cookie returned 307 to `/`.
- Gift release checks on 3 December: lint, explicit typecheck, all 30 tests, and the local Webpack build passed. The initial sandboxed build hit an output-directory EPERM; the permitted build succeeded. Local and final-domain Chrome checks at 1440×1000 and 390×844 passed for both gift illustrations, lowercase Enter/button submission, refresh, cookie attributes, denial after cookie removal, direct-access denial, owner API denial, unknown codes, T246, Skip, live WebGL, and no horizontal overflow/page errors. HTTPS returned 200, `www` returned 308, and direct `/birthday` without access returned 307 to `/`.
- On 3 December, lint, explicit typecheck, all 26 tests, and the local Webpack production build passed. Chrome checks on the local build and final public domain at 1440×1000 and 390×844 verified portrait image decoding, updated About content, Skills open/Escape close, all four animated project WebP assets returning 200, no horizontal overflow, no page errors, and a live Three.js WebGL context. Production HTTPS returned 200 and `www` returned 308 to the apex. Real Supabase code redirect/denial checks were repeated successfully on the final domain after the release.
- At the first release, automated Chrome tests on both the Vercel alias and `ferciano.dev` at 1440×1000 and 390×844 verified Enter, lowercase button submission, the real hosted Supabase lookup, expected hyperlink navigation, unknown-code denial, Skip, a live Three.js WebGL context, no context loss, no horizontal overflow, and no page errors. Only the destination wheel document was intercepted; the deployed lookup and database were real.
- At the first release, `GET /api/messages` returned 401 without a session and `/inbox` returned 404 without a session. The runtime error/fatal log query returned no matching entries during that verification. Owner login with a real password and contact delivery were not tested.
- Name.com remains the authoritative DNS provider. Its record list was empty before custom records were added; no existing user records were removed. Both Vercel domain ownership challenges are verified, DNS configuration reports `misconfigured: false`, and normal TLS validation succeeded.

| Type | Host | Value | TTL |
| --- | --- | --- | --- |
| A | apex (blank in Name.com) | `216.198.79.1` | 300 |
| A | apex (blank in Name.com) | `64.29.17.1` | 300 |
| CNAME | `www` | `68d0a7e2170e0f7a.vercel-dns-017.com` | 300 |
| TXT | `_vercel` | Two project-provided ownership verification records, one per domain | 300 |

These targets were returned for this project by Vercel. Reinspect the project before future DNS changes; do not reuse these as universal Vercel defaults.

## Integration contract for the website developer

1. Add a server-only Supabase data layer when building code entry. Set the project URL and a secret/service-role key in local and Vercel server environment variables; choose final variable names in code and document them in `.env.example` with blank values. Never use a `NEXT_PUBLIC_` prefix for the secret key or commit its value.
2. Normalize submitted route codes to uppercase, then look up only active, unexpired rows on the server. Parse hyperlink destinations as URLs, require HTTPS, and redirect only to the stored destination. Apply rate limits to lookup attempts and avoid revealing private route metadata on failed attempts.
3. An `owner` route may lead to the owner login page; knowing its route code must not create an owner session. Reuse the existing protected login/session checks or replace them deliberately before exposing studio tools.
4. For `gift`, verify the friend name and six-digit PIN on the server against a slow hash; keep the PIN as a string so leading zeroes survive. Rate-limit attempts, use short-lived revocable access, and serve only active, published gift pages. Store no plaintext PIN.
5. A gift page must reference a route of type `gift`; enforce this in the application now or with a later database constraint/trigger. Set `updated_at` in updates; the current schema only supplies its initial default.
6. Keep contact messages and portfolio editing on the existing storage path until a separate, tested migration to Postgres is ready. The two current tables do not replace Redis or provide an inbox.

## Local code lookup configuration

1. Copy `.env.example` to `.env.local` only if the local file does not already exist. Preserve existing owner credentials.
2. Set `SUPABASE_URL` to `https://iuwkqlmkmvuhmlvadmkb.supabase.co`. Set `SUPABASE_SECRET_KEY` privately from the project's Settings → API Keys. A modern secret key is preferred; a legacy service-role key is also supported. Neither variable uses `NEXT_PUBLIC_`; do not paste keys into chat, tests, screenshots, or Git.
3. Restart the local Next.js server after changing environment variables. Submit an active hyperlink code with Enter or the arrow button. Missing configuration or upstream errors produce a temporary-unavailability message without redirecting.
4. Code lookup allows ten attempts per minute. Set the existing `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for an atomic shared limit across Vercel instances. Without Redis, the bounded in-memory fallback is per process and resets on restart. Vercel's trusted forwarded IP identifies visitors; other hosts share a bucket until a trusted proxy integration is added. Redis failure denies attempts rather than bypassing the limit.
5. Lookup is uncached, normalizes uppercase, selects active/unexpired records, and validates only the stored hyperlink URL as HTTPS without embedded credentials. Failures do not disclose private titles, types, destinations, or existence. Gift codes open only public placeholders through their separate cookie; owner route access remains unavailable and existing owner credential/session checks are unchanged.

Preview and Production server variables are configured. For future changes, build and verify the intended commit before release; configure Redis for distributed throttling. Never weaken deployment protection merely to run a preview test.

## Remaining operational checkpoints

1. Review and merge the dependent feature branches before selecting a permanent production branch and connecting Git automation. Until then, deploy only reviewed exact commits manually.
2. Configure Redis privately for shared throttling, persistent edits, and inbox storage. Configure Redis or verified Resend delivery before expecting contact submissions to arrive; repeat delivery and owner-session tests after setup.
3. Build future previews and staged production deployments with their correct environment variables, test the deployed flow, then release. Preserve existing deployment protection and DNS records.
4. Keep owner-code and private-gift flows inaccessible until their authentication, revocation, and authorization checks are implemented and tested. Public placeholder access is separate.

## Gift placeholder released — 3 December 2026

The deployed application supports public gift placeholders, superseding the earlier not-ready behavior. Gift code lookup creates a distinct, signed 15-minute placeholder cookie and opens `/birthday`. The page rechecks the active, unexpired gift route server-side on each request. An ordinary internal title gives an empty section; internal titles `gift:devil` and `gift:annabel` select the requested public SVG illustrations. The two hosted records have been inserted and verified. `gift_pages` remains empty; no migration was rerun.

This is explicitly not the private gift authentication described in the integration contract. Do not add private content to this renderer or use its cookie to authorize `gift_pages`. Future recipient-name/PIN verification and private publication/access rules remain separate work. Owner authentication and table permissions are unchanged.

The owner subsequently authorized the initial gift release from `d128f5a`; that deployment was verified at `ferciano.dev` and has since been superseded by the current release above. No DNS change, new environment variable, or migration was needed. No private access codes were added to source or release metadata.

### Additional artwork released — 4 December 2026

Two additional active gift records were prepared in the hosted database on 3 December. Following the owner's separate redeploy request on 4 December, commit `09720ed` was released and verified in Production. It recognizes internal titles `gift:santa` and `gift:clown` for the new public SVG variants. The existing devil/doll behavior and private-gift security boundary are unchanged. No migration, DNS change, new environment variable, or database write was required during this release.
