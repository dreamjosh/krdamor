/* Dream Josh Smart Scan – Service Worker */
const CACHE_NAME = 'dreamjosh-smartscan-v2';
const ASSETS = [
  '/smartscan/index.html',
  '/smartscan/manifest.json',
  '/smartscan/admin-config.js',
  '/smartscan/logo.png',
  '/smartscan/icons/icon-192.png',
  '/smartscan/icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME && k.startsWith('dreamjosh-smartscan'))
            .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isHTML = e.request.destination === 'document' || url.pathname.endsWith('.html');
  if (isHTML) {
    e.respondWith(
      fetch(e.request).then(r => {
        const copy = r.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
        return r;
      }).catch(() => caches.match(e.request).then(res => res || caches.match('/smartscan/index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match('/smartscan/index.html')))
  );
});
