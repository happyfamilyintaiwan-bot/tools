#!/usr/bin/env python3
"""產生情境頁 /yoshuku-future-diary/<slug>/。改 scenes.zh.json 或 scene.js 後：
   python3 _src/yoshuku/make_scenes.py && python3 build.py
   加 --assets [語言或 slug] 會用 Chrome 重做字帖 PDF 和分享預覽圖（改了範例句才需要）。"""
import hashlib, html, json, pathlib, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
from make_page import curly, ALL, KNOT, LG, SITE, SLUG, alternates, dump

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent.parent
E = html.escape
# 每種語言的固定用字與字型。內容在 scenes.<語言>.json，各寫各的
T = {
    'zh': dict(font='LXGW WenKai TC', gf='LXGW+WenKai+TC:wght@400;700', og='zh_TW', week='一二三四五六日', use='寫這句',
               ex='範例句', exp='點「寫這句」，句子會帶進日記本，改成自己的，就能存下來或描寫一遍。', dl='下載 A4 字帖', dlp='3 頁 PDF，選了 6 句，有深字、淡字和空格，印出來就能抄。', chars='含標點 {} 字',
               moonh='2027 新月時間', moonp='時間是台灣時間，用天文曆計算。2027 年一共有 {} 次新月。', moont=('日期', '新月開始'), tz='+08:00',
               before='原本想寫的', after='改寫之後', start='打開日記本開始寫', ad='廣告', faq='常見問題', more='接著看', rel='相關範例', other='其他主題：',
               tail='<p class="al">日記寫好了，可以用<a href="https://knittinghiyori.com/apps/sleep-rhythm/" data-cta="related" data-cta-type="article">固定作息燈塔</a>準時休息。想知道這個習慣的由來，讀<a href="https://knittinghiyori.com/3-minute-future-diary-prompts-guide/" data-cta="blog_read" data-cta-type="article">3 分鐘未來日記怎麼寫</a>。</p>',
               foot='<nav><a href="/" data-cta="footer_hub" data-cta-type="tool">工具總覽</a><a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article">編織日和部落格</a><a href="https://games.knittinghiyori.com/" data-cta="footer_games" data-cta-type="game">小遊戲</a></nav>\n  <p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。字型由 Google Fonts 提供。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p>',
               sheet='字帖', date='日期：'),
    'ja': dict(font='Klee One', gf='Klee+One:wght@400;600', og='ja_JP', week='月火水木金土日', use='使う',
               ex='例文', exp='「使う」を押すと、日記に入ります。自分のことに書き直して、保存したり、なぞったりできます。', dl='なぞり書きシートをダウンロード（A4）', dlp='PDF、3ページ。6つの例文を、濃い文字、薄い文字、空欄の順に並べました。印刷してお使いください。', chars='{}字',
               moonh='2027年の新月とボイドタイム', moonp='日本時間です。2027年の新月は{}回あります。ボイドタイムは、新月のあと最初に来るものを載せました。', moont=('新月', 'ボイドタイム'), tz='+09:00',
               before='はじめの願い', after='書き直した一文', start='日記をひらいて書く', ad='広告', faq='よくある質問', more='あわせて読む', rel='関連する例文', other='ほかのテーマ：',
               tail='<p class="al">80の例文から選べる<a href="/ja/yoshuku-future-diary/" data-cta="back_tool" data-cta-type="tool">予祝日和</a>では、寝る前の感謝日記も書けます。書き終えたら<a href="https://knittinghiyori.com/ja/apps/sleep-rhythm/" data-cta="related" data-cta-type="article">リズム灯台</a>で、決めた時刻に消灯しましょう。</p>',
               foot='<nav><a href="/ja/" data-cta="footer_hub" data-cta-type="tool">ツール一覧</a><a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article">編織日和ブログ（中国語）</a></nav>\n  <p class="kh-legal">当サイトはアクセス解析（Google Analytics）と広告配信（Google AdSense）のためにCookieを使用し、一部にアフィリエイトリンクを含みます。書体はGoogle Fontsから読み込んでいます。<a href="https://knittinghiyori.com/privacy-policy/">プライバシーポリシー</a></p>',
               sheet='なぞり書きシート', date='なぞった日：'),
    'en': dict(font='Patrick Hand', head='EB Garamond', gf='EB+Garamond:wght@500&family=Patrick+Hand', og='en_US', use='Use this',
               ex='Examples', exp='“Use this” puts the line in your diary, where you can change the details, save it or trace it by hand.', dl='Download the practice sheet (US Letter)', dlp='A 3-page PDF with 6 of these lines: one dark, one light to trace, and blank lines for you.', chars='{} words',
               moonh='New moon dates in 2027', moonp='There are {} new moons in 2027. Times are local, with daylight saving time already counted.',
               before='Instead of', after='Try', start='Open the diary and write', ad='Advertisement', faq='Questions', more='Read next', rel='Related examples', other='More topics: ',
               tail='<p class="al">For 80 more entries and a gratitude list, open <a href="/en/yoshuku-future-diary/" data-cta="back_tool" data-cta-type="tool">Yoshuku: Future Diary</a>. When you’re done writing, <a href="https://knittinghiyori.com/en/apps/sleep-rhythm/" data-cta="related" data-cta-type="article">Sleep Rhythm</a> can help you turn the lights off on time.</p>',
               foot='<nav><a href="/en/" data-cta="footer_hub" data-cta-type="tool">All tools</a><a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article">Knitting Hiyori blog (in Chinese)</a></nav>\n  <p class="kh-legal">This site uses cookies for analytics (Google Analytics) and ads (Google AdSense), and some links are affiliate links. Fonts are served by Google Fonts. <a href="https://knittinghiyori.com/privacy-policy/">Privacy policy</a></p>',
               sheet=' practice sheet', date='Traced on ____ / ____ / ____', by='by', a4='Printing on A4? <a href="{}" download="{}" data-export="print">Get the A4 version</a>.'),
    'es': dict(font='Patrick Hand', head='EB Garamond', gf='EB+Garamond:wght@500&family=Patrick+Hand', og='es_MX', use='Usar',
               ex='Ejemplos', exp='“Usar” lleva la frase a tu diario, donde puedes cambiar los detalles, guardarla o repasarla a mano.', dl='Descargar la hoja en PDF (tamaño carta)', dlp='3 páginas con 6 de estas frases: una en letra oscura, otra en letra clara para repasar y líneas vacías para ti.', chars='{} palabras',
               before='En vez de', after='Prueba con', start='Abrir el diario y escribir', ad='Publicidad', faq='Preguntas frecuentes', more='Sigue leyendo', rel='Ejemplos relacionados', other='Más temas: ',
               tail='<p class="al">En <a href="/es/yoshuku-future-diary/" data-cta="back_tool" data-cta-type="tool">Yoshuku: Diario del Futuro</a> tienes 80 ejemplos más y una lista de gratitud para antes de dormir.</p>',
               foot='<nav><a href="/en/" data-cta="footer_hub" data-cta-type="tool">Más herramientas (en inglés)</a><a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article">Blog Knitting Hiyori (en chino)</a></nav>\n  <p class="kh-legal">Este sitio usa cookies para medir visitas (Google Analytics) y mostrar anuncios (Google AdSense), y algunos enlaces son de afiliados. Las fuentes las sirve Google Fonts. <a href="https://knittinghiyori.com/privacy-policy/">Política de privacidad (en chino)</a></p>',
               sheet=', hoja para imprimir', date='Fecha: ____ / ____ / ____', by='de', a4='¿Imprimes en A4? <a href="{}" download="{}" data-export="print">Descarga la versión A4</a>.'),
}
HZ = lambda s: bool(LG[s['lang']]['js_data'].get('line'))  # 橫書語言
FONT = lambda t: f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={t["gf"]}&display=block">'
for _l, _L in ALL.items():
    for _s in _L:
        _s['lang'] = _l
