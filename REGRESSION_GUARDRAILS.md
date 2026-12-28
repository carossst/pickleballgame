# Regression Guardrails

This file is the source of truth for UX/copy decisions that were already made in conversation and should not be silently reintroduced later.

Update it whenever a product or wording decision is locked.

Do not create a second "recent audit" document for the same purpose. Keep this file as the single anti-regression reference.

## Current decisions · 20 December 2026

This file is part of the project documentation. Keep the summary in [AGENTS.md](AGENTS.md) aligned. These current rules supersede conflicting presentation notes from older screens below.

- No emoji in either language, including shared results, club messages and fallback screens. Use accessible words, numeric summaries and SVG for visual feedback. Keep the game usable without installing or accepting notifications.
- Preserve independent lesson checkpoints and certificates. Retry mistakes as practice without overwriting an exam. Ten badges each require five distinct correct question IDs in the theme.
- A friend plays the same five questions in order. Keep the first response, prevent self-replies, and create a new link for a rematch. Never require an account. A notification failure must leave the result in My challenges.
- In Safari show an optional guide before the first outgoing challenge. Once skipped, remember it on the device and never show it again before a challenge (Carole, 22 December 2026). Keep it available in My challenges. Keep the illustrated Share, Add to Home Screen, Open as Web App and Add steps, missing-action help and actual game icon. Menu examples are inert. Maintain the accessible text and the skip action at 320 px. On installed iOS show the dismissible setup reminder. On Android Chrome installation remains optional.
- Only request permission on a deliberate tap. Show the test after activation and allow cancellation before leaving. Test after hiding the game, not immediately on tap. Keep the test independent of match history. A blocked permission must not prevent play.
- Two free RUNs, then preserve both one-time USD offers and the local 15-minute window from the first paywall view. Check expiry, restore, premium access, ticket use and saved progress across upgrades.

## Test à voix haute · 27 December 2026

- Offer a friend challenge right after a lesson.
- Keep the countdown on the offer screen, not on the home page. The 15-minute window and both prices are unchanged.
- Say a lesson is free only where a free player can really reach it.
- Show a scoreboard only for questions about the score.

## Landing

- Levels home (owner decision, 26 December 2026): one main button and a "More choices" sheet opened by the player, never automatically. Everything secondary, including the three-level road, the offer and the leaderboard (still in its own section), lives in the sheet. This replaces the rules below about their visible placement on the levels home.

- Do not render the old phase summary card on landing.
- Do not reintroduce:
  - `Phase 1/3`
  - `You've already seen...`
  - `You still have ... left in this first pass.`
- After the first completed run, landing should stay simple:
  - hero / primary action
  - current level
  - Daily Challenge
  - leaderboard section below
- Do not show `BEST SCORE / MEILLEUR SCORE` as a separate landing card.
- The three-level path leads the landing. Daily is a secondary card. Keep a single main action.
- If landing has only one insight card (`Daily` or fallback score card), it should span the full available width of that section.
- Leaderboard stays in its own lower section, not mixed into the same dashboard card cluster.
- The “New for 2027” card belongs to the levels page, never to the landing (owner decision, 23 December 2026). Its button stays secondary.
- In landing markup, leaderboard should render outside the dashboard grid/wrapper.
- Do not show the `LIVE` badge on the landing leaderboard card.
- Do not show the `VOTRE PROGRESSION / YOUR PROGRESS` intro block above the cards.
- Do not keep dead wording keys for:
  - `LIVE`
  - `VOTRE PROGRESSION / YOUR PROGRESS`
- When real leaderboard mode is on, `leaderboard.apiBaseUrl` should point to the deployed Worker, not the local preview fallback.

## Daily

- Landing Daily card label only:
  - EN: `DAILY CHALLENGE`
  - FR: `DÉFI DU JOUR`
- EN daily line should use:
  - `Reach a score of {targetScore}+`
- FR daily line should use:
  - `Visez un score de {targetScore}+`
- FR progress line should use:
  - `Score du jour : {score}/{targetScore}`
