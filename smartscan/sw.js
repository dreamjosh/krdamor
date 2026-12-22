const CACHE_NAME = 'dream-josh-smartscan-v1';
const ASSETS = [
  './',
  './SmartScan.html',
  './manifest.json'
];

// Install Event - Cache Files
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c => c.addAll(ASSETS))
      .catch(() => {})
  );
  self.skipWaiting();
});

// Activate Event - Clean Old Caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k.startsWith('dream-josh-smartscan'))
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch Event - Offline Support
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request).then(r => {
        const copy = r.clone();
        caches.open(CACHE_NAME)
          .then(c => c.put(e.request, copy))
          .catch(() => {});
        return r;
      }).catch(() => caches.match('./SmartScan.html')); // Fallback to SmartScan.html
    })
  );
});