'use strict';

const LeaderboardLogic = require('../logic/leaderboard-logic.js');
const {
  createWindowLike,
  createDocumentLike,
  loadBrowserScript
} = require('./helpers/browser-loader');

function loadLandingModules() {
  const windowLike = createWindowLike({
    WT_LeaderboardLogic: LeaderboardLogic
  });
  const documentLike = createDocumentLike();
  loadBrowserScript('ui-leaderboard.js', {
    window: windowLike,
    document: documentLike
  });
  const context = loadBrowserScript('ui-screen-landing.js', {
    window: windowLike,
    document: documentLike
  });
  return {
    renderLanding: context.window.WT_UI_Landing.render,
    renderLeaderboardLandingCard:
      context.window.WT_UI_Leaderboard.renderLandingCard
  };
}

function buildHelpers(renderLeaderboardLandingCard, overrides = {}) {
  return {
    escapeHtml(s) {
      return String(s);
    },
    fillTemplate(tpl, vars) {
      return String(tpl || '').replace(/\{(\w+)\}/g, (_m, key) =>
        Object.prototype.hasOwnProperty.call(vars || {}, key)
          ? String(vars[key])
          : ''
      );
    },
    clampInt(value, min, max) {
      const n = Number(value);
      if (!Number.isFinite(n)) return min;
      return Math.max(min, Math.min(max, Math.floor(n)));
    },
    isPremiumNow() {
      return false;
    },
    getRunTierInfo(_cfg, _w, bestScoreFP) {
      return {
        currentLabel: bestScoreFP > 0 ? 'Solid' : '',
        nextTarget: 3,
        nextLabel: 'Solid',
        progressPct: 25
      };
    },
    getDailyChallengeModel() {
      return {
        targetScore: 6,
        completedToday: false,
        challengePlayable: true,
        rewardPendingReplay: false,
        ticketAtCap: false,
        ticketBalance: 1,
        ticketCost: 1,
        ticketCap: 3,
        resetInMs: 3600000,
        resetTime: '2h 58m',
        progressPct: 0,
        todayBestScore: 0,
        rewardAvailableToday: true,
        ...(overrides.dailyModel || {})
      };
    },
    getAppLevelModel() {
      return {
        state: { currentLevel: 1 },
        current: {
          label: 'COURT-READY',
          sheetBody: 'You finished your first game.'
        },
        next: {
          label: 'RULE-READY',
          unlock: 'See 25 questions.'
        },
        maxLevel: 6,
        levelsW: {
          openDetailsAria: 'Open level details',
          currentLabel: 'Current level',
          modalTitle: 'Levels'
        },
        ...(overrides.levelModel || {})
      };
    },
    getLandingStatsPreviewState() {
      return null;
    },
    getRuleKnowledgePhaseContext() {
      return {
        badge: 'WELCOME BACK',
        landingSummaryTemplate: 'Summary {seen}',
        landingDetailTemplate: 'Detail {remaining}',
        isComplete: false,
        seen: 0,
        mistakes: 0,
        mastered: 0
      };
    },
    renderBrandingRow() {
      return '<div>brand</div>';
    },
    renderTextWithStrong(s) {
      return String(s);
    },
    renderIcon(name) {
      return `<i>${name}</i>`;
    },
    hasSolvedSecretChestHint() {
      return false;
    },
    mmss() {
      return '01:00';
    },
    renderLeaderboardLandingCard(ui) {
      return renderLeaderboardLandingCard(ui, {
        escapeHtml(s) {
          return String(s);
        }
      });
    }
  };
}

