"""Vocabulaire du jeu.

Chaque mot : forme écrite, lecture (hiragana/katakana), sens acceptés pour vérifier la note du joueur
(jamais affichés dans le jeu), nature grammaticale et options :
  img      image révélée quand la note est validée (voir web/js/images.js)
  defn     définition « japonais-japonais » (dictionnaire du jeu), en mots simples
  contraire, base (forme du dictionnaire), pron (prononciation si différente : は → わ)
  groupe   famille de mots (affichée en japonais)

Pour ajouter un mot : M("surface", "lecture", "sens1; sens2", "nature", ...).
Les nombres, heures et mois sont générés plus bas.
"""

MOTS = {}


def M(surface, lecture, sens, nature, id=None, **opt):
    cle = id or surface
    if cle in MOTS:
        raise ValueError(f"mot en double : {cle}")
    MOTS[cle] = {"s": surface, "r": lecture, "sens": [x.strip() for x in sens.split(";") if x.strip()],
                 "n": nature, **opt}


# ---------------------------------------------------------------- chapitre 1 : les nombres
M("たす", "たす", "plus; +; additionner; ajouter; add; addition", "verbe", groupe="かず",
  contraire="ひく", defn="一 たす 一 は 二 です 。")
M("ひく", "ひく", "moins; -; soustraire; enlever; retirer; minus; soustraction", "verbe", groupe="かず",
  contraire="たす", defn="三 ひく 一 は 二 です 。")
M("かける", "かける", "fois; multiplier; multiplié par; x; ×; times; multiplication", "verbe", groupe="かず",
  defn="二 かける 三 は 六 です 。")
M("は", "は", "est; égal; égale; =; égal à; thème; sujet; topic; particule de thème; marqueur de thème; "
  "quant à; wa; is; equals; c'est", "part", pron="わ")
M("ゼロ", "ゼロ", "0; zéro; zero; rien; nul", "nombre", groupe="かず", defn="一 ひく 一 は ゼロ です 。")
M("です", "です", "être; est; c'est; is; to be; copule; politesse; ce sont; suis; es", "verbe")
M("か", "か", "?; question; est-ce que; marqueur de question; interrogation; particule interrogative; "
  "interrogatif", "part")
M("はい", "はい", "oui; yes; d'accord", "expr", contraire="いいえ")
M("いいえ", "いいえ", "non; no", "expr", contraire="はい")
M("何", "なん", "quoi; que; what; quel; quelle; combien; qu'est-ce", "ques")
M("ならべて", "ならべて", "ranger; range; rangez; aligner; aligne; ordonner; mettre en ordre; classer; "
  "trier; arrange; put in order; ordre", "verbe", base="ならべる")
M("ください", "ください", "s'il vous plaît; s'il te plaît; svp; stp; please; veuillez; donne-moi", "expr")
M("わたし", "わたし", "je; moi; I; me; moi-même", "pron", contraire="あなた")
M("あなた", "あなた", "tu; toi; vous; you", "pron", contraire="わたし")
M("ハナ", "ハナ", "Hana; prénom; nom; elle; Hana (prénom)", "propre")
M("はじめまして", "はじめまして", "enchanté; enchantée; ravi de te rencontrer; ravi de vous rencontrer; "
  "nice to meet you; première rencontre; bonjour", "expr", groupe="あいさつ")
M("の", "の", "de; du; des; possessif; possession; appartenance; 's; of; à; particule de possession", "part")
M("なまえ", "なまえ", "nom; prénom; name; nom propre", "nom")
M("さん", "さん", "monsieur; madame; M.; Mme; san; suffixe de politesse; honorifique; politesse", "suffixe")
M("よろしくおねがいします", "よろしくおねがいします", "enchanté; ravi; au plaisir; je compte sur toi; "
  "je compte sur vous; merci d'avance; pleased to meet you; nice to meet you; bien à toi", "expr",
  groupe="あいさつ")
M("より", "より", "de la part de; de; from; signé; part", "part")

# ---------------------------------------------------------------- chapitre 2 : les choses
M("これ", "これ", "ceci; ça; cela; ce; this; celui-ci; celle-ci; c'", "pron")
M("りんご", "りんご", "pomme; apple; pommes", "nom", img="icone:apple", groupe="たべもの",
  defn="赤い です 。 丸 です 。 たべます 。")
