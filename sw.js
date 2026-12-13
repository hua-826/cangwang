// 参悟 PWA 轻量离线外壳：网络优先（永不卡旧缓存），断网自动回退本地壳
const CACHE_NAME = 'canwu-shell-v27';
const SHELL_ASSETS = [
  './',
  './index.html',
  './engine.js?v=27',
  './study.js?v=27',
  './gua64.js?v=27',
  './shefu.js?v=27',
  './app.js?v=27',
  './manifest.json?v=27',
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
