'use strict';

const {
  loadBrowserScript,
  createWindowLike
} = require('./helpers/browser-loader');

const baseConfig = {
  storageSchemaVersion: 'test-v1',
  identity: { appName: 'Pickleball Rules Quiz' },
  storage: {
    storageKey: 'prq-test-storage',
    vanityCodeStorageKey: 'prq-test-vanity'
  },
  premiumCodePrefix: 'PRQ',
  premiumCodeRegex: '^PRQ-[0-9]{4}-[0-9]{4}$',
  acceptCodeOncePerDevice: true,
  limits: {
    freeRuns: 2
  },
  shareBonus: {
    enabled: true,
    bonusRuns: 1,
    premiumOnly: false
  },
  secretBonus: {
    starterTickets: 1,
    ticketCap: 3,
    ticketCost: 1
  },
  mistakesOnly: {
    freeRunsLimit: 2
  },
  game: {
    poolSize: 200
  },
  levels: {
    maxLevel: 6
  }
};

function createStorageManager(configOverrides, windowOverrides) {
  const sharedWindow = createWindowLike(windowOverrides);
  const context = loadBrowserScript('logic/rapidfire-logic.js', {
    window: sharedWindow
  });
  context.window.WT_RapidFireLogic = context.WT_RapidFireLogic;
  loadBrowserScript('storage.js', { window: context.window });
  const StorageManager = context.window.WT_StorageManager;
  const cfg = {
    ...baseConfig,
    ...(configOverrides || {}),
    storage: {
      ...baseConfig.storage,
      ...(configOverrides?.storage || {})
    },
    limits: {
      ...baseConfig.limits,
      ...(configOverrides?.limits || {})
    },
    secretBonus: {
      ...baseConfig.secretBonus,
      ...(configOverrides?.secretBonus || {})
    },
    shareBonus: {
      ...baseConfig.shareBonus,
      ...(configOverrides?.shareBonus || {})
    },
    mistakesOnly: {
      ...baseConfig.mistakesOnly,
      ...(configOverrides?.mistakesOnly || {})
    },
    game: {
      ...baseConfig.game,
      ...(configOverrides?.game || {})
    },
    levels: {
      ...baseConfig.levels,
      ...(configOverrides?.levels || {})
    }
  };
  const storage = new StorageManager(cfg);
  storage.init();
  return { context, storage };
}

test('starter Rapid Fire ticket is granted once', () => {
  const { storage } = createStorageManager();

  const first = storage.grantStarterRapidFireTicketIfNeeded();
  const second = storage.grantStarterRapidFireTicketIfNeeded();

  expect(first.ok).toBe(true);
  expect(first.granted).toBe(true);
  expect(first.balance).toBe(1);
  expect(second.ok).toBe(true);
  expect(second.granted).toBe(false);
  expect(second.balance).toBe(1);
});

test('daily Rapid Fire ticket is idempotent for a day and respects cap', () => {
  const { storage } = createStorageManager();

  storage.grantStarterRapidFireTicketIfNeeded();
  storage.refundRapidFireTicket(2);
  expect(storage.getRapidFireTicketBalance()).toBe(3);

  const sameDay = storage.grantDailyRapidFireTicket('2026-05-23');
  expect(sameDay.ok).toBe(true);
  expect(sameDay.granted).toBe(false);
  expect(sameDay.atCap).toBe(true);
  expect(sameDay.balance).toBe(3);

  const repeated = storage.grantDailyRapidFireTicket('2026-05-23');
  expect(repeated.ok).toBe(true);
  expect(repeated.granted).toBe(false);
  expect(repeated.balance).toBe(3);

  storage.consumeRapidFireTicketOrBlock();
  const nextDay = storage.grantDailyRapidFireTicket('2026-05-24');
  expect(nextDay.ok).toBe(true);
  expect(nextDay.granted).toBe(true);
  expect(nextDay.balance).toBe(3);
});

test('daily challenge target is frozen per day key', () => {
  const { storage } = createStorageManager();

  const first = storage.ensureDailyChallengeTarget('2026-05-23', 8);
  const second = storage.ensureDailyChallengeTarget('2026-05-23', 13);

  expect(first).toBe(8);
  expect(second).toBe(8);
  expect(storage.getDailyChallengeTarget('2026-05-23')).toBe(8);

  const nextDay = storage.ensureDailyChallengeTarget('2026-05-24', 11);
  expect(nextDay).toBe(11);
  expect(storage.getDailyChallengeTarget('2026-05-23')).toBe(0);
  expect(storage.getDailyChallengeTarget('2026-05-24')).toBe(11);
});

