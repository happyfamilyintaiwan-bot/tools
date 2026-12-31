#!/usr/bin/env python3
"""產生魔法顏文字的 top.zh.html、top.en.html、top.ja.html（英、日文字在 lang.py）。改素材只改這支，再跑 python3 _src/magic-kaomoji/make_top.py。
穩定版的規則（會自動檢查）：不用疊加字元、不用隱形字元、開頭結尾沒有空白，貼到別的 App 才不會掉字。"""
import html, pathlib, re, unicodedata
import lang as LG
E = html.escape
HERE = pathlib.Path(__file__).parent

SECTIONS = [
 ('house', '魔法四學院：顏色、動物和圍巾', '葛來分多是紅金獅子，史萊哲林是綠銀蛇，雷文克勞是藍銅老鷹，赫夫帕夫是黃黑獾。圍巾用色塊拼成，貼到哪裡都不容易歪。', [
  ('獅子圍巾', '🟥🟨🟥🟨🟥🟨'), ('蛇圍巾', '🟩⬜🟩⬜🟩⬜'), ('老鷹圍巾', '🟦🟫🟦🟫🟦🟫'), ('獾圍巾', '🟨⬛🟨⬛🟨⬛'),
  ('紅金獅子', '🦁❤️💛'), ('綠銀蛇', '🐍💚🤍'), ('藍銅老鷹', '🦅💙🤎'), ('黃黑獾', '🦡💛🖤'),
  ('獅子吼', '(ミ≧∀≦ミ)ﾉ❤️💛'), ('小蛇滑過', '~>゜)～～～ 💚'), ('老鷹展翅', '＼(•ө•)／💙'), ('獾抱抱', '(っ=•ᴥ•=)っ💛'),
  ('勇敢', '🦁⚔️🔥'), ('野心', '🐍👑🌙'), ('聰明', '🦅📚💡'), ('忠誠', '🦡🌻🤝')]),
 ('patronus', '護法：公鹿、水獺等 8 種動物', '也有人叫守護神、守護靈。銀白色的光聚成一隻動物，選一隻最像你的。', [
  ('公鹿', '✧･ﾟ🦌･ﾟ✧'), ('水獺', '✧･ﾟ🦦･ﾟ✧'), ('小獵犬', '✧･ﾟ🐕･ﾟ✧'), ('野兔', '✧･ﾟ🐇･ﾟ✧'), ('馬', '✧･ﾟ🐎･ﾟ✧'), ('貓', '✧･ﾟ🐈･ﾟ✧'), ('天鵝', '✧･ﾟ🦢･ﾟ✧'), ('鳳凰', '✧･ﾟ🔥🪶･ﾟ✧'),
  ('召喚公鹿', '(o-o)⊃━✧･ﾟ🦌'), ('召喚水獺', '( •ᴗ•)⊃━✧･ﾟ🦦'), ('召喚貓', '( -ᴗ-)⊃━✧･ﾟ🐈'), ('擋住黑影', '🦌✧･ﾟ 👤💨')]),
 ('spell', '施法小動作', '看圖就知道你在施什麼法。', [
  ('點亮', '(o-o)⊃━💡'), ('熄燈', '(-_-)⊃━🌑'), ('繳械', '(•ᴗ•)⊃━ϟ 🪄💨'), ('漂浮', '(•o•)⊃━ 🪶↑'), ('開鎖', '(¬_¬)⊃━🔓✧'), ('召喚東西', '(o-o)⊃━ 🧹💨'),
  ('修好眼鏡', '👓💥 → 👓✨'), ('遺忘', '(•_•)⊃━ ☁️❓'), ('變好笑', '👻⊃━ϟ 🤡'), ('放煙火', '(ﾉ◕ヮ◕)ﾉ🎆🎇'), ('保護罩', '【( •_• )】✧'), ('靜音', '(•ᴗ•)⊃━ 🤫')]),
 ('glasses', '眼鏡和閃電', '最好認的一組。閃電放在眼鏡旁邊，不疊在上面，比較不會不見。', [
  ('眼鏡＋閃電', '⚯ ϟ'), ('閃電眼鏡', '⚡⚯'), ('閃電夾眼鏡', 'ϟ⚯ϟ'), ('方圓眼鏡', 'o-o ϟ'), ('眼鏡 emoji', '👓⚡'), ('戴眼鏡的人', '(⌐o-o)'),
  ('戴眼鏡愛心', '( o-o )♡'), ('額頭有閃電', '(ϟo-o)'), ('眼鏡舉手', '(o-o)ノϟ'), ('一行符號', '⚯ ϟ 9¾ ◬ ☾ ✧')]),
 ('wand', '魔杖和施咒', '揮一下就有星星。', [
  ('施咒', '(∩｀-´)⊃━☆ﾟ.*･｡ﾟ'), ('揮魔杖', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧'), ('戴眼鏡施咒', '(o-o)⊃━☆ﾟ.*ϟ'), ('輕輕一揮', '( •ᴗ•)⊃━✧'), ('魔杖', '━━━━━☆ﾟ.*･｡'), ('對決', '(•ᴗ•)⊃━ϟ━⊂(-_-)'),
  ('發光', '･ ｡ﾟ☆ ☽ ☆ﾟ｡ ･'), ('魔杖 emoji', '🪄✨'), ('魔法書', '📖🪄✨'), ('魔藥課', '🧪🫧⚗️')]),
 ('owl', '貓頭鷹、信和掃帚', '收信、趕車、飛行課。', [
  ('貓頭鷹', '(◉Θ◉)'), ('送信的貓頭鷹', '(◉Θ◉)っ✉'), ('張開翅膀', 'ʚ(◉Θ◉)ɞ'), ('貓頭鷹來信', '🦉✉️'), ('掃帚', '════≡≡≡彡'), ('騎掃帚', '(o-o)══≡≡彡'),
  ('有翅膀的金球', 'ʚ●ɞ'), ('金球 emoji', '🪽🟡🪽'), ('月台', '[ 9¾ ]'), ('趕火車', '🚂 9¾ 🛒💨')]),
 ('caption', '限動、自介用的一整串', '追 HBO 哈利波特影集、寫心得、主題派對都能用，貼在句子後面就好。', [
  ('入學', '🚂 9¾ 🦉⚡👓'), ('城堡夜晚', '🏰🌙🦉🕯️'), ('追劇', '⚡👓📺🍿'), ('魔法課', '🪄📜🧪🔮'), ('飛行課', '🧹💨☁️'), ('飛龍', '🐉🔥🥚'),
  ('分隔線・閃電', '─── ϟ ───'), ('分隔線・魔法', '✧･ﾟ ⚯ ϟ ﾟ･✧')]),
]
BIG = [('貓頭鷹送信', ',___,\n(◉,◉)\n/)✉(\\\n-"-"-'), ('戴眼鏡的貓頭鷹', ',___,\n(o-o)ϟ\n/)_)\n-"-"-'),
 ('兔兔去趕火車', '(\\_/)\n( o-o ) 9¾\n/>🎫 🚂💨'), ('貓咪上魔藥課', '/\\_/\\\n( •ᴗ• ) ☾\n/>🧪 <\\'), ('熊熊點蠟燭', 'ʕ •ᴗ• ʔ ✧\n/>🕯️ <\\'), ('兩個人看劇', '(o-o) (•ᴗ•)\n/>📺🍿<\\')]
# 網路上流傳的疊字原文。疊字在很多電腦字型會變空白或方框，所以按鈕上放向量圖，複製的仍是原字。
B = '\u2800'                       # 有寬度、不會被當成空白刪掉的底
S3 = '\u20d2\u20d8\u20e4'          # 線、圓、三角，疊在前一個字上
G = '\u26af\u035b'                 # 眼鏡，上面疊閃電
W = '\U000100C6 \u02d2\u02d2'
RAW = [  # 名稱、原文、畫法（G 眼鏡閃電、T 三角圓線、W 掃帚、9 月台、_ 小空格；其他照字畫）
 ('眼鏡疊閃電', G, 'G'),
 ('三角、圓、線', B + S3, 'T'),
 ('掃帚', W, 'W'),
 ('九又四分之三', '9¾', '9'),
]
# 長串：三角形比字寬大，右邊要多墊一個 B（連續半形空格會被縮成一個），才不會壓到旁邊
RAW_LONG = [
 ('三角、月台、眼鏡', f'{B}{S3}{B} 9¾ {G}', 'T__9_G'),
 ('月台、雙眼鏡', f'9¾ {G} {B}{S3}{B} {G}', '9_G_T_G'),
 ('一整串', f'{G} {B}{S3}{B} {W} 9¾ {G}', 'G_T_W_9_G'),
 ('emoji 一整串', f'🚉9¾🛒🦉{G}♟️🐍🚙🐀🔥🐲🔮📜 {B}{S3}{B} 🪄', '🚉9🛒🦉G♟🐍🚙🐀🔥🐲🔮📜T🪄'),
]
SHAPES = {
 'G': (44, '<circle cx="9" cy="27" r="7"/><circle cx="35" cy="27" r="7"/><path d="M16 27h12M26 4l-8 6h9l-8 7"/>'),
 'T': (40, '<path d="M20 5 37 34H3zM20 5v29"/><circle cx="20" cy="22.5" r="4.6"/>'),
 'W': (54, '<path d="M2 14 30 24"/><ellipse cx="35" cy="26" rx="5" ry="3" transform="rotate(18 35 26)"/><path d="M45 22q3 1 0 5M50 22q3 1 0 5"/>'),
}


# 自創疊字：名稱、原文、圖案代號（畫法在 STICKER_SHAPES）。疊加字元一定緊接在底字後面
T = '\ufe0e'
RAW_NEW = [
 ('水晶球', '☾\u20dd', 'a'), ('星星球', '✦\u20dd', 'b'), ('放射魔法陣', '✺\u20dd', 'c'), ('花瓣魔法陣', '❋\u20dd', 'd'),
 ('四角星', '✦', 'e'), ('閃電鑰匙', '⚷\u035b', 'f'), ('星星鑰匙', '⚷\u20f0', 'g'), ('閃電蠟燭', '❙\u035b', 'h'),
 ('白蠟燭', '▯\u035b', 'i'), ('細蠟燭', 'ı\u035b', 'j'), ('發光的信', '✉' + T + '\u20f0', 'k'), ('閃電信', '✉' + T + '\u035b', 'l'),
 ('占卜喵', '(=☾\u20dd=)', 'm'), ('喵喵捧水晶球', '/ᐠ. .ᐟ\\ฅ☾\u20dd', 'n'), ('兔兔捧水晶球', 'ꮚ(•ᴗ•)っ☾\u20dd', 'o'), ('星光劍', '†\u20f0', 'p'),
]


def _at(x, y, p):
    return f'<g transform="translate({x} {y})">{p}</g>'


BALL = '<circle cx="14" cy="14" r="13"/><path fill="currentColor" fill-rule="evenodd" stroke="none" d="M14 1a13 13 0 1 0 0 26a13 13 0 1 0 0-26zM17 2.6a7.6 7.6 0 1 1 0 15.2a7.6 7.6 0 1 1 0-15.2z"/>'
STAR4 = '<path fill="currentColor" stroke="none" d="M14 3Q15.5 12.5 25 14 15.5 15.5 14 25 12.5 15.5 3 14 12.5 12.5 14 3z"/>'
RING = '<circle cx="14" cy="14" r="13"/>'
BOLT = '<path d="M8 0 1 4.5h7L2 10"/>'  # 寬 9 高 10
AST = '<path d="M5 0v10M.7 2.5l8.6 5M9.3 2.5l-8.6 5"/>'  # 寬 10 高 10
KEY = '<circle cx="6" cy="20" r="5"/><path d="M6 15V0M6 3h6M6 8h5"/>'
MAIL = '<path d="M1 1h28v19H1zM1 1l14 11L29 1"/>'
SPOKES = ''.join(f'<path stroke-width="1.3" d="M14 11V2" transform="rotate({i * 22.5} 14 14)"/>' for i in range(16))
PETALS = ''.join(f'<path fill="currentColor" stroke="none" d="M14 12.5 11.6 4.5Q14 1.5 16.4 4.5z" transform="rotate({i * 45} 14 14)"/>' for i in range(8))
DOT = '<circle cx="{}" cy="{}" r="1.7" fill="currentColor" stroke="none"/>'
SHAPES.update({
 'a': (32, _at(2, 6, BALL)), 'b': (32, _at(2, 6, RING + STAR4)), 'c': (32, _at(2, 6, RING + SPOKES)), 'd': (32, _at(2, 6, RING + PETALS)),
 'e': (32, _at(2, 6, STAR4)), 'f': (20, _at(3, 1, BOLT) + _at(2, 13, KEY)), 'g': (20, _at(3, 1, AST) + _at(2, 13, KEY)),
 'h': (16, _at(3, 1, BOLT) + '<path fill="currentColor" d="M5 15h6v23H5z"/>'), 'i': (16, _at(3, 1, BOLT) + '<path d="M4 15h8v23H4z"/>'),
 'j': (16, _at(3, 1, BOLT) + '<path stroke-width="3" d="M8 16v21"/>'),
 'k': (32, _at(11, 1, AST) + _at(1, 16, MAIL)), 'l': (32, _at(11, 1, BOLT) + _at(1, 16, MAIL)),
 'm': (76, '<path d="M9 6Q1 20 9 34M67 6q8 14 0 28M13 17h7M13 23h7M56 17h7M56 23h7"/>' + _at(24, 6, BALL)),
 'n': (98, '<path d="M3 32 11 9l7 6M49 32 41 9l-7 6"/>' + DOT.format(19, 25) + DOT.format(33, 25)
       + '<path d="M54 31v-8q0-5 4-5t4 5v8M58 18v-3M53 16l1 3M63 16l-1 3"/>' + _at(67, 6, BALL)),
 'o': (106, '<path d="M12 9Q4 20 12 31M46 9q8 11 0 22M9 13Q1 8 3 17M49 13q8-5 6 4M24 22q5 6 10 0M58 20q14-6 14 2 0 6-8 7"/>'
       + DOT.format(19, 19) + DOT.format(39, 19) + _at(76, 6, BALL)),
 'p': (24, _at(7, 1, AST) + '<path d="M12 14v24M5 20h14"/>'),
})


def draw(code):
    x, d = 2, ''
    for c in code:
        if c == '_':
            x += 8
        elif c in SHAPES:
            w, p = SHAPES[c]
            d += f'<g transform="translate({x} 0)">{p}</g>'
            x += w + 2
        elif c == '9':
            d += f'<text x="{x}" y="34" font-size="28" fill="currentColor" stroke="none">9¾</text>'
            x += 46
        else:
            d += f'<text x="{x}" y="33" font-size="27" fill="currentColor" stroke="none">{c}</text>'
            x += 34
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x + 2} 40" width="{x + 2}" height="40" aria-hidden="true" fill="none" '
            f'stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" '
            f'font-family="Helvetica Neue,Arial,Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">{d}</svg>')