GA = {s['slug']: s['h1'] for s in ALL['zh']}  # GA page_title 各語言共用中文名稱（core §3-1 #10）
at = lambda s: LG[s['lang']]['path']
md = lambda d: f'{int(d[5:7])}月{int(d[8:10])}日'


def is_thx(s):
    return s.get('kind') == 'thx'


def full(s, l):
    return LG[s['lang']]['thx'].format(l) if is_thx(s) else l


def link(s, l):
    return f'/{at(s)}/#' + ('thx=' + quote(l) if is_thx(s) else 'try=' + s['scene'] + '|' + quote(l))


def lines(s):
    return [l for g in s['groups'] for l in g['lines']]


def sec(i, h, body):
    return f'<section class="sec" id="{i}">\n  <h2>{E(h)}</h2>\n  <div class="bd">\n{body}\n  </div>\n</section>\n'


def page(s, ver):
    G, t = LG[s['lang']], T[s['lang']]
    SC = ALL[s['lang']]
    BY = {x['slug']: x for x in SC}
    url = f'{SITE}{at(s)}/{s["slug"]}/'
    first = full(s, lines(s)[0])
    a, b = (150, 80) if HZ(s) else (40, 24)
    size = ' s' if len(first) > a else ' m' if len(first) > b else ''
    ex = ''
    for g in s['groups']:
        ex += f'<h3>{E(g["h"])}</h3><ul>' + ''.join(
            f'<li><span>{E(full(s, l))}</span><a class="txt" href="{link(s, l)}" data-cta="scene_line" data-cta-type="tool">{t["use"]}</a></li>' for l in g['lines']) + '</ul>\n'
    essays = ''
    for n, e in enumerate(s.get('essays', []), 1):
        essays += sec(f'essay-{n}', e['h'], ''.join(f'<blockquote class="es">{E(x)}<small>{t["chars"].format(len(x.split()) if HZ(s) else len(x))}</small></blockquote>' for x in e['items']))
    body = (essays if HZ(s) else '') + sec('examples', s.get('groupsH') or t['ex'], f'<p>{t["exp"]}</p><div class="lin">{ex}</div>'
               f'<a class="dl" href="sheet.pdf" download="yoshuku-{s["slug"]}.pdf" data-export="print"><b>{t["dl"]}</b><small>{t["dlp"]}</small></a>' + ('<p>' + t['a4'].format('sheet-a4.pdf', f'yoshuku-{s["slug"]}-a4.pdf') + '</p>' if HZ(s) else ''))
    body += '' if HZ(s) else essays
    if s.get('phrases'):
        body += sec('phrases', s['phrasesH'], '<ul class="phr">' + ''.join(f'<li>{E(x)}</li>' for x in s['phrases']) + '</ul>')
    for e in s.get('extras', []):
        body += sec(e['id'], e['h'], f'<p>{E(e["p"])}</p><ul class="phr">' + ''.join(f'<li>{E(x)}</li>' for x in e['items']) + '</ul>')
    if s.get('moon') and s['lang'] == 'ja':
        import datetime
        wd = lambda d: t['week'][datetime.date.fromisoformat(d[:10]).weekday()]
        rows = ''.join(f'<tr><th scope="row"><time datetime="{d}T{h}{t["tz"]}">{md(d)}（{wd(d)}）{h}</time><small>{z}</small></th><td>{md(a)} {a[11:]}<span>〜{md(b) + " " if a[:10] != b[:10] else ""}{b[11:]}</span></td></tr>' for d, h, z, a, b in s['moon'])
        body += sec('dates', t['moonh'], f'<p>{t["moonp"].format(len(s["moon"]))}</p><table class="chg moon void"><thead><tr><th scope="col">{t["moont"][0]}</th><th scope="col">{t["moont"][1]}</th></tr></thead><tbody>{rows}</tbody></table>')
    elif s.get('moon') and s['lang'] == 'en':
        import datetime
        D = lambda d: datetime.date.fromisoformat(d[:10])
        day = lambda d: f'{D(d):%a, %b} {D(d).day}'
        clock = lambda h: f'{(int(h[:2]) + 11) % 12 + 1}:{h[3:]} {"PM" if int(h[:2]) > 11 else "AM"}'
        rows = ''.join(f'<tr><th scope="row"><time datetime="{d}">{day(d)}</time><small>{z}</small></th><td>{clock(e)}</td><td>{clock(p)}</td><td>{day(u) + ", " if u[:10] != d else ""}<span>{clock(u[11:])}</span></td></tr>' for d, e, p, u, z in s['moon'])
        body += sec('dates', t['moonh'], f'<p>{t["moonp"].format(len(s["moon"]))}</p><table class="chg moon tz"><thead><tr><th scope="col">US date</th><th scope="col">New York</th><th scope="col">Los Angeles</th><th scope="col">London</th></tr></thead><tbody>{rows}</tbody></table>')
    elif s.get('moon'):
        import datetime
        rows = ''.join(f'<tr><th scope="row"><time datetime="{d}T{h}+08:00">{int(d[5:7])} 月 {int(d[8:])} 日（{t["week"][datetime.date.fromisoformat(d).weekday()]}）</time></th><td>{h}</td></tr>' for d, h in s['moon'])
        body += sec('dates', t['moonh'], f'<p>{t["moonp"].format(len(s["moon"]))}</p><table class="chg moon"><thead><tr><th scope="col">{t["moont"][0]}</th><th scope="col">{t["moont"][1]}</th></tr></thead><tbody>{rows}</tbody></table>')
    body += sec('rewrite', s['tblH'], f'<table class="chg"><thead><tr><th scope="col">{t["before"]}</th><th scope="col">{t["after"]}</th></tr></thead><tbody>' + ''.join(f'<tr><td>{E(a)}</td><td>{E(b)}</td></tr>' for a, b in s['tbl']) + '</tbody></table>')
    body += sec('howto', s['howH'], '<ol class="steps">' + ''.join(f'<li><strong>{E(a)}</strong>{E(b)}</li>' for a, b in s['how']) + f'</ol><a class="b main lk go" href="/{at(s)}/{"#thx=" if is_thx(s) else ""}" data-cta="scene_start" data-cta-type="tool">{t["start"]}</a>')
    faq = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in s['faq'])
    rel = ''.join(f'<a href="/{at(s)}/{r}/" data-cta="related" data-cta-type="tool">{E(BY[r]["h1"])}</a>' for r in s['rel'])
    allp = ''.join(f'<a href="/{at(s)}/{x["slug"]}/" data-cta="related" data-cta-type="tool">{E(x["nav"])}</a>' for x in SC if x is not s and x['slug'] not in s['rel'])
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', '@id': url + '#article', 'headline': s['h1'] + (': ' if HZ(s) else '：') + s['small'], 'description': s['desc'], 'url': url, 'mainEntityOfPage': url, 'inLanguage': G['html'],
         'image': url + 'og.png', 'datePublished': '2026-12-23', 'dateModified': '2026-12-23',
         'author': {'@type': 'Person', 'name': 'Zoe', 'url': 'https://knittinghiyori.com/about-us/'}, 'publisher': {'@type': 'Organization', 'name': 'Knitting Hiyori' if HZ(s) else '編織日和', 'url': 'https://knittinghiyori.com/'}},
        {'@type': 'HowTo', 'name': s['howH'], 'step': [{'@type': 'HowToStep', 'position': n, 'name': a.rstrip('。？.'), 'text': b} for n, (a, b) in enumerate(s['how'], 1)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in s['faq']]},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': G['hub'][0], 'item': SITE + G['hub'][1]},
            {'@type': 'ListItem', 'position': 2, 'name': G['name'], 'item': f'{SITE}{at(s)}/'},
            {'@type': 'ListItem', 'position': 3, 'name': s['h1'], 'item': url}]}]}
    out = f'''<!doctype html>
<html lang="{G["html"]}"{" class=" + chr(34) + "hz" + chr(34) if HZ(s) else ""}>
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NTc5OTI2.js?t=579926";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(s["title"])}</title>
<meta name="description" content="{E(s["desc"])}">
<link rel="canonical" href="{url}">
{alternates(s["slug"])}
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="article">
<meta property="og:title" content="{E(s["h1"])}{" | " if HZ(s) else "｜"}{G["name"]}">
<meta property="og:description" content="{E(s["small"])}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{t["og"]}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={t["gf"]}&amp;display=swap">
<link rel="stylesheet" href="/assets/tools/yoshuku.css?v={ver}">
<!-- 情境頁由 make_scenes.py 產生，請勿手改。不放 Clarity，和主頁一致；GA4 由 yoshuku-scene.js 依統計開關載入 -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script type="application/ld+json">{dump(ld)}</script>
<meta name="spec-version" content="x">
</head>
<body style="--cover:{s["cover"]};--edge:{s["edge"]}" data-lang="{G["js_data"]["lang"]}" data-title="tools|工具|預祝日和|{E(GA.get(s["slug"]) or s["ga"])}">
<div class="ys-wrap scene">
<header class="k-head"></header><nav class="k-crumb"></nav>
<main>
<div class="hero"><div class="hero-in">
  <div class="ttl"><h1>{E(s["h1"])}<small>{E(s["small"])}</small></h1></div>
  <div class="book" aria-hidden="true">
    <div class="pg r"><p class="b-text{size}">{E(first)}</p><span class="seal">祝</span></div>
    <div class="pg l"><p class="b-bless">{E(s["bless"])}</p>{KNOT}</div>
  </div>
</div></div>
<p class="lead">{E(s["lead"])}</p>
{body}
<aside class="kh-ad-wrap" aria-label="{t["ad"]}"><div class="kh-ad"><p class="kh-ad-l">{t["ad"]}</p><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="3114811513" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script></div></aside>

<section class="sec faq" id="faq">
  <h2>{t["faq"]}</h2>
  <div class="bd">{faq}</div>
</section>
{sec("more", t["more"], f'<nav class="rl" aria-label="{t["rel"]}">{rel}</nav>' + (f'<p class="al">{t["other"]}{allp}</p>' if allp else '') + t["tail"])}
</main>
<footer class="k-foot">
  {t["foot"]}
</footer>
</div>
<script src="/assets/tools/yoshuku-scene.js?v={ver}" defer></script>
</body>
</html>
'''
    out = re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', out)
    return curly(out) if HZ(s) else out


