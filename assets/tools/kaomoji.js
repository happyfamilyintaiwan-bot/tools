/* 大型顏文字產生器（kaomoji）四語
   由 WordPress 線上版搬來（2026-10-25）：中文、英文沿用原本的程式，日文依原版翻譯。
   頁面語言由 window.TS_PAGE_LANG 決定（tool_pages.py 產生）。 */

/* ===== GA4 統一追蹤（與其他工具共用同一段） ===== */
var HY_TOOL_ID = 'kaomoji';
var HY_TOOL_ROOT = '#km-app';
var HY_TOOL_LANG = function(){ return window.TS_PAGE_LANG || 'zh'; };

(function(){
  var LANG_MAP = { zh:'zh-Hant', 'zh-Hant':'zh-Hant', en:'en', ja:'ja', es:'es', th:'th', id:'id' };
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

/* 第一次複製成功＝得到結果（GA4 tool_result） */
window.addEventListener("km-copy",function(e){ window.hyTool.start("direct"); window.hyTool.result({option:(e.detail&&e.detail.section)||""}); });

/* 符號已經寫在原始碼裡（_src/static_snapshot.py 產生），給搜尋引擎和程式還沒跑完時看。
   這裡先清掉再由下面的程式重畫，畫面相同；瀏覽器在同一個工作裡完成，不會閃。 */
(function(){
  var $=function(i){return document.getElementById(i)}, body=$("k-body"), gen=$("sec-gen"), pick=$("km-pick");
  if(!body) return;
  if(gen&&body.contains(gen)) body.parentNode.insertBefore(gen,body);
  if(pick) pick.remove();
  ["k-body","k-nav","k-tpl","k-fnt"].forEach(function(i){ var e=$(i); if(e) e.textContent=""; });
})();

(function(){
/* ---------- 四語共用的大型圖案（2026-12-23） ----------
   全部是自己畫的點字圖。空白用 U+2800，全形空白前面也先放一個 U+2800，貼到 IG 才不會被吃掉、每行位移也一樣。
   t 是圖案，其他欄位是各語言的名稱。 */
const BIG={
  xmas:[
    {zh:"點點聖誕樹",en:"Dotted tree",ja:"ドットのツリー",es:"Árbol de puntos",t:"⠀⠀⠀⠀⠀⠀⣀⣠⣧⣀⡀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⠀⠠⠛⠙⠣⠀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⠀⢀⣴⣷⣄⠀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⣠⣿⣏⣹⣿⣧⡀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠈⢉⣽⣿⣿⡿⢍⠉⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⣰⠛⣿⣿⣿⣷⣾⣷⡀⠀⠀⠀⠀\n⠀⠀⠠⠾⠿⣿⣿⣿⣧⣼⣿⡿⠿⠦⠀⠀⠀\n⠀⠀⠀⢀⣾⣿⠛⣿⣿⣿⣿⣿⣆⠀⠀⠀⠀\n⠀⢀⡴⢿⣿⣿⣿⡿⢿⣿⣧⣼⣿⠷⣄⠀⠀\n⠠⠾⠷⠾⠿⠿⠿⣷⣾⡿⠿⠿⠿⠶⠿⠦⠀\n⠀⠀⠀⠀⠀⠀⠀⠿⠿⠇⠀⠀⠀⠀⠀⠀⠀"},
    {zh:"線條聖誕樹",en:"Outline tree",ja:"線のツリー",es:"Árbol en línea",t:"⠀⠀⠀⠀⠀⠀⣀⣠⣧⣀⡀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⠀⠠⠛⠙⠣⠀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⠀⢀⠔⠑⢄⠀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⡠⠃⠰⠆⠀⠣⡀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠈⢉⠝⠀⠀⢘⣍⠉⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⡰⣥⠀⠀⠀⠈⠁⠱⡀⠀⠀⠀⠀\n⠀⠀⠠⠮⠤⡄⠀⠀⠘⠃⠀⡤⠬⠦⠀⠀⠀\n⠀⠀⠀⢀⠎⠀⣤⠀⠀⠀⠀⠈⢆⠀⠀⠀⠀\n⠀⢀⢔⡁⠀⠀⠀⢀⡀⠀⠘⠃⠀⣑⢄⠀⠀\n⠠⠮⠬⠥⠤⠤⠤⡌⠁⡤⠤⠤⠤⠭⠬⠦⠀\n⠀⠀⠀⠀⠀⠀⠀⠧⠤⠇⠀⠀⠀⠀⠀⠀⠀"},
    {zh:"下雪聖誕樹",en:"Snowy tree",ja:"雪のツリー",es:"Árbol con nieve",t:"⠀⠀⠀⠀⠀⠀⣀⣠⣧⣀⡀⠀⠀⠀⣤⠀⠀\n⠀⠘⠃⠀⢀⠀⠠⠛⠙⠣⠀⠀⠀⠀⠀⠀⠀\n⠀⠀⠀⠀⠀⠀⢀⣴⣷⣄⠀⠀⠁⠀⠀⠠⠀\n⠀⠀⠀⠐⠀⣠⣿⣏⣹⣿⣧⡀⠀⢠⡄⠀⠀\n⠀⠀⠀⠀⠈⢉⣽⣿⣿⡿⢍⠉⠀⠀⠀⠀⠀\n⢠⡄⠀⠀⣰⠛⣿⣿⣿⣷⣾⣷⡀⠀⠀⠀⠀\n⠀⠀⠠⠾⠿⣿⣿⣿⣧⣼⣿⡿⠿⠦⠀⠀⠁\n⡀⠀⠀⢀⣾⣿⠛⣿⣿⣿⣿⣿⣆⠀⠀⠀⠀\n⠀⢀⡴⢿⣿⣿⣿⡿⢿⣿⣧⣼⣿⠷⣄⠀⠀\n⠠⠾⠷⠾⠿⠿⠿⣷⣾⡿⠿⠿⠿⠶⠿⠦⠀\n⠀⠀⠀⠀⠀⠀⠀⠿⠿⠇⠀⠀⠀⠀⠀⠀⠀"},
    {zh:"迷你點點樹",en:"Mini tree",ja:"ミニツリー",es:"Mini árbol",t:"⠀⠀⠀⠺⠂⠀⠀⠀\n⠀⠀⣠⡾⣦⡀⠀⠀\n⠀⣠⡾⣿⡿⣦⡀⠀\n⠈⠉⠉⣿⡏⠉⠉⠀"},
    {zh:"掛滿吊飾的樹",en:"Tree with baubles",ja:"飾りつきツリー",es:"Árbol con esferas",t:"⠀　　　☆\n⠀　　／＊＼\n⠀　／ｏ＊ｏ＼\n⠀／＊ｏ＊ｏ＊＼\n⠀　　　口"},
    {zh:"星星堆成的樹",en:"Star tree",ja:"星のツリー",es:"Árbol de estrellas",t:"⠀　　　☆\n⠀　　　＊\n⠀　　＊＊＊\n⠀　＊＊＊＊＊\n⠀＊＊＊＊＊＊＊\n⠀　　　口"},
    {zh:"兔兔抱聖誕樹",en:"Bunny hugging a tree",ja:"ツリーを抱くうさぎ",es:"Conejito con árbol",t:" (\\_/)\n( •ᴗ•)\n/> 🎄<\\"},
    {zh:"兔兔在樹下",en:"Bunny under the tree",ja:"ツリーの下のうさぎ",es:"Conejito bajo el árbol",t:"⠀　　☆\n⠀　／＊＼\n⠀／ｏ＊ｏ＼\n⠀　　口　(\\_/)\n⠀　　　　( •ᴗ•)♡"}
  ],
  cat:[
    {zh:"貓貓臉",en:"Cat face",ja:"ねこの顔",es:"Cara de gato",t:"⠀⠀⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣀\n⠀⠀⡿⠙⠦⣄⠀⠀⠀⠀⠀⠀⠀⠀⣠⠴⠋⢹\n⠀⠀⡇⠀⠀⠈⠓⠶⠶⠶⠶⠶⠶⠚⠁⠀⠀⢸\n⠀⠀⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸\n⠀⢠⡇⠀⠀⢀⣤⡀⠀⠀⠀⠀⢀⣤⡀⠀⠀⢸⡇\n⠐⠚⡧⠤⠄⠈⠛⠁⠀⠀⠀⠀⠈⠛⠁⠀⠤⢾⠓⠂\n⢀⡤⠽⣤⠄⠀⠀⢀⡀⣸⡇⠀⡀⠀⠀⠀⣤⠯⠤⡄\n⠀⠀⠀⠘⠢⣄⠀⠀⠉⠁⠈⠉⠀⠀⣠⠔⠃\n⠀⠀⠀⠀⠀⠀⠉⠒⠦⢤⡤⠴⠒⠉⠁"},
    {zh:"坐著的貓",en:"Sitting cat",ja:"おすわりねこ",es:"Gato sentado",t:"⠀⠀⢸⣦⡀⠀⠀⠀⢀⣴⡇\n⠀⠀⣾⣿⣿⣶⣶⣶⣿⣿⣿\n⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿\n⠀⠀⠈⢻⣿⣿⣿⣿⣿⡟⠁\n⠀⠀⣰⣿⣿⣿⣿⣿⣿⣿⣆⠀⠀⠀⠀⣀\n⠀⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⠀⠀⢸⣿\n⢰⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡆⠀⢸⣿\n⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⣿\n⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠀⣰⣿\n⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣾⠿⠃\n⠈⠉⠉⠉⠉⠉⠉⠉⠉⠉⠉⠉⠁"},
    {zh:"睡成一團",en:"Sleeping cat",ja:"まるくなって寝るねこ",es:"Gato dormido",t:"⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠰⠶⡶⠀⢨⣏\n⠀⢠⡀⠀⠀⠀⠀⠀⠀⠀⢀⡄⢀⣀⠀⠀⠀⢠⣮⣤\n⠀⢸⣿⣷⣄⡀⣀⠀⣠⣾⣿⡇⢿⣿⣿⣿⣿⣶⣤⣀\n⠀⢸⣿⣿⣿⣿⣿⣿⣿⣿⣿⡇⢸⣿⣿⣿⣿⣿⣿⣿⣷⡄\n⢀⣿⡿⣿⣿⢿⣿⡿⣿⣿⢿⣿⡈⣿⣿⣿⣿⣿⣿⣿⣿⣿\n⠘⣿⣷⣬⣥⣾⠿⣷⣬⣥⣾⣿⢃⣿⣿⣿⣿⣿⣿⣿⣿⣿\n⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⡿⣫⣾⣿⣿⣿⣿⣿⣿⠿⣻⡿\n⠀⠀⠀⠈⠉⠙⠛⠋⠉⠑⢺⣿⣿⣿⣿⣿⣿⣿⡷⠿⠋"},
    {zh:"繫蝴蝶結的貓",en:"Cat with a bow",ja:"リボンのねこ",es:"Gato con lazo",t:"⢀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⡀\n⢸⠋⠓⢦⣀⣀⣀⣀⣀⣀⡴⠚⠉⡇\n⢸⠀⠀⠀⠈⠉⠉⠉⠉⠁⠀⠀⠀⡇\n⣸⠀⠀⢀⡀⠀⠀⠀⠀⢀⡀⠀⠀⣧\n⢿⠀⠀⠺⠟⠀⠀⠀⠀⠺⠟⠀⠀⡿\n⠘⣆⠀⠀⠀⢄⡸⢇⡠⠀⠀⠀⣰⠃\n⠀⠈⠳⢤⣀⠀⠀⠀⠀⣀⡤⠞⠁\n⠀⠀⣿⣶⣬⣉⣽⣯⣉⣥⣶⣿\n⠀⠀⣿⡿⠟⠋⠛⠛⠉⠻⢿⣿\n⠀⢠⡏⠀⠀⠀⠀⠀⠀⠀⠀⢹⡄\n⠀⢸⡀⠀⠀⠀⠀⡇⠀⠀⠀⢀⡇\n⠀⠀⠙⠲⠶⠶⠶⠷⠶⠶⠖⠋"},
    {zh:"貓掌印",en:"Paw print",ja:"肉球",es:"Huella de gato",t:"⠀⠀⠀⢀⣤⡀⠀⣠⣄\n⠀⠀⠀⣿⣿⣿⢸⣿⣿⡇\n⢠⣾⣷⡌⠛⠁⠀⠙⠋⣴⣿⣦\n⠘⢿⡿⢃⣴⣾⣿⣶⣄⠻⣿⠟\n⠀⠀⢀⣾⣿⣿⣿⣿⣿⣆\n⠀⠀⠘⣿⣿⣿⣿⣿⣿⡟\n⠀⠀⠀⠀⠉⠉⠉⠉⠁"}
  ],
  star:[
    {zh:"實心大星星",en:"Solid star",ja:"大きな星",es:"Estrella rellena",t:"⠀⠀⠀⠀⠀⠀⠀⠀⢀⡀\n⠀⠀⠀⠀⠀⠀⠀⠀⣾⣷\n⠀⠀⠀⠀⠀⠀⠀⣼⣿⣿⣧\n⣀⣀⣀⣠⣤⣤⣴⣿⣿⣿⣿⣦⣤⣤⣄⣀⣀⣀\n⠈⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠋⠁\n⠀⠀⠀⠙⢿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠋\n⠀⠀⠀⠀⢸⣿⣿⣿⣿⣿⣿⣿⣿⡇\n⠀⠀⠀⠀⣾⣿⣿⡿⠟⠻⢿⣿⣿⣷\n⠀⠀⠀⢰⠿⠛⠁⠀⠀⠀⠀⠈⠛⠿⡆"},
    {zh:"線條星星",en:"Outline star",ja:"線の星",es:"Estrella en línea",t:"⠀⠀⠀⠀⠀⠀⠀⠀⢠⡄\n⠀⠀⠀⠀⠀⠀⠀⢀⡞⢳⡀\n⠀⠀⠀⠀⠀⠀⠀⡼⠀⠀⢧\n⣀⣀⣠⣤⣤⠤⠼⠁⠀⠀⠈⠧⠤⣤⣤⣄⣀⣀\n⠈⠳⢤⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡤⠞⠁\n⠀⠀⠀⠙⢦⡀⠀⠀⠀⠀⠀⠀⢀⡴⠋\n⠀⠀⠀⠀⢸⠃⠀⠀⠀⠀⠀⠀⠘⡇\n⠀⠀⠀⠀⡟⠀⢀⡤⠖⠳⢤⡀⠀⢻\n⠀⠀⠀⢸⡷⠚⠉⠀⠀⠀⠀⠉⠓⢾⡇"},
    {zh:"閃亮亮",en:"Sparkles",ja:"キラキラ",es:"Destellos",t:"⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣿⣄\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠙⣿⠋\n⠀⠀⠀⠀⣶\n⠀⠀⠀⣰⣿⣆\n⣀⣠⣾⣿⣿⣿⣷⣄⣀\n⠉⠙⢿⣿⣿⣿⡿⠋⠉\n⠀⠀⠀⠹⣿⠏\n⠀⠀⠀⠀⡿\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢾⡷"},
    {zh:"流星",en:"Shooting star",ja:"流れ星",es:"Estrella fugaz",t:"⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢤⣀⣀⣀⣼⣿⡄\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡀⠀⠈⠻⣿⣿⣿⣿⣷⣤⣄⡀\n⠀⠀⠀⠀⠀⢀⡠⠔⠊⠁⠀⠀⠀⣰⣿⣿⣿⣿⡿⠛⠉\n⠀⢀⡠⠔⠊⠁⠀⠀⠀⢀⡠⠖⠰⠛⠋⠉⠻⣿⡇\n⠈⠁⠀⠀⠀⠀⢀⡤⠖⠉⠀⠀⣠⠄⠀⠀⠀⠈⠃\n⠀⠀⠀⢀⡤⠞⠉⠀⠀⣀⡴⠊⠁\n⠀⠀⠚⠉⠀⠀⢀⡤⠞⠁\n⠀⠀⠀⠀⠀⠀⠉"},
    {zh:"月亮抱星星",en:"Moon and star",ja:"月と星",es:"Luna y estrella",t:"⠀⠀⠀⢀⣠⣶⡾⠋\n⠀⠀⣴⣿⣿⡿⠁⠀⠀⠀⠀⠀⠀⣰⣇\n⠀⣼⣿⣿⣿⡇⠀⠀⠀⠀⠀⠺⣿⣿⣿⣿⠗\n⢰⣿⣿⣿⣿⡇⠀⠀⠀⠀⠀⠀⣾⠿⠿⣷\n⢸⣿⣿⣿⣿⣷⠀⠀⠀⠀⠀⠀⠁⠀⠀⠈\n⠈⣿⣿⣿⣿⣿⣷⣄\n⠀⠘⣿⣿⣿⣿⣿⣿⣷⣦⣤⣄⣠⣤⣴⠂⠀⠰⠆\n⠀⠀⠈⠻⣿⣿⣿⣿⣿⣿⣿⣿⣿⠟⠁\n⠀⠀⠀⠀⠀⠉⠙⠛⠛⠛⠋⠉"},
    {zh:"迷你星星",en:"Mini star",ja:"ミニ星",es:"Mini estrella",t:"⠀⠀⠀⠀⣶\n⠠⢤⣤⣾⣿⣷⣤⡤⠄\n⠀⠀⢹⣿⣿⣿⡏\n⠀⠀⠾⠋⠉⠙⠷"}
  ],
  bow:[
    {zh:"實心蝴蝶結",en:"Solid bow",ja:"リボン",es:"Lazo relleno",t:"⠀⠀⢀⣀⣀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣀⡀\n⠀⣴⣿⣿⣿⣿⣿⣷⣤⡀⠀⠀⠀⠀⢀⣤⣾⣿⣿⣿⣿⣿⣦\n⢰⣿⣿⣿⣿⣟⡻⠿⣿⣿⢂⣴⣦⡐⣿⣿⠿⢟⣻⣿⣿⣿⣿⡆\n⠘⣿⣿⣿⣿⣿⣿⣿⣶⣦⠸⣿⣿⠇⣴⣶⣿⣿⣿⣿⣿⣿⣿⠃\n⠀⠹⣿⣿⣿⣿⣿⠿⠛⠉⢠⡎⢱⡄⠉⠛⠿⣿⣿⣿⣿⣿⠏\n⠀⠀⠀⠈⠁⠀⠀⠀⠀⢠⣿⠃⠘⣿⡄⠀⠀⠀⠀⠈⠁\n⠀⠀⠀⠀⠀⠀⠀⠀⣰⣿⡏⠀⠀⢹⣿⣆\n⠀⠀⠀⠀⠀⠀⢀⣼⣿⣿⠃⠀⠀⠘⣿⣿⣧⡀\n⠀⠀⠀⠀⠀⢀⣾⠿⢿⣿⠀⠀⠀⠀⣿⡿⠿⣷⡀\n⠀⠀⠀⠀⠀⠈⠀⠀⠀⠈⠀⠀⠀⠀⠁⠀⠀⠀⠁"},
    {zh:"線條蝴蝶結",en:"Outline bow",ja:"線のリボン",es:"Lazo en línea",t:"⠀⠀⣀⣠⣤⣀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣄⣀\n⢀⡞⠁⠀⠀⠀⠈⠙⠦⣄⠀⠀⠀⠀⣠⠴⠋⠁⠀⠀⠀⠈⢳⡀\n⢸⠀⠀⠀⠀⠀⠠⣀⡀⠈⢳⠖⠲⡞⠁⢀⣀⠄⠀⠀⠀⠀⠀⡇\n⢸⡀⠀⠀⠀⠀⠀⠀⠈⠉⣻⡀⢀⣟⠉⠉⠀⠀⠀⠀⠀⠀⢀⡇\n⠈⢧⣀⠀⠀⢀⣀⡤⠔⠋⣹⣿⣿⣏⠙⠢⢤⣀⡀⠀⠀⣀⡼⠁\n⠀⠀⠈⠉⠉⠉⠁⠀⠀⡰⢣⡇⢸⡜⢆⠀⠀⠈⠉⠉⠉⠁\n⠀⠀⠀⠀⠀⠀⠀⢀⡜⠁⡼⠀⠀⣧⠈⢣⡀\n⠀⠀⠀⠀⠀⠀⢠⠞⠀⢀⡇⠀⠀⢸⠀⠀⠱⡄\n⠀⠀⠀⠀⠀⢠⣏⣤⣀⢸⠃⠀⠀⢸⡇⣀⢤⣹⡄\n⠀⠀⠀⠀⠀⠉⠁⠀⠈⠙⠀⠀⠀⠀⠋⠀⠀⠈⠁"},
    {zh:"長緞帶",en:"Long ribbon",ja:"長いリボン",es:"Lazo largo",t:"⠀⢀⣠⣤⣤⣀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣤⣄⡀\n⢠⠏⠀⠀⠀⠈⠙⢦⡀⠀⠀⢀⡴⠋⠁⠀⠀⠀⠹⡄\n⢸⠀⠀⠀⠀⠐⠤⣀⣹⠋⠙⣏⣀⠤⠂⠀⠀⠀⠀⡇\n⢸⡄⠀⠀⠀⠀⠀⢀⡽⣄⣠⣯⡀⠀⠀⠀⠀⠀⢠⡇\n⠀⠑⠦⠤⠤⠴⠚⠉⢰⣿⣿⡇⠉⠓⠦⠤⠤⠴⠊\n⠀⠀⠀⠀⠀⠀⠀⠀⣸⡟⣿⣇\n⠀⠀⠀⠀⠀⠀⠀⢀⡇⡇⢸⢸⡀\n⠀⠀⠀⠀⠀⠀⠀⣸⢱⡇⢸⡄⣇\n⠀⠀⠀⠀⠀⠀⢠⡇⢸⠀⠈⡇⠸⡄\n⠀⠀⠀⠀⠀⠀⣼⠀⢸⠀⠀⡇⠀⢧\n⠀⠀⠀⠀⠀⢠⠇⠀⡿⠀⠀⣷⠀⠸⡆\n⠀⠀⠀⠀⠀⡼⠀⠀⡇⠀⠀⢻⠀⠀⢧\n⠀⠀⠀⠀⢠⣇⠦⡀⡇⠀⠀⢸⢀⠴⣸⡄\n⠀⠀⠀⠀⠸⠃⠀⠙⠇⠀⠀⠸⠋⠀⠘⠇"},
    {zh:"迷你蝴蝶結",en:"Mini bow",ja:"ミニリボン",es:"Mini lazo",t:"⢠⣤⣀⠀⠀⠀⠀⠀⢀⣤⡆\n⢸⣿⣿⣷⣶⣶⣶⣾⣿⣿⡇\n⢸⡿⠟⠋⣼⠛⢧⠉⠻⢿⡇\n⠀⠀⢠⡞⠁⠀⠈⢳⡄"}
  ]
};
function bigGrid(host,lang,key,label,tip,onCopy){
  if(label){ const l=document.createElement("span"); l.className="lbl"; l.style.marginTop="26px"; l.textContent=label; host.appendChild(l); }
  const g=document.createElement("div"); g.className="pose-grid"; if(label) g.style.marginTop="10px";
  BIG[key].forEach(p=>{
    const b=document.createElement("button"); b.className="pose"; b.title=tip;
    b.innerHTML=`<pre style="font-family:var(--kao);text-align:left"></pre><span class="nm"></span>`;
    b.querySelector("pre").textContent=p.t; b.querySelector(".nm").textContent=p[lang];
    b.onclick=()=>onCopy(p.t,p[lang]); g.appendChild(b);
  });
  host.appendChild(g);
}
/* 12 月聖誕樹排在第一區後面，其他月份排在最後；星星和蝴蝶結固定在動物後面 */
function placeBig(seq,big,tree){ seq[seq.length-1].after(big); (new Date().getMonth()===11?seq[0]:big).after(tree); }
const RUN={
zh:function(){
  const $=s=>document.querySelector(s);

  
  /* ---------- 頁面設定 ---------- */
  const PAGE="";            // 子頁代號，GA 的區塊名稱會加上這個前綴；主頁留空以延續既有數據
  const FONT_AT="read";     // 特殊字型區塊插在哪個分類之前；空字串＝放在最後
  const FONT_T="特殊英文字型";
  const FONT_N="Unicode 字型只吃英文和數字，中文會保持原樣。建議用在裝飾性句子，帳號名稱留正常字體，不然平台搜尋會找不到你。";
  const MOODS=["read","ask","sorry","tired","happy","thanks","angry","shy","cry","speechless","sleep","eat","go"];

  /* ---------- 字型對照表（每組須為 62 字：26+26+10） ---------- */
  const U="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const UA=[...U];
  const FONTS=[
    {n:"原本",  m:null},
    {n:"花體",  m:"𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃0123456789"},
    {n:"斜體",  m:"𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧0123456789"},
    {n:"粗體",  m:"𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"},
    {n:"雙線",  m:"𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"},
    {n:"哥德",  m:"𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟0123456789"},
    {n:"小大寫",m:"ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ0123456789"},
    {n:"圓圈",  m:"ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨"},
    {n:"方框",  m:"🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉0123456789"},
    {n:"全形",  m:"ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ０１２３４５６７８９"},
    {n:"迷你",  m:"ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹"}
  ];
  const conv=(t,f)=>{if(!f.m)return t;const M=[...f.m];return [...t].map(c=>{const i=UA.indexOf(c);return i<0?c:M[i];}).join("");};

  /* ---------- 版型 ---------- */
  const TPL=[
    {n:"蝴蝶結", f:(a,b,c)=>`୨୧ ${a} ୨୧\n${b}\n${c}`},
    {n:"星塵",   f:(a,b,c)=>`‧₊˚ ${a} ˚₊‧\n✧ ${b}\n${c} ⋆`},
    {n:"分隔線", f:(a,b,c)=>`${a}\n୨୧┈┈┈┈┈୨୧\n${b}\n${c}`},
    {n:"心心",   f:(a,b,c)=>`♡ ${a}\n⸝⸝ ${b} ⸝⸝\n${c} ♡`},
    {n:"極簡",   f:(a,b,c)=>`${a}\n· ${b} ·\n${c}`},
    {n:"花草",   f:(a,b,c)=>`ꕥ ${a} ꕥ\n${b}\n✿ ${c}`},
    {n:"咖啡",   f:(a,b,c)=>`${a}\n☕ ${b}\n୨୧⌒⌒⌒⌒୨୧\n${c}`},
    {n:"垂綴",   f:(a,b,c)=>`${a}\n　⌇\n${b}\n　⌇\n${c}`},
    {n:"音符",   f:(a,b,c)=>`♪ ${a}\n${b}\n${c} ♫`}
  ];
  let tpl=0, fnt=1;

  /* ---------- 兔兔圖 ----------
     台日韓網路社群流傳的兔子顏文字，{E} 為手上物品的插入點       */
  const POSES=[
    {n:"經典兔",   f:e=>` (\\_/)\n( •_•)\n/> ${e} >`},
    {n:"尾巴兔",   f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} <\\`},
    {n:"遞給你",   f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} >`},
    {n:"星星眼",   f:e=>`  {\\__/}\n (⌯¤̴̶̷̀ω¤̴̶̷́)\nc />　　> ${e}`},
    {n:"小天使",   f:e=>`  {\\_/}\n  (*ˊᵕˋ)\n*ଘ/ ੭${e}੭*✩‧₊˚`},
    {n:"親一下",   f:e=>` (\\_(\\\n (๑´³\`) ෆ\n /> ${e} >`},
    {n:"好開心",   f:e=>` (\\__ /)\n (⁎˃ᴗ˂⁎)◞♡\n />  ${e} <\\`},
    {n:"要玩火嗎", f:e=>` {\\___/}\n (๑❛ᴗ❛๑)\nc / >${e}>`},
    {n:"怎麼辦",   f:e=>`  {\\__/}\n꜆꜄꜆( ´O\`)꜆꜄꜆\n  < ${e} <\\ ɔ`},
    {n:"嚇一跳",   f:e=>` {\\__/}\nΣ(ʘ△ʘ)|||\n  <${e}<\\ ɔ`},
    {n:"震驚",     f:e=>` (\\___/)\n (◔ д◔)\nc /> ${e} >`},
    {n:"生氣兔",   f:e=>` /) /)\n(-\`д´-)\n /> ${e} >`},
    {n:"貓爪兔",   f:e=>`  /) /)\n(ฅ• . •ฅ)\n /> ${e} >`},
    {n:"害羞",     f:e=>` (\\_(\\\n (; ›ω‹)\n /> ${e} >`},
    {n:"戴皇冠",   f:e=>` (\\ ♚ /)\n (ฅ×ฅ)\n /> ${e} >`},
    {n:"圓臉兔",   f:e=>` ꒰\\_/꒱\n ꒰•ᵕ•꒱\n /> ${e} >`},
    {n:"瞇瞇眼",   f:e=>` ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱\n /> ${e} >`},
    {n:"兩隻一起", f:e=>` (\\_/) (\\_/)\n( •×•)${e}(•×• )`}
  ];
  const EMOS=[
    "♥️","🎁","🎄","💌","✨","🌙","⭐","🔥","☂️","🎀","🫧",
    "☕","🍵","🧋","🍷","🍺","🍶","🥂","🍾","🥤","🍹",
    "🍰","🎂","🍪","🍩","🍫","🍡","🍓","🍎","🍌","🥐",
    "🍞","🍟","🌭","🍜","🍙","📚","📖","📕","📗","📓",
    "✏️","🖊️","🧶","🧵","🪡","✈️","🧳","📷","🎧","🌸"
  ];
  let emo=0;

  /* ---------- 符號資料 ---------- */
  const DATA=[
    {id:"border", en:"DIVIDERS", t:"IG 分隔線・邊框", link:{href:"/ig-symbols/",text:"IG 專用整理：自介排版、分隔線、限動裝飾、名字字型都在這一頁"}, s:"IG 貼文、限動、簡介用的分隔線和邊框，框住重點或把段落隔開。這區最吃字元，用之前先看一下額度。", wide:1, items:[
      "୨୧┈┈┈┈┈┈┈┈┈୨୧","୨୧⌒⌒⌒⌒⌒⌒⌒⌒୨୧","ꔫ･–･ꔫ･–･ꔫ･–･ꔫ","･･⋈･-･･–･⋈･-･･–･⋈･･",
      "∴∵∴ ୨୧ ∴∵∴ ୨୧ ∴∵∴","꙳✧˖°⌖꙳✧˖°⌖꙳✧˖°⌖꙳","╭┈┈┈┈┈┈┈┈┈╮","╰┈┈┈┈┈┈┈┈┈╯",
      "✿ ⋆ ✿ ⋆ ✿ ⋆ ✿","♡ ⋆｡˚ ♡ ⋆｡˚ ♡","‧₊˚ ✧ ˚₊‧ ✧ ‧₊˚","─── ⋆⋅☆⋅⋆ ───",
      "꒰ ꒱ ꒰ ꒱ ꒰ ꒱","˚ · . ˚ · . ˚ · .","▸▸▸▸▸▸▸▸▸","━━━━━━━━━",
      "⋆ ˚｡⋆୨୧˚ ⋆ ˚｡⋆","·˚ ༘ ⋆｡˚ ⋆｡˚ ༘ ·","♪♫*•♪♪♫*•♪♫*•♪","˚₊‧ ✩ ‧₊˚ ✩ ‧₊˚"
    ]},
    {id:"story", en:"IG STORY", t:"IG 限動裝飾", s:"放在限動文字上下、照片角落或貼文開頭，一整串直接貼就很有氛圍。", wide:1, items:[
      "✩ ♬ ₊.🎧⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","✩ ♬ ₊.⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","₊·.°.⋆🫧•˚₊‧⋆.","⋆｡☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆",
      "⋆.˚✮🎧✮˚.⋆","₊·.°.⋆✮⋆.°.‧₊","๋࣭ ⭑⚝๋࣭ ⭑⚝","⫘⫘⫘⫘⫘⫘"
    ], risky:[
      "⋆.𐙚 ̊. ⋆˚𝜗𝜚˚⋆ 𝜗ৎ ^ྀི","୨ৎ ⋆𐙚 ̊. ⋆⑅°₊ ⋆౨ৎ°⟡˖ ࣪",".˚₊⊹♡ ♫ ⋅˚₊‧ 𐙚 ‧₊˚ ⋅","⋅°₊ • ୨୧ ‧₊° ⋅  𓆝 𓆟 𓆞 𓆝 𓆟",
      "𓆉𓆝 𓆟 𓆞 𓆝 𓆟𓇼","⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖","🫧𓇼𓏲*ੈ✩·🐚ᝰ.ᐟ","✮ ⋆ ˚｡𖦹 ⋆｡°✩",
      "ִׄ˚ • 𖥔 ࣪˖ ⭑ ₊ ⭒ *ೃ༄"
    ]},
    {id:"star", en:"STARS", t:"星星・閃光", s:"放在句尾或名字旁邊，一到兩個字元就有效果。", items:[
      "★","☆","✦","✧","⋆","✩","✪","✫",
      "✬","✭","✮","✯","✰","⍟","࿐","˚₊·",
      "⁺˖","⊹","✵","✶","✷","✸","❋","✺",
      "｡･:*:･ﾟ★","˚ ✦","⋆｡°✩","· ˚ ✧","༄˖°","꙳","☄","⭑"
    ]},
    {id:"deco", en:"ORNAMENTS", t:"愛心・花朵", s:"單顆放在句尾最好用，只花一到兩個字元。", items:[
      "♡","♥","❤︎","ღ","꒰ ♡ ꒱","⸝⸝ ♡ ⸝⸝","♡̶","♡⃛",
      "ෆ","❥","♡*｡","˗ˏˋ ♡ ˎˊ˗","✿","❀","ꕥ","❁",
      "✾","♧","☘","༄","☾","☁︎","៚","⌇",
      "ᐝ","ᰔ","𖤣","⑅","◞♡","♡‧₊˚","⋆⑅˚₊","꒰♡꒱"
    ]},
    {id:"bracket", en:"BRACKETS", t:"括號・裝飾框", s:"包住標題或分類名稱。", items:[
      "꒰ ꒱","「 」","『 』","【 】","〔 〕","〖 〗","《 》","〈 〉",
      "≡ ≡","༺ ༻","꧁ ꧂","⟢ ⟣","⌜ ⌝","⌞ ⌟","▛ ▟","┌ ┐"
    ]},
    {id:"music", en:"MUSIC", t:"音樂符號", s:"寫歌單、貼歌詞、限動配樂都用得到。前面幾排是各系統都穩定的；最後八個是社群流行的風格款，用到比較冷門的文字區塊，iPhone 大多沒問題，部分 Android 可能顯示不出來，貼之前先自己看一次。", items:[
      "♪","♫","♬","♩","♭","♮","♯","🎵",
      "🎶","🎼","🎧","🎤","🎸","🎹","🥁","🎺",
      "♪♫","♫♪","♪⋆","✧♬","˚♪ ₊","♫*•","♪~","･ﾟ♪",
      "୨♪୧","⌒♪⌒","♪♪♪","˖♬°","♩‧₊˚","₊˚♪","♬⋆｡˚","˚♫₊·",
      "ᕷ˖°♪.¸","¸♬•*✩","¨*•.♫","⸝♬ ͟͟͞͞➳❥⁎",
      "♪ .⩇⩇:⩇⩇","ıllıılıılı ♫♪ ༘⋆","˖ ࣪⊹♫⸝⸝꙳","🎧𖥦 ♪ ༘",
      "♪ 𓂃 𓈒𓏸","♪⨾ 𓂃 ࣪⋆","၊၊||၊ ♪⊹","♪⨾ ᡣ𐭩"
    ]},
    {id:"number", en:"NUMBERS", t:"圓圈數字符號", s:"排清單、標步驟、寫規則用的數字符號。圓圈、方框、括號、羅馬數字都在這裡。", items:[
      "①","②","③","④","⑤","⑥","⑦","⑧","⑨","⑩",
      "⓵","⓶","⓷","⓸","⓹","⓺","⓻","⓼","⓽","⓾",
      "❶","❷","❸","❹","❺","❻","❼","❽","❾","❿",
      "⑴","⑵","⑶","⑷","⑸","⑹","⑺","⑻","⑼","⑽",
      "⒈","⒉","⒊","⒋","⒌","⒍","⒎","⒏","⒐","⒑",
      "🄁","🄂","🄃","🄄","🄅","🄆","🄇","🄈","🄉","🄊",
      "Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ",
      "㊀","㊁","㊂","㊃","㊄","㊅","㊆","㊇","㊈","㊉"
    ]},
    {id:"dot", en:"DOTS & LINES", t:"點・線・幾何", s:"排清單、時間軸、營業時間都用得上。", items:[
      "·","•","◦","‧","⋅","∙","◌","○",
      "▪︎","▫︎","◆","◇","▸","▹","➤","→",
      "︙","⋮","│","┊","┆","╎","⌁","〰"
    ]},
    {id:"read", en:"AWKWARD", t:"已讀不回的時候", s:"尷尬・無言・等待", items:[
      "(´・ω・｀)","(・_・;)","( ˘•ω•˘ )","(；´д｀)","(．．;)","(´-ω-｀)","( ˇωˇ )","(・∀・;)"
    ]},
    {id:"ask", en:"PLEASE", t:"想拜託人家的時候", s:"撒嬌・請求", items:[
      "(＞人＜;)","(っ˘ω˘ς )","(人◕‿◕)","(´･ω･｀)ﾉ","(つ✧ω✧)つ","(๑•̀ㅂ•́)ﾉ","(人´∀｀)","( ˘ ³˘)♡"
    ]},
    {id:"sorry", en:"SORRY", t:"需要道歉的時候", s:"認錯・鞠躬", items:[
      "m(_ _)m","<(_ _)>","(*_ _)人","(⌒_⌒;)","(´；ω；｀)","(・_・;)ゞ","ｍ(￣ ￣)ｍ","(＿ ＿*)"
    ]},
    {id:"tired", en:"EXHAUSTED", t:"今天真的累了", s:"厭世・放空・耍廢", items:[
      "(´-ω-｀)","( ˘_˘ )","_(:3」∠)_","(=____=)","(＿ ＿)zzz","( ×ω× )","(￣ω￣;)","o(_ _)o"
    ]},
    {id:"happy", en:"JOY", t:"開心到想轉圈", s:"興奮・慶祝", items:[
      "(≧▽≦)","٩(◕‿◕)۶","＼(^o^)／","(๑>ᴗ<๑)","ヽ(´▽｀)/","(*^▽^*)","♪(´▽｀)","o(≧∀≦)o"
    ]},
    {id:"thanks", en:"THANK YOU", t:"想好好說謝謝", s:"感謝・溫柔", items:[
      "(*´꒳｀*)","(ღ˘⌣˘ღ)","(´｡• ᵕ •｡｀)","(o´∀｀o)","♡( ◡‿◡ )","(*ᴗ͈ˬᴗ͈)","( ´ ▽ ` )ﾉ","(⁄ ⁄•⁄ω⁄•⁄ ⁄)"
    ]},
    {id:"angry", en:"ANNOYED", t:"生氣但還是要可愛", s:"傲嬌・不爽", items:[
      "(｀^´)","(・`ω´・)","(¬､¬)","(＃`д´)","(｀ε´)","(╬ Ò﹏Ó)","ヽ(`Д´)ﾉ","(╯°□°）╯︵ ┻━┻"
    ]},
    {id:"shy", en:"BLUSH", t:"有點害羞的時候", s:"心動・臉紅", items:[
      "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)","(*/ω＼*)","(〃▽〃)","(♡ω♡ )","(*ﾉ▽ﾉ)","(´,,•ω•,,)♡","(///▽///)","(⁄ ⁄◕⁄ω⁄◕⁄ ⁄)"
    ]},
    {id:"cry", en:"TEARS", t:"想哭一下下", s:"委屈・難過", items:[
      "(ಥ﹏ಥ)","(｡•́︿•̀｡)","(´；ω；｀)","(╥﹏╥)","(っ˘̩╭╮˘̩)っ","ﾟ(つд｀)ﾟ","(个_个)","(TдT)"
    ]},
    {id:"speechless", en:"SPEECHLESS", t:"我沒有話說了", s:"傻眼・無語", items:[
      "¯\\_(ツ)_/¯","(¬_¬)","( ˙-˙ )","(・_・)","( ಠ ʖ̯ ಠ)","(-_-;)","(￣▽￣)\"","(・∀・)"
    ]},
    {id:"sleep", en:"GOOD NIGHT", t:"早安・晚安・想睡", s:"睡覺・問候", items:[
      "(´-ω-｀)zZ","(∪｡∪)｡｡｡zzz","( ˘ω˘ )ｽﾔｧ","(=˘ω˘=)","(-, - )~zZ","☆.｡.:*(*´꒳｀*)","(u_u)","(o´ω｀o)ﾉ"
    ]},
    {id:"eat", en:"CAFE", t:"吃東西喝咖啡", s:"美食・下午茶", items:[
      "(っ˘ڡ˘ς)","( ˘ ³˘)☕","（｀・ω・´）旦","( ￣▽￣)旦~~","٩(๑´3｀๑)۶","(*´ч｀*)","☕(๑´ڡ｀๑)","(๑´ㅂ｀๑)"
    ]},
    {id:"go", en:"CHEER UP", t:"幫你加油", s:"打氣・衝刺", items:[
      "(๑•̀ㅂ•́)و✧","٩( 'ω' )و","(ง •̀_•́)ง","o(*￣▽￣*)ブ","(ﾉ>ω<)ﾉ","＼(๑❛ᴗ❛๑)⁄","(*•̀ᴗ•́*)و","ᕦ(ò_óˇ)ᕤ"
    ]},
    {id:"animal", en:"CREATURES", t:"貓咪與各種動物", s:"貓、狗、熊、鳥、魚、企鵝⋯⋯用括號和符號畫出來的小動物。", wide:1, items:[
      " /\\_/\\\n( o.o )\n > ^ <"," ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ"," ∧,,,∧\n( ̳• · • ̳)\n/    づ♡","(=^･ω･^=)","(=^･ｪ･^=)","ฅ(^•ω•^ฅ)","ฅ^•ﻌ•^ฅ","/ᐠ｡ꞈ｡ᐟ\\","≽^•⩊•^≼","(=①ω①=)","(=`ω´=)",
      "ʕ•ᴥ•ʔ","ʕ ᵔᴥᵔ ʔ","ʕ·ᴥ·ʔ","ʕ￫ᴥ￩ʔ","ʕ；•`ᴥ•´ʔ","ʕ•ᴥ•ʔﾉ♡","U^ェ^U","▽･ω･▽",
      "ᐡ ᐧ ﻌ ᐧ ᐡ","૮ ˶ᵔ ᵕ ᵔ˶ ა","(・θ・)","(･ө･)","ᕕ( ᐛ )ᕗ","(๑･ө･๑)","＜(￣︶￣)＞","(・_・)ゞ",
      ">°))))彡","ϵ( 'Θ' )϶","><(((*>","≧🐟≦","(°ㅅ°)","ˏ₍•ɞ•₎ˎ","(｡･ω･｡)","(＾• ω •＾)",
      "( ˘ ³˘)","(・ω・)ﾉ","ʕ￫ᴥ￩ʔ♡","(=ﾟωﾟ)ﾉ","(ↀᴥↀ)","(ΦωΦ)","(ф ω ф)","(=✧ω✧=)"
    ]}
  ];

  /* ---------- 複製 ---------- */
  /* 複製事件追蹤：對複製工具來說，「複製」才是真正的成功指標。
     沒有這行，GA 只看得到停留時間，分不出「找到了就走」和「找不到就走」。 */
  function track(item,section){
    if(PAGE) section=PAGE+"-"+section;
    try{
      if(window.gtag) gtag("event","copy_symbol",{symbol_item:item,symbol_section:section});
      if(window.dataLayer) window.dataLayer.push({event:"copy_symbol",symbol_item:item,symbol_section:section});
    }catch(e){}
  }

  let tid;
  function toast(msg){
    const t=$("#k-toast"); t.textContent=msg; t.classList.add("on");
    clearTimeout(tid); tid=setTimeout(()=>t.classList.remove("on"),1500);
  }
  function copy(txt,label,section){
    const done=()=>{window.dispatchEvent(new CustomEvent("km-copy",{detail:{txt:txt,label:label,section:section}}));
      toast(label?"已複製　"+label:"已複製");
      track(label||txt.slice(0,20), section||"其他");
    };
    if(navigator.clipboard&&window.isSecureContext){
      navigator.clipboard.writeText(txt).then(done).catch(fb);
    } else fb();
    function fb(){
      const ta=document.createElement("textarea");
      ta.value=txt; ta.style.cssText="position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try{document.execCommand("copy");done();}catch(e){toast("複製失敗，請手動選取");}
      ta.remove();
    }
  }

  /* ---------- 產生器 ---------- */
  const build=()=>TPL[tpl].f(conv($("#k-l1").value,FONTS[fnt]),$("#k-l2").value,$("#k-l3").value);
  function render(){
    const out=build();
    $("#k-pv").textContent=out;
    const n=Array.from(out).length;          // 避免補充平面字元被算成兩個
    const max=+$("#k-plat").value;
    $("#k-cnt").textContent=n;
    const m=$("#k-meter"), note=$("#k-note");
    if(!max){                                 // Dcard、LINE、FB 沒有短上限
      $("#k-max").textContent="字元";
      m.style.visibility="hidden";
      note.classList.remove("over");
      note.textContent="這幾個平台的貼文長度很寬鬆，排版可以放心加。換行也算一個字元。";
      return;
    }
    m.style.visibility="visible";
    $("#k-max").textContent="/ "+max;
    m.querySelector("i").style.width=Math.min(100,n/max*100)+"%";
    m.classList.toggle("over",n>max);
    note.classList.toggle("over",n>max);
    note.textContent = n>max
      ? `超出 ${n-max} 個字元，這樣存不進去。刪一行框線大約可以省回 13 個。`
      : `還剩 ${max-n} 個字元。換行也算一個字元。`;
  }
  function chipset(host,arr,get,set){
    arr.forEach((o,i)=>{
      const b=document.createElement("button");
      b.className="chip"; b.textContent=o.n; b.setAttribute("aria-pressed",i===get());
      b.onclick=()=>{set(i);host.querySelectorAll(".chip").forEach((x,j)=>x.setAttribute("aria-pressed",j===i));render();};
      host.appendChild(b);
    });
  }
  chipset($("#k-tpl"),TPL,()=>tpl,i=>tpl=i);
  chipset($("#k-fnt"),FONTS,()=>fnt,i=>fnt=i);
  ["#k-l1","#k-l2","#k-l3"].forEach(s=>$(s).addEventListener("input",render));
  $("#k-plat").addEventListener("change",render);
  $("#k-copy").onclick=()=>copy(build(),"整段排版","排版產生器");
  render();

  /* ---------- 組裝 ---------- */
  const body=$("#k-body"), nav=$("#k-nav");
  const secs=[{id:"sec-gen",t:"排版產生器"}];
  const mk=(id,en,t,note)=>{
    const s=document.createElement("section"); s.id=id;
    s.innerHTML=`<div class="sec-en">${en}</div><h2>${t}</h2><p class="sec-note">${note}</p>`;
    body.appendChild(s); secs.push({id,t}); return s;
  };

  /* 兔兔合成器 */
  const mixSec=mk("sec-mix","BIG KAOMOJI","大型顏文字產生器・兔兔拿東西",
    "大型顏文字就是這種要用好幾行才畫得完的顏文字。先選手上要拿什麼，下面十八隻兔兔會自己換好，點一下直接複製，不用再按第二次。");
  const emoWrap=document.createElement("div");
  emoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">手上的東西</span><div class="emo-grid" id="k-emo"></div>`;
  mixSec.appendChild(emoWrap);
  const poseWrap=document.createElement("div");
  poseWrap.className="pose-grid"; poseWrap.id="k-pose";
  mixSec.appendChild(poseWrap);

  function drawMix(){
    $("#k-emo").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===emo));
    $("#k-pose").querySelectorAll(".pose").forEach((b,i)=>{
      b.querySelector("pre").textContent=POSES[i].f(EMOS[emo]);
    });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="emo"; b.textContent=e; b.title="換成 "+e;
    b.onclick=()=>{emo=i;drawMix();};
    $("#k-emo").appendChild(b);
  });
  POSES.forEach((p,i)=>{
    const b=document.createElement("button");
    b.className="pose"; b.title="點一下複製";
    b.innerHTML=`<pre></pre><span class="nm"></span>`;
    b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(POSES[i].f(EMOS[emo]),p.n,"大型顏文字-兔兔拿東西");
    poseWrap.appendChild(b);
  });
  drawMix();

  /* 兔兔圖鑑：不拿東西、單純可愛的兔子 */
  const BUNNIES=[
    " ꒰\\_/꒱\n ꒰•ᵕ•꒱"," ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱"," ꒰\\_/꒱\n ꒰•﹏•꒱"," /꒱/꒱\n｡･×･꒱ ♡",
    " /꒱/꒱\n꒰-`д´-꒱"," /) /)\n(-`д´-)"," /) /) ♡\n*( ･×･)"," /) /)\n(>д<)",
    " /) /)\n(ฅ• . •ฅ)"," (\\_(\\\n(=･ω･)"," (\\＿(\\*゜\n (ÒㅅÓ)"," /) ＿ /)\n(ฅ・×･)ฅ",
    " (\\♚/)\n (ฅ×ฅ)"," (\\ ♚ /)\n(◍ ′⅄‵ ◍)"," (\\_(\\\n(; ›ω‹)"," (\\_(\\\n (•- •)",
    " /)/)\n( . .)"," /)/) (\\(\\\n( . .)(. . )"," (\\(\\\n( -.-)"," (\\_/)\n( •_•)",
    " {\\__/}\n ( • ᴗ•)"," (\\__ /)\n(⁎˃ᴗ˂⁎)◞♡"," (\\_/) (\\_/)\n( •×•)♡(•×• )"," ꒰\\_/꒱\n꒰ ˶• ᴗ •˶ ꒱"
  ];
  const bunSec=mk("sec-bunny","BUNNY","大型兔兔顏文字圖鑑",
    "不拿東西、單純可愛的兔子。兩行的大型顏文字，用括號和斜線畫出來，貼在句子後面或當作段落開頭都很好看。點一下直接複製。");
  const bunGrid=document.createElement("div");
  bunGrid.className="pose-grid";
  BUNNIES.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="pose"; btn.title="點一下複製";
    btn.style.minHeight="96px";
    btn.innerHTML=`<pre></pre>`;
    btn.querySelector("pre").textContent=b;
    btn.onclick=()=>copy(b,b.replace(/\s+/g," ").trim(),"大型顏文字-兔兔圖鑑");
    bunGrid.appendChild(btn);
  });
  bunSec.appendChild(bunGrid);
  /* 貓咪拿東西（2026-11-18）：跟兔兔一樣先選手上的東西 */
  const CATS=[{n:"經典貓",f:e=>` /\\_/\\\n( o.o )\n > ${e} <`},{n:"窩成一團",f:e=>` ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ ${e}`},{n:"遞給你",f:e=>` ∧,,,∧\n(  • · •  )\n/    づ${e}`},{n:"抱抱",f:e=>` ∧＿∧\n(=･ω･=)\n(っ${e}c)`},{n:"害羞貓",f:e=>` /\\_/\\\n( ˶•ᴗ•˶)\n/> ${e} <\\`},{n:"想睡覺",f:e=>` /\\_/\\\n( -.- ) zZ\n > ${e} <`},{n:"兩隻一起",f:e=>` /\\_/\\   /\\_/\\\n( o.o )${e}( o.o )`}];
  let catEmo=0;
  const catSec=mk("sec-cat","BIG CAT","大型貓咪顏文字・貓咪拿東西","先選貓咪手上要拿什麼，下面七種姿勢的貓咪會一起換好，點一下直接複製。");
  const catEmoWrap=document.createElement("div");
  catEmoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">手上的東西</span><div class="emo-grid" id="k-cemo"></div>`;
  catSec.appendChild(catEmoWrap);
  const catGrid=document.createElement("div"); catGrid.className="pose-grid"; catSec.appendChild(catGrid);
  function drawCat(){
    document.querySelectorAll("#k-cemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===catEmo));
    catGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=CATS[i].f(EMOS[catEmo]); });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="換成 "+e;
    b.onclick=()=>{catEmo=i;drawCat();}; document.getElementById("k-cemo").appendChild(b);
  });
  CATS.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="點一下複製";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(CATS[i].f(EMOS[catEmo]),p.n,"大型顏文字-貓咪拿東西"); catGrid.appendChild(b);
  });
  drawCat();

  /* 點點貓咪、聖誕樹、星星與蝴蝶結（圖案資料在檔案最上面的 BIG） */
  bigGrid(catSec,"zh","cat","點點貓咪圖案","點一下複製",(t,n)=>copy(t,n,"大型顏文字-點點貓咪"));
  const treeSec=mk("sec-xmas","CHRISTMAS TREE","聖誕樹顏文字・聖誕符號","點點聖誕樹適合貼在限動照片上，吊飾樹和星星樹適合傳 LINE 或發 Threads。點一下直接複製。想讓兔兔、貓咪拿聖誕樹，在牠們「手上的東西」選 🎄 就可以。");
  bigGrid(treeSec,"zh","xmas","","點一下複製",(t,n)=>copy(t,n,"大型顏文字-聖誕樹"));
  const bigSec=mk("sec-big","STARS & BOWS","大型星星・蝴蝶結顏文字","用點點畫成的大圖案，有星星、流星、月亮和蝴蝶結。適合貼在 IG 限動照片上；聊天室比較窄的話，用迷你款比較不會跑版。點一下直接複製。");
  bigGrid(bigSec,"zh","star","星星","點一下複製",(t,n)=>copy(t,n,"大型顏文字-星星"));
  bigGrid(bigSec,"zh","bow","蝴蝶結","點一下複製",(t,n)=>copy(t,n,"大型顏文字-蝴蝶結"));
  sub(bigSec,"一行就好的蝴蝶結符號",["୨୧","⋈","꒰ ୨୧ ꒱","♡ ୨୧ ♡","‧₊˚ ୨୧ ˚₊‧","⋆｡˚ ୨୧ ˚｡⋆","ʚ🎀ɞ","·˚ 🎀 ˚·"],"蝴蝶結符號");

  /* dog 拿東西（2026-11-18） */
  const DOG=[{n:"經典狗",f:e=>`૮ ˶ᵔ ᵕ ᵔ˶ ა\n  /> ${e} >`},{n:"柴犬",f:e=>`▼・ᴥ・▼\n /> ${e} >`},{n:"垂耳狗",f:e=>`U・ᴥ・U\n /> ${e} <\\`},{n:"搖尾巴",f:e=>`૮ ･ﻌ･ ა\n( ${e} )～♪`},{n:"想睡覺",f:e=>`૮ ˘ ﻌ ˘ ა zZ\n  /> ${e} >`},{n:"兩隻一起",f:e=>`૮ ･ﻌ･ ა ${e} ૮ ･ﻌ･ ა`}];
  let dogEmo=0;
  const dogSec=mk("sec-dog","BIG DOG","大型狗狗顏文字・狗狗拿東西","先選狗狗手上要拿什麼，下面六種狗狗會一起換好，點一下直接複製。");
  const dogWrap=document.createElement("div");
  dogWrap.innerHTML=`<span class="lbl" style="margin-top:24px">手上的東西</span><div class="emo-grid" id="k-demo"></div>`;
  dogSec.appendChild(dogWrap);
  const dogGrid=document.createElement("div"); dogGrid.className="pose-grid"; dogSec.appendChild(dogGrid);
  const draw_dog=()=>{
    document.querySelectorAll("#k-demo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===dogEmo));
    dogGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=DOG[i].f(EMOS[dogEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="換成 "+e;
    b.onclick=()=>{dogEmo=i;draw_dog();}; document.getElementById("k-demo").appendChild(b);
  });
  DOG.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="點一下複製";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(DOG[i].f(EMOS[dogEmo]),p.n,"大型顏文字-狗狗拿東西"); dogGrid.appendChild(b);
  });
  draw_dog();

  { const lb=document.createElement("span"); lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent="單行狗狗顏文字"; dogSec.appendChild(lb);
    const g=grid(["U・ᴥ・U","૮ ・ﻌ・ა","໒・ﻌ・७","૮ – ﻌ–ა","૮ ˙ ﻌ˙ ა","▽・ᴥ・▽","૮ฅ・ﻌ・აฅ","｡:ﾟ૮ ˶ˆ ﻌ ˆ˶ ა ﾟ:｡","૮ ⚆ﻌ⚆ა"],false,"狗狗顏文字"); g.style.marginTop="10px"; dogSec.appendChild(g); }

  /* whale 拿東西（2026-11-18） */
  const WHALE=[{n:"經典鯨魚",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•`},{n:"噴水",f:e=>`ㅤㅤㅤㅤㅤㅤ${e}\nㅤ\nㅤ\n•_________________•`},{n:"含著東西",f:e=>`ㅤ\nㅤ\nㅤ\n•________${e}________•`},{n:"微笑",f:e=>`ㅤ\nㅤ\nㅤ\n•‿‿‿‿‿‿‿‿‿‿‿‿‿•`},{n:"害羞",f:e=>`ㅤ\nㅤ\nㅤ\n˶•_______________•˶`},{n:"小鯨魚",f:e=>`ㅤ\n•_______•`},{n:"追著游",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•  ≋ ${e}`}];
  let whaleEmo=0;
  const whaleSec=mk("sec-whale","BIG WHALE","鯨魚顏文字・對話框鯨魚","傳到聊天室，對話框就會變成鯨魚的大身體！上面的空白是看不見的字元，貼上也不會被吃掉。先選要搭配的東西，點一下直接複製。");
  const whaleWrap=document.createElement("div");
  whaleWrap.innerHTML=`<span class="lbl" style="margin-top:24px">手上的東西</span><div class="emo-grid" id="k-wemo"></div>`;
  whaleSec.appendChild(whaleWrap);
  const whaleGrid=document.createElement("div"); whaleGrid.className="pose-grid"; whaleSec.appendChild(whaleGrid);
  const draw_whale=()=>{
    document.querySelectorAll("#k-wemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===whaleEmo));
    whaleGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=WHALE[i].f(EMOS[whaleEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="換成 "+e;
    b.onclick=()=>{whaleEmo=i;draw_whale();}; document.getElementById("k-wemo").appendChild(b);
  });
  WHALE.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="點一下複製";
    b.innerHTML=`<pre class="wh"></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(WHALE[i].f(EMOS[whaleEmo]),p.n,"大型顏文字-鯨魚拿東西"); whaleGrid.appendChild(b);
  });
  draw_whale();


  /* 表情組合器：眼睛 × 嘴巴 */
  const EYES=[
    ["ˊ","ˋ"],["ˇ","ˇ"],["⏑","⏑"],["´","｀"],
    ["◞","◟"],["◜","◝"],["◝","◜"],["¬","¬"],
    [".ܸ",".ܸ"],["◡","◡"],["_","_"],[".","."],
    ["•","•"],["•̀","•́"],["•́","•̀"],["߹","߹"],
    ["›","‹"],["^","^"],["⊳","⊲"],["՞","՞"],
    ["ಥ","ಥ"],["ᵒ̴̶̷̥́","ᵒ̴̶̷̣̥̀"],["⋆","⋆"],["ಠ","ಠ"],
    ["≧","≦"],["ꈍ","ꈍ"],["˃̶̤́","˂̶̤̀"],["ᴗ͈","ᴗ͈"],
    ["≻","≺"],["➤","◄"],["˃","˂"],["˃̵","˂̵"],
    ["=˃","˂="],["ˋ◔","◔ˊ"],["◕","◕"],["ㅇ","ㅇ"]
  ];
  const MOUTHS=["ᵕ","⤙","ᴖ","Ⱉ","△","࿁","ꕀ","‸",
                "༝","‿","⌓","⩊","⌑","｡","ㅁ","⇀",
                "ㅅ","֊","᎔","ᗜ","Д","³","ᯅ","ˬ",
                "▬","∩","ʌ","ᴥ","ω","ᗢ","▭","ᨓ"];
  let eye=12;
  const face=(i,m)=>"("+EYES[i][0]+m+EYES[i][1]+")";

  const faceSec=mk("sec-face","MIX A FACE","表情組合器",
    "單行的顏文字產生器。上面選一組眼睛，下面所有嘴巴會自動配好，點臉直接複製。三十六組眼睛乘以三十二張嘴，可以組出一千一百多種表情。想要多行的大型顏文字，往下看兔兔那兩區。");
  const fWrap=document.createElement("div");
  fWrap.innerHTML=`<span class="lbl" style="margin-top:24px">眼睛</span><div class="eye-grid" id="k-eye"></div>
                   <span class="lbl" style="margin-top:26px">配上嘴巴　點一下複製</span><div class="grid" id="k-face"></div>`;
  faceSec.appendChild(fWrap);

  function drawFace(){
    $("#k-eye").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===eye));
    $("#k-face").querySelectorAll("button").forEach((b,i)=>{
      const t=face(eye,MOUTHS[i]);
      b.textContent=t; b.onclick=()=>copy(t,t,"表情組合器");
    });
  }
  EYES.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="eye"; b.textContent=e[0]+"　"+e[1]; b.title="用這組眼睛";
    b.onclick=()=>{eye=i;drawFace();};
    $("#k-eye").appendChild(b);
  });
  MOUTHS.forEach(()=>{
    const b=document.createElement("button");
    b.className="cell"; b.title="點一下複製";
    $("#k-face").appendChild(b);
  });
  drawFace();

  /* 隱形空白
     U+3164 韓文填充、U+2800 點字空方都不被判定為空白字元，
     所以能通過 Instagram 的空白修剪。全形空白 U+3000 會被吃掉。 */
  const FILL="\u3164", BR="\u2800";
  const BLANKS=[
    {l:"一格空白", v:FILL,                          d:"當作看不見的字"},
    {l:"縮排",     v:FILL.repeat(4),                d:"句子開頭空四格"},
    {l:"換一行",   v:"\n"+FILL,                     d:"最常用"},
    {l:"隔一段",   v:"\n"+FILL+"\n"+FILL,           d:"段落之間"},
    {l:"隔很開",   v:"\n"+FILL+"\n"+FILL+"\n"+FILL, d:"藏結尾標籤用"},
    {l:"點字空方", v:BR,                            d:"備用款，某些 App 較穩"},
    {l:"點字換行", v:"\n"+BR,                       d:"填充字元失效時改用"},
    {l:"零寬空格", v:"\u200B",                      d:"完全不佔寬度，斷網址用"}
  ];
  const blankSec=mk("sec-blank","INVISIBLE","看不見的空白格",
    "Instagram、Facebook、Threads 都會把貼文開頭和連續的空行自動刪掉，直接按 Enter 排的段落貼上去就會擠成一團。解法是插入一個「看起來是空白、但系統不認為是空白」的字元。三個平台都適用，Dcard 和 LINE 通常不需要，但想把排版做得更精準時一樣能用。");
  const bg2=document.createElement("div");
  bg2.className="grid wide";
  BLANKS.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="cell blank-cell";
    btn.innerHTML=`<span class="bl-l"></span><span class="bl-d"></span>`;
    btn.querySelector(".bl-l").textContent=b.l;
    btn.querySelector(".bl-d").textContent=b.d;
    btn.title="點一下複製（複製到的是看不見的字元）";
    btn.onclick=()=>copy(b.v,b.l,"隱形空白");
    bg2.appendChild(btn);
  });
  blankSec.appendChild(bg2);
  const guide=document.createElement("div");
  guide.className="guide";
  guide.innerHTML=`<div class="g-title">怎麼用</div>
    <ol><li>先在上面點一下「換一行」，複製起來。</li>
    <li>回到 Instagram、Facebook 或 Threads 的輸入框，在想要分行的位置貼上。</li>
    <li>想空更大就貼兩次，或直接用「隔一段」。</li>
    <li>整篇排完再送出。已發布的貼文改成編輯模式一樣可以貼。</li></ol>
    <div class="g-title">要注意的事</div>
    <ul><li>這些字元一樣佔字數。個人簡介只有 150 字元，三個「隔一段」就吃掉將近 20 個。</li>
    <li>讀螢幕軟體可能會唸成奇怪的東西或整段跳過，大量使用會影響無障礙。</li>
    <li>貼上後還是被吃掉的話，換成「點字換行」試試，兩種字元在不同 App 表現不一樣。</li>
    <li>X 和 Dcard 對換行比較寬容，通常直接按 Enter 就可以。</li></ul>`;
  blankSec.appendChild(guide);

  /* 符號與顏文字 */
  function grid(items,wide,section){
    const g=document.createElement("div");
    g.className="grid"+(wide?" wide":"");
    items.forEach(it=>{
      const b=document.createElement("button");
      b.className="cell"+(it.includes("\n")?" art":"");
      b.textContent=it; b.title="點一下複製";
      b.onclick=()=>copy(it,it.replace(/\s+/g," ").trim(),section);
      g.appendChild(b);
    });
    return g;
  }
  function sub(s,label,items,section){
    const lb=document.createElement("span");
    lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent=label;
    s.appendChild(lb);
    const g=grid(items,true,section); g.style.marginTop="10px";
    s.appendChild(g);
  }
  let fontDone=false;
  function addFont(){
    if(fontDone) return; fontDone=true;
    const fs=mk("sec-font","FONT",FONT_T,FONT_N);
    const f=document.createElement("div");
    f.innerHTML=`<div class="field" style="margin-top:24px;max-width:340px"><input type="text" id="k-fin" value="hiyori" maxlength="30" placeholder="輸入英文或數字"></div><div id="k-fout"></div>`;
    fs.appendChild(f);
  }
  let moodSec=null;
  DATA.forEach(d=>{
    if(FONT_AT && d.id===FONT_AT) addFont();

    /* 情境顏文字：十三類收進同一區，點開才展開，手機不用滑那麼長 */
    if(MOODS.includes(d.id)){
      if(!moodSec) moodSec=mk("sec-mood","MOODS","情境顏文字","已讀不回、想道歉、累了、想哭⋯⋯十三種情境，點開就能複製。");
      const det=document.createElement("details"); det.className="mood";
      const sm=document.createElement("summary");
      sm.innerHTML=`<span class="m-t"></span><span class="m-s"></span><span class="m-p"></span>`;
      sm.querySelector(".m-t").textContent=d.t;
      sm.querySelector(".m-s").textContent=d.s;
      sm.querySelector(".m-p").textContent=d.items.slice(0,2).join("　");
      det.appendChild(sm);
      const g=grid(d.items,false,d.t); g.style.marginTop="14px";
      det.appendChild(g);
      moodSec.appendChild(det);
      return;
    }

    const s=mk("sec-"+d.id,d.en,d.t,d.s);
    s.appendChild(grid(d.items,d.wide,d.t));
    if(d.risky) sub(s,"風格款　iPhone 多半正常，部分 Android 可能顯示成方框，貼之前先預覽",d.risky,d.t+"-風格款");
    (d.more||[]).forEach(m=>sub(s,m.lbl,m.items,d.t+"-"+m.tag));
    if(d.link){
      const a=document.createElement("a");
      a.className="xlink"; a.href=d.link.href; a.textContent=d.link.text+"　→";
      s.appendChild(a);
    }
  });
  addFont();

  function renderFonts(){
    const v=$("#k-fin").value||"hiyori";
    const out=$("#k-fout"); out.innerHTML="";
    const row=(name,txt)=>{
      const r=document.createElement("button");
      r.className="font-row";
      r.innerHTML=`<b>${name}</b><span></span><em>COPY</em>`;
      r.querySelector("span").textContent=txt;
      r.onclick=()=>copy(txt,name,"特殊英文字型");
      out.appendChild(r);
    };
    FONTS.slice(1).forEach(f=>row(f.n,conv(v,f)));
    [["刪除線","\u0336"],["底線","\u0332"]].forEach(([n,c])=>row(n,[...v].map(ch=>ch+c).join("")));
  }
  $("#k-fin").addEventListener("input",renderFonts);
  renderFonts();

  /* 版面順序：八成以上的搜尋是衝著大型顏文字來的，所以兔兔放最前面；
     排版產生器只有少數人用，移到表情組合器之後。 */
  const genSec=document.getElementById("sec-gen"), afterSec=document.getElementById("sec-face"), blankSec2=document.getElementById("sec-blank");
  if(genSec&&afterSec){ afterSec.after(genSec); genSec.style.paddingTop=""; if(blankSec2) genSec.after(blankSec2); }
  
  /* 先選喜歡的動物（2026-11-18）：選到的動物排最前面，其他依序往後；記在這台裝置，網址 ?a=cat 也可以指定 */
  const GROUPS={bunny:["sec-mix","sec-bunny"],cat:["sec-cat","sec-animal"],dog:["sec-dog"],whale:["sec-whale"]};
  const ORDER=["bunny","cat","dog","whale"];
  const pick=document.createElement("div"); pick.className="pick"; pick.id="km-pick";
  pick.innerHTML=`<p class="pick-q">你喜歡哪一種動物？</p><p class="pick-s">選一個，牠的顏文字會排在最前面，下次打開也會記得。</p><div class="pick-row" role="group" aria-label="你喜歡哪一種動物？"><button type="button" data-a="bunny"><b>🐰</b><span>兔兔</span></button><button type="button" data-a="cat"><b>🐱</b><span>貓咪</span></button><button type="button" data-a="dog"><b>🐶</b><span>狗狗</span></button><button type="button" data-a="whale"><b>🐳</b><span>鯨魚</span></button></div>`;
  body.before(pick);
  function buildNav(){
    nav.innerHTML="";
    secs.forEach(s=>{
      const b=document.createElement("button");
      b.textContent=s.t;
      b.onclick=()=>document.getElementById(s.id).scrollIntoView({behavior:"smooth",block:"start"});
      nav.appendChild(b);
    });
  }
  function sortSecs(){ secs.sort((x,y)=>document.getElementById(x.id).compareDocumentPosition(document.getElementById(y.id))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1); }
  function setAnimal(a,user){
    if(!GROUPS[a]) a="bunny";
    const seq=[a].concat(ORDER.filter(x=>x!==a)).flatMap(x=>GROUPS[x]).map(id=>document.getElementById(id)).filter(Boolean);
    for(let i=seq.length-1;i>=0;i--) body.prepend(seq[i]);
    placeBig(seq,bigSec,treeSec);
    pick.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===a));
    sortSecs(); buildNav();
    if(user){
      try{localStorage.setItem("km-animal",a);}catch(e){}
      try{ if(window.gtag) gtag("event","kao_animal",{option:a}); }catch(e){}
      document.getElementById(GROUPS[a][0]).scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
  pick.querySelectorAll("button").forEach(b=>b.onclick=()=>setAnimal(b.dataset.a,true));
  let first="bunny";
  try{ first=new URLSearchParams(location.search).get("a")||localStorage.getItem("km-animal")||"bunny"; }catch(e){}
  setAnimal(first,false);

  /* 導覽：buildNav() 在上面的動物選擇裡 */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const i=secs.findIndex(s=>s.id===e.target.id);
        nav.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",j===i));
      }
    });
  },{rootMargin:"-15% 0px -75% 0px"});
  secs.forEach(s=>io.observe(document.getElementById(s.id)));
},
en:function(){
  const $=s=>document.querySelector(s);

  
  /* ---------- 頁面設定 ---------- */
  const PAGE="EN";            // 子頁代號，GA 的區塊名稱會加上這個前綴；主頁留空以延續既有數據
  const FONT_AT="read";     // 特殊字型區塊插在哪個分類之前；空字串＝放在最後
  const FONT_T="Fancy fonts for your Instagram name";
  const FONT_N="These are Unicode maths alphanumerics, which only cover A to Z and 0 to 9, so Japanese, Chinese, Korean and accented letters pass through unchanged. They work in your Instagram name field, not your username, and search may not match them.";
  const MOODS=["read","ask","sorry","tired","happy","thanks","angry","shy","cry","speechless","sleep","eat","go","laugh","fight"];

  /* ---------- 字型對照表（每組須為 62 字：26+26+10） ---------- */
  const U="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const UA=[...U];
  const FONTS=[
    {n:"Plain",  m:null},
    {n:"Script",  m:"𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃0123456789"},
    {n:"Italic",  m:"𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧0123456789"},
    {n:"Bold",  m:"𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"},
    {n:"Outline",  m:"𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"},
    {n:"Gothic",  m:"𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟0123456789"},
    {n:"Small caps",m:"ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ0123456789"},
    {n:"Circled",  m:"ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨"},
    {n:"Squared",  m:"🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉0123456789"},
    {n:"Wide",  m:"ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ０１２３４５６７８９"},
    {n:"Tiny",  m:"ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹"}
  ];
  const conv=(t,f)=>{if(!f.m)return t;const M=[...f.m];return [...t].map(c=>{const i=UA.indexOf(c);return i<0?c:M[i];}).join("");};

  /* ---------- 版型 ---------- */
  const TPL=[
    {n:"Ribbon", f:(a,b,c)=>`୨୧ ${a} ୨୧\n${b}\n${c}`},
    {n:"Stardust", f:(a,b,c)=>`‧₊˚ ${a} ˚₊‧\n✧ ${b}\n${c} ⋆`},
    {n:"Divider", f:(a,b,c)=>`${a}\n୨୧┈┈┈┈┈୨୧\n${b}\n${c}`},
    {n:"Hearts", f:(a,b,c)=>`♡ ${a}\n⸝⸝ ${b} ⸝⸝\n${c} ♡`},
    {n:"Minimal", f:(a,b,c)=>`${a}\n· ${b} ·\n${c}`},
    {n:"Botanical", f:(a,b,c)=>`ꕥ ${a} ꕥ\n${b}\n✿ ${c}`},
    {n:"Cafe", f:(a,b,c)=>`${a}\n☕ ${b}\n୨୧⌒⌒⌒⌒୨୧\n${c}`},
    {n:"Dangle", f:(a,b,c)=>`${a}\n　⌇\n${b}\n　⌇\n${c}`},
    {n:"Music", f:(a,b,c)=>`♪ ${a}\n${b}\n${c} ♫`}
  ];
  let tpl=0, fnt=1;

  /* ---------- 兔兔圖 ----------
     台日韓網路社群流傳的兔子顏文字，{E} 為手上物品的插入點       */
  const POSES=[
    {n:"Classic",   f:e=>` (\\_/)\n( •_•)\n/> ${e} >`},
    {n:"Long ears", f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} <\\`},
    {n:"Here, take it", f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} >`},
    {n:"Starry eyes", f:e=>`  {\\__/}\n (⌯¤̴̶̷̀ω¤̴̶̷́)\nc />　　> ${e}`},
    {n:"Little angel", f:e=>`  {\\_/}\n  (*ˊᵕˋ)\n*ଘ/ ੭${e}੭*✩‧₊˚`},
    {n:"Kiss", f:e=>` (\\_(\\\n (๑´³\`) ෆ\n /> ${e} >`},
    {n:"So happy", f:e=>` (\\__ /)\n (⁎˃ᴗ˂⁎)◞♡\n />  ${e} <\\`},
    {n:"Wanna play", f:e=>` {\\___/}\n (๑❛ᴗ❛๑)\nc / >${e}>`},
    {n:"Panic", f:e=>`  {\\__/}\n꜆꜄꜆( ´O\`)꜆꜄꜆\n  < ${e} <\\ ɔ`},
    {n:"Startled", f:e=>` {\\__/}\nΣ(ʘ△ʘ)|||\n  <${e}<\\ ɔ`},
    {n:"Shocked", f:e=>` (\\___/)\n (◔ д◔)\nc /> ${e} >`},
    {n:"Grumpy", f:e=>` /) /)\n(-\`д´-)\n /> ${e} >`},
    {n:"Paws", f:e=>`  /) /)\n(ฅ• . •ฅ)\n /> ${e} >`},
    {n:"Shy", f:e=>` (\\_(\\\n (; ›ω‹)\n /> ${e} >`},
    {n:"Crowned", f:e=>` (\\ ♚ /)\n (ฅ×ฅ)\n /> ${e} >`},
    {n:"Round face", f:e=>` ꒰\\_/꒱\n ꒰•ᵕ•꒱\n /> ${e} >`},
    {n:"Squinting", f:e=>` ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱\n /> ${e} >`},
    {n:"Together", f:e=>` (\\_/) (\\_/)\n( •×•)${e}(•×• )`}
  ];
  const EMOS=[
    "♥️","🎁","💌","✨","🌙","⭐","🔥","☂️","🎀","🫧",
    "☕","🍵","🧋","🍷","🍺","🍕","🥂","🍾","🥤","🍹",
    "🍰","🎂","🍪","🍩","🍫","🧁","🍓","🍎","🍌","🥐",
    "🍞","🍟","🌭","🌮","🥑","📚","🎮","💻","🎄","🎃",
    "✏️","🖊️","🧶","🧵","🪡","✈️","🧳","📷","🎧","🌸"
  ];
  let emo=0;

  /* ---------- 符號資料 ---------- */
  const DATA=[
    {id:"border", en:"DIVIDERS", t:"Text dividers & borders", s:"Frame a line or split up a caption. A full divider takes about 13 characters, so check your bio limit first.", wide:1, items:[
      "୨୧┈┈┈┈┈┈┈┈┈୨୧","୨୧⌒⌒⌒⌒⌒⌒⌒⌒୨୧","ꔫ･–･ꔫ･–･ꔫ･–･ꔫ","･･⋈･-･･–･⋈･-･･–･⋈･･",
      "∴∵∴ ୨୧ ∴∵∴ ୨୧ ∴∵∴","꙳✧˖°⌖꙳✧˖°⌖꙳✧˖°⌖꙳","╭┈┈┈┈┈┈┈┈┈╮","╰┈┈┈┈┈┈┈┈┈╯",
      "✿ ⋆ ✿ ⋆ ✿ ⋆ ✿","♡ ⋆｡˚ ♡ ⋆｡˚ ♡","‧₊˚ ✧ ˚₊‧ ✧ ‧₊˚","─── ⋆⋅☆⋅⋆ ───",
      "꒰ ꒱ ꒰ ꒱ ꒰ ꒱","˚ · . ˚ · . ˚ · .","▸▸▸▸▸▸▸▸▸","━━━━━━━━━",
      "⋆ ˚｡⋆୨୧˚ ⋆ ˚｡⋆","·˚ ༘ ⋆｡˚ ⋆｡˚ ༘ ·","♪♫*•♪♪♫*•♪♫*•♪","˚₊‧ ✩ ‧₊˚ ✩ ‧₊˚"
    ]},
    {id:"story", en:"STORY", t:"Instagram story decorations", s:"Scatter above or below story text, in a photo corner, or at the top of a caption. Paste the whole string.", wide:1, items:[
      "✩ ♬ ₊.🎧⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","✩ ♬ ₊.⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","₊·.°.⋆🫧•˚₊‧⋆.","⋆｡☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆",
      "⋆.˚✮🎧✮˚.⋆","₊·.°.⋆✮⋆.°.‧₊","๋࣭ ⭑⚝๋࣭ ⭑⚝","⫘⫘⫘⫘⫘⫘"
    ], risky:[
      "⋆.𐙚 ̊. ⋆˚𝜗𝜚˚⋆ 𝜗ৎ ^ྀི","୨ৎ ⋆𐙚 ̊. ⋆⑅°₊ ⋆౨ৎ°⟡˖ ࣪",".˚₊⊹♡ ♫ ⋅˚₊‧ 𐙚 ‧₊˚ ⋅","⋅°₊ • ୨୧ ‧₊° ⋅  𓆝 𓆟 𓆞 𓆝 𓆟",
      "𓆉𓆝 𓆟 𓆞 𓆝 𓆟𓇼","⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖","🫧𓇼𓏲*ੈ✩·🐚ᝰ.ᐟ","✮ ⋆ ˚｡𖦹 ⋆｡°✩",
      "ִׄ˚ • 𖥔 ࣪˖ ⭑ ₊ ⭒ *ೃ༄"
    ]},
    {id:"heart", en:"HEARTS", t:"Heart kaomoji", s:"Heart eyes, hugs, kisses and little blushes. For the group chat, a crush, or a thank-you that means it.", items:[
      "(♡ω♡)","(´,,•ω•,,)♡","(づ ◕‿◕ )づ♡","( ˘ ³˘)♡","(っ´ω`c)♡","(｡♥‿♥｡)","♡(>ᴗ•)","(人*´∀｀)｡*ﾟ♡","꒰ᐢ. .ᐢ꒱ ♡","(ෆ˙ᵕ˙ෆ)♡","(◍•ᴗ•◍)♡","♡( ◡‿◡ )"
    ]},
    {id:"star", en:"STARS", t:"Star symbols & sparkles", s:"One or two characters at the end of a line does most of the work.", items:[
      "★","☆","✦","✧","⋆","✩","✪","✫",
      "✬","✭","✮","✯","✰","⍟","࿐","˚₊·",
      "⁺˖","⊹","✵","✶","✷","✸","❋","✺",
      "｡･:*:･ﾟ★","˚ ✦","⋆｡°✩","· ˚ ✧","༄˖°","꙳","☄","⭑"
    ]},
    {id:"deco", en:"ORNAMENTS", t:"Heart & flower symbols", ga:"Heart symbols & flowers", s:"One character, whole different mood. Great when your bio is almost full.", items:[
      "♡","♥","❤︎","ღ","꒰ ♡ ꒱","⸝⸝ ♡ ⸝⸝","♡̶","♡⃛",
      "ෆ","❥","♡*｡","˗ˏˋ ♡ ˎˊ˗","✿","❀","ꕥ","❁",
      "✾","♧","☘","༄","☾","☁︎","៚","⌇",
      "ᐝ","ᰔ","𖤣","⑅","◞♡","♡‧₊˚","⋆⑅˚₊","꒰♡꒱"
    ]},
    {id:"bracket", en:"BRACKETS", t:"Brackets & frames", s:"Wrap a heading or a category name.", items:[
      "꒰ ꒱","「 」","『 』","【 】","〔 〕","〖 〗","《 》","〈 〉",
      "≡ ≡","༺ ༻","꧁ ꧂","⟢ ⟣","⌜ ⌝","⌞ ⌟","▛ ▟","┌ ┐"
    ]},
    {id:"music", en:"MUSIC", t:"Music note symbols", s:"For playlists, lyrics and now-playing posts. The first rows render everywhere. The last eight are the trendy ones. They borrow from rare Unicode blocks, so iPhones handle them but some Android devices will show boxes. Check before you post.", items:[
      "♪","♫","♬","♩","♭","♮","♯","🎵",
      "🎶","🎼","🎧","🎤","🎸","🎹","🥁","🎺",
      "♪♫","♫♪","♪⋆","✧♬","˚♪ ₊","♫*•","♪~","･ﾟ♪",
      "୨♪୧","⌒♪⌒","♪♪♪","˖♬°","♩‧₊˚","₊˚♪","♬⋆｡˚","˚♫₊·",
      "ᕷ˖°♪.¸","¸♬•*✩","¨*•.♫","⸝♬ ͟͟͞͞➳❥⁎",
      "♪ .⩇⩇:⩇⩇","ıllıılıılı ♫♪ ༘⋆","˖ ࣪⊹♫⸝⸝꙳","🎧𖥦 ♪ ༘",
      "♪ 𓂃 𓈒𓏸","♪⨾ 𓂃 ࣪⋆","၊၊||၊ ♪⊹","♪⨾ ᡣ𐭩"
    ]},
    {id:"number", en:"NUMBERS", t:"Circled numbers", s:"For lists, steps and rules: circled, filled, bracketed, Roman numerals and more.", items:[
      "①","②","③","④","⑤","⑥","⑦","⑧","⑨","⑩",
      "⓵","⓶","⓷","⓸","⓹","⓺","⓻","⓼","⓽","⓾",
      "❶","❷","❸","❹","❺","❻","❼","❽","❾","❿",
      "⑴","⑵","⑶","⑷","⑸","⑹","⑺","⑻","⑼","⑽",
      "⒈","⒉","⒊","⒋","⒌","⒍","⒎","⒏","⒐","⒑",
      "🄁","🄂","🄃","🄄","🄅","🄆","🄇","🄈","🄉","🄊",
      "Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ",
      "㊀","㊁","㊂","㊃","㊄","㊅","㊆","㊇","㊈","㊉"
    ]},
    {id:"dot", en:"DOTS & LINES", t:"Dots, lines & shapes", s:"For lists, timelines, opening hours.", items:[
      "·","•","◦","‧","⋅","∙","◌","○",
      "▪︎","▫︎","◆","◇","▸","▹","➤","→",
      "︙","⋮","│","┊","┆","╎","⌁","〰"
    ]},
    {id:"read", en:"AWKWARD", t:"Awkward kaomoji", ga:"Left on read", s:"Left on read, waiting, nervous sweat", items:[
      "(´・ω・｀)","(・_・;)","( ˘•ω•˘ )","(；´д｀)","(．．;)","(´-ω-｀)","( ˇωˇ )","(・∀・;)"
    ]},
    {id:"ask", en:"PLEASE", t:"Begging kaomoji", ga:"Asking a favour", s:"Please, pretty please, puppy eyes", items:[
      "(＞人＜;)","(っ˘ω˘ς )","(人◕‿◕)","(´･ω･｀)ﾉ","(つ✧ω✧)つ","(๑•̀ㅂ•́)ﾉ","(人´∀｀)","( ˘ ³˘)♡"
    ]},
    {id:"sorry", en:"SORRY", t:"Sorry kaomoji", ga:"Apologising", s:"My bad, bowing, feeling guilty", items:[
      "m(_ _)m","<(_ _)>","(*_ _)人","(⌒_⌒;)","(´；ω；｀)","(・_・;)ゞ","ｍ(￣ ￣)ｍ","(＿ ＿*)"
    ]},
    {id:"tired", en:"EXHAUSTED", t:"Tired kaomoji", ga:"Completely done", s:"Burned out, flat on the floor, over it", items:[
      "(´-ω-｀)","( ˘_˘ )","_(:3」∠)_","(=____=)","(＿ ＿)zzz","( ×ω× )","(￣ω￣;)","o(_ _)o"
    ]},
    {id:"happy", en:"JOY", t:"Happy & excited kaomoji", ga:"Too happy to sit still", s:"Good news, birthdays, TGIF", items:[
      "(≧▽≦)","٩(◕‿◕)۶","＼(^o^)／","(๑>ᴗ<๑)","ヽ(´▽｀)/","(*^▽^*)","♪(´▽｀)","o(≧∀≦)o"
    ]},
    {id:"thanks", en:"THANK YOU", t:"Thank you kaomoji", ga:"Meaning the thank you", s:"Grateful, touched, warm and fuzzy", items:[
      "(*´꒳｀*)","(ღ˘⌣˘ღ)","(´｡• ᵕ •｡｀)","(o´∀｀o)","♡( ◡‿◡ )","(*ᴗ͈ˬᴗ͈)","( ´ ▽ ` )ﾉ","(⁄ ⁄•⁄ω⁄•⁄ ⁄)"
    ]},
    {id:"angry", en:"ANNOYED", t:"Angry kaomoji & table flip", ga:"Angry but still cute", s:"Grumpy, sulking, (╯°□°）╯︵ ┻━┻", items:[
      "(｀^´)","(・`ω´・)","(¬､¬)","(＃`д´)","(｀ε´)","(╬ Ò﹏Ó)","ヽ(`Д´)ﾉ","(╯°□°）╯︵ ┻━┻"
    ]},
    {id:"shy", en:"BLUSH", t:"Blushing & shy kaomoji", ga:"A little flustered", s:"Flustered, crushing, caught off guard", items:[
      "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)","(*/ω＼*)","(〃▽〃)","(♡ω♡ )","(*ﾉ▽ﾉ)","(´,,•ω•,,)♡","(///▽///)","(⁄ ⁄◕⁄ω⁄◕⁄ ⁄)"
    ]},
    {id:"cry", en:"TEARS", t:"Sad & crying kaomoji", ga:"Need a small cry", s:"Teary, heartbroken, one of those days", items:[
      "(ಥ﹏ಥ)","(｡•́︿•̀｡)","(´；ω；｀)","(╥﹏╥)","(っ˘̩╭╮˘̩)っ","ﾟ(つд｀)ﾟ","(个_个)","(TдT)"
    ]},
    {id:"speechless", en:"SPEECHLESS", t:"Shrug & speechless kaomoji", ga:"No words", s:"Side-eye, deadpan, ¯\\_(ツ)_/¯", items:[
      "¯\\_(ツ)_/¯","(¬_¬)","( ˙-˙ )","(・_・)","( ಠ ʖ̯ ಠ)","(-_-;)","(￣▽￣)\"","(・∀・)"
    ]},
    {id:"sleep", en:"GOOD NIGHT", t:"Sleepy & good night kaomoji", ga:"Sleepy, morning, goodnight", s:"Dozing off, good morning, sweet dreams", items:[
      "(´-ω-｀)zZ","(∪｡∪)｡｡｡zzz","( ˘ω˘ )ｽﾔｧ","(=˘ω˘=)","(-, - )~zZ","☆.｡.:*(*´꒳｀*)","(u_u)","(o´ω｀o)ﾉ"
    ]},
    {id:"eat", en:"CAFE", t:"Eating & coffee kaomoji", ga:"Coffee & snacks", s:"Nom nom, coffee runs, snack time", items:[
      "(っ˘ڡ˘ς)","( ˘ ³˘)☕","（｀・ω・´）旦","( ￣▽￣)旦~~","٩(๑´3｀๑)۶","(*´ч｀*)","☕(๑´ڡ｀๑)","(๑´ㅂ｀๑)"
    ]},
    {id:"go", en:"CHEER UP", t:"You got this kaomoji", ga:"Cheering you on", s:"Good luck, flexing, you can do it", items:[
      "(๑•̀ㅂ•́)و✧","٩( 'ω' )و","(ง •̀_•́)ง","o(*￣▽￣*)ブ","(ﾉ>ω<)ﾉ","＼(๑❛ᴗ❛๑)⁄","(*•̀ᴗ•́*)و","ᕦ(ò_óˇ)ᕤ"
    ]},
    {id:"laugh", en:"LAUGHING", t:"Laughing kaomoji", s:"LOL, giggling, can't breathe", items:[
      "(≧∇≦)","(´∀｀)","( ´∀｀)σ","(*≧艸≦)","(^▽^)","(ﾉ∀`*)","ヾ(≧▽≦*)o","( ≧ᗜ≦)"
    ]},
    {id:"fight", en:"FIGHTING", t:"Fighting kaomoji", s:"Fists up, ready to throw hands", items:[
      "(ง'̀-'́)ง","(ง •̀ω•́)ง✧","O=('-'Q)","(҂◡_◡) ᕤ","Q(`⌒´Q)","ᕙ(⇀‸↼‶)ᕗ","(ノಠ益ಠ)ノ彡┻━┻","( •̀ᴗ•́ )و"
    ]},
    {id:"animal", en:"CREATURES", t:"Cats & other animals", s:"Cats, dogs, bears, birds, fish, penguins. Drawn from brackets and punctuation.", wide:1, items:[
      " /\\_/\\\n( o.o )\n > ^ <"," ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ"," ∧,,,∧\n( ̳• · • ̳)\n/    づ♡","(=^･ω･^=)","(=^･ｪ･^=)","ฅ(^•ω•^ฅ)","ฅ^•ﻌ•^ฅ","/ᐠ｡ꞈ｡ᐟ\\","≽^•⩊•^≼","(=①ω①=)","(=`ω´=)",
      "ʕ•ᴥ•ʔ","ʕ ᵔᴥᵔ ʔ","ʕ·ᴥ·ʔ","ʕ￫ᴥ￩ʔ","ʕ；•`ᴥ•´ʔ","ʕ•ᴥ•ʔﾉ♡","U^ェ^U","▽･ω･▽",
      "ᐡ ᐧ ﻌ ᐧ ᐡ","૮ ˶ᵔ ᵕ ᵔ˶ ა","(・θ・)","(･ө･)","ᕕ( ᐛ )ᕗ","(๑･ө･๑)","＜(￣︶￣)＞","(・_・)ゞ",
      ">°))))彡","ϵ( 'Θ' )϶","><(((*>","≧🐟≦","(°ㅅ°)","ˏ₍•ɞ•₎ˎ","(｡･ω･｡)","(＾• ω •＾)",
      "( ˘ ³˘)","(・ω・)ﾉ","ʕ￫ᴥ￩ʔ♡","(=ﾟωﾟ)ﾉ","(ↀᴥↀ)","(ΦωΦ)","(ф ω ф)","(=✧ω✧=)"
    ]}
  ];

  /* ---------- 複製 ---------- */
  /* 複製事件追蹤：對複製工具來說，「複製」才是真正的成功指標。
     沒有這行，GA 只看得到停留時間，分不出「找到了就走」和「找不到就走」。 */
  function track(item,section){
    if(PAGE) section=PAGE+"-"+section;
    try{
      if(window.gtag) gtag("event","copy_symbol",{symbol_item:item,symbol_section:section});
      if(window.dataLayer) window.dataLayer.push({event:"copy_symbol",symbol_item:item,symbol_section:section});
    }catch(e){}
  }

  let tid;
  function toast(msg){
    const t=$("#k-toast"); t.textContent=msg; t.classList.add("on");
    clearTimeout(tid); tid=setTimeout(()=>t.classList.remove("on"),1500);
  }
  function copy(txt,label,section){
    const done=()=>{window.dispatchEvent(new CustomEvent("km-copy",{detail:{txt:txt,label:label,section:section}}));
      toast(label?"Copied　"+label:"Copied");
      track(label||txt.slice(0,20), section||"Other");
    };
    if(navigator.clipboard&&window.isSecureContext){
      navigator.clipboard.writeText(txt).then(done).catch(fb);
    } else fb();
    function fb(){
      const ta=document.createElement("textarea");
      ta.value=txt; ta.style.cssText="position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try{document.execCommand("copy");done();}catch(e){toast("Copy failed. Select it manually");}
      ta.remove();
    }
  }

  /* ---------- 產生器 ---------- */
  const build=()=>TPL[tpl].f(conv($("#k-l1").value,FONTS[fnt]),$("#k-l2").value,$("#k-l3").value);
  function render(){
    const out=build();
    $("#k-pv").textContent=out;
    const n=Array.from(out).length;          // 避免補充平面字元被算成兩個
    const max=+$("#k-plat").value;
    $("#k-cnt").textContent=n;
    const m=$("#k-meter"), note=$("#k-note");
    if(!max){                                 // Dcard、LINE、FB 沒有短上限
      $("#k-max").textContent="chars";
      m.style.visibility="hidden";
      note.classList.remove("over");
      note.textContent="No tight limit here. Decorate freely. Line breaks still count as characters.";
      return;
    }
    m.style.visibility="visible";
    $("#k-max").textContent="/ "+max;
    m.querySelector("i").style.width=Math.min(100,n/max*100)+"%";
    m.classList.toggle("over",n>max);
    note.classList.toggle("over",n>max);
    note.textContent = n>max
      ? `${n-max} over. It will not save. Dropping one divider line gives back about 13.`
      : `${max-n} characters left. Line breaks count too.`;
  }
  function chipset(host,arr,get,set){
    arr.forEach((o,i)=>{
      const b=document.createElement("button");
      b.className="chip"; b.textContent=o.n; b.setAttribute("aria-pressed",i===get());
      b.onclick=()=>{set(i);host.querySelectorAll(".chip").forEach((x,j)=>x.setAttribute("aria-pressed",j===i));render();};
      host.appendChild(b);
    });
  }
  chipset($("#k-tpl"),TPL,()=>tpl,i=>tpl=i);
  chipset($("#k-fnt"),FONTS,()=>fnt,i=>fnt=i);
  ["#k-l1","#k-l2","#k-l3"].forEach(s=>$(s).addEventListener("input",render));
  $("#k-plat").addEventListener("change",render);
  $("#k-copy").onclick=()=>copy(build(),"Whole block","Bio layout");
  render();

  /* ---------- 組裝 ---------- */
  const body=$("#k-body"), nav=$("#k-nav");
  const secs=[{id:"sec-gen",t:"Instagram bio layout & character counter"}];
  const mk=(id,en,t,note)=>{
    const s=document.createElement("section"); s.id=id;
    s.innerHTML=`<div class="sec-en">${en}</div><h2>${t}</h2><p class="sec-note">${note}</p>`;
    body.appendChild(s); secs.push({id,t}); return s;
  };

  /* 兔兔合成器 */
  const mixSec=mk("sec-mix","BUNNY TEXT ART","Bunny copy and paste",
    "The little text bunny holding a heart, a coffee or a gift. Pick an item and all 18 bunnies grab it. Tap your favorite to copy.");
  const emoWrap=document.createElement("div");
  emoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">What it holds</span><div class="emo-grid" id="k-emo"></div>`;
  mixSec.appendChild(emoWrap);
  const poseWrap=document.createElement("div");
  poseWrap.className="pose-grid"; poseWrap.id="k-pose";
  mixSec.appendChild(poseWrap);

  function drawMix(){
    $("#k-emo").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===emo));
    $("#k-pose").querySelectorAll(".pose").forEach((b,i)=>{
      b.querySelector("pre").textContent=POSES[i].f(EMOS[emo]);
    });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="emo"; b.textContent=e; b.title="Hold a "+e;
    b.onclick=()=>{emo=i;drawMix();};
    $("#k-emo").appendChild(b);
  });
  POSES.forEach((p,i)=>{
    const b=document.createElement("button");
    b.className="pose"; b.title="Tap to copy";
    b.innerHTML=`<pre></pre><span class="nm"></span>`;
    b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(POSES[i].f(EMOS[emo]),p.n,"Bunny text art");
    poseWrap.appendChild(b);
  });
  drawMix();

  /* 兔兔圖鑑：不拿東西、單純可愛的兔子 */
  const BUNNIES=[
    " ꒰\\_/꒱\n ꒰•ᵕ•꒱"," ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱"," ꒰\\_/꒱\n ꒰•﹏•꒱"," /꒱/꒱\n｡･×･꒱ ♡",
    " /꒱/꒱\n꒰-`д´-꒱"," /) /)\n(-`д´-)"," /) /) ♡\n*( ･×･)"," /) /)\n(>д<)",
    " /) /)\n(ฅ• . •ฅ)"," (\\_(\\\n(=･ω･)"," (\\＿(\\*゜\n (ÒㅅÓ)"," /) ＿ /)\n(ฅ・×･)ฅ",
    " (\\♚/)\n (ฅ×ฅ)"," (\\ ♚ /)\n(◍ ′⅄‵ ◍)"," (\\_(\\\n(; ›ω‹)"," (\\_(\\\n (•- •)",
    " /)/)\n( . .)"," /)/) (\\(\\\n( . .)(. . )"," (\\(\\\n( -.-)"," (\\_/)\n( •_•)",
    " {\\__/}\n ( • ᴗ•)"," (\\__ /)\n(⁎˃ᴗ˂⁎)◞♡"," (\\_/) (\\_/)\n( •×•)♡(•×• )"," ꒰\\_/꒱\n꒰ ˶• ᴗ •˶ ꒱"
  ];
  const bunSec=mk("sec-bunny","BUNNY","Plain bunny kaomoji",
    "Two-line bunnies with nothing in their paws. Drop one at the end of a caption or in your bio. Tap to copy.");
  const bunGrid=document.createElement("div");
  bunGrid.className="pose-grid";
  BUNNIES.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="pose"; btn.title="Tap to copy";
    btn.style.minHeight="96px";
    btn.innerHTML=`<pre></pre>`;
    btn.querySelector("pre").textContent=b;
    btn.onclick=()=>copy(b,b.replace(/\s+/g," ").trim(),"Plain bunnies");
    bunGrid.appendChild(btn);
  });
  bunSec.appendChild(bunGrid);
  /* 貓咪拿東西（2026-11-18）：跟兔兔一樣先選手上的東西 */
  const CATS=[{n:"Classic",f:e=>` /\\_/\\\n( o.o )\n > ${e} <`},{n:"Loaf",f:e=>` ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ ${e}`},{n:"Here you go",f:e=>` ∧,,,∧\n(  • · •  )\n/    づ${e}`},{n:"Hug",f:e=>` ∧＿∧\n(=･ω･=)\n(っ${e}c)`},{n:"Shy",f:e=>` /\\_/\\\n( ˶•ᴗ•˶)\n/> ${e} <\\`},{n:"Sleepy",f:e=>` /\\_/\\\n( -.- ) zZ\n > ${e} <`},{n:"Together",f:e=>` /\\_/\\   /\\_/\\\n( o.o )${e}( o.o )`}];
  let catEmo=0;
  const catSec=mk("sec-cat","BIG CAT","Cat kaomoji: cats holding things","Pick what the cat holds and all seven cats update. Tap one to copy.");
  const catEmoWrap=document.createElement("div");
  catEmoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">What it holds</span><div class="emo-grid" id="k-cemo"></div>`;
  catSec.appendChild(catEmoWrap);
  const catGrid=document.createElement("div"); catGrid.className="pose-grid"; catSec.appendChild(catGrid);
  function drawCat(){
    document.querySelectorAll("#k-cemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===catEmo));
    catGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=CATS[i].f(EMOS[catEmo]); });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Hold a "+e;
    b.onclick=()=>{catEmo=i;drawCat();}; document.getElementById("k-cemo").appendChild(b);
  });
  CATS.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Tap to copy";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(CATS[i].f(EMOS[catEmo]),p.n,"Cat holding"); catGrid.appendChild(b);
  });
  drawCat();

  /* 點點貓咪、聖誕樹、星星與蝴蝶結（圖案資料在檔案最上面的 BIG） */
  bigGrid(catSec,"en","cat","Cat dot art","Tap to copy",(t,n)=>copy(t,n,"Cat dot art"));
  const treeSec=mk("sec-xmas","CHRISTMAS TREE","Christmas tree text art","The dotted trees look best over a Story photo. The bauble and star trees are better for chats and posts. Tap to copy.");
  bigGrid(treeSec,"en","xmas","","Tap to copy",(t,n)=>copy(t,n,"Christmas trees"));
  const bigSec=mk("sec-big","STARS & BOWS","Star & bow dot art","Big stars, sparkles, a moon and coquette bows, drawn in dots. Made for Story photos. In a narrow chat, the mini ones hold their shape better. Tap to copy.");
  bigGrid(bigSec,"en","star","Stars","Tap to copy",(t,n)=>copy(t,n,"Star dot art"));
  bigGrid(bigSec,"en","bow","Bows","Tap to copy",(t,n)=>copy(t,n,"Bow dot art"));
  sub(bigSec,"One-line bow symbols",["୨୧","⋈","꒰ ୨୧ ꒱","♡ ୨୧ ♡","‧₊˚ ୨୧ ˚₊‧","⋆｡˚ ୨୧ ˚｡⋆","ʚ🎀ɞ","·˚ 🎀 ˚·"],"Bow symbols");

  /* dog 拿東西（2026-11-18） */
  const DOG=[{n:"Classic",f:e=>`૮ ˶ᵔ ᵕ ᵔ˶ ა\n  /> ${e} >`},{n:"Shiba",f:e=>`▼・ᴥ・▼\n /> ${e} >`},{n:"Floppy ears",f:e=>`U・ᴥ・U\n /> ${e} <\\`},{n:"Wagging",f:e=>`૮ ･ﻌ･ ა\n( ${e} )～♪`},{n:"Sleepy",f:e=>`૮ ˘ ﻌ ˘ ა zZ\n  /> ${e} >`},{n:"Together",f:e=>`૮ ･ﻌ･ ა ${e} ૮ ･ﻌ･ ა`}];
  let dogEmo=0;
  const dogSec=mk("sec-dog","BIG DOG","Dog kaomoji: dogs holding things","Pick what the dog holds and all six dogs update. Tap one to copy.");
  const dogWrap=document.createElement("div");
  dogWrap.innerHTML=`<span class="lbl" style="margin-top:24px">What it holds</span><div class="emo-grid" id="k-demo"></div>`;
  dogSec.appendChild(dogWrap);
  const dogGrid=document.createElement("div"); dogGrid.className="pose-grid"; dogSec.appendChild(dogGrid);
  const draw_dog=()=>{
    document.querySelectorAll("#k-demo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===dogEmo));
    dogGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=DOG[i].f(EMOS[dogEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Hold a "+e;
    b.onclick=()=>{dogEmo=i;draw_dog();}; document.getElementById("k-demo").appendChild(b);
  });
  DOG.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Tap to copy";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(DOG[i].f(EMOS[dogEmo]),p.n,"Dog holding"); dogGrid.appendChild(b);
  });
  draw_dog();

  { const lb=document.createElement("span"); lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent="One-line dog kaomoji"; dogSec.appendChild(lb);
    const g=grid(["U・ᴥ・U","૮ ・ﻌ・ა","໒・ﻌ・७","૮ – ﻌ–ა","૮ ˙ ﻌ˙ ა","▽・ᴥ・▽","૮ฅ・ﻌ・აฅ","｡:ﾟ૮ ˶ˆ ﻌ ˆ˶ ა ﾟ:｡","૮ ⚆ﻌ⚆ა"],false,"Dog kaomoji"); g.style.marginTop="10px"; dogSec.appendChild(g); }

  /* whale 拿東西（2026-11-18） */
  const WHALE=[{n:"Classic",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•`},{n:"Spout",f:e=>`ㅤㅤㅤㅤㅤㅤ${e}\nㅤ\nㅤ\n•_________________•`},{n:"Mouthful",f:e=>`ㅤ\nㅤ\nㅤ\n•________${e}________•`},{n:"Smile",f:e=>`ㅤ\nㅤ\nㅤ\n•‿‿‿‿‿‿‿‿‿‿‿‿‿•`},{n:"Blush",f:e=>`ㅤ\nㅤ\nㅤ\n˶•_______________•˶`},{n:"Baby whale",f:e=>`ㅤ\n•_______•`},{n:"Chasing",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•  ≋ ${e}`}];
  let whaleEmo=0;
  const whaleSec=mk("sec-whale","BIG WHALE","Whale kaomoji: the chat bubble whale","Send it in a chat and the bubble becomes the whale's big body! The blank lines are invisible characters that apps will not strip. Pick something to go with it, then tap to copy.");
  const whaleWrap=document.createElement("div");
  whaleWrap.innerHTML=`<span class="lbl" style="margin-top:24px">What it holds</span><div class="emo-grid" id="k-wemo"></div>`;
  whaleSec.appendChild(whaleWrap);
  const whaleGrid=document.createElement("div"); whaleGrid.className="pose-grid"; whaleSec.appendChild(whaleGrid);
  const draw_whale=()=>{
    document.querySelectorAll("#k-wemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===whaleEmo));
    whaleGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=WHALE[i].f(EMOS[whaleEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Hold a "+e;
    b.onclick=()=>{whaleEmo=i;draw_whale();}; document.getElementById("k-wemo").appendChild(b);
  });
  WHALE.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Tap to copy";
    b.innerHTML=`<pre class="wh"></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(WHALE[i].f(EMOS[whaleEmo]),p.n,"Whale holding"); whaleGrid.appendChild(b);
  });
  draw_whale();


  /* 表情組合器：眼睛 × 嘴巴 */
  const EYES=[
    ["ˊ","ˋ"],["ˇ","ˇ"],["⏑","⏑"],["´","｀"],
    ["◞","◟"],["◜","◝"],["◝","◜"],["¬","¬"],
    [".ܸ",".ܸ"],["◡","◡"],["_","_"],[".","."],
    ["•","•"],["•̀","•́"],["•́","•̀"],["߹","߹"],
    ["›","‹"],["^","^"],["⊳","⊲"],["՞","՞"],
    ["ಥ","ಥ"],["ᵒ̴̶̷̥́","ᵒ̴̶̷̣̥̀"],["⋆","⋆"],["ಠ","ಠ"],
    ["≧","≦"],["ꈍ","ꈍ"],["˃̶̤́","˂̶̤̀"],["ᴗ͈","ᴗ͈"],
    ["≻","≺"],["➤","◄"],["˃","˂"],["˃̵","˂̵"],
    ["=˃","˂="],["ˋ◔","◔ˊ"],["◕","◕"],["ㅇ","ㅇ"]
  ];
  const MOUTHS=["ᵕ","⤙","ᴖ","Ⱉ","△","࿁","ꕀ","‸",
                "༝","‿","⌓","⩊","⌑","｡","ㅁ","⇀",
                "ㅅ","֊","᎔","ᗜ","Д","³","ᯅ","ˬ",
                "▬","∩","ʌ","ᴥ","ω","ᗢ","▭","ᨓ"];
  let eye=12;
  const face=(i,m)=>"("+EYES[i][0]+m+EYES[i][1]+")";

  const faceSec=mk("sec-face","MIX A FACE","Kaomoji maker: mix your own face",
    "Western emoticons carry the feeling in the mouth: :) becomes :( . Kaomoji carry it in the eyes: (^_^) becomes (;_;). That is why a kaomoji comes apart into swappable pieces. Pick a pair of eyes and you get 32 faces to choose from, 1,152 in all. Tap one to copy.");
  const fWrap=document.createElement("div");
  fWrap.innerHTML=`<span class="lbl" style="margin-top:24px">Eyes</span><div class="eye-grid" id="k-eye"></div>
                   <span class="lbl" style="margin-top:26px">With every mouth　tap to copy</span><div class="grid" id="k-face"></div>`;
  faceSec.appendChild(fWrap);

  function drawFace(){
    $("#k-eye").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===eye));
    $("#k-face").querySelectorAll("button").forEach((b,i)=>{
      const t=face(eye,MOUTHS[i]);
      b.textContent=t; b.onclick=()=>copy(t,t,"Face mixer");
    });
  }
  EYES.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="eye"; b.textContent=e[0]+"　"+e[1]; b.title="Use these eyes";
    b.onclick=()=>{eye=i;drawFace();};
    $("#k-eye").appendChild(b);
  });
  MOUTHS.forEach(()=>{
    const b=document.createElement("button");
    b.className="cell"; b.title="Tap to copy";
    $("#k-face").appendChild(b);
  });
  drawFace();

  /* 隱形空白
     U+3164 韓文填充、U+2800 點字空方都不被判定為空白字元，
     所以能通過 Instagram 的空白修剪。全形空白 U+3000 會被吃掉。 */
  const FILL="\u3164", BR="\u2800";
  const BLANKS=[
    {l:"One blank", v:FILL,                          d:"An invisible character"},
    {l:"Indent",    v:FILL.repeat(4),                d:"Four spaces of nothing"},
    {l:"Line break",v:"\n"+FILL,                     d:"The one you want"},
    {l:"Paragraph", v:"\n"+FILL+"\n"+FILL,           d:"Between paragraphs"},
    {l:"Big gap",   v:"\n"+FILL+"\n"+FILL+"\n"+FILL, d:"To bury your hashtags"},
    {l:"Braille blank", v:BR,                        d:"Backup. Steadier in some apps"},
    {l:"Braille break", v:"\n"+BR,                   d:"When the filler gets stripped"},
    {l:"Zero width", v:"\u200B",                     d:"No width at all. Breaks long URLs"}
  ];
  const blankSec=mk("sec-blank","INVISIBLE","Invisible characters for Instagram line breaks",
    "Instagram, Facebook and Threads strip leading spaces and collapse empty lines, so paragraphs you typed with Enter arrive as one solid block. The fix is a character that looks blank but is not classified as whitespace. The Hangul Filler (U+3164) or the Braille Blank (U+2800). So the trimmer leaves it alone.");
  const bg2=document.createElement("div");
  bg2.className="grid wide";
  BLANKS.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="cell blank-cell";
    btn.innerHTML=`<span class="bl-l"></span><span class="bl-d"></span>`;
    btn.querySelector(".bl-l").textContent=b.l;
    btn.querySelector(".bl-d").textContent=b.d;
    btn.title="Tap to copy. What you get is invisible";
    btn.onclick=()=>copy(b.v,b.l,"Invisible characters");
    bg2.appendChild(btn);
  });
  blankSec.appendChild(bg2);
  const guide=document.createElement("div");
  guide.className="guide";
  guide.innerHTML=`<div class="g-title">How to use it</div>
    <ol><li>Tap “Line break” above to copy it.</li>
    <li>Go back to Instagram, Facebook or Threads and paste it where you want the break.</li>
    <li>Paste twice for a wider gap, or use “Paragraph” instead.</li>
    <li>Lay out the whole thing before you post. Editing an existing post works the same way.</li></ol>
    <div class="g-title">Worth knowing</div>
    <ul><li>They still count. A bio is 150 characters and three paragraph gaps eat nearly 20 of them.</li>
    <li>Screen readers may announce them oddly or skip the line. Go easy if accessibility matters to you.</li>
    <li>If it still gets stripped, try “Braille break”. The two characters behave differently app to app.</li>
    <li>X and Discord are relaxed about line breaks; plain Enter is usually enough there.</li></ul>`;
  blankSec.appendChild(guide);

  /* 符號與顏文字 */
  function grid(items,wide,section){
    const g=document.createElement("div");
    g.className="grid"+(wide?" wide":"");
    items.forEach(it=>{
      const b=document.createElement("button");
      b.className="cell"+(it.includes("\n")?" art":"");
      b.textContent=it; b.title="Tap to copy";
      b.onclick=()=>copy(it,it.replace(/\s+/g," ").trim(),section);
      g.appendChild(b);
    });
    return g;
  }
  function sub(s,label,items,section){
    const lb=document.createElement("span");
    lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent=label;
    s.appendChild(lb);
    const g=grid(items,true,section); g.style.marginTop="10px";
    s.appendChild(g);
  }
  let fontDone=false;
  function addFont(){
    if(fontDone) return; fontDone=true;
    const fs=mk("sec-font","FONT",FONT_T,FONT_N);
    const f=document.createElement("div");
    f.innerHTML=`<div class="field" style="margin-top:24px;max-width:340px"><input type="text" id="k-fin" value="hiyori" maxlength="30" placeholder="Type letters or digits"></div><div id="k-fout"></div>`;
    fs.appendChild(f);
  }
  let moodSec=null;
  DATA.forEach(d=>{
    if(FONT_AT && d.id===FONT_AT) addFont();

    /* 情境顏文字：十三類收進同一區，點開才展開，手機不用滑那麼長 */
    if(MOODS.includes(d.id)){
      if(!moodSec) moodSec=mk("sec-mood","MOODS","Kaomoji by mood","Sad, blushing, angry, tired, laughing and more. 15 moods. Tap one to open it.");
      const det=document.createElement("details"); det.className="mood";
      const sm=document.createElement("summary");
      sm.innerHTML=`<span class="m-t"></span><span class="m-s"></span><span class="m-p"></span>`;
      sm.querySelector(".m-t").textContent=d.t;
      sm.querySelector(".m-s").textContent=d.s;
      sm.querySelector(".m-p").textContent=d.items.slice(0,2).join("　");
      det.appendChild(sm);
      const g=grid(d.items,false,d.ga||d.t); g.style.marginTop="14px";
      det.appendChild(g);
      moodSec.appendChild(det);
      return;
    }

    const s=mk("sec-"+d.id,d.en,d.t,d.s);
    s.appendChild(grid(d.items,d.wide,d.ga||d.t));
    if(d.risky) sub(s,"Trendy set　fine on most iPhones, some Android phones show boxes. Preview before posting",d.risky,d.t+"-trendy");
    (d.more||[]).forEach(m=>sub(s,m.lbl,m.items,d.t+"-"+m.tag));
    if(d.link){
      const a=document.createElement("a");
      a.className="xlink"; a.href=d.link.href; a.textContent=d.link.text+"　→";
      s.appendChild(a);
    }
  });
  addFont();

  function renderFonts(){
    const v=$("#k-fin").value||"hiyori";
    const out=$("#k-fout"); out.innerHTML="";
    const row=(name,txt)=>{
      const r=document.createElement("button");
      r.className="font-row";
      r.innerHTML=`<b>${name}</b><span></span><em>COPY</em>`;
      r.querySelector("span").textContent=txt;
      r.onclick=()=>copy(txt,name,"Fancy fonts");
      out.appendChild(r);
    };
    FONTS.slice(1).forEach(f=>row(f.n,conv(v,f)));
    [["Strikethrough","\u0336"],["Underline","\u0332"]].forEach(([n,c])=>row(n,[...v].map(ch=>ch+c).join("")));
  }
  $("#k-fin").addEventListener("input",renderFonts);
  renderFonts();

  /* 版面順序：八成以上的搜尋是衝著大型顏文字來的，所以兔兔放最前面；
     排版產生器只有少數人用，移到表情組合器之後。 */
  const genSec=document.getElementById("sec-gen"), afterSec=document.getElementById("sec-face");
  /* 愛心與心情分類是當地最常搜的，移到表情組合器前面 */
  if(afterSec) ["sec-heart","sec-mood"].forEach(id=>{const s=document.getElementById(id); if(s) afterSec.before(s);});
  if(genSec&&afterSec){ afterSec.after(genSec); genSec.style.paddingTop=""; }
  
  /* 先選喜歡的動物（2026-11-18）：選到的動物排最前面，其他依序往後；記在這台裝置，網址 ?a=cat 也可以指定 */
  const GROUPS={bunny:["sec-mix","sec-bunny"],cat:["sec-cat","sec-animal"],dog:["sec-dog"],whale:["sec-whale"]};
  const ORDER=["bunny","cat","dog","whale"];
  const pick=document.createElement("div"); pick.className="pick"; pick.id="km-pick";
  pick.innerHTML=`<p class="pick-q">Which animal do you like?</p><p class="pick-s">Pick one and its kaomoji move to the top. We will remember next time.</p><div class="pick-row" role="group" aria-label="Which animal do you like?"><button type="button" data-a="bunny"><b>🐰</b><span>Bunny</span></button><button type="button" data-a="cat"><b>🐱</b><span>Cat</span></button><button type="button" data-a="dog"><b>🐶</b><span>Dog</span></button><button type="button" data-a="whale"><b>🐳</b><span>Whale</span></button></div>`;
  body.before(pick);
  function buildNav(){
    nav.innerHTML="";
    secs.forEach(s=>{
      const b=document.createElement("button");
      b.textContent=s.t;
      b.onclick=()=>document.getElementById(s.id).scrollIntoView({behavior:"smooth",block:"start"});
      nav.appendChild(b);
    });
  }
  function sortSecs(){ secs.sort((x,y)=>document.getElementById(x.id).compareDocumentPosition(document.getElementById(y.id))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1); }
  function setAnimal(a,user){
    if(!GROUPS[a]) a="bunny";
    const seq=[a].concat(ORDER.filter(x=>x!==a)).flatMap(x=>GROUPS[x]).map(id=>document.getElementById(id)).filter(Boolean);
    for(let i=seq.length-1;i>=0;i--) body.prepend(seq[i]);
    placeBig(seq,bigSec,treeSec);
    pick.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===a));
    sortSecs(); buildNav();
    if(user){
      try{localStorage.setItem("km-animal",a);}catch(e){}
      try{ if(window.gtag) gtag("event","kao_animal",{option:a}); }catch(e){}
      document.getElementById(GROUPS[a][0]).scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
  pick.querySelectorAll("button").forEach(b=>b.onclick=()=>setAnimal(b.dataset.a,true));
  let first="bunny";
  try{ first=new URLSearchParams(location.search).get("a")||localStorage.getItem("km-animal")||"bunny"; }catch(e){}
  setAnimal(first,false);

  /* 導覽：buildNav() 在上面的動物選擇裡 */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const i=secs.findIndex(s=>s.id===e.target.id);
        nav.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",j===i));
      }
    });
  },{rootMargin:"-15% 0px -75% 0px"});
  secs.forEach(s=>io.observe(document.getElementById(s.id)));
},
ja:function(){
  const $=s=>document.querySelector(s);

  
  /* ---------- 頁面設定 ---------- */
  const PAGE="JA";            // 子頁代號，GA 的區塊名稱會加上這個前綴；主頁留空以延續既有數據
  const FONT_AT="read";     // 特殊字型區塊插在哪個分類之前；空字串＝放在最後
  const FONT_T="英字の特殊フォント";
  const FONT_N="変わるのはアルファベットと数字だけで、日本語はそのままです。飾りの一言に使い、アカウント名はふつうの文字にしておくと、検索で見つけてもらいやすくなります。";
  const MOODS=["read","ask","sorry","tired","happy","thanks","angry","shy","cry","speechless","sleep","eat","go","laugh","doki","kira","nage"];

  /* ---------- 字型對照表（每組須為 62 字：26+26+10） ---------- */
  const U="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const UA=[...U];
  const FONTS=[
    {n:"そのまま",  m:null},
    {n:"筆記体",  m:"𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃0123456789"},
    {n:"斜体",  m:"𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧0123456789"},
    {n:"太字",  m:"𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"},
    {n:"袋文字",  m:"𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"},
    {n:"ゴシック",  m:"𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟0123456789"},
    {n:"スモールキャップ",m:"ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ0123456789"},
    {n:"丸囲み",  m:"ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨"},
    {n:"四角囲み",  m:"🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉0123456789"},
    {n:"全角",  m:"ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ０１２３４５６７８９"},
    {n:"ミニ",  m:"ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹"}
  ];
  const conv=(t,f)=>{if(!f.m)return t;const M=[...f.m];return [...t].map(c=>{const i=UA.indexOf(c);return i<0?c:M[i];}).join("");};

  /* ---------- 版型 ---------- */
  const TPL=[
    {n:"リボン", f:(a,b,c)=>`୨୧ ${a} ୨୧\n${b}\n${c}`},
    {n:"星くず",   f:(a,b,c)=>`‧₊˚ ${a} ˚₊‧\n✧ ${b}\n${c} ⋆`},
    {n:"区切り線", f:(a,b,c)=>`${a}\n୨୧┈┈┈┈┈୨୧\n${b}\n${c}`},
    {n:"ハート",   f:(a,b,c)=>`♡ ${a}\n⸝⸝ ${b} ⸝⸝\n${c} ♡`},
    {n:"シンプル",   f:(a,b,c)=>`${a}\n· ${b} ·\n${c}`},
    {n:"草花",   f:(a,b,c)=>`ꕥ ${a} ꕥ\n${b}\n✿ ${c}`},
    {n:"カフェ",   f:(a,b,c)=>`${a}\n☕ ${b}\n୨୧⌒⌒⌒⌒୨୧\n${c}`},
    {n:"つり飾り",   f:(a,b,c)=>`${a}\n　⌇\n${b}\n　⌇\n${c}`},
    {n:"音符",   f:(a,b,c)=>`♪ ${a}\n${b}\n${c} ♫`}
  ];
  let tpl=0, fnt=1;

  /* ---------- 兔兔圖 ----------
     台日韓網路社群流傳的兔子顏文字，{E} 為手上物品的插入點       */
  const POSES=[
    {n:"定番",   f:e=>` (\\_/)\n( •_•)\n/> ${e} >`},
    {n:"しっぽ",   f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} <\\`},
    {n:"どうぞ",   f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} >`},
    {n:"キラキラ目",   f:e=>`  {\\__/}\n (⌯¤̴̶̷̀ω¤̴̶̷́)\nc />　　> ${e}`},
    {n:"天使",   f:e=>`  {\\_/}\n  (*ˊᵕˋ)\n*ଘ/ ੭${e}੭*✩‧₊˚`},
    {n:"ちゅっ",   f:e=>` (\\_(\\\n (๑´³\`) ෆ\n /> ${e} >`},
    {n:"うれしい",   f:e=>` (\\__ /)\n (⁎˃ᴗ˂⁎)◞♡\n />  ${e} <\\`},
    {n:"遊ぶ？", f:e=>` {\\___/}\n (๑❛ᴗ❛๑)\nc / >${e}>`},
    {n:"どうしよう",   f:e=>`  {\\__/}\n꜆꜄꜆( ´O\`)꜆꜄꜆\n  < ${e} <\\ ɔ`},
    {n:"びっくり",   f:e=>` {\\__/}\nΣ(ʘ△ʘ)|||\n  <${e}<\\ ɔ`},
    {n:"がーん",     f:e=>` (\\___/)\n (◔ д◔)\nc /> ${e} >`},
    {n:"おこ",   f:e=>` /) /)\n(-\`д´-)\n /> ${e} >`},
    {n:"ねこの手",   f:e=>`  /) /)\n(ฅ• . •ฅ)\n /> ${e} >`},
    {n:"てれ",     f:e=>` (\\_(\\\n (; ›ω‹)\n /> ${e} >`},
    {n:"王冠",   f:e=>` (\\ ♚ /)\n (ฅ×ฅ)\n /> ${e} >`},
    {n:"まるがお",   f:e=>` ꒰\\_/꒱\n ꒰•ᵕ•꒱\n /> ${e} >`},
    {n:"にっこり目",   f:e=>` ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱\n /> ${e} >`},
    {n:"ふたりで", f:e=>` (\\_/) (\\_/)\n( •×•)${e}(•×• )`}
  ];
  const EMOS=[
    "♥️","🎁","💌","✨","🌙","⭐","🔥","☂️","🎀","🫧",
    "☕","🍵","🧋","🍷","🍺","🍶","🥂","🍾","🥤","🍹",
    "🍰","🎂","🍪","🍩","🍫","🍡","🍓","🍎","🍮","🥐",
    "🍞","🍟","🍣","🍜","🍙","📚","🎤","🍱","🎄","🎍",
    "✏️","🖊️","🧶","🧵","🪡","✈️","🧳","📷","🎧","🌸"
  ];
  let emo=0;

  /* ---------- 符號資料 ---------- */
  const DATA=[
    {id:"border", en:"DIVIDERS", t:"区切り線・枠", link:{href:"/ja/ig-symbols/",text:"インスタ専用のまとめ：プロフィール作成・区切り線・ストーリーの飾り・名前のフォント"}, s:"インスタの投稿、ストーリー、プロフィールに使える区切り線と枠。文字数を一番使うので、先に残りの文字数を確認してね。", wide:1, items:[
      "୨୧┈┈┈┈┈┈┈┈┈୨୧","୨୧⌒⌒⌒⌒⌒⌒⌒⌒୨୧","ꔫ･–･ꔫ･–･ꔫ･–･ꔫ","･･⋈･-･･–･⋈･-･･–･⋈･･",
      "∴∵∴ ୨୧ ∴∵∴ ୨୧ ∴∵∴","꙳✧˖°⌖꙳✧˖°⌖꙳✧˖°⌖꙳","╭┈┈┈┈┈┈┈┈┈╮","╰┈┈┈┈┈┈┈┈┈╯",
      "✿ ⋆ ✿ ⋆ ✿ ⋆ ✿","♡ ⋆｡˚ ♡ ⋆｡˚ ♡","‧₊˚ ✧ ˚₊‧ ✧ ‧₊˚","─── ⋆⋅☆⋅⋆ ───",
      "꒰ ꒱ ꒰ ꒱ ꒰ ꒱","˚ · . ˚ · . ˚ · .","▸▸▸▸▸▸▸▸▸","━━━━━━━━━",
      "⋆ ˚｡⋆୨୧˚ ⋆ ˚｡⋆","·˚ ༘ ⋆｡˚ ⋆｡˚ ༘ ·","♪♫*•♪♪♫*•♪♫*•♪","˚₊‧ ✩ ‧₊˚ ✩ ‧₊˚"
    ]},
    {id:"story", en:"IG STORY", t:"ストーリーの飾り", s:"ストーリーの文字の上下や写真の角、投稿の書き出しに。まるごと貼るだけで雰囲気が出ます。", wide:1, items:[
      "✩ ♬ ₊.🎧⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","✩ ♬ ₊.⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","₊·.°.⋆🫧•˚₊‧⋆.","⋆｡☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆",
      "⋆.˚✮🎧✮˚.⋆","₊·.°.⋆✮⋆.°.‧₊","๋࣭ ⭑⚝๋࣭ ⭑⚝","⫘⫘⫘⫘⫘⫘"
    ], risky:[
      "⋆.𐙚 ̊. ⋆˚𝜗𝜚˚⋆ 𝜗ৎ ^ྀི","୨ৎ ⋆𐙚 ̊. ⋆⑅°₊ ⋆౨ৎ°⟡˖ ࣪",".˚₊⊹♡ ♫ ⋅˚₊‧ 𐙚 ‧₊˚ ⋅","⋅°₊ • ୨୧ ‧₊° ⋅  𓆝 𓆟 𓆞 𓆝 𓆟",
      "𓆉𓆝 𓆟 𓆞 𓆝 𓆟𓇼","⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖","🫧𓇼𓏲*ੈ✩·🐚ᝰ.ᐟ","✮ ⋆ ˚｡𖦹 ⋆｡°✩",
      "ִׄ˚ • 𖥔 ࣪˖ ⭑ ₊ ⭒ *ೃ༄"
    ]},
    {id:"star", en:"STARS", t:"星・きらきら", s:"文末や名前の横に。1〜2文字で効果があります。", items:[
      "★","☆","✦","✧","⋆","✩","✪","✫",
      "✬","✭","✮","✯","✰","⍟","࿐","˚₊·",
      "⁺˖","⊹","✵","✶","✷","✸","❋","✺",
      "｡･:*:･ﾟ★","˚ ✦","⋆｡°✩","· ˚ ✧","༄˖°","꙳","☄","⭑"
    ]},
    {id:"deco", en:"ORNAMENTS", t:"ハート・お花", s:"文末にひとつ置くのが一番使いやすい。1〜2文字で済みます。", items:[
      "♡","♥","❤︎","ღ","꒰ ♡ ꒱","⸝⸝ ♡ ⸝⸝","♡̶","♡⃛",
      "ෆ","❥","♡*｡","˗ˏˋ ♡ ˎˊ˗","✿","❀","ꕥ","❁",
      "✾","♧","☘","༄","☾","☁︎","៚","⌇",
      "ᐝ","ᰔ","𖤣","⑅","◞♡","♡‧₊˚","⋆⑅˚₊","꒰♡꒱"
    ]},
    {id:"bracket", en:"BRACKETS", t:"かっこ・飾り枠", s:"見出しやカテゴリー名を囲むのに。", items:[
      "꒰ ꒱","「 」","『 』","【 】","〔 〕","〖 〗","《 》","〈 〉",
      "≡ ≡","༺ ༻","꧁ ꧂","⟢ ⟣","⌜ ⌝","⌞ ⌟","▛ ▟","┌ ┐"
    ]},
    {id:"music", en:"MUSIC", t:"音楽記号", s:"プレイリスト、歌詞、BGM紹介に。最後の8個は最近人気のデザインです。一部のAndroidでは四角（□）になることがあるので、貼る前に確認してください。", items:[
      "♪","♫","♬","♩","♭","♮","♯","🎵",
      "🎶","🎼","🎧","🎤","🎸","🎹","🥁","🎺",
      "♪♫","♫♪","♪⋆","✧♬","˚♪ ₊","♫*•","♪~","･ﾟ♪",
      "୨♪୧","⌒♪⌒","♪♪♪","˖♬°","♩‧₊˚","₊˚♪","♬⋆｡˚","˚♫₊·",
      "ᕷ˖°♪.¸","¸♬•*✩","¨*•.♫","⸝♬ ͟͟͞͞➳❥⁎",
      "♪ .⩇⩇:⩇⩇","ıllıılıılı ♫♪ ༘⋆","˖ ࣪⊹♫⸝⸝꙳","🎧𖥦 ♪ ༘",
      "♪ 𓂃 𓈒𓏸","♪⨾ 𓂃 ࣪⋆","၊၊||၊ ♪⊹","♪⨾ ᡣ𐭩"
    ]},
    {id:"number", en:"NUMBERS", t:"丸数字・記号数字", s:"リスト、手順、ルールに使える数字記号。丸、四角、かっこ、ローマ数字もここに。", items:[
      "①","②","③","④","⑤","⑥","⑦","⑧","⑨","⑩",
      "⓵","⓶","⓷","⓸","⓹","⓺","⓻","⓼","⓽","⓾",
      "❶","❷","❸","❹","❺","❻","❼","❽","❾","❿",
      "⑴","⑵","⑶","⑷","⑸","⑹","⑺","⑻","⑼","⑽",
      "⒈","⒉","⒊","⒋","⒌","⒍","⒎","⒏","⒐","⒑",
      "🄁","🄂","🄃","🄄","🄅","🄆","🄇","🄈","🄉","🄊",
      "Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ",
      "㊀","㊁","㊂","㊃","㊄","㊅","㊆","㊇","㊈","㊉"
    ]},
    {id:"dot", en:"DOTS & LINES", t:"点・線・図形", s:"リスト、タイムライン、営業時間に。", items:[
      "·","•","◦","‧","⋅","∙","◌","○",
      "▪︎","▫︎","◆","◇","▸","▹","➤","→",
      "︙","⋮","│","┊","┆","╎","⌁","〰"
    ]},
    {id:"read", en:"AWKWARD", t:"しょぼん・気まずい顔文字", ga:"既読スルーされた時", s:"既読スルーされた時・返信待ち", items:[
      "(´・ω・｀)","(・_・;)","( ˘•ω•˘ )","(；´д｀)","(．．;)","(´-ω-｀)","( ˇωˇ )","(・∀・;)"
    ]},
    {id:"ask", en:"PLEASE", t:"お願いの顔文字", ga:"お願いしたい時", s:"甘える・おねだり", items:[
      "(＞人＜;)","(っ˘ω˘ς )","(人◕‿◕)","(´･ω･｀)ﾉ","(つ✧ω✧)つ","(๑•̀ㅂ•́)ﾉ","(人´∀｀)","( ˘ ³˘)♡"
    ]},
    {id:"sorry", en:"SORRY", t:"おじぎ・ごめんなさいの顔文字", ga:"謝りたい時", s:"土下座・反省・よろしくお願いします", items:[
      "m(_ _)m","<(_ _)>","(*_ _)人","(⌒_⌒;)","(´；ω；｀)","(・_・;)ゞ","ｍ(￣ ￣)ｍ","(＿ ＿*)"
    ]},
    {id:"tired", en:"EXHAUSTED", t:"疲れた時の顔文字", ga:"今日はもう疲れた", s:"ぐったり・ごろごろ・もう無理", items:[
      "(´-ω-｀)","( ˘_˘ )","_(:3」∠)_","(=____=)","(＿ ＿)zzz","( ×ω× )","(￣ω￣;)","o(_ _)o"
    ]},
    {id:"happy", en:"JOY", t:"うれしい・喜ぶ顔文字", ga:"うれしくて回りたい", s:"わーい・やったー・おめでとう", items:[
      "(≧▽≦)","٩(◕‿◕)۶","＼(^o^)／","(๑>ᴗ<๑)","ヽ(´▽｀)/","(*^▽^*)","♪(´▽｀)","o(≧∀≦)o"
    ]},
    {id:"thanks", en:"THANK YOU", t:"ありがとうの顔文字", ga:"ちゃんとありがとう", s:"感謝・ほっこり", items:[
      "(*´꒳｀*)","(ღ˘⌣˘ღ)","(´｡• ᵕ •｡｀)","(o´∀｀o)","♡( ◡‿◡ )","(*ᴗ͈ˬᴗ͈)","( ´ ▽ ` )ﾉ","(⁄ ⁄•⁄ω⁄•⁄ ⁄)"
    ]},
    {id:"angry", en:"ANNOYED", t:"怒る顔文字", ga:"怒ってるけどかわいく", s:"ぷんぷん・ツンデレ・むすっ", items:[
      "(｀^´)","(・`ω´・)","(¬､¬)","(＃`д´)","(｀ε´)","(╬ Ò﹏Ó)","ヽ(`Д´)ﾉ","(╯°□°）╯︵ ┻━┻"
    ]},
    {id:"shy", en:"BLUSH", t:"照れる顔文字", ga:"ちょっと照れる時", s:"はずかしい・赤面", items:[
      "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)","(*/ω＼*)","(〃▽〃)","(♡ω♡ )","(*ﾉ▽ﾉ)","(´,,•ω•,,)♡","(///▽///)","(⁄ ⁄◕⁄ω⁄◕⁄ ⁄)"
    ]},
    {id:"cry", en:"TEARS", t:"泣く・悲しい顔文字", ga:"ちょっと泣きたい", s:"ぴえん・うるうる・しょんぼり", items:[
      "(ಥ﹏ಥ)","(｡•́︿•̀｡)","(´；ω；｀)","(╥﹏╥)","(っ˘̩╭╮˘̩)っ","ﾟ(つд｀)ﾟ","(个_个)","(TдT)"
    ]},
    {id:"speechless", en:"SPEECHLESS", t:"無表情・あきれ顔の顔文字", ga:"もう言葉が出ない", s:"ぽかん・じとー・無言", items:[
      "¯\\_(ツ)_/¯","(¬_¬)","( ˙-˙ )","(・_・)","( ಠ ʖ̯ ಠ)","(-_-;)","(￣▽￣)\"","(・∀・)"
    ]},
    {id:"sleep", en:"GOOD NIGHT", t:"おはよう・おやすみの顔文字", ga:"おはよう・おやすみ・眠い", s:"眠い・すやすや・あいさつ", items:[
      "(´-ω-｀)zZ","(∪｡∪)｡｡｡zzz","( ˘ω˘ )ｽﾔｧ","(=˘ω˘=)","(-, - )~zZ","☆.｡.:*(*´꒳｀*)","(u_u)","(o´ω｀o)ﾉ"
    ]},
    {id:"eat", en:"CAFE", t:"もぐもぐ・ごはんの顔文字", ga:"ごはん・カフェ", s:"食べる・カフェ・乾杯", items:[
      "(っ˘ڡ˘ς)","( ˘ ³˘)☕","（｀・ω・´）旦","( ￣▽￣)旦~~","٩(๑´3｀๑)۶","(*´ч｀*)","☕(๑´ڡ｀๑)","(๑´ㅂ｀๑)"
    ]},
    {id:"go", en:"CHEER UP", t:"がんばる・応援の顔文字", ga:"応援してる", s:"ファイト・推し活・テスト前に", items:[
      "(๑•̀ㅂ•́)و✧","٩( 'ω' )و","(ง •̀_•́)ง","o(*￣▽￣*)ブ","(ﾉ>ω<)ﾉ","＼(๑❛ᴗ❛๑)⁄","(*•̀ᴗ•́*)و","ᕦ(ò_óˇ)ᕤ"
    ]},
    {id:"laugh", en:"LAUGHING", t:"笑う顔文字", s:"にこにこ・爆笑・くすくす", items:[
      "(≧∇≦)","(´∀｀)","( ´∀｀)σ","(*≧艸≦)","(^▽^)","(ﾉ∀`*)","ヾ(≧▽≦*)o","( ≧ᗜ≦)"
    ]},
    {id:"doki", en:"LOVE", t:"ドキドキ・ハートの顔文字", s:"きゅん・大好き・推しが尊い", items:[
      "(〃ω〃)","(♡´▽`♡)","(๑♡ᴗ♡๑)","(´∩ω∩｀*)","(ﾉ∀＼*)","(⸝⸝⸝´꒳`⸝⸝⸝)","(ෆ˙ᵕ˙ෆ)♡","(*ﾟ▽ﾟ*)"
    ]},
    {id:"kira", en:"SPARKLE", t:"キラキラの顔文字", s:"目がキラキラ・わくわく", items:[
      "(✪ω✪)","(☆ω☆)","✧( •̀ω•́ )✧","(*✧ω✧*)","(๑✧◡✧๑)","｡ﾟ+.(･∀･)ﾟ+.ﾟ","(ﾟ∀ﾟ)✧","✩°｡⋆(ˊᗜˋ*)"
    ]},
    {id:"nage", en:"THROW", t:"投げる顔文字", s:"投げキッス・ちゃぶ台返し", items:[
      "( ﾟ∀ﾟ)ﾉ⌒♡","(っ'-')╮ =͟͟͞͞💌","(ﾉ｡･ω･)⌒♡","( っ・ω・)≡つ","ヽ(･ω･)ﾉ⌒☆","(ﾉ`Д´)ﾉ彡┻━┻","(╯°□°)╯︵ 📱","(ノ>▽<)ノ :｡･:*:･ﾟ★"
    ]},
    {id:"animal", en:"CREATURES", t:"ねこ・犬・くまの1行顔文字", ga:"ねこといろいろな動物", s:"猫、犬、くま、鳥、魚、ペンギン。かっこと記号で描いた小さな動物たち。", wide:1, items:[
      " /\\_/\\\n( o.o )\n > ^ <"," ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ"," ∧,,,∧\n( ̳• · • ̳)\n/    づ♡","(=^･ω･^=)","(=^･ｪ･^=)","ฅ(^•ω•^ฅ)","ฅ^•ﻌ•^ฅ","/ᐠ｡ꞈ｡ᐟ\\","≽^•⩊•^≼","(=①ω①=)","(=`ω´=)",
      "ʕ•ᴥ•ʔ","ʕ ᵔᴥᵔ ʔ","ʕ·ᴥ·ʔ","ʕ￫ᴥ￩ʔ","ʕ；•`ᴥ•´ʔ","ʕ•ᴥ•ʔﾉ♡","U^ェ^U","▽･ω･▽",
      "ᐡ ᐧ ﻌ ᐧ ᐡ","૮ ˶ᵔ ᵕ ᵔ˶ ა","(・θ・)","(･ө･)","ᕕ( ᐛ )ᕗ","(๑･ө･๑)","＜(￣︶￣)＞","(・_・)ゞ",
      ">°))))彡","ϵ( 'Θ' )϶","><(((*>","≧🐟≦","(°ㅅ°)","ˏ₍•ɞ•₎ˎ","(｡･ω･｡)","(＾• ω •＾)",
      "( ˘ ³˘)","(・ω・)ﾉ","ʕ￫ᴥ￩ʔ♡","(=ﾟωﾟ)ﾉ","(ↀᴥↀ)","(ΦωΦ)","(ф ω ф)","(=✧ω✧=)"
    ]}
  ];

  /* ---------- 複製 ---------- */
  /* 複製事件追蹤：對複製工具來說，「複製」才是真正的成功指標。
     沒有這行，GA 只看得到停留時間，分不出「找到了就走」和「找不到就走」。 */
  function track(item,section){
    if(PAGE) section=PAGE+"-"+section;
    try{
      if(window.gtag) gtag("event","copy_symbol",{symbol_item:item,symbol_section:section});
      if(window.dataLayer) window.dataLayer.push({event:"copy_symbol",symbol_item:item,symbol_section:section});
    }catch(e){}
  }

  let tid;
  function toast(msg){
    const t=$("#k-toast"); t.textContent=msg; t.classList.add("on");
    clearTimeout(tid); tid=setTimeout(()=>t.classList.remove("on"),1500);
  }
  function copy(txt,label,section){
    const done=()=>{window.dispatchEvent(new CustomEvent("km-copy",{detail:{txt:txt,label:label,section:section}}));
      toast(label?"コピーしました　"+label:"コピーしました");
      track(label||txt.slice(0,20), section||"その他");
    };
    if(navigator.clipboard&&window.isSecureContext){
      navigator.clipboard.writeText(txt).then(done).catch(fb);
    } else fb();
    function fb(){
      const ta=document.createElement("textarea");
      ta.value=txt; ta.style.cssText="position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try{document.execCommand("copy");done();}catch(e){toast("コピーできませんでした。手動で選択してください");}
      ta.remove();
    }
  }

  /* ---------- 產生器 ---------- */
  const build=()=>TPL[tpl].f(conv($("#k-l1").value,FONTS[fnt]),$("#k-l2").value,$("#k-l3").value);
  function render(){
    const out=build();
    $("#k-pv").textContent=out;
    const n=Array.from(out).length;          // 避免補充平面字元被算成兩個
    const max=+$("#k-plat").value;
    $("#k-cnt").textContent=n;
    const m=$("#k-meter"), note=$("#k-note");
    if(!max){                                 // Dcard、LINE、FB 沒有短上限
      $("#k-max").textContent="文字";
      m.style.visibility="hidden";
      note.classList.remove("over");
      note.textContent="ここは文字数の上限がゆるいので、飾りを気にせず足せます。改行も1文字に数えます。";
      return;
    }
    m.style.visibility="visible";
    $("#k-max").textContent="/ "+max;
    m.querySelector("i").style.width=Math.min(100,n/max*100)+"%";
    m.classList.toggle("over",n>max);
    note.classList.toggle("over",n>max);
    note.textContent = n>max
      ? `${n-max} 文字オーバーで、このままでは保存できません。枠線を1行消すと約13文字減らせます。`
      : `あと ${max-n} 文字。改行も1文字に数えます。`;
  }
  function chipset(host,arr,get,set){
    arr.forEach((o,i)=>{
      const b=document.createElement("button");
      b.className="chip"; b.textContent=o.n; b.setAttribute("aria-pressed",i===get());
      b.onclick=()=>{set(i);host.querySelectorAll(".chip").forEach((x,j)=>x.setAttribute("aria-pressed",j===i));render();};
      host.appendChild(b);
    });
  }
  chipset($("#k-tpl"),TPL,()=>tpl,i=>tpl=i);
  chipset($("#k-fnt"),FONTS,()=>fnt,i=>fnt=i);
  ["#k-l1","#k-l2","#k-l3"].forEach(s=>$(s).addEventListener("input",render));
  $("#k-plat").addEventListener("change",render);
  $("#k-copy").onclick=()=>copy(build(),"まとめて整形","整形ジェネレーター");
  render();

  /* ---------- 組裝 ---------- */
  const body=$("#k-body"), nav=$("#k-nav");
  const secs=[{id:"sec-gen",t:"プロフィール作成・文字数カウント"}];
  const mk=(id,en,t,note)=>{
    const s=document.createElement("section"); s.id=id;
    s.innerHTML=`<div class="sec-en">${en}</div><h2>${t}</h2><p class="sec-note">${note}</p>`;
    body.appendChild(s); secs.push({id,t}); return s;
  };

  /* 兔兔合成器 */
  const mixSec=mk("sec-mix","BIG KAOMOJI","うさぎの大きい顔文字（AA）",
    "何かを持ったうさぎの大きい顔文字です。持たせるものを選ぶと18匹がまとめて持ちかえます。タップでコピー。");
  const emoWrap=document.createElement("div");
  emoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">持たせるもの</span><div class="emo-grid" id="k-emo"></div>`;
  mixSec.appendChild(emoWrap);
  const poseWrap=document.createElement("div");
  poseWrap.className="pose-grid"; poseWrap.id="k-pose";
  mixSec.appendChild(poseWrap);

  function drawMix(){
    $("#k-emo").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===emo));
    $("#k-pose").querySelectorAll(".pose").forEach((b,i)=>{
      b.querySelector("pre").textContent=POSES[i].f(EMOS[emo]);
    });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="emo"; b.textContent=e; b.title=e+" に替える";
    b.onclick=()=>{emo=i;drawMix();};
    $("#k-emo").appendChild(b);
  });
  POSES.forEach((p,i)=>{
    const b=document.createElement("button");
    b.className="pose"; b.title="タップしてコピー";
    b.innerHTML=`<pre></pre><span class="nm"></span>`;
    b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(POSES[i].f(EMOS[emo]),p.n,"AA-何か持ってるうさぎ");
    poseWrap.appendChild(b);
  });
  drawMix();

  /* 兔兔圖鑑：不拿東西、單純可愛的兔子 */
  const BUNNIES=[
    " ꒰\\_/꒱\n ꒰•ᵕ•꒱"," ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱"," ꒰\\_/꒱\n ꒰•﹏•꒱"," /꒱/꒱\n｡･×･꒱ ♡",
    " /꒱/꒱\n꒰-`д´-꒱"," /) /)\n(-`д´-)"," /) /) ♡\n*( ･×･)"," /) /)\n(>д<)",
    " /) /)\n(ฅ• . •ฅ)"," (\\_(\\\n(=･ω･)"," (\\＿(\\*゜\n (ÒㅅÓ)"," /) ＿ /)\n(ฅ・×･)ฅ",
    " (\\♚/)\n (ฅ×ฅ)"," (\\ ♚ /)\n(◍ ′⅄‵ ◍)"," (\\_(\\\n(; ›ω‹)"," (\\_(\\\n (•- •)",
    " /)/)\n( . .)"," /)/) (\\(\\\n( . .)(. . )"," (\\(\\\n( -.-)"," (\\_/)\n( •_•)",
    " {\\__/}\n ( • ᴗ•)"," (\\__ /)\n(⁎˃ᴗ˂⁎)◞♡"," (\\_/) (\\_/)\n( •×•)♡(•×• )"," ꒰\\_/꒱\n꒰ ˶• ᴗ •˶ ꒱"
  ];
  const bunSec=mk("sec-bunny","BUNNY","うさぎの顔文字（2行）",
    "何も持っていない、2行の小さなうさぎ。メッセージの最後やプロフィールにそっと添えるのにぴったりです。");
  const bunGrid=document.createElement("div");
  bunGrid.className="pose-grid";
  BUNNIES.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="pose"; btn.title="タップしてコピー";
    btn.style.minHeight="96px";
    btn.innerHTML=`<pre></pre>`;
    btn.querySelector("pre").textContent=b;
    btn.onclick=()=>copy(b,b.replace(/\s+/g," ").trim(),"AA-うさぎ図鑑");
    bunGrid.appendChild(btn);
  });
  bunSec.appendChild(bunGrid);
  /* 貓咪拿東西（2026-11-18）：跟兔兔一樣先選手上的東西 */
  const CATS=[{n:"定番ねこ",f:e=>` /\\_/\\\n( o.o )\n > ${e} <`},{n:"まるまる",f:e=>` ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ ${e}`},{n:"どうぞ",f:e=>` ∧,,,∧\n(  • · •  )\n/    づ${e}`},{n:"だっこ",f:e=>` ∧＿∧\n(=･ω･=)\n(っ${e}c)`},{n:"てれねこ",f:e=>` /\\_/\\\n( ˶•ᴗ•˶)\n/> ${e} <\\`},{n:"ねむねこ",f:e=>` /\\_/\\\n( -.- ) zZ\n > ${e} <`},{n:"ふたりで",f:e=>` /\\_/\\   /\\_/\\\n( o.o )${e}( o.o )`}];
  let catEmo=0;
  const catSec=mk("sec-cat","BIG CAT","ねこの大きい顔文字（AA）","持たせるものを選ぶと、下の7匹がまとめて切り替わります。タップでそのままコピー。");
  const catEmoWrap=document.createElement("div");
  catEmoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">持たせるもの</span><div class="emo-grid" id="k-cemo"></div>`;
  catSec.appendChild(catEmoWrap);
  const catGrid=document.createElement("div"); catGrid.className="pose-grid"; catSec.appendChild(catGrid);
  function drawCat(){
    document.querySelectorAll("#k-cemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===catEmo));
    catGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=CATS[i].f(EMOS[catEmo]); });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title=e+" に替える";
    b.onclick=()=>{catEmo=i;drawCat();}; document.getElementById("k-cemo").appendChild(b);
  });
  CATS.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="タップしてコピー";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(CATS[i].f(EMOS[catEmo]),p.n,"AA-何か持ってるねこ"); catGrid.appendChild(b);
  });
  drawCat();

  /* 點點貓咪、聖誕樹、星星與蝴蝶結（圖案資料在檔案最上面的 BIG） */
  bigGrid(catSec,"ja","cat","ねこのドット絵","タップしてコピー",(t,n)=>copy(t,n,"AA-ねこのドット絵"));
  const treeSec=mk("sec-xmas","CHRISTMAS TREE","クリスマスツリーのAA","ドットのツリーはストーリーの写真の上に、飾りつきツリーと星のツリーは LINE や投稿にぴったり。タップでそのままコピー。");
  bigGrid(treeSec,"ja","xmas","","タップしてコピー",(t,n)=>copy(t,n,"AA-クリスマスツリー"));
  const bigSec=mk("sec-big","STARS & BOWS","星・リボンのドット絵","星、流れ星、月、リボンを点で描いた大きめのAA。ストーリーの写真に重ねるのがおすすめです。幅のせまいトークでは、ミニサイズのほうが崩れにくいです。タップでコピー。");
  bigGrid(bigSec,"ja","star","星","タップしてコピー",(t,n)=>copy(t,n,"AA-星"));
  bigGrid(bigSec,"ja","bow","リボン","タップしてコピー",(t,n)=>copy(t,n,"AA-リボン"));
  sub(bigSec,"1行のリボン記号",["୨୧","⋈","꒰ ୨୧ ꒱","♡ ୨୧ ♡","‧₊˚ ୨୧ ˚₊‧","⋆｡˚ ୨୧ ˚｡⋆","ʚ🎀ɞ","·˚ 🎀 ˚·"],"リボン記号");

  /* dog 拿東西（2026-11-18） */
  const DOG=[{n:"定番いぬ",f:e=>`૮ ˶ᵔ ᵕ ᵔ˶ ა\n  /> ${e} >`},{n:"しばいぬ",f:e=>`▼・ᴥ・▼\n /> ${e} >`},{n:"たれみみ",f:e=>`U・ᴥ・U\n /> ${e} <\\`},{n:"しっぽふりふり",f:e=>`૮ ･ﻌ･ ა\n( ${e} )～♪`},{n:"ねむいぬ",f:e=>`૮ ˘ ﻌ ˘ ა zZ\n  /> ${e} >`},{n:"ふたりで",f:e=>`૮ ･ﻌ･ ა ${e} ૮ ･ﻌ･ ა`}];
  let dogEmo=0;
  const dogSec=mk("sec-dog","BIG DOG","犬の大きい顔文字（AA）","持たせるものを選ぶと、下の6匹がまとめて切り替わります。タップでそのままコピー。");
  const dogWrap=document.createElement("div");
  dogWrap.innerHTML=`<span class="lbl" style="margin-top:24px">持たせるもの</span><div class="emo-grid" id="k-demo"></div>`;
  dogSec.appendChild(dogWrap);
  const dogGrid=document.createElement("div"); dogGrid.className="pose-grid"; dogSec.appendChild(dogGrid);
  const draw_dog=()=>{
    document.querySelectorAll("#k-demo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===dogEmo));
    dogGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=DOG[i].f(EMOS[dogEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title=e+" に替える";
    b.onclick=()=>{dogEmo=i;draw_dog();}; document.getElementById("k-demo").appendChild(b);
  });
  DOG.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="タップしてコピー";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(DOG[i].f(EMOS[dogEmo]),p.n,"AA-何か持ってるいぬ"); dogGrid.appendChild(b);
  });
  draw_dog();

  { const lb=document.createElement("span"); lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent="1行の犬の顔文字"; dogSec.appendChild(lb);
    const g=grid(["U・ᴥ・U","૮ ・ﻌ・ა","໒・ﻌ・७","૮ – ﻌ–ა","૮ ˙ ﻌ˙ ა","▽・ᴥ・▽","૮ฅ・ﻌ・აฅ","｡:ﾟ૮ ˶ˆ ﻌ ˆ˶ ა ﾟ:｡","૮ ⚆ﻌ⚆ა"],false,"いぬの顔文字"); g.style.marginTop="10px"; dogSec.appendChild(g); }

  /* whale 拿東西（2026-11-18） */
  const WHALE=[{n:"定番くじら",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•`},{n:"しおふき",f:e=>`ㅤㅤㅤㅤㅤㅤ${e}\nㅤ\nㅤ\n•_________________•`},{n:"もぐもぐ",f:e=>`ㅤ\nㅤ\nㅤ\n•________${e}________•`},{n:"にっこり",f:e=>`ㅤ\nㅤ\nㅤ\n•‿‿‿‿‿‿‿‿‿‿‿‿‿•`},{n:"てれくじら",f:e=>`ㅤ\nㅤ\nㅤ\n˶•_______________•˶`},{n:"こくじら",f:e=>`ㅤ\n•_______•`},{n:"おいかけっこ",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•  ≋ ${e}`}];
  let whaleEmo=0;
  const whaleSec=mk("sec-whale","BIG WHALE","くじらの顔文字・吹き出しくじら","トークで送ると、吹き出しがくじらの大きな体に！上の空白は消されない見えない文字です。合わせるものを選んで、タップでコピー。");
  const whaleWrap=document.createElement("div");
  whaleWrap.innerHTML=`<span class="lbl" style="margin-top:24px">持たせるもの</span><div class="emo-grid" id="k-wemo"></div>`;
  whaleSec.appendChild(whaleWrap);
  const whaleGrid=document.createElement("div"); whaleGrid.className="pose-grid"; whaleSec.appendChild(whaleGrid);
  const draw_whale=()=>{
    document.querySelectorAll("#k-wemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===whaleEmo));
    whaleGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=WHALE[i].f(EMOS[whaleEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title=e+" に替える";
    b.onclick=()=>{whaleEmo=i;draw_whale();}; document.getElementById("k-wemo").appendChild(b);
  });
  WHALE.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="タップしてコピー";
    b.innerHTML=`<pre class="wh"></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(WHALE[i].f(EMOS[whaleEmo]),p.n,"AA-何か持ってるくじら"); whaleGrid.appendChild(b);
  });
  draw_whale();


  /* 表情組合器：眼睛 × 嘴巴 */
  const EYES=[
    ["ˊ","ˋ"],["ˇ","ˇ"],["⏑","⏑"],["´","｀"],
    ["◞","◟"],["◜","◝"],["◝","◜"],["¬","¬"],
    [".ܸ",".ܸ"],["◡","◡"],["_","_"],[".","."],
    ["•","•"],["•̀","•́"],["•́","•̀"],["߹","߹"],
    ["›","‹"],["^","^"],["⊳","⊲"],["՞","՞"],
    ["ಥ","ಥ"],["ᵒ̴̶̷̥́","ᵒ̴̶̷̣̥̀"],["⋆","⋆"],["ಠ","ಠ"],
    ["≧","≦"],["ꈍ","ꈍ"],["˃̶̤́","˂̶̤̀"],["ᴗ͈","ᴗ͈"],
    ["≻","≺"],["➤","◄"],["˃","˂"],["˃̵","˂̵"],
    ["=˃","˂="],["ˋ◔","◔ˊ"],["◕","◕"],["ㅇ","ㅇ"]
  ];
  const MOUTHS=["ᵕ","⤙","ᴖ","Ⱉ","△","࿁","ꕀ","‸",
                "༝","‿","⌓","⩊","⌑","｡","ㅁ","⇀",
                "ㅅ","֊","᎔","ᗜ","Д","³","ᯅ","ˬ",
                "▬","∩","ʌ","ᴥ","ω","ᗢ","▭","ᨓ"];
  let eye=12;
  const face=(i,m)=>"("+EYES[i][0]+m+EYES[i][1]+")";

  const faceSec=mk("sec-face","MIX A FACE","顔文字メーカー",
    "目を選ぶと、口ちがいの顔が32個ならびます。好きな顔をタップすればコピー完了。全部で1,152通り作れます。");
  const fWrap=document.createElement("div");
  fWrap.innerHTML=`<span class="lbl" style="margin-top:24px">目</span><div class="eye-grid" id="k-eye"></div>
                   <span class="lbl" style="margin-top:26px">口と組み合わせ　タップでコピー</span><div class="grid" id="k-face"></div>`;
  faceSec.appendChild(fWrap);

  function drawFace(){
    $("#k-eye").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===eye));
    $("#k-face").querySelectorAll("button").forEach((b,i)=>{
      const t=face(eye,MOUTHS[i]);
      b.textContent=t; b.onclick=()=>copy(t,t,"顔文字メーカー");
    });
  }
  EYES.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="eye"; b.textContent=e[0]+"　"+e[1]; b.title="この目にする";
    b.onclick=()=>{eye=i;drawFace();};
    $("#k-eye").appendChild(b);
  });
  MOUTHS.forEach(()=>{
    const b=document.createElement("button");
    b.className="cell"; b.title="タップしてコピー";
    $("#k-face").appendChild(b);
  });
  drawFace();

  /* 隱形空白
     U+3164 韓文填充、U+2800 點字空方都不被判定為空白字元，
     所以能通過 Instagram 的空白修剪。全形空白 U+3000 會被吃掉。 */
  const FILL="\u3164", BR="\u2800";
  const BLANKS=[
    {l:"ひとマス空白", v:FILL,                          d:"見えない文字として"},
    {l:"字下げ",     v:FILL.repeat(4),                d:"行頭に4マス空ける"},
    {l:"改行",   v:"\n"+FILL,                     d:"一番よく使う"},
    {l:"段落を空ける",   v:"\n"+FILL+"\n"+FILL,           d:"段落と段落の間に"},
    {l:"大きく空ける",   v:"\n"+FILL+"\n"+FILL+"\n"+FILL, d:"最後のハッシュタグを隠す"},
    {l:"点字の空白", v:BR,                            d:"予備。アプリによってはこちらが安定"},
    {l:"点字の改行", v:"\n"+BR,                       d:"通常の空白が消される時に"},
    {l:"ゼロ幅スペース", v:"\u200B",                      d:"幅ゼロ。長いURLを区切る時に"}
  ];
  const blankSec=mk("sec-blank","INVISIBLE","見えない空白（改行用）",
    "Instagram、Facebook、Threads は、投稿の先頭や連続した空行を自動で消してしまうので、Enter で空けた段落がくっついてしまいます。そこで「空白に見えるけれど、システムは空白と判定しない文字」を入れます。3つのSNSすべてで使えます。X や LINE ではふだん不要ですが、細かく整えたい時にも便利です。");
  const bg2=document.createElement("div");
  bg2.className="grid wide";
  BLANKS.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="cell blank-cell";
    btn.innerHTML=`<span class="bl-l"></span><span class="bl-d"></span>`;
    btn.querySelector(".bl-l").textContent=b.l;
    btn.querySelector(".bl-d").textContent=b.d;
    btn.title="タップしてコピー（コピーされるのは見えない文字です）";
    btn.onclick=()=>copy(b.v,b.l,"見えない空白");
    bg2.appendChild(btn);
  });
  blankSec.appendChild(bg2);
  const guide=document.createElement("div");
  guide.className="guide";
  guide.innerHTML=`<div class="g-title">使い方</div>
    <ol><li>上の「改行」をタップしてコピーします。</li>
    <li>Instagram、Facebook、Threads の入力欄に戻り、改行したい位置に貼り付けます。</li>
    <li>もっと空けたい時は2回貼るか、「段落を空ける」を使います。</li>
    <li>全体を整えてから投稿します。投稿済みでも、編集画面で同じように貼れます。</li></ol>
    <div class="g-title">注意すること</div>
    <ul><li>見えなくても文字数に数えられます。プロフィールは150文字までなので、「段落を空ける」を3回使うと20文字近く減ります。</li>
    <li>読み上げソフトでは変な音で読まれたり、飛ばされたりすることがあります。使いすぎるとアクセシビリティに影響します。</li>
    <li>貼っても消える時は「点字の改行」を試してください。アプリによって残りやすい文字が違います。</li>
    <li>X や LINE は改行が消えにくいので、ふつうは Enter だけで大丈夫です。</li></ul>`;
  blankSec.appendChild(guide);

  /* 符號與顏文字 */
  function grid(items,wide,section){
    const g=document.createElement("div");
    g.className="grid"+(wide?" wide":"");
    items.forEach(it=>{
      const b=document.createElement("button");
      b.className="cell"+(it.includes("\n")?" art":"");
      b.textContent=it; b.title="タップしてコピー";
      b.onclick=()=>copy(it,it.replace(/\s+/g," ").trim(),section);
      g.appendChild(b);
    });
    return g;
  }
  function sub(s,label,items,section){
    const lb=document.createElement("span");
    lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent=label;
    s.appendChild(lb);
    const g=grid(items,true,section); g.style.marginTop="10px";
    s.appendChild(g);
  }
  let fontDone=false;
  function addFont(){
    if(fontDone) return; fontDone=true;
    const fs=mk("sec-font","FONT",FONT_T,FONT_N);
    const f=document.createElement("div");
    f.innerHTML=`<div class="field" style="margin-top:24px;max-width:340px"><input type="text" id="k-fin" value="hiyori" maxlength="30" placeholder="英字か数字を入力"></div><div id="k-fout"></div>`;
    fs.appendChild(f);
  }
  let moodSec=null;
  DATA.forEach(d=>{
    if(FONT_AT && d.id===FONT_AT) addFont();

    /* 情境顏文字：十三類收進同一區，點開才展開，手機不用滑那麼長 */
    if(MOODS.includes(d.id)){
      if(!moodSec) moodSec=mk("sec-mood","MOODS","気持ち別の顔文字","泣く、照れる、笑う、おじぎ、もぐもぐなど17種類。開いてタップするだけでコピーできます。");
      const det=document.createElement("details"); det.className="mood";
      const sm=document.createElement("summary");
      sm.innerHTML=`<span class="m-t"></span><span class="m-s"></span><span class="m-p"></span>`;
      sm.querySelector(".m-t").textContent=d.t;
      sm.querySelector(".m-s").textContent=d.s;
      sm.querySelector(".m-p").textContent=d.items.slice(0,2).join("　");
      det.appendChild(sm);
      const g=grid(d.items,false,d.ga||d.t); g.style.marginTop="14px";
      det.appendChild(g);
      moodSec.appendChild(det);
      return;
    }

    const s=mk("sec-"+d.id,d.en,d.t,d.s);
    s.appendChild(grid(d.items,d.wide,d.ga||d.t));
    if(d.risky) sub(s,"人気のデザイン　一部のAndroidでは四角（□）になることがあるので、貼る前に確認してください",d.risky,d.t+"-スタイル系");
    (d.more||[]).forEach(m=>sub(s,m.lbl,m.items,d.t+"-"+m.tag));
    if(d.link){
      const a=document.createElement("a");
      a.className="xlink"; a.href=d.link.href; a.textContent=d.link.text+"　→";
      s.appendChild(a);
    }
  });
  addFont();

  function renderFonts(){
    const v=$("#k-fin").value||"hiyori";
    const out=$("#k-fout"); out.innerHTML="";
    const row=(name,txt)=>{
      const r=document.createElement("button");
      r.className="font-row";
      r.innerHTML=`<b>${name}</b><span></span><em>COPY</em>`;
      r.querySelector("span").textContent=txt;
      r.onclick=()=>copy(txt,name,"英字の特殊フォント");
      out.appendChild(r);
    };
    FONTS.slice(1).forEach(f=>row(f.n,conv(v,f)));
    [["取り消し線","\u0336"],["下線","\u0332"]].forEach(([n,c])=>row(n,[...v].map(ch=>ch+c).join("")));
  }
  $("#k-fin").addEventListener("input",renderFonts);
  renderFonts();

  /* 版面順序：八成以上的搜尋是衝著大型顏文字來的，所以兔兔放最前面；
     排版產生器只有少數人用，移到表情組合器之後。 */
  const genSec=document.getElementById("sec-gen"), afterSec=document.getElementById("sec-face"), blankSec2=document.getElementById("sec-blank");
  /* 愛心與心情分類是當地最常搜的，移到表情組合器前面 */
  if(afterSec&&document.getElementById("sec-mood")) afterSec.before(document.getElementById("sec-mood"));
  if(genSec&&afterSec){ afterSec.after(genSec); genSec.style.paddingTop=""; if(blankSec2) genSec.after(blankSec2); }
  
  /* 先選喜歡的動物（2026-11-18）：選到的動物排最前面，其他依序往後；記在這台裝置，網址 ?a=cat 也可以指定 */
  const GROUPS={bunny:["sec-mix","sec-bunny"],cat:["sec-cat","sec-animal"],dog:["sec-dog"],whale:["sec-whale"]};
  const ORDER=["cat","bunny","dog","whale"];
  const pick=document.createElement("div"); pick.className="pick"; pick.id="km-pick";
  pick.innerHTML=`<p class="pick-q">どの動物が好き？</p><p class="pick-s">選ぶとその動物の顔文字がいちばん上に。次に開いた時も覚えています。</p><div class="pick-row" role="group" aria-label="どの動物が好き？"><button type="button" data-a="cat"><b>🐱</b><span>ねこ</span></button><button type="button" data-a="bunny"><b>🐰</b><span>うさぎ</span></button><button type="button" data-a="dog"><b>🐶</b><span>いぬ</span></button><button type="button" data-a="whale"><b>🐳</b><span>くじら</span></button></div>`;
  body.before(pick);
  function buildNav(){
    nav.innerHTML="";
    secs.forEach(s=>{
      const b=document.createElement("button");
      b.textContent=s.t;
      b.onclick=()=>document.getElementById(s.id).scrollIntoView({behavior:"smooth",block:"start"});
      nav.appendChild(b);
    });
  }
  function sortSecs(){ secs.sort((x,y)=>document.getElementById(x.id).compareDocumentPosition(document.getElementById(y.id))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1); }
  function setAnimal(a,user){
    if(!GROUPS[a]) a="cat";
    const seq=[a].concat(ORDER.filter(x=>x!==a)).flatMap(x=>GROUPS[x]).map(id=>document.getElementById(id)).filter(Boolean);
    for(let i=seq.length-1;i>=0;i--) body.prepend(seq[i]);
    placeBig(seq,bigSec,treeSec);
    pick.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===a));
    sortSecs(); buildNav();
    if(user){
      try{localStorage.setItem("km-animal",a);}catch(e){}
      try{ if(window.gtag) gtag("event","kao_animal",{option:a}); }catch(e){}
      document.getElementById(GROUPS[a][0]).scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
  pick.querySelectorAll("button").forEach(b=>b.onclick=()=>setAnimal(b.dataset.a,true));
  let first="bunny";
  try{ first=new URLSearchParams(location.search).get("a")||localStorage.getItem("km-animal")||"cat"; }catch(e){}
  setAnimal(first,false);

  /* 導覽：buildNav() 在上面的動物選擇裡 */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const i=secs.findIndex(s=>s.id===e.target.id);
        nav.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",j===i));
      }
    });
  },{rootMargin:"-15% 0px -75% 0px"});
  secs.forEach(s=>io.observe(document.getElementById(s.id)));
},
es:function(){
  const $=s=>document.querySelector(s);

  
  /* ---------- 頁面設定 ---------- */
  const PAGE="ES";            // 子頁代號，GA 的區塊名稱會加上這個前綴；主頁留空以延續既有數據
  const FONT_AT="read";     // 特殊字型區塊插在哪個分類之前；空字串＝放在最後
  const FONT_T="Letras bonitas para Instagram";
  const FONT_N="Escribe tu nombre o una frase y copia el estilo que más te guste. Solo cambian las letras de la A a la Z y los números: la ñ y las vocales con tilde se quedan normales. En Instagram funcionan en el campo «Nombre», no en el nombre de usuario.";
  const MOODS=["read","ask","sorry","tired","happy","thanks","angry","shy","cry","speechless","sleep","eat","go"];

  /* ---------- 字型對照表（每組須為 62 字：26+26+10） ---------- */
  const U="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const UA=[...U];
  const FONTS=[
    {n:"Normal",  m:null},
    {n:"Cursiva",  m:"𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃0123456789"},
    {n:"Itálica",  m:"𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧0123456789"},
    {n:"Negrita",  m:"𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"},
    {n:"Hueca",  m:"𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"},
    {n:"Gótica",  m:"𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟0123456789"},
    {n:"Versalitas",m:"ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ0123456789"},
    {n:"Círculos",  m:"ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ⓪①②③④⑤⑥⑦⑧⑨"},
    {n:"Cuadros",  m:"🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉0123456789"},
    {n:"Ancha",  m:"ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ０１２３４５６７８９"},
    {n:"Mini",  m:"ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹"}
  ];
  const conv=(t,f)=>{if(!f.m)return t;const M=[...f.m];return [...t].map(c=>{const i=UA.indexOf(c);return i<0?c:M[i];}).join("");};

  /* ---------- 版型 ---------- */
  const TPL=[
    {n:"Lazo", f:(a,b,c)=>`୨୧ ${a} ୨୧\n${b}\n${c}`},
    {n:"Polvo de estrellas", f:(a,b,c)=>`‧₊˚ ${a} ˚₊‧\n✧ ${b}\n${c} ⋆`},
    {n:"Separador", f:(a,b,c)=>`${a}\n୨୧┈┈┈┈┈୨୧\n${b}\n${c}`},
    {n:"Corazones", f:(a,b,c)=>`♡ ${a}\n⸝⸝ ${b} ⸝⸝\n${c} ♡`},
    {n:"Sencillo", f:(a,b,c)=>`${a}\n· ${b} ·\n${c}`},
    {n:"Flores", f:(a,b,c)=>`ꕥ ${a} ꕥ\n${b}\n✿ ${c}`},
    {n:"Café", f:(a,b,c)=>`${a}\n☕ ${b}\n୨୧⌒⌒⌒⌒୨୧\n${c}`},
    {n:"Colgante", f:(a,b,c)=>`${a}\n　⌇\n${b}\n　⌇\n${c}`},
    {n:"Música", f:(a,b,c)=>`♪ ${a}\n${b}\n${c} ♫`}
  ];
  let tpl=0, fnt=1;

  /* ---------- 兔兔圖 ----------
     台日韓網路社群流傳的兔子顏文字，{E} 為手上物品的插入點       */
  const POSES=[
    {n:"Clásico",   f:e=>` (\\_/)\n( •_•)\n/> ${e} >`},
    {n:"Orejas largas", f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} <\\`},
    {n:"Toma, es para ti", f:e=>`  {\\__/}\n  ( • - •)\nc /> ${e} >`},
    {n:"Ojos brillantes", f:e=>`  {\\__/}\n (⌯¤̴̶̷̀ω¤̴̶̷́)\nc />　　> ${e}`},
    {n:"Angelito", f:e=>`  {\\_/}\n  (*ˊᵕˋ)\n*ଘ/ ੭${e}੭*✩‧₊˚`},
    {n:"Besito", f:e=>` (\\_(\\\n (๑´³\`) ෆ\n /> ${e} >`},
    {n:"Muy feliz", f:e=>` (\\__ /)\n (⁎˃ᴗ˂⁎)◞♡\n />  ${e} <\\`},
    {n:"¿Jugamos?", f:e=>` {\\___/}\n (๑❛ᴗ❛๑)\nc / >${e}>`},
    {n:"¡Ay, no!", f:e=>`  {\\__/}\n꜆꜄꜆( ´O\`)꜆꜄꜆\n  < ${e} <\\ ɔ`},
    {n:"Susto", f:e=>` {\\__/}\nΣ(ʘ△ʘ)|||\n  <${e}<\\ ɔ`},
    {n:"En shock", f:e=>` (\\___/)\n (◔ д◔)\nc /> ${e} >`},
    {n:"Enojado", f:e=>` /) /)\n(-\`д´-)\n /> ${e} >`},
    {n:"Patitas", f:e=>`  /) /)\n(ฅ• . •ฅ)\n /> ${e} >`},
    {n:"Tímido", f:e=>` (\\_(\\\n (; ›ω‹)\n /> ${e} >`},
    {n:"Con corona", f:e=>` (\\ ♚ /)\n (ฅ×ฅ)\n /> ${e} >`},
    {n:"Carita redonda", f:e=>` ꒰\\_/꒱\n ꒰•ᵕ•꒱\n /> ${e} >`},
    {n:"Ojitos felices", f:e=>` ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱\n /> ${e} >`},
    {n:"Juntos", f:e=>` (\\_/) (\\_/)\n( •×•)${e}(•×• )`}
  ];
  const EMOS=[
    "♥️","🎁","💌","✨","🌙","⭐","🔥","☂️","🎀","🫧",
    "☕","🧉","🧋","🍷","🍺","🌮","🥂","🍾","🥤","🍹",
    "🍰","🎂","🍪","🍩","🍫","🥑","🍓","🍎","🍌","🥐",
    "🍞","🍟","🌭","🍕","🌶️","📚","📖","⚽","🎮","📓",
    "✏️","🎉","🧶","🌵","🎄","✈️","🧳","📷","🎧","🌸"
  ];
  let emo=0;

  /* ---------- 符號資料 ---------- */
  const DATA=[
    {id:"border", en:"DIVIDERS", t:"Separadores y bordes bonitos", s:"Para enmarcar una frase o separar párrafos en tu bio, tus historias o tus publicaciones. Un separador completo ocupa unos 13 caracteres, así que revisa cuántos te quedan.", wide:1, items:[
      "୨୧┈┈┈┈┈┈┈┈┈୨୧","୨୧⌒⌒⌒⌒⌒⌒⌒⌒୨୧","ꔫ･–･ꔫ･–･ꔫ･–･ꔫ","･･⋈･-･･–･⋈･-･･–･⋈･･",
      "∴∵∴ ୨୧ ∴∵∴ ୨୧ ∴∵∴","꙳✧˖°⌖꙳✧˖°⌖꙳✧˖°⌖꙳","╭┈┈┈┈┈┈┈┈┈╮","╰┈┈┈┈┈┈┈┈┈╯",
      "✿ ⋆ ✿ ⋆ ✿ ⋆ ✿","♡ ⋆｡˚ ♡ ⋆｡˚ ♡","‧₊˚ ✧ ˚₊‧ ✧ ‧₊˚","─── ⋆⋅☆⋅⋆ ───",
      "꒰ ꒱ ꒰ ꒱ ꒰ ꒱","˚ · . ˚ · . ˚ · .","▸▸▸▸▸▸▸▸▸","━━━━━━━━━",
      "⋆ ˚｡⋆୨୧˚ ⋆ ˚｡⋆","·˚ ༘ ⋆｡˚ ⋆｡˚ ༘ ·","♪♫*•♪♪♫*•♪♫*•♪","˚₊‧ ✩ ‧₊˚ ✩ ‧₊˚"
    ]},
    {id:"story", en:"STORY", t:"Decoraciones para historias", s:"Ponlas arriba o abajo del texto, en una esquina de la foto o al inicio de la descripción. Se copian completas.", wide:1, items:[
      "✩ ♬ ₊.🎧⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","✩ ♬ ₊.⋆☾⋆⁺₊✧ *ੈ✩‧₊˚","₊·.°.⋆🫧•˚₊‧⋆.","⋆｡☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆",
      "⋆.˚✮🎧✮˚.⋆","₊·.°.⋆✮⋆.°.‧₊","๋࣭ ⭑⚝๋࣭ ⭑⚝","⫘⫘⫘⫘⫘⫘"
    ], risky:[
      "⋆.𐙚 ̊. ⋆˚𝜗𝜚˚⋆ 𝜗ৎ ^ྀི","୨ৎ ⋆𐙚 ̊. ⋆⑅°₊ ⋆౨ৎ°⟡˖ ࣪",".˚₊⊹♡ ♫ ⋅˚₊‧ 𐙚 ‧₊˚ ⋅","⋅°₊ • ୨୧ ‧₊° ⋅  𓆝 𓆟 𓆞 𓆝 𓆟",
      "𓆉𓆝 𓆟 𓆞 𓆝 𓆟𓇼","⊹ ࣪ ﹏𓊝﹏𓂁﹏⊹ ࣪ ˖","🫧𓇼𓏲*ੈ✩·🐚ᝰ.ᐟ","✮ ⋆ ˚｡𖦹 ⋆｡°✩",
      "ִׄ˚ • 𖥔 ࣪˖ ⭑ ₊ ⭒ *ೃ༄"
    ]},
    {id:"star", en:"STARS", t:"Símbolos de estrellas y brillitos", s:"Con uno o dos al final de la frase basta.", items:[
      "★","☆","✦","✧","⋆","✩","✪","✫",
      "✬","✭","✮","✯","✰","⍟","࿐","˚₊·",
      "⁺˖","⊹","✵","✶","✷","✸","❋","✺",
      "｡･:*:･ﾟ★","˚ ✦","⋆｡°✩","· ˚ ✧","༄˖°","꙳","☄","⭑"
    ]},
    {id:"deco", en:"ORNAMENTS", t:"Símbolos de corazones y flores", s:"El adorno que menos ocupa: casi siempre es un solo carácter.", items:[
      "♡","♥","❤︎","ღ","꒰ ♡ ꒱","⸝⸝ ♡ ⸝⸝","♡̶","♡⃛",
      "ෆ","❥","♡*｡","˗ˏˋ ♡ ˎˊ˗","✿","❀","ꕥ","❁",
      "✾","♧","☘","༄","☾","☁︎","៚","⌇",
      "ᐝ","ᰔ","𖤣","⑅","◞♡","♡‧₊˚","⋆⑅˚₊","꒰♡꒱"
    ]},
    {id:"bracket", en:"BRACKETS", t:"Corchetes y marcos", s:"Para encerrar un título o una categoría.", items:[
      "꒰ ꒱","「 」","『 』","【 】","〔 〕","〖 〗","《 》","〈 〉",
      "≡ ≡","༺ ༻","꧁ ꧂","⟢ ⟣","⌜ ⌝","⌞ ⌟","▛ ▟","┌ ┐"
    ]},
    {id:"music", en:"MUSIC", t:"Símbolos de notas musicales", s:"Para playlists, letras de canciones o lo que estás escuchando. Los últimos ocho son los que están de moda: se ven bien en iPhone, pero en algunos Android aparecen como cuadritos. Revísalos antes de publicar.", items:[
      "♪","♫","♬","♩","♭","♮","♯","🎵",
      "🎶","🎼","🎧","🎤","🎸","🎹","🥁","🎺",
      "♪♫","♫♪","♪⋆","✧♬","˚♪ ₊","♫*•","♪~","･ﾟ♪",
      "୨♪୧","⌒♪⌒","♪♪♪","˖♬°","♩‧₊˚","₊˚♪","♬⋆｡˚","˚♫₊·",
      "ᕷ˖°♪.¸","¸♬•*✩","¨*•.♫","⸝♬ ͟͟͞͞➳❥⁎",
      "♪ .⩇⩇:⩇⩇","ıllıılıılı ♫♪ ༘⋆","˖ ࣪⊹♫⸝⸝꙳","🎧𖥦 ♪ ༘",
      "♪ 𓂃 𓈒𓏸","♪⨾ 𓂃 ࣪⋆","၊၊||၊ ♪⊹","♪⨾ ᡣ𐭩"
    ]},
    {id:"number", en:"NUMBERS", t:"Números en círculo", s:"Para listas, pasos o reglas: en círculo, rellenos, entre paréntesis, romanos y más.", items:[
      "①","②","③","④","⑤","⑥","⑦","⑧","⑨","⑩",
      "⓵","⓶","⓷","⓸","⓹","⓺","⓻","⓼","⓽","⓾",
      "❶","❷","❸","❹","❺","❻","❼","❽","❾","❿",
      "⑴","⑵","⑶","⑷","⑸","⑹","⑺","⑻","⑼","⑽",
      "⒈","⒉","⒊","⒋","⒌","⒍","⒎","⒏","⒐","⒑",
      "🄁","🄂","🄃","🄄","🄅","🄆","🄇","🄈","🄉","🄊",
      "Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ",
      "㊀","㊁","㊂","㊃","㊄","㊅","㊆","㊇","㊈","㊉"
    ]},
    {id:"dot", en:"DOTS & LINES", t:"Puntos, líneas y figuras", s:"Para listas, fechas u horarios.", items:[
      "·","•","◦","‧","⋅","∙","◌","○",
      "▪︎","▫︎","◆","◇","▸","▹","➤","→",
      "︙","⋮","│","┊","┆","╎","⌁","〰"
    ]},
    {id:"read", en:"AWKWARD", t:"Me dejó en visto", s:"Incómodo, esperando respuesta", items:[
      "(´・ω・｀)","(・_・;)","( ˘•ω•˘ )","(；´д｀)","(．．;)","(´-ω-｀)","( ˇωˇ )","(・∀・;)"
    ]},
    {id:"ask", en:"PLEASE", t:"Porfis", s:"Para pedir un favor", items:[
      "(＞人＜;)","(っ˘ω˘ς )","(人◕‿◕)","(´･ω･｀)ﾉ","(つ✧ω✧)つ","(๑•̀ㅂ•́)ﾉ","(人´∀｀)","( ˘ ³˘)♡"
    ]},
    {id:"sorry", en:"SORRY", t:"Perdón", s:"Lo siento, fue mi culpa", items:[
      "m(_ _)m","<(_ _)>","(*_ _)人","(⌒_⌒;)","(´；ω；｀)","(・_・;)ゞ","ｍ(￣ ￣)ｍ","(＿ ＿*)"
    ]},
    {id:"tired", en:"EXHAUSTED", t:"Ya no puedo más", s:"Cansancio, flojera, mente en blanco", items:[
      "(´-ω-｀)","( ˘_˘ )","_(:3」∠)_","(=____=)","(＿ ＿)zzz","( ×ω× )","(￣ω￣;)","o(_ _)o"
    ]},
    {id:"happy", en:"JOY", t:"¡Qué emoción!", s:"Feliz, de fiesta", items:[
      "(≧▽≦)","٩(◕‿◕)۶","＼(^o^)／","(๑>ᴗ<๑)","ヽ(´▽｀)/","(*^▽^*)","♪(´▽｀)","o(≧∀≦)o"
    ]},
    {id:"thanks", en:"THANK YOU", t:"Mil gracias", s:"Con cariño", items:[
      "(*´꒳｀*)","(ღ˘⌣˘ღ)","(´｡• ᵕ •｡｀)","(o´∀｀o)","♡( ◡‿◡ )","(*ᴗ͈ˬᴗ͈)","( ´ ▽ ` )ﾉ","(⁄ ⁄•⁄ω⁄•⁄ ⁄)"
    ]},
    {id:"angry", en:"ANNOYED", t:"Enojo tierno", s:"De malas, haciendo berrinche", items:[
      "(｀^´)","(・`ω´・)","(¬､¬)","(＃`д´)","(｀ε´)","(╬ Ò﹏Ó)","ヽ(`Д´)ﾉ","(╯°□°）╯︵ ┻━┻"
    ]},
    {id:"shy", en:"BLUSH", t:"Qué pena", s:"Sonrojo, timidez", items:[
      "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)","(*/ω＼*)","(〃▽〃)","(♡ω♡ )","(*ﾉ▽ﾉ)","(´,,•ω•,,)♡","(///▽///)","(⁄ ⁄◕⁄ω⁄◕⁄ ⁄)"
    ]},
    {id:"cry", en:"TEARS", t:"Con ganas de llorar", s:"Triste, con el corazón roto", items:[
      "(ಥ﹏ಥ)","(｡•́︿•̀｡)","(´；ω；｀)","(╥﹏╥)","(っ˘̩╭╮˘̩)っ","ﾟ(つд｀)ﾟ","(个_个)","(TдT)"
    ]},
    {id:"speechless", en:"SPEECHLESS", t:"Sin palabras", s:"En serio…, no sé qué decir", items:[
      "¯\\_(ツ)_/¯","(¬_¬)","( ˙-˙ )","(・_・)","( ಠ ʖ̯ ಠ)","(-_-;)","(￣▽￣)\"","(・∀・)"
    ]},
    {id:"sleep", en:"GOOD NIGHT", t:"Buenos días y buenas noches", s:"Sueño, saludos", items:[
      "(´-ω-｀)zZ","(∪｡∪)｡｡｡zzz","( ˘ω˘ )ｽﾔｧ","(=˘ω˘=)","(-, - )~zZ","☆.｡.:*(*´꒳｀*)","(u_u)","(o´ω｀o)ﾉ"
    ]},
    {id:"eat", en:"CAFE", t:"Cafecito y antojos", s:"Comer, beber, merendar", items:[
      "(っ˘ڡ˘ς)","( ˘ ³˘)☕","（｀・ω・´）旦","( ￣▽￣)旦~~","٩(๑´3｀๑)۶","(*´ч｀*)","☕(๑´ڡ｀๑)","(๑´ㅂ｀๑)"
    ]},
    {id:"go", en:"CHEER UP", t:"¡Tú puedes!", s:"Ánimo, échale ganas", items:[
      "(๑•̀ㅂ•́)و✧","٩( 'ω' )و","(ง •̀_•́)ง","o(*￣▽￣*)ブ","(ﾉ>ω<)ﾉ","＼(๑❛ᴗ❛๑)⁄","(*•̀ᴗ•́*)و","ᕦ(ò_óˇ)ᕤ"
    ]},
    {id:"animal", en:"CREATURES", t:"Gatos y otros animales", s:"Gatos, perros, osos, pájaros, peces y pingüinos hechos con paréntesis y signos.", wide:1, items:[
      " /\\_/\\\n( o.o )\n > ^ <"," ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ"," ∧,,,∧\n( ̳• · • ̳)\n/    づ♡","(=^･ω･^=)","(=^･ｪ･^=)","ฅ(^•ω•^ฅ)","ฅ^•ﻌ•^ฅ","/ᐠ｡ꞈ｡ᐟ\\","≽^•⩊•^≼","(=①ω①=)","(=`ω´=)",
      "ʕ•ᴥ•ʔ","ʕ ᵔᴥᵔ ʔ","ʕ·ᴥ·ʔ","ʕ￫ᴥ￩ʔ","ʕ；•`ᴥ•´ʔ","ʕ•ᴥ•ʔﾉ♡","U^ェ^U","▽･ω･▽",
      "ᐡ ᐧ ﻌ ᐧ ᐡ","૮ ˶ᵔ ᵕ ᵔ˶ ა","(・θ・)","(･ө･)","ᕕ( ᐛ )ᕗ","(๑･ө･๑)","＜(￣︶￣)＞","(・_・)ゞ",
      ">°))))彡","ϵ( 'Θ' )϶","><(((*>","≧🐟≦","(°ㅅ°)","ˏ₍•ɞ•₎ˎ","(｡･ω･｡)","(＾• ω •＾)",
      "( ˘ ³˘)","(・ω・)ﾉ","ʕ￫ᴥ￩ʔ♡","(=ﾟωﾟ)ﾉ","(ↀᴥↀ)","(ΦωΦ)","(ф ω ф)","(=✧ω✧=)"
    ]}
  ];

  /* ---------- 複製 ---------- */
  /* 複製事件追蹤：對複製工具來說，「複製」才是真正的成功指標。
     沒有這行，GA 只看得到停留時間，分不出「找到了就走」和「找不到就走」。 */
  function track(item,section){
    if(PAGE) section=PAGE+"-"+section;
    try{
      if(window.gtag) gtag("event","copy_symbol",{symbol_item:item,symbol_section:section});
      if(window.dataLayer) window.dataLayer.push({event:"copy_symbol",symbol_item:item,symbol_section:section});
    }catch(e){}
  }

  let tid;
  function toast(msg){
    const t=$("#k-toast"); t.textContent=msg; t.classList.add("on");
    clearTimeout(tid); tid=setTimeout(()=>t.classList.remove("on"),1500);
  }
  function copy(txt,label,section){
    const done=()=>{window.dispatchEvent(new CustomEvent("km-copy",{detail:{txt:txt,label:label,section:section}}));
      toast(label?"Copiado　"+label:"Copiado");
      track(label||txt.slice(0,20), section||"Otro");
    };
    if(navigator.clipboard&&window.isSecureContext){
      navigator.clipboard.writeText(txt).then(done).catch(fb);
    } else fb();
    function fb(){
      const ta=document.createElement("textarea");
      ta.value=txt; ta.style.cssText="position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try{document.execCommand("copy");done();}catch(e){toast("No se pudo copiar. Selecciónalo a mano");}
      ta.remove();
    }
  }

  /* ---------- 產生器 ---------- */
  const build=()=>TPL[tpl].f(conv($("#k-l1").value,FONTS[fnt]),$("#k-l2").value,$("#k-l3").value);
  function render(){
    const out=build();
    $("#k-pv").textContent=out;
    const n=Array.from(out).length;          // 避免補充平面字元被算成兩個
    const max=+$("#k-plat").value;
    $("#k-cnt").textContent=n;
    const m=$("#k-meter"), note=$("#k-note");
    if(!max){                                 // Dcard、LINE、FB 沒有短上限
      $("#k-max").textContent="caracteres";
      m.style.visibility="hidden";
      note.classList.remove("over");
      note.textContent="Aquí el límite es muy amplio: decora con libertad. Los saltos de línea también cuentan.";
      return;
    }
    m.style.visibility="visible";
    $("#k-max").textContent="/ "+max;
    m.querySelector("i").style.width=Math.min(100,n/max*100)+"%";
    m.classList.toggle("over",n>max);
    note.classList.toggle("over",n>max);
    note.textContent = n>max
      ? `Te pasaste por ${n-max}. Si quitas un separador recuperas unos 13 caracteres.`
      : `Te quedan ${max-n} caracteres. Los saltos de línea también cuentan.`;
  }
  function chipset(host,arr,get,set){
    arr.forEach((o,i)=>{
      const b=document.createElement("button");
      b.className="chip"; b.textContent=o.n; b.setAttribute("aria-pressed",i===get());
      b.onclick=()=>{set(i);host.querySelectorAll(".chip").forEach((x,j)=>x.setAttribute("aria-pressed",j===i));render();};
      host.appendChild(b);
    });
  }
  chipset($("#k-tpl"),TPL,()=>tpl,i=>tpl=i);
  chipset($("#k-fnt"),FONTS,()=>fnt,i=>fnt=i);
  ["#k-l1","#k-l2","#k-l3"].forEach(s=>$(s).addEventListener("input",render));
  $("#k-plat").addEventListener("change",render);
  $("#k-copy").onclick=()=>copy(build(),"Bio completa","Bio");
  render();

  /* ---------- 組裝 ---------- */
  const body=$("#k-body"), nav=$("#k-nav");
  const secs=[{id:"sec-gen",t:"Bio de Instagram con contador"}];
  const mk=(id,en,t,note)=>{
    const s=document.createElement("section"); s.id=id;
    s.innerHTML=`<div class="sec-en">${en}</div><h2>${t}</h2><p class="sec-note">${note}</p>`;
    body.appendChild(s); secs.push({id,t}); return s;
  };

  /* 兔兔合成器 */
  const mixSec=mk("sec-mix","BIG KAOMOJI","Conejitos kaomoji con algo en las patitas",
    "Un corazón, un café, un taco… Elige qué sostiene y los 18 conejitos cambian a la vez. Toca el que te guste y ya está copiado.");
  const emoWrap=document.createElement("div");
  emoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">¿Qué sostiene?</span><div class="emo-grid" id="k-emo"></div>`;
  mixSec.appendChild(emoWrap);
  const poseWrap=document.createElement("div");
  poseWrap.className="pose-grid"; poseWrap.id="k-pose";
  mixSec.appendChild(poseWrap);

  function drawMix(){
    $("#k-emo").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===emo));
    $("#k-pose").querySelectorAll(".pose").forEach((b,i)=>{
      b.querySelector("pre").textContent=POSES[i].f(EMOS[emo]);
    });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="emo"; b.textContent=e; b.title="Poner "+e;
    b.onclick=()=>{emo=i;drawMix();};
    $("#k-emo").appendChild(b);
  });
  POSES.forEach((p,i)=>{
    const b=document.createElement("button");
    b.className="pose"; b.title="Toca para copiar";
    b.innerHTML=`<pre></pre><span class="nm"></span>`;
    b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(POSES[i].f(EMOS[emo]),p.n,"Conejitos con algo");
    poseWrap.appendChild(b);
  });
  drawMix();

  /* 兔兔圖鑑：不拿東西、單純可愛的兔子 */
  const BUNNIES=[
    " ꒰\\_/꒱\n ꒰•ᵕ•꒱"," ꒰\\⑅/꒱ ✧\n ꒰◔ᵕ◔꒱"," ꒰\\_/꒱\n ꒰•﹏•꒱"," /꒱/꒱\n｡･×･꒱ ♡",
    " /꒱/꒱\n꒰-`д´-꒱"," /) /)\n(-`д´-)"," /) /) ♡\n*( ･×･)"," /) /)\n(>д<)",
    " /) /)\n(ฅ• . •ฅ)"," (\\_(\\\n(=･ω･)"," (\\＿(\\*゜\n (ÒㅅÓ)"," /) ＿ /)\n(ฅ・×･)ฅ",
    " (\\♚/)\n (ฅ×ฅ)"," (\\ ♚ /)\n(◍ ′⅄‵ ◍)"," (\\_(\\\n(; ›ω‹)"," (\\_(\\\n (•- •)",
    " /)/)\n( . .)"," /)/) (\\(\\\n( . .)(. . )"," (\\(\\\n( -.-)"," (\\_/)\n( •_•)",
    " {\\__/}\n ( • ᴗ•)"," (\\__ /)\n(⁎˃ᴗ˂⁎)◞♡"," (\\_/) (\\_/)\n( •×•)♡(•×• )"," ꒰\\_/꒱\n꒰ ˶• ᴗ •˶ ꒱"
  ];
  const bunSec=mk("sec-bunny","BUNNY","Conejitos kaomoji sencillos",
    "Conejitos de dos líneas para cerrar un mensaje o empezar una publicación. Toca para copiar.");
  const bunGrid=document.createElement("div");
  bunGrid.className="pose-grid";
  BUNNIES.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="pose"; btn.title="Toca para copiar";
    btn.style.minHeight="96px";
    btn.innerHTML=`<pre></pre>`;
    btn.querySelector("pre").textContent=b;
    btn.onclick=()=>copy(b,b.replace(/\s+/g," ").trim(),"Conejitos sencillos");
    bunGrid.appendChild(btn);
  });
  bunSec.appendChild(bunGrid);
  /* 貓咪拿東西（2026-11-18）：跟兔兔一樣先選手上的東西 */
  const CATS=[{n:"Clásico",f:e=>` /\\_/\\\n( o.o )\n > ${e} <`},{n:"Hecho bolita",f:e=>` ╱|、\n(˚ˎ 。7\n |、˜〵\n じしˍ,)ノ ${e}`},{n:"Para ti",f:e=>` ∧,,,∧\n(  • · •  )\n/    づ${e}`},{n:"Abrazo",f:e=>` ∧＿∧\n(=･ω･=)\n(っ${e}c)`},{n:"Tímido",f:e=>` /\\_/\\\n( ˶•ᴗ•˶)\n/> ${e} <\\`},{n:"Con sueño",f:e=>` /\\_/\\\n( -.- ) zZ\n > ${e} <`},{n:"Juntos",f:e=>` /\\_/\\   /\\_/\\\n( o.o )${e}( o.o )`}];
  let catEmo=0;
  const catSec=mk("sec-cat","BIG CAT","Gatitos kaomoji con algo en las patitas","Elige qué sostiene y los siete gatitos cambian a la vez. Toca uno para copiarlo.");
  const catEmoWrap=document.createElement("div");
  catEmoWrap.innerHTML=`<span class="lbl" style="margin-top:24px">¿Qué sostiene?</span><div class="emo-grid" id="k-cemo"></div>`;
  catSec.appendChild(catEmoWrap);
  const catGrid=document.createElement("div"); catGrid.className="pose-grid"; catSec.appendChild(catGrid);
  function drawCat(){
    document.querySelectorAll("#k-cemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===catEmo));
    catGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=CATS[i].f(EMOS[catEmo]); });
  }
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Poner "+e;
    b.onclick=()=>{catEmo=i;drawCat();}; document.getElementById("k-cemo").appendChild(b);
  });
  CATS.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Toca para copiar";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(CATS[i].f(EMOS[catEmo]),p.n,"Gatitos con algo"); catGrid.appendChild(b);
  });
  drawCat();

  /* 點點貓咪、聖誕樹、星星與蝴蝶結（圖案資料在檔案最上面的 BIG） */
  bigGrid(catSec,"es","cat","Gatos con puntos","Toca para copiar",(t,n)=>copy(t,n,"Gatos con puntos"));
  const treeSec=mk("sec-xmas","CHRISTMAS TREE","Árbol de Navidad para copiar y pegar","Los árboles de puntos quedan bien sobre la foto de una historia. Los de esferas y estrellas, en chats y publicaciones. Toca para copiar.");
  bigGrid(treeSec,"es","xmas","","Toca para copiar",(t,n)=>copy(t,n,"Árbol de Navidad"));
  const bigSec=mk("sec-big","STARS & BOWS","Estrellas y lazos con puntos","Estrellas grandes, destellos, una luna y lazos coquette hechos con puntos. Quedan bien sobre las fotos de tus historias. En un chat angosto, los mini se deforman menos. Toca para copiar.");
  bigGrid(bigSec,"es","star","Estrellas","Toca para copiar",(t,n)=>copy(t,n,"Estrellas con puntos"));
  bigGrid(bigSec,"es","bow","Lazos","Toca para copiar",(t,n)=>copy(t,n,"Lazos con puntos"));
  sub(bigSec,"Símbolos de lazos en una línea",["୨୧","⋈","꒰ ୨୧ ꒱","♡ ୨୧ ♡","‧₊˚ ୨୧ ˚₊‧","⋆｡˚ ୨୧ ˚｡⋆","ʚ🎀ɞ","·˚ 🎀 ˚·"],"Símbolos de lazos");

  /* dog 拿東西（2026-11-18） */
  const DOG=[{n:"Clásico",f:e=>`૮ ˶ᵔ ᵕ ᵔ˶ ა\n  /> ${e} >`},{n:"Shiba",f:e=>`▼・ᴥ・▼\n /> ${e} >`},{n:"Orejas caídas",f:e=>`U・ᴥ・U\n /> ${e} <\\`},{n:"Moviendo la cola",f:e=>`૮ ･ﻌ･ ა\n( ${e} )～♪`},{n:"Con sueño",f:e=>`૮ ˘ ﻌ ˘ ა zZ\n  /> ${e} >`},{n:"Juntos",f:e=>`૮ ･ﻌ･ ა ${e} ૮ ･ﻌ･ ა`}];
  let dogEmo=0;
  const dogSec=mk("sec-dog","BIG DOG","Perritos kaomoji con algo en las patitas","Elige qué sostiene y los seis perritos cambian a la vez. Toca uno para copiarlo.");
  const dogWrap=document.createElement("div");
  dogWrap.innerHTML=`<span class="lbl" style="margin-top:24px">¿Qué sostiene?</span><div class="emo-grid" id="k-demo"></div>`;
  dogSec.appendChild(dogWrap);
  const dogGrid=document.createElement("div"); dogGrid.className="pose-grid"; dogSec.appendChild(dogGrid);
  const draw_dog=()=>{
    document.querySelectorAll("#k-demo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===dogEmo));
    dogGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=DOG[i].f(EMOS[dogEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Poner "+e;
    b.onclick=()=>{dogEmo=i;draw_dog();}; document.getElementById("k-demo").appendChild(b);
  });
  DOG.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Toca para copiar";
    b.innerHTML=`<pre></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(DOG[i].f(EMOS[dogEmo]),p.n,"Perritos con algo"); dogGrid.appendChild(b);
  });
  draw_dog();

  { const lb=document.createElement("span"); lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent="Perritos de una línea"; dogSec.appendChild(lb);
    const g=grid(["U・ᴥ・U","૮ ・ﻌ・ა","໒・ﻌ・७","૮ – ﻌ–ა","૮ ˙ ﻌ˙ ა","▽・ᴥ・▽","૮ฅ・ﻌ・აฅ","｡:ﾟ૮ ˶ˆ ﻌ ˆ˶ ა ﾟ:｡","૮ ⚆ﻌ⚆ა"],false,"Perritos kaomoji"); g.style.marginTop="10px"; dogSec.appendChild(g); }

  /* whale 拿東西（2026-11-18） */
  const WHALE=[{n:"Clásico",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•`},{n:"Echando agua",f:e=>`ㅤㅤㅤㅤㅤㅤ${e}\nㅤ\nㅤ\n•_________________•`},{n:"Con algo en la boca",f:e=>`ㅤ\nㅤ\nㅤ\n•________${e}________•`},{n:"Sonrisa",f:e=>`ㅤ\nㅤ\nㅤ\n•‿‿‿‿‿‿‿‿‿‿‿‿‿•`},{n:"Sonrojo",f:e=>`ㅤ\nㅤ\nㅤ\n˶•_______________•˶`},{n:"Ballenita",f:e=>`ㅤ\n•_______•`},{n:"Persiguiendo",f:e=>`ㅤ\nㅤ\nㅤ\n•_________________•  ≋ ${e}`}];
  let whaleEmo=0;
  const whaleSec=mk("sec-whale","BIG WHALE","Ballena kaomoji para el chat","Mándala por WhatsApp o Messenger y el globo del chat se convierte en el cuerpo de la ballena. Las líneas vacías llevan caracteres invisibles para que no se borren. Elige un detalle y toca para copiar.");
  const whaleWrap=document.createElement("div");
  whaleWrap.innerHTML=`<span class="lbl" style="margin-top:24px">¿Qué sostiene?</span><div class="emo-grid" id="k-wemo"></div>`;
  whaleSec.appendChild(whaleWrap);
  const whaleGrid=document.createElement("div"); whaleGrid.className="pose-grid"; whaleSec.appendChild(whaleGrid);
  const draw_whale=()=>{
    document.querySelectorAll("#k-wemo button").forEach((b,i)=>b.setAttribute("aria-pressed",i===whaleEmo));
    whaleGrid.querySelectorAll(".pose").forEach((b,i)=>{ b.querySelector("pre").textContent=WHALE[i].f(EMOS[whaleEmo]); });
  };
  EMOS.forEach((e,i)=>{
    const b=document.createElement("button"); b.className="emo"; b.textContent=e; b.title="Poner "+e;
    b.onclick=()=>{whaleEmo=i;draw_whale();}; document.getElementById("k-wemo").appendChild(b);
  });
  WHALE.forEach((p,i)=>{
    const b=document.createElement("button"); b.className="pose"; b.title="Toca para copiar";
    b.innerHTML=`<pre class="wh"></pre><span class="nm"></span>`; b.querySelector(".nm").textContent=p.n;
    b.onclick=()=>copy(WHALE[i].f(EMOS[whaleEmo]),p.n,"Ballena"); whaleGrid.appendChild(b);
  });
  draw_whale();


  /* 表情組合器：眼睛 × 嘴巴 */
  const EYES=[
    ["ˊ","ˋ"],["ˇ","ˇ"],["⏑","⏑"],["´","｀"],
    ["◞","◟"],["◜","◝"],["◝","◜"],["¬","¬"],
    [".ܸ",".ܸ"],["◡","◡"],["_","_"],[".","."],
    ["•","•"],["•̀","•́"],["•́","•̀"],["߹","߹"],
    ["›","‹"],["^","^"],["⊳","⊲"],["՞","՞"],
    ["ಥ","ಥ"],["ᵒ̴̶̷̥́","ᵒ̴̶̷̣̥̀"],["⋆","⋆"],["ಠ","ಠ"],
    ["≧","≦"],["ꈍ","ꈍ"],["˃̶̤́","˂̶̤̀"],["ᴗ͈","ᴗ͈"],
    ["≻","≺"],["➤","◄"],["˃","˂"],["˃̵","˂̵"],
    ["=˃","˂="],["ˋ◔","◔ˊ"],["◕","◕"],["ㅇ","ㅇ"]
  ];
  const MOUTHS=["ᵕ","⤙","ᴖ","Ⱉ","△","࿁","ꕀ","‸",
                "༝","‿","⌓","⩊","⌑","｡","ㅁ","⇀",
                "ㅅ","֊","᎔","ᗜ","Д","³","ᯅ","ˬ",
                "▬","∩","ʌ","ᴥ","ω","ᗢ","▭","ᨓ"];
  let eye=12;
  const face=(i,m)=>"("+EYES[i][0]+m+EYES[i][1]+")";

  const faceSec=mk("sec-face","MIX A FACE","Crea tu propio kaomoji",
    "En :) y :( lo que cambia es la boca. En los kaomoji casi todo lo dicen los ojos: (^_^) está feliz y (;_;) está triste. Elige unos ojos y abajo verás cómo quedan con cada boca: 36 × 32 = 1152 caritas. Toca una para copiarla.");
  const fWrap=document.createElement("div");
  fWrap.innerHTML=`<span class="lbl" style="margin-top:24px">Ojos</span><div class="eye-grid" id="k-eye"></div>
                   <span class="lbl" style="margin-top:26px">Con cada boca　toca para copiar</span><div class="grid" id="k-face"></div>`;
  faceSec.appendChild(fWrap);

  function drawFace(){
    $("#k-eye").querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===eye));
    $("#k-face").querySelectorAll("button").forEach((b,i)=>{
      const t=face(eye,MOUTHS[i]);
      b.textContent=t; b.onclick=()=>copy(t,t,"Crear kaomoji");
    });
  }
  EYES.forEach((e,i)=>{
    const b=document.createElement("button");
    b.className="eye"; b.textContent=e[0]+"　"+e[1]; b.title="Usar estos ojos";
    b.onclick=()=>{eye=i;drawFace();};
    $("#k-eye").appendChild(b);
  });
  MOUTHS.forEach(()=>{
    const b=document.createElement("button");
    b.className="cell"; b.title="Toca para copiar";
    $("#k-face").appendChild(b);
  });
  drawFace();

  /* 隱形空白
     U+3164 韓文填充、U+2800 點字空方都不被判定為空白字元，
     所以能通過 Instagram 的空白修剪。全形空白 U+3000 會被吃掉。 */
  const FILL="\u3164", BR="\u2800";
  const BLANKS=[
    {l:"Un espacio", v:FILL,                          d:"Un carácter que no se ve"},
    {l:"Sangría",    v:FILL.repeat(4),                d:"Cuatro espacios al inicio"},
    {l:"Salto de línea",v:"\n"+FILL,                     d:"El más usado"},
    {l:"Párrafo", v:"\n"+FILL+"\n"+FILL,           d:"Entre párrafos"},
    {l:"Espacio grande",   v:"\n"+FILL+"\n"+FILL+"\n"+FILL, d:"Para esconder los hashtags"},
    {l:"Espacio braille", v:BR,                        d:"De repuesto, más estable en algunas apps"},
    {l:"Salto braille", v:"\n"+BR,                   d:"Si el otro se borra"},
    {l:"Ancho cero", v:"\u200B",                     d:"No ocupa lugar. Sirve para cortar enlaces largos"}
  ];
  const blankSec=mk("sec-blank","INVISIBLE","Espacio invisible para Instagram",
    "A veces Instagram, Facebook o Threads quitan los espacios del inicio y las líneas vacías, y tu texto queda todo pegado. La solución es un carácter que parece un espacio, pero que la app no reconoce como tal: U+3164 o U+2800.");
  const bg2=document.createElement("div");
  bg2.className="grid wide";
  BLANKS.forEach(b=>{
    const btn=document.createElement("button");
    btn.className="cell blank-cell";
    btn.innerHTML=`<span class="bl-l"></span><span class="bl-d"></span>`;
    btn.querySelector(".bl-l").textContent=b.l;
    btn.querySelector(".bl-d").textContent=b.d;
    btn.title="Toca para copiar (lo que copias es invisible)";
    btn.onclick=()=>copy(b.v,b.l,"Espacio invisible");
    bg2.appendChild(btn);
  });
  blankSec.appendChild(bg2);
  const guide=document.createElement("div");
  guide.className="guide";
  guide.innerHTML=`<div class="g-title">Cómo se usa</div>
    <ol><li>Toca «Salto de línea» para copiarlo.</li>
    <li>Vuelve a Instagram, Facebook o Threads y pégalo donde quieras el salto.</li>
    <li>Si quieres más espacio, pégalo dos veces o usa «Párrafo».</li>
    <li>Revisa cómo quedó antes de publicar. También sirve al editar una publicación.</li></ol>
    <div class="g-title">Ten en cuenta</div>
    <ul><li>Aunque no se vean, cuentan. La bio de Instagram tiene 150 caracteres.</li>
    <li>Los lectores de pantalla pueden leerlos raro. No abuses de ellos.</li>
    <li>Si se borra, prueba «Salto braille». Cada app los trata distinto.</li>
    <li>En WhatsApp, X y Discord normalmente basta con el salto de línea de siempre.</li></ul>`;
  blankSec.appendChild(guide);

  /* 符號與顏文字 */
  function grid(items,wide,section){
    const g=document.createElement("div");
    g.className="grid"+(wide?" wide":"");
    items.forEach(it=>{
      const b=document.createElement("button");
      b.className="cell"+(it.includes("\n")?" art":"");
      b.textContent=it; b.title="Toca para copiar";
      b.onclick=()=>copy(it,it.replace(/\s+/g," ").trim(),section);
      g.appendChild(b);
    });
    return g;
  }
  function sub(s,label,items,section){
    const lb=document.createElement("span");
    lb.className="lbl"; lb.style.marginTop="26px"; lb.textContent=label;
    s.appendChild(lb);
    const g=grid(items,true,section); g.style.marginTop="10px";
    s.appendChild(g);
  }
  let fontDone=false;
  function addFont(){
    if(fontDone) return; fontDone=true;
    const fs=mk("sec-font","FONT",FONT_T,FONT_N);
    const f=document.createElement("div");
    f.innerHTML=`<div class="field" style="margin-top:24px;max-width:340px"><input type="text" id="k-fin" value="hiyori" maxlength="30" placeholder="Escribe letras o números"></div><div id="k-fout"></div>`;
    fs.appendChild(f);
  }
  let moodSec=null;
  DATA.forEach(d=>{
    if(FONT_AT && d.id===FONT_AT) addFont();

    /* 情境顏文字：十三類收進同一區，點開才展開，手機不用滑那麼長 */
    if(MOODS.includes(d.id)){
      if(!moodSec) moodSec=mk("sec-mood","MOODS","Kaomoji según tu ánimo","Me dejó en visto, perdón, ya no puedo más, con ganas de llorar… 13 momentos. Toca uno para abrirlo.");
      const det=document.createElement("details"); det.className="mood";
      const sm=document.createElement("summary");
      sm.innerHTML=`<span class="m-t"></span><span class="m-s"></span><span class="m-p"></span>`;
      sm.querySelector(".m-t").textContent=d.t;
      sm.querySelector(".m-s").textContent=d.s;
      sm.querySelector(".m-p").textContent=d.items.slice(0,2).join("　");
      det.appendChild(sm);
      const g=grid(d.items,false,d.t); g.style.marginTop="14px";
      det.appendChild(g);
      moodSec.appendChild(det);
      return;
    }

    const s=mk("sec-"+d.id,d.en,d.t,d.s);
    s.appendChild(grid(d.items,d.wide,d.t));
    if(d.risky) sub(s,"De moda　se ven bien en la mayoría de los iPhone; en algunos Android salen cuadritos. Revísalos antes de publicar",d.risky,d.t+"-de-moda");
    (d.more||[]).forEach(m=>sub(s,m.lbl,m.items,d.t+"-"+m.tag));
    if(d.link){
      const a=document.createElement("a");
      a.className="xlink"; a.href=d.link.href; a.textContent=d.link.text+"　→";
      s.appendChild(a);
    }
  });
  addFont();

  function renderFonts(){
    const v=$("#k-fin").value||"hiyori";
    const out=$("#k-fout"); out.innerHTML="";
    const row=(name,txt)=>{
      const r=document.createElement("button");
      r.className="font-row";
      r.innerHTML=`<b>${name}</b><span></span><em>COPIAR</em>`;
      r.querySelector("span").textContent=txt;
      r.onclick=()=>copy(txt,name,"Letras bonitas");
      out.appendChild(r);
    };
    FONTS.slice(1).forEach(f=>row(f.n,conv(v,f)));
    [["Tachada","\u0336"],["Subrayada","\u0332"]].forEach(([n,c])=>row(n,[...v].map(ch=>ch+c).join("")));
  }
  $("#k-fin").addEventListener("input",renderFonts);
  renderFonts();

  /* 版面順序：八成以上的搜尋是衝著大型顏文字來的，所以兔兔放最前面；
     排版產生器只有少數人用，移到表情組合器之後。 */
  const genSec=document.getElementById("sec-gen"), afterSec=document.getElementById("sec-face");
  if(genSec&&afterSec){ afterSec.after(genSec); genSec.style.paddingTop=""; }
  
  /* 先選喜歡的動物（2026-11-18）：選到的動物排最前面，其他依序往後；記在這台裝置，網址 ?a=cat 也可以指定 */
  const GROUPS={bunny:["sec-mix","sec-bunny"],cat:["sec-cat","sec-animal"],dog:["sec-dog"],whale:["sec-whale"]};
  const ORDER=["bunny","cat","dog","whale"];
  const pick=document.createElement("div"); pick.className="pick"; pick.id="km-pick";
  pick.innerHTML=`<p class="pick-q">¿Qué animalito te gusta más?</p><p class="pick-s">Elige uno y sus kaomoji aparecerán primero. La próxima vez lo recordaremos.</p><div class="pick-row" role="group" aria-label="¿Qué animalito te gusta más?"><button type="button" data-a="bunny"><b>🐰</b><span>Conejito</span></button><button type="button" data-a="cat"><b>🐱</b><span>Gatito</span></button><button type="button" data-a="dog"><b>🐶</b><span>Perrito</span></button><button type="button" data-a="whale"><b>🐳</b><span>Ballena</span></button></div>`;
  body.before(pick);
  function buildNav(){
    nav.innerHTML="";
    secs.forEach(s=>{
      const b=document.createElement("button");
      b.textContent=s.t;
      b.onclick=()=>document.getElementById(s.id).scrollIntoView({behavior:"smooth",block:"start"});
      nav.appendChild(b);
    });
  }
  function sortSecs(){ secs.sort((x,y)=>document.getElementById(x.id).compareDocumentPosition(document.getElementById(y.id))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1); }
  function setAnimal(a,user){
    if(!GROUPS[a]) a="bunny";
    const seq=[a].concat(ORDER.filter(x=>x!==a)).flatMap(x=>GROUPS[x]).map(id=>document.getElementById(id)).filter(Boolean);
    for(let i=seq.length-1;i>=0;i--) body.prepend(seq[i]);
    placeBig(seq,bigSec,treeSec);
    pick.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.a===a));
    sortSecs(); buildNav();
    if(user){
      try{localStorage.setItem("km-animal",a);}catch(e){}
      try{ if(window.gtag) gtag("event","kao_animal",{option:a}); }catch(e){}
      document.getElementById(GROUPS[a][0]).scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
  pick.querySelectorAll("button").forEach(b=>b.onclick=()=>setAnimal(b.dataset.a,true));
  let first="bunny";
  try{ first=new URLSearchParams(location.search).get("a")||localStorage.getItem("km-animal")||"bunny"; }catch(e){}
  setAnimal(first,false);

  /* 導覽：buildNav() 在上面的動物選擇裡 */
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(e.isIntersecting){
        const i=secs.findIndex(s=>s.id===e.target.id);
        nav.querySelectorAll("button").forEach((b,j)=>b.setAttribute("aria-current",j===i));
      }
    });
  },{rootMargin:"-15% 0px -75% 0px"});
  secs.forEach(s=>io.observe(document.getElementById(s.id)));
}
};
(RUN[window.TS_PAGE_LANG]||RUN.zh)();
})();

