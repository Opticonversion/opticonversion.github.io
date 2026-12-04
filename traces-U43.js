// ==============================================================
//  ATELIER DES TRACÉS · Étude technique des systèmes optiques (U43)
//  Montages et chiffres à Opticonversion. Les réponses ne sont jamais écrites ici :
//  le moteur les calcule (relation de conjugaison, lentille après lentille).
//  Les id (U43-1, U43-2…) ne changent jamais : les étoiles des élèves y sont rangées.
// ==============================================================

TRACES.push({
  "id": "U43-1",
  "epreuve": "U43",
  "chapitre": "Chaîne des images",
  "titre": "Le microscope de poche : objectif puis oculaire",
  "regle": "Dans une chaîne de lentilles, l'image donnée par la première lentille devient l'objet de la suivante. On traite les lentilles une par une, dans le sens de la lumière.",
  "consigne": "Trouve l'image B₁ donnée par l'objectif Ob, puis l'image finale B₂ donnée par l'oculaire Oc.",
  "theme": "Chaîne des conjugués",
  "systeme": {
    "objet": {
      "x": -30,
      "h": 4
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 20
      },
      {
        "type": "lentille",
        "nom": "Oc",
        "x": 90,
        "f": 40
      }
    ]
  },
  "vue": {
    "xmin": -60,
    "xmax": 140,
    "hmax": 36,
    "carreauX": 10,
    "carreauY": 4
  },
  "etapes": [
    {
      "action": "rayon",
      "apres": "Ob",
      "rayon": {
        "depuis": "B",
        "par": "parallele"
      },
      "texte": "Le rayon issu de B, parallèle à l'axe : que devient-il après l'objectif ?"
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "Ob",
      "tolerance": 0.8,
      "texte": "Place B₁, l'image de B par l'objectif."
    },
    {
      "action": "rayon",
      "apres": "Oc",
      "rayon": {
        "depuis": "B1",
        "par": "O"
      },
      "texte": "Le rayon issu de B₁ qui passe par le centre de l'oculaire : que devient-il ?"
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "Oc",
      "rayons": [
        "parallele",
        "O"
      ],
      "prolonger": true,
      "tolerance": 0.8,
      "texte": "Place B₂, l'image finale. Attention : elle peut être virtuelle."
    }
  ],
  "conclusion": "B₁ est entre le foyer objet de l'oculaire et l'oculaire : l'image finale est virtuelle, droite par rapport à B₁ et agrandie. C'est le principe du microscope."
});

TRACES.push({
  "id": "U43-2",
  "epreuve": "U43",
  "chapitre": "Chaîne des images",
  "titre": "Deux lentilles, sans rayon donné",
  "regle": "Pour placer une image sans aide, trace toi-même deux rayons particuliers : le rayon parallèle à l'axe (il ressort par F') et le rayon qui passe par le centre (il n'est pas dévié).",
  "consigne": "Place B₁ puis B₂, puis calcule la position de l'image finale par rapport à L2.",
  "theme": "Chaîne des conjugués",
  "systeme": {
    "objet": {
      "x": -120,
      "h": 10
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "L1",
        "x": 0,
        "f": 60
      },
      {
        "type": "lentille",
        "nom": "L2",
        "x": 170,
        "f": 30
      }
    ]
  },
  "vue": {
    "xmin": -140,
    "xmax": 260,
    "hmax": 20,
    "carreauX": 20,
    "carreauY": 5
  },
  "etapes": [
    {
      "action": "placer",
      "quoi": "image",
      "apres": "L1",
      "tolerance": 1
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "L2",
      "tolerance": 1
    },
    {
      "action": "calcul",
      "grandeur": "OA'",
      "apres": "L2",
      "decimales": 0,
      "unite": "mm",
      "texte": "Calcule O₂A₂, la position de l'image finale par rapport à L2."
    }
  ],
  "conclusion": "Deux images réelles successives : l'image finale est droite par rapport à l'objet, car chaque lentille la renverse une fois."
});

TRACES.push({
  "id": "U43-3",
  "epreuve": "U43",
  "chapitre": "Chaîne des images",
  "titre": "La lunette terrestre : trois lentilles",
  "regle": "Une lunette terrestre ajoute une lentille entre l'objectif et l'oculaire (le véhicule) pour redresser l'image. La méthode ne change pas : une lentille à la fois.",
  "consigne": "Suis l'image à travers l'objectif L1, le véhicule L2 et l'oculaire L3.",
  "theme": "Chaîne des conjugués",
  "systeme": {
    "objet": {
      "x": -100,
      "h": 6
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "L1",
        "x": 0,
        "f": 50
      },
      {
        "type": "lentille",
        "nom": "L2",
        "x": 160,
        "f": 40
      },
      {
        "type": "lentille",
        "nom": "L3",
        "x": 300,
        "f": 30
      }
    ]
  },
  "vue": {
    "xmin": -120,
    "xmax": 360,
    "hmax": 40,
    "carreauX": 20,
    "carreauY": 5
  },
  "etapes": [
    {
      "action": "rayon",
      "apres": "L1",
      "rayon": {
        "depuis": "B",
        "par": "O"
      }
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "L1",
      "tolerance": 0.8
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "L2",
      "rayons": [
        "parallele",
        "O"
      ],
      "tolerance": 0.8
    },
    {
      "action": "rayon",
      "apres": "L3",
      "rayon": {
        "depuis": "B2",
        "par": "parallele"
      }
    },
    {
      "action": "placer",
      "quoi": "image",
      "apres": "L3",
      "rayons": [
        "parallele",
        "O"
      ],
      "prolonger": true,
      "tolerance": 0.8
    }
  ],
  "conclusion": "Après le véhicule, l'image B₂ est de nouveau droite. L'oculaire en donne une image virtuelle agrandie, dans le même sens que l'objet : c'est l'intérêt d'une lunette terrestre."
});

TRACES.push({
  "id": "U43-4",
  "epreuve": "U43",
  "chapitre": "Pupille",
  "titre": "L'objectif photo et son iris",
  "regle": "La pupille d'entrée est le diaphragme (ou son image dans l'espace objet) vu sous le plus petit angle depuis A, le point de l'objet sur l'axe.",
  "consigne": "Les images des diaphragmes dans l'espace objet sont dessinées. Désigne la pupille d'entrée.",
  "theme": "Étude des champs",
  "systeme": {
    "objet": {
      "x": -130,
      "h": 10
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 100,
        "rayon": 15
      },
      {
        "type": "diaphragme",
        "nom": "Iris",
        "x": 25,
        "rayon": 5
      },
      {
        "type": "diaphragme",
        "nom": "D",
        "x": 45,
        "rayon": 10
      }
    ]
  },
  "vue": {
    "xmin": -150,
    "xmax": 120,
    "hmax": 25,
    "carreauX": 10,
    "carreauY": 5
  },
  "etapes": [
    {
      "action": "designer",
      "quoi": "pupille-entree",
      "images": true
    }
  ],
  "conclusion": "L'iris n'est pas le plus grand diaphragme, mais son image est vue sous le plus petit angle depuis A : c'est lui qui limite la lumière qui entre."
});

TRACES.push({
  "id": "U43-5",
  "epreuve": "U43",
  "chapitre": "Pupille",
  "titre": "Le microscope : chercher soi-même les images",
  "regle": "Avant de comparer les angles, il faut ramener chaque diaphragme dans l'espace objet : on cherche son image à travers les lentilles placées avant lui.",
  "consigne": "Place l'image du diaphragme D à travers l'objectif, puis désigne la pupille d'entrée.",
  "theme": "Étude des champs",
  "systeme": {
    "objet": {
      "x": -30,
      "h": 3
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 20,
        "rayon": 6
      },
      {
        "type": "diaphragme",
        "nom": "D",
        "x": 10,
        "rayon": 2.5
      }
    ]
  },
  "vue": {
    "xmin": -40,
    "xmax": 70,
    "hmax": 25,
    "carreauX": 5,
    "carreauY": 2.5
  },
  "etapes": [
    {
      "action": "placer",
      "quoi": "image-diaphragme",
      "diaphragme": "D",
      "tolerance": 0.8,
      "texte": "Place D', l'image du diaphragme D à travers l'objectif."
    },
    {
      "action": "designer",
      "quoi": "pupille-entree"
    }
  ],
  "conclusion": "D est entre l'objectif et son foyer : son image D' est virtuelle, plus loin et plus grande. Vue depuis A, elle reste pourtant sous un angle plus petit que la monture de l'objectif."
});

