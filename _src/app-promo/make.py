#!/usr/bin/env python3
"""產生 /app-promotion-sites/。改網站資料改 sites.py，改頁面文字改這裡：
python3 _src/app-promo/make.py → python3 build.py"""
import html, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from sites import SITES, CHECKED
ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = 'https://tools.knittinghiyori.com'
SLUG = 'app-promotion-sites'
URL = f'{SITE}/{SLUG}/'
V = '6'  # 改 css／js 時加 1，避免快取
NV = ' data-google-vignette="false"'
E = html.escape
TITLE = 'App 做好了去哪裡宣傳？台灣、國外投稿網站篩選工具'
DESC = '用 AI 做好 App，接下來去哪裡找使用者？勾選平台和語言，從 Threads、免費資源網路社群、Product Hunt、9to5Mac 等管道挑出適合你的，算出最晚送件日，還能記錄每款 App 送過哪些網站。'
H1 = 'App 宣傳網站篩選工具'
OS = dict(ios='iPhone', android='Android', web='網頁版', mac='Mac')
LANG = dict(any='語言不限', en='要有英文', ja='要有日文', zh='要有中文')
COST = dict(free='免費', wait='免費，但有條件', paid='要付費', ask='費用要問')
ONLY = dict(game='只收遊戲', dev='只收開發者工具', oss='只收開放原始碼')


def plain(h):
    return html.unescape(re.sub(r'<[^>]+>', '', h))


def ld(d):
    return '<script type="application/ld+json">\n' + json.dumps({'@context': 'https://schema.org', **d}, ensure_ascii=False) + '\n</script>\n'


def lead_text(s):
    if s.get('fixed'):
        return s['fixed']
    if s['lead'] is None:
        return '上架後再送'
    if s['id'] == 'ph':
        return '上架前 7 天先註冊帳號'
    if s['id'] == 'uneed':
        return '上架前 50 天先排隊'
    return f'上架 {s["lead"]} 天前送' if s['lead'] else '上架當週'


def row(s):
    if s['group'] == 'official':
        num = '<b class="off">官方</b><small>商店</small>'
    elif s['rank']:
        num = f'<b>{s["rank"]:,}</b><small>全球排名</small>'
    else:
        num = '<b class="off">榜外</b><small>小型網站</small>'
    tags = [COST[s['cost']], s['effort']] + ([LANG[s['lang']]] if s['lang'] not in ('zh', 'any') else []) + ([ONLY[s['only']]] if s.get('only') else []) + ['、'.join(OS[o] for o in s['os'].split())]
    pick = '<span class="pick">小站首選</span>' if s.get('pick') else ''
    warn = '' if s.get('sure', True) else '<p class="unsure">這一站的官方規則我們沒有直接讀到，送出前請自己再看一次。</p>'
    ai = f'<p class="ai"><b>用 AI 做的作品：</b>{E(s["ai"])}</p>' if s.get('ai') else ''
    rest = ''.join(f'<li>{E(w)}</li>' for w in s['watch'][1:])
    more = f'<details class="mw" data-faq="site_{s["id"]}"><summary>還有 {len(s["watch"]) - 1} 件要注意</summary><ul class="watch">{rest}</ul></details>' if rest else ''
    return f'''<li class="site" id="s-{s['id']}" data-id="{s['id']}" data-group="{s['group']}" data-os="{s['os']}" data-lang="{s['lang']}" data-only="{s.get('only', '')}" data-cost="{s['cost']}" data-lead="{'' if s['lead'] is None else s['lead']}" data-fixed="{1 if s.get('fixed') else ''}" data-pri="{s['pri']}" data-effort="{s['effort']}">
<div class="rank">{num}</div>
<div class="info"><h3>{E(s['name'])}{pick}</h3><p class="tags">{'<i>·</i>'.join(E(t) for t in tags)}</p>
<p class="when" data-default="{lead_text(s)}">{lead_text(s)}</p>
<p>{E(s['good'])}</p><p class="fit"><b>適合：</b>{E(s['fit'])}</p>{ai}
<p class="must"><b>先注意：</b>{E(s['watch'][0])}</p>{more}{warn}
<a class="go" href="{E(s['url'])}" target="_blank" rel="noopener" data-cta="site_{s['id']}" data-cta-type="other"{NV}>{s.get('go', '看投稿規則')}<span class="sr">：{E(s['name'])}</span></a>
<label class="done"><input type="checkbox" data-done="{s['id']}" autocomplete="off"><span>我已經送了<span class="sr">：{E(s['name'])}</span></span><small></small></label></div></li>'''


