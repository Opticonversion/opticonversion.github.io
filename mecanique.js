// =====================================================================
// MÉCANIQUE · calculs seuls, sans affichage (comme optique.js pour l'optique)
// ---------------------------------------------------------------------
// Utilisé par traces.js (chapitre « Mécanique » de l'Atelier, onglet ETSO)
// et par le vérificateur. Les niveaux décrivent le mécanisme (pièces,
// liaisons avec leur type et leur axe, système de réglage) : les réponses
// (mouvements possibles, nom complet, symbole, course, nombre de tours…)
// sont TOUJOURS calculées ici, jamais écrites dans le niveau.
// Format : notes/coordination/atelier-mecanique.md
// =====================================================================

const Mecanique = (function () {
  const AXES = ["X", "Y", "Z"];
  const MOUVEMENTS = ["Tx", "Ty", "Tz", "Rx", "Ry", "Rz"];

  // Les liaisons usuelles du BTS. t / r : translations et rotations libres, exprimées par rapport à l'axe
  // (« a ») ou à la normale (« n », appui plan) ; « autres » = les deux axes perpendiculaires.
  const LIAISONS = {
    encastrement: { nom: "Encastrement", t: [], r: [],
      dit: "aucun mouvement : les deux pièces sont fixées l'une à l'autre et font partie du même groupe" },
    pivot: { nom: "Pivot", t: [], r: ["a"],
      dit: "une seule rotation, autour de l'axe, et aucune translation" },
    glissiere: { nom: "Glissière", t: ["a"], r: [],
      dit: "une seule translation, suivant l'axe, et aucune rotation" },
    "pivot-glissant": { nom: "Pivot glissant", t: ["a"], r: ["a"],
      dit: "une rotation et une translation de même axe, indépendantes l'une de l'autre" },
    helicoidale: { nom: "Hélicoïdale", t: ["a"], r: ["a"], conjugues: true,
      dit: "une rotation et une translation de même axe, liées par le filetage : chaque tour fait avancer d'un pas" },
    rotule: { nom: "Rotule", t: [], r: ["a", "autres"],
      dit: "trois rotations autour du centre de la sphère, et aucune translation" },
    "appui-plan": { nom: "Appui plan", t: ["autres"], r: ["n"],
      dit: "deux translations dans le plan de contact et une rotation autour de la normale à ce plan" }
  };
  // Confusions habituelles : les 3 mauvaises réponses proposées pour chaque liaison
  const CONFUSIONS = {
    encastrement: ["pivot", "glissiere", "appui-plan"],
    pivot: ["pivot-glissant", "helicoidale", "glissiere"],
    glissiere: ["pivot-glissant", "pivot", "appui-plan"],
    "pivot-glissant": ["helicoidale", "pivot", "glissiere"],
    helicoidale: ["pivot-glissant", "pivot", "glissiere"],
    rotule: ["pivot", "appui-plan", "pivot-glissant"],
    "appui-plan": ["glissiere", "rotule", "encastrement"]
  };

  // Les mécanismes de réglage (transformation d'une rotation en translation)
  const MECANISMES = {
    "vis-ecrou": { nom: "Vis-écrou", dit: "un filetage : un tour de la pièce manœuvrée fait avancer l'autre d'un pas" },
    "pignon-cremaillere": { nom: "Pignon-crémaillère", dit: "une roue dentée (le pignon) engrène sur une barre dentée (la crémaillère) : un tour fait avancer la crémaillère du périmètre du pignon" },
    "came": { nom: "Came", dit: "une pièce de forme (excentrique) pousse un poussoir : le mouvement suit le profil de la came" },
    "engrenage": { nom: "Engrenage (deux roues dentées)", dit: "deux roues dentées : une rotation donne une autre rotation, pas une translation" }
  };
  const CONFUSIONS_MECA = { "vis-ecrou": ["pignon-cremaillere", "came", "engrenage"], "pignon-cremaillere": ["vis-ecrou", "engrenage", "came"] };

  const autres = a => AXES.filter(x => x !== a);
  // Mouvements libres d'une liaison : { Tx: 0 | 1, …, conjugues: bool }
  function mobilites(L) {
    const def = LIAISONS[L && L.type];
    if (!def) return null;
    const a = L.axe || L.normale;
    const res = { Tx: 0, Ty: 0, Tz: 0, Rx: 0, Ry: 0, Rz: 0, conjugues: !!def.conjugues };
    const vers = code => code === "a" || code === "n" ? [a] : code === "autres" ? autres(a) : [];
    def.t.forEach(c => vers(c).forEach(x => { res["T" + x.toLowerCase()] = 1; }));
    def.r.forEach(c => vers(c).forEach(x => { res["R" + x.toLowerCase()] = 1; }));
    return res;
  }
  const degres = L => { const m = mobilites(L); return m ? MOUVEMENTS.reduce((s, k) => s + m[k], 0) - (m.conjugues ? 1 : 0) : null; };
  // « Pivot d'axe Z », « Appui plan de normale Y », « Rotule de centre O »
  function nomComplet(L) {
    const def = LIAISONS[L.type];
    if (!def) return "";
    if (L.type === "encastrement") return def.nom;
    if (L.type === "rotule") return def.nom + (L.centre && L.nomCentre ? " de centre " + L.nomCentre : "");
    if (L.type === "appui-plan") return def.nom + " de normale " + L.normale;
    return def.nom + " d'axe " + L.axe;
  }
  // Les mouvements en toutes lettres : « rotation d'axe Z », « translation d'axe X et rotation d'axe X, conjuguées »
  function mouvementsTexte(L) {
    const m = mobilites(L);
    if (!m) return "";
    const t = MOUVEMENTS.filter(k => m[k]).map(k => (k[0] === "T" ? "translation" : "rotation") + " d'axe " + k[1].toUpperCase());
    if (!t.length) return "aucun mouvement";
    return t.length === 1 ? t[0] : t.slice(0, -1).join(", ") + " et " + t[t.length - 1] + (m.conjugues ? ", conjuguées" : "");
  }

  // Classes d'équivalence : pièces reliées par des encastrements
  function classes(meca) {
    const parent = {};
    const trouver = p => (parent[p] === undefined || parent[p] === p ? (parent[p] = p) : (parent[p] = trouver(parent[p])));
    (meca.pieces || []).forEach(p => { parent[p.id] = p.id; });
    (meca.liaisons || []).filter(L => L.type === "encastrement").forEach(L => { parent[trouver(L.entre[0])] = trouver(L.entre[1]); });
    const groupes = {};
    (meca.pieces || []).forEach(p => { const r = trouver(p.id); (groupes[r] = groupes[r] || []).push(p.id); });
    return Object.values(groupes);
  }
  const classeDe = (meca, id) => classes(meca).find(c => c.includes(id)) || [id];

  // Les pièces à toucher pour une étape « piece »
  function pieceAttendue(meca, E) {
    if (E.quoi === "commande") return meca.reglage && meca.reglage.commande;
    if (E.quoi === "deplacee") return meca.reglage && meca.reglage.deplacee;
    if (E.quoi === "bloc") { const c = classeDe(meca, E.avec).filter(x => x !== E.avec); return c.length === 1 ? c[0] : null; }
    return null;
  }

  // Réglage : rotation de la pièce manœuvrée → translation de la pièce déplacée
  // vis-écrou : { pas } (mm par tour) ; pignon-crémaillère : { diametre } (diamètre primitif, mm) ou { module, dents }
  // tambour gradué (facultatif) : { graduations } = nombre de graduations sur un tour
  function avanceParTour(R) {
    if (!R) return null;
    if (R.type === "vis-ecrou") return R.pas > 0 ? R.pas : null;
    if (R.type === "pignon-cremaillere") {
      const d = R.diametre > 0 ? R.diametre : R.module > 0 && R.dents > 0 ? R.module * R.dents : null;
      return d ? Math.PI * d : null;
    }
    return null;
  }
  // Grandeurs à calculer. Les données (nombre de tours, course…) sont dans l'étape : { tours } ou { course } ou { graduationsTournees }
  function grandeur(meca, nom, E) {
    const R = meca && meca.reglage, p = avanceParTour(R);
    if (!p) return null;
    E = E || {};
    switch (nom) {
      case "course": return E.tours > 0 ? E.tours * p : null;                                    // mm
      case "tours": return E.course > 0 ? E.course / p : null;                                   // tours
      case "avance-tour": return p;                                                              // mm par tour
      case "graduation": return R.graduations > 0 ? p / R.graduations * 1000 : null;             // µm par graduation
      case "graduations": return R.graduations > 0 && E.course > 0 ? E.course / (p / R.graduations) : null;   // graduations à tourner
      case "course-graduations": return R.graduations > 0 && E.graduationsTournees > 0 ? E.graduationsTournees * p / R.graduations : null; // mm
      default: return null;
    }
  }
  const UNITES = { course: "mm", tours: "tours", "avance-tour": "mm", graduation: "µm", graduations: "graduations", "course-graduations": "mm" };

  return { AXES, MOUVEMENTS, LIAISONS, CONFUSIONS, MECANISMES, CONFUSIONS_MECA, UNITES,
    mobilites, degres, nomComplet, mouvementsTexte, classes, classeDe, pieceAttendue, avanceParTour, grandeur };
})();
