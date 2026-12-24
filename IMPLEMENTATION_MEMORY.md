# Implementation Memory

This file keeps the long-lived implementation memory for the project.

Use it for:
- architecture notes that are easy to forget
- runtime conventions
- state semantics
- deployment and cache rules
- SEO publishing mechanics
- cross-file contracts

Do not use it for:
- product backlog tracking
- locked UX/copy decisions already covered by `REGRESSION_GUARDRAILS.md`
- full audits
- day-by-day work logs

## Document Map

- [AGENTS.md](AGENTS.md) contains the portable working rules. The repository also includes [the UX and regression guardrails](REGRESSION_GUARDRAILS.md).
- [CHANGELOG.md](CHANGELOG.md) tracks releases and distinguishes local changes from deployed versions.

- `README.md`
  - project overview
  - main product decisions
  - local setup
  - file map
- `REGRESSION_GUARDRAILS.md`
  - locked UX/copy behavior that should not be silently reintroduced
- `SEO-PLAYBOOK.md`
  - SEO strategy
  - publication workflow
  - content/page generation rules
- `IMPLEMENTATION_MEMORY.md`
  - technical memory and non-obvious implementation contracts
- `CHANTIER_A_FAIRE.md`
  - project handoff: owner decisions, working rules, state, open work (in French)

## Runtime contracts reviewed on 20 December 2026

### Learning, pricing and progress

- The three-level path in `ui-path.js` drives the landing screen. Preserve separate lesson checkpoints, exam results, practice attempts and the completion certificate. Badge credit is local and counts five distinct correctly answered IDs per theme, across ten themes.
- Check `storage.js` migrations against existing devices. Keep the first paywall timestamp and premium state when updating a cached app. `getEarlyPriceState` uses the 15-minute window in `config.js` and the two prices 499 and 699 in USD cents. Compare the displayed offer and the selected checkout when the timer expires. Use a test checkout stub. Do not initiate a real purchase.
- Stripe Payment Links and the static return page are the existing flow. A browser return alone does not verify a payment. Track the separate backend proposal in [the handoff](CHANTIER_A_FAIRE.md).

### Anonymous matches and alerts

| Component | Contract |
| --- | --- |
| [ui-path.js](ui-path.js) and [friends.js](friends.js) | The public link carries `duel` and optionally `match`. Keep the local device key under `prq.friends.v1.` private. Pending creates and finishes retry online. Clearing storage loses access. |
| [duels/worker.js](duels/worker.js) and [schema](duels/schema.sql) | POST routes `/create`, `/finish`, `/history` validate a five-question Beginner round against the bundled bank. A unique challenge/player pair records the first reply. History expires after 90 days. |
| [challenge-alerts.js](challenge-alerts.js) and [duels/push.js](duels/push.js) | Explicit opt-in via `/push/on`, removal via `/push/off`. Only a newly inserted reply starts background delivery. Disabling or losing push must not hide a result. The Worker uses manual redirects without following them. Remove expired endpoints on 404/410. |
| [sw.js](sw.js) | Validate incoming payloads. A score opens `duelResult` on the local language page. A test opens the game without a fake match. Do not accept arbitrary destination URLs. |

### Notification test and troubleshooting

1. In My challenges, enable notifications and arm the test. It can be cancelled before leaving and expires after two minutes. The first hidden visibility change or page hide disarms it and sends a keepalive POST to `/push/test`. Only this route also accepts plain text to avoid a preflight on exit.
2. The `PUSH_TESTS` binding in [wrangler.jsonc](duels/wrangler.jsonc) selects a `PushTest` Durable Object per device. A successful request schedules an alarm 30 seconds later. A missing subscription returns 409. A pending alarm returns 429. The alarm checks the original subscription renewal timestamp and drops stale jobs. There is no new score. Network loss or an abrupt process kill can prevent scheduling.
3. On iPhone use the installed icon for opt-in and challenge creation. In Chrome on Android installation is optional. Test on an isolated profile. Verify test delivery with the game closed, tap through, then use a second profile for a real reply and a repeated submission. Check the scores, absence of a duplicate and opt-out. Remove only the test subscription and test data. Record device, browser, version and actual delay without identifiers.

