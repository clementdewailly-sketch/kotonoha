"""Chapitres, lettres et énigmes.

Principe : aucune traduction. Chaque mot nouveau apparaît dans un contexte (image, nombre, contraste,
répétition) qui permet de le deviner. Les énigmes sont les questions de Hana : y répondre, c'est lui écrire.

Écriture : les mots d'une phrase sont séparés par des espaces (« これ は りんご です 。 »).
Variables : {name} (nom du joueur), {couleur}, {saison}, {lever} (réponses libres données plus tôt).
Une ligne est soit une phrase, soit (image, phrase), soit (image, None).
"""

# ------------------------------------------------------------------ outils d'écriture des énigmes


def choix(q, opts, a, img=None, indice=None):
    return {"t": "choix", "q": q, "opts": opts, "a": a, "img": img, "indice": indice}


def oui_non(q, oui, img=None, indice=None):
    return choix(q, ["はい", "いいえ"], 0 if oui else 1, img, indice)


def toucher(q, scene, a, indice=None):
    """scene : formes « forme/couleur/taille » ; a : index de la bonne forme."""
    return {"t": "toucher", "q": q, "scene": scene, "a": a, "indice": indice}


def ordre(q, rep, img=None, extra=(), autres=(), indice=None):
    """Remettre des tuiles dans l'ordre. rep : la phrase attendue ; extra : tuiles pièges ;
    autres : autres phrases acceptées (sous-ensembles des tuiles)."""
    return {"t": "ordre", "q": q, "rep": [rep, *autres], "img": img, "extra": list(extra), "indice": indice}


def placer(q, objet, ref, a):
    """Poser `objet` (icône) par rapport à `ref` (icône) : a ∈ on, under, in, left, right."""
    return {"t": "placer", "q": q, "objet": objet, "ref": ref, "a": a}


def grille(q, depart, arrivee, taille=5):
    return {"t": "grille", "q": q, "depart": depart, "a": arrivee, "taille": taille}


def horloge(q, h, m=0):
    return {"t": "horloge", "q": q, "a": [h, m]}


def apparier(paires, q=None):
    """paires : (phrase, image)."""
    return {"t": "apparier", "q": q, "paires": paires}


def nom(q):
    return {"t": "nom", "q": q}


def libre(q, opts, var):
    """Réponse personnelle : toutes les réponses sont justes ; la valeur choisie est retenue."""
    return {"t": "libre", "q": q, "opts": [o for o, _ in opts], "vals": [v for _, v in opts], "var": var}


def jeu(genre, tours=5, q=None):
    """Mini-jeu généré (formes, calcul, horloge, places, kana)."""
    return {"t": "jeu", "genre": genre, "tours": tours, "q": q}


def kana(lignes):
    return {"kana": lignes}


