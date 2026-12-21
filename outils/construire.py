"""Construit les ressources du jeu à partir du contenu Python.

    python outils/construire.py              tout (contenu.json, audio, polices)
    python outils/construire.py --rapide     contenu.json seulement (sans audio ni polices)
    python outils/construire.py --verifier   vérifie le contenu sans rien écrire

Étapes :
1. vérifie chaque phrase (tous les mots existent, variables connues…) et produit web/data/contenu.json ;
2. synthétise l'audio japonais (OpenJTalk, voix « Mei ») de chaque mot et phrase, en vérifiant la lecture ;
3. crée des polices allégées (woff2) ne contenant que les caractères utilisés.

Dépendances (uniquement pour construire) : pip install pyopenjtalk-plus fonttools brotli ; ffmpeg.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE))

from contenu import chapitres as C  # noqa: E402
from contenu import mots as M  # noqa: E402
from contenu.kana import KANA, TABLES  # noqa: E402
from contenu.kanji import KANJI  # noqa: E402
import progression  # noqa: E402  (outils/progression.py)

WEB = RACINE / "web"
PONCTUATION = set("。、？！「」（）＿：・…")
VARIABLES = {"name", "couleur", "saison", "lever", "humeur", "comprend"}
PARTICULES = {"は", "が", "を", "に", "の", "へ", "と", "も", "か", "ね", "や", "な:禁止", "より"}

# ------------------------------------------------------------------ normalisation des notes (identique à verif.js)
ARTICLES = {"le", "la", "les", "l'", "un", "une", "des", "du", "d'", "the", "a", "an", "to"}


def normaliser(t: str) -> str:
    t = t.lower().replace("’", "'").replace("œ", "oe").replace("æ", "ae")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")
    t = t.replace("'", "' ")
    t = re.sub(r"[^a-z0-9+\-=?!×:' ]", " ", t)
    mots = t.split()
    while len(mots) > 1 and mots[0] in ARTICLES:
        mots.pop(0)
    mots = [m[:-1] if len(m) > 3 and m[-1] in "sx" else m for m in mots]
    return " ".join(mots)


def fnv(t: str) -> str:
    h = 0x811C9DC5
    for b in t.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def empreintes(sens):
    return sorted({fnv(normaliser(s)) for s in sens if normaliser(s)})


def formes(sens, nature):
    """Les formes qu'un joueur écrit naturellement : féminin des adjectifs (chaud → chaude),
    verbes en -er conjugués (augmenter → augmente, augmentent, augmentez ; se lever → se lève)."""
    res = list(sens)
    for g in sens:
        n = normaliser(g)
        mots = n.split()
        if nature == "adj" and len(mots) == 1 and len(n) > 2 and not n.endswith("e"):
            for fin, fem in (("eux", "euse"), ("er", "ere"), ("if", "ive"), ("el", "elle"), ("on", "onne"), ("en", "enne")):
                if n.endswith(fin):
                    res.append(n[: -len(fin)] + fem)
                    break
            else:
                res.append(n + "e")
        if nature == "verbe" and 1 <= len(mots) <= 2 and n.endswith("er") and len(mots[-1]) > 4 and \
                (len(mots) == 1 or mots[0] in ("se", "s'")):
            base = n[:-2]
            res += [base + "e", base + "ent", base + "ez", base + "ons"]
    return res


# ------------------------------------------------------------------ mots et phrases
INDEX = {}  # surface -> [id]
for cle, mot in M.MOTS.items():
    if not (mot.get("compteur") and ":" in cle):  # 本:ほん, 日:にち… : pièces de groupes seulement
        INDEX.setdefault(mot["s"], []).append(cle)
NOMBRE_RE = re.compile(r"^[一二三四五六七八九十百千]+$")
SIGNES_COMPTEURS = sorted(list(M.COMPTEURS) + ["日"], key=len, reverse=True)
KANJI_NOMBRES = {c: i for i, c in enumerate("〇一二三四五六七八九")}


def valeur_nombre(s):
    n, courant = 0, 0
    for c in s:
        if c == "千":
            n += (courant or 1) * 1000
            courant = 0
        elif c == "百":
            n += (courant or 1) * 100
            courant = 0
        elif c == "十":
            n += (courant or 1) * 10
            courant = 0
        else:
            courant = KANJI_NOMBRES[c]
    return n + courant


ERREURS = []
AVERTIR_CONTENU = []
UTILISES = set()

# ------------------------------------------------------------------ groupes (version 1.5)
# 三百六十五日 → 三 百 六 十 五 日 : chaque pièce est un mot à part ; le groupe garde la lecture d'ensemble.
GROUPES = {}  # surface -> {"s", "r", "p": [ids], "l": [lecture de chaque pièce]}
SUFFIXES = sorted(M.PIECES, key=len, reverse=True)
CHIFFRE_PIECE = {c: i for i, c in enumerate("〇一二三四五六七八九")}


def pieces_nombre(s):
    """Pièces d'un nombre écrit (三百六十五 → 三 百 六 十 五) et lecture de chacune (さん びゃく ろく じゅう ご)."""
    if s == "ゼロ":
        return ["ゼロ"], ["ゼロ"]
    ids, lec = [], []
    n = valeur_nombre(s)
    for valeur, signe, base in ((1000, "千", "せん"), (100, "百", "ひゃく"), (10, "十", "じゅう")):
        q, n = divmod(n, valeur)
        if not q:
            continue
        if q > 1:
            ids.append(M.mot_nombre(q))
            lec.append({(1000, 3): "さん", (1000, 8): "はっ", (100, 6): "ろっ", (100, 8): "はっ"}.get(
                (valeur, q), M.LECT_U[q]))
        ids.append(M.mot_nombre(valeur))
        lec.append({(1000, 3): "ぜん", (100, 3): "びゃく", (100, 6): "ぴゃく", (100, 8): "ぴゃく"}.get((valeur, q), base))
    if n:
        ids.append(M.mot_nombre(n))
        lec.append(M.LECT_U[n])
    assert "".join(lec) == M.lire_nombre(valeur_nombre(s)), s
    return ids, lec


