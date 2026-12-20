// Fiches : mot, kanji et kana. C'est ici que le joueur écrit ses notes et les vérifie.
import { D, exemples, parId, NATURE, KANJI_RE, kanaDe, motOuGroupe } from "./donnees.js";
import { E, infoMot, infoBloc, infoKanji, infoKana, sauver, messageOuvert, motVu } from "./etat.js";
import { el, ouvrirFenetre, vider } from "./ui.js";
import { phraseEl, rubyMot, rafraichirMot, rafraichirBlocs, motEl, libelle } from "./texte.js";
import { image } from "./images.js";
import { jouerMot, jouerPhrase, jouerKana, son } from "./audio.js";
import { noteJuste as noteJusteMot } from "./verif.js";
import { lireNombre } from "./nombres.js";
import { verifierSucces } from "./succes.js";
import { recetteEl, aUneRecette, STYLES_RECETTE } from "./recette.js";
import { APERCU } from "./apercu.js";

let surChangement = () => {};
export function brancherChangement(f) {
  surChangement = f;
}

function blocNote(info, empreintes, { titre, apresValidation, surSaisie, juste: verifier, placeholder, focus = true }) {
  const noteJuste = verifier || ((n) => noteJusteMot(n, empreintes));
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
    const juste = noteJuste(info.note);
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

// Traduction d'un bloc de nombres : juste si elle donne la bonne valeur (« 11 », « 365 », « 1 000 »)
const valeurNote = (n) => {
  const t = n.trim().split(/\n/)[0].replace(/[\s\u00a0\u202f.,']/g, "");
  return /^-?\d+$/.test(t) ? Number(t) : null;
};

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
    surSaisie: () => { rafraichirBlocs(); surChangement(bloc); },
  }));
  const tuiles = el("div.tuiles-pieces");
  ids.forEach((id, k) => {
    const i = E.mots[id];
    tuiles.append(el(`button.tuile-piece${i?.ok ? ".valide" : ""}`, { dataset: { id }, onclick: () => ficheMot(id) },
      el("span.tuile-k", { lang: "ja" }, D.mots[id].s),
      el("span.tuile-note", {}, i?.note?.trim().split(/\n/)[0] || "？")));
  });
  corps.append(el("section", {}, el("h3", {}, libelle("ひとつずつ", "un bloc à la fois")), tuiles));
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
  const lecture = el("button.lecture", { "aria-label": "よみ (lecture)", title: "よみ", onclick: () => lecture.classList.toggle("visible") }, el("span.cache", {}, "よみ"), el("span.lu", {}, m.r));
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
  corps.append(blocNote(info, m.h, { apresValidation: majRevele, surSaisie: () => { rafraichirMot(id); surChangement(id); } }));
  corps.append(revele);
  majRevele(false);

  if (E.debloque.dictionnaire && m.defn) {
    corps.append(el("section.dico", {}, el("h3", {}, libelle("じしょ", "dictionnaire")), phraseEl(m.defn)));
  }
  const kanjis = [...new Set([...m.s].filter((c) => KANJI_RE.test(c)))];
  if (aUneRecette(m)) {
    // le mot naît du mélange de ses caractères (avec tes notes sur chaque kanji)
    const zone = el("div.zone-recette");
    const dessiner = () => zone.replaceChildren(recetteEl(id, E.reglages.recette || "nijimi", ficheKanji));
    dessiner();
    const section = el("section", {}, el("h3", {}, libelle("漢字", "kanji")), zone);
    if (APERCU) {
      const choix = el("div.choix-recette");
      for (const [cle, nom] of Object.entries(STYLES_RECETTE)) {
        const b = el(`button${(E.reglages.recette || "nijimi") === cle ? ".actif" : ""}`, { lang: "ja", onclick: () => {
          E.reglages.recette = cle; sauver();
          choix.querySelectorAll("button").forEach((x) => x.classList.toggle("actif", x === b));
          dessiner();
        } }, nom);
        choix.append(b);
      }
      section.append(choix);
    }
    corps.append(section);
  } else if (kanjis.length) {
    corps.append(el("section", {}, el("h3", {}, libelle("漢字", "kanji")),
      el("div.puces", {}, kanjis.map((k) => {
        const ik = E.kanji[k];
        return el("button.puce.kanji", { onclick: () => ficheKanji(k) }, el("span.k", {}, k), ik?.note ? el("small", {}, ik.note.slice(0, 14)) : null, ik?.ok ? el("span.mini-sceau", {}, "正") : null);
      }))));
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

export function ficheKanji(k) {
  const info = infoKanji(k);
  const d = D.kanji[k];
  const corps = el("div.fiche");
  corps.append(el("header.fiche-tete", {}, el("div.fiche-mot.kanji-grand", { lang: "ja" }, k)));
  corps.append(blocNote(info, d ? d.h : [], { surSaisie: () => surChangement(k) }));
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
  corps.append(blocNote(info, d ? d.h : [], { surSaisie: () => surChangement(k) }));
  const mots = Object.keys(D.mots).filter((id) => motVu(id) && kanaDe(id).includes(k)).slice(0, 24);
  if (mots.length) corps.append(el("section", {}, el("h3", {}, libelle("ことば", "mots")), el("div.puces", {}, mots.map((id) => el("span.puce", {}, motEl(id))))));
  ouvrirFenetre(corps, { classe: "fenetre-fiche" });
  jouerKana(k);
}

export { jouerPhrase };
