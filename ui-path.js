/* ui-path.js - Learning path screen (3 levels: lessons, level exams, placement).
   Runs in its own UI state (PATH). It never touches the ranked RUN mode, its
   chances, the x2 rule or the leaderboard. Answers are recorded in item stats
   so the existing Mistakes mode can be used for revision. */
(() => {
  'use strict';

  const Logic = window.WT_PathLogic;
  if (!Logic || typeof Logic.getLessons !== 'function') {
    throw new Error('WT_PathLogic is required before ui-path.js');
  }

  function getCfg(ui) {
    const lp = ui && ui.config && ui.config.learningPath;
    return lp && typeof lp === 'object' ? lp : {};
  }

  function getWording(ui) {
    const all =
      typeof window !== 'undefined' && window.WT_WORDING && typeof window.WT_WORDING === 'object'
        ? window.WT_WORDING
        : (ui && ui.wording) || {};
    return all.path && typeof all.path === 'object' ? all.path : {};
  }

  function getItems(ui) {
    const list = ui && ui._runtime && Array.isArray(ui._runtime.contentItems)
      ? ui._runtime.contentItems
      : [];
    return list;
  }

  function getItemById(ui, id) {
    const n = Number(id);
    const list = getItems(ui);
    for (const it of list) {
      if (Number(it && it.id) === n) return it;
    }
    return null;
  }

  function getProgress(ui) {
    try {
      if (ui.storage && typeof ui.storage.getLearningPath === 'function') {
        return ui.storage.getLearningPath();
      }
    } catch (_) {
      /* silent */
    }
    return { lessons: {}, levels: {} };
  }

  function isPremium(ui, helpers) {
    try {
      if (helpers && typeof helpers.isPremiumNow === 'function') {
        return helpers.isPremiumNow(ui.storage) === true;
      }
      return !!(ui.storage && ui.storage.isPremium && ui.storage.isPremium());
    } catch (_) {
      return false;
    }
  }

  function levelName(w, key) {
    const l = w.levels && w.levels[key];
    return String((l && l.name) || key);
  }

  function fill(template, vars) {
    return String(template || '').replace(/\{(\w+)\}/g, (m, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m
    );
  }

  function lessonTitle(w, lesson) {
    const themes = w.themes || {};
    const theme = String(themes[lesson.theme] || lesson.theme);
    if (lesson.parts > 1) {
      return fill(w.partTemplate, { theme, part: lesson.part, parts: lesson.parts });
    }
    return theme;
  }

  function findLesson(ui, lessonId) {
    const id = String(lessonId || '');
    const levelKey = id.split(':')[0];
    const lessons = Logic.getLessons(getItems(ui), levelKey, getCfg(ui));
    for (let i = 0; i < lessons.length; i += 1) {
      if (lessons[i].id === id) return { lesson: lessons[i], index: i, lessons };
    }
    return null;
  }

  // Can this level be played right now? 'ok' | 'locked' | 'full-access'
  function levelAccess(ui, levelKey, progress, helpers) {
    if (!Logic.isLevelUnlocked(progress, levelKey)) return 'locked';
    const free = Logic.isLevelFree(levelKey, getCfg(ui).freeLevels);
    if (!free && !isPremium(ui, helpers)) return 'full-access';
    return 'ok';
  }

  // Can this lesson be played right now? A level that needs full access
  // still lets everyone play its first lesson.
  // Lessons of the "New for" card skip the exams: the first one is free.
  function newsLessons(ui) {
    const cfg = getCfg(ui);
    return Logic.getThemeLessons(getItems(ui), String(cfg.newsTheme || ''), cfg);
  }

  function lessonAccess(ui, lesson, lessonIndex, progress, helpers) {
    const news = newsLessons(ui).findIndex((l) => l.id === lesson.id);
    if (news === 0 || (news > 0 && isPremium(ui, helpers))) return 'ok';
    const access = levelAccess(ui, lesson.level, progress, helpers);
    if (access !== 'full-access') return access;
    return Logic.isLessonFree(lesson.level, lessonIndex, getCfg(ui)) ? 'ok' : 'full-access';
  }

  function playSound(name) {
    try {
      if (window.WT_SFX && typeof window.WT_SFX.play === 'function') window.WT_SFX.play(name);
    } catch (_) {
      /* silent */
    }
  }

  // Confetti shows for a short moment after the result appears, so a later
  // re-render (storage update, language switch) does not throw them again.
  const CELEBRATE_MS = 3000;

  function now() {
    return Date.now();
  }

  function track(ui, name, extras) {
    try {
      if (
        window.WT_Analytics &&
        typeof window.WT_Analytics.trackFunnel === 'function' &&
        typeof window.WT_Analytics.inferUiContext === 'function'
      ) {
        window.WT_Analytics.trackFunnel(
          name,
          window.WT_Analytics.inferUiContext(ui, extras || {})
        );
      }
    } catch (_) {
      /* silent */
    }
  }

  function scrollTop() {
    try {
      window.scrollTo(0, 0);
    } catch (_) {
      /* silent */
    }
  }

  function states() {
    return (window.WT_ENUMS && window.WT_ENUMS.UI_STATES) || {};
  }

  // ============================================
  // Navigation
  // ============================================

  function open(ui, focusLevel) {
    const focus = Logic.getLevel(String(focusLevel || '')) ? String(focusLevel) : '';
    ui._path = focus ? { view: 'home', focus } : { view: 'home' };
    track(ui, 'path_open', { from_state: String(ui.state || '').toLowerCase() });
    if (ui.state === states().PATH) {
      ui.render();
    } else {
      ui.setState(states().PATH);
    }
    scrollTop();
  }

  function goHome(ui) {
    ui._path = { view: 'home' };
    ui.render();
    scrollTop();
  }

  // The lesson after this one: in the same level, or in the "New for" card
  // when the lesson was started from there.
  function followingLesson(ui, p) {
    const found = p ? findLesson(ui, p.lessonId) : null;
    if (!found) return null;
    const lessons = p.news ? newsLessons(ui) : found.lessons;
    const index = lessons.findIndex((l) => l.id === p.lessonId) + 1;
    return lessons[index] ? { lesson: lessons[index], index } : null;
  }

  function startLesson(ui, lessonId, helpers, fromNews) {
    const found = findLesson(ui, lessonId);
    if (!found) return goHome(ui);
    const news = !!(fromNews || (ui._path && ui._path.news && ui._path.lessonId === found.lesson.id));
    const progress = getProgress(ui);
    if (lessonAccess(ui, found.lesson, found.index, progress, helpers) !== 'ok') {
      return goHome(ui);
    }
    const saved = savedLesson(ui, progress, found.lesson);
    const answers = saved ? saved.answers.map((a) => ({ id: a.id, picked: a.picked, isCorrect: a.isCorrect })) : [];
    ui._path = {
      view: 'quiz',
      kind: 'lesson',
      level: found.lesson.level,
      lessonId: found.lesson.id,
      news,
      ids: found.lesson.itemIds.slice(),
      index: answers.length,
      answers,
      feedback: null
    };
    track(ui, 'lesson_start', {
      level: found.lesson.level,
      lesson: found.lesson.id,
      resumed: saved ? 'yes' : 'no'
    });
    if (ui.state !== states().PATH) ui.setState(states().PATH);
    // Left on the last answer: the lesson only needs its result.
    if (answers.length >= ui._path.ids.length) {
      finishLesson(ui);
    } else {
      ui.render();
    }
    scrollTop();
  }

  // The answers of this lesson saved when it was left midway, or null.
  // A saved lesson whose questions no longer match is dropped.
  function savedLesson(ui, progress, lesson) {
    const cur = progress?.drafts?.[lesson.id] || progress?.current;
    if (!cur || cur.lessonId !== lesson.id) return null;
    const same =
      Array.isArray(cur.ids) &&
      cur.ids.length === lesson.itemIds.length &&
      cur.ids.every((id, i) => Number(id) === Number(lesson.itemIds[i]));
    if (!same) {
      clearCurrent(ui, lesson.id);
      return null;
    }
    return Array.isArray(cur.answers) && cur.answers.length > 0 ? cur : null;
  }

  function clearCurrent(ui, id) {
    try {
      if (ui.storage && typeof ui.storage.clearLearningPathCurrent === 'function') {
        ui.storage.clearLearningPathCurrent(id);
      }
    } catch (_) {
      /* silent */
    }
  }

  // "Continue": the lesson left midway, else the next lesson to do. When the
  // next step is an exam or needs full access, the path page shows it.
  function continuePath(ui, helpers) {
    const progress = getProgress(ui);
    const cur = progress.current;
    const fromSaved = cur ? findLesson(ui, cur.lessonId) : null;
    if (fromSaved && lessonAccess(ui, fromSaved.lesson, fromSaved.index, progress, helpers) === 'ok') {
      return startLesson(ui, fromSaved.lesson.id, helpers);
    }
    const step = Logic.nextStep(getItems(ui), progress, getCfg(ui));
    if (step && step.kind === 'lesson') {
      const found = findLesson(ui, step.lessonId);
      if (found && lessonAccess(ui, found.lesson, found.index, progress, helpers) === 'ok') {
        return startLesson(ui, found.lesson.id, helpers);
      }
    }
    return open(ui);
  }

  function startExam(ui, levelKey, helpers) {
    const key = String(levelKey || '');
    if (!Logic.getLevel(key)) return goHome(ui);
    const progress = getProgress(ui);
    if (levelAccess(ui, key, progress, helpers) !== 'ok') return goHome(ui);

    const ids = Logic.buildExamIds(getItems(ui), key, getCfg(ui));
    if (!ids.length) return goHome(ui);

    ui._path = {
      view: 'quiz',
      kind: 'exam',
      level: key,
      lessonId: '',
      ids,
      index: 0,
      answers: [],
      feedback: null
    };
    const beginnerLessonsDone = Object.keys(progress.lessons || {}).filter((id) =>
      id.indexOf('beginner:') === 0
    ).length;
    track(ui, 'exam_start', {
      level: key,
      placement: key === 'beginner' && beginnerLessonsDone === 0 ? 'yes' : 'no'
    });
    if (ui.state !== states().PATH) ui.setState(states().PATH);
    else ui.render();
    scrollTop();
  }

  function badges(ui) {
    return Logic.topicBadges(getItems(ui), ui.storage?.getStatsByItem?.() || {});
  }

  function invitation(ui) {
    const search = window.location?.search || '';
    if (!search) return null;
    const params = new URLSearchParams(search);
    if (!params.has('duel')) return null;
    return Logic.parseDuel(getItems(ui), params.get('duel')) || { invalid: true };
  }

  function showPathView(ui, model) {
    ui._path = model;
    if (ui.state === states().PATH) ui.render();
    else ui.setState(states().PATH);
    scrollTop();
  }

  function startDuel(ui, accept) {
    const invite = accept ? invitation(ui) : null;
    if (accept && (!invite || invite.invalid)) return;
    const ids = invite ? invite.ids : Logic.buildExamIds(getItems(ui), 'beginner', { examSize: 5 });
    if (ids.length !== 5) return;
    showPathView(ui, {
      view: 'quiz', kind: 'duel', lessonId: 'duel', ids,
      match: accept ? window.WT_Friends?.fromURL() : '',
      opponent: invite?.score, index: 0, answers: [], feedback: null
    });
  }

  function duelURL(p) {
    const url = new URL(locale() === 'fr' ? './fr.html' : './index.html', window.location.href);
    url.searchParams.set('duel', [1, ...p.ids, p.correct].join('-'));
    if (p.publicId) url.searchParams.set('match',p.publicId);
    return url.href;
  }

  async function shareDuel(ui, copy) {
    const p = ui._path;
    if (p?.view !== 'result' || p.kind !== 'duel') return;
    const w = getWording(ui);
    window.WT_Friends?.prepare(p);
    const url = duelURL(p);
    const status = document.getElementById('wt-duel-status');
    const field = document.getElementById('wt-duel-link');
    if (!status || !field) return;
    field.value = url;
    const follow = () => {
      const sync = document.getElementById('wt-sync');
      if (sync) {
        sync.dataset.out = p.publicId || '';
        sync.textContent = p.publicId ? w.friendSync : w.friendUnavailable;
      }
      window.WT_Friends?.enqueue(p,'create');
      if(p.publicId) window.WT_Friends?.alerts.offer();
    };
    try {
      if (!copy && navigator.share) {
        await navigator.share({ text: fill(w.duelMessage, { score: p.correct }), url });
      } else {
        await navigator.clipboard.writeText(url);
        status.textContent = w.duelCopied;
      }
      follow();
    } catch (err) {
      if (err?.name === 'AbortError') return;
      follow();
      field.hidden = false;
      field.focus();
      field.select();
      status.textContent = w.duelManual;
    }
  }

  // The rule-changes badge covers every year, so it has its own name.
  function badgeLabel(w, theme) {
    return String(w.badgeThemes?.[theme] || w.themes?.[theme] || theme);
  }

  function renderCollection(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const list = badges(ui);
    const earned = list.filter(b => b.earned).length;
    const label = (b) => esc(badgeLabel(w, b.theme));
    const rows = list.map(b => `
      <li class="wt-medal${b.earned ? ' is-earned' : ''}">
        <span class="wt-medal-icon" aria-hidden="true">${starIcon(b.earned)}</span>
        <div><strong>${label(b)}</strong>
          <span>${b.earned ? esc(w.badgeEarned) : b.count + ' / 5'}</span>
          <progress max="5" value="${b.count}" aria-label="${label(b)}"></progress>
        </div>
      </li>`).join('');
    return `<div class="wt-container" data-wt-state="path"><div class="wt-card wt-path">
      <button type="button" class="wt-text-action" data-action="path-collection-back">${esc(ui._path.previous ? w.backResult : w.backHome)}</button>
      <h1 class="wt-path__title">${esc(w.badges)} · ${earned}/${list.length}</h1>
      <p class="wt-path__intro">${esc(w.badgesIntro)}</p>
      <ul class="wt-medals">${rows}</ul>
      <button class="wt-btn wt-btn--secondary" data-action="path-open">${esc(w.backToLevels)}</button>
    </div></div>`;
  }

  function duelActions(p, w, esc) {
    return `<button class="wt-btn wt-btn--primary" data-action="path-duel-share">${esc(w.duelShare)}</button>
      <button class="wt-btn wt-btn--secondary" data-action="path-duel-copy">${esc(w.duelCopy)}</button>
      <input id="wt-duel-link" hidden readonly aria-label="${esc(w.duelCopy)}" value="${esc(duelURL(p))}">
      <span id="wt-duel-status" role="status"></span>
      <span id="wt-sync" role="status" data-match="${esc(p.match || '')}" data-out="${esc(p.publicId || '')}">${esc(window.WT_Friends?.message(p.publicId || p.match) || '')}</span>
      <div id="wt-push-invite"></div>
      <button class="wt-text-action" data-action="path-history">${esc(w.friendHistory)}</button>
      <button class="wt-text-action" data-action="path-duel-start">${esc(w.duelNew)}</button>
      <button class="wt-text-action" data-action="go-home">${esc(w.backHome)}</button>`;
  }

  function answer(ui, picked) {
    const p = ui._path;
    if (!p || p.view !== 'quiz' || p.feedback) return;
    const id = p.ids[p.index];
    const item = getItemById(ui, id);
    if (!item) return;

    if (p.kind === 'duel' && p.index === 0) window.WT_Friends?.capture(p);
    const isCorrect = picked === (item.correctAnswer === true);
    const theme = Logic.badgeTheme(item);
    if (isCorrect && !ui.storage?.getItemStats?.(id)?.correctCount &&
        badges(ui).some(b => b.theme === theme && b.count === 4)) {
      p.newBadges = [...(p.newBadges || []), theme];
    }
    p.answers.push({ id, picked, isCorrect });
    if (p.kind === 'duel' && p.match && p.answers.length === p.ids.length) {
      window.WT_Friends?.enqueue(p,'finish');
    }

    if (p.kind !== 'exam') {
      p.feedback = { id, picked, isCorrect };
      playSound(isCorrect ? 'correct' : 'wrong');
      try {
        if (window.WT_PlayFx && typeof window.WT_PlayFx.note === 'function') {
          let streak = 0;
          for (let i = p.answers.length - 1; i >= 0 && p.answers[i].isCorrect; i -= 1) streak += 1;
          window.WT_PlayFx.note({ correct: isCorrect, streak, key: `${p.lessonId}:${p.index}` });
        }
      } catch (_) {
        /* silent */
      }
      // Keep the lesson so far, so leaving does not lose it.
      try {
        if (p.kind === 'lesson' && ui.storage && typeof ui.storage.saveLearningPathCurrent === 'function') {
          ui.storage.saveLearningPathCurrent({ lessonId: p.lessonId, ids: p.ids, answers: p.answers });
        }
      } catch (_) {
        /* silent */
      }
    } else {
      // A second tap on the newly rendered question must not submit it.
      p.unlockAt = Date.now() + 350;
      p.index += 1;
      if (p.index >= p.ids.length) finishExam(ui);
    }

    // recordAnswer saves and re-renders through onStorageUpdated: state first.
    try {
      if (ui.storage && typeof ui.storage.recordAnswer === 'function') {
        ui.storage.recordAnswer(id, isCorrect);
      }
    } catch (_) {
      /* silent */
    }
    ui.render();
    if (p.kind === 'exam' && ui._path === p && typeof document !== 'undefined' && document.querySelectorAll) {
      scrollTop();
      const index = p.index;
      window.setTimeout(() => {
        if (ui._path !== p || p.index !== index) return;
        p.unlockAt = 0;
        document.querySelectorAll('[data-wt-path-kind="exam"] .wt-choice').forEach(btn => { btn.disabled = false; });
      }, 350);
    }
  }

  function next(ui) {
    const p = ui._path;
    if (!p || p.view !== 'quiz' || p.kind === 'exam' || !p.feedback) return;
    p.feedback = null;
    p.index += 1;
    if (p.index >= p.ids.length) {
      if (p.kind === 'review' || p.kind === 'duel') {
        p.view = 'result';
        p.correct = p.answers.filter(a => a.isCorrect).length;
        p.total = p.ids.length;
        ui.render();
      } else finishLesson(ui);
    } else {
      ui.render();
    }
    scrollTop();
  }

  function finishLesson(ui) {
    const p = ui._path;
    const correct = p.answers.filter((a) => a.isCorrect).length;
    const total = p.ids.length;
    const stars = Logic.lessonStars(correct, total, getCfg(ui));
    ui._path = {
      view: 'result',
      news: p.news,
      kind: 'lesson',
      level: p.level,
      lessonId: p.lessonId,
      correct,
      total,
      stars,
      needed: Logic.lessonPassMark(total, getCfg(ui)),
      celebrateUntil: stars === 3 ? now() + CELEBRATE_MS : 0,
      newBadges: p.newBadges,
      answers: p.answers
    };
    if (stars >= 2) playSound('win');
    track(ui, 'lesson_complete', {
      level: p.level,
      lesson: p.lessonId,
      score: `${correct}/${total}`,
      stars: String(stars)
    });
    try {
      if (ui.storage && typeof ui.storage.recordLearningPathLesson === 'function') {
        ui.storage.recordLearningPathLesson(p.lessonId, correct, total);
      }
    } catch (_) {
      /* silent */
    }
    ui.render();
  }

  function finishExam(ui) {
    const p = ui._path;
    const correct = p.answers.filter((a) => a.isCorrect).length;
    const score = Logic.scoreExam(correct, p.ids.length, getCfg(ui));
    const wasPassed = Logic.isLevelPassed(getProgress(ui), p.level);
    ui._path = {
      view: 'result',
      kind: 'exam',
      level: p.level,
      lessonId: '',
      correct: score.correct,
      total: score.total,
      needed: score.needed,
      passed: score.passed,
      firstPass: score.passed && !wasPassed,
      newBadges: p.newBadges,
      celebrateUntil: score.passed ? now() + CELEBRATE_MS : 0,
      answers: p.answers
    };
    if (score.passed) playSound('win');
    track(ui, score.passed ? 'exam_pass' : 'exam_fail', {
      level: p.level,
      score: `${score.correct}/${score.total}`,
      first_pass: score.passed && !wasPassed ? 'yes' : 'no'
    });
    try {
      if (ui.storage && typeof ui.storage.recordLearningPathExam === 'function') {
        ui.storage.recordLearningPathExam(p.level, score.correct, score.total, score.passed);
      }
    } catch (_) {
      /* silent */
    }
    scrollTop();
  }

  function examInProgress(ui) {
    const p = ui._path;
    return ui.state === states().PATH && p?.view === 'quiz' && p.kind === 'exam' && p.answers.length > 0;
  }

  function canLeave(ui) {
    if (!examInProgress(ui)) return true;
    const msg = String(getWording(ui).leaveConfirm || '').trim();
    return !msg || typeof window.confirm !== 'function' || window.confirm(msg);
  }

  function leave(ui) {
    const p = ui._path;
    if (p && p.view === 'certificate') saveCertName(ui);
    // A lesson is kept and can be resumed; only an exam is lost when left.
    if (canLeave(ui)) goHome(ui);
  }

  // ============================================
  // Certificate (all three levels passed)
  // ============================================

  function locale() {
    try {
      if (window.WT_I18N && typeof window.WT_I18N.getLocale === 'function') {
        return String(window.WT_I18N.getLocale() || 'en').toLowerCase() === 'fr' ? 'fr' : 'en';
      }
    } catch (_) {
      /* silent */
    }
    return 'en';
  }

  function allPassed(progress) {
    return Logic.LEVEL_KEYS.every((key) => Logic.isLevelPassed(progress, key));
  }

  function certName(ui) {
    const p = ui._path;
    if (p && typeof p.certName === 'string') return p.certName;
    const progress = getProgress(ui);
    return typeof progress.certName === 'string' ? progress.certName : '';
  }

  function saveCertName(ui) {
    const p = ui._path;
    if (!p || typeof p.certName !== 'string') return;
    try {
      if (ui.storage && typeof ui.storage.setLearningPathCertName === 'function') {
        ui.storage.setLearningPathCertName(p.certName);
      }
    } catch (_) {
      /* silent */
    }
  }

  function certData(ui) {
    const progress = getProgress(ui);
    const entry = (progress.levels && progress.levels.advanced) || {};
    const total = Number(entry.examTotal) || Number(getCfg(ui).examSize) || Logic.DEFAULTS.examSize;
    return {
      correct: Number(entry.bestExamCorrect) || 0,
      total,
      passedAt: Number(entry.examPassedAt) || 0
    };
  }

  function formatDate(ms) {
    if (!ms) return '';
    try {
      return new Date(ms).toLocaleDateString(locale() === 'fr' ? 'fr-FR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (_) {
      return '';
    }
  }

  function openCertificate(ui) {
    if (!allPassed(getProgress(ui))) return goHome(ui);
    ui._path = { view: 'certificate', certName: certName(ui) };
    track(ui, 'certificate_view', {});
    ui.render();
    scrollTop();
  }

  function setShareStatus(text) {
    try {
      const el = document.getElementById('wt-path-cert-status');
      if (el) el.textContent = String(text || '');
    } catch (_) {
      /* silent */
    }
  }

  async function shareCertificate(ui) {
    const w = getWording(ui);
    const data = certData(ui);
    const cfg = (ui && ui.config) || window.WT_CONFIG || {};
    const urls = (cfg.identity && cfg.identity.appUrlsByLocale) || {};
    const base = String(urls[locale()] || (cfg.identity && cfg.identity.appUrl) || '').trim();
    const url = base ? `${base}${base.indexOf('?') >= 0 ? '&' : '?'}wt-source=certificate` : '';
    const text = fill(w.certificateShareTemplate, { correct: data.correct, total: data.total, url }).trim();
    if (!text) return;
    track(ui, 'certificate_share', {});
    let done = '';
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ text });
        done = 'shared';
      } else if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        done = 'copied';
      }
    } catch (err) {
      // Closing the share sheet is not a failure.
      if (err && err.name === 'AbortError') return;
      done = '';
    }
    if (done === 'copied') setShareStatus(w.certificateCopied);
    else if (!done) setShareStatus(w.certificateShareFailed);
  }

  function printCertificate(ui) {
    track(ui, 'certificate_print', {});
    try {
      if (typeof window.print === 'function') window.print();
    } catch (_) {
      /* silent */
    }
  }

  // The name field updates the certificate as the player types. It is saved
  // when the field is left or a button is pressed: saving re-renders the
  // screen, which would close the keyboard in the middle of a word.
  let certUi = null;
  let certListening = false;
  function listenCertName(ui) {
    certUi = ui;
    if (certListening || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
    certListening = true;
    document.addEventListener('input', (e) => {
      const t = e && e.target;
      if (!t || t.id !== 'wt-path-cert-input' || !certUi || !certUi._path) return;
      certUi._path.certName = String(t.value || '').slice(0, 60);
      const nameEl = document.getElementById('wt-path-cert-name');
      if (nameEl) nameEl.textContent = certUi._path.certName.trim();
    });
    document.addEventListener('change', (e) => {
      const t = e && e.target;
      if (!t || t.id !== 'wt-path-cert-input' || !certUi) return;
      const ui = certUi;
      setTimeout(() => saveCertName(ui), 300);
    });
  }

  function nextLesson(ui, helpers) {
    const p = ui._path;
    const following = followingLesson(ui, p);
    if (following) return startLesson(ui, following.lesson.id, helpers, p.news);
    return goHome(ui);
  }

  // Returns true when the action was handled here.
  function handleAction(ui, action, el, helpers) {
    const target = el && typeof el.getAttribute === 'function' ? el : null;
    if (target?.disabled || (target && action.startsWith('path-answer-') && ui._path?.unlockAt > Date.now())) return true;
    switch (action) {
      case 'path-push-test':
      case 'path-push-on':
      case 'path-push-off':
      case 'path-push-later':
        window.WT_Friends.alerts.action(action.slice('path-push-'.length));
        return true;
      case 'path-history':
        showPathView(ui, { view:'history' });
        window.WT_Friends.sync(true);
        return true;
      case 'path-refresh':
        window.WT_Friends.sync(true);
        return true;
      case 'path-match-copy':
        window.WT_Friends.copy(target.getAttribute('data-match'));
        return true;
      case 'path-badges':
        showPathView(ui, { view: 'badges', previous: ui.state === states().PATH && ui._path?.view === 'result' ? ui._path : null });
        return true;
      case 'path-collection-back':
        if (ui._path?.previous) showPathView(ui, ui._path.previous);
        else ui.setState(states().LANDING);
        return true;
      case 'path-guide-later':
        window.WT_Friends.alerts.action('guide-later');
        return true;
      case 'path-guide-setup':
        showPathView(ui, {view:'history'});
        window.WT_Friends.sync(true);
        requestAnimationFrame(() => {
          const settings = document.querySelector('.wt-alert-settings');
          if (!settings) return;
          settings.open = true;
          settings.querySelector('button')?.focus();
          settings.scrollIntoView({block:'nearest'});
        });
        return true;
      case 'path-duel-start':
        if (window.WT_Friends?.alerts?.beforeDuel?.(target)) return true;
        startDuel(ui, false);
        return true;
      case 'path-guide-play':
        window.WT_Friends.alerts.action('guide-skip');
        startDuel(ui, false);
        return true;
      case 'path-duel-accept':
        startDuel(ui, action === 'path-duel-accept');
        return true;
      case 'path-duel-share':
      case 'path-duel-copy':
        shareDuel(ui, action === 'path-duel-copy');
        return true;
      case 'path-open':
        open(ui, target ? target.getAttribute('data-path-level') : '');
        return true;
      case 'path-continue':
        continuePath(ui, helpers);
        return true;
      case 'path-home':
        leave(ui);
        return true;
      case 'path-start-lesson':
        startLesson(ui, target ? target.getAttribute('data-path-lesson') : '', helpers);
        return true;
      case 'path-news':
        startLesson(ui, target ? target.getAttribute('data-path-lesson') : '', helpers, true);
        return true;
      case 'path-placement':
        startExam(ui, 'beginner', helpers);
        return true;
      case 'path-start-exam':
        startExam(ui, target ? target.getAttribute('data-path-level') : '', helpers);
        return true;
      case 'path-answer-true':
        answer(ui, true);
        return true;
      case 'path-answer-false':
        answer(ui, false);
        return true;
      case 'path-review': {
        const result = ui._path;
        if (result?.view !== 'result') return true;
        const ids = result.answers.filter(a => !a.isCorrect).map(a => a.id);
        if (!ids.length) return true;
        ui._path = { view: 'quiz', kind: 'review', ids, index: 0, answers: [], level: result.level, lessonId: 'review' };
        ui.render();
        scrollTop();
        return true;
      }
      case 'path-next':
        next(ui);
        return true;
      case 'path-next-lesson':
        nextLesson(ui, helpers);
        return true;
      case 'path-certificate':
        openCertificate(ui);
        return true;
      case 'path-print':
        saveCertName(ui);
        printCertificate(ui);
        return true;
      case 'path-share-certificate':
        saveCertName(ui);
        shareCertificate(ui);
        return true;
      default:
        return false;
    }
  }


  // ============================================
  // Home page summary (read by the landing screen)
  // ============================================

  // Where each level stands and what the main button should do next.
  // next.kind: 'lesson' | 'exam' | 'paid' | 'done'
  function homeModel(ui, helpers) {
    const w = getWording(ui);
    const cfg = getCfg(ui);
    const items = getItems(ui);
    const progress = getProgress(ui);
    const started = Logic.hasStarted(progress);

    let currentKey = '';
    const levels = Logic.LEVEL_KEYS.map((key, index) => {
      const passed = Logic.isLevelPassed(progress, key);
      const access = levelAccess(ui, key, progress, helpers);
      const lp = Logic.levelLessonProgress(Logic.getLessons(items, key, cfg), progress, cfg);
      const lv = (progress.levels && progress.levels[key]) || null;
      if (!passed && access !== 'locked' && !currentKey) currentKey = key;
      return {
        key,
        index,
        name: levelName(w, key),
        passed,
        access,
        free: Logic.isLevelFree(key, cfg.freeLevels),
        done: lp.done,
        total: lp.total,
        examCorrect: lv && lv.examAttempts > 0 ? Number(lv.bestExamCorrect) || 0 : null,
        examTotal: lv && lv.examTotal ? Number(lv.examTotal) : Number(cfg.examSize) || Logic.DEFAULTS.examSize
      };
    });
    levels.forEach((l) => {
      l.current = l.key === currentKey;
    });

    let next = { kind: 'done', level: '' };
    const cur = progress.current;
    const fromSaved = cur ? findLesson(ui, cur.lessonId) : null;
    if (fromSaved && lessonAccess(ui, fromSaved.lesson, fromSaved.index, progress, helpers) === 'ok') {
      next = { kind: 'lesson', level: fromSaved.lesson.level, title: lessonTitle(w, fromSaved.lesson), levelName: levelName(w, fromSaved.lesson.level) };
    } else {
      const step = Logic.nextStep(items, progress, cfg);
      if (step && step.kind === 'lesson') {
        const found = findLesson(ui, step.lessonId);
        next = found && lessonAccess(ui, found.lesson, found.index, progress, helpers) === 'ok'
          ? { kind: 'lesson', level: step.level, title: lessonTitle(w, found.lesson), levelName: levelName(w, step.level) }
          : { kind: 'paid', level: step.level, levelName: levelName(w, step.level) };
      } else if (step && step.kind === 'exam') {
        next = levelAccess(ui, step.level, progress, helpers) === 'ok'
          ? { kind: 'exam', level: step.level, levelName: levelName(w, step.level) }
          : { kind: 'paid', level: step.level, levelName: levelName(w, step.level) };
      }
    }

    const collection = badges(ui);
    return { started, levels, next, premium: isPremium(ui, helpers),
      invitation: invitation(ui), badgeCount: collection.filter(b => b.earned).length,
      badgeTotal: collection.length };
  }

  // ============================================
  // Rendering
  // ============================================

  function starIcon(earned) {
    return `<svg class="wt-icon" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" stroke-linejoin="round" fill="${earned ? 'currentColor' : 'none'}"><path d="m10 1.5 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.9-5.2 2.9 1-5.9-4.3-4.2 5.9-.8z"/></svg>`;
  }

  function starsHtml(w, esc, stars) {
    const n = Math.max(0, Math.min(3, Number(stars) || 0));
    const visible = starIcon(true).repeat(n) + starIcon(false).repeat(3 - n);
    return `<span class="wt-path-stars" aria-hidden="true">${visible}</span><span class="sr-only">${esc(fill(w.starsLabelTemplate, { stars: n }))}</span>`;
  }

  function renderLessonRow(ui, h, lesson, progress, access, isNext) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const title = `<span class="wt-path-lesson__title">${esc(lessonTitle(w, lesson))}</span>`;
    if (access !== 'ok') {
      return `
        <li>
          <button type="button" class="wt-path-lesson is-paid" data-action="open-paywall">
            ${title}
            <span class="wt-path-lesson__meta">${esc(String(w.lessonPaidLabel || ''))}</span>
          </button>
        </li>
      `;
    }
    const done = progress.lessons && progress.lessons[lesson.id];
    const played = !!(done && done.completedAt > 0);
    const total = played ? done.total || lesson.itemIds.length : lesson.itemIds.length;
    const stars = played ? Logic.lessonStars(done.bestCorrect, total, getCfg(ui)) : 0;
    const cur = progress.drafts?.[lesson.id] || progress.current;
    const resumeAt =
      cur && cur.lessonId === lesson.id && cur.ids.length === lesson.itemIds.length && cur.ids.every((id,i) => Number(id) === Number(lesson.itemIds[i]))
        ? cur.answers.length
        : 0;
    let meta = '';
    let state = '';
    if (resumeAt > 0) {
      state = ' is-resume';
      meta = esc(fill(w.resumeTemplate, { n: resumeAt, total: lesson.itemIds.length }));
    } else if (!played) {
      meta = esc(fill(w.lessonSizeTemplate, { count: lesson.itemIds.length }));
    } else if (stars >= 2) {
      state = ' is-done';
      meta = `${starsHtml(w, esc, stars)} ${esc(fill(w.lessonDoneTemplate, { correct: done.bestCorrect, total }))}`;
    } else {
      state = ' is-redo';
      meta = esc(fill(w.lessonRedoTemplate, { correct: done.bestCorrect, total }));
    }
    if (isNext) {
      state += ' is-next';
      meta = `<span class="wt-path-lesson__badge">${esc(String(w.nextBadge || ''))}</span> ${meta}`;
    }
    return `
      <li>
        <button type="button" class="wt-path-lesson${state}" data-action="path-start-lesson" data-path-lesson="${esc(lesson.id)}"${isNext ? ' aria-current="step"' : ''}>
          ${title}
          <span class="wt-path-lesson__meta">${meta}</span>
        </button>
      </li>
    `;
  }

  function levelProgressHtml(w, esc, lessons, progress, cfg) {
    const lp = Logic.levelLessonProgress(lessons, progress, cfg);
    if (!lp.total) return { html: '', nextId: '' };
    const pct = Math.round((lp.done / lp.total) * 100);
    const label = fill(w.progressTemplate, { done: lp.done, total: lp.total });
    return {
      nextId: lp.nextId,
      html: `
        <span class="wt-path-level__progress">
          <span class="wt-progress" role="img" aria-label="${esc(label)}"><span class="wt-progress__fill" style="width:${pct}%"></span></span>
          <span class="wt-path-level__count" aria-hidden="true">${esc(label)}</span>
        </span>
      `
    };
  }

  // Rule changes of the year, one small card above the levels. The same
  // lessons as in the levels, so progress and badge are shared. One line is
  // left once they are all done.
  function renderNews(ui, h, progress) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const lessons = newsLessons(ui);
    if (!lessons.length) return '';
    const { done, total, nextId } = Logic.levelLessonProgress(lessons, progress, getCfg(ui));
    const title = `<h2 class="wt-path-news__title">${esc(String(w.newsTitle || ''))}</h2>`;
    if (!nextId) {
      return `<section class="wt-path-news is-done">${title}<span class="wt-path-level__badge">${esc(String(w.passedBadge || ''))}</span></section>`;
    }
    const index = lessons.findIndex((l) => l.id === nextId);
    const paid = lessonAccess(ui, lessons[index], index, progress, h) !== 'ok';
    const size = (list) => list.reduce((n, l) => n + l.itemIds.length, 0);
    const started = done > 0 || lessons.some((l) => progress.lessons?.[l.id] || progress.drafts?.[l.id]);
    const line = paid
      ? fill(w.newsPaidLine, { count: size(lessons.slice(index)) })
      : fill(w.newsLine, { count: size(lessons) });
    const label = paid ? w.fullAccessCta : started ? w.newsContinue : w.newsStart;
    return `
      <section class="wt-path-news">
        ${title}
        <p class="wt-path-level__note">${esc(line)}${done ? ` ${esc(fill(w.progressTemplate, { done, total }))}.` : ''}</p>
        <button type="button" class="wt-btn wt-btn--secondary" ${paid ? 'data-action="open-paywall"' : `data-action="path-news" data-path-lesson="${esc(nextId)}"`}>${esc(String(label || ''))}</button>
      </section>
    `;
  }

  function renderHome(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const cfg = getCfg(ui);
    const items = getItems(ui);
    const progress = getProgress(ui);

    // The level to show open: the first one not passed yet that can be played.
    let focusKey = '';
    const asked = ui._path && ui._path.focus ? String(ui._path.focus) : '';
    if (asked && Logic.isLevelUnlocked(progress, asked)) focusKey = asked;
    for (const key of focusKey ? [] : Logic.LEVEL_KEYS) {
      if (!Logic.isLevelPassed(progress, key) && Logic.isLevelUnlocked(progress, key)) {
        focusKey = key;
        break;
      }
    }

    const levelsHtml = Logic.LEVEL_KEYS.map((key, index) => {
      const name = levelName(w, key);
      const line = String((w.levels && w.levels[key] && w.levels[key].line) || '');
      const passed = Logic.isLevelPassed(progress, key);
      const access = levelAccess(ui, key, progress, h);
      const levelProgress = (progress.levels && progress.levels[key]) || null;

      let bodyHtml = '';
      let progressHtml = '';
      if (access === 'locked') {
        const prev = Logic.LEVEL_KEYS[index - 1] || '';
        bodyHtml = `<p class="wt-path-level__note">${esc(fill(w.lockedTemplate, { level: levelName(w, prev) }))}</p>`;
      } else if (access === 'full-access') {
        const lessons = Logic.getLessons(items, key, cfg);
        const lp = levelProgressHtml(w, esc, lessons, progress, cfg);
        progressHtml = lp.html;
        const lessonsHtml = lessons
          .map((lesson, i) => {
            const a = lessonAccess(ui, lesson, i, progress, h);
            return renderLessonRow(ui, h, lesson, progress, a, a === 'ok' && lesson.id === lp.nextId);
          })
          .join('');
        bodyHtml = `
          <p class="wt-path-level__label">${esc(String(w.lessonsLabel || ''))}</p>
          <ol class="wt-path-lessons">${lessonsHtml}</ol>
          <p class="wt-path-level__note">${esc(String(w.fullAccessLine || ''))}</p>
          <button type="button" class="wt-btn wt-btn--secondary" data-action="open-paywall">${esc(String(w.fullAccessCta || ''))}</button>
        `;
      } else {
        const lessons = Logic.getLessons(items, key, cfg);
        const lp = levelProgressHtml(w, esc, lessons, progress, cfg);
        progressHtml = lp.html;
        const lessonsHtml = lessons
          .map((lesson) => renderLessonRow(ui, h, lesson, progress, 'ok', !passed && lesson.id === lp.nextId))
          .join('');

        const examSize = Math.min(
          Logic.getLevelItems(items, key).length,
          Number(cfg.examSize) > 0 ? Math.floor(Number(cfg.examSize)) : Logic.DEFAULTS.examSize
        );
        const needed = Logic.passMark(examSize, cfg);
        const bestHtml = levelProgress && levelProgress.examAttempts > 0
          ? `<p class="wt-path-exam__best">${esc(fill(w.examBestTemplate, { correct: levelProgress.bestExamCorrect, total: levelProgress.examTotal || examSize }))}</p>`
          : '';

        bodyHtml = `
          <p class="wt-path-level__label">${esc(String(w.lessonsLabel || ''))}</p>
          <ol class="wt-path-lessons">${lessonsHtml}</ol>
          <div class="wt-path-exam">
            <p class="wt-path-exam__title">${esc(String(w.examTitle || ''))}</p>
            <p class="wt-path-exam__line">${esc(fill(w.examLineTemplate, { size: examSize, needed }))}</p>
            ${bestHtml}
            <button type="button" class="wt-btn ${passed ? 'wt-btn--secondary' : 'wt-btn--primary'}" data-action="path-start-exam" data-path-level="${esc(key)}">${esc(String(w.examCta || ''))}</button>
          </div>
        `;
      }

      // A level passed by its exam alone would read "Lessons done: 0 of 10"
      // next to "Passed": show the exam score instead.
      if (passed && levelProgress && levelProgress.bestExamCorrect > 0) {
        const lp = Logic.levelLessonProgress(Logic.getLessons(items, key, cfg), progress, cfg);
        if (lp.done < lp.total) {
          progressHtml = `<span class="wt-path-level__progress"><span class="wt-path-level__count">${esc(fill(w.examBestTemplate, { correct: levelProgress.bestExamCorrect, total: levelProgress.examTotal || cfg.examSize || Logic.DEFAULTS.examSize }))}</span></span>`;
        }
      }

      const badge = passed
        ? `<span class="wt-path-level__badge">${esc(String(w.passedBadge || ''))}</span>`
        : '';
      const isOpen = key === focusKey || (access === 'locked' ? false : !focusKey && index === 0);

      return `
        <details class="wt-path-level${access === 'locked' ? ' is-locked' : ''}${passed ? ' is-passed' : ''}"${isOpen ? ' open' : ''}>
          <summary class="wt-path-level__summary">
            <span class="wt-path-level__name">${esc(`${index + 1}. ${name}`)}</span>
            ${badge}
            <span class="wt-path-level__line">${esc(line)}</span>
            ${progressHtml}
          </summary>
          <div class="wt-path-level__body">${bodyHtml}</div>
        </details>
      `;
    }).join('');

    const showPlacement = !Logic.isLevelPassed(progress, 'beginner');
    const certHtml = allPassed(progress)
      ? `
          <div class="wt-path-cert-ready">
            <p class="wt-path-cert-ready__line">${esc(String(w.certificateReadyLine || ''))}</p>
            <button type="button" class="wt-btn wt-btn--primary" data-action="path-certificate">${esc(String(w.certificateCta || ''))}</button>
          </div>`
      : '';

    return `
      <div class="wt-container" data-wt-state="path">
        <div class="wt-card wt-path">
          <div class="wt-path__top">
            <button type="button" class="wt-text-action" data-action="go-home">${esc(String(w.backHome || ''))}</button>
          </div>
          <h1 class="wt-path__title">${esc(String(w.title || ''))}</h1>
          <p class="wt-path__intro">${esc(String(w.intro || ''))}</p>
          ${showPlacement ? `<p class="wt-path__placement">${esc(String(w.placement || ''))}<br><button type="button" class="wt-text-action" data-action="path-placement">${esc(w.placementCta || w.examCta)}</button></p>` : ''}
          ${certHtml}
          ${renderNews(ui, h, progress)}
          <div class="wt-path-levels">${levelsHtml}</div>
        </div>
      </div>
    `;
  }

  function renderExplanation(ui, h, item) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const text = String((item && item.explanationShort) || '').trim();
    if (!text) return '';

    let diagram = '';
    try {
      diagram = window.WT_Court && item.diagram !== false
        ? window.WT_Court.svgFor(
            h.extractTagsFromItem(item),
            String(document.documentElement.lang || '').slice(0, 2),
            item.diagram,
            String(item.question || '')
          )
        : '';
    } catch (_) {
      diagram = '';
    }

    const label = String(w.ruleLabel || '').trim();
    return `<p class="wt-explanation">${diagram}${label ? `<span class="wt-explanation__label">${esc(label)}</span>` : ''}${h.formatExplanationForDisplay(text, ui.config, String(item.question || ''))}</p>`;
  }

  function answerLabel(w, value) {
    return String(value ? w.trueLabel : w.falseLabel || '')
      .replace(/^[^\p{L}]+/u, '')
      .trim();
  }

  function renderQuiz(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const p = ui._path;
    const id = p.ids[p.index];
    const item = getItemById(ui, id);
    if (!item) {
      ui._path = { view: 'home' };
      return renderHome(ui, h);
    }

    let context = '';
    if (p.kind === 'lesson') {
      const found = findLesson(ui, p.lessonId);
      context = fill(w.lessonContextTemplate, {
        level: levelName(w, p.level),
        lesson: found ? lessonTitle(w, found.lesson) : ''
      });
    } else {
      context = p.kind === 'duel'
        ? (p.opponent == null ? w.duel : fill(w.duelTarget, { score: p.opponent }))
        : p.kind === 'review' ? w.reviewTitleShort : fill(w.examContextTemplate, { level: levelName(w, p.level) });
    }

    const counter = fill(w.counterTemplate, { n: p.index + 1, total: p.ids.length });
    const pct = Math.round((p.index / Math.max(1, p.ids.length)) * 100);

    // Neutral theme picture while the player thinks (same as the main game).
    let artHtml = '';
    try {
      artHtml =
        !p.feedback && window.WT_Court && typeof window.WT_Court.questionArt === 'function'
          ? window.WT_Court.questionArt(
              typeof h.extractTagsFromItem === 'function' ? h.extractTagsFromItem(item) : [],
              String(document.documentElement.lang || '').slice(0, 2),
              item.diagram,
              String(item.question || '')
            )
          : '';
    } catch (_) {
      artHtml = '';
    }

    const lock = p.unlockAt > Date.now() ? ' disabled' : '';
    const questionHtml = `
      ${artHtml}
      <div class="wt-terms-box">
        <div class="wt-term-row"><span id="wt-question-text" role="heading" aria-level="1" class="wt-term-word">${esc(String(item.question || ''))}</span></div>
      </div>
    `;

    let lowerHtml = '';
    if (p.feedback) {
      const ok = p.feedback.isCorrect === true;
      const isLast = p.index + 1 >= p.ids.length;
      lowerHtml = `
        <div class="wt-feedback ${ok ? 'wt-feedback--ok' : 'wt-feedback--bad'}" role="status" aria-live="polite">
          <strong class="wt-feedback-title">${esc(String(ok ? w.correctTitle : w.wrongTitle || ''))}</strong>
          <div class="wt-feedback__learn-line">${esc(fill(w.answerTemplate, { answer: answerLabel(w, item.correctAnswer === true) }))}</div>
        </div>
        ${renderExplanation(ui, h, item)}
        <div class="wt-actions wt-modal-actions wt-modal-actions--lg">
          <button type="button" class="wt-btn wt-btn--primary" data-action="path-next">${esc(String((isLast ? w.seeResult : w.next) || ''))}</button>
        </div>
      `;
    } else {
      lowerHtml = `
        <div class="wt-answer-zone">
          <div class="wt-choices" role="group" aria-label="${esc(counter)}">
            <button type="button" class="wt-choice wt-choice--same" data-action="path-answer-true"${lock}>${esc(String(w.trueLabel || ''))}</button>
            <button type="button" class="wt-choice wt-choice--diff" data-action="path-answer-false"${lock}>${esc(String(w.falseLabel || ''))}</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="wt-container" data-wt-state="playing" data-wt-path-kind="${esc(p.kind)}">
        <div class="wt-card wt-path-quiz">
          <div class="wt-path-quiz__top">
            <button type="button" class="wt-text-action" data-action="${p.kind === 'duel' ? 'go-home' : 'path-home'}">${esc(p.kind === 'duel' ? w.backHome : String(w.backToLevels || ''))}</button>
            <span class="wt-path-quiz__counter">${esc(counter)}</span>
          </div>
          <p class="wt-path-quiz__context">${esc(context)}</p>
          <div class="wt-progress" role="img" aria-label="${esc(counter)}"><span class="wt-progress__fill" style="width:${pct}%"></span></div>
          ${p.kind === 'duel' && !p.index && !p.feedback && window.WT_Friends ? window.WT_Friends.nickname(p,esc) : ''}
          ${questionHtml}
          ${lowerHtml}
        </div>
      </div>
    `;
  }

  function renderMistakes(ui, h, answers, collapsed) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const wrong = (answers || []).filter((a) => !a.isCorrect);
    if (!wrong.length) {
      return `<p class="wt-path-review__none">${esc(String(w.reviewNone || ''))}</p>`;
    }
    const rows = wrong
      .map((a) => {
        const item = getItemById(ui, a.id);
        if (!item) return '';
        return `
          <li class="wt-path-review__item">
            <p class="wt-path-review__question">${esc(String(item.question || ''))}</p>
            <p class="wt-path-review__answer">${esc(fill(w.yourAnswerTemplate, { answer: answerLabel(w, a.picked) }))} · ${esc(fill(w.answerTemplate, { answer: answerLabel(w, item.correctAnswer === true) }))}</p>
            ${renderExplanation(ui, h, item)}
          </li>
        `;
      })
      .join('');
    if (collapsed) {
      const toggle = wrong.length === 1
        ? String(w.reviewToggleOne || '')
        : fill(w.reviewToggleTemplate, { count: wrong.length });
      return `
        <details class="wt-path-review-toggle">
          <summary class="wt-path-review-toggle__summary">${esc(toggle)}</summary>
          <ol class="wt-path-review">${rows}</ol>
        </details>
      `;
    }
    return `
      <h2 class="wt-path-review__title">${esc(String(w.reviewTitle || ''))}</h2>
      <ol class="wt-path-review">${rows}</ol>
    `;
  }

  function breakdown(ui, h, answers) {
    const w = getWording(ui);
    const topics = new Map();
    for (const a of answers || []) {
      const item = getItemById(ui, a.id);
      if (!item) continue;
      const key = Logic.getPrimaryTheme(item);
      const t = topics.get(key) || { label: w.themes?.[key] || key, correct: 0, total: 0 };
      t.total++;
      if (a.isCorrect) t.correct++;
      topics.set(key, t);
    }
    const rows = [...topics.values()].sort((a,b) => a.correct/a.total - b.correct/b.total);
    if (!rows.length) return '';
    return `<section class="wt-breakdown"><h2>${h.escapeHtml(w.breakdown || '')}</h2>${rows.map(t =>
      `<div><span>${h.escapeHtml(t.label)}</span><strong>${t.correct === t.total ? h.escapeHtml(w.perfectTopic || '') + ' · ' : ''}${t.correct}/${t.total}</strong>
       <progress aria-label="${h.escapeHtml(t.label)}" value="${t.correct}" max="${t.total}"></progress></div>`
    ).join('')}</section>`;
  }

  function renderResult(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const p = ui._path;
    let title = '';
    let line = '';
    let actions = '';

    let starsLine = '';

    if (p.kind === 'duel') {
      const other = p.opponent;
      title = other == null ? w.duel : p.correct > other ? w.duelWon : p.correct === other ? w.duelTie : w.duelLost;
      line = other == null ? fill(w.duelScore, { score: p.correct }) : fill(w.duelScores, { mine: p.correct, other });
      actions = duelActions(p, w, esc);
    } else if (p.kind === 'review') {
      title = w.reviewTitleShort;
      line = p.correct + '/' + p.total;
      actions = `<button type="button" class="wt-btn wt-btn--secondary" data-action="path-home">${esc(w.backToLevels)}</button>`;
    } else if (p.kind === 'lesson') {
      const following = followingLesson(ui, p);
      const progress = getProgress(ui);
      const canNext = !!(
        following &&
        lessonAccess(ui, following.lesson, following.index, progress, h) === 'ok'
      );
      const stars = Number(p.stars) || Logic.lessonStars(p.correct, p.total, getCfg(ui));
      const vars = { correct: p.correct, total: p.total, needed: p.needed || Logic.lessonPassMark(p.total, getCfg(ui)) };
      starsLine = `<p class="wt-path-result__stars">${starsHtml(w, esc, stars)}</p>`;
      const retryBtn = (cls) =>
        `<button type="button" class="${cls}" data-action="path-start-lesson" data-path-lesson="${esc(p.lessonId)}">${esc(String(w.retryLessonCta || ''))}</button>`;
      const nextBtn = (cls) =>
        `<button type="button" class="${cls}" data-action="path-next-lesson">${esc(String(w.nextLessonCta || ''))}</button>`;
      const backBtn = (cls) =>
        `<button type="button" class="${cls}" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>`;
      const duelBtn = w.lessonDuelCta
        ? `<button type="button" class="wt-btn wt-btn--secondary" data-action="path-duel-start">${esc(String(w.lessonDuelCta))}</button>`
        : '';
      if (stars >= 2) {
        title = String((stars === 3 ? w.lessonPerfectTitle : w.lessonPassTitle) || '');
        line = fill(w.lessonDoneLineTemplate, vars);
        actions = canNext
          ? `${nextBtn('wt-btn wt-btn--primary')}${duelBtn}${backBtn('wt-text-action')}${retryBtn('wt-text-action')}`
          : `${backBtn('wt-btn wt-btn--primary')}${duelBtn}${retryBtn('wt-text-action')}`;
      } else {
        title = String(w.lessonRedoTitle || '');
        line = fill(w.lessonRedoLineTemplate, vars);
        actions = `${retryBtn('wt-btn wt-btn--primary')}${canNext ? nextBtn('wt-btn wt-btn--secondary') : ''}${backBtn(canNext ? 'wt-text-action' : 'wt-btn wt-btn--secondary')}`;
      }
    } else if (p.passed) {
      const index = Logic.getLevelIndex(p.level);
      const nextKey = Logic.LEVEL_KEYS[index + 1] || '';
      title = fill(w.examPassTitleTemplate, { level: levelName(w, p.level) });
      if (nextKey) {
        const nextName = levelName(w, nextKey);
        const nextLessons = Logic.getLessons(getItems(ui), nextKey, getCfg(ui));
        const first = nextLessons[0] || null;
        const fullAccess = levelAccess(ui, nextKey, getProgress(ui), h) === 'full-access';
        line = fill(fullAccess ? w.examPassTryLineTemplate : w.examPassLineTemplate, {
          correct: p.correct,
          total: p.total,
          next: nextName
        });
        actions = `
          ${first ? `<button type="button" class="wt-btn wt-btn--primary" data-action="path-start-lesson" data-path-lesson="${esc(first.id)}">${esc(fill(w.startLevelCtaTemplate, { level: nextName }))}</button>` : ''}
          <button type="button" class="wt-btn ${first ? 'wt-btn--secondary' : 'wt-btn--primary'}" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
        `;
      } else {
        line = fill(w.examPassLastLineTemplate, { correct: p.correct, total: p.total });
        actions = allPassed(getProgress(ui))
          ? `
          <button type="button" class="wt-btn wt-btn--primary" data-action="path-certificate">${esc(String(w.certificateCta || ''))}</button>
          <button type="button" class="wt-btn wt-btn--secondary" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
        `
          : `<button type="button" class="wt-btn wt-btn--primary" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>`;
      }
    } else {
      title = String(w.examFailTitle || '');
      line = fill(w.examFailLineTemplate, { correct: p.correct, total: p.total, needed: p.needed });
      actions = `
        <button type="button" class="wt-btn wt-btn--primary" data-action="path-start-exam" data-path-level="${esc(p.level)}">${esc(String(w.retakeExamCta || ''))}</button>
        <button type="button" class="wt-btn wt-btn--secondary" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
      `;
    }

    let stateClass = '';
    if (p.kind === 'duel') stateClass = p.correct > (p.opponent ?? 4) ? ' is-passed' : '';
    else if (p.kind === 'review') stateClass = p.correct === p.total ? ' is-passed' : ' is-redo';
    else if (p.kind === 'exam') stateClass = p.passed ? ' is-passed' : ' is-failed';
    else stateClass = (Number(p.stars) || 0) >= 2 ? ' is-passed' : ' is-redo';
    const confetti = Number(p.celebrateUntil) > now()
      ? `<div class="wt-end-confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`
      : '';

    return `
      <div class="wt-container" data-wt-state="path">
        <div class="wt-card wt-path-result${stateClass}${p.kind === 'duel' ? ' wt-duel-result' : ''}">
          ${confetti}
          <h1 class="wt-path__title">${esc(title)}</h1>
          ${p.kind === 'duel' ? `<div class="wt-duel-grid" aria-hidden="true">${p.answers.map(a => `<span class="${a.isCorrect ? '' : 'miss'}">${window.WT_ICONS.renderIcon(a.isCorrect ? 'check' : 'x')}</span>`).join('')}</div>` : ''}
          ${starsLine}
          <p class="wt-path-result__line">${esc(line)}</p>
          ${p.kind === 'duel' ? `<p class="wt-duel-note">${esc(w.duelIntro)}</p>` : ''}
          <div class="wt-path-result__actions">${actions}</div>
          ${(p.newBadges || []).map(key => `<p class="wt-earned" role="status">${esc(w.badgeNew)} · ${esc(badgeLabel(w, key))}</p>`).join('')}
          <button class="wt-text-action" data-action="path-badges">${esc(w.badgesView || '')}</button>
          ${breakdown(ui, h, p.answers)}
          ${p.correct < p.total ? `<button type="button" class="wt-btn wt-btn--secondary" data-action="path-review">${esc(w.reviewCta || '')} · ${p.total - p.correct}</button>` : ''}
          ${renderMistakes(ui, h, p.answers, p.kind === 'lesson')}
        </div>
      </div>
    `;
  }

  function renderCertificate(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    if (!allPassed(getProgress(ui))) {
      ui._path = { view: 'home' };
      return renderHome(ui, h);
    }
    listenCertName(ui);
    const data = certData(ui);
    const name = certName(ui);
    const date = formatDate(data.passedAt);
    return `
      <div class="wt-container" data-wt-state="path">
        <div class="wt-card wt-path wt-path-cert-wrap">
          <div class="wt-path__top wt-path-noprint">
            <button type="button" class="wt-text-action" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
          </div>
          <div class="wt-path-cert-field wt-path-noprint">
            <label class="wt-path-cert-field__label" for="wt-path-cert-input">${esc(String(w.certificateNameLabel || ''))}</label>
            <input id="wt-path-cert-input" class="wt-input wt-path-cert-field__input" type="text" maxlength="60" autocomplete="name"
              placeholder="${esc(String(w.certificateNamePlaceholder || ''))}" value="${esc(name)}">
            <p class="wt-path-cert-field__note">${esc(String(w.certificateNameNote || ''))}</p>
          </div>
          <article class="wt-path-cert" aria-label="${esc(String(w.certificateKicker || ''))}">
            <p class="wt-path-cert__kicker">${esc(String(w.certificateKicker || ''))}</p>
            <h1 class="wt-path-cert__title">${esc(String(w.certificateHeading || ''))}</h1>
            <p class="wt-path-cert__name" id="wt-path-cert-name">${esc(name.trim())}</p>
            <p class="wt-path-cert__line">${esc(String(w.certificateLevelsLine || ''))}</p>
            <p class="wt-path-cert__score">${esc(fill(w.certificateScoreTemplate, { correct: data.correct, total: data.total }))}</p>
            ${date ? `<p class="wt-path-cert__date">${esc(fill(w.certificateDateTemplate, { date }))}</p>` : ''}
            <p class="wt-path-cert__by">${esc(String(w.certificateBy || ''))}</p>
            <p class="wt-path-cert__disclaimer">${esc(String(w.certificateDisclaimer || ''))}</p>
          </article>
          <div class="wt-path-result__actions wt-path-noprint">
            <button type="button" class="wt-btn wt-btn--primary" data-action="path-share-certificate">${esc(String(w.certificateShareCta || ''))}</button>
            <button type="button" class="wt-btn wt-btn--secondary" data-action="path-print">${esc(String(w.certificatePrintCta || ''))}</button>
          </div>
          <p class="wt-path-cert__status wt-path-noprint" id="wt-path-cert-status" role="status"></p>
        </div>
      </div>
    `;
  }

  function render(ui, helpers) {
    const h = helpers || {};
    if (
      typeof h.escapeHtml !== 'function' ||
      typeof h.formatExplanationForDisplay !== 'function' ||
      typeof h.extractTagsFromItem !== 'function'
    ) {
      throw new Error('WT_UI_Path helpers missing');
    }
    if (!ui._path || typeof ui._path !== 'object') ui._path = { view: 'home' };
    const view = ui._path.view;
    if (view === 'history') return window.WT_Friends.render(h.escapeHtml,ui._path.match);
    if (view === 'badges') return renderCollection(ui, h);
    if (view === 'quiz') return renderQuiz(ui, h);
    if (view === 'result') return renderResult(ui, h);
    if (view === 'certificate') return renderCertificate(ui, h);
    return renderHome(ui, h);
  }

  function openNotification(ui) {
    const url=new URL(window.location.href);
    const match=url.searchParams.get('duelResult');
    if(!/^[a-f0-9-]{36}$/.test(match) || ui.state!==states().LANDING) return;
    url.searchParams.delete('duelResult');
    history.replaceState(history.state,'',url.href);
    showPathView(ui,{view:'history',match});
    window.WT_Friends.sync(true);
  }
  window.WT_UI_Path = { openNotification, open, render, handleAction, homeModel, canLeave, examInProgress };
})();