TRACES.push({
  "id": "U43-6",
  "epreuve": "U43",
  "chapitre": "Champs",
  "titre": "Le champ de pleine lumière d'un objectif",
  "regle": "La lucarne d'entrée est vue sous le plus petit angle depuis le centre de la pupille d'entrée. Le bord du champ de pleine lumière : la droite qui joint deux bords du même côté de la pupille et de la lucarne.",
  "consigne": "Désigne la pupille et la lucarne d'entrée, trace le bord du champ de pleine lumière, puis calcule son rayon dans le plan de l'objet.",
  "theme": "Étude des champs",
  "systeme": {
    "objet": {
      "x": -300,
      "h": 10
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "L",
        "x": 0,
        "f": 100,
        "rayon": 20
      },
      {
        "type": "diaphragme",
        "nom": "D",
        "x": 60,
        "rayon": 6
      }
    ]
  },
  "vue": {
    "xmin": -320,
    "xmax": 180,
    "hmax": 100,
    "carreauX": 20,
    "carreauY": 10
  },
  "etapes": [
    {
      "action": "designer",
      "quoi": "pupille-entree",
      "images": true
    },
    {
      "action": "designer",
      "quoi": "lucarne-entree",
      "images": true
    },
    {
      "action": "relier",
      "quoi": "champ-pleine-lumiere"
    },
    {
      "action": "calcul",
      "grandeur": "rayon-champ",
      "decimales": 0,
      "unite": "mm",
      "texte": "Calcule le rayon du champ de pleine lumière dans le plan de l'objet."
    }
  ],
  "conclusion": "Tous les points de l'objet à moins de ce rayon de l'axe envoient un faisceau qui remplit toute la pupille : leur image est éclairée au maximum."
});

TRACES.push({
  "id": "U43-7",
  "epreuve": "U43",
  "chapitre": "Champs",
  "titre": "Pleine lumière, champ moyen, champ total",
  "regle": "Champ de pleine lumière : bords du même côté. Champ total : bords opposés. Champ moyen : centre de la pupille et bord de la lucarne.",
  "consigne": "Trace les trois limites du champ de ce petit objectif de microscope.",
  "theme": "Étude des champs",
  "systeme": {
    "objet": {
      "x": -40,
      "h": 4
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 25,
        "rayon": 8
      },
      {
        "type": "diaphragme",
        "nom": "D",
        "x": 12,
        "rayon": 3
      }
    ]
  },
  "vue": {
    "xmin": -50,
    "xmax": 80,
    "hmax": 40,
    "carreauX": 5,
    "carreauY": 4
  },
  "etapes": [
    {
      "action": "designer",
      "quoi": "pupille-entree",
      "images": true
    },
    {
      "action": "designer",
      "quoi": "lucarne-entree",
      "images": true
    },
    {
      "action": "relier",
      "quoi": "champ-pleine-lumiere"
    },
    {
      "action": "relier",
      "quoi": "champ-moyen"
    },
    {
      "action": "relier",
      "quoi": "champ-total"
    }
  ],
  "conclusion": "Entre la pleine lumière et le champ total, c'est le champ de contour : l'image s'assombrit vers le bord. Un diaphragme de champ placé dans le plan d'une image réelle le supprimerait."
});

TRACES.push({
  "id": "U43-8",
  "epreuve": "U43",
  "chapitre": "Faisceau",
  "titre": "Le faisceau utile dans un appareil photo",
  "regle": "Le faisceau utile issu d'un point de l'objet s'appuie sur le bord de la pupille d'entrée, puis traverse tout l'instrument jusqu'à l'image.",
  "consigne": "Trouve la pupille d'entrée, puis choisis le bon faisceau issu de B.",
  "theme": "Étude des champs",
  "systeme": {
    "objet": {
      "x": -150,
      "h": 15
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 50,
        "rayon": 15
      },
      {
        "type": "diaphragme",
        "nom": "Iris",
        "x": 20,
        "rayon": 5
      }
    ]
  },
  "vue": {
    "xmin": -170,
    "xmax": 130,
    "hmax": 24,
    "carreauX": 10,
    "carreauY": 5
  },
  "etapes": [
    {
      "action": "designer",
      "quoi": "pupille-entree",
      "images": true
    },
    {
      "action": "faisceau",
      "depuis": "B"
    }
  ],
  "conclusion": "Le faisceau est limité par l'iris, pas par la monture de l'objectif : c'est l'iris qui règle la quantité de lumière qui entre. Le fermer rend l'image plus sombre."
});

TRACES.push({
  "id": "U43-9",
  "epreuve": "U43",
  "chapitre": "Faisceau",
  "titre": "La lunette astronomique",
  "regle": "Une étoile est à l'infini : son image par l'objectif est dans le plan focal image. Lunette réglée pour un emmétrope : ce plan est aussi le plan focal objet de l'oculaire, le faisceau ressort parallèle.",
  "consigne": "Place l'image intermédiaire de l'étoile, suis un rayon dans l'oculaire, choisis le faisceau utile, puis calcule le grossissement.",
  "theme": "Chaîne des conjugués",
  "systeme": {
    "objet": {
      "infini": true,
      "angle": 2
    },
    "elements": [
      {
        "type": "lentille",
        "nom": "Ob",
        "x": 0,
        "f": 200,
        "rayon": 20
      },
      {
        "type": "lentille",
        "nom": "Oc",
        "x": 240,
        "f": 40,
        "rayon": 12
      }
    ]
  },
  "vue": {
    "xmin": -40,
    "xmax": 300,
    "hmax": 25,
    "carreauX": 20,
    "carreauY": 2.5
  },
  "etapes": [
    {
      "action": "placer",
      "quoi": "image",
      "apres": "Ob",
      "tolerance": 0.8
    },
    {
      "action": "rayon",
      "apres": "Oc",
      "rayon": {
        "depuis": "B1",
        "par": "O"
      }
    },
    {
      "action": "faisceau",
      "depuis": "B"
    },
    {
      "action": "calcul",
      "grandeur": "grossissement",
      "decimales": 0,
      "unite": ""
    }
  ],
  "conclusion": "Grossissement d'une lunette afocale : f'objectif / f'oculaire. Le faisceau ressort parallèle, mais plus incliné : l'étoile paraît vue sous un plus grand angle."
});

