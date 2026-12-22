// Anonymous friend challenges. Only the public match ID goes into shared URLs.
(() => {
  'use strict';
  const base = window.WT_CONFIG.duelApi;
  const prefix = 'prq.friends.v1.';
  const ttl = 90 * 86400000;
  const get = (k, fallback = '') => {
    try {
      return JSON.parse(localStorage.getItem(prefix + k)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  function put(k, value) {
    try {
      localStorage.setItem(prefix + k, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  const words = () => window.WT_WORDING.path;
  const lang = () => document.documentElement.lang.slice(0, 2);
  const makeId = () => window.crypto?.randomUUID?.() || '';
  function identify() {
    const known = get('secret');
    if (known) return known;
    const id = makeId();
    return id && put('secret', id) ? id : '';
  }
  function fromURL() {
    const id = new URLSearchParams(location.search).get('match');
    return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      id
    )
      ? id
      : '';
  }
  function nickname(p, esc) {
    const w = words();
    return `<div class="wt-alias"><label for="wt-duel-name">${esc(w.friendAlias)}</label>
      <input id="wt-duel-name" maxlength="24" autocomplete="off" value="${esc(p.alias || '')}">
      <small>${esc(p.match ? w.friendNotice : w.friendSharing)}</small>
      ${alerts.install && !p.match ? `<small>${esc(w.pushBefore)}</small>` : ''}</div>`;
  }
  function capture(p) {
    const field = document.getElementById('wt-duel-name');
    if (!field) return;
    p.alias = field.value
      .normalize()
      .replace(/[^\p{L}\p{M}\p{N} ._’'-]/gu, '')
      .trim()
      .slice(0, 24);
  }
  function prepare(p) {
    if (!p.publicId && identify()) p.publicId = makeId();
  }
  let lastStatus = {};
  function message(id) {
    return id && lastStatus.id === id ? lastStatus.text : '';
  }
  function enqueue(p, route) {
    const id = route === 'create' ? p.publicId : p.match;
    if (!id) return;
    status(words().friendSync, id);
    const job = {
      id,
      route,
      name: p.alias || '',
      ids: p.ids,
      picks: p.answers.map((a) => a.picked),
      target: p.opponent,
      at: Date.now()
    };
    const key = route + '.' + id;
    if (!identify() || (!get(key) && !put(key, job))) {
      status(words().friendUnavailable, id);
      return;
    }
    sync(true);
  }
  function pending() {
    const jobs = [];
    try {
      for (const key of Object.keys(localStorage)) {
        if (
          !key.startsWith(prefix + 'create.') &&
          !key.startsWith(prefix + 'finish.')
        )
          continue;
        const job = get(key.slice(prefix.length));
        if (job && job.at > Date.now() - ttl) jobs.push({ key, job });
        else localStorage.removeItem(key);
      }
    } catch {}
    return jobs;
  }
  async function post(route, data = {}) {
    const res = await fetch(base + '/' + route, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      // Avoid a CORS preflight while the page is closing.
      headers: { 'Content-Type': route === 'push/test' ? 'text/plain' : 'application/json' },
      body: JSON.stringify({ ...data, secret: get('secret') }),
      signal: AbortSignal.timeout(9000)
    });
    const payload = await res.json();
    if (!res.ok)
      throw Object.assign(new Error('duel'), {
        code: res.status,
        reason: payload.error
      });
    return payload;
  }
  const alerts = window.WT_ChallengeAlerts({
    get,
    put,
    identify,
    post,
    words,
    lang
  });
  let highlighted = '';
  let historyEscape;
  let running = false,
    again = false,
    last = 0,
    offline = false;
  function rows() {
    return get('rows', []).filter((row) => row.created > Date.now() - ttl);
  }
  function status(message, id) {
    if (id) lastStatus = { id, text: message };
    const el = document.getElementById('wt-sync');
    if (el && (!id || el.dataset.match === id || el.dataset.out === id))
      el.textContent = message;
  }
  function unseen() {
    return rows().filter((r) => r.sent && r.seq > get('seen', 0)).length;
  }
  function homeText() {
    const w = words(),
      count = unseen();
    return count ? w.friendUpdates.replace('{n}', count) : w.friendHistory;
  }
  function update() {
    const btn = document.querySelector('[data-action="path-history"]');
    if (btn) {
      btn.textContent = homeText();
      btn.classList.toggle('has-news', unseen() > 0);
    }
    const list = document.getElementById('wt-history');
    if (list) {
      const markup = table(historyEscape);
      if (list.innerHTML !== markup) list.innerHTML = markup;
      markRead();
    }
  }
  async function sync(force = false) {
    if (!get('secret')) {
      if (force && document.getElementById('wt-history'))
        status(words().friendUpdated); // The table already says it is empty.
      return;
    }
    if (running) {
      if (force) again = true;
      return;
    }
    if (!force && Date.now() - last < 20000) return;
    last = Date.now();
    running = true;
    const w = words();
    if (force && document.getElementById('wt-history')) status(w.friendSync);
    try {
      for (const { key, job } of pending()) {
        try {
          const result = await post(job.route, job);
          localStorage.removeItem(key);
          if (job.route === 'finish') {
            status(w.friendSent.replace('{score}', result.score), job.id);
          } else status(w.friendReady, job.id);
        } catch (err) {
          if (
            [400, 409].includes(err.code) ||
            (err.code === 404 && Date.now() - job.at > 60000)
          ) {
            localStorage.removeItem(key);
            status(
              err.reason === 'self' ? w.friendSelf : w.friendUnavailable,
              job.id
            );
          } else status(w.friendPending, job.id);
        }
      }
      const data = await post('history');
      if (Array.isArray(data.rows)) put('rows', data.rows);
      offline = false;
    } catch {
      offline = true;
    } finally {
      running = false;
      if (document.getElementById('wt-history') && force)
        status(offline || pending().length ? w.friendPending : w.friendUpdated);
      update();
      if (again) {
        again = false;
        sync(true);
      }
    }
  }
  function markRead() {
    put(
      'seen',
      Math.max(
        get('seen', 0),
        ...rows()
          .filter((r) => r.sent)
          .map((r) => r.seq || 0)
      )
    );
  }
  function link(row) {
    const url = new URL(
      lang() === 'fr' ? './fr.html' : './index.html',
      location.href
    );
    url.searchParams.set('duel', '1-' + row.questions + '-' + row.mine);
    url.searchParams.set('match', row.id);
    return url.href;
  }
  async function copy(id) {
    const row = rows().find((r) => r.sent && r.id === id);
    if (!row) return;
    const url = link(row);
    try {
      await navigator.clipboard.writeText(url);
      status(words().duelCopied);
    } catch {
      window.prompt(words().duelManual, url);
    }
  }
  function table(esc) {
    const list = rows(),
      w = words();
    const totals = [0, 0, 0];
    const groups = new Map();
    for (const row of list) {
      if (row.other != null) totals[Math.sign(row.other - row.mine) + 1]++;
      if (!groups.has(row.id)) groups.set(row.id, []);
      groups.get(row.id).push(row);
    }
    const labels = [w.friendWin, w.friendTie, w.friendLoss];
    const summary = labels
      .map(
        (label, i) => `<div><strong>${totals[i]}</strong> ${esc(label)}</div>`
      )
      .join('');
    const cards = Array.from(groups.values())
      .sort(
        (a, b) =>
          Number(b[0].id === highlighted) - Number(a[0].id === highlighted) ||
          (b[0].played || b[0].created) - (a[0].played || a[0].created)
      )
      .map((group) => {
        const first = group[0];
        const date = new Date(first.created).toLocaleString(lang(), {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        });
        const lines = group
          .map((r) => {
            if (r.other == null) return `<li>${esc(w.friendWaiting)}</li>`;
            const state = Math.sign(r.other - r.mine) + 1;
            const name = r.opponent || w.friendAnon;
            return `<li><span>${esc(name)} · ${r.other}/5</span><b class="outcome-${state}">${esc([w.friendVictory, w.friendDraw, w.friendDefeat][state])}</b></li>`;
          })
          .join('');
        return `<article class="wt-match${first.id === highlighted ? ' wt-match-new' : ''}"><small>${esc(first.sent ? w.friendOutgoing : w.friendIncoming)} · ${esc(date)} · #${esc(first.id.slice(0, 5))}</small>
        <h2>${esc(w.duelScore.replace('{score}', first.mine))}</h2>
        <ul>${lines}</ul>
        <div>${first.sent ? `<button class="wt-text-action" data-action="path-match-copy" data-match="${esc(first.id)}">${esc(w.duelCopy)}</button>` : ''}
        ${first.other != null ? `<button class="wt-text-action" data-action="path-duel-start">${esc(w.friendRematch)}</button>` : ''}</div></article>`;
      })
      .join('');
    return `<div class="wt-totals">${summary}</div>
      ${pending().length || offline ? `<p role="status">${esc(w.friendPending)}</p>` : ''}
      ${cards || `<p>${esc(w.friendEmpty)}</p>`}`;
  }
  function render(esc, match) {
    highlighted = match || '';
    const w = words();
    historyEscape = esc;
    const content = table(esc);
    markRead();
    return `<div class="wt-container" data-wt-state="path"><section class="wt-card wt-path">
      <button class="wt-text-action" data-action="go-home">${esc(w.backHome)}</button>
      <h1 class="wt-path__title">${esc(w.friendHistory)}</h1>
      <p class="wt-sub">${esc(w.friendHelp)}</p>
      <button class="wt-btn wt-btn--primary" data-action="path-duel-start">${esc(w.duelNew)}</button>
      <button class="wt-text-action wt-refresh" data-action="path-refresh">${esc(w.friendRefresh)}</button>
      <div id="wt-sync" role="status"></div>
      <details class="wt-alert-settings"${!content || (!match && !rows().length) ? ' open' : ''}>
        <summary>${esc(w.pushSettings)}</summary>
        ${alerts.panel()}
      </details>
      <div id="wt-history">${content}</div>
    </section></div>`;
  }
  function watch() {
    if (
      !document.hidden &&
      get('secret') &&
      (document.querySelector('[data-action="path-history"],#wt-history') ||
        pending().length)
    )
      sync();
  }
  window.addEventListener('online', () => sync(true));
  window.addEventListener('focus', watch);
  document.addEventListener('visibilitychange', watch);
  window.setInterval(watch, 25000);
  window.WT_Friends = {
    alerts,
    message,
    fromURL,
    nickname,
    capture,
    prepare,
    enqueue,
    render,
    sync,
    copy,
    homeText,
    unseen,
    watch
  };
})();