# ── 字帖 PDF 與分享預覽圖：用 Chrome 印出來 ──
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def keep_marks(ch, cols):
    """日文字帖：句讀點不放行首，把前一個字一起帶到下一行，上一行最後留空格"""
    o = []
    for c in ch:
        if o and len(o) % cols == 0 and c in '、。」』）！？':
            o.insert(-1, '')
        o.append(c)
    return o


def sheet_line(s, paper):
    """橫線字帖：每句深字、淡字、空白。實線是基線，虛線是小寫字母的高度"""
    t, G = T[s['lang']], LG[s['lang']]
    pick = []
    for k in range(4):
        for g in s['groups']:
            ok = [l for l in g['lines'] if len(full(s, l)) <= 80]
            if k < len(ok) and len(pick) < 6:
                pick.append(ok[k])
    assert len(pick) == 6, s['slug']
    X = lambda x: curly(E(x))
    ln = '<i>' + '<u></u>' * 14 + '</i>'  # 真的線條；用漸層畫，印成 PDF 會掉線
    block = lambda l: ''.join(f'<p class="{c}">{X(l)}{ln}</p>' for c in 'dp') + f'<p class="n" aria-hidden="true">{X(l)}{ln}</p>'
    pages = ''.join(f'<section><header><b>{X(s["h1"])}</b><span>{t["date"]}</span></header>{block(a)}{block(b)}<p class="f">{ln}</p><footer>{G["name"]}, {t["by"]} Knitting Hiyori<br>tools.knittinghiyori.com/{at(s)}/{s["slug"]}</footer></section>' for a, b in zip(pick[::2], pick[1::2]))
    w, h = ('8.5in', '11in') if paper == 'letter' else ('210mm', '297mm')
    return f'''<!doctype html><html lang="{G["html"]}"><meta charset="utf-8"><title>{X(s["h1"])}{t["sheet"]} | {G["name"]}</title>{FONT(t)}<style>@page{{size:{w} {h};margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:"{t["font"]}";color:#16120f}}
section{{z-index:0;width:{w};height:calc({h} - .5mm);padding:14mm 18mm 0;position:relative;break-after:page;overflow:hidden;display:flex;flex-direction:column}}section:last-child{{break-after:auto}}header{{display:flex;justify-content:space-between;align-items:end;margin-bottom:5mm}}header b{{font:500 21pt/1.2 "{t["head"]}"}}header span{{font-size:12pt;color:#5a524e}}
section>p{{margin:0 0 3mm;font-variant-ligatures:none;font-size:29pt;line-height:15.5mm;position:relative}}i{{position:absolute;inset:0;overflow:hidden;z-index:-1}}u{{display:block;height:15.5mm;position:relative;text-decoration:none}}u::before,u::after{{content:"";position:absolute;left:0;right:0;top:6.4mm;border-top:.25mm solid #ddd6d1}}u::after{{top:11.5mm;border-top-color:#a89e98}}.d{{color:#4a4340}}.p{{color:#c4bab4}}.n{{color:transparent;margin-bottom:8mm!important}}.f{{flex:1;margin-bottom:20mm!important}}footer{{position:absolute;left:0;right:0;bottom:8mm;text-align:center;font-size:10pt;line-height:1.4;color:#6f6764}}</style>{pages}'''


