// Voix (fichiers mp3 générés avec OpenJTalk, ou voix japonaise du système), bruitages et musique d'ambiance
// synthétisés (aucun fichier : koto pour le style ancien, piano électrique doux pour le moderne).
import { D } from "./donnees.js";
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
      else if (E.vars[v] && D.mots[E.vars[v]]) liste.push(D.mots[E.vars[v]].a);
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
  return (p.k || []).map((t) => (t[0] === "~" ? t.slice(1) : t[0] === "$" ? (t === "$name" ? E.nom : D.mots[E.vars[t.slice(1)]]?.r || "") : D.mots[t]?.r || "")).join("");
}

export function jouerPhrase(p) {
  if (!p) return;
  if (p.a) return jouerSegments(p.a, texteDe(p));
  // phrase générée par un mini-jeu : on enchaîne les mots
  return jouerSegments((p.k || []).filter((t) => t[0] !== "~").map((t) => (t[0] === "$" ? t : D.mots[t]?.a)), texteDe(p));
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
  const ancien = reglages().style === "ancien";
  if (nom === "bon") {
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

// ------------------------------------------------------------------ musique d'ambiance
let musique = null;

export function musiqueDemarrer() {
  const vol = reglages().musique;
  if (!vol) return musiqueArreter();
  const c = contexte();
  if (!c) return;
  if (musique && musique.style === reglages().style) {
    musique.gain.gain.setTargetAtTime(vol * 0.5, c.currentTime, 0.5);
    return;
  }
  musiqueArreter();
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(vol * 0.5, c.currentTime, 2);
  const reverb = c.createConvolver();
  reverb.buffer = reponseImpulsion(c, 3.2);
  const humide = c.createGain();
  humide.gain.value = 0.55;
  gain.connect(c.destination);
  reverb.connect(humide).connect(gain);
  const entree = c.createGain();
  entree.connect(gain);
  entree.connect(reverb);
  musique = { style: reglages().style, gain, entree, minuteur: null };
  const boucle = () => {
    if (!musique) return;
    const dans = reglages().style === "ancien" ? phraseKoto(c, entree) : accordDoux(c, entree);
    musique.minuteur = setTimeout(boucle, dans * 1000);
  };
  boucle();
}

export function musiqueArreter() {
  if (!musique) return;
  clearTimeout(musique.minuteur);
  const g = musique.gain;
  if (ctx) g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  setTimeout(() => g.disconnect(), 2000);
  musique = null;
}

export function musiqueVolume() {
  if (!reglages().musique) return musiqueArreter();
  if (!musique) return musiqueDemarrer();
  musique.gain.gain.setTargetAtTime(reglages().musique * 0.5, contexte().currentTime, 0.3);
}

function reponseImpulsion(c, duree) {
  const n = Math.floor(c.sampleRate * duree);
  const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  }
  return b;
}

// Koto : cordes pincées, gamme miyako-bushi (ré, mi♭, sol, la, si♭)
const MIYAKO = [146.8, 155.6, 196, 220, 233.1, 293.7, 311.1, 392, 440, 466.2, 587.3];
let positionKoto = 5;
function corde(c, sortie, f, t, vol) {
  const o = c.createOscillator();
  const o2 = c.createOscillator();
  const filtre = c.createBiquadFilter();
  const g = c.createGain();
  o.type = "sawtooth";
  o2.type = "triangle";
  o.frequency.value = f;
  o2.frequency.value = f * 2.003;
  filtre.type = "lowpass";
  filtre.frequency.setValueAtTime(f * 7, t);
  filtre.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.6);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  o.connect(filtre);
  o2.connect(filtre);
  filtre.connect(g).connect(sortie);
  o.start(t); o2.start(t);
  o.stop(t + 2.7); o2.stop(t + 2.7);
}
function phraseKoto(c, sortie) {
  const t0 = c.currentTime + 0.05;
  const n = 2 + Math.floor(Math.random() * 4);
  let t = t0;
  for (let i = 0; i < n; i++) {
    positionKoto = Math.max(0, Math.min(MIYAKO.length - 1, positionKoto + Math.floor(Math.random() * 5) - 2));
    corde(c, sortie, MIYAKO[positionKoto], t, 0.09);
    if (Math.random() < 0.2) corde(c, sortie, MIYAKO[Math.max(0, positionKoto - 3)], t, 0.05);
    t += [0.35, 0.5, 0.7, 1.05][Math.floor(Math.random() * 4)];
  }
  return t - t0 + 3 + Math.random() * 5;
}

// Moderne : accords doux (gamme yo), façon piano électrique
const ACCORDS = [[174.6, 220, 261.6, 329.6], [164.8, 196, 246.9, 293.7], [146.8, 174.6, 220, 261.6], [130.8, 164.8, 196, 246.9]];
let indiceAccord = 0;
function accordDoux(c, sortie) {
  const t = c.currentTime + 0.05;
  const accord = ACCORDS[indiceAccord++ % ACCORDS.length];
  accord.forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t + i * 0.06);
    g.gain.linearRampToValueAtTime(0.045, t + i * 0.06 + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);
    o.connect(g).connect(sortie);
    o.start(t + i * 0.06);
    o.stop(t + 5.6);
  });
  if (Math.random() < 0.7) {
    const haut = [523.3, 587.3, 659.3, 784, 880][Math.floor(Math.random() * 5)];
    note(c, haut, t + 1.2 + Math.random(), 2.2, 0.035, "sine", sortie);
  }
  return 5.2 + Math.random() * 1.5;
}

// déverrouille le son au premier geste (règle des navigateurs)
const debloquer = () => {
  contexte();
  musiqueDemarrer();
  window.removeEventListener("pointerdown", debloquer);
  window.removeEventListener("keydown", debloquer);
};
window.addEventListener("pointerdown", debloquer);
window.addEventListener("keydown", debloquer);
