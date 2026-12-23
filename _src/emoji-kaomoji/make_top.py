"""emoji 顏文字組合：由這裡的資料產生 top.<語言>.html，並把款式數量寫進 meta.json。
中文內容在這個檔案，英日西泰在 locales.py（各自在地化，不是翻譯）。

臉、emoji、圖鑑都只寫在這個檔案，產生後就是網頁原始碼裡的按鈕；
main.js 只讀按鈕上的字，沒有第二份資料。
改完先跑 python3 _src/emoji-kaomoji/make_top.py，再跑 python3 build.py。
"""
import html, json, pathlib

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
NEW = set('🫶🫰🫵🫧🪷🫷🫸🩷🩵')
GROUPS = [
    ('hand', '手勢', '🫶 🫰 👍 👎 ✌️ 🤞 🤟 🤘 🤙 👌 ☝️ 🫵 👋 ✋ 🖐️ 🫷 🫸 ✊ 👏 🙌 🙏 💪'),
    ('heart', '愛心', '🩷 ❤️ 🧡 💛 💚 🩵 💙 💜 🤎 🤍 💕 💌'),
    ('animal', '貓咪動物', '🐾 🐈 🐈‍⬛ 🐱 🐰 🐇 🐶 🐻 🐼 🐥 🐟 🧸'),
    ('cafe', '咖啡毛線', '☕ 🍵 🧋 🫖 🥐 🍰 🍪 🧁 🧶 🧵 🪡 🧣 📖'),
    ('flower', '花與甜點', '🌷 🌸 🌼 🌻 💐 🍀 🍓 🍒 🍑 🎀 ✨ 🫧'),
    ('festive', '過節', '🧧 🍊 🧨 🎆 🎂 🎁 🎉 🎄 ⛄ ❄️'),
]
HAND = GROUPS[0][2].split()
DEF = TONE  # 圖鑑用的膚色：中日用淺膚色，英西泰用預設黃
tone = lambda e: e.replace(VS, '') + DEF if e in HAND and DEF else e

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


ZH = dict(
    h1='<span class="hl">emoji 顏文字</span>組合產生器',
    lead='選一張臉，配一個 emoji，做出 {ex} 這種小人，點一下就複製。',
    copy='複製', rand='隨機一個', aria_copy='複製這個顏文字', copied='已複製', fail='複製失敗，請長按選取',
    warn='這個 emoji 比較新，對方的手機要 iOS {i} 或 Android {a} 以上才看得到。',
    face='臉', pos='位置', emoji='emoji', tone='膚色', accent='點綴', none='不加', tag='較新 emoji', tabs_aria='emoji 分類',
    poses=['放左邊', '放右邊', '兩邊都放', '抱住', '放後面'],
    groups={g: n for g, n, _ in GROUPS}, lists={}, faces=[n for _, n in FACES], tones=[n for _, n in TONES], accents=[n for _, n in ACCENTS],
    intro='懶得搭？下面 {n} 個可以直接點。寫著「較新 emoji」的，對方手機太舊時會看到方框。',
    cats=CATALOG)


def new(e): return any(c in NEW for c in e)


def chip(text, tag=''):
    return f'<button type="button"{f' data-v="{E(tag)}"' if tag and new(text) else ""}>{E(text)}</button>'


def flat(items):
    return [x for it in items for x in (it[1] if isinstance(it, tuple) else [it])]


def rows(items, g, tag):
    out, run = '', []
    def flush():
        nonlocal out, run
        if run:
            out += f'<div class="ek-list" data-sec="{g}">{"".join(chip(x, tag) for x in run)}</div>'
            run = []
    for it in items:
        if isinstance(it, tuple):
            flush()
            out += f'<h3 class="ek-sub">{E(it[0])}</h3><div class="ek-list" data-sec="{g}">{"".join(chip(x, tag) for x in it[1])}</div>'
        else:
            run.append(it)
    flush()
    return out


