const CACHE_NAME = 'recipe-reader-v1';
const STATIC_ASSETS = [
  '/recipe-reader/',
  '/recipe-reader/index.html',
  '/recipe-reader/manifest.json',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // Only cache same-origin static assets — let Drive API calls pass through
  const url = new URL(event.request.url);
  if (url.hostname === 'www.googleapis.com' || url.hostname === 'accounts.google.com') {
    return; // Never cache auth or Drive requests
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
