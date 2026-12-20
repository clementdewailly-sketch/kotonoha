// Toutes les images du jeu sont dessinées ici en SVG (aucun fichier), avec les couleurs du thème
// (variables CSS) : elles changent avec le style ancien/moderne et la palette.

const T = 'stroke="var(--encre)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const Tf = 'stroke="var(--encre)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const couleurs = {
  red: "var(--c-rouge)", blue: "var(--c-bleu)", white: "var(--c-blanc)", black: "var(--c-noir)",
  yellow: "var(--c-jaune)", ink: "var(--encre-douce)", green: "var(--c-vert)", orange: "var(--c-orange, #e8893a)",
};
const texte = (x, y, t, taille = 14, attrs = "") =>
  `<text x="${x}" y="${y}" font-size="${taille}" text-anchor="middle" dominant-baseline="central" fill="var(--encre)" style="font-family:var(--police-texte)" ${attrs}>${t}</text>`;

// ------------------------------------------------------------------ icônes (repère 100 × 100)
const ICONES = {
  apple: () => `<path d="M50 34C38 24 18 28 20 52C22 74 38 86 50 80C62 86 78 74 80 52C82 28 62 24 50 34Z" fill="var(--c-rouge)" ${T}/>
    <path d="M50 34C50 26 52 20 56 15" fill="none" ${T}/><path d="M54 22C62 14 72 16 75 20C67 27 58 27 54 22Z" fill="var(--c-vert)" ${Tf}/>
    <path d="M32 46C30 52 31 58 34 63" fill="none" stroke="var(--c-blanc)" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`,
  cat: () => `<path d="M70 82C84 82 90 70 82 60" fill="none" ${T} stroke-width="5"/><path d="M70 82C84 82 90 70 82 60" fill="none" stroke="var(--c-chat)" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M30 88C26 68 33 54 50 52C67 54 74 68 70 88Z" fill="var(--c-chat)" ${T}/>
    <path d="M35 33L33 13L47 24Z M65 33L67 13L53 24Z" fill="var(--c-chat)" ${T}/><circle cx="50" cy="38" r="17" fill="var(--c-chat)" ${T}/>
    <ellipse cx="43" cy="36" rx="2.2" ry="3.2" fill="var(--encre)"/><ellipse cx="57" cy="36" rx="2.2" ry="3.2" fill="var(--encre)"/>
    <path d="M48 43L52 43L50 46Z" fill="var(--encre)"/><path d="M50 46C48 49 45 49 44 47M50 46C52 49 55 49 56 47" fill="none" ${Tf}/>
    <path d="M36 43L24 41M36 46L25 48M64 43L76 41M64 46L75 48" ${Tf} stroke-width="1.2"/>
    <path d="M42 70L42 86M58 70L58 86" ${Tf} opacity=".5"/>`,
  dog: () => `<path d="M72 64C82 58 86 50 84 44" fill="none" ${T}/>
    <ellipse cx="54" cy="70" rx="24" ry="15" fill="var(--c-chien)" ${T}/>
    <path d="M38 80L38 90M48 82L48 90M64 82L64 90M72 78L72 90" ${T} stroke-width="5"/>
    <circle cx="38" cy="42" r="17" fill="var(--c-chien)" ${T}/>
    <path d="M24 32C14 36 16 56 24 58C28 50 28 40 24 32Z M52 32C62 36 60 56 52 58C48 50 48 40 52 32Z" fill="var(--c-brun)" ${T}/>
    <ellipse cx="38" cy="50" rx="9" ry="7" fill="var(--c-blanc)" ${Tf}/><ellipse cx="38" cy="46.5" rx="3.4" ry="2.4" fill="var(--encre)"/>
    <circle cx="32" cy="39" r="2.2" fill="var(--encre)"/><circle cx="44" cy="39" r="2.2" fill="var(--encre)"/>
    <path d="M38 50L38 53M34 54C36 56 40 56 42 54" fill="none" ${Tf}/>`,
  tree: () => `<path d="M44 92L46 60L54 60L56 92Z" fill="var(--c-brun)" ${T}/><path d="M50 72L40 62M51 68L60 60" ${Tf}/>
    <path d="M50 10C66 10 76 22 74 34C85 40 83 60 68 62C60 71 40 71 32 62C17 60 15 40 26 34C24 22 34 10 50 10Z" fill="var(--c-vert)" ${T}/>
    <path d="M36 30C40 26 46 25 50 26M60 44C64 42 68 43 70 46" fill="none" ${Tf} opacity=".45"/>`,
  mountain: () => `<path d="M4 86L38 28L52 46L64 32L96 86Z" fill="var(--c-montagne)" ${T}/>
    <path d="M38 28L30 42L36 40L41 46L46 40Z M64 32L58 42L63 41L67 45L71 42Z" fill="var(--c-blanc)" ${Tf}/>
    <path d="M18 86L34 62M70 86L60 66" ${Tf} opacity=".35"/>`,
  river: () => `<path d="M0 36C20 26 36 46 56 36S86 26 100 36L100 64C80 54 68 74 48 64S14 54 0 64Z" fill="var(--c-eau)" ${T}/>
    <path d="M14 46C20 43 26 46 32 44M54 50C60 47 66 50 72 48M30 56C36 53 42 56 48 54" fill="none" stroke="var(--c-blanc)" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
    <path d="M0 30L100 30M0 72L100 72" stroke="var(--c-vert)" stroke-width="5" opacity=".35"/>`,
  sun: () => `<g ${T}>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M50 14L50 6" transform="rotate(${a} 50 50)"/>`).join("")}</g>
    <circle cx="50" cy="50" r="24" fill="var(--c-soleil)" ${T}/>`,
  moon: () => `<path d="M60 16A34 34 0 1 0 84 72A27 27 0 1 1 60 16Z" fill="var(--c-jaune)" ${T}/>
    <circle cx="44" cy="58" r="3" fill="var(--encre)" opacity=".15"/><circle cx="52" cy="72" r="4" fill="var(--encre)" opacity=".12"/>`,
  fire: () => `<path d="M50 90C30 90 20 74 26 58C30 48 40 44 38 28C48 34 55 46 53 57C59 50 61 42 58 32C71 43 80 60 74 75C70 85 61 90 50 90Z" fill="var(--c-rouge)" ${T}/>
    <path d="M50 88C40 88 36 80 39 72C42 66 47 64 47 56C54 62 58 70 56 76C60 74 62 70 62 66C66 72 66 80 62 84C59 87 55 88 50 88Z" fill="var(--c-jaune)" ${Tf}/>`,
  water: () => `<path d="M50 12C50 12 25 46 25 63C25 78 36 88 50 88C64 88 75 78 75 63C75 46 50 12 50 12Z" fill="var(--c-eau)" ${T}/>
    <path d="M36 62C36 70 40 76 46 78" fill="none" stroke="var(--c-blanc)" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  person: () => `<path d="M28 90C28 62 37 48 50 48C63 48 72 62 72 90Z" fill="var(--c-habit)" ${T}/>
    <circle cx="50" cy="30" r="13" fill="var(--c-peau)" ${T}/><path d="M37 28C38 18 46 15 52 16C60 17 64 22 63 30C58 24 46 22 37 28Z" fill="var(--encre)"/>`,
  flower: () => `<path d="M50 56C50 70 48 80 46 92" fill="none" stroke="var(--c-vert)" stroke-width="4" stroke-linecap="round"/>
    <path d="M47 78C38 70 30 74 28 78C36 84 44 82 47 78Z" fill="var(--c-vert)" ${Tf}/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="24" rx="11" ry="15" transform="rotate(${a} 50 40)" fill="var(--c-rose)" ${T}/>`).join("")}
    <circle cx="50" cy="40" r="7" fill="var(--c-jaune)" ${T}/>`,
  book: () => `<path d="M50 28C40 22 24 22 12 26L12 80C24 76 40 76 50 82C60 76 76 76 88 80L88 26C76 22 60 22 50 28Z" fill="var(--c-blanc)" ${T}/>
    <path d="M50 28L50 82" ${T}/><path d="M20 38L42 38M20 48L42 48M20 58L38 58M58 38L80 38M58 48L80 48M58 58L76 58" ${Tf} opacity=".5"/>`,
  dictionary: () => `<path d="M26 16L74 16L74 86L26 86Z" fill="var(--c-bleu)" ${T}/><path d="M26 16L20 22L20 92L68 92L74 86" fill="var(--c-blanc)" ${T}/>
    <path d="M26 16L74 16L74 86L26 86Z" fill="var(--c-bleu)" ${T}/><rect x="36" y="30" width="28" height="28" rx="3" fill="var(--c-blanc)" ${Tf}/>${texte(50, 45, "あ", 20)}`,
  box: () => `<path d="M18 44L32 32L84 32L70 44Z" fill="var(--c-brun-fonce)" ${T}/><rect x="18" y="44" width="52" height="42" fill="var(--c-brun)" ${T}/>
    <path d="M70 44L84 32L84 74L70 86Z" fill="var(--c-brun-fonce)" ${T}/><path d="M18 58L70 58" ${Tf} opacity=".3"/>`,
  boxFront: () => `<rect x="18" y="44" width="52" height="42" fill="var(--c-brun)" ${T}/><path d="M70 44L84 32L84 74L70 86Z" fill="var(--c-brun-fonce)" ${T}/>`,
  boxBack: () => `<path d="M18 44L32 32L84 32L70 44Z" fill="var(--c-brun-fonce)" ${T}/>`,
  desk: () => `<rect x="8" y="38" width="84" height="9" rx="2" fill="var(--c-brun)" ${T}/><rect x="13" y="47" width="7" height="42" fill="var(--c-brun-fonce)" ${T}/>
    <rect x="80" y="47" width="7" height="42" fill="var(--c-brun-fonce)" ${T}/><rect x="54" y="47" width="26" height="14" fill="var(--c-brun)" ${Tf}/><path d="M63 54L71 54" ${T}/>`,
  chair: () => `<rect x="30" y="14" width="7" height="50" rx="2" fill="var(--c-brun)" ${T}/><rect x="30" y="56" width="44" height="7" rx="2" fill="var(--c-brun)" ${T}/>
    <rect x="31" y="63" width="6" height="28" fill="var(--c-brun-fonce)" ${T}/><rect x="66" y="63" width="6" height="28" fill="var(--c-brun-fonce)" ${T}/>`,
  bird: () => `<path d="M24 58L10 50L14 64Z" fill="var(--c-oiseau)" ${T}/><ellipse cx="44" cy="58" rx="24" ry="17" fill="var(--c-oiseau)" ${T}/>
    <circle cx="64" cy="42" r="12" fill="var(--c-oiseau)" ${T}/><path d="M75 40L86 44L75 47Z" fill="var(--c-jaune)" ${T}/>
    <circle cx="67" cy="40" r="2.2" fill="var(--encre)"/><path d="M30 56C40 50 52 52 56 62C46 66 36 64 30 56Z" fill="var(--c-blanc)" ${Tf} opacity=".7"/>
    <path d="M40 74L38 84M50 74L50 84" ${T}/>`,
  bed: () => `<rect x="8" y="52" width="84" height="18" rx="3" fill="var(--c-blanc)" ${T}/><rect x="8" y="34" width="8" height="50" fill="var(--c-brun)" ${T}/>
    <rect x="84" y="46" width="8" height="38" fill="var(--c-brun)" ${T}/><rect x="18" y="42" width="22" height="12" rx="5" fill="var(--c-blanc)" ${T}/>
    <path d="M40 52C50 44 76 44 84 52L84 70L40 70Z" fill="var(--c-bleu)" ${T}/>`,
  rice: () => `<path d="M30 30L50 46M38 24L54 44" ${T}/><path d="M22 52C24 34 76 34 78 52Z" fill="var(--c-blanc)" ${T}/>
    <path d="M16 52L84 52C82 72 68 84 50 84C32 84 18 72 16 52Z" fill="var(--c-bol)" ${T}/><path d="M28 62L72 62" ${Tf} opacity=".35"/>`,
  fish: () => `<path d="M16 50C28 32 58 30 72 50C58 70 28 68 16 50Z" fill="var(--c-poisson)" ${T}/><path d="M72 50L90 36L87 64Z" fill="var(--c-poisson)" ${T}/>
    <circle cx="30" cy="47" r="3" fill="var(--encre)"/><path d="M40 40C44 46 44 54 40 60M50 38C54 46 54 54 50 62" fill="none" ${Tf} opacity=".5"/>`,
  tea: () => `<path d="M38 26C34 20 42 16 38 10M50 26C46 20 54 16 50 10M62 26C58 20 66 16 62 10" fill="none" ${Tf} opacity=".55"/>
    <path d="M28 34L72 34L67 82C66 86 34 86 33 82Z" fill="var(--c-the)" ${T}/><path d="M30 46L70 46" ${Tf} opacity=".4"/>
    <ellipse cx="50" cy="34" rx="22" ry="4" fill="var(--c-vert)" ${Tf}/>`,
  coin: () => `<circle cx="50" cy="50" r="34" fill="var(--c-or)" ${T}/><circle cx="50" cy="50" r="26" fill="none" ${Tf} opacity=".5"/>
    <rect x="42" y="42" width="16" height="16" fill="var(--papier)" ${T}/>`,
  soil: () => `<path d="M8 84C22 56 78 56 92 84Z" fill="var(--c-brun)" ${T}/>
    <g fill="var(--c-brun-fonce)"><circle cx="30" cy="76" r="2.5"/><circle cx="48" cy="70" r="2"/><circle cx="64" cy="77" r="2.5"/><circle cx="74" cy="72" r="1.8"/><circle cx="40" cy="80" r="1.8"/></g>
    <path d="M50 62L50 40" stroke="var(--c-vert)" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M50 46C42 40 34 42 32 46C38 50 46 50 50 46Z M50 42C58 34 66 36 68 40C62 46 54 46 50 42Z" fill="var(--c-vert)" ${Tf}/>`,
  sakura: () => `${[0, 72, 144, 216, 288].map((a) => `<path d="M50 50C40 40 38 22 46 16L50 21L54 16C62 22 60 40 50 50Z" transform="rotate(${a} 50 50)" fill="var(--c-rose)" ${T}/>`).join("")}
    <circle cx="50" cy="50" r="6" fill="var(--c-rose-fonce)" ${Tf}/>${[0, 72, 144, 216, 288].map((a) => `<path d="M50 50L50 38" transform="rotate(${a + 36} 50 50)" ${Tf}/>`).join("")}`,
  "sakura-arbre": () => `<path d="M42 94L46 62L38 50M46 66L58 52M54 94L52 62" fill="none" stroke="var(--c-brun-fonce)" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 8C66 6 80 16 80 28C92 32 94 48 84 56C84 68 68 72 58 66C50 74 32 72 28 62C14 62 6 48 14 38C10 24 24 12 36 14C40 10 44 8 50 8Z" fill="var(--c-rose)" ${T}/>
    <g fill="var(--c-rose-fonce)" opacity=".6"><circle cx="30" cy="34" r="3"/><circle cx="56" cy="24" r="3"/><circle cx="70" cy="44" r="3"/><circle cx="40" cy="52" r="3"/><circle cx="62" cy="58" r="2.5"/></g>`,
  leaf: () => `<path d="M50 90L50 62" ${T}/><path d="M50 64L30 70L36 58L14 52L28 46L20 30L38 36L42 16L50 30L58 16L62 36L80 30L72 46L86 52L64 58L70 70Z" fill="var(--c-rouge)" ${T}/>
    <path d="M50 64L50 32M50 52L32 40M50 52L68 40" fill="none" ${Tf} opacity=".5"/>`,
  feuilles: () => `<path d="M30 80C14 60 22 30 46 22C52 46 50 68 30 80Z" fill="var(--c-vert)" ${T}/><path d="M30 80C34 60 40 44 46 22" fill="none" ${Tf}/>
    <path d="M60 88C52 66 62 42 86 40C86 62 78 80 60 88Z" fill="var(--c-jaune)" ${T}/>
    ${texte(36, 50, "言", 13)}${texte(74, 64, "あ", 13)}`,
  japon: () => `<path d="M70 12C78 10 86 16 84 24C80 28 72 28 68 22C66 18 66 14 70 12Z" fill="var(--c-vert)" ${T}/>
    <path d="M66 32C70 34 70 42 66 48C60 58 50 64 40 70C34 72 30 70 32 66C40 60 50 54 56 46C60 40 62 34 66 32Z" fill="var(--c-vert)" ${T}/>
    <path d="M38 74C42 72 48 74 46 78C42 80 38 78 38 74Z M22 72C28 70 32 76 30 84C26 88 18 86 18 80C18 76 20 74 22 72Z" fill="var(--c-vert)" ${T}/>
    <circle cx="80" cy="76" r="9" fill="var(--c-soleil)" opacity=".85"/>`,
  pond: () => `<ellipse cx="50" cy="66" rx="42" ry="18" fill="var(--c-eau)" ${T}/><ellipse cx="34" cy="64" rx="9" ry="4" fill="var(--c-vert)" ${Tf}/>
    <path d="M80 62L82 30M86 62L90 36M76 62L72 38" ${T} stroke="var(--c-vert)"/><path d="M82 30L84 22M90 36L93 30" stroke="var(--c-brun)" stroke-width="5" stroke-linecap="round"/>`,
  frog: () => `<ellipse cx="50" cy="64" rx="28" ry="20" fill="var(--c-grenouille)" ${T}/>
    <circle cx="38" cy="42" r="9" fill="var(--c-grenouille)" ${T}/><circle cx="62" cy="42" r="9" fill="var(--c-grenouille)" ${T}/>
    <circle cx="38" cy="41" r="4" fill="var(--c-blanc)"/><circle cx="62" cy="41" r="4" fill="var(--c-blanc)"/><circle cx="38" cy="41" r="2" fill="var(--encre)"/><circle cx="62" cy="41" r="2" fill="var(--encre)"/>
    <path d="M40 62C46 66 54 66 60 62" fill="none" ${Tf}/><path d="M24 76C16 80 14 86 22 86M76 76C84 80 86 86 78 86" fill="none" ${T}/>`,
  nanohana: () => `${[[30, 50], [50, 36], [70, 48], [40, 66], [62, 64]].map(([x, y]) => `<path d="M${x} ${y}L${x} 92" stroke="var(--c-vert)" stroke-width="3" stroke-linecap="round"/>${[0, 90, 180, 270].map((a) => `<circle cx="${x}" cy="${y - 5}" r="4.5" transform="rotate(${a} ${x} ${y})" fill="var(--c-jaune)" ${Tf}/>`).join("")}`).join("")}`,
  coeur: () => `<path d="M50 84C30 68 12 54 14 36C16 22 32 16 42 24C46 27 48 30 50 34C52 30 54 27 58 24C68 16 84 22 86 36C88 54 70 68 50 84Z" fill="var(--c-rouge)" ${T}/>`,
};

