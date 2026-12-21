"""Ordre des traits des kanji du jeu, d'après KanjiVG (Ulrich Apel, CC BY-SA 3.0, https://kanjivg.tagaini.net).

Usage : python outils/traits.py CHEMIN_VERS_KANJIVG
Lit web/data/contenu.json (les kanji du jeu) et écrit web/data/traits.json : { "林": ["M…", "M…", …] }, un chemin SVG
par trait, dans l'ordre d'écriture (repère 109 × 109). Le style 書 les trace dans la fiche d'un kanji.
"""
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
DONNEES = RACINE / "web" / "data"


def traits(fichier):
    texte = fichier.read_text(encoding="utf-8")
    # les traits sont les <path> du groupe StrokePaths, numérotés -s1, -s2… dans l'ordre d'écriture
    chemins = re.findall(r'<path[^>]*id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"', texte)
    return [d for _, d in sorted(chemins, key=lambda c: int(c[0]))]


def main():
    source = Path(sys.argv[1] if len(sys.argv) > 1 else RACINE.parent / "kanjivg") / "kanji"
    contenu = json.loads((DONNEES / "contenu.json").read_text(encoding="utf-8"))
    sortie, manquants = {}, []
    for k in sorted(contenu["kanji"]):
        f = source / f"{ord(k):05x}.svg"
        if f.exists() and (t := traits(f)):
            sortie[k] = t
        else:
            manquants.append(k)
    (DONNEES / "traits.json").write_text(json.dumps(sortie, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (DONNEES / "LICENCE-kanjivg.txt").write_text(
        "Ordre des traits : KanjiVG, Copyright (C) 2009-2023 Ulrich Apel, https://kanjivg.tagaini.net\n"
        "Distribué sous licence Creative Commons Attribution-Share Alike 3.0 (CC BY-SA 3.0) :\n"
        "https://creativecommons.org/licenses/by-sa/3.0/\n"
        "Le fichier traits.json reprend les tracés de KanjiVG pour les kanji du jeu, sans modification ; il est sous la même licence.\n",
        encoding="utf-8")
    print(f"traits.json : {len(sortie)} kanji, {(DONNEES / 'traits.json').stat().st_size // 1024} Ko" + (f" ; sans tracé : {''.join(manquants)}" if manquants else ""))


if __name__ == "__main__":
    main()
