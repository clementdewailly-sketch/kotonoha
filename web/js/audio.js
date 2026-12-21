// Voix (fichiers mp3 générés avec OpenJTalk, ou voix japonaise du système), bruitages et musique d'ambiance
// synthétisés (aucun fichier : koto pour le style ancien, piano électrique doux pour le moderne).
import { D, motOuGroupe } from "./donnees.js";
import { E } from "./etat.js";

const lecteur = new Audio();
lecteur.preload = "auto";
let file = [];
let jeton = 0;

function reglages() {
  return E.reglages;
}

// segments : identifiants mp3, "$name" (nom du joueur), "$couleur"… (mot choisi), ou {mots:[...]} (phrase générée)
export async function jouerSegments(segments, texteSecours = "") {
  arreterVoix();
  const mon = ++jeton;
  const liste = [];
  for (const s of segments || []) {
    if (typeof s === "string" && s.startsWith("$")) {
      const v = s.slice(1);
      if (v === "name") [...(E.nom || "")].forEach((k) => D.kana[k]?.a && liste.push(D.kana[k].a));
      else if (E.vars[v] && motOuGroupe(E.vars[v])) liste.push(motOuGroupe(E.vars[v]).a);
    } else if (s) liste.push(s);
  }
  if (reglages().voixSysteme || !liste.length) return parlerSysteme(texteSecours);
  for (const id of liste) {
    if (mon !== jeton) return;
    const ok = await jouerFichier(id);
    if (ok === "bloque") return; // lecture automatique refusée par le navigateur : on attend un geste
    if (!ok && mon === jeton) return parlerSysteme(texteSecours);
  }
}

// Les sons sont regroupés en 16 paquets (audio/0.json … audio/f.json), chargés à la première écoute
const paquets = {};
const urls = {};
function chargerPaquet(cle) {
  return (paquets[cle] ||= fetch(`audio/${cle}.json`).then((r) => r.json()).catch(() => { delete paquets[cle]; return {}; }));
}
async function urlSon(id) {
  if (urls[id]) return urls[id];
  const b64 = (await chargerPaquet(id[0]))[id];
  if (!b64) return null;
  const octets = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return (urls[id] = URL.createObjectURL(new Blob([octets], { type: "audio/mpeg" })));
}
export function prechargerSons() {
  // charge les paquets en arrière-plan pour que la première écoute soit immédiate
  "0123456789abcdef".split("").forEach((c, i) => setTimeout(() => chargerPaquet(c), 400 + i * 150));
}

async function jouerFichier(id) {
  const url = await urlSon(id);
  if (!url) return false;
  return new Promise((resolve) => {
    lecteur.src = url;
    lecteur.volume = Math.min(1, reglages().voix);
    lecteur.playbackRate = reglages().vitesse;
    lecteur.preservesPitch = true;
    const fin = (ok) => { lecteur.onended = lecteur.onerror = null; resolve(ok); };
    lecteur.onended = () => fin(true);
    lecteur.onerror = () => fin(false);
    lecteur.play().catch((e) => fin(e && e.name === "NotAllowedError" ? "bloque" : e && e.name === "AbortError" ? true : false));
  });
}

export function arreterVoix() {
  jeton++;
  lecteur.pause();
  window.speechSynthesis?.cancel();
}

function parlerSysteme(texte) {
  if (!texte || !window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = "ja-JP";
  u.rate = 0.9 * reglages().vitesse;
  u.volume = Math.min(1, reglages().voix);
  const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith("ja"));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export function texteDe(p) {
  return (p.k || []).map((t) => (t[0] === "~" ? t.slice(1) : t[0] === "%" ? t.slice(1) : t[0] === "$" ? (t === "$name" ? E.nom : motOuGroupe(E.vars[t.slice(1)] || "")?.r || "") : motOuGroupe(t)?.r || "")).join("");
}

export function jouerPhrase(p) {
  if (!p) return;
  if (p.a) return jouerSegments(p.a, texteDe(p));
  // phrase générée par un mini-jeu : on enchaîne les mots
  return jouerSegments((p.k || []).filter((t) => t[0] !== "~").map((t) => (t[0] === "$" ? t : motOuGroupe(t)?.a)), texteDe(p));
}

export function jouerMot(id) {
  const m = D.mots[id];
  if (m) return jouerSegments([m.a], m.r);
}

export function jouerKana(k) {
  const d = D.kana[k];
  if (d?.a) return jouerSegments([d.a], k);
}

export function jouerNom() {
  return jouerSegments(["$name"], E.nom);
}

// ------------------------------------------------------------------ bruitages
let ctx = null;
let sortieSons = null;
function contexte() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    sortieSons = ctx.createGain();
    sortieSons.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function bruit(c, duree) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * duree), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = b;
  return s;
}

