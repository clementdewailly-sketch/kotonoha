// セーブ : trois emplacements de partie. Changer de partie, en commencer une nouvelle, en effacer une.
import { E, listerEmplacements, changerEmplacement, nouvellePartie, effacerEmplacement } from "./etat.js";
import { el, vider, ouvrirFenetre, toast } from "./ui.js";
import { libelle } from "./texte.js";
import { appliquerTheme } from "./decor.js";
import { son } from "./audio.js";
import { aller } from "./main.js";

const KANJI = ["", "一", "二", "三", "四", "五"];

function duree(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h${String(m).padStart(2, "0")}` : `${m}min`;
}

function confirmer(titre, aideFr, action, danger = true) {
  const fermer = ouvrirFenetre(el("div.confirmation", {},
    el("h2", {}, titre),
    E.reglages.aideFr && aideFr ? el("p.aide-fr", {}, aideFr) : null,
    el("div.actions", {},
      el("button.bouton", { onclick: () => fermer() }, libelle("やめる", "annuler")),
      el(`button.bouton${danger ? ".danger" : ".principal"}`, { onclick: async () => { fermer(); await action(); } }, libelle("はい", "oui")))));
}

export async function ecranSauvegardes(app) {
  const liste = await listerEmplacements();
  if (document.body.dataset.ecran !== "sauvegardes") return; // on a changé d'écran entre-temps
  const redessiner = () => { vider(app); ecranSauvegardes(app); };
  const ecran = el("section.ecran.ecran-sauvegardes", {}, el("h1", {}, libelle("セーブ", "parties")));
  if (E.reglages.aideFr) ecran.append(el("p.aide-fr", {}, "Trois parties indépendantes. Les réglages sont communs ; les lettres, les notes et les progrès sont propres à chaque partie."));
  const grille = el("div.emplacements");
  for (const { n, actuel, resume: r } of liste) {
    const carte = el(`div.emplacement${actuel ? ".actuel" : ""}${r ? "" : ".vide"}`);
    carte.append(el("div.emplacement-numero", { lang: "ja" }, KANJI[n]));
    const infos = el("div.emplacement-infos");
    if (r) {
      infos.append(
        el("strong.emplacement-nom", { lang: "ja" }, r.nom || "・・・", actuel ? el("span.badge-actuel", {}, "今") : null),
        el("div.emplacement-ligne", {}, libelle("てがみ", "lettres"), el("span", {}, `${r.lettres} / ${r.total}`)),
        el("div.emplacement-ligne", {}, libelle("メモ", "notes"), el("span", {}, `${r.notes}`)),
        el("div.emplacement-ligne", {}, libelle("時間", "temps"), el("span", {}, duree(r.temps))),
        r.date ? el("small.emplacement-date", {}, new Date(r.date).toLocaleDateString("fr-FR")) : null);
    } else infos.append(el("strong.emplacement-nom", {}, libelle("なし", "vide")));
    carte.append(infos);

    const actions = el("div.emplacement-actions");
    if (actuel) {
      actions.append(el("button.bouton.principal", { onclick: () => aller("titre") }, libelle("つづける", "continuer")));
      actions.append(el("button.bouton.danger", { onclick: () => confirmer(libelle("はじめから", "recommencer cette partie ?"),
        "Les lettres, les notes et les progrès de cette partie seront effacés. Les autres parties ne bougent pas.",
        async () => { await nouvellePartie(n); son("clic"); aller("titre"); }) }, libelle("はじめから", "recommencer")));
    } else if (r) {
      actions.append(el("button.bouton.principal", { onclick: async () => {
        if (!(await changerEmplacement(n))) return toast("Changement de partie impossible (sauvegarde refusée).");
        appliquerTheme();
        son("bon");
        aller("titre");
      } }, libelle("えらぶ", "jouer cette partie")));
      actions.append(el("button.bouton.discret", { onclick: () => confirmer(libelle("消す", "effacer cette partie ?"),
        "Cette partie sera définitivement effacée (exporte-la avant si tu veux la garder).",
        async () => { await effacerEmplacement(n); redessiner(); }) }, libelle("消す", "effacer")));
    } else {
      actions.append(el("button.bouton.principal", { onclick: () => confirmer(libelle("はじめる", "nouvelle partie ?"),
        "Ta partie actuelle est rangée dans son emplacement ; tu pourras y revenir quand tu veux.",
        async () => {
          if (!(await nouvellePartie(n))) return toast("Nouvelle partie impossible (sauvegarde refusée).");
          son("clic");
          aller("titre");
        }, false) }, libelle("はじめる", "nouvelle partie")));
    }
    carte.append(actions);
    grille.append(carte);
  }
  ecran.append(grille);
  app.append(ecran);
}
