const CACHE = "expiry-tracker-v1";

const FILES = [
  "./",
  "index.html",
  "style.css",
  "db.js",
  "scanner.js",
  "app.js",
  "dexie.min.js",
  "zxing.min.js",
  "manifest.json",
  "icon-192.png",
  "icon-512.png"
];

// 1. First time: save all the files
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

// 2. Clean up old saved versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 3. Every request: use the saved copy first, else go to the network
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((saved) => saved || fetch(event.request))
  );
});