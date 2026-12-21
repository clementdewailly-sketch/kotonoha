// Une lettre de Hana : le texte, puis ses questions, puis sa réponse.
import { D, parId, ordre, motsDe, tousLesMotsDuMessage, idsDe } from "./donnees.js";
import { E, sauver, etatMessage, messageOuvert, messageFini, voirMots, chapitreFini } from "./etat.js";
import { el, vider, attendre, reduitMouvement } from "./ui.js";
import { phraseEl, libelle, motEl } from "./texte.js";
import { image } from "./images.js";
import { vignette, legende, ESTAMPES } from "./illustrations.js";
import { rendreEnigme } from "./enigmes.js";
import { jouerPhrase, jouerKana, jouerSegments, son, arreterVoix } from "./audio.js";
import { verifierSucces } from "./succes.js";
import { aller } from "./main.js";

const CHIFFRES = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"];

export function vertical() {
  const t = E.reglages.tategaki;
  if (t === "oui") return true;
  if (t === "non") return false;
  return ["ancien", "shodo"].includes(E.reglages.style) && window.innerWidth >= 760;
}

function ligneEl(l, i) {
  const li = el("div.ligne", { style: { "--i": i } });
  if (l.img) li.append(el("div.ligne-image", { html: image(l.img) }));
  if (l.t) li.append(phraseEl(l.t));
  if (l.kana) {
    const bloc = el("div.ligne-kana", { lang: "ja" });
    for (const vers of l.kana) {
      const v = el("span.vers");
      for (const k of vers) v.append(el("button.kana-lettre", { onclick: () => jouerKana(k) }, k));
      bloc.append(v);
    }
    bloc.append(el("button.ecoute", { "aria-label": "きく", onclick: () => jouerSegments([D.iroha], "いろは") }, "♪"));
    li.append(bloc);
  }
  return li;
}

