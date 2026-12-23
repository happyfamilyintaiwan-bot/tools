#!/usr/bin/env python3
"""產生工具主頁：中文在 /yoshuku-future-diary/，日、英、西文在 /ja/、/en/、/es/ 底下。
各語言的內容分開寫（page.<語言>.html、examples.<語言>.json、scenes.<語言>.json），不互相翻譯。
main.js 只有一份；js.ja.json 是介面字串對照表，漏一句就會停下來報錯。改完跑：
   python3 _src/yoshuku/make_scenes.py && python3 build.py"""
import hashlib, html, json, math, pathlib, re, shutil

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent.parent
SLUG = 'yoshuku-future-diary'
SITE = 'https://tools.knittinghiyori.com/'
LG = {
    'zh': dict(path=SLUG, name='預祝日和', html='zh-Hant-TW', hub=('小工具', ''), js='yoshuku.js', sep='，', thx='{}，謝謝！', use='用這句', put='放進去', how='線上寫未來日記的步驟', cur='TWD',
               desc='未來日記範例 80 句，線上寫成自己的日記，描寫或下載字帖，附顯化日記模板與感恩日記範例。內容只存在你的裝置。',
               js_data=dict(lang='zh-Hant', max=60, wmax=30, tmax=40, dayEnd='', cur='twd_', font='LXGW WenKai TC', fallback='"Kaiti TC","BiauKai"')),
    'ja': dict(path='ja/' + SLUG, name='予祝日和', html='ja', hub=('ツール', 'ja/'), js='yoshuku.ja.js', sep='。', thx='{}。ありがとう', use='使う', put='入れる', how='予祝ノートの書き方', cur='JPY',
               desc='予祝ノートの例文80文を自分の日記に直して、画面でなぞったり、A4のなぞり書きシートを印刷したりできます。内容は端末にだけ保存されます。',
               js_data=dict(lang='ja', max=60, wmax=30, tmax=40, dayEnd='）', cur='jpy_', font='Klee One', fallback='"Hiragino Mincho ProN","Yu Mincho"')),
    # 橫書語言：js_data 的 line=True 會改用橫線、一行一行描寫；自填價格用 usd_own_，才不會和 usd_2999（＝29.99）混在一起
    'en': dict(path='en/' + SLUG, name='Yoshuku: Future Diary', html='en', hub=('Tools', 'en/'), js='yoshuku.en.js', sep='. ', stop='.', thx='{}. Thank you.', use='Use this', put='Add', how='How to write a scripting journal entry', cur='USD',
               desc='80 scripting manifestation examples you can edit, trace by hand on screen, or print as a handwriting practice sheet. Your writing stays on your device.',
               js_data=dict(lang='en', line=True, max=240, wmax=80, tmax=80, dayEnd='', cur='usd_own_', font='Patrick Hand', head='EB Garamond', fallback='"Segoe Print","Bradley Hand"')),
    'es': dict(path='es/' + SLUG, name='Yoshuku: Diario del Futuro', html='es', hub=('Herramientas', 'en/'), js='yoshuku.es.js', sep='. ', stop='.', thx='{}. Gracias.', use='Usar', put='Añadir', how='Cómo escribir una página del diario de manifestación', cur='USD',
               desc='80 ejemplos de diario de manifestación para cambiar, repasar a mano en la pantalla o imprimir en PDF, y 20 ejemplos de gratitud. Lo que escribes se queda en tu dispositivo.',
               js_data=dict(lang='es', line=True, max=240, wmax=80, tmax=80, dayEnd='', cur='usd_own_', font='Patrick Hand', head='EB Garamond', letter='Carta', fallback='"Segoe Print","Bradley Hand"')),
}

def load(f):
    s = (SRC / f).read_text(encoding='utf-8')
    return json.loads(re.sub(r"(?<=[A-Za-z])'(?=[a-z])", '’', s) if '.en.' in f else s)  # 英文撇號一律用彎的


ALL = {k: load(f'scenes.{k}.json') for k in LG}
CJK = re.compile('[\u3000-\u9fff\uff00-\uffef]')


def alternates(slug=''):
    """同一個主題有兩種語言才互相標 hreflang；slug 空白＝主頁"""
    have = [k for k in LG if not slug or any(s['slug'] == slug for s in ALL[k])]
    if len(have) < 2:
        return ''
    u = lambda k: f'{SITE}{LG[k]["path"]}/{slug + "/" if slug else ""}'
    return ''.join(f'<link rel="alternate" hreflang="{"zh-Hant" if k == "zh" else k}" href="{u(k)}">\n' for k in have) + f'<link rel="alternate" hreflang="x-default" href="{u("zh")}">'


def curly(s):
    """英文的直撇號換成彎撇號（it's → it’s）；只動字母中間的"""
    return re.sub(r"(?<=[A-Za-z])'(?=[a-z])", '’', s)


