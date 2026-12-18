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

// derrière le titre : le Fuji rouge (style ancien) ou les cerisiers de Yoshino (style sakura)
export function paysageTitre(style) {
  return vignette(style === "sakura" ? "sakura" : "titre");
}
