// Service Worker: makes Kalima+ start offline and installable as an app.
//
// - Page (navigation): network first, so a new deploy shows up on the next
//   start; after 3 s or offline the last cached page is used.
// - Own files (/assets/* have content hashes, fonts included): cache first.
// Learning data never passes through here — it lives in IndexedDB (Dexie).

// v2: fonts are bundled now; drops the old Google Fonts entries.
const CACHE = 'kalima-v2';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

async function networkFirstPage(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await Promise.race([fetch(request), timeout(3000)]);
    if (response.ok) {
      await cache.put('/', response.clone());
      pruneAssets(cache, await response.clone().text());
    }
    return response;
  } catch {
    return (await cache.match('/')) || Response.error();
  }
}

// Drop bundles of earlier deploys: every /assets/*.js|css the current page
// does not reference. Fonts are kept: the page only references them through
// the CSS, and their hashed names change only when the font itself does.
// (The app has no lazily loaded chunks; with code splitting this would need
// the build manifest instead.)
async function pruneAssets(cache, html) {
  for (const req of await cache.keys()) {
    const path = new URL(req.url).pathname;
    if (/^\/assets\/.*\.(js|css)$/.test(path) && !html.includes(path)) await cache.delete(req);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(networkFirstPage(request));
  } else if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(request));
  }
  // Everything else (e.g. a sync backend) goes straight to the network.
});
