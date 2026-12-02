// Deep Delve service worker — website, installed PWA and the Capacitor Android app.
//
// * Page loads: NETWORK FIRST. Online you always get the newest index.html; if the
//   network is slow (> NAV_TIMEOUT_MS) or down, the last good copy is served instead,
//   and the slow request keeps running so the cache is fresh for next time.
// * Everything the game needs to start offline is cached: the page, icons, manifest,
//   the supabase-js library and the Google fonts.
// * Supabase (API / auth / realtime) is NEVER intercepted or cached.
//
// Bump CACHE_VERSION whenever you want every install to drop its old caches.
const CACHE_VERSION = 'v3';
const CACHE = 'deep-delve-' + CACHE_VERSION;
const NAV_KEY = 'index.html';
const NAV_TIMEOUT_MS = 3500;

const SHELL = [
  'index.html', 'manifest.webmanifest', 'logo_icon.svg',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Each file on its own: one missing icon must not stop the rest from being cached.
    await Promise.all([
      ...SHELL.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})),
      precacheCors(cache, SUPABASE_JS),
      precacheFonts(cache)
    ]);
    await self.skipWaiting();
  })());
});

async function precacheCors(cache, url) {
  try {
    const res = await fetch(url, { mode: 'cors', cache: 'reload' });
    if (res.ok) await cache.put(url, res);
  } catch (err) { /* offline during install: it will be cached on first use instead */ }
}

async function precacheFonts(cache) {
  try {
    const res = await fetch(FONTS_CSS, { mode: 'cors' });
    if (!res.ok) return;
    const css = await res.clone().text();
    await cache.put(FONTS_CSS, res);
    const files = Array.from(new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g) || []));
    await Promise.all(files.map((u) =>
      fetch(u, { mode: 'cors' }).then((r) => (r.ok ? cache.put(u, r) : null)).catch(() => {})));
  } catch (err) { /* best effort */ }
}

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('deep-delve-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never touch Supabase (auth, saves, realtime) — always live.
  if (/(^|\.)supabase\.(co|in|com)$/.test(url.hostname)) return;

  if (req.mode === 'navigate') {
    if (url.origin === self.location.origin) e.respondWith(handleNavigate(e, req));
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith(cacheWithRefresh(e, req, false));
    return;
  }
  if ((url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/@supabase/')) ||
      url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(cacheWithRefresh(e, req, true));
  }
});

// A response that came through a redirect can't be handed to a navigation as-is.
async function clean(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function handleNavigate(e, req) {
  const cache = await caches.open(CACHE);
  const cached = (await cache.match(NAV_KEY)) || (await cache.match('./'));
  // 'no-cache' = always revalidate with the server, so a fresh deploy is never hidden
  // behind the HTTP cache (GitHub Pages serves max-age=600).
  const network = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
    if (res && res.ok) cache.put(NAV_KEY, res.clone());
    return res;
  });
  e.waitUntil(network.catch(() => {}));

  if (!cached) {
    try { return await clean(await network); }
    catch (err) { return offlineNotice(); }
  }
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NAV_TIMEOUT_MS));
  try {
    const res = await Promise.race([network, timeout]);
    if (res && res.ok) return await clean(res);
  } catch (err) { /* offline */ }
  return cached;
}

function offlineNotice() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="background:#0A0E17;color:#E7ECF3;font-family:sans-serif;padding:32px;text-align:center">' +
    '<h2>Deep Delve</h2><p>You\'re offline and the game hasn\'t been saved on this device yet.<br>' +
    'Open it once while online, then it works offline too.</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// Serve the cached copy immediately (if any) and refresh it in the background.
async function cacheWithRefresh(e, req, allowOpaque) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  const refresh = fetch(req).then((res) => {
    if (res && (res.ok || (allowOpaque && res.type === 'opaque'))) cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  e.waitUntil(refresh);
  if (hit) return hit;
  return (await refresh) || Response.error();
}