#!/usr/bin/env python3
"""產生魔法顏文字的 top.zh.html。改素材只改這支，再跑 python3 _src/magic-kaomoji/make_top.py。
穩定版的規則（會自動檢查）：不用疊加字元、不用隱形字元、開頭結尾沒有空白，貼到別的 App 才不會掉字。"""
import html, pathlib, unicodedata
E = html.escape
HERE = pathlib.Path(__file__).parent

SECTIONS = [
 ('glasses', '眼鏡和閃電', '最好認的一組。閃電放在眼鏡旁邊，不疊在上面，貼到哪裡都還在。', [
  ('眼鏡＋閃電', '⚯ ϟ'), ('閃電眼鏡', '⚡⚯'), ('閃電夾眼鏡', 'ϟ⚯ϟ'), ('方圓眼鏡', 'o-o ϟ'), ('眼鏡 emoji', '👓⚡'), ('戴眼鏡的人', '(⌐o-o)'),
  ('戴眼鏡微笑', '( o‿o )⚡'), ('額頭有閃電', '(ϟo-o)'), ('眼鏡舉手', '(o-o)ノϟ'), ('一行符號', '⚯ ϟ 9¾ ◬ ☾ ✧')]),
 ('wand', '魔杖和施咒', '揮一下就有星星。', [
  ('施咒', '(∩｀-´)⊃━☆ﾟ.*･｡ﾟ'), ('揮魔杖', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧'), ('戴眼鏡施咒', '(o-o)⊃━☆ﾟ.*ϟ'), ('輕輕一揮', '( •ᴗ•)⊃━✧'), ('魔杖', '━━━━━☆ﾟ.*･｡'), ('對決', '(•ᴗ•)⊃━ϟ━⊂(-_-)'),
  ('發光', '─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ'), ('魔杖 emoji', '🪄✨'), ('魔法書', '📖🪄✨'), ('魔藥課', '🧪🫧⚗️')]),
 ('owl', '貓頭鷹、信和掃帚', '收信、趕車、飛行課。', [
  ('貓頭鷹', '(◉Θ◉)'), ('送信的貓頭鷹', '(◉Θ◉)っ✉'), ('張開翅膀', 'ʚ(◉Θ◉)ɞ'), ('貓頭鷹來信', '🦉✉️'), ('掃帚', '══════≡≡≡彡'), ('騎掃帚', '(o-o)══≡≡彡'),
  ('有翅膀的金球', 'ʚ●ɞ'), ('金球 emoji', '🪽🟡🪽'), ('月台', '[ 9¾ ]'), ('趕火車', '🚂 9¾ 🛒💨')]),
 ('caption', '限動、自介用的一整串', '看劇心得、萬聖節、主題派對，貼在句子後面就好。', [
  ('入學', '🚂 9¾ 🦉⚡👓'), ('城堡夜晚', '🏰🌙🦉🕯️'), ('追劇', '⚡👓📺🍿'), ('魔法課', '🪄📜🧪🔮'), ('飛行課', '🧹💨☁️'), ('飛龍', '🐉🔥🥚'),
  ('紅金獅子', '🦁❤️💛'), ('綠銀蛇', '🐍💚🤍'), ('藍銅老鷹', '🦅💙🤎'), ('黃黑獾', '🦡💛🖤'), ('分隔線・閃電', '─── ϟ ───'), ('分隔線・魔法', '✧･ﾟ ⚯ ϟ ◬ ﾟ･✧')]),
]
BIG = [('貓頭鷹送信', ',___,\n(◉,◉)\n/)✉(\\\n-"-"-'), ('戴眼鏡的貓頭鷹', ',___,\n(o-o)ϟ\n/)_)\n-"-"-'),
 ('兔兔去趕火車', '(\\_/)\n( o-o ) 9¾\n/>🎫 🚂💨'), ('貓咪上魔藥課', '/\\_/\\\n( •ᴗ• ) ☾\n/>🧪 <\\'), ('熊熊點蠟燭', 'ʕ •ᴗ• ʔ ✧\n/>🕯️ <\\'), ('兩個人看劇', '(o-o) (•ᴗ•)\n/>📺🍿<\\')]
RAW = [('閃電疊在眼鏡上', '\u26af\u035b'), ('三角、圓、線疊在一起', '◌\u20d2\u20d8\u20e4'), ('掃帚（古文字）', '\U000100C6 ˒˒'), ('月台', '9¾'), ('整串', '\u26af\u035b \U000100C6 ˒˒ 9¾')]
# 疊字在很多電腦字型會變空白或方框，所以按鈕上放示意圖，複製的仍是原字
SVG = '<svg viewBox="0 0 {w} 34" height="38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">{d}</svg>'
GL = SVG.format(w=44, d='<circle cx="9" cy="25" r="7"/><circle cx="35" cy="25" r="7"/><path d="M16 25h12M25 3l-7 6h8l-7 6"/>')
TRI = SVG.format(w=40, d='<path d="M20 3 37 32H3zM20 3v29"/><circle cx="20" cy="22.500" r="8.500"/>')
PIC = {'閃電疊在眼鏡上': GL, '三角、圓、線疊在一起': TRI, '整串': GL + E(' \U000100C6 ˒˒ 9¾')}
ANIMALS = [('bunny', '兔兔'), ('cat', '貓咪'), ('bear', '熊熊'), ('owl', '貓頭鷹')]
FACES = [('o-o', '圓眼鏡'), ('⚯', '細眼鏡'), ('•ᴗ•', '開心'), ('-ᴗ-', '瞇眼')]
ITEMS = ['🪄', '✉️', '🧹', '📖', '🕯️', '🔮', '🧪', '🦉', '🍫', '⚡']
MARKS = [('ϟ', '閃電'), ('✧', '星光'), ('☾', '月亮'), ('', '不加')]


def check(name, t):
    # •̀ 這類也算疊加字元，穩定版一律不收
    bad = [c for c in t if unicodedata.category(c) in ('Mn', 'Me', 'Cf') and c != '\ufe0f']
    assert not bad and t == t.strip(), (name, t, bad)


def btn(name, t):
    return f'<button type="button" data-c="{E(t)}"><span class="mk-g">{PIC.get(name) or E(t)}</span><small>{E(name)}</small></button>'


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
    secs += ('<section class="mk-sec mk-raw" id="stacked" aria-labelledby="mk-h-raw"><div class="mk-hd"><h2 id="mk-h-raw">網路上流傳的疊字版</h2><p><strong>這一區貼出去可能會跑掉。</strong>它們是把好幾個符號疊在同一格，有些 App 會把疊上去的部分拿掉。按鈕上是示意圖，貼完先看一眼，不見了就改用上面的穩定版。</p></div>'
             '<div class="mk-list" data-sec="stacked">' + ''.join(btn(n, t) for n, t in RAW) + '</div></section>\n')
    n = sum(len(s[3]) for s in SECTIONS) + len(BIG)
    top = f'''<!-- 由 make_top.py 產生，請勿手改 -->
<h1><span class="hl">魔法顏文字</span>：眼鏡、閃電、魔杖一鍵複製</h1>
<p class="lead">哈利波特風的似顏文字和符號，點一下就複製。{n} 款都是不疊字的穩定版，貼到 LINE、IG、Threads 比較不會掉字。</p>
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
{secs}'''
    (HERE / 'top.zh.html').write_text(top, encoding='utf-8')
    print('ok', n)


main()
