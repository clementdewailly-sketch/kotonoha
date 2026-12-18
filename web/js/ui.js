// Petits outils d'interface : création d'éléments, fenêtres, messages.

export function el(tag, attrs = {}, ...enfants) {
  const [nom, ...classes] = tag.split(".");
  const e = document.createElement(nom || "div");
  if (classes.length) e.className = classes.join(" ");
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (k === "style" && typeof v === "object") for (const [p, x] of Object.entries(v)) p.startsWith("--") ? e.style.setProperty(p, x) : (e.style[p] = x);
    else if (k === "dataset") Object.assign(e.dataset, v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of enfants.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}

export function svg(html, cls = "") {
  const d = document.createElement("span");
  d.className = "svg " + cls;
  d.innerHTML = html;
  return d;
}

export function vider(e) {
  while (e.firstChild) e.firstChild.remove();
  return e;
}

export function melanger(t, graine) {
  const r = graine === undefined ? Math.random : alea(graine);
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// générateur pseudo-aléatoire reproductible (mêmes positions à chaque ouverture)
export function alea(graine) {
  let s = typeof graine === "string" ? [...graine].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) : graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const calque = () => document.getElementById("calque");
const pile = [];

// Fenêtre par-dessus l'écran ; renvoie une fonction pour la fermer.
export function ouvrirFenetre(contenu, { classe = "", surFermeture } = {}) {
  const c = calque();
  const fond = el("div.fenetre-fond");
  const boite = el(`div.fenetre ${classe}`, { role: "dialog", "aria-modal": "true" });
  const fermer = () => {
    const i = pile.indexOf(fermer);
    if (i < 0) return;
    pile.splice(i, 1);
    fond.classList.add("sortie");
    setTimeout(() => { fond.remove(); if (!c.children.length) c.hidden = true; }, 180);
    surFermeture && surFermeture();
  };
  const croix = el("button.fenetre-fermer", { "aria-label": "閉じる (fermer)", onclick: fermer }, "×");
  boite.append(croix, contenu);
  fond.append(boite);
  fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
  c.hidden = false;
  c.append(fond);
  pile.push(fermer);
  requestAnimationFrame(() => (boite.querySelector("textarea, [data-focus]") || croix).focus({ preventScroll: true }));
  return fermer;
}

export function fermerDerniere() {
  const f = pile[pile.length - 1];
  if (f) { f(); return true; }
  return false;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && fermerDerniere()) e.preventDefault();
});

export function toast(contenu, duree = 3200) {
  const t = el("div.toast", {}, contenu);
  document.getElementById("toasts").append(t);
  setTimeout(() => { t.classList.add("sortie"); setTimeout(() => t.remove(), 400); }, duree);
}

// Appui long (mobile) ou clic droit (PC) : ouvre la fiche d'un mot
export function surAppuiLong(e, action) {
  let minuteur;
  e.addEventListener("contextmenu", (ev) => { ev.preventDefault(); action(ev); });
  e.addEventListener("touchstart", (ev) => {
    minuteur = setTimeout(() => { minuteur = null; action(ev); e.dataset.long = "1"; }, 520);
  }, { passive: true });
  const annuler = () => { if (minuteur) clearTimeout(minuteur); };
  e.addEventListener("touchend", annuler);
  e.addEventListener("touchmove", annuler, { passive: true });
  e.addEventListener("click", (ev) => {
    if (e.dataset.long) { ev.preventDefault(); ev.stopImmediatePropagation(); delete e.dataset.long; }
  }, true);
}

export const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

export function reduitMouvement() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
