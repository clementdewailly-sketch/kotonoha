"""Fonctions Python appelées par le jeu (window.pywebview.api.*)."""
import json
import threading
import webbrowser
from pathlib import Path

from . import __version__, mise_a_jour
from .sauvegarde import Sauvegarde, TAILLE_MAX


def _dialogue(genre):
    import webview
    if hasattr(webview, "FileDialog"):  # pywebview 5.3 et plus
        return getattr(webview.FileDialog, genre)
    return getattr(webview, f"{genre}_DIALOG")


class Api:
    def __init__(self, sauvegarde: Sauvegarde | None = None):
        self._sauvegarde = sauvegarde or Sauvegarde()
        self._fenetre = None
        self._maj = None
        self._verrou = threading.Lock()

    def attacher(self, fenetre):
        self._fenetre = fenetre

    # ---------------------------------------------------------------- événements vers le jeu
    def _evenement(self, type_, donnees):
        if self._fenetre:
            try:
                self._fenetre.evaluate_js(f"window.kotonohaEvenement({json.dumps(type_)}, {json.dumps(donnees)})")
            except Exception:
                pass

    # ---------------------------------------------------------------- sauvegarde
    def charger(self):
        return self._sauvegarde.charger()

    def sauver(self, texte):
        with self._verrou:
            return self._sauvegarde.sauver(texte)

    def charger_emplacements(self):
        return self._sauvegarde.charger_emplacements()

    def sauver_emplacements(self, texte):
        with self._verrou:
            return self._sauvegarde.sauver_emplacements(texte)

    def exporter(self, texte, nom):
        chemin = self._fenetre.create_file_dialog(_dialogue("SAVE"), save_filename=Path(str(nom)).name)
        if not chemin:
            return False
        chemin = chemin[0] if isinstance(chemin, (list, tuple)) else chemin
        Path(chemin).write_text(texte, encoding="utf-8-sig" if str(nom).endswith(".csv") else "utf-8")
        return True

    def importer(self):
        chemins = self._fenetre.create_file_dialog(_dialogue("OPEN"), file_types=("Sauvegarde Kotonoha (*.json)", "Tous les fichiers (*.*)"))
        if not chemins:
            return None
        f = Path(chemins[0])
        if f.stat().st_size > TAILLE_MAX:
            return None
        texte = f.read_text(encoding="utf-8-sig")
        json.loads(texte)
        return texte

    # ---------------------------------------------------------------- application
    def version(self):
        return __version__

    def ouvrir_lien(self, url):
        if isinstance(url, str) and url.startswith("https://github.com/clementdewailly-sketch/"):
            webbrowser.open(url)

    def plein_ecran(self):
        if self._fenetre:
            self._fenetre.toggle_fullscreen()

    def quitter(self):
        if self._fenetre:
            self._fenetre.destroy()

    # ---------------------------------------------------------------- mises à jour
    def verifier_maj(self, manuel=False):
        def travail():
            if not mise_a_jour.est_installee() and not manuel:
                return
            try:
                info = mise_a_jour.verifier()
                if info:
                    self._maj = info
                    self._evenement("maj", {"etat": "disponible", "version": info["version"], "notes": info["notes"]})
                else:
                    self._evenement("maj", {"etat": "a_jour", "manuel": bool(manuel)})
            except Exception as e:  # hors ligne, GitHub indisponible… : jamais bloquant
                self._evenement("maj", {"etat": "erreur", "message": str(e), "manuel": bool(manuel)})
        threading.Thread(target=travail, daemon=True, name="verif-maj").start()

    def installer_maj(self):
        if not self._maj:
            return False
        if not mise_a_jour.est_installee():
            self._evenement("maj", {"etat": "echec", "message": "les mises à jour ne s'installent que dans l'appli installée"})
            return False

        def travail():
            try:
                chemin = mise_a_jour.telecharger(self._maj, lambda p: self._evenement("maj", {"etat": "progression", "pourcent": p}))
                mise_a_jour.lancer_installation(chemin)
                self.quitter()
            except Exception as e:
                self._evenement("maj", {"etat": "echec", "message": str(e)})
        threading.Thread(target=travail, daemon=True, name="installer-maj").start()
        return True
