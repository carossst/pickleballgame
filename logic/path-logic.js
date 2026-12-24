(function (root, factory) {
  'use strict';

  const api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
  root.WT_PathLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Learning path: three levels built from the existing difficulty tags.
  // Pure functions only (no DOM, no storage) so they can be unit-tested.

  const LEVELS = Object.freeze([
    Object.freeze({ key: 'beginner', tag: 'Easy' }),
    Object.freeze({ key: 'intermediate', tag: 'Intermediate' }),
    Object.freeze({ key: 'advanced', tag: 'Hard' })
  ]);

  const LEVEL_KEYS = Object.freeze(LEVELS.map((l) => l.key));

  const DIFFICULTY_TAGS = Object.freeze(['Easy', 'Intermediate', 'Hard']);
  const FORMAT_TAGS = Object.freeze(['Singles', 'Doubles', 'Tournament']);

  // Teaching order inside a level: score and serve first, then play.
  const THEME_ORDER = Object.freeze([
    'Score & Readiness',
    'Serving Rules',
    'Faults & Dead Ball',
    'Line Calls',
    'Court & Equipment',
    'Rally Situations',
    'The Net',
    'Non-Volley Zone',
    'Player Conduct & Apparel',
    '2027 Changes',
    '2026 Changes'
  ]);

  // Rule changes have lessons per year but share one badge, stored under the
  // first year's key so badges already earned are kept.
  const CHANGES_BADGE = '2026 Changes';
  const BADGE_THEMES = Object.freeze(
    THEME_ORDER.filter((theme) => theme !== '2027 Changes')
  );

  function badgeTheme(item) {
    const theme = getPrimaryTheme(item);
    return theme === '2027 Changes' ? CHANGES_BADGE : theme;
  }

  const MIXED_THEME = 'Mixed';

  const DEFAULTS = Object.freeze({
    lessonMin: 5,
    lessonMax: 10,
    examSize: 20,
    passRatio: 0.8,
    lessonPassRatio: 0.7,
    freeLessonsPerLevel: 1
  });

  function toInt(n, fallback) {
    const x = Number(n);
    if (!Number.isFinite(x)) return fallback;
    return Math.floor(x);
  }

  function readOptions(opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const lessonMin = Math.max(1, toInt(o.lessonMin, DEFAULTS.lessonMin));
    const lessonMax = Math.max(
      lessonMin,
      toInt(o.lessonMax, DEFAULTS.lessonMax)
    );
    const examSize = Math.max(1, toInt(o.examSize, DEFAULTS.examSize));
    const rawRatio = Number(o.passRatio);
    const passRatio =
      Number.isFinite(rawRatio) && rawRatio > 0 && rawRatio <= 1
        ? rawRatio
        : DEFAULTS.passRatio;
    const rawLessonRatio = Number(o.lessonPassRatio);
    const lessonPassRatio =
      Number.isFinite(rawLessonRatio) &&
      rawLessonRatio > 0 &&
      rawLessonRatio <= 1
        ? rawLessonRatio
        : DEFAULTS.lessonPassRatio;
    const freeLessonsPerLevel = Math.max(
      0,
      toInt(o.freeLessonsPerLevel, DEFAULTS.freeLessonsPerLevel)
    );
    return {
      lessonMin,
      lessonMax,
      examSize,
      passRatio,
      lessonPassRatio,
      freeLessonsPerLevel
    };
  }

  function getLevel(levelKey) {
    const key = String(levelKey || '').trim();
    for (const level of LEVELS) {
      if (level.key === key) return level;
    }
    return null;
  }

  function getLevelIndex(levelKey) {
    return LEVEL_KEYS.indexOf(String(levelKey || '').trim());
  }

  function itemTags(item) {
    return Array.isArray(item && item.tags) ? item.tags.map(String) : [];
  }

  function itemId(item) {
    const n = Number(item && item.id);
    return Number.isFinite(n) ? n : NaN;
  }

  function getLevelItems(items, levelKey) {
    const level = getLevel(levelKey);
    if (!level || !Array.isArray(items)) return [];
    return items
      .filter((it) => itemTags(it).includes(level.tag))
      .filter((it) => Number.isFinite(itemId(it)))
      .slice()
      .sort((a, b) => itemId(a) - itemId(b));
  }

  function getPrimaryTheme(item) {
    const tags = itemTags(item);
    for (const tag of tags) {
      if (DIFFICULTY_TAGS.includes(tag)) continue;
      if (FORMAT_TAGS.includes(tag)) continue;
      return tag;
    }
    return MIXED_THEME;
  }

  function themeRank(theme) {
    const i = THEME_ORDER.indexOf(theme);
    return i === -1 ? THEME_ORDER.length : i;
  }

  function slug(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Split a list into the fewest chunks of at most `max`, sizes as even as possible.
  function splitEven(list, max) {
    const count = Math.max(1, Math.ceil(list.length / max));
    const out = [];
    let start = 0;
    for (let i = 0; i < count; i += 1) {
      const size = Math.ceil((list.length - start) / (count - i));
      out.push(list.slice(start, start + size));
      start += size;
    }
    return out;
  }

  function answerKind(item) {
    if (item && item.correctAnswer === true) return 'true';
    if (item && item.correctAnswer === false) return 'false';
    return '';
  }

  function isTrueFalseList(list) {
    return list.every((it) => answerKind(it) !== '');
  }

  // Like splitEven, but each part gets its share of "True" and of "False"
  // answers, so a big theme with few "False" answers does not leave one part
  // with only "True" answers. Items keep their id order within each answer.
  function splitBalanced(list, max) {
    const even = splitEven(list, max);
    if (even.length < 2 || !isTrueFalseList(list)) return even;
    const trues = list.filter((it) => answerKind(it) === 'true');
    const falses = list.filter((it) => answerKind(it) === 'false');
    const sizes = even.map((part) => part.length);
    const exact = sizes.map((size) => (size * trues.length) / list.length);
    const quota = exact.map((x) => Math.floor(x));
    let left = trues.length - quota.reduce((a, b) => a + b, 0);
    const byRemainder = exact
      .map((x, i) => ({ i, r: x - Math.floor(x) }))
      .sort((a, b) => b.r - a.r || a.i - b.i);
    for (const { i } of byRemainder) {
      if (left <= 0) break;
      quota[i] += 1;
      left -= 1;
    }
    let t = 0;
    let f = 0;
    return sizes.map((size, i) => {
      const part = trues
        .slice(t, t + quota[i])
        .concat(falses.slice(f, f + size - quota[i]));
      t += quota[i];
      f += size - quota[i];
      return part.sort((a, b) => itemId(a) - itemId(b));
    });
  }

  function hasOneAnswerOnly(list) {
    if (list.length < 2 || !isTrueFalseList(list)) return false;
    return list.every((it) => answerKind(it) === answerKind(list[0]));
  }

  // The "Mixed" lesson gathers small themes, so all its answers can be the
  // same (8 "False" out of 8 feels like a trick). It then borrows a couple of
  // questions with the other answer from the themed group that has the most of
  // them, when that group keeps both answers and the same number of lessons.
  function borrowForMixed(mixed, themed, o) {
    if (!hasOneAnswerOnly(mixed)) return mixed;
    const want = answerKind(mixed[0]) === 'true' ? 'false' : 'true';
    const BORROW = 2;
    let best = null;
    for (const group of themed) {
      const others = group.list.filter((it) => answerKind(it) === want);
      const keep = group.list.length - BORROW;
      if (others.length - BORROW < 1) continue;
      if (keep < o.lessonMin) continue;
      if (
        Math.ceil(keep / o.lessonMax) !==
        Math.ceil(group.list.length / o.lessonMax)
      )
        continue;
      if (!best || others.length > best.others.length) best = { group, others };
    }
    if (!best) return mixed;
    const taken = best.others.slice(-BORROW);
    best.group.list = best.group.list.filter((it) => !taken.includes(it));
    return mixed.concat(taken).sort((a, b) => itemId(a) - itemId(b));
  }

  // Question order inside a lesson: open with a "True" question (a first
  // "False" feels like a trap), then alternate so that no answer comes three
  // times in a row while the other one is still left. Items keep their id order
  // within each answer. Lists without true/false answers keep their order.
  function balanceAnswers(list) {
    const trues = list.filter((it) => it && it.correctAnswer === true);
    const falses = list.filter((it) => it && it.correctAnswer === false);
    if (!trues.length || !falses.length) return list.slice();
    if (trues.length + falses.length !== list.length) return list.slice();

    const out = [trues.shift()];
    while (trues.length || falses.length) {
      const last = out[out.length - 1].correctAnswer;
      const prev = out.length > 1 ? out[out.length - 2].correctAnswer : null;
      const sameRun = prev === last;
      let pickTrue;
      if (!trues.length) pickTrue = false;
      else if (!falses.length) pickTrue = true;
      else if (sameRun) pickTrue = !last;
      else if (trues.length !== falses.length)
        pickTrue = trues.length > falses.length;
      else pickTrue = !last;
      out.push(pickTrue ? trues.shift() : falses.shift());
    }
    return out;
  }

  // Lessons of one level: one theme per lesson, small themes merged into a
  // "Mixed" lesson, big themes split evenly. Deterministic (sorted by id).
  function getLessons(items, levelKey, opts) {
    const o = readOptions(opts);
    const level = getLevel(levelKey);
    if (!level) return [];

    const byTheme = new Map();
    for (const it of getLevelItems(items, levelKey)) {
      const theme = getPrimaryTheme(it);
      if (!byTheme.has(theme)) byTheme.set(theme, []);
      byTheme.get(theme).push(it);
    }

    const themed = [];
    let mixed = [];
    for (const [theme, list] of byTheme.entries()) {
      if (theme !== MIXED_THEME && list.length >= o.lessonMin) {
        themed.push({ theme, list });
      } else {
        mixed = mixed.concat(list);
      }
    }

    themed.sort(
      (a, b) =>
        themeRank(a.theme) - themeRank(b.theme) ||
        a.theme.localeCompare(b.theme)
    );

    // A mixed lesson that is too short absorbs the smallest themed group.
    while (
      mixed.length > 0 &&
      mixed.length < o.lessonMin &&
      themed.length > 1
    ) {
      let smallest = 0;
      for (let i = 1; i < themed.length; i += 1) {
        if (themed[i].list.length < themed[smallest].list.length) smallest = i;
      }
      mixed = mixed.concat(themed[smallest].list);
      themed.splice(smallest, 1);
    }
    mixed.sort((a, b) => itemId(a) - itemId(b));
    mixed = borrowForMixed(mixed, themed, o);

    const groups = themed.slice();
    if (mixed.length > 0) groups.push({ theme: MIXED_THEME, list: mixed });

    const lessons = [];
    for (const group of groups) {
      const parts = splitBalanced(group.list, o.lessonMax);
      parts.forEach((part, index) => {
        lessons.push({
          id: `${level.key}:${slug(group.theme)}${parts.length > 1 ? `-${index + 1}` : ''}`,
          level: level.key,
          theme: group.theme,
          part: parts.length > 1 ? index + 1 : 0,
          parts: parts.length > 1 ? parts.length : 0,
          itemIds: balanceAnswers(part).map(itemId)
        });
      });
    }
    return lessons;
  }

  // Every lesson of one theme, from the easiest level to the hardest.
  function getThemeLessons(items, theme, opts) {
    if (!theme) return [];
    return LEVEL_KEYS.flatMap((key) =>
      getLessons(items, key, opts).filter((lesson) => lesson.theme === theme)
    );
  }

  // Exam: `examSize` distinct questions drawn at random from the level.
  function buildExamIds(items, levelKey, opts, randomFn) {
    const o = readOptions(opts);
    const rnd = typeof randomFn === 'function' ? randomFn : Math.random;
    const ids = getLevelItems(items, levelKey).map(itemId);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = ids[i];
      ids[i] = ids[j];
      ids[j] = tmp;
    }
    return ids.slice(0, Math.min(o.examSize, ids.length));
  }

  // Friend links are informal score comparisons, never ranked results.
  function parseDuel(items, token) {
    if (
      typeof token !== 'string' ||
      !/^1(?:-[1-9]\d{0,7}){5}-[0-5]$/.test(token)
    )
      return null;
    const parts = token.split('-').map(Number);
    const ids = parts.slice(1, 6);
    const free = new Set(getLevelItems(items, 'beginner').map(itemId));
    return new Set(ids).size === 5 && ids.every((id) => free.has(id))
      ? { ids, score: parts[6] }
      : null;
  }

  function topicBadges(items, stats) {
    const groups = new Map(BADGE_THEMES.map((theme) => [theme, new Set()]));
    for (const item of items) {
      const id = itemId(item);
      if (stats?.[id]?.correctCount > 0) groups.get(badgeTheme(item))?.add(id);
    }
    return BADGE_THEMES.map((theme) => {
      const count = Math.min(5, groups.get(theme).size);
      return { theme, count, earned: count === 5 };
    });
  }

  function passMark(total, opts) {
    const o = readOptions(opts);
    const t = Math.max(0, toInt(total, 0));
    return Math.ceil(t * o.passRatio - 1e-9);
  }

  function scoreExam(correct, total, opts) {
    const t = Math.max(0, toInt(total, 0));
    const c = Math.min(t, Math.max(0, toInt(correct, 0)));
    const needed = passMark(t, opts);
    return { correct: c, total: t, needed, passed: t > 0 && c >= needed };
  }

  // progress: { levels: { beginner: { examPassedAt }, ... } }
  function isLevelPassed(progress, levelKey) {
    const levels = progress && progress.levels ? progress.levels : {};
    const entry = levels[String(levelKey || '')];
    return !!(entry && Number(entry.examPassedAt) > 0);
  }

  // Beginner is always open. Each next level opens once the previous exam is
  // passed. Taking the beginner exam directly is the placement test.
  function isLevelUnlocked(progress, levelKey) {
    const index = getLevelIndex(levelKey);
    if (index < 0) return false;
    if (index === 0) return true;
    return isLevelPassed(progress, LEVEL_KEYS[index - 1]);
  }

  function isLevelFree(levelKey, freeLevels) {
    if (!Array.isArray(freeLevels)) return false;
    return freeLevels.map(String).includes(String(levelKey || ''));
  }

  // A level that is not free still lets everyone try its first lesson(s).
  function isLessonFree(levelKey, lessonIndex, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    if (isLevelFree(levelKey, o.freeLevels)) return true;
    const index = toInt(lessonIndex, -1);
    return index >= 0 && index < readOptions(o).freeLessonsPerLevel;
  }

  // Lesson result: 3 stars all right, 2 stars at the lesson pass mark,
  // 1 star below it (the lesson is worth redoing). 0 when nothing was played.
  function lessonPassMark(total, opts) {
    const o = readOptions(opts);
    const t = Math.max(0, toInt(total, 0));
    return Math.ceil(t * o.lessonPassRatio - 1e-9);
  }

  function lessonStars(correct, total, opts) {
    const t = Math.max(0, toInt(total, 0));
    if (t === 0) return 0;
    const c = Math.min(t, Math.max(0, toInt(correct, 0)));
    if (c === t) return 3;
    if (c >= lessonPassMark(t, opts)) return 2;
    return 1;
  }

  // A lesson counts as done from 2 stars (the lesson pass mark).
  function isLessonDone(progress, lesson, opts) {
    const lessons = progress && progress.lessons ? progress.lessons : {};
    const entry = lesson ? lessons[lesson.id] : null;
    if (!entry || !(Number(entry.completedAt) > 0)) return false;
    const total = toInt(entry.total, 0) || (lesson.itemIds || []).length;
    return lessonStars(entry.bestCorrect, total, opts) >= 2;
  }

  // { done, total, nextId }: nextId is the first lesson not done yet ('' when
  // every lesson of the level is done).
  function levelLessonProgress(lessons, progress, opts) {
    const list = Array.isArray(lessons) ? lessons : [];
    let done = 0;
    let nextId = '';
    for (const lesson of list) {
      if (isLessonDone(progress, lesson, opts)) done += 1;
      else if (!nextId) nextId = lesson.id;
    }
    return { done, total: list.length, nextId };
  }

  // Where "Continue" leads: the next lesson of the first open level not
  // passed yet, or its exam once every lesson is done. null when all is passed.
  function nextStep(items, progress, opts) {
    for (const key of LEVEL_KEYS) {
      if (isLevelPassed(progress, key)) continue;
      if (!isLevelUnlocked(progress, key)) return null;
      const lessons = getLessons(items, key, opts);
      const { nextId } = levelLessonProgress(lessons, progress, opts);
      if (nextId) return { kind: 'lesson', level: key, lessonId: nextId };
      return { kind: 'exam', level: key, lessonId: '' };
    }
    return null;
  }

  // True once the player has done anything in the path.
  function hasStarted(progress) {
    const p = progress && typeof progress === 'object' ? progress : {};
    return (
      Object.keys(p.lessons || {}).length > 0 ||
      Object.keys(p.levels || {}).length > 0 ||
      !!(p.current && p.current.lessonId)
    );
  }

  function countPassedLevels(progress) {
    return LEVEL_KEYS.filter((key) => isLevelPassed(progress, key)).length;
  }

  return {
    LEVELS,
    LEVEL_KEYS,
    THEME_ORDER,
    MIXED_THEME,
    DEFAULTS,
    getLevel,
    getLevelIndex,
    getLevelItems,
    getPrimaryTheme,
    getLessons,
    getThemeLessons,
    buildExamIds,
    parseDuel,
    topicBadges,
    badgeTheme,
    passMark,
    scoreExam,
    isLevelPassed,
    isLevelUnlocked,
    isLevelFree,
    isLessonFree,
    lessonPassMark,
    lessonStars,
    balanceAnswers,
    splitBalanced,
    isLessonDone,
    levelLessonProgress,
    nextStep,
    hasStarted,
    countPassedLevels
  };
});
