"""工具頁產生器：把 _src/<工具>/ 的原始檔組成中／英／日三個網址。
由 build.py 呼叫，不用單獨執行。

_src/<工具>/ 需要的檔案：
  meta.json   網址、三語標題與描述、相關工具、延伸閱讀
  top.html    工具上半部（標題、說明、操作區），中文
              （有 top.zh.html／top.en.html／top.ja.html 就直接用各語言那一份，不經 i18n.json 翻譯；
               適合文字大多寫在 HTML 裡的工具，例：顏文字）
              data-tx="屬性:鍵;屬性:鍵" 換任意屬性；__L__ 換成語言尾碼（中文空白、其他 -en／-ja／-ko）
  art.zh.html／art.en.html／art.ja.html   教學與 FAQ（各語言各一份；<!--AD--> 是廣告位置）
  install.html  收藏＆分享區（放在頁面最下面），中文
  tail.html   浮動按鈕、對話框等，中文
  i18n.json   工具介面的英日翻譯（data-t／data-tp／data-ta 對應的字串）
  style.css、main.js
  snapshot.<lang>.html（可選）  main.js 畫好的符號，由 static_snapshot.py 產生，不要手改

meta.json 可選欄位（沒寫就用旅費分帳的預設值）：
  "root"           外框代號，產生 <div id="<root>-app" class="<root> k-tool">（預設 "ts"）
  "aff_var"        聯盟連結放進哪個 window 變數（預設 "<ROOT>_AFF"，例 TS_AFF、BS_AFF）
  "app_category"   JSON-LD applicationCategory（預設 "TravelApplication"）
  "i18n_fixes"     執行時才填、沒有 data-t 的字：{"選擇器": "i18n 鍵"}
  "langs"          先做哪幾種語言（可加 "ko"、"es"、"th"、"id"，這四種只有個別工具頁、沒有總覽頁；預設三語都做；例 ["zh"]，只有一種語言時不放 hreflang 與語言切換）
  "more_h"         相關工具區的標題（{"zh": "…"}，預設「旅行時也用得到」）
  "pwa"            true 時支援離線與加入主畫面：複製 manifest.webmanifest、sw.js 到 /<slug>/，
                   並在 <head> 放 head.html（放在其他外部程式前面）
"""
import json, html, re, shutil, datetime, hashlib
from urllib.parse import quote
from bs4 import BeautifulSoup
import cheer