### Cloudflare Free budget

Carole requires zero monthly Cloudflare charges for the entire game. This is a design constraint, not a statement about the current bill. See [AGENTS.md](AGENTS.md) for the approval rule. Stripe transaction fees and domain renewal are separate.

1. Check the current [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/). Verify that each proposed binding, storage backend and trigger is available on Free.
2. Compare actual plan and usage with account-wide limits, including other projects. Estimate peak requests, CPU per invocation, rows scanned and written, storage growth, alarms and retries. Count the leaderboard, challenge history refreshes, notifications and any future payment service together. Creating another Worker does not create a new account allowance.
3. Keep static assets on GitHub Pages. Bound polling and retries, index frequent queries and avoid payment API calls on each question or game. Recheck usage after release. If headroom is unknown, document the uncertainty.
4. Test quota exhaustion outside production. Keep existing progress and verified rights available. If payment confirmation is unavailable, show a pending state and reconcile the purchase later without asking the player to pay again. Never switch to paid resources automatically.

### Question bank and rule-change themes

- 218 questions since 4.3.96. A test in `tests/path-logic.test.js` checks that every public text states the same number as the bank.
- Lesson ids come from the level, the first tag and the lesson size. Moving questions between themes can rename lessons and lose progress. The same test keeps the 30 lesson ids that were live in 4.3.95.
- `2026 Changes` and `2027 Changes` have separate lessons and share one badge, stored under `2026 Changes` (`badgeTheme`).
- Each 2027 question has two theme tags: `2027 Changes` first (lesson, badge, drawing), then its subject, such as `Line Calls`. The end-of-run category insight counts both.
- `learningPath.newsTheme` in `config.js` drives the “New for 2027” card above the levels (`renderNews` in `ui-path.js`). Its first lesson is free for everyone, the others need full access. None needs a passed exam. An empty value hides the card. It reuses the level lessons, so progress and badge are shared.
- `level4MinSeen` stays at 200 so nobody loses the rank. `poolSize` is 218.
- `contentVersion` is unchanged on purpose. No existing answer changed, so a leaderboard Worker with 218 answers accepts both the old and the new client. Leaderboard Worker deployed on 23 December 2026 (`af7508d9`). When questions are added, **deploy the leaderboard Worker first**, or scores containing the new ids are rejected.

### Daily live check

[The workflow](.github/workflows/check-live.yml) runs [scripts/check-live.mjs](scripts/check-live.mjs) every day at 06:23 UTC and on demand from the Actions tab. It checks both home pages, the bundle, the 218 questions, the public version against `main`, challenge history and the leaderboard. A failed check is retried once after 20 seconds.

- **Read-only.** Challenge history uses a random identifier, so nothing is written. Two Cloudflare requests per day, four at most with retries, against 100,000 per day on Workers Free (limit read on 22 December 2026). Account-wide usage was not measured. GitHub Actions standard runners are free for this public repository.
- **Alert.** GitHub emails the person who last changed the schedule when a run fails, if Actions emails are enabled in their GitHub notification settings. GitHub suspends schedules after 60 days without repository activity: re-enable the workflow in the Actions tab.
- **Not covered.** Payment, notification delivery and score submission. Run locally with `node scripts/check-live.mjs`.

### Publication boundaries

- GitHub Pages serves the static site. A Pages build does not update either Cloudflare Worker. A frontend-only change needs no Worker deployment. Documentation alone needs no asset rebuild or cache change.
- For changes to questions or accepted answers, check the generated leaderboard key and the bank imported by `prq-duels`. Coordinate both Workers with the client before publishing. Preserve existing IDs and in-flight links where possible.
- For an authorized duels deployment inspect existing bindings, D1 schema and migrations, then run `wrangler deploy --dry-run -c duels/wrangler.jsonc` before `wrangler deploy -c duels/wrangler.jsonc --keep-vars`. Keep the VAPID key pair stable. Never put a private key in Git. Test the deployed service with a temporary subscription because mocked fetch alone did not catch the 4.3.91 redirect incompatibility.
- Check [the CI workflow](.github/workflows/test.yml) and [browser flows](e2e/critical-flows.pw.js). For a release compare the live version and assets, then exercise both a fresh profile and a service worker update without clearing data.

