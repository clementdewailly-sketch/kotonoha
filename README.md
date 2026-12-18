# 言の葉 — Kotonoha

Apprendre le japonais comme dans *Message From Aliens* : quelqu'un t'écrit dans une langue que tu ne connais pas,
et tu la déchiffres. **Aucune traduction**, jamais. Les images, les nombres, les contrastes, les répétitions
et les sons sont tes seuls indices ; tes notes sont le seul français du jeu.

Hana t'envoie des lettres. D'abord des nombres et des points, puis des objets, des couleurs, des lieux,
l'heure, les jours, les saisons… jusqu'aux haïkus de Bashō, Buson et Issa. Chaque question qu'elle pose est une
énigme ; y répondre, c'est lui écrire. Et qui est Hana ? Les indices sont dans les lettres.

## Ce qu'il y a dedans

| | |
|---|---|
| Contenu | 9 chapitres (dont un secret), 49 lettres, 137 énigmes, ~290 mots, 80 kanji, 779 sons (regroupés en 16 paquets) |
| Énigmes | choisir, toucher une forme, remettre des mots dans l'ordre, poser un objet, se déplacer sur une grille, régler une horloge, associer mots et images, écrire son nom en katakana, écouter, mini-jeux |
| Carnet (ノート) | une note par mot, kanji et kana ; « たしかめる » dit si la note est juste sans donner la réponse (les sens acceptés ne sont stockés que sous forme d'empreintes) ; recherche dans ses notes ; export CSV pour Anki |
| 五十音 | le tableau des kana se remplit au fil des mots rencontrés ; chaque signe se fait entendre |
| ふくしゅう | révision espacée (boîtes de Leitner) des mots annotés |
| あそび | 6 mini-jeux générés à l'infini (calcul, mots, formes, places, heure, kana), avec record |
| 辞書 | dictionnaire japonais-japonais offert par Hana au chapitre 3, comme l'« alien-alien dictionary » |
| Interface | entièrement en japonais (sous-titres français désactivables) ; clic droit ou appui long sur n'importe quel mot de l'interface pour l'annoter aussi |
| Direction artistique | 古 **ancien** : washi, encre sumi, sceaux en bengara, lettres en écriture verticale, chemin d'encre ; 今 **moderne** : signalétique du métro de Tokyo, plan de lignes colorées, tableau des départs à LED, messages en bulles. Trois palettes chacun (和紙・藍・桜 / 駅・夜・抹茶), six polices japonaises, décor animé selon la saison réelle (pétales, érable, neige, lucioles, pluie), musique d'ambiance générée (koto en gamme miyako-bushi / piano doux) |
| Progrès | 26 accomplissements (実績), statistiques, série de jours |

## Jouer

- **PC (Windows)** : installateur `Kotonoha-Setup-x.y.z.exe` publié sur `kotonoha-releases` (voir `MISE_EN_PLACE.md`).
  Mises à jour depuis le jeu, sauvegarde dans `%APPDATA%\Kotonoha` (copies de secours des 10 derniers jours).
- **Navigateur** : le dossier `web/` est un site statique, jouable tel quel (`python -m http.server --directory web`).
- **En développement** : `pip install -r requirements.txt` puis `python main.py`.

## Organisation

```
contenu/            le contenu pédagogique, en Python (c'est ici qu'on ajoute des lettres)
  mots.py           vocabulaire : lecture, sens acceptés (jamais affichés), image, définition japonaise…
  chapitres.py      chapitres, lettres et énigmes
  kanji.py, kana.py sens des kanji, romanisations acceptées des kana
outils/construire.py  produit web/data/contenu.json, l'audio (OpenJTalk) et les polices allégées
web/                le jeu (HTML/CSS/JS sans dépendance)
  audio/            la voix, en 16 paquets JSON chargés à la demande
  js/               main (navigation), lettre, enigmes, fiche, carnet, revision, jeux, images (toutes les
                    illustrations en SVG), audio (voix, bruitages, musique), decor (thèmes, particules)…
kotonoha/           l'appli PC : pont Python ↔ jeu, sauvegarde, serveur local, mises à jour
main.py             point d'entrée PC (--auto-test pour la construction automatique)
installateur/       Inno Setup (vérifie aussi la présence de WebView2)
tests/              parcours complet automatisé (Playwright) et test de l'appli PC
```

## Ajouter du contenu

1. Écrire les mots nouveaux dans `contenu/mots.py` :
   `M("海", "うみ", "mer; océan; sea", "nom", img="icone:...", defn="水 が たくさん あります 。")`
2. Écrire la lettre dans `contenu/chapitres.py` : des phrases dont les mots sont séparés par des espaces,
   des images (`"icone:fish"`, `"horloge:3:30"`, `"pos:cat:box:on"`… voir `web/js/images.js`) et les énigmes
   (`choix`, `toucher`, `ordre`, `placer`, `grille`, `horloge`, `apparier`, `libre`, `jeu`).
3. `python outils/construire.py` : vérifie que chaque mot existe, contrôle la lecture de chaque phrase,
   génère l'audio manquant et refait les polices
   (`pip install pyopenjtalk-plus fonttools brotli`, ffmpeg ; les polices viennent d'un clone de google/fonts).
4. `python -m http.server 8765 --directory web` puis `python tests/test_parcours.py` : joue toutes les lettres.

Règle d'or : un mot nouveau doit pouvoir se deviner (image, nombre, contraste avec un mot connu, répétition).
La construction affiche la liste des mots qui apparaissent pour la première fois dans une question.

## Crédits

- Voix : HTS Voice « Mei » (MMDAgent Project, Nagoya Institute of Technology, CC BY 3.0) avec Open JTalk / pyopenjtalk.
- Polices (SIL Open Font License) : Shippori Mincho, Yuji Syuku, Klee One, Zen Maru Gothic, Zen Kaku Gothic New, DotGothic16.
- Haïkus de Matsuo Bashō, Yosa Buson, Kobayashi Issa ; poème iroha (domaine public).
- Illustrations, musique et bruitages générés par le jeu.
