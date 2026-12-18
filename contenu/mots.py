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
M("より", "より", "de la part de; de; from; signé; part; que; plus que; moins que; than; par rapport à", "part")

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
M("と", "と", "et; avec; and; with; quand; si; citation; guillemets; quote", "part")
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
    ("見た目", "みため", "apparence; look; aspect; appearance"),
    ("様式", "ようしき", "style; manière; style"),
    ("文字", "もじ", "caractère; caractères; écriture; police; character; letters; font"),
    ("大きさ", "おおきさ", "taille; grandeur; size"),
    ("縦書き", "たてがき", "écriture verticale; vertical; vertical writing"),
    ("背景", "はいけい", "fond; arrière-plan; décor; background"),
    ("ふりがな", "ふりがな", "furigana; lecture; lecture des kanji; reading aid"),
    ("説明", "せつめい", "explication; explications; sous-titres; aide; explanation"),
    ("変える", "かえる", "changer; modifier; change"),
    ("音楽", "おんがく", "musique; music"),
    ("曲", "きょく", "morceau; air; chanson; musique; tune; piece"),
    ("効果音", "こうかおん", "bruitages; effets sonores; sound effects"),
    ("声", "こえ", "voix; voice"),
    ("はやさ", "はやさ", "vitesse; rapidité; speed"),
    ("種類", "しゅるい", "sorte; type; genre; kind"),
    ("録音", "ろくおん", "enregistrement; enregistré; recording"),
    ("システム", "システム", "système; system"),
    ("データ", "データ", "données; sauvegarde; data"),
    ("書き出す", "かきだす", "exporter; export; sortir"),
    ("読み込む", "よみこむ", "importer; charger; import; load"),
    ("はじめから", "はじめから", "depuis le début; recommencer; from the start"),
    ("アプリ", "アプリ", "application; appli; app"),
    ("更新", "こうしん", "mise à jour; actualisation; update"),
    ("確認", "かくにん", "vérification; vérifier; confirmation; check"),
    ("自動", "じどう", "automatique; auto; automatic"),
    ("全画面", "ぜんがめん", "plein écran; fullscreen"),
    ("学び", "まなび", "apprentissage; étude; learning"),
    ("する", "する", "oui; activer; faire; on; do"),
    ("しない", "しない", "non; désactiver; ne pas faire; off"),
    ("いつも", "いつも", "toujours; always"),
    ("なし", "なし", "aucun; sans; rien; none; off"),
    ("あり", "あり", "avec; activé; oui; on"),
    ("桜", "さくら", "cerisier; sakura; fleur de cerisier; cherry blossom"),
    ("紅葉", "もみじ", "érable; feuilles d'automne; momiji; autumn leaves"),
    ("蛍", "ほたる", "luciole; lucioles; firefly"),
    ("和紙", "わし", "papier japonais; washi; papier"),
    ("藍", "あい", "indigo; bleu indigo"),
    ("駅", "えき", "gare; station"),
    ("抹茶", "まっちゃ", "matcha; thé vert"),
    ("夜桜", "よざくら", "cerisiers la nuit; sakura de nuit; night cherry blossoms"),
    ("花筏", "はないかだ", "pétales sur l'eau; radeau de fleurs; hanaikada"),
    ("明朝", "みんちょう", "mincho; police mincho; serif"),
    ("教科書", "きょうかしょ", "manuel; manuel scolaire; textbook"),
    ("筆", "ふで", "pinceau; brush"),
    ("クレジット", "クレジット", "crédits; credits"),
    ("やめる", "やめる", "annuler; arrêter; abandonner; cancel; stop"),
    ("消す", "けす", "effacer; supprimer; éteindre; delete; erase"),
    ("今", "いま", "maintenant; moderne; aujourd'hui; now"),
    ("古", "こ", "ancien; vieux; old"),
    ("版", "はん", "version; édition"),
    ("雨", "あめ", "pluie; rain"),
    ("セーブ", "セーブ", "sauvegarde; sauvegardes; sauvegarder; save; partie; parties"),
    ("えらぶ", "えらぶ", "choisir; sélectionner; prendre; choose; select; charger"),
    ("フランス語", "フランスご", "français; langue française; french"),
    ("正", "せい", "juste; correct; exact; validé; right; correct"),
    ("ゴシック", "ゴシック", "gothique; police bâton; sans-serif; gothic"),
]:
    if s not in MOTS:
        M(s, r, sens, "ui")


