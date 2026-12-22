#!/usr/bin/env python3
"""產生 /yoshuku-future-diary/index.html。改 page.zh.html、examples.zh.json、style.css、main.js 後：
   python3 _src/yoshuku/make_page.py && python3 build.py"""
import hashlib, html, json, pathlib, re, shutil

SRC = pathlib.Path(__file__).parent
ROOT = SRC.parent.parent
SLUG = 'yoshuku-future-diary'
URL = f'https://tools.knittinghiyori.com/{SLUG}/'

data = json.loads((SRC / 'examples.zh.json').read_text(encoding='utf-8'))
page = (SRC / 'page.zh.html').read_text(encoding='utf-8')
sentence = lambda l: f"{l[0]}，{data['tones'][l[1]]['ends'][l[2]]}。"

ex = ''
for i, s in enumerate(data['scenes']):
    lis = ''.join(f'<li>{html.escape(sentence(l))} <button type="button" class="txt" data-use="{s["id"]}:{n}">用這句</button></li>' for n, l in enumerate(s['lines']))
    ex += f'<details class="scn" id="ex-{s["id"]}"{" open" if i == 0 else ""}><summary>{s["h"]}</summary><ol>{lis}</ol></details>\n'

text = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x)).strip()
faq = re.search(r'<section class="sec faq".*?</section>', page, re.S).group(0)
qa = [(text(q), text(a)) for q, a in re.findall(r'<summary>(.*?)</summary><p>(.*?)</p>', faq, re.S)]
steps = re.findall(r'<li><strong>(.*?)</strong>(.*?)</li>', re.search(r'<ol class="steps">.*?</ol>', page, re.S).group(0), re.S)
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebApplication', '@id': URL + '#app', 'name': '預祝日和', 'alternateName': 'Yoshuku: Future Diary', 'url': URL,
     'applicationCategory': 'LifestyleApplication', 'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript', 'inLanguage': 'zh-Hant-TW',
     'description': '未來日記產生器：選情境、改句子、描寫或下載字帖，睡前寫 10 件感謝。內容只存在你的裝置。',
     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'isAccessibleForFree': True,
     'author': {'@type': 'Person', 'name': 'Zoe', 'url': 'https://knittinghiyori.com/'}},
    {'@type': 'HowTo', 'name': '未來日記怎麼寫', 'totalTime': 'PT3M',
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
for k, v in {'URL': URL, 'VER': ver, 'EXAMPLES': ex, 'LD': dump(ld), 'DATA': dump({'tones': data['tones'], 'scenes': data['scenes']})}.items():
    page = page.replace('{{' + k + '}}', v)
assert '{{' not in page
page = re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', page)
out = ROOT / SLUG
out.mkdir(exist_ok=True)
(out / 'index.html').write_text(page, encoding='utf-8')
print('ok', SLUG, len(qa), 'FAQ', len(steps), 'steps')