function note(c, f, t, duree, vol, type = "sine", sortie = sortieSons) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortie);
  o.start(t);
  o.stop(t + duree + 0.05);
}

export function son(nom) {
  const vol = reglages().sons;
  if (!vol) return;
  const c = contexte();
  if (!c) return;
  sortieSons.gain.value = vol;
  const t = c.currentTime + 0.01;
  const style = reglages().style;
  const ancien = style !== "moderne";
  if (nom === "bon" && style === "matsuri") {
    // kane (cloche de fête) puis petit pétillement d'artifice
    kane(c, sortieSons, t, 1.2);
    kane(c, sortieSons, t + 0.16, 0.9);
    for (let k = 0; k < 7; k++) note(c, 2400 + Math.random() * 2600, t + 0.35 + k * 0.035, 0.05, 0.03, "square");
  } else if (nom === "bon" && style === "kissa") {
    // caisse enregistreuse : « chin ! »
    [1, 2.4, 3.9].forEach((r, i) => note(c, 1568 * r, t + 0.05, 1.4 - i * 0.3, 0.12 / (i + 1)));
    const s = bruit(c, 0.05), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 2500; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f).connect(g).connect(sortieSons); s.start(t);
  } else if (nom === "bon" && style === "shodo") {
    // rin seul, grave et long
    rin(c, sortieSons, 523.3, t, 1.1);
  } else if (nom === "bon") {
    // rin (bol chantant) ou carillon de quai
    const base = ancien ? 660 : 784;
    [1, 2.76, 5.4].forEach((r, i) => note(c, base * r, t, ancien ? 2.2 - i * 0.6 : 0.9, 0.18 / (i + 1)));
    if (!ancien) note(c, 988, t + 0.12, 0.9, 0.14);
  } else if (nom === "faux") {
    const s = bruit(c, 0.12);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = ancien ? 380 : 220;
    f.Q.value = 6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    s.connect(f).connect(g).connect(sortieSons);
    s.start(t);
    note(c, ancien ? 196 : 147, t, 0.18, 0.12, "triangle");
  } else if (nom === "page") {
    const s = bruit(c, 0.35);
    const f = c.createBiquadFilter();
    f.type = "highpass";
    f.frequency.setValueAtTime(800, t);
    f.frequency.linearRampToValueAtTime(3500, t + 0.3);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    s.connect(f).connect(g).connect(sortieSons);
    s.start(t);
  } else if (nom === "sceau") {
    note(c, 90, t, 0.25, 0.5, "sine");
    const s = bruit(c, 0.05);
    const g = c.createGain();
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(g).connect(sortieSons);
    s.start(t);
  } else if (nom === "clic") {
    note(c, ancien ? 1200 : 1800, t, 0.05, 0.05, "triangle");
  } else if (nom === "fin") {
    const gamme = ancien ? [293.7, 311.1, 392, 440, 466.2, 587.3] : [523.3, 587.3, 659.3, 784, 880, 1046.5];
    gamme.forEach((f, i) => note(c, f, t + i * 0.11, 1.6, 0.12, "triangle"));
  }
}

