const CACHE_NAME = 'iqra-static-v11';
const STATIC_ASSETS = [
  './',
  './index.html',
  './css/style.css?v=2.4.0',
  './js/config.js?v=2.4.0',
  './js/quran-data.js?v=2.4.0',
  './js/api.js?v=2.4.0',
  './js/assistant-kb.js?v=2.4.0',
  './js/assistant.js?v=2.4.0',
  './js/app.js?v=2.4.0',
  './manifest.webmanifest',
  './assets/icons/favicon-32.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/avatars/qiro-avatar.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url || '';
  if (
    url.indexOf('script.google.com') !== -1 ||
    url.indexOf('script.googleusercontent.com') !== -1 ||
    req.destination === 'audio' ||
    req.destination === 'video' ||
    url.indexOf('/assets/audio/') !== -1 ||
    url.indexOf('.mp3') !== -1 ||
    req.headers.get('range')
  ) {
    return;
  }

  // Network-First untuk HTML, JS, dan CSS agar update di Vercel/GitHub langsung aktif tanpa cache lama
  const isCodeOrDoc = req.mode === 'navigate' || /\.(html|js|css)(\?|$)/i.test(url);
  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
