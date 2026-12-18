const CACHE_NAME = "asoo-edu-pwa-v2";
const APP_FILES = [
  "./login.html",
  "./index.html",
  "./style.css",
  "./library.css",
  "./manifest.json",
  "./icon.svg"
];

self.addEventListener("install", function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(APP_FILES);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.map(function(key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(event) {
  if (event.request.method !== "GET") return;
  var url = event.request.url || "";
  
  // Never cache live Firebase or external CDN requests
  if (url.indexOf("https://googleapis.com") !== -1 || url.indexOf("gstatic.com") !== -1) {
    return;
  }
  
  event.respondWith(
    fetch(event.request)
    .then(function(response) {
      if (response && response.status === 200 && response.type === "basic") {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    })
    .catch(function() {
      return caches.match(event.request);
    })
  );
});