// ------------------------------------------------------------------ musique
// Trois morceaux composés par le jeu, joués par un petit séquenceur (aucun fichier audio) :
//   古 koto : koto et shakuhachi en gamme miyako-bushi, taiko discret ;
//   桜 sakura : « さくらさくら » (chanson traditionnelle de l'époque d'Edo, domaine public), puis variations ;
//   今 ville : accords doux de piano électrique, basse et rythme léger, mélodie en gamme pentatonique.
//   書 zen : shakuhachi et silences, koto rare, bol chantant ;
//   祭 matsuri : flûte shinobue, taiko et cloche kane, comme une fanfare de fête (matsuri-bayashi) ;
//   喫 kissa : jazz de café — piano électrique, vibraphone, contrebasse qui marche, balais, craquements du disque.
export const MORCEAUX = [["koto", "古", "koto"], ["sakura", "桜", "sakura"], ["ville", "今", "ville"],
  ["zen", "書", "zen"], ["matsuri", "祭", "fête"], ["kissa", "喫", "café"]];
const PAR_STYLE = { ancien: "koto", sakura: "sakura", moderne: "ville", shodo: "zen", matsuri: "matsuri", kissa: "kissa" };
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

let musique = null;

function morceauChoisi() {
  const r = reglages();
  return r.morceau && r.morceau !== "auto" ? r.morceau : PAR_STYLE[r.style] || "koto";
}

export function musiqueDemarrer(changer = false) {
  const vol = reglages().musique;
  if (!vol) return musiqueArreter();
  const c = contexte();
  if (!c) return;
  const id = morceauChoisi();
  if (musique && musique.id === id && !changer) { musiqueVolume(); return; }
  if (musique && musique.id === id) return;
  musiqueArreter();
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(vol * 1.4, c.currentTime, 1.2);
  const reverb = c.createConvolver();
  reverb.buffer = reponseImpulsion(c, 2.8);
  const humide = c.createGain();
  humide.gain.value = 0.35;
  const sec = c.createGain();
  sec.gain.value = 1;
  const entree = c.createGain();
  entree.connect(sec).connect(gain);
  entree.connect(reverb);
  reverb.connect(humide).connect(gain);
  gain.connect(c.destination);
  const m = { id, gain, entree, mesure: 0, prochaine: c.currentTime + 0.2, minuteur: null, ...MUSIQUES[id] };
  musique = m;
  const planifier = () => {
    if (musique !== m) return;
    const beat = 60 / m.tempo;
    while (m.prochaine < c.currentTime + 0.6) {
      for (const ev of m.mesureNotes(m.mesure)) jouerEvenement(c, m.entree, ev, m.prochaine + ev.t * beat, beat);
      m.prochaine += 4 * beat;
      m.mesure++;
    }
    m.minuteur = setTimeout(planifier, 120);
  };
  planifier();
}

export function musiqueArreter() {
  if (!musique) return;
  clearTimeout(musique.minuteur);
  const g = musique.gain;
  if (ctx) g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  setTimeout(() => g.disconnect(), 2500);
  musique = null;
}

export function musiqueVolume() {
  if (!reglages().musique) return musiqueArreter();
  if (!musique) return musiqueDemarrer();
  musique.gain.gain.setTargetAtTime(reglages().musique * 1.4, contexte().currentTime, 0.3);
}

export function musiqueEnCours() {
  return musique ? musique.id : null;
}

function reponseImpulsion(c, duree) {
  const n = Math.floor(c.sampleRate * duree);
  const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
  }
  return b;
}

// ---- instruments
function jouerEvenement(c, sortie, ev, t, beat) {
  const d = (ev.d || 1) * beat;
  const v = ev.v ?? 1;
  switch (ev.i) {
    case "koto": return koto(c, sortie, midi(ev.n), t, v);
    case "flute": return flute(c, sortie, midi(ev.n), t, d, v);
    case "taiko": return taiko(c, sortie, t, v);
    case "piano": return piano(c, sortie, midi(ev.n), t, d, v);
    case "basse": return basse(c, sortie, midi(ev.n), t, d, v);
    case "kick": return kick(c, sortie, t, v);
    case "hat": return hat(c, sortie, t, v);
    case "pad": return pad(c, sortie, midi(ev.n), t, d, v);
    case "rin": return rin(c, sortie, midi(ev.n), t, v);
    case "kane": return kane(c, sortie, t, v);
    case "shime": return shime(c, sortie, t, v);
    case "vibra": return vibra(c, sortie, midi(ev.n), t, d, v);
    case "contrebasse": return contrebasse(c, sortie, midi(ev.n), t, d, v);
    case "balai": return balai(c, sortie, t, d, v);
    case "craque": return craque(c, sortie, t, v);
  }
}

