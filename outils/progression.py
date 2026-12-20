"""Règles de progression, à la manière de Message From Aliens : on n'avance que d'un petit pas à la fois.

Appelé par outils/construire.py sur le contenu construit (phrases déjà découpées en mots). Toute entorse
bloque la construction, sauf si la lettre déclare exception="raison" (à n'utiliser qu'en dernier recours).

  R1  au plus MAX_NOUVEAUX mots nouveaux par lettre
  R2  chaque mot nouveau revient au moins MIN_OCCURRENCES fois dans sa lettre (texte, questions, réponse)
  R3  quand un mot apparaît pour la première fois, c'est le seul inconnu de sa ligne : il se déduit du reste
  R4  les questions, les indices, le titre et la réponse de Hana n'utilisent que des mots déjà vus
  R5  les phrases s'allongent doucement : au plus PAS_LONGUEUR mots de plus que les lettres précédentes,
      jamais plus de LONGUEUR_MAX
  R6  dans un chapitre, une page de problèmes (probleme=True) au moins toutes les MAX_SANS_PROBLEME lettres

Les mots de la signature (ハナ より) sont vus dès la première lettre. Le rapport complet (mots nouveaux de
chaque lettre) est écrit dans outils/progression.txt pour relire la courbe d'apprentissage.
"""
from pathlib import Path

MAX_NOUVEAUX = 4
MIN_OCCURRENCES = 3
PAS_LONGUEUR = 3
LONGUEUR_MAX = {"partie1": 14, "partie2": 16}
MAX_SANS_PROBLEME = 4
DEJA_VUS = {"ハナ", "より", "問"}  # la signature de chaque lettre, la marque des questions


def _ids(tok, groupes):
    if tok.startswith(("~", "$", "%")):
        return []
    if tok.startswith("#"):
        return groupes[tok[1:]]["p"]
    return [tok]


def _mots(p, groupes):
    return [i for t in p.get("k", []) for i in _ids(t, groupes)]


def _longueur(p):
    return sum(1 for t in p.get("k", []) if not t.startswith("~"))


def verifier(chapitres, groupes, sources, surface, ecrire_nombre=None):
    """chapitres : contenu construit ; sources : {id de lettre: lettre écrite (pour exception)} ;
    surface(id) : forme écrite d'un mot (pour le rapport). Renvoie (entorses, rapport)."""
    vus = set(DEJA_VUS)
    entorses, rapport = [], []
    longueur_vue = 4
    for ch in chapitres:
        partie = "partie2" if ch["id"] in {f"c{n}" for n in range(11, 20)} else "partie1"
        sans_probleme = 0
        for m in ch["messages"]:
            mid = m["id"]
            exc = sources.get(mid, {}).get("exception")
            err = (lambda r, txt: entorses.append(f"{mid} [{r}] {txt}")) if not exc else (lambda r, txt: None)
            nouveaux = []
            for l in m["lignes"]:
                if "t" not in l:
                    continue
                inconnus = []
                for i in _mots(l["t"], groupes):
                    if i not in vus and i not in inconnus:
                        inconnus.append(i)
                if len(inconnus) > 1:
                    err("R3", f"plusieurs inconnus dans une ligne : {' '.join(surface(i) for i in inconnus)}")
                for i in inconnus:
                    vus.add(i)
                    nouveaux.append(i)
            # R4 : tout le reste n'utilise que des mots vus
            autres = [("titre", m["titre"])] + [("réponse", p) for p in m["apres"]]
            for k, e in enumerate(m["enigmes"]):
                for cle in ("q", "aide"):
                    if cle in e:
                        autres.append((f"question {k + 1}", e[cle]))
                for p in e.get("opts", []) + e.get("affs", []):
                    if "k" in p:
                        autres.append((f"question {k + 1}", p))
                for t in e.get("tuiles", []):
                    autres.append((f"question {k + 1}", {"k": [t]}))
                if e["t"] == "nombre" and ecrire_nombre:
                    # le clavier ne montre que les signes déjà vus : la réponse doit s'écrire avec eux
                    s = ecrire_nombre(e["a"])
                    signes = ["ゼロ"] if s == "ゼロ" else list(s)
                    autres.append((f"question {k + 1} (réponse)", {"k": signes}))
            for ou, p in autres:
                hors = sorted({surface(i) for i in _mots(p, groupes) if i not in vus})
                if hors:
                    err("R4", f"{ou} : mots pas encore vus {' '.join(hors)}")
            # R1, R2
            if len(nouveaux) > MAX_NOUVEAUX:
                err("R1", f"{len(nouveaux)} mots nouveaux : {' '.join(surface(i) for i in nouveaux)}")
            toutes = [p["t"] for p in m["lignes"] if "t" in p] + [q for _, q in autres]
            compte = {}
            for p in toutes:
                for i in _mots(p, groupes):
                    compte[i] = compte.get(i, 0) + 1
            peu = [f"{surface(i)}×{compte.get(i, 0)}" for i in nouveaux if compte.get(i, 0) < MIN_OCCURRENCES]
            if peu:
                err("R2", f"mots nouveaux trop rares : {' '.join(peu)}")
            # R5
            lg = max([_longueur(l["t"]) for l in m["lignes"] if "t" in l] or [0])
            if lg > longueur_vue + PAS_LONGUEUR:
                err("R5", f"phrase de {lg} mots (jusqu'ici {longueur_vue})")
            if lg > LONGUEUR_MAX[partie]:
                err("R5", f"phrase de {lg} mots (maximum {LONGUEUR_MAX[partie]})")
            longueur_vue = max(longueur_vue, lg)
            # R6
            sans_probleme = 0 if m.get("probleme") else sans_probleme + 1
            if sans_probleme > MAX_SANS_PROBLEME and not ch.get("secret"):
                err("R6", f"{sans_probleme} lettres d'affilée sans page de problèmes")
            rapport.append(f"{mid:8} {'問' if m.get('probleme') else '  '} {len(nouveaux)} nouveaux, phrases ≤ {lg:2} : "
                           f"{' '.join(surface(i) for i in nouveaux)}" + (f"   (exception : {exc})" if exc else ""))
    return entorses, rapport


def ecrire_rapport(rapport, entorses):
    f = Path(__file__).with_name("progression.txt")
    f.write_text("Progression : mots nouveaux de chaque lettre (問 = page de problèmes)\n\n" + "\n".join(rapport)
                 + ("\n\nEntorses :\n" + "\n".join(entorses) if entorses else "\n\nAucune entorse.\n"), encoding="utf-8")
