# Portfolio checkpoint

Updated: 8 December 2026.

## Home/About initial framing — 8 December 2026

- Fresh visits to the bare portfolio URL now begin at the Home/About crossover, scrolling only as far as needed to fit the complete Currently working block above the fixed status bar. Desktop retains as much of Home as the viewport allows; the single-column mobile layout prioritizes the complete work details.
- The entrance code screen is preserved. Initial positioning waits for Skip, dialog scroll-lock release, and fonts. Reopening the gate does not reposition the page. Explicit hashes, reload/history restoration, and visitor interaction take priority; subsequent scrolling remains native.
- Lint, explicit typecheck, all 30 existing tests, and the Webpack production build passed. Chrome verified 1592×1035, 1440×900, 1366×768, 1280×720, and 390×844: work details visible above the footer, no overflow/page errors, gate reopening, restored reload position, and Home/Projects hashes. Returning visitors, manual Still view, and scrolling back to Home passed. Desktop/mobile screenshots were reviewed locally.
- The full-motion regression also passed both OS motion preferences on desktop/mobile: entrance canvas/CSS effects, live Three.js, manual pause/resume, reload persistence, and denied session storage. Browser fixtures and screenshots remain ignored under `private/`; `docs/Notes.txt` is excluded.
- This change is verified locally and ready for Vercel preview/release. Production remains on the previously verified full-motion release; no deployment, DNS, environment, or database changes were made for this checkpoint.

## Completed: Day 1

Branch: `codex/day-01-layout`.
Implementation: `c40ef6e` — `feat(scene): build continuous space portfolio layout`.