def og_line(s):
    t, G = T[s['lang']], LG[s['lang']]
    X = lambda x: curly(E(x))
    logo = (ROOT / 'icons' / 'logo-knitting-240.webp').as_uri()
    return f'''<!doctype html><html lang="{G["html"]}"><meta charset="utf-8">{FONT(t)}<style>*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:{s["cover"]};font-family:"{t["font"]}";color:#16120f;position:relative;overflow:hidden}}p{{margin:0}}
.br{{position:absolute;left:64px;top:52px;display:flex;gap:16px;align-items:center;font:500 27px "{t["head"]}"}}.br img{{width:64px;height:64px;border-radius:10px}}.tx{{position:absolute;left:64px;top:140px;bottom:40px;width:500px;display:flex;flex-direction:column;justify-content:center;gap:18px;text-wrap:balance}}h1{{margin:0;font:500 66px/1.1 "{t["head"]}"}}.sm{{font-size:30px;line-height:1.35;color:#5a524e}}
.bk{{position:absolute;right:56px;top:56px;width:540px;height:518px;background:#fff;border:1px solid {s["edge"]};box-shadow:8px 8px 0 -1px #fff,8px 8px 0 0 {s["edge"]};padding:34px 40px}}.t{{font-size:38px;line-height:1.5;background:repeating-linear-gradient(transparent 0 calc(1.5em - 1px),#e4deda calc(1.5em - 1px) 1.5em)}}
.lo{{position:absolute;left:0;right:0;bottom:0;height:150px;border-top:1px solid #cfc6c1;padding:0 120px 0 150px;display:flex;align-items:center;font-size:25px;line-height:1.35;color:#5a524e}}.k{{position:absolute;left:32px;bottom:24px;width:96px}}
.s{{position:absolute;right:36px;bottom:44px;width:58px;height:58px;display:grid;place-items:center;background:#c8341e;color:#fff;font:700 37px/1 "Hiragino Mincho ProN";border-radius:6px;transform:rotate(-4deg)}}</style>
<div class="br"><img src="{logo}">Knitting Hiyori</div><div class="tx"><h1>{X(s["h1"])}</h1><p class="sm">{X(s["small"])}</p></div><div class="bk"><p class="t">{X(full(s, lines(s)[0]))}</p><p class="lo">{X(s["bless"])}</p>{KNOT.replace('class="knot"', 'class="k"')}<span class="s">祝</span></div>'''


