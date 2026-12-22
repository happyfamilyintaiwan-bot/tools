#!/usr/bin/env python3
"""產生 /yoshuku-future-diary/index.html。改 page.zh.html、examples.zh.json、style.css、main.js 後：
   python3 _src/yoshuku/make_page.py && python3 build.py"""
import hashlib, html, json, math, pathlib, re, shutil

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent.parent
SLUG = 'yoshuku-future-diary'
URL = f'https://tools.knittinghiyori.com/{SLUG}/'

data = json.loads((SRC / 'examples.zh.json').read_text(encoding='utf-8'))
page = (SRC / 'page.zh.html').read_text(encoding='utf-8')
sentence = lambda l: f"{l[0]}，{data['tones'][l[1]]['ends'][l[2]]}。"


def knot():
    """紅白水引的梅結：五瓣連續繩結，三條繩並排，先畫壓在下面的段再畫上面的段。回傳 [路徑, 顏色, 線寬]。"""
    def at(t, off):
        f = lambda u: ((25 + 13.5 * math.cos(2.5 * u)) * math.sin(u) + 50, 42 - (25 + 13.5 * math.cos(2.5 * u)) * math.cos(u))
        (x, y), (a, b) = f(t), f(t + 1e-3)
        n = math.hypot(a - x, b - y)
        return x - (b - y) / n * off, y + (a - x) / n * off
    line = lambda pts: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    cords = [(-2.5, '#c8341e'), (0, '#eeb5a8'), (2.5, '#c8341e')]
    out = []
    for sx in (-1, 1):
        for off, col in cords:
            out.append([f'M{50 + off:.1f} 70C{50 + sx * 4 + off:.1f} 86 {50 + sx * 14 + off:.1f} 92 {50 + sx * 24 + off:.1f} {108 + sx * off:.1f}', col, 1.9])
    for low in (1, 0):
        for k in range(5):
            a = (2 * k + low) * math.pi / 2.5
            ts = [a - .06 + (math.pi / 2.5 + .12) * i / 22 for i in range(23)]
            if not low:
                out.append([line([at(t, 0) for t in ts[2:-2]]), '#ffffff', 10])
            out += [[line([at(t, off) for t in ts]), col, 1.9] for off, col in cords]
    return out


K = knot()
KNOT = '<svg class="knot" viewBox="8 0 84 112" aria-hidden="true" fill="none">' + ''.join(f'<path d="{p}" stroke="{c}" stroke-width="{w}"/>' for p, c, w in K) + '</svg>'
TH = ''.join(f'<div><h3>{html.escape(n)}</h3><ul>' + ''.join(f'<li><span>{t}，謝謝！</span><button type="button" class="txt" data-thx="{t}">放進去</button></li>' for t in L) + '</ul></div>' for n, L in data['thanks'])

ex = ''
for i, s in enumerate(data['scenes']):
    lis = ''.join(f'<li>{html.escape(sentence(l))} <button type="button" class="txt" data-use="{s["id"]}:{n}">用這句</button></li>' for n, l in enumerate(s['lines']))
    ex += f'<details class="scn" id="ex-{s["id"]}"{" open" if i == 0 else ""}><summary>{s["h"]}</summary><p class="bl">{s["bless"][0]}{s["bless"][1]}</p><ol>{lis}</ol></details>\n'

scene_pages = json.loads((SRC / 'scenes.zh.json').read_text(encoding='utf-8'))
SX = ''.join(f'<a href="/{SLUG}/{s["slug"]}/" data-cta="related" data-cta-type="tool">{s["h1"]}</a>' for s in scene_pages)

text = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
faq = re.search(r'<section class="sec faq".*?</section>', page, re.S).group(0)
qa = [(text(q), text(a)) for q, a in re.findall(r'<summary>(.*?)</summary><p>(.*?)</p>', faq, re.S)]
steps = re.findall(r'<li><strong>(.*?)</strong>(.*?)</li>', re.search(r'<ol class="steps">.*?</ol>', page, re.S).group(0), re.S)
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebApplication', '@id': URL + '#app', 'name': '預祝日和', 'alternateName': 'Yoshuku: Future Diary', 'url': URL,
     'applicationCategory': 'LifestyleApplication', 'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript', 'inLanguage': 'zh-Hant-TW',
     'description': '未來日記範例 80 句，線上寫成自己的日記，描寫或下載字帖，附顯化日記模板與感恩日記範例。內容只存在你的裝置。',
     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'isAccessibleForFree': True,
     'author': {'@type': 'Person', 'name': 'Zoe', 'url': 'https://knittinghiyori.com/'}},
    {'@type': 'HowTo', 'name': '線上寫未來日記的步驟', 'totalTime': 'PT3M',
     'step': [{'@type': 'HowToStep', 'position': n, 'name': text(a).rstrip('。'), 'text': text(b)} for n, (a, b) in enumerate(steps, 1)]},
    {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]},
    {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': '小工具', 'item': 'https://tools.knittinghiyori.com/'},
        {'@type': 'ListItem', 'position': 2, 'name': '預祝日和', 'item': URL}]}]}

assets = ROOT / 'assets' / 'tools'
shutil.copyfile(SRC / 'style.css', assets / 'yoshuku.css')
shutil.copyfile(SRC / 'main.js', assets / 'yoshuku.js')
ver = hashlib.sha1((SRC / 'style.css').read_bytes() + (SRC / 'main.js').read_bytes()).hexdigest()[:10]
dump = lambda o: json.dumps(o, ensure_ascii=False).replace('<', '\\u003c').replace('&', '\\u0026')
for k, v in {'URL': URL, 'VER': ver, 'EXAMPLES': ex, 'SCENES': SX, 'KNOT': KNOT, 'THANKS': TH, 'LD': dump(ld), 'DATA': dump({'tones': data['tones'], 'scenes': data['scenes'], 'bless': data['bless'], 'knot': K})}.items():
    page = page.replace('{{' + k + '}}', v)
assert '{{' not in page
page = re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', page)
out = ROOT / SLUG
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(page, encoding='utf-8')
print('ok', SLUG, len(qa), 'FAQ', len(steps), 'steps')