SHELL = {
  'zh': dict(tools='小工具', more_l='More tools', more_h='旅行時也用得到', blog_l='From the blog', blog_h='編織日和部落格・延伸閱讀',
             blog_note='', blog_more='看更多部落格文章', hub_l='All tools', hub_t='看全部 {n} 個免費小工具', hub_s='分帳、比價、QR Code、顏文字，一頁找齊。',
             games_l='Games', games_t='休息一下：邊玩邊學日文', games_s='ひより花店：選假名、學花語、練羅馬拼音。', go='前往 →',
             keep_l='Save & share', updated='更新', ui_ok='', ui_zh='', ad='廣告', crumb='麵包屑導覽'),
  'en': dict(tools='Tools', more_l='More tools', more_h='Also handy for your trip', blog_l='From the blog', blog_h='Further reading on knittinghiyori',
             blog_note='Blog articles are written in Traditional Chinese.', blog_more='More articles on the blog', hub_l='All tools', hub_t='See all {n} free tools', hub_s='Bill splitting, price comparisons, QR codes, kaomoji and more.',
             games_l='Games', games_t='Take a break: learn Japanese with mini games', games_s='Hiyori Flower Shop: kana, flower names and romaji typing.', go='Open →',
             keep_l='Save & share', updated='Updated', ui_ok='English inside', ui_zh='Chinese UI', ad='Advertisement', crumb='Breadcrumb'),
  'ja': dict(tools='ツール', more_l='More tools', more_h='旅行で役立つほかのツール', blog_l='From the blog', blog_h='ブログ「編織日和」の関連記事',
             blog_note='ブログ記事は繁体字中国語で書かれています。', blog_more='ブログの記事をもっと見る', hub_l='All tools', hub_t='無料ツール全{n}種類を見る', hub_s='割り勘・料金比較・QRコード・顔文字などを1ページに。',
             games_l='Games', games_t='ひと休み：ゲームで日本語をまなぶ', games_s='ひより花店：かな選び・花言葉・ローマ字タイピング。', go='開く →',
             keep_l='Save & share', updated='更新', ui_ok='日本語対応', ui_zh='中国語UI', ad='広告', crumb='パンくずリスト'),
  'ko': dict(tools='도구', more_l='More tools', more_h='함께 쓰면 좋은 도구', blog_l='From the blog', blog_h='블로그 관련 글',
             blog_note='블로그 글은 중국어(번체)로 쓰여 있습니다.', blog_more='블로그 글 더 보기', hub_l='All tools', hub_t='무료 도구 {n}개 모두 보기', hub_s='더치페이, 가격 비교, QR 코드, 카오모지까지 한곳에 (영어 페이지).',
             games_l='Games', games_t='잠깐 쉬어가기: 게임으로 배우는 일본어', games_s='히요리 꽃집: 가나, 꽃말, 로마자 타이핑.', go='열기 →',
             keep_l='Save & share', updated='업데이트', ui_ok='영어', ui_zh='중국어', ad='광고', crumb='Breadcrumb'),
  'es': dict(tools='Herramientas', more_l='More tools', more_h='Otras herramientas útiles', blog_l='From the blog', blog_h='Artículos del blog',
             blog_note='Los artículos del blog están en chino tradicional.', blog_more='Ver más artículos del blog', hub_l='All tools', hub_t='Ver las {n} herramientas gratis', hub_s='Dividir gastos, comparar precios, códigos QR y más (en inglés).',
             games_l='Games', games_t='Un descanso: aprende japonés jugando', games_s='La florería de Hiyori: kana, nombres de flores y romaji.', go='Abrir →',
             keep_l='Guardar y compartir', updated='Actualizado', ui_ok='En inglés', ui_zh='En chino', ad='Publicidad', crumb='Breadcrumb'),
  'th': dict(tools='เครื่องมือ', more_l='More tools', more_h='เครื่องมืออื่นที่น่าลอง', blog_l='From the blog', blog_h='บทความในบล็อก',
             blog_note='บทความในบล็อกเป็นภาษาจีนตัวเต็ม', blog_more='ดูบทความอื่นในบล็อก', hub_l='All tools', hub_t='ดูเครื่องมือฟรีทั้งหมด {n} อย่าง', hub_s='หารค่าใช้จ่าย เทียบราคา ทำ QR Code และอื่นๆ (หน้าภาษาอังกฤษ)',
             games_l='Games', games_t='พักสักหน่อย เล่นเกมเรียนภาษาญี่ปุ่น', games_s='ร้านดอกไม้ฮิโยริ: คานะ ชื่อดอกไม้ และโรมาจิ', go='เปิด →',
             keep_l='Save & share', updated='อัปเดต', ui_ok='ภาษาอังกฤษ', ui_zh='ภาษาจีน', ad='โฆษณา', crumb='Breadcrumb'),
  'id': dict(tools='Alat', more_l='More tools', more_h='Alat lain yang berguna', blog_l='From the blog', blog_h='Artikel di blog',
             blog_note='Artikel blog ditulis dalam bahasa Mandarin tradisional.', blog_more='Lihat artikel lain di blog', hub_l='All tools', hub_t='Lihat {n} alat gratis', hub_s='Patungan, bandingkan harga, bikin QR code, dan lainnya (dalam bahasa Inggris).',
             games_l='Games', games_t='Istirahat dulu: belajar bahasa Jepang lewat game', games_s='Toko bunga Hiyori: kana, nama bunga, dan romaji.', go='Buka →',
             keep_l='Save & share', updated='Diperbarui', ui_ok='Bahasa Inggris', ui_zh='Bahasa Mandarin', ad='Iklan', crumb='Breadcrumb'),
}
LANG_NAME = {'zh': '中', 'en': 'EN', 'ja': '日', 'ko': '한', 'es': 'ES', 'th': 'ไทย', 'id': 'ID'}


