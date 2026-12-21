// Les énigmes : les questions de Hana. Chaque type a son interaction ; aucune ne traduit quoi que ce soit.
import { D, jeton, groupe } from "./donnees.js";
import { E, sauver } from "./etat.js";
import { el, svg, melanger, alea, vider, attendre } from "./ui.js";
import { phraseEl, motEl, libelle } from "./texte.js";
import { image, icone, forme, horlogeSVG } from "./images.js";
import { jouerPhrase, jouerKana, jouerMot, son, arreterVoix } from "./audio.js";
import { ecrireNombre, lireNombre } from "./nombres.js";
import { genererManche } from "./jeux.js";

// options : surReussite(), dejaResolue, graine, auto (lecture auto de la question), surIndice()
export function rendreEnigme(e, options = {}) {
  const boite = el(`div.enigme.type-${e.t}`);
  const ctx = { e, boite, options, indices: 0, fini: !!options.dejaResolue };
  if (e.q) boite.append(el("div.question", {}, el("span.marque-question", { "aria-hidden": "true" }, "問"), phraseEl(e.q)));
  if (e.img) boite.append(el("div.enigme-image", { html: image(e.img) }));
  const zone = el("div.zone");
  boite.append(zone);
  const pied = el("div.enigme-pied");
  const retour = el("div.retour", { "aria-live": "polite" });
  const boutonIndice = el("button.bouton.discret", { onclick: () => donnerIndice(ctx) }, "💡 ", libelle("ヒント", "indice"));
  if (!["libre", "nom", "jeu"].includes(e.t)) pied.append(boutonIndice);
  pied.append(retour);
  boite.append(pied);
  ctx.zone = zone;
  ctx.retour = retour;
  ctx.boutonIndice = boutonIndice;
  ctx.reussir = (rep) => reussir(ctx, rep);
  ctx.rater = () => rater(ctx);
  (TYPES[e.t] || (() => zone.append("?")))(ctx);
  if (ctx.fini) boite.classList.add("resolue");
  if (options.auto && e.q && !ctx.fini) setTimeout(() => jouerPhrase(e.q), 350);
  return boite;
}

function reussir(ctx, rep) {
  if (ctx.fini) return;
  ctx.fini = true;
  ctx.boite.classList.add("resolue");
  E.stats.bonnes++;
  son("bon");
  const tampon = el("div.tampon-reussite", { "aria-label": "せいかい" }, el("span", {}, "正解"));
  ctx.boite.append(tampon);
  // les décors de style s'en servent (feu d'artifice du style 祭)
  requestAnimationFrame(() => {
    const b = tampon.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent("kotonoha:reussite", { detail: { x: b.left + b.width / 2, y: b.top + b.height / 2 } }));
  });
  vider(ctx.retour).append(libelle("せいかい", "correct"));
  sauver();
  // le parcours automatique (tests/test_parcours.py) n'attend pas le tampon
  setTimeout(() => ctx.options.surReussite && ctx.options.surReussite(rep), window.__kotonohaTest ? 40 : 750);
}

function rater(ctx) {
  E.stats.fautes++;
  ctx.options.surFaute && ctx.options.surFaute();
  ctx.fautes = (ctx.fautes || 0) + 1;
  son("faux");
  vider(ctx.retour).append(el("span.faux", {}, "× "), libelle("ちがいます", "non"));
  ctx.boite.classList.remove("secoue");
  void ctx.boite.offsetWidth;
  ctx.boite.classList.add("secoue");
  if (ctx.fautes >= 2) ctx.boutonIndice.classList.add("brille");
  sauver();
}

