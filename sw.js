const cacheName = 'bowl-pages-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
const assets = ['./', './index.html', './game.js', './audio.js', './rules.js', './online.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets.map((url) => new Request(url, {cache: "reload"})))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('bowl-') && key !== cacheName).map((key) => caches.delete(key))
  )));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !assets.some((asset) =>
    new URL(asset, self.registration.scope).href === event.request.url)) return;
  event.respondWith(caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(event.request);
    return event.request.mode === "navigate" ? fetch(event.request).catch(() => cached || Response.error()) : cached || fetch(event.request);
  }));
});
