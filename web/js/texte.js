// Affichage des phrases japonaises : chaque mot est cliquable, avec furigana et notes du joueur.
import { D, groupe } from "./donnees.js";
import { E, infoMot, montrerNotesMenus } from "./etat.js";
import { el, surAppuiLong } from "./ui.js";
import { jouerPhrase, jouerNom, jouerMot, jouerKana } from "./audio.js";

let ouvrirFiche = () => {};
export function brancherFiche(f) {
  ouvrirFiche = f;
}
export function fiche(id, opts) {
  ouvrirFiche(id, opts);
}

export function afficherFurigana(id) {
  const r = E.reglages.furigana;
  if (r === "toujours") return true;
  if (r === "jamais") return false;
  return !(E.mots[id] && E.mots[id].ok);
}

// ru : furigana imposés (pièce d'un groupe : 一 lu いっ dans 一分), null pour aucun
export function rubyMot(id, forcer, ru) {
  const m = D.mots[id];
  if (!m) return document.createTextNode(id);
  const r = ru === undefined ? m.ru : ru;
  if (!r) return document.createTextNode(m.s);
  const montrer = forcer ?? afficherFurigana(id);
  const frag = document.createDocumentFragment();
  for (const [base, rt] of r) {
    if (rt && montrer) frag.append(el("ruby", {}, base, el("rt", {}, rt)));
    else frag.append(base);
  }
  return frag;
}

function noteCourte(n) {
  const t = n.trim().split(/\n/)[0];
  return t.length > 16 ? t.slice(0, 15) + "…" : t;
}

// Un mot. options : cliquable (ouvre la fiche au clic), sinon appui long / clic droit seulement
const estChiffre = (id) => D.mots[id]?.n === "nombre" && "〇一二三四五六七八九十百千".includes(D.mots[id].s);

function blocNombre(ids, rus, { cliquable, notes }) {
  const bloc = ids.map((id) => D.mots[id].s).join("");
  const haut = el("span.bloc-haut");
  ids.forEach((id, k) => haut.append(motEl(id, { cliquable, notes: false, ru: rus[k] ?? null, bloc })));
  const b = el("span.bloc-nombre", { dataset: { bloc } }, haut);
  b._notes = notes;
  majBloc(b);
  return b;
}

function majBloc(b) {
  const bloc = b.dataset.bloc;
  const info = E.blocs?.[bloc];
  b.querySelector(":scope > .note")?.remove();
  b.classList.toggle("trouve", !!info?.ok);
  if (!b._notes || !E.reglages.notesSous) return;
  if (info?.ok && info.note) b.append(el("span.note.groupee", {}, noteCourte(info.note)));
  else {
    // pas encore trouvé : les notes des pièces, bout à bout, en italique (10 1)
    const morceaux = [...b.querySelectorAll(".mot")].map((m) => E.mots[m.dataset.id]?.note?.trim().split(/\n/)[0] || "");
    if (morceaux.some(Boolean)) b.append(el("span.note.degroupee", {}, noteCourte(morceaux.map((x) => x || "?").join(" "))));
  }
}

export function rafraichirBlocs() {
  document.querySelectorAll(".bloc-nombre").forEach(majBloc);
}

// L'indice de la fiche : le nombre décomposé en somme, 三百六十五 = 三×百 + 六×十 + 五 = 3 × 100 + 6 × 10 + 5
export function sommeBloc(bloc) {
  const note = (c) => E.mots[c]?.note?.trim().split(/\n/)[0] || "？";
  const termes = [];
  let chiffre = null;
  for (const c of bloc) {
    if ("十百千".includes(c)) {
      termes.push(chiffre ? [chiffre, c] : [c]);
      chiffre = null;
    } else {
      if (chiffre) termes.push([chiffre]);
      chiffre = c;
    }
  }
  if (chiffre) termes.push([chiffre]);
  return {
    jp: termes.map((t) => t.join("×")).join(" + "),
    fr: termes.map((t) => t.map(note).join(" × ")).join(" + "),
  };
}

