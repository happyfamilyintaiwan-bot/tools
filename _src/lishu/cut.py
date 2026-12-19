#!/usr/bin/env python3
"""自己切字的碑（張遷碑、史晨後碑、乙瑛碑、史晨前碑）：照 cells/<碑代號>.json 的框，從整頁圖切出每個字，
輸出成跟墨海切字 repo 一樣的格式（<輸出資料夾>/glyphs/glyphs.json＋PNG），再交給 glyphs.py。

用法：
  python3 _src/lishu/cut.py zhangqian <國會圖書館圖的上層資料夾> <輸出資料夾>
  python3 _src/lishu/cut.py liqi      <國會圖書館圖的上層資料夾> <輸出資料夾>
    張遷碑（pid 1148173）、禮器碑（pid 1151247）用國會圖書館《昭和新選碑法帖大観》剪裱本（公有領域），
    從 IIIF 下載每一頁存成 ndl-<pid>/001.jpg…：https://dl.ndl.go.jp/api/iiif/<pid>/R0000001/full/full/0/default.jpg
    框是程式找出每半頁的黑底拓片、張遷每塊 3 行 × 6 字、禮器 3 行 × 5 字切格，逐頁對過釋文（cells/work/ 有對齊用的程式）；
    禮器碑墨海釋文讀不出的字用《金薤琳琅》補，碑上與書不同時以碑為準。
  python3 _src/lishu/cut.py shichen   <墨海 shishinkohi 資料夾> <輸出資料夾>
  python3 _src/lishu/cut.py yiying    <乙瑛碑圖的資料夾> <輸出資料夾>
    乙瑛碑用 Commons《NPM-故帖000111 漢乙瑛碑 軸.pdf》第 6 頁（整碑），下載 3840px 寬的頁面圖存成 006.jpg
    （upload.wikimedia.org/wikipedia/commons/thumb/1/12/<檔名>/page6-3840px-<檔名>.jpg）
  python3 _src/lishu/cut.py shichenq  <史晨前碑圖的資料夾> <輸出資料夾>
    史晨前碑用 Commons《NPM-故帖000123 漢史晨前碑 軸.pdf》第 1 頁（整碑），下載 3840px 寬的頁面圖存成 001.jpg
    （upload.wikimedia.org/wikipedia/commons/thumb/0/09/<檔名>/page1-3840px-<檔名>.jpg）

cells/<碑代號>.json：
  images：整頁圖的資料夾（相對於第二個參數）
  enhance：白字拓本、底有麻點時，先整頁扣掉局部背景再切（sigma 平滑、thr 門檻、minpx 去小塊）；null＝直接切
  glyphs：照碑文順序，每個字 {char, page（圖檔名）, box（[左,上,右,下]，原圖座標）}
框是怎麼來的：史晨後碑在整碑圖上排 14 行 × 36 字的格子、
再用 SIFT 對到放大圖；乙瑛碑在整碑圖上排 18 行 × 40 字的格子（遇到抬頭另起一行，
第 7、8 行下方是官員署名，「制」字這份拓本看不到所以略過）；史晨前碑在整碑圖上排 17 行 × 36 字、字距 144px 的格子（「尚書」「朝廷」抬頭另起一行，第 14 行「尚書」下空三格）。每一行都對過墨海的釋文（kundoku.json），人工看過逐字配對。
"""
import json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent


def enhance(im, sigma, thr, minpx):
    a = np.asarray(im.convert('L')).astype(float)
    s = ndimage.gaussian_filter(a, sigma)
    q = 4
    bg = ndimage.median_filter(a[::q, ::q], size=31)
    bg = ndimage.zoom(bg, q, order=1)[:a.shape[0], :a.shape[1]]
    m = (s - bg) > thr
    m = ndimage.binary_opening(m, structure=np.ones((3, 3)))
    lab, n = ndimage.label(m)
    sz = ndimage.sum(m, lab, range(1, n + 1))
    m = np.concatenate([[False], sz >= minpx])[lab]
    m = ndimage.binary_closing(m, structure=np.ones((3, 3)))
    return Image.fromarray((m * 255).astype(np.uint8))


def dethick(im, r, thr):
    """白字黑底拓本：把又粗又大的白塊（剝落、拓片外的白紙）塗黑，細筆畫留著（禮器碑筆畫細，剝落處會蓋過字）"""
    a = np.asarray(im.convert('L'))
    q = 4
    s = a[::q, ::q] > thr
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    thick = ndimage.binary_opening(s, structure=(xx * xx + yy * yy) <= r * r)
    thick = ndimage.binary_dilation(thick, iterations=2)
    big = np.kron(thick, np.ones((q, q), bool))[:a.shape[0], :a.shape[1]]
    out = a.copy(); out[big] = 0
    return Image.fromarray(out)


def main():
    sid, repo, out = sys.argv[1], pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
    cfg = json.loads((HERE / 'cells' / f'{sid}.json').read_text(encoding='utf-8'))
    (out / 'glyphs').mkdir(parents=True, exist_ok=True)
    pages, gl = {}, []
    for i, g in enumerate(cfg['glyphs']):
        if g['page'] not in pages:
            im = Image.open(repo / cfg['images'] / g['page']).convert('L')
            if cfg.get('dethick'):
                im = dethick(im, **cfg['dethick'])
            pages[g['page']] = enhance(im, **cfg['enhance']) if cfg.get('enhance') else im
        fn = f'glyphs/{i:04d}.png'
        pages[g['page']].crop(tuple(g['box'])).save(out / fn)
        gl.append({'char': g['char'], 'order': i, 'file': fn, 'page': g['page']})
    (out / 'glyphs' / 'glyphs.json').write_text(json.dumps({'glyphs': gl}, ensure_ascii=False), encoding='utf-8')
    print(f'{sid}: {len(gl)} 字 → {out}')


if __name__ == '__main__':
    main()
