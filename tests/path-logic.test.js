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
  isLessonFree,
  lessonStars,
  balanceAnswers,
  splitBalanced,
  levelLessonProgress,
  nextStep,
  hasStarted,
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

test('every lesson with a True question opens with one', () => {
  const byId = new Map(items.map((it) => [Number(it.id), it]));
  LEVEL_KEYS.forEach((key) => {
    getLessons(items, key).forEach((lesson) => {
      const answers = lesson.itemIds.map((id) => byId.get(id).correctAnswer);
      if (answers.includes(true)) expect(answers[0]).toBe(true);
    });
  });
});

test('lessons avoid three same answers in a row while the other is left', () => {
  const byId = new Map(items.map((it) => [Number(it.id), it]));
  LEVEL_KEYS.forEach((key) => {
    getLessons(items, key).forEach((lesson) => {
      const answers = lesson.itemIds.map((id) => byId.get(id).correctAnswer);
      for (let i = 2; i < answers.length; i += 1) {
        const run =
          answers[i] === answers[i - 1] && answers[i] === answers[i - 2];
        if (run) {
          expect(answers.slice(i).every((a) => a === answers[i])).toBe(true);
        }
      }
    });
  });
});

test('balancing keeps the same questions in a lesson', () => {
  const list = [
    { id: 1, correctAnswer: false },
    { id: 2, correctAnswer: false },
    { id: 3, correctAnswer: false },
    { id: 4, correctAnswer: true },
    { id: 5, correctAnswer: true }
  ];
  expect(balanceAnswers(list).map((it) => it.id)).toEqual([4, 1, 2, 5, 3]);
  const noAnswers = [{ id: 7 }, { id: 8 }];
  expect(balanceAnswers(noAnswers).map((it) => it.id)).toEqual([7, 8]);
});

test('the first lesson of a paid level is free to try', () => {
  const cfg = { freeLevels: ['beginner'] };
  expect(isLessonFree('beginner', 4, cfg)).toBe(true);
  expect(isLessonFree('intermediate', 0, cfg)).toBe(true);
  expect(isLessonFree('intermediate', 1, cfg)).toBe(false);
  expect(isLessonFree('advanced', 0, { ...cfg, freeLessonsPerLevel: 0 })).toBe(
    false
  );
});

test('lesson stars: all right, pass mark, or to redo', () => {
  expect(lessonStars(9, 9)).toBe(3);
  expect(lessonStars(7, 9)).toBe(2);
  expect(lessonStars(6, 9)).toBe(1);
  expect(lessonStars(5, 7)).toBe(2);
  expect(lessonStars(4, 7)).toBe(1);
  expect(lessonStars(0, 0)).toBe(0);
});

test('no lesson has the same answer for every question', () => {
  LEVEL_KEYS.forEach((key) => {
    getLessons(items, key).forEach((lesson) => {
      const answers = new Set(
        lesson.itemIds.map(
          (id) => items.find((it) => it.id === id).correctAnswer
        )
      );
      expect(answers.size).toBe(2);
    });
  });
});

test('a split theme shares its True and False answers between its parts', () => {
  const list = [];
  for (let i = 1; i <= 16; i += 1) {
    list.push({ id: i, correctAnswer: i <= 13 });
  }
  const parts = splitBalanced(list, 10);
  expect(parts.map((p) => p.length)).toEqual([8, 8]);
  const falses = parts.map((p) => p.filter((it) => !it.correctAnswer).length);
  expect(falses.sort()).toEqual([1, 2]);
  expect(
    parts
      .flat()
      .map((it) => it.id)
      .sort((a, b) => a - b)
  ).toEqual(list.map((it) => it.id));
});

test('lesson progress counts lessons from 2 stars and names the next one', () => {
  const lessons = getLessons(items, 'beginner');
  const first = lessons[0];
  const second = lessons[1];
  const progress = {
    lessons: {
      [first.id]: {
        completedAt: 1,
        bestCorrect: first.itemIds.length,
        total: first.itemIds.length
      },
      [second.id]: { completedAt: 1, bestCorrect: 1, total: 8 }
    },
    levels: {}
  };
  expect(levelLessonProgress(lessons, progress)).toEqual({
    done: 1,
    total: lessons.length,
    nextId: second.id
  });
  expect(nextStep(items, progress)).toEqual({
    kind: 'lesson',
    level: 'beginner',
    lessonId: second.id
  });
});

test('once every lesson is done the next step is the exam, then the next level', () => {
  const done = {};
  getLessons(items, 'beginner').forEach((lesson) => {
    done[lesson.id] = {
      completedAt: 1,
      bestCorrect: lesson.itemIds.length,
      total: lesson.itemIds.length
    };
  });
  expect(nextStep(items, { lessons: done, levels: {} })).toEqual({
    kind: 'exam',
    level: 'beginner',
    lessonId: ''
  });

  const passed = { lessons: {}, levels: { beginner: { examPassedAt: 1 } } };
  expect(nextStep(items, passed)).toEqual({
    kind: 'lesson',
    level: 'intermediate',
    lessonId: getLessons(items, 'intermediate')[0].id
  });
});

test('the path counts as started after any lesson, exam or lesson in progress', () => {
  expect(hasStarted({ lessons: {}, levels: {} })).toBe(false);
  expect(hasStarted(null)).toBe(false);
  expect(hasStarted({ lessons: { 'beginner:mixed': {} }, levels: {} })).toBe(
    true
  );
  expect(
    hasStarted({
      lessons: {},
      levels: {},
      current: { lessonId: 'beginner:mixed' }
    })
  ).toBe(true);
});

test('friend links require five unique free questions and a valid score', () => {
  const { parseDuel } = require('../logic/path-logic.js');
  const ids = getLevelItems(items, 'beginner')
    .slice(0, 5)
    .map((i) => i.id);
  const paid = getLevelItems(items, 'advanced')[0].id;
  const token = '1-' + ids.join('-');
  expect(parseDuel(items, token + '-0')).toEqual({ ids, score: 0 });
  expect(parseDuel(items, token + '-5')).toEqual({ ids, score: 5 });
  for (const invalid of [
    token + '-6',
    token + '-1x',
    token + '-0-0',
    '1-1-1-1-1-1-2',
    [1, paid, ...ids.slice(1), 2].join('-'),
    [1, 9999999, ...ids.slice(1), 2].join('-')
  ]) {
    expect(parseDuel(items, invalid)).toBeNull();
  }
});

test('topic badges count distinct historical successes, including retries', () => {
  const { topicBadges, getPrimaryTheme } = require('../logic/path-logic.js');
  const theme = 'Serving Rules';
  const pool = items.filter((i) => getPrimaryTheme(i) === theme);
  const stats = {};
  const badge = () => topicBadges(items, stats).find((b) => b.theme === theme);
  for (const i of pool.slice(0, 4)) stats[i.id] = { correctCount: 9 };
  stats[pool[4].id] = { correctCount: 0, wrongCount: 3 };
  expect(badge()).toEqual({ theme, count: 4, earned: false });
  stats[pool[4].id].correctCount++;
  expect(badge()).toEqual({ theme, count: 5, earned: true });
  expect(topicBadges(items, stats).filter((b) => b.earned)).toHaveLength(1);
});
