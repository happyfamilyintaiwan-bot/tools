#!/usr/bin/env python3
"""產生 /yarn-color-palette/index.html（毛線配色產生器，只有中文）。
改內容：改這個檔、style.css 或 main.js → python3 _src/yarn-palette/make_page.py && python3 build.py
教學與 FAQ 只寫一次，畫面文字和 JSON-LD 共用同一份（core §7：逐字一致）。"""
import html, json, pathlib, re, sys
HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT))
import build as B

SLUG, NAME, TID = 'yarn-color-palette', '毛線配色產生器', 'yarn_palette'
URL = f'{B.SITE}/{SLUG}/'
TITLE = '毛線配色產生器｜毛帽、圍巾、毛衣開織前先看配色，附 AI 圖片指令｜編織日和'
DESC = '選喜歡的顏色、作品和織圖，馬上看到條紋、漸層、費爾島提花、祖母方格、麻花織起來的樣子。附色碼、用線比例、明暗檢查，還有可以貼進 AI 生成圖片的 prompt。免費、免註冊。'
APP = '依喜歡的顏色、作品與織圖產生毛線配色，即時預覽織片，並輸出 AI 圖片生成指令。'
HOW = [
 ('選喜歡的顏色', '從毛線色卡挑 1 到 3 個顏色、選一種氣氛，或放一張照片抓出顏色。沒有想法就玩 5 題二選一，工具會幫你找出偏好的顏色。'),
 ('選作品和織圖', '作品有毛帽、圍巾、毛衣、背心、襪子、手套、毯子和提袋。織圖有條紋、漸層、費爾島提花、祖母方格、麻花和素色拼接。'),
 ('比較四種配色，再微調', '四種配色方向會同時織給你看。點色票可以換成手邊毛線的顏色，按 ↑ 可以調整順序，再用黑白檢查看明暗差夠不夠。拿不定主意時，先收藏幾組並排比較。'),
 ('把預覽圖和 prompt 交給 AI', '選場景和畫面比例，存下預覽圖、複製指令，一起貼進 ChatGPT、Gemini 這類能生成圖片的 AI，看看成品照可能的樣子。'),
]
FAQ = [
 ('ai', '產生的 prompt 可以貼到哪裡？', '能生成圖片的 AI 工具都可以試，例如 ChatGPT 或 Gemini。把預覽圖一起附上，AI 比較容易照著花樣的順序和顏色位置畫；工具不能附圖時，就選「只用文字」。指令有中文和英文兩種，如果中文的結果不理想，可以換英文版再試一次。'),
 ('chart', '我有自己的織圖，也能模擬嗎？', '可以。在 prompt 區選「附上自己的織圖或照片」，複製指令後，把織圖和指令一起貼給 AI。網頁上的預覽只支援六種內建花樣，不會讀取你的織圖。'),
 ('exact', 'AI 圖片會和織出來的成品一樣嗎？', '不會完全一樣。AI 圖片適合看整體感覺和配色，針目、花樣數量和尺寸常常不準，不能當織圖用。實際編織請以織圖和試織的小樣為準。'),
 ('grey', '為什麼配色要看黑白？', '兩個顏色就算色相不同，明暗太接近時，花樣也會糊在一起。轉成黑白後還分得出來，提花和條紋才會清楚。費爾島提花特別需要做這個檢查。'),
 ('count', '新手適合用幾個顏色？', '可以從 2 到 3 色開始。主色佔最多，配色負責花樣，第三色少量點綴就好。顏色越多，換線和藏線頭也越多。'),
 ('gram', '每個顏色要買多少毛線？', '工具會用預覽圖估算每個顏色的面積比例，填入織圖寫的總用線量，就會換算成大約的克數。這是粗估，提花背面的渡線也會用掉毛線，請多準備一些。'),
 ('photo', '放進來的照片會上傳嗎？', '不會。照片只在你的瀏覽器裡分析，不會傳到伺服器。想微調抓色的位置，或要更多顏色的色碼，可以用照片配色色票產生器。'),
 ('save', '收藏的配色存在哪裡？', '存在這台裝置的瀏覽器，最多 12 組。換裝置、清除瀏覽資料，或很久沒有打開，收藏都可能消失。想長期保留，請下載配色卡或複製分享連結。'),
 ('screen', '螢幕上的顏色和毛線會一樣嗎？', '會有落差。螢幕亮度、毛線材質和染缸批次都會影響顏色。色碼適合用來縮小範圍，買線前建議看實品，同一件作品盡量買同一個缸號。'),
]
TABLE = [
 ('條紋', '2–4 色', '主色和第一個配色拉開明暗，條紋才明顯'),
 ('漸層', '3–5 色', '由淺到深或由深到淺，相鄰兩色不要差太多'),
 ('費爾島提花', '3–5 色', '底色和圖案色的明暗要差很多，先看黑白'),
 ('祖母方格', '3–5 色', '外框統一用同一色，內圈再換色，整件不會亂'),
 ('麻花', '1–2 色', '淺色、素色的線最能看出立體紋路，配色放在邊緣'),
 ('素色拼接', '2–3 色', '最大塊用耐看的顏色，跳色放在小塊'),
]
REL = [('color_palette', '從照片抓出色碼，再拿來配毛線'), ('knitting_needles', '出國前，先查棒針能不能帶上飛機'), ('phone_wallpaper', '用喜歡的顏色做一張手機桌布'), ('qr_code', '幫作品或教學做一個 QR Code')]

