// Contenu du jeu (web/data/contenu.json, produit par outils/construire.py) et index utiles.

export let D = null; // données brutes
export const ordre = []; // tous les messages dans l'ordre : {msg, chap, index}
export const parId = {};
const phrasesParMot = {}; // mot -> [{msgId, phrase, partie}]

export async function chargerDonnees() {
  const r = await fetch("data/contenu.json");
  D = await r.json();
  D.chapitres.forEach((chap, ci) => {
    chap.messages.forEach((msg, mi) => {
      const entree = { msg, chap, ci, mi, index: ordre.length };
      ordre.push(entree);
      parId[msg.id] = entree;
      const noter = (p, partie) => {
        if (!p || !p.k) return;
        for (const t of new Set(p.k.flatMap(idsDe))) (phrasesParMot[t] ||= []).push({ msgId: msg.id, phrase: p, partie });
      };
      noter(msg.titre, "titre");
      msg.lignes.forEach((l) => noter(l.t, "lettre"));
      msg.enigmes.forEach((e) => {
        noter(e.q, "question");
        (e.opts || []).forEach((o) => noter(o, "reponse"));
        (e.paires || []).forEach(([p]) => noter(p, "reponse"));
      });
      msg.apres.forEach((p) => noter(p, "lettre"));
    });
  });
  return D;
}

export const mot = (id) => D.mots[id];

export function exemples(id) {
  return phrasesParMot[id] || [];
}

// Groupes (version 1.5) : « #三百六十五日 » se lit d'un souffle mais se compose de mots à part (三 百 六 十 五 日).
export const groupe = (t) => (t && t[0] === "#" ? D.groupes?.[t.slice(1)] || null : null);
// lettres repères (le contenu les nomme : mini-jeux, succès) ; undefined si absent
export const repere = (nom) => D.reperes?.[nom];
export const motOuGroupe = (t) => groupe(t) || D.mots[t];

// Mots d'un jeton de phrase : aucun pour la ponctuation et les variables, plusieurs pour un groupe
export function idsDe(t) {
  if (!t || "~$%".includes(t[0])) return [];
  const g = groupe(t);
  return g ? g.p : [t];
}

// Jeton d'une écriture (mini-jeux) : le mot s'il existe, sinon son groupe
export function jeton(s) {
  return D.mots[s] ? s : D.groupes?.[s] ? "#" + s : s;
}
export const existeJeton = (s) => !!(D.mots[s] || D.groupes?.[s]);

// Mots d'une phrase (sans ponctuation ni variables)
export function motsDe(p) {
  return p && p.k ? p.k.flatMap(idsDe) : [];
}

export function tousLesMotsDuMessage(msg) {
  const s = new Set();
  const ajouter = (p) => motsDe(p).forEach((t) => s.add(t));
  ajouter(msg.titre);
  msg.lignes.forEach((l) => ajouter(l.t));
  msg.enigmes.forEach((e) => {
    ajouter(e.q);
    (e.opts || []).forEach(ajouter);
    (e.paires || []).forEach(([p]) => ajouter(p));
    (e.tuiles || []).flatMap(idsDe).forEach((t) => s.add(t));
  });
  msg.apres.forEach(ajouter);
  return s;
}

export const NATURE = {
  nom: "名詞", verbe: "動詞", adj: "形容詞", part: "助詞", nombre: "数", expr: "表現", pron: "代名詞",
  ques: "疑問詞", propre: "名前", adv: "副詞", suffixe: "接尾辞", ui: "画面のことば", kanji: "漢字", conj: "接続詞",
};

export const KANJI_RE = /[\u4e00-\u9fff]/;

// Kana contenus dans un mot (pour débloquer le tableau 五十音)
export function kanaDe(id) {
  const m = D.mots[id];
  if (!m) return [];
  const source = /[\u30a0-\u30ff]/.test(m.s) ? m.s : m.r;
  return [...source].filter((c) => D.kana[c]);
}
