// Écrans : accueil, carte des lettres, tableau des kana, records, introduction.
import { D, ordre, motOuGroupe } from "./donnees.js";
import { E, sauver, messageFini, messageOuvert, messageCourant, chapitreFini, motsVus, sauverMaintenant } from "./etat.js";
import { el, vider } from "./ui.js";
import { phraseEl, libelle, rubyMot } from "./texte.js";
import { ficheKana } from "./fiche.js";
import { SUCCES, serie } from "./succes.js";
import { appliquerTheme } from "./decor.js";
import { vignette, paysageTitre } from "./illustrations.js";
import { aller } from "./main.js";
import { jouerSegments, son, musiqueDemarrer } from "./audio.js";
import * as P from "./plateforme.js";

const CHIFFRES = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十"];
const texteDe = (p) => p.k.map((t) => (t[0] === "~" ? t.slice(1) : t[0] === "$" ? "" : motOuGroupe(t)?.s || "")).join("");

// ------------------------------------------------------------------ accueil
export function ecranTitre(app) {
  const courant = messageCourant();
  const commence = Object.keys(E.messages).length > 0;
  const prochain = courant ? ordre.find((o) => o.msg.id === courant) : null;
  const tableau = el("div.tableau-depart", { "aria-label": "" },
    el("div.tableau-ligne", {}, el("span.tableau-label", {}, rubyMot("つぎ", false)), el("span.tableau-valeur", { lang: "ja" }, prochain ? texteDe(prochain.msg.titre) : "－")),
    el("div.tableau-ligne.petit", {}, el("span.tableau-label", {}, prochain ? `${prochain.chap.secret ? "秘" : CHIFFRES[prochain.ci + 1]}-${String(prochain.mi + 1).padStart(2, "0")}` : ""), el("span.tableau-valeur", { lang: "ja" }, prochain ? texteDe(prochain.chap.titre) : "おわり")));
  const titre = el("h1.grand-titre", { lang: "ja" }, el("span.t1", {}, "言"), el("span.t2", {}, "の"), el("span.t3", {}, "葉"));
  const principal = el("button.bouton.principal.grand", { onclick: () => (courant ? aller("lettre", courant) : aller("carte")) },
    commence ? libelle("つづける", "continuer") : libelle("はじめる", "commencer"));
  const paysage = E.reglages.style !== "moderne" ? el(`div.paysage-titre-cadre.paysage-${E.reglages.style}`, { html: paysageTitre(E.reglages.style) }) : null;
  app.append(el("section.ecran.ecran-titre", {},
    el("div.titre-composition", {},
      titre,
      el("p.sous-titre", {}, "Kotonoha"),
      el("span.sceau-titre", { "aria-hidden": "true" }, "花")),
    el("div.titre-bas", {}, tableau, principal,
      el("div.titre-liens", {},
        el("button.bouton.discret", { onclick: () => aller("carte") }, libelle("てがみ", "lettres")),
        el("button.bouton.discret", { onclick: () => aller("sauvegardes") }, libelle("セーブ", "parties")),
        el("button.bouton.discret", { onclick: () => aller("reglages") }, libelle("せってい", "réglages")))), paysage));
}

