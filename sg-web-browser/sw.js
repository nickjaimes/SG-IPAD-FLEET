/* SG WEB BROWSER — offline pocket (Step 5)
   Versioned cache: bump the version on each new step so an update
   replaces the pocket cleanly instead of mixing old and new files.
   The pocket holds this door page itself, so the browser's front door
   can reopen; the sites beyond the doors still need signal. */
var CACHE = "sgwb-pocket-v2";

/* This file sits beside the page on the GitHub door, so the worker
   controls the door page itself — the true offline pocket. */
var POCKET = [
  "./",
  "./index.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(POCKET);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== CACHE && name.indexOf("sgwb-pocket-") === 0) {
          return caches.delete(name);
        }
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

/* Cache-first for the browser's own files; anything else goes to the
   network and a successful copy is tucked into the pocket. */
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(event.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(event.request, copy);
        }).catch(function () {});
        return res;
      });
    })
  );
});
