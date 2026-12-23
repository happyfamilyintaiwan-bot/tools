"""emoji 顏文字組合：由這裡的資料產生 top.html。

臉、emoji、圖鑑都只寫在這個檔案，產生後就是網頁原始碼裡的按鈕；
main.js 只讀按鈕上的字，沒有第二份資料。
改完先跑 python3 _src/emoji-kaomoji/make_top.py，再跑 python3 build.py。
"""
import html, pathlib

HERE = pathlib.Path(__file__).parent
E = lambda s: html.escape(s, quote=True)
VS = '\ufe0f'
TONE = '\U0001F3FB'
TONES = [('', '預設黃'), ('\U0001F3FB', '淺膚色'), ('\U0001F3FC', '中淺膚色'), ('\U0001F3FD', '中膚色'), ('\U0001F3FE', '中深膚色'), ('\U0001F3FF', '深膚色')]

FACES = [("'-'", '淡定'), ("'ᵕ'", '微笑'), ("˶'ᵕ'˶", '害羞'), ('˙༥˙', '發呆'), ('•ᴗ•', '開心'), ('˘ᵕ˘', '滿足'),
         ('˘³˘', '親親'), ('>ᴗ<', '興奮'), (';ᴗ;', '感動'), ("'o'", '驚訝'), ('-_-', '無言'), ("'^'", '不服氣'),
         ('⸝⸝> ̫ <⸝⸝', '害羞到瞇眼'), ('˶ᵔᵕᵔ˶', '笑到臉紅'), ('>⩊<', '用力笑'), ('ᐢ•ᴗ•ᐢ', '兔兔耳'), ('^•ﻌ•^', '貓貓'), ('òᴗó', '加油'), ('´꒳`', '療癒'), ('ᴗ ̫ ᴗ', '睡著')]
ACCENTS = [('💗', '愛心'), ('✨', '亮晶晶'), ('💫', '星星'), ('💭', '想想'), ('🎀', '蝴蝶結'), ('🎶', '音符'), ('', '不加')]

# Emoji 14（iOS 15.4 起）與 Emoji 15（iOS 16.4 起）比較新，舊手機會變方框
NEW = set('🫶🫰🫵🫧🫷🫸🩷🩵')
GROUPS = [
    ('hand', '手勢', '🫶 🫰 👍 👎 ✌️ 🤞 🤟 🤘 🤙 👌 ☝️ 🫵 👋 ✋ 🖐️ 🫷 🫸 ✊ 👏 🙌 🙏 💪'),
    ('heart', '愛心', '🩷 ❤️ 🧡 💛 💚 🩵 💙 💜 🤎 🤍 💕 💌'),
    ('animal', '貓咪動物', '🐾 🐈 🐈‍⬛ 🐱 🐰 🐇 🐶 🐻 🐼 🐥 🐟 🧸'),
    ('cafe', '咖啡毛線', '☕ 🍵 🧋 🫖 🥐 🍰 🍪 🧁 🧶 🧵 🪡 🧣 📖'),
    ('flower', '花與甜點', '🌷 🌸 🌼 🌻 💐 🍀 🍓 🍒 🍑 🎀 ✨ 🫧'),
    ('festive', '過節', '🧧 🍊 🧨 🎆 🎂 🎁 🎉 🎄 ⛄ ❄️'),
]
HAND = GROUPS[0][2].split()
tone = lambda e, t=TONE: e.replace(VS, '') + t if e in HAND and t else e

# 五種放法；main.js 的 compose() 用同一套規則
def left(e, f): return f'({tone(e)}{f} )'
def right(e, f): return f'( {f} {tone(e)})'
def hug(e, f):
    a, b = ('🫸', '🫷') if e in ('🫷', '🫸') else (e, e)
    return f'{tone(a)}){f}({tone(b)}'
def peek(e, f): return f'{f}({tone(e)}'      # 只有一邊，像從旁邊伸手
def after(e, f, a='💗'): return f'({f}){tone(e)}{a}'   # 日本流行的「臉＋手＋點綴」
def push(e, f): return f'{tone(e)}){f}'
def both(e, f): return f'({tone(e)}{f}{tone(e)})'

