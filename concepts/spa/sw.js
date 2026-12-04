/* Offline shell: cache the app files so the app opens instantly, even offline. */
// Change this number, and ?v= here and in index.html, with each release.
const CACHE = 'spa-v4';
const SHELL = [
  './',
  './index.html',
  './css/styles.css?v=4',
  './js/settings.js?v=4',
  './js/store.js?v=4',
  './js/app.js?v=4',
  './assets/icon.svg',
  './assets/icon-maskable.svg',
  './manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for app files (fresh when online), cache fallback when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
  );
});
