/* 織圖換色編輯器：介面。畫作品的程式接在 ../yarn-palette/main.js 的「資料」到「狀態」之間，辨識在 chart.js。
   本檔不出現「和號」字元（core §3-1）。文字在 content.py。 */
var U = TX[PL].ui;
function f_(t){ var a = [].slice.call(arguments, 1); return t.replace(/[{](\d)[}]/g, function(_, k){ return a[k]; }); }
function $(id){ return document.getElementById(id); }
function mk(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function toast(t){ var el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function(){ el.classList.remove("on"); }, 2600); }

/* ===== 追蹤（core §3-1）：不送圖片內容，也不送檔名 ===== */
var DBG = /[?]hy_debug=1/.test(location.search);
function track(name, p){
  try{
    p = p || {};
    if (DBG) { p.debug_mode = true; console.log("[hy-tool]", name, p); }
    if (typeof gtag === "function") gtag("event", name, p);
    else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(["event", name, p]); }
  }catch(e){}
}
var entry = "direct", startSent = false, resultSent = false, editSent = false;
function start(){ if (startSent) return; startSent = true; track("tool_start", {entry_point:entry}); }
/* 第一次有自己的結果：讀進照片，或動手改過織圖、顏色 */
function result(){ start(); if (resultSent) return; resultSent = true; track("tool_result", {option:T.from, source:T.work, item_count:T.n}); }
function picked(kind, v){ start(); track("chart_pick", {source:kind, option:String(v)}); }

var T = {from:"sample", tpl:"", lock:false, blank:true, img:null, w:0, h:0, pts:[], F:null, gx:null, gy:null, R:null, use:[], cols:[], n:3, scheme:"contrast", fam:null, famI:0, byFam:false, seed:0, favI:0, work:PL === "en" ? "sweater" : "hat", st:2, grey:false, G:null, tool:"see", pen:1, mir:false, zoom:1, undo:[], redo:[], under:false, focus:-1};
/* 照片色系：有的話，新開的織圖都從這組挑顏色 */
function famCols(i){ T.byFam = true; var F = T.fam, o = spread([F[i]].concat(F.filter(function(_, q){ return q !== i; })), T.n); return o.length < T.n ? scheme(T.scheme, o.slice(0,3), T.n, T.seed, "fairisle") : o; }
function newCols(f){ if (T.fam) T.cols = famCols(T.famI); else mixCols(f); }
function cname(i){ return i ? f_(U.acc, i) : U.main; }
$("file").addEventListener("change", function(){
  var f = $("file").files[0]; if (!f) return; start(); toast(U.busy);
  var u = URL.createObjectURL(f), im = new Image(), bad = function(){ URL.revokeObjectURL(u); toast(U.bad); track("chart_read", {result:"error"}); };
  im.onerror = bad;
  /* 先讓「讀取中」顯示出來再開始算 */
  im.onload = function(){ setTimeout(function(){
    var was = [T.blank, T.from, T.lock, T.tpl];
    try{
      var k = Math.min(1, 1600/Math.max(im.naturalWidth, im.naturalHeight)), c = mk("canvas"), g = c.getContext("2d");
      c.width = Math.max(40, Math.round(im.naturalWidth*k)); c.height = Math.max(40, Math.round(im.naturalHeight*k)); g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(im, 0, 0, c.width, c.height);
      var data = g.getImageData(0,0,c.width,c.height), q = Chart.corners(data);
      T.im = im; T.img = c; T.w = c.width; T.h = c.height; T.data = data; T.pts = q.pts; T.blank = false; T.lock = true; T.from = "photo"; T.tpl = ""; T.undo = [];
      $("fr-n").textContent = q.ok ? U.found : U.lost; $("s1").hidden = false; auto(); URL.revokeObjectURL(u);
      $("toast").classList.remove("on"); $("s1").scrollIntoView({block:"start", behavior:calm()});
      result(); track("chart_read", {result:q.ok ? "ok" : "manual", option:T.isCol ? "color" : "mono", item_count:T.R.groups.length});
    }catch(e){ T.blank = was[0]; T.from = was[1]; T.lock = was[2]; T.tpl = was[3]; if (T.blank) $("s1").hidden = true; bad(); }
  }, 60); };
  im.src = u; $("file").value = "";
});
function calm(){ return matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"; }

/* ===== 1. 外框與格數 ===== */
function auto(){ T.F = Chart.flat(T.data, T.pts); T.gx = Chart.count(T.F, true); T.gy = Chart.count(T.F, false); analyse(true); }
function setN(ax, n){ n = Math.max(3, Math.min(160, Math.round(n) || 3)); T[ax ? "gx" : "gy"] = Chart.fit(T.F, ax, n); analyse(true); }
function draw1(){
  var c = $("frame"), g = c.getContext("2d"), f = Chart.homo(T.pts), i, a, b; c.width = T.w; c.height = T.h; g.drawImage(T.img, 0, 0);
  if (!T.moving) { g.strokeStyle = "rgba(0,120,215,.75)"; g.lineWidth = Math.max(1, T.w/700);
    var u = function(G, i, N){ return (G.a+i*G.d)/N*(1+2*Chart.PAD) - Chart.PAD; }, x0 = u(T.gx,0,T.F.W), x1 = u(T.gx,T.gx.n,T.F.W), y0 = u(T.gy,0,T.F.H), y1 = u(T.gy,T.gy.n,T.F.H);
    g.beginPath();
    for (i = 0; i <= T.gx.n; i++) { a = f(u(T.gx,i,T.F.W), y0); b = f(u(T.gx,i,T.F.W), y1); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); }
    for (i = 0; i <= T.gy.n; i++) { a = f(x0, u(T.gy,i,T.F.H)); b = f(x1, u(T.gy,i,T.F.H)); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); }
    g.stroke(); }
  g.strokeStyle = "#0b63c5"; g.lineWidth = Math.max(2, T.w/300); g.beginPath(); T.pts.forEach(function(p, i){ if (i) g.lineTo(p[0],p[1]); else g.moveTo(p[0],p[1]); }); g.closePath(); g.stroke();
  [].forEach.call(document.querySelectorAll("#frame-w button"), function(e, i){ e.style.left = T.pts[i][0]/T.w*100 + "%"; e.style.top = T.pts[i][1]/T.h*100 + "%"; });
  $("nx").value = T.gx.n; $("ny").value = T.gy.n;
}
[0,1,2,3].forEach(function(i){
  var e = mk("button"); e.type = "button"; e.setAttribute("aria-label", f_(U.cornerL, U.corner[i])); $("frame-w").appendChild(e);
  var to = function(x, y){ T.pts[i] = [Math.max(0, Math.min(T.w-1, x)), Math.max(0, Math.min(T.h-1, y))]; };
  var zoom = function(on){ var z = $("zoom"), g = z.getContext("2d"), s = T.w/10; z.hidden = !on; if (!on) return; z.style.left = T.pts[i][0] < T.w/2 ? "auto" : "8px"; z.style.right = T.pts[i][0] < T.w/2 ? "8px" : "auto"; g.fillStyle = "#fff"; g.fillRect(0,0,240,240); g.drawImage(T.img, T.pts[i][0]-s/2, T.pts[i][1]-s/2, s, s, 0, 0, 240, 240); g.strokeStyle = "#0b63c5"; g.lineWidth = 2; g.beginPath(); g.moveTo(120,0); g.lineTo(120,240); g.moveTo(0,120); g.lineTo(240,120); g.stroke(); };
  e.addEventListener("pointerdown", function(ev){ ev.preventDefault(); e.focus({preventScroll:true}); try{ e.setPointerCapture(ev.pointerId); }catch(x){} T.moving = true; zoom(true); draw1(); });
  e.addEventListener("pointermove", function(ev){ if (!T.moving) return; var r = $("frame").getBoundingClientRect(); to((ev.clientX-r.left)/r.width*T.w, (ev.clientY-r.top)/r.height*T.h); zoom(true); draw1(); });
  ["pointerup","pointercancel"].forEach(function(n){ e.addEventListener(n, function(){ if (!T.moving) return; T.moving = false; zoom(false); auto(); }); });
  e.addEventListener("keydown", function(ev){ var d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[ev.key]; if (!d) return; ev.preventDefault(); to(T.pts[i][0]+d[0]*2, T.pts[i][1]+d[1]*2); auto(); });
});
$("nx").addEventListener("change", function(){ setN(true, +$("nx").value); }); $("ny").addEventListener("change", function(){ setN(false, +$("ny").value); });
[["nx-",true,-1],["nx+",true,1],["ny-",false,-1],["ny+",false,1]].forEach(function(q){ $(q[0]).addEventListener("click", function(){ setN(q[1], T[q[1] ? "gx" : "gy"].n + q[2]); }); });

