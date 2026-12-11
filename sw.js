/* OTOfix servis çalışanı: önce ağ, ağ yoksa son görülen sayfa (yalnızca GET, aynı site). API ve yapay zekâ istekleri önbelleğe alınmaz. */
const ONBELLEK = "otofix-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== ONBELLEK).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(r).then((y) => { if (y.ok) { const kopya = y.clone(); caches.open(ONBELLEK).then((c) => c.put(r, kopya)); } return y; })
      .catch(() => caches.match(r).then((c) => c || caches.match("/")))
  );
});
