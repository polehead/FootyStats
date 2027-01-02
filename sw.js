/*
   FootyStats Analyser - Service Worker
   Strategy:
     - App shell & data: Stale-While-Revalidate (versioned CACHE_NAME)
     - Competition & club crests (/logos/): Persistent Cache-First (IMAGE_CACHE_NAME)
   Update flow: new SW waits → page detects it → user prompted → SKIP_WAITING → reload
*/

const CACHE_NAME = "footystats-v129";
const IMAGE_CACHE_NAME = "footystats-logos-v1";

// Files to pre-cache on install (the complete runtime app shell)
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./terms.html",
  "./privacy.html",
  "./refunds.html",
  "./style.css",
  "./data.js",
  "./fixtures.js",
  "./cups.js",
  "./logos.js",
  "./model_weights.js",
  "./app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png",
  "./icons/mobile-nav-logo.png",
  "./icons/hot-picks-emblem.png",
];

// All 20 competition crests (~580 KB total) — pre-cached into IMAGE_CACHE_NAME
// and preserved across app-shell updates so league logos always display offline & online.
const LEAGUE_LOGO_URLS = [
  "./logos/leagues/belgium-first-division-a.png",
  "./logos/leagues/bundesliga.png",
  "./logos/leagues/bundesliga-2.png",
  "./logos/leagues/championship.png",
  "./logos/leagues/copa-del-rey.png",
  "./logos/leagues/danish-superliga.png",
  "./logos/leagues/eerste-divisie.png",
  "./logos/leagues/eredivisie.png",
  "./logos/leagues/la-liga.png",
  "./logos/leagues/la-liga-2.png",
  "./logos/leagues/league-one.png",
  "./logos/leagues/league-two.png",
  "./logos/leagues/ligue-1.png",
  "./logos/leagues/ligue-2.png",
  "./logos/leagues/national-league.png",
  "./logos/leagues/premier-league.png",
  "./logos/leagues/primeira-liga.png",
  "./logos/leagues/scottish-league-one.png",
  "./logos/leagues/scottish-premiership.png",
  "./logos/leagues/serie-a.png",
  "./logos/leagues/serie-b.png",
  "./logos/leagues/super-league-greece.png",
  "./logos/leagues/super-lig.png",
  "./logos/leagues/swiss-super-league.png",
];

// ── Install: pre-cache the app shell + competition crests ─────────
// NOTE: No skipWaiting() here — we wait so the page can prompt the user.
self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
      caches.open(IMAGE_CACHE_NAME).then((imgCache) =>
        Promise.allSettled(
          LEAGUE_LOGO_URLS.map((url) =>
            imgCache.match(url).then((hit) => hit || imgCache.add(url)),
          ),
        ),
      ),
    ]),
  );
});

// ── Activate: clean up old versioned caches (preserve IMAGE_CACHE_NAME) ──
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key !== IMAGE_CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ── Message: SKIP_WAITING sent by the update banner ───────────────
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// ── Fetch: persistent cache-first for /logos/, SWR for app shell ──
self.addEventListener("fetch", (event) => {
  // Only handle GET requests to same origin (or relative)
  if (event.request.method !== "GET") return;

  // Let cross-origin requests (e.g. Google Fonts) pass through untouched
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Dedicated persistent Cache-First handler for club & league logos
  if (url.pathname.includes("/logos/")) {
    const cleanUrl = url.origin + url.pathname;
    const isRetry = url.searchParams.has("r");
    event.respondWith(
      caches.open(IMAGE_CACHE_NAME).then((imgCache) => {
        if (!isRetry) {
          return imgCache.match(cleanUrl).then((cachedImg) => {
            if (cachedImg) return cachedImg;
            return fetch(event.request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                  imgCache.put(cleanUrl, networkResponse.clone());
                }
                return networkResponse;
              })
              .catch(() => Response.error());
          });
        }
        return fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              imgCache.put(cleanUrl, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => imgCache.match(cleanUrl).then((hit) => hit || Response.error()));
      }),
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Serve from cache immediately; refresh in background for next visit
        const networkFetch = fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches
                .open(CACHE_NAME)
                .then((cache) =>
                  cache.put(event.request, networkResponse.clone()),
                );
            }
            return networkResponse;
          })
          .catch(() => {
            /* offline - cached version already returned above */
          });

        // Return cached immediately (stale-while-revalidate)
        void networkFetch;
        return cachedResponse;
      }

      // Not in cache - fetch from network and cache for next time
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200) {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, responseToCache));
          return networkResponse;
        })
        .catch(() => Response.error());
    }),
  );
});