def lire_prefixe(prefixe):
    """Valeur d'un préfixe de compteur : None pour 何, -1 si ce n'est pas un nombre bien écrit."""
    if prefixe == "何":
        return None
    if prefixe == "ゼロ":
        return 0
    if NOMBRE_RE.match(prefixe) and M.ecrire_nombre(valeur_nombre(prefixe)) == prefixe:
        return valeur_nombre(prefixe)
    return -1


def lecture_groupe(tok, n, signe):
    if tok in M.MOTS:
        return M.MOTS[tok]["r"]
    if signe in M.COMPTEURS or signe == "日":
        return M.lecture_compteur(n, signe)
    base = "なん" if n is None else "ゼロ" if n == 0 else M.lire_nombre(n)
    if signe == "時":
        return M.LECT_HEURE.get(n, base + "じ") if n else base + "じ"
    if signe == "月":
        return M.LECT_MOIS.get(n, base + "がつ") if n else base + "がつ"
    return base + M.MOTS[M.PIECES[signe][0]]["r"]


def decomposer(tok):
    """(pièces, lecture de chaque pièce, lecture d'ensemble) si le jeton se sépare en mots, sinon None."""
    if tok in M.GLUES or tok in PONCTUATION or tok[:1] in "%{":
        return None
    m = re.fullmatch(r"(.+)分の(.+)", tok)  # fractions : 三分の一 → 三 + 分の + 一
    if m and lire_prefixe(m[1]) not in (None, -1) and lire_prefixe(m[2]) not in (None, -1):
        a, la = pieces_nombre(m[1])
        b, lb = pieces_nombre(m[2])
        return a + ["分の"] + b, la + ["ぶんの"] + lb, "".join(la) + "ぶんの" + "".join(lb)
    if tok.startswith("直角") and len(tok) > 2:  # 直角三角形 → 直角 + 三 + 角形
        d = decomposer(tok[2:])
        if d:
            return ["直角"] + d[0], ["ちょっかく"] + d[1], "ちょっかく" + d[2]
    for signe in SUFFIXES:
        if not (tok.endswith(signe) and len(tok) > len(signe)):
            continue
        prefixe = tok[: -len(signe)]
        n = lire_prefixe(prefixe)
        if n == -1:
            continue
        ids, lec = (["何"], ["なん"]) if n is None else pieces_nombre(prefixe)
        piece = M.PIECES[signe][0]
        base = M.MOTS[piece]["r"]
        tout = lecture_groupe(tok, n, signe)
        # seules la dernière pièce du nombre et le compteur changent de son (いち+ふん → いっ+ぷん)
        debut = "".join(lec[:-1])
        reste = tout[len(debut):]
        if not tout.startswith(debut) or len(reste) <= len(base):
            ERREURS.append(f"lecture de groupe impossible à répartir : {tok} ({tout})")
            return None
        return ids + [piece], lec[:-1] + [reste[: -len(base)], reste[-len(base):]], tout
    if NOMBRE_RE.match(tok) and len(tok) > 1 and lire_prefixe(tok) not in (None, -1):
        ids, lec = pieces_nombre(tok)
        if len(ids) > 1:
            return ids, lec, "".join(lec)
    return None


def ids_de(t):
    """Mots d'un jeton de phrase : un groupe « #… » en contient plusieurs, la ponctuation et les variables aucun."""
    if t[0] == "#":
        return GROUPES[t[1:]]["p"]
    return [] if t[0] in "~$%" else [t]