M("ねこ", "ねこ", "chat; chatte; cat; chats", "nom", img="icone:cat", groupe="どうぶつ",
  defn="小さい どうぶつ です 。 さかな が すき です 。")
M("いぬ", "いぬ", "chien; chienne; dog; chiens", "nom", img="icone:dog", groupe="どうぶつ",
  defn="どうぶつ です 。 ポチ は いぬ です 。")
M("木", "き", "arbre; arbres; bois; tree; wood", "nom", img="icone:tree", groupe="しぜん",
  defn="大きい です 。 葉 が あります 。 とり が います 。")
M("どれ", "どれ", "lequel; laquelle; lesquels; quel; quelle; which; which one; lequel est-ce", "ques")
M("山", "やま", "montagne; mont; montagnes; mountain", "nom", img="icone:mountain", groupe="しぜん",
  defn="とても 大きい です 。 上 に 雪 が あります 。")
M("川", "かわ", "rivière; fleuve; cours d'eau; ruisseau; river", "nom", img="icone:river", groupe="しぜん",
  defn="水 が あります 。 さかな が います 。")
M("日", "ひ", "soleil; sun; jour; day; lumière du soleil", "nom", id="日:ひ", img="icone:sun",
  groupe="しぜん", defn="昼 の 空 に あります 。 あつい です 。", contraire="月")
M("月", "つき", "lune; moon; mois; month", "nom", img="icone:moon", groupe="しぜん",
  defn="夜 の 空 に あります 。 白い です 。", contraire="日:ひ")
M("火", "ひ", "feu; fire; flamme; flammes", "nom", img="icone:fire", groupe="しぜん",
  defn="赤い です 。 あつい です 。", contraire="水")
M("水", "みず", "eau; water", "nom", img="icone:water", groupe="しぜん",
  defn="のみます 。 川 の 中 に あります 。", contraire="火")
M("人", "ひと", "personne; personnes; humain; être humain; gens; homme; person; people; human", "nom",
  img="icone:person", defn="わたし も あなた も 人 です 。")
M("と", "と", "et; avec; and; with", "part")
M("花", "はな", "fleur; fleurs; flower; flowers", "nom", img="icone:flower", groupe="しぜん",
  defn="きれい です 。 春 に さきます 。")
M("が", "が", "sujet; marqueur du sujet; particule de sujet; subject; ga; particule sujet", "part")
M("あります", "あります", "il y a; avoir; exister; se trouver; être; there is; there are; existe; "
  "il y a (objet); y a", "verbe", base="ある")
M("います", "います", "il y a; être; se trouver; exister; être là; there is; il y a (vivant); "
  "être en train de; présent", "verbe", base="いる")
M("いくつ", "いくつ", "combien; how many; combien de", "ques")
M("こんにちは", "こんにちは", "bonjour; salut; hello; bonne après-midi; coucou", "expr", groupe="あいさつ")
M("も", "も", "aussi; également; too; also; même", "part")
M("タマ", "タマ", "Tama; nom du chat; prénom; nom", "propre")
M("ポチ", "ポチ", "Pochi; nom du chien; prénom; nom", "propre")

# ---------------------------------------------------------------- chapitre 3 : couleurs et formes
M("丸", "まる", "rond; cercle; disque; circle; round; boule", "nom", img="forme:circle/ink", groupe="かたち")
M("四角", "しかく", "carré; carre; square; rectangle; quadrilatère", "nom", img="forme:square/ink",
  groupe="かたち", defn="四つ の 角 が あります 。")
M("三角", "さんかく", "triangle; triangulaire", "nom", img="forme:triangle/ink", groupe="かたち",
  defn="三つ の 角 が あります 。")
M("を", "を", "COD; objet; complément d'objet; complément d'objet direct; particule d'objet; object; "
  "o; wo; particule COD", "part", pron="お")
M("おして", "おして", "appuyer; appuie; appuyez; presser; pousser; cliquer; clique; toucher; touche; "
  "press; push; tap; click", "verbe", base="おす")