# ---------------------------------------------------------------- version 1.1 : déduire par les nombres, la physique et les lettres
M("同じ", "おなじ", "même; pareil; identique; égal; same; equal; =", "adj", contraire="ちがいます")
M("わる", "わる", "divisé par; diviser; division; /; ÷; divided by", "verbe", groupe="かず", defn="六 わる 二 は 三 です 。")
M("まえ", "まえ", "avant; précédent; d'avant; devant; before; previous", "nom", contraire="あと")
M("あと", "あと", "après; plus tard; later; after", "nom", contraire="まえ")
M("でした", "でした", "était; c'était; été; was; passé de être", "verbe", base="です")
M("きのう", "きのう", "hier; yesterday", "nom", groupe="じかん", contraire="あした")
M("あさって", "あさって", "après-demain; day after tomorrow", "nom", groupe="じかん")
M("から", "から", "de; depuis; à partir de; from; since", "part", contraire="まで")
M("まで", "まで", "jusqu'à; until; to; till", "part", contraire="から")
M("氷", "こおり", "glace; glaçon; ice", "nom", img="icone:water", groupe="しぜん", defn="ゼロ度 の 水 です 。 つめたい です 。")
M("水蒸気", "すいじょうき", "vapeur; vapeur d'eau; steam; vapor; gaz", "nom", groupe="しぜん",
  defn="百度 の 水 です 。 あつい です 。")
M("なります", "なります", "devenir; devient; se transformer; become; becomes", "verbe", base="なる")
M("つめたい", "つめたい", "froid; glacé; frais; cold", "adj", contraire="あつい")
M("マイナス", "マイナス", "moins; négatif; minus; -", "nombre")
M("あたたかい", "あたたかい", "doux; tiède; chaud; agréable; warm; mild", "adj")
M("地球", "ちきゅう", "Terre; la Terre; planète; earth; globe", "nom", img="icone:japon", groupe="しぜん",
  defn="わたしたち の 星 です 。 日 の まわり を まわります 。")
M("まわり", "まわり", "autour; tour; around; entourage", "nom")
M("まわります", "まわります", "tourner; tourne; tourner autour; orbiter; rotate; revolve; turn", "verbe", base="まわる")
M("のぼります", "のぼります", "se lever; monter; monte; se lève; rise; rises; climb", "verbe", base="のぼる",
  contraire="しずみます")
