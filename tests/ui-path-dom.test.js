'use strict';

const path = require('path');
const PathLogic = require('../logic/path-logic.js');
const content = require(path.join(__dirname, '..', 'content.json'));
const {
  createWindowLike,
  createDocumentLike,
  loadBrowserScript
} = require('./helpers/browser-loader');

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadPath() {
  const windowLike = createWindowLike({ WT_PathLogic: PathLogic });
  const documentLike = createDocumentLike();
  loadBrowserScript('wording-en.js', {
    window: windowLike,
    document: documentLike
  });
  windowLike.WT_WORDING = windowLike.WT_WORDING_ALL.en;
  windowLike.WT_ENUMS = { UI_STATES: { LANDING: 'LANDING', PATH: 'PATH' } };
  const context = loadBrowserScript('ui-path.js', {
    window: windowLike,
    document: documentLike
  });
  return context.window;
}

function createUi(win, { premium = false } = {}) {
  const items = content.items.map((it) => ({
    ...it,
    question: it.i18n.en.question,
    explanationShort: it.i18n.en.explanationShort
  }));
  const learningPath = { lessons: {}, levels: {} };
  const recorded = [];
  const ui = {
    state: 'LANDING',
    config: {
      learningPath: {
        enabled: true,
        lessonMin: 5,
        lessonMax: 10,
        examSize: 20,
        passRatio: 0.8,
        freeLevels: ['beginner']
      }
    },
    wording: win.WT_WORDING,
    _runtime: { contentItems: items },
    storage: {
      isPremium: () => premium,
      getLearningPath: () => JSON.parse(JSON.stringify(learningPath)),
      recordAnswer: (id, ok) => recorded.push([id, ok]),
      recordLearningPathLesson: (id, correct, total) => {
        learningPath.lessons[id] = {
          completedAt: 1,
          bestCorrect: correct,
          total
        };
      },
      recordLearningPathExam: (level, correct, total, passed) => {
        learningPath.levels[level] = {
          examAttempts: 1,
          bestExamCorrect: correct,
          examTotal: total,
          examPassedAt: passed ? 1 : 0
        };
      }
    },
    renders: 0,
    html: '',
    setState(next) {
      this.state = next;
      this.render();
    },
    render() {
      this.renders += 1;
      this.html = win.WT_UI_Path.render(this, helpers);
    }
  };
  const helpers = {
    escapeHtml,
    formatExplanationForDisplay: (t) => escapeHtml(t),
    extractTagsFromItem: (it) => it.tags,
    isPremiumNow: () => premium
  };
  return { ui, helpers, recorded, learningPath, items };
}

function el(attrs) {
  return { getAttribute: (k) => (k in attrs ? attrs[k] : null) };
}

function answerAll(win, ui, helpers, items, rightCount) {
  let n = 0;
  while (ui._path && ui._path.view === 'quiz') {
    const id = ui._path.ids[ui._path.index];
    const item = items.find((it) => it.id === id);
    const pick = n < rightCount ? item.correctAnswer : !item.correctAnswer;
    win.WT_UI_Path.handleAction(
      ui,
      pick ? 'path-answer-true' : 'path-answer-false',
      null,
      helpers
    );
    if (ui._path.view === 'quiz' && ui._path.feedback) {
      win.WT_UI_Path.handleAction(ui, 'path-next', null, helpers);
    }
    n += 1;
  }
}

test('the path home shows three levels with beginner open and the others locked', () => {
  const win = loadPath();
  const { ui, helpers } = createUi(win);

  win.WT_UI_Path.handleAction(ui, 'path-open', null, helpers);

  expect(ui.state).toBe('PATH');
  expect(ui.html).toContain('Learn the rules in 3 levels');
  expect(ui.html).toContain('1. Beginner');
  expect(ui.html).toContain(
    'data-path-lesson="beginner:score-and-readiness-1"'
  );
  expect(ui.html).toContain('data-path-level="beginner"');
  expect(ui.html).toContain('Pass the Beginner exam to open this level.');
  expect(ui.html).not.toContain('data-path-level="intermediate"');
});

test('a lesson shows the rule after every answer and records the result', () => {
  const win = loadPath();
  const { ui, helpers, recorded, learningPath, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'beginner:line-calls' }),
    helpers
  );
  expect(ui._path.kind).toBe('lesson');
  expect(ui.html).toContain('Question 1 of 9');
  expect(ui.html).toContain('data-action="path-answer-true"');

  const firstId = ui._path.ids[0];
  const first = items.find((it) => it.id === firstId);
  win.WT_UI_Path.handleAction(
    ui,
    first.correctAnswer ? 'path-answer-true' : 'path-answer-false',
    null,
    helpers
  );
  expect(ui.html).toContain('wt-feedback--ok');
  expect(ui.html).toContain('wt-explanation');
  expect(ui.html).toContain('data-action="path-next"');

  win.WT_UI_Path.handleAction(ui, 'path-next', null, helpers);
  answerAll(win, ui, helpers, items, 5);

  expect(ui._path.view).toBe('result');
  expect(ui.html).toContain('Lesson done');
  expect(recorded).toHaveLength(9);
  expect(learningPath.lessons['beginner:line-calls'].total).toBe(9);
  expect(ui.html).toContain('data-action="path-next-lesson"');
});

test('passing the beginner exam opens intermediate, which needs full access', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  expect(ui._path.ids).toHaveLength(20);
  answerAll(win, ui, helpers, items, 16);

  expect(ui._path.view).toBe('result');
  expect(ui._path.passed).toBe(true);
  expect(ui.html).toContain('You passed the Beginner level');
  expect(ui.html).toContain('Intermediate is now open.');

  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(ui.html).toContain('Included with full access.');
  expect(ui.html).toContain('data-action="open-paywall"');

  // Locked behind full access: starting it sends the player back home.
  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'intermediate' }),
    helpers
  );
  expect(ui._path.view).toBe('home');
});

test('failing an exam lists the mistakes and offers a retake', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win, { premium: true });

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 15);

  expect(ui._path.passed).toBe(false);
  expect(ui.html).toContain('Not yet');
  expect(ui.html).toContain('You need 16 to pass.');
  expect(ui.html).toContain('Your mistakes');
  expect((ui.html.match(/wt-path-review__item/g) || []).length).toBe(5);
  expect(ui.html).toContain('Retake the exam');
});