def resoudre(tok, ou):
    if tok in PONCTUATION:
        return "~" + tok
    if tok.startswith("%"):  # suite de kana citée telle quelle (on compte ses sons, ce n'est pas un mot)
        return tok
    if "@" in tok:  # lecture imposée à cette occurrence (蛙@かわず dans le haïku) : même mot, même fiche
        mot, lec = tok.split("@", 1)
        i = resoudre(mot, ou)
        if i not in M.MOTS:
            ERREURS.append(f"{ou} : lecture imposée sur un mot inconnu « {tok} »")
            return i
        return lecture_imposee(i, lec)
    if tok.startswith("{") and tok.endswith("}"):
        v = tok[1:-1]
        if v not in VARIABLES:
            ERREURS.append(f"{ou} : variable inconnue {tok}")
        return "$" + v
    d = decomposer(tok)
    if d:
        pieces, lectures, tout = d
        GROUPES.setdefault(tok, {"s": tok, "r": tout, "p": pieces, "l": lectures})
        UTILISES.update(pieces)
        # chaque nombre d'au moins deux blocs (三百六十五 dans 三百六十五日) a aussi sa fiche, sa lecture et sa voix
        for nombre in re.findall(r"[一二三四五六七八九十百千]{2,}", "".join(M.MOTS[p]["s"] for p in pieces)):
            if nombre not in GROUPES and lire_prefixe(nombre) not in (None, -1):
                ids, lec = pieces_nombre(nombre)
                GROUPES[nombre] = {"s": nombre, "r": "".join(lec), "p": ids, "l": lec}
        return "#" + tok
    if tok in M.MOTS:
        UTILISES.add(tok)
        return tok
    ids = INDEX.get(tok, [])
    if len(ids) == 1:
        UTILISES.add(ids[0])
        return ids[0]
    if len(ids) > 1:
        ERREURS.append(f"{ou} : « {tok} » est ambigu ({ids}), écrire l'identifiant")
        return tok
    if NOMBRE_RE.match(tok):
        n = valeur_nombre(tok)
        if M.ecrire_nombre(n) == tok:
            cle = M.mot_nombre(n)
            INDEX.setdefault(cle, [cle])
            UTILISES.add(cle)
            return cle
    # nombre + compteur (六十秒, 何分, ゼロ度…) : mot créé avec la bonne lecture
    for signe in SIGNES_COMPTEURS:
        if tok.endswith(signe) and len(tok) > len(signe):
            prefixe = tok[: -len(signe)]
            n = None if prefixe == "何" else 0 if prefixe == "ゼロ" else (
                valeur_nombre(prefixe) if NOMBRE_RE.match(prefixe) else -1)
            if n is None or (n >= 0 and M.ecrire_nombre(n) == prefixe):
                cle = M.compteur(n, signe)
                INDEX.setdefault(cle, [cle])
                UTILISES.add(cle)
                return cle
    ERREURS.append(f"{ou} : mot inconnu « {tok} »")
    return tok


def lecture_imposee(i, lec):
    cle = f"{i}@{lec}"
    GROUPES.setdefault(cle, {"s": M.MOTS[i]["s"], "r": lec, "p": [i], "l": [lec]})
    UTILISES.add(i)
    return "#" + cle


# 何 se lit なに devant ces mots (何が, 何を, 何に, 何から, 何たす…), なん ailleurs (何です, 何の, 何と, 何本)
NANI_DEVANT = {"が", "を", "に", "へ", "も", "から", "まで", "たす", "ひく", "かける", "わる", "~？", "~。", None}

PHRASES = []  # toutes les phrases (pour l'audio)


def phrase(texte, ou):
    toks = [resoudre(t, ou) for t in texte.split()]
    toks = [lecture_imposee(t, "なに") if t == "何" and (toks[j + 1] if j + 1 < len(toks) else None) in NANI_DEVANT
            else t for j, t in enumerate(toks)]
    p = {"k": toks}
    PHRASES.append(p)
    return p


def option(o, ou):
    return {"img": o["img"]} if isinstance(o, dict) else phrase(o, ou)


def enigme(e, ou):
    e = {k: v for k, v in e.items() if v is not None}
    if "q" in e:
        e["q"] = phrase(e["q"], ou)
    if "aide" in e:
        e["aide"] = phrase(e["aide"], ou)
    if e["t"] in ("choix", "libre"):
        e["opts"] = [option(o, ou) for o in e["opts"]]
        if e["t"] == "libre":
            e["vals"] = [resoudre(v, ou) if v in INDEX or v in M.MOTS else v for v in e["vals"]]
    if e["t"] == "ordre":
        reps = [[resoudre(t, ou) for t in r.split() if t not in PONCTUATION] for r in e["rep"]]
        reps = calculs_equivalents(reps)
        tuiles = []
        for r in reps:
            for t in set(r):
                manque = r.count(t) - tuiles.count(t)
                tuiles += [t] * max(0, manque)
        tuiles += [resoudre(t, ou) for t in e.pop("extra", [])]
        e["rep"], e["tuiles"] = reps, tuiles
    if e["t"] == "apparier":
        e["paires"] = [[phrase(p, ou), img] for p, img in e["paires"]]
    if e["t"] == "vrai_faux":
        e["affs"] = [phrase(p, ou) for p in e["affs"]]
        if not any(e["a"]) or all(e["a"]):
            AVERTIR_CONTENU.append(f"{ou} : vrai/faux sans mélange de ○ et de ×")
    if e["t"] == "cases":
        nb = e["q"]["k"].count("~＿")
        e["tuiles"] = [resoudre(t, ou) for t in e["tuiles"]]
        if e.get("reps"):
            reps = [[resoudre(t, ou) for t in r.split()] for r in e["reps"]]
        else:
            reps = cases_justes(e["q"]["k"], e["tuiles"], ou)
        if not nb or not reps or any(len(r) != nb for r in reps):
            ERREURS.append(f"{ou} : cases à remplir incohérentes ({nb} cases, réponses {reps})")
        if any(t not in e["tuiles"] for r in reps for t in r):
            ERREURS.append(f"{ou} : une réponse utilise une tuile absente")
        e["reps"] = reps
    return e


