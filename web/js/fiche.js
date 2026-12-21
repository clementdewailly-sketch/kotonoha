// Fiches : mot, kanji et kana. C'est ici que le joueur écrit ses notes et les vérifie.
import { D, exemples, parId, NATURE, KANJI_RE, kanaDe, motOuGroupe } from "./donnees.js";
import { E, infoMot, infoBloc, infoKanji, infoKana, sauver, messageOuvert, motVu } from "./etat.js";
import { el, ouvrirFenetre, vider } from "./ui.js";
import { phraseEl, rubyMot, rafraichirMot, rafraichirBlocs, motEl, libelle } from "./texte.js";
import { image } from "./images.js";
import { jouerMot, jouerPhrase, jouerKana, son } from "./audio.js";
import { verdictNote, valeurNombre } from "./verif.js";
import { lireNombre } from "./nombres.js";
import { verifierSucces } from "./succes.js";
import { recetteEl, recetteNombre, aUneRecette, rafraichirRecettes } from "./recette.js";

let surChangement = () => {};
export function brancherChangement(f) {
  surChangement = f;
}

function blocNote(info, empreintes, { titre, apresValidation, surSaisie, juste: verifier, placeholder, focus = true }) {
  const verdict = verifier ? (n) => ({ juste: verifier(n) }) : (n) => verdictNote(n, empreintes);
  const noteJuste = (n) => verdict(n).juste;
  let liste = false; // dernier essai refusé parce que la note est une liste de mots au hasard
  const zone = el("textarea.note-saisie", { rows: 2, placeholder: placeholder || "Ta note (en français) : ce que tu crois que ça veut dire…", "data-focus": focus ? "" : null });
  zone.value = info.note || "";
  const resultat = el("div.verdict");
  const bouton = el("button.bouton.principal", {}, libelle("たしかめる", "vérifier"));
  const majVerdict = (anime) => {
    vider(resultat);
    if (info.ok) {
      resultat.append(el(`span.sceau${anime ? ".tampon" : ""}`, { "aria-label": "正しい (validé)" }, "正"));
      apresValidation && apresValidation(anime);
    } else if (info.essais) {
      resultat.append(el("span.rate", {}, "×"), el("span.essais", {}, libelle("ちがいます", "pas encore")), el("small.compte", {}, `${info.essais}`));
      if (liste) resultat.append(el("small.conseil", {}, libelle("ひとつだけ", "une seule idée à la fois")));
    }
  };
  let minuteur;
  zone.addEventListener("input", () => {
    info.note = zone.value;
    if (info.ok && !noteJuste(info.note)) info.ok = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { sauver(); surSaisie && surSaisie(); majVerdict(false); }, 350);
  });
  bouton.addEventListener("click", () => {
    if (!zone.value.trim()) { zone.focus(); return; }
    info.note = zone.value;
    E.stats.verifs++;
    const v = verdict(info.note), juste = v.juste;
    liste = !!v.liste;
    if (juste && !info.ok) {
      if (!info.essais) E.stats.verifsDuPremierCoup++;
      info.ok = true;
      son("sceau");
    } else if (!juste) {
      info.essais = (info.essais || 0) + 1;
      info.ok = false;
      son("faux");
      resultat.classList.remove("secoue");
      void resultat.offsetWidth;
      resultat.classList.add("secoue");
    }
    sauver();
    surSaisie && surSaisie();
    majVerdict(true);
    verifierSucces();
  });
  majVerdict(false);
  return el("section.bloc-note", {}, titre ? el("h3", {}, titre) : null, zone, el("div.ligne-verif", {}, bouton, resultat));
}

// toucher le grand sceau : aller à la case de la note, en haut de la fiche
function ecrireDans(corps) {
  const z = corps.querySelector(".note-saisie");
  z?.scrollIntoView({ behavior: "smooth", block: "center" });
  z?.focus({ preventScroll: true });
}

// Traduction d'un bloc de nombres : juste si elle donne la bonne valeur (« 11 », « 365 », « 1 000 »)
const valeurNote = (n) => valeurNombre(n);

