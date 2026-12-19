#!/usr/bin/env python3
"""隸書字帖產生器：把碑帖切字（墨海 boku-kai 的 glyphs/，CC0）轉成網頁用的向量字形。

用法（需要 numpy、scipy、pillow、potracer）：
  python3 _src/lishu/glyphs.py <碑代號>=<切字資料夾> [...] [--review <輸出檢查頁資料.json>]
  例：python3 _src/lishu/glyphs.py caoquan=../ext/sozenhi shimen=../ext/sekimonsho \
        zhangqian=../ext/cut-zhangqian shichen=../ext/cut-shichen
  曹全碑、石門頌直接用墨海的切字 repo；張遷碑、史晨後碑、乙瑛碑、史晨前碑先跑 cut.py 切出同樣格式的資料夾。

輸出：assets/tools/lishu/<碑代號>.json
  {"id","name","src",...,"seq":[[字,寬,高,"SVG path"],...],"best":{"字":seq 位置}}
  seq 照碑文順序；座標是整數、字形的長邊縮放到 1000。

每個切字的處理：
  1. 灰階、拉對比、去雜點，用大津法切黑白（拓本是黑底白字，白＝筆畫）
  2. 去掉太小的雜點；去掉碰到切框邊、又不大的塊（多半是隔壁字的殘片）
  3. 裁到筆畫的範圍、轉向量（potrace）
同一個字有好幾張時，用分數挑一張（筆畫碰邊越少、雜塊越少、解析度越高越好）；
overrides.json 可以人工指定：{"<碑代號>": {"字": 第幾張（從 0 起）或 "x"（不用這個字）}}
"""
import json, pathlib, re, sys
import numpy as np
import potrace
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / 'assets' / 'tools' / 'lishu'

STELES = {
    'caoquan': {'name': '曹全碑', 'era': '東漢 中平二年（185）',
                'src': '國立國會圖書館《旧拓漢曹景完碑》（1926）', 'src_url': 'https://dl.ndl.go.jp/pid/967077'},
    'shimen': {'name': '石門頌', 'era': '東漢 建和二年（148）',
               'src': '國立國會圖書館《石門頌》（1942）', 'src_url': 'https://dl.ndl.go.jp/pid/1139191'},
    # 以下是自己切的（_src/lishu/cut.py＋cells/）
    'zhangqian': {'name': '張遷碑', 'era': '東漢 中平三年（186）',
                  'src': '國立國會圖書館《昭和新選碑法帖大観》第1輯第3巻（1935–39，公有領域）',
                  'src_url': 'https://dl.ndl.go.jp/pid/1148173',
                  'credit': '切字：編織日和（照墨海釋文配字）'},
    'liqi': {'name': '禮器碑', 'era': '東漢 永壽二年（156）',
             'src': '國立國會圖書館《昭和新選碑法帖大観》第3輯第4巻（1935–39，公有領域）',
             'src_url': 'https://dl.ndl.go.jp/pid/1151247',
             'credit': '切字：編織日和（照墨海釋文、金薤琳琅配字）'},
    'yiying': {'name': '乙瑛碑', 'era': '東漢 永興元年（153）', 'src': '國立故宮博物院《漢乙瑛碑 軸》，CC BY 4.0（www.npm.gov.tw）', 'src_url': 'https://commons.wikimedia.org/wiki/File:NPM-%E6%95%85%E5%B8%96000111_%E6%BC%A2%E4%B9%99%E7%91%9B%E7%A2%91_%E8%BB%B8.pdf', 'credit': '切字、去底紋、描線：編織日和（原圖經修改）'},
    'shichen': {'name': '史晨後碑', 'era': '東漢 建寧二年（169）',
                'src': '國立故宮博物院《漢史晨後碑 軸》，CC BY 4.0（www.npm.gov.tw）',
                'src_url': 'https://commons.wikimedia.org/wiki/File:NPM-%E6%95%85%E5%B8%96000124_%E6%BC%A2%E5%8F%B2%E6%99%A8%E5%BE%8C%E7%A2%91_%E8%BB%B8.pdf',
                'credit': '切字、去底紋、描線：編織日和（原圖經修改）'},
    'shichenq': {'name': '史晨前碑', 'era': '東漢 建寧二年（169）',
                 'src': '國立故宮博物院《漢史晨前碑 軸》，CC BY 4.0（www.npm.gov.tw）',
                 'src_url': 'https://commons.wikimedia.org/wiki/File:NPM-%E6%95%85%E5%B8%96000123_%E6%BC%A2%E5%8F%B2%E6%99%A8%E5%89%8D%E7%A2%91_%E8%BB%B8.pdf',
                 'credit': '切字、去底紋、描線：編織日和（原圖經修改）'},
}
CREDIT = '切字：墨海（github.com/boku-kai，CC0）'
GAP = '〓'  # 釋文裡讀不出的字：保留位置、不當成字形


