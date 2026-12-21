// Thème (style, palette, police, taille) et décor animé : pétales, feuilles d'érable, neige, lucioles, pluie ;
// et les décors propres à un style (branches de cerisier, lanternes de fête, feux d'artifice, enseigne au néon).
import { E } from "./etat.js";
import { reduitMouvement } from "./ui.js";

export const STYLES = [["ancien", "古", "ふるい", "ancien"], ["sakura", "桜", "花", "sakura"], ["moderne", "今", "あたらしい", "moderne"],
  ["shodo", "書", "しょどう", "calligraphie"], ["matsuri", "祭", "まつり", "fête d'été"], ["kissa", "喫", "きっさ", "café rétro"]];

// la « famille » d'un style choisit sa mise en page : papier et sceaux (trad) ou signalétique (moderne)
export const famille = (style) => (style === "moderne" ? "moderne" : "trad");

// palettes de jour et de nuit ; « 時刻 » suit l'heure de l'ordinateur (jour de 7 h à 19 h)
const JOUR_NUIT = { shodo: ["hakushi", "sumi"], matsuri: ["hiru", "yomatsuri"], kissa: ["asa", "neon"] };
const AUTO = "jikoku";
export const estNuit = (h = new Date().getHours()) => h < 7 || h >= 19;

export const PALETTES = {
  ancien: [["washi", "和紙", "papier"], ["ai", "藍", "indigo"], ["sakura", "桜", "cerisier"]],
  sakura: [["haru", "春", "printemps"], ["yozakura", "夜桜", "nuit"], ["hanaikada", "花筏", "pétales sur l'eau"]],
  moderne: [["eki", "駅", "gare"], ["yoru", "夜", "nuit"], ["matcha", "抹茶", "matcha"]],
  shodo: [["hakushi", "昼", "jour"], ["sumi", "夜", "nuit"], [AUTO, "時刻", "selon l'heure"]],
  matsuri: [["hiru", "昼", "jour"], ["yomatsuri", "夜", "nuit"], [AUTO, "時刻", "selon l'heure"]],
  kissa: [["asa", "昼", "jour"], ["neon", "夜", "nuit"], [AUTO, "時刻", "selon l'heure"]],
};

export const POLICES = [
  ["auto", "自動", "selon le style"], ["mincho", "明朝", "mincho (imprimé)"], ["manuscrit", "教科書", "manuel scolaire"],
  ["pinceau", "筆", "pinceau"], ["rond", "丸", "rond"], ["gothique", "ゴシック", "bâton"],
  ["decor", "祭", "festival"], ["kiwi", "喫茶", "café"],
];

const FAMILLES = {
  mincho: '"K Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif',
  manuscrit: '"K Manuscrit", "K Mincho", serif',
  pinceau: '"K Pinceau", "K Mincho", serif',
  rond: '"K Rond", "K Gothique", sans-serif',
  gothique: '"K Gothique", "Hiragino Sans", "Yu Gothic", sans-serif',
  decor: '"K Decor", "K Rond", sans-serif',
  kiwi: '"K Kiwi", "K Rond", sans-serif',
};
const POLICE_AUTO = { ancien: "mincho", sakura: "manuscrit", moderne: "gothique", shodo: "mincho", matsuri: "rond", kissa: "kiwi" };

let minuteurHeure = null;

export function appliquerTheme() {
  const r = E.reglages;
  const b = document.body;
  if (!PALETTES[r.style]) r.style = "ancien";
  b.dataset.style = r.style;
  b.dataset.famille = famille(r.style);
  if (!PALETTES[r.style].some(([p]) => p === r.palette)) r.palette = PALETTES[r.style][0][0];
  const auto = r.palette === AUTO;
  b.dataset.palette = auto ? JOUR_NUIT[r.style][estNuit() ? 1 : 0] : r.palette;
  b.dataset.nuit = JOUR_NUIT[r.style] ? String(JOUR_NUIT[r.style].indexOf(b.dataset.palette) === 1) : "";
  clearInterval(minuteurHeure);
  // l'heure tourne : la palette « 時刻 » passe d'elle-même au jour ou à la nuit
  if (auto) minuteurHeure = setInterval(() => { if (b.dataset.palette !== JOUR_NUIT[r.style][estNuit() ? 1 : 0]) appliquerTheme(); }, 60000);
  const police = r.police === "auto" ? POLICE_AUTO[r.style] || "mincho" : r.police;
  b.style.setProperty("--police-texte", FAMILLES[police]);
  b.style.setProperty("--echelle", r.taille);
  b.classList.toggle("sans-notes", !r.notesSous);
  b.classList.toggle("avec-aide-fr", !!r.aideFr);
  const st = getComputedStyle(b);
  teintes = { rose: st.getPropertyValue("--c-rose").trim() || "#f2b8c6", pluie: st.getPropertyValue("--encre-douce").trim() || "#789" };
  dessinerBranches(r.style === "sakura");
  dessinerLanternes(r.style === "matsuri");
  demarrerParticules();
}

