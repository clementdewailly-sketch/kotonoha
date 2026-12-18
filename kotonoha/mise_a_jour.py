"""Mises à jour : vérifie la dernière version publiée sur GitHub, télécharge et vérifie l'installateur.

Même principe que Cuivre Studio :
- uniquement en HTTPS, depuis le dépôt public des versions et les serveurs de fichiers de GitHub ;
- empreinte SHA-256 vérifiée avant toute exécution ;
- rien ne s'installe sans l'accord du joueur (bouton « Installer et redémarrer »).
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

from . import __version__

DEPOT_VERSIONS = "clementdewailly-sketch/kotonoha-releases"
API = f"https://api.github.com/repos/{DEPOT_VERSIONS}/releases/latest"
PREFIXE = f"https://github.com/{DEPOT_VERSIONS}/releases/download/"
HOTES = {"github.com", "objects.githubusercontent.com", "release-assets.githubusercontent.com"}
TAILLE_MAX = 400 * 1024 * 1024
RE_INSTALLATEUR = re.compile(r"^Kotonoha-Setup-(\d+\.\d+\.\d+)\.exe$")
DOSSIER = Path(tempfile.gettempdir()) / "Kotonoha-maj"


def version_tuple(v: str) -> tuple:
    return tuple(int(x) for x in re.findall(r"\d+", v)[:3])


def est_installee() -> bool:
    """True pour l'appli installée (.exe), False quand on lance python main.py."""
    return bool(getattr(sys, "frozen", False)) and sys.platform == "win32"


def _ouvrir(url: str, delai=20):
    if not url.startswith("https://"):
        raise ValueError("adresse non sécurisée")
    req = urllib.request.Request(url, headers={"User-Agent": f"Kotonoha/{__version__}",
                                               "Accept": "application/vnd.github+json"})
    rep = urllib.request.urlopen(req, timeout=delai)
    hote = urlparse(rep.geturl()).hostname or ""
    if urlparse(rep.geturl()).scheme != "https" or hote not in HOTES | {"api.github.com"}:
        rep.close()
        raise ValueError(f"redirection vers un hôte non autorisé : {hote}")
    return rep


def verifier() -> dict | None:
    """Renvoie {version, notes, url, url_sha, nom} si une version plus récente existe, sinon None."""
    with _ouvrir(API, 15) as rep:
        data = json.loads(rep.read(2_000_000))
    version = str(data.get("tag_name", "")).lstrip("v")
    if not version or version_tuple(version) <= version_tuple(__version__):
        return None
    fichiers = {a.get("name"): a.get("browser_download_url", "") for a in data.get("assets", [])}
    nom = next((n for n in fichiers if n and RE_INSTALLATEUR.match(n) and RE_INSTALLATEUR.match(n).group(1) == version), None)
    if not nom or f"{nom}.sha256" not in fichiers:
        raise ValueError("la version publiée est incomplète")
    return {"version": version, "notes": str(data.get("body") or "")[:5000], "url": fichiers[nom],
            "url_sha": fichiers[f"{nom}.sha256"], "nom": nom}


def telecharger(info: dict, progression=lambda p: None) -> Path:
    """Télécharge l'installateur et vérifie son empreinte ; renvoie son chemin."""
    url, url_sha, nom = info["url"], info["url_sha"], info["nom"]
    if not (url.startswith(PREFIXE) and url_sha.startswith(PREFIXE) and RE_INSTALLATEUR.match(nom)):
        raise ValueError("adresse de téléchargement inattendue")
    with _ouvrir(url_sha) as rep:
        attendu = rep.read(200).decode("ascii", "replace").strip().split()[0].lower()
    if not re.fullmatch(r"[0-9a-f]{64}", attendu):
        raise ValueError("empreinte SHA-256 illisible")
    DOSSIER.mkdir(exist_ok=True)
    partiel = DOSSIER / (nom + ".partiel")
    h, recu, dernier = hashlib.sha256(), 0, -1
    with _ouvrir(url, 60) as rep, open(partiel, "wb") as f:
        total = int(rep.headers.get("Content-Length") or 0)
        if total > TAILLE_MAX:
            raise ValueError("fichier anormalement gros")
        while bloc := rep.read(256 * 1024):
            recu += len(bloc)
            if recu > TAILLE_MAX:
                raise ValueError("fichier anormalement gros")
            h.update(bloc)
            f.write(bloc)
            if total and int(recu * 100 / total) != dernier:
                dernier = int(recu * 100 / total)
                progression(dernier)
    if h.hexdigest() != attendu:
        partiel.unlink(missing_ok=True)
        raise ValueError("l'empreinte ne correspond pas : fichier corrompu ou modifié, rien n'est installé")
    final = DOSSIER / nom
    final.unlink(missing_ok=True)
    partiel.replace(final)
    return final


def lancer_installation(chemin: Path):
    """Lance l'installateur vérifié (mode silencieux) ; il relance le jeu une fois terminé."""
    chemin = Path(chemin)
    if not (chemin.is_file() and RE_INSTALLATEUR.match(chemin.name) and chemin.parent == DOSSIER):
        raise ValueError("installateur introuvable")
    options = {}
    if sys.platform == "win32":
        options["creationflags"] = subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP
    subprocess.Popen([str(chemin), "/SILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS"],
                     close_fds=True, **options)


def nettoyer_anciens():
    """Supprime les installateurs déjà utilisés (au démarrage suivant)."""
    if DOSSIER.is_dir():
        for f in DOSSIER.iterdir():
            if f.is_file() and (RE_INSTALLATEUR.match(f.name) or f.name.endswith(".partiel")):
                try:
                    f.unlink()
                except OSError:
                    pass