LINE_TESTED = False  # Alison 在 LINE 實測過才改 True，綠色標記才會出現
OK_TAG = '<i class="mk-tag">LINE 貼得過去</i>' if LINE_TESTED else ''


def tag(t):
    # 有疊加字元（貼紙疊貼紙）的，貼到聊天 App 可能掉一層
    stacked = any(unicodedata.category(c) in ('Mn', 'Me') and c != '\ufe0f' for c in t)
    return '<i class="mk-tag img">建議存圖</i>' if stacked else OK_TAG


def raw(name, t, code):
    return (f'<div class="mk-item"><button type="button" class="mk-rawc" data-c="{E(t)}">{draw(code)}<small>{E(name)}</small>{tag(t)}</button>'
            f'<button type="button" class="mk-save" data-save="{E(name)}">存成圖片</button></div>')


# 咒語：英文、台灣譯名（以皇冠文化「咒語一點靈」頁為準；Protego 該頁沒有，用遊戲繁中版）、效果。魔法字體由 main.js 換成 Unicode 花體字
SPELLS = [
 ('Lumos', '路摸思', '點亮魔杖'), ('Nox', '吶喀嘶', '熄滅光芒'), ('Expecto Patronum', '疾疾，護法現身', '召喚護法'), ('Expelliarmus', '去去，武器走', '繳械'),
 ('Wingardium Leviosa', '溫咖癲啦唯啊薩', '讓東西飛起來'), ('Accio', '速速前', '召喚東西'), ('Alohomora', '阿咯哈呣啦', '開門'), ('Reparo', '復復修', '修好壞掉的東西'),
 ('Riddikulus', '叱叱，荒唐', '把可怕的變好笑'), ('Protego', '破心護', '擋住攻擊'), ('Stupefy', '咄咄失', '讓對方昏過去'), ('Quietus', '噓噓靜', '安靜'),
 ('Obliviate', '空空，遺忘', '忘記這件事'), ('Tergeo', '哆哆潔', '清除污漬'), ('Finite Incantatem', '止止止，魔咒消', '解除魔法'), ('Episkey', '復復元', '治好小傷'),
 ('Aguamenti', '水水噴', '變出水'), ('Orchideous', '噗噗蘭', '變出一束花'), ('Sonorus', '哄哄響', '放大聲音'), ('Reducio', '啾啾縮', '縮小'),
 ('Geminio', '雙雙製', '複製一個'), ('Levicorpus', '倒倒吊', '倒吊起來'), ('Petrificus Totalus', '整整，石化', '全身動不了'), ('Rictusempra', '哩吐三卜啦', '搔癢'),
]
FONTS = [('script', '𝓛 花體'), ('fraktur', '𝕷 哥德'), ('serif', '𝑳 古書'), ('plain', 'L 一般')]
NAV = [('mine', '★ 我的'), ('stacked', '原版疊字'), ('words', '咒語'), ('house', '學院'), ('patronus', '護法'), ('spell', '施法'), ('glasses', '眼鏡閃電'), ('owl', '貓頭鷹'), ('caption', '限動整串'), ('big', '大圖'), ('mix', '做小動物'), ('trip', '旅遊')]
# 聯盟連結集中在這裡：（地點, 說明, [(平台代號=cta_type, 平台名, 按鈕字, option, 網址)]）。不寫價格。
# 東京《被詛咒的孩子》演到 2026-12-27 為止，所以不放東京場的票。
TRIPS = [
 ('倫敦與英國', '華納兄弟片場、國王十字車站的 9¾ 月台，還有電影取景地。', [
  ('klook', 'Klook', '看英國哈利波特主題行程', 'uk_tours', 'https://klook.tpk.ro/yVSg7WvN'),
  ('getyourguide', 'GetYourGuide', '看英國 10 個哈利波特景點', 'uk_spots', 'https://getyourguide.tpk.ro/9C5TQaLK')]),
 ('東京', '華納兄弟東京製片廠之旅，可以走進大廳、斜角巷和 9¾ 月台的場景。', [
  ('trip', 'Trip.com', '看東京製片廠之旅', 'tokyo_studio', 'https://trip.tpk.ro/TqiwKRPz'),
  ('kkday', 'KKday', '看東京製片廠門票', 'tokyo_studio', 'https://kkday.tpk.ro/XhqPNeJt')]),
 ('舞台劇與其他門票', '《哈利波特與被詛咒的孩子》在紐約百老匯演出。東京場只演到 2026 年 12 月 27 日。', [
  ('kkday', 'KKday', '看紐約百老匯門票', 'ny_cursed_child', 'https://kkday.tpk.ro/KTdmglgX'),
  ('getyourguide', 'GetYourGuide', '找各地的哈利波特門票', 'all_tickets', 'https://getyourguide.tpk.ro/OSYJh82D')]),
]
# 英、日文版的聯盟連結（標題, 說明, 揭露, 地點）；網址要用該語言的頁面產生。
TRIPS_L = {
 'en': ('Magical places to visit: London, Tokyo, New York', 'Watching the new series and want to see it for yourself? Start here. Some trips are on more than one site, so pick the one you like.',
  'These are affiliate links: if you book through them, I may earn a small commission at no extra cost to you. The booking sites have not reviewed this page. Check their pages for current dates and tickets.', [
  ('London and the UK', 'The film studio near London, Platform 9¾ at King’s Cross, and filming locations around the country.', [
   ('klook', 'Klook', 'See Harry Potter tours in the UK', 'uk_tours', 'https://klook.tpk.ro/uO1BRTkc'),
   ('getyourguide', 'GetYourGuide', 'See 10 places to visit in the UK', 'uk_spots', 'https://getyourguide.tpk.ro/vIaxuQld')]),
  ('Tokyo', 'Walk through the Great Hall, Diagon Alley and Platform 9¾ sets at the Tokyo studio tour.', [
   ('klook', 'Klook', 'See Tokyo studio tour tickets', 'tokyo_studio', 'https://klook.tpk.ro/MuoJs6b8'),
   ('kkday', 'KKday', 'See Tokyo studio tour tickets', 'tokyo_studio', 'https://kkday.tpk.ro/VcVHeNEW'),
   ('trip', 'Trip.com', 'See the Tokyo studio tour', 'tokyo_studio', 'https://trip.tpk.ro/J24tDAvN')]),
  ('New York', '“Harry Potter and the Cursed Child” on Broadway.', [
   ('klook', 'Klook', 'See Broadway tickets', 'ny_cursed_child', 'https://klook.tpk.ro/dez4elfd'),
   ('kkday', 'KKday', 'See Broadway tickets', 'ny_cursed_child', 'https://kkday.tpk.ro/h3m2Khe0')])]),
 'ja': ('魔法の世界を旅する：東京・イギリス・ニューヨーク', 'ドラマを見て行ってみたくなったら、ここからどうぞ。同じ場所でも予約サイトがいくつかあるので、使いやすいところを選んでください。',
  '【広告】以下はアフィリエイトリンクです。リンク経由で購入されると、運営者に少額の報酬が入りますが、お客様の料金は変わりません。各予約サイトがこのページの内容を確認したものではありません。日程やチケットは予約サイトでご確認ください。', [
  ('東京', 'スタジオツアー東京では、大広間やダイアゴン横丁、9¾番線のセットを歩けます。', [
   ('klook', 'Klook', 'スタジオツアー東京のチケットを見る', 'tokyo_studio', 'https://klook.tpk.ro/TB61ZHMF'),
   ('kkday', 'KKday', 'スタジオツアー東京のチケットを見る', 'tokyo_studio', 'https://kkday.tpk.ro/JBuApUoQ'),
   ('trip', 'Trip.com', 'スタジオツアー東京を見る', 'tokyo_studio', 'https://trip.tpk.ro/PY22QKxx')]),
  ('ロンドン・イギリス', 'ロンドン近郊のスタジオ、キングス・クロス駅の9¾番線、各地のロケ地へ。', [
   ('klook', 'Klook', 'イギリスのハリー・ポッターツアーを見る', 'uk_tours', 'https://klook.tpk.ro/u352LBmu'),
   ('getyourguide', 'GetYourGuide', 'イギリスの名所10か所を見る', 'uk_spots', 'https://getyourguide.tpk.ro/q7AYsRyc')]),
  ('ニューヨーク', 'ブロードウェイの舞台『ハリー・ポッターと呪いの子』。', [
   ('klook', 'Klook', 'ブロードウェイのチケットを見る', 'ny_cursed_child', 'https://klook.tpk.ro/syHgRJcy'),
   ('kkday', 'KKday', 'ブロードウェイのチケットを見る', 'ny_cursed_child', 'https://kkday.tpk.ro/f8CFKRXY')])]),
}
ORDER = ['house', 'patronus', 'spell', 'wand', 'glasses', 'owl', 'caption']
ANIMALS = [('bunny', '兔兔'), ('cat', '貓咪'), ('bear', '熊熊'), ('owl', '貓頭鷹')]
FACES = [('o-o', '圓眼鏡'), ('⚯', '細眼鏡'), ('•ᴗ•', '開心'), ('-ᴗ-', '瞇眼')]
ITEMS = ['🪄', '✉️', '🧹', '📖', '🕯️', '🔮', '🧪', '🦉', '🍫', '⚡']
MARKS = [('ϟ', '閃電'), ('✧', '星光'), ('☾', '月亮'), ('', '不加')]