// ------------------------------------------------------------------ style 祭 : une guirlande de lanternes en haut de l'écran
const KANJI_LANTERNES = ["祭", "言", "葉", "夏", "花", "火", "灯", "夜"];
function dessinerLanternes(actif) {
  let g = document.getElementById("lanternes");
  if (!actif) { g?.remove(); return; }
  if (g) return;
  g = document.createElement("div");
  g.id = "lanternes";
  g.setAttribute("aria-hidden", "true");
  g.innerHTML = `<div class="corde"></div>` + KANJI_LANTERNES.map((k, i) =>
    `<div class="lanterne${i % 2 ? " blanche" : ""}" style="--i:${i}"><span>${k}</span></div>`).join("");
  document.body.prepend(g);
}

// ------------------------------------------------------------------ style 祭 : un feu d'artifice à chaque bonne réponse
// (enigmes.js annonce la réussite par un évènement ; on tire depuis le tampon 正解)
window.addEventListener("kotonoha:reussite", (e) => {
  if (E.reglages.style !== "matsuri" || reduitMouvement()) return;
  const { x, y } = e.detail || {};
  feuArtifice(x ?? innerWidth / 2, y ?? innerHeight / 3);
});

const COULEURS_FEU = ["#ffd36e", "#ff7a90", "#8fe3ff", "#c6f28a", "#ffb347"];
function feuArtifice(x, y) {
  const c = document.createElement("canvas");
  c.className = "feu-artifice";
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.append(c);
  const g = c.getContext("2d");
  g.scale(dpr, dpr);
  const gerbes = [[x, y, 0], [x - 120 + Math.random() * 60, y - 60, 260], [x + 80 + Math.random() * 60, y - 90, 480]];
  const etincelles = [];
  for (const [gx, gy, retard] of gerbes) {
    const coul = COULEURS_FEU[Math.floor(Math.random() * COULEURS_FEU.length)];
    for (let k = 0; k < 34; k++) {
      const a = (k / 34) * Math.PI * 2, v = 2.2 + Math.random() * 1.6;
      etincelles.push({ x: gx, y: gy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -retard / 16.7, coul });
    }
  }
  let n = 0;
  const pas = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    let vivantes = 0;
    for (const p of etincelles) {
      p.t++;
      if (p.t < 0) { vivantes++; continue; }
      const vie = 1 - p.t / 70;
      if (vie <= 0) continue;
      vivantes++;
      p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.035;
      g.globalAlpha = vie;
      g.fillStyle = p.coul;
      g.shadowColor = p.coul; g.shadowBlur = 8;
      g.beginPath(); g.arc(p.x, p.y, 1.8 + vie, 0, Math.PI * 2); g.fill();
    }
    if (vivantes && ++n < 200) requestAnimationFrame(pas); else c.remove();
  };
  requestAnimationFrame(pas);
}

// ------------------------------------------------------------------ style 桜 : petites branches de cerisier dans les coins
// Branches effilées (pleines, plus fines vers le bout), fleurs à cinq pétales échancrés, boutons ; tirage fixe.
function hasard(graine) {
  let x = graine >>> 0;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
}

// une branche : courbe de Bézier (p0 p1 p2 p3) dont l'épaisseur passe de e0 à e1
function rameau([p0, p1, p2, p3], e0, e1) {
  const pt = (t) => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  };
  const g = [], d = [], n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + 0.01)), [x1, y1] = pt(Math.max(0, t - 0.01));
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    const e = (e0 + (e1 - e0) * t) / 2 * (1 + 0.12 * Math.sin(t * 17));
    g.push(`${(x + nx * e).toFixed(1)} ${(y + ny * e).toFixed(1)}`);
    d.push(`${(x - nx * e).toFixed(1)} ${(y - ny * e).toFixed(1)}`);
  }
  return { d: `M${g.join(" L")} L${d.reverse().join(" L")} Z`, pt };
}

const PETALE = "M0 0 C -9 -5, -11 -17, -4.5 -21 L 0 -17.5 L 4.5 -21 C 11 -17, 9 -5, 0 0 Z";