function createUi(runCompletes, options = {}) {
  const bestScoreFP = Number(options.bestScoreFP || 0);
  const seenCount = Number(options.seenCount || 0);
  const runsBalance =
    options.runsBalance == null ? 1 : Number(options.runsBalance);
  return {
    state: 'LANDING',
    _runtime: {},
    _nav: {},
    config: {
      game: { poolSize: 200, maxChances: 3 },
      landingStats: { enabled: false, minCompletedRuns: 1 },
      shareBonus: { enabled: true, bonusRuns: 1, premiumOnly: false },
      waitlist: { enabled: true, minUniqueSeenToShow: 100 },
      levels: {
        maxLevel: 6,
        level2MinSeen: 25,
        level3MinSeen: 75,
        level3MinBestScore: 20,
        level4MinSeen: 200
      },
      leaderboard: {
        enabled: true,
        showAfterRunCompletes: 1,
        cardPreviewCount: 3,
        topN: 10,
        seedScores: {
          weekly: [],
          all: []
        }
      },
      curatedFreeRuns: { enabled: true }
    },
    wording: {
      landing: {
        subtitle: 'Learn the rules. Avoid the traps.',
        personalBestBadge: 'PERSONAL BEST',
        levelProgressSeenTemplate: '{seen}/{target} questions seen',
        levelProgressSeenOrScoreTemplate:
          '{seen}/{seenTarget} questions seen · Best score {best}/{scoreTarget}',
        levelNextTemplate: 'Next: {label}',
        personalBestTitleTemplate: 'Current score tier: {tier}',
        personalBestSubTemplate:
          'Best score: {best}. Next tier at {nextTarget}+.',
        personalBestTopTierTemplate: 'Top tier reached.',
        personalBestFirstTitle: 'Set your first score',
        personalBestFirstSubTemplate:
          'Score {nextTarget}+ to unlock your first tier.',
        personalBestLockedTitle: 'Record your score',
        personalBestLockedSub:
          'Unlock full access to record your score and keep building your best.',
        dailyChallengeBadge: 'DAILY CHALLENGE',
        dailyChallengeTitleTemplate: 'Target: {targetScore}+',
        dailyChallengeProgressTemplate: 'Today: {score}/{targetScore}.',
        dailyChallengeResetTemplate: '',
        dailyChallengeCompletedTemplate:
          'Daily challenge cleared.\nNext challenge at {resetTime}.',
        dailyChallengeRewardTemplate: 'Earn 1 Rapid Fire ticket.',
        dailyChallengeCta: 'Start challenge',
        postPaywallCta: 'Unlock full access'
      },
      shareBonus: {
        title: 'One game on the house',
        body: 'Share Pickleball Rules Quiz with a friend and get one more free game. Just this once.',
        ctaShare: 'Share & play',
        ctaLater: 'Not now'
      },
      waitlist: {
        title: 'Get notified',
        bodyLine1: 'Waitlist line 1',
        bodyLine2: 'Waitlist line 2',
        ctaLabel: 'Join waitlist',
        disclaimer: 'No spam.'
      },
      postCompletion: {
        waitlistCta: 'Get notified',
        waitlistDisclaimer: 'No spam.'
      },
      installPrompt: {},
      leaderboard: {
        cardTitle: 'THIS WEEK',
        cardSubDefault: 'Top scores this week.',
        cardCtaJoin: 'Choose nickname',
        loading: 'Loading',
        empty: 'Be the first',
        liveBadge: 'LIVE'
      }
    },
    storage: {
      getRunNumber() {
        return runCompletes;
      },
      getRunsBalance() {
        return runsBalance;
      },
      getRunsUsed() {
        return runCompletes;
      },
      getCounters() {
        return { runCompletes, runStarts: runCompletes };
      },
      getPersonalBest() {
        return { bestScoreFP };
      },
      getSeenItemIds() {
        return Array.from({ length: Math.max(0, seenCount) }, (_v, i) => i + 1);
      },
      getActiveMistakesCount() {
        return 0;
      },
      getLeaderboardProfile() {
        return { nickname: '', optIn: false };
      },
      hasShareBonusGranted() {
        return options.shareBonusGranted === true;
      },
      shouldShowWaitlistNow() {
        return options.waitlistNow === true;
      },
      shouldShowWaitlistOnPaywall() {
        return options.waitlistOnPaywall === true;
      }
    }
  };
}

test('landing first visit hides personal best, daily, and leaderboard blocks', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(0),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).not.toContain('PERSONAL BEST');
  expect(html).not.toContain('Set your first score');
  expect(html).not.toContain('DAILY CHALLENGE');
  expect(html).not.toContain('THIS WEEK');
});

test('landing after first completed run shows daily and leaderboard blocks without the level badge', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 8 }),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  // The level badge steps aside while a daily/best card is shown, to keep the landing light.
  expect(html).not.toContain('Current level: COURT-READY');
  expect(html).toContain('DAILY CHALLENGE');
  expect(html).toContain('THIS WEEK');
  expect(html).not.toContain('PERSONAL BEST');
});

