// =====================================================================
// VIVANT · le mouvement du site (chargé sur toutes les pages)
// ---------------------------------------------------------------------
//  1. Relief : les cartes d'épreuve et de niveau s'inclinent sous le pointeur.
//  2. Étincelles : une bonne réponse fait jaillir quelques grains d'or ; un grain de lumière va allumer la barre de la série.
//  3. Personnages : un clic sur le compagnon le fait sauter.
//  4. Calculateurs : le résultat se « met au point » à chaque calcul.
//  5. Accueil : le tracé corrigé de la carte de l'Atelier se dessine quand il arrive à l'écran.
//  6. Textes : « : », « ? », « » », « · » et les unités restent collés au mot d'avant, jamais seuls au début d'une ligne.
// (Retirés le 2026-11-12 parce qu'ils faisaient « site fait par une IA » :
//  la lumière qui suivait le pointeur et les compteurs de l'accueil.)
// Tout est coupé si l'élève a désactivé les animations dans son système.
// Aucun de ces effets n'est nécessaire au fonctionnement des pages.
// =====================================================================

(function () {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const souris = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------- 1. Relief (ordinateur seulement) ----------------
  const RELIEF = ".epreuve, .niveau";
  if (souris && !calme) {
    let dernier = null, incline = null, prevu = false;
    const appliquer = () => {
      prevu = false;
      const e = dernier;
      if (!e || !e.target || !e.target.closest) return;
      // La carte penche vers le pointeur
      const carte = e.target.closest(RELIEF);
      if (incline && incline !== carte) { incline.style.removeProperty("--rx"); incline.style.removeProperty("--ry"); }
      incline = carte && !carte.disabled ? carte : null;
      if (incline) {
        const r = incline.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        incline.style.setProperty("--ry", (px * 9).toFixed(2) + "deg");
        incline.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
      }
    };
    document.addEventListener("pointermove", e => {
      dernier = e;
      if (!prevu) { prevu = true; requestAnimationFrame(appliquer); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => {
      if (incline) { incline.style.removeProperty("--rx"); incline.style.removeProperty("--ry"); incline = null; }
    });
  }

  // ---------------- 2. Étincelles d'une bonne réponse ----------------
  function etincelles(x, y) {
    if (calme || !document.body.animate) return;
    for (let i = 0; i < 16; i++) {
      const g = document.createElement("span");
      g.className = "etincelle";
      g.style.left = x + "px";
      g.style.top = y + "px";
      if (i % 3 === 0) g.style.background = "#fff";
      document.body.appendChild(g);
      const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.5, loin = 46 + Math.random() * 70, taille = 0.5 + Math.random();
      g.animate([
        { transform: "translate(0, 0) scale(" + taille + ")", opacity: 1 },
        { transform: "translate(" + Math.cos(angle) * loin + "px, " + (Math.sin(angle) * loin + 26) + "px) scale(0)", opacity: 0 }
      ], { duration: 620 + Math.random() * 380, easing: "cubic-bezier(.16, 1, .3, 1)" }).onfinish = () => g.remove();
    }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".choix button, .choix-rayon");
    if (!b) return;
    const x = e.clientX || b.getBoundingClientRect().left + 30, y = e.clientY || b.getBoundingClientRect().top + 24;
    // La page vient de corriger : on regarde si la réponse cliquée est la bonne
    requestAnimationFrame(() => {
      if ((b.classList.contains("juste") && !b.classList.contains("faux")) || b.classList.contains("bon")) etincelles(x, y);
    });
  });
  window.etincelles = etincelles;

  // Le grain de lumière d'une bonne réponse : il part de la réponse et va allumer la barre de la série (qcm.html).
  // Rien n'attend son arrivée : on peut déjà passer à la suite. Rend sa durée en ms (0 : animations coupées).
  const DUREE_GRAIN = 420;
  function lumiereVers(depart, cible) {
    if (calme || !depart || !cible || !document.body.animate) return 0;
    const a = depart.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!b.height || b.bottom < 0 || a.top > innerHeight) return 0;
    const g = document.createElement("span"), x = a.left + Math.min(34, a.width / 2), y = a.top + a.height / 2;
    g.className = "grain-lumiere";
    g.style.left = x + "px";
    g.style.top = y + "px";
    document.body.appendChild(g);
    const dx = b.right - x, dy = b.top + b.height / 2 - y;
    g.animate([
      { transform: "translate(0, 0) scale(.4)", opacity: 0 },
      { transform: "translate(" + dx * 0.12 + "px, " + dy * 0.3 + "px) scale(1.25)", opacity: 1, offset: 0.3 },
      { transform: "translate(" + dx + "px, " + dy + "px) scale(.7)", opacity: 1 }
    ], { duration: DUREE_GRAIN, easing: "cubic-bezier(.45, 0, .3, 1)" }).onfinish = () => g.remove();
    return DUREE_GRAIN;
  }
  window.lumiereVers = lumiereVers;

  // ---------------- 3. Un clic sur le compagnon le fait sauter ----------------
  // On peut le faire sauter autant qu'on veut (David, 11 déc. 2026) : un saut relancé en l'air repart de là où il est
  // (pas d'à-coup). Mêmes étapes que « saut-perso » de style.css. Dans une classe, sons.js arrête les clics trop rapprochés.
  const SAUT = ["none", "translateY(-22%) scale(1.06, 0.94) rotate(-6deg)", "translateY(0) scale(0.94, 1.06)", "none"];
  const sauts = new WeakMap();
  document.addEventListener("click", e => {
    const img = e.target.closest && e.target.closest(".expl-diosl, .bilan-nounours, .jeu-compagnon, .def-fin-compagnon, .profil-avatar, .tete-compagnon, .jour-compagnon");
    if (!img || calme) return;
    if (typeof img.animate !== "function") {
      img.classList.remove("perso-saut");
      void img.offsetWidth;
      img.classList.add("perso-saut");
      img.addEventListener("animationend", () => img.classList.remove("perso-saut"), { once: true });
      return;
    }
    const avant = sauts.get(img);
    const depart = avant ? getComputedStyle(img).transform : "none";
    if (avant) avant.cancel();
    img.classList.remove("perso-saut");
    const rebond = getComputedStyle(document.documentElement).getPropertyValue("--rebond").trim() || "ease";
    const a = img.animate([0, 0.3, 0.6, 1].map((offset, i) => ({ offset, transform: i ? SAUT[i] : depart, easing: rebond })), 620);
    sauts.set(img, a);
    a.onfinish = () => { if (sauts.get(img) === a) sauts.delete(img); };
  });

  // ---------------- 4. Calculateurs : le résultat se met au point ----------------
  if (!calme && "MutationObserver" in window) {
    document.querySelectorAll(".resultat").forEach(zone => {
      new MutationObserver(() => {
        zone.classList.remove("neuf");
        void zone.offsetWidth;
        zone.classList.add("neuf");
      }).observe(zone, { childList: true });
    });
  }
  // ---------------- 5. Accueil : le tracé de l'Atelier se dessine une fois ----------------
  const apercu = document.getElementById("apercu-trace");
  if (apercu && !calme && "IntersectionObserver" in window) {
    apercu.classList.add("apercu-pret");
    new IntersectionObserver((vus, o) => {
      if (vus.some(v => v.isIntersecting)) { apercu.classList.add("dessine"); o.disconnect(); }
    }, { threshold: 0.5 }).observe(apercu);
  }

  // ---------------- 6. La ponctuation française ne passe pas seule à la ligne ----------------
  // Les textes (questions, définitions, pages) sont écrits avec des espaces ordinaires : à l'affichage, celle qui précède
  // un signe double, un point médian ou une unité devient insécable. Seulement ce qui est affiché : ni les données, ni les champs.
  const AVANT = / (?=[:;?!»·%€])/g, APRES = /« /g, UNITE = /(\d) (?=(?:mm|cm|dm|nm|µm|m|δ|Δ|h)(?![\p{L}\d]))/gu;
  const coller = n => {
    const t = n.nodeValue;
    if (t.indexOf(" ") < 0 || !n.parentElement || n.parentElement.closest("script, style, textarea, [contenteditable]")) return;
    const u = t.replace(AVANT, "\u00a0").replace(APRES, "«\u00a0").replace(UNITE, "$1\u00a0");
    if (u !== t) n.nodeValue = u;
  };
  const parcourir = e => {
    if (e.nodeType === 3) { coller(e); return; }
    if (e.nodeType !== 1) return;
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) coller(w.currentNode);
  };
  parcourir(document.body);
  // Avant l'affichage de l'image suivante : on ne voit jamais le texte bouger
  if ("MutationObserver" in window) new MutationObserver(l => l.forEach(m => (m.type === "characterData" ? coller(m.target) : m.addedNodes.forEach(parcourir))))
    .observe(document.body, { childList: true, characterData: true, subtree: true });
})();