M("赤い", "あかい", "rouge; red", "adj", img="forme:circle/red", groupe="いろ", base="赤")
M("青い", "あおい", "bleu; bleue; blue", "adj", img="forme:circle/blue", groupe="いろ", base="青")
M("白い", "しろい", "blanc; blanche; white", "adj", img="forme:circle/white", groupe="いろ",
  contraire="黒い", base="白")
M("黒い", "くろい", "noir; noire; black", "adj", img="forme:circle/black", groupe="いろ",
  contraire="白い", base="黒")
M("黄色い", "きいろい", "jaune; yellow", "adj", img="forme:circle/yellow", groupe="いろ", base="黄色")
M("赤", "あか", "rouge; red; le rouge", "nom", img="forme:square/red", groupe="いろ")
M("青", "あお", "bleu; blue; le bleu", "nom", img="forme:square/blue", groupe="いろ")
M("白", "しろ", "blanc; white; le blanc", "nom", img="forme:square/white", groupe="いろ", contraire="黒")
M("黒", "くろ", "noir; black; le noir", "nom", img="forme:square/black", groupe="いろ", contraire="白")
M("黄色", "きいろ", "jaune; yellow; le jaune", "nom", img="forme:square/yellow", groupe="いろ")
M("大きい", "おおきい", "grand; grande; gros; grosse; big; large; énorme", "adj", contraire="小さい",
  defn="山 は 大きい です 。")
M("小さい", "ちいさい", "petit; petite; small; little; minuscule", "adj", contraire="大きい",
  defn="とり は 小さい です 。")
M("すき", "すき", "aimer; aime; j'aime; like; love; apprécier; plaire; adorer; préférer", "adj",
  img="coeur", contraire="きらい")
M("大好き", "だいすき", "adorer; adore; aimer beaucoup; j'adore; love; aimer énormément; beaucoup aimer",
  "adj", img="coeur")
M("何色", "なにいろ", "quelle couleur; what color; couleur", "ques")
M("きれい", "きれい", "beau; belle; joli; jolie; pretty; beautiful; propre; magnifique", "adj")
M("そうですか", "そうですか", "ah bon; je vois; ah oui; ah d'accord; c'est vrai; vraiment; I see; really; "
  "ah", "expr")
M("ね", "ね", "n'est-ce pas; hein; non; isn't it; right; tu vois; pas vrai", "part")
M("本", "ほん", "livre; livres; book", "nom", img="icone:book", defn="ことば が あります 。")
M("じしょ", "じしょ", "dictionnaire; dictionary; lexique", "nom", img="icone:dictionary",
  defn="ことば の 本 です 。")
M("ことば", "ことば", "mot; mots; langue; langage; parole; paroles; word; words; language; vocabulaire",
  "nom", defn="言の葉 です 。")
M("に", "に", "à; dans; sur; en; vers; pour; at; in; to; on; particule de lieu; location; lieu", "part")
M("あげます", "あげます", "donner; donne; offrir; offre; give; je te donne; cadeau", "verbe", base="あげる",
  contraire="もらいます")

# ---------------------------------------------------------------- chapitre 4 : les lieux
M("はこ", "はこ", "boîte; boite; caisse; carton; box; coffre", "nom", img="icone:box")
M("上", "うえ", "dessus; sur; en haut; haut; au-dessus; up; above; on; on top; top", "nom", groupe="ばしょ",
  contraire="下", img="fleche:haut")
M("下", "した", "dessous; sous; en bas; bas; au-dessous; under; below; down; beneath", "nom",
  groupe="ばしょ", contraire="上", img="fleche:bas")
M("中", "なか", "dedans; dans; intérieur; à l'intérieur; in; inside; milieu; centre", "nom",
  groupe="ばしょ")
M("どこ", "どこ", "où; where; quel endroit", "ques")
M("おいて", "おいて", "poser; pose; posez; mettre; mets; mettez; placer; place; put; place it", "verbe",
  base="おく")
M("右", "みぎ", "droite; à droite; right", "nom", groupe="ばしょ", contraire="左", img="fleche:droite")
M("左", "ひだり", "gauche; à gauche; left", "nom", groupe="ばしょ", contraire="右", img="fleche:gauche")
M("へ", "へ", "vers; direction; à; pour; to; towards; toward; à l'attention de", "part", pron="え")
M("すすんで", "すすんで", "avancer; avance; avancez; aller; va; bouger; bouge; déplacer; déplace; "
  "advance; move; go; progresser; marcher", "verbe", base="すすむ")
