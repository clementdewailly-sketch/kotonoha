// せってい : réglages. Les libellés sont en japonais, toujours accompagnés du français (écran technique).
import { E, sauver, sauverMaintenant, remplacerEtat, reinitialiser } from "./etat.js";
import { el, vider, ouvrirFenetre, toast } from "./ui.js";
import { appliquerTheme, PALETTES, POLICES } from "./decor.js";
import { musiqueDemarrer, musiqueVolume, son, jouerSegments } from "./audio.js";
import { rendreEnigme } from "./enigmes.js";
import * as P from "./plateforme.js";
import { aller, etatMaj } from "./main.js";

function rangee(jp, fr, controle) {
  return el("div.reglage", {}, el("div.reglage-nom", {}, el("span", { lang: "ja" }, jp), el("small", {}, fr)), el("div.reglage-controle", {}, controle));
}

function boutons(valeurs, actuelle, surChoix) {
  return el("div.segments", {}, valeurs.map(([v, jp, fr]) =>
    el(`button.segment${actuelle === v ? ".actif" : ""}`, { onclick: () => surChoix(v), title: fr }, el("span", { lang: "ja" }, jp), fr ? el("small", {}, fr) : null)));
}

function curseur(valeur, min, max, pas, surChange) {
  return el("input", { type: "range", min, max, step: pas, value: valeur, oninput: (e) => surChange(+e.target.value) });
}

