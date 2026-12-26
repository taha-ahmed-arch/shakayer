/* دفتر الشكاير — service worker
   بيخزّن التطبيق كامل على الجهاز عشان يفتح من غير نت.
   مع كل نشر جديد بنغيّر رقم النسخة، فالنسخة القديمة بتتمسح والجديدة بتحل مكانها. */
var VERSION = 'shakayer-v31-2026-12-26';
var SHELL = './index.html';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-32.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png', './aref-ruqaa-bold.woff2', './watermark-stamp.png', './header-lockup.png', './apple-touch-icon.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(ASSETS.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== VERSION) return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  var key = request.mode === 'navigate' ? SHELL : request;

  event.respondWith(
    caches.match(key).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(VERSION).then(function (cache) { cache.put(key, copy); });
        }
        return response;
      });
      if (cached) {
        network.catch(function () {});
        return cached;
      }
      return network.catch(function () {
        return caches.match(SHELL);
      });
    })
  );
});

self.addEventListener('message', function (event) {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
