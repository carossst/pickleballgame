// Opt-in only. Sharing a result never invokes the browser permission dialog.
window.WT_ChallengeAlerts = function ({
  get,
  put,
  identify,
  post,
  words,
  lang
}) {
  const esc = window.WT_UTILS.escapeHtml;
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const install =
    ios &&
    !navigator.standalone &&
    !window.matchMedia?.('(display-mode: standalone)').matches;
  const supported = !!(
    window.isSecureContext &&
    navigator.serviceWorker &&
    window.PushManager &&
    window.Notification &&
    window.WT_CONFIG.pushPublicKey
  );
  let busy = false,
    info = '',
    checking = false;
  const enabled = () =>
    !!get('pushOn') && supported && Notification.permission === 'granted';

  let armedUntil = 0;
  let expiry;
  function disarm() {
    armedUntil = 0;
    clearTimeout(expiry);
  }
  function onLeave() {
    if (!armedUntil) return;
    const valid = Date.now() <= armedUntil && enabled();
    disarm();
    const w = words();
    info = '';
    if (valid) {
      post('push/test').then(() => {
        info = w.pushTestSent;
      }).catch(e => {
        info = e.code === 429 ? w.pushTestPending : w.pushError;
      }).finally(() => {
        if (enabled() && !armedUntil) redraw();
      });
    }
    redraw();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onLeave();
  });
  window.addEventListener('pagehide', onLeave);

  function panel(invite = false) {
    const w = words();
    const active = enabled();
    const denied = supported && Notification.permission === 'denied';
    const button = (action, label, style = 'wt-btn wt-btn--secondary') =>
      `<button type="button" class="${style}" data-action="path-push-${action}" ${busy ? 'disabled' : ''}>${esc(label)}</button>`;
    if (invite && !install && !supported) return '';
    const note = install
      ? w.pushInstall
      : !supported
        ? w.pushMissing
        : denied
          ? w.pushBlocked
          : active
            ? w.pushOn
            : w.pushExplain;
    const control =
      active || get('pushOn')
        ? button('off', w.pushDisable, 'wt-text-action')
        : !install && supported && !denied
          ? button('on', w.pushEnable, 'wt-btn wt-btn--primary')
          : '';
    return `<section class="wt-push" data-push-panel="${invite ? 'invite' : 'settings'}">
      <strong>${esc(w.pushTitle)}</strong><p>${esc(note)}</p>
      ${active && !invite ? button('test', armedUntil ? w.pushTestCancel : w.pushTest, 'wt-btn wt-btn--primary') : ''}
      ${control}
      ${invite && !active ? button('later', w.pushLater, 'wt-text-action') : ''}
      <span role="status">${esc(busy ? w.pushBusy : info)}</span>
    </section>`;
  }
  function redraw() {
    for (const el of document.querySelectorAll('[data-push-panel]')) {
      el.outerHTML = panel(el.dataset.pushPanel === 'invite');
    }
  }
  function offer() {
    const slot = document.getElementById('wt-push-invite');
    if (!slot || enabled() || get('pushAsked')) return;
    put('pushAsked', true);
    info = '';
    slot.innerHTML = panel(true);
    if (slot.firstElementChild) slot.scrollIntoView({ block: 'nearest' });
  }
  async function ready() {
    let timer;
    try {
      return await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('no active worker')), 8000);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  async function save(sub) {
    await post('push/on', { subscription: sub.toJSON(), lang: lang() });
    put('pushOn', true);
    put('pushRenewed', Date.now());
    put('pushLang', lang());
    put('pushRemoving', false);
  }
  async function disable() {
    // Cancel on the device even if the remote service is temporarily offline.
    put('pushRemoving', true);
    let local = false,
      remote = false;
    try {
      const sub = await (await ready()).pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
      local = true;
    } catch {}
    try {
      await post('push/off');
      remote = true;
      put('pushRemoving', false);
    } catch {}
    if (!remote && !local) throw new Error('unsubscribe');
    put('pushOn', false);
    info = remote ? words().pushOff : words().pushPending;
  }
  async function action(name) {
    if (busy) return;
    const w = words();
    if (name === 'test') {
      if (!enabled()) return;
      if (armedUntil) {
        disarm();
        info = '';
      } else if (!navigator.onLine) {
        info = w.pushError;
      } else {
        armedUntil = Date.now() + 120000;
        info = w.pushTestReady;
        expiry = setTimeout(() => {
          disarm();
          info = w.pushTestExpired;
          redraw();
        }, 120000);
      }
      redraw();
      document.querySelector('[data-push-panel="settings"] [role="status"]')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (name === 'later') {
      put('pushAsked', true);
      document.querySelector('[data-push-panel="invite"]')?.remove();
      return;
    }
    busy = true;
    info = '';
    try {
      if (name === 'off') {
        disarm();
        redraw();
        await disable();
        return;
      }
      if (name !== 'on' || install || !supported || !identify())
        throw new Error('unavailable');
      // Start request directly inside the click handler (required on iOS).
      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : Notification.requestPermission();
      redraw();
      if ((await permission) !== 'granted') {
        info = w.pushNotGranted;
        return;
      }
      const reg = await ready();
      if (
        reg.waiting &&
        reg.active &&
        !reg.active.scriptURL.includes('v=' + window.WT_CONFIG.version + '&')
      ) {
        info = w.pushUpdate;
        return;
      }
      const existing = await reg.pushManager.getSubscription();
      const sub =
        existing ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: Uint8Array.from(
            atob(
              window.WT_CONFIG.pushPublicKey
                .replace(/-/g, '+')
                .replace(/_/g, '/')
            ),
            (c) => c.charCodeAt(0)
          )
        }));
      try {
        await save(sub);
      } catch (e) {
        if (!existing) await sub.unsubscribe().catch(() => {});
        throw e;
      }
      put('pushAsked', true);
      info = w.pushSuccess;
    } catch {
      info = w.pushError;
    } finally {
      busy = false;
      redraw();
    }
  }
  async function reconcile() {
    if (busy || checking || !get('secret') || !navigator.onLine) return;
    checking = true;
    try {
      if (get('pushRemoving')) {
        await post('push/off');
        put('pushRemoving', false);
        put('pushOn', false);
        info = words().pushOff;
        redraw();
        return;
      }
      if (!get('pushOn') || !supported) return;
      const sub = await (await ready()).pushManager.getSubscription();
      if (busy || !get('pushOn')) return;
      if (!sub || Notification.permission !== 'granted') {
        put('pushOn', false);
        put('pushRemoving', true);
        await post('push/off');
        put('pushRemoving', false);
        redraw();
      } else if (
        !busy &&
        (get('pushLang') !== lang() ||
          Date.now() - get('pushRenewed', 0) > 86400000)
      ) {
        await save(sub);
      }
    } catch {
    } finally {
      checking = false;
    }
  }
  window.addEventListener('online', reconcile);
  window.addEventListener('focus', reconcile);
  window.addEventListener('load', reconcile);
  return { panel, offer, action, install };
};
