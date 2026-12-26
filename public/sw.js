// Daily Qimen service worker (ARCHITECTURE §1, D18). Hand-written; no build step.
// - /_next/static/* is content-hashed: cache-first.
// - Everything else same-origin (pages, RSC payloads, wasm, cities.json): network-first, falling back to cache.
// - App routes are precached on install so the app opens offline after the first visit.
const VERSION = "dq-v4";
const ROUTES = ["", "bazi/", "bazi/forecast/", "bazi/zodiac/", "qimen/", "date-finder/", "journal/", "settings/", "welcome/", "wasm/sql-wasm-browser.wasm", "manifest.webmanifest", "icon.svg", "zodiac-seals.svg"];

const scopeUrl = (p) => new URL(p, self.registration.scope).toString();

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.allSettled(ROUTES.map((r) => c.add(scopeUrl(r)))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.includes("/_next/static/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
        return res;
      })),
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? caches.match(scopeUrl("")) : Response.error())),
  );
});
