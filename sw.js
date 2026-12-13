const CACHE = 'lx-search-v5-dawn-1';
const SHELL = ['css/dawn.css','index.html','js/search-engine.js','js/data-store.js','js/v3-ui.js','js/studio.js','vendor/fuse.min.mjs','css/polish.css','css/v3.css','css/studio.css','inter.woff2','manifest.json','favicon.svg','icon-spring.jpg','icon-192.png','icon-512.png'];
const base = self.registration.scope;
const urls = new Set(SHELL.map(path => new URL(path, base).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('lx-search-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (url.href === base) url.pathname += 'index.html';
  if (!urls.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.href)) || fetch(request)));
});
