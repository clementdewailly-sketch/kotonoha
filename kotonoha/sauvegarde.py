"""Sauvegarde de la partie dans un fichier (dossier de l'utilisateur), avec copies de secours.

Windows : %APPDATA%\\Kotonoha\\sauvegarde.json ; les copies du jour sont gardées 10 jours dans « copies ».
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
        self.copies = self.dossier / "copies"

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
        temp = self.fichier.with_suffix(".tmp")
        temp.write_text(texte, encoding="utf-8")
        os.replace(temp, self.fichier)
        self._copie_du_jour(texte)
        return True

    def _copie_du_jour(self, texte: str):
        self.copies.mkdir(exist_ok=True)
        jour = dt.date.today().isoformat()
        (self.copies / f"sauvegarde-{jour}.json").write_text(texte, encoding="utf-8")
        for vieille in self._copies_recentes()[COPIES_GARDEES:]:
            try:
                vieille.unlink()
            except OSError:
                pass

    def _copies_recentes(self) -> list[Path]:
        if not self.copies.is_dir():
            return []
        return sorted(self.copies.glob("sauvegarde-*.json"), reverse=True)