N, S, SHY, DOZE, J, C, K, X, M, O, B, P, KYU, HEHE, W, BUN, CAT, GO, SOFT, ZZZ = [f for f, _ in FACES]
BLUSH = "'-'˶"  # 只有半邊腮紅，圖鑑專用
TRIOS = '''🎀🕯️🪞 🧶☕📖 🧺🌿🤍 🌷🤍🧺 🍓🥛🎀 🌙⭐☁️ 🐈🧶🕯️ 🥐☕📰 🧸🤎🍪 🍵🌿📖 🌸🍡🎐 🐚🌊🤍
🍒💌🎀 🎧🌧️🩶 🕰️📖☕ 🐇🌷🥛 🫖🍰🌼 📷🍂🤎 🪡🧵🤍 🍋🌼💛 🐾🐈🤎 🍑🩰🎀 🌲❄️🕯️ 🎄🧦🎁 🧧🍊✨ 🎂🕯️💐 ✈️🗺️☁️ 🌻☀️💛 🦢🩰🤍 🍄🌿🐿️'''.replace('🩶', '🖤').split()
CATALOG = [
    ('hobby', '日系流行：臉＋手＋愛心', '日本 X 上很多人這樣回覆。臉在前面，手和小點綴接在後面。', [
        after('🫶', KYU), after('👍', S), after('🫰', W), after('✌️', BUN, '💫'), after('👏', HEHE, '✨'), after('🙏', M, '✨'),
        after('👍', GO, '✨'), after('👋', J, '🎶'), after('🫶', BUN), after('☝️', SOFT, '💫'), after('👌', C, '✨'), after('🤙', X, '🎶'),
        after('💪', GO, '💫'), after('🙌', KYU, '✨'), after('✊', "'-'", '💫'), after('🫵', W), after('🐾', CAT, '🎀'), after('☕', SOFT, '💭'),
        after('🧶', HEHE), after('🌙', ZZZ, '💭')]),
    ('trio', 'emoji 組合：三個一組', '放在 IG 自介、限動或貼文最後一行，挑同色系的三個就很有味道。', TRIOS),
    ('hand', '手勢顏文字：比愛心、比讚、比耶', '回訊息最常用的一組。預設淺膚色，要換膚色到上面的組合器選。', [
        left('🫶', SHY), right('🫶', S), left('🫰', N), right('🫰', J), left('👍', N), right('👍', N), right('👎', N), left('✌️', N),
        both('✌️', X), left('🤞', N), left('🤟', J), left('🤘', N), left('🤙', N), left('👌', S), left('☝️', N), left('🫵', N), left('🖐️', N), right('✋', N),
        left('👋', J), left('✊', N), both('👏', X), both('🙌', X), left('🙏', M), both('💪', P), hug('🫸', DOZE), hug('🫸', X),
        push('🫸', DOZE), peek('🫷', DOZE), left('🫶', BLUSH)]),
    ('heart', '愛心顏文字：抱著愛心送給你', '把愛心換成對方喜歡的顏色，就是專屬的一句。', [
        left('🩷', SHY), right('🩵', S), right('🤍', N), left('❤️', J), right('💛', J), left('💜', C), right('💚', S), left('🤎', N),
        hug('🩷', DOZE), hug('🤍', C), both('💕', K), left('💌', SHY), right('💌', N), both('❤️', X), left('🩷', BLUSH), right('❤️', BLUSH)]),
    ('animal', '貓咪與小動物顏文字：貓掌、抱貓', '貓掌放兩邊，就是被貓咪抱住的樣子。', [
        hug('🐾', DOZE), left('🐾', SHY), right('🐾', S), left('🐈', N), right('🐈', N), left('🐈‍⬛', J), hug('🐱', C), both('🐾', X),
        left('🐰', J), right('🐇', N), left('🐶', X), hug('🐻', C), left('🧸', N), right('🐥', S), right('🐟', O),
        push('🐾', DOZE), peek('🐾', DOZE), left('🐾', BLUSH)]),
    ('cafe', '咖啡和毛線顏文字：午茶、編織日常', '織女、咖啡控的自介和限動用。', [
        right('☕', N), left('☕', C), left('🍵', C), right('🧋', J), left('🫖', S), right('🥐', S), left('🍰', X), right('🍪', O),
        left('🧶', N), right('🧶', J), hug('🧶', DOZE), both('🧶', B), left('🧣', C), right('🧵', N), left('📖', N)]),
    ('flower', '花和草莓顏文字：甜甜的小裝飾', '放在名字旁邊、照片文案的最後一行都好看。', [
        left('🌷', N), right('🌷', S), hug('🌷', C), left('🌸', SHY), right('🌻', J), left('💐', SHY), right('🍀', J), left('🍓', N),
        both('🍒', S), right('🍑', K), right('🎀', N), left('🎀', SHY), left('✨', N), both('✨', X), hug('🫧', DOZE)]),
    ('festive', '過年、生日、聖誕顏文字', '2027 除夕是 2 月 5 日，紅包和橘子先準備好。', [
        left('🧧', X), right('🧧', J), hug('🧧', DOZE), both('🍊', S), right('🧨', O), both('🎆', X), left('🎂', X), right('🎁', SHY),
        both('🎉', X), left('🎄', J), right('⛄', N), left('❄️', S)]),
]