def check(name, t):
    # •̀ 這類也算疊加字元，穩定版一律不收
    bad = [c for c in t if unicodedata.category(c) in ('Mn', 'Me', 'Cf') and c != '\ufe0f']
    assert not bad and t == t.strip(), (name, t, bad)


def btn(name, t):
    return f'<button type="button" data-c="{E(t)}"><span class="mk-g">{E(t)}</span><small>{E(name)}</small>{tag(t)}</button>'


def opts(attr, items):
    return ''.join(f'<button type="button" data-{attr}="{E(v)}" aria-pressed="{"true" if i == 0 else "false"}">{E(l)}</button>' for i, (v, l) in enumerate(items))



HAN = re.compile('[\u4e00-\u9fff]')


def localize(h, lang):
    # 逐字查對照表：標籤間的文字和給人看的屬性。顏文字本身（mk-g、data-c 等）不動
    i = ('en', 'ja').index(lang)

    def t(x):
        k = html.unescape(x)
        if k in LG.DICT:
            return E(LG.DICT[k][i])
        assert not HAN.search(k), ('漏翻', k)
        return x
    keep = []

    def hide(m):
        keep.append(m[0])
        return f'<x{len(keep) - 1}>'
    h = re.sub(r'<!--.*?-->|<span class="mk-g">.*?</span>|<svg.*?</svg>', hide, h, flags=re.S)
    h = re.sub(r'>([^<>]*[^<>\s][^<>]*)<', lambda m: '>' + t(m[1]) + '<', h)
    h = re.sub(r'(aria-label|data-save|data-copied|data-fail)="([^"]*)"', lambda m: f'{m[1]}="{t(m[2])}"', h)
    return re.sub(r'<x(\d+)>', lambda m: keep[int(m[1])], h)