CLARITY = r'''<script>(function(c,l,a,r,i,t,y){if(!/(^|\.)knittinghiyori\.com$/.test(location.hostname))return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","zwkk7wkdvq");</script>'''


def _frag(s):
    return BeautifulSoup(s, 'html.parser')


def translate(fragment, lang, I18N, fixes=None):
    """把 data-t／data-tp／data-ta 換成該語言的字串（中文維持原樣）。"""
    if lang == 'zh':
        return fragment
    d = I18N[lang]
    soup = _frag(fragment)
    for el in soup.select('[data-t]'):
        k = el['data-t']
        if k in d:
            el.clear()
            el.append(_frag(d[k]))
    for el in soup.select('[data-tp]'):
        if el['data-tp'] in d:
            el['placeholder'] = d[el['data-tp']]
    for el in soup.select('[data-ta]'):
        if el['data-ta'] in d:
            el['aria-label'] = d[el['data-ta']]
    for el in soup.select('[data-tx]'):
        for pair in el['data-tx'].split(';'):
            attr, k = pair.split(':')
            if k in d:
                el[attr] = d[k]
    # 執行時才填入、沒有 data-t 的幾個預設字
    for sel, k in (fixes or {}).items():
        el = soup.select_one(sel)
        if el is not None and k and k in d:
            el.string = d[k]
    h4 = soup.select_one('#ts-h4')
    if h4 is not None and 'recoH' in d:
        h4.clear()
        h4.append(_frag(html.escape(d['recoH']).replace('{x}', '<span id="ts-dest">' + html.escape(d['destAny']) + '</span>')))
    return str(soup)


def faq_and_howto(art):
    soup = _frag(art)
    faq = [(d.summary.get_text(' ', strip=True), d.find('div').get_text(' ', strip=True)) for d in soup.find_all('details')]
    steps = []
    ol = soup.find('ol')
    if ol:
        for i, li in enumerate(ol.find_all('li', recursive=False)):
            st = li.find('strong')
            name = st.get_text(strip=True).rstrip('：:').strip() if st else ''
            if st:
                st.extract()
            steps.append({'@type': 'HowToStep', 'position': i + 1, 'name': name, 'text': li.get_text(' ', strip=True)})
    return faq, steps


def snapshot_key(src, lang):
    """快照對應的內容指紋：main.js 或 top 改過，指紋就不同。"""
    return hashlib.sha1((src / 'main.js').read_bytes() + (src / f'top.{lang}.html').read_bytes()).hexdigest()[:12]


CTL = re.compile(r'(<div class="ctl">).*(</div>\s*</div>\s*)$', re.S)


def with_snapshot(src, lang, top):
    """符號由 main.js 畫的工具：把畫好的結果（snapshot.<lang>.html）寫進原始碼，搜尋引擎不用跑程式也讀得到。
    main.js 或 top 改過、快照還沒重做時，退回原本的寫法並提醒（頁面照常能用）。"""
    f = src / f'snapshot.{lang}.html'
    if not f.exists():
        return top
    key, body = f.read_text(encoding='utf-8').split('\n', 1)
    if key != f'<!--{snapshot_key(src, lang)}-->':
        print(f'⚠ {src.name} {lang}：符號快照過期，請跑 python3 _src/static_snapshot.py 再 build（這次先不放快照）')
        return top
    out, n = CTL.subn(lambda m: m[1] + body.strip() + m[2], top)
    assert n == 1, f'{src.name} {lang}：top 的結構和預期不同'
    return out


def build_all(B):
    """B 是 build.py 模組本身（共用設定、圖示、hub 的語言設定）。回傳 sitemap 用的網址群組。"""
    groups = []
    for t in B.DATA:
        if not t.get('src'):
            continue
        groups.append(build_tool(B, t))
    return groups