// bol chantant (rin) : partiels inharmoniques, très longue résonance
function rin(c, sortie, f, t, v) {
  [[1, 0.09], [2.71, 0.045], [5.15, 0.02]].forEach(([r, a], i) => {
    const o = c.createOscillator(), g = enveloppe(c, t, 0.004, 4.5 - i, a * v);
    o.type = "sine"; o.frequency.value = f * r;
    o.connect(g).connect(sortie); o.start(t); o.stop(t + 4.6);
  });
}

// kane : petite cloche de fête en métal, frappée
function kane(c, sortie, t, v) {
  [2093, 2960, 4186].forEach((f, i) => {
    const o = c.createOscillator(), filtre = c.createBiquadFilter(), g = enveloppe(c, t, 0.002, 0.35 - i * 0.08, 0.05 * v);
    o.type = "square"; o.frequency.value = f; filtre.type = "bandpass"; filtre.frequency.value = f; filtre.Q.value = 8;
    o.connect(filtre).connect(g).connect(sortie); o.start(t); o.stop(t + 0.4);
  });
}

// shime-daiko : petit tambour aigu et sec
function shime(c, sortie, t, v) {
  const o = c.createOscillator();
  o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.08);
  const g = enveloppe(c, t, 0.002, 0.12, 0.16 * v);
  o.connect(g).connect(sortie); o.start(t); o.stop(t + 0.14);
  const b = bruit(c, 0.04), f = c.createBiquadFilter(), gb = enveloppe(c, t, 0.001, 0.04, 0.08 * v);
  f.type = "bandpass"; f.frequency.value = 1800; b.connect(f).connect(gb).connect(sortie); b.start(t);
}

// vibraphone : sinus et partiel, trémolo du moteur
function vibra(c, sortie, f, t, d, v) {
  const o = c.createOscillator(), o2 = c.createOscillator(), trem = c.createOscillator(), tg = c.createGain(), g = enveloppe(c, t, 0.004, Math.max(1.2, d * 1.8), 0.07 * v);
  o.frequency.value = f; o2.frequency.value = f * 4; trem.frequency.value = 5.5; tg.gain.value = 0.35;
  const m = c.createGain(); m.gain.value = 0.65;
  trem.connect(tg).connect(m.gain);
  const g2 = c.createGain(); g2.gain.value = 0.15;
  o.connect(m); o2.connect(g2).connect(m); m.connect(g).connect(sortie);
  [o, o2, trem].forEach((x) => { x.start(t); x.stop(t + Math.max(1.3, d * 1.9)); });
}

// contrebasse pincée
function contrebasse(c, sortie, f, t, d, v) {
  const o = c.createOscillator(), filtre = c.createBiquadFilter();
  o.type = "triangle"; o.frequency.setValueAtTime(f * 1.01, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  filtre.type = "lowpass"; filtre.frequency.setValueAtTime(900, t); filtre.frequency.exponentialRampToValueAtTime(300, t + 0.3);
  const g = enveloppe(c, t, 0.006, Math.max(0.3, d * 0.95), 0.2 * v);
  o.connect(filtre).connect(g).connect(sortie); o.start(t); o.stop(t + d + 0.05);
}

// balais sur la caisse claire : un souffle de bruit filtré
function balai(c, sortie, t, d, v) {
  const b = bruit(c, d + 0.05), f = c.createBiquadFilter();
  f.type = "bandpass"; f.frequency.value = 4200; f.Q.value = 0.7;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035 * v, t + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  b.connect(f).connect(g).connect(sortie); b.start(t);
}

// craquement du disque
function craque(c, sortie, t, v) {
  const b = bruit(c, 0.01), f = c.createBiquadFilter(), g = enveloppe(c, t, 0.0005, 0.008, 0.06 * v);
  f.type = "highpass"; f.frequency.value = 2500;
  b.connect(f).connect(g).connect(sortie); b.start(t);
}

function enveloppe(c, t, attaque, duree, vol) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  return g;
}

