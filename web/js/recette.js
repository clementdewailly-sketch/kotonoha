// La « recette » d'un mot à plusieurs caractères, dans sa fiche : chaque kanji est un petit sceau (avec la note
// du joueur) ; ils se rapprochent, un éclat de lumière les transforme en un seul sceau, le mot, puis les petits
// sceaux reviennent se ranger dessous.
import { D } from "./donnees.js";
import { E } from "./etat.js";
import { el } from "./ui.js";

const KANJI = /[\u4e00-\u9fff々]/;
const TEINTES = ["var(--accent2)", "var(--accent)", "var(--or)", "#5c7a55", "#7a5c8a", "#3f7f86"];

// 面積 → 面 + 積 ; 行きます → 行 + き + ま + す : chaque caractère est un petit sceau qu'on peut annoter
export function unites(s) {
  return [...s].map((c) => ({ t: c, k: KANJI.test(c) }));
}

// tout mot de plusieurs caractères japonais : kanji, hiragana ou katakana (面積, 二日, ありがとう, オレンジ…)
const JAPONAIS = /^[\u3040-\u30ff\u4e00-\u9fff々ー]+$/;
export const aUneRecette = (m) => !!m && [...m.s].length >= 2 && JAPONAIS.test(m.s);

const premiereLigne = (n) => n?.trim().split(/\n/)[0] || "";

// la note d'un caractère : celle de sa fiche (kanji ou kana), sinon celle du mot du même nom déjà rencontré
// (円 noté « cercle » comme mot compte aussi pour le kanji 円)
const motSeul = (c) => (D.mots[c] && E.mots[c]?.note ? c : null);
const propreDe = (u) => (u.k ? E.kanji[u.t] : E.kana?.[u.t]);

function majPiece(p) {
  const info = p._info();
  p.classList.toggle("ok", !!info?.ok);
  p.querySelector(".r-note").textContent = premiereLigne(info?.note) || "？";
}

// après une note écrite dans une fiche : les petits sceaux et la note du grand se mettent à jour
export function rafraichirRecettes() {
  document.querySelectorAll(".r-petit").forEach((p) => p._info && majPiece(p));
  document.querySelectorAll(".r-sceau-zone").forEach((z) => z._majNote?.());
}

// pieces : [{ t, kana, info(), ouvrir() }] ; noteMot() : la note du grand sceau (si trouvée)
function hanko(surface, pieces, noteMot, ecrireMot) {
  const n = pieces.length;
  const boite = el("div.recette.r-hanko", { style: { "--n": n } });
  // toucher le grand sceau : écrire (ou corriger) la note du mot lui-même
  const sceau = el("span.r-sceau", { role: "button", tabindex: "0", title: "Écrire ce que veut dire le mot",
    onclick: (e) => { e.stopPropagation(); ecrireMot(); } },
  el(`span.r-sceau-jp${surface.length > 3 ? ".long" : ""}`, { lang: "ja" }, surface));
  const note = el("span.r-mot-note");
  const zone = el("div.r-sceau-zone", {}, el("span.r-lumiere", { "aria-hidden": "true" }), sceau, note);
  zone._majNote = () => { note.textContent = noteMot() || ""; note.hidden = !noteMot(); };
  zone._majNote();
  boite.append(zone);
  const rang = el("div.r-petits");
  const pas = n > 4 ? 2.6 : 3.4;
  pieces.forEach((u, i) => {
    const p = el(`span.r-piece.r-petit${u.kana ? ".kana" : ""}`,
      { role: "button", tabindex: "0", style: { "--i": i, "--c": TEINTES[i % TEINTES.length] } },
      el("span.r-k", { lang: "ja" }, u.t), el("span.r-note"));
    p._info = u.info;
    majPiece(p);
    p.addEventListener("click", (e) => { e.stopPropagation(); u.ouvrir(); });
    p.addEventListener("keydown", (e) => { if (e.key === "Enter") u.ouvrir(); });
    p.style.setProperty("--depart", `${((n - 1) / 2 - i) * pas}em`);
    p.style.setProperty("--rot", `${(i % 2 ? 4 : -5) + i}deg`);
    rang.append(p);
  });
  boite.append(rang);
  return animer(boite);
}

function animer(r) {
  const jouer = () => {
    r.classList.remove("joue");
    void r.offsetWidth;
    r.classList.add("joue");
  };
  // revoir l'animation : seulement avec ce bouton (le reste se touche pour écrire ses notes)
  r.append(el("button.r-rejouer", { "aria-label": "Revoir l'animation", title: "Revoir l'animation", onclick: (e) => { e.stopPropagation(); jouer(); } }, "↻"));
  // l'animation part quand le dessin arrive à l'écran (souvent plus bas dans la fiche), pas avant
  r.classList.add("attente");
  const obs = new IntersectionObserver((entrees) => {
    if (!entrees.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    r.classList.remove("attente");
    jouer();
  }, { threshold: 0.6 });
  requestAnimationFrame(() => obs.observe(r));
  return r;
}

// Un mot : chaque caractère est un petit sceau.  actions : { ouvrirKanji, ouvrirKana, ouvrirMot, ecrireMot }
export function recetteEl(id, actions) {
  const m = D.mots[id];
  const pieces = unites(m.s).map((u) => ({
    t: u.t,
    kana: !u.k,
    info: () => (propreDe(u)?.note ? propreDe(u) : motSeul(u.t) ? E.mots[u.t] : propreDe(u)),
    // la fiche qui porte la note affichée : celle du caractère, ou celle du mot du même nom
    ouvrir: () => (!propreDe(u)?.note && motSeul(u.t) ? actions.ouvrirMot(u.t) : (u.k ? actions.ouvrirKanji : actions.ouvrirKana)(u.t)),
  }));
  const noteMot = () => (E.mots[id]?.ok ? premiereLigne(E.mots[id].note) : "");
  return hanko(m.s, pieces, noteMot, actions.ecrireMot);
}

// Un nombre (三百六十五) : chaque petit bloc est un sceau, le grand sceau est le nombre entier
export function recetteNombre(bloc, ids, { ouvrirMot, ecrireMot }) {
  const pieces = ids.map((id) => ({ t: D.mots[id].s, kana: false, info: () => E.mots[id], ouvrir: () => ouvrirMot(id) }));
  const noteMot = () => (E.blocs?.[bloc]?.ok ? premiereLigne(E.blocs[bloc].note) : "");
  return hanko(bloc, pieces, noteMot, ecrireMot);
}
