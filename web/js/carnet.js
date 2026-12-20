// ノート : le carnet du joueur (mots, kanji), recherche dans ses propres notes, export pour Anki.
import { D, parId, KANJI_RE } from "./donnees.js";
import { E, motsVus } from "./etat.js";
import { el, vider } from "./ui.js";
import { libelle, rubyMot } from "./texte.js";
import { ficheMot, ficheKanji, brancherChangement } from "./fiche.js";
import * as P from "./plateforme.js";

let filtre = "tout";
let recherche = "";
let onglet = "mots";

function rangDe(id) {
  const ch = D.mots[id].ch;
  return ch && parId[ch] ? parId[ch].index : 9999;
}

export function ecranCarnet(app) {
  const ecran = el("section.ecran.ecran-carnet");
  const zone = el("div");
  const redessiner = () => { vider(zone); onglet === "mots" ? listeMots(zone) : listeKanji(zone); };
  brancherChangement(() => {});
  const champ = el("input.recherche", { type: "search", placeholder: "さがす…", value: recherche, oninput: (e) => { recherche = e.target.value; redessiner(); } });
  const onglets = el("div.onglets", {},
    el(`button.onglet${onglet === "mots" ? ".actif" : ""}`, { onclick: () => { onglet = "mots"; vider(app); ecranCarnet(app); } }, libelle("ことば", "mots")),
    el(`button.onglet${onglet === "kanji" ? ".actif" : ""}`, { onclick: () => { onglet = "kanji"; vider(app); ecranCarnet(app); } }, libelle("漢字", "kanji")));
  const filtres = el("div.filtres", {}, [["tout", "ぜんぶ", "tout"], ["sans", "メモ", "sans note", "✗"], ["notes", "メモ", "avec note"], ["ok", "正", "validés"], ["nombres", "かず", "nombres"]].map(([k, jp, fr, prefixe]) =>
    el(`button.filtre${filtre === k ? ".actif" : ""}`, { onclick: () => { filtre = k; vider(app); ecranCarnet(app); } }, prefixe ? el("span", {}, prefixe) : null, D.mots[jp] ? libelle(jp, fr) : el("span", { lang: "ja" }, jp, E.reglages.aideFr ? el("small.fr", {}, fr) : null))));
  const exporter = el("button.bouton.discret", { onclick: exporterAnki, title: "Exporter le carnet (CSV, compatible Anki)" }, "⇩ CSV");
  ecran.append(el("header.carnet-tete", {}, el("h1", {}, libelle("ノート", "carnet")), exporter), onglets, el("div.carnet-outils", {}, champ, filtres), zone);
  app.append(ecran);
  redessiner();
  brancherChangement(() => redessiner());
}

function garde(info) {
  if (filtre === "nombres") return true;
  if (filtre === "sans") return !info.note;
  if (filtre === "notes") return !!info.note;
  if (filtre === "ok") return !!info.ok;
  return true;
}

function listeMots(zone) {
  const q = recherche.trim().toLowerCase();
  const ids = motsVus()
    .filter((id) => D.mots[id].n !== "ui" || E.mots[id].note)
    // les nombres ont leur propre filtre ; les compteurs (分、か月、本…) y sont aussi, en plus de la liste principale
    .filter((id) => (filtre === "nombres" ? D.mots[id].n === "nombre" || D.mots[id].cp : D.mots[id].n !== "nombre"))
    .filter((id) => garde(E.mots[id]))
    .filter((id) => !q || D.mots[id].s.includes(q) || D.mots[id].r.includes(q) || (E.mots[id].note || "").toLowerCase().includes(q))
    .sort((a, b) => rangDe(a) - rangDe(b));
  if (!ids.length) {
    zone.append(el("p.vide", {}, E.reglages.aideFr ? "Rien ici pour l'instant. Les mots apparaissent dès que tu les rencontres dans une lettre." : "・・・"));
    return;
  }
  const grille = el("div.grille-mots");
  for (const id of ids) {
    const info = E.mots[id];
    grille.append(el(`button.carte-mot${info.ok ? ".valide" : ""}${info.note ? "" : ".sans-note"}`, { onclick: () => ficheMot(id) },
      el("span.carte-mot-jp", { lang: "ja" }, rubyMot(id)),
      el("span.carte-mot-note", {}, info.note || "…"),
      info.ok ? el("span.mini-sceau", {}, "正") : null));
  }
  zone.append(el("p.compte", {}, `${ids.length}`), grille);
}

function listeKanji(zone) {
  const vus = new Set();
  motsVus().forEach((id) => [...D.mots[id].s].forEach((c) => KANJI_RE.test(c) && D.kanji[c] && vus.add(c)));
  const q = recherche.trim().toLowerCase();
  const liste = [...vus].filter((k) => garde(E.kanji[k] || {})).filter((k) => !q || k.includes(q) || (E.kanji[k]?.note || "").toLowerCase().includes(q));
  const grille = el("div.grille-kanji");
  for (const k of liste) {
    const info = E.kanji[k] || {};
    grille.append(el(`button.carte-kanji${info.ok ? ".valide" : ""}`, { lang: "ja", onclick: () => ficheKanji(k) },
      el("span.k", {}, k), el("small", {}, info.note || "…"), info.ok ? el("span.mini-sceau", {}, "正") : null));
  }
  zone.append(el("p.compte", {}, `${liste.length}`), grille);
}

function exporterAnki() {
  const lignes = [["japonais", "lecture", "ma note", "validé"]];
  for (const id of motsVus()) {
    const m = D.mots[id], info = E.mots[id];
    if (!info.note) continue;
    lignes.push([m.s, m.r, info.note.replace(/\n/g, " "), info.ok ? "oui" : "non"]);
  }
  const csv = lignes.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  P.exporter(null, "kotonoha-carnet.csv", "\ufeff" + csv, "text/csv");
}