function koto(c, sortie, f, t, v) {
  const o = c.createOscillator(), o2 = c.createOscillator(), filtre = c.createBiquadFilter();
  o.type = "sawtooth"; o2.type = "triangle";
  o.frequency.value = f; o2.frequency.value = f * 2.004;
  o.frequency.setValueAtTime(f * 1.012, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
  filtre.type = "lowpass";
  filtre.frequency.setValueAtTime(Math.min(9000, f * 9), t);
  filtre.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.7);
  const g = enveloppe(c, t, 0.004, 2.4, 0.11 * v);
  o.connect(filtre); o2.connect(filtre); filtre.connect(g).connect(sortie);
  o.start(t); o2.start(t); o.stop(t + 2.5); o2.stop(t + 2.5);
}

function flute(c, sortie, f, t, d, v) {
  const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain();
  o.type = "sine"; o.frequency.value = f;
  lfo.frequency.value = 5; lg.gain.value = f * 0.006;
  lfo.connect(lg).connect(o.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.07 * v, t + 0.12);
  g.gain.setValueAtTime(0.07 * v, t + Math.max(0.15, d - 0.15));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
  o.connect(g).connect(sortie);
  // souffle
  const b = bruit(c, d + 0.3), bp = c.createBiquadFilter(), gb = c.createGain();
  bp.type = "bandpass"; bp.frequency.value = f * 2; bp.Q.value = 2;
  gb.gain.setValueAtTime(0.0001, t); gb.gain.linearRampToValueAtTime(0.025 * v, t + 0.05); gb.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
  b.connect(bp).connect(gb).connect(sortie);
  o.start(t); lfo.start(t); b.start(t);
  o.stop(t + d + 0.3); lfo.stop(t + d + 0.3);
}

function taiko(c, sortie, t, v) {
  const o = c.createOscillator();
  o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.35);
  const g = enveloppe(c, t, 0.005, 0.6, 0.35 * v);
  o.connect(g).connect(sortie);
  o.start(t); o.stop(t + 0.65);
}

function kick(c, sortie, t, v) {
  const o = c.createOscillator();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.15);
  const g = enveloppe(c, t, 0.003, 0.3, 0.32 * v);
  o.connect(g).connect(sortie);
  o.start(t); o.stop(t + 0.32);
}

function hat(c, sortie, t, v) {
  const b = bruit(c, 0.06), f = c.createBiquadFilter();
  f.type = "highpass"; f.frequency.value = 7000;
  const g = enveloppe(c, t, 0.002, 0.05, 0.05 * v);
  b.connect(f).connect(g).connect(sortie);
  b.start(t);
}

function piano(c, sortie, f, t, d, v) {
  [1, 2, 3].forEach((h, i) => {
    const o = c.createOscillator();
    o.type = "sine"; o.frequency.value = f * h;
    const g = enveloppe(c, t, 0.006, Math.max(0.6, d * 1.6), (0.06 / (i * 2 + 1)) * v);
    o.connect(g).connect(sortie);
    o.start(t); o.stop(t + Math.max(0.7, d * 1.7));
  });
}

function basse(c, sortie, f, t, d, v) {
  const o = c.createOscillator(), filtre = c.createBiquadFilter();
  o.type = "triangle"; o.frequency.value = f;
  filtre.type = "lowpass"; filtre.frequency.value = 600;
  const g = enveloppe(c, t, 0.01, d * 0.95, 0.16 * v);
  o.connect(filtre).connect(g).connect(sortie);
  o.start(t); o.stop(t + d);
}

function pad(c, sortie, f, t, d, v) {
  const o = c.createOscillator(), o2 = c.createOscillator(), filtre = c.createBiquadFilter();
  o.type = "sawtooth"; o2.type = "sawtooth";
  o.frequency.value = f; o2.frequency.value = f * 1.004;
  filtre.type = "lowpass"; filtre.frequency.value = 900;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.018 * v, t + d * 0.4);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  o.connect(filtre); o2.connect(filtre); filtre.connect(g).connect(sortie);
  o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05);
}

// ---- compositions
function aleaMesure(graine) {
  let x = (graine * 2654435761) >>> 0;
  return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}

