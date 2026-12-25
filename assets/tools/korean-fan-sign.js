/* 韓文應援牌產生器（tool_id=fan_sign，前綴 fsign_）
   句子按鈕由 build 從 _src/_shared/cheer-phrases.json 產生（與手機跑馬燈共用）。
   使用者打的字與名字只存在 localStorage，不送任何追蹤。 */
var TOOL_URL = 'https://tools.knittinghiyori.com/korean-fan-sign-maker/';
var LANG = 'zh';

/* ===== 編織日和工具｜GA4 統一追蹤 v1.2 =====
   各工具完全相同，只改最上面三行。規範：tools-ga4-guideline */
var HY_TOOL_ID = 'fan_sign';      /* 工具登記表的 tool_id */
var HY_TOOL_ROOT = '#fs-app';  /* 工具最外層的選擇器 */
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
  var D = document, $ = function (id) { return D.getElementById(id); };
  var all = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var KEY = 'hy-fan-sign-v1', PX = 8;   /* 存圖與列印：每公釐 8 px（約 200 dpi） */
  /* 版型（公釐）。w×h 是牌子大小；page 是印在哪種 A4、切成幾張 */
  var LAY = {
    uchiwa: { w: 280, h: 280, round: true, name: '應援扇', page: 'landscape', tiles: [[0, 0, 280, 140], [0, 140, 280, 140]] },
    banner: { w: 500, h: 170, name: '手幅', page: 'landscape', tiles: [[0, 0, 250, 170], [250, 0, 250, 170]] },
    a4p: { w: 194, h: 281, name: 'A4 直式', page: 'portrait', tiles: [[0, 0, 194, 281]] },
    a4l: { w: 281, h: 194, name: 'A4 橫式', page: 'landscape', tiles: [[0, 0, 281, 194]] }
  };
  /* 韓文字體沒有假名，所以每款配一個風格相近的日文字體：韓文字用 k、其他字（假名、漢字）用 j。
     兩種字畫出來的實際字高會量過再對齊，看起來一樣大（都是 OFL 開源授權） */
  var FONTS = {
    'Black Han Sans': { kw: '400', j: 'Dela Gothic One', jw: '400' },
    Jua: { kw: '400', j: 'M PLUS Rounded 1c', jw: '800' },
    'Do Hyeon': { kw: '400', j: 'M PLUS 1p', jw: '800' },
    Gaegu: { kw: '700', j: 'Klee One', jw: '600' }
  };
  var FALL = ',"Hiragino Sans","Noto Sans JP","Apple SD Gothic Neo","Noto Sans KR","PingFang TC","Noto Sans TC",sans-serif';
  var S = { text: '', tpl: '', id: '', who: '', voc: true, lang: 'ko', lay: 'uchiwa', font: 'Black Han Sans', bg: '#1d1d1f', fg: '#ff5fa2', ol: '#ffffff', edited: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in S) if (k in sv) S[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var toastT;
  function toast(m) { var el = $('fs-toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2400); }
  function copy(s) { try { if (navigator.clipboard) return navigator.clipboard.writeText(s).then(function () { return true; }, function () { return false; }); } catch (e) {} return Promise.resolve(false); }

  /* 字型：Google Fonts 會依字切片，只下載用到的韓文字 */
  var fl = D.createElement('link'); fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Do+Hyeon&family=Gaegu:wght@700&family=Jua&family=Dela+Gothic+One&family=Klee+One:wght@600&family=M+PLUS+1p:wght@800&family=M+PLUS+Rounded+1c:wght@800&display=swap';
  D.head.appendChild(fl);

  /* ---------- 韓文叫名字：字尾有收音加 아，沒有收音加 야（同手機跑馬燈） ---------- */
  function vocative(n) {
    var c = n.charCodeAt(n.length - 1);
    if (!S.voc || !(c >= 0xAC00 && c <= 0xD7A3)) return n;
    return n + ((c - 0xAC00) % 28 ? '아' : '야');
  }
  /* 句子樣板 → 牌子上的字：有名字時名字放第一行 */
  function fill(tpl) {
    var n = S.who.trim(), named = /^\{[vn]\} /.test(tpl), body = tpl.replace(/^\{[vn]\} /, '');
    if (!named || !n) return body;
    return (tpl.charAt(1) === 'v' ? vocative(n) : n) + '\n' + body;
  }

  /* ---------- 畫牌子 ---------- */
  function fk(px) { var F = FONTS[S.font]; return F.kw + ' ' + px + 'px "' + S.font + '"' + FALL; }
  function fj(px) { var F = FONTS[S.font]; return F.jw + ' ' + px + 'px "' + F.j + '"' + FALL; }
  function font(px) { return fk(px); }
  /* 一行拆成「韓文」和「其他」兩種字段；空白、數字、符號跟著前一段（行首跟著後一段） */
  var HAN = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/, JA = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/;
  function runs(s) {
    var kind = [], i, out = [], def = S.lang === 'ja' ? 'j' : 'k';
    for (i = 0; i < s.length; i++) kind.push(HAN.test(s[i]) ? 'k' : JA.test(s[i]) ? 'j' : '');
    for (i = 1; i < s.length; i++) if (!kind[i]) kind[i] = kind[i - 1];
    for (i = s.length - 2; i >= 0; i--) if (!kind[i]) kind[i] = kind[i + 1];
    for (i = 0; i < s.length; i++) {
      var k = kind[i] || def;
      if (out.length && out[out.length - 1].k === k) out[out.length - 1].s += s[i]; else out.push({ k: k, s: s[i] });
    }
    return out;
  }
  /* 量兩種字體的實際字高（韓文用「가」、日文用「あ」），日文字縮放到跟韓文一樣高 */
  function metrics(g) {
    function ink(f, ch) { g.font = f; var m = g.measureText(ch); return { a: m.actualBoundingBoxAscent || 72, d: m.actualBoundingBoxDescent || 8 }; }
    var k = ink(fk(100), '가'), j = ink(fj(100), 'あ'), r = (k.a + k.d) / ((j.a + j.d) || 1);
    return { k: { z: 1, a: k.a / 100, d: k.d / 100 }, j: { z: r, a: j.a * r / 100, d: j.d * r / 100 } };
  }
  function draw(c, k) {   /* k：每公釐幾 px */
    var L = LAY[S.lay], W = Math.round(L.w * k), H = Math.round(L.h * k), g = c.getContext('2d');
    c.width = W; c.height = H; g.clearRect(0, 0, W, H);
    g.fillStyle = S.bg;
    if (L.round) { g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); g.fill(); }
    else g.fillRect(0, 0, W, H);
    var lines = (S.text || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) return;
    /* 可以放字的範圍：圓形取內接方形，四邊留白 */
    var bw = (L.round ? W * 0.7 : W * 0.9), bh = (L.round ? H * 0.7 : H * 0.84);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2;
    var M = metrics(g), F = { k: fk, j: fj };
    /* 先用 100px 量寬度：每段字用自己的字體和縮放 */
    var rows = lines.map(function (s) {
      var rs = runs(s), w = 0;
      rs.forEach(function (r) { g.font = F[r.k](100 * M[r.k].z); r.w = g.measureText(r.s).width / 100; w += r.w; });
      return { rs: rs, w: w };
    });
    var widest = Math.max.apply(null, rows.map(function (r) { return r.w; }));
    var ring = S.ol ? 0.3 : 0;   /* 描邊佔掉的寬度（以字高為單位） */
    var px = Math.min(bh / (lines.length * 1.12 + ring), bw / (widest + ring));
    if (L.round) {
      /* 圓形：每一行能用的寬度是那個高度的弦長，字可以比內接正方形放得更大 */
      var R = W / 2 * 0.9, fits = function (p) {
        var lh = p * 1.12, top = -lh * lines.length / 2;
        if (lh * lines.length + ring * p > R * 2) return false;
        return rows.every(function (r, i) {
          var y1 = Math.abs(top + lh * i), y2 = Math.abs(top + lh * (i + 1)), y = Math.max(y1, y2);
          if (y >= R) return false;
          return (r.w + ring) * p <= 2 * Math.sqrt(R * R - y * y);
        });
      };
      var lo = px, hi = px * 2.5;
      for (var n = 0; n < 24; n++) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
      px = lo;
    }
    var lh = px * 1.12, y0 = H / 2 - lh * (lines.length - 1) / 2;
    /* 三層依序畫完整行：外框色 → 白邊 → 字，前一個字的描邊才不會蓋到後一個字 */
    var layers = S.ol ? [[S.ol, 0.3], ['#ffffff', 0.14], [null]] : [[null]];
    rows.forEach(function (row, i) {
      var yc = y0 + lh * i;
      layers.forEach(function (ly) {
        var x = W / 2 - row.w * px / 2;
        row.rs.forEach(function (r) {
          var m = M[r.k], y = yc + (m.a - m.d) * px / 2;   /* 讓這段字的墨水中線對齊這一行的中線 */
          g.font = F[r.k](px * m.z);
          if (ly[0]) { g.strokeStyle = ly[0]; g.lineWidth = px * ly[1]; g.strokeText(r.s, x, y); }
          else { g.fillStyle = S.fg; g.fillText(r.s, x, y); }
          x += r.w * px;
        });
      });
    });
  }
  var view = $('fs-view');
  function paint() {
    var L = LAY[S.lay], box = view.parentNode.clientWidth || 340, k = Math.min(1100, box * 2) / L.w;
    ready().then(go, go);
    function go() { draw(view, k); view.style.aspectRatio = L.w + '/' + L.h; }
    go();
    $('fs-size').textContent = L.name + '：' + (L.w / 10) + ' × ' + (L.h / 10) + ' 公分，印成 ' + L.tiles.length + ' 張 A4';
    view.setAttribute('aria-label', '應援牌預覽：' + (S.text || '').replace(/\n/g, ' '));
    save();
  }

  /* ---------- 句子 ---------- */
  function mark() {
    all('.fs-p').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === S.id && !S.edited)); });
    all('#fs-lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === S.lang)); });
    all('.fs-ph').forEach(function (p) { p.hidden = p.getAttribute('data-l') !== S.lang; });
    [['fs-lay', 'lay'], ['fs-font', 'font']].forEach(function (a) { all('#' + a[0] + ' button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === S[a[1]])); }); });
    ['bg', 'fg', 'ol'].forEach(function (key) {
      var hit = false;
      all('#fs-' + key + ' button').forEach(function (b) { var on = b.getAttribute('data-c') === S[key]; hit = hit || on; b.setAttribute('aria-pressed', String(on)); });
      var lb = D.querySelector('#fs-' + key + ' label'); lb.classList.toggle('on', !hit);
    });
  }
  function meaning() {
    var b = S.id && D.querySelector('.fs-p[data-id="' + S.id + '"]');
    $('fs-mean').textContent = b && !S.edited ? '意思：' + b.getAttribute('data-m') + '・讀音 ' + b.getAttribute('data-r')
      : S.edited ? '你改過字了。名字要改的話，直接在框裡改。' : '先從右邊（手機在下面）點一句，或直接打字。';
  }
  all('.fs-p').forEach(function (b) {
    b.addEventListener('click', function () {
      S.id = b.getAttribute('data-id'); S.tpl = b.getAttribute('data-p'); S.edited = false; S.text = fill(S.tpl);
      $('fs-text').value = S.text; mark(); meaning(); paint();
      hyTool.event('fsign_phrase', { option: S.id, result: S.who.trim() ? 'named' : 'plain' });
    });
  });
  $('fs-text').addEventListener('input', function () { S.text = this.value; S.edited = true; mark(); meaning(); paint(); });
  $('fs-who').addEventListener('input', function () {
    S.who = this.value;
    if (S.tpl && !S.edited) { S.text = fill(S.tpl); $('fs-text').value = S.text; paint(); } else save();
  });
  $('fs-voc').addEventListener('change', function () { S.voc = this.checked; if (S.tpl && !S.edited) { S.text = fill(S.tpl); $('fs-text').value = S.text; paint(); } else save(); });
  all('#fs-lang button').forEach(function (b) { b.addEventListener('click', function () { S.lang = b.getAttribute('data-v'); mark(); save(); }); });
  all('#fs-lay button').forEach(function (b) { b.addEventListener('click', function () { S.lay = b.getAttribute('data-v'); mark(); paint(); hyTool.event('fsign_layout', { option: S.lay }); }); });
  all('#fs-font button').forEach(function (b) { b.addEventListener('click', function () { S.font = b.getAttribute('data-v'); mark(); paint(); }); });
  ['bg', 'fg', 'ol'].forEach(function (key) {
    all('#fs-' + key + ' button').forEach(function (b) { b.addEventListener('click', function () { S[key] = b.getAttribute('data-c'); mark(); paint(); }); });
    D.querySelector('#fs-' + key + ' input').addEventListener('input', function () { S[key] = this.value; mark(); paint(); });
  });

  /* ---------- 輸出 ---------- */
  function full() { var c = D.createElement('canvas'); draw(c, PX); return c; }
  function ready() {
    if (!D.fonts) return Promise.resolve();
    var s = (S.text || '') + '가あ';
    return Promise.all([D.fonts.load(fk(60), s), D.fonts.load(fj(60), s)]).catch(function () {});
  }
  function empty() { if ((S.text || '').trim()) return false; toast('先選一句或打字'); return true; }
  $('fs-print').addEventListener('click', function () {
    if (empty()) return;
    ready().then(function () {
      var L = LAY[S.lay], src = full(), box = $('fs-print-area'), n = L.tiles.length;
      box.innerHTML = '';
      L.tiles.forEach(function (t, i) {
        var c = D.createElement('canvas'); c.width = Math.round(t[2] * PX); c.height = Math.round(t[3] * PX);
        var g = c.getContext('2d'); g.drawImage(src, -t[0] * PX, -t[1] * PX);
        g.setLineDash([PX * 2, PX * 2]); g.strokeStyle = '#9a9a9a'; g.lineWidth = PX * 0.25; g.strokeRect(0, 0, c.width, c.height);
        var f = D.createElement('figure'), im = new Image();
        im.src = c.toDataURL('image/png'); im.style.width = t[2] + 'mm'; im.style.height = t[3] + 'mm'; im.alt = '';
        f.appendChild(im);
        if (n > 1) { var cap = D.createElement('figcaption'); cap.textContent = '第 ' + (i + 1) + '／' + n + ' 張・' + L.name + ' ' + (L.w / 10) + ' × ' + (L.h / 10) + ' cm・沿虛線剪下，' + (S.lay === 'banner' ? '左右' : '上下') + '拼起來'; cap.style.cssText = 'font:9pt sans-serif;color:#777;margin-top:3mm'; f.style.flexDirection = 'column'; f.appendChild(cap); }
        box.appendChild(f);
      });
      var st = $('fs-page') || D.head.appendChild(Object.assign(D.createElement('style'), { id: 'fs-page' }));
      st.textContent = '@page{size:A4 ' + L.page + ';margin:5mm}';
      hyTool.start('direct');
      hyTool.result({ option: S.lay, method: 'print' });
      hyTool.event('export', { method: 'print', option: S.lay });
      setTimeout(function () { window.print(); }, 150);
    });
  });
  $('fs-png').addEventListener('click', function () {
    if (empty()) return;
    ready().then(function () {
      full().toBlob(function (blob) {
        var name = 'fan-sign-' + S.lay + '.png', file;
        try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        hyTool.start('direct'); hyTool.result({ option: S.lay, method: 'png' }); hyTool.event('export', { method: 'png', option: S.lay });
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
        var a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; D.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }, 'image/png');
    });
  });
  /* 場外改用手機燈牌：帶同一句、同樣的顏色打開手機跑馬燈（有裝日和應援燈 App 會交給 App） */
  function pack(a) { var b = new TextEncoder().encode(JSON.stringify(a)), s = ''; b.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  $('fs-led').addEventListener('click', function () {
    if (!(S.text || '').trim()) return;
    var bg = /^#[0-9a-f]{6}$/i.test(S.bg) ? S.bg : '#000000', fg = /^#[0-9a-f]{6}$/i.test(S.fg) ? S.fg : '#ff6fb5';
    this.href = '/led-banner/#s=' + pack([{ t: S.text.slice(0, 120), mode: 'still', look: 'plain', sp: 4, fg: fg, bg: bg, bl: 0 }]);
  });

  /* 收藏與分享工具 */
  $('fs-tline').addEventListener('click', function () { hyTool.share('line', 'tool'); });
  var cpUrl = function () { copy(TOOL_URL).then(function (ok) { toast(ok ? '已複製網址' : '無法複製，請長按網址列'); }); hyTool.share('copy_link', 'tool'); };
  $('fs-tcopy').addEventListener('click', cpUrl);
  $('fs-tshare').addEventListener('click', function () {
    if (!navigator.share) { cpUrl(); return; }
    navigator.share({ title: '韓文應援牌產生器', text: '選一句韓文應援句、填名字，印出來就能舉', url: TOOL_URL }).then(function () { hyTool.share('native', 'tool'); }).catch(function () { hyTool.event('share_cancel', { method: 'native', content_type: 'tool' }); });
  });

  /* 開場 */
  $('fs-who').value = S.who; $('fs-voc').checked = S.voc; $('fs-text').value = S.text;
  if (!S.text && !S.id) { var first = D.querySelector('.fs-p'); if (first) { S.id = first.getAttribute('data-id'); S.tpl = first.getAttribute('data-p'); S.text = fill(S.tpl); $('fs-text').value = S.text; } }
  mark(); meaning(); paint();
  /* 字型檔到了再畫一次（第一次畫的時候字型表可能還沒載完） */
  var rp; function later() { clearTimeout(rp); rp = setTimeout(paint, 60); }
  fl.addEventListener('load', later);
  if (D.fonts && D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', later);
  window.addEventListener('resize', later);
})();