// ==============================================================
//  Instrument et œil (ajout du 14/11/2026) : l'œil réduit du moteur (60 δ) entre dans la chaîne des images,
//  dessiné à l'échelle (echelle: true), comme sur les documents réponse d'ETSO. Tombé en 2017, 2018, 2019,
//  2021, 2023, 2024. Même lunette dans les deux niveaux : réglée pour un emmétrope, puis pour un myope.
// ==============================================================
TRACES.push({
  id: "U43-10", epreuve: "U43", chapitre: "Instrument et œil",
  titre: "La lunette et l'œil : jusqu'à la rétine",
  regle: "L'œil prolonge la chaîne des images : A → A₁ (objectif) → A₂ (oculaire) → A₃ (œil). Un œil emmétrope qui n'accommode pas forme sur sa rétine R' l'image d'un objet à l'infini : la lunette est réglée pour lui si A₂ est à l'infini, donc si A₁ est au foyer objet de l'oculaire.",
  consigne: "Lunette réglée pour un œil emmétrope : objectif Ob de f' = 60 mm, oculaire Oc de f' = 20 mm, œil placé 20 mm derrière l'oculaire. L'étoile est vue sous 3°. Suis son image jusqu'à la rétine.",
  theme: "Œil et instrument",
  systeme: { objet: { infini: true, angle: 3 }, elements: [
    { type: "lentille", nom: "Ob", x: 0, f: 60 },
    { type: "lentille", nom: "Oc", x: 80, f: 20 },
    { type: "oeil", nom: "Œil", x: 100, ametropie: 0, echelle: true }
  ] },
  vue: { xmin: -20, xmax: 130, hmax: 6, carreauX: 5, carreauY: 0.5 },
  etapes: [
    { action: "placer", quoi: "image", apres: "Ob", rayons: ["O", "F"], texte: "L'étoile est à l'infini : son image B₁ par l'objectif est dans son plan focal image. Place B₁ au croisement des deux rayons." },
    { action: "rayon", apres: "Oc", rayon: { depuis: "B1", par: "O" }, texte: "Ce rayon part de B₁ et passe par le centre de l'oculaire. Que devient-il ?" },
    { action: "rayon", apres: "Oc", rayon: { depuis: "B1", par: "parallele" }, texte: "Ce rayon part de B₁ parallèlement à l'axe. Par où ressort-il de l'oculaire ?" },
    { action: "placer", quoi: "image", apres: "Œil", rayons: ["O", "F"], texte: "Les rayons sortent parallèles : B₂ est à l'infini. L'œil les fait converger. Place B₃, l'image sur la rétine." },
    { action: "calcul", grandeur: "A'B'", apres: "Œil", decimales: 1, unite: "mm", signe: false, texte: "Calcule la taille de l'image A₃B₃ sur la rétine (sans le signe). Aide : tan α' = |G| × tan α, puis taille = (1/60 m) × tan α'." }
  ],
  conclusion: "B₃ tombe exactement sur la rétine : l'œil emmétrope voit l'étoile nette sans accommoder. Grâce au grossissement de 3, son image sur la rétine est 3 fois plus grande qu'à l'œil nu."
});

TRACES.push({
  id: "U43-11", epreuve: "U43", chapitre: "Instrument et œil",
  titre: "Régler la lunette pour un myope",
  regle: "Un myope qui n'accommode pas voit net un point situé à son remotum R, devant l'œil : HR = 1 / R, avec R la réfraction en δ et HR en mètres. On règle la lunette pour que l'image finale A₂B₂ soit en R : l'oculaire se rapproche de l'objectif, A₁ passe juste après le foyer objet de l'oculaire. Relation de Newton : FA × F'A' = −f'².",
  consigne: "Même lunette (Ob : f' = 60 mm ; Oc : f' = 20 mm), regardée par un myope de −5,00 δ qui n'accommode pas. L'oculaire a été réglé pour lui ; l'œil reste 20 mm derrière l'oculaire. Vérifie le réglage, puis chiffre-le.",
  theme: "Œil et instrument",
  systeme: { objet: { infini: true, angle: 1 }, elements: [
    { type: "lentille", nom: "Ob", x: 2, f: 60 },
    { type: "lentille", nom: "Oc", x: 80, f: 20 },
    { type: "oeil", nom: "Œil", x: 100, ametropie: -5, echelle: true }
  ] },
  vue: { xmin: -110, xmax: 130, hmax: 12, carreauX: 5, carreauY: 1 },
  etapes: [
    { action: "placer", quoi: "remotum", texte: "Place le remotum R du myope sur l'axe (calcule d'abord HR)." },
    { action: "placer", quoi: "image", apres: "Ob", rayons: ["O", "F"], texte: "Place B₁, l'image de l'étoile par l'objectif." },
    { action: "placer", quoi: "image", apres: "Oc", rayons: ["parallele", "O"], prolonger: true, texte: "Place B₂, l'image de B₁ par l'oculaire. Les rayons ressortent en s'écartant : prolonge-les vers l'arrière." },
    { action: "placer", quoi: "image", apres: "Œil", rayons: ["O", "F"], texte: "B₂ sert d'objet à l'œil. Place B₃, son image dans l'œil." },
    { action: "calcul", grandeur: "FA", apres: "Oc", decimales: 1, unite: "mm", signe: true, texte: "Pour un emmétrope, A₁ serait sur le foyer objet F₂ de l'oculaire. L'œil est au foyer image F'₂ de l'oculaire, donc F'₂A₂ = HR. Calcule F₂A₁ avec Newton : c'est le déplacement de l'oculaire vers l'objectif." }
  ],
  conclusion: "B₂ est au remotum et B₃ sur la rétine : le myope voit net sans accommoder. L'oculaire a été rapproché de l'objectif de F₂A₁ ; pour un hypermétrope, il faudrait l'éloigner (A₁ avant F₂)."
});

// ==============================================================
//  Chaîne des images, suite (ajout du 15/11/2026) : 4 niveaux de plus dans le chapitre « Chaîne des images »
//  (le moteur les range après U43-3) et 2 dans « Instrument et œil ». Tombé dans les 8 sujets d'ETSO.
// ==============================================================
TRACES.push({
  id: "U43-12", epreuve: "U43", chapitre: "Chaîne des images",
  titre: "Le viseur : l'oculaire travaille en loupe",
  regle: "Chaîne : A → A₁ (objectif) → A' (oculaire). Si A₁ est entre le foyer objet de l'oculaire et l'oculaire, celui-ci agit comme une loupe : l'image finale est virtuelle, du même côté que A₁, et agrandie.",
  consigne: "Objectif Ob (f' = 50 mm), objet à 75 mm devant lui. Oculaire Oc (f' = 40 mm), 170 mm après l'objectif. Construis B₁ puis l'image finale B₂, puis calcule le grandissement total.",
  theme: "Chaîne des conjugués",
  systeme: { objet: { x: -75, h: 6 }, elements: [
    { type: "lentille", nom: "Ob", x: 0, f: 50 },
    { type: "lentille", nom: "Oc", x: 170, f: 40 }
  ] },
  vue: { xmin: -90, xmax: 230, hmax: 30, carreauX: 20, carreauY: 5 },
  etapes: [
    { action: "rayon", apres: "Ob", rayon: { depuis: "B", par: "parallele" }, texte: "Ce rayon part de B parallèlement à l'axe. Que devient-il après l'objectif ?" },
    { action: "placer", quoi: "image", apres: "Ob", rayons: ["parallele", "O"], texte: "Place B₁, l'image de B par l'objectif." },
    { action: "rayon", apres: "Oc", rayon: { depuis: "B1", par: "parallele" }, texte: "Ce rayon part de B₁ parallèlement à l'axe. Par où ressort-il de l'oculaire ?" },
    { action: "placer", quoi: "image", apres: "Oc", rayons: ["parallele", "O"], prolonger: true, texte: "Les rayons ressortent en s'écartant : prolonge-les vers l'arrière et place B₂." },
    { action: "calcul", grandeur: "gamma", decimales: 0, unite: "", signe: true, texte: "Calcule le grandissement total γ = A₂B₂ / AB, avec son signe." }
  ],
  conclusion: "Chaîne : A → A₁ réelle (150 mm après Ob, entre Foc et Oc) → A₂ virtuelle, 40 mm avant Oc. γ₁ = −2 et γ₂ = +2 : γ = −4."
});

