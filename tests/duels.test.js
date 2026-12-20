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

describe('friend notifications', () => {
  function subscription() {
    const {
      createECDH,
      randomBytes,
      generateKeyPairSync
    } = require('node:crypto');
    env.PUSH_VAPID_JWK = JSON.stringify(
      generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey.export(
        { format: 'jwk' }
      )
    );
    return {
      lang: 'fr',
      subscription: {
        endpoint: 'https://web.push.apple.com/QAtest-only',
        keys: {
          p256dh: createECDH('prime256v1').generateKeys().toString('base64url'),
          auth: randomBytes(16).toString('base64url')
        }
      }
    };
  }
  afterEach(() => vi.unstubAllGlobals());
  test('sends one encrypted push per friend and challenge, and honors deactivation', async () => {
    const data = subscription();
    const transport = vi.fn(async () => new Response('', { status: 201 }));
    vi.stubGlobal('fetch', transport);
    expect((await call('push/on', host, data)).status).toBe(200);
    await call('create', host, round);
    for (let i = 0; i < 2; i++)
      await call('finish', guest, { ...round, target: 5 });
    expect(transport).toHaveBeenCalledTimes(1);
    const [endpoint, request] = transport.mock.calls[0];
    expect(endpoint).toBe(data.subscription.endpoint);
    expect(request.redirect).toBe('manual');
    const headers = new Headers(request.headers);
    expect(headers.get('content-encoding')).toBe('aes128gcm');
    expect(headers.get('authorization')).toMatch(/^vapid /i);
    expect(headers.get('topic')).toBe('duel-1');
    expect(new TextDecoder().decode(request.body)).not.toContain(round.name);
    await call('finish', randomUUID(), { ...round, target: 5 });
    expect(transport).toHaveBeenCalledTimes(2);
    expect((await call('push/off', host)).ok).toBe(true);
    await call('finish', randomUUID(), { ...round, target: 5 });
    expect(transport).toHaveBeenCalledTimes(2);
  });
  test('expired endpoints are removed without losing a result', async () => {
    const data = subscription();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 410 }))
    );
    await call('push/on', host, data);
    await call('create', host, round);
    expect((await call('finish', guest, { ...round, target: 5 })).ok).toBe(
      true
    );
    expect(db.prepare('SELECT count(*) n FROM duel_push').get().n).toBe(0);
    expect(db.prepare('SELECT count(*) n FROM replies').get().n).toBe(1);
  });
  test('only browser push services and supported languages are accepted', async () => {
    const data = subscription();
    expect((await call('push/on', host, { ...data, lang: 'bad' })).status).toBe(
      400
    );
    for (const url of [
      'https://example.org/abc',
      'http://web.push.apple.com/p',
      'https://fcm.googleapis.com.example.com/path'
    ]) {
      data.subscription.endpoint = url;
      expect((await call('push/on', host, data)).status).toBe(400);
    }
  });
});
