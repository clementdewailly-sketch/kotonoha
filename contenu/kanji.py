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
休 repos; se reposer; rest
光 lumière; light
円 yen; cercle; rond; circle
分 minute; partager; diviser; part; minute
北 nord; north
匹 animal (compteur); petit animal; counter for animals
千 mille; 1000; thousand
南 sud; south
反 contraire; opposé; anti; opposite
口 bouche; mouth; entrée
同 même; pareil; same
回 fois; tour; tourner; times; turn
地 terre; sol; ground; earth
士 guerrier; homme; samurai; gentleman
夕 soir; evening
多 beaucoup; nombreux; many
富 richesse; riche; wealth; rich
対 opposé; contre; face à; opposite; versus
年 an; année; year
度 degré; fois; degree
手 main; hand
指 doigt; finger; montrer; point
方 direction; côté; manière; direction; way
明 clair; lumineux; bright
星 étoile; star
林 bois; bosquet; grove
森 forêt; forest
氷 glace; ice
満 plein; full
牛 vache; bœuf; boeuf; cow
犬 chien; dog
球 boule; sphère; ball; globe
目 œil; oeil; eye
秒 seconde; second
綿 coton; cotton
羽 plume; aile; oiseau (compteur); feather; wing
蒸 vapeur; vapeur d'eau; steam
虫 insecte; insect; bug
足 pied; jambe; patte; foot; leg
軽 léger; light
週 semaine; week
重 lourd; heavy
鉄 fer; iron
間 intervalle; entre; durée; interval; between
高 haut; cher; high; tall
漢 chinois; han; chinese
字 caractère; lettre; character; letter
正 juste; correct; exact; right
今 maintenant; présent; now
全 tout; entier; whole; all
出 sortir; out; exit
効 effet; efficace; effect
動 bouger; mouvement; move
和 japonais; harmonie; paix; japanese; harmony
声 voix; voice
変 changer; étrange; change
学 apprendre; étude; study; learn
式 style; cérémonie; forme; style
抹 frotter; poudre; rub
教 enseigner; teach
文 phrase; écrit; texte; sentence; writing
新 nouveau; new
景 paysage; vue; scenery
曲 morceau; air; mélodie; courbe; tune; song
更 renouveler; encore; renew
書 écrire; write
果 fruit; résultat; result
桜 cerisier; sakura; cherry
楽 musique; plaisir; agréable; music; fun
様 manière; façon; style; manner
消 effacer; éteindre; erase
版 édition; version; edition
画 image; dessin; picture
確 sûr; certain; vérifier; sure
科 matière; section; branche; subject
種 sorte; espèce; type; graine; kind
筆 pinceau; brush
筏 radeau; raft
紅 rouge; cramoisi; crimson
紙 papier; paper
縦 vertical; vertical
背 dos; derrière; back
自 soi; soi-même; self
藍 indigo; indigo
蛍 luciole; firefly
認 reconnaître; admettre; recognize
説 expliquer; explication; explain
読 lire; read
込 entrer; dedans; into
録 enregistrer; noter; record
面 face; visage; surface; face
類 sorte; genre; type; kind
駅 gare; station
""".strip().splitlines():
    KANJI[ligne[0]] = [s.strip() for s in ligne[2:].split(";") if s.strip()]