BLOG = [('mustknowknittingpatterns', '織圖哪裡找？10 個織圖網站', '棒針、鉤針都有，含免費織圖和中日英關鍵字'),
        ('yarn-shop-map', '台北東京毛線店推薦', '75 家毛線店地圖，附一日散步路線'),
        ('001-favorite-knitting-patterns-katharina-kuntz', '吉普力＋美少女戰士雙面編織圍巾', '兩色圍巾的織圖介紹、用線量和技法')]

E = html.escape
src = (ROOT / 'handwriting-before-after' / 'index.html').read_text(encoding='utf-8')
base = re.search(r'<style>\n(:root\{.*?)</style>\n</head>', src, re.S).group(1)
a, b = base.index('/* 工具區 */'), base.index('/* 內容區 */')
keep = ''.join(l + '\n' for l in base[a:b].split('\n') if re.match(r'(\.tool\{|\.step-h|\.ctrl section|label\.lb|\.btn|\.check|\.actions|\.toast)', l))
css = base[:a] + keep + base[b:] + (HERE / 'style.css').read_text(encoding='utf-8')
css = css.replace('@media (prefers-reduced-motion:reduce){*{transition:none !important;animation:none !important}}\n', '') + '@media (prefers-reduced-motion:reduce){*{transition:none !important;animation:none !important}}\n'

