# Studio access codes

Available locally and, following owner-authorized release on 18 December 2026, at `https://ferciano.dev/studio/codes`, `/studio/codes/new`, `/studio/codes/[id]`.
Production application commit is `cc8a025`, READY deployment `dpl_BMAaiNiS2YWjFa3jiDYj28LGJDk3`. Hosted migration `20261218055135_studio_hyperlink_codes` matches checked-in `20261218044634_studio_hyperlink_codes.sql`. Public authorization checks, rolled-back hosted SQL assertions and authenticated production CRUD verification passed. The owner signed in privately and explicitly authorized a disposable test hyperlink; it was removed after verification on 19 December 2026. Existing routes remain unchanged. See `DEPLOYMENT_PREP.md` and `PROGRESS.md` for evidence and the minor UI limitation below.

## Supported operations

- Search code/title and filter owner, hyperlink or gift, and Active, Inactive or Expired. The list and saved detail use the same status rule: inactive takes precedence; an enabled route whose expiry is at/before the current time is expired. An inactive record can retain a past expiry.
- Create hyperlinks (inactive by default), edit code/title/HTTPS destination, activate/deactivate, set/clear expiry and permanently delete after confirmation. Expiry form values are explicitly UTC. Past expiry values are allowed.
- FER and every owner/gift route are read-only. Types cannot be changed. Gift creation, PIN/reset, publishing, content editing, photos and the future gift tree experience are deferred. Existing public placeholder behavior is preserved, without new controls to create or modify it. All future new gifts are intended to require an additional PIN; the complete recipient/session design must be discussed before implementing it.

Codes normalize on the server using the same helper as the public resolver: trim, uppercase and replace runs of ASCII spaces between words with a hyphen. Canonical codes contain 3–32 ASCII letters/numbers/hyphens/underscores, beginning/ending with a letter or number. FER is reserved. Titles contain 1–120 characters. URL validation requires an explicit HTTPS URL without whitespace, control characters or embedded credentials, and at most 2,048 characters after URL normalization. Only the saved database destination controls public redirects.

Inactive, expired, renamed and deleted hyperlink codes fail subsequent lookups. A hyperlink does not issue a revocable content session: someone who already knows the external destination may still open it. Existing owner sessions remain independent of the login entrance. No gift cookie/session revocation behavior changes in this slice, since gift mutations are unavailable.

## Authorization, persistence and conflicts

The existing Studio layout/proxy guards cover the new pages and namespace. Each page and API also checks the owner session; private data functions independently check it before backend access. Mutations additionally require the exact configured Origin. No public table grants, browser database credential or new Server Action is introduced. FER proof and the public placeholder cookie never authorize these endpoints.

`GET/POST /api/studio/codes` and `GET/PATCH/DELETE /api/studio/codes/[id]` return private/no-store responses. Read payloads select only route metadata, never recipient names, PIN hashes or gift content. Lists read pages of 500 records. Validation is bounded and rejects unknown/type/private fields. Save failures preserve the draft; reads do not substitute an empty successful list for an outage. A database-confirmed row is the save acknowledgment, and reloading reads Supabase again. After an ambiguous network failure, reload saved data before retrying a mutation.

Migration `20261218044634_studio_hyperlink_codes.sql` adds an integer version to existing `code_routes` and a trigger that increments it and updates `updated_at` on every update, including direct SQL updates. The service-only SECURITY INVOKER RPC with a fixed empty search path locks the row and compares the expected version for edits and deletion. A stale request returns 409, duplicates return 409 with a code field error, and protected owner/gift routes return 403. A hyperlink with an unexpected `gift_pages` relation is also protected, so Studio cannot trigger the existing cascade deletion of private gift data. RLS and browser-facing grants remain unchanged.

Known minor UI issue from production verification: when another tab renames a route, Reload saved code refreshes the form and version correctly, but the server-rendered page heading can retain the previous code until a browser refresh. The saved code, resolver and version conflict protection are correct. No application change was bundled into the verification-only follow-up.

## Local isolation and operation

The existing ignored Docker stack `private/quick-transfer` is reused for code testing; its transfer rows/bucket are not reset or replaced. Code and owner schema were added only to this local database. Do not reset the stack or stop unrelated containers. A new isolated database needs the initial code/gift migration, owner migration (includes FER), and the new code-version migration. Use the installed Supabase CLI help before managing local services. Apply schema only to the verified local target, and keep SQL migrations in Git.

After the schema exists and the stack is running, `node scripts/setup-codes-local.mjs` reads the ignored stack status and writes only `CODES_SUPABASE_URL` and `CODES_SUPABASE_SECRET_KEY` to ignored `.env.local`, without printing credentials. It validates loopback and the version column. Local code management refuses implicit fallback to hosted data; both overrides are required. The public resolver and Studio use the same code connection, so local code lookup tests see local rows rather than the production set. The normal owner login/session connection remains unchanged.

Run the app with an available port and matching `OWNER_APP_ORIGIN`, for example the documented port 3010 in `OWNER_ACCESS.md`. No background authenticated polling extends owner sessions; the status clock updates in the browser only. Restart after environment changes.

Production accepts no local overrides and uses the existing hosted connection. The new migration was applied/verified before the authorized application release; no existing code, title, URL, status, expiry, or gift content was edited. Code management is global to that code database, unlike environment-scoped owner sessions; previews must not be configured to edit production code rows.

## Verification

- `npm run lint`, `npm run typecheck`, `npm test`, `node node_modules/next/dist/bin/next build --webpack`.
- `tests/studio-codes-db.sql`: rolled-back synthetic SQL assertions, only on the isolated local database.
- `node tests/studio-codes-local.mjs`: real local Supabase CRUD/readback/resolver, duplicate and concurrent-edit/delete conflicts, expiry removal, rename and owner protection. Refuses a hosted URL and removes only its disposable hyperlink fixture.
- Browser verification uses disposable local credentials, the real local database and a test-only transport adapter for the existing HTTPS-only owner transport. Private test scripts/credentials/screenshots stay ignored. No hosted credential or real gift content is needed.