M("しずみます", "しずみます", "se coucher; couler; descendre; set; sink; sets", "verbe", base="しずむ", contraire="のぼります")
M("夕方", "ゆうがた", "soir; soirée; fin d'après-midi; crépuscule; evening; dusk", "nom", groupe="じかん")
M("反対", "はんたい", "contraire; opposé; inverse; opposite", "nom")
M("北", "きた", "nord; north", "nom", groupe="ばしょ", contraire="南")
M("南", "みなみ", "sud; south", "nom", groupe="ばしょ", contraire="北")
M("にじ", "にじ", "arc-en-ciel; arc en ciel; rainbow", "nom", groupe="しぜん")
M("色", "いろ", "couleur; couleurs; color; colour", "nom")
M("オレンジ", "オレンジ", "orange; orangé", "nom", groupe="いろ", img="forme:square/orange")
M("みどり", "みどり", "vert; green", "nom", groupe="いろ", img="forme:square/green")
M("あい", "あい", "indigo; bleu indigo; bleu foncé", "nom", groupe="いろ")
M("むらさき", "むらさき", "violet; pourpre; mauve; purple; violet", "nom", groupe="いろ")
M("まぜる", "まぜる", "mélanger; mixer; mêler; mix", "verbe")
M("重い", "おもい", "lourd; lourde; pesant; heavy", "adj", contraire="軽い")
M("軽い", "かるい", "léger; légère; light", "adj", contraire="重い")
M("重さ", "おもさ", "poids; masse; weight", "nom")
M("どちら", "どちら", "lequel des deux; laquelle; quel; which; which one", "ques")
M("鉄", "てつ", "fer; métal; iron", "nom")
M("綿", "わた", "coton; ouate; cotton", "nom")
M("ぐらい", "ぐらい", "environ; à peu près; vers; about; around", "part")
M("でも", "でも", "mais; pourtant; cependant; but; however", "conj")
M("なにも", "なにも", "rien; nothing; aucune chose", "pron")
M("手", "て", "main; mains; hand; hands", "nom", groupe="からだ")
M("指", "ゆび", "doigt; doigts; orteil; finger; fingers", "nom", groupe="からだ")
M("足", "あし", "pied; pieds; jambe; jambes; patte; pattes; leg; foot", "nom", groupe="からだ")
M("目", "め", "œil; oeil; yeux; eye; eyes", "nom", groupe="からだ")
M("口", "くち", "bouche; mouth", "nom", groupe="からだ")
M("犬", "いぬ", "chien; dog", "nom", img="icone:dog", groupe="どうぶつ")
M("牛", "うし", "vache; bœuf; boeuf; taureau; cow; ox", "nom", groupe="どうぶつ")
M("なきます", "なきます", "crier; chanter; pousser son cri; aboyer; miauler; meugler; cry; make a sound", "verbe",
  base="なく")
M("ワンワン", "ワンワン", "ouaf; ouaf ouaf; wouf; woof; aboiement", "expr")
M("ニャー", "ニャー", "miaou; meow; miaulement", "expr")
M("モー", "モー", "meuh; moo; meuglement", "expr")
M("ピヨピヨ", "ピヨピヨ", "piou piou; cui cui; tweet; pépiement", "expr")
M("虫", "むし", "insecte; insectes; bestiole; bug; insect", "nom", groupe="どうぶつ")
M("くも", "くも", "araignée; spider", "nom", groupe="どうぶつ")
M("へび", "へび", "serpent; snake", "nom", groupe="どうぶつ")
M("かぞえます", "かぞえます", "compter; count", "verbe", base="かぞえる")
M("いきもの", "いきもの", "être vivant; animal; créature; living thing; creature", "nom")
M("つる", "つる", "grue; grue (oiseau); crane", "nom", groupe="どうぶつ")
M("かめ", "かめ", "tortue; turtle; tortoise", "nom", groupe="どうぶつ")
M("では", "では", "ne...pas (avec ありません); n'est pas; isn't", "part")
M("ありません", "ありません", "il n'y a pas; ne pas être; ne pas avoir; not; is not; there is not", "verbe",
  base="ある", contraire="あります")
