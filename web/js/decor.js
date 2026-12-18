// Thème (style, palette, police, taille) et décor animé : pétales, feuilles d'érable, neige, lucioles, pluie.
import { E } from "./etat.js";
import { reduitMouvement } from "./ui.js";

export const STYLES = [["ancien", "古", "ふるい", "ancien"], ["sakura", "桜", "花", "sakura"], ["moderne", "今", "あたらしい", "moderne"]];

export const PALETTES = {
  ancien: [["washi", "和紙", "papier"], ["ai", "藍", "indigo"], ["sakura", "桜", "cerisier"]],
  sakura: [["haru", "春", "printemps"], ["yozakura", "夜桜", "nuit"], ["hanaikada", "花筏", "pétales sur l'eau"]],
  moderne: [["eki", "駅", "gare"], ["yoru", "夜", "nuit"], ["matcha", "抹茶", "matcha"]],
};

export const POLICES = [
  ["auto", "自動", "selon le style"], ["mincho", "明朝", "mincho (imprimé)"], ["manuscrit", "教科書", "manuel scolaire"],
  ["pinceau", "筆", "pinceau"], ["rond", "丸", "rond"], ["gothique", "ゴシック", "bâton"],
];

const FAMILLES = {
  mincho: '"K Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif',
  manuscrit: '"K Manuscrit", "K Mincho", serif',
  pinceau: '"K Pinceau", "K Mincho", serif',
  rond: '"K Rond", "K Gothique", sans-serif',
  gothique: '"K Gothique", "Hiragino Sans", "Yu Gothic", sans-serif',
};

export function appliquerTheme() {
  const r = E.reglages;
  const b = document.body;
  b.dataset.style = r.style;
  if (!PALETTES[r.style].some(([p]) => p === r.palette)) r.palette = PALETTES[r.style][0][0];
  b.dataset.palette = r.palette;
  const police = r.police === "auto" ? ({ ancien: "mincho", sakura: "manuscrit", moderne: "gothique" }[r.style] || "mincho") : r.police;
  b.style.setProperty("--police-texte", FAMILLES[police]);
  b.style.setProperty("--echelle", r.taille);
  b.classList.toggle("sans-notes", !r.notesSous);
  b.classList.toggle("avec-aide-fr", !!r.aideFr);
  const st = getComputedStyle(b);
  teintes = { rose: st.getPropertyValue("--c-rose").trim() || "#f2b8c6", pluie: st.getPropertyValue("--encre-douce").trim() || "#789" };
  dessinerBranches(r.style === "sakura");
  demarrerParticules();
}

// ------------------------------------------------------------------ style 桜 : branches de cerisier en fleurs
function fleur(x, y, t, ouverte = true) {
  if (!ouverte) return `<ellipse cx="${x}" cy="${y}" rx="${t * 0.45}" ry="${t * 0.6}" fill="var(--bouton-fleur)"/>`;
  let p = "";
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 * Math.PI) / 180;
    const cx = x + Math.sin(a) * t * 0.55, cy = y - Math.cos(a) * t * 0.55;
    p += `<ellipse cx="${cx}" cy="${cy}" rx="${t * 0.36}" ry="${t * 0.5}" transform="rotate(${i * 72} ${cx} ${cy})" fill="var(--petale)"/>`;
  }
  return p + `<circle cx="${x}" cy="${y}" r="${t * 0.18}" fill="var(--coeur-fleur)"/>`;
}

function branche(graine) {
  let x = graine >>> 0;
  const r = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  let s = `<path d="M-10 18 C 80 40, 150 30, 240 70 S 360 120, 420 110" fill="none" stroke="var(--branche)" stroke-width="9" stroke-linecap="round"/>
    <path d="M150 34 C 170 70, 160 100, 190 130" fill="none" stroke="var(--branche)" stroke-width="5" stroke-linecap="round"/>
    <path d="M280 92 C 300 60, 330 50, 360 40" fill="none" stroke="var(--branche)" stroke-width="4" stroke-linecap="round"/>
    <path d="M60 30 C 70 55, 60 75, 80 95" fill="none" stroke="var(--branche)" stroke-width="3.5" stroke-linecap="round"/>`;
  const points = [[40, 26], [70, 40], [95, 34], [130, 40], [165, 60], [175, 95], [188, 125], [215, 58], [250, 76], [290, 88],
    [310, 62], [345, 44], [370, 112], [405, 108], [62, 60], [82, 90], [230, 70], [330, 105]];
  for (const [px, py] of points) s += fleur(px + (r() - 0.5) * 8, py + (r() - 0.5) * 8, 9 + r() * 6, r() > 0.15);
  return s;
}

function dessinerBranches(actif) {
  let b = document.getElementById("branches");
  if (!actif) { b?.remove(); return; }
  if (b) return;
  b = document.createElement("div");
  b.id = "branches";
  b.setAttribute("aria-hidden", "true");
  b.innerHTML = `<svg class="branche-haut" viewBox="0 0 420 150">${branche(7)}</svg><svg class="branche-bas" viewBox="0 0 420 150">${branche(23)}</svg>`;
  document.body.prepend(b);
}

export { fleur };

// ------------------------------------------------------------------ particules
const canvas = () => document.getElementById("decor");
let anim = null;
let elements = [];
let type = null;
let teintes = { rose: "#f2b8c6", pluie: "#789" };

function typeAuto() {
  const mois = new Date().getMonth() + 1;
  if (mois >= 3 && mois <= 5) return "sakura";
  if (mois >= 6 && mois <= 8) return "hotaru";
  if (mois >= 9 && mois <= 11) return "momiji";
  return "yuki";
}

export function demarrerParticules() {
  const choix = E.reglages.particules;
  const t = reduitMouvement() || choix === "aucun" ? null : choix === "auto" ? (E.reglages.style === "sakura" ? "sakura" : typeAuto()) : choix;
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
