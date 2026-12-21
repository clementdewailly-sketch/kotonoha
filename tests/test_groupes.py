"""Vérifie que les nombres et compteurs restent séparés en mots (version 1.5).

    python tests/test_groupes.py      (après outils/construire.py)

- aucun mot du carnet n'est un nombre composé (三百六十五) ou « nombre + compteur » (二か月), sauf les lectures
  irrégulières gardées d'un seul tenant (二日 ふつか, 一人 ひとり…) ;
- chaque groupe est fait de mots qui existent, et ses furigana recomposent sa lecture d'ensemble.
"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE))
from contenu import mots as M  # noqa: E402

d = json.loads((RACINE / "web" / "data" / "contenu.json").read_text(encoding="utf-8"))
NOMBRE = re.compile(r"^(?:[一二三四五六七八九十百千]+|ゼロ|何)$")
erreurs = []

for cle, m in d["mots"].items():
    s = m["s"]
    if s in M.GLUES:
        continue
    if NOMBRE.match(s) and len(s) > 1 and s != "ゼロ":
        erreurs.append(f"nombre collé : {s}")
    for signe in M.PIECES:
        if s.endswith(signe) and len(s) > len(signe) and NOMBRE.match(s[: -len(signe)]):
            erreurs.append(f"compteur collé : {s}")
    m2 = re.fullmatch(r"(.+)分の(.+)", s)
    if m2 and NOMBRE.match(m2[1]) and NOMBRE.match(m2[2]):
        erreurs.append(f"fraction collée : {s}")


def hira(t):
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in t)


for s, g in d["groupes"].items():
    for p in g["p"]:
        if p not in d["mots"]:
            erreurs.append(f"groupe {s} : pièce absente {p}")
    if "".join(d["mots"][p]["s"] for p in g["p"] if p in d["mots"]) != g["s"]:
        erreurs.append(f"groupe {s} : les pièces ne recomposent pas l'écriture")
    lecture = "".join(
        "".join(rt or base for base, rt in ru) if ru else d["mots"][p]["r"] for p, ru in zip(g["p"], g["ru"]))
    if hira(lecture) != hira(g["r"]):
        erreurs.append(f"groupe {s} : furigana {lecture} ≠ {g['r']}")

# les phrases ne contiennent plus de mot composé : tout jeton « #… » renvoie à un groupe connu
def jetons(o):
    if isinstance(o, dict):
        if isinstance(o.get("k"), list):
            yield from o["k"]
        for v in o.values():
            yield from jetons(v)
    elif isinstance(o, list):
        for v in o:
            yield from jetons(v)


for t in jetons(d["chapitres"]):
    if isinstance(t, str) and t.startswith("#") and t[1:] not in d["groupes"]:
        erreurs.append(f"groupe inconnu dans une phrase : {t}")

if erreurs:
    print("\n".join(erreurs))
    sys.exit(1)
print(f"OK : {len(d['groupes'])} groupes, {sum(1 for m in d['mots'].values() if m['n'] == 'nombre')} nombres, "
      f"{sum(1 for m in d['mots'].values() if m.get('cp'))} compteurs.")
