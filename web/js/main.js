// Démarrage et navigation.
import * as P from "./plateforme.js";
import { chargerDonnees, D, ordre } from "./donnees.js";
import { E, chargerEtat, sauver, messageCourant } from "./etat.js";
import { el, vider, toast, fermerDerniere } from "./ui.js";
import { appliquerTheme } from "./decor.js";
import { brancherFiche, libelle } from "./texte.js";
import { ficheMot } from "./fiche.js";
import { ecranTitre, ecranCarte, ecranKana, ecranRecords, ecranIntro } from "./ecrans.js";
import { ecranLettre } from "./lettre.js";
import { ecranCarnet } from "./carnet.js";
import { ecranRevision, nbAReviser } from "./revision.js";
import { ecranJeux } from "./jeux.js";
import { ecranReglages } from "./reglages.js";
import { ecranSauvegardes } from "./sauvegardes.js";
import { arreterVoix, musiqueDemarrer, musiqueVolume, prechargerSons } from "./audio.js";
import { verifierSucces } from "./succes.js";
import { APERCU } from "./apercu.js";
import { brancherCentrage } from "./centrage.js";

const ECRANS = {
  titre: ecranTitre, carte: ecranCarte, lettre: ecranLettre, carnet: ecranCarnet, kana: ecranKana,
  revision: ecranRevision, jeux: ecranJeux, records: ecranRecords, reglages: ecranReglages, intro: ecranIntro,
  sauvegardes: ecranSauvegardes,
};

const NAV = [
  ["carte", "便", "てがみ", "lettres"], ["carnet", "帳", "ノート", "carnet"], ["kana", "あ", "五十音", "kana"],
  ["revision", "復", "ふくしゅう", "révision"], ["jeux", "遊", "あそび", "jeux"], ["records", "録", "きろく", "progrès"],
  ["reglages", "設", "せってい", "réglages"],
];

let ecranActuel = null;
export const etatMaj = { texte: "", info: null };

export function aller(nom, arg) {
  while (fermerDerniere());
  arreterVoix();
  const app = document.getElementById("app");
  vider(app);
  ecranActuel = nom;
  document.body.dataset.ecran = nom;
  const surFond = nom === "titre" || nom === "intro";
  document.getElementById("nav").hidden = surFond;
  dessinerNav();
  (ECRANS[nom] || ecranTitre)(app, arg);
  app.scrollTop = 0;
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
  if (nom !== "intro") history.replaceState(null, "", location.pathname + location.search + `#${nom}`);
}

function dessinerNav() {
  const nav = vider(document.getElementById("nav"));
  const dus = nbAReviser();
  nav.append(el("button.nav-maison", { onclick: () => aller("titre"), "aria-label": "言の葉" }, el("span", { lang: "ja" }, "言")));
  for (const [nom, icone, jp, fr] of NAV) {
    const actif = ecranActuel === nom || (nom === "carte" && ecranActuel === "lettre") || (nom === "reglages" && ecranActuel === "sauvegardes");
    nav.append(el(`button.nav-bouton${actif ? ".actif" : ""}`, { onclick: () => aller(nom), "aria-current": actif ? "page" : null },
      el("span.nav-icone", { lang: "ja", "aria-hidden": "true" }, icone),
      libelle(jp, fr),
      nom === "revision" && dus ? el("span.pastille-nb", {}, dus > 99 ? "99+" : String(dus)) : null));
  }
}

// bouton ♪ toujours visible : coupe / rétablit la musique
function boutonMusique() {
  const r = E.reglages;
  const b = el("button", { id: "bouton-musique", "aria-label": "音楽", title: "音楽" }, "♪");
  const maj = () => b.classList.toggle("muet", !r.musique);
  b.onclick = () => {
    if (r.musique) { r.musiqueAvant = r.musique; r.musique = 0; }
    else r.musique = r.musiqueAvant || 0.55;
    musiqueVolume();
    maj();
    sauver();
    const curseur = document.querySelector('input[aria-label="音楽"]');
    if (curseur) curseur.value = r.musique;
  };
  maj();
  document.body.append(b);
  return maj;
}
export let majBoutonMusique = () => {};

function bandeauMaj(info) {
  document.querySelector(".bandeau-maj")?.remove();
  const b = el("div.bandeau-maj", { role: "status" },
    el("span", {}, `言の葉 ${info.version} `, libelle("更新", "nouvelle version disponible")),
    el("button.bouton.principal", { onclick: async () => {
      b.querySelector("span").textContent = "…";
      await P.installerMaj();
    } }, libelle("更新", "installer et redémarrer")),
    el("button.bouton.discret", { onclick: () => b.remove() }, libelle("あと", "plus tard")));
  document.body.append(b);
}

async function demarrer() {
  await P.demarrer();
  await chargerDonnees();
  await chargerEtat();
  appliquerTheme();
  brancherCentrage();
  brancherFiche(ficheMot);
  document.fonts?.ready.then(() => document.body.classList.add("polices-pretes"));

  P.ecouter("maj", (d) => {
    if (d.etat === "disponible") { etatMaj.texte = `Version ${d.version} disponible`; etatMaj.info = d; bandeauMaj(d); }
    else if (d.etat === "a_jour") { etatMaj.texte = "Tu as la dernière version."; if (d.manuel) toast(etatMaj.texte); }
    else if (d.etat === "erreur") { etatMaj.texte = "Vérification impossible (hors ligne ?)"; if (d.manuel) toast(etatMaj.texte); }
    else if (d.etat === "progression") { const s = document.querySelector(".bandeau-maj span"); if (s) s.textContent = `Téléchargement… ${d.pourcent} %`; }
    else if (d.etat === "echec") { toast(`Mise à jour impossible : ${d.message}`, 6000); document.querySelector(".bandeau-maj")?.remove(); }
    const statut = document.querySelector(".statut-maj");
    if (statut) statut.textContent = etatMaj.texte;
  });
  if (P.estPC && E.reglages.majAuto) setTimeout(() => P.verifierMaj(false), 4000);

  const [nom, arg] = location.hash.slice(1).split("/");
  if (!E.introVue) aller("intro");
  else if (nom === "lettre") aller("lettre", arg || messageCourant() || ordre[0].msg.id);
  else if (nom && ECRANS[nom] && nom !== "intro") aller(nom, arg);
  else aller("titre");
  verifierSucces();
  majBoutonMusique = boutonMusique();
  if (E.nouvelleAventure) {
    delete E.nouvelleAventure;
    setTimeout(() => toast("Kotonoha 2.0 : les lettres de Hana ont été entièrement refaites, pas à pas. Une nouvelle partie commence (tes réglages sont gardés).", 10000), 800);
  }
  sauver();
  prechargerSons();
  void musiqueDemarrer;
  if (APERCU) import("./essais.js").then((m) => m.boutonEssais());
}

window.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;
  if (e.key === "F11" && P.estPC) { e.preventDefault(); P.pleinEcran(); }
});

window.__kotonoha = { aller, E: () => E, D: () => D };

demarrer().catch((err) => {
  console.error(err);
  document.getElementById("app").replaceChildren(el("p.erreur", {}, "Le jeu n'a pas pu démarrer : " + err.message));
});