export function ecranLettre(app, id) {
  const entree = parId[id];
  if (!entree || !messageOuvert(id)) return aller("carte");
  const { msg, chap, ci, mi } = entree;
  const st = etatMessage(id);
  const premiereFois = !st.vu;
  st.vu = true;
  st.indices = st.indices || 0;
  voirMots([...motsDe(msg.titre), ...msg.lignes.flatMap((l) => motsDe(l.t))]);
  sauver();

  const ecran = el(`section.ecran.ecran-lettre${vertical() ? ".tategaki" : ""}`);
  const couleurLigne = `var(--ligne-${chap.id})`;
  ecran.style.setProperty("--ligne-chapitre", couleurLigne);

  // en-tête : chapitre et numéro de la lettre (station)
  const tete = el("header.lettre-tete", {},
    el("button.bouton.discret.retour", { onclick: () => aller("carte") }, "← ", libelle("もどる", "carte")),
    el("div.station", {},
      el("span.station-code", {}, `${chap.secret ? "秘" : CHIFFRES[ci + 1]}-${String(mi + 1).padStart(2, "0")}`),
      el("span.station-chapitre", {}, phraseEl(chap.titre, { ecoute: false, notes: false }))));

  const feuille = el(`article.lettre${premiereFois && !reduitMouvement() ? ".arrivee" : ""}`, { lang: "ja" });
  feuille.append(el("h2.lettre-titre", {}, phraseEl(msg.titre, { ecoute: false })));
  const corps = el("div.lettre-corps");
  msg.lignes.forEach((l, i) => corps.append(ligneEl(l, i)));
  feuille.append(corps);
  feuille.append(el("div.signature", {}, motEl("ハナ"), el("span.sig-yori", {}, motEl("より")), el("span.sceau-hana", { "aria-hidden": "true" }, "花")));

  const lireTout = el("button.bouton.discret.lire-tout", { onclick: async () => {
    const phrases = msg.lignes.filter((l) => l.t).map((l) => l.t);
    const mon = Symbol();
    lireTout.dataset.lecture = "1";
    for (const p of phrases) { if (!lireTout.dataset.lecture) break; await jouerPhrase(p); await attendre(250); }
    delete lireTout.dataset.lecture;
    void mon;
  } }, "♪ ", libelle("きく", "tout écouter"));

  // questions de Hana
  const questions = el("section.questions", { lang: "ja" });
  const total = msg.enigmes.length;
  const compte = el("div.compte-questions");
  const majCompte = () => {
    vider(compte);
    for (let i = 0; i < total; i++) compte.append(el(`span.pas${st.resolues[i] ? ".fait" : ""}`));
  };
  const liste = el("div.liste-questions");
  const suite = el("div.suite");
  questions.append(el("div.questions-tete", {}, el("span.marque", { "aria-hidden": "true" }, "問"), compte), liste, suite);

  const afficherQuestion = (i, auto) => {
    const e = msg.enigmes[i];
    voirMots([...motsDe(e.q), ...(e.opts || []).flatMap(motsDe), ...(e.affs || []).flatMap(motsDe), ...(e.tuiles || []).flatMap(idsDe), ...(e.paires || []).flatMap(([p]) => motsDe(p))]);
    const bloc = rendreEnigme(e, {
      dejaResolue: !!st.resolues[i], auto, graine: `${id}-${i}`,
      surIndice: () => { st.indices++; },
      surReussite: (rep) => {
        st.resolues[i] = true;
        sauver();
        majCompte();
        if (rep && rep.k) bloc.after(el("div.ma-reponse", {}, phraseEl(rep, { ecoute: false })));
        suivant(i + 1);
      },
    });
    bloc.dataset.n = i + 1;
    liste.append(bloc);
    requestAnimationFrame(() => auto && bloc.scrollIntoView({ behavior: reduitMouvement() ? "auto" : "smooth", block: "center" }));
    return bloc;
  };

  const suivant = (i) => {
    if (i < total) {
      if (!st.resolues[i]) return afficherQuestion(i, true);
      afficherQuestion(i, false);
      return suivant(i + 1);
    }
    terminer();
  };

  const terminer = () => {
    const dejaFini = st.fini;
    st.fini = true;
    st.t = st.t || Date.now();
    vider(suite);
    if (msg.apres.length) {
      voirMots(msg.apres.flatMap(motsDe));
      const ps = el("div.post-scriptum");
      msg.apres.forEach((p) => ps.append(p.img
        ? el("figure.figure-apres", {}, el("div.ligne-image", { html: image(p.img) }), el("figcaption", {}, phraseEl(p)))
        : el("p", {}, phraseEl(p))));
      ps.append(el("div.signature.petite", {}, motEl("ハナ")));
      suite.append(ps);
      if (!dejaFini) setTimeout(() => jouerPhrase(msg.apres[0]), 900);
    }
    const prochain = ordre[entree.index + 1];
    const boutons = el("div.actions.fin-lettre");
    if (msg.fin && !dejaFini) {
      sauver();
      verifierSucces();
      setTimeout(() => ouvrirFin(msg), msg.apres.length ? 2600 : 600);
    }
    if (prochain && messageOuvert(prochain.msg.id) && !(prochain.chap.secret && !chap.secret)) {
      boutons.append(el("button.bouton.principal", { onclick: () => aller("lettre", prochain.msg.id) }, libelle("つぎへ", "lettre suivante"), " →"));
    }
    boutons.append(el("button.bouton", { onclick: () => aller("carte") }, libelle("もどる", "carte")));
    suite.append(boutons);
    if (!dejaFini) {
      son("page");
      if (msg.debloque) E.debloque[msg.debloque] = true;
      if (chapitreFini(chap) && !chap.messages.some((m) => E.messages[m.id]?.indices)) E.stats.chapitreSansIndice = true;
      sauver();
      verifierSucces();
      requestAnimationFrame(() => suite.scrollIntoView({ behavior: reduitMouvement() ? "auto" : "smooth", block: "center" }));
    }
  };

  majCompte();
  const conseil = entree.index === 0 && E.reglages.aideFr
    ? el("p.aide-fr.conseil", {}, "Touche un mot pour l'entendre et écrire ce que tu crois qu'il veut dire. Puis réponds aux questions de Hana, juste en dessous.")
    : null;
  // la première lettre d'un chapitre s'ouvre sur sa vignette
  const ouverture = mi === 0 && ESTAMPES[chap.id]
    ? el("figure.lettre-vignette", {}, el("div.cadre-estampe", { html: vignette(chap.id) }), el("figcaption", { lang: "ja", title: ESTAMPES[chap.id].fr }, legende(chap.id)))
    : null;
  ecran.append(tete);
  if (ouverture) ecran.append(ouverture);
  ecran.append(el("div.lettre-cadre", {}, feuille), el("div.lettre-outils", {}, conseil, lireTout), questions);
  app.append(ecran);
  if (vertical()) {
    // le texte vertical se lit de droite à gauche : on commence par la droite
    requestAnimationFrame(() => { corps.scrollLeft = corps.scrollWidth; });
  }
  const debut = () => suivant(0);
  if (premiereFois && !reduitMouvement()) {
    son("page");
    setTimeout(debut, 900 + msg.lignes.length * 120);
    if (msg.lignes[0]?.t) setTimeout(() => jouerPhrase(msg.lignes[0].t), 700);
  } else debut();
  void tousLesMotsDuMessage;
}

// ------------------------------------------------------------------ fin du jeu : la floraison
function ouvrirFin(msg) {
  const premiere = ordre.find((o) => o.msg.fin)?.msg.id === msg.id;
  arreterVoix();
  son("fin");
  const fin = el("div.ecran-fin", { role: "dialog" });
  const petales = el("div.petales-fin", { "aria-hidden": "true" });
  for (let i = 0; i < 40; i++) petales.append(el("span", { style: { "--x": Math.random(), "--d": Math.random(), "--t": 6 + Math.random() * 6 } }));
  fin.append(petales,
    el("div.fin-arbre", { html: image("icone:sakura-arbre") }),
    el("div.fin-texte", { lang: "ja" },
      el("p.fin-grand", {}, phraseEl({ k: ["言の葉"] }, { ecoute: false })),
      el("p", {}, phraseEl({ k: ["$name", "さん", "~、", "ありがとう", "~。"], a: null }, { ecoute: false })),
      ...(premiere
        ? [el("p.credits", {}, "Fin de la première partie. Hana t'attend au printemps."),
          el("p.credits", {}, "Ses lettres continuent : triangles, équations, forces, ondes… jusqu'aux nombres complexes. Et un secret s'est ouvert sur la carte : いろは.")]
        : [el("p.credits", {}, "Des traits 一 二 三 à la formule d'Euler : tu as tout déduit toi-même."),
          el("p.credits", {}, "Merci d'avoir joué. Hana t'attend au printemps.")]),
      el("button.bouton.principal", { onclick: () => { fin.remove(); aller("carte"); } }, libelle("おわり", "fin"))));
  document.body.append(fin);
  verifierSucces();
  void messageFini;
}
