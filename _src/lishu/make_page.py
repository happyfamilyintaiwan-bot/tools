#!/usr/bin/env python3
"""產生 /lishu-calligraphy-worksheet/index.html（只有中文的工具頁）。

改文字就改這個檔，再跑：
  python3 _src/lishu/make_page.py && python3 build.py
（build.py 會換上共用頁首、分頁圖示、OG 標籤與 spec-version）
FAQ 與 HowTo 的文字只寫一次，頁面與 JSON-LD 都從這裡產生，兩邊逐字一致。
"""
import html, json, pathlib
from urllib.parse import quote

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
OUT = ROOT / 'lishu-calligraphy-worksheet' / 'index.html'
LISHU = ROOT / 'assets' / 'tools' / 'lishu'
URL = 'https://tools.knittinghiyori.com/lishu-calligraphy-worksheet/'
CATALOG = 'https://knittinghiyori.com/catalog-handwriting-practice-worksheet-pdf-download/'
CATALOG_EN = 'https://knittinghiyori.com/catalog-handwriting-practice-worksheet-pdf-download-en/'
BUNDLE = 'https://knittinghiyori.com/handwriting-worksheet-bundle/'
E = html.escape

TITLE = '隸書字帖產生器｜曹全碑、禮器碑、張遷碑等漢碑原拓臨摹字帖免費列印｜編織日和'
DESC = ('用曹全碑、禮器碑、乙瑛碑、張遷碑、石門頌、史晨前後碑的原拓集字做隸書字帖：整塊碑照順序臨摹、同一個字比較不同碑的寫法，或輸入自己的句子。'
        '米字格、田字格、九宮格、回宮格可選，描紅格數自己調，A4 免費列印或存成 PDF。')

STEPS = [
    ('選一種練法', '「全碑臨摹」照碑文順序一個字一個字練；「同字比較」把同一個字在七塊漢碑和教育部隸書的寫法排在一起；「自訂句子」輸入自己想寫的字。'),
    ('調格子與版面', '選米字格、田字格、九宮格或回宮格，格子大小選大、中、小，再決定每列描紅幾格。整篇排法可以改成直式，由右往左寫。'),
    ('看預覽、印出來', '右邊的預覽就是印出來的樣子。按「列印／存成 PDF」，在列印視窗選印表機，或選「另存為 PDF」存到手機、電腦。'),
    ('先描紅、再對臨、最後背臨', '先沿著淡色的字描，熟悉筆畫走向；再看著黑色範字在空格裡寫；最後蓋住範字，憑記憶寫一次，和原拓比一比差在哪。'),
]

def _count_text():
    out = []
    for sid, name in [('caoquan', '曹全碑'), ('liqi', '禮器碑'), ('yiying', '乙瑛碑'), ('zhangqian', '張遷碑'), ('shimen', '石門頌'), ('shichenq', '史晨前碑'), ('shichen', '史晨後碑')]:
        d = json.loads((LISHU / f'{sid}.json').read_text(encoding='utf-8'))
        out.append(f"{name} {d['total']} 字（{d['count']} 字）")
    return '、'.join(out)


COUNT_TEXT = _count_text()