export function ecranReglages(app) {
  const r = E.reglages;
  const redessiner = () => { appliquerTheme(); sauver(); vider(app); ecranReglages(app); };
  const ecran = el("section.ecran.ecran-reglages", {}, el("h1", {}, el("span", { lang: "ja" }, "せってい"), el("small.fr", {}, " réglages")));

  ecran.append(el("h2", {}, "見た目 ", el("small", {}, "apparence")));
  ecran.append(rangee("様式", "style", el("div.choix-styles.compact", {}, [["ancien", "古", "Ancien"], ["moderne", "今", "Moderne"]].map(([s, k, n]) =>
    el(`button.carte-style${r.style === s ? ".choisie" : ""}`, { "data-style": s, "data-palette": PALETTES[s][0][0], onclick: () => { r.style = s; r.palette = PALETTES[s][0][0]; musiqueDemarrer(); redessiner(); } },
      el("span.carte-style-kanji", { lang: "ja" }, k), el("strong", {}, n))))));
  ecran.append(rangee("色", "palette", boutons(PALETTES[r.style], r.palette, (v) => { r.palette = v; redessiner(); })));
  ecran.append(rangee("文字", "police du texte japonais", boutons(POLICES, r.police, (v) => { r.police = v; redessiner(); })));
  ecran.append(rangee("大きさ", "taille du texte", curseur(r.taille, 0.85, 1.4, 0.05, (v) => { r.taille = v; appliquerTheme(); sauver(); })));
  ecran.append(rangee("縦書き", "écriture verticale des lettres", boutons([["auto", "自動", "auto (style ancien)"], ["oui", "する", "toujours"], ["non", "しない", "jamais"]], r.tategaki, (v) => { r.tategaki = v; redessiner(); })));
  ecran.append(rangee("背景", "décor animé", boutons([["auto", "季節", "selon la saison"], ["sakura", "桜", "pétales"], ["momiji", "紅葉", "érable"], ["yuki", "雪", "neige"], ["hotaru", "蛍", "lucioles"], ["ame", "雨", "pluie"], ["aucun", "なし", "aucun"]], r.particules, (v) => { r.particules = v; redessiner(); })));

  ecran.append(el("h2", {}, "学び ", el("small", {}, "apprentissage")));
  ecran.append(rangee("ふりがな", "lecture au-dessus des kanji", boutons([["toujours", "いつも", "toujours"], ["memo", "正まで", "jusqu'à validation du mot"], ["jamais", "なし", "jamais"]], r.furigana, (v) => { r.furigana = v; redessiner(); })));
  ecran.append(rangee("メモ", "afficher mes notes sous les mots", boutons([[true, "する", "oui"], [false, "しない", "non"]], r.notesSous, (v) => { r.notesSous = v; redessiner(); })));
  ecran.append(rangee("説明", "sous-titres français de l'interface", boutons([[true, "あり", "oui"], [false, "なし", "immersion totale"]], r.aideFr, (v) => { r.aideFr = v; redessiner(); })));
  ecran.append(rangee("なまえ", "ton nom (katakana)", el("div.ligne-boutons", {}, el("span.nom-actuel", { lang: "ja" }, E.nom || "—"),
    el("button.bouton", { onclick: () => {
      const fermer = ouvrirFenetre(el("div", {}, rendreEnigme({ t: "nom", q: { k: ["あなた", "の", "なまえ", "は", "~？"] } }, { surReussite: () => { fermer(); redessiner(); } })));
    } }, "変える ", el("small", {}, "changer")))));

  ecran.append(el("h2", {}, "音 ", el("small", {}, "son")));
  ecran.append(rangee("音楽", "musique d'ambiance", curseur(r.musique, 0, 1, 0.05, (v) => { r.musique = v; musiqueVolume(); sauver(); })));
  ecran.append(rangee("効果音", "bruitages", curseur(r.sons, 0, 1, 0.05, (v) => { r.sons = v; sauver(); son("bon"); })));
  ecran.append(rangee("声", "voix", curseur(r.voix, 0, 1, 0.05, (v) => { r.voix = v; sauver(); })));
  ecran.append(rangee("はやさ", "vitesse de la voix", curseur(r.vitesse, 0.6, 1.3, 0.05, (v) => { r.vitesse = v; sauver(); jouerSegments(["$name"], E.nom); })));
  ecran.append(rangee("声の種類", "voix enregistrée ou voix japonaise de l'ordinateur", boutons([[false, "録音", "enregistrée (recommandé)"], [true, "システム", "système"]], r.voixSysteme, (v) => { r.voixSysteme = v; redessiner(); })));

  ecran.append(el("h2", {}, "データ ", el("small", {}, "sauvegarde")));
  const date = new Date().toISOString().slice(0, 10);
  ecran.append(el("div.ligne-boutons", {},
    el("button.bouton", { onclick: async () => { await sauverMaintenant(); if (await P.exporter(E, `kotonoha-${date}.json`)) toast("Sauvegarde exportée."); } }, "Exporter ma partie"),
    el("button.bouton", { onclick: async () => {
      const s = await P.importer();
      if (!s || !s.v || !s.reglages) return toast("Ce fichier n'est pas une sauvegarde de Kotonoha.");
      remplacerEtat(s);
      appliquerTheme();
      toast("Partie importée.");
      aller("titre");
    } }, "Importer une partie"),
    el("button.bouton.danger", { onclick: () => confirmerReset() }, "Recommencer depuis le début")));
  if (!P.estPC) ecran.append(el("p.aide-fr", {}, "Dans le navigateur, ta partie est gardée sur cet appareil. Exporte-la de temps en temps pour ne rien perdre."));

  if (P.estPC) {
    ecran.append(el("h2", {}, "アプリ ", el("small", {}, "application")));
    const statut = el("span.statut-maj", {}, etatMaj.texte || "");
    ecran.append(rangee("更新", "mises à jour", el("div.ligne-boutons", {},
      el("button.bouton", { onclick: () => { statut.textContent = "Vérification…"; P.verifierMaj(true); } }, "Vérifier maintenant"), statut)));
    ecran.append(rangee("自動更新", "vérifier au démarrage", boutons([[true, "する", "oui"], [false, "しない", "non"]], r.majAuto, (v) => { r.majAuto = v; redessiner(); })));
    ecran.append(rangee("全画面", "plein écran (F11)", el("button.bouton", { onclick: () => P.pleinEcran() }, "Basculer")));
    P.version().then((v) => ecran.append(el("p.version", {}, `Kotonoha ${v}`)));
  }

  ecran.append(el("details.credits", {}, el("summary", {}, "Crédits"),
    el("p", {}, "Voix japonaise : HTS Voice « Mei » (MMDAgent, Nagoya Institute of Technology, CC BY 3.0) synthétisée avec Open JTalk / pyopenjtalk."),
    el("p", {}, "Polices (SIL Open Font License) : Shippori Mincho, Yuji Syuku, Klee One, Zen Maru Gothic, Zen Kaku Gothic New, DotGothic16."),
    el("p", {}, "Haïkus de Matsuo Bashō, Yosa Buson et Kobayashi Issa ; poème iroha (domaine public)."),
    el("p", {}, "Musique et illustrations générées par le jeu.")));

  app.append(ecran);
}

function confirmerReset() {
  const fermer = ouvrirFenetre(el("div.confirmation", {},
    el("h2", {}, "Tout recommencer ?"),
    el("p", {}, "Tes lettres, tes notes et tes progrès seront effacés. Tes réglages sont gardés. Pense à exporter ta partie avant si tu veux la garder."),
    el("div.actions", {},
      el("button.bouton", { onclick: () => fermer() }, "Annuler"),
      el("button.bouton.danger", { onclick: () => { reinitialiser(); fermer(); aller("titre"); } }, "Effacer et recommencer"))));
}
