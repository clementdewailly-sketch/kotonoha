// Accomplissements (実績). Titres en japonais, explication en français.
import { D, ordre, repere } from "./donnees.js";
import { E, sauver, messageFini, chapitreFini } from "./etat.js";
import { el, toast } from "./ui.js";
import { son } from "./audio.js";

const nbValides = () => Object.entries(E.mots).filter(([id, m]) => m.ok && D.mots[id]).length;
const nbNotes = () => Object.values(E.mots).filter((m) => m.note && m.note.trim()).length;
const chap = (id) => D.chapitres.find((c) => c.id === id);
const hiraConnus = () => D.tables.hira.flat().filter((k) => k && k !== "ー" && E.kana[k]?.vu).length;
const kataConnus = () => D.tables.kata.flat().filter((k) => k && k !== "ー" && E.kana[k]?.vu).length;
function serie() {
  const j = [...E.stats.jours].sort();
  let best = 0, cur = 0, prev = null;
  for (const d of j) {
    const t = Date.parse(d);
    cur = prev !== null && t - prev === 86400000 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}

export const SUCCES = [
  { id: "premier", jp: "はじめの一歩", fr: "Répondre à la première lettre", ok: () => messageFini(ordre[0].msg.id) },
  { id: "kazu", jp: "数の道", fr: "Déduire tous les nombres", ok: () => chapitreFini(chap("c1")) },
  { id: "nom", jp: "名のり", fr: "Donner son nom à Hana", ok: () => !!E.nom },
  { id: "jikan", jp: "時の旅人", fr: "Finir le chapitre du temps", ok: () => chapitreFini(chap("c2")) },
  { id: "shizen", jp: "物理学者", fr: "Finir le chapitre de la nature", ok: () => chapitreFini(chap("c3")) },
  { id: "ikimono", jp: "つるかめ算", fr: "Résoudre le problème des grues et des tortues", ok: () => messageFini(repere("tsurukame")) },
  { id: "kaimono", jp: "お買い物", fr: "Finir le chapitre des courses", ok: () => chapitreFini(chap("c5")) },
  { id: "basho", jp: "道しるべ", fr: "Finir le chapitre de l'espace", ok: () => chapitreFini(chap("c6")) },
  { id: "kanji", jp: "漢字の森", fr: "Finir le chapitre de l'écriture", ok: () => chapitreFini(chap("c7")) },
  { id: "tegami", jp: "文通", fr: "Finir le chapitre des lettres", ok: () => chapitreFini(chap("c8")) },
  { id: "hanami", jp: "花見", fr: "Découvrir qui est Hana", ok: () => messageFini(repere("hana_arbre")) },
  { id: "fin", jp: "春を待つ", fr: "Répondre à la dernière lettre", ok: () => ordre.some((o) => o.msg.fin && messageFini(o.msg.id)) },
  { id: "iroha", jp: "いろは", fr: "Lire le poème secret", ok: () => chapitreFini(chap("c10")) },
  { id: "pythagore", jp: "三平方の定理", fr: "Retrouver le théorème de Pythagore", ok: () => messageFini(repere("pythagore")) },
  { id: "bibun", jp: "微分積分", fr: "Finir le chapitre des dérivées et intégrales", ok: () => chapitreFini(chap("c16")) },
  { id: "euler", jp: "オイラーの式", fr: "Arriver jusqu'à la formule d'Euler", ok: () => messageFini(repere("euler")) },
  { id: "notes10", jp: "筆まめ", fr: "Écrire 10 notes", ok: () => nbNotes() >= 10 },
  { id: "notes100", jp: "百の覚え書き", fr: "Écrire 100 notes", ok: () => nbNotes() >= 100 },
  { id: "v10", jp: "十の言葉", fr: "Valider 10 mots", ok: () => nbValides() >= 10 },
  { id: "v50", jp: "五十の言葉", fr: "Valider 50 mots", ok: () => nbValides() >= 50 },
  { id: "v150", jp: "言葉の森", fr: "Valider 150 mots", ok: () => nbValides() >= 150 },
  { id: "juste", jp: "一発で", fr: "Valider 10 mots du premier coup", ok: () => E.stats.verifsDuPremierCoup >= 10 },
  { id: "hira", jp: "ひらがな", fr: "Découvrir 40 hiragana", ok: () => hiraConnus() >= 40 },
  { id: "kata", jp: "カタカナ", fr: "Découvrir 10 katakana", ok: () => kataConnus() >= 10 },
  { id: "kanji20", jp: "漢字の芽", fr: "Annoter 20 kanji", ok: () => Object.values(E.kanji).filter((k) => k.note).length >= 20 },
  { id: "fuku", jp: "おさらい", fr: "Faire une première révision", ok: () => E.stats.revisions >= 1 },
  { id: "fuku100", jp: "継続は力なり", fr: "Réviser 100 cartes", ok: () => E.stats.revisions >= 100 },
  { id: "serie3", jp: "三日坊主じゃない", fr: "Jouer 3 jours d'affilée", ok: () => serie() >= 3 },
  { id: "serie7", jp: "七日", fr: "Jouer 7 jours d'affilée", ok: () => serie() >= 7 },
  { id: "jeu20", jp: "遊び上手", fr: "Faire 20 bonnes réponses d'affilée dans un jeu", ok: () => Object.values(E.jeux).some((j) => j.record >= 20) },
  { id: "sans", jp: "独り立ち", fr: "Finir un chapitre sans indice", ok: () => !!E.stats.chapitreSansIndice },
];

export function verifierSucces() {
  const nouveaux = SUCCES.filter((s) => !E.succes[s.id] && s.ok());
  for (const s of nouveaux) {
    E.succes[s.id] = Date.now();
    toast(el("div.toast-succes", {}, el("span.sceau-mini", {}, "印"), el("div", {}, el("strong", {}, s.jp), el("small", {}, s.fr))), 4200);
    son("sceau");
  }
  if (nouveaux.length) sauver();
  return nouveaux;
}

export { serie };
