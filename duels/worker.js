import { subscriptionRoute, deliver, sendPush } from './push.js';
import bank from '../content.json';

const key = new Map(
  bank.items
    .filter((i) => i.tags.includes('Easy'))
    .map((i) => [i.id, i.correctAnswer])
);
const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const origins = [
  'https://www.pickleballrulesquiz.com',
  'https://pickleballrulesquiz.com'
];
const ttl = 90 * 86400000;
const requests = new Map();

function limited(ip, now) {
  if (!ip) return false;
  if (requests.size > 5000) requests.clear();
  let slot = requests.get(ip);
  if (!slot || slot.until < now) {
    slot = { count: 0, until: now + 60000 };
    requests.set(ip, slot);
  }
  return ++slot.count > 90;
}

async function handle(req, env, ctx) {
  const origin = req.headers.get('Origin');
  if (
    !origins.includes(origin) &&
    !(env.LOCAL === 'yes' && origin === 'http://127.0.0.1:4173')
  )
    return new Response(null, { status: 403 });
  const headers = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    Vary: 'Origin'
  };
  const send = (data, status = 200) => Response.json(data, { headers, status });
  if (req.method === 'OPTIONS')
    return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return send({}, 405);
  const now = Date.now();
  const cutoff = now - ttl;
  if (limited(req.headers.get('CF-Connecting-IP'), now)) return send({}, 429);
  const route = new URL(req.url).pathname;
  const simpleTest = route === '/push/test' && req.headers.get('Content-Type')?.startsWith('text/plain');
  if (
    (!simpleTest && !req.headers.get('Content-Type')?.startsWith('application/json')) ||
    Number(req.headers.get('Content-Length')) > 2048
  )
    return send({}, 400);
  const body = await req.json().catch(() => null);
  if (typeof body?.secret !== 'string' || !uuid.test(body.secret))
    return send({}, 400);
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(body.secret)
  );
  const me = Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
  const sql = (query, ...values) => env.DB.prepare(query).bind(...values);
  if (route === '/push/test') {
    if (!env.PUSH_VAPID_JWK || !env.PUSH_TESTS) return send({}, 503);
    const row = await sql('SELECT renewed FROM duel_push WHERE owner=? AND renewed>?', me, cutoff).first();
    if (!row) return send({}, 409);
    const timer = env.PUSH_TESTS.getByName(me);
    const res = await timer.fetch('https://timer/schedule', {
      method: 'POST', body: JSON.stringify({ owner: me, renewed: row.renewed })
    });
    return send({ ok: res.ok }, res.status);
  }
  if (route === '/push/on' || route === '/push/off') {
    if (!env.PUSH_VAPID_JWK && route === '/push/on') return send({}, 503);
    return subscriptionRoute(route, body, me, sql, send, now);
  }
  if (route === '/history') {
    const { results } = await sql(
      `
      SELECT c.id, c.questions, c.score AS mine, r.name AS opponent, r.score AS other,
        c.created, r.played, r.seq, 1 AS sent
      FROM challenges c LEFT JOIN replies r ON r.challenge=c.id
      WHERE c.owner=? AND c.created>?
      UNION ALL
      SELECT c.id, c.questions, r.score, c.name, c.score, c.created, r.played, r.seq, 0
      FROM replies r JOIN challenges c ON c.id=r.challenge
      WHERE r.player=? AND c.created>?
      ORDER BY created DESC, played DESC LIMIT 500`,
      me,
      cutoff,
      me,
      cutoff
    ).all();
    return send({ rows: results });
  }
  const { id, ids, picks, name } = body;
  if (
    typeof id !== 'string' ||
    !uuid.test(id) ||
    id === body.secret ||
    typeof name !== 'string' ||
    !/^[\p{L}\p{M}\p{N} ._’'-]{0,24}$/u.test(name) ||
    !Array.isArray(ids) ||
    ids.length !== 5 ||
    new Set(ids).size !== 5 ||
    !ids.every((n) => key.has(n)) ||
    !Array.isArray(picks) ||
    picks.length !== 5 ||
    !picks.every((b) => typeof b === 'boolean')
  )
    return send({}, 400);
  const score = picks.filter((pick, i) => key.get(ids[i]) === pick).length;
  const questions = ids.join('-');
  if (route === '/create') {
    await sql(
      'INSERT INTO challenges(id,owner,name,questions,score,created) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
      id,
      me,
      name.trim(),
      questions,
      score,
      now
    ).run();
    const saved = await sql(
      'SELECT id FROM challenges WHERE id=? AND owner=? AND questions=? AND score=?',
      id,
      me,
      questions,
      score
    ).first();
    return saved ? send({ ok: true }) : send({}, 409);
  }
  if (route !== '/finish') return send({}, 404);
  const match = await sql(
    'SELECT owner,questions,score FROM challenges WHERE id=? AND created>?',
    id,
    cutoff
  ).first();
  if (!match) return send({}, 404);
  if (match.owner === me) return send({ error: 'self' }, 409);
  if (match.questions !== questions || match.score !== body.target)
    return send({}, 400);
  const inserted = await sql(
    'INSERT INTO replies(challenge,player,name,score,played) VALUES(?,?,?,?,?) ON CONFLICT(challenge,player) DO NOTHING',
    id,
    me,
    name.trim(),
    score,
    now
  ).run();
  const saved = await sql(
    'SELECT seq,score FROM replies WHERE challenge=? AND player=?',
    id,
    me
  ).first();
  if (
    env.PUSH_VAPID_JWK &&
    (inserted.meta?.changes ?? inserted.changes) === 1
  ) {
    const task = deliver(
      env,
      sql,
      match,
      { ...saved, id, name: name.trim() },
      cutoff
    ).catch(() => console.warn('duel_push_unavailable'));
    if (ctx?.waitUntil) ctx.waitUntil(task);
    else await task;
  }
  return send({ ok: true, score: saved.score });
}

// One alarm per anonymous device. Never store the subscription in the timer.
export class PushTest {
  constructor(ctx, env) {
    this.storage = ctx.storage;
    this.env = env;
  }
  async fetch(request) {
    const job = await request.json();
    if (await this.storage.getAlarm() !== null) return new Response(null, { status: 429 });
    const due = Date.now() + 30000;
    await Promise.all([
      this.storage.put('job', { ...job, due }),
      this.storage.setAlarm(due)
    ]);
    return new Response(null, { status: 202 });
  }
  async alarm() {
    const job = await this.storage.get('job');
    if (!job) return;
    await this.storage.delete('job');
    const sql = (query, ...args) => this.env.DB.prepare(query).bind(...args);
    const row = await sql('SELECT * FROM duel_push WHERE owner=? AND renewed=?', job.owner, job.renewed).first();
    if (row && Date.now() < job.due + 120000) {
      await sendPush(this.env, sql, row, { kind: 'test', lang: row.lang },
        { ttl: 120, urgency: 'high', topic: 'notification-test' });
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    try {
      return await handle(request, env, ctx);
    } catch {
      return new Response(null, { status: 503 });
    }
  },
  async scheduled(event, env) {
    await env.DB.prepare('DELETE FROM duel_push WHERE renewed <= ?')
      .bind(Date.now() - ttl)
      .run();
    await env.DB.prepare('DELETE FROM challenges WHERE created <= ?')
      .bind(Date.now() - ttl)
      .run();
  }
};
