'use strict';
const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const items = require('../content.json')
  .items.filter((i) => i.tags.includes('Easy'))
  .slice(0, 5);
const host = randomUUID(),
  guest = randomUUID(),
  id = randomUUID();
const round = {
  id,
  ids: items.map((i) => i.id),
  picks: items.map((i) => i.correctAnswer),
  name: 'Camille'
};
let worker, db, env;

beforeAll(async () => {
  worker = (await import('../duels/worker.js')).default;
});
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec(readFileSync(require.resolve('../duels/schema.sql'), 'utf8'));
  env = {
    DB: {
      prepare(sql) {
        const q = db.prepare(sql);
        return {
          bind: (...args) => ({
            run: () => q.run(...args),
            all: () => ({ results: q.all(...args) }),
            first: () => q.get(...args)
          })
        };
      }
    }
  };
});
afterEach(() => db.close());
function call(
  route,
  secret,
  body = {},
  origin = 'https://www.pickleballrulesquiz.com'
) {
  return worker.fetch(
    new Request('https://example.org/' + route, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, secret })
    }),
    env
  );
}

test('sharing is idempotent, server checks picks and keeps history private', async () => {
  for (let n = 0; n < 2; n++)
    expect((await call('create', host, { ...round, score: 0 })).status).toBe(
      200
    );
  expect((await call('create', guest, round)).status).toBe(409);
  expect((await call('finish', host, { ...round, target: 5 })).status).toBe(
    409
  );
  expect((await call('finish', guest, { ...round, target: 4 })).status).toBe(
    400
  );
  const first = {
    ...round,
    target: 5,
    picks: round.picks.map((b) => !b),
    name: ''
  };
  expect((await (await call('finish', guest, first)).json()).score).toBe(0);
  expect(
    (await (await call('finish', guest, { ...round, target: 5 })).json()).score
  ).toBe(0);
  const { rows } = await (await call('history', host)).json();
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ mine: 5, other: 0, sent: 1 });
  expect(rows[0]).not.toHaveProperty('owner');
  expect(rows[0]).not.toHaveProperty('player');
  expect((await (await call('history', randomUUID())).json()).rows).toEqual([]);
});

test('invalid submissions and unauthorized origins do not create challenges', async () => {
  expect(
    (await call('create', host, round, 'https://other.example')).status
  ).toBe(403);
  for (const body of [
    { ...round, picks: [1, 2] },
    { ...round, name: '<b>' },
    { ...round, ids: [1, 1, 1, 1, 1] },
    { ...round, id: host }
  ]) {
    expect((await call('create', host, body)).status).toBe(400);
  }
  expect(db.prepare('SELECT count(*) AS n FROM challenges').get().n).toBe(0);
});

test('expired games disappear and cleanup removes their replies', async () => {
  await call('create', host, round);
  await call('finish', guest, { ...round, target: 5 });
  db.exec('UPDATE challenges SET created=0');
  expect((await (await call('history', guest)).json()).rows).toEqual([]);
  expect((await call('finish', guest, { ...round, target: 5 })).status).toBe(
    404
  );
  await worker.scheduled({}, env);
  expect(db.prepare('SELECT count(*) AS n FROM replies').get().n).toBe(0);
  expect(db.prepare('SELECT count(*) AS n FROM challenges').get().n).toBe(0);
});