// Fiche d'un nombre : sa traduction entière à deviner, puis ses petits blocs, chacun avec sa fiche
export function ficheNombre(bloc, ids, rus) {
  const info = infoBloc(bloc);
  const valeur = lireNombre(bloc);
  const g = D.groupes?.[bloc];
  if (g) [ids, rus] = [g.p, g.ru];
  const corps = el("div.fiche");
  const titre = el("div.fiche-mot.fiche-nombre", { lang: "ja" });
  ids.forEach((id, k) => titre.append(el("span.piece-titre", {}, rubyMot(id, undefined, rus?.[k] ?? null))));
  const ecouter = () => jouerPhrase({ k: g ? ["#" + bloc] : ids });
  corps.append(el("header.fiche-tete", {}, titre,
    el("div.fiche-actions", {}, el("button.rond", { "aria-label": "きく (écouter)", onclick: ecouter }, "♪"))));
  corps.append(blocNote(info, [], {
    juste: (n) => valeurNote(n) === valeur,
    placeholder: "Ce nombre en entier…",
    surSaisie: () => { rafraichirBlocs(); surChangement(bloc); rafraichirRecettes(); },
  }));
  // le nombre naît de ses petits blocs (三 百 六 十 五), chacun avec ta note et sa fiche
  corps.append(el("section", {}, el("h3", {}, libelle("ひとつずつ", "un bloc à la fois")),
    el("div.zone-recette", {}, recetteNombre(bloc, ids, { ouvrirMot: (id) => ficheMot(id), ecrireMot: () => ecrireDans(corps) }))));
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
  ecouter();
}

// nombre : le bloc (十一) quand on touche un nombre dans une phrase
export function ficheMot(id, { nombre, ids, ru } = {}) {
  if (nombre && lireNombre(nombre) !== null) return ficheNombre(nombre, ids, ru);
  const m = D.mots[id];
  if (!m) return;
  const info = infoMot(id);
  if (!info.vu) info.vu = 1;
  const corps = el("div.fiche");
  const lecture = el("button.lecture", { "aria-label": "よみ (lecture)", title: "よみ", onclick: () => lecture.classList.toggle("visible") }, el("span.cache", {}, "よみ"), el("span.lu", {}, m.lu || m.r));
  corps.append(
    el("header.fiche-tete", {},
      el("div.fiche-mot", { lang: "ja" }, rubyMot(id)),
      el("div.fiche-actions", {},
        el("button.rond", { "aria-label": "きく (écouter)", onclick: () => jouerMot(id) }, "♪"),
        m.ru || /[ァ-ヶ]/.test(m.s) ? lecture : null)),
  );
  const revele = el("div.revele");
  const majRevele = (anime) => {
    vider(revele);
    if (!info.ok) return;
    if (m.img) revele.append(el("div.fiche-image", { html: image(m.img) }));
    const puces = el("div.puces");
    puces.append(el("span.puce", {}, NATURE[m.n] || m.n));
    if (m.base && D.mots[m.base]) puces.append(el("span.puce", {}, "もと：", motEl(m.base)));
    else if (m.base) puces.append(el("span.puce", { lang: "ja" }, "もと：" + m.base));
    if (m.contraire && D.mots[m.contraire] && motVu(m.contraire)) puces.append(el("span.puce", {}, "↔ ", motEl(m.contraire)));
    if (m.groupe && D.mots[m.groupe]) puces.append(el("span.puce", {}, "なかま：", motEl(m.groupe)));
    revele.append(puces);
    if (anime) revele.classList.add("apparait");
  };
  corps.append(blocNote(info, m.h, { apresValidation: majRevele, surSaisie: () => { rafraichirMot(id); surChangement(id); rafraichirRecettes(); } }));
  corps.append(revele);
  majRevele(false);

  const kanjis = [...new Set([...m.s].filter((c) => KANJI_RE.test(c)))];
  // 書 : l'ordre des traits de chaque kanji du mot
  if (E.reglages.style === "shodo" && kanjis.length) {
    corps.append(el("section.kakijun", {}, el("h3", {}, libelle("かきじゅん", "ordre des traits")), traceKanji(kanjis.slice(0, 6))));
  }
  if (aUneRecette(m)) {
    // le mot naît du mélange de ses caractères (avec tes notes sur chaque kanji)
    const zone = el("div.zone-recette", {}, recetteEl(id, {
      ouvrirKanji: ficheKanji,
      ouvrirKana: ficheKana,
      ouvrirMot: (c) => ficheMot(c),
      ecrireMot: () => ecrireDans(corps),
    }));
    const section = el("section", {}, el("h3", {}, libelle("もじ", "les caractères")), zone);
    corps.append(section);
  } else if (kanjis.length) {
    corps.append(el("section", {}, el("h3", {}, libelle("漢字", "kanji")),
      el("div.puces", {}, kanjis.map((k) => {
        const ik = E.kanji[k];
        return el("button.puce.kanji", { onclick: () => ficheKanji(k) }, el("span.k", {}, k), ik?.note ? el("small", {}, ik.note.slice(0, 14)) : null, ik?.ok ? el("span.mini-sceau", {}, "正") : null);
      }))));
  }
  if (E.debloque.dictionnaire && m.defn) {
    corps.append(el("section.dico", {}, el("h3", {}, libelle("じしょ", "dictionnaire")), phraseEl(m.defn)));
  }
  const ex = exemples(id).filter((x) => messageOuvert(x.msgId) && (E.messages[x.msgId]?.vu || E.messages[x.msgId]?.fini));
  if (ex.length) {
    const vus = new Set();
    const liste = el("ul.exemples");
    for (const x of ex) {
      const cle = x.phrase.k.join("|");
      if (vus.has(cle) || vus.size >= 10) continue;
      vus.add(cle);
      liste.append(el("li", {}, phraseEl(x.phrase, { notes: true }), el("small.source", {}, parId[x.msgId].msg.titre.k.map((t) => (t[0] === "~" ? t.slice(1) : motOuGroupe(t)?.s || "")).join(""))));
    }
    corps.append(el("section", {}, el("h3", {}, libelle("用例", "exemples")), liste));
  }
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
  jouerMot(id);
}