def otsu(a):
    hist = np.bincount(a.ravel(), minlength=256).astype(float)
    p = hist / hist.sum(); w = np.cumsum(p); mu = np.cumsum(p * np.arange(256)); mt = mu[-1]
    with np.errstate(divide='ignore', invalid='ignore'):
        s = (mt * w - mu) ** 2 / (w * (1 - w))
    return int(np.nanargmax(s))


def clean(path):
    """回傳 (筆畫 bool 陣列, 分數, 說明)；失敗回傳 None"""
    im = Image.open(path).convert('L')
    im = ImageOps.autocontrast(im, cutoff=1).filter(ImageFilter.MedianFilter(3))
    a = np.asarray(im)
    if a.max() - a.min() < 30:      # 整格沒有字（例如破損處）
        return None
    ink = a > max(otsu(a), 60)
    h, w = ink.shape
    lab, n = ndimage.label(ink)
    if n == 0:
        return None
    sizes = ndimage.sum(ink, lab, range(1, n + 1))
    total = sizes.sum()
    keep = np.zeros(n + 1, bool)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    edge_drop = 0.0
    for i, s in enumerate(sizes, 1):
        if s < max(12, total * 0.004):
            continue
        if i in edge:
            ys, xs = np.where(lab == i)
            # 碰邊的塊：小的、或幾乎貼在邊上的，當成隔壁字的殘片
            inside = ((ys > h * .08) & (ys < h * .92) & (xs > w * .08) & (xs < w * .92)).mean()
            if s < total * 0.12 or inside < 0.35:
                edge_drop += s
                continue
        keep[i] = True
    m = keep[lab]
    if m.sum() < total * 0.35:
        return None
    ys, xs = np.where(m)
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    mh, mw = m.shape
    kept_edge = sum(sizes[i - 1] for i in edge if keep[i]) / total
    comps = int(keep.sum())
    aspect = max(mh, mw) / max(1, min(mh, mw))
    score = (min(mh, mw) / 40.0) * 0.15 - kept_edge * 2 - edge_drop / total - max(0, comps - 12) * 0.05 - max(0, aspect - 2.2)
    return m, score


TRACE_PX = 180  # 轉向量前把長邊縮到這個大小：字帖格子用不到更細，檔案小很多，毛邊也順


def to_path(m):
    h, w = m.shape
    k = TRACE_PX / max(h, w)
    if k < 1:
        im = Image.fromarray((m * 255).astype(np.uint8)).resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        im = im.filter(ImageFilter.GaussianBlur(0.8))
        m = np.asarray(im) > 127
        h, w = m.shape
    m = ndimage.binary_closing(m, iterations=1)
    # 摩崖（石門頌）風化的碎點：縮小後再去一次小塊，練字時不會被雜點干擾
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.concatenate([[False], sizes >= max(10, sizes.sum() * 0.008)])
        m = keep[lab]
    sc = 1000.0 / max(h, w)
    bm = potrace.Bitmap(~m)  # potracer 把 False 當成要描的「墨」
    pl = bm.trace(turdsize=8, alphamax=1.1, opticurve=True, opttolerance=0.8)
    # 相對座標（m／c／l 小寫），數字短、檔案小約三成
    cur = [0, 0]

    def rel(p, move=False):
        x, y = round(p.x * sc), round(p.y * sc)
        dx, dy = x - cur[0], y - cur[1]
        return x, y, dx, dy

    def num(v):
        return str(v)

    d = []
    for c in pl:
        x, y, dx, dy = rel(c.start_point)
        d.append(f'm{dx},{dy}'); cur[:] = [x, y]; sx, sy = x, y
        for s in c.segments:
            if s.is_corner:
                x1, y1, a, b = rel(s.c); cur[:] = [x1, y1]
                x2, y2, e, f2 = rel(s.end_point); cur[:] = [x2, y2]
                d.append(f'l{a},{b} {e},{f2}')
            else:
                bx, by = cur
                p1 = (round(s.c1.x * sc) - bx, round(s.c1.y * sc) - by)
                p2 = (round(s.c2.x * sc) - bx, round(s.c2.y * sc) - by)
                ex, ey = round(s.end_point.x * sc), round(s.end_point.y * sc)
                d.append(f'c{p1[0]},{p1[1]} {p2[0]},{p2[1]} {ex - bx},{ey - by}'); cur[:] = [ex, ey]
        d.append('z'); cur[:] = [sx, sy]
    out = ''.join(d)
    out = re.sub(r',-', '-', out)          # SVG 允許省掉負號前的逗號
    out = re.sub(r' -', '-', out)
    return round(w * sc), round(h * sc), out


