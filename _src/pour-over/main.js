/* 手沖新手計時器：原始檔在 _src/pour-over/，改完跑 make_page.py 再跑 build.py。
   本檔不出現「和號」字元（core §3-1）。 */
var DBG = /[?]hy_debug=1/.test(location.search), URL_ = "https://tools.knittinghiyori.com/pour-over-timer/", KEY = "kh_pour_last";
function track(name, p){
  try{
    p = p || {};
    if (DBG) { p.debug_mode = true; console.log("[hy-tool]", name, p); }
    if (typeof gtag === "function") { gtag("event", name, p); }
    else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(["event", name, p]); }
  }catch(e){}
}
function $(id){ return document.getElementById(id); }
function all(s){ return [].slice.call(document.querySelectorAll(s)); }
function toast(t){ var el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function(){ el.classList.remove("on"); }, 2200); }

/* ===== 配方：sec 秒數、w 倒到幾克 [1 杯, 2 杯]、say 等待時的一句話 ===== */
var R = {
  v60: { c: [15, 30], w: [225, 450], prep: "濾紙放進濾杯，用熱水沖一下再倒掉", grind: "中研磨，像砂糖", steps: [
    { n: "悶蒸", sec: 30, w: [30, 60], say: "先別急，讓咖啡粉醒一醒。" },
    { n: "第一次注水", sec: 45, w: [110, 225], say: "從中間開始，慢慢畫小圈。" },
    { n: "第二次注水", sec: 45, w: [170, 340], say: "聞到香味了嗎？手放輕一點。" },
    { n: "最後注水", sec: 90, w: [225, 450], say: "水倒完了，剩下的交給時間。" } ] },
  french: { c: [15, 30], w: [225, 450], prep: "壺先用熱水溫一下，再倒掉", grind: "粗研磨，像粗鹽", steps: [
    { n: "倒水", sec: 30, w: [225, 450], say: "一次倒完，咖啡粉都要碰到水。" },
    { n: "浸泡", sec: 240, d: "蓋上蓋子，等一下", say: "四分鐘，剛好看幾頁書。" },
    { n: "壓下去", sec: 30, d: "慢慢壓到底", say: "壓完就倒出來，不要留在壺裡。" } ] }
};
var TIP = {
  v60: { sour: ["下次磨細一點", "會酸，多半是味道還沒出來。磨細一格就好，其他先不要改。", "上次太酸，這次記得磨細一點。"], bitter: ["下次磨粗一點", "會苦，多半是味道出來太多。磨粗一格就好，其他先不要改。", "上次太苦，這次記得磨粗一點。"], ok: ["記住這個磨法", "下次照著一樣的刻度沖，就會是這個味道。", "上次剛剛好，照一樣的磨法沖就對了。"] }
};
TIP.french = TIP.v60;

var S = { b: "v60", c: 0 }, run = false, i = 0, remain = 0, at = 0, lead = 0, tick = 0, warned = false, sound = true, ctx = null, lock = null, started = false;
function rec(){ return R[S.b]; }