// gamme miyako-bushi sur ré : ré mi♭ sol la si♭
const MIYAKO = [50, 51, 55, 57, 58, 62, 63, 67, 69, 70, 74, 75, 79];
function motif(graine, longueur, depart) {
  const r = aleaMesure(graine);
  let p = depart;
  return Array.from({ length: longueur }, () => { p = Math.max(3, Math.min(MIYAKO.length - 1, p + Math.floor(r() * 5) - 2)); return MIYAKO[p]; });
}
const RYTHMES = [[0, 1, 2, 3], [0, 1.5, 2, 3], [0, 0.5, 1, 2.5], [0, 2, 3, 3.5]];

const MUSIQUES = {
  koto: {
    tempo: 70,
    mesureNotes(m) {
      const evs = [];
      const section = Math.floor(m / 8) % 4; // A A B A
      const graine = [11, 11, 29, 11][section] * 100 + (m % 8);
      const r = aleaMesure(graine + 7);
      const mel = motif(graine, 4, 6 + (section === 2 ? 2 : 0));
      const rythme = RYTHMES[Math.floor(r() * RYTHMES.length)];
      rythme.forEach((t, i) => { if (m % 8 !== 7 || i < 2) evs.push({ i: "koto", n: mel[i], t, v: 0.9 }); });
      // basse de koto : ré grave toutes les deux mesures, la sur les mesures impaires de la section B
      if (m % 2 === 0) evs.push({ i: "koto", n: section === 2 ? 45 : 38, t: 0, v: 0.8 }, { i: "koto", n: section === 2 ? 52 : 45, t: 0.02, v: 0.5 });
      if (m % 4 === 0) evs.push({ i: "taiko", t: 0, v: 0.6 });
      if (m % 8 === 4) evs.push({ i: "taiko", t: 3.5, v: 0.35 }, { i: "taiko", t: 3.75, v: 0.3 });
      if (section === 2 && m % 2 === 1) evs.push({ i: "flute", n: MIYAKO[7 + Math.floor(r() * 4)], t: 0, d: 3.5, v: 0.9 });
      return evs;
    },
  },
  sakura: {
    tempo: 66,
    // さくらさくら (gamme in : mi fa la si do) — 14 mesures, puis 8 mesures de variations au koto
    melodie: [
      [[69, 1], [69, 1], [71, 2]], [[69, 1], [69, 1], [71, 2]],
      [[69, 1], [71, 1], [72, 1], [71, 1]], [[69, 1], [71, 0.5], [69, 0.5], [65, 2]],
      [[64, 1], [60, 1], [64, 1], [65, 1]], [[64, 1], [64, 0.5], [60, 0.5], [59, 2]],
      [[69, 1], [71, 1], [72, 1], [71, 1]], [[69, 1], [71, 0.5], [69, 0.5], [65, 2]],
      [[64, 1], [60, 1], [64, 1], [65, 1]], [[64, 1], [64, 0.5], [60, 0.5], [59, 2]],
      [[69, 1], [69, 1], [71, 2]], [[69, 1], [69, 1], [71, 2]],
      [[64, 1], [65, 1], [71, 0.5], [69, 0.5], [65, 1]], [[64, 4]],
    ],
    mesureNotes(m) {
      const evs = [];
      const tour = Math.floor(m / 22);
      const k = m % 22;
      if (k < 14) {
        let t = 0;
        for (const [n, d] of this.melodie[k]) {
          evs.push({ i: "koto", n: n + (tour % 2 ? 12 : 0), t, v: 1 });
          if (tour % 2 === 1) evs.push({ i: "flute", n, t, d: d * 0.95, v: 0.8 });
          t += d;
        }
        const grave = [45, 45, 45, 41, 40, 47, 45, 41, 40, 47, 45, 45, 40, 40][k];
        evs.push({ i: "koto", n: grave - 12, t: 0, v: 0.7 }, { i: "koto", n: grave, t: 2, v: 0.45 });
        if (k % 2 === 0) evs.push({ i: "taiko", t: 0, v: 0.35 });
      } else {
        // variations : arpèges en gamme in sur la
        const IN = [57, 59, 60, 64, 65, 69, 71, 72, 76, 77];
        const r = aleaMesure(tour * 31 + k);
        [0, 0.5, 1, 2, 2.5, 3].forEach((t) => r() < 0.75 && evs.push({ i: "koto", n: IN[Math.floor(r() * IN.length)], t, v: 0.75 }));
        evs.push({ i: "koto", n: k % 4 < 2 ? 33 : 28, t: 0, v: 0.7 });
      }
      return evs;
    },
  },
  ville: {
    tempo: 82,
    accords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], // Fmaj7 Em7 Dm7 Cmaj7
    mesureNotes(m) {
      const evs = [];
      const a = this.accords[m % 4];
      a.forEach((n) => evs.push({ i: "piano", n: n + 12, t: 0, d: 1.5, v: 0.8 }, { i: "piano", n: n + 12, t: 2.5, d: 1.2, v: 0.5 }));
      evs.push({ i: "pad", n: a[0] + 12, t: 0, d: 4, v: 1 }, { i: "pad", n: a[2] + 12, t: 0, d: 4, v: 1 });
      evs.push({ i: "basse", n: a[0] - 12, t: 0, d: 1.4, v: 1 }, { i: "basse", n: a[0] - 12, t: 2.5, d: 0.8, v: 0.8 }, { i: "basse", n: a[2] - 12, t: 3.25, d: 0.6, v: 0.6 });
      if (m >= 4) {
        evs.push({ i: "kick", t: 0, v: 1 }, { i: "kick", t: 2.5, v: 0.7 });
        for (let h = 0; h < 8; h++) evs.push({ i: "hat", t: h * 0.5 + (h % 2 ? 0.08 : 0), v: h % 2 ? 0.6 : 1 });
      }
      // mélodie pentatonique (do ré mi sol la), motif de 4 mesures répété avec variation
      if (m >= 8) {
        const PENTA = [72, 74, 76, 79, 81, 84];
        const r = aleaMesure(1000 + (m % 4) + (Math.floor(m / 16) % 2) * 50);
        [0, 1, 1.5, 3].forEach((t) => r() < 0.7 && evs.push({ i: "piano", n: PENTA[Math.floor(r() * PENTA.length)], t, d: 0.8, v: 0.9 }));
      }
      return evs;
    },
  },
};