The implementation and checkpoint are pushed to `origin/codex/day-01-layout`. PR creation was denied by the GitHub integration (`403: Resource not accessible by integration`); the in-app browser is also signed out. [Open the Day 1 pull request](https://github.com/FzRaichu/Portofolio/pull/new/codex/day-01-layout) from the owner's GitHub session. No PR or merge has been created.

- Complete responsive Introduction, About, Skills, Projects, and Contact layouts, preserving Ferciano's existing profile and contact information.
- One persistent public Three.js Canvas: seeded stars and an abstract wireframe sculpture follow a shared, smoothly interpolated scroll timeline. The sculpture changes position, scale, orientation, and brightness, receding for a calm contact chapter. No planet navigation.
- Native scrolling with gentle desktop proximity snapping. Actual chapter positions account for expanded content; mobile menu handoffs wait for the dialog to release focus/scroll locking. Hash navigation, browser history, keyboard focus, and the command menu remain usable.
- Static CSS atmosphere for reduced motion, manual Still view, and rendering failures. Smaller screens use fewer particles and lower pixel density; hidden documents stop rendering; sustained slow frames lower pixel density.
- Searchable/filterable sample project cards with detail dialogs and a clear empty state. Sample external links are hidden. The terminal, fun facts, and optional music/GitHub content now live under About's **For the curious** disclosure; legacy `/#fun` links are handled.
- Discreet **For you** entry replaces the mandatory entrance gate. Visitor greetings and existing owner login/editor remain available, including retry feedback for an incorrect credential. Friend recognition and private gift pages are still future work.
- Existing contact action, profile editing, and private inbox retained. Removed unused entrance/particle/card animation components and updated README guidance.

## Verification performed

### Day 1 follow-up: project thumbnail gallery

- Replaced the project grid with a responsive carousel inspired by the curved thumbnail gallery at [Daniel Kiss](https://danielkiss.hu/). The center preview is prominent, adjacent previews tilt into depth, and native horizontal scrolling keeps vertical page navigation available.
- Added previous/next arrows, a position indicator, mouse dragging, touch scrolling, Left/Right and Home/End keys, and named slide groups. Filters reset the gallery to the first matching project; empty and single-project states remain usable.
- Clicking a thumbnail opens a larger preview and project story with its own previous/next arrows and a persistent Close control. Escape dismisses the dialog, focus returns to its opening thumbnail, and mobile details scroll within the dialog. Still view and reduced-motion preferences disable the new transitions.
- Added three original, explicitly labeled SVG concept previews, optional thumbnail source/alt fields, and a missing-thumbnail fallback. These are illustrative sample interfaces, not completed project screenshots. README documents how to replace them with actual project images. Removed the old card component and unused grid/fan styles.
- Browser checks covered desktop 1440×1000 and mobile 390×844: arrow boundaries, keyboard End, native horizontal scrolling, mouse drag without accidental opening, detail navigation, Escape and Close, focus restoration, no horizontal overflow, search with no results, single-project filters, and light/dark plus Still view. Physical touchscreen testing remains part of Day 7.
- Lint, typecheck, all **13 existing tests**, and the production build passed. Existing unconfigured Redis warning remains; no backend or deployment changes were made.

### Day 1 follow-up: warm portfolio palette

- Replaced cyan and blue accents with warm charcoal, ivory, copper, dusty rose, and champagne. Shared theme tokens now carry the palette into navigation, forms, dialogs, and owner controls; light mode uses cream surfaces with darker copper text.
- Added restrained gradients to the name, primary buttons, project artwork, and static atmosphere. Three.js stars and the sculpture use matching warm colors, including a copper-to-rose shader gradient with champagne highlights. Existing scroll choreography is retained.
- Verified desktop 1280×800 and mobile 390×844, light/dark themes, project artwork, contact surfaces, and Still view. No horizontal overflow observed; Still view removes the Canvas. No real contact message was submitted.
- Lint, typecheck, all **13 tests**, and the final production build passed. Existing unconfigured Redis persistence warning remains. Updated preview and screenshots are available in the Codex handoff.

### Day 1 follow-up: animated chapter transitions

- Added reversible foreground choreography inspired by the requested [Davide Cattaneo reference](https://davidecattaneo.it/en): perspective departure, alternating lateral entrances, masked headings, staggered skill rows, fanning project cards, and a calm contact arrival. Decorative coordinates and light lines mark the transitions.
- Native scroll drives CSS transforms through the existing single animation-frame listener. Layout measurements ignore transformed positions; filtered cards and expanded content are remeasured. No wheel interception, navigation lock, or extra animation dependency was introduced.
- Tall chapters retain a neutral reading pose; inputs and inline editing get a stationary surface. Compact screens reduce motion strength. Still view and device reduced motion disable foreground effects along with the background.
- Follow-up browser checks: desktop 1280px and mobile 390px, forward/reverse transforms, project filters and restored cards, modal dismissal/focus return, mobile navigation, contact text retention, no horizontal overflow, and Still view removing all chapter transforms and the Canvas. No real message was submitted.
- Follow-up suite: lint, typecheck, **13 tests**, and production build passed. Three new tests cover tall-content stability, direction/reversibility, and bounded compact motion. Physical-device performance and forced GPU-loss checks remain part of Day 7.

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm test` — 10 passed, 0 failed. Includes three scene timeline tests plus seven existing contact, validation, and session regressions.
- `npm run build` — passed after the final navigation changes.
- Browser preview reviewed at desktop 1440×900, tablet 768×1024, and mobile 390×844 and 320×740 viewport settings. No horizontal overflow observed. Final mobile navigation settles at the 68px header offset and focuses the requested chapter.
- Checked chapter navigation, browser back/forward, command-menu keyboard selection, project filtering/empty states, project modal dismissal/focus return, terminal help, contact required fields, preserved form/terminal state, light/dark themes, Still view, and the name-to-owner-code dialog with incorrect-code feedback.
- Confirmed one active Canvas and lower rendering quality on smaller screens. Still view removes the Canvas and leaves the public page usable. Desktop/mobile screenshots are attached to the Codex handoff.
- No real contact message was sent. Storage/email regression tests use mocks. Actual device reduced-motion settings, forced GPU loss, and physical phone performance were not separately emulated; these paths are implemented and still belong in Day 7's device verification.
- Reviewed staged files and ran `git diff --cached --check`; no credentials, environment files, or private content were staged.

## Day 2: personal content and CI

Branch: `codex/day-02-content`, based on `codex/day-01-layout` while the Day 1 pull request remains unmerged.

- Replaced the three generic public projects with the real in-development Ferciano Portfolio repository and an original illustrated preview. The gallery remains functional with one project; future projects can be added to the public seed without changing the gallery.
- Changed Skills to Portfolio stack, limited to technologies verified in this repository. Added the confirmed GitHub profile and removed the false CS-student terminal line.
- Added GitHub Actions CI on Node 22 for `npm ci`, lint, typecheck, tests, and build. It needs no production secrets.
- Local verification: lint, typecheck, 13 tests, and the production build passed on 1 December 2026. CI has not run on GitHub yet; live browser and device checks remain to be done before merge.
- Remaining: merge/review Day 1 and this dependent branch; supply additional real projects and confirm personal skill claims. Supabase, Vercel/domain, studio, and friend gifts belong to Days 3–7. Redis is unconfigured locally, so edits are not durable yet.

### Day 2 follow-up: real project gallery

- Added AgriRoute and OLAP-FIeLD from Ferciano's public GitHub repositories to Projects, alongside the existing portfolio project. Descriptions reflect the repositories' current scope; the OLAP-FIeLD frontend remains in progress.
- Added original, labeled concept illustrations. The two new cards open their repositories in a new tab; the portfolio card retains its detail dialog. Card previews drift subtly and tilt at their edges on hover, with animation disabled for Still view and reduced motion.
- Checked the narrow browser preview: all three cards render, both repository URLs are correct, the next arrow selects OLAP-FIeLD, and there is no horizontal page overflow. A full desktop viewport and physical device check remain pending.
- Lint, typecheck, and all 13 tests passed. A production build passed with `next build --webpack`; the default Turbopack build failed while starting a child process from PostCSS in this environment. This failure did not point to the new project code. The local Redis warning remains unchanged.

### Day 2 correction: project identities

- Corrected OLAP FIeLD to link to `FzRaichu/OLAP-FIeLD_Health`. The card now describes Pawsitive, its daily nutrition/activity/sleep tracking, Expo app, and FastAPI backend. Replaced the agricultural matching illustration with a labeled health concept.
- Replaced the third portfolio card with SR-Exam, linking to `FzRaichu/LC167-techtest-261`. Its copy reflects the repository's exam scheduling, proctoring, and reporting workflows, with a new illustrated concept. The public gallery now contains exactly AgriRoute, OLAP FIeLD, and SR-Exam.
- Verified the three card labels and repository links in the narrow browser preview, loaded all three illustrations, selected SR-Exam with the gallery arrows, and confirmed no horizontal overflow. Lint, typecheck, all 13 tests, and the webpack production build passed.

### Day 2 follow-up: source-based thumbnails

- Ran SR-Exam's Vite interface and captured its actual login screen. Ran Pawsitive's Expo web interface and captured its sleep-tracking screen. Both screenshots are now local PNG thumbnails in `public/projects/`.
- Tried AgriRoute's Flutter web target, but the repo has no web platform configured and Windows application control blocked Flutter's shader compiler. Started a headless Android emulator, but the Gradle build did not finish, so no live AgriRoute screenshot was available. Used the admin dashboard design reference already supplied in `AgriRoute/FrontEndReferences` instead, labeled **Source design reference** on the card. This image should be replaced when a live app screenshot is available.
- Removed the three original concept SVGs. The gallery keeps its existing carousel, motion, and GitHub link behavior.
- Narrow browser preview confirmed all three PNGs load, the gallery arrows reach each card, the AgriRoute reference label is visible, and the page has no horizontal overflow.
- Local verification: lint and typecheck passed, all 13 portfolio tests passed, and `next build --webpack` passed. The default Turbopack build remains unverified in this follow-up because of the earlier PostCSS child-process issue on this machine.

### Day 2 follow-up: gallery order and preview screens

- Renamed the OLAP-FIeLD_Health card to **Pawsitive** and reordered the public gallery to Pawsitive, SR-Exam, then AgriRoute.
- Replaced Pawsitive's sleep thumbnail with its happy mascot home screen. Replaced SR-Exam's login thumbnail with its coordinator dashboard. Both images are from the projects' running local web previews using fictional demo data; the portfolio labels them **Demo app screenshot**. AgriRoute retains its labeled repository design reference.
- Verified the gallery order, image loading, and Pawsitive card on desktop and a 390px mobile viewport. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026. The default Turbopack build still fails while starting its CSS worker in this environment.

### Day 2 follow-up: Pawsitive mobile preview

- Replaced the wide Pawsitive thumbnail with a 1200 × 750 composition of two real app screens captured at a phone-sized viewport: the happy Home screen and a sample Dr. Whiskers conversation. Each screen sits inside a phone frame so the original mobile interface keeps its proportions.
- The health activity and conversation content are fictional demo data used only for these captures. The public card now says **Demo app screens** and the alt text describes both views. No demo data or preview code from the Pawsitive source clone is included in this repository.
- Confirmed both framed screens load in the gallery at desktop and 390px mobile widths, with no page overflow.
- Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: taller Pawsitive preview

- Replaced the two-phone Pawsitive thumbnail with three taller phone frames in the requested order: Food, Home/dashboard, and Chat Doctor. Captured each real screen from Pawsitive's local web preview at a proportional mobile scale so content is not stretched or cut off.
- The activity, food entries, recommendations, and conversation are fictional demo data used only for the captures. The gallery still labels the image **Demo app screens**. No preview changes to the Pawsitive source are committed here.
- Verified the new image in the desktop gallery and at a 390px mobile viewport; it loads without horizontal page overflow.
- Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: curated project archive

- Removed the filter, search, empty state, and count from Projects. Renamed the section to **My projects, so far.** with a shorter introduction to the featured work and GitHub archive.
- Replaced the card's framework list with verified programming-language points: Pawsitive (TypeScript, Python), SR-Exam (TypeScript, Rust), and AgriRoute (Dart). Verified against each public repository's GitHub language listing.
- Added a fourth **More on GitHub** card linking directly to Ferciano's public repository list. Its 4×4 thumbnail mixes captured public repository pages for Hey-Slides, Lab-Guard, the NLP cyberbullying project, face recognition, the OOP project, and HCI redesign, plus the HCI interface running locally and result/chart images from the HCI and Lab-Guard repositories. The collage is a teaser for the archive; repository-page crops are not app screenshots.
- Verified all four gallery links, card labels, and loaded archive image in the browser at desktop and 390px mobile widths. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: looping project carousel

- Removed the "Swipe or drag to explore" hint above the gallery.
- Added a 4.5-second autoplay that advances only while the gallery and browser tab are visible. The track uses inert end copies so the transition from card 4 to card 1, and reverse navigation from card 1 to card 4, stays visually continuous without duplicate accessible cards.
- Hover, focus, dragging, an open detail dialog, and reduced-motion settings pause autoplay. Manual arrows, keyboard controls, mouse dragging, and touch scrolling remain available.
- Verified the loop and controls in the desktop browser, plus the mobile layout at 390px with no horizontal page overflow. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: continuous carousel motion

- Replaced the delayed card-by-card autoplay with continuous horizontal motion, so the gallery visibly moves as soon as Projects is in view. The existing end copy keeps the movement seamless from card 4 back to card 1.
- Limited hover pausing to the gallery track. Dragging pauses temporarily; clicking a card, navigation arrow, or the dedicated Pause control keeps the carousel stopped until Play is selected. Global reduced-motion settings still stop automatic movement.
- Measured the track moving about 154px over 1.2 seconds in the browser, observed it wrap beyond card 4, and confirmed Pause holds its position. Checked the 390px mobile layout without horizontal overflow. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: free pause and angled transitions

- Removed horizontal scroll snapping and the drag-release recentering. Hover and Pause now hold the track at its exact position, including between two cards.
- Made each card's drop, roll, yaw, scale, and opacity respond continuously to its distance from the gallery center. Outgoing cards tilt down-left and incoming cards rise from down-right.
- Kept the infinite loop by shifting the track between matching duplicate positions at the seam. Manual navigation preserves fractional scroll position when it reaches an end copy.
- Verified a paused position 118px from the nearest card center stayed unchanged, drag release did not recenter it, and the desktop and 390px mobile layouts had no horizontal page overflow. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

### Day 2 follow-up: gallery proportions and hover

- Reduced the desktop card width from 640px to 530px and mobile width from 88% to 78% of the gallery. Cards now scale from 78% at the sides to full size at the center and sit lower toward either edge.
- Reduced side rotation to 1.5 degrees of roll and 2 degrees of yaw. Hover or keyboard focus lifts the current card 14px with a subtle border and shadow, while keeping the no-snap position.
- Verified the desktop composition, hover lift, and 390px mobile layout without horizontal overflow. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

## Day 4 advance: Code screen foundation

Branch: `codex/day-04-studio`, based on the Day 2 branch while earlier branches remain unmerged.

- Reworked the existing **For you** dialog into a full-screen responsive Code screen. It appears on the first visit to the public home page in each browser session; **Explore portfolio** enters the public site, and the discreet upper-right **For you** button opens the screen again.
- The name step routes the reserved owner name **Ferciano** to the existing server-verified credential flow. Other names receive an honest not-ready state with a path back or into the portfolio. No friend records, credentials, or birthday content were added to the client.
- Kept the existing owner session and editor behavior. Friend recognition, protected greeting pages, persistent access management, and the `/studio` dashboard remain for the planned backend sessions.
- Browser checks covered the initial screen, owner-name transition, wrong-code feedback using a dummy value, unknown-name response, Explore, top-right reopening, and desktop/mobile layout without horizontal overflow. Lint, typecheck, all 13 tests, and the webpack production build passed on 2 December 2026.

## Day 4 follow-up: server-side hyperlink codes

Branch: `codex/code-hyperlink`, based on committed Code screen checkpoint `9016bfb` from `codex/day-04-studio`. The Code screen chat was idle and both UI files were clean before implementation. This preserves its interactive atmosphere and CSS rather than starting from the older `main` baseline.

- Connected Enter and the arrow submit button to a Server Action. Codes are trimmed and uppercased; the server performs an uncached Supabase REST lookup for active, unexpired rows and rechecks expiration before redirecting. Only the stored, parsed HTTPS destination is accepted; browser-supplied destinations are ignored.
- Unknown, inactive, and expired codes share a clear retry message without disclosing private route metadata. Configuration/network failures return temporary-unavailability feedback. Pending submissions disable repeat input. Owner/gift route types return a safe not-ready result and never create owner sessions; existing credential/session APIs are unchanged.
- Added a ten-attempts-per-minute limit with atomic Redis counters when configured and a bounded per-process local fallback. Redis failure denies attempts. Deployment needs Redis for shared limits across instances; this is documented with the private local environment setup in `DEPLOYMENT_PREP.md` and blank names in `.env.example`.
- Inserted and independently read back the requested active hyperlink record in the hosted database. The previously applied migration was not rerun; its existing local snapshot is now included for review. A database transaction confirmed that active/unexpired filtering excludes disposable inactive/expired records, then rolled back those fixtures.

### Hyperlink verification

- Lint, TypeScript, all **21 tests** (13 existing plus 8 access/security regressions), and `node node_modules/next/dist/bin/next build --webpack` passed. The default Turbopack build failed when the sandbox could not start its CSS child process; Webpack completed the production build. Existing unconfigured Redis content warning remains.
- Automated Chrome checks at 1440×1000 and 390×844 verified Enter/button error feedback, safe missing-configuration feedback, Skip, reopening with cleared input/status, no horizontal overflow, and a live Three.js WebGL context without context loss or page errors. Mobile screenshot was visually inspected.
- An isolated server-side Supabase fixture verified the complete browser → Server Action → lookup → external redirect mechanism: uppercase with Enter and lowercase with the button reached the expected Wheel of Names URL at both viewport sizes. Unknown, inactive, and expired fixtures stayed on the page. The destination document was intercepted by the test browser; the URL and navigation were verified without interacting with the external wheel.
- Live browser → Server Action → hosted Supabase REST verification passed after the owner privately configured `SUPABASE_SECRET_KEY` and the local server was restarted. At both 1440×1000 and 390×844, uppercase with Enter and lowercase with the button redirected to the expected Wheel of Names URL; an unknown code stayed on the page with the denial message and no page errors. Only the external destination document was intercepted by the browser test; the lookup used the real hosted database and secret. No credential values were printed or committed.
- The CSS file was not changed. Local browser tools/screenshots are ignored under `private/`; `docs/Notes.txt` remains untracked and excluded from staging. No credentials, domain connection, Git-to-Vercel connection, or deployment were added.

## First production publication: 2 December 2026

- Published exact commit `5f294e1` from `codex/code-hyperlink` to Vercel project `ferciano-portfolio`, deployment `dpl_EcPvxwZiMZqYnpAtRJtAL8YsURns` (Production, READY, Node.js 22, Singapore). The remote build passed; the public Vercel alias was tested before DNS cutover. No source changes or database migrations were needed for this release.
- With explicit owner approval, configured the four Supabase/owner-auth environment variables for Preview and Production, storing credential values as sensitive. No secrets were displayed or committed. Persistent Git automation was not enabled, so `main` remains unchanged and feature pushes do not automatically release.
- Connected [ferciano.dev](https://ferciano.dev) through the project-provided A records and configured `www` through its project-specific CNAME. Added the two ownership-verification TXT records in Name.com; both domains are verified. Nameservers remain at Name.com and no existing custom records were removed.
- Confirmed public DNS resolution, Vercel `misconfigured: false`, HTTPS 200 with the portfolio title, HTTP → HTTPS 308, and `www` → apex 308. Chrome desktop/mobile checks passed on both the public Vercel alias and final domain: the real Supabase lookup, Enter, lowercase button submission, hyperlink navigation, unknown-code denial, Skip, Three.js, no overflow, and no page errors. The external wheel document was intercepted by the browser test; the expected destination URL was verified.
- Unauthenticated reads returned 401 for `/api/messages` and 404 for `/inbox`; no error/fatal runtime log entries matched the verification window. Real owner-password login and contact delivery remain untested. Redis/Resend are unconfigured: shared throttling, persistent edits/inbox, and contact delivery remain separate setup work; the contact action currently provides direct-email fallback feedback.
- This publication changes only deployment documentation in Git. `docs/Notes.txt` remains untracked. See `DEPLOYMENT_PREP.md` for exact deployment/DNS details and future release precautions.

## Latest production redeployment: 3 December 2026

- Redeployed the latest Home, About/terminal, animated project assets, and Skills changes from exact commit `835ad9f` on `codex/code-hyperlink`. This includes committed UI work through `0c5c4e2` and the separate ESLint fix excluding `private/**`. `docs/Notes.txt` remains untracked and no private tools or credentials were staged.
- Lint, explicit typecheck, all 26 tests, and the local Webpack production build passed. Chrome checks of the built app passed at 1440×1000 and 390×844; the portrait and About screenshots were visually inspected.
- Vercel deployment `dpl_BrP7qXVAHGCP1GkkFSfaD2Mrqnw2` reached READY in Production and owns `ferciano.dev`. The preceding production deployment was `dpl_44NEWKDwwo91AhovqZq5NyEhTaMo` from commit `7ee6624`. The existing project, environment variables, and DNS were reused.
- Repeated desktop/mobile checks on `ferciano.dev`: portrait image loaded, About content matched, Skills opened and closed with Escape, all four animated WebP assets returned 200, Three.js retained its WebGL context, and no page errors or horizontal overflow occurred. The real Supabase flow passed for uppercase with Enter, lowercase with the submit button, unknown-code denial, and Skip. Only the external destination document was intercepted for redirect testing.
- HTTPS apex returned 200; `www` returned 308 to the HTTPS apex. Publication remains manual from exact reviewed commits; `main` was not changed and Git automation was not enabled.

## Next action

The public portfolio and hyperlink lookup are live at `ferciano.dev`. Review the dependent branches before merging toward `main` or enabling automatic Git releases. Configure shared Redis throttling/storage and contact delivery, then verify owner sessions and real delivery. Continue protected `/studio`, revocable owner sessions, and gift verification separately. See `docs/DEVELOPMENT_PLAN.md` and `docs/DEPLOYMENT_PREP.md`.

## Gift placeholder and public artwork — 3 December 2026

Branch: `codex/code-hyperlink`, continuing the current reviewed deployment branch. The only pre-existing untracked file was `docs/Notes.txt`; it remains untouched and unstaged.

- Enabled active, unexpired `gift` routes through the existing rate-limited Server Action. Input remains case insensitive. A successful lookup opens `/birthday` with a separate, signed, HttpOnly, SameSite cookie scoped to that path for 15 minutes. Each server request rechecks the route by UUID without caching, including deactivation, expiry and route type. Direct access without the cookie returns to the code screen.
- All gift routes default to an empty section in the existing site shell. The user's final request adds two exceptions: original static SVG artwork of a devil and an eerie porcelain doll. Internal `code_routes.title` values `gift:devil` and `gift:annabel` select those public illustrations; other titles leave the section empty. No recipient data, greetings, photos, music, or coming-soon text was added.
- Inserted and independently verified two previously absent hosted gift routes with active=true, destination_url=null and expires_at=null. Access codes are kept out of source, fixtures, and commit metadata. No existing route was overwritten; the existing migration was not rerun. `gift_pages` still has zero rows and no fake PIN/hash was created.
- This cookie authorizes public placeholder artwork only. It is purpose-separated from owner sessions and must never authorize private gift content. Future private content still requires its own name/PIN verification, published-state checks and revocable authorization. The current page never reads `gift_pages`.

### Application checks

- ESLint, `tsc --noEmit`, all 30 Node tests, and `next build --webpack` passed. The initial sandboxed build was denied permission to create its output directory; the permitted build succeeded. Existing Redis-unconfigured default-content warnings remain.
- Regression tests cover internal-only gift navigation, malformed routes, fresh route checks, empty/default artwork selection, inactive/expired denial, token tampering/expiry, owner-token isolation, scoped cookies, lookup throttling and existing HTTPS hyperlink safety.

### Browser checks

- Chrome against the local production build and real hosted Supabase, at 1440×1000 and 390×844: lowercase submissions via Enter and the Continue button open both artwork variants; refresh retains access; clearing the cookie prevents direct access. Unknown codes stay on the code screen. T246 still opens its stored HTTPS destination (only the external wheel document was intercepted). Skip, live Three.js WebGL, owner API denial (401), no horizontal overflow and no page errors passed.
- Separate local fixture adapter at the same desktop/mobile sizes: inactive and expired gift records show denial without navigation; an active gift with an ordinary internal title opens a genuinely empty gift section. Fixtures and screenshots remain ignored under `private/` and do not alter the hosted records.

### Deployment handoff

- No DNS changes or production deployment in this session. Database records are ready; the current production application continues to reject gift routes until this code is released.
- Create a protected Preview from this exact feature commit with the existing server-only `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `SESSION_SECRET`; verify both artwork routes and T246 there, then obtain release authorization before promoting that reviewed commit. No migration or additional environment variable is required. Redis remains recommended for a shared production attempt limit.

## Gift production release — 3 December 2026

- Following the owner's separate redeploy request, published exact commit `d128f5a` from `codex/code-hyperlink` to Production. Deployment `dpl_MGLqdZrZP1xvYjhBg9HCqUbyJn1b` is READY and owns `ferciano.dev`; previous deployment was `dpl_BrP7qXVAHGCP1GkkFSfaD2Mrqnw2` from `835ad9f`.
- Lint, explicit typecheck, all 30 Node tests, and the local Webpack production build passed. The initial sandboxed build hit an EPERM creating its existing output directory; the permitted build completed. The remote Vercel build also completed successfully.
- Both local production-build and final-domain Chrome checks passed at 1440×1000 and 390×844: both public artwork gift routes via lowercase Enter/button, refresh persistence, scoped HttpOnly/SameSite cookies, denial after clearing cookies, direct-access denial, owner API denial, unknown-code feedback, T246 hyperlink regression, Skip, live WebGL, and no horizontal overflow/page errors. The external wheel document alone was intercepted for navigation testing; gift rendering and Supabase lookups were real.
- HTTPS apex returned 200, `www` redirected with 308 to the apex, and unauthenticated `/birthday` returned 307 to `/`. Existing environment variables and DNS were reused; no migrations, database writes, credential changes, or Git automation changes were made during release. Private gift codes and `docs/Notes.txt` remain excluded from Git.

## Additional public gift artwork — 3 December 2026

- Continued `codex/code-hyperlink` from the verified gift release checkpoint. Added original SVG Santa Claus and circus clown variants, selected server-side by internal titles `gift:santa` and `gift:clown`. The empty default, devil and doll variants remain supported.
- Checked that both requested codes were absent before inserting two active `gift` routes with destination_url=null and expires_at=null; independently read both rows back. No existing row was overwritten, no migration rerun, and no `gift_pages` row or PIN/hash created. Codes remain outside committed source and fixtures.
- The existing rate-limited, case-insensitive action, scoped placeholder cookie, fresh route checks and separate owner security are unchanged. `docs/Notes.txt` remains untouched and unstaged.

### Application checks

- Lint, explicit typecheck, all 30 Node tests and the Webpack production build passed. Extended the resolver regression to verify both new artwork mappings and inactive/expired denial. Existing Redis default-content warning remains.

### Browser checks

- Chrome with the local production build and real Supabase at 1440×1000 and 390×844 passed: lowercase Enter/button submissions, both new illustrations, reload, direct-access denial without cookie, reopened code dialog and same-page gift switching. Unknown code denial, T246 redirect (external wheel document intercepted), Skip, live Three.js, owner API 401, no page errors and no horizontal overflow passed. Inspected desktop Santa and mobile clown screenshots; local scripts and screenshots stay under ignored `private/`.

### Deployment handoff

- Database routes are ready; the new illustrations require releasing this application commit. No DNS change or production deploy was performed. Create and verify a protected Preview from the exact commit, then release separately with authorization. Existing server environment variables suffice; no migration is needed.

## Santa and clown production release — 4 December 2026

- The owner authorized redeployment of the latest version. Published exact commit `09720ed` from `codex/code-hyperlink`; deployment `dpl_38eNJL4gqGD1FdSDu11A7ZCSCjz2` is READY in Production and owns `ferciano.dev`. Previous deployment: `dpl_MGLqdZrZP1xvYjhBg9HCqUbyJn1b` from `d128f5a`.
- Lint, explicit typecheck, all 30 Node tests, the local Webpack build, and the remote Vercel build passed. Local mobile screenshots of both new illustrations were visually inspected.
- Chrome at 1440×1000 and 390×844 passed against both the local production build and the final domain: both new artwork routes, lowercase Enter/button input, reload, reopening/switching gifts, denial without the scoped cookie, unknown codes, owner API denial, T246 regression, Skip, live WebGL, and no overflow/page errors. Gift lookups and rendering used the real hosted Supabase; only the external wheel document was intercepted.
- HTTPS apex returned 200, `www` returned 308 to the apex, and direct `/birthday` without access returned 307 to `/`. Existing DNS and server variables were reused. No database writes, migrations, secret changes, or Git automation changes were made. Private codes and `docs/Notes.txt` remain excluded from Git.

## Full animation by default — 4 December 2026

- Reproduced the reported missing 3D and entrance mouse trail on the live site under an emulated device reduced-motion preference. The previous shared hook selected Still view and disabled its toggle, while CSS media rules independently suppressed effects.
- At the owner's request, full animation now defaults on regardless of the OS/browser reduced-motion preference. The shared JavaScript hook and all application CSS effects follow the site's explicit motion setting. The Motion on / Still view control is always usable; manual pause/resume remains shared across components and remembered for the browser session. Existing manual pauses are preserved.
- Removed duplicate device-controlled suppression from the entrance atmosphere, chapter transitions, Home, About, Skills and gallery styles. Kept the manual static view, hidden-tab pausing, mobile quality limits, and WebGL fallback. This setting cannot restore WebGL when the browser/GPU does not support it.
- Lint, explicit typecheck, all 30 existing tests and the local Webpack production build passed. Chrome checked both device motion preferences at 1440×1000 and 390×844: initial entrance canvas painting, active CSS animation, live Three.js WebGL, enabled toggle, manual pause and resume, pause surviving reload, device-preference changes preserving the site choice, no overflow and no page errors. A separate storage-denied context also passed full default and manual toggling. Browser scripts remain ignored under `private/`.
- README and the motion requirement in the development plan now describe the explicit site preference. No credentials, gift codes, or `docs/Notes.txt` are included.
- Released exact implementation commit `35698f0` to Production as deployment `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn`, now READY and assigned to `ferciano.dev`. Previous deployment: `dpl_38eNJL4gqGD1FdSDu11A7ZCSCjz2` from `09720ed`. The remote build passed without DNS, environment, database, or Git automation changes.
- Repeated the complete motion scenarios on the final public domain: both device preferences, desktop/mobile, default canvas/CSS/3D, enabled manual toggle, pause/resume and reload, preference changes, storage denied, no page errors or overflow all passed. Gift artwork/cookie/direct-access checks, owner API denial, unknown-code feedback, T246, Skip and live WebGL also passed at both sizes; only the external wheel document was intercepted for navigation testing.
## Developer Page — checkpoint 1: audit and discussion, 15 December 2026

Status: audit completed; design proposals below await the owner's answers. Stop before checkpoint 2. Only this progress entry is changed; no application code, migration, database write, environment change, commit, push, or deployment is authorized by this planning checkpoint.

### Results and evidence

- Read `docs/GIT_WORKFLOW.md`, the installed Next.js 16.3.1 authentication/data-security guidance, and the Supabase/Vercel skill guidance. Working branch is `codex/code-hyperlink`, HEAD `8a217216175344e41a780a51830da1a6985a9a48`. Existing untracked `docs/Notes.txt` belongs to earlier work and remains untouched. Before implementation, reconcile the feature history with current remote main and choose a clean feature branch without discarding other work. Do not push main: it may deploy production.
- Vercel read-only API: latest deployment `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn`, production READY, commit `35698f091292488dfa29d622c56e24332f6f83f6`, created 4 December 2026, assigned to `ferciano.dev` / `www.ferciano.dev`, region `sin1`. Local HEAD is newer; READY is build status, not fresh end-to-end verification. Local-to-production comparison found no changes in session/auth APIs or code resolver; the code-screen component has a small local change.
- Hosted Supabase project `ferciano-portfolio` in Singapore is ACTIVE_HEALTHY. Exact read-only aggregate SQL found 3 active hyperlink routes, 4 active gift routes, no owner route, no `FER`, and zero `gift_pages` rows. The compact table tool's row estimates were not used as exact counts. No private code values or gift content were retrieved.
- Both existing public-schema tables (`code_routes`, `gift_pages`) have RLS; anon/authenticated grants are absent, service_role has access. Advisors completed security/performance/health checks and reported only informational RLS-with-no-policy notices for these tables, consistent with deliberate server-only access. See https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy . Privileged server credentials bypass RLS, so every handler still needs explicit authorization.
- Code lookup trims and uppercases input; only active, unexpired records resolve via uncached server fetch. Hyperlinks require validated HTTPS. Owner-type resolution currently returns not-ready and creates no session. Code submission has a 10/minute Redis limiter with per-process fallback if Redis is absent; login itself has no limiter.
- The current code screen has no password UI or caller of `/api/auth/login`; historical progress notes about an owner-name step describe an older UI. The API still expects the exact legacy owner name and bcrypt password verification using `AUTH_PASSWORD_HASH_B64`.
- Owner sessions are signed HMAC cookies lasting 7 days, HttpOnly, Secure in production, SameSite=Lax. Logout deletes the browser cookie only; a copied valid token remains usable until expiry. No session registry, per-session revocation, idle timeout or password-version invalidation exists. Rotating SESSION_SECRET invalidates owner and placeholder cookies together. Login body/password limits, clean configuration-failure handling, distributed throttling, and explicit Origin/CSRF checks need work.
- Existing owner checks protect profile PATCH, inbox page and messages GET/PATCH/DELETE. `/studio` does not exist. A UI flag/layout alone cannot secure future pages, Server Actions, or APIs; checks belong in a server-only data layer and every entry point.
- Profile/contact already support validated inline edits, optimistic rollback and a save queue through `/api/site-content`. Persistence uses Redis hashes, with static defaults when unconfigured or reads fail; saving fails without Redis. Remote Redis configuration and stored content were not inspected, so actual production persistence is unconfirmed.
- Projects are static in `src/lib/data.ts`; the visible Skills UI consumes static `src/lib/skill-scenes.ts` (hard/soft/others), not merely the older technologies array in data.ts. Preserve the visible skill groups and project media/metadata when designing the content schema.
- Inbox already provides a list with full message text, search, priority and deletion. It automatically marks all initial unread messages read on opening; no dedicated detail flow or manual unread control exists. Redis is its store. Missing Redis can look like an empty inbox. Contact delivery reports success if either storage or email succeeds, so email-only success can leave no inbox record. Public contact submission lacks spam/rate limiting.
- `/birthday` only serves public artwork using a separate signed 15-minute placeholder cookie and fresh route checks. It never reads `gift_pages`. This cookie must NEVER authorize private gifts. Existing private-gift schema already includes recipient_name, pin_hash, title, message and is_published, but no private verification/editor flow exists.

### Proposed decisions, not yet approved

- Keep one password-based owner account for MVP. `fer` / `FER` / mixed case resolve a reserved `owner` record to a public login step such as `/owner/login`; no session is issued until password verification. Permit direct login-page access too; knowledge of FER is not an authentication factor. Protect `/studio/**` plus all owner reads/writes, including legacy APIs and `/inbox` compatibility handling. Public content reads, contact submission and login intentionally remain public with validation/limits. Reserve the owner route from generic delete/type-change actions to avoid accidental lockout; disabling its login entry is distinct from revoking sessions.
- Prefer an opaque random owner session token in a secure cookie; store only its hash in `owner_sessions` with created_at, expires_at, last_seen_at and revoked_at. Proposed lifetime: 24 hours absolute / 30 minutes idle, no remember-me in MVP. Check server state for private requests, revoke before clearing cookie on logout, support revoke-all, and invalidate legacy HMAC sessions on cutover. Password reset must revoke all sessions. Deny access when session storage fails. Rate-limit password attempts across instances before expensive hashing; use per-IP plus owner-wide backoff without permanent account lockout. Apply Origin/CSRF checks to cookie-authenticated mutations.
- Generate the owner hash privately on the owner's computer through a hidden interactive password prompt, never a command-line literal or chat message. Prefer Argon2id for the revised implementation, with parameters benchmarked on Vercel; OWASP baseline is 19 MiB / t=2 / p=1. Existing bcrypt can be retained only as an explicit compatibility choice, with verified cost and enforced 72-byte bound. Install only the hash via local ignored environment configuration and Vercel's server-only sensitive environment setting; no NEXT_PUBLIC prefix. Existing AUTH_PASSWORD_HASH_B64 is base64 wrapping a bcrypt hash, not encryption. Never print passwords, hashes or keys into tool logs, fixtures, Git, or PR text. Separate preview/production configuration and session scopes; provide a private recovery/rotation procedure. Reference: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html . No generator or secret was created during audit.
- Prefer Supabase Postgres as the durable source of truth for content, sessions and inbox; keep Redis for distributed throttling. Retaining Redis content is a smaller change, but requires confirming persistence/retention/backups and leaves two content stores. Browser storage and Vercel filesystem are unsuitable authoritative stores. Confirm backup/restore availability and retention rather than assuming a paid backup feature is enabled. Privately migrate existing Redis content/messages if present, validate counts/fields and preserve IDs/read states, then switch readers; never overwrite existing edits with seed defaults.
- New proposed tables: singleton `site_profile` (including contact fields and version/updated_at), ordered `skill_groups`/`skills` reflecting current scenes, `projects` preserving existing text/tags/links/media with order/published/version, `owner_sessions`, and `contact_messages` with read_at, priority and notification status. Reuse `code_routes` and `gift_pages`; add explicit public-placeholder/private-gift mode, access_version and purpose-scoped `gift_sessions` with token hashes. Public read DTOs expose only public/published profile/skills/projects fields. Keep private tables inaccessible to anon/authenticated; server-only data layer gates privileged access. Owner preview of drafts must use owner authorization.
- APIs: reuse validated profile endpoint through the new data layer; add `/api/studio/summary`, `/api/studio/skills[/id]`, `/api/studio/projects[/id]`, `/api/studio/codes[/id]`, `/api/studio/gifts[/routeId]`. Reuse/move messages APIs for paginated list/detail and read/unread/priority mutations. Add explicit session revoke/logout operations and a separate rate-limited gift verification endpoint. Exact paths/schema remain design choices, not implemented contracts.
- Private gifts require code + recipient/PIN verification on the server, published/active/unexpired checks, an independent cookie/session tied to one gift and access_version, and fresh checks on every private read. PIN reset, unpublish, code deactivation/expiry/deletion revoke access; changing a code should invalidate its previous grants. Placeholder cookies, owner tokens and private-gift tokens must fail cross-purpose tests. No gift messages/PIN hashes in public HTML, RSC payloads, metadata or public API responses. Public artwork remains supported without private-content authorization.
- Media option: start with existing assets/validated HTTPS URLs; add uploads only if needed. Durable uploads belong in object storage, with public portfolio media separated from private gift buckets. Private assets need authorization and short-lived signed URLs; URL expiry bounds residual access after revocation. Upload validation/limits and cleanup are required if uploads enter scope.
- Studio UI proposal: restrained workspace with desktop sidebar/mobile navigation, explicit Save/Cancel and unsaved-change warning. Dashboard shows real content counts, active codes, unread count and last update, linking to editors. Future modules remain clearly unavailable until shipped; no invented analytics. Keep portfolio visual presentation separate from studio forms. Public edits become visible after confirmed save and revalidation; refresh must read the durable store. Version checks prevent stale overwrites.

### Checkpoint sequence and acceptance

1. Audit & decisions (current): evidence above, proposed MVP and five questions below; wait for owner response. This entry records results, proposals, verification limits and next steps.
2. Owner access: create FER only if absent after a fresh check; add password step, distributed login limits, revocable sessions/logout, guard all studio/legacy private entry points. Test mixed-case FER grants no access, direct/private API denial, tampered/expired/revoked sessions, logout replay and cross-site mutations. No production writes/deploy before implementation scope is agreed.
3. Studio MVP: dashboard plus profile/contact, current skill groups/items, project CRUD/order/publication. Import safe existing content and any private persisted edits without loss. Test save/read after refresh and fresh browser/server request, validation, stale edits, denied writes and storage failure; no false saved indicator.
4. Codes & gifts: typed CRUD, normalization/uniqueness, HTTPS destination validation, activation/expiry, reserved owner handling, gift editor draft/publish/preview/PIN reset and scoped access revocation. Test cross-gift IDOR, placeholder-to-private denial, old-code/session replay and private media exposure.
5. Inbox: database-first contact ingestion with idempotency/spam limits, paginated list/detail, read on detail rather than mark-all, manual unread and existing priority handling. Preserve submitted input on failed storage; do not report success solely for email if the inbox record is missing. Track email notification failures separately and retry without duplicating stored messages. Test write/read/update failures and empty-versus-unavailable UI.
6. Verification & release: targeted auth/security/persistence tests; desktop/mobile and keyboard checks; lint, typecheck, tests and build using the installed Next guidance. Verify an exact-commit Vercel Preview with nonproduction data/secrets, migration/restore and rollback plan, then discuss the explicit production release. Never assume an older successful build validates new changes. Record results/decisions/tests/next action here after every checkpoint.

### Verification performed and limitations

- Read-only source/history review, hosted schema/grants/aggregate SQL and complete Supabase advisor checks, plus Vercel latest-deployment/alias/commit inspection. No login attempts, messages, gift writes or secret retrieval.
- Shell HTTP probes of the public domain failed DNS resolution in this environment; this does not prove the domain is down. Live endpoint denial, browser/mobile behavior and actual Redis persistence were not revalidated in this planning checkpoint. No lint/typecheck/tests/build run because no application code changed.
- Documentation whitespace/diff review is the only local check required for this entry. No commit or push during the discussion checkpoint. Existing Notes.txt remains excluded.

### Five discussion questions / next step

1. Approve Supabase as the source of truth, migrating any Redis content/messages privately, with Redis kept for throttling?
2. Keep the existing inline portfolio editor as well as Studio, or make Studio the only editing UI?
3. For the initial project/gift editors, use existing assets/HTTPS URLs first, or include image/audio uploads now?
4. Approve separate private gift access using code + recipient/PIN, while preserving current public artwork placeholders?
5. Approve 24-hour absolute / 30-minute idle owner sessions with revoke-all, or prefer different durations?

Next: discuss these choices and finalize checkpoint 1. Do not start checkpoint 2 until the owner responds and authorizes proceeding. Do not request a password or secret in chat.

## Developer Page — checkpoint 2: owner access, 15 December 2026

### Decisions and scope

- Owner approved Supabase as the durable source of truth, Studio-only editing, URL-based media first, recipient/PIN for future private gifts, and owner sessions lasting 24 hours with a 30-minute idle timeout. Owner authorized checkpoint 2 and local execution only; checkpoints 3–6 and deployment remain pending.
- Fetched remote main and confirmed it is an ancestor of the existing feature checkout. Created `codex/day-04-owner-access` from the current portfolio history so existing unreleased Home/About work is preserved. The earlier planning entry is carried forward; `docs/Notes.txt` remains untouched and excluded. No push: a branch push may trigger a Vercel deployment.
- Used Node's built-in scrypt instead of adding an Argon2 dependency: N=131072, r=8, p=1, 128-bit random salt, 64-byte derived key. Only the hash was stored privately in ignored `.env.local`; no password/hash/token is included in repository files, fixtures or commit metadata. `npm run owner:password` provides a hidden interactive prompt for future local setup/rotation.
- With Redis absent locally, atomic five-minute login limits use Supabase rather than an in-memory fallback: 5 requests/IP and 30/environment scope, including successful attempts, before hashing. This avoids an additional provider setup while retaining shared limits across instances. The existing separate code-screen limiter remains unchanged (Redis or process fallback).

### Implemented results

- Applied additive migration `20261215072800_owner_access.sql` to the already-connected Supabase database. It adds `owner_sessions`, `owner_login_limits`, four SECURITY INVOKER RPC functions with fixed search_path and service-role-only permissions, plus the previously absent active `FER` owner record. Existing hyperlink/gift rows and private content were not modified. Vercel application/environment settings remain unchanged; current production code still rejects owner routes as not-ready.
- Case-insensitive FER opens `/owner/login`, which is public and asks only for the password. No session is created by code lookup. Password success creates a random opaque session; the database stores its SHA-256 digest, hash fingerprint, scope and timestamps. Cookie is HttpOnly, SameSite=Strict, Secure in production and capped at 24 hours. Database-time checks atomically enforce expiry, idle timeout and revocation, updating activity on authorized requests without background keep-alive.
- New cookie/version deliberately rejects all legacy signed owner cookies and gift-placeholder cookies. Separate environment scopes prevent local/preview/production session sharing; production requires explicit scope and origin. Password hash rotation changes the session credential fingerprint. Logout revokes before cookie deletion; revoke-all atomically verifies the current session before revoking the environment's sessions. Storage failure denies private access and logout failure is reported rather than falsely claiming revocation.
- Protected the entire `/studio/**` and `/api/studio/**` namespaces with Next.js 16 Proxy plus server page/data/API guards. Updated existing private profile/messages APIs and `/inbox` to await the new guard. Cookie-authenticated mutations and login/logout enforce exact Origin checks. Public content reads/contact submission intentionally remain public.
- Added a protected Studio landing page with session explanation and Sign out / Sign out all sessions, not a dashboard/editor implementation. Disabled the public inline editor/toggle as agreed; existing guarded content APIs remain available for the future Studio editors. Profile/messages persistence still uses the older Redis layer until checkpoints 3/5.
- Kept public gift artwork and its cookie purpose separate. No recipient/PIN editor, private gift reads or private-gift authorization were introduced.
- Added `docs/OWNER_ACCESS.md` for local run commands, private password setup, configuration, recovery, access semantics and the release boundary. Empty environment names only are tracked in `.env.example`.

### Verification

- ESLint, explicit typecheck, all 37 Node tests and the local Webpack production build passed. No dependency versions changed. Tests use synthetic passwords and mocked external boundaries, including login throttling before hashing, malformed/oversized bodies, secure-cookie attributes, legacy/placeholder rejection, configuration/storage failure, unauthenticated API denial, Origin checks and logout/revoke-all behavior. Existing hyperlink/gift regression coverage remains passing.
- Direct Supabase assertions ran inside a rolled-back transaction: valid/unknown-scope/changed-credential sessions, absolute expiry, exact 30-minute idle boundary, activity refresh, revoke/replay, revoke-all, rate-limit rejection/window reset/global cap, and denied anon/authenticated table/RPC access. No fixture sessions/limits were retained. Read-back confirmed FER is active/type owner/destination null and the new RPC functions are not SECURITY DEFINER. Post-migration security/performance/health advisor checks completed with no warning/critical findings.
- Real local HTTP checks against hosted Supabase: `/studio`, a nested studio path and `/inbox` redirect 307 to login without a session; existing/private/future Studio API paths return 401; profile/message mutations without session return 401; `/birthday` without its scoped cookie still redirects to `/`. Correct login returned 200; cross-origin authenticated mutation returned 403; logout replay returned 401; both sessions returned 401 after revoke-all; excessive login attempts returned 429. Cleared only the local test attempt buckets afterward so the owner can try immediately; no other environment limits/data were cleared.
- In-app browser verified mixed-case `fEr` opens the password step, successful password login opens Studio, refresh retains the session, Sign out returns to login, direct Studio access afterward returns to login, and an incorrect password shows retry feedback. Inspected Studio and tested wide/narrow viewport overrides with no horizontal document overflow (effective widths 1309px and 355px under the browser's zoom). Temporary viewport override was reset. A development console script-tag warning occurred during the Server Action navigation; fresh Studio loads had no corresponding new error. Existing Redis-unconfigured and Three.Clock deprecation warnings remain; no production browser test is claimed.
- Local server runs at http://localhost:3001 using `node node_modules/next/dist/bin/next dev --webpack --port 3001`. Existing process on port 3000 was left alone. Local-only origin/scope are configured privately. Local build artifacts were not uploaded. No Vercel deployment, preview, DNS, or hosted credential change was performed.

### Next step

- Owner can review the local FER/password/Studio/logout flow. Stop here; implement individual features only when requested, starting with checkpoint 3's dashboard/profile/contact/skills/projects and durable content migration. Do not deploy or push this branch without a new instruction.

## Checkpoint 2 follow-up: require code entry before password — 15 December 2026

- Decision: owner requested blocking the direct password path. Unauthenticated `/studio/**` and legacy protected page access now return to `/?access=code`. That query reopens the code screen even after Skip; Skip removes it and remains usable. `/owner/login` also returns there unless the code-entry proof is valid. A still-valid owner session continues to permit Studio directly; the code is an entry step, not another owner authentication factor.
- Successful active/unexpired owner-code resolution issues a separate signed HttpOnly/SameSite=Strict password-step cookie for 10 minutes, bound to route UUID, environment scope and credential fingerprint. Password-page and login-API checks revalidate that the route is still active, unexpired, owner-typed and has no external destination. Missing/tampered/expired proof or failed route lookup blocks the password step. The proof never passes the owner session guard and never reads private gifts.
- Login API rejects requests without proof with 403 before password comparison, session creation or login-limit work. Successful password login consumes the browser's proof cookie. Logout/revoke-all clear it too; the logout UI returns to the code screen. Copied proofs can only permit password attempts within their bounded lifetime; they grant no owner session without the correct password.
- Verification: lint, explicit typecheck, all 41 tests and local Webpack production build passed. Added tests for cookie purpose/lifetime, proof tampering/expiry/scope isolation, route deactivation, API bypass rejection, proof deletion on login and anonymous Studio proxy redirects. Existing hyperlink/gift tests still pass.
- Local HTTP checks: direct `/studio`, `/studio/profile` and `/owner/login` return 307 to the code screen; `/api/studio/session` returns 401; password submission without code proof returns 403. Browser checks passed: Skip remains usable, direct login reopens the code screen after Skip, mixed-case FER opens password, FER alone still cannot enter Studio, correct password enters Studio, and logout returns to code and blocks direct login again. Existing development warnings remain as recorded above.
- Updated `docs/OWNER_ACCESS.md`. No migration, hosted configuration change, password change, push or deployment. Reused the existing local server at port 3001; the attempted duplicate server did not start or replace it. `docs/Notes.txt` remains untouched and excluded.
- Next: local owner review of this entry flow; wait for an explicit feature request before checkpoint 3.

## Checkpoint 2 follow-up: clean redirect URL and one-use dialog intent — 15 December 2026

- Decision: replace the previous query-based code-screen trigger. Unauthenticated `/studio/**` and `/owner/login` without valid FER proof now redirect to `/` with a 60-second browser-readable UI marker; the final URL is exactly the home root. An authenticated owner can continue opening Studio directly. Successful logout and revoke-all issue the same UI marker and their client returns to `/`.
- The marker contains a random request ID only. It is separate from the signed FER proof and opaque owner session, and grants no authentication. It is consumed/deleted once when Home receives it, then only an in-memory dialog request remains. Skip clears that request. Repeated effects, refresh, stale cached arrivals or rerenders cannot replay a consumed cookie. A fresh protected-route redirect can still reopen the screen after Skip.
- Home relays the marker to the existing shared LandingGate through a small client arrival component/store, including client navigations where the shared layout persists. Leaving Home clears pending UI intent. Removed the query parser and no-longer-needed Suspense wrapper. The For you button still opens the same existing dialog.
- Proxy handles the normal direct redirects, including direct password-page access. Server-render guard fallbacks use `/owner/code`, a public cookie-setting redirect handler that immediately returns to `/`, because Next.js Server Components cannot mutate response cookies. Both redirect/marker and private responses are uncached. No schema or authentication-credential change was required.
- Security remains unchanged: active/unexpired owner-code lookup is required for signed FER proof; the password step and login API verify it; FER alone never creates an owner session. Added regression coverage that a forged UI marker cannot authorize Studio, satisfy FER proof or reach password comparison. Private APIs remain 401 without an owner session; login remains 403 without valid FER proof.
- Verification: ESLint, explicit typecheck, all 45 Node tests and local Webpack production build passed. Tests cover one-use consumption, Skip/replay behavior, marker cookie attributes, clean redirects, authenticated direct access, logout intent and marker/auth isolation. Real local HTTP checks confirm direct Studio/nested Studio/password-page redirects target the root, private APIs deny anonymous requests, and UI-marker-only password requests return 403. Redirect checks normalize relative/absolute Location forms; both represent the same clean root.
- In-app browser passed: direct Studio redirect to `/`; Skip then refresh stays closed; a new nested-Studio redirect reopens the code dialog after Skip; direct password page without FER also returns to `/` and opens it; mixed-case FER opens password; correct password opens Studio; authenticated Studio refresh works; logout returns to `/` and opens the code dialog once; Skip after logout plus refresh stays closed; For you still opens the dialog. Existing development script-tag/Redis warnings remain as previously recorded. No production verification is claimed.
- Updated `docs/OWNER_ACCESS.md`. Reused the existing local server on port 3001. No push, deployment, migration or hosted configuration change. `docs/Notes.txt` remains untouched and excluded. Next: local owner review; do not start checkpoint 3 without a feature request.

## Checkpoint 3, first slice: Profile & About with public caching — 15 December 2026

### Scope and decisions

- Following the owner's approval to implement the discussed database/caching approach, added the first Studio content editor: Profile & About. Includes name, role, tagline, bio, location, education details, current study/major and current job title/type/organization. Contact editing, skills/projects, fuller dashboard, code/gifts and inbox remain separate requests; this does not complete all of checkpoint 3.
- Reused `codex/day-04-owner-access` and the existing local server. Existing untracked `docs/Notes.txt` remains untouched. No push or Vercel deployment. Read installed Next.js 16.3.1 cache/revalidation/router guidance and Supabase guidance before implementation. Used explicit cached fetches in the current app configuration rather than enabling Cache Components globally or adopting deprecated unstable_cache.
- Content scopes are separate: `SITE_CONTENT_SCOPE` overrides the default development/production namespace. The local browser writes only `development`. A future release must deliberately populate/review its production or preview scope. Existing production application code still uses its previous content reader because no release occurred.

### Results

- Applied additive migrations `20261215095810_site_profile.sql` and `20261215101251_restrict_profile_fields.sql` to hosted Supabase: RLS-protected `site_profile` table (public content JSONB, scope, version, updated_at), SECURITY INVOKER `save_site_profile` RPC, and a database key whitelist. The constraint rejects accidental private/unknown keys before they enter the raw cached REST response. Anon/authenticated table/RPC grants are absent; privileged calls remain behind server owner/Origin checks. No authentication/gift/inbox table or credential was changed.
- Added `/studio/profile` and a Profile & About entry card in Studio. Save/Cancel, inline validation, unsaved-change warnings, save status, failure retention, optimistic version checks, and explicit Reload latest on conflict are available. Updates merge only supported fields, preserving contacts and other profile values. Requests are bounded, including streamed bodies and multilingual field values.
- Supabase compare-and-swap rejects stale writes atomically with 409, including competing first saves. A missing row initially shows the current content with version 0; the first confirmed save persists it. Legacy Redis edits are imported only when creating the row, with stored fields taking precedence over defaults; errors never silently overwrite them with defaults. Local Redis was unconfigured, so no legacy profile data required retrieval. Existing rows never read/write Redis. The inbox remains on its old Redis layer.
- Public profile data uses one central server loader, request memoization for metadata/layout, and tagged Next fetch Data Cache with a five-minute revalidation interval. Components receive content from the existing provider. Studio reads use no-store. Confirmed saves expire the relevant scope tag immediately using revalidateTag(tag, { expire: 0 }), revalidate the root layout, and refresh server props. The public provider now accepts updated props instead of retaining its initial local copy on client navigation.
- The public route is still dynamically rendered for its access-dialog cookies: data caching does not make it a wholly static CDN page. A cold-cache failure may use safe public defaults; editor reads fail visibly. A committed save followed by invalidation failure reports Saved with delayed public refresh rather than falsely reporting an unsuccessful write. Cache TTL provides a retry path, not a recovery-time guarantee.
- Existing About study/work cards now consume persisted fields and retain the initial composition. Empty study/work titles hide their cards; nonempty education details are shown. Name also updates portrait alt text. Role/tagline continue to drive public metadata/terminal text. Existing default-bio visibility, principles headline and personal note are preserved and documented.
- `/api/studio/profile` GET/PATCH are guarded and uncached. Public `/api/site-content` GET remains available and emits only public content. Its legacy PATCH delegates to the same owner/Origin/field/version handler; unversioned inline writes and contact/private fields are rejected. Portfolio inline editing stays disabled.

### Verification

- ESLint, explicit typecheck, all 54 Node tests and the local Webpack production build passed. No runtime dependencies were added or upgraded. Regression coverage includes cache options/tags, public DTO filtering, unsafe stored values, initial import, storage failure versus public fallback, text/body limits, uncached reads, conflict handling, owner denial and invalidation order. No real credential, message or gift content appears in fixtures.
- Hosted database assertions ran in a rolled-back fixture scope: insert/version increment, merged-field preservation, competing initialization, stale update rejection, invalid fields/empty name rejection, and denied anon/authenticated table/RPC privileges. Post-migration security/performance/health checks completed with no warning/critical findings.
- Real browser against local app + hosted Supabase: FER/password login, Studio entry link, temporary bio/work edits saved, refresh retained them, and a separate public page displayed them. Restored both fields via the editor; read-back confirms no test text remains. A stale second tab received a conflict without losing its draft; Reload latest, Cancel and required-field validation passed. Inspected desktop layout at 1280px and mobile at 390px; no horizontal document overflow. Temporary viewport overrides were reset and test tabs closed. Existing unrelated development script-tag/Three.Clock warnings remain.
- Started a temporary local production server on port 3002 with the development content scope for cache smoke testing. Two public content reads returned identical safe content and reused one persisted scope-specific fetch-cache entry without changing its metadata. This validates the cache path, not a measured latency/load benchmark. The temporary production server was stopped; the development server on port 3001 remains available.
- Anonymous GET/PATCH to the Studio profile API returned 401 on both local dev and local production builds. Public content GET returned 200 and confirmed restored text. Owner profile APIs continue to require same-origin mutations; sessions, FER proof and private gift isolation are unchanged. No migrations were rerun and no production application environment/DNS was changed.
- Added `docs/PROFILE_EDITOR.md`, updated `docs/OWNER_ACCESS.md` and blank environment documentation. Only explicit task files are staged; environment files, build/cache artifacts and Notes.txt are excluded.

### Next step

- Owner can try Studio → Profile & About at http://localhost:3001. Stop after this first editor; discuss the next feature before adding contacts, skills or projects. Production/preview release remains separately authorized work.

## Studio feature: private Quick Transfer — 17 December 2026

### Decisions and results

- Owner approved implementation/local testing/local commit only. Reused `codex/day-04-owner-access`; no push or deployment. Quick Transfer is an inline panel above Studio home cards and is absent from Profile & About. It holds one active file or HTTPS link per owner environment scope. Material name is optional, falling back to filename/domain. Nonempty files are capped at 25 MiB; folders can be zipped.
- Added private Supabase metadata tables, service-only SECURITY INVOKER RPCs, a unique active-slot index, compare-and-swap versions, and migration `20261217022156_quick_transfer.sql`. Upload preparation leaves the previous item intact. Verified completion atomically activates the new item and starts a database-timed 24-hour lifetime. Failed uploads/conflicts retain the previous active item. Abandoned candidates have a ten-minute deadline.
- All metadata/upload/finalization/open/download APIs require the existing owner session; mutations also require the permitted Origin. FER proof does not authenticate these routes. Files upload directly with an upload-only capability and download as guarded, uncached attachments; no public/signed download URL is issued. Access checks immediately deny old/expired IDs, independently of cleanup timing. Background authenticated polling is absent, preserving session idle expiry.
- Cleanup uses a private bucket, encrypted Vault configuration, `http`/`pg_cron`, and a once-per-minute job deleting through the Storage API. Failures retry. Upload tombstones remain for 125 minutes to clean possible late replays of Storage's two-hour upload capabilities. Downloaded/in-flight copies cannot be recalled. Expiring a link does not delete its external destination.
- Automatic approval review rejected installing the migration/extensions, Vault configuration and scheduled HTTP deletion job on the hosted Supabase project because this instruction authorized local work without deployment. No hosted Quick Transfer schema, bucket, Vault or job was installed, and no alternate hosted write path was used. Built an isolated Docker Supabase stack in ignored `private/quick-transfer` instead. A loopback-only setup script creates/configures the local bucket and cleanup, saving only optional Quick Transfer overrides in ignored `.env.local`. Existing owner login/profile continue using their pre-existing main connection. Unrelated Docker containers/data were not altered.
- Current portfolio dev server runs at http://localhost:3010 with a process-only origin override; port 3001 belongs to unrelated Grafana. Keep Docker running for local Quick Transfer persistence/cleanup. Updated `docs/OWNER_ACCESS.md`, added `docs/QUICK_TRANSFER.md` and blank optional environment names. Private credentials, CLI status/logs and test material remain ignored; `docs/Notes.txt` is untouched.

### Verification

- ESLint, explicit typecheck, all 63 Node tests and the local Webpack production build passed. No dependencies were added/upgraded. Tests cover optional naming/countdown, validation, uncached scoped reads, upload-only capabilities, stored-size verification, conflict/failure handling, loopback-only development overrides, guarded attachment streams, expiry recheck and anonymous API denial.
- The migration applied successfully only to the isolated local Supabase database. Transactional SQL assertions passed and rolled back: optional title, exact 24-hour lifetime, version conflict, failed candidate preserving the old slot, scope isolation, replacement/expiry denial, and absent anon/authenticated table/RPC grants. The application service role cannot directly invoke the private cleanup function.
- Opt-in `tests/quick-transfer-local.mjs` passed against real local Storage/PostgREST: upload, exact downloaded bytes, private/public URL denial, idempotent finalization, stale writes, replacement, expiry, retained tombstones and late upload replay cleanup. Physical Storage deletion was confirmed after invoking the installed cleanup function. The installed cron job is active and separate scheduled runs recorded `succeeded`. Tests removed their randomly scoped fixtures. Expiry was accelerated using disposable fixture timestamps; no real 24-hour wait is claimed.
- Browser passed FER → password → Studio; panel placement and hiding in Profile & About; blank-name link/domain fallback; file upload/filename fallback; countdown restart; persistence after refresh and visibility in another tab; stale-tab conflict with draft retention and Refresh recovery; expired-item disappearance/download denial; logout returning to the clean root/code dialog; and private download denial after logout and with FER proof alone. The second tab shared the browser session; physical separate-device/network verification remains for owner review.
- Desktop/mobile checks at requested viewport sizes 1280×900 and 390×844 showed no horizontal document overflow (effective content widths 1265/375px). Temporary overrides were reset and test tabs closed. Existing development warnings remain; no production browser/performance verification is claimed. Browser fixtures were expired/cleaned, leaving no active transfer. Anonymous real HTTP metadata/download requests returned 401.

### Next step

- Owner can test locally at http://localhost:3010 → FER/password → Studio. Discuss the next requested feature before extending scope. Hosted activation requires separate authorization for the migration/extensions, private bucket, Vault configuration and scheduled deletion job; it is not performed by this local commit. No Vercel preview, push or production release occurred.

## Production release preparation — 17 December 2026

- Owner subsequently requested commit, push and deployment to `ferciano.dev`. Pushed the existing owner workspace branch, including Quick Transfer commit `a151813`, and opened stacked draft PR #1 against `codex/code-hyperlink`; `main` remains the older baseline. Untracked `docs/Notes.txt` is excluded.
- Verified the existing Vercel team/project and verified apex/www domains. Production still points to `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn`; no DNS changes are needed. Added the existing owner password hash directly to sensitive Preview/Production environment settings, with separate owner/content scopes and exact production origin `https://ferciano.dev`. Neither the hash nor any key was displayed or committed. Local-only transfer overrides were not uploaded. Git automation remains unconnected; release uses an exact reviewed Git commit.
- Preview `dpl_FNksrZppgqhH6kVb9fJjATvbzPqX` for `a151813` reached READY in `sin1`. Authenticated platform fetch of its private transfer API returned the application's 401, preserving deployment protection. Preview-specific branch environment settings were rejected because this project has no connected Git repository; added separate Preview-target settings instead. This first preview predates those new Preview settings and is superseded by the next build.
- GitHub CI on a clean checkout exposed missing generated `LayoutProps` during standalone typecheck. Updated the script to the installed Next.js guide's `next typegen && tsc --noEmit`, generating ignored route definitions before checking. Local typecheck/lint passed; follow-up CI/build verification is pending. Existing application source and dependency versions are unchanged by this repair.
- A new hosted migration attempt was rejected by automatic approval review: general deploy authorization was not accepted as specific permission for persistent schema/Vault setup and permanent scheduled Storage deletion. No Quick Transfer hosted migration/bucket/job was installed. Requested explicit approval naming the dedicated private storage, 24-hour/replacement deletion and irreversibility; do not retry through another hosted interface while pending. Production promotion is held until this choice and release checks are resolved.
- Next: verify CI and the updated protected preview, resolve the explicit hosted-activation approval, then deploy the exact checked commit and verify `ferciano.dev`. Keep the existing production deployment available for rollback.

## Checkpoint 6: first owner workspace production release — 17 December 2026

### Authorization and release

- Owner explicitly approved the dedicated production Quick Transfer tables/bucket, encrypted Vault configuration and irreversible scheduled deletion after 24 hours or replacement. Only after that reply, applied hosted migration `20261217030402_quick_transfer` from the checked-in SQL and installed the private 25 MiB application/octet-stream bucket/configuration. RLS/grants remain service-only. Existing login/profile migrations were already present and were not rerun. Security/performance/health checks completed with no warning/critical findings.
- Pushed `a151813` and CI repair `100e65b` on `codex/day-04-owner-access`. GitHub checks passed for exact commit `100e65bd76e93ce0d34102b8ec682cf74e3cf14a`, including clean install, lint, route generation/typecheck, 63 tests and production build. Draft PR #1 is stacked on `codex/code-hyperlink`; no merge into the older `main` baseline was attempted. The GitHub connector could not create the PR with its integration permissions; authenticated GitHub CLI created it instead.
- Updated protected Preview `dpl_GqmjQP5fPGypptqAJGBse4CbzoMW` reached READY with separate Preview scopes. Authenticated Vercel fetch verified public content and protected page redirects; profile/transfer APIs returned application 401. Deployment protection stayed enabled. Preview browser authentication was not bypassed or weakened; responsive browser verification ran locally and on the final public production domain.
- Released exact commit `100e65b` as READY production deployment `dpl_7K3AJcuNXMYDY2Tf7DdRVhMBz3Qz`, immutable URL `https://ferciano-portfolio-fyqupi4x3-fz-raichu.vercel.app`, runtime `sin1`. Vercel assigned `ferciano.dev`, `www.ferciano.dev` and the standard project alias. Existing domain/DNS/redirect/protection configuration was retained. Previous deployment `dpl_7Xs5hPCyz4mTxEdZDwQfW4MNencn` is the rollback reference. Git automation remains unconnected; this was a manual exact-commit release.
- Production owner/content scopes are `ferciano-production` / `production`, exact origin `https://ferciano.dev`. Copied only the existing owner hash to a sensitive Vercel setting; no plaintext password or secret value was printed/committed. Local Docker URLs/keys were not uploaded. Local configuration and unrelated notes remain excluded.

### Verification and next step

- Real hosted Storage/PostgREST fixtures passed upload, exact downloaded bytes, optional title, database-timed 24-hour lifetime, anonymous private/public URL denial, old-item denial after replacement and stale-write conflict. Expired only those random fixture rows to accelerate the test; the scheduled job physically deleted both objects and removed their metadata, without manually calling cleanup. Confirmed successful cron runs and removed the empty fixture slot. No real 24-hour wait is claimed.
- Browser on `ferciano.dev` passed clean Studio/nested redirects, Skip then refresh staying closed, fresh protected redirect reopening the code screen, mixed-case FER, password login, Studio access/refresh, blank-name link/domain fallback and countdown/persistence after refresh. Quick Transfer is absent in Profile & About. Profile save/refresh persisted version 1: added only a trailing space to existing Location, trimmed before storage, preserving all public content. No synthetic profile text was published.
- Production desktop/mobile requested sizes 1280×900 / 390×844 passed visual checks and no horizontal document overflow (effective widths 1265/375px). Reset overrides and closed temporary tabs. Logout returned to `/` and reopened the shared code dialog; private transfer access returned Unauthorized afterward and after a fresh FER-only password step. Real HTTP checks returned 401 for anonymous profile/transfer APIs and 403 for password submission without FER proof. HTTPS apex returned 200; HTTP/www returned 308 to the apex. The browser link fixture was expired after testing, leaving no active transfer; the job cleans its metadata.
- Runtime error/fatal log counts for this deployment returned no groups during the checked release window. This does not claim ongoing monitoring, load/performance testing or new email/inbox delivery. Physical separate-device/network testing remains for owner review. Existing nonessential development warnings are not production security bypasses.
- Updated deployment, owner-access and transfer documentation. The final documentation-only commit is pushed separately and does not rebuild/change the deployed application commit. `docs/Notes.txt`, environment files, private scripts/status/logs and fixture credentials remain excluded.
- Next: owner can use `https://ferciano.dev` → FER → password → Studio from their devices. Choose the next editor/feature before extending scope. Future changes still require a fresh release instruction; keep production transfers private and update cleanup's Vault configuration privately when rotating the backend key.

## Quick Transfer layout refinement — 17 December 2026

- Owner requested a less left-heavy layout, using the supplied backup-file interface only as a position reference. Widened Studio home to a centered 5xl container. Highlighted the active transfer with an accent border/background, file/link icon, larger material name and Ready badge. Desktop now spreads identity, size/type, countdown and download/open action across a row; mobile/tablet retain a clear details row and full-width action. Small files display B/KB rather than rounding to 0.00 MB.
- Separated the form below the active material, with a File/Link segmented selector, two-column optional-name/source inputs at wider widths and the submit action on the right. Empty/unavailable states are centered. Download/open remains the primary accent action; upload/replace is secondary. Optional title, IDs, API calls, authentication, Storage and expiry semantics are unchanged; no Delete feature was added from the reference.
- Local browser checks passed active-file rendering, File/Link switching, explicit refresh feedback and hiding the panel in Profile & About. Reviewed desktop/tablet/mobile requested sizes 1280×1000, 820×1000 and 390×844, with no horizontal document overflow (effective widths 1265/805/375px), plus light/dark appearance. Restored the original theme and viewport and closed the test tab. An existing local file was preserved: no replacement, download, fixture creation or content inspection occurred. Existing development issue badges remain unrelated to the layout.
- Lint, route generation/typecheck, all 63 tests and the local Webpack build passed. Updated transfer documentation. `docs/Notes.txt`, local credentials and private files remain excluded. This is a local review slice; no push, hosted mutation or Vercel deployment was performed. Next: owner reviews the updated panel at `http://localhost:3010/studio` before a separately requested release.

## Quick Transfer UI production release — 17 December 2026

- Owner explicitly requested pushing/deploying the reviewed UI revision. Pushed exact commit `a4df46366254b211123a380bb40fbbb8497e3f24` on `codex/day-04-owner-access`; both GitHub CI runs passed clean install, lint, route generation/typecheck, 63 tests and build. Existing stacked draft PR #1 remains open; `main` is unchanged.
- Protected Preview `dpl_Bm9P8Y4sMBoxn9qSzetNhXAwps4X` built successfully. Authenticated platform fetch confirmed public content, owner-page redirects and application 401 for the private transfer API. Deployment protection was preserved.
- Released exact commit `a4df463` as READY Production `dpl_FjrJo6sA9Ftyu5tyK6GtABm1iD4t`, immutable URL `https://ferciano-portfolio-bbk8c1wlp-fz-raichu.vercel.app`, runtime `sin1`. Vercel assigned `ferciano.dev` and existing aliases. Previous Production `dpl_7K3AJcuNXMYDY2Tf7DdRVhMBz3Qz` is the rollback reference. No database/Storage migration, credential/environment change, DNS edit or protection change occurred.
- Final-domain browser passed FER/password authentication, session retained through release/refresh, highlighted existing file/Ready badge, human-readable KB size, desktop horizontal details/action layout, responsive mobile stacking, File/Link selector and explicit refresh feedback. Existing material retained the same transfer ID; no upload/replacement/download or file-content inspection occurred. Requested viewport sizes 1280×1000 and 390×844 had no horizontal overflow (effective widths 1265/375px). Reset viewport and closed only temporary verification tabs.
- Logout returned to the clean root and reopened the shared code dialog. Private transfer API returned Unauthorized afterward. Independent HTTP smoke checks returned root 200, anonymous Studio 307 to `/`, and transfer API 401. Error/fatal runtime counts for this deployment returned no groups in the checked window; this is smoke verification rather than a monitoring or load-test claim.
- Updated deployment/transfer documentation and pushed the final release record separately. `docs/Notes.txt`, local environment files and private fixtures remain excluded. No production material was created or removed for verification. Next: owner can use the new layout at `https://ferciano.dev` → FER/password → Studio; future features/releases remain separately requested work.

## Owner login keyboard handoff — 17 December 2026

- Owner requested `code → Enter → Tab → password → Enter` without clicking the password field. The owner login form now receives programmatic focus on mount, with a descriptive accessible name, `tabIndex=-1` and `preventScroll`. Native Tab reaches its first password input directly, skipping the preceding navigation on initial arrival. The form adds no extra tab stop and does not intercept keyboard events globally. Input/button validation and all FER/session/API checks are unchanged.
- Local browser verified the entire requested sequence using keyboard input after logout: initial code-field autofocus, FER + Enter, focus on the named form, exactly one Tab focusing `owner-password`, password typing + Enter and successful Studio arrival. The existing active transfer was preserved and not downloaded. Closed only the temporary verification tab.
- Lint, route generation/typecheck, all 63 tests and local Webpack build passed. Updated owner-access documentation; unrelated `docs/Notes.txt` and private files are excluded. This refinement is committed locally for review, with no push/deploy or schema/Storage/configuration change. Next: owner can review at `http://localhost:3010`; production activation needs a release request.
