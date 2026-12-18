// Mini-jeux générés (あそび) : formes, calcul, horloge, places, kana, mots. Rejouables à l'infini.
import { D } from "./donnees.js";
import { E, sauver, messageFini, motVu } from "./etat.js";
import { el, vider } from "./ui.js";
import { libelle } from "./texte.js";
import { rendreEnigme } from "./enigmes.js";
import { image } from "./images.js";
import { verifierSucces } from "./succes.js";

const pick = (r, t) => t[Math.floor(r() * t.length)];
const melangerR = (r, t) => {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const P = (...k) => ({ k });

const COULEURS = { red: "赤い", blue: "青い", white: "白い", black: "黒い", yellow: "黄色い" };
const FORMES = { circle: "丸", square: "四角", triangle: "三角" };
const TAILLES = { big: "大きい", small: "小さい" };

function formes(r) {
  for (let essai = 0; essai < 50; essai++) {
    const n = 4 + Math.floor(r() * 3);
    const scene = Array.from({ length: n }, () => [pick(r, Object.keys(FORMES)), pick(r, Object.keys(COULEURS)), pick(r, ["big", "big", "small"])]);
    const a = Math.floor(r() * n);
    const [f, c, t] = scene[a];
    const meme = (avecTaille) => scene.filter(([f2, c2, t2]) => f2 === f && c2 === c && (!avecTaille || t2 === t)).length;
    let q;
    if (meme(false) === 1) q = [COULEURS[c], FORMES[f]];
    else if (meme(true) === 1) q = [TAILLES[t], COULEURS[c], FORMES[f]];
    else continue;
    if (scene.map((s) => s.join()).filter((s, i, l) => l.indexOf(s) !== i).length > 1) continue;
    return { t: "toucher", q: P(...q, "を", "おして", "ください", "~。"), scene: scene.map((s) => s.join("/")), a };
  }
  return formes(r);
}

let NOMBRES = null;
function nombres() {
  if (NOMBRES) return NOMBRES;
  const val = (s) => {
    let n = 0, cur = 0;
    for (const c of s) {
      if (c === "百") { n += (cur || 1) * 100; cur = 0; } else if (c === "十") { n += (cur || 1) * 10; cur = 0; } else cur = "〇一二三四五六七八九".indexOf(c);
    }
    return n + cur;
  };
  NOMBRES = {};
  for (const [id, m] of Object.entries(D.mots)) if (/^[一二三四五六七八九十百]+$/.test(m.s)) NOMBRES[val(m.s)] = id;
  return NOMBRES;
}

function calcul(r) {
  const N = nombres();
  const dispo = Object.keys(N).map(Number);
  for (let essai = 0; essai < 200; essai++) {
    const op = pick(r, messageFini("m1_8") ? ["たす", "ひく", "かける"] : ["たす", "ひく"]);
    const a = pick(r, dispo.filter((x) => x <= (op === "かける" ? 10 : 30)));
    const b = pick(r, dispo.filter((x) => x <= (op === "かける" ? 10 : 20)));
    const res = op === "たす" ? a + b : op === "ひく" ? a - b : a * b;
    if (!N[res] || res <= 0) continue;
    const faux = melangerR(r, dispo.filter((x) => x !== res && Math.abs(x - res) <= Math.max(3, res * 0.4))).slice(0, 2);
    if (faux.length < 2) continue;
    const opts = melangerR(r, [res, ...faux]);
    return { t: "choix", q: P(N[a], op, N[b], "は", "~？"), opts: opts.map((x) => P(N[x])), a: opts.indexOf(res) };
  }
  return { t: "choix", q: P("一", "たす", "一", "は", "~？"), opts: [P("二"), P("三")], a: 0 };
}

const HEURES = ["", "一時", "二時", "三時", "四時", "五時", "六時", "七時", "八時", "九時", "十時", "十一時", "十二時"];
function horloge(r) {
  const h = 1 + Math.floor(r() * 12);
  const demi = messageFini("m5_2") && r() < 0.4;
  const m = demi ? 30 : 0;
  const tok = demi ? [HEURES[h], "半"] : [HEURES[h]];
  if (r() < 0.5) return { t: "horloge", q: P("とけい", "を", ...tok, "に", "して", "ください", "~。"), a: [h, m] };
  const autres = melangerR(r, [...Array(12).keys()].map((x) => x + 1).filter((x) => x !== h)).slice(0, 2);
  const opts = melangerR(r, [h, ...autres]);
  return { t: "choix", q: P("いま", "何時", "です", "か", "~。"), img: `horloge:${h}:${m}`, opts: opts.map((x) => P(HEURES[x], ...(demi ? ["半"] : []), "です", "~。")), a: opts.indexOf(h) };
}

function places(r) {
  const objets = { apple: "りんご", cat: "ねこ", dog: "いぬ" };
  const refs = { box: "はこ", desk: "つくえ", chair: "いす" };
  const rels = { on: "上", under: "下", in: "中", left: "左", right: "右" };
  const o = pick(r, Object.keys(objets));
  const ref = pick(r, Object.keys(refs));
  const rel = pick(r, Object.keys(rels).filter((k) => k !== "in" || ref === "box"));
  return { t: "placer", q: P(objets[o], "を", refs[ref], "の", rels[rel], "に", "おいて", "ください", "~。"), objet: o, ref, a: rel };
}

function kanaConnus() {
  return Object.keys(E.kana).filter((k) => E.kana[k].vu && D.kana[k]?.a);
}
function kana(r) {
  const connus = kanaConnus();
  const pool = connus.length >= 4 ? connus : Object.keys(D.kana).filter((k) => D.kana[k].a && /[ぁ-ん]/.test(k));
  const son = pick(r, pool);
  const opts = melangerR(r, [son, ...melangerR(r, pool.filter((k) => k !== son)).slice(0, 3)]);
  return { t: "ecoute", son, opts, a: opts.indexOf(son) };
}

function motsImages() {
  return Object.keys(D.mots).filter((id) => motVu(id) && D.mots[id].img && D.mots[id].img.startsWith("icone:") && D.mots[id].n === "nom");
}
function mots(r) {
  const pool = motsImages();
  const id = pick(r, pool);
  const opts = melangerR(r, [id, ...melangerR(r, pool.filter((x) => x !== id && D.mots[x].img !== D.mots[id].img)).slice(0, 2)]);
  return { t: "choix", q: P(id, "は", "どれ", "です", "か", "~。"), opts: opts.map((x) => ({ img: D.mots[x].img })), a: opts.indexOf(id) };
}

const GENERATEURS = { formes, calcul, horloge, places, kana, mots };

export function genererManche(genre, r) {
  const e = (GENERATEURS[genre] || formes)(r);
  window.__kotonohaManche = e; // utilisé par les tests automatiques
  return e;
}

export const JEUX = [
  { id: "calcul", jp: "かず", fr: "Calcul", img: "somme:2,3", ouvert: () => messageFini("m1_5") },
  { id: "mots", jp: "ことば", fr: "Mots et images", img: "icone:apple", ouvert: () => motsImages().length >= 6 },
  { id: "formes", jp: "いろ と かたち", fr: "Couleurs et formes", img: "groupe:circle/red,triangle/blue", ouvert: () => messageFini("m3_3") },
  { id: "places", jp: "ばしょ", fr: "Placer les objets", img: "icone:box", ouvert: () => messageFini("m4_2") },
  { id: "horloge", jp: "とけい", fr: "L'heure", img: "horloge:3:30", ouvert: () => messageFini("m5_2") },
  { id: "kana", jp: "五十音", fr: "Écouter les kana", img: "mores:あいう", ouvert: () => kanaConnus().length >= 10 },
];

// Écran あそび : série de manches, le record est gardé
export function ecranJeux(app) {
  const liste = el("div.liste-jeux");
  for (const j of JEUX) {
    const ouvert = j.ouvert();
    liste.append(el(`button.carte-jeu${ouvert ? "" : ".ferme"}`, { disabled: !ouvert, onclick: () => partie(app, j) },
      el("span.carte-jeu-image", { html: ouvert ? image(j.img) : "" }, ouvert ? null : el("span.cadenas", {}, "🔒")),
      el("strong", { lang: "ja" }, j.jp), E.reglages.aideFr ? el("small", {}, j.fr) : null,
      ouvert && E.jeux[j.id]?.record ? el("span.record", {}, `★ ${E.jeux[j.id].record}`) : null));
  }
  app.append(el("section.ecran.ecran-jeux", {}, el("h1", {}, libelle("あそび", "jeux")), liste));
}

function partie(app, j) {
  vider(app);
  const r = Math.random;
  let serie = 0;
  const etat = (E.jeux[j.id] ||= { record: 0, parties: 0 });
  etat.parties++;
  const compteur = el("div.compteur-serie");
  const scene = el("div.scene-jeu");
  const maj = () => { compteur.replaceChildren(el("span", {}, `${serie}`), el("small", {}, `★ ${etat.record}`)); };
  const suivante = () => {
    maj();
    vider(scene);
    scene.append(rendreEnigme(genererManche(j.id, r), {
      auto: true,
      surFaute: () => { serie = 0; maj(); },
      surReussite: () => {
        serie++;
        if (serie > etat.record) etat.record = serie;
        sauver();
        verifierSucces();
        suivante();
      },
    }));
  };
  app.append(el("section.ecran.partie-jeu", {},
    el("div.barre-jeu", {}, el("button.bouton.discret", { onclick: () => { vider(app); ecranJeux(app); } }, "← ", libelle("もどる", "retour")), el("strong", { lang: "ja" }, j.jp), compteur),
    scene));
  suivante();
}
