// ==============================================================
//  LISTE DES ÉPREUVES du BTS OL (ne pas toucher sauf pour en ajouter).
//  Les questions sont dans un fichier par épreuve : questions-U5.js, etc.
// ==============================================================

// page: "echauffement" : la page de l'épreuve dans le QCM met d'abord en avant l'Atelier, les cas et les
// Spécificités ; le QCM vient ensuite, comme échauffement.
const EPREUVES = [
  { code: "U41", nom: "Mathématiques", detail: "E4 · CCF" },
  { code: "U42", nom: "Optique géométrique et physique", court: "OGP", detail: "E4 · écrit 2 h · coef 3", page: "echauffement" },
  { code: "U43", nom: "Étude technique des systèmes optiques", court: "ETSO", detail: "E4 · écrit 2 h · coef 3", page: "echauffement" },
  { code: "U5",  nom: "Analyse de la vision", detail: "E5 · écrit 3 h · coef 6" },
  { code: "U3",  nom: "Économie et gestion de l'entreprise", detail: "E3 · écrit 3 h · coef 5", page: "echauffement" }
];

// Année où un thème est vu en cours. 2 = 2e année : pour un élève de 1re année, ces thèmes passent
// en fin de liste, sous « Vu en 2e année » (jamais cachés). Un thème absent = 1re année.
// Chaque école a sa progression : l'élève corrige avec « Vu en cours ? » (qcm.html).
// U41 : référentiel BTS OL (contenu des deux CCF de maths). U5 : progression proposée par éduscol (juin 2024) ;
// un thème qui mélange les deux années est classé selon la plupart de ses questions. U42, U43, U3 : aucun
// texte officiel, découpage logique (bases d'abord, optique physique et instruments ensuite) du 3 déc. 2026.
const ANNEES_THEMES = {
  U41: { "Calcul intégral": 2, "Équations différentielles": 2, "Lois de probabilité": 2, "Estimation et tests": 2 },
  U42: { "Loupe et microscope": 2, "Lunettes afocales": 2, "Ouverture et résolution": 2, "Interférences et réseaux": 2,
         "Polarisation": 2, "Transmission et antireflet": 2 },
  U43: { "Étude des champs": 2, "Grossissement et photo": 2, "Aberrations": 2, "Skiascopie": 2, "Œil astigmate": 2, "Œil et instrument": 2 },
  U5:  { "Worth": 2, "Masquage et phories": 2, "Lentilles": 2, "Anisométropie": 2 },
  U3:  { "Analyse financière": 2, "Seuil de rentabilité": 2, "Investissement et financement": 2, "Droit du travail": 2 }
};
// Questions qui ne suivent pas l'année de leur thème (vision, d'après éduscol). 1 = 1re année, 2 = 2e année.
// Dans une série, un élève de 1re année a d'abord les questions de 1re année. Ids jamais réutilisés (ids-attribues.json).
const ANNEES_QUESTIONS = {
  // « Lentilles » (2e année) : kératométrie, film et ménisque lacrymal, passage lunettes-lentilles = 1re année
  "U5-034": 1, "U5-035": 1, "U5-036": 1, "U5-038": 1, "U5-196": 1, "U5-210": 1, "U5-211": 1, "U5-245": 1,
  "U5-289": 1, "U5-316": 1, "U5-322": 1,
  // « Anisométropie » (2e année) : aniséiconie, images rétiniennes, amblyopie = 1re année
  "U5-016": 1, "U5-018": 1, "U5-022": 1, "U5-061": 1, "U5-216": 1, "U5-217": 1, "U5-257": 1, "U5-262": 1,
  "U5-292": 1, "U5-312": 1, "U5-323": 1,
  // Thèmes de 1re année : équilibre bioculaire et binoculaire, prismes, Parinaud, strabisme, lentilles = 2e année
  "U5-032": 2, "U5-193": 2, "U5-222": 2, "U5-307": 2, "U5-274": 2, "U5-253": 2, "U5-191": 2, "U5-234": 2
};

// Chaque fichier questions-XX.js ajoute ses questions dans cette liste.
const QUESTIONS = [];

// Chaque fichier definitions-XX.js ajoute ses définitions dans cette liste
// (page definitions.html). sessions : années où elle est tombée ; [] = probable.
const DEFINITIONS = [];

// Chaque fichier specificites-XX.js ajoute ici la fiche « Spécificités » de son épreuve
// (affichée en haut de l'épreuve dans le QCM). Format : notes/coordination/etape1-formats.md.
const SPECIFICITES = [];

// Mini-cas pratiques : déclarés dans le fichier de questions de l'épreuve (CAS.push),
// leurs questions portent cas: "CAS-U5-01" et etape: 1, 2, 3…
const CAS = [];

// Sujets blancs : un sujet écrit d'avance, construit comme la vraie épreuve (situation de départ, documents,
// parties A, B, C… notées sur 20). Chaque fichier sujets-XX.js (chargé après les questions) fait SUJETS.push
// et QUESTIONS.push de ses questions, qui portent sujet: "SUJET-U5-01", partie: "A" et etape: 1, 2, 3…
// Format : notes/coordination/sujet-blanc.md. Ces questions ne sortent que dans leur sujet (et dans « À revoir »).
const SUJETS = [];

// Niveaux de l'Atelier des tracés : chaque fichier traces-XX.js (chargé par traces.html)
// ajoute ses niveaux ici. Format : notes/coordination/etape2-formats.md.
const TRACES = [];