M("つくえ", "つくえ", "bureau; table; desk", "nom", img="icone:desk")
M("いす", "いす", "chaise; siège; tabouret; chair", "nom", img="icone:chair")
M("とり", "とり", "oiseau; oiseaux; bird", "nom", img="icone:bird", groupe="どうぶつ",
  defn="小さい どうぶつ です 。 木 の 上 に います 。")
M("かわいい", "かわいい", "mignon; mignonne; adorable; cute; joli; jolie; kawaii", "adj")

# ---------------------------------------------------------------- chapitre 5 : la journée
M("いま", "いま", "maintenant; now; actuellement; à présent", "nom", groupe="じかん")
M("何時", "なんじ", "quelle heure; what time; à quelle heure; heure", "ques")
M("とけい", "とけい", "horloge; montre; pendule; réveil; clock; watch", "nom", img="horloge:3:00")
M("して", "して", "faire; fais; faites; mettre; mets; régler; règle; rendre; do; make; set", "verbe",
  base="する")
M("半", "はん", "demi; demie; et demie; moitié; half; 30; trente; :30; half past", "nom", groupe="じかん")
M("朝", "あさ", "matin; morning; le matin; matinée", "nom", img="ciel:matin", groupe="じかん",
  contraire="夜")
M("昼", "ひる", "midi; journée; jour; après-midi; noon; daytime; day", "nom", img="ciel:midi",
  groupe="じかん")
M("夜", "よる", "nuit; soir; soirée; night; evening", "nom", img="ciel:nuit", groupe="じかん",
  contraire="朝")
M("あいさつ", "あいさつ", "salutation; salutations; salut; greeting; formule de politesse; politesse",
  "nom")
M("おはようございます", "おはようございます", "bonjour; bonjour (le matin); bon matin; good morning",
  "expr", groupe="あいさつ", img="ciel:matin")
M("こんばんは", "こんばんは", "bonsoir; good evening", "expr", groupe="あいさつ", img="ciel:nuit")
M("おやすみなさい", "おやすみなさい", "bonne nuit; good night; dors bien", "expr", groupe="あいさつ",
  img="icone:bed")
M("ごはん", "ごはん", "riz; repas; riz cuit; nourriture; rice; meal; food", "nom", img="icone:rice",
  groupe="たべもの", defn="白い です 。 朝 も 昼 も 夜 も たべます 。")
M("さかな", "さかな", "poisson; poissons; fish", "nom", img="icone:fish", groupe="たべもの",
  defn="川 の 中 に います 。 ねこ が すき です 。")
M("おちゃ", "おちゃ", "thé; thé vert; tea; green tea", "nom", img="icone:tea", groupe="たべもの",
  defn="のみます 。 あつい です 。")
M("たべます", "たべます", "manger; mange; manges; mangent; eat; eats", "verbe", base="たべる",
  img="action:manger-riz")
M("たべません", "たべません", "ne pas manger; ne mange pas; je ne mange pas; not eat; don't eat; "
  "doesn't eat", "verbe", base="たべる")
M("のみます", "のみます", "boire; bois; boit; boivent; drink; drinks", "verbe", base="のむ",
  img="action:boire-the")
M("おきます", "おきます", "se lever; se réveiller; réveiller; lever; je me lève; wake up; get up; "
  "se lève", "verbe", base="おきる", contraire="ねます", img="action:lever")
M("ねます", "ねます", "dormir; se coucher; coucher; je dors; je me couche; sleep; go to bed; dort", "verbe",
  base="ねる", contraire="おきます", img="action:dormir")
M("金", "きん", "or; gold; métal; argent; doré", "nom", img="icone:coin", groupe="しぜん")
M("土", "つち", "terre; sol; soil; earth; ground; terreau", "nom", img="icone:soil", groupe="しぜん")
M("きょう", "きょう", "aujourd'hui; today; ce jour", "nom", groupe="じかん")
M("あした", "あした", "demain; tomorrow", "nom", groupe="じかん")
M("何曜日", "なんようび", "quel jour; quel jour de la semaine; what day", "ques")
for k, r, fr, en in [("月", "げつ", "lundi", "monday"), ("火", "か", "mardi", "tuesday"),
                     ("水", "すい", "mercredi", "wednesday"), ("木", "もく", "jeudi", "thursday"),
                     ("金", "きん", "vendredi", "friday"), ("土", "ど", "samedi", "saturday"),
                     ("日", "にち", "dimanche", "sunday")]:
    M(f"{k}曜日", f"{r}ようび", f"{fr}; {en}", "nom", groupe="ようび", img=f"semaine:{fr}")

