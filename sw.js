/* global self, caches */
/* sw.js - Service Worker */
/* Spec section 8: PWA / Offline / Service Worker */
/**
 * Single source of truth for version:
 * - sw.js is registered with a query string ?v=<WT_CONFIG.version>
 * - the SW reads its own URL to derive the cache version
 */
const SW_VERSION = (() => {
  try {
    const v = new URL(self.location.href).searchParams.get("v");
    if (typeof v !== "string" || !v.trim()) return "";
    const s = v.trim();
    if (!s) return "";
    if (!/^[a-zA-Z0-9._-]{1,32}$/.test(s)) return "";
    return s;
  } catch (_) {
    return "";
  }
})();

const APP_SCOPE = (() => {
  try {
    const v = new URL(self.location.href).searchParams.get("app");
    if (typeof v !== "string" || !v.trim()) return "";
    const s = v.trim();
    if (!/^[a-zA-Z0-9._-]{1,64}$/.test(s)) return "";
    return s;
  } catch (_) {
    return "";
  }
})();

const CACHE_PREFIX = APP_SCOPE ? `wt-${APP_SCOPE}` : "";
const CACHE_NAME = (SW_VERSION && CACHE_PREFIX) ? `${CACHE_PREFIX}-cache-${SW_VERSION}` : "";

// 8.1 Assets to cache (spec section 8.1)
// Kept as an explicit curated list for this no-build repo.
// If the shell grows further, generating this list from a build script would reduce drift.
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./fr.html",
  "./404.html",
  "./success.html",
  "./privacy.html",
  "./terms.html",
  "./press.html",
  "./poster.html",
  "./poster/index.html",
  "./poster.css",
  "./poster.js",
  "./club-link.js",
  "./poster-qr-vendor.js",
  "./share.html",
  "./share.css",
  "./share.js",
  "./style.css",
  "./app.bundle.js",
  "./config.js",
  "./wording-en.js",
  "./wording-fr.js",
  "./wording-bootstrap.js",
  "./i18n.js",
  "./analytics.js",
  "./wording.js",
  "./email.js",
  "./footer.js",
  "./i18n-toggle.js",
  "./success.js",
  "./content.json",
  "./manifest.json",
  "./manifest.fr.json",
  "./icons/android-chrome-192x192.png",
  "./icons/icon-192x192-maskable.png",
  "./icons/android-chrome-512x512.png",
  "./icons/brand-logo-512.png",
  "./icons/icon-512x512-maskable.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32x32.png",
  "./icons/favicon-16x16.png",
  "./icons/favicon.ico",
  "./icons/og-image.png",
  "./icons/og-image-fr.png"
];

// Reject incomplete installs so the active service worker keeps serving its cache.
// Intentionally excludes non-blocking helpers such as pwa.js and email.js:
// the core game must still boot even if install or mail flows are unavailable on first load.
const CRITICAL_ASSETS = [
  "./",
  "./index.html",
  "./fr.html",
  "./style.css",
  "./app.bundle.js",
  "./content.json"
];
// Install event: cache app shell (resilient: one missing asset must not brick install)
self.addEventListener("install", (event) => {
  if (!CACHE_NAME) return;

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Bust HTTP cache on install: force fresh copies from server.
      // Without this, GitHub Pages' aggressive caching serves stale files.
      const okByUrl = new Map();

      for (const url of ASSETS_TO_CACHE) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) throw new Error(`${url}: ${res.status}`);
          await cache.put(url, res.clone());
          okByUrl.set(url, true);
        } catch (_) {
          okByUrl.set(url, false);
        }
      }
      const missingCritical = CRITICAL_ASSETS.filter((url) => !okByUrl.get(url));
      if (missingCritical.length) {
        throw new Error(`Incomplete app cache: ${missingCritical.join(", ")}`);
      }
    })()
  );
});