function donnerIndice(ctx) {
  if (ctx.fini) return;
  ctx.indices++;
  E.stats.indices++;
  ctx.options.surIndice && ctx.options.surIndice();
  ctx.boutonIndice.classList.remove("brille");
  const e = ctx.e;
  // 1er indice : image d'aide si elle existe, sinon on fait écouter la question et on souligne les mots sans note
  if (ctx.indices === 1) {
    if (e.q) jouerPhrase(e.q);
    if (e.aide || e.indice) {
      // un indice en japonais : une phrase qui met sur la voie, ou un schéma
      const bloc = el("div.indice-bloc", {}, el("span.indice-marque", { "aria-hidden": "true" }, "💡"));
      if (e.aide) bloc.append(phraseEl(e.aide));
      if (e.indice) bloc.append(el("div.enigme-image", { html: image(e.indice) }));
      ctx.zone.before(bloc);
      if (e.aide) setTimeout(() => jouerPhrase(e.aide), 200);
      return;
    }
    ctx.boite.querySelectorAll(".question .mot.sans-note").forEach((m) => m.classList.add("surligne"));
    if (!ctx.boite.querySelector(".question .mot.sans-note")) ctx.indiceSuivant && ctx.indiceSuivant();
    return;
  }
  ctx.indiceSuivant && ctx.indiceSuivant();
}

// ------------------------------------------------------------------ choix (et réponses libres)
function optionEl(o) {
  if (o.img) return el("span.option-image", { html: image(o.img) });
  return phraseEl(o, { cliquable: false, ecoute: false });
}

function choix(ctx) {
  const { e, zone } = ctx;
  const grille = el("div.options" + (e.opts.some((o) => o.img) ? ".images" : ""));
  const boutons = e.opts.map((o, i) => {
    const b = el("button.option", { onclick: () => {
      if (ctx.fini || b.disabled) return;
      if (e.t === "libre") {
        E.vars[e.var] = e.vals[i];
        b.classList.add("choisie");
        return ctx.reussir(o);
      }
      if (i === e.a) { b.classList.add("juste"); ctx.reussir(o); }
      else { b.classList.add("fausse"); b.disabled = true; ctx.rater(); }
    } }, optionEl(o));
    const ligne = el("div.option-ligne", {}, b);
    if (!o.img && o.a) ligne.append(el("button.ecoute.petite", { "aria-label": "きく", onclick: () => jouerPhrase(o) }, "♪"));
    grille.append(ligne);
    return b;
  });
  if (ctx.fini && e.t !== "libre") boutons[e.a]?.classList.add("juste");
  if (ctx.fini && e.t === "libre" && E.vars[e.var]) {
    const i = e.vals.indexOf(E.vars[e.var]);
    if (i >= 0) boutons[i].classList.add("choisie");
  }
  ctx.indiceSuivant = () => {
    const faux = boutons.filter((b, i) => i !== e.a && !b.disabled);
    if (faux.length > 1) { const b = faux[Math.floor(Math.random() * faux.length)]; b.disabled = true; b.classList.add("ecartee"); }
  };
  zone.append(grille);
}

// ------------------------------------------------------------------ vrai ou faux : ○ ou × pour chaque affirmation
function vraiFaux(ctx) {
  const { e, zone } = ctx;
  const faites = new Set(ctx.fini ? e.a.map((_, i) => i) : []);
  // ○ et × dessinés (pas des caractères) : bien centrés quelle que soit la police
  const DESSIN_VF = ['<svg viewBox="0 0 20 20" width="1em" height="1em"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 20 20" width="1em" height="1em"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'];
  const lignes = e.affs.map((p, i) => {
    const ligne = el("div.vf-ligne", {}, el("div.vf-phrase", {}, phraseEl(p, { ecoute: false })));
    const boutons = el("div.vf-boutons");
    for (const [signe, vrai] of [["○", true], ["×", false]]) {
      const b = el(`button.vf-bouton${vrai ? ".maru" : ".batsu"}`, { lang: "ja", "aria-label": signe, onclick: () => {
        if (ctx.fini || faites.has(i)) return;
        if (vrai === e.a[i]) {
          faites.add(i);
          b.classList.add("choisi");
          ligne.classList.add("juste");
          son("clic");
          if (faites.size === e.a.length) ctx.reussir();
        } else {
          ligne.classList.remove("secoue");
          void ligne.offsetWidth;
          ligne.classList.add("secoue");
          ctx.rater();
        }
      } }, el("span.vf-signe", { "aria-hidden": "true", html: DESSIN_VF[vrai ? 0 : 1] }));
      if (faites.has(i) && vrai === e.a[i]) b.classList.add("choisi");
      boutons.append(b);
    }
    ligne.append(boutons);
    if (faites.has(i)) ligne.classList.add("juste");
    return ligne;
  });
  ctx.indiceSuivant = () => {
    const i = e.a.findIndex((_, k) => !faites.has(k));
    if (i >= 0) lignes[i].querySelector(e.a[i] ? ".maru" : ".batsu").classList.add("pulse");
  };
  zone.append(el("div.vrai-faux", {}, lignes));
}

