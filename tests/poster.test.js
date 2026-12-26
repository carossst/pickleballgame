const fs = require('node:fs');
const path = require('node:path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('the poster teaser matches its question in the bank', () => {
  const source = read('poster.js');
  const id = Number(source.match(/questionId: (\d+)/)[1]);
  const item = require('../content.json').items.find((i) => i.id === id);
  expect(item.correctAnswer).toBe(false);
  for (const lang of ['en', 'fr']) {
    expect(source).toContain(`question: '${item.i18n[lang].question}'`);
    const rule = item.i18n[lang].explanationShort.match(
      /(\d+\.[A-Z]\.\d+)\.?\s*$/
    )[1];
    expect(source).toContain(`${lang === 'en' ? 'Rule' : 'Règle'} ${rule}.`);
  }
});

test('both poster pages share the same markup', () => {
  const normalize = (html) => html.replace(/(href|src)="\.\.?\//g, '$1="');
  expect(normalize(read('poster/index.html'))).toBe(
    normalize(read('poster.html'))
  );
});
