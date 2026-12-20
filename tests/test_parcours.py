"""Parcours complet automatisé : joue toutes les lettres et résout toutes les énigmes comme un joueur.

    python -m http.server 8765 --directory web    (dans un autre terminal)
    python tests/test_parcours.py [--style moderne] [--captures dossier] [--mobile]

Échoue si une lettre ne peut pas être terminée ou si la page affiche une erreur JavaScript.
"""
import argparse
import asyncio
import json
import sys
from pathlib import Path

from playwright.async_api import async_playwright

RESOUDRE = (Path(__file__).parent / "resoudre.js").read_text(encoding="utf-8")


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:8765/index.html")
    ap.add_argument("--style", default="ancien")
    ap.add_argument("--palette", default=None)
    ap.add_argument("--captures", default=None)
    ap.add_argument("--mobile", action="store_true")
    ap.add_argument("--jusqua", default=None, help="s'arrêter après cette lettre")
    args = ap.parse_args()
    cap = Path(args.captures) if args.captures else None
    if cap:
        cap.mkdir(parents=True, exist_ok=True)

    async with async_playwright() as p:
        nav = await p.chromium.launch()
        vue = {"width": 390, "height": 844} if args.mobile else {"width": 1280, "height": 860}
        page = await nav.new_page(viewport=vue, reduced_motion="reduce", device_scale_factor=2 if args.mobile else 1)
        erreurs = []
        page.on("pageerror", lambda e: erreurs.append(f"pageerror: {e}"))
        page.on("console", lambda m: erreurs.append(f"console: {m.text}") if m.type == "error" and "favicon" not in m.text else None)
        await page.goto(args.url)
        await page.wait_for_function("window.__kotonoha && window.__kotonoha.D()")
        await page.evaluate("() => { window.__kotonohaTest = true; }")  # pas d'attente après chaque tampon
        palette = args.palette or {"ancien": "washi", "sakura": "haru", "moderne": "eki"}[args.style]
        await page.evaluate(f"""() => {{ const E = window.__kotonoha.E(); E.introVue = true;
            E.reglages.style = '{args.style}'; E.reglages.palette = '{palette}'; E.reglages.musique = 0; E.reglages.sons = 0; E.reglages.voix = 0; }}""")
        await page.evaluate("() => import('./js/decor.js').then(m => m.appliquerTheme())")
        ids = await page.evaluate("() => window.__kotonoha.D().chapitres.flatMap(c => c.messages.map(m => m.id))")
        chapitre_vu = set()
        for mid in ids:
            await page.evaluate(f"() => {{ document.querySelector('.ecran-fin')?.remove(); window.__kotonoha.aller('lettre', '{mid}'); }}")
            await page.wait_for_timeout(250)
            ouvert = await page.evaluate("() => !!document.querySelector('.ecran-lettre')")
            if not ouvert:
                print(f"ÉCHEC : la lettre {mid} ne s'ouvre pas")
                sys.exit(1)
            if cap and mid.split("_")[0] not in chapitre_vu:
                chapitre_vu.add(mid.split("_")[0])
                await page.screenshot(path=str(cap / f"{mid}.png"))
            for essai in range(60):
                fini = await page.evaluate(f"() => !!(window.__kotonoha.E().messages['{mid}'] || {{}}).fini")
                if fini:
                    break
                r = await page.evaluate(RESOUDRE, {"msgId": mid})
                if r.startswith(("tuile introuvable", "zone introuvable", "image introuvable", "type inconnu")):
                    print(f"ÉCHEC {mid} : {r}")
                    await page.screenshot(path="/tmp/echec.png", full_page=True)
                    sys.exit(1)
                await page.wait_for_timeout(260)
            else:
                print(f"ÉCHEC : lettre {mid} non terminée")
                await page.screenshot(path="/tmp/echec.png", full_page=True)
                sys.exit(1)
            if cap and mid in ("k1_07", "k1_15", "k5_11", "k6_13", "k9_13", "p11_13", "p13_08", "p16_08", "p17_09", "p18_09", "p19_07"):
                await page.screenshot(path=str(cap / f"{mid}-fin.png"), full_page=False)
            if mid == args.jusqua:
                break
        # chaque mini-jeu : cinq manches résolues d'affilée
        await page.evaluate("() => { document.querySelector('.ecran-fin')?.remove(); window.__kotonoha.aller('jeux'); }")
        await page.wait_for_timeout(300)
        nb_jeux = await page.evaluate("() => document.querySelectorAll('.carte-jeu').length")
        for i in range(nb_jeux):
            await page.evaluate("() => window.__kotonoha.aller('jeux')")
            await page.wait_for_timeout(200)
            ferme = await page.evaluate(f"() => document.querySelectorAll('.carte-jeu')[{i}].disabled")
            if ferme:
                print(f"ÉCHEC : mini-jeu {i} encore fermé à la fin du parcours")
                sys.exit(1)
            await page.evaluate(f"() => document.querySelectorAll('.carte-jeu')[{i}].click()")
            await page.wait_for_timeout(300)
            for _ in range(5):
                r = await page.evaluate(RESOUDRE, {"msgId": ""})
                if r.startswith(("tuile introuvable", "zone introuvable", "image introuvable", "type inconnu", "aucune")):
                    print(f"ÉCHEC mini-jeu {i} : {r}")
                    await page.screenshot(path="/tmp/echec.png", full_page=True)
                    sys.exit(1)
                await page.wait_for_timeout(300)
            serie = await page.evaluate("() => +document.querySelector('.compteur-serie span').textContent")
            if serie < 5:
                print(f"ÉCHEC mini-jeu {i} : série {serie} / 5")
                await page.screenshot(path="/tmp/echec.png", full_page=True)
                sys.exit(1)
            if cap:
                await page.screenshot(path=str(cap / f"jeu-{i}.png"))
        print(f"Mini-jeux : {nb_jeux} OK")
        etat = await page.evaluate("() => window.__kotonoha.E()")
        print(f"Lettres terminées : {sum(1 for m in etat['messages'].values() if m.get('fini'))} / {len(ids)}")
        print(f"Mots rencontrés : {sum(1 for m in etat['mots'].values() if m.get('vu'))} ; "
              f"kana : {sum(1 for k in etat['kana'].values() if k.get('vu'))} ; succès : {len(etat['succes'])}")
        if cap:
            for ecran in ("titre", "carte", "carnet", "kana", "revision", "jeux", "records", "reglages"):
                await page.evaluate(f"() => {{ document.querySelector('.ecran-fin')?.remove(); window.__kotonoha.aller('{ecran}'); }}")
                await page.wait_for_timeout(500)
                await page.screenshot(path=str(cap / f"ecran-{ecran}.png"))
            (cap / "etat.json").write_text(json.dumps(etat, ensure_ascii=False), encoding="utf-8")
        if erreurs:
            print("\n".join(erreurs))
            sys.exit(1)
        print("OK")
        await nav.close()


asyncio.run(main())
