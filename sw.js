// 경치길 내비 서비스 워커: 화면 파일은 네트워크 우선(업데이트 반영), 지도 데이터는 캐시 우선(오프라인 사용)
const V = "scenic-v3", SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"],
  DATA = ["data/graph.json", "data/coast.json", "data/boundary.json", "data/relief.json", "data/relief.png", "data/highways.json"].map(u => u + "?v=20261224a");
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL).then(() => Promise.all(DATA.map(u => fetch(new Request(u, { cache: "reload" })).then(r => r.ok && c.put(u, r)).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const isData = new URL(r.url).pathname.includes("/data/");
  if (isData) e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { const c = x.clone(); caches.open(V).then(ch => ch.put(r, c)); return x; })));
  else e.respondWith(fetch(r.url, { cache: "no-cache" }).then(x => { const c = x.clone(); caches.open(V).then(ch => ch.put(r, c)); return x; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