function icone(nom, x = 0, y = 0, taille = 100) {
  const f = ICONES[nom];
  if (!f) return "";
  return `<g transform="translate(${x} ${y}) scale(${taille / 100})">${f()}</g>`;
}

// ------------------------------------------------------------------ éléments générés
function forme(f, couleur = "ink", taille = "big", cx = 50, cy = 50, echelle = 1) {
  const r = (taille === "small" ? 18 : 34) * echelle;
  const c = couleurs[couleur] || couleur;
  if (f === "circle") return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${T}/>`;
  if (f === "square") return `<rect x="${cx - r * 0.88}" y="${cy - r * 0.88}" width="${r * 1.76}" height="${r * 1.76}" fill="${c}" ${T}/>`;
  if (f === "triangle") return `<path d="M${cx} ${cy - r}L${cx + r * 1.05} ${cy + r * 0.78}L${cx - r * 1.05} ${cy + r * 0.78}Z" fill="${c}" ${T}/>`;
  return "";
}

function points(n, x, y, w, h, creux = 0) {
  // n points répartis comme sur un dé (≤ 6) ou en lignes de 5
  let pos = [];
  const des = { 1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
    6: [[0.28, 0.2], [0.72, 0.2], [0.28, 0.5], [0.72, 0.5], [0.28, 0.8], [0.72, 0.8]] };
  if (n <= 6 && n > 0) pos = des[n];
  else if (n > 6) {
    const col = n <= 10 ? 5 : 10;
    const lignes = Math.ceil(n / col);
    for (let i = 0; i < n; i++) pos.push([(i % col + 0.5) / col, (Math.floor(i / col) + 0.5) / lignes]);
  }
  const r = Math.min(w, h) / (n <= 6 ? 7.5 : n <= 10 ? 13 : n <= 20 ? 16 : 26);
  return pos.map(([px, py], i) => {
    const vide = i >= n - creux;
    return `<circle cx="${x + px * w}" cy="${y + py * h}" r="${r}" fill="${vide ? "none" : "var(--c-point)"}" ${vide ? 'stroke="var(--encre-douce)" stroke-width="2" stroke-dasharray="3 3"' : ""}/>`;
  }).join("");
}

function cadre(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="var(--papier-2)" stroke="var(--ligne)" stroke-width="2"/>`;
}