# ------------------------------------------------------------------ chapitre 1 : les nombres
C1 = {"id": "c1", "titre": "かず", "messages": [
    {"id": "m1_1", "titre": "一 二 三",
     "lignes": [("dots:1", "一"), ("dots:2", "二"), ("dots:3", "三")],
     "enigmes": [
         choix(None, ["一", "二", "三"], 1, img="dots:2"),
         choix(None, ["二", "一", "三"], 2, img="dots:3"),
         choix("一", [{"img": "dots:2"}, {"img": "dots:1"}, {"img": "dots:3"}], 1),
     ]},
    {"id": "m1_2", "titre": "四 五 六",
     "lignes": [("dots:4", "四"), ("dots:5", "五"), ("dots:6", "六"), "一 二 三 四 五 六"],
     "enigmes": [
         choix(None, ["四", "六", "五"], 2, img="dots:5"),
         choix("四", [{"img": "dots:6"}, {"img": "dots:4"}, {"img": "dots:5"}], 1),
         choix("三 四 ＿ 六", ["五", "二", "一"], 0),
     ]},
    {"id": "m1_3", "titre": "七 八 九 十",
     "lignes": [("dots:7", "七"), ("dots:8", "八"), ("dots:9", "九"), ("dots:10", "十"),
                "一 二 三 四 五 六 七 八 九 十"],
     "enigmes": [
         choix(None, ["七", "八", "九"], 1, img="dots:8"),
         choix("十", [{"img": "dots:9"}, {"img": "dots:7"}, {"img": "dots:10"}], 2),
         ordre("ならべて ください 。", "六 七 八 九 十"),
     ]},
    {"id": "m1_4", "titre": "たす",
     "lignes": [("somme:1,1", "一 たす 一 は 二"), ("somme:2,1", "二 たす 一 は 三"),
                ("somme:2,2", "二 たす 二 は 四"), ("somme:3,4", "三 たす 四 は 七")],
     "enigmes": [
         choix("二 たす 三 は ？", ["四", "五", "六"], 1, indice="somme:2,3"),
         choix("一 たす 八 は ？", ["七", "九", "十"], 1, indice="somme:1,8"),
         ordre("ならべて ください 。", "三 たす 三 は 六", img="somme:3,3"),
     ]},
    {"id": "m1_5", "titre": "ひく",
     "lignes": [("diff:3,1", "三 ひく 一 は 二"), ("diff:5,2", "五 ひく 二 は 三"),
                ("diff:10,5", "十 ひく 五 は 五"), ("diff:4,4", "四 ひく 四 は ゼロ")],
     "enigmes": [
         choix("八 ひく 三 は ？", ["四", "五", "六"], 1, indice="diff:8,3"),
         choix("九 ひく 九 は ？", ["一", "ゼロ", "九"], 1, indice="diff:9,9"),
         choix("六 たす 三 は ？", ["三", "九", "八"], 1),
         choix("七 ひく 二 は ？", ["五", "九", "四"], 0),
     ]},
    {"id": "m1_6", "titre": "はい ・ いいえ",
     "lignes": ["一 たす 一 は 二 です 。", "一 たす 一 は 二 です か 。", ("marque:maru", "はい 、 二 です 。"),
                "一 たす 一 は 三 です か 。", ("marque:batsu", "いいえ 、 二 です 。")],
     "enigmes": [
         oui_non("二 たす 二 は 四 です か 。", True),
         oui_non("五 ひく 一 は 三 です か 。", False),
         choix("三 たす 三 は 何 です か 。", ["五 です 。", "六 です 。", "七 です 。"], 1),
         choix("十 ひく 一 は 八 です か 。", ["はい 、 八 です 。", "いいえ 、 九 です 。", "いいえ 、 七 です 。"], 1),
     ]},
    {"id": "m1_7", "titre": "二十",
     "lignes": ["十 たす 一 は 十一 です 。", "十 たす 二 は 十二 です 。", ("somme:10,10", "十 たす 十 は 二十 です 。"),
                "二十 たす 三 は 二十三 です 。", "二十 たす 十 は 三十 です 。"],
     "enigmes": [
         choix("十 たす 五 は 何 です か 。", ["五十", "十五", "十六"], 1),
         choix("二十 たす 七 は 何 です か 。", ["七十二", "二十七", "二十"], 1),
         choix("三十 ひく 一 は 何 です か 。", ["二十九", "三十一", "十九"], 0),
         oui_non("四十 たす 四 は 四十四 です か 。", True),
     ]},
    {"id": "m1_8", "titre": "かける",
     "lignes": [("fois:2,2", "二 かける 二 は 四 です 。"), ("fois:2,3", "二 かける 三 は 六 です 。"),
                ("fois:3,3", "三 かける 三 は 九 です 。"), ("fois:10,10", "十 かける 十 は 百 です 。")],
     "enigmes": [
         choix("四 かける 五 は 何 です か 。", ["九", "二十", "四十五"], 1, indice="fois:4,5"),
         oui_non("六 かける 七 は 四十二 です か 。", True),
         choix("百 ひく 一 は 何 です か 。", ["九十九", "百一", "十"], 0),
         ordre("ならべて ください 。", "三 かける 四 は 十二 です", img="fois:3,4"),
     ]},
    {"id": "m1_9", "titre": "ハナ",
     "lignes": [("portrait:hana", "わたし は ハナ です 。"), "はじめまして 。",
                ("portrait:toi", "あなた は ？")],
     "enigmes": [nom("あなた の なまえ は ？")],
     "apres": ["{name} さん 、 はじめまして 。", "よろしくおねがいします 。"]},
]}