# ------------------------------------------------------------------ cases à remplir : réponses calculées
VALEURS_OPS = {"たす": "+", "ひく": "-", "かける": "*", "わる": "/"}


def valeur_jeton(t):
    """Valeur numérique d'un jeton de calcul (一, 十二, #三百六十五, ゼロ), sinon None."""
    s = t[1:] if t.startswith("#") else t
    if s == "ゼロ":
        return 0
    if NOMBRE_RE.match(s):
        return valeur_nombre(s)
    return None


def evaluer(toks):
    """Évalue « 二 たす 三 かける 四 » (priorité habituelle, division exacte) ; None si ce n'est pas un calcul."""
    from fractions import Fraction
    vals, ops = [], []
    for i, t in enumerate(toks):
        if i % 2 == 0:
            v = valeur_jeton(t)
            if v is None:
                return None
            vals.append(Fraction(v))
        else:
            if t not in VALEURS_OPS:
                return None
            ops.append(VALEURS_OPS[t])
    if len(vals) != len(ops) + 1:
        return None
    # d'abord × et ÷
    pile_v, pile_o = [vals[0]], []
    for o, v in zip(ops, vals[1:]):
        if o in "*/":
            if o == "/" and v == 0:
                return None
            pile_v[-1] = pile_v[-1] * v if o == "*" else pile_v[-1] / v
        else:
            pile_o.append(o)
            pile_v.append(v)
    r = pile_v[0]
    for o, v in zip(pile_o, pile_v[1:]):
        r = r + v if o == "+" else r - v
    return r


def cases_justes(qtoks, tuiles, ou):
    """Tous les remplissages des cases qui rendent l'égalité « … は … » juste."""
    import itertools
    mots = [t for t in qtoks if not (t.startswith("~") and t != "~＿")]
    while mots and mots[-1] in ("です",):
        mots.pop()
    if "は" not in mots:
        ERREURS.append(f"{ou} : cases à remplir sans égalité « は »")
        return []
    nb = mots.count("~＿")
    justes = []
    for essai in itertools.product(sorted(set(tuiles), key=tuiles.index), repeat=nb):
        it = iter(essai)
        rempli = [next(it) if t == "~＿" else t for t in mots]
        i = rempli.index("は")
        g, d = evaluer(rempli[:i]), evaluer(rempli[i + 1:])
        if g is not None and d is not None and g == d and g.denominator == 1 and g >= 0:
            justes.append(list(essai))
    return justes


COMMUTATIFS, OPERATIONS = {"たす", "かける"}, {"たす", "かける", "ひく", "わる"}


def calculs_equivalents(reps):
    """Un calcul s'écrit dans plusieurs sens : 二 たす 三 は 五 = 三 たす 二 は 五 = 五 は 二 たす 三…
    (たす et かける s'échangent ; ひく et わる non, mais l'égalité se lit dans les deux sens)."""
    vues = [list(r) for r in reps]
    for r in reps:
        if "は" not in r or not OPERATIONS & set(r):
            continue
        i = r.index("は")
        gauche, droite = r[:i], r[i + 1:]
        cotes = []
        for cote in (gauche, droite):
            formes = [cote]
            if len(cote) == 3 and cote[1] in COMMUTATIFS:
                formes.append([cote[2], cote[1], cote[0]])
            cotes.append(formes)
        for g in cotes[0]:
            for d in cotes[1]:
                for forme in (g + ["は"] + d, d + ["は"] + g):
                    if forme not in vues:
                        vues.append(forme)
    return vues


REPERES = {}  # nom → id de lettre (le jeu s'en sert pour les mini-jeux et les succès)


