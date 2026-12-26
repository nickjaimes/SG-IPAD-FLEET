/* SG Philippines Travel Buddy — offline pocket (GitHub door)
   Versioned cache: bump the version on each new step so an update
   replaces the pocket cleanly instead of mixing old and new files. */
var CACHE = "ptb-pocket-v3";

/* This file is served beside the guide's page on the GitHub door,
   so the page and its photos are at the same level / one folder down. */
var POCKET = [
  "./",
  "./index.html",
  "./assets/mayon.jpg",
  "./assets/manila.jpg",
  "./assets/cebu.jpg",
  "./assets/boracay.jpg",
  "./assets/palawan.jpg",
  "./assets/bohol.webp",
  "./assets/baguio.jpg",
  "./assets/siargao.webp"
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
        if (name !== CACHE && name.indexOf("ptb-pocket-") === 0) {
          return caches.delete(name);
        }
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

/* Cache-first for the guide's own files; anything else goes to the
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
