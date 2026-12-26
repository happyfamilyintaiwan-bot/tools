#!/usr/bin/env python3
"""產生 /android-app-testers/（開發者）與 /android-app-testers/join/（測試員）。改文字改這裡：
python3 _src/android-testers/make.py → python3 build.py"""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = 'https://tools.knittinghiyori.com'
BASE = SITE + '/android-app-testers/'
V = '3'  # 改 css／js 時加 1，避免快取
G = 'https://support.google.com/googleplay/android-developer/answer/'
NV = ' data-google-vignette="false"'
E = html.escape


def src(n, t):
    return f'<a href="{G}{n}" target="_blank" rel="noopener"{NV}>{t}</a>'


def plain(h):
    return html.unescape(re.sub(r'<[^>]+>', '', h))


def ld(d):
    return '<script type="application/ld+json">\n' + json.dumps({'@context': 'https://schema.org', **d}, ensure_ascii=False) + '\n</script>\n'


def faq_html(items):
    return ''.join(f'<details data-faq="{i}"><summary>{q}</summary><p>{a}</p></details>' for i, q, a in items)


def page(p):
    url = p['url']
    crumbs = [('小工具', SITE + '/'), ('工作與行銷', SITE + '/'), ('Android 測試員招募工具', BASE)] + ([('搶先試用新 App', url)] if url != BASE else [])
    h = f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NTc5OTI2.js?t=579926";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{p['title']}</title>
<meta name="description" content="{p['desc']}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{p['title']}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="zh_TW">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=Instrument+Serif&amp;display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&amp;text=%E7%B7%A8&amp;display=swap">
<link rel="stylesheet" href="/assets/tools/android-testers.css?v={V}">
<script>/* 管理連結的鑰匙先收起來、從網址拿掉，再載入廣告和統計 */if(location.hash.indexOf("#m=")===0){{window.hyManage=location.hash.slice(3);history.replaceState(null,"",location.pathname+location.search)}}</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>/* 不載入 Clarity（會貼兌換碼）；網址的 # 後面有邀請內容，不送 GA4 */
window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());
gtag("set",{{content_group:"tool",tool_id:"app_testers",page_lang:"zh-Hant",page_title:"{p['ga']}",page_location:location.origin+location.pathname+location.search}});
gtag("config","G-ZQZHTYTRMQ");</script>
'''
    h += ld({'@type': 'WebApplication', 'name': p['h1'], 'url': url, 'applicationCategory': p['cat'], 'operatingSystem': 'Web', 'inLanguage': 'zh-Hant-TW', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'featureList': p['features'], 'author': {'@type': 'Organization', 'name': '編織日和', 'url': 'https://knittinghiyori.com/'}})
    h += ld({'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs, 1)]})
    h += ld({'@type': 'HowTo', 'name': p['howto'], 'inLanguage': 'zh-Hant-TW', 'step': [{'@type': 'HowToStep', 'name': plain(a), 'text': plain(b)} for a, b in p['steps']]})
    h += ld({'@type': 'FAQPage', 'inLanguage': 'zh-Hant-TW', 'mainEntity': [{'@type': 'Question', 'name': plain(q), 'acceptedAnswer': {'@type': 'Answer', 'text': plain(a)}} for _, q, a in p['faq']]})
    dev = url == BASE
    cur = ' aria-current="page"'
    h += f'''</head>