def page(L, deftone):
    seen = [x for *_, items in L['cats'] for x in flat(items)]
    for *_, items in L['cats']:
        f = flat(items)
        assert len(f) == len(set(f)), {x for x in f if f.count(x) > 1}
    assert '\ufe0e' not in ''.join(seen), '混進文字樣式符號'
    assert len(L['faces']) == len(FACES) and len(L['tones']) == len(TONES) and len(L['accents']) == len(ACCENTS)
    n = len(seen)
    on = lambda b: str(bool(b)).lower()
    groups = [(g, L['groups'][g], L['lists'].get(g, es).split()) for g, _, es in GROUPS]
    ex = left('🧶', N)
    faces = ''.join(f'<button type="button" data-f="{E(f)}" aria-pressed="{on(i == 0)}" aria-label="{E(L["faces"][i])}">{E(f)}</button>' for i, (f, _) in enumerate(FACES))
    tabs = ''.join(f'<button type="button" role="tab" id="ek-t-{g}" data-g="{g}" aria-controls="ek-p-{g}" aria-selected="{on(g == "cafe")}">{E(nm)}</button>' for g, nm, _ in groups)
    panels = ''.join(f'<div class="ek-em" role="tabpanel" id="ek-p-{g}" aria-labelledby="ek-t-{g}"{"" if g == "cafe" else " hidden"}>'
                     + ''.join(f'<button type="button" data-e="{e}"{" data-hand" if g == "hand" else ""} aria-pressed="{on(e == "🧶")}">{e}</button>' for e in es) + '</div>' for g, nm, es in groups)
    tones = ''.join(f'<button type="button" data-tone="{t}" aria-pressed="{on(t == deftone)}" aria-label="{E(L["tones"][i])}">✋{t}</button>' for i, (t, _) in enumerate(TONES))
    poses = ''.join(f'<button type="button" data-p="{p}" aria-pressed="{on(p == "left")}">{E(L["poses"][i])}</button>' for i, p in enumerate(('left', 'right', 'both', 'hug', 'after')))
    accs = ''.join(f'<button type="button" data-a="{a}" aria-pressed="{on(a == "💗")}" aria-label="{E(L["accents"][i])}">{a or E(L["none"])}</button>' for i, (a, _) in enumerate(ACCENTS))
    cat = ''.join(f'''
<section class="ek-sec" id="{g}" aria-labelledby="ek-h-{g}">
  <div class="ek-hd"><h2 id="ek-h-{g}">{E(h)}</h2><p>{E(d)}</p></div>
  {rows(items, g, L["tag"])}
</section>''' for g, h, d, items in L['cats'])
    return n, f'''<!-- 由 make_top.py 產生，請勿手改 -->
<h1>{L["h1"]}</h1>
<p class="lead">{E(L["lead"]).format(ex='<span class="ek-ex">' + E(ex) + '</span>')}</p>

<div class="ek-mix" data-tone0="{deftone}" data-copied="{E(L["copied"])}" data-fail="{E(L["fail"])}" data-warn="{E(L["warn"])}">
  <div class="ek-stage">
    <button type="button" class="ek-out" id="ek-out" aria-live="polite" aria-label="{E(L["aria_copy"])}">{E(ex)}</button>
    <div class="ek-act">
      <button type="button" class="ek-copy" id="ek-copy">{E(L["copy"])}</button>
      <button type="button" class="ek-rand" id="ek-rand">{E(L["rand"])}</button>
    </div>
    <p class="ek-warn" id="ek-warn" hidden></p>
  </div>
  <div class="ek-ctl">
    <div class="ek-row"><p class="ek-l" id="ek-lf">{E(L["face"])}</p><div class="ek-faces" role="group" aria-labelledby="ek-lf">{faces}</div></div>
    <div class="ek-row"><p class="ek-l" id="ek-lp">{E(L["pos"])}</p><div><div class="ek-pos" role="group" aria-labelledby="ek-lp">{poses}</div><div class="ek-tone" id="ek-acc" role="group" aria-label="{E(L["accent"])}" hidden><span>{E(L["accent"])}</span>{accs}</div></div></div>
    <div class="ek-row"><p class="ek-l">{E(L["emoji"])}</p><div><div class="ek-tabs" role="tablist" aria-label="{E(L["tabs_aria"])}">{tabs}</div>{panels}
      <div class="ek-tone" id="ek-tone" role="group" aria-label="{E(L["tone"])}" hidden><span>{E(L["tone"])}</span>{tones}</div></div></div>
  </div>
</div>

<div class="ek-cat">
  <p class="ek-intro">{E(L["intro"]).format(n=n)}</p>{cat}
</div>
'''


def build():
    global DEF
    import sys
    sys.path.insert(0, str(HERE))
    import locales
    me = sys.modules[__name__]
    DEF = ''
    plain = locales.build(me)
    DEF = TONE
    light = locales.build(me)
    pages = {'zh': (ZH, TONE), 'en': (plain['en'], ''), 'ja': (light['ja'], TONE), 'es': (plain['es'], ''), 'th': (plain['th'], '')}
    mp = HERE / 'meta.json'
    M = json.loads(mp.read_text(encoding='utf-8'))
    M['langs'] = ['zh']  # 待辦：en/ja/es/th 補好 art.<語言>.html 與 build.py 的 es、th 設定後，改成 list(pages)
    for lang, (L, t) in pages.items():
        n, out = page(L, t)
        (HERE / f'top.{lang}.html').write_text(out, encoding='utf-8')
        if 'meta' in L:
            fill = lambda v: v.replace('{n}', str(n)) if isinstance(v, str) else [fill(x) for x in v]
            M['lang'][lang] = {a: fill(b) for a, b in L['meta'].items()}
        else:
            assert f'{n} 個現成款式' in M['lang'][lang]['desc'], n
        print(lang, n, '款')
    mp.write_text(json.dumps(M, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build()
