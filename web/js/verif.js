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

// Candidats : la note entière, chaque morceau séparé par , ; / ou « ou », et les mots des morceaux courts.
export function candidats(note) {
  const res = new Set();
  const tout = normaliser(note);
  if (tout) res.add(tout);
  for (const morceau of note.split(/[,;/|()\n]+|\s+ou\s+|\s+or\s+/i)) {
    const n = normaliser(morceau);
    if (!n) continue;
    res.add(n);
    const mots = n.split(" ");
    if (mots.length <= 3) mots.forEach((m) => res.add(m));
  }
  return [...res];
}

export function noteJuste(note, empreintes) {
  if (!note || !note.trim() || !empreintes) return false;
  const h = new Set(empreintes);
  return candidats(note).some((c) => h.has(fnv(c)));
}
