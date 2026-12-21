// せってい : réglages, entièrement en japonais. Chaque libellé est un mot du jeu (clic droit / appui long
// pour l'annoter) ; le sous-titre français n'apparaît que si « 説明 » (sous-titres) est activé.
import { E, sauver, sauverMaintenant, remplacerEtat, reinitialiser } from "./etat.js";
import { el, vider, ouvrirFenetre, toast } from "./ui.js";
import { appliquerTheme, PALETTES, POLICES, STYLES } from "./decor.js";
import { musiqueDemarrer, musiqueVolume, son, jouerSegments, MORCEAUX } from "./audio.js";
import { rendreEnigme } from "./enigmes.js";
import { libelle } from "./texte.js";
import { ESTAMPES } from "./illustrations.js";
import * as P from "./plateforme.js";
import { aller, etatMaj } from "./main.js";

// un mot japonais (annotable) ou une suite de mots séparés par des espaces
function jp(texte, fr) {
  const morceaux = texte.split(" ");
  const s = el("span.libelle-groupe", { lang: "ja" });
  morceaux.forEach((m, i) => s.append(libelle(m, i === morceaux.length - 1 ? fr : undefined)));
  return s;
}

function rangee(nom, fr, controle) {
  return el("div.reglage", {}, el("div.reglage-nom", {}, jp(nom, fr)), el("div.reglage-controle", {}, controle));
}

function boutons(valeurs, actuelle, surChoix) {
  return el("div.segments", {}, valeurs.map(([v, mot, fr]) =>
    el(`button.segment${actuelle === v ? ".actif" : ""}`, { onclick: () => surChoix(v) }, jp(mot, fr))));
}

function curseur(valeur, min, max, pas, surChange, etiquette) {
  return el("input", { type: "range", min, max, step: pas, value: valeur, "aria-label": etiquette, oninput: (e) => surChange(+e.target.value) });
}

const OUI_NON = [[true, "する", "oui"], [false, "しない", "non"]];