## Project Shape

- The frontend uses static HTML, CSS and JavaScript with generated production assets.
- Main entrypoints:
  - `index.html`
  - `fr.html`
- Production loads `app.bundle.js`. The script order is defined in `scripts/generate-app-bundle.mjs`.
- The codebase still relies on global `WT_*` objects and manual script ordering.
- Edit `ui/` sources and run `npm run build:assets` to regenerate `ui.js`, `app.bundle.js` and `style.css`.

## Core Runtime Modules

- `config.js`
  - single runtime source of truth for product behavior
  - service worker versioning
  - locale/app URLs
  - paywall and leaderboard runtime config
- `content.json`
  - bilingual question bank
  - source of truth for quiz cards
- `storage.js`
  - local persistence
  - progression
  - free/premium gates
  - analytics payload helpers
- `game.js`
  - pure game logic
  - should stay as DOM-independent as possible
- `ui.js`
  - central action dispatch
  - modals
  - rendering and screen routing

## State And Semantics

### Premium

- Premium activation is still a sensitive area.
- Do not assume the current client-side success flow is a final secure implementation.
- Any real premium hardening must preserve:
  - unlock persistence
  - offline usability after unlock
  - compatibility with the paywall flow

### Waitlist

- Waitlist state lives in `storage.js`.
- Canonical statuses are:
  - `not_seen`
  - `seen`
  - `opted_in`
- Legacy compatibility:
  - old `joined` values must still be accepted when read
  - they are normalized to `opted_in`
- Meaning of `opted_in`:
  - the user entered the waitlist flow
  - not a cryptographically verified email delivery event
- There are now two waitlist display channels:
  - `shouldShowWaitlistNow()`
    - post-completion / landing logic
    - includes discovery threshold gating
  - `shouldShowWaitlistOnPaywall()`
    - paywall-only logic
    - intentionally does not require the seen-card threshold

### Free / Paid Economy

- The learning path leads the home screen. `RUN` is the quick game.
- Free users get a fixed number of lifetime free runs on-device.
- Rapid Fire uses tickets for both free and premium users.
- Share bonus, Daily rewards, and paywall messaging all depend on storage state.
- Changes to this area usually affect:
  - `config.js`
  - `storage.js`
  - one or more `ui-screen-*.js` files
  - wording banks

## Service Worker And Cache Discipline

- `WT_CONFIG.version` is part of the cache invalidation contract.
- Bump it whenever a deploy changes app shell assets that the service worker treats as critical.
- Typical examples:
  - `config.js`
  - `storage.js`
  - `ui.js`
  - `ui-screen-*.js`
  - `wording-*.js`
- Do not bump it casually for unrelated docs-only changes.

## Storage Discipline

- `storage.js` is the preferred owner for app persistence semantics.
- Avoid scattering new business-critical storage writes across random modules unless there is a strong reason.
- If a new storage status or migration is introduced:
  1. document it here
  2. keep backwards compatibility if users may already have older local data
  3. add targeted tests

## SEO Companion Layer

- English SEO lives on `pickleballrulesquiz.com`.
- French SEO lives on the separate French site, not on the `.com`.
- Static SEO pages are generated only from:
  - `seo-pages.json`
  - `scripts/generate-seo-pages.mjs`
  - `scripts/generate-sitemap.mjs`
- Never hand-create or hand-edit generated pages in:
  - `rules/`
  - `quiz/`

### SEO Status Model

- `draft`
  - incomplete or intentionally not publishable
- `ready`
  - generated and deployable
  - still `noindex,follow`
  - excluded from sitemap
- `live`
  - reviewed and approved
  - indexable
  - included in sitemap

### SEO rollout history