ld = {'@context': 'https://schema.org', '@graph': [
 {'@type': 'WebApplication', 'name': NAME, 'url': URL, 'applicationCategory': 'DesignApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant-TW', 'description': APP,
  'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'publisher': {'@type': 'Organization', 'name': '編織日和', 'url': B.BLOG}},
 {'@type': 'HowTo', 'name': '怎麼在開織前決定毛線配色', 'inLanguage': 'zh-Hant-TW', 'step': [{'@type': 'HowToStep', 'position': i, 'name': n, 'text': t} for i, (n, t) in enumerate(HOW, 1)]},
 {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': t}} for _, q, t in FAQ]},
 {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate([('編織日和', B.BLOG), ('工具', B.SITE + '/'), (NAME, URL)], 1)]}]}
how = ''.join(f'<li><span class="n">{i:02d}</span><h3>{E(n)}</h3><p>{E(t)}</p></li>\n' for i, (n, t) in enumerate(HOW, 1))
faq = ''.join(f'<details data-q="{k}"><summary>{E(q)}</summary><p>{E(t)}</p></details>\n' for k, q, t in FAQ)
tbl = ''.join(f'<tr><th scope="row">{n}</th><td>{c}</td><td>{t}</td></tr>\n' for n, c, t in TABLE)
tools = {t['id']: t for t in B.DATA}
rel = ''.join(f'<a class="card" href="{tools[i]["url"]}" data-cta="related" data-cta-type="tool" data-option="{i}" data-google-vignette="false"><span class="mono">{tools[i]["cats"][0]}</span><b>{E(tools[i]["zh"][0])}</b><span class="d">{E(d)}</span></a>\n' for i, d in REL)
V = 'data-google-vignette="false"'
blog = ''.join(f'<a class="card" href="{B.BLOG}{s}/" data-cta="blog_read" data-cta-type="article" {V}><b>{E(n)}</b><span class="d">{E(d)}</span></a>\n' for s, n, d in BLOG)

page = f'''<!doctype html>
<html lang="zh-Hant-TW">
<head>
<script data-cfasync="false" data-cmp-ab="2">(function(){{var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="{B.DRIVE}";document.head.appendChild(s)}})();</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="編織日和小工具">
<meta property="og:title" content="毛線配色產生器｜開織之前，先看配色">
<meta property="og:description" content="選顏色、作品和織圖，馬上看到織起來的樣子，還能複製 AI 圖片指令。">
<meta property="og:url" content="{URL}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&amp;display=swap&amp;text=0123456789">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id={B.GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());
gtag("set",{{content_group:"tool",tool_id:"{TID}",page_lang:"zh-Hant",page_title:"tools|工具|毛線配色產生器|作品配色預覽與AI圖片指令"}});
(function(){{var dbg=/[?]hy_debug=1/.test(location.search);if(dbg){{gtag("config","{B.GA_ID}",{{debug_mode:true}})}}else{{gtag("config","{B.GA_ID}")}}}})();</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(",", ":"))}</script>
<meta name="spec-version" content="{B.SPEC}">
<style>
{css}</style>
</head>
<body>

<main>
<div class="wrap">
  <!--k-head:start-->
<!--k-head:end-->

  <div class="hero">
    <h1>毛線<em>配色</em>產生器</h1>
    <p class="lede">選喜歡的顏色、作品和織圖，開織前先看配色。滿意了就複製 prompt，請 AI 畫出成品照。</p>
  </div>

  <div class="tool" id="tool">
    <div class="ctrl" id="ctrl">
      <section>
        <h2 class="step-h"><span class="no">01</span>你喜歡哪些顏色？</h2>
        <button type="button" class="btn" id="quiz-open">沒有想法？用 5 題二選一找出來</button>
        <div class="quiz" id="quiz" hidden>
          <div class="quiz-h"><span class="mono" id="q-n"></span><button type="button" class="btn sm" id="quiz-x">不玩了</button></div>
          <b id="q-t" aria-live="polite"></b>
          <div class="quiz-p"><button type="button" id="q0"><canvas width="320" height="240"></canvas></button><button type="button" id="q1"><canvas width="320" height="240"></canvas></button></div>
        </div>
        <p class="sub">從一種氣氛開始</p>
        <div class="chips" id="moods" role="group" aria-label="氣氛"></div>
        <p class="sub" style="margin-top:18px">或從色卡挑</p>
        <div class="chart" id="chart" role="group" aria-label="毛線色卡"></div>
        <p id="favs" aria-live="polite"></p>
        <label class="own"><input type="color" id="own" value="#8da9bd">自己調一個顏色</label>
        <label class="btn photo">從照片抓顏色<input type="file" id="photo" accept="image/*"></label>
        <div id="photo-r" hidden><p class="sub">照片裡的顏色，點選來替換</p><div class="pcs" id="photo-c" role="group" aria-label="照片裡的顏色"></div></div>
        <p class="sub fine">照片只在你的瀏覽器裡分析，不會上傳。</p>
      </section>
      <section>
        <h2 class="step-h"><span class="no">02</span>要做什麼？</h2>
        <div class="chips" id="works" role="group" aria-label="作品"></div>
      </section>
      <section>
        <h2 class="step-h"><span class="no">03</span>用哪種織圖？</h2>
        <div class="chips" id="patterns" role="group" aria-label="織圖"></div>
        <p class="sub" style="margin-top:18px">用幾個顏色</p>
        <div class="chips" id="nums" role="group" aria-label="顏色數量"></div>
      </section>
    </div>

    <div class="view">
      <div class="stagebox"><canvas id="stage" width="920" height="920" role="img" aria-label="配色預覽"></canvas></div>
      <div class="stagebar"><span id="cap"></span><button type="button" class="btn sm" id="grey" aria-pressed="false">黑白檢查</button></div>
      <p class="note" id="check" role="status"></p>
      <div class="schemes" id="schemes" role="group" aria-label="配色方向"></div>
      <button type="button" class="btn" id="shuffle" style="width:100%">換一批配色</button>
      <ul class="sw" id="sw"></ul>
      <label class="total">織圖總用線量<input type="number" id="total" min="1" max="9999" inputmode="numeric" placeholder="200">克，換算各色用量</label>
      <button type="button" class="btn" id="save" aria-pressed="false">收藏這組配色</button>
      <div class="actions"><button type="button" class="btn" id="dl">下載配色卡</button><button type="button" class="btn" id="sh">分享這組配色</button></div>
    </div>

    <div class="saved" id="saved" hidden>
      <h2 class="step-h">收藏的配色，並排比較</h2>
      <p class="sub">點一組就能套用。收藏存在這台裝置的瀏覽器，清除瀏覽資料後會消失。</p>
      <ul id="saved-l"></ul>
    </div>

    <div class="pr">
      <h2 class="step-h"><span class="no">04</span>請 AI 畫出成品照</h2>
      <div class="prg">
        <div>
          <div class="row"><p class="lb sub">場景</p><div class="chips" id="scenes" role="group" aria-label="場景"></div></div>
          <div class="row"><p class="lb sub">畫面比例</p><div class="chips" id="ratios" role="group" aria-label="畫面比例"></div></div>
          <div class="row"><p class="lb sub">指令語言</p><div class="chips" id="langs" role="group" aria-label="指令語言"></div></div>
          <div class="row"><p class="lb sub">給 AI 的參考圖</p><div class="chips" id="refs" role="group" aria-label="給 AI 的參考圖"></div></div>
          <div class="ref-row" id="ref-row"><p class="sub">先存預覽圖，再複製 prompt，兩個一起貼給 AI。</p><button type="button" class="btn" id="ref-dl">存預覽圖</button></div>
        </div>
        <div>
          <textarea id="prompt" readonly aria-label="AI 圖片 prompt"></textarea>
          <button type="button" class="btn primary" id="copy">複製 prompt</button>
        </div>
      </div>
    </div>
  </div>
  <button type="button" class="float" id="float-b" aria-label="回到配色預覽" hidden><canvas id="float" width="220" height="220"></canvas></button>

  <section class="sec" id="how">
    <div class="sec-h"><h2>怎麼在開織前決定毛線配色</h2></div>
    <ol class="steps">
{how}    </ol>
  </section>

  <section class="sec" id="table">
    <div class="sec-h"><h2>六種織圖怎麼配色</h2></div>
    <table class="tbl"><thead><tr><th scope="col">織圖</th><th scope="col">建議色數</th><th scope="col">配色重點</th></tr></thead><tbody>
{tbl}    </tbody></table>
  </section>

  <aside class="kh-ad-wrap" aria-label="廣告"><div class="kh-ad">
  <p class="kh-ad-l">廣告</p>
  <ins class="adsbygoogle" style="display:block" data-ad-client="{B.ADS_CLIENT}" data-ad-slot="{B.ADS_SLOT}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>try{{(adsbygoogle=window.adsbygoogle||[]).push({{}})}}catch(e){{}}</script>
  </div></aside>

  <section class="sec faq" id="faq">
    <div class="sec-h"><h2>常見問題</h2></div>
{faq}  </section>

  <section class="sec">
    <div class="sec-h"><h2>相關工具</h2></div>
    <div class="cards four">
{rel}    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>編織延伸閱讀</h2></div>
    <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
{blog}    </div>
  </section>

  <section class="sec">
    <div class="big" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      <a class="t" href="/" data-cta="back_hub" data-cta-type="tool" {V}><b>看全部工具</b><span class="d">旅遊、學習、生活的免費小工具</span></a>
      <a style="grid-column:auto;min-height:150px" href="{B.GAMES}" data-cta="games_hub" data-cta-type="game" {V}><b>編織日和小遊戲</b><span class="d">用遊戲練日文、SQL、音感</span></a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-h"><h2>收藏與分享</h2></div>
    <p style="margin:0 0 12px;color:var(--ink2)">把這個工具傳給一起編織的朋友，或加到書籤，下次買線前打開來配色。</p>
    <div class="share-row">
      <button type="button" class="btn" id="s-native">分享這個工具</button>
      <button type="button" class="btn" id="s-line">傳到 LINE</button>
      <button type="button" class="btn" id="s-copy">複製連結</button>
    </div>
  </section>
</div>
</main>

<footer>
  <div class="wrap">
    <nav aria-label="頁尾">
      <a href="/" data-cta="footer_hub" data-cta-type="tool" {V}>所有工具</a>
      <a href="{B.GAMES}" data-cta="footer_games" data-cta-type="game" {V}>小遊戲</a>
      <a href="{B.BLOG}" data-cta="footer_blog" data-cta-type="article" {V}>編織日和部落格</a>
    </nav>
    <p class="kh-legal">本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。<a href="{B.PRIVACY}" {V}>隱私權政策</a></p>
  </div>
</footer>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
{(HERE / 'main.js').read_text(encoding='utf-8')}</script>
</body>
</html>
'''
out = ROOT / SLUG / 'index.html'
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding='utf-8')
print('made', out.relative_to(ROOT))