def main_js(lang):
    """中文版原樣輸出；其他語言把每個中文字串換成對照表裡的字"""
    src = (SRC / 'main.js').read_text(encoding='utf-8')
    if lang == 'zh':
        return src
    tr, code = load(f'js.{lang}.json'), re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    miss = []

    def sub(m):
        s = m.group(0)
        if s[0] == '/' or not CJK.search(s):
            return s
        if s[1:-1] not in tr:
            miss.append(s)
            return s
        return s[0] + tr[s[1:-1]] + s[-1]
    out = re.sub(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|/(?:\[[^\]\n]*\]|[^/\\\n*]|\\.)+/[gimu]*', sub, code)
    assert not miss, ('對照表少了', miss)
    return out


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
text = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
dump = lambda o: json.dumps(o, ensure_ascii=False).replace('<', '\\u003c').replace('&', '\\u0026')
assets = ROOT / 'assets' / 'tools'


def make(lang):
    G = LG[lang]
    url = SITE + G['path'] + '/'
    data = load(f'examples.{lang}.json')
    page = (SRC / f'page.{lang}.html').read_text(encoding='utf-8')
    sentence = lambda l: f"{l[0]}{G['sep']}{data['tones'][l[1]]['ends'][l[2]]}{G.get('stop', '。')}"
    th = ''.join(f'<div><h3>{html.escape(n)}</h3><ul>' + ''.join(f'<li><span>{G["thx"].format(t)}</span><button type="button" class="txt" data-thx="{t}">{G["put"]}</button></li>' for t in L) + '</ul></div>' for n, L in data['thanks'])
    ex = ''
    for i, s in enumerate(data['scenes']):
        lis = ''.join(f'<li>{html.escape(sentence(l))} <button type="button" class="txt" data-use="{s["id"]}:{n}">{G["use"]}</button></li>' for n, l in enumerate(s['lines']))
        ex += f'<details class="scn" id="ex-{s["id"]}"{" open" if i == 0 else ""}><summary>{s["h"]}</summary><p class="bl">{s.get("ask") or s["bless"][0] + s["bless"][1]}</p><ol>{lis}</ol></details>\n'
    sx = ''.join(f'<a href="/{G["path"]}/{s["slug"]}/" data-cta="related" data-cta-type="tool">{s["h1"]}</a>' for s in ALL[lang])
    faq = re.search(r'<section class="sec faq".*?</section>', page, re.S).group(0)
    qa = [(text(q), text(a)) for q, a in re.findall(r'<summary>(.*?)</summary><p>(.*?)</p>', faq, re.S)]
    steps = re.findall(r'<li><strong>(.*?)</strong>(.*?)</li>', re.search(r'<ol class="steps">.*?</ol>', page, re.S).group(0), re.S)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', '@id': url + '#app', 'name': G['name'], 'alternateName': 'Yoshuku: Future Diary', 'url': url,
         'applicationCategory': 'LifestyleApplication', 'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript', 'inLanguage': G['html'],
         'description': G['desc'],
         'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': G['cur']}, 'isAccessibleForFree': True,
         'author': {'@type': 'Person', 'name': 'Zoe', 'url': 'https://knittinghiyori.com/'}},
        {'@type': 'HowTo', 'name': G['how'], 'totalTime': 'PT3M',
         'step': [{'@type': 'HowToStep', 'position': n, 'name': text(a).rstrip('。.'), 'text': text(b)} for n, (a, b) in enumerate(steps, 1)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': G['hub'][0], 'item': SITE + G['hub'][1]},
            {'@type': 'ListItem', 'position': 2, 'name': G['name'], 'item': url}]}]}
    js = main_js(lang)
    if lang == 'en':
        js = curly(js)
    (assets / G['js']).write_text(js, encoding='utf-8')
    ver = hashlib.sha1((SRC / 'style.css').read_bytes() + js.encode()).hexdigest()[:10]
    for k, v in {'URL': url, 'VER': ver, 'EXAMPLES': ex, 'SCENES': sx, 'KNOT': KNOT, 'THANKS': th, 'LD': dump(ld),
                 'DATA': dump({'url': url, **G['js_data'], 'tones': data['tones'], 'scenes': data['scenes'], 'bless': data['bless'], 'knot': K})}.items():
        page = page.replace('{{' + k + '}}', v)
    assert '{{' not in page
    if lang == 'en':
        page = curly(page)
    page = page.replace(f'<link rel="canonical" href="{url}">', f'<link rel="canonical" href="{url}">\n{alternates()}')
    page = re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', page)
    out = ROOT / G['path']
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(page, encoding='utf-8')
    print('ok', G['path'], len(qa), 'FAQ', len(steps), 'steps')


shutil.copyfile(SRC / 'style.css', assets / 'yoshuku.css')
for _l in LG:
    make(_l)
