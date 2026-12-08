// Jojo's Recipes — Service Worker v4
var CACHE = 'jojos-v4';
var OWN_ORIGIN = self.location.origin;

self.addEventListener('install', function(e) {
  self.skipWaiting();
});
self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(e) {
  var url = e.request.url;
  // Never intercept external API calls — let them go straight to the network
  if (!url.startsWith(OWN_ORIGIN)) return;
  // For own assets: network first, fall back to cache
  e.respondWith(
    fetch(e.request).then(function(res) {
      var clone = res.clone();
      caches.open(CACHE).then(function(cache) { cache.put(e.request, clone); });
      return res;
    }).catch(function() {
      return caches.match(e.request).then(function(cached) {
        return cached || Response.error();
      });
    })
  );
});