# ------------------------------------------------------------------ chapitre 2 : les choses
C2 = {"id": "c2", "titre": "もの", "messages": [
    {"id": "m2_1", "titre": "これ",
     "lignes": [("icone:apple", "これ は りんご です 。"), ("icone:cat", "これ は ねこ です 。"),
                ("icone:dog", "これ は いぬ です 。"), ("icone:tree", "これ は 木 です 。")],
     "enigmes": [
         choix("これ は 何 です か 。", ["りんご です 。", "ねこ です 。", "いぬ です 。"], 1, img="icone:cat"),
         choix("これ は りんご です か 。", ["はい 、 りんご です 。", "いいえ 、 いぬ です 。", "いいえ 、 木 です 。"], 1,
               img="icone:dog"),
         choix("いぬ は どれ です か 。", [{"img": "icone:cat"}, {"img": "icone:tree"}, {"img": "icone:dog"}], 2),
         choix("木 は どれ です か 。", [{"img": "icone:tree"}, {"img": "icone:apple"}, {"img": "icone:cat"}], 0),
     ]},
    {"id": "m2_2", "titre": "山 と 川",
     "lignes": [("icone:mountain", "これ は 山 です 。"), ("icone:river", "これ は 川 です 。"),
                ("icone:sun", "これ は 日 です 。"), ("icone:moon", "これ は 月 です 。"),
                ("icone:fire", "これ は 火 です 。"), ("icone:water", "これ は 水 です 。"),
                ("icone:person", "これ は 人 です 。")],
     "enigmes": [
         apparier([("山", "icone:mountain"), ("川", "icone:river"), ("火", "icone:fire"), ("水", "icone:water"),
                   ("月", "icone:moon")]),
         oui_non("これ は 水 です か 。", False, img="icone:fire"),
         choix("人 は どれ です か 。", [{"img": "icone:person"}, {"img": "icone:tree"}, {"img": "icone:mountain"}], 0),
     ]},
    {"id": "m2_3", "titre": "と",
     "lignes": [("icone:dog+cat", "いぬ と ねこ です 。"), ("icone:mountain+river", "山 と 川 です 。"),
                ("icone:sun+moon", "日 と 月 です 。"), ("icone:flower+tree", "花 と 木 です 。")],
     "enigmes": [
         choix("木 と 人 は どれ です か 。",
               [{"img": "icone:tree+person"}, {"img": "icone:tree+dog"}, {"img": "icone:mountain+person"}], 0),
         choix("花 は どれ です か 。", [{"img": "icone:tree"}, {"img": "icone:flower"}, {"img": "icone:fire"}], 1),
         ordre("ならべて ください 。", "りんご と ねこ です", img="icone:apple+cat"),
     ]},
    {"id": "m2_4", "titre": "一つ 二つ",
     "lignes": [("icone:apple*1", "りんご が 一つ あります 。"), ("icone:apple*2", "りんご が 二つ あります 。"),
                ("icone:apple*3", "りんご が 三つ あります 。"), ("icone:flower*4", "花 が 四つ あります 。"),
                ("icone:tree*5", "木 が 五つ あります 。")],
     "enigmes": [
         choix("りんご は いくつ あります か 。", ["一つ", "二つ", "三つ"], 1, img="icone:apple*2"),
         choix("花 は いくつ あります か 。", ["四つ", "三つ", "五つ"], 2, img="icone:flower*5"),
         ordre("ならべて ください 。", "りんご が 三つ あります", img="icone:apple*3"),
     ]},
    {"id": "m2_5", "titre": "います",
     "lignes": [("icone:cat", "ねこ が います 。"), ("icone:dog*2", "いぬ が います 。"),
                ("icone:person", "人 が います 。"), ("icone:apple", "りんご が あります 。"),
                ("icone:tree", "木 が あります 。"), ("icone:mountain", "山 が あります 。")],
     "enigmes": [
         choix("ねこ が ＿ 。", ["あります", "います"], 1, img="icone:cat"),
         choix("花 が ＿ 。", ["あります", "います"], 0, img="icone:flower"),
         choix("人 が ＿ 。", ["います", "あります"], 0, img="icone:person"),
         choix("川 が ＿ 。", ["います", "あります"], 1, img="icone:river"),
     ]},
    {"id": "m2_6", "titre": "タマ",
     "lignes": ["{name} さん 、 こんにちは 。", ("icone:cat", "これ は わたし の ねこ です 。"),
                ("etiquette:cat:タマ", "なまえ は タマ です 。"), ("icone:dog", "いぬ も います 。"),
                ("etiquette:dog:ポチ", "いぬ の なまえ は ポチ です 。")],
     "enigmes": [
         choix("タマ は いぬ です か 。", ["はい 、 いぬ です 。", "いいえ 、 ねこ です 。"], 1),
         choix("ポチ は どれ です か 。", [{"img": "icone:cat"}, {"img": "icone:dog"}, {"img": "icone:tree"}], 1),
         choix("ハナ の ねこ の なまえ は 何 です か 。", ["ポチ です 。", "タマ です 。", "ハナ です 。"], 1),
     ]},
]}

