// Centrage des signes dans les sceaux, tampons et pastilles.
// Une boîte centre la « boîte de ligne » de la police, pas l'encre du signe : selon la police (et le kanji),
// 正 ou 言 tombent un peu bas ou de côté. On mesure l'encre réelle (canvas) et on décale le signe d'autant.

const CIBLES = [
  ".sceau", ".mini-sceau", ".sceau-mini", ".sceau-titre", ".sceau-hana", ".nav-maison", ".nav-icone",
  ".chapitre-code", ".pastille", ".succes-sceau", ".tampon-reussite > span", ".emplacement-numero",
  ".r-petit .r-k", ".r-sceau-jp",
].join(",");

const ctx = document.createElement("canvas").getContext("2d");
const cache = new Map();

// Encre du texte, en em, par rapport à son point de départ sur la ligne de base (mesurée une fois par police et texte)
function encre(g, cs, texte) {
  const fs = parseFloat(cs.fontSize) || 16, T = 200; // grande taille : les boîtes du canvas sont arrondies au pixel
  const ls = cs.letterSpacing === "normal" ? 0 : (parseFloat(cs.letterSpacing) || 0) / fs * T;
  const police = `${cs.fontStyle} ${cs.fontWeight} ${T}px ${cs.fontFamily}`;
  const cle = police + "|" + ls + "|" + texte;
  if (!cache.has(cle)) {
    ctx.font = police;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${ls}px`;
    const m = ctx.measureText(texte);
    const ok = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0;
    cache.set(cle, ok ? { g: -m.actualBoundingBoxLeft / T, d: m.actualBoundingBoxRight / T,
      h: -m.actualBoundingBoxAscent / T, b: m.actualBoundingBoxDescent / T } : null);
  }
  return cache.get(cle);
}

// Décalage (em) qui met le centre de l'encre au centre de la boîte. Tout se mesure dans la mise en page,
// sans les rotations des sceaux : offsetLeft/offsetTop, relatifs à la boîte quand elle est positionnée.
function decalage(e, g) {
  const cs = getComputedStyle(g);
  if (cs.writingMode.startsWith("vertical")) return null; // colonnes : chaque signe est déjà centré sur sa ligne
  const texte = g.textContent.trim();
  if (!texte || texte.length > 4 || !e.offsetWidth) return null;
  const ink = encre(g, cs, texte);
  if (!ink) return null;
  const statique = getComputedStyle(e).position === "static";
  if (statique) e.style.position = "relative";
  const repere = document.createElement("span");
  repere.style.cssText = "display:inline-block;width:0;height:0;";
  g.append(repere);
  const res = g.offsetParent === e ? (() => {
    const fs = parseFloat(cs.fontSize) || 16;
    const ligneDeBase = g.offsetTop + repere.offsetTop; // le bas du repère vide est sur la ligne de base
    const cx = g.offsetLeft + (ink.g + ink.d) / 2 * fs, cy = ligneDeBase + (ink.h + ink.b) / 2 * fs;
    return [(e.clientWidth / 2 - cx) / fs, (e.clientHeight / 2 - cy) / fs];
  })() : null;
  repere.remove();
  if (statique) e.style.position = "";
  if (!res || !res.every(Number.isFinite)) return null;
  // de petits écarts seulement : au-delà, la mesure s'est trompée (police pas encore chargée…)
  return res.map((v) => Math.max(-.25, Math.min(.25, v)));
}

function centrer(e) {
  if (e.childElementCount > (e._glyphe ? 1 : 0)) return; // seulement les boîtes qui ne contiennent que du texte
  let g = e._glyphe;
  if (!g || g.parentNode !== e) {
    const t = e.textContent;
    if (!t.trim()) return;
    g = document.createElement("span");
    g.className = "glyphe";
    g.textContent = t;
    e.textContent = "";
    e.append(g);
    e._glyphe = g;
  }
  const d = decalage(e, g);
  g.style.translate = d ? `${d[0].toFixed(3)}em ${d[1].toFixed(3)}em` : "";
}

export function centrerTout(racine = document) {
  if (racine.matches?.(CIBLES)) centrer(racine);
  racine.querySelectorAll?.(CIBLES).forEach(centrer);
}

export function brancherCentrage() {
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") {
        const e = m.target.parentElement;
        const boite = e?.classList.contains("glyphe") ? e.parentElement : e;
        if (boite?.matches(CIBLES)) centrer(boite);
        continue;
      }
      if (m.target.matches?.(CIBLES) && !m.target.querySelector(":scope > .glyphe")) centrer(m.target);
      for (const n of m.addedNodes) if (n.nodeType === 1 && !n.classList.contains("glyphe")) centrerTout(n);
    }
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  const tout = () => { cache.clear(); centrerTout(); };
  let attente;
  addEventListener("resize", () => { clearTimeout(attente); attente = setTimeout(centrerTout, 200); });
  document.fonts?.addEventListener?.("loadingdone", tout);
  document.fonts?.ready.then(tout);
  // changement de style ou de police : les mesures changent
  new MutationObserver(tout).observe(document.body, { attributes: true, attributeFilter: ["data-style", "data-palette", "style"] });
  centrerTout();
}
