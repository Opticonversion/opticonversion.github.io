// ---------------- Le coffre : ce que le navigateur garde pour l'élève ----------------
// Un seul endroit pour :
//   1. la liste de TOUTES les clés que le site range dans le navigateur (localStorage), avec ce qu'elles gardent ;
//   2. lire et écrire ces clés sans jamais planter (navigation privée, stockage plein ou bloqué) ;
//   3. la fusion entre deux appareils (la réponse la plus récente gagne, le meilleur record est gardé…) ;
//   4. la synchronisation avec le compte en ligne. Elle reçoit la « transaction » de l'extérieur :
//      Firestore dans compte.js, une fausse en mémoire dans notes/tests/tester-coffre.js. Le vrai Firebase
//      n'est donc jamais touché par les tests.
// Chargé avant essentiel.js et compte.js sur toutes les pages qui ont compte.js (pages des notions comprises).
// Le format rangé ne change pas : mêmes clés, même JSON, mêmes champs dans Firestore (eleves/<uid>).

const Coffre = (() => {
  // ---------- 1. Les clés ----------
  // efface: true = travail de l'élève, effacé par « Supprimer mon compte » + « effacer aussi ce navigateur ».
  // Les réglages d'affichage (fond, son, calculatrice, vue) et les garde-fous techniques restent.
  // synchro: true = copié dans le compte en ligne (champ Firestore entre parenthèses).
  const CLES = {
    "progression":          { efface: true,  synchro: true, quoi: "dernière réponse à chaque question : 1 juste, 0 fausse (progression)" },
    "progression-t":        { efface: true,  synchro: true, quoi: "heure de cette dernière réponse (progressionT)" },
    "revisions":            { efface: true,  synchro: true, quoi: "révision espacée : prochain retour de chaque question ratée (revisions)" },
    "records":              { efface: true,  synchro: true, quoi: "meilleur score par série, cas, examen blanc et sujet blanc (records)" },
    "profil":               { efface: true,  synchro: true, quoi: "pseudo, année, personnage (profil)" },
    "attente":              { efface: true,  quoi: "changements pas encore envoyés en ligne" },
    "compte-uid":           { efface: true,  quoi: "compte avec lequel ce navigateur s'est synchronisé en dernier" },
    "compte-precedent":     { efface: true,  quoi: "compte déconnecté de ce navigateur : son travail resté ici n'ira jamais dans un autre compte" },
    "compte-connu":         { efface: true,  quoi: "ce navigateur s'est déjà connecté à un compte (formulaire sur « J'ai un compte »)" },
    "jours":                { efface: true,  quoi: "réponses données chaque jour (série de jours)" },
    "objectif":             { efface: true,  quoi: "objectif du jour (5, 10 ou 20)" },
    "flamme":               { efface: true,  quoi: "série de jours connue pour la petite flamme du menu, et jour où l'écran de la série a été montré" },
    "record-affilee":       { efface: true,  quoi: "ta meilleure suite de bonnes réponses d'affilée dans le QCM (record de la barre)" },
    "missions":             { efface: true,  quoi: "missions du jour : niveaux de l'Atelier réussis et meilleure suite de bonnes réponses, pour aujourd'hui seulement" },
    "montures":             { efface: true,  synchro: true, quoi: "montures à collectionner : montures gagnées, monture portée, étuis à ouvrir et étuis déjà ouverts (montures)" },
    "montures-copie":       { efface: true,  quoi: "copie de « montures » : une page d'avant les étuis, restée dans le cache d'un téléphone, réécrit « montures » sans eux" },
    "monture-dessin":       { efface: true,  quoi: "dessin de la monture portée, quand il n'est pas dans montures.js : le personnage la porte dès l'ouverture d'une page" },
    "objectif-serie":       { efface: true,  quoi: "objectif de série choisi (7, 14 ou 30 jours d'affilée)" },
    "bulles":               { efface: true,  quoi: "phrases de ton personnage déjà dites (pour ne pas redire la même), jour de la dernière phrase de l'accueil, et si ton prénom t'a déjà été demandé" },
    "reprise":              { efface: true,  quoi: "dernière série du QCM laissée en cours (adresse, questions, réponse en cours), pour la reprendre depuis l'accueil" },
    "objectif-choisi-le":   { efface: true,  quoi: "jour où l'objectif a été choisi" },
    "objectif-t":           { efface: true,  quoi: "heure du choix de l'objectif : le plus récent gagne entre appareils (objectif)" },
    "jours-autres":         { efface: true,  quoi: "réponses données chaque jour sur tes autres appareils, additionnées (jours)" },
    "appareil":             { efface: false, quoi: "numéro de cet appareil tiré au hasard, pour additionner les jours entre appareils" },
    "plan":                 { efface: true,  quoi: "plan de révision de la semaine" },
    "erreurs-types":        { efface: true,  quoi: "type de la dernière erreur de chaque question ratée" },
    "seance-passee":        { efface: true,  quoi: "séance du jour déjà faite" },
    "rappel":               { efface: true,  quoi: "rappel d'agenda choisi" },
    "entete":               { efface: true,  quoi: "dessin de ton profil dans le menu du haut (personnage, flamme, étui à ouvrir), pour l'afficher dès l'ouverture de la page suivante" },
    "invitation-compte":    { efface: true,  quoi: "invitation à créer un compte déjà montrée" },
    "invitation-jour":      { efface: true,  quoi: "invitation déjà montrée aujourd'hui" },
    "accueil":              { efface: true,  quoi: "première ouverture de l'accueil déjà faite" },
    "decouverte":           { efface: true,  quoi: "cartes de découverte déjà vues" },
    "traces":               { efface: true,  quoi: "étoiles de l'Atelier des tracés (traces)" },
    "histoire":             { efface: true,  quoi: "mode histoire : meilleur score de chaque case des chemins et cases déjà fêtées (histoire)" },
    "refracteur-examen":    { efface: true,  quoi: "examen de vue en cours, ou le dernier fini : tes gestes, pour le reprendre et relire la note" },
    "refracteur-notes":     { efface: true,  quoi: "notes de tes derniers examens de vue" },
    "refracteur-patients":  { efface: true,  quoi: "examen de vue : patients créés et résultats reçus par un lien, patients reçus déjà examinés, prénom mis dans un résultat" },
    "refracteur-recu":      { efface: true,  quoi: "examen de vue commencé sur un patient reçu (les trois derniers), pour le reprendre" },
    "skiascopie":           { efface: true,  quoi: "skiascopie : distance de travail, cas créés et réponses reçues par un lien, cas reçus déjà faits, prénom mis dans une réponse" },
    "lampe":                { efface: true,  quoi: "lampe à fente : leçons et tests faits, points de chaque patient, dernier onglet ouvert, yeux déjà notés et dernier résultat de l'entraînement aux grades" },
    "lampe-epreuve":        { efface: true,  quoi: "lampe à fente : épreuve du niveau licence en cours, ou la dernière finie" },
    "cote":                 { efface: true,  quoi: "côté du site ouvert en dernier : « licence », ou rien pour le BTS OL (fond.js)" },
    "licence":              { efface: true,  synchro: true, quoi: "Licence pro (licence-suivi.js) : réponses aux QCM, photos vues et ratées, dates de retour des erreurs, meilleurs scores (licence) ; la série en cours reste sur cet appareil" },
    "definitions":          { efface: true,  synchro: true, quoi: "définitions sues ou à revoir : tiroir et heure de la dernière réponse de chaque carte (definitions)" },
    "definitions-seances":  { efface: true,  quoi: "révision de définitions en cours" },
    "examen-en-cours":      { efface: true,  quoi: "examen blanc commencé" },
    "examen-dernier":       { efface: true,  quoi: "dernière copie d'examen blanc corrigée" },
    "sujet-en-cours":       { efface: true,  quoi: "sujet blanc commencé (un par sujet)" },
    "sujet-dernier":        { efface: true,  quoi: "dernière copie corrigée de chaque sujet blanc" },
    "specificites-coches":  { efface: true,  quoi: "cases cochées des Spécificités" },
    "mes-series":           { efface: true,  quoi: "séries créées pour un pote : celle en cours et les 10 dernières envoyées (titre et numéros des questions)" },
    "specificites-ouvert:": { efface: true,  prefixe: true, quoi: "Spécificités laissées ouvertes (une clé par épreuve)" },
    "amis":                 { efface: true,  quoi: "Mes amis activé : code ami et dernier résumé envoyé (pour ne le renvoyer que s'il a changé)" },
    "volet-amis":           { efface: true,  quoi: "mes amis à côté pendant qu'on révise : « ouvert » ou « replie » ; absent tant que ce n'est pas demandé" },
    "amis-invitation":      { efface: true,  quoi: "code ami reçu par un lien d'invitation, en attente d'un compte" },
    "amis-neuf":            { efface: true,  quoi: "compte créé avec le lien d'un ami : son code, jusqu'à la demande (étui légendaire pour chacun)" },
    "classe":               { efface: true,  quoi: "classe rejointe (espace prof) : code de la classe, empreinte du dernier résumé envoyé, place des séries à faire (series.js, noterAFaire)" },
    "classe-invitation":    { efface: true,  quoi: "code de classe reçu par un QR code, en attente d'un compte" },
    "prof-visites":         { efface: true,  quoi: "espace prof : chiffres de la classe à la visite précédente du prof, sans prénom (« Depuis votre dernière visite »)" },
    "pas-vu":               { efface: true,  quoi: "thèmes cochés « Pas encore vu en cours » : le choix le plus récent gagne entre appareils (pasVu)" },
    "passage-demande":      { efface: true,  quoi: "année scolaire où « Tu passes en 2e année ? » a eu sa réponse" },
    "annee-demandee":       { efface: true,  quoi: "nombre de visites où « Tu es en quelle année ? » a été montré (3 au plus)" },
    "fond":                 { efface: false, quoi: "fond clair (jour) ou sombre (nuit), voir fond.js" },
    "son":                  { efface: false, quoi: "son coupé ou non" },
    "calculatrice":         { efface: false, quoi: "modèle de calculatrice choisi" },
    "atelier-vue":          { efface: false, quoi: "dessin de l'Atelier : « reel » (vrais objets) ou « copie » (symboles seuls)" },
    "vue":                  { efface: false, quoi: "affichage du QCM (questions, Shorts ou les deux)" },
    "refracteur-mode":      { efface: false, quoi: "examen de vue : « Déjà prêt », « Je prépare » ou « Je fais seul »" },
    "lettre":               { efface: false, quoi: "ce navigateur est inscrit à la lettre" },
    "lettre-envois":        { efface: false, quoi: "garde-fou : inscriptions à la lettre du jour" },
    "guide-inscrit":        { efface: false, quoi: "ce navigateur a demandé à être prévenu de la sortie du guide" },
    "signalements-envoyes": { efface: false, quoi: "garde-fou : signalements envoyés du jour" },
    "amis-demandes":        { efface: false, quoi: "garde-fou : demandes d'ami envoyées du jour" },
    "appli-comptee":        { efface: false, quoi: "appli installée déjà comptée" },
    "appli-invitation":     { efface: false, quoi: "invitation à installer l'appli fermée" },
    "appli-invitation-vue": { efface: false, quoi: "dernière invitation à installer l'appli" },
    "appli-visites":        { efface: false, quoi: "nombre de visites (invitation à installer l'appli)" }
  };
  // Les données copiées en ligne : clé du navigateur → champ Firestore
  const SYNCHRO = { "progression": "progression", "progression-t": "progressionT", "records": "records", "revisions": "revisions", "profil": "profil",
    "jours": "jours", "objectif": "objectif", "traces": "traces", "pas-vu": "pasVu", "definitions": "definitions", "histoire": "histoire", "licence": "licence" };
  // Série de jours en ligne : 70 jours par appareil (comme « jours » dans essentiel.js), 6 appareils au plus
  const JOURS_GARDES = 70, APPAREILS_GARDES = 6;
  // Cartes de définitions gardées en ligne (le site en a environ 260 ; les ids retirés ne sont jamais réutilisés)
  const DEFINITIONS_GARDEES = 1500;

  // ---------- 2. Lire et écrire sans jamais planter ----------
  const stockage = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch (e) { return null; } };
  function lireTexte(cle) {
    try { const s = stockage(); return s ? s.getItem(cle) : null; } catch (e) { return null; }
  }
  function ecrireTexte(cle, valeur) {
    try { const s = stockage(); if (!s) return; valeur === null ? s.removeItem(cle) : s.setItem(cle, valeur); } catch (e) {}
  }
  // Un objet (jamais null) : {} si la clé manque, est illisible ou n'est pas un objet
  function lireJson(cle) {
    try { const v = JSON.parse(lireTexte(cle) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; }
  }
  function ecrireJson(cle, valeur) { ecrireTexte(cle, JSON.stringify(valeur)); }

  // Note un changement pas encore envoyé en ligne, puis prévient compte.js (événement « progression-modifiee »)
  function marquerEnAttente(type, cle, valeur) {
    const attente = lireJson("attente");
    attente[type] = attente[type] && typeof attente[type] === "object" ? attente[type] : {};
    attente[type][cle] = valeur;
    ecrireJson("attente", attente);
    try { window.dispatchEvent(new Event("progression-modifiee")); } catch (e) {}
  }

  // Efface le travail de l'élève dans ce navigateur (clés efface: true), garde ses réglages
  function effacerTravail() {
    for (const [cle, c] of Object.entries(CLES)) if (c.efface && !c.prefixe) ecrireTexte(cle, null);
    try {
      const s = stockage(), prefixes = Object.keys(CLES).filter(k => CLES[k].efface && CLES[k].prefixe), aRetirer = [];
      if (s) for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && prefixes.some(p => k.startsWith(p))) aRetirer.push(k); }
      aRetirer.forEach(k => ecrireTexte(k, null));
    } catch (e) {}
  }

  // ---------- 3. La fusion entre deux appareils (calcul pur : rien n'est lu ni écrit ici) ----------
  const objet = v => (v && typeof v === "object" ? v : {});
  const texteJson = t => { try { return objet(JSON.parse(t || "{}")); } catch (e) { return {}; } };

  // base = { progression, temps, records, profil, revisions } (objets, modifiés et renvoyés)
  // attente = { progression, "progression-t", records, profil, revisions } : changements de ce navigateur
  function fusionnerDonnees(base, attente) {
    attente = objet(attente);
    const { progression, temps } = base;
    // Réponses : pour chaque question, la plus récente gagne (heure de réponse).
    // Une réponse sans heure (anciennes données) ne remplace pas une réponse datée.
    const tempsAttente = objet(attente["progression-t"]);
    for (const [cle, val] of Object.entries(objet(attente.progression))) {
      const tLocal = tempsAttente[cle] || 0;
      if (tLocal >= (temps[cle] || 0)) {
        progression[cle] = val;
        if (tLocal) temps[cle] = tLocal;
      }
    }
    // Records : on garde le meilleur
    for (const [cle, val] of Object.entries(objet(attente.records))) {
      if (base.records[cle] === undefined || val > base.records[cle]) base.records[cle] = val;
    }
    // Profil : les changements de ce navigateur l'emportent
    base.profil = Object.assign({}, base.profil, objet(attente.profil));
    // Révision espacée : pour chaque question, la version la plus récente (champ t)
    for (const [cle, val] of Object.entries(objet(attente.revisions))) {
      if (!base.revisions[cle] || (val && val.t >= (base.revisions[cle].t || 0))) base.revisions[cle] = val;
    }
    return base;
  }

  // Le document en ligne (ou null) + les changements de ce navigateur → la progression fusionnée.
  // migrer (facultatif) = migrerAnciennesCles d'essentiel.js : anciennes données repérées par l'énoncé → ids.
  // extras (facultatif) = extrasLocaux() : série de jours, objectif et étoiles fusionnés en plus (f.extras)
  function fusionner(enLigne, attente, migrer, extras) {
    const d = objet(enLigne);
    const base = {
      progression: texteJson(d.progression), temps: texteJson(d.progressionT),
      records: texteJson(d.records), profil: Object.assign({}, objet(d.profil)), revisions: texteJson(d.revisions)
    };
    const f = fusionnerDonnees(base, attente);
    if (typeof migrer === "function") migrer(f.progression, f.temps, f.revisions);
    if (extras) f.extras = fusionnerExtras(enLigne, extras);
    return f;
  }

  // ---------- 3 bis. Série de jours, objectif du jour, étoiles de l'Atelier (calcul pur) ----------
  // Ces trois données ne passent pas par « attente » : à chaque synchronisation, l'état complet de ce navigateur
  // est fusionné avec l'en-ligne. Rien n'est compté deux fois : chaque appareil garde ses propres jours en ligne
  // (sous son numéro), l'objectif le plus récent gagne, le meilleur nombre d'étoiles gagne.
  const derniersJours = j => {
    const garde = {};
    Object.keys(objet(j)).sort().slice(-JOURS_GARDES).forEach(k => { if (j[k] && typeof j[k] === "object") garde[k] = j[k]; });
    return garde;
  };
  // Additionne des comptes par jour { jour: { n, j, ok } } : n et j additionnés, ok si l'un l'a
  function additionnerJours(listes) {
    const total = {};
    for (const l of listes) for (const [k, e] of Object.entries(objet(l))) {
      if (!e || typeof e !== "object") continue;
      const t = total[k] || (total[k] = { n: 0 });
      t.n += Number(e.n) || 0;
      if (e.j !== undefined) t.j = (t.j || 0) + (Number(e.j) || 0);
      if (e.ok) t.ok = true;
    }
    return total;
  }
  // local = { appareil, jours, objectif, objectifT, traces } (état de ce navigateur)
  // Rend { jours (en ligne, par appareil), joursAutres (les autres appareils additionnés), objectif: { valeur, t }, traces }
  function fusionnerExtras(enLigne, local) {
    const d = objet(enLigne);
    // Série de jours : cet appareil fait foi pour lui-même ; les autres sont gardés tels quels
    const tous = {};
    for (const [app, j] of Object.entries(texteJson(d.jours))) { const g = derniersJours(j); if (Object.keys(g).length) tous[app] = g; }
    const mesJours = derniersJours(local.jours);
    if (Object.keys(mesJours).length) tous[local.appareil] = mesJours; else delete tous[local.appareil];
    // Au plus 6 appareils : ceux qui ont répondu le plus récemment (celui-ci toujours gardé)
    const dernier = app => Object.keys(tous[app]).sort().pop() || "";
    const gardes = Object.keys(tous).filter(a => a !== local.appareil).sort((a, b) => dernier(b).localeCompare(dernier(a)) || a.localeCompare(b))
      .slice(0, APPAREILS_GARDES - (tous[local.appareil] ? 1 : 0));
    const jours = {};
    for (const a of Object.keys(tous).sort()) if (a === local.appareil || gardes.includes(a)) jours[a] = tous[a];
    const joursAutres = additionnerJours(Object.keys(jours).filter(a => a !== local.appareil).map(a => jours[a]));
    // Objectif : le choix le plus récent gagne ; un choix sans heure (ancienne version) ne remplace pas l'en-ligne
    const oE = texteJson(d.objectif), vL = Number(local.objectif) || 0, tL = Number(local.objectifT) || 0;
    const objectif = vL && (!oE.valeur || tL > (Number(oE.t) || 0)) ? { valeur: vL, t: tL } : (oE.valeur ? { valeur: Number(oE.valeur), t: Number(oE.t) || 0 } : {});
    // Étoiles : le meilleur gagne, des deux côtés
    const traces = Object.assign({}, texteJson(d.traces));
    for (const [k, v] of Object.entries(objet(local.traces))) if (typeof v === "number" && (traces[k] === undefined || v > traces[k])) traces[k] = v;
    // Thèmes « Pas encore vu en cours » : pour chaque thème, le choix le plus récent gagne
    const pasVu = fusionnerPasVu(texteJson(d.pasVu), local.pasVu);
    // Montures à collectionner : rien de gagné ne se perd, la monture choisie le plus récemment gagne
    const montures = fusionnerMontures(texteJson(d.montures), local.montures);
    // Définitions : pour chaque carte, la réponse la plus récente gagne
    const definitions = fusionnerDefinitions(texteJson(d.definitions), local.definitions);
    // Mode histoire : le meilleur score de chaque case gagne, les cases déjà fêtées sont réunies
    const histoire = fusionnerHistoire(texteJson(d.histoire), local.histoire);
    // Licence pro : pour chaque question et chaque photo, la réponse la plus récente gagne
    const licence = fusionnerLicence(texteJson(d.licence), local.licence);
    return { jours, joursAutres, objectif, traces, pasVu, montures, definitions, histoire, licence };
  }
  // { "U41/Suites": { v: 1 coché | 0 décoché, t: heure du choix } } : le plus récent gagne, thème par thème.
  // Au plus 300 thèmes, noms de 120 caractères au plus (le site en a une soixantaine).
  function fusionnerPasVu(a, b) {
    const r = {};
    for (const source of [objet(a), objet(b)]) for (const [k, e] of Object.entries(source)) {
      if (!e || typeof e !== "object" || k.length > 120) continue;
      const t = Number(e.t) || 0;
      if (!r[k] || t > r[k].t) r[k] = { v: e.v ? 1 : 0, t };
    }
    const cles = Object.keys(r).sort((x, y) => r[y].t - r[x].t).slice(0, 300), garde = {};
    cles.sort().forEach(k => { garde[k] = r[k]; });
    return garde;
  }
  // Montures (montures.js, etuis.js) : { g: { "n": jour gagné }, v: [montures déjà montrées], p: portée, pt: heure du choix,
  //   e: { étui: 0 il attend | n la monture qu'il a donnée, debut: jour des premiers étuis }, c: [étuis depuis la dernière épique, heure],
  //   j, s, h: règles d'avant les étuis }. Gagnées : le jour le plus ancien ; jours, vues et étuis : réunis ; portée : la plus récente.
  // Un étui ouvert quelque part l'est partout. Un étui d'un jour, une fois ouvert, est oublié au bout de 40 jours (son nom ne
  // peut plus revenir) ; 400 étuis au plus, ceux qui attendent d'abord.
  const MONTURE_MAX = 400, ETUIS_GARDES = 400, ETUI = /^(\d{4}-\d{2}-\d{2}\/(s\d|[a-z]{4,10})|(theme|palier|ami|or)\/.{1,60})$/;
  function fusionnerMontures(a, b) {
    a = objet(a); b = objet(b);
    const n = x => Number.isInteger(Number(x)) && Number(x) >= 1 && Number(x) <= MONTURE_MAX && !(Number(x) > 80 && Number(x) <= 100);   // 81 à 100 : jamais attribués
    const jour = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
    const g = {};
    for (const src of [objet(a.g), objet(b.g)]) for (const [k, v] of Object.entries(src)) if (n(k) && jour(v) && (!g[k] || v < g[k])) g[k] = v;
    const liste = (x, ok) => (Array.isArray(x) ? x.filter(ok) : []);
    const j = [...new Set([...liste(a.j, jour), ...liste(b.j, jour)])].sort().slice(-400);
    const v = [...new Set([...liste(a.v, n), ...liste(b.v, n)].map(Number))].sort((x, y) => x - y);
    const pa = Number(a.pt) || 0, pb = Number(b.pt) || 0, choix = pb > pa || (pb === pa && !n(a.p)) ? b : a;
    const r = { g, j, v, p: n(choix.p) ? Number(choix.p) : 0, pt: Math.max(pa, pb), s: Math.max(Number(a.s) || 0, Number(b.s) || 0) };
    if (a.h || b.h) r.h = 1;
    // Les étuis
    const e = {}, limite = new Date(); limite.setDate(limite.getDate() - 40);
    const vieux = limite.getFullYear() + "-" + String(limite.getMonth() + 1).padStart(2, "0") + "-" + String(limite.getDate()).padStart(2, "0");
    for (const src of [objet(a.e), objet(b.e)]) for (const [k, x] of Object.entries(src)) if (ETUI.test(k) && (x === 0 || n(x))) e[k] = Math.max(e[k] || 0, x);
    const debuts = [Number(objet(a.e).debut) || 0, Number(objet(b.e).debut) || 0].filter(Boolean);
    const garder = Object.keys(e).filter(k => !(e[k] && /^\d/.test(k) && k.slice(0, 10) < vieux))
      .sort((x, y) => (e[x] ? 1 : 0) - (e[y] ? 1 : 0) || (/^\d/.test(x) ? 1 : 0) - (/^\d/.test(y) ? 1 : 0) || (x < y ? 1 : -1)).slice(0, ETUIS_GARDES);
    if (debuts.length || garder.length) {
      r.e = {};
      garder.sort().forEach(k => { r.e[k] = e[k]; });
      if (debuts.length) r.e.debut = Math.min(...debuts);
    }
    const ca = Array.isArray(a.c) ? a.c.map(Number) : [0, 0], cb = Array.isArray(b.c) ? b.c.map(Number) : [0, 0], c = (cb[1] || 0) > (ca[1] || 0) ? cb : ca;
    if (c[1]) r.c = [Math.min(99, Math.max(0, Math.floor(c[0]) || 0)), c[1]];
    return r;
  }
  // Les montures de ce navigateur, leur copie comprise
  const lireMontures = () => fusionnerMontures(lireJson("montures"), lireJson("montures-copie"));
  function ecrireMontures(m) { const t = JSON.stringify(m); ecrireTexte("montures", t); ecrireTexte("montures-copie", t); }
  // Définitions (definitions.js) : { "D-U5-001": { s: 1 sue | 0 à revoir, t: heure de la réponse, b: tiroir 1 à 3, m?: heure d'une annulation } }.
  // Pour chaque carte, la plus récente gagne (m si la réponse a été annulée, sinon t). Une réponse annulée sur une carte
  // jamais vue laisse { m } sans s : la carte redevient « pas encore vue » partout, au lieu de revenir de l'autre appareil.
  // À heure égale (anciennes données sans heure), la règle la plus sûre : le tiroir le plus bas gagne (la carte revient plus tôt).
  // Au plus 1500 cartes (les plus récentes), ids de 16 caractères au plus (« D-U41-001 » en a 9) ; seuls s, t, b, m sont gardés.
  function fusionnerDefinitions(a, b) {
    const heure = e => Number(e.m) || Number(e.t) || 0;
    const tiroir = e => (e.s === undefined ? 0 : e.b >= 1 ? e.b : e.s ? 2 : 1);
    const propre = e => {
      if (!e || typeof e !== "object" || Array.isArray(e)) return null;
      const r = {};
      if (e.s !== undefined) r.s = e.s ? 1 : 0;
      if (Number(e.t) > 0) r.t = Number(e.t);
      if (r.s !== undefined && Number.isInteger(Number(e.b)) && Number(e.b) >= 1 && Number(e.b) <= 9) r.b = Number(e.b);
      if (Number(e.m) > 0) r.m = Number(e.m);
      return r.s !== undefined || r.m ? r : null;
    };
    const r = {};
    for (const source of [objet(a), objet(b)]) for (const [k, brut] of Object.entries(source)) {
      const e = propre(brut);
      if (!e || k.length > 16) continue;
      const deja = r[k];
      if (!deja || heure(e) > heure(deja) || (heure(e) === heure(deja) && tiroir(e) < tiroir(deja))) r[k] = e;
    }
    const cles = Object.keys(r).sort((x, y) => heure(r[y]) - heure(r[x]) || x.localeCompare(y)).slice(0, DEFINITIONS_GARDEES), garde = {};
    cles.sort().forEach(k => { garde[k] = r[k]; });
    return garde;
  }
  // Mode histoire (histoire.js) : { scores: { "P2-4": 4, "U3-P1-2": 5 }, vus: ["P1-1", …] }. scores = meilleur nombre de bonnes
  // réponses sur 5 de chaque case de QCM ; vus = cases dont la réussite a déjà été fêtée (le personnage y est déjà passé).
  // Le meilleur score gagne, les cases vues sont réunies. Ids de 16 caractères au plus (« U43-P4-12 » en a 9), 600 cases au plus.
  function fusionnerHistoire(a, b) {
    a = objet(a); b = objet(b);
    const id = k => typeof k === "string" && k.length <= 16 && /^(U\d{1,2}-)?P\d{1,2}-\d{1,2}$/.test(k);
    const scores = {};
    for (const src of [objet(a.scores), objet(b.scores)]) for (const [k, v] of Object.entries(src)) {
      const n = Number(v);
      if (id(k) && Number.isInteger(n) && n >= 0 && n <= 5 && (scores[k] === undefined || n > scores[k])) scores[k] = n;
    }
    const liste = x => (Array.isArray(x) ? x.filter(id) : []);
    const vus = [...new Set([...liste(a.vus), ...liste(b.vus)])].sort().slice(0, 600);
    const garde = {};
    Object.keys(scores).sort().slice(0, 600).forEach(k => { garde[k] = scores[k]; });
    return { scores: garde, vus };
  }
  // Licence pro (licence-suivi.js) : { qcm, vus, rate, rev, rec, t }, sans la série en cours, qui reste sur l'appareil.
  // Carte par carte, la réponse la plus récente gagne (t, en secondes). À heure égale (réponses d'avant ces heures), la règle la plus
  // sûre : raté gagne. Une date de retour connue d'un seul côté est gardée. Photos vues et meilleurs scores : le plus grand.
  // Au plus 1200 cartes (les plus récentes) et 100 scores : le champ en ligne ne peut pas dépasser la limite de firestore.rules.
  const LICENCE_CARTES = 1200, LICENCE_SCORES = 100;
  function fusionnerLicence(a, b) {
    const cle = k => /^[A-Za-z0-9][A-Za-z0-9:_-]{0,29}$/.test(k), photo = k => /^(urgences|vimoc):/.test(k);
    const nombre = (x, max) => (Number.isFinite(Number(x)) && Number(x) > 0 ? Math.min(max, Math.floor(Number(x))) : 0);
    const cotes = [objet(a), objet(b)].map(s => {
      const qcm = objet(s.qcm), t = objet(s.t), rev = objet(s.rev), rate = objet(s.rate), ratees = new Set();
      for (const c of ["urgences", "vimoc"]) for (const id of (Array.isArray(rate[c]) ? rate[c] : [])) ratees.add(c + ":" + id);
      const juste = r => Array.isArray(r) && Number.isInteger(r[0]) && r[0] >= 0 && r[0] <= 9 && (r[1] === "" || /^\d{4}-\d{2}-\d{2}$/.test(r[1]));
      const cartes = {};
      for (const k of new Set([...Object.keys(qcm), ...Object.keys(t), ...Object.keys(rev), ...ratees])) {
        if (cle(k)) cartes[k] = { t: nombre(t[k], 1e11), faux: photo(k) ? ratees.has(k) : k in qcm ? !qcm[k] : null, rev: juste(rev[k]) ? [rev[k][0], rev[k][1]] : null };
      }
      return { cartes, vus: objet(s.vus), rec: objet(s.rec) };
    });
    const [A, B] = cotes, cartes = {};
    for (const k of new Set([...Object.keys(A.cartes), ...Object.keys(B.cartes)])) {
      const x = A.cartes[k], y = B.cartes[k];
      if (!x || !y) { cartes[k] = x || y; continue; }
      const g = x.t !== y.t ? (x.t > y.t ? x : y) : x.faux !== y.faux ? (x.faux ? x : y) : x.rev && y.rev ? (x.rev[0] <= y.rev[0] ? x : y) : x.rev ? x : y, p = g === x ? y : x;
      cartes[k] = { t: g.t, faux: g.faux === null ? p.faux : g.faux, rev: g.rev || p.rev };
    }
    const r = { qcm: {}, vus: {}, rate: { urgences: [], vimoc: [] }, rev: {}, rec: {}, t: {} };
    for (const k of Object.keys(cartes).sort((x, y) => cartes[y].t - cartes[x].t || (x < y ? -1 : 1)).slice(0, LICENCE_CARTES).sort()) {
      const c = cartes[k];
      if (photo(k)) { if (c.faux) r.rate[k.split(":")[0]].push(k.slice(k.indexOf(":") + 1)); }
      else if (c.faux !== null) r.qcm[k] = c.faux ? 0 : 1;
      if (c.rev) r.rev[k] = c.rev;
      if (c.t) r.t[k] = c.t;
    }
    for (const [champ, garde, max, long] of [["vus", LICENCE_CARTES / 2, 9999, 24], ["rec", LICENCE_SCORES, 100, 80]]) {
      const ids = [...new Set([...Object.keys(A[champ]), ...Object.keys(B[champ])])].filter(k => k.length <= long && !k.startsWith("__")).sort().slice(0, garde);
      for (const k of ids) { const n = Math.max(nombre(A[champ][k], max), nombre(B[champ][k], max)); if (n || champ === "rec") r[champ][k] = n; }
    }
    return r;
  }
  const licenceIci = () => fusionnerLicence(lireJson("licence"), null);      // rangée, sans la série en cours
  // L'état de ce navigateur pour fusionnerExtras (crée le numéro d'appareil la première fois)
  function extrasLocaux() {
    let appareil = lireTexte("appareil");
    if (!appareil) { appareil = "a" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); ecrireTexte("appareil", appareil); }
    return { appareil, jours: lireJson("jours"), objectif: lireTexte("objectif"), objectifT: lireTexte("objectif-t"), traces: lireJson("traces"), pasVu: lireJson("pas-vu"), montures: lireMontures(), definitions: lireJson("definitions"), histoire: lireJson("histoire"), licence: lireJson("licence") };
  }
  // Réponses de chaque jour, tous appareils réunis : ce navigateur (« jours ») + les autres (« jours-autres »).
  // ok = objectif atteint sur un appareil, ou total du jour au moins égal à l'objectif actuel.
  function lireJoursTous() {
    const total = additionnerJours([lireJson("jours"), lireJson("jours-autres")]), objectif = Number(lireTexte("objectif")) || 0;
    if (objectif) for (const e of Object.values(total)) if (e.n >= objectif) e.ok = true;
    return total;
  }

  // La progression fusionnée → les champs du document Firestore (même format qu'avant le coffre ; « maj » est ajouté par compte.js)
  // Les champs en plus (jours, objectif, traces, pasVu, montures, definitions, histoire, licence) n'existent que si la fusion les a calculés.
  const versEnLigne = f => Object.assign({
    progression: JSON.stringify(f.progression),
    progressionT: JSON.stringify(f.temps),
    records: JSON.stringify(f.records),
    revisions: JSON.stringify(f.revisions),
    profil: f.profil
  }, f.extras ? {
    jours: JSON.stringify(f.extras.jours),
    objectif: JSON.stringify(f.extras.objectif),
    traces: JSON.stringify(f.extras.traces),
    pasVu: JSON.stringify(f.extras.pasVu || {}),
    montures: JSON.stringify(f.extras.montures || {}),
    definitions: JSON.stringify(f.extras.definitions || {}),
    histoire: JSON.stringify(f.extras.histoire || { scores: {}, vus: [] }),
    licence: JSON.stringify(f.extras.licence || {})
  } : {});

  // ---------- 4. La synchronisation ----------
  // Appareil prêté ou partagé (CDI, iPad familial) : le travail resté dans ce navigateur appartient au dernier compte
  // connecté ici (« compte-uid », ou « compte-precedent » après une déconnexion). Un AUTRE compte qui se connecte ne le
  // récupère jamais : il est effacé d'ici (il reste dans le compte en ligne de son propriétaire), puis le nouveau compte
  // arrive tel qu'il est en ligne. Un élève qui n'a jamais eu de compte ici garde tout : son travail part dans le compte créé.
  function dernierCompte() { return lireTexte("compte-uid") || lireTexte("compte-precedent"); }
  function travailDUnAutreCompte(uid) { const d = dernierCompte(); return !!d && d !== uid; }
  // À la connexion, avant toute lecture du travail local (compte.js). Rend true si le travail d'un autre compte a été effacé.
  function preparerCompte(uid) {
    if (!uid || !travailDUnAutreCompte(uid)) return false;
    effacerTravail();
    return true;
  }
  // À la déconnexion : ce navigateur n'est plus connecté, mais se souvient à qui appartient le travail resté ici
  function quitterCompte(uid) {
    const d = uid || lireTexte("compte-uid");
    if (d) ecrireTexte("compte-precedent", d);
    ecrireTexte("compte-uid", null);
  }

  // transaction(miseAJour) : lit le document en ligne, appelle miseAJour(documentOuNull) qui rend les champs
  // à écrire, les écrit, et rend { nouveau: true si le document n'existait pas }. Elle peut appeler miseAJour
  // plusieurs fois (Firestore recommence une transaction gênée) : miseAJour ne modifie donc rien en dehors.
  // Rend { nouveau, change } : change = un autre appareil a apporté du nouveau.
  async function synchroniser(uid, transaction, migrer) {
    preparerCompte(uid);                     // déjà fait par compte.js à la connexion ; ici par sécurité (et pour les tests)
    const premiereFois = lireTexte("compte-uid") !== uid;
    const attente = premiereFois
      ? { progression: lireJson("progression"), "progression-t": lireJson("progression-t"), records: lireJson("records"), profil: lireJson("profil"), revisions: lireJson("revisions") }
      : lireJson("attente");
    const attenteAvant = lireTexte("attente"), extras = extrasLocaux();
    let fusion = null;
    const r = await transaction(enLigne => {
      // Premier envoi depuis ce navigateur : si le compte a déjà un pseudo, son profil gagne (pseudo, personnage tapés ici
      // avant de se connecter ne l'écrasent pas) ; le profil d'ici ne remplit que ce que le compte n'a pas.
      // Ensuite, un changement fait ici (crayon du profil) passe par « attente » et gagne, comme avant.
      const profilEnLigne = objet(objet(enLigne).profil);
      const a = premiereFois && String(profilEnLigne.pseudo || "").trim()
        ? Object.assign({}, attente, { profil: Object.assign({}, objet(attente.profil), profilEnLigne) }) : attente;
      fusion = fusionner(enLigne, a, migrer, extras);
      return versEnLigne(fusion);
    });

    const autresAvant = () => [lireJson("jours-autres"), lireTexte("objectif"), lireJson("traces"), lireJson("pas-vu"), lireJson("montures"), lireJson("definitions"), lireJson("histoire"), licenceIci()];
    const avant = JSON.stringify([lireJson("progression"), lireJson("records"), lireJson("profil"), lireJson("revisions"), autresAvant()]);
    // Une réponse donnée PENDANT l'envoi est dans « attente » mais pas dans la fusion : on la remet par-dessus,
    // et on garde l'attente pour le prochain envoi (renvoyer un changement déjà parti ne change rien).
    const bouge = lireTexte("attente") !== attenteAvant;
    const local = bouge ? fusionnerDonnees(JSON.parse(JSON.stringify(fusion)), lireJson("attente")) : fusion;
    ecrireJson("revisions", local.revisions);
    ecrireJson("progression", local.progression);
    ecrireJson("progression-t", local.temps);
    ecrireJson("records", local.records);
    ecrireJson("profil", local.profil);
    // Série de jours des autres appareils, objectif, étoiles. Ce qui a bougé ici PENDANT l'envoi est gardé :
    // une étoile gagnée entre-temps (le meilleur gagne), un objectif choisi entre-temps (plus récent).
    const x = fusion.extras;
    ecrireJson("jours-autres", x.joursAutres);
    if (x.objectif.valeur && (Number(lireTexte("objectif-t")) || 0) <= x.objectif.t) {
      ecrireTexte("objectif", String(x.objectif.valeur));
      if (x.objectif.t) ecrireTexte("objectif-t", String(x.objectif.t));
    }
    const etoiles = Object.assign({}, x.traces);
    for (const [k, v] of Object.entries(lireJson("traces"))) if (typeof v === "number" && (etoiles[k] === undefined || v > etoiles[k])) etoiles[k] = v;
    ecrireJson("traces", etoiles);
    // Thèmes pas encore vus : une case cochée ici pendant l'envoi est plus récente, elle est gardée
    ecrireJson("pas-vu", fusionnerPasVu(x.pasVu, lireJson("pas-vu")));
    // Montures : une monture gagnée ou choisie ici pendant l'envoi est gardée
    const montures = fusionnerMontures(x.montures, lireMontures());
    if (lireTexte("montures") !== null || Object.keys(montures.g).length || montures.j.length || montures.e) ecrireMontures(montures);
    // Définitions : une carte notée ici pendant l'envoi est plus récente, elle est gardée
    const definitions = fusionnerDefinitions(x.definitions, lireJson("definitions"));
    if (lireTexte("definitions") !== null || Object.keys(definitions).length) ecrireJson("definitions", definitions);
    // Mode histoire : une case gagnée ici pendant l'envoi est gardée (le meilleur gagne)
    const histoire = fusionnerHistoire(x.histoire, lireJson("histoire"));
    if (lireTexte("histoire") !== null || Object.keys(histoire.scores).length || histoire.vus.length) ecrireJson("histoire", histoire);
    // Licence pro : une réponse donnée ici pendant l'envoi est plus récente, elle est gardée ; la série en cours ne bouge pas
    const licence = fusionnerLicence(x.licence, lireJson("licence"));
    if (lireTexte("licence") !== null || Object.keys(licence.qcm).length || Object.keys(licence.vus).length) ecrireJson("licence", Object.assign(lireJson("licence"), licence));
    ecrireTexte("compte-uid", uid);
    ecrireTexte("compte-precedent", null);
    if (!bouge) ecrireJson("attente", {});
    const apres = JSON.stringify([local.progression, local.records, local.profil, local.revisions, autresAvant()]);
    return { nouveau: !!(r && r.nouveau), change: avant !== apres };
  }

  return { CLES, SYNCHRO, lireTexte, ecrireTexte, lireJson, ecrireJson, marquerEnAttente, effacerTravail, preparerCompte, quitterCompte,
    fusionner, fusionnerDonnees, versEnLigne, synchroniser, fusionnerExtras, fusionnerMontures, lireMontures, ecrireMontures, fusionnerDefinitions, fusionnerHistoire, fusionnerLicence, additionnerJours, lireJoursTous };
})();