// ------------------------------------------------------------------ carte (plan de ligne / chemin)
export function ecranCarte(app) {
  const courant = messageCourant();
  const total = ordre.filter((o) => !o.chap.secret).length;
  const finis = ordre.filter((o) => !o.chap.secret && messageFini(o.msg.id)).length;
  const ecran = el("section.ecran.ecran-carte", {},
    el("header.carte-tete", {}, el("h1", {}, libelle("てがみ", "lettres")),
      el("div.carte-progres", {}, el("div.barre", {}, el("span", { style: { width: `${(finis / total) * 100}%` } })), el("small", {}, `${finis} / ${total}`))));
  const lignes = el("div.lignes");
  D.chapitres.forEach((chap, ci) => {
    const ouvert = messageOuvert(chap.messages[0].id);
    if (chap.secret && !ouvert) return;
    const ligne = el(`div.ligne-chapitre${ouvert ? "" : ".fermee"}${chapitreFini(chap) ? ".finie" : ""}`, { style: { "--ligne-chapitre": `var(--ligne-${chap.id})` } });
    ligne.append(el("div.vignette-cadre", { html: vignette(chap.id) }));
    ligne.append(el("div.chapitre-nom", {},
      el("span.chapitre-code", {}, chap.secret ? "秘" : CHIFFRES[ci + 1]),
      ouvert ? phraseEl(chap.titre, { ecoute: false, notes: true }) : el("span.inconnu", {}, "・・・")));
    const stations = el("ol.stations");
    chap.messages.forEach((m, mi) => {
      const ouv = messageOuvert(m.id);
      const fini = messageFini(m.id);
      const actuel = m.id === courant;
      const s = el(`li.station-carte${fini ? ".finie" : ""}${actuel ? ".actuelle" : ""}${ouv ? "" : ".fermee"}${m.probleme ? ".probleme" : ""}`);
      const b = el("button.station-bouton", { disabled: !ouv, onclick: () => aller("lettre", m.id), "aria-label": `${CHIFFRES[ci + 1] || ""}-${mi + 1}` },
        el("span.pastille", { lang: "ja" }, fini ? "✓" : m.probleme ? "問" : String(mi + 1)),
        el("span.station-nom", { lang: "ja" }, ouv ? texteDe(m.titre) : "・・"));
      s.append(b);
      stations.append(s);
    });
    ligne.append(stations);
    lignes.append(ligne);
  });
  ecran.append(lignes);
  app.append(ecran);
  requestAnimationFrame(() => ecran.querySelector(".actuelle")?.scrollIntoView({ block: "center", inline: "center" }));
}

// ------------------------------------------------------------------ 五十音
export function ecranKana(app, onglet = "hira") {
  const table = D.tables[onglet];
  const connus = table.flat().filter((k) => k && E.kana[k]?.vu).length;
  const totalK = table.flat().filter(Boolean).length;
  const grille = el("div.tableau-kana");
  table.forEach((ligne) => {
    ligne.forEach((k) => {
      if (!k) { grille.append(el("span.kana-case.vide")); return; }
      const info = E.kana[k];
      if (!info?.vu) { grille.append(el("span.kana-case.inconnue", { "aria-hidden": "true" }, "・")); return; }
      grille.append(el(`button.kana-case${info.ok ? ".valide" : ""}`, { lang: "ja", onclick: () => ficheKana(k) },
        el("span.k", {}, k), info.note ? el("small", {}, info.note.slice(0, 6)) : null, info.ok ? el("span.mini-sceau", {}, "正") : null));
    });
  });
  const onglets = el("div.onglets", {},
    el(`button.onglet${onglet === "hira" ? ".actif" : ""}`, { onclick: () => { vider(app); ecranKana(app, "hira"); } }, libelle("ひらがな")),
    el(`button.onglet${onglet === "kata" ? ".actif" : ""}`, { onclick: () => { vider(app); ecranKana(app, "kata"); } }, libelle("カタカナ")));
  const aide = E.reglages.aideFr ? el("p.aide-fr", {}, "Chaque signe apparaît quand tu le rencontres dans un mot. Touche-le pour l'entendre et noter son son.") : null;
  app.append(el("section.ecran.ecran-kana", {}, el("h1", {}, libelle("五十音", "kana")), onglets, el("p.compte", {}, `${connus} / ${totalK}`), aide, grille));
}

