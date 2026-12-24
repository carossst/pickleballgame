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
        if (learningPath.current && learningPath.current.lessonId === id) {
          delete learningPath.current;
        }
      },
      saveLearningPathCurrent: (cur) => {
        learningPath.current = JSON.parse(JSON.stringify(cur));
      },
      clearLearningPathCurrent: () => {
        delete learningPath.current;
      },
      setLearningPathCertName: (name) => {
        learningPath.certName = String(name || '').trim();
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
  answerAll(win, ui, helpers, items, 6);

  // 7 of 9 right: the lesson pass mark.
  expect(ui._path.view).toBe('result');
  expect(ui.html).toContain('Lesson passed');
  expect(ui.html).toContain('Stars: 2 of 3');
  expect(ui.html).toContain('See my 2 mistakes');
  expect(recorded).toHaveLength(9);
  expect(learningPath.lessons['beginner:line-calls'].total).toBe(9);
  expect(ui.html).toContain('data-action="path-next-lesson"');

  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(ui.html).toContain('7/9');
});

test('a low lesson score asks to redo it instead of calling it done', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'beginner:line-calls' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 4);

  expect(ui.html).toContain('Almost there');
  expect(ui.html).toContain('Redo it and get 7 to pass.');
  expect(ui.html).toContain('Stars: 1 of 3');
  const primary = ui.html.indexOf('wt-btn wt-btn--primary');
  expect(ui.html.slice(primary, primary + 120)).toContain('path-start-lesson');
  expect(ui.html).not.toContain('wt-end-confetti');

  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(ui.html).toContain('To redo · 4/9');
});

test('a perfect lesson shows three stars and confetti', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'beginner:score-and-readiness-1' }),
    helpers
  );
  const first = items.find((it) => it.id === ui._path.ids[0]);
  expect(first.correctAnswer).toBe(true);
  answerAll(win, ui, helpers, items, 99);

  expect(ui.html).toContain('Perfect lesson');
  expect(ui.html).toContain('Stars: 3 of 3');
  expect(ui.html).toContain('wt-end-confetti');
  expect(ui.html).toContain('No mistakes. Well played.');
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
  expect(ui.html).toContain(
    'Intermediate is now open, and its first lesson is free.'
  );
  expect(ui.html).toContain('wt-end-confetti');
  expect(ui.html).toContain('Start Intermediate');
  expect(ui.html).toContain(
    'data-path-lesson="intermediate:score-and-readiness"'
  );

  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(ui.html).toContain(
    'The first lesson is free. The other lessons and the level exam come with full access.'
  );
  expect(ui.html).toContain('data-action="open-paywall"');
  expect(ui.html).not.toContain('data-path-level="intermediate"');

  // The exam and the other lessons need full access: back home.
  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'intermediate' }),
    helpers
  );
  expect(ui._path.view).toBe('home');
  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'intermediate:serving-rules-1' }),
    helpers
  );
  expect(ui._path.view).toBe('home');

  // The first lesson is free: the Start button on the result screen works.
  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'intermediate:score-and-readiness' }),
    helpers
  );
  expect(ui._path.view).toBe('quiz');
  expect(ui._path.level).toBe('intermediate');
});

test('with full access, passing an exam says the next level is open', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win, { premium: true });

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 20);

  expect(ui.html).toContain('20/20 right. Intermediate is now open.');
  expect(ui.html).toContain('Start Intermediate');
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

function answerSome(win, ui, helpers, items, count) {
  for (let n = 0; n < count; n += 1) {
    const id = ui._path.ids[ui._path.index];
    const item = items.find((it) => it.id === id);
    win.WT_UI_Path.handleAction(
      ui,
      item.correctAnswer ? 'path-answer-true' : 'path-answer-false',
      null,
      helpers
    );
    win.WT_UI_Path.handleAction(ui, 'path-next', null, helpers);
  }
}

test('a lesson left midway is kept and resumes where it stopped', () => {
  const win = loadPath();
  const { ui, helpers, learningPath, items } = createUi(win);
  let asked = 0;
  win.confirm = () => {
    asked += 1;
    return true;
  };

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'beginner:line-calls' }),
    helpers
  );
  answerSome(win, ui, helpers, items, 3);
  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);

  expect(asked).toBe(0);
  expect(ui._path.view).toBe('home');
  expect(learningPath.current.answers).toHaveLength(3);
  expect(ui.html).toContain('Resume · 3/9');

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': 'beginner:line-calls' }),
    helpers
  );
  expect(ui._path.index).toBe(3);
  expect(ui.html).toContain('Question 4 of 9');

  answerAll(win, ui, helpers, items, 6);
  expect(ui._path.view).toBe('result');
  // 3 kept + 6 right = 9 of 9.
  expect(ui.html).toContain('Stars: 3 of 3');
  expect(learningPath.current).toBeUndefined();
});

