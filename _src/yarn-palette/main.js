/* 毛線配色產生器：原始檔在 _src/yarn-palette/，改完跑 make_page.py 再跑 build.py。
   本檔不出現「和號」字元（core §3-1）。 */
var YP = { url: "https://tools.knittinghiyori.com/yarn-color-palette/", short: "tools.knittinghiyori.com/yarn-color-palette", logo: "/icons/logo-knitting-240.webp" };

/* ===== 追蹤（core §3-1） ===== */
var DBG = /[?]hy_debug=1/.test(location.search);
function track(name, p){
  try{
    p = p || {};
    if (DBG) { p.debug_mode = true; console.log("[hy-tool]", name, p); }
    if (typeof gtag === "function") { gtag("event", name, p); }
    else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(["event", name, p]); }
  }catch(e){}
}
var startSent = false, resultSent = false, entry = "direct";
function sendStart(){ if (startSent) return; startSent = true; track("tool_start", {entry_point: entry}); }
function sendResult(){ if (resultSent) return; resultSent = true; track("tool_result", {option: S.pattern, source: S.work, item_count: S.n}); }
function $(id){ return document.getElementById(id); }
function toast(t){
  var el = $("toast"); el.textContent = t; el.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(function(){ el.classList.remove("on"); }, 2200);
}
function mk(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

/* ===== 資料 ===== */
var CHART = [
  ["cream","奶油白","cream","#f3ead9"],["oat","燕麥","oatmeal","#dccbb0"],["sand","淺沙","sand beige","#c9ae8a"],["camel","駝色","camel","#b98a55"],["cocoa","可可","cocoa brown","#7d5640"],["coffee","深咖啡","dark coffee brown","#4a3429"],
  ["white","雪白","snow white","#fafaf7"],["pearl","珍珠灰","pearl grey","#d3d2cf"],["ash","煙灰","ash grey","#9c9b99"],["slate","石板灰","slate grey","#66696e"],["charcoal","炭灰","charcoal","#3b3d42"],["black","墨黑","soft black","#1f1f22"],
  ["blush","淺粉","blush pink","#f2cfcb"],["rose","乾燥玫瑰","dusty rose","#c98a89"],["coral","珊瑚","coral","#e8826b"],["red","聖誕紅","christmas red","#b8272d"],["wine","酒紅","burgundy","#6f1f33"],["berry","莓果","berry pink","#b23a6b"],
  ["butter","奶油黃","butter yellow","#f5e3a1"],["mustard","芥末黃","mustard yellow","#d3a02c"],["orange","南瓜橘","pumpkin orange","#d9772b"],["rust","鐵鏽橘","rust","#a44a26"],["apricot","杏桃","apricot","#f2b98a"],["olive","橄欖","olive green","#7b7a3c"],
  ["mint","薄荷","mint green","#bfe0cf"],["sage","鼠尾草綠","sage green","#9cae8e"],["moss","苔綠","moss green","#5f7347"],["forest","森林綠","forest green","#264d3b"],["teal","湖水綠","teal","#2f7f80"],["ice","冰藍","ice blue","#cfe3ec"],
  ["fog","霧藍","dusty blue","#8da9bd"],["denim","丹寧藍","denim blue","#4a6c93"],["navy","海軍藍","navy blue","#22314f"],["lilac","丁香紫","lilac","#c9b8dc"],["lavender","薰衣草","lavender purple","#9a86bd"],["plum","梅子紫","plum purple","#5b3558"]
];
var MOODS = [
  ["cafe","咖啡館",["#4a3429","#dccbb0"]],["sea","冬天的海",["#22314f","#cfe3ec"]],["forest","森林小屋",["#264d3b","#f3ead9"]],["xmas","聖誕夜",["#b8272d","#fafaf7"]],
  ["sakura","櫻花季",["#f2cfcb","#9cae8e"]],["autumn","秋天落葉",["#a44a26","#d3a02c"]],["candy","糖果罐",["#e8826b","#bfe0cf"]],["night","薰衣草夜",["#5b3558","#c9b8dc"]]
];
/* 作品：id、中文、英文（棒針）、英文（鉤針）、穿著情境中、穿著情境英 */
var WORKS = [
  ["hat","毛帽","beanie with a folded brim and a pom-pom","成年模特兒戴著，半身近照","worn by an adult model, close-up portrait"],
  ["scarf","圍巾","long scarf with fringe","成年模特兒圍著，半身近照","worn by an adult model, close-up portrait"],
  ["sweater","毛衣","crew-neck pullover sweater","成年模特兒穿著，半身照","worn by an adult model, waist-up shot"],
  ["vest","背心","V-neck vest","成年模特兒穿著，內搭白襯衫，半身照","worn by an adult model over a white shirt, waist-up shot"],
  ["socks","襪子","pair of socks","穿在腳上，坐在沙發上的腳部特寫","worn on feet resting on a sofa, close-up"],
  ["mittens","手套","pair of mittens","戴在手上，捧著一杯熱飲","worn on hands holding a warm mug"],
  ["blanket","毯子","throw blanket","披在沙發扶手上，溫暖的客廳","draped over a sofa arm in a cosy living room"],
  ["bag","提袋","tote bag with two handles","成年模特兒提在手上，街頭日常照","carried by an adult model, casual street style"]
];
var PATTERNS = [
  ["stripe","條紋","horizontal stripes in stockinette stitch, crisp clean colour changes","平針橫條紋，換色邊界乾淨俐落"],
  ["gradient","漸層","a smooth ombre gradient from the first colour to the last, blended row by row in stockinette stitch","平針漸層，由第一個顏色逐排過渡到最後一個顏色"],
  ["fairisle","費爾島提花","traditional Fair Isle stranded colorwork, repeating bands of stars, zigzags and small diamonds","傳統費爾島提花，星形、鋸齒、小菱形一圈一圈重複排列"],
  ["granny","祖母方格","crochet granny squares joined together, each square with contrasting rounds and a flower-like centre","鉤針祖母方格拼接，每一格由中心往外一圈一圈換色"],
  ["cable","麻花","thick cable-knit braids running vertically, deep raised texture","直向立體麻花，紋路厚實明顯"],
  ["block","素色拼接","large solid colour blocks in plain stockinette stitch","平針大面積素色拼接"]
];
var SCHEMES = [["contrast","對比點綴"],["tonal","同色深淺"],["analog","鄰近和諧"],["earth","大地百搭"]];
var SCENES = {
  flat: ["平放俯拍，淺色亞麻布背景，柔和的窗邊自然光","flat lay on light linen fabric, soft natural window light, shot from above"],
  yarn: ["作品旁邊擺著同色系的毛線球和木製棒針，木桌背景，柔和的窗邊自然光","displayed on a wooden table next to balls of yarn in the same colours and wooden tools, soft natural window light"]
};

/* ===== 色彩運算（OKLCH） ===== */
function h2r(h){ return [parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)]; }
function r2h(r){ return "#" + r.map(function(v){ v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
function lin(v){ v /= 255; return v <= 0.04045 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }
function gam(v){ return 255 * (v <= 0.0031308 ? 12.92*v : 1.055*Math.pow(v, 1/2.4) - 0.055); }
function lab(h){
  var c = h2r(h), r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
  var l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b), m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b), s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
  return [0.2104542553*l + 0.793617785*m - 0.0040720468*s, 1.9779984951*l - 2.428592205*m + 0.4505937099*s, 0.0259040371*l + 0.7827717662*m - 0.808675766*s];
}
function lch(h){ var a = lab(h), H = Math.atan2(a[2], a[1])*180/Math.PI; return [a[0], Math.sqrt(a[1]*a[1] + a[2]*a[2]), (H + 360) % 360]; }
function fromLch(L, C, H){
  L = Math.max(0.16, Math.min(0.97, L));
  for (var k = 0; k < 40; k++) {
    var a = C*Math.cos(H*Math.PI/180), b = C*Math.sin(H*Math.PI/180);
    var l = Math.pow(L + 0.3963377774*a + 0.2158037573*b, 3), m = Math.pow(L - 0.1055613458*a - 0.0638541728*b, 3), s = Math.pow(L - 0.0894841775*a - 1.291485548*b, 3);
    var rgb = [4.0767416621*l - 3.3077115913*m + 0.2309699292*s, -1.2684380046*l + 2.6097574011*m - 0.3413193965*s, -0.0041960863*l - 0.7034186147*m + 1.707614701*s];
    if (Math.min.apply(null, rgb) >= -0.0005) { if (Math.max.apply(null, rgb) <= 1.0005) return r2h(rgb.map(function(v){ return gam(Math.max(0, Math.min(1, v))); })); }
    C *= 0.93;
  }
  return r2h([gam(L*L*L), gam(L*L*L), gam(L*L*L)]);
}
function dist(a, b){ var x = lab(a), y = lab(b); return Math.sqrt(Math.pow(x[0]-y[0],2) + Math.pow(x[1]-y[1],2) + Math.pow(x[2]-y[2],2)); }
/* 只用來取名，不放在色卡上 */
var EXTRA = [["night","夜藍","midnight blue","#294050"],["sky","天空藍","sky blue","#7fb2dc"],["aqua","淺湖藍","aqua blue","#8fcbd3"],["blue","寶石藍","sapphire blue","#2f6fb0"],["lime","嫩草綠","fresh grass green","#a9bf62"],["jade","翡翠綠","jade green","#4fa583"],["pink","亮粉","bright pink","#e07fa0"],["mocha","摩卡","mocha brown","#9a6b58"]];
/* 取名時色相比明暗重要，深藍才不會被叫成炭灰 */
function nearest(h, all){ var x = lab(h), best = CHART[0], d = 9; (all ? CHART.concat(EXTRA) : CHART).forEach(function(c){ var y = lab(c[3]), v = Math.sqrt(Math.pow(x[0]-y[0],2) + 5*(Math.pow(x[1]-y[1],2) + Math.pow(x[2]-y[2],2))); if (v < d) { d = v; best = c; } }); return best; }
/* 同一組裡名稱重複時加上深淺，避免 prompt 出現兩個一樣的名字 */
function names(cols){
  var seen = {};
  return cols.map(function(h){
    var c = nearest(h, true), zh = c[1], en = c[2];
    if (dist(h, c[3]) > 0.05) { var lighter = lab(h)[0] > lab(c[3])[0]; zh = (lighter ? "偏淺的" : "偏深的") + zh; en = (lighter ? "lighter " : "deeper ") + en; }
    if (seen[zh]) { seen[zh]++; zh = zh + " " + seen[zh]; } else { seen[zh] = 1; }
    return [zh, en];
  });
}
function mix(h, t, k){ var a = h2r(h), b = h2r(t); return r2h([0,1,2].map(function(i){ return a[i] + (b[i]-a[i])*k; })); }
function grey(h){ var L = lab(h)[0], v = gam(L*L*L); return r2h([v,v,v]); }

/* 依喜歡的顏色＋配色方向，配出 n 個顏色 */
function scheme(kind, favs, n, seed, pattern){
  var b = lch(favs[0]), L = b[0], C = b[1], H = b[2], neutral = C < 0.035, YARN = 0.105, j = [0,14,-14,26,-26,38][seed % 6], out = favs.slice(0, n), cand = [];
  if (neutral) H = [55,250,20,150,300,90][seed % 6];
  var far = L > 0.62 ? 0.36 : 0.92, c = neutral ? 0.09 : Math.min(C, YARN), light = "#f3ead9", dark = "#3b3d42";
  if (kind === "tonal") {
    var tc = neutral ? C : c;
    cand = [far, L > 0.62 ? 0.55 : 0.68, L > 0.62 ? 0.96 : 0.3, 0.8, 0.46].map(function(l, i){ return fromLch(l + (seed % 3)*0.02*(i % 2 ? 1 : -1), tc*(l > 0.88 ? 0.35 : 0.9), H + j*0.3); });
  } else if (kind === "analog") {
    cand = [fromLch(far, c*(far > 0.8 ? 0.45 : 0.85), H + 28 + j*0.4), fromLch(L > 0.6 ? 0.58 : 0.72, Math.max(c, 0.07), H - 38 + j*0.4), fromLch(L > 0.6 ? 0.95 : 0.32, c*0.45, H + 12), fromLch(0.78, Math.max(c*0.8, 0.06), H + 58 + j*0.4)];
  } else if (kind === "contrast") {
    cand = [L > 0.62 ? fromLch(0.36, Math.max(c*0.6, 0.04), H + j*0.3) : light, fromLch(L > 0.6 ? 0.6 : 0.68, YARN, H + 180 + j), L > 0.62 ? "#fafaf7" : fromLch(0.8, 0.06, H + 150 + j), fromLch(0.52, Math.max(c*0.8, 0.08), H + 35 + j)];
  } else {
    var e = [["#f3ead9","#7d5640","#c9ae8a","#3b3d42"],["#dccbb0","#4a3429","#9cae8e","#b98a55"],["#fafaf7","#66696e","#c9ae8a","#a44a26"]][seed % 3];
    cand = L > 0.62 ? [e[1], e[3], e[2], e[0]] : [e[0], e[2], e[1], e[3]];
  }
  cand = cand.concat([light, dark, "#b98a55", "#9c9b99", "#8da9bd", "#a44a26"]);
  [0.11, 0.06, 0.02].forEach(function(min){
    cand.forEach(function(h){ if (out.length < n) { if (out.every(function(o){ return dist(o, h) > min; })) out.push(h); } });
  });
  return arrange(out, pattern);
}
/* 主色固定第一；第二色挑和主色明暗差最大的，圖案才看得清楚。漸層則由淺到深 */
function arrange(cols, pattern){
  var L = function(h){ return lab(h)[0]; };
  if (pattern === "gradient") return cols.slice().sort(function(a, b){ return L(b) - L(a); });
  var m = cols[0], rest = cols.slice(1).sort(function(a, b){ return Math.abs(L(b)-L(m)) - Math.abs(L(a)-L(m)); });
  return [m].concat(rest);
}

/* ===== 作品形狀（100×100 座標） ===== */
function P(d){ return new Path2D(d); }
function moved(d, mtx){ var p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix(mtx)); return p; }
var RR = function(x,y,w,h,r){ return "M"+(x+r)+" "+y+"H"+(x+w-r)+"Q"+(x+w)+" "+y+" "+(x+w)+" "+(y+r)+"V"+(y+h-r)+"Q"+(x+w)+" "+(y+h)+" "+(x+w-r)+" "+(y+h)+"H"+(x+r)+"Q"+x+" "+(y+h)+" "+x+" "+(y+h-r)+"V"+(y+r)+"Q"+x+" "+y+" "+(x+r)+" "+y+"Z"; };
var SOCK = "M10 12H32V52C33 60 42 63 49 68C58 75 53 88 41 87C26 86 10 78 10 60Z";
var MITT = "M12 78V44C12 24 19 13 29 13C39 13 45 25 45 44V78Z", THUMB = "M43 60C44 50 51 42 54 45C58 49 51 62 44 70Z";
function shapeOf(w){
  var M = [-1,0,0,1,100,0];
  if (w === "hat") return {body:[P("M14 70C13 34 30 19 50 19C70 19 87 34 86 70Z")], rib:[P(RR(10,66,80,20,4))], pom:[50,14,10]};
  if (w === "scarf") return {body:[P("M22 84V32C22 2 78 2 78 32V72H56V34C56 25 44 25 44 34V84Z")], rib:[], fringe:[[22,44,84],[56,78,72]]};
  if (w === "sweater") return {body:[P("M36 15L22 20C16 24 12 40 6 68L18 72L28 48V82H72V48L82 72L94 68C88 40 84 24 78 20L64 15C58 22 42 22 36 15Z")], rib:[P("M28 80H72V88H28Z"), P("M6.5 66L18.5 70L16.5 77L4.5 73Z"), P("M93.5 66L81.5 70L83.5 77L95.5 73Z")], collar:"M36 14C42 23 58 23 64 14"};
  if (w === "vest") return {body:[P("M36 12L25 16C30 32 28 40 22 46V82H78V46C72 40 70 32 75 16L64 12L50 42Z")], rib:[P("M22 80H78V88H22Z")], collar:"M36 12L50 42L64 12", arms:"M25 16C30 32 28 40 22 46M75 16C70 32 72 40 78 46"};
  if (w === "socks") return {body:[moved(SOCK,[0.92,0,0,0.92,36,2]), moved(SOCK,[0.92,0,0,0.92,3,10])], rib:[P(RR(44,10,22,9,1.5)), P(RR(11,18,22,9,1.5))]};
  if (w === "mittens") return {body:[moved(THUMB,[-1,0,0,1,57,0]), moved(THUMB,[1,0,0,1,43,0]), P(MITT), moved(MITT,M)], rib:[P(RR(12,75,33,12,1.5)), P(RR(55,75,33,12,1.5))]};
  if (w === "blanket") return {body:[P(RR(10,10,80,80,2))], rib:[], edge:RR(10,10,80,80,2)};
  return {body:[P("M17 42H83L87 86Q87 91 82 91H18Q13 91 13 86Z")], rib:[P(RR(15.5,38,69,8,2))], handle:"M32 40C32 4 68 4 68 40"};
}
var probe = document.createElement("canvas").getContext("2d");
function inside(p, x, y){ return probe.isPointInPath(p, x, y); }

