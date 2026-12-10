// Service Worker: makes Kalima+ start offline and installable as an app.
//
// - Page (navigation): network first, so a new deploy shows up on the next
//   start; after 3 s or offline the last cached page is used.
// - Own files (/assets/* have content hashes, fonts included): cache first.
//   All JS/CSS of the current build is cached on install (list below).
// Learning data never passes through here — it lives in IndexedDB (Dexie).

// v2: fonts are bundled now; drops the old Google Fonts entries.
const CACHE = 'kalima-v2';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png'];

// JS/CSS of this build, filled in by vite.config.js (serviceWorkerAssets).
// Stays empty in dev, where the service worker is not registered.
self.__ASSETS = [];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll([...SHELL, ...self.__ASSETS]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // Alte App-Caches weg; der Vers-Audio-Cache (kalima-audio-*, siehe
      // src/utils/verseAudio.js) bleibt über Updates hinweg.
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && !k.startsWith('kalima-audio-')).map((k) => caches.delete(k))))
      .then(() => caches.open(CACHE))
      .then(pruneAssets)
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
    }
    return response;
  } catch {
    return (await cache.match('/')) || Response.error();
  }
}

// Drop bundles of earlier deploys: every /assets/*.js|css not in this build.
// Fonts are kept: they are cached on first use, and their hashed names change
// only when the font itself does.
async function pruneAssets(cache) {
  const current = new Set(self.__ASSETS);
  for (const req of await cache.keys()) {
    const path = new URL(req.url).pathname;
    if (/^\/assets\/.*\.(js|css)$/.test(path) && !current.has(path)) await cache.delete(req);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  // ignoreVary: servers answer with `Vary: Origin`. Files cached on install
  // were fetched without an Origin header, the page's module scripts send one,
  // so a strict match would miss offline. Hashed files are the same either way.
  const hit = await cache.match(request, { ignoreVary: true });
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
