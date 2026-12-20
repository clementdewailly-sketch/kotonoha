// La « recette » d'un mot à plusieurs caractères, dans sa fiche : ses kanji (avec les notes du joueur)
// se mêlent pour donner le mot. Trois façons de le montrer, à choisir :
//   にじみ : des lavis d'encre qui se chevauchent ; le mot naît là où ils se mêlent
//   しずく : chaque kanji est une goutte de couleur qui coule dans un bol ; le mot est écrit dans le mélange
//   はんこ : chaque kanji est un sceau ; ils se pressent l'un contre l'autre et ne font plus qu'un sceau
import { D } from "./donnees.js";
import { E } from "./etat.js";
import { el } from "./ui.js";

export const STYLES_RECETTE = { nijimi: "にじみ", shizuku: "しずく", hanko: "はんこ" };
const KANJI = /[\u4e00-\u9fff々]/;
const TEINTES = ["var(--accent2)", "var(--accent)", "var(--or)", "#5c7a55", "#7a5c8a", "#3f7f86"];

// 行きます → 行 + きます ; 面積 → 面 + 積
export function unites(s) {
  const out = [];
  for (const c of s) {
    const k = KANJI.test(c);
    const der = out[out.length - 1];
    if (!k && der && !der.k) der.t += c;
    else out.push({ t: c, k });
  }
  return out;
}

export const aUneRecette = (m) => !!m && m.n !== "nombre" && unites(m.s).length >= 2 && unites(m.s).some((u) => u.k);

const premiereLigne = (n) => n?.trim().split(/\n/)[0] || "";

function piece(u, i, ouvrirKanji, classe) {
  const note = u.k ? premiereLigne(E.kanji[u.t]?.note) : "";
  const ok = u.k && E.kanji[u.t]?.ok;
  const p = el(`span.r-piece.${classe}${u.k ? "" : ".kana"}${ok ? ".ok" : ""}`, { style: { "--i": i, "--c": TEINTES[i % TEINTES.length] } },
    el("span.r-k", { lang: "ja" }, u.t),
    u.k ? el("span.r-note", {}, note || "？") : null);
  if (u.k) {
    p.setAttribute("role", "button");
    p.tabIndex = 0;
    p.addEventListener("click", (e) => { e.stopPropagation(); ouvrirKanji(u.t); });
    p.addEventListener("keydown", (e) => { if (e.key === "Enter") ouvrirKanji(u.t); });
  }
  return p;
}

function motFinal(id, m, classe) {
  const info = E.mots[id];
  return el(`span.r-mot.${classe}`, {},
    el("span.r-mot-jp", { lang: "ja", style: { fontSize: `${m.s.length <= 2 ? 2.1 : m.s.length === 3 ? 1.75 : 1.45}em` } }, m.s),
    info?.ok && info.note ? el("span.r-mot-note", {}, premiereLigne(info.note)) : null);
}

// Position des taches / gouttes, en em, autour d'un centre
function cercle(n, rayon) {
  if (n === 2) return [[-rayon, 0], [rayon, 0]];
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n + (n === 3 ? Math.PI : 0);
    return [Math.cos(a) * rayon * 1.12, Math.sin(a) * rayon];
  });
}

function nijimi(id, m, us, ouvrirKanji) {
  const n = us.length;
  const d = n <= 3 ? 8.4 : 6.6;
  const pos = cercle(n, n === 2 ? (m.s.length > 3 ? 3.4 : 2.9) : n === 3 ? 2.9 : 3.3);
  const h = n === 2 ? 10 : 15.6;
  const boite = el("div.recette.r-nijimi", { style: { height: `${h}em` } });
  us.forEach((u, i) => {
    const [x, y] = pos[i];
    const l = Math.hypot(x, y) || 1;
    const t = el("span.r-tache", { style: { "--x": `${x}em`, "--y": `${y}em`, "--d": `${d}em`, "--c": TEINTES[i % TEINTES.length], "--i": i,
      "--ox": `${(x / l) * 3}em`, "--oy": `${(y / l) * 3}em` } });
    boite.append(t);
    const lab = piece(u, i, ouvrirKanji, "r-etiquette");
    const loin = n === 2 ? 0.2 : 0.32;
    lab.style.setProperty("--x", `${x + (x / l) * d * loin}em`);
    lab.style.setProperty("--y", `${y + (y / l) * d * loin - (n === 2 ? 1.1 : 0)}em`);
    lab.style.setProperty("--ox", `${(x / l) * 3}em`);
    lab.style.setProperty("--oy", `${(y / l) * 3}em`);
    boite.append(lab);
  });
  const centre = motFinal(id, m, "r-centre");
  if (n === 2) centre.style.top = "calc(50% + 1.5em)";
  boite.append(centre);
  return boite;
}

