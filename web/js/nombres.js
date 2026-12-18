// Les nombres en kanji : écrire 365 → 三百六十五, lire 三百六十五 → 365.
const CHIFFRES = "〇一二三四五六七八九";

export function ecrireNombre(n) {
  if (n === 0) return "ゼロ";
  let s = "";
  for (const [valeur, signe] of [[1000, "千"], [100, "百"], [10, "十"]]) {
    const q = Math.floor(n / valeur);
    n %= valeur;
    if (q) s += (q === 1 ? "" : CHIFFRES[q]) + signe;
  }
  return s + (n ? CHIFFRES[n] : "");
}

// Valeur d'une écriture en kanji, ou null si elle n'est pas bien formée (« 十十 », « 二二 »…)
export function lireNombre(s) {
  if (s === "ゼロ") return 0;
  if (!s || !/^[一二三四五六七八九十百千]+$/.test(s)) return null;
  let n = 0, courant = 0;
  for (const c of s) {
    const v = { 千: 1000, 百: 100, 十: 10 }[c];
    if (v) { n += (courant || 1) * v; courant = 0; } else courant = CHIFFRES.indexOf(c);
  }
  n += courant;
  return ecrireNombre(n) === s ? n : null;
}
