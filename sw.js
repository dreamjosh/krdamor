// ============================================================
// Dream Josh – Service Worker
// ============================================================
const CACHE_NAME = 'dreamjosh-v1';

// प्री-कैश की जाने वाली मुख्य फ़ाइलें
const PRECACHE_URLS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/icon.png'
    // अपनी अन्य मुख्य CSS/JS फ़ाइलें यहाँ जोड़ें, जैसे:
    // '/css/style.css',
    // '/js/main.js'
];

// ---------- INSTALL ----------
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_URLS))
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

    // Firebase / CDN के लिए नेटवर्क-फर्स्ट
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

    // स्थानीय स्टैटिक फ़ाइलों के लिए कैश-फर्स्ट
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
