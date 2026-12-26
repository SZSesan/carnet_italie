const CACHE = 'italia-pwa-v6';
const ASSETS = [
  './index.html',
  './manifest.webmanifest',
  './icons/italia.svg',
  './offline.html',
  ...[
    'vendor/leaflet.js',
    'vendor/leaflet.css',
    'base.css',
    'carnet.css',
    'guide.js',
    'lectures.js',
    'journal.js',
    'journal.css',
    'outils.js',
    'carnet.js',
    'carte.js',
  ].map((x) => './' + x + '?v=6'),
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(
        ASSETS.map((url) => new Request(new URL(url, self.registration.scope), { cache: 'reload' })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => /^italia-pwa-v[0-5]$/.test(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (req.mode === 'navigate') {
        try {
          const response = await fetch(req);
          if (response.ok) return response;
        } catch {}
        return (
          (await cache.match('./index.html')) || (await cache.match('./offline.html')) || Response.error()
        );
      }
      return (await cache.match(req)) || fetch(req);
    })(),
  );
});
