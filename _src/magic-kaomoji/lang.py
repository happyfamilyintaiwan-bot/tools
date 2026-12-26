"""魔法顏文字的英、日文字。make_top.py 會逐字查 DICT，漏翻就報錯。
日文咒語對照 ciatr、renote、castel 三個日本網站（不是出版社官方頁）。"""

# 中文: (英文, 日文)
DICT = {
 # 導覽與介面
 '★ 我的': ('★ Saved', '★ マイリスト'), '原版疊字': ('Stacked symbols', '重ね文字'), '咒語': ('Spells', '呪文'), '學院': ('Houses', '寮'), '護法': ('Patronus', '守護霊'),
 '施法': ('Casting', '魔法をかける'), '眼鏡閃電': ('Glasses', 'めがね'), '貓頭鷹': ('Owl', 'フクロウ'), '限動整串': ('Captions', 'セット'), '大圖': ('Big text art', '大きいAA'), '旅遊': ('Travel', '旅行'), '做小動物': ('Animal maker', 'どうぶつメーカー'),
 '分類': ('Categories', 'カテゴリー'), '最近用過和我的收藏': ('Recent and favorites', '最近使ったものとお気に入り'), '切換清單': ('Switch list', 'リストの切り替え'), '最近用過': ('Recent', '最近使った'), '我的收藏': ('Favorites', 'お気に入り'),
 '建議存圖': ('Better as an image', '画像保存がおすすめ'), '存成圖片': ('Save image', '画像で保存'), '圖片顏色': ('Image color', '画像の色'), '黑線圖': ('Black lines', '黒い線'), '白線圖（深色背景用）': ('White lines (dark backgrounds)', '白い線（暗い背景用）'),
 '點圖案複製文字；有些 App 會掉一塊，那就按「存成圖片」，透明背景，不會散掉。': ('Tap a symbol to copy it as text. Some apps drop a layer; if that happens, tap “Save image” for a transparent PNG that stays in one piece.', '記号をタップすると文字としてコピーされます。アプリによっては一部が消えるので、その時は「画像で保存」を。背景が透明なので、どこに貼っても崩れません。'),
 '自創疊字：水晶球、魔法陣、閃電鑰匙': ('More stacked symbols: crystal balls, magic circles, keys', 'オリジナルの重ね文字：水晶玉・魔法陣・鍵'),
 # 疊字
 '眼鏡疊閃電': ('Glasses with lightning', 'めがね＋稲妻'), '三角、圓、線': ('Triangle, circle, line', '三角・円・線'), '掃帚': ('Broom', 'ほうき'), '九又四分之三': ('Nine and three-quarters', '9と3/4'),
 '三角、月台、眼鏡': ('Triangle, 9¾, glasses', '三角・9¾・めがね'), '月台、雙眼鏡': ('9¾ and two pairs of glasses', '9¾・めがね2つ'), '一整串': ('Full set', '全部セット'), 'emoji 一整串': ('Full emoji set', '絵文字の全部セット'),
 '水晶球': ('Crystal ball', '水晶玉'), '星星球': ('Star orb', '星の玉'), '放射魔法陣': ('Magic circle (rays)', '魔法陣（放射状）'), '花瓣魔法陣': ('Magic circle (petals)', '魔法陣（花びら）'), '四角星': ('Four-pointed star', 'きらめく星'),
 '閃電鑰匙': ('Lightning key', '稲妻の鍵'), '星星鑰匙': ('Star key', '星の鍵'), '閃電蠟燭': ('Lightning candle', '稲妻のろうそく'), '白蠟燭': ('White candle', '白いろうそく'), '細蠟燭': ('Thin candle', '細いろうそく'),
 '發光的信': ('Glowing letter', '光る手紙'), '閃電信': ('Lightning letter', '稲妻の手紙'), '占卜喵': ('Fortune-telling cat', '占いねこ'), '喵喵捧水晶球': ('Cat with crystal ball', '水晶玉とねこ'), '兔兔捧水晶球': ('Bunny with crystal ball', '水晶玉とうさぎ'), '星光劍': ('Starlit sword', '星の剣'),
 # 咒語區
 '英文字體': ('Font', '英字のフォント'), '𝓛 花體': ('𝓛 Script', '𝓛 筆記体'), '𝕷 哥德': ('𝕷 Gothic', '𝕷 ブラックレター'), '𝑳 古書': ('𝑳 Old book', '𝑳 古書ふう'), 'L 一般': ('L Plain', 'L ふつう'), '✧ 加星光': ('✧ Add sparkles', '✧ キラキラ'),
 # 學院
 '魔法四學院：顏色、動物和圍巾': ('House emoji: colors, animals and scarves', '4つの寮の絵文字：カラー・動物・マフラー'),
 '葛來分多是紅金獅子，史萊哲林是綠銀蛇，雷文克勞是藍銅老鷹，赫夫帕夫是黃黑獾。圍巾用色塊拼成，貼到哪裡都不容易歪。': ('Gryffindor is the scarlet and gold lion, Slytherin the green and silver snake, Ravenclaw the blue and bronze eagle, Hufflepuff the yellow and black badger. The scarves are plain color squares, so they line up almost anywhere.', 'グリフィンドールは赤と金のライオン、スリザリンは緑と銀のヘビ、レイブンクローは青とブロンズのワシ、ハッフルパフは黄と黒のアナグマ。マフラーは色の四角を並べただけなので、貼り付けても崩れにくいです。'),
 '獅子圍巾': ('Lion scarf', 'ライオンのマフラー'), '蛇圍巾': ('Snake scarf', 'ヘビのマフラー'), '老鷹圍巾': ('Eagle scarf', 'ワシのマフラー'), '獾圍巾': ('Badger scarf', 'アナグマのマフラー'),
 '紅金獅子': ('Red and gold lion', '赤と金のライオン'), '綠銀蛇': ('Green and silver snake', '緑と銀のヘビ'), '藍銅老鷹': ('Blue and bronze eagle', '青とブロンズのワシ'), '黃黑獾': ('Yellow and black badger', '黄と黒のアナグマ'),
 '獅子吼': ('Lion roar', 'ガオー'), '小蛇滑過': ('Slithering snake', 'にょろにょろ'), '老鷹展翅': ('Eagle, wings out', '羽を広げるワシ'), '獾抱抱': ('Badger hug', 'アナグマのハグ'),
 '勇敢': ('Brave', '勇気'), '野心': ('Ambitious', '野心'), '聰明': ('Clever', '知恵'), '忠誠': ('Loyal', '誠実'),
 # 護法
 '護法：公鹿、水獺等 8 種動物': ('Patronus emoji: stag, otter and 6 more animals', '守護霊：牡鹿・カワウソなど8種類'), '也有人叫守護神、守護靈。銀白色的光聚成一隻動物，選一隻最像你的。': ('Silver light in the shape of an animal. Pick the one that’s most like you.', '銀色の光が動物の姿に。自分にいちばん似ている子を選んでください。'),
 '公鹿護法': ('Stag patronus', '牡鹿の守護霊'), '公鹿': ('Stag', '牡鹿'), '水獺': ('Otter', 'カワウソ'), '小獵犬': ('Terrier', 'テリア'), '野兔': ('Hare', '野ウサギ'), '馬': ('Horse', '馬'), '貓': ('Cat', '猫'), '天鵝': ('Swan', '白鳥'), '鳳凰': ('Phoenix', '不死鳥'),
 '召喚公鹿': ('Summon a stag', '牡鹿を呼ぶ'), '召喚水獺': ('Summon an otter', 'カワウソを呼ぶ'), '召喚貓': ('Summon a cat', '猫を呼ぶ'), '擋住黑影': ('Hold off the shadow', '黒い影を追いはらう'),
 # 施法
 '施法小動作': ('Spell-casting kaomoji', '魔法をかける顔文字'), '看圖就知道你在施什麼法。': ('You can tell which spell it is at a glance.', '見ただけで、どの魔法か伝わります。'),
 '點亮': ('Light up', '明かりをつける'), '熄燈': ('Lights out', '明かりを消す'), '繳械': ('Disarm', '武器を飛ばす'), '漂浮': ('Levitate', '浮かせる'), '開鎖': ('Unlock', '鍵を開ける'), '召喚東西': ('Summon something', '呼び寄せる'),
 '修好眼鏡': ('Fix the glasses', 'めがねを直す'), '遺忘': ('Forget', '忘れさせる'), '變好笑': ('Make it funny', 'おかしな姿に'), '放煙火': ('Fireworks', '花火'), '保護罩': ('Shield', '盾の魔法'), '靜音': ('Hush', '静かに'),
 # 眼鏡
 '眼鏡和閃電': ('Glasses and lightning bolt', 'めがねと稲妻'), '最好認的一組。閃電放在眼鏡旁邊，不疊在上面，比較不會不見。': ('The one everybody recognizes. The bolt sits next to the glasses instead of on top, so it’s less likely to vanish.', 'ひと目でわかる定番。稲妻をめがねの横に置いているので、重ね文字より消えにくいです。'),
 '眼鏡＋閃電': ('Glasses + bolt', 'めがね＋稲妻'), '閃電眼鏡': ('Bolt + glasses', '稲妻＋めがね'), '閃電夾眼鏡': ('Bolts on both sides', '稲妻ではさむ'), '方圓眼鏡': ('o-o glasses', '文字のめがね'), '眼鏡 emoji': ('Glasses emoji', 'めがねの絵文字'), '戴眼鏡的人': ('Glasses face', 'めがねの人'),
 '戴眼鏡愛心': ('Glasses with heart', 'めがねとハート'), '額頭有閃電': ('Bolt on forehead', 'おでこに稲妻'), '眼鏡舉手': ('Raising a hand', 'めがねで挙手'), '一行符號': ('All in one line', '記号を1行で'),
 # 魔杖
 '魔杖和施咒': ('Wands and magic', '杖と魔法'), '揮一下就有星星。': ('One flick and you get stars.', 'ひと振りで星がキラキラ。'), '施咒': ('Cast a spell', '呪文をとなえる'), '揮魔杖': ('Wave the wand', '杖を振る'), '戴眼鏡施咒': ('Casting a spell', 'めがねで呪文をとなえる'), '輕輕一揮': ('Gentle flick', 'そっとひと振り'),
 '魔杖': ('Wand', '杖'), '對決': ('Duel', '決闘'), '發光': ('Glow', 'きらめき'), '魔杖 emoji': ('Wand emoji', '杖の絵文字'), '魔法書': ('Spell book', '魔法の本'), '魔藥課': ('Potions class', '魔法薬の授業'),
 # 貓頭鷹
 '貓頭鷹、信和掃帚': ('Owls, letters and brooms', 'フクロウ・手紙・ほうき'), '收信、趕車、飛行課。': ('Mail, trains and flying lessons.', '手紙が届いて、汽車に乗って、飛行訓練へ。'), '送信的貓頭鷹': ('Owl with mail', '手紙を運ぶフクロウ'), '張開翅膀': ('Wings open', '羽を広げる'), '貓頭鷹來信': ('Owl post', 'フクロウ便'), '騎掃帚': ('Broom ride', 'ほうきに乗る'),
 '有翅膀的金球': ('Winged ball', '羽の生えたボール'), '金球 emoji': ('Winged ball emoji', '羽の生えたボールの絵文字'), '月台': ('Platform sign', '9¾番線'), '趕火車': ('Catch the train', '汽車へダッシュ'),
 # 整串
 '限動、自介用的一整串': ('Emoji combos for captions and bios', 'ストーリー・プロフィール用のセット'), '追 HBO 哈利波特影集、寫心得、主題派對都能用，貼在句子後面就好。': ('For posts about the HBO series, reviews or a themed party. Just drop one after your sentence.', 'HBOのドラマの感想やテーマパーティーの投稿に。文の後ろに貼るだけです。'),
 '入學': ('First day of school', '入学'), '城堡夜晚': ('Castle at night', '夜のお城'), '追劇': ('Watch party', 'ドラマ鑑賞'), '魔法課': ('Magic class', '魔法の授業'), '飛行課': ('Flying lesson', '飛行訓練'), '飛龍': ('Dragon', 'ドラゴン'), '分隔線・閃電': ('Lightning divider', '区切り線・稲妻'), '分隔線・魔法': ('Magic divider', '区切り線・魔法'),
 # 大圖
 '大型魔法顏文字': ('Big magic text art', '魔法の大きい顔文字（AA）'), '好幾行的大圖，適合貼文和留言。聊天室字型不同，直線可能會有一點點歪。': ('Several lines tall, good for posts and comments. Chat fonts differ, so lines may shift a little.', '数行ある大きめのAA。投稿やコメント向きです。フォントによって少しずれることがあります。'),
 '貓頭鷹送信': ('Owl delivering mail', '手紙を届けるフクロウ'), '戴眼鏡的貓頭鷹': ('Owl with glasses', 'めがねのフクロウ'), '兔兔去趕火車': ('Bunny catching the train', '汽車へダッシュするうさぎ'), '貓咪上魔藥課': ('Cat in potions class', '魔法薬の授業とねこ'), '熊熊點蠟燭': ('Bear with a candle', 'ろうそくとくま'), '兩個人看劇': ('Watching with a friend', 'ふたりでドラマ鑑賞'),
 # 小動物
 '做一隻魔法小動物': ('Make your own magic animal', '魔法のどうぶつメーカー'), '選動物、表情和手上的東西。': ('Pick an animal, a face and something to hold.', '動物・顔・持ちものを選ぶだけ。'), '已複製': ('Copied', 'コピーしました'), '複製失敗，請長按選取': ('Couldn’t copy. Press and hold to select it.', 'コピーできませんでした。長押しで選択してください'),
 '複製這隻魔法小動物': ('Copy this magic animal', 'この魔法のどうぶつをコピー'), '複製': ('Copy', 'コピー'), '隨機一隻': ('Surprise me', 'おまかせ'), '動物': ('Animal', '動物'), '表情': ('Face', '顔'), '拿著': ('Holding', '持ちもの'), '旁邊': ('Next to it', 'となりに'),
 '兔兔': ('Bunny', 'うさぎ'), '貓咪': ('Cat', 'ねこ'), '熊熊': ('Bear', 'くま'), '圓眼鏡': ('Round glasses', '丸めがね'), '細眼鏡': ('Thin glasses', '細いめがね'), '開心': ('Happy', 'にっこり'), '瞇眼': ('Eyes closed', '目をとじる'),
 '閃電': ('Lightning', '稲妻'), '星光': ('Sparkle', 'キラキラ'), '月亮': ('Moon', '月'), '不加': ('Nothing', 'なし'),
}