/* ===== 2. 符號 → 顏色 ===== */
function analyse(fresh){
  T.R = Chart.read(T.F, T.gx, T.gy); var G = T.R.groups, coloured = G.filter(function(o){ return Math.max(Math.abs(o.ch[0]), Math.abs(o.ch[1]), Math.abs(o.ch[2])) > 0.07; }).length;
  T.n = Math.max(2, Math.min(5, G.length)); T.pen = Math.min(T.pen, T.n-1);
  if (T.undo.length) toast(U.reread);
  T.G = {w:T.R.w, h:T.R.h, src:T.R.map.slice(), col:T.R.map.map(function(){ return 0; })}; T.undo = []; T.redo = []; T.same = true; T.focus = -1;
  /* 出現最多的當底色，其他依序是配色；超過 5 種先併到底色 */
  var ord = G.map(function(o, i){ return i; }).sort(function(a, b){ return G[b].n-G[a].n; }); T.use = []; ord.forEach(function(g, i){ T.use[g] = i < 5 ? i : 0; });
  T.isCol = coloured > 0;
  if (T.isCol) { T.cols = ord.slice(0,T.n).map(function(g){ return r2h(G[g].rgb); }); while (T.cols.length < T.n) T.cols.push("#3b3d42"); } else if (T.cols.length !== T.n) newCols(T.cols.slice(0,1));
  draw1(); groups(); paint(); keep();
}
function mixCols(f){ T.byFam = false; T.cols = scheme(T.scheme, f || [T.cols[0] || CHART[30][1]], T.n, T.seed, "fairisle"); }
/* 從原圖（沒縮小過的）裁出一格，順便拉正 */
function thumb(c, k){
  var f = Chart.homo(T.pts), z = 168, m = -0.05, col = k % T.gx.n, row = Math.floor(k/T.gx.n), g = c.getContext("2d"), K = T.im.naturalWidth/T.w, sh = T.R.off(col, row);
  var at_ = function(a, b){ var u = (T.gx.a + (col+a)*T.gx.d)/T.F.W*(1+2*Chart.PAD) - Chart.PAD, v = (T.gy.a + (row+b)*T.gy.d)/T.F.H*(1+2*Chart.PAD) - Chart.PAD, p = f(u + sh[0]/T.F.W*(1+2*Chart.PAD), v + sh[1]/T.F.H*(1+2*Chart.PAD)); return [p[0]*K, p[1]*K]; };
  var p = at_(-m,-m), q = at_(1+m,-m), r = at_(-m,1+m), a = (q[0]-p[0])/z, b = (q[1]-p[1])/z, e = (r[0]-p[0])/z, h = (r[1]-p[1])/z, D = a*h - b*e;
  c.width = c.height = z; g.imageSmoothingQuality = "high"; g.fillStyle = "#fff"; g.fillRect(0,0,z,z);
  /* 原圖座標 → 小圖座標（反矩陣） */
  g.setTransform(h/D, -b/D, -e/D, a/D, (e*p[1]-h*p[0])/D, (b*p[0]-a*p[1])/D); g.drawImage(T.im, 0, 0);
  if (T.isCol) return;
  /* 黑白織圖：拉開黑白，翻拍變灰也看得清楚。整張圖用同一個標準，空白才不會變髒 */
  var d = g.getImageData(0,0,z,z), a = d.data, W_ = localW(col,row); for (var i = 0; i < a.length; i += 4) { var y = 0.3*a[i] + 0.59*a[i+1] + 0.11*a[i+2]; y = Math.max(0, Math.min(1, (y/W_ - 0.35)/0.5))*255; a[i] = a[i+1] = a[i+2] = y; } g.putImageData(d,0,0);
}
/* 這一格附近的紙有多白 */
function localW(c, r){ var F = T.F, x = Math.round(T.gx.a+(c+.5)*T.gx.d), y = Math.round(T.gy.a+(r+.5)*T.gy.d), R = Math.round(Math.max(T.gx.d,T.gy.d)*3), v = []; for (var j = Math.max(0,y-R); j < Math.min(F.H,y+R); j += 3) for (var i = Math.max(0,x-R); i < Math.min(F.W,x+R); i += 3) v.push(F.g[j*F.W+i]); v.sort(function(a,b){ return a-b; }); return Math.max(90, v[Math.floor(v.length*0.95)] || 255); }
function groups(){
  if (T.blank) { $("s1").hidden = true; return; }
  var ul = $("gr"), G = T.R.groups; ul.textContent = "";
  $("gr-n").textContent = f_(U.groups, G.length) + (G.length > 8 ? U.gMany : (T.isCol ? U.gCol : U.gBw));
  G.forEach(function(o, i){
    var li = mk("li"), c = mk("canvas"); thumb(c, o.pick);
    var tb = mk("button", "kc-sym"); tb.type = "button"; tb.setAttribute("aria-label", f_(U.where, i+1)); tb.setAttribute("aria-pressed", T.focus === i ? "true" : "false"); tb.appendChild(c); tb.addEventListener("click", function(){ T.focus = T.focus === i ? -1 : i; groups(); draw2(); });
    li.appendChild(tb); li.appendChild(mk("span", "kc-n", f_(U.cells, o.n))); var box = mk("div", "kc-dots"); box.setAttribute("role", "group"); box.setAttribute("aria-label", f_(U.symL, i+1));
    T.cols.forEach(function(h, k){ var b = mk("button", "kc-dot"); b.type = "button"; b.style.setProperty("--c", h); b.setAttribute("aria-label", f_(U.use, cname(k))); b.setAttribute("aria-pressed", T.use[i] === k ? "true" : "false"); b.addEventListener("click", function(){ T.use[i] = k; groups(); paint(); keep(); picked("symbol", k); $("gr").children[i].querySelectorAll(".kc-dot")[k].focus({preventScroll:true}); }); box.appendChild(b); });
    li.appendChild(box); ul.appendChild(li);
  });
}
/* ===== 3. 織圖編輯器：src＝符號編號（跟著符號換色），-1＝手動畫的，顏色看 col ===== */
function at(r, c){ var i = r*T.G.w + c, g = T.G.src[i]; return Math.min(T.n-1, g < 0 ? T.G.col[i] : T.use[g]); }
$("swap").addEventListener("click", function(){ var t = T.cols[0]; T.cols[0] = T.cols[1]; T.cols[1] = t; groups(); paint(); keep(); picked("swap", "on"); });
function copyG(){ return {w:T.G.w, h:T.G.h, src:T.G.src.slice(), col:T.G.col.slice(), same:T.same}; }
/* 每次造訪記一次：從照片讀進來的圖被手動改，表示辨識可能有錯 */
function edited(){ T.tpl = ""; result(); if (editSent) return; editSent = true; track("chart_edit", {source:T.from, option:T.tool}); }
function mark(){ T.undo.push(copyG()); if (T.undo.length > 60) T.undo.shift(); T.redo = []; }
function back(a, b){ if (!a.length) return; b.push(copyG()); var g = a.pop(); T.same = g.same; T.G = g; paint(); keep(); }
$("undo").addEventListener("click", function(){ back(T.undo, T.redo); }); $("redo").addEventListener("click", function(){ back(T.redo, T.undo); });
document.addEventListener("keydown", function(e){ if (!T.G) return; if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!(e.ctrlKey || e.metaKey)) return; var k = e.key.toLowerCase(); if (k === "z") { e.preventDefault(); if (e.shiftKey) back(T.redo, T.undo); else back(T.undo, T.redo); } if (k === "y") { e.preventDefault(); back(T.redo, T.undo); } });
function put(r, c, v){ var one = function(c){ var i = r*T.G.w+c; T.G.src[i] = -1; T.G.col[i] = v; }; one(c); if (T.mir) one(T.G.w-1-c); }
function fill(r, c, v){ var a = at(r,c), w = T.G.w, h = T.G.h, st = [[r,c]]; if (a === v) return; while (st.length) { var p = st.pop(); if (p[0] < 0) continue; if (p[1] < 0) continue; if (p[0] >= h) continue; if (p[1] >= w) continue; if (at(p[0],p[1]) !== a) continue; T.G.src[p[0]*w+p[1]] = -1; T.G.col[p[0]*w+p[1]] = v; st.push([p[0]+1,p[1]],[p[0]-1,p[1]],[p[0],p[1]+1],[p[0],p[1]-1]); } }
/* 加減針、排：從右邊或下面 */
function resize(w, h){
  if (w < 2) return; if (h < 2) return; if (w > 160) return; if (h > 160) return;
  mark(); var o = T.G, n = {w:w, h:h, src:[], col:[]};
  for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) { var i = r*o.w+c, ok = r < o.h ? c < o.w : false; n.src.push(ok ? o.src[i] : -1); n.col.push(ok ? o.col[i] : 0); }
  T.G = n; T.same = false; edited(); paint(); keep();
}
[["w-",-1,0],["w+",1,0],["h-",0,-1],["h+",0,1]].forEach(function(q){ $(q[0]).addEventListener("click", function(){ resize(T.G.w+q[1], T.G.h+q[2]); picked("resize", q[0]); }); });
$("clear").addEventListener("click", function(){ mark(); T.G.src = T.G.src.map(function(){ return -1; }); T.G.col = T.G.src.map(function(){ return 0; }); edited(); groups(); paint(); keep(); picked("clear", "all"); });
$("flip").addEventListener("click", function(){ T.mir = !T.mir; draw2(); picked("mirror", T.mir ? "on" : "off"); });
$("under").addEventListener("click", function(){ T.under = !T.under; draw2(); picked("compare", T.under ? "on" : "off"); });
$("fewer").addEventListener("click", function(){ if (T.n > 2) { T.n--; T.cols.pop(); T.pen = Math.min(T.pen, T.n-1); groups(); paint(); keep(); picked("num", T.n); } });
$("more").addEventListener("click", function(){ if (T.n > 4) { toast(U.max); return; } T.n++; var add = scheme(T.scheme, T.cols.slice(0,3), T.n, T.seed, "fairisle").filter(function(h){ return T.cols.every(function(o){ return dist(o, h) > 0.05; }); })[0] || "#9c9b99"; T.cols.push(add); T.pen = T.n-1; T.tool = "pen"; groups(); paint(); keep(); picked("num", T.n); });
/* 原圖拉正後墊在下面對照 */
function flatPic(){ var F = T.F; if (T.picOf === F) return T.pic; var c = mk("canvas"), g = c.getContext("2d"), d; c.width = F.W; c.height = F.H; d = g.createImageData(F.W, F.H); for (var i = 0; i < F.W*F.H; i++) { d.data[i*4] = F.rgb[i*3]; d.data[i*4+1] = F.rgb[i*3+1]; d.data[i*4+2] = F.rgb[i*3+2]; d.data[i*4+3] = 255; } g.putImageData(d,0,0); T.picOf = F; T.pic = c; return c; }
function draw2(){
  var c = $("read"), g = c.getContext("2d"), W = T.G.w, H = T.G.h, s = Math.max(10, Math.floor(1100/Math.max(W,H))), bad = 0, r, k, pic = T.blank ? false : (T.same ? T.under : false); c.width = W*s+1; c.height = H*s+1; T.s = s;
  if (pic) g.drawImage(flatPic(), T.gx.a, T.gy.a, T.gx.d*T.gx.n, T.gy.d*T.gy.n, 0, 0, W*s, H*s);
  for (r = 0; r < H; r++) for (k = 0; k < W; k++) {
    var h = T.cols[at(r,k)], src = T.G.src[r*W+k];
    if (pic) { g.fillStyle = h; g.fillRect((k+.6)*s, (r+.6)*s, s*.4, s*.4); }
    else { g.globalAlpha = T.focus >= 0 ? (src === T.focus ? 1 : 0.18) : 1; g.fillStyle = h; g.fillRect(k*s, r*s, s, s); g.globalAlpha = 1; }
  }
  g.lineWidth = 1; [[1,"rgba(128,128,128,.5)"],[10,"rgba(40,40,40,.85)"]].forEach(function(q){ g.strokeStyle = q[1]; g.beginPath(); for (r = 0; r <= H; r++) if ((H-r) % q[0] === 0) { g.moveTo(0,r*s+.5); g.lineTo(W*s,r*s+.5); } for (k = 0; k <= W; k++) if ((W-k) % q[0] === 0) { g.moveTo(k*s+.5,0); g.lineTo(k*s+.5,H*s); } g.stroke(); });
  g.lineWidth = 3; if (!T.blank) if (T.same) T.R.sure.forEach(function(v, i){ if (v) return; if (T.G.src[i] < 0) return; bad++; g.strokeStyle = "#e0162b"; g.strokeRect((i % W)*s+2, Math.floor(i/W)*s+2, s-4, s-4); });
  c.style.width = T.zoom*100 + "%"; c.style.touchAction = T.tool === "see" ? "auto" : "none"; c.style.cursor = T.tool === "see" ? "default" : "crosshair";
  $("read-n").textContent = f_(U.size, W, H) + (PL === "zh" ? "。" : "") + (bad ? f_(U.unsure, bad) : "") + U.tips[T.tool];
  var pb = $("pens"); pb.textContent = ""; T.cols.forEach(function(h, i){ var b = mk("button", "kc-dot"); b.type = "button"; b.style.setProperty("--c", h); b.setAttribute("aria-label", f_(U.pen, cname(i))); b.setAttribute("aria-pressed", T.pen === i ? "true" : "false"); b.addEventListener("click", function(){ T.pen = i; if (T.tool === "see") T.tool = "pen"; draw2(); $("pens").children[i].focus({preventScroll:true}); }); pb.appendChild(b); });
  press($("tools"), T.tool); press($("zooms"), T.zoom); $("flip").setAttribute("aria-pressed", T.mir ? "true" : "false"); $("under").setAttribute("aria-pressed", pic ? "true" : "false"); $("under").hidden = T.blank ? true : !T.same;
  $("fewer").disabled = T.n < 3; $("more").disabled = T.n > 4; rowNote();
  $("undo").disabled = !T.undo.length; $("redo").disabled = !T.redo.length;
}
(function(){
  var c = $("read"), on = false, last = null, spot = function(ev){ var b = c.getBoundingClientRect(); return [Math.floor((ev.clientY-b.top)/b.height*T.G.h), Math.floor((ev.clientX-b.left)/b.width*T.G.w)]; };
  var okp = function(p){ if (p[0] < 0) return false; if (p[1] < 0) return false; if (p[0] >= T.G.h) return false; return p[1] < T.G.w; };
  /* 拖快時中間的格子也補上 */
  var line = function(a, b){ var n = Math.max(Math.abs(a[0]-b[0]), Math.abs(a[1]-b[1]), 1); for (var i = 0; i <= n; i++) { var p = [Math.round(a[0]+(b[0]-a[0])*i/n), Math.round(a[1]+(b[1]-a[1])*i/n)]; if (okp(p)) put(p[0], p[1], T.pen); } };
  c.addEventListener("pointerdown", function(ev){ if (T.tool === "see") return; if (ev.button) return; ev.preventDefault(); var p = spot(ev); if (!okp(p)) return; mark(); T.focus = -1; edited(); if (T.tool === "fill") { fill(p[0], p[1], T.pen); groups(); paint(); keep(); return; } on = true; last = p; try{ c.setPointerCapture(ev.pointerId); }catch(e){} put(p[0], p[1], T.pen); draw2(); });
  c.addEventListener("pointermove", function(ev){ if (!on) return; var p = spot(ev); if (String(p) === String(last)) return; line(last, p); last = p; draw2(); });
  ["pointerup","pointercancel"].forEach(function(n){ c.addEventListener(n, function(){ if (!on) return; on = false; groups(); paint(); keep(); }); });
})();