test('leaderboard opt-out clears nickname and disables opt-in', () => {
  const { storage } = createStorageManager();

  const joined = storage.saveLeaderboardProfile('CaroSmash', true);
  const left = storage.saveLeaderboardProfile('', false);

  expect(joined.ok).toBe(true);
  expect(joined.optIn).toBe(true);
  expect(joined.deviceUuid).toMatch(/\S/);
  expect(joined.playerId).toBe(0);
  expect(left.ok).toBe(true);
  expect(left.nickname).toBe('');
  expect(left.optIn).toBe(false);
  expect(left.deviceUuid).toBe(joined.deviceUuid);
});

test('free RUN economy consumes exactly 2 runs then blocks', () => {
  const { storage } = createStorageManager();

  const first = storage.consumeRunOrBlock();
  const second = storage.consumeRunOrBlock();
  const third = storage.consumeRunOrBlock();

  expect(first).toMatchObject({ ok: true, reason: 'CONSUMED', balance: 1 });
  expect(second).toMatchObject({ ok: true, reason: 'CONSUMED', balance: 0 });
  expect(third).toMatchObject({ ok: false, reason: 'NO_RUNS', balance: 0 });
  expect(storage.getRunsUsed()).toBe(2);
});

test('premium RUN economy no longer consumes run balance', () => {
  const { storage } = createStorageManager();

  const unlocked = storage.unlockPremium();
  const first = storage.consumeRunOrBlock();
  const second = storage.consumeRunOrBlock();

  expect(unlocked).toMatchObject({ ok: true, already: false });
  expect(first).toMatchObject({ ok: true, reason: 'PREMIUM', balance: 2 });
  expect(second).toMatchObject({ ok: true, reason: 'PREMIUM', balance: 2 });
  expect(storage.getRunsBalance()).toBe(2);
  expect(storage.getRunsUsed()).toBe(2);
});

test('premium practice economy does not consume free practice counter', () => {
  const { storage } = createStorageManager();

  storage.unlockPremium();
  const first = storage.consumePracticeOrBlock();
  const second = storage.consumePracticeOrBlock();

  expect(first).toMatchObject({
    ok: true,
    reason: 'PREMIUM',
    used: 0,
    limit: 2
  });
  expect(second).toMatchObject({
    ok: true,
    reason: 'PREMIUM',
    used: 0,
    limit: 2
  });
  expect(storage.getPracticeFreeRunsUsed()).toBe(0);
});

test('tryRedeemPremiumCode rejects empty input', () => {
  const { storage } = createStorageManager();

  const result = storage.tryRedeemPremiumCode('');

  expect(result).toMatchObject({ ok: false, reason: 'EMPTY' });
  expect(storage.isPremium()).toBe(false);
});

test('checkout analytics state records the last checkout attempt', () => {
  const { storage } = createStorageManager();

  storage.markPaywallShown('END');
  storage.markCheckoutStarted('STANDARD');

  expect(storage.getCheckoutAnalyticsState()).toMatchObject({
    priceKey: 'STANDARD',
    paywallLastSource: 'end'
  });
  expect(storage.getCheckoutAnalyticsState().startedAt).toBeGreaterThan(0);
});

test('tryRedeemPremiumCode rejects a code that does not match the configured format', () => {
  const { storage } = createStorageManager();

  const result = storage.tryRedeemPremiumCode('not-a-real-code');

  expect(result).toMatchObject({ ok: false, reason: 'INVALID' });
  expect(storage.isPremium()).toBe(false);
});

// NOTE: this documents the current, known-insecure behavior: any string that
// matches the PRQ-####-#### shape unlocks premium, with no server-side link
// back to an actual Stripe payment. Tracked separately as a security gap to
// close (see audit); this test exists so a future fix intentionally changes
// this assertion rather than silently regressing coverage.
test('tryRedeemPremiumCode currently accepts any code matching the configured format', () => {
  const { storage } = createStorageManager();

  const result = storage.tryRedeemPremiumCode('PRQ-1234-5678');

  expect(result).toMatchObject({ ok: true });
  expect(storage.isPremium()).toBe(true);
});

