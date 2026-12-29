// ==============================================================
//  QUESTIONS · Étude technique des systèmes optiques (U43)
//  Ce fichier ne contient QUE les questions de cette épreuve.
//
//  Chaque question est un bloc { ... } avec :
//    epreuve     : "U43" (toujours le même dans ce fichier)
//    theme       : le thème dans l'épreuve (sert au filtre)
//    session     : l'année où ce type de question est tombé, ex. "2024",
//                  ou "complément" si ce n'est pas tombé tel quel
//    question    : l'énoncé
//    choix       : 4 réponses proposées
//    bonne       : le NUMÉRO de la bonne réponse (0 = la 1re, 1 = la 2e…)
//    explication : ce qui s'affiche après la réponse
//
//  Règles : à l'U43, la calculatrice est AUTORISÉE, mais on garde des chiffres simples.
//  L'épreuve porte sur un instrument d'optique (tracés, champs, mécanique) :
//  voir notes/analyse-U43.md.
//  Énoncés et chiffres à nous : ne jamais recopier un sujet ou un corrigé.
// ==============================================================

QUESTIONS.push(

  // ---------- Chaîne des conjugués (8/8) ----------
  {
    id: "U43-001", epreuve: "U43", theme: "Chaîne des conjugués", session: "2022", difficulte: "facile",
    question: "Dans une chaîne des conjugués, un point objet placé au foyer objet F d'une lentille mince a pour image :",
    choix: ["Le foyer image F'", "Un point à l'infini", "Un point sur la lentille", "Un point symétrique de F par rapport à la lentille"],
    bonne: 1,
    explication: "Par définition, les rayons issus du foyer objet ressortent parallèles : l'image est rejetée à l'infini. Dans la chaîne, on note « A = F → A' à l'infini ».",
    indice: "Rappelle-toi la définition du foyer objet : que deviennent, après la lentille, les rayons qui en sont issus ?"
  },
  {
    id: "U43-002", epreuve: "U43", theme: "Chaîne des conjugués", session: "2017", difficulte: "moyen",
    question: "Une lunette est réglée pour un œil emmétrope qui n'accommode pas. Où se trouve l'image intermédiaire d'une étoile donnée par l'objectif ?",
    choix: ["Au foyer objet de l'objectif, du côté de l'étoile observée","Au foyer image de l'objectif (aussi foyer objet de l'oculaire)","Au foyer image de l'oculaire, du côté de l'œil de l'observateur","Sur la rétine"],
    bonne: 1,
    explication: "Objet à l'infini → image au foyer image F'obj. Pour que l'image finale soit à l'infini (emmétrope désaccommodé), cette image doit être au foyer objet de l'oculaire : F'obj = Foc. C'est un système afocal.",
    surLaCopie: "L'étoile est à l'infini : son image par l'objectif est au foyer image F'obj.\nL'œil emmétrope n'accommode pas : l'image finale doit être à l'infini, donc l'image intermédiaire est au foyer objet de l'oculaire.\nF'obj = Foc : la lunette est afocale.",
    indice: "Une étoile est à l'infini : où l'objectif en forme-t-il l'image ? Et où doit se trouver l'objet de l'oculaire pour que l'image finale reparte à l'infini ?"
  },
  {
    id: "U43-003", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "difficile",
    question: "Lunette réglée pour un œil emmétrope qui n'accommode pas. On vise une étoile B située hors de l'axe (faisceau incident incliné). Quel tracé est juste ?",
    choix: ["Tracé juste : B₁ dans le plan F'obj = Foc, faisceau émergent parallèle et incliné","Les rayons convergent sur l'axe, au foyer image de l'objectif, comme pour un objet sur l'axe","Le faisceau émergent ressort parallèle à l'axe optique, sans inclinaison, quelle que soit la hauteur de B","Le faisceau émergent converge : F'obj et Foc ne sont pas confondus dans une lunette afocale"],
    choixSchemas: ["img/schemas/U43/lunette-trace-juste.svg", "img/schemas/U43/lunette-trace-faux-image-sur-axe.svg", "img/schemas/U43/lunette-trace-faux-parallele-axe.svg", "img/schemas/U43/lunette-trace-faux-foyers-separes.svg"],
    bonne: 0,
    explication: "Un faisceau parallèle incliné converge dans le plan focal image de l'objectif, hors de l'axe : c'est B₁. Lunette afocale : ce plan est aussi le plan focal objet de l'oculaire, donc le faisceau ressort parallèle, incliné comme la droite de B₁ au centre de l'oculaire. Seul un faisceau parallèle à l'axe converge sur l'axe. Avec F'obj et Foc séparés, le faisceau ne ressortirait pas parallèle.",
    indice: "Un faisceau parallèle incliné converge dans le plan focal image, mais pas forcément sur l'axe. Et un point du plan focal objet de l'oculaire donne un faisceau émergent… ?"
  },
  {
    id: "U43-004", epreuve: "U43", theme: "Chaîne des conjugués", session: "2021", difficulte: "moyen",
    question: "Un utilisateur amétrope, sans lunettes et sans accommoder, voit net à travers un instrument. Où est l'image finale donnée par l'instrument ?",
    choix: ["À l'infini", "Sur le remotum de l'utilisateur", "Sur son proximum", "Au foyer objet de son œil"],
    bonne: 1,
    explication: "Un œil qui n'accommode pas voit net uniquement les objets placés sur son remotum. L'instrument doit donc conjuguer l'image finale avec le remotum. À l'infini, ce n'est vrai que pour l'emmétrope.",
    indice: "Sans accommoder, un œil ne voit net qu'un seul point de l'espace. Lequel ?"
  },
  {
    id: "U43-005", epreuve: "U43", theme: "Chaîne des conjugués", session: "2023", difficulte: "facile",
    question: "Un miroir plan (miroir d'un reflex, miroir de renvoi d'un télescope) donne d'un objet réel une image :",
    choix: ["Réelle, renversée, de même taille, comme avec une lentille convergente","Virtuelle, symétrique par rapport au miroir, de même taille","Virtuelle, agrandie, située derrière le miroir à une distance double","Réelle, à l'infini, quelle que soit la position de l'objet"],
    bonne: 1,
    explication: "Le miroir plan a une vergence nulle : l'image est symétrique de l'objet par rapport au miroir et de même taille. Il ne fait que renvoyer la lumière dans une autre direction.",
    indice: "Pense à ton reflet dans une glace : où semble-t-il se trouver, et a-t-il changé de taille ?"
  },
  {
    id: "U43-006", epreuve: "U43", theme: "Chaîne des conjugués", session: "2018", difficulte: "moyen",
    question: "Microscope réglé pour un emmétrope qui n'accommode pas. Où est placée la préparation par rapport à l'objectif ?",
    choix: ["Exactement au foyer objet de l'objectif, comme on le ferait pour une loupe","Un peu au-delà du foyer objet (plus loin de l'objectif que F)","Entre le foyer objet et l'objectif","À l'infini, très loin de l'objectif"],
    bonne: 1,
    explication: "L'objectif doit donner une image réelle et agrandie, située au foyer objet de l'oculaire. Pour une image réelle agrandie, l'objet est placé un peu plus loin que le foyer objet (entre F et 2F). Au foyer même, l'image partirait à l'infini ; entre F et l'objectif, l'image serait virtuelle.",
    surLaCopie: "L'emmétrope n'accommode pas : l'image intermédiaire A₁ doit être en Foc, après l'objectif, réelle et agrandie.\nPour donner une image réelle agrandie, l'objet est entre F et 2F : la préparation est un peu au-delà du foyer objet de l'objectif.",
    indice: "L'objectif doit donner une image réelle et agrandie. Où placer l'objet par rapport à F pour obtenir ça avec une lentille convergente ?",
    schema: "img/schemas/U43/microscope-chaine-emmetrope.svg",
    schemaTexte: "Tracé à l'échelle : la préparation AB, placée à 24 mm de l'objectif (f' = 20 mm), donne une image A₁B₁ réelle, renversée, 5 fois plus grande, à 120 mm, dans le plan focal objet de l'oculaire ; les rayons ressortent parallèles."
  },
  {
    id: "U43-131", epreuve: "U43", theme: "Chaîne des conjugués", session: "2019", difficulte: "moyen",
    question: "Frontofocomètre : la mire T donne par le collimateur une image Tc, le verre mesuré en donne T', puis l'objectif de la lunette de visée en donne T''. La lunette est réglée sur l'infini (réticule au foyer image de son objectif). La mire est nette sur le réticule. Quelle chaîne est juste ?",
    choix: ["Tc = F'v (foyer image du verre) → T' à l'infini → T'' = F'obj, sur le réticule", "Tc à l'infini → T' = F'v → T'' = F'obj, sur le réticule", "Tc = Fv (foyer objet du verre) → T' à l'infini → T'' = F'obj, sur le réticule", "Tc = Fv → T' = F'v → T'' sur le réticule"],
    bonne: 2,
    explication: "On part de la fin. La lunette est réglée sur l'infini : pour que T'' soit sur le réticule (F'obj), T' doit être à l'infini. Pour que le verre donne une image à l'infini, son objet Tc doit être à son foyer objet Fv.\nChaîne : T → Tc = Fv → T' à l'infini → T'' = F'obj (réticule).\nC'est le déplacement de la mire qui amène Tc en Fv : sa lecture donne la vergence du verre.",
    indice: "Pars de la fin : où doit être T' pour que la lunette réglée sur l'infini en donne une image sur son réticule ?",
    erreurs: { 0: { type: "notion", message: "Un objet au foyer image ne donne pas d'image à l'infini. C'est l'objet placé au foyer objet Fv qui donne une image à l'infini." } }
  },
  {
    id: "U43-133", epreuve: "U43", theme: "Chaîne des conjugués", session: "2023", difficulte: "facile",
    cas: "CAS-U43-02", etape: 1,
    type: "calcul",
    question: "L'objectif donne d'un paysage lointain une image nette sur le dépoli, après renvoi par le miroir. À quelle distance du miroir faut-il placer le dépoli, mesurée le long du trajet de la lumière ? (en mm)",
    reponse: { valeur: 20, unite: "mm", decimales: 0, signe: false },
    fausses: [50, 80, 30],
    explication: "Objet à l'infini : l'image se forme au foyer image de l'objectif, 50 mm après lui, en comptant tout le trajet de la lumière.\nLe miroir est à 30 mm de l'objectif. Il renvoie la lumière sans changer la longueur du trajet : il reste 50 − 30 = 20 mm après le miroir.\nLe dépoli est donc à 20 mm du miroir, sur le trajet renvoyé vers le haut.",
    surLaCopie: "Paysage à l'infini : l'image se forme en F'obj, à 50 mm de l'objectif le long du trajet de la lumière.\nLe miroir plan est à 30 mm et ne change pas la longueur du trajet : il reste 50 − 30 = 20 mm.\nLe dépoli est à 20 mm du miroir.",
    indice: "Un objet à l'infini donne son image au foyer image. Le miroir plan plie le trajet sans le raccourcir.",
    erreurs: [
      { valeur: 50, type: "notion", message: "Tu as donné la distance totale depuis l'objectif. Le miroir est déjà à 30 mm : il reste 20 mm après lui." },
      { valeur: 80, type: "notion", message: "Tu as ajouté les deux distances. L'image se forme 50 mm après l'objectif en tout, miroir compris : 50 − 30 = 20 mm." }
    ]
  },
  {
    id: "U43-132", epreuve: "U43", theme: "Chaîne des conjugués", session: "2023", difficulte: "moyen",
    cas: "CAS-U43-02", etape: 2,
    contexte: "Le photographe est emmétrope et n'accommode pas. Il regarde le dépoli à travers la loupe.",
    question: "On note A₁ l'image du paysage par l'objectif, A₂ son image par le miroir, A' son image par la loupe. Quelle chaîne est juste ?",
    choix: ["A₁ = F'obj → A₂ = A₁ (le miroir ne déplace pas l'image) → A' à l'infini","A₁ = F'obj → A₂ sur le dépoli = F'lou → A' à l'infini","A₁ = Fobj → A₂ sur le dépoli = Flou → A' sur le remotum","A₁ = F'obj → A₂ symétrique de A₁, sur le dépoli = Flou → A' à l'infini"],
    bonne: 3,
    explication: "Objet à l'infini : l'objectif vise A₁ = F'obj. Le miroir coupe la lumière avant ce point : A₁ est un objet virtuel pour le miroir, qui en donne A₂, symétrique de A₁ par rapport à lui. A₂ est réel, sur le dépoli.\nEmmétrope sans accommoder : A' doit être à l'infini, donc A₂ au foyer objet de la loupe.\nChaîne : A∞ → A₁ = F'obj → A₂ sur le dépoli = Flou → A' à l'infini.",
    indice: "Pour que la loupe donne une image à l'infini, où doit se trouver son objet ?",
    erreurs: {
      1: { type: "notion", message: "Pour que l'image finale parte à l'infini, l'objet de la loupe doit être à son foyer objet Flou, pas à son foyer image." },
      0: { type: "notion", message: "Le miroir plan déplace l'image : A₂ est le symétrique de A₁ par rapport au miroir. Il ne change ni sa taille ni la longueur du trajet." }
    }
  },
  {
    id: "U43-134", epreuve: "U43", theme: "Œil et instrument", session: "2023", difficulte: "difficile",
    cas: "CAS-U43-02", etape: 3,
    type: "calcul",
    contexte: "Un autre photographe est myope de −5,00 δ. Il ôte ses lunettes et n'accommode pas. Son œil est au foyer image de la loupe.",
    question: "Le dépoli ne bouge pas. De combien de millimètres faut-il rapprocher la loupe du dépoli, par rapport au réglage pour un emmétrope ?",
    reponse: { valeur: 8, unite: "mm", decimales: 0, signe: false },
    fausses: [32, 16, 4],
    explication: "Remotum : HR = [[1|R]] = [[1|−5]] = −0,20 m = −200 mm.\nL'œil est en F'lou : l'image A' doit être sur le remotum, donc x' = F'lou A' = −200 mm.\nNewton : x = [[−f'²|x']] = [[−1 600|−200]] = +8 mm\nA₂ (le dépoli) doit être 8 mm après Flou : à 32 mm de la loupe au lieu de 40. On rapproche la loupe de 8 mm.",
    surLaCopie: "HR = [[1|−5,00]] = −0,20 m = −200 mm. L'œil est au foyer image de la loupe : F'louA' = −200 mm.\nNewton : FlouA₂ = [[−f'²|F'louA']] = [[−1 600|−200]] = +8 mm\nLe dépoli doit être 8 mm après Flou : on rapproche la loupe de 8 mm.",
    indice: "Place A' sur le remotum, puis utilise Newton : x·x' = −f'², avec f' = 40 mm et x' = F'lou A'.",
    erreurs: [
      { valeur: 32, type: "notion", message: "32 mm est la nouvelle distance entre le dépoli et la loupe. On demande le déplacement : 40 − 32 = 8 mm." }
    ]
  },
  {
    id: "U43-135", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    type: "calcul",
    question: "Un emmétrope tient une loupe de focale 50 mm à 20 mm devant son œil. L'objet est à 40 mm devant la loupe. Quelle accommodation lui faut-il pour voir l'image nette ? (en δ, arrondie au dixième)",
    reponse: { valeur: 4.5, unite: "δ", decimales: 1, signe: true, tolerance: 0.05 },
    fausses: [5, 5.6, 4.2],
    explication: "Image par la loupe : [[1|OA']] = [[1|50]] + [[1|−40]] = [[4|200]] − [[5|200]] = [[−1|200]]\nOA' = −200 mm : image virtuelle, 200 mm devant la loupe.\nPar rapport à l'œil : 200 + 20 = 220 mm devant lui.\nAccommodation de l'emmétrope : A = [[1|0,220]] ≈ 4,5 δ\nChaîne : A → A' (virtuelle, 220 mm devant l'œil) → A'' sur la rétine.",
    surLaCopie: "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|50]] + [[1|−40]] = [[−1|200]], donc OA' = −200 mm : image virtuelle.\nDistance à l'œil : 200 + 20 = 220 mm = 0,220 m\nEmmétrope : A = [[1|0,220]] ≈ 4,5 δ",
    indice: "Trouve d'abord l'image par la loupe, puis sa distance à l'œil (pas à la loupe).",
    erreurs: [
      { valeur: 5, type: "notion", message: "Tu as pris la distance de l'image à la loupe. L'accommodation se calcule depuis l'œil : 200 + 20 = 220 mm, soit 4,5 δ." }
    ]
  },
  {
    id: "U43-136", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "difficile",
    type: "calcul",
    question: "Un téléobjectif : lentille L₁ (f'₁ = +50 mm), puis lentille L₂ (f'₂ = −25 mm) placée 40 mm après L₁. L'objet est à l'infini. Calcule O₂A', la position de l'image finale par rapport à L₂ (en mm, au dixième, avec son signe).",
    reponse: { valeur: 16.7, unite: "mm", decimales: 1, signe: true, tolerance: 0.1 },
    fausses: [-7.1, -16.7, 7.1],
    explication: "L₁ : objet à l'infini, donc A₁ = F'₁, 50 mm après L₁.\nL₂ est à 40 mm : A₁ est 10 mm après L₂. Pour L₂, c'est un objet virtuel : O₂A₁ = +10 mm.\nL₂ : [[1|O₂A']] = [[1|−25]] + [[1|10]] = [[−2|50]] + [[5|50]] = [[3|50]]\nO₂A' ≈ +16,7 mm : image réelle, après L₂.\nChaîne : A∞ → A₁ = F'₁ (objet virtuel pour L₂) → A' à 16,7 mm après L₂.",
    surLaCopie: "Objet à l'infini : A₁ = F'₁, à 50 mm de L₁. O₂A₁ = 50 − 40 = +10 mm : objet virtuel pour L₂.\n[[1|O₂A']] = [[1|f'₂]] + [[1|O₂A₁]] = [[1|−25]] + [[1|10]] = [[3|50]]\nO₂A' ≈ +16,7 mm : image réelle, 16,7 mm après L₂.",
    indice: "A₁ se forme-t-il avant ou après L₂ ? Le signe de O₂A₁ en dépend.",
    erreurs: [
      { valeur: -7.1, type: "signe", message: "Tu as pris A₁ comme un objet réel. A₁ se forme 10 mm après L₂ : pour L₂, O₂A₁ = +10 mm." }
    ]
  },
  {
    id: "U43-137", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    type: "calcul",
    question: "Un viseur a un objectif L₁ et une lentille de redressement L₂. L₁ donne de l'objet une image A₁B₁ avec γ₁ = −3. Pour L₂, A₁B₁ est à O₂A₁ = −60 mm, et L₂ en donne une image A₂B₂ à O₂A₂ = +90 mm. Calcule le grandissement total γ, avec son signe.",
    reponse: { valeur: 4.5, unite: "", decimales: 1, signe: true, tolerance: 0.05 },
    fausses: [-4.5, -1.5, 2],
    explication: "γ₂ = [[O₂A₂|O₂A₁]] = [[90|−60]] = −1,5\nγ = γ₁ × γ₂ = (−3) × (−1,5) = +4,5\nL'image finale est droite et 4,5 fois plus grande. Deux renversements de suite redonnent une image droite : c'est le rôle de L₂.",
    surLaCopie: "γ₂ = [[O₂A₂|O₂A₁]] = [[90|−60]] = −1,5\nγ = γ₁ × γ₂ = (−3) × (−1,5) = +4,5\nγ est positif : l'image finale est droite, 4,5 fois plus grande que l'objet.",
    indice: "Calcule γ₂ avec ses signes, puis multiplie les deux grandissements.",
    erreurs: [
      { valeur: -4.5, type: "signe", message: "Tu as pris O₂A₁ = +60 mm. A₁B₁ est avant L₂ : O₂A₁ = −60 mm, donc γ₂ = −1,5 et γ = +4,5." }
    ]
  },
  {
    id: "U43-138", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "facile",
    question: "Un emmétrope qui n'accommode pas regarde dans une lunette afocale. La chaîne se termine ainsi : … → A' à l'infini → (œil) → A''. Où se trouve A'' ?",
    choix: ["Au foyer objet de l'œil", "Au foyer image de l'œil F'œil, sur la rétine", "Sur la rétine, en avant du foyer image de l'œil", "Au remotum de l'œil"],
    bonne: 1,
    explication: "Un objet à l'infini donne son image au foyer image. Pour un œil emmétrope qui n'accommode pas, ce foyer image est sur la rétine : A'' = F'œil.\nFin de chaîne : A' à l'infini → A'' = F'œil (rétine).",
    indice: "Pour l'œil, A' est un objet à l'infini. Où se forme l'image d'un objet à l'infini ?"
  },
  {
    id: "U43-139", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "difficile",
    question: "Un myope de −2,50 δ (remotum à 400 mm devant l'œil), sans lunettes et sans accommoder, utilise une loupe de focale 50 mm. Son œil est au foyer image de la loupe. Où placer l'objet ?",
    choix: ["À 56,25 mm devant la loupe, au-delà du foyer objet de la loupe","À 43,75 mm devant la loupe (6,25 mm après le foyer objet)","Au foyer objet, à 50 mm devant la loupe, comme pour un emmétrope","À 6,25 mm devant la loupe, presque contre la lentille"],
    bonne: 1,
    explication: "L'image A' doit être sur le remotum. L'œil est en F' : x' = F'A' = −400 mm.\nNewton : x = [[−f'²|x']] = [[−2 500|−400]] = +6,25 mm\nL'objet est 6,25 mm après F, donc entre F et la loupe : à 50 − 6,25 = 43,75 mm devant elle.\nChaîne : A → A' = R (400 mm devant l'œil) → A'' sur la rétine.",
    surLaCopie: "L'image A' doit être au remotum. L'œil est en F' : x' = F'A' = −400 mm.\nNewton : FA = [[−f'²|F'A']] = [[−2 500|−400]] = +6,25 mm\nL'objet est à 50 − 6,25 = 43,75 mm devant la loupe.",
    indice: "Place A' sur le remotum et utilise Newton : x·x' = −f'², avec x' = F'A'.",
    erreurs: {
      0: { type: "signe", message: "Tu as trouvé FA = −6,25 mm. Avec x' = F'A' = −400 mm, Newton donne x = +6,25 mm : l'objet est entre F et la loupe." },
      2: { type: "notion", message: "Au foyer objet, l'image part à l'infini (réglage d'un emmétrope). Ce myope voit net sans accommoder seulement sur son remotum." }
    }
  },
  {
    id: "U43-140", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "difficile",
    type: "pose",
    question: "Un microscope a un objectif de focale 10 mm et un oculaire de focale 20 mm. La préparation est à 11 mm devant l'objectif. Un myope de −10 δ l'utilise sans lunettes et sans accommoder, l'œil au foyer image de l'oculaire. Trouve la distance entre l'objectif et l'oculaire, étape par étape.",
    etapes: [
      {
        consigne: "Position de l'image intermédiaire O₁A₁ (en mm)",
        reponse: { valeur: 110, unite: "mm", decimales: 0, signe: true },
        aide: "Relation de conjugaison avec l'objectif : [[1|O₁A₁]] = [[1|f'obj]] + [[1|O₁A]], avec O₁A = −11 mm.",
        ligne: "[[1|O₁A₁]] = [[1|10]] + [[1|−11]] = [[11|110]] − [[10|110]] = [[1|110]]\nDonc O₁A₁ = +110 mm",
        erreurs: [{ valeur: 5.24, type: "signe", message: "Tu as pris O₁A = +11 mm. La préparation est un objet réel, avant l'objectif : O₁A = −11 mm." }]
      },
      {
        consigne: "Position du remotum par rapport à l'œil, HR (en mm)",
        reponse: { valeur: -100, unite: "mm", decimales: 0, signe: true },
        aide: "HR = [[1|R]], en mètres puis en mm. Le remotum d'un myope est devant l'œil.",
        ligne: "HR = [[1|−10]] = −0,10 m = −100 mm\nL'œil est en F'oc, donc x' = F'oc A' = −100 mm."
      },
      {
        consigne: "Position de A₁ par rapport au foyer objet de l'oculaire, Foc A₁ (en mm)",
        reponse: { valeur: 4, unite: "mm", decimales: 0, signe: true },
        aide: "Newton avec l'oculaire : x·x' = −f'oc², avec x' = −100 mm et f'oc = 20 mm.",
        ligne: "x = [[−f'oc²|x']] = [[−400|−100]] = +4 mm\nA₁ est 4 mm après Foc, donc à 20 − 4 = 16 mm avant l'oculaire.",
        erreurs: [{ valeur: -4, type: "signe", message: "Le remotum du myope est devant l'œil : x' = −100 mm. Avec x' = +100 mm, on trouverait x = −4 mm, ce qui est faux." }]
      },
      {
        consigne: "Distance entre l'objectif et l'oculaire O₁O₂ (en mm)",
        reponse: { valeur: 126, unite: "mm", decimales: 0, signe: false },
        aide: "A₁ est à 110 mm après l'objectif et à 16 mm avant l'oculaire.",
        ligne: "O₁O₂ = 110 + 16 = 126 mm",
        erreurs: [{ valeur: 130, type: "notion", message: "130 mm correspond au réglage d'un emmétrope (A₁ en Foc). Ici A₁ est 4 mm après Foc, à 16 mm de l'oculaire : 110 + 16 = 126 mm." }]
      }
    ],
    explication: "Chaîne : A → A₁ (110 mm après l'objectif, 4 mm après Foc) → A' sur le remotum, 100 mm devant l'œil → A'' sur la rétine. L'oculaire est 4 mm plus près de l'objectif que pour un emmétrope.",
    surLaCopie: "[[1|O₁A₁]] = [[1|10]] + [[1|−11]] = [[1|110]], donc O₁A₁ = +110 mm\nHR = [[1|−10]] = −0,10 m = −100 mm. L'œil est en F'oc : F'ocA' = −100 mm.\nNewton : FocA₁ = [[−400|−100]] = +4 mm, donc A₁ est à 20 − 4 = 16 mm avant l'oculaire.\nO₁O₂ = 110 + 16 = 126 mm"
  },
  {
    id: "U43-141", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "Lunette de Galilée réglée pour un emmétrope qui n'accommode pas : objectif convergent, oculaire divergent. L'objectif vise l'image A₁ d'une étoile en F'obj. Pour l'oculaire, A₁ est :",
    choix: ["Un objet réel, placé à son foyer objet Foc", "Un objet virtuel, placé à son foyer image F'oc", "Un objet virtuel, placé à son foyer objet Foc", "L'image finale, vue directement par l'œil"],
    bonne: 2,
    explication: "L'oculaire est placé avant F'obj : la lumière le traverse avant de converger en A₁. A₁ est donc après l'oculaire : c'est un objet virtuel pour lui.\nLunette afocale : l'image finale est à l'infini, donc A₁ = Foc. Pour une lentille divergente, le foyer objet Foc est après la lentille, ce qui est cohérent.\nChaîne : A∞ → A₁ = F'obj = Foc (objet virtuel) → A' à l'infini.",
    surLaCopie: "Étoile à l'infini : A₁ = F'obj. L'oculaire est placé avant ce point, la lumière le traverse avant de converger : A₁ est un objet virtuel pour l'oculaire.\nEmmétrope sans accommoder : image finale à l'infini, donc A₁ = Foc.",
    indice: "La lumière rencontre-t-elle l'oculaire avant ou après le point où elle converge ?",
    erreurs: {
      0: { type: "notion", message: "La lumière traverse l'oculaire avant de converger en A₁ : A₁ est après l'oculaire, c'est un objet virtuel." },
      1: { type: "notion", message: "Pour que l'image finale parte à l'infini, l'objet doit être au foyer objet. Pour une divergente, Foc est après la lentille." }
    }
  },
  {
    id: "U43-142", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "Un projecteur de diapositives : lampe, condenseur, diapositive, objectif, écran. Pour que l'écran soit éclairé de façon régulière, où le condenseur doit-il former l'image du filament de la lampe ?",
    choix: ["Dans le plan de l'objectif (sur sa pupille)","Sur la diapositive, dans le plan de l'objet à projeter","Sur l'écran, dans le plan où l'image se forme","À l'infini, très loin derrière l'écran"],
    bonne: 0,
    explication: "Il y a deux chaînes à écrire. Celle de l'objet : diapositive → (objectif) → image nette sur l'écran. Celle de la source : filament → (condenseur) → image dans l'objectif.\nAinsi toute la lumière passe dans l'objectif, et le filament n'est net ni sur la diapositive ni sur l'écran : l'éclairage est régulier.\nSi l'image du filament tombait sur la diapositive, on verrait le filament sur l'écran.",
    surLaCopie: "Première chaîne : diapositive → objectif → écran, où l'image est nette.\nSeconde chaîne : filament → condenseur → pupille de l'objectif. Le filament n'est net ni sur la diapositive ni sur l'écran : l'éclairement est uniforme et toute la lumière passe dans l'objectif.",
    indice: "Le filament ne doit pas se voir sur l'écran. Et toute la lumière doit entrer dans l'objectif."
  },
  {
    id: "U43-143", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "L₁ (f'₁ = +40 mm), puis L₂ (f'₂ = +30 mm) placée 150 mm après L₁. Un objet réel est à 60 mm devant L₁. Où se forme l'image finale ?",
    choix: ["À 60 mm après L₂, là où l'image réelle se forme sur un écran placé derrière","À l'infini : A₁ est au foyer objet de L₂, donc les rayons sortent parallèles","Au foyer image de L₂, 30 mm après elle, à la sortie du système","À 15 mm après L₂, pour un observateur placé juste derrière"],
    bonne: 1,
    explication: "L₁ : [[1|O₁A₁]] = [[1|40]] + [[1|−60]] = [[3|120]] − [[2|120]] = [[1|120]], donc O₁A₁ = +120 mm.\nO₂A₁ = 120 − 150 = −30 mm : A₁ est 30 mm avant L₂, exactement à son foyer objet F₂.\nL'image finale est à l'infini. Chaîne : A → A₁ = F₂ → A' à l'infini.\nIci, A₁ tombe sur F₂ : on conclut sans calculer O₂A'.",
    surLaCopie: "[[1|O₁A₁]] = [[1|40]] + [[1|−60]] = [[1|120]], donc O₁A₁ = +120 mm\nO₂A₁ = 120 − 150 = −30 mm, et f'₂ = 30 mm : A₁ est en F₂.\nL'image finale est rejetée à l'infini.",
    indice: "Calcule O₁A₁, puis compare la position de A₁ à celle du foyer objet de L₂.",
    erreurs: {
      3: { type: "signe", message: "Tu as pris O₂A₁ = +30 mm. A₁ est 30 mm avant L₂ : c'est un objet réel, O₂A₁ = −30 mm, au foyer objet." },
      2: { type: "notion", message: "Le foyer image reçoit l'image d'un objet à l'infini. Ici c'est l'inverse : l'objet A₁ est au foyer objet, l'image part à l'infini." }
    }
  },

  {
    id: "U43-144", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "Deux lentilles convergentes L₁ puis L₂. Un rayon issu de B passe par le foyer objet F₁ de L₁. Après L₂, ce rayon passe par :",
    choix: ["Le foyer image F'₂ de L₂", "Le foyer objet F₂ de L₂", "Le centre O₂, sans être dévié", "Nulle part : il reste parallèle à l'axe"],
    bonne: 0,
    explication: "Un rayon qui passe par F₁ ressort de L₁ parallèle à l'axe. Pour L₂, c'est un rayon parallèle à l'axe : il ressort en passant par F'₂.\nCe rayon sert à passer de L₁ à L₂ sans calcul.",
    indice: "Que devient, après L₁, un rayon qui passe par F₁ ? Et que fait L₂ d'un rayon de ce genre ?",
    erreurs: { 3: { type: "notion", message: "Il ressort de L₁ parallèle à l'axe, mais L₂ le dévie : un rayon parallèle à l'axe ressort par le foyer image F'₂." } }
  },
  {
    id: "U43-145", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "L₁ forme l'image B₁ après L₂ : pour L₂, B₁ est un objet virtuel. Quel rayon permet de construire facilement l'image B₂ ?",
    choix: ["Un rayon qui part de B₁ et revient vers L₂, en sens inverse de la lumière","Le rayon qui vise B₁ en passant par le centre O₂ : il n'est pas dévié","Aucun : on ne construit pas l'image d'un objet virtuel avec des rayons","Le rayon qui part de B₁ parallèlement à l'axe"],
    bonne: 1,
    explication: "Avec un objet virtuel, les rayons arrivent sur L₂ en visant B₁. Le rayon qui vise B₁ en passant par O₂ n'est pas dévié : B₂ est sur ce rayon.\nDeuxième rayon utile : celui qui passe par F₂ en visant B₁, il ressort parallèle à l'axe. B₂ est au croisement des deux.",
    indice: "Les rayons ne partent pas de B₁ : ils arrivent sur L₂ en le visant. Lequel de ces rayons n'est pas dévié ?",
    erreurs: { 2: { type: "notion", message: "Un objet virtuel se construit comme un objet réel, avec les rayons qui le visent. Celui qui vise B₁ par O₂ n'est pas dévié." } }
  },
  {
    id: "U43-146", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    question: "Lunette afocale : B₁ est dans le plan focal commun F'ob = Foc. Que donne le rayon qui part de B₁ et passe par le centre de l'oculaire ?",
    choix: ["La position de l'image finale B₂ sur l'axe, à distance finie","Le foyer image de l'oculaire, point où convergent les rayons","La direction des rayons qui sortent de l'oculaire","Le bord du champ de pleine lumière de l'instrument"],
    bonne: 2,
    explication: "B₁ est dans le plan focal objet de l'oculaire : tous les rayons issus de B₁ ressortent parallèles entre eux. Le rayon qui passe par le centre n'est pas dévié, il donne donc leur direction commune.\nL'image finale B₂ est à l'infini, dans cette direction.",
    indice: "Un point du plan focal objet donne des rayons émergents parallèles entre eux. Lequel est le plus simple à tracer ?",
    erreurs: { 0: { type: "notion", message: "B₁ est au foyer objet de l'oculaire : l'image finale est à l'infini. Le rayon par le centre donne la direction de cette image à l'infini." } }
  },

  // ---------- Vergences et focales ----------
  {
    id: "U43-007", epreuve: "U43", theme: "Vergences et focales", session: "2021", difficulte: "facile",
    question: "Sur le tracé, on cote la distance focale image d'un collimateur : f' = 125 mm. Quelle est sa vergence ?",
    choix: ["+0,125 δ", "+1,25 δ", "+8,00 δ", "+12,50 δ"],
    bonne: 2,
    explication: "D = [[1|f']] avec f' en mètres.\nD = [[1|0,125]] = +8,00 δ\nAttention à l'échelle du dessin : on convertit la cote en vraie grandeur avant de calculer.",
    surLaCopie: "D = [[1|f']], avec f' en mètres : D = [[1|0,125]] = +8,00 δ\nLe collimateur est convergent.",
    indice: "D = [[1|f']], mais avec f' en mètres. Convertis d'abord les millimètres."
  },
  {
    id: "U43-008", epreuve: "U43", theme: "Vergences et focales", session: "2024", difficulte: "moyen",
    question: "Un condenseur plan-convexe a un indice n = 1,5 et un rayon de courbure de 50 mm (l'autre face est plane). Sa vergence vaut environ :",
    choix: ["+5 δ", "+10 δ", "+20 δ", "+30 δ"],
    bonne: 1,
    explication: "La face plane a une vergence nulle. Il reste celle du dioptre sphérique :\nD = [[n − 1|r]] = [[0,5|0,050]] = +10 δ",
    surLaCopie: "La face plane a une vergence nulle. Pour la face courbe, r en mètres :\nD = [[n − 1|r]] = [[0,5|0,050]] = +10 δ",
    indice: "Une face plane n'a aucune vergence. Pour le dioptre sphérique, utilise D = [[n − 1|r]], avec r en mètres."
  },
  {
    id: "U43-009", epreuve: "U43", theme: "Vergences et focales", session: "2023", difficulte: "moyen",
    question: "On clipse une lentille macro de +5 δ sur un objectif photo réglé sur l'infini. Quel objet sera net sur la pellicule ?",
    choix: ["Un objet à 5 cm", "Un objet à 20 cm", "Un objet à 50 cm", "Un objet à l'infini"],
    bonne: 1,
    explication: "L'objectif réglé sur l'infini a besoin de rayons parallèles. La lentille macro les fournit si l'objet est à son foyer objet :\nd = [[1|D]] = [[1|5]] = 0,20 m\nSoit 20 cm devant elle.",
    surLaCopie: "L'objectif est réglé sur l'infini : l'image donnée par la lentille macro doit être à l'infini, donc l'objet est à son foyer objet.\nd = [[1|D]] = [[1|5]] = 0,20 m : l'objet net est à 20 cm devant la lentille macro.",
    indice: "L'objectif réglé sur l'infini attend des rayons parallèles. Où placer l'objet pour que la lentille macro les rende parallèles ?"
  },

  // ---------- Œil et instrument (6/8) ----------
  {
    id: "U43-010", epreuve: "U43", theme: "Œil et instrument", session: "2024", difficulte: "facile",
    question: "Sur le tracé, on cote le remotum de l'œil : HR = −125 mm (R devant l'œil). Réfraction axiale et amétropie ?",
    choix: ["R = +8,00 δ, hypermétrope", "R = −8,00 δ, myope", "R = −0,125 δ, myope", "R = −12,50 δ, myope"],
    bonne: 1,
    explication: "R = [[1|HR]] = [[1|−0,125]] = −8,00 δ\nRemotum réel devant l'œil, donc R négatif : l'œil est myope.",
    surLaCopie: "R = [[1|HR]] = [[1|−0,125]] = −8,00 δ\nLe remotum est réel, devant l'œil (R négatif) : l'œil est myope de 8,00 δ.",
    indice: "R = [[1|HR]], avec HR en mètres et son signe. Un remotum devant l'œil donne quel signe ?"
  },
  {
    id: "U43-011", epreuve: "U43", theme: "Œil et instrument", session: "2018", difficulte: "facile",
    question: "Le remotum est derrière l'œil : HR = +250 mm. Réfraction axiale et amétropie ?",
    choix: ["R = −4,00 δ, myope", "R = +4,00 δ, hypermétrope", "R = +2,50 δ, hypermétrope", "R = 0, emmétrope"],
    bonne: 1,
    explication: "R = [[1|HR]] = [[1|+0,25]] = +4,00 δ\nRemotum virtuel derrière l'œil, donc R positif : l'œil est hypermétrope.",
    surLaCopie: "R = [[1|HR]] = [[1|0,25]] = +4,00 δ\nLe remotum est virtuel, derrière l'œil (R positif) : l'œil est hypermétrope de 4,00 δ.",
    indice: "R = [[1|HR]], avec HR en mètres. Un remotum virtuel derrière l'œil, c'est quelle amétropie ?"
  },
  {
    id: "U43-012", epreuve: "U43", theme: "Œil et instrument", session: "2023", difficulte: "difficile",
    question: "Un myope de −4,00 δ, sans lunettes, regarde dans un viseur dont l'image finale se trouve à 20 cm devant son œil. Quelle accommodation lui faut-il ?",
    choix: ["0 δ", "+1,00 δ", "+4,00 δ", "+5,00 δ"],
    bonne: 1,
    explication: "Proximité de l'image : [[1|−0,20]] = −5 δ\nAccommodation = R − proximité = −4 − (−5) = +1,00 δ\nSon remotum est à 25 cm : l'image à 20 cm est un peu plus près, il accommode un peu.",
    surLaCopie: "Acc = R − [[1|HA']] = −4,00 − [[1|−0,20]] = −4,00 + 5,00 = +1,00 δ\nL'image est un peu plus près que son remotum (25 cm) : il accommode de 1,00 δ.",
    indice: "Calcule d'abord la proximité de l'image ([[1|distance]] en m, négative devant l'œil). L'accommodation est l'écart entre R et cette proximité."
  },
  {
    id: "U43-013", epreuve: "U43", theme: "Œil et instrument", session: "2023", difficulte: "moyen",
    question: "Le même myope (−4,00 δ), sans lunettes, regarde dans un instrument réglé pour un emmétrope (image finale à l'infini). Que se passe-t-il ?",
    choix: ["Il voit net en accommodant de 4 δ, comme pour un objet rapproché","Il voit net sans accommoder, comme un emmétrope","Il ne voit pas net : l'image est au-delà de son remotum","Il voit net en accommodant de 0,25 δ"],
    bonne: 2,
    explication: "L'accommodation sert uniquement à voir plus près que le remotum. Une image à l'infini est plus loin que son remotum (25 cm) : flou impossible à rattraper. Il faut régler l'oculaire ou garder ses lunettes.",
    surLaCopie: "HR = [[1|−4,00]] = −0,25 m : le remotum est à 25 cm devant l'œil. L'image finale est à l'infini, donc plus loin que le remotum.\nL'accommodation ne permet de voir que plus près : l'image reste floue. Il faut régler l'oculaire ou garder les lunettes.",
    indice: "Où est le remotum d'un myope de −4 δ ? L'accommodation permet-elle de voir plus loin que lui, ou seulement plus près ?"
  },
  {
    id: "U43-014", epreuve: "U43", theme: "Œil et instrument", session: "2021", difficulte: "moyen",
    question: "Par rapport au réglage pour un emmétrope, comment faut-il déplacer l'oculaire pour un utilisateur myope ?",
    choix: ["L'éloigner de l'image intermédiaire, vers l'œil de l'observateur","Le rapprocher de l'image intermédiaire (vers l'objectif)","Le tourner de 90° autour de l'axe optique","Ne pas le bouger : l'œil compense seul"],
    bonne: 1,
    explication: "Le myope doit recevoir une image virtuelle à distance finie (sur son remotum). Pour cela, l'image intermédiaire doit se trouver entre le foyer objet et l'oculaire, donc on rapproche l'oculaire de cette image.",
    surLaCopie: "Le myope voit net une image à distance finie devant lui, sur son remotum.\nL'oculaire doit donc donner une image virtuelle : l'image intermédiaire doit être entre Foc et l'oculaire. On rapproche l'oculaire de l'image intermédiaire.",
    indice: "Le myope a besoin d'une image virtuelle à distance finie, pas à l'infini. Où doit alors se trouver l'image intermédiaire par rapport au foyer objet de l'oculaire ?"
  },
  {
    id: "U43-015", epreuve: "U43", theme: "Œil et instrument", session: "2018", difficulte: "difficile",
    question: "Oculaire de focale 25 mm, œil placé à son foyer image. On le règle pour un myope de −4,00 δ (remotum à 250 mm), l'œil restant au foyer image de l'oculaire. De combien déplacer l'oculaire depuis le réglage emmétrope ?",
    choix: ["0,25 mm", "2,5 mm", "4 mm", "25 mm"],
    bonne: 1,
    explication: "Relation de Newton : x·x' = −f'²\nImage sur le remotum : x' = F'A' = −250 mm.\nx = [[−f'²|x']] = [[−625|−250]] = +2,5 mm\nL'image intermédiaire doit être 2,5 mm après le foyer objet : on rapproche l'oculaire de 2,5 mm.",
    surLaCopie: "L'image finale doit être au remotum. L'œil est en F'oc : F'ocA' = −250 mm.\nNewton : FocA₁ = [[−f'²|F'ocA']] = [[−625|−250]] = +2,5 mm\nA₁ doit être 2,5 mm après Foc : on rapproche l'oculaire de 2,5 mm.",
    indice: "Utilise la relation de Newton x·x' = −f'², avec x' = F'A' compté depuis l'œil (en F'). Attention au signe de x'.",
    schema: "img/schemas/U43/oculaire-reglage-myope-2-5-mm.svg",
    schemaTexte: "Oculaire de 25 mm réglé pour un myope de −4 δ : l'image intermédiaire A₁ est 2,5 mm après le foyer objet F, et l'image finale B' se forme sur le remotum, 250 mm devant l'œil placé en F'."
  },

  // ---------- Étude des champs (8/8) ----------
  {
    id: "U43-016", epreuve: "U43", theme: "Étude des champs", session: "2022", difficulte: "moyen",
    question: "Dans l'espace d'étude, comment identifie-t-on la pupille ?",
    choix: ["Le plus grand des diaphragmes, une fois conjugués dans l'espace d'étude, car il laisse passer le plus de lumière","Celui (ou son conjugué) vu sous le plus petit angle depuis le centre du plan des champs","Toujours la monture de l'objectif, quel que soit l'instrument étudié et son réglage","Le diaphragme le plus proche de l'œil de l'observateur, dans le plan des champs"],
    bonne: 1,
    explication: "On conjugue d'abord tous les diaphragmes dans l'espace d'étude. Depuis le point axial du plan des champs, celui qu'on voit sous le plus petit angle limite l'ouverture : c'est la pupille. Les autres jouent le rôle de lucarnes.",
    indice: "Place-toi au centre du plan des champs et regarde chaque diaphragme : lequel limite le plus l'ouverture du faisceau ?",
    schema: "img/schemas/U43/champs-pupille-plus-petit-angle.svg",
    schemaTexte: "Depuis le centre A du plan des champs, le diaphragme D₁ (rayon 35 mm à 120 mm) est vu sous un angle plus grand que D₂ (rayon 50 mm à 300 mm) : D₂ est la pupille, D₁ la lucarne."
  },
  {
    id: "U43-017", epreuve: "U43", theme: "Étude des champs", session: "2019", difficulte: "facile",
    question: "Qu'est-ce que le champ de pleine lumière ?",
    choix: ["La zone où l'image est la plus nette, au centre du champ, là où l'aberration est minimale","La zone où chaque faisceau remplit toute la pupille, sans être coupé","La zone où l'éclairement vaut la moitié du maximum","Tout ce que l'on voit dans l'instrument, même faiblement éclairé en bordure"],
    bonne: 1,
    explication: "Dans le champ de pleine lumière, la lucarne ne coupe aucun faisceau : chaque point utilise toute la pupille. L'éclairement y est maximal et uniforme.",
    indice: "Pense au faisceau issu d'un point du champ : dans cette zone, est-il coupé par la lucarne ou passe-t-il en entier ?",
    schema: "img/schemas/U43/champs-pleine-lumiere-interactif.svg",
    schemaTexte: "Schéma interactif : on fait varier le rayon de la lucarne D₁ et on voit le faisceau de pleine ouverture, les bords du champ de pleine lumière, du champ moyen et du champ total, et la vue de gauche."
  },
  {
    id: "U43-018", epreuve: "U43", theme: "Étude des champs", session: "2023", difficulte: "facile",
    question: "La zone comprise entre le bord du champ de pleine lumière et le bord du champ total s'appelle :",
    choix: ["Le champ moyen", "Le champ de contour", "La pupille de sortie", "Le cercle oculaire"],
    bonne: 1,
    explication: "Dans le champ de contour, le faisceau est en partie coupé par une lucarne : l'éclairement décroît du bord de la pleine lumière jusqu'à zéro au bord du champ total. Sur une photo, c'est le vignettage (bords assombris).",
    indice: "Dans cette zone, l'éclairement baisse peu à peu jusqu'à zéro. Comment appelle-t-on ce bord dégradé ?",
    schema: "img/schemas/U43/champs-vue-de-gauche-contour.svg",
    schemaTexte: "Vue de gauche : au centre, le champ de pleine lumière éclairé uniformément ; autour, le champ de contour où l'éclairement baisse jusqu'à zéro au bord du champ total ; le cercle du champ moyen est au milieu."
  },
  {
    id: "U43-019", epreuve: "U43", theme: "Étude des champs", session: "2021", difficulte: "moyen",
    question: "Comment supprimer le champ de contour d'un instrument ?",
    choix: ["En fermant davantage la pupille de l'instrument pour limiter les faisceaux","En plaçant un diaphragme dans le plan d'une image réelle","En prenant un oculaire de plus grand diamètre pour élargir le champ","En éloignant l'œil du cercle oculaire"],
    bonne: 1,
    explication: "Un diaphragme placé dans un plan où se forme une image réelle coupe le champ net, sans dégradé : champ total = champ de pleine lumière. C'est le diaphragme de champ des oculaires.",
    indice: "Le contour vient d'une lucarne qui coupe les faisceaux progressivement. Où placer un diaphragme pour couper le champ net, sans dégradé ?"
  },
  {
    id: "U43-020", epreuve: "U43", theme: "Étude des champs", session: "2018", difficulte: "facile",
    question: "Au bord du champ moyen, l'éclairement de l'image vaut environ :",
    choix: ["100 % de l'éclairement maximal", "50 % de l'éclairement maximal", "0 %", "25 %"],
    bonne: 1,
    explication: "Le bord du champ moyen est le point dont le rayon passant par le centre de la pupille rase le bord de la lucarne : la moitié du faisceau passe environ. On est au milieu du champ de contour (valeur approchée retenue au BTS).",
    indice: "Au bord du champ moyen, le rayon qui passe par le centre de la pupille rase la lucarne. Quelle part du faisceau passe alors ?"
  },
  {
    id: "U43-021", epreuve: "U43", theme: "Étude des champs", session: "2020", difficulte: "facile",
    question: "Pour qu'une photo soit éclairée en entier et de façon uniforme, le cercle du champ de pleine lumière image doit avoir un diamètre au moins égal à :",
    choix: ["La hauteur du capteur", "La largeur du capteur", "La diagonale du capteur", "La focale de l'objectif"],
    bonne: 2,
    explication: "Le capteur est un rectangle inscrit dans le cercle de pleine lumière. Ses coins sont les points les plus éloignés du centre, il faut donc que le diamètre du cercle atteigne la diagonale.",
    surLaCopie: "Le capteur doit être entièrement dans le champ de pleine lumière image.\nSes points les plus éloignés du centre sont ses coins : le diamètre du champ de pleine lumière doit être au moins égal à la diagonale du capteur.",
    indice: "Le capteur est un rectangle placé dans un cercle. Quels points du rectangle sont les plus loin du centre ?"
  },

  // ---------- Liaisons mécaniques (8/8) ----------
  {
    id: "U43-022", epreuve: "U43", theme: "Liaisons mécaniques", session: "2024", difficulte: "facile",
    question: "Une molette ne peut que tourner autour de son axe X par rapport au boîtier. Quelle est la liaison ?",
    choix: ["Glissière d'axe X", "Pivot d'axe X", "Pivot glissant d'axe X", "Encastrement"],
    bonne: 1,
    explication: "Une seule rotation, aucune translation : liaison pivot. On donne toujours l'axe : « pivot d'axe X ».",
    surLaCopie: "Mouvements possibles de la molette par rapport au boîtier : une rotation autour de X, aucune translation.\nC'est une liaison pivot d'axe X (1 degré de liberté).",
    indice: "Compte les mouvements possibles : combien de rotations, combien de translations ?"
  },
  {
    id: "U43-023", epreuve: "U43", theme: "Liaisons mécaniques", session: "2019", difficulte: "facile",
    question: "Un porte-mire ne peut que coulisser suivant l'axe optique Z, sans tourner. Quelle est la liaison ?",
    choix: ["Pivot d'axe Z", "Glissière d'axe Z", "Hélicoïdale d'axe Z", "Rotule"],
    bonne: 1,
    explication: "Une seule translation, aucune rotation : liaison glissière. Une rainure ou un méplat empêche la rotation.",
    surLaCopie: "Mouvements possibles du porte-mire : une translation suivant Z, aucune rotation.\nC'est une liaison glissière d'axe Z (1 degré de liberté).",
    indice: "Une seule translation, aucune rotation : quelle liaison autorise exactement ce mouvement ?"
  },
  {
    id: "U43-024", epreuve: "U43", theme: "Liaisons mécaniques", session: "2017", difficulte: "facile",
    question: "Un tube peut, à la main, à la fois tourner sur lui-même et coulisser suivant son axe, ces deux mouvements étant indépendants. Quelle est la liaison ?",
    choix: ["Pivot", "Glissière", "Pivot glissant", "Hélicoïdale"],
    bonne: 2,
    explication: "Une rotation et une translation de même axe, indépendantes : pivot glissant (2 degrés de liberté). Si elles étaient liées (on avance en tournant), ce serait une hélicoïdale.",
    surLaCopie: "Mouvements possibles du tube : une rotation et une translation de même axe, indépendantes l'une de l'autre.\nC'est une liaison pivot glissant suivant l'axe du tube (2 degrés de liberté).",
    indice: "Deux mouvements de même axe : sont-ils liés (on avance en tournant) ou indépendants ? C'est ce qui départage deux liaisons.",
    schema: "img/schemas/U43/liaisons-mouvements-axe-x.svg",
    schemaTexte: "Tableau des mouvements suivant l'axe X : pivot (1 rotation), glissière (1 translation), pivot glissant (rotation et translation indépendantes, 2 ddl), hélicoïdale (rotation et translation liées, 1 ddl)."
  },
  {
    id: "U43-025", epreuve: "U43", theme: "Liaisons mécaniques", session: "2023", difficulte: "moyen",
    question: "Pour faire la mise au point, on tourne la bague de l'objectif : le bloc optique avance en tournant sur lui-même. Quelle est la liaison entre le bloc optique et la monture ?",
    choix: ["Pivot glissant", "Hélicoïdale", "Glissière", "Pivot"],
    bonne: 1,
    explication: "Le filetage lie les deux mouvements : chaque tour fait avancer d'un pas. Un seul degré de liberté : liaison hélicoïdale.",
    surLaCopie: "Le bloc optique tourne et avance en même temps : la translation est liée à la rotation par le filetage (un tour, un pas).\nC'est une liaison hélicoïdale suivant l'axe optique (1 degré de liberté).",
    indice: "Ici, impossible de tourner sans avancer. Les deux mouvements sont-ils indépendants ou liés ? Combien de degrés de liberté reste-t-il ?"
  },
  {
    id: "U43-026", epreuve: "U43", theme: "Liaisons mécaniques", session: "2022", difficulte: "moyen",
    question: "Lors d'une mise au point, on tourne une molette. Quel est le « mouvement utile » demandé pour l'élément optique ?",
    choix: ["La rotation de la molette autour de son propre axe de manœuvre","La translation de l'élément optique suivant l'axe optique","Une rotation de la lentille sur elle-même autour de l'axe optique","Aucun mouvement"],
    bonne: 1,
    explication: "Ce qui change la mise au point, c'est la position de la lentille sur l'axe optique : une translation. La rotation de la molette n'est que le moyen de la produire.",
    indice: "Ne confonds pas ce que fait ta main et ce que fait la lentille. Qu'est-ce qui change la mise au point ?"
  },

  // ---------- Mécanismes de réglage ----------
  {
    id: "U43-027", epreuve: "U43", theme: "Mécanismes de réglage", session: "2021", difficulte: "facile",
    question: "Mise au point d'un microscope : on tourne un bouton et le tube monte grâce à une roue dentée qui engrène sur une barre dentée. Mécanisme ?",
    choix: ["Vis-écrou", "Pignon-crémaillère", "Came", "Courroie"],
    bonne: 1,
    explication: "Le pignon (roue dentée) tourne, la crémaillère (barre dentée) se déplace : rotation → translation. C'est le réglage rapide (macrométrique) classique des microscopes.",
    surLaCopie: "Le bouton entraîne une roue dentée (le pignon), qui engrène sur une barre dentée (la crémaillère) solidaire du tube.\nLa rotation du bouton devient une translation du tube : c'est un système pignon-crémaillère.",
    indice: "Roue dentée = pignon, barre dentée = … ? Rotation d'un côté, translation de l'autre."
  },
  {
    id: "U43-028", epreuve: "U43", theme: "Mécanismes de réglage", session: "2021", difficulte: "facile",
    question: "Une bague de mise au point (système vis-écrou) est filetée au pas de 0,6 mm. Combien de tours faut-il pour déplacer l'oculaire de 2,4 mm ?",
    choix: ["2 tours", "3 tours", "4 tours", "1,44 tour"],
    bonne: 2,
    explication: "Un système vis-écrou transforme une rotation en translation : un tour fait avancer d'un pas.\nNombre de tours = [[course|pas]] = [[2,4|0,6]] = 4 tours",
    surLaCopie: "Système vis-écrou : un tour fait avancer d'un pas.\nN = [[course|pas]] = [[2,4|0,6]] = 4 tours",
    indice: "Un tour de vis fait avancer d'un pas. Combien de pas faut-il pour parcourir la course demandée ?"
  },

  // ---------- Grossissement et photo ----------
  {
    id: "U43-029", epreuve: "U43", theme: "Grossissement et photo", session: "2017", difficulte: "facile",
    question: "Lunette afocale : objectif de focale 600 mm, oculaire de focale 20 mm. Grossissement ?",
    choix: ["×12", "×30", "×580", "×0,033"],
    bonne: 1,
    explication: "G = [[f'obj|f'oc]] = [[600|20]] = 30",
    surLaCopie: "Lunette afocale : ∣G∣ = [[f'obj|f'oc]] = [[600|20]] = 30\nLa lunette grossit 30 fois.",
    indice: "Pour une lunette afocale, G = [[f'objectif|f'oculaire]]."
  },
  {
    id: "U43-030", epreuve: "U43", theme: "Grossissement et photo", session: "2017", difficulte: "moyen",
    question: "On ajoute à cette lunette une lentille de Barlow qui double la focale de l'objectif. Que deviennent le grossissement et le champ observable ?",
    choix: ["G ×2, champ plus grand", "G ×2, champ plus petit", "G inchangé, champ plus petit", "G ÷2, champ plus grand"],
    bonne: 1,
    explication: "La focale de l'objectif passe à 1 200 mm :\nG = [[1 200|20]] = 60\nOn voit plus gros, mais une portion du ciel plus petite.",
    surLaCopie: "Avec la Barlow : f'obj = 2 × 600 = 1 200 mm et ∣G∣ = [[1 200|20]] = 60\nLe grossissement est doublé : l'image est vue plus grosse, mais la portion de ciel observable est plus petite.",
    indice: "Que devient f'objectif, donc G ? Et si on voit plus gros, voit-on une plus grande ou une plus petite partie du ciel ?"
  },
  {
    id: "U43-031", epreuve: "U43", theme: "Grossissement et photo", session: "2018", difficulte: "facile",
    question: "Microscope : objectif ×40, oculaire ×10. Grossissement commercial ?",
    choix: ["×50", "×400", "×4", "×30"],
    bonne: 1,
    explication: "Le grossissement d'un microscope est le produit : grandissement de l'objectif × grossissement de l'oculaire = 40 × 10 = 400.",
    surLaCopie: "Gc = ∣γob∣ × Gc oculaire = 40 × 10 = 400",
    indice: "Le grossissement commercial d'un microscope combine celui de l'objectif et celui de l'oculaire : addition ou multiplication ?"
  },
  {
    id: "U43-032", epreuve: "U43", theme: "Grossissement et photo", session: "2020", difficulte: "facile",
    question: "Objectif photo de focale 100 mm dont la pupille d'entrée mesure 25 mm. Nombre d'ouverture ?",
    choix: ["f/2,5", "f/4", "f/25", "f/0,25"],
    bonne: 1,
    explication: "N = [[focale|diamètre de la pupille d'entrée]] = [[100|25]] = 4\nOn écrit f/4.",
    surLaCopie: "N = [[f'|d]] = [[100|25]] = 4\nL'objectif est ouvert à f/4.",
    indice: "N = focale ÷ diamètre de la pupille d'entrée, les deux dans la même unité."
  },
  {
    id: "U43-033", epreuve: "U43", theme: "Grossissement et photo", session: "2020", difficulte: "moyen",
    question: "On monte un multiplicateur ×2 sur cet objectif (100 mm, f/4). Résultat ?",
    choix: ["200 mm, f/4, même luminosité qu'avant le multiplicateur","200 mm, f/8, luminosité divisée par 4","50 mm, f/2, luminosité ×4 par rapport à l'objectif seul","200 mm, f/8, luminosité divisée par 2 seulement"],
    bonne: 1,
    explication: "La focale double (200 mm) mais la pupille d'entrée ne change pas :\nN = [[200|25]] = 8\nL'éclairement varie comme [[1|N²]] : ([[8|4]])² = 4, donc 4 fois moins de lumière.",
    surLaCopie: "f' = 2 × 100 = 200 mm. La pupille d'entrée ne change pas (25 mm) : N = [[200|25]] = 8, soit f/8.\nL'éclairement varie comme [[1|N²]] : ([[8|4]])² = 4\nIl est divisé par 4.",
    indice: "La focale change, mais la pupille d'entrée de l'objectif, elle, reste la même. Et l'éclairement varie comme [[1|N²]]."
  },

  // ---------- Œil astigmate (3/8) ----------
  {
    id: "U43-034", epreuve: "U43", theme: "Œil astigmate", session: "2021", difficulte: "difficile",
    question: "Un astigmate regarde un point dans un instrument. La tache de diffusion sur sa rétine est un petit segment horizontal. Cela signifie que :",
    choix: ["Le méridien horizontal est net sur la rétine","Le méridien vertical est net sur la rétine, le méridien horizontal ne l'est pas","Aucun méridien n'est mis au point : la tache est un cercle parfait sur la rétine","L'œil n'est pas astigmate"],
    bonne: 1,
    explication: "Les rayons du méridien vertical convergent en un point dans ce plan, mais ceux du méridien horizontal restent étalés : on obtient une focale horizontale. Une focale horizontale sur la rétine signifie que c'est le méridien vertical qui est net.",
    surLaCopie: "Le segment horizontal est une focale : elle est perpendiculaire au méridien qui la forme.\nC'est donc le méridien vertical qui converge sur la rétine : il est net. Le méridien horizontal ne converge pas dans ce plan.",
    indice: "Les rayons d'un méridien qui convergent sur la rétine donnent une focale perpendiculaire à ce méridien. Une focale horizontale vient donc de quel méridien ?"
  },
  {
    id: "U43-035", epreuve: "U43", theme: "Œil astigmate", session: "2022", difficulte: "moyen",
    question: "Un client astigmate veut utiliser un télescope sans ses lunettes. Que lui conseiller ?",
    choix: ["Régler l'oculaire : cela compense toute l'amétropie, y compris l'astigmatisme","Garder ses lunettes ou ses lentilles pendant l'observation","Fermer l'œil le plus astigmate pendant l'observation, sans changer le reste","Prendre un objectif de plus grande focale"],
    bonne: 1,
    explication: "Le réglage de l'oculaire déplace l'image, comme une sphère : il ne compense que la partie sphérique de l'amétropie. Pour l'astigmatisme, il faut garder sa compensation.",
    surLaCopie: "Le réglage de l'oculaire agit de la même façon dans tous les méridiens : il compense une sphère, pas un cylindre.\nL'astigmatisme resterait non compensé : je conseille au client de garder ses lunettes ou ses lentilles.",
    indice: "Régler l'oculaire déplace l'image comme le ferait un verre sphérique. Peut-il compenser un cylindre ?"
  },

  // ---------- Skiascopie (2024) ----------
  {
    id: "U43-036", epreuve: "U43", theme: "Skiascopie", session: "2024", difficulte: "moyen",
    question: "Skiascopie à 50 cm : le point neutre est obtenu avec un verre de +3,00 δ. Réfraction de l'œil ?",
    choix: ["+3,00 δ", "+1,00 δ", "+5,00 δ", "−1,00 δ"],
    bonne: 1,
    explication: "On retire la vergence liée à la distance de travail :\nR = verre de point neutre − [[1|d]] = +3 − [[1|0,5]] = +3 − 2 = +1,00 δ\nL'œil est hypermétrope d'une dioptrie.",
    surLaCopie: "R = verre − [[1|d]] = 3,00 − [[1|0,50]] = 3,00 − 2,00 = +1,00 δ\nL'œil est hypermétrope de 1,00 δ.",
    indice: "Au point neutre, le remotum est sur ton skiascope. Retire la vergence liée à la distance de travail : [[1|d]], avec d en mètres."
  },
  {
    id: "U43-037", epreuve: "U43", theme: "Skiascopie", session: "2024", difficulte: "difficile",
    question: "Skiascopie à 50 cm, faisceau divergent, sans verre : le reflet bouge en sens inverse du skiascope. Conclusion ?",
    choix: ["Hypermétropie", "Emmétropie", "Myopie de plus de 2 δ", "Myopie de moins de 2 δ"],
    bonne: 2,
    explication: "Le mouvement est inverse quand le remotum se trouve entre le sujet et l'examinateur, donc à moins de 50 cm : myopie de plus de [[1|0,5]] = 2 δ.\nPour une myopie de 2 δ exactement, on aurait le point neutre.",
    surLaCopie: "Mouvement inverse en faisceau divergent : le remotum est entre le sujet et l'examinateur, donc à moins de 50 cm de l'œil.\n[[1|0,50]] = 2,00 δ : l'œil est myope de plus de 2,00 δ.",
    indice: "Le sens du reflet dépend de la position du remotum par rapport au skiascope. Où est le remotum quand le mouvement est inverse ?",
    schema: "img/schemas/U43/skiascopie-sens-du-reflet-50cm.svg",
    schemaTexte: "Skiascopie à 50 cm : un remotum entre le patient et le skiascope (myope de −4 δ) donne un mouvement inverse ; à 50 cm (−2 δ), c'est le point neutre ; au-delà (−1 δ) ou derrière l'œil, le mouvement est direct."
  },

  // ---------- Frontofocomètre (2019) ----------
  {
    id: "U43-038", epreuve: "U43", theme: "Frontofocomètre", session: "2019", difficulte: "facile",
    question: "Au frontofocomètre, la puissance frontale image d'un verre se mesure en lumière verte (raie e du mercure). Pourquoi impose-t-on une couleur précise ?",
    choix: ["Pour ne pas éblouir l'opticien pendant la mesure, car la lumière blanche est trop vive","C'est la longueur d'onde de référence (raie e, 546 nm)","Pour contrôler l'efficacité des traitements antireflet sur le verre","Pour bien voir la mire à travers les verres teintés"],
    bonne: 1,
    explication: "La vergence d'un verre change un peu avec la couleur de la lumière (dispersion). En mesurant à la longueur d'onde de référence (raie e, 546,07 nm), on évite les écarts dus au chromatisme et on mesure la valeur exacte annoncée par le fabricant.",
    surLaCopie: "L'indice du verre dépend de la longueur d'onde (dispersion) : sa vergence change un peu avec la couleur.\nOn mesure donc à la longueur d'onde de référence, la raie e du mercure (546 nm), pour comparer la valeur lue à celle du fabricant.",
    indice: "La vergence d'un verre change-t-elle avec la couleur de la lumière ? Pense à la dispersion."
  },
  {
    id: "U43-039", epreuve: "U43", theme: "Frontofocomètre", session: "2019", difficulte: "moyen",
    question: "Au frontofocomètre, un verre de +4,00 δ montre un effet prismatique de 2 Δ. De combien est-il décentré ?",
    choix: ["2 mm", "5 mm", "8 mm", "0,5 mm"],
    bonne: 1,
    explication: "Règle de Prentice : P = c (cm) × D\nc = [[P|D]] = [[2|4]] = 0,5 cm = 5 mm",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣, donc c = [[P|∣D∣]] = [[2|4,00]] = 0,5 cm\nLe verre est décentré de 5 mm.",
    indice: "Règle de Prentice : P (Δ) = c (cm) × D. Isole c, puis convertis les centimètres en millimètres."
  },

  // ---------- Aberrations ----------
  {
    id: "U43-040", epreuve: "U43", theme: "Aberrations", session: "2020", difficulte: "facile",
    question: "Un doublet achromatique associe :",
    choix: ["Deux lentilles convergentes taillées dans le même verre", "Une convergente en crown et une divergente en flint", "Deux lentilles divergentes en flint, collées", "Une lentille convergente et un miroir concave"],
    bonne: 1,
    explication: "Le crown est peu dispersif (constringence, ou nombre d'Abbe, élevée), le flint très dispersif (constringence faible) : leurs dispersions se compensent alors que la vergence totale reste convergente. On corrige ainsi l'aberration chromatique (les franges colorées).",
    indice: "Pour annuler les couleurs, il faut deux verres de dispersions très différentes, et un ensemble qui reste convergent."
  },
  {
    id: "U43-041", epreuve: "U43", theme: "Aberrations", session: "2022", difficulte: "moyen",
    question: "Hors des conditions de Gauss, quelle aberration présente un miroir sphérique ?",
    choix: ["L'aberration chromatique", "L'aberration de sphéricité", "Aucune aberration", "La dispersion"],
    bonne: 1,
    explication: "Un miroir réfléchit toutes les couleurs de la même façon : pas de chromatisme. Mais les rayons du bord ne convergent pas au même point que ceux du centre : aberration de sphéricité. La lame de Schmidt la corrige.",
    indice: "Un miroir ne traverse pas de verre : peut-il disperser les couleurs ? Et que font les rayons du bord d'une surface sphérique ?"
  },
  // ---------- Lecture de schéma ----------
  {
    id: "U43-048", epreuve: "U43", theme: "Étude des champs", session: "complément", difficulte: "moyen",
    question: "Les trois diaphragmes du schéma sont déjà ramenés dans l'espace d'étude. Lequel est la pupille ?",
    choix: ["[D₁], le plus petit des trois","[D₂], celui vu sous le plus petit angle","[D₃], le plus grand des trois","On ne peut pas savoir sans connaître le champ"],
    bonne: 1,
    explication: "Depuis A, centre du plan des champs, on compare les angles : tan = [[rayon|distance]].\n[D₁] : [[6|40]] = 0,15\n[D₃] : [[20|100]] = 0,20\n[D₂] : [[15|150]] = 0,10\n[D₂] est vu sous le plus petit angle : c'est la pupille, même s'il n'est pas le plus petit.",
    surLaCopie: "Angles vus de A : [D₁] tan = [[6|40]] = 0,15 ; [D₂] tan = [[15|150]] = 0,10 ; [D₃] tan = [[20|100]] = 0,20\n[D₂] est vu sous le plus petit angle : c'est la pupille.",
    indice: "Ne regarde pas seulement la taille : compare l'angle sous lequel on voit chaque diaphragme depuis A (rayon ÷ distance).",
    schemaQuestion: "img/schemas/U43/champs-trois-diaphragmes.svg",
    schemaTexte: "Depuis le point A du plan des champs : [D₁] de rayon 6 mm à 40 mm, [D₃] de rayon 20 mm à 100 mm, [D₂] de rayon 15 mm à 150 mm."
  },
  {
    id: "U43-049", epreuve: "U43", theme: "Étude des champs", session: "complément", difficulte: "difficile",
    question: "Le point Y du plan des champs envoie vers la pupille le faisceau dessiné : une partie est arrêtée par la lucarne. À quelle zone du champ appartient Y ?",
    choix: ["Au champ de pleine lumière", "Au champ de contour", "Hors du champ total", "Exactement au bord du champ total"],
    bonne: 1,
    explication: "Une partie du faisceau passe (zone en or) et une partie est arrêtée par la lucarne : l'image de Y est moins éclairée que le centre, mais pas noire. C'est le champ de contour. En pleine lumière, tout le faisceau atteindrait la pupille ; hors du champ total, rien ne passerait.",
    indice: "Le faisceau issu de Y remplit-il toute la pupille, une partie seulement, ou rien du tout ?",
    schemaQuestion: "img/schemas/U43/champs-point-y-faisceau.svg",
    schemaTexte: "Un point Y du plan des champs, une lucarne et une pupille : le cône de lumière issu de Y vers la pupille est en partie arrêté par le bord de la lucarne ; seule la partie basse atteint la pupille."
  },
  {
    id: "U43-050", epreuve: "U43", theme: "Mécanismes de réglage", session: "complément", difficulte: "moyen",
    question: "Sur le dessin, on tourne la molette autour de l'axe Z. Quel est le mouvement du tube ?",
    choix: ["Une rotation autour de Z", "Une translation suivant X", "Une translation suivant Y", "Une translation suivant Z"],
    bonne: 2,
    explication: "La molette porte un pignon (roue dentée) qui engrène sur une crémaillère (barre dentée) fixée au tube. La rotation du pignon autour de Z fait glisser la crémaillère le long de ses dents, ici verticalement : le tube translate suivant Y. C'est le système pignon-crémaillère.",
    indice: "Repère la direction dans laquelle s'alignent les dents fixées au tube : c'est la seule direction où il peut glisser.",
    schemaQuestion: "img/schemas/U43/mecanisme-molette-tube.svg",
    schemaTexte: "Vue de face : une roue dentée (molette, axe Z sortant de l'écran) engrène sur une barre dentée verticale fixée au tube ; axes X vers la droite et Y vers le haut."
  },

  // ---------- Mini-sujet : microscope d'atelier ----------
  {
    id: "U43-042", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    cas: "CAS-U43-01", etape: 1,
    question: "Où se forme l'image intermédiaire A₁B₁ de la charnière, donnée par l'objectif ?",
    choix: ["À 120 mm après l'objectif, réelle et renversée", "À 60 mm après l'objectif, réelle et renversée", "À 120 mm avant l'objectif, virtuelle et droite", "Au foyer image de l'objectif, à 20 mm"],
    bonne: 0,
    explication: "Relation de conjugaison :\n[[1|OA₁]] = [[1|f']] + [[1|OA]] = [[1|20]] + [[1|−24]]\n[[1|OA₁]] = [[6|120]] − [[5|120]] = [[1|120]]\nDonc OA₁ = +120 mm. Positive : image réelle, après l'objectif.\nGrandissement : γ = [[OA₁|OA]] = [[120|−24]] = −5\nL'image est renversée et 5 fois plus grande.",
    surLaCopie: "[[1|OA₁]] = [[1|f'obj]] + [[1|OA]] = [[1|20]] + [[1|−24]] = [[1|120]]\nOA₁ = +120 mm : l'image intermédiaire est réelle, 120 mm après l'objectif.\nγ = [[120|−24]] = −5 : elle est renversée et 5 fois plus grande.",
    indice: "La charnière est un objet réel avant l'objectif : OA = −24 mm. Utilise la relation de conjugaison avec f' = 20 mm.",
    schema: "img/schemas/U43/microscope-chaine-emmetrope.svg",
    schemaTexte: "Tracé à l'échelle : l'objet AB à 24 mm de l'objectif (f' = 20 mm) donne une image A₁B₁ réelle, renversée, 5 fois plus grande, à 120 mm, dans le plan focal objet de l'oculaire."
  },
  {
    id: "U43-043", epreuve: "U43", theme: "Chaîne des conjugués", session: "complément", difficulte: "moyen",
    cas: "CAS-U43-01", etape: 2,
    question: "Le microscope est réglé pour un œil emmétrope qui n'accommode pas. Quelle distance sépare l'objectif de l'oculaire ?",
    choix: ["120 mm", "145 mm", "95 mm", "170 mm"],
    bonne: 1,
    explication: "L'image finale doit être à l'infini : A₁B₁ doit donc se trouver au foyer objet de l'oculaire, 25 mm avant lui. Distance objectif-oculaire = 120 + 25 = 145 mm. Dans la chaîne, on note « A₁ = Foc ».",
    surLaCopie: "L'emmétrope n'accommode pas : l'image finale est à l'infini, donc A₁ = Foc, à 25 mm avant l'oculaire.\nDistance objectif-oculaire = OA₁ + f'oc = 120 + 25 = 145 mm",
    indice: "Pour un emmétrope qui n'accommode pas, où doit se trouver A₁B₁ par rapport à l'oculaire ?"
  },
  {
    id: "U43-044", epreuve: "U43", theme: "Étude des champs", session: "complément", difficulte: "moyen",
    cas: "CAS-U43-01", etape: 3,
    contexte: "On étudie les champs dans l'espace entre l'objectif et l'oculaire. Le plan des champs est le plan de A₁B₁. Seules les montures des deux lentilles limitent la lumière.",
    question: "D'après le schéma, quel diaphragme est la pupille ?",
    choix: ["La monture de l'objectif", "La monture de l'oculaire", "Aucune : il faut d'abord un diaphragme de champ", "Les deux montures jouent ce rôle à égalité"],
    bonne: 0,
    explication: "Depuis A₁, on compare les angles : tan = [[rayon|distance]].\nMonture de l'objectif : [[4|120]] ≈ 0,03\nMonture de l'oculaire : [[10|25]] = 0,40\nLa monture de l'objectif est vue sous le plus petit angle : c'est la pupille. La monture de l'oculaire est la lucarne.",
    surLaCopie: "Angles vus de A₁ : objectif tan = [[4|120]] ≈ 0,03 ; oculaire tan = [[10|25]] = 0,40\nLa monture de l'objectif est vue sous le plus petit angle : c'est la pupille. La monture de l'oculaire est la lucarne.",
    indice: "Les deux montures sont déjà dans l'espace d'étude. Compare rayon ÷ distance à A₁ pour chacune.",
    schemaQuestion: "img/schemas/U43/cas-microscope-diaphragmes.svg",
    schema: "img/schemas/U43/cas-microscope-diaphragmes-correction.svg",
    schemaTexte: "Plan des champs en A₁ ; monture de l'objectif de rayon 4 mm, 120 mm avant ; monture de l'oculaire de rayon 10 mm, 25 mm après."
  },
  {
    id: "U43-045", epreuve: "U43", theme: "Étude des champs", session: "complément", difficulte: "moyen",
    cas: "CAS-U43-01", etape: 4,
    question: "Avec la monture de l'oculaire comme lucarne, le bord de l'image est dégradé. Où placer un diaphragme pour obtenir un bord net ?",
    choix: ["Dans le plan de A₁B₁, au foyer objet de l'oculaire","Contre l'objectif, au plus près de la préparation observée","Contre l'oculaire, au plus près de l'œil de l'utilisateur","Au foyer image de l'oculaire"],
    bonne: 0,
    explication: "Un diaphragme placé dans le plan d'une image réelle (ici A₁B₁, plan des champs) coupe le champ net : il supprime le champ de contour. C'est le diaphragme de champ des oculaires. Contre l'objectif, il réduirait la lumière (c'est la pupille) sans rendre le bord net.",
    surLaCopie: "La lucarne n'est pas dans le plan de l'image : elle coupe progressivement les faisceaux, d'où un champ de contour.\nJe place un diaphragme de champ dans le plan de A₁B₁, image réelle située en Foc : le bord devient net.",
    indice: "Le champ de contour disparaît quand le diaphragme est dans un plan où se forme une image réelle. Lequel, ici ?"
  },
  {
    id: "U43-046", epreuve: "U43", theme: "Œil et instrument", session: "complément", difficulte: "difficile",
    cas: "CAS-U43-01", etape: 5,
    contexte: "Un collègue myope de −8,00 δ veut utiliser le microscope sans ses lunettes. Son œil reste au foyer image de l'oculaire.",
    question: "De combien, et dans quel sens, faut-il déplacer l'oculaire par rapport au réglage emmétrope ?",
    choix: ["5 mm, en le rapprochant de l'objectif", "5 mm, en l'éloignant de l'objectif", "8 mm, en le rapprochant de l'objectif", "0,2 mm, en le rapprochant de l'objectif"],
    bonne: 0,
    explication: "Remotum à [[1|8]] m = 0,125 m devant l'œil, donc x' = F'A' = −125 mm.\nNewton : x = [[−f'²|x']] = [[−625|−125]] = +5 mm\nA₁ doit être 5 mm après le foyer objet de l'oculaire, c'est-à-dire entre Foc et l'oculaire : on rapproche l'oculaire de l'objectif de 5 mm.",
    surLaCopie: "HR = [[1|−8,00]] = −0,125 m = −125 mm. L'œil est en F'oc : F'ocA' = −125 mm.\nNewton : FocA₁ = [[−f'²|F'ocA']] = [[−625|−125]] = +5 mm\nA₁ doit être 5 mm après Foc : on rapproche l'oculaire de l'objectif de 5 mm.",
    indice: "Place l'image finale sur le remotum du myope, puis utilise x·x' = −f'² avec f' = 25 mm. Attention au signe de x'."
  },
  {
    id: "U43-047", epreuve: "U43", theme: "Liaisons mécaniques", session: "complément", difficulte: "moyen",
    cas: "CAS-U43-01", etape: 6,
    contexte: "L'oculaire est monté dans une bague filetée au pas de 0,5 mm : en la tournant, l'oculaire avance en tournant.",
    question: "Quelle est la liaison entre la bague et le tube, et combien de tours faut-il pour le réglage de l'étape précédente ?",
    choix: ["Hélicoïdale, 10 tours", "Pivot glissant, 10 tours", "Hélicoïdale, 2,5 tours", "Glissière, 5 tours"],
    bonne: 0,
    explication: "Rotation et translation liées par un filetage : liaison hélicoïdale (1 degré de liberté). Chaque tour fait avancer d'un pas : N = course ÷ pas = 5 ÷ 0,5 = 10 tours.",
    surLaCopie: "La bague tourne et avance en même temps, le filetage lie les deux mouvements : liaison hélicoïdale suivant l'axe optique (1 degré de liberté).\nN = [[course|pas]] = [[5|0,5]] = 10 tours",
    indice: "Les deux mouvements sont-ils liés ou indépendants ? Pour le nombre de tours, divise la course par le pas."
  },
{
  "id": "U43-126",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "difficile",
  "type": "pose",
  "question": "Deux lentilles minces : L₁ (f'₁ = 60 mm), puis L₂ (f'₂ = 40 mm) placée 100 mm après L₁. Un objet réel AB est à 90 mm devant L₁. Trouve la position de l'image finale et le grandissement total, étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image intermédiaire O₁A₁ (en mm)",
      "reponse": {
        "valeur": 180,
        "unite": "mm",
        "decimales": 0,
        "signe": true
      },
      "aide": "Relation de conjugaison avec L₁ : [[1|O₁A₁]] = [[1|f'₁]] + [[1|O₁A]], avec O₁A = −90 mm (objet réel, avant la lentille).",
      "ligne": "[[1|O₁A₁]] = [[1|60]] + [[1|−90]] = [[3|180]] − [[2|180]] = [[1|180]]\nDonc O₁A₁ = +180 mm"
    },
    {
      "consigne": "Position de A₁ par rapport à L₂, O₂A₁ (en mm)",
      "reponse": {
        "valeur": 80,
        "unite": "mm",
        "decimales": 0,
        "signe": true
      },
      "aide": "L₂ est à 100 mm de L₁ et A₁ à 180 mm de L₁. Compte la distance de L₂ à A₁ dans le sens de la lumière.",
      "ligne": "O₂A₁ = O₁A₁ − O₁O₂ = 180 − 100 = +80 mm\nPositif : A₁ est après L₂, c'est un objet virtuel pour L₂."
    },
    {
      "consigne": "Position de l'image finale O₂A' (en mm, au dixième)",
      "reponse": {
        "valeur": 26.7,
        "unite": "mm",
        "decimales": 1,
        "signe": true,
        "tolerance": 0.1
      },
      "aide": "Relation de conjugaison avec L₂ : [[1|O₂A']] = [[1|f'₂]] + [[1|O₂A₁]], avec O₂A₁ positif.",
      "ligne": "[[1|O₂A']] = [[1|40]] + [[1|80]] = [[2|80]] + [[1|80]] = [[3|80]]\nDonc O₂A' = +26,7 mm"
    },
    {
      "consigne": "Grandissement total γ (au centième)",
      "reponse": {
        "valeur": -0.67,
        "unite": "",
        "decimales": 2,
        "signe": true,
        "tolerance": 0.015
      },
      "aide": "γ = γ₁ × γ₂, avec γ₁ = [[O₁A₁|O₁A]] et γ₂ = [[O₂A'|O₂A₁]].",
      "ligne": "γ₁ = [[180|−90]] = −2      γ₂ = [[26,7|80]] ≈ +0,33\nγ = γ₁ × γ₂ ≈ −0,67"
    }
  ],
  "explication": "L'image finale est réelle, à 26,7 mm après L₂. Le grandissement total vaut −0,67 : elle est renversée et réduite.",
    surLaCopie: "[[1|O₁A₁]] = [[1|60]] + [[1|−90]] = [[1|180]], donc O₁A₁ = +180 mm\nO₂A₁ = 180 − 100 = +80 mm : objet virtuel pour L₂.\n[[1|O₂A']] = [[1|40]] + [[1|80]] = [[3|80]], donc O₂A' ≈ +26,7 mm\nγ = [[180|−90]] × [[26,7|80]] ≈ −0,67 : image réelle, renversée et réduite."
},
{
  "id": "U43-127",
  "epreuve": "U43",
  "theme": "Œil et instrument",
  "session": "complément",
  "difficulte": "difficile",
  "type": "pose",
  "question": "Une lunette a un oculaire de focale 30 mm. Un myope de −5 δ, sans lunettes, l'utilise sans accommoder, l'œil au foyer image de l'oculaire. La bague de réglage a un pas de 0,75 mm. Trouve le réglage depuis la position emmétrope, étape par étape.",
  "etapes": [
    {
      "consigne": "Position du remotum HR (en mm)",
      "reponse": {
        "valeur": -200,
        "unite": "mm",
        "decimales": 0,
        "signe": true
      },
      "aide": "HR = [[1|R]], en mètres et avec son signe : le remotum d'un myope est devant l'œil.",
      "ligne": "HR = [[1|R]] = [[1|−5]] = −0,20 m = −200 mm"
    },
    {
      "consigne": "Déplacement x de l'image intermédiaire par rapport au foyer objet (en mm)",
      "reponse": {
        "valeur": 4.5,
        "unite": "mm",
        "decimales": 1,
        "signe": true
      },
      "aide": "L'œil est au foyer image de l'oculaire : x' = F'A' = HR. Relation de Newton : x · x' = −f'², avec f' = 30 mm.",
      "ligne": "x' = HR = −200 mm\nx = [[−f'²|x']] = [[−900|−200]] = +4,5 mm\nPositif : on rapproche l'oculaire de l'objectif de 4,5 mm."
    },
    {
      "consigne": "Nombre de tours de bague",
      "reponse": {
        "valeur": 6,
        "unite": "tours",
        "decimales": 0,
        "signe": false
      },
      "aide": "Un tour fait avancer d'un pas : nombre de tours = [[course|pas]], les deux dans la même unité.",
      "ligne": "N = [[course|pas]] = [[4,5|0,75]] = 6 tours"
    }
  ],
  "explication": "Pour ce myope, on rapproche l'oculaire de l'objectif de 4,5 mm, soit 6 tours de bague.",
    surLaCopie: "HR = [[1|R]] = [[1|−5]] = −0,20 m = −200 mm. L'œil est en F'oc : F'ocA' = −200 mm.\nNewton : FocA₁ = [[−f'²|F'ocA']] = [[−900|−200]] = +4,5 mm : on rapproche l'oculaire de 4,5 mm.\nN = [[course|pas]] = [[4,5|0,75]] = 6 tours"
},
{
  "id": "U43-128",
  "epreuve": "U43",
  "theme": "Frontofocomètre",
  "session": "complément",
  "difficulte": "difficile",
  "type": "pose",
  "question": "Au frontofocomètre, un verre porte la correction +4,00 (−2,00) à 180°. Il est décentré de 5 mm horizontalement et de 3 mm verticalement. Trouve l'effet prismatique résultant, étape par étape.",
  "etapes": [
    {
      "consigne": "Puissance du méridien horizontal D_H (en δ, au centième)",
      "reponse": {
        "valeur": 4,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "Un cylindre n'a aucun effet le long de son axe. L'axe 180° est horizontal.",
      "ligne": "Méridien horizontal = méridien de l'axe : D_H = +4,00 δ"
    },
    {
      "consigne": "Puissance du méridien vertical D_V (en δ, au centième)",
      "reponse": {
        "valeur": 2,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "Dans le méridien perpendiculaire à l'axe, la puissance est la sphère plus le cylindre.",
      "ligne": "D_V = +4,00 + (−2,00) = +2,00 δ"
    },
    {
      "consigne": "Prisme horizontal P_H (en Δ, au dixième)",
      "reponse": {
        "valeur": 2,
        "unite": "Δ",
        "decimales": 1,
        "signe": false
      },
      "aide": "Règle de Prentice : P = décentrement (cm) × puissance. Convertis 5 mm en cm.",
      "ligne": "P_H = 0,5 × 4,00 = 2,0 Δ"
    },
    {
      "consigne": "Prisme vertical P_V (en Δ, au dixième)",
      "reponse": {
        "valeur": 0.6,
        "unite": "Δ",
        "decimales": 1,
        "signe": false
      },
      "aide": "Même règle avec le décentrement vertical et la puissance verticale.",
      "ligne": "P_V = 0,3 × 2,00 = 0,6 Δ"
    },
    {
      "consigne": "Prisme résultant P (en Δ, au dixième)",
      "reponse": {
        "valeur": 2.1,
        "unite": "Δ",
        "decimales": 1,
        "signe": false
      },
      "aide": "Les deux prismes sont perpendiculaires : combine-les comme les côtés d'un triangle rectangle.",
      "ligne": "P = √(P_H² + P_V²) = √(2,0² + 0,6²) = √4,36 ≈ 2,1 Δ"
    }
  ],
  "explication": "Chaque méridien a sa propre puissance, donc son propre prisme. Le prisme résultant est de 2,1 Δ.",
    surLaCopie: "Méridien horizontal (axe 180°) : +4,00 δ. Méridien vertical : 4,00 − 2,00 = +2,00 δ.\nPrentice : P_H = 0,5 × 4,00 = 2,0 Δ ; P_V = 0,3 × 2,00 = 0,6 Δ\nRésultante : P = √(2,0² + 0,6²) ≈ 2,1 Δ"
},
{
  "id": "U43-129",
  "epreuve": "U43",
  "theme": "Grossissement et photo",
  "session": "complément",
  "difficulte": "moyen",
  "type": "pose",
  "question": "Une lunette afocale a un objectif de focale 900 mm et de diamètre 90 mm, avec un oculaire de focale 18 mm. On ajoute une lentille de Barlow ×2 qui double la focale de l'objectif. Étudie l'effet, étape par étape.",
  "etapes": [
    {
      "consigne": "Grossissement sans Barlow G₀",
      "reponse": {
        "valeur": 50,
        "unite": "",
        "decimales": 0,
        "signe": false
      },
      "aide": "G = [[f'obj|f'oc]], les deux focales dans la même unité.",
      "ligne": "G₀ = [[900|18]] = 50"
    },
    {
      "consigne": "Focale de l'objectif avec la Barlow (en mm)",
      "reponse": {
        "valeur": 1800,
        "unite": "mm",
        "decimales": 0,
        "signe": false
      },
      "aide": "La Barlow ×2 double la focale : on multiplie.",
      "ligne": "f'obj = 2 × 900 = 1 800 mm"
    },
    {
      "consigne": "Grossissement avec la Barlow G",
      "reponse": {
        "valeur": 100,
        "unite": "",
        "decimales": 0,
        "signe": false
      },
      "aide": "Même formule, avec la nouvelle focale.",
      "ligne": "G = [[1 800|18]] = 100"
    },
    {
      "consigne": "Diamètre du cercle oculaire avec la Barlow (en mm, au centième)",
      "reponse": {
        "valeur": 0.9,
        "unite": "mm",
        "decimales": 2,
        "signe": false
      },
      "aide": "Diamètre du cercle oculaire = [[diamètre de l'objectif|G]].",
      "ligne": "d = [[90|100]] = 0,90 mm"
    }
  ],
  "explication": "La Barlow double le grossissement (de 50 à 100) et divise par deux le cercle oculaire (de 1,8 à 0,9 mm) : l'image est plus grosse et moins lumineuse.",
    surLaCopie: "Sans Barlow : G₀ = [[900|18]] = 50\nAvec la Barlow : f'obj = 2 × 900 = 1 800 mm et G = [[1 800|18]] = 100\nCercle oculaire : d = [[D|G]] = [[90|100]] = 0,90 mm\nLe grossissement double, l'image est moins lumineuse."
},
{
  "id": "U43-130",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "type": "pose",
  "question": "Un microscope a un objectif de focale 10 mm et un oculaire de focale 25 mm. La préparation est à 12 mm devant l'objectif. Il est réglé pour un œil emmétrope qui n'accommode pas. Étudie-le étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image intermédiaire O₁A₁ (en mm)",
      "reponse": {
        "valeur": 60,
        "unite": "mm",
        "decimales": 0,
        "signe": true
      },
      "aide": "Relation de conjugaison : [[1|O₁A₁]] = [[1|f'obj]] + [[1|O₁A]], avec O₁A = −12 mm.",
      "ligne": "[[1|O₁A₁]] = [[1|10]] + [[1|−12]] = [[6|60]] − [[5|60]] = [[1|60]]\nDonc O₁A₁ = +60 mm"
    },
    {
      "consigne": "Grandissement de l'objectif γ",
      "reponse": {
        "valeur": -5,
        "unite": "",
        "decimales": 0,
        "signe": true
      },
      "aide": "γ = [[O₁A₁|O₁A]], avec les signes.",
      "ligne": "γ = [[O₁A₁|O₁A]] = [[60|−12]] = −5"
    },
    {
      "consigne": "Distance entre l'objectif et l'oculaire (en mm)",
      "reponse": {
        "valeur": 85,
        "unite": "mm",
        "decimales": 0,
        "signe": false
      },
      "aide": "Pour un emmétrope sans accommodation, l'image finale est à l'infini : A₁ doit être au foyer objet de l'oculaire, 25 mm avant lui.",
      "ligne": "A₁ est à 60 mm après l'objectif et à 25 mm avant l'oculaire :\nO₁O₂ = 60 + 25 = 85 mm"
    },
    {
      "consigne": "Grossissement de l'oculaire G_oc",
      "reponse": {
        "valeur": 10,
        "unite": "",
        "decimales": 0,
        "signe": false
      },
      "aide": "G_oc = [[250|f'oc]], avec f'oc en mm.",
      "ligne": "G_oc = [[250|25]] = 10"
    },
    {
      "consigne": "Grossissement commercial G",
      "reponse": {
        "valeur": 50,
        "unite": "",
        "decimales": 0,
        "signe": false
      },
      "aide": "G = ∣γ objectif∣ × G_oc.",
      "ligne": "G = ∣−5∣ × 10 = 50"
    }
  ],
  "explication": "L'image intermédiaire est à 60 mm après l'objectif, agrandie 5 fois. Les lentilles sont à 85 mm l'une de l'autre et le grossissement commercial vaut 50.",
    surLaCopie: "[[1|O₁A₁]] = [[1|10]] + [[1|−12]] = [[1|60]], donc O₁A₁ = +60 mm et γ = [[60|−12]] = −5\nEmmétrope sans accommoder : A₁ = Foc, donc O₁O₂ = 60 + 25 = 85 mm\nGoc = [[250|25]] = 10\nGrossissement commercial : Gc = ∣γ∣ × Goc = 5 × 10 = 50"
}
);