export function ecranReglages(app) {
  const r = E.reglages;
  const redessiner = () => { appliquerTheme(); sauver(); vider(app); ecranReglages(app); };
  const ecran = el("section.ecran.ecran-reglages", {}, el("h1", {}, jp("せってい", "réglages")));

  ecran.append(el("h2", {}, jp("見た目", "apparence")));
  ecran.append(rangee("様式", "style", el("div.choix-styles.compact", {}, STYLES.map(([s, k, mot, fr]) =>
    el(`button.carte-style${r.style === s ? ".choisie" : ""}`, { "data-style": s, onclick: () => { r.style = s; r.palette = PALETTES[s].some(([p]) => p === "jikoku") ? "jikoku" : PALETTES[s][0][0]; musiqueDemarrer(true); redessiner(); } },
      el("span.carte-style-kanji", { lang: "ja" }, k), jp(mot, fr))))));
  ecran.append(rangee("色", "palette", boutons(PALETTES[r.style], r.palette, (v) => { r.palette = v; redessiner(); })));
  ecran.append(rangee("文字", "police", boutons(POLICES, r.police, (v) => { r.police = v; redessiner(); })));
  ecran.append(rangee("大きさ", "taille du texte", curseur(r.taille, 0.85, 1.4, 0.05, (v) => { r.taille = v; appliquerTheme(); sauver(); }, "大きさ")));
  ecran.append(rangee("縦書き", "écriture verticale", boutons([["auto", "自動", "auto"], ["oui", "する", "oui"], ["non", "しない", "non"]], r.tategaki, (v) => { r.tategaki = v; redessiner(); })));
  ecran.append(rangee("背景", "décor animé", boutons([["auto", "季節", "selon la saison"], ["sakura", "桜", "pétales"], ["momiji", "紅葉", "érable"], ["yuki", "雪", "neige"], ["hotaru", "蛍", "lucioles"], ["ame", "雨", "pluie"], ["aucun", "なし", "aucun"]], r.particules, (v) => { r.particules = v; redessiner(); })));

  ecran.append(el("h2", {}, jp("学び", "apprentissage")));
  ecran.append(rangee("ふりがな", "lecture des kanji", boutons([["toujours", "いつも", "toujours"], ["memo", "正 まで", "jusqu'à validation"], ["jamais", "なし", "jamais"]], r.furigana, (v) => { r.furigana = v; redessiner(); })));
  ecran.append(rangee("メモ", "mes notes sous les mots", boutons(OUI_NON, r.notesSous, (v) => { r.notesSous = v; redessiner(); })));
  ecran.append(rangee("説明", "sous les libellés", boutons([["memo", "メモ", "tes notes, sinon le français"], ["memoseul", "メモ だけ", "tes notes seulement"], ["fr", "フランス語", "le français"], ["aucun", "なし", "rien"]],
    r.sousTitres, (v) => { r.sousTitres = v; r.aideFr = v === "memo" || v === "fr"; redessiner(); })));
  ecran.append(rangee("なまえ", "ton nom", el("div.ligne-boutons", {}, el("span.nom-actuel", { lang: "ja" }, E.nom || "—"),
    el("button.bouton", { onclick: () => {
      const fermer = ouvrirFenetre(el("div", {}, rendreEnigme({ t: "nom", q: { k: ["あなた", "の", "なまえ", "は", "何", "です", "か", "~。"] } }, { surReussite: () => { fermer(); redessiner(); } })));
    } }, jp("変える", "changer")))));

  ecran.append(el("h2", {}, jp("音", "son")));
  ecran.append(rangee("音楽", "musique", curseur(r.musique, 0, 1, 0.05, (v) => { r.musique = v; musiqueVolume(); sauver(); }, "音楽")));
  ecran.append(rangee("曲", "morceau", boutons([["auto", "自動", "selon le style"], ...MORCEAUX.map(([id, mot, fr]) => [id, mot, fr])], r.morceau, (v) => { r.morceau = v; musiqueDemarrer(true); redessiner(); })));
  ecran.append(rangee("効果音", "bruitages", curseur(r.sons, 0, 1, 0.05, (v) => { r.sons = v; sauver(); son("bon"); }, "効果音")));
  ecran.append(rangee("声", "voix", curseur(r.voix, 0, 1, 0.05, (v) => { r.voix = v; sauver(); }, "声")));
  ecran.append(rangee("はやさ", "vitesse de la voix", curseur(r.vitesse, 0.6, 1.3, 0.05, (v) => { r.vitesse = v; sauver(); jouerSegments(["$name"], E.nom); }, "はやさ")));
  ecran.append(rangee("声 の 種類", "type de voix", boutons([[false, "録音", "enregistrée"], [true, "システム", "système"]], r.voixSysteme, (v) => { r.voixSysteme = v; redessiner(); })));

  ecran.append(el("h2", {}, jp("データ", "sauvegarde")));
  const date = new Date().toISOString().slice(0, 10);
  ecran.append(el("div.ligne-boutons", {},
    el("button.bouton.principal", { onclick: () => aller("sauvegardes") }, jp("セーブ", "parties")),
    el("button.bouton", { onclick: async () => { await sauverMaintenant(); if (await P.exporter(E, `kotonoha-${date}.json`)) toast(jp("書き出す", "exporté")); } }, jp("書き出す", "exporter")),
    el("button.bouton", { onclick: async () => {
      const s = await P.importer();
      if (!s || !s.v || !s.reglages) return toast(jp("ちがいます", "ce n'est pas une sauvegarde Kotonoha"));
      remplacerEtat(s);
      appliquerTheme();
      toast(jp("読み込む", "importé"));
      aller("titre");
    } }, jp("読み込む", "importer")),
    el("button.bouton.danger", { onclick: () => confirmerReset() }, jp("はじめから", "recommencer cette partie"))));

  if (P.estPC) {
    ecran.append(el("h2", {}, jp("アプリ", "application")));
    const statut = el("span.statut-maj", {}, etatMaj.texte || "");
    ecran.append(rangee("更新", "mises à jour", el("div.ligne-boutons", {},
      el("button.bouton", { onclick: () => { statut.textContent = "…"; P.verifierMaj(true); } }, jp("確認", "vérifier")), statut)));
    ecran.append(rangee("自動 更新", "vérifier au démarrage", boutons(OUI_NON, r.majAuto, (v) => { r.majAuto = v; redessiner(); })));
    ecran.append(rangee("全画面", "plein écran (F11)", el("button.bouton", { onclick: () => P.pleinEcran() }, jp("全画面", "basculer"))));
    P.version().then((v) => ecran.append(el("p.version", {}, jp("版", "version"), ` ${v}`)));
  }

  ecran.append(el("details.credits", {}, el("summary", {}, jp("クレジット", "crédits")),
    el("p", {}, "声 — HTS Voice « Mei » (MMDAgent, Nagoya Institute of Technology, CC BY 3.0), Open JTalk / pyopenjtalk."),
    el("p", {}, "文字 — Shippori Mincho, Yuji Syuku, Klee One, Zen Maru Gothic, Zen Kaku Gothic New, DotGothic16, Kaisei Decol, Kiwi Maru (SIL Open Font License), Kosugi Maru (Apache License 2.0)."),
    el("p", {}, "書き順 — ordre des traits : KanjiVG, Ulrich Apel (CC BY-SA 3.0), kanjivg.tagaini.net."),
    el("p", {}, "俳句 — 松尾芭蕉, 与謝蕪村, 小林一茶 ; いろは ; さくらさくら (日本古謡)."),
    el("p", {}, "絵 — estampes de l'époque d'Edo, domaine public : The Metropolitan Museum of Art, Open Access (CC0)."),
    el("ul.credits-estampes", {}, Object.entries(ESTAMPES).map(([, e]) => el("li", {}, e.fr))),
    el("p", {}, "音楽 — Kotonoha.")));

  app.append(ecran);
}

function confirmerReset() {
  const fermer = ouvrirFenetre(el("div.confirmation", {},
    el("h2", {}, jp("はじめから", "tout recommencer ?")),
    E.reglages.aideFr ? el("p.aide-fr", {}, "Les lettres, les notes et les progrès de cette partie seront effacés (pas les réglages ni les autres parties). Pour garder celle-ci, commence plutôt une nouvelle partie dans un autre emplacement (セーブ).") : null,
    el("div.actions", {},
      el("button.bouton", { onclick: () => fermer() }, jp("やめる", "annuler")),
      el("button.bouton.danger", { onclick: () => { reinitialiser(); fermer(); aller("titre"); } }, jp("消す", "effacer")))));
}
