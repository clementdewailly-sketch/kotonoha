"""Sens des kanji (pour vérifier les notes du joueur sur chaque caractère)."""
KANJI = {}
for ligne in """
一 un; 1; one
二 deux; 2; two
三 trois; 3; three
四 quatre; 4; four
五 cinq; 5; five
六 six; 6
七 sept; 7; seven
八 huit; 8; eight
九 neuf; 9; nine
十 dix; 10; ten
百 cent; 100; hundred
何 quoi; que; quel; what
時 heure; temps; moment; hour; time
半 moitié; demi; half
朝 matin; morning
昼 midi; jour; journée; noon; daytime
夜 nuit; soir; night
日 soleil; jour; sun; day; japon
月 lune; mois; moon; month
火 feu; fire
水 eau; water
木 arbre; bois; tree; wood
金 or; métal; argent; gold; money
土 terre; sol; earth; soil
曜 jour de la semaine; semaine; weekday; astre; lumière
山 montagne; mountain
川 rivière; fleuve; river
人 personne; humain; person; people
花 fleur; flower
丸 rond; cercle; round; circle
角 coin; angle; corne; corner; angle
赤 rouge; red
青 bleu; blue; vert
白 blanc; white
黒 noir; black
黄 jaune; yellow
色 couleur; color
大 grand; big; large
小 petit; small
好 aimer; like; love
上 haut; dessus; sur; up; above
下 bas; dessous; sous; down; below
中 milieu; dedans; intérieur; middle; inside
右 droite; right
左 gauche; left
本 livre; origine; book; origin; base
春 printemps; spring
夏 été; summer
秋 automne; autumn; fall
冬 hiver; winter
季 saison; season
節 saison; période; nœud; season; period
葉 feuille; leaf
雪 neige; snow
雨 pluie; rain
天 ciel; paradis; sky; heaven
気 esprit; air; énergie; vapeur; spirit; air; energy
番 numéro; tour; garde; number; turn
言 dire; parole; mot; say; word
語 langue; mot; langage; language; word
俳 haïku; acteur; haiku; actor
句 phrase; vers; poème; phrase; verse
古 vieux; ancien; old
池 étang; mare; pond
蛙 grenouille; frog
飛 voler; sauter; fly; jump
音 son; bruit; sound
芭 bananier; basho; banana
蕉 bananier; basho; banana
菜 légume; colza; vegetable; greens
東 est; east
西 ouest; west
蕪 navet; buson; turnip
村 village
茶 thé; tea
見 voir; regarder; see; look
行 aller; go
空 ciel; vide; sky; empty
漢 chinois; han; chinese
字 caractère; lettre; character; letter
""".strip().splitlines():
    KANJI[ligne[0]] = [s.strip() for s in ligne[2:].split(";") if s.strip()]
