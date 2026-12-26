/* SG World Travel Buddy — offline pocket (Step 1)
   Versioned cache: bump the version on each new step so an update
   replaces the pocket cleanly instead of mixing old and new files. */
var CACHE = "wtb-pocket-v3";

/* This file sits beside the guide's page at the door root,
   and its photos live under assets/. */
var POCKET = [
  "./",
  "./index.html",
  "./assets/hero-flight.jpg",
  "./assets/tokyo.jpg",
  "./assets/palawan.jpg",
  "./assets/bangkok.jpg",
  "./assets/seoul.png",
  "./assets/singapore.webp",
  "./assets/dubai.jpg",
  "./assets/paris.jpg",
  "./assets/rome.jpg",
  "./assets/london.jpg",
  "./assets/newyork.webp",
  "./assets/sydney.jpg"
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
        if (name !== CACHE && name.indexOf("wtb-pocket-") === 0) {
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
