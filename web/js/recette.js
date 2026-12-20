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

export const aUneRecette = (m) => !!m && m.n !== "nombre" && m.s.length >= 2 && unites(m.s).some((u) => u.k);

const premiereLigne = (n) => n?.trim().split(/\n/)[0] || "";
// la note d'un caractère : celle de sa fiche (kanji ou kana), sinon celle du mot du même nom déjà rencontré
// (円 noté « cercle » comme mot compte aussi pour le kanji 円)
const motSeul = (c) => (D.mots[c] && E.mots[c]?.note ? c : null);
const infoDe = (u) => {
  const propre = u.k ? E.kanji[u.t] : E.kana?.[u.t];
  if (propre?.note) return propre;
  const m = motSeul(u.t);
  return m ? E.mots[m] : propre;
};

function majPiece(p) {
  const u = { t: p.dataset.c, k: p.dataset.kanji === "1" };
  const info = infoDe(u);
  p.classList.toggle("ok", !!info?.ok);
  p.querySelector(".r-note").textContent = premiereLigne(info?.note) || "？";
}

// après une note écrite dans la fiche d'un kanji ou d'un kana : les petits sceaux se mettent à jour
export function rafraichirRecettes() {
  document.querySelectorAll(".r-petit[data-c]").forEach(majPiece);
}

function piece(u, i, actions) {
  const p = el(`span.r-piece.r-petit${u.k ? "" : ".kana"}`,
    { dataset: { c: u.t, kanji: u.k ? "1" : "0" }, role: "button", tabindex: "0", style: { "--i": i, "--c": TEINTES[i % TEINTES.length] } },
    el("span.r-k", { lang: "ja" }, u.t),
    el("span.r-note", {}));
  majPiece(p);
  // la fiche qui porte la note affichée : celle du caractère, ou celle du mot du même nom
  const ouvrir = () => {
    const propre = u.k ? E.kanji[u.t] : E.kana?.[u.t];
    if (!propre?.note && motSeul(u.t)) actions.ouvrirMot(u.t);
    else (u.k ? actions.ouvrirKanji : actions.ouvrirKana)(u.t);
  };
  p.addEventListener("click", (e) => { e.stopPropagation(); ouvrir(); });
  p.addEventListener("keydown", (e) => { if (e.key === "Enter") ouvrir(); });
  return p;
}

function hanko(id, m, us, actions) {
  const n = us.length;
  const boite = el("div.recette.r-hanko", { style: { "--n": n } });
  // toucher le grand sceau : écrire (ou corriger) la note du mot lui-même
  const sceau = el("span.r-sceau", { role: "button", tabindex: "0", title: "Écrire ce que veut dire le mot",
    onclick: (e) => { e.stopPropagation(); actions.ecrireMot(); } },
  el(`span.r-sceau-jp${m.s.length > 3 ? ".long" : ""}`, { lang: "ja" }, m.s));
  const info = E.mots[id];
  boite.append(el("div.r-sceau-zone", {}, el("span.r-lumiere", { "aria-hidden": "true" }), sceau, info?.ok && info.note ? el("span.r-mot-note", {}, premiereLigne(info.note)) : null));
  const rang = el("div.r-petits");
  const pas = n > 4 ? 2.6 : 3.4;
  us.forEach((u, i) => {
    const p = piece(u, i, actions);
    p.style.setProperty("--depart", `${((n - 1) / 2 - i) * pas}em`);
    p.style.setProperty("--rot", `${(i % 2 ? 4 : -5) + i}deg`);
    rang.append(p);
  });
  boite.append(rang);
  return boite;
}

// actions : { ouvrirKanji(k), ouvrirKana(k), ecrireMot() }
export function recetteEl(id, actions) {
  const m = D.mots[id];
  const r = hanko(id, m, unites(m.s), actions);
  const jouer = () => {
    r.classList.remove("joue");
    void r.offsetWidth;
    r.classList.add("joue");
  };
  // revoir l'animation : seulement avec ce bouton (le reste se touche pour écrire ses notes)
  r.append(el("button.r-rejouer", { "aria-label": "Revoir l'animation", title: "Revoir l'animation", onclick: (e) => { e.stopPropagation(); jouer(); } }, "↻"));
  requestAnimationFrame(jouer);
  return r;
}
