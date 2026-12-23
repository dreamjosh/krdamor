// ============================================================
// Dream Josh – Service Worker (Offline-Ready)
// ============================================================
const CACHE_NAME = 'dreamjosh-v2';

const PRECACHE_URLS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/logo.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// ---------- INSTALL ----------
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_URLS).catch(err => {
                console.warn('Precache partially failed:', err);
            }))
            .then(() => self.skipWaiting())
    );
});

// ---------- ACTIVATE ----------
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// ---------- FETCH ----------
self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    const isFirebase = url.hostname.includes('firebase') ||
                       url.hostname.includes('gstatic') ||
                       url.hostname.includes('googleapis');
    const isCDN = url.hostname.includes('cdnjs');

    // Firebase / CDN: नेटवर्क-फर्स्ट, फेल होने पर कैश
    if (isFirebase || isCDN) {
        event.respondWith(
            fetch(req)
                .then(res => {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
                    return res;
                })
                .catch(() => caches.match(req))
        );
        return;
    }

    // स्थानीय स्टैटिक: कैश-फर्स्ट
    event.respondWith(
        caches.match(req).then(cached => {
            if (cached) return cached;
            return fetch(req).then(res => {
                if (res && res.status === 200 && res.type === 'basic') {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
                }
                return res;
            }).catch(() => {
                // नेविगेशन विफल होने पर index.html दिखाएं
                if (req.mode === 'navigate') {
                    return caches.match('/index.html');
                }
            });
        })
    );
});

// ---------- MESSAGE ----------
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
