// ==============================================================
//  LES SHORTS · les vidéos de chaque thème
//
//  Quand tu publies un Short, ajoute-le au thème dont il parle :
//     "CODE DE L'ÉPREUVE/Nom exact du thème": [
//       { titre: "Titre court du Short", lien: "lien de la vidéo" },
//     ],
//  Un thème peut avoir plusieurs Shorts : ils s'affichent dans cet ordre
//  (le premier est celui que propose « Voir le Short » après une erreur).
//  L'ancienne forme, un simple lien à la place de la liste, marche encore.
//
//  Le nom du thème doit être écrit EXACTEMENT comme dans le fichier
//  de questions (majuscules et accents compris), par exemple "U5/Worth".
//
//  Liens acceptés :
//   - YouTube Shorts : https://www.youtube.com/shorts/XXXXXXXXXXX
//     → la vidéo se lit directement dans le site
//   - TikTok : https://www.tiktok.com/@opticonversion/video/123...
//     → s'ouvre dans un nouvel onglet
//
//  Couverture d'un Short YouTube (facultative) : img/shorts/<id>.jpg
//  (216 × 384) ; sans elle, la carte garde son fond doré.
//
//  Un thème sans Short n'apparaît pas dans la colonne des Shorts ;
//  une épreuve sans aucun Short n'a ni colonne ni choix de la vue.
// ==============================================================

const VIDEOS = {
  // Analyse de la vision
  "U5/Worth": [
    { titre: "Test de Worth : le piège de la couleur du rond", lien: "https://www.youtube.com/shorts/Y9ruLcf5tkw" },
  ],
  "U5/Masquage et phories": [
    { titre: "Cover test : ça bouge au masquage ou au démasquage ?", lien: "https://www.youtube.com/shorts/HccB9UqR3vs" },
    { titre: "Cover test en vertical : hyperphorie ou hypophorie ?", lien: "https://www.youtube.com/shorts/3bIu4FJbQ-4" },
    { titre: "Cylindre de Maddox : lire la barre et trouver la phorie", lien: "https://www.youtube.com/shorts/12IplNbwkew" },
  ],
  "U5/Anisométropie": [
    { titre: "Aniséiconie : le calcul qui tombe au BTS", lien: "https://www.youtube.com/shorts/dHhOkePsLos" },
    { titre: "Anisométropie : axile ou de puissance ?", lien: "https://www.youtube.com/shorts/Cw48ycI06V4" },
    { titre: "Prentice : l'effet prismatique vertical différentiel", lien: "https://www.youtube.com/shorts/QbceOH1syCs" },
  ],
  "U5/Réfraction": [
    { titre: "Équilibre bioculaire ou binoculaire : ne plus les confondre", lien: "https://www.youtube.com/shorts/QvI8bDKATtM" },
  ],

  // Optique géométrique et physique
  "U42/Champs et diaphragmes": [
    { titre: "Champ de pleine lumière : quelle droite tracer ?", lien: "https://www.youtube.com/shorts/5VFttHPo5vM" },
  ],
  "U42/Conjugaison": [
    { titre: "La chaîne des images d'un instrument", lien: "https://www.youtube.com/shorts/h0mSinieQo8" },
  ],

  // Étude technique des systèmes optiques
  "U43/Étude des champs": [
    { titre: "Pupille ou lucarne : laquelle limite quoi ?", lien: "https://www.youtube.com/shorts/fVhNLeMZ8yU" },
    { titre: "Les quatre champs d'un instrument et leur éclairement", lien: "https://www.youtube.com/shorts/EVkoXQOuxDY" },
  ],

  // Économie-gestion
  "U3/Prix et marges": [
    { titre: "Taux de marque ou taux de marge : le piège du BTS", lien: "https://www.youtube.com/shorts/VvATNXWYghg" },
  ],

  // Mathématiques
  "U41/Statistique": [
    { titre: "Le changement de variable en statistique", lien: "https://www.youtube.com/shorts/t1VNlJu7rYY" },
  ],
  "U41/Fonctions": [
    { titre: "Limite et asymptote : lire le résultat", lien: "https://www.youtube.com/shorts/7rSGvvVrmKU" },
  ],
  "U41/Équations différentielles": [
    { titre: "L'équation différentielle y' + ay = b", lien: "https://www.youtube.com/shorts/kw2SOw2LsEM" },
  ],
};

// Les Shorts d'un thème ("U5/Worth"), toujours sous la forme [{ titre, lien }] ; [] s'il n'y en a pas.
function shortsDu(cle) {
  const v = typeof VIDEOS !== "undefined" ? VIDEOS[cle] : null;
  const liste = Array.isArray(v) ? v : v ? [{ titre: "", lien: v }] : [];
  return liste.filter(s => s && typeof s.lien === "string" && s.lien);
}