/* 存在這台裝置，下次可以接著改 */
var KEY = "hy_chart_draft"; /* 只存每格的顏色編號，不存照片 */
function pack(){ var a = ""; for (var r = 0; r < T.G.h; r++) for (var c = 0; c < T.G.w; c++) a += at(r,c); return JSON.stringify({w:T.G.w, h:T.G.h, a:a, c:T.cols, p:T.lock ? 1 : 0, t:T.tpl}); }
/* 只看範例、還沒動手改時不存，免得蓋掉上次的織圖 */
function keep(){ if (T.tpl) return; try{ localStorage.setItem(KEY, pack()); }catch(e){} }
function draft(txt){ try{ var d = JSON.parse(txt || localStorage.getItem(KEY)); if (!d) return null; if (!/^[0-4]+$/.test(d.a)) return null; if (d.a.length !== d.w*d.h) return null; if (!Array.isArray(d.c)) return null; if (d.c.length < 2) return null; if (d.c.length > 5) return null; return d.c.every(function(h){ return /^#[0-9a-f]{6}$/.test(h); }) ? d : null; }catch(e){ return null; } }
function open_(w, h, a, cols, from, tool, lock){ T.blank = true; T.lock = !!lock; T.isCol = false; T.from = from; T.n = cols.length; T.cols = cols.slice(); T.G = {w:w, h:h, src:a.map(function(){ return -1; }), col:a}; T.undo = []; T.redo = []; T.same = false; T.focus = -1; T.tool = tool; T.pen = 1; T.tpl = ""; groups(); paint(); }
$("blank").addEventListener("click", function(){ var a = []; T.n = 3; newCols(); while (a.length < 24*24) a.push(0); open_(24, 24, a, T.cols, "blank", "pen"); picked("begin", "blank"); $("read").scrollIntoView({block:"center", behavior:calm()}); });
$("resume").addEventListener("click", function(){ var d = draft(); if (!d) return; open_(d.w, d.h, d.a.split("").map(Number), d.c, "draft", "see", d.p); picked("begin", "resume"); });
/* 範例花樣：都是常見的傳統幾何圖案，自己畫的 */
var HEART = ["..........",".xx...xx..","xxxx.xxxx.","xxxxxxxxx.","xxxxxxxxx.",".xxxxxxx..","..xxxxx...","...xxx....","....x.....",".........."];
var TREE = ["............",".....x......","....xxx.....","...xxxxx....","....xxx.....","...xxxxx....","..xxxxxxx...","...xxxxx....","..xxxxxxx...",".xxxxxxxxx..",".....o......",".....o......","............"];
var SAMPLES = {
  band:[24, FAIR_LEN, 4, function(r, c){ return fair(r, c, 4); }],
  star:[24, 16, 3, function(r, c){ if (r === 0) return c % 2 ? 2 : 0; if (r === 15) return 0; if (r === 14) return 0; return r < 14 ? (ch(STAR, r-1, c) ? 1 : 0) : 0; }],
  heart:[20, 20, 3, function(r, c){ return HEART[r % 10].charAt((c + (r > 9 ? 5 : 0)) % 10) === "x" ? (r > 9 ? 2 : 1) : 0; }],
  hound:[16, 16, 2, function(r, c){ var up = (((c - r) % 4) + 4) % 4 < 2; return (up ? c % 8 : r % 8) < 4 ? 0 : 1; }],
  tree:[24, 13, 3, function(r, c){ return {x:1, o:2}[TREE[r].charAt(c % 12)] || 0; }]
};
function sample(k, f){ var s = SAMPLES[k], a = []; for (var r = 0; r < s[1]; r++) for (var c = 0; c < s[0]; c++) a.push(s[3](r, c)); T.n = s[2]; newCols(f); open_(s[0], s[1], a, T.cols, "sample", "see"); T.tpl = k; press($("tpl"), k); }

/* ===== 4. 作品預覽 ===== */
function draw3(){
  var cv = $("stage"), g = cv.getContext("2d"), W = T.G.w, H = T.G.h, box = BOX[T.work], sr = T.st*0.86, rows = Math.ceil((box[1]-box[0])/sr), off = (H - rows % H) % H, /* 從最下面一排開始織 */ mid = Math.round(50/T.st - W/2);
  g.setTransform(1,0,0,1,0,0); g.fillStyle = "#f7f4f2"; g.fillRect(0,0,cv.width,cv.height);
  T.share = drawWork(g, 40, 40, cv.width-80, T.work, "fairisle", T.cols, {grey:T.grey, st:T.st, at:function(r, c){ return at((r+off) % H, (((c-mid) % W) + W) % W); }});
  $("float").getContext("2d").drawImage(cv, 0, 0, 220, 220);
  $("part").textContent = rows < H ? f_(U.part, rows) : "";
  var ul = $("pal"); ul.textContent = ""; var nm = names(T.cols);
  var pct = T.share.map(function(v){ return Math.round(v*100); });
  T.cols.forEach(function(h, i){
    var li = mk("li"), lb = mk("label", "yarn"), p = mk("input"), d = mk("div", "sw-t"); p.type = "color"; p.value = h; lb.style.setProperty("--c", h); p.setAttribute("aria-label", f_(U.change, nm[i]));
    p.addEventListener("input", function(){ lb.style.setProperty("--c", p.value); }); p.addEventListener("change", function(){ T.cols[i] = p.value; result(); groups(); paint(); keep(); picked("swatch", i + 1); });
    lb.appendChild(p); li.appendChild(lb); d.appendChild(mk("b", "", nm[i])); d.appendChild(mk("span", "hex", h.toUpperCase())); d.appendChild(mk("span", "", cname(i) + (PL === "en" ? ", " : "・") + f_(U.pct, pct[i]))); li.appendChild(d); ul.appendChild(li);
  });
  var L = T.cols.map(function(h){ return lab(h)[0]; }), near = -1; for (var q = 1; q < T.n; q++) if (near < 0) if (T.share[q] > 0.03) if (Math.abs(L[q]-L[0]) < 0.12) near = q;
  $("check").hidden = near < 0; $("check").textContent = near < 0 ? "" : f_(U.close, nm[0], nm[near]);
  $("dlc").hidden = T.lock; /* 從照片讀的織圖不提供整張下載：著作權是設計師的 */
  $("to-pal").href = $("to-pal").getAttribute("href").split("#")[0] + "#k=" + T.cols.slice(0,3).map(function(h){ return h.slice(1); }).join("-");
  cv.setAttribute("aria-label", TX[PL].works[T.work].n + (PL === "en" ? ": " : "：") + nm.join(U.sep));
  shopUi(T.work, false);
  press($("works"), T.work); press($("schemes"), T.byFam ? "" : T.scheme); famPress(); press($("size"), T.st); $("grey").setAttribute("aria-pressed", T.grey ? "true" : "false");
  $("prompt").value = U.prompt.join("\n").replace("{0}", TX[PL].works[T.work].p).replace("{1}", T.cols.map(function(h, i){ return T.share[i] ? f_(U.pline, cname(i), nm[i], h.toUpperCase(), Math.max(1, pct[i])) : ""; }).filter(Boolean).join("\n"));
}
function press(box, v){ [].forEach.call(box.querySelectorAll("[data-v]"), function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v") === String(v) ? "true" : "false"); }); }
function paint(){ draw2(); draw3(); press($("tpl"), T.tpl); }
/* 每排幾色、渡線最長幾針（花樣會左右重複，所以頭尾相接一起算） */
function rowNote(){
  var W = T.G.w, H = T.G.h, most = 1, far = 0, at_ = 0;
  for (var r = 0; r < H; r++) {
    var pos = {}; for (var c = 0; c < W; c++) { var v = at(r,c); (pos[v] = pos[v] || []).push(c); }
    var ks = Object.keys(pos); most = Math.max(most, ks.length); if (ks.length < 2) continue;
    ks.forEach(function(k){ var p = pos[k]; p.forEach(function(x, i){ var gap = (i + 1 < p.length ? p[i+1] : p[0] + W) - x - 1; if (gap > far) { far = gap; at_ = H - r; } }); });
  }
  var el = $("rows"); el.className = "note" + (most > 2 || far > 7 ? " warn" : "");
  el.textContent = most < 2 ? U.rowNone : f_(far > 7 ? U.rowLong : U.rowOk, most, far, at_) + (most > 2 ? (PL === "en" ? " " : "") + f_(U.rowMany, most) : "");
}
function chipsTo(box, list, on){ list.forEach(function(q){ var b = mk("button", "chip", q[1]); b.type = "button"; b.setAttribute("data-v", q[0]); b.addEventListener("click", function(){ on(q[0]); }); box.appendChild(b); }); }
chipsTo($("tpl"), U.tpl, function(k){ sample(k); picked("begin", k); });
chipsTo($("works"), WORKS.map(function(w){ return [w, TX[PL].works[w].n]; }), function(w){ T.work = w; draw3(); picked("work", w); });
chipsTo($("schemes"), SCHEMES.map(function(s){ return [s, TX[PL].schemes[s]]; }), function(s){ T.scheme = s; mixCols(); groups(); paint(); keep(); result(); picked("scheme", s); });
chipsTo($("size"), U.sizes, function(s){ T.st = +s; draw3(); picked("size", {"2.8":"large", "2":"medium", "1.4":"small"}[s]); });
chipsTo($("tools"), U.tools, function(t){ T.tool = t; draw2(); picked("tool", t); });
chipsTo($("zooms"), [["1","1×"],["2","2×"],["3","3×"]], function(z){ T.zoom = +z; draw2(); picked("zoom", z); });
$("shuffle").addEventListener("click", function(){ if (T.fam) { useFam((T.famI+1) % T.fam.length); picked("shuffle", "photo"); return; } T.seed = (T.seed+1) % 6; T.favI = (T.favI+7) % 36; mixCols([CHART[T.favI][1]]); groups(); paint(); keep(); result(); picked("shuffle", T.scheme); });
$("grey").addEventListener("click", function(){ T.grey = !T.grey; draw3(); picked("grey", T.grey ? "on" : "off"); });

/* 照片色系：點一個當底色，其他顏色從同一組裡重新分配 */
function useFam(i){ T.famI = i; T.cols = famCols(i); groups(); paint(); keep(); result(); }
function famPress(){ [].forEach.call($("photo-c").children, function(b, i){ b.setAttribute("aria-pressed", b.getAttribute("data-h") === (T.byFam ? T.cols[0] : "") ? "true" : "false"); }); }
function setFam(cs){
  var box = $("photo-c"), nm = names(cs); T.fam = cs; T.famI = 0; box.textContent = "";
  cs.forEach(function(h, i){ var b = mk("button", "kc-dot"); b.type = "button"; b.style.setProperty("--c", h); b.setAttribute("data-h", h); b.setAttribute("aria-label", nm[i]); b.title = nm[i]; b.addEventListener("click", function(){ useFam(i); picked("photo", "main"); }); box.appendChild(b); });
  $("photo-r").hidden = false;
}
$("photo").addEventListener("change", function(){
  var f = $("photo").files[0]; if (!f) return; start();
  readPhoto(f, function(cs){ setFam(cs); useFam(0); toast(f_(U.photoDone, cs.length)); picked("photo", "add"); }, function(){ toast(U.bad); });
  $("photo").value = "";
});
var BK = "hy_chart_back";
$("to-photo").addEventListener("click", function(){ try{ sessionStorage.setItem(BK, pack()); }catch(e){} });

/* ===== 匯出 ===== */
function send(cv, name, info, done){
  toast(U.wait);
  try{ cv.toBlob(function(b){
    if (!b) { toast(U.imgFail); return; }
    var down = function(){ var a = mk("a"); a.href = URL.createObjectURL(b); a.download = name; a.setAttribute("data-google-vignette","false"); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000); track("export", info); toast(done); }, f = null;
    /* 手機用系統分享選單，才能存進相簿或直接傳給 AI App */
    try{ if (matchMedia("(pointer:coarse)").matches) { f = new File([b], name, {type:"image/png"}); if (!navigator.canShare) f = null; else if (!navigator.canShare({files:[f]})) f = null; } }catch(e){ f = null; }
    if (!f) { down(); return; }
    navigator.share({files:[f]}).then(function(){ track("export", info); }).catch(function(e){ if (e.name !== "AbortError") down(); });
  }, "image/png"); }catch(e){ toast(U.imgFail); }
}
/* 附出處網址（core §3-2）；放在底邊，不蓋到作品 */
function sign(cv){ var c = mk("canvas"), g = c.getContext("2d"), z = Math.max(16, Math.round(cv.width/42)); c.width = cv.width; c.height = cv.height + z*2.4; g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(cv, 0, 0); g.fillStyle = "#5a524e"; g.font = "500 " + z + 'px "IBM Plex Mono",ui-monospace,Menlo,monospace'; while (g.measureText(YP.short).width > c.width-z*2) { z--; g.font = "500 " + z + 'px "IBM Plex Mono",ui-monospace,Menlo,monospace'; } g.textBaseline = "middle"; g.fillText(YP.short, z, cv.height + (c.height-cv.height)/2); return c; }
$("img").addEventListener("click", function(){ result(); send(sign($("stage")), "knitting-preview-" + T.work + ".png", {method:"image", option:T.from, source:T.work, result:"ref"}, U.saved); });
$("dlc").addEventListener("click", function(){ if (T.lock) return; result(); var f = T.focus; T.focus = -1; draw2(); send(sign($("read")), "knitting-chart.png", {method:"image", option:T.from, source:T.work, result:"chart"}, U.savedC); T.focus = f; });
function copyText(text, ok){
  var fb = function(){ var t = mk("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); var y = false; try{ y = document.execCommand("copy"); }catch(e){} t.remove(); if (y) ok(); else toast(U.copyFail); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, fb); else fb();
}
$("copy").addEventListener("click", function(){ start(); copyText($("prompt").value, function(){ toast(U.copied); track("export", {method:"copy_text", option:T.from, source:T.work}); }); });

/* ===== 分享、FAQ、連結 ===== */
$("s-native").addEventListener("click", function(){
  if (navigator.share) navigator.share({title:YP.name, url:YP.url}).then(function(){ track("share", {method:"native", content_type:"tool"}); }).catch(function(e){ if (e.name === "AbortError") track("share_cancel", {method:"native", content_type:"tool"}); });
  else $("s-copy").click();
});
if ($("s-line")) $("s-line").addEventListener("click", function(){ track("share", {method:"line", content_type:"tool"}); window.open("https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(YP.url), "_blank", "noopener"); });
$("s-copy").addEventListener("click", function(){ copyText(YP.url, function(){ toast(U.link); track("share", {method:"copy_link", content_type:"tool"}); }); });
document.addEventListener("click", function(ev){
  var a = ev.target.closest ? ev.target.closest("[data-cta]") : null; if (!a) return;
  var p = {cta_id:a.getAttribute("data-cta"), cta_type:a.getAttribute("data-cta-type") || "other", link_url:(a.href || "").split("#")[0]};
  if (a.getAttribute("data-option")) p.option = a.getAttribute("data-option"); track("cta_click", p);
});
[].forEach.call(document.querySelectorAll(".faq details"), function(d){ d.addEventListener("toggle", function(){ if (d.open) track("faq_open", {option:d.getAttribute("data-q")}); }); });

/* ===== 開始：帶顏色過來、換語言接著做，否則放一個範例 ===== */
var LK = "hy_chart_lang";
[].forEach.call(document.querySelectorAll(".k-langs a"), function(a){ a.addEventListener("click", function(){ if (startSent) { keep(); try{ sessionStorage.setItem(LK, pack()); }catch(e){} } track("lang_switch", {source:"header", from_lang:document.documentElement.getAttribute("data-ga")}); }); });
(function(){
  var had = draft(), lang = null, q = /^#c=([0-9a-f]{6}(?:-[0-9a-f]{6}){0,2})$/i.exec(location.hash);
  try{ lang = sessionStorage.getItem(LK); sessionStorage.removeItem(LK); }catch(e){}
  $("resume").hidden = !had;
  var open = function(d){ open_(d.w, d.h, d.a.split("").map(Number), d.c, "draft", "see", d.p); if (SAMPLES[d.t]) { T.from = "sample"; T.tpl = d.t; press($("tpl"), d.t); } };
  var go = lang ? draft(lang) : null; if (go) { open(go); return; }
  var fam = famHash(), back = null;
  if (fam) { /* 從照片選色工具回來：接著用剛才的織圖，換上新的色系 */
    entry = "color_palette"; setFam(fam); try{ back = sessionStorage.getItem(BK); }catch(e){}
    back = back ? draft(back) : null; if (back) { open(back); T.cols = famCols(0); groups(); paint(); keep(); } else sample(U.tpl[0][0]);
    return;
  }
  if (q) entry = "yarn_palette";
  sample(U.tpl[0][0], q ? q[1].toLowerCase().split("-").map(function(x){ return "#" + x; }) : [{zh:"#b8272d", en:"#22314f", ja:"#264d3b"}[PL]]);
})();
/* 手機：改織圖時，右下角同時看到作品 */
try{
  var fl = $("float-b"), seen = true, inC = false, upd = function(){ fl.hidden = seen ? true : !inC; };
  new IntersectionObserver(function(e){ seen = e[e.length-1].isIntersecting; upd(); }, {threshold:0.25}).observe($("stage"));
  new IntersectionObserver(function(e){ inC = e[e.length-1].isIntersecting; upd(); }).observe($("ctrl"));
  fl.addEventListener("click", function(){ $("stage").scrollIntoView({block:"center", behavior:calm()}); });
}catch(e){}
