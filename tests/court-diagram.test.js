'use strict';

const { loadBrowserScript } = require('./helpers/browser-loader');

function load() {
  return loadBrowserScript('court-diagram.js', { window: {} }).window.WT_Court;
}

test('topic follows the question tags, with the kitchen first', () => {
  const { topicFor } = load();
  expect(topicFor(['Hard', 'Serving Rules'])).toBe('serving');
  expect(topicFor(['Serving Rules', 'Non-Volley Zone'])).toBe('kitchen');
  expect(topicFor(['2026 Changes', 'Hard', 'Singles'])).toBe('changes');
  expect(topicFor(['2027 Changes', 'Line Calls', 'Hard'])).toBe('changes2027');
  expect(topicFor(['The Net'])).toBe('rally');
  expect(topicFor(['Hard'])).toBe('');
  expect(topicFor(null)).toBe('');
});

test('every topic has a drawing with an accessible label in English and French', () => {
  const { svgFor, TOPIC_BY_TAG } = load();
  const tags = [...new Set(TOPIC_BY_TAG.map(([tag]) => tag))];
  for (const tag of tags) {
    const en = svgFor([tag], 'en');
    const fr = svgFor([tag], 'fr');
    expect(en).toContain('<svg');
    expect(en).toContain('role="img"');
    expect(fr).toContain('role="img"');
    expect(en).not.toBe(fr);
  }
  expect(svgFor(['Hard'], 'en')).toBe('');
});

test('a question can name its own drawing, and singles get a two-number score', () => {
  const { svgFor } = load();
  expect(svgFor(['Court & Equipment'], 'en', 'ball')).toContain(
    'data-topic="ball"'
  );
  expect(svgFor(['Court & Equipment'], 'fr', 'paddle')).toContain(
    'data-topic="paddle"'
  );
  expect(svgFor(['Court & Equipment'], 'en', 'unknown')).toContain(
    'data-topic="court"'
  );
  const singles = svgFor(['Score & Readiness', 'Singles'], 'fr');
  expect(singles).toContain('data-topic="scoring-singles"');
  expect(singles).toContain('>7<');
  expect(singles).toContain('>4<');
  expect(singles).toContain('>service<');
  expect(singles).toContain('>retour<');
  expect(svgFor(['Score & Readiness', 'Singles', 'Doubles'], 'en')).toContain(
    '>server #<'
  );
});

test('every drawing named by a question exists', () => {
  const { TOPICS } = load();
  const content = require('../content.json');
  content.items
    .filter((it) => typeof it.diagram === 'string')
    .forEach((it) => expect(TOPICS).toContain(it.diagram));
});

test('a question of the score theme that is not about the score gets no scoreboard', () => {
  const { svgFor, questionArt } = load();
  const tags = ['Score & Readiness'];
  const timeout = 'A standard time-out may last up to 2 minutes.';
  expect(svgFor(tags, 'en', undefined, timeout)).toBe('');
  expect(questionArt(tags, 'en', undefined, timeout)).toContain(
    'data-topic="readiness"'
  );
  expect(
    svgFor(tags, 'fr', undefined, 'La personne au service annonce le score.')
  ).toContain('<svg');
});
