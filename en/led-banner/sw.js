/* 手機跑馬燈的離線功能：開過一次，場內沒網路也能打開。只管 /en/led-banner/ 這一頁。
   頁面：先連網路，2.5 秒沒回應就用手機裡存的。其他檔案：先用存的，背景更新。
   廣告與追蹤不存。 */
var CACHE = 'led-banner-en-7da7d68989';
var PAGE = '/en/led-banner/';
/* 每種語言各存各的：只清自己這個語言的舊版（中文順便清加語言代號之前的舊名字） */
function mineOld(k) { return k !== CACHE && (k.indexOf('led-banner-en-') === 0 || ('en' === 'zh' && /^led-banner-[0-9a-f]{10}$/.test(k))); }
var FILES = [PAGE, PAGE + 'manifest.webmanifest', '/assets/tools/led-banner.css?v=7da7d68989', '/assets/tools/led-banner.js?v=7da7d68989',
  '/assets/site.css?v=7da7d68989', '/icons/logo-knitting-120.webp', '/icons/icon-192.png'];
var FONT = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500&display=swap';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () {
      return fetch(new Request(FONT, { mode: 'no-cors' })).then(function (r) { return c.put(FONT, r); }).catch(function () {});
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return mineOld(k) ? caches.delete(k) : null; }));
  }).then(function () { return self.clients.claim(); }));
});
function page(req) {
  return new Promise(function (done, fail) {
    var over = false;
    function saved() { return caches.match(PAGE).then(function (r) { if (r && !over) { over = true; done(r); } return r; }); }
    var t = setTimeout(saved, 2500);
    fetch(req).then(function (r) {
      clearTimeout(t);
      if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(PAGE, copy); }); }
      if (!over) { over = true; done(r); }
    }).catch(function (err) {
      clearTimeout(t);
      saved().then(function (r) { if (!r && !over) { over = true; fail(err); } });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') { if (u.pathname === PAGE) e.respondWith(page(req)); return; }
  var font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  var mine = u.origin === self.location.origin && (/^\/(assets|icons)\//.test(u.pathname) || u.pathname.indexOf(PAGE) === 0);
  if (!font && !mine) return;
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (r.ok || r.type === 'opaque') { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return r;
    });
    if (hit) { net.catch(function () {}); return hit; }
    return net;
  }));
});