The list below is the June snapshot. For current counts use `seo-pages.json`, `sitemap.xml` and the opening section of `SEO-PLAYBOOK.md`.

- As of `2026-06-30`, the first two live waves are:
  - `Kitchen`
  - `Serving`
- The distinction still matters for future waves:
  - deployed files in `ready` are online but not meant for indexing
  - publication happens only at the status flip + `npm run publish:seo`
- Initial live clusters in June 2026:
  - `quiz/kitchen-rules/`
  - `rules/can-you-stand-in-the-kitchen/`
  - `rules/what-is-a-kitchen-violation/`
  - `rules/can-your-paddle-touch-the-kitchen/`
  - `rules/can-you-jump-and-land-in-the-kitchen/`
  - `rules/can-your-partner-be-in-the-kitchen/`
  - `quiz/serving-rules/`
  - `rules/what-is-a-foot-fault-on-the-serve/`
  - `rules/can-the-serve-land-on-the-kitchen-line/`
  - `rules/is-the-drop-serve-legal/`
  - `rules/can-you-serve-overhand/`
  - `rules/is-there-a-let-serve/`

### SEO Guardrails Already Enforced In Tooling

- minimum visible word count gate
- breadcrumb logic that avoids dead structured-data URLs
- teaser validation against exact EN card text in `content.json`
- fail-loud prevention of `live` question pages under a non-`live` parent theme

### SEO Conversion Bridge

- SEO pages are a companion layer, not the app itself.
- They should hand off into the quiz without pretending the quiz is theme-filtered unless that is truly implemented.
- Current bridge behavior:
  - SEO CTAs point to `/` with query parameters that preserve topic/entry context
  - landing detects SEO arrivals and shows a small continuity block
- If this behavior changes, keep the message honest:
  - do not imply a theme-specific quiz start unless the runtime really does that

## Leaderboard Contract

- Frontend and Worker must stay aligned on content version and answer key.
- If quiz answers change in `content.json`:
  1. regenerate the leaderboard key
  2. rerun tests
  3. keep frontend and Worker versions aligned
- Do not treat the leaderboard Worker README as self-healing documentation.
  It can drift and must be updated deliberately.

## Test Expectations

- `npm test` is the baseline regression check.
- Passing global tests is not enough for new storage semantics.
- Add targeted tests when changing:
  - storage migrations
  - waitlist state rules
  - paywall gating
  - leaderboard content/version contracts
  - wording contract behavior

## Practical Commands

```bash
npm test
npm run generate:seo-pages
npm run generate:sitemap
npm run publish:seo
npm run generate:leaderboard-key
```

## Update Rules

Update this file when one of these changes:
- a new state or migration is introduced
- a runtime contract spans multiple files
- a deploy/cache rule changes
- a generated-content workflow changes
- a temporary implementation becomes a deliberate permanent rule

Do not update it for:
- small copy changes
- routine content additions
- ephemeral debugging notes

## Modules added in November 2026

All are classic browser scripts exposing a `window.WT_*` global. Those marked "bundle" are listed in `scripts/generate-app-bundle.mjs` (order matters, before `ui.js`) and need a `config.js` version bump when changed.