// ------------------------------------------------------------------ cases à remplir (symboles, opérateurs)
function cases(ctx) {
  const { e, zone, boite } = ctx;
  const nb = e.reps[0].length;
  let rempli = ctx.fini ? [...e.reps[0]] : Array(nb).fill(null);
  // la question est affichée une seule fois : dans la zone, avec ses cases
  boite.querySelector(".question")?.remove();
  const phrase = el("div.cases-phrase");
  const tuilesEl = el("div.cases-tuiles");
  const dessiner = () => {
    vider(phrase);
    const rendu = phraseEl(e.q, { notes: true });
    let k = 0;
    rendu.querySelectorAll(".ponct").forEach((p) => {
      if (p.textContent.trim() !== "＿") return;
      const n = k++;
      const t = rempli[n];
      const c = el(`button.case-vide${t ? ".pleine" : ""}`, { "aria-label": "＿", onclick: () => {
        if (ctx.fini || !rempli[n]) return;
        rempli[n] = null;
        dessiner();
      } }, t ? motEl(t, { cliquable: false }) : "　");
      p.replaceWith(c);
    });
    phrase.append(el("span.marque-question", { "aria-hidden": "true" }, "問"), rendu);
  };
  const essayer = () => {
    if (rempli.some((t) => !t)) return;
    if (e.reps.some((r) => r.join("|") === rempli.join("|"))) {
      ctx.reussir();
      return;
    }
    ctx.rater();
    setTimeout(() => { if (!ctx.fini) { rempli = Array(nb).fill(null); dessiner(); } }, 650);
  };
  e.tuiles.forEach((t) => tuilesEl.append(el("button.tuile", { onclick: () => {
    if (ctx.fini) return;
    const n = rempli.indexOf(null);
    if (n < 0) return;
    rempli[n] = t;
    son("clic");
    dessiner();
    essayer();
  } }, motEl(t, { cliquable: false }))));
  ctx.indiceSuivant = () => {
    const bon = e.reps[0];
    const n = rempli.findIndex((t, k) => t !== bon[k]);
    if (n < 0) return;
    rempli = rempli.map((t, k) => (k < n ? t : k === n ? bon[n] : null));
    dessiner();
    essayer();
  };
  dessiner();
  zone.append(phrase, tuilesEl);
}

// ------------------------------------------------------------------ toucher une forme
function disposer(n, graine) {
  const r = alea(graine);
  const colonnes = n <= 3 ? n : n <= 4 ? 2 : 3;
  const lignes = Math.ceil(n / colonnes);
  const cases = melanger([...Array(colonnes * lignes).keys()], graine).slice(0, n);
  return cases.map((c) => ({
    x: ((c % colonnes) + 0.5 + (r() - 0.5) * 0.3) / colonnes,
    y: (Math.floor(c / colonnes) + 0.5 + (r() - 0.5) * 0.25) / lignes,
    l: lignes,
  }));
}

