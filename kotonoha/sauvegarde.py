"""Sauvegarde de la partie dans un fichier (dossier de l'utilisateur), avec copies de secours.

Windows : %APPDATA%\\Kotonoha\\sauvegarde.json (partie en cours) et emplacements.json (les autres parties) ;
les copies du jour sont gardées 10 jours dans « copies ».
Une sauvegarde n'est jamais remplacée par un texte illisible, et l'écriture passe par un fichier temporaire
(une coupure de courant ne peut pas laisser un fichier à moitié écrit).
"""
import datetime as dt
import json
import os
import sys
from pathlib import Path

TAILLE_MAX = 20 * 1024 * 1024
COPIES_GARDEES = 10


def dossier_donnees() -> Path:
    if sys.platform == "win32":
        base = Path(os.environ.get("APPDATA") or Path.home() / "AppData" / "Roaming")
    elif sys.platform == "darwin":
        base = Path.home() / "Library" / "Application Support"
    else:
        base = Path(os.environ.get("XDG_DATA_HOME") or Path.home() / ".local" / "share")
    d = base / "Kotonoha"
    d.mkdir(parents=True, exist_ok=True)
    return d


class Sauvegarde:
    def __init__(self, dossier: Path | None = None):
        self.dossier = Path(dossier) if dossier else dossier_donnees()
        self.dossier.mkdir(parents=True, exist_ok=True)
        self.fichier = self.dossier / "sauvegarde.json"
        self.fichier_emplacements = self.dossier / "emplacements.json"
        self.copies = self.dossier / "copies"

    # ---- emplacements : les parties mises de côté ({"1": partie, "2": …})
    def charger_emplacements(self) -> str | None:
        for f in [self.fichier_emplacements, *self._copies_recentes("emplacements")]:
            try:
                texte = f.read_text(encoding="utf-8")
                if isinstance(json.loads(texte), dict):
                    return texte
            except (OSError, ValueError):
                continue
        return None

    def sauver_emplacements(self, texte: str) -> bool:
        if not isinstance(texte, str) or len(texte) > TAILLE_MAX * 3:
            return False
        try:
            if not isinstance(json.loads(texte), dict):
                return False
        except ValueError:
            return False
        self._ecrire(self.fichier_emplacements, texte, "emplacements")
        return True

    def charger(self) -> str | None:
        for f in [self.fichier, *self._copies_recentes()]:
            try:
                texte = f.read_text(encoding="utf-8")
                json.loads(texte)
                return texte
            except (OSError, ValueError):
                continue
        return None

    def sauver(self, texte: str) -> bool:
        if not isinstance(texte, str) or len(texte) > TAILLE_MAX:
            return False
        try:
            donnees = json.loads(texte)
        except ValueError:
            return False
        if not isinstance(donnees, dict) or "v" not in donnees:
            return False
        self._ecrire(self.fichier, texte, "sauvegarde")
        return True

    def _ecrire(self, fichier: Path, texte: str, prefixe: str):
        temp = fichier.with_suffix(".tmp")
        temp.write_text(texte, encoding="utf-8")
        os.replace(temp, fichier)
        self._copie_du_jour(texte, prefixe)

    def _copie_du_jour(self, texte: str, prefixe: str = "sauvegarde"):
        self.copies.mkdir(exist_ok=True)
        jour = dt.date.today().isoformat()
        (self.copies / f"{prefixe}-{jour}.json").write_text(texte, encoding="utf-8")
        for vieille in self._copies_recentes(prefixe)[COPIES_GARDEES:]:
            try:
                vieille.unlink()
            except OSError:
                pass

    def _copies_recentes(self, prefixe: str = "sauvegarde") -> list[Path]:
        if not self.copies.is_dir():
            return []
        return sorted(self.copies.glob(f"{prefixe}-*.json"), reverse=True)
