// Vignettes de chapitre, dessinées comme des estampes : un trait d'encre (le « bloc de contour » des ukiyo-e),
// des aplats de couleur, et un ciel en ichimonji bokashi (dégradé horizontal qui s'efface vers le bas).
// Toutes les couleurs sont des variables CSS (--ill-*) : chaque style et chaque palette repeint les mêmes dessins.
const L = 320, H = 140;
const T = 'stroke="var(--ill-trait)" stroke-width="var(--ill-ep)" stroke-linejoin="round" stroke-linecap="round"';

const fond = (nuit = false, hauteurCiel = 92) =>
  `<rect width="${L}" height="${H}" fill="var(--ill-fond)"/>` +
  `<rect width="${L}" height="${hauteurCiel}" fill="url(#${nuit ? "ill-bokashi-nuit" : "ill-bokashi"})"/>`;
const grain = `<rect width="${L}" height="${H}" filter="url(#grain)" opacity=".7"/>`;
const sol = (y, couleur = "var(--ill-vert-clair)") => `<path d="M0 ${y} Q80 ${y - 6} 160 ${y} T320 ${y} V${H} H0Z" fill="${couleur}"/>`;

// fleur de prunier ou de cerisier : cinq pétales ronds
function fleur(x, y, r, couleur = "var(--ill-blanc)", coeur = "var(--ill-rouge)") {
  let s = "";
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180;
    s += `<circle cx="${(x + Math.cos(a) * r * .62).toFixed(1)}" cy="${(y + Math.sin(a) * r * .62).toFixed(1)}" r="${(r * .5).toFixed(1)}" fill="${couleur}" ${T} stroke-width="1"/>`;
  }
  return s + `<circle cx="${x}" cy="${y}" r="${(r * .22).toFixed(1)}" fill="${coeur}"/>`;
}

// ---- 一 かず : un soroban qui montre 1 2 3 … 9
function soroban() {
  let s = fond(false, 70);
  s += `<rect x="36" y="30" width="248" height="88" rx="4" fill="var(--ill-bois)" ${T}/>`;
  s += `<rect x="46" y="38" width="228" height="72" fill="var(--ill-fond)" ${T} stroke-width="1"/>`;
  s += `<rect x="46" y="56" width="228" height="5" fill="var(--ill-brun)"/>`;
  for (let i = 0; i < 9; i++) {
    const x = 61 + i * 25, n = i + 1, ciel = n >= 5, terre = n % 5;
    s += `<line x1="${x}" y1="38" x2="${x}" y2="110" stroke="var(--ill-brun)" stroke-width="1.6"/>`;
    const losange = (y, actif) => `<path d="M${x - 10} ${y} L${x} ${y - 5} L${x + 10} ${y} L${x} ${y + 5}Z" fill="${actif ? "var(--ill-rouge)" : "var(--ill-sombre)"}" ${T} stroke-width="1"/>`;
    s += losange(ciel ? 50 : 44, ciel);
    for (let j = 0; j < 4; j++) {
      const haut = j < terre;
      s += losange(haut ? 67 + j * 10.5 : 104 - (3 - j) * 10.5, haut);
    }
  }
  return s + grain;
}