def construire_chapitres():
    sortie = []
    for ch in C.CHAPITRES:
        c = {"id": ch["id"], "titre": phrase(ch["titre"], ch["id"]), "secret": ch.get("secret", False),
             "messages": []}
        for m in ch["messages"]:
            ou = m["id"]
            lignes = []
            for l in m["lignes"]:
                if isinstance(l, dict):  # lignes de kana (poème iroha)
                    lignes.append(l)
                elif isinstance(l, tuple):
                    img, t = l
                    lignes.append({"img": img, **({"t": phrase(t, ou)} if t else {})})
                else:
                    lignes.append({"t": phrase(l, ou)})
            c["messages"].append({
                "id": m["id"], "titre": phrase(m["titre"], ou), "lignes": lignes,
                "enigmes": [enigme(e, ou) for e in m["enigmes"]],
                # après la lettre : phrases, ou (figure, phrase) — les figures ne viennent qu'une fois tout déduit
                "apres": [{**phrase(a[1], ou), "img": a[0]} if isinstance(a, tuple) else phrase(a, ou)
                          for a in m.get("apres", [])],
                **({"debloque": m["debloque"]} if "debloque" in m else {}),
                **({"fin": True} if m.get("fin") else {}),
                **({"probleme": True} if m.get("probleme") else {}),
            })
            if m.get("repere"):
                if m["repere"] in REPERES:
                    ERREURS.append(f"repère en double : {m['repere']}")
                REPERES[m["repere"]] = m["id"]
        sortie.append(c)
    return sortie


# ------------------------------------------------------------------ furigana
KANA_RE = re.compile(r"[\u3040-\u30ff]+")


def hira(t):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in t)


def kata(t):
    return "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in t)


def ruby(surface, lecture):
    if not re.search(r"[\u4e00-\u9fff々]", surface):
        return None
    morceaux = re.findall(r"[\u4e00-\u9fff々]+|[^\u4e00-\u9fff々]+", surface)
    motif = "".join("(.+?)" if re.match(r"[\u4e00-\u9fff々]", p) else re.escape(hira(p)) for p in morceaux)
    m = re.fullmatch(motif, hira(lecture))
    if not m:
        return [[surface, lecture]]
    res, g = [], iter(m.groups())
    for p in morceaux:
        res.append([p, next(g)] if re.match(r"[\u4e00-\u9fff々]", p) else [p, None])
    return res


# ------------------------------------------------------------------ audio (OpenJTalk)
CACHE = RACINE / "outils" / ".cache_audio"
AUDIO = WEB / "audio"
VITESSE = 0.92


def MOT(t):
    """Le mot d'un jeton (une suite de kana citée « %… » se comporte comme un mot sans fiche)."""
    if t.startswith("#"):
        return GROUPES[t[1:]]
    return {"s": t[1:], "r": t[1:]} if t.startswith("%") else M.MOTS[t]


def ponct(t):
    """Ponctuation passée à la synthèse : le blanc « ＿ » devient une pause."""
    return "、" if t[1:] == "＿" else t[1:]


def texte_tts(toks):
    """Texte donné à la synthèse et prononciation attendue (katakana)."""
    ecrit, attendu = [], []
    for t in toks:
        if t.startswith("~"):
            ecrit.append(ponct(t))
            continue
        if t.startswith("%"):
            ecrit.append(kata(t[1:]))
            attendu.append(t[1:])
            continue
        mot = MOT(t)
        ecrit.append(mot.get("tts", mot["s"]))
        attendu.append(mot.get("pron", mot["r"]))
    return "".join(ecrit), "".join(attendu)


def prononciation(texte):
    import pyopenjtalk
    return re.sub(r"[、。？！「」（）・…＿\s]", "", pyopenjtalk.g2p(texte, kana=True))


_pron_cache = {}


def pron_attendue(toks):
    """Prononciation attendue, mot par mot (chaque lecture isolée ne pose pas de problème de découpage)."""
    morceaux = []
    for t in toks:
        if t.startswith("~"):
            continue
        mot = MOT(t)
        lec = mot.get("pron", mot["r"])
        if lec not in _pron_cache:
            _pron_cache[lec] = prononciation(kata(lec))
        morceaux.append(_pron_cache[lec])
    return "".join(morceaux)


VOYELLE = {}
for _v, _ligne in zip("アイウエオ", ["アカサタナハマヤラワガザダバパャァ", "イキシチニヒミリギジヂビピィ",
                                    "ウクスツヌフムユルグズヅブプュゥ", "エケセテネヘメレゲゼデベペェ",
                                    "オコソトノホモヨロヲゴゾドボポョォ"]):
    for _c in _ligne:
        VOYELLE[_c] = _v


def equivalent(a, b):
    """Compare deux prononciations en ignorant la notation des voyelles longues (トー / トウ, セー / セイ)."""
    def n(x):
        res = []
        for c in kata(x).replace("ヲ", "オ"):
            if c == "ー" and res:
                c = VOYELLE.get(res[-1], res[-1])
            if res and ((c == "ウ" and VOYELLE.get(res[-1]) in ("オ", "ウ")) or
                        (c == "イ" and VOYELLE.get(res[-1]) == "エ")):
                c = VOYELLE[res[-1]]
            res.append(c)
        return "".join(res)
    return n(a) == n(b)


