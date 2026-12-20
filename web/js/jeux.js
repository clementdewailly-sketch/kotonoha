// Mini-jeux générés (あそび) : formes, calcul, horloge, places, kana, mots. Rejouables à l'infini.
import { D, jeton, existeJeton, repere } from "./donnees.js";
import { E, sauver, messageFini } from "./etat.js";
import { el, vider } from "./ui.js";
import { libelle } from "./texte.js";
import { rendreEnigme } from "./enigmes.js";
import { image } from "./images.js";
import { verifierSucces } from "./succes.js";
import { ecrireNombre, lireNombre } from "./nombres.js";

const pick = (r, t) => t[Math.floor(r() * t.length)];
const melangerR = (r, t) => {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const P = (...k) => ({ k });

// nombres : un mot (三) ou un groupe de mots (#十二 = 十 + 二)
const nb = (n) => jeton(ecrireNombre(n));
const existe = existeJeton;

// calcul : la réponse se compose au clavier de nombres
function calcul(r) {
  const petits = [...Array(20).keys()].map((x) => x + 1).filter((x) => existe(ecrireNombre(x)));
  const ops = ["たす", "ひく"];
  if (messageFini(repere("multiplication"))) ops.push("かける");
  if (messageFini(repere("division"))) ops.push("わる");
  for (let essai = 0; essai < 200; essai++) {
    const op = pick(r, ops);
    let a = pick(r, petits), b = pick(r, petits.filter((x) => x <= 12));
    if (op === "ひく" && a < b) [a, b] = [b, a];
    if (op === "わる") { if (a % b) continue; }
    const res = op === "たす" ? a + b : op === "ひく" ? a - b : op === "かける" ? a * b : a / b;
    if (res < 0 || res > 999) continue;
    return { t: "nombre", q: P(nb(a), op, nb(b), "は", "何", "です", "か", "~。"), a: res };
  }
  return { t: "nombre", q: P("一", "たす", "一", "は", "~？"), a: 2 };
}

// unités : conversions (秒・分・時間・日・週間・キロ・年)
const UNITES = [
  ["分", "何秒", 60, 5], ["時間", "何分", 60, 4], ["日", "何時間", 24, 3], ["週間", "何日", 7, 4],
  ["キロ", "何グラム", 1000, 5], ["年", "何か月", 12, 5],
];
function unites(r) {
  for (let essai = 0; essai < 50; essai++) {
    const [u, q, facteur, max] = pick(r, UNITES);
    const n = 1 + Math.floor(r() * max);
    const mot = ecrireNombre(n) + u;
    if (!existe(mot) || !existe(q) || !E.mots[u]?.vu) continue; // seulement les unités déjà rencontrées
    return { t: "nombre", q: P(jeton(mot), "は", jeton(q), "です", "か", "~。"), a: n * facteur };
  }
  return { t: "nombre", q: P(jeton("一分"), "は", jeton("何秒"), "です", "か", "~。"), a: 60 };
}

// jours de la semaine : avancer de quelques jours
const JOURS = ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"];
function jours(r) {
  const i = Math.floor(r() * 7);
  const n = 1 + Math.floor(r() * 6);
  const apres = r() < 0.7;
  const cible = (i + (apres ? n : -n) + 70) % 7;
  const mot = ecrireNombre(n) + "日";
  const opts = melangerR(r, [cible, ...melangerR(r, [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== cible)).slice(0, 2)]);
  return { t: "choix", q: P(JOURS[i], "の", jeton(existe(mot) ? mot : "三日"), apres ? "あと" : "まえ", "は", "何", "です", "か", "~。"),
    opts: opts.map((x) => P(JOURS[x])), a: existe(mot) ? opts.indexOf(cible) : opts.indexOf((i + (apres ? 3 : -3) + 70) % 7) };
}

// clavier 3 × 3 : se déplacer
const DIRS = { 上: [0, -1], 下: [0, 1], 右: [1, 0], 左: [-1, 0] };
function clavier(r) {
  for (let essai = 0; essai < 100; essai++) {
    let x = Math.floor(r() * 3), y = Math.floor(r() * 3);
    const depart = y * 3 + x + 1;
    const pas = 1 + Math.floor(r() * 2);
    const q = [nb(depart), "から"];
    let ok = true;
    for (let k = 0; k < pas; k++) {
      const d = pick(r, Object.keys(DIRS));
      const n = 1 + Math.floor(r() * 2);
      x += DIRS[d][0] * n; y += DIRS[d][1] * n;
      if (x < 0 || x > 2 || y < 0 || y > 2) { ok = false; break; }
      if (k) q.push("~、");
      q.push(d, "へ", n === 1 ? "一つ" : "二つ");
    }
    if (!ok) continue;
    const arrivee = y * 3 + x + 1;
    q.push("すすむ", "と", "何", "です", "か", "~。");
    const opts = melangerR(r, [arrivee, ...melangerR(r, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== arrivee)).slice(0, 2)]);
    return { t: "choix", q: P(...q), img: "pave", opts: opts.map((v) => P(nb(v))), a: opts.indexOf(arrivee) };
  }
  return clavier(r);
}

// heure : régler l'horloge ou la lire
const HEURES = ["", "一時", "二時", "三時", "四時", "五時", "六時", "七時", "八時", "九時", "十時", "十一時", "十二時"].map((h) => (h ? `#${h}` : h));
function horloge(r) {
  const h = 1 + Math.floor(r() * 12);
  const demi = r() < 0.4;
  const m = demi ? 30 : 0;
  const tok = demi ? [HEURES[h], "半"] : [HEURES[h]];
  if (r() < 0.5) return { t: "horloge", q: P(...tok, "です", "~。"), a: [h, m] };
  const autres = melangerR(r, [...Array(12).keys()].map((x) => x + 1).filter((x) => x !== h)).slice(0, 2);
  const opts = melangerR(r, [h, ...autres]);
  return { t: "choix", q: P(jeton("何時"), "です", "か", "~。"), img: `horloge:${h}:${m}`, opts: opts.map((x) => P(HEURES[x], ...(demi ? ["半"] : []), "です", "~。")), a: opts.indexOf(h) };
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

const GENERATEURS = { calcul, unites, jours, clavier, horloge, kana };

export function genererManche(genre, r) {
  const e = (GENERATEURS[genre] || calcul)(r);
  window.__kotonohaManche = e; // utilisé par les tests automatiques
  return e;
}

export const JEUX = [
  { id: "calcul", jp: "けいさん", fr: "Calcul", img: "pave", ouvert: () => messageFini(repere("soustraction")) },
  { id: "unites", jp: "たんい", fr: "Unités", img: "horloge:12:15", ouvert: () => messageFini(repere("unites")) },
  { id: "jours", jp: "曜日", fr: "Jours de la semaine", img: "semaine:mercredi", ouvert: () => messageFini(repere("jours")) },
  { id: "horloge", jp: "とけい", fr: "L'heure", img: "horloge:3:30", ouvert: () => messageFini(repere("heure")) },
  { id: "clavier", jp: "上下左右", fr: "Se déplacer", img: "pave:5", ouvert: () => messageFini(repere("deplacement")) },
  { id: "kana", jp: "五十音", fr: "Écouter les kana", img: "mores:あいう", ouvert: () => kanaConnus().length >= 10 },
];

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
