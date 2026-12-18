// Différences entre l'appli PC (pywebview : sauvegarde dans un fichier, mises à jour)
// et la version navigateur (sauvegarde dans le navigateur).

const CLE = "kotonoha.sauvegarde";
const params = new URLSearchParams(location.search);
export const estPC = params.get("pc") === "1";

let api = null;
const ecouteurs = {};

export async function demarrer() {
  if (!estPC) return;
  api = await new Promise((resolve) => {
    if (window.pywebview && window.pywebview.api) return resolve(window.pywebview.api);
    const fini = () => resolve(window.pywebview && window.pywebview.api);
    window.addEventListener("pywebviewready", fini, { once: true });
    setTimeout(fini, 4000);
  });
}

// Python appelle window.kotonohaEvenement("maj", {...}) pour prévenir le jeu
window.kotonohaEvenement = (type, donnees) => {
  (ecouteurs[type] || []).forEach((f) => f(donnees));
};
export function ecouter(type, f) {
  (ecouteurs[type] ||= []).push(f);
}

export async function charger() {
  try {
    if (api) {
      const t = await api.charger();
      return t ? JSON.parse(t) : null;
    }
    const t = localStorage.getItem(CLE);
    return t ? JSON.parse(t) : null;
  } catch (e) {
    console.warn("sauvegarde illisible", e);
    return null;
  }
}

export async function sauver(etat) {
  const texte = JSON.stringify(etat);
  try {
    if (api) return await api.sauver(texte);
    localStorage.setItem(CLE, texte);
  } catch (e) {
    console.warn("sauvegarde impossible", e);
  }
}

// les autres parties (emplacements de sauvegarde), rangées à part de la partie en cours
const CLE_EMPLACEMENTS = "kotonoha.emplacements";
export async function chargerEmplacements() {
  try {
    const t = api ? await api.charger_emplacements() : localStorage.getItem(CLE_EMPLACEMENTS);
    return t ? JSON.parse(t) : {};
  } catch (e) {
    console.warn("emplacements illisibles", e);
    return {};
  }
}
export async function sauverEmplacements(emplacements) {
  const texte = JSON.stringify(emplacements);
  try {
    if (api) return await api.sauver_emplacements(texte);
    localStorage.setItem(CLE_EMPLACEMENTS, texte);
    return true;
  } catch (e) {
    console.warn("emplacements impossibles à sauver", e);
    return false;
  }
}

export async function exporter(etat, nomFichier, texte = JSON.stringify(etat, null, 1), type = "application/json") {
  if (api) return api.exporter(texte, nomFichier);
  const url = URL.createObjectURL(new Blob([texte], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nomFichier });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

export async function importer() {
  if (api) {
    const t = await api.importer();
    return t ? JSON.parse(t) : null;
  }
  return new Promise((resolve) => {
    const i = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
    i.onchange = async () => {
      try { resolve(JSON.parse(await i.files[0].text())); } catch { resolve(null); }
    };
    i.click();
  });
}

export async function version() {
  return api ? api.version() : "web";
}

export async function verifierMaj(manuel = false) {
  if (api) api.verifier_maj(manuel);
}
export async function installerMaj() {
  if (api) return api.installer_maj();
}
export async function ouvrirLien(url) {
  if (api) return api.ouvrir_lien(url);
  window.open(url, "_blank", "noopener");
}
export async function pleinEcran() {
  if (api) return api.plein_ecran();
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}
export async function quitter() {
  if (api) return api.quitter();
}
