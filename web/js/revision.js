// ふくしゅう : révision espacée (boîtes de Leitner) des mots que le joueur a annotés.
import { D, exemples } from "./donnees.js";
import { E, sauver, motsVus } from "./etat.js";
import { el, vider, melanger } from "./ui.js";
import { libelle, rubyMot, phraseEl } from "./texte.js";
import { image } from "./images.js";
import { jouerMot, son } from "./audio.js";
import { verifierSucces } from "./succes.js";

const JOUR = 86400000;
const INTERVALLES = [0, 1, 2, 4, 8, 16, 35, 70];

function srs(id) {
  return (E.mots[id].srs ||= { b: 0, d: 0 });
}

export function aReviser() {
  const maintenant = Date.now();
  return motsVus().filter((id) => E.mots[id].note && E.mots[id].note.trim() && D.mots[id].n !== "ui" && srs(id).d <= maintenant);
}

export function nbAReviser() {
  return aReviser().length;
}

export function ecranRevision(app) {
  const dus = aReviser();
  const annotes = motsVus().filter((id) => E.mots[id].note && D.mots[id].n !== "ui");
  const ecran = el("section.ecran.ecran-revision", {}, el("h1", {}, libelle("ふくしゅう", "révision")));
  if (!annotes.length) {
    ecran.append(el("p.vide", {}, E.reglages.aideFr ? "Annote des mots dans les lettres : ils reviendront ici au bon moment pour que tu les retiennes." : "・・・"));
    app.append(ecran);
    return;
  }
  const intro = el("div.revision-intro", {},
    el("p.gros-chiffre", {}, String(dus.length)),
    E.reglages.aideFr ? el("p.aide-fr", {}, dus.length ? "cartes à revoir aujourd'hui" : "Rien à revoir pour l'instant. Tu peux t'entraîner quand même.") : null,
    el("button.bouton.principal.grand", { onclick: () => session(app, dus.length ? dus : melanger(annotes).slice(0, 10)) }, libelle("はじめる", "commencer")));
  ecran.append(intro);
  app.append(ecran);
}

function session(app, liste) {
  let file = melanger(liste).slice(0, 25);
  const total = file.length;
  let faits = 0;
  vider(app);
  const ecran = el("section.ecran.ecran-revision");
  const progres = el("div.barre", {}, el("span"));
  const carte = el("div.carte-revision");
  ecran.append(el("div.barre-jeu", {}, el("h1", {}, libelle("ふくしゅう")), progres), carte);
  app.append(ecran);

  const suivante = () => {
    progres.firstChild.style.width = `${(faits / total) * 100}%`;
    vider(carte);
    if (!file.length) {
      son("fin");
      carte.append(el("div.revision-fin", {}, el("span.sceau.grand", {}, "了"), el("p", {}, `${faits}`), el("button.bouton.principal", { onclick: () => { vider(app); ecranRevision(app); } }, libelle("もどる", "retour"))));
      verifierSucces();
      return;
    }
    const id = file[0];
    const m = D.mots[id];
    const info = E.mots[id];
    const ex = exemples(id).find((x) => E.messages[x.msgId]?.vu);
    const recto = el("div.recto", {},
      el("div.revision-mot", { lang: "ja" }, rubyMot(id)),
      el("button.rond", { onclick: () => jouerMot(id), "aria-label": "きく" }, "♪"),
      ex ? el("div.revision-exemple", {}, phraseEl(ex.phrase, { cliquable: false, notes: false })) : null);
    const verso = el("div.verso", { hidden: true },
      info.ok && m.img ? el("div.revision-image", { html: image(m.img) }) : null,
      el("p.revision-note", {}, info.note),
      info.ok ? el("span.mini-sceau", {}, "正") : null,
      el("div.actions", {},
        el("button.bouton.non", { onclick: () => noter(false) }, libelle("わからなかった", "je ne savais pas")),
        el("button.bouton.principal", { onclick: () => noter(true) }, libelle("わかった", "je savais"))));
    const montrer = el("button.bouton.principal.grand", { onclick: () => { verso.hidden = false; montrer.remove(); } }, libelle("メモ", "voir ma note"));
    carte.append(recto, montrer, verso);
    jouerMot(id);
    const noter = (ok) => {
      const s = srs(id);
      E.stats.revisions++;
      if (ok) {
        s.b = Math.min(INTERVALLES.length - 1, s.b + 1);
        s.d = Date.now() + INTERVALLES[s.b] * JOUR - 3600000;
        file.shift();
        faits++;
        son("bon");
      } else {
        s.b = 1;
        s.d = Date.now() + JOUR - 3600000;
        file.push(file.shift());
        son("page");
      }
      sauver();
      suivante();
    };
  };
  suivante();
}

