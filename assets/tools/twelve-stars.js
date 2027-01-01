/* 星點日和（tool_id=twelve_stars，前綴 tstar_）
   12 週一圈：每週計分 → 週日連一顆星 → 第 13 週揭曉真實星座，收進圖鑑。
   使用者寫的願景、目標、事項與一句話只存在 localStorage（hy-twelve-stars-v1），不送任何追蹤。
   星座連線資料：d3-celestial, Copyright (c) 2015, Olaf Frohn, BSD 3-Clause License（每個星座取最亮、相連的 12 顆星，座標已投影成 360×240）。 */
var TOOL_URL = 'https://tools.knittinghiyori.com/12-week-goal-planner/';
var LANG = 'zh';

/* ===== 編織日和工具｜GA4 統一追蹤 v1.2 =====
   各工具完全相同，只改最上面三行。規範：tools-ga4-guideline */
var HY_TOOL_ID = 'twelve_stars';      /* 工具登記表的 tool_id */
var HY_TOOL_ROOT = '#tstar-app';  /* 工具最外層的選擇器 */
var HY_TOOL_LANG = function(){ return LANG; };

(function(){
  var LANG_MAP = { zh:'zh-Hant', 'zh-Hant':'zh-Hant', en:'en', ja:'ja' };
  var DEBUG = /[?\x26]hy_debug=1/.test(location.search);
  var sent = {}, startAt = 0;
  function lang(){ try { return LANG_MAP[HY_TOOL_LANG()] || 'zh-Hant'; } catch(e){ return 'zh-Hant'; } }
  function send(name, params){
    try {
      var p = {}, k, v;
      params = params || {};
      for (k in params) {
        v = params[k];
        if (v === undefined || v === null || v === '') continue;
        if (typeof v === 'boolean') v = v ? 'yes' : 'no';
        if (typeof v === 'string') v = v.slice(0, 100);
        p[k] = v;
      }
      p.tool_id = HY_TOOL_ID;
      p.page_lang = lang();
      p.content_group = 'tool';
      if (DEBUG) { p.debug_mode = true; if (window.console) console.log('[hy-tool]', name, p); }
      if (typeof window.gtag === 'function') { window.gtag('event', name, p); return; }
      window.dataLayer = window.dataLayer || [];
      (function(){ window.dataLayer.push(arguments); })('event', name, p);
    } catch(e) {}
  }
  var api = window.hyTool = {
    event: send,
    once: function(name, params){ if (sent[name]) return; sent[name] = 1; send(name, params); },
    start: function(entry){
      if (sent.tool_start) return;
      startAt = Date.now();
      api.once('tool_start', { entry_point: entry || 'direct' });
    },
    result: function(params){
      if (!sent.tool_start || sent.tool_result) return;
      params = params || {};
      params.duration_sec = Math.round((Date.now() - startAt) / 1000);
      api.once('tool_result', params);
    },
    share: function(method, type, extra){
      var p = {}, k; extra = extra || {};
      for (k in extra) p[k] = extra[k];
      p.method = method; p.content_type = type;
      send('share', p);
    },
    ctaExtra: null
  };
  function inRoot(t){ if (!t || !t.closest) return null; return t.closest(HY_TOOL_ROOT); }
  function autoStart(e){
    if (sent.tool_start) return;
    var t = e.target;
    if (!inRoot(t)) return;
    if (t.closest('[data-cta]')) return;
    api.start('direct');
  }
  document.addEventListener('click', autoStart, true);
  document.addEventListener('input', autoStart, true);
  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('[data-cta]');
    if (!a) return;
    var p = {}, ex = {}, k;
    try { if (typeof api.ctaExtra === 'function') ex = api.ctaExtra(a) || {}; } catch(err) {}
    for (k in ex) p[k] = ex[k];
    p.cta_id = a.getAttribute('data-cta');
    p.cta_type = a.getAttribute('data-cta-type') || 'other';
    p.link_url = a.href || '';
    send('cta_click', p);
  }, true);
})();
/* ===== /GA4 統一追蹤 ===== */

