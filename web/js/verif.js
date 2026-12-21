// Vérification des notes du joueur. Les sens acceptés ne sont stockés que sous forme d'empreintes :
// le jeu ne peut pas « souffler » la réponse, il dit seulement si la note est juste.
// Doit rester identique à normaliser()/fnv() de outils/construire.py.

const ARTICLES = new Set(["le", "la", "les", "l'", "un", "une", "des", "du", "d'", "the", "a", "an", "to"]);

export function normaliser(t) {
  t = t.toLowerCase().replace(/’/g, "'").replace(/œ/g, "oe").replace(/æ/g, "ae");
  t = t.normalize("NFD").replace(/\p{Mn}/gu, "");
  t = t.replace(/'/g, "' ");
  t = t.replace(/[^a-z0-9+\-=?!×:' ]/g, " ");
  let mots = t.split(/\s+/).filter(Boolean);
  while (mots.length > 1 && ARTICLES.has(mots[0])) mots.shift();
  mots = mots.map((m) => (m.length > 3 && "sx".includes(m[m.length - 1]) ? m.slice(0, -1) : m));
  return mots.join(" ");
}

export function fnv(t) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(t)) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

const SEPARATEURS = /[,;/|()\n]+|\s+ou\s+|\s+or\s+/i;
// une négation dans un morceau (« pas un arbre ») : on n'en extrait pas les mots un à un
const NEGATIONS = new Set(["pas", "non", "ne", "n'", "not", "no", "jamais", "aucun", "aucune", "sans", "never"]);

// Candidats : la note entière, chaque morceau séparé par , ; / ou « ou », et les mots des morceaux courts.
export function candidats(note) {
  const res = new Set();
  const tout = normaliser(note);
  if (tout) res.add(tout);
  for (const morceau of note.split(SEPARATEURS)) {
    const n = normaliser(morceau);
    if (!n) continue;
    res.add(n);
    const mots = n.split(" ");
    const nie = mots.some((m) => NEGATIONS.has(m));
    if (mots.length <= 3) mots.forEach((m) => (!nie || NEGATIONS.has(m)) && res.add(m));
  }
  return [...res];
}

// Verdict : juste si un morceau de la note donne le sens. Une liste lancée au hasard (« chat, chien, arbre »)
// n'est pas acceptée : un bon mot noyé parmi plusieurs mauvais ne prouve rien (liste: true).
export function verdictNote(note, empreintes) {
  if (!note || !note.trim() || !empreintes) return { juste: false };
  const h = new Set(empreintes);
  const bon = (c) => h.has(fnv(c));
  const tout = normaliser(note);
  if (tout && bon(tout)) return { juste: true };
  let justes = 0, faux = 0;
  for (const morceau of note.split(SEPARATEURS)) {
    const n = normaliser(morceau);
    if (!n) continue;
    const mots = n.split(" ");
    const nie = mots.some((m) => NEGATIONS.has(m));
    if (bon(n) || (mots.length <= 3 && mots.some((m) => (!nie || NEGATIONS.has(m)) && bon(m)))) justes++;
    else if (mots.length <= 2) faux++;
  }
  if (justes && faux >= 2 && faux > justes) return { juste: false, liste: true };
  return { juste: justes > 0 };
}

export function noteJuste(note, empreintes) {
  return verdictNote(note, empreintes).juste;
}

// Un nombre écrit en chiffres (365, 1 000, -2) ou en toutes lettres (trois cent soixante-cinq, eleven)
const UNITES = {
  zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10,
  onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30,
  quarante: 40, cinquante: 50, soixante: 60, septante: 70, huitante: 80, octante: 80, nonante: 90,
  one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const CENT = new Set(["cent", "cents", "hundred", "hundreds"]);
const MILLE = { mille: 1e3, milles: 1e3, thousand: 1e3, thousands: 1e3, million: 1e6, millions: 1e6 };
export function valeurNombre(note) {
  const ligne = (note || "").trim().split(/\n/)[0];
  const chiffres = ligne.replace(/[\s\u00a0\u202f.,']/g, "");
  if (/^-?\d+$/.test(chiffres)) return Number(chiffres);
  const mots = ligne.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "").replace(/[.!]+$/, "")
    .split(/[\s\-]+/).filter((m) => m && m !== "et" && m !== "and");
  if (!mots.length) return null;
  let signe = 1, total = 0, courant = 0, avant = null;
  if (mots[0] === "moins" || mots[0] === "minus") { signe = -1; mots.shift(); }
  if (!mots.length) return null;
  for (const m of mots) {
    if (m in UNITES) {
      const v = UNITES[m];
      if ((m === "vingt" || m === "vingts") && avant === "quatre") courant += 76; // quatre-vingt(s) = 80
      else courant += v;
    } else if (CENT.has(m)) courant = (courant || 1) * 100;
    else if (m in MILLE) { total += (courant || 1) * MILLE[m]; courant = 0; }
    else return null;
    avant = m;
  }
  return signe * (total + courant);
}
