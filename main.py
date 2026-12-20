"""言の葉 — Kotonoha : point d'entrée de l'appli PC.

    python main.py              lance le jeu dans une fenêtre
    python main.py --auto-test  vérifications sans fenêtre (utilisé par la construction automatique)

Le jeu lui-même est dans web/ (HTML/CSS/JS) ; ce programme l'affiche avec le navigateur intégré du système
(WebView2 sur Windows, WebKit sur macOS), le sert depuis un petit serveur local, sauvegarde la partie dans un fichier et gère les mises à jour.
"""
import sys
from pathlib import Path

from kotonoha import TITRE, __version__


def dossier_web() -> Path:
    base = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    return base / "web"


def alerte(titre, texte):
    if sys.platform == "win32":
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, texte, titre, 0x40)
    elif sys.platform == "darwin":
        import subprocess
        subprocess.run(["/usr/bin/osascript", "-e", "on run argv", "-e", "display alert (item 1 of argv) message (item 2 of argv)",
                        "-e", "end run", titre, texte], check=False)
    else:
        print(f"{titre} : {texte}", file=sys.stderr)


def auto_test() -> int:
    """Codes de sortie : 0 = tout va bien ; sinon le numéro de la vérification qui a échoué."""
    import json
    import tempfile
    import urllib.request

    web = dossier_web()
    if not (web / "index.html").is_file():
        return 2
    try:
        contenu = json.loads((web / "data" / "contenu.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return 3
    audios = {m["a"] for m in contenu["mots"].values() if "a" in m}
    try:
        sons = {}
        for f in (web / "audio").glob("*.json"):
            sons.update(json.loads(f.read_text(encoding="utf-8")))
    except (OSError, ValueError):
        return 4
    if not audios or any(a not in sons for a in audios):
        return 4
    if not list((web / "polices").glob("*.woff2")):
        return 5

    from kotonoha.sauvegarde import Sauvegarde
    with tempfile.TemporaryDirectory() as d:
        s = Sauvegarde(Path(d))
        if not s.sauver(json.dumps({"v": 1, "nom": "クレマン"})) or json.loads(s.charger())["nom"] != "クレマン":
            return 6
        if s.sauver("pas du json") or json.loads(s.charger())["nom"] != "クレマン":
            return 7

    from kotonoha import mise_a_jour
    if mise_a_jour.version_tuple("1.10.0") <= mise_a_jour.version_tuple("1.9.3") or \
            not mise_a_jour.RE_WINDOWS.match("Kotonoha-Setup-1.2.3.exe") or \
            not mise_a_jour.RE_MAC.match("Kotonoha-1.2.3-mac.zip"):
        return 8
    # sans certificats racines, l'app ne peut pas joindre GitHub : aucune mise à jour ne serait détectée
    try:
        import certifi
        if not Path(certifi.where()).is_file() or not mise_a_jour.contexte_tls().cert_store_stats().get("x509_ca"):
            return 11
    except ImportError:
        return 11

    from kotonoha import serveur
    srv, port = serveur.demarrer(web)
    try:
        for chemin, attendu in (("index.html", "text/html"), ("js/main.js", "text/javascript"), ("data/contenu.json", "application/json")):
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/{chemin}", timeout=10) as r:
                r.read()
                if not r.headers.get("Content-Type", "").startswith(attendu):
                    return 9
    finally:
        srv.shutdown()

    try:
        import webview  # noqa: F401
        if sys.platform == "win32":
            from webview.platforms import winforms  # noqa: F401  (pythonnet + WebView2 embarqués)
        elif sys.platform == "darwin":
            from webview.platforms import cocoa  # noqa: F401  (pyobjc + WebKit de macOS embarqués)
    except Exception:
        return 10
    return 0


def lancer():
    import webview

    from kotonoha import mise_a_jour, serveur
    from kotonoha.api import Api

    mise_a_jour.nettoyer_anciens()
    srv, port = serveur.demarrer(dossier_web())
    api = Api()
    fenetre = webview.create_window(TITRE, f"http://127.0.0.1:{port}/index.html?pc=1", js_api=api,
                                    width=1280, height=860, min_size=(420, 560), background_color="#D6CAB0",
                                    text_select=True)
    api.attacher(fenetre)
    options = {"private_mode": False}
    from kotonoha.sauvegarde import dossier_donnees
    options["storage_path"] = str(dossier_donnees() / "navigateur")
    try:
        if sys.platform == "win32":
            webview.start(gui="edgechromium", **options)
        else:
            webview.start(**options)
    except Exception as e:
        if sys.platform == "win32":
            alerte("Kotonoha", "Le jeu a besoin de « Microsoft Edge WebView2 », présent sur Windows 10 et 11 à jour.\n\n"
                   "Installe-le depuis https://go.microsoft.com/fwlink/p/?LinkId=2124703 puis relance Kotonoha.\n\n"
                   f"Détail : {e}")
        else:
            alerte("Kotonoha", f"Impossible d'ouvrir la fenêtre du jeu.\n\nDétail : {e}")
    finally:
        srv.shutdown()


if __name__ == "__main__":
    if "--auto-test" in sys.argv:
        sys.exit(auto_test())
    if "--version" in sys.argv:
        print(__version__)
        sys.exit(0)
    lancer()
