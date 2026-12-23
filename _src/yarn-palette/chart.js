/* 織圖辨識核心（原型）：黑白符號或彩色方格都可以。只在瀏覽器裡算，不上傳。
   流程：找外框四角 → 拉正 → 找針數與排數 → 每格取樣 → 相同的符號歸成一組。
   本檔不出現「和號」字元（core §3-1）。 */
var Chart = (function(){
  function solve(A, b){ /* 高斯消去 */
    var n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var p = i; for (j = i+1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t;
      for (j = i+1; j < n; j++) { var f = A[j][i]/A[i][i]; for (k = i; k < n; k++) A[j][k] -= f*A[i][k]; b[j] -= f*b[i]; }
    }
    for (i = n-1; i >= 0; i--) { for (k = i+1; k < n; k++) b[i] -= A[i][k]*b[k]; b[i] /= A[i][i]; }
    return b;
  }
  /* 0–1 方形 → 四角（左上、右上、右下、左下）的透視轉換 */
  function homo(q){
    var A = [], b = [], u = [[0,0],[1,0],[1,1],[0,1]];
    u.forEach(function(s, i){ var x = q[i][0], y = q[i][1]; A.push([s[0],s[1],1,0,0,0,-s[0]*x,-s[1]*x]); b.push(x); A.push([0,0,0,s[0],s[1],1,-s[0]*y,-s[1]*y]); b.push(y); });
    var h = solve(A, b);
    return function(s, t){ var w = h[6]*s + h[7]*t + 1; return [(h[0]*s + h[1]*t + h[2])/w, (h[3]*s + h[4]*t + h[5])/w]; };
  }
  function greyOf(im){ var d = im.data, g = new Float32Array(im.width*im.height); for (var i = 0; i < g.length; i++) g[i] = 0.3*d[i*4] + 0.59*d[i*4+1] + 0.11*d[i*4+2]; return g; }

  /* 找外框：格線全部連在一起，所以最大的一塊連通深色就是織圖 */
  function corners(im){
    var W = im.width, H = im.height, g = greyOf(im), I = new Float64Array((W+1)*(H+1)), x, y;
    for (y = 0; y < H; y++) { var s = 0; for (x = 0; x < W; x++) { s += g[y*W+x]; I[(y+1)*(W+1)+x+1] = I[y*(W+1)+x+1] + s; } }
    var R = Math.max(6, Math.round(Math.max(W,H)/50)), m = new Uint8Array(W*H), BW = Math.ceil(W/R/2), br = [];
    /* 每一小塊的紙張亮度，很淡的格線也抓得到 */
    for (y = 0; y < H; y += R*2) for (x = 0; x < W; x += R*2) { var vs = []; for (var yy = y; yy < Math.min(H,y+R*2); yy += 2) for (var xx = x; xx < Math.min(W,x+R*2); xx += 2) vs.push(g[yy*W+xx]); vs.sort(function(a, b){ return a-b; }); br.push(vs[Math.floor(vs.length*0.85)]); }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var x0 = Math.max(0,x-R), x1 = Math.min(W,x+R+1), y0 = Math.max(0,y-R), y1 = Math.min(H,y+R+1);
      var a = (I[y1*(W+1)+x1] - I[y0*(W+1)+x1] - I[y1*(W+1)+x0] + I[y0*(W+1)+x0])/((x1-x0)*(y1-y0));
      var v = g[y*W+x], w = br[Math.floor(y/R/2)*BW + Math.floor(x/R/2)]; m[y*W+x] = v < a*0.93 ? 1 : (v < 70 ? 1 : (v < w*0.9 ? 1 : 0));
    }
    var st = new Int32Array(W*H), best = null, cand = [];
    for (var i = 0; i < m.length; i++) {
      if (m[i] !== 1) continue;
      var n = 0, k = 0, e = [1e9,-1e9,-1e9,1e9], c = [0,0,0,0]; st[n++] = i; m[i] = 2;
      while (k < n) {
        var p = st[k++], px = p % W, py = (p-px)/W, a1 = px+py, a2 = px-py;
        if (a1 < e[0]) { e[0] = a1; c[0] = p; } if (a2 > e[1]) { e[1] = a2; c[1] = p; } if (a1 > e[2]) { e[2] = a1; c[2] = p; } if (a2 < e[3]) { e[3] = a2; c[3] = p; }
        for (var dy = -1; dy < 2; dy++) for (var dx = -1; dx < 2; dx++) {
          var nx = px+dx, ny = py+dy; if (nx < 0) continue; if (ny < 0) continue; if (nx >= W) continue; if (ny >= H) continue;
          var q = ny*W+nx; if (m[q] === 1) { m[q] = 2; st[n++] = q; }
        }
      }
      var pts = c.map(function(p){ return [p % W, Math.floor(p/W)]; }), area = 0;
      for (k = 0; k < 4; k++) { var u = pts[k], v2 = pts[(k+1) % 4]; area += u[0]*v2[1] - v2[0]*u[1]; }
      area = Math.abs(area)/2; if (area > W*H*0.05) cand.push({a:area, d:n/area, p:pts});
    }
    /* 紙邊、桌面也會連成一大圈，所以每個候選框都試抓格線，選最整齊的 */
    cand.sort(function(a, b){ return b.a-a.a; });
    cand.slice(0, 5).forEach(function(o){ try{ var F = flat(im, o.p, 900), s = Math.min(count(F, true).s, count(F, false).s); if (s > 0.25) if (!best) best = {s:s, p:o.p}; else if (s > best.s + 0.05) best = {s:s, p:o.p}; }catch(e){} });
    if (best) return {ok:true, pts:best.p};
    return {ok:false, pts:[[W*0.08,H*0.08],[W*0.92,H*0.08],[W*0.92,H*0.92],[W*0.08,H*0.92]]};
  }

  function sampler(im){
    var W = im.width, H = im.height, d = im.data;
    return function(x, y, o){
      x = Math.max(0, Math.min(W-1.001, x)); y = Math.max(0, Math.min(H-1.001, y));
      var a = Math.floor(x), b = Math.floor(y), u = x-a, v = y-b, i = (b*W+a)*4, j = i + W*4;
      for (var k = 0; k < 3; k++) o[k] = (d[i+k]*(1-u) + d[i+4+k]*u)*(1-v) + (d[j+k]*(1-u) + d[j+4+k]*u)*v;
    };
  }
  /* 拉正，四周多留 PAD，框得不準也能再對齊 */
  var PAD = 0.04;
  function flat(im, q, size){
    var len = function(a, b){ return Math.sqrt(Math.pow(a[0]-b[0],2) + Math.pow(a[1]-b[1],2)); };
    var w = (len(q[0],q[1]) + len(q[3],q[2]))/2, h = (len(q[0],q[3]) + len(q[1],q[2]))/2, k = Math.min(2, (size || 1500)/Math.max(w,h));
    var W = Math.round(w*k*(1+2*PAD)), H = Math.round(h*k*(1+2*PAD)), f = homo(q), s = sampler(im), o = [0,0,0], rgb = new Float32Array(W*H*3), g = new Float32Array(W*H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var p = f((x+0.5)/W*(1+2*PAD) - PAD, (y+0.5)/H*(1+2*PAD) - PAD), i = y*W+x; s(p[0], p[1], o);
      rgb[i*3] = o[0]; rgb[i*3+1] = o[1]; rgb[i*3+2] = o[2]; g[i] = 0.3*o[0] + 0.59*o[1] + 0.11*o[2];
    }
    return {W:W, H:H, rgb:rgb, g:g};
  }
  /* 每一直行（或橫列）像不像格線：和兩側有差異的比例 */
  function profile(F, vert, p0, p1){
    var N = vert ? F.W : F.H, M = vert ? F.H : F.W, pad = Math.round(M*PAD/(1+2*PAD)), out = new Float32Array(N), D = Math.max(2, Math.round(N/500)), cnt = 0;
    for (var a = D; a < N-D; a++) {
      var hit = 0; cnt = 0;
      for (var b = Math.round(pad + (M-2*pad)*(p0 || 0)); b < pad + (M-2*pad)*(p1 || 1); b += 2) {
        var i = vert ? b*F.W+a : a*F.W+b, st = vert ? D : D*F.W, v = F.g[i], l = F.g[i-st], r = F.g[i+st]; cnt++;
        if (Math.min(l,r) - v > 9) hit += 1; else if (Math.abs(l-r) > 45) hit += 0.8;
      }
      out[a] = hit/cnt;
    }
    return out;
  }
  /* 試每個可能的格數，允許外框有一點誤差 */
  function count(F, vert){
    var best = count1(F, vert); if (best.s > 0.6) if (best.n > 11) return best;
    /* 書頁彎曲時整張的線會糊掉，改看其中一段 */
    [[0,0.2],[0.2,0.4],[0.4,0.6],[0.6,0.8],[0.8,1]].forEach(function(p){ var q = count1(F, vert, p[0], p[1]); if (q.s > best.s + 0.12) best = q; else if (best.n < 12) if (q.n > best.n*2) if (q.s > 0.5) best = q; });
    return best;
  }
  function count1(F, vert, p0, p1){
    var pr = profile(F, vert, p0, p1), N = pr.length, unit = N/(1+2*PAD), lo = N*PAD/(1+2*PAD), res = [], p2 = new Float32Array(N), i;
    for (i = 1; i < N-1; i++) p2[i] = Math.max(pr[i-1], pr[i], pr[i+1]);
    /* 粗線不能蓋過細線：強度設上限 */
    var srt = Array.prototype.slice.call(p2).sort(function(a, b){ return b-a; }), cap = Math.max(0.15, srt[Math.floor(N*0.03)]*0.6);
    var max = Math.min(160, Math.floor(unit/6));
    for (var n = 3; n <= max; n++) {
      var cell = unit/n, lim = Math.min(cell*0.45, lo*0.9), step = Math.max(1, lim/6), best = {s:-9, n:n};
      for (var a = -lim; a <= lim; a += step) for (var b = -lim; b <= lim; b += step) {
        var x0 = lo+a, d = (unit-a+b)/n, on = 0, off = 0, low = 0;
        for (i = 0; i <= n; i++) { var z = Math.min(cap, p2[Math.round(x0+i*d)] || 0)/cap; on += z; if (z < 0.3) low++; if (i < n) off += Math.min(cap, pr[Math.round(x0+(i+0.5)*d)] || 0)/cap; }
        var sc = on/(n+1) - 0.5*off/n - 0.8*low/(n+1);
        if (sc > best.s) best = {s:sc, n:n, a:x0, d:d};
      }
      res.push(best);
    }
    var top = res.reduce(function(m, r){ return Math.max(m, r.s); }, -9), pick = null;
    res.forEach(function(r){ if (r.s >= top*0.86) pick = r; }); /* 一半的格數也會對上線，所以取最多格的 */
    if (pick) { var near = res.filter(function(r){ return Math.abs(r.n-pick.n) < 3; }); near.forEach(function(r){ if (r.s > pick.s) pick = r; }); }
    return pick || {n:20, a:lo, d:unit/20, s:0};
  }
  /* 指定格數時，只重新對齊 */
  function fit(F, vert, n){
    var pr = profile(F, vert), N = pr.length, unit = N/(1+2*PAD), lo = N*PAD/(1+2*PAD), lim = Math.min(unit/n*0.3, lo*0.9), best = {s:-9, n:n, a:lo, d:unit/n};
    for (var a = -lim; a <= lim; a += Math.max(1, lim/6)) for (var b = -lim; b <= lim; b += Math.max(1, lim/6)) {
      var d = (unit-a+b)/n, on = 0; for (var i = 0; i <= n; i++) on += pr[Math.round(lo+a+i*d)] || 0;
      if (on > best.s) best = {s:on, n:n, a:lo+a, d:d};
    }
    return best;
  }

  /* 紙張亮度：分區取亮的部分，去掉照片陰影 */
  function paper(F){
    var K = 7, q = [], all = [], i, x, y;
    for (var b = 0; b < K; b++) for (var a = 0; a < K; a++) {
      var v = []; for (y = Math.floor(F.H*b/K); y < F.H*(b+1)/K; y += 3) for (x = Math.floor(F.W*a/K); x < F.W*(a+1)/K; x += 3) v.push(F.g[y*F.W+x]);
      v.sort(function(m, n){ return m-n; }); q.push(v[Math.floor(v.length*0.93)]);
    }
    all = q.slice().sort(function(m, n){ return m-n; }); var mid = all[Math.floor(K*K*0.6)];
    q = q.map(function(v){ return v < mid*0.62 ? mid : v; });
    return function(x, y){
      var u = Math.max(0, Math.min(K-1.001, x/F.W*K-0.5)), v = Math.max(0, Math.min(K-1.001, y/F.H*K-0.5)), a = Math.floor(u), b = Math.floor(v); u -= a; v -= b;
      return (q[b*K+a]*(1-u) + q[b*K+a+1]*u)*(1-v) + (q[(b+1)*K+a]*(1-u) + q[(b+1)*K+a+1]*u)*v;
    };
  }
  /* 書頁彎曲校正：每一小區各自對齊格線，回傳每格的位移 */
  function warp(F, gx, gy){
    var D = Math.max(2, Math.round(Math.max(F.W,F.H)/500)), tx = Math.max(1, Math.round(gx.n/5)), ty = Math.max(1, Math.round(gy.n/5)), W = F.W, H = F.H;
    var one = function(vert, u0, u1, G, v0, v1, start){ /* u：跨線方向的格號範圍；v：沿線方向的像素範圍 */
      var L = G.d*0.35, st = Math.max(0.5, G.d/24), best = -9, out = start, sp = vert ? D : D*W;
      for (var o = start-L; o <= start+L; o += st) {
        var sc = 0, n = 0;
        for (var i = u0; i <= u1; i++) { var p = Math.round(G.a + i*G.d + o); if (p < D) continue; if (p >= (vert ? W : H)-D) continue;
          for (var q = Math.max(0, Math.round(v0)); q < Math.min(vert ? H : W, v1); q += 2) { var k = vert ? q*W+p : p*W+q, v = F.g[k], l = F.g[k-sp], e = F.g[k+sp]; n++; if (Math.min(l,e)-v > 7) sc += 1; else if (Math.abs(l-e) > 45) sc += 0.6; } }
        sc = sc/Math.max(1,n) - 0.05*Math.abs(o-start)/G.d; if (sc > best) { best = sc; out = o; }
      }
      return out;
    };
    var X = [], Y = [], a, b, mx = Math.floor(tx/2), my = Math.floor(ty/2);
    var run = function(vert, A, ta, tb, G, Q){ /* 從中間往外，一區接一區跟著彎 */
      var idx = []; for (b = 0; b < ty; b++) for (a = 0; a < tx; a++) idx.push([a,b]);
      idx.sort(function(p, q){ return Math.abs(p[0]-mx)+Math.abs(p[1]-my)-Math.abs(q[0]-mx)-Math.abs(q[1]-my); });
      idx.forEach(function(t){
        var near = [], s0 = 0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var na = t[0]+d[0], nb = t[1]+d[1]; if (na < 0) return; if (nb < 0) return; if (na >= tx) return; var v = A[nb*tx+na]; if (v !== undefined) near.push(v); });
        if (near.length) s0 = near.reduce(function(x, y){ return x+y; }, 0)/near.length;
        var i = vert ? t[0] : t[1], j = vert ? t[1] : t[0], c0 = Math.floor(i*G.n/ta), c1 = Math.floor((i+1)*G.n/ta), r0 = Q.a + j*Q.n/tb*Q.d, r1 = Q.a + (j+1)*Q.n/tb*Q.d;
        A[t[1]*tx+t[0]] = one(vert, c0, c1, G, r0, r1, s0);
      });
    };
    run(true, X, tx, ty, gx, gy); run(false, Y, ty, tx, gy, gx);
    var get = function(A, c, r){ var u = Math.max(0, Math.min(tx-1, (c+0.5)/gx.n*tx-0.5)), v = Math.max(0, Math.min(ty-1, (r+0.5)/gy.n*ty-0.5)), a = Math.min(tx-1, Math.floor(u)), b = Math.min(ty-1, Math.floor(v)), a1 = Math.min(tx-1,a+1), b1 = Math.min(ty-1,b+1); u -= a; v -= b; return (A[b*tx+a]*(1-u) + A[b*tx+a1]*u)*(1-v) + (A[b1*tx+a]*(1-u) + A[b1*tx+a1]*u)*v; };
    return function(c, r){ return [get(X, c, r), get(Y, c, r)]; };
  }
  var Z = 16, ZZ = Z*Z;
  function cells(F, gx, gy, off){
    var bg = paper(F), out = [], ink = [], r, c;
    for (r = 0; r < gy.n; r++) for (c = 0; c < gx.n; c++) {
      var f = new Float32Array(ZZ), col = [0,0,0], sh = off(c, r), x0 = gx.a + c*gx.d + sh[0], y0 = gy.a + r*gy.d + sh[1], m = 0, w = bg(x0+gx.d/2, y0+gy.d/2);
      for (var j = 0; j < Z; j++) for (var i = 0; i < Z; i++) {
        /* 每一小格取平均，雜訊才不會影響 */
        var xa = x0 + gx.d*(0.14 + 0.72*i/Z), xb = x0 + gx.d*(0.14 + 0.72*(i+1)/Z), ya = y0 + gy.d*(0.14 + 0.72*j/Z), yb = y0 + gy.d*(0.14 + 0.72*(j+1)/Z), s = 0, k = 0;
        for (var y = Math.round(ya); y < Math.max(Math.round(ya)+1, yb); y++) for (var x = Math.round(xa); x < Math.max(Math.round(xa)+1, xb); x++) { var p = Math.max(0,Math.min(F.H-1,y))*F.W + Math.max(0,Math.min(F.W-1,x)); s += F.g[p]; k++; if (j > 3) if (j < 12) if (i > 3) if (i < 12) { col[0] += F.rgb[p*3]; col[1] += F.rgb[p*3+1]; col[2] += F.rgb[p*3+2]; m++; } }
        f[j*Z+i] = Math.max(0, 1 - s/k/w);
      }
      var o = {f:f, rgb:col.map(function(v){ return Math.min(255, v/m/w*250); })}; out.push(o); ink.push(Math.max.apply(null, f));
    }
    /* 紙張偏黃不算顏色：用最淺的四分之一格子校正白色 */
    var pale = out.slice().sort(function(a, b){ return Math.max.apply(null, a.f) - Math.max.apply(null, b.f); }).slice(0, Math.ceil(out.length/4)), wb = [0,1,2].map(function(k){ return pale.reduce(function(s, o){ return s + o.rgb[k]; }, 0)/pale.length; }), wm = Math.max.apply(null, wb);
    wb = wb.map(function(v){ return wm/Math.max(1, v); });
    ink.sort(function(a, b){ return a-b; }); var top = Math.max(0.3, ink[Math.floor(ink.length*0.97)]);
    out.forEach(function(o){
      var b = new Float32Array(ZZ), s = 0;
      for (var j = 0; j < Z; j++) for (var i = 0; i < Z; i++) { var t = 0, n = 0; for (var v = Math.max(0,j-1); v < Math.min(Z,j+2); v++) for (var u = Math.max(0,i-1); u < Math.min(Z,i+2); u++) { t += o.f[v*Z+u]; n++; } b[j*Z+i] = Math.min(1, t/n/top); s += b[j*Z+i]; }
      o.f = b; o.m = s/ZZ;
      var q = o.rgb.map(function(v, k){ return v*wb[k]; }), y = 0.3*q[0] + 0.59*q[1] + 0.11*q[2]; o.ch = q.map(function(v){ return (v-y)/255; });
    });
    return out;
  }
  /* 兩格像不像：1 以下算同一種。允許符號偏一點 */
  function diff(a, b){
    var dc = Math.sqrt(Math.pow(a.ch[0]-b.ch[0],2) + Math.pow(a.ch[1]-b.ch[1],2) + Math.pow(a.ch[2]-b.ch[2],2))/0.09, dm = Math.abs(a.m-b.m)/0.13, lo = Math.max(dc, dm);
    if (lo > 2.5) return lo;
    /* 比線條形狀：差異除以線條本身的份量，細線符號才分得開 */
    var best = 9;
    for (var sy = -2; sy < 3; sy++) for (var sx = -2; sx < 3; sx++) {
      var s = 0, n = 0, e = 0;
      for (var j = Math.max(0,sy); j < Math.min(Z,Z+sy); j++) for (var i = Math.max(0,sx); i < Math.min(Z,Z+sx); i++) { var p = a.f[j*Z+i], q = b.f[(j-sy)*Z+i-sx]; s += (p-q)*(p-q); e += p*p + q*q; n++; }
      best = Math.min(best, Math.sqrt(s/n/(e/n/2 + 0.02)));
    }
    return Math.max(lo, best/0.38);
  }
  function mean(list){
    var o = {f:new Float32Array(ZZ), ch:[0,0,0], rgb:[0,0,0], m:0, n:list.length};
    list.forEach(function(c){ for (var i = 0; i < ZZ; i++) o.f[i] += c.f[i]/list.length; for (i = 0; i < 3; i++) { o.ch[i] += c.ch[i]/list.length; o.rgb[i] += c.rgb[i]/list.length; } o.m += c.m/list.length; });
    return o;
  }
  function group(cs){
    var cen = [], lab, near = function(c, skip){ var b = -1, d = 99, d2 = 99; cen.forEach(function(o, i){ if (i === skip) return; var v = diff(c, o); if (v < d) { d2 = d; d = v; b = i; } else if (v < d2) d2 = v; }); return [b, d, d2]; };
    cs.forEach(function(c){ var q = near(c); if (q[1] > 1) { if (cen.length < 40) cen.push({f:c.f, ch:c.ch, rgb:c.rgb, m:c.m, n:1}); } });
    for (var t = 0; t < 4; t++) {
      lab = cs.map(function(c){ return near(c)[0]; });
      cen = cen.map(function(o, i){ return mean(cs.filter(function(c, k){ return lab[k] === i; })); }).filter(function(o){ return o.n > 0; });
      /* 太像的合併 */
      cen.sort(function(a, b){ return b.n-a.n; });
      for (var i = 0; i < cen.length; i++) for (var j = cen.length-1; j > i; j--) if (diff(cen[i], cen[j]) < 0.8) cen.splice(j, 1);
    }
    /* 只出現一兩次的多半是髒點，併到最像的一組並標成要確認 */
    var min = Math.max(2, Math.round(cs.length*0.0025)), keep = cen.filter(function(o){ return o.n >= min; }); if (keep.length) cen = keep;
    cen.sort(function(a, b){ return a.m-b.m; }); /* 淺到深：空白在最前面 */
    var sure = []; lab = cs.map(function(c, k){ var q = near(c); sure[k] = q[1] < 1.15 ? q[1] < q[2]*0.75 : false; return q[0]; });
    cen.forEach(function(o, i){ o.n = lab.filter(function(v){ return v === i; }).length; });
    /* 每組挑一格最像平均的，介面用它從原圖裁小圖 */
    cen.forEach(function(o, i){ var d = 99; o.pick = 0; lab.forEach(function(v, k){ if (v !== i) return; var q = diff(cs[k], o); if (q < d) { d = q; o.pick = k; } }); });
    return {groups:cen, map:lab, sure:sure};
  }
  function read(F, gx, gy){ var off = warp(F, gx, gy), r = group(cells(F, gx, gy, off)); r.off = off; r.w = gx.n; r.h = gy.n; return r; }
  return {corners:corners, flat:flat, count:count, fit:fit, read:read, homo:homo, PAD:PAD, Z:Z};
})();
