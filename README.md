# Pickleball Rules Quiz

## Project handoff

**Cloudflare budget — €0/month.** Keep all game services on the Free plan. Deployment approval alone never authorizes a paid feature. See [the standing rule](AGENTS.md) and [the capacity checklist](IMPLEMENTATION_MEMORY.md#cloudflare-free-budget).

**4.3.95** was verified on [the public site](https://www.pickleballrulesquiz.com/fr.html) on 22 December 2026. Check [config.js](config.js) and the live build for later changes. That live version has 200 questions. **4.3.96 is ready locally, not published**: 218 questions on the 2027 rulebook. The game has bilingual questions, three learning levels, practice and exams, a certificate, ten topic badges and anonymous friend challenges.

| Need | Start here |
| --- | --- |
| Working rules and protected decisions | [AGENTS.md](AGENTS.md) |
| Current state, open work and pending decisions | [CHANTIER_A_FAIRE.md](CHANTIER_A_FAIRE.md) |
| Releases and verification | [CHANGELOG.md](CHANGELOG.md) |
| Architecture, cache, payments and notification checks | [IMPLEMENTATION_MEMORY.md](IMPLEMENTATION_MEMORY.md) |
| English search pages and French indexing policy | [SEO-PLAYBOOK.md](SEO-PLAYBOOK.md) |

On iPhone, the optional illustrated Safari guide explains how to add the game to the Home Screen and find a missing action. The installed app offers a setup reminder. Chrome on Android can enable alerts without installation. My challenges includes a standalone test. Leave the game or lock the screen within two minutes to schedule a notification about 30 seconds later. Playing without alerts remains possible.

## Copyright and permitted use

Copyright © 2026 Carole Stromboni / Bonjour Pickleball. The source code,
design, game mechanics, question bank, wording, and related assets are
proprietary. They may not be copied, redistributed, modified, republished,
or deployed elsewhere without prior written permission. See
[`licence.txt`](./licence.txt) for the full terms.

Any unauthorized redistribution may be reported to the relevant hosting or
platform provider. Keep dated commits, releases, and screenshots as evidence
of authorship and publication history.

`Pickleball Rules Quiz` is a fast true-or-false pickleball rules game covering serving, faults, scoring, line calls, and rule changes.

Built with plain HTML, CSS, and JavaScript, this mobile-first pickleball rules quiz uses generated production assets, stores progress locally, supports offline play after first load, and includes full access unlocks, `Mistakes Mode`, and `Rapid Fire Mode`.

## Product Summary

- A growing pickleball rules question set from [content.json](./content.json)
- Main game with `3` mistakes allowed
- `2` free games, then full access upsell
- `Mistakes Mode` to replay active mistakes
- `Rapid Fire Mode` for seen-question speed play
- Local-first progress and device unlock code activation
- Installable PWA with service worker caching

## Locked Product Decisions

These are current product decisions, not implementation accidents.

- The home screen leads with the three-level learning path. Quick game (`RUN`) is a secondary action.
- Friend challenges use five distinct Beginner questions. Share after playing to send the same ordered IDs and a self-reported score in a versioned `duel` parameter. The link works in either language. New links also have a public match UUID. Old links still work without tracking. No ranked result, ticket or paid question is involved.
- The independent prq-duels Worker and D1 database use duels/wrangler.jsonc and duels/schema.sql. A browser-only random key gives access to sent and received games. The server scores five picks and stores only the first result per browser and link. Results expire after 90 days. History shows up to 500 rows. Rematches are new links to share. Online refresh and retry run on the home and history screens. Clearing site storage loses access. Local builds use /__duels so automated tests cannot write to production.
- Topic badges count distinct question IDs answered correctly at least once in the local stats. Five in one topic earn its badge. Replays never multiply credit. Clearing local progress also clears badges.
- Challenge alerts are opt-in. The first share offers a choice. My challenges → Challenge notifications also lets players enable or disable alerts. On iOS the game must run from the Home Screen and the installed app can have different storage from Safari. Enable alerts and create challenges in the same installation.
- Apply duels/schema.sql before publishing prq-duels. The Worker needs the private P-256 JWK in the Cloudflare secret PUSH_VAPID_JWK. Only the matching public key belongs in config.js. A new key requires resubscription. Each first reply triggers one encrypted Web Push attempt in the background. Results remain available if delivery fails. Subscription records expire after 90 days without renewal and invalid endpoints are removed on 404/410.
- Each lesson has its own local checkpoint. Continue opens the most recent unfinished lesson.
- Topic results and mistake retries are for practice. Retrying mistakes does not replace an exam result.
- The first offer view starts a single 15-minute window at USD 4.99, followed by USD 6.99.
- Free users get exactly `2` lifetime `RUN`s on-device.
- Free users start with `1` Rapid Fire ticket.
- Premium sells the full game:
  - unlimited `RUN`
  - full question pool
  - unlimited `Mistakes Mode`
- Rapid Fire is ticket-based for everyone, including premium.
- Daily is a layer on top of normal `RUN`, not a separate mode.
- Leaderboard is landing-only, shown at the bottom of landing, never during `PLAYING`.

For UX decisions, see [the portable rules](AGENTS.md) and [the UX and regression guardrails](REGRESSION_GUARDRAILS.md).
For non-obvious technical contracts and implementation memory, see [IMPLEMENTATION_MEMORY.md](./IMPLEMENTATION_MEMORY.md).

## Daily Contract

The Daily system is intentionally simple and intentionally a bit hard.

- Daily is `score-only`.
- Daily target is frozen for the local `dayKey`:
  - stable for 24h
  - derived from the player's current level/best score
- Daily is not a universal shared challenge:
  - different players can have different targets on the same day
- A free user can clear the Daily on `RUN 1`,
  - but only earns the ticket on `LAST_FREE`
  - this is deliberately stricter than a generous free loop
- Premium can keep earning Daily tickets over time,
  - but Rapid Fire still consumes tickets for premium too
- The day reset is device-local:
  - simple and backend-free
  - but manipulable if the user changes device time

## Daily Compromises

These are known tradeoffs we are keeping on purpose.

- Device-local day key:
  - simpler than backend time
  - weaker against clock manipulation
- Hard free reward gate:
  - more cognitive load
  - stronger monetization funnel
- Frozen target derived from player level:
  - more stable than "beat your PB live"
  - less universal than a single challenge for everyone
- Rapid Fire tickets for all players:
  - keeps Daily relevant for premium
  - means premium does not sell "Rapid Fire unlimited"
- Score-only Daily:
  - clearer and easier to teach
  - less rich than a score/streak composite

## Main Files

- [index.html](./index.html): English app entry
- [fr.html](./fr.html): French app entry with French social preview metadata
- [config.js](./config.js): single source of truth for product config, routing, limits, identity, and locale support
- [wording-en.js](./wording-en.js): English wording bank
- [wording-fr.js](./wording-fr.js): French wording bank
- [wording-bootstrap.js](./wording-bootstrap.js): bootstraps default wording before locale resolution
- [wording.js](./wording.js): shared wording hydrator for `data-wt-wording`, `data-wt-aria-label`, `data-wt-href`, and static brand text
- [i18n.js](./i18n.js): locale resolution, persistence, manifest swap, and static-page locale switching
- [i18n-toggle.js](./i18n-toggle.js): language toggle UI
- [content-adapter.js](./content-adapter.js): applies locale-specific content fields from `content.json`
- [content.json](./content.json): bilingual question bank
- [ui.js](./ui.js): rendering, screen routing, CTA logic, modals
- [ui-checkout.js](./ui-checkout.js): checkout redirect, paywall ticker, update toast bridge
- [ui-growth.js](./ui-growth.js): pool-complete modal, milestone modal, and house-ad helpers
- [game.js](./game.js): game mechanics
- [storage.js](./storage.js): local storage, counters, progression, analytics payload
- [main.js](./main.js): bootstrap, content loading, service worker registration
- [style.css](./style.css): CSS entrypoint that imports the modular UI styles from [`styles/`](./styles)
- [sw.js](./sw.js): service worker
- [manifest.json](./manifest.json): PWA manifest
- [manifest.fr.json](./manifest.fr.json): French PWA manifest
- [success.html](./success.html): post-checkout success / unlock page
- [poster.html](./poster.html): printable A4 club/court poster with a local QR code
- [clubs/index.html](./clubs/index.html): page for clubs and coaches (tagged links, tagged poster, QR code); logic in `clubs.js` and `club-link.js`
- `sfx.js`, `court-diagram.js`, `score-card.js`, `rapidfire-fx.js`: answer sounds, court diagrams, shareable score image, Rapid Fire effects (see `IMPLEMENTATION_MEMORY.md`)
- [CHANTIER_A_FAIRE.md](./CHANTIER_A_FAIRE.md): project handoff and open work

## CSS Guardrails

These rules are now part of the working contract for Pickleball.

1. Do not introduce ad-hoc margin utilities in generated HTML.
   Use structure classes, stack variants, or component spacing instead.

2. New visual need: prefer a component or a variant first.
   Do not patch a one-off local style if the pattern already exists elsewhere.

3. Do not solve repeated UI adjustments with isolated tweaks.
   If the same pattern appears twice, consolidate it before adding more CSS.

4. Treat the paywall as a composition of shared components.
   It must not grow a separate page-specific micro-framework.

5. Prefer readable solid copy over translucent copy.
   Alpha is for decor first, not for primary or secondary reading text.

6. Avoid persistent decorative motion.
   Keep animation for feedback and state change, not for permanent attention-seeking.

7. Keep DOM wording hydration in one shared place.
   Static pages, the footer, and shell-level labels must use `wording.js` instead of inline page-specific hydrators.

## Production Assets

The source files remain modular for maintenance, while production entry pages use generated assets:

- Edit the numbered UI sources in `ui/`. They share a single scope and are assembled into `ui.js` by `npm run generate:ui`.
- `npm run generate:bundle` assembles `ui.js` and then builds a minified `app.bundle.js` from the ordered browser scripts (needs `npm ci` once, for `esbuild`).
- `style.css` is generated from the modular files under `styles/` with `npm run generate:css`
- `npm run build:assets` regenerates all three files.
- CI fails if any generated asset is stale.
- browser smoke tests boot both `/` and `/fr.html` and catch blank-screen regressions

The canonical public host is `https://www.pickleballrulesquiz.com`. The non-`www` origin remains accepted by the Worker for backwards compatibility.

## Start Locally

This project is static. No bundler or dependency install is required.

Serve the folder with any local HTTP server, for example:

```bash
cd .
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

### Print the poster

Open [`/poster`](./poster) (or [`poster.html`](./poster.html)), then select **Print poster**.
The French footer opens [`/poster/?lang=fr`](./poster/?lang=fr), with translated copy and a QR code pointing to the French quiz. The page is laid out for one A4 portrait sheet; the QR code is generated in the browser and points to the matching public quiz URL.

Avoid opening `index.html` directly with `file://` if you want fetch, service worker, and PWA behavior to work normally.

## Content Editing

Questions live in [content.json](./content.json).

Each item uses this shape:

```json
{
  "id": 1,
  "correctAnswer": true,
  "tags": ["Serving Rules", "Easy"],
  "i18n": {
    "en": {
      "question": "Question text",
      "explanationShort": "Short explanation in 3 lines max."
    },
    "fr": {
      "question": "Texte de la question",
      "explanationShort": "Explication courte en 3 lignes max."
    }
  }
}
```

Guidelines:

- keep statements clear and answerable as true/false
- avoid time-sensitive or shop-specific facts unless clearly framed
- keep `explanationShort` short, direct, and readable on mobile
- keep tags consistent with existing internal categories
- keep `tags` in English as internal identifiers; translate visible labels in the wording banks
- preserve the same template variables and rule references in every locale

## Product Configuration

Most product behavior lives in [config.js](./config.js):

- app identity and URLs
- limits and monetization
- wording-independent runtime behavior
- locale configuration and app URLs
- verdict thresholds
- mode routing and CTA promotion
- paywall messaging
- PWA versioning

Important values:

- `WT_CONFIG.version`: cache/version identifier used by the service worker
- `WT_CONFIG.storageSchemaVersion`: local storage schema version
- `WT_CONFIG.limits.freeRuns`: number of free main games
- `WT_CONFIG.game.poolSize`: legacy runtime pool hint; if it ever falls below the loaded content length, the game keeps the full content pool and logs a warning instead of silently excluding cards

## Leaderboard Content Contract

The public leaderboard depends on a strict content contract between frontend and Worker.

- `config.leaderboard.contentVersion` is the frontend version sent with `POST /score`
- `leaderboard-worker/src/content-key.js` is the Worker-side answer key and accepted content version

When `content.json` or `config.leaderboard.contentVersion` changes:

1. run:
```bash
npm run generate:leaderboard-key
```
2. run:
```bash
npm test
```

The test suite now fails closed if:

- frontend `contentVersion` does not match the Worker version
- Worker answer keys do not match `content.json`

## Level System

The app includes a persistent 6-level progression system defined in [config.js](./config.js) and stored locally by [storage.js](./storage.js).

- level 1: at least `1` completed RUN
- level 2: unique questions seen >= `25`
- level 3: unique questions seen >= `75` or RUN best score >= `20`
- level 4: unique questions seen >= `200`
- level 5: Rapid Fire seen pool >= `16` and Rapid Fire accuracy >= `70%`
- level 6: Rapid Fire seen pool >= `50` and Rapid Fire accuracy >= `85%`

Levels never go down once unlocked.

For UI testing only, Pickleball also supports a preview query param:

- `?levelPreview=none`
- `?levelPreview=level1`
- `?levelPreview=level2`
- `?levelPreview=level3`
- `?levelPreview=level4`
- `?levelPreview=level5`
- `?levelPreview=level6`
- `?levelPreview=unlock1`
- `?levelPreview=unlock2`
- `?levelPreview=unlock3`
- `?levelPreview=unlock4`
- `?levelPreview=unlock5`
- `?levelPreview=unlock6`

Preview is visual only. It does not write fake progression into storage.

## End Screen Notes

### Double points

In RUN, four consecutive correct answers fill the green meter. Starting with the
fifth, correct answers earn two points until the next mistake. A mistake resets
the meter but preserves earned points. PRACTICE and Rapid Fire keep one point per
correct answer. The end screen separates correct answers from bonus points.

This scoring change uses leaderboard content version `2026-10-28-combo4`.
Deploy the updated leaderboard Worker together with the frontend; mismatched
versions reject score submissions. Existing leaderboard records and personal bests
are retained and were earned with the previous scoring rules.

Combo analytics: `combo_unlocked` fires when a RUN reaches four consecutive
correct answers, including a new activation after a mistake. `run_complete`,
`end_action_click`, and `second_run_return` include `combo_reached`,
`combo_activations`, `bonus_points`, and `max_correct_streak` for RUN.
Filter GoatCounter paths by `event/combo-unlocked`, or by `combo-reached` and
`combo-not-reached` to compare completed runs and replay clicks. Numeric values
are included in event titles for diagnostics; titles are not per-run records
and cannot be summed as custom metrics. GoatCounter session deduplication also
means activation event counts are not an exact count of every reactivation.

- The main game end screen stays intentionally compact: score, verdict, progress lens, CTA, and recap when useful
- secondary end-screen signals are intentionally limited to learning/business context such as tag insight, full access best-score context, and free games left
- `best streak` is treated as an in-game momentum signal, not a core end-screen signal
- record celebration stays attached to the main score block instead of repeating again in secondary end copy

## PWA Notes

- the app registers a service worker from [main.js](./main.js)
- static assets are versioned through `WT_CONFIG.version`
- if you want users to receive fresh cached assets, bump `WT_CONFIG.version`
- offline support is strongest for the main app shell after first load

## Payment Notes

- the early-price timer is a local UX timer tied to the first paywall view on that device
- it is not a server-verified countdown and it resets if local storage is cleared
- the Stripe Payment Links must be configured manually to redirect to your hosted `success.html`
- if Stripe supports/uses a cancel return for the chosen payment flow, point it to `/?checkout=cancel` so GoatCounter receives `checkout_cancel`
- `successRedirectUrl` in [config.js](./config.js) is documentation/config context only; the live redirect is controlled in Stripe
- `checkoutCancelRedirectUrl` in [config.js](./config.js) is also documentation/config context; the live cancel return is controlled in Stripe
- with the current static stack, `success.html` is not a payment-verification layer
- a real payment lock would require a server-verified Stripe return or a signed unlock mechanism that cannot be generated locally

## Storage And Analytics

All user progress is stored locally in the browser by [storage.js](./storage.js).

This includes:

- seen questions
- active mistakes
- game counters
- full access state and stored device unlock code
- local analytics counters
- anonymous stats payload generation

There is no required account system in the core game flow.

## Notes

- the static site runs from the checked-in assets. Regenerate them after changing sources.
- Vitest covers game logic, storage, UI, scoring and challenge services. Playwright exercises browser and accessibility flows.
- run it with:

```bash
npm test
```

- optional formatting tooling is available with:

```bash
npm run format:check
```

- syntax checks can be done with commands like:

```bash
node --check config.js
node --check ui.js
node --check storage.js
```

## UI Conventions

- `wt-btn--ghost` is reserved for secondary, non-destructive actions such as `Later` or `Not now`
- destructive or high-stakes exits should stay on `wt-btn--secondary` or stronger variants

## Historical rollout notes

These notes describe earlier releases. For the current landing and learning path use the locked decisions above and the latest browser tests.

- Levels modal:
  - `Current` and `Next` can use aspirational `sheetBody` copy
  - `Path` stays factual and uses the existing `unlock` conditions
  - current Pickleball copy:
    - `COURT-READY`: `You’ve got the rules in your hands. Now make them stick.`
    - `CLUB-LEVEL`: `Clean up your mistakes and make your rule knowledge reliable.`

- Landing dashboard:
  - the KPI now shows a label above the percentage:
    - `Coverage` before the first full pass is complete
    - `Mastery` after the full set has been seen
  - the landing stats card has more left padding so the content does not crowd the accent border

- End screens:
  - stats, verdict, and note lines are aligned to the same type size on Pickleball END screens
  - `Challenge a friend` is available on all END modes, not only standard runs
  - footer branding is intentionally hidden in `PLAYING`, but more visible in END / non-playing states

- Paywall:
  - the last-free headline is visually reinforced without changing the rest of the paywall tone
  - paywall hero spacing is handled at the component level; the branding row must keep visible space above the headline
  - if the urgency/countdown row is shown, the following price block needs explicit breathing room

- Start / explanation modals:
  - the first line of the first-run framing modal is emphasized via existing typography utilities
  - no page-specific inline styling should be added for this

- Feedback / flow spacing:
  - feedback cards need real space before the `Next` / continue action row
  - this should be handled with block-to-block spacing rules, not per-screen patches

- Question sizing:
  - Pickleball statements and prompts were reduced slightly to preserve rhythm and keep answer choices higher on screen
  - keep the statement dominant, but avoid letting it push core interactions too far down on mobile
