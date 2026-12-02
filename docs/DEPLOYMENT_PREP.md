# Deployment preparation

Updated: 2 December 2026. This is an infrastructure handoff, not a deployment record.

## Current checkpoint

- Supabase project: `ferciano-portfolio` in Singapore (`ap-southeast-1`), project ref `iuwkqlmkmvuhmlvadmkb`.
- Hosted migration `20261201191624_create_code_routes_and_gift_pages` has been applied. Its schema is recorded in [`supabase/migrations/20261201191624_create_code_routes_and_gift_pages.sql`](../supabase/migrations/20261201191624_create_code_routes_and_gift_pages.sql). Do not apply that migration a second time to the existing hosted project.
- `code_routes` supports `owner`, `hyperlink`, and `gift`; only one owner row can exist. `gift_pages` holds a greeting and a PIN hash for a gift route. Both tables have RLS enabled and expose no `anon`/`authenticated` table permissions or access policies. The requested active hyperlink record was inserted and verified on 2 December 2026; gift pages remain unimplemented. Supabase's earlier security issue check returned no warnings.
- The feature branch connects code entry to a server-only Supabase lookup and HTTPS redirect. It is not deployed. Optional Upstash Redis still serves editable content/inbox and the existing owner authentication remains separate. Owner/gift route types fail safely with a not-ready message; a code never grants an owner session.
- Vercel project `ferciano-portfolio` (`prj_qAsVAqAKg8OBHrP84sMOD5dPbBqX`) now exists in team `FzRaichu` with the Next.js framework and Node.js 22. It is not connected to Git and has no deployment or attached domain. `ferciano.dev` still points to its existing Name.com DNS destination.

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
5. Lookup is uncached, normalizes uppercase, selects active/unexpired records, and validates only the stored URL as HTTPS without embedded credentials. Failures do not disclose private titles, types, destinations, or existence. Gift and owner route access remains unavailable here; existing credential/session checks are unchanged.

For a Vercel preview, privately configure these same server variables for Preview and configure Redis for distributed throttling. Review the preview and live lookup before considering Production variables, production deployment, or DNS. This session does not connect Git, deploy, or modify domains.

## Deployment checkpoints still ahead

1. Finish and verify the public site and the chosen server integration locally; keep unfinished private flows inaccessible.
2. Connect the existing Vercel project to the GitHub repository after confirming the intended production branch and reviewing the current web code. Check its preview build. Add required environment variables privately in Vercel for the correct environments. Never paste secret values into chat, Git, or screenshots.
3. Confirm the production branch and owner authentication before the first production deployment. Then test the live public site, forms, redirects, and access denials.
4. Attach `ferciano.dev` in Vercel, use the exact DNS records Vercel provides in Name.com, and verify apex, `www` redirect, and HTTPS after DNS propagation. Preserve unrelated DNS records.

The Vercel project is a shell only. No Git connection, credentials, deployment, or DNS change has been made.
