"""emoji 顏文字組合：英、日、西、泰、印尼文版內容。

不是中文版的翻譯。每種語言的分區、例子和用字，依 2026-12-23 查到的 Google 建議字與搜尋趨勢各自寫：
  英文：kaomoji with emoji、emoji combos、kaomoji hug；讀者含菲律賓、新加坡、美國
  日文：いいね 顔文字、ホビ垢、量産型、絵文字 組み合わせ（おしゃれ、3つ、意味）；過年用門松、日出，不用紅包
  西文：主打 combinaciones de emojis，照顏色搜（negros、rosa、azules）；「kaomoji para copiar y pegar」留給 /es/kaomoji-symbols/；十二顆葡萄、mate
  泰文：主打 อิโมจิน่ารัก，IG 文案照主題搜（ทะเล、คาเฟ่、ดอกไม้）；ไหว้、潑水節、水燈節
  印尼文：主打 emot lucu、kombinasi emoji（aesthetic、照顏色、pantai）、WA 回覆、peluk jauh、buat pacar；Lebaran 用月亮和清真寺（沒有 ketupat emoji）
圖鑑項目可以是字串，或 (小標, [字串…])。
"""


def build(k):
    left, right, hug, both, after, push, peek = k.left, k.right, k.hug, k.both, k.after, k.push, k.peek
    N, S, SHY, DOZE, J, C, K, X, M, O, B, P, KYU, HEHE, W, BUN, CAT, GO, SOFT, ZZZ = [f for f, _ in k.FACES]
    BLUSH = k.BLUSH

    en = dict(
        h1='<span class="hl">Kaomoji with emoji</span> maker',
        lead='Pick a face, add an emoji, tap to copy. You get little guys like {ex}.',
        copy='Copy', rand='Surprise me', aria_copy='Copy this kaomoji', copied='Copied', fail='Couldn’t copy. Long-press to select it',
        warn='This emoji is fairly new. The other person needs iOS {i} or Android {a} to see it.',
        face='Face', pos='Position', emoji='Emoji', tone='Skin tone', accent='Extra', none='None', tag='newer emoji', tabs_aria='Emoji groups',
        poses=['Left', 'Right', 'Both', 'Hug', 'After'],
        groups=dict(hand='Hands', heart='Hearts', animal='Animals', cafe='Cozy', flower='Sweet', festive='Holidays'),
        lists=dict(festive='🎂 🎁 🎉 🎈 🎄 ⛄ ❄️ 🎃 👻 🎆 🥂 🧧'),
        faces=['unbothered', 'smile', 'blushing', 'blank stare', 'happy', 'content', 'kiss', 'excited', 'touched', 'surprised', 'speechless', 'pouting',
               'squealing', 'blushing laugh', 'big laugh', 'bunny ears', 'kitty', 'determined', 'soft', 'asleep'],
        tones=['default yellow', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'],
        accents=['heart', 'sparkles', 'dizzy star', 'thought bubble', 'bow', 'music', 'none'],
        intro='Rather just grab one? All {n} below are tap-to-copy. The ones marked “newer emoji” may show up as an empty box on older phones.',
        cats=[
            ('reply', 'Kaomoji with emoji for quick replies', 'For when “ok” feels cold and a paragraph feels like a lot.', [
                ('Thank you', [after('🫶', KYU), left('🙏', M), after('💐', HEHE, '✨'), right('💌', S)]),
                ('Good luck / you got this', [after('💪', GO, '✨'), left('🤞', N), after('🍀', J, '✨'), both('👏', X)]),
                ('Yes, agreed, same', [left('👍', N), after('👌', C, '✨'), right('💯', GO), left('☝️', N)]),
                ('Good night', [after('🌙', ZZZ, '💭'), hug('🧸', ZZZ), left('🛏️', C), right('⭐', C)]),
                ('Miss you / sorry', [right('💔', M), left('🥺', "'^'"), hug('🫂', M), after('🌧️', M, '💭')]),
            ]),
            ('trio', 'Cute emoji combos for your bio', 'Three is enough: one main character and two in the same mood.', [
                ('Soft and girly', '🎀🩰🦢 🍓🥛🎀 🌷💌🤍 🧸🍼☁️ 🐇🌸🥛 🍒💋🎀'.split()),
                ('Cozy', '🧶☕🐈 🕯️📖🍂 🧦🍪📺 🫖🍰🌼 🎧🌧️🛋️'.split()),
                ('Clean and green', '🍵🌿🤍 🧘🏻‍♀️🍋💧 🥑🌱☀️ 🌿📓🤍'.replace('🏻', '').split()),
                ('Beach', '🌊🐚🤍 🌴🥥☀️ 🌅🐠🩵 ⛱️🍹🕶️'.replace('🩵', '💙').split()),
                ('Dark', '🖤🕷️🌙 🥀🕯️🖤 🎱🖤🎧 🦇🍷🌑'.split()),
            ]),
            ('hug', 'Hug kaomoji', 'Put the same emoji on both sides and the face gets hugged.', [
                hug('🫂', C), hug('🧸', DOZE), hug('🐾', DOZE), hug('🤍', C), hug('🫸', DOZE), hug('💗', KYU), hug('🐻', S), hug('🧶', DOZE),
                push('🫸', DOZE), peek('🫷', DOZE), hug('🌷', C), hug('☁️', ZZZ)]),
            ('heart', 'Heart hands and heart kaomoji', 'Swap the heart for their favorite color.', [
                left('🫶', SHY), right('🫶', S), left('🫰', N), after('🫶', BUN), left('❤️', J), right('🤍', N), left('💜', C), right('💚', S),
                left('🖤', B), both('💕', K), left('💌', SHY), right('❤️', BLUSH)]),
            ('cat', 'Cat kaomoji: paws, naps and yarn', 'Paws on both sides look like a cat has claimed you.', [
                left('🐾', SHY), right('🐾', S), left('🐈', N), left('🐈‍⬛', J), hug('🐱', C), both('🐾', X), after('🐾', CAT, '🎀'), after('🧶', CAT, '💗'),
                right('🐟', O), push('🐾', DOZE), peek('🐾', DOZE), left('🐾', BLUSH)]),
            ('cozy', 'Coffee, books and knitting', 'Small everyday scenes for stories and captions.', [
                right('☕', N), left('☕', C), left('🍵', C), right('🧋', J), left('🍰', X), right('🍪', O), left('🧶', N), hug('🧦', C), left('🧣', C),
                left('📖', N), after('📚', SOFT, '💭'), after('🎧', C, '🎶')]),
            ('festive', 'Birthdays and holidays', 'Ready for the group chat before you’ve found the present.', [
                left('🎂', X), right('🎁', SHY), both('🎉', X), left('🎈', J), left('🎄', J), right('⛄', N), left('❄️', S), both('🎆', X), right('🥂', C),
                left('🎃', O), right('👻', O), left('🧧', X)]),
        ],
        meta=dict(
            name='Kaomoji with Emoji Maker',
            title='Kaomoji with Emoji Maker: Cute Emoji Combos to Copy & Paste',
            desc='Make kaomoji with emoji: 20 faces, over 80 emoji, five positions, then tap to copy. Plus {n} ready-made picks, from hug and cat kaomoji to cute emoji combos for your Instagram bio. Free, no sign-up.',
            app_desc='Free online maker for kaomoji with emoji. Pick a face, an emoji and a position, then tap to copy. Includes ready-made emoji combos.',
            features=['20 faces', 'Five positions: left, right, both, hug, after', 'Skin tones for hand emoji', '{n} ready-made picks', 'No sign-up, tap to copy'],
            howto='How to make a kaomoji with emoji'))

    ja = dict(
        h1='<span class="hl">絵文字つき顔文字</span>メーカー',
        lead='顔と絵文字を選ぶだけで、{ex} みたいな子ができます。タップでコピー。',
        copy='コピー', rand='おまかせ', aria_copy='この顔文字をコピー', copied='コピーしました', fail='コピーできませんでした。長押しで選択してください',
        warn='新しめの絵文字です。相手のスマホが iOS {i}／Android {a} 以上だと表示されます。',
        face='顔', pos='位置', emoji='絵文字', tone='肌の色', accent='そえる', none='なし', tag='新しめ絵文字', tabs_aria='絵文字の種類',
        poses=['左', '右', '両側', 'ぎゅっ', '後ろ'],
        groups=dict(hand='手', heart='ハート', animal='どうぶつ', cafe='カフェ・編み物', flower='花・スイーツ', festive='季節'),
        lists=dict(cafe='☕ 🍵 🧋 🫖 🥐 🍰 🍮 🍡 🍙 🧶 🧵 🪡 🧣 📖', festive='🎍 🌅 ⛩️ 🍊 🎂 🎁 🎉 🎄 ⛄ ❄️ 🌸 🎐 🎆 🍁'),
        faces=['すん', 'にこ', 'てれ', 'ぽかん', 'うれしい', 'しあわせ', 'ちゅ', 'わーい', 'うるうる', 'びっくり', '無言', 'むっ',
               'きゅん', 'にこにこ', 'きゃっ', 'うさみみ', 'ねこ', 'がんばる', 'ゆるい', 'すやすや'],
        tones=['黄色（標準）', '明るい', 'やや明るい', '中間', 'やや濃い', '濃い'],
        accents=['ハート', 'キラキラ', 'くるくる星', 'もくもく', 'リボン', '音符', 'なし'],
        intro='迷ったら下の {n} 個からどうぞ。タップでコピーできます。「新しめ絵文字」と書いてあるものは、古いスマホだと □ になることがあります。',
        cats=[
            ('hobby', 'ホビ垢・量産型っぽい顔文字', '顔のうしろに手とハート。リプの最後にそえるだけでかわいくなります。', [
                after('🫶', KYU), after('👍', S), after('🫰', W), after('✌️', BUN, '💫'), after('👏', HEHE, '✨'), after('🙏', M, '✨'), after('🫶', BUN),
                after('🤙', X, '🎶'), after('☝️', SOFT, '💫'), after('🙌', KYU, '✨'), after('🫵', W), after('🎀', HEHE, '✨')]),
            ('iine', 'いいねの顔文字', '「いいね！」「それな」「了解」を一発で。', [
                left('👍', N), right('👍', N), left('👍', SHY), both('👍', X), after('👍', GO, '✨'), after('👍', CAT, '💗'), after('👍', BUN, '💗'),
                left('👌', S), right('🙆‍♀️', J), left('💮', S), right('💯', GO), left('👏', HEHE)]),
            ('trio', '絵文字の組み合わせ：3つセット', 'プロフやストーリーの最後に。同じ色みで3つそろえると、ぐっとおしゃれに見えます。', [
                ('くすみカラー', '🕰️📖☕ 🧸🤎🍪 🕯️🗝️📜 🧺🌿🤍 🧶🪡🤎'.split()),
                ('ピンク', '🎀🩰🦢 🍓🥛🎀 🌸🍡💗 🍒💌🎀 🐇🌷🥛'.split()),
                ('海・空', '🐚🌊🤍 🌙⭐☁️ 🐬🫧💙 ✈️☁️🤍'.split()),
                ('推し活', '💿🎧🤍 🎫🚄💗 📷🎀✨ 🎤💡💙'.split()),
                ('和', '🍵🍡🌸 🎐🍉🌻 ♨️🍊⛄ 🍁🍠🤎'.split())]),
            ('animal', 'ねこ・うさぎの顔文字', '肉球で両側からはさむと、ねこにぎゅっとされている感じに。', [
                hug('🐾', DOZE), left('🐾', SHY), right('🐾', S), after('🐾', CAT, '🎀'), left('🐈', N), left('🐈‍⬛', J), hug('🐱', C), after('🐟', CAT, '💭'),
                left('🐰', J), after('🥕', BUN, '✨'), right('🐇', N), push('🐾', DOZE), peek('🐾', DOZE), left('🧸', N)]),
            ('heart', 'ハートの顔文字', '推しのメンカラに変えて使ってください。', [
                left('🩷', SHY), right('🩵', S), left('❤️', J), right('💛', J), left('💜', C), right('💚', S), right('🤍', N), hug('🤍', C),
                both('💕', K), left('💌', SHY), left('🫶', SHY), right('❤️', BLUSH)]),
            ('cafe', 'カフェ・編み物・おうち時間', '「今日はのんびり」の一言のかわりに。', [
                right('☕', N), left('🍵', C), left('🍮', X), right('🍡', J), left('🍙', S), right('🧋', J), left('🧶', N), hug('🧶', DOZE), left('🧣', C),
                right('🧵', N), left('📖', N), after('🌙', ZZZ, '💭')]),
            ('festive', 'あけおめ・クリスマス・お誕生日', '年末年始のあいさつは、これを1つそえるだけで十分です。', [
                left('🎍', S), right('🎍', J), after('🌅', X, '✨'), left('⛩️', C), both('🍊', S), left('🎂', X), right('🎁', SHY), both('🎉', X),
                left('🎄', J), right('⛄', N), left('❄️', S), right('🍰', J)]),
        ],
        meta=dict(
            name='絵文字つき顔文字メーカー',
            title='絵文字つき顔文字メーカー｜かわいい組み合わせをタップでコピペ',
            desc='顔と絵文字を選んで、かわいい顔文字を作れる無料メーカー。いいね、ホビ垢・量産型、ねこ、うさぎの顔文字から、おしゃれな絵文字の組み合わせ3つセットまで、コピペできる {n} 個もそろっています。登録不要。',
            app_desc='顔・絵文字・位置を選んで、絵文字つきの顔文字を作れる無料オンラインツール。タップでコピーできます。',
            features=['顔 20種類', '位置は5通り（左・右・両側・ぎゅっ・後ろ）', '手の絵文字は肌の色を変更可', 'そのまま使える {n} 個', '登録不要・タップでコピー'],
            howto='絵文字つき顔文字の作り方'))

    es = dict(
        h1='<span class="hl">Combinaciones de emojis</span> y caritas para copiar',
        lead='Elige una carita, súmale un emoji y toca para copiar. Salen cositas como {ex}.',
        copy='Copiar', rand='Al azar', aria_copy='Copiar esta carita', copied='Copiado', fail='No se pudo copiar. Mantén presionado para seleccionarlo',
        warn='Este emoji es algo nuevo. La otra persona necesita Android {a} o iOS {i} para verlo.',
        face='Carita', pos='Lugar', emoji='Emoji', tone='Tono de piel', accent='Extra', none='Nada', tag='emoji nuevo', tabs_aria='Tipos de emoji',
        poses=['Izq.', 'Der.', 'Ambos', 'Abrazo', 'Al final'],
        groups=dict(hand='Manos', heart='Corazones', animal='Animalitos', cafe='Café y tejido', flower='Flores', festive='Fiestas'),
        lists=dict(cafe='☕ 🧉 🍵 🧋 🥐 🍰 🍪 🧁 🧶 🧵 🪡 🧣 📖', festive='🍇 🥂 🎆 🎂 🎁 🎉 🎈 🎄 ⛄ ❄️ 💀 🌵'),
        faces=['tranqui', 'sonrisa', 'con pena', 'en las nubes', 'feliz', 'a gusto', 'besito', 'emoción', 'a punto de llorar', 'sorpresa', 'sin palabras', 'puchero',
               'muerta de amor', 'risa tierna', 'risa fuerte', 'orejas de conejo', 'gatito', 'con ganas', 'suave', 'dormidito'],
        tones=['amarillo', 'claro', 'medio claro', 'medio', 'medio oscuro', 'oscuro'],
        accents=['corazón', 'brillitos', 'estrella', 'nube de pensamiento', 'moño', 'música', 'nada'],
        intro='¿Prefieres algo listo? Aquí van {n}: toca y se copia. Los que dicen “emoji nuevo” pueden salir como un cuadrito en celulares viejos.',
        cats=[
            ('trio', 'Combinaciones de emojis por color', 'Para la bio o el feed de Instagram: tres emojis del mismo tono y listo.', [
                ('Rosa', '🎀🌷💗 🍓🧁🎀 🌸🦩💕 🩰🎀🦢'.split()),
                ('Negro', '🖤🕷️🌙 🎱🎧🖤 🐈‍⬛🕯️🖤 🥀🖤🔗'.split()),
                ('Azul', '💙🌊🐋 🫐💙🧿 🦋☁️💙 🧊🐟💙'.split()),
                ('Rojo', '🍒❤️💋 🌹🍷❤️ 🍓❤️🎈'.split()),
                ('Café', '☕🤎🥐 🧸🤎🍪 🍂📖🤎 🐻🌰🤎'.split()),
                ('Verde', '🌿🍵💚 🥑🌱💚 🌵🍋💚'.split()),
                ('Playa', '🌴🥥🌊 🐚☀️🤍 🌅🍹🌺'.split()),
            ]),
            ('cute', 'Caritas con emojis para responder', 'Para cuando un “ok” suena muy seco.', [
                ('Gracias', [after('🫶', KYU), left('🙏', M), after('💐', HEHE, '✨'), right('💌', S)]),
                ('Suerte y ánimo', [after('💪', GO, '✨'), left('🤞', N), after('🍀', J, '✨'), both('👏', X)]),
                ('Sí, dale, de una', [left('👍', N), after('👍', S), right('💯', GO), after('🤙', X, '🎶')]),
                ('Buenas noches', [after('🌙', ZZZ, '💭'), hug('🧸', ZZZ), right('⭐', C), left('☁️', ZZZ)]),
            ]),
            ('love', 'Caritas de amor con emojis', 'Cambia el corazón por su color favorito.', [
                left('❤️', J), left('💜', C), right('🤍', N), left('🖤', B), both('💕', K), left('💌', SHY), right('🌹', SHY), left('🫶', SHY), left('🫰', N),
                hug('❤️', C), after('💋', K), right('❤️', BLUSH)]),
            ('sad', 'Caritas tristes y abrazos', 'Para acompañar cuando no sabes qué decir.', [
                right('💔', M), left('🥀', M), after('🌧️', M, '💭'), left('🩹', "'^'"), hug('🫂', M), hug('🧸', C), hug('🫂', C), hug('🫸', DOZE),
                push('🫸', DOZE), peek('🫷', DOZE), hug('🤍', C), hug('🐾', M)]),
            ('animal', 'Gatitos y conejitos', 'Con una patita de cada lado parece que te abraza un gato.', [
                hug('🐾', DOZE), left('🐾', SHY), right('🐾', S), after('🐾', CAT, '🎀'), left('🐈', N), left('🐈‍⬛', J), hug('🐱', C), right('🐟', O),
                left('🐰', J), after('🥕', BUN, '✨'), right('🐇', N), left('🐶', X)]),
            ('cafe', 'Café, mate y tejido', 'Para historias tranquilas de domingo.', [
                right('☕', N), left('☕', C), left('🧉', S), right('🧉', J), left('🥐', S), right('🍰', X), left('🧋', J), left('🧶', N), hug('🧶', DOZE),
                left('🧣', C), right('🧵', N), left('📖', N)]),
            ('festive', 'Navidad, Año Nuevo y cumpleaños', 'Incluye las uvas de medianoche.', [
                left('🍇', X), right('🍇', J), both('🥂', X), left('🎆', O), left('🎄', J), right('🎁', SHY), left('⛄', N), left('🎂', X), right('🎈', J),
                both('🎉', X), left('💀', N), right('🌵', S)]),
        ],
        meta=dict(
            name='Combinaciones de emojis y caritas',
            title='Combinaciones de emojis para copiar y pegar: aesthetic y por color',
            desc='Combinaciones de emojis aesthetic por color (rosa, negro, azul, rojo, café) para tu bio de Instagram o WhatsApp, y caritas con emojis que armas tú: elige carita, emoji y lugar, y toca para copiar. {n} listas, gratis y sin registro.',
            app_desc='Creador gratuito de combinaciones de emojis y caritas. Elige una carita, un emoji y el lugar, y toca para copiar.',
            features=['20 caritas', '5 formas de colocar el emoji', 'Tonos de piel para las manos', '{n} listos para copiar', 'Sin registro'],
            howto='Cómo combinar una carita con un emoji'))

    th = dict(
        h1='<span class="hl">อิโมจิน่ารักๆ</span> ผสม kaomoji <span class="ek-ex">ก็อปวางได้เลย</span>',
        lead='เลือกหน้า เลือกอิโมจิ แล้วแตะเพื่อก็อป ได้น้องแบบนี้ {ex}',
        copy='ก็อปเลย', rand='สุ่มให้หน่อย', aria_copy='ก็อปอันนี้', copied='ก็อปแล้ว', fail='ก็อปไม่สำเร็จ ลองแตะค้างเพื่อเลือกข้อความ',
        warn='อิโมจิตัวนี้ค่อนข้างใหม่ เครื่องของอีกฝ่ายต้องเป็น iOS {i} หรือ Android {a} ขึ้นไปถึงจะเห็น',
        face='หน้า', pos='ตำแหน่ง', emoji='อิโมจิ', tone='สีผิว', accent='เติมท้าย', none='ไม่ใส่', tag='อิโมจิใหม่', tabs_aria='หมวดอิโมจิ',
        poses=['ซ้าย', 'ขวา', 'สองข้าง', 'กอด', 'ต่อท้าย'],
        groups=dict(hand='มือ', heart='หัวใจ', animal='สัตว์', cafe='คาเฟ่', flower='ดอกไม้', festive='เทศกาล'),
        lists=dict(cafe='☕ 🧋 🍵 🥐 🍰 🍪 🧁 🍦 🥭 🧶 🧵 🧣 📖', flower='🌷 🌸 🌼 🌻 🌺 🪷 💐 🍀 🍓 🍒 🎀 ✨ 🫧', festive='💦 🔫 🪷 🌕 🎂 🎁 🎉 🎈 🎄 ⛄ ❄️ 🎆 🧧'),
        faces=['นิ่งๆ', 'ยิ้ม', 'เขิน', 'เหม่อ', 'ดีใจ', 'ฟิน', 'จุ๊บ', 'ตื่นเต้น', 'ซึ้ง', 'ตกใจ', 'พูดไม่ออก', 'งอน',
               'เขินมาก', 'ยิ้มแก้มแดง', 'หัวเราะ', 'หูกระต่าย', 'น้องแมว', 'สู้ๆ', 'ละมุน', 'หลับ'],
        tones=['สีเหลือง', 'ขาว', 'ขาวเหลือง', 'กลาง', 'เข้ม', 'เข้มมาก'],
        accents=['หัวใจ', 'วิบวับ', 'ดาว', 'ฟองความคิด', 'โบว์', 'โน้ตเพลง', 'ไม่ใส่'],
        intro='ขี้เกียจผสมเอง? ข้างล่างมีให้ {n} แบบ แตะแล้วก็อปได้เลย อันที่เขียนว่า “อิโมจิใหม่” ถ้าเปิดในมือถือรุ่นเก่าอาจเห็นเป็นกล่องสี่เหลี่ยม',
        cats=[
            ('trio', 'อิโมจิแคปชั่นไอจี แยกตามธีม', 'ใช้สามตัวก็พอ เลือกสีใกล้ๆ กัน วางท้ายแคปชั่นหรือในไบโอ', [
                ('ทะเล', '🌊🐚🤍 🏝️🥥☀️ 🐠🫧💙 🌅🐬⛱️'.split()),
                ('คาเฟ่', '☕🥐🤎 🍰🌷☕ 🧋🧸🤎 🍵🌿📖'.split()),
                ('ดอกไม้', '🌷🤍🧺 🌼🐝💛 🌸🎀💗 🌻☀️🌿'.split()),
                ('ภูเขา ธรรมชาติ', '⛰️🌿☁️ 🏕️🔥🌙 🌲🦌🍄 🌾☀️🤎'.split()),
                ('สีฟ้า', '💙☁️🧊 🦋💧💙 🫐🥛💙'.split()),
                ('เท่ๆ', '🖤🎧🌙 🎱🖤🔗 📷🖤🚬'.replace('🚬', '🛹').split()),
                ('คริสต์มาส', '🎄🧦🎁 ❄️🕯️🤍 ⛄🧣❤️'.split()),
            ]),
            ('hand', 'มินิฮาร์ทกับทำมือน่ารักๆ', 'หน้าอยู่ข้างหน้า มือกับหัวใจอยู่ท้าย ใช้ตอบแชตหรือคอมเมนต์ได้หมด', [
                after('🫰', W), left('🫰', N), after('🫶', KYU), left('🫶', SHY), after('✌️', BUN, '💫'), left('✌️', N), after('👍', S), after('👏', HEHE, '✨'),
                after('💪', GO, '✨'), left('🤞', N), after('👋', J, '🎶'), hug('🫸', DOZE)]),
            ('wai', 'ไหว้ ขอบคุณ ขอโทษ สวัสดี', 'แปะท้ายข้อความแล้วดูนุ่มขึ้นทันที', [
                left('🙏', S), right('🙏', S), after('🙏', SHY), after('🙏', M, '✨'), left('💐', SHY), right('💌', S), left('👋', J), right('🥺', "'^'")]),
            ('heart', 'อิโมจิหัวใจ', 'เปลี่ยนสีหัวใจตามคนที่คุยด้วยได้เลย', [
                left('❤️', J), right('🤍', N), left('💜', C), right('💚', S), left('💙', J), left('🩷', SHY), both('💕', K), hug('🤍', C), left('💌', SHY),
                right('❤️', BLUSH), right('💔', M), hug('🫂', M)]),
            ('animal', 'อิโมจิแมวและน้องๆ', 'ใส่อุ้งเท้าสองข้าง เหมือนโดนแมวกอด', [
                hug('🐾', DOZE), left('🐾', SHY), right('🐾', S), after('🐾', CAT, '🎀'), left('🐈', N), left('🐈‍⬛', J), hug('🐱', C), after('🐟', CAT, '💭'),
                left('🐰', J), after('🥕', BUN, '✨'), left('🐶', X), left('🐘', S)]),
            ('cafe', 'ชานม ของหวาน แล้วก็ไหมพรม', 'สำหรับวันหยุดที่ไม่ทำอะไรเลย', [
                right('🧋', J), left('🧋', SHY), right('☕', N), left('🍰', X), left('🥭', S), right('🍦', O), left('🥐', S), left('🧶', N), hug('🧶', DOZE),
                left('📖', N), after('🎧', C, '🎶'), after('🌙', ZZZ, '💭')]),
            ('festive', 'วันเกิด สงกรานต์ ลอยกระทง ปีใหม่', 'เก็บไว้ใช้ได้ทั้งปี', [
                ('วันเกิด', [left('🎂', X), right('🎁', SHY), both('🎉', X), left('🎈', J)]),
                ('สงกรานต์', [left('🔫', X), after('💦', X, '✨'), both('💦', O), left('🌺', S)]),
                ('ลอยกระทง', [left('🪷', C), right('🌕', C), left('🕯️', S), after('🪷', SOFT, '✨')]),
                ('ปีใหม่ คริสต์มาส', [both('🎆', X), left('🎄', J), right('⛄', N), left('❄️', S)]),
            ]),
        ],
        meta=dict(
            name='อิโมจิน่ารักๆ ผสม kaomoji',
            title='อิโมจิน่ารักๆ ผสม kaomoji ก็อปวางลงไอจี แคปชั่น ไบโอ',
            desc='อิโมจิน่ารักๆ ก็อปวางได้เลย {n} แบบ ทั้งอิโมจิแคปชั่นไอจีแยกตามธีม ทะเล คาเฟ่ ดอกไม้ มินิฮาร์ท แมว หัวใจ หรือเลือกหน้ากับอิโมจิมาผสมเป็น kaomoji ของตัวเอง ฟรี ไม่ต้องสมัคร',
            app_desc='เครื่องมือออนไลน์ฟรี เลือกหน้า เลือกอิโมจิ เลือกตำแหน่ง แล้วแตะเพื่อก็อป',
            features=['หน้า 20 แบบ', 'วางอิโมจิได้ 5 ตำแหน่ง', 'เปลี่ยนสีผิวของมือได้', 'แบบสำเร็จ {n} แบบ', 'ฟรี ไม่ต้องสมัคร'],
            howto='วิธีทำ kaomoji ผสมอิโมจิ'))

    id_ = dict(
        h1='<span class="hl">Emot lucu</span> dan kombinasi emoji, tinggal salin',
        lead='Pilih muka, tambah emoji, jadi deh yang gemes kayak {ex}. Ketuk buat salin.',
        copy='Salin', rand='Acak dong', aria_copy='Salin emot ini', copied='Tersalin', fail='Gagal menyalin. Tekan lama untuk memilih teksnya',
        warn='Emoji ini masih baru. HP temanmu harus Android {a} atau iOS {i} ke atas supaya kelihatan.',
        face='Muka', pos='Posisi', emoji='Emoji', tone='Warna kulit', accent='Tambahan', none='Tanpa', tag='emoji baru', tabs_aria='Jenis emoji',
        poses=['Kiri', 'Kanan', 'Dua sisi', 'Peluk', 'Akhir'],
        groups=dict(hand='Tangan', heart='Hati', animal='Hewan', cafe='Ngopi', flower='Bunga', festive='Perayaan'),
        lists=dict(cafe='☕ 🧋 🍵 🍜 🍞 🍰 🍪 🍦 🥥 🧶 🧵 🧣 📖', flower='🌷 🌸 🌼 🌻 🌺 🌹 💐 🍀 🍓 🍒 🎀 ✨ 🫧', festive='🌙 🕌 ⭐ 🕋 🐐 🎂 🎁 🎉 🎈 🎆 🎄 🧧'),
        faces=['datar', 'senyum', 'malu-malu', 'bengong', 'senang', 'adem', 'cium', 'girang', 'terharu', 'kaget', 'speechless', 'ngambek',
               'malu banget', 'senyum merona', 'ketawa', 'telinga kelinci', 'kucing', 'semangat', 'kalem', 'tidur'],
        tones=['kuning', 'terang', 'agak terang', 'sedang', 'agak gelap', 'gelap'],
        accents=['hati', 'kilau', 'bintang', 'awan pikiran', 'pita', 'musik', 'tanpa'],
        intro='Lagi malas racik sendiri? Ada {n} yang tinggal ketuk. Yang bertanda “emoji baru” bisa jadi kotak kosong di HP lama.',
        cats=[
            ('wa', 'Emot lucu buat balas chat WA', 'Biar “oke” dan “makasih” nggak terasa jutek.', [
                ('Makasih', [after('🙏', S, '✨'), left('🙏', SHY), after('🫶', KYU), right('💐', S)]),
                ('Oke, siap, gas', [left('👍', N), after('👌', C, '✨'), after('👍', GO, '✨'), left('🫡', N)]),
                ('Semangat', [after('💪', GO, '✨'), both('💪', X), after('🔥', GO, '✨'), left('🤞', N)]),
                ('Maaf ya', [left('🙏', M), right('🥺', "'^'"), left('🥀', M), after('🙏', M, '💭')]),
                ('Met tidur', [after('🌙', ZZZ, '💭'), hug('🧸', ZZZ), left('☁️', ZZZ), right('⭐', C)]),
            ]),
            ('trio', 'Kombinasi emoji aesthetic per warna', 'Tiga emoji senada sudah cukup buat bio IG atau caption.', [
                ('Pink', '🎀🌷💗 🍓🧁🎀 🌸🐰💕 🩰🎀🦢'.split()),
                ('Coklat', '🧸🤎🍪 ☕🤎🍞 🐻🌰🤎 🍂📖🤎'.split()),
                ('Biru', '💙🌊🐋 🦋☁️💙 🫐🥛💙 🧊🐟💙'.split()),
                ('Putih', '🤍🕊️☁️ 🐚🤍🧺 🦢🤍✨'.split()),
                ('Pantai', '🏖️🥥🌊 🌴🌅🤙 🐚☀️🤍 🏝️🐠💙'.split()),
                ('Keren', '🖤🎧🌙 🏍️🖤🔥 🎱🖤🔗 📷🖤🌃'.split()),
            ]),
            ('peluk', 'Emot peluk jauh', 'Buat yang lagi LDR, lagi sedih, atau cuma kangen.', [
                hug('🫂', C), hug('🧸', DOZE), hug('🤍', C), hug('🐾', DOZE), hug('🫸', DOZE), hug('🫂', M), hug('❤️', C), push('🫸', DOZE), peek('🫷', DOZE),
                right('💔', M), after('🌧️', M, '💭'), after('🫂', SOFT)]),
            ('pacar', 'Emot love buat pacar', 'Ganti warna hatinya sesuai kesukaan dia.', [
                left('❤️', J), left('🫰', N), left('🫶', SHY), after('🫰', W), both('💕', K), left('💌', SHY), right('🌹', SHY), left('💜', C), right('🤍', N),
                after('💋', K), right('💐', J), right('❤️', BLUSH)]),
            ('kucing', 'Emot kucing dan hewan gemes', 'Taruh cakar di dua sisi, jadinya kayak dipeluk kucing.', [
                hug('🐾', DOZE), left('🐾', SHY), after('🐾', CAT, '🎀'), after('🐟', CAT, '💭'), left('🐈', N), left('🐈‍⬛', J), hug('🐱', C), both('🐾', X),
                left('🐰', J), after('🥕', BUN, '✨'), left('🐥', S), left('🐼', N)]),
            ('ngopi', 'Ngopi, jajan, dan merajut', 'Buat story santai di akhir pekan.', [
                right('☕', N), left('☕', C), right('🧋', J), left('🍜', X), right('🍞', S), left('🥥', S), right('🍦', O), left('🧶', N), hug('🧶', DOZE),
                left('🧣', C), left('📖', N), after('🎧', C, '🎶')]),
            ('festive', 'Lebaran, ulang tahun, dan tahun baru', 'Tempel di akhir ucapan, langsung terasa lebih akrab.', [
                ('Ramadan dan Lebaran', [left('🌙', S), after('🌙', SOFT, '✨'), right('🕌', C), left('🙏', S), after('🙏', C, '🌙'), left('🐐', J)]),
                ('Ulang tahun', [left('🎂', X), right('🎁', SHY), both('🎉', X), left('🎈', J)]),
                ('Tahun baru', [both('🎆', X), after('🎆', O, '✨'), left('🎇', S), after('🎉', X, '✨')]),
            ]),
        ],
        meta=dict(
            name='Emot Lucu & Kombinasi Emoji',
            title='Emot Lucu & Kombinasi Emoji Aesthetic, Copy Paste ke WA & IG',
            desc='Emot lucu buat WA dan kombinasi emoji aesthetic buat bio IG: pink, coklat, biru, pantai, sampai yang keren. Bisa racik sendiri dari 20 muka, atau ambil dari {n} yang siap copy paste. Gratis, tanpa daftar.',
            app_desc='Alat online gratis: pilih muka, emoji, dan posisi, lalu ketuk untuk menyalin.',
            features=['20 muka', '5 posisi emoji', 'Warna kulit untuk emoji tangan', '{n} emot siap salin', 'Gratis, tanpa daftar'],
            howto='Cara bikin emot lucu dari muka dan emoji'))

    return dict(en=en, ja=ja, es=es, th=th, id=id_)