def synthese(texte, lisible):
    """Renvoie l'identifiant du fichier mp3 (créé si besoin)."""
    import numpy as np
    import pyopenjtalk
    ident = hashlib.sha1(f"{texte}|{VITESSE}".encode()).hexdigest()[:12]
    cache = CACHE / f"{ident}.mp3"
    if not cache.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        x, sr = pyopenjtalk.tts(texte, speed=VITESSE)
        x = np.clip(x * 0.9, -32768, 32767).astype(np.int16)
        # un court silence avant/après évite les coupures sur certains lecteurs
        pad = np.zeros(int(sr * 0.06), dtype=np.int16)
        brut = np.concatenate([pad, x, pad]).tobytes()
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1",
                        "-i", "-", "-ar", "24000", "-b:a", "40k", "-codec:a", "libmp3lame", str(cache)],
                       input=brut, check=True)
    UTILISES_AUDIO.add(ident)
    return ident


def ecrire_paquets():
    """Regroupe les mp3 en 16 paquets JSON (selon le premier caractère de l'identifiant) :
    quelques fichiers au lieu de ~800, chargés à la demande par le jeu."""
    import base64
    for f in AUDIO.glob("*"):
        f.unlink()
    paquets = {}
    for ident in sorted(UTILISES_AUDIO):
        paquets.setdefault(ident[0], {})[ident] = base64.b64encode((CACHE / f"{ident}.mp3").read_bytes()).decode()
    for cle, contenu in paquets.items():
        (AUDIO / f"{cle}.json").write_text(json.dumps(contenu, separators=(",", ":")), encoding="utf-8")


UTILISES_AUDIO = set()
AVERTISSEMENTS = []


def audio_phrase(toks, ou=""):
    """Segments audio d'une phrase : identifiants de fichiers, et variables ($name…) jouées à part."""
    segments, courant = [], []
    for t in toks + ["$fin"]:
        if t.startswith("$"):
            if any(not x.startswith("~") for x in courant):
                segments.append(audio_morceau(courant, ou))
            courant = []
            if t != "$fin":
                segments.append(t)
        else:
            courant.append(t)
    return segments


def audio_morceau(toks, ou):
    texte, _ = texte_tts(toks)
    attendu = pron_attendue(toks)
    essais = [texte,
              # mots en hiragana passés en katakana : évite les mauvais découpages (はこ lu わこ)
              "".join(kata(MOT(t).get("tts", MOT(t)["s"])) if not t.startswith("~") and t not in PARTICULES
                      and not re.search(r"[\u4e00-\u9fff]", MOT(t).get("tts", MOT(t)["s"]))
                      else (ponct(t) if t.startswith("~") else MOT(t).get("tts", MOT(t)["s"])) for t in toks),
              # dernier recours : tout en lecture katakana, particules comprises (prononcées)
              "".join(ponct(t) if t.startswith("~") else (MOT(t).get("pron", MOT(t)["r"]) if t in PARTICULES
                                                      else kata(MOT(t)["r"])) for t in toks)]
    for essai in essais:
        if equivalent(prononciation(essai), attendu):
            return synthese(essai, attendu)
    AVERTISSEMENTS.append(f"{ou} : lecture douteuse « {texte} » → {prononciation(texte)} (attendu {attendu})")
    return synthese(essais[-1], attendu)


def audio_mot(cle):
    mot = MOT(cle)
    texte = mot.get("tts", mot["s"])
    attendu = pron_attendue([cle])
    for essai in (texte, kata(mot.get("pron", mot["r"]))):
        if equivalent(prononciation(essai), attendu):
            return synthese(essai, attendu)
    return synthese(kata(mot.get("pron", mot["r"])), attendu)


# ------------------------------------------------------------------ polices allégées
POLICES = {
    "mincho": ("ofl/shipporimincho/ShipporiMincho-Regular.ttf", "ofl/shipporimincho/ShipporiMincho-Bold.ttf"),
    "pinceau": ("ofl/yujisyuku/YujiSyuku-Regular.ttf", None),
    "manuscrit": ("ofl/kleeone/KleeOne-Regular.ttf", "ofl/kleeone/KleeOne-SemiBold.ttf"),
    "rond": ("ofl/zenmarugothic/ZenMaruGothic-Regular.ttf", "ofl/zenmarugothic/ZenMaruGothic-Bold.ttf"),
    "gothique": ("ofl/zenkakugothicnew/ZenKakuGothicNew-Regular.ttf",
                 "ofl/zenkakugothicnew/ZenKakuGothicNew-Bold.ttf"),
    "pixel": ("ofl/dotgothic16/DotGothic16-Regular.ttf", None),
    "decor": ("ofl/kaiseidecol/KaiseiDecol-Regular.ttf", "ofl/kaiseidecol/KaiseiDecol-Bold.ttf"),
    "kiwi": ("ofl/kiwimaru/KiwiMaru-Regular.ttf", "ofl/kiwimaru/KiwiMaru-Medium.ttf"),
    "neon": ("apache/kosugimaru/KosugiMaru-Regular.ttf", None),
}


