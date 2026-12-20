const CACHE_NAME = 'dreamjosh-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  // यहाँ अपनी मुख्य CSS और JS फाइलों के पथ जोड़ें, उदाहरण:
  // '/css/style.css',
  // '/js/main.js',
];

// इंस्टॉल चरण: प्री-कैश मुख्य फाइलें
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(URLS_TO_CACHE))
  );
});

// फेच चरण: पहले कैश से खोजें, न मिलने पर नेटवर्क से अनुरोध करें
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      return cachedResponse || fetch(event.request);
    })
  );
});