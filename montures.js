// =====================================================================
// Montures à collectionner (décision de David, 10 déc. 2026) : la récompense des missions du jour.
// 42 montures au départ : 24 gagnées par les jours de missions finies (jours 1, 2, 4, 6, 8, puis tous les 3 jours : n°k au jour
// 8 + 3(k-5) dès la n°6, n°24 au jour 65), 6 rares gagnées par la flamme
// (7, 14, 30, 50, 100 jours, puis L'Or le jour de l'examen), 3 spéciales (Trois étoiles, Cinq épreuves, Miroir la secrète),
// 9 paliers (thèmes réussis 5/15/30, niveaux de l'Atelier 5/20/40, définitions sues 20/80/160).
// Depuis le 20 déc. 2026 : 62 montures, + 20 du mode histoire (n°43 à 62, une par palier, gagnée à la case « Fin du palier »).
// Le compagnon choisi (DioSL, Linouche, les 26 personnages ronds) porte la monture choisie partout où il est dessiné.
//
// Chaque monture est dessinée UNE fois, dans le repère de DioSL (yeux en 113 et 187, à la hauteur 117) : moitié gauche
// recopiée en miroir + le pont. Linouche a les yeux 12 plus bas, Kiwi (grenouille) 23 plus haut : la monture est décalée.
// Dessins validés par David (maquettes : notes/maquettes/montures/).
//
// Chargé après diosl-anime.js, linouche-anime.js et compagnons-anime.js (et avant compagnon-vivant.js) :
// il « habille » chaque personnage créé par DioSL.creer, Linouche.creer, Compagnons.creer.
//   Montures.liste · Montures.parN(n) · Montures.gagnees() · Montures.portee() · Montures.porter(n)  (0 = lunettes d'origine)
//   Montures.verifier()   compte le jour de missions, les rares et les spéciales ; rend les nouvelles à montrer
//   Montures.aMontrer() · Montures.vues(liste) · Montures.prochaine()
//   Montures.seule(n, gris) (dessin seul, pour la vitrine) · Montures.dessinFixe(qui, pose, n) (personnage fixe habillé)
//   Montures.habiller(pantin, qui, n) · Montures.gagnerSecrete() · Montures.themesReussis() · Montures.pourResume()
// Stockage : localStorage « montures » (coffre.js, champ Firestore « montures »), fusion entre appareils dans coffre.js.
// =====================================================================
(function () {
  const miroir = g => g + '<g transform="matrix(-1 0 0 1 300 0)">' + g + "</g>";
  const sym = (gauche, centre) => miroir(gauche) + (centre || "");
  const trait = (d, c, l, plus) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"' + (plus || "") + "/>";
  const plein = (d, c, plus) => '<path d="' + d + '" fill="' + c + '"' + (plus || "") + "/>";
  const rond = (x, y, r, c, plus) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (plus || "") + "/>";
  const n1 = v => Math.round(v * 10) / 10;
  // étincelle à 4 branches (la même que celle du site)
  const etincelle = (x, y, s, c) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="' + c + '"/>';
  // reflet discret en haut du verre (moitié gauche : verre centré en 113, 117)
  const reflet = (o) => trait("M122 99 Q130 102 133 109", "#ffffff", 3, ' opacity="' + (o || 0.35) + '"');
  // octogone autour de l'œil gauche
  function octogone(cx, cy, rx, ry) {
    let d = "";
    for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i + Math.PI / 8; d += (i ? "L" : "M") + n1(cx + rx * Math.cos(a)) + " " + n1(cy + ry * Math.sin(a)); }
    return d + "Z";
  }
  // forme « pilote » (goutte) du verre gauche
  const GOUTTE = "M84 101 Q85 91 99 91 L131 91 Q145 91 144 104 Q142 129 124 140 Q106 149 93 138 Q82 127 84 101 Z";
  // forme « œil de chat » du verre gauche (le coin extérieur du haut remonte)
  const CHAT = "M85 110 Q82 93 99 93 L131 96 Q145 97 144 111 Q142 137 116 139 Q90 140 86 124 Z";
  // forme « pantos » : haut presque droit, bas bien rond
  const PANTOS = "M86 100 Q86 92 96 92 L130 92 Q142 92 142 102 Q143 138 114 140 Q86 140 86 100 Z";

  const M = [
    // ------------------------------------------------------------ les premières : simples
    { n: 1, nom: "Fil d'argent", quand: "dès ta 1re mission", famille: "commune",
      svg: sym(rond(113, 117, 28, "none", ' stroke="#c9ced6" stroke-width="4"') + trait("M85 112 L60 104", "#c9ced6", 3.5),
        trait("M141 113 Q150 104 159 113", "#c9ced6", 4)) },
    { n: 2, nom: "Marine", quand: "jour 2", famille: "commune",
      svg: sym('<rect x="83" y="95" width="60" height="45" rx="10" fill="none" stroke="#2b4377" stroke-width="7"/>' + trait("M83 104 L60 99", "#2b4377", 6),
        '<rect x="141" y="104" width="18" height="7" rx="3.5" fill="#2b4377"/>') },
    { n: 4, nom: "Écaille", quand: "jour 6", famille: "commune",
      svg: sym(
        trait(PANTOS, "#8a5428", 9) +
        trait(PANTOS, "#4f2c12", 5, ' stroke-dasharray="7 11 3 15"') +
        trait(PANTOS, "#c08a4e", 3, ' stroke-dasharray="2 19 5 13" stroke-dashoffset="9"') +
        trait("M83 103 L60 98", "#8a5428", 7) + trait("M78 102 L64 99", "#4f2c12", 3, ' stroke-dasharray="4 5"'),
        trait("M140 108 Q150 101 160 108", "#8a5428", 8)) },
    { n: 7, nom: "Cerise", quand: "jour 14", famille: "commune",
      svg: sym(
        plein("M96 94 Q80 90 70 82 Q70 98 86 110 Z", "#c0283a") +
        trait(CHAT, "#c0283a", 8) + trait("M84 106 L60 99", "#c0283a", 6) + reflet(0.3),
        '<rect x="141" y="104" width="18" height="7" rx="3.5" fill="#c0283a"/>') },
    // ------------------------------------------------------------ plus travaillées
    { n: 11, nom: "Pilote", quand: "jour 26", famille: "travaillee",
      svg: sym(
        plein(GOUTTE, "#3f6b4f", ' opacity=".2"') +
        trait(GOUTTE, "#d9b26f", 3.5) + reflet(0.4) +
        '<ellipse cx="139" cy="123" rx="3.5" ry="5" fill="#f3eee4" opacity=".75"/>' + trait("M141 117 L139 121", "#d9b26f", 1.6) +
        trait("M84 99 L60 97", "#d9b26f", 3),
        trait("M138 95 L162 95", "#d9b26f", 3) + trait("M143 106 Q150 101 157 106", "#d9b26f", 3)) },
    { n: 15, nom: "Club", quand: "jour 38", famille: "travaillee",
      svg: sym(
        trait("M88 104 Q84 139 113 140 Q141 139 140 104", "#d9b26f", 3) +
        plein("M82 98 Q82 89 92 89 L138 89 Q146 89 146 97 L146 103 Q140 99 132 101 Q113 97 92 102 Q86 103 82 108 Z", "#1d1d22") +
        rond(90, 95, 2.2, "#d9b26f") + rond(97, 94, 2.2, "#d9b26f") + reflet(0.3) +
        trait("M82 99 L60 96", "#1d1d22", 7),
        trait("M140 104 Q150 99 160 104", "#d9b26f", 3)) },
    { n: 19, nom: "Sapin", quand: "jour 50", famille: "travaillee",
      svg: sym(
        '<rect x="81" y="92" width="64" height="50" rx="16" fill="none" stroke="#2f6a52" stroke-width="12"/>' +
        '<rect x="86.5" y="97.5" width="53" height="39" rx="11" fill="none" stroke="#efe3c8" stroke-width="2.6"/>' +
        plein("M80 96 L88 94 L88 100 L80 101 Z", "#d9b26f") + plein("M80 104 L86 103.5 L86 107 L80 107.5 Z", "#d9b26f") +
        reflet(0.3) + trait("M78 102 L60 97", "#2f6a52", 8) + trait("M74 100 L63 97.5", "#efe3c8", 2),
        '<rect x="141" y="103" width="18" height="9" rx="4.5" fill="#2f6a52"/>' + trait("M144 107.5 L156 107.5", "#efe3c8", 2)) },
    { n: 24, nom: "Rose gold", quand: "jour 65, la dernière des missions", famille: "travaillee",
      svg: sym(
        plein(octogone(113, 117, 31, 28), "#f1a7b5", ' opacity=".2"') +
        trait(octogone(113, 117, 31, 28), "#a8604e", 7) +
        trait(octogone(113, 117, 31, 28), "#dc9a84", 4) +
        trait(octogone(113, 117, 31, 28), "#fbe0d4", 1.6, ' stroke-dasharray="0.1 6"') +
        rond(83.5, 105, 4.2, "#fbeee6") + rond(82.3, 103.8, 1.4, "#ffffff") + reflet(0.4) +
        trait("M81 106 Q72 99 60 101", "#a8604e", 4.5) + trait("M79 104.6 Q71 99.2 61 100.6", "#dc9a84", 2) + rond(70, 100.5, 2, "#fbe0d4"),
        trait("M141 111 Q150 101 159 111", "#a8604e", 5) + trait("M141.5 110 Q150 101.5 158.5 110", "#dc9a84", 2.5) + trait("M144 98 Q150 95 156 98", "#dc9a84", 2.5)) },
    // ------------------------------------------------------------ rares : la flamme
    { n: 25, nom: "Nuit étoilée", quand: "flamme de 7 jours", famille: "rare",
      svg: sym(
        plein("M81 107 Q81 92 97 92 L129 92 Q145 92 145 107 L145 127 Q145 142 129 142 L97 142 Q81 142 81 127 Z", "#9cc3ea", ' opacity=".14"') +
        '<rect x="81" y="92" width="64" height="50" rx="17" fill="none" stroke="#1c2a5a" stroke-width="12"/>' +
        etincelle(92, 94, 0.42, "#f4d27a") + etincelle(127, 140, 0.32, "#f4d27a") +
        rond(110, 92, 1.7, "#f4d27a") + rond(143, 128, 1.5, "#f3eee4") + rond(83, 128, 1.7, "#f3eee4") + rond(102, 141.5, 1.3, "#f4d27a") +
        reflet(0.35) + trait("M78 102 L60 97", "#1c2a5a", 8) + etincelle(70, 99.5, 0.3, "#f4d27a"),
        '<rect x="141" y="103" width="18" height="9" rx="4.5" fill="#1c2a5a"/>' + rond(150, 107.5, 1.6, "#f4d27a")) },
    { n: 27, nom: "Braise", quand: "flamme de 30 jours", famille: "rare",
      svg: sym(
        // trois flammes qui montent du coin extérieur, la plus claire devant
        plein("M96 96 C76 92 62 80 62 60 C70 72 76 72 76 64 C80 78 86 80 88 72 C92 84 98 88 104 92 Z", "#d9442e") +
        plein("M96 96 C82 92 72 84 70 70 C76 78 80 78 82 74 C85 84 90 86 93 82 C95 89 99 91 102 93 Z", "#f0903a") +
        plein("M95 96 C87 93 81 88 79 81 C83 85 86 85 88 83 C90 88 93 90 99 94 Z", "#f6cf5a") +
        trait(CHAT, "#c8402e", 9) + trait(CHAT, "#f0903a", 2.4, ' stroke-dasharray="6 9" opacity=".85"') +
        reflet(0.35) + trait("M84 107 L60 100", "#c8402e", 6) + rond(66, 101.5, 2.2, "#f6cf5a"),
        '<rect x="141" y="104" width="18" height="8" rx="4" fill="#c8402e"/>' + rond(150, 108, 2, "#f6cf5a")) },
    { n: 29, nom: "Prisme", quand: "flamme de 100 jours", famille: "rare",
      svg: sym(
        // la lumière blanche passe dans la monture et se sépare en couleurs, comme dans un prisme
        rond(113, 117, 30, "#e8f6ff", ' opacity=".16"') +
        rond(113, 117, 33, "none", ' stroke="#f2a6c4" stroke-width="3"') +
        rond(113, 117, 30, "none", ' stroke="#f4d27a" stroke-width="3"') +
        rond(113, 117, 27, "none", ' stroke="#a6e3c8" stroke-width="3"') +
        rond(113, 117, 24.2, "none", ' stroke="#9cc3ea" stroke-width="2.4"') +
        plein("M80 105 L86 99 L92 105 L86 111 Z", "#f3f8ff") + plein("M86 99 L92 105 L86 105 Z", "#cfe6ff") +
        reflet(0.45) + trait("M80 106 L60 100", "#e8f6ff", 3.5) + etincelle(38, 94, 0.6, "#f3f8ff") + etincelle(46, 128, 0.34, "#f2a6c4"),
        trait("M144 112 Q150 103 156 112", "#e8f6ff", 4) + plein("M150 97 L154 101 L150 105 L146 101 Z", "#f3f8ff")) },
    { n: 30, nom: "L'Or", quand: "le jour de l'examen", famille: "or",
      svg: sym(
        plein("M81 107 Q81 92 97 92 L129 92 Q145 92 145 107 L145 127 Q145 142 129 142 L97 142 Q81 142 81 127 Z", "#f4d27a", ' opacity=".16"') +
        '<rect x="81" y="92" width="64" height="50" rx="17" fill="none" stroke="#b08130" stroke-width="12"/>' +
        '<rect x="81" y="91" width="64" height="50" rx="17" fill="none" stroke="#e6bf5c" stroke-width="7"/>' +
        '<rect x="81" y="91" width="64" height="50" rx="17" fill="none" stroke="#fff1bf" stroke-width="2" stroke-dasharray="0.1 5.5" stroke-linecap="round"/>' +
        // une petite pierre au coin, taillée en facettes
        plein("M77 97 L84 91 L91 97 L84 105 Z", "#eef7ff") + plein("M77 97 L84 91 L84 97 Z", "#bfdcf5") + plein("M84 97 L91 97 L84 105 Z", "#d6eafc") +
        reflet(0.45) +
        trait("M77 103 L60 98", "#b08130", 8) + trait("M76 102 L61 97.5", "#e6bf5c", 4) +
        etincelle(36, 96, 0.8, "#f4d27a") + etincelle(44, 130, 0.42, "#fff1bf"),
        '<rect x="140" y="102" width="20" height="10" rx="5" fill="#b08130"/>' + '<rect x="141" y="102" width="18" height="6" rx="3" fill="#e6bf5c"/>' +
        plein("M150 96 L155 101 L150 106 L145 101 Z", "#eef7ff") + plein("M150 96 L155 101 L150 101 Z", "#bfdcf5") +
        etincelle(150, 26, 0.55, "#f4d27a")) }
  ];
  // ------------------------------------------------------------ les 18 autres (10 déc. 2026, étape 2)
  function polygone(k, cx, cy, rx, ry, depart) {
    let d = "";
    for (let i = 0; i < k; i++) { const a = (2 * Math.PI / k) * i + (depart || 0); d += (i ? "L" : "M") + n1(cx + rx * Math.cos(a)) + " " + n1(cy + ry * Math.sin(a)); }
    return d + "Z";
  }
  const cadre = (c, ep, rx, plus) => '<rect x="81" y="92" width="64" height="50" rx="' + (rx == null ? 16 : rx) + '" fill="none" stroke="' + c + '" stroke-width="' + ep + '"' + (plus || "") + "/>";
  const pont = (c, h) => '<rect x="141" y="' + (107.5 - (h || 8) / 2) + '" width="18" height="' + (h || 8) + '" rx="' + (h || 8) / 2 + '" fill="' + c + '"/>';
  const teinte = (c, o) => '<rect x="81" y="92" width="64" height="50" rx="16" fill="' + c + '" opacity="' + (o || 0.14) + '"/>';
  const HEX = polygone(6, 113, 117, 31, 27, 0);
  // l'arc du haut d'un cercle de rayon 29 autour de l'œil gauche (pour la monture combinée)
  const ARC_HAUT = "M85.7 107.1 A29 29 0 0 1 140.3 107.1";
  const NOUVELLES = [
    { n: 3, nom: "Moka", famille: "commune",
      svg: sym(rond(113, 117, 28, "none", ' stroke="#8b5a3c" stroke-width="9"') + trait("M86 108 L60 100", "#8b5a3c", 7),
        trait("M140 112 Q150 101 160 112", "#8b5a3c", 7)) },
    { n: 5, nom: "Menthe", famille: "commune",
      svg: sym('<rect x="84" y="94" width="58" height="46" rx="18" fill="none" stroke="#6fc3a0" stroke-width="8"/>' + trait("M83 104 L60 99", "#6fc3a0", 6),
        pont("#6fc3a0", 7)) },
    { n: 6, nom: "Nylor", famille: "commune",
      svg: sym(
        teinte("#e8f6ff", 0.1) +
        trait("M84 119 Q86 141 113 141 Q140 141 142 119", "#e8eef4", 1.6, ' opacity=".75"') +
        trait("M84 119 L84 104 Q84 93 96 93 L130 93 Q142 93 142 104 L142 119", "#1d1d22", 7) +
        trait("M82 101 L60 97", "#1d1d22", 6),
        trait("M142 106 Q150 101 158 106", "#c9ced6", 3)) },
    { n: 8, nom: "Percée", famille: "commune",
      svg: sym(
        '<rect x="83" y="95" width="60" height="45" rx="17" fill="#e8f6ff" opacity=".13"/>' +
        '<rect x="83" y="95" width="60" height="45" rx="17" fill="none" stroke="#e8f6ff" stroke-width="1.6" opacity=".55"/>' +
        reflet(0.45) + rond(86, 104, 2.6, "#c9ced6") + rond(140, 104, 2.6, "#c9ced6") + trait("M85 103 L60 98", "#c9ced6", 3),
        trait("M140 104 Q150 99 160 104", "#c9ced6", 3.2)) },
    { n: 9, nom: "Bleuet", famille: "commune",
      svg: sym(trait(PANTOS, "#3f73b8", 10) + trait(PANTOS, "#a9cbef", 2.4) + trait("M83 103 L60 98", "#3f73b8", 7),
        trait("M140 108 Q150 101 160 108", "#3f73b8", 8)) },
    { n: 10, nom: "Ambre", famille: "commune",
      svg: sym(plein(HEX, "#f2b54a", ' opacity=".14"') + trait(HEX, "#d58a2a", 9) + trait(HEX, "#f2b54a", 3) +
        reflet(0.35) + trait("M81 104 L60 99", "#d58a2a", 7),
        pont("#d58a2a", 8)) },
    { n: 12, nom: "Lavande", famille: "travaillee",
      svg: sym(
        plein("M96 94 Q82 90 74 84 Q74 98 87 108 Z", "#9b84c9") +
        trait(CHAT, "#9b84c9", 8) + plein("M76 92 L81 89 L84 94 L79 97 Z", "#f3eee4") + plein("M83 99 L87 97 L89 101 L85 103 Z", "#f3eee4") +
        reflet(0.35) + trait("M84 106 L60 99", "#9b84c9", 6),
        pont("#9b84c9", 7)) },
    { n: 13, nom: "Corne", famille: "travaillee",
      svg: sym(cadre("#c9b48f", 11, 13) + cadre("#8a6f4a", 4, 13, ' stroke-dasharray="14 6 4 10"') + cadre("#efe3c8", 1.8, 13, ' stroke-dasharray="3 17 8 9" stroke-dashoffset="6"') +
        reflet(0.3) + trait("M78 102 L60 97", "#c9b48f", 8) + trait("M76 101.4 L63 97.8", "#8a6f4a", 2.5, ' stroke-dasharray="5 4"'),
        pont("#c9b48f", 9)) },
    { n: 14, nom: "Bordeaux", famille: "travaillee",
      svg: sym(
        plein(PANTOS, "#e7a2ad", ' opacity=".12"') + trait(PANTOS, "#e7a2ad", 6, ' opacity=".6"') +
        trait("M86 108 L86 100 Q86 92 96 92 L130 92 Q142 92 142 102 L142 108", "#7a1f35", 10) +
        plein("M83 96 L89 95 L89 100 L83 101 Z", "#d9b26f") + reflet(0.35) + trait("M83 102 L60 97", "#7a1f35", 7),
        trait("M140 106 Q150 99 160 106", "#7a1f35", 8)) },
    { n: 16, nom: "Titane", famille: "travaillee",
      svg: sym(
        rond(113, 117, 29, "#cfe6ff", ' opacity=".1"') + rond(113, 117, 29, "none", ' stroke="#7d8fa6" stroke-width="3.6"') +
        rond(84, 110, 3, "#7d8fa6") + rond(84, 110, 1.2, "#e8eef4") +
        '<ellipse cx="139" cy="125" rx="3.5" ry="5" fill="#f3eee4" opacity=".7"/>' + trait("M140.5 116 L139 120", "#7d8fa6", 1.6) +
        reflet(0.4) + trait("M83 110 Q72 101 60 101", "#7d8fa6", 3.2),
        trait("M141 112 Q150 102 159 112", "#7d8fa6", 3.6) + trait("M143.5 104 Q150 99.5 156.5 104", "#7d8fa6", 2.4)) },
    { n: 17, nom: "Moutarde", famille: "travaillee",
      svg: sym(cadre("#d9a520", 11, 12) +
        plein("M80 96 L84 93 L88 96 L84 99 Z", "#e8eef4") + plein("M80 104 L84 101 L88 104 L84 107 Z", "#e8eef4") +
        reflet(0.3) + trait("M78 102 L60 97", "#d9a520", 8),
        pont("#d9a520", 9) + rond(150, 107.5, 1.8, "#e8eef4")) },
    { n: 18, nom: "Laiton", famille: "travaillee",
      svg: sym(
        rond(113, 117, 29, "none", ' stroke="#c7a052" stroke-width="3.4"') +
        trait(ARC_HAUT, "#7a4a24", 10) + trait(ARC_HAUT, "#4f2c12", 5, ' stroke-dasharray="6 9 3 11"') + trait(ARC_HAUT, "#c08a4e", 2.6, ' stroke-dasharray="2 15 4 10" stroke-dashoffset="7"') +
        '<ellipse cx="139" cy="125" rx="3.5" ry="5" fill="#f3eee4" opacity=".7"/>' +
        reflet(0.4) + trait("M84 107 L60 100", "#7a4a24", 6),
        trait("M141 112 Q150 103 159 112", "#c7a052", 3.4)) },
    { n: 20, nom: "Corail", famille: "travaillee",
      svg: sym(rond(113, 117, 30, "none", ' stroke="#e8705a" stroke-width="10"') + rond(113, 117, 26.6, "none", ' stroke="#ffd7c9" stroke-width="2"') +
        plein("M80 103 L85 101 L86 106 L81 108 Z", "#ffd7c9") + reflet(0.35) + trait("M80 106 L60 100", "#e8705a", 7),
        '<rect x="142" y="104" width="16" height="8" rx="4" fill="#e8705a"/>') },
    { n: 21, nom: "Marinière", famille: "travaillee",
      svg: sym(cadre("#f3eee4", 10, 14) + cadre("#24345e", 10, 14, ' stroke-dasharray="4.5 4.5"') +
        reflet(0.3) + trait("M78 102 L60 97", "#24345e", 7) + trait("M66 98.6 L61 97.2", "#d9443a", 7),
        pont("#24345e", 8) + rond(150, 107.5, 2.2, "#d9443a")) },
    { n: 22, nom: "Vitrail", famille: "travaillee",
      svg: sym(cadre("#2f6a8a", 11) +
        cadre("#d9443a", 11, 16, ' stroke-dasharray="14 42"') + cadre("#f2c14e", 11, 16, ' stroke-dasharray="14 42" stroke-dashoffset="-14"') +
        cadre("#4caf7a", 11, 16, ' stroke-dasharray="14 42" stroke-dashoffset="-28"') +
        teinte("#f2c14e", 0.08) + reflet(0.35) + trait("M78 102 L60 97", "#2f6a8a", 8),
        pont("#f2c14e", 9)) },
    { n: 23, nom: "Hublot", famille: "travaillee",
      svg: sym(rond(113, 117, 29, "#cfe6ff", ' opacity=".12"') + rond(113, 117, 29, "none", ' stroke="#b9c0c9" stroke-width="10"') +
        rond(113, 117, 29, "none", ' stroke="#6f7884" stroke-width="4.4" stroke-dasharray="0.1 11.3" stroke-linecap="round"') +
        reflet(0.45) + trait("M80 106 L60 100", "#b9c0c9", 6),
        trait("M141 111 Q150 102 159 111", "#b9c0c9", 6)) },
    // ------------------------------------------------------------ les deux rares qui manquaient
    { n: 26, nom: "Papillon", quand: "flamme de 14 jours", famille: "rare",
      svg: sym(
        // deux ailes de papillon bleu au coin de la monture
        plein("M91 98 C81 79 62 64 52 71 C45 79 58 97 84 105 Z", "#2f6fc2") +
        plein("M89 99 C80 85 67 76 60 80 C56 86 65 96 84 103 Z", "#7ec3ff") +
        plein("M87 107 C72 104 57 110 59 121 C63 130 78 122 89 113 Z", "#2f6fc2") +
        plein("M86 109 C75 108 65 112 66 119 C69 124 79 118 87 112 Z", "#7ec3ff") +
        rond(59, 75, 3, "#f3eee4") + rond(64, 118, 2.3, "#f3eee4") +
        rond(113, 117, 29, "none", ' stroke="#2f6fc2" stroke-width="7"') + reflet(0.4) +
        trait("M85 110 L60 101", "#2f6fc2", 5),
        trait("M141 112 Q150 102 159 112", "#2f6fc2", 6) + rond(150, 104.5, 2.2, "#7ec3ff")) },
    { n: 28, nom: "Perles", quand: "flamme de 50 jours", famille: "rare",
      svg: sym(
        teinte("#f6c9d4", 0.14) +
        cadre("#d8bfc8", 11, 18) +
        cadre("#fffaf5", 7.5, 18, ' stroke-dasharray="0.1 9.4" stroke-linecap="round"') +
        rond(79, 100, 5.5, "#fffaf5") + rond(77.6, 98.4, 1.8, "#ffffff") + rond(79.6, 100.8, 2.2, "#efe1e6") +
        reflet(0.45) + trait("M76 103 L60 98", "#d8bfc8", 6) + etincelle(38, 94, 0.5, "#fffaf5") + etincelle(46, 128, 0.3, "#f6c9d4"),
        pont("#d8bfc8", 9) + rond(150, 102, 4.6, "#fffaf5") + rond(148.8, 100.6, 1.5, "#ffffff")) }
  ];
  M.push(...NOUVELLES);
  // ------------------------------------------------------------ les spéciales (idée de David, 10 déc. 2026)
  const etoile5 = (x, y, r, c) => { let d = ""; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = Math.PI * i / 5 - Math.PI / 2; d += (i ? "L" : "M") + n1(x + rr * Math.cos(a)) + " " + n1(y + rr * Math.sin(a)); } return plein(d + "Z", c); };
  const C5 = ["#d9b26f", "#f09678", "#7aaae6", "#8fc098", "#b2a0e8"];   // U5, U3, U42, U43, U41
  const segments = (r, ep) => C5.map((c, i) => rond(113, 117, r, "none", ' stroke="' + c + '" stroke-width="' + ep + '" stroke-dasharray="' + n1(2 * Math.PI * r / 5 - 4) + " " + n1(2 * Math.PI * r - 2 * Math.PI * r / 5 + 4) + '" stroke-dashoffset="' + n1(-i * 2 * Math.PI * r / 5) + '" transform="rotate(-90 113 117)"')).join("");
  const SPECIALES = [
    { n: 31, nom: "Trois étoiles", quand: "3 étoiles sur tous les tracés de l'Atelier", famille: "speciale",
      svg: sym(
        teinte("#9cc3ea", 0.08) +
        cadre("#f6f1e6", 10, 14) + '<rect x="86.5" y="97.5" width="53" height="39" rx="9.5" fill="none" stroke="#5b8fd0" stroke-width="2.2"/>' +
        // un rayon lumineux qui traverse le coin du verre
        trait("M82 131 L96 140", "#5b8fd0", 2.4) + plein("M96.6 136.6 L101 142.6 L93.6 142.2 Z", "#5b8fd0") +
        etoile5(84, 95, 8, "#f4c64a") + reflet(0.35) +
        trait("M78 102 L60 97", "#f6f1e6", 7) + trait("M70 99.8 L62 97.6", "#5b8fd0", 2.4),
        pont("#f6f1e6", 9) + etoile5(150, 104, 8.5, "#f4c64a")) },
    { n: 32, nom: "Cinq épreuves", quand: "tous les thèmes du QCM réussis", famille: "speciale",
      svg: sym(
        rond(113, 117, 29, "#f3eee4", ' opacity=".07"') + segments(29, 9) + reflet(0.4) + trait("M84 108 L60 100", "#d9b26f", 6),
        trait("M141 112 Q150 103 159 112", "#d9b26f", 6) +
        // une petite médaille sur le pont
        plein("M146 96 L143 88 L148 88 L150 93 L152 88 L157 88 L154 96 Z", "#b2a0e8") +
        rond(150, 101, 6.5, "#f4c64a") + rond(150, 101, 3.4, "#d9a520")) },
    { n: 33, nom: "Miroir", quand: "???", famille: "speciale", secrete: true,
      svg: (() => {
        // grand pilote en chrome, verres miroir irisés en bandes (bleu, violet, rose, orange, or), double pont dont l'arche est à l'envers
        const V = "M80 100 Q81 88 97 88 L133 88 Q147 88 146 102 Q144 131 125 143 Q105 152 91 140 Q79 128 80 100 Z";
        const bandes = [["#2f4fc9", 88], ["#6a46c9", 101], ["#c24a9a", 113], ["#ec7a45", 125], ["#f2be45", 136]]
          .map(([c, y]) => '<rect x="70" y="' + y + '" width="90" height="' + (y === 136 ? 20 : 13) + '" fill="' + c + '"/>').join("");
        const gauche =
          '<clipPath id="verre-miroir"><path d="' + V + '"/></clipPath>' +
          '<g clip-path="url(#verre-miroir)"><g opacity=".6">' + bandes + "</g>" +
          '<path d="M96 150 L140 84 L150 84 L106 150 Z" fill="#ffffff" opacity=".32"/><path d="M84 132 L112 84 L117 84 L89 132 Z" fill="#ffffff" opacity=".22"/></g>' +
          trait(V, "#5d6878", 6) + trait(V, "#eef2f6", 2.4, ' transform="translate(0 -1)"') +
          // petite pierre irisée à la charnière
          plein("M74 95 L80 89 L86 95 L80 102 Z", "#cfe6ff") + plein("M74 95 L80 89 L80 95 Z", "#c24a9a", ' opacity=".7"') + plein("M80 95 L86 95 L80 102 Z", "#2f4fc9", ' opacity=".6"') +
          trait("M76 97 L60 95", "#5d6878", 5) + trait("M75 96 L61 94.2", "#eef2f6", 2) + trait("M64 94.6 L60 94.2", "#1d1d22", 5) +
          etincelle(130, 99, 0.42, "#ffffff");
        return sym(gauche,
          trait("M137 92 L163 92", "#5d6878", 5) + trait("M137.5 91 L162.5 91", "#eef2f6", 2) +
          trait("M144 106 Q150 113 156 106", "#5d6878", 4.5) + trait("M144.5 105.2 Q150 111.6 155.5 105.2", "#eef2f6", 1.8) +
          etincelle(150, 26, 0.5, "#cfe6ff") + etincelle(38, 96, 0.6, "#f2be45") + etincelle(262, 128, 0.42, "#c24a9a"));
      })() }
  ];
  M.push(...SPECIALES);
  // ------------------------------------------------------------ les paliers (décision de David, 10 déc. 2026, nuit)
  // 3 pour les thèmes réussis (série à 80 %), 3 pour les niveaux de l'Atelier réussis, 3 pour les définitions sues
  // (« Je savais »). Dessins validés : notes/maquettes/montures/paliers.png.
  const teinteR = (c, o, rx) => '<rect x="81" y="92" width="64" height="50" rx="' + (rx == null ? 16 : rx) + '" fill="' + c + '" opacity="' + (o || 0.14) + '"/>';
  // une feuille de laurier (ellipse pointue) centrée en x, y, tournée de a degrés
  const feuille = (x, y, a, c) => plein("M-6 0 Q0 -3.2 6 0 Q0 3.2 -6 0 Z", c, ' transform="translate(' + n1(x) + " " + n1(y) + ") rotate(" + n1(a) + ')"');
  // la branche de laurier : des feuilles posées autour du verre gauche, du coin extérieur jusque sous le verre
  function laurier(c) {
    // l'arc va du côté du verre (175°) jusque sous le verre (100°) ; y vers le bas
    const r = 37, pt = d => [113 + r * Math.cos(d * Math.PI / 180), 117 + r * Math.sin(d * Math.PI / 180)];
    const [x0, y0] = pt(175), [x1, y1] = pt(100);
    let s = '<path d="M' + n1(x0) + " " + n1(y0) + " A" + r + " " + r + " 0 0 0 " + n1(x1) + " " + n1(y1) + '" fill="none" stroke="' + c + '" stroke-width="1.6"/>';
    for (let i = 0; i < 6; i++) {
      const d = 172 - 13 * i, [x, y] = pt(d), tg = d - 90;      // direction de la branche (vers le bas du verre)
      s += feuille(x + 4 * Math.cos(d * Math.PI / 180), y + 4 * Math.sin(d * Math.PI / 180), tg + 35, c) +
           feuille(x - 4 * Math.cos(d * Math.PI / 180), y - 4 * Math.sin(d * Math.PI / 180), tg - 35, c);
    }
    return s;
  }
  const PALIERS = [
    // ------------------------------------------------------------ le QCM : thèmes réussis (une série à 80 % ou plus)
    { n: 34, nom: "Coche", quand: "5 thèmes réussis", activite: "themes", palier: 5,
      svg: sym(
        rond(113, 117, 28, "#8fd6ad", ' opacity=".08"') + rond(113, 117, 28, "none", ' stroke="#4f9e76" stroke-width="6"') + reflet(0.35) +
        trait("M84 109 L60 101", "#4f9e76", 5),
        trait("M141 112 Q150 103 159 112", "#4f9e76", 5.5) +
        // une coche sur le coin de chaque cercle, dans le même sens (une coche en miroir ne se lit plus)
        trait("M74 94 L81 101 L94 85", "#8fd6ad", 5.5) + trait("M206 94 L213 101 L226 85", "#8fd6ad", 5.5)) },
    { n: 35, nom: "Quatre choix", quand: "15 thèmes réussis", activite: "themes", palier: 15,
      svg: sym(
        teinteR("#cfe6ff", 0.08, 12) + cadre("#2c3e63", 8, 12) + reflet(0.35) +
        // les quatre réponses sur le haut du cercle : trois ivoire, la bonne en vert
        rond(93, 92, 4.2, "#efe7d6") + rond(105, 92, 4.2, "#efe7d6") + rond(117, 92, 4.2, "#5fd39a") + rond(129, 92, 4.2, "#efe7d6") +
        trait("M80 102 L60 97", "#2c3e63", 6),
        pont("#2c3e63", 8)) },
    { n: 36, nom: "Mention", quand: "30 thèmes réussis", activite: "themes", palier: 30,
      svg: sym(
        plein(PANTOS, "#8fd6ad", ' opacity=".08"') + trait(PANTOS, "#1f6b4f", 8) + reflet(0.4) +
        laurier("#e2bd62") +
        trait("M86 100 L60 96", "#1f6b4f", 6) + trait("M66 97 L60 96", "#e2bd62", 6) +
        etincelle(40, 128, 0.4, "#f4d77a"),
        pont("#1f6b4f", 8) +
        // la rosette dorée sur le pont, avec ses deux rubans
        plein("M146 104 L142 116 L146.5 114 L148.5 118 L150 106 Z", "#c0283a") + plein("M154 104 L158 116 L153.5 114 L151.5 118 L150 106 Z", "#c0283a") +
        rond(150, 101, 7, "#e2bd62") + rond(150, 101, 4.2, "#f4d77a") + rond(150, 101, 1.8, "#c99a35")) },

    // ------------------------------------------------------------ l'Atelier des tracés : niveaux réussis
    { n: 37, nom: "Rayon", quand: "5 niveaux de l'Atelier", activite: "atelier", palier: 5,
      svg: sym(
        rond(113, 117, 28, "#cfe6ff", ' opacity=".1"') + rond(113, 117, 28, "none", ' stroke="#7aaae6" stroke-width="3.5"') + reflet(0.4) +
        trait("M85 110 L60 103", "#7aaae6", 3.5),
        trait("M141 113 Q150 104 159 113", "#7aaae6", 3.5) +
        // un rayon de lumière qui traverse les deux verres, avec sa flèche
        trait("M34 97 L258 97", "#f4c64a", 2.2) + plein("M256 92.5 L265 97 L256 101.5 Z", "#f4c64a")) },
    { n: 38, nom: "Foyer", quand: "20 niveaux de l'Atelier", activite: "atelier", palier: 20,
      svg: sym(
        teinteR("#cfe6ff", 0.1, 20) + cadre("#3d7fd1", 7, 20) + reflet(0.4) +
        // la branche est un petit faisceau : trois rayons partent du verre et se croisent au foyer F, sur la branche
        trait("M81 97 L60 105", "#f4c64a", 2) + trait("M81 105 L60 105", "#f4c64a", 2) + trait("M81 113 L60 105", "#f4c64a", 2) +
        rond(60, 105, 3.6, "#f4c64a") + rond(60, 105, 1.6, "#fff4cf"),
        pont("#3d7fd1", 7)) },
    { n: 39, nom: "Oculaire", quand: "40 niveaux de l'Atelier", activite: "atelier", palier: 40,
      svg: sym(
        // comme l'oculaire d'un instrument d'optique : cercle bleu nuit épais, bague dorée crantée, fin cercle bleu clair
        rond(113, 117, 27, "#cfe6ff", ' opacity=".12"') +
        rond(113, 117, 30, "none", ' stroke="#e2bd62" stroke-width="12" stroke-dasharray="2.2 2.4"') +
        rond(113, 117, 29, "none", ' stroke="#1f3f7a" stroke-width="8"') +
        rond(113, 117, 24.5, "none", ' stroke="#7aaae6" stroke-width="1.8"') + reflet(0.45) +
        trait("M80 106 L60 99", "#1f3f7a", 6) + trait("M66 101 L60 99", "#e2bd62", 6) +
        etincelle(44, 84, 0.45, "#f4c64a") + etincelle(40, 134, 0.3, "#f4c64a"),
        trait("M141 111 Q150 101 159 111", "#1f3f7a", 6.5) + trait("M142.5 109 Q150 101.5 157.5 109", "#e2bd62", 1.8) +
        etincelle(150, 86, 0.4, "#f4c64a")) },

    // ------------------------------------------------------------ les définitions : définitions sues (« Je savais »)
    { n: 40, nom: "Marque-page", quand: "20 définitions sues", activite: "definitions", palier: 20,
      svg: sym(
        plein(PANTOS, "#cfe6ff", ' opacity=".08"') + trait(PANTOS, "#2a3f78", 7) + reflet(0.35) +
        trait("M86 100 L60 96", "#2a3f78", 5.5),
        pont("#2a3f78", 7) +
        // le ruban qui dépasse du verre gauche, comme d'un livre
        plein("M90 128 L99 128 L99 152 L94.5 147 L90 152 Z", "#c0283a") + plein("M90 128 L99 128 L99 132 L90 132 Z", "#8f1d2b")) },
    { n: 41, nom: "Plume", quand: "80 définitions sues", activite: "definitions", palier: 80,
      svg: sym(
        plein(CHAT, "#d9c8f2", ' opacity=".1"') + trait(CHAT, "#4b2a7a", 8) + reflet(0.4) +
        trait("M85 108 L60 101", "#4b2a7a", 6) +
        // la plume dorée qui part du coin de l'œil de chat
        plein("M88 99 C80 86 68 72 50 62 C55 78 68 93 84 104 Z", "#e2bd62") +
        trait("M86 101 C76 88 64 75 52 64", "#a8833a", 1.6) +
        trait("M78 92 L71 93", "#a8833a", 1.1) + trait("M71 84 L64 85", "#a8833a", 1.1) + trait("M64 77 L58 77", "#a8833a", 1.1),
        pont("#4b2a7a", 7)) },
    { n: 42, nom: "Reliure", quand: "160 définitions sues", activite: "definitions", palier: 160,
      svg: sym(
        teinteR("#f2c9b8", 0.1, 14) +
        // cuir bordeaux, filet doré au milieu, coins dorés comme sur la couverture d'un vieux livre
        cadre("#6e1f2e", 12, 14) + cadre("#e2bd62", 1.5, 14) +
        plein("M81 86 L86 92 L81 98 L76 92 Z", "#e2bd62") + plein("M81 136 L86 142 L81 148 L76 142 Z", "#e2bd62") +
        plein("M113 87.5 L116 92 L113 96.5 L110 92 Z", "#e2bd62") + plein("M113 137.5 L116 142 L113 146.5 L110 142 Z", "#e2bd62") +
        reflet(0.4) + trait("M76 101 L60 97", "#6e1f2e", 7) + trait("M66 98.5 L60 97", "#e2bd62", 7) +
        etincelle(40, 84, 0.45, "#f4d77a") + etincelle(48, 136, 0.3, "#f4d77a"),
        pont("#6e1f2e", 10) + trait("M143 107.5 L157 107.5", "#e2bd62", 1.5) + etincelle(150, 82, 0.4, "#f4d77a")) }
  ];
  PALIERS.forEach(m => { m.famille = "palier"; });
  M.push(...PALIERS);

  // ------------------------------------------------------------ le mode histoire (David, 20 déc. 2026, planche validée)
  // Une monture par palier du mode histoire (histoire.js) : 5 épreuves × 4 paliers = n°43 à 62. Gagnée quand la case
  // « Fin du palier » est réussie (3 sur 5, SEUIL d'histoire.js), lue dans le coffre (« histoire », scores par id de case).
  // On ne peut jouer cette case qu'après toutes les autres du palier : la réussir, c'est finir le palier.
  // Les ids des cases de fin (CLES_HISTOIRE) suivent CHEMINS d'histoire.js : node notes/tests/tester-montures-histoire.js
  // dit si l'un d'eux ne correspond plus. Dessins : notes/maquettes/montures/histoire.html.
  const HISTOIRE = (function () {
    const miroir = g => g + '<g transform="matrix(-1 0 0 1 300 0)">' + g + "</g>";
    const sym = (gauche, centre) => miroir(gauche) + (centre || "");
    const deux = (g, dx) => g + '<g transform="translate(' + (dx || 74) + ' 0)">' + g + "</g>";   // même dessin à gauche et à droite, sans miroir
    const trait = (d, c, l, plus) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"' + (plus || "") + "/>";
    const plein = (d, c, plus) => '<path d="' + d + '" fill="' + c + '"' + (plus || "") + "/>";
    const rond = (x, y, r, c, plus) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (plus || "") + "/>";
    const anneau = (r, c, l, plus) => rond(113, 117, r, "none", ' stroke="' + c + '" stroke-width="' + l + '"' + (plus || ""));
    const n1 = v => Math.round(v * 10) / 10;
    const pt = (r, deg) => [n1(113 + r * Math.cos(deg * Math.PI / 180)), n1(117 + r * Math.sin(deg * Math.PI / 180))];
    const etincelle = (x, y, s, c) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="' + c + '"/>';
    const reflet = o => trait("M122 99 Q130 102 133 109", "#ffffff", 3, ' opacity="' + (o || 0.35) + '"');
    const cadre = (c, ep, rx, plus) => '<rect x="81" y="92" width="64" height="50" rx="' + (rx == null ? 16 : rx) + '" fill="none" stroke="' + c + '" stroke-width="' + ep + '"' + (plus || "") + "/>";
    const teinteR = (c, o, rx) => '<rect x="81" y="92" width="64" height="50" rx="' + (rx == null ? 16 : rx) + '" fill="' + c + '" opacity="' + (o || 0.1) + '"/>';
    const teinteO = (c, o, r) => rond(113, 117, r || 28, c, ' opacity="' + (o || 0.1) + '"');
    const pont = (c, h) => '<rect x="141" y="' + (107.5 - (h || 8) / 2) + '" width="18" height="' + (h || 8) + '" rx="' + (h || 8) / 2 + '" fill="' + c + '"/>';
    const pontRond = (c, l) => trait("M141 112 Q150 103 159 112", c, l || 5.5);
    const branche = (c, l, bout) => trait("M85 108 L60 101", c, l || 5.5) + (bout ? trait("M66 102.7 L60 101", bout, l || 5.5) : "");
    const PANTOS = "M86 100 Q86 92 96 92 L130 92 Q142 92 142 102 Q143 138 114 140 Q86 140 86 100 Z";
    const WAYF = "M83 95 L143 93 Q147 93 146 100 Q143 136 117 138 Q91 139 86 118 Z";
    // des graduations sur le cercle du verre, de l'angle a à l'angle b (degrés, y vers le bas : 270 = en haut)
    function graduations(a, b, pas, r1, r2, c, l, grandes) {
      let s = "";
      for (let d = a; d <= b + 0.01; d += pas) {
        const g = grandes && grandes.includes(d), [x1, y1] = pt(r1, d), [x2, y2] = pt(g ? r2 + 3 : r2, d);
        s += trait("M" + x1 + " " + y1 + " L" + x2 + " " + y2, c, g ? l * 1.4 : l);
      }
      return s;
    }
    const arc = (r, a, b) => { const [x0, y0] = pt(r, a), [x1, y1] = pt(r, b); return "M" + x0 + " " + y0 + " A" + r + " " + r + " 0 0 1 " + x1 + " " + y1; };
    const OR = "#e2bd62", OR_CLAIR = "#f4d77a";

      return [
      // ================================================================ U5, Analyse de la vision
      { n: 43, ep: "U5", palier: 1, nom: "Verre d'essai", piece: "La salle d'examen", c: "#4b6a5a",
        svg: sym(
          teinteO("#c5e6d4", 0.08) + anneau(28, "#2f5a48", 7) + reflet(0.35) +
          // les traits gravés d'un verre de la boîte d'essai, et sa petite poignée en bas
          graduations(205, 335, 13, 31, 35, "#c5d6ce", 1.6, [270]) +
          trait("M" + pt(31, 128).join(" ") + " L" + pt(41, 128).join(" "), "#2f5a48", 6.5) +
          branche("#2f5a48"), pontRond("#2f5a48")) },
      { n: 44, ep: "U5", palier: 2, nom: "Rouge-vert", piece: "Le couple oculaire", c: "#704466",
        svg: sym(anneau(27, "#6e3f63", 7) + reflet(0.3) + branche("#6e3f63"),
          pontRond("#6e3f63") +
          // un verre rouge, un verre vert, comme les lunettes du test de Worth ; ses quatre feux sur le pont
          rond(113, 117, 23.5, "#e04a4a", ' opacity=".22"') + rond(187, 117, 23.5, "#4fc27a", ' opacity=".22"') +
          rond(150, 86, 3.6, "#e04a4a") + rond(143.5, 92.5, 3.6, "#4fc27a") + rond(156.5, 92.5, 3.6, "#4fc27a") + rond(150, 99, 3.6, "#f3eee4")) },
      { n: 45, ep: "U5", palier: 3, nom: "Lentille", piece: "Lentilles et anisométropie", c: "#3a7080",
        svg: sym(
          teinteO("#9fe3f0", 0.12, 27) + anneau(27, "#6cc3d3", 2.4) +
          // le haut du cercle épais (comme un nylor), le bas presque invisible ; une lentille de contact sur la charnière
          trait(arc(27, 192, 348), "#2c5b69", 7.5) + reflet(0.4) +
          // une petite lentille de contact posée sur la charnière
          plein("M66 99 A9 7 0 0 1 84 99 Q75 96 66 99 Z", "#9fe3f0") + trait("M69 97 A6 4.5 0 0 1 75 93.3", "#ffffff", 1.2, ' opacity=".8"') +
          trait("M87 106 L60 99", "#2c5b69", 5.5),
          trait("M140 108 Q150 99 160 108", "#2c5b69", 5.5)) },
      { n: 46, ep: "U5", palier: 4, nom: "Papille", piece: "Le fond d'œil", c: "#88553a", fin: true,
        svg: sym(
          teinteO("#f0a060", 0.12, 27) + anneau(28.5, "#7a3f22", 8) + anneau(23.6, OR, 1.8) + reflet(0.4) +
          // la papille dorée sur le haut du cercle, et ses vaisseaux qui partent le long du verre
          trait(arc(28.5, 296, 330), "#f0a060", 1.4) + trait(arc(28.5, 250, 280), "#f0a060", 1.4) +
          rond(pt(28.5, 288)[0], pt(28.5, 288)[1], 5, OR) + rond(pt(28.5, 288)[0], pt(28.5, 288)[1], 2.4, "#fff1c8") +
          branche("#7a3f22", 6, OR) + etincelle(42, 128, 0.42, OR_CLAIR),
          pont("#7a3f22", 8) + trait("M143 107.5 L157 107.5", OR, 1.5) + etincelle(150, 82, 0.42, OR_CLAIR)) },

      // ================================================================ U3, Économie-gestion
      { n: 47, ep: "U3", palier: 1, nom: "Étiquette", piece: "La boutique", c: "#45807a",
        svg: sym(plein(WAYF, "#bde3dd", ' opacity=".08"') + trait(WAYF, "#2a5a53", 8) + reflet(0.35) + trait("M84 102 L60 98", "#2a5a53", 6),
          pont("#2a5a53", 8) +
          // l'étiquette de prix, accrochée à la branche gauche par un fil (seulement à gauche : le « € » se lit à l'endroit)
          trait("M70 100 Q64 108 66 116", "#efe1c4", 1.4) +
          plein("M52 128 L60 117 L82 117 L82 139 L60 139 Z", "#efe1c4") + rond(60, 128, 2, "#2a5a53") +
          '<text x="72" y="133.5" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="900" font-size="15" fill="#2a5a53">€</text>') },
      { n: 48, ep: "U3", palier: 2, nom: "Monnaie", piece: "Les prix et les marges", c: "#4f6488",
        svg: sym(
          teinteR("#d0daec", 0.08, 10) + cadre("#2f3f60", 8, 10) + reflet(0.35) + trait("M81 102 L60 98", "#2f3f60", 6) +
          // une pile de trois pièces sur la charnière
          ['<ellipse cx="73" cy="99" rx="8" ry="3.4" fill="#a8822f"/>', '<ellipse cx="73" cy="97" rx="8" ry="3.4" fill="' + OR + '"/>',
           '<ellipse cx="73" cy="94" rx="8" ry="3.4" fill="#a8822f"/>', '<ellipse cx="73" cy="92" rx="8" ry="3.4" fill="' + OR + '"/>',
           '<ellipse cx="73" cy="89" rx="8" ry="3.4" fill="#a8822f"/>', '<ellipse cx="73" cy="87" rx="8" ry="3.4" fill="' + OR_CLAIR + '"/>'].join(""),
          pont("#2f3f60", 8)) },
      { n: 49, ep: "U3", palier: 3, nom: "Bénéfice", piece: "Les comptes du magasin", c: "#6b7046",
        svg: sym(
          teinteO("#e0e2c8", 0.08, 27) + trait("M86 102 Q86 140 113 140 Q140 140 140 102", "#c9cfa0", 2.2) +
          // monture à sourcils : la barre du haut, épaisse
          trait("M84 101 Q84 92 96 92 L130 92 Q142 92 142 101", "#4a4f2c", 9) + reflet(0.4) + trait("M84 100 L60 96", "#4a4f2c", 6),
          pont("#4a4f2c", 8) +
          // la courbe des ventes qui monte, sur chaque sourcil, dans le même sens (une courbe en miroir descendrait)
          deux(trait("M90 87 L101 83 L110 85.5 L124 77", "#7fd39a", 2.6) + plein("M121 74 L129 74.5 L125.5 81.5 Z", "#7fd39a"))) },
      { n: 50, ep: "U3", palier: 4, nom: "Balance", piece: "Le droit", c: "#7c3b45", fin: true,
        svg: sym(
          plein(PANTOS, "#f2c9cf", ' opacity=".08"') + trait(PANTOS, "#5e1f2c", 8) + reflet(0.4) +
          trait("M86 100 L60 96", "#5e1f2c", 6) + trait("M66 97 L60 96", OR, 6) + etincelle(42, 128, 0.42, OR_CLAIR),
          pont("#5e1f2c", 8) +
          // la balance de la justice, en or, posée sur le pont
          trait("M150 104 L150 76", OR, 2.4) + rond(150, 74, 2.6, OR) + trait("M134 80 L166 80", OR, 2.4) +
          trait("M134 80 L129 92 M134 80 L139 92 M166 80 L161 92 M166 80 L171 92", OR, 1.1) +
          plein("M127.5 92 L140.5 92 Q134 99 127.5 92 Z", OR) + plein("M159.5 92 L172.5 92 Q166 99 159.5 92 Z", OR) +
          trait("M143 104 L157 104", OR, 2.4) + etincelle(176, 70, 0.32, OR_CLAIR)) },

      // ================================================================ U42, Optique géométrique et physique
      { n: 51, ep: "U42", palier: 1, nom: "Convergente", piece: "Les lentilles minces", c: "#4f5b9a",
        svg: sym(
          teinteO("#d4d8f0", 0.08) + anneau(28, "#3e4880", 6) + reflet(0.35) + trait("M86 103 L60 97", "#3e4880", 5.5) +
          // le dessin d'une lentille convergente, à côté de chaque verre
          trait("M75 106 L75 140", OR, 2.6) + trait("M71 110.5 L75 106 L79 110.5", OR, 2.6) + trait("M71 135.5 L75 140 L79 135.5", OR, 2.6),
          pontRond("#3e4880")) },
      { n: 52, ep: "U42", palier: 2, nom: "Doublet", piece: "Loupes, lunettes et doublets", c: "#8a7440",
        svg: sym(
          teinteO("#ece0c2", 0.08) +
          // deux verres collés, deux couleurs : la moitié extérieure claire, la moitié intérieure foncée
          trait(arc(28, 90, 270), "#c9a85a", 7) + trait(arc(28, 270, 450), "#5a4826", 7) + reflet(0.4) +
          rond(pt(28, 270)[0], pt(28, 270)[1], 2.4, "#ece0c2") + rond(pt(28, 90)[0], pt(28, 90)[1], 2.4, "#ece0c2") +
          trait("M86 107 L60 100", "#5a4826", 5.5) + rond(84, 107.5, 3, "#c9a85a"),
          pontRond("#5a4826")) },
      { n: 53, ep: "U42", palier: 3, nom: "Diaphragme", piece: "Champs et ouverture", c: "#3f7356",
        svg: sym(
          teinteO("#cde6d5", 0.08, 26) +
          // les lames d'un diaphragme tout autour du verre
          anneau(30.5, "#7fc79a", 6, ' stroke-dasharray="13 3.5" transform="rotate(8 113 117)"') + anneau(26.5, "#245038", 3) + reflet(0.4) +
          trait("M83 106 L60 99", "#245038", 5.5),
          pontRond("#245038", 5)) },
      { n: 54, ep: "U42", palier: 4, nom: "Anneaux de Newton", piece: "La lumière", c: "#6a4a8f", fin: true,
        svg: sym(
          teinteO("#e0d6f0", 0.08) +
          // les anneaux colorés des interférences, très légers dans le verre
          anneau(7, "#ff8a8a", 1.6, ' opacity=".45"') + anneau(12.5, "#ffd27a", 1.6, ' opacity=".4"') +
          anneau(17.5, "#8adf9c", 1.6, ' opacity=".35"') + anneau(22, "#8ac8ff", 1.6, ' opacity=".35"') +
          anneau(28, "#4a2f6e", 7) + anneau(28, OR, 1.2) + reflet(0.45) +
          branche("#4a2f6e", 6, OR) + etincelle(42, 86, 0.42, OR_CLAIR) + etincelle(46, 136, 0.3, OR_CLAIR),
          pontRond("#4a2f6e", 6) + trait("M142.5 109 Q150 101.5 157.5 109", OR, 1.6) + etincelle(150, 84, 0.42, OR_CLAIR)) },

      // ================================================================ U43, Étude technique des systèmes optiques
      { n: 55, ep: "U43", palier: 1, nom: "Chaîne", piece: "La chaîne des images", c: "#3e6e84",
        svg: sym(
          teinteR("#cfe2ec", 0.08, 18) + cadre("#2a5468", 7, 18) + reflet(0.35) + trait("M81 104 L60 99", "#2a5468", 5.5) +
          // le cordon à perles qui pend de la branche
          trait("M64 100 Q54 124 60 152", "#cfe2ec", 2.6, ' stroke-dasharray="0.1 5.2"'),
          // le pont est fait de deux maillons de chaîne
          '<ellipse cx="145.5" cy="107" rx="6.5" ry="4.2" fill="none" stroke="#cfe2ec" stroke-width="2.6"/>' +
          '<ellipse cx="154.5" cy="107" rx="6.5" ry="4.2" fill="none" stroke="#9ec0d0" stroke-width="2.6"/>') },
      { n: 56, ep: "U43", palier: 2, nom: "Œilleton", piece: "L'instrument et l'œil", c: "#8c513d",
        svg: sym(
          teinteO("#ecd5cb", 0.08, 27) + anneau(27, "#8a4a33", 5) +
          // l'œilleton en caoutchouc, comme sur un oculaire : épais, sur le côté extérieur
          trait(arc(32.5, 110, 250), "#3a2620", 7.5) + trait(arc(32.5, 118, 242), "#5a3a30", 1.6) + reflet(0.4) +
          trait("M82 104 L60 98", "#8a4a33", 5.5),
          pontRond("#8a4a33", 5)) },
      { n: 57, ep: "U43", palier: 3, nom: "Engrenage", piece: "La mécanique", c: "#5d6b78",
        svg: sym(
          teinteR("#d6dde4", 0.08, 12) + cadre("#56626e", 7, 12) + reflet(0.35) + trait("M76 98 L60 96", "#56626e", 5.5) +
          // une roue dentée à la charnière, des vis aux coins du verre
          rond(76, 98, 8.5, "none", ' stroke="#b9c3cc" stroke-width="4.5" stroke-dasharray="3 2.35"') + rond(76, 98, 6, "#b9c3cc") + rond(76, 98, 2.2, "#56626e") +
          [[89, 99], [137, 99], [89, 135], [137, 135]].map(([x, y]) => rond(x, y, 2.3, "#b9c3cc") + trait("M" + (x - 1.4) + " " + (y - 1.4) + " L" + (x + 1.4) + " " + (y + 1.4), "#56626e", 0.9)).join(""),
          pont("#56626e", 8)) },
      { n: 58, ep: "U43", palier: 4, nom: "TABO", piece: "Les appareils de l'opticien", c: "#7d4a6e", fin: true,
        svg: sym(
          teinteO("#e8d3e2", 0.08) + anneau(28, "#5a2f50", 7) + reflet(0.45) +
          // le rapporteur TABO doré sur le haut du verre, de 0 à 180°
          graduations(180, 360, 15, 32, 35, OR, 1.5, [180, 270, 360]) +
          branche("#5a2f50", 6, OR) + etincelle(40, 124, 0.42, OR_CLAIR),
          pontRond("#5a2f50", 6) + trait("M142.5 109 Q150 101.5 157.5 109", OR, 1.6) + etincelle(150, 82, 0.42, OR_CLAIR)) },

      // ================================================================ U41, Mathématiques
      { n: 59, ep: "U41", palier: 1, nom: "Crayon", piece: "Suites et fonctions", c: "#4a6896",
        svg: sym(
          teinteR("#d2dcec", 0.08, 8) + cadre("#2a3e5e", 8, 8) + reflet(0.35) +
          // les graduations d'une règle sur la barre du haut
          [88, 93, 98, 103, 108, 113, 118, 123, 128, 133, 138].map((x, i) => trait("M" + x + " 89 L" + x + " " + (i % 5 === 0 ? 94.5 : 92.5), "#d2dcec", 1.1)).join("") +
          // la branche est un crayon : mine, bois, corps jaune, gomme rose
          trait("M78 100 L62 96", "#f4c64a", 6.5, ' stroke-linecap="butt"') + plein("M78 96.6 L84.5 101.2 L76.7 103.4 Z", "#e9c79b") +
          rond(83.6, 101.3, 1.2, "#2a3e5e") + trait("M62 96 L58 95", "#e78fa0", 6.5),
          pont("#2a3e5e", 8)) },
      { n: 60, ep: "U41", palier: 2, nom: "Intégrale", piece: "Intégrales et équations différentielles", c: "#5e5494",
        svg: sym(
          teinteO("#dcd8f0", 0.08) + anneau(28, "#4a4278", 6.5) + reflet(0.4) + trait("M86 102 L60 96", "#4a4278", 5.5),
          pontRond("#4a4278") +
          // le signe ∫ doré à côté de chaque verre, à l'endroit des deux côtés
          deux(trait("M79 106 Q75 101 73 107 L70 141 Q68 148 63 143", OR, 2.8) + rond(79.5, 106.5, 1.6, OR) + rond(62.5, 142.5, 1.6, OR), 152)) },
      { n: 61, ep: "U41", palier: 3, nom: "Dé", piece: "Statistique et probabilités", c: "#4d7d55",
        svg: sym(teinteR("#efe7d6", 0.06, 10) + cadre("#efe7d6", 8, 10) + trait("M81 102 L60 98", "#efe7d6", 5.5),
          pont("#efe7d6", 8) +
          // les points d'un dé sur le cadre : quatre à gauche, deux à droite
          [[85, 96], [141, 96], [85, 138], [141, 138], [159, 96], [215, 138]].map(([x, y]) => rond(x, y, 3.4, "#1f3a27")).join("") +
          reflet(0.35)) },
      { n: 62, ep: "U41", palier: 4, nom: "Cloche", piece: "Lois, estimation et tests", c: "#8f7a3a", fin: true,
        svg: sym(
          teinteO("#ede2c0", 0.08) + anneau(28, "#6b5520", 7) + reflet(0.45) +
          // la courbe en cloche (loi normale) dorée au-dessus du verre, et l'aire sous la courbe
          plein("M83 92 C99 92 104 70 113 70 C122 70 127 92 143 92 Z", OR, ' opacity=".2"') +
          trait("M83 92 C99 92 104 70 113 70 C122 70 127 92 143 92", OR_CLAIR, 2.6) +
          branche("#6b5520", 6, OR) + etincelle(42, 128, 0.42, OR_CLAIR),
          pontRond("#6b5520", 6) + trait("M142.5 109 Q150 101.5 157.5 109", OR, 1.6) + etincelle(150, 80, 0.42, OR_CLAIR)) }
    ];
  })();
  const CLES_HISTOIRE = {"U5": ["P1-7", "P2-7", "P3-7", "P4-5"], "U3": ["U3-P1-6", "U3-P2-7", "U3-P3-7", "U3-P4-7"], "U42": ["U42-P1-8", "U42-P2-8", "U42-P3-7", "U42-P4-7"], "U43": ["U43-P1-8", "U43-P2-8", "U43-P3-8", "U43-P4-7"], "U41": ["U41-P1-7", "U41-P2-7", "U41-P3-7", "U41-P4-7"]};
  HISTOIRE.forEach(m => { m.famille = "histoire"; m.cle = CLES_HISTOIRE[m.ep][m.palier - 1]; m.quand = "palier " + m.palier + " du mode histoire"; });
  M.push(...HISTOIRE);

  M.sort((a, b) => a.n - b.n);
  // Jours de missions finies pour la n°n (n ≤ 24) : serré au début (1, 2, 4, 6, 8), puis tous les 3 jours (11, 14… 65)
  const jourDe = n => (n <= 5 ? [1, 2, 4, 6, 8][n - 1] : 8 + 3 * (n - 5));
  for (const m of M) if (m.n <= 24) m.quand = m.n === 1 ? "dès ta 1re journée de missions" : "jour " + jourDe(m.n) + " de missions";

  // ---------------------------------------------------------------- les règles
  const TOTAL = M.length;                                  // 62 (42 + les 20 du mode histoire)
  const ORDINAIRES = 24;
  const PALIERS_RARES = { 25: 7, 26: 14, 27: 30, 28: 50, 29: 100 };
  const OR = 30, TROIS_ETOILES = 31, CINQ_EPREUVES = 32, MIROIR = 33;
  // Les paliers par activité, dans l'ordre (le plus facile d'abord) ; chaque monture a son « palier » (nombre à atteindre)
  const ACTIVITES = { themes: [34, 35, 36], atelier: [37, 38, 39], definitions: [40, 41, 42] };
  const parN = {}; M.forEach(m => { parN[m.n] = m; });
  // L'animation de l'écran « Nouvelle monture » : la même pour les n°1 à 27, une à part pour les 3 dernières rares et les spéciales
  const ANIMATION = { 28: "perles", 29: "prisme", 30: "or", 31: "etoiles", 32: "epreuves", 33: "miroir" };
  const animationDe = n => ANIMATION[n] || "normale";
  // Les rangs, par rareté (David, 11 déc. 2026) : une couleur chacun dans la vitrine (style.css, classes rang-…)
  const RANGS = [
    { id: "commune", nom: "Commune", liste: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    { id: "rare", nom: "Rare", liste: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 34, 37, 40,
      43, 44, 45, 47, 48, 49, 51, 52, 53, 55, 56, 57, 59, 60, 61] },
    { id: "epique", nom: "Épique", liste: [25, 26, 27, 35, 38, 41, 46, 50, 54, 58, 62] },
    { id: "legendaire", nom: "Légendaire", liste: [28, 36, 39, 42] },
    { id: "mythique", nom: "Mythique", liste: [29, 30, 31, 32] },
    { id: "secrete", nom: "Secrète", liste: [33] }
  ];
  const rangParN = {};
  RANGS.forEach(r => r.liste.forEach(n => { rangParN[n] = r; }));
  M.forEach(m => { m.rang = (rangParN[m.n] || RANGS[0]).id; });
  const rangDe = n => rangParN[n] || RANGS[0];

  // ---------------------------------------------------------------- l'état (localStorage « montures »)
  // { g: { "n": "AAAA-MM-JJ" } gagnées, j: [jours de missions finies], v: [n déjà montrées], p: portée (0 = d'origine),
  //   pt: heure du choix (le plus récent gagne entre appareils), s: meilleure flamme connue, h: 1 = meilleure flamme passée déjà cherchée }
  const NOMBRES = n => Number.isInteger(n) && n >= 1 && n <= TOTAL;
  function lire() {
    const e = typeof Coffre !== "undefined" ? Coffre.lireJson("montures") : {};
    const g = {};
    for (const [k, v] of Object.entries(e.g && typeof e.g === "object" ? e.g : {})) if (NOMBRES(Number(k)) && typeof v === "string") g[k] = v;
    return {
      g,
      j: Array.isArray(e.j) ? e.j.filter(x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x)) : [],
      v: Array.isArray(e.v) ? e.v.filter(NOMBRES) : [],
      p: NOMBRES(e.p) ? e.p : 0,
      pt: Number(e.pt) || 0,
      s: Number(e.s) || 0,
      h: e.h ? 1 : 0
    };
  }
  function ecrire(e) {
    if (typeof Coffre === "undefined") return;
    Coffre.ecrireJson("montures", e);
    try { window.dispatchEvent(new Event("progression-modifiee")); } catch (x) {}   // compte.js : synchronisation au prochain envoi
  }
  const auj = () => (typeof jourLocal === "function" ? jourLocal() : new Date().toISOString().slice(0, 10));
  const gagnees = () => Object.keys(lire().g).map(Number).sort((a, b) => a - b);
  function portee() { const e = lire(); return e.p && e.g[e.p] ? e.p : 0; }
  function porter(n) {
    const e = lire();
    if (n && !e.g[n]) return;
    e.p = n || 0; e.pt = Date.now();
    ecrire(e);
    document.dispatchEvent(new CustomEvent("monture-changee", { detail: { n: e.p } }));
  }

  // La meilleure flamme de l'élève (même règle que calculerRythme : un jour de pause par semaine garde la série),
  // pour donner d'un coup, à la sortie, les rares déjà méritées
  function meilleureSerie() {
    if (typeof reponsesParJour !== "function" || typeof lireObjectif !== "function") return 0;
    const objectif = lireObjectif() || 10, jours = reponsesParJour();
    const ok = k => { const e = jours[k]; return !!e && (e.ok || e.n >= objectif); };
    const cles = Object.keys(jours).filter(ok).sort();
    if (!cles.length) return 0;
    let meilleure = 0, serie = 0, pauses = new Set();
    const d = new Date(cles[0] + "T12:00:00"), fin = new Date(auj() + "T12:00:00");
    for (; d <= fin; d.setDate(d.getDate() + 1)) {
      const k = rythmeCle(d), semaine = rythmeCle(rythmeLundi(d));
      if (ok(k)) { serie++; meilleure = Math.max(meilleure, serie); continue; }
      if (serie && !pauses.has(semaine) && k !== auj()) { pauses.add(semaine); continue; }
      if (k !== auj()) { serie = 0; pauses = new Set(); }
    }
    return meilleure;
  }

  // Tous les thèmes du QCM (hors cas et entraînement) : « U5/Worth »…
  function tousLesThemes() {
    if (typeof Catalogue === "undefined") return [];
    return [...new Set(Catalogue.ordinaires().map(q => q.epreuve + "/" + q.theme))];
  }
  // Thème réussi = au moins une série du thème finie avec 80 % ou plus (records)
  function themesReussis() {
    const r = typeof Coffre !== "undefined" ? Coffre.lireJson("records") : {}, tous = tousLesThemes();
    const liste = tous.length ? tous : Object.keys(r).filter(k => /^U\d+\/./.test(k) && !/\/(CAS-|examen|sujet)/.test(k));
    return liste.filter(k => Number(r[k]) >= 80).sort();
  }

  // Niveaux de l'Atelier réussis (au moins une étoile), lus dans « traces » : marche aussi sur les pages sans les niveaux
  function niveauxReussis() {
    const t = typeof Coffre !== "undefined" ? Coffre.lireJson("traces") : {};
    return Object.keys(t).filter(id => /^U\d+-\d+$/.test(id) && Number(t[id]) >= 1).length;
  }
  // Définitions sues : marquées « Je savais » et pas retombées dans « à revoir » (tiroir 2 ou plus, definitions.js)
  function definitionsSues() {
    const d = typeof Coffre !== "undefined" ? Coffre.lireJson("definitions") : {};
    return Object.values(d).filter(x => x && typeof x === "object" && (x.b >= 2 || (!(x.b >= 1) && x.s))).length;
  }
  // Le mode histoire : les cases réussies (3 sur 5 ou plus, comme SEUIL dans histoire.js), lues dans « histoire »
  const SEUIL_HISTOIRE = 3;
  function casesHistoire() {
    const h = typeof Coffre !== "undefined" ? Coffre.lireJson("histoire") : {}, sc = h && h.scores && typeof h.scores === "object" ? h.scores : {};
    return Object.keys(sc).filter(k => Number(sc[k]) >= SEUIL_HISTOIRE);
  }
  // Les montures du mode histoire d'une épreuve (« U5 »), dans l'ordre des paliers
  const histoireDe = ep => HISTOIRE.filter(m => m.ep === ep).sort((a, b) => a.palier - b.palier);
  // Où en est l'élève pour chaque activité des paliers
  function compterPaliers() {
    let themes = 0, atelier = 0, definitions = 0;
    try { themes = themesReussis().length; } catch (x) {}
    try { atelier = niveauxReussis(); } catch (x) {}
    try { definitions = definitionsSues(); } catch (x) {}
    return { themes, atelier, definitions };
  }

  // Compte ce qui a été gagné depuis la dernière fois. Rend les montures gagnées pas encore montrées (les plus belles d'abord).
  function verifier() {
    const e = lire(), k = auj();
    // 1. Le jour de missions : les 3 missions du jour faites
    try {
      if (typeof missionsDuJour === "function" && !e.j.includes(k) && missionsDuJour().every(m => m.faite)) e.j.push(k);
    } catch (x) {}
    e.j = [...new Set(e.j)].sort().slice(-400);
    for (let n = 1; n <= ORDINAIRES; n++) if (e.j.length >= jourDe(n) && !e.g[n]) e.g[n] = k;
    // 2. Les rares : la flamme
    let serie = 0;
    try { if (typeof calculerRythme === "function") serie = calculerRythme().serie; } catch (x) {}
    if (!e.h) { try { serie = Math.max(serie, meilleureSerie()); } catch (x) {} e.h = 1; }   // une fois : les rares déjà méritées
    e.s = Math.max(e.s || 0, serie);
    for (const [n, j] of Object.entries(PALIERS_RARES)) if (e.s >= j && !e.g[n]) e.g[n] = k;
    // L'Or : le jour de l'examen (période des écrits), avec une flamme allumée
    try { if (!e.g[OR] && serie >= 1 && typeof calculerExamen === "function" && (calculerExamen() || {}).etat === "pendant") e.g[OR] = k; } catch (x) {}
    // 3. Les spéciales (gagnées pour de bon, même si on ajoute des thèmes ou des niveaux ensuite)
    try {
      if (!e.g[TROIS_ETOILES] && typeof TRACES !== "undefined" && TRACES.length) {
        const t = Coffre.lireJson("traces"), niveaux = TRACES.filter(N => N && N.id && N.epreuve);
        if (niveaux.length && niveaux.every(N => t[N.id] === 3)) e.g[TROIS_ETOILES] = k;
      }
    } catch (x) {}
    try {
      const tous = tousLesThemes();
      if (!e.g[CINQ_EPREUVES] && tous.length) { const r = Coffre.lireJson("records"); if (tous.every(t => Number(r[t]) >= 80)) e.g[CINQ_EPREUVES] = k; }
    } catch (x) {}
    // 4. Les paliers (gagnés pour de bon, même si une définition retombe ensuite dans « à revoir »)
    try {
      const c = compterPaliers();
      for (const [a, liste] of Object.entries(ACTIVITES)) for (const n of liste) if (!e.g[n] && c[a] >= parN[n].palier) e.g[n] = k;
    } catch (x) {}
    // 5. Le mode histoire : la case « Fin du palier » réussie (gagnée pour de bon)
    try {
      const faites = new Set(casesHistoire());
      for (const m of HISTOIRE) if (!e.g[m.n] && faites.has(m.cle)) e.g[m.n] = k;
    } catch (x) {}
    const avant = JSON.stringify(lire());
    if (JSON.stringify(e) !== avant) {
      ecrire(e);
      // la vitrine du profil, si elle est affichée, se redessine (« Mes montures » ouvert pendant le gain)
      try { document.dispatchEvent(new CustomEvent("montures-gagnees")); } catch (x) {}
    }
    return aMontrer();
  }
  // La secrète : le compagnon placé pile à 2f sur le banc d'optique de l'accueil (banc.js)
  function gagnerSecrete() {
    const e = lire();
    if (e.g[MIROIR]) return false;
    e.g[MIROIR] = auj();
    ecrire(e);
    return true;
  }
  // Gagnées pas encore montrées, la plus rare d'abord
  function aMontrer() {
    const e = lire();
    return Object.keys(e.g).map(Number).filter(n => !e.v.includes(n)).sort((a, b) => b - a);
  }
  function vues(liste) {
    const e = lire();
    e.v = [...new Set([...e.v, ...liste.filter(NOMBRES)])].sort((a, b) => a - b);
    ecrire(e);
  }
  // La prochaine monture des missions : { n, restants (jours de missions), ecart (jours entre la précédente et elle : 1, 2 ou 3),
  //   faits (jours faits depuis la précédente), ajd (aujourd'hui compté) }
  function prochaine() {
    const e = lire(), n = e.j.length;
    for (let k = 1; k <= ORDINAIRES; k++) if (!e.g[k]) {
      const restants = Math.max(0, jourDe(k) - n);
      const ecart = k === 1 ? 0 : jourDe(k) - jourDe(k - 1);
      return { n: k, restants, ecart, faits: Math.max(0, ecart - restants), ajd: e.j.includes(auj()) };
    }
    return null;
  }

  // ---------------------------------------------------------------- les dessins posés dans la page
  // Une monture peut avoir un clipPath (les verres de la Miroir) : chaque copie reçoit son propre id,
  // sinon toutes les copies visent la première, et si celle-ci est cachée les verres ne sont plus découpés.
  let nUnique = 0;
  function unique(s) { const k = ++nUnique; return s.replace(/id="([^"]+)"/g, 'id="$1-m' + k + '"').replace(/url\(#([^)]+)\)/g, "url(#$1-m" + k + ")"); }
  const DIOSL_IDS = ["clin-doeil", "choque", "pensif", "bouche-ouverte", "bouche-fermee"];
  const estDioSL = qui => !qui || DIOSL_IDS.includes(qui);
  // Décalage vertical des yeux par rapport à DioSL (Linouche plus bas, Kiwi plus haut)
  const DECALAGE = { renarde: 12, grenouille: -23 };
  const decalage = qui => (estDioSL(qui) ? 0 : DECALAGE[qui] || 0);
  // Le contenu du groupe « lunettes » d'un personnage : deux verres invisibles (class « verre » : ils s'allument en or
  // pendant une série, sauteOr), puis la monture
  function svg(n, qui) {
    const m = parN[n];
    if (!m) return "";
    const dy = decalage(qui);
    return '<g class="monture-portee" data-n="' + n + '"' + (dy ? ' transform="translate(0 ' + dy + ')"' : "") + ">" +
      '<rect class="verre" x="84" y="95" width="58" height="44" rx="16" fill="#d9b26f" fill-opacity="0"/>' +
      '<rect class="verre" x="158" y="95" width="58" height="44" rx="16" fill="#d9b26f" fill-opacity="0"/>' +
      unique(m.svg) + "</g>";
  }
  // La monture seule (vitrine, accueil) ; gris : la silhouette d'une monture pas encore gagnée
  let nSil = 0;
  function seule(n, gris, classe) {
    const m = parN[n];
    if (!m) return "";
    const id = "sil-m" + (++nSil);
    return '<svg class="monture-seule' + (gris ? " grise" : "") + (classe ? " " + classe : "") + '" viewBox="38 52 224 104" overflow="visible" aria-hidden="true" focusable="false">' +
      (gris ? '<filter id="' + id + '"><feFlood flood-color="#4b5366"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#' + id + ')">' : "<g>") +
      unique(m.svg) + "</g></svg>";
  }

  // Habille un personnage animé : remplace le contenu de son groupe « lunettes » (le groupe et ses mouvements restent)
  const ORIGINES = new WeakMap();
  function habiller(p, qui, n) {
    if (!p || !p.svg) return p;
    const g = p.svg.querySelector('[data-p="lunettes"]');
    if (!g) return p;
    if (!ORIGINES.has(g)) ORIGINES.set(g, g.innerHTML);
    g.innerHTML = n ? svg(n, qui) : ORIGINES.get(g);
    p.mettreMonture = x => habiller(p, qui, x);
    return p;
  }
  // Le personnage de l'élève (null = DioSL), comme compagnon() d'essentiel.js
  const quiEstCe = () => (typeof compagnon === "function" ? compagnon() : null);
  // Chaque personnage créé ensuite porte la monture de l'élève, si c'est son compagnon.
  // options.monture : un numéro pour forcer une monture, 0 pour les lunettes d'origine, false pour ne rien toucher.
  function envelopper() {
    const habillerSi = (p, qui, options) => {
      const o = options && options.monture;
      if (o === false) return p;
      if (typeof o === "number") return o ? habiller(p, qui, o) : p;
      const c = quiEstCe();
      const moi = estDioSL(qui) ? estDioSL(c) : qui === c;
      if (!moi || !p || !p.svg) return p;
      VIVANTS.add({ p, qui });                        // changé de monture avec l'élève (profil, écran « Nouvelle monture »)
      const n = portee();
      return n ? habiller(p, qui, n) : p;
    };
    if (window.DioSL && !DioSL.creer.habille) {
      const f = DioSL.creer;
      DioSL.creer = (hote, options) => habillerSi(f(hote, options), null, options);
      DioSL.creer.habille = true;
    }
    if (window.Linouche && !Linouche.creer.habille) {
      const f = Linouche.creer;
      Linouche.creer = (hote, options) => habillerSi(f(hote, options), "renarde", options);
      Linouche.creer.habille = true;
    }
    if (window.Compagnons && !Compagnons.creer.habille) {
      const f = Compagnons.creer;
      Compagnons.creer = (id, hote, options) => habillerSi(f(id, hote, options), id, options);
      Compagnons.creer.habille = true;
    }
  }

  // Les compagnons animés de la page : ils changent de monture dès que l'élève en porte une autre
  const VIVANTS = new Set();
  document.addEventListener("monture-changee", e => {
    const n = (e.detail && e.detail.n) || 0;
    VIVANTS.forEach(v => { if (!v.p.svg.isConnected) VIVANTS.delete(v); else habiller(v.p, v.qui, n); });
  });

  // Le personnage en dessin fixe (images, animations coupées), habillé de la monture n (par défaut, celle de l'élève
  // si c'est son compagnon). Rend du texte SVG, ou null si son moteur n'est pas chargé sur la page.
  const EXPRESSIONS_POSES = { "clin-doeil": "clinDoeil", pensif: "pensif", "bouche-ouverte": "ravi", "bouche-fermee": "neutre", choque: "choque" };
  function dessinFixe(qui, pose, n) {
    const e = EXPRESSIONS_POSES[pose] || pose || "neutre";
    let s, cadre;
    if (estDioSL(qui)) { if (!window.DioSL) return null; s = DioSL.dessin(DioSL.EXPRESSIONS.includes(e) ? e : "neutre"); cadre = "20.5 8 259 285"; }
    else if (qui === "renarde") { if (!window.Linouche) return null; s = Linouche.dessin(Linouche.EXPRESSIONS.includes(e) ? e : "neutre"); cadre = "20 2 260 286"; }
    else if (window.Compagnons && Compagnons.existe(qui)) { s = Compagnons.dessin(qui, e); cadre = Compagnons.cadre(qui) || "20 2 260 286"; }
    else return null;
    if (n === undefined) n = (estDioSL(qui) ? estDioSL(quiEstCe()) : qui === quiEstCe()) ? portee() : 0;
    if (n) {
      const a = s.indexOf('data-p="lunettes"'), debut = s.indexOf(">", a) + 1, fin = s.indexOf("</g>", debut);
      if (a > 0 && fin > debut) s = s.slice(0, debut) + svg(n, qui) + s.slice(fin);
    }
    return unique(s.replace(/viewBox="[^"]*"/, 'viewBox="' + cadre + '"'));
  }
  // Le même dessin en adresse d'image (pour un <img> qu'on garde : banc d'optique, photo du profil). null sans moteur.
  function srcFixe(qui, pose, n) {
    const s = dessinFixe(qui, pose, n);
    if (!s) return null;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(/^<svg[^>]*xmlns=/.test(s) ? s : s.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
  }
  // Remplace une image du compagnon (<img data-pose>) par son dessin fixe habillé
  function remplacerImage(img, qui, n) {
    const s = dessinFixe(qui, img.dataset.pose || "bouche-fermee", n);
    if (!s) return null;
    const span = document.createElement("span");
    span.className = img.className + " dessin-monture";
    if (img.getAttribute("style")) span.setAttribute("style", img.getAttribute("style"));
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = s;
    img.replaceWith(span);
    return span;
  }
  // Le bloc de l'accueil, sous les missions du jour : la prochaine monture en silhouette et ce qu'il reste à faire.
  // Un lien vers la vitrine du profil. null quand les 24 montures des missions sont gagnées.
  function blocProchaine() {
    const p = prochaine();
    if (!p) return null;
    const a = document.createElement("a");
    a.className = "prochaine-monture";
    a.href = "compte.html#montures";
    let phrase;
    if (p.n === 1) phrase = p.ajd ? "<b>Ta première monture t'attend.</b> Ouvre ta vitrine." : "<b>Finis les 3 missions du jour</b> pour gagner ta première monture.";
    else if (p.restants === 0) phrase = "<b>Ta nouvelle monture t'attend</b> dans ta vitrine.";
    else phrase = "<b>Encore " + p.restants + (p.restants > 1 ? " jours" : " jour") + " de missions</b> avant ta prochaine monture." +
      (p.ajd ? " Celui d'aujourd'hui est compté." : "");
    const points = p.n === 1 ? "" : '<span class="points" aria-hidden="true">' + Array.from({ length: p.ecart }, (_, i) => "<i" + (i < p.faits ? ' class="ok"' : "") + "></i>").join("") + "</span>";
    a.innerHTML = seule(p.n, true) + "<span><p>" + phrase + "</p>" + points + "</span>";
    a.setAttribute("aria-label", a.textContent.trim() + " Voir ta vitrine de montures.");
    return a;
  }
  // Ce qui part dans le résumé des amis et la liste de la classe : les montures gagnées, la portée, les thèmes réussis
  function pourResume() { return { montures: gagnees(), portee: portee(), themes: themesReussis() }; }

  envelopper();
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Animations coupées : compagnon-vivant.js laisse les images en haut des pages ; elles sont remplacées par le dessin fixe
  function apresChargement() {
    envelopper();
    const n = portee();
    if (!n) return;
    if (calme()) document.querySelectorAll("img.tete-compagnon[data-pose]").forEach(img => remplacerImage(img, quiEstCe()));
    // Le banc d'optique de l'accueil (banc.js) : l'objet et son image portent la monture (même dessin pour les deux)
    const banc = document.querySelector(".hero-diosl img");
    const src = banc && srcFixe(quiEstCe(), "clin-doeil", n);
    if (src) banc.src = src;
  }
  // Après les autres scripts de la page (un script « defer » tourne avant DOMContentLoaded, l'état est déjà « interactive » :
  // attendre l'événement, sinon accueil.js remet l'image sans monture juste après)
  let fait = false;
  const une = () => { if (!fait) { fait = true; apresChargement(); } };
  if (document.readyState === "complete") une();
  else { document.addEventListener("DOMContentLoaded", une); window.addEventListener("load", une); }

  window.Montures = {
    liste: M, TOTAL, ORDINAIRES, parN: n => parN[n], jourDe, animationDe, PALIERS_RARES,
    lire, gagnees, portee, porter, verifier, gagnerSecrete, aMontrer, vues, prochaine, themesReussis, tousLesThemes, pourResume,
    ACTIVITES, compterPaliers, RANGS, rangDe, HISTOIRE: HISTOIRE.map(m => m.n), histoireDe,
    svg, seule, habiller, dessinFixe, srcFixe, remplacerImage, decalage, envelopper, estDioSL, blocProchaine
  };
})();