# ------------------------------------------------------------------ chapitre 3 : couleurs et formes
C3 = {"id": "c3", "titre": "いろ と かたち", "messages": [
    {"id": "m3_1", "titre": "丸 四角 三角",
     "lignes": [("forme:circle/ink/big", "これ は 丸 です 。"), ("forme:square/ink/big", "これ は 四角 です 。"),
                ("forme:triangle/ink/big", "これ は 三角 です 。")],
     "enigmes": [
         toucher("三角 を おして ください 。", ["circle/ink/big", "triangle/ink/big", "square/ink/big"], 1),
         toucher("丸 を おして ください 。", ["square/ink/big", "triangle/ink/big", "circle/ink/big"], 2),
         choix("四角 は どれ です か 。", [{"img": "forme:triangle/ink"}, {"img": "forme:square/ink"},
                                      {"img": "forme:circle/ink"}], 1),
     ]},
    {"id": "m3_2", "titre": "赤 青 白 黒",
     "lignes": [("forme:circle/red/big", "赤い 丸 です 。"), ("forme:circle/blue/big", "青い 丸 です 。"),
                ("forme:square/white/big", "白い 四角 です 。"), ("forme:triangle/black/big", "黒い 三角 です 。"),
                ("forme:triangle/yellow/big", "黄色い 三角 です 。")],
     "enigmes": [
         toucher("青い 三角 を おして ください 。",
                 ["triangle/red/big", "circle/blue/big", "triangle/blue/big", "triangle/yellow/big"], 2),
         toucher("白い 丸 を おして ください 。", ["square/white/big", "circle/white/big", "circle/black/big"], 1),
         toucher("黄色い 四角 を おして ください 。",
                 ["square/red/big", "circle/yellow/big", "triangle/yellow/big", "square/yellow/big"], 3),
         oui_non("これ は 赤い 四角 です か 。", True, img="forme:square/red/big"),
     ]},
    {"id": "m3_3", "titre": "大きい 小さい",
     "lignes": [("forme:circle/red/big", "大きい 丸 です 。"), ("forme:circle/red/small", "小さい 丸 です 。"),
                ("taille:dog:cat", "いぬ は 大きい です 。 ねこ は 小さい です 。"),
                ("taille:mountain:tree", "山 は 大きい です 。")],
     "enigmes": [
         toucher("小さい 青い 四角 を おして ください 。",
                 ["square/blue/big", "square/blue/small", "square/red/small", "circle/blue/small"], 1),
         toucher("大きい 黄色い 丸 を おして ください 。",
                 ["circle/yellow/small", "circle/red/big", "circle/yellow/big", "square/yellow/big"], 2),
         oui_non("山 は 小さい です か 。", False),
     ]},
    {"id": "m3_4", "titre": "いくつ",
     "lignes": [("groupe:circle/red,circle/red,square/blue",
                 "赤い 丸 が 二つ あります 。 青い 四角 が 一つ あります 。")],
     "enigmes": [
         choix("黄色い 三角 は いくつ あります か 。", ["二つ", "三つ", "四つ"], 1,
               img="groupe:triangle/yellow,circle/black,triangle/yellow,triangle/yellow"),
         choix("青い 丸 は いくつ あります か 。", ["三つ", "四つ", "二つ"], 0,
               img="groupe:circle/blue,square/blue,circle/blue,circle/red,circle/blue"),
         choix("白い 四角 は いくつ あります か 。", ["一つ", "二つ", "五つ"], 1,
               img="groupe:square/white,circle/white,square/black,square/white,triangle/white"),
     ]},
    {"id": "m3_5", "titre": "あそび",
     "lignes": [("forme:circle/red/big", "あそび です 。"), "おして ください 。"],
     "enigmes": [jeu("formes", 5)]},
    {"id": "m3_6", "titre": "すき",
     "lignes": ["{name} さん 、 こんにちは 。", ("aime:red", "わたし は 赤 が すき です 。"),
                ("aime:cat", "ねこ も すき です 。"), ("aime:flower", "花 が 大好き です 。"),
                "あなた は 何色 が すき です か 。"],
     "enigmes": [
         libre("あなた は 何色 が すき です か 。",
               [("赤 が すき です 。", "赤"), ("青 が すき です 。", "青"), ("白 が すき です 。", "白"),
                ("黒 が すき です 。", "黒"), ("黄色 が すき です 。", "黄色")], "couleur"),
         choix("ハナ は 何色 が すき です か 。", ["青 です 。", "赤 です 。", "黒 です 。"], 1),
     ],
     "apres": ["そうですか 。 {couleur} は きれい です ね 。"]},
    {"id": "m3_7", "titre": "じしょ",
     "lignes": [("icone:book", "これ は 本 です 。"), ("icone:dictionary", "これ は じしょ です 。"),
                "ことば の 本 です 。", ("cadeau:dictionary", "{name} さん に あげます 。")],
     "enigmes": [
         choix("じしょ は 何 の 本 です か 。", ["ことば の 本 です 。", "花 の 本 です 。", "ねこ の 本 です 。"], 0),
     ],
     "apres": ["ありがとう 。"],
     "debloque": "dictionnaire"},
]}