TRACES.push({
  id: "U43-13", epreuve: "U43", chapitre: "Chaîne des images",
  titre: "Objet au foyer : l'image intermédiaire à l'infini",
  regle: "Un point placé au foyer objet de L1 donne une image à l'infini : les rayons sortent parallèles. L2 reçoit donc un objet à l'infini et en forme l'image dans son plan focal image. Chaîne : A = F1 → A₁ à l'infini → A' = F'2.",
  consigne: "L1 (f'1 = 40 mm), objet placé à son foyer objet. L2 (f'2 = 60 mm), 80 mm après L1. Suis les rayons dans L1, puis place l'image finale B₂ et calcule sa taille.",
  theme: "Chaîne des conjugués",
  systeme: { objet: { x: -40, h: 5 }, elements: [
    { type: "lentille", nom: "L1", x: 0, f: 40 },
    { type: "lentille", nom: "L2", x: 80, f: 60 }
  ] },
  vue: { xmin: -50, xmax: 160, hmax: 10, carreauX: 10, carreauY: 2 },
  etapes: [
    { action: "rayon", apres: "L1", rayon: { depuis: "B", par: "O" }, texte: "Ce rayon part de B et passe par le centre de L1. Que devient-il ?" },
    { action: "rayon", apres: "L1", rayon: { depuis: "B", par: "parallele" }, texte: "Ce rayon part de B parallèlement à l'axe. Que devient-il après L1 ?" },
    { action: "placer", quoi: "image", apres: "L2", rayons: ["O", "F"], texte: "Les rayons sortent de L1 parallèles entre eux : B₁ est à l'infini. Place B₂, l'image donnée par L2." },
    { action: "calcul", grandeur: "A'B'", apres: "L2", decimales: 1, unite: "mm", signe: true, texte: "Calcule A₂B₂, la taille de l'image finale, avec son signe." }
  ],
  conclusion: "B₂ est dans le plan focal image de L2, quelle que soit la distance entre les lentilles. Sa taille vaut −f'2 × AB / f'1 = −60 × 5 / 40 = −7,5 mm."
});

TRACES.push({
  id: "U43-14", epreuve: "U43", chapitre: "Chaîne des images",
  titre: "Une divergente reçoit un objet virtuel",
  regle: "L1 fait converger la lumière vers A₁, mais L2 est placée avant ce point : A₁ est un objet virtuel pour L2. Une divergente peut alors donner une image réelle, plus loin que A₁.",
  consigne: "L1 (f'1 = 40 mm), objet à 60 mm devant elle. L2 divergente (f'2 = −60 mm), 90 mm après L1. Place B₁ comme si L2 n'existait pas, puis l'image finale B₂, puis calcule O₂A₂.",
  theme: "Chaîne des conjugués",
  systeme: { objet: { x: -60, h: 5 }, elements: [
    { type: "lentille", nom: "L1", x: 0, f: 40 },
    { type: "lentille", nom: "L2", x: 90, f: -60 }
  ] },
  vue: { xmin: -70, xmax: 170, hmax: 25, carreauX: 10, carreauY: 5 },
  etapes: [
    { action: "placer", quoi: "image", apres: "L1", rayons: ["parallele", "O"], prolonger: true, texte: "Place B₁, là où les rayons issus de B se croiseraient sans L2." },
    { action: "rayon", apres: "L2", rayon: { depuis: "B1", par: "O" }, texte: "Ce rayon vise B₁ en passant par le centre de L2. Que devient-il ?" },
    { action: "placer", quoi: "image", apres: "L2", rayons: ["O", "parallele"], texte: "Place l'image finale B₂ au croisement des rayons qui sortent de L2." },
    { action: "calcul", grandeur: "OA'", apres: "L2", decimales: 0, unite: "mm", signe: true, texte: "Calcule O₂A₂, la position de l'image finale par rapport à L2." }
  ],
  conclusion: "O₂A₁ = +30 mm (objet virtuel). La divergente écarte les rayons : l'image se forme plus loin, à 60 mm après L2, réelle et deux fois plus grande que A₁B₁."
});

TRACES.push({
  id: "U43-15", epreuve: "U43", chapitre: "Chaîne des images",
  titre: "Défi : deux lentilles sans aide",
  regle: "Sur la copie, on écrit la chaîne avant de tracer : A → A₁ → A₂, avec la nature de chaque image (réelle ou virtuelle) et les positions particulières. Puis on construit chaque image avec deux rayons particuliers.",
  consigne: "L1 (f'1 = 60 mm), objet à 120 mm devant elle. L2 (f'2 = 40 mm), 90 mm après L1. Construis B₁ et B₂ sans rayon donné, puis calcule O₂A₂ au dixième.",
  theme: "Chaîne des conjugués",
  systeme: { objet: { x: -120, h: 5 }, elements: [
    { type: "lentille", nom: "L1", x: 0, f: 60 },
    { type: "lentille", nom: "L2", x: 90, f: 40 }
  ] },
  vue: { xmin: -130, xmax: 140, hmax: 8, carreauX: 10, carreauY: 1 },
  etapes: [
    { action: "placer", quoi: "image", apres: "L1", rayons: ["parallele", "O"], construire: true, prolonger: true, texte: "Place B₁, l'image de B par L1 seule. Trace toi-même les rayons." },
    { action: "placer", quoi: "image", apres: "L2", rayons: ["O", "parallele"], construire: true, texte: "Place B₂, l'image finale donnée par L2." },
    { action: "calcul", grandeur: "OA'", apres: "L2", decimales: 1, unite: "mm", signe: true, texte: "Calcule O₂A₂, la position de l'image finale par rapport à L2." }
  ],
  conclusion: "Chaîne : A → A₁ (120 mm après L1, donc 30 mm après L2 : objet virtuel) → A₂ réelle, à 17,1 mm après L2."
});

TRACES.push({
  id: "U43-16", epreuve: "U43", chapitre: "Instrument et œil",
  titre: "Le microscope et l'œil : jusqu'à la rétine",
  regle: "Microscope réglé pour un emmétrope qui n'accommode pas : A → A₁ = Foc (objectif) → A₂ à l'infini (oculaire) → A₃ = F'œil, sur la rétine. L'œil est placé au foyer image de l'oculaire.",
  consigne: "Objectif Ob (f' = 10 mm), préparation à 12 mm devant lui. Oculaire Oc (f' = 20 mm), 80 mm après l'objectif. Œil emmétrope, 20 mm après l'oculaire. Suis l'image jusqu'à la rétine.",
  theme: "Œil et instrument",
  systeme: { objet: { x: -12, h: 1 }, elements: [
    { type: "lentille", nom: "Ob", x: 0, f: 10 },
    { type: "lentille", nom: "Oc", x: 80, f: 20 },
    { type: "oeil", nom: "Œil", x: 100, ametropie: 0, echelle: true }
  ] },
  vue: { xmin: -20, xmax: 125, hmax: 8, carreauX: 5, carreauY: 1 },
  etapes: [
    { action: "placer", quoi: "image", apres: "Ob", rayons: ["parallele", "O"], texte: "Place B₁, l'image de la préparation par l'objectif." },
    { action: "calcul", grandeur: "FA", apres: "Oc", decimales: 0, unite: "mm", signe: true, texte: "Calcule F₂A₁, la position de A₁ par rapport au foyer objet de l'oculaire." },
    { action: "rayon", apres: "Oc", rayon: { depuis: "B1", par: "O" }, texte: "Ce rayon part de B₁ et passe par le centre de l'oculaire. Que devient-il ?" },
    { action: "placer", quoi: "image", apres: "Œil", rayons: ["O", "F"], texte: "Les rayons sortent de l'oculaire parallèles : B₂ est à l'infini. Place B₃, son image sur la rétine." },
    { action: "calcul", grandeur: "A'B'", apres: "Œil", decimales: 1, unite: "mm", signe: false, texte: "Calcule la taille de l'image A₃B₃ sur la rétine (sans le signe)." }
  ],
  conclusion: "A₁ est sur Foc : l'image finale est à l'infini et l'œil emmétrope la voit nette sans accommoder, sur sa rétine. La préparation de 1 mm donne une image rétinienne d'environ 4 mm."
});