test('landing daily card has a single button when the challenge can be played', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { bestScoreFP: 0, seenCount: 8 }),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).toContain('DAILY CHALLENGE');
  // One button only: the card itself is not a second interactive element.
  expect(html.split('data-action="start-daily-challenge"')).toHaveLength(2);
  expect(html).not.toContain('role="button"');
  expect(html).not.toContain('New challenge in');
});

test('landing hides phase progress card when no seen questions exist yet', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).not.toContain("You've seen 0 questions so far.");
  // The level badge steps aside while a daily/best card is shown, to keep the landing light.
  expect(html).not.toContain('Current level: COURT-READY');
  expect(html).toContain('DAILY CHALLENGE');
  expect(html).not.toContain('PERSONAL BEST');
});

test('landing does not bring back personal best when free runs are exhausted', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 8, bestScoreFP: 0, runsBalance: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).not.toContain('PERSONAL BEST');
  expect(html).not.toContain('Record your score');
  expect(html).toContain('DAILY CHALLENGE');
  expect(html).toContain('data-action="start-daily-challenge"');
});

test('landing still shows daily card when challenge is not immediately playable', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 8, bestScoreFP: 0, runsBalance: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard, {
      dailyModel: { challengePlayable: false, completedToday: false }
    })
  );

  expect(html).toContain('DAILY CHALLENGE');
  expect(html).not.toContain('data-action="start-daily-challenge"');
  expect(html).toContain('data-action="open-paywall"');
  expect(html).toContain('Unlock full access');
});

test('landing exhausted state promotes share bonus before paywall', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 8, bestScoreFP: 0, runsBalance: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard, {
      dailyModel: { challengePlayable: false, completedToday: false }
    })
  );

  expect(html).toContain('One game on the house');
  expect(html).toContain('wt-share-bonus-offer');
  expect(html).toContain('data-action="claim-share-bonus"');
  expect(html).toContain('Share & play');
  expect(html).toContain('data-action="open-paywall"');
  expect(html).toContain('Unlock full access');
});

test('landing exhausted state can still surface waitlist without seen-threshold', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, {
      seenCount: 8,
      bestScoreFP: 0,
      runsBalance: 0,
      shareBonusGranted: true,
      waitlistOnPaywall: true
    }),
    buildHelpers(modules.renderLeaderboardLandingCard, {
      dailyModel: { challengePlayable: false, completedToday: false }
    })
  );

  expect(html).toContain('Get notified');
  expect(html).toContain('Waitlist line 1');
  expect(html).toContain('Waitlist line 2');
  expect(html).toContain('data-action="open-waitlist"');
});