M("パン", "パン", "pain; bread", "nom", groupe="たべもの")
M("コーヒー", "コーヒー", "café; coffee", "nom", groupe="たべもの")
M("ミルク", "ミルク", "lait; milk", "nom", groupe="たべもの")
M("ケーキ", "ケーキ", "gâteau; gateau; cake", "nom", groupe="たべもの")
M("かいます", "かいます", "acheter; achète; buy", "verbe", base="かう")
M("おつり", "おつり", "monnaie; rendu; rendu de monnaie; change", "nom")
M("で", "で", "avec; par; en; au moyen de; pour; with; by; in; at", "part")
M("だけ", "だけ", "seulement; uniquement; que; only; just", "part")
M("光", "ひかり", "lumière; light", "nom", groupe="しぜん")
M("まん中", "まんなか", "milieu; centre; center; middle", "nom", groupe="ばしょ")
M("富士山", "ふじさん", "Fuji; mont Fuji; Fujisan; Fuji-san", "propre")
M("高い", "たかい", "haut; grand; élevé; cher; high; tall; expensive", "adj")
M("けします", "けします", "éteindre; effacer; éteint; extinguish; put out; erase", "verbe", base="けす")
M("大きく", "おおきく", "grand; grandir; en grand; big; bigger", "adj", base="大きい")
M("林", "はやし", "bois; bosquet; petit bois; grove; woods", "nom", groupe="しぜん")
M("森", "もり", "forêt; forest", "nom", groupe="しぜん")
M("休", "きゅう", "repos; se reposer; rest", "kanji")
M("明", "めい", "clair; lumineux; brillant; lumière; bright", "kanji")
M("赤く", "あかく", "rouge; en rouge; rougir; red", "adj", base="赤い")
M("おはよう", "おはよう", "bonjour; bonjour (matin); salut; good morning", "expr", groupe="あいさつ")
M("おやすみ", "おやすみ", "bonne nuit; good night", "expr", groupe="あいさつ")
M("いいます", "いいます", "dire; dit; on dit; say; says", "verbe", base="いう")
M("ねる", "ねる", "dormir; se coucher; sleep; go to bed", "verbe", contraire="おきる")
M("満月", "まんげつ", "pleine lune; full moon", "nom", groupe="しぜん")
M("その", "その", "ce; cette; ce...-là; that", "pron")
M("とき", "とき", "moment; quand; lorsque; time; when", "nom")
M("でしょう", "でしょう", "n'est-ce pas; probablement; je me demande; sans doute; I wonder", "expr")
M("秒", "びょう", "seconde; secondes; second", "nom", groupe="じかん")
M("分", "ふん", "minute; minutes", "nom", groupe="じかん")
M("時間", "じかん", "heure; heures; durée; temps; hour; time", "nom", groupe="じかん")
M("週間", "しゅうかん", "semaine; semaines; week", "nom", groupe="じかん")
M("年", "ねん", "an; année; ans; year", "nom", groupe="じかん")
M("曜日", "ようび", "jour de la semaine; jour; day of the week", "nom", groupe="じかん")
M("十三月", "じゅうさんがつ", "13e mois; treizième mois; mois 13; n'existe pas", "nom")
M("なきごえ", "なきごえ", "cri; cris d'animaux; cri d'animal; chant; call; animal sound", "nom")
M("なく", "なく", "crier; pousser son cri; chanter; aboyer; miauler; cry", "verbe")
M("なぞ", "なぞ", "énigme; mystère; devinette; riddle; mystery", "nom")
M("かいもの", "かいもの", "courses; achats; shopping; faire les courses", "nom")
M("円", "えん", "yen; yens; ¥", "nom")
M("うた", "うた", "chanson; chant; poème; song; poem", "nom")
M("わたしたち", "わたしたち", "nous; we; us", "pron")
M("星", "ほし", "étoile; planète; astre; star; planet", "nom", groupe="しぜん")
M("多い", "おおい", "nombreux; beaucoup; plus; de plus; many; more; numerous", "adj")
M("なら", "なら", "si; dans le cas où; if", "part")
M("そうです", "そうです", "c'est ça; exactement; oui c'est ça; c'est exact; that's right", "expr")
for s_, r_, sens_ in [("からだ", "からだ", "corps; body")]:
    if s_ not in MOTS:
        M(s_, r_, sens_, "nom")

# ---------------------------------------------------------------- nombres (0 à 9999), heures, mois, compteurs
CHIFFRES = "〇一二三四五六七八九"
LECT_U = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"]
LECT_CENT = {1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく"}
LECT_MILLE = {1: "せん", 3: "さんぜん", 8: "はっせん"}
FR_U = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze",
        "treize", "quatorze", "quinze", "seize"]