/* ---------- 左邊的手機畫面（2026-10-26）：點的符號會出現在聊天／IG 自介裡 ---------- */
(function(){
  var toastEl=document.getElementById("k-toast"), tid;
  function toast(m){ if(!toastEl) return; toastEl.textContent=m; toastEl.classList.add("on"); clearTimeout(tid); tid=setTimeout(function(){toastEl.classList.remove("on")},1500); }
  function copyText(t,msg,item){
    var ok=function(){ toast(msg); try{ if(window.gtag) gtag("event","copy_symbol",{symbol_item:item,symbol_section:"手機預覽"}); window.hyTool.start("direct"); window.hyTool.result({option:"手機預覽"}); }catch(e){} };
    if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(ok).catch(fb); else fb();
    function fb(){ var a=document.createElement("textarea"); a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try{document.execCommand("copy");ok();}catch(e){} a.remove(); }
  }
  var visible=function(t){ return /[^\sㅤ⠀​]/.test(t||""); };
  var chat=document.getElementById("km-chat");
  if(chat){
    var last="";
    var add=function(t){ var b=document.createElement("div"); b.className="bub me"+(t.indexOf("\n")>=0?" ml":""); b.textContent=t; chat.appendChild(b);
      while(chat.children.length>8) chat.removeChild(chat.firstChild); chat.scrollTop=chat.scrollHeight; };
    window.addEventListener("km-copy",function(e){ var t=e.detail&&e.detail.txt; if(!visible(t)) return; last=t; add(t); });
    document.getElementById("km-last").addEventListener("click",function(){ if(last) copyText(last,chat.dataset.copied+"　"+last.replace(/\s+/g," ").trim(),"聊天-最後一個"); });
    document.getElementById("km-clear").addEventListener("click",function(){ while(chat.children.length>1) chat.removeChild(chat.lastChild); last=""; });
  }
  var bio=document.getElementById("km-bio"), pv=document.getElementById("k-pv");
  /* 點預覽就等於按「複製整段」；正在反白選字時不觸發 */
  var cpAll=document.getElementById("k-copy");
  if(pv&&cpAll){
    pv.title=cpAll.textContent.trim();
    pv.addEventListener("click",function(){ if(String(window.getSelection()||"")) return; cpAll.click(); });
  }
  if(bio&&pv){
    var extra=[], cnt=document.getElementById("km-bio-n");
    var text=function(){ return pv.textContent+(extra.length?" "+extra.join(" "):""); };
    var draw=function(){ var t=text(), n=Array.from(t).length; bio.textContent=t; cnt.textContent=bio.dataset.n.replace("{n}",n); cnt.classList.toggle("over",n>150); };
    new MutationObserver(draw).observe(pv,{childList:true,characterData:true,subtree:true}); draw();
    window.addEventListener("km-copy",function(e){ var t=e.detail&&e.detail.txt; if(!visible(t)||t===pv.textContent||t.indexOf("\n")>=0) return; extra.push(t); if(extra.length>3) extra.shift(); draw(); });
    document.getElementById("km-copybio").addEventListener("click",function(){ copyText(text(),bio.dataset.copied,"IG自介預覽"); });
    document.getElementById("km-undo").addEventListener("click",function(){ extra.pop(); draw(); });
  }
})();