// 書 zen : gamme in (insen) sur mi ; beaucoup de silence, une phrase de shakuhachi toutes les deux mesures
const INSEN = [52, 53, 57, 59, 62, 64, 65, 69, 71, 74, 76];
MUSIQUES.zen = {
  tempo: 54,
  mesureNotes(m) {
    const evs = [];
    const r = aleaMesure(4000 + (m % 16));
    if (m % 4 === 0) evs.push({ i: "rin", n: 64 + (m % 8 === 0 ? 0 : -5), t: 0, v: 0.8 });
    if (m % 2 === 1) {
      // phrase de flûte : trois notes, la dernière longue, glissant vers le bas
      let p = 5 + Math.floor(r() * 4);
      [[0, 1.2], [1.25, 0.7], [2, 2]].forEach(([t, d]) => {
        evs.push({ i: "flute", n: INSEN[p], t, d, v: 1.1 });
        p = Math.max(2, p - 1 - Math.floor(r() * 2));
      });
    }
    if (m % 4 === 2) evs.push({ i: "koto", n: 40, t: 0, v: 0.55 }, { i: "koto", n: INSEN[3 + Math.floor(r() * 3)], t: 1.5, v: 0.4 });
    return evs;
  },
};

// 祭 matsuri : gamme yo (ré mi sol la si), shinobue en motifs rapides, taiko don-don-doko, shime et kane
const YO = [62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86];
MUSIQUES.matsuri = {
  tempo: 112,
  phrases: [[4, 5, 6, 5, 4, 2], [6, 7, 6, 5, 4, 5], [4, 4, 6, 7, 8, 7], [6, 5, 4, 2, 3, 4]],
  mesureNotes(m) {
    const evs = [];
    // taiko : don . don . | doko don
    evs.push({ i: "taiko", t: 0, v: 0.9 }, { i: "taiko", t: 2, v: 0.75 }, { i: "taiko", t: 3, v: 0.5 }, { i: "taiko", t: 3.5, v: 0.6 });
    for (let k = 0; k < 8; k++) if (k % 2 === 1 || k === 4) evs.push({ i: "shime", t: k * 0.5, v: k === 4 ? 0.9 : 0.6 });
    evs.push({ i: "kane", t: 1, v: 0.7 }, { i: "kane", t: 3, v: 0.55 });
    if (m % 8 === 7) evs.push({ i: "kane", t: 3.5, v: 0.6 }, { i: "kane", t: 3.75, v: 0.6 });
    if (m >= 2) {
      const ph = this.phrases[(Math.floor(m / 2) + Math.floor(m / 8)) % 4];
      const rythme = m % 2 ? [0, 0.5, 1, 2, 2.5, 3] : [0, 1, 1.5, 2, 3, 3.5];
      ph.forEach((p, i) => evs.push({ i: "flute", n: YO[p], t: rythme[i], d: i === 5 ? 0.9 : 0.42, v: 1.1 }));
    }
    evs.push({ i: "koto", n: 38, t: 0, v: 0.5 });
    // la fête est dense : un peu moins fort que les autres morceaux pour rester au même niveau
    return evs.map((e) => ({ ...e, v: (e.v ?? 1) * 0.62 }));
  },
};