function fleche(x1, y1, x2, y2) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d, da) => `${x2 - d * Math.cos(a + da)} ${y2 - d * Math.sin(a + da)}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(10, 0.5)}L${x2} ${y2}L${p(10, -0.5)}" fill="none" ${T}/>`;
}

function horlogeSVG(h, m, cx = 50, cy = 50, r = 40) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const l = i % 3 === 0 ? 8 : 4;
    return `<path d="M${cx + Math.sin(a) * (r - 3)} ${cy - Math.cos(a) * (r - 3)}L${cx + Math.sin(a) * (r - 3 - l)} ${cy - Math.cos(a) * (r - 3 - l)}" ${i % 3 === 0 ? T : Tf}/>`;
  }).join("");
  const ah = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  const am = (m * 6 * Math.PI) / 180;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--c-blanc)" ${T}/>${ticks}
    <circle cx="${cx}" cy="${cy - r + 14}" r="2.4" fill="var(--accent)"/>
    <path class="aiguille-h" d="M${cx} ${cy}L${cx + Math.sin(ah) * r * 0.5} ${cy - Math.cos(ah) * r * 0.5}" stroke="var(--encre)" stroke-width="5" stroke-linecap="round"/>
    <path class="aiguille-m" d="M${cx} ${cy}L${cx + Math.sin(am) * r * 0.78} ${cy - Math.cos(am) * r * 0.78}" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--encre)"/>`;
}

function ciel(moment, x = 0, y = 0, w = 160, h = 100) {
  const fonds = { matin: "var(--ciel-matin)", midi: "var(--ciel-midi)", nuit: "var(--ciel-nuit)" };
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fonds[moment]}" stroke="var(--ligne)" stroke-width="2"/>`;
  const sol = `<path d="M${x} ${y + h * 0.78}C${x + w * 0.3} ${y + h * 0.7} ${x + w * 0.6} ${y + h * 0.84} ${x + w} ${y + h * 0.74}L${x + w} ${y + h - 10}Q${x + w} ${y + h} ${x + w - 10} ${y + h}L${x + 10} ${y + h}Q${x} ${y + h} ${x} ${y + h - 10}Z" fill="var(--c-vert)" opacity="${moment === "nuit" ? 0.45 : 0.85}"/>`;
  if (moment === "matin") s += `<circle cx="${x + w * 0.78}" cy="${y + h * 0.72}" r="${h * 0.16}" fill="var(--c-soleil)"/>`;
  if (moment === "midi") s += `<circle cx="${x + w * 0.5}" cy="${y + h * 0.26}" r="${h * 0.14}" fill="var(--c-soleil)"/>`;
  if (moment === "nuit") {
    s += `<g transform="translate(${x + w * 0.62} ${y + h * 0.08}) scale(${h / 330})">${ICONES.moon()}</g>`;
    s += [[0.15, 0.2], [0.3, 0.12], [0.42, 0.32], [0.22, 0.45], [0.88, 0.28]].map(([a, b]) => `<circle cx="${x + w * a}" cy="${y + h * b}" r="1.6" fill="var(--c-jaune)"/>`).join("");
  }
  return s + sol;
}

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const ELEMENTS = ["moon", "fire", "water", "tree", "coin", "soil", "sun"];

function semaine(arg) {
  const [a, b] = (arg || "").split(">");
  const ia = JOURS.indexOf(a), ib = JOURS.indexOf(b);
  let s = "";
  ELEMENTS.forEach((e, i) => {
    const x = 6 + i * 44;
    const actif = i === ia || i === ib;
    s += `<rect x="${x}" y="10" width="40" height="52" rx="6" fill="${actif ? "var(--accent-doux)" : "var(--papier-2)"}" stroke="${actif ? "var(--accent)" : "var(--ligne)"}" stroke-width="${actif ? 3 : 2}"/>`;
    s += icone(e, x + 4, 18, 32);
  });
  if (ib >= 0) s += fleche(6 + ia * 44 + 20, 72, 6 + ib * 44 + 20, 72);
  return { vb: "0 0 314 84", s };
}