FAQ = [
    ('source', '字帖上的字是從哪裡來的？可以免費印嗎？',
     '曹全碑、石門頌的字取自國立國會圖書館公開的舊拓複製本（1926 年、1942 年出版，保護期已滿），由「墨海」逐字切出並以 CC0 公開。'
     '張遷碑、禮器碑取自國立國會圖書館公開的《昭和新選碑法帖大観》剪裱本（1935–39 年出版，公有領域），乙瑛碑、史晨前碑、史晨後碑取自國立故宮博物院開放資料（CC BY 4.0），這五塊由編織日和照釋文逐字切出、去掉底紋。'
     '所有字形再清掉雜點、轉成向量。碑上沒有的字用教育部隸書補，教育部隸書以 CC BY-ND 3.0 臺灣授權公開。字帖可以免費列印給自己、學生或家人練習。'),
    ('moe', '為什麼有些格子右下角有一個「教」字？',
     '那個字在這塊碑上找不到，改用教育部隸書補上，讓整句還是寫得完。教育部隸書是現代整理的標準隸書，和漢碑原拓的味道不同；想練純正的碑帖寫法，可以挑沒有「教」字標記的句子，或用「全碑臨摹」照原碑練。'),
    ('count', '全碑臨摹每塊碑有幾個字？',
     '全碑臨摹照碑文順序收錄整塊碑；括號裡是字形清楚、可以單獨拿來用的不重複字數：' + COUNT_TEXT + '。'
     '原碑風化、拓本殘損看不清的字，全碑臨摹裡會用同碑同字的另一張或教育部隸書補上，用教育部隸書時格角標「教」。乙瑛碑、史晨前碑拓本的下半段剝落較多，史晨後碑的拓本底紋較重，禮器碑筆畫細、部分字剝落，建議先從曹全碑或張遷碑練起。'),
    ('grid', '米字格、田字格、九宮格、回宮格差在哪？',
     '田字格有十字中線，適合抓左右、上下的比例；米字格再加兩條對角線，方便看撇捺的角度；九宮格把格子分成九等分，適合抓部件的位置；回宮格中間有一個小方框，幫你把字的重心收在中間。剛開始練隸書建議用米字格或田字格。'),
    ('brush', '用毛筆還是硬筆練？格子要選多大？',
     '用毛筆練建議選「大」（一列 6 格，每格約 3 公分）；用秀麗筆、軟頭筆或鋼筆練，選「中」或「小」。隸書的波磔（蠶頭燕尾）要有足夠的空間才寫得出來，格子寧可大一點。'),
    ('simplified', '可以輸入簡體字或日文漢字嗎？',
     '請輸入繁體字。碑上的字是依繁體（正體）字形標記的，輸入簡體字或日文新字體時常常找不到，會改用教育部隸書或系統字型補。'),
    ('pdf', '怎麼存成 PDF？手機可以嗎？',
     '按「列印／存成 PDF」後，電腦在列印視窗的「目的地」選「另存為 PDF」；iPhone 在分享選單選「列印」，再用兩指放大預覽就能存成 PDF；Android 在列印畫面選「儲存為 PDF」。列印時請選「實際大小」或縮放 100%，格子才不會變形。'),
    ('more', '之後還會加哪些碑？',
     '目前收錄七塊漢碑。之後找到清楚、可以公開使用的拓本，逐字檢查過後會再加進來。'),
    ('kaishu', '有楷書或硬筆字的字帖嗎？',
     '有。編織日和每週出一份繁體硬筆字帖，可以到字帖目錄免費下載；想一次練完整套，可以看字帖全集。'),
]

CAOQUAN_PRESETS = ['家和萬事興', '君子之德風', '和而不同', '以德服人', '仁者樂山', '高山流水', '明月清風', '山高水長', '美意延年', '年年有餘', '百年好合']
SHIMEN_PRESETS = ['億載世誦', '有勳有榮', '安危所歸']
ZHANGQIAN_PRESETS = ['君子之德風', '千里之行', '溫故知新', '雖遠猶近']
LIQI_PRESETS = ['百王不改', '永享牟壽', '天與厥福', '上合紫臺']
YIYING_PRESETS = ['幽讚神明', '巍巍大聖', '天地神明', '奉弘先聖之禮']
SHICHEN_PRESETS = ['雅歌吹笙', '春秋復禮', '稱壽相樂', '肅雍上下']
SHICHENQ_PRESETS = ['汁光之精', '本國舊居', '綴紀撰書', '情所思惟']
COMPARE_PRESETS = ['德和樂', '君子', '安寧', '仁義禮', '萬年']


def glyph_svg(sid, ch, size=56, cls=''):
    d = json.loads((LISHU / f'{sid}.json').read_text(encoding='utf-8'))
    g = d['seq'][d['best'][ch]]
    w, h, p = g[1], g[2], g[3]
    return (f'<svg viewBox="-110 -110 1220 1220" width="{size}" height="{size}" aria-hidden="true"{cls}>'
            f'<path d="M-110,390h1220M390,-110v1220M-110,-110L1110,1110M1110,-110L-110,1110" stroke="#c8341e" stroke-opacity=".28" stroke-width="6" stroke-dasharray="20 16" fill="none" transform="translate(110,110)"/>'
            f'<g transform="translate({(1000 - w) / 2:.0f},{(1000 - h) / 2:.0f})"><path d="{p}" fill="#16120f" fill-rule="evenodd"/></g></svg>')


