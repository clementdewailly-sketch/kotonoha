// État de la partie, réglages et sauvegarde automatique.
import * as P from "./plateforme.js";
import { D, ordre, parId, kanaDe } from "./donnees.js";

export const VERSION_SAUVEGARDE = 2;

export const REGLAGES_DEFAUT = {
  style: "ancien", palette: "washi", police: "auto", tategaki: "auto", furigana: "memo", notesSous: true,
  taille: 1, particules: "auto", musique: 0.55, morceau: "auto", sons: 0.7, voix: 1, vitesse: 1, voixSysteme: false,
  aideFr: true, majAuto: true,
};

function nouvelEtat() {
  return {
    v: VERSION_SAUVEGARDE, cree: Date.now(), introVue: false,
    reglages: { ...REGLAGES_DEFAUT },
    nom: "", vars: {}, messages: {}, mots: {}, kana: {}, kanji: {}, debloque: {}, succes: {},
    jeux: {}, stats: { temps: 0, bonnes: 0, fautes: 0, indices: 0, revisions: 0, jours: [], verifs: 0, verifsDuPremierCoup: 0 },
  };
}

export let E = nouvelEtat();

export async function chargerEtat() {
  const s = await P.charger();
  if (s && s.v) E = migrer(s);
  marquerJour();
  return E;
}

function migrer(s) {
  const base = nouvelEtat();
  const r = { ...base, ...s, reglages: { ...base.reglages, ...(s.reglages || {}) }, stats: { ...base.stats, ...(s.stats || {}) } };
  // Les lettres ont été réécrites (version 1.1) : la progression des anciennes lettres repart du début,
  // les notes sur les mots, kanji et kana sont gardées.
  const anciennes = Object.keys(r.messages).filter((id) => !parId[id]);
  if (anciennes.length) {
    anciennes.forEach((id) => delete r.messages[id]);
    r.lettresReecrites = true;
  }
  if ((s.v || 1) < 2 && s.reglages && s.reglages.musique === 0.35) r.reglages.musique = REGLAGES_DEFAUT.musique;
  r.v = VERSION_SAUVEGARDE;
  return r;
}

export function remplacerEtat(s) {
  E = migrer(s);
  sauverMaintenant();
}

export function reinitialiser() {
  const reglages = E.reglages;
  E = nouvelEtat();
  E.reglages = reglages;
  E.introVue = true;
  sauverMaintenant();
}

let minuteur = null;
export function sauver() {
  clearTimeout(minuteur);
  minuteur = setTimeout(sauverMaintenant, 400);
}
export function sauverMaintenant() {
  clearTimeout(minuteur);
  return P.sauver(E);
}
window.addEventListener("pagehide", () => P.sauver(E));
document.addEventListener("visibilitychange", () => document.hidden && P.sauver(E));

// temps de jeu (compté seulement quand la fenêtre est visible)
setInterval(() => { if (!document.hidden) { E.stats.temps += 15; sauver(); } }, 15000);

function marquerJour() {
  const j = new Date().toISOString().slice(0, 10);
  if (!E.stats.jours.includes(j)) E.stats.jours.push(j);
  E.stats.jours = E.stats.jours.slice(-400);
}

// ------------------------------------------------------------------ progression
export function messageFini(id) {
  return !!(E.messages[id] && E.messages[id].fini);
}

export function messageOuvert(id) {
  const e = parId[id];
  if (!e) return false;
  if (e.chap.secret) return ordre.some((o) => o.msg.fin && messageFini(o.msg.id)) && (e.mi === 0 || messageFini(e.chap.messages[e.mi - 1].id));
  if (e.index === 0) return true;
  return messageFini(ordre[e.index - 1].msg.id);
}

export function messageCourant() {
  for (const o of ordre) if (!o.chap.secret && !messageFini(o.msg.id)) return o.msg.id;
  for (const o of ordre) if (o.chap.secret && messageOuvert(o.msg.id) && !messageFini(o.msg.id)) return o.msg.id;
  return null;
}

export function etatMessage(id) {
  return (E.messages[id] ||= { fini: false, resolues: [] });
}

export function chapitreFini(chap) {
  return chap.messages.every((m) => messageFini(m.id));
}

// ------------------------------------------------------------------ mots
export function infoMot(id) {
  return (E.mots[id] ||= { vu: 0, note: "", ok: false, essais: 0 });
}

export function motVu(id) {
  return !!(E.mots[id] && E.mots[id].vu);
}

export function voirMots(ids) {
  let nouveau = false;
  for (const id of ids) {
    if (!D.mots[id]) continue;
    const m = infoMot(id);
    if (!m.vu) nouveau = true;
    m.vu++;
    for (const k of kanaDe(id)) (E.kana[k] ||= { note: "", ok: false, vu: 0 }).vu++;
  }
  if (nouveau) sauver();
  return nouveau;
}

export function infoKana(k) {
  return (E.kana[k] ||= { note: "", ok: false, vu: 0 });
}
export function infoKanji(k) {
  return (E.kanji[k] ||= { note: "", ok: false });
}

export function motsVus() {
  return Object.keys(E.mots).filter((id) => E.mots[id].vu && D.mots[id]);
}
