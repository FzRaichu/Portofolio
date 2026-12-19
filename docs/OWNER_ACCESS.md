# Local owner access — checkpoint 2

Studio provides login/session controls, the Profile & About editor at `/studio/profile`, and an owner-only Quick Transfer panel on Studio home. Code management at `/studio/codes` adds hyperlink CRUD, with owner/gift routes read-only; it was released to production on 18 December 2026 as `cc8a025`. Public authorization, hosted SQL and authenticated production CRUD verification passed, with the disposable test hyperlink cleaned up on 19 December. See [CODE_MANAGEMENT.md](CODE_MANAGEMENT.md) for local isolation, migration, supported operations and a minor stale-heading UI limitation. Contact editing, skills/projects CRUD, private gift management and the inbox migration remain separate features. Portfolio inline editing is disabled. See [PROFILE_EDITOR.md](PROFILE_EDITOR.md) and [QUICK_TRANSFER.md](QUICK_TRANSFER.md) for storage, setup and editing behavior.

## Run locally

From this checkout, run:

```powershell
$env:OWNER_APP_ORIGIN='http://localhost:3010'
node node_modules/next/dist/bin/next dev --webpack --port 3010
```

Open http://localhost:3010, submit `FER` (any letter case), then enter the owner password. The code only permits the password step; it grants no owner access. Without an owner session, direct `/studio` visits redirect to `/`, which opens the same code screen as For you even if previously skipped. Direct `/owner/login` visits also return there unless valid FER proof is present. The final home URL has no query or fragment. `/studio` still requires a valid server-side owner session.

The redirect and successful logout set a 60-second browser-readable `portfolio_open_code` cookie carrying only a random UI request ID. Home consumes/deletes it once and opens the existing dialog. Skip clears the in-memory request; neither refresh nor replay of a cached Home component reopens it. A new protected-route redirect creates a new request and can open it again. This marker grants neither FER proof nor an owner session, even if manually forged. Authentication APIs never accept it as permission. Home passes the marker through its page component so the request can reach the shared dialog during client navigation too. `/owner/code` is a cookie-setting redirect handler used by server-render guards (which cannot set cookies while rendering); it immediately redirects to `/` and grants no authentication.

Successful code entry creates a separate signed, HttpOnly, SameSite=Strict cookie lasting 10 minutes, bound to the route, environment scope and current credential fingerprint. The password page and login API check it and recheck the active/unexpired owner route. It never passes the Studio/session guard. Missing, expired, tampered or unavailable entry verification blocks password submission. Successful login and logout clear this cookie; logout returns to the code screen. Already authenticated owners may continue visiting Studio without entering FER again until their owner session expires or is revoked.

The keyboard refinement focuses the named owner sign-in form on arrival without scrolling. One native Tab then reaches the password input: `FER → Enter → Tab → password → Enter`. The form has `tabIndex=-1`, so it does not add an extra stop to normal keyboard traversal; no positive tab order or global keyboard interception is used. Released and verified at `ferciano.dev` on 17 December 2026; see `docs/PROGRESS.md`.

The current local server uses port 3010 because port 3001 belongs to an unrelated Grafana service. The command above overrides the origin for this process only. Keep the browser URL's origin equal to `OWNER_APP_ORIGIN`. If you change the port, update that setting privately and restart. Do not stop another session's server to free a port.

Local login/profile require the configured hosted Supabase connection; there is no in-memory authentication fallback. Local Quick Transfer uses its separate Docker backend when the optional overrides are present. Production owner access, Profile & About and Quick Transfer were separately authorized and released on 17 December 2026; see `docs/DEPLOYMENT_PREP.md`. Production uses separate owner/content scopes and the HTTPS apex as its exact mutation origin.

## Password and environment setup

Never put passwords, hashes, database keys or session tokens in source, chat, screenshots or commits. The configured local hash is in ignored `.env.local`. To set or rotate it privately, use an interactive terminal:

```powershell
npm run owner:password
```