/* 提花圖：x＝圖案色，.＝底色 */
var STAR = ["x.....x.....","......x.....","..x..xxx..x.","..xx.xxx.xx.","..xxx.x.xxx.","...xx...xx..","xx....x....x"];
STAR = STAR.concat(STAR.slice(0,6).reverse());
var ZIG = ["x...",".x.x","..x."], DIA = ["..x...",".xxx..","xxxxx.",".xxx..","..x..."], DOT = ["x...","....","..x."];
function ch(m, r, c){ var s = m[r]; return s.charAt(((c % s.length) + s.length) % s.length) === "x"; }
var FAIR_LEN = 34;
function fair(r, c, n){
  var a = 1, b = n > 2 ? 2 : 1, d = n > 3 ? 3 : 0, e = n > 4 ? 4 : b;
  r = r % FAIR_LEN;
  if (r === 0) return e;
  if (r < 2) return 0;
  if (r < 15) return ch(STAR, r-2, c) ? a : 0;
  if (r === 16) return e;
  if (r > 17) { if (r < 21) return ch(ZIG, r-18, c) ? b : 0; }
  if (r > 21) { if (r < 29) { if (r === 22) return d; if (r === 28) return d; return ch(DIA, r-23, c) ? (d ? a : b) : d; } }
  if (r > 29) { if (r < 33) return ch(DOT, r-30, c) ? a : 0; }
  return 0;
}
function stripeSeq(n){ var s = []; for (var i = 1; i < n; i++) { for (var k = 0; k < 5; k++) s.push(0); for (var q = 0; q < (i === 1 ? 4 : 2); q++) s.push(i); } return s; }
function trimOf(p, n){ return p === "fairisle" ? 0 : (p === "gradient" ? n-1 : (p === "block" ? 0 : 1)); }