TRACES.push({
  id: "U43-17", epreuve: "U43", chapitre: "Instrument et œil",
  titre: "La loupe pour un myope sans lunettes",
  regle: "Un myope qui n'accommode pas voit net à son remotum R. L'image donnée par la loupe doit donc être sur R : A → A₁ = R (loupe) → A₂ sur la rétine (œil). Si l'œil est au foyer image de la loupe, Newton donne la place de l'objet : FA × F'A' = −f'².",
  consigne: "Loupe L (f' = 50 mm), œil myope de −10 δ placé à son foyer image, sans lunettes et sans accommoder. Le petit objet est déjà à la bonne place. Vérifie la chaîne, puis chiffre la position de l'objet.",
  theme: "Œil et instrument",
  systeme: { objet: { x: -25, h: 4 }, elements: [
    { type: "lentille", nom: "L", x: 0, f: 50 },
    { type: "oeil", nom: "Œil", x: 50, ametropie: -10, echelle: true }
  ] },
  vue: { xmin: -70, xmax: 80, hmax: 10, carreauX: 5, carreauY: 1 },
  etapes: [
    { action: "placer", quoi: "remotum", texte: "Place le remotum R du myope sur l'axe (calcule d'abord HR)." },
    { action: "placer", quoi: "image", apres: "L", rayons: ["parallele", "O"], prolonger: true, texte: "Place B₁, l'image de B par la loupe. Les rayons ressortent en s'écartant : prolonge-les vers l'arrière." },
    { action: "placer", quoi: "image", apres: "Œil", rayons: ["O", "parallele"], texte: "B₁ sert d'objet à l'œil. Place B₂, son image dans l'œil." },
    { action: "calcul", grandeur: "FA", apres: "L", decimales: 0, unite: "mm", signe: true, texte: "L'œil est en F', donc F'A₁ = HR. Calcule FA, la position de l'objet par rapport au foyer objet de la loupe, avec Newton." }
  ],
  conclusion: "A₁ tombe sur R et A₂ sur la rétine : le myope voit net sans accommoder. FA = −2 500 / (−100) = +25 mm : l'objet est entre F et la loupe, plus près d'elle que pour un emmétrope."
});

// ==============================================================
//  Le monoculaire 8×40 du sujet blanc U43 (SUJET-U43-01, ajout du 28/11/2026) : mêmes chiffres que le sujet.
//  U43-18 : le champ entre l'objectif et l'oculaire, sans le diaphragme de champ (à quoi il sert).
//  U43-19 : le cercle oculaire, image de la monture de l'objectif par l'oculaire.
// ==============================================================
TRACES.push({
  // angle négatif : B₁ au-dessus de l'axe, sinon la flèche A₁B₁ cache F'obj (confondu avec Foc)
  id: "U43-18", epreuve: "U43", chapitre: "Champs",
  titre: "Le monoculaire sans son diaphragme de champ",
  regle: "Entre l'objectif et l'oculaire, la pupille est la monture de l'objectif et la lucarne celle de l'oculaire. Le plan des champs, plan focal de l'objectif, est ENTRE les deux : la pleine lumière s'appuie sur les bords opposés, le champ total sur les bords du même côté.",
  consigne: "Monoculaire 8×40 : objectif Ob (f' = 200 mm, diamètre 40 mm), oculaire Oc (f' = 25 mm, diamètre 24 mm), 225 mm après Ob. On a retiré son diaphragme de champ pour voir à quoi il sert. L'oiseau est à l'infini. Étudie le champ entre Ob et Oc.",
  theme: "Étude des champs",
  systeme: { objet: { infini: true, angle: -3 }, elements: [
    { type: "lentille", nom: "Ob", x: 0, f: 200, rayon: 20 },
    { type: "lentille", nom: "Oc", x: 225, f: 25, rayon: 12 }
  ] },
  espaceChamps: { apres: "Ob", pupille: "Ob", lucarne: "Oc" },
  vue: { xmin: -20, xmax: 260, hmax: 25, carreauX: 20, carreauY: 2.5 },
  etapes: [
    { action: "placer", quoi: "image", apres: "Ob", rayons: ["O", "F"], texte: "L'oiseau est à l'infini : son image B₁ se forme dans le plan focal image de l'objectif. C'est le plan des champs. Place B₁." },
    { action: "relier", quoi: "champ-pleine-lumiere", texte: "Touche les deux bords qui limitent le champ de pleine lumière dans le plan de B₁. Ce plan est-il entre Ob et Oc ?" },
    { action: "calcul", grandeur: "rayon-champ", decimales: 1, unite: "mm", signe: false, texte: "Calcule le rayon du champ de pleine lumière dans le plan focal de l'objectif (Thalès entre le bord bas de Ob et le bord haut de Oc)." },
    { action: "relier", quoi: "champ-total", texte: "Champ total : touche les deux bords qui le limitent." }
  ],
  conclusion: "Sans diaphragme, l'image s'assombrit entre 8,4 mm et 12,9 mm de l'axe : c'est le champ de contour. Le fabricant place donc dans ce plan un diaphragme de 14 mm de diamètre (rayon 7 mm, plus petit que la pleine lumière) : le bord du champ devient net, tan α = 7 / 200 = 0,035, soit 70 m à 1 000 m."
});

TRACES.push({
  id: "U43-19", epreuve: "U43", chapitre: "Instrument et œil",
  titre: "Le cercle oculaire du monoculaire",
  regle: "Le cercle oculaire est la pupille de sortie : l'image de la pupille d'entrée (ici la monture de l'objectif) donnée par l'oculaire. On y place la pupille de l'œil pour voir tout le champ ; sa distance à l'oculaire est le dégagement oculaire.",
  consigne: "Monoculaire 8×40 réglé sur l'infini : oculaire Oc (f' = 25 mm) à 225 mm de l'objectif. L'objet AB est la monture de l'objectif : A au centre, B au bord, à 20 mm de l'axe. Construis son image par l'oculaire, puis chiffre le cercle oculaire.",
  theme: "Étude des champs",
  systeme: { objet: { x: 0, h: 20 }, elements: [
    { type: "lentille", nom: "Oc", x: 225, f: 25 }
  ] },
  vue: { xmin: -10, xmax: 290, hmax: 26, carreauX: 10, carreauY: 2 },
  etapes: [
    { action: "rayon", apres: "Oc", rayon: { depuis: "B", par: "O" }, texte: "Ce rayon part du bord B de la monture et passe par le centre de l'oculaire. Que devient-il ?" },
    { action: "rayon", apres: "Oc", rayon: { depuis: "B", par: "parallele" }, texte: "Ce rayon part de B parallèlement à l'axe. Par où ressort-il de l'oculaire ?" },
    { action: "placer", quoi: "image", apres: "Oc", rayons: ["O", "parallele"], texte: "Place B', l'image du bord de la monture : c'est le bord du cercle oculaire." },
    { action: "calcul", grandeur: "OA'", apres: "Oc", decimales: 1, unite: "mm", signe: true, texte: "Calcule O₂A', la position du cercle oculaire par rapport à l'oculaire." },
    { action: "calcul", grandeur: "A'B'", apres: "Oc", decimales: 1, unite: "mm", signe: true, texte: "Calcule A'B', le rayon du cercle oculaire, avec son signe." }
  ],
  conclusion: "Le cercle oculaire est à 28,1 mm après l'oculaire : c'est le dégagement de 28 mm annoncé par le fabricant. Son diamètre, 2 × 2,5 = 5 mm, vaut le diamètre de l'objectif divisé par le grossissement : 40 / 8."
});

// ==============================================================
//  MÉCANIQUE (chapitre « Mécanique ») : liaisons, tableau des mouvements,
//  schéma cinématique, réglages. Le niveau décrit le mécanisme (pièces
//  dessinées dans un cadre de 480 × 300, liaisons avec leur type et leur axe,
//  réglage) ; mecanique.js calcule les réponses.
//  Format : notes/coordination/atelier-mecanique.md
// ==============================================================

