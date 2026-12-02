/* Keeps the whole app on the phone so it opens with no signal.
   Saved copy first, then a quiet update for next time. Change VERSION when files change. */
var VERSION = 'ff-2026-12-02-5';
var FILES = ['./', 'index.html', 'styles.css', 'app.js', 'engine.js', 'config/jamaica.js', 'lang/en.js', 'lang/patwa.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('ff-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  var ours = url.origin === self.location.origin;
  var font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || !(ours || font)) return;
  /* Ignore anything after "?" so shared links never store a second copy */
  var key = ours ? url.origin + url.pathname : e.request;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(key).then(function (saved) {
      var fresh = fetch(e.request).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
        return res;
      });
      if (!saved) return fresh;
      fresh.catch(function () {});
      return saved;
    });
  }));
});