# ------------------------------------------------------------------ chapitre 4 : les lieux
C4 = {"id": "c4", "titre": "ばしょ", "messages": [
    {"id": "m4_1", "titre": "上 下 中",
     "lignes": [("pos:apple:box:on", "りんご は はこ の 上 に あります 。"),
                ("pos:apple:box:under", "りんご は はこ の 下 に あります 。"),
                ("pos:apple:box:in", "りんご は はこ の 中 に あります 。")],
     "enigmes": [
         choix("ねこ は どこ に います か 。", ["はこ の 上 です 。", "はこ の 中 です 。", "はこ の 下 です 。"], 1,
               img="pos:cat:box:in"),
         oui_non("りんご は はこ の 上 に あります か 。", False, img="pos:apple:box:under"),
         placer("りんご を はこ の 上 に おいて ください 。", "apple", "box", "on"),
         placer("ねこ を はこ の 中 に おいて ください 。", "cat", "box", "in"),
     ]},
    {"id": "m4_2", "titre": "右 左",
     "lignes": [("pos:apple:box:right", "りんご は はこ の 右 に あります 。"),
                ("pos:apple:box:left", "りんご は はこ の 左 に あります 。"),
                ("pos:dog:tree:left", "いぬ は 木 の 左 に います 。")],
     "enigmes": [
         placer("いぬ を はこ の 左 に おいて ください 。", "dog", "box", "left"),
         placer("りんご を はこ の 右 に おいて ください 。", "apple", "box", "right"),
         oui_non("ねこ は 木 の 左 に います か 。", False, img="pos:cat:tree:right"),
     ]},
    {"id": "m4_3", "titre": "すすむ",
     "lignes": [("chemin:droite:2", "右 へ 二つ 。"), ("chemin:haut:1", "上 へ 一つ 。"),
                ("chemin:gauche:3", "左 へ 三つ 。")],
     "enigmes": [
         grille("右 へ 三つ すすんで ください 。", [0, 2], [3, 2]),
         grille("上 へ 二つ 、 右 へ 一つ すすんで ください 。", [0, 4], [1, 2]),
         grille("左 へ 二つ 、 下 へ 三つ すすんで ください 。", [4, 0], [2, 3]),
     ]},
    {"id": "m4_4", "titre": "つくえ",
     "lignes": [("icone:desk", "これ は つくえ です 。"), ("icone:chair", "これ は いす です 。"),
                ("pos:cat:desk:on", "ねこ は つくえ の 上 に います 。"),
                ("pos:dog:chair:under", "いぬ は いす の 下 に います 。")],
     "enigmes": [
         choix("ねこ は どこ に います か 。", ["いす の 上 です 。", "つくえ の 上 です 。", "いす の 下 です 。"], 0,
               img="pos:cat:chair:on"),
         placer("りんご を つくえ の 上 に おいて ください 。", "apple", "desk", "on"),
         placer("ねこ を いす の 下 に おいて ください 。", "cat", "chair", "under"),
     ]},
    {"id": "m4_5", "titre": "あそび",
     "lignes": [("pos:apple:box:on", "あそび です 。")],
     "enigmes": [jeu("places", 4)]},
    {"id": "m4_6", "titre": "わたし の ばしょ",
     "lignes": ["{name} さん 、 こんにちは 。", ("paysage:hana", "わたし は 山 の 下 に います 。"),
                "川 の 右 に います 。", ("icone:bird", "わたし の 上 に とり が います 。"),
                "とり は 小さい です 。 かわいい です 。", "わたし は 大きい です 。"],
     "enigmes": [
         choix("ハナ は どこ に います か 。", ["山 の 上 です 。", "山 の 下 です 。", "川 の 中 です 。"], 1),
         choix("とり は どこ に います か 。", ["ハナ の 上 です 。", "ハナ の 下 です 。", "はこ の 中 です 。"], 0),
         choix("ハナ は 小さい です か 。", ["はい 、 小さい です 。", "いいえ 、 大きい です 。"], 1),
     ]},
]}