def group(g, title, note):
    rows = sorted((s for s in SITES if s['group'] == g), key=lambda s: (not s.get('pick'), s['rank'] or 9**9) if g == 'small' else (s['pri'],) if g == 'tw' else (s['rank'] or 0,))
    return f'<section class="grp" data-g="{g}"><h2>{title}</h2><p class="rm-note">{note}</p><ol class="sites">{"".join(row(s) for s in rows)}</ol></section>'


def checks(name, items, kind='checkbox', on=()):
    return ''.join(f'<label class="chip"><input type="{kind}" name="{name}" value="{v}"{" checked" if v in on else ""}><span>{t}</span></label>' for v, t in items)


STEPS = [
 ('先確認別人打得開', '用另一支手機或無痕視窗，從頭走一次。網頁版如果還是 xxx.vercel.app 這種免費網址，國外有些網站不收，可以先買一個自己的網域。'),
 ('趕在上架前送商店精選', 'Apple 抓上架前 3 週，Google Play 的新 App 抓上架前 8 週。已經上架也沒關係，Apple 可以等下次大更新再提名。'),
 ('先在台灣發，再改給國外', '中文回饋最快，先照留言把問題修好，再準備英文版送 Product Hunt、9to5Mac。國外網站通常只有一次讓人記住的機會。'),
 ('每一站換一段開頭', 'Threads 適合講開發過程，PTT 的人想知道你解決什麼問題，媒體想要故事和圖片。不要同一段文字到處貼，發完留下來回留言。'),
 ('記下哪一站真的帶人來', '在網址後面加上來源記號（叫做 UTM），就看得出下載的人從哪裡來。沒效果的站，下次就不用再花時間。'),
]
FAQ = [
 ('q_first', '第一次做 App，要從哪裡開始宣傳？', '先從 Threads（脆）開始，寫你為什麼做這個 App、解決了什麼麻煩，再放一段操作畫面。接著向免費資源網路社群自薦。這兩個都不用英文，也不用花錢。之後再看板規，到 PTT 的 iOS 板或手機遊戲板發文。'),
 ('q_ai', '用 AI 寫的 App 會被拒絕嗎？', '大多數網站不管你用什麼工具寫，看的是成品。vibecoding.tw 專門收 AI 做的作品；Indie App Catalog 接受用 AI 開發，但不收看得出沒用心的作品；Hacker News 請大家不要發快速產生的作品。介紹時多講你為什麼做、改了哪些地方。'),
 ('q_web', '只有網頁版，還沒上架商店，可以宣傳嗎？', '可以。上面的「App 在哪裡用」勾網頁版，就會列出收網頁工具的地方。要注意有些國外網站不收免費網址，要先有自己的網域。'),
 ('q_en', '只有中文版，要不要為了宣傳做英文版？', '不用急。先用中文版收集台灣使用者的意見，確定有人想用，再做英文版。到時候請熟悉英文的人看過介紹文，不要只靠翻譯。'),
 ('q_vote', '可以請朋友幫忙按讚投票嗎？', 'Product Hunt、Hacker News 和 Peerlist 都明文禁止拉票，Product Hunt 可能會把發表下架。可以請大家去試用、留言說真心話。'),
 ('q_bulk', '一次幫你登記 100 個網站的服務值得買嗎？', '我們不建議一開始就買。很多小網站的讀者也是開發者，換到的多半是網址連結，不一定有人下載。先自己送 3 到 5 個適合的，看數據再決定。'),
 ('q_rank', '人氣排名是怎麼來的？', f'用 Tranco 的全球網站排名，數字越小越多人用，查核日是 {CHECKED}。它算的是整個網站，不是投稿區。台灣網站的讀者集中在台灣，全球排名會比較後面，不代表對你沒用。'),
 ('q_apps', '我有好幾款 App，可以分開記錄嗎？', '可以。按「新增一款」，每款 App 會各自記住條件、上架日和送過的網站，點名稱就能切換。'),
 ('q_data', '我填的 App 名稱和紀錄會傳出去嗎？', '不會傳給我們。App 名稱、條件、上架日和送出紀錄，都只存在你這台裝置的瀏覽器裡，換手機或清除瀏覽資料就看不到，所以記得下載備份。我們只統計工具有沒有人用、哪些網站被點或被標成已送出。'),
]