The command asks twice with hidden input and writes only a salted scrypt hash, base64-wrapped, to `OWNER_PASSWORD_HASH_B64` in `.env.local`. It never prints the password/hash. Scrypt uses N=131072, r=8, p=1, a random 128-bit salt and a 64-byte key. Passwords must have at least 10 characters and at most 256 UTF-8 bytes. Base64 avoids environment-variable dollar expansion; it is not encryption.

Restart the server after rotation. Each session is tied to a fingerprint of the configured hash, so the previous hash's sessions are rejected immediately by the restarted application. Existing legacy bcrypt settings are no longer used by this checkout. The old signing secret remains necessary for public gift placeholders only.

Required server-only settings (empty names are documented in `.env.example`):

- `SUPABASE_URL`, `SUPABASE_SECRET_KEY`: private server connection; never expose with NEXT_PUBLIC.
- `OWNER_PASSWORD_HASH_B64`: generated privately as above.
- `OWNER_SESSION_SCOPE`: unique to the environment. Local, preview and production must use different scopes. Prefer a unique preview scope per deployment. Production refuses to create/check sessions without an explicit scope.
- `OWNER_APP_ORIGIN`: exact origin without trailing slash, e.g. `http://localhost:3001`. Production mutations refuse access without it.
- `SESSION_SECRET`: existing public gift placeholder signing key; does not authenticate owner sessions.

For a future preview/production release, install the hash directly in Vercel's server-only sensitive environment settings and set the correct origin/scope there. This has not been done. An application rebuild/restart is required to activate changed environment settings.

If locked out, run the hidden local password command, restart and log in again. For a future hosted environment, generate the hash privately and replace it in the provider's private environment UI before a separately authorized release. Do not weaken the session checks or create a code-only bypass.

## Session and access behavior

- The cookie contains a random opaque token; Supabase stores only its SHA-256 digest. Maximum age is 24 hours, with a 30-minute inactivity limit checked against database time. Authorized requests update last activity; there is no background keep-alive. The cookie is HttpOnly, SameSite=Strict, path `/`, and Secure in production.
- Sign out revokes the current token in Supabase before clearing cookies. On storage failure, the UI reports failure and lets you retry. Sign out all sessions revokes every owner session in the current environment's scope, including the authorizing session; other environments remain isolated.
- Legacy signed owner cookies, public gift cookies and malformed tokens never authorize owner access. A database/configuration failure denies private access.
- Login has atomic database limits of 5 attempts per IP and 30 per environment scope per five-minute window, before expensive password verification. Attempts include successful and malformed submissions. Local requests deliberately share one IP bucket; forwarded IP headers are trusted only on Vercel. Response 429 includes Retry-After. The separate existing code-entry limiter still uses Redis or a per-process fallback.
- Proxy protects the entire `/studio/**` and `/api/studio/**` namespace. Page/data-layer/API checks also enforce ownership; hiding controls is not the security boundary. Cookie-authenticated mutations, login and logout require an exact permitted Origin. Public portfolio content reads and contact submission stay public.
- Existing profile/messages APIs and `/inbox` use the new owner guard. Profile content now uses Supabase with public data caching; inbox messages still use the previous Redis implementation until checkpoint 5. The legacy profile PATCH delegates to the same versioned Profile & About handler. Do not interpret an empty inbox as a completed Supabase inbox migration.
- Public artwork remains separate: placeholder cookies never read `gift_pages` or grant a private gift session. Recipient/PIN private gifts remain checkpoint 4.

## Verification and release boundary

Run `npm run lint`, `npm run typecheck`, `npm test`, and `node node_modules/next/dist/bin/next build --webpack`. Authentication tests isolate framework/storage boundaries and never use real passwords or email/Redis data. Direct database assertions and local HTTP/browser checks are recorded in `docs/PROGRESS.md`.

Do not push or deploy merely to test a future change: obtain the owner's release instruction. The 17 December release was explicitly authorized, including hosted Quick Transfer's scheduled permanent cleanup. Use the repository Git workflow and explicit paths when staging; keep `docs/Notes.txt`, environment files and private session artifacts excluded.