# ---------------------------------------------------------------- chapitre 6 : toi et moi
M("うれしい", "うれしい", "content; contente; heureux; heureuse; joyeux; ravi; happy; glad; joie", "adj",
  img="visage:joie", contraire="かなしい", groupe="きもち")
M("かなしい", "かなしい", "triste; tristesse; malheureux; sad; unhappy", "adj", img="visage:triste",
  contraire="うれしい", groupe="きもち")
M("げんき", "げんき", "en forme; bien; forme; en bonne santé; énergique; plein d'énergie; well; fine; "
  "healthy; ça va", "adj", img="visage:forme", groupe="きもち")
M("おげんき", "おげんき", "en forme; bien; forme; santé; ça va; well; fine; comment vas-tu", "adj",
  base="げんき")
M("この", "この", "ce; cet; cette; ce ... -ci; this", "pron")
M("ありがとう", "ありがとう", "merci; thanks; thank you", "expr", groupe="あいさつ")
M("ありがとうございます", "ありがとうございます", "merci; merci beaucoup; thank you; thank you very much",
  "expr", groupe="あいさつ")
M("すみません", "すみません", "pardon; excusez-moi; excuse-moi; désolé; désolée; sorry; excuse me", "expr",
  groupe="あいさつ")
M("だれ", "だれ", "qui; who", "ques")
M("こと", "こと", "chose; choses; sujet; à propos de; ce qui concerne; thing; matter; about", "nom")
M("おしえて", "おしえて", "dis-moi; dire; raconter; raconte; apprendre; enseigner; explique; parle; "
  "tell; teach; let me know", "verbe", base="おしえる")
M("へんじ", "へんじ", "réponse; réplique; reply; answer; response", "nom")
M("かいて", "かいて", "écrire; écris; écrivez; write", "verbe", base="かく")

# ---------------------------------------------------------------- chapitre 7 : les saisons
M("季節", "きせつ", "saison; saisons; season; seasons", "nom")
M("春", "はる", "printemps; spring", "nom", img="saison:printemps", groupe="きせつ", contraire="秋")
M("夏", "なつ", "été; summer", "nom", img="saison:ete", groupe="きせつ", contraire="冬")
M("秋", "あき", "automne; autumn; fall", "nom", img="saison:automne", groupe="きせつ", contraire="春")
M("冬", "ふゆ", "hiver; winter", "nom", img="saison:hiver", groupe="きせつ", contraire="夏")
M("さくら", "さくら", "cerisier; cerisiers; sakura; fleur de cerisier; fleurs de cerisier; cherry blossom; "
  "cherry tree", "nom", img="icone:sakura", groupe="しぜん", defn="春 に さきます 。 花 は 白い です 。")
M("さきます", "さきます", "fleurir; fleurit; éclore; s'épanouir; s'ouvrir; bloom; blossom", "verbe",
  base="さく")
M("あつい", "あつい", "chaud; il fait chaud; brûlant; hot; chaleur", "adj", contraire="さむい",
  img="meteo:chaud")
M("さむい", "さむい", "froid; il fait froid; cold; froideur", "adj", contraire="あつい", img="meteo:neige")
M("葉", "は", "feuille; feuilles; leaf; leaves; feuillage", "nom", img="icone:leaf", groupe="しぜん")
M("雪", "ゆき", "neige; snow; flocon", "nom", img="meteo:neige", groupe="てんき")
M("ふります", "ふります", "tomber; tombe; pleuvoir; neiger; fall; falls; il pleut; il neige", "verbe",
  base="ふる")