// ---- 二 じかん : la course du soleil au-dessus d'un cadran solaire
function cadran() {
  let s = fond(false, 100) + sol(112);
  s += `<path d="M40 112 A120 90 0 0 1 280 112" fill="none" stroke="var(--ill-trait)" stroke-width="1.2" stroke-dasharray="3 5" opacity=".6"/>`;
  [[62, 66, .35], [160, 24, 1], [258, 66, .35]].forEach(([x, y, o]) => {
    s += `<circle cx="${x}" cy="${y}" r="${o === 1 ? 15 : 11}" fill="var(--ill-rouge)" opacity="${o === 1 ? 1 : .55}" ${T}/>`;
  });
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1 - i / 12);
    const x1 = 160 + Math.cos(a) * 46, y1 = 118 - Math.sin(a) * 16, x2 = 160 + Math.cos(a) * 54, y2 = 118 - Math.sin(a) * 19;
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${T} stroke-width="1.4"/>`;
  }
  s += `<ellipse cx="160" cy="118" rx="58" ry="21" fill="none" ${T}/>`;
  s += `<path d="M160 118 L196 126" stroke="var(--ill-trait)" stroke-width="4" opacity=".35" stroke-linecap="round"/>`;
  s += `<path d="M160 118 L160 86" stroke="var(--ill-brun)" stroke-width="4" stroke-linecap="round"/>`;
  return s + grain;
}

// ---- 三 しぜん : le Fuji enneigé, la mer, le soleil levant
function fuji() {
  let s = fond(false, 104);
  s += `<circle cx="252" cy="38" r="15" fill="var(--ill-rouge)"/>`;
  s += `<path d="M58 116 L146 36 Q160 28 174 36 L262 116Z" fill="var(--ill-montagne)" ${T}/>`;
  s += `<path d="M146 36 Q160 28 174 36 L195 55 L185 51 L177 60 L168 50 L160 58 L151 49 L142 57 L134 52 L125 55Z" fill="var(--ill-blanc)" ${T} stroke-width="1.2"/>`;
  s += `<path d="M0 108 Q40 100 80 108 T160 108 T240 108 T320 108 V${H} H0Z" fill="url(#ill-mer)"/>`;
  for (let r = 0; r < 3; r++) {
    for (let i = -1; i < 9; i++) {
      const x = i * 40 + (r % 2) * 20, y = 120 + r * 10;
      s += `<path d="M${x - 14} ${y} A14 9 0 0 1 ${x + 14} ${y}" fill="none" stroke="var(--ill-blanc)" stroke-width="1.6" opacity=".8"/>`;
    }
  }
  return s + grain;
}

// ---- 四 いきもの : une grue qui vole au-dessus d'une tortue (つる と かめ)
function tsurukame() {
  let s = fond(false, 96);
  s += `<path d="M0 116 Q60 110 120 118 T240 114 T320 118 V${H} H0Z" fill="url(#ill-mer)"/>`;
  s += `<ellipse cx="236" cy="117" rx="52" ry="14" fill="var(--ill-gris)" ${T}/>`;
  // tortue
  s += `<ellipse cx="226" cy="105" rx="7" ry="3.5" fill="var(--ill-vert)" ${T} stroke-width="1"/><ellipse cx="248" cy="106" rx="7" ry="3.5" fill="var(--ill-vert)" ${T} stroke-width="1"/>`;
  s += `<circle cx="261" cy="97" r="6" fill="var(--ill-vert)" ${T}/><circle cx="263" cy="95.5" r="1" fill="var(--ill-trait)"/>`;
  s += `<path d="M212 104 C212 88 224 81 236 81 C248 81 260 88 260 104Z" fill="var(--ill-vert-clair)" ${T}/>`;
  s += `<path d="M230 88 L242 88 L246 96 L242 103 L230 103 L226 96Z M230 88 L224 83 M242 88 L248 83 M226 96 L213 96 M246 96 L259 96" fill="none" ${T} stroke-width="1.1"/>`;
  // grue
  s += `<path d="M100 50 C88 18 62 12 44 20 C66 26 82 38 94 54Z" fill="var(--ill-blanc)" ${T}/>`;
  s += `<path d="M48 22 C56 21 66 24 74 30 C64 28 56 27 50 27Z" fill="var(--ill-trait)"/>`;
  s += `<ellipse cx="110" cy="58" rx="24" ry="9" transform="rotate(-12 110 58)" fill="var(--ill-blanc)" ${T}/>`;
  s += `<path d="M106 62 C114 84 102 98 84 104 C92 88 96 74 98 62Z" fill="var(--ill-blanc)" ${T}/>`;
  s += `<path d="M84 104 C88 98 92 94 94 88 L97 92 C94 98 90 102 84 104Z" fill="var(--ill-trait)"/>`;
  s += `<path d="M130 52 C142 46 150 40 160 36" fill="none" stroke="var(--ill-trait)" stroke-width="6" stroke-linecap="round"/>`;
  s += `<path d="M130 52 C142 46 150 40 160 36" fill="none" stroke="var(--ill-blanc)" stroke-width="3.5" stroke-linecap="round"/>`;
  s += `<circle cx="162" cy="35" r="4.5" fill="var(--ill-blanc)" ${T} stroke-width="1"/><circle cx="162" cy="32.5" r="2.4" fill="var(--ill-rouge)"/>`;
  s += `<path d="M166 35 L178 38" ${T} stroke-width="1.6"/>`;
  s += `<path d="M88 64 L58 74 M88 66 L60 78" ${T} stroke-width="1.4"/>`;
  return s + grain;
}

// ---- 五 かいもの : une boutique et son rideau noren, des pièces percées
function boutique() {
  let s = fond(false, 60) + sol(122, "var(--ill-sable)");
  s += `<rect x="62" y="42" width="196" height="82" fill="var(--ill-bois)" ${T}/>`;
  s += `<path d="M40 46 L80 22 H240 L280 46Z" fill="var(--ill-sombre)" ${T}/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="${86 + i * 19}" y1="24" x2="${70 + i * 22}" y2="44" stroke="var(--ill-fond)" stroke-width="1" opacity=".35"/>`;
  [0, 1, 2].forEach((k) => {
    s += `<path d="M${76 + k * 57} 48 h54 v44 q-27 4 -54 0z" fill="var(--ill-bleu)" ${T}/>`;
  });
  s += `<circle cx="160" cy="68" r="14" fill="var(--ill-blanc)"/>`;
  s += `<text x="160" y="75" text-anchor="middle" font-size="19" fill="var(--ill-bleu)" style="font-family:'K Pinceau','K Mincho',serif">円</text>`;
  [[118, 128], [140, 131], [190, 127], [208, 132]].forEach(([x, y]) => {
    s += `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="var(--ill-or)" ${T} stroke-width="1"/><rect x="${x - 2}" y="${y - 1.5}" width="4" height="3" fill="var(--ill-trait)"/>`;
  });
  return s + grain;
}

// ---- 六 ばしょ : un torii au bout du chemin, la rose des vents
function torii() {
  let s = fond(false, 100) + sol(116);
  s += `<path d="M112 ${H} L208 ${H} L170 116 L150 116Z" fill="var(--ill-sable)" ${T} stroke-width="1"/>`;
  s += `<rect x="124" y="48" width="9" height="70" fill="var(--ill-rouge)" ${T}/><rect x="187" y="48" width="9" height="70" fill="var(--ill-rouge)" ${T}/>`;
  s += `<rect x="112" y="60" width="96" height="6" fill="var(--ill-rouge)" ${T}/>`;
  s += `<rect x="156" y="45" width="8" height="15" fill="var(--ill-rouge)" ${T} stroke-width="1"/>`;
  s += `<path d="M98 40 Q160 32 222 40 L224 48 Q160 41 96 48Z" fill="var(--ill-sombre)" ${T}/>`;
  s += `<g transform="translate(272 40)"><circle r="19" fill="var(--ill-fond)" ${T}/>`;
  s += `<path d="M0 -15 L4 0 L0 15 L-4 0Z" fill="var(--ill-gris)"/><path d="M0 -15 L4 0 L-4 0Z" fill="var(--ill-rouge)"/>`;
  s += `<path d="M-15 0 L0 4 L15 0 L0 -4Z" fill="var(--ill-gris)" opacity=".6"/></g>`;
  s += `<text x="272" y="16" text-anchor="middle" font-size="12" fill="var(--ill-trait)" style="font-family:'K Mincho',serif">北</text>`;
  return s + grain;
}

// ---- 七 漢字 : la pierre à encre, le pinceau, et 木 林 森
function pinceau() {
  let s = fond(false, 50);
  s += `<rect x="30" y="78" width="70" height="44" rx="8" fill="var(--ill-sombre)" ${T}/><ellipse cx="65" cy="88" rx="24" ry="5" fill="var(--ill-trait)"/>`;
  s += `<path d="M118 120 L176 46" stroke="var(--ill-bois)" stroke-width="7" stroke-linecap="round"/><path d="M118 120 L176 46" fill="none" ${T} stroke-width=".8"/>`;
  s += `<path d="M118 120 Q108 132 102 136 Q112 132 122 124Z" fill="var(--ill-trait)"/>`;
  const k = (x, y, t, taille) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${taille}" fill="var(--ill-trait)" style="font-family:'K Pinceau','K Mincho',serif">${t}</text>`;
  s += k(212, 70, "木", 26) + k(250, 84, "林", 32) + k(292, 102, "森", 40);
  s += `<rect x="268" y="112" width="16" height="16" rx="2" fill="var(--ill-rouge)" transform="rotate(6 276 120)"/>`;
  return s + grain;
}

