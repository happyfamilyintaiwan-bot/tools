#!/usr/bin/env python3
"""手沖新手計時器：page.html＋main.js → /pour-over-timer/index.html。
改完跑：python3 _src/pour-over/make_page.py ，再跑 python3 build.py（頁首、版本標記由 build 套上）。"""
import json, pathlib, re, html
from urllib.parse import quote
HERE = pathlib.Path(__file__).parent
URL = 'https://tools.knittinghiyori.com/pour-over-timer/'
page = (HERE / 'page.html').read_text(encoding='utf-8')
js = (HERE / 'main.js').read_text(encoding='utf-8')
assert chr(38) not in js, 'main.js 出現和號字元（core §3-1）'
strip = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s))
faq = [(strip(q), strip(a)) for q, a in re.findall(r'<summary>(.*?)</summary><p>(.*?)</p>', page)]
steps = [('選器具和幾杯', '選 V60 或法式濾壓壺，再選 1 杯或 2 杯，畫面會列出要準備的咖啡粉和熱水。'), ('跟著畫面倒水', '按開始沖，倒數 3 秒後照著「倒到幾克」倒水，時間到會提醒你下一步。'), ('說說喝起來怎麼樣', '選太酸、剛好或太苦，會得到一個下一杯的調整方法。')]
org = {'@type': 'Organization', 'name': '編織日和', 'url': 'https://knittinghiyori.com/'}
ld = {'@context': 'https://schema.org', '@graph': [
  {'@type': 'WebApplication', 'name': '手沖新手計時器', 'url': URL, 'applicationCategory': 'LifestyleApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant-TW', 'description': '給手沖新手的線上計時器：V60 與法式濾壓壺一步一步帶著倒水，沖完依口味給下一杯的調整方法。', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'publisher': org},
  {'@type': 'HowTo', 'name': '第一次手沖咖啡怎麼沖', 'inLanguage': 'zh-Hant-TW', 'step': [{'@type': 'HowToStep', 'position': i, 'name': n, 'text': t} for i, (n, t) in enumerate(steps, 1)]},
  {'@type': 'FAQPage', 'inLanguage': 'zh-Hant-TW', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]},
  {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': '小工具', 'item': 'https://tools.knittinghiyori.com/'}, {'@type': 'ListItem', 'position': 2, 'name': '手沖新手計時器', 'item': URL}]}]}
# 襯線字只載入用到的字：標題、選項、提示句、按鈕
serif = ''.join(strip(x) for x in re.findall(r'<h[123][^>]*>.*?</h[123]>|<label class="opt">.*?</label>|<button[^>]*>.*?</button>|class="do"[^>]*>.*?</p>', page)) + ''.join(re.findall(r'"([^"\n]*[\u4e00-\u9fff][^"\n]*)"', js))
chars = ''.join(sorted(set(serif) | set('0123456789g：，。？／')))
out = page.replace('%%FONT%%', quote(chars)).replace('%%LD%%', json.dumps(ld, ensure_ascii=False, separators=(',', ':'))).replace('%%JS%%', js.strip())
assert '%%' not in out
dst = HERE.parent.parent / 'pour-over-timer' / 'index.html'
dst.parent.mkdir(exist_ok=True)
dst.write_text(out, encoding='utf-8')
print('OK', dst, len(out), 'FAQ', len(faq))
