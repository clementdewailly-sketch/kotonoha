# 言の葉 — Kotonoha

Apprendre le japonais comme dans *Message From Aliens* : quelqu'un t'écrit dans une langue que tu ne connais pas,
et tu la déchiffres. **Aucune traduction**, jamais. Les images, les nombres, les contrastes, les répétitions
et les sons sont tes seuls indices ; tes notes sont le seul français du jeu.

Hana t'envoie des lettres. On ne devine pas les mots sur des images : on les **déduit**. D'abord des traits et
des égalités (一 たす 一 は 二), puis la physique, le calendrier, les êtres vivants, l'argent, les directions,
la structure des kanji… jusqu'aux haïkus de Bashō, Buson et Issa. Chaque question qu'elle pose est une
énigme ; y répondre, c'est lui écrire. Et qui est Hana ? Les indices sont dans les lettres.

## Ce qu'il y a dedans

| | |
|---|---|
| Contenu | 19 chapitres en deux parties (dont un secret), 284 lettres dont 71 pages de problèmes (問), 736 énigmes, ~480 mots (les nombres et compteurs se combinent : 二 + か月), 250 kanji, ~1 600 sons (regroupés en 16 paquets). La 2e partie va jusqu'au niveau prépa : géométrie, équations, fonctions, mécanique, ondes, dérivées et intégrales, algèbre linéaire, électricité, nombres complexes |
| Énigmes | vrai ou faux (○ / ×), cases à remplir et opérateurs à placer, composer un nombre en kanji, choisir, remettre des mots dans l'ordre, se déplacer sur un pavé, régler une horloge, écrire son nom en katakana, répondre librement à Hana, mini-jeux ; indices en japonais |
| Carnet (ノート) | une note par mot, kanji et kana ; « たしかめる » dit si la note est juste sans donner la réponse (les sens acceptés ne sont stockés que sous forme d'empreintes) ; recherche dans ses notes ; export CSV pour Anki |
| 五十音 | le tableau des kana se remplit au fil des mots rencontrés ; chaque signe se fait entendre |
| ふくしゅう | révision espacée (boîtes de Leitner) des mots annotés |
| あそび | 6 mini-jeux générés à l'infini (calcul, unités de temps, jours, directions, heure, kana), avec record |
| 辞書 | dictionnaire japonais-japonais offert par Hana au chapitre 3, comme l'« alien-alien dictionary » |
| Interface | entièrement en japonais ; sous chaque libellé, ta propre note sur le mot (même fausse), sinon le français ; clic droit ou appui long sur n'importe quel mot de l'interface pour l'annoter aussi |
| Direction artistique | 古 **ancien** : washi, encre sumi, sceaux, lettres verticales ; 桜 **sakura** : cerisiers en fleurs, pétales, écriture manuscrite, un arbre qui fleurit avec la progression ; 今 **moderne** : métro de Tokyo, tableau des départs à LED, messages en bulles ; 書 **calligraphie** (kanji tracés dans l'ordre des traits) ; 祭 **fête d'été** (lanternes, feux d'artifice) ; 喫 **café rétro** (néon, tourne-disque, tickets). Palettes de jour et de nuit (et « selon l'heure » pour les trois derniers), neuf polices japonaises, décor animé selon la saison ; une estampe d'Edo par chapitre (Hiroshige, Hokusai, Utamaro… domaine public, Met Open Access) |
| Musique | six morceaux générés par le jeu (koto en miyako-bushi, « さくらさくら » au koto, piano lo-fi, shakuhachi zen, fanfare de fête, jazz de café), choisis selon le style ou à la main |
| Parties | trois emplacements (セーブ) : nouvelle partie, changer de partie, recommencer, effacer |
| Progrès | 26 accomplissements (実績), statistiques, série de jours |

## Jouer

- **PC (Windows)** : installateur `Kotonoha-Setup-x.y.z.exe` publié sur `kotonoha-releases` (voir `MISE_EN_PLACE.md`).
  Mises à jour depuis le jeu, sauvegarde dans `%APPDATA%\Kotonoha` (copies de secours des 10 derniers jours).
- **Mac (puce Apple, macOS 12+)** : `Kotonoha-x.y.z-mac.dmg` sur `kotonoha-releases` (app non signée : clic droit →
  Ouvrir au premier lancement). Mises à jour depuis le jeu (`Kotonoha-x.y.z-mac.zip`), sauvegarde dans
  `~/Library/Application Support/Kotonoha`.
- **Navigateur** : le dossier `web/` est un site statique, jouable tel quel (`python -m http.server --directory web`).
- **En développement** : `pip install -r requirements.txt` puis `python main.py`.

## Organisation

```
contenu/            le contenu pédagogique, en Python (c'est ici qu'on ajoute des lettres)
  mots.py           vocabulaire : lecture, sens acceptés (jamais affichés), image, définition japonaise…
  chapitres/        un fichier par chapitre (c01_kazu.py … c19_fukusosuu.py, c10_iroha.py secret) ;
                    outils.py : lettre(), probleme(), chapitre() et les énigmes ; ancien_v1.py : les lettres
                    de la version 1 (référence, non utilisées)
  kanji.py, kana.py sens des kanji, romanisations acceptées des kana
outils/construire.py  produit web/data/contenu.json, l'audio (OpenJTalk) et les polices allégées
outils/progression.py vérifie les règles de progression ; écrit outils/progression.txt (mots nouveaux par lettre)
outils/traits.py      ordre des traits des kanji du jeu depuis un clone de KanjiVG → web/data/traits.json
web/                le jeu (HTML/CSS/JS sans dépendance)
  audio/            la voix, en 16 paquets JSON chargés à la demande
  js/               main (navigation), lettre, enigmes, fiche, carnet, revision, jeux, images (toutes les
                    illustrations en SVG), audio (voix, bruitages, musique), decor (thèmes, particules)…
kotonoha/           l'appli PC : pont Python ↔ jeu, sauvegarde, serveur local, mises à jour
main.py             point d'entrée PC (--auto-test pour la construction automatique)
installateur/       Inno Setup pour Windows (vérifie aussi la présence de WebView2) ; l'app Mac est faite par la CI
tests/              parcours complet automatisé (Playwright) et test de l'appli PC
```

## Ajouter du contenu

1. Écrire les mots nouveaux dans `contenu/mots.py` :
   `M("海", "うみ", "mer; océan; sea", "nom", img="icone:...", defn="水 が たくさん あります 。")`
2. Écrire la lettre dans le fichier de son chapitre (`contenu/chapitres/cNN_….py`) avec les outils de
   `contenu/chapitres/outils.py` :
   ```python
   lettre("k5_03", "高い",
          ["コーヒー は 三百円 です 。 パン は 二百円 です 。", "コーヒー は パン より 高い です 。", ...],
          [choix("何 が 高い です か 。", ["りんご", "コーヒー"], 1),
           vrai_faux(None, [("千円 は 百円 より 高い です 。", True), ("りんご は パン より 高い です 。", False)])]),
   probleme("k5_04", "問 一", [nombre(...), case("コーヒー 二つ は ＿ です 。", ["三百円", "六百円"], ["六百円"])]),
   ```
   Les mots sont séparés par des espaces ; une ligne peut être `("image", "phrase")` (`"horloge:3:30"`,
   `"poly:5"`, `"graphe:2x1"`… voir `web/js/images.js`). Énigmes : `choix`, `vrai_faux`, `case` (tuiles à
   poser sur les ＿ ; sans réponse donnée, la construction calcule toutes les réponses justes d'un calcul),
   `operateurs`, `nombre`, `ordre`, `grille`, `horloge`, `nom`, `libre`, `jeu`. Un identifiant de lettre
   ne change jamais (il est dans les sauvegardes). Un nouveau chapitre s'ajoute dans `contenu/chapitres/__init__.py`.
3. `python outils/construire.py` (ou `--rapide --sans-polices` pendant l'écriture) : vérifie chaque mot, la
   lecture de chaque phrase, **les règles de progression**, génère l'audio manquant et refait les polices
   (`pip install pyopenjtalk-plus fonttools brotli`, ffmpeg ; les polices viennent d'un clone de google/fonts).
4. `python -m http.server 8765 --directory web` puis `python tests/test_parcours.py` : joue toutes les lettres.

### Règles de progression (vérifiées à chaque construction)

| | Règle | Réglage (`outils/progression.py`) |
|---|---|---|
| R1 | au plus 4 mots nouveaux par lettre | `MAX_NOUVEAUX` |
| R2 | chaque mot nouveau apparaît au moins 3 fois dans sa lettre (phrases, titre, énigmes, suite) | `MIN_OCCURRENCES` |
| R3 | jamais deux mots inconnus dans la même phrase | |
| R4 | titres, questions, réponses proposées et suites n'emploient que des mots déjà vus | |
| R5 | les phrases s'allongent de 3 mots au plus d'une lettre à l'autre (14 mots max, 16 en 2e partie) | `PAS_LONGUEUR`, `LONGUEUR_MAX` |
| R6 | une page de problèmes (`probleme(...)`) au moins toutes les 4 lettres | `MAX_SANS_PROBLEME` |

Une entorse bloque la construction. `outils/progression.txt` liste, lettre par lettre, les mots nouveaux et la
longueur des phrases. Pour une exception voulue : `exception="raison"` sur la lettre.

Les mini-jeux, les succès et les déblocages ne connaissent pas les identifiants des lettres : ils passent par
des **repères** (`repere="multiplication"` sur la lettre, `repere("multiplication")` en JS). Repères actuels :
soustraction, multiplication, division, unites, jours, heure, deplacement, tsurukame, hana_arbre, pythagore, euler.

Règle d'or : un mot nouveau se déduit de ce qu'on sait déjà (nombre, définition faite de mots connus, contraste,
répétition) ; les figures illustrent après coup (`apres=[("poly:5", "五角形 です 。")]`), elles ne font pas deviner.

Nombres et compteurs : on les écrit d'un bloc dans les phrases (`三百六十五日`, `何か月`, `五角形`, `三分の一`) ;
la construction les sépare en mots (`contenu/mots.py`, `PIECES`) et garde la lecture d'ensemble pour les
furigana et la voix. Les lectures irrégulières restent d'un seul tenant (`GLUES`). `tests/test_groupes.py`
vérifie qu'aucun nombre collé ne revient dans le carnet.

## Crédits

- Voix : HTS Voice « Mei » (MMDAgent Project, Nagoya Institute of Technology, CC BY 3.0) avec Open JTalk / pyopenjtalk.
- Polices (SIL Open Font License) : Shippori Mincho, Yuji Syuku, Klee One, Zen Maru Gothic, Zen Kaku Gothic New, DotGothic16.
- Haïkus de Matsuo Bashō, Yosa Buson, Kobayashi Issa ; poème iroha (domaine public).
- Estampes : The Metropolitan Museum of Art, Open Access (CC0) — liste dans `web/js/illustrations.js`.
- Schémas, musique et bruitages générés par le jeu.