// ------------------------------------------------------------------ きろく
export function ecranRecords(app) {
  const s = E.stats;
  const vus = motsVus();
  const h = Math.floor(s.temps / 3600), m = Math.floor((s.temps % 3600) / 60);
  const chiffre = (val, jp, fr) => el("div.chiffre", {}, el("strong", {}, val), el("span", { lang: "ja" }, jp), E.reglages.aideFr ? el("small", {}, fr) : null);
  const lettres = ordre.filter((o) => messageFini(o.msg.id)).length;
  const grille = el("div.chiffres", {},
    chiffre(`${lettres}`, "てがみ", "lettres"),
    chiffre(`${vus.length}`, "ことば", "mots rencontrés"),
    chiffre(`${vus.filter((id) => E.mots[id].note).length}`, "メモ", "mots annotés"),
    chiffre(`${vus.filter((id) => E.mots[id].ok).length}`, "正", "mots validés"),
    chiffre(`${Object.values(E.kana).filter((k) => k.vu).length}`, "かな", "kana découverts"),
    chiffre(`${Object.values(E.kanji).filter((k) => k.ok).length}`, "漢字", "kanji validés"),
    chiffre(`${s.bonnes}`, "せいかい", "bonnes réponses"),
    chiffre(`${s.revisions}`, "ふくしゅう", "cartes révisées"),
    chiffre(`${serie()}`, "日", "jours d'affilée (record)"),
    chiffre(`${h ? h + "h" : ""}${String(m).padStart(h ? 2 : 1, "0")}min`, "時間", "temps de jeu"));
  const succes = el("div.succes-liste");
  for (const x of SUCCES) {
    const ok = E.succes[x.id];
    succes.append(el(`div.succes${ok ? ".obtenu" : ""}`, {}, el("span.succes-sceau", {}, ok ? "印" : "？"), el("div", {}, el("strong", { lang: "ja" }, ok ? x.jp : "・・・"), el("small", {}, x.fr))));
  }
  app.append(el("section.ecran.ecran-records", {}, el("h1", {}, libelle("きろく", "progrès")), grille, el("h2", {}, "実績"), succes));
}

// ------------------------------------------------------------------ introduction (seul écran en français)
export function ecranIntro(app) {
  const r = E.reglages;
  const carte = (style, palette, kanji, nom, texte) => el(`button.carte-style${r.style === style ? ".choisie" : ""}`, {
    "data-style": style, "data-palette": palette,
    onclick: () => { r.style = style; r.palette = palette; appliquerTheme(); musiqueDemarrer(true); son("clic"); vider(app); ecranIntro(app); },
  }, el("span.carte-style-kanji", { lang: "ja" }, kanji), el("strong", {}, nom), el("small", {}, texte));
  const immersion = el("label.interrupteur", {},
    el("input", { type: "checkbox", checked: !r.aideFr, onchange: (e) => { r.aideFr = !e.target.checked; r.sousTitres = r.aideFr ? "memo" : "memoseul"; } }),
    el("span", {}, "Immersion totale : aucun sous-titre français dans l'interface (seulement tes propres notes)"));
  app.append(el("section.ecran.ecran-intro", {},
    el("h1.grand-titre.petit", { lang: "ja" }, "言の葉"),
    el("div.intro-texte", {},
      el("p", {}, "Quelqu'un va t'écrire. En japonais. Tu n'y comprendras rien — pas encore."),
      el("p", {}, "Personne ne traduira. Les images, les nombres, les répétitions et les sons sont tes seuls indices. Touche un mot pour l'entendre et noter ce que tu crois qu'il veut dire : le jeu te dira seulement si tu as vu juste, jamais la réponse."),
      el("p", {}, "Tes notes seront le seul français du jeu.")),
    el("h2", {}, "Choisis ton style (modifiable plus tard)"),
    el("div.choix-styles", {},
      carte("ancien", "washi", "古", "Ancien", "Papier washi, encre et sceaux, lettres verticales"),
      carte("sakura", "haru", "桜", "Sakura", "Cerisiers en fleurs, pétales, écriture au pinceau"),
      carte("moderne", "eki", "今", "Moderne", "Tokyo d'aujourd'hui, plan de métro, messages"),
      carte("shodo", "jikoku", "書", "Calligraphie", "Encre et papier blanc, kanji tracés trait par trait"),
      carte("matsuri", "jikoku", "祭", "Fête d'été", "Lanternes, feux d'artifice, flûte et tambours"),
      carte("kissa", "jikoku", "喫", "Café rétro", "Néons, tourne-disque, tickets de café des années 60")),
    immersion,
    el("p.astuce", {}, "Astuce : clic droit (ou appui long) sur n'importe quel mot japonais de l'interface pour l'annoter aussi."),
    el("button.bouton.principal.grand", { onclick: () => { E.introVue = true; sauverMaintenant(); aller("titre"); } }, "Commencer")));
}

export { sauver, P, jouerSegments };
