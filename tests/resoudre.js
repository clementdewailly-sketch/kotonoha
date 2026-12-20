// Injecté dans la page par tests/test_parcours.py : résout une énigme affichée en cliquant comme un joueur.
// Renvoie une description de ce qui a été fait.
async (opts) => {
  const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
  const K = window.__kotonoha;
  const E = K.E();

  const enigmes = [...document.querySelectorAll(".enigme:not(.resolue)")];
  const boite = enigmes[enigmes.length - 1];
  if (!boite) return "aucune";
  const msgId = opts.msgId;
  const D = K.D();
  let e;
  if (boite.closest(".scene-jeu")) e = window.__kotonohaManche;
  else {
    const n = +boite.dataset.n - 1;
    const msg = D.chapitres.flatMap((c) => c.messages).find((m) => m.id === msgId);
    e = msg.enigmes[n];
  }
  const t = e.t;
  const clic = (el) => el.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
  const valider = () => clic([...boite.querySelectorAll(".bouton.principal")].pop());

  if (t === "choix") clic(boite.querySelectorAll(".option")[e.a]);
  else if (t === "libre") clic(boite.querySelectorAll(".option")[0]);
  else if (t === "ecoute") clic(boite.querySelectorAll(".option")[e.a]);
  else if (t === "toucher") clic(boite.querySelectorAll(".forme-bouton")[e.a]);
  else if (t === "ordre") {
    for (const tok of e.rep[0]) {
      const id = tok[0] === "$" && tok !== "$name" ? E.vars[tok.slice(1)] : tok;
      const tuiles = [...boite.querySelectorAll(".ordre-banque .tuile")];
      const tuile = tuiles.find((x) => (tok === "$name" ? x.querySelector(".mot.nom")
        : id[0] === "#" ? x.querySelector(`:scope > .groupe-mots[data-g="${CSS.escape(id.slice(1))}"]`)
        : x.querySelector(`:scope > .mot[data-id="${CSS.escape(id)}"]`)));
      if (!tuile) return `tuile introuvable ${tok}`;
      clic(tuile);
      await dormir(30);
    }
    valider();
  } else if (t === "placer") {
    const z = boite.querySelector(`.zone-pose[data-rel="${e.a}"]`);
    if (!z) return "zone introuvable";
    clic(z);
  } else if (t === "grille") {
    const f = boite.querySelectorAll(".fleche-bouton"); // haut, gauche, ↺, droite, bas
    const [dx, dy] = [e.a[0] - e.depart[0], e.a[1] - e.depart[1]];
    for (let i = 0; i < Math.abs(dx); i++) { clic(dx > 0 ? f[3] : f[1]); await dormir(20); }
    for (let i = 0; i < Math.abs(dy); i++) { clic(dy > 0 ? f[4] : f[0]); await dormir(20); }
    valider();
  } else if (t === "horloge") {
    const regles = boite.querySelectorAll(".regle");
    const plusH = regles[0].querySelectorAll("button")[1];
    const plusM = regles[1].querySelectorAll("button")[1];
    for (let i = 0; i < e.a[0] % 12; i++) { clic(plusH); await dormir(10); }
    if (e.a[0] % 12 === 0) { /* déjà 12 */ }
    for (let i = 0; i < e.a[1] / 5; i++) { clic(plusM); await dormir(10); }
    valider();
  } else if (t === "apparier") {
    const gauche = [...boite.querySelectorAll(".colonne")[0].children];
    const droite = [...boite.querySelectorAll(".colonne")[1].children];
    for (let i = 0; i < e.paires.length; i++) {
      clic(gauche[i]);
      const d = droite.find((b) => b.dataset.img === e.paires[i][1] && !b.classList.contains("faite"));
      if (!d) return "image introuvable";
      clic(d);
      await dormir(40);
    }
  } else if (t === "nom") {
    const touches = [...boite.querySelectorAll(".touche")].filter((b) => ["ク", "レ", "マ", "ン"].includes(b.textContent));
    for (const k of ["ク", "レ", "マ", "ン"]) clic(touches.find((b) => b.textContent === k));
    valider();
  } else if (t === "nombre") {
    // même écriture que le jeu (nombres.js) : 0 → ゼロ, sinon kanji avec 十 百 千
    const C = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const ecrire = (n) => {
      if (n === 0) return "ゼロ";
      let s = "";
      for (const [v, u] of [[1000, "千"], [100, "百"], [10, "十"]]) {
        const q = Math.floor(n / v); n %= v;
        if (q) s += (q > 1 ? C[q] : "") + u;
      }
      return s + C[n];
    };
    const texte = ecrire(Number(e.a));
    const touches = [...boite.querySelectorAll(".pave-nombres .touche.chiffre")];
    if (texte === "ゼロ") clic(touches.find((b) => b.textContent === "ゼロ"));
    else for (const k of texte) clic(touches.find((b) => b.textContent === k));
    valider();
  } else if (t === "vrai_faux") {
    const lignes = [...boite.querySelectorAll(".vf-ligne")];
    for (let i = 0; i < e.a.length; i++) { clic(lignes[i].querySelector(e.a[i] ? ".maru" : ".batsu")); await dormir(20); }
  } else if (t === "cases") {
    const tuiles = [...boite.querySelectorAll(".cases-tuiles .tuile")];
    for (const tok of e.reps[0]) { clic(tuiles[e.tuiles.indexOf(tok)]); await dormir(20); }
  } else if (t === "jeu") {
    return "jeu"; // les manches sont des énigmes à part entière, résolues au tour suivant
  } else return `type inconnu ${t}`;
  return t;
}
