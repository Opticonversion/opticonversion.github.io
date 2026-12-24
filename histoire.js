// =====================================================================
// Mode histoire (histoire.html) : un chemin de cases par épreuve, façon plateau (#U5 par défaut, #U3…).
// Une case = une série de 5 questions du site, jouée dans le VRAI QCM (qcm.html), ou un niveau du VRAI Atelier des tracés
// (fait dès qu'il a au moins 1 étoile, lu dans localStorage « traces »). Voir « Jouer une case » plus bas. Les cases se suivent par paliers ; un palier fermé
// reste flou et devient net quand on finit le précédent (la « mise au point » du site).
// Progression : localStorage « histoire » (Coffre.CLES, copiée dans le compte : champ Firestore « histoire », le meilleur score
// de chaque case gagne entre appareils, coffre.js), toutes épreuves ensemble : { scores: { "P2-4": 4 }, vus: [...] }.
// Les cases d'U5 s'appellent « P2-4 », celles des autres épreuves « U3-P2-4 » : ces ids ne changent JAMAIS (progression des élèves).
// Ordre des scripts : epreuves.js, catalogue.js, questions-*.js, traces-*.js, coffre.js, puis diosl-anime.js, linouche-anime.js,
// compagnons-anime.js, decors.js et ce fichier.
// Les décors (une pièce par palier) sont dessinés dans decors.js, leurs couleurs dans histoire.css.
// Tests : window.__histoire.reussir("P1-3"), .etat(), .zero()
// =====================================================================
(() => {
  const CLE = "histoire";
  const SEUIL = 3;                       // bonnes réponses sur 5 pour réussir une case
  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const attendre = ms => new Promise(r => setTimeout(r, calme() ? 0 : ms));

  // ---------- Les chemins : un par épreuve, chacun en paliers ----------
  // q : série de QCM (theme, n = numéro de la série) ; a : niveau de l'Atelier ; b : case de fin de palier (5 questions plus dures)
  // decor : la pièce du palier (dessins dans decors.js, couleurs dans histoire.css, classe .decor-…)
  const CHEMINS = {};
  CHEMINS.U5 = [
    { nom: "La salle d'examen", decor: "examen", themes: ["Examen préliminaire", "Réfraction"], cases: [
      { q: "Examen préliminaire", n: 1 }, { q: "Examen préliminaire", n: 2 }, { a: "U5-7" },
      { q: "Réfraction", n: 1 }, { a: "U5-8" }, { q: "Réfraction", n: 2 }, { b: true }] },
    { nom: "Le couple oculaire", decor: "couple", themes: ["Masquage et phories", "Worth", "Vision binoculaire"], cases: [
      { q: "Masquage et phories", n: 1 }, { a: "U5-5" }, { q: "Worth", n: 1 }, { a: "U5-6" },
      { q: "Masquage et phories", n: 2 }, { q: "Vision binoculaire", n: 1 }, { b: true }] },
    { nom: "Lentilles et anisométropie", decor: "lentilles", themes: ["Lentilles", "Anisométropie"], cases: [
      { q: "Lentilles", n: 1 }, { a: "U5-9" }, { q: "Anisométropie", n: 1 }, { a: "U5-10" },
      { q: "Lentilles", n: 2 }, { a: "U5-11" }, { b: true }] },
    { nom: "Le fond d'œil", decor: "fond", themes: ["Pathologie"], cases: [
      { q: "Pathologie", n: 1 }, { q: "Pathologie", n: 2 }, { q: "Pathologie", n: 3 }, { q: "Pathologie", n: 4 }, { b: true }] }
  ];
  // Économie-gestion : pas de niveau d'Atelier, des séries de questions seulement
  CHEMINS.U3 = [
    { nom: "La boutique", decor: "boutique", themes: ["Marché et zone de chalandise", "Mercatique et communication"], cases: [
      { q: "Marché et zone de chalandise", n: 1 }, { q: "Mercatique et communication", n: 1 }, { q: "Marché et zone de chalandise", n: 2 },
      { q: "Mercatique et communication", n: 2 }, { q: "Mercatique et communication", n: 3 }, { b: true }] },
    { nom: "Les prix et les marges", decor: "caisse", themes: ["Prix et marges", "Seuil de rentabilité"], cases: [
      { q: "Prix et marges", n: 1 }, { q: "Prix et marges", n: 2 }, { q: "Seuil de rentabilité", n: 1 },
      { q: "Prix et marges", n: 3 }, { q: "Seuil de rentabilité", n: 2 }, { q: "Seuil de rentabilité", n: 3 }, { b: true }] },
    { nom: "Les comptes du magasin", decor: "gerant", themes: ["Analyse financière", "Investissement et financement"], cases: [
      { q: "Analyse financière", n: 1 }, { q: "Analyse financière", n: 2 }, { q: "Investissement et financement", n: 1 },
      { q: "Analyse financière", n: 3 }, { q: "Investissement et financement", n: 2 }, { q: "Investissement et financement", n: 3 }, { b: true }] },
    { nom: "Le droit", decor: "droit", themes: ["Droit du travail", "Droit des entreprises", "Réglementation de l'opticien"], cases: [
      { q: "Droit du travail", n: 1 }, { q: "Droit des entreprises", n: 1 }, { q: "Réglementation de l'opticien", n: 1 },
      { q: "Droit du travail", n: 2 }, { q: "Droit des entreprises", n: 2 }, { q: "Réglementation de l'opticien", n: 2 }, { b: true }] }
  ];
  // OGP. Les cases de l'Atelier suivent l'ordre de leur chapitre (traces.js n'ouvre un niveau que si le précédent du
  // même chapitre est réussi) : U42-1 à 4 (Lentille mince), U42-10 (Loupe), U42-11 (Doublets), U42-13 et 14 (Lunettes),
  // U42-15 et 16 (Champs).
  CHEMINS.U42 = [
    { nom: "Les lentilles minces", decor: "tp", themes: ["Conjugaison"], cases: [
      { q: "Conjugaison", n: 1 }, { a: "U42-1" }, { a: "U42-2" }, { q: "Conjugaison", n: 2 },
      { a: "U42-3" }, { a: "U42-4" }, { q: "Conjugaison", n: 3 }, { b: true }] },
    { nom: "Loupes, lunettes et doublets", decor: "instruments", themes: ["Loupe et microscope", "Lunettes afocales", "Doublets et achromatisme"], cases: [
      { q: "Loupe et microscope", n: 1 }, { a: "U42-10" }, { q: "Doublets et achromatisme", n: 1 }, { a: "U42-11" },
      { q: "Lunettes afocales", n: 1 }, { a: "U42-13" }, { a: "U42-14" }, { b: true }] },
    { nom: "Champs et ouverture", decor: "champs", themes: ["Champs et diaphragmes", "Ouverture et résolution"], cases: [
      { q: "Champs et diaphragmes", n: 1 }, { a: "U42-15" }, { q: "Ouverture et résolution", n: 1 }, { a: "U42-16" },
      { q: "Champs et diaphragmes", n: 2 }, { q: "Ouverture et résolution", n: 2 }, { b: true }] },
    { nom: "La lumière", decor: "lumiere", themes: ["Transmission et antireflet", "Interférences et réseaux", "Polarisation", "Photométrie"], cases: [
      { q: "Transmission et antireflet", n: 1 }, { q: "Interférences et réseaux", n: 1 }, { q: "Polarisation", n: 1 },
      { q: "Photométrie", n: 1 }, { q: "Interférences et réseaux", n: 2 }, { q: "Photométrie", n: 2 }, { b: true }] }
  ];
  // ETSO. Même règle pour l'Atelier : U43-1, 2, 3 (Chaîne des images), U43-6 (Champs), U43-10 et 11 (Instrument et œil),
  // U43-20, 21, 22 (Mécanique), chacun après le précédent de son chapitre.
  CHEMINS.U43 = [
    { nom: "La chaîne des images", decor: "chaine", themes: ["Chaîne des conjugués", "Vergences et focales"], cases: [
      { q: "Chaîne des conjugués", n: 1 }, { a: "U43-1" }, { q: "Vergences et focales", n: 1 }, { a: "U43-2" },
      { q: "Chaîne des conjugués", n: 2 }, { a: "U43-3" }, { q: "Chaîne des conjugués", n: 3 }, { b: true }] },
    { nom: "L'instrument et l'œil", decor: "regard", themes: ["Œil et instrument", "Étude des champs", "Grossissement et photo"], cases: [
      { q: "Œil et instrument", n: 1 }, { a: "U43-10" }, { q: "Étude des champs", n: 1 }, { a: "U43-6" },
      { q: "Grossissement et photo", n: 1 }, { a: "U43-11" }, { q: "Étude des champs", n: 2 }, { b: true }] },
    { nom: "La mécanique", decor: "meca", themes: ["Liaisons mécaniques", "Mécanismes de réglage"], cases: [
      { q: "Liaisons mécaniques", n: 1 }, { a: "U43-20" }, { q: "Mécanismes de réglage", n: 1 }, { a: "U43-21" },
      { q: "Liaisons mécaniques", n: 2 }, { a: "U43-22" }, { q: "Mécanismes de réglage", n: 2 }, { b: true }] },
    { nom: "Les appareils de l'opticien", decor: "appareils", themes: ["Œil astigmate", "Skiascopie", "Frontofocomètre", "Aberrations"], cases: [
      { q: "Œil astigmate", n: 1 }, { q: "Skiascopie", n: 1 }, { q: "Frontofocomètre", n: 1 },
      { q: "Aberrations", n: 1 }, { q: "Skiascopie", n: 2 }, { q: "Frontofocomètre", n: 2 }, { b: true }] }
  ];
  // Maths : pas de niveau d'Atelier
  CHEMINS.U41 = [
    { nom: "Suites et fonctions", decor: "classe", themes: ["Suites", "Fonctions", "Division harmonique"], cases: [
      { q: "Suites", n: 1 }, { q: "Fonctions", n: 1 }, { q: "Division harmonique", n: 1 },
      { q: "Suites", n: 2 }, { q: "Fonctions", n: 2 }, { q: "Division harmonique", n: 2 }, { b: true }] },
    { nom: "Intégrales et équations différentielles", decor: "integrales", themes: ["Calcul intégral", "Équations différentielles"], cases: [
      { q: "Calcul intégral", n: 1 }, { q: "Équations différentielles", n: 1 }, { q: "Calcul intégral", n: 2 },
      { q: "Équations différentielles", n: 2 }, { q: "Calcul intégral", n: 3 }, { q: "Équations différentielles", n: 3 }, { b: true }] },
    { nom: "Statistique et probabilités", decor: "stats", themes: ["Statistique", "Probabilités"], cases: [
      { q: "Statistique", n: 1 }, { q: "Probabilités", n: 1 }, { q: "Statistique", n: 2 },
      { q: "Probabilités", n: 2 }, { q: "Statistique", n: 3 }, { q: "Probabilités", n: 3 }, { b: true }] },
    { nom: "Lois, estimation et tests", decor: "lois", themes: ["Lois de probabilité", "Estimation et tests"], cases: [
      { q: "Lois de probabilité", n: 1 }, { q: "Estimation et tests", n: 1 }, { q: "Lois de probabilité", n: 2 },
      { q: "Estimation et tests", n: 2 }, { q: "Lois de probabilité", n: 3 }, { q: "Estimation et tests", n: 3 }, { b: true }] }
  ];
  // L'épreuve montrée : celle de l'adresse (#U3), U5 sinon. On en change SANS recharger la page (changerMatiere, plus bas).
  let EP, PALIERS, NOM_EP, CASES;
  function charger(code) {
    EP = CHEMINS[code] ? code : "U5";
    try { sessionStorage.setItem("chemin-matiere", EP); } catch (e) {}
    PALIERS = CHEMINS[EP];
    NOM_EP = ((typeof EPREUVES !== "undefined" ? EPREUVES : []).find(x => x.code === EP) || {}).nom || EP;
    // Chaque case reçoit son id (« P2-4 »), son palier et son rang dans tout le chemin
    CASES = [];
    PALIERS.forEach((p, ip) => p.cases.forEach((c, i) => {
      c.id = (EP === "U5" ? "" : EP + "-") + "P" + (ip + 1) + "-" + (i + 1); c.palier = ip; c.rang = CASES.length; c.i = i; CASES.push(c);
    }));
  }
  // Sans matière dans l'adresse (lien « Histoire » du menu) : celle de la case qu'on vient de jouer, sinon la dernière
  // regardée dans cet onglet, U5 sinon. (20 déc. 2026 : après une case d'une autre matière, un détour par l'Atelier puis
  // le menu rouvrait la Vision et le score de la case était perdu.)
  function matiereDeDepart() {
    const h = location.hash.slice(1);
    if (CHEMINS[h]) return h;
    let m = null;
    try {
      const lance = sessionStorage.getItem("chemin-lance");
      m = lance ? (/^(U\d{1,2})-P/.exec(lance) || [null, "U5"])[1] : sessionStorage.getItem("chemin-matiere");
    } catch (e) {}
    if (!CHEMINS[m]) return "U5";
    if (m !== "U5") try { history.replaceState(null, "", location.pathname + location.search + "#" + m); } catch (e) {}
    return m;
  }
  charger(matiereDeDepart());

  // ---------- Les questions ----------
  const RANG_DIFF = { facile: 0, moyen: 1, difficile: 2 };
  // les questions ordinaires du site (QCM, calcul à taper, calcul posé), toujours dans le même ordre : facile d'abord.
  // Pas les rédactions libres d'Éco (trop longues pour une case de 5 questions).
  const qcmDuTheme = t => Catalogue.ordinaires(EP, t).filter(q => q.type !== "trace" && q.type !== "redaction")
    .sort((a, b) => (RANG_DIFF[a.difficulte] - RANG_DIFF[b.difficulte]) || a.id.localeCompare(b.id));
  const melange = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function questionsDeLaCase(c) {
    if (c.b) {
      const toutes = PALIERS[c.palier].themes.flatMap(qcmDuTheme);
      const dures = toutes.filter(q => q.difficulte !== "facile");
      return melange(dures.length >= 5 ? dures : toutes).slice(0, 5);
    }
    const l = qcmDuTheme(c.q);
    const debut = ((c.n - 1) * 5) % Math.max(1, l.length);
    const serie = l.slice(debut, debut + 5);
    return serie.length >= 5 ? serie : serie.concat(l.slice(0, 5 - serie.length));
  }
  const niveau = id => TRACES.find(n => n.id === id);

  // ---------- La progression ----------
  function lire() {
    try { const e = JSON.parse(localStorage.getItem(CLE) || "{}"); return { scores: e.scores || {}, vus: e.vus || [] }; }
    catch (e) { return { scores: {}, vus: [] }; }
  }
  // Chaque écriture prévient compte.js : la progression part dans le compte au prochain envoi
  function ecrire(e) {
    try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) {}
    try { window.dispatchEvent(new Event("progression-modifiee")); } catch (x) {}
  }
  function etoiles(id) {
    try { const v = JSON.parse(localStorage.getItem("traces") || "{}")[id]; return v >= 1 && v <= 3 ? Math.floor(v) : 0; }
    catch (e) { return 0; }
  }
  const estFaite = (c, e) => c.a ? etoiles(c.a) > 0 : (e.scores[c.id] || 0) >= SEUIL;
  const premiereAFaire = e => CASES.find(c => !estFaite(c, e)) || null;
  // Là où le personnage en est resté : la première case pas encore fêtée. Une case gagnée ailleurs (un niveau de l'Atelier,
  // par exemple) est déjà « faite » au retour : il part quand même de cette case et saute à la suivante sous les yeux de l'élève.
  const caseDuPerso = e => CASES.find(c => !(estFaite(c, e) && e.vus.includes(c.id))) || CASES[CASES.length - 1];
  // Un palier est ouvert si tous les paliers d'avant sont finis
  const palierOuvert = (ip, e) => CASES.filter(c => c.palier < ip).every(c => estFaite(c, e));
  // Une case se joue si c'est la prochaine, ou si elle est déjà faite
  const jouable = (c, e) => estFaite(c, e) || c === premiereAFaire(e);

  const titreCase = c => c.b ? "Fin du palier" : c.a ? (niveau(c.a) || {}).titre || "Atelier" : c.q;
  const detailCase = c => c.b ? "5 questions plus difficiles du palier" : c.a ? "Niveau de l'Atelier des tracés" : "Série " + c.n + " · 5 questions";

  // ---------- Les décors : chaque palier est une pièce (sol, mur du fond avec sa porte, meubles). Dessins dans decors.js ----------
  const DECORS = window.DECORS_HISTOIRE || {};

  // ---------- Le chemin ----------
  const carte = document.getElementById("carte");
  const barre = document.getElementById("barre");
  const fenetre = document.getElementById("fenetre");
  const annonce = document.getElementById("annonce");
  const annoncer = t => { if (annonce) annonce.textContent = t; };
  const PAS = 100, HAUT_PALIER = 196, BAS_PALIER = 170, MUR = 124, ARC = 46;
  // PAS : l'écart entre deux cases (118 jusqu'au 20 déc. 2026 ; raccourci à la demande de David : des sauts plus courts).
  // Les meubles ont été dessinés et placés pour 118 : ils rapetissent d'autant (MEUBLES), sinon ils touchent les cases.
  const MEUBLES = 0.82;
  let selection = null;          // la case montrée dans la barre du bas
  let perso = null, pantin = null, persoCase = null;
  let anime = false;

  // L'icône d'une case : celle de son thème (QCM), de l'Atelier, la clé (fin de palier) ou la coupe (fin du chemin).
  // Dessins dans decors.js ; un thème sans icône garde son numéro.
  const ICONES = window.ICONES_HISTOIRE || { themes: {} };
  function icone(c) {
    if (c.b) return (c.palier === PALIERS.length - 1 ? ICONES.coupe : ICONES.cle) || "";
    if (c.a) return ICONES.atelier || "";
    return ICONES.themes[c.q] || '<span class="num">' + c.numero + "</span>";
  }
  const etoilesHTML = n => '<span class="etoiles-case" aria-hidden="true">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? "pleine" : "") + '"></i>').join("") + "</span>";

  // Le chemin se lit DE BAS EN HAUT : le palier 1 est en bas de la page, on monte de case en case.
  // Dans une bande : le titre du palier en bas à gauche, la 1re case juste au-dessus, la case de fin en haut au milieu.
  // La route sort de la bande par le haut (au milieu) et entre dans la bande suivante par le bas (au milieu) : elle est continue.
  // Le sol : des lames de parquet, à la couleur de la pièce
  const solSVG = ip => '<svg class="sol" aria-hidden="true"><defs><pattern id="lames-' + ip + '" width="150" height="280" patternUnits="userSpaceOnUse">' +
    '<rect width="2" height="280"/><rect x="50" width="2" height="280"/><rect x="100" width="2" height="280"/>' +
    '<rect y="70" width="50" height="2"/><rect x="50" y="210" width="50" height="2"/><rect x="100" y="130" width="50" height="2"/></pattern></defs>' +
    '<rect width="100%" height="100%" fill="url(#lames-' + ip + ')"/></svg>';
  // Le mur du fond, vu de face : il est percé d'une porte en arche, au milieu, par où passe le chemin (sauf au dernier palier)
  const arche = (cx, r, haut, bas) => "M" + (cx - r) + " " + bas + " V" + (haut + r) + " a" + r + " " + r + " 0 0 1 " + (2 * r) + " 0 V" + bas + " Z";
  function murSVG(W, dernier) {
    const cx = W / 2, c = ARC + 9;
    const trou = dernier ? "" : arche(cx, ARC, 16, MUR), cadre = dernier ? "" : arche(cx, c, 7, MUR);
    return '<svg width="' + W + '" height="' + (MUR + 12) + '">' +
      (dernier ? '<rect y="' + MUR + '" width="' + W + '" height="10" class="ombre-mur"/>'
        : '<rect y="' + MUR + '" width="' + (cx - ARC) + '" height="10" class="ombre-mur"/><rect x="' + (cx + ARC) + '" y="' + MUR + '" width="' + (W - cx - ARC) + '" height="10" class="ombre-mur"/>') +
      '<path fill-rule="evenodd" d="M0 0 H' + W + " V" + MUR + " H0 Z " + trou + '" class="face-mur"/><rect width="' + W + '" height="7" class="haut-mur"/>' +
      '<path fill-rule="evenodd" d="M0 ' + (MUR - 10) + " H" + W + " V" + MUR + " H0 Z " + cadre + '" class="plinthe"/>' +
      (dernier ? "" : '<path fill-rule="evenodd" d="' + cadre + " " + trou + '" class="cadre-porte"/>') + "</svg>";
  }
  // La porte du palier suivant : deux battants et, tant qu'elle est fermée, un cadenas. Ouverte, ses battants restent rabattus
  // contre les montants de l'arche. Le personnage l'ouvre lui-même en arrivant devant (ouvrirPorte, plus bas).
  function porteSVG(W, ouverte) {
    const h = MUR - 16, r = ARC, l = 2 * r;
    return '<svg class="porte' + (ouverte ? " ouverte" : "") + '" aria-hidden="true" style="left:' + (W / 2 - r) + 'px;top:16px" width="' + l + '" height="' + h + '" viewBox="0 0 ' + l + " " + h + '">' +
      '<g class="vantail gauche"><path d="M0 ' + h + " V" + r + " A" + r + " " + r + " 0 0 1 " + r + " 0 V" + h + ' Z" class="battant"/><rect x="' + (r - 1.5) + '" width="1.500" height="' + h + '" class="joint-porte"/></g>' +
      '<g class="vantail droit"><path d="M' + r + " 0 A" + r + " " + r + " 0 0 1 " + l + " " + r + " V" + h + " H" + r + ' Z" class="battant"/><rect x="' + r + '" width="1.500" height="' + h + '" class="joint-porte"/></g>' +
      (ouverte ? "" : '<g class="cadenas"><circle cx="' + r + '" cy="' + (h - 52) + '" r="8.250" class="anse-cadenas"/>' +
        '<rect x="' + (r - 15) + '" y="' + (h - 54) + '" width="30" height="24" rx="6" class="anse"/><circle cx="' + r + '" cy="' + (h - 42) + '" r="3.500" class="joint-porte"/></g>') + "</svg>";
  }
  // Les paliers dont la porte vient d'être gagnée mais pas encore ouverte : on les dessine encore fermés (celebrer)
  let retenus = new Set();
  const ouvertVu = (ip, e) => palierOuvert(ip, e) && !retenus.has(ip);
  let etapes = [];               // les points de passage du personnage, dans l'ordre du chemin (coordonnées du plateau)
  const courbe = (a, b) => "M" + a[0] + " " + a[1] + " C" + a[0] + " " + (a[1] - PAS / 2) + " " + b[0] + " " + (b[1] + PAS / 2) + " " + b[0] + " " + b[1];
  function dessiner() {
    const e = lire();
    const W = carte.clientWidth;
    const A = Math.min(90, W * 0.2);          // écart du chemin de chaque côté du milieu (chemins raccourcis le 20 déc. 2026 : sauts plus courts)
    carte.innerHTML = "";
    let numero = 0;
    const bandes = [];
    PALIERS.forEach((p, ip) => {
      const bande = document.createElement("section");
      bande.className = "palier decor-" + p.decor + (ouvertVu(ip, e) ? "" : " ferme");
      const dernier = ip === PALIERS.length - 1;
      bande.dataset.palier = ip;
      const h = BAS_PALIER + (p.cases.length - 1) * PAS + HAUT_PALIER;
      bande.style.height = h + "px";
      const faites = p.cases.filter(c => estFaite(c, e)).length;
      bande.innerHTML =
        '<div class="flou">' + solSVG(ip) + '<svg class="route" aria-hidden="true"></svg><div class="mur" aria-hidden="true">' + murSVG(W, dernier) + '</div>' +
          '<div class="meubles" aria-hidden="true"></div><div class="cases"></div>' + (dernier ? "" : porteSVG(W, ouvertVu(ip + 1, e))) + '</div>' +
        '<div class="lueurs" aria-hidden="true"></div>' +
        '<div class="tete-palier"><h2>' + p.nom + '</h2><span class="num-palier">' +
          (ouvertVu(ip, e) ? "Palier " + (ip + 1) + " · " + faites + " / " + p.cases.length : "Finis « " + PALIERS[ip - 1].nom + " » pour ouvrir la porte.") + "</span></div>";
      carte.append(bande);                        // rangé 1 → 4 dans la page (ordre du clavier) ; le CSS (column-reverse) pose le suivant AU-DESSUS
      bandes.push(bande);
      // le décor de la pièce : ce qui est accroché au mur du fond, puis les meubles posés à côté du chemin
      const decor = DECORS[p.decor] || {};
      const k = MEUBLES * Math.max(0.74, Math.min(1.3, W / 430));     // taille des meubles : ils suivent la largeur de l'écran
      const zoneMur = bande.querySelector(".mur");
      (decor.mur || []).forEach(d => {
        const el = document.createElement("div");
        el.className = "decor";
        const l = Math.round(d.l * Math.min(k / MEUBLES, 1.15));
        el.style.cssText = "left:" + Math.round(d.x * W - l / 2) + "px;top:" + (d.haut || 14) + "px;width:" + l + "px";
        el.innerHTML = d.svg;
        zoneMur.appendChild(el);
      });
      const zoneMeubles = bande.querySelector(".meubles"), zoneLueurs = bande.querySelector(".lueurs");
      (decor.meubles || []).forEach(d => {
        const l = Math.round(d.l * k);
        const gauche = Math.max(10, Math.min(W - l - 10, W / 2 + d.cote * W * 0.3 - l / 2));
        const style = "left:" + Math.round(gauche) + "px;bottom:" + Math.round(BAS_PALIER + d.rang * PAS - 30) + "px;width:" + l + "px";
        const el = document.createElement("div");
        el.className = "decor"; el.style.cssText = style; el.innerHTML = d.svg;
        zoneMeubles.appendChild(el);
        if (d.nuit) { const n = document.createElement("div"); n.className = "decor"; n.style.cssText = style; n.innerHTML = d.nuit; zoneLueurs.appendChild(n); }
      });
      const pts = [];
      if (ip > 0) pts.push([W / 2, h]);           // entrée par le bas
      const zone = bande.querySelector(".cases");
      p.cases.forEach((c, i) => {
        numero += c.b ? 0 : 1; c.numero = numero;
        const x = c.b ? W / 2 : W / 2 + A * Math.sin(i * 1.05 + 0.9 + ip * 0.35);
        const y = h - BAS_PALIER - i * PAS;
        c.x = x; c.y = y; c.bande = bande;
        pts.push([x, y]);
        const fait = estFaite(c, e), actuel = c === premiereAFaire(e);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "case" + (c.b ? " fin" : c.a ? " atelier" : " qcm") + (fait ? " faite" : actuel ? " actuelle" : jouable(c, e) ? "" : " fermee");
        b.dataset.id = c.id;
        b.style.left = x + "px"; b.style.top = y + "px";
        const bilan = c.a ? ", " + etoiles(c.a) + (etoiles(c.a) > 1 ? " étoiles" : " étoile") + " sur 3" : fait && !c.b ? ", meilleur score " + (e.scores[c.id] || 0) + " sur 5" : "";
        b.setAttribute("aria-label", titreCase(c) + ", " + detailCase(c) + (fait ? ", faite" + bilan : actuel ? ", à jouer" : ", pas encore ouverte"));
        if (!fait && !actuel && !jouable(c, e)) b.setAttribute("aria-disabled", "true");
        // la plateforme (son dessus porte l'icône), la coche d'une case faite, les étoiles d'un niveau de l'Atelier
        // la case de fin : l'étui épique du palier (etuis.js), à gagner, à ouvrir ou déjà ouvert (il a sa propre coche)
        const etui = c.b && window.Etuis ? etuiDuPalier(ip) : "";
        b.innerHTML = '<span class="jeton">' + (etui ? "" : icone(c)) + "</span>" + (etui ? '<span class="etui-palier"></span>' : fait ? '<span class="coche-case">' + (ICONES.coche || "") + "</span>" : "") +
          (c.a ? etoilesHTML(etoiles(c.a)) : "");
        if (etui) { b.dataset.etuiPalier = etui; b.dataset.nom = b.getAttribute("aria-label"); peindreEtui(b); }
        b.addEventListener("click", () => {
          const quel = etui && Etuis.etat(etui);
          if (quel === "pret") { Etuis.ouvrir([etui], { depuis: b }); return; }
          if (quel === "a-gagner") Etuis.bouger(b, "secoue");
          choisir(c);
        });
        zone.appendChild(b);
      });
      if (ip < PALIERS.length - 1) pts.push([W / 2, 0]);   // sortie par le haut
      // la route, dorée jusqu'à la dernière case faite (et jusqu'au bord si tout le palier est fait)
      const route = bande.querySelector(".route");
      route.setAttribute("width", W); route.setAttribute("height", h);
      const morceaux = pts.slice(1).map((pt, i) => courbe(pts[i], pt));
      const premiere = ip > 0 ? 1 : 0;                       // rang de la 1re case dans pts
      const nonFaite = p.cases.findIndex(c => !estFaite(c, e));
      const nOr = nonFaite < 0 ? morceaux.length : (palierOuvert(ip, e) ? premiere + nonFaite : 0);
      route.innerHTML = '<path d="' + morceaux.join(" ") + '" class="route-fond"/>' + (nOr > 0 ? '<path d="' + morceaux.slice(0, nOr).join(" ") + '" class="route-or"/>' : "");
      bande._pts = pts; bande._premiere = premiere;
    });
    // Les points de passage, en coordonnées du plateau (les bandes sont posées maintenant)
    etapes = [];
    bandes.forEach((bande, ip) => bande._pts.forEach((pt, k) => {
      const c = PALIERS[ip].cases[k - bande._premiere];
      if (k === 0 && ip > 0) return;                         // l'entrée par le bas = la sortie de la bande d'en dessous
      const laCase = c && k >= bande._premiere ? c : null;
      etapes.push({ x: pt[0], y: bande.offsetTop + pt[1], c: laCase, porte: laCase ? null : ip });   // sans case : le haut de la bande, derrière la porte
    }));
    placerPerso(persoCase || caseDuPerso(e), false);
    if (!selection || !jouable(selection, e)) selection = premiereAFaire(e) || CASES[CASES.length - 1];
    majBarre();
  }

  // L'étui épique au bout d'un palier (etuis.js), posé sur la case de fin
  const etuiDuPalier = ip => "palier/" + EP + "-" + (ip + 1);
  function peindreEtui(b) {
    const id = b.dataset.etuiPalier, quel = Etuis.etat(id);
    b.querySelector(".etui-palier").innerHTML = Etuis.icone(Etuis.infos(id).rang, quel);
    b.setAttribute("aria-label", b.dataset.nom + ". " + Etuis.nomDe(id, quel));
  }
  document.addEventListener("etuis-changes", () => carte.querySelectorAll("[data-etui-palier]").forEach(peindreEtui));

  // ---------- Le personnage (le compagnon choisi dans le profil, DioSL sinon) ----------
  function idCompagnon() {
    try { return (JSON.parse(localStorage.getItem("profil") || "{}") || {}).avatar || null; } catch (e) { return null; }
  }
  function creerPerso() {
    perso = document.createElement("div");
    perso.className = "perso";
    perso.setAttribute("aria-hidden", "true");
    // son ombre est à nous (celle du dessin est cachée, histoire.css) : elle reste au sol quand il saute
    // la bulle « Jouer » : au-dessus de sa tête quand il attend sur une case à jouer (bulle, plus bas)
    perso.innerHTML = '<span class="ombre-perso"></span><span class="bulle-jouer" hidden>Jouer</span><div class="pas-perso"></div>';
    carte.appendChild(perso);
    const qui = idCompagnon(), hote = perso.lastChild;
    try {
      if (qui === "renarde" && window.Linouche) pantin = Linouche.creer(hote, {});
      else if (qui && window.Compagnons && Compagnons.existe(qui)) pantin = Compagnons.creer(qui, hote, {});
      else pantin = DioSL.creer(hote, {});
    } catch (e) { pantin = null; }
    // notre ombre prend la taille et la place de celle du dessin (viewBox du pantin : 260 de large, bas à 350)
    try {
      const o = hote.querySelector(".ombre"), n = k => parseFloat(o.getAttribute(k));
      if (o) { perso.style.setProperty("--ol", 2 * n("rx") / 260); perso.style.setProperty("--oh", 2 * n("ry") / 260); perso.style.setProperty("--ob", (350 - n("cy") - n("ry")) / 260); }
    } catch (e) {}
    // ses jambes et ses pieds (les deux premiers rectangles et ovales du dessin) : repérés pour qu'il plie les genoux (plier)
    try {
      const corps = hote.querySelector('[data-p="pose"]'), de = nom => [...corps.children].filter(n => n.tagName.toLowerCase() === nom).slice(0, 2);
      // DioSL (22 déc. 2026) et Linouche marquent les leurs (class « jambe » et « pied ») : leurs pieds sont faits de plusieurs formes
      const marques = c => [...corps.children].filter(n => n.classList.contains(c)), choix = (c, nom) => (marques(c).length === 2 ? marques(c) : de(nom));
      const jambes = choix("jambe", "rect"), pieds = choix("pied", "ellipse");
      if (jambes.length === 2 && pieds.length === 2) {
        jambes.forEach((n, i) => { n.classList.add("jambe-perso"); n.style.setProperty("--sens", i ? 1 : -1); });
        pieds.forEach((n, i) => { n.classList.add("pied-perso"); n.style.setProperty("--sens", i ? 1 : -1); });
        perso.style.setProperty("--plie", (0.3 * parseFloat(jambes[0].getAttribute("height"))).toFixed(1) + "px");
      }
    } catch (e) {}
    // Il cache la plateforme où il se tient : le toucher, lui ou sa bulle, c'est toucher la plateforme (David, 22 déc. 2026)
    perso.addEventListener("click", () => { if (!anime && persoCase) choisir(persoCase); });
  }
  function centre(c) { return { x: c.x, y: c.bande.offsetTop + c.y }; }
  function poser(x, y) { perso.style.transform = "translate(" + x + "px," + y + "px)"; }
  // Son corps (écrasé, étiré, penché, soulevé de dy) et son ombre au sol ; sans réglage : au repos
  function pose(dy, sx, sy, rot, op) {
    const h = perso.lastChild;
    h.style.transform = dy == null ? "" : "translateY(" + dy + "px) rotate(" + (rot || 0) + "deg) scale(" + sx + "," + sy + ")";
    h.style.opacity = op == null || op >= 1 ? "" : op;
  }
  // Il PLIE LES GENOUX : k de 0 (debout) à 1 (accroupi). Son corps descend sur ses pieds, ses genoux s'écartent (histoire.css, --pli)
  function plier(k) { perso.style.setProperty("--pli", k ? k.toFixed(3) : 0); }
  function poseOmbre(k, op) {
    const o = perso.firstChild;
    o.style.transform = k == null ? "" : "scale(" + k + ")";
    o.style.opacity = op == null ? "" : op;
  }
  function placerPerso(c, garder) {
    if (!perso) creerPerso();
    else if (!perso.isConnected) carte.appendChild(perso);
    persoCase = c;
    const p = centre(c);
    poser(p.x, p.y);
    pose(); poseOmbre(); plier(0);
    if (!garder) perso.classList.toggle("sur-fin", !!c.b);
    occuper(c);
  }
  // La plateforme où il se tient change de couleur (turquoise : « tu es ici ») et ne montre pas son icône (ses pieds seraient
  // dessus) ; elle reprend sa couleur et son icône dès qu'il s'en va
  function occuper(c) { carte.querySelectorAll(".case").forEach(b => b.classList.toggle("occupee", !!c && b.dataset.id === c.id)); bulle(c); }
  // Cachée pendant qu'il marche et pendant la fête d'une case ; rien non plus sur une case déjà faite (tout le chemin est fini)
  function bulle(c) { perso.querySelector(".bulle-jouer").hidden = anime || !c || estFaite(c, lire()); }
  // La caméra suit doucement le personnage pendant qu'il avance : elle le ramène vers le milieu de l'écran.
  // Réglée sur le temps écoulé, pas sur le nombre d'images : même allure sur un écran rapide ou un téléphone lent.
  let dernierSuivi = 0;
  const ecartCamera = y => carte.getBoundingClientRect().top + y - innerHeight * 0.5;
  function suivre(y) {
    const t = performance.now(), dt = t - dernierSuivi > 200 ? 16.7 : t - dernierSuivi;
    dernierSuivi = t;
    const ecart = ecartCamera(y);
    if (Math.abs(ecart) > innerHeight * 0.12) window.scrollTo(0, scrollY + ecart * (1 - Math.pow(0.92, dt / 16.7)));
  }
  // À l'arrivée, si elle est encore loin, elle finit de le rejoindre
  function recentrer(y) {
    const ecart = ecartCamera(y);
    if (Math.abs(ecart) > innerHeight * 0.14) window.scrollTo({ top: scrollY + ecart, behavior: "smooth" });
  }
  // Une animation image par image : f(u), u de 0 à 1. Un minuteur de secours la termine si l'onglet est caché.
  function trame(duree, f) {
    return new Promise(fin => {
      const t0 = performance.now();
      let fini = false;
      const finir = () => { if (fini) return; fini = true; clearTimeout(secours); f(1); fin(); };
      const secours = setTimeout(finir, duree + 600);
      const pas = now => {
        if (fini) return;
        const u = Math.max(0, Math.min(1, (now - t0) / duree));
        if (u >= 1) finir(); else { f(u); requestAnimationFrame(pas); }
      };
      requestAnimationFrame(pas);
    });
  }
  const doux = u => 1 - (1 - u) * (1 - u);
  // La plateforme s'enfonce sous son poids puis remonte, et un peu de poussière part des deux côtés
  function appuyer(c) {
    const b = c && carte.querySelector('.case[data-id="' + c.id + '"]');
    if (!b) return;
    b.classList.remove("atterri"); void b.offsetWidth; b.classList.add("atterri");
  }
  function poussiere(pt) {
    const s = document.createElement("span");
    s.className = "poussiere"; s.setAttribute("aria-hidden", "true");
    s.style.left = pt.x + "px"; s.style.top = pt.y + "px";
    carte.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
  // UN SAUT d'un point à un autre : il plie les genoux, s'élance en se détendant (son ombre reste au sol et rétrécit), retombe
  // en pliant les genoux pour amortir, puis se redresse. La case qu'il quitte reprend sa couleur quand ses pieds la lâchent ;
  // celle où il retombe (o.c) prend la sienne à l'instant où il la touche. o.fondu : « sort » (il disparaît dans l'embrasure
  // d'une porte) ou « entre » (il ressort de l'autre côté du mur).
  async function sauter(a, b, o) {
    o = o || {};
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const haut = Math.min(50, 24 + d * 0.17), duree = Math.min(540, 300 + d * 1.05);
    const penche = Math.max(-7, Math.min(7, (b.x - a.x) / 14));
    if (o.fondu !== "entre") {
      // l'appel : il s'accroupit, penché du côté où il va, et tient la pose un court instant
      await trame(240, u => { const p = doux(u); plier(p); pose(0, 1 + 0.04 * p, 1 - 0.05 * p, penche * 0.35 * p); poseOmbre(1 + 0.06 * p, 1); });
      await attendre(60);
      occuper(null);
    }
    await trame(duree, u => {
      const arc = 4 * u * (1 - u);
      const y = a.y + (b.y - a.y) * u;
      poser(a.x + (b.x - a.x) * u, y);
      // ses jambes se détendent d'un coup au décollage, se replient un peu en l'air, se tendent vers le sol avant de retomber
      plier(u < 0.14 ? 1 - doux(u / 0.14) : 0.3 * Math.sin(Math.PI * (u - 0.14) / 0.86));
      // étiré au décollage et juste avant de retomber, rond en haut du saut ; plus petit et effacé s'il passe la porte
      const etire = 0.12 * (1 - arc);
      const k = o.fondu === "sort" ? 1 - 0.22 * u : o.fondu === "entre" ? 0.78 + 0.22 * doux(u) : 1;
      const op = o.fondu === "sort" ? Math.min(1, (1 - u) / 0.5) : o.fondu === "entre" ? Math.min(1, u / 0.3) : 1;
      pose(-haut * arc, k * (1 - etire * 0.6), k * (1 + etire), penche * (1 - 2 * u), op);
      poseOmbre((1 - 0.42 * arc) * k, (1 - 0.45 * arc) * op);
      suivre(y);
    });
    if (o.fondu === "sort") { plier(0); return; }
    occuper(o.c); appuyer(o.c); poussiere(b);
    window.Sons?.pas?.();                         // le petit choc du pas (sons.js : muet tant que la page n'a pas été touchée)
    // il amortit : les genoux plient vite, la plateforme s'enfonce avec lui, puis il se redresse
    await trame(380, u => {
      const p = u < 0.26 ? doux(u / 0.26) : 1 - doux((u - 0.26) / 0.74);
      plier(0.9 * p);
      pose(o.c ? 4 * Math.sin(Math.PI * Math.min(1, u / 0.6)) : 0, 1 + 0.07 * p, 1 - 0.08 * p, 0);
      poseOmbre(1 + 0.1 * p, 1);
      suivre(b.y);
    });
    pose(); poseOmbre(); plier(0);
  }
  // Il AVANCE de case en case, par petits sauts. Une porte sur le trajet : il l'ouvre si elle est encore fermée, saute dans
  // l'embrasure, et ressort de l'autre côté du mur, dans la pièce suivante.
  async function avancer(de, vers) {
    const i0 = etapes.findIndex(t => t.c === de), i1 = etapes.findIndex(t => t.c === vers);
    persoCase = vers;
    if (calme() || i0 < 0 || i1 <= i0) { placerPerso(vers); return; }
    perso.classList.remove("sur-fin");
    perso.classList.add("marche");
    expression("decide", 300);
    let ici = etapes[i0];
    for (let k = i0 + 1; k <= i1; k++) {
      let t = etapes[k];
      if (t.porte != null) {
        await ouvrirPorte(t.porte, ici);
        await sauter(ici, { x: t.x, y: t.y + MUR + 2 }, { fondu: "sort" });
        ici = { x: t.x, y: t.y + 12 };
        t = etapes[++k];
        await sauter(ici, t, { fondu: "entre", c: t.c });
      } else {
        await sauter(ici, t, { c: t.c });
      }
      ici = t;
      if (k < i1) await attendre(70);
    }
    perso.classList.remove("marche");
    perso.classList.toggle("sur-fin", !!vers.b);
    placerPerso(vers, true);
    recentrer(ici.y);
  }
  // La porte entre le palier ip et le suivant s'ouvre : la clé de la dernière case monte jusqu'au cadenas, tourne, le cadenas
  // s'ouvre et tombe, les deux battants s'écartent, la pièce d'après passe du noir au net et il saute de joie (ici : où il se tient).
  async function ouvrirPorte(ip, ici) {
    const bande = carte.querySelector('.palier[data-palier="' + ip + '"]'), suite = carte.querySelector('.palier[data-palier="' + (ip + 1) + '"]');
    const porte = bande && bande.querySelector(".porte");
    retenus.delete(ip + 1);
    if (!porte || !suite || porte.classList.contains("ouverte")) return;
    const W = carte.clientWidth, haut = bande.offsetTop, fin = PALIERS[ip].cases[PALIERS[ip].cases.length - 1];
    // la porte entière à l'écran, sous l'en-tête
    const hautEcran = carte.getBoundingClientRect().top + haut - 110;
    if (hautEcran < 0) { window.scrollTo({ top: scrollY + hautEcran, behavior: "smooth" }); await attendre(380); }
    const cle = document.createElement("span");
    cle.className = "cle-vol"; cle.setAttribute("aria-hidden", "true"); cle.innerHTML = ICONES.cle || "";
    carte.appendChild(cle);
    const a = { x: W / 2 + 50, y: haut + fin.y - 64 }, b = { x: W / 2, y: haut + 16 + (MUR - 16) - 42 };
    const voler = (x, y, k, rot, op) => { cle.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%) rotate(" + rot + "deg) scale(" + k + ")"; cle.style.opacity = op; };
    expression("ravi", 250);
    // il sort la clé…
    await trame(280, u => { const p = doux(u); voler(a.x - 26 * (1 - p), a.y + 34 * (1 - p), 0.3 + 0.7 * p + 0.25 * Math.sin(Math.PI * u), -20 * (1 - p), Math.min(1, u * 3)); });
    await attendre(260);
    // … elle monte jusqu'au cadenas…
    await trame(520, u => { const p = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); voler(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p - 22 * Math.sin(Math.PI * p), 1 - 0.35 * p, -90 * p, 1); });
    // … et tourne dans la serrure
    await trame(240, u => voler(b.x, b.y, 0.65, -90 - 90 * doux(u), 1));
    porte.classList.add("deverrouille");
    trame(200, u => voler(b.x, b.y, 0.65 - 0.25 * u, -180, 1 - u)).then(() => cle.remove());
    await attendre(300);
    porte.classList.add("tombe");
    await attendre(260);
    porte.classList.add("ouverte");
    window.Sons?.porte?.();
    expression("emerveille", 300);
    // la pièce suivante s'allume
    const e = lire(), p = PALIERS[ip + 1];
    suite.classList.remove("ferme");
    suite.classList.add("mise-au-point");
    const num = suite.querySelector(".num-palier");
    if (num) num.textContent = "Palier " + (ip + 2) + " · " + p.cases.filter(c => estFaite(c, e)).length + " / " + p.cases.length;
    await Promise.all([attendre(760), ici ? sauter(ici, ici, { c: fin }) : null]);
  }
  const expression = (nom, ms) => { try { pantin && pantin.expression && pantin.expression(nom, ms); } catch (e) {} };

  // ---------- La barre du bas ----------
  function choisir(c) {
    const e = lire();
    if (!jouable(c, e)) {
      barre.classList.remove("refus"); void barre.offsetWidth; barre.classList.add("refus");
      barre.querySelector(".info-case").innerHTML = '<span class="nom-case">Pas encore ouverte</span><span class="detail-case">Joue d\'abord la case où tu es.</span>';
      annoncer("Pas encore ouverte. Joue d'abord la case où tu es.");
      return;
    }
    selection = c; majBarre();
    jouer(c);                                     // toucher une plateforme entre tout de suite dans ses questions, sur tous les écrans
  }
  function majBarre() {
    const e = lire(), c = selection; if (!c) return;
    const p = PALIERS[c.palier];
    const faites = p.cases.filter(x => estFaite(x, e)).length;
    const rate = echec && echec.id === c.id && !estFaite(c, e) ? echec.texte : "";     // la série vient d'être ratée
    barre.innerHTML =
      '<div class="barre-dedans">' +
        '<div class="progres-palier"><span>Palier ' + (c.palier + 1) + " · " + p.nom + '</span><span class="jauge" role="progressbar" aria-label="Cases faites dans ce palier" aria-valuemin="0" aria-valuemax="' + p.cases.length + '" aria-valuenow="' + faites + '" aria-valuetext="' + faites + " sur " + p.cases.length + '"><i style="width:' + Math.round(100 * faites / p.cases.length) + '%"></i></span></div>' +
        // l'icône de la case : sur le chemin, elle est cachée sous les pieds du personnage quand il se tient dessus
        '<div class="ligne-jouer"><span class="pion-barre decor-' + p.decor + (estFaite(c, e) ? " faite" : "") + '" aria-hidden="true">' + icone(c) + "</span>" +
        '<div class="info-case"><span class="nom-case">' + titreCase(c) + '</span><span class="detail-case">' + detailCase(c) +
          (estFaite(c, e) && !c.a ? " · meilleur score " + (e.scores[c.id] || 0) + "/5" : "") + (rate ? "<br>" + rate : "") + "</span></div>" +
        '<button type="button" class="bouton jouer">' + (rate ? "Réessayer" : estFaite(c, e) ? "Rejouer" : "Jouer") + "</button></div>" +
      "</div>";
    barre.querySelector(".jouer").addEventListener("click", () => jouer(c));
    annoncer(titreCase(c) + ". " + barre.querySelector(".detail-case").textContent);
    carte.querySelectorAll(".case").forEach(b => b.classList.toggle("choisie", b.dataset.id === c.id));
  }

  // ---------- Jouer une case : le VRAI QCM ou le VRAI niveau de l'Atelier ----------
  // Rien n'est refait ici : la case ouvre qcm.html (#U5/questions:…) ou traces.html (#U5-7). Progression, « À revoir »,
  // missions du jour, étoiles : tout compte comme d'habitude. Ils lisent « chemin-en-cours » (sessionStorage) et, en fin de
  // série ou de niveau, leur bouton principal « Continuer le chemin » ramène ici ; le QCM laisse son score dans
  // « chemin-resultat ». « chemin-lance » dit à cette page, au retour, de quelle case on revient. La suivante ne se lance
  // pas toute seule (jusqu'au 22 déc. 2026, elle partait après 1,6 s) : le personnage s'y pose, sa bulle dit « Jouer ».
  function jouer(c) {
    const page = location.pathname + "#" + EP;          // on revient sur le chemin de cette épreuve
    let info, adresse;
    if (c.a) { info = { case: c.id, niveau: c.a, page }; adresse = "/traces.html#" + c.a; }
    else {
      const ids = questionsDeLaCase(c).map(q => q.id);
      info = { case: c.id, ids, page }; adresse = "/qcm.html#" + EP + "/questions:" + ids.join(",");
    }
    try { sessionStorage.setItem("chemin-en-cours", JSON.stringify(info)); sessionStorage.setItem("chemin-lance", c.id); } catch (e) {}
    // Statistiques anonymes (compter.js, notes/coordination/stats-usage.md) : seulement l'action et la matière
    window.compter?.("histoire-case-lancee-" + EP, "Mode histoire : case lancée (" + EP + ")");
    location.href = adresse;
  }
  // Au retour : le score laissé par le QCM devient celui de la case
  function lireRetour() {
    let r = null, lance = null;
    try {
      r = JSON.parse(sessionStorage.getItem("chemin-resultat") || "null");
      lance = sessionStorage.getItem("chemin-lance");
      sessionStorage.removeItem("chemin-resultat"); sessionStorage.removeItem("chemin-lance");
    } catch (e) {}
    if (r && CASES.some(c => c.id === r.case && !c.a) && Number.isFinite(r.justes)) {
      const e = lire(); e.scores[r.case] = Math.max(e.scores[r.case] || 0, r.justes); ecrire(e);
    }
    return { resultat: r, lance: CASES.find(c => c.id === lance) || null };
  }

  // La fenêtre (écran « Palier terminé »)
  let retourFocus = null;
  const derriere = () => [document.querySelector(".entete"), document.querySelector("main"), barre].filter(Boolean);
  function ouvrirFenetre(html) {
    retourFocus = document.activeElement;
    fenetre.innerHTML = '<div class="fenetre-dedans">' + html + "</div>";
    fenetre.hidden = false;
    document.body.classList.add("fenetre-ouverte");
    derriere().forEach(el => { el.inert = true; });
    const f = fenetre.querySelector("[data-focus]") || fenetre.querySelector("button");
    f && f.focus();
  }
  function fermerFenetre() {
    fenetre.hidden = true; fenetre.innerHTML = "";
    document.body.classList.remove("fenetre-ouverte");
    derriere().forEach(el => { el.inert = false; });
    retourFocus && retourFocus.focus && retourFocus.focus();
  }

  let echec = null;              // { id, texte } : la case dont la série vient d'être ratée

  // ---------- Fêter les cases gagnées : le personnage avance, la case devient dorée ----------
  async function celebrer() {
    if (anime) return;
    const e = lire();
    const nouvelles = CASES.filter(c => estFaite(c, e) && !e.vus.includes(c.id));
    if (!nouvelles.length) { dessiner(); return; }
    anime = true;
    const depart = persoCase;
    e.vus = e.vus.concat(nouvelles.map(c => c.id));
    ecrire(e);
    const ouverts = PALIERS.map((p, ip) => !!carte.querySelector('.palier[data-palier="' + ip + '"]:not(.ferme)'));
    // un palier qui vient de s'ouvrir garde sa porte fermée : le personnage l'ouvrira en arrivant devant (ouvrirPorte)
    retenus = new Set(calme() ? [] : PALIERS.map((p, ip) => ip).filter(ip => ip > 0 && palierOuvert(ip, e) && !ouverts[ip]));
    dessiner();
    placerPerso(depart);
    // les cases gagnées « s'allument » l'une après l'autre
    for (const c of nouvelles) {
      const b = carte.querySelector('.case[data-id="' + c.id + '"]');
      if (b) {
        b.classList.add("vient-de-gagner");
        // au moment où la coche arrive : quelques étincelles (vivant.js) et un tintement
        const r = b.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) setTimeout(() => { window.etincelles?.(r.left + r.width / 2, r.top + r.height / 2); window.Sons?.gagnee?.(); }, 380 + 140 * Math.min(3, nouvelles.indexOf(c)));
      }
    }
    expression("ravi", 300);
    await attendre(500);
    const cible = premiereAFaire(e) || CASES[CASES.length - 1];
    // palier fini ? (la case de fin vient d'être gagnée)
    const finDePalier = nouvelles.find(c => c.b);
    if (finDePalier) {
      if (persoCase !== finDePalier) await avancer(persoCase, finDePalier);
      window.compter?.("histoire-palier-fini-" + EP, "Mode histoire : palier terminé (" + EP + ")");
      window.Etuis?.verifier(); window.Etuis?.preparer();                // l'étui se charge pendant « Palier terminé »
      await ecranPalier(finDePalier.palier);
      await tomberEtui(finDePalier.palier);
    }
    // le palier suivant passe du flou au net
    PALIERS.forEach((p, ip) => {
      const bande = carte.querySelector('.palier[data-palier="' + ip + '"]');
      if (bande && !ouverts[ip] && !bande.classList.contains("ferme")) bande.classList.add("mise-au-point");
    });
    if (cible !== persoCase) {
      await attendre(finDePalier ? 500 : 250);
      await avancer(persoCase, cible);
    }
    if (retenus.size) { retenus.clear(); dessiner(); }       // une porte restée fermée par erreur : on remet tout d'aplomb
    expression("fier", 300);
    setTimeout(() => expression("neutre", 500), 1400);
    anime = false;
    selection = cible; majBarre(); bulle(persoCase);
  }

  // L'étui épique du palier (etuis.js) : gagné avec la case de fin, il tombe juste après « Palier terminé ». Avant lui,
  // l'écran « Nouvelle monture » si une monture trouvée autrement attend d'être montrée
  async function tomberEtui(ip) {
    if (!window.Etuis) return;
    try {
      Etuis.verifier();
      if (window.EcranMonture) await EcranMonture.montrer();
      if (Etuis.etat(etuiDuPalier(ip)) === "pret") await Etuis.ouvrir([etuiDuPalier(ip)], { patience: 6000 });
    } catch (x) { console.error(x); }
  }

  function ecranPalier(ip) {
    return new Promise(fin => {
      const suivant = PALIERS[ip + 1];
      ouvrirFenetre('<div class="ecran-palier"><div class="medaille"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="#1b2233"/><circle cx="60" cy="60" r="44" fill="#fff3cf"/>' +
        '<path d="M60 22 Q80 60 60 98 Q40 60 60 22 Z" fill="#edc063"/><text x="60" y="71" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="1000" font-size="34" fill="#1a1408">' + (ip + 1) + "</text></svg></div>" +
        '<h2>Palier terminé</h2><p class="phrase-resultat">« ' + PALIERS[ip].nom + " » est fini." + (suivant ? " Le palier suivant s'ouvre : " + suivant.nom + "." : " Tout le chemin " + (/^[AEÉIOUY]/.test(NOM_EP) ? "d'" : "de ") + NOM_EP + " est fait.") + "</p>" +
        '<div class="perso-resultat"></div>' +
        '<div class="boutons-resultat"><button type="button" class="bouton" data-focus>Continuer</button></div></div>');
      fenetre.querySelector(".fenetre-dedans").classList.add("fond-palier");
      try {
        const qui = idCompagnon(), hote = fenetre.querySelector(".perso-resultat");
        const p2 = qui === "renarde" && window.Linouche ? Linouche.creer(hote, {}) : qui && window.Compagnons && Compagnons.existe(qui) ? Compagnons.creer(qui, hote, {}) : DioSL.creer(hote, {});
        setTimeout(() => p2.expression("emerveille", 400), 300);
      } catch (x) {}
      fenetre.querySelector(".bouton").addEventListener("click", () => { fermerFenetre(); fin(); });
    });
  }

  // ---------- L'en-tête : le nom de l'épreuve (à sa couleur) et les matières ----------
  const COURT = { U5: "Vision", U3: "Éco-gestion", U42: "OGP", U43: "ETSO", U41: "Maths" };
  let visee = EP;                // la matière demandée (pendant le passage de l'une à l'autre, ce n'est pas encore EP)
  function majEntete() {
    document.querySelector("main").dataset.epreuve = EP;
    document.querySelector(".titre-histoire").textContent = NOM_EP;
    document.querySelector(".sous-titre-histoire").textContent = CASES.some(c => c.a)
      ? "Avance de case en case : des séries de 5 questions du QCM et des niveaux de l'Atelier."
      : "Avance de case en case : des séries de 5 questions du QCM.";
    document.title = "Mode histoire · " + NOM_EP + " · Opticonversion";
  }
  majEntete();
  // Les matières : des ronds à icône au bord droit du décor, toujours à l'écran, avec les cases faites de chacune (anneau).
  // Sur grand écran depuis le 19 déc. 2026, à toutes les largeurs depuis le 20 (demandes de David) ; plus d'onglets à mots.
  const NOMS_LONGS = { U5: "Analyse de la vision", U3: "Économie-gestion", U42: "Optique géométrique", U43: "Étude des systèmes optiques", U41: "Mathématiques" };
  // L'icône de chaque matière : icones-matieres.js (la même partout dans le site)
  const matieres = document.getElementById("matieres");
  function majMatieres() {
    if (!matieres) return;
    const e = lire();
    matieres.innerHTML = Object.keys(CHEMINS).map(code => {
      const toutes = [];
      CHEMINS[code].forEach((p, ip) => p.cases.forEach((c, i) => toutes.push({ a: c.a, id: (code === "U5" ? "" : code + "-") + "P" + (ip + 1) + "-" + (i + 1) })));
      const faites = toutes.filter(c => estFaite(c, e)).length;
      const nom = NOMS_LONGS[code] || code;
      return '<a href="#' + code + '" data-epreuve="' + code + '"' + (code === visee ? ' aria-current="page"' : "") +
        ' title="' + nom + '" aria-label="' + nom + " : " + faites + " case" + (faites > 1 ? "s" : "") + " sur " + toutes.length + '"' +
        ' style="--p:' + Math.round(100 * faites / toutes.length) + '%"><span class="rond-matiere"><span class="disque-matiere">' +
        (window.iconeMatiere ? iconeMatiere(code) : "") + '</span></span><span class="nom-matiere" aria-hidden="true">' + (COURT[code] || code) + '</span><span class="compte-matiere" aria-hidden="true">' + faites + " / " + toutes.length + "</span></a>";
    }).join("");
  }
  majMatieres();
  window.addEventListener("progression-modifiee", majMatieres);       // une case gagnée ici (ecrire)
  window.addEventListener("progression-synchronisee", majMatieres);   // ou sur un autre appareil

  // ---------- Changer de matière SANS recharger la page ----------
  // L'ancien chemin part dans le flou, le titre et la couleur changent, le nouveau chemin se met au point (la « mise au
  // point » du site), cadré sur la case où l'élève en est. Les ronds des matières restent en place : seul
  // celui de la matière choisie change de couleur.
  let tourMatiere = 0;
  async function changerMatiere(code) {
    if (!CHEMINS[code]) code = "U5";
    if (code === visee) return;
    if (anime || !fenetre.hidden) { location.reload(); return; }     // en pleine fête d'une case : on repart de la page, comme avant
    visee = code;
    const tour = ++tourMatiere;
    echec = null;
    document.querySelectorAll("#matieres a").forEach(a => {
      if (a.dataset.epreuve === code) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const main = document.querySelector("main"), zones = [main, barre];
    if (!calme()) {
      zones.forEach(z => { z.classList.remove("arrive"); z.classList.add("part"); });
      await attendre(220);
      if (tour !== tourMatiere) return;                              // une autre matière a été demandée entre-temps
    }
    charger(code);
    persoCase = null; selection = null;
    majEntete();
    dessiner();
    cadrer();
    zones.forEach(z => z.classList.remove("part"));
    if (!calme()) {
      zones.forEach(z => { void z.offsetWidth; z.classList.add("arrive"); });
    }
    annoncer("Chemin : " + NOM_EP + ". " + barre.querySelector(".nom-case").textContent + ".");
    // une fois le chemin net : des cases gagnées ailleurs depuis la dernière visite (Atelier) ? le personnage avance
    setTimeout(() => {
      if (tour !== tourMatiere) return;
      zones.forEach(z => z.classList.remove("arrive"));
      celebrer();
    }, 720);
  }
  window.addEventListener("hashchange", () => changerMatiere(location.hash.slice(1)));

  // ---------- Départ ----------
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  // L'écran se place sur la case où se tient le personnage
  function cadrer() {
    if (!persoCase) return;
    const c = centre(persoCase);
    window.scrollTo({ top: Math.max(0, c.y + carte.getBoundingClientRect().top + scrollY - innerHeight * 0.45), behavior: "instant" });
  }
  function demarrer() {
    addEventListener("load", () => window.Sons?.prevoir?.("pas", "porte", "etoile"), { once: true });     // sons.js arrive après ce fichier
    dessiner();
    cadrer();
    const retour = lireRetour();
    if (retour.resultat && retour.lance && !estFaite(retour.lance, lire())) {
      echec = { id: retour.lance.id, texte: retour.resultat.justes + " sur " + retour.resultat.total + " : il faut " + SEUIL + " bonnes réponses pour avancer." };
      selection = retour.lance; majBarre();
    }
    // cases gagnées (QCM, Atelier) depuis la dernière visite : le personnage avance
    setTimeout(celebrer, 450);
  }
  // retour depuis l'Atelier (bouton Précédent, ou onglet remis au premier plan)
  window.addEventListener("pageshow", ev => { if (ev.persisted) { lireRetour(); celebrer(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) celebrer(); });
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || fenetre.hidden) return;
    const b = fenetre.querySelector("[data-focus]");
    b ? b.click() : fermerFenetre();              // « Continuer » : la porte s'ouvre et le personnage repart, comme au clic
  });
  let largeur = 0;
  window.addEventListener("resize", () => { if (carte.clientWidth !== largeur && !anime) { largeur = carte.clientWidth; dessiner(); } });
  // Remettre à zéro le chemin de CETTE épreuve, dans ce navigateur seulement (tests ; les étoiles de l'Atelier restent)
  function remettreAZero() {
    const e = lire(), ici = new Set(CASES.map(c => c.id));
    Object.keys(e.scores).forEach(k => { if (ici.has(k)) delete e.scores[k]; });
    e.vus = e.vus.filter(k => !ici.has(k));
    ecrire(e); persoCase = null; selection = null; dessiner();
  }
  // Pas de bouton « remettre à zéro » pour l'élève : le compte en ligne garderait le meilleur score et le remettrait.

  // Un autre appareil a fait avancer le chemin (synchronisation du compte, compte.js) : on redessine, sans fête
  window.addEventListener("progression-synchronisee", ev => {
    if (anime || !ev.detail || !ev.detail.change || !fenetre.hidden) return;
    persoCase = premiereAFaire(lire()) || CASES[CASES.length - 1]; dessiner();
  });

  window.__histoire = {
    reussir(id, score) { const e = lire(); e.scores[id] = score == null ? 5 : score; ecrire(e); return celebrer(); },
    etat: lire, get cases() { return CASES; }, get epreuve() { return EP; }, zero: remettreAZero
  };
  largeur = carte.clientWidth;
  demarrer();
})();
