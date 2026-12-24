#!/usr/bin/env python3
"""產生 /yarn-color-palette/index.html（毛線配色產生器，中英日三語）。
改內容：改 content.py（文字）、這個檔（版面）、style.css 或 main.js → python3 _src/yarn-palette/make_page.py && python3 build.py
教學與 FAQ 只寫一次，畫面文字和 JSON-LD 共用同一份（core §7：逐字一致）。"""
import html, json, pathlib, re, sys
sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT))
import build as B

from content import T

SLUG, TID = 'yarn-color-palette', 'yarn_palette'
FONT = {  # 標題字體；中日文只載標題用到的字（build.py 的 fix_serif_subset 會補齊）
 'zh': ('family=Noto+Serif+TC:wght@600;900&amp;display=swap&amp;text=0123456789', ''),
 'en': ('', ':root{--serif-zh:"Instrument Serif",Georgia,serif;--sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}h1,h2,h3{letter-spacing:0}h1,.sec-h h2{font-weight:400 !important}h1{font-size:clamp(44px,8vw,84px) !important}.sec-h h2{font-size:clamp(30px,4.5vw,42px) !important}\n'),
 'ja': ('family=Noto+Serif+JP:wght@600;900&amp;display=swap&amp;text=0123456789', ':root{--serif-zh:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;--sans:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP","Yu Gothic",Meiryo,sans-serif}h1{word-break:keep-all;overflow-wrap:anywhere}\n'),
}

E = html.escape
src = (ROOT / 'handwriting-before-after' / 'index.html').read_text(encoding='utf-8')
base = re.search(r'<style>\n(:root\{.*?)</style>\n</head>', src, re.S).group(1)
a, b = base.index('/* 工具區 */'), base.index('/* 內容區 */')
keep = ''.join(l + '\n' for l in base[a:b].split('\n') if re.match(r'(\.tool\{|\.step-h|\.ctrl section|label\.lb|\.btn|\.check|\.actions|\.toast)', l))
css = base[:a] + keep + base[b:] + (HERE / 'style.css').read_text(encoding='utf-8')
css = css.replace('@media (prefers-reduced-motion:reduce){*{transition:none !important;animation:none !important}}\n', '') + '@media (prefers-reduced-motion:reduce){*{transition:none !important;animation:none !important}}\n'

V = 'data-google-vignette="false"'
tools = {t['id']: t for t in B.DATA}


def js(o):
    t = json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    assert chr(38) not in t and '<' not in t, '文字不能有和號或 <'
    return t