// ---------- Mini-sujet (cas) ----------
CAS.push({
  id: "CAS-U43-01",
  epreuve: "U43",
  titre: "Le microscope d'atelier",
  contexte: "Ton magasin achète un petit microscope pour contrôler l'usure des charnières de montures. L'objectif est une lentille mince de focale 20 mm, l'oculaire une lentille mince de focale 25 mm. La charnière observée est placée à 24 mm devant l'objectif.",
  annexe: { titre: "Données", colonnes: ["Élément", "Valeur"], lignes: [["Focale de l'objectif", "f'obj = 20 mm"], ["Focale de l'oculaire", "f'oc = 25 mm"], ["Position de la charnière", "OA = −24 mm"]] }
});
CAS.push({
  id: "CAS-U43-02",
  epreuve: "U43",
  titre: "Le viseur de l'appareil reflex",
  contexte: "Un client te montre son appareil reflex. L'objectif, assimilé à une lentille mince de focale 50 mm, est réglé sur l'infini. Un miroir plan incliné à 45°, placé 30 mm après l'objectif, renvoie la lumière vers le haut sur un verre dépoli. On regarde le dépoli à travers une loupe de focale 40 mm.",
  annexe: { titre: "Données", colonnes: ["Élément", "Valeur"], lignes: [["Focale de l'objectif", "f'obj = 50 mm"], ["Distance objectif-miroir", "30 mm"], ["Focale de la loupe", "f'lou = 40 mm"], ["Mise au point de l'objectif", "sur l'infini"]] }
});

