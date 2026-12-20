"""Mises à jour : vérifie la dernière version publiée sur GitHub, télécharge et vérifie l'installateur.

Windows : Kotonoha-Setup-x.y.z.exe, lancé en mode silencieux.
macOS : Kotonoha-x.y.z-mac.zip (l'app), décompressée puis mise à la place de l'ancienne app.

Même principe que Cuivre Studio :
- uniquement en HTTPS, depuis le dépôt public des versions et les serveurs de fichiers de GitHub ;
- empreinte SHA-256 vérifiée avant toute exécution ;
- rien ne s'installe sans l'accord du joueur (bouton « Installer et redémarrer »).
"""
import hashlib
import json
import re
import ssl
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
RE_WINDOWS = re.compile(r"^Kotonoha-Setup-(\d+\.\d+\.\d+)\.exe$")
RE_MAC = re.compile(r"^Kotonoha-(\d+\.\d+\.\d+)-mac\.zip$")
RE_INSTALLATEUR = RE_MAC if sys.platform == "darwin" else RE_WINDOWS
DOSSIER = Path(tempfile.gettempdir()) / "Kotonoha-maj"


def version_tuple(v: str) -> tuple:
    return tuple(int(x) for x in re.findall(r"\d+", v)[:3])


def est_installee() -> bool:
    """True pour l'appli installée (.exe ou .app), False quand on lance python main.py."""
    return bool(getattr(sys, "frozen", False)) and sys.platform in ("win32", "darwin")


def contexte_tls() -> ssl.SSLContext:
    """Certificats racines pour vérifier GitHub. Le Python embarqué dans l'app Mac ne trouve pas ceux du
    système (sans eux, toute vérification de mise à jour échouait) : on fournit ceux de certifi."""
    ctx = ssl.create_default_context()
    try:
        import certifi
        ctx.load_verify_locations(cafile=certifi.where())
    except (ImportError, OSError):
        pass
    return ctx


def _ouvrir(url: str, delai=20):
    if not url.startswith("https://"):
        raise ValueError("adresse non sécurisée")
    req = urllib.request.Request(url, headers={"User-Agent": f"Kotonoha/{__version__}",
                                               "Accept": "application/vnd.github+json"})
    rep = urllib.request.urlopen(req, timeout=delai, context=contexte_tls())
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


def app_mac() -> Path:
    """Le paquet Kotonoha.app en cours d'exécution (…/Kotonoha.app/Contents/MacOS/Kotonoha)."""
    app = Path(sys.executable).resolve().parents[2]
    if app.suffix != ".app":
        raise ValueError("Kotonoha.app introuvable")
    return app


def lancer_installation(chemin: Path):
    """Lance l'installation vérifiée ; le jeu est relancé une fois la nouvelle version en place."""
    chemin = Path(chemin)
    if not (chemin.is_file() and RE_INSTALLATEUR.match(chemin.name) and chemin.parent == DOSSIER):
        raise ValueError("installateur introuvable")
    if sys.platform == "darwin":
        return _installer_mac(chemin)
    options = {}
    if sys.platform == "win32":
        options["creationflags"] = subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP
    subprocess.Popen([str(chemin), "/SILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS"],
                     close_fds=True, **options)


def _installer_mac(archive: Path):
    """Décompresse la nouvelle app, puis un petit script attend la fermeture du jeu, remplace l'ancienne app
    (gardée à côté en cas d'échec) et relance Kotonoha."""
    import os
    import shlex
    import shutil
    cible = app_mac()
    extrait = DOSSIER / "nouvelle"
    shutil.rmtree(extrait, ignore_errors=True)
    subprocess.run(["/usr/bin/ditto", "-x", "-k", str(archive), str(extrait)], check=True)
    nouvelle = extrait / "Kotonoha.app"
    if not (nouvelle / "Contents" / "MacOS" / "Kotonoha").is_file():
        raise ValueError("archive inattendue : Kotonoha.app absente")
    ancienne = cible.with_name("Kotonoha (ancienne).app")
    q = shlex.quote
    script = f"""#!/bin/sh
while kill -0 {os.getpid()} 2>/dev/null; do sleep 0.3; done
rm -rf {q(str(ancienne))}
if mv {q(str(cible))} {q(str(ancienne))} && /usr/bin/ditto {q(str(nouvelle))} {q(str(cible))}; then
  rm -rf {q(str(ancienne))} {q(str(extrait))}
else
  [ -d {q(str(cible))} ] || mv {q(str(ancienne))} {q(str(cible))}
fi
/usr/bin/xattr -dr com.apple.quarantine {q(str(cible))} 2>/dev/null
open {q(str(cible))}
"""
    fichier = DOSSIER / "installer.sh"
    fichier.write_text(script, encoding="utf-8")
    fichier.chmod(0o700)
    subprocess.Popen(["/bin/sh", str(fichier)], close_fds=True, start_new_session=True)


def nettoyer_anciens():
    """Supprime les installateurs déjà utilisés (au démarrage suivant)."""
    if DOSSIER.is_dir():
        for f in DOSSIER.iterdir():
            if f.is_file() and (RE_INSTALLATEUR.match(f.name) or f.name.endswith(".partiel")):
                try:
                    f.unlink()
                except OSError:
                    pass
