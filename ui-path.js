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

  function open(ui) {
    ui._path = { view: 'home' };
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

  function startLesson(ui, lessonId, helpers) {
    const found = findLesson(ui, lessonId);
    if (!found) return goHome(ui);
    const progress = getProgress(ui);
    if (levelAccess(ui, found.lesson.level, progress, helpers) !== 'ok') {
      return goHome(ui);
    }
    ui._path = {
      view: 'quiz',
      kind: 'lesson',
      level: found.lesson.level,
      lessonId: found.lesson.id,
      ids: found.lesson.itemIds.slice(),
      index: 0,
      answers: [],
      feedback: null
    };
    track(ui, 'lesson_start', { level: found.lesson.level, lesson: found.lesson.id });
    if (ui.state !== states().PATH) ui.setState(states().PATH);
    else ui.render();
    scrollTop();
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

  function answer(ui, picked) {
    const p = ui._path;
    if (!p || p.view !== 'quiz' || p.feedback) return;
    const id = p.ids[p.index];
    const item = getItemById(ui, id);
    if (!item) return;

    const isCorrect = picked === (item.correctAnswer === true);
    p.answers.push({ id, picked, isCorrect });

    if (p.kind === 'lesson') {
      p.feedback = { id, picked, isCorrect };
    } else {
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
  }

  function next(ui) {
    const p = ui._path;
    if (!p || p.view !== 'quiz' || p.kind !== 'lesson' || !p.feedback) return;
    p.feedback = null;
    p.index += 1;
    if (p.index >= p.ids.length) {
      finishLesson(ui);
    } else {
      ui.render();
    }
    scrollTop();
  }

  function finishLesson(ui) {
    const p = ui._path;
    const correct = p.answers.filter((a) => a.isCorrect).length;
    const total = p.ids.length;
    ui._path = {
      view: 'result',
      kind: 'lesson',
      level: p.level,
      lessonId: p.lessonId,
      correct,
      total,
      answers: p.answers
    };
    track(ui, 'lesson_complete', {
      level: p.level,
      lesson: p.lessonId,
      score: `${correct}/${total}`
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
      answers: p.answers
    };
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

  function leave(ui) {
    const p = ui._path;
    if (p && p.view === 'quiz' && Array.isArray(p.answers) && p.answers.length > 0) {
      const msg = String(getWording(ui).leaveConfirm || '').trim();
      if (msg && typeof confirm === 'function' && !confirm(msg)) return;
    }
    goHome(ui);
  }

  function nextLesson(ui, helpers) {
    const p = ui._path;
    const found = p ? findLesson(ui, p.lessonId) : null;
    if (!found) return goHome(ui);
    const following = found.lessons[found.index + 1];
    if (following) return startLesson(ui, following.id, helpers);
    return goHome(ui);
  }

  // Returns true when the action was handled here.
  function handleAction(ui, action, el, helpers) {
    const target = el && typeof el.getAttribute === 'function' ? el : null;
    switch (action) {
      case 'path-open':
        open(ui);
        return true;
      case 'path-home':
        leave(ui);
        return true;
      case 'path-start-lesson':
        startLesson(ui, target ? target.getAttribute('data-path-lesson') : '', helpers);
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
      case 'path-next':
        next(ui);
        return true;
      case 'path-next-lesson':
        nextLesson(ui, helpers);
        return true;
      default:
        return false;
    }
  }

  // ============================================
  // Rendering
  // ============================================

  function renderHome(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const cfg = getCfg(ui);
    const items = getItems(ui);
    const progress = getProgress(ui);

    // The level to show open: the first one not passed yet that can be played.
    let focusKey = '';
    for (const key of Logic.LEVEL_KEYS) {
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
      if (access === 'locked') {
        const prev = Logic.LEVEL_KEYS[index - 1] || '';
        bodyHtml = `<p class="wt-path-level__note">${esc(fill(w.lockedTemplate, { level: levelName(w, prev) }))}</p>`;
      } else if (access === 'full-access') {
        bodyHtml = `
          <p class="wt-path-level__note">${esc(String(w.fullAccessLine || ''))}</p>
          <button type="button" class="wt-btn wt-btn--secondary" data-action="open-paywall">${esc(String(w.fullAccessCta || ''))}</button>
        `;
      } else {
        const lessons = Logic.getLessons(items, key, cfg);
        const lessonsHtml = lessons
          .map((lesson) => {
            const done = progress.lessons && progress.lessons[lesson.id];
            const meta = done && done.completedAt > 0
              ? fill(w.lessonDoneTemplate, { correct: done.bestCorrect, total: done.total || lesson.itemIds.length })
              : fill(w.lessonSizeTemplate, { count: lesson.itemIds.length });
            return `
              <li>
                <button type="button" class="wt-path-lesson${done && done.completedAt > 0 ? ' is-done' : ''}" data-action="path-start-lesson" data-path-lesson="${esc(lesson.id)}">
                  <span class="wt-path-lesson__title">${esc(lessonTitle(w, lesson))}</span>
                  <span class="wt-path-lesson__meta">${esc(meta)}</span>
                </button>
              </li>
            `;
          })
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
          </summary>
          <div class="wt-path-level__body">${bodyHtml}</div>
        </details>
      `;
    }).join('');

    const showPlacement = !Logic.isLevelPassed(progress, 'beginner');

    return `
      <div class="wt-container" data-wt-state="path">
        <div class="wt-card wt-path">
          <div class="wt-path__top">
            <button type="button" class="wt-text-action" data-action="go-home">${esc(String(w.backHome || ''))}</button>
          </div>
          <h1 class="wt-path__title">${esc(String(w.title || ''))}</h1>
          <p class="wt-path__intro">${esc(String(w.intro || ''))}</p>
          ${showPlacement ? `<p class="wt-path__placement">${esc(String(w.placement || ''))}</p>` : ''}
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
            String(document.documentElement.lang || '').slice(0, 2)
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
      context = fill(w.examContextTemplate, { level: levelName(w, p.level) });
    }

    const counter = fill(w.counterTemplate, { n: p.index + 1, total: p.ids.length });
    const pct = Math.round((p.index / Math.max(1, p.ids.length)) * 100);

    const questionHtml = `
      <div class="wt-terms-box">
        <div class="wt-term-row"><span id="wt-question-text" class="wt-term-word">${esc(String(item.question || ''))}</span></div>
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
            <button type="button" class="wt-choice wt-choice--same" data-action="path-answer-true">${esc(String(w.trueLabel || ''))}</button>
            <button type="button" class="wt-choice wt-choice--diff" data-action="path-answer-false">${esc(String(w.falseLabel || ''))}</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="wt-container" data-wt-state="playing" data-wt-path-kind="${esc(p.kind)}">
        <div class="wt-card wt-path-quiz">
          <div class="wt-path-quiz__top">
            <button type="button" class="wt-text-action" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
            <span class="wt-path-quiz__counter">${esc(counter)}</span>
          </div>
          <p class="wt-path-quiz__context">${esc(context)}</p>
          <div class="wt-progress" role="img" aria-label="${esc(counter)}"><span class="wt-progress__fill" style="width:${pct}%"></span></div>
          ${questionHtml}
          ${lowerHtml}
        </div>
      </div>
    `;
  }

  function renderMistakes(ui, h, answers) {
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
    return `
      <h2 class="wt-path-review__title">${esc(String(w.reviewTitle || ''))}</h2>
      <ol class="wt-path-review">${rows}</ol>
    `;
  }

  function renderResult(ui, h) {
    const w = getWording(ui);
    const esc = h.escapeHtml;
    const p = ui._path;
    let title = '';
    let line = '';
    let actions = '';

    if (p.kind === 'lesson') {
      const found = findLesson(ui, p.lessonId);
      const hasNext = !!(found && found.lessons[found.index + 1]);
      title = String(w.lessonDoneTitle || '');
      line = fill(w.lessonDoneLineTemplate, { correct: p.correct, total: p.total });
      actions = `
        ${hasNext ? `<button type="button" class="wt-btn wt-btn--primary" data-action="path-next-lesson">${esc(String(w.nextLessonCta || ''))}</button>` : ''}
        <button type="button" class="wt-btn ${hasNext ? 'wt-btn--secondary' : 'wt-btn--primary'}" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
        <button type="button" class="wt-text-action" data-action="path-start-lesson" data-path-lesson="${esc(p.lessonId)}">${esc(String(w.retryLessonCta || ''))}</button>
      `;
    } else if (p.passed) {
      const index = Logic.getLevelIndex(p.level);
      const nextKey = Logic.LEVEL_KEYS[index + 1] || '';
      title = fill(w.examPassTitleTemplate, { level: levelName(w, p.level) });
      line = nextKey
        ? fill(w.examPassLineTemplate, { correct: p.correct, total: p.total, next: levelName(w, nextKey) })
        : fill(w.examPassLastLineTemplate, { correct: p.correct, total: p.total });
      actions = `<button type="button" class="wt-btn wt-btn--primary" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>`;
    } else {
      title = String(w.examFailTitle || '');
      line = fill(w.examFailLineTemplate, { correct: p.correct, total: p.total, needed: p.needed });
      actions = `
        <button type="button" class="wt-btn wt-btn--primary" data-action="path-start-exam" data-path-level="${esc(p.level)}">${esc(String(w.retakeExamCta || ''))}</button>
        <button type="button" class="wt-btn wt-btn--secondary" data-action="path-home">${esc(String(w.backToLevels || ''))}</button>
      `;
    }

    return `
      <div class="wt-container" data-wt-state="path">
        <div class="wt-card wt-path-result${p.kind === 'exam' ? (p.passed ? ' is-passed' : ' is-failed') : ''}">
          <h1 class="wt-path__title">${esc(title)}</h1>
          <p class="wt-path-result__line">${esc(line)}</p>
          <div class="wt-path-result__actions">${actions}</div>
          ${renderMistakes(ui, h, p.answers)}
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
    if (view === 'quiz') return renderQuiz(ui, h);
    if (view === 'result') return renderResult(ui, h);
    return renderHome(ui, h);
  }

  window.WT_UI_Path = { open, render, handleAction };
})();