function fleur(x, y, taille, rot, r, grad) {
  const s = taille / 21;
  let p = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${s.toFixed(2)})">`;
  for (let i = 0; i < 5; i++) p += `<path d="${PETALE}" transform="rotate(${i * 72 + (r() - 0.5) * 8})" fill="url(#${grad})" stroke="var(--coeur-fleur)" stroke-opacity=".35" stroke-width=".8"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, l = 6 + r() * 2;
    p += `<line x1="0" y1="0" x2="${(Math.cos(a) * l).toFixed(1)}" y2="${(Math.sin(a) * l).toFixed(1)}" stroke="var(--coeur-fleur)" stroke-width=".7"/>`
      + `<circle cx="${(Math.cos(a) * l).toFixed(1)}" cy="${(Math.sin(a) * l).toFixed(1)}" r="1.1" fill="var(--etamine)"/>`;
  }
  return p + `<circle r="2.6" fill="var(--coeur-fleur)"/></g>`;
}

const bouton = (x, y, rot, t) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">
  <ellipse rx="${(t * 0.42).toFixed(1)}" ry="${(t * 0.62).toFixed(1)}" cy="${(-t * 0.3).toFixed(1)}" fill="var(--bouton-fleur)"/>
  <path d="M${(-t * 0.35).toFixed(1)} 0 Q 0 ${(t * 0.25).toFixed(1)} ${(t * 0.35).toFixed(1)} 0" fill="var(--branche)" opacity=".7"/></g>`;

function brin(graine) {
  const r = hasard(graine);
  const principale = rameau([[-12, 22], [70, 20], [140, 52], [232, 70]], 13, 3);
  const deux = rameau([[96, 32], [118, 60], [126, 86], [150, 112]], 6, 1.6);
  const trois = rameau([[168, 60], [182, 42], [200, 30], [226, 22]], 4.5, 1.2);
  let s = `<defs><radialGradient id="petale-${graine}" cx="0" cy="-6" r="20" gradientUnits="userSpaceOnUse">
    <stop offset="0" style="stop-color: var(--petale-coeur)"/><stop offset=".55" style="stop-color: var(--petale)"/><stop offset="1" style="stop-color: var(--bouton-fleur)"/></radialGradient></defs>`;
  s += [principale, deux, trois].map((b) => `<path d="${b.d}" fill="var(--branche)"/>`).join("");
  // grappes de fleurs et boutons le long des branches
  const places = [[principale, [0.3, 0.52, 0.7, 0.92]], [deux, [0.55, 0.98]], [trois, [0.6, 1]]];
  for (const [b, ts] of places) {
    for (const t of ts) {
      const [x, y] = b.pt(t);
      const n = 1 + Math.floor(r() * 2.6);
      for (let k = 0; k < n; k++) {
        const ox = (r() - 0.5) * 22, oy = (r() - 0.3) * 18;
        s += r() < 0.22 ? bouton(x + ox, y + oy, (r() - 0.5) * 70, 9 + r() * 3) : fleur(x + ox, y + oy, 15 + r() * 7, r() * 72, r, `petale-${graine}`);
      }
    }
  }
  return s;
}

function dessinerBranches(actif) {
  let b = document.getElementById("branches");
  if (!actif) { b?.remove(); return; }
  if (b) return;
  b = document.createElement("div");
  b.id = "branches";
  b.setAttribute("aria-hidden", "true");
  b.innerHTML = `<svg class="branche-haut" viewBox="-14 -12 280 168">${brin(7)}</svg><svg class="branche-bas" viewBox="-14 -12 280 168">${brin(23)}</svg>`;
  document.body.prepend(b);
}

// ------------------------------------------------------------------ particules
const canvas = () => document.getElementById("decor");
let anim = null;
let elements = [];
let type = null;
let teintes = { rose: "#f2b8c6", pluie: "#789" };

// décor « selon la saison », sauf pour les styles qui ont le leur : pétales (桜), lucioles les soirs de fête (祭),
// rien autour de la calligraphie ni au café, où le décor est déjà dessiné
function typeDuStyle() {
  const st = E.reglages.style;
  if (st === "sakura") return "sakura";
  if (st === "matsuri") return document.body.dataset.nuit === "true" ? "hotaru" : null;
  if (st === "shodo" || st === "kissa") return null;
  return typeAuto();
}

function typeAuto() {
  const mois = new Date().getMonth() + 1;
  if (mois >= 3 && mois <= 5) return "sakura";
  if (mois >= 6 && mois <= 8) return "hotaru";
  if (mois >= 9 && mois <= 11) return "momiji";
  return "yuki";
}