def hero_deco():
    cells = [('caoquan', '君', '#16120f', 1), ('caoquan', '君', '#c8341e', .42), ('shimen', '君', '#16120f', 1),
             ('caoquan', '和', '#16120f', 1), ('caoquan', '和', '#c8341e', .3), ('shimen', '和', '#16120f', 1)]
    o = ['<svg viewBox="0 0 330 220" role="img" aria-label="曹全碑與石門頌的「君」「和」在米字格裡的描紅示意">',
         '<rect x="1" y="1" width="328" height="218" fill="#fff" stroke="#c8341e" stroke-width="1.5"/>']
    for i, (sid, ch, fill, op) in enumerate(cells):
        x, y = (i % 3) * 110, (i // 3) * 110
        d = json.loads((LISHU / f'{sid}.json').read_text(encoding='utf-8'))
        g = d['seq'][d['best'][ch]]
        k = 86 / 1000
        o.append(f'<path d="M{x},{y}l110,110M{x + 110},{y}l-110,110M{x + 55},{y}v110M{x},{y + 55}h110" stroke="#c8341e" stroke-opacity=".3" stroke-dasharray="3 3" fill="none"/>')
        o.append(f'<rect x="{x}" y="{y}" width="110" height="110" fill="none" stroke="#c8341e" stroke-opacity=".6"/>')
        o.append(f'<g transform="translate({x + 12 + (1000 - g[1]) * k / 2:.1f},{y + 12 + (1000 - g[2]) * k / 2:.1f}) scale({k})"><path d="{g[3]}" fill="{fill}" fill-opacity="{op}" fill-rule="evenodd"/></g>')
    o.append('<text x="55" y="214" font-size="9" text-anchor="middle" fill="#6f6764" font-family="sans-serif">曹全碑</text>')
    o.append('<text x="275" y="214" font-size="9" text-anchor="middle" fill="#6f6764" font-family="sans-serif">石門頌</text>')
    o.append('</svg>')
    return ''.join(o)


def jsonld():
    graph = [
        {'@type': 'WebApplication', '@id': URL + '#app', 'name': '隸書字帖產生器', 'url': URL,
         'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant-TW',
         'description': DESC, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'},
         'publisher': {'@type': 'Organization', 'name': '編織日和', 'url': 'https://knittinghiyori.com/'}},
        {'@type': 'HowTo', 'name': '怎麼用隸書字帖產生器做臨摹字帖', 'inLanguage': 'zh-Hant-TW',
         'step': [{'@type': 'HowToStep', 'position': i, 'name': n, 'text': t} for i, (n, t) in enumerate(STEPS, 1)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for _, q, a in FAQ]},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': '小工具', 'item': 'https://tools.knittinghiyori.com/'},
            {'@type': 'ListItem', 'position': 2, 'name': '學習與語言', 'item': 'https://tools.knittinghiyori.com/#index'},
            {'@type': 'ListItem', 'position': 3, 'name': '隸書字帖產生器', 'item': URL}]},
    ]
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False)


STELE_SHORT = {'liqi': '禮器', 'caoquan': '曹全', 'shimen': '石門', 'zhangqian': '張遷', 'shichen': '史晨後', 'yiying': '乙瑛', 'shichenq': '史晨前'}


def chips(items, stele=None):
    if stele:
        return ''.join(f'<button type="button" class="chip" data-text="{E(t)}" data-stele="{stele}" aria-pressed="false">{E(t)}<small>{STELE_SHORT[stele]}</small></button>' for t in items)
    return ''.join(f'<button type="button" class="chip" data-text="{E(t)}">{E(t)}</button>' for t in items)


def faq_html():
    return '\n'.join(f'    <details data-q="{k}"><summary>{E(q)}</summary><p>{faq_answer_html(k, a)}</p></details>' for k, q, a in FAQ)


def faq_answer_html(k, a):
    a = E(a)
    if k == 'kaishu':
        a = a.replace('到字帖目錄免費下載', f'到<a href="{CATALOG}" data-cta="catalog_tool" data-cta-type="article" data-option="faq" data-google-vignette="false">字帖目錄</a>免費下載')
        a = a.replace('可以看字帖全集', f'可以看<a href="{BUNDLE}" data-cta="bundle_tool" data-cta-type="article" data-google-vignette="false">字帖全集</a>')
    return a


SERIF_TEXT = '0123456789・隸書字帖產生器曹全碑石門頌張遷史晨前後乙瑛原拓臨摹'