test('the path home shows each level progress and the next lesson', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);
  const lessons = PathLogic.getLessons(items, 'beginner');

  win.WT_UI_Path.handleAction(ui, 'path-open', null, helpers);
  expect(ui.html).toContain(`Lessons done: 0 of ${lessons.length}`);
  expect(ui.html).toMatch(
    new RegExp(
      `is-next" data-action="path-start-lesson" data-path-lesson="${lessons[0].id}"`
    )
  );

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-lesson',
    el({ 'data-path-lesson': lessons[0].id }),
    helpers
  );
  answerAll(win, ui, helpers, items, 99);
  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);

  expect(ui.html).toContain(`Lessons done: 1 of ${lessons.length}`);
  expect(ui.html).toMatch(
    new RegExp(
      `is-next" data-action="path-start-lesson" data-path-lesson="${lessons[1].id}"`
    )
  );
});

test('continue resumes the lesson in progress, else starts the next lesson', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);
  const lessons = PathLogic.getLessons(items, 'beginner');

  win.WT_UI_Path.handleAction(ui, 'path-continue', null, helpers);
  expect(ui._path.lessonId).toBe(lessons[0].id);
  answerAll(win, ui, helpers, items, 99);

  win.WT_UI_Path.handleAction(ui, 'path-continue', null, helpers);
  expect(ui._path.lessonId).toBe(lessons[1].id);
  answerSome(win, ui, helpers, items, 2);
  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);

  ui.state = 'LANDING';
  win.WT_UI_Path.handleAction(ui, 'path-continue', null, helpers);
  expect(ui.state).toBe('PATH');
  expect(ui._path.lessonId).toBe(lessons[1].id);
  expect(ui._path.index).toBe(2);
});

test('an exam left midway still asks first, since it is not kept', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);
  let asked = 0;
  win.confirm = () => {
    asked += 1;
    return false;
  };
  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  answerSome(win, ui, helpers, items, 1);
  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(asked).toBe(1);
  expect(ui._path.view).toBe('quiz');
});

test('the home summary leads a new player to the first beginner lesson', () => {
  const win = loadPath();
  const { ui, helpers } = createUi(win);

  const model = win.WT_UI_Path.homeModel(ui, helpers);

  expect(model.started).toBe(false);
  expect(model.next.kind).toBe('lesson');
  expect(model.next.level).toBe('beginner');
  expect(model.levels.map((l) => l.access)).toEqual(['ok', 'locked', 'locked']);
  expect(model.levels[0].current).toBe(true);
});

test('after the beginner exam, the home summary shows the score and asks for full access', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 20);
  // The free first lesson of Intermediate comes first.
  let model = win.WT_UI_Path.homeModel(ui, helpers);
  expect(model.levels[0].passed).toBe(true);
  expect(model.levels[0].examCorrect).toBe(20);
  expect(model.next).toMatchObject({ kind: 'lesson', level: 'intermediate' });

  const first = model.levels[1];
  expect(first.access).toBe('full-access');
  win.WT_UI_Path.handleAction(ui, 'path-continue', null, helpers);
  answerAll(win, ui, helpers, items, 10);
  model = win.WT_UI_Path.homeModel(ui, helpers);
  expect(model.next).toMatchObject({ kind: 'paid', level: 'intermediate' });
});

test('a level passed by its exam alone shows the exam score, not zero lessons', () => {
  const win = loadPath();
  const { ui, helpers, items } = createUi(win);

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'beginner' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 18);
  win.WT_UI_Path.handleAction(ui, 'path-open', null, helpers);

  const beginnerSummary = ui.html
    .split('2. Intermediate')[0]
    .match(/<summary[\s\S]*?<\/summary>/)[0];
  expect(beginnerSummary).toContain('Best score: 18/20');
  expect(beginnerSummary).not.toContain('Lessons done: 0');
});

test('opening the path from a level tile opens that level', () => {
  const win = loadPath();
  const { ui, helpers } = createUi(win, { premium: true });

  win.WT_UI_Path.handleAction(
    ui,
    'path-open',
    el({ 'data-path-level': 'intermediate' }),
    helpers
  );
  // Intermediate is still locked: the open level stays Beginner.
  expect(ui.html).toMatch(
    /<details class="wt-path-level" open>\s*<summary class="wt-path-level__summary">\s*<span class="wt-path-level__name">1\. Beginner/
  );
});

function passAll(learningPath) {
  for (const key of ['beginner', 'intermediate', 'advanced']) {
    learningPath.levels[key] = {
      examAttempts: 1,
      bestExamCorrect: key === 'advanced' ? 18 : 17,
      examTotal: 20,
      examPassedAt: Date.UTC(2026, 11, 17, 12)
    };
  }
}