// Activate event: clean old caches
self.addEventListener("activate", (event) => {
  if (!CACHE_NAME) return;

  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(`${CACHE_PREFIX}-`) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

// Helper: check if request is for Stripe
function isStripeRequest(href) {
  return href.includes("stripe.com") || href.includes("buy.stripe.com");
}

function isContentJson(pathname) {
  return pathname.endsWith("/content.json") || pathname.endsWith("content.json");
}

function getOfflineDocumentFallback(pathname) {
  const p = String(pathname || "").trim();
  switch (p) {
    case "/":
    case "/index.html":
      return "./index.html";
    case "/fr.html":
      return "./fr.html";
    case "/success.html":
      return "./success.html";
    case "/privacy.html":
      return "./privacy.html";
    case "/terms.html":
      return "./terms.html";
    case "/press.html":
      return "./press.html";
    case "/poster":
    case "/poster.html":
      return "./poster.html";
    case "/poster/":
      return "./poster/index.html";
    case "/share.html":
      return "./share.html";
    case "/404.html":
      return "./404.html";
    default:
      return "";
  }
}


function getAssetPathname(url) {
  try {
    const scopePath = new URL(self.registration.scope).pathname || "/";
    let path = String(url.pathname || "");

    if (scopePath !== "/" && path.startsWith(scopePath)) {
      path = path.slice(scopePath.length - 1);
    }

    return path || "/";
  } catch (_) {
    return String(url && url.pathname ? url.pathname : "");
  }
}

function isNetworkFirstAppShellRequest(req, url) {
  if (!req || !url) return false;

  if (req.mode === "navigate") return true;

  const path = getAssetPathname(url);

  if (
    path === "/" ||
    path === "/index.html" ||
    path === "/fr.html" ||
    path === "/404.html" ||
    path === "/success.html" ||
    path === "/privacy.html" ||
    path === "/terms.html" ||
    path === "/press.html"
    || path === "/poster"
    || path === "/poster.html"
    || path === "/poster/"
  ) {
    return true;
  }

  if (
    path === "/style.css" ||
    path === "/share.css" ||
    path === "/share.js" ||
    path === "/app.bundle.js" ||
    path.startsWith("/styles/") ||
    path === "/config.js" ||
    path === "/wording.js" ||
    path === "/wording-en.js" ||
    path === "/wording-fr.js" ||
    path === "/wording-bootstrap.js" ||
    path === "/i18n.js" ||
    path === "/analytics.js" ||
    path === "/i18n-toggle.js" ||
    path === "/content-adapter.js" ||
    path === "/icons.js" ||
    path === "/logic/rapidfire-logic.js" ||
    path === "/logic/leaderboard-logic.js" ||
    path === "/logic/path-logic.js" ||
    path === "/success.js" ||
    path === "/storage.js" ||
    path === "/game.js" ||
    path === "/ui-screen-paywall.js" ||
    path === "/ui-screen-end.js" ||
    path === "/ui-screen-landing.js" ||
    path === "/ui-path.js" ||
    path === "/ui-share.js" ||
    path === "/ui-install.js" ||
    path === "/ui-support.js" ||
    path === "/ui-stats-sharing.js" ||
    path === "/ui-checkout.js" ||
    path === "/ui-growth.js" ||
    path === "/ui-leaderboard.js" ||
    path === "/ui.js" ||
    path === "/pwa.js" ||
    path === "/email.js" ||
    path === "/footer.js" ||
    path === "/main.js" ||
    path === "/manifest.json" ||
    path === "/manifest.fr.json"
  ) {
    return true;
  }

  return false;
}

async function matchCacheWithSearchFallback(cache, req) {
  if (!cache || !req) return null;

  const exact = await cache.match(req);
  if (exact) return exact;

  try {
    const loose = await cache.match(req, { ignoreSearch: true });
    if (loose) return loose;
  } catch (_) {
    // ignoreSearch is broadly supported, but keep the SW defensive.
  }

  return null;
}

async function networkFirstWithCacheFallback(req, url) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const res = await fetch(req, { cache: "reload" });
    if (res && res.ok) {
      await cache.put(req, res.clone());
    }
    return res;
  } catch (_) {
    const cached = await matchCacheWithSearchFallback(cache, req);
    if (cached) return cached;

    if (req.mode === "navigate") {
      const fallbackUrl = getOfflineDocumentFallback(url.pathname) || "./404.html";
      const doc = await cache.match(fallbackUrl);
      if (doc) return doc;

      const shell = await cache.match("./index.html");
      if (shell && (url.pathname === "/" || url.pathname.endsWith("/index.html"))) return shell;

      return new Response("Offline", { status: 503 });
    }

    return new Response("", { status: 504 });
  }
}