// ---- 八 てがみ : une lettre nouée (musubi-bumi) et une branche de prunier
function lettre() {
  let s = fond(false, 80);
  s += `<path d="M10 30 C70 40 120 70 170 64 C210 60 240 30 300 22" fill="none" stroke="var(--ill-brun)" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M120 66 C130 50 140 44 152 40" fill="none" stroke="var(--ill-brun)" stroke-width="2.5" stroke-linecap="round"/>`;
  [[40, 36, 9], [92, 54, 8], [152, 40, 9], [200, 58, 7], [262, 30, 9], [128, 66, 6]].forEach(([x, y, r]) => { s += fleur(x, y, r, "var(--ill-rose)"); });
  s += `<g transform="rotate(-8 160 104)"><rect x="96" y="86" width="128" height="36" rx="2" fill="var(--ill-blanc)" ${T}/>`;
  s += `<path d="M96 86 L160 108 L224 86" fill="none" ${T} stroke-width="1"/>`;
  s += `<rect x="154" y="84" width="12" height="40" fill="var(--ill-rouge)" ${T} stroke-width="1"/>`;
  s += `<path d="M160 96 C148 84 142 96 156 100 M160 96 C172 84 178 96 164 100" fill="none" stroke="var(--ill-rouge)" stroke-width="3" stroke-linecap="round"/></g>`;
  return s + grain;
}