export function demarrerParticules() {
  const choix = E.reglages.particules;
  const t = reduitMouvement() || choix === "aucun" ? null : choix === "auto" ? typeDuStyle() : choix;
  if (t === type && anim) return;
  type = t;
  cancelAnimationFrame(anim);
  anim = null;
  const c = canvas();
  if (!c) return;
  const g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  if (!t) return;
  redimensionner();
  const n = { sakura: 26, momiji: 18, yuki: 60, hotaru: 22, ame: 70 }[t];
  elements = Array.from({ length: n }, () => nouveau(t, true));
  let avant = performance.now();
  const boucle = (maintenant) => {
    const dt = Math.min(50, maintenant - avant) / 16.7;
    avant = maintenant;
    if (!document.hidden) dessiner(g, dt);
    anim = requestAnimationFrame(boucle);
  };
  anim = requestAnimationFrame(boucle);
}

function redimensionner() {
  const c = canvas();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", () => type && redimensionner());

function nouveau(t, partout) {
  const W = innerWidth, H = innerHeight;
  const p = { x: Math.random() * W, y: partout ? Math.random() * H : -20, r: Math.random(), a: Math.random() * Math.PI * 2, v: Math.random() };
  if (t === "hotaru") { p.y = H * (0.35 + Math.random() * 0.65); p.ph = Math.random() * 6; }
  if (t === "ame") p.y = partout ? Math.random() * H : -40;
  return p;
}

function dessiner(g, dt) {
  const W = innerWidth, H = innerHeight;
  g.clearRect(0, 0, W, H);
  for (let i = 0; i < elements.length; i++) {
    const p = elements[i];
    if (type === "sakura" || type === "momiji") {
      p.y += (0.45 + p.v * 0.6) * dt;
      p.x += Math.sin(p.a + p.y / 60) * 0.6 * dt + 0.25 * dt;
      p.a += 0.015 * dt;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a * 2);
      g.globalAlpha = 0.55;
      if (type === "sakura") {
        g.fillStyle = teintes.rose;
        const s = 4 + p.r * 4;
        g.scale(1, Math.abs(Math.cos(p.a * 1.7)) * 0.7 + 0.3);
        g.beginPath();
        g.moveTo(0, -s);
        g.bezierCurveTo(s, -s, s, s * 0.6, 0, s);
        g.bezierCurveTo(-s, s * 0.6, -s, -s, 0, -s);
        g.fill();
      } else {
        g.fillStyle = ["#c2452d", "#d9772b", "#b8322a"][i % 3];
        const s = 5 + p.r * 4;
        g.scale(Math.abs(Math.cos(p.a)) * 0.6 + 0.4, 1);
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2 - Math.PI / 2;
          const rr = k % 2 ? s * 0.45 : s;
          g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        g.fill();
      }
      g.restore();
      if (p.y > H + 20 || p.x > W + 20) elements[i] = nouveau(type, false);
    } else if (type === "yuki") {
      p.y += (0.3 + p.v * 0.8) * dt;
      p.x += Math.sin(p.a + p.y / 80) * 0.35 * dt;
      g.globalAlpha = 0.75;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(p.x, p.y, 1.2 + p.r * 2.2, 0, Math.PI * 2);
      g.fill();
      if (p.y > H + 10) elements[i] = nouveau(type, false);
    } else if (type === "hotaru") {
      p.ph += 0.03 * dt;
      p.x += Math.cos(p.a) * 0.3 * dt;
      p.y += Math.sin(p.a) * 0.2 * dt;
      p.a += (Math.random() - 0.5) * 0.1 * dt;
      const lum = Math.max(0, Math.sin(p.ph)) ** 2;
      const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10);
      grad.addColorStop(0, `rgba(214, 240, 120, ${0.9 * lum})`);
      grad.addColorStop(1, "rgba(214, 240, 120, 0)");
      g.globalAlpha = 1;
      g.fillStyle = grad;
      g.fillRect(p.x - 10, p.y - 10, 20, 20);
      if (p.x < -20 || p.x > W + 20 || p.y < H * 0.2 || p.y > H + 20) elements[i] = nouveau(type, true);
    } else if (type === "ame") {
      p.y += (9 + p.v * 5) * dt;
      p.x -= 1.2 * dt;
      g.globalAlpha = 0.25;
      g.strokeStyle = teintes.pluie;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x + 2, p.y - 14);
      g.stroke();
      if (p.y > H + 20) elements[i] = nouveau(type, false);
    }
  }
  g.globalAlpha = 1;
}
