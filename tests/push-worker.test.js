'use strict';
const { runInNewContext } = require('node:vm');
const { readFileSync } = require('node:fs');

function harness() {
  const handlers = {};
  const reg = {
    scope: 'https://www.pickleballrulesquiz.com/',
    showNotification: vi.fn(async () => {})
  };
  const openWindow = vi.fn(async () => {});
  runInNewContext(readFileSync(require.resolve('../sw.js'), 'utf8'), {
    URL,
    self: {
      location: { href: reg.scope + 'sw.js?v=1&app=quiz' },
      registration: reg,
      clients: { openWindow },
      addEventListener(type, fn) {
        handlers[type] = fn;
      }
    }
  });
  return { handlers, reg, openWindow };
}
test.each(['fr', 'en'])('standalone notification test in %s', (lang) => {
  const { handlers, reg, openWindow } = harness();
  handlers.push({
    data: { json: () => ({ kind: 'test', lang }) },
    waitUntil: () => {}
  });
  const [title, notice] = reg.showNotification.mock.calls[0];
  expect(title).toBe(
    lang === 'fr' ? 'Test de notification' : 'Notification test'
  );
  expect(notice.tag).toBe('prq-push-test');
  handlers.notificationclick({
    notification: { ...notice, close: vi.fn() },
    waitUntil: () => {}
  });
  expect(openWindow).toHaveBeenCalledWith(
    reg.scope + (lang === 'fr' ? 'fr.html' : 'index.html')
  );
});
test.each(['fr', 'en'])(
  'closed-game worker shows a localized score and opens its match in %s',
  async (lang) => {
    const { handlers, reg, openWindow } = harness();
    const payload = {
      id: 'd8098aa7-789e-4c0b-b2aa-221a08370b19',
      kind: 'duel',
      lang,
      seq: 41,
      mine: 3,
      other: 4,
      name: 'Zoé'
    };
    handlers.push({ data: { json: () => payload }, waitUntil: () => {} });
    const [title, notification] = reg.showNotification.mock.calls[0];
    expect(title).toContain(lang === 'fr' ? 'Défi' : 'challenge');
    expect(notification.body).toContain('Zoé 4/5');
    expect(notification.body).toContain(lang === 'fr' ? 'revanche' : 'Rematch');
    expect(notification.tag).toBe('prq-duel-41');
    handlers.notificationclick({
      notification: { ...notification, close: vi.fn() },
      waitUntil: () => {}
    });
    expect(openWindow).toHaveBeenCalledWith(
      reg.scope +
        (lang === 'fr' ? 'fr.html' : 'index.html') +
        '?duelResult=' +
        payload.id
    );
    handlers.push({
      data: { json: () => ({ ...payload, kind: 'promo' }) },
      waitUntil: () => {}
    });
    expect(reg.showNotification).toHaveBeenCalledTimes(1);
  }
);