(function () {
  'use strict';
  var DATA = [{"id":"Ori","season":"winter","zh":"獵戶座","ja":"オリオン座","en":"Orion","la":"Orion","pts":[[222.8,201.1],[208.1,166.2],[196.7,153.5],[207.0,112.9],[161.5,106.4],[190.2,159.0],[183.3,163.5],[172.7,210.0],[191.7,91.1],[150.8,92.8],[137.2,65.1],[150.0,30.0]],"edges":[[0,1],[1,2],[2,3],[2,5],[3,4],[3,8],[4,6],[4,8],[4,9],[5,6],[6,7],[9,10],[10,11]]},{"id":"Tau","season":"winter","zh":"金牛座","ja":"おうし座","en":"Bull","la":"Taurus","pts":[[169.2,109.4],[80.3,75.3],[180.3,113.6],[193.9,115.3],[223.6,135.0],[275.9,150.5],[279.7,154.8],[189.1,103.0],[180.6,92.6],[102.1,30.0],[220.2,176.4],[261.9,210.0]],"edges":[[0,1],[0,2],[2,3],[3,4],[3,7],[4,5],[5,6],[5,10],[6,11],[7,8],[8,9]]},{"id":"Gem","season":"winter","zh":"雙子座","ja":"ふたご座","en":"Twins","la":"Gemini","pts":[[83.9,64.8],[108.5,30.0],[102.5,76.7],[134.2,124.6],[137.5,176.0],[169.3,138.5],[229.0,176.6],[212.5,210.0],[155.1,47.0],[212.5,94.7],[258.8,117.1],[276.1,115.9]],"edges":[[0,1],[0,2],[1,8],[2,3],[3,4],[3,5],[5,6],[6,7],[8,9],[9,10],[10,11]]},{"id":"UMa","season":"spring","zh":"大熊座","ja":"おおぐま座","en":"Big Dipper","la":"Ursa Major","pts":[[234.5,58.9],[253.0,45.4],[259.8,30.0],[214.4,78.2],[204.8,118.4],[178.1,120.3],[189.3,88.4],[197.7,169.1],[190.4,210.0],[161.8,93.7],[129.8,123.4],[100.2,168.7]],"edges":[[0,1],[0,3],[1,2],[3,4],[3,6],[4,5],[4,7],[5,6],[6,9],[7,8],[9,10],[10,11]]},{"id":"Vir","season":"spring","zh":"處女座","ja":"おとめ座","en":"Virgin","la":"Virgo","pts":[[192.0,210.0],[130.1,167.3],[87.9,164.2],[214.1,164.6],[242.0,131.6],[188.1,123.7],[229.3,91.6],[216.3,30.0],[257.7,125.6],[272.1,106.2],[271.0,67.4],[152.6,105.7]],"edges":[[0,1],[0,3],[1,2],[3,4],[3,5],[4,6],[4,8],[5,11],[6,7],[8,9],[9,10]]},{"id":"Boo","season":"spring","zh":"牧夫座","ja":"うしかい座","en":"Herdsman","la":"Boötes","pts":[[194.5,184.8],[162.3,147.1],[218.4,187.1],[133.0,114.9],[149.4,82.3],[176.6,93.5],[176.5,131.6],[165.1,210.0],[190.1,56.4],[182.4,30.0],[227.0,190.8],[191.2,30.1]],"edges":[[0,1],[0,2],[0,6],[0,7],[1,3],[2,10],[3,4],[4,5],[5,6],[5,8],[8,9],[8,11],[9,11]]},{"id":"Sco","season":"summer","zh":"天蠍座","ja":"さそり座","en":"Scorpion","la":"Scorpius","pts":[[212.7,77.9],[201.3,91.4],[177.6,138.4],[227.2,72.1],[265.0,52.2],[257.3,30.0],[265.4,79.1],[175.5,167.4],[172.4,200.6],[147.9,208.4],[112.7,210.0],[94.6,190.3]],"edges":[[0,1],[0,3],[1,2],[2,7],[3,4],[4,5],[4,6],[7,8],[8,9],[9,10],[10,11]]},{"id":"Sgr","season":"summer","zh":"人馬座","ja":"いて座","en":"Archer","la":"Sagittarius","pts":[[214.4,182.3],[121.2,130.9],[224.6,130.6],[208.9,79.4],[261.5,139.7],[228.1,210.0],[163.2,96.8],[138.4,89.2],[109.2,106.0],[112.3,37.9],[98.5,30.4],[130.6,30.0]],"edges":[[0,1],[0,2],[0,4],[0,5],[1,6],[1,8],[2,3],[2,4],[2,6],[3,6],[6,7],[7,8],[7,9],[9,10],[9,11]]},{"id":"Her","season":"summer","zh":"武仙座","ja":"ヘルクレス座","en":"Hercules","la":"Hercules","pts":[[252.2,155.8],[176.4,210.0],[229.1,83.1],[222.8,30.0],[176.8,46.5],[267.4,171.4],[199.7,89.3],[176.1,134.2],[125.4,111.0],[108.3,98.3],[92.6,100.2],[164.2,43.8]],"edges":[[0,1],[0,2],[0,5],[2,3],[2,6],[3,4],[4,6],[4,11],[6,7],[7,8],[8,9],[9,10]]},{"id":"Peg","season":"autumn","zh":"飛馬座","ja":"ペガスス座","en":"Pegasus","la":"Pegasus","pts":[[70.8,31.2],[176.3,46.1],[172.6,144.4],[49.3,135.5],[211.1,30.0],[199.6,72.8],[205.8,80.7],[273.5,64.5],[310.7,58.9],[206.1,167.6],[215.9,177.7],[275.2,210.0]],"edges":[[0,1],[0,3],[1,2],[1,4],[1,5],[2,3],[2,9],[5,6],[6,7],[7,8],[9,10],[10,11]]},{"id":"And","season":"autumn","zh":"仙女座","ja":"アンドロメダ座","en":"Andromeda","la":"Andromeda","pts":[[118.2,116.5],[48.5,48.2],[166.1,158.4],[219.9,172.4],[141.0,95.5],[167.1,170.9],[149.9,210.0],[171.0,135.7],[258.9,55.2],[311.5,53.7],[254.5,47.2],[256.0,30.0]],"edges":[[0,1],[0,2],[0,4],[2,3],[2,5],[2,7],[5,6],[7,8],[8,9],[8,10],[10,11]]},{"id":"Per","season":"autumn","zh":"英仙座","ja":"ペルセウス座","en":"Perseus","la":"Perseus","pts":[[110.9,102.0],[148.5,59.3],[172.2,30.0],[167.8,67.8],[140.4,106.1],[139.0,163.3],[141.5,210.0],[189.2,109.2],[300.0,72.1],[85.4,120.1],[72.0,123.6],[60.0,185.1]],"edges":[[0,1],[0,9],[1,2],[2,3],[3,4],[4,5],[4,7],[5,6],[7,8],[9,10],[10,11]]}];
  var D = document, $ = function (id) { return D.getElementById(id); };
  var KEY = 'hy-twelve-stars-v1';
  var SEASON_ZH = { winter: '冬季', spring: '春季', summer: '夏季', autumn: '秋季' };
  var FOCUS_URL = 'https://apps.apple.com/app/apple-store/id6790085494?pt=129119700&ct=tools-twelve-stars&mt=8';
  var LEVEL_ZH = { bright: '亮星', soft: '柔光星', faint: '微光星' };
  var view = $('tstar-view');
  var TEST = /[?&]test=1/.test(location.search);

  /* ---------- 資料（只存在 localStorage，不送任何追蹤） ---------- */
  function blank() { return { orbit: null, history: [], dex: {}, view: 'home', orbits: 0 }; }
  var S = load();
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') return Object.assign(blank(), v); } catch (e) {} return blank(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function byId(id) { return DATA.find(function (c) { return c.id === id; }); }
  var toastT;
  function toast(m) { var t = $('tstar-toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2400); }

  /* ---------- 日期 ---------- */
  function mondayOf(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parse(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function weekRange(start, w) { var a = parse(start); a.setDate(a.getDate() + (w - 1) * 7); var b = new Date(a); b.setDate(b.getDate() + 6); var f = function (d) { return (d.getMonth() + 1) + '/' + d.getDate(); }; return f(a) + '–' + f(b); }
  function seasonOf(d) { var m = d.getMonth(); return [11, 0, 1].indexOf(m) >= 0 ? 'winter' : [2, 3, 4].indexOf(m) >= 0 ? 'spring' : [5, 6, 7].indexOf(m) >= 0 ? 'summer' : 'autumn'; }

  /* ---------- 計分 ---------- */
  function total(acts) { return acts.reduce(function (s, a) { return s + a.target; }, 0); }
  function done(acts) { return acts.reduce(function (s, a) { return s + Math.min(a.done, a.target); }, 0); }
  function scoreOf(acts) { var t = total(acts); return t ? Math.round(done(acts) / t * 100) : 0; }
  function needFor85(acts) { return Math.max(0, Math.ceil(total(acts) * 0.85 - 1e-9) - done(acts)); }
  function levelOf(s) { return s >= 85 ? 'bright' : s >= 50 ? 'soft' : 'faint'; }

  /* ---------- 夜空 ---------- */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }
  function bg(seed) { var r = rng(seed), o = ''; for (var i = 0; i < 18; i++) o += '<circle cx="' + (r() * 360).toFixed(1) + '" cy="' + (r() * 240).toFixed(1) + '" r="' + (0.5 + r() * 0.7).toFixed(2) + '" fill="#5d6478"/>'; return o; }
  function starSVG(p, lv, cls, title) {
    var t = title ? '<title>' + esc(title) + '</title>' : '', c = cls ? ' class="' + cls + '"' : '';
    if (lv === 'bright') return '<g' + c + '>' + t + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="#efe3c2" opacity=".16"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#efe3c2"/></g>';
    if (lv === 'soft') return '<g' + c + '>' + t + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="#efe3c2" opacity=".75"/></g>';
    return '<g' + c + '>' + t + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#efe3c2" opacity=".5"/></g>';
  }
  function lineSVG(a, b, anim, delay) {
    var len = Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1);
    var st = anim ? ' class="anim-line" style="--len:' + len + ';animation-delay:' + delay + 's"' : '';
    return '<line' + st + ' x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#efe3c2" stroke-width="1.3" opacity=".85"/>';
  }
  /* closed：已經連好的週數；current：這週（虛線圈）；animNew：剛連上的那顆做動畫；revealAll：第 13 週一條一條亮起 */
  function sky(o, closed, opt) {
    opt = opt || {};
    var c = byId(o.cid), s = bg(o.seed);
    if (opt.revealAll) {
      c.edges.forEach(function (e, i) { s += lineSVG(c.pts[e[0]], c.pts[e[1]], true, 0.25 + i * 0.22); });
      c.pts.forEach(function (p, i) { var w = o.weeks[i] || {}; s += starSVG(p, w.level || 'faint', '', '第 ' + (i + 1) + ' 週・' + (w.score != null ? w.score + '%' : '') + (w.note ? '・' + w.note : '')); });
    } else {
      c.edges.forEach(function (e) {
        if (e[0] < closed && e[1] < closed) { var isNew = opt.animNew && (e[0] === closed - 1 || e[1] === closed - 1); s += lineSVG(c.pts[e[0]], c.pts[e[1]], isNew, 0.5); }
      });
      for (var i = 0; i < closed; i++) s += starSVG(c.pts[i], o.weeks[i].level, opt.animNew && i === closed - 1 ? 'anim-star' : '', '第 ' + (i + 1) + ' 週・' + o.weeks[i].score + '%');
      if (opt.current) { var p = c.pts[opt.current - 1]; s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="none" stroke="#c8341e" stroke-width="1.5" stroke-dasharray="3 3"/>'; }
    }
    return '<svg viewBox="0 0 360 240" role="img" aria-label="' + (opt.revealAll ? '完整的星座' : '已經出現 ' + closed + ' 顆星') + '">' + s + '</svg>';
  }

  /* ---------- 抽盲盒：這個季節、還沒收集過的優先 ---------- */
  function draw(date) {
    var season = seasonOf(date);
    var pool = DATA.filter(function (c) { return c.season === season; });
    var fresh = pool.filter(function (c) { return !S.dex[c.id]; });
    if (fresh.length) pool = fresh;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* ---------- 照日期對齊週數：錯過的週自動連上（第一週照實際打勾算分，其餘 0% 微光星） ---------- */
  function daysBetween(a, b) { return Math.round((b - a) / 864e5); }
  function weekNow(o) { return Math.floor(daysBetween(parse(o.start), mondayOf(new Date())) / 7) + 1; }
  function weekStarts(o, w) { var a = parse(o.start); a.setDate(a.getDate() + (w - 1) * 7); return a; }
  function catchUp() {
    var o = S.orbit; if (!o || o.closed >= 12) return;
    var now = weekNow(o), n = 0;
    while (o.closed < 12 && o.closed + 2 < now) {
      var sc = n === 0 ? scoreOf(o.cur) : 0;
      o.weeks.push({ score: sc, level: levelOf(sc), note: '', auto: true, acts: o.cur.map(function (a) { return Object.assign({}, a); }) });
      if (n === 0) o.cur.forEach(function (a) { a.done = 0; });
      o.closed++; n++;
    }
    if (n) { o.away = n; if (S.view === 'review' || S.view === 'plan') S.view = 'home'; save(); }
  }

  /* ---------- 每週日提醒：.ics（iPhone／Outlook）與 Google 日曆，內文附工具網址（core §3-2） ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function stamp(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
  function firstSunday(o) { var d = new Date(), k = (7 - d.getDay()) % 7; d.setDate(d.getDate() + k); d.setHours(21, 0, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 7); return d; }
  function remindLeft(o, d) { var endSun = weekStarts(o, 12); endSun.setDate(endSun.getDate() + 6); return Math.max(1, Math.round((endSun - d) / 864e5 / 7) + 1); }
  var R_TITLE = '星點日和：回頭看這週，連一顆星';
  var R_TEXT = '花 10 分鐘：打勾、寫一句話、把這週的星星連起來。 ' + TOOL_URL;
  function remindCard(o) {
    if (S.remindHide) return '';
    return '<div class="tstar-remind"><p class="tstar-l" style="margin-top:0">每週日晚上 9 點提醒我</p>' +
      '<p class="hint" style="margin-top:0">加進手機行事曆，週日就不會忘了回頭看。不用註冊。</p>' +
      '<div class="tstar-two"><button class="btn" type="button" id="tstar-ics">iPhone／Outlook</button><a class="btn" id="tstar-gcal" target="_blank" rel="noopener" href="#">Google 日曆</a></div>' +
      '<p class="hint">想像 App 一樣從桌面打開：iPhone 按分享鈕 → 「加入主畫面」；Android 按右上角選單 → 「加到主畫面」。</p>' +
      '<button class="tstar-x" type="button" id="tstar-rhide">不用了，收起來</button></div>';
  }
  function bindRemind(o) {
    var ics = $('tstar-ics'); if (!ics) return;
    var d = firstSunday(o), e = new Date(d.getTime() + 15 * 6e4), n = remindLeft(o, d);
    var g = $('tstar-gcal');
    g.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(R_TITLE) + '&dates=' + stamp(d) + '/' + stamp(e) +
      '&recur=' + encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=' + n) + '&details=' + encodeURIComponent(R_TEXT);
    g.onclick = function () { S.remindHide = true; save(); hyTool.event('feature_used', { feature: 'reminder_gcal', item_count: n }); setTimeout(render, 300); };
    ics.onclick = function () {
      var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//knittinghiyori//twelve-stars//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        'UID:tstar-' + o.start + '-' + o.n + '@tools.knittinghiyori.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + stamp(d), 'DTEND:' + stamp(e),
        'RRULE:FREQ=WEEKLY;BYDAY=SU;COUNT=' + n, 'SUMMARY:' + R_TITLE, 'DESCRIPTION:' + R_TEXT, 'URL:' + TOOL_URL,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + R_TITLE, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var b = new Blob([body], { type: 'text/calendar;charset=utf-8' });
      var a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = '星點日和-週日提醒.ics'; D.body.appendChild(a); a.click(); a.remove();
      S.remindHide = true; save(); hyTool.event('feature_used', { feature: 'reminder_ics', item_count: n }); toast('打開下載的檔案，就能加進行事曆'); setTimeout(render, 300);
    };
    $('tstar-rhide').onclick = function () { S.remindHide = true; save(); hyTool.event('feature_used', { feature: 'reminder_hide' }); render(); };
  }

  /* ---------- 畫面 ---------- */
  var draft = null;
  function go(v) { S.view = v; save(); render(); var t = $('tool'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: 'smooth' }); }
  function render() {
    var v = S.view;
    $('tstar-nav-home').setAttribute('aria-current', String(v !== 'dex'));
    $('tstar-nav-dex').setAttribute('aria-current', String(v === 'dex'));
    if (v === 'dex') return renderDex();
    if (!S.orbit) return renderSetup();
    catchUp(); v = S.view;
    if (v === 'review') return renderReview();
    if (v === 'plan') return renderPlan();
    if (S.orbit.closed >= 12) return renderReveal();
    return renderWeek();
  }

  function actsEditor(acts, goals) {
    var gl = []; goals.forEach(function (g, i) { if (String(g).trim()) gl.push(i); });
    return acts.map(function (a, i) {
      return '<div class="tstar-act" data-i="' + i + '">' +
        '<input type="text" value="' + esc(a.name) + '" maxlength="40" placeholder="例：跑步、拍 3 件商品" aria-label="第 ' + (i + 1) + ' 件事">' +
        '<div class="tstar-step"><button type="button" data-step="-1" aria-label="減少次數">−</button><span>' + a.target + '×</span><button type="button" data-step="1" aria-label="增加次數">+</button></div>' +
        (gl.length > 1 || acts.length > 1 ? '<div class="meta">' +
          (gl.length > 1 ? '<span class="tstar-mono">屬於目標</span><div class="tstar-gsel">' + gl.map(function (g) { return '<button type="button" data-g="' + g + '" aria-pressed="' + (a.g === g) + '">' + 'ABC'[g] + '</button>'; }).join('') + '</div>' : '') +
          (acts.length > 1 ? '<button type="button" class="tstar-x" data-del="' + i + '">刪除</button>' : '') + '</div>' : '') + '</div>';
    }).join('');
  }
  function bindActs(root, acts, rer) {
    [].forEach.call(root.querySelectorAll('.tstar-act'), function (el) {
      var i = +el.getAttribute('data-i'), a = acts[i];
      el.querySelector('input').addEventListener('input', function (e) { a.name = e.target.value; });
      [].forEach.call(el.querySelectorAll('[data-step]'), function (b) { b.onclick = function () { a.target = Math.max(1, Math.min(7, a.target + +b.getAttribute('data-step'))); rer(); }; });
      [].forEach.call(el.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { a.g = +b.getAttribute('data-g'); rer(); }; });
      var d = el.querySelector('[data-del]'); if (d) d.onclick = function () { acts.splice(i, 1); rer(); };
    });
  }
  function firstGoal(goals) { for (var i = 0; i < goals.length; i++) if (String(goals[i]).trim()) return i; return 0; }

  function renderSetup() {
    var d = draft || (draft = { vision: '', goals: ['', '', ''], acts: [{ name: '', g: 0, target: 3 }] });
    if (!d.gn) d.gn = Math.max(1, d.goals.reduce(function (n, g, i) { return String(g).trim() ? i + 1 : n; }, 0));
    var ph = ['例：能不停下來跑完 10 公里', '例：網店上架 10 件商品', '例：讀完 3 本書'];
    var showV = d.showV || !!String(d.vision).trim();
    view.innerHTML =
      '<div class="tstar-panel"><span class="tstar-mono">開局・約 1 分鐘</span><h2 class="tstar-h">' + (S.orbits ? '開始新的一圈' : '開始你的第一圈') + '</h2>' +
      '<label class="tstar-l" for="tstar-goal-0">01・接下來 12 週，我想完成……</label>' +
      [0, 1, 2].map(function (i) { return '<div class="tstar-goal"' + (i < d.gn ? '' : ' hidden') + '><b>' + 'ABC'[i] + '</b><input type="text" id="tstar-goal-' + i + '" maxlength="40" value="' + esc(d.goals[i]) + '" placeholder="' + ph[i] + '" aria-label="目標 ' + 'ABC'[i] + '"></div>'; }).join('') +
      (d.gn < 3 ? '<button class="tstar-x" id="tstar-addgoal" type="button">＋ 再加一個目標（最多 3 個）</button>' : '') +
      '<span class="tstar-l">02・這週要做哪些事？<small>每件事設定一週做幾次</small></span>' +
      '<div id="tstar-acts">' + actsEditor(d.acts, d.goals) + '</div>' +
      '<button class="tstar-add" id="tstar-add" type="button">＋ 再加一件事</button>' +
      (showV ? '<label class="tstar-l" for="tstar-vision">3 年後，我希望自己……<small>選填</small></label><input type="text" id="tstar-vision" maxlength="60" value="' + esc(d.vision) + '" placeholder="例：身體健康，經營自己的小網店">'
             : '<button class="tstar-x" id="tstar-showv" type="button">＋ 寫下 3 年後的樣子（選填）</button>') +
      '<p class="tstar-err" id="tstar-err" hidden></p>' +
      '<button class="btn go" id="tstar-go" type="button">開始第 1 週</button></div>';
    var box = $('tstar-acts');
    var rer = function () { box.innerHTML = actsEditor(d.acts, d.goals); bindActs(box, d.acts, rer); };
    bindActs(box, d.acts, rer);
    var vi = $('tstar-vision'); if (vi) vi.oninput = function (e) { d.vision = e.target.value; };
    var sv = $('tstar-showv'); if (sv) sv.onclick = function () { d.showV = true; renderSetup(); var x = $('tstar-vision'); if (x) x.focus(); };
    var ag = $('tstar-addgoal'); if (ag) ag.onclick = function () { d.gn = Math.min(3, d.gn + 1); renderSetup(); var x = $('tstar-goal-' + (d.gn - 1)); if (x) x.focus(); };
    [0, 1, 2].forEach(function (i) {
      var el = $('tstar-goal-' + i);
      el.addEventListener('input', function () { var had = !!String(d.goals[i]).trim(); d.goals[i] = el.value; if (had !== !!el.value.trim()) rer(); });
    });
    $('tstar-add').onclick = function () { d.acts.push({ name: '', g: firstGoal(d.goals), target: 1 }); rer(); };
    $('tstar-go').onclick = function () {
      var err = $('tstar-err');
      var goals = d.goals.map(function (g) { return String(g).trim(); });
      var acts = d.acts.filter(function (a) { return a.name.trim(); });
      if (!goals.some(Boolean)) { err.textContent = '至少寫一個目標。'; err.hidden = false; return; }
      if (!acts.length) { err.textContent = '至少寫一件這週要做的事。'; err.hidden = false; return; }
      acts.forEach(function (a) { if (!goals[a.g]) a.g = firstGoal(goals); });
      var today = new Date(), c = draw(today);
      S.orbits = (S.orbits || 0) + 1;
      S.orbit = { n: S.orbits, vision: d.vision.trim(), goals: goals, cid: c.id, seed: Math.floor(Math.random() * 1e9), start: ymd(mondayOf(today)), closed: 0, weeks: [],
        cur: acts.map(function (a) { return { name: a.name.trim(), g: a.g, target: a.target, done: 0 }; }) };
      draft = null;
      S.view = 'home';
      hyTool.event('tstar_orbit_start', { option: 'n' + Math.min(S.orbits, 9), item_count: goals.filter(Boolean).length });
      go('home');
    };
  }

  function renderWeek() {
    var o = S.orbit, w = o.closed + 1, sc = scoreOf(o.cur), need = needFor85(o.cur);
    var early = weekStarts(o, w) > new Date();
    var away = o.away; if (away) { o.away = 0; save(); }
    var late = weekNow(o) > w, sunday = !late && !early && new Date().getDay() === 0;
    var banner = late ? '第 ' + w + ' 週已經結束了，回頭看一下，把這顆星連起來。' : sunday ? '今天是星期日，回頭看的日子。' : '';
    var groups = [];
    o.goals.forEach(function (g, i) {
      var acts = []; o.cur.forEach(function (a, j) { if (a.g === i) acts.push({ a: a, j: j }); });
      if (g && acts.length) groups.push({ g: g, i: i, acts: acts });
    });
    view.innerHTML =
      (banner ? '<div class="tstar-sunday"><p>' + banner + '</p><button class="btn go" type="button" id="tstar-close2">結束這週・回頭連線</button></div>' : '') +
      '<div class="tstar-sky">' + sky(o, o.closed, { current: w }) + '<div class="cap"><span>第 ' + o.n + ' 圈・已經 ' + o.closed + ' 顆星</span><span>前方的形狀，第 13 週才看得到</span></div></div>' +
      (o.vision ? '<p class="tstar-vision">3 年後的我：' + esc(o.vision) + '</p>' : '') +
      (away ? '<p class="tstar-away">你離開了 ' + away + ' 週，沒結算的週已經自動連上了。暗的星星也是形狀的一部分，這週重新開始就好。</p>' : '') +
      '<div class="tstar-panel"><span class="tstar-mono">第 ' + w + ' 週・' + weekRange(o.start, w) + (early ? '（下週一開始）' : '') + '</span>' +
      '<div class="tstar-score"><div class="big">' + sc + '<small>%</small></div><div class="need' + (need ? '' : ' ok') + '">' + (need ? '再做 ' + need + ' 次<br>就是亮星' : '這週會是亮星') + '</div></div>' +
      '<div class="tstar-bar" aria-hidden="true"><i style="width:' + sc + '%"></i><u style="left:85%"></u></div>' +
      '<div class="tstar-barl tstar-mono"><span>' + done(o.cur) + ' / ' + total(o.cur) + ' 次</span><span>85% 亮星</span></div>' +
      groups.map(function (x) {
        return '<div class="tstar-grp"><h3>' + 'ABC'[x.i] + '・' + esc(x.g) + '</h3>' + x.acts.map(function (y) {
          var a = y.a, b = '';
          for (var k = 0; k < a.target; k++) b += '<button type="button" class="' + (k < a.done ? 'on' : '') + '" data-k="' + k + '" aria-pressed="' + (k < a.done) + '" aria-label="' + esc(a.name) + ' 第 ' + (k + 1) + ' 次"></button>';
          return '<div class="tstar-row"><p>' + esc(a.name) + '<small>這週 ' + a.target + ' 次</small></p><div class="tstar-taps" data-j="' + y.j + '">' + b + '</div></div>';
        }).join('') + '</div>';
      }).join('') +
      '<div class="tstar-levels"><div><b>85% 以上</b>亮星</div><div><b>50～84%</b>柔光星</div><div><b>50% 以下</b>微光星，也會連進線裡</div></div>' +
      '<button class="btn go" id="tstar-close" type="button">結束這週・回頭連線</button>' +
      '<a class="btn soft" href="' + FOCUS_URL + '" target="_blank" rel="noopener" data-cta="app_focus" data-cta-type="other">現在專心做一件・番茄鐘 App focus.</a>' +
      '<div class="tstar-links"><button type="button" id="tstar-edit">修改這週的事</button></div>' + remindCard(o) + '</div>';
    [].forEach.call(view.querySelectorAll('.tstar-taps'), function (t) {
      t.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var a = o.cur[+t.getAttribute('data-j')], k = +b.getAttribute('data-k');
        a.done = (a.done === k + 1) ? k : k + 1; save(); renderWeek();
      });
    });
    $('tstar-close').onclick = function () { go('review'); };
    var c2 = $('tstar-close2'); if (c2) c2.onclick = function () { go('review'); };
    bindRemind(o);
    $('tstar-edit').onclick = function () { draft = { acts: o.cur.map(function (a) { return Object.assign({}, a); }), edit: true }; go('plan'); };
  }

  function renderReview() {
    var o = S.orbit, w = o.closed + 1, sc = scoreOf(o.cur), lv = levelOf(sc);
    var share = o.goals.map(function (g, i) { return o.cur.filter(function (a) { return a.g === i; }).reduce(function (s, a) { return s + a.done; }, 0); });
    var mx = Math.max.apply(null, share), top = share.indexOf(mx);
    view.innerHTML =
      '<div class="tstar-panel"><span class="tstar-mono">週日・回頭看・第 ' + w + ' 週</span><h2 class="tstar-h">第 ' + w + ' 週結束了</h2>' +
      '<div class="tstar-result"><b>' + sc + '%</b><p>出現一顆<strong>' + LEVEL_ZH[lv] + '</strong>。' + (mx ? '這週最多力氣花在「' + esc(o.goals[top]) + '」。' : '') + '</p></div>' +
      '<label class="tstar-l" for="tstar-note">用一句話記下這週<small>第 13 週回頭看時會讀到</small></label>' +
      '<input type="text" id="tstar-note" maxlength="60" placeholder="例：拍商品照比想像中簡單">' +
      '<button class="btn go" id="tstar-connect" type="button">把這顆星連起來</button>' +
      '<button class="btn ghost" id="tstar-back" type="button">還沒做完，回去這週</button></div>';
    $('tstar-back').onclick = function () { go('home'); };
    $('tstar-connect').onclick = function () {
      o.weeks.push({ score: sc, level: lv, note: $('tstar-note').value.trim(), acts: o.cur.map(function (a) { return Object.assign({}, a); }) });
      o.closed++; o.cur.forEach(function (a) { a.done = 0; }); S.view = 'home'; save();
      hyTool.start('direct');
      hyTool.result({ option: lv, item_count: o.closed });
      hyTool.event('tstar_connect', { option: lv, item_count: o.closed });
      var last = o.closed >= 12;
      view.innerHTML = '<div class="tstar-sky">' + sky(o, o.closed, { animNew: true }) + '<div class="cap"><span>第 ' + o.closed + ' 顆星連上了</span><span>' + (last ? '12 顆星都到齊了' : '還有 ' + (12 - o.closed) + ' 週') + '</span></div></div>' +
        '<div class="tstar-panel"><h2 class="tstar-h">' + (last ? '12 顆星都到齊了' : '連起來了') + '</h2><p class="tstar-sub">' + (last ? '第 13 週，回頭看看它是什麼。' : '形狀還看不出來，沒關係。回頭看的時候就會懂。') + '</p>' +
        '<button class="btn go" id="tstar-next" type="button">' + (last ? '第 13 週：回頭看' : '開始第 ' + (o.closed + 1) + ' 週') + '</button>' +
        (last ? '' : '<p class="hint">已經帶入這週的清單，下週想調整，在下一頁按「修改這週的事」。</p>') + '</div>';
      var moved = false, next = function () { if (moved) return; moved = true; go('home'); };
      $('tstar-next').onclick = next;
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () { if (!moved && D.body.contains($('tstar-next'))) next(); }, reduce ? 1500 : 3200);
    };
  }

  function renderPlan() {
    var o = S.orbit, d = draft || { acts: o.cur.map(function (a) { return Object.assign({}, a, { done: 0 }); }) }; draft = d;
    var w = o.closed + 1;
    view.innerHTML =
      '<div class="tstar-panel"><span class="tstar-mono">' + (d.edit ? '修改' : '安排') + '第 ' + w + ' 週・' + weekRange(o.start, w) + '</span>' +
      '<h2 class="tstar-h">' + (d.edit ? '修改這週的事' : '下週要做哪些事？') + '</h2>' +
      '<p class="tstar-sub">' + (d.edit ? '改次數或加減事項，已經打勾的次數會保留。' : '先幫你帶入上週的清單。上週沒亮的話，可以把次數調到做得到的量。') + '</p>' +
      '<div id="tstar-acts">' + actsEditor(d.acts, o.goals) + '</div>' +
      '<button class="tstar-add" id="tstar-add" type="button">＋ 再加一件事</button>' +
      '<p class="tstar-err" id="tstar-err" hidden></p>' +
      '<button class="btn go" id="tstar-go" type="button">' + (d.edit ? '儲存' : '開始第 ' + w + ' 週') + '</button>' +
      (d.edit ? '<button class="btn ghost" id="tstar-cancel" type="button">取消</button>' : '') + '</div>';
    var box = $('tstar-acts');
    var rer = function () { box.innerHTML = actsEditor(d.acts, o.goals); bindActs(box, d.acts, rer); };
    bindActs(box, d.acts, rer);
    $('tstar-add').onclick = function () { d.acts.push({ name: '', g: firstGoal(o.goals), target: 1, done: 0 }); rer(); };
    var cn = $('tstar-cancel'); if (cn) cn.onclick = function () { draft = null; go('home'); };
    $('tstar-go').onclick = function () {
      var acts = d.acts.filter(function (a) { return a.name.trim(); });
      if (!acts.length) { var e = $('tstar-err'); e.textContent = '至少寫一件事。'; e.hidden = false; return; }
      o.cur = acts.map(function (a) { return { name: a.name.trim(), g: a.g, target: a.target, done: Math.min(a.done || 0, a.target) }; });
      draft = null; go('home');
    };
  }

  function stats(o) {
    var b = o.weeks.filter(function (x) { return x.level === 'bright'; }).length, s = o.weeks.filter(function (x) { return x.level === 'soft'; }).length;
    return { bright: b, soft: s, faint: 12 - b - s, avg: Math.round(o.weeks.reduce(function (t, x) { return t + x.score; }, 0) / 12), full: b >= 10 };
  }

  function renderReveal() {
    var o = S.orbit, c = byId(o.cid), st = stats(o);
    if (!o.revealed) {
      view.innerHTML = '<div class="tstar-panel"><span class="tstar-mono">第 13 週・休息週</span><h2 class="tstar-h">12 顆星都到齊了</h2><p class="tstar-sub">這週休息。準備好了，就回頭看看它們連成了什麼。</p></div>' +
        '<div class="tstar-sky">' + sky(o, 12) + '</div><button class="btn go" id="tstar-look" type="button">回頭看</button>';
      $('tstar-look').onclick = function () {
        o.revealed = true; save();
        hyTool.event('tstar_reveal', { option: c.id, result: st.full ? 'full' : 'normal' });
        renderReveal();
      };
      return;
    }
    view.innerHTML =
      '<div class="tstar-card' + (st.full ? ' full' : '') + '"><span class="tstar-mono">第 ' + o.n + ' 圈・' + o.start.replace(/-/g, '/') + ' 起</span>' +
      sky(o, 12, { revealAll: !o.named }) +
      '<h3>' + esc(o.name || '這個星座叫什麼？') + '</h3>' +
      '<p class="real">原來是 ' + c.zh + '（' + c.la + '）' + (st.full ? '・全亮版' : '') + '</p>' +
      '<div class="row2"><span>' + st.bright + ' 亮星・' + st.soft + ' 柔光・' + st.faint + ' 微光</span><span>平均 ' + st.avg + '%</span></div>' +
      '<p class="will">各遂所願</p></div>' +
      '<div class="tstar-panel">' +
      (o.named ? '' : '<label class="tstar-l" for="tstar-nm">幫你的星座取名字</label><input type="text" id="tstar-nm" maxlength="20" placeholder="例：小店開張"><button class="btn go" id="tstar-savename" type="button">取好了，收進圖鑑</button>') +
      '<p class="tstar-sub" style="margin-top:14px">' + c.zh + '是' + SEASON_ZH[c.season] + '夜空的星座。今晚可以抬頭找找看（看得到的時間和方向會因地點而不同）。</p>' +
      '<h3 class="tstar-season">這 12 週，每週的一句話</h3>' +
      '<ul class="tstar-notes">' + o.weeks.map(function (x, i) { return '<li><span>第' + (i + 1) + '週</span><span>' + x.score + '%</span><div>' + (esc(x.note) || '—') + '</div></li>'; }).join('') + '</ul>' +
      '<div class="tstar-ask"><p>哪一個比較暗的週，後來其實很重要？</p><p>下一圈，想帶著什麼繼續走？</p></div>' +
      (o.named ? '<button class="btn go" id="tstar-png" type="button">存成星座卡圖片</button><button class="btn ghost" id="tstar-print" type="button">列印這一圈</button><button class="btn ghost" id="tstar-next" type="button">開始下一圈</button>' : '') + '</div>';
    var sn = $('tstar-savename');
    if (sn) sn.onclick = function () {
      o.name = $('tstar-nm').value.trim() || c.zh; o.named = true;
      var prev = S.dex[o.cid] || { count: 0, full: false, names: [] };
      S.dex[o.cid] = { count: prev.count + 1, full: prev.full || st.full, names: prev.names.concat([o.name]).slice(-5) };
      save();
      hyTool.event('tstar_collect', { option: c.id, result: st.full ? 'full' : 'normal', item_count: Object.keys(S.dex).length });
      renderReveal();
    };
    var pn = $('tstar-png'); if (pn) pn.onclick = function () { exportPNG(o, c, st); };
    var pr = $('tstar-print'); if (pr) pr.onclick = function () { hyTool.event('export', { method: 'print' }); try { window.print(); } catch (e) {} };
    var nx = $('tstar-next'); if (nx) nx.onclick = function () {
      S.history.push(S.orbit); S.orbit = null;
      draft = { vision: o.vision, goals: o.goals.slice(), acts: o.weeks[11].acts.map(function (a) { return Object.assign({}, a, { done: 0 }); }) };
      go('setup');
    };
  }

  function renderDex() {
    var got = Object.keys(S.dex).length;
    view.innerHTML = '<div class="tstar-panel"><span class="tstar-mono">星座圖鑑・第一冊</span><h2 class="tstar-h">已收集 ' + got + '／' + DATA.length + '</h2>' +
      '<p class="tstar-sub">每一圈會抽到一個這個季節的星座，還沒遇過的優先。12 顆星裡有 10 顆以上是亮星，會拿到金框的全亮版。</p>' +
      ['winter', 'spring', 'summer', 'autumn'].map(function (se) {
        return '<h3 class="tstar-season">' + SEASON_ZH[se] + '</h3><div class="tstar-dex">' + DATA.filter(function (c) { return c.season === se; }).map(function (c) {
          var d = S.dex[c.id];
          if (!d) return '<div class="tstar-cell no"><svg viewBox="0 0 360 240" aria-hidden="true"><text x="180" y="140" text-anchor="middle" font-size="64" fill="#5d6478" font-family="serif">?</text></svg><b>還沒遇到</b><small>' + SEASON_ZH[se] + '</small></div>';
          var fake = { cid: c.id, seed: 7, weeks: c.pts.map(function () { return { level: d.full ? 'bright' : 'soft', score: '' }; }) };
          return '<div class="tstar-cell' + (d.full ? ' full' : '') + '">' + sky(fake, 12) + '<b>' + c.zh + '</b><small>' + d.count + ' 次' + (d.full ? '・全亮版' : '') + '・' + esc(d.names[d.names.length - 1] || '') + '</small></div>';
        }).join('') + '</div>';
      }).join('') +
      '<button class="btn ghost" type="button" data-go="home">回到這一圈</button></div>';
  }

  /* ---------- 星座卡圖片（附工具網址，core §3-2） ---------- */
  function exportPNG(o, c, st) {
    var W = 1080, H = 1350, cv = D.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d');
    var SANS = '-apple-system,"PingFang TC","Noto Sans TC",sans-serif', MONO = '"IBM Plex Mono",monospace';
    g.fillStyle = '#2f3542'; g.fillRect(0, 0, W, H);
    var r = rng(o.seed); g.fillStyle = '#5d6478'; for (var i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * W, r() * H * 0.7, 1 + r() * 1.5, 0, 7); g.fill(); }
    var sx = function (x) { return 60 + x * (W - 120) / 360; }, sy = function (y) { return 140 + y * (760 / 240); };
    g.strokeStyle = 'rgba(239,227,194,.85)'; g.lineWidth = 3;
    c.edges.forEach(function (e) { g.beginPath(); g.moveTo(sx(c.pts[e[0]][0]), sy(c.pts[e[0]][1])); g.lineTo(sx(c.pts[e[1]][0]), sy(c.pts[e[1]][1])); g.stroke(); });
    c.pts.forEach(function (p, i) {
      var lv = o.weeks[i].level; g.fillStyle = '#efe3c2';
      if (lv === 'bright') { g.globalAlpha = 0.16; g.beginPath(); g.arc(sx(p[0]), sy(p[1]), 34, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(sx(p[0]), sy(p[1]), 13, 0, 7); g.fill(); }
      else { g.globalAlpha = lv === 'soft' ? 0.75 : 0.5; g.beginPath(); g.arc(sx(p[0]), sy(p[1]), lv === 'soft' ? 9 : 6, 0, 7); g.fill(); g.globalAlpha = 1; }
    });
    if (st.full) { g.strokeStyle = '#c9a45c'; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36); }
    g.fillStyle = '#a6adc0'; g.font = '28px ' + MONO; g.fillText('第 ' + o.n + ' 圈・' + o.start.replace(/-/g, '/') + ' 起', 60, 90);
    g.fillStyle = '#fff'; g.font = 'bold 72px ' + SANS; g.fillText(o.name, 60, 1010);
    g.fillStyle = '#efe3c2'; g.font = '34px ' + SANS; g.fillText('原來是 ' + c.zh + '（' + c.la + '）' + (st.full ? '・全亮版' : ''), 60, 1066);
    g.fillStyle = '#a6adc0'; g.font = '28px ' + SANS; g.fillText(st.bright + ' 亮星・' + st.soft + ' 柔光・' + st.faint + ' 微光　平均 ' + st.avg + '%', 60, 1118);
    g.strokeStyle = '#485066'; g.lineWidth = 2; g.beginPath(); g.moveTo(60, 1160); g.lineTo(W - 60, 1160); g.stroke();
    g.fillStyle = '#efe3c2'; g.font = '38px "Noto Serif TC","Songti TC",serif'; g.fillText('各 遂 所 願', 60, 1222);
    g.fillStyle = '#a6adc0'; g.font = '24px ' + SANS; g.fillText('星點日和 12 週目標計畫表　' + TOOL_URL.replace('https://', ''), 60, 1300);
    cv.toBlob(function (b) {
      if (!b) return;
      hyTool.event('export', { method: 'png', option: c.id });
      var name = '星點日和-' + o.name + '.png';
      var file = window.File ? new File([b], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: '星點日和 ' + TOOL_URL }).catch(function () {}); return; }
      var a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; D.body.appendChild(a); a.click(); a.remove();
      toast('已存成圖片');
    });
  }

  /* ---------- 點擊：分頁、備份、測試 ---------- */
  D.addEventListener('click', function (e) {
    var gEl = e.target.closest && e.target.closest('#tstar-app [data-go]');
    if (gEl) { go(gEl.getAttribute('data-go')); return; }
  });
  $('tstar-nav-home').onclick = function () { go('home'); };
  $('tstar-nav-dex').onclick = function () { go('dex'); hyTool.event('feature_used', { feature: 'dex' }); };
  $('tstar-exp').onclick = function () {
    var b = new Blob([JSON.stringify(Object.assign({ app: 'twelve_stars', url: TOOL_URL }, S), null, 1)], { type: 'application/json' });
    var a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = '星點日和-備份-' + ymd(new Date()) + '.json'; D.body.appendChild(a); a.click(); a.remove();
    hyTool.event('export', { method: 'backup' }); toast('已下載備份檔');
  };
  $('tstar-impb').onclick = function () { $('tstar-imp').click(); };
  $('tstar-imp').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) {
      var v = JSON.parse(t); if (!v || typeof v !== 'object' || !('dex' in v)) throw 0;
      delete v.app; delete v.url; S = Object.assign(blank(), v); S.view = 'home'; save(); render();
      hyTool.event('tool_restore', { method: 'backup' }); toast('已讀入備份');
    }).catch(function () { toast('這個檔案讀不進來，請確認是星點日和的備份檔'); });
    e.target.value = '';
  });
  if (TEST) {
    $('tstar-test').hidden = false;
    $('tstar-t-fill').onclick = function () { if (!S.orbit) return; S.orbit.cur.forEach(function (a) { a.done = Math.floor(Math.random() * (a.target + 1)); }); save(); render(); };
    $('tstar-t-12').onclick = function () {
      var o = S.orbit; if (!o) return;
      while (o.closed < 12) { o.cur.forEach(function (a) { a.done = Math.random() < 0.75 ? a.target : Math.floor(Math.random() * a.target); }); var sc = scoreOf(o.cur); o.weeks.push({ score: sc, level: levelOf(sc), note: '（測試資料）', acts: o.cur.map(function (a) { return Object.assign({}, a); }) }); o.closed++; }
      S.view = 'home'; save(); render();
    };
    $('tstar-t-reset').onclick = function (e) { var b = e.currentTarget; if (b.getAttribute('data-sure')) { S = blank(); draft = null; save(); render(); b.removeAttribute('data-sure'); b.textContent = '全部清除'; } else { b.setAttribute('data-sure', '1'); b.textContent = '再按一次確定清除'; } };
  }

  /* ---------- 分享工具（附網址） ---------- */
  function copy(s) { try { if (navigator.clipboard) return navigator.clipboard.writeText(s).then(function () { return true; }, function () { return false; }); } catch (e) {} return Promise.resolve(false); }
  var cpUrl = function () { copy(TOOL_URL).then(function (ok) { toast(ok ? '已複製網址' : '無法複製，請長按網址列'); }); hyTool.share('copy_link', 'tool'); };
  $('tstar-tline').addEventListener('click', function () { hyTool.share('line', 'tool'); });
  $('tstar-tcopy').addEventListener('click', cpUrl);
  $('tstar-tshare').addEventListener('click', function () {
    if (!navigator.share) { cpUrl(); return; }
    navigator.share({ title: '星點日和｜12 週目標計畫表', text: '每週做到答應自己的事，就多一顆星，第 13 週才看得到是哪個星座', url: TOOL_URL })
      .then(function () { hyTool.share('native', 'tool'); })
      .catch(function () { hyTool.event('share_cancel', { method: 'native', content_type: 'tool' }); });
  });

  if (S.view === 'review' || S.view === 'plan') S.view = 'home';
  render();
})();
