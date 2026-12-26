#!/usr/bin/env python3
"""產生魔法顏文字的 top.zh.html。改素材只改這支，再跑 python3 _src/magic-kaomoji/make_top.py。
穩定版的規則（會自動檢查）：不用疊加字元、不用隱形字元、開頭結尾沒有空白，貼到別的 App 才不會掉字。"""
import html, pathlib, unicodedata
E = html.escape
HERE = pathlib.Path(__file__).parent

SECTIONS = [
 ('house', '四個學院：動物、顏色和圍巾', '葛來分多是紅金獅子，史萊哲林是綠銀蛇，雷文克勞是藍銅老鷹，赫夫帕夫是黃黑獾。圍巾用色塊拼成，貼到哪裡都不容易歪。', [
  ('獅子圍巾', '🟥🟨🟥🟨🟥🟨'), ('蛇圍巾', '🟩⬜🟩⬜🟩⬜'), ('老鷹圍巾', '🟦🟫🟦🟫🟦🟫'), ('獾圍巾', '🟨⬛🟨⬛🟨⬛'),
  ('紅金獅子', '🦁❤️💛'), ('綠銀蛇', '🐍💚🤍'), ('藍銅老鷹', '🦅💙🤎'), ('黃黑獾', '🦡💛🖤'),
  ('獅子吼', '(ミ≧∀≦ミ)ﾉ❤️💛'), ('小蛇滑過', '~>゜)～～～ 💚'), ('老鷹展翅', '＼(•ө•)／💙'), ('獾抱抱', '(っ=•ᴥ•=)っ💛'),
  ('勇敢', '🦁⚔️🔥'), ('野心', '🐍👑🌙'), ('聰明', '🦅📚💡'), ('忠誠', '🦡🌻🤝')]),
 ('patronus', '守護靈', '銀白色的光聚成一隻動物。選一隻最像你的，或想好快樂的回憶再貼。', [
  ('公鹿', '✧･ﾟ🦌･ﾟ✧'), ('水獺', '✧･ﾟ🦦･ﾟ✧'), ('小獵犬', '✧･ﾟ🐕･ﾟ✧'), ('野兔', '✧･ﾟ🐇･ﾟ✧'), ('馬', '✧･ﾟ🐎･ﾟ✧'), ('貓', '✧･ﾟ🐈･ﾟ✧'), ('天鵝', '✧･ﾟ🦢･ﾟ✧'), ('鳳凰', '✧･ﾟ🔥🪶･ﾟ✧'),
  ('召喚公鹿', '(o-o)⊃━✧･ﾟ🦌'), ('召喚水獺', '( •ᴗ•)⊃━✧･ﾟ🦦'), ('召喚貓', '( -ᴗ-)⊃━✧･ﾟ🐈'), ('擋住黑影', '🦌✧･ﾟ 👤💨')]),
 ('spell', '魔咒', '不用背咒語，看圖就知道你在施什麼法。', [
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
 ('caption', '限動、自介用的一整串', '看劇心得、萬聖節、主題派對，貼在句子後面就好。', [
  ('入學', '🚂 9¾ 🦉⚡👓'), ('城堡夜晚', '🏰🌙🦉🕯️'), ('追劇', '⚡👓📺🍿'), ('魔法課', '🪄📜🧪🔮'), ('飛行課', '🧹💨☁️'), ('飛龍', '🐉🔥🥚'),
  ('分隔線・閃電', '─── ϟ ───'), ('分隔線・魔法', '✧･ﾟ ⚯ ϟ ◬ ﾟ･✧')]),
]
BIG = [('貓頭鷹送信', ',___,\n(◉,◉)\n/)✉(\\\n-"-"-'), ('戴眼鏡的貓頭鷹', ',___,\n(o-o)ϟ\n/)_)\n-"-"-'),
 ('兔兔去趕火車', '(\\_/)\n( o-o ) 9¾\n/>🎫 🚂💨'), ('貓咪上魔藥課', '/\\_/\\\n( •ᴗ• ) ☾\n/>🧪 <\\'), ('熊熊點蠟燭', 'ʕ •ᴗ• ʔ ✧\n/>🕯️ <\\'), ('兩個人看劇', '(o-o) (•ᴗ•)\n/>📺🍿<\\')]
# 網路上流傳的疊字原文。疊字在很多電腦字型會變空白或方框，所以按鈕上放向量圖，複製的仍是原字。
B = '\u2800'                       # 有寬度、不會被當成空白刪掉的底
S3 = '\u20d2\u20d8\u20e4'          # 線、圓、三角，疊在前一個字上
S2 = '\u20d2\u20d8'                # 線、圓
G = '\u26af\u035b'                 # 眼鏡，上面疊閃電
W = '\U000100C6 \u02d2\u02d2'
RAW = [  # 名稱、原文、畫法（G 眼鏡閃電、T 三角圓線、L 圓線、W 掃帚、/ 斜線、_ 小空格、< 往回疊；其他照字畫）
 ('眼鏡疊閃電', G, 'G'),
 ('三角、圓、線', B + S3, 'T'),
 ('斜線打底', '\uff0f' + S3, '/T'),
 ('掃帚', W, 'W'),
 ('三角、月台、眼鏡', B + S3 + ' 9¾ ' + G, 'T_9_G'),
 ('月台、雙眼鏡夾三角', '9¾ ' + G + B + S3 + G, '9_G<T<G'),
 ('一整串', G + B + S3 + W + ' 9¾' + B + S2 + ' ' + G, 'G<TW_9L_G'),
 ('emoji 一整串', '🚉9¾🛒🦉' + G + '♟️🐍🚙🐀🔥🐲🔮📜' + S3 + '🪄', '🚉9🛒🦉G♟🐍🚙🐀🔥🐲🔮📜<T🪄'),
]
SHAPES = {
 'G': (44, '<circle cx="9" cy="27" r="7"/><circle cx="35" cy="27" r="7"/><path d="M16 27h12M26 4l-8 6h9l-8 7"/>'),
 'T': (40, '<path d="M20 5 37 34H3zM20 5v29"/><circle cx="20" cy="22.5" r="4.6"/>'),
 'L': (20, '<path d="M10 12v24"/><circle cx="10" cy="24" r="7"/>'),
 'W': (54, '<path d="M2 14 30 24"/><ellipse cx="35" cy="26" rx="5" ry="3" transform="rotate(18 35 26)"/><path d="M45 22q3 1 0 5M50 22q3 1 0 5"/>'),
 '/': (-2, '<path d="M9 33 19 13"/>'),
}


def draw(code):
    x, d = 2, ''
    for c in code:
        if c == '_':
            x += 8
        elif c == '<':
            x -= 16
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


def raw(name, t, code):
    return (f'<div class="mk-item"><button type="button" class="mk-rawc" data-c="{E(t)}">{draw(code)}<small>{E(name)}</small></button>'
            f'<button type="button" class="mk-save" data-save="{E(name)}">存成圖片</button></div>')


ANIMALS = [('bunny', '兔兔'), ('cat', '貓咪'), ('bear', '熊熊'), ('owl', '貓頭鷹')]
FACES = [('o-o', '圓眼鏡'), ('⚯', '細眼鏡'), ('•ᴗ•', '開心'), ('-ᴗ-', '瞇眼')]
ITEMS = ['🪄', '✉️', '🧹', '📖', '🕯️', '🔮', '🧪', '🦉', '🍫', '⚡']
MARKS = [('ϟ', '閃電'), ('✧', '星光'), ('☾', '月亮'), ('', '不加')]


def check(name, t):
    # •̀ 這類也算疊加字元，穩定版一律不收
    bad = [c for c in t if unicodedata.category(c) in ('Mn', 'Me', 'Cf') and c != '\ufe0f']
    assert not bad and t == t.strip(), (name, t, bad)


def btn(name, t):
    return f'<button type="button" data-c="{E(t)}"><span class="mk-g">{E(t)}</span><small>{E(name)}</small></button>'


def opts(attr, items):
    return ''.join(f'<button type="button" data-{attr}="{E(v)}" aria-pressed="{"true" if i == 0 else "false"}">{E(l)}</button>' for i, (v, l) in enumerate(items))


def main():
    secs = ''
    for sid, h, p, items in SECTIONS:
        for n, t in items:
            check(n, t)
        secs += (f'<section class="mk-sec" id="{sid}" aria-labelledby="mk-h-{sid}"><div class="mk-hd"><h2 id="mk-h-{sid}">{h}</h2><p>{p}</p></div>'
                 f'<div class="mk-list" data-sec="{sid}">' + ''.join(btn(n, t) for n, t in items) + '</div></section>\n')
    for n, t in BIG:
        check(n, t)
    secs += ('<section class="mk-sec" id="big" aria-labelledby="mk-h-big"><div class="mk-hd"><h2 id="mk-h-big">大型魔法顏文字</h2><p>好幾行的大圖，適合貼文和留言。聊天室字型不同，直線可能會有一點點歪。</p></div>'
             '<div class="mk-list mk-big" data-sec="big">' + ''.join(btn(n, t) for n, t in BIG) + '</div></section>\n')
    rawsec = ('<section class="mk-sec mk-raw" id="stacked" aria-labelledby="mk-h-raw"><div class="mk-hd"><h2 id="mk-h-raw">原版疊字：符號疊在同一格</h2>'
              '<p>點圖案會複製原本的疊字，外觀由對方的手機決定，有些 App 會掉一塊。<strong>想要跟圖上一模一樣，就按「存成圖片」</strong>，透明背景，貼到哪裡都不會散掉。</p></div>'
              '<div class="mk-color" role="group" aria-label="圖片顏色"><span>圖片顏色</span><button type="button" data-ink="#111111" aria-pressed="true">黑線</button>'
              '<button type="button" data-ink="#ffffff" aria-pressed="false">白線（貼深色背景）</button></div>'
              '<div class="mk-list" data-sec="stacked">' + ''.join(raw(*r) for r in RAW) + '</div></section>\n')
    n = sum(len(s[3]) for s in SECTIONS) + len(BIG)
    top = f'''<!-- 由 make_top.py 產生，請勿手改 -->
<h1><span class="hl">魔法顏文字</span>：眼鏡、閃電、魔杖一鍵複製</h1>
<p class="lead">哈利波特風的似顏文字和符號，點一下就複製。有 {len(RAW)} 款原版疊字，也有 {n} 款不疊字的穩定版，貼到 LINE、IG、Threads 比較不會掉字。</p>
<div class="mk-quick mk-list" data-sec="top">{''.join(btn(a, b) for a, b in [('眼鏡＋閃電', '⚯ ϟ'), ('月台', '[ 9¾ ]'), ('送信的貓頭鷹', '(◉Θ◉)っ✉'), ('戴眼鏡施咒', '(o-o)⊃━☆ﾟ.*ϟ')])}</div>
<div class="mk-mix" data-copied="已複製" data-fail="複製失敗，請長按選取">
  <div class="mk-stage"><button type="button" class="mk-out" id="mk-out" aria-live="polite" aria-label="複製這隻魔法小動物"></button>
    <div class="mk-act"><button type="button" class="mk-copy" id="mk-copy">複製</button><button type="button" class="mk-rand" id="mk-rand">隨機一隻</button></div></div>
  <div class="mk-ctl"><h2 class="mk-t">做一隻魔法小動物</h2>
    <div class="mk-row"><p class="mk-l">動物</p><div class="mk-o" role="group" aria-label="動物">{opts('n', ANIMALS)}</div></div>
    <div class="mk-row"><p class="mk-l">表情</p><div class="mk-o" role="group" aria-label="表情">{opts('f', FACES)}</div></div>
    <div class="mk-row"><p class="mk-l">拿著</p><div class="mk-o mk-em" role="group" aria-label="拿著">{opts('i', [(x, x) for x in ITEMS])}</div></div>
    <div class="mk-row"><p class="mk-l">旁邊</p><div class="mk-o" role="group" aria-label="旁邊">{opts('m', MARKS)}</div></div></div>
</div>
{rawsec}{secs}'''
    (HERE / 'top.zh.html').write_text(top, encoding='utf-8')
    print('ok', n)


main()
