#!/usr/bin/env python3
"""產生情境頁 /yoshuku-future-diary/<slug>/。改 scenes.zh.json 或 scene.js 後：
   python3 _src/yoshuku/make_scenes.py && python3 build.py
   加 --assets 會用 Chrome 重做字帖 PDF 和分享預覽圖（改了範例句才需要）。"""
import hashlib, html, json, pathlib, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
from make_page import KNOT, SLUG, URL, dump

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent.parent
E = html.escape
SC = json.loads((SRC / 'scenes.zh.json').read_text(encoding='utf-8'))
BY = {s['slug']: s for s in SC}
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&display=block">'
WEEK = '一二三四五六日'


def is_thx(s):
    return s.get('kind') == 'thx'


def full(s, l):
    return l + '，謝謝！' if is_thx(s) else l


def link(s, l):
    return f'/{SLUG}/#' + ('thx=' + quote(l) if is_thx(s) else 'try=' + s['scene'] + '|' + quote(l))


def lines(s):
    return [l for g in s['groups'] for l in g['lines']]


def sec(i, h, body):
    return f'<section class="sec" id="{i}">\n  <h2>{E(h)}</h2>\n  <div class="bd">\n{body}\n  </div>\n</section>\n'


def page(s, ver):
    url = f'{URL}{s["slug"]}/'
    first = full(s, lines(s)[0])
    size = ' s' if len(first) > 40 else ' m' if len(first) > 24 else ''
    ex = ''
    for g in s['groups']:
        ex += f'<h3>{E(g["h"])}</h3><ul>' + ''.join(
            f'<li><span>{E(full(s, l))}</span><a class="txt" href="{link(s, l)}" data-cta="scene_line" data-cta-type="tool">寫這句</a></li>' for l in g['lines']) + '</ul>\n'
    body = sec('examples', '範例句', f'<p>點「寫這句」，句子會帶進日記本，改成自己的，就能存下來或描寫一遍。</p><div class="lin">{ex}</div>'
               f'<a class="dl" href="sheet.pdf" download="yoshuku-{s["slug"]}.pdf" data-export="print"><b>下載 A4 字帖</b><small>3 頁 PDF，選了 6 句，有深字、淡字和空格，印出來就能抄。</small></a>')
    for n, e in enumerate(s.get('essays', []), 1):
        body += sec(f'essay-{n}', e['h'], ''.join(f'<blockquote class="es">{E(x)}<small>含標點 {len(x)} 字</small></blockquote>' for x in e['items']))
    if s.get('phrases'):
        body += sec('phrases', s['phrasesH'], '<ul class="phr">' + ''.join(f'<li>{E(x)}</li>' for x in s['phrases']) + '</ul>')
    if s.get('moon'):
        import datetime
        rows = ''.join(f'<tr><th scope="row"><time datetime="{d}T{t}+08:00">{int(d[5:7])} 月 {int(d[8:])} 日（{WEEK[datetime.date.fromisoformat(d).weekday()]}）</time></th><td>{t}</td></tr>' for d, t in s['moon'])
        body += sec('dates', '2027 新月時間', f'<p>時間是台灣時間，用天文曆計算。2027 年一共有 {len(s["moon"])} 次新月。</p><table class="chg moon"><thead><tr><th scope="col">日期</th><th scope="col">新月開始</th></tr></thead><tbody>{rows}</tbody></table>')
    body += sec('rewrite', s['tblH'], '<table class="chg"><thead><tr><th scope="col">原本想寫的</th><th scope="col">改寫之後</th></tr></thead><tbody>' + ''.join(f'<tr><td>{E(a)}</td><td>{E(b)}</td></tr>' for a, b in s['tbl']) + '</tbody></table>')
    body += sec('howto', s['howH'], '<ol class="steps">' + ''.join(f'<li><strong>{E(a)}</strong>{E(b)}</li>' for a, b in s['how']) + f'</ol><a class="b main lk go" href="/{SLUG}/{"#thx=" if is_thx(s) else ""}" data-cta="scene_start" data-cta-type="tool">打開日記本開始寫</a>')
    faq = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in s['faq'])
    rel = ''.join(f'<a href="/{SLUG}/{r}/" data-cta="related" data-cta-type="tool">{E(BY[r]["h1"])}</a>' for r in s['rel'])
    allp = ''.join(f'<a href="/{SLUG}/{x["slug"]}/" data-cta="related" data-cta-type="tool">{E(x["nav"])}</a>' for x in SC if x is not s and x['slug'] not in s['rel'])
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', '@id': url + '#article', 'headline': s['h1'] + '：' + s['small'], 'description': s['desc'], 'url': url, 'mainEntityOfPage': url, 'inLanguage': 'zh-Hant-TW',
         'image': url + 'og.png', 'datePublished': '2026-12-23', 'dateModified': '2026-12-23',
         'author': {'@type': 'Person', 'name': 'Zoe', 'url': 'https://knittinghiyori.com/about-us/'}, 'publisher': {'@type': 'Organization', 'name': '編織日和', 'url': 'https://knittinghiyori.com/'}},
        {'@type': 'HowTo', 'name': s['howH'], 'step': [{'@type': 'HowToStep', 'position': n, 'name': a.rstrip('。？'), 'text': b} for n, (a, b) in enumerate(s['how'], 1)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in s['faq']]},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': '小工具', 'item': 'https://tools.knittinghiyori.com/'},
            {'@type': 'ListItem', 'position': 2, 'name': '預祝日和', 'item': URL},
            {'@type': 'ListItem', 'position': 3, 'name': s['h1'], 'item': url}]}]}
    out = f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NTc5OTI2.js?t=579926";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(s["title"])}</title>
