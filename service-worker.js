const CACHE_NAME = "midnight-games-v27";
const APP_SHELL = [
  "./",
  "./index.html",
  "./chesslab.html",
  "./games/rivet-run/",
  "./games/rivet-run/index.html",
  "./games/rivet-run/bot.svg",
  "./games/rivet-run/title.svg",
  "./games/rivet-run/assets/index-8q3Fj3l8.js",
  "./games/rivet-run/assets/index-Dw6HiDVK.css",
  "./games/rivet-run/assets/lilita-one-latin-400-normal-87r-Z-Re.woff2",
  "./games/rivet-run/assets/lilita-one-latin-400-normal-DXkechA3.woff",
  "./games/rivet-run/assets/nunito-latin-wght-normal-BzFMHfZw.woff2",
  "./games/water-sort/",
  "./games/water-sort/index.html",
  "./games/water-sort/water-sort.css",
  "./games/water-sort/water-sort.js",
  "./games/lock-pop/",
  "./games/lock-pop/index.html",
  "./games/lock-pop/styles.css",
  "./games/lock-pop/assets/favicon.svg",
  "./games/lock-pop/assets/miss-fahhh.mp3",
  "./games/lock-pop/src/main.js",
  "./games/lock-pop/src/game-engine.js",
  "./games/lock-pop/src/renderer.js",
  "./games/lock-pop/src/audio.js",
  "./games/lock-pop/src/storage.js",
  "./games/soundboard/",
  "./games/soundboard/index.html",
  "./games/soundboard/styles.css",
  "./games/soundboard/src/main.js",
  "./games/soundboard/src/sound-library.js",
  "./games/soundboard/audio/manifest.json",
  "./games/nightfall/",
  "./games/nightfall/index.html",
  "./games/hallway-25/",
  "./games/hallway-25/index.html",
  "./games/nightfall/styles.css",
  "./games/nightfall/src/config.js",
  "./games/nightfall/src/input-state.js",
  "./games/nightfall/src/input-dispatch.js",
  "./games/nightfall/src/main.js",
  "./leaderboard-config.js",
  "./styles.css",
  "./style.css",
  "./app.js",
  "./chesslab-app.js",
  "./manifest.json",
  "./icons/midnight-icon.svg",
  "./pieces/white-pawn.png",
  "./pieces/white-rook.png",
  "./pieces/white-knight.png",
  "./pieces/white-bishop.png",
  "./pieces/white-queen.png",
  "./pieces/white-king.png",
  "./pieces/black-pawn.png",
  "./pieces/black-rook.png",
  "./pieces/black-knight.png",
  "./pieces/black-bishop.png",
  "./pieces/black-queen.png",
  "./pieces/black-king.png"
];

self.addEventListener("install", event => {
  // A returning player can still have a fresh HTTP copy of the previous menu.
  // Fetch the new documents before switching offline caches.
  const files = APP_SHELL.map(path =>
    path.endsWith("/") || path.endsWith(".html") ? new Request(path, { cache: "reload" }) : path
  );
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(files))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(cacheNames => Promise.all(
      cacheNames
        .filter(cacheName => cacheName.startsWith("midnight-games-v") && cacheName !== CACHE_NAME)
        .map(cacheName => caches.delete(cacheName))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") {
    return;
  }

  const requestUrl = new URL(event.request.url);
  const isNightfallEngineRequest = requestUrl.pathname.includes("/games/nightfall/engine/");

  if (isNightfallEngineRequest) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then(networkResponse => {
        const responseCopy = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseCopy);
        });
        return networkResponse;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
