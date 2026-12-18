"""Télécharge et prépare les estampes des chapitres (domaine public, The Met Open Access, CC0).

    python outils/estampes.py

Pour chaque chapitre : l'image de l'objet du Met, recadrée (fractions x0 y0 x1 y1) et compressée en WebP
dans web/img/estampes. Les titres et crédits affichés sont dans web/js/illustrations.js.
"""
import io
import json
import urllib.request
from pathlib import Path

from PIL import Image

SORTIE = Path(__file__).resolve().parent.parent / "web" / "img" / "estampes"
API = "https://collectionapi.metmuseum.org/public/collection/v1/objects/"
CHOIX = {
    "c1": (36922, (.03, .20, .97, .84)), "c2": (45295, (.03, .22, .97, .80)), "c3": (39799, (.01, .12, .99, .80)),
    "c4": (36740, (.0, .14, 1, .42)), "c5": (53692, (.03, .22, .97, .86)), "c6": (36493, (.03, .14, .97, .78)),
    "c7": (77874, (.05, .45, .95, .95)), "c8": (36626, (.02, .30, .98, .62)), "c9": (36486, (.03, .16, .97, .82)),
    "c10": (45298, (.03, .22, .97, .86)), "titre": (36490, (.02, .04, .98, .96)),
    "sakura": (55402, (.02, .04, .98, .96)),
    "c11": (36500, (.02, .15, .98, .85)), "c12": (45026, (.02, .15, .98, .85)), "c13": (36489, (.02, .25, .98, .80)),
    "c14": (55019, (.0, .30, 1, .62)), "c15": (45025, (.01, .25, .99, .95)), "c16": (39800, (.02, .15, .98, .80)),
    "c17": (36530, (.02, .12, .98, .82)), "c18": (37306, (.02, .10, .98, .70)), "c19": (36495, (.02, .15, .98, .85)),
}

if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    for nom, (ident, (x0, y0, x1, y1)) in CHOIX.items():
        objet = json.load(urllib.request.urlopen(API + str(ident), timeout=60))
        if not objet.get("isPublicDomain"):
            raise SystemExit(f"{ident} n'est pas dans le domaine public")
        image = Image.open(io.BytesIO(urllib.request.urlopen(objet["primaryImage"], timeout=180).read())).convert("RGB")
        image.thumbnail((1600, 1600))
        w, h = image.size
        image = image.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
        image.thumbnail((1100, 1100) if nom in ("titre", "sakura") else (960, 420))
        image.save(SORTIE / f"{nom}.webp", quality=78, method=6)
        print(nom, ident, image.size, objet["title"][:60])
