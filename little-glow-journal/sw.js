/* 拾光日和：離線用。只快取這個工具自己的頁面和同網域的圖示；統計（GA4）等外部請求一律不碰。
   改版時把 VERSION 加一，舊快取會被清掉。 */
const VERSION = "lgj-v1";
const CORE = ["./", "/icons/favicon-32.png?v=2", "/icons/logo-knitting-120.webp", "/favicon.ico?v=2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("lgj-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // 頁面：先上網拿新版，沒網路再用快取；圖示：先用快取
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put("./", copy)); return r; })
      .catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && url.pathname.startsWith("/icons/")) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return r;
  })));
});