# ------------------------------------------------------------------ chapitre 5 : la journée
C5 = {"id": "c5", "titre": "一日", "messages": [
    {"id": "m5_1", "titre": "何時",
     "lignes": [("horloge:1:00", "一時 です 。"), ("horloge:3:00", "三時 です 。"), ("horloge:4:00", "四時 です 。"),
                ("horloge:7:00", "七時 です 。"), ("horloge:9:00", "九時 です 。"), ("horloge:12:00", "十二時 です 。")],
     "enigmes": [
         choix("いま 何時 です か 。", ["七時", "九時", "四時"], 1, img="horloge:9:00"),
         choix("いま 何時 です か 。", ["四時", "五時", "六時"], 0, img="horloge:4:00"),
         horloge("とけい を 八時 に して ください 。", 8),
     ]},
    {"id": "m5_2", "titre": "半",
     "lignes": [("horloge:3:30", "三時 半 です 。"), ("horloge:10:30", "十時 半 です 。")],
     "enigmes": [
         choix("いま 何時 です か 。", ["六時 です 。", "六時 半 です 。", "七時 半 です 。"], 1, img="horloge:6:30"),
         horloge("とけい を 二時 半 に して ください 。", 2, 30),
         horloge("とけい を 十一時 に して ください 。", 11),
     ]},
    {"id": "m5_3", "titre": "朝 昼 夜",
     "lignes": [("ciel:matin", "朝 です 。"), ("ciel:midi", "昼 です 。"), ("ciel:nuit", "夜 です 。"),
                ("ciel:matin+horloge:7:00", "朝 七時 です 。"), ("ciel:nuit+horloge:10:00", "夜 十時 です 。")],
     "enigmes": [
         oui_non("いま は 朝 です か 。", False, img="ciel:nuit"),
         choix("いま は ？", ["朝 です 。", "昼 です 。", "夜 です 。"], 1, img="ciel:midi"),
     ]},
    {"id": "m5_4", "titre": "あいさつ",
     "lignes": [("ciel:matin", "朝 の あいさつ は 「 おはようございます 」 です 。"),
                ("ciel:midi", "昼 の あいさつ は 「 こんにちは 」 です 。"),
                ("ciel:nuit", "夜 の あいさつ は 「 こんばんは 」 です 。"),
                ("icone:bed", "「 おやすみなさい 」 。")],
     "enigmes": [
         choix("夜 の あいさつ は 何 です か 。", ["おはようございます", "こんにちは", "こんばんは"], 2, img="ciel:nuit"),
         choix("朝 の あいさつ は 何 です か 。", ["こんばんは", "おはようございます", "こんにちは"], 1,
               img="ciel:matin"),
         choix("？", ["こんにちは", "おやすみなさい", "おはようございます"], 1, img="icone:bed"),
     ]},
    {"id": "m5_5", "titre": "たべます",
     "lignes": [("icone:rice", "これ は ごはん です 。"), ("icone:fish", "これ は さかな です 。"),
                ("icone:tea", "これ は おちゃ です 。"), ("action:manger-riz", "ごはん を たべます 。"),
                ("action:boire-the", "おちゃ を のみます 。"), ("action:boire-eau", "水 を のみます 。"),
                ("action:chat-poisson", "ねこ は さかな を たべます 。")],
     "enigmes": [
         choix("ねこ は さかな を ＿ 。", ["たべます", "のみます"], 0, img="action:chat-poisson"),
         choix("おちゃ を ＿ 。", ["たべます", "のみます"], 1, img="icone:tea"),
         ordre("ならべて ください 。", "わたし は りんご を たべます", img="action:manger-pomme"),
         choix("水 を たべます か 。", ["はい 、 たべます 。", "いいえ 、 のみます 。"], 1),
     ]},
    {"id": "m5_6", "titre": "ハナ の 一日",
     "lignes": ["{name} さん 、 おはようございます 。",
                ("action:lever+horloge:6:00", "わたし は 朝 六時 に おきます 。"),
                ("action:boire-eau+horloge:7:00", "七時 に 水 を のみます 。"),
                ("action:pas-riz", "わたし は ごはん を たべません 。"),
                ("action:dormir+horloge:9:00", "夜 九時 に ねます 。")],
     "enigmes": [
         choix("ハナ は 何時 に おきます か 。", ["六時 です 。", "七時 です 。", "九時 です 。"], 0),
         choix("ハナ は ごはん を たべます か 。", ["はい 、 たべます 。", "いいえ 、 たべません 。"], 1),
         libre("あなた は 何時 に おきます か 。",
               [("六時 に おきます 。", "六時"), ("七時 に おきます 。", "七時"), ("八時 に おきます 。", "八時"),
                ("九時 に おきます 。", "九時"), ("十時 に おきます 。", "十時")], "lever"),
     ],
     "apres": ["そうですか 。 {lever} です ね 。"]},
    {"id": "m5_7", "titre": "月 火 水 木 金 土 日",
     "lignes": [("semaine", "月曜日 、 火曜日 、 水曜日 、 木曜日 、 金曜日 、 土曜日 、 日曜日 。"),
                ("icone:coin", "これ は 金 です 。"), ("icone:soil", "これ は 土 です 。"),
                ("semaine:lundi", "きょう は 月曜日 です 。"), ("semaine:lundi>mardi", "あした は 火曜日 です 。")],
     "enigmes": [
         choix("きょう は 水曜日 です 。 あした は 何曜日 です か 。", ["火曜日", "木曜日", "金曜日"], 1,
               img="semaine:mercredi"),
         choix("金曜日 の あした は 何曜日 です か 。", ["土曜日", "日曜日", "木曜日"], 0),
         apparier([("月曜日", "icone:moon"), ("火曜日", "icone:fire"), ("水曜日", "icone:water"),
                   ("木曜日", "icone:tree"), ("金曜日", "icone:coin")]),
     ]},
    {"id": "m5_8", "titre": "あそび",
     "lignes": [("horloge:3:00", "あそび です 。")],
     "enigmes": [jeu("horloge", 4)]},
]}

