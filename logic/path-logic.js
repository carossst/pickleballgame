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
    '2026 Changes'
  ]);

  const MIXED_THEME = 'Mixed';

  const DEFAULTS = Object.freeze({
    lessonMin: 5,
    lessonMax: 10,
    examSize: 20,
    passRatio: 0.8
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
    return { lessonMin, lessonMax, examSize, passRatio };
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

    const groups = themed.slice();
    if (mixed.length > 0) groups.push({ theme: MIXED_THEME, list: mixed });

    const lessons = [];
    for (const group of groups) {
      const parts = splitEven(group.list, o.lessonMax);
      parts.forEach((part, index) => {
        lessons.push({
          id: `${level.key}:${slug(group.theme)}${parts.length > 1 ? `-${index + 1}` : ''}`,
          level: level.key,
          theme: group.theme,
          part: parts.length > 1 ? index + 1 : 0,
          parts: parts.length > 1 ? parts.length : 0,
          itemIds: part.map(itemId)
        });
      });
    }
    return lessons;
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
    buildExamIds,
    passMark,
    scoreExam,
    isLevelPassed,
    isLevelUnlocked,
    isLevelFree,
    countPassedLevels
  };
});