def build_tool(B, tool):
    src = B.ROOT / '_src' / tool['src']
    M = json.loads((src / 'meta.json').read_text(encoding='utf-8'))
    I18N = json.loads((src / 'i18n.json').read_text(encoding='utf-8'))
    slug = M['slug']
    want = M.get('langs', B.ORDER)
    paths = {l: (B.LANGS[l]['path'] + slug + '/') for l in B.LANGS if l in B.ORDER or l in want}
    asset_dir = B.ROOT / 'assets' / 'tools'
    asset_dir.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src / 'style.css', asset_dir / f'{tool["src"]}.css')
    shutil.copyfile(src / 'main.js', asset_dir / f'{tool["src"]}.js')
    parts = {k: (src / f'{k}.html').read_text(encoding='utf-8') for k in ('top', 'install', 'tail') if (src / f'{k}.html').exists()}
    # 應援句共用句庫（_src/_shared/cheer-phrases.json），見 cheer.py
    if 'top' in parts:
        parts['top'] = cheer.apply(B.ROOT, M, parts['top'], I18N)
    ROOTID = M.get('root', 'ts')
    AFF_VAR = M.get('aff_var', ROOTID.upper() + '_AFF')
    FIX = M.get('i18n_fixes', {'#ts-dlg-t': 'dlgNew', '#ts-eall': 'selAll', '#ts-fab-l': 'fabNone'})
    n_tools = len(B.DATA)
    order = [l for l in B.LANGS if l in want]
    # 離線工具會把檔案存在手機裡，版本號改用內容指紋，同一天改兩次也會更新
    ver = B.VER
    if M.get('pwa'):
        ver = hashlib.sha1((src / 'style.css').read_bytes() + (src / 'main.js').read_bytes() + (B.ROOT / 'assets/site.css').read_bytes()).hexdigest()[:10]
    by_id = {t['id']: t for t in B.DATA}

    for lang in order:
        L, H, S = M['lang'][lang], B.LANGS[lang], SHELL[lang]
        canonical = B.SITE + paths[lang]
        art = (src / f'art.{lang}.html').read_text(encoding='utf-8')
        faq, steps = faq_and_howto(art)
        ad = (f'<aside class="kh-ad-wrap" aria-label="{S["ad"]}"><div class="kh-ad"><p class="kh-ad-l">{S["ad"]}</p>'
              f'<ins class="adsbygoogle" style="display:block" data-ad-client="{B.ADS_CLIENT}" data-ad-slot="{B.ADS_SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins>'
              f'<script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script></div></aside>')
        art = art.replace('<!--AD-->', ad)
        top_lang = src / f'top.{lang}.html'
        top = top_lang.read_text(encoding='utf-8') if top_lang.exists() else translate(parts['top'], lang, I18N, FIX)
        top = with_snapshot(src, lang, top)
        install = translate(parts['install'], lang, I18N, FIX)
        install = install.replace(quote(M['old_url'], safe=''), quote(canonical, safe=''))
        tail = translate(parts['tail'], lang, I18N, FIX)
        suffix = '' if lang == 'zh' else '-' + lang
        art, top, install, tail = (x.replace('__L__', suffix) for x in (art, top, install, tail))
        hub = H.get('hub', H['path'])

        # 相關工具
        cards = ''
        for rid in M['related']:
            r = by_id.get(rid)
            if not r:
                continue
            rl = lang
            tag = ''
            if lang != 'zh':
                rl = lang if lang in B.ORDER or lang in (r.get('alt') or {}) else 'en'
                native = rl in r.get('ui', []) or rl in (r.get('alt') or {})
                tag = f'<em class="ok">{S["ui_ok"]}</em>' if native else f'<em>{S["ui_zh"]}</em>'
            cards += (f'<a class="k-card" href="{B.E(B.url_for(r, rl))}" data-cta="related" data-cta-type="tool">'
                      f'<svg viewBox="0 0 24 24" aria-hidden="true">{B.ICONS.get(rid, "")}</svg>'
                      f'<span><b>{B.E(B.names(r, lang)[0])}</b><small>{B.E(B.names(r, lang)[1])}</small>{tag}</span></a>')
        blog = ''.join(f'<li><a href="{B.E(b["url"])}" data-cta="blog_read" data-cta-type="article">{B.E(b[lang])}</a></li>' for b in M['blog'])
        blog += f'<li><a href="{B.BLOG}" data-cta="blog_home" data-cta-type="article">{S["blog_more"]}</a></li>'
        note = f'<p class="k-note">{S["blog_note"]}</p>' if S['blog_note'] else ''
        cat_name = H['cats'][M['cat']]
        more = f'''<div class="art k-more">
<section class="card"><p class="k-lbl">{S["more_l"]}</p><h2 class="k-h">{M.get("more_h", {}).get(lang, S["more_h"])}</h2><div class="k-cards">{cards}</div></section>
<section class="card"><p class="k-lbl">{S["blog_l"]}</p><h2 class="k-h">{S["blog_h"]}</h2><ul class="k-blog">{blog}</ul>{note}</section>
<div class="k-duo">
<a class="k-big hub" href="{hub}" data-cta="back_hub" data-cta-type="tool"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><circle cx="17.25" cy="17.25" r="3.75"/></svg><span class="k-lbl">{S["hub_l"]}</span><b>{S["hub_t"].format(n=n_tools)}</b><small>{S["hub_s"]}</small><span class="go">{S["go"]}</span></a>
<a class="k-big games" href="{B.GAMES}" data-cta="games_hub" data-cta-type="game"><svg viewBox="0 0 48 48" aria-hidden="true">{B.FLOWER}</svg><span class="k-lbl">{S["games_l"]}</span><b>{S["games_t"]}</b><small>{S["games_s"]}</small><span class="go">{S["go"]}</span></a>
</div>
</div>'''
        keep = f'<div class="art k-keep"><p class="k-lbl" style="margin:0">{S["keep_l"]}</p>{install}</div>'

        # 結構化資料
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'WebApplication', '@id': canonical + '#app', 'name': L['name'], 'url': canonical,
             'applicationCategory': M.get('app_category', 'TravelApplication'), 'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript',
             'inLanguage': H['html_lang'], 'description': L['app_desc'], 'featureList': L['features'],
             'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'isAccessibleForFree': True,
             'dateModified': datetime.date.today().isoformat(),
             'author': {'@type': 'Person', 'name': 'Zoe', 'url': B.BLOG},
             'isPartOf': {'@type': 'WebSite', 'name': 'knittinghiyori tools', 'url': B.SITE + '/'}},
            {'@type': 'HowTo', 'name': L['howto'], 'totalTime': 'PT2M', 'step': steps},
            {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]},
            {'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': S['tools'], 'item': B.SITE + hub},
                {'@type': 'ListItem', 'position': 2, 'name': cat_name, 'item': B.SITE + hub + '#index'},
                {'@type': 'ListItem', 'position': 3, 'name': L['name'], 'item': canonical}]},
        ]}
        alts = langs = ''
        if len(order) > 1:
            alts = ''.join(f'<link rel="alternate" hreflang="{B.LANGS[l]["hreflang"]}" href="{B.SITE}{paths[l]}">' for l in order)
            alts += f'<link rel="alternate" hreflang="x-default" href="{B.SITE}{paths["zh"]}">'
            langs = ''.join(
                f'<a href="{paths[l]}" hreflang="{B.LANGS[l]["hreflang"]}" lang="{B.LANGS[l]["html_lang"]}"' + (' aria-current="page"' if l == lang else '') + f'>{LANG_NAME[l]}</a>'
                for l in order)
            langs = '<nav class="k-langs" aria-label="Language">' + langs + '</nav>'
        head_extra = (src / 'head.html').read_text(encoding='utf-8').strip().replace('__PATH__', paths[lang]).replace('__SHORT__', L.get('short', L['name'])) + '\n' if M.get('pwa') else ''
        cfg = {'TS_PAGE_LANG': lang, 'TS_PATHS': paths, AFF_VAR: M.get('aff', {}), 'TS_BASE': M.get('base', {}).get(lang, 'TWD')}
        cfg_js = ''.join(f'window.{k}={json.dumps(v, ensure_ascii=False)};' for k, v in cfg.items())
        # 會顯示朋友名字、金額這類私人內容的工具，在 meta.json 設 "no_clarity": true，頁面就不載入 Clarity（它會錄畫面）
        clarity = '' if M.get('no_clarity') else CLARITY + '\n'
        page = f'''<!doctype html>
<html lang="{H["html_lang"]}">
<head>
<meta charset="utf-8">
{head_extra}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{B.E(L["title"])}</title>
<meta name="description" content="{B.E(L["desc"])}">
<link rel="canonical" href="{canonical}">
{alts}
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="knittinghiyori tools">
<meta property="og:title" content="{B.E(L["title"])}">
<meta property="og:description" content="{B.E(L["desc"])}">
<meta property="og:url" content="{canonical}">
<meta property="og:locale" content="{H["og_locale"]}">
{B.og_tags(f"/assets/og/{tool['id']}-{lang}{B.og_ver(M, lang)}.png", L["name"], lang)}
<meta name="author" content="Zoe">
{B.ICON_LINKS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/assets/tools/{tool["src"]}.css?v={ver}">
<link rel="stylesheet" href="/assets/site.css?v={ver}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
{clarity}<script async src="https://www.googletagmanager.com/gtag/js?id={B.GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("set",{{content_group:"tool",tool_id:"{M["tool_id"]}",page_lang:"{H["ga_lang"]}",page_title:"{M["page_title"]}"}});gtag("config","{B.GA_ID}");</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<meta name="spec-version" content="{B.SPEC}">
</head>
<body>
<div class="k-wrap">{B.tool_head(lang, tool["id"], L["name"], langs)}</div>
<main class="k-wrap">
<div id="{ROOTID}-app" class="{ROOTID} k-tool" lang="{H["html_lang"]}">
{top}
<div class="art">
{art}
</div>
{more}
{keep}
{tail}
</div>
</main>
<footer class="k-foot"><div class="k-wrap">
<nav><a href="{hub}" data-cta="footer_hub" data-cta-type="tool">{S["hub_t"].format(n=n_tools)}</a><a href="{B.BLOG}" data-cta="footer_blog" data-cta-type="article">{H["back"]}</a><a href="{B.GAMES}" data-cta="footer_games" data-cta-type="game">{H["games"]}</a><a href="{B.PRIVACY}">{H["privacy"]}</a></nav>
<p class="kh-legal">{H["legal"]}<a href="{B.PRIVACY}">{H["privacy"]}</a></p>
<p class="k-copy">© {B.YEAR} knittinghiyori · Zoe</p>
</div><p class="k-word" aria-hidden="true">knitting<i>hiyori</i></p></footer>
<script>{cfg_js}</script>
<script src="/assets/tools/{tool["src"]}.js?v={ver}" defer></script>
<script>/* 換語言時保留 # 後面的帳本 */document.querySelectorAll('.k-langs a').forEach(function(a){{a.addEventListener('click',function(){{if(location.hash)a.href=a.getAttribute('href').split('#')[0]+location.hash;if(window.hyTool)window.hyTool.event('lang_switch',{{source:'header',from_lang:'{H["ga_lang"]}'}})}})}});</script>
</body>
</html>
'''
        out = B.ROOT / paths[lang].strip('/') / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(B.vignette(page), encoding='utf-8')
        if M.get('pwa'):
            mf = json.loads((src / 'manifest.webmanifest').read_text(encoding='utf-8').replace('__PATH__', paths[lang]))
            mf.update(name=L.get('pwa_name', L['name']), short_name=L.get('short', L['name']), lang=H['html_lang'])
            (out.parent / 'manifest.webmanifest').write_text(json.dumps(mf, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
            sw = (src / 'sw.js').read_text(encoding='utf-8')
            (out.parent / 'sw.js').write_text(sw.replace('__VER__', ver).replace('__PATH__', paths[lang]).replace('__LANG__', lang), encoding='utf-8')
    return {'paths': {l: paths[l] for l in order}}