def lcard(u, t, d, ty):
    return f'<a class="lcard" href="{u}" data-cta="related" data-cta-type="{ty}"{NV}><span class="t">{t}</span><span class="d">{d}</span></a>'


tw = sum(s['group'] == 'tw' for s in SITES)
h = f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NTc5OTI2.js?t=579926";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{URL}">
<meta property="og:locale" content="zh_TW">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=Instrument+Serif&amp;display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&amp;text=%E7%B7%A8&amp;display=swap">
<link rel="stylesheet" href="/assets/tools/app-promo.css?v={V}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());
gtag("set",{{content_group:"tool",tool_id:"app_promo",page_lang:"zh-Hant",page_title:"tools|工具|App 宣傳網站篩選|台灣國外投稿管道"}});
gtag("config","G-ZQZHTYTRMQ");</script>
'''
h += ld({'@type': 'WebApplication', 'name': H1, 'url': URL, 'applicationCategory': 'DeveloperApplication', 'operatingSystem': 'Web', 'inLanguage': 'zh-Hant-TW', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'featureList': ['依平台、語言、類型、預算篩選台灣與國外宣傳管道', '新手先做的 3 個建議', '最晚送件日試算', '產生請 AI 寫介紹文的提示詞', '複製投稿清單', '多款 App 分開記錄送出進度'], 'author': {'@type': 'Organization', 'name': '編織日和', 'url': 'https://knittinghiyori.com/'}})
h += ld({'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate([('小工具', SITE + '/'), ('工作與行銷', SITE + '/'), (H1, URL)], 1)]})
h += ld({'@type': 'HowTo', 'name': '第一次宣傳 App 的順序', 'inLanguage': 'zh-Hant-TW', 'step': [{'@type': 'HowToStep', 'name': a, 'text': b} for a, b in STEPS]})
h += ld({'@type': 'FAQPage', 'inLanguage': 'zh-Hant-TW', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for _, q, a in FAQ]})
h += f'''</head>
<body>
<div class="k-wrap">
<header class="k-head"></header><nav class="k-crumb"></nav>
<main>
<div class="k-hero"><div class="k-col">
<h1>{H1}</h1>
<p class="k-lede">用 AI 把 App 做出來了，接下來去哪裡找使用者？勾選條件，看台灣和國外哪些地方收你的 App。</p>
</div></div>
<div class="k-col">
<form id="f" class="panel" autocomplete="off">
<div class="apps"><p class="lab" id="appsLab">我的 App <small>每款分開記錄</small></p><div class="chips" id="apps" role="group" aria-labelledby="appsLab"></div>
<div class="nm"><label for="name">這款 App 的名稱</label><input type="text" id="name" maxlength="30" placeholder="例如：我的記帳 App"><button type="button" class="ghost" id="del" hidden>刪除這款</button></div></div>
<div class="two">
<fieldset><legend>App 在哪裡用 <small>可以複選</small></legend><div class="chips">{checks('os', OS.items(), on=('ios',))}</div></fieldset>
<fieldset><legend>App 有哪些語言 <small>可以複選</small></legend><div class="chips">{checks('lang', [('zh', '中文'), ('en', '英文'), ('ja', '日文')], on=('zh', 'en'))}</div></fieldset>
<fieldset><legend>符合的才勾</legend><div class="chips">{checks('only', [('game', '是遊戲'), ('dev', '給工程師用的工具'), ('oss', '程式碼公開')])}</div></fieldset>
<fieldset><legend>預算</legend><div class="chips">{checks('cost', [('free', '只要免費的'), ('any', '付費也可以')], 'radio', ('free',))}</div></fieldset>
</div>
<div class="date"><label for="day">預計上架日 <small>還沒決定可以不填</small></label><input type="date" id="day"></div>
</form>
<div class="sum"><p id="sum" role="status">全部 {len(SITES)} 個管道，台灣有 {tw} 個。</p></div>
<div class="first" id="first" hidden><h2 id="firstT">先做這 3 個</h2><p class="rm-note">依你勾的條件，挑好上手、比較不花時間的。</p><ol id="firstList"></ol></div>
<div class="btns tools"><button type="button" class="dark" id="prompt">複製提示詞，請 AI 寫介紹文</button><button type="button" id="copy">複製投稿清單</button></div>
<p class="rm-note">提示詞會帶上你選到的網站和規則，貼到 Claude、ChatGPT 就能用。寫完自己讀過，再親手送出。</p>
<details class="bk"><summary>備份我的紀錄</summary><p>紀錄只存在這台裝置的瀏覽器。清除瀏覽資料會消失，iPhone 的 Safari 太久沒打開這一頁，也可能自動清掉。換手機或換電腦時，用備份檔就能搬過去。</p><div class="btns"><button type="button" id="save">下載備份</button><button type="button" id="load">用備份還原</button></div><input type="file" id="file" accept=".json,application/json" hidden></details>
<p class="note" id="none" hidden>沒有符合的網站。多勾一種平台或語言試試看。</p>
{group('official', '先送商店官方', '看到的人本來就在找 App，而且最容易錯過時間。')}
{group('tw', '台灣先發', '用中文就能送，回饋也最快。從好上手的開始排。')}
{group('big', '國外人氣網站', '全球排名前 5 萬名，數字越小越多人用。')}
<button type="button" class="more" id="more" hidden aria-expanded="false" aria-controls="small"></button>
<div id="small">{group('small', '國外小網站', '人少，但讀者就是喜歡獨立 App 或新產品的人。有餘力再送。')}</div>
<p class="rm-note src">規則與價格查核日：{CHECKED}，請以各網站當天顯示的為準。排名來源：<a href="https://tranco-list.eu/" target="_blank" rel="noopener"{NV}>Tranco</a>，2026/12/25 名單，算的是整個網站，Hacker News 用的是 ycombinator.com。這些連結都不是聯盟連結，也沒有網站付費上榜。</p>
</div>

