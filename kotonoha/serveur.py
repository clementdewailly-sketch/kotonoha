"""Petit serveur local (127.0.0.1 uniquement) qui sert les fichiers du jeu à la fenêtre.

Les types MIME sont fixés ici : sous Windows, le registre associe parfois .js à text/plain,
ce qui empêcherait le navigateur intégré de charger les modules JavaScript.
"""
import functools
import http.server
import threading
from pathlib import Path

TYPES = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
    ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
}


class Gestionnaire(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPES}

    def log_message(self, *args):  # silencieux
        pass

    def list_directory(self, path):  # pas de liste de dossiers
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


def demarrer(dossier: Path) -> tuple[http.server.ThreadingHTTPServer, int]:
    serveur = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Gestionnaire, directory=str(dossier)))
    serveur.daemon_threads = True
    threading.Thread(target=serveur.serve_forever, daemon=True, name="serveur-jeu").start()
    return serveur, serveur.server_address[1]