def polices(caracteres, source):
    from fontTools import subset
    dossier = WEB / "polices"
    dossier.mkdir(exist_ok=True)
    texte = "".join(sorted(caracteres))
    for nom, fichiers in POLICES.items():
        for graisse, f in zip(("400", "700"), fichiers):
            if not f:
                continue
            opts = subset.Options()
            opts.flavor = "woff2"
            opts.layout_features = ["*"]
            opts.name_IDs = ["*"]
            opts.notdef_outline = True
            police = subset.load_font(str(Path(source) / f), opts)
            s = subset.Subsetter(opts)
            s.populate(text=texte)
            s.subset(police)
            sortie = dossier / f"{nom}-{graisse}.woff2"
            subset.save_font(police, str(sortie), opts)
            print(f"  police {sortie.name} : {sortie.stat().st_size // 1024} Ko")
        lic = Path(source) / Path(fichiers[0]).parent / "OFL.txt"
        if not lic.exists():
            lic = Path(source) / Path(fichiers[0]).parent / "LICENSE.txt"
        if lic.exists():
            (dossier / f"LICENCE-{nom}.txt").write_text(lic.read_text(encoding="utf-8"), encoding="utf-8")


def caracteres_utilises(donnees):
    cars = set(json.dumps(donnees, ensure_ascii=False))
    for f in (WEB / "js").rglob("*.js"):
        cars |= set(f.read_text(encoding="utf-8"))
    cars |= set((WEB / "index.html").read_text(encoding="utf-8")) if (WEB / "index.html").exists() else set()
    cars |= set(KANA.keys()) | set("".join(KANA.keys()))
    cars |= {chr(c) for c in range(0x20, 0x7F)} | {chr(c) for c in range(0xA0, 0x180)}
    cars |= set("ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶー〜「」『』（）【】・…‥、。，．！？：；○×◯✕＿　々〆")
    cars |= set("’“”«»–—•→←↑↓★☆♪♫♥♡✓✔✗✦")
    return {c for c in cars if c.isprintable() or c == "　"}