test('tryRedeemPremiumCode enforces one redemption per device when configured', () => {
  const { storage } = createStorageManager();

  const first = storage.tryRedeemPremiumCode('PRQ-1111-2222');
  expect(first).toMatchObject({ ok: true });
  expect(storage.data.codes.redeemedOnce).toBe(true);

  // Simulate a device that already redeemed a code but is no longer premium
  // (e.g. a future downgrade/expiry path) — the per-device flag must still
  // block a second free redemption.
  storage.data.isPremium = false;

  const second = storage.tryRedeemPremiumCode('PRQ-3333-4444');

  expect(second).toMatchObject({ ok: false, reason: 'USED' });
  expect(storage.isPremium()).toBe(false);
});

test('tryRedeemPremiumCode is a no-op once premium is already unlocked', () => {
  const { storage } = createStorageManager();

  storage.unlockPremium();
  const result = storage.tryRedeemPremiumCode('PRQ-9999-0000');

  expect(result).toMatchObject({ ok: true, reason: 'ALREADY' });
});

test('resetAll wipes storage state and vanity code', () => {
  const { context, storage } = createStorageManager();

  storage.consumeRunOrBlock();
  storage.saveLeaderboardProfile('Carole', true);
  context.window.localStorage.setItem('prq-test-vanity', 'PRQ-1234-5678');

  expect(storage.getRunsUsed()).toBe(1);
  expect(storage.getLeaderboardProfile().nickname).toBe('Carole');
  expect(context.window.localStorage.getItem('prq-test-vanity')).toBe(
    'PRQ-1234-5678'
  );

  storage.resetAll();

  expect(storage.getRunsUsed()).toBe(0);
  expect(storage.getRunsBalance()).toBe(2);
  expect(storage.getLeaderboardProfile().nickname).toBe('');
  expect(storage.isPremium()).toBe(false);
  expect(context.window.localStorage.getItem('prq-test-vanity')).toBe(null);
  expect(context.window.localStorage.getItem('prq-test-storage')).toMatch(/\S/);
});

test('share bonus grants one extra run exactly once', () => {
  const { storage } = createStorageManager();

  storage.consumeRunOrBlock();
  storage.consumeRunOrBlock();
  expect(storage.getRunsBalance()).toBe(0);

  const first = storage.grantShareBonus();
  const second = storage.grantShareBonus();

  expect(first).toMatchObject({
    ok: true,
    reason: 'GRANTED',
    balance: 1,
    bonusRuns: 1
  });
  expect(storage.hasShareBonusGranted()).toBe(true);
  expect(storage.getRunsBalance()).toBe(1);
  expect(second).toMatchObject({
    ok: false,
    reason: 'ALREADY',
    balance: 1
  });
});

test('share bonus balance survives reload hardening', () => {
  const { context, storage } = createStorageManager();

  storage.consumeRunOrBlock();
  storage.consumeRunOrBlock();
  storage.grantShareBonus();

  const StorageManager = context.window.WT_StorageManager;
  const reloaded = new StorageManager(baseConfig);
  reloaded.init();

  expect(reloaded.hasShareBonusGranted()).toBe(true);
  expect(reloaded.getRunsBalance()).toBe(1);
});

test('waitlist paywall channel ignores seen-threshold but stops after opt-in', () => {
  const { storage } = createStorageManager({
    waitlist: {
      enabled: true,
      minUniqueSeenToShow: 100
    }
  });

  expect(storage.shouldShowWaitlistNow({ inRun: false })).toBe(false);
  expect(storage.shouldShowWaitlistOnPaywall()).toBe(true);

  storage.setWaitlistStatus('opted_in');

  expect(storage.shouldShowWaitlistOnPaywall()).toBe(false);
  expect(storage.shouldShowWaitlistNow({ inRun: false })).toBe(false);
});