def words_html(lang):
    a, b = LG.WORDS_HEAD[lang]
    out = ''
    for e, _, _ in SPELLS:
        en, kana, mean, eff = LG.SPELLS[e]
        if lang == 'en':
            out += f'<div class="mk-w"><p>{E(en)}</p><button type="button" data-en="{E(e)}">{E(e)}</button></div>'
        else:
            out += f'<div class="mk-w"><p>{mean}｜{eff}</p><button type="button" data-en="{E(e)}">{E(e)}</button><button type="button" data-zh="{kana}">{kana}</button></div>'
    return a, b.format(n=len(SPELLS)), out


def trip_html(lang):
    if lang == 'zh':
        h, p, trips = '魔法景點旅遊：倫敦、東京、紐約', '看完影集想親自走一趟，可以從這裡開始查。同一個地方有不同平台，選你習慣的就好。', TRIPS
        disc = '以上為聯盟連結：透過連結購買，我會收到小額回饋，不會影響你的價格。平台沒有看過或修改這裡的內容。場次與票券以平台頁面為準。'
    else:
        h, p, disc, trips = TRIPS_L[lang]
    disc = f'<p class="mk-disc">{disc}</p>'
    cards = '<div class="mk-trips">' + ''.join(
        f'<div class="mk-trip"><h3>{E(a)}</h3><p>{E(d)}</p>' + ''.join(
            f'<a href="{u}" data-cta="trip_card" data-cta-type="{k}" data-opt="{o}" target="_blank" rel="sponsored nofollow noopener"><b>{b}</b><span>{E(t)} →</span></a>' for k, b, t, o, u in ls) + '</div>'
        for a, d, ls in trips) + '</div>'
    # 英、日文的揭露放在連結前面（當地的廣告標示習慣）
    return (f'<section class="mk-sec" id="trip" aria-labelledby="mk-h-trip"><div class="mk-hd"><h2 id="mk-h-trip">{h}</h2><p>{p}</p></div>'
            + (cards + disc if lang == 'zh' else disc + cards) + '</section>')