function toucher(ctx) {
  const { e, zone } = ctx;
  const n = e.scene.length;
  const pos = disposer(n, ctx.options.graine || JSON.stringify(e.scene));
  const lignes = pos[0]?.l || 1;
  const colonnes = n <= 3 ? n : n <= 4 ? 2 : 3;
  const scene = el("div.scene-formes", { style: { aspectRatio: `${colonnes * 1.5} / ${lignes}` } });
  const formes = e.scene.map((s, i) => {
    const [f, c, t] = s.split("/");
    const b = el("button.forme-bouton", { "aria-label": "", style: { left: `${pos[i].x * 100}%`, top: `${pos[i].y * 100}%` }, onclick: () => {
      if (ctx.fini || b.disabled) return;
      if (i === e.a) { b.classList.add("juste"); ctx.reussir(); }
      else { b.classList.add("fausse"); ctx.rater(); setTimeout(() => b.classList.remove("fausse"), 600); }
    } }, svg(`<svg viewBox="0 0 100 100">${forme(f, c, t || "big")}</svg>`));
    if (t === "small") b.classList.add("petite");
    scene.append(b);
    return b;
  });
  if (ctx.fini) formes[e.a]?.classList.add("juste");
  ctx.indiceSuivant = () => {
    const faux = formes.filter((b, i) => i !== e.a && !b.disabled);
    if (faux.length > 1) { const b = faux[0]; b.disabled = true; b.classList.add("ecartee"); }
  };
  zone.append(scene);
}

// ------------------------------------------------------------------ remettre dans l'ordre
function ordre(ctx) {
  const { e, zone } = ctx;
  const sans = (t) => t;
  let tuiles = e.tuiles.map((t, i) => ({ t, i }));
  const g = ctx.options.graine || e.tuiles.join("");
  tuiles = melanger(tuiles, g);
  if (tuiles.map((x) => x.t).join("|") === e.rep[0].join("|")) tuiles.reverse();
  const reponse = el("div.ordre-reponse", { "aria-label": "こたえ" });
  const banque = el("div.ordre-banque");
  const choisies = [];
  const dessiner = () => {
    vider(reponse);
    vider(banque);
    choisies.forEach((x, k) => reponse.append(el("button.tuile", { onclick: () => { if (!ctx.fini) { choisies.splice(k, 1); dessiner(); } } }, motEl(x.t, { cliquable: false }))));
    if (!choisies.length) reponse.append(el("span.ordre-vide", {}, "＿＿＿"));
    tuiles.filter((x) => !choisies.includes(x)).forEach((x) => banque.append(el("button.tuile", { onclick: () => { if (!ctx.fini) { choisies.push(x); son("clic"); dessiner(); } } }, motEl(x.t, { cliquable: false }))));
  };
  const valider = el("button.bouton.principal", { onclick: () => {
    if (ctx.fini) return;
    const seq = choisies.map((x) => x.t).join("|");
    if (e.rep.some((r) => r.join("|") === seq)) ctx.reussir({ k: choisies.map((x) => x.t) });
    else ctx.rater();
  } }, libelle("こたえる", "répondre"));
  if (ctx.fini) e.rep[0].forEach((t) => { const x = tuiles.find((y) => y.t === t && !choisies.includes(y)); if (x) choisies.push(x); });
  ctx.indiceSuivant = () => {
    const bon = e.rep[0];
    let k = 0;
    while (k < choisies.length && choisies[k].t === bon[k]) k++;
    choisies.splice(k);
    const x = tuiles.find((y) => y.t === bon[k] && !choisies.includes(y));
    if (x) choisies.push(x);
    dessiner();
  };
  dessiner();
  zone.append(reponse, banque, el("div.actions", {}, valider));
  void sans;
}

// ------------------------------------------------------------------ poser un objet
const POS_ZONES = (ref) => {
  const R = { x: 70, y: 50, t: 60 };
  const z = {
    on: [R.x + 30, R.y - 11 + (ref === "desk" ? 17 : ref === "chair" ? 28 : 14)],
    under: ref === "box" ? [R.x + 27, R.y + R.t + 19] : [R.x + 30, R.y + R.t - 15],
    left: [R.x - 18 - 17, R.y + R.t - 15],
    right: [R.x + R.t + 35, R.y + R.t - 15],
  };
  if (ref === "box") z.in = [R.x + 30, R.y + 19];
  return z;
};