const SAISONS = { printemps: ["var(--c-rose)", "var(--ciel-midi)"], ete: ["var(--c-vert)", "var(--ciel-ete)"], automne: ["var(--c-rouge)", "var(--ciel-automne)"], hiver: ["var(--c-blanc)", "var(--ciel-hiver)"] };
function saison(nom) {
  const [feuillage, fond] = SAISONS[nom];
  let s = `<rect x="2" y="2" width="96" height="96" rx="10" fill="${fond}" stroke="var(--ligne)" stroke-width="2"/>`;
  s += `<path d="M46 94L48 62L52 62L54 94Z" fill="var(--c-brun)" ${T}/>`;
  if (nom === "hiver") s += `<path d="M50 70L32 50M50 66L68 46M50 62L50 38" stroke="var(--c-brun)" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M50 18C64 18 74 28 72 38C80 44 78 58 66 60C58 66 42 66 34 60C22 58 20 44 28 38C26 28 36 18 50 18Z" fill="${feuillage}" ${T} ${nom === "hiver" ? 'opacity=".9"' : ""}/>`;
  if (nom === "printemps") s += [[36, 34], [58, 28], [64, 48], [42, 52], [50, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--c-rose-fonce)"/>`).join("") + `<circle cx="18" cy="80" r="2.5" fill="var(--c-rose)"/><circle cx="80" cy="74" r="2.5" fill="var(--c-rose)"/>`;
  if (nom === "ete") s += `<circle cx="84" cy="16" r="9" fill="var(--c-soleil)"/>`;
  if (nom === "automne") s += `<g transform="translate(70 70) scale(.2)">${ICONES.leaf()}</g><g transform="translate(14 76) scale(.16) rotate(30 50 50)">${ICONES.leaf()}</g>`;
  if (nom === "hiver") s += `<path d="M4 88L96 88L96 90Q96 98 88 98L12 98Q4 98 4 90Z" fill="var(--c-blanc)"/>` + [[16, 20], [30, 12], [80, 24], [86, 60], [12, 54], [64, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="var(--c-blanc)" stroke="var(--encre-douce)" stroke-width=".6"/>`).join("");
  return s;
}

function meteo(nom) {
  let s = `<rect x="2" y="2" width="96" height="96" rx="10" fill="${nom === "soleil" || nom === "chaud" ? "var(--ciel-midi)" : "var(--ciel-gris)"}" stroke="var(--ligne)" stroke-width="2"/>`;
  const nuage = `<path d="M24 58C14 58 12 44 22 42C22 30 38 26 44 34C50 24 68 26 68 40C80 38 84 56 72 58Z" fill="var(--c-blanc)" ${T}/>`;
  if (nom === "soleil") s += icone("sun", 18, 18, 64);
  if (nom === "chaud") s += icone("sun", 8, 8, 56) + `<path d="M62 70C66 66 70 74 74 70S82 74 86 70M58 82C62 78 66 86 70 82S78 86 82 82" fill="none" stroke="var(--c-rouge)" stroke-width="3" stroke-linecap="round"/>`;
  if (nom === "pluie") s += nuage + [[28, 68], [42, 74], [56, 68], [68, 76], [36, 84], [62, 88]].map(([x, y]) => `<path d="M${x} ${y}L${x - 3} ${y + 8}" stroke="var(--c-eau)" stroke-width="3" stroke-linecap="round"/>`).join("");
  if (nom === "neige") s += nuage + [[28, 70], [44, 78], [58, 70], [70, 82], [36, 88], [52, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--c-blanc)" stroke="var(--encre-douce)" stroke-width="1"/>`).join("");
  return s;
}

function visage(nom) {
  const yeux = nom === "triste" ? `<path d="M36 42L44 46M64 42L56 46" ${T}/>` : `<circle cx="40" cy="44" r="3.5" fill="var(--encre)"/><circle cx="60" cy="44" r="3.5" fill="var(--encre)"/>`;
  const bouche = { joie: `<path d="M36 60C42 70 58 70 64 60" fill="none" ${T}/>`, triste: `<path d="M38 68C44 60 56 60 62 68" fill="none" ${T}/><path d="M64 52C64 58 60 60 60 56C60 54 62 52 64 52Z" fill="var(--c-eau)"/>`, forme: `<path d="M38 58C42 68 58 68 62 58Z" fill="var(--c-rouge)" ${T}/>` }[nom];
  let s = `<circle cx="50" cy="50" r="32" fill="var(--c-peau)" ${T}/>${yeux}${bouche}`;
  if (nom === "forme") s += `<path d="M84 18L86 26L94 28L86 30L84 38L82 30L74 28L82 26Z M14 60L15 64L19 65L15 66L14 70L13 66L9 65L13 64Z" fill="var(--c-jaune)" ${Tf}/>`;
  if (nom === "joie") s += `<circle cx="32" cy="56" r="4" fill="var(--c-rose)" opacity=".7"/><circle cx="68" cy="56" r="4" fill="var(--c-rose)" opacity=".7"/>`;
  return s;
}

function grenouille(maigre, x = 0, y = 0, t = 100) {
  if (!maigre) return icone("frog", x, y, t);
  return `<g transform="translate(${x} ${y}) scale(${t / 100})"><ellipse cx="50" cy="66" rx="13" ry="17" fill="var(--c-grenouille)" ${T}/>
    <circle cx="43" cy="46" r="6" fill="var(--c-grenouille)" ${T}/><circle cx="57" cy="46" r="6" fill="var(--c-grenouille)" ${T}/>
    <circle cx="43" cy="45" r="2" fill="var(--encre)"/><circle cx="57" cy="45" r="2" fill="var(--encre)"/>
    <path d="M38 76C30 82 28 88 34 88M62 76C70 82 72 88 66 88M38 60L28 52M62 60L72 52" fill="none" ${T}/></g>`;
}

function personne(x, y, t, incline = 0) {
  return `<g transform="translate(${x} ${y}) scale(${t / 100}) rotate(${incline} 50 90)">${ICONES.person()}</g>`;
}

function position(obj, ref, rel) {
  // repère 200 × 140 ; la référence au centre
  const R = { x: 70, y: 50, t: 60 };
  const t = 34;
  const P = {
    on: [R.x + 13, R.y - t + 6 + (ref === "desk" ? 17 : ref === "chair" ? 28 : 14)],
    under: ref === "box" ? [R.x + 10, R.y + R.t + 2] : [R.x + 13, R.y + R.t - t + 2],
    in: [R.x + 13, R.y + 2],
    left: [R.x - t - 18, R.y + R.t - t + 2],
    right: [R.x + R.t + 18, R.y + R.t - t + 2],
  }[rel];
  let s = `<path d="M10 ${R.y + R.t + (ref === "box" && rel === "under" ? 38 : 0)}L190 ${R.y + R.t + (ref === "box" && rel === "under" ? 38 : 0)}" ${Tf} opacity=".35"/>`;
  if (ref === "box" && rel === "under") s += `<path d="M${R.x + 8} ${R.y + R.t}L${R.x + 8} ${R.y + R.t + 38}M${R.x + 44} ${R.y + R.t}L${R.x + 44} ${R.y + R.t + 38}" ${T} opacity=".6"/>`;
  if (rel === "in" && ref === "box") {
    s += icone("boxBack", R.x, R.y, R.t) + icone(obj, P[0], P[1], t) + icone("boxFront", R.x, R.y, R.t);
  } else {
    s += icone(ref, R.x, R.y, R.t);
    s += icone(obj, P[0], P[1], t);
  }
  return s;
}

function action(nom) {
  const p = (incline) => personne(4, 10, 80, incline);
  switch (nom) {
    case "manger-riz": return p(0) + icone("rice", 60, 46, 44) + `<path d="M58 34L78 50M62 30L80 46" ${T}/>`;
    case "manger-pomme": return p(0) + icone("apple", 56, 28, 34);
    case "boire-the": return p(0) + icone("tea", 54, 24, 36);
    case "boire-eau": return p(0) + `<path d="M58 30L78 30L75 62L61 62Z" fill="var(--c-blanc)" ${T}/><path d="M59.5 40L76.5 40L75 62L61 62Z" fill="var(--c-eau)" opacity=".8"/>`;
    case "chat-poisson": return icone("cat", 0, 10, 70) + icone("fish", 52, 44, 44);
    case "lever": return icone("bed", 6, 34, 82) + personne(10, 6, 52, -10) + icone("sun", 66, 0, 30);
    case "dormir": return icone("bed", 6, 34, 82) + `<circle cx="26" cy="54" r="8" fill="var(--c-peau)" ${T}/>` + icone("moon", 70, 2, 26) + `<text x="44" y="30" font-size="14" fill="var(--encre-douce)" style="font-family:var(--police-texte)">z z</text>`;
    case "pas-riz": return icone("rice", 18, 18, 64) + `<path d="M14 14L86 86M86 14L14 86" stroke="var(--c-rouge)" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
  }
  return "";
}

// ------------------------------------------------------------------ point d'entrée
// spec : "type:arguments", éventuellement combinées avec « + » ("ciel:matin+horloge:7:00")
export function image(spec, classe = "") {
  if (!spec) return "";
  const parts = [];
  let precedent = "";
  for (const p of spec.split("+")) {
    // un nom seul (« pave », « grenouille ») est une image à part entière, sauf s'il suit « type:… »
    if (p.includes(":") || !precedent || ["semaine", "merci", "excuse", "coeur"].includes(p)) {
      precedent = p.split(":")[0];
      parts.push(p);
    } else parts.push(`${precedent}:${p}`);
  }
  // icônes combinées : une seule image côte à côte
  if (parts.length > 1 && parts.every((p) => p.startsWith("icone:"))) {
    const n = parts.length;
    const s = parts.map((p, i) => icone(p.slice(6), i * 100, 0, 100)).join("");
    return enveloppe(`0 0 ${n * 100} 100`, s, classe);
  }
  if (parts.length > 1) return `<span class="images-groupe">${parts.map((p) => image(p, classe)).join("")}</span>`;
  return unique(parts[0], classe);
}

function enveloppe(vb, contenu, classe, etiquette = "") {
  return `<svg class="img ${classe}" viewBox="${vb}" role="img" aria-label="${etiquette}" xmlns="http://www.w3.org/2000/svg">${contenu}</svg>`;
}

function unique(spec, classe) {
  const [type, ...a] = spec.split(":");
  const arg = a.join(":");
  switch (type) {
    case "icone": {
      const [nom, n] = arg.split("*");
      if (n) {
        const k = +n;
        const s = Array.from({ length: k }, (_, i) => icone(nom, i * 80, 0, 80)).join("");
        return enveloppe(`0 0 ${Math.max(1, k) * 80} 80`, s, classe + (k > 3 ? " large" : ""));
      }
      return enveloppe("0 0 100 100", icone(nom), classe, nom);
    }
    case "dots": {
      const n = +arg;
      return enveloppe("0 0 100 100", cadre(4, 4, 92, 92) + points(n, 10, 10, 80, 80), classe + " points");
    }
    case "somme": case "diff": {
      const [x, y] = arg.split(",").map(Number);
      const g = Math.max(x, y, type === "somme" ? x + y : x) > 10 ? 96 : 70;
      if (type === "somme") {
        const s = cadre(4, 4, g, g) + points(x, 10, 10, g - 12, g - 12) + `<text x="${g + 14}" y="${g / 2 + 4}" font-size="22" text-anchor="middle" dominant-baseline="central" fill="var(--encre-douce)">·</text>` +
          cadre(g + 24, 4, g, g) + points(y, g + 30, 10, g - 12, g - 12) + fleche(2 * g + 34, g / 2 + 4, 2 * g + 64, g / 2 + 4) +
          cadre(2 * g + 70, 4, g, g) + points(x + y, 2 * g + 76, 10, g - 12, g - 12);
        return enveloppe(`0 0 ${3 * g + 76} ${g + 8}`, s, classe + " calcul");
      }
      const s = cadre(4, 4, g, g) + points(x, 10, 10, g - 12, g - 12, y) + fleche(g + 10, g / 2 + 4, g + 40, g / 2 + 4) +
        cadre(g + 46, 4, g, g) + (x - y > 0 ? points(x - y, g + 52, 10, g - 12, g - 12) : "");
      return enveloppe(`0 0 ${2 * g + 52} ${g + 8}`, s, classe + " calcul");
    }
    case "fois": {
      const [l, c] = arg.split(",").map(Number);
      const cell = Math.min(16, 140 / Math.max(l, c));
      let s = cadre(2, 2, c * cell + 16, l * cell + 16);
      for (let i = 0; i < l; i++) for (let j = 0; j < c; j++) s += `<circle cx="${10 + j * cell + cell / 2}" cy="${10 + i * cell + cell / 2}" r="${cell * 0.32}" fill="var(--c-point)"/>`;
      return enveloppe(`0 0 ${c * cell + 20} ${l * cell + 20}`, s, classe + " calcul");
    }
    case "marque":
      return enveloppe("0 0 100 100", arg === "maru" ? `<circle cx="50" cy="50" r="32" fill="none" stroke="var(--c-rouge)" stroke-width="9"/>` : `<path d="M24 24L76 76M76 24L24 76" stroke="var(--c-bleu)" stroke-width="9" stroke-linecap="round"/>`, classe + " petite");
    case "portrait": {
      const hana = arg === "hana";
      const s = `<rect x="4" y="4" width="92" height="110" rx="10" fill="var(--papier-2)" stroke="var(--ligne)" stroke-width="2"/>
        <path d="M22 106C22 76 34 64 50 64C66 64 78 76 78 106Z" fill="${hana ? "var(--c-rose)" : "none"}" ${T} ${hana ? "" : 'stroke-dasharray="5 5"'}/>
        <circle cx="50" cy="42" r="17" fill="${hana ? "var(--c-rose)" : "none"}" ${T} ${hana ? "" : 'stroke-dasharray="5 5"'}/>
        ${hana ? `<path d="M33 40C32 24 46 20 54 22C66 24 70 34 67 46C66 36 58 30 50 30C42 32 36 36 33 40Z" fill="var(--encre)"/><circle cx="64" cy="30" r="5" fill="var(--c-rose-fonce)"/>` : texte(50, 42, "？", 18)}
        <rect x="26" y="116" width="48" height="22" rx="4" fill="var(--papier)" stroke="var(--encre)" stroke-width="2"/>${texte(50, 127, hana ? "ハナ" : "？", 14)}`;
      return enveloppe("0 0 100 142", s, classe + " portrait");
    }
    case "etiquette": {
      const [nom, txt] = arg.split(":");
      const s = icone(nom, 0, 10, 90) + `<path d="M84 30L100 22" ${Tf}/><rect x="96" y="10" width="52" height="26" rx="5" fill="var(--papier)" stroke="var(--encre)" stroke-width="2"/>${texte(122, 23, txt, 15)}`;
      return enveloppe("0 0 152 100", s, classe);
    }
    case "forme": {
      const [f, c = "ink", t = "big"] = arg.split("/");
      return enveloppe("0 0 100 100", forme(f, c, t), classe + " forme");
    }
    case "groupe": {
      const items = arg.split(",");
      const s = items.map((it, i) => { const [f, c] = it.split("/"); return forme(f, c, "big", 40 + i * 76, 40, 0.95); }).join("");
      return enveloppe(`0 0 ${items.length * 76 + 4} 80`, s, classe + " large");
    }
    case "taille": {
      const [a, b] = arg.split(":");
      return enveloppe("0 0 170 100", icone(a, 0, 0, 100) + icone(b, 112, 52, 48), classe + " large");
    }
    case "aime": {
      const sujet = ["red", "blue", "white", "black", "yellow"].includes(arg) ? forme("square", arg, "big", 50, 50, 0.9) : icone(arg);
      return enveloppe("0 0 160 100", sujet + icone("coeur", 104, 24, 52), classe);
    }
    case "cadeau":
      return enveloppe("0 0 120 100", icone(arg, 6, 8, 84) + `<path d="M96 20C88 10 80 18 92 26C80 30 88 38 96 30C104 38 112 30 100 26C112 18 104 10 96 20Z" fill="var(--c-rouge)" ${Tf}/>`, classe);
    case "merci":
      return enveloppe("0 0 170 100", personne(0, 6, 86, 0) + icone("flower", 52, 26, 40) + personne(84, 10, 82, 22), classe);
    case "excuse":
      return enveloppe("0 0 170 100", personne(10, 8, 84, 26) + `<path d="M104 84L132 76L136 86L108 94Z" fill="var(--c-the)" ${T}/><path d="M120 92C134 96 152 92 158 96" fill="none" stroke="var(--c-eau)" stroke-width="5" stroke-linecap="round"/>`, classe);
    case "pos": {
      const [obj, ref, rel] = arg.split(":");
      return enveloppe(ref === "box" && rel === "under" ? "0 0 200 152" : "0 12 200 112", position(obj, ref, rel), classe + " scene large");
    }
    case "chemin": {
      const [dir, n] = arg.split(":");
      const k = +n;
      const horiz = dir === "droite" || dir === "gauche";
      const cases = k + 1;
      let s = "";
      for (let i = 0; i < cases; i++) {
        const x = horiz ? 4 + i * 34 : 4, y = horiz ? 4 : 4 + i * 34;
        s += `<rect x="${x}" y="${y}" width="30" height="30" rx="4" fill="var(--papier-2)" stroke="var(--ligne)" stroke-width="2"/>`;
      }
      const debut = dir === "droite" || dir === "bas" ? 0 : k, fin = dir === "droite" || dir === "bas" ? k : 0;
      const c = (i) => (horiz ? [19 + i * 34, 19] : [19, 19 + i * 34]);
      s += `<circle cx="${c(debut)[0]}" cy="${c(debut)[1]}" r="8" fill="var(--accent)"/>` + fleche(...c(debut), ...c(fin));
      return enveloppe(horiz ? `0 0 ${cases * 34 + 4} 38` : `0 0 38 ${cases * 34 + 4}`, s, classe + " chemin");
    }
    case "paysage": {
      const s = `<rect x="2" y="2" width="216" height="126" rx="10" fill="var(--ciel-midi)" stroke="var(--ligne)" stroke-width="2"/>
        ${icone("mountain", 50, 4, 120)}<path d="M2 104C60 96 120 112 218 98L218 118Q218 128 208 128L12 128Q2 128 2 118Z" fill="var(--c-vert)" opacity=".75"/>
        <path d="M60 128C70 118 90 112 110 108C124 106 140 104 150 98L170 98C158 106 140 112 124 116C104 120 92 124 86 128Z" fill="var(--c-eau)" ${Tf}/>
        ${icone("sakura-arbre", 148, 30, 74)}${icone("bird", 172, 16, 22)}`;
      return enveloppe("0 0 220 130", s, classe + " large");
    }
    case "horloge": {
      const [h, m] = arg.split(":").map(Number);
      return enveloppe("0 0 100 100", horlogeSVG(h, m), classe + " horloge");
    }
    case "ciel":
      return enveloppe("0 0 160 100", ciel(arg), classe);
    case "action":
      return enveloppe("0 0 100 100", action(arg), classe);
    case "semaine": {
      const { vb, s } = semaine(arg);
      return enveloppe(vb, s, classe + " large");
    }
    case "mois": {
      const n = +arg;
      const icon = n <= 2 || n === 12 ? "meteo-neige" : n <= 5 ? "sakura" : n <= 8 ? "sun" : "leaf";
      const chiffre = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"][n];
      const s = `<rect x="6" y="10" width="88" height="86" rx="6" fill="var(--papier)" stroke="var(--encre)" stroke-width="2.4"/>
        <rect x="6" y="10" width="88" height="20" rx="6" fill="var(--accent)"/><circle cx="30" cy="10" r="4" fill="var(--encre)"/><circle cx="70" cy="10" r="4" fill="var(--encre)"/>
        ${texte(36, 62, chiffre, chiffre.length > 1 ? 20 : 28, 'font-weight="700"')}${icon === "meteo-neige" ? icone("water", 58, 42, 34).replace("var(--c-eau)", "var(--c-blanc)") : icone(icon, 56, 42, 36)}`;
      return enveloppe("0 0 100 100", s, classe);
    }
    case "visage":
      return enveloppe("0 0 100 100", visage(arg), classe);
    case "saison":
      return enveloppe("0 0 100 100", saison(arg), classe);
    case "meteo":
      return enveloppe("0 0 100 100", meteo(arg), classe);
    case "haiku": {
      if (arg === "575") {
        let s = "";
        [5, 7, 5].forEach((n, l) => { for (let i = 0; i < n; i++) s += `<rect x="${10 + i * 22 + (7 - n) * 11}" y="${8 + l * 26}" width="18" height="18" rx="3" fill="${l === 1 ? "var(--accent-doux)" : "var(--papier-2)"}" stroke="var(--encre)" stroke-width="1.8"/>`; });
        return enveloppe("0 0 174 86", s, classe);
      }
      if (arg === "grenouille") {
        const s = `<rect x="2" y="2" width="196" height="116" rx="10" fill="var(--ciel-midi)" stroke="var(--ligne)" stroke-width="2"/>
          <ellipse cx="110" cy="92" rx="84" ry="20" fill="var(--c-eau)" ${T}/>
          <ellipse cx="120" cy="92" rx="18" ry="5" fill="none" stroke="var(--c-blanc)" stroke-width="2.5"/><ellipse cx="120" cy="92" rx="32" ry="9" fill="none" stroke="var(--c-blanc)" stroke-width="1.6" opacity=".7"/>
          <path d="M38 66C60 30 90 34 108 74" fill="none" ${Tf} stroke-dasharray="4 5" opacity=".6"/>
          ${icone("frog", 86, 40, 40)}${icone("pond", -8, 30, 70).replace(/<ellipse[^>]*fill="var\(--c-eau\)"[^>]*\/>/, "")}`;
        return enveloppe("0 0 200 120", s, classe + " large");
      }
      if (arg === "nanohana") {
        const s = `<rect x="2" y="2" width="216" height="126" rx="10" fill="var(--ciel-automne)" stroke="var(--ligne)" stroke-width="2"/>
          <circle cx="22" cy="92" r="16" fill="var(--c-soleil)"/><g transform="translate(166 18) scale(.36)">${ICONES.moon()}</g>
          <path d="M2 96C60 88 160 92 218 86L218 118Q218 128 208 128L12 128Q2 128 2 118Z" fill="var(--c-jaune)" opacity=".85"/>
          ${[30, 70, 110, 150, 190].map((x, i) => icone("nanohana", x - 24, 74 + (i % 2) * 6, 44)).join("")}
          ${texte(22, 120, "西", 13)}${texte(196, 62, "東", 13)}`;
        return enveloppe("0 0 220 130", s, classe + " large");
      }
      if (arg === "sumo") return enveloppe("0 0 200 100", grenouille(false, 0, 0, 100) + grenouille(true, 104, 4, 92) + `<path d="M90 50L110 50" ${Tf} stroke-dasharray="3 4"/>`, classe);
      return "";
    }
    case "grenouille":
      return enveloppe("0 0 100 100", grenouille(arg === "maigre"), classe);
    case "mores": {
      const k = [...arg];
      const s = k.map((c, i) => `<rect x="${4 + i * 30}" y="4" width="26" height="26" rx="4" fill="var(--papier-2)" stroke="var(--encre)" stroke-width="1.8"/>${texte(17 + i * 30, 17, c, 15)}<circle cx="${17 + i * 30}" cy="40" r="3" fill="var(--accent)"/>`).join("");
      return enveloppe(`0 0 ${k.length * 30 + 8} 48`, s, classe);
    }
    case "pave": {
      // clavier de nombres 3 × 3 (comme un téléphone) : un instrument, pas une image à deviner
      const surligne = +arg || 0;
      let s = "";
      "一二三四五六七八九".split("").forEach((c, i) => {
        const x = 6 + (i % 3) * 38, y = 6 + Math.floor(i / 3) * 38;
        const actif = surligne === i + 1;
        s += `<rect x="${x}" y="${y}" width="34" height="34" rx="6" fill="${actif ? "var(--accent-doux)" : "var(--papier-2)"}" stroke="${actif ? "var(--accent)" : "var(--encre)"}" stroke-width="${actif ? 2.6 : 1.6}"/>` + texte(x + 17, y + 18, c, 18);
      });
      return enveloppe("0 0 122 122", s, classe + " pave");
    }
    case "balance": {
      // balance à deux plateaux ; « ? » : on ne sait pas encore de quel côté elle penche
      const [g, d, sens = "?"] = arg.split(":");
      const angle = sens === "g" ? -9 : sens === "d" ? 9 : 0;
      const plateau = (x, y, t) => `<path d="M${x - 30} ${y}L${x + 30} ${y}L${x + 22} ${y + 12}L${x - 22} ${y + 12}Z" fill="var(--papier-2)" ${T}/>
        <path d="M${x} ${y - 46}L${x - 26} ${y}M${x} ${y - 46}L${x + 26} ${y}" ${Tf} opacity=".7"/>${texte(x, y - 14, t, 13, 'font-weight="700"')}`;
      const rad = (angle * Math.PI) / 180;
      const yg = 40 - Math.sin(rad) * 70 + 46, yd = 40 + Math.sin(rad) * 70 + 46;
      let s = `<path d="M110 140L110 40M80 140L140 140" stroke="var(--encre)" stroke-width="4" stroke-linecap="round"/>
        <g transform="rotate(${angle} 110 40)"><path d="M40 40L180 40" stroke="var(--encre)" stroke-width="4" stroke-linecap="round"/></g>
        <circle cx="110" cy="40" r="7" fill="var(--accent)"/>`;
      s += plateau(110 - Math.cos(rad) * 70, yg, g) + plateau(110 + Math.cos(rad) * 70, yd, d);
      if (sens === "?") s += texte(110, 20, "？", 18);
      return enveloppe("0 0 220 150", s, classe + " large");
    }
    case "coeur":
      return enveloppe("0 0 100 100", icone("coeur"), classe);
    // ---- instruments de géométrie, d'analyse et de physique (2e partie) : des mesures, jamais des mots à deviner
    case "poly": return polygone(+arg, classe);
    case "tri": return triangleRect(arg.split(":"), classe);
    case "angles": return triangleAngles(arg.split(":"), classe);
    case "cercle": return cercle(arg.split(":"), classe);
    case "rect": return rectangle(arg.split(":"), classe);
    case "graphe": return graphe(arg.split(":"), classe);
    case "vecteurs": return vecteurs(arg, classe);
    case "matrice": return matrice(arg.split(":"), classe);
    case "circuit": return circuit(arg.split(":"), classe);
    case "onde": return onde(arg.split(":"), classe);
    case "complexe": return complexe(arg, classe);
    case "miroir": return miroir(+arg, classe);
    case "fleche": {
      const f = { haut: [50, 84, 50, 16], bas: [50, 16, 50, 84], droite: [16, 50, 84, 50], gauche: [84, 50, 16, 50] }[arg];
      return enveloppe("0 0 100 100", fleche(...f), classe + " petite");
    }
  }
  return enveloppe("0 0 100 100", texte(50, 50, "？", 30), classe);
}

// ------------------------------------------------------------------ géométrie
const lab = (x, y, t, taille = 13) => texte(x, y, t, taille, 'font-weight="700"');
const POINT = (x, y, c = "var(--accent)") => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`;

function polygone(n, classe) {
  let pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push([60 + Math.cos(a) * 44, 58 + Math.sin(a) * 44]);
  }
  let s = n >= 3 ? `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="var(--accent-doux)" ${T}/>` : "";
  if (n === 2) s += `<path d="M${pts[0][0]} ${pts[0][1]}L${pts[1][0]} ${pts[1][1]}" ${T}/>`;
  if (n === 1) pts = [[60, 58]];
  s += pts.map(([x, y]) => POINT(x, y)).join("");
  return enveloppe("0 0 120 116", s, classe);
}

// triangle rectangle : côtés de l'angle droit a (horizontal), b (vertical), hypoténuse c ; « ? » pour l'inconnue
function triangleRect([a, b, c], classe) {
  const s = `<path d="M20 110L150 110L20 30Z" fill="var(--accent-doux)" ${T}/><path d="M20 98L32 98L32 110" fill="none" ${Tf}/>` +
    lab(85, 124, a) + lab(8, 70, b) + lab(96, 62, c);
  return enveloppe("0 0 170 132", s, classe + " large");
}

// triangle quelconque avec ses trois angles (en degrés)
function triangleAngles([a, b, c], classe) {
  const s = `<path d="M18 112L162 112L64 22Z" fill="var(--accent-doux)" ${T}/>` +
    `<path d="M40 112A22 22 0 0 0 31 94" fill="none" ${Tf}/><path d="M140 112A22 22 0 0 1 145 99" fill="none" ${Tf}/><path d="M56 38A18 18 0 0 0 74 40" fill="none" ${Tf}/>` +
    lab(46, 101, a, 11) + lab(128, 103, b, 11) + lab(65, 52, c, 11);
  return enveloppe("0 0 180 124", s, classe + " large");
}

// cercle : r = rayon affiché ; « d » pour montrer le diamètre
function cercle([r, mode = "r"], classe) {
  let s = `<circle cx="70" cy="62" r="48" fill="var(--accent-doux)" ${T}/>` + POINT(70, 62, "var(--encre)");
  s += mode === "d"
    ? `<path d="M22 62L118 62" ${T} stroke-dasharray="5 4"/>` + lab(46, 50, r)
    : `<path d="M70 62L118 62" ${T} stroke-dasharray="5 4"/>` + lab(94, 52, r);
  return enveloppe("0 0 140 124", s, classe);
}

function rectangle([l, h, mode = ""], classe) {
  const k = (t) => "一二三四五六七八九十".indexOf(t) + 1;
  const w = mode === "q" && k(l) && k(h) ? Math.min(160, (90 * k(l)) / k(h)) : l === h ? 90 : 130;
  let s = `<rect x="20" y="20" width="${w}" height="90" fill="var(--accent-doux)" ${T}/>`;
  s += lab(20 + w / 2, 124, l) + lab(8, 65, h);
  if (mode === "diag") s += `<path d="M20 110L${20 + w} 20" ${Tf} stroke-dasharray="4 3"/>`;
  if (mode === "moitie") s += `<path d="M20 110L${20 + w} 110L${20 + w} 20Z" fill="var(--accent)" opacity=".35"/>`;
  if (mode === "q") {
    // quadrillage d'unités : on compte les petits carrés
    const n = (t) => "一二三四五六七八九十".indexOf(t) + 1;
    const nl = n(l), nh = n(h);
    for (let i = 1; i < nl; i++) s += `<path d="M${20 + (i * w) / nl} 20L${20 + (i * w) / nl} 110" ${Tf} opacity=".55"/>`;
    for (let j = 1; j < nh; j++) s += `<path d="M20 ${20 + (j * 90) / nh}L${20 + w} ${20 + (j * 90) / nh}" ${Tf} opacity=".55"/>`;
  }
  return enveloppe(`0 0 ${w + 40} 132`, s, classe + (w > 100 ? " large" : ""));
}

// repère de -1 à 6 (x) et de -1 à 8 (y) : fonction, point, tangente, aire sous la courbe
const FONCTIONS = {
  // (pas de « + » dans les noms : il sépare les images d'une même ligne)
  x: (x) => x, "2x": (x) => 2 * x, "2x1": (x) => 2 * x + 1, xp2: (x) => x + 2, "5mx": (x) => 5 - x, c3: () => 3,
  x2: (x) => x * x, x2s2: (x) => x * x / 2, cloche: (x) => -x * x + 4 * x + 1, inv6: (x) => 6 / x,
};
function graphe([nom, ...options], classe) {
  const X = (x) => 24 + x * 26, Y = (y) => 196 - y * 22;
  let s = "";
  for (let i = 0; i <= 6; i++) s += `<path d="M${X(i)} ${Y(-.6)}L${X(i)} ${Y(8.4)}" stroke="var(--ligne)" stroke-width="1"/>`;
  for (let j = 0; j <= 8; j++) s += `<path d="M${X(-.6)} ${Y(j)}L${X(6.4)} ${Y(j)}" stroke="var(--ligne)" stroke-width="1"/>`;
  s += `<path d="M${X(-.6)} ${Y(0)}L${X(6.5)} ${Y(0)}M${X(0)} ${Y(-.6)}L${X(0)} ${Y(8.5)}" stroke="var(--encre)" stroke-width="1.8"/>`;
  s += texte(X(6.6), Y(0) + 10, "x", 12) + texte(X(0) - 10, Y(8.4), "y", 12) + texte(X(0) - 8, Y(0) + 9, "0", 10);
  for (let i = 1; i <= 6; i++) s += texte(X(i), Y(0) + 10, i, 9);
  for (let j = 1; j <= 8; j++) s += texte(X(0) - 8, Y(j), j, 9);
  const f = FONCTIONS[nom];
  for (const o of options) {
    const [cle, v] = o.split("=");
    if (cle === "aire" && f) {
      const [a, b] = v.split(",").map(Number);
      let d = `M${X(a)} ${Y(0)}`;
      for (let x = a; x <= b + 1e-9; x += .05) d += `L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`;
      s += `<path d="${d}L${X(b)} ${Y(0)}Z" fill="var(--accent)" opacity=".3"/>`;
    }
  }
  if (f) {
    let d = "";
    for (let x = -.5; x <= 6.4; x += .05) {
      const y = f(x);
      if (!isFinite(y) || y > 8.6 || y < -.6) { d += " "; continue; }
      d += `${d.endsWith(" ") || !d ? "M" : "L"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
    }
    s += `<path d="${d.trim()}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>`;
  }
  for (const o of options) {
    const [cle, v] = o.split("=");
    if (cle === "pt") { const [a, b] = v.split(",").map(Number); s += POINT(X(a), Y(b), "var(--encre)"); }
    if (cle === "tan" && f) {
      const a = +v, h = 1e-4, p = (f(a + h) - f(a - h)) / (2 * h);
      s += `<clipPath id="cadre-graphe"><rect x="${X(-.6)}" y="${Y(8.4)}" width="${X(6.4) - X(-.6)}" height="${Y(-.6) - Y(8.4)}"/></clipPath>` +
        `<path clip-path="url(#cadre-graphe)" d="M${X(a - 1.6)} ${Y(f(a) - 1.6 * p)}L${X(a + 1.6)} ${Y(f(a) + 1.6 * p)}" stroke="var(--encre)" stroke-width="2" stroke-dasharray="5 3"/>` + POINT(X(a), Y(f(a)), "var(--encre)");
    }
  }
  return enveloppe("0 0 220 214", s, classe + " large graphe");
}

// vecteurs depuis l'origine sur un quadrillage : « 3,4;1,2 »
function vecteurs(arg, classe) {
  const X = (x) => 20 + x * 24, Y = (y) => 150 - y * 24;
  let s = "";
  for (let i = 0; i <= 6; i++) s += `<path d="M${X(i)} ${Y(0)}L${X(i)} ${Y(5.5)}M${X(0)} ${Y(i)}L${X(6.3)} ${Y(i)}" stroke="var(--ligne)" stroke-width="1"/>`;
  s += `<path d="M${X(0)} ${Y(0)}L${X(6.4)} ${Y(0)}M${X(0)} ${Y(0)}L${X(0)} ${Y(5.6)}" stroke="var(--encre)" stroke-width="1.8"/>`;
  const teintes = ["var(--accent)", "var(--c-bleu)", "var(--c-vert)"];
  arg.split(";").forEach((v, k) => {
    const [a, b, a0 = 0, b0 = 0] = v.split(",").map(Number);
    s += `<g style="color:${teintes[k % 3]}">${fleche(X(a0), Y(b0), X(a0 + a), Y(b0 + b)).replaceAll("var(--encre)", "currentColor")}</g>`;
  });
  return enveloppe("0 0 180 166", s, classe);
}

// matrice 2 × 2, suivie d'un vecteur colonne si donné : « 2,1,0,3:1,2 »
function matrice([m, v], classe) {
  const [a, b, c, d] = m.split(",");
  const crochets = (x, w) => `<path d="M${x + 6} 14L${x} 14L${x} 86L${x + 6} 86M${x + w - 6} 14L${x + w} 14L${x + w} 86L${x + w - 6} 86" fill="none" ${T}/>`;
  let s = crochets(8, 92) + lab(34, 34, a, 18) + lab(74, 34, b, 18) + lab(34, 66, c, 18) + lab(74, 66, d, 18);
  let w = 110;
  if (v) {
    const [x, y] = v.split(",");
    s += crochets(112, 46) + lab(135, 34, x, 18) + lab(135, 66, y, 18);
    w = 166;
  }
  return enveloppe(`0 0 ${w} 100`, s, classe + (v ? " large" : ""));
}

// circuit : pile (U) et résistances en série ou en parallèle : « serie:6:2,4 »
function circuit([mode, u, rs], classe) {
  const R = rs.split(",");
  const res = (x, y, t, vertical = false) => vertical
    ? `<rect x="${x - 8}" y="${y - 20}" width="16" height="40" fill="var(--papier)" ${T}/>` + lab(x + 22, y, t, 12)
    : `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" fill="var(--papier)" ${T}/>` + lab(x, y - 18, t, 12);
  let s = `<path d="M30 40L30 66M30 84L30 110L210 110L210 40L30 40" fill="none" ${T}/>` +
    `<path d="M18 66L42 66M24 84L36 84" ${T} stroke-width="3.4"/>` + lab(56, 75, u, 12);
  if (mode === "serie") s += res(100, 40, R[0]) + res(160, 40, R[1]);
  else s += `<path d="M90 40L90 20L170 20L170 40M90 40L90 60L170 60L170 40" fill="none" ${T}/>` + res(130, 20, R[0]) + res(130, 60, R[1]);
  return enveloppe("0 0 240 124", s, classe + " large");
}

// onde : « 4 » = longueur d'onde marquée ; « 2:1 » = deux ondes (la seconde de fréquence double)
function onde([l, double], classe) {
  const trace = (k, dy, c) => {
    let d = "";
    for (let x = 0; x <= 200; x += 2) d += `${x ? "L" : "M"}${10 + x} ${(50 + dy - 26 * Math.sin((x / 100) * Math.PI * 2 * k)).toFixed(1)}`;
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
  };
  let s = `<path d="M10 50L212 50" stroke="var(--ligne)" stroke-width="1.4"/>` + trace(1, 0, "var(--accent)");
  if (double) s += trace(2, 0, "var(--c-bleu)");
  else s += `<path d="M35 92L135 92" ${Tf}/><path d="M35 86L35 98M135 86L135 98" ${Tf}/>` + lab(85, 106, l, 12);
  return enveloppe("0 0 222 116", s, classe + " large");
}

// plan complexe : point a + bi, axes 実 (réel) et 虚 (imaginaire)
function complexe(arg, classe) {
  const [a, b] = arg.split(",").map(Number);
  const X = (x) => 90 + x * 18, Y = (y) => 90 - y * 18;
  let s = "";
  for (let i = -4; i <= 4; i++) s += `<path d="M${X(i)} ${Y(-4.4)}L${X(i)} ${Y(4.4)}M${X(-4.4)} ${Y(i)}L${X(4.4)} ${Y(i)}" stroke="var(--ligne)" stroke-width="1"/>`;
  s += `<path d="M${X(-4.6)} ${Y(0)}L${X(4.6)} ${Y(0)}M${X(0)} ${Y(-4.6)}L${X(0)} ${Y(4.6)}" stroke="var(--encre)" stroke-width="1.8"/>`;
  s += texte(X(4.7), Y(0) - 9, "実", 11) + texte(X(0) + 11, Y(4.6), "虚", 11);
  if (!isNaN(a)) s += `<path d="M${X(0)} ${Y(0)}L${X(a)} ${Y(b)}" ${Tf} stroke-dasharray="4 3"/>` + POINT(X(a), Y(b));
  return enveloppe("0 0 180 180", s, classe);
}

// miroir : rayon de lumière et angle d'incidence
function miroir(angle, classe) {
  const r = (angle * Math.PI) / 180, L = 70;
  const xi = 110 - Math.sin(r) * L, yi = 100 - Math.cos(r) * L, xr = 110 + Math.sin(r) * L;
  const s = `<path d="M20 100L200 100" stroke="var(--encre)" stroke-width="4"/><path d="M20 104L200 104" stroke="var(--ligne)" stroke-width="6"/>` +
    `<path d="M110 100L110 24" ${Tf} stroke-dasharray="4 3"/>` +
    `<path d="M${xi.toFixed(1)} ${yi.toFixed(1)}L110 100L${xr.toFixed(1)} ${yi.toFixed(1)}" fill="none" stroke="var(--c-jaune, #d6a33c)" stroke-width="3.5" stroke-linecap="round"/>` +
    lab(96, 50, `${angle}°`, 11) + lab(124, 50, "？", 11);
  return enveloppe("0 0 220 116", s, classe + " large");
}

export { forme, horlogeSVG, icone, ICONES };