var BOX = {hat:[19,68], scarf:[8,84], sweater:[15,82], vest:[12,82], socks:[12,90], mittens:[13,78], blanket:[10,90], bag:[42,91]};
function stitch(g, x, y, w, h, col){
  g.fillStyle = col[0];
  g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x+w*0.06, y+h*0.7, x+w*0.3, y+h*0.95, x+w*0.5, y+h*1.3); g.bezierCurveTo(x+w*0.5, y+h*0.75, x+w*0.32, y+h*0.12, x, y); g.fill();
  g.fillStyle = col[1];
  g.beginPath(); g.moveTo(x+w, y); g.bezierCurveTo(x+w*0.94, y+h*0.7, x+w*0.7, y+h*0.95, x+w*0.5, y+h*1.3); g.bezierCurveTo(x+w*0.5, y+h*0.75, x+w*0.68, y+h*0.12, x+w, y); g.fill();
}

/* 畫一件作品；回傳每個顏色的面積比例 */
function drawWork(g, X, Y, size, work, pattern, colours, opt){
  opt = opt || {};
  var cols = opt.grey ? colours.map(grey) : colours, n = cols.length, sh = shapeOf(work), tally = cols.map(function(){ return 0; });
  var st = opt.big ? 3.6 : 2, sr = st*0.86;
  var tone = cols.map(function(h){ return [mix(h,"#ffffff",0.1), mix(h,"#000000",0.07), mix(h,"#000000", lab(h)[0] < 0.35 ? 0.4 : 0.24), h]; });
  g.save(); g.translate(X, Y); g.scale(size/100, size/100); g.lineCap = "round"; g.lineJoin = "round";

  var trim = trimOf(pattern, n);
  if (sh.handle) { [[5.2, tone[trim][2]], [4.2, tone[trim][3]]].forEach(function(q){ g.strokeStyle = q[1]; g.lineWidth = q[0]; g.stroke(P(sh.handle)); }); }
  if (sh.fringe) sh.fringe.forEach(function(f){ for (var x = f[0]+1; x < f[1]; x += 2) { g.strokeStyle = tone[trim][Math.round(x) % 4 ? 3 : 2]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, f[2]-1); g.quadraticCurveTo(x + Math.sin(x*3), f[2]+5, x + Math.sin(x*7)*0.9, f[2]+9); g.stroke(); } });

  /* 主體範圍：拼接、漸層依作品高度分段 */
  var box = BOX[work];
  sh.body.forEach(function(p){
    g.save(); g.clip(p);
    if (pattern === "granny") granny(g, p, tone, n, tally, work, opt.big, st*sr);
    else {
      g.fillStyle = tone[0][2]; g.fillRect(0,0,100,100);
      var seq = stripeSeq(n), rows = Math.ceil((box[1]-box[0])/sr);
      for (var r = 0; r <= rows + 1; r++) {
        var y = box[0] + r*sr - sr*0.5, row = -1, t = r/rows*n, k = Math.min(n-1, Math.floor(t));
        if (pattern === "stripe") row = seq[(r+2) % seq.length];
        if (pattern === "gradient") { row = k; if (k < n-1) { var f = t-k; if (f > 0.45) { if (r % 3 === 0) row = k+1; } if (f > 0.72) { if (r % 3 === 1) row = k+1; } } }
        if (pattern === "block") { var fr = r/rows; row = fr < 0.55 ? 0 : Math.min(n-1, 1 + Math.floor((fr-0.55)/0.45*(n-1))); }
        if (pattern === "cable") row = cableRow(r, rows, n);
        if (row >= 0) { g.fillStyle = tone[row][2]; g.fillRect(0, y, 100, sr*1.4); }
        for (var c = 0; c*st < 100; c++) {
          var x = c*st, i = row >= 0 ? row : fair(r, c, n);
          if (!inside(p, x+st/2, y+sr/2)) continue;
          if (row < 0) { g.fillStyle = tone[i][2]; g.fillRect(x, y, st+0.05, sr*1.3); }
          tally[i]++; stitch(g, x+st*0.03, y, st*0.94, sr, tone[i]);
        }
      }
      if (pattern === "cable") cables(g, tone, n, box, work, sr);
    }
    /* 柔和的立體陰影 */
    if (!opt.big) { g.strokeStyle = "rgba(0,0,0,.10)"; g.lineWidth = 5; g.stroke(p); g.strokeStyle = "rgba(0,0,0,.10)"; g.lineWidth = 2; g.stroke(p); }
    g.restore();
  });
  /* 羅紋 */
  sh.rib.forEach(function(p){
    g.save(); g.clip(p); g.fillStyle = tone[trim][2]; g.fillRect(0,0,100,100);
    for (var x = 0; x < 100; x += 2.2) {
      var hit = 0;
      for (var y = 0; y < 100; y += 2) { if (inside(p, x+1.1, y)) hit++; }
      if (!hit) continue;
      tally[trim] += hit*2.2*2/(st*sr);
      g.fillStyle = tone[trim][3]; g.fillRect(x, 0, 1.6, 100); g.fillStyle = tone[trim][0]; g.fillRect(x+0.3, 0, 0.6, 100);
    }
    g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 2; g.stroke(p); g.restore();
  });
  if (sh.collar) { [[4.6, tone[trim][2]], [3.6, tone[trim][3]], [1, tone[trim][0]]].forEach(function(q){ g.strokeStyle = q[1]; g.lineWidth = q[0]; g.stroke(P(sh.collar)); if (sh.arms) g.stroke(P(sh.arms)); }); }
  if (sh.edge) { [[3.4, tone[trim][2]], [2.6, tone[trim][3]]].forEach(function(q){ g.strokeStyle = q[1]; g.lineWidth = q[0]; g.stroke(P(sh.edge)); }); tally[trim] += 320*2.6/(st*sr); }
  if (sh.pom) {
    var pc = tone[pattern === "fairisle" ? 1 : trim], q = sh.pom;
    for (var a = 0; a < 150; a++) {
      var ang = a*2.39996, rad = q[2]*Math.sqrt(a/150);
      g.strokeStyle = pc[[3,0,1,2][a % 4]]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(q[0]+Math.cos(ang)*rad*0.7, q[1]+Math.sin(ang)*rad*0.7); g.lineTo(q[0]+Math.cos(ang)*(rad+1.6), q[1]+Math.sin(ang)*(rad+1.6)); g.stroke();
    }
  }
  g.restore();
  var sum = tally.reduce(function(x, y){ return x+y; }, 0) || 1;
  return tally.map(function(v){ return v/sum; });
}
/* 麻花：主色為主，第三色以後放在上方細條 */
function cableRow(r, rows, n){ for (var i = 2; i < n; i++) { var a = Math.round(rows*0.12) + (i-2)*5; if (r === a) return i; if (r === a+1) return i; } return 0; }
function cables(g, tone, n, box, work, sr){
  var gap = {scarf:17, socks:16, mittens:16}[work] || 20, w = 3.1, top = box[0] + (n > 2 ? (box[1]-box[0])*0.12 + (n-2)*5*sr : 0), t = tone[0];
  for (var x = 50 - gap*2.5; x < 105; x += gap) {
    g.fillStyle = t[2]; g.fillRect(x-5.6, top, 11.2, box[1]-top+4);
    var period = 13;
    for (var y0 = top - period; y0 < box[1]+4; y0 += period) {
      [1,-1].forEach(function(d){
        var line = function(){ g.beginPath(); g.moveTo(x-3*d, y0); g.bezierCurveTo(x-3*d, y0+period*0.5, x+3*d, y0+period*0.5, x+3*d, y0+period); g.stroke(); };
        g.save(); g.beginPath(); g.rect(x-8, top, 16, 100); g.clip();
        g.lineCap = "butt"; g.strokeStyle = t[2]; g.lineWidth = w*2; line(); g.strokeStyle = t[3]; g.lineWidth = w*1.6; line(); g.strokeStyle = t[0]; g.lineWidth = w*0.55; line(); g.restore();
      });
    }
  }
}
function granny(g, p, tone, n, tally, work, big, cell){
  var T = big ? 34 : ({blanket:20, bag:18, scarf:22, socks:15, mittens:16.6, hat:18}[work] || 22), x0 = {scarf:22, blanket:10, bag:14, mittens:12, socks:10.5}[work] || 50 - T*2.5, y0 = {blanket:10, bag:46, scarf:8, hat:66 - T*3}[work] || 12;
  g.fillStyle = tone[0][2]; g.fillRect(0,0,100,100);
  for (var ty = 0; y0 + ty*T < 100; ty++) for (var tx = 0; x0 + tx*T < 100; tx++) {
    var cx = x0 + (tx+0.5)*T, cy = y0 + (ty+0.5)*T, R = 4, u = T/2/(R+0.12);
    for (var k = R; k >= 1; k--) {
      var i = k === R ? 0 : (n === 2 ? (k % 2 ? 1 : 0) : 1 + ((tx + ty*2 + k) % (n-1))), t = tone[i], half = k*u;
      g.fillStyle = t[2]; g.fillRect(cx-half, cy-half, half*2, half*2);
      for (var s = 0; s < 4; s++) for (var m = 0; m < k; m++) {
        var a = -half + (m+0.5)*(2*half/k), b = half - u*0.5, px = [a, b, -a, -b][s], py = [-b, a, b, -a][s];
        if (inside(p, cx+px, cy+py)) tally[i] += 2*u*u/cell; /* 換算成和羅紋、外框相同的面積單位 */
        for (var q = -1; q < 2; q++) {
          var cw = half*2/k*0.27, ox = s % 2 ? 0 : q*cw, oy = s % 2 ? q*cw : 0;
          g.fillStyle = q ? t[3] : t[0]; g.beginPath(); g.ellipse(cx+px+ox, cy+py+oy, s % 2 ? u*0.46 : cw*0.52, s % 2 ? cw*0.52 : u*0.46, 0, 0, 7); g.fill();
        }
      }
    }
    g.fillStyle = tone[0][2]; g.beginPath(); g.arc(cx, cy, u*0.2, 0, 7); g.fill();
  }
}

