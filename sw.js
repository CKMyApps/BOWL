const cacheName = 'bowl-v12-' + self.registration.scope;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
const assets = ['./', './index.html', './language.js?v=12', './pins.png', './game.js?v=11', './audio.js?v=11', './rules.js', './online.js?v=12', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets.map((url) => new Request(url, {cache: "reload"})))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.endsWith('-' + self.registration.scope) && key.startsWith('bowl-') && key !== cacheName).map((key) => caches.delete(key))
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
