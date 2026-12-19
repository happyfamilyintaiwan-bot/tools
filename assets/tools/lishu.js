/* 隸書字帖產生器（/lishu-calligraphy-worksheet/）
   字形：碑帖拓本集字（assets/tools/lishu/<碑>.json，由 _src/lishu/glyphs.py 產生）
   補字：教育部隸書（assets/tools/lishu/moe-li-3.00.ttf，整檔、不改動；只有遇到缺字才載入）
   追蹤：registry `lishu_worksheet`（tool_start／tool_result／export／lishu_mode），不送讀者輸入的字 */
(function(){
"use strict";

var CFG = {
  url: "https://tools.knittinghiyori.com/lishu-calligraphy-worksheet/",
  short: "tools.knittinghiyori.com/lishu-calligraphy-worksheet",
  base: "/assets/tools/lishu/",
  dataVersion: 2,  // 字形 JSON 改過就加 1，讓瀏覽器重新抓
  steles: {
    caoquan: {name: "曹全碑", mark: "曹", file: "caoquan.json", era: "東漢 185 年",
              credit: "曹全碑：國立國會圖書館藏 1926 年舊拓複製本，墨海切字（CC0）"},
    shimen:  {name: "石門頌", mark: "石", file: "shimen.json", era: "東漢 148 年",
              credit: "石門頌：國立國會圖書館藏 1942 年複製本，墨海切字（CC0）"},
    zhangqian: {name: "張遷碑", mark: "張", file: "zhangqian.json", era: "東漢 186 年",
              credit: "張遷碑：國立國會圖書館藏《昭和新選碑法帖大観》（公有領域），編織日和切字"},
    liqi: {name: "禮器碑", mark: "禮", file: "liqi.json", era: "東漢 156 年",
              credit: "禮器碑：國立國會圖書館藏《昭和新選碑法帖大観》（公有領域），編織日和切字、去剝落"},
    yiying: {name: "乙瑛碑", mark: "乙", file: "yiying.json", era: "東漢 153 年",
              credit: "乙瑛碑：國立故宮博物院藏拓本，CC BY 4.0（www.npm.gov.tw），編織日和切字、去底紋"},
    shichen: {name: "史晨後碑", mark: "晨", file: "shichen.json", era: "東漢 169 年",
              credit: "史晨後碑：國立故宮博物院藏拓本，CC BY 4.0（www.npm.gov.tw），編織日和切字、去底紋"},
    shichenq: {name: "史晨前碑", mark: "前", file: "shichenq.json", era: "東漢 169 年",
              credit: "史晨前碑：國立故宮博物院藏拓本，CC BY 4.0（www.npm.gov.tw），編織日和切字、去底紋"}
  },
  order: ["caoquan", "zhangqian", "liqi", "yiying", "shimen", "shichenq", "shichen"],
  moe: {file: "moe-li-3.00.ttf", chars: "moe-chars.txt", family: "TWMoeLiTool", mark: "教",
        credit: "補字：教育部隸書（中華民國教育部，CC BY-ND 3.0 TW）"}
};
var PAPER = {a4: [210, 297], letter: [215.9, 279.4]};
var COLS = {l: 6, m: 8, s: 10};
var COLOR = {red: "#c8341e", gray: "#8a8380"};
var TRACE_OP = [0.42, 0.30, 0.20, 0.13, 0.08];

/* ===== 追蹤（core §3-1） ===== */
var DBG = /[?&]hy_debug=1/.test(location.search);
function track(name, p){
  try{
    p = p || {};
    if (DBG) { p.debug_mode = true; console.log("[hy-tool]", name, p); }
    if (typeof gtag === "function") { gtag("event", name, p); }
    else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(["event", name, p]); }
  }catch(e){}
}
var startSent = false, resultSent = false, userActed = false;
function sendStart(){ if (startSent) return; startSent = true; track("tool_start", {entry_point: "direct"}); }

/* ===== 狀態 ===== */
var S = {
  mode: "stele",          /* stele 全碑臨摹／compare 同字比較／custom 自訂句子 */
  stele: "caoquan",
  start: 1,               /* 全碑：從第幾字開始（1 起） */
  pages: 1,               /* 全碑：印幾張；0＝到碑文結尾 */
  compare: "德和樂",
  cmpStyles: {caoquan: true, shimen: true, zhangqian: true, liqi: false, yiying: false, shichenq: false, shichen: false, moe: true},
  custom: "家和萬事興",
  customStele: "caoquan",
  fillOther: false,
  layout: "row",          /* row 一字一行／flow 整篇 */
  vertical: false,
  grid: "mi",
  size: "m",
  trace: 3,
  color: "red",
  paper: "a4"
};

var DATA = {}, LOADING = {}, MOE_CHARS = null, moeState = "none"; /* none／loading／ready／failed */

function $(id){ return document.getElementById(id); }
function el(tag, attrs){ var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"\x26amp;","<":"\x26lt;",">":"\x26gt;",'"':"\x26quot;"}[c]; }); }
function toast(t){ var e = $("lw-toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function(){ e.classList.remove("on"); }, 2200); }

function loadStele(id){
  if (DATA[id]) return Promise.resolve(DATA[id]);
  if (LOADING[id]) return LOADING[id];
  LOADING[id] = fetch(CFG.base + CFG.steles[id].file + "?v=" + CFG.dataVersion).then(function(r){ return r.json(); }).then(function(d){ DATA[id] = d; return d; });
  return LOADING[id];
}
function loadMoeChars(){
  if (MOE_CHARS) return Promise.resolve(MOE_CHARS);
  return fetch(CFG.base + CFG.moe.chars).then(function(r){ return r.text(); }).then(function(t){ MOE_CHARS = {}; for (var i = 0; i < t.length; i++) MOE_CHARS[t.charAt(i)] = 1; return MOE_CHARS; });
}
function loadMoeFont(){
  if (moeState === "ready" || moeState === "loading") return loadMoeFont._p;
  moeState = "loading";
  loadMoeFont._p = new Promise(function(res){
    try{
      var f = new FontFace(CFG.moe.family, "url(" + CFG.base + CFG.moe.file + ")");
      f.load().then(function(ff){ document.fonts.add(ff); moeState = "ready"; res(); }, function(){ moeState = "failed"; res(); });
    }catch(e){ moeState = "failed"; res(); }
  });
  return loadMoeFont._p;
}

/* 只留漢字（含擴充 A、相容字），去掉空白、標點、英數 */
function hanzi(s){
  var out = [];
  for (var i = 0; i < s.length; i++) {
    var c = s.charAt(i), u = c.charCodeAt(0);
    if ((u >= 0x3400 && u <= 0x9fff) || (u >= 0xf900 && u <= 0xfaff)) out.push(c);
  }
  return out;
}

/* 一格要放的東西：{ch, src: 碑代號／moe／sys, gi: seq 位置（碑帖字）} */
function fromStele(id, ch){
  var d = DATA[id]; if (!d) return null;
  var i = d.best[ch]; if (i === undefined) return null;
  return {ch: ch, src: id, gi: i};
}
function fromFont(ch){ return {ch: ch, src: (MOE_CHARS && MOE_CHARS[ch]) ? "moe" : "sys"}; }

function needSteles(){
  if (S.mode === "stele") return [S.stele];
  if (S.mode === "custom") return S.fillOther ? CFG.order.slice() : [S.customStele];
  return CFG.order.filter(function(id){ return S.cmpStyles[id]; });
}

/* ===== 組出要排的字 ===== */
function buildItems(){
  var items = [], title = "", meta = "", d;
  if (S.mode === "stele") {
    d = DATA[S.stele];
    var total = d.seq.length, per = perPage();
    var n = S.pages ? per * S.pages : total;
    var a = Math.max(1, Math.min(S.start, total)), b = Math.min(total, a + n - 1);
    for (var i = a - 1; i < b; i++) {
      var g = d.seq[i];
      /* 這一張切壞了就用同一塊碑這個字最好的那張，再不行才用教育部隸書 */
      items.push(g[3] ? {ch: g[0], src: S.stele, gi: i} : (fromStele(S.stele, g[0]) || fromFont(g[0])));
    }
    title = CFG.steles[S.stele].name + "　臨摹";
    meta = "第 " + a + "–" + b + " 字（共 " + total + " 字）";
    return {items: items, title: title, meta: meta, groups: null, range: [a, b, total]};
  }
  if (S.mode === "custom") {
    var cs = hanzi(S.custom).slice(0, 300);
    cs.forEach(function(ch){
      var it = fromStele(S.customStele, ch);
      if (!it && S.fillOther) CFG.order.forEach(function(id){ if (!it && id !== S.customStele) it = fromStele(id, ch); });
      items.push(it || fromFont(ch));
    });
    title = CFG.steles[S.customStele].name + "　集字";
    meta = cs.length + " 字";
    return {items: items, title: title, meta: meta, groups: null};
  }
  /* compare：每個字 × 每種字體一列 */
  var chars = hanzi(S.compare).slice(0, 40), groups = [];
  var styles = CFG.order.filter(function(id){ return S.cmpStyles[id]; });
  if (S.cmpStyles.moe) styles.push("moe");
  chars.forEach(function(ch){
    styles.forEach(function(st){
      var it = st === "moe" ? fromFont(ch) : fromStele(st, ch);
      if (!it) it = {ch: ch, src: "none", want: st};
      it.style = st;
      items.push(it); groups.push(ch);
    });
  });
  title = "同字比較";
  meta = chars.join("") + "｜" + styles.map(function(s){ return s === "moe" ? "教育部隸書" : CFG.steles[s].name; }).join("、");
  return {items: items, title: title, meta: meta, groups: groups};
}

/* ===== 版面 ===== */
function geom(){
  var P = PAPER[S.paper], W = P[0], H = P[1];
  var mx = 14, top = 22, bottom = 16;
  var cols = COLS[S.size];
  var cell = Math.floor(((W - mx * 2) / cols) * 10) / 10;
  var rows = Math.floor((H - top - bottom) / cell);
  var gx = (W - cell * cols) / 2, gy = top + ((H - top - bottom) - rows * cell) / 2;
  return {W: W, H: H, cols: cols, rows: rows, cell: cell, gx: gx, gy: gy, top: top, bottom: bottom};
}
function perPage(){
  var g = geom();
  if (S.layout === "row") return g.rows;
  return S.vertical ? Math.ceil(g.cols / 2) * g.rows : Math.ceil(g.rows / 2) * g.cols;
}

/* 一頁一頁切：回傳 [{slots:[{c,r,item,kind,op}], ...}] kind＝model／trace／blank */
function paginate(items, groups){
  var g = geom(), pages = [];
  if (S.layout === "row") {
    var tr = Math.min(S.trace, g.cols - 1);
    for (var i = 0; i < items.length; i += g.rows) {
      var pg = {slots: [], rowLabels: []};
      items.slice(i, i + g.rows).forEach(function(it, r){
        for (var c = 0; c < g.cols; c++) {
          if (c === 0) pg.slots.push({c: c, r: r, item: it, kind: "model"});
          else if (c <= tr) pg.slots.push({c: c, r: r, item: it, kind: "trace", op: TRACE_OP[Math.min(c - 1, TRACE_OP.length - 1)]});
          else pg.slots.push({c: c, r: r, kind: "blank"});
        }
        if (groups) pg.rowLabels.push({r: r, style: it.style, first: (i + r === 0) || groups[i + r] !== groups[i + r - 1]});
      });
      pages.push(pg);
    }
    return pages;
  }
  /* flow：整篇。一列（或一行）放字，下一列（行）空白給你對臨；有描紅就用淡色字 */
  var kind = S.trace > 0 ? "trace" : "model", op = TRACE_OP[0];
  var per = perPage();
  for (var j = 0; j < items.length; j += per) {
    var p2 = {slots: []}, chunk = items.slice(j, j + per);
    if (!S.vertical) {
      for (var r2 = 0; r2 < g.rows; r2++) for (var c2 = 0; c2 < g.cols; c2++) {
        var k = Math.floor(r2 / 2) * g.cols + c2;
        if (r2 % 2 === 0 && k < chunk.length) p2.slots.push({c: c2, r: r2, item: chunk[k], kind: kind, op: op});
        else p2.slots.push({c: c2, r: r2, kind: "blank"});
      }
    } else {
      for (var c3 = 0; c3 < g.cols; c3++) for (var r3 = 0; r3 < g.rows; r3++) {
        var colFromRight = g.cols - 1 - c3, k2 = Math.floor(colFromRight / 2) * g.rows + r3;
        if (colFromRight % 2 === 0 && k2 < chunk.length) p2.slots.push({c: c3, r: r3, item: chunk[k2], kind: kind, op: op});
        else p2.slots.push({c: c3, r: r3, kind: "blank"});
      }
    }
    pages.push(p2);
  }
  return pages;
}

/* ===== 畫字帖（SVG，單位 mm） ===== */
var used = {};  /* 這次用到的碑帖字：symbol id → [碑, seq 位置] */
function symId(src, gi){ return "lw-" + src + "-" + gi; }

function gridLines(x, y, s, col){
  var parts = [], h = s / 2, t = s / 3;
  var dash = 'stroke="' + col + '" stroke-width="0.18" stroke-dasharray="1 0.8" fill="none" opacity="0.75"';
  if (S.grid === "mi") parts.push('<path d="M' + x + ',' + y + 'l' + s + ',' + s + 'M' + (x + s) + ',' + y + 'l' + (-s) + ',' + s + '" ' + dash + '/>');
  if (S.grid === "mi" || S.grid === "tian") parts.push('<path d="M' + (x + h) + ',' + y + 'v' + s + 'M' + x + ',' + (y + h) + 'h' + s + '" ' + dash + '/>');
  if (S.grid === "jiu") parts.push('<path d="M' + (x + t) + ',' + y + 'v' + s + 'M' + (x + 2 * t) + ',' + y + 'v' + s + 'M' + x + ',' + (y + t) + 'h' + s + 'M' + x + ',' + (y + 2 * t) + 'h' + s + '" ' + dash + '/>');
  if (S.grid === "hui") { var q = s * 0.22; parts.push('<rect x="' + (x + q) + '" y="' + (y + q) + '" width="' + (s - 2 * q) + '" height="' + (s - 2 * q) + '" ' + dash + '/>'); }
  return parts.join("");
}

function glyphMarkup(it, x, y, s, fill, op){
  var pad = s * 0.1, box = s - pad * 2;
  if (it.src === "none") return "";
  if (it.gi !== undefined) {
    var g = DATA[it.src].seq[it.gi], w = g[1], h = g[2], k = box / 1000;
    used[symId(it.src, it.gi)] = [it.src, it.gi];
    var tx = x + pad + (box - w * k) / 2, ty = y + pad + (box - h * k) / 2;
    return '<use href="#' + symId(it.src, it.gi) + '" transform="translate(' + tx.toFixed(2) + ',' + ty.toFixed(2) + ') scale(' + k.toFixed(5) + ')" fill="' + fill + '"' + (op < 1 ? ' fill-opacity="' + op + '"' : "") + '/>';
  }
  var fam = it.src === "moe" ? "'" + CFG.moe.family + "',serif" : "'Noto Serif TC','Songti TC',serif";
  return '<text x="' + (x + s / 2).toFixed(2) + '" y="' + (y + s / 2).toFixed(2) + '" font-size="' + (box * 0.98).toFixed(2) + '" font-family="' + fam + '" text-anchor="middle" dominant-baseline="central" fill="' + fill + '"' + (op < 1 ? ' fill-opacity="' + op + '"' : "") + '>' + esc(it.ch) + '</text>';
}

function markFor(it){
  if (!it) return "";
  if (S.mode === "compare") return "";
  var main = S.mode === "stele" ? S.stele : S.customStele;
  if (it.src === "moe") return CFG.moe.mark;
  if (it.src === "sys") return "?";
  if (it.src !== main && CFG.steles[it.src]) return CFG.steles[it.src].mark;
  return "";
}

function renderPage(pg, info, n, total, g){
  var col = COLOR[S.color], ink = "#16120f";
  var o = [];
  o.push('<rect width="' + g.W + '" height="' + g.H + '" fill="#fff"/>');
  /* 頁首：標題＋姓名日期 */
  o.push('<text x="' + g.gx + '" y="' + (g.top - 9) + '" font-size="5.2" font-weight="700" fill="' + ink + '" font-family="\'Noto Serif TC\',\'Songti TC\',serif">' + esc(info.title) + '</text>');
  o.push('<text x="' + g.gx + '" y="' + (g.top - 3.6) + '" font-size="2.8" fill="#5a524e" font-family="sans-serif">' + esc(info.meta) + '</text>');
  var rx = g.gx + g.cols * g.cell;
  o.push('<text x="' + rx + '" y="' + (g.top - 4) + '" font-size="3" fill="#5a524e" text-anchor="end" font-family="sans-serif">姓名＿＿＿＿＿＿　日期＿＿＿＿＿＿</text>');
  /* 格子 */
  var cells = [], glyphs = [], marks = [];
  pg.slots.forEach(function(sl){
    var x = +(g.gx + sl.c * g.cell).toFixed(2), y = +(g.gy + sl.r * g.cell).toFixed(2), s = g.cell;
    cells.push(gridLines(x, y, s, col));
    if (sl.item && sl.kind !== "blank") {
      var it = sl.item;
      var fill = sl.kind === "model" ? ink : col, op = sl.kind === "model" ? 1 : sl.op;
      glyphs.push(glyphMarkup(it, x, y, s, fill, op));
      if (sl.kind === "model" || (S.layout === "flow")) {
        var m = markFor(it);
        if (m) marks.push('<text x="' + (x + s - 0.9).toFixed(2) + '" y="' + (y + s - 1).toFixed(2) + '" font-size="2.3" fill="#6f6764" text-anchor="end" font-family="sans-serif">' + m + '</text>');
      }
      if (it.src === "none" && sl.kind === "model") marks.push('<text x="' + (x + s / 2).toFixed(2) + '" y="' + (y + s / 2).toFixed(2) + '" font-size="2.6" fill="#6f6764" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">' + esc(it.ch) + '：碑上沒有</text>');
    }
  });
  /* 外框：每格一個框線 */
  var frame = [];
  for (var r = 0; r <= g.rows; r++) frame.push('M' + g.gx + ',' + (g.gy + r * g.cell).toFixed(2) + 'h' + (g.cols * g.cell).toFixed(2));
  for (var c = 0; c <= g.cols; c++) frame.push('M' + (g.gx + c * g.cell).toFixed(2) + ',' + g.gy + 'v' + (g.rows * g.cell).toFixed(2));
  o.push(cells.join(""));
  o.push('<path d="' + frame.join("") + '" stroke="' + col + '" stroke-width="0.3" fill="none"/>');
  o.push('<rect x="' + g.gx + '" y="' + g.gy + '" width="' + (g.cols * g.cell).toFixed(2) + '" height="' + (g.rows * g.cell).toFixed(2) + '" stroke="' + col + '" stroke-width="0.6" fill="none"/>');
  o.push(glyphs.join(""));
  o.push(marks.join(""));
  /* 同字比較：每組第一列左邊標字體 */
  if (pg.rowLabels) pg.rowLabels.forEach(function(L){
    var y = g.gy + L.r * g.cell;
    var name = L.style === "moe" ? "教育部" : (CFG.steles[L.style] ? CFG.steles[L.style].name : "");
    o.push('<text x="' + (g.gx + 0.9) + '" y="' + (y + 3) + '" font-size="2.3" fill="#6f6764" font-family="sans-serif">' + name + '</text>');
    if (L.first && L.r > 0) o.push('<path d="M' + g.gx + ',' + y + 'h' + (g.cols * g.cell) + '" stroke="' + col + '" stroke-width="0.8"/>');
  });
  /* 頁尾：出處網址（core §3-2）＋字形來源 */
  var fy = g.gy + g.rows * g.cell;
  var cred = creditsUsed(pg);
  o.push('<text x="' + g.gx + '" y="' + (fy + 5) + '" font-size="2.5" fill="#5a524e" font-family="sans-serif">隸書字帖產生器　' + CFG.short + '/</text>');
  o.push('<text x="' + rx + '" y="' + (fy + 5) + '" font-size="2.5" fill="#5a524e" text-anchor="end" font-family="sans-serif">' + n + ' / ' + total + '</text>');
  cred.forEach(function(line, i){
    o.push('<text x="' + g.gx + '" y="' + (fy + 8.4 + i * 2.8).toFixed(2) + '" font-size="2.1" fill="#6f6764" font-family="sans-serif">' + esc(line) + '</text>');
  });
  return '<svg class="sheet" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + g.W + ' ' + g.H + '" width="' + g.W + 'mm" height="' + g.H + 'mm" role="img" aria-label="' + esc(info.title + " 第 " + n + " 頁") + '">' + o.join("") + '</svg>';
}

function creditsUsed(pg){
  var src = {};
  pg.slots.forEach(function(sl){ if (sl.item) src[sl.item.src] = 1; });
  var out = [];
  CFG.order.forEach(function(id){ if (src[id]) out.push(CFG.steles[id].credit); });
  if (src.moe) out.push(CFG.moe.credit + "，格角標「教」");
  if (src.sys) out.push("「?」：教育部隸書也沒有的字，用系統字型");
  return out.map(function(t, i){ return (i ? "　　　" : "字形　") + t; });
}

function defsMarkup(){
  var o = [];
  for (var k in used) {
    var u = used[k], g = DATA[u[0]].seq[u[1]];
    o.push('<symbol id="' + k + '" overflow="visible"><path d="' + g[3] + '" fill-rule="evenodd"/></symbol>');
  }
  return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + o.join("") + '</defs></svg>';
}

/* ===== 主流程 ===== */
var renderSeq = 0, lastInfo = null, lastPages = 0;
function render(){
  var my = ++renderSeq;
  var stage = $("lw-stage");
  var ids = needSteles();
  var pend = ids.filter(function(id){ return !DATA[id]; });
  if (pend.length) stage.innerHTML = '<p class="loading">載入字形中…</p>';
  Promise.all(ids.map(loadStele).concat([loadMoeChars()])).then(function(){
    if (my !== renderSeq) return;
    var info = buildItems();
    var needFont = info.items.some(function(it){ return it.src === "moe"; });
    var go = function(){
      if (my !== renderSeq) return;
      draw(info);
    };
    if (needFont && moeState !== "ready" && moeState !== "failed") {
      stage.innerHTML = '<p class="loading">載入教育部隸書（約 5 MB，只在第一次需要補字時載入）…</p>';
      loadMoeFont().then(go);
    } else go();
    updateCover(info);
  }).catch(function(){
    if (my === renderSeq) stage.innerHTML = '<p class="loading">字形載入失敗，請重新整理頁面再試一次。</p>';
  });
}

function draw(info){
  var stage = $("lw-stage");
  used = {};
  var g = geom();
  var pages = paginate(info.items, info.groups);
  if (!pages.length) { stage.innerHTML = '<p class="loading">先輸入要練的字</p>'; $("lw-print").disabled = true; lastPages = 0; return; }
  var html = pages.map(function(pg, i){ return renderPage(pg, info, i + 1, pages.length, g); });
  var defs = defsMarkup();
  stage.innerHTML = defs + html.join("");
  $("lw-print").disabled = false;
  $("lw-pages").textContent = pages.length + " 張 · " + (S.paper === "a4" ? "A4" : "Letter") + " 直式";
  $("lw-chars").textContent = info.meta;
  lastInfo = info; lastPages = pages.length;
  updateRange();
  if (userActed && !resultSent) {
    resultSent = true;
    track("tool_result", resultParams(info));
  }
}

function resultParams(info){
  var src = S.mode === "stele" ? S.stele : (S.mode === "custom" ? S.customStele : "mix");
  return {option: S.mode, source: src, item_count: S.mode === "compare" ? hanzi(S.compare).slice(0, 40).length : info.items.length};
}

/* 覆蓋率提示（自訂句子） */
function updateCover(info){
  var box = $("lw-cover");
  if (S.mode !== "custom" || !info.items.length) { box.hidden = true; return; }
  var main = S.customStele, n = info.items.length;
  var fromMain = info.items.filter(function(it){ return it.src === main; }).length;
  var other = info.items.filter(function(it){ return it.src !== main && CFG.steles[it.src]; });
  var moe = info.items.filter(function(it){ return it.src === "moe" || it.src === "sys"; });
  var html = "<b>" + n + " 字</b>中，<b>" + fromMain + " 字</b>是" + CFG.steles[main].name + "原拓";
  if (other.length) html += "，" + other.length + " 字用另一塊碑補";
  if (moe.length) html += "，<b>" + moe.length + " 字</b>碑上沒有、用教育部隸書補（格子右下角標「教」）：<span class=\"miss\">" + esc(uniq(moe.map(function(it){ return it.ch; })).join("")) + "</span>";
  else html += "。全部是碑上的原字。";
  box.innerHTML = html; box.hidden = false;
}
function uniq(a){ var s = {}, o = []; a.forEach(function(x){ if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }

/* ===== 介面 ===== */
function pressGroup(groupId, attr, val){
  var bs = document.querySelectorAll("#" + groupId + " [" + attr + "]");
  for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute(attr) === String(val) ? "true" : "false");
}
function syncUI(){
  pressGroup("lw-mode", "data-mode", S.mode);
  pressGroup("lw-grid", "data-grid", S.grid);
  pressGroup("lw-size", "data-size", S.size);
  pressGroup("lw-layout", "data-layout", S.layout);
  pressGroup("lw-color", "data-color", S.color);
  pressGroup("lw-paper", "data-paper", S.paper);
  ["stele", "compare", "custom"].forEach(function(m){ $("lw-p-" + m).hidden = S.mode !== m; });
  $("lw-vertical-wrap").hidden = S.layout !== "flow";
  $("lw-trace-lb").textContent = S.layout === "row" ? "每列描紅幾格" : "字要描紅（淡色）還是範字（黑色）";
  var tsel = $("lw-trace");
  tsel.innerHTML = S.layout === "row"
    ? [0, 1, 2, 3, 4, 5].map(function(n){ return '<option value="' + n + '">' + (n === 0 ? "不描紅（只有範字）" : n + " 格") + '</option>'; }).join("")
    : '<option value="1">描紅（淡色）</option><option value="0">範字（黑色）</option>';
  tsel.value = S.layout === "row" ? String(S.trace) : (S.trace > 0 ? "1" : "0");
  $("lw-vertical").checked = S.vertical;
  $("lw-stele").value = S.stele;
  $("lw-cstele").value = S.customStele;
  $("lw-fill").checked = S.fillOther;
  $("lw-custom").value = S.custom;
  $("lw-compare").value = S.compare;
  $("lw-pagesel").value = String(S.pages);
  CFG.order.concat("moe").forEach(function(k){ $("lw-cs-" + k).checked = !!S.cmpStyles[k]; });
  updateRange();
  var chips = document.querySelectorAll("#lw-presets .chip");
  for (var i = 0; i < chips.length; i++) chips[i].setAttribute("aria-pressed", chips[i].getAttribute("data-text") === S.custom && chips[i].getAttribute("data-stele") === S.customStele ? "true" : "false");
}
function updateRange(){
  var d = DATA[S.stele], total = d ? d.seq.length : 0, per = perPage();
  var n = S.pages ? per * S.pages : total;
  var b = total ? Math.min(total, S.start + n - 1) : 0;
  $("lw-range").textContent = total ? ("第 " + S.start + "–" + b + " 字／共 " + total) : "載入中…";
  $("lw-start").max = String(total || 1);
  $("lw-start").value = String(S.start);
  $("lw-prev").disabled = S.start <= 1;
  $("lw-next").disabled = !total || b >= total;
}

function act(){ userActed = true; sendStart(); }
function set(k, v, opts){
  S[k] = v;
  if (k === "mode") track("lishu_mode", {option: v});
  syncUI(); render();
}

function bind(){
  var tool = $("tool");
  tool.addEventListener("pointerdown", act, {passive: true});
  tool.addEventListener("keydown", act);
  function seg(id, attr, key, num){
    $(id).addEventListener("click", function(e){
      var b = e.target.closest("[" + attr + "]"); if (!b) return;
      var v = b.getAttribute(attr); set(key, num ? +v : v);
    });
  }
  seg("lw-mode", "data-mode", "mode");
  seg("lw-grid", "data-grid", "grid");
  seg("lw-size", "data-size", "size");
  seg("lw-layout", "data-layout", "layout");
  seg("lw-color", "data-color", "color");
  seg("lw-paper", "data-paper", "paper");
  $("lw-trace").addEventListener("change", function(){ set("trace", +this.value); });
  $("lw-vertical").addEventListener("change", function(){ set("vertical", this.checked); });
  $("lw-stele").addEventListener("change", function(){ S.start = 1; set("stele", this.value); });
  $("lw-pagesel").addEventListener("change", function(){ set("pages", +this.value); });
  $("lw-start").addEventListener("change", function(){ var v = Math.max(1, Math.round(+this.value || 1)); set("start", v); });
  $("lw-prev").addEventListener("click", function(){ var n = perPage() * (S.pages || 1); set("start", Math.max(1, S.start - n)); });
  $("lw-next").addEventListener("click", function(){ var n = perPage() * (S.pages || 1), t = DATA[S.stele] ? DATA[S.stele].seq.length : 1; set("start", Math.min(t, S.start + n)); });
  $("lw-cstele").addEventListener("change", function(){ set("customStele", this.value); });
  $("lw-fill").addEventListener("change", function(){ set("fillOther", this.checked); });
  var tm;
  $("lw-custom").addEventListener("input", function(){ var v = this.value; clearTimeout(tm); tm = setTimeout(function(){ S.custom = v; syncChipsOnly(); render(); }, 350); });
  $("lw-compare").addEventListener("input", function(){ var v = this.value; clearTimeout(tm); tm = setTimeout(function(){ S.compare = v; render(); }, 350); });
  CFG.order.concat("moe").forEach(function(k){
    $("lw-cs-" + k).addEventListener("change", function(){
      S.cmpStyles[k] = this.checked;
      if (!CFG.order.concat("moe").some(function(id){ return S.cmpStyles[id]; })) { S.cmpStyles[k] = true; this.checked = true; toast("至少要選一種字體"); return; }
      render();
    });
  });
  $("lw-presets").addEventListener("click", function(e){
    var b = e.target.closest(".chip"); if (!b) return;
    S.custom = b.getAttribute("data-text"); S.customStele = b.getAttribute("data-stele");
    syncUI(); render();
  });
  $("lw-cmp-presets").addEventListener("click", function(e){
    var b = e.target.closest(".chip"); if (!b) return;
    S.compare = b.getAttribute("data-text"); syncUI(); render();
  });
  $("lw-print").addEventListener("click", doPrint);
  $("lw-reset").addEventListener("click", function(){
    S.start = 1; S.custom = ""; S.compare = ""; syncUI(); render(); track("tool_reset", {});
  });
}
function syncChipsOnly(){
  var chips = document.querySelectorAll("#lw-presets .chip");
  for (var i = 0; i < chips.length; i++) chips[i].setAttribute("aria-pressed", chips[i].getAttribute("data-text") === S.custom && chips[i].getAttribute("data-stele") === S.customStele ? "true" : "false");
}

/* 列印／存 PDF：把字帖搬到 #print-root、設好紙張大小再叫出列印視窗 */
function doPrint(){
  if (!lastInfo) return;
  act();
  if (!resultSent) { resultSent = true; track("tool_result", resultParams(lastInfo)); }
  var p = resultParams(lastInfo); p.method = "print"; track("export", p);
  var root = $("print-root");
  root.innerHTML = $("lw-stage").innerHTML;
  var P = PAPER[S.paper];
  $("lw-pagesize").textContent = "@page{size:" + P[0] + "mm " + P[1] + "mm;margin:0}";
  setTimeout(function(){ window.print(); }, 60);
}
window.addEventListener("afterprint", function(){ $("print-root").innerHTML = ""; });

/* 分享（core §3-2：附出處網址） */
function bindShare(){
  var text = "隸書字帖產生器：曹全碑、禮器碑、張遷碑等七塊漢碑原拓集字，免費印臨摹字帖";
  var nat = $("s-native");
  if (nat) nat.addEventListener("click", function(){
    if (navigator.share) navigator.share({title: document.title, text: text, url: CFG.url}).then(function(){ track("share", {method: "native", content_type: "tool"}); }, function(){ track("share_cancel", {method: "native", content_type: "tool"}); });
    else copyLink();
  });
  var line = $("s-line");
  if (line) line.addEventListener("click", function(){
    track("share", {method: "line", content_type: "tool"});
    window.open("https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(CFG.url), "_blank", "noopener");
  });
  var cp = $("s-copy");
  if (cp) cp.addEventListener("click", copyLink);
  function copyLink(){
    var done = function(){ toast("已複製連結"); track("share", {method: "copy_link", content_type: "tool"}); };
    if (navigator.clipboard) navigator.clipboard.writeText(CFG.url).then(done, function(){ prompt("複製這個網址", CFG.url); });
    else prompt("複製這個網址", CFG.url);
  }
}

/* CTA、FAQ */
document.addEventListener("click", function(ev){
  var a = ev.target.closest ? ev.target.closest("[data-cta]") : null;
  if (!a) return;
  var p = {cta_id: a.getAttribute("data-cta"), cta_type: a.getAttribute("data-cta-type") || "other", link_url: a.href || ""};
  if (a.getAttribute("data-option")) p.option = a.getAttribute("data-option");
  track("cta_click", p);
});
try{
  var faqs = document.querySelectorAll(".faq details");
  for (var fi = 0; fi < faqs.length; fi++) faqs[fi].addEventListener("toggle", function(){ if (this.open) track("faq_open", {option: this.getAttribute("data-q")}); });
}catch(e){}

/* 網址參數：?mode=compare&t=德和 之類，方便從文章連結直接帶入 */
function fromQuery(){
  var q = new URLSearchParams(location.search);
  if (q.get("mode") && /^(stele|compare|custom)$/.test(q.get("mode"))) S.mode = q.get("mode");
  if (q.get("stele") && CFG.steles[q.get("stele")]) { S.stele = q.get("stele"); S.customStele = q.get("stele"); }
  if (q.get("t")) { if (S.mode === "compare") S.compare = q.get("t").slice(0, 40); else { S.mode = "custom"; S.custom = q.get("t").slice(0, 300); } }
}

fromQuery();
bind(); bindShare(); syncUI(); render();
})();