function placer(ctx) {
  const { e, zone } = ctx;
  const zones = POS_ZONES(e.ref);
  const cadre = el("div.scene-placer");
  const dessiner = (rel) => {
    const R = { x: 70, y: 50, t: 60 };
    let s = `<path d="M10 ${R.y + R.t}L190 ${R.y + R.t}" stroke="var(--encre)" stroke-width="1.6" opacity=".3"/>`;
    if (e.ref === "box") s += `<path d="M${R.x + 8} ${R.y + R.t}L${R.x + 8} ${R.y + R.t + 38}M${R.x + 44} ${R.y + R.t}L${R.x + 44} ${R.y + R.t + 38}M10 ${R.y + R.t + 38}L190 ${R.y + R.t + 38}" stroke="var(--encre)" stroke-width="2" opacity=".35"/>`;
    const obj = rel ? icone(e.objet, zones[rel][0] - 17, zones[rel][1] - 17, 34) : "";
    if (e.ref === "box") s += icone("boxBack", R.x, R.y, R.t) + (rel === "in" ? obj : "") + icone("boxFront", R.x, R.y, R.t) + (rel && rel !== "in" ? obj : "");
    else s += icone(e.ref, R.x, R.y, R.t) + (rel ? obj : "");
    if (!ctx.fini) for (const [k, [x, y]] of Object.entries(zones)) s += `<circle class="zone-pose" data-rel="${k}" cx="${x}" cy="${y}" r="17"/>`;
    cadre.innerHTML = `<svg viewBox="0 0 200 ${e.ref === "box" ? 152 : 120}">${s}</svg>`;
    cadre.querySelectorAll(".zone-pose").forEach((c) => c.addEventListener("click", () => poser(c.dataset.rel)));
  };
  const poser = (rel) => {
    if (ctx.fini) return;
    son("clic");
    if (rel === e.a) { ctx.fini = false; dessinerPuisReussir(rel); }
    else { dessiner(rel); ctx.rater(); setTimeout(() => !ctx.fini && dessiner(null), 700); }
  };
  const dessinerPuisReussir = (rel) => { ctx.reussir(); dessiner(rel); };
  const main = el("div.main-objet", {}, svg(`<svg viewBox="0 0 100 100">${icone(e.objet)}</svg>`), el("span", {}, "→ ？"));
  dessiner(ctx.fini ? e.a : null);
  ctx.indiceSuivant = () => cadre.querySelector(`.zone-pose[data-rel="${e.a}"]`)?.classList.add("pulse");
  zone.append(cadre, main);
}

// ------------------------------------------------------------------ se déplacer sur une grille
function grille(ctx) {
  const { e, zone } = ctx;
  const n = e.taille || 5;
  let pos = [...e.depart];
  let trace = [[...pos]];
  const plateau = el("div.plateau", { style: { gridTemplateColumns: `repeat(${n}, 1fr)` } });
  const cases = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = el("div.case"); cases.push(c); plateau.append(c); }
  const pion = el("div.pion", { html: E.reglages.style !== "moderne" ? grue() : train() });
  const dessiner = () => {
    cases.forEach((c) => c.classList.remove("trace", "depart"));
    trace.forEach(([x, y]) => cases[y * n + x].classList.add("trace"));
    cases[e.depart[1] * n + e.depart[0]].classList.add("depart");
    cases[pos[1] * n + pos[0]].append(pion);
  };
  const bouger = (dx, dy) => {
    if (ctx.fini) return;
    const nx = pos[0] + dx, ny = pos[1] + dy;
    if (nx < 0 || ny < 0 || nx >= n || ny >= n) return;
    pos = [nx, ny];
    trace.push([...pos]);
    son("clic");
    dessiner();
  };
  const fl = (dir, dx, dy) => el("button.fleche-bouton", { "aria-label": "", onclick: () => bouger(dx, dy) }, svg(image(`fleche:${dir}`)));
  const commandes = el("div.commandes", {},
    el("div"), fl("haut", 0, -1), el("div"),
    fl("gauche", -1, 0), el("button.fleche-bouton.recommencer", { "aria-label": "↺", onclick: () => { pos = [...e.depart]; trace = [[...pos]]; dessiner(); } }, "↺"), fl("droite", 1, 0),
    el("div"), fl("bas", 0, 1), el("div"));
  const valider = el("button.bouton.principal", { onclick: () => {
    if (pos[0] === e.a[0] && pos[1] === e.a[1]) ctx.reussir();
    else { ctx.rater(); pos = [...e.depart]; trace = [[...pos]]; setTimeout(dessiner, 500); }
  } }, libelle("こたえる", "répondre"));
  if (ctx.fini) { pos = [...e.a]; }
  dessiner();
  ctx.indiceSuivant = () => cases[e.a[1] * n + e.a[0]].classList.add("pulse");
  zone.append(el("div.grille-jeu", {}, plateau, el("div", {}, commandes, el("div.actions", {}, valider))));
}