def sheet_html(s):
    t, G = T[s['lang']], LG[s['lang']]
    cols = 12  # 一句最多兩行，一頁剛好放兩句
    cells = lambda l: keep_marks(full(s, l), cols) if s['lang'] == 'ja' else list(full(s, l))
    pick = []
    for k in range(4):  # 每組輪流挑放得下的句子，湊滿 6 句
        for g in s['groups']:
            ok = [l for l in g['lines'] if len(cells(l)) <= cols * 2]
            if k < len(ok) and len(pick) < 6:
                pick.append(ok[k])
    assert len(pick) == 6, s['slug']
    def grid(l):
        ch = cells(l)
        rows = -(-len(ch) // cols)
        ch += [''] * (rows * cols - len(ch))
        return ''.join(f'<div class="g {c}">' + ''.join(f'<i>{E(x) if c != "n" else ""}</i>' for x in ch) + '</div>' for c in ('d', 'p', 'p', 'n'))
    pages = ''.join(f'<section><header><b>{E(s["h1"])}</b><span>{t["date"]}　　　　　　　　</span></header>{grid(a)}<hr>{grid(b)}'
                    f'<footer>{G["name"]}・編織日和　tools.knittinghiyori.com/{at(s)}/{s["slug"]}</footer></section>' for a, b in zip(pick[::2], pick[1::2]))
    return f'''<!doctype html><html lang="{G["html"]}"><meta charset="utf-8"><title>{E(s["h1"])}{t["sheet"]}｜{G["name"]}</title>{FONT(t)}<style>@page{{size:A4;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:"{t["font"]}";color:#16120f}}
section{{width:210mm;height:296.5mm;padding:14mm 18mm 0;position:relative;break-after:page;overflow:hidden}}section:last-child{{break-after:auto}}header{{display:flex;justify-content:space-between;align-items:end;margin-bottom:6mm}}header b{{font-size:20pt}}header span{{font-size:11pt;color:#5a524e}}
.g{{display:grid;grid-template-columns:repeat(12,14.5mm);margin-bottom:1.5mm}}i{{font-style:normal;width:14.5mm;height:14.5mm;display:grid;place-items:center;font-size:31pt;line-height:1;outline:.3px solid #b8ada7;background:linear-gradient(#e4deda,#e4deda) center/.2mm 100% no-repeat,linear-gradient(#e4deda,#e4deda) center/100% .2mm no-repeat}}
.p i{{color:#cfc6c1}}hr{{border:0;height:4mm;margin:0}}footer{{position:absolute;left:0;right:0;bottom:8mm;text-align:center;font-size:9pt;color:#6f6764}}</style>{pages}'''


def og_html(s):
    t, G = T[s["lang"]], LG[s["lang"]]
    first = full(s, lines(s)[0])
    logo = (ROOT / 'icons' / 'logo-knitting-240.webp').as_uri()
    k = KNOT.replace('class="knot"', 'class="k"')
    return f'''<!doctype html><html lang="{G["html"]}"><meta charset="utf-8">{FONT(t)}<style>*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:{s["cover"]};font-family:"{t["font"]}";color:#16120f;position:relative;overflow:hidden}}
.br{{position:absolute;left:64px;top:52px;display:flex;gap:16px;align-items:center;font-size:28px}}.br img{{width:64px;height:64px;border-radius:10px}}.tx{{position:absolute;left:64px;top:150px;bottom:40px;width:500px;display:flex;flex-direction:column;justify-content:center;gap:20px;text-wrap:balance}}h1{{margin:0;font-size:60px;line-height:1.25}}p{{margin:0}}.sm{{font-size:30px;line-height:1.5;color:#5a524e}}
.bk{{position:absolute;right:56px;top:56px;width:540px;height:518px;background:#fff;border:1px solid {s["edge"]};box-shadow:8px 8px 0 -1px #fff,8px 8px 0 0 {s["edge"]}}}.bk:before{{content:"";position:absolute;left:215px;top:0;bottom:0;border-left:1px solid #cfc6c1}}
.t,.bl{{writing-mode:vertical-rl;text-orientation:upright;position:absolute;top:40px;letter-spacing:.06em}}.t{{right:40px;height:440px;font-size:38px;line-height:1.7}}.bl{{left:120px;height:330px;font-size:25px;line-height:1.7}}.k{{position:absolute;left:24px;bottom:22px;width:118px}}
.s{{position:absolute;left:240px;bottom:34px;width:58px;height:58px;display:grid;place-items:center;background:#c8341e;color:#fff;font:700 37px/1 "{t["font"]}";border-radius:6px;transform:rotate(-4deg)}}</style>
<div class="br"><img src="{logo}">{"編織日和・" + G["name"]}</div><div class="tx"><h1>{E(s["h1"])}</h1><p class="sm">{E(s["small"]).replace("，", "，<br>").replace("、", "、<br>" if s["lang"] == "ja" else "、")}</p></div><div class="bk"><p class="t">{E(first)}</p><p class="bl">{E(s["bless"])}</p>{k}<span class="s">祝</span></div>'''


def assets(s):
    out = ROOT / at(s) / s['slug']
    og = out / 'og.png' if s['slug'] else ROOT / SLUG / f'og-{s["lang"]}-2.png'
    jobs = [('og', (og_line if HZ(s) else og_html)(s), [f'--screenshot={og}', '--window-size=1200,630', '--hide-scrollbars'])]
    if s['slug']:
        for name, doc in ([('sheet', sheet_line(s, 'letter')), ('sheet-a4', sheet_line(s, 'a4'))] if HZ(s) else [('sheet', sheet_html(s))]):
            jobs.append((name, doc, [f'--print-to-pdf={out / (name + ".pdf")}', '--no-pdf-header-footer']))
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        for name, doc, args in jobs:
            f = d / (name + '.html')
            f.write_text(doc, encoding='utf-8')
            # 電腦很忙時，Chrome 會在檔案寫好後、關閉時才逾時報錯；以「檔案寫好了」為準
            q = subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={d / ("p" + name)}', '--virtual-time-budget=15000', *args, f.as_uri()], capture_output=True, timeout=90)
            assert b'written to file' in q.stderr, (s['slug'], name, q.stderr[-300:])
    print('字帖＋預覽圖', s['lang'], s['slug'])


if __name__ == '__main__':
    shutil.copyfile(SRC / 'scene.js', ROOT / 'assets' / 'tools' / 'yoshuku-scene.js')
    ver = hashlib.sha1((SRC / 'style.css').read_bytes() + (SRC / 'scene.js').read_bytes()).hexdigest()[:10]
    only = [a for a in sys.argv[1:] if not a.startswith('--')]  # 例：--assets ja 只重做日文；--assets exam 只重做 exam
    todo = []
    for lang, SC in ALL.items():
        have = {s['slug'] for s in SC}
        for s in SC:
            assert set(s['rel']) <= have and len(set(lines(s))) == len(lines(s))
            o = ROOT / at(s) / s['slug']
            o.mkdir(parents=True, exist_ok=True)
            (o / 'index.html').write_text(page(s, ver), encoding='utf-8')
            if not only or lang in only or s['slug'] in only:
                todo.append(s)
    if not only or 'ja' in only:  # 日文主頁的分享預覽圖（中文主頁的 og-2.png 由 og.py 做）
        todo.append(dict(lang='ja', slug='', h1='予祝日和', small='予祝ノートの例文80と、なぞって書ける日記', cover='#dfe8e5', edge='#b9c8c3',
                         bless='よい知らせが、もう近くまで来ていますように。', groups=[{'lines': ['新しい家の鍵を受け取りました。とてもうれしいです。']}]))
    if not only or 'en' in only:
        todo.append(dict(lang='en', slug='', h1='Yoshuku: Future Diary', small='80 scripting examples, and a journal you can trace by hand', cover='#dfe8e5', edge='#b9c8c3',
                         bless='May good news already be on its way.', groups=[{'lines': ['I got the keys to my new place today. I walked through every room with the lights on.']}]))
    if not only or 'es' in only:
        todo.append(dict(lang='es', slug='', h1='Yoshuku: Diario del Futuro', small='80 ejemplos de diario de manifestación para escribir a mano', cover='#dfe8e5', edge='#b9c8c3',
                         bless='Que la buena noticia ya venga en camino.', groups=[{'lines': ['Hoy recibí las llaves de mi casa. Abrí la ventana y entró el sol. Gracias.']}]))
    if '--assets' in sys.argv:
        with ThreadPoolExecutor(2) as p:
            list(p.map(assets, todo))
    print('ok', {k: len(v) for k, v in ALL.items()}, '頁')
