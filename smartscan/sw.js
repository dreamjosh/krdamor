/* Dream Josh Smart Scan – Service Worker */
const CACHE_NAME = 'dreamjosh-smartscan-v1';
const ASSETS = [
  './',
  './Smartscan.html',
  './manifest.json'
   '/logo.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// Install – cache core assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c => c.addAll(ASSETS))
      .catch(() => {})
  );
  self.skipWaiting();
});

// Activate – clean old caches (only our own prefix)
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k.startsWith('dreamjosh-smartscan'))
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch – network-first for HTML, cache-first for assets, fallback to SmartScan.html
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);
  const isHTML = e.request.destination === 'document' || url.pathname.endsWith('.html');

  if (isHTML) {
    // Network first, fallback to cache
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const copy = r.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
          return r;
        })
        .catch(() => caches.match(e.request).then(res => res || caches.match('./SmartScan.html')))
    );
    return;
  }

  // For other assets: cache-first, then network
  e.respondWith(
    caches.match(e.request).then(res => {
      if (res) return res;
      return fetch(e.request).then(r => {
        const copy = r.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
        return r;
      }).catch(() => caches.match('./SmartScan.html'));
    })
  );
});
