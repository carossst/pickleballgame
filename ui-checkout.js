// ui-checkout.js
// Extracted from ui.js to keep checkout and paywall timer flows isolated from the core UI shell.

(() => {
  "use strict";

  function clampCount(value, max) {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(Math.floor(n), Number.isFinite(max) ? max : 99999);
  }

  function getCheckoutAnalyticsExtras(ui, priceKey) {
    const runtime = ui && ui._runtime ? ui._runtime : {};
    const lastRun = runtime.lastRun || {};
    const out = {
      price_key: priceKey
    };

    const fromState = String(ui?._nav?.paywallFromState || "").trim();
    if (fromState) out.from_state = fromState.toLowerCase();

    const mode = String(lastRun.mode || runtime.runMode || "").trim();
    if (mode) out.mode = mode;

    const runType = String(lastRun.runType || runtime.runType || "").trim();
    if (runType) out.run_type = runType;

    if (Array.isArray(lastRun.mistakeIds)) {
      out.mistakes_count = clampCount(lastRun.mistakeIds.length, 999);
    }

    try {
      if (ui.storage && typeof ui.storage.getActiveMistakesCount === "function") {
        out.active_mistakes_count = clampCount(ui.storage.getActiveMistakesCount(), 99999);
      }
    } catch (_) { /* silent */ }

    try {
      if (ui.storage && typeof ui.storage.getSeenItemIds === "function") {
        const seen = ui.storage.getSeenItemIds();
        if (Array.isArray(seen)) out.seen_count = clampCount(seen.length, 99999);
      }
    } catch (_) { /* silent */ }

    return out;
  }

  function startPaywallTicker(ui, helpers) {
    const {
      syncScopedRenderTicker,
      shouldRefreshPaywallTimer,
      isEarlyPriceWindowActive
    } = helpers || {};

    if (
      typeof syncScopedRenderTicker !== "function" ||
      typeof shouldRefreshPaywallTimer !== "function" ||
      typeof isEarlyPriceWindowActive !== "function"
    ) {
      throw new Error("WT_UI_Checkout helpers missing");
    }

    const ms = Number(ui.config?.ui?.paywallTickerMs);
    if (!Number.isFinite(ms) || ms < 200 || ms > 2000) return;

    stopPaywallTicker(ui, helpers);

    ui._paywallTickerId = syncScopedRenderTicker(ui, {
      key: "paywall.ticker",
      scope: "paywall",
      shouldRun: shouldRefreshPaywallTimer,
      shouldContinueAfterRender: (candidateUi) =>
        shouldRefreshPaywallTimer(candidateUi) && isEarlyPriceWindowActive(candidateUi.storage),
      // A screen that shows no countdown only needs one redraw, when the
      // early price ends, so that the price it shows stays right.
      getDelayMs: (candidateUi) => {
        const shown =
          typeof document === "undefined" ||
          !!document.querySelector(".wt-paywall-timer");
        if (shown) return Math.floor(ms);
        const left = Number(candidateUi?.storage?.getEarlyPriceState?.()?.remainingMs || 0);
        return Math.floor(Math.max(ms, left + 250));
      },
      onStop: (candidateUi) => {
        if (candidateUi) candidateUi._paywallTickerId = null;
      }
    });
  }

  function stopPaywallTicker(ui, helpers) {
    const { clearUiTimer } = helpers || {};
    if (typeof clearUiTimer !== "function") {
      throw new Error("WT_UI_Checkout helpers missing");
    }

    clearUiTimer("paywall.ticker");
    ui._paywallTickerId = null;
  }

  function checkout(ui, priceKey, event, helpers) {
    const { isOnline, toastNow } = helpers || {};
    if (typeof isOnline !== "function" || typeof toastNow !== "function") {
      throw new Error("WT_UI_Checkout helpers missing");
    }

    if (!isOnline()) {
      const msg = String(ui.wording?.system?.offlinePayment || "").trim();
      if (msg) toastNow(ui.config, msg);
      return;
    }

    const cfg = ui.config || {};
    const key = String(priceKey || "").toUpperCase();
    const url = (key === "EARLY")
      ? String(cfg.stripeEarlyPaymentUrl || "").trim()
      : String(cfg.stripeStandardPaymentUrl || "").trim();

    const sourceBtn = (event && event.target && event.target.closest)
      ? event.target.closest("button[data-action], a[data-action]")
      : null;

    const redirectLabel = String(ui.wording?.paywall?.checkoutRedirecting || "").trim();
    const previousLabel = sourceBtn ? String(sourceBtn.textContent || "").trim() : "";

    const resetCheckoutButton = () => {
      if (!sourceBtn) return;
      sourceBtn.disabled = false;
      sourceBtn.removeAttribute("aria-busy");
      if (previousLabel) sourceBtn.textContent = previousLabel;
    };

    if (!url) {
      resetCheckoutButton();
      return;
    }

    try {
      const urlObj = new URL(url);
      const allowedHosts = ["buy.stripe.com", "checkout.stripe.com"];
      if (
        urlObj.protocol !== "https:" ||
        !allowedHosts.includes(urlObj.hostname) ||
        urlObj.port || urlObj.username || urlObj.password
      ) {
        console.error("[WT Security] Invalid Stripe destination");
        resetCheckoutButton();
        return;
      }
    } catch (_) {
      console.error("[WT Security] Invalid Stripe URL");
      resetCheckoutButton();
      return;
    }

    try {
      ui.storage?.markCheckoutStarted?.(key);
    } catch (_) { /* Checkout can continue without local storage. */ }

    if (sourceBtn) {
      sourceBtn.disabled = true;
      sourceBtn.setAttribute("aria-busy", "true");
      if (redirectLabel) sourceBtn.textContent = redirectLabel;
    }

    try {
      if (
        window.WT_Analytics &&
        typeof window.WT_Analytics.trackFunnel === "function" &&
        typeof window.WT_Analytics.inferUiContext === "function"
      ) {
        window.WT_Analytics.trackFunnel(
          "checkout_start",
          window.WT_Analytics.inferUiContext(
            ui,
            getCheckoutAnalyticsExtras(ui, key)
          )
        );
      }
    } catch (_) { /* silent */ }

    window.location.href = url;
  }

  function applyUpdateToast(ui, helpers) {
    const { el } = helpers || {};
    if (typeof el !== "function") {
      throw new Error("WT_UI_Checkout helpers missing");
    }

    const node = el("update-toast");
    try {
      if (window.Logger && typeof window.Logger.log === "function") {
        window.Logger.log("[UPDATE] applyUpdateToast", {
          hasNode: !!node,
          ready: window.__WT_SW_UPDATE_READY__ === true,
          inFlight: window.__WT_SW_UPDATE_IN_FLIGHT__ === true
        });
      }
    } catch (_) { /* silent */ }

    if (!node) return;

    if (window.__WT_SW_UPDATE_READY__ === true) {
      if (typeof window.__WT_APPLY_SW_UPDATE__ === "function") {
        window.__WT_APPLY_SW_UPDATE__();
      } else {
        location.reload();
      }
      return;
    }

    node.classList.remove("wt-toast--visible");
  }

  window.WT_UI_Checkout = {
    startPaywallTicker,
    stopPaywallTicker,
    checkout,
    applyUpdateToast
  };
})();
