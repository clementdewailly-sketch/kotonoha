// La « recette » d'un mot à plusieurs caractères, dans sa fiche : chaque kanji est un petit sceau (avec la note
// du joueur) ; ils se rapprochent, un éclat de lumière les transforme en un seul sceau, le mot, puis les petits
// sceaux reviennent se ranger dessous.
import { D } from "./donnees.js";
import { E } from "./etat.js";
import { el } from "./ui.js";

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

function hanko(id, m, us, ouvrirKanji) {
  const n = us.length;
  const boite = el("div.recette.r-hanko", { style: { "--n": n } });
  const sceau = el("span.r-sceau", {}, el(`span.r-sceau-jp${m.s.length > 3 ? ".long" : ""}`, { lang: "ja" }, m.s));
  const info = E.mots[id];
  boite.append(el("div.r-sceau-zone", {}, el("span.r-lumiere", { "aria-hidden": "true" }), sceau, info?.ok && info.note ? el("span.r-mot-note", {}, premiereLigne(info.note)) : null));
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

export function recetteEl(id, ouvrirKanji) {
  const m = D.mots[id];
  const r = hanko(id, m, unites(m.s), ouvrirKanji);
  r.title = "Touche pour revoir le mélange";
  r.addEventListener("click", () => {
    r.classList.remove("joue");
    void r.offsetWidth;
    r.classList.add("joue");
  });
  requestAnimationFrame(() => r.classList.add("joue"));
  return r;
}
