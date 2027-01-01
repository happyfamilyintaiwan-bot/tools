"""把 main.js 畫好的符號存成 snapshot.<lang>.html，build 時寫進網頁原始碼。

用在大型顏文字（kaomoji）和 IG 特殊符號（ig-symbols）：符號由程式畫，原始碼裡本來沒有，搜尋引擎不容易讀到。
改了這兩個工具的 main.js 或 top.<lang>.html 之後：

  python3 _src/static_snapshot.py     # 需要 playwright（pip install playwright；用電腦裡的 Chrome 也可以）
  python3 build.py

忘了跑也不會壞：build 會提醒，並先用沒有快照的版本。
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from playwright.sync_api import sync_playwright  # noqa: E402
from tool_pages import snapshot_key  # noqa: E402

TOOLS = ['kaomoji', 'ig-symbols']
CLEAN = """()=>{const c=document.querySelector('.ctl');
c.querySelectorAll('button[title],.preview[title]').forEach(e=>e.removeAttribute('title'));
c.querySelectorAll('[aria-current]').forEach(e=>e.removeAttribute('aria-current'));
return c.innerHTML}"""


def launch(p):
    try:
        return p.chromium.launch()
    except Exception:
        return p.chromium.launch(channel='chrome')


def main():
    with sync_playwright() as p:
        b = launch(p)
        for t in TOOLS:
            src = ROOT / '_src' / t
            js = (src / 'main.js').read_text(encoding='utf-8')
            for lang in json.loads((src / 'meta.json').read_text(encoding='utf-8')).get('langs', ['zh', 'en', 'ja']):
                top = (src / f'top.{lang}.html').read_text(encoding='utf-8')
                page = b.new_page()
                page.set_content(f'<!doctype html><meta charset="utf-8"><div id="km-app" class="km">{top}<div id="k-toast"></div></div>')
                page.evaluate(f'window.TS_PAGE_LANG="{lang}"')
                page.add_script_tag(content=js)
                html = page.evaluate(CLEAN)
                page.close()
                (src / f'snapshot.{lang}.html').write_text(f'<!--{snapshot_key(src, lang)}-->\n{html}\n', encoding='utf-8')
                print(t, lang, len(html) // 1024, 'KB')
        b.close()


if __name__ == '__main__':
    main()
