/* 手機跑馬燈（tool_id=led_banner，前綴 led_）
   使用者打的字只存在 localStorage 與分享連結的 # 後面，不送任何追蹤。 */
var SHARE_BASE = 'https://tools.knittinghiyori.com/led-banner/';   /* 分享句子一律用這個網址，App 的 Universal Links 只認它；其他語言加 ?hl= */
var TOOL_URL = 'https://tools.knittinghiyori.com' + ((window.TS_PATHS || {})[window.TS_PAGE_LANG] || '/led-banner/');
var LANG = 'zh';

/* ===== 編織日和工具｜GA4 統一追蹤 v1.2 =====
   各工具完全相同，只改最上面三行。規範：tools-ga4-guideline */
var HY_TOOL_ID = 'led_banner';    /* 工具登記表的 tool_id */
var HY_TOOL_ROOT = '#lb-app';  /* 工具最外層的選擇器 */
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
  var KEY = 'hy-led-banner-v1', MAX = 12, LEN = 120;
  var PL = /^(en|ja|ko)$/.test(window.TS_PAGE_LANG) ? window.TS_PAGE_LANG : 'zh';
  /* 介面文字：HTML 裡的在 i18n.json，程式裡才出現的在這裡 */
  var T = {
    zh: { demo: '정한아 사랑해', plang: 'ko', tip: '手機橫著拿就好，不用解除直向鎖定。', tipEmpty: '先打字，或從應援句點一句。', tipSmall: '字變小了，台上不容易看清楚。少幾個字，或改成「捲動」。', tipLong: '跑完一次要 {n} 秒，台上的人可能只看到一半。縮短一點，或調快速度。',
      blank: '（還沒打字）', up: '第 {n} 句往前移', del: '刪除第 {n} 句', shareNone: '先打一句再分享', shareText: '我排好的應援跑馬燈，點開就能用：', name: '手機跑馬燈', copied: '已複製連結，貼給朋友就好', copyFail: '無法複製，請換瀏覽器試試',
      full: '順序已經滿 12 句，先刪掉幾句', part: '放得下 {n} 句，其他沒有加入', added: '加好了，按全螢幕播放', bad: '這個分享連結不完整，請朋友重新傳一次', playing: '跑馬燈播放中', end: '✕ 結束', dim: '低調', flip: '上下顛倒', prev: '上一句', next: '下一句', pause: '暫停',
      urlCopied: '已複製網址', urlFail: '無法複製，請長按網址列', toolText: '手機變成應援燈牌，有韓文日文應援句，全螢幕沒有廣告', off: '<b class="ok">✓ 已存到這支手機，沒網路也能打開。</b>字只存在你的瀏覽器裡，不會上傳。',
      cardH: '現場怕不夠亮？', cardP: '「日和應援燈」App 會自動把亮度調到最高，播完再調回來。免費，沒有廣告。', cardC: '按下載時，會順便複製你打的句子。打開 App，按「連結」→「貼上朋友的連結」就能帶進去。', cardY: '免費下載 App', cardN: '不用了' },
    en: { demo: 'LOVE YOU', plang: 'en', tip: 'Just hold your phone sideways. You can leave rotation lock on.', tipEmpty: 'Type something, or tap a phrase below.', tipSmall: 'The text is getting small and may be hard to read from the stage. Use fewer words, or switch to Scroll.', tipLong: 'One full pass takes {n} seconds, so people may only catch half of it. Shorten it or speed it up.',
      blank: '(empty)', up: 'Move line {n} up', del: 'Delete line {n}', shareNone: 'Type a line first', shareText: 'Here’s my LED banner lineup. Open it and it’s ready to use: ', name: 'LED Banner Online', copied: 'Link copied. Paste it to your friend', copyFail: 'Couldn’t copy. Please try another browser',
      full: 'Your lineup already has 12 lines. Delete some first', part: 'Only {n} more fit, so the rest were left out', added: 'Added. Tap Play full screen', bad: 'This link is incomplete. Ask your friend to send it again', playing: 'LED banner playing', end: '✕ Done', dim: 'Dim', flip: 'Flip', prev: 'Previous line', next: 'Next line', pause: 'Pause',
      urlCopied: 'Link copied', urlFail: 'Couldn’t copy. Long-press the address bar', toolText: 'Turn your phone into a scrolling LED sign, with Korean and Japanese fan phrases', off: '<b class="ok">✓ Saved on this phone. It opens without internet.</b> Your text stays in this browser and is never uploaded.',
      cardH: 'Need it brighter at the show?', cardP: 'The Hiyori Cheer Light app turns brightness all the way up while it plays, then puts it back. Free, no ads.', cardC: 'Tapping download also copies the lines you made. In the app, tap Link → Paste a friend’s link to bring them in.', cardY: 'Get the free app', cardN: 'No thanks' },
    ja: { demo: '大好き！', plang: 'ja', tip: 'スマホを横に持つだけ。画面の縦向きロックは解除しなくて大丈夫です。', tipEmpty: '文字を入力するか、下のフレーズをタップしてください。', tipSmall: '文字が小さくなり、ステージから読みにくくなります。文字数を減らすか「スクロール」にしてください。', tipLong: '一周に {n} 秒かかり、途中までしか読まれないかもしれません。短くするか、速度を上げてください。',
      blank: '（未入力）', up: '{n} 番目を上へ', del: '{n} 番目を削除', shareNone: '先に文字を入力してください', shareText: '応援の電光掲示板を作ったよ。開くだけで使えます：', name: 'スマホ電光掲示板', copied: 'リンクをコピーしました', copyFail: 'コピーできません。別のブラウザでお試しください',
      full: '登録できるのは 12 個までです。先にいくつか削除してください', part: '入るのはあと {n} 個までのため、残りは追加していません', added: '追加しました。「全画面で表示」を押してください', bad: 'リンクが途中で切れています。もう一度送ってもらってください', playing: '電光掲示板を表示中', end: '✕ 終了', dim: '控えめ', flip: '上下反転', prev: '前へ', next: '次へ', pause: '一時停止',
      urlCopied: 'URL をコピーしました', urlFail: 'コピーできません。アドレスバーを長押ししてください', toolText: 'スマホが応援用の電光掲示板に。韓国語・日本語フレーズつき、全画面中は広告なし', off: '<b class="ok">✓ このスマホに保存しました。電波がなくても開けます。</b>文字はブラウザの中だけに保存され、アップロードされません。',
      cardH: '会場で明るさは足りそう？', cardP: '「ひより応援ライト」アプリなら、表示中は自動で最大の明るさに。終わると元に戻ります。無料、広告なし。', cardC: 'ダウンロードを押すと、作った文字も一緒にコピーされます。アプリで「リンク」→「友だちのリンクを貼り付け」を選ぶと取り込めます。', cardY: '無料アプリを入手', cardN: '今はいい' },
    ko: { demo: '사랑해', plang: 'ko', tip: '휴대폰을 옆으로 들기만 하세요. 세로 고정을 풀지 않아도 돼요.', tipEmpty: '글자를 입력하거나 아래 문구를 탭하세요.', tipSmall: '글자가 작아져서 무대에서 잘 안 보일 수 있어요. 글자 수를 줄이거나 ‘스크롤’로 바꿔 보세요.', tipLong: '한 번 지나가는 데 {n}초 걸려서 절반만 보일 수 있어요. 짧게 줄이거나 속도를 올려 보세요.',
      blank: '(비어 있음)', up: '{n}번째 문구 위로', del: '{n}번째 문구 삭제', shareNone: '먼저 글자를 입력해 주세요', shareText: '응원 전광판을 만들었어요. 열면 바로 쓸 수 있어요: ', name: 'LED 전광판 만들기', copied: '링크를 복사했어요. 친구에게 붙여 넣으세요', copyFail: '복사할 수 없어요. 다른 브라우저로 열어 보세요',
      full: '순서가 이미 12개예요. 먼저 몇 개 지워 주세요', part: '{n}개까지만 들어가서 나머지는 추가하지 않았어요', added: '추가했어요. 전체 화면으로 보기를 누르세요', bad: '링크가 잘렸어요. 친구에게 다시 보내 달라고 해 주세요', playing: '전광판 재생 중', end: '✕ 종료', dim: '은은하게', flip: '위아래 뒤집기', prev: '이전 문구', next: '다음 문구', pause: '일시정지',
      urlCopied: '링크를 복사했어요', urlFail: '복사할 수 없어요. 주소창을 길게 눌러 주세요', toolText: '휴대폰이 응원 전광판으로. 한국어·일본어 문구 포함, 전체 화면 광고 없음', off: '<b class="ok">✓ 이 휴대폰에 저장했어요. 인터넷이 없어도 열려요.</b> 글자는 브라우저에만 저장되고 업로드되지 않아요.',
      cardH: '현장에서 충분히 밝을까요?', cardP: '‘히요리 응원등’ 앱은 재생하는 동안 자동으로 최대 밝기로 바꾸고, 끝나면 원래대로 돌려놔요. 무료, 광고 없음.', cardC: '다운로드를 누르면 만든 문구도 함께 복사돼요. 앱에서 ‘링크’ → ‘친구 링크 붙여 넣기’를 누르면 가져올 수 있어요.', cardY: '무료 앱 다운로드', cardN: '괜찮아요' }
  }[PL];
  function tn(s, n) { return s.replace('{n}', n); }
  var FONT = { ja: '"Hiragino Sans","Noto Sans JP",', ko: '"Apple SD Gothic Neo","Noto Sans KR",' }[PL] || '';
  FONT += '"PingFang TC","Apple SD Gothic Neo","Hiragino Sans","Noto Sans TC","Noto Sans CJK TC","Noto Sans KR","Noto Sans JP","Microsoft JhengHei","Malgun Gothic",sans-serif';
  var DEF = { t: T.demo, mode: 'scroll', look: 'led', sp: 4, fg: '#ff6fb5', bg: '#000000', bl: 0 };
  var calm = window.matchMedia ? matchMedia('(prefers-reduced-motion:reduce)').matches : false;

  /* ---------- 資料 ---------- */
  function clean(o) {
    o = o || {};
    var hex = /^#[0-9a-f]{6}$/i, sp = Math.round(+o.sp);
    return {
      t: String(o.t === undefined || o.t === null ? '' : o.t).replace(/\r/g, '').slice(0, LEN),
      mode: o.mode === 'still' ? 'still' : 'scroll',
      look: o.look === 'plain' ? 'plain' : 'led',
      sp: sp >= 1 && sp <= 9 ? sp : 4,
      fg: hex.test(o.fg) ? o.fg.toLowerCase() : DEF.fg,
      bg: hex.test(o.bg) ? o.bg.toLowerCase() : DEF.bg,
      bl: o.bl ? 1 : 0
    };
  }
  var S = { items: [clean(DEF)], cur: 0, who: '', voc: 1, lang: T.plang, demo: 1 };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.items) && raw.items.length) {
      S.items = raw.items.slice(0, MAX).map(clean);
      S.cur = Math.min(Math.max(0, raw.cur | 0), S.items.length - 1);
      S.who = String(raw.who || '').slice(0, 24);
      S.voc = raw.voc === 0 ? 0 : 1;
      S.lang = /^(ko|ja|en|zh)$/.test(raw.lang) ? raw.lang : T.plang;
      S.demo = raw.demo ? 1 : 0;
      if (S.demo && S.items.length === 1) { S.items = [clean(DEF)]; S.lang = T.plang; }   /* 還沒改過範例：換語言時範例跟著換 */
    }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function cur() { return S.items[S.cur]; }
  var toastT;
  function toast(m) { var el = $('lb-toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2400); }
  function copy(s) { try { if (navigator.clipboard) return navigator.clipboard.writeText(s).then(function () { return true; }, function () { return false; }); } catch (e) {} return Promise.resolve(false); }

  /* ---------- 韓文叫名字：字尾有收音加 아，沒有收音加 야 ---------- */
  function vocative(n) {
    var c = n.charCodeAt(n.length - 1);
    if (!S.voc || !(c >= 0xAC00 && c <= 0xD7A3)) return n;
    return n + ((c - 0xAC00) % 28 ? '아' : '야');
  }
  function fill(p) {
    var n = S.who.trim();
    return p.replace('{v}', n ? vocative(n) : '').replace('{n}', n).replace(/\s+/g, ' ').trim();
  }

  /* ---------- 畫面 ----------
     W×H 是「橫著看」的寬高。LED：先把字畫成幾十列高的小圖，再放大蓋上燈珠網格，
     捲動時一次移動一整格，長句子也不會吃掉記憶體。 */
  var ROWS = 36;
  /* 漢字、韓文筆畫多（嫁、應、결혼해），36 排會擠成一團：改用 48 排燈珠。字的大小不變，只是燈珠變密（2026-12-20，跟 App 一致） */
  var DENSE_ROWS = 48;
  function rowsFor(t) { return /[\u3400-\u9fff\uf900-\ufaff\uac00-\ud7a3]/.test(t) ? DENSE_ROWS : ROWS; }
  function chars(t) { try { if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter().segment(t), function (s) { return s.segment; }); } catch (e) {} return Array.from(t); }
  function mix(a, b, k) {
    var r = '#', i, x, y;
    for (i = 1; i < 7; i += 2) { x = parseInt(a.substr(i, 2), 16); y = parseInt(b.substr(i, 2), 16); r += ('0' + Math.round(x + (y - x) * k).toString(16)).slice(-2); }
    return r;
  }
  function lum(h) { return (parseInt(h.substr(1, 2), 16) * 299 + parseInt(h.substr(3, 2), 16) * 587 + parseInt(h.substr(5, 2), 16) * 114) / 255000; }
  function Screen(cv) {
    var g = cv.getContext('2d'), W = 0, H = 0, turn = 0, it = null, M = null, x0 = 0, last = 0;
    this.size = function (w, h, deg) {
      /* w、h 是畫布實際像素；deg 是把橫式內容轉幾度畫上去 */
      var side = deg % 180 !== 0;
      if (cv.width !== w) cv.width = w;
      if (cv.height !== h) cv.height = h;
      var nw = side ? h : w, nh = side ? w : h;
      if (nw !== W || nh !== H) { W = nw; H = nh; M = null; }
      turn = deg;
    };
    this.set = function (o, restart) { it = o; M = null; if (restart) { x0 = 0; last = 0; } };
    function font(px) { return '800 ' + px + 'px ' + FONT; }
    function layout() {
      var t = it.t.trim() ? it.t : ' ', led = it.look === 'led';
      /* 靜止的 LED 用比較細的燈珠，多行才看得清楚 */
      var still = it.mode === 'still', lines = still ? t.split('\n') : [t.replace(/\s*\n\s*/g, '  ')];
      var base = rowsFor(t), rows = led ? (still ? Math.min(72, Math.max(base, lines.length * 30)) : base) : H;
      var px = led ? H / rows : 1, vw = Math.ceil(W / px), vh = led ? rows : H;
      var c = D.createElement('canvas'), k = c.getContext('2d'), fs, wide = 0;
      function width() { k.font = font(fs); wide = 0; lines.forEach(function (l) { wide = Math.max(wide, k.measureText(l).width); }); return wide; }
      if (still) {
        fs = vh * 0.84 / (lines.length * 1.12);
        if (width() > vw * 0.94) fs *= vw * 0.94 / wide;
        if (led && fs < 22) { /* 字太小燈珠會糊掉：加密燈珠 */
          var up = Math.min(3, 22 / fs); rows = Math.round(rows * up); px = H / rows; vw = Math.ceil(W / px); vh = rows; fs *= up;
        }
      } else fs = vh * 0.78;
      width();
      M = { led: led, still: still, px: px, vw: vw, vh: vh, fs: fs, wide: wide, lines: lines, big: fs / vh };
      if (led) {
        c.width = Math.max(1, Math.ceil(still ? vw : wide + 4)); c.height = vh;
        k = c.getContext('2d'); k.font = font(fs); k.fillStyle = it.fg; k.textBaseline = 'alphabetic';
        ink(k, vh, still ? vw / 2 : 2, still ? 'center' : 'left');
        M.img = c;
        /* 燈珠網格：背景色鋪滿，挖出圓洞 */
        var m = D.createElement('canvas'), q = m.getContext('2d'), y, x;
        m.width = W; m.height = H; q.fillStyle = it.bg; q.fillRect(0, 0, W, H);
        q.globalCompositeOperation = 'destination-out'; q.beginPath();
        var rad = px * (px < 6 ? 0.47 : 0.42);
        for (y = 0; y < vh; y++) for (x = 0; x < vw; x++) { q.moveTo((x + 0.5) * px + rad, (y + 0.5) * px); q.arc((x + 0.5) * px, (y + 0.5) * px, rad, 0, 6.2832); }
        q.fill();
        M.mask = m;
        M.dim = mix(it.bg, lum(it.bg) > 0.5 ? '#000000' : '#ffffff', 0.09);
      } else if (!still) {
        k.font = font(fs); var ax = 0; M.gl = [];
        chars(lines[0]).forEach(function (s) { var w = k.measureText(s).width; M.gl.push([s, ax, w]); ax += w; });
        M.wide = ax;
      }
      M.loop = Math.max(M.wide + M.vw * 0.35, M.vw);
    }
    function ink(k, vh, x, align) {
      /* 用字的實際高度置中，中文、韓文、英文都不會偏上偏下 */
      var lh = M.fs * 1.12, n = M.lines.length, y0 = vh / 2 - (n - 1) * lh / 2 + M.fs * 0.36;
      k.textAlign = align;
      M.lines.forEach(function (l, i) { k.fillText(l, x, y0 + i * lh); });
    }
    this.draw = function (now, stop, dim) {
      if (!it || !W || !H) return;
      if (!M) layout();
      var dt = last ? Math.min(60, now - last) / 1000 : 0; last = now;
      if (!stop) x0 += dt * M.vw * (0.12 + it.sp * 0.085);
      if (x0 > M.loop) x0 -= M.loop;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.translate(cv.width / 2, cv.height / 2); g.rotate(turn * Math.PI / 180); g.translate(-W / 2, -H / 2);
      g.globalAlpha = 1; g.imageSmoothingEnabled = false;
      g.fillStyle = M.led ? M.dim : it.bg; g.fillRect(0, 0, W, H);
      /* 慢閃：每 1.2 秒一次，遠低於每秒 3 次的安全上限 */
      var show = !it.bl || (now % 1200) < 800, x;
      if (show) {
        if (M.still) {
          if (M.led) g.drawImage(M.img, 0, 0, M.img.width * M.px, H);
          else { g.font = font(M.fs); g.fillStyle = it.fg; g.textBaseline = 'alphabetic'; ink(g, H, W / 2, 'center'); }
        } else {
          /* 從右邊進來；短句子會連續出現，不會整片空白 */
          for (x = M.vw * 0.12 - x0; x < M.vw; x += M.loop) {
            if (x + M.wide < 0) continue;
            if (M.led) g.drawImage(M.img, Math.round(x) * M.px, 0, M.img.width * M.px, H);
            else {
              g.font = font(M.fs); g.fillStyle = it.fg; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
              for (var i = 0; i < M.gl.length; i++) { var gx = x + M.gl[i][1]; if (gx < W) if (gx + M.gl[i][2] > 0) g.fillText(M.gl[i][0], gx, H / 2 + M.fs * 0.36); }
            }
          }
        }
      }
      if (M.led) g.drawImage(M.mask, 0, 0);
      if (dim) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, W, H); }
    };
    this.info = function () { if (!M) { if (!W) return null; layout(); } return { still: M.still, big: M.big, sec: (M.wide + M.vw) / (M.vw * (0.12 + it.sp * 0.085)) }; };
  }

  /* ---------- 預覽 ---------- */
  var view = new Screen($('lb-view')), seen = true, playing = false, skipPop = 0;
  function fit() {
    var r = $('lb-view').getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1);
    if (r.width) view.size(Math.round(r.width * k), Math.round(r.height * k), 0);
  }
  function loop(now) { if (!playing) if (seen) view.draw(now, calm, 0); requestAnimationFrame(loop); }
  try { new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; }).observe($('lb-view')); } catch (e) {}
  window.addEventListener('resize', function () { fit(); tip(); });

  function tip() {
    var el = $('lb-tip'), i = view.info(), m = T.tip, w = false;
    if (!cur().t.trim()) { m = T.tipEmpty; }
    else if (i) {
      if (i.still) { if (i.big < 0.42) { w = true; m = T.tipSmall; } }
      else if (i.sec > 12) { w = true; m = tn(T.tipLong, Math.round(i.sec)); }
    }
    el.textContent = m; el.classList.toggle('warn', w);
    $('lb-go').disabled = !S.items.some(function (o) { return o.t.trim(); });
  }

  /* ---------- 編輯區 ---------- */
  function press(list, test) { for (var i = 0; i < list.length; i++) list[i].setAttribute('aria-pressed', test(list[i]) ? 'true' : 'false'); }
  function all(q) { return D.querySelectorAll('#lb-app ' + q); }
  function grow() { var ta = $('lb-text'); ta.style.height = 'auto'; ta.style.height = Math.min(160, ta.scrollHeight + 3) + 'px'; }
  function phrases() {
    var bs = all('.lb-ph button'), i, t;
    for (i = 0; i < bs.length; i++) {
      t = fill(bs[i].getAttribute('data-p'));
      bs[i].firstChild.textContent = t;
      bs[i].setAttribute('aria-pressed', t === cur().t ? 'true' : 'false');
    }
  }
  function swatch(box, attr, val, input) {
    var bs = box.querySelectorAll('button'), hit = false;
    press(bs, function (b) { var y = b.getAttribute(attr) === val; if (y) hit = true; return y; });
    input.value = val; input.parentNode.classList.toggle('on', !hit);
  }
  function list() {
    var ol = $('lb-list'); ol.textContent = '';
    S.items.forEach(function (o, i) {
      var li = D.createElement('li'), b = D.createElement('button'), n = D.createElement('i'), s = D.createElement('span');
      if (i === S.cur) li.className = 'on';
      b.type = 'button'; b.className = 'it';
      if (i === S.cur) b.setAttribute('aria-current', 'true');
      n.textContent = i + 1; s.textContent = o.t.replace(/\n/g, ' ') || T.blank;
      b.appendChild(n); b.appendChild(s); b.onclick = function () { S.cur = i; paint(true); };
      li.appendChild(b);
      if (S.items.length > 1) {
        [['↑', T.up, i === 0, function () { move(i, i - 1); }], ['✕', T.del, false, function () { del(i); }]].forEach(function (a) {
          var x = D.createElement('button'); x.type = 'button'; x.className = 'ic'; x.textContent = a[0];
          x.setAttribute('aria-label', tn(a[1], i + 1)); x.disabled = a[2]; x.onclick = a[3]; li.appendChild(x);
        });
      }
      ol.appendChild(li);
    });
    $('lb-add').disabled = S.items.length >= MAX;
  }
  function move(a, b) { var o = S.items.splice(a, 1)[0]; S.items.splice(b, 0, o); if (S.cur === a) S.cur = b; else if (S.cur === b) S.cur = a; paint(); }
  function del(i) { S.items.splice(i, 1); if (S.cur > i || S.cur >= S.items.length) S.cur = Math.max(0, S.cur - 1); paint(true); }
  function paint(restart) {
    var o = cur(), ta = $('lb-text');
    if (ta.value !== o.t) ta.value = o.t;
    press(all('[data-set]'), function (b) { return String(o[b.getAttribute('data-set')]) === b.getAttribute('data-v'); });
    $('lb-blink').setAttribute('aria-pressed', o.bl ? 'true' : 'false');
    $('lb-speed').value = o.sp; $('lb-spw').hidden = o.mode === 'still';
    swatch($('lb-fg'), 'data-fg', o.fg, $('lb-fgc')); swatch($('lb-bg'), 'data-bg', o.bg, $('lb-bgc'));
    press($('lb-lang').children, function (b) { return b.getAttribute('data-v') === S.lang; });
    var gs = all('.lb-ph'), i; for (i = 0; i < gs.length; i++) gs[i].hidden = gs[i].getAttribute('data-l') !== S.lang;
    $('lb-vocw').hidden = S.lang !== 'ko'; $('lb-voc').checked = !!S.voc;
    if ($('lb-who').value !== S.who) $('lb-who').value = S.who;
    phrases(); list(); grow(); view.set(o, restart); fit(); tip(); save();
  }
  function change(k, v) { cur()[k] = v; paint(); }

  $('lb-text').addEventListener('input', function () { S.demo = 0; change('t', this.value.slice(0, LEN)); });
  $('lb-text').addEventListener('focus', function () { if (S.demo) this.select(); });
  $('lb-who').addEventListener('input', function () {
    /* 正在用的句子是從句庫來的，換名字時跟著換 */
    var on = D.querySelector('#lb-app .lb-ph button[aria-pressed="true"]');
    S.who = this.value.slice(0, 24); if (on) { S.demo = 0; cur().t = fill(on.getAttribute('data-p')); } paint();
  });
  $('lb-voc').addEventListener('change', function () {
    var on = D.querySelector('#lb-app .lb-ph button[aria-pressed="true"]');
    S.voc = this.checked ? 1 : 0; if (on) cur().t = fill(on.getAttribute('data-p')); paint();
  });
  $('lb-lang').addEventListener('click', function (e) { var v = e.target.getAttribute('data-v'); if (v) { S.lang = v; paint(); } });
  [].forEach.call(all('.lb-ph'), function (box) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      S.demo = 0; cur().t = fill(b.getAttribute('data-p')); paint(true);
      hyTool.event('led_phrase', { option: S.lang + '_' + ([].indexOf.call(box.children, b) + 1), result: S.who.trim() ? 'named' : 'plain' });
    });
  });
  [].forEach.call(all('[data-set]'), function (b) { b.addEventListener('click', function () { cur()[b.getAttribute('data-set')] = b.getAttribute('data-v'); paint(true); }); });
  $('lb-blink').addEventListener('click', function () { change('bl', cur().bl ? 0 : 1); });
  $('lb-speed').addEventListener('input', function () { change('sp', +this.value); });
  $('lb-fg').addEventListener('click', function (e) { var v = e.target.getAttribute('data-fg'); if (v) change('fg', v); });
  $('lb-bg').addEventListener('click', function (e) { var v = e.target.getAttribute('data-bg'); if (v) change('bg', v); });
  $('lb-fgc').addEventListener('input', function () { change('fg', this.value); });
  $('lb-bgc').addEventListener('input', function () { change('bg', this.value); });
  $('lb-add').addEventListener('click', function () {
    if (S.items.length >= MAX) return;
    var o = clean(cur()); o.t = ''; S.demo = 0; S.items.push(o); S.cur = S.items.length - 1; paint(true); $('lb-text').focus();
    hyTool.event('led_list', { option: 'add', item_count: S.items.length });
  });

  /* ---------- 分享連結：內容放在 # 後面，不會傳到伺服器 ---------- */
  function pack(a) { var b = new TextEncoder().encode(JSON.stringify(a)), s = ''; b.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(s) { var b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(new TextDecoder().decode(u)); }
  function usable() { return S.items.filter(function (o) { return o.t.trim(); }); }
  function deepLink(a) { return SHARE_BASE + '?openExternalBrowser=1' + (PL === 'zh' ? '' : '&hl=' + PL) + '#s=' + pack(a); }
  $('lb-send').addEventListener('click', function () {
    var a = usable(); if (!a.length) { toast(T.shareNone); return; }
    var url = deepLink(a), text = T.shareText;
    if (navigator.share) {
      navigator.share({ title: T.name, text: text, url: url }).then(function () { hyTool.share('native', 'result', { item_count: a.length }); }).catch(function () { hyTool.event('share_cancel', { method: 'native', content_type: 'result' }); });
      return;
    }
    copy(text + url).then(function (ok) { toast(ok ? T.copied : T.copyFail); if (ok) hyTool.share('copy_link', 'result', { item_count: a.length }); });
  });
  function incoming(h) {
    try {
      var got = unpack(h); if (!Array.isArray(got)) return;
      got = got.slice(0, MAX).map(clean).filter(function (o) { return o.t.trim(); }); if (!got.length) return;
      $('lb-got-n').textContent = got.length;
      $('lb-got-t').textContent = got.map(function (o) { return o.t.replace(/\n/g, ' '); }).join('／');
      $('lb-got').hidden = false; hyTool.event('open_shared', { item_count: got.length }); hyTool.start('shared');
      $('lb-got-y').onclick = function () {
        var mine = S.demo ? [] : usable(), room = MAX - mine.length;
        if (room <= 0) { toast(T.full); return; }
        S.items = mine.concat(got.slice(0, room)); S.cur = mine.length; S.demo = 0; $('lb-got').hidden = true; paint(true);
        toast(got.length > room ? tn(T.part, room) : T.added);
      };
      $('lb-got-x').onclick = function () { $('lb-got').hidden = true; };
      if (S.demo) $('lb-got-y').onclick(); /* 第一次來、還沒打過字：直接顯示連結裡的句子和顏色，不用再按一次 */
    } catch (e) { toast(T.bad); }
  }

  /* ---------- App 小卡：播完才出現，只給 iPhone／iPad ----------
     按「不用了」7 天不再出現，按下載 30 天不再出現；這一次打開頁面最多出現一次。
     句子只在按下載的那一刻複製，不寫進網頁裡（追蹤程式讀不到）。 */
  var AK = 'hy-led-app-card', card = null, offered = false;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (/Android/i.test(navigator.userAgent)) [].forEach.call(all('.lb-ios'), function (e) { e.hidden = true; });
  function quiet(days) { try { localStorage.setItem(AK, String(Date.now() + days * 864e5)); } catch (e) {} }
  function offer(sec) {
    var until = 0; try { until = +localStorage.getItem(AK) || 0; } catch (e) {}
    if (!ios || offered || sec < 3 || navigator.onLine === false || Date.now() < until) return;
    offered = true;
    var link = D.querySelector('#lb-app a[data-cta="app_download_tool"]'), mine = !S.demo;
    if (!link) return;
    card = D.createElement('section'); card.className = 'lb-card'; card.setAttribute('aria-labelledby', 'lb-card-h');
    card.innerHTML = '<h2 id="lb-card-h">' + T.cardH + '</h2><p>' + T.cardP + '</p>' + (mine ? '<p class="s">' + T.cardC + '</p>' : '') +
      '<div class="lb-two"><button type="button" class="btn">' + T.cardN + '</button><a class="btn go" target="_blank" rel="noopener" data-cta="app_after_play" data-cta-type="other">' + T.cardY + '</a></div>';
    var no = card.querySelector('button'), yes = card.querySelector('a');
    yes.href = link.href;
    yes.addEventListener('click', function () { var a = usable(); if (mine && a.length) copy(deepLink(a)); quiet(30); card.hidden = true; });
    no.addEventListener('click', function () { quiet(7); card.hidden = true; hyTool.event('led_app_card', { option: 'dismiss' }); });
    $('lb-app').appendChild(card);
    hyTool.event('led_app_card', { option: 'show' });
  }

  /* ---------- 全螢幕播放 ---------- */
  function play() {
    var items = usable(); if (!items.length || playing) return;
    if (card) card.hidden = true;
    var at = Math.max(0, items.indexOf(cur())), flip = 0, stop = false, dim = false, lock = null, hideT, ended = false, pushed = false, t0 = Date.now();
    var box = D.createElement('div'); box.className = 'lb-play'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T.playing);
    box.innerHTML = '<canvas></canvas><div class="lb-ui"><div class="a"><button type="button" data-k="x">' + T.end + '</button><span><button type="button" data-k="dim" aria-pressed="false">' + T.dim + '</button> <button type="button" data-k="flip">' + T.flip + '</button></span></div>' +
      '<div class="b"><button type="button" data-k="prev" aria-label="' + T.prev + '">‹</button><span class="c"></span><button type="button" data-k="next" aria-label="' + T.next + '">›</button><button type="button" data-k="stop" aria-pressed="false">' + T.pause + '</button></div></div>';
    D.body.appendChild(box); D.body.classList.add('lb-lock');
    var cv = box.firstChild, ui = box.lastChild, scr = new Screen(cv), back = D.activeElement;
    playing = true;
    function deg() { return (innerHeight > innerWidth ? 90 : 0) + flip; }
    function lay() {
      var k = Math.min(2, window.devicePixelRatio || 1), w = box.clientWidth, h = box.clientHeight, d = deg(), side = h > w;
      scr.size(Math.round(w * k), Math.round(h * k), d);
      ui.style.width = (side ? h : w) + 'px'; ui.style.height = (side ? w : h) + 'px';
      ui.style.transform = 'translate(-50%,-50%) rotate(' + d + 'deg)';
    }
    function show(i) {
      at = (i + items.length) % items.length; scr.set(items[at], true);
      box.querySelector('.c').textContent = (at + 1) + '/' + items.length;
      var one = items.length < 2; box.querySelector('[data-k=prev]').hidden = box.querySelector('[data-k=next]').hidden = box.querySelector('.c').hidden = one;
      [].forEach.call(box.querySelectorAll('.b [hidden]'), function (e) { e.style.display = 'none'; });
    }
    function wake() { ui.classList.remove('off'); clearTimeout(hideT); hideT = setTimeout(function () { if (!ui.contains(D.activeElement) || !ui.querySelector(':focus-visible')) ui.classList.add('off'); }, 2600); }
    function keep() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (ended) l.release(); else lock = l; }, function () {}); } catch (e) {} }
    function vis() { if (!D.hidden) keep(); }
    function frame(now) { if (ended) return; scr.draw(now, stop, dim); requestAnimationFrame(frame); }
    /* 上一次關閉時 history.back() 送來的 popstate 不算，否則馬上再播會被關掉 */
    function onPop() { if (skipPop) { skipPop--; return; } pushed = false; end(); }
    function onFs() { if (!(D.fullscreenElement || D.webkitFullscreenElement)) end(); }
    function end() {
      if (ended) return; ended = true; playing = false; clearTimeout(hideT);
      try { if (lock) lock.release(); } catch (e) {}
      window.removeEventListener('resize', lay); window.removeEventListener('popstate', onPop); D.removeEventListener('visibilitychange', vis); D.removeEventListener('keydown', key);
      D.removeEventListener('fullscreenchange', onFs); D.removeEventListener('webkitfullscreenchange', onFs);
      try { if (D.fullscreenElement) D.exitFullscreen().catch(function () {}); } catch (e) {}
      box.remove(); D.body.classList.remove('lb-lock'); if (pushed) { skipPop++; history.back(); }
      try { back.focus({ preventScroll: true }); } catch (e) {}
      hyTool.event('led_play_end', { duration_sec: Math.round((Date.now() - t0) / 1000), item_count: items.length });
      fit(); offer((Date.now() - t0) / 1000);
    }
    function act(k) {
      if (k === 'x') return end();
      if (k === 'prev') show(at - 1);
      if (k === 'next') show(at + 1);
      if (k === 'flip') { flip = flip ? 0 : 180; lay(); }
      if (k === 'dim') { dim = !dim; box.querySelector('[data-k=dim]').setAttribute('aria-pressed', dim); }
      if (k === 'stop') { stop = !stop; box.querySelector('[data-k=stop]').setAttribute('aria-pressed', stop); }
      wake();
    }
    function key(e) {
      var m = { Escape: 'x', ArrowLeft: 'prev', ArrowRight: 'next' }[e.key];
      if (e.key === ' ') if (e.target.tagName !== 'BUTTON') m = 'stop';
      if (m) { e.preventDefault(); act(m); } else if (e.key === 'Tab') wake();
    }
    /* 滑動方向跟著「橫著看」的左右，不是手機直立時的左右 */
    var p0 = null;
    box.addEventListener('pointerdown', function (e) { p0 = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', function (e) {
      if (!p0) return;
      var dx = e.clientX - p0[0], dy = e.clientY - p0[1], a = -deg() * Math.PI / 180, sx = dx * Math.cos(a) - dy * Math.sin(a), sy = dx * Math.sin(a) + dy * Math.cos(a); p0 = null;
      if (Math.abs(sx) > 40) { if (Math.abs(sx) > Math.abs(sy)) { if (items.length > 1) show(at + (sx < 0 ? 1 : -1)); return; } }
      if (Math.abs(sx) + Math.abs(sy) < 16) { if (ui.classList.contains('off')) wake(); else ui.classList.add('off'); }
    });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) act(b.getAttribute('data-k')); });
    lay(); show(at); wake(); keep(); requestAnimationFrame(frame);
    window.addEventListener('resize', lay); D.addEventListener('visibilitychange', vis); D.addEventListener('keydown', key);
    try { history.pushState({ lb: 1 }, ''); pushed = true; window.addEventListener('popstate', onPop); } catch (e) {}
    try {
      if (box.requestFullscreen) box.requestFullscreen({ navigationUI: 'hide' }).then(function () { if (!ended) { D.addEventListener('fullscreenchange', onFs); lay(); } }, function () {});
    } catch (e) {}
    hyTool.start('direct');
    hyTool.result({ option: cur().mode + '_' + cur().look, item_count: items.length, source: standalone() ? 'home_screen' : 'browser' });
    hyTool.event('led_play', { option: cur().mode + '_' + cur().look, item_count: items.length, source: standalone() ? 'home_screen' : 'browser' });
  }
  window.addEventListener('popstate', function () { if (skipPop) if (!playing) skipPop--; });
  function standalone() { return navigator.standalone === true || (window.matchMedia ? matchMedia('(display-mode:standalone)').matches : false); }
  $('lb-go').addEventListener('click', play); $('lb-view').addEventListener('click', play);

  /* ---------- 分享工具、FAQ ---------- */
  try {
    [].forEach.call(all('#faq details'), function (d, i) { d.addEventListener('toggle', function () { if (d.open) hyTool.event('faq_open', { option: 'q' + (i + 1) }); }); });
    $('lb-tline').addEventListener('click', function () { hyTool.share('line', 'tool'); });
    var cpUrl = function () { copy(TOOL_URL).then(function (ok) { toast(ok ? T.urlCopied : T.urlFail); }); hyTool.share('copy_link', 'tool'); };
    $('lb-tcopy').addEventListener('click', cpUrl);
    $('lb-tshare').addEventListener('click', function () {
      if (!navigator.share) { cpUrl(); return; }
      navigator.share({ title: T.name, text: T.toolText, url: TOOL_URL }).then(function () { hyTool.share('native', 'tool'); }).catch(function () { hyTool.event('share_cancel', { method: 'native', content_type: 'tool' }); });
    });
  } catch (e) {}

  /* ---------- 離線 ---------- */
  try {
    if (standalone()) hyTool.event('open_saved_shortcut', { option: 'home_screen' });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(((window.TS_PATHS || {})[PL] || '/led-banner/') + 'sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function () {
        $('lb-off').innerHTML = T.off;
      }).catch(function () {});
    }
  } catch (e) {}

  fit(); paint(true); requestAnimationFrame(loop);
  if (window.LB_SHARED) incoming(window.LB_SHARED);
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#s=') === 0) { var h = location.hash.slice(3); history.replaceState(null, '', location.pathname + cleanSearch()); incoming(h); } });
  // openExternalBrowser=1 是給 LINE 看的，網址裡不留
  function cleanSearch() { return location.search.replace(/[?&]openExternalBrowser=1/, '').replace(/^&/, '?'); }

})();