export function motEl(tok, { cliquable = true, notes = true, ru, bloc } = {}) {
  if (tok[0] === "~") return el("span.ponct", {}, tok.slice(1));
  if (tok[0] === "#") {
    // groupe : les mots restent collés (lecture d'ensemble), mais chacun a sa fiche et sa note
    const g = groupe(tok);
    if (!g) return el("span", {}, tok.slice(1));
    const s = el("span.groupe-mots", { dataset: { g: tok.slice(1) } });
    // les nombres qui se suivent (十 一) forment un bloc : une seule traduction dessous, « 11 », une fois trouvée
    let i = 0;
    while (i < g.p.length) {
      let j = i;
      while (j < g.p.length && estChiffre(g.p[j])) j++;
      if (j - i >= 2) {
        const ids = g.p.slice(i, j), rus = g.ru.slice(i, j);
        s.append(blocNombre(ids, rus, { cliquable, notes }));
        i = j;
      } else {
        s.append(motEl(g.p[i], { cliquable, notes, ru: g.ru[i] ?? null }));
        i++;
      }
    }
    return s;
  }
  if (tok[0] === "%") {
    // suite de kana citée : chaque signe se fait entendre
    const s = el("span.kana-brut", { lang: "ja" });
    for (const k of tok.slice(1)) {
      const c = el("span.kana-signe", {}, k);
      if (cliquable) c.addEventListener("click", (e) => { e.stopPropagation(); jouerKana(k); });
      s.append(c);
    }
    return s;
  }
  if (tok[0] === "$") {
    const v = tok.slice(1);
    if (v === "name") {
      const s = el("span.mot.nom", { title: "" }, E.nom || "？");
      if (cliquable) s.addEventListener("click", (e) => { e.stopPropagation(); jouerNom(); });
      return s;
    }
    const id = E.vars[v];
    return id && (D.mots[id] || groupe(id)) ? motEl(id, { cliquable, notes }) : el("span.mot.vide", {}, "＿");
  }
  const m = D.mots[tok];
  if (!m) return el("span", {}, tok);
  const info = E.mots[tok];
  const note = info && info.note ? info.note : "";
  const s = el("span.mot", { dataset: { id: tok }, tabindex: cliquable ? "0" : null, role: cliquable ? "button" : null });
  if (!note) s.classList.add("sans-note");
  if (info && info.ok) s.classList.add("valide");
  s._ru = ru;
  s.append(el("span.jp", {}, rubyMot(tok, undefined, ru)));
  if (notes && note && E.reglages.notesSous) s.append(el("span.note", {}, noteCourte(note)));
  const opts = bloc ? { bloc } : undefined;
  if (cliquable) {
    s.addEventListener("click", (e) => { e.stopPropagation(); ouvrirFiche(tok, opts); });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrirFiche(tok, opts); } });
  } else surAppuiLong(s, () => ouvrirFiche(tok, opts));
  return s;
}

// Une phrase complète, avec bouton d'écoute
export function phraseEl(p, { cliquable = true, ecoute = true, notes = true, classe = "" } = {}) {
  const s = el(`span.phrase ${classe}`);
  // la ponctuation reste collée au mot (pas de 「、」 en début de ligne), les ouvrants au mot suivant
  let groupe = null, ouvrant = null;
  for (const t of p.k) {
    const m = motEl(t, { cliquable, notes });
    if (t[0] === "~" && "「（".includes(t[1])) { ouvrant = m; continue; }
    if (t[0] === "~" && groupe) { groupe.append(m); continue; }
    groupe = el("span.g", {}, ouvrant, m);
    ouvrant = null;
    s.append(groupe);
  }
  if (ouvrant) s.append(ouvrant);
  if (ecoute) {
    const b = el("button.ecoute", { "aria-label": "きく (écouter)", title: "きく", onclick: (e) => { e.stopPropagation(); jouerPhrase(p); } }, "♪");
    s.append(b);
  }
  return s;
}

// Rafraîchit les mots affichés après une modification de note (sans tout redessiner)
export function rafraichirMot(id) {
  document.querySelectorAll(`.mot[data-id="${CSS.escape(id)}"]`).forEach((s) => {
    const info = infoMot(id);
    s.classList.toggle("sans-note", !info.note);
    s.classList.toggle("valide", info.ok);
    const jp = s.querySelector(".jp");
    if (jp) jp.replaceChildren(rubyMot(id, undefined, s._ru));
    s.querySelector(".note")?.remove();
    if (info.note && E.reglages.notesSous) s.append(el("span.note", {}, noteCourte(info.note)));
  });
  document.querySelectorAll(`.libelle[data-id="${CSS.escape(id)}"]`).forEach((s) => sousTitre(s, id));
  rafraichirBlocs();
}

// Libellé d'interface en japonais (annotable par appui long / clic droit) + aide française éventuelle
// Sous le libellé : la note du joueur (même fausse : c'est son propre dictionnaire), sinon le français.
export function libelle(id, fr) {
  const m = D.mots[id];
  const s = el("span.libelle", { dataset: { id } }, el("span.jp", {}, m ? rubyMot(id) : id));
  s._fr = fr;
  sousTitre(s, id);
  surAppuiLong(s, () => ouvrirFiche(id));
  return s;
}

function sousTitre(s, id) {
  s.querySelector(":scope > .fr")?.remove();
  const info = E.mots[id];
  if (info?.note && montrerNotesMenus()) {
    s.append(el(`small.fr.note-menu${info.ok ? ".valide" : ""}`, { title: info.ok ? "正" : "" }, noteCourte(info.note)));
  } else if (s._fr && E.reglages.aideFr) s.append(el("small.fr", {}, s._fr));
}

export { jouerMot };