def page():
    steps = '\n'.join(f'      <li><span class="n">{i:02d}</span><h3>{E(n)}</h3><p>{E(t)}</p></li>' for i, (n, t) in enumerate(STEPS, 1))
    cq = ''.join(glyph_svg('caoquan', c) for c in '君子之風')
    sm = ''.join(glyph_svg('shimen', c) for c in '安危所歸')
    zq = ''.join(glyph_svg('zhangqian', c) for c in '君子之風')
    sc = ''.join(glyph_svg('shichen', c) for c in '春秋復禮')
    yy = ''.join(glyph_svg('yiying', c) for c in '天地神明')
    sq = ''.join(glyph_svg('shichenq', c) for c in '建寧二年')
    lq = ''.join(glyph_svg('liqi', c) for c in '永享牟壽')
    return f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NTc5OTI2.js?t=579926";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(TITLE)}</title>
<meta name="description" content="{E(DESC)}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="編織日和小工具">
<meta property="og:title" content="隸書字帖產生器｜曹全碑、乙瑛碑、張遷碑等漢碑原拓臨摹字帖">
<meta property="og:description" content="整塊碑照順序臨摹、同字比較、自己輸入句子，免費列印或存成 PDF。">
<meta property="og:url" content="{URL}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&amp;display=swap&amp;text={quote(SERIF_TEXT, safe='')}">
<link rel="stylesheet" href="/assets/tools/lishu.css?v=1">
<style id="lw-pagesize">@page{{size:210mm 297mm;margin:0}}</style>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script>(function(c,l,a,r,i,t,y){{if(!/(^|\\.)knittinghiyori\\.com$/.test(location.hostname))return;c[a]=c[a]||function(){{(c[a].q=c[a].q||[]).push(arguments)}};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)}})(window,document,"clarity","script","zwkk7wkdvq");</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());
gtag("set",{{content_group:"tool",tool_id:"lishu_worksheet",page_lang:"zh-Hant",page_title:"tools|工具|隸書字帖產生器|漢碑臨摹字帖"}});
(function(){{var dbg=/[?]hy_debug=1/.test(location.search);if(dbg){{gtag("config","G-ZQZHTYTRMQ",{{debug_mode:true}})}}else{{gtag("config","G-ZQZHTYTRMQ")}}}})();</script>
<script type="application/ld+json">{jsonld()}</script>
</head>
<body>

<main>
<div class="wrap">
  <!--k-head:start（build.py 產生，請勿手改）-->