# 頁首的入口：手機讀者多半滑不到後面的旅遊和其他工具（Clarity，2026-12-31）
JUMP = {
    'zh': ('/', '更多入口', '想去魔法景點走一趟？', '倫敦、東京、紐約的行程和門票', '大型顏文字', 'IG 特殊符號'),
    'en': ('/en/', 'More to explore', 'Want to visit in person?', 'Tours and tickets in London, Tokyo and New York', 'Cute kaomoji', 'Instagram symbols'),
    'ja': ('/ja/', 'ほかのページ', '魔法の世界へ行ってみる？', '東京・イギリス・ニューヨークのツアーとチケット', 'かわいい顔文字', 'インスタの特殊記号'),
}


def jump_html(lang):
    base, label, a, b, k, i = JUMP[lang]
    return (f'<nav class="mk-jump" aria-label="{label}"><a class="mk-jump-trip" href="#trip" data-cta="trip_jump" data-cta-type="page"><b>🏰 {a}</b><span>{b} ↓</span></a>'
            f'<a href="{base}kaomoji-symbols/" data-cta="to_kaomoji" data-cta-type="tool" data-opt="top">{k} →</a>'
            f'<a href="{base}ig-symbols/" data-cta="to_ig" data-cta-type="tool" data-opt="top">{i} →</a></nav>\n')


