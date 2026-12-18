"""Vérifie l'appli PC (fenêtre pywebview) : le pont Python ↔ jeu, la sauvegarde dans un fichier.

Sous Linux : xvfb-run -a python tests/test_pc.py   (avec pip install "pywebview[qt]")
Sous Windows : python tests/test_pc.py
"""
import json
import os
import sys
import tempfile
import time
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE))
temp = tempfile.mkdtemp()
os.environ["XDG_DATA_HOME"] = temp
os.environ["APPDATA"] = temp

import webview  # noqa: E402

import main  # noqa: E402
from kotonoha import serveur  # noqa: E402
from kotonoha.api import Api  # noqa: E402
from kotonoha.sauvegarde import Sauvegarde  # noqa: E402

resultats = {}


def scenario(fenetre):
    for _ in range(100):
        time.sleep(0.3)
        try:
            if fenetre.evaluate_js("!!(window.__kotonoha && document.querySelector('.ecran'))"):
                break
        except Exception:
            pass
    resultats["pont"] = fenetre.evaluate_js("!!(window.pywebview && window.pywebview.api)")
    resultats["ecran"] = fenetre.evaluate_js("document.body.dataset.ecran")
    fenetre.evaluate_js("(async () => { const K = window.__kotonoha; K.E().nom = 'テスト'; K.E().introVue = true; "
                        "const m = await import(location.origin + '/js/etat.js'); await m.sauverMaintenant(); window.__fini = true; })()")
    time.sleep(1.5)
    f = Path(temp) / "Kotonoha" / "sauvegarde.json"
    resultats["fichier"] = f.is_file() and json.loads(f.read_text(encoding="utf-8")).get("nom") == "テスト"
    # nouvelle partie dans l'emplacement 2 : la partie « テスト » doit être rangée dans emplacements.json
    fenetre.evaluate_js("(async () => { const m = await import(location.origin + '/js/etat.js'); await m.nouvellePartie(2); })()")
    time.sleep(1.5)
    f2 = Path(temp) / "Kotonoha" / "emplacements.json"
    resultats["emplacements"] = (f2.is_file() and json.loads(f2.read_text(encoding="utf-8")).get("1", {}).get("nom") == "テスト"
                                 and json.loads(f.read_text(encoding="utf-8")).get("emplacement") == 2)
    resultats["version"] = fenetre.evaluate_js("window.pywebview.api.version().then(v => window.__v = v) && true")
    time.sleep(0.5)
    resultats["version"] = fenetre.evaluate_js("window.__v")
    fenetre.destroy()


srv, port = serveur.demarrer(main.dossier_web())
api = Api(Sauvegarde(Path(temp) / "Kotonoha"))
w = webview.create_window("test", f"http://127.0.0.1:{port}/index.html?pc=1", js_api=api)
api.attacher(w)
webview.start(scenario, w, private_mode=True)
print(resultats)
ok = resultats.get("pont") and resultats.get("fichier") and resultats.get("emplacements") and resultats.get("ecran") in ("intro", "titre")
sys.exit(0 if ok else 1)