<!--k-head:end-->

  <div class="hero">
    <div>
      <p class="mono">Tool · Clerical Script Worksheet</p>
      <h1>隸書字帖產生器：<em>曹全碑</em>、<em>張遷碑</em>等漢碑原拓臨摹</h1>
      <p class="lede">字都是從<strong>漢碑舊拓</strong>一個字一個字切出來的。整塊碑照順序臨摹、同一個字比較不同碑的寫法，或輸入自己想寫的句子，選好格子就能<strong>免費列印</strong>或存成 PDF。</p>
    </div>
    <div class="hero-deco">{hero_deco()}</div>
  </div>

  <div class="tool" id="tool">
    <div class="ctrl">
      <section>
        <h2 class="step-h"><span class="no">01</span>怎麼練</h2>
        <div class="seg" id="lw-mode" role="group" aria-label="練法">
          <button type="button" data-mode="stele" aria-pressed="true"><b>全碑臨摹</b><small>照碑文順序</small></button>
          <button type="button" data-mode="compare" aria-pressed="false"><b>同字比較</b><small>一字多碑</small></button>
          <button type="button" data-mode="custom" aria-pressed="false"><b>自訂句子</b><small>寫自己的字</small></button>
        </div>

        <div id="lw-p-stele">
          <label class="lb" for="lw-stele">碑帖</label>
          <select id="lw-stele">
            <option value="caoquan">曹全碑（秀麗工整，入門首選）</option>
            <option value="zhangqian">張遷碑（方整樸拙，筆力厚重）</option>
            <option value="liqi">禮器碑（瘦勁挺拔，波磔分明）</option>
            <option value="yiying">乙瑛碑（端莊嚴整，廟堂典範）</option>
            <option value="shimen">石門頌（摩崖，奔放開張）</option>
            <option value="shichenq">史晨前碑（工整典雅，下半較殘）</option>
            <option value="shichen">史晨後碑（端莊平和，拓本較殘）</option>
          </select>
          <div class="row2">
            <div><label class="lb" for="lw-start">從第幾字開始</label><input type="number" id="lw-start" min="1" value="1" inputmode="numeric"></div>
            <div><label class="lb" for="lw-pagesel">印幾張</label>
              <select id="lw-pagesel"><option value="1">1 張</option><option value="2">2 張</option><option value="5">5 張</option><option value="0">印到碑文結尾</option></select></div>
          </div>
          <div class="range-nav">
            <button type="button" class="btn sm" id="lw-prev" aria-label="上一段">← 上一段</button>
            <output id="lw-range" aria-live="polite"></output>
            <button type="button" class="btn sm" id="lw-next" aria-label="下一段">下一段 →</button>
          </div>
          <p class="note">每天練一張，按「下一段」接著練，整塊碑就這樣臨完。</p>
        </div>

        <div id="lw-p-compare" hidden>
          <label class="lb" for="lw-compare">要比較的字（最多 40 字）</label>
          <input type="text" id="lw-compare" value="德和樂" autocomplete="off" maxlength="80">
          <div class="chips" id="lw-cmp-presets">{chips(COMPARE_PRESETS)}</div>
          <span class="lb">要比較的字體</span>
          <label class="check"><input type="checkbox" id="lw-cs-caoquan" checked><span>曹全碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-zhangqian" checked><span>張遷碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-liqi"><span>禮器碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-yiying"><span>乙瑛碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-shimen" checked><span>石門頌</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-shichenq"><span>史晨前碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-shichen"><span>史晨後碑</span></label>
          <label class="check"><input type="checkbox" id="lw-cs-moe" checked><span>教育部隸書<small>現代標準隸書，對照用</small></span></label>
          <p class="note">每個字、每種字體各一列。碑上沒有的字，範字格會寫「碑上沒有」。</p>
        </div>

        <div id="lw-p-custom" hidden>
          <label class="lb" for="lw-custom">想寫的字（繁體，最多 300 字）</label>
          <textarea id="lw-custom" maxlength="600">家和萬事興</textarea>
          <label class="lb" for="lw-cstele">用哪塊碑的字</label>
          <select id="lw-cstele"><option value="caoquan">曹全碑</option><option value="zhangqian">張遷碑</option><option value="liqi">禮器碑</option><option value="yiying">乙瑛碑</option><option value="shimen">石門頌</option><option value="shichenq">史晨前碑</option><option value="shichen">史晨後碑</option></select>
          <label class="check"><input type="checkbox" id="lw-fill"><span>缺字先用其他碑補<small>不勾就直接用教育部隸書補</small></span></label>
          <span class="lb">整句都是原拓的句子</span>
          <div class="chips" id="lw-presets">{chips(CAOQUAN_PRESETS, 'caoquan')}{chips(ZHANGQIAN_PRESETS, 'zhangqian')}{chips(LIQI_PRESETS, 'liqi')}{chips(YIYING_PRESETS, 'yiying')}{chips(SHIMEN_PRESETS, 'shimen')}{chips(SHICHENQ_PRESETS, 'shichenq')}{chips(SHICHEN_PRESETS, 'shichen')}</div>
          <div class="cover" id="lw-cover" hidden></div>
        </div>
      </section>

      <section>
        <h2 class="step-h"><span class="no">02</span>格子</h2>
        <div class="seg five" id="lw-grid" role="group" aria-label="格線">
          <button type="button" data-grid="mi" aria-pressed="true"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="none" stroke="currentColor"/><path d="M1 1L25 25M25 1L1 25M13 1V25M1 13H25" stroke="currentColor" stroke-dasharray="2 2" opacity=".6"/></svg>米字格</button>
          <button type="button" data-grid="tian" aria-pressed="false"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="none" stroke="currentColor"/><path d="M13 1V25M1 13H25" stroke="currentColor" stroke-dasharray="2 2" opacity=".6"/></svg>田字格</button>
          <button type="button" data-grid="jiu" aria-pressed="false"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="none" stroke="currentColor"/><path d="M9 1V25M17 1V25M1 9H25M1 17H25" stroke="currentColor" stroke-dasharray="2 2" opacity=".6"/></svg>九宮格</button>
          <button type="button" data-grid="hui" aria-pressed="false"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="none" stroke="currentColor"/><rect x="7" y="7" width="12" height="12" fill="none" stroke="currentColor" stroke-dasharray="2 2" opacity=".6"/></svg>回宮格</button>
          <button type="button" data-grid="fang" aria-pressed="false"><svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" fill="none" stroke="currentColor"/></svg>方格</button>
        </div>
        <span class="lb">格子大小</span>
        <div class="seg" id="lw-size" role="group" aria-label="格子大小">
          <button type="button" data-size="l" aria-pressed="false"><b>大</b><small>一列 6 格・毛筆</small></button>
          <button type="button" data-size="m" aria-pressed="true"><b>中</b><small>一列 8 格</small></button>
          <button type="button" data-size="s" aria-pressed="false"><b>小</b><small>一列 10 格・硬筆</small></button>
        </div>
        <span class="lb">描紅顏色</span>
        <div class="seg two" id="lw-color" role="group" aria-label="描紅顏色">
          <button type="button" data-color="red" aria-pressed="true"><b>朱紅</b></button>
          <button type="button" data-color="gray" aria-pressed="false"><b>淡灰</b><small>黑白印表機</small></button>
        </div>
      </section>

      <section>
        <h2 class="step-h"><span class="no">03</span>排法與紙張</h2>
        <div class="seg two" id="lw-layout" role="group" aria-label="排法">
          <button type="button" data-layout="row" aria-pressed="true"><b>一字一列</b><small>範字＋描紅＋空格</small></button>
          <button type="button" data-layout="flow" aria-pressed="false"><b>整篇</b><small>一列字、一列空格</small></button>
        </div>
        <label class="lb" for="lw-trace" id="lw-trace-lb">每列描紅幾格</label>
        <select id="lw-trace"></select>
        <div id="lw-vertical-wrap" hidden><label class="check"><input type="checkbox" id="lw-vertical"><span>直式（由右往左）<small>像原碑一樣直著寫</small></span></label></div>
        <span class="lb">紙張</span>
        <div class="seg two" id="lw-paper" role="group" aria-label="紙張">
          <button type="button" data-paper="a4" aria-pressed="true"><b>A4</b></button>
          <button type="button" data-paper="letter" aria-pressed="false"><b>Letter</b><small>美規</small></button>
        </div>
      </section>
    </div>

    <div class="preview">
      <div class="stage" id="lw-stage" aria-label="字帖預覽"><p class="loading">載入字形中…</p></div>
      <div class="meta-line"><span id="lw-chars"></span><span id="lw-pages"></span></div>
      <div class="actions">
        <button type="button" class="btn primary" id="lw-print" disabled>列印／存成 PDF</button>
      </div>
      <div class="subacts"><button type="button" class="link-btn" id="lw-reset">清空重來</button></div>
      <p class="catalog-tip">也想練硬筆楷書？<a href="{CATALOG}" data-cta="catalog_tool" data-cta-type="article" data-google-vignette="false">到繁體字帖目錄挑一份 →</a></p>
    </div>
  </div>

  <section class="sec" id="how">
    <div class="sec-h"><h2>怎麼用隸書字帖產生器</h2><span class="mono">How to</span></div>
    <ol class="steps">
{steps}
    </ol>
  </section>

  <section class="sec" id="modes">
    <div class="sec-h"><h2>三種練法怎麼選</h2><span class="mono">Modes</span></div>
    <table class="tbl">
      <thead><tr><th>練法</th><th>適合誰</th><th>字從哪裡來</th></tr></thead>
      <tbody>
        <tr><td><b>全碑臨摹</b></td><td>想把一本碑帖從頭練到尾的人，每天一張接著練</td><td>完全照原碑順序，同一個字出現幾次就練幾次原拓的寫法</td></tr>
        <tr><td><b>同字比較</b></td><td>想看懂不同碑的風格差在哪，或某個字總是寫不好</td><td>每塊碑各挑一個最清楚的字，加上教育部隸書對照</td></tr>
        <tr><td><b>自訂句子</b></td><td>想寫名字、春聯、送人的句子</td><td>先找碑上的原字，碑上沒有的用教育部隸書補，格角標「教」</td></tr>
      </tbody>
    </table>
  </section>

  <section class="sec" id="steles">
    <div class="sec-h"><h2>認識七塊漢碑</h2><span class="mono">Steles</span></div>
    <div class="stele-cards">
      <div class="stele-card">
        <h3>曹全碑</h3>
        <p class="era">全名《漢郃陽令曹全碑》・東漢中平二年（185）・西安碑林博物館</p>
        <div class="sample">{cq}</div>
        <p>明代萬曆年間在陝西郃陽出土，字口保存得很完整。字形扁平舒展、筆畫圓潤秀麗，橫畫的「蠶頭燕尾」清楚好認，是很多人學隸書的第一本帖。</p>
      </div>
      <div class="stele-card">
        <h3>張遷碑</h3>
        <p class="era">全名《漢故穀城長蕩陰令張君表頌》・東漢中平三年（186）・山東泰安岱廟</p>
        <div class="sample">{zq}</div>
        <p>明代初年在山東東平出土。字形方正、筆畫粗壯，轉折處常帶方角，看起來樸拙有力，和秀麗的曹全碑正好是兩種路子。想把隸書寫得厚重、有骨力，可以多練這塊。</p>
      </div>
      <div class="stele-card">
        <h3>禮器碑</h3>
        <p class="era">全名《魯相韓勑造孔廟禮器碑》・東漢永壽二年（156）・山東曲阜孔廟</p>
        <div class="sample">{lq}</div>
        <p>記載魯相韓勑為孔子廟製作禮器、整修廟宇，地方士人立碑頌德，碑末刻著捐錢的人名和金額。筆畫細而有力，波磔舒展，結體端正又有變化，和乙瑛碑、史晨碑並稱「孔廟三碑」。拓本有剝落，部分字筆畫較殘。</p>
      </div>
      <div class="stele-card">
        <h3>乙瑛碑</h3>
        <p class="era">全名《魯相乙瑛請置孔廟百石卒史碑》・東漢永興元年（153）・山東曲阜孔廟</p>
        <div class="sample">{yy}</div>
        <p>記載魯國前相乙瑛上書，請朝廷在孔子廟設一名「百石卒史」管理禮器，從三公上奏、皇帝批准到魯相回報的公文往來都刻在碑上。字形端莊、結構嚴整、波磔分明，是漢隸成熟期「廟堂碑」的代表，和禮器碑、史晨碑並稱「孔廟三碑」。拓本下半段剝落較多，上半段的字最清楚。</p>
      </div>
      <div class="stele-card">
        <h3>石門頌</h3>
        <p class="era">全名《漢司隸校尉楗為楊君頌》・東漢建和二年（148）・漢中市博物館</p>
        <div class="sample">{sm}</div>
        <p>刻在陝西褒斜道石門隧道的崖壁上，是「摩崖」石刻，1970 年代修水庫時連同岩壁一起切下保存。筆畫細長、結體開張，寫得自在奔放，有「隸中草書」之稱，適合寫過曹全碑之後換換口味。</p>
      </div>
      <div class="stele-card">
        <h3>史晨前碑</h3>
        <p class="era">全名《魯相史晨祀孔子奏銘》・東漢建寧二年（169）・山東曲阜孔廟</p>
        <div class="sample">{sq}</div>
        <p>魯相史晨上奏朝廷，請求用公家經費按時祭祀孔子的奏章，後段是讚頌孔子的銘文。字形工整秀美、波磔含蓄，結構方正又不呆板，和乙瑛碑、禮器碑同屬「孔廟三碑」一路的廟堂隸書。拓本下半段剝落嚴重，上半段的字最完整。</p>
      </div>
      <div class="stele-card">
        <h3>史晨後碑</h3>
        <p class="era">又稱《史晨饗孔廟碑》・東漢建寧二年（169）・山東曲阜孔廟</p>
        <div class="sample">{sc}</div>
        <p>記載魯相史晨到孔廟祭祀、整修孔子故宅的經過，和史晨前碑刻在同一塊石頭的兩面。字形端正、筆畫勻稱，有廟堂碑的平和氣象。拓本底紋較重，部分字筆畫較殘，練的時候可以和同字比較裡的其他碑對照著看。</p>
      </div>
    </div>
    <div class="tips">
      <h3>練隸書的小提醒</h3>
      <ul>
        <li>隸書的字形偏扁，寫的時候橫向放開、上下收緊，不要寫成楷書的方正。</li>
        <li>一個字裡通常只有一筆「燕尾」（長橫或捺畫），其他橫畫收短，主筆才會突出。</li>
        <li>起筆逆鋒藏頭（蠶頭），收筆向右上提起（燕尾）；先用描紅格感受筆畫的粗細變化。</li>
        <li>拓本是黑底白字，看起來比實際粗；寫的時候筆畫可以比範字稍微細一點。</li>
      </ul>
    </div>
  </section>

  <aside class="kh-ad-wrap" aria-label="廣告"><div class="kh-ad">
  <p class="kh-ad-l">廣告</p>
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="3114811513" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>try{{(adsbygoogle=window.adsbygoogle||[]).push({{}})}}catch(e){{}}</script>
  </div></aside>

  <section class="sec faq" id="faq">
    <div class="sec-h"><h2>常見問題</h2><span class="mono">FAQ</span></div>
{faq_html()}
  </section>

  <section class="sec">
    <div class="sec-h"><h2>相關工具與字帖</h2><span class="mono">Related</span></div>
    <div class="cards four">
      <a class="card" href="https://tools.knittinghiyori.com/handwriting-before-after/" data-cta="related" data-cta-type="tool" data-option="handwriting_compare" data-google-vignette="false"><span class="mono">Learn</span><b>練字前後對比圖產生器</b><span class="d">臨完一張，拍下第 1 天和第 30 天比一比</span></a>
      <a class="card" href="{BUNDLE}" data-cta="bundle_tool" data-cta-type="article" data-google-vignette="false"><span class="mono">Worksheets</span><b>繁體硬筆字帖全集</b><span class="d">楷書硬筆字帖整套 PDF，付款後馬上下載</span></a>
      <a class="card" href="{CATALOG_EN}" data-cta="catalog_en" data-cta-type="article" data-google-vignette="false"><span class="mono">English</span><b>Chinese Handwriting Worksheets</b><span class="d">給學中文的外國朋友：注音、拼音、英文對照</span></a>
      <a class="card" href="https://knittinghiyori.com/tools/japanese-quest/" data-cta="related" data-cta-type="tool" data-option="japanese_quest" data-google-vignette="false"><span class="mono">Learn</span><b>日文學習資源＋30 天闖關</b><span class="d">每天一關，把學習練成習慣</span></a>
    </div>
  </section>

  <section class="sec">
    <div class="big">
      <a class="t" href="/" data-cta="back_hub" data-cta-type="tool" data-google-vignette="false"><span class="mono">All tools</span><b>回到所有工具</b><span class="d">旅遊、學習、生活的免費小工具</span></a>
      <a class="r" href="{CATALOG}" data-cta="catalog_card" data-cta-type="article" data-google-vignette="false"><span class="mono">Worksheets</span><b>繁體字帖目錄</b><span class="d">每週一份硬筆字帖，免費下載</span></a>
      <a href="https://games.knittinghiyori.com/" data-cta="games_hub" data-cta-type="game" data-google-vignette="false"><span class="mono">Games</span><b>編織日和小遊戲</b><span class="d">用遊戲練日文、SQL、音感</span></a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>收藏與分享</h2><span class="mono">Share</span></div>
    <p style="margin:0 0 12px;color:var(--ink2)">加到書籤，明天按「下一段」接著臨；也可以傳給一起練書法的朋友。</p>
    <div class="share-row">
      <button type="button" class="btn" id="s-native">分享這個工具</button>
      <button type="button" class="btn" id="s-line">傳到 LINE</button>
      <button type="button" class="btn" id="s-copy">複製連結</button>
    </div>
  </section>