M("いつ", "いつ", "quand; when; à quel moment", "ques")
M("いい", "いい", "bon; bonne; bien; beau; good; nice; fine", "adj")
M("天気", "てんき", "temps; météo; weather; le temps qu'il fait", "nom", img="meteo:soleil", groupe="てんき")
M("雨", "あめ", "pluie; rain; il pleut", "nom", img="meteo:pluie", groupe="てんき")
M("とても", "とても", "très; vraiment; beaucoup; trop; very; really", "adv")
M("つぎ", "つぎ", "suivant; prochain; prochaine; après; ensuite; next", "nom")
M("何月", "なんがつ", "quel mois; what month", "ques")
M("一番", "いちばん", "le plus; le mieux; premier; numéro un; préféré; the most; best; number one",
  "adv")
M("きます", "きます", "venir; vient; viennent; arriver; come; comes", "verbe", base="くる")
M("みんな", "みんな", "tout le monde; tous; toutes; everyone; everybody; all", "pron")
M("どの", "どの", "quel; quelle; lequel; laquelle; which", "ques")

# ---------------------------------------------------------------- chapitre 8 : les mots
M("言の葉", "ことのは", "mots; paroles; mot; parole; langage; langue; feuilles de mots; words; language",
  "nom", img="icone:feuilles")
M("日本", "にほん", "Japon; japan", "nom", img="icone:japon")
M("日本語", "にほんご", "japonais; langue japonaise; japanese; le japonais", "nom")
M("すこし", "すこし", "un peu; peu; a little; a bit; légèrement", "adv")
M("わかります", "わかります", "comprendre; comprends; comprend; savoir; understand; je comprends", "verbe",
  base="わかる")
M("わかりません", "わかりません", "ne pas comprendre; je ne comprends pas; ne comprends pas; "
  "don't understand; not understand", "verbe", base="わかる")
M("俳句", "はいく", "haïku; haiku; poème; poème court", "nom", defn="五 、 七 、 五 の ことば です 。")
M("古池", "ふるいけ", "vieil étang; vieille mare; étang; mare; old pond; pond", "nom", img="icone:pond")
M("や", "や", "ah; oh; ô; césure; mot de césure; kireji; cutting word; !", "part")
M("蛙", "かわず", "grenouille; crapaud; frog; grenouilles", "nom", img="icone:frog", groupe="どうぶつ")
M("飛びこむ", "とびこむ", "sauter dans; saute dans; plonger; plonge; se jeter; jump in; dive; sauter", "verbe")
M("音", "おと", "son; bruit; sound; noise", "nom")
M("芭蕉", "ばしょう", "Bashō; Basho; Matsuo Bashō; poète", "propre")
M("菜の花", "なのはな", "colza; fleur de colza; fleurs de colza; moutarde; rapeseed; fleurs jaunes", "nom",
  img="icone:nanohana")
M("東", "ひがし", "est; l'est; orient; east", "nom", groupe="ばしょ", contraire="西", img="ciel:matin")
M("西", "にし", "ouest; l'ouest; occident; west", "nom", groupe="ばしょ", contraire="東")
M("蕪村", "ぶそん", "Buson; Yosa Buson; poète", "propre")
M("やせ蛙", "やせがえる", "grenouille maigre; maigre grenouille; petite grenouille; skinny frog; "
  "frêle grenouille", "nom", img="icone:frog")
M("まける", "まける", "perdre; être battu; abandonner; céder; lose", "verbe")
M("な", "な", "ne pas; ne ... pas; interdiction; défense; négatif; don't; ne", "part", id="な:禁止")
M("一茶", "いっさ", "Issa; Kobayashi Issa; poète", "propre")
M("あり", "あり", "être là; il y a; exister; être; présent; is here; there is", "verbe", base="ある")
M("見", "み", "voir; regarder; see; look; watch", "verbe", base="見る")
M("きて", "きて", "viens; venez; venir; come", "verbe", base="くる")
M("まって", "まって", "attendre; attends; wait; waiting", "verbe", base="まつ")
M("行きます", "いきます", "aller; vais; irai; je viens; viendrai; je vais; go; will go", "verbe", base="行く")
M("また", "また", "encore; de nouveau; à nouveau; again; à bientôt", "adv")
M("いろは", "いろは", "iroha; abc; alphabet; poème iroha; base", "nom")