function grue() {
  return `<svg viewBox="0 0 100 100"><path d="M10 60L45 40L50 15L56 42L92 52L58 60L50 86L44 62Z" fill="var(--c-blanc)" stroke="var(--encre)" stroke-width="3" stroke-linejoin="round"/><path d="M50 15L44 8" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/></svg>`;
}
function train() {
  return `<svg viewBox="0 0 100 100"><rect x="18" y="20" width="64" height="60" rx="14" fill="var(--accent)" stroke="var(--encre)" stroke-width="3"/><rect x="28" y="30" width="44" height="22" rx="5" fill="var(--c-blanc)"/><circle cx="34" cy="66" r="5" fill="var(--c-jaune)"/><circle cx="66" cy="66" r="5" fill="var(--c-jaune)"/></svg>`;
}

// ------------------------------------------------------------------ régler l'horloge
function horloge(ctx) {
  const { e, zone } = ctx;
  let h = 12, m = 0;
  if (ctx.fini) [h, m] = e.a;
  const cadran = el("div.cadran");
  const dessiner = () => {
    cadran.innerHTML = `<svg viewBox="0 0 100 100">${horlogeSVG(h, m)}</svg>`;
  };
  cadran.addEventListener("click", (ev) => {
    if (ctx.fini) return;
    const r = cadran.getBoundingClientRect();
    const a = Math.atan2(ev.clientX - (r.left + r.width / 2), -(ev.clientY - (r.top + r.height / 2)));
    const deg = (a * 180 / Math.PI + 360) % 360;
    const dist = Math.hypot(ev.clientX - (r.left + r.width / 2), ev.clientY - (r.top + r.height / 2)) / (r.width / 2);
    if (dist > 0.62) m = (Math.round(deg / 30) * 5) % 60;
    else h = Math.round(deg / 30) % 12 || 12;
    son("clic");
    dessiner();
  });
  const regle = (etiquette, f) => el("div.regle", {}, el("button.rond", { onclick: () => { if (!ctx.fini) { f(-1); dessiner(); } } }, "◀"), etiquette, el("button.rond", { onclick: () => { if (!ctx.fini) { f(1); dessiner(); } } }, "▶"));
  const aiguille = (court) => svg(`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="var(--ligne)" stroke-width="2"/><path d="M20 20L20 ${court ? 10 : 5}" stroke="${court ? "var(--encre)" : "var(--accent)"}" stroke-width="${court ? 4 : 2.5}" stroke-linecap="round"/></svg>`, "aiguille-icone");
  const valider = el("button.bouton.principal", { onclick: () => {
    if (h % 12 === e.a[0] % 12 && m === e.a[1]) ctx.reussir();
    else ctx.rater();
  } }, libelle("こたえる", "répondre"));
  dessiner();
  ctx.indiceSuivant = () => { h = e.a[0]; dessiner(); };
  zone.append(el("div.horloge-jeu", {}, cadran, el("div.regles", {},
    regle(aiguille(true), (d) => { h = ((h - 1 + d + 12) % 12) + 1; }),
    regle(aiguille(false), (d) => { m = (m + d * 5 + 60) % 60; }),
    el("div.actions", {}, valider))));
}