- Do not revert FR daily title to `Objectif : ...` or a bare `Score : ...`
- Keep one idea per line.
- Do not show a daily score/progress line on landing.
- Before completion, Daily should show:
  - target
  - reward
- After completion, Daily should show:
  - success verdict
  - next challenge time
- Do not show `Next challenge at ...` until the Daily is actually completed.
- When incomplete, show:
  - target
  - one short payoff line
- When completed, show:
  - completion verdict
  - next challenge time
- Do not reintroduce:
  - `Rapid Fire costs 1 ticket.`
  - long combined sentences on one line

## Levels

- Levels modal must show only the level path/list.
- Do not reintroduce the old top section:
  - `Current level`
  - `What it means`
  - `Next level`
  - `How to unlock`
- Current level should stay visually distinct in the list.
- French levels use a rank/status ladder, not soft pedagogy labels.
- Keep FR labels:
  - `BRONZE`
  - `ARGENT`
  - `OR`
  - `PLATINE`
  - `DIAMANT`
  - `LÉGENDE`
- Do not prefix FR level labels with `RANG`.

## Leaderboard

- Landing leaderboard card:
  - no `LIVE`
  - no “your time”
  - keep the reset line compact
  - no trailing period on the landing reset line
  - section label (`THIS WEEK / CETTE SEMAINE`) must render in bold
- Leaderboard modal:
  - top list first
  - if local player is outside top 10 and rank is known:
    - show `...`
    - then the local row
- Keep `Edit my nickname / Modifier mon pseudo` visible from the ranking tab.
- Leaderboard modal tabs should keep real tab semantics:
  - `tablist`
  - `tab`
  - `tabpanel`
  - `aria-selected`
- Do not use:
  - `public nickname`
  - `pseudo public`
- Use:
  - `nickname`
  - `pseudo`

## END Screen

- Keep END compact.
- END main title should stay a semantic `h1`.
- Do not reintroduce:
  - `You got X out of Y right`
  - `Bonnes réponses : X/Y`
  - `You reached {level}`
  - `Vous avez atteint {niveau}`
  - `Current score tier`
  - `Palier actuel`
  - `Today's challenge was ...`
  - `Le défi du jour demandait ...`
  - `Set your first best score next run`
- Daily on END should communicate verdict first:
  - cleared / missed

## French Tone

- FR should lean learning-first, not challenge-first.
- Keep:
  - `Mieux connaître les règles, c’est mieux jouer.`
  - `Parties courtes · Sans inscription · Progression garantie`
- Avoid reintroducing:
  - `Vous croyez connaître le pickleball ? Prouvez-le.`
  - `Défier quelqu'un`
- Share FR should stay discovery/share oriented.
- Keep FR share wording in that spirit:
  - `Partager le jeu`
  - `Copier le message`
  - `Aperçu du message`
  - `Je viens de découvrir Quiz Pickleball.`
  - share copy can use tutoiement when it reads more naturally

## English Tone

- EN can stay challenge-first.
- Keep:
  - `Think You Know Pickleball? Prove It.`
- Remove temporary/testing copy like:
  - `MAINTENANCE IN PROGRESS PLEASE COME BACK LATER`
- Keep EN tighter when possible:
  - prefer `games` over `RUNs` in marketing/paywall copy
  - avoid filler like `real pace`

## Paywall

- Keep copy tight.
- Do not reintroduce inflated/product-speak lines such as:
  - `keep today's challenge alive over time`
  - `gardez le défi du jour vivant dans le temps`
  - `real pace`
  - `vrai rythme`
- Keep strong selling points explicit:
  - 218 questions
  - unlimited RUNs
  - record your score
  - see the best scores on the leaderboard
  - Mistakes Mode

## Share Bonus

- Share bonus is:
  - `+1` extra free game
  - one time only per device
- Offer timing:
  - show on END after the last free RUN
  - keep a landing fallback when free runs are exhausted and the bonus was not claimed
- END share-bonus offer should include:
  - one short title
  - one short body
  - primary CTA to claim the share bonus
  - secondary `Not now / Plus tard`
- Landing exhausted state should prefer:
  - primary `claim-share-bonus`
  - secondary ghost `open-paywall`