TRACES.push({
  id: "U43-20", epreuve: "U43", chapitre: "Mécanique",
  titre: "La charnière d'une monture",
  regle: "Une liaison se décrit par son nom, ses mouvements possibles et leur axe. Des pièces fixées entre elles forment un groupe (classe d'équivalence) : elles bougent d'un bloc.",
  consigne: "La monture est vue de côté, coupée au niveau de la charnière (les charnons coupés sont hachurés). La vis 3 traverse les trois charnons ; elle est vissée dans le charnon du bas de la face.",
  theme: "Liaisons mécaniques",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [112, 262],
    pieces: [
      { id: "1", nom: "Face", repere: [104, 34], fleche: [100, 74], formes: [
        ["cylindre", 36, 24, 26, 252, "v", 9],
        ["chemin", "M62 76 C120 74 168 60 200 52 V200 C168 192 120 178 62 176 Z"],
        ["ligne", "M66 82 C120 80 166 68 196 60", "clair"],
        ["coupe", 200, 48, 23, 50], ["coupe", 237, 48, 23, 50],
        ["coupe", 200, 154, 23, 50], ["coupe", 237, 154, 23, 50]
      ] },
      { id: "2", nom: "Branche", repere: [362, 82], fleche: [352, 116], formes: [
        ["chemin", "M260 112 H392 Q446 112 458 168 L466 236 Q468 250 456 250 Q446 250 446 238 L438 172 Q428 136 392 136 H260 Z"],
        ["ligne", "M263 117 H390", "clair"],
        ["coupe", 200, 101, 23, 50], ["coupe", 237, 101, 23, 50]
      ] },
      { id: "3", nom: "Vis de charnière", repere: [300, 24], fleche: [248, 38], formes: [
        ["cylindre", 223, 48, 14, 164, "v"],
        ["filet", 223, 166, 14, 46],
        ["chemin", "M211 48 V40 Q211 31 222 31 H238 Q249 31 249 40 V48 Z"],
        ["ligne", "M216 37 Q218 34 224 34", "clair"],
        ["ligne", "M230 32 V40", "sombre"]
      ] }
    ],
    liaisons: [
      { id: "E1", type: "encastrement", entre: ["1", "3"] },
      { id: "L1", type: "pivot", entre: ["1", "2"], mobile: "2", axe: "Y", centre: [230, 126], rabat: true, etiquette: [58, -30] }
    ]
  },
  etapes: [
    { action: "piece", quoi: "bloc", avec: "1", texte: "Quand on plie la branche, quelle pièce reste fixée à la face 1 ? Touche-la." },
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre la branche 2 et la face 1 ? Fais bouger la branche si tu veux." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements de la branche 2 par rapport à la face 1, comme sur la copie." },
    { action: "symbole", liaison: "L1", texte: "Complète le schéma : quel est le symbole de la liaison L1, dessiné dans le bon sens ?" }
  ],
  conclusion: "La vis sert d'axe : les deux charnons de la face encadrent celui de la branche et l'empêchent de glisser le long de l'axe. Il ne reste qu'une rotation, d'où la liaison pivot."
});

TRACES.push({
  id: "U43-21", epreuve: "U43", chapitre: "Mécanique",
  titre: "Le cavalier du banc d'optique",
  regle: "Une glissière n'autorise qu'une translation, suivant son axe : le guidage empêche toute rotation. Sur un banc, la section du rail (ici rectangulaire) empêche le cavalier de tourner.",
  consigne: "Banc d'optique vu de face. Le cavalier 2 coulisse le long du rail 1 ; la tige du porte-lentille 3 est vissée et serrée dans le cavalier.",
  theme: "Liaisons mécaniques",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [396, 120],
    bati: [[24, 242, 456]],
    pieces: [
      { id: "1", nom: "Rail du banc", repere: [96, 166], fleche: [96, 204], formes: [
        ["chemin", "M40 222 H66 L72 242 H34 Z"], ["chemin", "M414 222 H440 L446 242 H408 Z"],
        ["cylindre", 20, 196, 440, 26, "h", 3],
        ["ligne", "M30 207 V214 M40 207 V211 M50 207 V211 M60 207 V211 M70 207 V211 M80 207 V214 M90 207 V211 M100 207 V211 M110 207 V211 M120 207 V211 M130 207 V214 M140 207 V211 M150 207 V211 M270 207 V211 M280 207 V214 M290 207 V211 M300 207 V211 M310 207 V211 M320 207 V211 M330 207 V214 M340 207 V211 M350 207 V211 M360 207 V211 M370 207 V211 M380 207 V214 M390 207 V211 M400 207 V211 M410 207 V211 M420 207 V211 M430 207 V214 M440 207 V211 M450 207 V211", "fin"]
      ] },
      { id: "2", nom: "Cavalier", repere: [306, 150], fleche: [256, 182], formes: [
        ["rect", 164, 168, 92, 64, 5],
        ["ligne", "M170 174 H250", "clair"], ["ligne", "M169 228 H251", "sombre"],
        ["cache", 164, 196, 92, 26]
      ] },
      { id: "3", nom: "Porte-lentille", repere: [272, 40], fleche: [224, 27], formes: [
        ["cylindre", 204, 98, 12, 70, "v"], ["cache", 204, 168, 12, 20],
        ["rect", 198, 32, 24, 54], ["verre", 210, 59, 27, 12],
        ["coupe", 196, 20, 28, 12, 2], ["coupe", 196, 86, 28, 12, 2]
      ] }
    ],
    liaisons: [
      { id: "E1", type: "encastrement", entre: ["2", "3"] },
      { id: "L1", type: "glissiere", entre: ["1", "2"], mobile: "2", axe: "X", centre: [210, 209], course: 40, etiquette: [-66, -22] }
    ]
  },
  etapes: [
    { action: "piece", quoi: "bloc", avec: "2", texte: "Quand on pousse le cavalier 2, quelle pièce part avec lui, d'un bloc ? Touche-la." },
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre le cavalier 2 et le rail 1 ?" },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements du cavalier 2 par rapport au rail 1." },
    { action: "symbole", liaison: "L1", texte: "Complète le schéma : quel est le symbole de la liaison L1, dans le bon sens ?" }
  ],
  conclusion: "Le cavalier ne fait que glisser le long du rail : une seule translation, suivant l'axe du banc. C'est ce qui garde la lentille centrée sur l'axe optique quand on la déplace."
});

TRACES.push({
  id: "U43-22", epreuve: "U43", chapitre: "Mécanique",
  titre: "Le tube porte-oculaire qu'on règle à la main",
  regle: "Un pivot glissant autorise une rotation et une translation de même axe, indépendantes : on peut faire l'une sans l'autre. Si elles étaient liées par un filetage, ce serait une hélicoïdale.",
  consigne: "Lunette vue de côté. Pour le réglage rapide de la netteté, on fait coulisser à la main le tube porte-oculaire 2 dans le corps 1 ; il peut aussi tourner sur lui-même.",
  theme: "Liaisons mécaniques",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [396, 262],
    pieces: [
      { id: "1", nom: "Corps de la lunette", repere: [120, 66], fleche: [120, 106], formes: [
        ["cylindre", 46, 104, 240, 92, "h", 4],
        ["cylindre", 280, 114, 22, 72, "h", 3],
        ["rect", 28, 110, 18, 80], ["verre", 37, 150, 40, 12],
        ["coupe", 26, 94, 22, 16, 2], ["coupe", 26, 190, 22, 16, 2]
      ] },
      { id: "2", nom: "Tube porte-oculaire", repere: [392, 88], fleche: [380, 126], formes: [
        ["cache", 246, 124, 56, 52],
        ["cylindre", 302, 124, 122, 52, "h", 3],
        ["rect", 424, 124, 20, 52], ["verre", 434, 150, 26, 10],
        ["coupe", 422, 110, 24, 14, 2], ["coupe", 422, 176, 24, 14, 2]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "pivot-glissant", entre: ["1", "2"], mobile: "2", axe: "X", centre: [292, 150], course: 24, etiquette: [0, -58] }
    ]
  },
  etapes: [
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre le tube 2 et le corps 1 ? Fais bouger le tube : regarde si les deux mouvements sont liés." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements du tube 2 par rapport au corps 1." },
    { action: "symbole", liaison: "L1", texte: "Complète le schéma : quel est le symbole de la liaison L1, dans le bon sens ?" }
  ],
  conclusion: "Rotation et translation d'axe X, indépendantes : pivot glissant (2 degrés de liberté). Le mouvement utile pour la mise au point est la translation suivant l'axe optique ; la rotation ne change rien à la netteté."
});