// 喫 kissa : grille ii-V-I-VI en si bémol, croches swing, vibraphone sur une gamme pentatonique
MUSIQUES.kissa = {
  tempo: 86,
  accords: [[48, 51, 55, 58], [53, 57, 60, 63], [46, 50, 53, 57], [55, 58, 62, 65]], // Cm7 F7 Bbmaj7 Gm7
  marche: [[48, 50, 51, 52], [53, 55, 57, 45], [46, 48, 50, 53], [55, 53, 51, 50]],
  mesureNotes(m) {
    const evs = [];
    const a = this.accords[m % 4];
    a.forEach((n) => evs.push({ i: "piano", n: n + 12, t: 0, d: 1.2, v: 0.6 }, { i: "piano", n: n + 12, t: 2.66, d: 0.9, v: 0.4 }));
    this.marche[m % 4].forEach((n, k) => evs.push({ i: "contrebasse", n: n - 12, t: k, d: 0.9, v: 1 }));
    for (let k = 0; k < 4; k++) evs.push({ i: "balai", t: k, d: 0.6, v: k % 2 ? 1 : 0.6 }, { i: "hat", t: k + 0.66, v: 0.35 });
    const r = aleaMesure(7000 + m * 3);
    for (let k = 0; k < 3; k++) evs.push({ i: "craque", t: r() * 4, v: 0.6 + r() * 0.6 });
    if (m >= 4) {
      const PENTA = [70, 72, 75, 77, 79, 82, 84];
      const rv = aleaMesure(900 + (m % 8) + (Math.floor(m / 16) % 2) * 40);
      [0, 0.66, 1.33, 2, 3].forEach((t) => rv() < 0.65 && evs.push({ i: "vibra", n: PENTA[Math.floor(rv() * PENTA.length)], t, d: 0.9, v: 0.9 }));
    }
    return evs;
  },
};

// déverrouille le son au premier geste (règle des navigateurs)
const debloquer = () => {
  contexte();
  musiqueDemarrer();
  window.removeEventListener("pointerdown", debloquer);
  window.removeEventListener("keydown", debloquer);
};
window.addEventListener("pointerdown", debloquer);
window.addEventListener("keydown", debloquer);

// rendu hors ligne d'un morceau (tests : niveaux, écrêtage)
export async function rendreMorceau(id, secondes = 20) {
  const c = new OfflineAudioContext(2, 44100 * secondes, 44100);
  const m = MUSIQUES[id];
  const entree = c.createGain();
  const reverb = c.createConvolver();
  reverb.buffer = reponseImpulsion(c, 2.8);
  const humide = c.createGain();
  humide.gain.value = 0.35;
  const sortie = c.createGain();
  sortie.gain.value = 1.4 * 0.55;
  entree.connect(sortie); entree.connect(reverb); reverb.connect(humide).connect(sortie); sortie.connect(c.destination);
  const beat = 60 / m.tempo;
  for (let mesure = 0, t = 0.1; t < secondes; mesure++, t += 4 * beat) for (const ev of m.mesureNotes(mesure)) jouerEvenement(c, entree, ev, t + ev.t * beat, beat);
  return c.startRendering();
}