// ---------- Cas pratiques : lunette de terrain et télescope ----------
CAS.push({
  "id": "CAS-U43-03",
  "epreuve": "U43",
  "titre": "La lunette de terrain",
  "contexte": "Un client veut une lunette de terrain pour observer les oiseaux. L'objectif est une lentille mince de focale 600 mm et de diamètre 60 mm. L'oculaire est une lentille mince de focale 20 mm.",
  "annexe": {
    "titre": "Données",
    "colonnes": [
      "Élément",
      "Valeur"
    ],
    "lignes": [
      [
        "Focale de l'objectif",
        "f'obj = 600 mm"
      ],
      [
        "Diamètre de l'objectif",
        "60 mm"
      ],
      [
        "Focale de l'oculaire",
        "f'oc = 20 mm"
      ]
    ]
  }
});
CAS.push({
  "id": "CAS-U43-04",
  "epreuve": "U43",
  "titre": "Le télescope de Newton",
  "contexte": "Un client te montre son télescope de Newton. Le miroir principal est concave, de focale 800 mm. Un petit miroir plan à 45° renvoie la lumière sur le côté, vers un oculaire de focale 25 mm.",
  "annexe": {
    "titre": "Données",
    "colonnes": [
      "Élément",
      "Valeur"
    ],
    "lignes": [
      [
        "Focale du miroir principal",
        "f = 800 mm"
      ],
      [
        "Focale de l'oculaire",
        "f'oc = 25 mm"
      ],
      [
        "Diaphragme de champ",
        "diamètre 24 mm"
      ]
    ]
  }
});
QUESTIONS.push(
{
  "id": "U43-147",
  "epreuve": "U43",
  "theme": "Grossissement et photo",
  "session": "complément",
  "difficulte": "facile",
  "cas": "CAS-U43-03",
  "etape": 1,
  "type": "calcul",
  "question": "Pour un œil emmétrope qui n'accommode pas, quel est le grossissement de la lunette, en valeur absolue ?",
  "reponse": {
    "valeur": 30,
    "unite": "",
    "decimales": 0,
    "signe": false
  },
  "fausses": [31, 29, 15],
  "explication": "Lunette afocale : G = [[f'obj|f'oc]] = [[600|20]] = 30\nL'image est 30 fois plus grande que l'objet vu à l'œil nu, sous un angle 30 fois plus grand.",
    surLaCopie: "Lunette afocale : ∣G∣ = [[f'obj|f'oc]] = [[600|20]] = 30\nL'oiseau est vu sous un angle 30 fois plus grand qu'à l'œil nu.",
  "indice": "Pour une lunette afocale, G est le rapport de la focale de l'objectif à celle de l'oculaire.",
  "erreurs": [
    {
      "valeur": 0.03,
      "type": "notion",
      "message": "Tu as inversé le rapport. G = f'obj / f'oc : la grande focale, celle de l'objectif, est au numérateur."
    }
  ]
},
{
  "id": "U43-148",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-03",
  "etape": 2,
  "contexte": "Le client est emmétrope. Il n'accommode pas.",
  "question": "Pour un œil emmétrope qui n'accommode pas, où se forme l'image intermédiaire A₁ d'un oiseau très éloigné, et quelle distance sépare les deux lentilles ?",
  "choix": [
    "A₁ = F'obj = Foc, distance 580 mm",
    "A₁ = F'obj, distance 600 mm (l'oculaire est collé au foyer)",
    "A₁ = F'obj = Foc, distance 620 mm",
    "A₁ sur l'oculaire, distance 600 mm"
  ],
  "bonne": 2,
  "explication": "Objet à l'infini : l'objectif forme A₁ = F'obj. L'image finale doit être à l'infini, donc A₁ au foyer objet de l'oculaire : F'obj = Foc.\nDistance entre les lentilles : 600 + 20 = 620 mm. Avec 600 − 20 = 580 mm, on décrirait une lunette de Galilée.",
    surLaCopie: "Oiseau très éloigné : l'image intermédiaire A₁ est en F'obj.\nL'emmétrope n'accommode pas : l'image finale est à l'infini, donc A₁ = Foc.\nDistance entre les lentilles = f'obj + f'oc = 600 + 20 = 620 mm",
  "indice": "Pour que l'oculaire donne une image à l'infini, où doit être son objet ? Additionne alors les deux focales.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Les deux foyers sont confondus, mais un oculaire convergent se place après l'image, pas avant. 580 mm vaut pour un oculaire divergent."
    },
    "3": {
      "type": "notion",
      "message": "L'image intermédiaire n'est pas sur l'oculaire : elle est au foyer objet de l'oculaire, 20 mm avant lui."
    }
  }
},
{
  "id": "U43-149",
  "epreuve": "U43",
  "theme": "Grossissement et photo",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-03",
  "etape": 3,
  "type": "calcul",
  "question": "Quel est le diamètre du cercle oculaire (pupille de sortie), en mm ?",
  "reponse": {
    "valeur": 2,
    "unite": "mm",
    "decimales": 0,
    "signe": false
  },
  "fausses": [3, 10, 1],
  "explication": "Cercle oculaire : d = [[D|G]] = [[60|30]] = 2 mm\nC'est le diamètre du faisceau qui sort de l'oculaire, plus petit que la pupille de l'œil le jour : tout passe.",
    surLaCopie: "Le cercle oculaire est l'image de l'objectif par l'oculaire.\nd = [[D|G]] = [[60|30]] = 2 mm\nIl est plus petit que la pupille de l'œil : toute la lumière sortante peut entrer dans l'œil.",
  "indice": "Le diamètre du cercle oculaire est le diamètre de l'objectif divisé par le grossissement."
},
{
  "id": "U43-150",
  "epreuve": "U43",
  "theme": "Œil et instrument",
  "session": "complément",
  "difficulte": "difficile",
  "cas": "CAS-U43-03",
  "etape": 4,
  "contexte": "Le client suivant est myope de −4 δ et enlève ses lunettes.",
  "type": "calcul",
  "question": "Il règle la lunette sans accommoder, l'œil au foyer image de l'oculaire. Calcule x = Foc A₁ (en mm, avec son signe), la position de l'image intermédiaire par rapport au foyer objet de l'oculaire.",
  "reponse": {
    "valeur": 1.6,
    "unite": "mm",
    "decimales": 1,
    "signe": true
  },
  "fausses": [-1.6, 1.1, 0.8],
  "explication": "Remotum : HR = [[1|R]] = [[1|−4]] = −0,25 m = −250 mm, donc x' = F'oc A' = −250 mm\nNewton : x = [[−f'oc²|x']] = [[−400|−250]] = +1,6 mm\nPositif : A₁ est 1,6 mm après Foc. On rapproche l'oculaire de l'objectif de 1,6 mm.",
    surLaCopie: "HR = [[1|−4]] = −0,25 m = −250 mm. L'œil est en F'oc : F'ocA' = −250 mm.\nNewton : x = FocA₁ = [[−f'²|F'ocA']] = [[−400|−250]] = +1,6 mm\nOn rapproche l'oculaire de l'objectif de 1,6 mm.",
  "indice": "L'œil est au foyer image de l'oculaire : x' = HR, négatif pour un myope. Puis Newton : x · x' = −f'².",
  "erreurs": [
    {
      "valeur": -1.6,
      "type": "signe",
      "message": "Tu as pris x' = +250 mm. Le remotum d'un myope est devant l'œil : x' = −250 mm, donc x = +1,6 mm."
    }
  ]
},
{
  "id": "U43-151",
  "epreuve": "U43",
  "theme": "Mécanismes de réglage",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-03",
  "etape": 5,
  "question": "Le réglage se fait avec une bague filetée de pas 0,8 mm. Quelle est la liaison entre la bague et l'oculaire, et combien de tours pour le déplacement de l'étape précédente ?",
  "choix": [
    "Hélicoïdale, 2 tours",
    "Hélicoïdale, 0,5 tour",
    "Pivot glissant, 2 tours",
    "Glissière, 2 tours"
  ],
  "bonne": 0,
  "explication": "La bague tourne et l'oculaire avance en même temps, les deux mouvements sont liés par le filetage : liaison hélicoïdale.\nNombre de tours = [[course|pas]] = [[1,6|0,8]] = 2 tours. Le rapport inversé, [[0,8|1,6]] = 0,5 tour, est une erreur de division.",
    surLaCopie: "La bague tourne et l'oculaire avance : le filetage lie les deux mouvements, la liaison est hélicoïdale, suivant l'axe optique.\nN = [[course|pas]] = [[1,6|0,8]] = 2 tours",
  "indice": "Les mouvements sont-ils indépendants ou liés ? Un tour fait avancer d'un pas.",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Tu as divisé le pas par la course. Le nombre de tours est la course divisée par le pas."
    }
  }
},
{
  "id": "U43-152",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-04",
  "etape": 1,
  "question": "Sans tenir compte du miroir plan, où le miroir principal forme-t-il l'image A₁ d'une étoile ?",
  "choix": [
    "À 1 600 mm devant le miroir, au centre de courbure",
    "Au foyer, à 800 mm devant le miroir",
    "À 800 mm derrière le miroir",
    "À l'infini"
  ],
  "bonne": 1,
  "explication": "Un miroir concave de focale 800 mm renvoie la lumière vers l'avant : une étoile, à l'infini, donne son image au foyer, 800 mm devant le miroir. Le centre de courbure est à 1 600 mm, il ne sert pas ici.",
    surLaCopie: "L'étoile est à l'infini sur l'axe : son image A₁ est au foyer du miroir principal.\nLe miroir est concave, de focale 800 mm : A₁ est à 800 mm devant lui, du côté d'où vient la lumière.",
  "indice": "Un faisceau parallèle converge au foyer, pas au centre de courbure.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Le centre de courbure est à 1 600 mm, mais l'image d'un objet à l'infini se forme au foyer, à mi-chemin (f = R/2)."
    }
  }
},
{
  "id": "U43-153",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-04",
  "etape": 2,
  "question": "Que change le miroir plan de renvoi ?",
  "choix": ["Il replie le trajet : image symétrique, même taille, même distance parcourue","Il double la focale du télescope grâce à son inclinaison","Il agrandit l'image, car il est incliné à 45°","Il déplace le foyer 800 mm plus loin, ce qui allonge la focale effective du télescope"],
  "bonne": 0,
  "explication": "Un miroir plan donne d'un objet une image symétrique, de même taille (γ = +1). Il plie le faisceau pour sortir l'oculaire sur le côté, mais ne change ni la focale, ni la distance parcourue par la lumière.",
  "indice": "Que vaut le grandissement d'un miroir plan ?",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Un miroir plan a un grandissement de +1 : il ne peut pas changer la focale du télescope."
    }
  }
},
{
  "id": "U43-154",
  "epreuve": "U43",
  "theme": "Grossissement et photo",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-04",
  "etape": 3,
  "type": "calcul",
  "question": "Quel est le grossissement du télescope, en valeur absolue ?",
  "reponse": {
    "valeur": 32,
    "unite": "",
    "decimales": 0,
    "signe": false
  },
  "fausses": [33, 31, 16],
  "explication": "Comme pour une lunette afocale : G = [[f'miroir|f'oc]] = [[800|25]] = 32\nLe miroir plan ne change rien au calcul.",
    surLaCopie: "Télescope afocal : ∣G∣ = [[f'|f'oc]] = [[800|25]] = 32\nLe miroir plan ne change pas le grossissement.",
  "indice": "Même formule qu'une lunette : focale de l'objectif (ici le miroir) sur focale de l'oculaire."
},
{
  "id": "U43-155",
  "epreuve": "U43",
  "theme": "Étude des champs",
  "session": "complément",
  "difficulte": "difficile",
  "cas": "CAS-U43-04",
  "etape": 4,
  "type": "calcul",
  "question": "Un diaphragme de champ de 24 mm de diamètre est placé dans le plan de l'image A₁. Quel est le champ réel total de l'instrument, en degrés ?",
  "reponse": {
    "valeur": 1.7,
    "unite": "°",
    "decimales": 1,
    "signe": false
  },
  "fausses": [3.4, 0.9, 6.9],
  "explication": "Le diaphragme de champ est la lucarne : son rayon (12 mm) est vu depuis le miroir sous un demi-angle tel que\ntan α = [[12|800]] = 0,015, soit α = 0,86°\nChamp réel total : 2α ≈ 1,7°.",
    surLaCopie: "Le diaphragme de champ est la lucarne, de rayon 12 mm, à 800 mm du miroir.\ntan α = [[12|800]] = 0,015, donc α ≈ 0,86°\nChamp réel total = 2α ≈ 1,7°",
  "indice": "Demi-champ : tan α = rayon de la lucarne sur focale du miroir. Pense à doubler, et à prendre le rayon, pas le diamètre.",
  "erreurs": [
    {
      "valeur": 3.4,
      "type": "notion",
      "message": "Tu as pris le diamètre de 24 mm au lieu du rayon de 12 mm. Le demi-champ se calcule avec le rayon."
    }
  ]
},
{
  "id": "U43-156",
  "epreuve": "U43",
  "theme": "Mécanismes de réglage",
  "session": "complément",
  "difficulte": "moyen",
  "cas": "CAS-U43-04",
  "etape": 5,
  "question": "La mise au point se fait par une molette dont le pignon a 16 dents, sur une crémaillère dont les dents sont espacées de 1,5 mm. De combien le tube de l'oculaire avance-t-il pour un tour, et quel est le mouvement utile ?",
  "choix": [
    "1,5 mm, translation du tube suivant son axe",
    "24 mm, rotation de la molette",
    "16 mm, translation du tube suivant son axe",
    "24 mm, translation du tube suivant son axe"
  ],
  "bonne": 3,
  "explication": "Un tour de molette fait défiler les 16 dents : 16 × 1,5 = 24 mm. Le mouvement utile est celui de l'élément optique, ici la translation du tube suivant son axe, pas la rotation de la molette.",
    surLaCopie: "Un tour de molette fait défiler les 16 dents du pignon : 16 × 1,5 = 24 mm\nLe tube avance de 24 mm. Le mouvement utile est la translation du tube suivant son axe.",
  "indice": "Un tour de pignon = toutes ses dents devant la crémaillère. Quel est le mouvement qui sert à régler l'optique ?",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Le mouvement utile est celui de l'élément optique (le tube qui coulisse), pas celui de la molette qu'on tourne."
    },
    "0": {
      "type": "notion",
      "message": "1,5 mm est l'espacement de deux dents. Pour un tour complet, il faut compter toutes les dents du pignon."
    }
  }
}
);

