#!/usr/bin/env python3
"""產生 /knitting-chart-maker/（織圖換色編輯器，中英日三語）。
文字：content.py；辨識：chart.js；介面：main.js；畫作品、顏色名稱、頁面外框共用 ../yarn-palette/。
改完：python3 _src/knit-chart/make_page.py && python3 build.py"""
import html, importlib.util, pathlib, sys
sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).parent
Y = HERE.parent / 'yarn-palette'


def load(name, path):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


sys.path.insert(0, str(Y))
M = load('yarn_make', Y / 'make_page.py')   # 會用到 yarn-palette 的 content
YT, B, E, V = M.T, M.B, html.escape, M.V
T = load('chart_content', HERE / 'content.py').T
SLUG, TID = 'knitting-chart-maker', 'knit_chart'
KEEP = ['og_site', 'crumbs', 'hub', 'games', 'share_h', 'share_b', 'ad', 'foot_l', 'foot', 'legal']   # 和毛線配色共用的站內文字
read = lambda p: p.read_text(encoding='utf-8')
draw = read(Y / 'main.js').split('/* ===== 資料 ===== */')[1].split('/* ===== 狀態 ===== */')[0]


def step(key, minus, plus, S):
    return (f'<div class="kc-row"><b>{S[key]}</b><button type="button" class="chip" id="{key}-" aria-label="{E(S[key] + " " + S["less"])}">−</button>'
            f'<input type="number" id="{key}" min="3" max="160" inputmode="numeric" aria-label="{E(S[key])}"><button type="button" class="chip" id="{key}+" aria-label="{E(S[key] + " " + S["more"])}">＋</button></div>')


