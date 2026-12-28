// ui-screen-landing.js
// Extracted from ui.js to keep LANDING rendering isolated from the core UI shell.

(() => {
  "use strict";

  function getSeoEntryContext() {
    if (typeof window === "undefined" || !window.location) return null;

    try {
      const params = new URLSearchParams(window.location.search);
      const source = String(params.get("wt-source") || "").trim().toLowerCase();
      if (source !== "seo") return null;

      const topic = String(params.get("wt-topic") || "").trim();
      const topicLabel = String(params.get("wt-topic-label") || "").trim();
      const entry = String(params.get("wt-entry") || "").trim();
      const entryLabel = String(params.get("wt-entry-label") || "").trim();
      const entryType = String(params.get("wt-entry-type") || "").trim().toLowerCase();

      if (!topic && !topicLabel && !entry && !entryLabel) return null;

      return {
        topic,
        topicLabel,
        entry,
        entryLabel,
        entryType: entryType === "theme" ? "theme" : "question"
      };
    } catch (_) {
      return null;
    }
  }

  // How many lessons were passed since the home page was last shown. The cheer
  // stays for this visit, even if the page is drawn again.
  let cheer = null;
  function newLessonsSinceLastVisit(done) {
    if (cheer && cheer.done === done) return cheer.gained;
    let before = done;
    try {
      const key = "wt-home-lessons-seen";
      const saved = window.localStorage.getItem(key);
      if (saved !== null) before = Number(saved) || 0;
      window.localStorage.setItem(key, String(done));
    } catch (_) { /* silent */ }
    cheer = { done, gained: Math.max(0, done - before) };
    return cheer.gained;
  }

  function renderLandingStatsCard(opts, escapeHtml) {
    const badgeHtml = String(opts?.badgeHtml || "");
    const label = String(opts?.label || "").trim();
    const title = String(opts?.title || "").trim();
    const sub = String(opts?.sub || "").trim();
    const pct = Math.max(0, Math.min(100, Number(opts?.pct || 0)));
    const progressClass = String(opts?.progressClass || "").trim();
    const cardClass = String(opts?.cardClass || "").trim();
    const showProgress = (opts?.showProgress === true) || (opts?.showProgress !== false && pct > 0);
    const ctaAction = String(opts?.ctaAction || "").trim();
    const ctaLabel = String(opts?.ctaLabel || "").trim();
    const cardAction = String(opts?.cardAction || "").trim();
    const cardActionAria = String(opts?.cardActionAria || "").trim();
    const cardAttrs = String(opts?.cardAttrs || "").trim();
    const interactiveClass = cardAction ? " wt-landing-stat--clickable" : "";
    const interactiveAttrs = cardAction
      ? ` data-action="${escapeHtml(cardAction)}" role="button" tabindex="0"${cardActionAria ? ` aria-label="${escapeHtml(cardActionAria)}"` : ""}`
      : "";

    if (!label && !title && !sub) return "";

    const subHtml = sub
      ? escapeHtml(sub).replace(/\n/g, "<br>")
      : "";

    return `
      <section class="wt-box wt-box--tinted wt-landing-stat${interactiveClass}${cardClass ? ` ${cardClass}` : ``}" aria-label="${escapeHtml(label || title || sub)}"${interactiveAttrs}${cardAttrs ? ` ${cardAttrs}` : ``}>
        <div class="wt-landing-stat__header">
          ${badgeHtml || ``}
          ${label ? `<span class="wt-landing-stat__label">${escapeHtml(label)}</span>` : ``}
        </div>
        ${(title && title.toLowerCase() !== label.toLowerCase()) ? `<p class="wt-landing-stat__title">${escapeHtml(title)}</p>` : ``}
        ${subHtml ? `<p class="wt-landing-stat__sub">${subHtml}</p>` : ``}
        ${showProgress ? `
          <div class="wt-progress${progressClass}" role="img" aria-label="${escapeHtml(`${pct}%`)}">
            <span class="wt-progress__fill" style="width:${pct}%"></span>
          </div>
        ` : ``}
        ${(ctaAction && ctaLabel) ? `
          <div class="wt-landing-stat__actions">
            <button type="button" class="wt-btn wt-btn--secondary" data-action="${escapeHtml(ctaAction)}">
              ${escapeHtml(ctaLabel)}
            </button>
          </div>
        ` : ``}
      </section>
    `;
  }

  function render(ui, helpers) {
    const {
      escapeHtml,
      fillTemplate,
      clampInt,
      isPremiumNow,
      getRunTierInfo,
      getDailyChallengeModel,
      getAppLevelModel,
      getLandingStatsPreviewState,
      getRuleKnowledgePhaseContext,
      renderBrandingRow,
      renderTextWithStrong,
      renderIcon,
      hasSolvedSecretChestHint,
      mmss,
      renderLeaderboardLandingCard
    } = helpers || {};

    if (
      typeof escapeHtml !== "function" ||
      typeof fillTemplate !== "function" ||
      typeof clampInt !== "function" ||
      typeof isPremiumNow !== "function" ||
      typeof getRunTierInfo !== "function" ||
      typeof getDailyChallengeModel !== "function" ||
      typeof getAppLevelModel !== "function" ||
      typeof getLandingStatsPreviewState !== "function" ||
      typeof getRuleKnowledgePhaseContext !== "function" ||
      typeof renderBrandingRow !== "function" ||
      typeof renderTextWithStrong !== "function" ||
      typeof renderIcon !== "function" ||
      typeof hasSolvedSecretChestHint !== "function" ||
      typeof mmss !== "function" ||
      typeof renderLeaderboardLandingCard !== "function"
    ) {
      throw new Error("WT_UI_Landing helpers missing");
    }

    // Re-read the active wording at render time. This prevents a stale UI
    // reference from leaking the previous locale into a newly rendered card.
    const activeWording = (typeof window !== "undefined" && window.WT_WORDING && typeof window.WT_WORDING === "object")
      ? window.WT_WORDING
      : (ui.wording || {});
    if (ui.wording !== activeWording) ui.wording = activeWording;
    const w = activeWording;
    const landing = w.landing || {};
    const pathEnabled = !!(
      ui.config &&
      ui.config.learningPath &&
      ui.config.learningPath.enabled === true &&
      typeof window !== "undefined" &&
      window.WT_UI_Path
    );
    // Once the learning path is started, the landing offers to continue it.
    let pathStarted = false;
    if (pathEnabled && window.WT_PathLogic && ui.storage && typeof ui.storage.getLearningPath === "function") {
      try {
        pathStarted = window.WT_PathLogic.hasStarted(ui.storage.getLearningPath());
      } catch (_) {
        pathStarted = false;
      }
    }
    const pathLabel = pathStarted && landing.pathContinueCta ? landing.pathContinueCta : landing.pathCta;
    const cfg = ui.config || {};
    const poolSize = clampInt(cfg?.game?.poolSize, 1, 9999);
    const maxChances = clampInt(cfg?.game?.maxChances, 1, 99);
    const subtitleRaw = fillTemplate(String(landing.subtitle || "").trim(), { poolSize, maxChances });

    const subtitleNormalized = subtitleRaw.includes("\n")
      ? subtitleRaw
      : subtitleRaw
        .replace(/\?\s+/g, "?\n")
        .replace(/\. +/g, ".\n");

    const subtitleHtml = subtitleNormalized
      .split(/\r?\n/)
      .map((s) => String(s || "").trim())
      .filter(Boolean)
      .map((s) => escapeHtml(s))
      .join("<br>");

    const premium = isPremiumNow(ui.storage);
    const isPostPaywallVariant = !premium && (ui._nav && ui._nav.landingVariant === "POST_PAYWALL");
    if (isPostPaywallVariant && ui._nav) ui._nav.landingVariant = null;
    const shareBonusCfg = cfg?.shareBonus || {};
    const shareBonusEnabled = shareBonusCfg.enabled === true;
    const shareBonusPremiumOnly = shareBonusCfg.premiumOnly === true;
    const shareBonusW = w.shareBonus || {};
    let shareBonusGranted = false;
    if (ui.storage && typeof ui.storage.hasShareBonusGranted === "function") {
      try { shareBonusGranted = ui.storage.hasShareBonusGranted() === true; } catch (_) { shareBonusGranted = false; }
    }
    const shareBonusSuppressed = !!(
      ui._runtime?.shareBonusDismissed ||
      ui._runtime?.shareBonusModalPending ||
      ui._runtime?.shareBonusModalShown
    );

    const tagline = String(landing.tagline || "").trim();
    const proofLine = String(landing.proofLine || "").trim();
    const seoBridgeTitleQuestionTpl = String(landing.seoBridgeTitleQuestionTemplate || "").trim();
    const seoBridgeTitleThemeTpl = String(landing.seoBridgeTitleThemeTemplate || "").trim();
    const seoBridgeBodyQuestion = String(landing.seoBridgeBodyQuestion || "").trim();
    const seoBridgeBodyTheme = String(landing.seoBridgeBodyTheme || "").trim();
    const seoBridgeTrust = String(landing.seoBridgeTrust || "").trim();
    const postTitle = String(landing.postPaywallTitle || "").trim();
    const postBody = String(landing.postPaywallBody || "").trim();
    const postCta = String(landing.postPaywallCta || "").trim();

    let rn = null;
    let rc = null;

    if (ui.storage && typeof ui.storage.getRunNumber === "function") {
      try {
        const v = Number(ui.storage.getRunNumber());
        rn = Number.isFinite(v) ? v : null;
      } catch (_) { rn = null; }
    }

    if (ui.storage && typeof ui.storage.getCounters === "function") {
      try {
        const c = ui.storage.getCounters() || {};
        const v = Number(c.runCompletes);
        rc = Number.isFinite(v) ? v : null;
      } catch (_) { rc = null; }
    }
    const a = (rn == null) ? null : Math.max(0, Math.floor(rn));
    const b = (rc == null) ? null : Math.max(0, Math.floor(rc));

    let rs = null;
    if (ui.storage && typeof ui.storage.getRunsUsed === "function") {
      try {
        const v = Number(ui.storage.getRunsUsed());
        rs = Number.isFinite(v) ? v : null;
      } catch (_) { rs = null; }
    }

    if (rs == null && ui.storage && typeof ui.storage.getCounters === "function") {
      try {
        const c = ui.storage.getCounters() || {};
        const v = Number(c.runStarts);
        rs = Number.isFinite(v) ? v : null;
      } catch (_) { rs = null; }
    }

    const c = (rs == null) ? null : Math.max(0, Math.floor(rs));
    const runCompletes =
      (a == null && b == null) ? 0 :
        (a == null) ? b :
          (b == null) ? a :
            Math.max(a, b);
    const runPlays = Math.max(runCompletes, (c == null ? 0 : c));

    let runsBalance = null;
    if (!premium && ui.storage && typeof ui.storage.getRunsBalance === "function") {
      try { runsBalance = Number(ui.storage.getRunsBalance()); } catch (_) { runsBalance = null; }
    }
    const runsExhausted = (!premium && Number.isFinite(runsBalance) && runsBalance <= 0);

    let postBlock = "";
    let postCompletionHtml = "";
    try {
      const exhausted =
        !!(ui.storage && typeof ui.storage.hasSeenAllWordTraps === "function" && ui.storage.hasSeenAllWordTraps() === true);

      const pcCfg = cfg?.postCompletion || {};
      const pcW = w?.postCompletion || {};
      const wlCfg = cfg?.waitlist || {};
      const wlW = w?.waitlist || {};
      const haW = w?.houseAd || {};

      const waitlistThresholdEligible =
        !!(wlCfg.enabled === true && ui.storage && typeof ui.storage.shouldShowWaitlistNow === "function" && ui.storage.shouldShowWaitlistNow({ inRun: false }) === true);
      const waitlistExhaustedEligible =
        !!(runsExhausted && wlCfg.enabled === true && ui.storage && typeof ui.storage.shouldShowWaitlistOnPaywall === "function" && ui.storage.shouldShowWaitlistOnPaywall() === true);
      const waitlistEligible = waitlistThresholdEligible || waitlistExhaustedEligible;
      const houseAdEligible =
        !!(pcCfg?.houseAdEnabled === true && ui.storage && typeof ui.storage.shouldShowHouseAdNow === "function" && ui.storage.shouldShowHouseAdNow({ inRun: false }) === true);

      if (waitlistEligible || houseAdEligible) {
        const pcPoolSize = clampInt(cfg?.game?.poolSize, 1, 9999);

        const title = exhausted && pcCfg?.enabled === true
          ? fillTemplate(String(pcW.title || "").trim(), { poolSize: pcPoolSize })
          : String(wlW.title || "").trim();

        const body1 = exhausted && pcCfg?.enabled === true
          ? fillTemplate(String(pcW.body || "").trim(), { poolSize: pcPoolSize })
          : String(wlW.bodyLine1 || "").trim();

        const body2 = exhausted
          ? String(pcW.waitlistBody1 || wlW.bodyLine1 || "").trim()
          : String(wlW.bodyLine2 || "").trim();

        const body3 = exhausted
          ? String(pcW.waitlistBody2 || wlW.bodyLine2 || "").trim()
          : "";

        const waitlistCta = exhausted
          ? String(pcW.waitlistCta || wlW.ctaLabel || "").trim()
          : String(wlW.ctaLabel || "").trim();

        const waitlistDisclaimer = exhausted
          ? String(pcW.waitlistDisclaimer || wlW.disclaimer || "").trim()
          : String(wlW.disclaimer || "").trim();

        const houseAdCta = String(pcW.houseAdCta || haW.ctaPrimary || "").trim();

        const nlW = w?.newsletter || {};
        const nlLang = String(document.documentElement.lang || "").slice(0, 2) === "fr" ? "fr" : "en";
        const nlOn = !!(window.WT_Newsletter && (nlW.link || nlW.landingCta) && window.WT_Newsletter.shouldOffer(cfg, nlLang));
        if (waitlistEligible && !houseAdEligible && nlOn) {
          // One discreet link replaces the repeated waitlist texts (the daily card above stays the focus).
          postCompletionHtml = `
          <p class="wt-paywall-linkline wt-landing-newsletter-link"><button type="button" class="wt-text-action" data-action="open-newsletter">${escapeHtml(String(nlW.link || nlW.landingCta))}</button></p>`;
        } else
        postCompletionHtml = `
          <div class="wt-divider"></div>
          ${title && !(waitlistEligible && title === waitlistCta) ? `<strong class="wt-meta">${escapeHtml(title)}</strong>` : ``}
          <div class="wt-stack wt-stack--xs wt-postcompletion-copy">
            ${body1 ? `<p class="wt-muted">${escapeHtml(body1)}</p>` : ``}
            ${waitlistEligible && body2 ? `<p class="wt-muted">${escapeHtml(body2)}</p>` : ``}
            ${waitlistEligible && body3 ? `<p class="wt-muted">${escapeHtml(body3)}</p>` : ``}
          </div>

          <div class="wt-actions wt-postcompletion-actions">
            ${waitlistEligible && waitlistCta ? `
              <button class="wt-btn ${houseAdEligible ? `wt-btn--secondary` : `wt-btn--primary`}" data-action="open-waitlist">${escapeHtml(waitlistCta)}</button>
            ` : ``}

            ${houseAdEligible && houseAdCta ? `
              <button class="wt-btn ${waitlistEligible ? `wt-btn--ghost` : `wt-btn--primary`}" data-action="open-house-ad">${escapeHtml(houseAdCta)}</button>
            ` : ``}
          </div>

          ${waitlistEligible && waitlistDisclaimer && waitlistDisclaimer !== body1 ? `<p class="wt-muted wt-postcompletion-disclaimer">${escapeHtml(waitlistDisclaimer)}</p>` : ``}
        `;
      }
    } catch (_) { postCompletionHtml = ""; }

    const levelModel = getAppLevelModel(ui.storage, cfg, w);
    const levelDetailsAria = String(levelModel.levelsW?.openDetailsAria || "").trim();
    const levelCurrentLabel = String(levelModel.levelsW?.currentLabel || "").trim();
    const levelCurrentValue = String(
      (levelModel.state.currentLevel > 0 && levelModel.current && levelModel.current.label)
        ? levelModel.current.label
        : (levelModel.levelsW?.noLevelTitle || "")
    ).trim();
    const levelBadgeLabel = String(
      (levelCurrentLabel && levelCurrentValue)
        ? `${levelCurrentLabel}: ${levelCurrentValue}`
        : levelCurrentValue
    ).trim();
    const landingLevelBadgeHtml = levelBadgeLabel
      ? `
          <div class="wt-landing-stat__badge">
            <button type="button" class="wt-badge" data-action="open-level-progress" aria-label="${escapeHtml(levelDetailsAria)}">
              ${escapeHtml(levelBadgeLabel)}
            </button>
          </div>
        `
      : "";
    const levelProgressQuickHtml = (landingLevelBadgeHtml && Number.isFinite(runCompletes) && runCompletes >= 1)
      ? `<div class="wt-landing-level-quick">${landingLevelBadgeHtml}</div>`
      : "";

    let welcomeBackHtml = "";
    let personalBestCardHtml = "";
    let dailyChallengeCardHtml = "";
    const windowMs = Number(cfg?.secretBonus?.tapWindowMs);
    const landingAfterRunsRaw = Number(cfg?.secretBonus?.gates?.landingAfterRuns);
    const landingAfterRuns = (Number.isFinite(landingAfterRunsRaw) && landingAfterRunsRaw >= 0)
      ? Math.floor(landingAfterRunsRaw)
      : null;

    // Landing cleanup:
    // the old phase / "first pass" summary was informative but too dashboard-like
    // and competed with the level card + Daily. Keep the level badge only.

    let bestScoreFP = 0;
    try {
      bestScoreFP = (ui.storage && typeof ui.storage.getPersonalBest === "function")
        ? clampInt(ui.storage.getPersonalBest()?.bestScoreFP, 0, 99999)
        : 0;
      const tierInfo = getRunTierInfo(cfg, w, bestScoreFP);

      const bestBadge = String(landing.personalBestBadge || "").trim();
      const bestTitleTpl = String(landing.personalBestTitleTemplate || "").trim();
      const bestSubTpl = String(landing.personalBestSubTemplate || "").trim();
      const bestTopTpl = String(landing.personalBestTopTierTemplate || "").trim();
      const bestFirstTitle = String(landing.personalBestFirstTitle || "").trim();
      const bestFirstSubTpl = String(landing.personalBestFirstSubTemplate || "").trim();
      const bestCardActionAria = String(landing.ctaPlayAfterFirstRun || landing.ctaPlay || "").trim();

      const bestTitle = (bestScoreFP > 0 && bestTitleTpl)
        ? fillTemplate(bestTitleTpl, { tier: tierInfo.currentLabel || "", best: String(bestScoreFP) })
        : bestFirstTitle;

      const bestSub = (bestScoreFP > 0)
        ? (
          tierInfo.nextTarget != null
            ? fillTemplate(bestSubTpl, {
              best: String(bestScoreFP),
              nextTarget: String(tierInfo.nextTarget),
              nextTier: tierInfo.nextLabel || ""
            })
            : fillTemplate(bestTopTpl, { best: String(bestScoreFP) })
        )
        : fillTemplate(bestFirstSubTpl, { nextTarget: String(tierInfo.nextTarget || 3) });

      const shouldShowPersonalBest = Number.isFinite(runCompletes) && runCompletes >= 1;

      if (shouldShowPersonalBest && (bestBadge || bestTitle || bestSub)) {
        let bestCardAction = "";
        let bestCardAria = "";

        if (bestScoreFP <= 0) {
          let runsBalance = NaN;
          if (!premium && ui.storage && typeof ui.storage.getRunsBalance === "function") {
            try { runsBalance = Number(ui.storage.getRunsBalance()); } catch (_) { runsBalance = NaN; }
          }
          const runsExhausted = !premium && Number.isFinite(runsBalance) && runsBalance <= 0;
          bestCardAction = runsExhausted ? "open-paywall" : "start-run";
          bestCardAria = runsExhausted
            ? String(landing.postPaywallCta || bestCardActionAria || "").trim()
            : bestCardActionAria;
        }

        personalBestCardHtml = renderLandingStatsCard({
          label: bestBadge,
          title: bestTitle,
          sub: bestSub,
          pct: (bestScoreFP > 0) ? tierInfo.progressPct : 0,
          progressClass: "",
          cardAction: bestCardAction,
          cardActionAria: bestCardAria
        }, escapeHtml);
      }
    } catch (_) { /* silent */ }

    try {
      // Product choice:
      // show the Daily Challenge as soon as the player has completed one RUN.
      // The first visit remains focused on the core loop; after that, the daily
      // loop is visible immediately instead of waiting for a later visit.
      if (Number.isFinite(runCompletes) && runCompletes >= 1) {
        const fallbackBestScoreFP = (ui.storage && typeof ui.storage.getPersonalBest === "function")
          ? clampInt(ui.storage.getPersonalBest()?.bestScoreFP, 0, 99999)
          : 0;
        const dailyBestScoreFP = clampInt(bestScoreFP || fallbackBestScoreFP, 0, 99999);
        const dailyModel = getDailyChallengeModel(cfg, w, dailyBestScoreFP, ui.storage);
        const dailyBadge = String(landing.dailyChallengeBadge || "").trim();
        const dailyTitleTpl = String(landing.dailyChallengeTitleTemplate || "").trim();
        const dailyCompletedTpl = String(landing.dailyChallengeCompletedTemplate || "").trim();
        const dailyRewardTpl = String(landing.dailyChallengeRewardTemplate || "").trim();
        const dailyRewardCappedTpl = String(landing.dailyChallengeRewardCappedTemplate || "").trim();
        const dailyRewardPendingTpl = String(landing.dailyChallengeRewardPendingTemplate || "").trim();
        const dailyCta = String(landing.dailyChallengeCta || "").trim();
        const dailyLockedCta = String(landing.dailyChallengeLockedCta || landing.postPaywallCta || "").trim();
        const dailyGoalLine = dailyTitleTpl
          ? fillTemplate(dailyTitleTpl, {
            targetScore: String(dailyModel.targetScore)
          })
          : "";

        let dailySub = "";
        const dailyLines = [];
        const rewardLine = (!dailyModel.completedToday && !dailyModel.rewardPendingReplay)
          ? (
            (dailyModel.ticketAtCap && dailyRewardCappedTpl)
              ? fillTemplate(dailyRewardCappedTpl, { cap: String(dailyModel.ticketCap || 0) })
              : (dailyRewardTpl
                ? fillTemplate(dailyRewardTpl, { tickets: String(dailyModel.ticketBalance || 0), cost: String(dailyModel.ticketCost || 1) })
                : "")
          )
          : "";

        if (dailyGoalLine) dailyLines.push(dailyGoalLine);

        if (dailyModel.rewardPendingReplay && dailyRewardPendingTpl) {
          dailyLines.push(fillTemplate(dailyRewardPendingTpl, {
            targetScore: String(dailyModel.targetScore),
            best: String(dailyBestScoreFP || 0),
            time: String(dailyModel.resetCountdown || ""),
            resetTime: String(dailyModel.resetTime || dailyModel.resetCountdown || "")
          }));
        } else if (dailyModel.completedToday && dailyCompletedTpl) {
          dailyLines.push(fillTemplate(dailyCompletedTpl, {
            best: String(dailyBestScoreFP || 0),
            time: String(dailyModel.resetCountdown || ""),
            resetTime: String(dailyModel.resetTime || dailyModel.resetCountdown || "")
          }));
        }

        if (rewardLine) dailyLines.push(rewardLine);
        dailySub = dailyLines.map((line) => String(line || "").trim()).filter(Boolean).join("\n");

        const dailyCanStart = !dailyModel.completedToday && dailyModel.challengePlayable;
        const dailyAction = dailyCanStart ? "start-daily-challenge" : (!dailyModel.completedToday ? "open-paywall" : "");
        const dailyActionLabel = dailyCanStart ? dailyCta : (!dailyModel.completedToday ? dailyLockedCta : "");

        if (dailyBadge || dailySub) {
          dailyChallengeCardHtml = renderLandingStatsCard({
            label: dailyBadge,
            title: "",
            sub: dailySub,
            pct: dailyModel.progressPct,
            showProgress: dailyModel.completedToday && !dailyModel.rewardPendingReplay,
            cardClass: (dailyModel.completedToday && !dailyModel.rewardPendingReplay)
              ? " wt-landing-stat--daily wt-landing-stat--daily-complete"
              : " wt-landing-stat--daily",
            progressClass: (dailyModel.completedToday && !dailyModel.rewardPendingReplay) ? " wt-progress--mastery" : "",
            cardAttrs: `data-wt-daily-challenge-card="1"`,
            // One button only: the card itself is not clickable (no nested interactive element).
            ctaAction: dailyAction,
            ctaLabel: dailyActionLabel
          }, escapeHtml);
        }
      }
    } catch (_) { /* silent */ }

    const playLabelFirst = String(landing.ctaPlay || "").trim();
    const playLabelAfterFirstRun = String(landing.ctaPlayAfterFirstRun || "").trim();
    const seoContext = getSeoEntryContext();
    const playLabelBase =
      (Number.isFinite(runPlays) && runPlays >= 1)
        ? playLabelAfterFirstRun
        : playLabelFirst;
    const playLabel = seoContext
      ? String(landing.seoBridgeCta || "").trim() || playLabelBase
      : playLabelBase;
    // Keep one clear entry point in the hero. Daily Challenge remains a
    // progress goal below, so it does not compete with the first-play CTA.
    const primaryPlayAction = "start-run";
    const primaryPlayLabel = playLabel;

    let seoBridgeHtml = "";
    if (seoContext) {
      const label = seoContext.entryLabel || seoContext.topicLabel || "";
      const titleTpl =
        seoContext.entryType === "theme"
          ? seoBridgeTitleThemeTpl
          : seoBridgeTitleQuestionTpl;
      const title = titleTpl ? fillTemplate(titleTpl, { label }) : "";
      const body =
        seoContext.entryType === "theme"
          ? seoBridgeBodyTheme
          : seoBridgeBodyQuestion;

      if (title || body || seoBridgeTrust) {
        seoBridgeHtml = `
          <div class="wt-box wt-box--tinted wt-landing-seo-bridge">
            ${title ? `<div class="wt-meta wt-meta--strong">${escapeHtml(title)}</div>` : ``}
            ${body ? `<p class="wt-muted">${escapeHtml(body)}</p>` : ``}
            ${seoBridgeTrust ? `<p class="wt-sub wt-muted">${escapeHtml(seoBridgeTrust)}</p>` : ``}
          </div>
        `;
      }
    }

    const meetsRunGate = (landingAfterRuns == null)
      ? false
      : (Number.isFinite(runPlays) && runPlays >= landingAfterRuns);
    const canShowChest =
      cfg?.secretBonus?.enabled === true &&
      Number.isFinite(windowMs) && windowMs > 0 &&
      meetsRunGate;

    let sbFreeRunsUsedLanding = 0;
    if (ui.storage && typeof ui.storage.getSecretBonusFreeRunsUsed === "function") {
      try { sbFreeRunsUsedLanding = Number(ui.storage.getSecretBonusFreeRunsUsed()); } catch (_) { sbFreeRunsUsedLanding = 0; }
    }

    const chestHintTextLanding = (canShowChest && sbFreeRunsUsedLanding === 0)
      ? String(ui.wording?.secretBonus?.chestHint || "").trim()
      : "";

    const chestAria = String(ui.wording?.secretBonus?.chestAria || "").trim();
    // Says what the token counter is for, once the counter shows.
    const chestLabel = String(ui.wording?.secretBonus?.chestLabel || "").trim();
    const ticketBadgeAriaTpl = String(ui.wording?.secretBonus?.ticketBadgeAriaTemplate || "").trim();
    const chestTeaseClass = (!hasSolvedSecretChestHint(ui.storage)) ? " wt-btn-icon--tease" : "";
    let ticketBalance = 0;
    let ticketCap = 0;
    try {
      if (ui.storage && typeof ui.storage.getRapidFireTicketBalance === "function") {
        ticketBalance = clampInt(ui.storage.getRapidFireTicketBalance(), 0, 999);
      }
      if (ui.storage && typeof ui.storage.getRapidFireTicketCap === "function") {
        ticketCap = clampInt(ui.storage.getRapidFireTicketCap(), 0, 999);
      }
    } catch (_) {
      ticketBalance = 0;
      ticketCap = 0;
    }
    const showTicketBadge = !!(canShowChest && (ticketBalance > 0 || runCompletes >= 1));
    const ticketBadgeText = `${ticketBalance}/${Math.max(1, ticketCap || 3)}`;
    const chestTitle = showTicketBadge && ticketBadgeAriaTpl
      ? fillTemplate(ticketBadgeAriaTpl, {
        tickets: String(ticketBalance),
        cap: String(Math.max(1, ticketCap || 3))
      })
      : chestAria;

    let landingUrgencyHtml = "";
    try {
      const pay = w.paywall || {};
      let ep = null;
      if (ui.storage && typeof ui.storage.getEarlyPriceState === "function") {
        try { ep = ui.storage.getEarlyPriceState() || null; } catch (_) { ep = null; }
      }

      const isEarly = !!(ep && String(ep.phase || "").toUpperCase() === "EARLY" && Number(ep.remainingMs || 0) > 0);
      const remainingMs = isEarly ? Number(ep?.remainingMs || 0) : 0;
      const timer = (isEarly && Number.isFinite(remainingMs)) ? mmss(remainingMs) : "";

      const urgencyCfg = (cfg?.ui?.paywallUrgency && typeof cfg.ui.paywallUrgency === "object") ? cfg.ui.paywallUrgency : null;
      const urgencyEnabled = (urgencyCfg && urgencyCfg.enabled === true);
      const pulseBelowMs = urgencyCfg ? Number(urgencyCfg.pulseBelowMs) : NaN;
      const urgencyPulse =
        urgencyEnabled &&
        isEarly &&
        Number.isFinite(pulseBelowMs) &&
        pulseBelowMs > 0 &&
        Number.isFinite(remainingMs) &&
        remainingMs > 0 &&
        remainingMs <= pulseBelowMs;

      const label = String(pay.timerLabel || "").trim();

      if (!premium && !isPostPaywallVariant && isEarly && urgencyEnabled && label) {
        const cls = `wt-box wt-box--tinted`;
        landingUrgencyHtml = `
        <div class="${cls}" role="status" aria-live="polite">
        <div class="wt-meta">${escapeHtml(label)}</div>
          <div class="wt-h2 wt-paywall-timer${urgencyPulse ? ' wt-pulse' : ''}">${escapeHtml(timer)}</div>
        </div>
      `;
      }
    } catch (_) { landingUrgencyHtml = ""; }

    postBlock = (() => {
      if (!isPostPaywallVariant) return ``;

      let sbUsedPost = 0;
      if (ui.storage && typeof ui.storage.getSecretBonusFreeRunsUsed === "function") {
        try { sbUsedPost = Number(ui.storage.getSecretBonusFreeRunsUsed()); } catch (_) { sbUsedPost = 0; }
      }

      const postSbTitle = String(landing.postPaywallSbTitle || "").trim();
      const postSbBody = String(landing.postPaywallSbBody || "").trim();

      if (canShowChest && sbUsedPost === 0 && (postSbTitle || postSbBody)) {
        return `
          <div class="wt-divider"></div>
          ${postSbTitle ? `<strong class="wt-meta">${escapeHtml(postSbTitle)}</strong>` : ``}
          ${postSbBody ? `<p class="wt-muted wt-postpaywall-body">${escapeHtml(postSbBody)}</p>` : ``}
        `;
      }

      if (postTitle || postBody || postCta) {
        return `
          <div class="wt-divider"></div>
          ${postTitle ? `<strong class="wt-meta">${escapeHtml(postTitle)}</strong>` : ``}
          ${postBody ? `<p class="wt-muted wt-postpaywall-body">${escapeHtml(postBody)}</p>` : ``}
          ${postCta ? `
            <div class="wt-actions wt-actions--postpaywall">
              <button class="wt-btn wt-btn--secondary" data-action="open-paywall">
                ${escapeHtml(postCta)}
              </button>
            </div>
          ` : ``}
        `;
      }

      return ``;
    })();

    const landingHeaderRowHtml = `
  <div class="wt-landing-hero">
     <div class="wt-landing-header">
      <div class="wt-landing-header__brand">
        ${renderBrandingRow(cfg, true)}
      </div>
     <div class="wt-landing-top-right">
        <div class="wt-locale-toggle-slot" data-wt-locale-toggle-slot></div>
        ${chestHintTextLanding ? `<div class="wt-chest-hint-inline">${escapeHtml(chestHintTextLanding)}</div>` : ``}
        ${canShowChest ? `
          <button
            type="button"
            data-wt-secret="chest"
            class="wt-btn-icon${showTicketBadge ? " wt-btn-icon--has-counter" : ""}${chestTeaseClass}"
            aria-label="${escapeHtml(chestAria)}"
            title="${escapeHtml(chestTitle)}"
          >${renderIcon("zap")}${showTicketBadge ? `<span class="wt-btn-icon__counter" aria-hidden="true">${escapeHtml(ticketBadgeText)}</span>` : ``}${showTicketBadge && chestLabel ? `<span class="wt-btn-icon__label" aria-hidden="true">${escapeHtml(chestLabel)}</span>` : ``}</button>
        ` : ``}
      </div>
    </div>
  </div>
`;

    const leaderboardLandingHtml = renderLeaderboardLandingCard(ui);
    // Landing KISS: Daily Challenge owns the score target once available.
    // Personal best remains a fallback only, so users do not see two competing score goals.
    const primaryInsightHtml = dailyChallengeCardHtml || personalBestCardHtml;
    const secondaryInsightHtml = "";
    const dashboardGridClass = secondaryInsightHtml
      ? ""
      : " wt-landing-dashboard__grid--single";
    const hasDashboard = Boolean(
      welcomeBackHtml ||
      primaryInsightHtml ||
      secondaryInsightHtml ||
      levelProgressQuickHtml
    );
    const hasLeaderboardSection = Boolean(leaderboardLandingHtml);

    // ============================================
    // Levels home: the learning path is the offer, so it leads the page.
    // One main button (the next step of the path), the 3 levels, then a few
    // quiet links. Visitors from an SEO page keep the quiz landing below.
    // ============================================
    const pathHome = (pathEnabled && !seoContext && !isPostPaywallVariant && typeof window.WT_UI_Path.homeModel === "function")
      ? (() => {
        try { return window.WT_UI_Path.homeModel(ui, helpers); } catch (_) { return null; }
      })()
      : null;

    if (pathHome) {
      // Before the questions load, show the first step, greyed out.
      const contentReady = Number(ui._runtime?.contentTotal) > 0;
      const next = contentReady
        ? (pathHome.next || { kind: "done" })
        : { kind: "lesson", level: "beginner", levelName: (pathHome.levels[0] && pathHome.levels[0].name) || "" };
      let mainAction = "path-continue";
      let mainLabel = "";
      let mainExtra = "";
      let nextLine = "";
      if (next.kind === "lesson") {
        const resume = pathHome.started && contentReady;
        mainLabel = fillTemplate(String((resume ? landing.homeContinueTemplate : landing.homeStartTemplate) || ""), { level: next.levelName });
        if (resume && next.title) nextLine = fillTemplate(String(landing.homeNextLessonTemplate || ""), { lesson: next.title });
      } else if (next.kind === "exam") {
        mainAction = "path-start-exam";
        mainExtra = ` data-path-level="${escapeHtml(next.level)}"`;
        mainLabel = fillTemplate(String(landing.homeExamTemplate || ""), { level: next.levelName });
      } else if (next.kind === "paid") {
        mainAction = "open-paywall";
        mainLabel = fillTemplate(String(landing.homePaidTemplate || ""), { level: next.levelName });
      } else {
        mainAction = runsExhausted ? "open-paywall" : "start-run";
        mainLabel = runsExhausted ? String(landing.postPaywallCta || "") : String(landing.homeDoneCta || "");
      }

      const roadHtml = pathHome.levels.map((lv) => {
        let status = "";
        let cls = "";
        let mark = String(lv.index + 1);
        if (lv.passed) {
          cls = " is-passed";
          status = lv.examCorrect != null
            ? fillTemplate(String(landing.roadPassedTemplate || ""), { correct: lv.examCorrect, total: lv.examTotal })
            : String(landing.roadPassed || "");
        } else if (lv.access === "locked") {
          cls = " is-locked";
          if (!lv.free && !pathHome.premium) {
            const freeLessons = Number(cfg?.learningPath?.freeLessonsPerLevel ?? cfg?.freeLessonsPerLevel ?? 0);
            // Only a free level's exam can be passed without paying, so only
            // the level right after it really has a free lesson to offer.
            const before = pathHome.levels[lv.index - 1];
            status = freeLessons > 0 && before && before.free && landing.roadFirstLessonFreeLocked
              ? fillTemplate(String(landing.roadFirstLessonFreeLocked), { level: before.name })
              : String(landing.roadFullAccess || "");
          } else {
            const prev = pathHome.levels[lv.index - 1];
            status = fillTemplate(String(landing.roadLockedTemplate || ""), { level: prev ? prev.name : "" });
          }
        } else {
          cls = lv.current ? " is-current" : "";
          const lessons = lv.total > 0
            ? fillTemplate(String(landing.roadLessonsTemplate || ""), { done: lv.done, total: lv.total })
            : "";
          if (lv.access === "full-access") {
            status = lv.done > 0 ? `${String(landing.roadFullAccess || "")} · ${lessons}` : String(landing.roadFirstLessonFree || "");
          } else if (lv.free && !pathHome.premium) {
            status = lessons ? `${String(landing.roadFree || "")} · ${lessons}` : String(landing.roadFree || "");
          } else {
            status = lessons;
          }
        }
        return `
          <li class="wt-road__item${cls}">
            <button type="button" class="wt-road__step" data-action="path-open" data-path-level="${escapeHtml(lv.key)}">
              <span class="wt-road__mark" aria-hidden="true">${lv.passed ? window.WT_ICONS.renderIcon("check") : escapeHtml(mark)}</span>
              <span class="wt-road__name">${escapeHtml(lv.name)}</span>
              <span class="wt-road__status">${escapeHtml(status)}</span>
            </button>
          </li>
        `;
      }).join("");

      let quick = "";
      const links = [];
      if (!runsExhausted && mainAction !== "start-run") {
        quick = `<button type="button" class="wt-btn wt-btn--secondary wt-quick" data-action="start-run"${contentReady ? "" : " disabled"}>${escapeHtml(String(landing.quickGameCta || ""))}</button>`;
      }
      // Daily card: the question of the day, the series and a calendar reminder.
      let dailyCardHtml = "";
      if (b >= 1 && landing.dailyCardTitle) {
        let habit = { streak: 0, doneToday: false };
        try {
          const now = new Date();
          const dayKey = [now.getUTCFullYear(), String(now.getUTCMonth() + 1).padStart(2, "0"), String(now.getUTCDate()).padStart(2, "0")].join("-");
          habit = window.WT_DailyHabit?.read(`${cfg?.storage?.storageKey}:daily-habit`, dayKey) || habit;
        } catch (_) { /* silent */ }
        const n = clampInt(habit.streak, 0, 9999);
        const vars = { n: String(n), s: n > 1 ? "s" : "" };
        const line = habit.doneToday
          ? fillTemplate(String(landing.dailyCardDoneTemplate || ""), vars)
          : (n > 0 ? fillTemplate(String(landing.dailyCardStreakTemplate || ""), vars) : String(landing.dailyCardBody || ""));
        const cta = habit.doneToday ? landing.dailyCardReviewCta : landing.dailyCardCta;
        const reminderFile = String(landing.dailyReminderFile || "").trim();
        dailyCardHtml = `
    <section class="wt-daily-card${habit.doneToday ? " is-done" : ""}" aria-labelledby="wt-daily-card-title">
      <div class="wt-daily-card__head">
        <h2 class="wt-daily-card__title" id="wt-daily-card-title">${escapeHtml(String(landing.dailyCardTitle))}</h2>
        ${n > 0 ? `<span class="wt-daily-card__streak" aria-label="${escapeHtml(fillTemplate(String(landing.dailyCardStreakAria || ""), vars))}">${escapeHtml(fillTemplate(String(landing.dailyCardStreakBadge || "{n}"), vars))}</span>` : ""}
      </div>
      <p class="wt-daily-card__line">${escapeHtml(line)}</p>
      <div class="wt-daily-card__actions">
        <button type="button" class="wt-btn ${habit.doneToday ? "wt-btn--ghost" : "wt-btn--secondary"} wt-daily-card__cta" data-action="open-daily-question"${contentReady ? "" : " disabled"}>${escapeHtml(String(cta || ""))}</button>
        ${reminderFile ? `<a class="wt-text-action wt-daily-card__remind" href="./${escapeHtml(reminderFile)}">${escapeHtml(String(landing.dailyReminderCta || ""))}</a>` : ""}
      </div>
      ${n > 0 && landing.dailyCardForgiveNote ? `<p class="wt-daily-card__note">${escapeHtml(String(landing.dailyCardForgiveNote))}</p>` : ""}
    </section>`;
      }
      const practiceLabel = (() => {
        if (!Number.isFinite(runCompletes) || runCompletes < 1) return "";
        const minWrong = clampInt(Number(cfg?.mistakesOnly?.minWrongItemsToShowToggle), 1, 9999);
        let mistakesCount = 0;
        try { mistakesCount = Number(ui.storage.getActiveMistakesCount()); } catch (_) { mistakesCount = 0; }
        if (!Number.isFinite(mistakesCount) || mistakesCount < minWrong) return "";
        if (!premium && ui.storage && typeof ui.storage.getPracticeRunsRemaining === "function") {
          let remaining = 0;
          try { remaining = Number(ui.storage.getPracticeRunsRemaining()); } catch (_) { remaining = 0; }
          if (!Number.isFinite(remaining) || remaining <= 0) return "";
        }
        const tpl = String(landing.practiceCtaTemplate || "").trim();
        return tpl ? fillTemplate(tpl, { count: String(mistakesCount), pluralS: mistakesCount > 1 ? "s" : "" }) : "";
      })();
      if (practiceLabel) {
        links.push(`<button type="button" class="wt-text-action" data-action="start-practice">${escapeHtml(practiceLabel)}</button>`);
      }

      const pathCopy = w.path || {};
      const invite = contentReady && pathHome.invitation;
      const friendOffer = invite ? (invite.invalid
        ? `<p role="status">${escapeHtml(pathCopy.duelInvalid)}</p>`
        : `<section class="wt-invite">
            <strong>${escapeHtml(pathCopy.duel)} · ${escapeHtml(fillTemplate(pathCopy.duelTarget, { score: invite.score }))}</strong>
            <p>${escapeHtml(pathCopy.duelHint)}</p>
            <button class="wt-btn wt-btn--primary" data-action="path-duel-accept">${escapeHtml(pathCopy.duelAccept)}</button>
          </section>`) : "";
      const social = contentReady && pathHome.badgeTotal ? `
        <div class="wt-social">
          <button class="wt-social-btn" data-action="path-duel-start">${escapeHtml(pathCopy.duel)}<small>${escapeHtml(pathCopy.duelStart)}</small></button>
          <button class="wt-social-btn" data-action="path-badges">${escapeHtml(pathCopy.badges)}<small>${pathHome.badgeCount} / ${pathHome.badgeTotal}</small></button>
        </div>` : "";
      const showOffer = !pathHome.premium && mainAction !== "open-paywall" && String(landing.offerLine || "").trim();
      // Price next to the offer: the one the paywall charges right now (early window or standard).
      let intro = "";
      const offerCtaLabel = (() => {
        const base = String(landing.offerCta || "");
        const tpl = String(landing.offerCtaPriceTemplate || "").trim();
        let early = false;
        if (ui.storage && typeof ui.storage.getEarlyPriceState === "function") {
          try {
            const ep = ui.storage.getEarlyPriceState() || null;
            if (ep && !ep.startedAt && landing.firstOffer && cfg.earlyPriceWindowMs > 0 && cfg.earlyPriceCents > 0 && cfg.standardPriceCents > cfg.earlyPriceCents) {
              const amountFor = cents => (cents / 100).toFixed(2).replace(".", tpl.includes("{amountComma}") ? "," : ".");
              intro = fillTemplate(landing.firstOffer, {
                early: amountFor(cfg.earlyPriceCents), standard: amountFor(cfg.standardPriceCents),
                minutes: cfg.earlyPriceWindowMs / 60000
              });
            }
            early = !!(ep && String(ep.phase || "").toUpperCase() === "EARLY" && Number(ep.remainingMs || 0) > 0);
          } catch (_) { early = false; }
        }
        const cents = Number(early || intro ? cfg.earlyPriceCents : cfg.standardPriceCents);
        if (!tpl || !Number.isFinite(cents) || cents <= 0) return base;
        const amount = (cents / 100).toFixed(2);
        return fillTemplate(tpl, { amount, amountComma: amount.replace(".", ",") });
      })();
      const offerHtml = showOffer ? `
        <p class="wt-road-offer">
          <span>${escapeHtml(String(landing.offerLine || ""))}</span>
          ${intro ? `<span class="wt-intro-price">${escapeHtml(intro)}</span>` : ""}
          ${offerCtaLabel ? `<button type="button" class="wt-text-action" data-action="open-paywall">${escapeHtml(offerCtaLabel)}</button>` : ""}
        </p>
      ` : "";

      // One button on screen, everything else in a sheet the player opens.
      // The dots show the lessons of the current level and mark a new one once.
      const level = contentReady ? pathHome.levels.find((l) => l.current) : null;
      const totalDone = pathHome.levels.reduce((sum, l) => sum + l.done, 0);
      const gained = contentReady ? newLessonsSinceLastVisit(totalDone) : 0;
      const dotsHtml = level && level.total > 0 ? `
    <div class="wt-home-dots" role="img" aria-label="${escapeHtml(`${level.name} : ${fillTemplate(String(landing.roadLessonsTemplate || ""), { done: level.done, total: level.total })}`)}">
      ${Array.from({ length: level.total }, (_, i) => `<span class="${i < level.done ? "is-done" : ""}${i < level.done && i >= level.done - gained ? " is-new" : ""}"></span>`).join("")}
    </div>
    <p class="wt-home-dots-label" aria-hidden="true">${escapeHtml([level.name, level.free && !pathHome.premium ? String(landing.roadFree || "") : "", fillTemplate(String(landing.roadLessonsTemplate || ""), { done: level.done, total: level.total })].filter(Boolean).join(" · "))}</p>` : "";
      // The page can be drawn again while the sheet is open: open it again.
      if (typeof document !== "undefined" && document.querySelector?.("#wt-more:popover-open")) {
        setTimeout(() => document.getElementById("wt-more")?.showPopover?.(), 0);
      }
      const hasNews = !!(contentReady && (window.WT_Friends?.unseen?.() || window.WT_Friends?.alerts?.reminder?.()));

      return `
  <div class="wt-card wt-card--landing wt-card--levels-home">
${landingHeaderRowHtml}
    ${friendOffer}
    <h1 class="wt-home-title">${escapeHtml(String(landing.homeTitle || ""))}</h1>
    ${gained > 0 ? `<p class="wt-home-cheer" role="status">${escapeHtml(String(landing.homeCheer || ""))}</p>` : ""}
    ${nextLine
      ? `<p class="wt-home-next">${escapeHtml(nextLine)}</p>`
      : `<p class="wt-sub wt-home-lead">${escapeHtml(String(landing.homeLead || ""))}</p>`}
    ${dotsHtml}

    <div class="wt-actions">
      <button class="wt-btn ${friendOffer ? "wt-btn--secondary" : "wt-btn--primary"} wt-home-main" data-action="${mainAction}"${mainExtra}${contentReady ? "" : " disabled"}>${escapeHtml(mainLabel)}</button>
    </div>
    <button type="button" class="wt-more-toggle${hasNews ? " has-news" : ""}" popovertarget="wt-more"${contentReady ? "" : " disabled"}>${escapeHtml(String(landing.moreChoices || ""))}</button>

    <div id="wt-more" class="wt-more" popover aria-labelledby="wt-more-title">
      <div class="wt-more__head">
        <h2 id="wt-more-title">${escapeHtml(String(landing.moreChoices || ""))}</h2>
        <button type="button" class="wt-more__close" popovertarget="wt-more" popovertargetaction="hide" aria-label="${escapeHtml(String(w.system?.close || ""))}">&times;</button>
      </div>
      ${quick}
      ${social}
      ${contentReady && !invite ? window.WT_Friends?.alerts?.reminder?.() || "" : ""}
      ${contentReady && window.WT_Friends ? `<button type="button" class="wt-history-btn${window.WT_Friends.unseen() ? ' has-news' : ''}" data-action="path-history" aria-live="polite">${escapeHtml(window.WT_Friends.homeText())}</button>` : ''}
      ${links.length ? `<div class="wt-landing-followup wt-home-links">${links.join("")}</div>` : ""}
      ${dailyCardHtml}
      <ol class="wt-road" aria-label="${escapeHtml(String(landing.roadAria || ""))}">${roadHtml}</ol>
      ${offerHtml}
      ${(pathHome.premium && primaryInsightHtml) ? `
        <section class="wt-landing-dashboard">
          <div class="wt-landing-dashboard__grid wt-landing-dashboard__grid--single">
            <div class="wt-landing-dashboard__spotlight">${primaryInsightHtml}</div>
          </div>
        </section>
      ` : ``}
      ${hasLeaderboardSection ? `
        <section class="wt-landing-leaderboard-section">
          ${leaderboardLandingHtml}
        </section>
      ` : ``}
    </div>

    ${postCompletionHtml}
  </div>
`;
    }

    return `
  <div class="wt-card wt-card--landing">


${landingHeaderRowHtml}
  ${tagline ? `<p class="wt-meta wt-tagline">${renderTextWithStrong(tagline)}</p>` : ``}
  <p class="wt-sub wt-landing-subtitle">${subtitleHtml}</p>

<div class="wt-actions">

      ${(() => {
        const shareBonusEligible = !!(
          runsExhausted &&
          shareBonusEnabled &&
          !shareBonusPremiumOnly &&
          !shareBonusGranted &&
          !shareBonusSuppressed
        );

        if (runsExhausted) {
          const shareLabel = String(shareBonusW.ctaShare || "").trim();
          const upgradeLabel = String(landing.postPaywallCta || "").trim();
          if (shareBonusEligible) return ``;
          if (!upgradeLabel) return ``;
          return `
            <button class="wt-btn wt-btn--primary" data-action="open-paywall">
              ${escapeHtml(upgradeLabel)}
            </button>
          `;
        }

        return `
          <button class="wt-btn wt-btn--primary" data-action="${primaryPlayAction}"
            aria-label="${escapeHtml(primaryPlayLabel)}"
            ${((ui._runtime && Number(ui._runtime.contentTotal) > 0) ? "" : "disabled")}>
             ${escapeHtml(primaryPlayLabel)}
          </button>
        `;
      })()}

${(() => {
        if (!Number.isFinite(runCompletes) || runCompletes < 1) return ``;

        const minWrong = clampInt(Number(cfg?.mistakesOnly?.minWrongItemsToShowToggle), 1, 9999);

        let mistakesCount = 0;
        if (ui.storage && typeof ui.storage.getActiveMistakesCount === "function") {
          try { mistakesCount = Number(ui.storage.getActiveMistakesCount()); } catch (_) { mistakesCount = 0; }
        }

        if (!Number.isFinite(mistakesCount) || mistakesCount < minWrong) return ``;

        const tpl = String(landing.practiceCtaTemplate || "").trim();
        const label = tpl
          ? fillTemplate(tpl, { count: String(mistakesCount), pluralS: mistakesCount > 1 ? "s" : "" })
          : "";

        if (!label) return ``;

        if (!premium && ui.storage && typeof ui.storage.getPracticeRunsRemaining === "function") {
          let remaining = 0;
          try { remaining = Number(ui.storage.getPracticeRunsRemaining()); } catch (_) { remaining = 0; }
          if (!Number.isFinite(remaining) || remaining <= 0) return ``;
        }

        return `
    <button class="wt-btn wt-btn--secondary" data-action="start-practice">
      ${escapeHtml(label)}
    </button>
  `;
      })()}

    </div>

    ${proofLine && !isPostPaywallVariant ? `<p class="wt-landing-proof">${escapeHtml(proofLine)}</p>` : ``}
    ${((!premium && !isPostPaywallVariant && !runsExhausted && runPlays === 0 && landing.microFun) ? `<p class="wt-sub wt-muted wt-landing-followup">${escapeHtml(String(landing.microFun || "").trim())}</p>` : ``)}
    ${seoBridgeHtml}
    ${landingUrgencyHtml}

    ${(() => {
      const shareBonusEligible = !!(
        runsExhausted &&
        shareBonusEnabled &&
        !shareBonusPremiumOnly &&
        !shareBonusGranted &&
        !shareBonusSuppressed
      );
      const title = String(shareBonusW.title || "").trim();
      const body = String(shareBonusW.body || "").trim();
      const shareLabel = String(shareBonusW.ctaShare || "").trim();
      const upgradeLabel = String(landing.postPaywallCta || "").trim();
      if (!shareBonusEligible || (!title && !body && !shareLabel && !upgradeLabel)) return ``;
      return `
        <div class="wt-box wt-box--tinted wt-share-bonus-offer">
          ${title ? `<div class="wt-meta wt-meta--strong">${escapeHtml(title)}</div>` : ``}
          ${body ? `<p class="wt-muted wt-copy-follow">${escapeHtml(body)}</p>` : ``}
          ${(shareLabel || upgradeLabel) ? `
            <div class="wt-actions wt-actions--compact">
              ${shareLabel ? `
                <button class="wt-btn wt-btn--primary" data-action="claim-share-bonus">
                  ${escapeHtml(shareLabel)}
                </button>
              ` : ``}
              ${upgradeLabel ? `
                <button class="wt-btn wt-btn--ghost" data-action="open-paywall">
                  ${escapeHtml(upgradeLabel)}
                </button>
              ` : ``}
            </div>
          ` : ``}
        </div>
      `;
    })()}

    ${postBlock}

    ${((b >= 1 && landing.dailyQuestionCta) || (pathEnabled && landing.pathCta)) ? `
      <div class="wt-landing-followup">
        ${(pathEnabled && landing.pathCta) ? `<button type="button" class="${pathStarted ? 'wt-btn wt-btn--secondary wt-landing-path-continue' : 'wt-text-action'}" data-action="${pathStarted ? 'path-continue' : 'path-open'}"${Number(ui._runtime?.contentTotal) > 0 ? '' : ' disabled'}>${escapeHtml(pathLabel)}</button>` : ''}
        ${(b >= 1 && landing.dailyQuestionCta) ? `<button type="button" class="wt-text-action" data-action="open-daily-question"${Number(ui._runtime?.contentTotal) > 0 ? '' : ' disabled'}>${escapeHtml(landing.dailyQuestionCta)}</button>` : ''}
      </div>
    ` : ''}

    ${hasDashboard && !isPostPaywallVariant ? `
      <section class="wt-landing-dashboard">
        ${welcomeBackHtml ? `
          <div class="wt-landing-dashboard__summary">
            ${welcomeBackHtml}
          </div>
        ` : ``}
        ${(!welcomeBackHtml && !primaryInsightHtml && levelProgressQuickHtml) ? levelProgressQuickHtml : ``}
        <div class="wt-landing-dashboard__grid${dashboardGridClass}">
          ${primaryInsightHtml ? `<div class="wt-landing-dashboard__spotlight">${primaryInsightHtml}</div>` : ``}
          ${secondaryInsightHtml ? `<div class="wt-landing-dashboard__secondary">${secondaryInsightHtml}</div>` : ``}
        </div>
      </section>
    ` : ``}

    ${hasLeaderboardSection && !isPostPaywallVariant ? `
      <section class="wt-landing-leaderboard-section">
        ${leaderboardLandingHtml}
      </section>
    ` : ``}

    ${isPostPaywallVariant ? `` : postCompletionHtml}

</div>
`;
  }

  window.WT_UI_Landing = { render };
})();
