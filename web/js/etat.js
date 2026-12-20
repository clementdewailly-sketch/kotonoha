// État de la partie, réglages et sauvegarde automatique.
import * as P from "./plateforme.js";
import { D, ordre, parId, kanaDe } from "./donnees.js";
import { noteJuste } from "./verif.js";

export const VERSION_SAUVEGARDE = 2;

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
  if (!s.reglages || !s.reglages.sousTitres) r.reglages.sousTitres = r.reglages.aideFr === false ? "memoseul" : "memo";
  if (!r.groupes15) migrerGroupes(r);
  r.v = VERSION_SAUVEGARDE;
  return r;
}

// Version 1.5 : 二か月, 三百六十五… ne sont plus des mots mais des groupes de mots (二 + か月).
// Rien n'est effacé ; une note posée sur l'ancien mot passe au compteur (« 2 mois » → か月 « mois ») s'il n'en a pas.
const NOMBRE_FR = /^(?:\d+(?:[.,]\d+)?|(?:zéro|zero|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|cents|mille|et|combien de|combien d'|combien|quel nombre de|how many)(?!\p{L})|-)\s*/iu;
function migrerGroupes(r) {
  r.groupes15 = true;
  if (!D?.groupes) return;
  for (const [v, val] of Object.entries(r.vars || {})) if (val && !D.mots[val] && D.groupes[val]) r.vars[v] = "#" + val;
  for (const [id, info] of Object.entries(r.mots)) {
    const g = D.mots[id] ? null : D.groupes[id];
    if (!g || !info) continue;
    for (const p of g.p) if (info.vu) (r.mots[p] ||= { vu: 0, note: "", ok: false, essais: 0 }).vu ||= info.vu;
    const dernier = g.p[g.p.length - 1], cible = D.mots[dernier];
    if (!info.note || !cible || cible.n === "nombre") continue;
    let reste = info.note.trim();
    for (let i = 0; i < 6 && NOMBRE_FR.test(reste); i++) reste = reste.replace(NOMBRE_FR, "");
    reste = reste.trim();
    const m = (r.mots[dernier] ||= { vu: 0, note: "", ok: false, essais: 0 });
    if (!reste || m.note) continue;
    m.note = reste;
    m.ok = noteJuste(reste, cible.h);
  }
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
  return chap.messages.every((m) => messageFini(m.id));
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