def make(lang):
    X, S, yj = {**{k: YT[lang][k] for k in KEEP}, **T[lang]}, T[lang]['s'], YT[lang]['js']
    p = B.LANGS[lang]['path']
    url = B.SITE + p + SLUG + '/'
    tx = {lang: {**{k: yj[k] for k in ('colors', 'schemes', 'lighter', 'deeper')}, 'works': {k: {'n': w['n'], 'p': w['p']} for k, w in yj['works'].items()}, 'ui': T[lang]['js']}}
    btn = lambda i, k, c='chip': f'<button type="button" class="{c}" id="{i}">{S[k]}</button>'
    tool = f'''  <div class="tool kc" id="tool">
    <div class="ctrl" id="ctrl">
      <section>
        <h2 class="step-h"><span class="no">01</span>{S["h1"]}</h2>
        <label class="btn primary photo">{S["pick"]}<input type="file" id="file" accept="image/*"></label>
        <div class="kc-row">{btn("blank", "blank")}<button type="button" class="chip" id="resume" hidden>{S["resume"]}</button></div>
        <p class="sub fine">{S["priv"]}</p>
        <p class="sub" style="margin-top:14px">{S["tpl"]}</p>
        <div class="chips" id="tpl" role="group" aria-label="{E(S["tpl"])}"></div>
        <div id="s1" hidden>
          <h3 class="kc-h">{S["frame"]}</h3><p class="sub" id="fr-n" aria-live="polite"></p>
          <div class="kc-frame" id="frame-w"><canvas id="frame"></canvas><canvas id="zoom" width="240" height="240" hidden></canvas></div>
          {step("nx", "", "", S)}
          {step("ny", "", "", S)}
          <p class="sub">{S["frame_p"]}</p>
          <h3 class="kc-h">{S["sym"]}</h3><p class="sub" id="gr-n" aria-live="polite"></p><p class="sub">{S["sym_p"]}</p>
          <ul id="gr"></ul>
        </div>
      </section>
      <section>
        <h2 class="step-h"><span class="no">02</span>{S["h2"]}</h2>
        <p class="sub" id="read-n"></p>
        <div class="kc-row"><span class="chips" id="tools" role="group" aria-label="{E(S["tools"])}"></span><span class="chips" id="pens" role="group" aria-label="{E(S["pens"])}"></span></div>
        <div class="kc-row">{btn("undo", "undo")}{btn("redo", "redo")}{btn("flip", "flip")}{btn("under", "under")}</div>
        <div class="kc-read"><canvas id="read" role="img" aria-label="{E(S["chart"])}"></canvas></div>
        <p class="note" id="rows" role="status"></p>
        <div class="kc-row"><b>{S["zoom"]}</b><span class="chips" id="zooms" role="group" aria-label="{E(S["zoom"])}"></span></div>
        <div class="kc-row"><b>{S["size"]}</b>{btn("w-", "wm")}{btn("w+", "wp")}{btn("h-", "hm")}{btn("h+", "hp")}</div>
        <div class="kc-row">{btn("more", "add")}{btn("fewer", "fewer")}{btn("swap", "swap")}{btn("clear", "clear")}</div>
      </section>
    </div>

    <div class="view">
      <h2 class="step-h"><span class="no">03</span>{S["h3"]}</h2>
      <div class="stagebox"><canvas id="stage" width="920" height="920" role="img" aria-label="{E(S["stage"])}"></canvas></div>
      <p class="sub fine" id="part"></p>
      <div class="chips" id="works" role="group" aria-label="{E(S["works"])}"></div>
      <div class="kc-row"><b>{S["big"]}</b><span class="chips" id="size" role="group" aria-label="{E(S["big"])}"></span><button type="button" class="chip" id="grey" aria-pressed="false">{S["grey"]}</button></div>
      <p class="note warn" id="check" role="status" hidden></p>
      <div class="from-photo"><b>{S["fp_h"]}</b><p class="sub">{S["fp_p"]}</p>
        <label class="btn primary photo">{S["photo"]}<input type="file" id="photo" accept="image/*"></label>
        <div id="photo-r" hidden><p class="sub">{S["photo_p"]}</p><div class="pcs" id="photo-c" role="group" aria-label="{S["photo_l"]}"></div></div>
        <a class="own-chart" id="to-photo" href="{p}color-palette-from-photo/#for=chart" data-cta="color_photo" data-cta-type="tool" data-option="color_palette" {V}>{S["fp_a"]}</a>
        <p class="sub fine">{S["photo_n"]}</p></div>
      <ul class="sw" id="pal"></ul>
      <p class="sub" style="margin-top:14px">{S["dir"]}</p>
      <div class="chips" id="schemes" role="group" aria-label="{E(S["dir"])}"></div>
      <button type="button" class="btn" id="shuffle" style="width:100%;margin-top:10px">{S["shuffle"]}</button>
      <div class="actions"><button type="button" class="btn primary" id="img">{S["save"]}</button><button type="button" class="btn" id="dlc">{S["dlc"]}</button></div>
      <p style="margin:12px 0 0"><a class="kc-link" id="to-pal" href="{p}yarn-color-palette/" data-cta="related" data-cta-type="tool" data-option="yarn_palette" {V}>{S["pal"]}</a></p>
{M.shop(lang)}    </div>

    <div class="pr">
      <h2 class="step-h"><span class="no">04</span>{S["h4"]}</h2>
      <p class="sub">{S["ai_p"]}</p>
      <textarea id="prompt" readonly aria-label="{E(S["prompt"])}"></textarea>
      <button type="button" class="btn primary" id="copy">{S["copy"]}</button>
    </div>
  </div>
  <button type="button" class="float" id="float-b" aria-label="{E(S["float"])}" hidden><canvas id="float" width="220" height="220"></canvas></button>

'''
    yp = {'url': url, 'short': url.replace('https://', '').rstrip('/'), 'name': X['name']}
    script = f'var PL = {M.js(lang)}, YP = {M.js(yp)},\nTX = {M.js(tx)};\n' + M.shop_js(lang) + draw + read(HERE / 'chart.js') + read(HERE / 'main.js')
    M.shell(lang, X, SLUG, TID, 'tools|工具|織圖換色編輯器|黑白織圖變彩色並套到作品上', tool, script, read(HERE / 'style.css'))


for l in T:
    make(l)
