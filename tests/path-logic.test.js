'use strict';

const path = require('path');
const content = require(path.join(__dirname, '..', 'content.json'));
const {
  LEVEL_KEYS,
  getLevelItems,
  getLessons,
  buildExamIds,
  passMark,
  scoreExam,
  isLevelUnlocked,
  isLevelFree,
  countPassedLevels
} = require('../logic/path-logic.js');

const items = content.items;

test('the three levels cover every question exactly once', () => {
  const counts = LEVEL_KEYS.map((key) => getLevelItems(items, key).length);
  expect(counts.reduce((a, b) => a + b, 0)).toBe(items.length);

  const seen = new Set();
  LEVEL_KEYS.forEach((key) =>
    getLevelItems(items, key).forEach((it) => seen.add(it.id))
  );
  expect(seen.size).toBe(items.length);
});

test('lessons hold 5 to 10 questions and cover the whole level', () => {
  LEVEL_KEYS.forEach((key) => {
    const lessons = getLessons(items, key);
    expect(lessons.length).toBeGreaterThan(0);

    const ids = [];
    lessons.forEach((lesson) => {
      expect(lesson.itemIds.length >= 5).toBe(true);
      expect(lesson.itemIds.length <= 10).toBe(true);
      ids.push(...lesson.itemIds);
    });

    const levelIds = getLevelItems(items, key).map((it) => it.id);
    expect(ids.slice().sort((a, b) => a - b)).toEqual(levelIds);
  });
});

test('lessons are stable and have unique ids', () => {
  const first = getLessons(items, 'intermediate');
  const second = getLessons(items, 'intermediate');
  expect(second).toEqual(first);

  const all = LEVEL_KEYS.flatMap((key) =>
    getLessons(items, key).map((l) => l.id)
  );
  expect(new Set(all).size).toBe(all.length);
});

test('small themes are merged and big themes are split', () => {
  const fake = [];
  for (let i = 1; i <= 12; i += 1)
    fake.push({ id: i, tags: ['Easy', 'Serving Rules'] });
  fake.push({ id: 20, tags: ['Easy', 'The Net'] });
  fake.push({ id: 21, tags: ['Easy', 'Line Calls'] });
  for (let i = 30; i < 36; i += 1)
    fake.push({ id: i, tags: ['Easy', 'Court & Equipment'] });

  const lessons = getLessons(fake, 'beginner');
  const serving = lessons.filter((l) => l.theme === 'Serving Rules');
  expect(serving.map((l) => l.itemIds.length)).toEqual([6, 6]);
  expect(serving[0].id).toBe('beginner:serving-rules-1');

  const mixed = lessons.find((l) => l.theme === 'Mixed');
  expect(mixed.itemIds).toEqual([20, 21, 30, 31, 32, 33, 34, 35]);
});

test('an exam draws 20 distinct questions from its own level', () => {
  const levelIds = new Set(getLevelItems(items, 'advanced').map((it) => it.id));
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const exam = buildExamIds(items, 'advanced', null, rnd);
  expect(exam).toHaveLength(20);
  expect(new Set(exam).size).toBe(20);
  exam.forEach((id) => expect(levelIds.has(id)).toBe(true));
});

test('the pass mark is 80 percent', () => {
  expect(passMark(20)).toBe(16);
  expect(scoreExam(16, 20).passed).toBe(true);
  expect(scoreExam(15, 20).passed).toBe(false);
  expect(scoreExam(0, 0).passed).toBe(false);
  expect(scoreExam(25, 20).correct).toBe(20);
});

test('levels open one after the other', () => {
  const none = { levels: {} };
  expect(isLevelUnlocked(none, 'beginner')).toBe(true);
  expect(isLevelUnlocked(none, 'intermediate')).toBe(false);
  expect(isLevelUnlocked(none, 'unknown')).toBe(false);

  const one = { levels: { beginner: { examPassedAt: 1 } } };
  expect(isLevelUnlocked(one, 'intermediate')).toBe(true);
  expect(isLevelUnlocked(one, 'advanced')).toBe(false);
  expect(countPassedLevels(one)).toBe(1);
});

test('free levels come from config', () => {
  expect(isLevelFree('beginner', ['beginner'])).toBe(true);
  expect(isLevelFree('advanced', ['beginner'])).toBe(false);
  expect(isLevelFree('beginner', null)).toBe(false);
});