<meta name="description" content="{E(s["desc"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="article">
<meta property="og:title" content="{E(s["h1"])}｜預祝日和">
<meta property="og:description" content="{E(s["small"])}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="zh_TW">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&amp;display=swap">
<link rel="stylesheet" href="/assets/tools/yoshuku.css?v={ver}">
<!-- 情境頁由 make_scenes.py 產生，請勿手改。不放 Clarity，和主頁一致；GA4 由 yoshuku-scene.js 依統計開關載入 -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script type="application/ld+json">{dump(ld)}</script>
<meta name="spec-version" content="x">
</head>
<body style="--cover:{s["cover"]};--edge:{s["edge"]}" data-title="tools|工具|預祝日和|{E(s["h1"])}">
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
<aside class="kh-ad-wrap" aria-label="廣告"><div class="kh-ad"><p class="kh-ad-l">廣告</p><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="3114811513" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script></div></aside>

<section class="sec faq" id="faq">
  <h2>常見問題</h2>
  <div class="bd">{faq}</div>
</section>
{sec("more", "接著看", f'<nav class="rl" aria-label="相關範例">{rel}</nav><p class="al">其他主題：{allp}</p><p class="al">日記寫好了，可以用<a href="https://knittinghiyori.com/apps/sleep-rhythm/" data-cta="related" data-cta-type="article">固定作息燈塔</a>準時休息。想知道這個習慣的由來，讀<a href="https://knittinghiyori.com/3-minute-future-diary-prompts-guide/" data-cta="blog_read" data-cta-type="article">3 分鐘未來日記怎麼寫</a>。</p>')}
</main>
<footer class="k-foot">
  <nav><a href="/" data-cta="footer_hub" data-cta-type="tool">工具總覽</a><a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article">編織日和部落格</a><a href="https://games.knittinghiyori.com/" data-cta="footer_games" data-cta-type="game">小遊戲</a></nav>
  <p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。字型由 Google Fonts 提供。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p>