// ------------------------------------------------------------------ associer mots et images
function apparier(ctx) {
  const { e, zone } = ctx;
  const g = ctx.options.graine || JSON.stringify(e.paires);
  const gauche = e.paires.map((p, i) => ({ p: p[0], i }));
  const droite = melanger(e.paires.map((p, i) => ({ img: p[1], i })), g);
  let selG = null, selD = null;
  const faits = new Set(ctx.fini ? e.paires.map((_, i) => i) : []);
  const colG = el("div.colonne"), colD = el("div.colonne");
  const bG = gauche.map((x) => el("button.paire", { onclick: () => { if (faits.has(x.i)) return; selG = x.i; maj(); essai(); } }, phraseEl(x.p, { cliquable: false, ecoute: false })));
  const bD = droite.map((x) => el("button.paire.image", { dataset: { img: x.img }, onclick: () => { if (faits.has(x.i)) return; selD = x.i; maj(); essai(); }, html: image(x.img) }));
  const maj = () => {
    bG.forEach((b, k) => { b.classList.toggle("choisie", selG === gauche[k].i); b.classList.toggle("faite", faits.has(gauche[k].i)); if (faits.has(gauche[k].i)) b.dataset.n = [...faits].indexOf(gauche[k].i) + 1; });
    bD.forEach((b, k) => { b.classList.toggle("choisie", selD === droite[k].i); b.classList.toggle("faite", faits.has(droite[k].i)); if (faits.has(droite[k].i)) b.dataset.n = [...faits].indexOf(droite[k].i) + 1; });
  };
  const essai = () => {
    if (selG === null || selD === null) return;
    if (selG === selD) {
      faits.add(selG);
      son("clic");
      jouerPhrase(e.paires[selG][0]);
      if (faits.size === e.paires.length) ctx.reussir();
    } else ctx.rater();
    selG = selD = null;
    maj();
  };
  ctx.indiceSuivant = () => { const i = e.paires.findIndex((_, k) => !faits.has(k)); if (i >= 0) { selG = i; selD = i; maj(); essai(); } };
  colG.append(...bG);
  colD.append(...bD);
  maj();
  zone.append(el("div.apparier", {}, colG, colD));
}

// ------------------------------------------------------------------ composer un nombre en kanji
function nombre(ctx) {
  const { e, zone } = ctx;
  let valeur = ctx.fini ? ecrireNombre(e.a) : "";
  const ecran = el("div.nombre-ecran", { lang: "ja", "aria-live": "polite" });
  const maj = () => { ecran.textContent = valeur || "　"; ecran.classList.toggle("vide", !valeur); };
  const touche = (signe) => el("button.touche.chiffre", { lang: "ja", onclick: () => {
    if (ctx.fini) return;
    if (signe === "ゼロ") valeur = "ゼロ";
    else if (valeur === "ゼロ") valeur = signe;
    else if (valeur.length < 8) valeur += signe;
    const id = signe === "ゼロ" ? "ゼロ" : signe;
    jouerMot(id);
    son("clic");
    maj();
  } }, signe);
  // seulement les signes déjà rencontrés (et ceux de la réponse) : le clavier grandit avec le joueur
  const bon = ecrireNombre(e.a);
  const connu = (k) => E.mots[k]?.vu || bon.includes(k);
  const pave = el("div.pave-nombres", {},
    ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "百", "千"].filter(connu).map(touche),
    connu("ゼロ") ? touche("ゼロ") : null,
    el("button.touche.effacer", { "aria-label": "⌫", onclick: () => { if (!ctx.fini) { valeur = valeur === "ゼロ" ? "" : valeur.slice(0, -1); maj(); } } }, "⌫"));
  const valider = el("button.bouton.principal", { onclick: () => {
    if (ctx.fini) return;
    const n = lireNombre(valeur);
    if (n === e.a) {
      // la réponse s'affiche en mots : un seul (三) ou un groupe (#三百六十五)
      const s = ecrireNombre(n);
      // un nombre absent des lettres devient un groupe le temps de l'afficher (bloc 十一 avec sa traduction)
      if (!D.mots[s] && !D.groupes[s] && [...s].every((c) => D.mots[c]))
        D.groupes[s] = { s, p: [...s], ru: [...s].map((c) => D.mots[c].ru ?? null), r: "" };
      ctx.reussir({ k: [jeton(s)] });
    }
    else ctx.rater();
  } }, libelle("こたえる", "répondre"));
  ctx.indiceSuivant = () => {
    // montre le premier signe de la réponse
    const bon = ecrireNombre(e.a);
    if (!bon.startsWith(valeur) || valeur === bon) valeur = "";
    valeur = bon.slice(0, valeur.length + 1);
    maj();
  };
  maj();
  zone.append(ecran, pave, el("div.actions", {}, valider));
}