// ---- 九 うた : le vieil étang, la grenouille, la lune (芭蕉)
function etang() {
  let s = fond(true, 120);
  s += `<circle cx="232" cy="34" r="17" fill="var(--ill-blanc)"/>`;
  s += `<ellipse cx="160" cy="114" rx="150" ry="22" fill="url(#ill-mer)" ${T}/>`;
  [[150, 114, 14], [150, 114, 26], [150, 114, 40]].forEach(([x, y, r], i) => {
    s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .28}" fill="none" stroke="var(--ill-blanc)" stroke-width="1.2" opacity="${.8 - i * .22}"/>`;
  });
  s += `<ellipse cx="232" cy="118" rx="10" ry="2.5" fill="var(--ill-blanc)" opacity=".5"/>`;
  s += `<ellipse cx="92" cy="108" rx="17" ry="5" fill="var(--ill-vert)" ${T} stroke-width="1"/>`;
  s += `<path d="M84 104 Q86 94 94 95 Q102 94 102 104Z" fill="var(--ill-vert-clair)" ${T} stroke-width="1.2"/><circle cx="90" cy="96" r="1.4" fill="var(--ill-trait)"/>`;
  [[20, 116], [28, 118], [292, 116], [300, 119]].forEach(([x, y], i) => {
    s += `<path d="M${x} ${y} Q${x + (i % 2 ? 6 : -4)} ${y - 30} ${x + (i % 2 ? 2 : -8)} ${y - 54}" fill="none" stroke="var(--ill-vert)" stroke-width="2.4" stroke-linecap="round"/>`;
  });
  return s + grain;
}

// ---- 秘 いろは : la nuit, la lune dans l'eau, des pétales qui dérivent
function iroha() {
  let s = fond(true, 140);
  s += `<path d="M236 24 A18 18 0 1 0 254 50 A14 14 0 1 1 236 24Z" fill="var(--ill-blanc)"/>`;
  s += `<rect y="98" width="${L}" height="42" fill="var(--ill-nuit)" opacity=".55"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${222 + (i % 2) * 6}" y="${104 + i * 6}" width="${22 - i * 3}" height="2" fill="var(--ill-blanc)" opacity="${.7 - i * .1}"/>`;
  [[40, 30], [70, 62], [110, 22], [150, 52], [180, 84], [60, 110], [120, 118], [176, 112], [290, 92], [20, 80]].forEach(([x, y], i) => {
    s += `<path d="M${x} ${y} q5 -6 10 0 q-5 6 -10 0z" fill="var(--ill-rose)" transform="rotate(${i * 37} ${x + 5} ${y})"/>`;
  });
  return s + grain;
}

const DESSINS = { c1: soroban, c2: cadran, c3: fuji, c4: tsurukame, c5: boutique, c6: torii, c7: pinceau, c8: lettre, c9: etang, c10: iroha };

export function vignette(idChapitre) {
  const d = DESSINS[idChapitre];
  return d ? `<svg class="vignette" viewBox="0 0 ${L} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d()}</svg>` : "";
}

// paysage de l'écran titre (style ancien) : le Fuji au loin, la mer, le soleil
export function paysageTitre() {
  return `<svg class="paysage-titre" viewBox="0 0 ${L} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${fuji()}</svg>`;
}
