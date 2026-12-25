"""應援句共用句庫：_src/_shared/cheer-phrases.json → 各工具的句子按鈕。
由 tool_pages.py 呼叫。meta.json 有 "cheer" 才會用到。

meta.json 的 "cheer"：
  "style": "led"    手機跑馬燈：top.html 裡的 <!--CHEER:ko-->、<!--CHEER:ja--> 換成按鈕，
                    "ko"／"ja" 列出要用哪幾句（id）、i18n 鍵（k），翻譯由句庫自動產生
  "style": "fsign"  韓文應援牌：<!--CHEER:ko-->、<!--CHEER:ja--> 換成分類好的全部句子
"""
import json, html

NAME_PRE = {'v': '{v} ', 'n': '{n} ', '': ''}
SEP = {'zh': '・', 'ja': '・', 'en': ' · ', 'ko': ' · '}


def load(root):
    return json.loads((root / '_src' / '_shared' / 'cheer-phrases.json').read_text(encoding='utf-8'))


def _e(s):
    return html.escape(s, quote=True)


def _led(lib, M, top, I18N):
    for L in ('ko', 'ja'):
        by = {p['id']: p for p in lib[L]}
        btns = ''
        for c in M['cheer'].get(L, []):
            p, k, tx = by[c['id']], c['k'], c.get('tx', '')
            attrs = f'aria-pressed="false" data-p="{_e(NAME_PRE[p["name"]] + p["t"])}"' + (f' data-tx="data-p:{tx}"' if tx else '') + ' type="button"'
            b = f'<b data-t="{tx}" lang="{L}">' if tx else f'<b lang="{L}">'
            btns += f'<button {attrs}>{b}{_e(p["t"])}</b><small data-t="{k}">{_e(p["zh"])}・{_e(p["rom"])}</small></button>'
            for lang in I18N:
                if 'i18n' in c:
                    I18N[lang][k] = c['i18n'][lang]
                elif lang == L:
                    I18N[lang][k] = ''
                else:
                    I18N[lang][k] = p[lang] + SEP[lang] + p['rom']
        top = top.replace(f'<!--CHEER:{L}-->', btns)
    return top


def _fsign(lib, top):
    """應援牌：依分類列出全部句子。data-p 是放進文字框的樣板，{v}／{n} 由 main.js 換成名字。"""
    cats = lib['cats']
    for L in ('ko', 'ja'):
        groups = {}
        for p in lib[L]:
            groups.setdefault(p['cat'], []).append(p)
        out = ''
        for cat, ps in groups.items():
            out += f'<div class="fs-grp" role="group" aria-label="{_e(cats[cat]["zh"])}"><p class="fs-gl" aria-hidden="true">{_e(cats[cat]["zh"])}</p>'
            for p in ps:
                out += (f'<button type="button" class="fs-p" aria-pressed="false" data-id="{p["id"]}" data-p="{_e(NAME_PRE[p["name"]] + p["t"])}"'
                        f' data-m="{_e(p["zh"])}" data-r="{_e(p["rom"])}"><b lang="{L}">{_e(p["t"])}</b><small>{_e(p["zh"])}</small></button>')
            out += '</div>'
        top = top.replace(f'<!--CHEER:{L}-->', out)
    return top


def apply(root, M, top, I18N):
    """回傳換好句子的 top.html；led 樣式會順便把翻譯寫進 I18N。"""
    if 'cheer' not in M:
        return top
    lib = load(root)
    if M['cheer']['style'] == 'led':
        return _led(lib, M, top, I18N)
    return _fsign(lib, top)
