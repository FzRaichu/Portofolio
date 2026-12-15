# Profile & About — local development

Log in through FER and the owner password at http://localhost:3001, then open Studio → Profile & About. Direct `/studio/profile` access still requires a valid owner session. No application release has been performed.

## Editing

The first editor covers name, role, tagline, bio, location, education details, current study/major, and current job title/type/organization. Save changes publishes these fields directly; this feature has no draft/publish workflow. Cancel restores the last confirmed save. Unsaved edits warn before leaving/reloading. Validation or storage failure preserves the draft. A stale version returns 409 and offers Reload latest profile after confirming that unsaved edits may be discarded.

Name/location appear in the portfolio, study/work values feed the existing About cards, and education details appear in About when nonempty. Clearing the current-study/work title hides that card. Role and tagline feed the public page metadata and terminal introduction; the existing Hero composition is preserved. The existing biography behavior is retained: a biography different from the original default appears below study/work. The fixed About principle headline and personal note are not part of this editor.

## Durable storage and access

`public.site_profile` stores one public profile document per scope, with `content` JSONB, an integer `version` and database `updated_at`. A document keeps the existing profile/contact shape together; explicit field allowlists determine what can be written and what is returned publicly. Authentication records, private gifts and inbox messages never belong in this table or its public DTO.

Migration `20261215095810_site_profile.sql` creates the RLS-protected table and the SECURITY INVOKER `save_site_profile` RPC. `20261215101251_restrict_profile_fields.sql` adds a database whitelist rejecting private/unknown JSON keys, including accidental privileged inserts, before they could enter a cached REST response. Anon/authenticated roles cannot read/write the table or call the RPC. The server uses its private Supabase credential; every write route independently checks the owner session, exact Origin, request size, supported fields and current version. Compare-and-swap in Postgres prevents stale-tab overwrites, including two competing first saves.

`SITE_CONTENT_SCOPE` optionally selects a namespace. The default is `development` under `next dev` and `production` under a production build. These are separate rows. For previews, choose an explicit isolated scope. For a local production-build smoke test of the current development content, set `SITE_CONTENT_SCOPE=development` in that process only. Do not assume development edits are already the production profile, or switch a future production scope without reviewing its data.

Until the first save in a scope, reads show the current safe defaults merged with existing Redis profile edits if configured. The first successful save copies that public content into Supabase without overwriting an existing row. Missing/failed Redis configuration never silently replaces existing Redis edits: the editor reports unavailable instead. Once the Supabase row exists, Redis profile keys are no longer read or written. Local Redis was unconfigured during this implementation; existing inbox data was untouched. Contact values are preserved, but contact editing is not enabled by this feature.

## Public caching

- All public components receive the same content through the existing layout/provider. They do not independently fetch from the database. Metadata/layout share a request-memoized loader.
- The central Supabase REST GET uses explicit Next.js `force-cache`, a scope-specific tag, and a 300-second revalidation interval. This uses the existing Data Cache without enabling Cache Components or adopting the deprecated `unstable_cache` API. Studio reads explicitly use `no-store`.
- After a confirmed save, the handler immediately expires the content tag using the two-argument `revalidateTag(tag, { expire: 0 })` and revalidates the root layout. The editor refreshes server props; public context accepts new content so a client navigation back to the portfolio does not retain an old local state copy.
- A cache miss still needs a database request. The public route remains dynamically rendered because it reads cookies for the access dialog; this change caches the public data, not the entire page as static CDN HTML. Development HMR/full reload cache behavior differs from the production build.
- On a cold-cache storage failure, public rendering can use safe built-in defaults; fresh editor reads fail visibly instead. A previously cached public response may remain available during revalidation failure. If a write commits but invalidation fails, the response explicitly says Saved with delayed public refresh; it does not report that the database write failed. Ordinary cache expiry is a retry path, not a guarantee that an unavailable database recovers within five minutes.

The public `/api/site-content` GET returns only public content, without edit version/session data. `/api/studio/profile` GET returns an uncached owner snapshot. Its PATCH accepts `{ "version": 2, "patch": { "bio": "Updated public bio" } }`; the compatibility `/api/site-content` PATCH uses the same handler. Unknown/contact/private fields, missing versions and invalid text are rejected. Limits are 6,000 characters for bio, 500 for other fields, and 64 KiB for the complete request.

## Verification and next work

Regression tests cover cache request options, public DTO filtering, legacy import, storage failures, validation/body limits, compare-and-swap conflicts, owner denial and invalidation order. A real local production build also demonstrated a persistent tagged fetch-cache entry reused across two public reads. This is evidence of the caching path, not a measured latency or load benchmark.

Direct database assertions use a rolled-back test scope. Browser checks exercised reversible bio/work changes, refresh persistence, public rendering, stale-tab rejection with retained draft, Reload latest, Cancel and validation. Test text was restored to the original profile. Further work remains feature by feature: contact editor, skills, projects, fuller dashboard, code/gifts, and inbox. No push or deploy is implied by this local checkpoint.
