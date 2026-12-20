const CACHE_NAME = "lilish-v6";

const FILES_TO_CACHE = [
  "./index.html",
  "./connexion.html",
  "./admin/index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/main.js",
  "./js/products.js",
  "./images/logo.webp",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/apple-touch-icon.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(FILES_TO_CACHE.map(async file => {
      const response = await fetch(new Request(file, { cache: "reload" }));
      if (!response.ok) {
        throw new Error("Impossible de mettre en cache " + file);
      }
      await cache.put(file, response);
    }));
  })());
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).catch(() =>
        event.request.mode === "navigate"
          ? caches.match("./index.html")
          : Promise.reject(new Error("Resource unavailable offline"))
      )
    )
  );
});