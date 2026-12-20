'use strict';

const { loadBrowserScript } = require('./helpers/browser-loader');

const clampInt = (v, min, max) => {
  const n = Math.trunc(Number(v) || 0);
  return Math.min(max, Math.max(min, n));
};

const shareFr = {
  dailyTemplate:
    'Défi du jour Quiz Pickleball, {date}\n{result}\n{grid}\n\nMêmes questions pour toi :\n{url}',
  dailyCleared: 'Défi réussi : {points} (objectif {target}).',
  dailyMissed: '{points}, objectif {target}. Tu fais mieux ?',
  dailyPointOne: '{score} point',
  dailyPointMany: '{score} points',
  dailyRightMark: 'G',
  dailyWrongMark: 'R'
};

function load() {
  const win = { WT_I18N: { getLocale: () => 'fr' } };
  return loadBrowserScript('ui-share.js', { window: win }).window.WT_UI_Share;
}

test('daily result shows score, target and squares, never a question', () => {
  const { buildDailyResultText } = load();
  const text = buildDailyResultText(
    shareFr,
    {
      challengeKind: 'DAILY',
      scoreFP: 8,
      dailyTargetScore: 7,
      dailyChallengeCompleted: true,
      dailyTicketDayKey: '2026-12-15',
      outcomes: [true, true, false, true]
    },
    'https://example.test/?challenge=1.2',
    clampInt
  );
  expect(text).toContain('Défi réussi : 8 points (objectif 7).');
  expect(text).toContain('GGRG');
  expect(text).toContain('15 décembre');
  expect(text).toContain('https://example.test/?challenge=1.2');
});

test('numeric daily summary replaces emoji squares', () => {
  const { buildDailyResultText } = load();
  const text = buildDailyResultText(
    { ...shareFr, dailyTemplate: '{correct}/{total}' },
    {
      challengeKind: 'DAILY',
      dailyTargetScore: 7,
      dailyTicketDayKey: '2026-12-15',
      outcomes: [true, false, true]
    },
    'https://example.test',
    clampInt
  );
  expect(text).toBe('2/3');
});

test('a missed daily challenge invites the friend to beat the score', () => {
  const { buildDailyResultText } = load();
  const text = buildDailyResultText(
    shareFr,
    {
      challengeKind: 'DAILY',
      scoreFP: 4,
      dailyTargetScore: 7,
      dailyChallengeCompleted: false,
      outcomes: [false]
    },
    'u',
    clampInt
  );
  expect(text).toContain('4 points, objectif 7. Tu fais mieux ?');
});

test('a normal run keeps the usual share text', () => {
  const { buildDailyResultText } = load();
  expect(
    buildDailyResultText(
      shareFr,
      { challengeKind: '', dailyTargetScore: 7 },
      'u',
      clampInt
    )
  ).toBe('');
  expect(
    buildDailyResultText(
      shareFr,
      { challengeKind: 'FRIEND', dailyTargetScore: 7 },
      'u',
      clampInt
    )
  ).toBe('');
});

test('one point or none is written in the singular in French', () => {
  const { buildDailyResultText } = load();
  const missed = (scoreFP) =>
    buildDailyResultText(
      shareFr,
      { challengeKind: 'DAILY', scoreFP, dailyTargetScore: 6, outcomes: [] },
      'u',
      clampInt
    );
  expect(missed(1)).toContain('1 point, objectif 6.');
  expect(missed(0)).toContain('0 point, objectif 6.');
  expect(missed(2)).toContain('2 points, objectif 6.');
});