# ------------------------------------------------------------------ chapitre 6 : toi et moi
C6 = {"id": "c6", "titre": "わたし と あなた", "messages": [
    {"id": "m6_1", "titre": "げんき",
     "lignes": [("visage:joie", "うれしい です 。"), ("visage:triste", "かなしい です 。"),
                ("visage:forme", "げんき です 。"), "{name} さん 、 おげんき です か 。", "わたし は げんき です 。"],
     "enigmes": [
         oui_non("この 人 は うれしい です か 。", False, img="visage:triste"),
         choix("この 人 は ？", ["うれしい です 。", "かなしい です 。"], 0, img="visage:joie"),
         libre("{name} さん 、 おげんき です か 。",
               [("はい 、 げんき です 。", "げんき"), ("はい 、 とても げんき です 。", "げんき"),
                ("すこし かなしい です 。", "かなしい")], "humeur"),
     ],
     "apres": ["ありがとう 。"]},
    {"id": "m6_2", "titre": "ありがとう",
     "lignes": [("cadeau:flower", "{name} さん 、 これ は 花 です 。"), ("merci", "「 ありがとうございます ！ 」"),
                ("excuse", "「 すみません 。 」")],
     "enigmes": [
         choix("？", ["すみません", "ありがとうございます", "おやすみなさい"], 1, img="merci"),
         choix("？", ["ありがとうございます", "こんばんは", "すみません"], 2, img="excuse"),
         choix("？", ["おはようございます", "すみません", "こんばんは"], 0, img="ciel:matin"),
     ]},
    {"id": "m6_3", "titre": "へんじ",
     "lignes": ["{name} さん の こと を おしえて ください 。"],
     "enigmes": [
         ordre("あなた は だれ です か 。", "わたし は {name} です"),
         ordre("あなた は 何色 が すき です か 。", "わたし は {couleur} が すき です", extra=["を"]),
         ordre("何時 に おきます か 。", "{lever} に おきます", extra=["を", "が"]),
     ],
     "apres": ["ありがとう 。 うれしい です 。"]},
]}

# ------------------------------------------------------------------ chapitre 7 : les saisons
C7 = {"id": "c7", "titre": "季節", "messages": [
    {"id": "m7_1", "titre": "春 夏 秋 冬",
     "lignes": [("saison:printemps", "春 です 。 さくら が さきます 。"), ("saison:ete", "夏 です 。 あつい です 。"),
                ("saison:automne", "秋 です 。 木 の 葉 が 赤い です 。"),
                ("saison:hiver", "冬 です 。 さむい です 。 雪 が ふります 。")],
     "enigmes": [
         apparier([("春", "saison:printemps"), ("夏", "saison:ete"), ("秋", "saison:automne"), ("冬", "saison:hiver")]),
         choix("夏 は さむい です か 。", ["はい 、 さむい です 。", "いいえ 、 あつい です 。"], 1),
         choix("雪 は いつ ふります か 。", ["夏 です 。", "冬 です 。"], 1, img="meteo:neige"),
     ]},
    {"id": "m7_2", "titre": "天気",
     "lignes": [("meteo:soleil", "きょう は いい 天気 です 。"), ("meteo:pluie", "きょう は 雨 です 。"),
                ("meteo:neige", "きょう は 雪 です 。")],
     "enigmes": [
         choix("雨 は どれ です か 。", [{"img": "meteo:soleil"}, {"img": "meteo:pluie"}, {"img": "meteo:neige"}], 1),
         oui_non("きょう は いい 天気 です か 。", True, img="meteo:soleil"),
         oui_non("きょう は 雪 です か 。", False, img="meteo:pluie"),
     ]},
    {"id": "m7_3", "titre": "一月 二月",
     "lignes": [("mois:1", "一月 は 冬 です 。 さむい です 。"), ("mois:4", "四月 は 春 です 。 さくら が さきます 。"),
                ("mois:8", "八月 は 夏 です 。 とても あつい です 。"), ("mois:11", "十一月 は 秋 です 。")],
     "enigmes": [
         oui_non("十二月 は 夏 です か 。", False, img="mois:12"),
         choix("四月 の つぎ は 何月 です か 。", ["三月", "五月", "六月"], 1),
         choix("七月 は あつい です か 。", ["はい 、 あつい です 。", "いいえ 、 さむい です 。"], 0, img="mois:7"),
     ]},
    {"id": "m7_4", "titre": "わたし の 春",
     "lignes": ["{name} さん 、 こんにちは 。", "わたし は 春 が 一番 すき です 。",
                ("icone:sakura", "春 に 、 わたし は 白い 花 が さきます 。"), "とり が きます 。 人 も きます 。",
                "みんな うれしい です 。", "あなた は どの 季節 が すき です か 。"],
     "enigmes": [
         libre("あなた は どの 季節 が すき です か 。",
               [("春 が すき です 。", "春"), ("夏 が すき です 。", "夏"), ("秋 が すき です 。", "秋"),
                ("冬 が すき です 。", "冬")], "saison"),
         choix("ハナ は どの 季節 が 一番 すき です か 。", ["春", "夏", "秋", "冬"], 0),
     ],
     "apres": ["{saison} です か 。 いい です ね 。"]},
]}