TRACES.push({
  id: "U43-23", epreuve: "U43", chapitre: "Mécanique",
  titre: "La bague de mise au point d'un oculaire",
  regle: "Un système vis-écrou transforme une rotation en translation : chaque tour fait avancer d'un pas. Nombre de tours = course ÷ pas.",
  consigne: "Oculaire vu de côté. La bague moletée 2 est vissée sur le filetage du corps 1. En avançant, elle pousse le porte-lentilles 3, guidé dans le corps sans pouvoir tourner. Pas du filetage : 0,75 mm.",
  theme: "Mécanismes de réglage",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [60, 262],
    pieces: [
      { id: "1", nom: "Corps", repere: [110, 80], fleche: [110, 120], formes: [
        ["chemin", "M42 124 L28 112 Q22 109 22 115 V185 Q22 191 28 188 L42 176 Z"],
        ["cylindre", 40, 118, 256, 64, "h", 4],
        ["filet", 136, 118, 70, 64]
      ] },
      { id: "2", nom: "Bague moletée", repere: [246, 50], fleche: [246, 102], formes: [
        ["cylindre", 200, 100, 92, 100, "h", 6],
        ["ligne", "M206 104 V196 M212 104 V196 M218 104 V196 M224 104 V196 M230 104 V196 M236 104 V196 M242 104 V196 M248 104 V196 M254 104 V196 M260 104 V196 M266 104 V196 M272 104 V196 M278 104 V196 M284 104 V196", "sombre"]
      ] },
      { id: "3", nom: "Porte-lentilles", repere: [396, 96], fleche: [370, 134], formes: [
        ["cache", 250, 132, 46, 36],
        ["cylindre", 296, 132, 126, 36, "h", 3],
        ["rect", 422, 132, 18, 36], ["verre", 431, 150, 24, 10],
        ["coupe", 420, 118, 22, 14, 2], ["coupe", 420, 168, 22, 14, 2]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "helicoidale", entre: ["1", "2"], mobile: "2", axe: "X", centre: [246, 118], course: 14, etiquette: [-66, -18] }
    ],
    reglage: { type: "vis-ecrou", pas: 0.75, commande: "2", deplacee: "3" }
  },
  etapes: [
    { action: "piece", quoi: "commande", texte: "Sur quelle pièce l'utilisateur agit-il pour faire sa mise au point ? Touche-la." },
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre la bague 2 et le corps 1 ? Fais bouger la bague." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements de la bague 2 par rapport au corps 1. Les mouvements sont-ils indépendants ?" },
    { action: "transformation", texte: "Quel système transforme la rotation de la bague en translation des lentilles ?" },
    { action: "calcul", grandeur: "tours", course: 6, decimales: 0, unite: "tours", texte: "Pour un œil myope, il faut avancer les lentilles de 6 mm. Combien de tours de bague faut-il ?" }
  ],
  conclusion: "La bague avance de 0,75 mm par tour : 6 ÷ 0,75 = 8 tours. Un pas fin donne un réglage lent mais précis, c'est ce qu'on veut pour la netteté."
});

TRACES.push({
  id: "U43-24", epreuve: "U43", chapitre: "Mécanique",
  titre: "La mise au point du microscope",
  regle: "Dans un système pignon-crémaillère, le pignon (roue dentée) engrène sur la crémaillère (barre dentée). Un tour de pignon fait avancer la crémaillère de son périmètre : π × d.",
  consigne: "Microscope vu de face, capot du statif retiré : on voit le pignon de 12 mm de diamètre, monté sur l'axe du bouton 3. Il engrène sur la crémaillère taillée sur le tube 2, guidé verticalement par le statif 1.",
  theme: "Mécanismes de réglage",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [402, 262],
    bati: [[60, 274, 320]],
    pieces: [
      { id: "1", nom: "Statif", repere: [330, 52], fleche: [280, 84], formes: [
        ["cylindre", 70, 252, 232, 20, "h", 6],
        ["cylindre", 252, 58, 28, 194, "v", 4],
        ["rect", 120, 236, 132, 8, 2], ["ligne", "M124 239 H248", "clair"],
        ["rect", 209, 66, 43, 26, 3], ["ligne", "M213 70 H248", "clair"],
        ["rect", 209, 112, 43, 56, 4]
      ] },
      { id: "2", nom: "Tube optique", repere: [108, 50], fleche: [160, 70], formes: [
        ["cylindre", 166, 18, 32, 22, "v", 3],
        ["chemin", "M168 196 H196 L191 216 H173 Z"],
        ["cylindre", 160, 40, 44, 156, "v", 4],
        ["dents", 204, 52, 204, 190, 10, 5]
      ] },
      { id: "3", nom: "Bouton et pignon", repere: [320, 190], fleche: [244, 157], formes: [
        ["roue", 230, 140, 22, 14]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "glissiere", entre: ["1", "2"], mobile: "2", axe: "Y", centre: [182, 84], course: 18, etiquette: [-46, 0] },
      { id: "L2", type: "pivot", entre: ["1", "3"], mobile: "3", axe: "Z", centre: [230, 140], donnee: true }
    ],
    reglage: { type: "pignon-cremaillere", diametre: 12, commande: "3", deplacee: "2" }
  },
  etapes: [
    { action: "piece", quoi: "commande", texte: "Sur quelle pièce agit-on pour faire la mise au point ? Touche-la." },
    { action: "transformation", texte: "Quel système transforme la rotation du bouton en translation du tube ?" },
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre le tube 2 et le statif 1 ? Fais bouger le tube." },
    { action: "calcul", grandeur: "course", tours: 0.5, decimales: 1, unite: "mm", texte: "On tourne le bouton d'un demi-tour. De combien le tube se déplace-t-il ?" }
  ],
  conclusion: "Un tour fait avancer le tube de π × 12 ≈ 37,7 mm : un demi-tour donne 18,8 mm. C'est un réglage rapide (macrométrique) ; pour le réglage fin, les microscopes ajoutent une vis micrométrique."
});

TRACES.push({
  id: "U43-25", epreuve: "U43", chapitre: "Mécanique",
  titre: "Le tambour gradué de la vis micrométrique",
  regle: "Une vis micrométrique est un système vis-écrou dont le tambour porte des graduations. Une graduation vaut le pas divisé par le nombre de graduations du tour.",
  consigne: "Vis micrométrique de réglage fin, vue de côté. Le tambour 2 fait corps avec la vis ; en tournant, il avance sur le corps gradué 1. Pas : 0,5 mm ; 50 graduations sur le tambour.",
  theme: "Mécanismes de réglage",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [60, 262],
    pieces: [
      { id: "1", nom: "Corps gradué", repere: [120, 72], fleche: [120, 130], formes: [
        ["cylindre", 40, 104, 30, 92, "v", 4],
        ["cylindre", 70, 128, 176, 44, "h", 3],
        ["ligne", "M76 138 H234 M80 138 V131 M90 138 V131 M100 138 V131 M110 138 V131 M120 138 V131 M130 138 V131 M140 138 V131 M150 138 V131 M160 138 V131 M170 138 V131 M180 138 V131 M190 138 V131 M200 138 V131 M210 138 V131 M220 138 V131 M230 138 V131 M85 138 V143 M95 138 V143 M105 138 V143 M115 138 V143 M125 138 V143 M135 138 V143 M145 138 V143 M155 138 V143 M165 138 V143 M175 138 V143 M185 138 V143 M195 138 V143 M205 138 V143 M215 138 V143 M225 138 V143", "fin"]
      ] },
      { id: "2", nom: "Tambour et vis", repere: [306, 72], fleche: [296, 116], formes: [
        ["cylindre", 10, 145, 30, 10, "h", 2], ["cache", 40, 145, 196, 10],
        ["chemin", "M236 126 L248 114 V186 L236 174 Z"],
        ["cylindre", 248, 114, 96, 72, "h", 5],
        ["ligne", "M242 120.5 H251 M242 121.8 H251 M242 124 H251 M242 127 H256 M242 130.7 H251 M242 135 H251 M242 139.7 H251 M242 144.8 H251 M242 150 H256 M242 155.2 H251 M242 160.3 H251 M242 165 H251 M242 169.3 H251 M242 173 H256 M242 176 H251 M242 178.2 H251 M242 179.5 H251", "fin"],
        ["cylindre", 344, 128, 40, 44, "h", 4],
        ["ligne", "M350 132 V168 M355 132 V168 M360 132 V168 M365 132 V168 M370 132 V168 M375 132 V168 M380 132 V168", "sombre"]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "helicoidale", entre: ["1", "2"], mobile: "2", axe: "X", centre: [150, 150], course: 10, etiquette: [0, -36] }
    ],
    reglage: { type: "vis-ecrou", pas: 0.5, graduations: 50, commande: "2", deplacee: "2" }
  },
  etapes: [
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre le tambour 2 et le corps 1 ? Fais-le bouger." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements du tambour 2 par rapport au corps 1." },
    { action: "calcul", grandeur: "graduation", decimales: 0, unite: "µm", texte: "Que vaut une graduation du tambour, en micromètres ?" },
    { action: "calcul", grandeur: "graduations", course: 0.35, decimales: 0, unite: "graduations", texte: "Pour avancer de 0,35 mm, combien de graduations faut-il tourner ?" }
  ],
  conclusion: "Une graduation vaut 0,5 ÷ 50 = 0,01 mm, soit 10 µm. Pour 0,35 mm, il faut 35 graduations, moins d'un tour : c'est le réglage fin."
});