async function cacheFirstWithNetworkFallback(req, url) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await matchCacheWithSearchFallback(cache, req);
  if (cached) return cached;

  try {
    const res = await fetch(req, { cache: "reload" });
    if (res && res.ok) {
      await cache.put(req, res.clone());
    }
    return res;
  } catch (_) {
    if (req.mode === "navigate") {
      const fallbackUrl = getOfflineDocumentFallback(url.pathname) || "./404.html";
      const doc = await cache.match(fallbackUrl);
      if (doc) return doc;

      const shell = await cache.match("./index.html");
      if (shell && (url.pathname === "/" || url.pathname.endsWith("/index.html"))) return shell;

      return new Response("Offline", { status: 503 });
    }

    return new Response("", { status: 504 });
  }
}

self.addEventListener("fetch", (event) => {
  if (!CACHE_NAME) return;

  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Never cache Stripe (spec)
  if (isStripeRequest(url.href)) return;

  // Same-origin only
  if (url.origin !== self.location.origin) return;

  // content.json: true stale-while-revalidate
  // Return cached instantly → revalidate in background → next visit gets fresh data.
  if (isContentJson(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(req);

        // Background revalidation (fire-and-forget)
        const fetchPromise = fetch(req)
          .then(async (res) => {
            if (res && res.ok) await cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        // Stale: return cache immediately if available
        if (cached) return cached;

        // Cold start (first visit, no cache): wait for network
        const res = await fetchPromise;
        if (res && res.ok) return res;

        return new Response(
          JSON.stringify({ error: "CONTENT_UNAVAILABLE" }),
          {
            status: 503,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store"
            }
          }
        );
      })()
    );
    return;
  }

  // App shell files are network-first so deployed fixes are not trapped behind an old cache.
  // Offline still works through the cached fallback path.
  if (isNetworkFirstAppShellRequest(req, url)) {
    event.respondWith(networkFirstWithCacheFallback(req, url));
    return;
  }

  // Media and other static assets: cache-first, then network.
  event.respondWith(cacheFirstWithNetworkFallback(req, url));
});

self.addEventListener("message", (event) => {
  const data = event && event.data ? event.data : null;
  if (!data || data.type !== "SKIP_WAITING") return;

  self.skipWaiting();
});

// Only show the first recorded result of a friend match. No remote URLs or
// arbitrary marketing messages are accepted in notification payloads.
self.addEventListener('push', event => {
  let p;
  try { p = event.data.json(); } catch { return; }
  if (p?.kind === 'test' && ['fr', 'en'].includes(p.lang)) {
    const fr = p.lang === 'fr';
    event.waitUntil(self.registration.showNotification(fr ? 'Test de notification' : 'Notification test', {
      body: fr ? 'Les notifications de défis fonctionnent sur cet appareil !' : 'Challenge notifications work on this device!',
      icon: './icons/android-chrome-192x192.png', tag: 'prq-push-test',
      lang: p.lang, data: { test: true, lang: p.lang }
    }));
    return;
  }
  if (p?.kind !== 'duel' || !/^[a-f0-9-]{36}$/.test(p.id) ||
      !Number.isSafeInteger(p.seq) || p.seq < 1 ||
      ![p.mine,p.other].every(n=>Number.isInteger(n) && n>=0 && n<=5)) return;
  const fr=p.lang==='fr';
  const name=String(p.name||'').slice(0,24) || (fr?'Un ami':'A friend');
  const title=fr ? 'Défi Pickleball' : 'Pickleball challenge';
  const result=fr ? ['Victoire !','Égalité !','Une revanche ?'] : ['You won!','A tie!','Rematch?'];
  const body=(fr ? 'Vous' : 'You')+' '+p.mine+'/5 · '+name+' '+p.other+'/5 · '+result[Math.sign(p.other-p.mine)+1];
  event.waitUntil(self.registration.showNotification(title,{
    body, icon:'./icons/android-chrome-192x192.png', tag:'prq-duel-'+p.seq,
    renotify:false, lang:fr?'fr':'en', data:{match:p.id,lang:fr?'fr':'en'}
  }));
});

self.addEventListener('notificationclick', event => {
  const data=event.notification.data;
  event.notification.close();
  if (data?.test) {
    const url = new URL(data.lang === 'fr' ? './fr.html' : './index.html', self.registration.scope);
    event.waitUntil(self.clients.openWindow(url.href));
    return;
  }
  if (!/^[a-f0-9-]{36}$/.test(data?.match)) return;
  const target=new URL(data.lang==='fr'?'./fr.html':'./index.html',self.registration.scope);
  target.searchParams.set('duelResult',data.match);
  event.waitUntil(self.clients.openWindow(target.href));
});
