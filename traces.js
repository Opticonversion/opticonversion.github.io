// =====================================================================
// ATELIER DES TRACÉS · le jeu (affichage et gestes de l'élève)
// ---------------------------------------------------------------------
// Les niveaux sont dans traces-U42.js, traces-U43.js, traces-U5.js (TRACES).
// Ils décrivent seulement le montage et les gestes : optique.js calcule
// toujours la bonne réponse (relation de conjugaison, lentille après lentille).
// Format : notes/coordination/etape2-formats.md (partie a).
// Mécanique (ETSO, niveaux « mecanique ») : piece, liaison, mobilites, symbole, transformation (mecanique.js calcule).
// Six gestes : rayon (choisir un trajet), placer (construire puis poser un point, sans outil à choisir),
// designer (toucher la pupille ou la lucarne), relier (deux bords → limite
// d'un champ), faisceau (choisir un faisceau), calcul (taper une valeur).
// Conventions du BTS : lumière de gauche à droite, mesures algébriques.
// Progression : localStorage « traces » = { "U42-1": étoiles (1 à 3), ... }
// =====================================================================

(function () {
  const W = 480, H = 300;                       // taille du dessin (viewBox)
  const SVG_NS = "http://www.w3.org/2000/svg";
  const ATELIERS = [
    { code: "U42", nom: "OGP" },
    { code: "U43", nom: "ETSO" },
    { code: "U5", nom: "Vision" }
  ];
  const NIVEAUX = typeof TRACES !== "undefined" ? TRACES.filter(N => N && N.id && N.epreuve) : [];
  // Mode intégré (traces.html?integre=1) : un tracé fabriqué, joué dans une autre page (voir demarrerIntegre)
  const integre = /[?&]integre=1(&|$)/.test(location.search) && window.parent !== window ? { mode: "serie", fini: false } : null;   // ouvert seul : Atelier ordinaire
  const $ = id => document.getElementById(id);
  const svg = $("trace");
  const bas = ["₀", "₁", "₂", "₃", "₄"];

  // ---------------- Progression (gardée dans le navigateur) ----------------
  // Les étoiles, de 1 à 3 par niveau. Une valeur abîmée (texte, 3.5, −1) est ignorée. etoilesSeance : une copie en mémoire,
  // pour que l'élève avance quand même si le navigateur refuse de rien garder (Safari « bloquer tous les cookies »).
  const etoilesSeance = {};
  const lireEtoiles = () => {
    let t = null;
    try { t = JSON.parse(localStorage.getItem("traces") || "{}"); } catch (e) {}
    const propre = {};
    [t && typeof t === "object" ? t : {}, etoilesSeance].forEach(o => {
      for (const [k, v] of Object.entries(o)) { const n = typeof v === "number" ? v : NaN; if (Number.isInteger(n) && n >= 1 && n <= 3 && !(propre[k] >= n)) propre[k] = n; }
    });
    return propre;
  };
  function noterEtoiles(id, etoiles) {
    const t = lireEtoiles();
    if (!t[id] || etoiles > t[id]) t[id] = etoiles;
    if (!(etoilesSeance[id] >= t[id])) etoilesSeance[id] = t[id];
    try { localStorage.setItem("traces", JSON.stringify(t)); } catch (e) {}
    // Le compte (compte.js) envoie les étoiles tout de suite, comme pour le QCM, sans attendre la page suivante
    try { window.dispatchEvent(new Event("progression-modifiee")); } catch (e) {}
    if (etoiles > 0 && typeof compterMission === "function") compterMission("atelier");     // mission du jour (essentiel.js)
    // Le niveau du jour donne un étui (etuis.js : il attend sur l'accueil et sur le profil). Une monture pas encore montrée
    // (montures-anime.js) attend la fin du niveau : si l'élève a déjà ouvert le suivant, elle vient à la fin de celui-ci, ou au retour à la liste.
    if ((etoiles > 0 || montureDifferee) && window.EcranMonture) setTimeout(montrerMontureSiLibre, 2200);
  }
  let montureDifferee = false;
  function montrerMontureSiLibre() {
    if (!window.EcranMonture) return;
    const jeu = $("ecran-jeu");
    if (jeu && !jeu.hidden && !jeu.classList.contains("termine")) { montureDifferee = true; return; }      // un niveau se joue
    montureDifferee = false;
    EcranMonture.verifierEtMontrer(0);
  }
  // Les niveaux d'une épreuve dans l'ordre où la liste les montre (chapitre par chapitre) : la même numérotation partout
  const niveauxDe = code => {
    const l = NIVEAUX.filter(N => N.epreuve === code), ch = [...new Set(l.map(N => N.chapitre || ""))];
    return ch.flatMap(c => l.filter(N => (N.chapitre || "") === c));
  };
  // Dans un chapitre, un niveau s'ouvre quand le précédent du même chapitre est réussi
  function debloque(N) {
    const memes = niveauxDe(N.epreuve).filter(x => (x.chapitre || "") === (N.chapitre || ""));
    const i = memes.indexOf(N);
    return i <= 0 || !!lireEtoiles()[memes[i - 1].id];
  }

  // ---------------- Petits outils ----------------
  function el(tag, attrs, parent) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function texte(x, y, contenu, classe, parent) {
    const t = el("text", { x, y, class: "t-label " + (classe || "") }, parent);
    t.textContent = contenu;
    return t;
  }
  // Étiquette posée près de l'axe (A, F, F', O, A₂…). Si deux points coïncident (A sur F dans la loupe, A₂ sur F'
  // dans un doublet), la seconde étiquette se décale d'une ligne au lieu de recouvrir la première.
  // Le registre S.etiquettes est vidé à chaque nouveau dessin.
  function etiquetteAxe(x, y, contenu, classe, parent) {
    const posees = S.etiquettes || (S.etiquettes = []);
    const gros = grosTexte();
    const petit = /petit/.test(classe || ""), repere = /repere/.test(classe || "");
    const corps = gros ? (petit ? 17 : repere ? 18 : 20) : (petit ? 11.5 : repere ? 13.5 : 15);   // taille des lettres
    const large = corps * 0.62 * String(contenu).length + 4;                // largeur approximative du texte
    const centre = /centre/.test(classe || "") ? x : x + large / 2;
    const ligne = gros ? 19 : 15;
    const pas = y > H / 2 ? ligne : -ligne;                                 // sous l'axe : vers le bas ; au-dessus : vers le haut
    let yy = y;
    for (let n = 0; n < 4 && posees.some(p => Math.abs(p.centre - centre) < (p.large + large) / 2 && Math.abs(p.y - yy) < ligne - 2); n++) yy += pas;
    posees.push({ centre, y: yy, large });
    return texte(x, yy, contenu, classe, parent);
  }
  // Sur un téléphone, les lettres du dessin sont écrites plus gros (style.css, max-width: 520px)
  const grosTexte = () => typeof matchMedia === "function" && matchMedia("(max-width: 520px)").matches;
  const nb = (v, d, s) => (typeof ecrireNombre === "function" ? ecrireNombre(v, d, s) : String(Math.round(v * 10 ** d) / 10 ** d));
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  // Mélange gardé pour l'étape en cours : après « Réessayer », les propositions reviennent dans le même ordre,
  // avec les mêmes numéros (sinon le « 3 » montré juste par la correction désigne un autre rayon).
  function melangerEtape(t) {
    const cle = etat && etat.cle, ordres = etat && (etat.ordres = etat.ordres || {});
    let ordre = cle && ordres[cle];
    if (!ordre || ordre.length !== t.length) { ordre = melanger(t.map((x, i) => i)); if (cle) ordres[cle] = ordre; }
    return ordre.map(i => t[i]);
  }
  const joli = n => { const p = 10 ** Math.floor(Math.log10(n)); const m = n / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };

  // ---------------- La scène : montage, cadrage, ce qui est déjà tracé ----------------
  let S = null;          // { N, sys, ch, vue, sx, sy, revele: [], zoom: false }
  // Pour un lecteur d'écran, le dessin est une image. Quand on y répond, il devient un groupe (ses boutons restent
  // atteignables) ou, pour placer un point aux flèches, une zone qu'on pilote au clavier. C'est l'état du dessin qui décide.
  const majRoleDessin = () => {
    const role = svg.onkeydown ? "application" : svg.querySelector('[role="button"][tabindex="0"]') ? "group" : "img";
    if (svg.getAttribute("role") !== role) svg.setAttribute("role", role);
  };
  if (typeof MutationObserver === "function") new MutationObserver(majRoleDessin).observe(svg, { childList: true, subtree: true });
  const X = x => (x - S.vue.xmin) * S.sx;
  const Y = y => H / 2 - y * S.sy;
  const versMm = p => ({ x: p.x / S.sx + S.vue.xmin, y: (H / 2 - p.y) / S.sy });

  // Cadrage automatique quand le niveau n'en donne pas
  function cadrageAuto(sys) {
    const xs = [], hs = [];
    if (!sys.objet.infini && sys.objet.x !== undefined) { xs.push(sys.objet.x); hs.push(sys.objet.h); }
    sys.lentilles.forEach(L => { xs.push(L.x, L.x - L.f, L.x + L.f); if (L.rayon) hs.push(L.rayon); });
    sys.diaphragmes.forEach(d => { xs.push(d.x); hs.push(d.rayon); });
    Optique.chaine(sys).slice(1).forEach(p => { if (!p.infini && Math.abs(p.x) < 1e5) { xs.push(p.x); hs.push(p.h); } });
    if (sys.oeil) {
      xs.push(sys.oeil.x);
      [Optique.remotum(sys), Optique.punctum(sys)].forEach(x => { if (x !== null && Math.abs(x) < 1e5) xs.push(x); });
    }
    let xmin = Math.min(...xs), xmax = Math.max(...xs);
    const marge = Math.max(10, (xmax - xmin) * 0.12);
    xmin -= marge; xmax += marge;
    const hmax = Math.max(1, ...hs.map(Math.abs)) * 1.4;
    return { xmin, xmax, hmax, carreauX: joli((xmax - xmin) / 22), carreauY: joli(hmax / 6) };
  }
  // Vue « œil grossi » : de 8 mm devant l'œil à la rétine
  function cadrageOeil(sys) {
    const xo = sys.oeil.x, im = Optique.imageOeil(sys), xr = Optique.retine(sys);
    const hmax = Math.max(0.6, im && !im.infini ? Math.abs(im.h) * 1.8 : 1);
    return { xmin: xo - 8, xmax: Math.max(xr, im && !im.infini ? im.x : xr) + 5, hmax, carreauX: 2, carreauY: joli(hmax / 4) };
  }

  function nouvelleScene(N, systeme) {
    // Schéma de l'examen (Vision) : pas de montage sur un axe, un schéma à main levée (voir dessinerSchema)
    if (N.schema) { S = { N, schema: N.schema, co: Optique.schema(N.schema), etiq: {}, regard: null, faits: new Set(), revele: [], zoom: false }; return; }
    // Mécanique (ETSO) : un mécanisme dessiné, ses pièces et ses liaisons (voir dessinerMeca)
    if (N.mecanique) { S = { N, meca: N.mecanique, poses: new Set((N.mecanique.liaisons || []).filter(L => L.donnee).map(L => L.id)), mvts: new Set(), revele: [], zoom: false }; return; }
    const sys = Optique.preparer(systeme);
    // Vision : un œil avec son amétropie (schéma hors échelle). Sinon l'œil n'est qu'un observateur (loupe…).
    // Œil « à l'échelle » (echelle: true, ETSO) : dessiné comme sur le document réponse, dans la chaîne des images
    S = { N, sys, ch: Optique.chaine(sys), revele: [], zoom: false, entree: ouverture ? 1 : 0, vision: !!(sys.oeil && sys.oeil.ametropie !== undefined && !sys.oeil.echelle) };
    regler(N.vue ? { ...N.vue } : cadrageAuto(sys));
    // Champs étudiés dans un autre espace que l'espace objet (espaceChamps) : pupille et lucarne de cet espace données
    S.esp = N.espaceChamps ? Optique.indexLentille(sys, N.espaceChamps.apres) + 1 : 0;
    if (S.esp) {
      const P = Optique.pupilleEntree(sys, S.esp), Lu = Optique.lucarneEntree(sys, S.esp);
      if (P) S.revele.push({ type: "pupille", im: { ...P, etiquette: N.espaceChamps.pupille || P.nom } });
      if (Lu) S.revele.push({ type: "lucarne", im: { ...Lu, etiquette: N.espaceChamps.lucarne || Lu.nom } });
    }
  }
  function regler(vue) {
    S.vue = vue;
    S.sx = W / (vue.xmax - vue.xmin);
    S.sy = (H / 2) / vue.hmax;
  }
  const nomLentille = k => S.sys.lentilles[k].nom;
  const nomFoyer = (k, prime) => (prime ? "F'" : "F") + (S.sys.lentilles[k].oeil ? "œ" : S.sys.lentilles.length > 1 ? bas[k + 1] || "" : "");
  const nomImage = (k, lettre) => S.sys.lentilles.length > 1 ? lettre + (bas[k + 1] || "") : lettre + "'";
  // Abscisse où s'arrête un rayon tracé jusqu'après la lentille k : la lentille suivante, ou le bord
  const xArret = k => (k + 1 < S.sys.lentilles.length ? S.sys.lentilles[k + 1].x : S.vue.xmax);
  const xDepart = () => (S.sys.objet.infini || S.sys.objet.x === undefined ? S.vue.xmin : Math.max(S.vue.xmin, Math.min(S.sys.objet.x, S.sys.lentilles.length ? S.sys.lentilles[0].x : S.sys.objet.x)));

  // ---------------- Dessin ----------------
  function dessiner() {
    svg.innerHTML = "";
    S.etiquettes = [];
    S.lignes = [];
    const defs = el("defs", {});
    // Pointes de flèche : une par couleur (objet, image, axe), effilées comme sur un schéma d'optique
    [["pointe", "t-pointe"], ["pointe-image", "t-pointe image"], ["pointe-axe", "t-pointe axe"]].forEach(([id, classe]) => {
      const m = el("marker", { id, viewBox: "0 0 10 10", refX: 8.6, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0.6 1 L9.6 5 L0.6 9 L2.8 5 Z", class: classe }, m);
    });
    const clip = el("clipPath", { id: "t-cadre" }, defs);
    el("rect", { x: 0, y: 0, width: W, height: H }, clip);
    svg.classList.toggle("a-decor", !!(S.schema || S.meca) && reelPossible());
    if (S.schema) { dessinerSchema(); return; }
    if (S.meca) { dessinerMeca(); return; }
    if (S.zoom) { dessinerOeilGrossi(); return; }
    const v = S.vue;
    // Quadrillage (1 carreau = carreauX × carreauY mm) : un trait plus marqué tous les 5 carreaux, comme un papier millimétré
    const pasX = v.carreauX * S.sx, pasY = v.carreauY * S.sy;
    const fond = el("g", { class: "t-quadrillage" });
    const nx0 = Math.ceil(v.xmin / v.carreauX - 1e-9), nx1 = Math.floor(v.xmax / v.carreauX + 1e-9), ny = Math.floor(v.hmax / v.carreauY + 1e-9);
    if (pasX > 4) for (let n = nx0; n <= nx1; n++) el("line", { x1: X(n * v.carreauX), y1: 0, x2: X(n * v.carreauX), y2: H, class: "t-grille" + (n % 5 === 0 ? " fort" : "") }, fond);
    if (pasY > 4) for (let n = -ny; n <= ny; n++) if (n) el("line", { x1: 0, y1: Y(n * v.carreauY), x2: W, y2: Y(n * v.carreauY), class: "t-grille" + (n % 5 === 0 ? " fort" : "") }, fond);
    // Axe optique : en trait mixte, fléché dans le sens de la lumière (comme sur un document réponse)
    el("line", { x1: 0, y1: H / 2, x2: W - 5, y2: H / 2, class: "t-axe" });
    el("path", { d: `M${W - 13} ${H / 2 - 4.5} L${W - 4.5} ${H / 2} L${W - 13} ${H / 2 + 4.5}`, class: "t-axe-pointe" });
    // Le sens positif des mesures algébriques : dans un coin de la feuille (posé plus bas, quand on sait quel coin est libre)
    const occupes = [];          // ce qui est dessiné près des bords : { x, haut, bas } en unités du dessin
    // Vue « Réel » : les vrais objets sous le tracé (traces-reel.js). La vue « Copie » les cache, sans rien redessiner.
    const enVrai = reelPossible();
    svg.classList.toggle("a-decor", enVrai);
    S.demis = S.sys.lentilles.map((L, k) => S.vision ? 46 : L.oeil ? Math.max(30, Math.min(H / 2 - (enVrai ? 58 : 40), 11 * S.sy)) : L.rayon ? Math.min(H / 2 - 6, L.rayon * S.sy) : enVrai ? DecorReel.demiHauteur(S, k, H) : H / 2 - 28);
    if (enVrai) {
      svg.insertBefore(el("g", { class: "t-decor t-lumiere", id: "t-lumiere", "aria-hidden": "true", "clip-path": "url(#t-cadre)" }), svg.querySelector(".t-axe"));
      const d = el("g", { class: "t-decor", "aria-hidden": "true", "clip-path": "url(#t-cadre)" });
      svg.insertBefore(d, svg.querySelector(".t-axe"));
      d.innerHTML = DecorReel.decor(S, { X, H, demis: S.demis, retine: X(Optique.retine(S.sys) || 0) });
      eclairer();
    }
    // Lentilles : le symbole du BTS (pointes vers l'extérieur = convergente) sur une silhouette de verre très légère
    S.sys.lentilles.forEach((L, k) => {
      const conv = L.f > 0;
      const demi = S.demis[k];
      if (L.oeil) {
        // L'œil réduit à l'échelle : le globe, la lentille de 60 δ en H, la rétine R'
        const xr = X(Optique.retine(S.sys)), xh = X(L.x);
        el("path", { class: "t-oeil", d: `M${xh} ${H / 2 - demi} C${xh + (xr - xh) * 0.2} ${H / 2 - demi * 1.25} ${xr + 6} ${H / 2 - demi * 1.05} ${xr + 6} ${H / 2} C${xr + 6} ${H / 2 + demi * 1.05} ${xh + (xr - xh) * 0.2} ${H / 2 + demi * 1.25} ${xh} ${H / 2 + demi}` });
        el("line", { x1: xr, y1: H / 2 - demi * 0.95, x2: xr, y2: H / 2 + demi * 0.95, class: "t-retine" });
        etiquetteAxe(xr + 9, H / 2 + demi * 0.95 + 4, "R'", "centre repere");
        etiquetteAxe(xh - 9, H / 2 + demi + 14, "H", "centre repere");
      }
      const x = X(L.x) - (S.vision && Math.abs(L.x - S.sys.oeil.x) < 40 ? 14 : 0), y1 = H / 2 - demi, y2 = H / 2 + demi;
      const w = Math.max(4, Math.min(12, demi * 0.13));
      el("path", { class: "t-verre", d: conv
        ? `M${x} ${y1} Q${x + 2 * w} ${H / 2} ${x} ${y2} Q${x - 2 * w} ${H / 2} ${x} ${y1} Z`
        : `M${x - w} ${y1} L${x + w} ${y1} Q${x + 0.25 * w} ${H / 2} ${x + w} ${y2} L${x - w} ${y2} Q${x - 0.25 * w} ${H / 2} ${x - w} ${y1} Z` });
      el("line", { x1: x, y1, x2: x, y2, class: "t-lentille" });
      const pointe = (y, haut) => {
        const s = (conv ? 1 : -1) * (haut ? -1 : 1);
        el("path", { d: `M${x - 7} ${y - s * 8} L${x} ${y} L${x + 7} ${y - s * 8}`, class: "t-lentille", fill: "none" });
      };
      pointe(conv ? y1 : y1 + 10, true); pointe(conv ? y2 : y2 - 10, false);
      // (œil réduit : le contour du globe part du haut de sa lentille vers la droite, son nom se range à gauche)
      // (vue « Réel » : la bague et le tube sont au-dessus de la lentille, son nom passe plus haut)
      const hautNom = enVrai && !L.oeil ? H / 2 - Math.max(...S.demis.filter((d, j) => !S.sys.lentilles[j].oeil)) - 23 : y1 - 7;
      if (S.sys.lentilles.length > 1 || L.nom !== "L") texte(x + (L.oeil ? 3 : 0), Math.max(14, hautNom), L.nom, (L.oeil ? "droite" : "centre") + " repere");
      else if (!S.vision && !L.oeil) texte(x + 10, y1 + 13, "L", "repere");
      occupes.push({ x, haut: y1 - 22, bas: y2 + 2 });
      if (!S.vision) [[L.x - L.f, nomFoyer(k, false)], [L.x + L.f, nomFoyer(k, true)]].forEach(([xf, nom]) => {
        if (xf < v.xmin || xf > v.xmax) return;
        if (L.oeil) return;             // foyers de l'œil : ni marque ni étiquette (F'œ est sur la rétine d'un emmétrope) ; ils restent des aimants
        el("line", { x1: X(xf), y1: H / 2 - 5, x2: X(xf), y2: H / 2 + 5, class: "t-foyer" });
        etiquetteAxe(X(xf), H / 2 + 20, nom, "centre repere");
      });
      // (lentille courte : sa pointe du bas arrive à la hauteur de la lettre, « O » s'écrit un peu plus à gauche)
      if (S.sys.lentilles.length === 1 && !S.vision) etiquetteAxe(x - (demi < 32 ? (grosTexte() ? 19 : 16) : 11), H / 2 + 20, "O", "centre point");
    });
    // Diaphragmes (hors montures) : deux traits épais qui partent du bord de l'ouverture
    S.sys.diaphragmes.filter(d => !d.monture).forEach(d => {
      const x = X(d.x), r = d.rayon * S.sy;
      el("line", { x1: x, y1: H / 2 - r, x2: x, y2: Math.max(2, H / 2 - r - 22), class: "t-diaphragme" });
      el("line", { x1: x, y1: H / 2 + r, x2: x, y2: Math.min(H - 2, H / 2 + r + 22), class: "t-diaphragme" });
      texte(x, Math.max(14, H / 2 - r - 28), d.nom, "centre repere");
      occupes.push({ x, haut: H / 2 - r - 42, bas: H / 2 + r + 24 });
    });
    if (S.vision) dessinerOeilDeLoin();
    else if (S.sys.oeil && !S.sys.oeil.echelle) {
      // Œil observateur : un petit œil dessiné à sa place
      const xo = X(S.sys.oeil.x);
      el("path", { d: `M${xo} ${H / 2 - 12} Q${xo + 26} ${H / 2 - 14} ${xo + 26} ${H / 2} Q${xo + 26} ${H / 2 + 14} ${xo} ${H / 2 + 12}`, class: "t-oeil" });
      texte(xo + 12, H / 2 - 18, S.sys.oeil.nom || "Œil", "centre repere");
    }
    // Objet AB (ou direction de B à l'infini)
    const o = S.sys.objet;
    if (o.infini) {
      const x0 = 8, y0 = H / 2 - 44;
      const dx = 64, dy = -o.s * dx * S.sy / S.sx;
      // la flèche montre le sens ; sa légende s'écrit au-dessus d'elle (une flèche qui monte ne la traverse pas)
      S.infini = { ...(S.infini || {}), depart: [x0, Math.min(y0, y0 + dy) - 11, y0, y0 + dy],
        fleche: el("line", { x1: x0, y1: y0, x2: x0 + dx, y2: y0 + dy, class: "t-objet fin", "marker-end": "url(#pointe)" }),
        legende: texte(x0, Math.min(y0, y0 + dy) - 11, "B à l'infini, α = " + nb(Math.abs(o.angle), 1) + "°", "petit") };
    } else if (o.x !== undefined) {
      el("line", { x1: X(o.x), y1: H / 2, x2: X(o.x), y2: Y(o.h), class: "t-objet", "marker-end": "url(#pointe)" });
      etiquetteAxe(X(o.x), H / 2 + 20, "A", "centre point");
      // B s'écrit à gauche de la pointe ; tout près du bord de la feuille, il n'y tient pas : il passe au bout de la flèche
      // (au-dessus s'il y a la place, sinon contre la flèche, sous la pointe : les rayons partent de l'autre côté)
      const corpsB = grosTexte() ? 20 : 15, haut = o.h >= 0;
      if (X(o.x) - 9 - corpsB * 0.8 >= 2) texte(X(o.x) - 9, Y(o.h) + (haut ? 3 : 12), "B", "droite point");
      else if (haut ? Y(o.h) - 8 - corpsB * 0.8 >= 2 : Y(o.h) + 8 + corpsB <= H - 2) texte(X(o.x), Y(o.h) + (haut ? -8 : 8 + corpsB * 0.8), "B", "centre point");
      else texte(X(o.x) - 4, Y(o.h) + (haut ? 12 + corpsB * 0.75 : -12), "B", "droite point");
      occupes.push({ x: X(o.x), haut: Math.min(H / 2, Y(o.h)) - 26, bas: Math.max(H / 2, Y(o.h)) + 26 });
    }
    // Le repère « + » : en haut à gauche, sinon dans le premier coin où rien n'est dessiné (le même pendant tout le niveau).
    // Le bas à gauche passe avant le haut à droite : c'est le coin où les rayons vont le moins.
    {
      const coins = [[9, 15], [9, H - 11], [W - 43, 15], [W - 43, H - 11]];
      const libre = ([cx, cy]) => !occupes.some(q => q.x > cx - 30 && q.x < cx + 68 && q.haut < cy + 12 && q.bas > cy - 12);
      const [px, py] = coins.find(libre) || coins[0];
      el("path", { d: `M${px} ${py} H${px + 22} M${px + 17.5} ${py - 4} L${px + 22} ${py} L${px + 17.5} ${py + 4}`, class: "t-plus" });
      texte(px + 27, py + 4.5, "+", "petit");
    }
    // Ce qui a déjà été trouvé
    const g = el("g", { "clip-path": "url(#t-cadre)" });
    S.revele.forEach(r => dessinerRevele(r, g));
    legende();
    placerLegendeInfini();
    decollerEtiquettes();
  }
  // ---------------- Réel ou Copie ----------------
  // « Réel » : les vrais objets du montage ; « Copie » : les symboles seuls, comme sur la feuille du BTS. Le choix est gardé.
  const reelPossible = () => typeof DecorReel !== "undefined" && DecorReel.possible(S);
  let vueCopie = false;
  try { vueCopie = localStorage.getItem("atelier-vue") === "copie"; } catch (e) {}
  function majVue() {
    const b = $("vue-dessin");
    svg.classList.toggle("en-copie", vueCopie);          // sur le dessin lui-même : la loupe, qui le recopie, suit
    if (!b) return;
    b.hidden = !reelPossible();
    b.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String((x.dataset.vue === "copie") === vueCopie)));
  }
  if ($("vue-dessin")) $("vue-dessin").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    vueCopie = b.dataset.vue === "copie";
    try { localStorage.setItem("atelier-vue", vueCopie ? "copie" : "reel"); } catch (err) {}
    majVue();
  });
  // La lumière avance avec l'élève : jusqu'à la première lentille, puis jusqu'à la dernière image trouvée.
  // Pas de lumière dans les niveaux où l'on cherche justement ce qui l'arrête (pupille, lucarne, champs, faisceau).
  function eclairer() {
    const g = $("t-lumiere");
    if (!g || S.esp || S.N.defi || (S.N.etapes || []).some(E => ["designer", "relier", "faisceau"].includes(E.action))) return;
    const trouvee = Math.max(-1, ...S.revele.filter(r => r.type === "image").map(r => r.k));
    let h = "";
    for (let k = -1; k <= trouvee; k++) h += DecorReel.lumiere(S, k, { X, Y, demis: S.demis, debut: xDepart() });
    g.innerHTML = h;
  }
  // Sous le dessin : l'échelle du quadrillage (un carreau = tant de mm) et le sens de la lumière.
  // Écrite hors du dessin : rien ne la recouvre, et elle reste lisible sur téléphone.
  function legende() {
    const zone = $("trace-legende");
    if (!zone) return;
    if (S.meca) {
      // La nomenclature, comme dans un sujet : repère et désignation de chaque pièce
      zone.innerHTML = '<span class="legende-echelle"></span><span class="m-nomenclature"></span>';
      zone.firstChild.textContent = "Schéma de principe, hors échelle.";
      zone.lastChild.textContent = S.meca.pieces.map(p => p.id + " : " + p.nom).join(" · ");
      return;
    }
    if (S.schema) {
      zone.innerHTML = '<span class="legende-echelle"></span>';
      zone.firstChild.textContent = "Schéma à main levée, hors échelle : les angles sont exagérés, comme sur une copie.";
      return;
    }
    const v = S.vue, court = n => String(Math.round(n * 100) / 100).replace(".", ",");
    const echelle = S.zoom ? "L'œil grossi, schéma hors échelle" : S.vision ? "Schéma hors échelle"
      : v.carreauX === v.carreauY ? "1 carreau = " + court(v.carreauX) + " mm"
      : "1 carreau = " + court(v.carreauX) + " mm en largeur, " + court(v.carreauY) + " mm en hauteur";
    zone.innerHTML = '<span class="legende-echelle"><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M2 3v6h18V3"/></svg><span></span></span>' +
      '<span class="legende-sens">Sens de la lumière<svg viewBox="0 0 30 12" aria-hidden="true"><path d="M2 6h24M21 2l5 4-5 4"/></svg></span>';
    zone.querySelector(".legende-echelle span").textContent = echelle;
    zone.querySelector(".legende-echelle").classList.toggle("deux", / en largeur/.test(echelle));
    if (S.zoom || S.vision) zone.querySelector(".legende-echelle svg").remove();      // pas d'échelle : pas de cote
  }

  // L'œil vu de loin : un symbole de taille fixe (schéma hors échelle)
  function dessinerOeilDeLoin() {
    const xo = X(S.sys.oeil.x);
    el("ellipse", { cx: xo + 16, cy: H / 2, rx: 18, ry: 22, class: "t-oeil" });
    el("line", { x1: xo, y1: H / 2 - 16, x2: xo, y2: H / 2 + 16, class: "t-lentille" });
    texte(xo + 16, H / 2 - 30, S.sys.oeil.nom || "Œil", "centre petit");
    texte(xo, H / 2 + 38, "H", "centre petit");
    // Graduations en cm le long de l'axe
    const v = S.vue, pas = joli((v.xmax - v.xmin) / 8);
    for (let x = Math.ceil(v.xmin / pas) * pas; x <= v.xmax; x += pas) {
      if (Math.abs(x - S.sys.oeil.x) < pas / 3) continue;
      el("line", { x1: X(x), y1: H / 2 - 4, x2: X(x), y2: H / 2 + 4, class: "t-axe" });
      texte(X(x), H / 2 + 52, nb((x - S.sys.oeil.x) / 10, 0) + " cm", "centre petit");
    }
  }
  // L'œil grossi : cristallin (lentille de l'œil réduit), rétine, faisceau qui entre dans l'œil
  function dessinerOeilGrossi() {
    const sys = S.sys, xo = sys.oeil.x, xr = Optique.retine(sys);
    el("line", { x1: 0, y1: H / 2, x2: W, y2: H / 2, class: "t-axe" });
    el("ellipse", { cx: (X(xo) + X(xr)) / 2 + 4, cy: H / 2, rx: (X(xr) - X(xo)) / 2 + 10, ry: 128, class: "t-oeil" });
    el("line", { x1: X(xr), y1: H / 2 - 110, x2: X(xr), y2: H / 2 + 110, class: "t-retine" });
    texte(X(xr) + 6, H / 2 - 96, "rétine", "petit");
    el("line", { x1: X(xo), y1: H / 2 - 100, x2: X(xo), y2: H / 2 + 100, class: "t-lentille" });
    texte(X(xo), H / 2 - 108, "H", "centre petit");
    const g = el("g", { "clip-path": "url(#t-cadre)" });
    S.revele.filter(r => r.oeil).forEach(r => dessinerRevele(r, g));
    legende();
  }

  // Petite flèche de sens au milieu de la partie visible d'un morceau de rayon (la lumière va de gauche à droite)
  function flecheDeSens(x1, y1, x2, y2, parent, rang) {
    // Partie du segment qui reste dans le cadre
    let t0 = 0, t1 = 1;
    const borne = (p, q) => { if (Math.abs(p) < 1e-9) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
    const dx = x2 - x1, dy = y2 - y1;
    if (!(borne(-dx, x1) && borne(dx, W - x1) && borne(-dy, y1) && borne(dy, H - y1))) return;
    if (Math.hypot(dx, dy) * (t1 - t0) < 64) return;                       // trop court : pas de flèche
    const t = t0 + (t1 - t0) * 0.55, a = Math.atan2(dy, dx) * 180 / Math.PI;
    el("path", { d: "M-5.5 -3.6 L2.5 0 L-5.5 3.6 L-3.6 0 Z", class: "t-sens", style: "--n:" + (rang || 0), transform: `translate(${x1 + dx * t} ${y1 + dy * t}) rotate(${a})` }, parent);
  }
  // Un rayon donné dans l'espace objet, tracé de xDebut à xFin, et prolongé en pointillés si demandé :
  // prolonger = "arriere" (ou true) : son dernier morceau vers l'arrière (image virtuelle) ;
  // prolonger = "avant" : au-delà de xFin, comme si la lentille suivante n'existait pas (l'image se forme
  // derrière elle : c'est un objet virtuel pour cette lentille, lunette de Galilée, doublets).
  function tracerRayon(r0, xDebut, xFin, classe, prolonger, g) {
    const p = Optique.parcours(S.sys, r0, xDebut, xFin);
    const grp = el("g", { class: "t-rayon " + (classe || "") }, g);
    // Chaque morceau est aussi rangé (en mm) dans S.lignes : le geste « placer » y cherche les croisements
    const lignes = S.lignes || (S.lignes = []), rayon = "m" + (S.nbRayons = (S.nbRayons || 0) + 1);
    // Le rayon vient d'être trouvé, ou le niveau s'ouvre : il se trace sous les yeux de l'élève
    if (S.anim || S.entree) { grp.classList.add("t-se-trace"); if (S.entree) grp.style.setProperty("--retard", (300 + 160 * S.entree++) + "ms"); }
    // Un rayon de construction qui passe par une image déjà trouvée peut manquer la lentille d'avant (trop haut) : il part
    // alors de cette image, comme le dit la consigne (« Ce rayon part de B₁ »), et pas d'un trajet impossible
    if (S.demis && !S.vision) for (let i = p.points.length - 2; i > 0; i--) {
      const j = S.sys.lentilles.findIndex(L => Math.abs(L.x - p.points[i].x) < 1e-6), im = S.ch[j + 1], suite = p.points[i + 1];
      if (j < 0 || Math.abs(p.points[i].y) * S.sy <= S.demis[j] + 4) continue;
      if (im && !im.infini && im.x > p.points[i].x && im.x < suite.x - 1e-6) { p.points.splice(0, i + 1, { x: im.x, y: im.h }); p.pentes.splice(0, i); }
      break;
    }
    let rang = 0;
    const morceau = (a, b, pointille) => {
      // pathLength = 1 sert à tracer le trait plein sous les yeux de l'élève ; jamais sur un pointillé (il deviendrait plein)
      const l = el("line", { x1: X(a.x), y1: Y(a.y), x2: X(b.x), y2: Y(b.y), style: "--n:" + rang, ...(pointille ? { class: "t-virtuel" } : { pathLength: 1 }) }, grp);
      if (!pointille) { flecheDeSens(X(a.x), Y(a.y), X(b.x), Y(b.y), grp, rang); rang++; }
      if (!S.zoom) lignes.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, pointille: !!pointille, rayon });
      return l;
    };
    for (let i = 0; i + 1 < p.points.length; i++) morceau(p.points[i], p.points[i + 1]);
    if (prolonger === "avant") {
      const b = p.points[p.points.length - 1], s = p.pentes[p.pentes.length - 1];
      if (S.vue.xmax > b.x) morceau(b, { x: S.vue.xmax, y: b.y + s * (S.vue.xmax - b.x) }, true);
    } else if (prolonger) {
      // Prolongement vers l'arrière du dernier morceau (image virtuelle)
      const a = p.points[p.points.length - 2], s = p.pentes[p.pentes.length - 1];
      morceau(a, { x: S.vue.xmin, y: a.y + s * (S.vue.xmin - a.x) }, true);
    }
    return grp;
  }
  function dessinerImageK(k, g) {
    const im = S.ch[k + 1];
    if (!im || im.infini) return;
    const L = S.sys.lentilles[k];
    const virtuelle = im.x < L.x;
    // S.anim : "net" = l'élève a trouvé, l'image se met au point (floue puis nette) ; autre valeur = elle apparaît simplement
    const grp = el("g", { class: "t-image" + (virtuelle ? " virtuelle" : "") + (S.anim === "net" ? " t-fait-net" : S.anim ? " t-vient" : "") }, g);
    el("line", { x1: X(im.x), y1: H / 2, x2: X(im.x), y2: Y(im.h), "marker-end": "url(#pointe-image)" }, grp);
    // Trouvée : un anneau se resserre sur B', comme une mise au point qui accroche
    if (S.anim === "net") el("circle", { cx: X(im.x), cy: Y(im.h), r: 15, class: "t-anneau-net" }, g);
    texte(X(im.x) + 8, Y(im.h) + (im.h < 0 ? 15 : -5), nomImage(k, "B"), "or point", grp);
    etiquetteAxe(X(im.x) + 7, H / 2 + (im.h < 0 ? -8 : 20), nomImage(k, "A"), "or point", grp);
  }
  function dessinerImageDiaphragme(im, classe, g) {
    if (im.infini) return;
    const grp = el("g", { class: "t-image-diaph " + (classe || "") }, g);
    const x = X(im.x), r = im.rayon * S.sy;
    el("line", { x1: x, y1: H / 2 - r, x2: x, y2: H / 2 - r - 18 }, grp);
    el("line", { x1: x, y1: H / 2 + r, x2: x, y2: H / 2 + r + 18 }, grp);
    // Le diaphragme lui-même (pupille ou lucarne d'un autre espace que l'espace objet) : son nom est déjà écrit
    if (!(im.propre && im.etiquette === im.nom)) {
      // Un seul nom par image : la même est souvent dessinée deux fois (déjà trouvée comme pupille, puis proposée quand on
      // cherche la lucarne). La pupille et la lucarne écrivent le leur, à leur couleur ; une proposition ne le répète pas.
      const nom = im.etiquette || im.nom + "′", role = /t-pupille|t-lucarne/.test(classe || ""), cle = nom + " " + Math.round(x);
      const memes = [...svg.querySelectorAll("text.t-label")].filter(t => t.getAttribute("data-image") === cle);
      if (role) memes.forEach(t => t.remove());
      if (role || !memes.length) texte(x, Math.max(12, H / 2 - r - 24), nom, "centre repere", grp).setAttribute("data-image", cle);
    }
    return grp;
  }
  function dessinerRevele(r, g) {
    if (r.type === "rayon") tracerRayon(r.r0, r.debut, r.fin, r.classe, r.prolonger, g);
    else if (r.type === "image") dessinerImageK(r.k, g);
    else if (r.type === "imageDiaphragme") dessinerImageDiaphragme(r.im, r.classe, g);
    else if (r.type === "pupille" || r.type === "lucarne") dessinerImageDiaphragme(r.im, r.type === "pupille" ? "t-pupille" : "t-lucarne", g);
    else if (r.type === "champ") dessinerChamp(r.c, g);
    else if (r.type === "faisceau") dessinerFaisceau(r.rayons, "t-faisceau-juste", g);
    else if (r.type === "point") {
      if (S.anim === "net") el("circle", { cx: X(r.x), cy: Y(r.y || 0), r: 15, class: "t-anneau-net" }, g);
      el("circle", { cx: X(r.x), cy: Y(r.y || 0), r: 5, class: "t-point-or" + (S.anim === "net" ? " t-fait-net" : S.anim ? " t-vient" : "") }, g);
      (r.y ? texte : etiquetteAxe)(X(r.x), Y(r.y || 0) - 10, r.nom, "centre or point", g);
    } else if (r.type === "rayonsOeil") r.rayons.forEach(ry => { const grp = el("g", { class: "t-rayon" }, g); el("line", { x1: X(ry.x1), y1: Y(ry.y1), x2: X(ry.x2), y2: Y(ry.y2) }, grp); });
  }
  // Les deux droites limites d'un champ (en haut et, symétrique, en bas), et la limite dans le plan de l'objet
  function dessinerChamp(c, g) {
    const grp = el("g", { class: "t-champ t-champ-" + c.type }, g);
    // Espace intermédiaire ou image : les droites restent autour de la pupille, de la lucarne et du plan des champs
    const xs = [c.p1.x, c.p2.x, c.xPlan].filter(x => x !== undefined), marge = 2 * S.vue.carreauX;
    const xa = c.espace ? Math.max(S.vue.xmin, Math.min(...xs) - marge) : S.vue.xmin, xb = c.espace ? Math.min(S.vue.xmax, Math.max(...xs) + marge) : S.vue.xmax;
    [1, -1].forEach(sg => {
      const y1 = sg * c.p1.y, m = sg * c.pente;
      el("line", { x1: X(xa), y1: Y(y1 + m * (xa - c.p1.x)), x2: X(xb), y2: Y(y1 + m * (xb - c.p1.x)) }, grp);
    });
    if (c.rayon !== undefined && c.xPlan !== undefined) {
      const xo = X(c.xPlan);
      el("line", { x1: xo, y1: Y(c.rayon), x2: xo, y2: Y(-c.rayon), class: "t-champ-limite" }, grp);
    }
  }
  function dessinerFaisceau(rayons, classe, g) {
    const grp = el("g", { class: "t-faisceau " + (classe || "") }, g);
    const deb = xDepart(), fin = S.vue.xmax;
    const p1 = Optique.parcours(S.sys, rayons[0], deb, fin).points, p2 = Optique.parcours(S.sys, rayons[1], deb, fin).points;
    const d = "M" + p1.map(p => X(p.x) + " " + Y(p.y)).join(" L") + " L" + p2.slice().reverse().map(p => X(p.x) + " " + Y(p.y)).join(" L") + " Z";
    el("path", { d, class: "t-faisceau-fond" }, grp);
    [p1, p2].forEach(pts => el("polyline", { points: pts.map(p => X(p.x) + "," + Y(p.y)).join(" "), class: "t-faisceau-bord" }, grp));
    return grp;
  }

  // « B à l'infini, α = … » et sa flèche : un rayon ou une lentille qui passe dessus rend l'angle illisible (α = 7,0° se lit
  // α ≠ 7,0°). La légende reste à sa place tant que rien ne la barre ; sinon elle monte, descend, ou se range juste après
  // le trait debout qui la coupe (lentille au bord gauche de la feuille). Déplacée, elle garde sa place tant que rien ne vient la barrer : S.infini s'en souvient.
  function placerLegendeInfini() {
    const I = S && S.infini;
    if (!I || !I.legende || !I.legende.isConnected) return;
    try {
      // Tout se compte depuis la place de départ : la fonction passe à chaque dessin, et de nouveau quand un geste trace un rayon
      const b0 = I.legende.getBBox(), D = I.depart, f = [D[2], D[3]];
      if (!b0.width) return;
      const b = { x: b0.x - (+I.legende.getAttribute("x") - D[0]), y: b0.y - (+I.legende.getAttribute("y") - D[1]), width: b0.width, height: b0.height };
      const haut = Math.min(b.y, f[0], f[1]), bas = Math.max(b.y + b.height, f[0], f[1]);
      const segs = [...svg.querySelectorAll(".t-rayon line, line.t-lentille, .t-image > line, line.t-objet:not(.fin), line.t-diaphragme, .t-image-diaph > line, .t-champ line")]
        .map(l => ["x1", "y1", "x2", "y2"].map(k => +l.getAttribute(k)))
        .concat([...svg.querySelectorAll(".r-paroi")].map(q => { const [x, y, w, h] = ["x", "y", "width", "height"].map(k => +q.getAttribute(k)); return [[x, y, x + w, y], [x, y + h, x + w, y + h]]; }).flat());      // vue « Réel » : pas sur le tube
      const autres = etiquettesFixes().filter(t => t !== I.legende).map(t => t.getBBox()).filter(q => q.width > 0);
      // (les pastilles numérotées et les points à relier comptent comme des étiquettes)
      svg.querySelectorAll("circle.t-numero-fond, circle.t-poignee-point").forEach(c => {
        const x = +c.getAttribute("cx"), y = +c.getAttribute("cy"), r = c.classList.contains("t-poignee-point") ? 10 : grosTexte() ? 17 : 12;
        autres.push({ x: x - r, y: y - r, width: 2 * r, height: 2 * r });
      });
      // Le segment traverse-t-il le rectangle ?
      const coupe = ([xa, ya, xb, yb], r) => {
        let t0 = 0, t1 = 1;
        for (const [p, q] of [[xa - xb, xa - r.x0], [xb - xa, r.x1 - xa], [ya - yb, ya - r.y0], [yb - ya, r.y1 - ya]]) {
          if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
          const t = q / p;
          if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
        }
        return t1 - t0 > 1e-6;
      };
      // Ce qui gêne à une place. Le pire : un trait debout (lentille, diaphragme, flèche d'une image) ou un autre nom sur la
      // légende. Un rayon qui la traverse gêne moins (une correction en trace partout), un rayon sur la flèche presque pas.
      const fx = ["x1", "x2"].map(k => +I.fleche.getAttribute(k)), debout = s => Math.abs(s[0] - s[2]) < 0.5;
      const gene = ([dx, dy]) => {
        const r = { x0: b.x + dx - 1, y0: b.y + dy + b.height * 0.2, x1: b.x + dx + b.width + 1, y1: b.y + dy + b.height * 0.85 };
        const rf = { x0: Math.min(...fx), y0: Math.min(...f) + dy - 3, x1: Math.max(...fx), y1: Math.max(...f) + dy + 3 };
        return segs.reduce((n, s) => n + (coupe(s, r) ? (debout(s) ? 30 : 10) : 0) + (coupe(s, rf) ? 1 : 0), 0)
          + 30 * autres.filter(q => q.x < r.x1 && q.x + q.width > r.x0 && q.y < r.y1 && q.y + q.height > r.y0).length
          + 10 * autres.filter(q => q.x < rf.x1 && q.x + q.width > rf.x0 && q.y + q.height * 0.24 < rf.y1 - 3 && q.y + q.height * 0.82 > rf.y0 + 3).length
          + (H / 2 > haut + dy - 1 && H / 2 < bas + dy + 3 ? 10 : 0);        // l'axe ne passe ni dans la légende ni entre elle et sa flèche
      };
      // Les places, de la plus proche à la plus lointaine : la hauteur d'abord, puis le décalage après un trait debout
      const hauteurs = [0, -24, 24, -48, 48, -72, 110, 134, 158].filter(dy => haut + dy >= 3 && bas + dy <= H - 3);
      const cotes = [0].concat(traitsDebout().map(u => u.x + u.demi + 5 - b.x).filter(dx => dx > 0 && b.x + dx + b.width <= W - 4).sort((u, v) => u - v).slice(0, 2));
      const places = [];
      cotes.forEach(dx => hauteurs.forEach(dy => places.push([dx, dy])));
      // La place gardée passe d'abord : la légende n'en change que si c'est nettement mieux ailleurs (pas pour un rayon sur la flèche)
      const prime = I.place ? 9 : 0;
      if (I.place) places.unshift(I.place);
      let choix = places[0], mieux = gene(choix);
      if (mieux) for (const pl of places.slice(1)) { const n = gene(pl) + prime; if (n < mieux) { mieux = n; choix = pl; if (n <= prime) break; } }
      I.place = choix;
      I.fleche.setAttribute("y1", f[0] + choix[1]); I.fleche.setAttribute("y2", f[1] + choix[1]);
      I.legende.setAttribute("x", D[0] + choix[0]); I.legende.setAttribute("y", D[1] + choix[1]);
    } catch (e) {}
  }

  // Les étiquettes du dessin, une fois tout posé :
  // 1. aucune n'est coupée par le bord de la feuille (B d'un objet collé au bord, B₃ sur la rétine au bout du montage) ;
  // 2. deux étiquettes qui se chevauchent (F'₁ sur F₂, A₁ sur un foyer, Ob′ sur Ob…) se séparent : la seconde se décale
  //    vers le bas ou le haut, sinon de côté, sans jamais sortir de la feuille.
  // Les traits debout du dessin (lentille, flèche d'une image ou de l'objet, diaphragme, rétine, barre d'un champ) et ce que
  // « barrée » veut dire pour une étiquette : le trait traverse le corps de ses lettres (pas le blanc autour de la ligne d'écriture).
  function traitsDebout() {
    return [...svg.querySelectorAll("line.t-lentille, .t-image > line, line.t-objet, line.t-diaphragme, line.t-retine, line.t-champ-limite, .t-image-diaph > line")].map(l => {
      const x1 = +l.getAttribute("x1"), x2 = +l.getAttribute("x2"), y1 = +l.getAttribute("y1"), y2 = +l.getAttribute("y2");
      return Math.abs(x1 - x2) > 0.5 ? null : { x: x1, y0: Math.min(y1, y2), y1: Math.max(y1, y2), demi: (parseFloat(getComputedStyle(l).strokeWidth) || 2) / 2 };
    }).filter(Boolean);
  }
  const corpsEtiquette = b => ({ x: b.x, y: b.y + b.height * 0.24, width: b.width, height: b.height * 0.58 });
  const barreEtiquette = (b, t) => t.x + t.demi > b.x + 1.5 && t.x - t.demi < b.x + b.width - 1.5 && t.y1 > b.y + b.height * 0.24 && t.y0 < b.y + b.height * 0.82;
  // Ce qu'on touche pour répondre (pastille numérotée d'une proposition, point à relier et son numéro) a dû se poser sur un nom
  // du dessin : le nom se range au plus près, à côté, au-dessous ou au-dessus. Jamais sous un trait du dessin, et jamais loin :
  // le nom d'un point de l'axe (F'₂, A₁…) posé trois carreaux plus loin ferait croire que le point est ailleurs. Sans place
  // proche, il reste où il est. genes : des rectangles { x0, y0, x1, y1 }.
  function ecarterEtiquettes(genes) {
    try {
      const sous = (g, b) => g.x1 > b.x && g.x0 < b.x + b.width && g.y1 > b.y && g.y0 < b.y + b.height;
      const traits = traitsDebout();
      etiquettesFixes().forEach(t => {
        const b = t.getBBox();
        if (!b.width) return;
        const gene = genes.find(g => sous(g, b));
        if (!gene) return;
        const autres = etiquettesFixes().filter(o => o !== t).map(o => o.getBBox()).filter(o => o.width > 0).map(corpsEtiquette);
        const libre = ([dx, dy]) => {
          const q = { x: b.x + dx, y: b.y + dy, width: b.width, height: b.height }, c = corpsEtiquette(q);
          return q.x >= 2 && q.x + q.width <= W - 2 && q.y >= 2 && q.y + q.height <= H - 2
            && !toucheBoite(autres, c.x, c.y, c.x + c.width, c.y + c.height) && !genes.some(g => sous(g, q)) && !traits.some(u => barreEtiquette(q, u));
        };
        const loin = Math.abs(b.y + b.height / 2 - H / 2) < 45 ? 34 : 60, pas = d => Math.abs(d[0]) + Math.abs(d[1]);
        const essais = [[gene.x0 - 3 - (b.x + b.width), 0], [gene.x1 + 3 - b.x, 0], [0, gene.y1 + 3 - b.y], [0, gene.y0 - 3 - (b.y + b.height)]];
        traits.forEach(u => essais.push([u.x - u.demi - 2.5 - (b.x + b.width), 0], [u.x + u.demi + 2.5 - b.x, 0]));
        const d = essais.filter(e => pas(e) <= loin).sort((e, f) => pas(e) - pas(f)).find(libre);
        if (!d) return;
        if (d[0]) t.setAttribute("x", +t.getAttribute("x") + d[0]);
        if (d[1]) t.setAttribute("y", +t.getAttribute("y") + d[1]);
      });
    } catch (e) {}
  }
  function etiquettesFixes() { return [...svg.querySelectorAll("text.t-label")].filter(x => !x.closest(".t-cible, .t-candidat, .t-poignee, .s-emplacement, .s-zone") && !x.classList.contains("numero")); }
  function decollerEtiquettes() {
    try {
      const boites = etiquettesFixes().map(x => ({ x, b: x.getBBox() })).filter(o => o.b.width > 0);
      const M = 2;
      const bouger = (o, dx, dy) => {
        if (dx) o.x.setAttribute("x", (parseFloat(o.x.getAttribute("x")) || 0) + dx);
        if (dy) o.x.setAttribute("y", (parseFloat(o.x.getAttribute("y")) || 0) + dy);
        o.b = { x: o.b.x + dx, y: o.b.y + dy, width: o.b.width, height: o.b.height };
      };
      const dedans = b => b.x >= M - 0.5 && b.y >= M - 0.5 && b.x + b.width <= W - M + 0.5 && b.y + b.height <= H - M + 0.5;
      const recouvre = (a, b) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
      boites.forEach(o => {
        const b = o.b;
        if (b.x + b.width < 0 || b.x > W || b.y + b.height < 0 || b.y > H) return;      // entièrement dehors : son point n'est pas sur la feuille
        const dx = b.x < M ? M - b.x : b.x + b.width > W - M ? W - M - b.x - b.width : 0;
        const dy = b.y < M ? M - b.y : b.y + b.height > H - M ? H - M - b.y - b.height : 0;
        if (dx || dy) bouger(o, dx, dy);
      });
      for (let i = 0; i < boites.length; i++) for (let j = i + 1; j < boites.length; j++) {
        const a = boites[i].b, b = boites[j].b;
        if (!recouvre(a, b)) continue;
        const bas = a.y + a.height - b.y + 1, haut = -(b.y + b.height - a.y + 1), droite = a.x + a.width - b.x + 2, gauche = -(b.x + b.width - a.x + 2);
        const essais = (b.y + b.height / 2 >= a.y + a.height / 2 ? [[0, bas], [0, haut]] : [[0, haut], [0, bas]])
          .concat(b.x + b.width / 2 >= a.x + a.width / 2 ? [[droite, 0], [gauche, 0]] : [[gauche, 0], [droite, 0]]);
        const place = ([dx, dy]) => ({ x: b.x + dx, y: b.y + dy, width: b.width, height: b.height });
        const visible = dedans(b);                // une étiquette hors de la feuille ne compte pas : on ne la ramène pas
        const choix = essais.find(e => (!visible || dedans(place(e))) && !boites.some((o, k) => k < j && recouvre(o.b, place(e))))
          || essais.find(e => !visible || dedans(place(e))) || essais[0];
        bouger(boites[j], choix[0], choix[1]);
      }
      // 3. aucune n'est barrée par un trait vertical du dessin (une lentille posée sur un foyer, la flèche d'une image qui
      //    descend sur F'₁ et F₂, la barre d'un champ sur le pied A de l'objet) : elle se range juste à côté du trait.
      //    (pas 3 et 4 : sur un montage d'optique seulement, les schémas de vision et de mécanique sont réglés à la main)
      const traits = traitsDebout(), corps = corpsEtiquette, barre = barreEtiquette, montage = !!S && !S.schema && !S.meca && !S.zoom;
      // (en fin de geste, les pastilles et les points à relier sont encore sur la feuille : une étiquette ne se range pas dessous)
      const ronds = [...svg.querySelectorAll("circle.t-numero-fond, circle.t-poignee-point")].map(c => {
        const x = +c.getAttribute("cx"), y = +c.getAttribute("cy"), r = c.classList.contains("t-poignee-point") ? 10 : grosTexte() ? 17 : 12;
        return { x0: x - r, y0: y - r, x1: x + r, y1: y + r };
      });
      const sousRond = q => ronds.some(g => g.x1 > q.x && g.x0 < q.x + q.width && g.y1 > q.y && g.y0 < q.y + q.height);
      if (montage && traits.length) boites.forEach((o, j) => {
        const b = o.b;
        if (b.width > 44 || !dedans(b) || o.x.textContent === "+") return;          // une longue légende ne bouge pas pour un trait
        const t = traits.find(u => barre(b, u));
        if (!t) return;
        const gauche = t.x - t.demi - 2.5 - (b.x + b.width), droite = t.x + t.demi + 2.5 - b.x;
        const place = dx => ({ x: b.x + dx, y: b.y, width: b.width, height: b.height });
        const libre = dx => { const q = place(dx); return dedans(q) && !sousRond(q) && !boites.some((a, k) => k !== j && recouvre(corps(a.b), corps(q))) && !traits.some(u => barre(q, u)); };
        const dx = (Math.abs(gauche) <= Math.abs(droite) + 0.5 ? [gauche, droite] : [droite, gauche]).find(libre);
        if (dx !== undefined) { bouger(o, dx, 0); return; }
        // Ni à gauche ni à droite de ce trait (d'autres traits ou d'autres noms tout près, objectif photo et son iris) :
        // la place libre la plus proche, à côté d'un trait voisin, ou au-dessus ou au-dessous du bout du trait, sans
        // s'éloigner de ce qu'elle nomme
        const libre2 = ([ex, ey]) => { const q = { x: b.x + ex, y: b.y + ey, width: b.width, height: b.height }; return dedans(q) && !sousRond(q) && !boites.some((a, k) => k !== j && recouvre(corps(a.b), corps(q))) && !traits.some(u => barre(q, u)); };
        const loin = Math.abs(b.y + b.height / 2 - H / 2) < 45 ? 34 : 60, pas = e => Math.abs(e[0]) + Math.abs(e[1]);
        const essais = [[0, t.y0 - 2 - (b.y + b.height * 0.82)], [0, t.y1 + 2 - (b.y + b.height * 0.24)]];
        traits.forEach(u => essais.push([u.x - u.demi - 2.5 - (b.x + b.width), 0], [u.x + u.demi + 2.5 - b.x, 0]));
        const e = essais.filter(e => pas(e) <= loin).sort((e, f) => pas(e) - pas(f)).find(libre2);
        if (e) bouger(o, e[0], e[1]);
      });
      // 4. deux noms côte à côte sur la même ligne gardent un blanc entre eux (« F₂B₁ » se lirait comme un seul nom)
      const blancVoulu = grosTexte() ? 5 : 3;
      if (montage) for (let i = 0; i < boites.length; i++) for (let j = i + 1; j < boites.length; j++) {
        const a = boites[i].b, b = boites[j].b, ca = corps(a), cb = corps(b);
        if (boites[j].x.textContent === "+" || !dedans(a) || !dedans(b) || Math.min(ca.y + ca.height, cb.y + cb.height) - Math.max(ca.y, cb.y) < 3) continue;      // pas sur la même ligne
        const blanc = Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width);
        if (blanc < -1.5 || blanc >= blancVoulu - 0.5) continue;
        const dx = (b.x + b.width / 2 >= a.x + a.width / 2 ? 1 : -1) * (blancVoulu - blanc);
        const q = { x: b.x + dx, y: b.y, width: b.width, height: b.height };
        if (dedans(q) && !sousRond(q) && !boites.some((o, k) => k !== j && k !== i && recouvre(corps(o.b), corps(q))) && !traits.some(u => barre(q, u))) bouger(boites[j], dx, 0);
      }
    } catch (e) {}
  }
  // Un endroit de la feuille est-il libre d'étiquette ? (pour poser un numéro, un réticule en attente)
  function boitesEtiquettes() { try { return etiquettesFixes().map(x => x.getBBox()).filter(b => b.width > 0); } catch (e) { return []; } }
  const toucheBoite = (bs, x0, y0, x1, y1) => bs.some(b => b.x < x1 && b.x + b.width > x0 && b.y < y1 && b.y + b.height > y0);
  // ---------------- Retour, boutons ----------------
  function retour(html, classe, pose, enEssai) {
    const zone = $("jeu-retour");
    // Pendant un 2e essai, le message passe sous les boutons : rien ne saute sous le pointeur
    const cmd = document.querySelector(".jeu-commandes"); if (cmd) cmd.classList.toggle("deuxieme-essai", !!enEssai);
    $("ecran-jeu").dataset.retour = enEssai ? "essai" : (classe || "dit");
    zone.className = "jeu-retour " + (classe || "");
    zone.innerHTML = '<img class="jeu-compagnon" alt="" width="56" height="62"><div class="jeu-message"></div>';
    zone.querySelector(".jeu-message").innerHTML = html;
    if (typeof montrerCompagnon === "function") montrerCompagnon(zone.querySelector(".jeu-compagnon"), pose || (classe === "bien" ? "bouche-ouverte" : "pensif"));
    else zone.querySelector(".jeu-compagnon").remove();
  }
  // Après une réponse : le premier bouton (Continuer, Réessayer, Niveau suivant) prend le focus, Entrée suffit pour avancer
  function focusAction() { const b = $("jeu-actions").querySelector("button:not(:disabled)"); if (b) b.focus({ preventScroll: true }); }
  const etroit = () => typeof matchMedia === "function" && matchMedia("(max-width: 720px)").matches;
  const sansMouvement = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Au téléphone, la correction qui arrive est ramenée à l'écran (sans cacher le dessin plus que nécessaire)
  // garderDessin : pendant un 2e essai, le dessin doit rester à l'écran (on y rejoue), quitte à laisser une partie du message dessous
  function montrerRetour(garderDessin) {
    // dessin dans sa colonne, collant : grand écran, ou téléphone tenu à l'horizontale (même règle que style.css, 13.2)
    const large = typeof matchMedia === "function" && matchMedia("(min-width: 1000px), (min-width: 721px) and (max-height: 500px)").matches;
    if (garderDessin && !large) cadrer(document.querySelector(".jeu-dessin"), true, true, "milieu");
    else cadrer(garderDessin ? document.querySelector(".jeu-dessin") : $("jeu-retour"), true, true, false);
  }
  function remettreActions() { const f = $("fin-suite"); if (f) f.remove(); }
  function effacerRetour() {
    remettreActions();
    const cmd = document.querySelector(".jeu-commandes"); if (cmd) cmd.classList.remove("deuxieme-essai"); $("ecran-jeu").removeAttribute("data-retour"); $("jeu-retour").innerHTML = ""; $("jeu-retour").className = "jeu-retour"; }
  // « 1. Il passe par F' » : le numéro dans une pastille, comme sur le dessin. Le texte lu et copié reste « 1. … »
  function pastilleChoix(n) {
    const f = document.createDocumentFragment(), p = document.createElement("span"), s = document.createElement("span");
    p.className = "choix-num"; p.textContent = n;
    s.className = "choix-sep"; s.textContent = ". ";
    f.append(p, s);
    return f;
  }
  function boutons(liste) {
    const zone = $("jeu-actions");
    zone.innerHTML = "";
    setTimeout(() => {
      const nb2 = zone.querySelectorAll(".choix-rayon").length;
      if (nb2 > 1 && typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches && !zone.querySelector(".aide-touches")) {
        const a = document.createElement("p"); a.className = "aide-touches"; a.textContent = "Au clavier : touches 1 à " + nb2 + " pour choisir."; zone.appendChild(a);
      }
    }, 0);
    liste.forEach(([texteBouton, action, classe]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "bouton " + (classe || "");
      const num = /\bchoix-rayon\b/.test(classe || "") && /^(\d+)\. ([\s\S]+)$/.exec(texteBouton);
      if (num) b.append(pastilleChoix(num[1]), num[2]); else b.textContent = texteBouton;
      b.onclick = action;
      zone.appendChild(b);
    });
    return zone;
  }

  // ======================================================================
  //  LES SIX GESTES. Chaque geste dessine, attend l'élève, puis appelle
  //  fini(juste, messageHTML) et ajoute ce qu'il a trouvé à S.revele.
  // ======================================================================

  // Règle commune des questions à choix : avec 3 propositions ou plus, une première erreur laisse un 2e essai
  // (le choix faux est grisé, on dit pourquoi) ; la 2e erreur donne la réponse. Avec 2 propositions, la réponse est donnée tout de suite.
  function deuxEssais(nbChoix) {
    let rate = false;
    return {
      rate: () => rate,
      essai(juste, i, groupes, pourquoi) {
        if (juste || rate || nbChoix < 3) return false;
        rate = true;
        if (etat) etat.essaisFaux = (etat.essaisFaux || 0) + 1;
        const b = [...document.querySelectorAll("#jeu-actions .choix-rayon")][i];
        if (b) { b.disabled = true; b.classList.add("mauvais"); b.classList.remove("choisi"); b.setAttribute("aria-pressed", "false"); }
        if (groupes && groupes[i]) { groupes[i].classList.add("t-faux"); groupes[i].style.pointerEvents = "none"; }
        retour("<p><b>Faux.</b> " + pourquoi + "</p><p>Encore un essai : choisis une autre réponse.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        const autre = document.querySelector("#jeu-actions .choix-rayon:not(:disabled)");
        if (autre) autre.focus({ preventScroll: true });
        montrerRetour(true);
        return true;
      }
    };
  }

  // ---------- Viser juste : la réponse la plus proche du doigt ----------
  // Sur le dessin, les zones à toucher de deux réponses voisines se recouvrent, et c'est la dernière dessinée qui recevait
  // l'appui : à 8 pixels du centre d'un numéro, un appui sur vingt validait la réponse d'à côté (une étoile perdue à cause
  // du doigt). On compte donc la réponse la plus proche de l'endroit touché. Pile entre deux rayons, là où ils partent tous
  // du même point : rien n'est validé, les numéros battent une fois et l'élève touche plus loin.
  // distances : p => [distance à chaque réponse] ; groupes : les dessins, dans le même ordre.
  function viseur(groupes, distances, doute) {
    const viser = p => {
      const d = distances(p);
      let i = 0;
      d.forEach((x, k) => { if (x < d[i]) i = k; });
      if (doute && d.some((x, k) => k !== i && x - d[i] < doute)) return -1;
      return groupes[i].classList.contains("t-faux") ? -2 : i;
    };
    S.viser = viser;
    // e : l'appui ; i : la réponse dessinée sous lui ; action(i) : la valider
    return (e, i, action) => {
      const p = e.clientX || e.clientY ? pointDessin(e) : null;          // appui sans position (clavier, lecteur d'écran) : la réponse visée
      const k = p ? viser(p) : i;
      if (k >= 0) { action(k); return; }
      if (k === -1) { svg.classList.remove("t-hesite"); void svg.getBoundingClientRect(); svg.classList.add("t-hesite"); }
    };
  }
  const versPoints = pts => p => pts.map(q => Math.hypot(p.x - q.x, p.y - q.y));

  // ---------- 1. rayon : choisir le trajet après une lentille ----------
  const TEXTES_RAYON = {
    juste: {
      parallele: [{ t: "Il passe par le foyer image F'", p: "Tout rayon parallèle à l'axe ressort en passant par F', le foyer image." },
                  { t: "Il s'écarte de l'axe, comme s'il venait de F'", p: "Avec une lentille divergente, le rayon parallèle ressort comme s'il venait du foyer image F', situé avant la lentille." }],
      O: [{ t: "Il continue tout droit, sans être dévié", p: "Au centre optique O, la lentille se comporte comme une lame à faces parallèles très fine : le rayon n'est pas dévié." }],
      F: [{ t: "Il ressort parallèle à l'axe", p: "Un rayon qui passe par le foyer objet F ressort parallèle à l'axe (c'est la règle du rayon parallèle, à l'envers)." },
          { t: "Il ressort parallèle à l'axe", p: "Avec une lentille divergente, le foyer objet F est après la lentille : un rayon qui se dirige vers F ressort parallèle à l'axe." }]
    },
    droit: { t: "Il continue tout droit", p: "Seul le rayon qui passe par le centre O n'est pas dévié. Celui-ci est dévié par la lentille." },
    parallele: { t: "Il ressort parallèle à l'axe", p: "C'est le rayon qui passe par le foyer objet F qui ressort parallèle à l'axe, pas celui-ci." },
    parFp: { t: "Il passe par le foyer image F'", p: "Ne confonds pas les deux foyers : passer par F avant la lentille donne un rayon parallèle après, et inversement." },
    envers: [{ t: "Il s'écarte de l'axe", p: "C'est ce que ferait une lentille <b>divergente</b>. Ici la lentille est convergente : le rayon se rabat vers l'axe." },
             { t: "Il se rapproche de l'axe et passe par un foyer situé après la lentille", p: "C'est le comportement d'une lentille <b>convergente</b>. Ici la lentille est divergente : le rayon s'écarte de l'axe." }],
    miroir: { t: "Il repart de l'autre côté, comme sur un miroir", p: "Une lentille ne réfléchit pas la lumière : elle la laisse passer. Par O, le rayon garde sa direction." }
  };
  // Pourquoi une proposition est fausse, dit au 1er essai sans désigner la bonne
  const INDICES_RAYON = {
    droit: "Un rayon ne traverse une lentille sans être dévié que s'il passe par son centre O. Est-ce le cas de celui-ci ?",
    parallele: "Ressortir parallèle à l'axe, c'est ce que fait un rayon qui est d'abord passé par le foyer objet F. Est-ce le cas ici ?",
    parFp: "F et F' ne jouent pas le même rôle : l'un concerne le rayon avant la lentille, l'autre le rayon après.",
    envers: "Regarde le type de lentille : une convergente rabat le rayon vers l'axe, une divergente l'en écarte.",
    miroir: "Une lentille transmet la lumière : le rayon continue vers la droite, il ne repart pas comme sur un miroir."
  };
  function candidatsRayon(L, yL, s, par) {
    const juste = s - yL / L.f, conv = L.f > 0;
    const j = TEXTES_RAYON.juste[par] || TEXTES_RAYON.juste.O;
    const liste = [{ s: juste, juste: true, ...(j[conv ? 0 : 1] || j[0]) }];
    const faux = {
      droit: s, parallele: 0, parFp: -yL / L.f, envers: s + yL / L.f, miroir: -s
    };
    const ordre = par === "O" ? ["parallele", "miroir", "envers"] : par === "F" ? ["droit", "parFp", "envers", "miroir"] : ["droit", "envers", "parFp", "miroir"];
    const ecart = (a, b) => Math.abs(Math.atan(a * S.sy / S.sx) - Math.atan(b * S.sy / S.sx));
    for (const cle of ordre) {
      if (liste.length === 3) break;
      const v = faux[cle];
      if (liste.some(c => ecart(c.s, v) < 0.07)) continue;
      const tx = Array.isArray(TEXTES_RAYON[cle]) ? TEXTES_RAYON[cle][conv ? 0 : 1] : TEXTES_RAYON[cle];
      liste.push({ s: v, juste: false, t: tx.t, p: tx.p, indice: INDICES_RAYON[cle] });
    }
    return melangerEtape(liste);
  }
  function gesteRayon(E, fini) {
    const k = Optique.indexLentille(S.sys, E.apres), L = S.sys.lentilles[k];
    const par = (E.rayon && E.rayon.par) || "parallele";
    const r = Optique.rayonType(S.sys, k, par);
    const r0 = Optique.versEspaceObjet(S.sys, r);
    dessiner();
    // Rayon incident jusqu'à la lentille, puis les propositions numérotées
    tracerRayon(r0, xDepart(), L.x, "t-encours", false);
    placerLegendeInfini();
    if (par === "F") el("circle", { cx: X(L.x - L.f), cy: H / 2, r: 7, class: "t-repere" });
    const liste = candidatsRayon(L, r.y, r.s, par);
    const P = { x: X(L.x), y: Y(r.y) }, xFin = xArret(k);
    const occupe = [...svg.querySelectorAll("text.t-label")].map(t => { try { const b = t.getBBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; } catch (e) { return null; } }).filter(Boolean);
    const bordX = grosTexte() ? 21 : 16, bordY = grosTexte() ? 22 : 20;       // la pastille reste entière dans la feuille (plus grosse sur téléphone)
    const pastilles = [];
    const lignes = liste.map((c, i) => {
      const fin = { x: X(xFin), y: Y(r.y + c.s * (xFin - L.x)) };
      const groupe = el("g", { class: "t-candidat" });
      el("line", { x1: P.x, y1: P.y, x2: fin.x, y2: fin.y, class: "t-candidat-trait" }, groupe);
      el("line", { x1: P.x, y1: P.y, x2: fin.x, y2: fin.y, class: "t-zone-clic" }, groupe);
      // Le numéro se pose là où il gêne le moins : loin des étiquettes du dessin et des autres numéros, dans le cadre
      let lx, ly, mieux = -1;
      [0.72, 0.6, 0.84, 0.5, 0.92, 0.4].forEach(t => {
        let x = P.x + (fin.x - P.x) * t, y = P.y + (fin.y - P.y) * t;
        if (y < bordY || y > H - bordY || x > W - bordX || x < bordX) return;
        const libre = Math.min(...occupe.map(o => Math.hypot(o.x - x, o.y - y)), 999);
        if (libre > mieux + 4) { mieux = libre; lx = x; ly = y; }
      });
      // Aucune de ces places n'est sur la feuille (rayon qui sort vite du cadre) : on cherche tout le long du rayon
      if (lx === undefined) for (let t = 0.08; t < 0.97; t += 0.04) {
        const x = P.x + (fin.x - P.x) * t, y = P.y + (fin.y - P.y) * t;
        if (y < bordY || y > H - bordY || x > W - bordX || x < bordX) continue;
        const libre = Math.min(...occupe.map(o => Math.hypot(o.x - x, o.y - y)), 999);
        if (libre > mieux + 4) { mieux = libre; lx = x; ly = y; }
      }
      // Toujours rien (le rayon longe un bord de la feuille, ou la quitte tout de suite) : la pastille se pose au plus près
      // de la partie visible de son rayon, sans recouvrir une autre pastille
      if (lx === undefined) {
        const dx = fin.x - P.x, dy = fin.y - P.y;
        let t0 = 0, t1 = 1;
        [[-dx, P.x], [dx, W - P.x], [-dy, P.y], [dy, H - P.y]].forEach(([d, q]) => { if (!d) return; if (d < 0) t0 = Math.max(t0, q / d); else t1 = Math.min(t1, q / d); });
        const serre = t => ({ x: Math.max(bordX, Math.min(W - bordX, P.x + dx * t)), y: Math.max(bordY, Math.min(H - bordY, P.y + dy * t)) });
        const places = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9].map(f => serre(t0 + (t1 - t0) * f));
        const dist = q => Math.min(...pastilles.map(o => Math.hypot(o.x - q.x, o.y - q.y)), 999);
        const q = places.find(q => dist(q) >= (grosTexte() ? 36 : 26)) || places.reduce((a, b) => dist(b) > dist(a) ? b : a);
        lx = q.x; ly = q.y;
      }
      pastilles.push({ x: lx, y: ly });
      occupe.push({ x: lx, y: ly });
      el("circle", { cx: lx, cy: ly, r: 12, class: "t-numero-fond" }, groupe);
      texte(lx, ly + 5, String(i + 1), "centre numero", groupe);
      groupe.addEventListener("click", e => auPlusPres(e, i, choisir));
      return groupe;
    });
    // Un numéro touché l'emporte ; ailleurs, le rayon le plus proche
    const auPlusPres = viseur(lignes, p => {
      const n = versPoints(pastilles)(p), pres = Math.min(...n) < (grosTexte() ? 24 : 17);
      return pres ? n.map(d => d * 9) : lignes.map(g => {
        const l = g.querySelector(".t-zone-clic"), [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map(a => +l.getAttribute(a)), dx = x2 - x1, dy = y2 - y1;
        const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(x1 + t * dx - p.x, y1 + t * dy - p.y);
      });
    }, 5);
    // Des pastilles se recouvrent (rayons très courts entre deux lentilles proches, éventail serré près du bord au téléphone) :
    // elles cachaient les numéros et les rayons. Elles se rangent en colonne, chacune sur son rayon, à la première abscisse où
    // les rayons se sont assez écartés. Si c'est après la lentille suivante, le rayon proposé s'arrête toujours à cette
    // lentille : seul un prolongement en pointillés fins mène à son numéro.
    {
      const rP = grosTexte() ? 17 : 12, ecart = 2 * rP + 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), loin = (a, b) => dist(a, b) >= ecart;
      if (pastilles.some((a, i) => pastilles.some((b, j) => j > i && dist(a, b) < 2 * rP - 2))) {
        const xL = X(xFin), suivante = xL < W - 1;          // une lentille suit ; sinon les rayons vont jusqu'au bord de la feuille
        const dirs = liste.map(c => { const fx = xL - P.x, fy = Y(r.y + c.s * (xFin - L.x)) - P.y, n = Math.hypot(fx, fy) || 1; return { ux: fx / n, uy: fy / n, long: n }; });
        const point = (d, t) => ({ x: P.x + d.ux * t, y: P.y + d.uy * t });
        const dedans = (q, mx, my) => q.x >= mx && q.x <= W - mx && q.y >= my && q.y <= H - my;
        let noms = [], debout = [];
        try {
          noms = etiquettesFixes().map(t => t.getBBox()).filter(b => b.width > 0)
            .concat([...svg.querySelectorAll("line.t-foyer")].map(l => ({ x: +l.getAttribute("x1") - 2, y: H / 2 - 5, width: 4, height: 10 })));
          debout = traitsDebout();
        } catch (e) {}
        const degage = q => !toucheBoite(noms, q.x - rP - 1, q.y - rP - 1, q.x + rP + 1, q.y + rP + 1)
          && !debout.some(u => Math.abs(u.x - q.x) < rP + 1 && q.y > u.y0 - rP && q.y < u.y1 + rP);
        const colonne = x => dirs.map(d => point(d, (x - P.x) / Math.max(d.ux, 0.05)));
        const surLentille = x => suivante && Math.abs(x - xL) < rP + 4;           // jamais à cheval sur la lentille suivante
        const separes = qs => qs.every((a, i) => qs.every((b, j) => j <= i || loin(a, b)));
        // 1. En colonne, sans cacher un nom, un foyer ni un trait du montage, et loin des bords
        let places = null;
        for (let x = P.x + rP + 4; x <= W - bordX && !places; x += 2) {
          if (surLentille(x)) continue;
          const qs = colonne(x);
          if (qs.every(q => dedans(q, bordX, bordY) && degage(q)) && separes(qs)) places = qs;
        }
        // 2. Éventail trop serré jusqu'au bord de la feuille : la colonne la plus à droite, les pastilles écartées juste ce
        //    qu'il faut vers le haut et le bas (chacune reste traversée par son rayon)
        if (!places) for (let x = W - bordX; x >= P.x + rP + 4 && !places; x -= 2) {
          if (surLentille(x)) continue;
          const qs = colonne(x), ordre = qs.map((q, i) => i).sort((a, b) => qs[a].y - qs[b].y), ys = ordre.map(i => qs[i].y);
          for (let tour = 0; tour < 30; tour++) for (let k = 0; k + 1 < ys.length; k++) {
            const manque = ecart - (ys[k + 1] - ys[k]);
            if (manque > 0) { ys[k] -= manque / 2; ys[k + 1] += manque / 2; }
          }
          const es = qs.map(q => ({ x: q.x, y: q.y }));
          ordre.forEach((i, k) => { es[i].y = ys[k]; });
          if (es.every((q, i) => Math.abs(q.y - qs[i].y) <= rP - 6 && dedans(q, bordX, rP + 1) && degage(q)) && separes(es)) places = es;
        }
        // 3. Entre deux lentilles proches, quitte à passer sur un nom (il se rangera à côté) : en colonne, sinon chacun avance
        //    sur son prolongement jusqu'à ne plus toucher les autres ; faute de place il reste où il est
        if (!places && suivante) {
          for (let x = xL + rP + 4; x <= W - rP - 1 && !places; x += 2) {
            const qs = colonne(x);
            if (qs.every(q => dedans(q, rP + 1, rP + 1)) && separes(qs)) places = qs;
          }
          if (!places) {
            const pos = pastilles.map(q => ({ x: q.x, y: q.y }));
            places = dirs.map((d, i) => {
              for (let t = d.long + rP + 4; t < 700; t += 3) {
                const c = point(d, t);
                if (!dedans(c, rP + 1, rP + 1)) break;
                if (pos.every((o, j) => j === i || loin(o, c))) { pos[i] = c; return c; }
              }
              return null;
            });
          }
        }
        if (places) places.forEach((q, i) => {
          if (!q) return;
          const g = lignes[i], bout = point(dirs[i], dirs[i].long);
          const rond = g.querySelector("circle.t-numero-fond"), chiffre = g.querySelector("text"), zone = g.querySelector(".t-zone-clic");
          if (suivante && q.x > bout.x + 0.5) {
            g.insertBefore(el("line", { x1: bout.x, y1: bout.y, x2: q.x, y2: q.y, class: "t-candidat-suite" }, g), rond);
            // (la zone à toucher suit le prolongement, un peu moins large pour ne pas mordre sur la pastille voisine)
            zone.setAttribute("x2", q.x); zone.setAttribute("y2", q.y);
            zone.style.strokeWidth = Math.min(grosTexte() ? 44 : 26, 2 * (ecart - rP - 1)) + "px";
          }
          rond.setAttribute("cx", q.x); rond.setAttribute("cy", q.y);
          chiffre.setAttribute("x", q.x); chiffre.setAttribute("y", q.y + 5);
          pastilles[i].x = q.x; pastilles[i].y = q.y;
        });
      }
    }
    // Une pastille a dû se poser sur un nom du dessin (rayon court, ou qui quitte la feuille tout de suite) : le nom se range à côté
    { const rP = grosTexte() ? 17 : 12; ecarterEtiquettes(pastilles.map(q => ({ x0: q.x - rP, y0: q.y - rP, x1: q.x + rP, y1: q.y + rP }))); }
    boutons(liste.map((c, i) => [(i + 1) + ". " + c.t, () => choisir(i), "secondaire choix-rayon"]));
    let repondu = false;
    const essais = deuxEssais(liste.length);
    function choisir(i) {
      if (repondu) return;
      if (essais.essai(liste[i].juste, i, lignes, liste[i].indice || "Regarde par où passe le rayon avant la lentille (parallèle à l'axe, par le centre ou par un foyer).")) return;
      repondu = true;
      const cache = false;
      lignes.forEach((g, n) => g.classList.add(liste[n].juste && !cache ? (essais.rate() && n === i ? "t-corrige" : "t-juste") : (n === i ? "t-faux" : g.classList.contains("t-faux") ? "t-faux" : "t-ecarte")));
      document.querySelectorAll("#jeu-actions button").forEach((b, n) => {
        b.disabled = true;
        if (liste[n].juste && !cache) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais");
      });
      // Le bon rayon passe des tirets au trait plein en se traçant, depuis la lentille
      { const l = lignes[liste.findIndex(x => x.juste)]?.querySelector(".t-candidat-trait"); if (l) { l.setAttribute("pathLength", 1); l.classList.add("t-trouve"); } }
      if (!cache) S.revele.push({ type: "rayon", r0, debut: xDepart(), fin: xFin });
      const c = liste[i], bon = liste.find(x => x.juste);
      const deuxieme = essais.rate();
      fini(c.juste && !deuxieme, c.juste ? "<p><b>" + (deuxieme ? "Juste au 2e essai." : "Juste.") + "</b> " + c.p + "</p>" : "<p><b>Faux.</b> " + c.p + "</p><p><b>La bonne réponse :</b> " + bon.p + "</p>", false, c.juste && deuxieme);
    }
  }

  // ---------- 2. placer : construire, puis poser un point ----------
  // L'élève construit comme sur sa copie : il trace ses rayons (deux points : le départ, puis un point par où le
  // rayon passe), les prolonge en pointillés si besoin, puis pose le point à leur croisement. Le point s'aimante
  // aux croisements, aux points du dessin (foyers, centres, B…), au quadrillage et à l'axe : un point posé sur une
  // construction juste est exactement à la bonne place.
  let nettoyerGlisser = () => {};
  // Ce qu'il faut placer, calculé : { x, y, axe (glisse seulement sur l'axe), nom, revele, verif }
  function cible(E) {
    const sys = S.sys;
    if (E.quoi === "image") {
      const k = Optique.indexLentille(sys, E.apres), im = S.ch[k + 1];
      return { x: im.x, y: im.h, nom: nomImage(k, "B"), k, revele: [{ type: "image", k }],
        verif: "O" + (sys.lentilles.length > 1 ? bas[k + 1] : "") + "A" + (sys.lentilles.length > 1 ? bas[k + 1] : "'") + " = " + nb(im.x - sys.lentilles[k].x, 1, true) + " mm" };
    }
    if (E.quoi === "image-diaphragme") {
      const d = sys.diaphragmes.find(x => x.nom === E.diaphragme), im = Optique.imageDiaphragme(sys, d);
      return { x: im.x, y: im.rayon, nom: d.nom + "′", revele: [{ type: "imageDiaphragme", im }],
        verif: "image de " + d.nom + " : à " + nb(im.x, 1, true) + " mm, rayon " + nb(im.rayon, 1) + " mm" };
    }
    if (E.quoi === "foyer-image" || E.quoi === "foyer-objet") {
      const F = E.quoi === "foyer-image" ? Optique.foyerImage(sys) : Optique.foyerObjet(sys);
      const nom = E.quoi === "foyer-image" ? "F'" : "F";
      return { x: F.x, y: 0, axe: true, nom, revele: [{ type: "point", x: F.x, nom }],
        verif: "foyer " + (E.quoi === "foyer-image" ? "image" : "objet") + " du système à x = " + nb(F.x, 1, true) + " mm ; focale f' = " + nb(F.f, 1, true) + " mm" };
    }
    if (E.quoi === "remotum" || E.quoi === "punctum") {
      const x = E.quoi === "remotum" ? Optique.remotum(sys) : Optique.punctum(sys);
      const nom = E.quoi === "remotum" ? "R" : "P";
      return { x, y: 0, axe: true, nom, revele: [{ type: "point", x, nom }],
        verif: "H" + nom + " = " + nb((x - sys.oeil.x) / 10, 1, true) + " cm" };
    }
    if (E.quoi === "image-retine") {
      const im = Optique.imageOeil(sys), xr = Optique.retine(sys);
      const ecart = im.x - xr;
      const place = Math.abs(ecart) < 0.05 ? "pratiquement sur la rétine" : ecart < 0 ? "devant la rétine (à " + nb(-ecart, 2) + " mm)" : "derrière la rétine (à " + nb(ecart, 2) + " mm)";
      return { x: im.x, y: im.h, nom: "B'", oeil: true, revele: [{ type: "point", x: im.x, y: im.h, nom: "B'", oeil: true }],
        verif: "l'image se forme " + place };
    }
    return null;
  }
  // Croisements, dans le cadre, d'une liste de segments en mm { x1, y1, x2, y2 }
  function croisements(lignes) {
    const v = S.vue, pts = [];
    for (let i = 0; i < lignes.length; i++) for (let j = i + 1; j < lignes.length; j++) {
      const a = lignes[i], b = lignes[j];
      if (a.rayon && a.rayon === b.rayon) continue;                                            // deux morceaux du même rayon
      const ax = a.x2 - a.x1, ay = a.y2 - a.y1, bx = b.x2 - b.x1, by = b.y2 - b.y1;
      const det = ax * by - ay * bx;
      if (Math.abs(det) < 1e-9 * Math.hypot(ax, ay) * Math.hypot(bx, by)) continue;          // parallèles
      const t = ((b.x1 - a.x1) * by - (b.y1 - a.y1) * bx) / det, u = ((b.x1 - a.x1) * ay - (b.y1 - a.y1) * ax) / det;
      if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue;
      const x = a.x1 + t * ax, y = a.y1 + t * ay;
      if (x < v.xmin || x > v.xmax || Math.abs(y) > v.hmax) continue;
      if (!pts.some(p => Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - y) < 1e-6)) pts.push({ x, y, type: "croisement", nom: "un croisement" });
    }
    return pts;
  }
  // Les points du dessin qu'on peut viser ou sur lesquels le point s'aimante : B, A, centres, foyers, bords des
  // ouvertures, images déjà trouvées. Rien en Vision (schéma hors échelle) ni dans l'œil grossi.
  function pointsDuDessin() {
    if (S.vision || S.zoom) return [];
    const sys = S.sys, v = S.vue, pts = [];
    const plus = (x, y, nom) => { if (x >= v.xmin && x <= v.xmax && Math.abs(y) <= v.hmax) pts.push({ x, y, type: "point", nom }); };
    const o = sys.objet;
    if (!o.infini && o.x !== undefined) { plus(o.x, o.h, "B"); plus(o.x, 0, "A"); }
    sys.lentilles.forEach((L, k) => {
      plus(L.x, 0, L.oeil ? "H" : sys.lentilles.length > 1 ? "le centre de " + L.nom : "O");
      if (L.oeil) plus(Optique.retine(sys), 0, "la rétine");
      plus(L.x - L.f, 0, nomFoyer(k, false));
      plus(L.x + L.f, 0, nomFoyer(k, true));
      if (L.rayon) [1, -1].forEach(sg => plus(L.x, sg * L.rayon, "le bord de " + L.nom));
    });
    sys.diaphragmes.filter(d => !d.monture).forEach(d => [1, -1].forEach(sg => plus(d.x, sg * d.rayon, "le bord de " + d.nom)));
    S.revele.forEach(r => {
      if (r.type === "image") { const im = S.ch[r.k + 1]; if (im && !im.infini) { plus(im.x, im.h, nomImage(r.k, "B")); plus(im.x, 0, nomImage(r.k, "A")); } }
      else if (r.type === "point" && !r.oeil) plus(r.x, r.y || 0, r.nom);
      else if ((r.type === "imageDiaphragme" || r.type === "pupille" || r.type === "lucarne") && r.im && !r.im.infini) [1, -1].forEach(sg => plus(r.im.x, sg * r.im.rayon, "le bord de " + (r.im.etiquette || r.im.nom + "′")));
    });
    return pts;
  }

  // ---------- La loupe : au doigt, on voit ce qu'il cache ----------
  // Une copie grossie du dessin, dans un rond au-dessus du doigt, centrée sur le point qu'on tient (ou sur le bout du rayon
  // qu'on tire). Elle ne montre que ce qui est déjà sur la feuille : aucune aide à trouver la réponse.
  const loupe = (() => {
    const D = 124, FOIS = 2;                         // son diamètre en pixels ; le grossissement, par rapport à la feuille à l'écran
    let boite = null, copie = null, vieille = true, cote = 0;
    function cacher() { if (boite) boite.remove(); boite = copie = null; vieille = true; cote = 0; }
    // p : le centre à montrer (unités du dessin) ; e : le doigt ; accroche : le point tient sur un repère
    function montrer(p, e, accroche) {
      const l = svg.getBoundingClientRect();
      if (!l.width) return;
      if (!boite) {
        boite = document.createElement("div");
        boite.className = "loupe-trace"; boite.setAttribute("aria-hidden", "true");
        $("ecran-jeu").appendChild(boite);
      }
      if (vieille) {
        copie = svg.cloneNode(true);
        ["id", "role", "tabindex", "style", "aria-labelledby", "aria-describedby"].forEach(a => copie.removeAttribute(a));
        copie.setAttribute("class", "trace" + ["a-decor", "en-copie"].filter(c => svg.classList.contains(c)).map(c => " " + c).join(""));
        boite.replaceChildren(copie);
        vieille = false;
      }
      const g = svg.querySelector(".t-cible"), g2 = copie.querySelector(".t-cible");
      if (g && g2) g2.setAttribute("transform", g.getAttribute("transform") || "");
      const c = D / FOIS * W / l.width;              // la largeur de feuille vue dans la loupe
      copie.setAttribute("viewBox", (p.x - c / 2) + " " + (p.y - c / 2) + " " + c + " " + c);
      boite.classList.toggle("accroche", !!accroche);
      // Au-dessus du doigt ; sous la barre du haut il n'y a pas la place : à côté, du côté libre, et elle y reste
      const barre = document.querySelector(".jeu-tete").getBoundingClientRect().bottom, haut = e.clientY - D - 34;
      let x = e.clientX, y = haut;
      if (haut < Math.max(0, barre) + 4) { if (!cote) cote = e.clientX < innerWidth / 2 ? 1 : -1; x += cote * (D / 2 + 46); y = Math.max(Math.max(0, barre) + 4, haut); } else cote = 0;
      x = Math.max(D / 2 + 4, Math.min(innerWidth - D / 2 - 4, x));
      boite.style.transform = "translate(" + Math.round(x - D / 2) + "px, " + Math.round(y) + "px)";
    }
    return { montrer, cacher, refaire() { vieille = true; } };
  })();

  const TOL_PLACER = 0.35;   // tolérance la plus large acceptée pour un point posé (en carreaux), hors Vision
  function gestePlacer(E, fini) {
    const c = cible(E);
    if (c.oeil) { S.zoom = true; regler(cadrageOeil(S.sys)); }
    dessiner();
    const sys = S.sys, v = S.vue;
    // Rayons d'aide (pour une image) : tracés jusqu'à la lentille suivante, sauf si l'élève doit tout construire
    const aides = [];
    if (E.quoi === "image" && E.rayons) E.rayons.forEach(par => {
      const r = Optique.rayonType(sys, c.k, par);
      if (r) aides.push(Optique.versEspaceObjet(sys, r));
    });
    if (c.oeil) c.revele.unshift(dessinerFaisceauOeil());
    const fin = xArret(c.k || 0);
    let aidesVisibles = !E.construire;
    if (aidesVisibles) aides.forEach(r0 => tracerRayon(r0, xDepart(), fin, "", false));
    const virtuelle = E.quoi === "image" && c.x < sys.lentilles[c.k].x;
    // L'image se forme derrière la lentille suivante (elle lui sert d'objet virtuel) : les rayons d'aide
    // s'arrêtent avant de se croiser, il faut les prolonger vers l'avant.
    const suivante = E.quoi === "image" ? sys.lentilles[c.k + 1] : null;
    const derriere = !!suivante && !virtuelle && c.x > suivante.x + 1e-6;
    const sens = virtuelle ? "arriere" : derriere ? "avant" : false;
    // Outils de construction : pas en Vision (schéma hors échelle) ni dans l'œil grossi
    const outils = !S.vision && !c.oeil;
    const tolNiveau = E.tolerance !== undefined ? E.tolerance : 0.5;
    const tol = outils ? Math.min(tolNiveau, TOL_PLACER) : tolNiveau;
    const pasX = v.carreauX * S.sx, pasY = v.carreauY * S.sy;
    // L'aimant du quadrillage reste assez court pour ne jamais faire sortir de la tolérance un point bien placé
    const rGrille = Math.min(4, 0.6 * tol * Math.min(pasX, pasY));
    const tactile = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

    // ----- Ce que l'élève construit -----
    const traits = [];        // { p1, segs: [segments en mm], arret: { x, y, lentille } ou null }
    const prolonges = [];     // droites en pointillés ajoutées avec « Prolonger »
    const actes = [];         // pour « Effacer » : le dernier trait ou le dernier prolongement
    let aimants = [], depart = null, survol = null, survolRayon = null, glisseDe = null;
    const gEleve = el("g", { class: "t-eleve", "clip-path": "url(#t-cadre)" });
    const gAccroches = el("g", { class: "t-accroches", "clip-path": "url(#t-cadre)" });
    const viseur = el("g", { class: "t-viseur", "clip-path": "url(#t-cadre)", visibility: "hidden" });
    const viseurH = el("line", { x1: 0, x2: W, y1: 0, y2: 0 }, viseur), viseurV = el("line", { y1: 0, y2: H, x1: 0, x2: 0 }, viseur);
    const apercu = el("line", { class: "t-apercu", visibility: "hidden", x1: 0, y1: 0, x2: 0, y2: 0 });
    // Tous les traits du dessin : ceux du moteur (rayons d'aide, rayons des étapes d'avant) et ceux de l'élève
    const toutes = () => (S.lignes || []).concat(...traits.map(t => t.segs), prolonges);
    // Repères qui apparaissent une fois le départ choisi :
    // - les points à la même hauteur, sur les lentilles et au bord droit (rayon parallèle à l'axe) ;
    // - si l'objet est à l'infini, les points dans la direction de B (rayons incidents parallèles entre eux).
    function guides(P) {
      if (!P) return [];
      const g = [], dansCadre = y => Math.abs(y) <= v.hmax;
      const lentilles = sys.lentilles.filter(L => Math.abs(L.x - P.x) > 1e-6 && L.x >= v.xmin && L.x <= v.xmax);
      if (Math.abs(P.y) > 1e-9) {
        lentilles.forEach(L => g.push({ x: L.x, y: P.y, type: "guide", nom: "la même hauteur, sur " + L.nom }));
        if (P.x < v.xmax - 1e-6) g.push({ x: v.xmax, y: P.y, type: "guide", nom: "la même hauteur, à droite", bord: "droit" });
      }
      if (sys.objet.infini && Math.abs(sys.objet.s) > 1e-9) {
        const y = x => P.y + sys.objet.s * (x - P.x);
        const xg = v.xmin + 9 / S.sx;                                    // un peu à l'intérieur du cadre, pour rester visible
        if (P.x > xg + 1e-6 && dansCadre(y(xg))) g.push({ x: xg, y: y(xg), type: "guide", nom: "la direction de B, à gauche" });
        lentilles.filter(L => L.x > P.x && dansCadre(y(L.x))).forEach(L => g.push({ x: L.x, y: y(L.x), type: "guide", nom: "la direction de B, sur " + L.nom }));
      }
      return g;
    }
    const ecran = a => ({ x: a.bord === "droit" ? W - 9 : X(a.x), y: Y(a.y) });      // où le repère est dessiné
    function redessiner() {
      gEleve.innerHTML = ""; gAccroches.innerHTML = "";
      const ligne = s => {
        el("line", { x1: X(s.x1), y1: Y(s.y1), x2: X(s.x2), y2: Y(s.y2), class: "t-trait-eleve" + (s.pointille ? " t-virtuel" : "") }, gEleve);
        if (!s.pointille) flecheDeSens(X(s.x1), Y(s.y1), X(s.x2), Y(s.y2), gEleve);
      };
      // Le dernier rayon tiré se trace sous les yeux, du départ vers l'arrivée ; un prolongement apparaît. Le dessin est refait
      // au moindre survol : le retard négatif reprend le mouvement là où il en était.
      const neuf = o => {
        const passe = performance.now() - (o.ne || -9999), n = gEleve.childNodes.length;
        return () => { if (passe < 420) [...gEleve.childNodes].slice(n).forEach(x => { x.classList.add("t-neuf"); x.style.setProperty("--deja", -Math.round(passe) + "ms"); if (x.tagName === "line" && !x.classList.contains("t-virtuel")) x.setAttribute("pathLength", 1); }); };
      };
      traits.forEach(t => { const f = neuf(t); t.segs.forEach(ligne); f(); });
      prolonges.forEach(d => { const f = neuf(d); ligne(d); f(); });
      aimants = pointsDuDessin().concat(traits.filter(t => t.arret).map(t => ({ x: t.arret.x, y: t.arret.y, type: "lentille", nom: "l'arrivée sur " + t.arret.lentille })));
      if (outils) croisements(toutes()).forEach(k => { if (!aimants.some(a => meme6(a, k))) aimants.push(k); });
      const rond = (a, r, classe) => { const p = ecran(a); return el("circle", { cx: p.x, cy: p.y, r, class: "t-accroche " + classe }, gAccroches); };
      const origine = glisseDe || depart;
      gAccroches.classList.toggle("en-trace", !!origine);
      // Rayon survolé à la souris : un clic le prolongera
      if (survolRayon) el("line", { x1: X(survolRayon.x1), y1: Y(survolRayon.y1), x2: X(survolRayon.x2), y2: Y(survolRayon.y2), class: "t-survol-rayon" }, gAccroches);
      aimants.forEach(a => {
        if (a.type === "croisement") rond(a, 4, "croisement");
        else if (a.type === "lentille") rond(a, 4, "arrivee");
        else if (outils) rond(a, 6.5, "touchable");
      });
      if (outils) guides(origine).forEach(a => rond(a, 7, "guide"));
      // Souris : le rayon qu'un clic va tracer, du départ au point survolé
      if (depart && !glisseDe && survol && !meme(depart, survol)) { const a = ecran(depart), b = ecran(survol); el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "t-apercu" }, gAccroches); }
      if (origine) rond(origine, 10, "choisi");
      if (survol) rond(survol, 10, "survol");
      if (bEffacer) bEffacer.disabled = !actes.length && !depart;
      loupe.refaire();
      dire();
    }
    // Le point le plus proche d'un endroit touché : d'abord les points du dessin et les croisements, sinon le quadrillage
    function candidatPres(p, P1, rayonMax) {
      let best = null, db = rayonMax || 24;
      aimants.concat(guides(P1)).forEach(a => { const q = ecran(a), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < db) { db = d; best = a; } });
      if (best || !P1) return best;
      const mm = versMm(p), gx = Math.round(mm.x / v.carreauX) * v.carreauX, gy = Math.round(mm.y / v.carreauY) * v.carreauY;
      if (gx < v.xmin || gx > v.xmax || Math.abs(gy) > v.hmax) return null;
      return Math.hypot(X(gx) - p.x, Y(gy) - p.y) < 9 ? { x: gx, y: gy, type: "grille", nom: "un point du quadrillage" } : null;
    }
    const meme = (a, b) => a && b && Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;
    const meme6 = (a, b) => Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6;
    // Un rayon : il part de P1, suit la droite (P1, P2) vers la droite et s'arrête à la première lentille,
    // sauf s'il passe par son centre. Si P2 est avant P1, le morceau P2-P1 est en pointillés (« comme s'il venait de »).
    function creerTrait(P1, P2) {
      if (Math.abs(P2.x - P1.x) < 1e-9) { dire("Ces deux points sont l'un au-dessus de l'autre : un rayon avance toujours vers la droite. Choisis un autre point."); return; }
      const s = (P2.y - P1.y) / (P2.x - P1.x), segs = [];
      let arret = null;
      for (const L of sys.lentilles) {
        if (L.x <= P1.x + 1e-9 || L.x > v.xmax) continue;
        const yL = P1.y + s * (L.x - P1.x);
        if (Math.abs(yL) < 1e-7 * v.hmax) continue;                       // par le centre optique : pas dévié
        arret = { x: L.x, y: yL, lentille: L.nom };
        break;
      }
      const xf = arret ? arret.x : v.xmax;
      if (xf > P1.x + 1e-9) segs.push({ x1: P1.x, y1: P1.y, x2: xf, y2: P1.y + s * (xf - P1.x) });
      if (P2.x < P1.x) segs.push({ x1: P2.x, y1: P2.y, x2: P1.x, y2: P1.y, pointille: true });
      if (!segs.length) return;
      const rayon = "e" + (S.nbRayons = (S.nbRayons || 0) + 1);
      segs.forEach(sg => { sg.rayon = rayon; });
      const t = { p1: P1, segs, arret, ne: performance.now() };
      if (window.Sons && Sons.trait) Sons.trait();
      traits.push(t); actes.push({ type: "trait", t });
      if (arret) depart = { x: arret.x, y: arret.y, type: "lentille", nom: "l'arrivée sur " + arret.lentille, suite: t };
      dire(arret ? "Ton rayon arrive sur " + arret.lentille + ". Touche le point par où il repart."
        : "Rayon tracé. Quand deux rayons se croisent, touche le croisement : " + c.nom + " s'y pose.");
    }
    // Le morceau de rayon (en trait plein) le plus proche d'un endroit touché
    function rayonPres(p, rmax, aProlonger) {
      let best = null, db = rmax;
      toutes().filter(s => !s.pointille && !(aProlonger && dejaProlonge(s))).forEach(s => {
        const x1 = X(s.x1), y1 = Y(s.y1), x2 = X(s.x2), y2 = Y(s.y2), dx = x2 - x1, dy = y2 - y1;
        const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy || 1)));
        const d = Math.hypot(x1 + t * dx - p.x, y1 + t * dy - p.y);
        if (d < db) { db = d; best = s; }
      });
      return best;
    }
    // Un rayon touché est prolongé en pointillés, des deux côtés
    function droiteDe(seg) {
      const m = (seg.y2 - seg.y1) / (seg.x2 - seg.x1);
      return { x1: v.xmin, y1: seg.y1 + m * (v.xmin - seg.x1), x2: v.xmax, y2: seg.y1 + m * (v.xmax - seg.x1), pointille: true, rayon: seg.rayon };
    }
    const dejaProlonge = seg => { const d = droiteDe(seg); return prolonges.some(q => Math.abs(q.y1 - d.y1) < 1e-6 && Math.abs(q.y2 - d.y2) < 1e-6 && q.x1 === d.x1); };
    function prolonger(seg) {
      const d = droiteDe(seg);
      if (dejaProlonge(seg)) { dire("Ce rayon est déjà prolongé."); return; }
      d.ne = performance.now();
      if (window.Sons && Sons.trait) Sons.trait();
      prolonges.push(d); actes.push({ type: "prolonge", d });
      dire("Rayon prolongé en pointillés. Un croisement de pointillés donne une image virtuelle (ou un objet virtuel).");
      if (mode === "prolonger" && aides.length && prolonges.length >= aides.length) {
        // Tous les rayons sont prolongés : l'indice n'a plus d'objet, et l'outil passe à Placer
        const bi = [...document.querySelectorAll("#jeu-actions button")].find(b => /^Indice/.test(b.getAttribute("aria-label") || b.textContent) && /prolonger/.test(b.getAttribute("aria-label") || ""));
        if (bi) bi.remove();
        choisirOutil("placer", false);
        message = "Rayons prolongés. Outil Placer " + c.nom + " : pose-le sur le croisement des pointillés.";
      }
    }
    // Le plan focal d'un foyer (là où se forme l'image d'un objet à l'infini)
    function planFocal(foyer) {
      const d = { x1: foyer.x, y1: -v.hmax, x2: foyer.x, y2: v.hmax, pointille: true };
      d.ne = performance.now();
      if (window.Sons && Sons.trait) Sons.trait();
      prolonges.push(d); actes.push({ type: "prolonge", d });
      dire("Plan focal de " + foyer.nom + " tracé en pointillés.");
    }
    function effacer() {
      if (fait) return;
      if (depart) depart = null;
      else {
        const a = actes.pop();
        if (!a) return;
        if (a.type === "trait") traits.splice(traits.indexOf(a.t), 1); else prolonges.splice(prolonges.indexOf(a.d), 1);
      }
      message = "";
      redessiner();
    }

    // ----- Le point à poser -----
    nettoyerGlisser();
    svg.style.touchAction = "none";
    const g = el("g", { class: "t-cible" });
    // Un réticule, comme dans un viseur : anneau fin, quatre traits, un point au centre. La zone à attraper est plus large.
    el("circle", { r: 24, class: "t-cible-zone" }, g);
    el("circle", { r: 13, class: "t-cible-anneau" }, g);
    el("path", { d: "M0 -19V-9M0 9V19M-19 0H-9M9 0H19", class: "t-cible-traits" }, g);
    el("circle", { r: 3.6, class: "t-cible-point" }, g);
    const etiquette = texte(16, -15, c.nom + " ?", "or point", g);
    let posMm = { x: 0, y: 0 }, sur = "", message = "", pose = false, bouge = false, bValider = null, enDepart = false;
    // L'étiquette « B' ? » passe de l'autre côté du réticule près des bords, pour ne jamais être coupée
    function placerEtiquette(x, y) {
      const gauche = x > W - 70, bas = y < 30;
      etiquette.setAttribute("x", gauche ? -16 : 16); etiquette.setAttribute("y", bas ? 26 : -15);
      etiquette.setAttribute("text-anchor", gauche ? "end" : "start");
    }
    // Aimant : croisements et points du dessin d'abord, puis quadrillage, puis axe ; sinon le point reste libre
    function aimanter(p) {
      const mm = versMm(p);
      let best = null, db = 11;
      const utiles = c.axe ? aimants.filter(a => Math.abs(a.y) < 1e-9 || a.type === "croisement" || /^B/.test(a.nom)) : aimants;
      utiles.forEach(a => { const d = Math.hypot(X(a.x) - p.x, c.axe ? 0 : Y(a.y) - p.y) + (c.axe && Math.abs(a.y) > 1e-9 ? 0.01 : 0); if (d < db) { db = d; best = a; } });
      if (best) return { x: best.x, y: c.axe ? 0 : best.y, sur: (c.axe && Math.abs(best.y) > 1e-9 ? (/^un /.test(best.nom) ? "l'aplomb d'" : "l'aplomb de ") : "") + best.nom };
      const gx = Math.round(mm.x / v.carreauX) * v.carreauX, gy = Math.round(mm.y / v.carreauY) * v.carreauY;
      if (c.axe) return Math.abs(X(gx) - p.x) < rGrille ? { x: gx, y: 0, sur: "le quadrillage" } : { x: mm.x, y: 0, sur: "" };
      if (Math.hypot(X(gx) - p.x, Y(gy) - p.y) < rGrille) return { x: gx, y: gy, sur: Math.abs(gy) < 1e-9 ? "l'axe" : "le quadrillage" };
      if (Math.abs(p.y - H / 2) < 3) return { x: mm.x, y: 0, sur: "l'axe" };
      return { x: mm.x, y: mm.y, sur: "" };
    }
    // Le point vient de s'accrocher à un repère du dessin (n'importe lequel, pas seulement le bon) : un cran, l'anneau se resserre
    const estRepere = nom => !!nom && nom !== "le quadrillage" && nom !== "l'axe";
    let dernierCran = 0;
    function accrocher() {
      g.classList.remove("t-accroche-net"); void g.getBoundingClientRect(); g.classList.add("t-accroche-net");
      if (performance.now() - dernierCran < 70) return;
      dernierCran = performance.now();
      if (window.Sons && Sons.tic) Sons.tic();
    }
    function poser(p, libre) {
      const avant = sur, x0 = posMm.x, y0 = posMm.y;
      const q = { x: Math.max(4, Math.min(W - 4, p.x)), y: c.axe ? H / 2 : Math.max(4, Math.min(H - 4, p.y)) };
      const a = libre ? { ...versMm(q), sur: "" } : aimanter(q);
      posMm = { x: a.x, y: c.axe ? 0 : a.y }; sur = a.sur;
      if (!enDepart && estRepere(sur) && (sur !== avant || Math.hypot(posMm.x - x0, posMm.y - y0) > 1e-9)) accrocher();
      const x = X(posMm.x), y = Y(posMm.y);
      g.setAttribute("transform", `translate(${x} ${y})`);
      placerEtiquette(x, y);
      viseurH.setAttribute("y1", y); viseurH.setAttribute("y2", y); viseurV.setAttribute("x1", x); viseurV.setAttribute("x2", x);
      message = "";
      if (!libre || pose === null) pose = true;
      if (!enDepart) bouge = true;
      if (bValider) bValider.disabled = !bouge;
      dire();
    }
    // La valeur lue pendant le geste (cachée si une étape « calcul » la demande ensuite)
    function lecture() {
      if (S.calculApres) return "";
      const d = v.carreauX >= 10 ? 0 : 1, dy = v.carreauY >= 10 ? 0 : 1;
      if (E.quoi === "image") {
        const i = sys.lentilles.length > 1 ? bas[c.k + 1] : "", p = i || "'";
        return "O" + i + "A" + p + " = " + nb(posMm.x - sys.lentilles[c.k].x, d, true) + " mm · A" + p + "B" + p + " = " + nb(posMm.y, dy, true) + " mm";
      }
      if (E.quoi === "remotum" || E.quoi === "punctum") return "H" + c.nom + " = " + nb((posMm.x - sys.oeil.x) / 10, 1, true) + " cm";
      if (E.quoi === "image-retine") return "à " + nb(posMm.x - sys.oeil.x, 2) + " mm de H";
      if (E.quoi === "image-diaphragme") return "x = " + nb(posMm.x, d, true) + " mm · rayon " + nb(Math.abs(posMm.y), dy) + " mm";
      return "x = " + nb(posMm.x, d, true) + " mm";
    }
    // ----- La ligne d'aide : ce que l'élève peut faire maintenant, et la valeur lue -----
    const aide = document.createElement("p");
    aide.className = "aide-trace";
    aide.setAttribute("role", "status");
    const ligneAide = document.createElement("span");          // tout le message dans un seul bloc, centré dans la hauteur réservée
    aide.appendChild(ligneAide);
    const span = (texteLigne, gras) => { const e = document.createElement(gras ? "b" : "span"); e.textContent = texteLigne; ligneAide.appendChild(e); };
    let bEffacer = null;
    function dire(t) {
      if (t !== undefined) message = t;
      ligneAide.textContent = "";
      if (message) {
        const o = /^(Outil [^:]+) : ([\s\S]*)$/.exec(message);          // « Outil Tracer : … » : le nom de l'outil en couleur
        if (o) { span(o[1], true); span(" : " + o[2]); } else span(message);
        return;
      }
      if (depart) {
        span("Départ : " + depart.nom + ". Touche un point par où passe le rayon.");
        // Un foyer choisi : on peut aussi tracer son plan focal
        if (depart.type === "point" && /^F/.test(depart.nom)) {
          const foyer = depart, b = document.createElement("button");
          b.type = "button"; b.className = "lien-aide"; b.textContent = "Tracer son plan focal";
          b.onclick = () => { if (fait) return; depart = null; planFocal(foyer); redessiner(); };
          ligneAide.append(" ", b);
        }
        return;
      }
      const val = pose ? lecture() : "";
      if (val) { span(c.nom + " : "); span(val, true); }
      if (sur) span((val ? " · " : c.nom + " est ") + "sur " + sur);
      if (!outils) {
        if (!val && !sur) span("Fais glisser " + c.nom + " : il s'aimante au quadrillage et à l'axe.");
      } else if (!aimants.some(a => a.type === "croisement")) span((val || sur ? " · " : "") + "Pour tracer un rayon, touche deux points du dessin. Pour le prolonger en pointillés, touche-le.");
      else if (!val && !sur && !/croisement/.test($("jeu-consigne").textContent)) span("Amène " + c.nom + " sur le croisement des rayons : touche le croisement, ou fais glisser le réticule doré.");
      else if (!val && !sur) span("Fais glisser le réticule doré, ou touche le croisement.");
    }

    // ----- Souris, doigt, clavier -----
    // Aucun outil à choisir : c'est l'endroit touché qui dit le geste.
    //   le réticule        → on le déplace (au doigt, glisser ailleurs que sur un point le déplace aussi, sans le cacher) ;
    //   un point du dessin → départ d'un rayon ; un second point : le rayon est tracé (on peut aussi glisser de l'un à l'autre) ;
    //   un croisement      → le réticule s'y pose (ou le rayon y passe, si un départ est choisi) ;
    //   un rayon           → il est prolongé en pointillés ;
    //   ailleurs           → le réticule s'y pose.
    const versSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
    let appui = null, fait = false;
    // Unités du dessin par pixel d'écran : au téléphone, une unité fait moins d'un pixel ; les zones se mesurent au doigt
    const parPixel = () => { const l = svg.getBoundingClientRect().width; return l > 0 ? W / l : 1; };
    // Outil choisi sous le dessin (facultatif) : sans outil, c'est l'endroit touché qui dit le geste
    let mode = null, barreOutils = null, choisirOutil = () => {};
    function designe(p, doigt) {
      const d = designeAuto(p, doigt);
      if (!mode) return d;
      const k = doigt ? Math.max(1, parPixel()) : 1;
      if (mode === "placer") return d.quoi === "cible" ? d : d.quoi === "croisement" && !depart ? d : { quoi: "vide" };
      if (mode === "prolonger") {
        // L'image virtuelle est souvent sur un rayon déjà tracé (celui qui passe par le centre) : un croisement
        // touché, ou un rayon déjà prolongé, pose le point au lieu de prolonger (sans avoir à changer d'outil)
        if (d.quoi === "cible" || (d.quoi === "croisement" && !depart)) return d;
        const r = rayonPres(p, doigt ? Math.max(30, 34 * k) : 16);
        return r && !dejaProlonge(r) ? { quoi: "rayon", rayon: r } : r ? { quoi: "vide" } : { quoi: "rien" };
      }
      const cand = candidatPres(p, depart, doigt ? Math.max(30, 28 * k) : 24) || candidatPres(p, depart || { x: 0, y: 0 }, doigt ? Math.max(30, 28 * k) : 24);
      return cand ? { quoi: "point", cand } : { quoi: "rien" };
    }
    function designeAuto(p, doigt) {
      const k = doigt ? Math.max(1, parPixel()) : 1;
      if (Math.hypot(p.x - X(posMm.x), p.y - Y(posMm.y)) < (doigt ? Math.max(36, 26 * k) : 20)) return { quoi: "cible" };
      if (!outils) return { quoi: "vide" };
      const cand = candidatPres(p, depart, doigt ? Math.max(24, 20 * k) : 24);
      if (cand) return { quoi: cand.type === "croisement" ? "croisement" : "point", cand };
      // Un rayon fait un pixel de large : au doigt, on l'attrape à 22 pixels d'écran
      const rayon = rayonPres(p, doigt ? Math.max(18, 22 * k) : 12);
      return rayon ? { quoi: "rayon", rayon } : { quoi: "vide" };
    }
    // Un point touché : le départ d'un rayon, ou son second point
    function toucherPoint(cand) {
      if (!depart) { depart = cand; message = ""; }
      else if (meme(depart, cand)) { depart = null; message = ""; }                                  // retouché : on l'annule
      else if (depart.suite && meme(depart.suite.p1, cand)) { depart = cand; message = ""; }          // retour au point d'où venait le rayon : un nouveau rayon part de là
      else { const P1 = depart; depart = null; creerTrait(P1, cand); }
    }
    function saisir() { if (depart) { depart = null; } appui.deplace = true; viseur.setAttribute("visibility", "visible"); svg.classList.add("saisi"); svg.style.cursor = "grabbing"; g.classList.add("t-prise"); }
    const surAppui = e => {
      if (fait) return;
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      const p = versSvg(e), doigt = e.pointerType !== "mouse";
      aide.setAttribute("aria-live", "off");          // pas d'annonce à chaque millimètre pendant le geste
      appui = { p0: p, doigt, bouge: false, deplace: false, pos0: { x: X(posMm.x), y: Y(posMm.y) }, ...designe(p, doigt) };
      if (appui.quoi === "cible") saisir();
      e.preventDefault();
    };
    // Souris sans appui : ce qu'un clic ferait à cet endroit s'allume (point, croisement, rayon) et le curseur change
    function survoler(p) {
      const d = designe(p, false), s = d.cand || null, r = d.quoi === "rayon" ? d.rayon : null;
      svg.style.cursor = d.quoi === "cible" ? "grab" : d.quoi === "vide" ? "" : "pointer";
      if (((s || survol) && !meme(s, survol)) || r !== survolRayon) { survol = s; survolRayon = r; redessiner(); }
    }
    const surBouge = e => {
      const p = versSvg(e);
      if (!appui) { if (!fait && e.pointerType === "mouse") survoler(p); return; }
      const trace = appui.quoi === "point" || appui.quoi === "croisement";
      if (!appui.bouge && Math.hypot(p.x - appui.p0.x, p.y - appui.p0.y) > (trace ? 14 : 4)) { appui.bouge = true; if (!trace && !appui.deplace && appui.quoi !== "rien" && appui.quoi !== "rayon") saisir(); }
      if (appui.deplace) {
        // Le réticule suit le déplacement du doigt (ou de la souris quand on l'a attrapé) sans sauter dessous ; sinon il suit la souris
        if (appui.bouge) poser(appui.doigt || appui.quoi === "cible" ? { x: appui.pos0.x + p.x - appui.p0.x, y: appui.pos0.y + p.y - appui.p0.y } : p);
        if (appui.bouge && e.pointerType === "touch") loupe.montrer({ x: X(posMm.x), y: Y(posMm.y) }, e, estRepere(sur));
      } else if (trace && appui.bouge) {
        // Glisser d'un point à l'autre : aperçu du rayon
        const vise = candidatPres(p, appui.cand), a = ecran(appui.cand), b = vise && !meme(vise, appui.cand) ? ecran(vise) : p;
        apercu.setAttribute("x1", a.x); apercu.setAttribute("y1", a.y); apercu.setAttribute("x2", b.x); apercu.setAttribute("y2", b.y);
        apercu.setAttribute("visibility", "visible");
        const cible2 = vise && !meme(vise, appui.cand) ? vise : null;
        if (!meme(glisseDe, appui.cand) || !meme(survol, cible2) || (survol && !cible2)) { glisseDe = appui.cand; survol = cible2; redessiner(); }
        dire("De " + appui.cand.nom + (cible2 ? " vers " + cible2.nom + "." : " vers…"));
        if (e.pointerType === "touch") { loupe.refaire(); loupe.montrer(b, e, !!cible2); }
      }
      e.preventDefault();
    };
    const surLache = e => {
      if (!appui) return;
      const a = appui, p = versSvg(e);
      appui = null;
      loupe.cacher();
      aide.setAttribute("aria-live", "polite");
      apercu.setAttribute("visibility", "hidden");
      viseur.setAttribute("visibility", "hidden");
      if (fait) return;
      svg.classList.remove("saisi"); svg.style.cursor = "";
      survol = null; survolRayon = null; glisseDe = null;
      const trace = a.quoi === "point" || a.quoi === "croisement";
      if (a.deplace) { /* le réticule a été déplacé (ou seulement touché) : rien d'autre */ }
      else if (trace && a.bouge) {
        const vise = candidatPres(p, a.cand);
        if (vise && !meme(vise, a.cand)) { depart = null; creerTrait(a.cand, vise); }          // glissé d'un point à un autre
        else dire("Pour tracer un rayon, glisse jusqu'à un autre point du dessin (ou touche les deux points l'un après l'autre).");
      }
      else if (a.quoi === "point" || (a.quoi === "croisement" && depart)) toucherPoint(a.cand);
      else if (a.quoi === "croisement") { if (mode === "prolonger") choisirOutil("placer", false); poser(ecran(a.cand)); }   // le réticule se pose sur le croisement
      else if (a.quoi === "rayon") prolonger(a.rayon);
      else if (a.quoi === "rien") dire(mode === "prolonger" ? "Touche un rayon pour le prolonger en pointillés." : "Touche un point du dessin : B, un foyer, le centre de la lentille, un croisement, un point du quadrillage…");
      else if (depart) dire("Départ : " + depart.nom + ". Touche un point du dessin (un foyer, le centre de la lentille, un point du quadrillage…), ou retouche le départ pour l'annuler.");
      else { if (mode === "prolonger") choisirOutil("placer", false); poser(a.p0); }
      redessiner();
      // Un petit bruit d'objet posé quand le réticule a été déplacé (accroché, son cran a déjà sonné)
      if (a.deplace && a.bouge && !estRepere(sur) && window.Sons && Sons.appui) Sons.appui();
      // Le point est posé : au téléphone, « Valider » vient à l'écran s'il était resté dessous
      if (bouge && etroit() && bValider && bValider.getBoundingClientRect().bottom > innerHeight - 4) cadrerSousDessin(true, "");
    };
    const surAnnule = () => { appui = null; loupe.cacher(); glisseDe = null; survol = null; survolRayon = null; svg.classList.remove("saisi"); svg.style.cursor = ""; apercu.setAttribute("visibility", "hidden"); viseur.setAttribute("visibility", "hidden"); };
    const surSortie = () => { if (!appui && !fait && (survol || survolRayon)) { survol = null; survolRayon = null; redessiner(); } };
    // Échap : on lâche le départ en cours. Ctrl+Z (ou Cmd+Z) : on efface le dernier tracé.
    const surTouche = e => {
      if (fait) return;
      if (e.key === "Escape" && depart) { depart = null; message = ""; redessiner(); }
      else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && outils) { effacer(); e.preventDefault(); }
    };
    document.addEventListener("keydown", surTouche);
    svg.addEventListener("pointerdown", surAppui); svg.addEventListener("pointermove", surBouge);
    svg.addEventListener("pointerup", surLache); svg.addEventListener("pointercancel", surAnnule); svg.addEventListener("pointerleave", surSortie);
    nettoyerGlisser = () => {
      svg.removeEventListener("pointerdown", surAppui); svg.removeEventListener("pointermove", surBouge);
      svg.removeEventListener("pointerup", surLache); svg.removeEventListener("pointercancel", surAnnule); svg.removeEventListener("pointerleave", surSortie);
      document.removeEventListener("keydown", surTouche);
      loupe.cacher();
      svg.onkeydown = null; svg.onfocus = null; svg.onblur = null; svg.setAttribute("aria-describedby", "trace-legende"); svg.removeAttribute("tabindex"); svg.style.touchAction = ""; svg.style.cursor = ""; svg.classList.remove("saisi");
      majRoleDessin();
      nettoyerGlisser = () => {};
    };
    // Clavier : les flèches déplacent le point (librement), Espace l'aimante au repère le plus proche, Entrée valide
    svg.tabIndex = 0;
    svg.onkeydown = e => {
      if (fait) return;
      const pas = e.shiftKey ? 20 : 2, dep = { ArrowLeft: [-pas, 0], ArrowRight: [pas, 0], ArrowUp: [0, -pas], ArrowDown: [0, pas] }[e.key];
      if (dep) { pose = null; poser({ x: X(posMm.x) + dep[0], y: Y(posMm.y) + dep[1] }, true); e.preventDefault(); }
      else if (e.key === " ") {
        let best = null, db = 60;
        aimants.forEach(a => { const d = Math.hypot(X(a.x) - X(posMm.x), c.axe ? 0 : Y(a.y) - Y(posMm.y)); if (d < db) { db = d; best = a; } });
        if (!best) dire("Aucun repère tout près : rapproche " + c.nom + " avec les flèches, puis Espace.");
        if (best) { posMm = { x: best.x, y: c.axe ? 0 : best.y }; sur = best.nom; accrocher(); pose = true; bouge = true; if (bValider) bValider.disabled = false; g.setAttribute("transform", `translate(${X(posMm.x)} ${Y(posMm.y)})`); placerEtiquette(X(posMm.x), Y(posMm.y)); message = ""; dire(); }
        e.preventDefault();
      } else if (e.key === "Enter") { if (bouge) valider(); else dire("Déplace d'abord " + c.nom + " avec les flèches."); e.preventDefault(); }
      else if (outils && (e.key === "n" || e.key === "N")) {
        // Clavier : N (Maj+N à l'envers) passe d'un point du dessin à l'autre, T le prend comme point du rayon, P prolonge le rayon le plus proche du réticule
        const pts = aimants.concat(guides(depart));
        if (!pts.length) return;
        let i = pts.findIndex(a => meme(a, survol));
        i = (i + (e.shiftKey ? -1 : 1) + pts.length) % pts.length;
        survol = pts[i]; redessiner(); dire("Point choisi : " + survol.nom + ". T pour y faire passer le rayon.");
        e.preventDefault();
      } else if (outils && (e.key === "t" || e.key === "T") && survol) { const cand = survol; survol = null; toucherPoint(cand); redessiner(); e.preventDefault(); }
      else if (outils && (e.key === "p" || e.key === "P")) { const la = { x: X(posMm.x), y: Y(posMm.y) }, r = rayonPres(la, 9999, true) || rayonPres(la, 9999); if (r) { prolonger(r); redessiner(); } e.preventDefault(); }
    };

    let indice = false;
    function pisteDe(dist, surCroisement) {
      let piste = "";
        if (surCroisement && traits.length) piste = "Ton point est bien sur un croisement, mais pas celui des bons rayons : vérifie quels rayons tu as tracés.";
        else if (E.quoi === "image") {
          const L = sys.lentilles[c.k], mm = posMm;
          if (virtuelle && mm.x > L.x) piste = "L'image est <b>virtuelle</b> : les rayons ne se croisent pas après la lentille, ce sont leurs <b>prolongements</b> qui se croisent, du côté de l'objet.";
          else if (!virtuelle && mm.x < L.x) piste = "Ici les rayons se croisent bien <b>après</b> la lentille : l'image est réelle, de l'autre côté.";
          else if (derriere && mm.x < suivante.x) piste = "Avant " + echapper(suivante.nom) + ", les rayons ne se sont pas encore croisés : <b>prolonge-les</b> au-delà, en pointillés. L'image se forme derrière " + echapper(suivante.nom) + " (elle lui sert d'objet virtuel).";
          else if (mm.y * c.y < 0) piste = "Regarde de quel côté de l'axe les rayons se croisent : l'image est " + (c.y < 0 ? "<b>sous</b>" : "<b>au-dessus de</b>") + " l'axe.";
          else if (dist <= 1.5) piste = "Tu n'es pas loin : l'image est exactement là où " + (sens ? "les prolongements des rayons" : "les rayons") + " se croisent. Pose le point <b>sur le croisement</b>, il s'y aimante.";
          else piste = "Ton point est loin de l'image : elle est exactement là où " + (sens ? "les prolongements des rayons" : "les rayons") + " se croisent. Pose le point <b>sur le croisement</b>, il s'y aimante.";
        } else if (c.axe) piste = (posMm.x < c.x ? "Trop à gauche" : "Trop à droite") + (dist <= 1.5 ? ", mais tout près." : ".");
        // Aucune règle particulière : on dit de quel côté il s'est trompé, comme pour un point de l'axe
        else if (Math.abs(posMm.x - c.x) / v.carreauX > tol) piste = "Ton point est " + (posMm.x < c.x ? "trop à gauche" : "trop à droite") + (dist <= 1.5 ? ", mais tout près." : ".");
        else if (posMm.y * c.y < 0) piste = "Ton point est du mauvais côté de l'axe.";
        else piste = "Le point est à la bonne distance de la lentille, mais trop " + (Math.abs(posMm.y) < Math.abs(c.y) ? "près" : "loin") + " de l'axe.";
            return piste;
    }
    let dejaRate = false;
    function valider() {
      if (fait) return;
      const dist = Math.hypot((posMm.x - c.x) / v.carreauX, c.axe ? 0 : (posMm.y - c.y) / v.carreauY);
      const juste = dist <= tol;
      const surCroisement = sur === "un croisement";
      // Premier point faux : on dit ce qui cloche, sans montrer la bonne place, et l'élève replace son point
      if (!juste && !dejaRate && !E.unEssai) {
        dejaRate = true;
        retour("<p><b>Faux.</b> " + pisteDe(dist, surCroisement) + "</p><p>Encore un essai : replace " + echapper(c.nom) + ", puis valide.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        montrerRetour(true);
        svg.focus({ preventScroll: true });
        return;
      }
      effacerRetour();
      fait = true;
      nettoyerGlisser();
      g.classList.add(juste ? "t-juste" : "t-faux");
      etiquette.textContent = juste ? "" : "ton " + c.nom;
      if (juste) setTimeout(() => g.remove(), 900);
      gEleve.classList.add("t-passe");
      gAccroches.remove(); viseur.remove(); apercu.remove();
      if (bEffacer) bEffacer.disabled = true;
      aide.remove();
      const cl = $("aide-clavier"); if (cl) cl.remove();
      if (barreOutils) barreOutils.remove();
      // La correction : rayons prolongés si l'image est virtuelle ou derrière la lentille suivante, puis l'image
      S.anim = juste ? "net" : "doux";                 // trouvé : l'image se met au point ; sinon elle apparaît simplement
      aides.forEach(r0 => tracerRayon(r0, xDepart(), fin, "", sens));
      S.revele.push(...aides.map(r0 => ({ type: "rayon", r0, debut: xDepart(), fin, prolonger: sens })), ...c.revele);
      const gr = el("g", { "clip-path": "url(#t-cadre)" });
      c.revele.forEach(r => dessinerRevele(r, gr));
      S.anim = null;
      if (!juste) svg.appendChild(g);
      const piste = juste ? "" : pisteDe(dist, surCroisement);
      fini(juste && !dejaRate, (juste ? "<p><b>" + (dejaRate ? "Juste au 2e essai." : "Juste.") + "</b> " + c.nom + " est à sa place.</p>" : "<p><b>Faux.</b> " + piste + "</p>") + (S.calculApres ? "" : '<p class="verif">Par le calcul : ' + c.verif + ".</p>"), indice, juste && dejaRate);
    }
    const actions = [["Valider", () => valider()]];
    const boutonIndice = (libelle, action) => actions.push([libelle, e => {
      if (fait) return;
      indice = true; if (etat) { etat.indice = true; majEnjeu(); } S.anim = "doux"; action(); S.anim = null; svg.appendChild(g);
      e.currentTarget.disabled = true; e.currentTarget.textContent = "Indice utilisé"; e.currentTarget.removeAttribute("aria-label");
      message = ""; redessiner();
    }, "secondaire"]);
    // Niveau « construire » : les rayons ne sont pas donnés, l'indice les montre
    if (E.construire && aides.length) boutonIndice("Indice : les rayons", () => { if (!aidesVisibles) { aidesVisibles = true; aides.forEach(r0 => tracerRayon(r0, xDepart(), fin, "t-indice", false)); } });
    // Prolonger pour l'élève : proposé si le niveau le demande (prolonger: true), et toujours quand l'image se forme
    // derrière la lentille suivante (sans cela, les rayons d'aide s'arrêtent avant de se croiser).
    if ((E.prolonger || derriere) && aides.length) boutonIndice("Indice : prolonger", () => { aidesVisibles = true; aides.forEach(r0 => tracerRayon(r0, xDepart(), fin, "t-indice", sens || "arriere")); });
    const zone = boutons(actions);
    bValider = zone.querySelector("button");
    bValider.disabled = true;
    // « Indice : prolonger » : sur un très petit écran il ne reste que « Indice » (le nom complet reste lu)
    zone.querySelectorAll("button").forEach(b => {
      const m = /^(Indice)( : .+)$/.exec(b.textContent);
      if (!m) return;
      b.setAttribute("aria-label", b.textContent);
      b.classList.add("bouton-indice");
      b.textContent = m[1];
      const detail = document.createElement("span");
      detail.className = "indice-detail"; detail.textContent = m[2];
      b.appendChild(detail);
    });
    if (outils) {
      bEffacer = document.createElement("button");
      bEffacer.type = "button"; bEffacer.className = "bouton secondaire effacer-trace";
      bEffacer.innerHTML = '<span class="ico i-annuler" aria-hidden="true"></span><span>Effacer</span>';
      bEffacer.setAttribute("aria-label", "Effacer le dernier tracé");
      bEffacer.title = "Effacer le dernier tracé";
      bEffacer.onclick = effacer;
      zone.appendChild(bEffacer);
    }
    // Les trois outils, comme sur la copie : on peut en choisir un pour que chaque toucher fasse exactement ce geste
    if (outils) {
      barreOutils = document.createElement("div");
      barreOutils.className = "outils-trace"; barreOutils.setAttribute("role", "group"); barreOutils.setAttribute("aria-label", "Outil");
      [["tracer", "Tracer"], ["prolonger", "Prolonger"], ["placer", "Placer " + c.nom]].forEach(([m, nom]) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "outil-trace"; b.textContent = nom; b.setAttribute("aria-pressed", "false"); b.dataset.mode = m;
        b.onclick = () => { if (!fait) choisirOutil(m, true); };
        barreOutils.appendChild(b);
      });
      zone.insertBefore(barreOutils, zone.firstChild);
      // Un outil est toujours choisi, et c'est celui dont l'étape a besoin : construire → Tracer, rayons à prolonger → Prolonger, sinon → Placer
      choisirOutil = (m, parEleve) => {
        mode = m;
        barreOutils.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.mode === mode)));
        depart = null;
        dire(mode === "tracer" ? "Outil Tracer : touche le point de départ du rayon, puis un point par où il passe." : mode === "prolonger" ? "Outil Prolonger : touche un rayon pour le prolonger en pointillés." : "Outil Placer " + c.nom + " : touche l'endroit où le poser, ou fais glisser le réticule.");
        if (parEleve) redessiner();
      };
    }
    // À l'écran comme au clavier : l'aide, les outils, Effacer, les indices, puis « Valider »
    zone.prepend(aide);
    if (bEffacer) (barreOutils || aide).after(bEffacer);
    zone.appendChild(bValider);
    // Les touches du clavier, écrites dès que le dessin a le focus au clavier
    const clavier = document.createElement("p");
    clavier.className = "aide-clavier"; clavier.id = "aide-clavier"; clavier.hidden = true;
    clavier.textContent = "Au clavier : flèches pour déplacer " + c.nom + " (Maj : plus vite), Espace pour l'aimanter au repère le plus proche, Entrée pour valider."
      + (outils ? " N choisit un point du dessin, T y fait passer un rayon, P prolonge le rayon le plus proche, Ctrl+Z efface." : "");
    zone.appendChild(clavier);
    svg.setAttribute("aria-describedby", "aide-clavier trace-legende");
    majRoleDessin();
    svg.onfocus = () => { clavier.hidden = !svg.matches(":focus-visible"); };
    svg.onblur = () => { clavier.hidden = true; };
    // Départ du point : sur l'axe, ou en bas près de la lentille (hors du tracé)
    aimants = [];
    enDepart = true;
    const departLibre = x0 => {
      // Ce que le réticule occupe à son départ : son anneau, et son nom (« B₃ ? »), écrit à droite, ou à gauche près du bord droit
      const bs = boitesEtiquettes(), corps = grosTexte() ? 20 : 15, large = (c.nom.length + 2) * corps * 0.62 + 4;
      const gene = x => {
        const gauche = x > W - 70;
        return toucheBoite(bs, x - 20, H - 42, x + 20, H - 2)
          || toucheBoite(bs, gauche ? x - 16 - large : x + 16, H - 37 - corps, gauche ? x - 16 : x + 16 + large, H - 31);
      };
      // au plus près de la place prévue, d'abord vers la gauche (vers le tracé), par pas d'un demi-réticule
      const pas = [0];
      for (let d = 17; d < W; d += 17) pas.push(-d, d);
      const x = pas.map(dx => x0 + dx).find(q => q > 26 && q < W - 30 && !gene(q));
      return x === undefined ? x0 : x;
    };
    poser(c.axe ? { x: W * 0.5, y: H / 2 } : { x: departLibre(Math.min(W - 30, X(c.k !== undefined ? sys.lentilles[c.k].x : v.xmin) + 34)), y: H - 22 }, true);
    enDepart = false;
    if (outils) choisirOutil(E.construire ? "tracer" : sens && aides.length ? "prolonger" : "placer", false);
    redessiner();
    return valider;
  }
  // Œil grossi : faisceau qui entre dans l'œil (après le verre) et converge vers l'image
  function dessinerFaisceauOeil() {
    const sys = S.sys, ch = S.ch, avant = ch[ch.length - 1], xo = sys.oeil.x;
    const im = Optique.imageOeil(sys);
    const hauteurs = [-0.75, 0, 0.75].map(f => f * S.vue.hmax);
    const rayons = hauteurs.map(y => {
      // pente avant l'œil : rayon issu du point objet (ou de l'image donnée par le verre)
      const s = avant.infini ? avant.s : (y - avant.h) / (xo - avant.x);
      return { x1: S.vue.xmin, y1: y - s * (xo - S.vue.xmin), x2: xo, y2: y, s };
    });
    rayons.forEach(r => {
      const grp = el("g", { class: "t-rayon" });
      el("line", { x1: X(r.x1), y1: Y(r.y1), x2: X(r.x2), y2: Y(r.y2) }, grp);
    });
    S.revele.push({ type: "rayonsOeil", oeil: true, rayons: rayons.map(r => ({ x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2 })) });
    // Dans l'œil : les rayons convergent vers l'image (montrés seulement après la réponse)
    return { type: "rayonsOeil", oeil: true, rayons: rayons.map(r => ({ x1: xo, y1: r.y2, x2: xo + (im.x - xo) * 1.15, y2: r.y2 + (im.h - r.y2) * 1.15 })) };
  }

  // ---------- 3. designer : toucher la pupille, la lucarne ou un diaphragme ----------
  function gesteDesigner(E, fini) {
    const sys = S.sys, ims = Optique.imagesDiaphragmes(sys).filter(im => !im.infini);
    const enImages = E.quoi === "pupille-entree" || E.quoi === "lucarne-entree";
    const P = Optique.pupilleEntree(sys), Lu = Optique.lucarneEntree(sys);
    const bonNom = (E.quoi === "pupille-entree" || E.quoi === "diaphragme-ouverture" ? P : Lu).nom;
    dessiner();
    // images: true = le moteur dessine toutes les images des diaphragmes. Sinon l'élève ne peut désigner que ce
    // qu'il connaît déjà : les images qu'il a placées lui-même (étapes « placer »), et les ouvertures qui n'ont
    // aucune lentille devant elles (elles sont leur propre image). Si cela ne laisse pas le choix, on dessine tout.
    const connue = im => !sys.lentilles.some(L => L.x < im.d.x - 1e-9)
      || S.revele.some(r => (r.type === "imageDiaphragme" || r.type === "pupille" || r.type === "lucarne") && r.im && r.im.nom === im.nom);
    let proposees = E.images === true ? ims : ims.filter(connue);
    if (proposees.length < 2 || !proposees.some(im => im.nom === bonNom)) proposees = ims;
    const liste = enImages ? proposees.map(im => ({ nom: im.nom, im, label: "Image de " + im.nom + " (" + im.nom + "′)" }))
      : sys.diaphragmes.map(d => ({ nom: d.nom, im: { nom: d.nom, x: d.x, rayon: d.rayon }, label: (d.monture ? "Monture de " : "") + d.nom }));
    const groupes = liste.map((c, i) => {
      const grp = dessinerImageDiaphragme(enImages ? c.im : { ...c.im, nom: c.nom.replace(/′$/, "") }, "t-designable") || el("g", {});
      if (!enImages) grp.querySelector("text") && (grp.querySelector("text").textContent = c.nom);
      el("rect", { x: X(c.im.x) - 28, y: 0, width: 56, height: H, class: "t-zone-clic-rect" }, grp);
      grp.addEventListener("click", e => auPlusPres(e, i, choisir));
      return grp;
    });
    const auPlusPres = viseur(groupes, p => liste.map(c => Math.abs(p.x - X(c.im.x))), 3);
    if (E.quoi === "lucarne-entree") S.revele.push({ type: "pupille", im: P });
    boutons(liste.map((c, i) => [(i + 1) + ". " + c.label, () => choisir(i), "secondaire choix-rayon"]));
    let repondu = false;
    const essais = deuxEssais(liste.length);
    function choisir(i) {
      if (repondu) return;
      if (essais.essai(liste[i].nom === bonNom, i, groupes, "Ce n'est pas " + echapper(liste[i].label) + ". Compare les angles sous lesquels on voit chaque ouverture.")) return;
      repondu = true;
      const c = liste[i], juste = c.nom === bonNom;
      groupes.forEach((g, n) => g.classList.add(liste[n].nom === bonNom ? "t-juste" : n === i ? "t-faux" : "t-ecarte"));
      document.querySelectorAll("#jeu-actions button").forEach((b, n) => { b.disabled = true; if (liste[n].nom === bonNom) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      // Les angles qui justifient le choix
      const depuis = E.quoi === "lucarne-entree" ? P.x : sys.objet.infini ? null : sys.objet.x;
      const angles = ims.filter(im => E.quoi !== "lucarne-entree" || im.nom !== P.nom).map(im => im.nom + "′ : " + (depuis === null ? "rayon " + nb(im.rayon, 1) + " mm" : "tan u = " + nb(im.rayon, 1) + " / " + nb(Math.abs(im.x - depuis), 0) + " = " + nb(im.rayon / Math.abs(im.x - depuis), 3)));
      const regle = E.quoi === "pupille-entree" || E.quoi === "diaphragme-ouverture"
        ? "La pupille d'entrée est l'image d'un diaphragme vue sous le <b>plus petit angle</b> depuis A (le pied de l'objet)" + (sys.objet.infini ? " ; objet à l'infini : la plus petite image." : ".")
        : "La lucarne d'entrée est, parmi les autres, l'image vue sous le <b>plus petit angle</b> depuis le centre de la pupille d'entrée.";
      const nomBon = E.quoi === "pupille-entree" ? "la pupille d'entrée est " + P.nom + "′ (image de " + P.nom + ")"
        : E.quoi === "diaphragme-ouverture" ? "le diaphragme d'ouverture est " + P.nom
        : E.quoi === "lucarne-entree" ? "la lucarne d'entrée est " + Lu.nom + "′ (image de " + Lu.nom + ")" : "le diaphragme de champ est " + Lu.nom;
      S.revele.push(E.quoi === "pupille-entree" || E.quoi === "diaphragme-ouverture" ? { type: "pupille", im: ims.find(im => im.nom === P.nom) || P } : { type: "lucarne", im: ims.find(im => im.nom === Lu.nom) || Lu });
      fini(juste && !essais.rate(), "<p><b>" + (juste ? (essais.rate() ? "Juste au 2e essai : " : "Juste : ") : "Faux.") + "</b>" + (juste ? "" : " ") + echapper(juste ? nomBon : nomBon.charAt(0).toUpperCase() + nomBon.slice(1)) + ".</p><p>" + regle + "</p><p class=\"verif\">" + angles.map(echapper).join(" · ") + "</p>", false, juste && essais.rate());
    }
  }

  // ---------- 4. relier : deux bords → limite d'un champ ----------
  function gesteRelier(E, fini) {
    const type = (E.quoi || "champ-pleine-lumiere").replace("champ-", "");
    const c = Optique.champ(S.sys, type, S.esp);
    const P = c.pupille, Lu = c.lucarne;
    if (!S.revele.some(r => r.type === "pupille")) S.revele.push({ type: "pupille", im: P });
    if (!S.revele.some(r => r.type === "lucarne")) S.revele.push({ type: "lucarne", im: Lu });
    const plan = S.esp ? "plan des champs" : "plan de l'objet";
    dessiner();
    const poignees = [
      { id: "P+", x: P.x, y: P.rayon, nom: "bord haut de la pupille" },
      { id: "P-", x: P.x, y: -P.rayon, nom: "bord bas de la pupille" },
      { id: "L+", x: Lu.x, y: Lu.rayon, nom: "bord haut de la lucarne" },
      { id: "L-", x: Lu.x, y: -Lu.rayon, nom: "bord bas de la lucarne" }
    ];
    if (type === "moyen") poignees.splice(2, 0, { id: "P0", x: P.x, y: 0, nom: "centre de la pupille" });
    // Le moteur dit quel bord de la pupille va avec quel bord de la lucarne (c.cote) : « même côté = pleine lumière »
    // s'inverse quand le plan de l'objet est entre la pupille et la lucarne.
    const justes = c.cote === "oppose" ? [["P+", "L-"], ["P-", "L+"]] : c.cote === "centre" ? [["P0", "L+"], ["P0", "L-"]] : [["P+", "L+"], ["P-", "L-"]];
    const choisis = [];
    let rateRelier = false;
    const prises = boitesEtiquettes();
    const ronds = poignees.map(p => {
      const g = el("g", { class: "t-poignee" });
      el("circle", { cx: X(p.x), cy: Y(p.y), r: 18, class: "t-zone-clic-rond" }, g);
      el("circle", { cx: X(p.x), cy: Y(p.y), r: 7, class: "t-poignee-point" }, g);
      // Le numéro à droite du point, sauf si une lettre du dessin y est déjà (ou le bord de la feuille) : alors à gauche
      const x = X(p.x), y = Y(p.y), aDroite = x < W - 34 && (!toucheBoite(prises, x + 10, y - 9, x + 30, y + 9) || toucheBoite(prises, x - 30, y - 9, x - 10, y + 9) || x < 34);
      texte(x + (aDroite ? 16 : -16), y + 5, String(poignees.indexOf(p) + 1), "numero-poignee" + (aDroite ? "" : " droite"), g);
      g.addEventListener("click", e => auPlusPres(e, poignees.indexOf(p), k => toucher(poignees[k], ronds[k])));
      return g;
    });
    const auPlusPres = viseur(ronds, versPoints(poignees.map(p => ({ x: X(p.x), y: Y(p.y) }))));
    // Un point à relier a pu se poser sur un nom du dessin (le nom d'une lentille est écrit juste au-dessus de son bord,
    // où se trouve le bord de la lucarne) : le nom se range à côté du point et de son numéro
    ecarterEtiquettes(ronds.flatMap((g, k) => {
      const x = X(poignees[k].x), y = Y(poignees[k].y), genes = [{ x0: x - 10, y0: y - 10, x1: x + 10, y1: y + 10 }];
      try { const b = g.querySelector("text").getBBox(); if (b.width) genes.push({ x0: b.x - 1, y0: b.y + b.height * 0.2, x1: b.x + b.width + 1, y1: b.y + b.height * 0.85 }); } catch (e) {}
      return genes;
    }));
    boutons(poignees.map((p, k) => [(k + 1) + ". " + p.nom.charAt(0).toUpperCase() + p.nom.slice(1), e => toucher(p, ronds[poignees.indexOf(p)], e.currentTarget), "secondaire choix-rayon"]))
      .querySelectorAll("button").forEach((b, k) => {
        b.setAttribute("aria-pressed", "false");
        // Survol ou focus d'un bouton : son point s'allume sur le dessin
        const allume = on => ronds[k] && ronds[k].classList.toggle("t-survol", on);
        b.addEventListener("mouseenter", () => allume(true)); b.addEventListener("mouseleave", () => allume(false));
        b.addEventListener("focus", () => allume(true)); b.addEventListener("blur", () => allume(false));
      });
    function toucher(p, g, bouton) {
      if (choisis.length >= 2) return;
      const b = [...document.querySelectorAll("#jeu-actions button")][poignees.indexOf(p)];
      if (choisis.includes(p)) {                     // retouché : le choix est annulé
        choisis.splice(choisis.indexOf(p), 1);
        g.classList.remove("t-choisi");
        if (b) { b.classList.remove("choisi"); b.setAttribute("aria-pressed", "false"); }
        return;
      }
      choisis.push(p);
      g.classList.add("t-choisi");
      if (b) { b.classList.add("choisi"); b.setAttribute("aria-pressed", "true"); }
      if (choisis.length < 2) { if (window.Sons && Sons.appui) Sons.appui(); return; }
      document.querySelectorAll("#jeu-actions button").forEach(x => { x.disabled = true; });
      const [a, b2] = choisis;
      if (Math.abs(a.x - b2.x) > 1e-6) {
        const m = (b2.y - a.y) / (b2.x - a.x);
        el("line", { x1: X(S.vue.xmin), y1: Y(a.y + m * (S.vue.xmin - a.x)), x2: X(S.vue.xmax), y2: Y(a.y + m * (S.vue.xmax - a.x)), class: "t-ligne-eleve", "clip-path": "url(#t-cadre)" });
      }
      const ids = choisis.map(x => x.id);
      const juste0 = justes.some(([u, v]) => ids.includes(u) && ids.includes(v));
      const nomChamp0 = type === "total" ? "champ total" : type === "moyen" ? "champ moyen" : "champ de pleine lumière";
      if (!juste0 && !rateRelier) {
        // 1re paire fausse : la droite tracée reste en rouge, on dit pourquoi, et l'élève choisit une autre paire
        rateRelier = true;
        const l = [...svg.querySelectorAll("line.t-ligne-eleve")].pop(); if (l) l.classList.add("t-faux-trait");
        choisis.forEach(x => { const k = poignees.indexOf(x); ronds[k].classList.remove("t-choisi"); });
        choisis.length = 0;
        document.querySelectorAll("#jeu-actions button").forEach(x => { x.disabled = false; x.classList.remove("choisi"); x.setAttribute("aria-pressed", "false"); });
        const meme = ids[0][0] === ids[1][0], croise = !meme && ids[0].slice(1) !== ids[1].slice(1) && !ids.includes("P0");
        let raison = meme ? "Tu as relié deux points de la même ouverture : une limite de champ joint un point de la pupille à un bord de la lucarne."
          : type === "moyen" && !ids.includes("P0") ? "Pour le champ moyen, l'un des deux points n'est pas un bord de la pupille."
          : croise ? "Cette droite croise l'axe entre la pupille et la lucarne : c'est la construction d'un autre champ que celui demandé."
          : "Cette droite joint deux bords du même côté de l'axe : c'est la construction d'un autre champ que celui demandé.";
        if (c.entre) raison += " Attention : ici le plan étudié est entre la pupille et la lucarne, la règle habituelle s'inverse.";
        retour("<p><b>Faux.</b> " + raison + "</p><p>Encore un essai : touche deux autres points.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        montrerRetour(true);
        return;
      }
      effacerRetour();
      const juste = juste0 && !rateRelier;
      S.revele.push({ type: "champ", c });
      dessinerChamp(c, el("g", { "clip-path": "url(#t-cadre)" }));
      const nomChamp = type === "total" ? "champ total" : type === "moyen" ? "champ moyen" : "champ de pleine lumière";
      const regle = type === "moyen" ? "on relie le <b>centre</b> de la pupille au bord de la lucarne"
        : (c.cote === "oppose" ? "on relie un bord de la pupille au bord <b>opposé</b> de la lucarne" : "on relie les bords <b>du même côté</b> de la pupille et de la lucarne")
          + (c.entre ? ". Ici le " + plan + " est <b>entre</b> la pupille et la lucarne : la règle habituelle s'inverse. Repère sûr : la pleine lumière est toujours la plus petite des deux limites dans le " + plan + ", le champ total la plus grande" : "");
      fini(juste, "<p><b>" + (juste0 ? (rateRelier ? "Juste au 2e essai :</b> pour le " : "Juste :</b> pour le ") : "Faux.</b> Pour le ") + nomChamp + ", " + regle + ".</p>", false, juste0 && rateRelier);
    }
  }

  // ---------- 5. faisceau : choisir le bon faisceau parmi 3 ----------
  function gesteFaisceau(E, fini) {
    const sys = S.sys, depuis = E.depuis || "B";
    const P = Optique.pupilleEntree(sys);
    const juste = Optique.faisceau(sys, depuis, P);
    // Erreur 1 : viser les bords du diaphragme réel, sans passer par son image
    const reel = P.d && Math.abs(P.d.x - P.x) > 1e-6 ? Optique.faisceau(sys, depuis, { x: P.d.x, rayon: P.d.rayon }) : Optique.faisceau(sys, depuis, { x: P.x, rayon: P.rayon * 1.7 });
    // Erreur 2 : faisceau limité par une autre ouverture (la plus grande), comme si le diaphragme n'existait pas
    const autres = Optique.imagesDiaphragmes(sys).filter(im => !im.infini && im.nom !== P.nom).sort((a, b) => b.rayon - a.rayon);
    const large = autres.length ? Optique.faisceau(sys, depuis, autres[0]) : Optique.faisceau(sys, depuis, { x: P.x, rayon: P.rayon * 2.4 });
    const liste = melangerEtape([
      { rayons: juste, juste: true, t: "Il passe par les bords de la pupille d'entrée", p: "Le faisceau issu d'un point de l'objet est limité par la pupille d'entrée : ses rayons extrêmes visent les bords de la pupille, puis traversent tout l'instrument en passant par les bords du diaphragme d'ouverture." },
      { rayons: reel, juste: false, indice: "Ce faisceau vise le diaphragme lui-même. Or, vue depuis l'objet, une ouverture placée derrière une lentille se voit à travers elle : par son image.", t: "Il vise directement les bords du diaphragme", p: "On ne vise pas le diaphragme lui-même quand il est derrière une lentille : vu depuis l'objet, c'est son image (la pupille d'entrée) qui limite le faisceau." },
      { rayons: large, juste: false, indice: "Ce faisceau passe partout dans la monture : suis-le dans l'instrument, il serait coupé en route par une autre ouverture.", t: "Il remplit toute la monture", p: "Ce faisceau ignore le diaphragme d'ouverture : il serait coupé par lui. C'est la pupille d'entrée qui limite le faisceau." }
    ]);
    if (!S.revele.some(r => r.type === "pupille")) S.revele.push({ type: "pupille", im: P });
    dessiner();
    const lettres = boitesEtiquettes(), pastilles = [], rP = grosTexte() ? 17 : 11;
    const groupes = liste.map((c, i) => {
      const g = dessinerFaisceau(c.rayons, "t-faisceau-candidat t-f" + i, el("g", { "clip-path": "url(#t-cadre)" }));
      // Le numéro du faisceau, posé dans le faisceau lui-même (positions décalées d'un faisceau à l'autre),
      // à un endroit où il ne cache ni une lettre du dessin ni une autre pastille
      try {
        const bords = [...g.querySelectorAll(".t-faisceau-bord")].map(pl => pl.getAttribute("points").split(" ").map(xy => xy.split(",").map(Number)));
        const yA = (pts, xb) => { for (let k = 1; k < pts.length; k++) { const [x1, y1] = pts[k - 1], [x2, y2] = pts[k]; if ((x1 - xb) * (x2 - xb) <= 0 && x1 !== x2) return y1 + (y2 - y1) * (xb - x1) / (x2 - x1); } return null; };
        const essai = f => {
          const xb = Math.max(rP + 5, Math.min(W - rP - 13, X(S.vue.xmin + f * (S.vue.xmax - S.vue.xmin))));
          const ya = yA(bords[0], xb), yb = yA(bords[1], xb);
          return ya === null || yb === null ? null : { x: xb, y: Math.max(rP + 7, Math.min(H - rP - 7, (ya + yb) / 2)) };
        };
        const places = [0, -0.06, 0.06, -0.12, 0.12, -0.18, 0.18, -0.24, -0.3, -0.36].map(d => essai(0.6 + 0.12 * i + d)).filter(Boolean);
        const bonne = places.find(q => !toucheBoite(lettres, q.x - rP, q.y - rP, q.x + rP, q.y + rP) && !pastilles.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 2 * rP + 2))
          || places.find(q => !pastilles.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 2 * rP + 2)) || places[0];
        if (bonne) {
          pastilles.push(bonne);
          el("circle", { cx: bonne.x, cy: bonne.y, r: 11, class: "t-numero-fond t-numero-faisceau f" + i }, g);
          texte(bonne.x, bonne.y + 4.5, String(i + 1), "centre numero", g);
        }
      } catch (e) {}
      g.addEventListener("click", () => montrer(i));
      return g;
    });
    // Choix en deux temps : on touche un faisceau (il passe devant, les autres s'effacent), puis on valide
    let vu = null;
    const zone = boutons(liste.map((c, i) => [(i + 1) + ". " + c.t, () => montrer(i), "secondaire choix-rayon"]));
    // Chaque proposition porte la couleur de son faisceau sur le dessin
    // La pastille de chaque réponse prend la couleur de son faisceau sur le dessin
    zone.querySelectorAll(".choix-rayon").forEach((b, i) => { const p = b.querySelector(".choix-num"); if (p) p.classList.add("f" + i); b.setAttribute("aria-pressed", "false"); });
    const ok = document.createElement("button");
    ok.type = "button"; ok.className = "bouton"; ok.textContent = "Valider ce faisceau"; ok.disabled = true;
    ok.onclick = () => { if (vu !== null) choisir(vu); };
    zone.appendChild(ok);
    function montrer(i) {
      if (repondu || groupes[i].classList.contains("t-faux")) return;
      vu = i; ok.disabled = false;
      groupes.forEach((g, n) => { g.classList.toggle("t-attenue", n !== i); g.classList.toggle("t-choisi", n === i); });
      groupes[i].parentNode.parentNode.appendChild(groupes[i].parentNode);   // le faisceau choisi passe devant
      zone.querySelectorAll(".choix-rayon").forEach((b, n) => { b.classList.toggle("choisi", n === i); b.setAttribute("aria-pressed", String(n === i)); });
    }
    let repondu = false;
    const essais = deuxEssais(liste.length);
    function choisir(i) {
      if (repondu) return;
      if (essais.essai(liste[i].juste, i, groupes, liste[i].indice || "Ce n'est pas ce faisceau.")) { vu = null; ok.disabled = true; groupes.forEach(g => g.classList.remove("t-attenue", "t-choisi")); return; }
      repondu = true;
      groupes.forEach((g, n) => { g.classList.remove("t-attenue"); g.classList.add(liste[n].juste ? (essais.rate() && n === i ? "t-corrige" : "t-juste") : n === i || g.classList.contains("t-faux") ? "t-faux" : "t-ecarte"); });
      document.querySelectorAll("#jeu-actions button").forEach((b, n) => { b.disabled = true; b.classList.remove("choisi"); if (n < liste.length && liste[n].juste) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      S.revele.push({ type: "faisceau", rayons: juste });
      const c = liste[i], bon = liste.find(x => x.juste);
      const deuxieme = essais.rate();
      fini(c.juste && !deuxieme, c.juste ? "<p><b>" + (deuxieme ? "Juste au 2e essai." : "Juste.") + "</b> " + bon.p + "</p>" : "<p><b>Faux.</b> " + c.p + "</p><p><b>La bonne réponse :</b> " + bon.p + "</p>", false, c.juste && deuxieme);
    }
  }

  // ---------- 6. calcul : taper une valeur ----------
  const SIGNE_PAR_DEFAUT = { "rayon-champ": false, "angle-champ": false, "phorie": false, "ecart-taille": false, "aniseiconie": false, "prisme-od": false, "prisme-og": false, "difference-prismatique": false, "convergence": false, "prisme-total": false, "decalage": false, "defocalisation": false };
  const UNITE_PAR_DEFAUT = { "FA": "mm", "OA'": "mm", "A'B'": "mm", "f-systeme": "mm", "rayon-champ": "mm", "angle-champ": "°", "remotum": "cm", "punctum": "cm", "gamma": "", "grossissement": "", "phorie": "Δ", "ecart-taille": "%", "aniseiconie": "%", "prisme-od": "Δ", "prisme-og": "Δ", "difference-prismatique": "Δ", "convergence": "Δ", "prisme-total": "Δ", "decalage": "cm", "defocalisation": "δ" };
  const NOMS_GRANDEURS = { "FA": "la position de l'image intermédiaire par rapport au foyer objet", "OA'": "la position de l'image", "A'B'": "la taille de l'image", "gamma": "le grandissement", "f-systeme": "la focale du système",
    "rayon-champ": "le rayon du champ", "angle-champ": "l'angle du champ", "grossissement": "le grossissement", "remotum": "HR", "punctum": "HP", "phorie": "la phorie", "ecart-taille": "l'écart de taille", "aniseiconie": "l'aniséiconie",
    "prisme-od": "l'effet prismatique de l'OD", "prisme-og": "l'effet prismatique de l'OG", "difference-prismatique": "l'effet prismatique vertical subi par le couple",
    "convergence": "la convergence requise", "prisme-total": "le prisme total subi par le couple", "decalage": "le décalage", "defocalisation": "la défocalisation",
    "course": "la course", "tours": "le nombre de tours", "avance-tour": "l'avance pour un tour", "graduation": "la valeur d'une graduation", "graduations": "le nombre de graduations à tourner", "course-graduations": "le déplacement" };
  // La méthode rappelée quand le calcul est faux (seulement les formules qui ne dépendent pas du montage)
  const METHODES_CALCUL = {
    "tours": "nombre de tours = course ÷ avance pour un tour (le pas, pour un système vis-écrou ; π × d, pour un pignon)",
    "course": "course = nombre de tours × avance pour un tour (le pas, pour un système vis-écrou ; π × d, pour un pignon)",
    "avance-tour": "en un tour, la crémaillère avance du périmètre du pignon : π × d",
    "graduation": "valeur d'une graduation = pas ÷ nombre de graduations du tambour",
    "graduations": "graduations à tourner = course ÷ valeur d'une graduation",
    "course-graduations": "déplacement = graduations tournées × (pas ÷ nombre de graduations)",
    "OA'": "relation de conjugaison, 1/OA' − 1/OA = 1/f', avec les distances algébriques",
    "A'B'": "grandissement γ = OA'/OA, puis A'B' = γ × AB",
    "gamma": "γ = OA'/OA (ou A'B'/AB)",
    "f-systeme": "formule de Gullstrand, V = V1 + V2 − e·V1·V2, puis f' = 1/V",
    "remotum": "HR = 1/R, R en dioptries : le résultat est en mètres, à convertir en cm",
    "punctum": "P = R − A, puis HP = 1/P, en mètres, à convertir en cm",
    "phorie": "phorie (Δ) = écart (cm) / distance (m)",
    "FA": "relation de Newton, FA × F'A' = −f'², avec les distances algébriques",
    "rayon-champ": "relie les deux bords donnés par la règle du champ (pupille et lucarne), puis lis la hauteur où cette droite coupe le plan étudié (Thalès)",
    "grossissement": "G = α' / α : l'angle sous lequel on voit l'image, divisé par l'angle sous lequel on verrait l'objet",
    "prisme-od": "règle de Prentice, P = c × D, c en cm",
    "prisme-og": "règle de Prentice, P = c × D, c en cm",
    "difference-prismatique": "règle de Prentice pour chaque œil, puis la différence des deux effets verticaux",
    "convergence": "convergence (Δ) = écart pupillaire (cm) / distance (m)",
    "prisme-total": "les prismes de même base devant les deux yeux s'additionnent",
    "decalage": "décalage (cm) = prisme (Δ) × distance (m)",
    "defocalisation": "l'œil emmétrope sans accommodation, plus le verre : il est trop convergent de la vergence du verre"
  };
  // La méthode générale ne s'affiche que si elle vaut pour ce montage : pas si la consigne donne déjà sa propre aide
  // (formule écrite), ni pour une chaîne de lentilles ou un objet à l'infini (la relation d'une lentille seule ne suffit pas)
  function methodeCalcul(E) {
    const m = METHODES_CALCUL[E.grandeur];
    if (!m || /Aide|=/.test(E.texte || "")) return "";
    if (["OA'", "A'B'", "gamma"].includes(E.grandeur) && S.sys && (S.sys.lentilles.length > 1 || S.sys.objet.infini)) return "";
    return m;
  }
  function valeurCalcul(E) {
    if (S.meca) {
      // Réglage mécanique : longueurs en mm (une graduation en µm), converties dans l'unité demandée
      const b = Mecanique.grandeur(S.meca, E.grandeur, E);
      if (b === null) return null;
      const u = E.unite !== undefined ? E.unite : Mecanique.UNITES[E.grandeur] || "", MM = { mm: 1, cm: 0.1, m: 0.001, "µm": 1000 };
      const base = Mecanique.UNITES[E.grandeur], f = base === "mm" ? MM[u] || 1 : base === "µm" ? (MM[u] || 1000) / 1000 : 1;
      return { valeur: b * f, unite: u, decimales: E.decimales !== undefined ? E.decimales : 1, signe: false, signeLibre: true, tolerance: E.tolerance, toleranceRelative: E.toleranceRelative };
    }
    const brute = S.schema ? Optique.grandeurSchema(S.schema, E.grandeur) : Optique.grandeur(S.sys, E.grandeur, { apres: E.apres, champ: E.champ, espace: S.N.espaceChamps && S.N.espaceChamps.apres });
    if (brute === null) return null;
    const unite = E.unite !== undefined ? E.unite : UNITE_PAR_DEFAUT[E.grandeur] || "";
    const longueur = ["FA", "OA'", "A'B'", "f-systeme", "rayon-champ", "remotum", "punctum"].includes(E.grandeur);
    const facteur = longueur && !S.schema ? ({ mm: 1, cm: 0.1, m: 0.001 }[unite] || 1) : 1;     // les schémas donnent déjà des cm
    const signe = E.signe !== undefined ? E.signe : SIGNE_PAR_DEFAUT[E.grandeur] !== false;
    return { valeur: brute * facteur, unite, decimales: E.decimales !== undefined ? E.decimales : 1,
      signe, signeLibre: !signe,                // « sans le signe » : seule la valeur absolue compte (essentiel.js)
      tolerance: E.tolerance, toleranceRelative: E.toleranceRelative };
  }
  function gesteCalcul(E, fini) {
    if (S.zoom) { S.zoom = false; regler(S.N.vue ? { ...S.N.vue } : cadrageAuto(S.sys)); }
    dessiner();
    const rep = valeurCalcul(E);
    const zone = $("jeu-actions");
    zone.innerHTML = "";
    const form = document.createElement("form");
    form.className = "saisie-calcul";
    form.innerHTML = '<label class="saisie-ligne"><span class="visuellement-cache"></span><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false"><span class="saisie-unite"></span></label>' +
      '<button class="bouton" type="submit">Valider</button><p class="saisie-aide"></p><div class="saisie-retour" role="status" aria-live="polite"></div>';
    form.querySelector(".visuellement-cache").textContent = "Ta réponse" + (rep.unite ? " en " + rep.unite : "");
    form.querySelector(".saisie-unite").textContent = rep.unite;
    // Les données du montage, comme sur un énoncé (lentille seule, objet à distance finie)
    if (!S.schema && S.sys && S.sys.lentilles.length) {
      const ls = S.sys.lentilles.filter(L => !L.oeil), o = S.sys.objet, don = document.createElement("p"), morceaux = [];
      ls.forEach(L => morceaux.push("f'" + (ls.length > 1 ? L.nom : "") + " = " + nb(L.f, 0, true) + " mm"));
      if (ls.length > 1) for (let k = 1; k < ls.length; k++) morceaux.push(ls[k - 1].nom + ls[k].nom + " = " + nb(ls[k].x - ls[k - 1].x, 0) + " mm");
      if (o.infini) morceaux.push("objet à l'infini, α = " + nb(Math.abs(Math.atan(o.s || 0)) * 180 / Math.PI, 1) + "°");
      else if (o.x !== undefined && ls[0]) { morceaux.push("O" + (ls.length > 1 ? "₁" : "") + "A = " + nb(o.x - ls[0].x, 0, true) + " mm"); morceaux.push("AB = " + nb(o.h, 0, true) + " mm"); }
      don.className = "saisie-donnees";
      don.textContent = "Données : " + morceaux.join(" · ");
      form.prepend(don);
    } else if (S.meca && S.meca.reglage) {
      // Les données du réglage, comme sur un énoncé
      const R = S.meca.reglage, morceaux = [], don = document.createElement("p");
      if (R.type === "vis-ecrou") morceaux.push("pas = " + nb(R.pas, 2) + " mm");
      if (R.type === "pignon-cremaillere") morceaux.push(R.diametre ? "diamètre du pignon = " + nb(R.diametre, 1) + " mm" : "module = " + nb(R.module, 2) + " mm, " + R.dents + " dents");
      if (R.graduations) morceaux.push("tambour : " + R.graduations + " graduations par tour");
      if (E.tours) morceaux.push(nb(E.tours, 2) + " tour" + (E.tours > 1 ? "s" : ""));
      if (E.course) morceaux.push("course = " + nb(E.course, 3) + " mm");
      if (E.graduationsTournees) morceaux.push(E.graduationsTournees + " graduations tournées");
      don.className = "saisie-donnees";
      don.textContent = "Données : " + morceaux.join(" · ");
      form.prepend(don);
    }
    form.querySelector(".saisie-aide").textContent = "Arrondi " + (rep.decimales === 0 ? "à l'unité" : "à " + nb(10 ** -rep.decimales, rep.decimales)) + (rep.signe ? " · n'oublie pas le signe" : "") + ".";
    ajouterAideUnite(form, rep, $("jeu-consigne").textContent, { seulementSiUtile: true });   // « Quelle unité ? » (essentiel.js), seulement si l'unité piège
    // La calculette du site (calculette.js), comme dans le QCM : elle garde ses calculs d'une étape à l'autre
    const calc = window.Calculette && Calculette.bouton({ type: "calcul" });
    if (calc) form.querySelector(".saisie-retour").before(calc);
    zone.appendChild(form);
    if (calc) Calculette.nouvelleQuestion();
    const champ = form.querySelector("input");
    // Le clavier « décimal » de l'iPhone n'a pas de signe moins : clavier normal si la réponse a un signe
    champ.inputMode = rep.signe ? "text" : "decimal";
    champ.focus({ preventScroll: true });
    let essais = 0, premier = null;
    form.onsubmit = e => {
      e.preventDefault();
      const r = corrigerCalcul(rep, champ.value);
      if (r.etat === "vide") { form.querySelector(".saisie-aide").textContent = "Écris un nombre (ex. −12,5)."; return; }
      essais++;
      // Premier essai faux : on dit ce qui cloche (signe, unité, arrondi) et la méthode, puis l'élève corrige lui-même.
      // Le niveau compte l'erreur du premier essai, comme un calcul posé.
      if (r.etat !== "juste" && essais === 1) {
        premier = champ.value.trim();
        // Valeur d'un autre champ que celui demandé : on le dit
        let autreChamp = "";
        if (["rayon-champ", "angle-champ"].includes(E.grandeur) && !S.schema) {
          const tape = parseFloat(String(champ.value).replace(",", ".").replace("−", "-"));
          ["pleine-lumiere", "moyen", "total"].filter(k => k !== (E.champ || "pleine-lumiere")).forEach(k => {
            try { const v = Optique.grandeur(S.sys, E.grandeur, { champ: k, espace: S.N.espaceChamps && S.N.espaceChamps.apres }); if (v !== null && Math.abs(Math.abs(v) - Math.abs(tape)) <= Math.max(0.6, Math.abs(v) * 0.03)) autreChamp = k; } catch (e) {}
          });
        }
        const NOMS_CHAMPS = { "pleine-lumiere": "du champ de pleine lumière", moyen: "du champ moyen", total: "du champ total" };
        const piste = autreChamp ? "C'est la valeur " + NOMS_CHAMPS[autreChamp] + ", pas celle qui est demandée : reprends les bords à relier." : r.etat === "signe" ? "Ta valeur est juste au signe près : attention au sens (mesure algébrique)."
          : r.etat === "unite" ? "Ta valeur est juste à une puissance de 10 près : vérifie l'unité ou la virgule."
          : r.etat === "arrondi" ? "Presque : vérifie l'arrondi demandé." : "Ce n'est pas la bonne valeur.";
        retour("<p><b>Faux.</b> Tu as tapé " + echapper(premier) + (rep.unite ? " " + echapper(rep.unite) : "") + ". " + piste + "</p>" +
          (methodeCalcul(E) ? '<p class="verif">Méthode : ' + echapper(methodeCalcul(E)) + ".</p>" : "") + "<p>Encore un essai : corrige et valide.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        champ.select(); champ.focus({ preventScroll: true });
        montrerRetour(true);
        return;
      }
      effacerRetour();
      champ.disabled = true;
      form.querySelector("button").disabled = true;
      if (S.schema) { S.faits.add("calc-" + E.grandeur); dessiner(); }
      const juste = r.etat === "juste" && essais === 1;
      fini(juste, "<p><b>" + (r.etat === "juste" ? (essais === 1 ? "Juste." : "Juste au 2e essai.") : "Faux.") + "</b> " + (essais === 2 && r.etat !== "juste" ? "Tu as tapé " + echapper(champ.value.trim()) + (rep.unite ? " " + echapper(rep.unite) : "") + ". " : "") + echapper(messageCalcul(rep, r).replace(/^Juste\s?[.:]\s*/, "")) + "</p>" +
        (r.etat === "unite" ? "<p>" + texteMathHTML(aideUnite(rep, $("jeu-consigne").textContent, true)) + "</p>" : "") +
        (methodeCalcul(E) ? '<p class="verif">' + (r.etat === "juste" ? "À retenir" : "Méthode") + " : " + echapper(methodeCalcul(E)) + ".</p>" : ""), false, r.etat === "juste" && essais === 2);
    };
  }

  // ======================================================================
  //  LES SCHÉMAS DE L'EXAMEN (Vision, niveaux « schema »). À l'écrit d'U5,
  //  pas de tracé exact à la règle : un schéma à main levée, légendé, coté,
  //  avec une conclusion rédigée. L'élève le monte pièce par pièce.
  //  Gestes : legender, regard, pointer, conclure (et calcul).
  //  optique.js (coupleOculaire) donne toutes les réponses.
  //  Attentes du correcteur : notes/coordination/schemas-U5-attendus.md
  // ======================================================================
  const CO = {                                   // le couple oculaire vu de dessus, en unités du dessin (480 × 300)
    T: { x: 160, y: 30 },
    yeux: { OG: { x: 90, y: 206 }, OD: { x: 230, y: 206 } },
    r: 38,
    C: { x: 402, y: 210, r: 32 },                // l'œil cyclope
    devie: 15 * Math.PI / 180                    // rotation dessinée de l'œil dévié : exagérée (schéma hors échelle)
  };
  const VERT_WORTH = "var(--f-vert-filtre, #167a47)";                  // filtre vert de la lanterne de Worth (pas de classe dans style.css)
  const norme = v => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };
  const tourner = (u, a) => ({ x: u.x * Math.cos(a) - u.y * Math.sin(a), y: u.x * Math.sin(a) + u.y * Math.cos(a) });   // a > 0 : la pointe part vers la droite
  const versT = oeil => norme({ x: CO.T.x - CO.yeux[oeil].x, y: CO.T.y - CO.yeux[oeil].y });
  const plus = (p, u, k) => ({ x: p.x + u.x * k, y: p.y + u.y * k });
  const minus = o => o === "OD" ? "d" : "g";
  // Ligne de regard d'un œil : vers T pour le fixateur, tournée pour l'œil dévié (une fois orienté)
  function regardDe(oeil) {
    if (oeil === S.co.fixateur) return versT(oeil);
    return S.regard || null;
  }
  // Où va chaque étiquette du geste « legender » (plusieurs emplacements possibles : un seul est le bon)
  function emplacementsCouple() {
    const sch = S.schema, c = S.co, r = CO.r, Q = CO.yeux, fix = c.fixateur, uF = versT(fix);
    const lr = plus(Q[fix], uF, Math.hypot(CO.T.x - Q[fix].x, CO.T.y - Q[fix].y) * 0.55);
    const barre = o => plus(Q[o], versT(o), r + 17);
    return [
      { id: "titre", etiquette: "Vue de dessus", places: [{ cle: "titre", x: CO.T.x, y: 288, large: 150 }], bon: "titre",
        pose: "Vue de dessus · " + (sch.distance <= 100 ? "VP " + nb(sch.distance, 0) + " cm" : "VL " + nb(sch.distance / 100, 0) + " m"),
        pourquoi: "Le nom de la vue et la distance du test s'écrivent sous le schéma : sans eux, le correcteur retire des points." },
      { id: "Qg", etiquette: "Q'g", places: [{ cle: "Qg", x: Q.OG.x, y: Q.OG.y }], bon: "Qg", pose: "Q'g",
        pourquoi: "Q'g est le centre de rotation de l'œil gauche : au centre du cercle de gauche (l'OG est à gauche, vu de dessus)." },
      { id: "Qd", etiquette: "Q'd", places: [{ cle: "Qd", x: Q.OD.x, y: Q.OD.y }], bon: "Qd", pose: "Q'd",
        pourquoi: "Q'd est le centre de rotation de l'œil droit : au centre du cercle de droite." },
      { id: "f" + minus(fix), etiquette: "f'" + minus(fix), places: [{ cle: "f" + minus(fix), x: Q[fix].x - uF.x * r, y: Q[fix].y - uF.y * r }], bon: "f" + minus(fix), pose: "f'" + minus(fix),
        pourquoi: "f'" + minus(fix) + " est la fovéa : au fond de l'œil, sur sa ligne de regard." },
      { id: "LR", etiquette: "LR" + minus(fix).toUpperCase(), places: [{ cle: "LR", x: lr.x, y: lr.y }], bon: "LR", pose: "LR" + minus(fix).toUpperCase(),
        pourquoi: "LR" + minus(fix).toUpperCase() + " est la ligne de regard de l'" + fix + " : de la fovéa à T, en passant par Q'." },
      ...(sch.filtres ? (() => {
        // Lanterne de Worth : un filtre devant chaque œil, les deux étiquettes se partagent les deux places
        const places = ["OG", "OD"].map(o => ({ cle: "dissociateur-" + o, oeil: o, ...barre(o) }));
        const filtre = o => ({ etiquette: "Filtre " + sch.filtres[o], places, bon: "dissociateur-" + o, pose: "Filtre " + sch.filtres[o],
          pourquoi: "Le filtre " + sch.filtres[o] + " est devant l'" + o + " : à la lanterne de Worth, l'" + o + " voit les symboles " + (sch.filtres[o] === "rouge" ? "rouges" : "verts") + "." });
        return [{ id: "dissociateur", ...filtre(sch.dissociateur.oeil) }, { id: "filtre2", ...filtre(fix) }];
      })() : [{ id: "dissociateur", etiquette: sch.dissociateur.court || sch.dissociateur.nom, places: ["OG", "OD"].map(o => ({ cle: "dissociateur-" + o, oeil: o, ...barre(o) })), bon: "dissociateur-" + sch.dissociateur.oeil,
        pose: sch.dissociateur.court || sch.dissociateur.nom,
        pourquoi: "Le dissociateur est devant l'" + sch.dissociateur.oeil + ". Sans dissociateur, le barème de 2021 ne donnait aucun point au schéma." }]),
      { id: "fixateur", etiquette: "Œil fixateur", places: [{ cle: "fixateur-OG", oeil: "OG", x: Q.OG.x - 46, y: 150, large: 82 }, { cle: "fixateur-OD", oeil: "OD", x: Q.OD.x + 50, y: 150, large: 82 }],
        bon: "fixateur-" + fix, pose: fix + " fixateur",
        pourquoi: "C'est l'" + fix + " qui fixe le point. Écris-le : le couple et l'œil cyclope doivent avoir le même œil fixateur." }
    ];
  }

  function dessinerCouple(g) {
    const c = S.co, sch = S.schema, r = CO.r, Q = CO.yeux, T = CO.T, fix = c.fixateur, dev = c.devie;
    const pose = id => S.etiq[id];
    // Repères : la médiane (de T au milieu des yeux) et la ligne des centres
    el("line", { x1: T.x, y1: T.y, x2: T.x, y2: Q.OG.y, class: "s-repere" }, g);
    el("line", { x1: Q.OG.x, y1: Q.OG.y, x2: Q.OD.x, y2: Q.OD.y, class: "s-repere" }, g);
    // Le point de fixation
    el("circle", { cx: T.x, cy: T.y, r: 3.4, class: "s-point-or" }, g);
    texte(T.x - 12, T.y + 9, "T", "point droite", g);
    // Chaque œil : globe, cornée tournée vers sa ligne de regard, Q', fovéa
    ["OG", "OD"].forEach(o => {
      const q = Q[o], u = regardDe(o) || versT(o), oriente = !!regardDe(o);
      el("circle", { cx: q.x, cy: q.y, r, class: "s-oeil" }, g);
      // L'œil dévié pas encore orienté : sa cornée et sa fovéa seules, sans ligne de regard
      if (!oriente) {
        const a1 = tourner(u, -0.5), a2 = tourner(u, 0.5);
        el("path", { d: `M${q.x + a1.x * r} ${q.y + a1.y * r} Q${q.x + u.x * r * 1.42} ${q.y + u.y * r * 1.42} ${q.x + a2.x * r} ${q.y + a2.y * r}`, class: "s-cornee" }, g);
      } else {
        const a1 = tourner(u, -0.5), a2 = tourner(u, 0.5);
        el("path", { d: `M${q.x + a1.x * r} ${q.y + a1.y * r} Q${q.x + u.x * r * 1.42} ${q.y + u.y * r * 1.42} ${q.x + a2.x * r} ${q.y + a2.y * r}`, class: "s-cornee" }, g);
        const f = plus(q, u, -r);
        el("circle", { cx: f.x, cy: f.y, r: 2.6, class: "s-fovea" }, g);
        // Ligne de regard : de la fovéa, par Q', jusqu'au-delà de T (en tirets fins)
        const loin = (q.y - T.y + 22) / -u.y;
        const bout = plus(q, u, loin);
        el("line", { x1: f.x, y1: f.y, x2: bout.x, y2: bout.y, class: "s-regard" + (o === dev ? " devie" : "") }, g);
      }
      el("circle", { cx: q.x, cy: q.y, r: 2.4, class: "s-point" }, g);
    });
    // Le rayon issu de T vers l'œil fixateur : sur sa ligne de regard, fléché, jusqu'à la fovéa (T' ≡ f')
    const uF = versT(fix), fF = plus(Q[fix], uF, -r);
    el("line", { x1: T.x, y1: T.y, x2: fF.x, y2: fF.y, class: "s-rayon" }, g);
    flecheDeSens(T.x, T.y, Q[fix].x + uF.x * r, Q[fix].y + uF.y * r, g);
    // Le rayon vers l'œil dévié : jusqu'à la cornée tant que T' n'est pas trouvé, puis par Q' jusqu'à la rétine
    const u0 = versT(dev), entree = plus(Q[dev], u0, r * 1.05);
    if (S.regard) {
      const fin = S.faits.has("Tprime") ? plus(Q[dev], u0, -r) : entree;
      el("line", { x1: T.x, y1: T.y, x2: fin.x, y2: fin.y, class: "s-rayon" }, g);
      flecheDeSens(T.x, T.y, entree.x, entree.y, g);
    }
    // Étiquettes posées (geste legender) et ce que le moteur a révélé
    const ecr = (x, y, t, cl) => texte(x, y, t, "s-etiq " + (cl || ""), g);
    if (pose("titre")) { ecr(T.x, 291, pose("titre"), "centre souligne"); }
    if (pose("Qg")) ecr(Q.OG.x - 7, Q.OG.y + 17, pose("Qg"), "droite");
    if (pose("Qd")) ecr(Q.OD.x + 7, Q.OD.y + 17, pose("Qd"));
    if (pose("f" + minus(fix))) ecr(fF.x + (fix === "OD" ? 6 : -6), fF.y + 17, pose("f" + minus(fix)) + (S.faits.has("Tprime") ? " ≡ T'" + minus(fix) : ""), fix === "OD" ? "" : "droite");
    if (pose("LR")) { const p = plus(Q[fix], uF, Math.hypot(T.x - Q[fix].x, T.y - Q[fix].y) * 0.55); ecr(p.x + (fix === "OD" ? 10 : -10), p.y, pose("LR"), fix === "OD" ? "" : "droite"); }
    if (pose("fixateur")) { const o = sch.fixateur; ecr(Q[o].x + (o === "OD" ? 50 : -46), 150, pose("fixateur"), "centre petit-etiq"); }
    // Le dissociateur devant l'œil dévié ; au Worth, un filtre devant chaque œil (rouge ou vert)
    [["dissociateur", sch.dissociateur.oeil], ["filtre2", fix]].forEach(([id, o]) => {
      if (!pose(id)) return;
      const u = versT(o), m = plus(Q[o], u, r + 17), p = tourner(u, Math.PI / 2), vert = sch.filtres && sch.filtres[o] === "vert";
      el("line", { x1: m.x - p.x * 17, y1: m.y - p.y * 17, x2: m.x + p.x * 17, y2: m.y + p.y * 17, class: "s-dissociateur", ...(vert ? { style: "stroke:" + VERT_WORTH } : {}) }, g);
      const t = ecr(m.x + (o === "OD" ? 22 : -22), m.y - 4, pose(id), (o === "OD" ? "" : "droite") + (vert ? "" : " rouge"));
      if (vert) t.style.fill = VERT_WORTH;
    });
    if (S.regard && S.regardValide) {
      const u = S.regard, q = Q[dev], f = plus(q, u, -r), p = plus(q, u, (q.y - T.y) * 0.62 / -u.y);
      ecr(p.x + (dev === "OD" ? 10 : -10), p.y, "LR" + minus(dev).toUpperCase(), dev === "OD" ? "" : "droite");
      ecr(f.x + (c.coteTprime > 0 ? -6 : 6), f.y + 17, "f'" + minus(dev), c.coteTprime > 0 ? "droite" : "");
      if (S.faits.has("Tprime")) {
        const t = plus(q, u0, -r);
        el("circle", { cx: t.x, cy: t.y, r: 3, class: "s-point-or" }, g);
        ecr(t.x + (c.coteTprime > 0 ? 6 : -6), t.y + 17, "T'" + minus(dev), (c.coteTprime > 0 ? "" : "droite") + " or");
      }
    }
    // Ce que voit le sujet (vue de face), en haut à droite
    const P = sch.perception, cx = CO.C.x;
    texte(cx, 21, "Vu par le sujet", "centre s-note", g);
    const vu = el("g", { class: "s-vu", "data-cadre": sch.filtres ? `${cx - 41} 25 82 33` : `${cx - 25} 25 50 29` }, g);
    if (sch.filtres) {
      // Worth : les symboles vus par chaque œil, de sa couleur, côte à côte (5 symboles = diplopie)
      const cote = { droite: 1, gauche: -1 }[P.cote], autre = P.oeil === "OD" ? "OG" : "OD";
      const groupe = (o, k) => {
        const rouge = sch.filtres[o] === "rouge", x0 = cx + k * 24, pts = rouge ? [[0, 33], [0, 51]] : [[-7, 32], [7, 32], [0, 50]];
        pts.forEach(([dx, y]) => el("circle", { cx: x0 + dx, cy: y, r: 4.6, class: rouge ? "s-point-rouge" : "", style: rouge ? "" : "fill:" + VERT_WORTH }, vu));
      };
      groupe(P.oeil, cote); groupe(autre, -cote);
      texte(cx, 72, "5 symboles", "centre s-note", g);
    }
    const sx = (P.cote === "droite" ? 1 : -1) * 22;
    if (!sch.filtres) {
      el("circle", { cx: cx - sx / 2, cy: 39.5, r: 3.6, class: "s-point-or" }, vu);
      if (/raie/.test(P.image)) el("line", { x1: cx + sx / 2, y1: 29, x2: cx + sx / 2, y2: 50, class: "s-dissociateur fin" }, vu);
      else el("circle", { cx: cx + sx / 2, cy: 39.5, r: 4.2, class: "s-point-rouge" }, vu);
    }
    if (P.ecart) {
      el("line", { x1: cx - sx / 2, y1: 60, x2: cx + sx / 2, y2: 60, class: "s-cote", "marker-start": "url(#pointe-axe)", "marker-end": "url(#pointe-axe)" }, g);
      texte(Math.min(cx + 30, W - 56), 64, nb(P.ecart, 1) + " cm", "s-note", g);
    }
    // L'œil cyclope : même œil fixateur, extériorisations seulement ici
    const C = CO.C, fC = { x: C.x, y: C.y + C.r };
    el("line", { x1: C.x - 62, y1: 80, x2: C.x - 62, y2: 292, class: "s-separation" }, g);
    el("circle", { cx: C.x, cy: C.y, r: C.r, class: "s-oeil" }, g);
    el("path", { d: `M${C.x - C.r * 0.48} ${C.y - C.r * 0.88} Q${C.x} ${C.y - C.r * 1.42} ${C.x + C.r * 0.48} ${C.y - C.r * 0.88}`, class: "s-cornee" }, g);
    el("circle", { cx: C.x, cy: C.y, r: 2.4, class: "s-point" }, g);
    el("circle", { cx: fC.x, cy: fC.y, r: 2.6, class: "s-fovea" }, g);
    const eC = S.faits.has("exterio") ? c.coteExteriorisation : 1;
    texte(C.x - eC * 6, C.y + 16, "Q'dg", "s-note" + (eC > 0 ? " droite" : ""), g);
    texte(C.x, 291, "Œil cyclope", "centre s-etiq souligne", g);
    if (S.faits.has("cyclope")) {
      // L'œil fixateur : T' sur la fovéa, extériorisé droit devant
      el("line", { x1: fC.x, y1: fC.y, x2: C.x, y2: 96, class: "s-exterio", "marker-end": "url(#pointe)" }, g);
      texte(C.x, fC.y + 18, "f'dg ≡ T'" + minus(fix), "centre s-note", g);
      texte(C.x + (c.coteExteriorisation > 0 ? -5 : 5), 92, "T''" + minus(fix), (c.coteExteriorisation > 0 ? "droite" : "") + " petit-etiq", g);
    }
    if (S.faits.has("exterio")) {
      const e = c.coteExteriorisation, haut = C.y - 96, dx = haut * Math.tan(CO.devie);
      const tR = { x: C.x - e * C.r * Math.sin(CO.devie), y: C.y + C.r * Math.cos(CO.devie) };
      el("line", { x1: tR.x, y1: tR.y, x2: C.x + e * dx, y2: 96, class: "s-exterio devie", "marker-end": "url(#pointe-image)" }, g);
      el("circle", { cx: tR.x, cy: tR.y, r: 3, class: "s-point-or" }, g);
      texte(tR.x - e * 7, tR.y + 6, "T'" + minus(dev), (e > 0 ? "droite" : "") + " petit-etiq or", g);
      texte(C.x + e * (dx + 5), 92, "T''" + minus(dev), (e > 0 ? "" : "droite") + " petit-etiq or", g);
      // L'angle entre les deux extériorisations : la phorie
      const a0 = -Math.PI / 2, a1 = a0 + e * CO.devie, R = 62;
      el("path", { d: `M${C.x + R * Math.cos(a0)} ${C.y + R * Math.sin(a0)} A${R} ${R} 0 0 ${e > 0 ? 1 : 0} ${C.x + R * Math.cos(a1)} ${C.y + R * Math.sin(a1)}`, class: "s-angle" }, g);
      texte(C.x + e * 22, C.y - R - 6, c.exo ? "EXO" : "ÉSO", (e > 0 ? "" : "droite") + " s-note", g);
    }
    if (S.faits.has("cote") && sch.perception.ecart) {
      const e = c.coteExteriorisation;
      // L'écart métrique entre les deux extériorisations, coté sur le schéma
      const yc = 112, ec = (C.y - yc) * Math.tan(CO.devie);
      el("line", { x1: C.x, y1: yc, x2: C.x + e * ec, y2: yc, class: "s-cote", "marker-start": "url(#pointe-axe)", "marker-end": "url(#pointe-axe)" }, g);
      texte(C.x - e * 6, yc + 4, nb(sch.perception.ecart, 1) + " cm", (e > 0 ? "droite" : "") + " s-note", g);
      texte(C.x - e * 6, yc + 20, "= " + nb(c.valeur, 1) + " Δ", (e > 0 ? "droite" : "") + " petit-etiq or", g);
    }
    legende();
  }

  // Coordonnées du dessin à partir d'un toucher
  function pointDessin(e) {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  }
  function aideSchema(t) {
    let p = $("jeu-actions").querySelector(".schema-aide");
    if (!p) { p = document.createElement("p"); p.className = "saisie-aide schema-aide"; p.setAttribute("role", "status"); $("jeu-actions").appendChild(p); }
    p.classList.toggle("faux", /^Faux/.test(t));
    p.textContent = t;
  }

  // ---------- legender : une étiquette, puis l'endroit où elle va ----------
  // Ce que l'emplacement désigne, pour le lecteur d'écran (seulement quand on le sait sûrement)
  function nomEmplacement(cle) {
    const c = String(cle || ""), oeil = /OG$/.test(c) ? "l'œil gauche" : /OD$/.test(c) ? "l'œil droit" : "";
    if (c === "titre") return ", sous le schéma";
    if (c === "Qg") return ", au centre de l'œil gauche";
    if (c === "Qd") return ", au centre de l'œil droit";
    if (c === "LR") return ", sur la ligne de regard";
    if (/^dissociateur-/.test(c) && oeil) return ", devant " + oeil;
    if (/^fixateur-/.test(c) && oeil) return ", à côté de " + oeil;
    if (/^f[gd]$/.test(c)) return ", au fond de l'œil";
    if (c === "retine") return ", sur la rétine";
    if (c === "verre") return ", sur le verre";
    return "";
  }
  function gesteLegender(E, fini) {
    nettoyerGlisser();
    const liste = TYPES_SCHEMA[S.schema.type].emplacements().filter(t => !E.etiquettes || E.etiquettes.includes(t.id));
    let choisie = null, fautes = 0;
    const ratesParEtiquette = {}, donnees = new Set();
    const remarques = [], occupes = new Set();
    const zone = $("jeu-actions");
    function rendre() {
      dessiner();
      // Les emplacements libres
      const libres = el("g", { class: "s-emplacements" + (choisie ? " actifs" : "") });
      let n = 0;
      const dessins = [], formes = [];
      const auPlusPres = viseur(dessins, p => formes.map(q => q.large ? Math.hypot(Math.max(0, Math.abs(p.x - q.x) - q.large / 2), Math.max(0, Math.abs(p.y - q.y + 3) - 10)) : Math.max(0, Math.hypot(p.x - q.x, p.y - q.y) - 8)));
      const vus = new Set();                     // un emplacement partagé par deux étiquettes (DLD / DLG) n'est dessiné qu'une fois
      liste.forEach(t => {
        if (S.etiq[t.id]) return;
        t.places.forEach(p => {
          if (vus.has(p) || occupes.has(p)) return;
          vus.add(p);
          n++;
          const gr = el("g", { class: "s-emplacement", tabindex: 0, role: "button", "aria-label": "Emplacement " + n + nomEmplacement(p.cle) }, libres);
          if (p.large) el("rect", { x: p.x - p.large / 2, y: p.y - 13, width: p.large, height: 20, rx: 6, class: "s-emplacement-forme" }, gr);
          else el("circle", { cx: p.x, cy: p.y, r: 8, class: "s-emplacement-forme" }, gr);
          el("circle", { cx: p.x, cy: p.y - (p.large ? 3 : 0), r: 20, class: "s-emplacement-zone" }, gr);
          const agir = () => poser(p, gr), rang = dessins.push(gr) - 1;
          formes.push(p);
          gr.addEventListener("click", e => auPlusPres(e, rang, k => poser(formes[k], dessins[k])));
          gr.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); agir(); } });
        });
      });
    }
    function puces() {
      zone.innerHTML = "";
      const rang = document.createElement("div");
      rang.className = "etiquettes-schema";
      liste.forEach(t => {
        const b = document.createElement("button");
        b.type = "button";
        // Une étiquette posée reste à sa place (grisée) : les autres ne bougent pas sous le doigt
        if (S.etiq[t.id]) { const don = donnees.has(t.id); b.className = "etiquette-schema posee" + (don ? " donnee" : ""); b.textContent = t.etiquette; b.disabled = true; b.setAttribute("aria-label", t.etiquette + (don ? ", placée pour toi" : ", posée")); rang.appendChild(b); return; }
        b.className = "etiquette-schema" + (choisie === t ? " choisie" : "");
        b.textContent = t.etiquette;
        b.setAttribute("aria-pressed", choisie === t);
        b.onclick = () => {
          choisie = choisie === t ? null : t; puces(); rendre();
          if (choisie && window.Sons && Sons.appui) Sons.appui();
          aideSchema(choisie ? "Touche sur le dessin l'endroit où va « " + t.etiquette + " »" + (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? "." : " (au clavier : Maj+Tab pour remonter jusqu'aux emplacements du dessin, puis Entrée).") : "");
          const meme = [...zone.querySelectorAll(".etiquette-schema")].find(x => x.textContent === t.etiquette); if (meme) meme.focus({ preventScroll: true });
        };
        rang.appendChild(b);
      });
      zone.appendChild(rang);
    }
    function poser(p, gr) {
      if (!choisie) { aideSchema("Choisis d'abord une étiquette dans la liste des étiquettes."); return; }
      const t = choisie;
      if (t.places.includes(p) && p.cle === t.bon) {
        S.etiq[t.id] = t.pose;
        occupes.add(p);
        choisie = null;
        if (window.Sons) Sons.juste();
        if (liste.every(x => S.etiq[x.id])) {
          rendre(); zone.innerHTML = "";
          fini(fautes === 0, "<p><b>" + (fautes === 0 ? "Schéma légendé sans faute." : "Schéma légendé, avec " + fautes + " erreur" + (fautes > 1 ? "s" : "") + " en route.") + "</b> " + (TYPES_SCHEMA[S.schema.type].legende || "") + "</p>" +
            (remarques.length ? "<p>" + remarques.map(echapper).join("</p><p>") + "</p>" : ""), false, fautes > 0);
          return;
        }
        effacerRetour();
        puces(); rendre(); aideSchema("« " + t.pose + " » est en place.");
        const premiere = zone.querySelector(".etiquette-schema:not(:disabled)"); if (premiere) premiere.focus({ preventScroll: true });
      } else {
        fautes++;
        if (!remarques.includes(t.pourquoi)) remarques.push(t.pourquoi);
        ratesParEtiquette[t.id] = (ratesParEtiquette[t.id] || 0) + 1;
        if (ratesParEtiquette[t.id] >= 2) {
          // 2e erreur sur la même étiquette : elle se pose à sa place, comme une réponse donnée
          const bonne = t.places.find(x => x.cle === t.bon);
          S.etiq[t.id] = t.pose; if (bonne) occupes.add(bonne); choisie = null; donnees.add(t.id);
          if (window.Sons) Sons.faux();
          if (liste.every(x => S.etiq[x.id])) {
            rendre(); zone.innerHTML = "";
            fini(false, "<p><b>Schéma légendé, avec " + fautes + " erreur" + (fautes > 1 ? "s" : "") + ".</b> " + (TYPES_SCHEMA[S.schema.type].legende || "") + "</p><p>" + remarques.map(echapper).join("</p><p>") + "</p>");
            return;
          }
          puces(); rendre(); aideSchema("");
          retour("<p><b>Faux.</b> " + echapper(t.pourquoi) + "</p><p>« " + echapper(t.pose) + " » est maintenant à sa place. Continue avec les autres étiquettes.</p>", "mal", "pensif", true);
          montrerRetour(true);
          return;
        }
        gr.classList.add("s-faux");
        if (window.Sons) Sons.faux();
        aideSchema("");
        retour("<p><b>Faux.</b> Pas à cet endroit. " + echapper(t.pourquoi) + "</p>", "mal", "pensif", true);
        montrerRetour(true);
      }
    }
    S.etiq = S.etiq || {};
    puces(); rendre();
    aideSchema("");
  }

  // ---------- regard : faire pivoter la ligne de regard de l'œil dévié ----------
  function gesteRegard(E, fini) {
    nettoyerGlisser();
    const c = S.co, dev = c.devie, q = CO.yeux[dev], T = CO.T;
    let hx = T.x, fini2 = false;
    function rendre() {
      S.regard = norme({ x: hx - q.x, y: T.y - q.y });
      dessiner();
      el("line", { x1: 18, y1: T.y, x2: 312, y2: T.y, class: "s-guide" });
      const gr = el("g", { class: "t-poignee t-choisi" });
      el("circle", { cx: hx, cy: T.y, r: 7, class: "t-poignee-point" }, gr);
    }
    const bouger = e => { if (fini2) return; const p = pointDessin(e); if (!p) return; hx = Math.max(24, Math.min(306, p.x)); rendre(); };
    let prise = false;
    const bas = e => { const p = pointDessin(e); if (!p || p.y > q.y - CO.r || p.x > 320) return; prise = true; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); bouger(e); e.preventDefault(); };
    const mvt = e => { if (prise) bouger(e); };
    const haut = () => { prise = false; };
    svg.addEventListener("pointerdown", bas);
    svg.addEventListener("pointermove", mvt);
    svg.addEventListener("pointerup", haut);
    svg.addEventListener("pointercancel", haut);
    svg.classList.add("s-glisse");
    nettoyerGlisser = () => {
      svg.removeEventListener("pointerdown", bas); svg.removeEventListener("pointermove", mvt);
      svg.removeEventListener("pointerup", haut); svg.removeEventListener("pointercancel", haut);
      svg.classList.remove("s-glisse");
      nettoyerGlisser = () => {};
    };
    const zone = boutons([
      ["◀︎", () => { hx = Math.max(24, hx - 8); rendre(); }, "secondaire bouton-fleche"],
      ["▶︎", () => { hx = Math.min(306, hx + 8); rendre(); }, "secondaire bouton-fleche"],
      ["Valider", valider]
    ]);
    zone.children[0].setAttribute("aria-label", "Tourner la ligne de regard vers la gauche");
    zone.children[1].setAttribute("aria-label", "Tourner la ligne de regard vers la droite");
    rendre();
    aideSchema("Fais glisser le point sur la ligne de T, ou utilise les flèches.");
    function valider() {
      const d = hx - T.x, s = Math.sign(d);
      if (Math.abs(d) < 6) { aideSchema("Pour l'instant, elle passe encore par T. Sous dissociation, l'" + dev + " n'a plus de raison de fixer T."); return; }
      fini2 = true;
      nettoyerGlisser();
      const juste = s === c.rotation;
      S.regard = tourner(versT(dev), c.rotation * CO.devie);
      S.regardValide = true;
      dessiner();
      const P = S.schema.perception;
      fini(juste, "<p><b>" + (juste ? "Juste." : "Faux.") + "</b> Le sujet voit l'image de l'" + P.oeil + " à " + P.cote + " : diplopie <b>" + c.diplopie + "</b>, donc " + c.nature +
        " (loi de Desmarres). En position passive, l'" + dev + " tourne vers " + (c.exo ? "la tempe" : "le nez") + " : sa ligne de regard croise LR" + minus(c.fixateur).toUpperCase() + " <b>" + c.croisementLR + "</b> T.</p>" +
        "<p>Sur le schéma, l'angle est exagéré pour qu'on le voie : c'est permis, le schéma n'est pas à l'échelle.</p>");
    }
  }

  // ---------- pointer : toucher le bon côté (T' sur la rétine, extériorisation sur l'œil cyclope) ----------
  function gestePointer(E, fini) {
    nettoyerGlisser();
    if (S.schema.type !== "couple-oculaire") { pointerZones(E, fini); return; }
    const c = S.co, dev = c.devie;
    if (E.quoi === "exteriorisation") S.faits.add("cyclope");
    dessiner();
    $("jeu-actions").innerHTML = "";
    let fait = false;
    const q = CO.yeux[dev], C = CO.C;
    // Zones à toucher, visibles : le fond de l'œil dévié, ou le haut de l'œil cyclope
    if (E.quoi === "image-devie") el("path", { d: `M${q.x - CO.r - 4} ${q.y + 4} A${CO.r + 4} ${CO.r + 4} 0 0 0 ${q.x + CO.r + 4} ${q.y + 4}`, class: "s-zone-touche" });
    else el("rect", { x: C.x - 58, y: 74, width: 116, height: C.y - C.r - 84, rx: 10, class: "s-zone-touche" });
    const toucher = e => {
      if (fait) return;
      const p = pointDessin(e);
      if (!p) return;
      let cote, attendu;
      if (E.quoi === "image-devie") {
        const d = Math.hypot(p.x - q.x, p.y - q.y), f = plus(q, S.regard, -CO.r);
        if (d < CO.r * 0.4 || d > CO.r * 1.6 || p.y < q.y - 6) { aideSchema("Touche le fond de l'" + dev + ", la moitié du cercle tournée vers toi."); return; }
        cote = Math.sign(p.x - f.x); attendu = c.coteTprime;
        if (Math.abs(p.x - f.x) < 1.5) { aideSchema("Là, c'est la fovéa f'" + minus(dev) + " : T'" + minus(dev) + " tombe-t-il vraiment dessus ?"); return; }
      } else {
        if (p.x < C.x - 62 || p.y > C.y - C.r) { aideSchema("Touche au-dessus de l'œil cyclope, à gauche ou à droite de T''" + minus(c.fixateur) + "."); return; }
        cote = Math.sign(p.x - C.x); attendu = c.coteExteriorisation;
        if (Math.abs(p.x - C.x) < 4) { aideSchema("Droit devant, c'est T''" + minus(c.fixateur) + ". Où va l'autre ?"); return; }
      }
      repondre(cote, attendu);
    };
    // La même réponse par deux boutons (doigt, clavier, lecteur d'écran) : à gauche ou à droite du repère
    function repondre(cote, attendu) {
      if (fait) return;
      if (attendu === undefined) attendu = E.quoi === "image-devie" ? c.coteTprime : c.coteExteriorisation;
      fait = true;
      nettoyerGlisser();
      const juste = cote === attendu;
      S.faits.add(E.quoi === "image-devie" ? "Tprime" : "exterio");
      dessiner();
      const d = minus(dev), cotePerçu = c.coteExteriorisation > 0 ? "droite" : "gauche";
      fini(juste, E.quoi === "image-devie"
        ? "<p><b>" + (juste ? "Juste." : "Faux.") + "</b> Le rayon issu de T passe par Q'" + d + " et tombe sur la rétine <b>" + c.retine + "</b> de l'" + dev + ", à côté de la fovéa : T'" + d + " ≠ f'" + d + ".</p>" +
          "<p>C'est ce décalage, et lui seul, qui fait voir double.</p>"
        : "<p><b>" + (juste ? "Juste." : "Faux.") + "</b> T'" + d + " est en rétine " + c.retine + " : il est extériorisé du côté opposé, à <b>" + cotePerçu + "</b>. L'image de l'" + dev + " est vue " + (c.croisee ? "du côté de l'autre œil : diplopie croisée" : "de son propre côté : diplopie homonyme") + ".</p>" +
          "<p>Les extériorisations ne se dessinent que sur l'œil cyclope, jamais sur le couple.</p>");
    }
    const repere = E.quoi === "image-devie" ? "la fovéa f'" + minus(dev) : "T''" + minus(c.fixateur);
    boutons([["1. À gauche de " + repere, () => repondre(-1), "secondaire choix-rayon"], ["2. À droite de " + repere, () => repondre(1), "secondaire choix-rayon"]]);
    svg.addEventListener("click", toucher);
    svg.classList.add("s-touche");
    nettoyerGlisser = () => { svg.removeEventListener("click", toucher); svg.classList.remove("s-touche"); nettoyerGlisser = () => {}; };
    aideSchema("");
  }

  // ---------- conclure : la conclusion rédigée sous le schéma ----------
  function phrasesCouple() {
    const c = S.co, sch = S.schema, d = minus(c.devie).toUpperCase(), f = minus(c.fixateur).toUpperCase();
    const ou = sch.distance <= 100 ? "en VP (" + nb(sch.distance, 0) + " cm)" : "en VL (" + nb(sch.distance / 100, 0) + " m)";
    if (sch.filtres) {
      // Worth : pas de valeur en Δ (le test ne mesure pas), on conclut sur le type de diplopie et la nature
      const fd = sch.filtres[c.fixateur], fv = sch.filtres[c.devie], cote = sch.perception.cote;
      const pl = x => x === "rouge" ? "rouges" : "verts";
      const ph = (nature, crois, dipl) => "5 symboles " + ou + ", les " + pl(fv) + " à " + cote + " des " + pl(fd) + " : diplopie " + dipl + ", " + nature + ". En position passive, LR" + d + " croise LR" + f + " " + crois + " T.";
      return [
        { juste: true, texte: ph(c.nature, c.croisementLR, c.diplopie) },
        { texte: ph(c.exo ? "ésophorie" : "exophorie", c.croisementLR === "derrière" ? "devant" : "derrière", c.croisee ? "homonyme" : "croisée"),
          pourquoi: "Les symboles de l'" + c.devie + " sont vus du côté " + (c.croisee ? "de l'autre œil : diplopie croisée" : "de cet œil : diplopie homonyme") + ", donc " + c.nature + " (loi de Desmarres)." },
        { texte: "5 symboles " + ou + " : la vision binoculaire est normale, le sujet fusionne les deux images.", pourquoi: "Un sujet qui fusionne voit 4 symboles. 5 symboles, c'est une diplopie." },
        { texte: "5 symboles " + ou + ", les " + pl(fv) + " à " + cote + " des " + pl(fd) + " : " + c.nature + " de " + nb(sch.distance / 10, 1) + " Δ, prisme base " + c.base + ".", pourquoi: "Le Worth dit le type de diplopie, pas sa valeur : il faut un autre test pour mesurer la phorie." }
      ];
    }
    const phrase = (nature, val, crois, dipl, base) => nature.charAt(0).toUpperCase() + nature.slice(1) + " de " + val + " Δ " + ou + " : en position passive, LR" + d + " croise LR" + f + " " + crois + " T, diplopie " + dipl + ". Prisme de réalignement base " + base + " sur l'" + c.devie + ".";
    const v = nb(c.valeur, 1), faux = nb(sch.perception.ecart * sch.distance / 100, 1);
    const autre = { exophorie: "ésophorie", "ésophorie": "exophorie", "derrière": "devant", devant: "derrière", "croisée": "homonyme", homonyme: "croisée", interne: "externe", externe: "interne" };
    return [
      { juste: true, texte: phrase(c.nature, v, c.croisementLR, c.diplopie, c.base) },
      { texte: phrase(autre[c.nature], v, autre[c.croisementLR], autre[c.diplopie], autre[c.base]), pourquoi: "Une diplopie " + c.diplopie + " donne une " + c.nature + " (loi de Desmarres)." },
      { texte: phrase(c.nature, v, c.croisementLR, c.diplopie, autre[c.base]), pourquoi: "Le prisme de réalignement d'une " + c.nature + " est base " + c.base + "." },
      { texte: phrase(c.nature, faux, c.croisementLR, c.diplopie, c.base), pourquoi: "La phorie est l'écart en cm divisé par la distance en m, pas multiplié." }
    ];
  }
  function gesteConclure(E, fini) {
    nettoyerGlisser();
    S.faits.add("cote");
    dessiner();
    const liste = melangerEtape(TYPES_SCHEMA[S.schema.type].conclusions());
    const zone = boutons(liste.map((p, i) => [p.texte, () => choisir(i), "secondaire choix-rayon"]));
    // Les mots qui changent d'une phrase à l'autre sont en gras : on compare des affirmations, pas des paragraphes
    const mots = t => t.split(/\s+/);
    const communs = mots(liste[0].texte).filter(m => liste.every(p => mots(p.texte).includes(m)));
    const differents = t => mots(t).filter(m => !communs.includes(m));
    zone.querySelectorAll(".choix-rayon").forEach((b, k) => {
      b.classList.add("choix-phrase");
      // Un seul bloc de texte dans le bouton (le bouton est une boîte flexible : sans ce bloc, chaque mot en gras deviendrait une colonne)
      b.innerHTML = '<span class="choix-num">' + (k + 1) + '</span><span class="choix-sep">. </span><span class="texte-choix">' + mots(liste[k].texte).map(m => communs.includes(m) ? echapper(m) : "<b>" + echapper(m) + "</b>").join(" ") + "</span>";
    });
    const essais = deuxEssais(liste.length);
    function choisir(i) {
      if (essais.essai(!!liste[i].juste, i, null, "Ta phrase dit « " + echapper(mots(liste[i].texte).filter(m => !mots(liste.find(x => x.juste).texte).includes(m)).join(" ")) + " » : c'est ce point qui ne colle pas avec ton schéma. Vérifie-le sur le dessin.")) return;
      const p = liste[i], bon = liste.find(x => x.juste);
      zone.querySelectorAll("button").forEach((b, n) => { b.disabled = true; if (liste[n].juste) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      fini(!!p.juste && !essais.rate(), "<p><b>" + (p.juste ? (essais.rate() ? "Juste au 2e essai : c'est la bonne conclusion." : "Juste : c'est la bonne conclusion.") : "Faux.") + "</b> " + (p.juste ? (TYPES_SCHEMA[S.schema.type].bravo || "") : echapper(p.pourquoi)) + "</p>" +
        (p.juste ? "" : "<p>À rédiger : " + echapper(bon.texte) + "</p>"), false, !!p.juste && essais.rate());
    }
  }

  // ---------- Les autres schémas de l'examen : œil réduit, parcours, image rétinienne, aniséiconie, prisme vertical ----------
  // Chaque type : dessiner (selon S.faits et S.etiq), emplacements (legender), pointer (zones à toucher), conclusions.
  function dessinerSchema() {
    const T = TYPES_SCHEMA[S.schema.type];
    if (!T || !S.co) { legende(); return; }
    // Hachures (parcours d'accommodation) : un motif dans les defs du dessin
    const defs = svg.querySelector("defs");
    if (defs) {
      const m = el("pattern", { id: "s-hachures", width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 7, class: "s-hachure-trait" }, m);
    }
    const g = el("g", { class: "s-schema" });
    T.dessiner(g);
    // Vue « Réel » : les vrais objets, sous le schéma (traces-reel.js)
    if (reelPossible()) {
      const d = el("g", { class: "t-decor", "aria-hidden": "true", "clip-path": "url(#t-cadre)" });
      svg.insertBefore(d, g);
      d.innerHTML = DecorReel.schema(S, g);
    }
    legende();
  }
  // Petits dessins communs
  const ligne = (g, x1, y1, x2, y2, classe, fleche) => el("line", { x1, y1, x2, y2, class: classe, ...(fleche ? { "marker-end": "url(#" + fleche + ")" } : {}) }, g);
  const ecrire = (g, x, y, t, classe) => texte(x, y, t, classe || "s-etiq centre", g);
  function rayonFleche(g, x1, y1, x2, y2, classe) { ligne(g, x1, y1, x2, y2, classe || "s-rayon"); flecheDeSens(x1, y1, x2, y2, g); }
  function coteH(g, x1, x2, y, t, classe) {        // cote horizontale à double flèche, texte au-dessus
    ligne(g, x1, y, x2, y, "s-cote");
    el("path", { d: `M${x1 + 5 * Math.sign(x2 - x1)} ${y - 3} L${x1} ${y} L${x1 + 5 * Math.sign(x2 - x1)} ${y + 3} M${x2 - 5 * Math.sign(x2 - x1)} ${y - 3} L${x2} ${y} L${x2 - 5 * Math.sign(x2 - x1)} ${y + 3}`, class: "s-cote s-cote-pointe" }, g);
    ecrire(g, (x1 + x2) / 2, y - 6, t, classe || "s-note centre or-note");
  }
  function plansHH(g, x, y, h) { ligne(g, x - 4, y - h, x - 4, y + h, "s-plan"); ligne(g, x + 4, y - h, x + 4, y + h, "s-plan"); }
  function verreSymbole(g, x, y, h, P, classe) {
    const c = P > 0 ? 1 : -1;
    ligne(g, x, y - h, x, y + h, "s-verre " + (classe || ""));
    el("path", { d: `M${x - 6} ${y - h + c * 7} L${x} ${y - h} L${x + 6} ${y - h + c * 7} M${x - 6} ${y + h - c * 7} L${x} ${y + h} L${x + 6} ${y + h - c * 7}`, class: "s-verre " + (classe || ""), fill: "none" }, g);
  }
  const posee = id => S.etiq && S.etiq[id];
  const dioptries = v => nb(v, 2, true) + " δ";

  // ---------- pointer (schémas autres que le couple) : toucher la bonne zone du dessin ----------
  // Ce que veut dire chaque zone, pour expliquer un premier toucher faux sans donner la bonne réponse
  const POURQUOI_ZONES = {
    image: { devant: "Une image devant la rétine (sans accommoder), c'est un œil myope : trop convergent pour sa longueur.",
             sur: "Une image sur la rétine sans accommoder, c'est un œil emmétrope.",
             derriere: "Une image derrière la rétine (sans accommoder), c'est un œil hypermétrope : pas assez convergent pour sa longueur." },
    remotum: { infini: "Un remotum à l'infini, c'est un œil emmétrope.",
               devant: "Un remotum réel, devant l'œil, c'est un œil myope.",
               derriere: "Un remotum virtuel, derrière l'œil, c'est un œil hypermétrope." }
  };
  const NOMS_ZONES = { sur: "sur la rétine", loin: "loin, au-delà du remotum", RP: "entre le remotum et le punctum", pres: "plus près que le punctum" };
  // Le mot écrit dans une zone à toucher doit y tenir. Sur un petit écran les lettres sont plus grosses : on les réduit
  // tant qu'elles restent lisibles (11 px à l'écran) ; si le mot ne tient toujours pas, la zone porte le numéro
  // de la même réponse dans la liste sous le dessin.
  function nommerZone(z, numero, gr, enHaut, lettres) {
    const t = texte(z.x + z.w / 2, 0, z.texte, "s-note centre", gr);
    let corps = 13, large = 0, echelle = 1;
    try { corps = parseFloat(getComputedStyle(t).fontSize) || 13; large = t.getBBox().width; echelle = (svg.getBoundingClientRect().width || W) / W; } catch (e) {}
    const besoin = large > z.w - 8 ? corps * (z.w - 8) / large : corps, plancher = 11 / echelle;
    let mot = besoin >= Math.min(corps, plancher) && besoin * 0.74 <= z.h - 6;
    if (mot) {
      if (besoin < corps) { corps = besoin; t.style.fontSize = corps.toFixed(2) + "px"; }
      // Le mot en haut ou en bas de sa zone, à une demi-hauteur de lettre du bord
      t.setAttribute("y", enHaut ? z.y + corps * 0.74 + 5.5 : z.y + z.h - Math.max(4.5, 7 - (corps - 12) * 0.3));
      try { const b = t.getBBox(); if (toucheBoite(lettres || [], b.x + 1, b.y + 3, b.x + b.width - 1, b.y + b.height - 3)) mot = false; } catch (e) {}
    }
    if (!mot) numeroterZone(z, numero, t);
    return { z, t, numero, mot };
  }
  function numeroterZone(z, numero, t) {
    t.textContent = String(numero); t.setAttribute("class", "t-label numero-poignee centre"); t.style.fontSize = "";
    let corps = 14;
    try { corps = parseFloat(getComputedStyle(t).fontSize) || 14; } catch (e) {}
    t.setAttribute("y", z.y + z.h / 2 + corps * 0.36);
  }
  function pointerZones(E, fini) {
    const def = TYPES_SCHEMA[S.schema.type].pointer[E.quoi]();
    dessiner();
    $("jeu-actions").innerHTML = "";
    let fait = false;
    const larges = [];
    const gz = el("g", { class: "s-zones" });
    // Le mot d'une zone s'écrit en haut ou en bas de la zone (z.haut). Si une lettre du schéma s'y trouve déjà (T''g au bout
    // de sa flèche), tous les mots passent de l'autre côté, quand il est libre.
    const lettres = boitesEtiquettes();
    const gene = (z, haut) => { const y = haut ? z.y : z.y + z.h - 20; return toucheBoite(lettres, z.x + 3, y, z.x + z.w - 3, y + 20); };
    const nommees = def.zones.filter(z => z.texte);
    const inverser = nommees.some(z => gene(z, !!z.haut)) && !nommees.some(z => gene(z, !z.haut));
    const ecrits = [];
    def.zones.forEach(z => {
      const gr = el("g", { class: "s-zone", tabindex: 0, role: "button", "aria-label": z.texte || NOMS_ZONES[z.cle] || z.cle }, gz);
      el("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 8, class: "s-zone-forme" }, gr);
      // Zone à toucher élargie (au moins 52 × 52 unités, 44 px sur un téléphone), posée SOUS les zones dessinées :
      // une petite zone voisine reste touchable sur son propre dessin
      const hz = Math.max(z.h, 66), wz = Math.max(z.w, 66);
      larges.push({ gr, z, aire: z.w * z.h, x: z.x + z.w / 2 - wz / 2, y: z.y + z.h / 2 - hz / 2, w: wz, h: hz, agir: () => choisir(z, gr) });
      if (z.texte) ecrits.push(nommerZone(z, def.zones.indexOf(z) + 1, gr, inverser ? !z.haut : !!z.haut, lettres));
      const agir = () => choisir(z, gr);
      gr.addEventListener("click", agir);
      gr.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); agir(); } });
    });
    // Tout en mots ou tout en numéros : si un seul mot ne tient pas dans sa zone, toutes les zones portent leur numéro
    if (ecrits.some(e => !e.mot)) ecrits.filter(e => e.mot).forEach(e => numeroterZone(e.z, e.numero, e.t));
    // Zones à toucher élargies, au-dessus des dessins : les plus petites en dernier (donc dessus), pour rester attrapables
    const gl = el("g", { class: "s-zones-larges" });
    // Les mêmes zones en boutons sous le dessin : une cible confortable au doigt et au clavier, même pour une zone étroite
    const grs = [...gz.querySelectorAll(".s-zone")];
    boutons(def.zones.map((z, k) => [(k + 1) + ". " + (z.texte || NOMS_ZONES[z.cle] || z.cle).replace(/^./, x => x.toUpperCase()), () => choisir(z, grs[k]), "secondaire choix-rayon"]));
    // Une zone élargie s'arrête au bord des zones dessinées voisines : un toucher dans une zone dessinée compte toujours pour elle
    larges.forEach(l => {
      let g = l.x, d = l.x + l.w, h = l.y, b = l.y + l.h;
      def.zones.forEach(o => {
        if (o === l.z) return;
        const chevaucheV = o.y < b && o.y + o.h > h, chevaucheH = o.x < d && o.x + o.w > g;
        if (chevaucheV && o.x >= l.z.x + l.z.w) d = Math.min(d, o.x);
        if (chevaucheV && o.x + o.w <= l.z.x) g = Math.max(g, o.x + o.w);
        if (chevaucheH && o.y >= l.z.y + l.z.h) b = Math.min(b, o.y);
        if (chevaucheH && o.y + o.h <= l.z.y) h = Math.max(h, o.y + o.h);
      });
      l.x = g; l.w = Math.max(0, d - g); l.y = h; l.h = Math.max(0, b - h);
    });
    larges.sort((a, b) => b.aire - a.aire).forEach(l => {
      const r = el("rect", { x: l.x, y: l.y, width: l.w, height: l.h, class: "s-zone-touche-large", "aria-hidden": "true" }, gl);
      r.addEventListener("click", l.agir); l.el = r;
    });
    let rate = false;
    function choisir(z, gr) {
      if (fait) return;
      const juste0 = z.cle === def.bon;
      if (gr.classList.contains("s-faux")) return;                       // zone déjà essayée : un 2e toucher ne compte pas
      if (!juste0 && !rate && def.zones.length >= 3) {
        rate = true;
        gr.classList.add("s-faux"); gr.setAttribute("aria-disabled", "true"); gr.style.pointerEvents = "none";
        const bz = [...document.querySelectorAll("#jeu-actions .choix-rayon")][def.zones.indexOf(z)]; if (bz) { bz.disabled = true; bz.classList.add("mauvais"); }
        larges.filter(l => l.gr === gr).forEach(l => { if (l.el) l.el.style.pointerEvents = "none"; });
        const autre = [...gz.querySelectorAll(".s-zone")].find(x => x !== gr); if (autre) autre.focus({ preventScroll: true });
        const raison = z.pourquoi || (POURQUOI_ZONES[E.quoi] || {})[z.cle] || "";
        retour("<p><b>Faux.</b> Ce n'est pas " + echapper(z.texte || NOMS_ZONES[z.cle] || "là") + "." + (raison ? " " + echapper(raison) + " Compare avec l'œil de l'énoncé." : "") + "</p><p>Encore un essai : touche une autre zone.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        montrerRetour(true);
        return;
      }
      effacerRetour();
      fait = true;
      const juste = juste0 && !rate;
      S.faits.add(def.fait || E.quoi);
      dessiner();
      fini(juste, "<p><b>" + (juste0 ? (rate ? "Juste au 2e essai." : "Juste.") : "Faux.") + "</b> " + def.message + "</p>", false, juste0 && rate);
    }
    aideSchema(def.aide || "Touche la bonne zone du dessin.");
  }

  // ===== 1. L'œil réduit amétrope : H H', rétine [R'], T∞, T', remotum =====
  const OR_ = { y: 150, xH: 240, xR: 360 };
  function xImageOeil(c) { return c.image === "devant" ? 312 : c.image === "derriere" ? 406 : OR_.xR; }
  function xRemotum(c) { return c.remotum === "devant" ? 120 : c.remotum === "derriere" ? 456 : 20; }
  const TYPE_OEIL = {
    legende: "Plans principaux, rétine, objet à l'infini et état accommodatif : sans eux, la position de T' ne veut rien dire.",
    bravo: "Nature, position de l'image, proximité en dioptries et remotum : tout y est.",
    dessiner(g) {
      const c = S.co, y = OR_.y, xH = OR_.xH, xR = OR_.xR, xT = xImageOeil(c);
      ligne(g, 10, y, 472, y, "s-repere");
      ecrire(g, 46, y + 5, "//", "s-note centre");
      [-34, 34].forEach(d => rayonFleche(g, 14, y + d, xH - 4, y + d));
      plansHH(g, xH, y, 66);
      ligne(g, xR, y - 72, xR, y + 72, "t-retine");
      if (S.faits.has("image")) {
        [-34, 34].forEach(d => {
          // De H' vers T', puis jusqu'à la rétine (myope) ; arrêté à la rétine et prolongé en tirets (hypermétrope)
          if (c.image === "derriere") { ligne(g, xH + 4, y + d, xR, y + d * (xT - xR) / (xT - xH - 4), "s-rayon"); ligne(g, xR, y + d * (xT - xR) / (xT - xH - 4), xT, y, "s-rayon tirets"); }
          else { ligne(g, xH + 4, y + d, xT, y, "s-rayon"); if (c.image === "devant") ligne(g, xT, y, xR, y - d * (xR - xT) / (xT - xH - 4), "s-rayon"); }
        });
        el("circle", { cx: xT, cy: y, r: 3.2, class: "s-point-or" }, g);
        ecrire(g, xT, y - 10, "T'", "s-etiq centre or");
        if (c.image !== "sur") coteH(g, Math.min(xT, xR), Math.max(xT, xR), y + 52, dioptries(c.ecart).replace(/^[+−-]/, ""));
      }
      if (S.faits.has("remotum")) {
        const x = xRemotum(c);
        el("circle", { cx: x, cy: y, r: 3.4, class: c.remotum === "derriere" ? "s-point-vide" : "s-point-or" }, g);
        ecrire(g, x, y + 22, "R", "s-etiq centre or");
      }
      if (S.faits.has("calc-remotum") && c.HR !== null) coteH(g, xH, xRemotum(c), y - 94, "HR = " + nb(c.HR, 0, true) + " cm");
      if (posee("HH")) ecrire(g, xH, y - 76, posee("HH"));
      if (posee("retine")) ecrire(g, xR, y - 80, posee("retine"));
      if (posee("objet")) ecrire(g, 26, y - 44, posee("objet"));
      if (posee("acc")) ecrire(g, xH, y + 94, posee("acc"), "s-etiq centre petit-etiq");
    },
    emplacements() {
      const y = OR_.y, xH = OR_.xH, xR = OR_.xR;
      return [
        { id: "HH", etiquette: "H H'", places: [{ cle: "HH", x: xH, y: y - 76, large: 52 }], bon: "HH", pose: "H H'", pourquoi: "H et H' sont les plans principaux de l'œil réduit : les deux traits verticaux." },
        { id: "retine", etiquette: "[R']", places: [{ cle: "retine", x: xR, y: y - 80, large: 48 }], bon: "retine", pose: "[R']", pourquoi: "[R'] désigne la rétine : le plan conjugué du remotum, le trait épais à droite." },
        { id: "objet", etiquette: "T∞", places: [{ cle: "objet", x: 30, y: y - 44, large: 46 }], bon: "objet", pose: "T∞", pourquoi: "T∞ est l'objet éloigné : à gauche, d'où arrivent les rayons parallèles." },
        { id: "acc", etiquette: "Acc = 0", places: [{ cle: "acc", x: xH, y: y + 94, large: 80 }], bon: "acc", pose: "Acc = 0", pourquoi: "L'état accommodatif se note sous l'œil, à côté des plans principaux." }
      ];
    },
    pointer: {
      image() {
        const c = S.co, y = OR_.y;
        return { bon: c.image, aide: "Touche la zone où se forme T' : devant la rétine, sur elle, ou derrière.",
          zones: [{ cle: "devant", x: 256, y: y - 60, w: 92, h: 120, texte: "devant" }, { cle: "sur", x: 350, y: y - 60, w: 20, h: 120, texte: "" }, { cle: "derriere", x: 372, y: y - 60, w: 92, h: 120, texte: "derrière" }],
          message: "Œil " + c.nature + " de " + dioptries(c.R) + " qui n'accommode pas : l'image T' de T∞ se forme " + ({ devant: "devant la rétine", derriere: "derrière la rétine", sur: "sur la rétine" })[c.image] + (c.image === "sur" ? "." : ", à " + dioptries(c.ecart).replace(/^[+−-]/, "") + " du plan rétinien. Cette proximité en dioptries se cote sur le schéma.") };
      },
      remotum() {
        const c = S.co, y = OR_.y;
        return { bon: c.remotum, aide: "Où est le remotum R de cet œil ?",
          zones: [{ cle: "infini", x: 2, y: y - 24, w: 36, h: 48, texte: "∞" }, { cle: "devant", x: 56, y: y - 24, w: 170, h: 48, texte: "devant l'œil" }, { cle: "derriere", x: 376, y: y - 24, w: 100, h: 48, texte: "derrière l'œil" }],
          message: c.remotum === "devant" ? "Le remotum d'un myope est réel, devant l'œil : c'est le point vu net sans accommoder." : c.remotum === "derriere" ? "Le remotum d'un hypermétrope est virtuel, derrière l'œil." : "Le remotum d'un emmétrope est à l'infini." };
      }
    },
    conclusions() {
      const c = S.co, R = dioptries(c.R), e = dioptries(c.ecart).replace(/^[+−-]/, ""), HR = c.HR === null ? "" : nb(Math.abs(c.HR), 0);
      const ph = (img, rem, hr) => "Œil " + c.nature + " de " + R + " : sans accommoder, l'image T' d'un objet éloigné se forme " + img + " la rétine, à " + e + " du plan rétinien. Le remotum est " + rem + (hr ? " (HR = " + hr + " cm)." : ".");
      const vrai = c.remotum === "devant" ? ["devant", "réel, devant l'œil", "−" + HR] : ["derrière", "virtuel, derrière l'œil", "+" + HR];
      const faux = c.remotum === "devant" ? ["derrière", "virtuel, derrière l'œil", "+" + HR] : ["devant", "réel, devant l'œil", "−" + HR];
      return [
        { juste: true, texte: ph(...vrai) },
        { texte: ph(faux[0], vrai[1], vrai[2]), pourquoi: "Un œil " + c.nature + " forme l'image d'un objet éloigné " + vrai[0] + " la rétine." },
        { texte: ph(vrai[0], faux[1], faux[2]), pourquoi: "HR = 1/R : avec R " + (c.R < 0 ? "négatif, le remotum est réel, devant l'œil." : "positif, le remotum est virtuel, derrière l'œil.") },
        { texte: ph(vrai[0], vrai[1], (c.R < 0 ? "−" : "+") + nb(Math.abs(c.HR) / 10, 0)), pourquoi: "HR = 1/R donne des mètres : " + nb(1 / Math.abs(c.R), 2) + " m, soit " + HR + " cm." }
      ];
    }
  };

  // ===== 2. Le parcours d'accommodation (œil nu, myope) : R, P, cotes depuis H =====
  const PA = { y: 150, xH: 430 };
  const xDist = d => PA.xH - 380 * d / (d + 30);                 // d en cm devant l'œil ; l'infini tout à gauche
  const TYPE_PARCOURS = {
    legende: "Origine des cotes, parcours hachuré et verres portés : le correcteur ne devine rien.",
    bravo: "Le parcours, ses deux bornes cotées, et ce que l'élève voit net ou flou.",
    dessiner(g) {
      const c = S.co, y = PA.y, xH = PA.xH, xR = xDist(-c.HR), xP = xDist(-c.HP);
      ligne(g, 8, y, 472, y, "s-repere");
      ecrire(g, 22, y - 10, "∞", "s-etiq centre");
      ligne(g, xH, y - 46, xH, y + 46, "s-plan");
      el("ellipse", { cx: xH + 22, cy: y, rx: 26, ry: 34, class: "s-oeil" }, g);
      if (S.faits.has("parcours")) el("rect", { x: xR, y: y - 9, width: xP - xR, height: 18, class: "s-hachure" }, g);
      if (S.faits.has("calc-remotum")) {
        el("circle", { cx: xR, cy: y, r: 3.4, class: "s-point-or" }, g); ecrire(g, xR, y - 14, "R", "s-etiq centre or");
        ligne(g, xR, y + 6, xR, y + 44, "s-rappel"); coteH(g, xH, xR, y + 40, "HR = " + nb(c.HR, 1, true) + " cm");
      }
      if (S.faits.has("calc-punctum")) {
        el("circle", { cx: xP, cy: y, r: 3.4, class: "s-point-or" }, g); ecrire(g, xP, y - 14, "P", "s-etiq centre or");
        ligne(g, xP, y + 6, xP, y + 78, "s-rappel"); coteH(g, xH, xP, y + 74, "HP = " + nb(c.HP, 1, true) + " cm");
      }
      if (posee("H")) ecrire(g, xH, y - 54, posee("H"));
      if (posee("parcours")) ecrire(g, (xR + xP) / 2, y - 40, posee("parcours"), "s-etiq centre or");
      if (posee("verre")) ecrire(g, xH + 22, y + 66, posee("verre"), "s-etiq centre petit-etiq");
    },
    emplacements() {
      const c = S.co, y = PA.y, xH = PA.xH, xR = xDist(-c.HR), xP = xDist(-c.HP);
      return [
        { id: "H", etiquette: "H, origine", places: [{ cle: "H", x: xH, y: y - 54, large: 50 }], bon: "H", pose: "H (origine)", pourquoi: "Les cotes partent de H : l'origine se précise sur le schéma." },
        { id: "parcours", etiquette: "Parcours d'accommodation", places: [{ cle: "loin", x: (22 + xR) / 2, y: y - 40, large: 70 }, { cle: "RP", x: (xR + xP) / 2, y: y - 40, large: 70 }, { cle: "pres", x: (xP + xH) / 2, y: y - 40, large: 70 }], bon: "RP", pose: "Parcours d'accommodation",
          pourquoi: "Le parcours d'accommodation va du remotum R au proximum P : c'est la partie hachurée." },
        { id: "verre", etiquette: "Œil nu", places: [{ cle: "verre", x: xH + 22, y: y + 66, large: 60 }], bon: "verre", pose: "Œil nu", pourquoi: "Les verres portés (ou « œil nu ») se notent près de l'œil." }
      ];
    },
    pointer: {
      parcours() {
        const c = S.co, y = PA.y, xR = xDist(-c.HR), xP = xDist(-c.HP);
        return { bon: "RP", aide: "Touche la partie de l'axe à hachurer : celle où l'œil voit net en accommodant.",
          zones: [{ cle: "loin", x: 30, y: y - 22, w: xR - 33, h: 44, texte: "", haut: true }, { cle: "RP", x: xR + 3, y: y - 22, w: xP - xR - 6, h: 44, texte: "" }, { cle: "pres", x: xP + 3, y: y - 22, w: PA.xH - xP - 7, h: 44, texte: "" }],
          message: "Sans accommoder, l'œil voit net en R ; en accommodant au maximum (" + dioptries(c.A).replace("+", "") + "), en P. Entre les deux, tout est net : c'est le parcours d'accommodation, à hachurer. Au-delà de R, c'est flou." };
      }
    },
    conclusions() {
      const c = S.co, r = nb(Math.abs(c.HR), 1), p = nb(Math.abs(c.HP), 1), faux = nb(100 / c.A, 1);
      const ph = (a, b, flou) => "Le parcours d'accommodation va de R, à " + a + " cm devant l'œil, à P, à " + b + " cm. Sans lunettes, ce myope voit net entre " + b + " et " + a + " cm, et flou " + flou + ".";
      return [
        { juste: true, texte: ph(r, p, "au-delà de " + r + " cm") },
        { texte: ph(r, p, "en deçà de " + p + " cm seulement"), pourquoi: "Un myope voit flou au-delà de son remotum : au-delà de " + r + " cm." },
        { texte: ph(r, faux, "au-delà de " + r + " cm"), pourquoi: "HP se calcule avec la proximité de P : R − A = " + dioptries(c.P) + ", pas avec A seule." },
        { texte: "Le parcours d'accommodation va de R à l'infini : ce myope voit net de loin sans lunettes.", pourquoi: "Le remotum d'un myope est à distance finie : il ne voit pas net de loin sans compensation." }
      ];
    }
  };

  // ===== 3. Image rétinienne : lunettes ou lentilles (myope), image intermédiaire Ai Bi =====
  const IR = { y: 150, xL: 120, xH: 250, xR: 370, u: 0.3 };
  function rayonsLunettes(c, xAi, couleur, g, avecRetine, u) {
    u = u || IR.u;
    const y = IR.y, hB = (IR.xL - xAi) * u, Bi = { x: xAi, y: y - hB };
    const pente = (y - Bi.y) / (IR.xH - Bi.x), yV = Bi.y + pente * (IR.xL - Bi.x);
    rayonFleche(g, 14, yV - (IR.xL - 14) * u, IR.xL, yV, "s-rayon " + couleur);
    rayonFleche(g, IR.xL, yV, IR.xH - 4, y, "s-rayon " + couleur);
    ligne(g, Bi.x, Bi.y, IR.xL, yV, "s-rayon tirets " + couleur);
    ligne(g, xAi, y, xAi, Bi.y, "s-image-inter " + couleur, "pointe-image");
    const yp = (IR.xR - IR.xH - 4) * pente;
    if (avecRetine) ligne(g, IR.xH + 4, y, IR.xR, y + yp, "s-rayon " + couleur);
    return { Bi, yp };
  }
  const TYPE_IMAGE = {
    legende: "Verre, image intermédiaire, plans principaux et images rétiniennes : chaque élément est nommé.",
    bravo: "L'image intermédiaire, les deux images rétiniennes comparées, et l'ordre de grandeur.",
    xAi(c) { return c.intermediaire === "devant" ? 30 : 200; },
    dessiner(g) {
      const c = S.co, y = IR.y;
      ligne(g, 8, y, 472, y, "s-repere");
      verreSymbole(g, IR.xL, y, 70, c.P);
      plansHH(g, IR.xH, y, 70);
      ligne(g, IR.xR, y - 80, IR.xR, y + 80, "t-retine");
      // Lentille de contact : l'œil reçoit le faisceau sous l'angle u
      rayonFleche(g, 14, y - (IR.xH - 14) * IR.u, IR.xH - 4, y, "s-rayon bleu");
      const yc = (IR.xR - IR.xH - 4) * IR.u;
      ligne(g, IR.xH + 4, y, IR.xR, y + yc, "s-rayon bleu");
      ligne(g, IR.xR + 8, y, IR.xR + 8, y + yc, "s-image-ret bleu");
      ecrire(g, 24, y - (IR.xH - 14) * IR.u - 8, "B∞", "s-etiq centre");
      if (S.faits.has("intermediaire")) {
        const r = rayonsLunettes(c, this.xAi(c), "", g, true);
        ligne(g, IR.xR + 16, y, IR.xR + 16, y + r.yp, "s-image-ret or");
        ecrire(g, r.Bi.x, r.Bi.y - 8, "Bi", "s-etiq centre or"); ecrire(g, r.Bi.x, y + 18, "Ai", "s-etiq centre or");
      }
      if (posee("DL")) ecrire(g, IR.xL, y - 80, posee("DL"));
      if (posee("HH")) ecrire(g, IR.xH, y - 80, posee("HH"));
      if (posee("yc")) ecrire(g, IR.xR + 12, y + yc + 18, posee("yc"), "s-etiq petit-etiq bleu-etiq");
      if (posee("yl")) { const yl = (IR.xR - IR.xH - 4) * (IR.u * (IR.xL - this.xAi(c)) / (IR.xH - this.xAi(c))); ecrire(g, IR.xR + 12, y + yl + 2, posee("yl"), "s-etiq petit-etiq or"); }
    },
    emplacements() {
      const c = S.co, y = IR.y, yc = (IR.xR - IR.xH - 4) * IR.u, yl = (IR.xR - IR.xH - 4) * (IR.u * (IR.xL - this.xAi(c)) / (IR.xH - this.xAi(c)));
      const pres = { cle: "petite", x: IR.xR + 52, y: y + yl + 2, large: 80 }, loin = { cle: "grande", x: IR.xR + 52, y: y + yc + 18, large: 80 };
      const grandeL = c.plusGrande === "lunettes";
      return [
        { id: "DL", etiquette: "DL " + dioptries(c.P), places: [{ cle: "DL", x: IR.xL, y: y - 80, large: 70 }], bon: "DL", pose: "DL " + dioptries(c.P), pourquoi: "Le verre porté et sa puissance s'écrivent au-dessus du verre." },
        { id: "HH", etiquette: "H H'", places: [{ cle: "HH", x: IR.xH, y: y - 80, large: 52 }], bon: "HH", pose: "H H'", pourquoi: "H H' : les plans principaux de l'œil, origine des angles sur ce schéma." },
        { id: "yl", etiquette: "y' lunettes", places: [grandeL ? loin : pres], bon: grandeL ? "grande" : "petite", pose: "y' lunettes", pourquoi: "En lunettes, suis le rayon or : il vient de Bi et arrive sur la rétine plus " + (grandeL ? "loin" : "près") + " de l'axe." },
        { id: "yc", etiquette: "y' lentille", places: [grandeL ? pres : loin], bon: grandeL ? "petite" : "grande", pose: "y' lentille", pourquoi: "En lentilles, suis le rayon bleu : l'œil reçoit directement le faisceau sous l'angle u." }
      ];
    },
    pointer: {
      intermediaire() {
        const c = S.co, y = IR.y;
        return { bon: c.intermediaire, aide: "Le verre donne d'abord une image Ai Bi de l'objet éloigné. Où se forme-t-elle ?",
          zones: [{ cle: "devant", x: 20, y: y - 40, w: 140, h: 80, texte: "devant le verre" }, { cle: "entre", x: 180, y: y - 40, w: 110, h: 80, texte: "entre verre et œil" }, { cle: "derriere", x: 312, y: y - 40, w: 100, h: 80, texte: "derrière l'œil" }],
          message: "Pour un objet éloigné, Ai Bi est au foyer image du verre" + (c.P < 0 ? " divergent : devant lui, virtuelle (à " + nb(Math.abs(100 / c.P), 0) + " cm)" : "") + ". Le compensateur parfait met ce foyer sur le remotum. L'œil voit Ai Bi sous un angle plus petit que l'objet : son image rétinienne est plus petite." };
      }
    },
    conclusions() {
      const c = S.co, e = nb(c.ecart, 0), grand = c.plusGrande, petit = grand === "lunettes" ? "lentilles" : "lunettes";
      const ph = (g2, p2, v) => "L'image rétinienne est plus grande en " + g2 + " qu'en " + p2 + ", d'environ " + v + " % (LH × |DL|). Un objet juste reconnu en " + g2 + " ne l'est plus en " + p2 + ".";
      return [
        { juste: true, texte: ph(grand, petit, e) },
        { texte: ph(petit, grand, e), pourquoi: "En lunettes, un verre " + (c.P < 0 ? "divergent rapetisse" : "convergent agrandit") + " l'image rétinienne." },
        { texte: ph(grand, petit, nb(c.LH * 10 * Math.abs(c.P), 0)), pourquoi: "Règle d'estimation : LH en cm, pas en mm : " + nb(c.LH, 1) + " × " + nb(Math.abs(c.P), 0) + " ≈ " + e + " %." },
        { texte: "L'image rétinienne a la même taille en lunettes et en lentilles : seul le confort change.", pourquoi: "La distance verre-œil change la taille de l'image rétinienne : c'est tout l'intérêt de la comparaison." }
      ];
    }
  };

  // ===== 4. Aniséiconie : schéma comparatif OD / OG en lunettes =====
  const TYPE_ANISEICONIE = {
    legende: "Deux couleurs, une par œil, et les deux verres nommés : le schéma comparatif se lit d'un coup d'œil.",
    bravo: "Le côté de l'image la plus grande, la valeur en %, et le risque pour la vision binoculaire.",
    xAi(P) { return IR.xL - Math.min(100, Math.abs(100 / P) * 2); },
    dessiner(g) {
      const c = S.co, y = IR.y;
      ligne(g, 8, y, 472, y, "s-repere");
      verreSymbole(g, IR.xL - 7, y, 70, c.OD, "or");
      verreSymbole(g, IR.xL + 7, y, 70, c.OG, "violet");
      plansHH(g, IR.xH, y, 70);
      ligne(g, IR.xR, y - 80, IR.xR, y + 80, "t-retine");
      ecrire(g, 24, y - 92, "B∞", "s-etiq centre");
      const voir = S.faits.has("plus-grande");
      ["OD", "OG"].forEach(o => {
        const xAi = this.xAi(c[o]), cl = o === "OD" ? "" : "violet";
        const r = rayonsLunettes(c, xAi, cl, g, voir, 0.45);
        ecrire(g, xAi, y + 18, "Ai" + o.slice(1).toLowerCase(), "s-etiq centre " + (o === "OD" ? "or" : "violet-etiq"));
        if (voir) { ligne(g, IR.xR + (o === "OD" ? 8 : 16), y, IR.xR + (o === "OD" ? 8 : 16), y + r.yp, "s-image-ret " + (o === "OD" ? "or" : "violet")); ecrire(g, IR.xR + 24, y + r.yp + (o === "OD" ? 12 : -2), "y'" + o.slice(1).toLowerCase(), "s-etiq " + (o === "OD" ? "or" : "violet-etiq")); }
      });
      if (posee("DLD")) ecrire(g, IR.xL - 7, y - 80, posee("DLD"), "s-etiq droite or");
      if (posee("DLG")) ecrire(g, IR.xL + 7, y + 92, posee("DLG"), "s-etiq violet-etiq");
      if (posee("HH")) ecrire(g, IR.xH, y - 80, posee("HH"));
    },
    emplacements() {
      const c = S.co, y = IR.y;
      return [
        { id: "DLD", etiquette: "DLD " + dioptries(c.OD), places: [{ cle: "haut", x: IR.xL - 44, y: y - 80, large: 76 }, { cle: "bas", x: IR.xL + 44, y: y + 92, large: 76 }], bon: "haut", pose: "DLD " + dioptries(c.OD), pourquoi: "Le verre de l'OD est tracé en or, comme ses rayons." },
        { id: "DLG", etiquette: "DLG " + dioptries(c.OG), places: [], bon: "bas", pose: "DLG " + dioptries(c.OG), pourquoi: "Le verre de l'OG est tracé en violet, comme ses rayons." },
        { id: "HH", etiquette: "H H'", places: [{ cle: "HH", x: IR.xH, y: y - 80, large: 52 }], bon: "HH", pose: "H H'", pourquoi: "Pour l'aniséiconie, on prend de préférence les plans principaux de chaque œil comme origine." }
      ].map((t, i, tout) => t.id === "DLG" ? { ...t, places: tout[0].places } : t);
    },
    pointer: {
      "plus-grande"() {
        const c = S.co, y = IR.y;
        return { bon: c.plusGrande, fait: "plus-grande", aide: "D'après les deux images intermédiaires, quel œil a la plus grande image rétinienne ? Touche-le sur la rétine.",
          zones: [{ cle: "OD", x: IR.xR - 4, y: y + 4, w: 54, h: 44, texte: "OD" }, { cle: "OG", x: IR.xR - 4, y: y + 52, w: 54, h: 44, texte: "OG" }],
          message: "Ai" + (c.plusGrande === "OD" ? "d" : "g") + " est vue sous le plus grand angle depuis H : l'" + c.plusGrande + " (verre de " + dioptries(c[c.plusGrande]) + ", le plus " + (c[c.plusGrande] < 0 ? "faible en myopie" : "convergent") + ") a la plus grande image rétinienne." };
      }
    },
    conclusions() {
      const c = S.co, v = nb(c.valeur, 1), autre = c.plusGrande === "OD" ? "OG" : "OD";
      const ph = (val, oeil) => "Aniséiconie induite d'environ " + val + " % (LH × |DLd − DLg|), en faveur de l'" + oeil + ". Au-delà de quelques %, elle peut gêner la fusion et perturber la vision binoculaire.";
      return [
        { juste: true, texte: ph(v, c.plusGrande) },
        { texte: ph(v, autre), pourquoi: "L'image la plus grande est celle de l'" + c.plusGrande + ", au verre le plus " + (c[c.plusGrande] < 0 ? "faible" : "convergent") + "." },
        { texte: ph(nb(c.LH * Math.abs(c.OD + c.OG), 1), c.plusGrande), pourquoi: "C'est la différence des deux verres qui compte : |DLd − DLg| = " + nb(Math.abs(c.OD - c.OG), 2) + " δ." },
        { texte: "Aucune aniséiconie : les deux yeux portent des verres de même signe.", pourquoi: "Des verres de puissances différentes donnent des images de tailles différentes, même de même signe." }
      ];
    }
  };

  // ===== 5. Le prisme vertical : deux vues de profil séparées, OD puis OG =====
  const PV = { xV: 210, xQ: 360, r: 32, yD: 76, yG: 222, gPx: 7 };
  function geoProfil(c, o) {
    const y0 = o === "OD" ? PV.yD : PV.yG, s = c.regard === "bas" ? 1 : -1;
    const B = { x: 30, y: y0 + s * 46 };
    const yS = y0 + s * 46 * (PV.xQ - PV.xV) / (PV.xQ - B.x);          // sans verre, le rayon B → Q' couperait le verre ici
    const I = { x: PV.xV, y: yS + s * PV.gPx * c[o].P };
    return { y0, s, B, I };
  }
  const TYPE_PRISME = {
    legende: "Deux vues de profil séparées, jamais superposées, et la base du prisme au point de passage.",
    bravo: "L'effet de chaque verre, la différence subie par le couple, et la gêne attendue.",
    dessiner(g) {
      const c = S.co;
      ligne(g, 0, 152, 480, 152, "s-separation");
      ["OD", "OG"].forEach(o => {
        const { y0, s, B, I } = geoProfil(c, o), Q = { x: PV.xQ, y: y0 };
        ligne(g, 8, y0, 472, y0, "s-repere");
        verreSymbole(g, PV.xV, y0, 56, c[o].P);
        el("circle", { cx: PV.xV, cy: y0, r: 2.6, class: "s-point" }, g);
        ecrire(g, PV.xV + 9, y0 - 6, "O", "s-note");
        el("circle", { cx: Q.x, cy: Q.y, r: PV.r, class: "s-oeil" }, g);
        el("path", { d: `M${Q.x - PV.r * 0.88} ${Q.y - PV.r * 0.48} Q${Q.x - PV.r * 1.42} ${Q.y} ${Q.x - PV.r * 0.88} ${Q.y + PV.r * 0.48}`, class: "s-cornee" }, g);
        el("circle", { cx: Q.x, cy: Q.y, r: 2.4, class: "s-point" }, g);
        ecrire(g, Q.x + 6, Q.y - 6, "Q'", "s-note");
        el("circle", { cx: B.x, cy: B.y, r: 3.2, class: "s-point-or" }, g);
        ecrire(g, B.x + 2, B.y + s * 16 + 4, "B", "s-etiq centre");
        rayonFleche(g, B.x, B.y, I.x, I.y);
        if (S.faits.has("deviation")) {
          rayonFleche(g, I.x, I.y, Q.x - PV.r, Q.y + (I.y - Q.y) * PV.r / (Q.x - I.x));
          const f = { x: Q.x + PV.r * (Q.x - I.x) / Math.hypot(Q.x - I.x, Q.y - I.y), y: Q.y + PV.r * (Q.y - I.y) / Math.hypot(Q.x - I.x, Q.y - I.y) };
          ligne(g, Q.x - PV.r, Q.y + (I.y - Q.y) * PV.r / (Q.x - I.x), f.x, f.y, "s-rayon");
          el("circle", { cx: f.x, cy: f.y, r: 2.6, class: "s-fovea" }, g);
          ligne(g, I.x, I.y, I.x + (I.x - B.x) * 0.35, I.y + (I.y - B.y) * 0.35, "s-rayon tirets");     // sans déviation
        }
        if (S.faits.has("rotation")) {
          const a = Math.atan2(I.y - Q.y, I.x - Q.x), R = 48, a0 = Math.PI;
          el("path", { d: `M${Q.x + R * Math.cos(a0)} ${Q.y + R * Math.sin(a0)} A${R} ${R} 0 0 ${s > 0 ? 0 : 1} ${Q.x + R * Math.cos(a)} ${Q.y + R * Math.sin(a)}`, class: "s-angle" }, g);
          ecrire(g, Q.x - R - 12, Q.y + s * 16 + 4, "w'" + o.slice(1).toLowerCase(), "s-note droite or-note");
        }
        if (S.faits.has("calc-prisme-" + o.toLowerCase())) ecrire(g, PV.xV - 10, y0 - 12, nb(c[o].effet, 1) + " Δ base " + c[o].base, "s-note droite or-note");
        if (posee("vue" + o)) ecrire(g, 12, y0 - 52, posee("vue" + o), "s-etiq");
        if (o === "OD" && posee("base")) { const yb = I.y + (c.OD.base === "haut" ? -18 : 22); ecrire(g, PV.xV + 12, yb, posee("base"), "s-etiq petit-etiq or"); }
      });
      if (S.faits.has("calc-difference-prismatique")) ecrire(g, 470, 148, "Couple : " + nb(c.difference, 1) + " Δ vertical", "s-note droite or-note");
    },
    emplacements() {
      const c = S.co, I = geoProfil(c, "OD").I;
      return [
        { id: "vueOD", etiquette: "OD · vue de profil", places: [{ cle: "vueOD", x: 70, y: PV.yD - 52, large: 120 }, { cle: "vueOG", x: 70, y: PV.yG - 52, large: 120 }], bon: "vueOD", pose: "OD · vue de profil", pourquoi: "On dessine l'OD en haut, l'OG en bas, chacun dans sa propre vue de profil." },
        { id: "vueOG", etiquette: "OG · vue de profil", places: [], bon: "vueOG", pose: "OG · vue de profil", pourquoi: "L'OG est la vue du bas." },
        { id: "base", etiquette: "Base", places: [{ cle: "haut", x: PV.xV + 30, y: I.y - 18, large: 44 }, { cle: "bas", x: PV.xV + 30, y: I.y + 24, large: 44 }], bon: c.OD.base, pose: "Base",
          pourquoi: "Verre " + (c.OD.P > 0 ? "convergent : la base est tournée vers le centre optique" : "divergent : la base est tournée vers le bord") + ", donc vers le " + c.OD.base + " au point de passage." }
      ].map((t, i, tout) => t.id === "vueOG" ? { ...t, places: tout[0].places } : t);
    },
    pointer: {
      deviation() {
        const c = S.co, { I } = geoProfil(c, "OD");
        return { bon: c.OD.base, fait: "deviation", aide: "Sur l'OD : après le verre, le rayon part vers le haut, tout droit, ou vers le bas ?",
          zones: [{ cle: "haut", x: I.x + 12, y: I.y - 58, w: 90, h: 40, texte: "vers le haut", haut: true }, { cle: "droit", x: I.x + 12, y: I.y - 16, w: 90, h: 30, texte: "tout droit", haut: true }, { cle: "bas", x: I.x + 12, y: I.y + 16, w: 90, h: 40, texte: "vers le bas", haut: true }],
          message: "Un prisme dévie la lumière vers sa base : ici vers le " + c.OD.base + ". L'image, elle, est vue déplacée vers le sommet, et l'œil doit tourner pour la suivre." };
      },
      rotation() {
        const c = S.co;
        return { bon: c.tourneLePlus, fait: "rotation", aide: "Quel œil doit tourner le plus pour regarder B ? Touche-le.",
          zones: [{ cle: "OD", x: PV.xQ - 40, y: PV.yD - 40, w: 80, h: 80, texte: "OD", haut: true }, { cle: "OG", x: PV.xQ - 40, y: PV.yG - 40, w: 80, h: 80, texte: "OG", haut: true }],
          message: "Le verre le plus " + (c.regard === "bas" ? "convergent" : "divergent") + " déplace le plus l'image : l'" + c.tourneLePlus + " tourne plus que l'autre (w'" + c.tourneLePlus.slice(1).toLowerCase() + " > w'" + (c.tourneLePlus === "OD" ? "g" : "d") + "). Dans le plan vertical, cette différence de rotation gêne la vision binoculaire." };
      }
    },
    conclusions() {
      const c = S.co, d = nb(c.difference, 1), autre = c.tourneLePlus === "OD" ? "OG" : "OD";
      const ph = (val, base, oeil) => "Le couple subit " + val + " Δ d'effet prismatique vertical (OD " + nb(c.OD.effet, 1) + " Δ, OG " + nb(c.OG.effet, 1) + " Δ, bases " + base + "). L'" + oeil + " doit tourner davantage ; les réserves fusionnelles verticales sont faibles, une gêne est probable.";
      const bases = c.OD.base === c.OG.base ? c.OD.base + "s" : "opposées";
      return [
        { juste: true, texte: ph(d, bases, c.tourneLePlus) },
        { texte: ph(d, bases, autre), pourquoi: "C'est l'" + c.tourneLePlus + ", au verre le plus " + (c.regard === "bas" ? "convergent" : "divergent") + ", qui tourne le plus." },
        { texte: ph(nb(c.OD.effet + c.OG.effet, 1), bases, c.tourneLePlus), pourquoi: "Bases du même côté : les effets se retranchent, le couple subit la différence (" + d + " Δ), pas la somme." },
        { texte: ph(d, c.OD.base === "haut" ? "basses" : "hautes", c.tourneLePlus), pourquoi: "Au point de passage, la base est vers le " + c.OD.base + " (" + (c.OD.P > 0 ? "verre convergent : base vers le centre optique" : "verre divergent : base vers le bord") + ")." }
      ];
    }
  };

  // ===== 6. D'autres schémas du couple vus de dessus : convergence, prismes, prisme dissociateur, brouillage =====
  // Même dessin que le couple oculaire (CO : T en haut, OG à gauche, OD à droite, vus de dessus).
  // cotes : +1 = vers la droite du dessin (la droite du sujet), −1 = vers la gauche.
  const HAUT = { x: 0, y: -1 };
  const coteNez = o => (o === "OD" ? -1 : 1);                      // côté du nez de chaque œil, sur le dessin
  const coteBaseDe = (o, base) => (base === "externe" ? -coteNez(o) : coteNez(o));
  const distanceTexte = d => (d <= 100 ? "VP " + nb(d, 0) + " cm" : "VL " + nb(d / 100, 0) + " m");
  const DEV_PRISME = 11 * Math.PI / 180;                           // déviation dessinée d'un prisme : exagérée (hors échelle)
  // Un œil vu de dessus : globe, cornée tournée vers u, Q', fovéa (q et r : autre géométrie que CO si besoin)
  function oeilDessus(g, q, u, r) {
    const a1 = tourner(u, -0.5), a2 = tourner(u, 0.5);
    el("circle", { cx: q.x, cy: q.y, r, class: "s-oeil" }, g);
    el("path", { d: `M${q.x + a1.x * r} ${q.y + a1.y * r} Q${q.x + u.x * r * 1.42} ${q.y + u.y * r * 1.42} ${q.x + a2.x * r} ${q.y + a2.y * r}`, class: "s-cornee" }, g);
    el("circle", { cx: q.x, cy: q.y, r: 2.4, class: "s-point" }, g);
    const f = plus(q, u, -r);
    el("circle", { cx: f.x, cy: f.y, r: 2.6, class: "s-fovea" }, g);
    return f;
  }
  // Un prisme vu de dessus, centré en m, perpendiculaire à u : un trait tant que sa base n'est pas posée, puis un triangle
  function prismeDessus(g, m, u, coteBase) {
    const p = tourner(u, Math.PI / 2), L = 20, e = 8;
    if (!coteBase) { ligne(g, m.x - p.x * L, m.y - p.y * L, m.x + p.x * L, m.y + p.y * L, "s-verre"); return; }
    const b = plus(m, p, coteBase * L), a = plus(m, p, -coteBase * L), b1 = plus(b, u, e), b2 = plus(b, u, -e);
    el("path", { d: `M${a.x} ${a.y} L${b1.x} ${b1.y} L${b2.x} ${b2.y} Z`, class: "s-verre", fill: "none" }, g);
  }
  // Les deux bouts d'un prisme : là où se pose l'étiquette de sa base
  const boutsPrisme = (m, u) => { const p = tourner(u, Math.PI / 2); return [-1, 1].map(k => ({ k, ...plus(m, p, k * 20) })); };
  // Deux zones à toucher de part et d'autre d'un point : côté nez, côté tempe (de l'œil o)
  function zonesNezTempe(m, o, y, h) {
    return ["nez", "tempe"].map(cle => {
      const s = cle === "nez" ? coteNez(o) : -coteNez(o);
      return { cle, x: s < 0 ? m.x - 58 : m.x + 6, y, w: 52, h, texte: cle, haut: true };
    });
  }
  function coteV(g, x, y1, y2, t) {                              // cote verticale à double flèche, texte à droite
    ligne(g, x, y1, x, y2, "s-cote");
    el("path", { d: `M${x - 3} ${y1 + 5} L${x} ${y1} L${x + 3} ${y1 + 5} M${x - 3} ${y2 - 5} L${x} ${y2} L${x + 3} ${y2 - 5}`, class: "s-cote s-cote-pointe" }, g);
    if (t) ecrire(g, x + 8, (y1 + y2) / 2 + 4, t, "s-note or-note");
  }
  function pointT(g) { el("circle", { cx: CO.T.x, cy: CO.T.y, r: 3.4, class: "s-point-or" }, g); texte(CO.T.x - 12, CO.T.y + 9, "T", "point droite", g); }
  // Les étiquettes « Q'g » et « Q'd » se partagent les deux centres : il faut savoir lequel est l'OG, vu de dessus
  function etiquettesQ(Q) {
    const places = ["OG", "OD"].map(o => ({ cle: "Q" + o, x: Q[o].x, y: Q[o].y }));
    return [
      { id: "Qg", etiquette: "Q'g", places, bon: "QOG", pose: "Q'g", pourquoi: "Vu de dessus, le sujet regarde vers le haut du dessin : son œil gauche est à gauche. Q'g va au centre du cercle de gauche." },
      { id: "Qd", etiquette: "Q'd", places, bon: "QOD", pose: "Q'd", pourquoi: "Vu de dessus, le sujet regarde vers le haut du dessin : son œil droit est à droite. Q'd va au centre du cercle de droite." }
    ];
  }
  function ecrireQ(g, Q) {
    if (posee("Qg")) ecrire(g, Q.OG.x - 7, Q.OG.y + 17, posee("Qg"), "s-etiq droite");
    if (posee("Qd")) ecrire(g, Q.OD.x + 7, Q.OD.y + 17, posee("Qd"), "s-etiq");
  }

  // ----- La convergence requise en VP -----
  const TYPE_CONVERGENCE = {
    legende: "Les deux centres de rotation, l'écart pupillaire et la distance cotés : la convergence se calcule avec eux.",
    bravo: "La convergence du couple, la part de chaque œil et le sens de rotation.",
    dessiner(g) {
      const c = S.co, Q = CO.yeux, T = CO.T, tourne = S.faits.has("rotation"), xD = 300;
      ligne(g, T.x, T.y, T.x, Q.OG.y, "s-repere");
      ligne(g, Q.OG.x, Q.OG.y, xD, Q.OD.y, "s-repere");
      ligne(g, T.x + 8, T.y, xD, T.y, "s-repere");
      pointT(g);
      ["OG", "OD"].forEach(o => {
        const q = Q[o], u = tourne ? versT(o) : HAUT, f = oeilDessus(g, q, u, CO.r);
        if (!tourne) { ligne(g, q.x, q.y - CO.r, q.x, 64, "s-regard"); return; }
        ligne(g, f.x, f.y, T.x, T.y, "s-regard"); flecheDeSens(q.x, q.y, T.x, T.y, g);
        ligne(g, q.x, q.y - CO.r, q.x, q.y - 70, "s-repere");
        // L'angle dont tourne chaque œil : de « droit devant » à sa ligne de regard
        const R = 58, a0 = -Math.PI / 2, a1 = Math.atan2(T.y - q.y, T.x - q.x), am = (a0 + a1) / 2;
        el("path", { d: `M${q.x + R * Math.cos(a0)} ${q.y + R * Math.sin(a0)} A${R} ${R} 0 0 ${a1 > a0 ? 1 : 0} ${q.x + R * Math.cos(a1)} ${q.y + R * Math.sin(a1)}`, class: "s-angle" }, g);
        if (S.faits.has("calc-convergence")) ecrire(g, q.x + (R + 10) * Math.cos(am) - coteNez(o) * 14, q.y + (R + 10) * Math.sin(am) - 4, nb(c.parOeil, 0) + " Δ", "s-note centre or-note");
      });
      coteH(g, Q.OG.x, Q.OD.x, 262, posee("ep") ? posee("ep") : "");
      coteV(g, xD, T.y, Q.OD.y, "");
      if (posee("dist")) ecrire(g, xD + 8, 122, posee("dist"), "s-etiq");
      if (posee("titre")) ecrire(g, T.x, 291, posee("titre"), "s-etiq centre souligne");
      ecrireQ(g, Q);
      if (S.faits.has("calc-convergence")) {
        ecrire(g, 410, 120, "C = " + nb(c.total, 0) + " Δ", "s-etiq centre or");
        ecrire(g, 410, 142, nb(c.parOeil, 0) + " Δ par œil", "s-note centre");
      }
      if (S.faits.has("cote")) ecrire(g, 410, 164, "soit " + nb(c.MA, 1) + " MA", "s-note centre");
    },
    emplacements() {
      const c = S.co, Q = CO.yeux, cotes = [{ cle: "ep", x: (Q.OG.x + Q.OD.x) / 2, y: 256, large: 70 }, { cle: "dist", x: 334, y: 118, large: 64 }];
      return [
        { id: "titre", etiquette: "Vue de dessus", places: [{ cle: "titre", x: CO.T.x, y: 288, large: 150 }], bon: "titre", pose: "Vue de dessus · " + distanceTexte(c.distance),
          pourquoi: "Le nom de la vue et la distance s'écrivent sous le schéma." },
        ...etiquettesQ(Q),
        { id: "ep", etiquette: nb(c.ecart, 0) + " mm", places: cotes, bon: "ep", pose: "EP " + nb(c.ecart, 0) + " mm", pourquoi: "L'écart pupillaire se cote entre les deux centres de rotation, Q'g et Q'd." },
        { id: "dist", etiquette: nb(c.distance, 0) + " cm", places: [], bon: "dist", pose: nb(c.distance, 0) + " cm", pourquoi: "La distance de lecture se cote de T à la ligne des centres de rotation." }
      ].map((t, i, tout) => t.id === "dist" ? { ...t, places: tout.find(x => x.id === "ep").places } : t);
    },
    pointer: {
      rotation() {
        const c = S.co, q = CO.yeux.OD;
        return { bon: c.rotation, fait: "rotation", aide: "Pour fixer T, de quel côté tourne l'OD : vers le nez ou vers la tempe ?",
          zones: zonesNezTempe({ x: q.x, y: q.y }, "OD", 96, 56),
          message: "T est sur la médiane, plus près que l'infini : chaque œil tourne vers le nez. C'est la convergence. Les deux lignes de regard se croisent en T." };
      }
    },
    conclusions() {
      const c = S.co, t = nb(c.total, 0), m = nb(c.parOeil, 0), d = nb(c.distance / 100, 2), e = nb(c.ecart / 10, 1);
      const ph = (tot, par, sens) => "En " + distanceTexte(c.distance) + ", avec un écart pupillaire de " + nb(c.ecart, 0) + " mm, la convergence requise vaut " + tot + " Δ (" + e + " cm ÷ " + d + " m), soit " + par + " Δ par œil, chaque œil tournant vers " + sens + ". En mètres-angles : " + nb(c.MA, 1) + " MA.";
      return [
        { juste: true, texte: ph(t, m, "le nez") },
        { texte: ph(t, m, "la tempe"), pourquoi: "Pour fixer un point proche, les deux yeux tournent vers le nez : c'est la convergence." },
        { texte: ph(m, nb(c.parOeil / 2, 0), "le nez"), pourquoi: e + " cm ÷ " + d + " m = " + t + " Δ pour le couple ; chaque œil en fait la moitié." },
        { texte: ph(nb(c.ecart / c.distance, 1), nb(c.ecart / c.distance / 2, 1), "le nez"), pourquoi: "Écart en cm et distance en m : " + e + " ÷ " + d + " = " + t + " Δ." }
      ];
    }
  };

  // ----- Des prismes de même base devant les deux yeux -----
  const PR = { yP: 118, yT: 30 };
  function geoPrismes(c, o) {
    // Le rayon utile, après déviation, passe par Q' : il entre dans le prisme un peu à côté de « droit devant »
    const q = CO.yeux[o], cb = coteBaseDe(o, c.base), d = norme({ x: cb * Math.tan(DEV_PRISME), y: 1 });
    const m = plus(q, d, -(q.y - PR.yP) / d.y), imp = plus(q, d, CO.r);
    return { q, cb, d, m, imp };
  }
  const TYPE_PRISMES = {
    legende: "Chaque prisme dessiné devant son œil, avec sa base et sa valeur : c'est ce qui fixe le sens de la déviation.",
    bravo: "Le sens de la déviation, l'effort demandé au couple et sa valeur.",
    dessiner(g) {
      const c = S.co, tourne = S.faits.has("rotation");
      ecrire(g, 160, 20, "T (" + nb(c.distance / 100, 0) + " m)", "s-note centre");
      ["OG", "OD"].forEach(o => {
        const { q, cb, d, m, imp } = geoPrismes(c, o);
        const u = tourne ? norme({ x: -d.x, y: -d.y }) : HAUT, f = oeilDessus(g, q, u, CO.r);
        rayonFleche(g, m.x, PR.yT, m.x, m.y);
        prismeDessus(g, m, HAUT, posee("base" + o) ? cb : null);
        if (posee("base" + o)) ecrire(g, m.x - coteNez(o) * 26, m.y - 14, nb(c.prisme, 0) + " Δ B" + (c.base === "interne" ? "I" : "E"), "s-note centre or-note");
        if (S.faits.has("deviation")) {
          rayonFleche(g, m.x, m.y, q.x, q.y);
          ligne(g, q.x, q.y, imp.x, imp.y, "s-rayon");
          if (!tourne) { el("circle", { cx: imp.x, cy: imp.y, r: 3, class: "s-point-or" }, g); ecrire(g, imp.x + cb * 8, imp.y + 16, "T'" + minus(o), "s-etiq petit-etiq or" + (cb < 0 ? " droite" : "")); }
        }
        if (tourne) {
          const bout = plus(q, u, (q.y - 40) / -u.y);
          ligne(g, f.x, f.y, bout.x, bout.y, "s-regard devie");
          ecrire(g, f.x - coteNez(o) * 8, f.y + 16, "f'" + minus(o) + " ≡ T'" + minus(o), "s-note or-note " + (o === "OG" ? "droite" : ""));   // côté tempe : les deux ne se gênent pas
        }
      });
      if (posee("titre")) ecrire(g, CO.T.x, 291, posee("titre"), "s-etiq centre souligne");
      ["OG", "OD"].forEach(o => { if (posee("base" + o)) ecrire(g, CO.yeux[o].x - coteNez(o) * (CO.r + 10), CO.yeux[o].y + 4, o, "s-note" + (o === "OG" ? " droite" : "")); });
      if (S.faits.has("calc-prisme-total")) {
        ecrire(g, 400, 120, nb(c.prisme, 0) + " Δ + " + nb(c.prisme, 0) + " Δ", "s-note centre");
        ecrire(g, 400, 144, "= " + nb(c.total, 0) + " Δ B" + (c.base === "interne" ? "I" : "E"), "s-etiq centre or");
      }
      if (S.faits.has("cote")) ecrire(g, 400, 168, c.effort, "s-note centre");
    },
    emplacements() {
      const c = S.co, places = [];
      ["OG", "OD"].forEach(o => { const { m } = geoPrismes(c, o); boutsPrisme(m, HAUT).forEach(b => places.push({ cle: o + (b.k === coteNez(o) ? "-nez" : "-tempe"), x: b.x, y: b.y })); });
      const cote = c.base === "interne" ? "nez" : "tempe";
      const base = o => ({ id: "base" + o, etiquette: "Base " + o, places, bon: o + "-" + cote, pose: "Base " + o,
        pourquoi: "Base " + c.base + " : la base de chaque prisme est du côté " + (cote === "nez" ? "du nez" : "de la tempe") + ". Vu de dessus, l'" + o + " est à " + (o === "OD" ? "droite" : "gauche") + "." });
      return [
        { id: "titre", etiquette: "Vue de dessus", places: [{ cle: "titre", x: CO.T.x, y: 288, large: 150 }], bon: "titre", pose: "Vue de dessus · " + distanceTexte(c.distance), pourquoi: "Le nom de la vue et la distance s'écrivent sous le schéma." },
        base("OD"), base("OG")
      ];
    },
    pointer: {
      deviation() {
        const c = S.co, { m } = geoPrismes(c, "OD");
        return { bon: c.lumiere, fait: "deviation", aide: "Après le prisme de l'OD, le rayon issu de T part vers le nez ou vers la tempe ?",
          zones: zonesNezTempe(m, "OD", m.y + 4, 44),
          message: "Un prisme dévie la lumière vers sa base : ici vers " + (c.lumiere === "nez" ? "le nez" : "la tempe") + ". Si l'œil ne bougeait pas, T' tomberait sur la rétine " + c.retine + ", à côté de la fovéa." };
      },
      rotation() {
        const c = S.co, { m } = geoPrismes(c, "OD");
        return { bon: c.rotation, fait: "rotation", aide: "Pour ramener T' sur la fovéa, l'OD tourne vers le nez ou vers la tempe ?",
          zones: zonesNezTempe(m, "OD", m.y + 4, 44),
          message: "L'image est vue vers le sommet du prisme, côté " + (c.image === "nez" ? "nez" : "tempe") + " : pour garder la vision simple, chaque œil tourne de ce côté. Les deux yeux tournent vers " + (c.rotation === "nez" ? "le nez : le couple converge." : "la tempe : le couple diverge.") };
      }
    },
    conclusions() {
      const c = S.co, p = nb(c.prisme, 0), t = nb(c.total, 0), autre = { nez: "la tempe", tempe: "le nez" }, sens = { nez: "le nez", tempe: "la tempe" };
      const reserve = e => "C'est la réserve de " + e + " qui est sollicitée.";
      const ph = (lum, rot, effort, val) => "Les prismes base " + c.base + " dévient la lumière vers " + lum + " ; pour garder T' sur chaque fovéa, chaque œil tourne vers " + rot + " : le couple doit fournir " + val + " Δ de " + effort + " (" + p + " Δ + " + p + " Δ). " + reserve(effort);
      const autreEffort = c.effort === "divergence" ? "convergence" : "divergence";
      return [
        { juste: true, texte: ph(sens[c.lumiere], sens[c.rotation], c.effort, t) },
        { texte: ph(sens[c.lumiere], autre[c.rotation], autreEffort, t), pourquoi: "L'œil tourne vers le sommet du prisme, du côté où l'image est vue : ici vers " + sens[c.rotation] + "." },
        { texte: ph(sens[c.lumiere], sens[c.rotation], c.effort, p), pourquoi: "Chaque œil subit " + p + " Δ : le couple en subit " + t + "." },
        { texte: ph(autre[c.lumiere], sens[c.rotation], c.effort, t), pourquoi: "Un prisme dévie la lumière vers sa base, donc vers " + sens[c.lumiere] + " ici." }
      ];
    }
  };

  // ----- Le décalage d'un test vu à travers un prisme devant un seul œil -----
  function geoDissoc(c) {
    // Œil au prisme : tourné vers T ; le rayon dévié vers la base passe par Q' et tombe à côté de la fovéa
    const o = c.oeil, q = CO.yeux[o], u = versT(o), v = { x: -u.x, y: -u.y }, p = tourner(u, Math.PI / 2);
    const d = norme(plus(v, p, c.coteBase * Math.tan(DEV_PRISME)));
    const m = plus(q, d, -(CO.r + 44)), imp = plus(q, d, CO.r);
    return { o, q, u, d, m, imp };
  }
  const TYPE_DISSOC = {
    legende: "Le prisme devant le bon œil, sa base, et l'œil fixateur : sans eux, on ne peut pas dire de quel côté part l'image.",
    bravo: "Le côté du décalage, sa valeur en cm, et l'effort que demanderait la fusion.",
    dessiner(g) {
      const c = S.co, Q = CO.yeux, T = CO.T, fix = c.fixateur, dev = c.oeil, C = CO.C;
      ligne(g, T.x, T.y, T.x, Q.OG.y, "s-repere");
      ligne(g, Q.OG.x, Q.OG.y, Q.OD.x, Q.OD.y, "s-repere");
      pointT(g);
      // L'œil fixateur : regard vers T, T' sur la fovéa
      const uF = versT(fix), fF = oeilDessus(g, Q[fix], uF, CO.r);
      rayonFleche(g, T.x, T.y, Q[fix].x + uF.x * CO.r, Q[fix].y + uF.y * CO.r);
      ligne(g, Q[fix].x + uF.x * CO.r, Q[fix].y + uF.y * CO.r, fF.x, fF.y, "s-rayon");
      // L'œil au prisme
      const { q, u, m, imp } = geoDissoc(c), f = oeilDessus(g, q, u, CO.r);
      if (posee("prisme")) {
        prismeDessus(g, m, u, posee("base") ? c.coteBase : null);
        ecrire(g, m.x + c.coteBase * 26, m.y - 12, nb(c.prisme, 0) + " Δ" + (posee("base") ? " B" + (c.base === "externe" ? "E" : "I") : ""), "s-note or-note" + (c.coteBase < 0 ? " droite" : ""));
      }
      rayonFleche(g, T.x, T.y, m.x, m.y);
      if (S.faits.has("deviation")) {
        rayonFleche(g, m.x, m.y, q.x, q.y);
        ligne(g, q.x, q.y, imp.x, imp.y, "s-rayon");
        el("circle", { cx: imp.x, cy: imp.y, r: 3, class: "s-point-or" }, g);
        ecrire(g, imp.x + c.coteBase * 7, imp.y + 16, "T'" + minus(dev), "s-etiq petit-etiq or" + (c.coteBase < 0 ? " droite" : ""));
        ecrire(g, f.x - c.coteBase * 6, f.y + 16, "f'" + minus(dev), "s-note" + (c.coteBase > 0 ? " droite" : ""));
      }
      if (posee("titre")) ecrire(g, T.x, 291, posee("titre"), "s-etiq centre souligne");
      if (posee("fixateur")) ecrire(g, Q[fix].x + (fix === "OD" ? 50 : -38), 150, posee("fixateur"), "s-etiq centre petit-etiq");
      // L'œil cyclope : les extériorisations, seulement ici
      const fC = { x: C.x, y: C.y + C.r };
      ligne(g, C.x - 62, 80, C.x - 62, 292, "s-separation");
      el("circle", { cx: C.x, cy: C.y, r: C.r, class: "s-oeil" }, g);
      el("path", { d: `M${C.x - C.r * 0.48} ${C.y - C.r * 0.88} Q${C.x} ${C.y - C.r * 1.42} ${C.x + C.r * 0.48} ${C.y - C.r * 0.88}`, class: "s-cornee" }, g);
      el("circle", { cx: C.x, cy: C.y, r: 2.4, class: "s-point" }, g);
      el("circle", { cx: fC.x, cy: fC.y, r: 2.6, class: "s-fovea" }, g);
      texte(C.x, 291, "Œil cyclope", "centre s-etiq souligne", g);
      el("line", { x1: fC.x, y1: fC.y, x2: C.x, y2: 96, class: "s-exterio", "marker-end": "url(#pointe)" }, g);
      texte(C.x - c.coteImage * 5, 92, "T''" + minus(fix), (c.coteImage > 0 ? "droite" : "") + " petit-etiq", g);
      texte(C.x, 21, "Vu par le sujet", "centre s-note", g);
      if (S.faits.has("exteriorisation")) {
        const e = c.coteImage, haut = C.y - 96, dx = haut * Math.tan(DEV_PRISME * 1.4);
        el("line", { x1: fC.x, y1: fC.y, x2: C.x + e * dx, y2: 96, class: "s-exterio devie", "marker-end": "url(#pointe-image)" }, g);
        texte(C.x + e * (dx + 5), 92, "T''" + minus(dev), (e > 0 ? "" : "droite") + " petit-etiq or", g);
        // Ce que voit le sujet : la ligne de l'œil fixateur, et celle de l'œil au prisme décalée
        const cx = C.x, sx = e * 26, vu = el("g", { class: "s-vu", "data-cadre": `${cx + sx / 2 - 27} 26 54 32` }, g);
        ligne(vu, cx, 31, cx, 53, "s-exterio");
        ligne(vu, cx + sx, 31, cx + sx, 53, "s-exterio devie");
        texte(cx - e * 5, 70, minus(fix).toUpperCase(), "s-note " + (e > 0 ? "droite" : ""), g);
        texte(cx + sx + e * 5, 70, minus(dev).toUpperCase(), "s-note or-note " + (e > 0 ? "" : "droite"), g);
      }
      if (S.faits.has("calc-decalage")) {
        const e = c.coteImage, yc = 118, ec = (C.y - yc) * Math.tan(DEV_PRISME * 1.4);
        el("line", { x1: C.x, y1: yc, x2: C.x + e * ec, y2: yc, class: "s-cote", "marker-start": "url(#pointe-axe)", "marker-end": "url(#pointe-axe)" }, g);
        texte(C.x - e * 6, yc + 4, nb(c.decalage, 1) + " cm", (e > 0 ? "droite" : "") + " s-note or-note", g);
      }
    },
    emplacements() {
      const c = S.co, Q = CO.yeux, fix = c.fixateur;
      // Les places des prismes devant chaque œil (même position que celui de l'énoncé, en miroir pour l'autre œil)
      const mDe = o => { const u = versT(o); return plus(Q[o], u, CO.r + 44); };
      const prismes = ["OG", "OD"].map(o => ({ cle: "prisme-" + o, ...(o === c.oeil ? geoDissoc(c).m : mDe(o)) }));
      const bouts = [];
      ["OG", "OD"].forEach(o => boutsPrisme(o === c.oeil ? geoDissoc(c).m : mDe(o), versT(o)).forEach(b => bouts.push({ cle: o + (b.k === coteNez(o) ? "-nez" : "-tempe"), x: b.x, y: b.y })));
      const coteB = c.base === "externe" ? "tempe" : "nez";
      return [
        { id: "titre", etiquette: "Vue de dessus", places: [{ cle: "titre", x: CO.T.x, y: 288, large: 150 }], bon: "titre", pose: "Vue de dessus · " + distanceTexte(c.distance), pourquoi: "Le nom de la vue et la distance du test s'écrivent sous le schéma." },
        { id: "prisme", etiquette: "Prisme " + nb(c.prisme, 0) + " Δ", places: prismes, bon: "prisme-" + c.oeil, pose: "Prisme", pourquoi: "Le prisme est devant l'" + c.oeil + " ; vu de dessus, l'" + c.oeil + " est à " + (c.oeil === "OD" ? "droite" : "gauche") + "." },
        { id: "base", etiquette: "Base", places: bouts, bon: c.oeil + "-" + coteB, pose: "Base", pourquoi: "Base " + c.base + " devant l'" + c.oeil + " : la base est du côté " + (coteB === "nez" ? "du nez" : "de la tempe") + " de cet œil." },
        { id: "fixateur", etiquette: "Œil fixateur", places: [{ cle: "fixateur-OG", oeil: "OG", x: Q.OG.x - 38, y: 150, large: 82 }, { cle: "fixateur-OD", oeil: "OD", x: Q.OD.x + 50, y: 150, large: 82 }],
          bon: "fixateur-" + fix, pose: fix + " fixateur", pourquoi: "C'est l'" + fix + " qui fixe le test : il n'a pas de prisme." }
      ];
    },
    pointer: {
      deviation() {
        const c = S.co, { m } = geoDissoc(c);
        return { bon: c.lumiere, fait: "deviation", aide: "Après le prisme, le rayon issu de T part vers le nez ou vers la tempe de l'" + c.oeil + " ?",
          zones: zonesNezTempe(m, c.oeil, m.y + 4, 40),
          message: "Le prisme dévie la lumière vers sa base, donc vers " + (c.lumiere === "nez" ? "le nez" : "la tempe") + ". Le rayon passe par Q'" + minus(c.oeil) + " et tombe sur la rétine " + c.retine + " : T'" + minus(c.oeil) + " ≠ f'" + minus(c.oeil) + "." };
      },
      exteriorisation() {
        const c = S.co, C = CO.C, cote = c.coteImage > 0 ? "droite" : "gauche";
        return { bon: cote, fait: "exteriorisation", aide: "Sur l'œil cyclope : le sujet voit le test de l'" + c.oeil + " à gauche ou à droite de celui de l'" + c.fixateur + " ?",
          zones: [{ cle: "gauche", x: C.x - 60, y: 82, w: 56, h: 56, texte: "gauche", haut: true }, { cle: "droite", x: C.x + 4, y: 82, w: 56, h: 56, texte: "droite", haut: true }],
          message: "T'" + minus(c.oeil) + " est sur la rétine " + c.retine + " : il est extériorisé du côté opposé, vers le sommet du prisme. Le sujet voit le test de l'" + c.oeil + " à " + cote + " de celui de l'" + c.fixateur + "." };
      }
    },
    conclusions() {
      const c = S.co, p = nb(c.prisme, 0), dm = nb(c.distance / 100, 2), v = nb(c.decalage, 1), cote = c.coteImage > 0 ? "droite" : "gauche", oppose = cote === "droite" ? "gauche" : "droite";
      const sommet = c.base === "externe" ? "le nez" : "la tempe";
      const ph = (cot, val, effort) => "Le prisme de " + p + " Δ base " + c.base + " devant l'" + c.oeil + " déplace son image vers le sommet : le sujet voit le test de l'" + c.oeil + " " + val + " cm à " + cot + " de celui de l'" + c.fixateur + " (" + p + " Δ × " + dm + " m). Pour fusionner, l'" + c.oeil + " devrait tourner vers " + sommet + " : " + effort + " de " + p + " Δ.";
      const autre = c.effort === "convergence" ? "divergence" : "convergence";
      return [
        { juste: true, texte: ph(cote, v, c.effort) },
        { texte: ph(oppose, v, c.effort), pourquoi: "Un prisme déplace l'image vers son sommet, pas vers sa base : ici vers " + sommet + " de l'" + c.oeil + ", donc à " + cote + "." },
        { texte: ph(cote, nb(c.prisme / (c.distance / 100), 1), c.effort), pourquoi: "Décalage (cm) = prisme (Δ) × distance (m) : " + p + " × " + dm + " = " + v + " cm." },
        { texte: ph(cote, v, autre), pourquoi: "Tourner vers " + sommet + ", c'est une " + c.effort + "." }
      ];
    }
  };

  // ----- Le brouillage : un verre convexe devant chaque œil emmétrope, objet éloigné -----
  const BR = { yeux: { OG: { x: 110, y: 196 }, OD: { x: 290, y: 196 } }, r: 46, yL: 112, xR: 16, yImg: 214 };
  const TYPE_BROUILLAGE = {
    legende: "Les verres avec leur vergence devant chaque œil, et l'état accommodatif : sans eux, la position de T' ne veut rien dire.",
    bravo: "La position de l'image, la défocalisation en dioptries, le remotum et l'effet d'une accommodation.",
    dessiner(g) {
      const c = S.co, im = S.faits.has("image");
      ecrire(g, 200, 22, "T∞", "s-etiq centre");
      ["OG", "OD"].forEach(o => {
        const q = BR.yeux[o], r = BR.r, fv = oeilDessus(g, q, HAUT, r), yR = q.y + r;
        // Le verre convexe (flèches vers l'extérieur), devant l'œil
        ligne(g, q.x - 34, BR.yL, q.x + 34, BR.yL, "s-verre");
        el("path", { d: `M${q.x - 27} ${BR.yL - 6} L${q.x - 34} ${BR.yL} L${q.x - 27} ${BR.yL + 6} M${q.x + 27} ${BR.yL - 6} L${q.x + 34} ${BR.yL} L${q.x + 27} ${BR.yL + 6}`, class: "s-verre", fill: "none" }, g);
        [-1, 1].forEach(k => {
          const x = q.x + k * BR.xR, yC = q.y - Math.sqrt(r * r - BR.xR * BR.xR);
          rayonFleche(g, x, 34, x, BR.yL);
          ecrire(g, x, 74, "//", "s-note centre");
          ligne(g, x, BR.yL, x, yC, "s-rayon");
          if (im) {
            // T' en avant de la rétine (écart exagéré) : les rayons s'y croisent puis divergent jusqu'à la rétine
            const xr = q.x - k * BR.xR * (yR - BR.yImg) / (BR.yImg - yC);
            ligne(g, x, yC, q.x, BR.yImg, "s-rayon"); ligne(g, q.x, BR.yImg, xr, yR - 1, "s-rayon");
          }
        });
        if (im) { el("circle", { cx: q.x, cy: BR.yImg, r: 3, class: "s-point-or" }, g); ecrire(g, q.x - 8, BR.yImg + 4, "T'" + minus(o), "s-etiq petit-etiq or droite"); }
        if (S.faits.has("calc-defocalisation")) coteV(g, q.x + r + 8, BR.yImg, yR, dioptries(c.defocalisation).replace(/^[+−-]/, ""));
      });
      if (posee("titre")) ecrire(g, 110, 291, posee("titre"), "s-etiq centre souligne");
      // Le nom du verre et sa vergence sur deux lignes, à côté du verre (sur une ligne, DLG sortirait du cadre)
      [["DLG", -1, " droite"], ["DLD", 1, ""]].forEach(([id, k, cl]) => {
        if (!posee(id)) return;
        const [nom, ...v] = posee(id).split(" "), x = BR.yeux[id === "DLG" ? "OG" : "OD"].x + k * 40;
        ecrire(g, x, BR.yL - 4, nom, "s-etiq" + cl); ecrire(g, x, BR.yL + 16, v.join(" "), "s-note or-note" + cl);
      });
      if (posee("acc")) ecrire(g, 200, 268, posee("acc"), "s-etiq centre petit-etiq");
      if (S.faits.has("calc-remotum")) {
        ecrire(g, 420, 150, "R à " + nb(Math.abs(c.HR) / 100, 0) + " m", "s-note centre");
        ecrire(g, 420, 172, "HR = " + nb(c.HR, 0, true) + " cm", "s-etiq centre or");
      }
    },
    emplacements() {
      const c = S.co, v = dioptries(c.verre), places = [{ cle: "verre-OG", x: BR.yeux.OG.x - 68, y: BR.yL, large: 60 }, { cle: "verre-OD", x: BR.yeux.OD.x + 68, y: BR.yL, large: 60 }];
      return [
        { id: "titre", etiquette: "Vue de dessus", places: [{ cle: "titre", x: 110, y: 288, large: 150 }], bon: "titre", pose: "Vue de dessus · VL (T∞)", pourquoi: "Le nom de la vue et la distance du test s'écrivent sous le schéma." },
        { id: "DLD", etiquette: "DLD " + v, places, bon: "verre-OD", pose: "DLD " + v, pourquoi: "Vu de dessus, le sujet regarde vers le haut : son œil droit est à droite. DLD est le verre de droite." },
        { id: "DLG", etiquette: "DLG " + v, places: [], bon: "verre-OG", pose: "DLG " + v, pourquoi: "DLG est le verre de l'œil gauche, à gauche vu de dessus." },
        { id: "acc", etiquette: "Acc = 0 δ", places: [{ cle: "acc", x: 200, y: 264, large: 84 }], bon: "acc", pose: "Acc = 0 δ", pourquoi: "L'état accommodatif se note sous le schéma : ici le sujet n'accommode pas." }
      ].map((t, i, tout) => t.id === "DLG" ? { ...t, places: tout.find(x => x.id === "DLD").places } : t);
    },
    pointer: {
      image() {
        const c = S.co, q = BR.yeux.OD, yR = q.y + BR.r;
        return { bon: c.image, aide: "Sur l'OD : l'image T'd se forme devant la rétine, sur elle, ou derrière ?",
          zones: [{ cle: "devant", x: q.x - 44, y: q.y - 4, w: 88, h: 46, texte: "devant" }, { cle: "sur", x: q.x - 44, y: yR - 3, w: 88, h: 6, texte: "" }, { cle: "derriere", x: q.x - 44, y: yR + 4, w: 88, h: 36, texte: "derrière" }],
          message: "Œil emmétrope qui n'accommode pas, plus un verre de " + dioptries(c.verre) + " : le système est trop convergent de " + dioptries(c.defocalisation).replace(/^[+−-]/, "") + ". L'image T' se forme devant la rétine, comme chez un myope de " + dioptries(c.R) + "." };
      }
    },
    conclusions() {
      const c = S.co, d = dioptries(c.defocalisation).replace(/^[+−-]/, ""), hr = nb(c.HR, 0, true), v = dioptries(c.verre);
      const ph = (pos, rem, acc) => "Avec " + v + " devant chaque œil, l'image de T∞ se forme " + pos + " la rétine, à " + d + " du plan rétinien ; l'œil brouillé voit net à " + rem + " (HR = " + hr + " cm). " + acc;
      const bon = "Accommoder avancerait encore l'image : le sujet brouillé n'a pas intérêt à accommoder.";
      return [
        { juste: true, texte: ph("devant", nb(Math.abs(c.HR) / 100, 0) + " m devant lui", bon) },
        { texte: ph("derrière", nb(Math.abs(c.HR) / 100, 0) + " m devant lui", bon), pourquoi: "Un verre convexe rend l'œil trop convergent : l'image passe devant la rétine." },
        { texte: ph("devant", nb(Math.abs(c.HR) / 100, 0) + " m devant lui", "En accommodant, il ramène l'image sur la rétine et voit net de loin."), pourquoi: "Accommoder rend l'œil encore plus convergent : l'image s'éloigne de la rétine vers l'avant, le flou augmente." },
        { texte: ph("devant", "l'infini", bon), pourquoi: "Un œil rendu « myope » de " + dioptries(c.R) + " voit net à 1/" + d.replace(" δ", "") + " m devant lui, pas à l'infini." }
      ];
    }
  };

  const TYPES_SCHEMA = {
    "couple-oculaire": { dessiner: g => dessinerCouple(g), emplacements: () => emplacementsCouple(), conclusions: () => phrasesCouple(),
      legende: "C'est ce que le correcteur cherche en premier : la vue, les deux yeux complets, l'œil fixateur et le dissociateur.",
      bravo: "Nature, valeur, et base du prisme : les trois y sont." },
    "oeil-reduit": TYPE_OEIL, "parcours": TYPE_PARCOURS, "image-retinienne": TYPE_IMAGE, "aniseiconie": TYPE_ANISEICONIE, "prisme-vertical": TYPE_PRISME,
    "convergence": TYPE_CONVERGENCE, "prismes-couple": TYPE_PRISMES, "prisme-dissociateur": TYPE_DISSOC, "brouillage": TYPE_BROUILLAGE
  };

  // ======================================================================
  //  MÉCANIQUE (ETSO, chapitre « Mécanique »). Le niveau décrit le mécanisme :
  //  pièces (formes, repère), liaisons (type, axe, centre), réglage.
  //  mecanique.js calcule toutes les réponses (mouvements, nom, symbole,
  //  course, tours). Gestes : piece, liaison, mobilites, symbole,
  //  transformation (et calcul). Format : notes/coordination/atelier-mecanique.md
  // ======================================================================
  const M_COULEURS = 5;
  const pieceDe = id => S.meca.pieces.find(p => p.id === id);
  const liaisonDe = id => S.meca.liaisons.find(L => L.id === id);
  // Une pièce dite comme sur la copie : « pièce 2 (branche) »
  const direPiece = id => { const p = pieceDe(id); return "pièce " + id + (p && p.nom ? " (" + p.nom.toLowerCase() + ")" : ""); };
  const direGroupe = ids => "{" + ids.join(", ") + "}";
  // Couleur d'une pièce ; une fois les groupes trouvés, toutes les pièces d'un groupe prennent la même
  function couleurPiece(id) {
    const ps = S.meca.pieces, ref = S.groupes ? Mecanique.classeDe(S.meca, id).map(x => ps.findIndex(p => p.id === x)).sort((a, b) => a - b)[0] : ps.findIndex(p => p.id === id);
    return "m-c" + ((ref < 0 ? 0 : ref) % M_COULEURS + 1);
  }
  // Direction d'un axe sur le dessin (y vers le bas), ou null s'il sort de la feuille (vu en bout)
  function dirAxe(a) {
    const ax = S.meca.axes || { droite: "X", haut: "Y" };
    if (a === ax.droite) return { x: 1, y: 0 };
    if (a === ax.haut) return { x: 0, y: -1 };
    return null;
  }
  const axeEnBout = () => { const ax = S.meca.axes || { droite: "X", haut: "Y" }; return Mecanique.AXES.find(a => a !== ax.droite && a !== ax.haut); };
  const axeDe = L => L.type === "appui-plan" ? L.normale : L.axe;
  // La pièce qui bouge (et tout son groupe) quand on fait jouer une liaison
  const mobileDe = L => L.mobile || L.entre[1];

  // Le symbole normalisé d'une liaison, en (0, 0), axe le long de x (on le tourne ensuite). cA : pièce « logement », cB : l'autre.
  function symboleLocal(g, type, cA, cB, enBout) {
    const s = 13, e = 7;
    const trait = (d, c) => el("path", { d, class: "m-symb " + c }, g);
    const fond = d => el("path", { d, class: "m-halo" }, g);
    if (enBout) {
      if (type === "glissiere") { fond("M-13 -13 H13 V13 H-13 Z"); trait("M-10 -10 H10 V10 H-10 Z", cA); trait("M-4.5 -4.5 H4.5 V4.5 H-4.5 Z", cB); return; }
      if (type === "rotule") { fond("M-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0"); trait("M-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0", cB); trait("M-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0", cA); return; }
      fond("M-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0");
      trait("M-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0", cA);
      trait("M-4.5 0 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0", cB);
      return;
    }
    if (type === "rotule") {
      fond("M-24 -13 H24 V13 H-24 Z");
      trait("M6 0 a6 6 0 1 0 -12 0 a6 6 0 1 0 12 0 M6 0 H22", cB);
      trait("M7.1 -7.1 A10 10 0 1 0 7.1 7.1 M-10 0 H-22", cA);
      return;
    }
    if (type === "appui-plan") {
      fond("M-18 -16 H18 V16 H-18 Z");
      trait("M-3 -" + s + " V" + s + " M-3 0 H-16", cA);
      trait("M3 -" + s + " V" + s + " M3 0 H16", cB);
      return;
    }
    fond(`M${-s - 15} ${-e - 3} H${s + 15} V${e + 3} H${-s - 15} Z`);
    if (type === "glissiere") {
      trait(`M${-s - 13} -3 H${s + 13} V3 H${-s - 13} Z`, cB);
      trait(`M${-s} ${-e} H${s} V${e} H${-s} Z`, cA);
      return;
    }
    trait(`M${-s - 13} 0 H${s + 13}`, cB);
    if (type === "pivot") trait(`M${-s - 4} -5 V5 M${s + 4} -5 V5`, cB);
    trait(`M${-s} ${-e} H${s} V${e} H${-s} Z`, cA);
    if (type === "helicoidale") {
      let d = "M" + (-s + 2) + " " + (e - 1.5);
      for (let k = 1; k <= 6; k++) d += " L" + (-s + 2 + k * (2 * s - 4) / 6) + " " + (k % 2 ? -e + 1.5 : e - 1.5);
      trait(d, cA + " fin");
    }
  }
  function dessinerSymbole(g, L, axeVu) {
    const [cx, cy] = L.centre, u = axeVu === undefined ? dirAxe(axeDe(L)) : axeVu;
    const angle = u ? Math.atan2(u.y, u.x) * 180 / Math.PI : 0;
    const gs = el("g", { class: "m-symbole", transform: `translate(${cx} ${cy}) rotate(${angle}) scale(1.3)` }, g);
    const autre = L.entre.find(x => x !== mobileDe(L));
    symboleLocal(gs, L.type, couleurPiece(autre), couleurPiece(mobileDe(L)), !u);
    return gs;
  }
  // Les flèches de mouvement autour d'une liaison (pour « Voir bouger » et après le tableau des mouvements)
  function dessinerMouvements(g, L) {
    const m = Mecanique.mobilites(L), [cx, cy] = L.centre, gm = el("g", { class: "m-mvts" }, g);
    const d0 = 26;
    Mecanique.AXES.forEach(a => {
      const u = dirAxe(a), k = a.toLowerCase();
      if (m["T" + k]) {
        if (u) el("path", { d: `M${cx - u.x * d0} ${cy - u.y * d0} L${cx - u.x * (d0 + 18)} ${cy - u.y * (d0 + 18)} M${cx + u.x * d0} ${cy + u.y * d0} L${cx + u.x * (d0 + 18)} ${cy + u.y * (d0 + 18)}`, class: "m-mvt", "marker-end": "url(#m-pointe)" }, gm);
        else { el("circle", { cx: cx + 22, cy: cy - 22, r: 6, class: "m-mvt" }, gm); el("circle", { cx: cx + 22, cy: cy - 22, r: 1.8, class: "m-mvt-plein" }, gm); }
      }
      if (m["R" + k]) {
        if (!u) el("path", { d: `M${cx + 20} ${cy - 8} A21 21 0 0 1 ${cx + 8} ${cy + 20}`, class: "m-mvt", "marker-end": "url(#m-pointe)" }, gm);
        else {
          // ellipse autour de l'axe, un peu au-delà du symbole
          const px = cx + u.x * (d0 + 26), py = cy + u.y * (d0 + 26), v = { x: -u.y, y: u.x };
          const a1 = { x: px + v.x * 11 - u.x * 4, y: py + v.y * 11 - u.y * 4 }, a2 = { x: px - v.x * 11 + u.x * 4, y: py - v.y * 11 + u.y * 4 };
          el("path", { d: `M${a1.x} ${a1.y} A5 11 ${Math.atan2(u.y, u.x) * 180 / Math.PI} 1 1 ${a2.x} ${a2.y}`, class: "m-mvt", "marker-end": "url(#m-pointe)" }, gm);
          el("line", { x1: cx + u.x * 14, y1: cy + u.y * 14, x2: px + u.x * 12, y2: py + u.y * 12, class: "m-axe-mvt" }, gm);
        }
      }
    });
    if (m.conjugues) { const t = texte(cx, cy + 38, "liés", "t-label petit centre or", gm); t.classList.add("m-lies"); }
    return gm;
  }

  // Les formes d'une pièce. Couleurs pleines (tons de la pièce), relief en deux tons, coupes hachurées comme un dessin technique.
  //  rect x y l h [arrondi] · cercle cx cy r · chemin "M…" · ligne "M…" [sombre|clair|fin] · cache x y l h (pointillés)
  //  cylindre x y l h "h"|"v" [arrondi] (tube, tige, bague vus de côté) · coupe x y l h | coupe "M…" (pièce coupée, hachurée)
  //  filet x y l h (filetage en dents sur les deux bords longs) · verre cx cy demi-hauteur [épaisseur] (lentille)
  //  dents x1 y1 x2 y2 pas hauteur (crémaillère : dents à gauche du sens x1→x2, hauteur < 0 de l'autre côté) · roue cx cy r dents
  function dessinerForme(gp, f) {
    const [forme, ...v] = f;
    if (forme === "rect") el("rect", { x: v[0], y: v[1], width: v[2], height: v[3], rx: v[4] || 0, class: "m-forme" }, gp);
    else if (forme === "cercle") el("circle", { cx: v[0], cy: v[1], r: v[2], class: "m-forme" }, gp);
    else if (forme === "chemin") el("path", { d: v[0], class: "m-forme" }, gp);
    else if (forme === "ligne") el("path", { d: v[0], class: "m-ligne" + (v[1] ? " " + v[1] : "") }, gp);
    else if (forme === "cache") el("rect", { x: v[0], y: v[1], width: v[2], height: v[3], class: "m-cache" }, gp);     // partie cachée : traits interrompus
    else if (forme === "cylindre") {
      // Un reflet clair sur le premier tiers, une ombre le long du bord opposé : l'œil lit un volume rond
      const [x, y, l, h, sens, r] = v, vert = sens === "v", a = r || 0;
      el("rect", { x, y, width: l, height: h, rx: a, class: "m-forme m-plein" }, gp);
      const bande = (d0, d1, classe) => vert
        ? el("rect", { x: x + l * d0, y: y + a, width: l * (d1 - d0), height: Math.max(0, h - 2 * a), class: classe }, gp)
        : el("rect", { x: x + a, y: y + h * d0, width: Math.max(0, l - 2 * a), height: h * (d1 - d0), class: classe }, gp);
      bande(0.16, 0.36, "m-reflet");
      bande(0.74, 1, "m-ombre");
      el("rect", { x, y, width: l, height: h, rx: a, class: "m-contour" }, gp);
    } else if (forme === "coupe") {
      const attrs = typeof v[0] === "string" ? ["path", { d: v[0] }] : ["rect", { x: v[0], y: v[1], width: v[2], height: v[3], rx: v[4] || 0 }];
      el(attrs[0], { ...attrs[1], class: "m-forme m-plein" }, gp);
      el(attrs[0], { ...attrs[1], class: "m-hachure", fill: "url(#m-hach-" + (couleurPiece(gp.dataset.piece).slice(3)) + ")" }, gp);
      el(attrs[0], { ...attrs[1], class: "m-contour" }, gp);
    } else if (forme === "filet") {
      // Filetage vu de côté : des dents sur les deux bords longs
      const [x, y, l, h] = v, vert = h >= l, n = Math.max(2, Math.round((vert ? h : l) / 4));
      let d = "";
      for (const bord of [0, 1]) {
        for (let k = 0; k <= n; k++) {
          const s = k / n, p = vert ? { x: x + bord * l + (k % 2 ? (bord ? -2.4 : 2.4) : 0), y: y + s * h } : { x: x + s * l, y: y + bord * h + (k % 2 ? (bord ? -2.4 : 2.4) : 0) };
          d += (k ? " L" : " M") + p.x.toFixed(1) + " " + p.y.toFixed(1);
        }
      }
      el("path", { d, class: "m-ligne m-filet" }, gp);
    } else if (forme === "verre") {
      const [cx, cy, h, e] = v, ep = e || Math.max(6, h * 0.28);
      el("path", { d: `M${cx} ${cy - h} Q${cx + ep} ${cy} ${cx} ${cy + h} Q${cx - ep} ${cy} ${cx} ${cy - h} Z`, class: "m-verre" }, gp);
    } else if (forme === "dents") el("path", { d: cheminDents(v), class: "m-forme m-plein m-dents" }, gp);
    else if (forme === "roue") {
      el("path", { d: cheminRoue(v), class: "m-forme m-plein" }, gp);
      el("circle", { cx: v[0], cy: v[1], r: Math.max(2, v[2] * 0.28), class: "m-moyeu" }, gp);
    }
  }
  function cheminDents([x1, y1, x2, y2, pas, haut]) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, u = { x: (x2 - x1) / L, y: (y2 - y1) / L }, n = { x: u.y * haut, y: -u.x * haut };
    let d = `M${x1} ${y1}`;
    for (let s = 0; s + pas <= L + 0.01; s += pas) {
      const P = k => ({ x: x1 + u.x * (s + k * pas), y: y1 + u.y * (s + k * pas) });
      const a = P(0.2), b = P(0.35), c = P(0.65), e2 = P(0.8);
      d += ` L${a.x} ${a.y} L${b.x + n.x} ${b.y + n.y} L${c.x + n.x} ${c.y + n.y} L${e2.x} ${e2.y} L${P(1).x} ${P(1).y}`;
    }
    return d;
  }
  function cheminRoue([cx, cy, r, nd]) {
    const pts = [];
    for (let k = 0; k < nd * 4; k++) {
      const a = (k / (nd * 4)) * 2 * Math.PI, rr = k % 4 < 2 ? r : r - Math.max(2.5, r * 0.16);
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return "M" + pts.join(" L") + " Z";
  }

  function dessinerMeca() {
    const M = S.meca, defs = svg.querySelector("defs");
    const mk = el("marker", { id: "m-pointe", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 5.5, markerHeight: 5.5, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0.6 1 L9.6 5 L0.6 9 L2.8 5 Z", class: "m-pointe" }, mk);
    // Hachures de coupe, une par couleur de pièce ; deux pièces voisines ont des hachures croisées
    for (let k = 1; k <= M_COULEURS; k++) {
      const pt = el("pattern", { id: "m-hach-" + k, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(" + (k % 2 ? 45 : -45) + ")" }, defs);
      el("line", { x1: 0, y1: 0, x2: 0, y2: 6, class: "m-hach m-c" + k }, pt);
    }
    // Une planche à dessin : quadrillage très léger, un trait plus marqué tous les 100
    const fond = el("g", { class: "t-quadrillage" });
    for (let x = 20; x < W; x += 20) el("line", { x1: x, y1: 0, x2: x, y2: H, class: "t-grille m-grille" + (x % 100 === 0 ? " fort" : "") }, fond);
    for (let y = 20; y < H; y += 20) el("line", { x1: 0, y1: y, x2: W, y2: y, class: "t-grille m-grille" + (y % 100 === 0 ? " fort" : "") }, fond);
    // Bâti (sol, table) : un trait hachuré, comme sur les schémas
    (M.bati || []).forEach(b => {
      const [x1, y1, x2] = b, gb = el("g", { class: "m-bati" });
      el("line", { x1, y1, x2, y2: y1 }, gb);
      for (let x = x1 + 4; x <= x2; x += 8) el("line", { x1: x, y1, x2: x - 7, y2: y1 + 7 }, gb);
    });
    // Les pièces : le groupe de la pièce qui bouge est à part (on l'anime)
    const anime = S.anime ? liaisonDe(S.anime) : null, bouge = anime ? Mecanique.classeDe(M, mobileDe(anime)) : [];
    const gPieces = el("g", { class: (S.fin ? "m-estompe" : "") + (S.groupes ? " m-groupes" : "") });     // à la fin, les pièces s'effacent derrière le schéma cinématique
    const enVrai = reelPossible();
    const gFixe = el("g", {}, gPieces), gBouge = el("g", { id: "m-bouge" }, gPieces);
    M.pieces.forEach(p => {
      const gp = el("g", { class: "m-piece " + couleurPiece(p.id) + (S.touche ? " m-touchable" : "") + (S.marquee === p.id ? " m-marquee" : ""), "data-piece": p.id }, bouge.includes(p.id) ? gBouge : gFixe);
      // Les deux dessins de la pièce : les tons plats de la copie, et sa vraie matière (traces-reel.js) ; style.css montre l'un ou l'autre
      const gc = el("g", { class: enVrai ? "t-copie" : "", "data-piece": p.id }, gp);
      (p.formes || []).forEach(f => dessinerForme(gc, f));
      if (enVrai) el("g", { class: "t-reel" }, gp).innerHTML = DecorReel.matiere(S.N.id, p, couleurPiece(p.id).slice(3), { dents: cheminDents, roue: cheminRoue });
    });
    // Repères des pièces : un numéro cerclé relié à la pièce (comme une nomenclature de sujet)
    M.pieces.forEach(p => {
      if (!p.repere) return;
      const [x, y] = p.repere, [fx, fy] = p.fleche || p.repere;
      const gr = el("g", { class: "m-repere " + couleurPiece(p.id) + (bouge.includes(p.id) && !sansMouvement() ? " m-repere-bouge" : "") });
      if (p.fleche) { el("line", { x1: x, y1: y, x2: fx, y2: fy, class: "m-attache" }, gr); el("circle", { cx: fx, cy: fy, r: 2.2, class: "m-attache-point" }, gr); }
      el("circle", { cx: x, cy: y, r: 9.5, class: "m-bulle" }, gr);
      texte(x, y + 4.3, p.id, "t-label centre m-num", gr);
    });
    // Les liaisons : symbole quand il est connu, emplacement pointillé pour celle de l'étape
    const gl = el("g", {});
    M.liaisons.forEach(L => {
      if (L.type === "encastrement" || !L.centre) return;
      const [cx, cy] = L.centre;
      if (S.cible === L.id) {
        el("circle", { cx, cy, r: 19, class: "m-cible" }, gl);
        // (sur téléphone les lettres sont plus hautes : écrit sous la pièce, le nom descend un peu pour ne pas la toucher)
        const dyNom = L.etiquette ? L.etiquette[1] : -22;
        texte(cx + (L.etiquette ? L.etiquette[0] : 24), cy + dyNom + (grosTexte() && dyNom > 0 ? 4 : 0), L.id, "t-label or centre", gl);
      } else if (S.poses.has(L.id) || S.fin) dessinerSymbole(gl, L);
      if (S.mvts.has(L.id) && !S.fin) dessinerMouvements(gl, L);
    });
    if (anime) dessinerMouvements(gl, anime);
    // Le repère du dessin (X vers la droite, Y vers le haut, la 3e direction sort de la feuille)
    if (M.repere) {
      const [x, y] = M.repere, ax = M.axes || { droite: "X", haut: "Y" }, gr = el("g", { class: "m-axes" });
      el("line", { x1: x, y1: y, x2: x + 34, y2: y, "marker-end": "url(#pointe-axe)" }, gr);
      el("line", { x1: x, y1: y, x2: x, y2: y - 34, "marker-end": "url(#pointe-axe)" }, gr);
      el("circle", { cx: x, cy: y, r: 5 }, gr); el("circle", { cx: x, cy: y, r: 1.6, class: "plein" }, gr);
      texte(x + 40, y + 5, ax.droite, "t-label petit-axe", gr);
      texte(x - 4, y - 40, ax.haut, "t-label petit-axe", gr);
      texte(x - 11, y + 17, axeEnBout(), "t-label petit-axe", gr);
    }
    legende();
  }

  // Faire jouer une liaison : la pièce mobile (et son groupe) bouge selon ses mouvements libres. Rien sans animation (réglage du système).
  function animerLiaison(L) {
    S.anime = L.id;
    dessiner();
    const sc = S, g = svg.querySelector("#m-bouge");
    if (!g || sansMouvement()) return;
    const m = Mecanique.mobilites(L), [cx, cy] = L.centre;
    const libres = Mecanique.MOUVEMENTS.filter(k => m[k]);
    const phases = m.conjugues ? [libres] : libres.map(k => [k]);
    const duree = 1500, debut = performance.now();
    const transfo = (k, s) => {
      const u = dirAxe(k[1].toUpperCase());
      if (k[0] === "T") return u ? `translate(${u.x * (L.course || 16) * s} ${u.y * (L.course || 16) * s})` : `translate(${cx} ${cy}) scale(${1 + 0.06 * s}) translate(${-cx} ${-cy})`;
      if (!u) return `rotate(${(L.angle || 28) * s} ${cx} ${cy})`;
      if (!L.rabat) return "";
      const a = Math.atan2(u.y, u.x) * 180 / Math.PI, f = Math.cos(Math.min(1.2, Math.abs(s) * 1.2));
      return `translate(${cx} ${cy}) rotate(${a}) scale(1 ${f}) rotate(${-a}) translate(${-cx} ${-cy})`;
    };
    function image(t) {
      if (S !== sc || !g.isConnected) return;
      t = Math.max(t, debut);              // la première image peut porter une heure un rien plus ancienne que l'appui
      const n = Math.min(phases.length - 1, Math.floor((t - debut) / duree));
      const loc = ((t - debut) - n * duree) / duree;
      if (t - debut >= duree * phases.length) { g.removeAttribute("transform"); svg.querySelectorAll(".m-repere-bouge").forEach(r => r.classList.remove("m-repere-bouge")); return; }
      const s = Math.sin(Math.PI * 2 * loc) * (L.rabat ? 1 : 1);
      g.setAttribute("transform", phases[n].map(k => transfo(k, k[0] === "R" && L.rabat ? Math.abs(Math.sin(Math.PI * loc)) : s)).join(" "));
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }
  // Ce que fait la pièce, en mots (lecteur d'écran, et animation coupée)
  function decrireMouvement(L) {
    const m = Mecanique.mobilites(L), nom = "La " + direPiece(mobileDe(L));
    const t = Mecanique.MOUVEMENTS.filter(k => m[k]).map(k => (k[0] === "T" ? "glisse suivant l'axe " : "tourne autour de l'axe ") + k[1].toUpperCase());
    if (!t.length) return nom + " ne peut pas bouger par rapport à " + direPiece(L.entre.find(x => x !== mobileDe(L))) + ".";
    return nom + " " + (t.length === 1 ? t[0] : t.slice(0, -1).join(", ") + " et " + t[t.length - 1]) + (m.conjugues ? ", les deux en même temps : on ne peut pas faire l'un sans l'autre." : t.length > 1 ? ", l'un sans l'autre si on veut." : ", et rien d'autre.");
  }
  function boutonBouger(zone, L) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "bouton secondaire m-bouger";
    b.textContent = "Voir bouger : " + ((pieceDe(mobileDe(L)) || {}).nom || "la pièce").toLowerCase();
    const dit = document.createElement("p"); dit.className = "saisie-aide m-dit"; dit.setAttribute("role", "status");
    b.onclick = () => { animerLiaison(L); dit.textContent = decrireMouvement(L); };
    zone.append(b, dit);
    // toucher la pièce mobile sur le dessin fait la même chose
    const toucher = e => { const p = e.target.closest && e.target.closest("[data-piece]"); if (p && Mecanique.classeDe(S.meca, mobileDe(L)).includes(p.dataset.piece)) b.click(); };
    svg.addEventListener("click", toucher);
    svg.classList.add("m-jouable");
    nettoyerGlisser = () => { svg.removeEventListener("click", toucher); svg.classList.remove("m-jouable"); nettoyerGlisser = () => {}; };
  }
  // Une liaison sera-t-elle demandée en symbole plus loin ? (on ne la dessine pas avant)
  const symboleDemandePlusLoin = (Lid, i) => S.N.etapes.slice(i + 1).some(E => E.action === "symbole" && E.liaison === Lid);
  const indexEtape = E => S.N.etapes.indexOf(E);

  // ---------- piece : toucher une pièce (celle qu'on manœuvre, celle qui se déplace, celle qui fait bloc) ----------
  function gestePiece(E, fini) {
    nettoyerGlisser();
    const attendu = Mecanique.pieceAttendue(S.meca, E);
    S.touche = true; S.cible = null; S.anime = null; dessiner();
    const ps = S.meca.pieces.filter(p => !(E.quoi === "bloc" && p.id === E.avec));       // on ne propose pas la pièce de référence elle-même
    const zone = boutons(ps.map((p, i) => [p.id + " · " + p.nom, () => choisir(i), "secondaire choix-rayon m-choix-piece"]));
    const essais = deuxEssais(ps.length);
    const toucher = e => { const g = e.target.closest && e.target.closest("[data-piece]"); if (!g) return; const i = ps.findIndex(p => p.id === g.dataset.piece); const b = i >= 0 ? zone.querySelectorAll(".choix-rayon")[i] : null; if (b && !b.disabled) choisir(i); };
    svg.addEventListener("click", toucher);
    svg.classList.add("m-jouable");
    nettoyerGlisser = () => { svg.removeEventListener("click", toucher); svg.classList.remove("m-jouable"); nettoyerGlisser = () => {}; };
    const RATE = {
      commande: "n'est pas celle que la main manœuvre : cherche la pièce qu'on tourne pour régler.",
      deplacee: "ne se déplace pas pendant ce réglage : cherche la pièce qui porte l'élément à régler.",
      bloc: "peut bouger par rapport à la " + direPiece(E.avec) + " : elle n'est pas dans son groupe."
    };
    function choisir(i) {
      const p = ps[i], juste = p.id === attendu;
      S.marquee = p.id; dessiner();
      if (essais.essai(juste, i, null, "La " + echapper(direPiece(p.id)) + " " + RATE[E.quoi])) return;
      nettoyerGlisser();
      zone.querySelectorAll(".choix-rayon").forEach((b, n) => { b.disabled = true; if (ps[n].id === attendu) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      S.touche = false; S.marquee = attendu;
      const R = S.meca.reglage;
      let dit = "";
      if (E.quoi === "bloc") { S.groupes = true; dit = "Elle est fixée à la " + direPiece(E.avec) + " : les deux font un seul groupe (classe d'équivalence) " + direGroupe(Mecanique.classeDe(S.meca, E.avec)) + ", qui bouge d'un bloc. Sur le dessin, le groupe prend une seule couleur."; }
      else if (E.quoi === "commande") dit = "C'est la pièce que l'utilisateur tourne à la main" + (R && R.deplacee ? " ; elle fait avancer la " + direPiece(R.deplacee) + "." : ".");
      else dit = "C'est elle qui avance" + (R && R.commande ? " quand on tourne la " + direPiece(R.commande) : "") + (E.optique ? " : elle porte " + E.optique + "." : ".");
      dessiner();
      fini(juste && !essais.rate(), "<p><b>" + (juste ? (essais.rate() ? "Juste au 2e essai." : "Juste.") : "Faux.") + "</b> " + (juste ? "" : "La bonne pièce est la " + echapper(direPiece(attendu)) + ". ") + echapper(dit) + "</p>", false, juste && essais.rate());
    }
  }

  // ---------- liaison : nommer la liaison entre deux pièces ----------
  function gesteLiaison(E, fini) {
    nettoyerGlisser();
    const L = liaisonDe(E.liaison), bon = L.type;
    S.cible = L.id; S.anime = null; S.touche = false; dessiner();
    const types = melangerEtape([bon, ...Mecanique.CONFUSIONS[bon]]);
    const zone = boutons(types.map((t, i) => [Mecanique.LIAISONS[t].nom, () => choisir(i), "secondaire choix-rayon"]));
    if (E.bouger !== false) boutonBouger(zone, L);
    const essais = deuxEssais(types.length);
    const entre = "entre la " + direPiece(L.entre[0]) + " et la " + direPiece(L.entre[1]);
    function choisir(i) {
      const t = types[i], juste = t === bon;
      if (essais.essai(juste, i, null, "Une liaison " + Mecanique.LIAISONS[t].nom.toLowerCase() + " autorise " + Mecanique.LIAISONS[t].dit + ". " + (E.bouger !== false ? "Fais bouger la pièce : est-ce bien ce qu'elle fait ?" : "Relis comment bouge la pièce : est-ce bien ce qu'elle fait ?"))) return;
      nettoyerGlisser();
      zone.querySelectorAll(".choix-rayon").forEach((b, n) => { b.disabled = true; if (types[n] === bon) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      const mb = zone.querySelector(".m-bouger"); if (mb) mb.disabled = true;
      S.cible = null; S.anime = null;
      if (!symboleDemandePlusLoin(L.id, indexEtape(E))) S.poses.add(L.id);
      dessiner();
      fini(juste && !essais.rate(), "<p><b>" + (juste ? (essais.rate() ? "Juste au 2e essai." : "Juste.") : "Faux.") + "</b> Liaison " + echapper(Mecanique.nomComplet(L).replace(/^./, c => c.toLowerCase())) + " " + echapper(entre) + " : " + echapper(Mecanique.LIAISONS[bon].dit) + ".</p>", false, juste && essais.rate());
    }
  }

  // ---------- mobilites : le tableau des degrés de liberté (Tx Ty Tz Rx Ry Rz : 0 ou 1) ----------
  function gesteMobilites(E, fini) {
    nettoyerGlisser();
    const L = liaisonDe(E.liaison), m = Mecanique.mobilites(L);
    S.cible = S.poses.has(L.id) ? null : L.id; S.anime = null; dessiner();
    const zone = $("jeu-actions");
    zone.innerHTML = "";
    const form = document.createElement("form");
    form.className = "m-tableau";
    const legendeT = "Mouvements de la " + direPiece(mobileDe(L)) + " par rapport à la " + direPiece(L.entre.find(x => x !== mobileDe(L)));
    form.innerHTML = '<fieldset><legend></legend><div class="m-cases"></div><label class="m-conj"><input type="checkbox"> Mouvements conjugués (l\'un entraîne l\'autre)</label></fieldset>' +
      '<button class="bouton" type="submit">Valider</button><p class="saisie-aide">Touche une case pour passer de 0 (bloqué) à 1 (possible).</p>';
    form.querySelector("legend").textContent = legendeT;
    const cases = form.querySelector(".m-cases"), valeurs = {};
    const NOMS = { T: "translation suivant ", R: "rotation autour de " };
    Mecanique.MOUVEMENTS.forEach(k => {
      valeurs[k] = 0;
      const b = document.createElement("button");
      b.type = "button"; b.className = "m-case";
      b.innerHTML = '<span class="m-case-nom"></span><span class="m-case-val">0</span>';
      b.querySelector(".m-case-nom").textContent = k;
      const maj = () => { b.querySelector(".m-case-val").textContent = valeurs[k]; b.setAttribute("aria-pressed", String(!!valeurs[k])); b.setAttribute("aria-label", k + " : " + NOMS[k[0]] + k[1].toUpperCase() + ", " + (valeurs[k] ? "1, possible" : "0, bloqué")); b.classList.toggle("libre", !!valeurs[k]); };
      b.onclick = () => { valeurs[k] = valeurs[k] ? 0 : 1; maj(); if (window.Sons && Sons.tic) Sons.tic(); };
      maj();
      cases.appendChild(b);
    });
    zone.appendChild(form);
    let essais = 0;
    form.onsubmit = e => {
      e.preventDefault();
      const conj = form.querySelector(".m-conj input").checked;
      const fausses = Mecanique.MOUVEMENTS.filter(k => valeurs[k] !== m[k]);
      const conjFaux = m.conjugues !== conj && fausses.length === 0;
      const juste = !fausses.length && m.conjugues === conj;
      essais++;
      if (!juste && essais === 1) {
        retour("<p><b>Faux.</b> " + (fausses.length ? fausses.length + (fausses.length > 1 ? " cases ne vont pas." : " case ne va pas.") : "") + (conjFaux ? (m.conjugues ? " Les mouvements sont bons, mais regarde s'ils sont indépendants ou liés." : " Les mouvements sont bons, mais ils ne sont pas liés l'un à l'autre ici.") : "") + "</p><p>" + echapper("Rappel : 1 pour un mouvement possible de la pièce, 0 pour un mouvement bloqué. Axes : " + (S.meca.axes ? S.meca.axes.droite + " vers la droite, " + S.meca.axes.haut + " vers le haut" : "X vers la droite, Y vers le haut") + ", " + axeEnBout() + " sort de la feuille.") + "</p><p>Encore un essai : corrige et valide.</p>", "mal", "pensif", true);
        if (window.Sons) Sons.faux();
        montrerRetour(true);
        return;
      }
      effacerRetour();
      form.querySelectorAll("button, input").forEach(x => { x.disabled = true; });
      form.querySelectorAll(".m-case").forEach((b, n) => { const k = Mecanique.MOUVEMENTS[n]; b.classList.add(valeurs[k] === m[k] ? "bon" : "mauvais"); b.querySelector(".m-case-val").textContent = m[k]; });
      S.mvts.add(L.id); dessiner();
      const deg = Mecanique.degres(L);
      fini(juste && essais === 1, "<p><b>" + (juste ? (essais === 1 ? "Juste." : "Juste au 2e essai.") : "Faux.") + "</b> " + echapper(legendeT) + " : " + echapper(Mecanique.mouvementsTexte(L)) + " (" + echapper(deg + " degré" + (deg > 1 ? "s" : "") + " de liberté") + ").</p>" +
        '<p class="verif">' + echapper("Sur la copie : " + Mecanique.MOUVEMENTS.map(k => k + " " + (m.conjugues && m[k] ? "1*" : m[k])).join(" · ") + (m.conjugues ? " (* conjugués)" : "")) + "</p>", false, juste && essais === 2);
    };
  }

  // ---------- symbole : compléter le schéma cinématique avec le bon symbole ----------
  function gesteSymbole(E, fini) {
    nettoyerGlisser();
    const L = liaisonDe(E.liaison), u = dirAxe(axeDe(L));
    S.cible = L.id; S.anime = null; dessiner();
    // 4 propositions : le bon, le bon couché dans l'autre sens (ou vu de côté), deux autres liaisons voisines
    const famille = t => ["pivot", "pivot-glissant", "helicoidale"].includes(t) ? "rond" : t;
    const autreSens = u ? { x: -u.y, y: u.x } : { x: 1, y: 0 };
    const voisines = Mecanique.CONFUSIONS[L.type].filter(t => t !== "encastrement" && (u || famille(t) !== famille(L.type))).slice(0, 2);
    if (!u) ["glissiere", "rotule", "appui-plan"].forEach(t => { if (voisines.length < 2 && t !== L.type && !voisines.includes(t)) voisines.push(t); });
    const props = melangerEtape([{ type: L.type, u, juste: true }, { type: L.type, u: autreSens, sens: true }, ...voisines.map(t => ({ type: t, u }))]);
    const DECRIT = { pivot: "rectangle traversé par l'axe, avec deux butées", "pivot-glissant": "rectangle traversé par l'axe, sans butée", helicoidale: "rectangle traversé par l'axe, avec un filet en zigzag",
      glissiere: "rectangle traversé par une barre plate", rotule: "sphère dans une coque", "appui-plan": "deux plans parallèles en contact" };
    // couché / debout : le sens du trait long du symbole (pour un appui plan, les plans sont perpendiculaires à la normale)
    const decrire = p => (p.u ? DECRIT[p.type] + ((Math.abs(p.u.x) > 0.5) !== (p.type === "appui-plan") ? ", couché" : ", debout") : (famille(p.type) === "rond" ? "deux cercles l'un dans l'autre" : p.type === "glissiere" ? "deux carrés l'un dans l'autre" : DECRIT[p.type]) + ", vu en bout");
    const zone = boutons(props.map((p, i) => ["", () => choisir(i), "secondaire choix-rayon m-choix-symbole"]));
    zone.querySelectorAll(".choix-rayon").forEach((b, i) => {
      const p = props[i], s = document.createElementNS(SVG_NS, "svg");
      s.setAttribute("viewBox", "-36 -36 72 72"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "m-mini trace");
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("transform", "scale(1.25)" + (p.u ? " rotate(" + Math.atan2(p.u.y, p.u.x) * 180 / Math.PI + ")" : ""));
      s.appendChild(g);
      symboleLocal(g, p.type, couleurPiece(L.entre.find(x => x !== mobileDe(L))), couleurPiece(mobileDe(L)), !p.u);
      b.innerHTML = '<span class="m-num-choix">' + (i + 1) + "</span>";
      b.appendChild(s);
      b.setAttribute("aria-label", "Symbole " + (i + 1) + " : " + decrire(p));
    });
    const essais = deuxEssais(props.length);
    const axeTexte = u ? "l'axe " + axeDe(L) + (Math.abs(u.x) > 0.5 ? " est horizontal sur le dessin" : " est vertical sur le dessin") : "l'axe " + axeDe(L) + " sort de la feuille : on voit la liaison en bout";
    function choisir(i) {
      const p = props[i];
      const pourquoi = p.sens ? "C'est le bon symbole, mais pas dans le bon sens : " + axeTexte + "." : "Ce symbole est celui d'une liaison " + Mecanique.LIAISONS[p.type].nom.toLowerCase() + " (" + Mecanique.LIAISONS[p.type].dit + ").";
      if (essais.essai(!!p.juste, i, null, echapper(pourquoi))) return;
      zone.querySelectorAll(".choix-rayon").forEach((b, n) => { b.disabled = true; if (props[n].juste) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      S.cible = null; S.poses.add(L.id); dessiner();
      const juste = !!p.juste;
      fini(juste && !essais.rate(), "<p><b>" + (juste ? (essais.rate() ? "Juste au 2e essai." : "Juste.") : "Faux. " + echapper(pourquoi)) + "</b> " + echapper("Liaison " + Mecanique.nomComplet(L).toLowerCase() + " : " + (u ? DECRIT[L.type] : decrire({ type: L.type })) + ". Le symbole suit son axe : " + axeTexte + ".") + "</p>", false, juste && essais.rate());
    }
  }

  // ---------- transformation : nommer le système qui change la rotation en translation ----------
  function gesteTransformation(E, fini) {
    nettoyerGlisser();
    const R = S.meca.reglage, bon = R.type;
    S.cible = null; S.anime = null; dessiner();
    const types = melangerEtape([bon, ...Mecanique.CONFUSIONS_MECA[bon]]);
    const zone = boutons(types.map((t, i) => [Mecanique.MECANISMES[t].nom, () => choisir(i), "secondaire choix-rayon"]));
    const essais = deuxEssais(types.length);
    function choisir(i) {
      const t = types[i], juste = t === bon;
      if (essais.essai(juste, i, null, echapper("Un système " + Mecanique.MECANISMES[t].nom.toLowerCase() + " : " + Mecanique.MECANISMES[t].dit + ". Regarde les pièces " + R.commande + " et " + R.deplacee + " : est-ce bien ça ?"))) return;
      zone.querySelectorAll(".choix-rayon").forEach((b, n) => { b.disabled = true; if (types[n] === bon) b.classList.add("bon"); else if (n === i) b.classList.add("mauvais"); });
      fini(juste && !essais.rate(), "<p><b>" + (juste ? (essais.rate() ? "Juste au 2e essai." : "Juste.") : "Faux.") + "</b> " + echapper("Système " + Mecanique.MECANISMES[bon].nom.toLowerCase() + " (" + direPiece(R.commande) + " et " + direPiece(R.deplacee) + ") : " + Mecanique.MECANISMES[bon].dit + ". Il transforme la rotation de la " + direPiece(R.commande) + " en translation de la " + direPiece(R.deplacee) + ".") + "</p>", false, juste && essais.rate());
    }
  }

  const GESTES = { rayon: gesteRayon, placer: gestePlacer, designer: gesteDesigner, relier: gesteRelier, faisceau: gesteFaisceau, calcul: gesteCalcul,
    legender: gesteLegender, regard: gesteRegard, pointer: gestePointer, conclure: gesteConclure,
    piece: gestePiece, liaison: gesteLiaison, mobilites: gesteMobilites, symbole: gesteSymbole, transformation: gesteTransformation };
  const CONSIGNES = {
    rayon: E => "Que devient ce rayon après " + (S && S.sys && S.sys.lentilles.length === 1 ? "la lentille" : E.apres) + " ?",
    placer: E => ({ image: "Place l'image après " + E.apres + ".", "image-diaphragme": "Place l'image de " + E.diaphragme + " vue depuis l'objet.", "foyer-image": "Place le foyer image du système.", "foyer-objet": "Place le foyer objet du système.", remotum: "Place le remotum R.", punctum: "Place le punctum proximum P.", "image-retine": "Place l'image B' formée par l'œil." }[E.quoi] || "Place le point."),
    designer: E => ({ "pupille-entree": "Touche la pupille d'entrée.", "lucarne-entree": "Touche la lucarne d'entrée.", "diaphragme-ouverture": "Touche le diaphragme d'ouverture.", "diaphragme-champ": "Touche le diaphragme de champ." }[E.quoi]),
    relier: E => "Touche les deux points qui donnent la limite du " + ({ "champ-total": "champ total", "champ-moyen": "champ moyen" }[E.quoi] || "champ de pleine lumière") + ".",
    faisceau: () => "Quel est le faisceau issu de B qui traverse l'instrument ?",
    calcul: E => "Calcule " + (NOMS_GRANDEURS[E.grandeur] || "la valeur") + ".",
    legender: () => "Légende le schéma : touche une étiquette, puis l'endroit où elle va.",
    regard: () => "Fais pivoter la ligne de regard de l'œil dévié.",
    pointer: E => E.quoi === "exteriorisation" ? "Touche le côté où le sujet extériorise l'image de l'œil dévié." : "Touche le fond de l'œil, là où se forme l'image.",
    conclure: () => "Choisis la conclusion à rédiger.",
    piece: E => ({ commande: "Touche la pièce que l'on manœuvre pour régler.", deplacee: "Touche la pièce qui se déplace pendant le réglage.", bloc: "Touche la pièce qui fait bloc avec la pièce " + E.avec + "." }[E.quoi]),
    liaison: E => "Quelle est la liaison " + E.liaison + " ?",
    mobilites: E => "Remplis le tableau des mouvements de la liaison " + E.liaison + ".",
    symbole: E => "Complète le schéma : choisis le symbole de la liaison " + E.liaison + ".",
    transformation: () => "Quel système transforme la rotation en translation ?"
  };

  // ---------------- Déroulé d'un niveau ----------------
  let niveau = null, etat = null, ouverture = false;

  function ouvrir(N) {
    if (!N || !debloque(N)) return;
    niveau = N;
    const verrou = document.getElementById("niveau-verrouille"); if (verrou) verrou.remove();
    const liste = niveauxDe(N.epreuve);
    history.replaceState(null, "", "#" + N.id);
    choisirAtelier(N.epreuve, true);
    $("ecran-niveaux").hidden = true;
    const jeu = $("ecran-jeu");
    jeu.hidden = false;
    jeu.dataset.epreuve = N.epreuve;
    // La barre du niveau : le titre, puis « OGP · Lentille mince · niveau 5 sur 26 » (le même numéro que dans la liste)
    const ligne = $("jeu-niveau");
    ligne.textContent = "";
    [["jeu-epreuve", (ATELIERS.find(a => a.code === N.epreuve) || {}).nom || N.epreuve],
     ["jeu-chapitre", N.chapitre && integre ? " · " + N.chapitre : ""],
     ["jeu-lieu", integre || !N.chapitre ? "" : " · " + N.chapitre + ","],      // au téléphone il s'efface : le numéro du niveau reste lisible
     ["jeu-position", integre ? (integre.mode === "essai" ? " · essai de ton tracé" : " · tracé de la série") : (N.chapitre ? " " : " · ") + placeNiveau(N).replace(/^.*, (?=niveau )/, "")]
    ].forEach(([classe, t]) => { if (!t) return; const m = document.createElement("span"); m.className = classe; m.textContent = t; ligne.appendChild(m); });
    $("jeu-titre").textContent = insecable(N.titre);
    if (!integre) {                      // la flèche du haut : le chemin du mode histoire si le niveau en vient, la liste des niveaux sinon
      const r = $("retour-niveaux"), chemin = !!cheminDuNiveau(N.id);
      r.setAttribute("aria-label", chemin ? "Revenir au chemin" : "Retour aux niveaux");
      r.querySelector(".retour-mot").textContent = chemin ? "Revenir au chemin" : "Niveaux";
    }
    // Ce qu'il faut savoir (la règle du niveau). Schéma de l'examen : l'énoncé, qui reste sous les yeux pendant toutes les étapes
    const situation = N.schema ? N.consigne : N.regle;
    const regle = $("jeu-regle"), savoir = $("jeu-savoir"), longue = !N.schema || (situation || "").length > 140;
    regle.textContent = "";
    const bloc = (titre, icone, contenu) => {
      const t = document.createElement("b"), c = document.createElement("span");
      t.className = "regle-titre"; t.innerHTML = '<span class="ico ' + icone + '" aria-hidden="true"></span>'; t.append(titre);
      c.className = "regle-texte"; ecrireTexteMath(c, contenu);
      regle.append(t, " ", c);
    };
    if (situation) bloc(N.schema ? "L'énoncé" : "À savoir", N.schema ? "i-dossier" : "i-ampoule", situation);
    // Niveau à étapes : les données du montage (focales, distances) ne sont pas dans la consigne de l'étape
    if (!N.schema && situation && N.consigne && N.etapes && N.etapes.length > 1) bloc("Le montage", "i-dossier", N.consigne);
    savoir.hidden = !situation;
    jeu.toggleAttribute("data-enonce", !!N.schema);
    regle.classList.toggle("situation", !!N.schema);
    // L'énoncé se lit avant l'étape, la règle après le tracé : l'ordre de la page suit l'ordre de lecture
    const corps = document.querySelector(".jeu-corps");
    if (N.schema) corps.insertBefore(savoir, document.querySelector(".jeu-table")); else corps.appendChild(savoir);
    // La règle s'ouvre par son bouton. L'énoncé d'un schéma reste visible : au téléphone, deux lignes et un bouton s'il est long
    regle.classList.toggle("repliable", longue);
    regle.classList.remove("ouverte");
    let lire = $("lire-regle");
    if (!lire) {
      lire = document.createElement("button");
      lire.type = "button"; lire.id = "lire-regle"; lire.className = "lire-regle";
      lire.setAttribute("aria-controls", "jeu-regle");
      lire.onclick = () => { const o = regle.classList.toggle("ouverte"); lire.textContent = lire.mots[o ? 1 : 0]; lire.setAttribute("aria-expanded", String(o)); };
      savoir.prepend(lire);
    }
    lire.mots = N.schema ? ["Lire tout l'énoncé", "Replier l'énoncé"] : ["La règle", "Cacher la règle"];
    lire.hidden = !longue; lire.textContent = lire.mots[0]; lire.setAttribute("aria-expanded", "false");
    ecrireConsigne("", N.consigne || "");          // fractions [[haut|bas]] et lignes (essentiel.js)
    effacerRetour();
    $("jeu-consigne").hidden = false;
    $("ecran-jeu").classList.remove("termine");
    const av = $("annonce-verrou"); if (av) av.textContent = "";
    etat = { erreurs: 0, corrigees: 0, indice: false, ratees: [], resultats: [], trouve: [] };
    majEnjeu();
    nettoyerGlisser();
    if (window.Sons && Sons.prevoir) Sons.prevoir("trait", "tic", "etoile", "appui");      // prêts avant le premier geste
    ouverture = true;                 // les rayons déjà donnés se tracent une fois, à l'ouverture du niveau
    if (N.defi) jouerDefi(N);
    else { nouvelleScene(N, N.systeme); etape(0); }
    ouverture = false; if (S) S.entree = 0;
    svg.classList.remove("t-entree"); void svg.getBoundingClientRect(); svg.classList.add("t-entree");
    // Pendant un niveau, le haut de la page (titre, onglets) s'efface : le dessin tient dans l'écran sans défiler
    const dejaEnJeu = document.querySelector("main").classList.contains("en-jeu");
    document.querySelector("main").classList.add("en-jeu");
    document.body.classList.add("en-niveau");          // au téléphone, la barre d'onglets se range pendant un niveau
    window.scrollTo(0, 0);
    poserScene();
    if (!$("rappel-consigne")) {
      const r = document.createElement("button");
      r.type = "button"; r.id = "rappel-consigne"; r.className = "rappel-consigne"; r.hidden = true;
      r.onclick = () => {
        if (!r.classList.contains("verdict")) { cadrerSousDessin(true, "etape"); return; }
        const m = $("jeu-retour").getBoundingClientRect();          // l'explication : on descend jusqu'à elle
        scrollBy({ top: m.bottom - (innerHeight - 12), behavior: sansMouvement() ? "auto" : "smooth" });
      };
      document.querySelector(".jeu-dessin").appendChild(r);
      addEventListener("scroll", majRappel, { passive: true });
      addEventListener("resize", () => { poserScene(); majRappel(); });
    }
    setTimeout(majRappel, 0);
    cadrerEtape(false);
    // Clavier et lecteur d'écran : on repart du titre du niveau (le bouton qu'on vient d'activer a disparu)
    $("jeu-titre").tabIndex = -1;
    $("jeu-titre").focus({ preventScroll: true });
  }

  // Le fil des étapes : un trait par étape (faite, en cours, à venir). Décor seulement : la consigne dit déjà « Étape 2 sur 5 ».
  function filEtapes(n, i, classes) {
    const fil = $("jeu-etapes");
    if (!fil) return;
    fil.hidden = n < 2;
    fil.innerHTML = "";
    const NOMS = { reussie: "juste", ratee: "ratée", corrigee: "juste au 2e essai", "en-cours": "en cours", faite: "faite" };
    for (let k = 0; k < n; k++) {
      const li = document.createElement("li");
      li.className = (classes && classes[k]) || (k < i ? "faite" : k === i ? "en-cours" : "");
      li.title = "Étape " + (k + 1) + (NOMS[li.className] ? " : " + NOMS[li.className] : " : à venir");
      const t = document.createElement("span"); t.className = "visuellement-cache"; t.textContent = li.title; li.appendChild(t);
      fil.appendChild(li);
    }
  }
  function etape(i) {
    const N = niveau, E = N.etapes[i], n = N.etapes.length;
    etat.cle = N.id + ":" + i;
    // Au téléphone : la règle reste repliée sur deux lignes, le dessin d'abord
    const lire = $("lire-regle");
    if (lire && !lire.hidden && i > 0 && etroit()) { $("jeu-regle").classList.remove("ouverte"); lire.textContent = lire.mots[0]; lire.setAttribute("aria-expanded", "false"); }
    filEtapes(n, i, etat.resultats.slice(0, i).concat(["en-cours"]));
    const consigne = E.texte || (CONSIGNES[E.action] ? CONSIGNES[E.action](E) : "");
    ecrireConsigne(n > 1 ? "Étape " + (i + 1) + " sur " + n : "", n > 1 ? consigne : (N.consigne || consigne));
    const geste = GESTES[E.action];
    // Là où l'on répond : sur la feuille (les outils restent dessous) ou par une réponse à choisir ou à taper (colonne de droite)
    choisirZone(E.action);
    ecrireTrace(i, etroit() ? E.action === "calcul" && i > 0 : true);
    majVue();
    // Nouvelle étape : clavier et lecteur d'écran repartent de la consigne ; au téléphone, la consigne remonte en haut de l'écran
    if (i > 0) {
      $("jeu-consigne").tabIndex = -1;
      $("jeu-consigne").focus({ preventScroll: true });
    }
    // Si une étape « calcul » vient après, la valeur calculée ne doit pas être donnée avant
    S.calculApres = N.etapes.slice(i + 1).some(x => x.action === "calcul");
    if (S.meca) S.marquee = null;          // la pièce trouvée à l'étape d'avant n'est plus soulignée
    if (!geste) { suite(); return; }
    geste(E, (juste, message, indice, corrige) => {
      placerLegendeInfini();
      decollerEtiquettes();
      etat.trouve[i] = trouveDe(E, message);
      if (S && S.sys && reelPossible()) eclairer();
      if (indice) etat.indice = true;
      setTimeout(majEnjeu, 0);                      // les étoiles encore à gagner, une fois l'étape comptée
      // Trois états, toujours dessinés pareil : juste (vert ✓), corrigé après une erreur (or, sans croix), faux (rouge ✕)
      const ton = juste ? "bien" : corrige ? "corrige" : "mal";
      if (!juste && !corrige) etat.essaisFaux = (etat.essaisFaux || 0) + 1;
      if (!juste) { if (corrige) etat.corrigees++; else etat.erreurs++; if (!etat.ratees.includes(i + 1)) etat.ratees.push(i + 1); }
      etat.resultats[i] = juste && !etat.ratees.includes(i + 1) ? "reussie" : corrige ? "corrigee" : "ratee";
      ecrireTrace(i + 1);
      // Le son de l'étape. Si cette bonne réponse termine le niveau, on laisse la place au son de fin.
      const termine = i + 1 >= n && !(n === 1 && !juste && !corrige);
      if (window.Sons && !(termine && juste)) Sons[juste ? "juste" : "faux"]();
      if (n === 1 && !juste && !corrige) {
        // Niveau d'un seul geste : on recommence jusqu'à trouver
        retour(message, "mal");
        boutons([["Réessayer", () => { effacerRetour(); nouvelleScene(N, N.systeme); etape(0); $("jeu-consigne").tabIndex = -1; $("jeu-consigne").focus({ preventScroll: true }); }]]);
        focusAction(); montrerRetour();
        return;
      }
      if (i + 1 < n) {
        retour(message, ton);
        boutons([["Continuer", () => { effacerRetour(); if (S.zoom && N.etapes[i + 1].quoi !== "image-retine") { S.zoom = false; regler(N.vue ? { ...N.vue } : cadrageAuto(S.sys)); } etape(i + 1); }]]);
        focusAction(); montrerRetour();
      } else suite(message, ton);
    });
    placerLegendeInfini();
    decollerEtiquettes();
    cadrerEtape(i > 0);
    // Fin du niveau : le son de fin passe après celui de la dernière étape, s'il y en a un
    function suite(message, ton) { if (S && S.meca) { nettoyerGlisser(); S.fin = true; S.cible = null; S.anime = null; S.touche = false; dessiner(); } filEtapes(n, n, etat.resultats); terminer(message || "", true, ton || "bien", N.conclusion ? texteMathHTML(N.conclusion) : ""); }
  }

  // ---------------- « Ton tracé » : les étapes du niveau, avec ce que l'élève a trouvé ----------------
  const TITRES_CALCUL = { "A'B'": "La taille de l'image", "OA'": "La position de l'image", gamma: "Le grandissement", grossissement: "Le grossissement", FA: "Le réglage de l'oculaire",
    "f-systeme": "La focale de l'ensemble", "rayon-champ": "Le rayon du champ", remotum: "Le remotum", punctum: "Le punctum" };
  function titreEtape(E) {
    const ls = S.sys ? S.sys.lentilles : [], k = E.apres && S.sys ? Optique.indexLentille(S.sys, E.apres) : 0, L = ls[k], plusieurs = ls.length > 1;
    if (E.action === "placer") return E.quoi === "image" ? "Placer " + nomImage(k, "B") : E.quoi === "remotum" ? "Placer R" : E.quoi === "foyer-image" ? "Placer F'" : E.quoi === "image-diaphragme" ? "Placer l'image de " + E.diaphragme : "Placer le point";
    if (E.action === "rayon") {
      const par = (E.rayon && E.rayon.par) || "parallele", de = plusieurs && L ? " de " + L.nom : "";
      return par === "O" ? "Le rayon par le centre" + de : par === "F" ? "Le rayon par le foyer" + de : "Le rayon parallèle à l'axe" + (plusieurs && L ? ", dans " + L.nom : "");
    }
    if (E.action === "calcul") return TITRES_CALCUL[E.grandeur] || "Le calcul";
    if (E.action === "designer") return { "pupille-entree": "La pupille d'entrée", "lucarne-entree": "La lucarne d'entrée", "diaphragme-ouverture": "Le diaphragme d'ouverture" }[E.quoi] || "Le diaphragme de champ";
    if (E.action === "relier") return "Le champ " + ({ "champ-total": "total", "champ-moyen": "moyen" }[E.quoi] || "de pleine lumière");
    if (E.liaison) return { liaison: "La liaison ", mobilites: "Les mouvements, ", symbole: "Le symbole, " }[E.action] + E.liaison;
    return { faisceau: "Le faisceau", legender: "Les étiquettes", regard: "La ligne de regard", pointer: "Montrer sur le schéma", conclure: "La conclusion", piece: "La pièce", transformation: "Le système" }[E.action] || "L'étape";
  }
  // Ce que l'étape a donné, en quelques mots (la bonne réponse, même si l'élève s'est trompé : elle sert à la suite)
  function trouveDe(E, message) {
    try {
      if (E.action === "calcul") { const v = valeurCalcul(E); return v ? nb(v.signe ? v.valeur : Math.abs(v.valeur), v.decimales, v.signe) + (v.unite ? "\u00a0" + v.unite : "") : ""; }
      if (E.action === "rayon") { const b = document.querySelector("#jeu-actions .choix-rayon.bon"); return b ? b.lastChild.textContent.replace(/^\d+\. /, "") : ""; }
      const tmp = document.createElement("div"); tmp.innerHTML = message || "";
      if (E.action === "placer") {
        // La position se dit, sauf si une étape d'après la fait calculer
        const calculs = S.N.etapes.slice(S.N.etapes.indexOf(E) + 1).filter(x => x.action === "calcul"), k = E.quoi === "image" ? Optique.indexLentille(S.sys, E.apres) : -1;
        const im = k >= 0 ? S.ch[k + 1] : null, L = k >= 0 ? S.sys.lentilles[k] : null;
        if (!im || im.infini || L.oeil || calculs.some(x => x.grandeur !== "A'B'")) return "";
        return nomImage(k, "A") + " à " + nb(Math.abs(im.x - L.x), 0) + " mm " + (im.x > L.x ? "après " : "avant ") + (L.nom === "L" ? "la lentille" : L.nom);
      }
      if (E.action === "designer" || E.action === "relier") {
        const p = tmp.querySelector("p"), t = p ? p.textContent.replace(/^(Juste au 2e essai|Juste|Faux)\s?[.:]?\s*/, "").trim() : "";
        return [t.charAt(0).toUpperCase() + t.slice(1)].concat([...tmp.querySelectorAll(".verif")].map(v => v.textContent.trim()).filter(x => !/^Méthode/.test(x)).map(x => x.replace(/^(Par le calcul|À retenir)\s?:\s?/, ""))).filter(Boolean).join(" ");
      }
      return [...tmp.querySelectorAll(".verif")].map(v => v.textContent.trim()).filter(x => !/^Méthode/.test(x)).map(x => x.replace(/^(Par le calcul|À retenir)\s?:\s?/, "")).join(" ");
    } catch (e) { return ""; }
  }
  // faites : nombre d'étapes répondues ; ouvert : déplier la liste (téléphone : seulement pour un calcul, qui s'en sert)
  function ecrireTrace(faites, ouvert) {
    const d = $("jeu-notes"), etapes = niveau && niveau.etapes;
    if (!d) return;
    d.hidden = !etapes || etapes.length < 2 || !!niveau.defi;
    if (d.hidden) return;
    if (ouvert !== undefined) d.open = ouvert;
    const DIT = { reussie: "juste", ratee: "à revoir", corrigee: "juste au 2e essai" };
    const ol = document.createElement("ol");
    etapes.forEach((E, k) => {
      const li = document.createElement("li"), r = k < faites ? etat.resultats[k] || "reussie" : k === faites ? "ici" : "";
      li.className = r;
      li.dataset.n = k + 1;
      if (r === "ici") li.setAttribute("aria-current", "step");
      li.append(titreEtape(E));
      if (DIT[r]) { const c = document.createElement("span"); c.className = "visuellement-cache"; c.textContent = " (" + DIT[r] + ")"; li.appendChild(c); }
      const t = k < faites ? etat.trouve[k] : "";
      if (t) { const e = document.createElement("em"); e.textContent = t; li.append(" ", e); }
      ol.appendChild(li);
    });
    d.innerHTML = "<summary>Ton tracé</summary>";
    d.appendChild(ol);
  }

  // La consigne de l'étape. Le rang (« Étape 2 sur 5 ») s'écrit à côté du fil ; un lecteur d'écran le lit avec la consigne.
  function ecrireConsigne(rang, texteConsigne) {
    const c = $("jeu-consigne");
    ecrireTexteMath(c, texteConsigne || "");          // fractions [[haut|bas]] et lignes (essentiel.js)
    $("jeu-rang").textContent = (rang || "").replace("Étape ", "");
    const num = $("jeu-num"), m0 = /^Étape (\d+)/.exec(rang || "");
    if (num) { num.hidden = !m0; num.textContent = m0 ? m0[1] : ""; }
    $("jeu-avance").hidden = !rang;
    if (rang) { const m = document.createElement("span"); m.className = "visuellement-cache"; m.textContent = rang + " : "; c.prepend(m); }
  }
  // Les gestes qui se font sur la feuille gardent leurs outils sous elle ; les réponses à choisir ou à taper vont à droite
  const SUR_FEUILLE = new Set(["placer", "legender", "regard"]);
  function choisirZone(geste) {
    const jeu = $("ecran-jeu");
    jeu.dataset.zone = SUR_FEUILLE.has(geste) ? "feuille" : "volet";
    jeu.dataset.geste = geste || "";
  }
  // Les étoiles encore à gagner, dans la barre du niveau : une erreur ou un indice en éteint une
  function majEnjeu() {
    const z = $("jeu-enjeu");
    if (!z || !niveau || !etat) return;
    let e = etoilesDuNiveau();
    if (niveau.defi) { const m = niveau.defi.manches || 5, marge = m - (niveau.defi.reussir || m - 1), r = etat.manchesRatees || 0; e = r > marge ? 0 : 3 - r; }
    z.innerHTML = etoilesHTML(e, "etoiles-enjeu") + '<span class="jeu-enjeu-mot" aria-hidden="true">à gagner</span>';
    z.querySelector(".etoiles").setAttribute("aria-label", e + " étoile" + (e > 1 ? "s" : "") + " encore à gagner sur 3");
  }

  // Au téléphone : la page défile juste assez pour que les boutons de l'étape sortent de sous le bas de l'écran
  function cadrerEtape(doux) { cadrer($("jeu-consigne"), doux, false, true); }
  // Au téléphone, la feuille reste collée sous la barre du niveau : la hauteur de cette barre (et de l'en-tête du site, s'il est là)
  // Écran trop bas pour elle (téléphone tenu à l'horizontale, page très agrandie) : collée, la feuille cacherait les réponses.
  // Elle défile alors avec le reste (classe feuille-libre). La plus grande hauteur vue compte : les barres du navigateur vont et viennent.
  let hautVu = 0, largeVue = 0;
  function poserScene() {
    const tete = document.querySelector(".jeu-tete"), entete = document.querySelector(".entete"), ecran = $("ecran-jeu");
    if (tete) document.documentElement.style.setProperty("--sous-tete", ((entete ? entete.offsetHeight : 0) + tete.offsetHeight) + "px");
    if (largeVue !== innerWidth) { largeVue = innerWidth; hautVu = 0; }
    hautVu = Math.max(hautVu, innerHeight);
    const hDessin = svg.getBoundingClientRect().width * H / W;
    if (tete && ecran && hDessin) ecran.classList.toggle("feuille-libre", etroit() && hautVu < tete.offsetHeight + hDessin + 56 + 150);
  }
  // Téléphone. mode "ouverture" : le haut du niveau ; "etape" : l'étape en haut de l'écran ; sinon : la correction sous la feuille.
  // Dans tous les cas, si les boutons tombent sous le bas de l'écran, la page descend pour les montrer : la feuille reste
  // collée en haut, et la question, passée au-dessus, est rappelée sous elle.
  function cadrerSousDessin(doux, mode) {
    poserScene();
    const d = document.querySelector(".jeu-dessin"), fin = $("ecran-jeu").classList.contains("termine"), libre = $("ecran-jeu").classList.contains("feuille-libre");
    const sousTete = libre ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sous-tete")) || 0;
    const plafond = sousTete + (fin || libre ? 0 : d.offsetHeight) + 8;          // le bas de la feuille, une fois collée (rien n'est collé sur un écran trop bas)
    const a = $("jeu-actions").getBoundingClientRect(), r = $("jeu-retour"), rr = r.innerHTML ? r.getBoundingClientRect() : null;
    const haut = Math.min(a.top, rr ? rr.top : Infinity), bas = Math.max(a.bottom, rr ? rr.bottom : 0), place = innerHeight - 12;
    const etapeHaut = $("jeu-etape").getBoundingClientRect().top - sousTete - 8;
    let dy;
    if (mode === "ouverture") dy = -scrollY;
    else if (mode === "etape") dy = etapeHaut;
    else {
      dy = Math.min(bas - place, haut - plafond);
      if (haut < plafond) dy = haut - plafond;
      // Tout tient à l'écran (l'étape, la feuille, la correction et son bouton) : l'étape reste en haut
      if (!fin && bas - etapeHaut <= place) dy = etapeHaut;
    }
    // (écran trop bas : une nouvelle étape montre d'abord la question et le haut de la feuille, on descend ensuite pour répondre)
    if (mode && !libre && bas - dy > place) {
      const voulu = Math.max(dy, Math.min(bas - place, haut - plafond));
      // La question se lit toujours en entier : soit elle reste à l'écran (le bas des réponses attend dessous), soit elle est
      // assez haut pour que son rappel prenne le relais sous la feuille. Jamais une question coupée au milieu. (Point à
      // placer : on attend plus longtemps, « Valider » vient de lui-même à l'écran une fois le point posé.)
      const q = $("jeu-consigne").getBoundingClientRect(), tient = q.top - sousTete - 8, passee = q.bottom - sousTete;
      dy = voulu <= tient + 2 ? voulu : bas - tient - place <= (niveau && $("ecran-jeu").dataset.geste === "placer" ? 170 : 90) || $("jeu-consigne").hidden ? Math.max(dy, tient) : Math.max(voulu, passee);
    }
    if (Math.abs(dy) > 4) scrollBy({ top: dy, behavior: doux && !sansMouvement() ? "smooth" : "auto" });
    setTimeout(majRappel, 50);
  }
  // Rappel de la question, à la place du pied de la feuille, quand la consigne est passée au-dessus de l'écran (téléphone)
  function majRappel() {
    const r = $("rappel-consigne");
    if (!r) return;
    const dessin = document.querySelector(".jeu-dessin"), ecran = $("ecran-jeu");
    let cache = !etroit() || ecran.hidden || ecran.classList.contains("termine") || $("jeu-consigne").hidden;
    if (!cache) {
      const t = document.querySelector(".jeu-tete").getBoundingClientRect(), c = $("jeu-consigne").getBoundingClientRect();
      const question = $("jeu-consigne").textContent;
      // 2e essai : l'explication est sous les boutons. Si elle est restée sous le bas de l'écran, son début s'écrit ici,
      // sous la feuille (on la lit en entier en touchant) ; dès qu'elle est à l'écran, la question revient.
      const m = ecran.dataset.retour === "essai" ? $("jeu-retour").querySelector(".jeu-message p") : null;
      const verdict = m && m.getBoundingClientRect().top > innerHeight - 56 ? m.textContent.trim() : "";
      const cle = (verdict ? "v " : "q ") + (verdict || question);
      if (r.dataset.dit !== cle) {
        r.dataset.dit = cle;
        r.textContent = "";
        const k = /^Faux\.\s*/.exec(verdict);
        if (k) { const b = document.createElement("b"); b.textContent = "Faux."; r.append(b, " " + verdict.slice(k[0].length)); }
        else r.textContent = verdict || question;
        r.classList.toggle("verdict", !!verdict);
        r.setAttribute("aria-label", verdict ? verdict + " Lire la suite." : "Revoir la question : " + question);
      }
      cache = !verdict && !(c.bottom < (ecran.classList.contains("feuille-libre") ? 0 : t.bottom) + 4);
    }
    r.hidden = cache;
    dessin.classList.toggle("avec-rappel", !cache);
  }
  function cadrer(haut, doux, partout, basSeulement) {
    if (etroit() && document.body.classList.contains("en-niveau")) {
      const nouvelle = haut === $("jeu-consigne") && basSeulement === true && !$("jeu-retour").innerHTML;
      cadrerSousDessin(doux, nouvelle ? (doux ? "etape" : "ouverture") : "");
      return;
    }
    if ((!etroit() && !partout) || !haut) return;
    const a = $("jeu-actions").getBoundingClientRect(), r = $("jeu-retour"), rr = r.innerHTML ? r.getBoundingClientRect() : null;
    const actions = { bottom: Math.max(a.bottom, rr ? rr.bottom : 0) }, h = haut.getBoundingClientRect();
    const tete = document.querySelector(".jeu-tete"), entete = document.querySelector(".entete");
    const plafond = Math.max(entete ? entete.getBoundingClientRect().bottom : 0, tete && getComputedStyle(tete).position === "sticky" ? tete.getBoundingClientRect().bottom : 0) + 8;
    // basSeulement : garder la dernière ligne de « haut » ; "milieu" : garder au moins la moitié basse du dessin (là où l'on rejoue)
    const garde = basSeulement === "milieu" ? h.top + h.height * 0.45 : basSeulement ? h.bottom - 26 : h.top;
    let dy = Math.min(actions.bottom - (innerHeight - 12), garde - plafond);
    if (h.top < plafond && dy <= 4) dy = h.top - plafond;          // l'élément du haut est caché sous la barre : on remonte
    if (Math.abs(dy) > 4) scrollBy({ top: dy, behavior: doux && !sansMouvement() ? "smooth" : "auto" });
  }
  // Trois étoiles dessinées : les gagnées en or, les autres en creux
  function etoilesHTML(e, classe) {
    let h = '<span class="etoiles ' + (classe || "") + '" role="img" aria-label="' + e + " étoile" + (e > 1 ? "s" : "") + ' sur 3">';
    for (let k = 0; k < 3; k++) h += '<span class="ico i-etoile' + (k < e ? "" : " vide") + '" style="--n:' + k + '" aria-hidden="true"></span>';
    return h + "</span>";
  }
  // Une erreur coûte une étoile. Une étape juste au 2e essai coûte une demi-étoile dans un niveau de 3 étapes ou plus
  // (deux corrections = une étoile) ; dans un niveau court, elle compte comme une erreur.
  function etoilesDuNiveau() {
    const n = niveau && niveau.etapes ? niveau.etapes.length : 0, k = etat.corrigees || 0;
    // points : une erreur = 2, une réponse juste au 2e essai = 1 ; une étoile coûte 2 points (3-4 étapes) ou 4 points (5 étapes et plus)
    const points = 2 * etat.erreurs + k;
    const perdues = n >= 5 ? Math.floor(points / 4) : n >= 3 ? Math.floor(points / 2) : etat.erreurs + k;
    return Math.max(1, 3 - perdues - (etat.indice ? 1 : 0));
  }
  // Ce que dit la fin d'un niveau, au-dessus de la dernière correction : les étoiles, et pourquoi pas trois
  function bilanNiveau(etoiles) {
    const n = niveau.etapes ? niveau.etapes.length : 0;
    if (niveau.defi) return "";
    const corr = etat.ratees.filter(k => etat.resultats[k - 1] === "corrigee"), faux = etat.ratees.filter(k => etat.resultats[k - 1] !== "corrigee");
    const liste = t => t.length === 1 ? String(t[0]) : t.slice(0, -1).join(", ") + " et " + t[t.length - 1];
    const morceaux = [];
    if (n > 1 && faux.length) morceaux.push((faux.length === 1 ? "Étape ratée : " : "Étapes ratées : ") + liste(faux));
    if (n > 1 && corr.length) morceaux.push((corr.length === 1 ? "juste au 2e essai : étape " : "justes au 2e essai : étapes ") + liste(corr));
    const fx = Math.max(etat.essaisFaux || 0, etat.erreurs);
    if (n <= 1 && etat.erreurs) morceaux.push(fx + " essai" + (fx > 1 ? "s" : "") + " raté" + (fx > 1 ? "s" : ""));
    if (n <= 1 && etat.corrigees) morceaux.push("juste au 2e essai");
    if (etat.indice) morceaux.push("un indice utilisé");
    if (!morceaux.length) return n > 1 ? "Toutes les étapes justes du premier coup, sans indice." : "Juste du premier coup.";
    const debut = morceaux.join(" · ").replace(/^./, x => x.toUpperCase()) + ".";
    return etoiles === 3 ? debut : debut + " Rejoue pour les 3 étoiles.";
  }
  // Mode histoire (essai du 16 déc. 2026) : ce niveau a-t-il été ouvert par une case du chemin ?
  // sessionStorage « chemin-en-cours » = { case, niveau: "U5-7", page } (posé par la page du chemin)
  function cheminDuNiveau(id) {
    try {
      const c = JSON.parse(sessionStorage.getItem("chemin-en-cours") || "null");
      return c && c.niveau === id && typeof c.page === "string" && c.page.startsWith("/") && !c.page.startsWith("//") ? c : null;
    } catch (e) { return null; }
  }
  // À la fin du niveau (« Continuer le chemin ») ou avant (la flèche en haut du niveau) : on retrouve son chemin
  function revenirAuChemin() {
    const c = cheminDuNiveau(niveau.id);
    try { sessionStorage.removeItem("chemin-en-cours"); } catch (e) {}
    location.href = c ? c.page : "histoire.html";
  }
  // Le chapitre sur la carte de fin : un trait par niveau, celui qu'on vient de réussir pour la première fois se remplit.
  // Rien pour un tracé fabriqué (page qui l'a ouvert), ni dans le mode histoire (c'est le chemin qui avance).
  let reussiPourLaPremiereFois = null;       // lu une fois par la liste des niveaux, qui ouvre alors le suivant sous les yeux
  function progresDuChapitre(nouveau) {
    const memes = niveauxDe(niveau.epreuve).filter(x => (x.chapitre || "") === (niveau.chapitre || ""));
    if (integre || !niveau.chapitre || memes.length < 2 || cheminDuNiveau(niveau.id)) return "";
    const e = lireEtoiles(), faits = memes.filter(N => e[N.id]).length;
    return '<div class="fin-chapitre"><p><b>' + echapper(niveau.chapitre) + "</b> " + (faits === memes.length ? "chapitre fini" : faits + " niveau" + (faits > 1 ? "x" : "") + " sur " + memes.length) + '</p><span class="fin-chapitre-traits" aria-hidden="true">' +
      memes.map(N => "<i" + (e[N.id] ? ' class="fait' + (N === niveau && nouveau ? " neuf" : "") + '"' : "") + "></i>").join("") + "</span></div>";
  }
  function terminer(message, apresLeSon, ton = "bien", conclusion = "") {
    const etoiles = etoilesDuNiveau(), nouveau = !lireEtoiles()[niveau.id];
    // Tracé fabriqué (« Créer un tracé », mode intégré) : les étoiles partent à la page qui l'a ouvert, rien n'est rangé ici
    if (integre) {
      if (!integre.fini) { integre.fini = true; envoyerAuParent({ type: "trace-fini", etoiles, ratees: etat.ratees.slice(0, 8) }); }
    } else {
      noterEtoiles(niveau.id, etoiles);
      if (nouveau) reussiPourLaPremiereFois = niveau.id;
      window.compter?.("atelier-reussi-" + niveau.epreuve, "Niveau de l'Atelier réussi (" + niveau.epreuve + ")");     // statistiques anonymes (compter.js)
    }
    // Les étoiles gagnées arrivent une à une, chacune avec son tintement (style.css, .etoiles-fin), puis le son de fin (1, 2
    // ou 3 étoiles). Animations coupées, ou dernière étape fausse (son d'erreur en cours) : le son de fin seul, comme avant.
    if (window.Sons) {
      if (ton === "bien" && Sons.etoile && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        for (let k = 0; k < etoiles; k++) Sons.etoile(k, 0.2 + 0.24 * k);
        const ici = niveau;
        setTimeout(() => { if (niveau === ici && $("ecran-jeu").classList.contains("termine")) Sons.fin([60, 60, 80, 100][etoiles]); }, 260 + 240 * etoiles);
      } else Sons.fin([60, 60, 80, 100][etoiles], apresLeSon);
    }
    const liste = niveauxDe(niveau.epreuve), i = liste.indexOf(niveau);
    const suivant = liste[i + 1] && debloque(liste[i + 1]) ? liste[i + 1] : null;
    const lien = niveau.theme ? '<p class="lien-qcm"><a href="qcm.html#' + niveau.epreuve + "/" + encodeURIComponent(niveau.theme) + '">S\'entraîner au QCM : ' + echapper(niveau.theme) + "</a></p>" : "";
    const copie = niveau.copie ? '<div class="sur-copie"><p><b>Sur ta copie, vérifie</b></p><ul>' + niveau.copie.map(t => "<li>" + echapper(t) + "</li>").join("") + "</ul></div>" : "";
    const bilan = bilanNiveau(etoiles);
    // Ce que l'élève a trouvé, dit comme sur la copie : nature, sens et grandissement de la dernière image placée
    let image = "";
    try {
      const r = S && S.revele ? [...S.revele].reverse().find(x => x.type === "image") : null;
      if (r && S.ch && S.sys) {
        const im = S.ch[r.k + 1], ob = S.ch[r.k], L = S.sys.lentilles[r.k];
        if (im && ob && !im.infini && !ob.infini && Math.abs(ob.h) > 1e-9) {
          const g = im.h / ob.h, reelle = im.x > L.x;
          image = (ton === "mal" ? "L'image : " : "Image trouvée : ") + (reelle ? "réelle" : "virtuelle") + ", " + (g < 0 ? "renversée" : "droite") + ", γ\u00a0=\u00a0" + nb(g, 2, true) + ".";
        }
      }
    } catch (e) { image = ""; }
    // Avec des erreurs, la fin le dit : la dernière étape est juste, pas le niveau
    if (etat.erreurs && ton === "bien") message = message.replace(/<b>Juste[.:]?( :)?<\/b> ?/, "<b>Dernière étape juste.</b> ");
    // La carte de fin reste courte (étoiles, bilan, ce qu'il faut retenir) ; la dernière correction se rouvre au besoin
    const derniere = message ? '<details class="fin-details"' + (ton === "mal" || (niveau.etapes && niveau.etapes.length === 1) ? " open" : "") + '><summary>' + (ton === "mal" ? "Pourquoi la dernière étape était fausse" : niveau.etapes && niveau.etapes.length === 1 ? "La correction" : "Revoir la dernière correction") + '</summary><div class="retour-etape ' + ton + '">' + message + "</div></details>" : "";
    $("jeu-consigne").hidden = true;
    $("ecran-jeu").classList.add("termine");
    choisirZone("");
    svg.querySelectorAll(".t-faux-trait, .t-candidat.t-faux, .t-faisceau-candidat.t-faux").forEach(x => x.remove());          // au téléphone, le dessin cesse d'être fixe : la carte de fin et ses boutons tiennent à l'écran
    retour('<div class="fin-niveau' + (etoiles === 3 && !etat.erreurs && !etat.corrigees && !etat.indice ? ' parfait' : '') + '"><p class="fin-titre">' + (etoiles === 3 && !etat.erreurs && !etat.corrigees && !etat.indice ? "Niveau terminé sans faute" : "Niveau terminé") + '</p>' + etoilesHTML(etoiles, "etoiles-fin") + (bilan ? '<p class="fin-bilan">' + echapper(bilan) + "</p>" : "") +
      (image ? '<p class="fin-image">' + echapper(image) + "</p>" : "") + (conclusion ? '<p class="fin-conclusion">' + conclusion + "</p>" : "") + progresDuChapitre(nouveau) + "</div>",
      "fin", etoiles === 3 ? "clin-doeil" : etoiles === 2 ? "bouche-ouverte" : "pensif");
    boutons(integre ? (integre.mode === "essai"
      ? [["Revenir à l'éditeur", () => envoyerAuParent({ type: "trace-fermer" })], ["Rejouer", () => { integre.fini = false; ouvrir(niveau); }, "secondaire"]]
      : [["Continuer la série", () => envoyerAuParent({ type: "trace-fermer" })]]) : cheminDuNiveau(niveau.id) ? [
      // Mode histoire : le niveau vient d'une case du chemin (qcm.html, « chemin-en-cours »), on y revient
      ["Continuer le chemin", revenirAuChemin],
      ["Rejouer", () => ouvrir(niveau), "secondaire"]
    ] : [
      suivant ? ["Niveau suivant", () => ouvrir(suivant)] : ["Retour aux niveaux", afficherNiveaux],
      ["Rejouer", () => ouvrir(niveau), "secondaire"]
    ]);
    // Les boutons de fin viennent juste sous les étoiles ; la dernière correction, la liste « Sur ta copie » et le lien
    // vers le QCM passent dessous : on ne cherche pas « Niveau suivant » sous une longue correction
    if (derniere || copie || lien) {
      const suite = document.createElement("div");
      suite.className = "fin-suite"; suite.id = "fin-suite";
      suite.innerHTML = derniere + copie + lien;
      if (ton === "mal") { $("jeu-actions").before(suite); suite.classList.add("avant"); } else $("jeu-actions").after(suite);
    }
    const zone = $("jeu-retour");
    cadrer(zone, true, true);
    focusAction();
  }

  // ---------------- Défi : une lentille, positions au hasard ----------------
  function situationAuHasard(precedente) {
    const hasard = (a, b) => a + Math.random() * (b - a);
    for (let essai = 0; essai < 200; essai++) {
      const cas = ["reelle", "reelle", "loupe", "divergente"][Math.floor(Math.random() * 4)];
      if (precedente && cas === precedente && Math.random() < 0.6) continue;
      let f, OA;
      if (cas === "divergente") { f = -[80, 100, 120][Math.floor(Math.random() * 3)]; OA = -hasard(60, 200); }
      else { f = [60, 70, 80, 90, 100][Math.floor(Math.random() * 5)]; OA = cas === "loupe" ? -hasard(0.4, 0.75) * f : -hasard(1.3, 2.8) * f; }
      const x = Math.round(OA), h = Math.round(hasard(35, 70));
      const sys = Optique.preparer({ objet: { x, h }, elements: [{ type: "lentille", nom: "L", x: 0, f }] });
      const im = Optique.chaine(sys)[1];
      if (x < -220 || im.infini || im.x < -215 || im.x > 215 || Math.abs(im.h) > 125) continue;
      return { cas, systeme: { objet: { x, h }, elements: [{ type: "lentille", nom: "L", x: 0, f }] } };
    }
    return { cas: "reelle", systeme: { objet: { x: -200, h: 60 }, elements: [{ type: "lentille", nom: "L", x: 0, f: 80 }] } };
  }
  function jouerDefi(N) {
    const manches = N.defi.manches || 5, reussir = N.defi.reussir || manches - 1;
    let manche = 0, reussies = 0, precedente = null;
    const resultats = [];       // "reussie" ou "ratee" pour chaque manche jouée
    const vue = { xmin: -240, xmax: 240, hmax: 150, carreauX: 20, carreauY: 20 };
    const suivante = () => {
      if (manche === manches) {
        if (reussies >= reussir) {
          etat.erreurs = manches - reussies;
          terminer(`<p><b>Défi réussi : ${reussies} / ${manches} !</b> Tu sais construire l'image d'une lentille mince sans aide.</p>`);
          if (reussies === manches && typeof montrerCompagnon === "function") montrerCompagnon(document.querySelector(".jeu-compagnon"), "choque");
        } else {
          if (window.Sons) Sons.fin(Math.round((reussies / manches) * 100));
          choisirZone("");
          retour(`<p><b>${reussies} / ${manches}.</b> Il en faut ${reussir} pour réussir le défi. Rejoue les niveaux précédents si besoin, puis retente ta chance !</p>`, "mal", "pensif");
          boutons([["Retenter le défi", () => ouvrir(niveau)], ["Retour aux niveaux", afficherNiveaux, "secondaire"]]);
        }
        return;
      }
      manche++;
      filEtapes(manches, manche - 1, resultats.concat(["en-cours"]));
      const s = situationAuHasard(precedente);
      precedente = s.cas;
      effacerRetour();
      nouvelleScene({ vue }, s.systeme);
      ecrireConsigne("Manche " + manche + " sur " + manches, "Construis l'image B' de l'objet AB. Touche deux points pour tracer un rayon, puis pose B' sur le croisement.");
      choisirZone("placer");
      const E = { action: "placer", quoi: "image", apres: "L", tolerance: 0.7, unEssai: true };
      gestePlacer(E, juste => {
        S.anim = "doux";
        ["parallele", "O"].forEach(par => tracerRayon(Optique.versEspaceObjet(S.sys, Optique.rayonType(S.sys, 0, par)), xDepart(), S.vue.xmax, "", S.ch[1].x < 0));
        S.anim = null;
        if (juste) reussies++; else etat.manchesRatees = (etat.manchesRatees || 0) + 1;
        majEnjeu();
        if (window.Sons) Sons[juste ? "juste" : "faux"]();
        resultats.push(juste ? "reussie" : "ratee");
        filEtapes(manches, manche, resultats);
        retour(juste ? "<p><b>Juste.</b> " + reussies + " / " + manche + "</p>" : "<p><b>Faux.</b> L'image était là où se croisent les rayons.</p>", juste ? "bien" : "mal");
        boutons([[manche < manches ? "Manche suivante" : "Voir mon résultat", suivante]]);
        focusAction(); montrerRetour();
      });
    };
    suivante();
  }

  // ---------------- Les onglets (épreuves) et la carte des niveaux ----------------
  let atelier = "U42";
  function choisirAtelier(code, sansAfficher) {
    atelier = code;
    document.querySelectorAll(".atelier").forEach(b => {
      const actif = b.dataset.epreuve === code;
      b.classList.toggle("actif", actif);
      b.setAttribute("aria-selected", actif);
      b.tabIndex = actif ? 0 : -1;
      b.setAttribute("aria-controls", "ecran-niveaux");
    });
    if (!sansAfficher) afficherNiveaux();
  }
  function construireOnglets() {
    const zone = document.querySelector(".ateliers");
    zone.innerHTML = "";
    ATELIERS.forEach(a => {
      const n = niveauxDe(a.code).length;
      const b = document.createElement("button");
      b.className = "atelier";
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.epreuve = a.code;
      b.disabled = n === 0;
      b.innerHTML = '<b class="atelier-nom"></b><span class="atelier-etoiles"></span>';
      b.querySelector(".atelier-nom").textContent = a.nom;
      b.onclick = () => { history.replaceState(null, "", "#" + a.code); choisirAtelier(a.code); };
      b.onkeydown = e => {
        const tous = [...zone.querySelectorAll(".atelier:not(:disabled)")], k = tous.indexOf(b);
        const cible = e.key === "ArrowRight" ? tous[(k + 1) % tous.length] : e.key === "ArrowLeft" ? tous[(k - 1 + tous.length) % tous.length] : null;
        if (cible) { e.preventDefault(); cible.focus(); cible.click(); }
      };
      zone.appendChild(b);
    });
    majOnglets();
  }
  // Sur chaque onglet : les étoiles gagnées dans la matière
  function majOnglets() {
    const etoiles = lireEtoiles();
    document.querySelectorAll(".atelier").forEach(b => {
      const liste = niveauxDe(b.dataset.epreuve), z = b.querySelector(".atelier-etoiles"), nom = b.querySelector(".atelier-nom").textContent;
      if (!liste.length) { z.textContent = "bientôt"; return; }
      const total = liste.reduce((t, N) => t + (etoiles[N.id] || 0), 0);
      z.innerHTML = '<span class="ico i-etoile" aria-hidden="true"></span> ';
      z.append(total + " sur " + liste.length * 3);
      b.setAttribute("aria-label", nom + ", " + total + " étoile" + (total > 1 ? "s" : "") + " sur " + liste.length * 3);
    });
  }
  // Niveau verrouillé touché : la ligne du chapitre dit lequel, et ce qui l'ouvre
  function annoncerVerrou(b, ligne, texte) {
    b.classList.add("verrou-dit");
    ligne.dire(texte, true);
    clearTimeout(b.minuterie); b.minuterie = setTimeout(() => { b.classList.remove("verrou-dit"); ligne.dire(null); }, 3500);
  }
  const insecable = t => t.replace(/ ([:;?!])/g, "\u00a0$1");      // jamais de « : » seul en début de ligne
  const pluriel = (n, mot, s2) => n + " " + mot + (n > 1 ? s2 || "s" : "");
  // « Lentille mince, niveau 5 sur 9 » : la place d'un niveau dans son chapitre (la même sur sa touche et dans sa barre)
  function placeNiveau(N) {
    const memes = niveauxDe(N.epreuve).filter(x => (x.chapitre || "") === (N.chapitre || ""));
    return (N.chapitre ? N.chapitre + ", niveau " : "Niveau ") + (memes.indexOf(N) + 1) + " sur " + memes.length;
  }
  function afficherNiveaux() {
    if (montureDifferee) setTimeout(montrerMontureSiLibre, 300);      // l'écran de monture attendait la fin du niveau
    nettoyerGlisser();
    remettreActions();
    const quitte = !$("ecran-jeu").hidden && niveau ? niveau.id : null;      // on revient d'un niveau : le focus y retourne
    document.querySelector("main").classList.remove("en-jeu");
    document.body.classList.remove("en-niveau");
    $("ecran-jeu").hidden = true;
    $("ecran-niveaux").hidden = false;
    $("ecran-niveaux").dataset.epreuve = atelier;
    const etoiles = lireEtoiles(), conteneur = $("niveaux");
    conteneur.innerHTML = "";
    // Vision : à l'examen, des schémas à main levée, pas des tracés exacts. L'onglet le dit d'emblée.
    $("titre-niveaux").textContent = atelier === "U5" ? "Les schémas de l'examen" : "Les niveaux";
    if (atelier === "U5") {
      const p = document.createElement("p");
      p.className = "intro-atelier";
      p.textContent = "À l'écrit d'Analyse de la vision, on ne te demande pas un tracé exact à la règle. On attend un schéma à main levée d'une demi-page, légendé, coté, et une conclusion rédigée. Ici, tu poses chaque élément au bon endroit, comme sur ta copie.";
      conteneur.appendChild(p);
    }
    const liste = niveauxDe(atelier);
    const chapitres = [...new Set(liste.map(N => N.chapitre || ""))];
    const total = liste.reduce((t, N) => t + (etoiles[N.id] || 0), 0);
    // La carte blanche de l'en-tête : les étoiles de la matière et le prochain niveau (le premier ouvert et pas encore réussi)
    const prochain = liste.find(N => debloque(N) && !etoiles[N.id]), carte = $("reprise");
    carte.innerHTML = '<p class="reprise-etoiles"><span class="ico i-etoile" aria-hidden="true"></span></p><h2 id="reprise-titre"></h2><p class="reprise-detail"></p>';
    carte.querySelector(".reprise-etoiles").append(pluriel(total, "étoile") + " sur " + liste.length * 3);
    if (prochain) {
      const longueur = prochain.defi ? pluriel(prochain.defi.manches || 5, "manche") : prochain.etapes && prochain.etapes.length > 1 ? pluriel(prochain.etapes.length, "étape") : "";
      $("reprise-titre").textContent = insecable(prochain.titre);
      carte.querySelector(".reprise-detail").textContent = placeNiveau(prochain) + (longueur ? " · " + longueur : "");
      const b = document.createElement("button");
      b.type = "button"; b.className = "bouton";
      b.textContent = liste.some(N => etoiles[N.id]) ? "Continuer" : "Commencer";
      b.setAttribute("aria-describedby", "reprise-titre");
      b.onclick = () => ouvrir(prochain);
      carte.appendChild(b);
    } else if (liste.length) {
      const toutes = liste.every(N => etoiles[N.id] === 3);
      $("reprise-titre").textContent = "Tous les niveaux sont réussis";
      carte.querySelector(".reprise-detail").textContent = toutes ? "Avec toutes les étoiles." : "Tu peux rejouer ceux à une ou deux étoiles pour les avoir toutes.";
    }
    // Une carte par chapitre : son dessin, son nom, ce qui reste à faire, puis ses niveaux en touches numérotées
    const cartes = document.createElement("div");
    cartes.className = "chapitres";
    conteneur.appendChild(cartes);
    chapitres.forEach(ch => {
      const duChapitre = liste.filter(N => (N.chapitre || "") === ch), nom = ch || "Niveaux";
      const faits = duChapitre.filter(N => etoiles[N.id]).length, gagnees = duChapitre.reduce((t, N) => t + (etoiles[N.id] || 0), 0);
      const boite = document.createElement("section");
      boite.className = "chapitre-carte" + (faits === duChapitre.length ? " fini" : "");
      boite.setAttribute("aria-label", nom);
      boite.innerHTML = dessinChapitre(atelier, ch) + '<div class="chapitre-corps"><div class="chapitre-haut"><h3></h3><span class="chapitre-etoiles"><span class="ico i-etoile" aria-hidden="true"></span></span></div><p class="chapitre-ligne" role="status"></p></div>';
      boite.querySelector("h3").textContent = nom;
      const compte = boite.querySelector(".chapitre-etoiles");
      compte.append(gagnees);
      compte.setAttribute("role", "img");
      compte.setAttribute("aria-label", pluriel(gagnees, "étoile") + " sur " + duChapitre.length * 3);
      compte.title = pluriel(gagnees, "étoile") + " sur " + duChapitre.length * 3;
      // La ligne sous le nom : le niveau à faire ; au passage sur une touche, le nom de ce niveau
      const ligne = boite.querySelector(".chapitre-ligne"), aFaire = duChapitre.find(N => debloque(N) && !etoiles[N.id]);
      ligne.dire = (texte, lu) => {
        ligne.setAttribute("aria-live", lu ? "polite" : "off");              // lu à voix haute seulement pour un niveau verrouillé touché
        ligne.textContent = "";
        if (!texte && !aFaire) { ligne.textContent = "Chapitre fini"; return; }
        const gras = document.createElement("b");
        gras.textContent = insecable(texte ? texte[0] : aFaire.titre);
        if (!texte) ligne.append("À faire : ");
        ligne.append(gras);
        if (texte && texte[1]) ligne.append(" · " + texte[1]);
      };
      ligne.dire(null);
      const ol = document.createElement("ol");
      ol.className = "niveaux";
      duChapitre.forEach((N, rang) => {
        const n = rang + 1, e = etoiles[N.id] || 0, ouvert = debloque(N);
        const etat = e ? pluriel(e, "étoile") + " sur 3" : ouvert ? "à faire" : "après le niveau " + rang;
        const li = document.createElement("li"), b = document.createElement("button");
        b.type = "button";
        b.className = "niveau" + (e ? " fait" : ouvert ? " a-faire" : " ferme") + (N === prochain ? " suite" : "");
        b.dataset.id = N.id;
        if (!ouvert) b.setAttribute("aria-disabled", "true");
        b.innerHTML = '<span class="niveau-num"></span>' + (e ? etoilesHTML(e) : "");
        b.querySelector(".niveau-num").textContent = n;
        b.setAttribute("aria-label", "Niveau " + n + " : " + N.titre + (ouvert ? ", " + etat : ", verrouillé : réussis le niveau d'avant pour l'ouvrir"));
        b.onclick = () => { if (ouvert) ouvrir(N); else annoncerVerrou(b, ligne, [N.titre, "réussis d'abord le niveau " + rang]); };
        b.onpointerenter = ev => { if (ev.pointerType === "mouse") ligne.dire([N.titre, etat]); };
        b.onfocus = () => { if (b.matches(":focus-visible")) ligne.dire([N.titre, etat]); };
        b.onpointerleave = b.onblur = () => { if (!b.classList.contains("verrou-dit")) ligne.dire(null); };
        if (N.id === quitte) setTimeout(() => { b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true }); }, 0);   // retour à la liste : on retrouve le niveau quitté
        li.appendChild(b);
        ol.appendChild(li);
      });
      boite.querySelector(".chapitre-corps").appendChild(ol);
      cartes.appendChild(boite);
    });
    // Retour d'un niveau réussi pour la première fois : ses étoiles se posent sur sa touche, puis la touche suivante s'ouvre
    if (quitte && quitte === reussiPourLaPremiereFois) {
      const b = cartes.querySelector('.niveau[data-id="' + quitte + '"]'), apres = b && b.parentNode.nextElementSibling && b.parentNode.nextElementSibling.firstElementChild;
      if (b) b.classList.add("vient-reussi");
      if (apres && apres.classList.contains("a-faire")) apres.classList.add("vient-ouvrir");
    }
    reussiPourLaPremiereFois = null;
    majOnglets();
    $("total-etoiles").innerHTML = '<span class="ico i-etoile" aria-hidden="true"></span> ';
    $("total-etoiles").append(total + " / " + liste.length * 3);
    $("total-etoiles").setAttribute("aria-label", total + " étoiles sur " + liste.length * 3);
  }

  // Clavier : 1, 2, 3… choisissent la proposition de ce numéro (rayon, faisceau, ouverture, conclusion)
  document.addEventListener("keydown", e => {
    if ($("ecran-jeu").hidden || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
    const n = parseInt(e.key, 10);
    if (!(n >= 1 && n <= 9)) return;
    const b = [...document.querySelectorAll("#jeu-actions .choix-rayon, #jeu-actions .etiquette-schema")][n - 1];
    if (b && !b.disabled) { b.click(); b.focus(); e.preventDefault(); }
  });
  $("retour-niveaux").onclick = () => { if (integre) { envoyerAuParent({ type: "trace-fermer" }); return; } if (niveau && cheminDuNiveau(niveau.id)) { revenirAuChemin(); return; } history.replaceState(null, "", "#" + atelier); afficherNiveaux(); };
  construireOnglets();
  if (integre) demarrerIntegre();
  else {
  // Un niveau demandé par son adresse mais pas encore ouvert (lien de la recherche du site) : on le dit au-dessus de la liste
  function direVerrouille(N) {
    const liste = $("niveaux");
    if (!liste) return;
    const ancien = document.getElementById("niveau-verrouille");
    if (ancien) ancien.remove();
    const p = document.createElement("p");
    p.id = "niveau-verrouille";
    p.className = "niveau-verrouille";
    p.setAttribute("role", "status");
    const memes = niveauxDe(N.epreuve).filter(x => (x.chapitre || "") === (N.chapitre || "")), avant = memes[memes.indexOf(N) - 1];
    p.textContent = "Le niveau « " + N.titre + " » n'est pas encore ouvert" + (avant ? " : réussis d'abord « " + avant.titre + " »." : ".");
    liste.before(p);
  }
  // Adresses : #U42-5 (un niveau), #U43 (un onglet), #5 (ancienne adresse = U42-5)
  const h = decodeURIComponent(location.hash.slice(1));
  const id = /^\d+$/.test(h) ? "U42-" + h : h;
  // #suivant (mission « Réussis 1 niveau de l'Atelier » de l'accueil) : le premier niveau ouvert et pas encore réussi,
  // onglet après onglet (OGP, ETSO, Vision) ; tout réussi : l'onglet OGP
  const suivant = h === "suivant" ? ATELIERS.flatMap(a => niveauxDe(a.code)).find(N => debloque(N) && !lireEtoiles()[N.id]) : null;
  if (h === "suivant") history.replaceState(null, "", suivant ? "#" + suivant.id : "#U42");
  const demande = suivant || NIVEAUX.find(N => N.id === id);
  if (ATELIERS.some(a => a.code === h) && niveauxDe(h).length) choisirAtelier(h);
  else if (demande && debloque(demande)) { choisirAtelier(demande.epreuve); ouvrir(demande); }
  else { choisirAtelier(demande ? demande.epreuve : "U42"); if (demande) direVerrouille(demande); }

  // Bouton « précédent » du navigateur ou adresse changée à la main : on suit l'adresse
  addEventListener("hashchange", () => {
    const h2 = decodeURIComponent(location.hash.slice(1)), N2 = NIVEAUX.find(N => N.id === h2);
    if (N2 && debloque(N2)) ouvrir(N2);
    else if (ATELIERS.some(a => a.code === h2) && niveauxDe(h2).length) choisirAtelier(h2);
    else if (N2) { choisirAtelier(N2.epreuve); direVerrouille(N2); }      // niveau pas encore ouvert (recherche du site) : son onglet, comme à l'arrivée
  });
  }

  // ---------------- Mode intégré : un tracé fabriqué par un prof ou un élève (« Créer un tracé », creer-trace.js) ----------------
  // traces.html?integre=1, ouvert en plein écran par qcm.html (essai dans l'éditeur, ou tracé d'une série). La page qui
  // l'ouvre envoie le niveau (déjà contrôlé par traces-controle.js) ; à la fin, les étoiles et les étapes ratées lui
  // reviennent. Rien n'est rangé dans les étoiles de l'Atelier. Messages entre pages du même site seulement.
  function envoyerAuParent(m) { if (window.parent !== window) window.parent.postMessage(m, location.origin); }
  function demarrerIntegre() {
    document.documentElement.dataset.integre = "1";
    const r = $("retour-niveaux");
    r.setAttribute("aria-label", "Fermer le tracé");
    r.querySelector(".retour-mot").textContent = "Fermer";
    addEventListener("message", e => {
      if (e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.type !== "trace-jouer") return;
      let N;
      try { N = JSON.parse(JSON.stringify(e.data.niveau)); } catch (err) { return; }
      if (!N || !N.systeme || !Array.isArray(N.etapes) || !["U42", "U43"].includes(N.epreuve)) return;
      N.id = "perso"; N.chapitre = "";
      integre.mode = e.data.mode === "essai" ? "essai" : "serie";
      integre.fini = false;
      ouvrir(N);
    });
    envoyerAuParent({ type: "trace-pret" });
  }
  // Pour les tests : on expose de quoi vérifier (aucun effet sur la page)
  window.__traces = { NIVEAUX, Optique, Mecanique: typeof Mecanique !== "undefined" ? Mecanique : null, scene: () => S, schemas: TYPES_SCHEMA, ouvrir: id2 => ouvrir(NIVEAUX.find(N => N.id === id2)) };
})();