test('waitlist status migrates legacy joined state to opted_in on reload', () => {
  const { context, storage } = createStorageManager({
    waitlist: {
      enabled: true,
      minUniqueSeenToShow: 100
    }
  });

  storage.setWaitlistStatus('joined');

  const StorageManager = context.window.WT_StorageManager;
  const reloaded = new StorageManager({
    ...baseConfig,
    waitlist: {
      enabled: true,
      minUniqueSeenToShow: 100
    }
  });
  reloaded.init();

  expect(reloaded.getWaitlistStatus()).toBe('opted_in');
  expect(reloaded.shouldShowWaitlistOnPaywall()).toBe(false);
});

test('question audio usage flag persists and resets with device UI flags', () => {
  const { storage } = createStorageManager();

  expect(storage.hasUsedQuestionAudio()).toBe(false);

  storage.markUsedQuestionAudio();
  expect(storage.hasUsedQuestionAudio()).toBe(true);

  storage.resetUiDeviceFlags();
  expect(storage.hasUsedQuestionAudio()).toBe(false);
});

function mockJsonFetch(status, body) {
  return () =>
    Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(body)
    });
}

const leaderboardConfig = {
  leaderboard: {
    apiBaseUrl: 'https://prq-leaderboard.example.workers.dev',
    requestTimeoutMs: 4000
  }
};

test('tryRedeemPremiumCodeRemote unlocks premium for a server-verified admin code', async () => {
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: mockJsonFetch(200, { ok: true, tier: 'admin' })
  });

  const result = await storage.tryRedeemPremiumCodeRemote('super-secret-admin');

  expect(result).toMatchObject({ ok: true, reason: 'UNLOCKED', tier: 'admin' });
  expect(storage.isPremium()).toBe(true);
  expect(storage.data.codes.tier).toBe('admin');
});

test('tryRedeemPremiumCodeRemote unlocks premium for a server-verified guest code', async () => {
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: mockJsonFetch(200, { ok: true, tier: 'guest', uses_remaining: 6 })
  });

  const result = await storage.tryRedeemPremiumCodeRemote('guest-2026');

  expect(result).toMatchObject({ ok: true, reason: 'UNLOCKED', tier: 'guest' });
  expect(storage.isPremium()).toBe(true);
});

test('tryRedeemPremiumCodeRemote does not unlock when the guest code is exhausted', async () => {
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: mockJsonFetch(403, { ok: false, reason: 'GUEST_CODE_EXHAUSTED' })
  });

  const result = await storage.tryRedeemPremiumCodeRemote('guest-2026');

  expect(result).toEqual({ ok: false, reason: 'GUEST_CODE_EXHAUSTED' });
  expect(storage.isPremium()).toBe(false);
});

test('tryRedeemPremiumCodeRemote reports NOT_FOUND for a code the server does not recognize', async () => {
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: mockJsonFetch(404, { ok: false, reason: 'NOT_FOUND' })
  });

  const result = await storage.tryRedeemPremiumCodeRemote('PRQ-1234-5678');

  expect(result).toEqual({ ok: false, reason: 'NOT_FOUND' });
  expect(storage.isPremium()).toBe(false);
});

test('tryRedeemPremiumCodeRemote reports REMOTE_UNAVAILABLE when the network call fails', async () => {
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: () => Promise.reject(new Error('network down'))
  });

  const result = await storage.tryRedeemPremiumCodeRemote('anything');

  expect(result).toEqual({ ok: false, reason: 'REMOTE_UNAVAILABLE' });
  expect(storage.isPremium()).toBe(false);
});

test('tryRedeemPremiumCodeRemote reports REMOTE_UNAVAILABLE without a network call when apiBaseUrl is unset', async () => {
  let called = false;
  const { storage } = createStorageManager(
    {},
    {
      fetch: () => {
        called = true;
        return Promise.resolve();
      }
    }
  );

  const result = await storage.tryRedeemPremiumCodeRemote('anything');

  expect(result).toEqual({ ok: false, reason: 'REMOTE_UNAVAILABLE' });
  expect(called).toBe(false);
});

test('tryRedeemPremiumCodeRemote short-circuits without a network call once already premium', async () => {
  let called = false;
  const { storage } = createStorageManager(leaderboardConfig, {
    fetch: () => {
      called = true;
      return Promise.resolve();
    }
  });

  storage.unlockPremium();
  const result = await storage.tryRedeemPremiumCodeRemote('anything');

  expect(result).toEqual({ ok: true, reason: 'ALREADY' });
  expect(called).toBe(false);
});

