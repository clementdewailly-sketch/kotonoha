// Estampes de chapitre : gravures sur bois de l'époque d'Edo, dans le domaine public
// (The Metropolitan Museum of Art, Open Access, CC0). Recadrées et compressées par outils, dans web/img/estampes.
export const ESTAMPES = {
  c1: { artiste: "歌川広重", titre: "東海道五十三次之内　日本橋　朝之景", fr: "Hiroshige, Nihonbashi, vue du matin (Les 53 stations du Tōkaidō, ca. 1833–34)", met: 36922 },
  c2: { artiste: "歌川広重", titre: "東都名所　洲崎雪之初日", fr: "Hiroshige, Premier lever de soleil de l'année sur la neige à Susaki (ca. 1831)", met: 45295 },
  c3: { artiste: "葛飾北斎", titre: "冨嶽三十六景　神奈川沖浪裏", fr: "Hokusai, Sous la vague au large de Kanagawa (Trente-six vues du mont Fuji, ca. 1830–32)", met: 39799 },
  c4: { artiste: "歌川広重", titre: "波に丹頂鶴", fr: "Hiroshige, Grue et vagues (ca. 1833)", met: 36740 },
  c5: { artiste: "葛飾北斎", titre: "冨嶽三十六景　江都駿河町三井見世略図", fr: "Hokusai, La boutique Mitsui à Surugachō (Trente-six vues du mont Fuji, ca. 1830–32)", met: 53692 },
  c6: { artiste: "葛飾北斎", titre: "冨嶽三十六景　駿州江尻", fr: "Hokusai, Ejiri dans la province de Suruga (Trente-six vues du mont Fuji, ca. 1830–32)", met: 36493 },
  c7: { artiste: "窪俊満", titre: "書初め図", fr: "Kubo Shunman, Jeune femme écrivant sa première calligraphie de l'année (1793)", met: 77874 },
  c8: { artiste: "喜多川歌麿", titre: "歌撰恋之部", fr: "Utamaro, Jeune femme lisant une lettre (années 1790)", met: 36626 },
  c9: { artiste: "葛飾北斎", titre: "百人一首　乳母かゑとき　柿本人麿", fr: "Hokusai, Poème de Kakinomoto no Hitomaro (Cent poèmes expliqués par la nourrice, 1839)", met: 36486 },
  c10: { artiste: "歌川広重", titre: "東都名所　御殿山之夕桜", fr: "Hiroshige, Cerisiers du soir à Gotenyama (1831)", met: 45298 },
  c11: { artiste: "葛飾北斎", titre: "冨嶽三十六景　尾州不二見原", fr: "Hokusai, Fujimigahara dans la province d'Owari — le Fuji dans un tonneau (Trente-six vues du mont Fuji, ca. 1830–32)", met: 36500 },
  c12: { artiste: "葛飾北斎", titre: "諸國名橋奇覧　三河の八ツ橋の古図", fr: "Hokusai, Les huit ponts de Mikawa (Vues remarquables des ponts, ca. 1834)", met: 45026 },
  c13: { artiste: "葛飾北斎", titre: "諸國名橋奇覧　すほうの国きんたいはし", fr: "Hokusai, Le pont Kintai (Vues remarquables des ponts, ca. 1834)", met: 36489 },
  c14: { artiste: "葛飾北斎", titre: "諸國瀧廻リ　下野黒髪山きりふりの滝", fr: "Hokusai, La cascade de Kirifuri (Tour des cascades des provinces, ca. 1832)", met: 55019 },
  c15: { artiste: "歌川広重", titre: "雪月花　阿波鳴門之風景", fr: "Hiroshige, Les tourbillons d'Awa (Naruto)", met: 45025 },
  c16: { artiste: "葛飾北斎", titre: "冨嶽三十六景　甲州石班沢", fr: "Hokusai, Kajikazawa dans la province de Kai (Trente-six vues du mont Fuji, ca. 1830–32)", met: 39800 },
  c17: { artiste: "歌川広重", titre: "近江八景之内　堅田落雁", fr: "Hiroshige, Oies sauvages se posant à Katada (Huit vues d'Ōmi)", met: 36530 },
  c18: { artiste: "喜多川歌麿", titre: "四季の花", fr: "Utamaro, L'orage qui arrive (Fleurs des quatre saisons, 1801)", met: 37306 },
  c19: { artiste: "葛飾北斎", titre: "冨嶽三十六景　甲州三坂水面", fr: "Hokusai, Le reflet dans le lac à Misaka (Trente-six vues du mont Fuji, ca. 1830–32)", met: 36495 },
  sakura: { artiste: "葛飾北斎", titre: "雪月花　吉野", fr: "Hokusai, Cerisiers en fleurs à Yoshino (Neige, lune et fleurs, ca. 1833)", met: 55402 },
  titre: { artiste: "葛飾北斎", titre: "冨嶽三十六景　凱風快晴", fr: "Hokusai, Vent du sud, ciel clair — le Fuji rouge (Trente-six vues du mont Fuji, ca. 1830–32)", met: 36490 },
};

