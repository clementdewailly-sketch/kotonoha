// État de la partie, réglages et sauvegarde automatique.
import * as P from "./plateforme.js";
import { D, ordre, parId, kanaDe } from "./donnees.js";

export const VERSION_SAUVEGARDE = 3;

export const REGLAGES_DEFAUT = {
  style: "ancien", palette: "washi", police: "auto", tategaki: "auto", furigana: "memo", notesSous: true,
  taille: 1, particules: "auto", musique: 0.55, morceau: "auto", sons: 0.7, voix: 1, vitesse: 1, voixSysteme: false,
  aideFr: true, sousTitres: "memo", majAuto: true,
};

// sous-titres des libellés : « memo » tes notes (sinon le français), « memoseul » tes notes seulement,
// « fr » le français, « aucun » rien
export const montrerNotesMenus = () => ["memo", "memoseul"].includes(E.reglages.sousTitres);

function nouvelEtat() {
  return {
    v: VERSION_SAUVEGARDE, cree: Date.now(), introVue: false, emplacement: 1,
    reglages: { ...REGLAGES_DEFAUT },
    nom: "", vars: {}, messages: {}, mots: {}, blocs: {}, kana: {}, kanji: {}, debloque: {}, succes: {},
    jeux: {}, stats: { temps: 0, bonnes: 0, fautes: 0, indices: 0, revisions: 0, jours: [], verifs: 0, verifsDuPremierCoup: 0 },
  };
}

export let E = nouvelEtat();

export async function chargerEtat() {
  const s = await P.charger();
  if (s && s.v) E = migrer(s);
  // 2.0 : les autres parties datent des anciennes lettres, elles sont vidées aussi
  if (E.nouvelleAventure) await P.sauverEmplacements({});
  marquerJour();
  return E;
}

function migrer(s) {
  const base = nouvelEtat();
  // Version 2.0 : les lettres ont été entièrement refaites (progression pas à pas). Les anciennes parties
  // repartent de zéro ; seuls les réglages (style, sons, taille…) sont gardés.
  if ((s.v || 1) < 3) {
    return { ...base, reglages: { ...base.reglages, ...(s.reglages || {}) }, emplacement: s.emplacement || 1,
      introVue: !!s.introVue, nouvelleAventure: true };
  }
  const r = { ...base, ...s, reglages: { ...base.reglages, ...(s.reglages || {}) }, stats: { ...base.stats, ...(s.stats || {}) } };
  // une lettre qui n'existe plus est oubliée (les notes sur les mots, kanji et kana restent)
  for (const id of Object.keys(r.messages)) if (!parId[id]) delete r.messages[id];
  r.v = VERSION_SAUVEGARDE;
  return r;
}

export function remplacerEtat(s) {
  const emplacement = E.emplacement;
  E = migrer(s);
  E.emplacement = emplacement; // une partie importée prend la place de la partie en cours
  sauverMaintenant();
}

export function reinitialiser() {
  const { reglages, emplacement } = E;
  E = nouvelEtat();
  Object.assign(E, { reglages, emplacement, introVue: true });
  sauverMaintenant();
}

// ------------------------------------------------------------------ emplacements de sauvegarde (セーブ)
// La partie en cours reste dans la sauvegarde habituelle ; les autres sont rangées à part.
// Les réglages sont communs à toutes les parties.
export const NB_EMPLACEMENTS = 3;

export function resumePartie(s) {
  if (!s) return null;
  const finies = Object.entries(s.messages || {}).filter(([id, m]) => m.fini && parId[id] && !parId[id].chap.secret).length;
  return {
    nom: s.nom || "", lettres: finies, total: ordre.filter((o) => !o.chap.secret).length,
    notes: Object.values(s.mots || {}).filter((m) => m.note).length, temps: s.stats?.temps || 0, date: s.derniere || s.cree,
  };
}

export async function listerEmplacements() {
  const autres = await P.chargerEmplacements();
  const liste = [];
  for (let n = 1; n <= NB_EMPLACEMENTS; n++) {
    const actuel = n === E.emplacement;
    liste.push({ n, actuel, resume: actuel ? resumePartie(E) : resumePartie(autres[n]) });
  }
  return liste;
}

async function ranger(n, prendre) {
  const autres = await P.chargerEmplacements();
  E.derniere = Date.now();
  autres[E.emplacement] = E;
  const suivante = prendre ? autres[n] : null;
  delete autres[n];
  if (!(await P.sauverEmplacements(autres))) return false;
  const reglages = E.reglages;
  E = suivante ? migrer(suivante) : Object.assign(nouvelEtat(), { introVue: true });
  E.reglages = reglages;
  E.emplacement = n;
  await sauverMaintenant();
  return true;
}

export const changerEmplacement = (n) => (n === E.emplacement ? true : ranger(n, true));

export async function nouvellePartie(n) {
  if (n === E.emplacement) { reinitialiser(); return true; }
  return ranger(n, false);
}

export async function effacerEmplacement(n) {
  if (n === E.emplacement) return false;
  const autres = await P.chargerEmplacements();
  delete autres[n];
  return P.sauverEmplacements(autres);
}

let minuteur = null;
export function sauver() {
  clearTimeout(minuteur);
  minuteur = setTimeout(sauverMaintenant, 400);
}
export function sauverMaintenant() {
  clearTimeout(minuteur);
  E.derniere = Date.now();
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
  if (messageFini(id)) return true; // une lettre déjà lue reste ouverte, même si une étape a été ajoutée avant elle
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
  return !!chap && chap.messages.every((m) => messageFini(m.id));
}

// ------------------------------------------------------------------ mots
export function infoMot(id) {
  return (E.mots[id] ||= { vu: 0, note: "", ok: false, essais: 0 });
}

// Blocs de nombres (十一, 三百六十五) : une traduction pour le bloc, à côté des notes de chaque pièce
export function infoBloc(s) {
  return ((E.blocs ||= {})[s] ||= { note: "", ok: false, essais: 0 });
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
