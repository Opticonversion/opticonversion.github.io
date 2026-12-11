// =====================================================================
// Linouche animée : la renarde opticienne, en formes rondes (aplats, sans contour), animée par le code.
// Dessin validé par David le 10 déc. 2026 (notes/linouche/maquette-v3.html : « là, j'adore », plus la double barre).
// Même moteur que DioSL : diosl-anime.js doit être chargé AVANT (DioSL.outils : effets, yeux spéciaux, bouches, visages).
//
//   const l = Linouche.creer(hote, { bulle })  mêmes gestes que DioSL : arrive, glisse, coucou, remonterLunettes, deTravers,
//                                              sauteOr, loupe, expression(nom, ms), effet(nom, oui), dire(texte), tic(oui)
//   Ses gestes à elle : houppe() (son tic : elle remet sa houppe d'un coup de tête), batDesCils(), bisou(), rougit(),
//   fiere() (main sur la hanche), rit() (patte devant la bouche), ravie() (pattes jointes), offusquee() (bras croisés,
//   nez en l'air), reveuse() (yeux au ciel), boude() (bras croisés), surprise() (pattes sur les joues).
//   l.attitude(nom) garde une de ces poses, l.repos() revient au calme.
//   Linouche.dessin(nom, { bras })            le dessin fixe d'une expression, en texte SVG (pour fabriquer des images)
// La vie : oreilles, houppe, créoles et queue montés sur ressorts ; de temps en temps une oreille frémit ou la queue remue.
// Animations coupées si l'élève les a désactivées (prefers-reduced-motion) : chaque geste finit aussitôt.
// =====================================================================
(function () {
  const racine = typeof window !== "undefined" ? window : globalThis;
  if (!racine.DioSL || !racine.DioSL.outils) return; // diosl-anime.js manque
  const O = racine.DioSL.outils;
  const { anim, pause, calme, entre, rejouer, n1, yeux: YEUX } = O;

  const POIL = "#f0863a", POIL_FONCE = "#d4642a", CREME = "#fff1df", SOMBRE = "#3a1f12", OR = "#d9b26f";
  const PATTE = "#5b3220", PIED = "#46261a", COUSSINET = "#eda59b", PULL = "#e2668e", PULL_FONCE = "#b84a70", VESTE = "#262a33", ECAILLE = "#7a3e1b";

  // ---- Les bouches : les siennes, sinon celles de DioSL ramenées à son petit museau ----
  const trait = (d, l) => '<path d="' + d + '" fill="none" stroke="' + SOMBRE + '" stroke-width="' + (l || 3.4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const BOUCHES = {
    sourire: trait("M150 174 V179 M137 178 Q143.5 186 150 179 Q156.5 186 163 178"),
    fier: trait("M150 174 V179 M134 176 Q142.5 188 150 179 Q158 188 166 175"),
    malin: trait("M150 174 V179 M139 180 Q145 185 150 179 Q158 183 165 174"),
    grand: '<path d="M135 178 Q150 182 165 178 Q163 199 150 199 Q137 199 135 178 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="193" rx="8" ry="4.5" fill="#ef7a86"/>',
    parle: '<path d="M140 179 Q150 181 160 179 Q158 193 150 193 Q142 193 140 179 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="189" rx="5" ry="2.6" fill="#ef7a86"/>',
    O: '<ellipse cx="150" cy="185" rx="5" ry="6.5" fill="' + SOMBRE + '"/>',
    bisou: trait("M147 179.5 Q153.5 179.5 152 183.5 Q156.5 185.5 152 188.5 Q153.5 192 147 191.5", 3.2),
    pincee: trait("M143 183 Q150 180.5 157 183")
  };
  const bouche = nom => BOUCHES[nom] || (O.bouches[nom] ? '<g transform="matrix(.72 0 0 .72 42 63.4)">' + O.bouches[nom] + "</g>" : BOUCHES.sourire);

  // ---- Les visages : ceux de DioSL (mêmes chiffres), plus les siens. rouge : elle rougit (0 à 1) ----
  const BASE = Object.assign({}, O.base, { hG: 0.08, hD: 0.08, py: -1, rouge: 0 });
  const EXPRESSIONS = Object.assign({}, O.expressions, {
    coquette: { hG: 0.28, hD: 0.28, px: 2, py: -4, sgY: -7, sdY: -7, sgA: -8, sdA: -8, bouche: "sourire", tete: 7, rouge: 0.5 },
    rougit: { hG: 0.3, hD: 0.3, bG: 0.3, bD: 0.3, s: 0.95, px: -4, py: 4, sgY: -4, sdY: -4, sgA: -10, sdA: -10, bouche: "sourire", tete: 6, sx: 0.98, sy: 0.99, rouge: 1 },
    bisou: { hG: 0.93, hD: 0.93, sgY: -6, sdY: -6, sgK: 1.2, sdK: 1.2, bouche: "bisou", tete: -6, rouge: 0.6 },
    contente: { hG: 0.5, hD: 0.5, bG: 0.6, bD: 0.6, sgY: -5, sdY: -5, bouche: "fier", tete: -4, rouge: 0.3 },
    offusquee: { hG: 0.55, hD: 0.55, py: -6, sgY: -10, sdY: -10, sgK: 1.3, sdK: 1.3, bouche: "pincee", tete: -9, sy: 1.03, pench: -2, lun: -2 },
    reveuse: { hG: 0.22, hD: 0.22, s: 1.1, ecl: 1, px: 5, py: -9, sgY: -8, sdY: -8, sgA: -8, sdA: -8, bouche: "sourire", tete: 9, rouge: 0.5 },
    surprise: { hG: -0.12, hD: -0.12, s: 0.75, sgY: -12, sdY: -12, sgK: 1.4, sdK: 1.4, bouche: "O", sx: 0.97, sy: 1.04, lun: -4, effets: ["choc"] }
  });
  const reglages = nom => Object.assign({}, BASE, EXPRESSIONS[nom] || EXPRESSIONS.neutre);

  // Ses effets : ceux de DioSL, plus le cœur du bisou qui s'envole
  const COEUR = "M0 10 C-15 0 -10 -13 0 -5 C10 -13 15 0 0 10Z";
  const EFFETS = Object.assign({}, O.effets, {
    bisou: {
      html: '<path class="e" d="' + COEUR + '" fill="#e0526b"/>',
      image(els, t, age) { const p = Math.min(1, age / 1.2); placerEl(els[0], 170 + p * 78, 182 - p * 120 + Math.sin(p * 9) * 5, 0.4 + 0.7 * Math.min(1, p * 3), Math.sin(p * 9) * 12, p < 0.75 ? 1 : (1 - p) / 0.25); }
    }
  });
  function placerEl(el, x, y, s, r, o) {
    el.setAttribute("transform", "translate(" + n1(x) + " " + n1(y) + ") rotate(" + n1(r || 0) + ") scale(" + Math.max(0, Math.round(s * 100) / 100) + ")");
    el.setAttribute("opacity", Math.max(0, Math.min(1, Math.round(o * 100) / 100)));
  }

  // ---- Les formes calculées à partir des réglages ----
  const OEIL = { g: { cx: 114, cote: 1 }, d: { cx: 186, cote: -1 } }, CY = 129, RX = 19, RY = 21;
  // deux cils recourbés en haut, côté extérieur, toujours posés sur le bord de la paupière
  function cils(o, y0, t) {
    const k = o.cote;
    return [[38, 7.5], [62, 8.5]].map(([deg, L]) => {
      const r = (deg * Math.PI) / 180, x = o.cx - k * RX * Math.sin(r), haut = CY - RY * Math.cos(r), bas = CY + RY * Math.cos(r) - 1;
      const y = Math.min(Math.max(haut, y0 + (x - o.cx) * t + 1), bas);
      return "M" + n1(x) + " " + n1(y) + " Q" + n1(x - k * L * 0.2) + " " + n1(y - L * 0.85) + " " + n1(x - k * L * 0.95) + " " + n1(y - L * 0.75);
    }).join(" ");
  }
  function formes(E) {
    const f = {};
    for (const c of ["g", "d"]) {
      const C = c.toUpperCase(), o = OEIL[c], h = E["h" + C], a = E["a" + C], b = E["b" + C];
      const y0 = CY - RY - 2 + (2 * RY + 4) * h, t = Math.tan((a * Math.PI) / 180) * o.cote, x1 = o.cx - 28, x2 = o.cx + 28;
      f["paupiere-" + c] = "M" + x1 + " " + n1(y0 - 28 * t) + " L" + x2 + " " + n1(y0 + 28 * t) + " L" + x2 + " " + (CY - 50) + " L" + x1 + " " + (CY - 50) + " Z";
      const R = 26, yb = CY + RY + 2 - (2 * RY + 4) * b + R;
      f["bas-" + c] = "M" + (o.cx - R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (o.cx + R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (o.cx - R) + " " + n1(yb) + " Z";
      f["pupille-" + c] = "translate(" + n1(o.cx + E.px) + " " + n1(CY + 2 + E.py) + ") scale(" + Math.round(E.s * 100) / 100 + ")";
      f["cils-" + c] = cils(o, y0, t);
      const Y = E["s" + c + "Y"], A = E["s" + c + "A"], K = E["s" + c + "K"];
      f["sourcil-" + c] = { d: "M-11 3 Q0 " + n1(2 - 7 * K) + " 11 3", transform: "translate(" + o.cx + " " + n1(90 + Y) + ") rotate(" + n1(A * o.cote) + ")" };
    }
    f.tete = "rotate(" + n1(E.tete) + " 150 210)";
    f.pose = "rotate(" + n1(E.pench) + " 150 322) translate(150 322) scale(" + Math.round(E.sx * 100) / 100 + " " + Math.round(E.sy * 100) / 100 + ") translate(-150 -322)";
    f.eclat = n1(E.ecl);
    f.joues = n1(0.4 + 0.6 * Math.max(0, Math.min(1, E.rouge)));
    return f;
  }

  const ECHELLE_PATOUNE = 1; // taille de la patoune (1 = celle du dessin)
  // ---- Patoune de renard, doigts vers le bout du bras : la paume, 4 petits doigts ronds, le coussinet et 4 petits coussinets roses ----
  function patoune(fond, coussinet) {
    const c = coussinet || COUSSINET;
    return '<circle cx="-9" cy="8.5" r="4.6" fill="' + fond + '"/><circle cx="-3.2" cy="12.6" r="4.6" fill="' + fond + '"/>' +
      '<circle cx="3.2" cy="12.6" r="4.6" fill="' + fond + '"/><circle cx="9" cy="8.5" r="4.6" fill="' + fond + '"/>' +
      '<circle r="11.5" fill="' + fond + '"/>' +
      '<path d="M0 3.6 C-4.6 3.6 -7 0.4 -6 -2.4 C-5.2 -4.8 -2.4 -4.4 0 -3 C2.4 -4.4 5.2 -4.8 6 -2.4 C7 0.4 4.6 3.6 0 3.6 Z" fill="' + c + '"/>' +
      '<circle cx="-9" cy="9.4" r="2" fill="' + c + '"/><circle cx="-3.2" cy="13.6" r="2" fill="' + c + '"/><circle cx="3.2" cy="13.6" r="2" fill="' + c + '"/><circle cx="9" cy="9.4" r="2" fill="' + c + '"/>';
  }

  // ---- Les bras : épaule fixe, un angle (0 = pendu, 90 = à l'horizontale vers l'extérieur, 180 = levé, négatif = vers le milieu) ----
  const EPAULES = { d: [190, 216], g: [110, 216] }, COTES = { d: 1, g: -1 }, BRAS_REPOS = [12, 44];
  function geometrieBras(c, a, L) {
    const r = (a * Math.PI) / 180, dx = COTES[c] * Math.sin(r), dy = Math.cos(r), [x, y] = EPAULES[c];
    const bout = [x + dx * L, y + dy * L], p = [x + dx * (L - 3), y + dy * (L - 3)], patte = [x + dx * (L + 7), y + dy * (L + 7)];
    return {
      patte,
      manche: "M" + x + " " + y + " L" + n1(bout[0]) + " " + n1(bout[1]),
      poignet: "M" + n1(p[0] - dy * 11) + " " + n1(p[1] + dx * 11) + " L" + n1(p[0] + dy * 11) + " " + n1(p[1] - dx * 11),
      main: "translate(" + n1(patte[0]) + " " + n1(patte[1]) + ") rotate(" + n1((Math.atan2(-dx, dy) * 180) / Math.PI) + ") scale(" + ECHELLE_PATOUNE + ")"
    };
  }
  function brasSvg(c, a, L) {
    const g = geometrieBras(c, a, L);
    return '<g data-p="bras-' + c + '"><path class="manche" d="' + g.manche + '" stroke="' + VESTE + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path class="poignet" d="' + g.poignet + '" stroke="' + PULL + '" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="patte" transform="' + g.main + '">' + patoune(PATTE) + "</g></g>";
  }

  // ---- Le dessin ----
  const OREILLE = '<path d="M82 116 Q56 74 60 34 Q62 23 73 27 Q112 44 136 76 Z" fill="' + POIL + '"/>' +
    '<path d="M90 104 Q73 74 72 45 Q104 60 124 81 Z" fill="' + CREME + '"/>' +
    '<path d="M60 34 Q62 23 73 27 Q90 35 103 46 Q85 47 70 60 Q59 48 60 34 Z" fill="' + SOMBRE + '"/>';
  function unOeil(c, f, E, uid) {
    const o = OEIL[c], el = '<ellipse cx="' + o.cx + '" cy="' + CY + '" rx="' + RX + '" ry="' + RY + '"';
    return '<g data-p="oeil-' + c + '"><clipPath id="' + uid + "-" + c + '">' + el + "/></clipPath>" + el + ' fill="#fffdf8"/>' +
      '<g clip-path="url(#' + uid + "-" + c + ')">' +
        '<g data-p="pupille-' + c + '" transform="' + f["pupille-" + c] + '">' +
          '<g class="pupille-normale"' + (YEUX[E.yeux] ? ' display="none"' : "") + '><circle r="13" fill="#8a4a1f"/><circle r="9" fill="#1a0d05"/><circle cx="4" cy="-5" r="4.2" fill="#fff"/><circle cx="-4.5" cy="4.5" r="1.9" fill="#fff"/>' +
            '<circle class="eclat" cx="5.5" cy="4" r="2.4" fill="#fff" opacity="' + f.eclat + '"/></g>' +
          Object.keys(YEUX).map(n => '<g class="yeux-' + n + '" display="' + (n === E.yeux ? "inline" : "none") + '"><g class="tourne">' + YEUX[n] + "</g></g>").join("") +
        "</g>" +
        '<path data-p="paupiere-' + c + '" d="' + f["paupiere-" + c] + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="4.5"/>' +
        '<path data-p="bas-' + c + '" d="' + f["bas-" + c] + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="2.5"/>' +
      "</g>" +
      // fin liseré de poil sur le bord de l'œil : cache le petit trait clair quand l'œil est fermé
      el + ' fill="none" stroke="' + POIL + '" stroke-width="1.6"/>' +
      '<path data-p="cils-' + c + '" d="' + f["cils-" + c] + '" fill="none" stroke="' + SOMBRE + '" stroke-width="3.6" stroke-linecap="round"/>' +
      "</g>";
  }
  // bras : { g: [angle, longueur, devant?], d: [...] }
  function gabarit(uid, E, bras) {
    const f = formes(E), b = { g: (bras && bras.g) || BRAS_REPOS, d: (bras && bras.d) || BRAS_REPOS };
    const arriere = c => (b[c][2] ? "" : brasSvg(c, b[c][0], b[c][1])), avant = c => (b[c][2] ? brasSvg(c, b[c][0], b[c][1]) : "");
    return '<svg class="diosl linouche" viewBox="20 20 260 330" aria-hidden="true" focusable="false">' +
      '<g class="corps" data-p="corps"><g data-p="pose" transform="' + f.pose + '">' +
        // grosse queue touffue, derrière, bout crème
        '<g data-p="queue"><path d="M196 292 C236 300 268 268 258 226 C254 206 234 199 222 208 C234 228 230 262 196 270 Z" fill="' + POIL + '"/>' +
          '<path d="M258 226 C254 206 234 199 222 208 C227 215 230 224 231 233 C240 228 249 226 258 226 Z" fill="' + CREME + '"/></g>' +
        // petites jambes brunes, pieds ronds
        '<rect x="123" y="280" width="22" height="36" rx="11" fill="' + PATTE + '"/><rect x="155" y="280" width="22" height="36" rx="11" fill="' + PATTE + '"/>' +
        '<ellipse cx="132" cy="317" rx="16" ry="8.5" fill="' + PIED + '"/><ellipse cx="168" cy="317" rx="16" ry="8.5" fill="' + PIED + '"/>' +
        '<g data-p="place-g">' + arriere("g") + '</g><g data-p="place-d">' + arriere("d") + "</g>" +
        // petit corps : blouse noire courte et arrondie, liseré or, pull rose dans l'ouverture, badge
        '<path d="M106 212 Q106 198 124 198 L176 198 Q194 198 194 212 L200 284 Q200 296 188 296 L112 296 Q100 296 100 284 Z" fill="' + VESTE + '"/>' +
        '<path d="M130 199 L170 199 L160 292 L140 292 Z" fill="' + PULL + '"/>' +
        '<path d="M141 284 H159" stroke="' + PULL_FONCE + '" stroke-width="3"/>' +
        '<path d="M128 199 L139 222 L133 228 L142 292 M172 199 L161 222 L167 228 L158 292" fill="none" stroke="' + OR + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M101 289 H199" stroke="' + OR + '" stroke-width="2.6"/>' +
        '<circle cx="134" cy="252" r="2.6" fill="#454954"/><circle cx="134" cy="266" r="2.6" fill="#454954"/>' +
        '<rect x="166" y="236" width="16" height="11" rx="2" fill="#fffaf0"/><rect x="171.5" y="232.5" width="5" height="4.5" rx="1" fill="#9aa0a8"/>' +
        '<g data-p="tete" transform="' + f.tete + '">' +
          '<g class="oreille">' + OREILLE + '</g><g class="oreille droite"><g transform="translate(300 0) scale(-1 1)">' + OREILLE + "</g></g>" +
          // tête énorme et ronde, deux touffes de joues, masque crème
          '<path d="M150 58 C202 58 236 90 240 132 C242 147 248 159 260 168 C246 171 238 177 229 188 C213 206 185 216 150 216 C115 216 87 206 71 188 C62 177 54 171 40 168 C52 159 58 147 60 132 C64 90 98 58 150 58 Z" fill="' + POIL + '"/>' +
          '<path d="M40 168 C60 165 82 162 102 162 C122 162 136 152 150 149 C164 152 178 162 198 162 C218 162 240 165 260 168 C246 171 238 177 229 188 C213 206 185 216 150 216 C115 216 87 206 71 188 C62 177 54 171 40 168 Z" fill="' + CREME + '"/>' +
          '<g data-p="houppe"><path d="M138 64 Q134 44 150 36 Q146 50 156 58 Q160 46 174 44 Q166 56 162 66 Z" fill="' + POIL_FONCE + '"/></g>' +
          '<g data-p="joues" opacity="' + f.joues + '"><ellipse cx="94" cy="171" rx="12" ry="6.5" fill="#ff7a88"/><ellipse cx="206" cy="171" rx="12" ry="6.5" fill="#ff7a88"/></g>' +
          '<path d="M139 163 Q150 158 161 163 Q160 172 150 175 Q140 172 139 163 Z" fill="' + SOMBRE + '"/><ellipse cx="146" cy="162.8" rx="3" ry="1.5" fill="#fff" opacity=".4"/>' +
          '<g data-p="bouche">' + bouche(E.bouche) + "</g>" +
          '<g data-p="creole-g"><circle cx="62" cy="184" r="5.5" fill="none" stroke="' + OR + '" stroke-width="2.6"/></g>' +
          '<g data-p="creole-d"><circle cx="238" cy="184" r="5.5" fill="none" stroke="' + OR + '" stroke-width="2.6"/></g>' +
          '<g class="yeux" style="transform-origin:150px 129px">' + unOeil("g", f, E, uid) + unOeil("d", f, E, uid) + "</g>" +
          // lunettes écaille, monture fine, verres carrés arrondis, double barre
          '<g data-p="lunettes" transform="translate(0 ' + n1(E.lun) + ')">' +
            '<rect class="verre" x="84" y="104" width="60" height="50" rx="18" fill="' + OR + '" fill-opacity="0" stroke="' + ECAILLE + '" stroke-width="6"/>' +
            '<rect class="verre" x="156" y="104" width="60" height="50" rx="18" fill="' + OR + '" fill-opacity="0" stroke="' + ECAILLE + '" stroke-width="6"/>' +
            '<path d="M96 104.5 H120 M168 104.5 H192" stroke="#a8622e" stroke-width="2" stroke-linecap="round"/>' +
            '<path d="M144 122 Q150 116 156 122" fill="none" stroke="' + ECAILLE + '" stroke-width="5" stroke-linecap="round"/>' +
            '<path d="M141 109 H159" stroke="' + ECAILLE + '" stroke-width="4.5" stroke-linecap="round"/>' +
            '<path d="M84 118 L64 112 M216 118 L236 112" stroke="' + ECAILLE + '" stroke-width="5" stroke-linecap="round"/>' +
          "</g>" +
          ["g", "d"].map(c => '<path data-p="sourcil-' + c + '" d="' + f["sourcil-" + c].d + '" transform="' + f["sourcil-" + c].transform + '" fill="none" stroke="#9a3e16" stroke-width="5.5" stroke-linecap="round"/>').join("") +
          '<g data-p="effets" transform="translate(0 4)"></g>' +
        "</g>" +
        '<g data-p="devant">' + avant("g") + avant("d") + '<g data-p="loupe" opacity="0"><path class="manche-loupe" stroke="' + SOMBRE + '" stroke-width="7" stroke-linecap="round"/>' +
          '<circle class="verre-loupe" r="25" fill="#cfe6ff" fill-opacity=".16" stroke="' + OR + '" stroke-width="5.5"/></g></g>' +
      "</g></g>" +
      '<ellipse class="ombre" cx="150" cy="324" rx="60" ry="6" fill="#000" opacity=".3" style="transform-origin:150px 324px"/>' +
    "</svg>";
  }
  const dessin = (nom, opt) => gabarit("linouche-" + nom, reglages(nom), (opt && opt.bras) || {});

  // ---- Ses poses : un visage et deux bras ([angle, longueur, devant]) ----
  const ATTITUDES = {
    surprise: { expr: "surprise", g: [160, 41, true], d: [160, 41, true] },
    rit: { expr: "rigole", d: [-130, 45, true] },
    fiere: { expr: "fier", d: [38, 30] },
    ravie: { expr: "ravi", g: [-83, 33, true], d: [-83, 33, true] },
    offusquee: { expr: "offusquee", g: [-68, 46, true], d: [-68, 46, true] },
    boude: { expr: "boude", g: [-68, 46, true], d: [-68, 46, true] },
    reveuse: { expr: "reveuse", d: [166, 35, true] },
    rougit: { expr: "rougit", g: [-60, 40, true], d: [-60, 40, true] },
    coquette: { expr: "coquette", d: [166, 35, true] }
  };

  function creer(hote, options) {
    options = options || {};
    const A = O.animateur(), anim = A.anim, pause = A.pause;     // ses gestes à lui (animateur de diosl-anime.js)
    const uid = "linouche" + Math.random().toString(36).slice(2, 8);
    let E = reglages("neutre");
    hote.insertAdjacentHTML("beforeend", gabarit(uid, E, {}));
    const svg = hote.lastElementChild;
    const $ = p => svg.querySelector('[data-p="' + p + '"]');
    const corps = $("corps"), pose = $("pose");
    const BRAS = { d: { a: BRAS_REPOS[0], L: BRAS_REPOS[1] }, g: { a: BRAS_REPOS[0], L: BRAS_REPOS[1] } };
    const LUN = { dy: 0, r: 0 };
    let nomExpr = "neutre", parle = false, loupeVisible = false, occupe = false, minuteurTic = null;

    // ---- La vie : effets, yeux spéciaux, ressorts (oreilles, houppe, créoles, queue) ----
    const oreilles = svg.querySelectorAll(".oreille");
    const couche = $("effets"), actifs = new Map();
    const maintenant = () => (typeof performance !== "undefined" ? performance.now() : 0);
    const debutVie = maintenant();
    let yeuxSpeciaux = null, secousse = 0, sautTete = 0, vieActive = false, tPrec = 0, avant = null;
    // [angle, vitesse] ; og, od : oreilles ; h : houppe ; cg, cd : créoles (pendules) ; q : queue (molle, elle balance longtemps)
    const R = { og: [0, 0], od: [0, 0], h: [0, 0], cg: [0, 0], cd: [0, 0], q: [0, 0] };
    const RAIDEUR = { og: 170, od: 150, h: 130, cg: 55, cd: 65, q: 38 }, AMORTI = { og: 6.5, od: 6.5, h: 5, cg: 2.4, cd: 2.7, q: 3.2 };
    const borne = (v, m) => Math.max(-m, Math.min(m, v));
    const apres = (ms, f) => { if (!calme()) setTimeout(f, ms); };
    function poserTete() { $("tete").setAttribute("transform", "rotate(" + n1(E.tete + secousse) + " 150 210) translate(0 " + n1(sautTete) + ")"); }
    function poserRessorts() {
      oreilles[0].setAttribute("transform", "rotate(" + n1(R.og[0]) + " 105 100)");
      oreilles[1].setAttribute("transform", "rotate(" + n1(R.od[0]) + " 195 100)");
      $("houppe").setAttribute("transform", "rotate(" + n1(R.h[0]) + " 152 64)");
      $("creole-g").setAttribute("transform", "rotate(" + n1(R.cg[0]) + " 62 178.5)");
      $("creole-d").setAttribute("transform", "rotate(" + n1(R.cd[0]) + " 238 178.5)");
      $("queue").setAttribute("transform", "rotate(" + n1(R.q[0]) + " 198 282)");
    }
    function pousser(force) { R.og[1] -= force; R.od[1] += force; R.h[1] += force * 0.8; R.cg[1] += force * 0.9; R.cd[1] -= force * 0.7; R.q[1] -= force * 0.6; reveiller(); }
    function pencher(force) { for (const k in R) R[k][1] += force * (k === "og" || k === "od" ? 1 : 1.3); reveiller(); }
    function reveiller() {
      if (vieActive || calme() || typeof requestAnimationFrame !== "function") return;
      vieActive = true;
      tPrec = maintenant();
      avant = null;
      requestAnimationFrame(vie);
    }
    function vie(now) {
      if (!svg.isConnected) { vieActive = false; return; }
      const dt = Math.min(0.05, Math.max(0.004, (now - tPrec) / 1000)), t = (now - debutVie) / 1000;
      tPrec = now;
      const ici = { tete: E.tete + E.pench, pench: E.pench, sy: E.sy };
      const v = avant ? { tete: (ici.tete - avant.tete) / dt, pench: (ici.pench - avant.pench) / dt, sy: (ici.sy - avant.sy) / dt } : { tete: 0, pench: 0, sy: 0 };
      avant = ici;
      // les créoles pendent toujours vers le bas : elles compensent la tête qui penche
      const cible = {
        og: borne(-0.22 * v.tete + 28 * v.sy, 22), od: borne(-0.22 * v.tete - 28 * v.sy, 22),
        h: borne(-0.25 * v.tete + 30 * v.sy, 25),
        cg: borne(-ici.tete - 0.2 * v.tete, 40), cd: borne(-ici.tete - 0.2 * v.tete, 40),
        q: borne(0.6 * E.pench - 0.3 * v.tete - 35 * v.sy, 25)
      };
      let immobile = Math.abs(v.tete) < 0.01 && Math.abs(v.sy) < 0.001;
      for (let pas = 0; pas < 2; pas++) for (const k in R) {
        const r = R[k], h = dt / 2;
        r[1] += (RAIDEUR[k] * (cible[k] - r[0]) - AMORTI[k] * r[1]) * h;
        r[0] += r[1] * h;
      }
      for (const k in R) if (Math.abs(R[k][0] - cible[k]) > 0.05 || Math.abs(R[k][1]) > 0.3) immobile = false;
      poserRessorts();
      const rit = actifs.has("rire");
      secousse = rit ? Math.sin(t * 30) * 2.4 : 0;
      sautTete = rit ? -Math.abs(Math.sin(t * 15)) * 2.5 : 0;
      poserTete();
      for (const [nom, a] of actifs) if (EFFETS[nom].image) EFFETS[nom].image(a.els, t, t - a.t0);
      if (yeuxSpeciaux) animerYeux(t);
      if (immobile && !actifs.size && !yeuxSpeciaux) { vieActive = false; return; }
      requestAnimationFrame(vie);
    }
    function animerYeux(t) {
      svg.querySelectorAll(".yeux-" + yeuxSpeciaux + " .tourne").forEach(el => {
        el.setAttribute("transform", yeuxSpeciaux === "coeur"
          ? "scale(" + Math.round((1 + 0.16 * Math.max(0, Math.sin(t * 7))) * 100) / 100 + ")"
          : "rotate(" + n1((t * (yeuxSpeciaux === "spirale" ? -260 : 40)) % 360) + ")");
      });
    }
    function changerYeux(nom) {
      yeuxSpeciaux = YEUX[nom] ? nom : null;
      svg.querySelectorAll(".pupille-normale").forEach(g => g.setAttribute("display", yeuxSpeciaux ? "none" : "inline"));
      for (const n in YEUX) svg.querySelectorAll(".yeux-" + n).forEach(g => g.setAttribute("display", n === yeuxSpeciaux ? "inline" : "none"));
      if (yeuxSpeciaux) { animerYeux(calme() ? 0 : (maintenant() - debutVie) / 1000); reveiller(); }
    }
    function effet(nom, oui) {
      if (oui === false) { const a = actifs.get(nom); if (a) { a.g.remove(); actifs.delete(nom); } return; }
      if (!EFFETS[nom] || actifs.has(nom)) return;
      couche.insertAdjacentHTML("beforeend", '<g data-effet="' + nom + '">' + EFFETS[nom].html + "</g>");
      const g = couche.lastElementChild, t0 = (maintenant() - debutVie) / 1000;
      const a = { g, els: [...g.querySelectorAll(".e")], t0 };
      actifs.set(nom, a);
      if (EFFETS[nom].image) { if (calme()) EFFETS[nom].image(a.els, 0.4, 1); else EFFETS[nom].image(a.els, t0, 0); }
      reveiller();
    }
    function changerEffets(liste) {
      for (const nom of [...actifs.keys()]) if (!liste.includes(nom)) effet(nom, false);
      liste.forEach(nom => effet(nom));
    }
    // de temps en temps, une oreille frémit ou la queue remue
    const minuteurFrisson = calme() ? null : setInterval(() => {
      if (!svg.isConnected) { clearInterval(minuteurFrisson); return; }
      if (document.hidden || Math.random() < 0.4) return;
      const x = Math.random();
      if (x < 0.35) R.og[1] -= 130 + Math.random() * 80;
      else if (x < 0.7) R.od[1] += 130 + Math.random() * 80;
      else R.q[1] += (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 80);
      reveiller();
    }, 4500);

    // ---- Le visage ----
    function poserVisage() {
      const f = formes(E);
      for (const c of ["g", "d"]) {
        $("paupiere-" + c).setAttribute("d", f["paupiere-" + c]);
        $("bas-" + c).setAttribute("d", f["bas-" + c]);
        $("pupille-" + c).setAttribute("transform", f["pupille-" + c]);
        $("pupille-" + c).querySelector(".eclat").setAttribute("opacity", f.eclat);
        $("cils-" + c).setAttribute("d", f["cils-" + c]);
        $("sourcil-" + c).setAttribute("d", f["sourcil-" + c].d);
        $("sourcil-" + c).setAttribute("transform", f["sourcil-" + c].transform);
      }
      $("joues").setAttribute("opacity", f.joues);
      poserTete();
      pose.setAttribute("transform", f.pose);
      poserLunettes();
      reveiller();
    }
    function poserBouche() { $("bouche").innerHTML = bouche(parle ? "parle" : E.bouche); }
    function expression(nom, ms) {
      if (!EXPRESSIONS[nom]) nom = "neutre";
      const de = Object.assign({}, E), vers = reglages(nom);
      let change = false;
      nomExpr = nom;
      return anim(ms == null ? 220 : ms, t => {
        for (const k in BASE) if (typeof BASE[k] === "number") E[k] = entre(de[k], vers[k], t);
        if (!change && t >= 0.5) {
          change = true;
          E.bouche = vers.bouche;
          poserBouche();
          changerYeux(vers.yeux);
          changerEffets(vers.effets || []);
        }
        poserVisage();
      });
    }
    // les paupières seules, pour battre des cils
    function paupieres(h, ms) { const h0 = E.hG; return anim(ms, t => { E.hG = E.hD = entre(h0, h, t); poserVisage(); }); }

    // ---- Les bras ----
    function poser(c) {
      const b = BRAS[c], el = $("bras-" + c), g = geometrieBras(c, b.a, b.L);
      el.querySelector(".manche").setAttribute("d", g.manche);
      el.querySelector(".poignet").setAttribute("d", g.poignet);
      el.querySelector(".patte").setAttribute("transform", g.main);
      if (c === "d") placerLoupe(g.patte);
    }
    function bras(c, a, L, ms) {
      const b = BRAS[c], a0 = b.a, L0 = b.L;
      return anim(ms, t => { b.a = entre(a0, a, t); b.L = entre(L0, L, t); poser(c); });
    }
    function devant(c, oui) {
      const el = $("bras-" + c);
      if (oui) $("devant").insertBefore(el, $("loupe")); else $("place-" + c).appendChild(el);
    }
    function poserLunettes() { $("lunettes").setAttribute("transform", "translate(0 " + n1(LUN.dy + E.lun) + ") rotate(" + n1(LUN.r) + " 150 129)"); }
    function lunettes(dy, r, ms) { const d0 = LUN.dy, r0 = LUN.r; return anim(ms, t => { LUN.dy = entre(d0, dy, t); LUN.r = entre(r0, r, t); poserLunettes(); }); }
    async function verresOr(fois) {
      const verres = svg.querySelectorAll('[data-p="lunettes"] .verre');
      for (let k = 0; k < fois; k++) await anim(320, t => verres.forEach(v => v.setAttribute("fill-opacity", (Math.sin(t * Math.PI) * 0.6).toFixed(2))));
    }
    function placerLoupe(patte) {
      if (!loupeVisible) return;
      const cx = patte[0] - 15, cy = patte[1] - 64, verre = $("loupe").querySelector(".verre-loupe");
      verre.setAttribute("cx", cx);
      verre.setAttribute("cy", cy);
      $("loupe").querySelector(".manche-loupe").setAttribute("d", "M" + patte[0] + " " + patte[1] + " L" + (cx + 6) + " " + (cy + 24));
    }
    function oeilGrossi(s, ms) {
      const el = $("oeil-g"), s0 = +(el.dataset.s || 1);
      return anim(ms, t => { const v = entre(s0, s, t); el.dataset.s = v; el.setAttribute("transform", "translate(114 129) scale(" + v + ") translate(-114 -129)"); });
    }
    // Un geste à la fois. Un geste demandé pendant un autre (on retouche le personnage) : celui en cours file vers sa fin
    // en quelques images (animateur), puis le nouveau part ; des demandes rapprochées n'en gardent qu'une.
    let suite = null;
    const geste = f => () => {
      if (!occupe) return lancer(f);
      A.presser();
      if (suite) suite.ok();
      return new Promise(ok => { suite = { f, ok }; });
    };
    async function lancer(f) {
      occupe = true;
      try { await f(); } finally {
        occupe = false;
        A.relacher();
        if (suite) { const s = suite; suite = null; lancer(s.f).then(s.ok, s.ok); }
      }
    }

    // ---- Les poses gardées ----
    async function attitude(nom, ms) {
      const A = ATTITUDES[nom];
      if (!A) return;
      ms = ms == null ? 300 : ms;
      for (const c of ["g", "d"]) if (A[c] && A[c][2]) devant(c, true);
      await Promise.all([
        expression(A.expr, ms),
        ...["g", "d"].map(c => (A[c] ? bras(c, A[c][0], A[c][1], ms) : bras(c, BRAS_REPOS[0], BRAS_REPOS[1], ms)))
      ]);
    }
    async function repos(ms) {
      ms = ms == null ? 350 : ms;
      await Promise.all([expression("neutre", ms), bras("g", BRAS_REPOS[0], BRAS_REPOS[1], ms), bras("d", BRAS_REPOS[0], BRAS_REPOS[1], ms)]);
      devant("g", false);
      devant("d", false);
    }
    const jouer = (nom, tenir) => geste(async () => { await attitude(nom); await pause(tenir || 1300); await repos(); });

    // ---- Les gestes ----
    const coucou = geste(async () => {
      devant("d", true);
      await Promise.all([bras("d", 125, 62, 350), expression("ravi", 250)]);
      for (let i = 0; i < 3; i++) { await bras("d", 100, 62, 200); await bras("d", 125, 62, 200); }
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 400), expression("neutre", 400)]);
      devant("d", false);
    });
    // elle remonte ses lunettes par la branche, du bout de la patte
    async function remonter(dejaDeTravers) {
      if (!dejaDeTravers) await Promise.all([lunettes(7, 0, 260), expression("oups", 260)]);
      devant("d", true);
      await bras("d", 110, 60, 260);
      await bras("d", 145, 66, 280);
      await Promise.all([bras("d", 147, 68, 200), lunettes(0, 0, 200), expression("decide", 200)]);
      await pause(250);
      await bras("d", 110, 60, 280);
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 280), expression("neutre", 280)]);
      devant("d", false);
    }
    const remonterLunettes = geste(() => remonter(false));
    const deTravers = geste(async () => { await Promise.all([lunettes(8, -11, 260), expression("decu", 260)]); await pause(700); await remonter(true); });
    const sauteOr = geste(async () => {
      rejouer(corps, "saute");
      apres(140, () => pousser(150));
      apres(340, () => pousser(-220));
      apres(550, () => pousser(300));
      devant("g", true);
      devant("d", true);
      await Promise.all([bras("g", 140, 56, 200), bras("d", 140, 56, 200), verresOr(2), expression("ravi", 160)]);
      await pause(200);
      await Promise.all([bras("g", BRAS_REPOS[0], BRAS_REPOS[1], 300), bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 300), expression("neutre", 500)]);
      devant("g", false);
      devant("d", false);
    });
    const loupe = geste(async () => {
      devant("d", true);
      loupeVisible = true;
      $("loupe").setAttribute("opacity", 1);
      await Promise.all([bras("d", -90, 50, 300), expression("pensif", 300)]);
      await bras("d", -111, 58, 350);
      await oeilGrossi(1.45, 250);
      await pause(1500);
      await oeilGrossi(1, 200);
      await bras("d", -90, 50, 300);
      loupeVisible = false;
      $("loupe").setAttribute("opacity", 0);
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 280), expression("neutre", 280)]);
      devant("d", false);
    });
    // son tic : un petit coup de tête, la houppe rebondit, elle est contente d'elle
    // (plus net le 10 déc. : tête plus inclinée, houppe lancée puis relancée au rebond)
    const houppe = geste(async () => {
      await expression("contente", 160);
      await anim(150, t => { E.tete = entre(-4, -17, t); poserVisage(); });
      R.h[1] -= 620; reveiller();
      await anim(230, t => { E.tete = entre(-17, 10, t); poserVisage(); });
      R.h[1] += 300; reveiller();
      await anim(190, t => { E.tete = entre(10, -4, t); poserVisage(); });
      await pause(420);
      await expression("neutre", 320);
    });
    const batDesCils = geste(async () => {
      await attitude("coquette", 280);
      for (let i = 0; i < 3; i++) { await paupieres(0.95, 90); await paupieres(0.28, 110); }
      await pause(600);
      await repos();
    });
    const bisou = geste(async () => {
      devant("d", true);
      await Promise.all([bras("d", -130, 45, 300), expression("bisou", 300)]);
      await pause(350);
      effet("bisou");
      await Promise.all([bras("d", 120, 60, 260), expression("clinDoeil", 260)]);
      await pause(1100);
      effet("bisou", false);
      await repos();
    });
    // Entrées : elle monte du bas, ou glisse depuis le bord gauche
    function entree(c) {
      corps.classList.remove("arrive", "glisse", "respire", "saute");
      rejouer(corps, c);
      if (c === "arrive") { apres(380, () => pousser(-160)); apres(520, () => pousser(240)); }
      if (c === "glisse") { pencher(220); apres(420, () => pencher(-300)); }
      return pause(650).then(() => { corps.classList.remove(c); corps.classList.add("respire"); });
    }

    // ---- Elle parle : la bouche s'ouvre et se ferme, la bulle s'écrit mot à mot (comme DioSL) ----
    function ouvrir(o) { parle = !!o; poserBouche(); }
    let numPhrase = 0;
    function dire(texte, opt) {
      opt = opt || {};
      const bulle = options.bulle;
      if (!bulle) return Promise.resolve();
      const moi = ++numPhrase;
      ouvrir(false);
      bulle.classList.remove("vue");
      bulle.innerHTML = "";
      if (opt.etiquette) bulle.appendChild(Object.assign(document.createElement("span"), { className: "bulle-etiquette", textContent: opt.etiquette }));
      if (opt.titre) bulle.appendChild(Object.assign(document.createElement("strong"), { className: "bulle-titre", textContent: opt.titre }));
      if (opt.avant) bulle.appendChild(Object.assign(document.createElement("span"), { className: "bulle-avant", textContent: opt.avant }));
      const phrase = document.createElement("span");
      phrase.className = "bulle-texte";
      String(texte).split(" ").forEach((m, i) => {
        if (i) phrase.append(" ");
        phrase.appendChild(Object.assign(document.createElement("span"), { className: "mot", textContent: m }));
      });
      bulle.appendChild(phrase);
      const mots = [...phrase.querySelectorAll(".mot")];
      return new Promise(fin => {
        setTimeout(() => {
          if (moi !== numPhrase) { fin(); return; }
          bulle.classList.add("vue");
          if (calme()) { mots.forEach(m => m.classList.add("dit")); fin(); return; }
          let i = 0, t = 0;
          const minuteur = setInterval(() => {
            if (moi !== numPhrase) { clearInterval(minuteur); fin(); return; }
            t++;
            ouvrir(t % 2);
            if (t % 2 && i < mots.length) mots[i++].classList.add("dit");
            if (i >= mots.length && !(t % 2)) { clearInterval(minuteur); ouvrir(false); fin(); }
          }, 65);   // 130 ms par mot (David, 10 déc. : « 1,5 à 2 fois plus vite »)
        }, calme() ? 0 : 200);
      });
    }

    // ---- Au repos : de temps en temps, son tic (la houppe), parfois les lunettes ou un battement de cils ----
    function tic(oui) {
      clearInterval(minuteurTic);
      if (!oui || calme()) return;
      minuteurTic = setInterval(() => {
        if (!svg.isConnected) { clearInterval(minuteurTic); return; }
        if (occupe || document.hidden || Math.random() < 0.5) return;
        const x = Math.random();
        (x < 0.55 ? houppe : x < 0.8 ? remonterLunettes : batDesCils)();
      }, 7000);
    }

    poserRessorts();
    corps.classList.add("respire");
    const api = {
      svg, dire, tic, coucou, remonterLunettes, deTravers, sauteOr, loupe, expression, effet, houppe, batDesCils, bisou,
      monTic: houppe,   // ce qu'elle fait quand on la touche (comme les autres personnages)
      attitude: (nom, ms) => attitude(nom, ms), repos: ms => repos(ms),
      get expressionActuelle() { return nomExpr; },
      poserBras(c, a, L) { BRAS[c].a = a; BRAS[c].L = L; poser(c); }, devant,
      arrive: () => entree("arrive"), glisse: () => entree("glisse"),
      arreter() { tic(false); numPhrase++; clearInterval(minuteurFrisson); }
    };
    for (const nom of ["rougit", "fiere", "rit", "ravie", "offusquee", "reveuse", "boude", "surprise"]) api[nom] = jouer(nom);
    return O.retenir ? O.retenir(api) : api;   // pour le toucher (diosl-anime.js)
  }

  racine.Linouche = { creer, dessin, patoune, EXPRESSIONS: Object.keys(EXPRESSIONS), EFFETS: Object.keys(EFFETS), ATTITUDES: Object.keys(ATTITUDES) };
})();