export function vignette(id) {
  return ESTAMPES[id] ? `<img class="vignette" src="img/estampes/${id}.webp" alt="" loading="lazy" decoding="async">` : "";
}

export function legende(id) {
  const e = ESTAMPES[id];
  return e ? `${e.artiste}「${e.titre.replace(/\u3000/g, " ")}」` : "";
}

// derrière le titre : le Fuji rouge (古), les cerisiers de Yoshino (桜), un cercle zen à l'encre (書),
// des feux d'artifice (祭), l'enseigne au néon et le tourne-disque d'un café (喫)
export function paysageTitre(style) {
  if (style === "shodo") return ENSO;
  if (style === "matsuri") return FEUX;
  if (style === "kissa") return ENSEIGNE;
  return vignette(style === "sakura" ? "sakura" : "titre");
}

const ENSO = `<svg class="enso" viewBox="0 0 200 200" aria-hidden="true">
  <path pathLength="100" d="M104 22 C152 22 182 60 178 104 C174 150 134 180 94 178 C48 176 18 138 22 94 C26 58 52 30 84 24"
    fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/>
  <path pathLength="100" d="M102 30 C146 32 172 64 170 102" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/></svg>`;

const gerbe = (x, y, r, coul, retard) => `<g transform="translate(${x} ${y})" style="--retard:${retard}s">${Array.from({ length: 14 }, (_, i) =>
  `<line class="rayon" x1="0" y1="${-r * 0.35}" x2="0" y2="${-r}" stroke="${coul}" transform="rotate(${i * (360 / 14)})"/>`).join("")}</g>`;
// les gerbes éclatent sur les côtés : le titre reste lisible au milieu
const FEUX = `<svg class="feux" viewBox="0 0 400 220" aria-hidden="true">${gerbe(52, 70, 42, "#ffd36e", 0)}${gerbe(348, 96, 48, "#ff7a90", 1.3)}${gerbe(330, 30, 24, "#8fe3ff", 2.4)}${gerbe(70, 170, 22, "#c6f28a", 3.1)}</svg>`;

const ENSEIGNE = `<div class="enseigne" aria-hidden="true"><span class="neon" lang="ja">喫茶 言の葉</span></div>
  <svg class="disque" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#141010"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="#2a2422"/><circle cx="50" cy="50" r="32" fill="none" stroke="#2a2422"/>
  <path d="M20 30 A36 36 0 0 1 44 15" fill="none" stroke="#5a5250" stroke-width="2" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="16" fill="#e8a93a"/><text x="50" y="56" text-anchor="middle" font-size="15" fill="#5a3220">言</text><circle cx="50" cy="50" r="1.8" fill="#141010"/></svg>`;