function shizuku(id, m, us, ouvrirKanji) {
  const n = us.length;
  const pas = n <= 3 ? 5.4 : 4.4;
  const W = Math.max(15, (n - 1) * pas + 6), H = 15.5;
  const xs = us.map((_, i) => W / 2 + (i - (n - 1) / 2) * pas);
  const yGoutte = 2.4, yBol = 11.8;
  const boite = el("div.recette.r-shizuku", { style: { width: `${W}em`, height: `${H}em` } });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("r-filets");
  us.forEach((u, i) => {
    const x = xs[i], xb = W / 2 + (i - (n - 1) / 2) * 1.1;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M ${x} ${yGoutte + 2.6} C ${x} ${yGoutte + 5.6}, ${xb} ${yBol - 4.6}, ${xb} ${yBol - 1.7}`);
    p.setAttribute("pathLength", "1");
    p.style.setProperty("--c", TEINTES[i % TEINTES.length]);
    p.style.setProperty("--i", i);
    svg.append(p);
  });
  boite.append(svg);
  // le bol : les couleurs des kanji s'y mélangent
  const couleurs = us.filter((u) => u.k).map((_, i) => TEINTES[i % TEINTES.length]);
  const fond = couleurs.length > 1 ? `conic-gradient(from 90deg, ${[...couleurs, couleurs[0]].join(", ")})` : couleurs[0];
  boite.append(el("span.r-bol", { style: { "--x": `${W / 2}em`, "--y": `${yBol}em`, "--melange": fond } }));
  us.forEach((u, i) => {
    const g = piece(u, i, ouvrirKanji, "r-goutte");
    g.style.setProperty("--x", `${xs[i]}em`);
    g.style.setProperty("--y", `${yGoutte}em`);
    boite.append(g);
  });
  const mot = motFinal(id, m, "r-dans-bol");
  mot.style.setProperty("--x", `${W / 2}em`);
  mot.style.setProperty("--y", `${yBol}em`);
  boite.append(mot);
  return boite;
}

function hanko(id, m, us, ouvrirKanji) {
  const n = us.length;
  const boite = el("div.recette.r-hanko", { style: { "--n": n } });
  const sceau = el("span.r-sceau", {}, el(`span.r-sceau-jp${m.s.length > 3 ? ".long" : ""}`, { lang: "ja" }, m.s));
  const info = E.mots[id];
  boite.append(el("div.r-sceau-zone", {}, sceau, info?.ok && info.note ? el("span.r-mot-note", {}, premiereLigne(info.note)) : null));
  const rang = el("div.r-petits");
  us.forEach((u, i) => {
    const p = piece(u, i, ouvrirKanji, "r-petit");
    p.style.setProperty("--depart", `${((n - 1) / 2 - i) * 3.4}em`);
    p.style.setProperty("--rot", `${(i % 2 ? 4 : -5) + i}deg`);
    rang.append(p);
  });
  boite.append(rang);
  return boite;
}

export function recetteEl(id, style, ouvrirKanji) {
  const m = D.mots[id];
  const us = unites(m.s);
  const f = { nijimi, shizuku, hanko }[style] || nijimi;
  const r = f(id, m, us, ouvrirKanji);
  r.title = "Touche pour revoir le mélange";
  r.addEventListener("click", () => {
    r.classList.remove("joue");
    void r.offsetWidth;
    r.classList.add("joue");
  });
  requestAnimationFrame(() => r.classList.add("joue"));
  return r;
}