</footer>
</div>
<script src="/assets/tools/yoshuku-scene.js?v={ver}" defer></script>
</body>
</html>
'''
    return re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', out)


# ── 字帖 PDF 與分享預覽圖：用 Chrome 印出來 ──
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'


def sheet_html(s):
    cols = 12  # 一句最多兩行，一頁剛好放兩句
    pick = []
    for k in range(4):  # 每組輪流挑放得下的句子，湊滿 6 句
        for g in s['groups']:
            ok = [l for l in g['lines'] if len(full(s, l)) <= cols * 2]
            if k < len(ok) and len(pick) < 6:
                pick.append(ok[k])
    assert len(pick) == 6, s['slug']
    def grid(l):
        ch = list(full(s, l))
        rows = -(-len(ch) // cols)
        ch += [''] * (rows * cols - len(ch))
        return ''.join(f'<div class="g {c}">' + ''.join(f'<i>{E(x) if c != "n" else ""}</i>' for x in ch) + '</div>' for c in ('d', 'p', 'p', 'n'))
    pages = ''.join(f'<section><header><b>{E(s["h1"])}</b><span>日期：　　　　　　　　</span></header>{grid(a)}<hr>{grid(b)}'
                    f'<footer>預祝日和・編織日和　tools.knittinghiyori.com/{SLUG}/{s["slug"]}</footer></section>' for a, b in zip(pick[::2], pick[1::2]))
    return f'''<!doctype html><meta charset="utf-8"><title>{E(s["h1"])}字帖｜預祝日和</title>{FONT}<style>@page{{size:A4;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:"LXGW WenKai TC";color:#16120f}}
section{{width:210mm;height:296.5mm;padding:14mm 18mm 0;position:relative;break-after:page;overflow:hidden}}section:last-child{{break-after:auto}}header{{display:flex;justify-content:space-between;align-items:end;margin-bottom:6mm}}header b{{font-size:20pt}}header span{{font-size:11pt;color:#5a524e}}
.g{{display:grid;grid-template-columns:repeat(12,14.5mm);margin-bottom:1.5mm}}i{{font-style:normal;width:14.5mm;height:14.5mm;display:grid;place-items:center;font-size:31pt;line-height:1;outline:.3px solid #b8ada7;background:linear-gradient(#e4deda,#e4deda) center/.2mm 100% no-repeat,linear-gradient(#e4deda,#e4deda) center/100% .2mm no-repeat}}
.p i{{color:#cfc6c1}}hr{{border:0;height:4mm;margin:0}}footer{{position:absolute;left:0;right:0;bottom:8mm;text-align:center;font-size:9pt;color:#6f6764}}</style>{pages}'''


def og_html(s):
    t = full(s, lines(s)[0])
    logo = (ROOT / 'icons' / 'logo-knitting-240.webp').as_uri()
    k = KNOT.replace('class="knot"', 'class="k"')
    return f'''<!doctype html><meta charset="utf-8">{FONT}<style>*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:{s["cover"]};font-family:"LXGW WenKai TC";color:#16120f;position:relative;overflow:hidden}}
.br{{position:absolute;left:64px;top:52px;display:flex;gap:16px;align-items:center;font-size:28px}}.br img{{width:64px;height:64px;border-radius:10px}}.tx{{position:absolute;left:64px;top:150px;bottom:40px;width:500px;display:flex;flex-direction:column;justify-content:center;gap:20px;text-wrap:balance}}h1{{margin:0;font-size:60px;line-height:1.25}}p{{margin:0}}.sm{{font-size:30px;line-height:1.5;color:#5a524e}}
.bk{{position:absolute;right:56px;top:56px;width:540px;height:518px;background:#fff;border:1px solid {s["edge"]};box-shadow:8px 8px 0 -1px #fff,8px 8px 0 0 {s["edge"]}}}.bk:before{{content:"";position:absolute;left:215px;top:0;bottom:0;border-left:1px solid #cfc6c1}}
.t,.bl{{writing-mode:vertical-rl;text-orientation:upright;position:absolute;top:40px;letter-spacing:.06em}}.t{{right:40px;height:440px;font-size:38px;line-height:1.7}}.bl{{left:120px;height:330px;font-size:25px;line-height:1.7}}.k{{position:absolute;left:24px;bottom:22px;width:118px}}
.s{{position:absolute;left:240px;bottom:34px;width:58px;height:58px;display:grid;place-items:center;background:#c8341e;color:#fff;font:700 37px/1 "LXGW WenKai TC";border-radius:6px;transform:rotate(-4deg)}}</style>
<div class="br"><img src="{logo}">編織日和・預祝日和</div><div class="tx"><h1>{E(s["h1"])}</h1><p class="sm">{E(s["small"]).replace("，", "，<br>")}</p></div><div class="bk"><p class="t">{E(t)}</p><p class="bl">{E(s["bless"])}</p>{k}<span class="s">祝</span></div>'''


def assets(s):
    out = ROOT / SLUG / s['slug']
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        for name, doc, args in (('sheet', sheet_html(s), [f'--print-to-pdf={out / "sheet.pdf"}', '--no-pdf-header-footer']),
                                ('og', og_html(s), [f'--screenshot={out / "og.png"}', '--window-size=1200,630', '--hide-scrollbars'])):
            f = d / (name + '.html')
            f.write_text(doc, encoding='utf-8')
            subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={d / ("p" + name)}', '--virtual-time-budget=15000', *args, f.as_uri()], check=True, capture_output=True, timeout=90)
    print('字帖＋預覽圖', s['slug'])


if __name__ == '__main__':
    shutil.copyfile(SRC / 'scene.js', ROOT / 'assets' / 'tools' / 'yoshuku-scene.js')
    ver = hashlib.sha1((SRC / 'style.css').read_bytes() + (SRC / 'scene.js').read_bytes()).hexdigest()[:10]
    for s in SC:
        assert all(r in BY for r in s['rel']) and len(set(lines(s))) == len(lines(s))
        o = ROOT / SLUG / s['slug']
        o.mkdir(parents=True, exist_ok=True)
        (o / 'index.html').write_text(page(s, ver), encoding='utf-8')
    if '--assets' in sys.argv:
        with ThreadPoolExecutor(3) as p:
            list(p.map(assets, SC))
    print('ok', len(SC), '頁')
