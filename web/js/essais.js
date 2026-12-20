// Aperçu seulement (APERCU = true) : un bouton pour ouvrir tout de suite des exemples à comparer.
import { D } from "./donnees.js";
import { E, sauver } from "./etat.js";
import { el, ouvrirFenetre } from "./ui.js";
import { ficheMot } from "./fiche.js";

const MOTS = ["面積", "正方形", "円周率", "直角", "時計", "長方形", "行きます", "平行四辺形"];
const NOMBRES = ["十一", "三十五", "三百六十五"];
const EXEMPLES_KANJI = { 面: "surface", 積: "accumuler", 正: "juste", 方: "côté", 形: "forme", 円: "cercle", 周: "tour",
  直: "droit", 角: "angle", 時: "heure", 行: "aller", 長: "long", 十: "10", 一: "1", 三: "3", 五: "5" };

export function boutonEssais() {
  const b = el("button.bouton-essais", { onclick: ouvrir }, "試 essais");
  document.body.append(b);
}

function ouvrir() {
  // quelques notes d'exemple, pour voir à quoi ressemblent les recettes (seulement là où tu n'as rien écrit)
  for (const [k, n] of Object.entries(EXEMPLES_KANJI)) {
    if (D.kanji[k] && !E.kanji[k]?.note) E.kanji[k] = { ...(E.kanji[k] || {}), note: n, ok: false };
    if (D.mots[k] && !E.mots[k]?.note) E.mots[k] = { ...(E.mots[k] || {}), vu: 1, note: n, ok: true };
  }
  sauver();
  const corps = el("div.fiche",
    {},
    el("h3", {}, "Mots à plusieurs kanji"),
    el("p.aide-essais", {}, "Ouvre un mot : la recette est en bas de sa fiche. Les boutons にじみ / しずく / はんこ changent l'affichage ; touche le dessin pour revoir l'animation."),
    el("div.puces", {}, MOTS.filter((m) => D.mots[m]).map((m) => el("button.puce", { lang: "ja", onclick: () => ficheMot(m) }, m))),
    el("h3", {}, "Nombres (un seul mot, fiche en petits blocs)"),
    el("div.puces", {}, NOMBRES.map((n) => el("button.puce", { lang: "ja", onclick: () => ficheMot([...n][0], { nombre: n, ids: [...n] }) }, n))));
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
}