- `sfx.js` (bundle): `WT_SFX.play('correct' | 'wrong')`. Web Audio synthesis, no audio files. Sound is off by default (`localStorage` key `wt-sfx`), vibration is Android only and skipped for reduced motion. It mounts its own fixed button `#wt-sfx-toggle` (top-right, music-note icon). Called from `UI.prototype.answer`.
- `court-diagram.js` (bundle): `WT_Court.svgFor(tags, lang)` returns an inline SVG chosen from the question tags (first matching entry of `TOPIC_BY_TAG`). Inserted in the feedback explanation by `ui.js`.
- `score-card.js` (bundle): `WT_ScoreCard.share({ score, text, lang })` draws a 1080x1350 canvas image, shares it as a file when `navigator.canShare` allows and downloads it otherwise. Triggered by the `share-card` action (end screens, `ui-screen-end.js`).
- `rapidfire-fx.js` (bundle): paddle, wave banner, life capsule, boss chip. State is in `this._runtime.rf`; `WT_RFX.sync()` redraws the effects after every render and from `UI.prototype._rfOnAnswer`. Pure helpers `waveFor`, `powerFor`, `isBoss` are unit tested. It never touches the fall speed or the points. `GameEngine.grantChance()` (`game.js`) gives a life back in Rapid Fire only; `buildSeenDeck` puts a `2026 Changes` (else `Hard`) question last when the deck has at least 5 questions.
- `club-link.js` (not in the bundle; loaded by `/poster/`, `/poster.html` and `/clubs/`; precached in `sw.js`): `WT_ClubLink` builds tagged links (`club-<name>` / `coach-<name>`, accents removed, 40 characters), theme links and the poster link. `analytics.js` copies `wt-source` into every GoatCounter event as `src-<tag>`.
- `clubs/index.html`, `clubs.js`, `clubs.css`: the clubs and coaches page (`noindex`). `poster.js` accepts `?club=` or `?coach=`: it shows the name and puts the tag in the QR code (automatic QR size when tagged, a fixed version 4 cannot hold it).
- `game.js` free runs: `curatedFreeRuns.maxQuestionsByRun` caps a free run (it then behaves like a fixed deck) and `noEliminationRuns` removes the mistake limit for the listed runs (engine state `chancesLeft: null`, as in Mistakes Mode). The start overlay uses `ui.startRunNoEliminationOverlay` in that case.
- Styles: the court skin and the Rapid Fire arcade look are at the end of `styles/screens.css`; the sound button and the diagram at the end of `styles/components.css`.

Contract worth remembering: anything added to the DOM after a render is lost at the next render. The feedback colour is keyed on `.wt-feedback--ok / --bad` in CSS for that reason.

## Newsletter signup (Kit) and the ui/ sources

- `ui.js` is generated from `ui/01-foundation.js` ... `ui/05-rendering.js` by `scripts/generate-ui.mjs` (run by `npm run generate:bundle`). Edit the files in `ui/`; the action dispatcher and `trackedEndActions` are in `ui/02-lifecycle.js`.
- `newsletter.js` (bundle): `WT_Newsletter` validates the email (first name optional, 40 characters), posts `email_address` and `fields[first_name]` (names configurable in `WT_CONFIG.newsletter.fieldNames`) to the Kit form action URL with `fetch(..., { mode: 'no-cors' })`, and remembers the signup in `localStorage` key `wt-newsletter`. The answer of a no-cors post cannot be read, so the UI says "check your inbox"; Kit sends the confirmation email (double opt-in is a Kit setting). A hidden honeypot field `#wt-nl-website` skips bot submissions.
- `ui-newsletter.js` (bundle): `WT_UI_Newsletter.open(ui)` / `submit(ui)`, wired to the actions `open-newsletter` and `confirm-newsletter`. The end-screen link (`ui-screen-end.js`) only shows when `WT_CONFIG.newsletter.formAction[lang]` is an https URL and the player has not subscribed. It is empty by default: the feature is off until the owner pastes the Kit form URLs. Wording keys: `newsletter.*` (EN and FR).
- Analytics: `newsletter_submit` (no personal data). `privacy.html` section 5 describes the signup and Kit.

## Landing stays light (owner decision, 18 November 2026)

- One primary action follows the learning path. Keep quick play and social features secondary. The installed iOS notification reminder can be dismissed.
- Removed on purpose: "Install the app" button and its helper line on the landing, the standalone level badge when a daily or best card is shown, the repeated waitlist texts (now one text link to the newsletter), the "No game credit needed" line, the duplicated "Best score" title.
- Before adding a block to the landing, decide which one leaves. Code: `ui-screen-landing.js` (`render`, `renderLandingStatsCard`, `postCompletionHtml`).
- Open question: the daily challenge card now appears right after the first completed run (Codex, 17 November). The owner wants a light landing; restoring the return-day condition is pending her decision. See `CHANTIER_A_FAIRE.md`.