<section><div class="k-col"><h2>第一次宣傳 App，照這個順序做</h2><ol class="steps">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in STEPS)}</ol></div></section>
<aside class="kh-ad-wrap" aria-label="廣告" style="margin-block:150px"><div class="kh-ad">
<p class="kh-ad-l">廣告</p>
<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="3114811513" data-ad-format="auto" data-full-width-responsive="true"></ins>
<script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script>
</div></aside>
<section><div class="k-col"><h2>常見問題</h2>{''.join(f'<details data-faq="{i}"><summary>{q}</summary><p>{a}</p></details>' for i, q, a in FAQ)}</div></section>
<section><div class="k-col"><h2>接著看</h2><div class="cards">{lcard('https://knittinghiyori.com/apps/', '編織日和的 App', '我們自己做、已經上架的 App', 'article')}{lcard('https://knittinghiyori.com/tools/utm-link-builder-wordpress/', 'UTM 產生器', '分清楚下載的人是從哪一站來的', 'tool')}</div></div></section>
<section><div class="k-col bigcards">
<a class="bigcard" href="{SITE}/" data-cta="back_hub" data-cta-type="tool"{NV}><span class="t">看全部小工具</span><span class="d">旅行、學習、排版，全部免費</span></a>
<a class="bigcard alt" href="https://games.knittinghiyori.com/" data-cta="games_hub" data-cta-type="game"{NV}><span class="t">去玩小遊戲</span><span class="d">音感、日文和程式的互動練習</span></a>
</div></section>
<section><div class="k-col"><h2>傳給也在做 App 的朋友</h2><div class="btns">
<button class="ghost" type="button" id="btnShareLine">傳到 LINE</button><button class="ghost" type="button" id="btnShareNative">分享給朋友</button><button class="ghost" type="button" id="btnCopyUrl">複製網址</button>
</div></div></section>
</main>
<footer class="k-foot"><div class="k-col"><nav aria-label="頁尾">
<a href="{SITE}/" data-cta="footer_tools" data-cta-type="tool"{NV}>工具總覽</a>
<a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article"{NV}>編織日和部落格</a>
<a href="https://games.knittinghiyori.com/" data-cta="footer_games" data-cta-type="game"{NV}>小遊戲</a>
</nav><p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。<a href="https://knittinghiyori.com/privacy-policy/"{NV}>隱私權政策</a></p></div></footer>
</div>
<script src="/assets/tools/app-promo.js?v={V}" defer></script>
</body>
</html>
'''
(ROOT / SLUG).mkdir(exist_ok=True)
(ROOT / SLUG / 'index.html').write_text(h, encoding='utf-8')
print('ok', len(SITES), '個管道')