<body>
<div class="k-wrap">
<header class="k-head"></header><nav class="k-crumb"></nav>
<main>
<div class="k-hero"><div class="k-col">
<h1>{p['h1']}</h1>
<p class="k-lede">{p['lede']}</p>
<nav class="swap" aria-label="你是哪一種人"><a href="/android-app-testers/" data-cta="role_dev" data-cta-type="tool"{cur if dev else ''}{NV}>我是開發者，要找測試員</a><a href="/android-app-testers/join/" data-cta="role_tester" data-cta-type="tool"{'' if dev else cur}{NV}>我想試用新 App</a></nav>
</div></div>
{p['body']}
<aside class="kh-ad-wrap" aria-label="廣告" style="margin-block:150px"><div class="kh-ad">
<p class="kh-ad-l">廣告</p>
<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="3114811513" data-ad-format="auto" data-full-width-responsive="true"></ins>
<script>(adsbygoogle=window.adsbygoogle||[]).push({{}});</script>
</div></aside>
<section><div class="k-col"><h2>常見問題</h2>{faq_html(p['faq'])}</div></section>
<section><div class="k-col"><h2>接著看</h2><div class="cards">{p['related']}</div></div></section>
<section><div class="k-col bigcards">
<a class="bigcard" href="{SITE}/" data-cta="back_hub" data-cta-type="tool"{NV}><span class="t">看全部小工具</span><span class="d">旅行、學習、排版，全部免費</span></a>
<a class="bigcard alt" href="https://games.knittinghiyori.com/" data-cta="games_hub" data-cta-type="game"{NV}><span class="t">去玩小遊戲</span><span class="d">音感、日文和程式的互動練習</span></a>
</div></section>
<section><div class="k-col"><h2>{p['share']}</h2><div class="btns">
<button class="ghost" type="button" id="btnShareLine">傳到 LINE</button><button class="ghost" type="button" id="btnShareNative">分享給朋友</button><button class="ghost" type="button" id="btnCopyUrl">複製網址</button>
</div></div></section>
</main>
<footer class="k-foot"><div class="k-col"><nav aria-label="頁尾">
<a href="{SITE}/" data-cta="footer_tools" data-cta-type="tool"{NV}>工具總覽</a>
<a href="https://knittinghiyori.com/" data-cta="footer_blog" data-cta-type="article"{NV}>編織日和部落格</a>
<a href="https://games.knittinghiyori.com/" data-cta="footer_games" data-cta-type="game"{NV}>小遊戲</a>
</nav><p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。<a href="https://knittinghiyori.com/privacy-policy/"{NV}>隱私權政策</a></p></div></footer>
</div>
<script src="/assets/tools/android-testers.js?v={V}" defer></script>
</body>
</html>
'''
    f = ROOT / url.replace(SITE + '/', '') / 'index.html'
    f.write_text(h, encoding='utf-8')


def lcard(u, t, d, ty):
    return f'<a class="lcard" href="{u}" data-cta="related" data-cta-type="{ty}"{NV}><span class="t">{t}</span><span class="d">{d}</span></a>'


def steps_html(st):
    return '<ol class="steps">' + ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in st) + '</ol>'


TERMS = '2026/12/26'
terms = f'''
<section id="terms"><div class="k-col"><h2>刊登約定</h2>
<p>這是一個自助公布欄。開發者自己刊登，測試員自己決定要不要加入。</p>
<h3>不可以刊登</h3>
<ul><li>違法內容，或教人做違法的事</li><li>色情、賭博、毒品、暴力或仇恨內容</li><li>詐騙、高利借貸、保證獲利的投資</li><li>冒用別人的名稱、商標或作品</li><li>惡意程式，或偷偷蒐集個人資料的 App</li><li>其他違背善良風俗的內容</li></ul>
<h3>刊登的人要做到</h3>
<ul><li>這是你自己的 App，或你有權代表它</li><li>寫了什麼回饋就要做到，也不能要求給好評才送</li><li>要先付費才能安裝的話，在介紹裡寫清楚</li><li>不向測試員要密碼、驗證碼或額外的錢</li><li>測試員的 Email 只用在這次測試和上架通知</li></ul>
<h3>編織日和的立場</h3>
<ul><li><b>不審核：</b>系統只確認刊登的人管理這個 Google 群組。App 是誰做的、內容好不好，我們不會事先看過。</li><li><b>不背書：</b>出現在名單上，不代表我們推薦這個 App，也不保證它安全、合法或會兌現回饋。</li><li><b>保留刪除權：</b>我們可以隨時刪除任何一則，也可以拒絕再次刊登，不一定會事先通知或說明理由。</li><li><b>雙方自己負責：</b>開發者和測試員之間的約定、付款和糾紛，由雙方自行處理。</li></ul>
<h3>我們會存什麼</h3>
<p>刊登的內容、日期和同意的約定版本。為了擋洗版，網路位址會先轉成無法直接看出原址的代號，刊登時也會用 Cloudflare 的真人驗證；兩天前的紀錄會在下次有人刊登時清掉；檢舉紀錄跟著那一則刊登保留。測試員加入哪個 App，我們不會收到。</p>
<p class="rm-note">約定版本：{TERMS}</p>
</div></section>
'''


# ---------------- 開發者頁 ----------------
dev_steps = [
    ('開一個 Google 群組', '到 Google 群組建立新群組，拿到 xxx@googlegroups.com。設定改成：網路上任何人都能加入、只有管理員看得到成員、只有成員看得到對話、只有管理員能發文。這樣測試員彼此看不到 Gmail。'),
    ('把群組填進封閉測試', f'在 Play 管理中心的封閉測試，把測試人員改成 Google 群組並填入群組地址，送審後才會生效。第一次發布後，加入連結可能要等幾小時才能用（{src(9845334, "Google 說明")}）。'),
    ('要測內購，就把群組加進授權測試', f'加進去的人購買用內商品不會真的扣款（{src(6062777, "Google 說明")}），可以在測試期間用完整功能。'),
    ('發招募文，附上三個步驟', '順序一定是：加入群組、成為測試人員、下載。沒先加群組，測試連結打不開。目標找 15 到 20 位，留一點退出的空間。'),
    ('14 天裡至少聯絡三次', '加入時寄歡迎信；第 3 天寄關心信，找出還沒打開 App 的人；過一半時再寄一封，附上你已經修好的東西。每次只請大家做一件事，比「有問題再跟我說」更容易收到回覆。'),
    ('整理回饋，申請正式版', f'在資訊主頁按「申請發布正式版」。Google 會問你怎麼測試、收到什麼回饋、改了什麼。審查通常 7 天內，有時更久；互動不足也可能要你再測一段時間（{src(14151465, "Google 說明")}）。'),
    ('上架後先關群組，再寄兌換碼', '先把群組改成「僅限受邀者加入」，再把群組從授權測試拿掉，最後才寄兌換碼。順序反了，新加入的人看得到舊信裡的代碼。'),
]
dev_faq = [
    ('q_list', '放上公開名單要審核嗎？', '不用審核 App。同意刊登約定、確認 Google 群組是你的，就會馬上出現，之後可以自己下架。編織日和不審核，也不為任何 App 背書，並保留隨時刪除的權利。'),
    ('q_edit', '刊登後怎麼修改？別人改得了嗎？', '刊登成功會拿到一個專屬管理連結，打開就能修改內容、更新人數或下架。沒有這個連結的人改不了，所以不要傳給別人，建議先寄一份到自己的信箱。連結弄丟時，用同一個群組再刊登一次，確認過群組是你的，就會拿到新連結，舊的同時失效。'),
    ('q_who', '每個開發者都要找 12 位測試員嗎？', '不是。這項規定適用於 2023 年 11 月 13 日之後建立的個人開發者帳號。這些帳號要先做封閉測試，至少 12 位測試員連續參與 14 天，才能申請正式版。'),
    ('q_reset', '測試中途有人退出，14 天要重算嗎？', '官方的條件是：申請當下，至少有 12 位測試員在過去 14 天都持續參與。所以人數掉到 12 以下就可能要等補進來的人也滿 14 天。多找幾位最保險，實際進度以 Play 管理中心顯示的為準。'),
    ('q_internal', '內部測試或公開測試的人算不算？', '這項規定要求的是封閉測試。公開測試要等拿到正式版權限後才能開；內部測試可以先用來抓問題，但不能代替封閉測試。'),
    ('q_paid', '付費下載的 App，測試員要先付錢嗎？', '封閉測試要。Google 說明寫明，公開和封閉測試的測試員都要購買付費 App，只有內部測試可以免費安裝。要先改成免費之前請小心：App 一旦提供免費下載，就不能再改回付費。'),
    ('q_review', '可以請測試員給五星，再送兌換碼嗎？', '不可以。Google Play 禁止用獎勵交換評分或評論。兌換碼要送給所有測滿的人，不管他說好話還是壞話；請大家評分的信也要和送兌換碼的信分開寄。'),
    ('q_code', '兌換碼一次可以發幾組？', '付費 App 和一次性商品合計，每個 App 每季最多 500 組，活動最長一年。送 12 到 20 位測試員很夠用。一次性商品要先在 App 裡做好應用程式內促銷的串接，建議自己先兌換 1 組，隔 3 天確認完整版還在，再寄給大家。'),
    ('q_swap', '可以和其他開發者互相測試嗎？', '很多人這樣做，但互測的人不一定是你的使用者，裝了可能就不再打開。Google 會看測試的互動程度，所以建議以真的會用這個 App 的人為主，互測只用來補人數。'),
    ('q_data', '我填的內容和兌換碼會傳到哪裡？', '產生文案和兌換碼信時，都只在你的瀏覽器處理。兌換碼的頁面不放廣告和統計，也不會儲存，重新整理就不見。只有刊登到公開名單時，App 介紹、群組和回饋內容才會送到我們的伺服器並公開。'),
]
rows = [
    ('免費下載，App 內買斷', '上架後送一次性商品的兌換碼；測試期間用授權測試免費解鎖', '一次性商品的代碼，每季合計最多 500 組'),
    ('付費下載', '上架後送付費 App 的兌換碼', '封閉測試的人要先買才能裝。先找願意買的人，或考慮改成免費下載加買斷'),
    ('訂閱制', '送 3 到 90 天免費期', '到期會開始收費，信裡要寫清楚怎麼取消'),
    ('完全免費', '感謝名單、許願一個功能、搶先用新版本', '放名字之前先問過本人'),
]
letters = [
    ('social', '社群招募文', '貼 Threads、Facebook 或社團。先看社團規定能不能貼。'),
    ('dm', '私訊朋友', '一對一傳，最容易成功。'),
    ('en', '英文招募文', '貼國外的測試社群。方括號那一句請自己用英文補上。'),
    ('welcome', '歡迎信', '從 Google 群組寄，一封就會寄給所有成員。'),
    ('day3', '第 3 天', '最重要的一封。早點找出沒打開的人，還來得及補人。'),
    ('mid', '第 8 天', '重點是讓大家看到你真的有改。'),
    ('done', '第 15 天', '兩題的回答，剛好可以整理進正式版申請。'),
    ('launch', '上架通知', '商店頁打得開之後再寄。'),
]
form = '''
<section style="border-top:0;padding-top:8px"><div class="k-col">
<p style="margin-bottom:14px">還沒有 Google 群組？<a href="#group-guide" data-google-vignette="false">先看 7 個步驟</a></p>
<p class="note" id="mngMsg" role="status" hidden style="margin-bottom:14px;scroll-margin-top:12px"></p>
<div class="ticket"><div class="ticket-top"><h2 style="font-size:19px;margin:0">做一份招募包</h2></div><div class="ticket-body">
<form id="aptForm" novalidate>
<div class="grid">
<div class="field"><label for="fName">App 名稱 <small>必填</small></label><input required id="fName" maxlength="40" autocomplete="off" aria-describedby="aptErr"></div>
<div class="field"><label for="fHave">後台顯示已加入幾位</label><input id="fHave" type="number" inputmode="numeric" min="0" max="500" value="0"></div>
<div class="field full"><label for="fPkg">套件名稱或測試連結 <small>必填</small></label><input required id="fPkg" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="com.example.app"></div>
<div class="field full"><label for="fGroup">Google 群組網址或地址 <small>必填</small></label><input required id="fGroup" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="my-app-testers@googlegroups.com"></div>
</div>
<fieldset style="margin-top:16px"><legend>給測試員的回饋</legend>
<label class="ck"><input type="checkbox" name="rw" value="trial" checked>測試期間免費用完整功能</label>
<label class="ck"><input type="checkbox" name="rw" value="code" checked>測滿 14 天，上架後送完整版兌換碼</label>
<div class="field" id="qtyBox" style="max-width:180px;margin:0 0 6px 32px"><label for="fQty">準備幾組</label><input id="fQty" type="number" inputmode="numeric" min="1" max="500" value="20"></div>
<label class="ck"><input type="checkbox" name="rw" value="sub">測滿 14 天，上架後送訂閱免費期</label>
<label class="ck"><input type="checkbox" name="rw" value="thanks">名字放進感謝名單</label>
<label class="ck"><input type="checkbox" name="rw" value="wish">可以許願一個功能</label>
</fieldset>
<details id="more"><summary>多寫一點，比較多人願意幫忙（可不填）</summary>
<div class="grid" style="margin-top:12px">
<div class="field"><label for="fTag">一句話介紹 <small>幫誰做什麼</small></label><input id="fTag" maxlength="80" autocomplete="off" placeholder="例：聽一個音，說出它的名字"></div>
<div class="field"><label for="fCat">分類</label><select id="fCat"><option value="game">遊戲</option><option value="learn">學習</option><option value="life">生活</option><option value="health">健康運動</option><option value="work">工作效率</option><option value="create">影音創作</option><option value="travel">旅行交通</option><option value="other" selected>其他</option></select></div>
<div class="field full"><label for="fWhy">我為什麼做這個 App <small>可不填，寫了比較多人願意幫忙</small></label><input id="fWhy" maxlength="100" autocomplete="off" placeholder="例：我學琴時總是聽不出音，想做一個每天練 3 分鐘的工具"></div>
<div class="field"><label for="fOs">最低 Android 版本 <small>可不填</small></label><input id="fOs" maxlength="20" autocomplete="off" placeholder="7.0"></div>
<div class="field"><label for="fUntil">招募到哪一天 <small>可不填</small></label><input id="fUntil" type="date"></div>
</div>
<fieldset style="margin-top:16px"><legend>想請測試員做的三件小事 <small>沒填會用灰字的內容</small></legend>
<div class="stack">
<div class="field"><label for="fT1">第 1 天</label><input id="fT1" maxlength="50" autocomplete="off" placeholder="打開 App，照平常的習慣用 3 分鐘"></div>
<div class="field"><label for="fT2">第 5 天</label><input id="fT2" maxlength="50" autocomplete="off" placeholder="再打開一次，試一個還沒用過的功能"></div>
<div class="field"><label for="fT3">第 10 天</label><input id="fT3" maxlength="50" autocomplete="off" placeholder="告訴開發者一個最想改的地方"></div>
</div></fieldset>
</details>
<p class="err" id="aptErr" role="alert"></p>
<button class="primary" type="submit">產生邀請頁和 8 份文案</button>
</form></div></div>
<div class="out stack" id="aptOut" hidden>
<h2>你的邀請頁</h2>
<p class="rm-note">一個網址就有介紹、回饋和三個加入步驟，直接傳給想找的人。</p>
<p class="url" id="inviteUrl"></p>
<div class="btns"><button type="button" id="copyInvite">複製邀請頁網址</button><a class="btn" id="inviteOpen" target="_blank" rel="noopener" data-google-vignette="false">打開來看看</a></div>
<h2>放上公開名單</h2>
<p>按下刊登，想試用新 App 的人馬上就看得到，並且自己加入測試。沒填招募日期會刊登 30 天，最長 60 天，隨時可以自己修改或下架。</p>
<p class="rm-note">名單會顯示還差幾位，記得有空回來更新人數。</p>
<div class="agree"><p><b>刊登前先說好：</b>不刊登違法、色情、賭博、詐騙或冒用別人的 App；不用回饋換好評；不向測試員要密碼或驗證碼。</p>
<p>編織日和不審核、不為任何 App 背書，並保留隨時刪除的權利。</p>
<p><a href="#terms" data-google-vignette="false">看完整的刊登約定</a></p>
<label class="ck"><input type="checkbox" id="agree">我有權刊登這個 App，也同意刊登約定</label></div>
<div class="hp" aria-hidden="true"><label for="website">請留空</label><input id="website" tabindex="-1" autocomplete="off"></div>
<p class="err" id="postErr" role="alert"></p>
<div class="note" id="curBox" hidden>你正在修改「<b id="curName"></b>」。<button class="ghost" type="button" id="newPost" style="margin-top:8px">改成刊登另一個 App</button></div>
<div class="btns"><button type="button" class="primary" id="postBtn" style="margin-top:0">下一步：確認群組是你的</button></div>
<div class="agree" id="proof" hidden><p><b>證明群組是你的，約 1 分鐘</b></p>
<p>測試員加入群組後，管理員會看到他們的 Gmail，所以要先確認群組不是別人冒用的。</p>
<ol><li>複製這組確認碼：<p class="url" id="proofCode"></p><button class="ghost" type="button" id="proofCopy">複製確認碼</button></li>
<li><a id="proofLink" target="_blank" rel="noopener" data-google-vignette="false">打開群組設定</a>，貼進「群組說明」並儲存。</li>
<li>回到這裡按下面的按鈕。刊登後就可以把確認碼刪掉。</li></ol>
<div id="human"></div>
<p class="err" id="proofErr" role="alert"></p>
<div class="btns"><button type="button" class="primary" id="proofBtn" style="margin-top:0">我貼好了，確認並刊登</button></div></div>
<div class="note" id="postDone" hidden><span id="postMsg" role="status"></span> <a href="/android-app-testers/join/" data-google-vignette="false">去名單看看</a></div>
<h2>招募文和通知信</h2>
<div class="chips" role="group" aria-label="選一份文案">''' + ''.join(f'<button type="button" data-letter="{i}" data-tip="{t}" aria-pressed="{"true" if i == "social" else "false"}">{n}</button>' for i, n, t in letters) + f'''</div>
<p class="rm-note" id="letterTip">{letters[0][2]}</p>
<textarea id="letter" rows="14" readonly aria-label="文案內容"></textarea>
<div class="btns"><button type="button" id="copyLetter">複製這一份</button></div>
</div>
</div></section>
<section id="myPosts" hidden><div class="k-col"><h2>我刊登的 App</h2><ul class="mine" id="myPostList"></ul><p class="rm-note">拿著管理連結的人都能修改和下架，請留給自己，不要當成邀請頁傳出去。</p></div></section>
<section id="days"><div class="k-col">
<h2>湊滿了嗎？最快哪天能申請？</h2>
<div class="grid"><div class="field"><label for="cNow">後台顯示已加入幾位</label><input id="cNow" type="number" inputmode="numeric" min="0" max="99" value="0"></div>
<div class="field"><label for="cStart">第 12 位加入的日期</label><input id="cStart" type="date"></div></div>
<div class="seats" id="seats" role="img" aria-label="12 個名額"></div>
<p id="seatMsg" aria-live="polite"></p>
<div id="dateBox" hidden><table><tbody id="dates"></tbody></table></div>
</div></section>
<section id="codesec"><div class="k-col">
<h2>把兌換碼變成一封信</h2>
<p>上架後，把 Play 管理中心下載的兌換碼整份貼上，每組會變成點了就能兌換的連結。這個工具獨立一頁，不放廣告和流量統計，也不能連到外部網站。</p>
<div class="btns"><a class="btn" href="/android-app-testers/codes/" data-google-vignette="false">打開兌換碼信工具</a></div>
</div></section>
'''
dev_body = form + f'''
<section id="group-guide"><div class="k-col"><h2>用 Google 群組找測試員的 7 個步驟</h2>
<p>用電子郵件名單，要先收集每個人的 Gmail 再手動加進後台。用 Google 群組，對方自己按加入就好，之後還能一封信通知所有人。</p>
{steps_html(dev_steps)}</div></section>
<section><div class="k-col"><h2>要給測試員什麼回饋？</h2>
<p>測試員付出的是 14 天和一個手機位置。最有感的回饋，是他本來就想要的東西：你的 App 完整版。先看你怎麼收費：</p>
<div class="tw"><table><thead><tr><th>收費方式</th><th>適合的回饋</th><th>要注意</th></tr></thead><tbody>{''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows)}</tbody></table></div>
<p>除了東西，還有兩件事很值得做，而且不用錢：</p>
<ul><li>修好問題後，寫信跟回報的人說「你說的那個修好了」。</li><li>上架那天第一個通知他們，再對外宣布。</li></ul>
<p class="note">回饋要送給所有測滿的人，不能拿來換好評。{src(9898684, "Google Play 的評分政策")}禁止用獎勵交換評分或評論。代碼數量與期限的規定在{src(6321495, "促銷活動說明")}。</p>
</div></section>
<section><div class="k-col"><h2>實際例子：絕對音感養成所</h2>
<p>我們主打一次買斷的音感練習 App，就是用這套方法在 Google Play 上架的。</p>
<table><tbody>
<tr><td class="num">11/18</td><td><b>封閉測試開放</b><small>原本用電子郵件名單，每個人都要先給 Gmail。當天改成 Google 群組，讓大家自己加入。</small></td></tr>
<tr><td class="num">11/23</td><td><b>湊滿 12 位</b><small>前一天在網頁版遊戲和介紹頁放了加入步驟，並說清楚測滿 14 天送完整版兌換碼。</small></td></tr>
<tr><td class="num">12/6</td><td><b>測試期間更新一版</b><small>測試員到 Google Play 按更新就好，不用重裝，也不影響 14 天。</small></td></tr>
<tr><td class="num">12/9</td><td><b>拿到正式版權限</b><small>滿 14 天後送出申請。</small></td></tr>
<tr><td class="num">12/12</td><td><b>正式上架，寄出兌換碼</b><small>先關閉群組加入、拿掉授權測試，再用一封群組信通知上架和送兌換碼。</small></td></tr>
</tbody></table>
<p><b>可以直接學的兩件事：</b>一開始就用 Google 群組，第一篇招募文就寫明測滿 14 天送什麼。</p>
<div class="btns"><a class="btn" href="https://knittinghiyori.com/apps/absolute-pitch/" data-cta="case_app" data-cta-type="article"{NV}>看這個 App</a></div>
<p class="rm-note">規定查核日：2026/12/25。Google 可能調整，請以 Play 管理中心顯示的為準。</p>
</div></section>
''' + terms
page(dict(url=BASE, title='Google Play 封閉測試 12 人怎麼找？測試員招募工具與 14 天教學',
          desc='Google Play 新的個人帳號要 12 位測試員連續測 14 天。填 App 資料，產生邀請頁、招募文和通知信，算出最快申請日，還能免費刊登招募，免註冊。',
          ga='tools|工具|Android 測試員招募|開發者招募包與14天教學', h1='Google Play 12 人封閉測試：測試員招募工具', cat='DeveloperApplication',
          lede='填一次 App 資料，拿到邀請頁、招募文，還有上架前後要寄的每一封信。',
          features=['測試員邀請頁', '自助刊登公開名單', '測試員三個小任務', '招募文與通知信範本', '14 天日期試算', 'Google 群組設定教學'],
          howto='用 Google 群組找 12 位封閉測試員', steps=dev_steps, faq=dev_faq, body=dev_body, share='傳給也在找測試員的開發者',
          related=lcard(BASE + 'join/', '測試員看的頁面', '看看對方會怎麼加入、怎麼回報', 'tool') + lcard('https://knittinghiyori.com/apps/', '編織日和的 App', '我們自己做、已經上架的 App', 'article') + lcard('https://knittinghiyori.com/tools/utm-link-builder-wordpress/', 'UTM 產生器', '分清楚測試員是從哪篇貼文來的', 'tool')))

# ---------------- 測試員頁 ----------------
t_steps = [
    ('加入 Google 群組', '用你在 Play 商店登入的那個 Google 帳號，按「加入群組」。開發者看得到你的帳號，其他人看不看得到，要看群組設定。'),
    ('按「成為測試人員」', '打開測試連結，用同一個帳號登入再按。如果顯示無法使用，通常是還沒加入群組，或手機登入了別的帳號。'),
    ('從 Google Play 下載', '按頁面上的 Google Play 連結安裝。剛加入時可能找不到，過一陣子再試。'),
    ('留 14 天，偶爾打開用', '這段期間不要退出測試，App 也先留著。「我的測試」裡有三件小事，做完打勾就好，不用每天打卡，也可以把提醒加進 Google 日曆。'),
    ('看到怪怪的就說', '說做了什麼、發生什麼、用哪支手機。看不懂的地方也算，那常常是開發者自己看不出來的。'),
]
t_faq = [
    ('q_check', '名單上的 App 有審核過嗎？', '沒有。系統只確認 Google 群組是刊登的人管理的，不確認 App 是誰做的。編織日和不審核，也不保證 App 安全或會兌現回饋。違反約定的可以按「檢舉或刪除」，我們保留刪除任何一則的權利。'),
    ('q_free', '當 App 測試員要付錢嗎？', '大部分不用。免費下載的 App 直接裝就好。付費下載的 App 在封閉測試時要先購買，看到價格時先問開發者。App 裡的購買要不要扣款，付款畫面會寫清楚，沒看到「測試」字樣就先不要按。'),
    ('q_reward', '測試員可以拿到什麼？', '看開發者的安排，常見的是測試期間免費用完整功能、上架後送完整版兌換碼。回饋由開發者自己提供，每個 App 的卡片上會寫。'),
    ('q_safe', '測試版 App 安全嗎？', '只從 Google Play 安裝，不要裝別人傳來的 APK 檔。測試版也可能有錯誤，所以不要放重要資料。App 要求的權限和功能對不上，或要你提供密碼、驗證碼，就不要用。'),
    ('q_gmail', '開發者會看到我的 Gmail 嗎？', '會。加入 Google 群組後，群組管理員看得到你的帳號地址。不想用常用信箱的話，可以用另一個 Google 帳號，但手機的 Play 商店也要登入同一個帳號。'),
    ('q_leave', '不想測了怎麼退出？', '打開當初的測試連結，按退出測試，再到 Google 群組按離開。可以的話先跟開發者說一聲，讓他有時間補人。'),
    ('q_star', '拿了兌換碼，要給五星好評嗎？', '不用。Google Play 禁止用獎勵交換評分。測試期間也不能留公開評論，你的意見會私下傳給開發者。如果有人要你給好評才送兌換碼，可以拒絕。'),
    ('q_ios', 'iPhone 可以參加嗎？', '這裡的 App 都是 Google Play 的測試，需要 Android 手機或平板。iPhone 的測試用的是 TestFlight，做法不同。'),
]
join_body = f'''
<div class="k-col stack" style="padding-bottom:20px"><div class="verdict bad stack" id="envWarn" hidden></div>
<p class="note"><b>參加前先看：</b>要用 Android 手機或平板，iPhone 不能參加。請用 Chrome 打開這頁。加入群組後，開發者會看到你的 Gmail。</p></div>
<section id="invite" hidden style="border-top:0;padding-top:8px"><div class="k-col">
<h2>你收到一個測試邀請</h2>
<div id="inviteBody"></div>
<p class="rm-note">這是開發者自己做的邀請頁。編織日和沒有審核這個 App，也不為它背書。</p>
</div></section>
<section id="mine" hidden><div class="k-col"><h2>我的測試</h2><ul class="mine" id="mineList"></ul><p class="rm-note">只記在這台裝置。</p></div></section>
<section><div class="k-col"><h2>正在找測試員的 App</h2>
<p class="note"><b>加入前請知道：</b>系統只確認過 Google 群組是刊登的人管理的，沒有確認 App 是誰做的。編織日和不審核、不背書，請自己判斷要不要加入，看到不對勁的就檢舉。<a href="/android-app-testers/#terms" data-google-vignette="false">刊登約定</a></p>
<div class="chips" id="filters" hidden role="group" aria-label="篩選 App"><select id="fltCat" aria-label="分類"><option value="all">所有分類</option><option value="game">遊戲</option><option value="learn">學習</option><option value="life">生活</option><option value="health">健康運動</option><option value="work">工作效率</option><option value="create">影音創作</option><option value="travel">旅行交通</option><option value="other">其他</option></select><button type="button" data-f="all" aria-pressed="true">全部</button><button type="button" data-f="code" aria-pressed="false">送兌換碼</button><button type="button" data-f="trial" aria-pressed="false">免費用完整功能</button><button type="button" data-f="thanks" aria-pressed="false">感謝名單</button></div>
<div class="board" id="board"></div>
<p class="rm-note" id="boardLoad" hidden role="status">正在讀取名單…</p>
<div class="note" id="boardEmpty">現在沒有招募中的 App。如果開發者傳了邀請連結給你，直接打開就能加入。你自己有 App 要測嗎？<a href="/android-app-testers/" data-cta="board_empty" data-cta-type="tool"{NV}>現在就能刊登</a></div>
<p class="note" id="boardNone" hidden>沒有符合的 App，換一個條件看看。</p>
<p class="note" id="boardFail" hidden>名單暫時讀不到，請重新整理再試一次。</p>
<h3 style="margin-top:26px">已經測完、上架的 App</h3>
<a class="lcard" href="https://knittinghiyori.com/apps/absolute-pitch/" data-cta="graduate" data-cta-type="article"{NV}><span class="t">絕對音感養成所</span><span class="d">聽一個音，說出它的名字。2026 年 12 月上架，測滿 14 天的測試員收到完整版兌換碼。</span></a>
</div></section>
<section><div class="k-col"><h2>回報小幫手</h2>
<p>不用懂程式，填兩格就是一份開發者看得懂的回報。</p>
<form id="report" class="stack" novalidate>
<div class="grid"><div class="field"><label for="rType">這是哪一種</label><select id="rType"><option>壞掉了</option><option>看不懂</option><option>想建議</option><option>很喜歡</option></select></div>
<div class="field"><label for="rApp">哪個 App</label><select id="rApp"><option value="">不寫名稱</option></select></div></div>
<div class="field"><label for="rDid">我做了什麼</label><input id="rDid" maxlength="300" placeholder="例：按了開始練習"></div>
<div class="field"><label for="rGot">結果發生什麼</label><input id="rGot" maxlength="300" placeholder="例：畫面變白，等了 10 秒都沒動"></div>
<div class="field"><label for="rWant">我原本以為會怎樣 <small>可不填</small></label><input id="rWant" maxlength="300"></div>
<div class="field"><label for="rDev">手機型號 <small>可不填</small></label><input id="rDev" maxlength="60" placeholder="例：Pixel 8，Android 15"></div>
<p class="err" id="rErr" role="alert"></p>
<button class="primary" type="submit" style="margin-top:0">複製回報內容</button>
</form></div></section>
<section><div class="k-col"><h2>怎麼當 Android App 測試員？</h2>
<p>很多新 App 要先有 12 位測試員連續測 14 天，才能在 Google Play 上架。你幫忙試用，開發者就能把 App 送到大家手上。你需要 Android 手機或平板，還有一個 Google 帳號。</p>
{steps_html(t_steps)}</div></section>
'''
page(dict(url=BASE + 'join/', title='Android App 測試員招募｜搶先試用新 App，測滿 14 天拿兌換碼',
          desc='想搶先試用還沒上架的 Android App？看正在招募測試員的 App 和回饋，照三個步驟加入，還能算 14 天、整理回報。附安全提醒與退出方法，免註冊。',
          ga='tools|工具|Android 測試員招募|搶先試用新App', h1='搶先試用新 App', cat='UtilitiesApplication',
          lede='幫獨立開發者測試還沒上架的 Android App。你的一句話，可能就會改變正式版。',
          features=['開發者自助刊登的 App 名單', '14 天測試進度與三個小任務', '日曆提醒', '問題回報範本'], howto='怎麼當 Android App 測試員', steps=t_steps, faq=t_faq, body=join_body, share='揪朋友一起試用',
          related=lcard(BASE, '開發者的招募工具', '自己也在做 App？用這個找測試員', 'tool') + lcard('https://knittinghiyori.com/apps/', '編織日和的 App', '已經上架，可以直接下載', 'article') + lcard('https://games.knittinghiyori.com/absolute-pitch/', '絕對音感養成所網頁版', '不用安裝，打開就能練', 'game')))

# ---------------- 兌換碼信（獨立頁：不放廣告、統計、聯盟行銷、外部字型；CSP 擋掉所有對外連線） ----------------
CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'"
u = BASE + 'codes/'
t, d = 'Google Play 兌換碼變成一封信｜貼上促銷代碼 CSV，產生兌換連結', '把 Play 管理中心下載的促銷代碼整份貼上，每組變成點了就能兌換的連結，附好兌換教學，直接寄給測試員。代碼只在你的瀏覽器處理，這頁不放廣告和統計。'
(ROOT / 'android-app-testers/codes').mkdir(exist_ok=True)
(ROOT / 'android-app-testers/codes/index.html').write_text(f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{u}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{u}">
<meta property="og:locale" content="zh_TW">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="stylesheet" href="/assets/tools/android-testers.css?v={V}">
<meta name="spec-version" content="">
</head>
<body>
<div class="k-wrap">
<header class="k-head"></header><nav class="k-crumb"></nav>
<main>
<div class="k-hero"><div class="k-col"><h1>把兌換碼變成一封信</h1>
<p class="k-lede">貼上兌換碼，拿到可以直接寄給測試員的信。</p></div></div>
<section style="border-top:0;padding-top:8px"><div class="k-col">
<p class="note"><b>這頁不放廣告和流量統計，</b>也不能連到外部網站。代碼只在這個畫面處理，不會儲存或上傳，重新整理就不見。</p>
<div class="grid"><div class="field full"><label for="codes">兌換碼 <small>從 Play 管理中心的促銷代碼下載 CSV，整份貼進來</small></label><textarea id="codes" rows="5" autocomplete="off" autocapitalize="none" spellcheck="false"></textarea></div>
<div class="field"><label for="codeName">App 名稱</label><input id="codeName" maxlength="40" autocomplete="off"></div>
<div class="field"><label for="codeEnd">兌換期限</label><input id="codeEnd" type="date"></div></div>
<p class="rm-note" id="codeCount" aria-live="polite"></p>
<div id="codeOut" class="stack" hidden>
<div class="chips" role="group" aria-label="寄送方式"><button type="button" data-mode="group" aria-pressed="true">群組寄一封</button><button type="button" data-mode="each" aria-pressed="false">一人一封</button></div>
<textarea id="codeLetter" rows="12" readonly aria-label="兌換碼信內容"></textarea>
<div class="btns"><button type="button" id="copyCodes">複製</button></div>
</div>
<p class="note">群組寄一封最省事，但有人可能拿走兩組，請多準備 2 到 3 組備用。寄之前，先把群組改成「僅限受邀者加入」，新加入的人才看不到代碼。</p>
</div></section>
<section><div class="k-col"><div class="btns"><a class="btn" href="/android-app-testers/">回到測試員招募工具</a></div></div></section>
</main>
<footer class="k-foot"><div class="k-col"><p class="kh-legal">這一頁沒有使用 Cookie、流量分析或廣告。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p></div></footer>
</div>
<script src="/assets/tools/android-codes.js?v={V}" defer></script>
</body>
</html>
''', encoding='utf-8')