// ---------- Questions à lire sur un schéma (schémas : notes/schemas-U43/generer-lot3.py) ----------
QUESTIONS.push(
{
  "id": "U43-157",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "question": "Une lentille mince convergente de focale 40 mm donne de l'objet AB, placé à 60 mm devant elle, l'image dessinée (graduations tous les 20 mm à partir de O). Où se trouve l'image A'B', et de quelle nature est-elle ?",
  "choix": [
    "OA' = +60 mm, image réelle et renversée",
    "OA' = −120 mm, image virtuelle et droite",
    "OA' = +120 mm, image réelle et renversée",
    "OA' = +40 mm, image réelle et renversée"
  ],
  "bonne": 2,
  "explication": "Lecture : les deux rayons se croisent en B', dont le pied A' est en face de la graduation 120. Donc OA' = +120 mm : après la lentille, les rayons se croisent vraiment, l'image est réelle et renversée.\nVérification par le calcul :\n[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|40]] + [[1|−60]] = [[3|120]] − [[2|120]] = [[1|120]]\nGrandissement : γ = [[OA'|OA]] = [[120|−60]] = −2, donc renversée et deux fois plus grande.",
    surLaCopie: "Sur le tracé, les rayons se croisent en B', à 120 mm après la lentille : OA' = +120 mm, image réelle et renversée.\nVérification : [[1|OA']] = [[1|40]] + [[1|−60]] = [[1|120]] ; γ = [[120|−60]] = −2",
  "indice": "L'image est à l'endroit où les rayons issus de B se recoupent. Lis la graduation en face du pied de cette image.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Tu as lu la position de l'objet. L'image est là où les deux rayons se recoupent, en face d'une autre graduation."
    },
    "1": {
      "type": "notion",
      "message": "Les rayons se croisent vraiment après la lentille : l'image est réelle, donc OA' est positif."
    }
  },
  "schemaQuestion": "img/schemas/U43/lentille-image-lue-120mm.svg",
  "schema": "img/schemas/U43/lentille-image-lue-120mm-correction.svg",
  "schemaTexte": "Lentille convergente de focale 40 mm, objet AB à 60 mm avant la lentille. Deux rayons issus de B se croisent en B', sous l'axe, après la lentille. Graduations tous les 20 mm à partir de O."
},
{
  "id": "U43-158",
  "epreuve": "U43",
  "theme": "Étude des champs",
  "session": "complément",
  "difficulte": "difficile",
  "question": "Les trois diaphragmes du schéma sont déjà ramenés dans l'espace d'étude (rayon, et distance au plan des champs dont A est le centre). Quelle est la lucarne ?",
  "choix": [
    "[D₁]",
    "[D₃], le plus grand",
    "[D₂]",
    "Il n'y a pas de lucarne ici"
  ],
  "bonne": 0,
  "explication": "Pupille : angles vus depuis A.\n[D₁] : [[10|40]] = 0,25      [D₂] : [[15|90]] = 0,17      [D₃] : [[30|150]] = 0,20\nLe plus petit, [D₂], est la pupille.\nLucarne : angles vus depuis le centre de la pupille, à 90 mm de A.\n[D₁], à 50 mm : [[10|50]] = 0,20      [D₃], à 60 mm : [[30|60]] = 0,50\nLe plus petit, [D₁], est la lucarne.",
    surLaCopie: "Vus de A : [D₁] [[10|40]] = 0,25 ; [D₂] [[15|90]] ≈ 0,17 ; [D₃] [[30|150]] = 0,20. Le plus petit angle : [D₂] est la pupille.\nVus du centre de [D₂] : [D₁] [[10|50]] = 0,20 ; [D₃] [[30|60]] = 0,50. Le plus petit angle : [D₁] est la lucarne.",
  "indice": "Trouve d'abord la pupille depuis A. Cherche ensuite la lucarne parmi les deux autres, mais depuis le centre de la pupille.",
  "erreurs": {
    "2": {
      "type": "notion",
      "message": "[D₂] est vu sous le plus petit angle depuis A : c'est un autre rôle. La lucarne se cherche ensuite parmi les autres, depuis le centre de la pupille."
    },
    "1": {
      "type": "notion",
      "message": "Compare les angles, pas les tailles : un diaphragme plus grand mais plus éloigné peut être vu sous un angle plus petit."
    }
  },
  "schemaQuestion": "img/schemas/U43/champs-lucarne-trois-diaphragmes.svg",
  "schemaTexte": "Depuis le point A du plan des champs : [D₁] de rayon 10 mm à 40 mm, [D₂] de rayon 15 mm à 90 mm, [D₃] de rayon 30 mm à 150 mm."
},
{
  "id": "U43-159",
  "epreuve": "U43",
  "theme": "Liaisons mécaniques",
  "session": "complément",
  "difficulte": "moyen",
  "question": "D'après le schéma, quelle est la liaison entre le tube et le support ?",
  "choix": [
    "Pivot glissant d'axe Z",
    "Pivot d'axe Z",
    "Hélicoïdale d'axe Z",
    "Glissière d'axe Z"
  ],
  "bonne": 3,
  "explication": "La clavette, fixée au support, est engagée dans la rainure du tube : elle interdit la rotation. Il ne reste que la translation suivant Z : liaison glissière d'axe Z, 1 degré de liberté.\nSans la clavette, le tube pourrait aussi tourner : ce serait un pivot glissant (2 degrés de liberté).",
  "indice": "Que fait une clavette dans une rainure ? Compte ensuite les mouvements qui restent.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Une clavette dans une rainure empêche le tube de tourner : il ne reste qu'un seul mouvement."
    },
    "2": {
      "type": "notion",
      "message": "Il n'y a pas de filetage ici, et la rotation est bloquée par la clavette."
    }
  },
  "schemaQuestion": "img/schemas/U43/liaison-tube-clavette.svg",
  "schemaTexte": "Un tube guidé dans un support : une clavette fixée au support est engagée dans une rainure creusée le long du tube, d'axe Z. Coupe transversale et coupe longitudinale."
},
{
  "id": "U43-160",
  "epreuve": "U43",
  "theme": "Chaîne des conjugués",
  "session": "complément",
  "difficulte": "moyen",
  "question": "Un objet AB est placé au centre de courbure C d'un miroir concave. D'après le tracé, quelle est son image ?",
  "choix": [
    "Réelle, renversée, plus petite, entre F et C",
    "Réelle, renversée, de même taille, en C",
    "Virtuelle, droite, derrière le miroir",
    "Réelle, droite, de même taille, en C"
  ],
  "bonne": 1,
  "explication": "Les deux rayons réfléchis se recoupent en B', sous l'axe, à la verticale de C et à la même distance de l'axe que B : l'image est en C, de même taille que l'objet, renversée (γ = −1).\nVérification, avec les distances comptées positivement devant le miroir, SA = SC = R :\n[[1|SA']] + [[1|SA]] = [[2|R]], donc [[1|SA']] = [[2|R]] − [[1|R]] = [[1|R]]\nDonc SA' = R : A' est en C.",
  "indice": "Regarde où les deux rayons réfléchis se recoupent, puis compare la hauteur de B' à celle de B.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Mesure la hauteur de B' sur le schéma et compare-la à celle de B."
    },
    "2": {
      "type": "notion",
      "message": "Les rayons réfléchis se croisent vraiment, devant le miroir : l'image est réelle."
    }
  },
  "schemaQuestion": "img/schemas/U43/miroir-concave-objet-en-c.svg",
  "schema": "img/schemas/U43/miroir-concave-objet-en-c-correction.svg",
  "schemaTexte": "Miroir concave de sommet S, de foyer F et de centre de courbure C. L'objet AB est en C. Un rayon parallèle à l'axe repart vers F, un rayon visant S repart symétrique par rapport à l'axe ; ils se recoupent en B', sous l'axe."
},
{
  "id": "U43-161",
  "epreuve": "U43",
  "theme": "Grossissement et photo",
  "session": "complément",
  "difficulte": "difficile",
  "question": "Un faisceau parallèle de 80 mm de large entre dans l'instrument dessiné et en ressort avec 20 mm de large. De quel instrument s'agit-il, et quel est son grossissement en valeur absolue ?",
  "choix": [
    "Lunette de Galilée (oculaire divergent), ∣G∣ = 4",
    "Lunette astronomique (oculaire convergent), ∣G∣ = 4",
    "Lunette de Galilée (oculaire divergent), ∣G∣ = 0,25",
    "Télescope à miroir, ∣G∣ = 4"
  ],
  "bonne": 0,
  "explication": "L'oculaire est divergent et les rayons venus de l'objectif ne se croisent pas avant lui : ils visent le foyer F'obj, situé derrière l'oculaire. C'est une lunette de Galilée, qui donne une image droite.\nGrossissement : ∣G∣ = [[largeur entrante|largeur sortante]] = [[80|20]] = 4\nUne lunette astronomique aurait un oculaire convergent, après le point de croisement.",
  "indice": "Où vont les rayons après l'objectif : se croisent-ils avant l'oculaire ? Compare ensuite la largeur du faisceau avant et après l'instrument.",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Dans une lunette astronomique, les rayons se croisent avant l'oculaire, qui est convergent. Ici l'oculaire est divergent."
    },
    "2": {
      "type": "notion",
      "message": "Tu as pris le rapport inversé. Le faisceau est resserré, l'instrument grossit : ∣G∣ = largeur entrante ÷ largeur sortante."
    }
  },
  "schemaQuestion": "img/schemas/U43/lunette-galilee-faisceau.svg",
  "schemaTexte": "Un faisceau parallèle de 80 mm de large traverse un objectif convergent puis un oculaire divergent, et ressort parallèle avec 20 mm de large. Les rayons de l'objectif visent un point situé derrière l'oculaire."
}
);

