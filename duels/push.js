import { buildPushPayload } from '@block65/webcrypto-web-push';

const providers = new Set([
  'fcm.googleapis.com',
  'updates.push.services.mozilla.com',
  'web.push.apple.com',
  'push.services.mozilla.com'
]);

export function validSubscription(sub) {
  try {
    if (typeof sub?.endpoint !== 'string' || sub.endpoint.length > 1536)
      return false;
    const u = new URL(sub.endpoint);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.hash &&
      u.pathname.length > 1 &&
      (providers.has(u.hostname) ||
        u.hostname.endsWith('.push.apple.com') ||
        u.hostname.endsWith('.notify.windows.com')) &&
      typeof sub.keys?.p256dh === 'string' &&
      /^B[A-Za-z0-9_-]{86}$/.test(sub.keys.p256dh) &&
      typeof sub.keys.auth === 'string' &&
      /^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth)
    );
  } catch {
    return false;
  }
}

export async function subscriptionRoute(route, body, me, sql, send, now) {
  if (route === '/push/off') {
    await sql('DELETE FROM duel_push WHERE owner=?', me).run();
    return send({ ok: true });
  }
  const { subscription: sub, lang } = body;
  if (!validSubscription(sub) || !['fr', 'en'].includes(lang))
    return send({}, 400);
  await sql(
    `INSERT INTO duel_push(owner,endpoint,p256dh,auth,lang,renewed)
    VALUES(?,?,?,?,?,?) ON CONFLICT(owner) DO UPDATE SET
    endpoint=excluded.endpoint,p256dh=excluded.p256dh,auth=excluded.auth,
    lang=excluded.lang,renewed=excluded.renewed`,
    me,
    sub.endpoint,
    sub.keys.p256dh,
    sub.keys.auth,
    lang,
    now
  ).run();
  return send({ ok: true });
}

// Only the successful first insert may send. Transport failures never invalidate a score.
export async function deliver(env, sql, match, reply, cutoff) {
  const row = await sql(
    'SELECT * FROM duel_push WHERE owner=? AND renewed>?',
    match.owner,
    cutoff
  ).first();
  if (!row) return;
  const { lang } = row;
  const payload = {
    kind: 'duel',
    lang,
    seq: reply.seq,
    id: reply.id,
    name: reply.name,
    mine: match.score,
    other: reply.score
  };
  return sendPush(env, sql, row, payload, { ttl: 86400, urgency: 'normal', topic: 'duel-' + reply.seq });
}

export async function sendPush(env, sql, row, payload, options) {
  const { endpoint, p256dh, auth } = row;
  const subscription = { endpoint, keys: { p256dh, auth } };
  if (!validSubscription(subscription)) return;
  const { x, y, d } = JSON.parse(env.PUSH_VAPID_JWK);
  const decode = (part) => atob(part.replace(/-/g, '+').replace(/_/g, '/'));
  const publicKey = btoa(String.fromCharCode(4) + decode(x) + decode(y))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const request = await buildPushPayload(
    {
      data: payload,
      options
    },
    subscription,
    {
      subject: 'https://www.pickleballrulesquiz.com/privacy.html',
      publicKey,
      privateKey: d
    }
  );
  const res = await fetch(endpoint, {
    ...request,
    // This Worker compatibility date supports manual redirects. Never follow them.
    redirect: 'manual',
    signal: AbortSignal.timeout(10000)
  });
  if (res.status === 404 || res.status === 410) {
    await sql(
      'DELETE FROM duel_push WHERE owner=? AND endpoint=?',
      row.owner,
      endpoint
    ).run();
  } else if (!res.ok) console.warn('duel_push_rejected', res.status);
}
