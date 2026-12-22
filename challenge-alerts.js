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

  const android = /Android/i.test(navigator.userAgent);
  let prompted = false;
  function guide(w) {
    // Inert examples only. Instructions also appear in accessible text.
    const icon = path => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
    const share = icon('<path d="M8 9H4v13h16V9h-4M12 15V2m-4 4 4-4 4 4"/>');
    const add = icon('<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M12 7v10M7 12h10"/>');
    const copy = icon('<rect x="8" y="8" width="13" height="14" rx="2"/><path d="M5 16H3V2h12v3"/>');
    const app = '<img src="./icons/apple-touch-icon.png" alt="" width="44" height="44">';
    const m = w.guideMenu;
    const art = [
      `<div class="wt-safari-sheet">
        <div class="wt-safari-row wt-safari-focus">${esc(m.share)}${share}</div>
       </div>
       <div class="wt-safari-bar"><span>pickleballrulesquiz.com</span><b class="wt-safari-focus">•••</b></div>`,
      `<div class="wt-safari-handle"></div>
       <div class="wt-safari-sheet">
        <div class="wt-safari-row">${esc(m.copy)}${copy}</div>
        <div class="wt-safari-row wt-safari-focus">${esc(m.home)}${add}</div>
       </div>`,
      `<div class="wt-safari-row wt-safari-actions"><span>${esc(m.cancel)}</span><b>${esc(m.add)}</b></div>
       <div class="wt-safari-sheet">
        <div class="wt-safari-app">${app}${esc(m.name)}</div>
        <div class="wt-safari-row">${esc(m.web)}<i class="wt-safari-switch"></i></div>
       </div>`,
      `<div class="wt-safari-launch">${app}<span>${esc(m.name)}</span></div>`
    ];
    return `<details class="wt-guide">
      <summary>${esc(w.guideOpen)}</summary>
      <small>${esc(m.hint)}</small>
      <ol>${w.guideSteps.map(([label, body], i) => `<li>
        <strong>${i + 1}. ${esc(label)}</strong>
        <div class="wt-safari" aria-hidden="true">${art[i]}</div>
        <p>${esc(body)}</p>
        ${i === 1 ? `<details class="wt-guide-help"><summary>${esc(m.missing)}</summary><p>${esc(m.edit)}</p></details>` : ''}
      </li>`).join('')}</ol>
      <small>${esc(w.guideNote)}</small>
    </details>`;
  }
  function reminder() {
    if (!ios || install || !supported || enabled() || get('guideLater') || Notification.permission === 'denied') return '';
    const w = words();
    return `<aside class="wt-push wt-reminder"><p>${esc(w.guideReminder)}</p>
      <button class="wt-btn wt-btn--secondary" data-action="path-guide-setup">${esc(w.guideSetup)}</button>
      <button class="wt-text-action" data-action="path-guide-later">${esc(w.pushLater)}</button></aside>`;
  }
  function beforeDuel(button) {
    if (!button || prompted || enabled() || (install && get('guideSkipped')) || (!install && (!android || !supported))) return false;
    prompted = true;
    const w = words();
    const settings = document.querySelector('.wt-alert-settings');
    if (settings) {
      settings.open = true;
      settings.insertAdjacentHTML('beforeend', `<button class="wt-btn wt-btn--secondary" data-action="path-guide-play">${esc(install ? w.guideSkip : w.guidePlay)}</button>`);
      settings.querySelector('summary').focus();
      settings.scrollIntoView({block:'start'});
      return true;
    }
    const anchor = button.closest('.wt-social') || button;
    anchor.insertAdjacentHTML('afterend', `<section class="wt-push wt-before-duel" tabindex="-1">
      <strong>${esc(w.guideTitle)}</strong>
      ${install ? `<p>${esc(w.guideIntro)}</p>${guide(w)}` : panel(false, true)}
      <button class="wt-btn wt-btn--secondary" data-action="path-guide-play">${esc(install ? w.guideSkip : w.guidePlay)}</button>
    </section>`);
    anchor.nextElementSibling.focus({preventScroll:true});
    anchor.nextElementSibling.scrollIntoView({block:'start'});
    return true;
  }

  function panel(invite = false, preview = false) {
    const w = words();
    const active = enabled();
    const denied = supported && Notification.permission === 'denied';
    const button = (action, label, style = 'wt-btn wt-btn--secondary') =>
      `<button type="button" class="${style}" data-action="path-push-${action}" ${busy ? 'aria-disabled="true"' : ''}>${esc(label)}</button>`;
    if (invite && !install && !supported) return '';
    const note = install
      ? w.guideIntro
      : !supported
        ? w.pushMissing
        : denied
          ? (android ? w.guideAndroidBlocked : w.pushBlocked)
          : active
            ? w.pushOn
            : android ? w.guideAndroid : w.pushExplain;
    const control =
      active || get('pushOn')
        ? button('off', w.pushDisable, 'wt-text-action')
        : !install && supported && !denied
          ? button('on', w.pushEnable, 'wt-btn wt-btn--primary')
          : '';
    return `<section class="wt-push" data-push-panel="${invite ? 'invite' : preview ? 'preview' : 'settings'}">
      ${preview ? '' : `<strong>${esc(w.pushTitle)}</strong>`}<p>${esc(note)}</p>
      ${install ? guide(w) : ''}
      ${active && !invite ? button('test', armedUntil ? w.pushTestCancel : w.pushTest, 'wt-btn wt-btn--primary') : ''}
      ${control}
      ${invite && !active ? button('later', w.pushLater, 'wt-text-action') : ''}
      <span role="status">${esc(busy ? w.pushBusy : info)}</span>
    </section>`;
  }
  function redraw() {
    for (const el of document.querySelectorAll('[data-push-panel]')) {
      const active = document.activeElement;
      const held = el.contains(active) ? active.dataset.action : '';
      const next = document.createElement('template');
      next.innerHTML = panel(el.dataset.pushPanel === 'invite', el.dataset.pushPanel === 'preview');
      const status = el.querySelector('[role="status"]');
      const fresh = next.content.querySelector('[role="status"]');
      const message = fresh.textContent;
      fresh.remove();
      // Keep the live region itself: screen readers ignore a replaced one.
      for (const child of [...el.children]) if (child !== status) child.remove();
      status.before(...next.content.firstElementChild.children);
      if (status.textContent !== message) status.textContent = message;
      if (held) {
        const target = el.querySelector(`[data-action="${held}"]`) || el.querySelector('.wt-btn') || el;
        if (target === el) el.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  }
  function dismiss(selector, fallback) {
    const el = document.querySelector(selector);
    const focused = el?.contains(document.activeElement);
    el?.remove();
    if (focused) document.querySelector(fallback)?.focus({ preventScroll: true });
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
    if (name === 'guide-skip') {
      if (install) put('guideSkipped', true);
      return;
    }
    if (name === 'guide-later') {
      put('guideLater', true);
      dismiss('.wt-reminder', '[data-action="path-history"]');
      return;
    }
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
      dismiss('[data-push-panel="invite"]', '[data-action="path-duel-share"]');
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
  return { panel, offer, action, install, reminder, beforeDuel, guide: () => guide(words()) };
};