# ------------------------------------------------------------------ chapitre 8 : les mots
C8 = {"id": "c8", "titre": "言の葉", "messages": [
    {"id": "m8_1", "titre": "ことば",
     "lignes": [("icone:feuilles", "言の葉 は ことば です 。"), ("icone:japon", "日本 の ことば は 日本語 です 。"),
                "{name} さん は 日本語 が すこし わかります 。", "わたし は うれしい です 。"],
     "enigmes": [
         choix("「 言の葉 」 は 何 です か 。", ["ことば です 。", "木 です 。", "花 です 。"], 0),
         libre("{name} さん は 日本語 が わかります か 。",
               [("はい 、 すこし わかります 。", "oui"), ("はい 、 わかります 。", "oui")], "comprend"),
     ]},
    {"id": "m8_2", "titre": "俳句",
     "lignes": ["これ は 俳句 です 。", ("haiku:575", "五 、 七 、 五 です 。"),
                ("haiku:grenouille", "古池 や 蛙 飛びこむ 水 の 音"), "（ 芭蕉 ）"],
     "enigmes": [
         choix("「 古池 や 」 は いくつ です か 。", ["五つ", "七つ", "三つ"], 0, indice="mores:ふるいけや"),
         choix("蛙 は どれ です か 。", [{"img": "icone:frog"}, {"img": "icone:fish"}, {"img": "icone:bird"}], 0),
         choix("何 の 音 です か 。", ["水 の 音 です 。", "火 の 音 です 。", "とり の 音 です 。"], 0,
               img="haiku:grenouille"),
     ]},
    {"id": "m8_3", "titre": "菜の花",
     "lignes": [("haiku:nanohana", "菜の花 や 月 は 東 に 日 は 西 に"), "（ 蕪村 ）",
                ("ciel:matin", "朝 、 日 は 東 に あります 。")],
     "enigmes": [
         choix("月 は どこ です か 。", ["東 です 。", "西 です 。"], 0, img="haiku:nanohana"),
         choix("日 は どこ です か 。", ["東 です 。", "西 です 。"], 1, img="haiku:nanohana"),
         choix("「 月 は 東 に 」 は いくつ です か 。", ["五つ", "七つ", "九つ"], 1, indice="mores:つきはひがしに"),
     ]},
    {"id": "m8_4", "titre": "やせ蛙",
     "lignes": [("haiku:sumo", "やせ蛙 まける な 一茶 これ に あり"), "（ 一茶 ）", "{name} さん も まける な ！"],
     "enigmes": [
         choix("やせ蛙 は どれ です か 。", [{"img": "grenouille:grosse"}, {"img": "grenouille:maigre"}], 1),
     ]},
    {"id": "m8_5", "titre": "ハナ より",
     "lignes": ["{name} さん へ", "わたし の なまえ は ハナ です 。", ("icone:flower", "ハナ は 花 です 。"),
                ("icone:sakura-arbre", "わたし は さくら の 木 です 。"), "山 の 下 、 川 の 右 に います 。",
                "春 に 、 わたし の 花 を 見 に きて ください 。", "まって います 。"],
     "enigmes": [
         choix("ハナ は 何 です か 。", ["人 です 。", "ねこ です 。", "さくら の 木 です 。"], 2),
         ordre("へんじ を かいて ください 。", "ハナ さん 、 ありがとう",
               autres=["春 に 行きます", "ハナ さん 、 春 に 行きます", "ありがとう 、 春 に 行きます",
                       "ハナ さん 、 ありがとう 、 春 に 行きます"]),
     ],
     "apres": ["ありがとう 。 また ね 。"],
     "fin": True},
]}

# ------------------------------------------------------------------ bonus : le poème iroha
C9 = {"id": "c9", "titre": "いろは", "secret": True, "messages": [
    {"id": "m9_1", "titre": "いろは",
     "lignes": ["これ は いろは です 。",
                kana(["いろはにほへと", "ちりぬるを", "わかよたれそ", "つねならむ", "うゐのおくやま", "けふこえて",
                      "あさきゆめみし", "ゑひもせす"])],
     "enigmes": [jeu("kana", 8)],
     "apres": ["{name} さん 、 ありがとう 。"]},
]}

CHAPITRES = [C1, C2, C3, C4, C5, C6, C7, C8, C9]

# Lecture récitée du poème iroha (prononciation traditionnelle), pour l'audio uniquement
IROHA_LECTURE = ("いろはにおえど ちりぬるを わがよたれぞ つねならん ういのおくやま きょうこえて "
                 "あさきゆめみじ えいもせず")