test('passing the advanced exam leads to the certificate', () => {
  const win = loadPath();
  const { ui, helpers, items, learningPath } = createUi(win, { premium: true });
  learningPath.levels.beginner = {
    examAttempts: 1,
    bestExamCorrect: 17,
    examTotal: 20,
    examPassedAt: 1
  };
  learningPath.levels.intermediate = {
    examAttempts: 1,
    bestExamCorrect: 17,
    examTotal: 20,
    examPassedAt: 1
  };

  win.WT_UI_Path.handleAction(
    ui,
    'path-start-exam',
    el({ 'data-path-level': 'advanced' }),
    helpers
  );
  answerAll(win, ui, helpers, items, 20);

  expect(ui.html).toContain('You have finished all three levels');
  expect(ui.html).toContain('data-action="path-certificate"');
  expect(ui.html).toContain('See my certificate');

  win.WT_UI_Path.handleAction(ui, 'path-certificate', null, helpers);
  expect(ui._path.view).toBe('certificate');
  expect(ui.html).toContain(
    'passed all 3 levels: Beginner, Intermediate and Advanced.'
  );
  expect(ui.html).toContain('Advanced exam: 20/20');
  expect(ui.html).toContain(
    'A game certificate, not an official certification.'
  );
  expect(ui.html).toContain('data-action="path-share-certificate"');
  expect(ui.html).toContain('data-action="path-print"');
});

test('the certificate shows the saved name and keeps a new one when leaving', () => {
  const win = loadPath();
  const { ui, helpers, learningPath } = createUi(win);
  passAll(learningPath);
  learningPath.certName = 'Caro <b>S</b>';

  win.WT_UI_Path.handleAction(ui, 'path-open', null, helpers);
  expect(ui.html).toContain('All 3 levels passed. Your certificate is ready.');

  win.WT_UI_Path.handleAction(ui, 'path-certificate', null, helpers);
  expect(ui.html).toContain(
    'id="wt-path-cert-name">Caro &lt;b&gt;S&lt;/b&gt;</p>'
  );
  expect(ui.html).toContain('Advanced exam: 18/20');
  expect(ui.html).toContain('December 17, 2026');

  ui._path.certName = 'Laura';
  win.WT_UI_Path.handleAction(ui, 'path-home', null, helpers);
  expect(learningPath.certName).toBe('Laura');
  expect(ui._path.view).toBe('home');
});

test('the certificate is not reachable before the three levels are passed', () => {
  const win = loadPath();
  const { ui, helpers } = createUi(win);

  win.WT_UI_Path.handleAction(ui, 'path-open', null, helpers);
  expect(ui.html).not.toContain('data-action="path-certificate"');

  win.WT_UI_Path.handleAction(ui, 'path-certificate', null, helpers);
  expect(ui._path.view).toBe('home');
});

test('the 2027 card opens its first lesson to all, then asks for full access', () => {
  const win = loadPath();
  const P = win.WT_UI_Path;
  const btn = (id) => ({
    getAttribute: (n) => (n === 'data-path-lesson' ? id : null)
  });
  const run = (premium) => {
    const { ui, helpers } = createUi(win, { premium });
    ui.config.learningPath.newsTheme = '2027 Changes';
    const lessons = PathLogic.getThemeLessons(
      content.items,
      '2027 Changes',
      ui.config.learningPath
    );
    expect(lessons.map((l) => l.id)).toEqual([
      'intermediate:2027-changes',
      'advanced:2027-changes-1',
      'advanced:2027-changes-2'
    ]);
    P.open(ui);
    return { ui, helpers, lessons };
  };
  const card = ({ ui, helpers }) =>
    (P.render(ui, helpers).match(
      /<section class="wt-path-news[\s\S]*?<\/section>/
    ) || [''])[0];

  const free = run(false);
  expect(card(free)).toContain('19 questions');
  expect(card(free)).toContain('data-path-lesson="intermediate:2027-changes"');
  P.handleAction(
    free.ui,
    'path-news',
    btn('advanced:2027-changes-1'),
    free.helpers
  );
  expect(free.ui._path.view).toBe('home');
  P.handleAction(
    free.ui,
    'path-news',
    btn('intermediate:2027-changes'),
    free.helpers
  );
  expect(free.ui._path.lessonId).toBe('intermediate:2027-changes');
  free.ui.storage.recordLearningPathLesson('intermediate:2027-changes', 7, 7);
  P.open(free.ui);
  expect(card(free)).toContain('The other 12 questions');
  expect(card(free)).toContain('open-paywall');

  const paid = run(true);
  P.handleAction(
    paid.ui,
    'path-news',
    btn('intermediate:2027-changes'),
    paid.helpers
  );
  answerAll(win, paid.ui, paid.helpers, content.items, 7);
  expect(paid.ui._path.view).toBe('result');
  expect(paid.ui.html).toContain('data-action="path-next-lesson"');
  P.handleAction(paid.ui, 'path-next-lesson', null, paid.helpers);
  expect(paid.ui._path.lessonId).toBe('advanced:2027-changes-1');
  paid.lessons.forEach((l) =>
    paid.ui.storage.recordLearningPathLesson(l.id, 9, 9)
  );
  P.open(paid.ui);
  expect(card(paid)).toContain('is-done');
  expect(card(paid)).not.toContain('<button');
});
