// =====================================================================
// Mode histoire (ESSAI, jamais publié) : les décors. Chaque palier est une PIÈCE vue d'en haut, façon plateau de jeu :
// un sol, un mur du fond (avec la porte vers le palier suivant) et des meubles posés à côté du chemin.
// Dessins en formes rondes et en aplats, sans contour, comme DioSL. Les couleurs de chaque pièce sont dans histoire.css
// (.decor-examen, .decor-couple…).
//   mur     : objets accrochés au mur du fond. x = place dans la largeur (0 à 1), l = largeur en px, haut = marge du haut
//   meubles : objets posés au sol. cote = -1 (gauche) ou 1 (droite), rang = à la hauteur de quelle case (0 = la 1re, en bas),
//             l = largeur en px. « nuit » : ce qui reste allumé quand le palier est encore fermé (pièce dans le noir).
// =====================================================================
(() => {
  const NOIR = "#1b1e24", IVOIRE = "#f3eee4", ENCRE = "#21140b", OR = "#d9b26f", GRIS = "#2b303b";
  const BOIS1 = "#c98a4b", BOIS2 = "#a96f3a", BOIS3 = "#7a4d27";
  const VERRE = '#8ccbf2" fill-opacity=".55';
  const ombre = (cx, cy, rx, ry) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#000" fill-opacity=".28"/>';
  const lettres = '<g fill="' + ENCRE + '" font-family="Nunito, sans-serif" font-weight="900" text-anchor="middle">' +
    '<text x="40" y="33" font-size="27">E</text><text x="40" y="54" font-size="17">F P</text><text x="40" y="70" font-size="12">T O Z</text><text x="40" y="82" font-size="8.5">L P E D</text></g>';

  // ----- Palier 1 : la salle d'examen -----
  const FAUTEUIL = (() => {
    const C1 = "#86a091", C2 = "#6a8073", C3 = "#4b5c53";
    return '<svg viewBox="0 0 180 236">' + ombre(88, 222, 76, 11) +
      '<rect x="152" y="6" width="10" height="212" rx="5" fill="' + NOIR + '"/><rect x="140" y="212" width="34" height="9" rx="4.5" fill="' + NOIR + '"/>' +
      '<rect x="46" y="204" width="78" height="16" rx="8" fill="' + C3 + '"/><rect x="73" y="178" width="24" height="32" fill="' + C3 + '"/>' +
      '<rect x="40" y="62" width="90" height="106" rx="28" fill="' + C2 + '"/><rect x="52" y="76" width="66" height="76" rx="20" fill="' + C1 + '"/>' +
      '<rect x="63" y="38" width="44" height="34" rx="14" fill="' + C2 + '"/>' +
      '<rect x="30" y="148" width="110" height="40" rx="18" fill="' + C2 + '"/><rect x="38" y="148" width="94" height="24" rx="12" fill="' + C1 + '"/>' +
      '<rect x="16" y="122" width="24" height="52" rx="11" fill="' + C3 + '"/><rect x="130" y="122" width="24" height="52" rx="11" fill="' + C3 + '"/>' +
      // le réfracteur, au bout de son bras
      '<rect x="80" y="6" width="80" height="10" rx="5" fill="' + NOIR + '"/><rect x="80" y="6" width="10" height="30" rx="5" fill="' + NOIR + '"/>' +
      '<rect x="50" y="30" width="70" height="18" rx="9" fill="' + NOIR + '"/><circle cx="62" cy="52" r="22" fill="' + NOIR + '"/><circle cx="108" cy="52" r="22" fill="' + NOIR + '"/>' +
      '<circle cx="62" cy="52" r="10" fill="' + VERRE + '"/><circle cx="108" cy="52" r="10" fill="' + VERRE + '"/>' +
      '<circle cx="44" cy="40" r="4.5" fill="' + OR + '"/><circle cx="126" cy="40" r="4.5" fill="' + OR + '"/><circle cx="85" cy="39" r="3" fill="' + OR + '"/></svg>';
  })();
  const rangee = (cy, couleur) => [0, 1, 2, 3, 4].map(i => '<circle cx="' + (114 + i * 13) + '" cy="' + cy + '" r="5.6" fill="' + couleur + '"/><circle cx="' + (114 + i * 13) + '" cy="' + cy + '" r="3.5" fill="#cfe6ff"/>').join("");
  const BUREAU = '<svg viewBox="0 0 190 176">' + ombre(95, 164, 88, 10) +
    '<rect x="22" y="104" width="14" height="60" rx="6" fill="' + BOIS3 + '"/><rect x="154" y="104" width="14" height="60" rx="6" fill="' + BOIS3 + '"/>' +
    '<rect x="16" y="98" width="158" height="42" rx="8" fill="' + BOIS2 + '"/><rect x="76" y="116" width="38" height="8" rx="4" fill="' + BOIS3 + '"/>' +
    '<rect x="6" y="88" width="178" height="18" rx="9" fill="' + BOIS1 + '"/>' +
    // la lampe champignon et sa lumière
    '<circle cx="46" cy="52" r="46" fill="#f4d27a" fill-opacity=".14"/>' +
    '<rect x="34" y="80" width="24" height="9" rx="4.5" fill="#a8792f"/><rect x="42" y="56" width="8" height="28" fill="#c98a2b"/>' +
    '<path d="M20 60 a26 26 0 0 1 52 0 Z" fill="#fffaf0"/><rect x="20" y="57" width="52" height="7" rx="3.5" fill="#f4d27a"/>' +
    // la boîte de verres d'essai, ouverte
    '<rect x="100" y="32" width="78" height="46" rx="7" fill="#5a3a22"/>' + rangee(47, OR) + rangee(63, "#d9705f") +
    '<rect x="97" y="72" width="84" height="18" rx="6" fill="' + BOIS3 + '"/></svg>';
  const tabouret = (c1, c2) => '<svg viewBox="0 0 70 86">' + ombre(35, 78, 28, 6) +
    '<rect x="14" y="68" width="42" height="9" rx="4.5" fill="' + GRIS + '"/><rect x="31" y="34" width="8" height="38" fill="' + GRIS + '"/>' +
    '<rect x="8" y="20" width="54" height="20" rx="10" fill="' + c1 + '"/><rect x="13" y="20" width="44" height="9" rx="4.5" fill="' + c2 + '"/></svg>';
  const TABOURET = tabouret("#d9705f", "#e58a78");
  const PLANTE = '<svg viewBox="0 0 80 112">' + ombre(40, 104, 26, 6) +
    '<ellipse cx="40" cy="40" rx="11" ry="30" fill="#5d8a6e"/><ellipse cx="23" cy="48" rx="10" ry="25" transform="rotate(-28 23 48)" fill="#79a78a"/><ellipse cx="57" cy="48" rx="10" ry="25" transform="rotate(28 57 48)" fill="#79a78a"/>' +
    '<path d="M22 72 H58 L54 100 Q53.500 104 50 104 H30 Q26.500 104 26 100 Z" fill="' + BOIS1 + '"/><rect x="18" y="66" width="44" height="10" rx="5" fill="' + BOIS2 + '"/></svg>';
  const GUERIDON = '<svg viewBox="0 0 90 98">' + ombre(45, 90, 30, 6) +
    '<rect x="26" y="82" width="38" height="8" rx="4" fill="' + GRIS + '"/><rect x="41" y="44" width="8" height="42" fill="' + GRIS + '"/><rect x="8" y="36" width="74" height="12" rx="6" fill="' + BOIS1 + '"/>' +
    // la lunette d'essai
    '<rect x="36" y="18" width="18" height="6" rx="3" fill="' + NOIR + '"/><circle cx="29" cy="23" r="14" fill="' + NOIR + '"/><circle cx="61" cy="23" r="14" fill="' + NOIR + '"/>' +
    '<circle cx="29" cy="23" r="8.5" fill="' + VERRE + '"/><circle cx="61" cy="23" r="8.5" fill="' + VERRE + '"/><circle cx="16" cy="15" r="3" fill="' + OR + '"/><circle cx="74" cy="15" r="3" fill="' + OR + '"/></svg>';
  const ECHELLE = '<svg viewBox="0 0 80 92"><rect x="2" y="2" width="76" height="88" rx="13" fill="' + IVOIRE + '"/>' + lettres + "</svg>";
  // le cadran de Parent (astigmatisme)
  const CADRAN = '<svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="36" fill="' + IVOIRE + '"/>' +
    [0, 30, 60, 90, 120, 150].map(a => '<rect x="36.200" y="9" width="3.600" height="58" rx="1.800" fill="' + ENCRE + '" transform="rotate(' + a + ' 38 38)"/>').join("") +
    '<circle cx="38" cy="38" r="7" fill="' + IVOIRE + '"/></svg>';

  // un lampadaire (pièces 2 et 4)
  const LAMPADAIRE = '<svg viewBox="0 0 80 200">' + ombre(40, 192, 26, 6) +
    '<circle cx="40" cy="34" r="40" fill="#f4d27a" fill-opacity=".13"/>' +
    '<rect x="22" y="184" width="36" height="8" rx="4" fill="' + GRIS + '"/><rect x="37" y="50" width="6" height="138" fill="' + GRIS + '"/>' +
    '<rect x="16" y="12" width="48" height="42" rx="12" fill="#fffaf0"/><rect x="16" y="46" width="48" height="8" rx="4" fill="#f4d27a"/></svg>';
  // une table en bois, vue de face (le dessus est à y = 82) : on pose des objets dessus
  const table = objets => '<svg viewBox="0 0 190 170">' + ombre(95, 160, 88, 9) +
    '<rect x="22" y="98" width="14" height="60" rx="6" fill="' + BOIS3 + '"/><rect x="154" y="98" width="14" height="60" rx="6" fill="' + BOIS3 + '"/>' +
    '<rect x="16" y="92" width="158" height="42" rx="8" fill="' + BOIS2 + '"/><rect x="76" y="110" width="38" height="8" rx="4" fill="' + BOIS3 + '"/>' +
    objets + '<rect x="6" y="82" width="178" height="18" rx="9" fill="' + BOIS1 + '"/></svg>';

  // ----- Palier 2 : le couple oculaire -----
  const ROUGE = "#e0526b", VERT = "#5fd39a";
  const feux = '<circle cx="45" cy="27" r="10" fill="' + ROUGE + '"/><circle cx="24" cy="48" r="10" fill="' + VERT + '"/><circle cx="66" cy="48" r="10" fill="' + VERT + '"/><circle cx="45" cy="69" r="10" fill="#fffaf0"/>';
  const WORTH = '<svg viewBox="0 0 90 196">' + ombre(45, 188, 30, 6) +
    '<rect x="22" y="180" width="46" height="9" rx="4.5" fill="' + GRIS + '"/><rect x="41" y="84" width="8" height="100" fill="' + GRIS + '"/>' +
    '<rect x="6" y="6" width="78" height="84" rx="16" fill="' + NOIR + '"/>' + feux + "</svg>";
  const WORTH_NUIT = '<svg viewBox="0 0 90 196">' + feux + "</svg>";
  // la table : lunettes rouge-vert, cache dans son pot, barre de prismes
  const TABLE_BINO = table(
    '<rect x="14" y="54" width="68" height="30" rx="12" fill="' + NOIR + '"/><rect x="19" y="59" width="27" height="20" rx="8" fill="' + ROUGE + '"/><rect x="50" y="59" width="27" height="20" rx="8" fill="' + VERT + '"/>' +
    '<rect x="106" y="24" width="6" height="44" rx="3" fill="' + NOIR + '"/><circle cx="109" cy="22" r="15" fill="' + NOIR + '"/><rect x="98" y="58" width="22" height="26" rx="6" fill="' + IVOIRE + '"/>' +
    '<rect x="128" y="70" width="52" height="14" rx="5" fill="' + GRIS + '"/>' +
    [0, 1, 2, 3].map(i => '<path d="M' + (131 + i * 12) + " 70 l" + (4 + i) + " -" + (7 + i * 2.5) + " l" + (4 + i) + " " + (7 + i * 2.5) + ' Z" fill="#cfe6ff"/>').join(""));
  // au mur : le test de Schober (croix rouge dans deux anneaux verts) et une affiche des deux yeux
  const SCHOBER = '<svg viewBox="0 0 80 80"><rect x="2" y="2" width="76" height="76" rx="15" fill="' + NOIR + '"/>' +
    '<circle cx="40" cy="40" r="31" fill="' + VERT + '"/><circle cx="40" cy="40" r="25.500" fill="' + NOIR + '"/><circle cx="40" cy="40" r="19.500" fill="' + VERT + '"/><circle cx="40" cy="40" r="14" fill="' + NOIR + '"/>' +
    '<rect x="37.200" y="30" width="5.600" height="20" rx="2" fill="' + ROUGE + '"/><rect x="30" y="37.200" width="20" height="5.600" rx="2" fill="' + ROUGE + '"/></svg>';
  const oeil = (cx, iris) => '<ellipse cx="' + cx + '" cy="31" rx="19" ry="14" fill="#fffaf0"/><circle cx="' + iris + '" cy="31" r="9.500" fill="#6b8fb5"/><circle cx="' + iris + '" cy="31" r="4.800" fill="' + ENCRE + '"/><circle cx="' + (iris + 2.5) + '" cy="28" r="1.900" fill="#fff"/>';
  const YEUX = '<svg viewBox="0 0 100 62"><rect x="2" y="2" width="96" height="58" rx="13" fill="#e9c69b"/>' + oeil(29, 32) + oeil(71, 68) + "</svg>";

  // ----- Palier 3 : lentilles et anisométropie -----
  const CANARD = "#5fb8b0";
  const LAVABO = '<svg viewBox="0 0 160 190">' + ombre(80, 180, 72, 9) +
    '<rect x="14" y="96" width="132" height="80" rx="10" fill="#c9d6da"/><rect x="79" y="106" width="2" height="62" fill="#a3b4ba"/><circle cx="70" cy="136" r="3.500" fill="' + OR + '"/><circle cx="90" cy="136" r="3.500" fill="' + OR + '"/>' +
    // le robinet, le flacon de solution, l'étui à lentilles
    '<rect x="74" y="50" width="8" height="38" rx="4" fill="' + OR + '"/><rect x="74" y="50" width="32" height="8" rx="4" fill="' + OR + '"/><circle cx="102" cy="68" r="3" fill="#8ccbf2"/>' +
    '<rect x="26" y="44" width="10" height="12" rx="3" fill="' + IVOIRE + '"/><rect x="22" y="52" width="18" height="34" rx="6" fill="' + CANARD + '"/>' +
    '<rect x="122" y="72" width="20" height="9" fill="#d7e3e6"/><circle cx="122" cy="76" r="9" fill="' + CANARD + '"/><circle cx="142" cy="76" r="9" fill="#fffaf0"/>' +
    '<rect x="6" y="84" width="148" height="18" rx="9" fill="' + IVOIRE + '"/></svg>';
  const LAMPE_A_FENTE = '<svg viewBox="0 0 170 220">' + ombre(85, 210, 74, 10) +
    '<rect x="50" y="196" width="70" height="12" rx="6" fill="' + GRIS + '"/><rect x="76" y="128" width="18" height="72" fill="' + GRIS + '"/>' +
    // la mentonnière
    '<rect x="26" y="40" width="6" height="80" fill="#9fb0b6"/><rect x="72" y="40" width="6" height="80" fill="#9fb0b6"/>' +
    '<rect x="20" y="34" width="64" height="12" rx="6" fill="' + IVOIRE + '"/><rect x="34" y="84" width="36" height="12" rx="6" fill="' + IVOIRE + '"/>' +
    // la lampe et son microscope
    '<rect x="100" y="102" width="56" height="16" rx="8" fill="' + NOIR + '"/><rect x="119" y="30" width="18" height="80" rx="8" fill="' + NOIR + '"/><rect x="110" y="12" width="36" height="32" rx="11" fill="' + NOIR + '"/>' +
    '<rect x="126" y="52" width="4" height="26" rx="2" fill="#f4d27a"/>' +
    '<rect x="92" y="66" width="32" height="22" rx="9" fill="' + NOIR + '"/><circle cx="98" cy="77" r="7" fill="' + VERRE + '"/>' +
    '<rect x="147" y="90" width="6" height="16" rx="3" fill="' + NOIR + '"/><circle cx="150" cy="88" r="6.500" fill="' + OR + '"/>' +
    '<rect x="8" y="116" width="154" height="16" rx="8" fill="#c9d6da"/></svg>';
  const boite = (x, y, l, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="3" fill="' + c + '"/>';
  const ETAGERE = '<svg viewBox="0 0 90 150">' + ombre(45, 142, 38, 6) +
    '<rect x="6" y="10" width="8" height="130" rx="4" fill="' + BOIS3 + '"/><rect x="76" y="10" width="8" height="130" rx="4" fill="' + BOIS3 + '"/>' +
    boite(18, 22, 16, 22, CANARD) + boite(37, 22, 16, 22, IVOIRE) + boite(56, 26, 16, 18, OR) +
    boite(18, 62, 22, 22, IVOIRE) + boite(43, 66, 14, 18, CANARD) + boite(60, 62, 13, 22, "#d9705f") +
    boite(18, 100, 16, 24, OR) + boite(37, 104, 34, 20, CANARD) +
    [10, 44, 84, 124].map(y => '<rect x="6" y="' + y + '" width="78" height="8" rx="4" fill="' + BOIS1 + '"/>').join("") + "</svg>";
  const MIROIR = '<svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="34" fill="' + OR + '"/><circle cx="35" cy="35" r="28" fill="#cfe6ff"/>' +
    '<rect x="22" y="17" width="6" height="26" rx="3" fill="#fff" fill-opacity=".75" transform="rotate(35 25 30)"/><rect x="33" y="22" width="4" height="14" rx="2" fill="#fff" fill-opacity=".75" transform="rotate(35 35 29)"/></svg>';
  const pot = (cx, c, lettre, cl) => '<circle cx="' + cx + '" cy="36" r="11" fill="' + c + '"/><text x="' + cx + '" y="40.500" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="' + cl + '">' + lettre + "</text>";
  const TABLETTE = '<svg viewBox="0 0 92 60"><rect x="15" y="6" width="10" height="12" rx="3" fill="' + IVOIRE + '"/><rect x="11" y="14" width="18" height="33" rx="6" fill="' + CANARD + '"/>' +
    '<rect x="52" y="31" width="24" height="10" fill="#d7e3e6"/>' + pot(52, CANARD, "D", "#fffaf0") + pot(76, "#fffaf0", "G", "#2c7f78") +
    '<rect x="2" y="46" width="88" height="9" rx="4.500" fill="' + BOIS1 + '"/></svg>';

  // ----- Palier 4 : le fond d'œil -----
  // l'écran : une photo de fond d'œil (papille, arcades vasculaires, macula) et les réglages à droite
  const fondOeil = '<circle cx="58" cy="62" r="43" fill="#c96a45"/><circle cx="44" cy="63" r="6" fill="#a5462f"/>' +
    '<g stroke="#8e2f24" stroke-width="2.600" fill="none" stroke-linecap="round"><path d="M77 56 Q60 28 26 44"/><path d="M77 68 Q60 96 26 82"/>' +
    '<path d="M81 56 Q90 42 96 48"/><path d="M81 68 Q90 82 96 76"/><path d="M57 37 Q48 29 40 31"/><path d="M57 87 Q48 95 41 93"/><path d="M40 40 Q36 50 38 54"/><path d="M40 85 Q36 76 38 72"/></g>' +
    '<circle cx="79" cy="62" r="8.500" fill="#f2d38a"/>';
  const ECRAN_FOND = '<svg viewBox="0 0 150 210">' + ombre(75, 202, 50, 7) +
    '<rect x="45" y="192" width="60" height="10" rx="5" fill="' + GRIS + '"/><rect x="70" y="116" width="10" height="80" fill="' + GRIS + '"/>' +
    '<rect x="4" y="6" width="142" height="112" rx="15" fill="' + NOIR + '"/>' + fondOeil +
    '<rect x="112" y="26" width="24" height="5" rx="2.500" fill="#5b6270"/><rect x="112" y="38" width="17" height="5" rx="2.500" fill="#5b6270"/><rect x="112" y="50" width="24" height="5" rx="2.500" fill="#5b6270"/>' +
    '<circle cx="117" cy="92" r="5" fill="' + OR + '"/><circle cx="131" cy="92" r="5" fill="#5b6270"/></svg>';
  const ECRAN_NUIT = '<svg viewBox="0 0 150 210">' + fondOeil + "</svg>";
  // le rétinographe, sur sa table
  const RETINO = '<svg viewBox="0 0 180 190">' + ombre(90, 180, 84, 9) +
    '<rect x="24" y="118" width="12" height="60" rx="5" fill="' + BOIS3 + '"/><rect x="144" y="118" width="12" height="60" rx="5" fill="' + BOIS3 + '"/>' +
    '<rect x="40" y="90" width="100" height="20" rx="9" fill="#d5cfc2"/><rect x="76" y="68" width="28" height="26" fill="#bfb9ac"/>' +
    '<rect x="34" y="16" width="112" height="62" rx="27" fill="' + IVOIRE + '"/>' +
    '<circle cx="66" cy="47" r="23" fill="' + NOIR + '"/><circle cx="66" cy="47" r="12" fill="' + VERRE + '"/><circle cx="61" cy="42" r="3" fill="#fff"/>' +
    '<circle cx="122" cy="36" r="5.500" fill="' + OR + '"/><rect x="106" y="52" width="28" height="8" rx="4" fill="#d9705f"/>' +
    '<rect x="6" y="106" width="168" height="16" rx="8" fill="' + BOIS1 + '"/></svg>';
  const AMSLER = '<svg viewBox="0 0 76 76"><rect x="2" y="2" width="72" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    [14, 26, 38, 50, 62].map(v => '<rect x="' + (v - 0.8) + '" y="8" width="1.600" height="60" fill="' + ENCRE + '" fill-opacity=".5"/><rect x="8" y="' + (v - 0.8) + '" width="60" height="1.600" fill="' + ENCRE + '" fill-opacity=".5"/>').join("") +
    '<circle cx="38" cy="38" r="3.600" fill="' + ENCRE + '"/></svg>';
  // la coupe de l'œil : cornée, cristallin, rétine, nerf optique
  const COUPE = '<svg viewBox="0 0 96 76"><rect x="76" y="31" width="18" height="14" rx="5" fill="#f4d27a"/><circle cx="17" cy="38" r="14" fill="#8ccbf2"/>' +
    '<circle cx="48" cy="38" r="35" fill="' + IVOIRE + '"/><circle cx="48" cy="38" r="28" fill="#e9a98a"/><circle cx="46" cy="38" r="24" fill="#f6dcc6"/>' +
    '<ellipse cx="26" cy="38" rx="6.500" ry="13" fill="#8ccbf2"/></svg>';
  // au bout du chemin : le diplôme
  const DIPLOME = '<svg viewBox="0 0 112 86"><rect x="2" y="2" width="108" height="82" rx="11" fill="' + OR + '"/><rect x="10" y="10" width="92" height="66" rx="5" fill="#fffaf0"/>' +
    '<text x="56" y="32" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="17" fill="' + ENCRE + '">BTS OL</text>' +
    '<rect x="22" y="41" width="68" height="4" rx="2" fill="#c9bfad"/><rect x="30" y="50" width="52" height="4" rx="2" fill="#c9bfad"/>' +
    '<rect x="22" y="63" width="30" height="4" rx="2" fill="' + ENCRE + '"/><circle cx="84" cy="63" r="8.500" fill="#d9705f"/></svg>';

  // =====================================================================
  // Économie-gestion (U3) : quatre pièces du magasin
  // =====================================================================
  const CORAIL = "#f09678", CORAIL2 = "#c9705a", PAPIER = "#fffaf0", TRAIT = "#c9bfad";
  // une paire de lunettes vue de face : centre (x, y), rayon d'un verre r, couleur de la monture c
  const lunettes = (x, y, r, c) => '<rect x="' + (x - r * 0.6) + '" y="' + (y - r * 0.45) + '" width="' + (r * 1.2) + '" height="' + (r * 0.4) + '" rx="' + (r * 0.2) + '" fill="' + c + '"/>' +
    '<circle cx="' + (x - r * 1.3) + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><circle cx="' + (x + r * 1.3) + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' +
    '<circle cx="' + (x - r * 1.3) + '" cy="' + y + '" r="' + (r * 0.62) + '" fill="' + VERRE + '"/><circle cx="' + (x + r * 1.3) + '" cy="' + y + '" r="' + (r * 0.62) + '" fill="' + VERRE + '"/>';
  // des lignes de texte sur une feuille : x, y de la 1re, largeurs, écart
  const lignes = (x, y, largeurs, ecart, c) => largeurs.map((l, i) => '<rect x="' + x + '" y="' + (y + i * ecart) + '" width="' + l + '" height="4" rx="2" fill="' + (c || TRAIT) + '"/>').join("");

  // ----- Palier 1 : la boutique et ses clients -----
  // la table de présentation des montures, chacune sur son petit support
  const support = (x, c) => '<rect x="' + (x - 3) + '" y="56" width="6" height="28" fill="' + GRIS + '"/><rect x="' + (x - 11) + '" y="78" width="22" height="7" rx="3.5" fill="' + GRIS + '"/>' + lunettes(x, 52, 10, c);
  const PRESENTOIR = table(support(46, NOIR) + support(95, CORAIL2) + support(144, "#8a5a3c"));
  // le miroir sur pied, pour essayer
  const MIROIR_PIED = '<svg viewBox="0 0 70 150">' + ombre(35, 142, 26, 6) +
    '<rect x="14" y="134" width="42" height="9" rx="4.5" fill="' + GRIS + '"/><rect x="31" y="76" width="8" height="62" fill="' + GRIS + '"/>' +
    '<ellipse cx="35" cy="44" rx="28" ry="40" fill="' + BOIS1 + '"/><ellipse cx="35" cy="44" rx="21" ry="33" fill="#bfe0ef"/>' +
    '<path d="M22 30 Q26 18 36 14 L40 18 Q30 22 27 34 Z" fill="#fff" fill-opacity=".55"/></svg>';
  // le chevalet posé devant la vitrine
  const CHEVALET = '<svg viewBox="0 0 80 112">' + ombre(40, 104, 30, 6) +
    '<path d="M12 104 L22 16 H58 L68 104 H60 L52 30 H28 L20 104 Z" fill="' + BOIS2 + '"/>' +
    '<rect x="10" y="8" width="60" height="70" rx="7" fill="' + BOIS1 + '"/><rect x="15" y="13" width="50" height="60" rx="4" fill="#2b2f36"/>' +
    '<text x="40" y="34" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="11" fill="' + IVOIRE + '">OUVERT</text>' +
    lunettes(40, 50, 6, IVOIRE) + '<rect x="22" y="62" width="36" height="3.500" rx="1.750" fill="' + CORAIL + '"/></svg>';
  // la banquette de la salle d'attente
  const BANQUETTE = '<svg viewBox="0 0 160 96">' + ombre(80, 88, 74, 8) +
    '<rect x="18" y="66" width="10" height="24" rx="4" fill="' + BOIS3 + '"/><rect x="132" y="66" width="10" height="24" rx="4" fill="' + BOIS3 + '"/>' +
    '<rect x="10" y="14" width="140" height="44" rx="16" fill="' + CORAIL2 + '"/><rect x="20" y="22" width="56" height="30" rx="12" fill="' + CORAIL + '"/><rect x="84" y="22" width="56" height="30" rx="12" fill="' + CORAIL + '"/>' +
    '<rect x="4" y="48" width="152" height="24" rx="12" fill="' + CORAIL2 + '"/><rect x="12" y="48" width="136" height="12" rx="6" fill="' + CORAIL + '"/></svg>';
  // au mur : la vitrine des montures
  const etagere = y => '<rect x="8" y="' + y + '" width="84" height="5" rx="2.500" fill="' + BOIS1 + '"/>';
  const VITRINE = '<svg viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="12" fill="' + BOIS2 + '"/><rect x="8" y="8" width="84" height="84" rx="7" fill="#3a2a1f"/>' +
    lunettes(30, 26, 7, NOIR) + lunettes(70, 26, 7, CORAIL2) + etagere(35) + lunettes(30, 54, 7, OR) + lunettes(70, 54, 7, "#8a5a3c") + etagere(63) +
    lunettes(30, 81, 7, "#5f86c9") + lunettes(70, 81, 7, NOIR) + "</svg>";
  // au mur : l'affiche de la promotion
  const AFFICHE = '<svg viewBox="0 0 80 100"><rect x="2" y="2" width="76" height="96" rx="11" fill="' + CORAIL + '"/>' +
    lunettes(40, 26, 8, IVOIRE) +
    '<text x="40" y="66" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="1000" font-size="25" fill="' + IVOIRE + '">−30 %</text>' +
    '<rect x="16" y="78" width="48" height="5" rx="2.500" fill="' + IVOIRE + '" fill-opacity=".7"/></svg>';

  // ----- Palier 2 : les prix et les marges -----
  // le comptoir : la caisse à gauche, le terminal de carte bancaire à droite
  const COMPTOIR = '<svg viewBox="0 0 200 150">' + ombre(100, 140, 94, 10) +
    '<rect x="10" y="76" width="180" height="64" rx="10" fill="' + BOIS2 + '"/><rect x="24" y="90" width="152" height="38" rx="7" fill="' + BOIS3 + '"/>' +
    // la caisse
    '<rect x="22" y="30" width="66" height="40" rx="8" fill="' + GRIS + '"/><rect x="30" y="36" width="50" height="14" rx="3" fill="#8fd3b0"/>' +
    '<text x="55" y="47" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="10" fill="' + ENCRE + '">129,00</text>' +
    [0, 1, 2, 3].map(i => '<rect x="' + (31 + i * 12) + '" y="55" width="9" height="6" rx="2" fill="#5a6070"/>').join("") +
    '<rect x="16" y="66" width="78" height="10" rx="4" fill="#3b414e"/>' +
    // le terminal de paiement et la carte
    '<rect x="136" y="18" width="16" height="22" rx="2" fill="' + OR + '"/>' +
    '<rect x="128" y="32" width="32" height="40" rx="7" fill="' + NOIR + '"/><rect x="133" y="37" width="22" height="11" rx="2" fill="#8ccbf2"/>' +
    [0, 1, 2].map(i => '<circle cx="' + (137 + i * 7) + '" cy="56" r="2.300" fill="#5a6070"/><circle cx="' + (137 + i * 7) + '" cy="63" r="2.300" fill="#5a6070"/>').join("") +
    // un étui de lunettes posé
    '<rect x="100" y="58" width="22" height="12" rx="6" fill="' + CORAIL2 + '"/>' +
    '<rect x="2" y="68" width="196" height="16" rx="8" fill="' + BOIS1 + '"/></svg>';
  // le tourniquet des lunettes de soleil
  const TOURNIQUET = '<svg viewBox="0 0 76 170">' + ombre(38, 162, 28, 6) +
    '<rect x="16" y="154" width="44" height="9" rx="4.500" fill="' + GRIS + '"/><rect x="35" y="10" width="6" height="148" fill="' + GRIS + '"/>' +
    '<circle cx="38" cy="10" r="6" fill="' + OR + '"/>' +
    [30, 70, 110].map((y, i) => '<rect x="6" y="' + (y + 16) + '" width="64" height="5" rx="2.500" fill="' + GRIS + '"/>' +
      lunettes(23, y + 6, 6.500, ["#8a5a3c", NOIR, CORAIL2][i]).replace(/fill="#8ccbf2" fill-opacity=".55"/g, 'fill="#3b3140"') +
      lunettes(53, y + 6, 6.500, [NOIR, OR, "#5f86c9"][i]).replace(/fill="#8ccbf2" fill-opacity=".55"/g, 'fill="#3b3140"')).join("") + "</svg>";
  // les cartons de la livraison
  const CARTONS = '<svg viewBox="0 0 110 104">' + ombre(55, 96, 50, 7) +
    '<rect x="6" y="48" width="62" height="48" rx="5" fill="#c9a06a"/><rect x="31" y="48" width="12" height="48" fill="#e2c08e"/>' +
    '<rect x="56" y="58" width="48" height="38" rx="5" fill="#b38955"/><rect x="74" y="58" width="12" height="38" fill="#d4ae78"/>' +
    '<rect x="18" y="12" width="52" height="38" rx="5" fill="#d4ae78"/><rect x="38" y="12" width="12" height="38" fill="#ecd3a0"/></svg>';
  // au mur : la grande étiquette de prix
  const ETIQUETTE = '<svg viewBox="0 0 100 64"><path d="M22 3 H92 Q97 3 97 8 V56 Q97 61 92 61 H22 L3 32 Z" fill="' + IVOIRE + '"/>' +
    '<circle cx="19" cy="32" r="5" fill="' + NOIR + '"/>' +
    '<text x="60" y="41" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="1000" font-size="24" fill="' + ENCRE + '">129 €</text></svg>';
  // au mur : le graphique du seuil de rentabilité (chiffre d'affaires et charges se croisent)
  const SEUIL = '<svg viewBox="0 0 92 80"><rect x="2" y="2" width="88" height="76" rx="11" fill="' + IVOIRE + '"/>' +
    '<path d="M14 12 V66 H80" fill="none" stroke="' + ENCRE + '" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M14 66 L78 16" fill="none" stroke="#3f9a62" stroke-width="4.500" stroke-linecap="round"/>' +
    '<path d="M14 44 L78 30" fill="none" stroke="#d9705f" stroke-width="4.500" stroke-linecap="round"/>' +
    '<circle cx="46.700" cy="40.400" r="6" fill="' + OR + '"/></svg>';

  // ----- Palier 3 : les comptes du magasin (le bureau du gérant) -----
  const BUREAU_GERANT = table(
    // l'écran et ses graphiques
    '<rect x="88" y="78" width="38" height="6" rx="3" fill="' + GRIS + '"/><rect x="103" y="58" width="8" height="24" fill="' + GRIS + '"/>' +
    '<rect x="66" y="8" width="82" height="56" rx="7" fill="' + NOIR + '"/><rect x="72" y="14" width="70" height="42" rx="3" fill="#eaf2f6"/>' +
    '<rect x="80" y="38" width="9" height="13" rx="1.500" fill="#5f86c9"/><rect x="93" y="30" width="9" height="21" rx="1.500" fill="#5f86c9"/><rect x="106" y="24" width="9" height="27" rx="1.500" fill="#3f9a62"/>' +
    '<circle cx="129" cy="33" r="9" fill="#d9705f"/><path d="M129 33 V24 A9 9 0 0 1 137.500 36 Z" fill="' + OR + '"/>' +
    // la pile de papiers et la tasse
    '<rect x="18" y="70" width="40" height="14" rx="2" fill="' + TRAIT + '"/><rect x="20" y="64" width="38" height="9" rx="2" fill="' + PAPIER + '"/>' +
    '<rect x="156" y="62" width="18" height="22" rx="5" fill="' + CORAIL2 + '"/><path d="M174 68 Q182 70 174 78" fill="none" stroke="' + CORAIL2 + '" stroke-width="3.500"/>');
  // le fauteuil de bureau, à roulettes
  const FAUTEUIL_BUREAU = '<svg viewBox="0 0 96 130">' + ombre(48, 122, 38, 7) +
    '<rect x="12" y="110" width="72" height="8" rx="4" fill="' + NOIR + '"/><circle cx="16" cy="120" r="5" fill="' + NOIR + '"/><circle cx="48" cy="120" r="5" fill="' + NOIR + '"/><circle cx="80" cy="120" r="5" fill="' + NOIR + '"/>' +
    '<rect x="44" y="84" width="8" height="30" fill="' + GRIS + '"/>' +
    '<rect x="20" y="8" width="56" height="66" rx="20" fill="#3d4d6e"/><rect x="28" y="16" width="40" height="48" rx="14" fill="#4c5e83"/>' +
    '<rect x="12" y="68" width="72" height="22" rx="11" fill="#3d4d6e"/><rect x="18" y="68" width="60" height="11" rx="5.500" fill="#4c5e83"/>' +
    '<rect x="6" y="54" width="14" height="26" rx="7" fill="#2f3b55"/><rect x="76" y="54" width="14" height="26" rx="7" fill="#2f3b55"/></svg>';
  // l'armoire des classeurs
  const classeurs = (y, h, couleurs) => couleurs.map((c, i) => '<rect x="' + (15 + i * 14) + '" y="' + y + '" width="12" height="' + h + '" rx="2" fill="' + c + '"/>' +
    '<rect x="' + (17 + i * 14) + '" y="' + (y + 8) + '" width="8" height="12" rx="1.500" fill="' + PAPIER + '"/><circle cx="' + (21 + i * 14) + '" cy="' + (y + h - 10) + '" r="2.500" fill="' + PAPIER + '" fill-opacity=".6"/>').join("");
  const ARMOIRE = '<svg viewBox="0 0 110 156">' + ombre(55, 148, 50, 7) +
    '<rect x="6" y="6" width="98" height="142" rx="9" fill="' + BOIS2 + '"/><rect x="12" y="12" width="86" height="130" rx="5" fill="#3a2a1f"/>' +
    classeurs(20, 52, ["#5f86c9", "#d9705f", "#3f9a62", OR, "#5f86c9", "#8a5a3c"]) + '<rect x="12" y="74" width="86" height="6" fill="' + BOIS1 + '"/>' +
    classeurs(86, 52, [OR, "#3f9a62", "#3f9a62", "#d9705f", "#8a5a3c", "#5f86c9"]) + "</svg>";
  // le coffre-fort
  const COFFRE = '<svg viewBox="0 0 84 92">' + ombre(42, 84, 36, 6) +
    '<rect x="14" y="74" width="10" height="10" rx="2" fill="' + NOIR + '"/><rect x="60" y="74" width="10" height="10" rx="2" fill="' + NOIR + '"/>' +
    '<rect x="6" y="6" width="72" height="72" rx="9" fill="#5b6170"/><rect x="13" y="13" width="58" height="58" rx="6" fill="#6e7586"/>' +
    '<circle cx="40" cy="42" r="14" fill="#3b3f4a"/><circle cx="40" cy="42" r="8" fill="#a3aab9"/><rect x="38.500" y="29" width="3" height="7" fill="' + OR + '"/>' +
    '<rect x="62" y="34" width="6" height="16" rx="3" fill="' + OR + '"/></svg>';
  // au mur : les ventes du mois, en barres
  const BARRES = '<svg viewBox="0 0 92 80"><rect x="2" y="2" width="88" height="76" rx="11" fill="' + IVOIRE + '"/>' +
    '<rect x="14" y="44" width="12" height="22" rx="2" fill="#5f86c9"/><rect x="31" y="36" width="12" height="30" rx="2" fill="#5f86c9"/><rect x="48" y="28" width="12" height="38" rx="2" fill="#5f86c9"/><rect x="65" y="16" width="12" height="50" rx="2" fill="#3f9a62"/>' +
    '<rect x="10" y="66" width="72" height="3.500" rx="1.750" fill="' + ENCRE + '"/></svg>';
  // au mur : l'horloge
  const HORLOGE = '<svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="33" fill="' + BOIS2 + '"/><circle cx="35" cy="35" r="27" fill="' + IVOIRE + '"/>' +
    [0, 90, 180, 270].map(a => '<rect x="33.500" y="11" width="3" height="6" rx="1.500" fill="' + ENCRE + '" transform="rotate(' + a + ' 35 35)"/>').join("") +
    '<path d="M35 35 V18 M35 35 L46 41" fill="none" stroke="' + ENCRE + '" stroke-width="3.500" stroke-linecap="round"/><circle cx="35" cy="35" r="3" fill="' + CORAIL2 + '"/></svg>';

  // ----- Palier 4 : le droit -----
  // le bureau : la balance de la justice, un contrat et le tampon
  const BUREAU_DROIT = table(
    '<rect x="34" y="76" width="34" height="8" rx="4" fill="' + OR + '"/><rect x="48" y="22" width="6" height="58" fill="' + OR + '"/><circle cx="51" cy="18" r="5" fill="' + OR + '"/>' +
    '<rect x="16" y="24" width="70" height="5" rx="2.500" fill="' + OR + '"/>' +
    '<path d="M22 28 L12 54 M22 28 L32 54 M80 28 L70 54 M80 28 L90 54" fill="none" stroke="#b8924f" stroke-width="2"/>' +
    '<path d="M8 54 H36 Q36 64 22 64 Q8 64 8 54 Z M66 54 H94 Q94 64 80 64 Q66 64 66 54 Z" fill="' + OR + '"/>' +
    '<rect x="104" y="44" width="46" height="40" rx="3" fill="' + PAPIER + '"/>' + lignes(110, 51, [34, 34, 22], 8) +
    '<path d="M112 76 Q117 69 121 76 T131 75" fill="none" stroke="#3d5fa6" stroke-width="2.200" stroke-linecap="round"/>' +
    '<rect x="160" y="52" width="10" height="20" rx="5" fill="' + BOIS3 + '"/><rect x="154" y="70" width="22" height="12" rx="3" fill="#d9705f"/>');
  // la bibliothèque des codes
  const livres = (y, h, l) => l.map((c, i) => '<rect x="' + (14 + i * 13) + '" y="' + (y + h - (i % 3 ? h : h - 6)) + '" width="11" height="' + (i % 3 ? h : h - 6) + '" rx="1.500" fill="' + c + '"/>' +
    '<rect x="' + (15 + i * 13) + '" y="' + (y + h - 16) + '" width="9" height="3" fill="' + OR + '"/>').join("");
  const BIBLIOTHEQUE = '<svg viewBox="0 0 108 180">' + ombre(54, 172, 50, 7) +
    '<rect x="6" y="6" width="96" height="166" rx="8" fill="' + BOIS2 + '"/><rect x="12" y="12" width="84" height="154" rx="4" fill="#3a2a1f"/>' +
    livres(16, 40, ["#b8323f", "#b8323f", "#b8323f", "#2f5a8a", "#2f5a8a", "#3f7a4f"]) + '<rect x="12" y="56" width="84" height="5" fill="' + BOIS1 + '"/>' +
    livres(65, 40, ["#3f7a4f", "#b8323f", "#8a5a3c", "#8a5a3c", "#2f5a8a", "#b8323f"]) + '<rect x="12" y="105" width="84" height="5" fill="' + BOIS1 + '"/>' +
    livres(114, 47, ["#2f5a8a", "#2f5a8a", "#b8323f", "#3f7a4f", "#b8323f"]) + "</svg>";
  // la chaise du visiteur
  const CHAISE = '<svg viewBox="0 0 76 110">' + ombre(38, 102, 30, 6) +
    '<rect x="12" y="62" width="8" height="42" rx="4" fill="' + BOIS3 + '"/><rect x="56" y="62" width="8" height="42" rx="4" fill="' + BOIS3 + '"/>' +
    '<rect x="14" y="6" width="48" height="52" rx="14" fill="#7a2f3a"/><rect x="21" y="13" width="34" height="38" rx="10" fill="#94404c"/>' +
    '<rect x="6" y="52" width="64" height="18" rx="9" fill="#7a2f3a"/><rect x="12" y="52" width="52" height="9" rx="4.500" fill="#94404c"/></svg>';
  // au mur : le règlement intérieur, encadré
  const REGLEMENT = '<svg viewBox="0 0 76 96"><rect x="2" y="2" width="72" height="92" rx="10" fill="' + BOIS2 + '"/><rect x="9" y="9" width="58" height="78" rx="4" fill="' + PAPIER + '"/>' +
    '<rect x="17" y="17" width="42" height="7" rx="3.500" fill="#b8323f"/>' + lignes(17, 32, [42, 36, 42, 30, 42, 24], 8) + "</svg>";
  // au mur : le planning de l'équipe
  const PLANNING = '<svg viewBox="0 0 96 76"><rect x="2" y="2" width="92" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<rect x="10" y="10" width="76" height="9" rx="3" fill="' + ENCRE + '"/>' +
    [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(k => '<rect x="' + (10 + k * 15.600) + '" y="' + (24 + r * 11.500) + '" width="13" height="9" rx="2" fill="' +
      ((r * 5 + k) % 4 === 0 ? CORAIL : (r + k) % 3 === 0 ? "#5f86c9" : (r * 2 + k) % 5 === 1 ? "#3f9a62" : TRAIT) + '"/>').join("")).join("") + "</svg>";

  // =====================================================================
  // OGP (U42) : la salle de TP d'optique, le cabinet des instruments, le coin photo, la salle de la lumière
  // =====================================================================
  const CIEL = "#bfe0ef", LUMIERE = "#f4d27a", BLEU = "#3d5fa6";
  const fleche = (x, y1, y2, c, l) => {        // une flèche verticale (objet ou image), de y1 (pied) à y2 (pointe)
    const s = y2 < y1 ? 1 : -1;
    return '<path d="M' + x + " " + y1 + " V" + (y2 + s * 5) + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round"/>' +
      '<path d="M' + (x - 5) + " " + (y2 + s * 7) + " L" + x + " " + y2 + " L" + (x + 5) + " " + (y2 + s * 7) + ' Z" fill="' + c + '" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/>';
  };
  const ligne = (d, c, l, op) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"' + (op ? ' stroke-opacity="' + op + '"' : "") + "/>";

  // ----- Palier 1 : les lentilles minces (la salle de TP) -----
  // le banc d'optique : la lanterne, la lentille sur son support, l'écran ; la lumière converge sur l'écran
  const BANC = table(
    '<rect x="12" y="72" width="166" height="8" rx="4" fill="' + GRIS + '"/>' +
    '<path d="M50 50 L98 26 L98 56 L50 62 Z M102 26 L156 44 L102 56 Z" fill="' + LUMIERE + '" fill-opacity=".28"/>' +
    '<rect x="14" y="38" width="34" height="34" rx="7" fill="' + NOIR + '"/><circle cx="48" cy="56" r="7" fill="' + LUMIERE + '"/><rect x="20" y="30" width="14" height="10" rx="3" fill="' + NOIR + '"/>' +
    '<rect x="97" y="52" width="6" height="22" fill="' + GRIS + '"/><ellipse cx="100" cy="41" rx="5.500" ry="17" fill="' + CIEL + '"/>' +
    '<rect x="163" y="60" width="6" height="14" fill="' + GRIS + '"/><rect x="154" y="18" width="24" height="46" rx="3" fill="' + IVOIRE + '"/>' +
    '<circle cx="160" cy="44" r="3" fill="' + LUMIERE + '"/>');
  // l'écran sur pied, où se forme l'image renversée
  const ECRAN_PIED = '<svg viewBox="0 0 80 170">' + ombre(40, 162, 28, 6) +
    '<rect x="18" y="154" width="44" height="9" rx="4.500" fill="' + GRIS + '"/><rect x="37" y="66" width="6" height="92" fill="' + GRIS + '"/>' +
    '<rect x="6" y="6" width="68" height="64" rx="7" fill="' + IVOIRE + '"/>' + fleche(40, 22, 54, "#d9705f", 4) + "</svg>";
  // la caisse de lentilles, ouverte
  const lentillesRangee = (y, n) => [...Array(n)].map((_, i) => '<ellipse cx="' + (18 + i * 16) + '" cy="' + y + '" rx="5" ry="7" fill="' + CIEL + '"/>').join("");
  const CAISSE_LENTILLES = '<svg viewBox="0 0 104 84">' + ombre(52, 76, 48, 6) +
    '<rect x="8" y="4" width="88" height="26" rx="6" fill="' + BOIS3 + '"/><rect x="14" y="9" width="76" height="16" rx="3" fill="#5a3a22"/>' +
    '<rect x="4" y="28" width="96" height="48" rx="8" fill="' + BOIS2 + '"/><rect x="10" y="34" width="84" height="36" rx="5" fill="#5a3a22"/>' +
    lentillesRangee(44, 5) + lentillesRangee(60, 5) + "</svg>";
  // au mur : le tableau, la relation de conjugaison écrite à la craie
  const TABLEAU_NOIR = '<svg viewBox="0 0 108 78"><rect x="2" y="2" width="104" height="70" rx="8" fill="' + BOIS2 + '"/><rect x="8" y="8" width="92" height="58" rx="4" fill="#24382f"/>' +
    '<g fill="' + IVOIRE + '" font-family="Nunito, sans-serif" font-weight="800" text-anchor="middle">' +
    '<text x="54" y="31" font-size="12.500">1/OA\u2032 − 1/OA</text><text x="54" y="52" font-size="12.500">= 1/f\u2032</text></g>' +
    '<rect x="20" y="70" width="68" height="6" rx="3" fill="' + BOIS1 + '"/><rect x="28" y="67" width="12" height="4" rx="2" fill="' + IVOIRE + '"/></svg>';
  // au mur : l'objet, la lentille, l'image renversée et deux rayons
  const SCHEMA_RAYONS = '<svg viewBox="0 0 96 80"><rect x="2" y="2" width="92" height="76" rx="11" fill="' + IVOIRE + '"/>' +
    ligne("M8 44 H88", TRAIT, 2) + '<ellipse cx="48" cy="44" rx="4.500" ry="24" fill="' + CIEL + '"/>' +
    ligne("M20 26 H48 L78 64 M20 26 L78 64", ENCRE, 1.800) + fleche(20, 44, 26, BLEU, 3.500) + fleche(78, 44, 64, "#d9705f", 3.500) + "</svg>";

  // ----- Palier 2 : loupes, lunettes et doublets (le cabinet des instruments) -----
  // la table : le microscope et une grosse loupe
  const TABLE_MICRO = table(
    '<rect x="26" y="72" width="52" height="12" rx="5" fill="' + NOIR + '"/><rect x="60" y="22" width="11" height="54" rx="5.500" fill="' + NOIR + '"/>' +
    '<rect x="30" y="52" width="40" height="6" rx="3" fill="' + GRIS + '"/><circle cx="66" cy="46" r="6.500" fill="' + GRIS + '"/>' +
    '<g transform="rotate(-18 46 26)"><rect x="40" y="10" width="13" height="38" rx="4" fill="' + NOIR + '"/><rect x="38" y="4" width="17" height="9" rx="3" fill="' + GRIS + '"/><rect x="43" y="46" width="7" height="8" rx="2" fill="' + OR + '"/></g>' +
    '<g transform="rotate(28 140 62)"><rect x="150" y="57" width="34" height="10" rx="5" fill="' + BOIS2 + '"/></g>' +
    '<circle cx="132" cy="56" r="19" fill="' + NOIR + '"/><circle cx="132" cy="56" r="14" fill="' + CIEL + '"/><path d="M124 48 Q128 43 134 43" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"/>');
  // la lunette astronomique sur son trépied
  const TELESCOPE = '<svg viewBox="0 0 120 176">' + ombre(60, 168, 44, 7) +
    ligne("M60 96 L22 166 M60 96 L98 166 M60 96 V168", GRIS, 6) + '<circle cx="60" cy="94" r="9" fill="' + NOIR + '"/>' +
    '<g transform="rotate(-32 60 86)"><rect x="8" y="76" width="96" height="20" rx="7" fill="' + IVOIRE + '"/><rect x="92" y="72" width="22" height="28" rx="6" fill="' + IVOIRE + '"/>' +
    '<rect x="28" y="76" width="7" height="20" fill="' + OR + '"/><rect x="78" y="76" width="7" height="20" fill="' + OR + '"/><rect x="0" y="80" width="12" height="12" rx="3" fill="' + NOIR + '"/>' +
    '<rect x="44" y="66" width="30" height="8" rx="4" fill="' + NOIR + '"/></g></svg>';
  // les jumelles, posées sur un guéridon
  const JUMELLES = '<svg viewBox="0 0 90 104">' + ombre(45, 96, 30, 6) +
    '<rect x="26" y="88" width="38" height="8" rx="4" fill="' + GRIS + '"/><rect x="41" y="50" width="8" height="42" fill="' + GRIS + '"/><rect x="8" y="42" width="74" height="12" rx="6" fill="' + BOIS1 + '"/>' +
    '<rect x="14" y="10" width="24" height="34" rx="8" fill="' + NOIR + '"/><rect x="52" y="10" width="24" height="34" rx="8" fill="' + NOIR + '"/><rect x="34" y="18" width="22" height="10" rx="4" fill="' + GRIS + '"/>' +
    '<ellipse cx="26" cy="12" rx="9" ry="4" fill="' + CIEL + '"/><ellipse cx="64" cy="12" rx="9" ry="4" fill="' + CIEL + '"/></svg>';
  // au mur : la carte du ciel, avec la Lune
  const CARTE_CIEL = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="#1f2a4a"/>' +
    '<circle cx="64" cy="26" r="12" fill="' + OR + '"/><circle cx="70" cy="22" r="11" fill="#1f2a4a"/>' +
    [[16, 16], [30, 30], [22, 52], [44, 18], [48, 46], [70, 56], [36, 62], [80, 40]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? 1.800 : 2.800) + '" fill="' + IVOIRE + '"/>').join("") +
    ligne("M16 16 L30 30 L48 46 L70 56", IVOIRE, 1, ".45") + "</svg>";
  // au mur : la lunette afocale, rayons parallèles à l'entrée et à la sortie
  const AFFICHE_AFOCALE = '<svg viewBox="0 0 96 76"><rect x="2" y="2" width="92" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    ligne("M8 38 H88", TRAIT, 2) + '<ellipse cx="30" cy="38" rx="4.500" ry="24" fill="' + CIEL + '"/><ellipse cx="68" cy="38" rx="3.500" ry="13" fill="' + CIEL + '"/>' +
    ligne("M8 20 H30 L68 46 H88 M8 56 H30 L68 30 H88", ENCRE, 1.800) + '<circle cx="56" cy="38" r="2.800" fill="#d9705f"/></svg>';

  // ----- Palier 3 : champs et ouverture (le coin photo) -----
  // l'appareil photo sur son trépied
  const APPAREIL = '<svg viewBox="0 0 84 176">' + ombre(42, 168, 32, 6) +
    ligne("M42 74 L14 166 M42 74 L70 166 M42 74 V168", GRIS, 5) + '<rect x="34" y="62" width="16" height="16" rx="4" fill="' + NOIR + '"/>' +
    '<rect x="6" y="18" width="72" height="46" rx="9" fill="' + NOIR + '"/><rect x="14" y="10" width="20" height="12" rx="4" fill="' + NOIR + '"/><rect x="60" y="12" width="10" height="7" rx="3" fill="' + OR + '"/>' +
    '<circle cx="42" cy="41" r="17" fill="' + GRIS + '"/><circle cx="42" cy="41" r="11" fill="#3a4f7a"/><circle cx="38" cy="37" r="3.500" fill="' + CIEL + '"/></svg>';
  // la table des objectifs
  const objectif = (x, l, h, c) => '<rect x="' + x + '" y="' + (84 - h) + '" width="' + l + '" height="' + h + '" rx="5" fill="' + c + '"/>' +
    '<rect x="' + x + '" y="' + (84 - h + 8) + '" width="' + l + '" height="5" fill="' + GRIS + '"/><ellipse cx="' + (x + l / 2) + '" cy="' + (84 - h + 2) + '" rx="' + (l / 2 - 2) + '" ry="5" fill="#3a4f7a"/>';
  const TABLE_OBJECTIFS = table(objectif(22, 34, 44, NOIR) + objectif(68, 26, 30, "#3b414e") + objectif(104, 40, 58, NOIR) + objectif(154, 22, 22, "#3b414e"));
  // la boîte à lumière du studio, sur pied
  const STUDIO = '<svg viewBox="0 0 96 184">' + ombre(48, 176, 32, 6) +
    ligne("M48 86 L22 174 M48 86 L74 174 M48 86 V176", GRIS, 5) +
    '<path d="M10 8 H86 L72 78 H24 Z" fill="' + NOIR + '"/><path d="M18 14 H78 L67 72 H29 Z" fill="#fffaf0"/></svg>';
  const STUDIO_NUIT = '<svg viewBox="0 0 96 184"><path d="M18 14 H78 L67 72 H29 Z" fill="#fffaf0"/></svg>';
  // au mur : le diaphragme à iris
  const IRIS = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" fill="' + NOIR + '"/><circle cx="40" cy="40" r="31" fill="#3b414e"/>' +
    [0, 1, 2, 3, 4, 5].map(k => '<path d="M40 40 L40 9 A31 31 0 0 1 66.800 24.500 Z" fill="' + (k % 2 ? "#4a5160" : "#5a6272") + '" transform="rotate(' + (k * 60) + ' 40 40)"/>').join("") +
    '<path d="M40 28 L50.400 34 V46 L40 52 L29.600 46 V34 Z" fill="' + CIEL + '"/></svg>';
  // au mur : une photo de montagne
  const PHOTO = '<svg viewBox="0 0 96 74"><rect x="2" y="2" width="92" height="70" rx="8" fill="' + IVOIRE + '"/><rect x="9" y="9" width="78" height="56" rx="3" fill="' + CIEL + '"/>' +
    '<circle cx="68" cy="24" r="8" fill="' + OR + '"/><path d="M9 65 L34 30 L50 48 L62 36 L87 65 Z" fill="#5d8a6e"/><path d="M34 30 L41 40 L28 38 Z" fill="' + IVOIRE + '"/></svg>';

  // ----- Palier 4 : la lumière -----
  // la table : un laser, un prisme et l'arc-en-ciel qui en sort (il reste allumé dans le noir)
  const SPECTRE = ["#e0526b", "#f0965a", "#f4d27a", "#5fd39a", "#5f9fe0", "#9a6fe0"];
  const faisceau = '<path d="M44 64 L98 58" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
    SPECTRE.map((c, i) => '<path d="M112 56 L186 ' + (34 + i * 8) + " L186 " + (40 + i * 8) + ' Z" fill="' + c + '" fill-opacity=".85"/>').join("");
  const prisme = '<path d="M104 28 L126 80 H82 Z" fill="' + CIEL + '" fill-opacity=".85"/>';
  const TABLE_PRISME = table('<rect x="8" y="54" width="38" height="22" rx="5" fill="' + NOIR + '"/><circle cx="40" cy="65" r="3" fill="#e0526b"/>' + faisceau + prisme);
  const TABLE_PRISME_NUIT = '<svg viewBox="0 0 190 170">' + faisceau + prisme + "</svg>";
  // deux polariseurs sur leur banc
  const polariseur = (x, a) => '<rect x="' + (x - 3) + '" y="54" width="6" height="40" fill="' + GRIS + '"/><circle cx="' + x + '" cy="40" r="22" fill="' + NOIR + '"/><circle cx="' + x + '" cy="40" r="17" fill="' + CIEL + '"/>' +
    '<g transform="rotate(' + a + " " + x + ' 40)">' + [-10, -5, 0, 5, 10].map(d => '<rect x="' + (x + d - 1) + '" y="' + (40 - Math.sqrt(289 - d * d) + 1) + '" width="2" height="' + (2 * Math.sqrt(289 - d * d) - 2) + '" fill="#3a4f7a" fill-opacity=".6"/>').join("") + "</g>";
  const POLARISEURS = '<svg viewBox="0 0 120 112">' + ombre(60, 104, 54, 7) +
    '<rect x="6" y="90" width="108" height="12" rx="6" fill="' + BOIS2 + '"/>' + polariseur(32, 0) + polariseur(88, 60) + "</svg>";
  // au mur : le prisme et la lumière blanche décomposée
  const AFFICHE_PRISME = '<svg viewBox="0 0 80 96"><rect x="2" y="2" width="76" height="92" rx="11" fill="#2b2f36"/>' +
    '<path d="M8 54 L34 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M38 24 L54 64 H22 Z" fill="' + CIEL + '" fill-opacity=".85"/>' +
    SPECTRE.map((c, i) => '<path d="M46 46 L74 ' + (34 + i * 7) + " L74 " + (39 + i * 7) + ' Z" fill="' + c + '"/>').join("") +
    '<text x="40" y="84" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="' + IVOIRE + '">λ</text></svg>';
  // au mur : des franges d'interférence
  const FRANGES = '<svg viewBox="0 0 96 72"><rect x="2" y="2" width="92" height="68" rx="11" fill="#1b1e24"/>' +
    [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => '<rect x="' + (44 + k * 9.500) + '" y="12" width="5.500" height="48" rx="2.700" fill="#e0526b" fill-opacity="' + (1 - Math.abs(k) * 0.2) + '"/>').join("") + "</svg>";

  // =====================================================================
  // ETSO (U43) : la salle de la chaîne des images, la salle de l'œil, l'atelier de mécanique, les appareils de l'opticien
  // =====================================================================
  const LAITON = "#c9a24b", LAITON2 = "#ddb965", ACIER = "#9aa6b2", ACIER2 = "#6e7a86", ROUGE_OUTIL = "#c9544a", RETINE = "#d9705f";
  const biconcave = (x, y, l, h) => '<path d="M' + (x - l) + " " + (y - h) + " H" + (x + l) + " Q" + (x + l * 0.3) + " " + y + " " + (x + l) + " " + (y + h) +
    " H" + (x - l) + " Q" + (x - l * 0.3) + " " + y + " " + (x - l) + " " + (y - h) + ' Z" fill="' + CIEL + '"/>';

  // ----- Palier 1 : la chaîne des images -----
  // le banc à trois lentilles (convergente, divergente, convergente) : la lumière passe de l'une à l'autre
  const LUMIERE_TROIS = '<path d="M44 52 L70 32 L70 60 L44 62 Z M70 32 L112 41 L112 51 L70 60 Z M112 41 L150 35 L150 57 L112 51 Z M150 35 L180 46 L150 57 Z" fill="' + LUMIERE + '" fill-opacity=".3"/>' +
    '<circle cx="38" cy="57" r="6" fill="' + LUMIERE + '"/>';
  const BANC_TROIS = table(
    '<rect x="10" y="72" width="170" height="8" rx="4" fill="' + GRIS + '"/>' + LUMIERE_TROIS +
    '<rect x="12" y="43" width="26" height="29" rx="6" fill="' + NOIR + '"/><circle cx="38" cy="57" r="6" fill="' + LUMIERE + '"/><rect x="17" y="35" width="12" height="10" rx="3" fill="' + NOIR + '"/>' +
    '<rect x="67" y="60" width="6" height="14" fill="' + GRIS + '"/><ellipse cx="70" cy="46" rx="5.500" ry="16" fill="' + CIEL + '"/>' +
    '<rect x="109" y="60" width="6" height="14" fill="' + GRIS + '"/>' + biconcave(112, 46, 6, 16) +
    '<rect x="147" y="56" width="6" height="18" fill="' + GRIS + '"/><ellipse cx="150" cy="46" rx="4.500" ry="12" fill="' + CIEL + '"/>');
  const BANC_TROIS_NUIT = '<svg viewBox="0 0 190 170">' + LUMIERE_TROIS + "</svg>";
  // le projecteur de diapositives sur son meuble
  const PROJECTEUR = '<svg viewBox="0 0 112 120">' + ombre(56, 113, 50, 6) +
    '<rect x="8" y="58" width="92" height="56" rx="6" fill="' + BOIS2 + '"/><rect x="14" y="76" width="80" height="4" rx="2" fill="' + BOIS3 + '"/><rect x="46" y="88" width="16" height="5" rx="2.500" fill="' + BOIS3 + '"/>' +
    '<rect x="16" y="22" width="64" height="36" rx="8" fill="' + NOIR + '"/><rect x="30" y="13" width="28" height="12" rx="2" fill="' + IVOIRE + '"/><rect x="35" y="16" width="18" height="6" fill="' + CIEL + '"/>' +
    '<rect x="22" y="32" width="18" height="3" rx="1.500" fill="' + GRIS + '"/><rect x="22" y="39" width="18" height="3" rx="1.500" fill="' + GRIS + '"/><rect x="22" y="46" width="18" height="3" rx="1.500" fill="' + GRIS + '"/>' +
    '<rect x="78" y="30" width="22" height="20" rx="5" fill="' + NOIR + '"/><ellipse cx="101" cy="40" rx="3.500" ry="9" fill="' + CIEL + '"/></svg>';
  // la longue-vue en laiton, sur son trépied
  const LONGUE_VUE = '<svg viewBox="0 0 120 176">' + ombre(60, 168, 44, 7) +
    ligne("M60 98 L22 166 M60 98 L98 166 M60 98 V168", GRIS, 6) + '<circle cx="60" cy="96" r="9" fill="' + NOIR + '"/>' +
    '<g transform="rotate(-22 57 88)"><rect x="6" y="78" width="42" height="20" rx="6" fill="' + LAITON + '"/><rect x="46" y="80" width="32" height="16" rx="5" fill="' + LAITON2 + '"/>' +
    '<rect x="76" y="82" width="26" height="12" rx="4" fill="' + LAITON + '"/><rect x="100" y="84" width="10" height="8" rx="3" fill="' + NOIR + '"/>' +
    '<rect x="14" y="78" width="5" height="20" fill="' + BOIS3 + '"/><rect x="40" y="78" width="5" height="20" fill="' + BOIS3 + '"/><ellipse cx="6" cy="88" rx="3" ry="9" fill="' + CIEL + '"/></g></svg>';
  // au mur : le tableau, la chaîne des images écrite à la craie (A donne A1 par L1, A1 donne A' par L2)
  const craie = (x, y, t, s) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '">' + t + "</text>";
  const TABLEAU_CHAINE = '<svg viewBox="0 0 108 78"><rect x="2" y="2" width="104" height="70" rx="8" fill="' + BOIS2 + '"/><rect x="8" y="8" width="92" height="58" rx="4" fill="#24382f"/>' +
    '<g fill="' + IVOIRE + '" font-family="Nunito, sans-serif" font-weight="800" text-anchor="middle">' +
    craie(20, 37, "A", 14) + craie(37, 36, "→", 13) + craie(53, 37, 'A<tspan font-size="8" dy="3">1</tspan>', 14) + craie(72, 36, "→", 13) + craie(89, 37, "A\u2032", 14) +
    '<g fill-opacity=".7">' + craie(37, 53, "L1", 9) + craie(72, 53, "L2", 9) + "</g></g>" +
    '<rect x="20" y="70" width="68" height="6" rx="3" fill="' + BOIS1 + '"/><rect x="66" y="67" width="12" height="4" rx="2" fill="' + IVOIRE + '"/></svg>';
  // au mur : les formes de lentilles, convergentes (+) puis divergentes (−)
  const AFFICHE_FORMES = '<svg viewBox="0 0 96 80"><rect x="2" y="2" width="92" height="76" rx="11" fill="' + IVOIRE + '"/>' +
    '<ellipse cx="17" cy="36" rx="6" ry="20" fill="' + CIEL + '"/><path d="M32 16 H36 Q46 36 36 56 H32 Z" fill="' + CIEL + '"/>' +
    biconcave(59, 36, 6, 20) + '<path d="M75 16 Q67 36 75 56 H84 Q77 36 84 16 Z" fill="' + CIEL + '"/>' +
    '<rect x="44" y="14" width="2.400" height="44" rx="1.200" fill="' + TRAIT + '"/>' +
    '<g fill="' + ENCRE + '" font-family="Nunito, sans-serif" font-weight="1000" font-size="14" text-anchor="middle"><text x="25" y="73">+</text><text x="68" y="73">−</text></g></svg>';

  // ----- Palier 2 : l'instrument et l'œil -----
  // la table : la maquette de l'œil (cornée, iris, cristallin, rétine, nerf optique) et un monoculaire couché
  const TABLE_OEIL = table(
    '<rect x="34" y="76" width="32" height="6" rx="3" fill="' + GRIS + '"/><rect x="46" y="62" width="8" height="16" fill="' + GRIS + '"/>' +
    '<rect x="70" y="40" width="14" height="9" rx="3" fill="#e9c27a"/><circle cx="50" cy="44" r="24" fill="' + IVOIRE + '"/>' +
    '<path d="M62 23 A23 23 0 0 1 62 65" fill="none" stroke="' + RETINE + '" stroke-width="4.500" stroke-linecap="round"/>' +
    '<ellipse cx="27" cy="44" rx="5" ry="12" fill="' + CIEL + '"/><rect x="30" y="31" width="3.500" height="26" rx="1.700" fill="#5a86b8"/>' +
    '<ellipse cx="38" cy="44" rx="4" ry="9" fill="' + CIEL + '"/>' +
    '<rect x="112" y="58" width="56" height="16" rx="6" fill="' + NOIR + '"/><rect x="164" y="60" width="13" height="12" rx="3" fill="' + GRIS + '"/>' +
    '<rect x="130" y="58" width="5" height="16" fill="' + OR + '"/><ellipse cx="112" cy="66" rx="3" ry="8" fill="' + CIEL + '"/>');
  // la chambre photographique sur son trépied : l'objectif, le soufflet, le verre dépoli
  const CHAMBRE = '<svg viewBox="0 0 100 176">' + ombre(50, 168, 36, 6) +
    ligne("M50 80 L18 166 M50 80 L82 166 M50 80 V168", GRIS, 5) + '<rect x="8" y="72" width="86" height="8" rx="3" fill="' + BOIS3 + '"/>' +
    '<path d="M28 30 L72 20 V76 L28 66 Z" fill="' + NOIR + '"/>' +
    [37, 46, 55, 64].map(x => ligne("M" + x + " " + (28 - (x - 28) * 0.23) + " V" + (68 + (x - 28) * 0.23), "#3b414e", 2)).join("") +
    '<rect x="14" y="24" width="16" height="50" rx="3" fill="' + BOIS1 + '"/><rect x="4" y="40" width="12" height="18" rx="3" fill="' + NOIR + '"/><ellipse cx="4" cy="49" rx="2.500" ry="8" fill="' + CIEL + '"/>' +
    '<rect x="70" y="14" width="18" height="64" rx="3" fill="' + BOIS1 + '"/><rect x="74" y="20" width="10" height="52" rx="2" fill="#3a4f7a"/></svg>';
  // la mire de mise au point (étoile de Siemens), sur son pied
  const MIRE = '<svg viewBox="0 0 80 176">' + ombre(40, 168, 28, 6) +
    ligne("M40 76 L16 166 M40 76 L64 166 M40 76 V168", GRIS, 5) + '<rect x="4" y="4" width="72" height="72" rx="8" fill="' + IVOIRE + '"/>' +
    [...Array(10)].map((_, k) => { const a1 = k * Math.PI / 5, a2 = a1 + Math.PI / 10, r = 30;
      return '<path d="M40 40 L' + (40 + r * Math.cos(a1)).toFixed(1) + " " + (40 + r * Math.sin(a1)).toFixed(1) + " A" + r + " " + r + " 0 0 1 " + (40 + r * Math.cos(a2)).toFixed(1) + " " + (40 + r * Math.sin(a2)).toFixed(1) + ' Z" fill="' + ENCRE + '"/>'; }).join("") +
    "</svg>";
  // au mur : l'œil réduit, les rayons parallèles se croisent sur la rétine
  const AFFICHE_OEIL = '<svg viewBox="0 0 96 76"><rect x="2" y="2" width="92" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<circle cx="54" cy="38" r="25" fill="#f3dccd"/><path d="M68 17.500 A25 25 0 0 1 68 58.500" fill="none" stroke="' + RETINE + '" stroke-width="3.500" stroke-linecap="round"/>' +
    '<ellipse cx="30" cy="38" rx="4" ry="14" fill="' + CIEL + '"/>' + ligne("M8 26 H30 L78 38 M8 50 H30 L78 38", ENCRE, 1.800) + '<circle cx="78" cy="38" r="2.800" fill="' + RETINE + '"/></svg>';
  // au mur : les trois champs, de la pleine lumière au champ total
  const AFFICHE_CHAMPS = '<svg viewBox="0 0 84 84"><rect x="2" y="2" width="80" height="80" rx="11" fill="' + NOIR + '"/>' +
    '<circle cx="42" cy="42" r="32" fill="' + IVOIRE + '" fill-opacity=".22"/><circle cx="42" cy="42" r="22" fill="' + IVOIRE + '" fill-opacity=".5"/><circle cx="42" cy="42" r="12" fill="' + IVOIRE + '"/></svg>';

  // ----- Palier 3 : la mécanique (l'atelier) -----
  // l'établi : l'étau, une monture et son tournevis
  const ETABLI = table(
    '<rect x="18" y="58" width="44" height="24" rx="4" fill="#5f7f9a"/><rect x="20" y="44" width="11" height="18" rx="2" fill="' + ACIER + '"/><rect x="49" y="44" width="11" height="18" rx="2" fill="' + ACIER + '"/>' +
    '<rect x="62" y="66" width="26" height="5" rx="2.500" fill="' + GRIS + '"/><circle cx="88" cy="68.500" r="5" fill="' + GRIS + '"/>' +
    lunettes(130, 66, 10, NOIR) + '<path d="M106 63 L96 58 M154 63 L164 58" fill="none" stroke="' + NOIR + '" stroke-width="3.500" stroke-linecap="round"/>' +
    '<g transform="rotate(-14 162 78)"><rect x="142" y="75" width="16" height="8" rx="4" fill="' + ROUGE_OUTIL + '"/><rect x="157" y="77.500" width="22" height="3" rx="1.500" fill="' + ACIER + '"/></g>');
  // la caisse à outils
  const CAISSE_OUTILS = '<svg viewBox="0 0 100 84">' + ombre(50, 77, 46, 6) +
    '<path d="M28 20 V10 H72 V20" fill="none" stroke="' + GRIS + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<g transform="rotate(16 64 18)"><rect x="56" y="4" width="6" height="26" rx="3" fill="' + ACIER + '"/><circle cx="59" cy="6" r="6" fill="' + ACIER + '"/><rect x="56.500" y="-1" width="5" height="7" fill="' + ROUGE_OUTIL + '"/></g>' +
    '<path d="M10 32 L18 20 H82 L90 32 Z" fill="#a8443c"/><rect x="6" y="30" width="88" height="46" rx="6" fill="' + ROUGE_OUTIL + '"/>' +
    '<rect x="6" y="44" width="88" height="4" fill="#a8443c"/><rect x="43" y="40" width="14" height="10" rx="2" fill="' + OR + '"/></svg>';
  // l'armoire à tiroirs en métal
  const ARMOIRE_TIROIRS = '<svg viewBox="0 0 90 150">' + ombre(45, 143, 42, 6) +
    '<rect x="6" y="6" width="78" height="136" rx="6" fill="' + ACIER2 + '"/>' +
    [0, 1, 2, 3, 4].map(i => '<rect x="12" y="' + (12 + i * 25.500) + '" width="66" height="21" rx="3" fill="#8794a1"/><rect x="36" y="' + (20 + i * 25.500) + '" width="18" height="5" rx="2.500" fill="' + GRIS + '"/>' +
      '<rect x="18" y="' + (16 + i * 25.500) + '" width="10" height="5" rx="1" fill="' + IVOIRE + '"/>').join("") + "</svg>";
  // au mur : le panneau à outils (marteau, tournevis, clé, pince)
  const PANNEAU_OUTILS = '<svg viewBox="0 0 108 74"><rect x="2" y="2" width="104" height="70" rx="8" fill="' + BOIS1 + '"/>' +
    [...Array(8)].map((_, i) => [...Array(5)].map((_, j) => '<circle cx="' + (10 + i * 12.800) + '" cy="' + (10 + j * 13.500) + '" r="1.500" fill="' + BOIS2 + '"/>').join("")).join("") +
    '<rect x="15" y="22" width="6" height="40" rx="3" fill="' + BOIS3 + '"/><rect x="8" y="14" width="20" height="10" rx="2" fill="' + GRIS + '"/>' +
    '<rect x="34" y="12" width="9" height="19" rx="4" fill="' + ROUGE_OUTIL + '"/><rect x="37" y="30" width="3" height="28" rx="1.500" fill="' + ACIER + '"/>' +
    '<rect x="56" y="18" width="6" height="42" rx="3" fill="' + ACIER + '"/><circle cx="59" cy="16" r="8" fill="' + ACIER + '"/><rect x="56.500" y="7" width="5" height="10" fill="' + BOIS1 + '"/>' +
    ligne("M80 62 L88 30 M96 62 L88 30", ROUGE_OUTIL, 5) + ligne("M88 30 L84 14 M88 30 L92 14", GRIS, 3.500) + "</svg>";
  // au mur : le schéma d'une liaison pivot (l'arbre tourne dans son palier)
  const SCHEMA_PIVOT = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<rect x="30" y="26" width="32" height="24" rx="2" fill="none" stroke="' + BLEU + '" stroke-width="3.200"/>' +
    ligne("M10 38 H82", ENCRE, 3.200) + ligne("M24 31 V45 M68 31 V45", ENCRE, 3.200) +
    ligne("M70 22 Q76 13 82 21", RETINE, 2.600) + '<path d="M78 23.500 L84 23 L82 17 Z" fill="' + RETINE + '"/></svg>';

  // ----- Palier 4 : les appareils de l'opticien -----
  // la table : le frontofocomètre (oculaire, appui du verre, molette) et une paire de lunettes
  const CLAIR = "#d3d9df";
  const TABLE_FRONTO = table(
    '<rect x="26" y="70" width="64" height="12" rx="5" fill="#b4bcc5"/><rect x="66" y="14" width="15" height="60" rx="5" fill="' + CLAIR + '"/>' +
    '<rect x="36" y="12" width="46" height="15" rx="6" fill="' + CLAIR + '"/><g transform="rotate(-20 36 16)"><rect x="22" y="9" width="17" height="12" rx="4" fill="' + NOIR + '"/></g>' +
    '<rect x="46" y="27" width="8" height="12" fill="' + GRIS + '"/><ellipse cx="50" cy="42" rx="15" ry="3.500" fill="' + CIEL + '"/>' +
    '<rect x="34" y="45" width="32" height="4" rx="2" fill="' + GRIS + '"/><rect x="46" y="49" width="8" height="22" fill="' + GRIS + '"/><circle cx="85" cy="50" r="7" fill="' + NOIR + '"/>' +
    lunettes(142, 68, 11, "#7d4a6e"));
  // le skiascope, debout sur son socle, et son faisceau (il reste allumé dans le noir)
  const FAISCEAU_SKIA = '<path d="M46 23 L70 10 V42 L46 33 Z" fill="' + LUMIERE + '" fill-opacity=".38"/>';
  const SKIASCOPE = '<svg viewBox="0 0 72 124">' + ombre(34, 116, 26, 6) + FAISCEAU_SKIA +
    '<rect x="13" y="102" width="42" height="13" rx="5" fill="' + NOIR + '"/><rect x="28" y="44" width="12" height="60" rx="5" fill="' + GRIS + '"/>' +
    '<rect x="32" y="64" width="4" height="18" rx="2" fill="' + ACIER + '"/><rect x="21" y="12" width="26" height="34" rx="8" fill="' + NOIR + '"/><circle cx="34" cy="28" r="4.500" fill="' + CIEL + '"/></svg>';
  const SKIASCOPE_NUIT = '<svg viewBox="0 0 72 124">' + FAISCEAU_SKIA + '<circle cx="34" cy="28" r="4.500" fill="' + LUMIERE + '"/></svg>';
  // le réfracteur, suspendu à son bras
  const REFRACTEUR = '<svg viewBox="0 0 120 184">' + ombre(92, 176, 26, 6) +
    '<rect x="72" y="170" width="42" height="9" rx="4" fill="' + GRIS + '"/><rect x="88" y="28" width="10" height="146" rx="3" fill="' + GRIS + '"/>' +
    '<rect x="34" y="26" width="64" height="9" rx="4" fill="' + GRIS + '"/><rect x="51" y="33" width="9" height="12" fill="' + GRIS + '"/>' +
    '<rect x="6" y="42" width="100" height="52" rx="24" fill="#e8e4dc"/><rect x="48" y="50" width="16" height="36" rx="6" fill="' + CLAIR + '"/>' +
    '<circle cx="29" cy="68" r="12" fill="' + NOIR + '"/><circle cx="83" cy="68" r="12" fill="' + NOIR + '"/><circle cx="29" cy="68" r="6" fill="' + CIEL + '"/><circle cx="83" cy="68" r="6" fill="' + CIEL + '"/>' +
    [[16, 50], [42, 50], [70, 50], [96, 50]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + GRIS + '"/>').join("") + "</svg>";
  // au mur : ce qu'on voit à travers un œil astigmate, de la première focale à la seconde
  const AFFICHE_STURM = '<svg viewBox="0 0 96 72"><rect x="2" y="2" width="92" height="68" rx="11" fill="' + IVOIRE + '"/>' + ligne("M8 36 H88", TRAIT, 1.600) +
    '<rect x="8" y="34" width="18" height="4.500" rx="2.200" fill="' + BLEU + '"/><ellipse cx="34" cy="36" rx="6.500" ry="3.500" fill="' + BLEU + '"/>' +
    '<circle cx="48" cy="36" r="5" fill="' + BLEU + '"/><ellipse cx="62" cy="36" rx="3.500" ry="6.500" fill="' + BLEU + '"/><rect x="77" y="27" width="4.500" height="18" rx="2.200" fill="' + BLEU + '"/></svg>';
  // au mur : l'aberration sphérique, les rayons du bord se croisent avant ceux du centre
  const AFFICHE_ABERRATION = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="#2b2f36"/>' + ligne("M8 38 H84", IVOIRE, 1.400, ".4") +
    '<ellipse cx="24" cy="38" rx="4.500" ry="28" fill="' + CIEL + '" fill-opacity=".85"/>' +
    ligne("M8 14 H24 L56 38 L66 45.500 M8 62 H24 L56 38 L66 30.500", "#e0526b", 1.800) + ligne("M8 26 H24 L72 38 L80 40 M8 50 H24 L72 38 L80 36", LUMIERE, 1.800) + "</svg>";

  // =====================================================================
  // Maths (U41) : la salle de classe, la salle du temps qui passe, la salle des jeux de hasard, la salle des lois
  // =====================================================================
  const MARINE = "#3d5fa6", MAUVE = "#7d6fc9", POMME = "#5fa37a", BRIQUE = "#c9544a";
  const grille = (x, y, w, h, pas, c) => { let s = ""; for (let i = x + pas; i < x + w - 0.5; i += pas) s += '<rect x="' + i + '" y="' + y + '" width="1" height="' + h + '" fill="' + c + '"/>';
    for (let j = y + pas; j < y + h - 0.5; j += pas) s += '<rect x="' + x + '" y="' + j + '" width="' + w + '" height="1" fill="' + c + '"/>'; return s; };
  // la courbe en cloche, de x0 à x1, pied à y0, hauteur h
  const cloche = (x0, x1, y0, h) => { const p = []; for (let k = 0; k <= 30; k++) { const t = -3 + k * 0.2; p.push((x0 + (x1 - x0) * k / 30).toFixed(1) + " " + (y0 - h * Math.exp(-t * t / 2)).toFixed(1)); } return "M" + p.join(" L"); };

  // ----- Palier 1 : suites et fonctions (la salle de classe) -----
  // la table : une pile de manuels, la calculatrice graphique (une courbe à l'écran) et le compas
  const TABLE_CAHIER = table(
    '<rect x="16" y="70" width="62" height="12" rx="3" fill="' + MARINE + '"/><rect x="21" y="59" width="54" height="11" rx="3" fill="' + BRIQUE + '"/><rect x="15" y="49" width="58" height="10" rx="3" fill="' + POMME + '"/>' +
    '<rect x="70" y="72" width="6" height="8" fill="' + IVOIRE + '" fill-opacity=".5"/>' +
    '<rect x="98" y="26" width="32" height="56" rx="6" fill="' + NOIR + '"/><rect x="102" y="31" width="24" height="18" rx="2" fill="#a9c7a0"/>' +
    ligne("M104 46 Q110 46 114 40 T124 33", "#2f4a2a", 1.600) +
    [0, 1, 2].map(r => [0, 1, 2, 3].map(c => '<rect x="' + (103 + c * 6) + '" y="' + (54 + r * 8) + '" width="4" height="5" rx="1.500" fill="' + (r === 0 && c === 3 ? OR : GRIS) + '"/>').join("")).join("") +
    ligne("M162 32 L150 81 M162 32 L174 81", ACIER, 3) + '<circle cx="162" cy="30" r="4" fill="' + GRIS + '"/><rect x="160.500" y="20" width="3" height="8" rx="1.500" fill="' + GRIS + '"/>');
  // le boulier : 1, 2, 3, 4, 5 boules, une suite qui monte
  const BOULIER = '<svg viewBox="0 0 100 124">' + ombre(50, 117, 44, 6) + ligne("M16 88 L10 116 M84 88 L90 116", BOIS3, 5) +
    '<rect x="6" y="8" width="88" height="82" rx="7" fill="' + BOIS2 + '"/><rect x="13" y="15" width="74" height="68" rx="3" fill="#3b2a1c"/>' +
    [0, 1, 2, 3, 4].map(i => '<rect x="13" y="' + (25.500 + i * 12.500) + '" width="74" height="2" fill="' + ACIER + '"/>' +
      [...Array(i + 1)].map((_, k) => '<circle cx="' + (20 + k * 9.500) + '" cy="' + (26.500 + i * 12.500) + '" r="4.600" fill="' + [BRIQUE, OR, POMME, MARINE, MAUVE][i] + '"/>').join("")).join("") + "</svg>";
  // au mur : le tableau, la suite arithmétique et ses termes qui montent
  const TABLEAU_SUITE = '<svg viewBox="0 0 108 78"><rect x="2" y="2" width="104" height="70" rx="8" fill="' + BOIS2 + '"/><rect x="8" y="8" width="92" height="58" rx="4" fill="#24382f"/>' +
    '<text x="54" y="30" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="12.500" fill="' + IVOIRE + '">u<tspan font-size="7.500" dy="3">n+1</tspan><tspan dy="-3"> = u</tspan><tspan font-size="7.500" dy="3">n</tspan><tspan dy="-3"> + r</tspan></text>' +
    [0, 1, 2, 3, 4].map(k => '<circle cx="' + (24 + k * 15) + '" cy="' + (58 - k * 4.500) + '" r="2.800" fill="' + IVOIRE + '"/>').join("") +
    '<rect x="20" y="70" width="68" height="6" rx="3" fill="' + BOIS1 + '"/><rect x="28" y="67" width="12" height="4" rx="2" fill="' + IVOIRE + '"/></svg>';
  // au mur : une courbe sur papier quadrillé
  const AFFICHE_COURBE = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' + grille(10, 10, 72, 56, 8, TRAIT) +
    ligne("M14 66 V10 M10 62 H82", ENCRE, 2) + ligne("M14 60 C40 59 58 50 80 14", MARINE, 3) + "</svg>";

  // ----- Palier 2 : intégrales et équations différentielles -----
  // la table : le bécher de thé qui refroidit, son thermomètre, le sablier et le chronomètre
  const TABLE_REFROIDISSEMENT = table(
    ligne("M38 30 Q34 24 38 18 T38 6 M48 30 Q44 24 48 18 T48 6", IVOIRE, 2.200, ".45") +
    '<path d="M28 34 H64 V77 Q64 82 59 82 H33 Q28 82 28 77 Z" fill="' + CIEL + '" fill-opacity=".45"/><rect x="29" y="52" width="34" height="29" rx="3" fill="' + BOIS1 + '" fill-opacity=".85"/>' +
    '<rect x="51" y="16" width="6" height="58" rx="3" fill="' + IVOIRE + '"/><rect x="53" y="40" width="2" height="32" fill="' + BRIQUE + '"/><circle cx="54" cy="73" r="5" fill="' + BRIQUE + '"/>' +
    '<rect x="96" y="28" width="38" height="6" rx="3" fill="' + BOIS3 + '"/><rect x="96" y="76" width="38" height="6" rx="3" fill="' + BOIS3 + '"/>' +
    '<path d="M100 34 H130 L118 55 L130 76 H100 L112 55 Z" fill="' + CIEL + '" fill-opacity=".5"/><path d="M106 40 H124 L115 52 Z M103 76 L115 64 L127 76 Z" fill="' + OR + '"/>' +
    '<rect x="114" y="52" width="2" height="14" fill="' + OR + '"/>' +
    '<circle cx="164" cy="64" r="17" fill="' + NOIR + '"/><circle cx="164" cy="64" r="13" fill="' + IVOIRE + '"/><rect x="161" y="42" width="6" height="6" rx="2" fill="' + NOIR + '"/>' +
    ligne("M164 64 V55 M164 64 L170 67", ENCRE, 2));
  // l'horloge comtoise : le balancier qui oscille
  const HORLOGE_COMTOISE = '<svg viewBox="0 0 70 196">' + ombre(35, 189, 30, 6) +
    '<rect x="8" y="176" width="54" height="13" rx="4" fill="' + BOIS3 + '"/><rect x="14" y="56" width="42" height="124" rx="6" fill="' + BOIS2 + '"/>' +
    '<rect x="21" y="66" width="28" height="100" rx="12" fill="#2a1d14"/><rect x="34" y="68" width="2" height="72" fill="' + OR + '" transform="rotate(8 35 68)"/>' +
    '<circle cx="45" cy="141" r="9" fill="' + OR + '"/>' +
    '<rect x="6" y="6" width="58" height="56" rx="12" fill="' + BOIS2 + '"/><circle cx="35" cy="34" r="20" fill="' + IVOIRE + '"/>' +
    [...Array(12)].map((_, k) => '<rect x="34.200" y="16" width="1.600" height="4" fill="' + ENCRE + '" transform="rotate(' + (k * 30) + ' 35 34)"/>').join("") +
    ligne("M35 34 V22 M35 34 L43 38", ENCRE, 2.400) + "</svg>";
  // au mur : l'aire sous la courbe, entre a et b
  const AFFICHE_AIRE = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<path d="M32 62 V40.500 C42 33 54 28 66 26.800 V62 Z" fill="' + MAUVE + '" fill-opacity=".55"/>' +
    ligne("M12 66 V10 M8 62 H84", ENCRE, 2) + ligne("M14 50 C26 44 40 34 50 31 S72 25 82 24", MAUVE, 3) +
    '<g fill="' + ENCRE + '" font-family="Nunito, sans-serif" font-weight="900" font-size="9" text-anchor="middle"><text x="32" y="72">a</text><text x="66" y="72">b</text></g></svg>';
  // au mur : le tableau, l'intégrale et l'équation différentielle
  const TABLEAU_INTEGRALE = '<svg viewBox="0 0 108 78"><rect x="2" y="2" width="104" height="70" rx="8" fill="' + BOIS2 + '"/><rect x="8" y="8" width="92" height="58" rx="4" fill="#24382f"/>' +
    '<g fill="' + IVOIRE + '" font-family="Nunito, sans-serif" font-weight="800" text-anchor="middle">' + craie(54, 32, "∫ f(x) dx", 13) + craie(54, 54, "y\u2032 = a y + b", 12) + "</g>" +
    '<rect x="20" y="70" width="68" height="6" rx="3" fill="' + BOIS1 + '"/><rect x="66" y="67" width="12" height="4" rx="2" fill="' + IVOIRE + '"/></svg>';

  // ----- Palier 3 : statistique et probabilités (la salle des jeux de hasard) -----
  // la table : deux dés, un éventail de cartes, une pile de jetons
  const point = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="2.300" fill="' + NOIR + '"/>';
  const TABLE_JEU = table(
    '<rect x="22" y="54" width="28" height="28" rx="6" fill="' + IVOIRE + '"/>' + point(29, 61) + point(36, 68) + point(43, 75) +
    '<g transform="rotate(14 66 72)"><rect x="56" y="62" width="21" height="21" rx="5" fill="' + IVOIRE + '"/>' + point(61, 67) + point(72, 67) + point(61, 78) + point(72, 78) + "</g>" +
    [-16, 0, 16].map((a, i) => '<g transform="rotate(' + a + ' 128 84)"><rect x="115" y="40" width="26" height="38" rx="4" fill="' + IVOIRE + '"/>' +
      '<circle cx="128" cy="57" r="5" fill="' + (i === 1 ? NOIR : BRIQUE) + '"/></g>').join("") +
    [0, 1, 2, 3].map(k => '<ellipse cx="166" cy="' + (78 - k * 5) + '" rx="11" ry="4" fill="' + (k % 2 ? IVOIRE : BRIQUE) + '"/>').join(""));
  // l'urne de tirage : une boule de verre pleine de boules de couleur, sur son pied
  const URNE = '<svg viewBox="0 0 92 156">' + ombre(46, 149, 32, 6) +
    '<rect x="20" y="138" width="52" height="11" rx="4" fill="' + GRIS + '"/><rect x="41" y="86" width="10" height="56" fill="' + GRIS + '"/>' +
    '<circle cx="46" cy="50" r="38" fill="' + CIEL + '" fill-opacity=".3"/>' +
    [[30, 70, BRIQUE], [44, 74, OR], [58, 70, MARINE], [37, 59, POMME], [52, 60, BRIQUE], [66, 58, OR], [26, 50, MARINE], [45, 47, IVOIRE], [60, 44, POMME]].map(([x, y, c]) => '<circle cx="' + x + '" cy="' + y + '" r="6.500" fill="' + c + '"/>').join("") +
    '<path d="M30 22 Q36 16 44 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".6"/>' +
    ligne("M84 50 H90 V62", GRIS, 4) + '<circle cx="90" cy="64" r="3.500" fill="' + BRIQUE + '"/></svg>';
  // au mur : l'histogramme
  const HISTOGRAMME = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    [14, 26, 40, 30, 18, 9].map((h, i) => '<rect x="' + (14 + i * 11) + '" y="' + (62 - h) + '" width="10" height="' + h + '" fill="' + (i % 2 ? POMME : "#3f7a52") + '"/>').join("") +
    ligne("M12 62 H82", ENCRE, 2) + "</svg>";
  // au mur : le nuage de points et sa droite d'ajustement
  const NUAGE = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' + ligne("M12 66 V10 M8 62 H84", ENCRE, 2) +
    ligne("M16 56 L80 18", BRIQUE, 2.400) +
    [[20, 52], [27, 54], [32, 45], [40, 44], [45, 38], [52, 40], [58, 31], [64, 30], [70, 24], [76, 23]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.600" fill="' + MARINE + '"/>').join("") + "</svg>";

  // ----- Palier 4 : lois, estimation et tests -----
  // la planche de Galton : les billes rebondissent sur les clous et dessinent une cloche
  const GALTON_TAS = [1, 3, 6, 8, 6, 3, 1];
  const GALTON = '<svg viewBox="0 0 92 188">' + ombre(46, 181, 34, 6) + ligne("M20 168 L14 180 M72 168 L78 180", BOIS3, 5) +
    '<rect x="8" y="4" width="76" height="168" rx="7" fill="' + BOIS1 + '"/><rect x="14" y="10" width="64" height="156" rx="4" fill="#2b2f36"/>' +
    '<path d="M30 12 H62 L50 26 H42 Z" fill="' + ACIER + '"/>' +
    [...Array(7)].map((_, r) => [...Array(r + 1)].map((_, k) => '<circle cx="' + (46 + (k - r / 2) * 8.500) + '" cy="' + (34 + r * 8) + '" r="1.600" fill="' + IVOIRE + '"/>').join("")).join("") +
    [1, 2, 3, 4, 5, 6].map(i => '<rect x="' + (16.500 + i * 8.500) + '" y="104" width="1.500" height="60" fill="' + ACIER + '"/>').join("") +
    GALTON_TAS.map((n, i) => [...Array(n)].map((_, j) => '<circle cx="' + (21.500 + i * 8.500) + '" cy="' + (160 - j * 6.500) + '" r="3" fill="' + OR + '"/>').join("")).join("") +
    '<circle cx="44" cy="40" r="3" fill="' + OR + '"/><circle cx="50" cy="66" r="3" fill="' + OR + '"/></svg>';
  // la table : le bocal de billes, l'échantillon dans une coupelle, le carnet des résultats
  const TABLE_ECHANTILLON = table(
    '<rect x="22" y="30" width="56" height="52" rx="9" fill="' + CIEL + '" fill-opacity=".3"/><rect x="27" y="23" width="46" height="9" rx="3" fill="' + BOIS3 + '"/>' +
    [...Array(18)].map((_, k) => '<circle cx="' + (31 + (k % 6) * 7.600) + '" cy="' + (75 - Math.floor(k / 6) * 8 - (k % 2) * 2) + '" r="3.500" fill="' + [BRIQUE, OR, MARINE][k % 3] + '"/>').join("") +
    '<path d="M94 70 H134 Q130 82 114 82 Q98 82 94 70 Z" fill="' + ACIER + '"/><circle cx="106" cy="67" r="3.500" fill="' + OR + '"/><circle cx="114" cy="66" r="3.500" fill="' + BRIQUE + '"/><circle cx="122" cy="67" r="3.500" fill="' + OR + '"/>' +
    '<rect x="146" y="46" width="34" height="36" rx="3" fill="' + IVOIRE + '"/>' + lignes(151, 54, [22, 18, 24, 14], 7));
  // au mur : la loi normale
  const AFFICHE_CLOCHE = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<path d="' + cloche(12, 80, 60, 44) + ' L80 60 L12 60 Z" fill="' + OR + '" fill-opacity=".45"/>' + ligne(cloche(12, 80, 60, 44), "#a8792f", 2.600) +
    ligne("M46 14 V60", ENCRE, 1.400, ".5") + ligne("M8 60 H84", ENCRE, 2) + "</svg>";
  // au mur : des intervalles de confiance autour de la vraie valeur ; un seul la manque
  const AFFICHE_INTERVALLE = '<svg viewBox="0 0 92 76"><rect x="2" y="2" width="88" height="72" rx="11" fill="' + IVOIRE + '"/>' +
    '<path d="M46 9 V67" fill="none" stroke="' + ENCRE + '" stroke-width="1.600" stroke-dasharray="3 3"/>' +
    [[22, 60, MARINE], [30, 72, MARINE], [52, 80, BRIQUE], [18, 54, MARINE], [28, 64, MARINE]].map(([a, b, c], i) => { const y = 16 + i * 11;
      return ligne("M" + a + " " + y + " H" + b + " M" + a + " " + (y - 3) + " V" + (y + 3) + " M" + b + " " + (y - 3) + " V" + (y + 3), c, 2.200) + '<circle cx="' + ((a + b) / 2) + '" cy="' + y + '" r="2.200" fill="' + c + '"/>'; }).join("") + "</svg>";

  window.DECORS_HISTOIRE = {
    examen: {
      mur: [{ x: 0.2, l: 72, haut: 14, svg: ECHELLE }, { x: 0.8, l: 62, haut: 26, svg: CADRAN }],
      meubles: [
        { cote: -1, rang: 0.45, l: 176, svg: BUREAU },
        { cote: 1, rang: 2.05, l: 58, svg: TABOURET },
        { cote: 1, rang: 3.15, l: 166, svg: FAUTEUIL },
        { cote: -1, rang: 5.25, l: 70, svg: PLANTE },
        { cote: 1, rang: 5.55, l: 78, svg: GUERIDON }
      ]
    },
    couple: {
      mur: [{ x: 0.2, l: 70, haut: 22, svg: SCHOBER }, { x: 0.8, l: 88, haut: 32, svg: YEUX }],
      meubles: [
        { cote: -1, rang: 1.05, l: 84, svg: WORTH, nuit: WORTH_NUIT },
        { cote: 1, rang: 2.65, l: 170, svg: TABLE_BINO },
        { cote: 1, rang: 4.45, l: 58, svg: tabouret("#d9b26f", "#ecd3a0") },
        { cote: -1, rang: 5.0, l: 66, svg: LAMPADAIRE }
      ]
    },
    lentilles: {
      mur: [{ x: 0.2, l: 64, haut: 26, svg: MIROIR }, { x: 0.8, l: 86, haut: 36, svg: TABLETTE }],
      meubles: [
        { cote: -1, rang: 0.15, l: 150, svg: LAVABO },
        { cote: 1, rang: 2.3, l: 160, svg: LAMPE_A_FENTE },
        { cote: 1, rang: 4.1, l: 58, svg: tabouret("#5fb8b0", "#84cfc8") },
        { cote: -1, rang: 5.1, l: 78, svg: ETAGERE }
      ]
    },
    fond: {
      mur: [{ x: 0.2, l: 68, haut: 26, svg: AMSLER }, { x: 0.5, l: 104, haut: 16, svg: DIPLOME }, { x: 0.8, l: 86, haut: 28, svg: COUPE }],
      meubles: [
        { cote: -1, rang: -0.05, l: 168, svg: RETINO },
        { cote: 1, rang: 1.75, l: 140, svg: ECRAN_FOND, nuit: ECRAN_NUIT },
        { cote: 1, rang: 3.3, l: 60, svg: LAMPADAIRE },
        { cote: -1, rang: 3.95, l: 70, svg: PLANTE }
      ]
    },
    // ----- Économie-gestion (U3) -----
    boutique: {
      mur: [{ x: 0.2, l: 84, haut: 14, svg: VITRINE }, { x: 0.8, l: 66, haut: 16, svg: AFFICHE }],
      meubles: [
        { cote: -1, rang: 0.4, l: 168, svg: PRESENTOIR },
        { cote: 1, rang: 1.7, l: 60, svg: MIROIR_PIED },
        { cote: 1, rang: 2.9, l: 140, svg: BANQUETTE },
        { cote: 1, rang: 4.3, l: 66, svg: CHEVALET },
        { cote: -1, rang: 4.9, l: 66, svg: PLANTE }
      ]
    },
    caisse: {
      mur: [{ x: 0.2, l: 92, haut: 30, svg: ETIQUETTE }, { x: 0.8, l: 80, haut: 20, svg: SEUIL }],
      meubles: [
        { cote: -1, rang: 0.35, l: 176, svg: COMPTOIR },
        { cote: 1, rang: 2.15, l: 62, svg: TOURNIQUET },
        { cote: 1, rang: 4.2, l: 96, svg: CARTONS },
        { cote: -1, rang: 5.2, l: 58, svg: tabouret(CORAIL, "#f6b7a0") }
      ]
    },
    gerant: {
      mur: [{ x: 0.2, l: 80, haut: 22, svg: BARRES }, { x: 0.8, l: 60, haut: 24, svg: HORLOGE }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: BUREAU_GERANT },
        { cote: 1, rang: 1.7, l: 80, svg: FAUTEUIL_BUREAU },
        { cote: 1, rang: 3.15, l: 94, svg: ARMOIRE },
        { cote: -1, rang: 5.2, l: 70, svg: COFFRE }
      ]
    },
    droit: {
      mur: [{ x: 0.2, l: 64, haut: 18, svg: REGLEMENT }, { x: 0.5, l: 104, haut: 16, svg: DIPLOME }, { x: 0.8, l: 84, haut: 26, svg: PLANNING }],
      meubles: [
        { cote: -1, rang: 0.1, l: 176, svg: BUREAU_DROIT },
        { cote: 1, rang: 1.8, l: 62, svg: CHAISE },
        { cote: 1, rang: 3.3, l: 94, svg: BIBLIOTHEQUE },
        { cote: -1, rang: 3.95, l: 70, svg: PLANTE }
      ]
    },
    // ----- OGP (U42) -----
    tp: {
      mur: [{ x: 0.2, l: 92, haut: 18, svg: TABLEAU_NOIR }, { x: 0.8, l: 82, haut: 20, svg: SCHEMA_RAYONS }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: BANC },
        { cote: 1, rang: 1.75, l: 58, svg: tabouret("#5f86c9", "#8aa8dc") },
        { cote: 1, rang: 2.9, l: 66, svg: ECRAN_PIED },
        { cote: 1, rang: 4.3, l: 92, svg: CAISSE_LENTILLES },
        { cote: -1, rang: 5.9, l: 66, svg: PLANTE }
      ]
    },
    instruments: {
      mur: [{ x: 0.2, l: 82, haut: 22, svg: AFFICHE_AFOCALE }, { x: 0.8, l: 80, haut: 22, svg: CARTE_CIEL }],
      meubles: [
        { cote: -1, rang: 0.35, l: 176, svg: TABLE_MICRO },
        { cote: 1, rang: 2.15, l: 92, svg: TELESCOPE },
        { cote: 1, rang: 4.2, l: 74, svg: JUMELLES },
        { cote: -1, rang: 5.2, l: 58, svg: tabouret(OR, "#ecd3a0") },
        { cote: -1, rang: 6.4, l: 66, svg: PLANTE }
      ]
    },
    champs: {
      mur: [{ x: 0.2, l: 66, haut: 22, svg: IRIS }, { x: 0.8, l: 84, haut: 22, svg: PHOTO }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: TABLE_OBJECTIFS },
        { cote: 1, rang: 1.7, l: 62, svg: APPAREIL },
        { cote: 1, rang: 3.15, l: 76, svg: STUDIO, nuit: STUDIO_NUIT },
        { cote: -1, rang: 5.2, l: 58, svg: tabouret("#5fb89a", "#86d0b6") }
      ]
    },
    lumiere: {
      mur: [{ x: 0.2, l: 64, haut: 18, svg: AFFICHE_PRISME }, { x: 0.5, l: 104, haut: 16, svg: DIPLOME }, { x: 0.8, l: 84, haut: 28, svg: FRANGES }],
      meubles: [
        { cote: -1, rang: 0.1, l: 176, svg: TABLE_PRISME, nuit: TABLE_PRISME_NUIT },
        { cote: 1, rang: 1.8, l: 96, svg: POLARISEURS },
        { cote: 1, rang: 3.3, l: 66, svg: LAMPADAIRE },
        { cote: -1, rang: 3.95, l: 70, svg: PLANTE }
      ]
    },
    // ----- ETSO (U43) -----
    chaine: {
      mur: [{ x: 0.2, l: 92, haut: 18, svg: TABLEAU_CHAINE }, { x: 0.8, l: 82, haut: 18, svg: AFFICHE_FORMES }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: BANC_TROIS, nuit: BANC_TROIS_NUIT },
        { cote: 1, rang: 1.75, l: 58, svg: tabouret("#4f97b5", "#7ab3cb") },
        { cote: 1, rang: 2.9, l: 92, svg: LONGUE_VUE },
        { cote: 1, rang: 4.3, l: 96, svg: PROJECTEUR },
        { cote: -1, rang: 5.9, l: 66, svg: PLANTE }
      ]
    },
    regard: {
      mur: [{ x: 0.2, l: 82, haut: 22, svg: AFFICHE_OEIL }, { x: 0.8, l: 70, haut: 20, svg: AFFICHE_CHAMPS }],
      meubles: [
        { cote: -1, rang: 0.35, l: 176, svg: TABLE_OEIL },
        { cote: 1, rang: 2.15, l: 76, svg: CHAMBRE },
        { cote: 1, rang: 4.2, l: 62, svg: MIRE },
        { cote: -1, rang: 5.2, l: 58, svg: tabouret("#d98a6a", "#ecae94") },
        { cote: -1, rang: 6.4, l: 66, svg: PLANTE }
      ]
    },
    meca: {
      mur: [{ x: 0.2, l: 94, haut: 20, svg: PANNEAU_OUTILS }, { x: 0.8, l: 80, haut: 22, svg: SCHEMA_PIVOT }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: ETABLI },
        { cote: 1, rang: 1.7, l: 82, svg: CAISSE_OUTILS },
        { cote: 1, rang: 3.15, l: 74, svg: ARMOIRE_TIROIRS },
        { cote: -1, rang: 5.2, l: 58, svg: tabouret("#8794a1", "#aab4bf") }
      ]
    },
    appareils: {
      mur: [{ x: 0.2, l: 82, haut: 26, svg: AFFICHE_STURM }, { x: 0.5, l: 104, haut: 16, svg: DIPLOME }, { x: 0.8, l: 80, haut: 22, svg: AFFICHE_ABERRATION }],
      meubles: [
        { cote: -1, rang: 0.1, l: 176, svg: TABLE_FRONTO },
        { cote: 1, rang: 1.8, l: 58, svg: SKIASCOPE, nuit: SKIASCOPE_NUIT },
        { cote: 1, rang: 3.15, l: 100, svg: REFRACTEUR },
        { cote: -1, rang: 3.95, l: 70, svg: PLANTE }
      ]
    },
    // ----- Maths (U41) -----
    classe: {
      mur: [{ x: 0.2, l: 92, haut: 18, svg: TABLEAU_SUITE }, { x: 0.8, l: 80, haut: 22, svg: AFFICHE_COURBE }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: TABLE_CAHIER },
        { cote: 1, rang: 1.75, l: 58, svg: tabouret("#5f86c9", "#8aa8dc") },
        { cote: 1, rang: 2.9, l: 86, svg: BOULIER },
        { cote: -1, rang: 5.2, l: 66, svg: PLANTE }
      ]
    },
    integrales: {
      mur: [{ x: 0.2, l: 92, haut: 18, svg: TABLEAU_INTEGRALE }, { x: 0.8, l: 80, haut: 22, svg: AFFICHE_AIRE }],
      meubles: [
        { cote: -1, rang: 0.35, l: 176, svg: TABLE_REFROIDISSEMENT },
        { cote: 1, rang: 2.15, l: 58, svg: HORLOGE_COMTOISE },
        { cote: 1, rang: 4.2, l: 58, svg: tabouret("#8f7fd6", "#b0a4e4") },
        { cote: -1, rang: 5.2, l: 66, svg: PLANTE }
      ]
    },
    stats: {
      mur: [{ x: 0.2, l: 80, haut: 22, svg: HISTOGRAMME }, { x: 0.8, l: 80, haut: 22, svg: NUAGE }],
      meubles: [
        { cote: -1, rang: 0.2, l: 176, svg: TABLE_JEU },
        { cote: 1, rang: 1.7, l: 76, svg: URNE },
        { cote: 1, rang: 3.15, l: 58, svg: tabouret("#5fa37a", "#86c09c") },
        { cote: -1, rang: 5.2, l: 66, svg: PLANTE }
      ]
    },
    lois: {
      mur: [{ x: 0.2, l: 80, haut: 22, svg: AFFICHE_CLOCHE }, { x: 0.5, l: 104, haut: 16, svg: DIPLOME }, { x: 0.8, l: 80, haut: 22, svg: AFFICHE_INTERVALLE }],
      meubles: [
        { cote: -1, rang: 0.1, l: 176, svg: TABLE_ECHANTILLON },
        { cote: 1, rang: 1.8, l: 70, svg: GALTON },
        { cote: 1, rang: 3.3, l: 66, svg: LAMPADAIRE },
        { cote: -1, rang: 3.95, l: 70, svg: PLANTE }
      ]
    }
  };

  // =====================================================================
  // Les icônes des cases : formes pleines, en aplats, comme le reste. Trois teintes, données par la case (histoire.css) :
  //   currentColor = le dessin ; var(--i2) = sa teinte claire ; var(--plat) = la couleur du plateau (pour « percer » le dessin)
  // Une icône par thème du QCM (un thème sans icône garde son numéro), une pour l'Atelier, la clé (fin de palier :
  // elle ouvre la porte) et la coupe (fin du dernier palier).
  // =====================================================================
  const ico = d => '<svg class="ico-case" viewBox="0 0 40 40" aria-hidden="true">' + d + "</svg>";
  const P = 'fill="currentColor"', T2 = 'fill="var(--i2)"', TROU = 'fill="var(--plat)"';
  const trait = l => 'fill="none" stroke="currentColor" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"';
  window.ICONES_HISTOIRE = {
    themes: {
      // l'échelle d'acuité
      "Examen préliminaire": ico('<rect x="6" y="3" width="28" height="34" rx="7" ' + T2 + '/>' +
        '<path d="M15 8.500 H25.500 V12 H18.600 V14 H24 V17.300 H18.600 V19.500 H25.500 V23 H15 Z" ' + P + '/>' +
        '<circle cx="13.500" cy="28" r="2" ' + P + '/><circle cx="20" cy="28" r="2" ' + P + '/><circle cx="26.500" cy="28" r="2" ' + P + '/>' +
        '<circle cx="12" cy="33" r="1.200" ' + P + '/><circle cx="17.300" cy="33" r="1.200" ' + P + '/><circle cx="22.700" cy="33" r="1.200" ' + P + '/><circle cx="28" cy="33" r="1.200" ' + P + '/>'),
      // la lunette d'essai : deux verres ronds sous une barre
      "Réfraction": ico('<rect x="5" y="8" width="30" height="4" rx="2" ' + P + '/><rect x="8.500" y="9" width="3.400" height="6" rx="1.700" ' + P + '/><rect x="28.100" y="9" width="3.400" height="6" rx="1.700" ' + P + '/>' +
        '<circle cx="10.200" cy="23.500" r="6.800" ' + T2 + '/><circle cx="29.800" cy="23.500" r="6.800" ' + T2 + '/>' +
        '<circle cx="10.200" cy="23.500" r="6.800" ' + trait(3.6) + '/><circle cx="29.800" cy="23.500" r="6.800" ' + trait(3.6) + '/>' +
        '<path d="M17.600 22 Q20 18 22.400 22" ' + trait(3.2) + '/>'),
      // le masquage : un œil ouvert, l'autre derrière le cache
      "Masquage et phories": ico('<path d="M1 17.500 Q11 4.500 21 17.500 Q11 30.500 1 17.500 Z" ' + T2 + '/><circle cx="11" cy="17.500" r="4.800" ' + P + '/>' +
        '<rect x="26.400" y="20" width="6.200" height="18.500" rx="3.100" ' + P + '/><circle cx="29.500" cy="15.500" r="9.500" ' + P + '/>'),
      // le test de Worth : un losange, deux croix, un rond
      "Worth": ico('<path d="M20 3 L26 9 L20 15 L14 9 Z" ' + P + ' stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>' +
        '<rect x="2.500" y="19" width="12" height="4.400" rx="2.200" ' + P + '/><rect x="6.300" y="15.200" width="4.400" height="12" rx="2.200" ' + P + '/>' +
        '<rect x="25.500" y="19" width="12" height="4.400" rx="2.200" ' + P + '/><rect x="29.300" y="15.200" width="4.400" height="12" rx="2.200" ' + P + '/>' +
        '<circle cx="20" cy="32.500" r="5.500" ' + P + '/>'),
      // la vision binoculaire : deux champs qui se recouvrent
      "Vision binoculaire": ico('<circle cx="14" cy="20" r="11" ' + T2 + '/><circle cx="26" cy="20" r="11" ' + T2 + '/>' +
        '<path d="M20 10.780 A11 11 0 0 1 20 29.220 A11 11 0 0 1 20 10.780 Z" ' + P + '/>'),
      // la lentille de contact (une petite coupelle) et sa goutte
      "Lentilles": ico('<path d="M4.500 18.500 Q20 48 35.500 18.500 Z" ' + T2 + '/>' +
        '<path d="M3.500 18 Q20 50 36.500 18 Q20 37.500 3.500 18 Z" ' + P + ' stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>' +
        '<path d="M20 2 Q24.400 7.800 24.400 10 A4.400 4.400 0 0 1 15.600 10 Q15.600 7.800 20 2 Z" ' + P + '/>'),
      // l'anisométropie : deux verres qui n'ont pas la même taille
      "Anisométropie": ico('<circle cx="12" cy="21" r="8.600" ' + T2 + '/><circle cx="31.300" cy="21" r="4.800" ' + T2 + '/>' +
        '<circle cx="12" cy="21" r="8.600" ' + trait(3.6) + '/><circle cx="31.300" cy="21" r="4.800" ' + trait(3.4) + '/>' +
        '<path d="M21.600 19 Q23.300 16.200 25 19" ' + trait(3) + '/>'),
      // le fond d'œil : la papille et ses vaisseaux
      "Pathologie": ico('<circle cx="20" cy="20" r="17" ' + P + '/><circle cx="27" cy="19.500" r="4.800" ' + TROU + '/>' +
        '<path d="M24.500 16.500 Q18 8.500 9.500 11 M24.500 22.500 Q18 31 9.500 28.500 M28.500 15 Q30 10 27.500 6.500 M28.500 24 Q30 29.500 27.500 33.500" fill="none" stroke="var(--plat)" stroke-width="2.300" stroke-linecap="round"/>' +
        '<circle cx="13" cy="19.800" r="2.200" ' + T2 + '/>'),
      // ----- Économie-gestion (U3) -----
      // la zone de chalandise : un repère sur la carte et ses cercles autour du magasin
      "Marché et zone de chalandise": ico('<ellipse cx="20" cy="29" rx="18" ry="9" ' + T2 + '/><ellipse cx="20" cy="29" rx="10.500" ry="5" ' + TROU + '/>' +
        '<ellipse cx="20" cy="29" rx="4.500" ry="2.200" ' + T2 + '/>' +
        '<path d="M20 2.500 A8 8 0 0 1 28 10.500 C28 16.500 20 26 20 26 C20 26 12 16.500 12 10.500 A8 8 0 0 1 20 2.500 Z" ' + P + '/><circle cx="20" cy="10.500" r="3.200" ' + TROU + '/>'),
      // la mercatique : un mégaphone et sa voix
      "Mercatique et communication": ico('<path d="M8 14.500 L25 6 V34 L8 25.500 Z" ' + P + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="3" y="14" width="7" height="12" rx="2.500" ' + P + '/><path d="M11 26 L13.500 34" ' + trait(3.6) + '/>' +
        '<path d="M29.500 14.500 Q32.500 20 29.500 25.500" ' + trait(3) + '/><path d="M33 10 Q38.500 20 33 30" fill="none" stroke="var(--i2)" stroke-width="3" stroke-linecap="round"/>'),
      // les prix : une étiquette percée, et son euro
      "Prix et marges": ico('<path d="M22 3 H34 Q37 3 37 6 V18 L19.500 35.500 Q18 37 16.500 35.500 L4.500 23.500 Q3 22 4.500 20.500 Z" ' + P + '/>' +
        '<circle cx="30.500" cy="9.500" r="3" ' + TROU + '/>' +
        '<text x="19" y="27" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="1000" font-size="17" ' + TROU + ' transform="rotate(-45 19 21)">€</text>'),
      // le seuil de rentabilité : le chiffre d'affaires croise les charges
      "Seuil de rentabilité": ico('<path d="M5 34.500 L34 9" fill="none" stroke="var(--i2)" stroke-width="3.400" stroke-linecap="round"/>' +
        '<path d="M5 4.500 V34.500 H36" ' + trait(3.2) + '/><path d="M5 22 L34 15" ' + trait(3.2) + '/>' +
        '<circle cx="24.800" cy="17.200" r="4" ' + P + '/>'),
      // l'analyse financière : un camembert dont on sort une part
      "Analyse financière": ico('<path d="M18 21 V5 A16 16 0 1 0 33.200 25.900 Z" ' + T2 + '/>' +
        '<path d="M21.500 18 V2.500 A16 16 0 0 1 36.700 22.900 Z" ' + P + '/>'),
      // l'investissement : une pile de pièces qui monte
      "Investissement et financement": ico('<rect x="3" y="28.500" width="21" height="7.500" rx="3.700" ' + P + '/>' +
        '<rect x="3" y="20.500" width="21" height="7.500" rx="3.700" ' + T2 + '/><rect x="3" y="12.500" width="21" height="7.500" rx="3.700" ' + P + '/>' +
        '<path d="M31.500 33 V8 M25.500 14 L31.500 7.500 L37.500 14" ' + trait(3.6) + '/>'),
      // le droit du travail : le contrat et son stylo
      "Droit du travail": ico('<rect x="5" y="3" width="23" height="31" rx="4" ' + T2 + '/>' +
        '<rect x="9.500" y="9" width="14" height="2.800" rx="1.400" ' + P + '/><rect x="9.500" y="14.500" width="14" height="2.800" rx="1.400" ' + P + '/><rect x="9.500" y="20" width="9" height="2.800" rx="1.400" ' + P + '/>' +
        '<path d="M9.500 28.500 Q12 25 14 28.500 T19 28" ' + trait(2.200) + '/>' +
        '<path d="M33 11.500 L37.500 16 L24.500 29 L19 31 L21 25.500 Z" ' + P + '/>'),
      // le droit des entreprises : l'immeuble de la société
      "Droit des entreprises": ico('<path d="M4 12 L20 3 L36 12 Z" ' + T2 + '/><rect x="7" y="12" width="26" height="25" rx="2.500" ' + P + '/>' +
        [12, 18.500, 25].map(x => '<rect x="' + x + '" y="16" width="3.500" height="5" rx="1" ' + TROU + '/><rect x="' + x + '" y="24" width="3.500" height="5" rx="1" ' + TROU + '/>').join("") +
        '<rect x="17" y="31" width="6" height="6" rx="1" ' + TROU + '/>'),
      // la réglementation de l'opticien : l'ordonnance et les lunettes
      "Réglementation de l'opticien": ico('<rect x="4" y="2.500" width="24" height="31" rx="4" ' + T2 + '/>' +
        '<rect x="8.500" y="8" width="8" height="3" rx="1.500" ' + P + '/><rect x="8.500" y="14" width="15" height="2.600" rx="1.300" ' + P + '/><rect x="8.500" y="19" width="12" height="2.600" rx="1.300" ' + P + '/>' +
        '<circle cx="22.500" cy="30" r="5.500" ' + TROU + '/><circle cx="34" cy="30" r="5.500" ' + TROU + '/>' +
        '<circle cx="22.500" cy="30" r="5.500" ' + trait(3) + '/><circle cx="34" cy="30" r="5.500" ' + trait(3) + '/><path d="M27.500 28.500 Q28.250 27 29 28.500" ' + trait(2.400) + '/>'),
      // ----- OGP (U42) -----
      // la conjugaison : un objet, la lentille, son image renversée
      "Conjugaison": ico('<path d="M2 21 H38" fill="none" stroke="var(--i2)" stroke-width="2.400" stroke-linecap="round"/>' +
        '<path d="M20 3 Q25.500 21 20 39 Q14.500 21 20 3 Z" ' + T2 + '/>' +
        '<path d="M7 21 V8.500 M3.500 12 L7 7.500 L10.500 12" ' + trait(3.2) + '/><path d="M33 21 V33.500 M29.500 30 L33 34.500 L36.500 30" ' + trait(3.2) + '/>'),
      // la loupe
      "Loupe et microscope": ico('<circle cx="16" cy="16" r="10.500" ' + T2 + '/><circle cx="16" cy="16" r="10.500" ' + trait(3.800) + '/>' +
        '<path d="M24 24 L35 35" ' + trait(6.400) + '/><path d="M11 12.500 Q13 9.500 16.500 9.500" fill="none" stroke="var(--plat)" stroke-width="2.400" stroke-linecap="round"/>'),
      // la lunette astronomique sur son trépied
      "Lunettes afocales": ico('<g transform="rotate(-24 20 15)"><rect x="5" y="10.500" width="24" height="9" rx="3" ' + P + '/><rect x="27" y="8.500" width="9" height="13" rx="3" ' + P + '/>' +
        '<rect x="1.500" y="12" width="5" height="6" rx="2" ' + T2 + '/></g><path d="M20 21 L12 37 M20 21 L28 37 M20 21 V37" ' + trait(2.800) + '/>'),
      // le doublet : une convergente collée à une divergente
      "Doublets et achromatisme": ico('<path d="M16 3 Q26.500 20 16 37 Q5.500 20 16 3 Z" ' + P + '/>' +
        '<path d="M21.500 3 H34.500 Q28.500 20 34.500 37 H21.500 Q27 20 21.500 3 Z" ' + T2 + '/>'),
      // le diaphragme à iris
      "Champs et diaphragmes": ico('<circle cx="20" cy="20" r="17" ' + P + '/><path d="M20 12.500 L26.500 16.250 V23.750 L20 27.500 L13.500 23.750 V16.250 Z" ' + TROU + '/>' +
        '<path d="M20 12.500 L31 6 M26.500 16.250 L37 20 M26.500 23.750 L29.500 35 M20 27.500 L9 34 M13.500 23.750 L3 20 M13.500 16.250 L10.500 5" fill="none" stroke="var(--plat)" stroke-width="1.700" stroke-linecap="round"/>'),
      // la résolution : deux taches lumineuses tout juste séparées
      "Ouverture et résolution": ico('<circle cx="13.500" cy="20" r="11" ' + T2 + '/><circle cx="26.500" cy="20" r="11" ' + T2 + '/>' +
        '<circle cx="13.500" cy="20" r="5.500" ' + P + '/><circle cx="26.500" cy="20" r="5.500" ' + P + '/>'),
      // la transmission : un rayon traverse la lame, un peu de lumière est réfléchie
      "Transmission et antireflet": ico('<rect x="16" y="3" width="8.500" height="34" rx="2.500" ' + T2 + '/>' +
        '<path d="M2.500 9.500 L16 17.500 M24.500 22.500 L37.500 30.500" ' + trait(3.400) + '/>' +
        '<path d="M16 17.500 L5.500 25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.500 3"/>'),
      // les franges d'interférence
      "Interférences et réseaux": ico([-2, -1, 0, 1, 2].map(k => '<rect x="' + (18 + k * 7.500) + '" y="' + (5 + Math.abs(k) * 3) + '" width="4" height="' + (30 - Math.abs(k) * 6) + '" rx="2" ' + (k % 2 ? T2 : P) + '/>').join("")),
      // le polariseur : un disque strié, et la lumière qui ne vibre plus que dans un sens
      "Polarisation": ico('<circle cx="20" cy="20" r="16" ' + T2 + '/>' +
        [-8, 0, 8].map(d => '<rect x="' + (18.700 + d) + '" y="' + (20 - Math.sqrt(256 - d * d) + 2) + '" width="2.600" height="' + (2 * Math.sqrt(256 - d * d) - 4) + '" rx="1.300" ' + P + '/>').join("")),
      // la photométrie : l'ampoule qui éclaire
      "Photométrie": ico('<circle cx="20" cy="16.500" r="10" ' + P + '/><rect x="15.500" y="24" width="9" height="9" rx="2" ' + P + '/><rect x="16.500" y="34" width="7" height="3.500" rx="1.750" ' + T2 + '/>' +
        '<path d="M20 2 V3 M5 16.500 H6.500 M33.500 16.500 H35 M9 6 L10 7 M31 6 L30 7" ' + trait(2.800) + '/><path d="M16 15 Q17 11 20.500 10.500" fill="none" stroke="var(--plat)" stroke-width="2.200" stroke-linecap="round"/>'),
      // ----- ETSO (U43) -----
      // la chaîne des conjugués : l'objet, deux lentilles, l'image intermédiaire renversée, l'image finale
      "Chaîne des conjugués": ico('<path d="M1.500 21 H38.500" fill="none" stroke="var(--i2)" stroke-width="2.200" stroke-linecap="round"/>' +
        '<ellipse cx="12" cy="21" rx="3.200" ry="15" ' + T2 + '/><ellipse cx="28" cy="21" rx="3.200" ry="15" ' + T2 + '/>' +
        '<path d="M4 21 V10 M1 13.500 L4 9.500 L7 13.500 M20 21 V31 M17 27.500 L20 31.500 L23 27.500 M36 21 V7 M33 10.500 L36 6.500 L39 10.500" ' + trait(2.800) + '/>'),
      // la vergence : la lentille, son foyer image, et la distance focale mesurée
      "Vergences et focales": ico('<path d="M1.500 18 H38.500" fill="none" stroke="var(--i2)" stroke-width="2.200" stroke-linecap="round"/>' +
        '<path d="M10 3 Q15.500 18 10 33 Q4.500 18 10 3 Z" ' + T2 + '/>' +
        '<path d="M1.500 8 H10 L33 18 M1.500 28 H10 L33 18" ' + trait(3) + '/><circle cx="33" cy="18" r="3.400" ' + P + '/>' +
        '<path d="M10 37.500 H33 M10 34 V39 M33 34 V39" ' + trait(2.400) + '/>'),
      // l'œil derrière l'instrument
      "Œil et instrument": ico('<path d="M13 20 Q26 1.500 39 20 Q26 38.500 13 20 Z" ' + T2 + '/><circle cx="26.500" cy="20" r="7.500" ' + P + '/><circle cx="26.500" cy="20" r="2.800" ' + TROU + '/>' +
        '<rect x="0.500" y="15.500" width="9" height="9" rx="2.500" ' + P + '/><rect x="8" y="17" width="4" height="6" rx="1.500" ' + P + '/>'),
      // l'étude des champs : la pupille, le diaphragme de champ et le cône de lumière qu'il laisse passer
      "Étude des champs": ico('<path d="M6 20 L37 4 V36 Z" ' + T2 + '/><path d="M6 20 L37 4 M6 20 L37 36" ' + trait(2.600) + '/>' +
        '<rect x="20" y="2.500" width="4.400" height="9" rx="2" ' + P + '/><rect x="20" y="28.500" width="4.400" height="9" rx="2" ' + P + '/><circle cx="6" cy="20" r="4.200" ' + P + '/>'),
      // l'appareil photo
      "Grossissement et photo": ico('<rect x="2.500" y="11" width="35" height="24" rx="5" ' + P + '/><rect x="8" y="6.500" width="11" height="7" rx="2.500" ' + P + '/>' +
        '<circle cx="21" cy="23" r="9" ' + TROU + '/><circle cx="21" cy="23" r="6" ' + T2 + '/><rect x="29.500" y="14" width="5" height="3.400" rx="1.700" ' + T2 + '/>'),
      // la liaison : la charnière de la monture, deux plaques et leur axe
      "Liaisons mécaniques": ico('<rect x="2.500" y="9" width="15" height="22" rx="3" ' + T2 + '/><rect x="22.500" y="9" width="15" height="22" rx="3" ' + P + '/>' +
        '<rect x="16" y="4" width="8" height="32" rx="4" ' + P + '/><circle cx="20" cy="9" r="1.600" ' + TROU + '/><circle cx="20" cy="31" r="1.600" ' + TROU + '/>' +
        '<circle cx="8.500" cy="20" r="2.200" ' + P + '/><circle cx="31.500" cy="20" r="2.200" ' + TROU + '/>'),
      // le réglage : une roue dentée
      "Mécanismes de réglage": ico([...Array(8)].map((_, k) => '<rect x="17" y="1.500" width="6" height="9" rx="1.600" ' + P + ' transform="rotate(' + (k * 45) + ' 20 20)"/>').join("") +
        '<circle cx="20" cy="20" r="13" ' + P + '/><circle cx="20" cy="20" r="6.500" ' + TROU + '/><circle cx="20" cy="20" r="3" ' + T2 + '/>'),
      // l'astigmatisme : la focale horizontale, le cercle de moindre diffusion, la focale verticale
      "Œil astigmate": ico('<path d="M2 20 H38" fill="none" stroke="var(--i2)" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="1.500" y="17.500" width="12" height="5" rx="2.500" ' + P + '/><circle cx="20" cy="20" r="5.500" ' + T2 + '/><rect x="29" y="7" width="5" height="26" rx="2.500" ' + P + '/>'),
      // le skiascope et sa bande de lumière
      "Skiascopie": ico('<path d="M18 11 L38 4 V24 L18 17 Z" ' + T2 + '/><rect x="9" y="19" width="8" height="19" rx="3" ' + P + '/>' +
        '<rect x="4" y="3" width="17" height="19" rx="5" ' + P + '/><circle cx="12.500" cy="12" r="3" ' + TROU + '/>'),
      // le frontofocomètre : l'oculaire, la colonne, le verre posé sur son appui
      "Frontofocomètre": ico('<rect x="5" y="33" width="30" height="4.500" rx="2.200" ' + P + '/><rect x="24" y="4" width="7" height="31" rx="3" ' + P + '/>' +
        '<rect x="9" y="4" width="20" height="7" rx="3" ' + P + '/><rect x="4" y="2.500" width="8" height="8" rx="2.500" ' + T2 + '/>' +
        '<rect x="14" y="11" width="4" height="7" ' + P + '/><ellipse cx="16" cy="21" rx="10" ry="3" ' + T2 + '/><rect x="14" y="24" width="4" height="10" ' + P + '/>'),
      // l'aberration : les rayons ne se croisent pas tous au même point
      "Aberrations": ico('<path d="M1.500 20 H38.500" fill="none" stroke="var(--i2)" stroke-width="2" stroke-linecap="round"/>' +
        '<ellipse cx="9" cy="20" rx="4" ry="17" ' + T2 + '/>' +
        '<path d="M9 5 L25 20 L29 24 M9 35 L25 20 L29 16" ' + trait(2.600) + '/><path d="M9 12 L36 20 M9 28 L36 20" ' + trait(2.600) + '/>'),
      // ----- Maths (U41) -----
      // les suites : des termes qui montent marche après marche
      "Suites": ico([0, 1, 2, 3, 4].map(k => '<rect x="' + (2.500 + k * 7.200) + '" y="' + (31 - k * 6) + '" width="5.200" height="' + (6 + k * 6) + '" rx="1.600" ' + T2 + '/>' +
        '<circle cx="' + (5.100 + k * 7.200) + '" cy="' + (27 - k * 6) + '" r="3.200" ' + P + '/>').join("")),
      // les fonctions : une courbe dans son repère
      "Fonctions": ico('<path d="M6 3 V35 H38" ' + trait(2.600) + '/><path d="M8 30 C18 29 24 22 27 15 S33 5 37 4" fill="none" stroke="var(--i2)" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M8 30 C18 29 24 22 27 15 S33 5 37 4" ' + trait(2.600) + '/>'),
      // la division harmonique : quatre points alignés, deux couples qui se répondent
      "Division harmonique": ico('<path d="M1.500 26 H38.500" fill="none" stroke="var(--i2)" stroke-width="2.400" stroke-linecap="round"/>' +
        '<path d="M5 24 Q19 2 33 24" fill="none" stroke="var(--i2)" stroke-width="2.600" stroke-linecap="round"/><path d="M13 24 Q19 13 25 24" ' + trait(2.600) + '/>' +
        '<circle cx="5" cy="26" r="3.400" ' + T2 + '/><circle cx="33" cy="26" r="3.400" ' + T2 + '/><circle cx="13" cy="26" r="3.400" ' + P + '/><circle cx="25" cy="26" r="3.400" ' + P + '/>'),
      // le calcul intégral : l'aire sous la courbe
      "Calcul intégral": ico('<path d="M12 35 V20 C18 16 24 13 31 12 V35 Z" ' + T2 + '/><path d="M4 2.500 V35 H38" ' + trait(2.600) + '/>' +
        '<path d="M5 27 C13 20 22 14 37 10" ' + trait(3) + '/>'),
      // l'équation différentielle : la courbe qui décroît et sa tangente
      "Équations différentielles": ico('<path d="M6 7 L24 33" fill="none" stroke="var(--i2)" stroke-width="3.200" stroke-linecap="round"/>' +
        '<path d="M4 4 C9 18 17 27 38 31" ' + trait(3.200) + '/><circle cx="11" cy="17" r="3.600" ' + P + '/>'),
      // la statistique : l'histogramme
      "Statistique": ico([[3, 18], [11, 10], [19, 4], [27, 13], [35, 24]].map(([x, y], i) => '<rect x="' + x + '" y="' + y + '" width="6.500" height="' + (35 - y) + '" rx="1.600" ' + (i % 2 ? T2 : P) + '/>').join("") +
        '<rect x="1.500" y="34.500" width="37" height="3" rx="1.500" ' + P + '/>'),
      // les probabilités : un dé
      "Probabilités": ico('<rect x="4" y="4" width="32" height="32" rx="8" ' + P + '/>' +
        [[12, 12], [28, 12], [20, 20], [12, 28], [28, 28]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.200" ' + TROU + '/>').join("")),
      // les lois de probabilité : la courbe en cloche
      "Lois de probabilité": ico('<path d="' + cloche(1.500, 38.500, 34, 28) + ' L38.500 34 L1.500 34 Z" ' + T2 + '/><path d="' + cloche(1.500, 38.500, 34, 28) + '" ' + trait(2.800) + '/>' +
        '<rect x="1.500" y="33.500" width="37" height="3" rx="1.500" ' + P + '/>'),
      // l'estimation : l'intervalle de confiance et la valeur qu'il encadre
      "Estimation et tests": ico('<path d="M20 2.500 V37.500" fill="none" stroke="var(--i2)" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="3 4"/>' +
        '<path d="M7 13 H4 V27 H7 M33 13 H36 V27 H33 M4 20 H36" ' + trait(3.200) + '/><circle cx="17" cy="20" r="4.200" ' + P + '/>')
    },
    // l'Atelier des tracés : deux rayons qui traversent une lentille et se croisent au foyer
    atelier: ico('<path d="M1.500 20 H38.500" fill="none" stroke="var(--i2)" stroke-width="2.600" stroke-linecap="round"/>' +
      '<path d="M16 2.500 A26 26 0 0 1 16 37.500 A26 26 0 0 1 16 2.500 Z" ' + T2 + '/>' +
      '<path d="M2.500 10.500 H16 L34 20 M2.500 29.500 H16 L34 20" ' + trait(3.2) + '/><circle cx="34" cy="20" r="3.600" ' + P + '/>'),
    // la clé de la porte
    cle: ico('<path fill-rule="evenodd" d="M13 3.500 A9.500 9.500 0 1 1 13 22.500 A9.500 9.500 0 1 1 13 3.500 Z M13 9 A4 4 0 1 0 13 17 A4 4 0 1 0 13 9 Z" ' + P + '/>' +
      '<path d="M19.500 19.500 L34.500 34.500 M27 27 L31 23 M32 32 L35.500 28.500" ' + trait(5) + '/>'),
    // la coupe
    coupe: ico('<path d="M10.500 9 H5.500 Q5 18.500 13 19.500 M29.500 9 H34.500 Q35 18.500 27 19.500" ' + trait(3.4) + '/>' +
      '<path d="M10 4.500 H30 V13 A10 10 0 0 1 10 13 Z" ' + P + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="17.500" y="22" width="5" height="8" ' + P + '/><rect x="10.500" y="29.500" width="19" height="6.500" rx="3.200" ' + P + '/>' +
      '<path d="M20 7.500 L21.700 11.200 L25.600 11.600 L22.700 14.300 L23.500 18.200 L20 16.200 L16.500 18.200 L17.300 14.300 L14.400 11.600 L18.300 11.200 Z" ' + TROU + '/>'),
    // case faite
    coche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.600 L10.300 16.800 L18 8" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
})();