FR_D = {2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante", 8: "quatre-vingt"}


def ecrire_nombre(n):
    """Écriture en kanji : 365 → 三百六十五 ; 0 → ゼロ."""
    if n == 0:
        return "ゼロ"
    s = ""
    for valeur, signe in ((1000, "千"), (100, "百"), (10, "十")):
        q, n = divmod(n, valeur)
        if q:
            s += ("" if q == 1 else CHIFFRES[q]) + signe
    return s + (CHIFFRES[n] if n else "")


def lire_nombre(n):
    if n == 0:
        return "ぜろ"
    r = ""
    m, n = divmod(n, 1000)
    if m:
        r += LECT_MILLE.get(m, LECT_U[m] + "せん")
    c, n = divmod(n, 100)
    if c:
        r += LECT_CENT.get(c, LECT_U[c] + "ひゃく")
    d, u = divmod(n, 10)
    if d:
        r += ("" if d == 1 else LECT_U[d]) + "じゅう"
    if u:
        r += LECT_U[u]
    return r


def francais(n):
    if n <= 16:
        return FR_U[n]
    if n >= 1000:
        m, r = divmod(n, 1000)
        return ("mille" if m == 1 else francais(m) + " mille") + (" " + francais(r) if r else "")
    if n >= 100:
        c, r = divmod(n, 100)
        return ("cent" if c == 1 else francais(c) + " cent" + ("s" if not r else "")) + (" " + francais(r) if r else "")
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
    """Crée le mot d'un nombre s'il n'existe pas ; renvoie sa forme écrite."""
    s = ecrire_nombre(n)
    if s not in MOTS:
        fr = francais(n)
        M(s, lire_nombre(n), f"{n}; {fr}; {fr.replace('-', ' ')}", "nombre", groupe="かず")
    return s


for n in list(range(0, 11)) + [100, 1000]:
    mot_nombre(n)

# --- compteurs : lecture avec les changements de son (一分 いっぷん, 三本 さんぼん…)
COMPTEURS = {
    # signe: (lecture, remplacements en fin de mot, sens français singulier, pluriel, nature)
    "分": ("ふん", [("いちふん", "いっぷん"), ("さんふん", "さんぷん"), ("よんふん", "よんぷん"), ("ろくふん", "ろっぷん"),
                  ("はちふん", "はっぷん"), ("じゅうふん", "じゅっぷん"), ("ひゃくふん", "ひゃっぷん"), ("なんふん", "なんぷん")],
           "minute", "minutes"),
    "秒": ("びょう", [], "seconde", "secondes"),
    "時間": ("じかん", [("よんじかん", "よじかん"), ("きゅうじかん", "くじかん")], "heure", "heures"),
    "週間": ("しゅうかん", [("いちしゅうかん", "いっしゅうかん"), ("はちしゅうかん", "はっしゅうかん"),
                        ("じゅうしゅうかん", "じゅっしゅうかん")], "semaine", "semaines"),
    "か月": ("かげつ", [("いちかげつ", "いっかげつ"), ("ろくかげつ", "ろっかげつ"), ("はちかげつ", "はっかげつ"),
                    ("じゅうかげつ", "じゅっかげつ")], "mois", "mois"),
    "年": ("ねん", [("よんねん", "よねん")], "an", "ans"),
    "回": ("かい", [("いちかい", "いっかい"), ("ろくかい", "ろっかい"), ("はちかい", "はっかい"), ("じゅうかい", "じゅっかい")],
           "fois", "fois"),
    "度": ("ど", [], "degré", "degrés"),
    "本": ("ほん", [("いちほん", "いっぽん"), ("さんほん", "さんぼん"), ("ろくほん", "ろっぽん"), ("はちほん", "はっぽん"),
                  ("じゅうほん", "じゅっぽん"), ("ひゃくほん", "ひゃっぽん"), ("なんほん", "なんぼん")], "objet long", "objets longs"),
    "匹": ("ひき", [("いちひき", "いっぴき"), ("さんひき", "さんびき"), ("ろくひき", "ろっぴき"), ("はちひき", "はっぴき"),
                  ("じゅうひき", "じゅっぴき"), ("なんひき", "なんびき")], "animal", "animaux"),
    "羽": ("わ", [("さんわ", "さんば"), ("なんわ", "なんば")], "oiseau", "oiseaux"),
    "円": ("えん", [("よんえん", "よえん")], "yen", "yens"),
    "さい": ("さい", [("いちさい", "いっさい"), ("はちさい", "はっさい"), ("じゅうさい", "じゅっさい")], "an", "ans"),
    "人": ("にん", [("いちにん", "ひとり"), ("ににん", "ふたり"), ("よんにん", "よにん")], "personne", "personnes"),
    "キロ": ("キロ", [], "kilo", "kilos"),
    "グラム": ("グラム", [], "gramme", "grammes"),
    "メートル": ("メートル", [], "mètre", "mètres"),
}
JOURS = {1: "いちにち", 2: "ふつか", 3: "みっか", 4: "よっか", 5: "いつか", 6: "むいか", 7: "なのか", 8: "ようか",
         9: "ここのか", 10: "とおか", 14: "じゅうよっか", 20: "はつか", 24: "にじゅうよっか"}
UNITES_SENS = {"本": ["doigts", "pattes", "jambes", "doigt", "patte", "jambe", "pieds"], "キロ": ["kg", "kilogrammes"],
               "グラム": ["g"], "メートル": ["m"], "分": ["min"], "秒": ["s", "sec"], "時間": ["h"], "度": ["°", "degrés celsius"],
               "さい": ["ans", "an", "years old", "ans d'âge"], "円": ["yens", "¥"], "匹": ["bêtes", "bête"],
               "羽": ["oiseaux", "oiseau"]}


def compteur(n, signe):
    """Mot « nombre + compteur » (n=None : « 何 + compteur », la question). Renvoie son identifiant."""
    if signe == "日":
        s = ("何" if n is None else ecrire_nombre(n)) + "日"
        lec = "なんにち" if n is None else JOURS.get(n, lire_nombre(n) + "にち")
        fr1, frn = "jour", "jours"
    else:
        lecture, remplacements, fr1, frn = COMPTEURS[signe]
        s = ("何" if n is None else ecrire_nombre(n)) + signe
        lec = ("なん" if n is None else lire_nombre(n)) + lecture
        if signe == "さい" and n == 20:
            lec = "はたち"
        for a, b in remplacements:
            if lec.endswith(a) and not (signe == "人" and n not in (1, 2, 4, None)):
                lec = lec[: -len(a)] + b
                break
    if s in MOTS:
        return s
    if n is None:
        M(s, lec, f"combien de {frn}; combien; how many; quel nombre de {frn}", "ques")
    else:
        fr = francais(n)
        unites = [frn if n > 1 else fr1] + UNITES_SENS.get(signe, [])
        sens = [f"{n}", fr] + [f"{n} {u}" for u in unites] + [f"{fr} {u}" for u in unites]
        M(s, lec, "; ".join(sens), "nombre", groupe="かず")
    return s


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

NATIFS = {1: "ひとつ", 2: "ふたつ", 3: "みっつ", 4: "よっつ", 5: "いつつ", 6: "むっつ", 7: "ななつ",
          8: "やっつ", 9: "ここのつ"}
for n, r in NATIFS.items():
    M(f"{CHIFFRES[n]}つ", r, f"{n}; {francais(n)}; {francais(n)} objets; {francais(n)} choses; "
      f"{francais(n)} (objets); {n} objets; {n} choses; {n} fois", "nombre", groupe="かず")