def main(lang='zh'):
    secs = ''
    for sid, h, p, items in sorted(SECTIONS, key=lambda x: ORDER.index(x[0])):
        for n, t in items:
            check(n, t)
        secs += (f'<section class="mk-sec" id="{sid}" aria-labelledby="mk-h-{sid}"><div class="mk-hd"><h2 id="mk-h-{sid}">{h}</h2><p>{p}</p></div>'
                 f'<div class="mk-list" data-sec="{sid}">' + ''.join(btn(n, t) for n, t in items) + '</div></section>\n')
    for n, t in BIG:
        check(n, t)
    secs += ('<section class="mk-sec" id="big" aria-labelledby="mk-h-big"><div class="mk-hd"><h2 id="mk-h-big">大型魔法顏文字</h2><p>好幾行的大圖，適合貼文和留言。聊天室字型不同，直線可能會有一點點歪。</p></div>'
             '<div class="mk-list mk-big" data-sec="big">' + ''.join(btn(n, t) for n, t in BIG) + '</div></section>\n')
    rawsec = ('<section class="mk-sec mk-raw" id="stacked" aria-labelledby="mk-h-raw"><div class="mk-hd"><h2 id="mk-h-raw">原版疊字</h2>'
              '<p>點圖案複製文字；有些 App 會掉一塊，那就按「存成圖片」，透明背景，不會散掉。</p></div>'
              '<div class="mk-seg" role="group" aria-label="圖片顏色"><button type="button" data-ink="#111111" aria-pressed="true">黑線圖</button>'
              '<button type="button" data-ink="#ffffff" aria-pressed="false">白線圖（深色背景用）</button></div>'
              '<div class="mk-list" data-sec="stacked">' + ''.join(raw(*r) for r in RAW) + '</div>'
              '<div class="mk-list mk-wide" data-sec="stacked">' + ''.join(raw(*r) for r in RAW_LONG) + '</div>'
              '<h3 class="mk-h3">自創疊字：水晶球、魔法陣、閃電鑰匙</h3>'
              '<div class="mk-list" data-sec="stacked">' + ''.join(raw(*r) for r in RAW_NEW) + '</div></section>\n')
    words = ''.join(
        f'<div class="mk-w"><p>{E(k)}</p><button type="button" data-en="{E(e)}">{E(e)}</button><button type="button" data-zh="{E(z)}">{E(z)}</button></div>' for e, z, k in SPELLS)
    wordsec = ('<section class="mk-sec" id="words" aria-labelledby="mk-h-words"><div class="mk-hd"><h2 id="mk-h-words">魔法咒語大全：中英對照＋花體字</h2>'
               '<p>' f'{len(SPELLS)} 個常見咒語，中文是台灣版譯名。先選字體，再點咒語就複製。中文字沒有花體，可以加上星光。{OK_TAG}</p></div>'
               '<div class="mk-seg" role="group" aria-label="英文字體">' + ''.join(f'<button type="button" data-font="{k}" aria-pressed="{"true" if x == 0 else "false"}">{l}</button>' for x, (k, l) in enumerate(FONTS)) +
               '<button type="button" data-star aria-pressed="false">✧ 加星光</button></div>'
               f'<div class="mk-words">{words}</div></section>\n')
    nav_items = NAV
    if lang != 'zh':
        wh, wp, words = words_html(lang)
        seg = wordsec[wordsec.index('<div class="mk-seg"'):wordsec.index('<div class="mk-words">')]
        wordsec = (f'<section class="mk-sec" id="words" aria-labelledby="mk-h-words"><div class="mk-hd"><h2 id="mk-h-words">{wh}</h2><p>{wp}</p></div>'
                   f'{localize(seg, lang)}<div class="mk-words">{words}</div></section>\n')
        nav_items = list(NAV)
        nav_items.insert(1, nav_items.pop(2))  # 美國、日本都比較常搜咒語，放最前面
    nav = '<nav class="mk-nav" aria-label="分類">' + ''.join(f'<a href="#{k}">{v}</a>' for k, v in nav_items) + '</nav>'
    trip = trip_html(lang)
    n = sum(len(s[3]) for s in SECTIONS) + len(BIG)
    top = f'''<!-- 由 make_top.py 產生，請勿手改 -->
<h1><span class="hl">魔法咒語</span><span class="nb">和魔法顏文字，</span><span class="nb">一鍵複製</span></h1>
<p class="lead">追 HBO 哈利波特影集時用得到的眼鏡閃電、9¾、四學院、護法和咒語。點一下就複製，貼到 LINE、IG、Threads。</p>
<div class="mk-quick mk-list" data-sec="top">{''.join(btn(a, b) for a, b in [('眼鏡＋閃電', '⚯ ϟ'), ('月台', '[ 9¾ ]'), ('獅子圍巾', '🟥🟨🟥🟨🟥🟨'), ('公鹿護法', '✧･ﾟ🦌･ﾟ✧'), ('送信的貓頭鷹', '(◉Θ◉)っ✉'), ('戴眼鏡施咒', '(o-o)⊃━☆ﾟ.*ϟ')])}</div>
<section id="mine" class="mk-mine" aria-label="最近用過和我的收藏"><div class="mk-seg" role="group" aria-label="切換清單"><button type="button" data-mine="recent" aria-pressed="true">最近用過</button><button type="button" data-mine="fav" aria-pressed="false">我的收藏</button></div><div class="mk-strip"></div></section>
{nav}
{rawsec}{wordsec}{secs}<section class="mk-sec" id="mix" aria-labelledby="mk-h-mix"><div class="mk-hd"><h2 id="mk-h-mix">做一隻魔法小動物</h2><p>選動物、表情和手上的東西。{OK_TAG}</p></div>
<div class="mk-mix" data-copied="已複製" data-fail="複製失敗，請長按選取">
  <div class="mk-stage"><button type="button" class="mk-out" id="mk-out" aria-live="polite" aria-label="複製這隻魔法小動物"></button>
    <div class="mk-act"><button type="button" class="mk-copy" id="mk-copy">複製</button><button type="button" class="mk-rand" id="mk-rand">隨機一隻</button></div></div>
  <div class="mk-ctl">
    <div class="mk-row"><p class="mk-l">動物</p><div class="mk-o" role="group" aria-label="動物">{opts('n', ANIMALS)}</div></div>
    <div class="mk-row"><p class="mk-l">表情</p><div class="mk-o" role="group" aria-label="表情">{opts('f', FACES)}</div></div>
    <div class="mk-row"><p class="mk-l">拿著</p><div class="mk-o mk-em" role="group" aria-label="拿著">{opts('i', [(x, x) for x in ITEMS])}</div></div>
    <div class="mk-row"><p class="mk-l">旁邊</p><div class="mk-o" role="group" aria-label="旁邊">{opts('m', MARKS)}</div></div></div>
</div>
</section>
{trip}'''
    if lang != 'zh':
        i = top.index('<div class="mk-quick')
        body = top[i:top.index(trip)].replace(wordsec, '<!--WORDS-->')
        body = localize(body, lang)
        body = body.replace('<!--WORDS-->', '').replace('<section class="mk-sec mk-raw"', '<!--WORDS--><section class="mk-sec mk-raw"')
        h1, lead = LG.HEAD[lang]
        top = f'<!-- 由 make_top.py 產生，請勿手改 -->\n{h1}\n<p class="lead">{lead}</p>\n' + body.replace('<!--WORDS-->', wordsec) + trip
    mine = '<section id="mine"'
    assert top.count(mine) == 1
    top = top.replace(mine, jump_html(lang) + mine)
    (HERE / f'top.{lang}.html').write_text(top, encoding='utf-8')
    print('ok', lang, n)


for x in ('zh', 'en', 'ja'):
    main(x)