test('tryRedeemPremiumCodeRemote rejects empty input', async () => {
  const { storage } = createStorageManager(leaderboardConfig);

  const result = await storage.tryRedeemPremiumCodeRemote('');

  expect(result).toEqual({ ok: false, reason: 'EMPTY' });
});

test('learning path keeps lesson bests and the first exam pass', () => {
  const { storage } = createStorageManager();

  expect(storage.getLearningPath()).toEqual({ lessons: {}, levels: {} });

  storage.recordLearningPathLesson('beginner:serving-rules-1', 7, 9);
  storage.recordLearningPathLesson('beginner:serving-rules-1', 5, 9);
  storage.recordLearningPathLesson('not a lesson id', 5, 9);

  const lessons = storage.getLearningPath().lessons;
  expect(Object.keys(lessons)).toEqual(['beginner:serving-rules-1']);
  expect(lessons['beginner:serving-rules-1'].bestCorrect).toBe(7);
  expect(lessons['beginner:serving-rules-1'].completedAt > 0).toBe(true);

  storage.recordLearningPathExam('beginner', 12, 20, false);
  expect(storage.getLearningPath().levels.beginner.examPassedAt).toBe(0);

  storage.recordLearningPathExam('beginner', 17, 20, true);
  storage.recordLearningPathExam('beginner', 10, 20, false);
  storage.recordLearningPathExam('expert', 20, 20, true);

  const levels = storage.getLearningPath().levels;
  expect(Object.keys(levels)).toEqual(['beginner']);
  expect(levels.beginner.examAttempts).toBe(3);
  expect(levels.beginner.bestExamCorrect).toBe(17);
  expect(levels.beginner.examPassedAt > 0).toBe(true);
});

test('learning path keeps the certificate name, cleaned and short', () => {
  const { storage } = createStorageManager();

  storage.setLearningPathCertName('  Caro\n  Stromboni  ');
  expect(storage.getLearningPath().certName).toBe('Caro Stromboni');

  storage.setLearningPathCertName('x'.repeat(80));
  expect(storage.getLearningPath().certName).toHaveLength(60);

  storage.setLearningPathCertName('   ');
  expect(storage.getLearningPath()).not.toHaveProperty('certName');
});

test('learning path keeps a lesson left midway until it is finished', () => {
  const { storage } = createStorageManager();

  storage.saveLearningPathCurrent({
    lessonId: 'beginner:line-calls',
    ids: [101, 102, 103],
    answers: [{ id: 101, picked: true, isCorrect: true }]
  });
  const current = storage.getLearningPath().current;
  expect(current.lessonId).toBe('beginner:line-calls');
  expect(current.ids).toEqual([101, 102, 103]);
  expect(current.answers).toEqual([{ id: 101, picked: true, isCorrect: true }]);
  expect(current.savedAt > 0).toBe(true);

  // Answers that do not follow the lesson order are not kept.
  storage.saveLearningPathCurrent({
    lessonId: 'beginner:line-calls',
    ids: [101, 102],
    answers: [{ id: 102, picked: true, isCorrect: true }]
  });
  expect(storage.getLearningPath().current.ids).toEqual([101, 102, 103]);

  storage.recordLearningPathLesson('beginner:line-calls', 3, 3);
  expect(storage.getLearningPath().current).toBeUndefined();

  storage.saveLearningPathCurrent({
    lessonId: 'beginner:mixed',
    ids: [5, 6],
    answers: []
  });
  storage.clearLearningPathCurrent();
  const lp = storage.getLearningPath();
  expect(Object.keys(lp)).toEqual(['lessons', 'levels']);
  expect(lp.lessons['beginner:line-calls'].bestCorrect).toBe(3);
});

test('finishing a second lesson preserves the first legacy checkpoint', () => {
  const { storage } = createStorageManager();
  const first = {
    lessonId: 'beginner:line-calls',
    ids: [1, 2],
    answers: [{ id: 1, picked: false, isCorrect: true }],
    savedAt: 100
  };
  storage.data.learningPath = { current: first };
  storage.saveLearningPathCurrent({ ...first, lessonId: 'beginner:serving' });
  expect(storage.getLearningPath().current.lessonId).toBe('beginner:serving');
  storage.recordLearningPathLesson('beginner:serving', 2, 2);
  expect(storage.getLearningPath().current).toEqual(first);
});