def new(e): return any(c in NEW for c in e)

def chip(text, attr=''):
    cls = ' class="nw"' if new(text) else ''
    return f'<button type="button"{cls}{attr}>{E(text)}</button>'

def build():
    seen = [k for *_, items in CATALOG for k in items]
    dup = {k for k in seen if seen.count(k) > 1}
    assert not dup, dup
    assert '\ufe0e' not in ''.join(seen), '混進文字樣式符號'
    faces = ''.join(f'<button type="button" data-f="{E(f)}" aria-pressed="{str(i == 0).lower()}" aria-label="{n}">{E(f)}</button>' for i, (f, n) in enumerate(FACES))
    tabs = ''.join(f'<button type="button" role="tab" id="ek-t-{g}" data-g="{g}" aria-controls="ek-p-{g}" aria-selected="{str(g == "cafe").lower()}">{n}</button>' for g, n, _ in GROUPS)
    panels = ''
    for g, n, es in GROUPS:
        bs = ''.join(chip(e, f' data-e="{e}"' + (' data-hand' if g == 'hand' else '') + f' aria-pressed="{str(e == "🧶").lower()}"') for e in es.split())
        panels += f'<div class="ek-em" role="tabpanel" id="ek-p-{g}" aria-labelledby="ek-t-{g}"{"" if g == "cafe" else " hidden"}>{bs}</div>'
    tones = ''.join(f'<button type="button" data-tone="{t}" aria-pressed="{str(t == TONE).lower()}" aria-label="{n}">✋{t}</button>' for t, n in TONES)
    poses = ''.join(f'<button type="button" data-p="{p}" aria-pressed="{str(p == "left").lower()}">{n}</button>' for p, n in (('left', '放左邊'), ('right', '放右邊'), ('both', '兩邊都放'), ('hug', '抱住'), ('after', '放後面')))
    accs = ''.join(f'<button type="button" data-a="{a}" aria-pressed="{str(a == "💗").lower()}" aria-label="點綴：{n}">{a or "不加"}</button>' for a, n in ACCENTS)
    cat = ''.join(f'''
<section class="ek-sec" id="{g}" aria-labelledby="ek-h-{g}">
  <div class="ek-hd"><h2 id="ek-h-{g}">{h}</h2><p>{d}</p></div>
  <div class="ek-list" data-sec="{g}">{"".join(chip(k) for k in items)}</div>
</section>''' for g, h, d, items in CATALOG)
    n = len(seen)
    out = f'''<!-- 由 make_top.py 產生，請勿手改 -->
<h1><span class="hl">emoji 顏文字</span>組合產生器</h1>
<p class="lead">選一張臉，配一個 emoji，做出 {E(left("🧶", N))} 這種小人，點一下就複製。</p>

<div class="ek-mix">
  <div class="ek-stage">
    <button type="button" class="ek-out" id="ek-out" aria-live="polite" aria-label="複製這個顏文字">{E(left("🧶", N))}</button>
    <div class="ek-act">
      <button type="button" class="ek-copy" id="ek-copy">複製</button>
      <button type="button" class="ek-rand" id="ek-rand">隨機一個</button>
    </div>
    <p class="ek-warn" id="ek-warn" hidden></p>
  </div>
  <div class="ek-ctl">
    <div class="ek-row"><p class="ek-l" id="ek-lf">臉</p><div class="ek-faces" role="group" aria-labelledby="ek-lf">{faces}</div></div>
    <div class="ek-row"><p class="ek-l" id="ek-lp">位置</p><div><div class="ek-pos" role="group" aria-labelledby="ek-lp">{poses}</div><div class="ek-tone" id="ek-acc" role="group" aria-label="點綴" hidden><span>點綴</span>{accs}</div></div></div>
    <div class="ek-row"><p class="ek-l">emoji</p><div><div class="ek-tabs" role="tablist" aria-label="emoji 分類">{tabs}</div>{panels}
      <div class="ek-tone" id="ek-tone" role="group" aria-label="膚色" hidden><span>膚色</span>{tones}</div></div></div>
  </div>
</div>

<div class="ek-cat">
  <p class="ek-intro">懶得搭？下面 {n} 個可以直接點。右上角有小點的用了比較新的 emoji，iPhone 要更新到 iOS 16.4 以上才都看得到。</p>{cat}
</div>
'''
    (HERE / 'top.html').write_text(out, encoding='utf-8')
    print('圖鑑', n, '款；臉', len(FACES), '；emoji', sum(len(g[2].split()) for g in GROUPS))

if __name__ == '__main__':
    build()
