/* 織圖換色原型的介面。辨識在 ../chart.js、畫作品在 ../main.js（make_proto.py 會接起來）。本檔不出現「和號」字元。 */
var T = {img:null, w:0, h:0, pts:[], F:null, gx:null, gy:null, R:null, use:[], cell:[], sure:[], cols:[], n:3, scheme:"contrast", seed:0, fav:"#8da9bd", work:"hat", st:2, grey:false};
function show(id, on){ $(id).hidden = !on; }
function load(src, done){
  var im = new Image(); im.onerror = function(){ toast("這個檔案打不開，請換 JPG 或 PNG"); };
  im.onload = function(){
    var k = Math.min(1, 1600/Math.max(im.naturalWidth, im.naturalHeight)), c = mk("canvas"), g = c.getContext("2d");
    c.width = Math.round(im.naturalWidth*k); c.height = Math.round(im.naturalHeight*k); g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(im, 0, 0, c.width, c.height);
    T.im = im; T.img = c; T.w = c.width; T.h = c.height; T.data = g.getImageData(0,0,c.width,c.height);
    var q = Chart.corners(T.data); T.pts = q.pts; $("fr-n").textContent = q.ok ? "已自動框出織圖。藍點如果沒對準四個角，直接拖過去。" : "這張抓不到外框，請把四個藍點拖到織圖的四個角。";
    show("s1", true); show("s2", true); show("s3", true); auto(); if (done) done();
  };
  im.src = src;
}
$("file").addEventListener("change", function(){ var f = $("file").files[0]; if (!f) return; var u = URL.createObjectURL(f); load(u, function(){ URL.revokeObjectURL(u); }); $("file").value = ""; });
[].forEach.call(document.querySelectorAll("[data-s]"), function(b){ b.addEventListener("click", function(){ load(SAMPLES[b.getAttribute("data-s")]); }); });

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
  [].forEach.call(document.querySelectorAll(".h"), function(e, i){ e.style.left = T.pts[i][0]/T.w*100 + "%"; e.style.top = T.pts[i][1]/T.h*100 + "%"; });
  $("nx").value = T.gx.n; $("ny").value = T.gy.n;
}
[0,1,2,3].forEach(function(i){
  var e = mk("button", "h"); e.type = "button"; e.setAttribute("aria-label", ["左上","右上","右下","左下"][i] + "角，可用方向鍵移動"); $("frame-w").appendChild(e);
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
  T.n = Math.max(2, Math.min(5, G.length)); T.fix = {};
  /* 出現最多的當底色，其他依序是配色；超過 5 種先併到底色 */
  var ord = G.map(function(o, i){ return i; }).sort(function(a, b){ return G[b].n-G[a].n; }); T.use = []; ord.forEach(function(g, i){ T.use[g] = i < 5 ? i : 0; });
  T.isCol = coloured > 0;
  if (T.isCol) { T.cols = ord.slice(0,T.n).map(function(g){ return r2h(G[g].rgb); }); while (T.cols.length < T.n) T.cols.push("#3b3d42"); } else mixCols();
  draw1(); groups(); paint();
}
function mixCols(){ T.cols = scheme(T.scheme, [T.fav], T.n, T.seed, "fairisle"); }
/* 從原圖（沒縮小過的）裁出一格，順便拉正 */
function thumb(c, k){
  var f = Chart.homo(T.pts), z = 168, m = -0.05, col = k % T.gx.n, row = Math.floor(k/T.gx.n), g = c.getContext("2d"), K = T.im.naturalWidth/T.w;
  var at_ = function(a, b){ var u = (T.gx.a + (col+a)*T.gx.d)/T.F.W*(1+2*Chart.PAD) - Chart.PAD, v = (T.gy.a + (row+b)*T.gy.d)/T.F.H*(1+2*Chart.PAD) - Chart.PAD, p = f(u, v); return [p[0]*K, p[1]*K]; };
  var p = at_(-m,-m), q = at_(1+m,-m), r = at_(-m,1+m), a = (q[0]-p[0])/z, b = (q[1]-p[1])/z, e = (r[0]-p[0])/z, h = (r[1]-p[1])/z, D = a*h - b*e;
  c.width = c.height = z; g.imageSmoothingQuality = "high"; g.fillStyle = "#fff"; g.fillRect(0,0,z,z);
  /* 原圖座標 → 小圖座標（反矩陣） */
  g.setTransform(h/D, -b/D, -e/D, a/D, (e*p[1]-h*p[0])/D, (b*p[0]-a*p[1])/D); g.drawImage(T.im, 0, 0);
}
function groups(){
  var ul = $("gr"), G = T.R.groups; ul.textContent = "";
  $("gr-n").textContent = "找到 " + G.length + " 種格子。" + (T.isCol ? "這張是彩色織圖，先沿用原圖的顏色。" : "每種符號要用哪個顏色，由你決定。") + (G.length > 8 ? "種類太多，通常是外框或針數、排數沒對準，請先回上一步調整。" : "");
  G.forEach(function(o, i){
    var li = mk("li"), c = mk("canvas"); thumb(c, o.pick);
    li.appendChild(c); li.appendChild(mk("span", "gn", o.n + " 格")); var box = mk("div", "gc"); box.setAttribute("role", "group"); box.setAttribute("aria-label", "第 " + (i+1) + " 種符號的顏色");
    T.cols.forEach(function(h, k){ var b = mk("button", "dotc"); b.type = "button"; b.style.setProperty("--c", h); b.setAttribute("aria-label", k ? "配色 " + k : "底色"); b.setAttribute("aria-pressed", T.use[i] === k ? "true" : "false"); b.addEventListener("click", function(){ T.use[i] = k; groups(); paint(); }); box.appendChild(b); });
    li.appendChild(box); ul.appendChild(li);
  });
}
function at(r, c){ var i = r*T.R.w + c; return T.fix[i] !== undefined ? T.fix[i] : Math.min(T.n-1, T.use[T.R.map[i]]); }
$("swap").addEventListener("click", function(){ var t = T.cols[0]; T.cols[0] = T.cols[1]; T.cols[1] = t; groups(); paint(); });

/* ===== 3. 讀出來的織圖：點一下可以改 ===== */
function draw2(){
  var c = $("read"), g = c.getContext("2d"), W = T.R.w, H = T.R.h, s = Math.max(6, Math.floor(1000/Math.max(W,H))), bad = 0; c.width = W*s+1; c.height = H*s+1; T.s = s;
  for (var r = 0; r < H; r++) for (var k = 0; k < W; k++) { g.fillStyle = T.cols[at(r,k)]; g.fillRect(k*s, r*s, s, s); }
  g.strokeStyle = "rgba(128,128,128,.55)"; g.lineWidth = 1; g.beginPath(); for (r = 0; r <= H; r++) { g.moveTo(0,r*s+.5); g.lineTo(W*s,r*s+.5); } for (k = 0; k <= W; k++) { g.moveTo(k*s+.5,0); g.lineTo(k*s+.5,H*s); } g.stroke();
  g.strokeStyle = "#e0162b"; g.lineWidth = 3; T.R.sure.forEach(function(v, i){ if (v) return; if (T.fix[i] !== undefined) return; bad++; g.strokeRect((i % W)*s+2, Math.floor(i/W)*s+2, s-4, s-4); });
  $("read-n").textContent = W + " 針 × " + H + " 排。" + (bad ? "紅框的 " + bad + " 格不太確定，請對照原圖；" : "") + "點一下格子可以換顏色。";
}
$("read").addEventListener("click", function(ev){ var b = $("read").getBoundingClientRect(), c = Math.floor((ev.clientX-b.left)/b.width*T.R.w), r = Math.floor((ev.clientY-b.top)/b.height*T.R.h), i = r*T.R.w+c; if (r < 0) return; if (c < 0) return; if (r >= T.R.h) return; if (c >= T.R.w) return; T.fix[i] = (at(r,c)+1) % T.n; paint(); });

/* ===== 4. 作品預覽 ===== */
function draw3(){
  var cv = $("stage"), g = cv.getContext("2d"), W = T.R.w, H = T.R.h, box = BOX[T.work], sr = T.st*0.86, rows = Math.ceil((box[1]-box[0])/sr), off = Math.max(0, Math.round((H - rows % H) / 2)) % H, mid = Math.round(50/T.st - W/2);
  if (rows < H) off = 0;
  g.fillStyle = "#f7f4f2"; g.fillRect(0,0,cv.width,cv.height);
  T.share = drawWork(g, 40, 40, cv.width-80, T.work, "fairisle", T.cols, {grey:T.grey, st:T.st, at:function(r, c){ return at((r+off) % H, (((c-mid) % W) + W) % W); }});
  $("part").textContent = rows < H ? "織圖比作品高，這裡只看得到上面 " + rows + " 排。把花樣改小可以看到更多。" : "";
  var ul = $("pal"); ul.textContent = ""; var nm = names(T.cols);
  T.cols.forEach(function(h, i){ var li = mk("li"), lb = mk("label", "dotc"), p = mk("input"); p.type = "color"; p.value = h; lb.style.setProperty("--c", h); p.setAttribute("aria-label", "更換" + nm[i]); p.addEventListener("change", function(){ T.cols[i] = p.value; groups(); paint(); }); lb.appendChild(p); li.appendChild(lb); li.appendChild(mk("span", "", (i ? "配色 " + i : "底色") + "・" + nm[i] + "・約 " + Math.round(T.share[i]*100) + "%")); ul.appendChild(li); });
  press($("works"), T.work); press($("schemes"), T.scheme); press($("size"), T.st); $("grey").setAttribute("aria-pressed", T.grey ? "true" : "false");
  $("prompt").value = ["請把附圖的編織作品畫成真實照片。", "", "作品：" + TX.zh.works[T.work].n + "，棒針平針編織，織入圖案。", "附圖是配色預覽：花樣的形狀、位置、順序和每個顏色都要和附圖一樣，不要自己加新的花樣。", "顏色："].concat(T.cols.map(function(h, i){ return "- " + (i ? "配色 " + i : "底色") + "：" + nm[i] + "（" + h.toUpperCase() + "），約 " + Math.round(T.share[i]*100) + "%"; }), ["", "素色背景、自然光、看得到毛線質感，不要文字和浮水印。"]).join("\n");
}
function press(box, v){ [].forEach.call(box.querySelectorAll("[data-v]"), function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v") === String(v) ? "true" : "false"); }); }
function paint(){ draw2(); draw3(); }
function chipsTo(box, list, on){ list.forEach(function(q){ var b = mk("button", "chip", q[1]); b.type = "button"; b.setAttribute("data-v", q[0]); b.addEventListener("click", function(){ on(q[0]); }); box.appendChild(b); }); }
chipsTo($("works"), WORKS.map(function(w){ return [w, TX.zh.works[w].n]; }), function(w){ T.work = w; draw3(); });
chipsTo($("schemes"), SCHEMES.map(function(s){ return [s, TX.zh.schemes[s]]; }), function(s){ T.scheme = s; mixCols(); groups(); paint(); });
chipsTo($("size"), [[2.8,"大"],[2,"中"],[1.4,"小"]], function(s){ T.st = s; draw3(); });
$("shuffle").addEventListener("click", function(){ T.seed = (T.seed+1) % 6; T.fav = CHART[(CHART.findIndex(function(c){ return c[1] === T.fav; })+7) % 36][1]; mixCols(); groups(); paint(); });
$("grey").addEventListener("click", function(){ T.grey = !T.grey; draw3(); });
$("img").addEventListener("click", function(){ $("out").src = $("stage").toDataURL("image/png"); show("out-w", true); $("out-w").scrollIntoView({block:"center"}); });
$("copy").addEventListener("click", function(){ var t = $("prompt"), ok = function(){ toast("已複製，記得和預覽圖一起貼"); }, fb = function(){ t.focus(); t.select(); var y = false; try{ y = document.execCommand("copy"); }catch(e){} if (y) ok(); else toast("文字已選取，請手動複製"); }; if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(ok, fb); else fb(); });