def build(sid, repo, overrides, review):
    """輸出整塊碑的字序（全碑臨摹用）＋每個字最好的一張（同字比較、自訂句子用）。

    seq：[[字, 寬, 高, path], ...]，照碑文順序；切壞的字（overrides 標 "x"、或清不出來）
         留 [字, 0, 0, ""]，頁面上顯示成空格加原字，讓臨摹的順序不跳號。
    best：{字: seq 的位置}
    overrides.json：{"<碑代號>": {"字": 第幾次出現（從 0 起，指定當 best）或 "x"（這個字都不用）,
                                 "#<seq 位置>": "x"（只停用這一張）}}
    """
    repo = pathlib.Path(repo)
    gl = json.load(open(repo / 'glyphs' / 'glyphs.json', encoding='utf-8'))['glyphs']
    gl.sort(key=lambda x: x.get('order', 0))
    ov = overrides.get(sid, {})
    seq, occ, cand = [], {}, {}
    for i, x in enumerate(gl):
        ch = x['char']
        k = occ.get(ch, 0); occ[ch] = k + 1
        r = None if (ch == GAP or ov.get(ch) == 'x' or ov.get(f'#{i}') == 'x') else clean(repo / x['file'])
        if not r:
            seq.append([ch, 0, 0, '']); continue
        seq.append([ch] + list(to_path(r[0])))
        cand.setdefault(ch, []).append((k, r[1], i))
    best = {}
    for ch, cs in cand.items():
        want = ov.get(ch)
        pick = next((c for c in cs if c[0] == want), None) if isinstance(want, int) else None
        best[ch] = (pick or max(cs, key=lambda c: c[1]))[2]
    meta = dict({'credit': CREDIT}, **STELES[sid], id=sid, count=len(best), total=len(seq))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f'{sid}.json').write_text(json.dumps(dict(meta, seq=seq, best=best), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    if review is not None:
        review[sid] = dict(meta, seq=seq, best=best,
                           score={str(c[2]): round(c[1], 2) for cs in cand.values() for c in cs},
                           page=[src_page(sid, x['page']) for x in gl])
    print(f'{sid}: 全碑 {len(seq)} 字、不重複 {len(best)} 字 → {OUT / (sid + ".json")}')


def src_page(sid, page):
    """檢查頁「看原圖」的連結：原本就是網址就照用；PDF 拆出來的 002.jpg 就連到 Commons 那一頁。"""
    page = str(page)
    if page.startswith('http'):
        return page
    m = re.match(r'(\d+)\.(jpg|png)$', page)
    url = STELES[sid]['src_url']
    return f'{url}?page={int(m.group(1))}' if m and url.endswith('.pdf') else url


def main():
    args = sys.argv[1:]
    review_out = None
    if '--review' in args:
        i = args.index('--review'); review_out = args[i + 1]; del args[i:i + 2]
    ovf = HERE / 'overrides.json'
    overrides = json.loads(ovf.read_text(encoding='utf-8')) if ovf.exists() else {}
    review = {} if review_out else None
    for a in args:
        sid, repo = a.split('=', 1)
        build(sid, repo, overrides, review)
    if review_out:
        pathlib.Path(review_out).write_text(json.dumps(review, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print('檢查資料 →', review_out)


if __name__ == '__main__':
    main()