# ---------------------------------------------------------------- familles de mots (étiquettes)
for s, r, sens in [("かず", "かず", "nombre; nombres; chiffres; number"),
                   ("いろ", "いろ", "couleur; couleurs; color"),
                   ("かたち", "かたち", "forme; formes; shape"),
                   ("どうぶつ", "どうぶつ", "animal; animaux; animal"),
                   ("たべもの", "たべもの", "nourriture; aliment; aliments; food; à manger"),
                   ("しぜん", "しぜん", "nature"),
                   ("ばしょ", "ばしょ", "lieu; endroit; position; place"),
                   ("じかん", "じかん", "temps; heure; time; moment"),
                   ("きもち", "きもち", "sentiment; sentiments; émotion; feeling"),
                   ("ようび", "ようび", "jour de la semaine; jours; weekday"),
                   ("てんき", "てんき", "météo; temps; weather"),
                   ("きせつ", "きせつ", "saison; saisons; season"),
                   ("角", "かど", "coin; angle; angles; corner")]:
    if s not in MOTS:
        M(s, r, sens, "nom")
M("空", "そら", "ciel; sky", "nom", groupe="しぜん")
M("きらい", "きらい", "détester; ne pas aimer; hate; dislike", "adj", contraire="すき")
M("もらいます", "もらいます", "recevoir; reçois; receive; get", "verbe", contraire="あげます")
M("くだもの", "くだもの", "fruit; fruits", "nom")
M("もの", "もの", "chose; choses; objet; objets; thing; things", "nom")
M("一日", "いちにち", "une journée; journée; un jour; la journée; one day; a day; day", "nom")
M("すすむ", "すすむ", "avancer; aller; progresser; move forward; advance", "verbe")

# ---------------------------------------------------------------- mots de l'interface
# (clic droit / appui long sur n'importe quel mot de l'interface pour l'annoter)
for s, r, sens in [
    ("つぎへ", "つぎへ", "suivant; continuer; next; suite; après"),
    ("もどる", "もどる", "retour; revenir; retourner; back; return"),
    ("こたえる", "こたえる", "répondre; réponse; valider; answer; reply"),
    ("ヒント", "ヒント", "indice; aide; hint; astuce"),
    ("ノート", "ノート", "carnet; cahier; notes; notebook"),
    ("せってい", "せってい", "réglages; paramètres; options; settings; configuration"),
    ("ふくしゅう", "ふくしゅう", "révision; réviser; review; répétition"),
    ("あそび", "あそび", "jeu; jeux; jouer; play; game; récréation"),
    ("きろく", "きろく", "statistiques; record; records; journal; progrès; stats"),
    ("五十音", "ごじゅうおん", "kana; syllabaire; tableau des kana; hiragana; cinquante sons"),
    ("せいかい", "せいかい", "correct; bonne réponse; juste; exact; bravo; correct answer; right"),
    ("ちがいます", "ちがいます", "faux; non; erreur; c'est faux; incorrect; wrong; différent; ce n'est pas ça"),
    ("はじめる", "はじめる", "commencer; débuter; start; begin; nouvelle partie"),
    ("つづける", "つづける", "continuer; reprendre; continue"),
    ("メモ", "メモ", "note; notes; mémo; memo"),
    ("たしかめる", "たしかめる", "vérifier; confirmer; check; verify; contrôler"),
    ("きく", "きく", "écouter; entendre; listen; hear"),
    ("ことのは", "ことのは", "kotonoha; mots; paroles; words"),
    ("てがみ", "てがみ", "lettre; lettres; courrier; letter; message"),
    ("おわり", "おわり", "fin; terminé; end; the end"),
    ("ぜんぶ", "ぜんぶ", "tout; tous; all; everything; ensemble"),
    ("さがす", "さがす", "chercher; recherche; rechercher; search; find"),
    ("ひらがな", "ひらがな", "hiragana"),
    ("カタカナ", "カタカナ", "katakana"),
    ("漢字", "かんじ", "kanji; caractères chinois; idéogrammes; sinogrammes"),
    ("わかった", "わかった", "j'ai compris; compris; je sais; got it; ok; je savais"),
    ("わからなかった", "わからなかった", "je n'ai pas compris; pas compris; oublié; je ne savais pas; didn't know"),
    ("おと", "おと", "son; sons; audio; sound; volume"),
    ("もじ", "もじ", "caractère; caractères; lettre; écriture; police; character; font"),
    ("いろあい", "いろあい", "couleurs; teinte; palette; nuance; colors"),
    ("ふるい", "ふるい", "ancien; vieux; old; traditionnel; antique"),
    ("あたらしい", "あたらしい", "nouveau; moderne; new; récent"),
]:
    if s not in MOTS:
        M(s, r, sens, "ui")