// ------------------------------------------------------------------ ordre des traits (style 書) : KanjiVG, chargé à la demande
let traits = null;
function chargerTraits() {
  traits ||= fetch("data/traits.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return traits;
}

// les kanji se tracent trait par trait, l'un après l'autre ; toucher un dessin le retrace.
// La classe « trace » n'est posée qu'une fois les tracés chargés (le fichier arrive après l'ouverture de la fiche).
function traceKanji(ks, grand = false) {
  const zone = el(`div.traces${grand ? ".grand" : ""}`);
  const boites = ks.map((k) => {
    const b = el("button.trace-kanji", { lang: "ja", "aria-label": `${k} : retracer` }, el("span.trace-repli", {}, k));
    zone.append(b);
    return b;
  });
  const lancer = (svg) => { svg.classList.remove("trace"); void svg.getBoundingClientRect(); svg.classList.add("trace"); };
  chargerTraits().then((t) => {
    let depart = 0.15;
    ks.forEach((k, j) => {
      const chemins = t[k];
      if (!chemins) return;
      const n = chemins.length;
      boites[j].innerHTML = `<svg viewBox="0 0 109 109" aria-hidden="true" style="--depart:${depart}s"><path class="trace-guide" d="M54.5 2V107M2 54.5H107"/>${chemins.map((d, i) =>
        `<path class="trace-trait" pathLength="1" d="${d}" style="--i:${i}"/>`).join("")}</svg>`;
      boites[j].title = `${n} traits`;
      depart += n * 0.55 + 0.3;
      const svg = boites[j].firstChild;
      boites[j].addEventListener("click", () => { svg.style.setProperty("--depart", "0s"); lancer(svg); });
      requestAnimationFrame(() => lancer(svg));
    });
  });
  return zone;
}

export function ficheKanji(k) {
  const info = infoKanji(k);
  const d = D.kanji[k];
  const corps = el("div.fiche");
  const grand = E.reglages.style === "shodo" ? traceKanji([k], true) : el("div.fiche-mot.kanji-grand", { lang: "ja" }, k);
  corps.append(el("header.fiche-tete", {}, grand));
  corps.append(blocNote(info, d ? d.h : [], { surSaisie: () => { surChangement(k); rafraichirRecettes(); } }));
  const mots = Object.keys(D.mots).filter((id) => D.mots[id].s.includes(k) && motVu(id));
  if (mots.length) corps.append(el("section", {}, el("h3", {}, libelle("ことば", "mots")), el("div.puces", {}, mots.map((id) => el("span.puce", {}, motEl(id))))));
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
}

export function ficheKana(k) {
  const info = infoKana(k);
  const d = D.kana[k];
  const corps = el("div.fiche");
  corps.append(el("header.fiche-tete", {}, el("div.fiche-mot.kana-grand", { lang: "ja" }, k),
    d?.a ? el("div.fiche-actions", {}, el("button.rond", { "aria-label": "きく (écouter)", onclick: () => jouerKana(k) }, "♪")) : null));
  corps.append(blocNote(info, d ? d.h : [], { surSaisie: () => { surChangement(k); rafraichirRecettes(); } }));
  const mots = Object.keys(D.mots).filter((id) => motVu(id) && kanaDe(id).includes(k)).slice(0, 24);
  if (mots.length) corps.append(el("section", {}, el("h3", {}, libelle("ことば", "mots")), el("div.puces", {}, mots.map((id) => el("span.puce", {}, motEl(id))))));
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
  jouerKana(k);
}

export { jouerPhrase };