TRACES.push({
  id: "U43-26", epreuve: "U43", chapitre: "Mécanique",
  titre: "La monture azimutale d'une lunette",
  regle: "Sur un schéma cinématique, chaque liaison est dessinée par son symbole, orienté selon son axe. Un axe qui sort de la feuille se voit « en bout » : deux cercles l'un dans l'autre pour un pivot.",
  consigne: "Lunette vue de côté, sur sa monture. La fourche 3 tourne sur le pied 1 pour viser à gauche ou à droite ; la lunette 2 bascule dans la fourche pour viser plus haut ou plus bas.",
  theme: "Liaisons mécaniques",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [414, 262],
    bati: [[130, 288, 350]],
    pieces: [
      { id: "1", nom: "Pied", repere: [96, 230], fleche: [180, 268], formes: [
        ["chemin", "M234.4 231.2 L158.4 289.2 L153.6 282.8 L229.6 224.8 Z"],
        ["chemin", "M245.6 231.2 L321.6 289.2 L326.4 282.8 L250.4 224.8 Z"],
        ["chemin", "M236 230 L235 288 H245 L244 230 Z"],
        ["cylindre", 232, 172, 16, 48, "v", 2],
        ["cylindre", 222, 216, 36, 14, "h", 3]
      ] },
      { id: "2", nom: "Lunette", repere: [120, 50], fleche: [134, 94], formes: [
        ["cylindre", 58, 102, 22, 16, "h", 2],
        ["rect", 80, 96, 26, 28, 3],
        ["cylindre", 106, 94, 240, 32, "h", 4],
        ["cylindre", 346, 86, 44, 48, "h", 4]
      ] },
      { id: "3", nom: "Fourche", repere: [330, 180], fleche: [274, 166], formes: [
        ["cylindre", 206, 158, 68, 14, "h", 3],
        ["chemin", "M230 160 L233 106 Q240 96 247 106 L250 160 Z"],
        ["ligne", "M235 156 L237 108", "clair"],
        ["cercle", 240, 110, 9]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "pivot", entre: ["1", "3"], mobile: "3", axe: "Y", centre: [240, 176], rabat: true, etiquette: [-44, 10] },
      { id: "L2", type: "pivot", entre: ["3", "2"], mobile: "2", axe: "Z", centre: [240, 110], angle: 18, etiquette: [0, -30] }
    ]
  },
  etapes: [
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre la fourche 3 et le pied 1 ? Fais bouger la fourche." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements de la fourche 3 par rapport au pied 1." },
    { action: "liaison", liaison: "L2", texte: "Quelle est la liaison L2 entre la lunette 2 et la fourche 3 ? Fais bouger la lunette." },
    { action: "symbole", liaison: "L1", texte: "Complète le schéma : le symbole de L1, dont l'axe Y est vertical sur le dessin." },
    { action: "symbole", liaison: "L2", texte: "Complète le schéma : le symbole de L2, dont l'axe Z sort de la feuille." }
  ],
  conclusion: "Deux pivots d'axes perpendiculaires : rotation d'axe Y pour l'azimut, rotation d'axe Z pour la hauteur. Avec ces deux réglages, on peut viser n'importe quel point du ciel."
});

TRACES.push({
  id: "U43-27", epreuve: "U43", chapitre: "Mécanique",
  titre: "La loupe de table sur rotule",
  regle: "Un appui plan autorise deux translations dans le plan de contact et une rotation autour de la normale à ce plan. Une rotule autorise trois rotations autour de son centre, et aucune translation.",
  consigne: "Loupe de table vue de face. Le socle 2 est simplement posé à plat sur la table 1. La loupe 3 est articulée au bout du bras par une petite sphère serrée dans une coque (la coque est coupée, hachurée).",
  theme: "Liaisons mécaniques",
  mecanique: {
    axes: { droite: "X", haut: "Y" },
    repere: [40, 74],
    pieces: [
      { id: "1", nom: "Table", repere: [60, 212], fleche: [60, 240], formes: [
        ["cylindre", 20, 234, 440, 18, "h", 2]
      ] },
      { id: "2", nom: "Socle et bras", repere: [92, 150], fleche: [145, 166], formes: [
        ["chemin", "M102 234 L108 220 Q110 214 116 214 H184 Q190 214 192 220 L198 234 Z"], ["ligne", "M114 219 H186", "clair"],
        ["cylindre", 144, 126, 12, 88, "v", 3],
        ["chemin", "M148.9 123.1 L287.9 90.4 L290.2 100.2 L151.2 132.9 Z"], ["ligne", "M152 126 L286 94.5", "clair"],
        ["cercle", 150, 128, 8],
        ["coupe", "M301.8 104.9 A13 13 0 1 1 312.9 93.4 L308.6 92.9 A8.6 8.6 0 1 0 301.2 100.5 Z"]
      ] },
      { id: "3", nom: "Loupe", repere: [428, 84], fleche: [396, 130], formes: [
        ["chemin", "M303.6 99.8 L339.3 134.3 L343.5 130 L307.8 95.5 Z"],
        ["chemin", "M328 158 A40 40 0 1 0 408 158 A40 40 0 1 0 328 158 Z M335 158 A33 33 0 1 1 401 158 A33 33 0 1 1 335 158 Z"],
        ["ligne", "M345.5 145 A26 26 0 0 1 359.1 133.6 M390.5 171 A26 26 0 0 1 384.7 177.9", "fin"],
        ["cercle", 300, 92, 8]
      ] }
    ],
    liaisons: [
      { id: "L1", type: "appui-plan", entre: ["1", "2"], mobile: "2", normale: "Y", centre: [150, 234], rabat: true, course: 30, etiquette: [64, 30] },
      { id: "L2", type: "rotule", entre: ["2", "3"], mobile: "3", axe: "X", centre: [300, 92], angle: 22, etiquette: [0, -30] }
    ]
  },
  etapes: [
    { action: "liaison", liaison: "L1", texte: "Quelle est la liaison L1 entre le socle 2 et la table 1 ? Fais bouger le socle." },
    { action: "mobilites", liaison: "L1", texte: "Remplis le tableau des mouvements du socle 2 par rapport à la table 1." },
    { action: "symbole", liaison: "L1", texte: "Complète le schéma : quel est le symbole de la liaison L1, dans le bon sens ?" },
    { action: "liaison", liaison: "L2", texte: "Quelle est la liaison L2 entre la loupe 3 et le bras 2 ? Fais bouger la loupe." },
    { action: "mobilites", liaison: "L2", texte: "Remplis le tableau des mouvements de la loupe 3 par rapport au bras 2." }
  ],
  conclusion: "Le socle posé à plat : appui plan de normale Y (Tx, Tz et Ry). La loupe sur sa sphère : rotule (Rx, Ry et Rz). Ces trois rotations permettent d'orienter la loupe dans n'importe quelle direction."
});
