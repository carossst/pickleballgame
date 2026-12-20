// ui-share.js
// Extracted from ui.js to keep sharing flows isolated from the core UI shell.

(() => {
  "use strict";

  function getShareText(ui, helpers) {
    const { clampInt } = helpers || {};
    if (typeof clampInt !== "function") {
      throw new Error("WT_UI_Share helpers missing");
    }

    const cfg = ui.config || {};
    const shareCfg = cfg.share || {};
    if (!shareCfg.enabled) return "";

    const w = ui.wording || {};
    const share = w.share || {};

    function referralToken(value) {
      const input = String(value || '');
      let hash = 2166136261;
      for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(36).slice(0, 10);
    }

    function pickTemplate(templates, seed) {
      const list = Array.isArray(templates) ? templates.map((x) => String(x || "").trim()).filter(Boolean) : [];
      if (!list.length) return "";
      const safeSeed = Math.abs(Number(seed || 0));
      const idx = Number.isFinite(safeSeed) ? (safeSeed % list.length) : 0;
      return list[idx] || "";
    }

    const identity = cfg.identity || {};
    const appName = String(identity.appName || "").trim();
    const lastRun = (ui._runtime && ui._runtime.lastRun) ? ui._runtime.lastRun : {};
    const challengeIds = Array.isArray(lastRun.runItemIds)
      ? lastRun.runItemIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id >= 0).slice(0, 50)
      : [];
    let url = String(identity.appUrl || "").trim();
    try {
      const locale = window.WT_I18N && typeof window.WT_I18N.getLocale === "function"
        ? String(window.WT_I18N.getLocale() || "").trim()
        : "";
      const localizedUrls = (identity && typeof identity.appUrlsByLocale === "object")
        ? identity.appUrlsByLocale
        : null;
      const localizedUrl = localizedUrls && locale
        ? String(localizedUrls[locale] || "").trim()
        : "";
      if (localizedUrl) {
        url = localizedUrl;
      }
      if (url && locale) {
        const shareUrl = new URL(url);
        if (!localizedUrl) {
          shareUrl.searchParams.set("lang", locale);
        }
        shareUrl.searchParams.set('wt-source', 'share');
        const referralParam = String(cfg?.share?.referralParam || '').trim();
        const deviceUuid = ui.storage && typeof ui.storage.ensureLeaderboardDeviceUuid === 'function'
          ? String(ui.storage.ensureLeaderboardDeviceUuid() || '').trim()
          : '';
        if (referralParam && deviceUuid) {
          shareUrl.searchParams.set(referralParam, referralToken(deviceUuid));
        }
        if (challengeIds.length >= 2) shareUrl.searchParams.set('challenge', challengeIds.join('.'));
        url = shareUrl.toString();
      }
    } catch (_) { /* silent */ }

    const poolSize = clampInt(cfg?.game?.poolSize, 1, 9999);
    const maxChances = clampInt(cfg?.game?.maxChances, 1, 99);
    const scoreFP = clampInt(lastRun.scoreFP, 0, 99999);
    const bestScoreFP = clampInt(lastRun.bestScoreFP, 0, 99999);
    const scoreChallengeTpl = (scoreFP > 0)
      ? String(share.scoreChallengeWithBest || "").trim()
      : String(share.scoreChallengeWithoutBest || "").trim();
    const scoreChallenge = scoreChallengeTpl
      .replaceAll("{score}", String(scoreFP))
      .replaceAll("{bestScore}", String(bestScoreFP));

    let funFact = "";
    try {
      const items = Array.isArray(ui._runtime?.contentItems) ? ui._runtime.contentItems : [];
      const allIds = Array.isArray(lastRun.runItemIds) ? lastRun.runItemIds : [];

      if (items.length > 0 && allIds.length > 0) {
        const mistakeIds = Array.isArray(lastRun.mistakeIds) ? lastRun.mistakeIds : [];
        const findItem = (id) => items.find((x) => Number(x?.id) === Number(id)) || null;

        let pick = null;
        if (mistakeIds.length > 0) {
          pick = findItem(mistakeIds[mistakeIds.length - 1]);
        }

        if (!pick) {
          for (let i = allIds.length - 1; i >= 0; i--) {
            const it = findItem(allIds[i]);
            if (it && it.correctAnswer === false) { pick = it; break; }
          }
        }

        if (!pick) {
          pick = findItem(allIds[allIds.length - 1]);
        }

        if (pick) {
          const questionText = String(pick.question || "").trim();
          const isTrap = (pick.correctAnswer === false);

          if (questionText) {
            const tpls = isTrap
              ? (Array.isArray(share.funFactTemplatesTrap) ? share.funFactTemplatesTrap : [])
              : (Array.isArray(share.funFactTemplatesTrue) ? share.funFactTemplatesTrue : []);
            const tpl = pickTemplate(tpls, Number(pick?.id || 0) + scoreFP);

            if (tpl) {
              funFact = tpl.replaceAll("{question}", questionText);
            }
          }
        }
      }
    } catch (_) {
      funFact = "";
    }

    // Daily challenge: a short result with no answer in it, like a daily word game.
    // Everyone gets the same questions that day, and the link replays them.
    const dailyText = buildDailyResultText(share, lastRun, url, clampInt);
    if (dailyText) {
      ui._runtime = ui._runtime || {};
      ui._runtime.lastShareText = dailyText;
      return dailyText;
    }

    const template = String(share.template || "").trim();
    if (!template) return "";

    const text = template
      .replaceAll("{appName}", appName)
      .replaceAll("{url}", url)
      .replaceAll("{poolSize}", String(poolSize))
      .replaceAll("{maxChances}", String(maxChances))
      .replaceAll("{score}", String(scoreFP))
      .replaceAll("{bestScore}", String(bestScoreFP))
      .replaceAll("{scoreChallenge}", scoreChallenge)
      .replaceAll("{funFact}", funFact);

    ui._runtime = ui._runtime || {};
    ui._runtime.lastShareText = text;

    return text;
  }

  function currentLocale() {
    return window.WT_I18N && typeof window.WT_I18N.getLocale === "function"
      ? String(window.WT_I18N.getLocale() || "").trim() || "en"
      : "en";
  }

  // "1 point" in both languages, "0 point" in French, "0 points" in English.
  function formatPoints(share, score) {
    const one = String(share.dailyPointOne || "").trim();
    const many = String(share.dailyPointMany || "").trim();
    if (!one || !many) return String(score);
    let isOne = score === 1;
    try {
      isOne = new Intl.PluralRules(currentLocale()).select(score) === "one";
    } catch (_) {}
    return (isOne ? one : many).replaceAll("{score}", String(score));
  }

  function formatDayKey(dayKey) {
    const key = String(dayKey || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return "";
    try {
      const locale = currentLocale();
      // The day key is a UTC date, shared by every player: format it in UTC too.
      return new Date(`${key}T12:00:00Z`).toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        timeZone: "UTC"
      });
    } catch (_) {
      return key;
    }
  }

  function buildDailyResultText(share, lastRun, url, clampInt) {
    const run = lastRun || {};
    if (String(run.challengeKind || "") !== "DAILY") return "";
    const template = String(share.dailyTemplate || "").trim();
    const target = clampInt(run.dailyTargetScore, 0, 99999);
    if (!template || target <= 0) return "";

    const score = clampInt(run.scoreFP, 0, 99999);
    const cleared = run.dailyChallengeCompleted === true;
    const resultTpl = String(cleared ? share.dailyCleared : share.dailyMissed || "").trim();
    const result = resultTpl
      .replaceAll("{points}", formatPoints(share, score))
      .replaceAll("{score}", String(score))
      .replaceAll("{target}", String(target));

    const outcomes = Array.isArray(run.outcomes) ? run.outcomes.slice(0, 30) : [];
    const right = String(share.dailyRightMark || "").trim();
    const wrong = String(share.dailyWrongMark || "").trim();
    const grid = (right && wrong) ? outcomes.map((ok) => (ok === true ? right : wrong)).join("") : "";

    return template
      .replaceAll("{date}", formatDayKey(run.dailyTicketDayKey))
      .replaceAll("{result}", result)
      .replaceAll("{correct}", String(outcomes.filter(ok => ok === true).length))
      .replaceAll("{total}", String(outcomes.length))
      .replaceAll("{grid}", grid)
      .replaceAll("{url}", url)
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  async function copy(ui, helpers) {
    const { clampInt, toastNow } = helpers || {};
    if (typeof clampInt !== "function" || typeof toastNow !== "function") {
      throw new Error("WT_UI_Share helpers missing");
    }

    const text = String(getShareText(ui, helpers) || "").trim();
    if (!text) return;

    const w = ui.wording || {};
    const share = w.share || {};

    try {
      await navigator.clipboard.writeText(text);
      if (ui.storage && typeof ui.storage.markShareClicked === "function") {
        ui.storage.markShareClicked();
      }
      const okMsg = String(share.toastCopied || "").trim();
      if (okMsg) toastNow(ui.config, okMsg);
    } catch (_) {
      toastNow(ui.config, String(w.system?.copyFailed || "").trim());
    }
  }

  function sendEmail(ui, helpers) {
    const { clampInt } = helpers || {};
    if (typeof clampInt !== "function") {
      throw new Error("WT_UI_Share helpers missing");
    }

    const w = ui.wording || {};
    const share = w.share || {};
    const subjectRaw = String(share.emailSubject || "").trim();
    if (!subjectRaw) return;

    const text = String(getShareText(ui, helpers) || "").trim();
    if (!text) return;

    const subject = encodeURIComponent(subjectRaw);
    const body = encodeURIComponent(text);

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  async function shareNative(ui, helpers) {
    const { toastNow } = helpers || {};
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return { ok: false, reason: 'UNAVAILABLE' };
    }

    const text = String(getShareText(ui, helpers) || '').trim();
    if (!text) return { ok: false, reason: 'EMPTY' };

    try {
      await navigator.share({
        title: String(ui.config?.identity?.appName || '').trim(),
        text
      });
      if (ui.storage && typeof ui.storage.markShareClicked === 'function') {
        ui.storage.markShareClicked();
      }
      if (window.WT_Analytics?.trackFunnel) {
        window.WT_Analytics.trackFunnel(
          'share_native',
          window.WT_Analytics.inferUiContext(ui, { share_channel: 'native' })
        );
      }
      const message = String(ui.wording?.share?.toastShared || '').trim();
      if (message && typeof toastNow === 'function') toastNow(ui.config, message);
      return { ok: true };
    } catch (error) {
      if (error && error.name === 'AbortError') return { ok: false, reason: 'CANCELLED' };
      return { ok: false, reason: 'FAILED' };
    }
  }

  window.WT_UI_Share = {
    getShareText,
    buildDailyResultText,
    copy,
    sendEmail,
    shareNative
  };
})();