</div>
</main>

<footer>
  <div class="wrap">
    <nav aria-label="頁尾">
      <a href="/" data-cta="footer_hub" data-cta-type="tool" data-google-vignette="false">所有工具</a>
      <a href="{CATALOG}" data-cta="footer_catalog" data-cta-type="article" data-google-vignette="false">字帖目錄</a>
      <a href="https://games.knittinghiyori.com/" data-cta="footer_games" data-cta-type="game" data-google-vignette="false">小遊戲</a>
      <a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article" data-google-vignette="false">編織日和部落格</a>
    </nav>
    <p class="kh-legal">字形來源：曹全碑、石門頌取自國立國會圖書館公開之舊拓複製本，切字由墨海（github.com/boku-kai）以 CC0 公開；張遷碑、禮器碑取自國立國會圖書館公開之《昭和新選碑法帖大観》（公有領域）；乙瑛碑、史晨前碑、史晨後碑取自國立故宮博物院（www.npm.gov.tw）開放資料，依 CC BY 4.0 授權使用，原圖經切字、去底紋與向量化修改；以上五碑由編織日和切字；補字用教育部隸書，著作權屬中華民國教育部（CC BY-ND 3.0 TW）。</p>
    <p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics、Microsoft Clarity）與顯示廣告（Google AdSense），部分連結為聯盟連結。<a href="https://knittinghiyori.com/privacy-policy/" data-google-vignette="false">隱私權政策</a></p>
  </div>
</footer>

<div class="toast" id="lw-toast" role="status" aria-live="polite"></div>
<div id="print-root"></div>
<script src="/assets/tools/lishu.js?v=2"></script>
</body>
</html>
'''


if __name__ == '__main__':
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page(), encoding='utf-8')
    print('→', OUT.relative_to(ROOT))