# ------------------------------------------------------------------ programme principal
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rapide", action="store_true", help="contenu.json seulement")
    ap.add_argument("--verifier", action="store_true", help="vérifie le contenu sans rien écrire")
    ap.add_argument("--sans-polices", action="store_true", help="ne pas refaire les polices")
    ap.add_argument("--polices", default=str(RACINE.parent / "gfonts"), help="clone de google/fonts")
    args = ap.parse_args()

    chapitres = construire_chapitres()
    sources = {m["id"]: m for ch in C.CHAPITRES for m in ch["messages"]}
    entorses, rapport = progression.verifier(chapitres, GROUPES, sources, lambda i: M.MOTS[i]["s"] if i in M.MOTS else i,
                                             M.ecrire_nombre)
    progression.ecrire_rapport(rapport, entorses)
    if entorses:
        ERREURS.extend(["Progression (voir outils/progression.txt) :"] + entorses)
    # mots dont les mini-jeux ont besoin (même s'ils n'apparaissent dans aucune lettre)
    jeux = ([f"{M.ecrire_nombre(n)}{u}" for u, m in (("分", 5), ("時間", 4), ("週間", 4), ("キロ", 5), ("年", 5))
             for n in range(1, m + 1)] + [f"{M.ecrire_nombre(n)}日" for n in range(1, 7)]
            + ["何秒", "何分", "何時間", "何日", "何グラム", "何か月", "何", "あと", "まえ", "から", "すすむ", "と",
               "一つ", "二つ", "上", "下", "右", "左", "へ", "何時", "半", "わる", "かける"]
            + [M.ecrire_nombre(n) for n in range(0, 21)] + ["百", "千"]
            + [f"{M.ecrire_nombre(h)}時" for h in range(1, 13)])
    for t in jeux:
        resoudre(t, "mini-jeux")

    # définitions du dictionnaire, contraires, bases : leurs mots doivent exister aussi
    defs = {}
    for cle in list(UTILISES):
        mot = M.MOTS[cle]
        if mot.get("defn"):
            defs[cle] = phrase(mot["defn"], f"définition de {cle}")
        for champ in ("contraire", "groupe"):
            if mot.get(champ) and mot[champ] in M.MOTS:
                UTILISES.add(mot[champ])
    for cle in [k for k, m in M.MOTS.items() if m["n"] == "ui"]:
        UTILISES.add(cle)
    for cle, p in list(defs.items()):
        pass
    # les définitions peuvent introduire des mots : on les ajoute (affichés quand on ouvre le dictionnaire)
    for cle in list(UTILISES):
        mot = M.MOTS[cle]
        if mot.get("defn") and cle not in defs:
            defs[cle] = phrase(mot["defn"], f"définition de {cle}")

    if AVERTIR_CONTENU:
        print("\n".join(AVERTIR_CONTENU))
    if ERREURS:
        print("\n".join(ERREURS))
        sys.exit(1)
    if args.verifier:
        print(f"Contenu correct : {len(UTILISES)} mots utilisés, {sum(len(c['messages']) for c in chapitres)} lettres.")
        return

    # première apparition de chaque mot (pour l'ordre d'introduction)
    vus, premier, inconnus = set(), {}, []
    for ch in chapitres:
        for m in ch["messages"]:
            textes = [l["t"] for l in m["lignes"] if "t" in l] + [m["titre"]]
            for p in textes:
                for t in [i for x in p["k"] for i in ids_de(x)]:
                    if t not in vus:
                        vus.add(t)
                        premier[t] = m["id"]
            for e in m["enigmes"]:
                for p in ([e["q"]] if "q" in e else []) + [o for o in e.get("opts", []) if "k" in o]:
                    for t in [i for x in p["k"] for i in ids_de(x)]:
                        if t not in vus:
                            inconnus.append((m["id"], t))
                            vus.add(t)
                            premier[t] = m["id"]
                for t in [i for x in e.get("tuiles", []) for i in ids_de(x)]:
                    if t not in vus:
                        inconnus.append((m["id"], t))
                        vus.add(t)
                        premier[t] = m["id"]
            for p in m["apres"]:
                for t in [i for x in p["k"] for i in ids_de(x)]:
                    if t not in vus:
                        vus.add(t)
                        premier[t] = m["id"]
    print(f"Mots introduits dans les énigmes (à deviner par le contexte) : "
          f"{', '.join(f'{M.MOTS[t]['s']}({i})' for i, t in inconnus)}")

    mots = {}
    for cle in sorted(UTILISES):
        mot = M.MOTS[cle]
        d = {"s": mot["s"], "r": mot["r"], "n": mot["n"], "h": empreintes(formes(mot["sens"], mot["n"]))}
        ru = ruby(mot["s"], mot["r"])
        if ru:
            d["ru"] = ru
        for champ in ("img", "contraire", "groupe", "base", "lu"):
            if mot.get(champ):
                d[champ] = mot[champ]
        if mot.get("compteur"):
            d["cp"] = 1
        if cle in defs:
            d["defn"] = defs[cle]
        if cle in premier:
            d["ch"] = premier[cle]
        mots[cle] = d

    kanji = {}
    manquants = set()
    for cle, d in mots.items():
        for c in d["s"]:
            if re.match(r"[\u4e00-\u9fff]", c):
                if c in KANJI:
                    kanji[c] = {"h": empreintes(KANJI[c])}
                else:
                    manquants.add(c)
    if manquants:
        print("Kanji sans sens (contenu/kanji.py) :", "".join(sorted(manquants)))

    kana = {k: {"h": empreintes(v)} for k, v in KANA.items()}
    groupes = {s: {"s": g["s"], "r": g["r"], "p": g["p"],
                   "ru": [ruby(M.MOTS[i]["s"], l) for i, l in zip(g["p"], g["l"])]} for s, g in GROUPES.items()}
    donnees = {"version": 3, "chapitres": chapitres, "mots": mots, "groupes": groupes, "kanji": kanji, "kana": kana,
               "tables": TABLES, "reperes": REPERES}

    if not args.rapide:
        print("Audio…")
        AUDIO.mkdir(parents=True, exist_ok=True)
        for cle, d in mots.items():
            d["a"] = audio_mot(cle)
        for p in PHRASES:
            p["a"] = audio_phrase(p["k"])
        for cle, g in groupes.items():
            g["a"] = audio_mot("#" + cle)
        for k, d in kana.items():
            son = {"ゐ": "イ", "ゑ": "エ", "ヰ": "イ", "ヱ": "エ", "を": "オ", "ヲ": "オ", "ぢ": "ジ", "づ": "ズ",
                   "ヂ": "ジ", "ヅ": "ズ"}.get(k, kata(k))
            if k not in "っッーゃゅょャュョぁぃぅぇぉァィゥェォ":
                d["a"] = synthese(son, son)
        donnees["iroha"] = synthese(C.IROHA_LECTURE, "")
        ecrire_paquets()
        taille = sum(f.stat().st_size for f in AUDIO.glob("*.json"))
        print(f"  {len(UTILISES_AUDIO)} sons en {len(list(AUDIO.glob('*.json')))} paquets, {taille // 1024} Ko")
        if AVERTISSEMENTS:
            print("\n".join(AVERTISSEMENTS))

    (WEB / "data").mkdir(exist_ok=True)
    texte = json.dumps(donnees, ensure_ascii=False, separators=(",", ":"))
    (WEB / "data" / "contenu.json").write_text(texte, encoding="utf-8")
    nb_enigmes = sum(len(m["enigmes"]) for c in chapitres for m in c["messages"])
    print(f"contenu.json : {len(mots)} mots, {len(kanji)} kanji, "
          f"{sum(len(c['messages']) for c in chapitres)} lettres, {nb_enigmes} énigmes, {len(texte) // 1024} Ko")

    if not args.rapide and not args.sans_polices:
        print("Polices…")
        polices(caracteres_utilises(donnees), args.polices)


if __name__ == "__main__":
    main()