// ------------------------------------------------------------------ écrire son nom en katakana
function nom(ctx) {
  const { zone } = ctx;
  let valeur = E.nom || "";
  const champ = el("div.nom-champ", { lang: "ja" });
  const maj = () => { champ.textContent = valeur || "　"; };
  const clavier = el("div.clavier");
  const lignes = D.tables.kata.filter((l) => l.some(Boolean));
  for (const l of lignes) {
    const r = el("div.clavier-ligne");
    for (const k of l) {
      if (!k) { r.append(el("span.touche.vide")); continue; }
      r.append(el("button.touche", { lang: "ja", onclick: () => { if (ctx.fini && E.nom) return; if (valeur.length < 10) valeur += k; jouerKana(k); maj(); } }, k));
    }
    clavier.append(r);
  }
  const petits = el("div.clavier-ligne", {}, ["ャ", "ュ", "ョ", "ッ", "ァ", "ィ", "ェ", "ォ"].map((k) => el("button.touche.petit", { onclick: () => { if (valeur.length < 10) valeur += k; maj(); } }, k)),
    el("button.touche.effacer", { "aria-label": "⌫", onclick: () => { valeur = valeur.slice(0, -1); maj(); } }, "⌫"));
  clavier.append(petits);
  const valider = el("button.bouton.principal", { onclick: () => {
    if (!valeur) return ctx.rater();
    E.nom = valeur;
    sauver();
    ctx.reussir();
  } }, libelle("こたえる", "répondre"));
  maj();
  const aide = E.reglages.aideFr ? el("p.aide-fr", {}, "Touche les signes pour entendre leur son, et compose ton prénom comme il se prononce.") : null;
  zone.append(champ, aide, clavier, el("div.actions", {}, valider));
}

// ------------------------------------------------------------------ écouter (kana) — utilisé par les mini-jeux
function ecoute(ctx) {
  const { e, zone } = ctx;
  const jouer = () => jouerKana(e.son);
  const grille = el("div.options.kana");
  const boutons = e.opts.map((k, i) => {
    const b = el("button.option.kana", { lang: "ja", onclick: () => {
      if (ctx.fini || b.disabled) return;
      if (i === e.a) { b.classList.add("juste"); ctx.reussir(); } else { b.classList.add("fausse"); b.disabled = true; ctx.rater(); }
    } }, k);
    grille.append(b);
    return b;
  });
  ctx.indiceSuivant = () => { const f = boutons.find((b, i) => i !== e.a && !b.disabled); if (f) { f.disabled = true; f.classList.add("ecartee"); } };
  zone.append(el("button.grosse-ecoute", { "aria-label": "きく", onclick: jouer }, "♪"), grille);
  if (!ctx.fini) setTimeout(jouer, 300);
}

// ------------------------------------------------------------------ mini-jeu : plusieurs manches générées
function jeu(ctx) {
  const { e, zone } = ctx;
  const total = e.tours || 5;
  let manche = 0;
  const progres = el("div.progres-jeu");
  const scene = el("div.scene-jeu");
  const r = alea(Date.now() >>> 0);
  const majProgres = () => { vider(progres); for (let i = 0; i < total; i++) progres.append(el(`span.pas${i < manche ? ".fait" : ""}`)); };
  const suivante = () => {
    majProgres();
    if (manche >= total) return ctx.reussir();
    vider(scene);
    const sous = genererManche(e.genre, r);
    scene.append(rendreEnigme(sous, { auto: true, surReussite: () => { manche++; suivante(); } }));
  };
  if (ctx.fini) { manche = total; majProgres(); zone.append(progres); return; }
  zone.append(progres, scene);
  suivante();
}

const TYPES = { choix, libre: choix, toucher, ordre, placer, grille, horloge, apparier, nom, ecoute, jeu, nombre,
  vrai_faux: vraiFaux, cases };

export { attendre, arreterVoix };