- Do not silently remove the share-bonus landing fallback.
- Do not let storage hardening wipe the granted bonus on reload.
- If native share is available, do not fall back to clipboard after a canceled/failed native share attempt.
- Clipboard fallback is acceptable only when native share is unavailable.
- Keep wording explicit that the offer is one-shot:
  - EN: `Just this once.`
  - FR: `Une seule fois.`

## FR Testimonials

- Use:
  - `Christine, joueuse en club`
  - `Jean, retraité`
- Section title:
  - `Leurs retours après quelques parties`

## i18n Toggle

- Entry-page locale switch must navigate explicitly between:
  - `./index.html`
  - `./fr.html`
- Keep JS-managed click handling with:
  - persisted locale choice
  - `window.location.assign(...)`
- Keep entry-path detection compatible with local subfolders:
  - `/`
  - any path ending in `/`
  - any path ending in `/index.html`
  - any path ending in `/fr.html`
- Do not let the toggle mutation observer rerender in response to its own DOM mutations.

## Accessibility

- Locale change should be announced in a polite live region.
- When a modal is open:
  - main app content should be hidden from screen readers
  - footer should be hidden from screen readers
- Answer choice icons (SVG check and cross) should stay `aria-hidden`.
- Notification controls keep keyboard focus after every action. Update the text of the existing `role="status"` element, never replace it: a replaced live region is not announced reliably. Use `aria-disabled` while busy, since `disabled` drops focus.

## URL / Navigation

- Landing URL should stay clean:
  - no `#home`
- Non-landing in-app screens may still use:
  - `#app`
- Do not reintroduce `#home` into branding links or landing history state.

### Inclusive French · 24 December 2026

- Owner decision. Address the player as `vous` whenever possible.
- Otherwise use neutral words: `la personne au service`, `la personne qui reçoit`, `l'équipe au service`, `l'adversaire`, `votre partenaire`, `la direction du tournoi`, `tout le monde`.
- Avoid generic masculine nouns: `un joueur`, `le serveur`, `le receveur`, `le directeur`.
- No middle dot (`joueur·euse`): hard to read on small screens and with screen readers.
- Never change the answer or the meaning of a rule to get a neutral wording.

## French Audio

- Hide FR question-audio controls for now.
- Do not show `Lire la question / Relire la question` in French until the feature is reliably supported in real browsers.
- EN can keep showing audio controls with generic speech support.
- EN question-audio controls should behave like a discovery affordance:
  - show during the first completed-run window
  - stay visible if the user has ever used question audio
  - stay visible if auto-read is enabled
  - hide on later runs if the user never engaged with audio

## Curated Free Runs

- The first curated free runs must respect the configured question order exactly.
- Do not reshuffle `curatedFreeRuns.cardIdsByRun[1]` or `[2]`.
- The first two free runs are curated both by content and by order.
- Current curated order for `run 1` is:
  - `23, 156, 105, 50, 26, 143, 62, 113, 144, 48`
- Current curated order for `run 2` is:
  - `44, 155, 66, 124, 98, 109, 150, 22, 131, 3, 21, 16`

## French Wording Hygiene

- In FR product copy, prefer:
  - `partie / parties`
  - `jeton(s) Mode Rapide`
  - `classement général`
  - `e-mail`
  - `statistiques`
  - `problème`
  - `application`
- Avoid reintroducing:
  - `RUN / RUNs`
  - `ticket(s) Mode Rapide`
  - `all-time`
  - `email`
  - `stats`
  - `bug`
  - `app`
  - `synchro distante`
  - `pool de questions`
- In FR question content, avoid literal service phrasing like:
  - `avant que le service ne soit frappé`
- Prefer:
  - `avant que le service ne soit effectué`
- In FR rally wording, prefer:
  - `renvoyée / renvoyer`
- Over more literal phrasing like:
  - `frappée / frapper`
- This applies when the intended idea is “return the ball”, not “strike the ball”.

## Service Worker

- After copy/UI changes that seem “ignored” on device/PWA, bump:
  - `WT_CONFIG.version`
- If UI does not match code, suspect stale SW cache before assuming the patch failed.