test('landing daily card does not show daily score progress before completion', () => {
  const modules = loadLandingModules();
  const html = modules.renderLanding(
    createUi(1, { seenCount: 8, bestScoreFP: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard, {
      dailyModel: {
        completedToday: false,
        rewardPendingReplay: false,
        progressPct: 33,
        todayBestScore: 1,
        targetScore: 3,
        challengePlayable: true
      }
    })
  );

  expect(html).toContain('DAILY CHALLENGE');
  expect(html).toContain('Target: 3+');
  expect(html).toContain('Earn 1 Rapid Fire ticket.');
  expect(html).not.toContain('Today:');
  expect(html).not.toContain('1/3');
});

function loadLandingWithPath(model) {
  const windowLike = createWindowLike({
    WT_LeaderboardLogic: LeaderboardLogic,
    WT_UI_Path: { homeModel: () => model }
  });
  loadBrowserScript('icons.js', { window: windowLike });
  const documentLike = createDocumentLike();
  loadBrowserScript('ui-leaderboard.js', {
    window: windowLike,
    document: documentLike
  });
  const context = loadBrowserScript('ui-screen-landing.js', {
    window: windowLike,
    document: documentLike
  });
  return {
    renderLanding: context.window.WT_UI_Landing.render,
    renderLeaderboardLandingCard:
      context.window.WT_UI_Leaderboard.renderLandingCard
  };
}

function levelsHomeUi(runCompletes, options = {}) {
  const ui = createUi(runCompletes, options);
  ui.config.learningPath = { enabled: true };
  ui._runtime.contentTotal = 200;
  Object.assign(ui.wording.landing, {
    homeTitle: 'Pickleball rules in 3 levels',
    homeLead: 'Short lessons.',
    homeStartTemplate: 'Start the {level} level',
    homeContinueTemplate: 'Continue the {level} level',
    homeExamTemplate: 'Take the {level} exam',
    homePaidTemplate: 'Unlock the {level} level',
    homeDoneCta: 'Play a quick game',
    quickGameCta: 'Quick game',
    roadPassedTemplate: 'Passed · {correct}/{total}',
    roadLessonsTemplate: '{done}/{total} lessons',
    roadFree: 'Free',
    roadFullAccess: 'Full access',
    roadLockedTemplate: 'After the {level} exam',
    roadFirstLessonFree: 'First lesson free',
    offerLine: 'Beginner is free.',
    offerCta: 'See full access'
  });
  return ui;
}

const LEVELS_FRESH = [
  {
    key: 'beginner',
    index: 0,
    name: 'Beginner',
    passed: false,
    access: 'ok',
    free: true,
    done: 0,
    total: 10,
    examCorrect: null,
    examTotal: 20,
    current: true
  },
  {
    key: 'intermediate',
    index: 1,
    name: 'Intermediate',
    passed: false,
    access: 'locked',
    free: false,
    done: 0,
    total: 9,
    examCorrect: null,
    examTotal: 20,
    current: false
  },
  {
    key: 'advanced',
    index: 2,
    name: 'Advanced',
    passed: false,
    access: 'locked',
    free: false,
    done: 0,
    total: 8,
    examCorrect: null,
    examTotal: 20,
    current: false
  }
];

test('levels home leads a new player into the first level, with one main button', () => {
  const modules = loadLandingWithPath({
    started: false,
    premium: false,
    levels: LEVELS_FRESH,
    next: {
      kind: 'lesson',
      level: 'beginner',
      levelName: 'Beginner',
      title: 'The score'
    }
  });
  const html = modules.renderLanding(
    levelsHomeUi(0),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).toContain('Pickleball rules in 3 levels');
  expect(html.match(/wt-btn--primary/g)).toHaveLength(1);
  expect(html).toContain('data-action="path-continue"');
  expect(html).toContain('Start the Beginner level');
  expect(html.match(/class="wt-road__item/g)).toHaveLength(3);
  expect(html).toContain('Free · 0/10 lessons');
  expect(html).toContain('Full access');
  expect(html).toContain('data-action="start-run"');
  expect(html).toContain('Beginner is free.');
});

test('levels home sends a free player with no games left to full access, not to a quick game', () => {
  const levels = LEVELS_FRESH.map((l) => ({ ...l }));
  levels[0] = { ...levels[0], passed: true, examCorrect: 17, current: false };
  levels[1] = { ...levels[1], access: 'full-access', done: 1, current: true };
  const modules = loadLandingWithPath({
    started: true,
    premium: false,
    levels,
    next: { kind: 'paid', level: 'intermediate', levelName: 'Intermediate' }
  });
  const html = modules.renderLanding(
    levelsHomeUi(2, { runsBalance: 0 }),
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html).toContain('Unlock the Intermediate level');
  expect(html).toContain('Passed · 17/20');
  expect(html).not.toContain('data-action="start-run"');
  expect(html).not.toContain('claim-share-bonus');
});

test('levels home offers a free lesson only where it can really be reached, with the price next to full access', () => {
  const modules = loadLandingWithPath({
    started: false,
    premium: false,
    levels: LEVELS_FRESH,
    next: {
      kind: 'lesson',
      level: 'beginner',
      levelName: 'Beginner',
      title: 'The score'
    }
  });
  const ui = levelsHomeUi(0);
  ui.config.learningPath = { enabled: true, freeLessonsPerLevel: 1 };
  ui.config.standardPriceCents = 699;
  ui.config.earlyPriceCents = 499;
  Object.assign(ui.wording.landing, {
    roadFirstLessonFreeLocked: 'First lesson free after the {level} exam',
    offerCtaPriceTemplate: 'See full access · ${amount}'
  });
  const html = modules.renderLanding(
    ui,
    buildHelpers(modules.renderLeaderboardLandingCard)
  );

  expect(html.match(/First lesson free after the Beginner exam/g)).toHaveLength(
    1
  );
  expect(html.match(/>Full access</g)).toHaveLength(1);
  expect(html).toContain('See full access · $6.99');
});