/* ===== 狀態 ===== */
var S = {favs:["#8da9bd"], work:"hat", pattern:"fairisle", n:4, scheme:"contrast", seed:0, cols:[], edited:false, grey:false, scene:"flat", ratio:"4:5", lang:"zh", ref:"preview", photo:[], share:[]};
function find(list, id){ return list.filter(function(x){ return x[0] === id; })[0]; }
function regen(){ S.cols = scheme(S.scheme, S.favs, S.n, S.seed, S.pattern); S.edited = false; }

function chips(box, list, key, on){
  list.forEach(function(it){
    var b = mk("button", "chip", it[1]); b.type = "button"; b.setAttribute("data-v", it[0]);
    b.addEventListener("click", function(){ S[key] = it[0]; on(); }); box.appendChild(b);
  });
}
function press(box, v){ [].forEach.call(box.querySelectorAll("[data-v]"), function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v") === String(v) ? "true" : "false"); }); }
/* 換織圖或作品時保留手動改過的顏色，只重排順序 */
function keepOrRegen(){ if (S.edited) { if (S.cols.length === S.n) { if (S.pattern === "gradient") S.cols = arrange(S.cols, S.pattern); return; } } regen(); }

function render(){
  var cv = $("stage"), g = cv.getContext("2d");
  g.setTransform(1,0,0,1,0,0); g.fillStyle = "#f7f4f2"; g.fillRect(0,0,cv.width,cv.height);
  S.share = drawWork(g, 40, 40, cv.width-80, S.work, S.pattern, S.cols, {grey:S.grey});
  var f = $("float").getContext("2d"); f.clearRect(0,0,220,220); f.drawImage(cv, 0, 0, 220, 220);
  var nm = names(S.cols);
  cv.setAttribute("aria-label", find(PATTERNS,S.pattern)[1] + find(WORKS,S.work)[1] + "配色預覽：" + nm.map(function(x){ return x[0]; }).join("、"));
  $("cap").textContent = find(PATTERNS,S.pattern)[1] + "・" + find(WORKS,S.work)[1];
  /* 色票 */
  var ul = $("sw"); ul.textContent = "";
  var pct = percent();
  S.cols.forEach(function(h, i){
    var li = mk("li"), lb = mk("label", "yarn"), inp = mk("input"); inp.type = "color"; inp.value = h; lb.style.setProperty("--c", h);
    inp.setAttribute("aria-label", "更換" + nm[i][0]);
    inp.addEventListener("input", function(){ lb.style.setProperty("--c", inp.value); });
    inp.addEventListener("change", function(){ S.cols[i] = inp.value; S.edited = true; sendStart(); sendResult(); render(); });
    lb.appendChild(inp); li.appendChild(lb);
    var d = mk("div", "sw-t"); d.appendChild(mk("b", "", nm[i][0])); d.appendChild(mk("span", "hex", h.toUpperCase()));
    d.appendChild(mk("span", "", (i ? "配色 " + i : "主色") + "・約 " + pct[i] + "%" + grams(pct[i]))); li.appendChild(d);
    if (i) { var up = mk("button", "up", "↑"); up.type = "button"; up.setAttribute("aria-label", "把" + nm[i][0] + "往前移"); up.addEventListener("click", function(){ var t = S.cols[i-1]; S.cols[i-1] = S.cols[i]; S.cols[i] = t; S.edited = true; sendStart(); render(); }); li.appendChild(up); }
    ul.appendChild(li);
  });
  check(nm); miniatures(); favUi();
  press($("works"), S.work); press($("patterns"), S.pattern); press($("nums"), S.n); press($("scenes"), S.scene); press($("ratios"), S.ratio); press($("langs"), S.lang); press($("refs"), S.ref); $("ref-row").hidden = S.ref !== "preview"; savedUi();
  $("grey").setAttribute("aria-pressed", S.grey ? "true" : "false");
  $("prompt").value = prompt_();
}
function percent(){
  var p = S.share.map(function(v){ return Math.max(1, Math.round(v*100)); }), s = p.reduce(function(a,b){ return a+b; }, 0), m = p.indexOf(Math.max.apply(null, p)); p[m] += 100-s; return p;
}
function grams(p){ var t = parseFloat($("total").value); return t > 0 ? "・約 " + Math.ceil(t*p/100) + " g" : ""; }

/* 明暗檢查 */
function check(nm){
  var L = S.cols.map(function(h){ return lab(h)[0]; }), el = $("check"), bad = [], msg = "";
  var pairs = S.pattern === "fairisle" ? [[0,1],[0,2],[3,1]] : [[0,1]];
  pairs.forEach(function(q){ if (Math.max(q[0],q[1]) < S.n) { if (Math.abs(L[q[0]]-L[q[1]]) < 0.12) bad.push(nm[q[0]][0] + "和" + nm[q[1]][0]); } });
  if (S.pattern === "cable") { if (L[0] < 0.4) msg = "主色偏深，麻花的立體紋路會比較不明顯。想突顯紋路，主色改淺一點。"; else msg = "主色夠淺，麻花的陰影看得清楚。"; bad = L[0] < 0.4 ? [1] : []; }
  else if (S.pattern === "gradient") { msg = "漸層照色票的順序由上往下排，按 ↑ 可以調整。"; bad = []; }
  else if (bad.length) msg = bad.join("、") + "的明暗太接近，" + (S.pattern === "fairisle" ? "提花圖案會糊在一起。" : "遠看會像同一個顏色。") + "其中一色換深或換淺一點。";
  else msg = "明暗差足夠，圖案看得清楚。";
  el.textContent = msg; el.className = "note" + (bad.length ? " warn" : "");
}
function miniatures(){
  var box = $("schemes");
  if (!box.children.length) SCHEMES.forEach(function(s){
    var b = mk("button", "sch"), c = mk("canvas"); b.type = "button"; b.setAttribute("data-v", s[0]); c.width = c.height = 200; c.setAttribute("aria-hidden", "true"); b.appendChild(c); b.appendChild(mk("span", "", s[1]));
    b.addEventListener("click", function(){ S.scheme = s[0]; regen(); sendResult(); render(); }); box.appendChild(b);
  });
  [].forEach.call(box.children, function(b, i){
    var k = SCHEMES[i][0], key = [k, S.favs, S.n, S.seed, S.pattern, S.work, S.grey].join("|");
    if (b._k === key) return; b._k = key;
    var g = b.firstChild.getContext("2d"); g.clearRect(0,0,200,200); drawWork(g, 6, 6, 188, S.work, S.pattern, scheme(k, S.favs, S.n, S.seed, S.pattern), {grey:S.grey});
  });
  press(box, S.edited ? "" : S.scheme);
}
function favUi(){
  [].forEach.call(document.querySelectorAll("#chart .ball, #photo-c .ball"), function(b){ b.setAttribute("aria-pressed", S.favs.indexOf(b.getAttribute("data-h")) >= 0 ? "true" : "false"); });
  $("favs").textContent = "目前選的：" + names(S.favs).map(function(x){ return x[0]; }).join("、") + "（最多 3 個，第一個當主色）";
  [].forEach.call($("moods").children, function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-f") === S.favs.join() ? "true" : "false"); });
}

/* ===== prompt ===== */
/* 收邊部位的說法；顏色位置要和 drawWork 的預覽一致，AI 才不會自己亂放 */
var TRIMS = {hat:["帽口反摺邊","folded brim"], scarf:["兩端流蘇","fringe"], sweater:["領口、袖口和下襬","neckline, cuffs and hem"], vest:["領口、袖襱和下襬","neckline, armholes and hem"], socks:["襪口","sock cuffs"], mittens:["手腕羅紋","wrist cuffs"], blanket:["外框","outer border"], bag:["提把和袋口","handles and top edge"]};
function layout_(nm){
  var z = S.lang === "zh", k = z ? 0 : 1, n = S.n, N = nm.map(function(x){ return x[k]; }), t = TRIMS[S.work][k], sep = z ? "、" : ", ", rest = N.slice(1).join(sep), body, pom = "";
  if (S.pattern === "block") body = z ? "由上到下的色塊依序是" + N.join(sep) + "，" + N[0] + "的色塊最大" : "colour blocks from top to bottom are " + N.join(sep) + ", with " + N[0] + " as the largest block";
  if (S.pattern === "gradient") body = z ? "由上到下依序漸變：" + N.join("→") : "fade from top to bottom: " + N.join(" to ");
  if (S.pattern === "stripe") {
    body = z ? "底色是" + N[0] + "，橫條紋是" + N[1] : N[0] + " background with stripes in " + N[1];
    if (n > 2) body = z ? "底色是" + N[0] + "，橫條紋由上到下依" + rest + "的順序重複，" + N[1] + "的條紋最寬，每條之間都隔著" + N[0] : N[0] + " background, stripes repeating from top to bottom in the order " + rest + ", the " + N[1] + " stripe is the widest, with " + N[0] + " between every stripe";
  }
  if (S.pattern === "granny") body = z ? "每一格的外圈和接縫是" + N[0] + "，內圈用" + rest : "every square has a " + N[0] + " outer round and joins, with inner rounds in " + rest;
  if (S.pattern === "cable") { body = z ? "整件和麻花都是" + N[0] : "body and cables are all " + N[0]; if (n > 2) body += z ? "，靠近上緣有" + N.slice(2).join(sep) + "的細橫條" : ", with thin stripes of " + N.slice(2).join(sep) + " near the top"; }
  if (S.pattern === "fairisle") {
    body = z ? "底色是" + N[0] + "，星形圖案是" + N[1] : N[0] + " background, stars in " + N[1];
    if (n === 2) body = z ? "底色是" + N[0] + "，所有圖案都是" + N[1] : N[0] + " background, all motifs in " + N[1];
    if (n === 3) body += z ? "，鋸齒和菱形是" + N[2] : ", zigzags and diamonds in " + N[2];
    if (n > 3) body += z ? "，鋸齒是" + N[2] : ", zigzags in " + N[2];
    if (n > 3) body += z ? "，菱形是" + N[1] + "並襯在" + N[3] + "的橫帶上" : ", diamonds in " + N[1] + " on a " + N[3] + " band";
    if (n > 4) body += z ? "，分隔細線是" + N[4] : ", thin dividing lines in " + N[4];
  }
  if (S.pattern === "fairisle") body += bands(z);
  if (S.ref === "own") body = z ? "底色是" + N[0] + "，花樣用" + rest : N[0] + " background, motifs in " + rest;
  var ti = trimOf(S.pattern, n), pi = S.pattern === "fairisle" ? 1 : ti;
  if (S.work === "hat") pom = z ? "，毛球是" + N[pi] : "; pom-pom in " + N[pi];
  return (z ? "顏色位置：" : "Colour placement: ") + body + (z ? "；" + t + "是" + N[ti] : "; " + t + " in " + N[ti]) + pom;
}
/* 提花由上到下的順序：照預覽實際畫到的排數列出 */
function bands(z){
  var rows = Math.ceil((BOX[S.work][1]-BOX[S.work][0])/(2*0.86)), all = [[2,"大星形","large stars"],[16,"細橫線","a thin line"],[18,"鋸齒","zigzags"],[22,"菱形","diamonds"],[30,"小點","small dots"]];
  var on = all.filter(function(b){ return b[0] + 3 < rows; }).map(function(b){ return b[z ? 1 : 2]; }), again = rows > FAIR_LEN + 3;
  return z ? "。花樣由上到下依序是" + on.join("、") + "，各一排" + (again ? "，再從大星形重複" : "") : ". Motif bands from top to bottom, one row each: " + on.join(", ") + (again ? ", then repeat from the large stars" : "");
}
function refLine(z){
  if (S.ref === "preview") return z ? "參考：附圖是這件作品的配色示意圖。花樣的順序、大小、位置和顏色都照附圖，再畫成真實的毛線作品\n" : "Reference: the attached image is a colour mock-up of this item. Follow its motif order, scale, placement and colours exactly, and render it as a real yarn piece\n";
  if (S.ref === "own") return z ? "參考：請依照我附上的織圖或照片排列花樣，只套用下面的顏色\n" : "Reference: follow the stitch pattern in the chart or photo I attached, and apply only the colours below\n";
  return "";
}
function prompt_(){
  var w = find(WORKS,S.work), p = find(PATTERNS,S.pattern), nm = names(S.cols), pct = percent(), worn = S.scene === "worn", cro = S.pattern === "granny";
  var list = S.cols.map(function(h, i){ return S.lang === "zh" ? (i ? "配色 " + i : "主色") + "：" + nm[i][0] + "（" + h.toUpperCase() + "），約 " + pct[i] + "%" : (i ? "Accent " + i : "Main colour") + ": " + nm[i][1] + " (" + h.toUpperCase() + "), about " + pct[i] + "%"; });
  if (S.lang === "zh") return "請生成一張寫實的產品攝影照片。\n\n作品：手工" + (cro ? "鉤織" : "編織") + "的" + w[1] + (S.work === "hat" ? "，帽口反摺，頂端有毛球" : "") + "\n織圖：" + (S.ref === "own" ? "照附上的織圖或照片" : p[3]) + "\n" + refLine(true) + "\n顏色（只使用這些毛線顏色）：\n" + list.join("\n") + "\n" + layout_(nm) + "\n\n材質：柔軟的羊毛線，" + (cro ? "看得到清楚的鉤針針目" : "看得到清楚的棒針針目") + "和細微毛絨感\n場景：" + (worn ? w[3] + "，柔和自然光" : SCENES[S.scene][0]) + "\n畫面比例：" + S.ratio + "\n不要出現文字、商標、浮水印，也不要加入清單以外的毛線顏色，或上面沒提到的花樣。";
  return "Create a photorealistic product photo.\n\nItem: a hand-" + (cro ? "crocheted " : "knitted ") + w[2] + "\nPattern: " + (S.ref === "own" ? "as shown in the attached chart or photo" : p[2]) + "\n" + refLine(false) + "\nYarn colours (use only these):\n" + list.join("\n") + "\n" + layout_(nm) + "\n\nMaterial: soft wool yarn, clearly visible " + (cro ? "crochet" : "knit") + " stitches, slight fuzzy halo\nScene: " + (worn ? w[4] + ", soft natural light" : SCENES[S.scene][1]) + "\nAspect ratio: " + S.ratio + "\nNo text, no logo, no watermark, no yarn colours outside the list, no extra motifs.";
}
function copy(text, ok){
  var fb = function(){ var t = mk("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); var y = false; try{ y = document.execCommand("copy"); }catch(e){} t.remove(); if (y) ok(); else toast("複製失敗，請長按文字複製"); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, fb); else fb();
}

/* ===== 建立選項 ===== */
function changed(fn){ return function(){ sendStart(); if (fn) fn(); sendResult(); render(); }; }
chips($("works"), WORKS, "work", changed());
chips($("patterns"), PATTERNS, "pattern", changed(keepOrRegen));
chips($("nums"), [[2,"2 色"],[3,"3 色"],[4,"4 色"],[5,"5 色"]], "n", changed(regen));
chips($("scenes"), [["flat","平放俯拍"],["worn","穿戴使用"],["yarn","和毛線球合照"]], "scene", function(){ render(); });
chips($("ratios"), [["4:5","直式 4:5"],["1:1","方形 1:1"],["16:9","橫式 16:9"]], "ratio", function(){ render(); });
chips($("refs"), [["preview","附上預覽圖（建議）"],["own","附上自己的織圖或照片"],["none","只用文字"]], "ref", function(){ render(); });
chips($("langs"), [["zh","中文"],["en","English"]], "lang", function(){ render(); });
function toggleFav(h){
  var i = S.favs.indexOf(h);
  if (i >= 0) { if (S.favs.length > 1) S.favs.splice(i, 1); else toast("至少留一個顏色"); }
  else { if (!S.touched) S.favs = []; if (S.favs.length === 3) S.favs.pop(); S.favs.push(h); }
  S.touched = true; regen();
}
CHART.forEach(function(c){
  var b = mk("button", "ball"); b.type = "button"; b.style.setProperty("--c", c[3]); b.setAttribute("data-h", c[3]); b.setAttribute("aria-label", c[1]); b.title = c[1];
  b.addEventListener("click", changed(function(){ toggleFav(c[3]); }));
  $("chart").appendChild(b);
});
MOODS.forEach(function(m){
  var b = mk("button", "mood"); b.type = "button"; b.setAttribute("data-f", m[2].join());
  m[2].forEach(function(h){ var i = mk("i"); i.style.background = h; b.appendChild(i); }); b.appendChild(document.createTextNode(m[1]));
  b.addEventListener("click", changed(function(){ S.favs = m[2].slice(); S.touched = true; regen(); })); $("moods").appendChild(b);
});
$("own").addEventListener("change", changed(function(){ S.favs = [$("own").value].concat(S.touched ? S.favs : []).slice(0,3); S.touched = true; regen(); }));
$("shuffle").addEventListener("click", changed(function(){ S.seed = (S.seed + 1) % 6; regen(); track("yarn_shuffle", {option: S.scheme}); }));
$("grey").addEventListener("click", function(){ S.grey = !S.grey; render(); });
$("total").addEventListener("input", function(){ render(); });
$("copy").addEventListener("click", function(){ sendStart(); copy($("prompt").value, function(){ toast(S.ref === "preview" ? "已複製，記得把預覽圖一起附給 AI" : (S.ref === "own" ? "已複製，記得附上你的織圖或照片" : "已複製，貼到 AI 圖片工具就能用")); track("export", {method:"copy_text", option:S.pattern, source:S.scene, result:"ref_" + S.ref}); }); });

/* ===== 二選一：找出喜歡的顏色 ===== */
var Q = {i:0, a:[]};
var ROUNDS = ["先憑直覺，哪一塊比較吸引你？","明亮一點，還是沉穩一點？","柔和，還是鮮明？","再靠近一點，哪個更像你？","配在一起，喜歡哪種感覺？"];
function quizColour(a){
  var warm = a[0] === 0, L = a[1] === undefined ? 0.66 : (a[1] === 0 ? 0.8 : 0.42), C = a[2] === undefined ? 0.1 : (a[2] === 0 ? 0.055 : 0.14);
  var H = warm ? 45 : 215; if (a[3] !== undefined) H = warm ? (a[3] === 0 ? 12 : 75) : (a[3] === 0 ? 150 : 255);
  return [L, C, H];
}
function quizPair(){
  return [0,1].map(function(v){
    if (Q.i === 4) { var f = quizFav(); return scheme(v ? "tonal" : "contrast", [f], 3, 0, "stripe"); }
    var q = quizColour(Q.a.concat([v])), h = fromLch(q[0], q[1], q[2]); return [h, fromLch(Math.min(0.96, q[0]+0.12), q[1]*0.7, q[2])];
  });
}
function quizFav(){ var q = quizColour(Q.a.slice(0,4)); return nearest(fromLch(q[0], q[1], q[2]))[3]; }
function quizShow(){
  $("q-t").textContent = ROUNDS[Q.i]; $("q-n").textContent = (Q.i+1) + " / 5";
  quizPair().forEach(function(cols, v){
    var c = $("q" + v).firstElementChild, g = c.getContext("2d"), t = cols.map(function(h){ return [mix(h,"#ffffff",0.1), mix(h,"#000000",0.07), mix(h,"#000000",0.24)]; }), s = Q.i === 4 ? [0,0,0,1,1,0,2,2] : [0,0,0,0,0,1];
    for (var r = -1; r*17 < 240; r++) { var k = t[s[(r+8) % s.length]]; g.fillStyle = k[2]; g.fillRect(0, r*17, 320, 26); for (var x = 0; x < 320; x += 20) stitch(g, x+0.5, r*17, 19, 17, k); }
    $("q" + v).setAttribute("aria-label", (v ? "右邊：" : "左邊：") + names(cols)[0][0]);
  });
}
function quizEnd(){ $("quiz").hidden = true; $("quiz-open").hidden = false; }
$("quiz-open").addEventListener("click", function(){ sendStart(); Q = {i:0, a:[]}; $("quiz").hidden = false; $("quiz-open").hidden = true; quizShow(); });
$("quiz-x").addEventListener("click", quizEnd);
[0,1].forEach(function(v){ $("q" + v).addEventListener("click", function(){
  Q.a.push(v); Q.i++;
  if (Q.i < 5) { quizShow(); return; }
  var f = quizFav(), c = nearest(f); S.favs = [f]; S.touched = true; S.scheme = v ? "tonal" : "contrast"; S.seed = 0; regen(); quizEnd(); sendResult(); render();
  $("quiz-open").textContent = "你的顏色是「" + c[1] + "」，再玩一次"; toast("你的顏色是「" + c[1] + "」，配色已經換好"); track("yarn_quiz", {option: c[0], source: S.scheme});
}); });

/* ===== 色卡圖、分享 ===== */
var logo = null;
try{ var li = new Image(); li.onload = function(){ logo = li; }; li.src = YP.logo; }catch(e){}
function card(){
  var cv = mk("canvas"), g = cv.getContext("2d"), W = 1080, H = 1350, FZ = '"Noto Serif TC","Noto Serif CJK TC","Songti TC",serif', FS = '"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif', FM = '"IBM Plex Mono",ui-monospace,Menlo,monospace';
  cv.width = W; cv.height = H; g.fillStyle = "#ffffff"; g.fillRect(0,0,W,H);
  if (logo) g.drawImage(logo, 56, 44, 64, 64);
  g.fillStyle = "#16120f"; g.textBaseline = "middle"; g.font = "700 30px " + FS; g.fillText("編織日和", 138, 76);
  g.textAlign = "right"; g.font = "700 32px " + FS; g.fillText($("cap").textContent, W-56, 76); g.textAlign = "left";
  g.fillStyle = "#f7f4f2"; g.fillRect(56, 136, 968, 780); drawWork(g, 170, 156, 740, S.work, S.pattern, S.cols, {});
  g.save(); g.translate(540, 526); g.rotate(-0.17); g.textAlign = "center"; g.globalAlpha = 0.06; g.fillStyle = "#16120f"; g.font = "900 120px " + FZ; g.fillText("編織日和", 0, 0); g.restore();
  var nm = names(S.cols), p = percent(), w = 968/S.n;
  S.cols.forEach(function(h, i){
    var x = 56 + i*w; g.fillStyle = h; g.fillRect(x, 944, w-12, 150); g.strokeStyle = "#cfc6c1"; g.lineWidth = 1; g.strokeRect(x, 944, w-12, 150);
    g.fillStyle = "#16120f"; var fs = 28; g.font = "700 28px " + FS; while (g.measureText(nm[i][0]).width > w-16) { fs--; g.font = "700 " + fs + "px " + FS; } g.fillText(nm[i][0], x, 1128);
    g.fillStyle = "#5a524e"; g.font = "500 24px " + FM; g.fillText(h.toUpperCase(), x, 1166); g.fillText(p[i] + "%", x, 1200);
  });
  g.fillStyle = "#16120f"; g.fillRect(56, 1256, 968, 2); g.fillStyle = "#c8341e"; g.font = "500 26px " + FM; g.fillText(YP.short, 56, 1296);
  return cv;
}
$("dl").addEventListener("click", function(){
  sendStart();
  try{ card().toBlob(function(b){
    if (!b) { toast("產生圖片失敗，請再試一次"); return; }
    saveBlob(b, "knittinghiyori-yarn-" + S.work + "-" + S.pattern + ".jpg");
    track("export", {method:"image", option:S.pattern, source:S.work}); toast("已下載配色卡");
  }, "image/jpeg", 0.92); }catch(e){ toast("產生圖片失敗，請再試一次"); }
});
function link(){ return YP.url + "#" + setCode(); }
function shareIt(url, type, text){
  if (navigator.share) navigator.share({title:"毛線配色產生器", text:text, url:url}).then(function(){ track("share", {method:"native", content_type:type}); }).catch(function(e){ if (e.name === "AbortError") track("share_cancel", {method:"native", content_type:type}); });
  else copy(url, function(){ toast("已複製連結"); track("share", {method:"copy_link", content_type:type}); });
}
$("sh").addEventListener("click", function(){ sendStart(); shareIt(link(), "result", "我配了一組" + $("cap").textContent + "，你喜歡哪個顏色？"); });
$("s-native").addEventListener("click", function(){ shareIt(YP.url, "tool", "開織之前先看配色，還能拿到 AI 圖片指令"); });
$("s-line").addEventListener("click", function(){ track("share", {method:"line", content_type:"tool"}); window.open("https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(YP.url), "_blank", "noopener"); });
$("s-copy").addEventListener("click", function(){ copy(YP.url, function(){ toast("已複製連結"); track("share", {method:"copy_link", content_type:"tool"}); }); });

/* 給 AI 的預覽圖：不放文字和 logo，比例跟著選項 */
function saveBlob(b, name){ var a = mk("a"); a.href = URL.createObjectURL(b); a.download = name; a.setAttribute("data-google-vignette","false"); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000); }
function refImage(){
  var d = {"4:5":[1080,1350], "1:1":[1080,1080], "16:9":[1600,900]}[S.ratio], cv = mk("canvas"), g = cv.getContext("2d"), z = Math.min(d[0], d[1])*0.92;
  cv.width = d[0]; cv.height = d[1]; g.fillStyle = "#f7f4f2"; g.fillRect(0,0,d[0],d[1]); drawWork(g, (d[0]-z)/2, (d[1]-z)/2, z, S.work, S.pattern, S.cols, {}); return cv;
}
$("ref-dl").addEventListener("click", function(){
  sendStart(); toast("預覽圖準備中…");
  var name = "yarn-preview-" + S.work + "-" + S.pattern + ".png", info = {method:"image", option:S.pattern, source:S.work, result:"ref"};
  try{ refImage().toBlob(function(b){
    if (!b) { toast("產生圖片失敗，請再試一次"); return; }
    var down = function(){ saveBlob(b, name); track("export", info); toast("已下載預覽圖"); }, f = null;
    /* 手機用系統分享選單，才能存進相簿或直接傳給 AI App */
    try{ if (matchMedia("(pointer:coarse)").matches) { f = new File([b], name, {type:"image/png"}); if (!navigator.canShare) f = null; else if (!navigator.canShare({files:[f]})) f = null; } }catch(e){ f = null; }
    if (!f) { down(); return; }
    navigator.share({files:[f]}).then(function(){ track("export", info); }).catch(function(e){ if (e.name !== "AbortError") down(); });
  }, "image/png"); }catch(e){ toast("產生圖片失敗，請再試一次"); }
});

/* ===== 從照片抓色：只在瀏覽器裡算，不上傳 ===== */
function photoColours(d){
  var pts = [], i, k, cen = [], sz = [], near = function(a, b){ return Math.pow(a[0]-b[0],2) + Math.pow(a[1]-b[1],2)*3 + Math.pow(a[2]-b[2],2)*3; };
  for (i = 0; i < d.length; i += 4) if (d[i+3] > 200) pts.push(lab(r2h([d[i],d[i+1],d[i+2]])));
  if (!pts.length) return [];
  /* 起點：每次挑離現有顏色最遠的點，小面積的鮮豔色才不會漏掉 */
  cen.push(pts[pts.length >> 1]);
  var far = pts.map(function(){ return 9; });
  while (cen.length < 9) { var c = cen[cen.length-1], m = 0; pts.forEach(function(p, q){ far[q] = Math.min(far[q], near(p, c)); if (far[q] > far[m]) m = q; }); if (far[m] < 0.0004) break; cen.push(pts[m]); }
  for (var t = 0; t < 10; t++) {
    var sum = cen.map(function(){ return [0,0,0,0]; });
    pts.forEach(function(p){ var b = 0, bd = 99; for (k = 0; k < cen.length; k++) { var v = near(p, cen[k]); if (v < bd) { bd = v; b = k; } } var s = sum[b]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    cen = cen.map(function(o, q){ var s = sum[q]; return s[3] ? [s[0]/s[3], s[1]/s[3], s[2]/s[3]] : o; }); sz = sum.map(function(s){ return s[3]/pts.length; });
  }
  var out = [];
  cen.map(function(o, q){ var C = Math.sqrt(o[1]*o[1] + o[2]*o[2]); return {h:fromLch(o[0], C, Math.atan2(o[2], o[1])*180/Math.PI), w:sz[q] < 0.004 ? 0 : Math.sqrt(sz[q])*(0.35 + Math.min(C, 0.16)*6)}; })
    .sort(function(a, b){ return b.w - a.w; }).forEach(function(o){ if (o.w) { if (out.length < 6) { if (out.every(function(h){ return dist(h, o.h) > 0.07; })) out.push(o.h); } } });
  return out;
}
$("photo").addEventListener("change", function(){
  var f = $("photo").files[0]; if (!f) return;
  sendStart();
  var u = URL.createObjectURL(f), im = new Image(), bad = function(){ URL.revokeObjectURL(u); toast("這張圖片讀不出來，換一張試試"); };
  im.onerror = bad;
  im.onload = function(){
    try{
      var k = 100/Math.max(im.naturalWidth, im.naturalHeight), c = mk("canvas"), g = c.getContext("2d"); c.width = Math.max(1, Math.round(im.naturalWidth*k)); c.height = Math.max(1, Math.round(im.naturalHeight*k));
      g.imageSmoothingEnabled = false; /* 不混色，交界處才不會抓出照片裡沒有的顏色 */
      g.drawImage(im, 0, 0, c.width, c.height);
      var cs = photoColours(g.getImageData(0, 0, c.width, c.height).data); if (!cs.length) { bad(); return; }
      URL.revokeObjectURL(u);
      var box = $("photo-c"), nm = names(cs); box.textContent = "";
      cs.forEach(function(h, i){ var b = mk("button", "ball"); b.type = "button"; b.style.setProperty("--c", h); b.setAttribute("data-h", h); b.setAttribute("aria-label", nm[i][0]); b.title = nm[i][0]; b.addEventListener("click", changed(function(){ toggleFav(h); })); box.appendChild(b); });
      $("photo-r").hidden = false; S.favs = cs.slice(0,3); S.touched = true; regen(); sendResult(); render();
      toast("抓到 " + cs.length + " 個顏色，已經配好了"); track("yarn_photo", {item_count:cs.length});
    }catch(e){ bad(); }
  };
  im.src = u; $("photo").value = "";
});

/* ===== 收藏：存在這台裝置的瀏覽器 ===== */
var KEY = "hy_yarn_saved", MAX = 12, saved = [];
/* 只收格式正確的資料 */
function parseSet(t){
  var m = /^w=([a-z]+)[/]p=([a-z]+)[/]c=([0-9a-f]{6}(?:-[0-9a-f]{6}){1,4})$/i.exec(t);
  if (!m) return null; if (!find(WORKS,m[1])) return null; if (!find(PATTERNS,m[2])) return null;
  return {work:m[1], pattern:m[2], cols:m[3].toLowerCase().split("-").map(function(x){ return "#" + x; })};
}
function setCode(){ return "w=" + S.work + "/p=" + S.pattern + "/c=" + S.cols.map(function(h){ return h.slice(1); }).join("-"); }
function useSet(o){ S.work = o.work; S.pattern = o.pattern; S.cols = o.cols.slice(); S.n = S.cols.length; S.favs = [S.cols[0]]; S.touched = true; S.edited = true; }
function loadSaved(){ try{ var a = JSON.parse(localStorage.getItem(KEY) || "[]"); saved = Array.isArray(a) ? a.filter(function(t){ return typeof t === "string" ? parseSet(t) : false; }).slice(0, MAX) : []; }catch(e){ saved = []; } }
function store(){ try{ localStorage.setItem(KEY, JSON.stringify(saved)); return true; }catch(e){ return false; } }
function savedUi(){
  var box = $("saved-l"), key = saved.join("|") + S.grey, now = setCode();
  $("saved").hidden = !saved.length; $("save").setAttribute("aria-pressed", saved.indexOf(now) >= 0 ? "true" : "false"); $("save").textContent = saved.indexOf(now) >= 0 ? "已收藏" : "收藏這組配色";
  if (box._k !== key) {
    box._k = key; box.textContent = "";
    saved.forEach(function(t){
      var o = parseSet(t), li = mk("li"), b = mk("button", "sv"), c = mk("canvas"), x = mk("button", "sv-x", "刪除"), nm = find(PATTERNS,o.pattern)[1] + "・" + find(WORKS,o.work)[1];
      b.type = x.type = "button"; c.width = c.height = 360; c.setAttribute("aria-hidden", "true"); b.setAttribute("data-t", t);
      drawWork(c.getContext("2d"), 10, 10, 340, o.work, o.pattern, o.cols, {grey:S.grey});
      var bar = mk("span", "sv-c"); o.cols.forEach(function(h){ var i = mk("i"); i.style.background = S.grey ? grey(h) : h; bar.appendChild(i); });
      b.appendChild(c); b.appendChild(bar); b.appendChild(mk("span", "", nm)); b.setAttribute("aria-label", "套用" + nm + "：" + names(o.cols).map(function(q){ return q[0]; }).join("、"));
      b.addEventListener("click", function(){ sendStart(); useSet(o); render(); $("stage").scrollIntoView({block:"center", behavior:calm()}); track("yarn_save", {method:"open", option:o.pattern, source:o.work}); });
      x.setAttribute("aria-label", "刪除" + nm); x.addEventListener("click", function(){ saved = saved.filter(function(q){ return q !== t; }); store(); savedUi(); toast("已刪除"); ($("saved-l").querySelector(".sv") || $("save")).focus({preventScroll:true}); track("yarn_save", {method:"remove", option:o.pattern, source:o.work}); });
      li.appendChild(b); li.appendChild(x); box.appendChild(li);
    });
  }
  [].forEach.call(box.querySelectorAll(".sv"), function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-t") === now ? "true" : "false"); });
}
$("save").addEventListener("click", function(){
  sendStart(); var t = setCode();
  if (saved.indexOf(t) >= 0) { toast("這組已經在收藏裡了"); return; }
  if (saved.length >= MAX) { toast("最多收藏 " + MAX + " 組，先刪掉幾組"); return; }
  saved.unshift(t);
  if (!store()) { saved.shift(); toast("瀏覽器不允許儲存，可以改用「分享這組配色」"); return; }
  savedUi(); toast("已收藏，換個顏色再收藏一組來比較"); track("yarn_save", {method:"add", option:S.pattern, source:S.work, item_count:saved.length});
});
function calm(){ return matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"; }

/* CTA、FAQ */
try{
  document.addEventListener("click", function(ev){
    var a = ev.target.closest ? ev.target.closest("[data-cta]") : null; if (!a) return;
    var p = {cta_id:a.getAttribute("data-cta"), cta_type:a.getAttribute("data-cta-type") || "other", link_url:a.href || ""};
    if (a.getAttribute("data-option")) p.option = a.getAttribute("data-option"); track("cta_click", p);
  });
  [].forEach.call(document.querySelectorAll(".faq details"), function(d){ d.addEventListener("toggle", function(){ if (d.open) track("faq_open", {option:d.getAttribute("data-q")}); }); });
}catch(e){}

/* 打開別人分享的配色：格式不對就忽略 */
function openShared(){
  /* 從「照片配色色票產生器」帶顏色過來 */
  var q = /^#f=([0-9a-f]{6}(?:-[0-9a-f]{6}){0,2})$/i.exec(location.hash);
  if (q) { S.favs = q[1].toLowerCase().split("-").map(function(x){ return "#" + x; }); S.touched = true; entry = "color_palette"; regen(); return true; }
  var o = parseSet(location.hash.slice(1)); if (!o) return false;
  useSet(o); entry = "shared";
  track("open_shared", {option:S.pattern, source:S.work, item_count:S.n}); return true;
}
loadSaved();
if (!openShared()) regen();
render();
window.addEventListener("hashchange", function(){ if (openShared()) render(); });

/* 手機：主預覽離開畫面時，右下角顯示小預覽 */
try{
  var fl = $("float-b"), seen = true, inTool = false;
  var upd = function(){ fl.hidden = seen ? true : !inTool; };
  new IntersectionObserver(function(e){ seen = e[e.length-1].isIntersecting; upd(); }, {threshold:0.25}).observe($("stage"));
  new IntersectionObserver(function(e){ inTool = e[e.length-1].isIntersecting; upd(); }).observe($("ctrl"));
  fl.addEventListener("click", function(){ $("stage").scrollIntoView({block:"center", behavior:calm()}); });
}catch(e){}