HEAD = {
 'en': ('<h1><span class="hl">Wizard spells</span> and magic symbols <span class="nb">to copy and paste</span></h1>',
        'For Harry Potter fans: spells in fancy fonts, house colors, glasses with a lightning bolt, 9¾ and patronus animals. Tap once to copy, then paste into Instagram, TikTok, Discord or your group chat.'),
 'ja': ('<h1><span class="hl">魔法の呪文</span>と<span class="nb">特殊文字をコピペ</span></h1>',
        'ハリーポッター好きのための、呪文と記号のコピペ集。めがねと稲妻、9¾、4つの寮のカラー、守護霊も。タップするだけでコピーでき、LINE、インスタ、Xに貼り付けられます。'),
}
WORDS_HEAD = {
 'en': ('Wizard spells list in fancy fonts', '{n} well-known spells and what they do. Choose a font, then tap a spell to copy it.'),
 'ja': ('魔法の呪文一覧：英語・カタカナ・意味', 'よく知られた呪文{n}個を、英語・カタカナ・日本語の意味で並べました。フォントを選んでタップするとコピーできます。カタカナはフォントが変わらないので、「キラキラ」で飾ってください。'),
}
# 英文咒語: (英文效果, 日文讀音, 日文意思, 日文效果)
SPELLS = {
 'Lumos': ('Lights your wand', 'ルーモス', '光よ', '杖に明かりをともす'), 'Nox': ('Puts the light out', 'ノックス', '闇よ', '杖の明かりを消す'),
 'Expecto Patronum': ('Summons a patronus', 'エクスペクト・パトローナム', '守護霊よ来たれ', '守護霊を呼び出す'), 'Expelliarmus': ('Disarms your opponent', 'エクスペリアームス', '武器よ去れ', '相手の武器を飛ばす'),
 'Wingardium Leviosa': ('Makes things float', 'ウィンガーディアム・レビオーサ', '浮遊せよ', 'ものを浮かせる'), 'Accio': ('Brings something to you', 'アクシオ', '来い', 'ものを呼び寄せる'),
 'Alohomora': ('Unlocks doors', 'アロホモラ', '開け', '鍵を開ける'), 'Reparo': ('Repairs broken things', 'レパロ', '直れ', '壊れたものを直す'),
 'Riddikulus': ('Turns a fear into a joke', 'リディクラス', 'ばかばかしい', 'こわいものをおかしな姿に変える'), 'Protego': ('Casts a shield', 'プロテゴ', '護れ', '攻撃を防ぐ'),
 'Stupefy': ('Knocks someone out', 'ステューピファイ', '麻痺せよ', '相手を失神させる'), 'Quietus': ('Returns a loud voice to normal', 'クワイエタス', '静まれ', '大きくした声を元に戻す'),
 'Obliviate': ('Erases a memory', 'オブリビエイト', '忘れよ', '記憶を消す'), 'Tergeo': ('Wipes things clean', 'テルジオ', '拭え', '汚れを取る'),
 'Finite Incantatem': ('Ends a spell', 'フィニート・インカンターテム', '呪文よ終われ', 'かかっている呪文を終わらせる'), 'Episkey': ('Heals small injuries', 'エピスキー', '癒えよ', '軽いけがを治す'),
 'Aguamenti': ('Makes water', 'アグアメンティ', '水よ', '水を出す'), 'Orchideous': ('Makes a bunch of flowers', 'オーキデウス', '花よ', '花束を出す'),
 'Sonorus': ('Makes your voice louder', 'ソノーラス', '響け', '声を大きくする'), 'Reducio': ('Shrinks things', 'レデュシオ', '縮め', 'ものを小さくする'),
 'Geminio': ('Makes a copy', 'ジェミニオ', 'そっくり', '複製を作る'), 'Levicorpus': ('Hangs someone upside down', 'レビコーパス', '身体浮上', '相手を逆さづりにする'),
 'Petrificus Totalus': ('Freezes the whole body', 'ペトリフィカス・トタルス', '石になれ', '全身を動けなくする'), 'Rictusempra': ('Tickles', 'リクタスセンプラ', '笑い続けよ', 'くすぐって笑わせる'),
}
