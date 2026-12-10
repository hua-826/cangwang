// 参悟 PWA 轻量离线外壳：网络优先（永不卡旧缓存），断网自动回退本地壳
const CACHE_NAME = 'canwu-shell-v22';
const SHELL_ASSETS = [
  './',
  './index.html',
  './engine.js?v=22',
  './study.js?v=22',
  './gua64.js?v=22',
  './ink3d.js?v=22',
  './app.js?v=22',
  './assets/ink-banner-light.jpg',
  './assets/ink-bg-scroll.jpg',
  './manifest.json?v=22',
  './icon.png.JPG'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then(resp => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
  );
});