/* ===== 聲音與螢幕 ===== */
function beep(f, v, d){
  if (!sound || !ctx) return;
  try{ var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = f; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.05); }catch(e){}
}
function buzz(ms){ try{ if (navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
function chime(){ beep(784, 0.25, 0.9); buzz(120); }
function keepOn(){ try{ if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function(l){ lock = l; if (!run) { if (!lead) letGo(); } }, function(){}); }catch(e){} }
function letGo(){ try{ if (lock) lock.release(); }catch(e){} lock = null; }

/* ===== 畫面 ===== */
function show(p){ $("stage").dataset.phase = p; ["pick", "brew", "done"].forEach(function(x){ $("p-" + x).hidden = x !== p; }); }
function mmss(s){ return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
function doText(k){ var s = rec().steps[k]; return s.d ? s.d : "倒到 " + s.w[S.c] + "g"; }
function pick(){
  var r = rec();
  $("svg-v60").toggleAttribute("hidden", S.b !== "v60"); $("svg-french").toggleAttribute("hidden", S.b !== "french");
  $("n-c").innerHTML = "<b>" + r.c[S.c] + "g</b>，" + r.grind; $("n-w").innerHTML = "<b>" + r.w[S.c] + "g</b>，煮開後等 30 秒到 1 分鐘"; $("n-p").textContent = r.prep;
  var l = null; try{ l = JSON.parse(localStorage.getItem(KEY) || "null"); }catch(e){}
  var tip = l ? (l[S.b] ? TIP[S.b][l[S.b]] : null) : null;
  $("remind").hidden = !tip; $("remind").textContent = tip ? tip[2] : "";
  art(0, false);
}
/* p：整杯進度 0 到 1；pouring：正在倒水 */
function art(p, pouring){
  $("pic").classList.toggle("pouring", pouring); $("pic").classList.toggle("dripping", S.b === "v60" ? (p > 0.04 ? p < 0.99 : false) : false);
  $("steam").toggleAttribute("hidden", p < 1);
  $("lvl").style.transform = "translateY(" + (108 - 82 * Math.max(0, p - 0.05) / 0.95).toFixed(1) + "px)";
  var fill = Math.min(1, p / 0.1), press = Math.max(0, (p - 0.9) / 0.1);
  $("fplvl").style.transform = "translateY(" + (170 - 140 * fill).toFixed(1) + "px)";
  all(".plunge").forEach(function(e){ e.style.transform = "translateY(" + (128 * press).toFixed(1) + "px)"; });
  $("grounds").style.opacity = p < 0.1 ? 0 : 1;
  $("press").style.opacity = $("stage").dataset.phase === "brew" ? (p < 0.1 ? 0 : 1) : 1; /* 倒水時蓋子還沒蓋上 */
}
function total(){ return rec().steps.reduce(function(a, s){ return a + s.sec; }, 0); }
function draw(){
  var st = rec().steps, s = st[i], left = Math.max(0, Math.ceil(remain / 1000)), done = 0;
  $("stepname").textContent = lead ? "拿好水壺" : (i + 1) + "／" + st.length + "　" + s.n;
  if ($("do").textContent !== doText(i)) $("do").textContent = doText(i);
  $("time").textContent = lead ? lead : mmss(left); $("say").textContent = s.say;
  $("next").textContent = i + 1 < st.length ? "下一步：" + doText(i + 1) : "這是最後一步了";
  all("#track i").forEach(function(e, k){ e.style.setProperty("--p", k < i ? 1 : k > i ? 0 : 1 - remain / (s.sec * 1000)); });
  for (var k = 0; k < i; k++) done += st[k].sec;
  var into = s.sec - remain / 1000;
  art((done + into) / total(), lead ? false : (s.w ? (run ? into < Math.min(18, s.sec * 0.5) : false) : false));
  $("pause").textContent = lead ? "馬上開始" : run ? "暫停" : "繼續";
  document.title = lead ? TITLE : mmss(left) + " " + doText(i);
}
var TITLE = document.title;

/* ===== 計時：用真實時間算，切走再回來也準 ===== */
function loop(){
  var now = Date.now();
  if (lead) { lead = Math.max(0, Math.ceil((at - now) / 1000)); if (lead) { draw(); return; } run = true; at = now; chime(); }
  if (!run) return;
  remain -= Math.max(0, now - at); at = now;
  var st = rec().steps, moved = false;
  while (remain <= 0) { if (i + 1 >= st.length) { finish(); return; } i++; remain += st[i].sec * 1000; moved = true; warned = false; }
  if (moved) chime();
  if (remain <= 3000) { if (!warned) { warned = true; if (!moved) { beep(587, 0.12, 0.25); buzz(40); } } }
  draw();
}
function begin(){
  try{ ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); }catch(e){}
  if (!started) { started = true; track("tool_start", { entry_point: "direct" }); }
  i = 0; remain = rec().steps[0].sec * 1000; warned = false; run = false; lead = 3; at = Date.now() + 3000;
  $("track").innerHTML = rec().steps.map(function(s){ return '<i style="flex:' + s.sec + '"></i>'; }).join("");
  show("brew"); draw(); clearInterval(tick); tick = setInterval(loop, 200); keepOn();
  $("stage").scrollIntoView({ block: "start" });
}
function stop(){ run = false; lead = 0; clearInterval(tick); letGo(); document.title = TITLE; }
function finish(){
  stop(); chime(); art(1, false); show("done"); $("advice").innerHTML = ""; all(".taste button").forEach(function(b){ b.setAttribute("aria-pressed", "false"); });
  $("q").focus({ preventScroll: true }); $("stage").scrollIntoView({ block: "start" });
  track("tool_result", { option: S.b === "v60" ? "v60" : "french_press", source: "cups_" + (S.c + 1) });
}
$("go").addEventListener("click", begin);
$("again").addEventListener("click", function(){ pick(); show("pick"); $("stage").scrollIntoView({ block: "start" }); });
$("quit").addEventListener("click", function(){ stop(); pick(); show("pick"); });
$("pause").addEventListener("click", function(){
  if (lead) { at = Date.now(); loop(); return; }
  if (run) { loop(); if (!run) return; run = false; letGo(); } else { run = true; at = Date.now(); keepOn(); }
  draw();
});
$("skip").addEventListener("click", function(){
  if (lead) { at = Date.now(); loop(); return; }
  if (i + 1 >= rec().steps.length) { finish(); return; }
  i++; remain = rec().steps[i].sec * 1000; at = Date.now(); warned = false; draw();
});
$("snd").addEventListener("click", function(){ sound = !sound; this.setAttribute("aria-pressed", sound); this.textContent = sound ? "聲音：開" : "聲音：關"; if (sound) beep(784, 0.2, 0.4); });
document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "visible") { if (run || lead) { loop(); if (run) keepOn(); } } });
all('input[name="b"]').forEach(function(e){ e.addEventListener("change", function(){ S.b = e.value; pick(); }); });
all('input[name="c"]').forEach(function(e){ e.addEventListener("change", function(){ S.c = Number(e.value) - 1; pick(); }); });
all(".taste button").forEach(function(b){ b.addEventListener("click", function(){
  var t = b.dataset.t, tip = TIP[S.b][t], l = {};
  all(".taste button").forEach(function(x){ x.setAttribute("aria-pressed", x === b); });
  $("advice").innerHTML = "<h3>" + tip[0] + "</h3><p>" + tip[1] + "</p>" + (t === "ok" ? "" : "<p>用現成的咖啡粉？改水溫也可以：" + (t === "sour" ? "用剛煮開的水。" : "把水放涼 1 到 2 分鐘再倒。") + "</p>");
  try{ l = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; }catch(e){}
  try{ l[S.b] = t; localStorage.setItem(KEY, JSON.stringify(l)); }catch(e){}
  track("pour_taste", { option: t, source: S.b === "v60" ? "v60" : "french_press" });
}); });
document.addEventListener("click", function(ev){
  var a = ev.target.closest("[data-cta]"); if (!a) return;
  var p = { cta_id: a.dataset.cta, cta_type: a.dataset.ctaType, link_url: a.href }; if (a.dataset.option) p.option = a.dataset.option; track("cta_click", p);
});
all("details").forEach(function(d){ d.addEventListener("toggle", function(){ if (d.open) track("faq_open", { option: d.dataset.q }); }); });
all("[data-share]").forEach(function(b){ b.addEventListener("click", function(){
  var m = b.dataset.share, text = "手沖新手計時器：選好器具，跟著畫面倒水就好";
  function copy(){ navigator.clipboard.writeText(URL_).then(function(){ toast("連結複製好了"); track("share", { method: "copy_link", content_type: "tool" }); }, function(){ toast(URL_); }); }
  if (m === "line") { track("share", { method: "line", content_type: "tool" }); window.open("https://line.me/R/share?text=" + encodeURIComponent(text + " " + URL_), "_blank", "noopener"); return; }
  if (m === "native") { if (navigator.share) { navigator.share({ title: "手沖新手計時器", text: text, url: URL_ }).then(function(){ track("share", { method: "native", content_type: "tool" }); }, function(){ track("share_cancel", { method: "native", content_type: "tool" }); }); return; } }
  copy();
}); });
pick();