def shell(lang, X, slug, tid, ga_title, tool, script, extra=''):
    """整頁外框：head、JSON-LD、教學、FAQ、相關工具、頁尾。knit-chart 也用這一份。"""
    H, SLUG, TID = B.LANGS[lang], slug, tid
    path = H['path'] + SLUG + '/'
    url, hub, NAME = B.SITE + path, H['path'], X['name']
    alts = ''.join(f'<link rel="alternate" hreflang="{B.LANGS[l]["hreflang"]}" href="{B.SITE}{B.LANGS[l]["path"]}{SLUG}/">\n' for l in T) + f'<link rel="alternate" hreflang="x-default" href="{B.SITE}/{SLUG}/">\n'
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': NAME, 'url': url, 'applicationCategory': 'DesignApplication', 'operatingSystem': 'Any', 'inLanguage': H['html_lang'], 'description': X['app'],
         'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'publisher': {'@type': 'Organization', 'name': '編織日和', 'url': B.BLOG}},
        {'@type': 'HowTo', 'name': X['how_h'], 'inLanguage': H['html_lang'], 'step': [{'@type': 'HowToStep', 'position': i, 'name': n, 'text': t} for i, (n, t) in enumerate(X['how'], 1)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': t}} for _, q, t in X['faq']]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate([(X['crumbs'][0], B.BLOG), (X['crumbs'][1], B.SITE + hub), (NAME, url)], 1)]}]}
    how = ''.join(f'<li><span class="n">{i:02d}</span><h3>{E(n)}</h3><p>{E(t)}</p></li>\n' for i, (n, t) in enumerate(X['how'], 1))
    faq = ''.join(f'<details data-q="{k}"><summary>{E(q)}</summary><p>{E(t)}</p></details>\n' for k, q, t in X['faq'])
    tbl = ''.join(f'<tr><th scope="row">{n}</th><td>{c}</td><td>{t}</td></tr>\n' for n, c, t in X['table'])
    rel = ''.join(f'<a class="card" href="{B.url_for(tools[i], lang)}" data-cta="related" data-cta-type="tool" data-option="{i}" {V}><span class="mono">{tools[i]["cats"][0]}</span><b>{E(tools[i][lang][0])}</b><span class="d">{E(d)}</span></a>\n' for i, d in X['rel'])
    blog = ''.join(f'<a class="card" href="{B.BLOG}{s}/" data-cta="blog_read" data-cta-type="article" {V}><b>{E(n)}</b><span class="d">{E(d)}</span></a>\n' for s, n, d in X['blog'])
    if blog:
        blog = f'''  <section class="sec">
    <div class="sec-h"><h2>{X['blog_h']}</h2></div>
    <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
{blog}    </div>
  </section>

'''
    line = f'<button type="button" class="btn" id="s-line">{X["share_b"][1]}</button>\n      ' if X['share_b'][1] else ''
    serif = f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{FONT[lang][0]}">\n' if FONT[lang][0] else ''
    page = f'''<!doctype html>
<html lang="{H["html_lang"]}" data-ga="{H["ga_lang"]}">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="{B.DRIVE}";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(X["title"])}</title>
<meta name="description" content="{E(X["desc"])}">
<link rel="canonical" href="{url}">
{alts}<meta property="og:type" content="website">
<meta property="og:site_name" content="{X["og_site"]}">
<meta property="og:title" content="{E(X["og_title"])}">
<meta property="og:description" content="{E(X["og_desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{H["og_locale"]}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
{serif}<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id={B.GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());
gtag("set",{{content_group:"tool",tool_id:"{TID}",page_lang:"{H["ga_lang"]}",page_title:"{ga_title}"}});
(function(){{var dbg=/[?]hy_debug=1/.test(location.search);if(dbg){{gtag("config","{B.GA_ID}",{{debug_mode:true}})}}else{{gtag("config","{B.GA_ID}")}}}})();</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(",", ":"))}</script>
<meta name="spec-version" content="{B.SPEC}">
<style>
{css.replace("@media (prefers-reduced-motion", extra + FONT[lang][1] + "@media (prefers-reduced-motion", 1)}</style>
</head>
<body>

<main>
<div class="wrap">
  <!--k-head:start-->
<!--k-head:end-->

  <div class="hero">
    <h1>{X["h1"]}</h1>
    <p class="lede">{X["lede"]}</p>
  </div>

{tool}  <section class="sec" id="how">
    <div class="sec-h"><h2>{X["how_h"]}</h2></div>
    <ol class="steps">
{how}    </ol>
  </section>

  <section class="sec" id="table">
    <div class="sec-h"><h2>{X["table_h"]}</h2></div>
    <table class="tbl"><thead><tr>{"".join(f'<th scope="col">{h}</th>' for h in X["table_head"])}</tr></thead><tbody>
{tbl}    </tbody></table>
  </section>

  <aside class="kh-ad-wrap" aria-label="{X["ad"]}"><div class="kh-ad">
  <p class="kh-ad-l">{X["ad"]}</p>
  <ins class="adsbygoogle" style="display:block" data-ad-client="{B.ADS_CLIENT}" data-ad-slot="{B.ADS_SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>try{{(adsbygoogle=window.adsbygoogle||[]).push({{}})}}catch(e){{}}</script>
  </div></aside>

  <section class="sec faq" id="faq">
    <div class="sec-h"><h2>{X["faq_h"]}</h2></div>
{faq}  </section>

  <section class="sec">
    <div class="sec-h"><h2>{X["rel_h"]}</h2></div>
    <div class="cards four">
{rel}    </div>
  </section>

{blog}  <section class="sec">
    <div class="big" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      <a class="t" href="{hub}" data-cta="back_hub" data-cta-type="tool" {V}><b>{X["hub"][0]}</b><span class="d">{X["hub"][1]}</span></a>
      <a style="grid-column:auto;min-height:150px" href="{B.GAMES}" data-cta="games_hub" data-cta-type="game" {V}><b>{X["games"][0]}</b><span class="d">{X["games"][1]}</span></a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>{X["share_h"]}</h2></div>
    <p style="margin:0 0 12px;color:var(--ink2)">{X["share_p"]}</p>
    <div class="share-row">
      <button type="button" class="btn" id="s-native">{X["share_b"][0]}</button>
      {line}<button type="button" class="btn" id="s-copy">{X["share_b"][2]}</button>
    </div>
  </section>
</div>
</main>

<footer>
  <div class="wrap">
    <nav aria-label="{X["foot_l"]}">
      <a href="{hub}" data-cta="footer_hub" data-cta-type="tool" {V}>{X["foot"][0]}</a>
      <a href="{B.GAMES}" data-cta="footer_games" data-cta-type="game" {V}>{X["foot"][1]}</a>
      <a href="{B.BLOG}" data-cta="footer_blog" data-cta-type="article" {V}>{X["foot"][2]}</a>
    </nav>
    <p class="kh-legal">{X["legal"]}<a href="{B.PRIVACY}" {V}>{X["foot"][3]}</a></p>
  </div>
</footer>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
{script}</script>
</body>
</html>
'''
    out = ROOT / path.strip('/') / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding='utf-8')
    print('made', out.relative_to(ROOT))


# ▼ 蝦皮聯盟連結：只改這裡。只放中文頁，每頁最多同時顯示 2 個（一種線＋一種工具）
SHOP = {
    'milkcotton': ['https://s.shopee.tw/3LTQcKUorA', '五股牛奶棉', '做毯子、提袋常用的線'],
    'wool': ['https://s.shopee.tw/1BOw2Poifn', '羊毛線', '適合提花，背面的渡線比較不會滑'],
    'hook': ['https://s.shopee.tw/5LEV0CsrVK', '鉤針組', '鉤祖母方格會用到'],
    'needle': ['https://s.shopee.tw/9pguMaPguY', '輪針組', '圈織、片織都能用'],
}


def shop(lang):
    if lang != 'zh':
        return ''
    a = lambda i, k: (f'<li><a id="{i}" href="{SHOP[k][0]}" target="_blank" rel="sponsored nofollow noopener" data-cta="material_card" data-cta-type="shopee" data-option="{k}" {V}>{SHOP[k][1]}</a><span>{SHOP[k][2]}</span></li>')
    return (f'      <div class="shop" id="shop"><b>配好色了，材料可以這樣找</b><ul>{a("shop-yarn", "wool")}{a("shop-tool", "needle")}</ul>'
            '<p class="sub fine">以上為蝦皮聯盟連結：透過連結購買，我會收到小額回饋，不會影響你的價格。介紹內容和賣家沒有合作或審稿關係。— Zoe</p></div>\n')


def shop_js(lang):
    return f'var SHOP = {js(SHOP)};\n' if lang == 'zh' else ''


def make(lang):
    X, S = T[lang], T[lang]['s']
    url = B.SITE + B.LANGS[lang]['path'] + SLUG + '/'
    # 只帶需要的文字：畫面語言一份，prompt 可選的語言各一份（不含 ui）
    tx = {l: {k: v for k, v in T[l]['js'].items() if l == lang or k != 'ui'} for l in X['prompts']}
    yp = {'url': url, 'short': url.replace('https://', '').rstrip('/'), 'logo': '/icons/logo-knitting-240.webp', 'name': X['name'], 'prompts': X['prompts']}
    tool = f'''  <div class="tool" id="tool">
    <div class="ctrl" id="ctrl">
      <section>
        <h2 class="step-h"><span class="no">01</span>{S["h01"]}</h2>
        <div class="from-photo"><b>{S["fp_h"]}</b><p class="sub">{S["fp_p"]}</p>
          <label class="btn primary photo">{S["photo"]}<input type="file" id="photo" accept="image/*"></label>
          <div id="photo-r" hidden><p class="sub">{S["photo_p"]}</p><div class="pcs" id="photo-c" role="group" aria-label="{S["photo_l"]}"></div></div>
          <a class="own-chart" id="to-photo" href="{B.LANGS[lang]['path']}color-palette-from-photo/#for=yarn" data-cta="color_photo" data-cta-type="tool" data-option="color_palette" {V}>{S["fp_a"]}</a>
          <p class="sub fine">{S["photo_n"]}</p></div>
        <button type="button" class="btn" id="quiz-open">{S["quiz"]}</button>
        <div class="quiz" id="quiz" hidden>
          <div class="quiz-h"><span class="mono" id="q-n"></span><button type="button" class="btn sm" id="quiz-x">{S["quiz_x"]}</button></div>
          <b id="q-t" aria-live="polite"></b>
          <div class="quiz-p"><button type="button" id="q0"><canvas width="320" height="240"></canvas></button><button type="button" id="q1"><canvas width="320" height="240"></canvas></button></div>
        </div>
        <p class="sub">{S["mood_p"]}</p>
        <div class="chips" id="moods" role="group" aria-label="{S["mood_l"]}"></div>
        <p class="sub" style="margin-top:18px">{S["chart_p"]}</p>
        <div class="chart" id="chart" role="group" aria-label="{S["chart_l"]}"></div>
        <p id="favs" aria-live="polite"></p>
        <label class="own"><input type="color" id="own" value="#8da9bd">{S["own"]}</label>
      </section>
      <section>
        <h2 class="step-h"><span class="no">02</span>{S["h02"]}</h2>
        <div class="chips" id="works" role="group" aria-label="{S["works_l"]}"></div>
      </section>
      <section>
        <h2 class="step-h"><span class="no">03</span>{S["h03"]}</h2>
        <div class="chips" id="patterns" role="group" aria-label="{S["pat_l"]}"></div>
        <p style="margin:6px 0 0"><a class="own-chart" id="to-chart" href="{B.LANGS[lang]['path']}knitting-chart-maker/" data-cta="related" data-cta-type="tool" data-option="knit_chart" {V}>{S["to_chart"]}</a></p>
        <p class="sub" style="margin-top:18px">{S["num_p"]}</p>
        <div class="chips" id="nums" role="group" aria-label="{S["num_l"]}"></div>
      </section>
    </div>

    <div class="view">
      <div class="stagebox"><canvas id="stage" width="920" height="920" role="img" aria-label="{S["stage"]}"></canvas></div>
      <div class="stagebar"><span id="cap"></span><button type="button" class="btn sm" id="grey" aria-pressed="false">{S["grey"]}</button></div>
      <p class="note" id="check" role="status"></p>
      <div class="schemes" id="schemes" role="group" aria-label="{S["dir_l"]}"></div>
      <button type="button" class="btn" id="shuffle" style="width:100%">{S["shuffle"]}</button>
      <ul class="sw" id="sw"></ul>
      <label class="total">{S["total_a"]}<input type="number" id="total" min="1" max="9999" inputmode="numeric" placeholder="200">{S["total_b"]}</label>
      <button type="button" class="btn" id="save" aria-pressed="false">{S["save"]}</button>
      <div class="actions"><button type="button" class="btn" id="dl">{S["dl"]}</button><button type="button" class="btn" id="sh">{S["sh"]}</button></div>
{shop(lang)}    </div>

    <div class="saved" id="saved" hidden>
      <h2 class="step-h">{S["saved_h"]}</h2>
      <p class="sub">{S["saved_p"]}</p>
      <ul id="saved-l"></ul>
    </div>

    <div class="pr">
      <h2 class="step-h"><span class="no">04</span>{S["h04"]}</h2>
      <div class="prg">
        <div>
          <div class="row"><p class="lb sub">{S["scene"]}</p><div class="chips" id="scenes" role="group" aria-label="{S["scene"]}"></div></div>
          <div class="row"><p class="lb sub">{S["ratio"]}</p><div class="chips" id="ratios" role="group" aria-label="{S["ratio"]}"></div></div>
          <div class="row"{"" if len(X["prompts"]) > 1 else " hidden"}><p class="lb sub">{S["plang"]}</p><div class="chips" id="langs" role="group" aria-label="{S["plang"]}"></div></div>
          <div class="row"><p class="lb sub">{S["ref"]}</p><div class="chips" id="refs" role="group" aria-label="{S["ref"]}"></div></div>
          <div class="ref-row" id="ref-row"><p class="sub">{S["ref_p"]}</p><button type="button" class="btn" id="ref-dl">{S["ref_dl"]}</button></div>
        </div>
        <div>
          <textarea id="prompt" readonly aria-label="{S["prompt"]}"></textarea>
          <button type="button" class="btn primary" id="copy">{S["copy"]}</button>
        </div>
      </div>
    </div>
  </div>
  <button type="button" class="float" id="float-b" aria-label="{S["float"]}" hidden><canvas id="float" width="220" height="220"></canvas></button>

'''
    script = f'var PL = {js(lang)}, YP = {js(yp)},\nTX = {js(tx)};\n' + shop_js(lang) + (HERE / 'main.js').read_text(encoding='utf-8')
    shell(lang, X, SLUG, TID, 'tools|工具|毛線配色產生器|作品配色預覽與AI圖片指令', tool, script)


if __name__ == '__main__':
    for l in T:
        make(l)