# ---------------------------------------------------------------- nombres, heures, mois générés
CHIFFRES = "〇一二三四五六七八九"
LECT_U = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"]
FR_U = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze",
        "treize", "quatorze", "quinze", "seize"]
FR_D = {2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante", 8: "quatre-vingt"}


def ecrire_nombre(n):
    if n >= 100:
        return "百" + (ecrire_nombre(n - 100) if n > 100 else "")
    d, u = divmod(n, 10)
    s = ""
    if d:
        s += ("" if d == 1 else CHIFFRES[d]) + "十"
    if u:
        s += CHIFFRES[u]
    return s


def lire_nombre(n):
    if n >= 100:
        return "ひゃく" + (lire_nombre(n - 100) if n > 100 else "")
    d, u = divmod(n, 10)
    r = ""
    if d:
        r += ("" if d == 1 else LECT_U[d]) + "じゅう"
    if u:
        r += LECT_U[u]
    return r


def francais(n):
    if n <= 16:
        return FR_U[n]
    if n >= 100:
        return "cent" + (" " + francais(n - 100) if n > 100 else "")
    d, u = divmod(n, 10)
    if d == 1:
        return "dix-" + FR_U[u]
    if d in (7, 9):
        base, reste = (FR_D[6] if d == 7 else FR_D[8]), 10 + u
        sep = " et " if (d == 7 and u == 1) else "-"
        return base + sep + francais(reste)
    if u == 0:
        return FR_D[d] + ("s" if d == 8 else "")
    return FR_D[d] + (" et " if u == 1 and d != 8 else "-") + FR_U[u]


def mot_nombre(n):
    """Crée le mot d'un nombre (1 à 199) s'il n'existe pas ; renvoie sa forme écrite."""
    s = ecrire_nombre(n)
    if s not in MOTS:
        sens = f"{n}; {francais(n)}; {francais(n).replace('-', ' ')}"
        M(s, lire_nombre(n), sens, "nombre", groupe="かず", img=f"dots:{n}" if n <= 20 else None)
    return s


for n in range(1, 11):
    mot_nombre(n)
mot_nombre(100)

LECT_HEURE = {1: "いちじ", 2: "にじ", 3: "さんじ", 4: "よじ", 5: "ごじ", 6: "ろくじ", 7: "しちじ", 8: "はちじ",
              9: "くじ", 10: "じゅうじ", 11: "じゅういちじ", 12: "じゅうにじ"}
for h, r in LECT_HEURE.items():
    M(f"{ecrire_nombre(h)}時", r, f"{h}h; {h} h; {h}:00; {h} heure; {h} heures; {francais(h)} heure; "
      f"{francais(h)} heures; {h} o'clock; {h+12}h", "nombre", groupe="じかん", img=f"horloge:{h}:00")

MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
           "novembre", "décembre"]
MOIS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october",
           "november", "december"]
LECT_MOIS = {4: "しがつ", 7: "しちがつ", 9: "くがつ"}
for m in range(1, 13):
    M(f"{ecrire_nombre(m)}月", LECT_MOIS.get(m, lire_nombre(m) + "がつ"),
      f"{MOIS_FR[m-1]}; {MOIS_EN[m-1]}; mois {m}; {m}e mois; mois de {MOIS_FR[m-1]}", "nom", groupe="じかん",
      img=f"mois:{m}", id=f"{ecrire_nombre(m)}月")

COMPTEURS = {1: "ひとつ", 2: "ふたつ", 3: "みっつ", 4: "よっつ", 5: "いつつ", 6: "むっつ", 7: "ななつ",
             8: "やっつ", 9: "ここのつ"}
for n, r in COMPTEURS.items():
    M(f"{CHIFFRES[n]}つ", r, f"{n}; {francais(n)}; {francais(n)} objets; {francais(n)} choses; "
      f"{francais(n)} (objets); {n} objets; {n} choses; {n} fois", "nombre", groupe="かず", img=f"dots:{n}")