// ---------- Thèmes à renforcer : aberrations, skiascopie, frontofocomètre ----------
QUESTIONS.push(
{
  "id": "U43-162",
  "epreuve": "U43",
  "theme": "Aberrations",
  "session": "complément",
  "difficulte": "moyen",
  "question": "Des rayons parallèles à l'axe traversent une lentille sphérique : ceux du bord coupent l'axe plus près de la lentille que ceux du centre. Quelle aberration est en cause, et quelle parade simple existe ?",
  "choix": ["Aberration chromatique : accoler un verre crown et un verre flint de dispersions opposées","Coma : ne photographier que des objets situés sur l'axe de la lentille","Aberration sphérique : diaphragmer pour n'utiliser que le centre de la lentille","Distorsion : placer le diaphragme devant la lentille, loin de l'axe"],
  "bonne": 2,
  "explication": "Une surface sphérique dévie trop les rayons du bord : ils convergent avant ceux du centre. C'est l'aberration sphérique.\nEn diaphragmant, on ne garde que les rayons proches de l'axe (conditions de Gauss), au prix d'une image moins lumineuse. Le doublet crown-flint, lui, corrige les couleurs.",
    surLaCopie: "Les rayons du bord sont trop déviés et convergent avant ceux du centre : c'est l'aberration sphérique.\nJe diaphragme la lentille pour ne garder que les rayons proches de l'axe (conditions de Gauss). L'image est plus nette mais moins lumineuse.",
  "indice": "Les rayons du bord et ceux du centre ont la même couleur : le défaut vient-il de la couleur ou de la forme de la surface ?",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "L'aberration chromatique sépare les couleurs. Ici tous les rayons ont la même couleur : le défaut vient de la forme sphérique de la surface."
    }
  }
},
{
  "id": "U43-163",
  "epreuve": "U43",
  "theme": "Aberrations",
  "session": "complément",
  "difficulte": "moyen",
  "question": "Une lentille convergente en verre est éclairée en lumière blanche par un point de l'axe. Où converge le bleu par rapport au rouge ?",
  "choix": [
    "Le rouge converge plus près de la lentille",
    "Le bleu converge plus près de la lentille",
    "Les deux couleurs convergent au même point : seule la netteté change",
    "Le bleu converge plus loin, car il est plus énergétique"
  ],
  "bonne": 1,
  "explication": "L'indice du verre est plus grand pour le bleu que pour le rouge. La vergence V = [[n − 1|R]] augmente avec n : la focale du bleu est donc plus courte, et il converge plus près de la lentille.\nC'est l'aberration chromatique longitudinale.",
    surLaCopie: "L'indice du verre est plus grand pour le bleu que pour le rouge, et la vergence augmente avec n.\nLe bleu converge donc plus près de la lentille que le rouge : c'est l'aberration chromatique longitudinale.",
  "indice": "Le verre dévie davantage le bleu. Une déviation plus forte donne-t-elle une focale plus courte ou plus longue ?",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "L'indice du verre est plus élevé pour le bleu que pour le rouge. Une vergence plus forte donne une focale plus courte."
    }
  }
},
{
  "id": "U43-164",
  "epreuve": "U43",
  "theme": "Aberrations",
  "session": "complément",
  "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille plan-convexe a une face courbe de rayon 50 mm. Son indice vaut 1,530 pour le bleu et 1,510 pour le rouge. Quelle est la différence de vergence entre le bleu et le rouge (en δ, au centième) ?",
  "reponse": {
    "valeur": 0.4,
    "unite": "δ",
    "decimales": 2,
    "signe": false
  },
  "fausses": [1, 0.2, 10.6],
  "explication": "V = [[n − 1|R]], avec R = 0,050 m\nV_bleu = [[0,530|0,050]] = 10,6 δ      V_rouge = [[0,510|0,050]] = 10,2 δ\nÉcart : 10,6 − 10,2 = 0,40 δ\nLe bleu est plus convergent que le rouge.",
    surLaCopie: "V = [[n − 1|R]], avec R = 0,050 m\nBleu : [[0,530|0,050]] = 10,6 δ ; rouge : [[0,510|0,050]] = 10,2 δ\nÉcart : 10,6 − 10,2 = 0,40 δ. La lentille est plus convergente pour le bleu.",
  "indice": "Calcule la vergence pour chaque couleur avec V = [[n − 1|R]], R en mètres, puis fais la différence.",
  "erreurs": [
    {
      "valeur": 10.6,
      "type": "notion",
      "message": "10,6 δ est la vergence du bleu seul. La question demande l'écart entre le bleu et le rouge."
    }
  ]
},
{
  "id": "U43-165",
  "epreuve": "U43",
  "theme": "Aberrations",
  "session": "complément",
  "difficulte": "difficile",
  "question": "Pourquoi un télescope utilise-t-il un miroir parabolique plutôt que sphérique pour observer une étoile sur l'axe ?",
  "choix": ["Tous les rayons parallèles à l'axe convergent en un seul point : pas d'aberration sphérique","Elle supprime aussi toute la coma pour les étoiles situées loin de l'axe du télescope","Parce qu'un miroir sphérique souffre d'aberration chromatique pour les lumières colorées","Elle donne une image droite, ce que le miroir sphérique ne fait pas"],
  "bonne": 0,
  "explication": "Un miroir sphérique focalise les rayons du bord ailleurs que ceux du centre (aberration sphérique). La parabole renvoie tous les rayons parallèles à l'axe vers un même foyer.\nElle n'est parfaite que sur l'axe : hors axe, la coma subsiste. Aucun miroir n'a d'aberration chromatique.",
    surLaCopie: "L'étoile envoie des rayons parallèles à l'axe. Un miroir sphérique fait converger ceux du bord ailleurs que ceux du centre : aberration sphérique.\nUn miroir parabolique les fait tous converger au foyer : l'image sur l'axe est nette.",
  "indice": "Que fait un miroir sphérique des rayons parallèles venus du bord ? Et la parabole est-elle parfaite hors de l'axe ?",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "La parabole est parfaite sur l'axe seulement : hors de l'axe, la coma subsiste."
    },
    "2": {
      "type": "notion",
      "message": "Un miroir réfléchit toutes les couleurs de la même façon : il n'a pas d'aberration chromatique, qu'il soit sphérique ou parabolique."
    }
  }
},
{
  "id": "U43-166",
  "epreuve": "U43",
  "theme": "Aberrations",
  "session": "complément",
  "difficulte": "moyen",
  "question": "Un objectif photographie un mur plat. Le centre est net, les bords sont flous, alors que le capteur est plat. Quelle aberration est en cause ?",
  "choix": [
    "La distorsion : les lignes droites deviennent courbes",
    "L'aberration chromatique : les couleurs ne convergent pas au même point",
    "La coma : l'image d'un point hors de l'axe devient une comète",
    "La courbure de champ : l'image nette d'un plan se forme sur une surface courbe"
  ],
  "bonne": 3,
  "explication": "Avec la courbure de champ, l'image nette d'un objet plat se forme sur une surface courbe. Un capteur plat ne peut en recevoir qu'une partie nette : le centre, ou les bords.\nLa distorsion déforme les lignes sans rendre l'image floue.",
    surLaCopie: "L'objet est plan et l'image est nette au centre, floue aux bords : elle se forme sur une surface courbe, alors que le capteur est plan.\nL'aberration en cause est la courbure de champ.",
  "indice": "Le défaut dépend de la distance au centre de l'image, et touche la netteté, pas la forme des lignes.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "La distorsion déforme les lignes mais ne rend pas l'image floue. Ici, c'est la netteté qui change entre le centre et le bord."
    }
  }
},
{
  "id": "U43-167",
  "epreuve": "U43",
  "theme": "Skiascopie",
  "session": "complément",
  "difficulte": "moyen",
  "question": "En skiascopie à 1 m avec un faisceau divergent (miroir plan), on examine un myope de −3 δ. Quel est le mouvement du reflet, et quel verre le neutralise ?",
  "choix": [
    "Mouvement inverse, verre de −2,00 δ",
    "Mouvement direct, verre de +4,00 δ",
    "Mouvement direct, verre de −2,00 δ",
    "Mouvement inverse, verre de −4,00 δ"
  ],
  "bonne": 0,
  "explication": "La distance de travail de 1 m vaut [[1|d]] = 1 δ. Le remotum du myope est à [[1|3]] m = 33 cm : plus près que l'examinateur, donc mouvement inverse.\nVerre neutralisant = R + [[1|d]] = −3 + 1 = −2,00 δ\nAvec −3 − 1 = −4 δ, on retrancherait la distance de travail au lieu de l'ajouter.",
    surLaCopie: "HR = [[1|−3,00]] ≈ −0,33 m : le remotum est entre l'œil et l'examinateur (1 m), le mouvement est inverse.\nVerre = R + [[1|d]] = −3,00 + [[1|1]] = −2,00 δ",
  "indice": "Où est le remotum de ce myope par rapport à l'examinateur ? Puis R = verre − [[1|d]], donc verre = R + [[1|d]].",
  "erreurs": {
    "3": {
      "type": "signe",
      "message": "Tu as retranché la distance de travail. R = verre − 1/d, donc le verre vaut R + 1/d."
    },
    "1": {
      "type": "notion",
      "message": "Compare la position du remotum à celle de l'examinateur : ce myope voit net plus près que lui. Et un myope se neutralise avec un verre négatif."
    }
  }
},
{
  "id": "U43-168",
  "epreuve": "U43",
  "theme": "Skiascopie",
  "session": "complément",
  "difficulte": "difficile",
  "type": "pose",
  "question": "En skiascopie à 50 cm, le méridien horizontal d'un œil est neutralisé par −0,50 δ et le méridien vertical par −1,50 δ. Trouve l'ordonnance en cylindre négatif, étape par étape.",
  "etapes": [
    {
      "consigne": "Réfraction du méridien horizontal R_H (en δ, au centième)",
      "reponse": {
        "valeur": -2.5,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "R = verre de point neutre − [[1|d]], avec d = 0,5 m.",
      "ligne": "R_H = −0,50 − [[1|0,5]] = −0,50 − 2,00 = −2,50 δ",
      "erreurs": [
        {
          "valeur": 1.5,
          "type": "signe",
          "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d."
        }
      ]
    },
    {
      "consigne": "Réfraction du méridien vertical R_V (en δ, au centième)",
      "reponse": {
        "valeur": -3.5,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "Même formule avec le verre du méridien vertical.",
      "ligne": "R_V = −1,50 − [[1|0,5]] = −1,50 − 2,00 = −3,50 δ",
      "erreurs": [
        {
          "valeur": 0.5,
          "type": "signe",
          "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d."
        }
      ]
    },
    {
      "consigne": "Cylindre C (en δ, au centième)",
      "reponse": {
        "valeur": -1,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "Le cylindre est l'écart entre les deux méridiens : C = R_V − R_H.",
      "ligne": "C = R_V − R_H = −3,50 − (−2,50) = −1,00 δ"
    },
    {
      "consigne": "Sphère S en cylindre négatif (en δ, au centième)",
      "reponse": {
        "valeur": -2.5,
        "unite": "δ",
        "decimales": 2,
        "signe": true
      },
      "aide": "En cylindre négatif, la sphère est la réfraction du méridien le moins myope.",
      "ligne": "S = R_H = −2,50 δ\nOrdonnance : −2,50 (−1,00) à 180°"
    }
  ],
  "explication": "Le méridien vertical est le plus myope : le cylindre agit dans le méridien vertical, son axe est donc horizontal (180°). Ordonnance : −2,50 (−1,00) à 180°.",
    surLaCopie: "[[1|d]] = [[1|0,50]] = 2,00 δ. Horizontal : −0,50 − 2,00 = −2,50 δ. Vertical : −1,50 − 2,00 = −3,50 δ.\nSphère : −2,50 δ. Cylindre : −3,50 − (−2,50) = −1,00 δ, qui agit à la verticale, donc d'axe 180°.\nOrdonnance : −2,50 (−1,00) 180°."
},
{
  "id": "U43-169",
  "epreuve": "U43",
  "theme": "Skiascopie",
  "session": "complément",
  "difficulte": "moyen",
  "question": "En skiascopie, quand le point neutre est atteint, que voit l'examinateur dans la pupille ?",
  "choix": ["Toute la pupille est éclairée d'un coup, sans mouvement apparent du reflet","Le reflet se déplace très vite dans le même sens que le skiascope, puis s'arrête net","Le reflet se déplace très vite en sens inverse du skiascope, comme pour une forte myopie","La pupille reste noire quelle que soit la position du skiascope"],
  "bonne": 0,
  "explication": "Au point neutre, le remotum de l'œil est exactement sur l'examinateur : la lumière revenant de la rétine éclaire toute la pupille en même temps, et le reflet ne se déplace plus. Plus on s'en approche, plus le reflet est vif et rapide, puis il se fige.",
  "indice": "Au point neutre, le sens du mouvement s'inverse : que voit-on juste au moment du changement de sens ?",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Un mouvement très vif annonce que le point neutre est proche, mais il n'est pas encore atteint : il reste un mouvement. Au point neutre, il n'y en a plus."
    }
  }
},
{
  "id": "U43-170",
  "epreuve": "U43",
  "theme": "Skiascopie",
  "session": "complément",
  "difficulte": "moyen",
  "type": "calcul",
  "question": "En skiascopie à 80 cm, le point neutre est obtenu avec un verre de −1,75 δ. Quelle est la réfraction de l'œil (en δ, au centième) ?",
  "reponse": {
    "valeur": -3,
    "unite": "δ",
    "decimales": 2,
    "signe": true
  },
  "fausses": [-0.5, -2.55, -0.95],
  "explication": "Distance de travail : [[1|d]] = [[1|0,8]] = 1,25 δ\nR = verre − [[1|d]] = −1,75 − 1,25 = −3,00 δ\nL'œil est myope de 3 dioptries.",
    surLaCopie: "[[1|d]] = [[1|0,80]] = 1,25 δ\nR = verre − [[1|d]] = −1,75 − 1,25 = −3,00 δ\nL'œil est myope de 3,00 δ.",
  "indice": "R = verre au point neutre − [[1|d]], avec d en mètres.",
  "erreurs": [
    {
      "valeur": -0.5,
      "type": "signe",
      "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d."
    }
  ]
},
{
  "id": "U43-171",
  "epreuve": "U43",
  "theme": "Frontofocomètre",
  "session": "complément",
  "difficulte": "difficile",
  "question": "Au frontofocomètre, le centre optique d'un verre de +3,00 δ est à 5 mm du point de mesure, du côté temporal. Quel effet prismatique mesure-t-on au point de mesure ?",
  "choix": [
    "1,5 Δ, base nasale",
    "15 Δ, base temporale",
    "0,6 Δ, base temporale",
    "1,5 Δ, base temporale"
  ],
  "bonne": 3,
  "explication": "Prentice : P = c × D = 0,5 × 3,00 = 1,5 Δ.\nUn verre convergent équivaut à deux prismes base contre base : en un point décalé du centre optique, la base du prisme est tournée vers le centre optique, donc temporale ici.",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,5 × 3,00 = 1,5 Δ\nVerre convergent : la base est tournée vers le centre optique, situé du côté temporal.\nEffet mesuré : 1,5 Δ base temporale.",
  "indice": "Un verre convergent est fait de deux prismes accolés : vers où sont leurs bases ? Pense aussi à convertir les mm en cm.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Pense à un verre convergent comme deux prismes accolés par leur base : vers où la base est-elle tournée ?"
    },
    "2": {
      "type": "notion",
      "message": "Tu as divisé 3 par 5. Il faut multiplier le décentrement en cm par la puissance : 0,5 × 3,00."
    },
    "1": {
      "type": "unite",
      "message": "Tu as oublié de convertir les 5 mm en 0,5 cm avant de multiplier."
    }
  }
},
{
  "id": "U43-172",
  "epreuve": "U43",
  "theme": "Frontofocomètre",
  "session": "complément",
  "difficulte": "difficile",
  "question": "Au frontofocomètre, le centre optique d'un verre de −4,00 δ est à 3 mm du point de mesure, du côté temporal. Quel effet prismatique mesure-t-on au point de mesure ?",
  "choix": [
    "1,2 Δ, base nasale",
    "1,2 Δ, base temporale",
    "12 Δ, base nasale",
    "0,75 Δ, base nasale"
  ],
  "bonne": 0,
  "explication": "Prentice : P = c × ∣D∣ = 0,3 × 4,00 = 1,2 Δ.\nUn verre divergent équivaut à deux prismes sommet contre sommet : la base du prisme est tournée à l'opposé du centre optique, donc nasale ici. C'est l'inverse d'un verre convergent.",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,3 × 4,00 = 1,2 Δ\nVerre divergent : la base est à l'opposé du centre optique, situé du côté temporal.\nEffet mesuré : 1,2 Δ base nasale.",
  "indice": "Un verre divergent est fait de deux prismes accolés par leur sommet : où sont leurs bases par rapport au centre optique ?",
  "erreurs": {
    "1": {
      "type": "notion",
      "message": "Pour un verre divergent, la base du prisme est tournée à l'opposé du centre optique, pas vers lui."
    },
    "3": {
      "type": "notion",
      "message": "Tu as divisé 3 par 4. Il faut multiplier le décentrement en cm par la puissance : 0,3 × 4,00."
    }
  }
},
{
  "id": "U43-173",
  "epreuve": "U43",
  "theme": "Frontofocomètre",
  "session": "complément",
  "difficulte": "moyen",
  "type": "calcul",
  "question": "Un verre de +2,50 δ doit présenter un effet prismatique de 1,0 Δ. De combien faut-il le décentrer (en mm) ?",
  "reponse": {
    "valeur": 4,
    "unite": "mm",
    "decimales": 0,
    "signe": false
  },
  "fausses": [25, 40, 5],
  "explication": "Règle de Prentice : P = c × D, donc c = [[P|D]] = [[1,0|2,5]] = 0,4 cm = 4 mm",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣, donc c = [[P|∣D∣]] = [[1,0|2,50]] = 0,4 cm\nIl faut décentrer le verre de 4 mm.",
  "indice": "c (cm) = [[P|D]]. Pense à convertir le résultat en mm.",
  "erreurs": [
    {
      "valeur": 0.4,
      "type": "unite",
      "message": "0,4 est en centimètres. Convertis en millimètres : 0,4 cm = 4 mm."
    }
  ]
},
{
  "id": "U43-174", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "facile",
  "question": "Un œil astigmate regarde un point lumineux sans que l'instrument ne corrige quoi que ce soit. Quelle image ce point donne-t-il ?",
  "choix": ["Un seul point image net, comme pour un œil sphérique bien corrigé","Deux petites lignes perpendiculaires, situées à deux distances différentes","Deux points images alignés sur l'axe, à deux distances différentes","Un cercle parfait, quelle que soit la distance, comme pour un œil sans défaut"],
  "bonne": 1,
  "explication": "Les deux méridiens principaux d'un œil astigmate n'ont pas la même réfraction. Chacun fait converger les rayons à une distance différente, et chaque focale est une petite ligne perpendiculaire au méridien qui la forme.",
  "indice": "Les deux méridiens ont deux réfractions différentes : combien de distances de convergence cela fait-il ?"
},
{
  "id": "U43-175", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "question": "Un astigmate a pour réfraction −2,00 δ dans le méridien 0° et −4,00 δ dans le méridien 90°. Désaccommodé et sans lunettes, il regarde une image finale située à 50 cm devant son œil. Que voit-il ?",
  "choix": [
    "Le méridien 90° est net, le méridien 0° est flou",
    "Le méridien 0° est net, le méridien 90° est flou",
    "Les deux méridiens sont nets",
    "Aucun méridien n'est net"
  ],
  "bonne": 1,
  "explication": "Le remotum d'un méridien de réfraction R est à [[1|R]] devant l'œil.\nMéridien 0° : [[1|2,00]] = 0,50 m = 50 cm, c'est la position de l'image : il est net.\nMéridien 90° : [[1|4,00]] = 0,25 m = 25 cm : l'image est trop loin pour lui, il est flou.",
    surLaCopie: "Méridien 0° : HR = [[1|−2,00]] = −0,50 m = −50 cm. L'image finale est au remotum : ce méridien est net.\nMéridien 90° : HR = [[1|−4,00]] = −0,25 m = −25 cm. L'image est au-delà du remotum : ce méridien est flou.",
  "indice": "Pour chaque méridien, calcule la distance du remotum avec [[1|R]] et compare à 50 cm.",
  "erreurs": {
    "0": {
      "type": "notion",
      "message": "Le remotum du méridien à −4,00 δ est à 25 cm, pas à 50 cm. Calcule [[1|R]] pour chacun des deux méridiens."
    }
  }
},
{
  "id": "U43-176", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un œil astigmate a pour réfractions −1,50 δ (méridien 0°) et −4,00 δ (méridien 90°). À quelle distance devant l'œil se trouve le remotum du méridien 90° (en cm) ?",
  "reponse": { "valeur": 25, "unite": "cm", "decimales": 0, "signe": false },
  "fausses": [67, 40, 31],
  "explication": "Remotum = [[1|R]] = [[1|4,00]] = 0,25 m = 25 cm devant l'œil.",
    surLaCopie: "HR = [[1|R]] = [[1|−4,00]] = −0,25 m\nLe remotum du méridien 90° est à 25 cm devant l'œil.",
  "indice": "Distance du remotum = [[1|R]] en mètres, puis convertis en cm. Attention au bon méridien.",
  "erreurs": [
    { "valeur": 66.7, "type": "notion", "message": "Tu as calculé le remotum de l'autre méridien (−1,50 δ). Relis lequel on te demande." },
    { "valeur": 0.25, "type": "unite", "message": "0,25 est en mètres. Convertis en centimètres : 0,25 m = 25 cm." }
  ]
},
{
  "id": "U43-177", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "difficile",
  "question": "Un astigmate observe sans ses lunettes dans un microscope. Pourquoi ne peut-il pas obtenir une image nette dans les deux méridiens en déplaçant seulement l'oculaire ?",
  "choix": ["Déplacer l'oculaire décale l'image finale de la même quantité pour les deux méridiens : l'écart entre remotums reste","Déplacer l'oculaire n'a aucun effet sur la position de l'image finale, ni pour l'un ni pour l'autre méridien","L'accommodation de l'astigmate est nulle, ce qui l'empêche de compenser l'écart entre ses deux méridiens","Le microscope inverse l'image, ce qui empêche toute mise au point dans l'un des deux méridiens"],
  "bonne": 0,
  "explication": "L'œil astigmate a deux remotums différents. Déplacer l'oculaire décale l'image finale d'un seul bloc : on peut rendre un méridien net, mais pas les deux, puisque l'écart entre leurs réfractions ne change pas. Il faut donc garder les lunettes ou les lentilles.",
    surLaCopie: "L'œil astigmate a deux remotums, un par méridien principal.\nDéplacer l'oculaire déplace une seule image finale : elle peut être sur l'un des remotums, pas sur les deux. L'observateur doit garder sa compensation.",
  "indice": "Un déplacement de l'oculaire agit sur une seule position d'image finale. Les remotums de l'œil sont-ils à la même distance ?"
},
{
  "id": "U43-178", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "type": "pose",
  "question": "Un œil astigmate a pour réfractions −2,50 δ (méridien 0°) et −4,00 δ (méridien 90°). Trouve la position de ses deux remotums, puis l'écart entre eux, étape par étape.",
  "etapes": [
    {
      "consigne": "Position du remotum du méridien 0°, HR (en mm)",
      "reponse": { "valeur": -400, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "HR = [[1|R]] avec R en δ, puis en mm. Le remotum d'un myope est devant l'œil : le signe est négatif.",
      "ligne": "HR = [[1|−2,50]] = −0,40 m = −400 mm"
    },
    {
      "consigne": "Position du remotum du méridien 90°, HR (en mm)",
      "reponse": { "valeur": -250, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "Même calcul avec R = −4,00 δ.",
      "ligne": "HR = [[1|−4,00]] = −0,25 m = −250 mm"
    },
    {
      "consigne": "Écart entre les deux remotums (en mm)",
      "reponse": { "valeur": 150, "unite": "mm", "decimales": 0, "signe": false },
      "aide": "Soustrais les deux positions et garde la valeur positive.",
      "ligne": "400 − 250 = 150 mm"
    }
  ],
  "explication": "Les deux remotums sont à 400 mm et 250 mm devant l'œil, soit 150 mm d'écart : l'image finale ne peut pas être nette dans les deux méridiens à la fois.",
    surLaCopie: "Méridien 0° : HR = [[1|−2,50]] = −0,40 m = −400 mm\nMéridien 90° : HR = [[1|−4,00]] = −0,25 m = −250 mm\nÉcart : 400 − 250 = 150 mm. L'image finale ne peut pas être nette dans les deux méridiens à la fois."
},
{
  "id": "U43-179", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une lentille mince a une distance focale image f' = 40 mm. Quelle est sa vergence (en δ) ?",
  "reponse": { "valeur": 25, "unite": "δ", "decimales": 0, "signe": true },
  "fausses": [40, -25, 4],
  "explication": "D = [[1|f']] avec f' en mètres.\nD = [[1|0,040]] = +25 δ",
    surLaCopie: "D = [[1|f']], avec f' en mètres : D = [[1|0,040]] = +25 δ",
  "indice": "Convertis d'abord 40 mm en mètres, puis prends l'inverse.",
  "erreurs": [
    { "valeur": 0.025, "type": "unite", "message": "Tu as pris f' en millimètres. Il faut la convertir en mètres avant de prendre l'inverse." }
  ]
},
{
  "id": "U43-180", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "moyen",
  "question": "Deux lentilles minces accolées ont pour vergences +6,00 δ et −2,50 δ. Quelle est la vergence du doublet ?",
  "choix": [
    "+8,50 δ",
    "+3,50 δ",
    "−3,50 δ",
    "+1,40 δ"
  ],
  "bonne": 1,
  "explication": "Pour des lentilles minces accolées, les vergences s'ajoutent algébriquement.\nD = 6,00 + (−2,50) = +3,50 δ",
    surLaCopie: "Lentilles minces accolées : les vergences s'ajoutent.\nD = D₁ + D₂ = 6,00 + (−2,50) = +3,50 δ",
  "indice": "Les vergences de lentilles accolées s'ajoutent, avec leur signe.",
  "erreurs": {
    "0": { "type": "signe", "message": "Tu as ajouté les deux valeurs sans tenir compte du signe. Une lentille divergente retranche sa vergence." },
    "2": { "type": "signe", "message": "Le doublet est dominé par la lentille convergente, la plus forte des deux. Revois le signe du résultat." }
  }
},
{
  "id": "U43-181", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille mince a une vergence de −8,00 δ. Quelle est sa distance focale image f' (en mm) ?",
  "reponse": { "valeur": -125, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [125, -13, -80],
  "explication": "f' = [[1|D]] = [[1|−8,00]] = −0,125 m = −125 mm\nLa lentille est divergente : la focale image est négative.",
    surLaCopie: "f' = [[1|D]] = [[1|−8,00]] = −0,125 m = −125 mm\nf' est négative : la lentille est divergente.",
  "indice": "f' = [[1|D]] en mètres, puis convertis en mm. Le signe de D donne celui de f'.",
  "erreurs": [
    { "valeur": 125, "type": "signe", "message": "Une lentille de vergence négative est divergente : sa focale image est négative." }
  ]
},
{
  "id": "U43-182", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "question": "On utilise comme loupe une lentille de focale image 100 mm. À quelle distance de la lentille faut-il placer l'objet pour que l'image soit à l'infini ?",
  "choix": [
    "50 mm",
    "100 mm",
    "200 mm",
    "10 mm"
  ],
  "bonne": 1,
  "explication": "Pour avoir une image à l'infini, l'objet doit être au foyer objet de la lentille, à une distance égale à sa focale : 100 mm.",
    surLaCopie: "Image à l'infini : l'objet est au foyer objet de la lentille.\nIl faut placer l'objet à 100 mm devant la loupe.",
  "indice": "Un objet au foyer objet a son image à l'infini. À quelle distance est ce foyer ?",
  "erreurs": {
    "0": { "type": "notion", "message": "50 mm place l'objet entre le foyer et la lentille : l'image est virtuelle mais pas à l'infini." }
  }
},
{
  "id": "U43-183", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un système vis-écrou a un pas de 0,5 mm. De combien de millimètres l'écrou avance-t-il après 6 tours de vis ?",
  "reponse": { "valeur": 3, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [12, 6, 2],
  "explication": "À chaque tour, l'écrou avance d'un pas : 6 × 0,5 = 3 mm.",
    surLaCopie: "Système vis-écrou : un tour fait avancer d'un pas.\nDéplacement = N × pas = 6 × 0,5 = 3 mm",
  "indice": "Un tour de vis déplace l'écrou d'une longueur égale au pas.",
  "erreurs": [
    { "valeur": 12, "type": "notion", "message": "Tu as divisé 6 par 0,5. Il faut multiplier le nombre de tours par le pas." }
  ]
},
{
  "id": "U43-184", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une bague de mise au point a un pas de 0,6 mm. Combien de tours faut-il pour déplacer l'oculaire de 2,7 mm (au dixième) ?",
  "reponse": { "valeur": 4.5, "unite": "tours", "decimales": 1, "signe": false },
  "fausses": [1.6, 2.1, 9],
  "explication": "Nombre de tours = [[déplacement|pas]] = [[2,7|0,6]] = 4,5 tours.",
    surLaCopie: "Un tour fait avancer d'un pas.\nN = [[course|pas]] = [[2,7|0,6]] = 4,5 tours",
  "indice": "Nombre de tours = déplacement divisé par le pas.",
  "erreurs": [
    { "valeur": 1.6, "type": "notion", "message": "Tu as multiplié le déplacement par le pas. Il faut diviser le déplacement par le pas." }
  ]
},
{
  "id": "U43-185", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un pignon de 20 dents engrène sur une crémaillère dont les dents sont espacées de 1,5 mm. De combien de millimètres la crémaillère avance-t-elle quand le pignon fait un demi-tour ?",
  "reponse": { "valeur": 15, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [30, 20, 60],
  "explication": "Un tour de pignon fait avancer la crémaillère de 20 × 1,5 = 30 mm.\nUn demi-tour : [[30|2]] = 15 mm.",
    surLaCopie: "Un tour de pignon fait défiler 20 dents : 20 × 1,5 = 30 mm\nPour un demi-tour : [[30|2]] = 15 mm",
  "indice": "Calcule d'abord le déplacement pour un tour complet, puis prends la moitié.",
  "erreurs": [
    { "valeur": 30, "type": "notion", "message": "30 mm correspond à un tour complet. L'énoncé parle d'un demi-tour." }
  ]
},
{
  "id": "U43-186", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "facile",
  "question": "Pourquoi utilise-t-on une vis à pas fin pour une mise au point précise ?",
  "choix": ["Un tour de vis déplace très peu l'élément : réglage précis","Un tour de vis déplace beaucoup l'élément, donc le réglage est plus rapide","Elle supprime tout frottement","Elle fait tourner l'élément optique sur lui-même"],
  "bonne": 0,
  "explication": "Le déplacement par tour est égal au pas. Avec un pas fin, un tour déplace peu l'élément : on règle plus finement, au prix de plus de tours pour une même course.",
  "indice": "Que vaut le déplacement de l'écrou pour un tour de vis, quand le pas est petit ?"
},
{
  "id": "U43-187", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "moyen",
  "question": "Une liaison rotule (sphérique) relie deux pièces. Quels mouvements relatifs autorise-t-elle ?",
  "choix": [
    "Trois rotations, aucune translation",
    "Une seule rotation",
    "Une rotation et une translation",
    "Trois translations, aucune rotation"
  ],
  "bonne": 0,
  "explication": "Une rotule laisse les deux pièces tourner l'une par rapport à l'autre autour de trois axes, sans aucun glissement : trois rotations, zéro translation.",
  "indice": "Pense à une sphère dans une cavité : elle tourne dans toutes les directions, mais ne glisse pas."
},
{
  "id": "U43-188", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "facile",
  "question": "Deux pièces sont reliées par une liaison encastrement. Combien de mouvements relatifs sont possibles ?",
  "choix": [
    "Aucun",
    "Une rotation",
    "Une translation",
    "Une rotation et une translation"
  ],
  "bonne": 0,
  "explication": "Un encastrement supprime tous les mouvements relatifs : les deux pièces forment un seul bloc.",
  "indice": "Un encastrement fige complètement une pièce par rapport à l'autre."
},
{
  "id": "U43-189", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "difficile",
  "question": "Une pièce a une face plane qui repose sur la face plane d'une autre pièce (appui plan). Quels mouvements relatifs sont possibles ?",
  "choix": ["Deux translations dans le plan et une rotation autour de la normale","Une seule translation, perpendiculaire au plan de contact, et aucune rotation","Trois rotations, aucune translation","Une translation et deux rotations"],
  "bonne": 0,
  "explication": "La pièce peut glisser dans toutes les directions du plan de contact (deux translations) et tourner sur elle-même autour de l'axe perpendiculaire à ce plan (une rotation). Elle ne peut ni décoller ni basculer.",
  "indice": "Pose un livre à plat sur une table : comment peut-il bouger sans quitter la table ni basculer ?"
},
{
  "id": "U43-190", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "facile",
  "question": "Dans l'espace d'étude, quel diaphragme détermine la taille du champ de l'instrument ?",
  "choix": [
    "La pupille",
    "La lucarne",
    "L'objet",
    "Le diaphragme le plus grand"
  ],
  "bonne": 1,
  "explication": "La pupille limite le faisceau issu d'un point de l'axe, c'est-à-dire la quantité de lumière. La lucarne limite l'étendue de l'objet visible : c'est elle qui fixe le champ.",
  "indice": "Un diaphragme limite la lumière, l'autre limite l'étendue de ce qu'on voit. Lequel est lequel ?",
  "erreurs": {
    "0": { "type": "notion", "message": "La pupille règle la quantité de lumière qui passe, pas l'étendue du champ." }
  }
},
{
  "id": "U43-191", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "difficile",
  "question": "On agrandit la pupille d'un instrument sans toucher à la lucarne. Que deviennent les champs ?",
  "choix": ["Le champ de pleine lumière diminue et le champ total augmente","Les deux champs augmentent, car la pupille laisse passer plus de lumière","Les deux champs diminuent","Rien ne change"],
  "bonne": 0,
  "explication": "Avec une pupille plus grande, il faut que le faisceau entier passe la lucarne pour que le point soit en pleine lumière : ce champ diminue. À l'inverse, il suffit qu'un seul rayon passe pour qu'un point soit vu : le champ total augmente. Le champ de contour s'élargit donc, puisque le champ total grandit alors que celui de pleine lumière diminue.",
    surLaCopie: "La pupille est plus grande, donc chaque faisceau est plus large.\nIl passe plus difficilement en entier dans la lucarne : le champ de pleine lumière diminue. Il suffit qu'un rayon passe pour voir un point : le champ total augmente. Le champ de contour s'élargit.",
  "indice": "Pour être en pleine lumière, tout le faisceau doit passer. Plus la pupille est grande, plus c'est difficile."
},
{
  "id": "U43-192", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Dans l'espace d'étude, une lucarne de 24 mm de diamètre est à 80 mm du centre de la pupille. Quel est le demi-champ angulaire (en °, au dixième) ?",
  "reponse": { "valeur": 8.5, "unite": "°", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [16.7, 17.1, 4.3],
  "explication": "Le demi-champ θ vérifie tan θ = [[12|80]] = 0,15 (rayon de la lucarne sur la distance).\nθ = arctan(0,15) ≈ 8,5°",
    surLaCopie: "Rayon de la lucarne : [[24|2]] = 12 mm\ntan θ = [[12|80]] = 0,15, donc θ = arctan(0,15) ≈ 8,5°",
  "indice": "Rayon de la lucarne divisé par la distance donne la tangente du demi-champ.",
  "erreurs": [
    { "valeur": 0.15, "type": "notion", "message": "0,15 est la tangente du demi-champ. Il reste à retrouver l'angle avec la touche arctan de la calculatrice." }
  ]
},
{
  "id": "U43-193", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "question": "Un hypermétrope de +3,00 δ, sans lunettes, regarde dans un instrument réglé pour un emmétrope (image finale à l'infini). Que doit-il faire pour voir net ?",
  "choix": [
    "Accommoder de 3,00 δ",
    "Ne pas accommoder du tout",
    "Accommoder de 0,33 δ",
    "Rien : un hypermétrope voit toujours net à l'infini"
  ],
  "bonne": 0,
  "explication": "Son remotum est derrière l'œil : désaccommodé, il ne voit pas net une image à l'infini. Il compense en accommodant de 3,00 δ, s'il en est capable.",
    surLaCopie: "Image à l'infini, de proximité nulle : Acc = R = +3,00 δ\nL'hypermétrope doit accommoder de 3,00 δ pour ramener l'image sur sa rétine, si son amplitude le permet.",
  "indice": "Un hypermétrope doit déjà fournir de la puissance en plus pour voir à l'infini. Combien ?",
  "erreurs": {
    "2": { "type": "unite", "message": "0,33 est une distance en mètres (1 ÷ 3), pas une accommodation en dioptries." }
  }
},
{
  "id": "U43-194", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Oculaire de focale 20 mm, l'œil restant à son foyer image. On le règle pour un hypermétrope de +2,00 δ, désaccommodé. De combien déplace-t-on l'oculaire par rapport au réglage emmétrope (en mm, au dixième) ?",
  "reponse": { "valeur": 0.8, "unite": "mm", "decimales": 1, "signe": false },
  "fausses": [1, 1.6, 8],
  "explication": "Déplacement = f'² × R = 0,020² × 2,00 = 0,0008 m = 0,8 mm.\nPour un hypermétrope, on éloigne l'oculaire de l'image intermédiaire (l'inverse du myope).",
    surLaCopie: "HR = [[1|2,00]] = +0,50 m = +500 mm. L'œil est en F'oc : F'ocA' = +500 mm.\nNewton : FocA₁ = [[−f'²|F'ocA']] = [[−400|500]] = −0,8 mm\nA₁ doit être 0,8 mm avant Foc : on éloigne l'oculaire de l'image intermédiaire de 0,8 mm.",
  "indice": "Déplacement = f'² × R avec f' en mètres, puis convertis en mm.",
  "erreurs": [
    { "valeur": 800, "type": "unite", "message": "Tu as gardé f' en millimètres : f'² est en mm². Convertis f' en mètres avant de calculer." }
  ]
},
{
  "id": "U43-195", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un emmétrope observe dans un instrument dont l'image finale est à 40 cm devant son œil. Quelle accommodation lui faut-il (en δ, au centième) ?",
  "reponse": { "valeur": 2.5, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [0.4, 4, 1.25],
  "explication": "Accommodation = [[1|d]] = [[1|0,40]] = 2,50 δ, avec d en mètres. Un emmétrope désaccommodé voit net à l'infini : tout rapprochement demande de l'accommodation.",
    surLaCopie: "Emmétrope : R = 0. L'image finale est à 40 cm devant l'œil.\nAcc = R − [[1|HA']] = 0 − [[1|−0,40]] = 2,50 δ",
  "indice": "L'accommodation est l'inverse de la distance de l'image, en mètres.",
  "erreurs": [
    { "valeur": 0.4, "type": "notion", "message": "0,4 est la distance en mètres. L'accommodation est son inverse : [[1|d]]." }
  ]
},
{
  "id": "U43-196", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une lunette afocale a un objectif de focale 800 mm et un oculaire de focale 25 mm. Quel est son grossissement (en valeur absolue) ?",
  "reponse": { "valeur": 32, "unite": "", "decimales": 0, "signe": false },
  "fausses": [33, 31, 16],
  "explication": "G = [[f'ob|f'oc]] = [[800|25]] = 32. La lunette grossit 32 fois.",
    surLaCopie: "Lunette afocale : ∣G∣ = [[f'obj|f'oc]] = [[800|25]] = 32",
  "indice": "G = focale de l'objectif divisée par focale de l'oculaire.",
  "erreurs": [
    { "valeur": 0.03125, "type": "notion", "message": "Tu as divisé la focale de l'oculaire par celle de l'objectif. Le grossissement est le rapport inverse." }
  ]
},
{
  "id": "U43-197", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un microscope porte un objectif ×40 et un oculaire ×15. Quel est son grossissement commercial ?",
  "reponse": { "valeur": 600, "unite": "", "decimales": 0, "signe": false },
  "fausses": [55, 150, 2400],
  "explication": "Les grossissements de l'objectif et de l'oculaire se multiplient : 40 × 15 = 600.",
    surLaCopie: "Gc = ∣γob∣ × Gc oculaire = 40 × 15 = 600",
  "indice": "Les deux grossissements se combinent : additionne-t-on ou multiplie-t-on ?",
  "erreurs": [
    { "valeur": 55, "type": "notion", "message": "Tu as additionné les deux grossissements. Dans un microscope, ils se multiplient." }
  ]
},
{
  "id": "U43-198", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un objectif photo de focale 50 mm est ouvert à f/2,8. Quel est le diamètre de sa pupille d'entrée (en mm, au dixième) ?",
  "reponse": { "valeur": 17.9, "unite": "mm", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [140, 8.9, 35.7],
  "explication": "Le nombre d'ouverture est N = [[f'|d]], donc d = [[f'|N]] = [[50|2,8]] ≈ 17,9 mm.",
    surLaCopie: "N = [[f'|d]], donc d = [[f'|N]] = [[50|2,8]] ≈ 17,9 mm",
  "indice": "Le nombre d'ouverture est la focale divisée par le diamètre de la pupille d'entrée.",
  "erreurs": [
    { "valeur": 140, "type": "notion", "message": "Tu as multiplié la focale par le nombre d'ouverture. Le diamètre s'obtient en divisant." }
  ]
},
{
  "id": "U43-199", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "question": "On passe d'une ouverture f/4 à f/8 avec le même objectif. Que devient l'éclairement reçu par le capteur ?",
  "choix": [
    "Il est divisé par 2",
    "Il est divisé par 4",
    "Il est divisé par 8",
    "Il ne change pas"
  ],
  "bonne": 1,
  "explication": "À focale fixe, passer de f/4 à f/8 divise par 2 le diamètre de la pupille d'entrée. La lumière collectée dépend de sa surface, donc du carré du diamètre : l'éclairement est divisé par 2² = 4.",
    surLaCopie: "N = [[f'|d]] : N double à focale constante, donc le diamètre de la pupille d'entrée est divisé par 2.\nSa surface est divisée par 2² = 4 : l'éclairement du capteur est divisé par 4.",
  "indice": "La lumière reçue dépend de la surface de la pupille, pas de son diamètre.",
  "erreurs": {
    "0": { "type": "notion", "message": "L'éclairement dépend de la surface de la pupille, donc du carré de son diamètre, pas du diamètre lui-même." }
  }
},
{
  "id": "U43-200", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un objectif photo de focale 50 mm photographie une personne de 2 m de haut, à 10 m de la lentille. Quelle est la taille de l'image sur le capteur (en mm, au mm près) ?",
  "reponse": { "valeur": 10, "unite": "mm", "decimales": 0, "signe": false, "tolerance": 0.5 },
  "fausses": [20, 12, 100],
  "explication": "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|50]] − [[1|10 000]] (en mm) donne OA' ≈ 50,25 mm.\nγ = [[OA'|OA]] ≈ −0,005\nTaille de l'image : 2 000 × 0,005 ≈ 10 mm. L'image est renversée.",
    surLaCopie: "[[1|OA']] = [[1|50]] + [[1|−10 000]], donc OA' ≈ 50,25 mm\nγ = [[OA'|OA]] = [[50,25|−10 000]] ≈ −0,005\nHauteur de l'image : 2 000 × 0,005 = 10 mm. L'image est renversée.",
  "indice": "Cherche d'abord la position de l'image, puis le grandissement, puis multiplie par la taille de l'objet. Garde tout en mm.",
  "erreurs": [
    { "valeur": 0.01, "type": "unite", "message": "0,01 est un résultat en mètres. Convertis-le en millimètres." }
  ]
},
{
  "id": "U43-201", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "question": "On ferme le diaphragme d'un objectif photo, de f/2 à f/8. Que devient la profondeur de champ ?",
  "choix": [
    "Elle augmente",
    "Elle diminue",
    "Elle ne change pas",
    "Elle devient nulle"
  ],
  "bonne": 0,
  "explication": "Un diaphragme plus fermé réduit la pupille et donc l'ouverture du faisceau. Les taches de flou sont plus petites : une plus grande plage de distances reste nette.",
    surLaCopie: "En fermant à f/8, la pupille d'entrée diminue : les faisceaux sont plus étroits.\nLes taches de flou des objets hors du plan de mise au point sont plus petites : la profondeur de champ augmente.",
  "indice": "Un faisceau plus étroit donne-t-il une tache de flou plus grande ou plus petite ?",
  "erreurs": {
    "1": { "type": "notion", "message": "C'est l'inverse : un faisceau plus étroit donne des taches de flou plus petites, donc plus de distances paraissent nettes." }
  }
},
{
  "id": "U43-202", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille divergente a une focale image f' = −100 mm. Un objet réel est à 100 mm devant elle. Où se forme l'image (OA', en mm) ?",
  "reponse": { "valeur": -50, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [50, -100, -25],
  "explication": "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|−100]] + [[1|−100]] = [[−2|100]]\nOA' = −50 mm : l'image est virtuelle, à 50 mm avant la lentille.",
    surLaCopie: "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|−100]] + [[1|−100]] = [[−2|100]]\nOA' = −50 mm : l'image est virtuelle, 50 mm avant la lentille.",
  "indice": "Un objet réel est avant la lentille : OA est négatif. f' l'est aussi ici.",
  "erreurs": [
    { "valeur": 50, "type": "signe", "message": "Une lentille divergente donne d'un objet réel une image virtuelle, située avant la lentille : OA' est négatif." }
  ]
},
{
  "id": "U43-203", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "pose",
  "question": "Une lentille mince de focale image 100 mm donne l'image d'un objet AB de 10 mm de haut, placé à 150 mm devant elle. Trouve la position de l'image, le grandissement et la taille de l'image, étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image OA' (en mm)",
      "reponse": { "valeur": 300, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "[[1|OA']] = [[1|f']] + [[1|OA]], avec OA = −150 mm (objet réel, avant la lentille).",
      "ligne": "[[1|OA']] = [[1|100]] − [[1|150]] = [[3|300]] − [[2|300]] = [[1|300]]\nOA' = +300 mm"
    },
    {
      "consigne": "Grandissement γ",
      "reponse": { "valeur": -2, "unite": "", "decimales": 0, "signe": true },
      "aide": "γ = [[OA'|OA]], avec les valeurs algébriques.",
      "ligne": "γ = [[300|−150]] = −2"
    },
    {
      "consigne": "Taille algébrique de l'image A'B' (en mm)",
      "reponse": { "valeur": -20, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "A'B' = γ × AB.",
      "ligne": "A'B' = −2 × 10 = −20 mm"
    }
  ],
  "explication": "L'image est réelle, à 300 mm après la lentille, renversée et deux fois plus grande que l'objet (20 mm de haut).",
    surLaCopie: "[[1|OA']] = [[1|100]] + [[1|−150]] = [[1|300]], donc OA' = +300 mm : image réelle.\nγ = [[OA'|OA]] = [[300|−150]] = −2\nA'B' = γ × AB = −2 × 10 = −20 mm : l'image est renversée, haute de 20 mm."
},
{
  "id": "U43-204", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lunette astronomique afocale a un objectif de focale 500 mm et un oculaire convergent de focale 25 mm. Quelle distance sépare l'objectif de l'oculaire (en mm) ?",
  "reponse": { "valeur": 525, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [475, 500, 550],
  "explication": "Une lunette afocale a le foyer image de l'objectif confondu avec le foyer objet de l'oculaire. Avec deux lentilles convergentes : e = f'ob + f'oc = 500 + 25 = 525 mm.",
    surLaCopie: "Lunette afocale : F'obj = Foc.\ne = f'obj + f'oc = 500 + 25 = 525 mm",
  "indice": "Les deux foyers se confondent : la distance entre les lentilles est la somme des deux focales.",
  "erreurs": [
    { "valeur": 475, "type": "notion", "message": "La différence des focales correspond à une lunette de Galilée, dont l'oculaire est divergent. Ici l'oculaire est convergent." }
  ]
},
{
  "id": "U43-205", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "question": "Une lunette de Galilée a un objectif convergent et un oculaire divergent. Quelle est la particularité de l'image finale ?",
  "choix": [
    "Elle est droite",
    "Elle est renversée",
    "Elle est réelle",
    "Elle est plus petite que l'objet vu à l'œil nu"
  ],
  "bonne": 0,
  "explication": "Dans une lunette de Galilée, le grossissement est positif : l'image est droite. C'est pourquoi on l'utilise en jumelles de théâtre, alors que la lunette astronomique de Képler donne une image renversée.",
  "indice": "Le grossissement d'une lunette de Galilée est positif.",
  "erreurs": {
    "1": { "type": "notion", "message": "L'image renversée est celle de la lunette astronomique, dont l'oculaire est convergent." }
  }
},
{
  "id": "U43-206", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un objectif de microscope a une focale de 8 mm. La préparation est placée à 8,5 mm devant lui. À quelle distance après l'objectif se forme l'image intermédiaire (en mm) ?",
  "reponse": { "valeur": 136, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [-136, 4, 68],
  "explication": "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|8]] − [[1|8,5]] = [[0,5|68]]\nOA' = +136 mm. L'image est réelle, loin après l'objectif.",
    surLaCopie: "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|8]] + [[1|−8,5]] = [[0,5|68]]\nOA' = +136 mm : l'image intermédiaire est réelle, 136 mm après l'objectif.",
  "indice": "Relation de conjugaison avec OA = −8,5 mm. Fais bien attention au signe.",
  "erreurs": [
    { "valeur": -136, "type": "signe", "message": "L'objet est un peu plus loin que le foyer objet : l'image est réelle, donc après l'objectif, avec une distance positive." }
  ]
},
{
  "id": "U43-207", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Pour profiter de toute la lumière qui sort d'une lunette, où faut-il placer la pupille de l'œil ?",
  "choix": ["Sur le cercle oculaire, image de l'objectif donnée par l'oculaire","Sur le foyer objet de l'oculaire, là où se forme l'image intermédiaire","Contre la lentille de l'objectif","Dans le plan de l'image intermédiaire"],
  "bonne": 0,
  "explication": "Tous les faisceaux issus de l'instrument passent par le cercle oculaire, qui est l'image de l'objectif (la pupille) donnée par l'oculaire. L'œil placé à cet endroit reçoit toute la lumière et voit tout le champ.",
  "indice": "Où l'ensemble des faisceaux sortants se resserre-t-il le plus ?"
},
{
  "id": "U43-208", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lunette a un objectif de 80 mm de diamètre et un grossissement de 20. Quel est le diamètre de son cercle oculaire (en mm) ?",
  "reponse": { "valeur": 4, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [60, 8, 2],
  "explication": "Le diamètre du cercle oculaire est celui de l'objectif divisé par le grossissement : [[80|20]] = 4 mm.",
    surLaCopie: "Le cercle oculaire est l'image de l'objectif par l'oculaire.\nd = [[D|G]] = [[80|20]] = 4 mm",
  "indice": "Diamètre du cercle oculaire = diamètre de l'objectif divisé par le grossissement.",
  "erreurs": [
    { "valeur": 1600, "type": "notion", "message": "Tu as multiplié les deux nombres. Le cercle oculaire est plus petit que l'objectif : il faut diviser." }
  ]
},
{
  "id": "U43-209", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Le cercle oculaire d'une lunette mesure 8 mm, la pupille de l'œil de l'utilisateur 3 mm. Que se passe-t-il ?",
  "choix": ["Une partie de la lumière sortant de l'instrument n'entre pas dans l'œil","L'image devient plus nette, car l'œil ne reçoit que les rayons les mieux corrigés","Le champ de l'instrument augmente","Toute la lumière entre dans l'œil"],
  "bonne": 0,
  "explication": "La pupille de l'œil, plus petite que le cercle oculaire, arrête une partie du faisceau : l'œil devient la pupille du système et on perd de la lumière. Il vaut mieux un cercle oculaire plus petit que la pupille de l'œil.",
    surLaCopie: "La pupille de l'œil (3 mm) est plus petite que le cercle oculaire (8 mm) : elle arrête une partie du faisceau sortant.\nL'œil devient la pupille du système : une partie de la lumière est perdue.",
  "indice": "Compare les deux diamètres : lequel laisse passer le moins de lumière ?",
  "erreurs": {
    "3": { "type": "notion", "message": "Le faisceau sortant est plus large que la pupille de l'œil : il ne peut pas entrer en entier." }
  }
},
{
  "id": "U43-210", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "En skiascopie à 1 m, le point neutre est obtenu avec un verre de +1,50 δ. Quelle est la réfraction de l'œil (en δ, au centième) ?",
  "reponse": { "valeur": 0.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [2.5, 1.5, -0.5],
  "explication": "Distance de travail : [[1|d]] = [[1|1]] = 1,00 δ\nR = verre − [[1|d]] = +1,50 − 1,00 = +0,50 δ",
    surLaCopie: "R = verre − [[1|d]] = 1,50 − [[1|1]] = 1,50 − 1,00 = +0,50 δ\nL'œil est hypermétrope de 0,50 δ.",
  "indice": "R = verre au point neutre − [[1|d]], avec d en mètres.",
  "erreurs": [
    { "valeur": 2.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-211", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "difficile",
  "question": "En skiascopie à 1 m avec un faisceau divergent (miroir plan), le reflet se déplace dans le même sens que le skiascope. Que peut-on conclure ?",
  "choix": ["Hypermétropie, emmétropie ou myopie de moins de 1 δ","Myopie de plus de 1 δ, l'œil étant plus myope que la distance de travail","Le point neutre est atteint","L'œil est astigmate"],
  "bonne": 0,
  "explication": "À 1 m, la distance de travail vaut 1 δ. Un mouvement dans le même sens que le skiascope indique que le remotum de l'œil est au-delà de l'examinateur : l'œil est hypermétrope, emmétrope ou myope de moins de 1 δ. Un mouvement en sens inverse indique une myopie de plus de 1 δ.",
    surLaCopie: "Mouvement direct en faisceau divergent : le remotum n'est pas entre l'œil et l'examinateur, placé à 1 m.\n[[1|1]] = 1,00 δ : l'œil est hypermétrope, emmétrope ou myope de moins de 1,00 δ.",
  "indice": "Compare la réfraction de l'œil à la distance de travail, 1 δ à 1 m. Un mouvement inverse annonce une myopie plus forte que cette valeur.",
  "erreurs": {
    "1": { "type": "notion", "message": "Une myopie de plus de 1 δ donne un mouvement en sens inverse du skiascope, pas dans le même sens." }
  }
},
{
  "id": "U43-212", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "En skiascopie à 2 m, le point neutre est obtenu avec un verre de −2,00 δ. Quelle est la réfraction de l'œil (en δ, au centième) ?",
  "reponse": { "valeur": -2.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [-1.5, -4, 0],
  "explication": "Distance de travail : [[1|d]] = [[1|2]] = 0,50 δ\nR = verre − [[1|d]] = −2,00 − 0,50 = −2,50 δ",
    surLaCopie: "R = verre − [[1|d]] = −2,00 − [[1|2]] = −2,00 − 0,50 = −2,50 δ\nL'œil est myope de 2,50 δ.",
  "indice": "R = verre au point neutre − [[1|d]], avec d en mètres.",
  "erreurs": [
    { "valeur": -1.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-213", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "facile",
  "question": "En skiascopie à 50 cm, on examine un œil emmétrope. Quel verre donne le point neutre ?",
  "choix": [
    "Aucun verre",
    "+2,00 δ",
    "−2,00 δ",
    "+0,50 δ"
  ],
  "bonne": 1,
  "explication": "Distance de travail : [[1|0,5]] = 2,00 δ. Pour un œil de réfraction R, le verre du point neutre vaut R + 2,00 δ. Un emmétrope (R = 0) demande donc +2,00 δ.",
    surLaCopie: "Au point neutre : R = verre − [[1|d]], donc verre = R + [[1|d]]\nEmmétrope : verre = 0 + [[1|0,50]] = +2,00 δ",
  "indice": "Verre au point neutre = réfraction + [[1|d]]. Que vaut la réfraction d'un emmétrope ?",
  "erreurs": {
    "0": { "type": "notion", "message": "Un emmétrope ne renvoie pas la lumière vers l'examinateur à 50 cm : il faut un verre qui compense la distance de travail." }
  }
},
{
  "id": "U43-214", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "facile",
  "question": "Au frontofocomètre, pourquoi règle-t-on d'abord l'oculaire sur sa propre vue avant de mesurer un verre ?",
  "choix": ["Pour que la mesure ne dépende pas de la vue de l'opérateur","Pour grossir davantage la mire et la distinguer plus facilement","Pour éclairer le verre plus fortement","Pour changer la longueur d'onde utilisée"],
  "bonne": 0,
  "explication": "Sans ce réglage, l'opérateur compenserait sans le savoir en accommodant, ou n'accommoderait pas assez : la puissance lue serait fausse. Réglé, l'oculaire est conjugué avec le plan où la mire doit être vue nette.",
    surLaCopie: "Sans réglage, l'opérateur compense sa propre amétropie avec la molette ou accommode : la puissance lue est fausse.\nJe règle d'abord l'oculaire pour voir le réticule net : la mesure ne dépend plus de ma vue.",
  "indice": "Que se passe-t-il sur la mesure si l'opérateur accommode ou est amétrope ?"
},
{
  "id": "U43-215", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Au frontofocomètre, un verre de −3,00 δ est décentré de 6 mm verticalement. Quel effet prismatique vertical mesure-t-on (en Δ, au dixième) ?",
  "reponse": { "valeur": 1.8, "unite": "Δ", "decimales": 1, "signe": false },
  "fausses": [18, 0.5, 2],
  "explication": "Règle de Prentice : P = c × ∣D∣ avec c en cm.\nP = 0,6 × 3,00 = 1,8 Δ",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,6 × 3,00 = 1,8 Δ",
  "indice": "Convertis 6 mm en cm, puis multiplie par la valeur absolue de la puissance.",
  "erreurs": [
    { "valeur": 18, "type": "unite", "message": "Tu as multiplié par 6 mm. Il faut convertir le décentrement en centimètres : 0,6 cm." }
  ]
},
{
  "id": "U43-216", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "question": "Un verre est noté +2,00 (−1,50) à 90°. Quelles sont ses deux puissances principales ?",
  "choix": [
    "+2,00 δ et +3,50 δ",
    "+2,00 δ et +0,50 δ",
    "+0,50 δ et −1,50 δ",
    "+2,00 δ et −1,50 δ"
  ],
  "bonne": 1,
  "explication": "La sphère (+2,00 δ) est la puissance du méridien situé selon l'axe du cylindre (90°). Le méridien perpendiculaire a la puissance sphère + cylindre : +2,00 + (−1,50) = +0,50 δ.",
    surLaCopie: "Méridien 90° (l'axe) : D = S = +2,00 δ\nMéridien 180° : D = S + C = 2,00 + (−1,50) = +0,50 δ",
  "indice": "Une puissance est la sphère seule, l'autre est sphère + cylindre. Fais attention au signe du cylindre.",
  "erreurs": {
    "0": { "type": "signe", "message": "Le cylindre est négatif : il retranche de la sphère. Il ne s'ajoute pas." },
    "3": { "type": "notion", "message": "−1,50 est le cylindre seul. La puissance du second méridien est sphère + cylindre." }
  }
},
{
  "id": "U43-217", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "question": "Dans une chaîne des conjugués, la lumière allant de gauche à droite, quel est le signe de la distance algébrique OA d'un objet réel placé devant une lentille ?",
  "choix": [
    "Négatif",
    "Positif",
    "Nul",
    "Cela dépend de la lentille"
  ],
  "bonne": 0,
  "explication": "On compte positif dans le sens de la lumière. Un objet réel est avant la lentille, à contre-sens de la lumière : OA est négatif. Un objet virtuel est après la lentille : OA est positif.",
  "indice": "Un objet réel est du côté d'où vient la lumière. Dans quel sens compte-t-on positivement ?",
  "erreurs": {
    "1": { "type": "signe", "message": "Positif signifie dans le sens de la lumière. Un objet réel est avant la lentille, donc de l'autre côté." }
  }
},
{
  "id": "U43-218", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "facile",
  "question": "Combien de degrés de liberté (mouvements relatifs possibles) une liaison glissière laisse-t-elle entre deux pièces ?",
  "choix": ["Un", "Deux", "Trois", "Six"],
  "bonne": 0,
  "explication": "Une glissière n'autorise qu'une seule translation, suivant son axe. Il n'y a aucune rotation : un seul degré de liberté.",
  "indice": "Compte les mouvements que la glissière laisse libres, rotations comprises."
},
{
  "id": "U43-219", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "moyen",
  "question": "Combien de degrés de liberté une liaison pivot glissant laisse-t-elle entre deux pièces ?",
  "choix": ["Un", "Deux", "Trois", "Aucun"],
  "bonne": 1,
  "explication": "Un pivot glissant autorise une rotation autour de son axe et une translation le long du même axe, indépendantes l'une de l'autre : deux degrés de liberté.",
  "indice": "Compte séparément la rotation possible et la translation possible."
},
{
  "id": "U43-220", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "moyen",
  "question": "Une liaison hélicoïdale (vis dans un écrou) laisse un seul degré de liberté. Pourquoi, alors que la vis tourne ET avance ?",
  "choix": ["La rotation et la translation sont liées entre elles par le pas","La vis ne peut que tourner sur place, elle n'avance pas dans l'écrou","La vis ne peut que glisser, elle ne tourne pas","Le pas supprime la rotation de l'écrou"],
  "bonne": 0,
  "explication": "Pour la vis, un tour correspond toujours à une avance égale au pas. On ne peut pas choisir la rotation et la translation séparément : il ne reste qu'un seul mouvement indépendant.",
    surLaCopie: "La vis tourne et avance, mais un tour correspond toujours à une avance d'un pas.\nLes deux mouvements sont liés : un seul est indépendant, la liaison hélicoïdale a 1 degré de liberté.",
  "indice": "Peut-on faire avancer la vis sans qu'elle tourne, avec un écrou fixe ?"
},
{
  "id": "U43-221", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "difficile",
  "question": "Une bille repose sur un plan (liaison ponctuelle). Combien de degrés de liberté a-t-elle par rapport au plan ?",
  "choix": ["Cinq", "Trois", "Un", "Six"],
  "bonne": 0,
  "explication": "La bille peut glisser dans deux directions du plan (deux translations) et tourner autour de trois axes (trois rotations). Elle ne peut pas traverser le plan : cinq degrés de liberté.",
  "indice": "Un seul mouvement est supprimé : celui qui enfoncerait la bille dans le plan."
},
{
  "id": "U43-222", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "facile",
  "question": "Une bague de zoom tourne autour de l'axe optique Z sans se déplacer par rapport au tube. Quelle est la liaison ?",
  "choix": ["Pivot d'axe Z", "Glissière d'axe Z", "Hélicoïdale d'axe Z", "Encastrement"],
  "bonne": 0,
  "explication": "La bague ne fait que tourner autour de Z : c'est une liaison pivot d'axe Z.",
    surLaCopie: "Mouvements possibles de la bague par rapport au tube : une rotation autour de Z, aucune translation.\nC'est une liaison pivot d'axe Z (1 degré de liberté).",
  "indice": "La bague tourne seulement. Quel mouvement est permis ?",
  "erreurs": {
    "2": { "type": "notion", "message": "Une liaison hélicoïdale ferait aussi avancer la bague le long de l'axe à chaque tour. Ici elle ne se déplace pas." }
  }
},
{
  "id": "U43-223", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un système vis-écrou a un pas de 0,75 mm. De combien l'écrou avance-t-il après 8 tours de vis (en mm) ?",
  "reponse": { "valeur": 6, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [11, 9, 8],
  "explication": "Avance = nombre de tours × pas = 8 × 0,75 = 6 mm.",
    surLaCopie: "Système vis-écrou : un tour fait avancer d'un pas.\nDéplacement = N × pas = 8 × 0,75 = 6 mm",
  "indice": "À chaque tour, l'écrou avance d'un pas.",
  "erreurs": [
    { "valeur": 10.7, "type": "notion", "message": "Tu as divisé le nombre de tours par le pas. Il faut les multiplier." }
  ]
},
{
  "id": "U43-224", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une bague de mise au point a un pas de 0,8 mm. Combien de tours faut-il pour déplacer un tube de 6 mm (au dixième) ?",
  "reponse": { "valeur": 7.5, "unite": "tours", "decimales": 1, "signe": false },
  "fausses": [4.8, 6.8, 5.2],
  "explication": "Nombre de tours = [[déplacement|pas]] = [[6|0,8]] = 7,5 tours.",
    surLaCopie: "Un tour fait avancer d'un pas.\nN = [[course|pas]] = [[6|0,8]] = 7,5 tours",
  "indice": "Divise le déplacement par le pas.",
  "erreurs": [
    { "valeur": 4.8, "type": "notion", "message": "Tu as multiplié le déplacement par le pas. Il faut le diviser." }
  ]
},
{
  "id": "U43-225", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "facile",
  "question": "Quel système transforme la rotation continue d'un arbre en une translation alternative d'un poussoir, selon un profil ?",
  "choix": ["Came et poussoir", "Vis-écrou", "Engrenage", "Poulie-courroie"],
  "bonne": 0,
  "explication": "Une came tourne avec l'arbre, et son profil pousse un poussoir qui monte puis redescend : la rotation devient une translation alternative.",
  "indice": "Un profil non circulaire pousse une pièce à chaque tour. Quel est le nom de cette pièce ?"
},
{
  "id": "U43-226", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un pignon de 20 dents engrène sur une roue de 80 dents. Combien de tours fait la roue quand le pignon en fait 10 (au dixième) ?",
  "reponse": { "valeur": 2.5, "unite": "tours", "decimales": 1, "signe": false },
  "fausses": [40, 4, 8],
  "explication": "Les dents défilent à la même vitesse : 10 tours × 20 dents = 200 dents, soit [[200|80]] = 2,5 tours de roue. La grande roue tourne plus lentement.",
    surLaCopie: "Le même nombre de dents défile sur les deux roues : N₁ × Z₁ = N₂ × Z₂\nN₂ = [[10 × 20|80]] = 2,5 tours : la grande roue tourne moins vite.",
  "indice": "Compte le nombre de dents qui passent, puis divise par le nombre de dents de la roue.",
  "erreurs": [
    { "valeur": 40, "type": "notion", "message": "Tu as inversé le rapport. La roue, qui a plus de dents, tourne moins que le pignon." }
  ]
},
{
  "id": "U43-227", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un myope a une réfraction de −3,00 δ. À quelle distance devant son œil se trouve son remotum (en cm, au cm près) ?",
  "reponse": { "valeur": 33, "unite": "cm", "decimales": 0, "signe": false, "tolerance": 0.5 },
  "fausses": [30, 67, 300],
  "explication": "Remotum = [[1|R]] = [[1|3,00]] ≈ 0,333 m ≈ 33 cm devant l'œil.",
    surLaCopie: "HR = [[1|R]] = [[1|−3,00]] ≈ −0,33 m\nLe remotum est à 33 cm devant l'œil.",
  "indice": "Distance du remotum = [[1|R]] en mètres, puis convertis en cm.",
  "erreurs": [
    { "valeur": 0.33, "type": "unite", "message": "0,33 est en mètres. Convertis en centimètres." }
  ]
},
{
  "id": "U43-228", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Oculaire de focale 40 mm, l'œil restant à son foyer image. On le règle pour un myope de −2,50 δ, désaccommodé. De combien déplace-t-on l'oculaire par rapport au réglage emmétrope (en mm, au dixième) ?",
  "reponse": { "valeur": 4, "unite": "mm", "decimales": 1, "signe": false },
  "fausses": [16, 2, 8],
  "explication": "Déplacement = f'² × ∣R∣ = 0,040² × 2,50 = 0,004 m = 4,0 mm.\nPour un myope, on rapproche l'oculaire de l'image intermédiaire.",
    surLaCopie: "HR = [[1|−2,50]] = −0,40 m = −400 mm. L'œil est en F'oc : F'ocA' = −400 mm.\nNewton : FocA₁ = [[−f'²|F'ocA']] = [[−1 600|−400]] = +4,0 mm\nOn rapproche l'oculaire de l'image intermédiaire de 4,0 mm.",
  "indice": "Déplacement = f'² × ∣R∣ avec f' en mètres, puis convertis en mm.",
  "erreurs": [
    { "valeur": 4000, "type": "unite", "message": "Tu as gardé f' en millimètres : f'² est alors en mm². Convertis f' en mètres avant de calculer." }
  ]
},
{
  "id": "U43-229", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "facile",
  "question": "Un myope de −5,00 δ, sans lunettes et sans accommoder, regarde dans un instrument. Où doit se trouver l'image finale pour qu'il la voie nette ?",
  "choix": ["À 20 cm devant son œil", "À l'infini", "À 5 cm devant son œil", "À 5 m devant son œil"],
  "bonne": 0,
  "explication": "L'image finale doit être à son remotum : [[1|5,00]] = 0,20 m = 20 cm devant l'œil.",
    surLaCopie: "Sans accommoder, l'œil voit net à son remotum.\nHR = [[1|R]] = [[1|−5,00]] = −0,20 m : l'image finale doit être à 20 cm devant l'œil.",
  "indice": "Pour voir sans accommoder, l'image est à son remotum, à [[1|R]] de l'œil."
},
{
  "id": "U43-230", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "pose",
  "question": "Un oculaire de focale 25 mm est réglé pour un hypermétrope de +4,00 δ désaccommodé, l'œil restant à son foyer image. Le pas de la bague de réglage est de 0,5 mm. Trouve le déplacement de l'oculaire et le nombre de tours de bague, étape par étape.",
  "etapes": [
    {
      "consigne": "Déplacement de l'oculaire (en mm, au dixième)",
      "reponse": { "valeur": 2.5, "unite": "mm", "decimales": 1, "signe": false },
      "aide": "Déplacement = f'² × R, avec f' en mètres. Convertis le résultat en mm.",
      "ligne": "0,025² × 4,00 = 0,0025 m = 2,5 mm"
    },
    {
      "consigne": "Nombre de tours de bague",
      "reponse": { "valeur": 5, "unite": "tours", "decimales": 0, "signe": false },
      "aide": "Nombre de tours = déplacement divisé par le pas.",
      "ligne": "[[2,5|0,5]] = 5 tours"
    }
  ],
  "explication": "Il faut éloigner l'oculaire de l'image intermédiaire de 2,5 mm, soit 5 tours de bague au pas de 0,5 mm.",
    surLaCopie: "HR = [[1|4,00]] = +0,25 m = +250 mm. L'œil est en F'oc : F'ocA' = +250 mm.\nNewton : FocA₁ = [[−625|250]] = −2,5 mm : on éloigne l'oculaire de l'image intermédiaire de 2,5 mm.\nN = [[course|pas]] = [[2,5|0,5]] = 5 tours"
},
{
  "id": "U43-231", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une lentille mince a une distance focale image de −250 mm. Quelle est sa vergence (en δ) ?",
  "reponse": { "valeur": -4, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [4, -2.5, -0.25],
  "explication": "D = [[1|f']] = [[1|−0,250]] = −4,00 δ. La lentille est divergente.",
    surLaCopie: "D = [[1|f']], avec f' en mètres : D = [[1|−0,250]] = −4,00 δ\nD est négative : la lentille est divergente.",
  "indice": "Convertis f' en mètres, puis prends l'inverse. Le signe de f' donne celui de D.",
  "erreurs": [
    { "valeur": 4, "type": "signe", "message": "Une focale image négative donne une vergence négative : la lentille est divergente." }
  ]
},
{
  "id": "U43-232", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille plan-convexe d'indice 1,6 a une face courbe de rayon 20 cm (l'autre est plane). Quelle est sa vergence (en δ, au centième) ?",
  "reponse": { "valeur": 3, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [8, -3, 0.12],
  "explication": "D = [[n − 1|R]] = [[0,6|0,20]] = +3,00 δ, avec R en mètres.",
    surLaCopie: "La face plane a une vergence nulle. Pour la face courbe, R en mètres :\nD = [[n − 1|R]] = [[0,6|0,20]] = +3,00 δ",
  "indice": "D = [[n − 1|R]] pour une face courbe et une face plane, R en mètres.",
  "erreurs": [
    { "valeur": 0.03, "type": "unite", "message": "Tu as laissé R en centimètres. Il faut le convertir en mètres." }
  ]
},
{
  "id": "U43-233", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "difficile",
  "question": "Deux lentilles minces de +10,00 δ chacune sont séparées de 5 cm. Quelle est la vergence du système ?",
  "choix": ["+15,00 δ", "+20,00 δ", "+25,00 δ", "+5,00 δ"],
  "bonne": 0,
  "explication": "Formule de Gullstrand : D = D₁ + D₂ − e × D₁ × D₂ avec e en mètres.\nD = 10 + 10 − 0,05 × 10 × 10 = 20 − 5 = +15,00 δ.",
    surLaCopie: "Gullstrand, avec e en mètres : D = D₁ + D₂ − e × D₁ × D₂\nD = 10 + 10 − 0,05 × 10 × 10 = +15,00 δ",
  "indice": "Quand les lentilles ne sont pas accolées, l'écart e réduit la vergence totale.",
  "erreurs": {
    "1": { "type": "notion", "message": "Cette somme vaut pour des lentilles accolées. Ici l'écart de 5 cm diminue la vergence totale." }
  }
},
{
  "id": "U43-234", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "question": "Entre les deux focales d'un œil astigmate, la tache de diffusion est un cercle de taille minimale. Comment l'appelle-t-on ?",
  "choix": ["Le cercle de moindre diffusion","Le cercle oculaire de la lunette","Le remotum de l'œil astigmate","Le punctum proximum de l'œil"],
  "bonne": 0,
  "explication": "Entre les deux focales, la section du faisceau devient un cercle, le plus petit possible : le cercle de moindre diffusion. C'est là que l'image est la moins floue.",
  "indice": "La tache la moins étalée est un cercle. Cherche son nom parmi les termes sur la diffusion."
},
{
  "id": "U43-235", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Les deux méridiens d'un œil ont pour réfractions −1,00 δ et −3,50 δ. Quel est son astigmatisme (écart entre les deux, en δ, au centième) ?",
  "reponse": { "valeur": 2.5, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [4.5, 2.25, 3.5],
  "explication": "Astigmatisme = écart des deux réfractions : 3,50 − 1,00 = 2,50 δ.",
    surLaCopie: "Astigmatisme = ∣R₁ − R₂∣ = ∣−1,00 − (−3,50)∣ = 2,50 δ",
  "indice": "Soustrais les deux réfractions et garde la valeur positive.",
  "erreurs": [
    { "valeur": 4.5, "type": "notion", "message": "Tu as additionné les deux valeurs. L'astigmatisme est la différence entre les deux méridiens." }
  ]
},
{
  "id": "U43-236", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un télescope a une focale de 1 200 mm et un oculaire de 10 mm. On ajoute une lentille de Barlow qui double la focale. Quel est le grossissement final ?",
  "reponse": { "valeur": 240, "unite": "", "decimales": 0, "signe": false },
  "fausses": [120, 60, 480],
  "explication": "La focale devient 2 × 1 200 = 2 400 mm. G = [[2 400|10]] = 240.",
    surLaCopie: "Avec la Barlow : f' = 2 × 1 200 = 2 400 mm\n∣G∣ = [[f'|f'oc]] = [[2 400|10]] = 240",
  "indice": "Le Barlow double la focale du télescope. Calcule G avec la nouvelle focale.",
  "erreurs": [
    { "valeur": 120, "type": "notion", "message": "120 est le grossissement sans Barlow. La lentille double la focale, donc le grossissement." }
  ]
},
{
  "id": "U43-237", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un objectif photo de focale 200 mm est ouvert à f/4. Quel est le diamètre de sa pupille d'entrée (en mm) ?",
  "reponse": { "valeur": 50, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [25, 100, 75],
  "explication": "N = [[f'|d]], donc d = [[f'|N]] = [[200|4]] = 50 mm.",
    surLaCopie: "N = [[f'|d]], donc d = [[f'|N]] = [[200|4]] = 50 mm",
  "indice": "Diamètre de la pupille = focale divisée par le nombre d'ouverture.",
  "erreurs": [
    { "valeur": 800, "type": "notion", "message": "Tu as multiplié la focale par le nombre d'ouverture. Le diamètre s'obtient en divisant." }
  ]
},
{
  "id": "U43-238", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Quand la lucarne n'est pas dans un plan conjugué de l'objet, que devient le bord du champ ?",
  "choix": ["Il est dégradé : un champ de contour apparaît","Il est parfaitement net, comme dans un plan conjugué de l'objet","Le champ disparaît","Le champ devient infini"],
  "bonne": 0,
  "explication": "Si la lucarne n'est pas dans un plan conjugué de l'objet, elle coupe progressivement les faisceaux : l'éclairement diminue peu à peu entre le champ de pleine lumière et le champ total, ce qui donne un bord dégradé.",
  "indice": "Un diaphragme situé dans un plan image coupe net. S'il en est éloigné, comment coupe-t-il les faisceaux ?"
},
{
  "id": "U43-239", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Une lunette afocale a un grossissement de 10. Le demi-champ côté objet est de 4,5°. Quel est le demi-champ côté image, vu par l'œil (en °, au dixième) ?",
  "reponse": { "valeur": 38.2, "unite": "°", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [45, 51.7, 19.1],
  "explication": "Pour une lunette afocale : tan θ' = G × tan θ.\ntan θ' = 10 × tan 4,5° = 10 × 0,0787 = 0,787\nθ' = arctan(0,787) ≈ 38,2°",
    surLaCopie: "Lunette afocale : tan θ' = G × tan θ\ntan θ' = 10 × tan 4,5° ≈ 0,787\nθ' = arctan(0,787) ≈ 38,2°",
  "indice": "G relie les tangentes des angles : tan θ' = G × tan θ.",
  "erreurs": [
    { "valeur": 45, "type": "notion", "message": "Tu as multiplié les angles. Le grossissement s'applique aux tangentes des angles." }
  ]
},
{
  "id": "U43-240", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Deux lentilles minces : L₁ (f'₁ = 50 mm) puis L₂ (f'₂ = 100 mm) placée 200 mm après L₁. Un objet est à l'infini sur l'axe. Où se forme l'image finale (O₂A', en mm) ?",
  "reponse": { "valeur": 300, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [-300, 60, 230],
  "explication": "L'objet est à l'infini : son image par L₁ est au foyer image, O₁A₁ = +50 mm.\nPour L₂ : O₂A₁ = 50 − 200 = −150 mm (objet réel).\n[[1|O₂A']] = [[1|100]] + [[1|−150]] = [[3|300]] − [[2|300]] = [[1|300]]\nO₂A' = +300 mm.",
    surLaCopie: "Objet à l'infini : A₁ = F'₁, donc O₁A₁ = +50 mm et O₂A₁ = 50 − 200 = −150 mm.\n[[1|O₂A']] = [[1|100]] + [[1|−150]] = [[1|300]]\nO₂A' = +300 mm : image réelle, 300 mm après L₂.",
  "indice": "Image par L₁ au foyer image, puis position de cette image par rapport à L₂ : c'est le nouvel objet.",
  "erreurs": [
    { "valeur": -300, "type": "signe", "message": "L'image finale est réelle, après L₂ : sa position est positive." }
  ]
},
{
  "id": "U43-241", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "question": "Où se forme l'image d'un objet situé à l'infini, donnée par une lentille mince convergente ?",
  "choix": ["Dans le plan focal image", "Dans le plan focal objet", "Sur la lentille", "À l'infini"],
  "bonne": 0,
  "explication": "Les rayons issus d'un objet à l'infini arrivent parallèles entre eux. Ils convergent dans le plan focal image de la lentille.",
  "indice": "Des rayons parallèles convergent là où se trouve le foyer image."
},
{
  "id": "U43-242", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une lentille de focale image 40 mm donne l'image d'un objet situé à 60 mm devant elle. Quel est le grandissement γ ?",
  "reponse": { "valeur": -2, "unite": "", "decimales": 0, "signe": true },
  "fausses": [2, -3, -1],
  "explication": "[[1|OA']] = [[1|40]] − [[1|60]] = [[1|120]], donc OA' = +120 mm.\nγ = [[OA'|OA]] = [[120|−60]] = −2. L'image est renversée et deux fois plus grande.",
    surLaCopie: "[[1|OA']] = [[1|40]] + [[1|−60]] = [[1|120]], donc OA' = +120 mm\nγ = [[OA'|OA]] = [[120|−60]] = −2\nL'image est renversée et deux fois plus grande que l'objet.",
  "indice": "Trouve d'abord OA', puis γ = [[OA'|OA]] avec OA = −60 mm.",
  "erreurs": [
    { "valeur": 2, "type": "signe", "message": "L'image réelle d'un objet réel est renversée : le grandissement est négatif." }
  ]
},
{
  "id": "U43-243", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "question": "Un projecteur forme sur un écran éloigné une image nette de la diapositive. Où est la diapositive par rapport à l'objectif ?",
  "choix": ["Un peu plus loin que le foyer objet","Au foyer image","Entre le foyer objet et la lentille","À l'infini, très loin de l'objectif du projecteur"],
  "bonne": 0,
  "explication": "Pour avoir une image réelle et lointaine, l'objet doit être juste au-delà du foyer objet : plus il s'en approche, plus l'image s'éloigne. Entre le foyer et la lentille, l'image serait virtuelle et ne pourrait pas se former sur un écran.",
    surLaCopie: "L'image doit être réelle, pour se former sur l'écran, et éloignée.\nL'objet doit donc être avant le foyer objet F, tout près de lui : la diapositive est un peu plus loin de l'objectif que F.",
  "indice": "Image réelle et lointaine : l'objet est presque, mais pas tout à fait, au foyer objet.",
  "erreurs": {
    "2": { "type": "notion", "message": "Entre le foyer et la lentille, l'image est virtuelle : on ne peut pas la projeter sur un écran." }
  }
},
{
  "id": "U43-244", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un projecteur a un objectif de focale 100 mm. L'écran est à 5 m de l'objectif. À quelle distance de l'objectif doit-on placer la diapositive (en mm, au dixième) ?",
  "reponse": { "valeur": 102, "unite": "mm", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [100, 98, 105],
  "explication": "[[1|OA]] = [[1|OA']] − [[1|f']] = [[1|5 000]] − [[1|100]] (en mm) = −[[49|5 000]]\nOA ≈ −102,0 mm : la diapositive est à 102,0 mm devant l'objectif, un peu plus loin que le foyer objet (100 mm).",
    surLaCopie: "OA' = +5 000 mm. [[1|OA]] = [[1|OA']] − [[1|f']] = [[1|5 000]] − [[1|100]] = [[−49|5 000]]\nOA ≈ −102,0 mm : la diapositive est à 102,0 mm devant l'objectif.",
  "indice": "Relation de conjugaison avec OA' = +5 000 mm. Garde les mm partout.",
  "erreurs": [
    { "valeur": 100, "type": "notion", "message": "100 mm est la focale : à cette distance, l'image serait à l'infini. La diapositive est un peu plus loin." }
  ]
},
{
  "id": "U43-245", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "pose",
  "question": "Un objectif de microscope de focale 10 mm est placé à 10,5 mm d'un objet de 0,1 mm de haut. Trouve la position de l'image intermédiaire, le grandissement, puis la taille de l'image intermédiaire, étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image intermédiaire O₁A₁ (en mm)",
      "reponse": { "valeur": 210, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "[[1|O₁A₁]] = [[1|f']] + [[1|OA]], avec OA = −10,5 mm.",
      "ligne": "[[1|O₁A₁]] = [[1|10]] − [[1|10,5]] = [[0,5|105]]\nO₁A₁ = +210 mm"
    },
    {
      "consigne": "Grandissement γ₁",
      "reponse": { "valeur": -20, "unite": "", "decimales": 0, "signe": true },
      "aide": "γ₁ = [[O₁A₁|OA]].",
      "ligne": "γ₁ = [[210|−10,5]] = −20"
    },
    {
      "consigne": "Taille algébrique de l'image intermédiaire (en mm)",
      "reponse": { "valeur": -2, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "A₁B₁ = γ₁ × AB, avec AB = 0,1 mm.",
      "ligne": "A₁B₁ = −20 × 0,1 = −2 mm"
    }
  ],
  "explication": "L'image intermédiaire est réelle, renversée, vingt fois plus grande que l'objet : 2 mm de haut, à 210 mm après l'objectif.",
    surLaCopie: "[[1|O₁A₁]] = [[1|10]] + [[1|−10,5]] = [[0,5|105]], donc O₁A₁ = +210 mm\nγ₁ = [[210|−10,5]] = −20\nA₁B₁ = −20 × 0,1 = −2 mm : image réelle, renversée, haute de 2 mm."
},
{
  "id": "U43-246", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "En skiascopie à 40 cm, le point neutre est obtenu avec un verre de +4,00 δ. Quelle est la réfraction de l'œil (en δ, au centième) ?",
  "reponse": { "valeur": 1.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [6.5, 3.6, -1.5],
  "explication": "Distance de travail : [[1|d]] = [[1|0,4]] = 2,50 δ\nR = verre − [[1|d]] = 4,00 − 2,50 = +1,50 δ",
    surLaCopie: "R = verre − [[1|d]] = 4,00 − [[1|0,40]] = 4,00 − 2,50 = +1,50 δ\nL'œil est hypermétrope de 1,50 δ.",
  "indice": "R = verre au point neutre − [[1|d]], avec d en mètres.",
  "erreurs": [
    { "valeur": 6.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-247", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "question": "En skiascopie avec un faisceau divergent (miroir plan), le reflet se déplace en sens inverse du skiascope. Que fait-on pour atteindre le point neutre ?",
  "choix": [
    "On ajoute des verres divergents",
    "On ajoute des verres convergents",
    "On éloigne l'examinateur sans changer de verre",
    "On ferme le diaphragme"
  ],
  "bonne": 0,
  "explication": "Le mouvement inverse indique que l'œil est plus myope que la distance de travail ne le compense. On ajoute donc des verres divergents jusqu'à ce que le mouvement s'arrête.",
    surLaCopie: "Mouvement inverse en faisceau divergent : le remotum est entre l'œil et l'examinateur.\nIl faut le repousser jusqu'à l'examinateur : j'ajoute des verres divergents, jusqu'à la disparition du mouvement.",
  "indice": "Le mouvement inverse annonce une myopie : quel type de verre neutralise une myopie ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Des verres convergents conviennent pour un mouvement dans le même sens que le skiascope, pas pour un mouvement inverse." }
  }
},
{
  "id": "U43-248", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un œil de réfraction −2,00 δ est examiné en skiascopie à 1 m. Quel verre donne le point neutre (en δ, au centième) ?",
  "reponse": { "valeur": -1, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [-2, -3, 1],
  "explication": "Verre au point neutre = R + [[1|d]] = −2,00 + [[1|1]] = −2,00 + 1,00 = −1,00 δ.",
    surLaCopie: "Au point neutre : verre = R + [[1|d]] = −2,00 + [[1|1]] = −1,00 δ",
  "indice": "Verre au point neutre = réfraction de l'œil + distance de travail en dioptries.",
  "erreurs": [
    { "valeur": -2, "type": "notion", "message": "Tu as oublié que le verre du point neutre dépend aussi de la distance de travail." }
  ]
},
{
  "id": "U43-249", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "facile",
  "question": "À quelle puissance (en dioptries) correspond une distance de travail de 50 cm en skiascopie ?",
  "choix": ["2,00 δ", "0,50 δ", "5,00 δ", "1,00 δ"],
  "bonne": 0,
  "explication": "[[1|d]] = [[1|0,5]] = 2,00 δ, avec d en mètres.",
  "indice": "La distance de travail en dioptries est l'inverse de la distance en mètres.",
  "erreurs": {
    "1": { "type": "unite", "message": "0,50 est la distance en mètres, pas son inverse." }
  }
},
{
  "id": "U43-250", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Au frontofocomètre, le centre optique d'un verre de +6,00 δ est à 2 mm du point de mesure. Quel effet prismatique mesure-t-on (en Δ, au dixième) ?",
  "reponse": { "valeur": 1.2, "unite": "Δ", "decimales": 1, "signe": false },
  "fausses": [12, 3, 0.3],
  "explication": "Règle de Prentice : P = c × D avec c en cm.\nP = 0,2 × 6,00 = 1,2 Δ",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,2 × 6,00 = 1,2 Δ",
  "indice": "Convertis 2 mm en cm, puis multiplie par la puissance.",
  "erreurs": [
    { "valeur": 12, "type": "unite", "message": "Tu as multiplié par 2 mm. Convertis le décentrement en centimètres." }
  ]
},
{
  "id": "U43-251", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un verre de −4,00 δ doit produire un effet prismatique de 2,0 Δ. De combien faut-il le décentrer (en mm) ?",
  "reponse": { "valeur": 5, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [2, 8, 50],
  "explication": "c = [[P|∣D∣]] = [[2,0|4,00]] = 0,5 cm = 5 mm",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣, donc c = [[P|∣D∣]] = [[2,0|4,00]] = 0,5 cm\nIl faut décentrer le verre de 5 mm.",
  "indice": "c (cm) = [[P|∣D∣]], puis convertis en mm.",
  "erreurs": [
    { "valeur": 0.5, "type": "unite", "message": "0,5 est en centimètres. Convertis en millimètres." }
  ]
},
{
  "id": "U43-252", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "difficile",
  "question": "Au frontofocomètre, quelle face du verre pose-t-on contre l'appui, et que mesure-t-on ?",
  "choix": ["La face arrière : on mesure la puissance frontale image","La face avant : on mesure la puissance frontale objet du verre","La face avant : on mesure la puissance frontale image du verre","Peu importe la face : la mesure est la même"],
  "bonne": 0,
  "explication": "Le verre est posé par sa face arrière (côté œil) contre l'appui. On mesure alors la puissance frontale image, qui est celle qui compte pour le porteur.",
  "indice": "La mesure se rapporte à la face tournée vers l'œil du porteur."
},
{
  "id": "U43-253", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "question": "Au frontofocomètre, la mire d'un verre cylindrique n'est nette que pour deux positions différentes de la molette. Pourquoi ?",
  "choix": ["Chaque méridien principal a sa propre puissance","Le verre est mal centré sur le support du frontofocomètre","La lumière n'est pas assez intense","L'oculaire est mal réglé"],
  "bonne": 0,
  "explication": "Un verre cylindrique a deux puissances principales différentes. Il faut deux réglages pour rendre nettes les lignes de la mire dans chacune des deux directions : leur différence donne le cylindre.",
    surLaCopie: "Le verre a deux méridiens principaux, de puissances différentes : chacun demande son propre réglage de la molette.\nDans chaque réglage, une seule direction de la mire est nette. La différence entre les deux lectures est le cylindre.",
  "indice": "Un verre cylindrique n'a pas la même puissance dans toutes les directions."
},
{
  "id": "U43-254", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Où se trouve le diaphragme de champ d'un oculaire de microscope ?",
  "choix": ["Dans le plan de l'image intermédiaire, au foyer objet de l'oculaire","Contre l'objectif, au plus près de la préparation, pour limiter le champ de vision","Au foyer image de l'oculaire","Sur l'œil de l'utilisateur"],
  "bonne": 0,
  "explication": "Le diaphragme de champ est placé là où se forme l'image intermédiaire, au foyer objet de l'oculaire. Il découpe un bord net dans l'image que l'œil voit.",
  "indice": "Un diaphragme de champ se place dans un plan image."
},
{
  "id": "U43-255", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Dans l'espace d'étude, une lucarne de 18 mm de diamètre est à 120 mm du centre de la pupille. Quel est le demi-champ angulaire (en °, au dixième) ?",
  "reponse": { "valeur": 4.3, "unite": "°", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [8.5, 2.1, 6.4],
  "explication": "tan θ = [[9|120]] = 0,075 (rayon de la lucarne sur la distance).\nθ = arctan(0,075) ≈ 4,3°",
    surLaCopie: "Rayon de la lucarne : [[18|2]] = 9 mm\ntan θ = [[9|120]] = 0,075, donc θ = arctan(0,075) ≈ 4,3°",
  "indice": "Rayon de la lucarne divisé par la distance donne la tangente du demi-champ.",
  "erreurs": [
    { "valeur": 0.075, "type": "notion", "message": "0,075 est la tangente de l'angle. Il reste à retrouver l'angle avec la touche arctan." }
  ]
},
{
  "id": "U43-256", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Comment obtient-on la pupille d'entrée d'un instrument ?",
  "choix": ["L'image du diaphragme d'ouverture par la partie du système qui le précède","C'est le diaphragme le plus proche de l'objet, quelle que soit sa taille réelle","C'est l'image de la lucarne dans l'espace image","C'est toujours le bord de la première lentille"],
  "bonne": 0,
  "explication": "On ramène chaque diaphragme dans l'espace objet à travers ce qui le précède. Celui dont l'image limite le plus le faisceau issu de l'axe est le diaphragme d'ouverture, et son image est la pupille d'entrée.",
  "indice": "La pupille est une image : image de quoi, à travers quoi ?"
},
{
  "id": "U43-257", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "difficile",
  "question": "La lucarne étant fixe, comment agrandit-on le champ de pleine lumière ?",
  "choix": [
    "En réduisant la pupille",
    "En agrandissant la pupille",
    "En éclairant plus fort l'objet",
    "Ce n'est pas possible"
  ],
  "bonne": 0,
  "explication": "Pour qu'un point soit en pleine lumière, tout son faisceau doit traverser la lucarne. Avec une pupille plus petite, le faisceau est plus étroit : plus de points remplissent cette condition.",
    surLaCopie: "Un point est en pleine lumière si tout son faisceau traverse la lucarne.\nEn réduisant la pupille, chaque faisceau est plus étroit : plus de points remplissent cette condition, le champ de pleine lumière augmente.",
  "indice": "Un faisceau plus étroit traverse-t-il plus facilement la lucarne ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Une pupille plus grande donne un faisceau plus large, qui est plus vite coupé par la lucarne : le champ de pleine lumière diminue." }
  }
},
{
  "id": "U43-258", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une loupe a une focale de 25 mm. Quel est son grossissement commercial (distance de référence 250 mm) ?",
  "reponse": { "valeur": 10, "unite": "", "decimales": 0, "signe": false },
  "fausses": [8, 6, 1],
  "explication": "G = [[250|f']] = [[250|25]] = 10.",
    surLaCopie: "Gc = [[250|f']] = [[250|25]] = 10, avec f' en millimètres.",
  "indice": "G = [[250 mm|f']] avec f' en mm.",
  "erreurs": [
    { "valeur": 0.1, "type": "notion", "message": "Tu as divisé la focale par 250. Le grossissement s'obtient en divisant 250 par la focale." }
  ]
},
{
  "id": "U43-259", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "À f/4, un temps de pose de 1/500 s donne la bonne exposition. À f/8, on veut la même exposition. Quel temps de pose faut-il, écrit sous la forme 1/x s ? Donne x.",
  "reponse": { "valeur": 125, "unite": "", "decimales": 0, "signe": false },
  "fausses": [2000, 250, 1000],
  "explication": "Passer de f/4 à f/8 divise l'éclairement par 4. Il faut donc poser 4 fois plus longtemps : [[4|500]] = [[1|125]] s.",
    surLaCopie: "L'éclairement varie comme [[1|N²]] : ([[8|4]])² = 4\nIl est divisé par 4, il faut donc poser 4 fois plus longtemps.\nt = [[4|500]] = [[1|125]] s, donc x = 125",
  "indice": "f/8 laisse passer quatre fois moins de lumière que f/4 : le temps de pose doit compenser.",
  "erreurs": [
    { "valeur": 2000, "type": "notion", "message": "Tu as raccourci le temps de pose. Avec moins de lumière, il faut poser plus longtemps." }
  ]
},
{
  "id": "U43-260", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un appareil photo a un capteur de 36 mm de large et un objectif de focale 50 mm. Quel est son angle de champ total en largeur (en °, au dixième) ?",
  "reponse": { "valeur": 39.6, "unite": "°", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [19.8, 35.8, 41.3],
  "explication": "Demi-champ : tan θ = [[18|50]] = 0,36, donc θ ≈ 19,8°.\nAngle de champ total : 2 × 19,8 ≈ 39,6°.",
    surLaCopie: "Demi-largeur du capteur : [[36|2]] = 18 mm\ntan θ = [[18|50]] = 0,36, donc θ ≈ 19,8°\nAngle de champ total = 2 × 19,8 = 39,6°",
  "indice": "Prends la moitié de la largeur du capteur pour trouver la tangente du demi-champ, puis double l'angle.",
  "erreurs": [
    { "valeur": 19.8, "type": "notion", "message": "19,8° est le demi-champ. L'angle de champ total est le double." }
  ]
},
{
  "id": "U43-261", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "question": "On double le grossissement d'une lunette en changeant d'oculaire, sans toucher à l'objectif. Que devient le diamètre du cercle oculaire ?",
  "choix": ["Il est divisé par 2", "Il est multiplié par 2", "Il ne change pas", "Il est divisé par 4"],
  "bonne": 0,
  "explication": "Le diamètre du cercle oculaire vaut le diamètre de l'objectif divisé par le grossissement. L'objectif ne change pas, le grossissement double : le cercle oculaire est divisé par 2.",
    surLaCopie: "Cercle oculaire : d = [[D|G]].\nL'objectif, donc D, ne change pas et G double : le diamètre du cercle oculaire est divisé par 2.",
  "indice": "Diamètre du cercle oculaire = diamètre de l'objectif divisé par le grossissement."
},
{
  "id": "U43-262", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "facile",
  "question": "Dans une lentille simple, les rayons qui passent près du bord convergent plus près de la lentille que ceux qui passent près de l'axe. Quelle aberration est en cause ?",
  "choix": ["L'aberration sphérique", "L'aberration chromatique", "La coma", "La distorsion"],
  "bonne": 0,
  "explication": "Les rayons marginaux sont trop déviés : leur foyer est plus proche de la lentille que celui des rayons paraxiaux. C'est l'aberration sphérique : un point donne une tache.",
  "indice": "L'aberration dépend ici de la distance du rayon à l'axe, pas de sa couleur."
},
{
  "id": "U43-263", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "facile",
  "question": "Une lentille simple donne, sur les bords d'une image en lumière blanche, de fines franges colorées. Quelle aberration est en cause ?",
  "choix": ["L'aberration chromatique", "L'aberration sphérique", "La distorsion", "La courbure de champ"],
  "bonne": 0,
  "explication": "L'indice du verre dépend de la longueur d'onde : chaque couleur est déviée différemment et a son propre foyer. C'est l'aberration chromatique.",
  "indice": "Des couleurs qui se séparent signalent une dépendance à la longueur d'onde."
},
{
  "id": "U43-264", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "moyen",
  "question": "Comment corrige-t-on l'aberration chromatique d'une lentille ?",
  "choix": ["Avec un doublet achromatique crown + flint","En fermant très fort le diaphragme seulement, sans changer de lentille","En utilisant une lentille plus épaisse","En éclairant avec une lumière plus intense"],
  "bonne": 0,
  "explication": "Un verre convergent crown et un verre divergent flint, de dispersions différentes, compensent leurs aberrations chromatiques tout en gardant une vergence totale convergente : c'est le doublet achromatique.",
  "indice": "On associe deux verres dont les dispersions se compensent."
},
{
  "id": "U43-265", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "moyen",
  "question": "Une photo d'un mur de briques montre des lignes droites courbées vers l'extérieur, alors que l'image reste nette. Quelle aberration est en cause ?",
  "choix": ["La distorsion", "L'aberration sphérique", "L'aberration chromatique", "La coma"],
  "bonne": 0,
  "explication": "La distorsion déforme l'image, car le grandissement varie avec la distance à l'axe, mais elle ne la rend pas floue. Les lignes droites deviennent courbes.",
  "indice": "L'image est nette mais déformée. Quelle aberration ne fait que déformer ?"
},
{
  "id": "U43-266", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "moyen",
  "question": "Un point lumineux situé hors de l'axe donne une tache en forme de comète. Quelle aberration est en cause ?",
  "choix": ["La coma", "L'aberration sphérique", "La distorsion", "L'aberration chromatique"],
  "bonne": 0,
  "explication": "La coma affecte les points hors de l'axe : la tache s'étire en forme de comète.",
  "indice": "Le nom de l'aberration rappelle la forme de la tache."
},
{
  "id": "U43-267", "epreuve": "U43", "theme": "Aberrations", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un verre a pour indices nd = 1,523 (raie d), nF = 1,529 et nC = 1,520. Quel est son nombre d'Abbe V = (nd − 1) / (nF − nC) (au dixième) ?",
  "reponse": { "valeur": 58.1, "unite": "", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [169.2, 87.2, 29],
  "explication": "V = [[nd − 1|nF − nC]] = [[0,523|0,009]] ≈ 58,1.\nPlus V est grand, moins le verre disperse la lumière.",
    surLaCopie: "V = [[nd − 1|nF − nC]] = [[1,523 − 1|1,529 − 1,520]] = [[0,523|0,009]] ≈ 58,1",
  "indice": "Calcule le numérateur et le dénominateur séparément avant de diviser.",
  "erreurs": [
    { "valeur": 0.0172, "type": "notion", "message": "Tu as inversé la fraction. Le nombre d'Abbe est (nd − 1) divisé par (nF − nC)." }
  ]
},
{
  "id": "U43-268", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un miroir sphérique concave a un rayon de courbure de 600 mm. Quelle est sa distance focale (en valeur absolue, en mm) ?",
  "reponse": { "valeur": 300, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [1200, 600, 350],
  "explication": "Pour un miroir sphérique, le foyer est au milieu entre le sommet et le centre de courbure : ∣f∣ = [[R|2]] = [[600|2]] = 300 mm.",
    surLaCopie: "Le foyer d'un miroir sphérique est au milieu du segment sommet-centre.\n∣f∣ = [[R|2]] = [[600|2]] = 300 mm",
  "indice": "Le foyer d'un miroir sphérique est au milieu du rayon.",
  "erreurs": [
    { "valeur": 1200, "type": "notion", "message": "Tu as doublé le rayon. La focale d'un miroir est la moitié du rayon de courbure." }
  ]
},
{
  "id": "U43-269", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "moyen",
  "question": "Pourquoi les grands télescopes utilisent-ils un miroir comme objectif plutôt qu'une lentille ?",
  "choix": ["Pas d'aberration chromatique, et il se soutient par l'arrière","Un miroir grossit plus qu'une lentille de même diamètre","Un miroir ne forme jamais d'aberration","Une lentille ne peut pas former d'image réelle d'un objet lointain"],
  "bonne": 0,
  "explication": "La réflexion ne dépend pas de la longueur d'onde : pas d'aberration chromatique. De plus, un grand miroir peut être maintenu par toute sa face arrière, alors qu'une grande lentille ne peut être tenue que par les bords et se déforme.",
  "indice": "Pense à la couleur de la lumière, et à la façon de tenir un grand objet optique."
},
{
  "id": "U43-270", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un télescope de Newton a un miroir de focale 900 mm et un oculaire de 25 mm. Quel est son grossissement ?",
  "reponse": { "valeur": 36, "unite": "", "decimales": 0, "signe": false },
  "fausses": [37, 35, 18],
  "explication": "G = [[f'ob|f'oc]] = [[900|25]] = 36.",
    surLaCopie: "Télescope afocal : ∣G∣ = [[f'|f'oc]] = [[900|25]] = 36",
  "indice": "G = focale de l'objectif divisée par la focale de l'oculaire.",
  "erreurs": [
    { "valeur": 22500, "type": "notion", "message": "Tu as multiplié les focales. Le grossissement est leur rapport." }
  ]
},
{
  "id": "U43-271", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "question": "Dans un télescope de Newton, à quoi sert le petit miroir plan incliné à 45° ?",
  "choix": ["À dévier le faisceau vers un oculaire placé sur le côté du tube","À grossir l'image avant qu'elle n'atteigne l'oculaire du télescope","À corriger l'aberration chromatique","À agrandir le champ de l'oculaire"],
  "bonne": 0,
  "explication": "Le miroir plan renvoie le faisceau convergent du grand miroir vers le côté du tube, où l'observateur peut placer l'oculaire sans gêner l'entrée de la lumière.",
  "indice": "Où l'observateur placerait-il sa tête si le foyer restait sur l'axe, au milieu du tube ?"
},
{
  "id": "U43-272", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un objet est placé au centre de courbure d'un miroir concave de rayon 600 mm. À quelle distance du miroir se forme son image (en mm) ?",
  "reponse": { "valeur": 600, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [300, 490, 150],
  "explication": "Un point situé au centre de courbure d'un miroir sphérique est son propre conjugué : l'image se forme au même endroit, à 600 mm du miroir (renversée, de même taille).",
    surLaCopie: "L'objet est au centre de courbure C : les rayons issus de C arrivent sur le miroir en incidence normale et reviennent sur eux-mêmes.\nC est son propre conjugué : l'image est en C, à 600 mm du miroir, renversée et de même taille.",
  "indice": "Les rayons issus du centre de courbure arrivent perpendiculaires au miroir et reviennent sur eux-mêmes.",
  "erreurs": [
    { "valeur": 300, "type": "notion", "message": "300 mm est la focale. Un objet au centre de courbure donne une image au centre de courbure." }
  ]
},
{
  "id": "U43-273", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "question": "Un emmétrope presbyte, qui n'accommode plus du tout, regarde dans un microscope sans lunettes. Où l'image finale doit-elle se trouver pour qu'il la voie nette ?",
  "choix": ["À l'infini, devant l'œil","À 25 cm devant l'œil","À 10 cm devant l'œil","Au foyer de l'oculaire"],
  "bonne": 0,
  "explication": "Son remotum est à l'infini et il n'accommode plus : seule une image à l'infini est nette pour lui.",
    surLaCopie: "Emmétrope : le remotum est à l'infini. Presbyte sans accommodation : seul un objet placé au remotum est vu net.\nL'image finale du microscope doit donc être à l'infini.",
  "indice": "Sans accommodation, l'œil emmétrope voit net à une seule distance. Laquelle ?"
},
{
  "id": "U43-274", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "L'œil réduit emmétrope a une vergence de 60 δ. Quelle distance sépare son centre optique de la rétine (en mm, au dixième) ?",
  "reponse": { "valeur": 16.7, "unite": "mm", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [22.3, 24, 15],
  "explication": "Œil emmétrope désaccommodé : la rétine est au foyer image.\nf' = [[1|60]] ≈ 0,0167 m = 16,7 mm.",
    surLaCopie: "Œil emmétrope sans accommodation : la rétine est au foyer image.\nf' = [[1|D]] = [[1|60]] ≈ 0,0167 m = 16,7 mm",
  "indice": "Un emmétrope désaccommodé a sa rétine au foyer image de l'œil réduit.",
  "erreurs": [
    { "valeur": 0.0167, "type": "unite", "message": "0,0167 est en mètres. Convertis en millimètres." }
  ]
},
{
  "id": "U43-275", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un œil réduit a une vergence de 60 δ et une longueur de 17,5 mm (centre optique à la rétine). Quelle est sa réfraction (en δ, au centième) ?",
  "reponse": { "valeur": -2.86, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [2.86, -2.5, -0.83],
  "explication": "La rétine est conjuguée du remotum : [[1|0,0175]] = 60 + R, avec R la vergence du remotum.\n57,14 = 60 + R donc R ≈ −2,86 δ.\nL'œil est myope : il est trop long.",
    surLaCopie: "Le remotum et la rétine sont conjugués : [[1|OR']] = D + R, donc R = [[1|0,0175]] − 60\nR = 57,14 − 60 = −2,86 δ\nR est négatif : l'œil est myope, trop long pour sa vergence.",
  "indice": "Compare [[1|longueur]] à la vergence de 60 δ : l'œil est-il trop long ou trop court ?",
  "erreurs": [
    { "valeur": 2.86, "type": "signe", "message": "L'œil est plus long qu'un œil emmétrope : il est myope, donc sa réfraction est négative." }
  ]
},
{
  "id": "U43-276", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un hypermétrope de +2,00 δ a une amplitude d'accommodation de 5,00 δ. À quelle distance minimale peut-il voir net, sans lunettes (en cm, au cm près) ?",
  "reponse": { "valeur": 33, "unite": "cm", "decimales": 0, "signe": false, "tolerance": 0.5 },
  "fausses": [20, 50, 14],
  "explication": "Pour voir à l'infini, il doit déjà accommoder de 2,00 δ. Il lui reste 5,00 − 2,00 = 3,00 δ pour se rapprocher.\nDistance minimale = [[1|3,00]] ≈ 0,33 m ≈ 33 cm.",
    surLaCopie: "Amax = R − [[1|HP]], donc [[1|HP]] = R − Amax = 2,00 − 5,00 = −3,00 δ\nHP = [[1|−3,00]] ≈ −0,33 m : il voit net jusqu'à 33 cm devant l'œil.",
  "indice": "Une partie de son amplitude sert déjà à compenser l'hypermétropie.",
  "erreurs": [
    { "valeur": 20, "type": "notion", "message": "Tu as utilisé toute l'amplitude de 5,00 δ. Une partie sert déjà à compenser l'hypermétropie." }
  ]
},
{
  "id": "U43-277", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un prisme de 2 Δ dévie un rayon lumineux. De combien (en cm) le rayon est-il dévié à 1 m du prisme ?",
  "reponse": { "valeur": 2, "unite": "cm", "decimales": 0, "signe": false },
  "fausses": [20, 3, 4],
  "explication": "Une dioptrie prismatique (1 Δ) correspond à une déviation de 1 cm à 1 m. Un prisme de 2 Δ dévie le rayon de 2 cm à 1 m.",
  "indice": "Par définition, 1 Δ dévie de 1 cm à 1 m.",
  "erreurs": [
    { "valeur": 200, "type": "unite", "message": "Tu as converti de travers : à 1 m, 1 Δ correspond à 1 cm de déviation." }
  ]
},
{
  "id": "U43-278", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "question": "Pourquoi réalise-t-on souvent la skiascopie d'un enfant sous cycloplégique ?",
  "choix": ["Pour supprimer son accommodation, qui fausserait la mesure","Pour agrandir sa pupille afin d'éclairer davantage le fond d'œil","Pour rendre l'œil plus myope","Pour éviter qu'il cligne des yeux"],
  "bonne": 0,
  "explication": "Un enfant accommode beaucoup, ce qui masquerait une hypermétropie. Le cycloplégique paralyse le muscle ciliaire : l'accommodation est supprimée et la mesure donne la réfraction réelle.",
    surLaCopie: "Un enfant accommode beaucoup : une hypermétropie serait en partie masquée et la mesure serait fausse.\nLe cycloplégique paralyse l'accommodation : la skiascopie donne alors la réfraction réelle.",
  "indice": "Quel muscle perturbe la mesure, surtout chez l'enfant ?"
},
{
  "id": "U43-279", "epreuve": "U43", "theme": "Liaisons mécaniques", "session": "complément", "difficulte": "facile",
  "question": "Combien de degrés de liberté une liaison pivot laisse-t-elle entre deux pièces ?",
  "choix": ["Un", "Deux", "Trois", "Aucun"],
  "bonne": 0,
  "explication": "Un pivot n'autorise que la rotation autour de son axe : un seul degré de liberté.",
  "indice": "Compte les mouvements possibles de la pièce mobile."
},
{
  "id": "U43-280", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une poulie de 20 mm de diamètre, entraînée à 300 tours par minute, entraîne par courroie une poulie de 60 mm. Quelle est la vitesse de la grande poulie (en tours par minute) ?",
  "reponse": { "valeur": 100, "unite": "tr/min", "decimales": 0, "signe": false },
  "fausses": [900, 150, 120],
  "explication": "La courroie avance à la même vitesse sur les deux poulies : 300 × 20 = N × 60.\nN = [[300 × 20|60]] = 100 tr/min. La grande poulie tourne plus lentement.",
    surLaCopie: "La courroie a la même vitesse sur les deux poulies : N₁ × d₁ = N₂ × d₂\nN₂ = [[300 × 20|60]] = 100 tr/min : la grande poulie tourne moins vite.",
  "indice": "Le produit vitesse × diamètre est le même pour les deux poulies.",
  "erreurs": [
    { "valeur": 900, "type": "notion", "message": "Tu as inversé le rapport. La poulie la plus grande tourne moins vite." }
  ]
},
{
  "id": "U43-281", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "facile",
  "question": "Quel est l'éclairement relatif au bord du champ de pleine lumière ?",
  "choix": ["100 %", "50 %", "25 %", "0 %"],
  "bonne": 0,
  "explication": "Dans le champ de pleine lumière, tout le faisceau passe : l'éclairement est maximal, 100 %, jusqu'au bord de ce champ. Il décroît ensuite dans le champ de contour jusqu'à 0 % au bord du champ total.",
  "indice": "Dans le champ de pleine lumière, quelle part du faisceau est coupée ?"
},
{
  "id": "U43-282", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lunette de Galilée a un objectif de focale +300 mm et un oculaire de focale −30 mm. Quel est son grossissement algébrique ?",
  "reponse": { "valeur": 10, "unite": "", "decimales": 0, "signe": true },
  "fausses": [-10, 9, 11],
  "explication": "G = −[[f'ob|f'oc]] = −[[300|−30]] = +10.\nLe grossissement est positif : l'image est droite.",
    surLaCopie: "Lunette afocale : G = −[[f'obj|f'oc]] = −[[300|−30]] = +10\nG est positif : l'image est droite, vue 10 fois plus grosse.",
  "indice": "Le signe de G donne le sens de l'image. Un oculaire divergent donne une image droite.",
  "erreurs": [
    { "valeur": -10, "type": "signe", "message": "Avec un oculaire divergent, l'image est droite : le grossissement est positif." }
  ]
},
{
  "id": "U43-283", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille biconvexe symétrique, d'indice 1,5, a deux faces de rayon 10 cm. Quelle est sa vergence (en δ) ?",
  "reponse": { "valeur": 10, "unite": "δ", "decimales": 0, "signe": true },
  "fausses": [5, 0, 8],
  "explication": "D = (n − 1) × ([[1|R₁]] − [[1|R₂]]) avec R₁ = +0,10 m et R₂ = −0,10 m.\nD = 0,5 × (10 + 10) = +10 δ.",
    surLaCopie: "D = (n − 1) × ([[1|R₁]] − [[1|R₂]]), avec R₁ = +0,10 m et R₂ = −0,10 m\nD = 0,5 × (10 + 10) = +10 δ",
  "indice": "Chaque face apporte sa vergence : additionne l'effet des deux faces.",
  "erreurs": [
    { "valeur": 5, "type": "notion", "message": "Tu n'as compté qu'une seule face. La lentille a deux faces courbes, qui s'ajoutent." }
  ]
},
{
  "id": "U43-284", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "difficile",
  "type": "pose",
  "question": "Deux lentilles minces : L₁ (f'₁ = 100 mm), puis L₂ (f'₂ = 50 mm) placée 120 mm après L₁. Un objet réel est à 150 mm devant L₁. Trouve l'image finale et le grandissement total, étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image intermédiaire O₁A₁ (en mm)",
      "reponse": { "valeur": 300, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "[[1|O₁A₁]] = [[1|f'₁]] + [[1|O₁A]], avec O₁A = −150 mm.",
      "ligne": "[[1|O₁A₁]] = [[1|100]] − [[1|150]] = [[1|300]]\nO₁A₁ = +300 mm"
    },
    {
      "consigne": "Position de A₁ par rapport à L₂, O₂A₁ (en mm)",
      "reponse": { "valeur": 180, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "Distance de L₂ à A₁ dans le sens de la lumière : O₂A₁ = O₁A₁ − O₁O₂.",
      "ligne": "O₂A₁ = 300 − 120 = +180 mm\nA₁ est après L₂ : objet virtuel pour L₂."
    },
    {
      "consigne": "Position de l'image finale O₂A' (en mm, au dixième)",
      "reponse": { "valeur": 39.1, "unite": "mm", "decimales": 1, "signe": true, "tolerance": 0.1 },
      "aide": "[[1|O₂A']] = [[1|f'₂]] + [[1|O₂A₁]], avec O₂A₁ positif.",
      "ligne": "[[1|O₂A']] = [[1|50]] + [[1|180]] = [[230|9 000]]\nO₂A' ≈ +39,1 mm"
    },
    {
      "consigne": "Grandissement total γ (au centième)",
      "reponse": { "valeur": -0.43, "unite": "", "decimales": 2, "signe": true, "tolerance": 0.015 },
      "aide": "γ = γ₁ × γ₂, avec γ₁ = [[O₁A₁|O₁A]] et γ₂ = [[O₂A'|O₂A₁]].",
      "ligne": "γ₁ = [[300|−150]] = −2      γ₂ = [[39,1|180]] ≈ +0,217\nγ ≈ −0,43"
    }
  ],
  "explication": "L'image finale est réelle, à 39,1 mm après L₂. Le grandissement total vaut environ −0,43 : elle est renversée et réduite.",
    surLaCopie: "[[1|O₁A₁]] = [[1|100]] + [[1|−150]] = [[1|300]], donc O₁A₁ = +300 mm\nO₂A₁ = 300 − 120 = +180 mm : objet virtuel pour L₂.\n[[1|O₂A']] = [[1|50]] + [[1|180]] = [[230|9 000]], donc O₂A' ≈ +39,1 mm\nγ = [[300|−150]] × [[39,1|180]] ≈ −0,43 : image réelle, renversée et réduite."
},
{
  "id": "U43-285", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "question": "Dans une chaîne de deux lentilles, quand l'image A₁ donnée par L₁ est-elle un objet virtuel pour L₂ ?",
  "choix": [
    "Quand A₁ se trouve après L₂",
    "Quand A₁ se trouve avant L₂",
    "Quand A₁ est au foyer de L₁",
    "Quand A₁ est une image virtuelle de L₁"
  ],
  "bonne": 0,
  "explication": "Un objet est virtuel lorsque les rayons arrivant sur la lentille convergent vers un point situé après elle. Pour L₂, c'est le cas si A₁ est placé après L₂.",
  "indice": "Un objet est réel s'il est avant la lentille. Et l'inverse ?"
},
{
  "id": "U43-286", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Une lentille divergente a une focale image de −50 mm. Un objet virtuel est situé à 25 mm après elle. Où se forme l'image (OA', en mm) ?",
  "reponse": { "valeur": 50, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [-50, -17, 17],
  "explication": "OA = +25 mm (objet virtuel, après la lentille).\n[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|−50]] + [[1|25]] = [[−1 + 2|50]] = [[1|50]]\nOA' = +50 mm : l'image est réelle, après la lentille.",
    surLaCopie: "Objet virtuel : OA = +25 mm.\n[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|−50]] + [[1|25]] = [[1|50]]\nOA' = +50 mm : l'image est réelle, 50 mm après la lentille.",
  "indice": "Un objet virtuel a une position positive. Attention aussi au signe de f'.",
  "erreurs": [
    { "valeur": -50, "type": "signe", "message": "Un objet virtuel est après la lentille : OA est positif, ce qui change le signe du résultat." }
  ]
},
{
  "id": "U43-287", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "question": "Un objet réel est placé à une distance 2f' devant une lentille convergente. Quelle est son image ?",
  "choix": ["Réelle, renversée, de même taille","Virtuelle, droite, agrandie, du même côté que l'objet","Réelle, droite, de même taille","À l'infini"],
  "bonne": 0,
  "explication": "[[1|OA']] = [[1|f']] − [[1|2f']] = [[1|2f']], donc OA' = +2f'. Le grandissement vaut [[2f'|−2f']] = −1 : image réelle, renversée, de même taille.",
    surLaCopie: "OA = −2f'. [[1|OA']] = [[1|f']] − [[1|2f']] = [[1|2f']], donc OA' = +2f' : image réelle.\nγ = [[OA'|OA]] = [[2f'|−2f']] = −1 : image renversée, de même taille que l'objet.",
  "indice": "Applique la relation de conjugaison avec OA = −2f'."
},
{
  "id": "U43-288", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Une lunette astronomique afocale mesure 420 mm de long (distance objectif-oculaire) et a un grossissement de 20. Quelle est la focale de son objectif (en mm) ?",
  "reponse": { "valeur": 400, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [20, 380, 440],
  "explication": "Longueur : f'ob + f'oc = 420 mm. Grossissement : f'ob = 20 × f'oc.\n21 × f'oc = 420, donc f'oc = 20 mm et f'ob = 20 × 20 = 400 mm.",
    surLaCopie: "Lunette afocale : e = f'obj + f'oc = 420 mm et f'obj = 20 × f'oc.\n21 × f'oc = 420, donc f'oc = [[420|21]] = 20 mm\nf'obj = 20 × 20 = 400 mm",
  "indice": "Deux équations : la somme des focales et leur rapport.",
  "erreurs": [
    { "valeur": 20, "type": "notion", "message": "20 mm est la focale de l'oculaire. On demande celle de l'objectif." }
  ]
},
{
  "id": "U43-289", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Dans un appareil photo, quel élément joue le rôle de lucarne ?",
  "choix": [
    "Le cadre du capteur",
    "Le diaphragme de l'objectif",
    "Le miroir du reflex",
    "Le viseur"
  ],
  "bonne": 0,
  "explication": "Le capteur (ou la pellicule) a des bords : il limite l'étendue de la scène photographiée, comme une lucarne. Le diaphragme de l'objectif, lui, joue le rôle de pupille.",
  "indice": "Qui limite l'étendue de la scène ? Et qui limite la quantité de lumière ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Le diaphragme de l'objectif règle la quantité de lumière : c'est la pupille, pas la lucarne." }
  }
},
{
  "id": "U43-290", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "difficile",
  "question": "On ferme le diaphragme d'un objectif photo. Que devient l'éclairement sur les bords de l'image, par rapport au centre ?",
  "choix": [
    "Il devient plus uniforme : le vignetage diminue",
    "Il devient moins uniforme : le vignetage augmente",
    "Il ne change pas",
    "Les bords deviennent noirs"
  ],
  "bonne": 0,
  "explication": "Une pupille plus petite agrandit le champ de pleine lumière : une plus grande part de l'image est éclairée comme le centre. Le vignetage, c'est-à-dire l'assombrissement des bords, diminue.",
    surLaCopie: "Fermer le diaphragme réduit la pupille : les faisceaux sont plus étroits, la lucarne en coupe moins.\nLe champ de pleine lumière augmente : l'éclairement des bords se rapproche de celui du centre, le vignetage diminue.",
  "indice": "Pense au lien entre taille de la pupille et champ de pleine lumière."
},
{
  "id": "U43-291", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Le cercle oculaire d'une lunette mesure 2,5 mm de diamètre et son grossissement est 24. Quel est le diamètre de l'objectif (en mm) ?",
  "reponse": { "valeur": 60, "unite": "mm", "decimales": 0, "signe": false },
  "fausses": [10, 30, 120],
  "explication": "Diamètre du cercle oculaire = [[D|G]], donc D = G × diamètre du cercle oculaire = 24 × 2,5 = 60 mm.",
    surLaCopie: "d = [[D|G]], donc D = G × d = 24 × 2,5 = 60 mm",
  "indice": "Le cercle oculaire est l'objectif divisé par le grossissement : inverse cette relation.",
  "erreurs": [
    { "valeur": 9.6, "type": "notion", "message": "Tu as divisé 24 par 2,5. L'objectif est plus grand que le cercle oculaire : il faut multiplier." }
  ]
},
{
  "id": "U43-292", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "difficile",
  "question": "Un astigmate porte l'ordonnance −1,00 (−2,00) à 180°. Quelles sont les réfractions de ses deux méridiens principaux ?",
  "choix": ["−1,00 δ pour le méridien 180° et −3,00 δ pour le méridien 90°","−1,00 δ pour le méridien 90° et −3,00 δ pour le méridien 180°","−2,00 δ pour chaque méridien, le cylindre étant réparti également","−1,00 δ et −2,00 δ"],
  "bonne": 0,
  "explication": "L'axe du cylindre est la direction où il n'a pas d'effet : le méridien à 180° garde la sphère, −1,00 δ. Le méridien perpendiculaire (90°) reçoit sphère + cylindre : −1,00 + (−2,00) = −3,00 δ.",
    surLaCopie: "Méridien 180° (l'axe) : R = S = −1,00 δ\nMéridien 90° : R = S + C = −1,00 + (−2,00) = −3,00 δ",
  "indice": "Le cylindre n'agit pas le long de son axe. Dans quelle direction agit-il ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Tu as inversé les méridiens : le cylindre n'agit pas dans la direction de son axe." }
  }
},
{
  "id": "U43-293", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un astigmate a pour réfractions −2,00 δ et −5,00 δ dans ses deux méridiens. Quel écart (en cm) sépare ses deux remotums ?",
  "reponse": { "valeur": 30, "unite": "cm", "decimales": 0, "signe": false },
  "fausses": [33, 70, 20],
  "explication": "Remotum du premier méridien : [[1|2,00]] = 50 cm. Remotum du second : [[1|5,00]] = 20 cm.\nÉcart : 50 − 20 = 30 cm.",
    surLaCopie: "Premier remotum : HR = [[1|−2,00]] = −0,50 m = −50 cm\nSecond remotum : HR = [[1|−5,00]] = −0,20 m = −20 cm\nÉcart : 50 − 20 = 30 cm",
  "indice": "Calcule chaque remotum avec [[1|R]], puis fais la différence.",
  "erreurs": [
    { "valeur": 0.3, "type": "unite", "message": "0,3 est en mètres. Convertis en centimètres." }
  ]
},
{
  "id": "U43-294", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un œil a pour réfractions principales −1,00 δ et −3,00 δ. Quelle réfraction correspond au cercle de moindre diffusion (en δ, au centième) ?",
  "reponse": { "valeur": -2, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [-4, -1, 2],
  "explication": "Le cercle de moindre diffusion correspond à la moyenne des deux réfractions : [[−1,00 + (−3,00)|2]] = −2,00 δ. On l'appelle aussi sphère équivalente.",
    surLaCopie: "Le cercle de moindre diffusion correspond à la moyenne des deux réfractions.\nR = [[−1,00 + (−3,00)|2]] = −2,00 δ",
  "indice": "Le cercle de moindre diffusion est au milieu, en dioptries, des deux focales.",
  "erreurs": [
    { "valeur": -4, "type": "notion", "message": "Tu as additionné les deux réfractions. Il faut prendre leur moyenne." }
  ]
},
{
  "id": "U43-295", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "En skiascopie à 1 m, le méridien vertical d'un œil est neutralisé par un verre de +2,50 δ. Quelle est la réfraction de ce méridien (en δ, au centième) ?",
  "reponse": { "valeur": 1.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [3.5, 2.5, -1.5],
  "explication": "R = verre − [[1|d]] = +2,50 − [[1|1]] = +2,50 − 1,00 = +1,50 δ.",
    surLaCopie: "R = verre − [[1|d]] = 2,50 − [[1|1]] = 2,50 − 1,00 = +1,50 δ\nLe méridien vertical est hypermétrope de 1,50 δ.",
  "indice": "R = verre au point neutre − distance de travail en dioptries.",
  "erreurs": [
    { "valeur": 3.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche." }
  ]
},
{
  "id": "U43-296", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "difficile",
  "question": "Un même œil est examiné en skiascopie à 50 cm, puis à 1 m. De combien le verre du point neutre change-t-il ?",
  "choix": [
    "Il diminue de 1,00 δ",
    "Il augmente de 1,00 δ",
    "Il diminue de 0,50 δ",
    "Il ne change pas"
  ],
  "bonne": 0,
  "explication": "Verre au point neutre = R + [[1|d]]. À 50 cm : R + 2,00 δ. À 1 m : R + 1,00 δ. Le verre diminue donc de 1,00 δ quand on s'éloigne.",
    surLaCopie: "Verre = R + [[1|d]]. À 50 cm : [[1|0,50]] = 2,00 δ ; à 1 m : [[1|1]] = 1,00 δ.\nR ne change pas : le verre passe de R + 2,00 à R + 1,00. Il diminue de 1,00 δ.",
  "indice": "Écris le verre du point neutre avec la formule pour chaque distance, puis compare.",
  "erreurs": {
    "1": { "type": "signe", "message": "Compare 1/d aux deux distances et regarde dans quel sens il change quand on s'éloigne." }
  }
},
{
  "id": "U43-297", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Au frontofocomètre, un verre montre un effet prismatique vertical de 1,0 Δ et un effet horizontal de 1,5 Δ. Quel est l'effet prismatique résultant (en Δ, au dixième) ?",
  "reponse": { "valeur": 1.8, "unite": "Δ", "decimales": 1, "signe": false },
  "fausses": [2.5, 0.5, 1.3],
  "explication": "Les deux effets sont perpendiculaires : P = √(1,0² + 1,5²) = √3,25 ≈ 1,8 Δ.",
    surLaCopie: "Les deux effets sont perpendiculaires, je les compose avec Pythagore :\nP = √(1,0² + 1,5²) = √3,25 ≈ 1,8 Δ",
  "indice": "Deux effets perpendiculaires se composent comme les côtés d'un triangle rectangle.",
  "erreurs": [
    { "valeur": 2.5, "type": "notion", "message": "Tu as additionné les deux effets. Ils sont perpendiculaires : ils se composent avec le théorème de Pythagore." }
  ]
},
{
  "id": "U43-298", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "question": "Au frontofocomètre, comment repère-t-on le centre optique d'un verre ?",
  "choix": ["C'est le point où la mire est centrée, sans effet prismatique","C'est le point où la mire apparaît la plus grosse et la plus nette","C'est toujours le centre géométrique du verre","C'est le point où la mire disparaît"],
  "bonne": 0,
  "explication": "Au centre optique, il n'y a pas d'effet prismatique : la mire reste centrée sur le réticule. On déplace le verre jusqu'à obtenir ce centrage.",
  "indice": "Au centre optique, le verre ne dévie pas les rayons."
},
{
  "id": "U43-299", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une loupe de focale 50 mm est utilisée avec un objet placé à 40 mm devant elle. Où se forme l'image (OA', en mm) ?",
  "reponse": { "valeur": -200, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [200, -22, -90],
  "explication": "[[1|OA']] = [[1|50]] − [[1|40]] = [[4 − 5|200]] = [[−1|200]]\nOA' = −200 mm : l'image est virtuelle, à 200 mm devant la loupe.",
    surLaCopie: "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|50]] + [[1|−40]] = [[−1|200]]\nOA' = −200 mm : l'image est virtuelle, 200 mm devant la loupe.",
  "indice": "Relation de conjugaison avec OA = −40 mm.",
  "erreurs": [
    { "valeur": 200, "type": "signe", "message": "L'objet est entre le foyer et la loupe : l'image est virtuelle, donc avant la loupe, avec une position négative." }
  ]
},
{
  "id": "U43-300", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "question": "Par rapport au réglage pour un emmétrope, comment règle-t-on un oculaire pour un utilisateur hypermétrope ?",
  "choix": [
    "On l'éloigne de l'image intermédiaire",
    "On le rapproche de l'image intermédiaire",
    "On ne le déplace pas",
    "On le remplace par un oculaire divergent"
  ],
  "bonne": 0,
  "explication": "L'hypermétrope a son remotum derrière l'œil : l'image finale doit se former sur ce remotum. Le faisceau qui sort de l'oculaire doit donc être convergent, ce qui s'obtient en éloignant l'oculaire de l'image intermédiaire. C'est le contraire du myope.",
    surLaCopie: "L'hypermétrope a son remotum derrière l'œil : le faisceau qui sort de l'oculaire doit être convergent.\nL'image intermédiaire doit donc être avant Foc : on éloigne l'oculaire de l'image intermédiaire.",
  "indice": "Pense au contraire du réglage pour un myope."
},
{
  "id": "U43-301", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un myope de −2,50 δ regarde, sans lunettes, une image située à 25 cm devant son œil. Quelle accommodation lui faut-il (en δ, au centième) ?",
  "reponse": { "valeur": 1.5, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [4, 6.5, 0.5],
  "explication": "Vergence de l'image : [[1|0,25]] = 4,00 δ. Le remotum du myope est déjà à 40 cm (2,50 δ).\nAccommodation = 4,00 − 2,50 = 1,50 δ.",
    surLaCopie: "Acc = R − [[1|HA']] = −2,50 − [[1|−0,25]] = −2,50 + 4,00 = 1,50 δ\nL'image est plus près que son remotum (40 cm) : il accommode de 1,50 δ.",
  "indice": "Compare la vergence de l'image à celle du remotum.",
  "erreurs": [
    { "valeur": 4, "type": "notion", "message": "Tu as ignoré la myopie, qui fournit déjà une partie de la puissance nécessaire." }
  ]
},
{
  "id": "U43-302", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Dans un microscope, l'intervalle optique est de 160 mm et la focale de l'objectif de 8 mm. Quel est le grandissement de l'objectif (en valeur absolue) ?",
  "reponse": { "valeur": 20, "unite": "", "decimales": 0, "signe": false },
  "fausses": [19, 21, 10],
  "explication": "∣γ∣ = [[Δ|f'ob]] = [[160|8]] = 20.",
    surLaCopie: "∣γob∣ = [[Δ|f'ob]] = [[160|8]] = 20\nLe grandissement algébrique est négatif : l'image intermédiaire est renversée.",
  "indice": "Le grandissement de l'objectif est l'intervalle optique divisé par sa focale.",
  "erreurs": [
    { "valeur": 0.05, "type": "notion", "message": "Tu as divisé la focale par l'intervalle optique. C'est l'inverse." }
  ]
},
{
  "id": "U43-303", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un objectif de focale 135 mm a une pupille d'entrée de 27 mm de diamètre. Quel est son nombre d'ouverture N (f/N) ?",
  "reponse": { "valeur": 5, "unite": "", "decimales": 0, "signe": false },
  "fausses": [10, 3, 4],
  "explication": "N = [[f'|d]] = [[135|27]] = 5. L'objectif est ouvert à f/5.",
    surLaCopie: "N = [[f'|d]] = [[135|27]] = 5\nL'objectif est ouvert à f/5.",
  "indice": "Nombre d'ouverture = focale divisée par le diamètre de la pupille d'entrée.",
  "erreurs": [
    { "valeur": 0.2, "type": "notion", "message": "Tu as divisé le diamètre par la focale. Le nombre d'ouverture est l'inverse." }
  ]
},
{
  "id": "U43-304", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une vis micrométrique a un pas de 0,5 mm et un tambour de 50 graduations. De combien (en mm) la vis avance-t-elle quand le tambour tourne d'une graduation ?",
  "reponse": { "valeur": 0.01, "unite": "mm", "decimales": 2, "signe": false },
  "fausses": [0.5, 0.1, 0.02],
  "explication": "Un tour complet (50 graduations) fait avancer la vis de 0,5 mm. Une graduation : [[0,5|50]] = 0,01 mm.",
    surLaCopie: "Un tour (50 graduations) fait avancer la vis d'un pas, 0,5 mm.\nPour une graduation : [[0,5|50]] = 0,01 mm",
  "indice": "Divise l'avance d'un tour par le nombre de graduations.",
  "erreurs": [
    { "valeur": 0.5, "type": "notion", "message": "0,5 mm est l'avance d'un tour complet. Une graduation en représente une petite fraction." }
  ]
},
{
  "id": "U43-305", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "question": "Pour une lentille mince placée dans l'air, que vaut la distance focale objet f par rapport à la distance focale image f' ?",
  "choix": ["f = −f'", "f = f'", "f = 2f'", "f = 1/f'"],
  "bonne": 0,
  "explication": "Dans l'air, le foyer objet et le foyer image sont symétriques par rapport à la lentille : f = −f'. Le foyer objet d'une lentille convergente est avant, son foyer image après.",
  "indice": "Les deux foyers sont de part et d'autre de la lentille, à la même distance."
},
{
  "id": "U43-306", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "pose",
  "question": "Une loupe de focale 40 mm est placée à 30 mm d'un objet de 5 mm de haut. Trouve la position de l'image, le grandissement et la taille de l'image, étape par étape.",
  "etapes": [
    {
      "consigne": "Position de l'image OA' (en mm)",
      "reponse": { "valeur": -120, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "[[1|OA']] = [[1|f']] + [[1|OA]], avec OA = −30 mm.",
      "ligne": "[[1|OA']] = [[1|40]] − [[1|30]] = [[3 − 4|120]] = [[−1|120]]\nOA' = −120 mm"
    },
    {
      "consigne": "Grandissement γ",
      "reponse": { "valeur": 4, "unite": "", "decimales": 0, "signe": true },
      "aide": "γ = [[OA'|OA]], avec les valeurs algébriques.",
      "ligne": "γ = [[−120|−30]] = +4"
    },
    {
      "consigne": "Taille algébrique de l'image A'B' (en mm)",
      "reponse": { "valeur": 20, "unite": "mm", "decimales": 0, "signe": true },
      "aide": "A'B' = γ × AB.",
      "ligne": "A'B' = 4 × 5 = +20 mm"
    }
  ],
  "explication": "L'image est virtuelle, à 120 mm devant la loupe, droite et quatre fois plus grande que l'objet (20 mm de haut).",
    surLaCopie: "[[1|OA']] = [[1|40]] + [[1|−30]] = [[−1|120]], donc OA' = −120 mm : image virtuelle.\nγ = [[OA'|OA]] = [[−120|−30]] = +4\nA'B' = γ × AB = 4 × 5 = +20 mm : l'image est droite, haute de 20 mm."
},
{
  "id": "U43-307", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Une lentille convergente a une focale image de 60 mm. Un objet virtuel est situé à 60 mm après elle. Où se forme l'image (OA', en mm) ?",
  "reponse": { "valeur": 30, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [-30, 60, 120],
  "explication": "OA = +60 mm (objet virtuel).\n[[1|OA']] = [[1|60]] + [[1|60]] = [[2|60]] = [[1|30]]\nOA' = +30 mm : l'image est réelle, plus proche que le foyer.",
    surLaCopie: "Objet virtuel : OA = +60 mm.\n[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|60]] + [[1|60]] = [[2|60]]\nOA' = +30 mm : l'image est réelle, 30 mm après la lentille.",
  "indice": "Un objet virtuel a une position positive : applique la relation avec OA = +60 mm.",
  "erreurs": [
    { "valeur": -30, "type": "signe", "message": "Un objet virtuel donne ici une image réelle, après la lentille : la position est positive." }
  ]
},
{
  "id": "U43-308", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "question": "Un rayon passe par le centre optique d'une lentille mince. Que devient-il ?",
  "choix": ["Il n'est pas dévié", "Il passe par le foyer image", "Il ressort parallèle à l'axe", "Il est réfléchi"],
  "bonne": 0,
  "explication": "Au centre optique d'une lentille mince, les deux faces sont parallèles : le rayon traverse sans être dévié. C'est l'un des trois rayons utiles pour construire une image.",
  "indice": "Au centre, la lentille mince est équivalente à une lame à faces parallèles très mince."
},
{
  "id": "U43-309", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "question": "Un rayon arrive parallèle à l'axe sur une lentille mince convergente. Par où passe-t-il après la lentille ?",
  "choix": ["Par le foyer image", "Par le foyer objet", "Par le centre optique sans déviation", "Il reste parallèle à l'axe"],
  "bonne": 0,
  "explication": "Les rayons parallèles à l'axe convergent au foyer image : c'est la définition du foyer image.",
  "indice": "C'est la définition même du foyer image."
},
{
  "id": "U43-310", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Un emmétrope presbyte a une amplitude d'accommodation de 1,50 δ. À quelle distance minimale peut-il voir net (en cm, au cm près) ?",
  "reponse": { "valeur": 67, "unite": "cm", "decimales": 0, "signe": false, "tolerance": 0.5 },
  "fausses": [57, 15, 33],
  "explication": "Distance minimale = [[1|A]] = [[1|1,50]] ≈ 0,667 m ≈ 67 cm.",
    surLaCopie: "Emmétrope : R = 0. Amax = R − [[1|HP]], donc [[1|HP]] = 0 − 1,50 = −1,50 δ\nHP = [[1|−1,50]] ≈ −0,67 m : il voit net jusqu'à 67 cm devant l'œil.",
  "indice": "Le punctum proximum d'un emmétrope est à [[1|A]] de l'œil, A en dioptries.",
  "erreurs": [
    { "valeur": 0.67, "type": "unite", "message": "0,67 est en mètres. Convertis en centimètres." }
  ]
},
{
  "id": "U43-311", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un myope de −3,00 δ accommode de 1,00 δ, sans lunettes. À quelle distance devant son œil se trouve le point qu'il voit net (en cm) ?",
  "reponse": { "valeur": 25, "unite": "cm", "decimales": 0, "signe": false },
  "fausses": [50, 33, 100],
  "explication": "Sans accommoder, il voit net à son remotum, de vergence −3,00 δ. En accommodant de 1,00 δ, la vergence du point vu devient −3,00 − 1,00 = −4,00 δ.\nDistance : [[1|4,00]] = 0,25 m = 25 cm.",
    surLaCopie: "Acc = R − [[1|HA]], donc [[1|HA]] = R − Acc = −3,00 − 1,00 = −4,00 δ\nHA = [[1|−4,00]] = −0,25 m : le point vu net est à 25 cm devant l'œil.",
  "indice": "L'accommodation rapproche le point vu : sa vergence devient plus négative.",
  "erreurs": [
    { "valeur": 50, "type": "notion", "message": "Accommoder rapproche le point vu du remotum, il ne l'éloigne pas." }
  ]
},
{
  "id": "U43-312", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un œil réduit a une vergence de 60 δ et une longueur de 16 mm (centre optique à la rétine). Quelle est sa réfraction (en δ, au centième) ?",
  "reponse": { "valeur": 2.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [-2.5, 0.67, 3.75],
  "explication": "La rétine est conjuguée du remotum : [[1|0,016]] = 62,5 = 60 + R, donc R = +2,50 δ.\nL'œil est trop court : il est hypermétrope.",
    surLaCopie: "Le remotum et la rétine sont conjugués : [[1|OR']] = D + R, donc R = [[1|0,016]] − 60\nR = 62,5 − 60 = +2,50 δ\nR est positif : l'œil est hypermétrope, trop court pour sa vergence.",
  "indice": "Compare [[1|longueur]] à la vergence de 60 δ : l'œil est-il trop long ou trop court ?",
  "erreurs": [
    { "valeur": -2.5, "type": "signe", "message": "L'œil est plus court qu'un œil emmétrope : il est hypermétrope, donc sa réfraction est positive." }
  ]
},
{
  "id": "U43-313", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "question": "En skiascopie, le reflet dans la pupille est lent, terne et étroit. Que signifie cet aspect ?",
  "choix": [
    "Le point neutre est encore loin",
    "Le point neutre est atteint",
    "L'œil est emmétrope",
    "L'examinateur est trop près"
  ],
  "bonne": 0,
  "explication": "Plus on approche du point neutre, plus le reflet devient rapide, vif et large. Un reflet lent, terne et étroit indique qu'on est encore loin du verre qui neutralise.",
  "indice": "Rappelle-toi à quoi ressemble le reflet quand on s'approche du point neutre.",
  "erreurs": {
    "1": { "type": "notion", "message": "Au point neutre, il n'y a plus de mouvement, et toute la pupille est éclairée. Ce n'est pas un reflet étroit et lent." }
  }
},
{
  "id": "U43-314", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "En skiascopie à 50 cm, le point neutre est obtenu avec un verre de −0,50 δ. Quelle est la réfraction de l'œil (en δ, au centième) ?",
  "reponse": { "valeur": -2.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [1.5, -1, 0],
  "explication": "Distance de travail : [[1|0,5]] = 2,00 δ\nR = verre − [[1|d]] = −0,50 − 2,00 = −2,50 δ",
    surLaCopie: "R = verre − [[1|d]] = −0,50 − [[1|0,50]] = −0,50 − 2,00 = −2,50 δ\nL'œil est myope de 2,50 δ.",
  "indice": "R = verre au point neutre − [[1|d]], avec d en mètres.",
  "erreurs": [
    { "valeur": 1.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-315", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "Au frontofocomètre, un verre de +8,00 δ est décentré de 3 mm. Quel effet prismatique mesure-t-on (en Δ, au dixième) ?",
  "reponse": { "valeur": 2.4, "unite": "Δ", "decimales": 1, "signe": false },
  "fausses": [24, 2.7, 2.8],
  "explication": "Règle de Prentice : P = c × D avec c en cm.\nP = 0,3 × 8,00 = 2,4 Δ",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,3 × 8,00 = 2,4 Δ",
  "indice": "Convertis 3 mm en cm, puis multiplie par la puissance.",
  "erreurs": [
    { "valeur": 24, "type": "unite", "message": "Tu as multiplié par 3 mm. Convertis le décentrement en centimètres." }
  ]
},
{
  "id": "U43-316", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "difficile",
  "question": "Au frontofocomètre, le centre optique d'un verre de −2,00 δ est à 4 mm du point de mesure, du côté nasal. Quel effet prismatique mesure-t-on au point de mesure ?",
  "choix": [
    "0,8 Δ, base temporale",
    "0,8 Δ, base nasale",
    "8 Δ, base temporale",
    "0,5 Δ, base temporale"
  ],
  "bonne": 0,
  "explication": "Prentice : P = 0,4 × 2,00 = 0,8 Δ.\nPour un verre divergent, la base du prisme est tournée à l'opposé du centre optique. Le centre optique est du côté nasal : la base est temporale.",
    surLaCopie: "Prentice : P = c (cm) × ∣D∣ = 0,4 × 2,00 = 0,8 Δ\nVerre divergent : la base est à l'opposé du centre optique, situé du côté nasal.\nEffet mesuré : 0,8 Δ base temporale.",
  "indice": "Un verre divergent est fait de deux prismes accolés par leur sommet. Où est la base par rapport au centre optique ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Pour un verre divergent, la base est tournée à l'opposé du centre optique, pas vers lui." },
    "2": { "type": "unite", "message": "Tu as oublié de convertir 4 mm en 0,4 cm avant de multiplier." }
  }
},
{
  "id": "U43-317", "epreuve": "U43", "theme": "Mécanismes de réglage", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Un pignon de 15 dents engrène sur une roue de 45 dents. Le pignon tourne à 90 tours par minute. À quelle vitesse tourne la roue (en tr/min) ?",
  "reponse": { "valeur": 30, "unite": "tr/min", "decimales": 0, "signe": false },
  "fausses": [270, 60, 45],
  "explication": "Les dents défilent à la même vitesse : 90 × 15 = N × 45.\nN = [[90 × 15|45]] = 30 tr/min. La roue a plus de dents : elle tourne plus lentement.",
    surLaCopie: "Le même nombre de dents défile sur les deux roues : N₁ × Z₁ = N₂ × Z₂\nN₂ = [[90 × 15|45]] = 30 tr/min",
  "indice": "Le nombre de dents qui passent par minute est le même pour les deux pièces.",
  "erreurs": [
    { "valeur": 270, "type": "notion", "message": "Tu as inversé le rapport. La roue, qui a plus de dents, tourne moins vite." }
  ]
},
{
  "id": "U43-318", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Dans l'espace d'étude, la lucarne est à 100 mm du centre de la pupille et le demi-champ angulaire doit être de 6°. Quel diamètre doit avoir la lucarne (en mm, au dixième) ?",
  "reponse": { "valeur": 21, "unite": "mm", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [10.5, 5.3, 42],
  "explication": "Rayon de la lucarne = 100 × tan 6° ≈ 10,5 mm.\nDiamètre = 2 × 10,5 ≈ 21,0 mm.",
    surLaCopie: "Rayon de la lucarne = 100 × tan 6° ≈ 10,5 mm\nDiamètre = 2 × 10,5 = 21,0 mm",
  "indice": "Le rayon de la lucarne est la distance multipliée par la tangente du demi-champ. N'oublie pas le diamètre.",
  "erreurs": [
    { "valeur": 10.5, "type": "notion", "message": "10,5 mm est le rayon de la lucarne. On demande son diamètre." }
  ]
},
{
  "id": "U43-319", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Quand la lucarne est exactement dans un plan conjugué de l'objet, comment sont le champ de pleine lumière et le champ total ?",
  "choix": ["Ils sont confondus : il n'y a pas de champ de contour","Le champ de pleine lumière est nul, seul le champ total existe","Le champ total est infini","Ils sont toujours très différents"],
  "bonne": 0,
  "explication": "Dans un plan image, le diaphragme coupe net tous les faisceaux en même temps : le bord du champ est net, le champ de pleine lumière et le champ total coïncident, il n'y a pas de zone de contour.",
  "indice": "Un bord net signifie qu'il n'y a pas de zone intermédiaire dégradée."
},
{
  "id": "U43-320", "epreuve": "U43", "theme": "Étude des champs", "session": "complément", "difficulte": "moyen",
  "question": "Que gagne-t-on en agrandissant la pupille d'entrée d'un instrument ?",
  "choix": ["Plus de lumière et un meilleur pouvoir de résolution","Un champ de pleine lumière plus grand, donc des bords mieux éclairés","Un grossissement plus fort","Un cercle oculaire plus petit"],
  "bonne": 0,
  "explication": "Une pupille plus grande collecte plus de lumière et diminue l'effet de la diffraction, donc améliore la résolution. En revanche, le champ de pleine lumière diminue et le cercle oculaire s'agrandit.",
  "indice": "Plus de surface collectrice donne plus de lumière. Pense aussi à la diffraction.",
  "erreurs": {
    "1": { "type": "notion", "message": "C'est l'inverse : une pupille plus grande réduit le champ de pleine lumière." }
  }
},
{
  "id": "U43-321", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "moyen",
  "type": "calcul",
  "question": "À f/2, un temps de pose de 1/800 s donne la bonne exposition. À f/4, on veut la même exposition. Quel temps de pose faut-il, écrit 1/x s ? Donne x.",
  "reponse": { "valeur": 200, "unite": "", "decimales": 0, "signe": false },
  "fausses": [3200, 400, 1600],
  "explication": "Passer de f/2 à f/4 divise l'éclairement par 4. Il faut poser 4 fois plus longtemps : [[4|800]] = [[1|200]] s.",
    surLaCopie: "L'éclairement varie comme [[1|N²]] : ([[4|2]])² = 4\nIl est divisé par 4, il faut donc poser 4 fois plus longtemps.\nt = [[4|800]] = [[1|200]] s, donc x = 200",
  "indice": "Un diaphragme deux fois plus petit en diamètre laisse passer quatre fois moins de lumière.",
  "erreurs": [
    { "valeur": 3200, "type": "notion", "message": "Tu as raccourci le temps de pose. Avec moins de lumière, il faut poser plus longtemps." }
  ]
},
{
  "id": "U43-322", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "facile",
  "type": "calcul",
  "question": "Une loupe a une focale de 20 mm. Quel est son grossissement commercial (distance de référence 250 mm), au dixième ?",
  "reponse": { "valeur": 12.5, "unite": "", "decimales": 1, "signe": false },
  "fausses": [50, 5, 8],
  "explication": "G = [[250|f']] = [[250|20]] = 12,5.",
    surLaCopie: "Gc = [[250|f']] = [[250|20]] = 12,5, avec f' en millimètres.",
  "indice": "G = 250 mm divisé par la focale en mm.",
  "erreurs": [
    { "valeur": 0.08, "type": "notion", "message": "Tu as divisé la focale par 250. C'est l'inverse." }
  ]
},
{
  "id": "U43-323", "epreuve": "U43", "theme": "Grossissement et photo", "session": "complément", "difficulte": "difficile",
  "type": "calcul",
  "question": "Un objectif de focale 200 mm photographie une cible de 1 m de haut située à 20 m de la lentille. Quelle est la hauteur de l'image sur le capteur (en mm, au mm près) ?",
  "reponse": { "valeur": 10, "unite": "mm", "decimales": 0, "signe": false, "tolerance": 0.5 },
  "fausses": [20, 11, 100],
  "explication": "[[1|OA']] = [[1|200]] − [[1|20 000]] (en mm) donne OA' ≈ 202 mm.\nγ = [[OA'|OA]] ≈ −0,0101, donc la hauteur est 1 000 × 0,0101 ≈ 10 mm. L'image est renversée.",
    surLaCopie: "[[1|OA']] = [[1|200]] + [[1|−20 000]], donc OA' ≈ 202 mm\nγ = [[OA'|OA]] = [[202|−20 000]] ≈ −0,0101\nHauteur de l'image : 1 000 × 0,0101 ≈ 10 mm. L'image est renversée.",
  "indice": "Cherche OA', puis le grandissement, puis multiplie par la hauteur de l'objet. Garde les mm.",
  "erreurs": [
    { "valeur": 0.01, "type": "unite", "message": "0,01 est un résultat en mètres. Convertis-le en millimètres." }
  ]
},
{
  "id": "U43-324", "epreuve": "U43", "theme": "Vergences et focales", "session": "complément", "difficulte": "facile",
  "question": "Une lentille mince de vergence +4,00 δ forme l'image d'un objet situé à l'infini. Où est cette image ?",
  "choix": [
    "À 25 cm après la lentille",
    "À 4 cm après la lentille",
    "À l'infini",
    "À 25 cm avant la lentille"
  ],
  "bonne": 0,
  "explication": "L'image d'un objet à l'infini est au foyer image : f' = [[1|4,00]] = 0,25 m = 25 cm après la lentille convergente.",
    surLaCopie: "Objet à l'infini : l'image est au foyer image.\nf' = [[1|D]] = [[1|4,00]] = 0,25 m : l'image est à 25 cm après la lentille.",
  "indice": "Un objet à l'infini donne une image au foyer image, à f' = [[1|D]].",
  "erreurs": {
    "1": { "type": "unite", "message": "4 est la vergence en dioptries, pas une distance en cm. La focale est l'inverse de la vergence." }
  }
},
{
  "id": "U43-325", "epreuve": "U43", "theme": "Œil astigmate", "session": "complément", "difficulte": "moyen",
  "question": "Un œil a pour réfractions principales −1,00 δ et +1,00 δ. Comment nomme-t-on cet astigmatisme ?",
  "choix": ["Astigmatisme mixte","Myopique simple","Myopique composé","Hypermétropique composé"],
  "bonne": 0,
  "explication": "Un méridien est myope (−1,00 δ), l'autre hypermétrope (+1,00 δ) : l'astigmatisme est mixte. Dans les autres cas, les deux méridiens sont du même côté (ou l'un est emmétrope).",
    surLaCopie: "Un méridien est myope (−1,00 δ), l'autre est hypermétrope (+1,00 δ).\nLes deux réfractions sont de signes opposés : l'astigmatisme est mixte.",
  "indice": "Regarde les signes des deux réfractions principales."
},
{
  "id": "U43-356", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-05", "etape": 1,
  "question": "Quelles sont les puissances principales de ce verre ?",
  "choix": [
    "+4,00 δ pour le méridien 90° et +2,50 δ pour le méridien 0°",
    "+4,00 δ pour le méridien 0° et +2,50 δ pour le méridien 90°",
    "+4,00 δ dans un méridien et −1,50 δ dans le méridien perpendiculaire",
    "+5,50 δ pour le méridien 90° et +4,00 δ pour le méridien 0°"
  ],
  "bonne": 0,
  "explication": "Le cylindre n'agit pas le long de son axe : le méridien à 90° garde la sphère, +4,00 δ. Le méridien perpendiculaire (0°, horizontal) reçoit sphère + cylindre : +4,00 + (−1,50) = +2,50 δ.",
    surLaCopie: "Méridien 90° (l'axe) : D = S = +4,00 δ\nMéridien 0° : D = S + C = 4,00 + (−1,50) = +2,50 δ",
  "indice": "Le cylindre n'agit pas dans la direction de son axe. Où agit-il ?",
  "erreurs": {
    "1": { "type": "notion", "message": "Tu as inversé les méridiens : le cylindre n'agit pas dans la direction de son axe." }
  }
},
{
  "id": "U43-357", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "difficile",
  "cas": "CAS-U43-05", "etape": 2,
  "type": "calcul",
  "question": "Le centre optique est décalé horizontalement de 5 mm par rapport au point de mesure. Quel effet prismatique mesure-t-on (en Δ, au centième) ?",
  "reponse": { "valeur": 1.25, "unite": "Δ", "decimales": 2, "signe": false },
  "fausses": [2, 12.5, 1.75],
  "explication": "Le décentrement est horizontal : on utilise la puissance du méridien horizontal (0°), +2,50 δ.\nPrentice : P = c × D = 0,5 × 2,50 = 1,25 Δ (c en cm).",
  "indice": "Pour un décentrement horizontal, prends la puissance du méridien horizontal, pas celle de la sphère.",
  "surLaCopie": "Le décentrement est horizontal : on prend la puissance du méridien horizontal, +2,50 δ.\nP = c × D = 0,5 × 2,50 = 1,25 Δ.",
  "erreurs": [
    { "valeur": 2, "type": "notion", "message": "Tu as pris la puissance de l'autre méridien (+4,00 δ). Un décentrement horizontal agit avec le méridien horizontal." },
    { "valeur": 12.5, "type": "unite", "message": "Tu as multiplié par 5 mm. Convertis le décentrement en centimètres." }
  ]
},
{
  "id": "U43-358", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-05", "etape": 3,
  "question": "Le centre optique est du côté temporal du point de mesure. Quelle est la base du prisme mesuré ?",
  "choix": [
    "Base temporale",
    "Base nasale",
    "Base verticale, tournée vers le haut",
    "Il n'y a pas de base : l'effet prismatique est nul"
  ],
  "bonne": 0,
  "explication": "Le verre est globalement convergent (+4,00 et +2,50 δ). Pour un verre convergent, la base du prisme est tournée vers le centre optique : ici, côté temporal.",
    surLaCopie: "Le verre est convergent dans le méridien horizontal (+2,50 δ) : la base du prisme est tournée vers le centre optique.\nLe centre optique est du côté temporal : la base est temporale.",
  "indice": "Un verre convergent est fait de deux prismes accolés par leur base. Vers où est tournée la base, par rapport au centre optique ?",
  "erreurs": {
    "1": { "type": "notion", "message": "La base nasale conviendrait à un verre divergent. Les deux puissances de ce verre sont positives." }
  }
},
{
  "id": "U43-359", "epreuve": "U43", "theme": "Frontofocomètre", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-05", "etape": 4,
  "type": "calcul",
  "question": "On veut au contraire un effet prismatique horizontal de 1,00 Δ au point de mesure. À quelle distance horizontale du point de mesure faut-il placer le centre optique (en mm, au dixième) ?",
  "reponse": { "valeur": 4, "unite": "mm", "decimales": 1, "signe": false },
  "fausses": [2.5, 0.4, 2.8],
  "explication": "c = [[P|D]] avec la puissance du méridien horizontal : [[1,00|2,50]] = 0,4 cm = 4,0 mm.",
  "indice": "c (en cm) = [[P|D]], avec D la puissance du méridien horizontal. Convertis ensuite en mm.",
  "surLaCopie": "c = P / D = 1,00 / 2,50 = 0,4 cm.\nLe centre optique doit être à 4 mm du point de mesure.",
  "erreurs": [
    { "valeur": 0.4, "type": "unite", "message": "0,4 est en centimètres. Convertis en millimètres." },
    { "valeur": 2.5, "type": "notion", "message": "Tu as inversé la division. c = P ÷ D, et non D ÷ P." }
  ]
},
{
  "id": "U43-360", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "facile",
  "cas": "CAS-U43-06", "etape": 1,
  "type": "calcul",
  "question": "Quelle est la distance de travail, exprimée en dioptries (en δ, au centième) ?",
  "reponse": { "valeur": 2, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [0.5, 1.5, 1],
  "explication": "[[1|d]] = [[1|0,5]] = 2,00 δ, avec d en mètres.",
  "indice": "La distance de travail en dioptries est l'inverse de la distance en mètres.",
  "surLaCopie": "d = 50 cm = 0,50 m\n1/d = 1/0,50 = 2,00 δ",
  "erreurs": [
    { "valeur": 0.5, "type": "unite", "message": "0,50 est la distance en mètres. En dioptries, on prend son inverse." }
  ]
},
{
  "id": "U43-361", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-06", "etape": 2,
  "type": "calcul",
  "question": "Quelle est la réfraction du méridien horizontal (en δ, au centième) ?",
  "reponse": { "valeur": 1.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [5.5, 3, -1.5],
  "explication": "R = verre au point neutre − [[1|d]] = +3,50 − 2,00 = +1,50 δ.",
  "indice": "R = verre au point neutre − distance de travail en dioptries.",
  "surLaCopie": "R = verre − 1/d = +3,50 − 2,00 = +1,50 δ",
  "erreurs": [
    { "valeur": 5.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-362", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-06", "etape": 3,
  "type": "calcul",
  "question": "Quelle est la réfraction du méridien vertical (en δ, au centième) ?",
  "reponse": { "valeur": 3.5, "unite": "δ", "decimales": 2, "signe": true },
  "fausses": [7.5, 5, 4.5],
  "explication": "R = verre au point neutre − [[1|d]] = +5,50 − 2,00 = +3,50 δ.",
  "indice": "Même calcul que pour le méridien horizontal, avec le verre du méridien vertical.",
  "surLaCopie": "R = verre − 1/d = +5,50 − 2,00 = +3,50 δ",
  "erreurs": [
    { "valeur": 7.5, "type": "signe", "message": "Tu as ajouté la distance de travail. Elle se retranche : R = verre − 1/d." }
  ]
},
{
  "id": "U43-363", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "facile",
  "cas": "CAS-U43-06", "etape": 4,
  "type": "calcul",
  "question": "Quel est l'astigmatisme de l'enfant, c'est-à-dire l'écart entre les deux méridiens (en δ, au centième) ?",
  "reponse": { "valeur": 2, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [5, 4, 2.5],
  "explication": "Astigmatisme = écart entre les deux réfractions : 3,50 − 1,50 = 2,00 δ. On retrouve aussi l'écart des verres de point neutre : 5,50 − 3,50.",
  "indice": "Soustrais les deux réfractions et garde la valeur positive.",
  "surLaCopie": "Astigmatisme = 3,50 − 1,50 = 2,00 δ",
  "erreurs": [
    { "valeur": 5, "type": "notion", "message": "Tu as additionné les deux réfractions. L'astigmatisme est la différence entre les deux méridiens." }
  ]
},
{
  "id": "U43-364", "epreuve": "U43", "theme": "Skiascopie", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-06", "etape": 5,
  "question": "Comment qualifie-t-on cet astigmatisme ?",
  "choix": [
    "Astigmatisme hypermétropique composé",
    "Astigmatisme myopique composé",
    "Astigmatisme mixte",
    "Hypermétropie sans astigmatisme"
  ],
  "bonne": 0,
  "explication": "Les deux méridiens sont hypermétropes (+1,50 δ et +3,50 δ) et de réfractions différentes : c'est un astigmatisme hypermétropique composé. Il serait mixte si un méridien était myope et l'autre hypermétrope.",
    surLaCopie: "Réfractions : +1,50 δ à l'horizontale, +3,50 δ à la verticale.\nLes deux méridiens sont hypermétropes et différents : l'astigmatisme est hypermétropique composé.",
  "indice": "Regarde les signes des deux réfractions. Sont-ils identiques ?",
  "erreurs": {
    "2": { "type": "notion", "message": "Pour qu'un astigmatisme soit mixte, un méridien doit être myope et l'autre hypermétrope. Ici, les deux ont le même signe." }
  }
},
{
  "id": "U43-365", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-07", "etape": 1,
  "type": "calcul",
  "question": "Où se forme l'image du timbre donnée par la loupe (OA', en mm) ?",
  "reponse": { "valeur": -200, "unite": "mm", "decimales": 0, "signe": true },
  "fausses": [200, -22, -90],
  "explication": "[[1|OA']] = [[1|f']] + [[1|OA]] = [[1|50]] − [[1|40]] = [[4 − 5|200]] = [[−1|200]]\nOA' = −200 mm : l'image est virtuelle, à 200 mm devant la loupe.",
  "indice": "Relation de conjugaison avec OA = −40 mm (objet réel, avant la loupe).",
  "surLaCopie": "1/OA' = 1/50 − 1/40 = −1/200\nOA' = −200 mm : image virtuelle, à 200 mm devant la loupe.",
  "erreurs": [
    { "valeur": 200, "type": "signe", "message": "Le timbre est entre le foyer et la loupe : l'image est virtuelle, donc avant la loupe, avec une position négative." }
  ]
},
{
  "id": "U43-366", "epreuve": "U43", "theme": "Chaîne des conjugués", "session": "complément", "difficulte": "facile",
  "cas": "CAS-U43-07", "etape": 2,
  "type": "calcul",
  "question": "Quel est le grandissement de la loupe pour cet objet ?",
  "reponse": { "valeur": 5, "unite": "", "decimales": 0, "signe": true },
  "fausses": [-5, 4, 6],
  "explication": "γ = [[OA'|OA]] = [[−200|−40]] = +5. L'image est droite et cinq fois plus grande que le timbre.",
  "indice": "γ = [[OA'|OA]], avec les valeurs algébriques des deux positions.",
  "surLaCopie": "γ = OA'/OA = −200 / −40 = +5\nImage droite, 5 fois plus grande.",
  "erreurs": [
    { "valeur": -5, "type": "signe", "message": "Les deux positions sont négatives : leur rapport est positif. L'image est droite." }
  ]
},
{
  "id": "U43-367", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "moyen",
  "cas": "CAS-U43-07", "etape": 3,
  "type": "calcul",
  "question": "Un client emmétrope regarde cette image avec la loupe contre l'œil. Quelle accommodation lui faut-il (en δ, au centième) ?",
  "reponse": { "valeur": 5, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [0.2, 4, 2.5],
  "explication": "L'image est à 200 mm = 0,20 m de l'œil. Accommodation d'un emmétrope = [[1|0,20]] = 5,00 δ.",
  "indice": "L'accommodation d'un emmétrope est l'inverse de la distance de l'image, en mètres.",
  "surLaCopie": "d = 200 mm = 0,20 m\nA = 1/d = 1/0,20 = 5,00 δ",
  "erreurs": [
    { "valeur": 0.2, "type": "notion", "message": "0,2 est la distance en mètres. L'accommodation est son inverse." }
  ]
},
{
  "id": "U43-368", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "cas": "CAS-U43-07", "etape": 4,
  "type": "calcul",
  "question": "Le client myope de −3,00 δ regarde la même image sans lunettes. Quelle accommodation lui faut-il (en δ, au centième) ?",
  "reponse": { "valeur": 2, "unite": "δ", "decimales": 2, "signe": false },
  "fausses": [8, 5, 1],
  "explication": "Vergence de l'image : −5,00 δ. Le remotum du myope correspond déjà à −3,00 δ.\nAccommodation = 5,00 − 3,00 = 2,00 δ.",
  "indice": "Le myope fournit déjà une partie de la puissance : compare la vergence de l'image à celle de son remotum.",
  "surLaCopie": "Vergence de l'image : −5,00 δ ; remotum : −3,00 δ.\nA = 5,00 − 3,00 = 2,00 δ",
  "erreurs": [
    { "valeur": 8, "type": "signe", "message": "Tu as additionné les deux valeurs. La myopie fournit déjà une partie de la puissance : elle se retranche." }
  ]
},
{
  "id": "U43-369", "epreuve": "U43", "theme": "Œil et instrument", "session": "complément", "difficulte": "difficile",
  "cas": "CAS-U43-07", "etape": 5,
  "type": "calcul",
  "question": "À quelle distance de la loupe faut-il placer le timbre pour que le client myope (−3,00 δ) le voie net sans accommoder (en mm, au dixième) ?",
  "reponse": { "valeur": 43.5, "unite": "mm", "decimales": 1, "signe": false, "tolerance": 0.1 },
  "fausses": [50, 58.8, 40],
  "explication": "L'image doit être au remotum : vergence −3,00 δ, soit OA' = −333 mm.\n[[1|OA]] = [[1|OA']] − [[1|f']] = −3,00 − 20,00 = −23,00 δ (en m⁻¹)\nOA = −0,0435 m : le timbre est à 43,5 mm de la loupe, un peu plus près que le foyer (50 mm).",
  "indice": "Écris la relation de conjugaison en dioptries : [[1|OA]] = [[1|OA']] − [[1|f']], avec l'image au remotum.",
  "surLaCopie": "1/OA = 1/OA' − 1/f' = −3,00 − 20,00 = −23,00 δ\nOA = −0,0435 m : le timbre est à 43,5 mm de la loupe.",
  "erreurs": [
    { "valeur": 50, "type": "notion", "message": "50 mm est la focale : à cette distance, l'image serait à l'infini, ce qui convient à un emmétrope, pas au myope." }
  ]
}
);
CAS.push({
  "id": "CAS-U43-05",
  "epreuve": "U43",
  "titre": "Le frontofocomètre de l'atelier",
  "contexte": "Tu contrôles au frontofocomètre le verre droit d'une paire de lunettes reçue d'un client. Il est noté +4,00 (−1,50) à 90°. Le centre optique est décalé horizontalement de 5 mm par rapport au point de mesure, du côté temporal.",
  "annexe": { "titre": "Données", "colonnes": ["Élément", "Valeur"], "lignes": [["Verre droit", "+4,00 (−1,50) à 90°"], ["Décentrement horizontal", "5 mm"], ["Position du centre optique", "côté temporal du point de mesure"]] }
});
CAS.push({
  "id": "CAS-U43-06",
  "epreuve": "U43",
  "titre": "La skiascopie d'une enfant",
  "contexte": "Tu assistes un ophtalmologiste pour la skiascopie d'une enfant de 7 ans, sous cycloplégique : son accommodation est supprimée. L'examen se fait à 50 cm, avec un faisceau divergent (miroir plan).",
  "annexe": { "titre": "Verres au point neutre", "colonnes": ["Méridien", "Verre"], "lignes": [["Horizontal", "+3,50 δ"], ["Vertical", "+5,50 δ"]] }
});
CAS.push({
  "id": "CAS-U43-07",
  "epreuve": "U43",
  "titre": "La loupe du client",
  "contexte": "Un client regarde un timbre avec une loupe de focale 50 mm, qu'il tient contre son œil. Le timbre est à 40 mm de la loupe. Le client est myope de −3,00 δ et enlève ses lunettes pour regarder.",
  "annexe": { "titre": "Données", "colonnes": ["Élément", "Valeur"], "lignes": [["Focale de la loupe", "f' = 50 mm"], ["Position du timbre", "OA = −40 mm"], ["Réfraction du client", "−3,00 δ"], ["Position de la loupe", "contre l'œil"]] }
});

// ---------- Mini-cas de 1re année (annee: 1 dans le CAS.push ; Vergences et focales, Frontofocomètre, Mécanismes de réglage) ----------
QUESTIONS.push(
  {
    id: "U43-370",
    difficulte: "moyen",
    epreuve: "U43",
    theme: "Vergences et focales",
    session: "complément",
    cas: "CAS-U43-08",
    etape: 1,
    type: "calcul",
    question: "On considère le verre comme mince. Calcule sa vergence.",
    reponse: { valeur: 3, unite: "δ", decimales: 2, signe: true },
    fausses: [7, -3, 9],
    erreurs: [{ valeur: 7, type: "notion", message: "Les deux faces sont bombées du même côté : on soustrait [[1|R2]], on ne l'ajoute pas." }],
    explication: "Lentille mince : D = (n − 1) × ([[1|R1]] − [[1|R2]]), rayons en mètres.\nD = 0,5 × ([[1|0,100]] − [[1|0,250]]) = 0,5 × (10 − 4) = 0,5 × 6 = +3,00 δ.\nC'est un ménisque convergent : la face avant est plus bombée que la face arrière.",
    surLaCopie: "Verre mince : D = (n − 1) × ([[1|R1]] − [[1|R2]]), rayons en mètres\nD = 0,5 × ([[1|0,100]] − [[1|0,250]]) = 0,5 × (10 − 4) = +3,00 δ\nLe ménisque est convergent.",
    indice: "Écris les rayons en mètres et garde leurs signes dans la formule des lentilles minces."
  },
  {
    id: "U43-371",
    difficulte: "facile",
    epreuve: "U43",
    theme: "Vergences et focales",
    session: "complément",
    cas: "CAS-U43-08",
    etape: 2,
    type: "calcul",
    question: "Quelle est sa distance focale image f', en centimètres ?",
    reponse: { valeur: 33.3, unite: "cm", decimales: 1, signe: true, tolerance: 0.1 },
    fausses: [-33.3, 30, 3.3],
    erreurs: [{ valeur: 0.3, type: "unite", message: "0,33 est en mètres. Multiplie par 100 pour l'avoir en centimètres." }],
    explication: "f' = [[1|D]] = [[1|3]] m ≈ 0,333 m = 33,3 cm.\nf' est positive : le verre est convergent.",
    surLaCopie: "f' = [[1|D]] = [[1|3,00]] ≈ 0,333 m = 33,3 cm\nf' est positive : le verre est convergent.",
    indice: "La focale est l'inverse de la vergence, en mètres."
  },
  {
    id: "U43-372",
    difficulte: "facile",
    epreuve: "U43",
    theme: "Frontofocomètre",
    session: "complément",
    cas: "CAS-U43-08",
    etape: 3,
    question: "Pour lire la puissance frontale image des lunettes au frontofocomètre, comment pose-t-on le verre ?",
    choix: ["Face avant, convexe, contre l'appui-verre", "Face arrière, celle qui est du côté de l'œil, contre l'appui-verre", "Peu importe : la puissance lue est la même dans les deux sens", "Le verre doit être démonté de la monture et posé à plat"],
    bonne: 1,
    explication: "La puissance frontale image est mesurée depuis le sommet de la face arrière, la face tournée vers l'œil. On pose donc cette face contre l'appui-verre. Pour un verre épais, la puissance lue dans l'autre sens, la frontale objet, n'est pas la même.",
    indice: "La puissance frontale image se compte depuis quelle face du verre ?"
  },
  {
    id: "U43-373",
    difficulte: "moyen",
    epreuve: "U43",
    theme: "Frontofocomètre",
    session: "complément",
    cas: "CAS-U43-08",
    etape: 4,
    contexte: "Au frontofocomètre, le centre optique du verre se trouve 4 mm à côté du point de centrage marqué pour la pupille.",
    type: "calcul",
    question: "Quel effet prismatique le client subira-t-il au point de centrage ?",
    reponse: { valeur: 1.2, unite: "Δ", decimales: 1, signe: false, tolerance: 0.05 },
    fausses: [12, 0.8, 1.3],
    erreurs: [{ valeur: 12, type: "unite", message: "Dans la règle de Prentice, le décentrement est en centimètres : 4 mm = 0,4 cm." }],
    explication: "Règle de Prentice : P = c × D, avec c en centimètres.\nP = 0,4 × 3 = 1,2 Δ.",
    surLaCopie: "Le verre vaut +3,00 δ, et 4 mm = 0,4 cm.\nPrentice : P = c (cm) × ∣D∣ = 0,4 × 3,00 = 1,2 Δ",
    indice: "Règle de Prentice : P (Δ) = c (cm) × D (δ). Convertis d'abord les millimètres."
  },
  {
    id: "U43-374",
    difficulte: "facile",
    epreuve: "U43",
    theme: "Mécanismes de réglage",
    session: "complément",
    cas: "CAS-U43-08",
    etape: 5,
    contexte: "Dans le frontofocomètre, la molette de mesure déplace la mire par un système vis-écrou de pas 0,75 mm.",
    type: "calcul",
    question: "Combien de tours de molette faut-il pour déplacer la mire de 4,5 mm ?",
    reponse: { valeur: 6, unite: "tours", decimales: 0, signe: false },
    fausses: [3, 5, 8],
    explication: "À chaque tour, l'écrou avance d'un pas.\nNombre de tours = [[déplacement|pas]] = [[4,5|0,75]] = 6 tours.",
    surLaCopie: "Système vis-écrou : un tour fait avancer d'un pas.\nN = [[course|pas]] = [[4,5|0,75]] = 6 tours",
    indice: "Un tour de vis fait avancer l'écrou d'un pas."
  }
);

CAS.push({
  id: "CAS-U43-08",
  epreuve: "U43",
  annee: 1,
  titre: "Contrôler un verre à l'atelier",
  contexte: "Une monteuse contrôle les lunettes d'un client avant de les lui remettre. Le verre droit est un ménisque en verre d'indice 1,5. Les deux faces sont bombées vers l'avant.",
  annexe: { titre: "Données", colonnes: ["Élément", "Valeur"], lignes: [["Indice", "n = 1,5"], ["Rayon de la face avant", "R1 = +100 mm"], ["Rayon de la face arrière", "R2 = +250 mm"]] }
});

// ---------- Mini-cas de 1re année, 2e série (annee: 1 ; Chaîne des conjugués) ----------
QUESTIONS.push(
  {
    id: "U43-375",
    difficulte: "facile",
    epreuve: "U43",
    theme: "Chaîne des conjugués",
    session: "complément",
    cas: "CAS-U43-09",
    etape: 1,
    type: "calcul",
    question: "Calcule la position O1A1 de l'image intermédiaire A1B1 donnée par L1.",
    reponse: { valeur: 150, unite: "mm", decimales: 0, signe: true },
    fausses: [30, -150, 125],
    explication: "Relation de Descartes pour L1 :\n[[1|O1A1]] = [[1|f'1]] + [[1|O1A]] = [[1|50]] + [[1|−75]] = [[3 − 2|150]] = [[1|150]]\nO1A1 = +150 mm : l'image intermédiaire est réelle, 150 mm après L1.",
    surLaCopie: "[[1|O1A1]] = [[1|f'1]] + [[1|O1A]] = [[1|50]] + [[1|−75]] = [[1|150]]\nO1A1 = +150 mm : l'image intermédiaire est réelle, 150 mm après L1.",
    indice: "[[1|O1A1]] − [[1|O1A]] = [[1|f'1]], avec O1A négatif."
  },
  {
    id: "U43-376",
    difficulte: "facile",
    epreuve: "U43",
    theme: "Chaîne des conjugués",
    session: "complément",
    cas: "CAS-U43-09",
    etape: 2,
    type: "calcul",
    question: "Calcule le grandissement γ1 de L1.",
    reponse: { valeur: -2, unite: "", decimales: 1, signe: true },
    fausses: [2, -0.5, -3],
    erreurs: [{ valeur: 2, type: "signe", message: "L'image intermédiaire est renversée : γ1 est négatif." }],
    explication: "γ1 = [[O1A1|O1A]] = [[150|−75]] = −2.\nA1B1 est renversée et deux fois plus grande que AB.",
    surLaCopie: "γ1 = [[O1A1|O1A]] = [[150|−75]] = −2\nA1B1 est renversée et deux fois plus grande que AB.",
    indice: "γ = [[OA'|OA]], avec les signes."
  },
  {
    id: "U43-377",
    difficulte: "moyen",
    epreuve: "U43",
    theme: "Chaîne des conjugués",
    session: "complément",
    cas: "CAS-U43-09",
    etape: 3,
    type: "calcul",
    question: "A1B1 sert d'objet à L2. Calcule sa position O2A1.",
    reponse: { valeur: -50, unite: "mm", decimales: 0, signe: true },
    fausses: [50, 350, -350],
    erreurs: [{ valeur: 50, type: "signe", message: "A1 est avant L2 : O2A1 est négatif. C'est un objet réel pour L2." }],
    explication: "Relation de Chasles : O2A1 = O2O1 + O1A1 = −200 + 150 = −50 mm.\nA1B1 est 50 mm avant L2 : c'est un objet réel pour la deuxième lentille.",
    surLaCopie: "Chasles : O2A1 = O2O1 + O1A1 = −200 + 150 = −50 mm\nA1B1 est 50 mm avant L2 : c'est un objet réel pour L2.",
    indice: "Passe de L1 à L2 avec la relation de Chasles : O2A1 = O2O1 + O1A1."
  },
  {
    id: "U43-378",
    difficulte: "moyen",
    epreuve: "U43",
    theme: "Chaîne des conjugués",
    session: "complément",
    cas: "CAS-U43-09",
    etape: 4,
    type: "calcul",
    question: "Calcule la position O2A' de l'image finale.",
    reponse: { valeur: 50, unite: "mm", decimales: 0, signe: true },
    fausses: [17, -50, 39],
    explication: "Relation de Descartes pour L2 :\n[[1|O2A']] = [[1|f'2]] + [[1|O2A1]] = [[1|25]] + [[1|−50]] = [[2 − 1|50]] = [[1|50]]\nO2A' = +50 mm : l'image finale est réelle, 50 mm après L2.",
    surLaCopie: "[[1|O2A']] = [[1|f'2]] + [[1|O2A1]] = [[1|25]] + [[1|−50]] = [[1|50]]\nO2A' = +50 mm : l'image finale est réelle, 50 mm après L2.",
    indice: "Même relation qu'à l'étape 1, avec f'2 et l'objet A1."
  },
  {
    id: "U43-379",
    difficulte: "moyen",
    epreuve: "U43",
    theme: "Chaîne des conjugués",
    session: "complément",
    cas: "CAS-U43-09",
    etape: 5,
    question: "Comment est l'image finale A'B' par rapport à l'objet AB ?",
    choix: ["Renversée et deux fois plus grande", "Droite et deux fois plus grande", "Droite et de même taille", "Renversée et deux fois plus petite"],
    bonne: 1,
    explication: "γ2 = [[O2A'|O2A1]] = [[50|−50]] = −1.\nGrandissement total : γ = γ1 × γ2 = (−2) × (−1) = +2.\nPositif : l'image est droite. Deux lentilles qui renversent chacune donnent une image finale droite.",
    surLaCopie: "γ2 = [[O2A'|O2A1]] = [[50|−50]] = −1\nγ = γ1 × γ2 = (−2) × (−1) = +2\nγ est positif : l'image finale est droite et deux fois plus grande que l'objet.",
    indice: "Calcule γ2, puis multiplie les deux grandissements."
  }
);

CAS.push({
  id: "CAS-U43-09",
  epreuve: "U43",
  annee: 1,
  titre: "Deux lentilles sur le banc d'optique",
  contexte: "En TP, tu montes sur un banc deux lentilles minces convergentes, L1 puis L2, et tu cherches l'image d'un petit objet AB.",
  annexe: { titre: "Montage", colonnes: ["Élément", "Valeur"], lignes: [["L1", "f'1 = 50 mm"], ["L2", "f'2 = 25 mm"], ["Distance entre les lentilles", "O1O2 = 200 mm"], ["Objet", "O1A = −75 mm"]] }
});
