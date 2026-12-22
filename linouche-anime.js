// =====================================================================
// Linouche animée : la renarde opticienne, en formes rondes (aplats, sans contour), animée par le code.
// Dessin validé par David le 10 déc. 2026 (notes/linouche/maquette-v3.html : « là, j'adore », plus la double barre).
// Dessin soigné le 22 déc. 2026, comme DioSL (ombres nettes, manches qui se détachent, poche, reflets) : mêmes repères qu'avant.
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

  const POIL = "#f8993a", POIL_FONCE = "#d4642a", CREME = "#fff1df", SOMBRE = "#3a0f12", OR = "#d9b26f";
  const PATTE = "#fff1df", PIED = "#46261a", COUSSINET = "#eda59b", PULL = "#e2668e", PULL_FONCE = "#b84a70", VESTE = "#343a48", VESTE_O = "#232833", VESTE_L = "#4a5162", POIL_O = "#dd6a22", POIL_L = "#fdba5e", BLANC = "#fffdf8", ROSE = "#ee9a8d", ROSE_O = "#d8766d", CREME_O = "#ecd0ad", ECAILLE = "#4a1a12";

  // ---- Les bouches : les siennes, sinon celles de DioSL ramenées à son petit museau ----
  const trait = (d, l) => '<path d="' + d + '" fill="none" stroke="' + SOMBRE + '" stroke-width="' + (l || 3.4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const BOUCHES = {
    petit: '<path d="M141 182 Q150 185 159 182 Q158 195 150 195 Q142 195 141 182 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="191" rx="5" ry="3" fill="#f58f8a"/>' + trait("M150 174 V179 M135 178 Q142 187 150 180 Q158 187 165 178", 3),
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
    neutre: { bouche: "petit", tete: -2, sgY: -1, sdY: -1 },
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
  const OEIL = { g: { cx: 114, cote: 1 }, d: { cx: 186, cote: -1 } }, CY = 129, RX = 20.5, RY = 23.5;
  // deux cils recourbés en haut, côté extérieur, toujours posés sur le bord de la paupière
  function cils(o, y0, t) {
    const k = o.cote;
    const pt = deg => { const r = (deg * Math.PI) / 180, x = o.cx - k * RX * Math.sin(r), c = RY * Math.cos(r); return [x, Math.min(Math.max(CY - c, y0 + (x - o.cx) * t + 1), CY + c - 1)]; };
    const trait = [-66, -44, -22, 0, 22, 44, 64, 82].map((d, i) => { const [x, y] = pt(d); return (i ? "L" : "M") + n1(x) + " " + n1(y); }).join(" ");
    // la virgule du coin de l'œil
    const [x, y] = pt(82);
    return trait + " L" + n1(x - k * 7.5) + " " + n1(y - 3.5) + " L" + n1(x + k * 1.5) + " " + n1(y + 4);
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
      f["sourcil-" + c] = { d: "M-12 3.5 Q-1 " + n1(1 - 9 * K) + " 12 2", transform: "translate(" + o.cx + " " + n1(92 + Y) + ") rotate(" + n1(A * o.cote) + ")" };
    }
    f.tete = "rotate(" + n1(E.tete) + " 150 210)";
    f.pose = "rotate(" + n1(E.pench) + " 150 322) translate(150 322) scale(" + Math.round(E.sx * 100) / 100 + " " + Math.round(E.sy * 100) / 100 + ") translate(-150 -322)";
    f.eclat = n1(E.ecl);
    f.joues = n1(0.4 + 0.6 * Math.max(0, Math.min(1, E.rouge)));
    return f;
  }

  const ECHELLE_PATOUNE = 1.28; // taille de la patoune (1 = celle du dessin)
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
  const EPAULES = { d: [186, 218], g: [114, 218] }, COTES = { d: 1, g: -1 }, BRAS_REPOS = [25, 47];
  function geometrieBras(c, a, L) {
    const r = (a * Math.PI) / 180, dx = COTES[c] * Math.sin(r), dy = Math.cos(r), [x, y] = EPAULES[c];
    const bout = [x + dx * L, y + dy * L], p = [x + dx * (L - 3), y + dy * (L - 3)], patte = [x + dx * (L + 9), y + dy * (L + 9)];
    return {
      patte,
      manche: "M" + x + " " + y + " L" + n1(bout[0]) + " " + n1(bout[1]),
      poignet: "M" + n1(p[0] - dy * 12) + " " + n1(p[1] + dx * 12) + " L" + n1(p[0] + dy * 12) + " " + n1(p[1] - dx * 12),
      main: "translate(" + n1(patte[0]) + " " + n1(patte[1]) + ") rotate(" + n1((Math.atan2(-dx, dy) * 180) / Math.PI) + ") scale(" + ECHELLE_PATOUNE + ")"
    };
  }
  function brasSvg(c, a, L) {
    const g = geometrieBras(c, a, L);
    return '<g data-p="bras-' + c + '"><path class="manche" d="' + g.manche + '" stroke="' + VESTE_L + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path class="poignet" d="' + g.poignet + '" stroke="' + PULL + '" stroke-width="7.5"/>' +
      '<g class="patte" transform="' + g.main + '">' + patoune(PATTE) + "</g></g>";
  }

  // ---- Le dessin ----
  // une forme avec son ombre nette en bas à droite (la même forme décalée, découpée dans elle-même)
  const vol = (id, d, base, ombre, dx, dy, dedans) => '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + ombre + '"/><g clip-path="url(#' + id + ')"><path d="' + d + '" fill="' + base + '" transform="translate(' + dx + " " + dy + ')"/>' + (dedans || "") + "</g>";
  const ov = (x, y, a, b) => "M" + (x - a) + " " + y + "A" + a + " " + b + " 0 1 1 " + (x + a) + " " + y + "A" + a + " " + b + " 0 1 1 " + (x - a) + " " + y + "Z";
  // sens : -1 à gauche, 1 pour celle de droite, dessinée en miroir (l'ombre reste du même côté)
  const oreille = (id, sens) => vol(id, "M72 122 C50 104 40 64 52 25 C54 18 60 17 65 20 C94 36 116 54 130 82 Z", POIL, POIL_O, 5 * sens, -3) +
    vol(id + "i", "M76 110 C60 94 52 64 59 34 C84 48 104 64 115 84 L104 84 L108 92 L96 91 L98 100 L87 100 Z", CREME, CREME_O, -4 * sens, 5) +
    vol(id + "r", "M76 104 C64 90 58 68 62 46 C76 58 87 70 92 84 L84 82 L88 90 L80 90 L82 98 Z", ROSE, ROSE_O, 5 * sens, 5) +
    '<path d="M52 25 C54 18 60 17 65 20 C73 24 80 29 87 34 C76 31 66 31 59 34 C56 40 53 47 51 55 C46 46 48 36 52 25 Z" fill="#5c1c14"/>';
  function unOeil(c, f, E, uid) {
    const o = OEIL[c], el = '<ellipse cx="' + o.cx + '" cy="' + CY + '" rx="' + RX + '" ry="' + RY + '"';
    return '<g data-p="oeil-' + c + '"><clipPath id="' + uid + "-" + c + '">' + el + "/></clipPath>" + el + ' fill="' + BLANC + '"/>' +
      '<g clip-path="url(#' + uid + "-" + c + ')">' +
        '<g data-p="pupille-' + c + '" transform="' + f["pupille-" + c] + '">' +
          '<g class="pupille-normale"' + (YEUX[E.yeux] ? ' display="none"' : "") + '><ellipse cy="-1" rx="13.2" ry="16" fill="#5a1f0f"/><path d="M-11.4 3 Q0 -1 11.4 3 Q9.5 13.4 0 13.4 Q-9.5 13.4 -11.4 3 Z" fill="#d9792a"/><ellipse cy="-2.5" rx="8.8" ry="11" fill="#2b080c"/><ellipse cx="-4" cy="-8" rx="4.4" ry="5.4" fill="#fff"/><circle cx="5.5" cy="6.5" r="2.2" fill="#fff"/>' +
            '<circle class="eclat" cx="5.5" cy="4" r="2.4" fill="#fff" opacity="' + f.eclat + '"/></g>' +
          Object.keys(YEUX).map(n => '<g class="yeux-' + n + '" display="' + (n === E.yeux ? "inline" : "none") + '"><ellipse rx="40" ry="40" fill="#fffdf8"/><g class="tourne">' + YEUX[n] + "</g></g>").join("") +
        "</g>" +
        el + ' fill="none" stroke="' + SOMBRE + '" stroke-width="6"/>' +
        '<path data-p="paupiere-' + c + '" d="' + f["paupiere-" + c] + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="4.5"/>' +
        '<path data-p="bas-' + c + '" d="' + f["bas-" + c] + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="2.5"/>' +
      "</g>" +
      // fin liseré de poil sur le bord de l'œil : cache le petit trait clair quand l'œil est fermé
      el + ' fill="none" stroke="' + POIL + '" stroke-width="1.6"/>' +
      '<path data-p="cils-' + c + '" d="' + f["cils-" + c] + '" fill="none" stroke="' + SOMBRE + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</g>";
  }
  // bras : { g: [angle, longueur, devant?], d: [...] }
  function gabarit(uid, E, bras) {
    const f = formes(E), b = { g: (bras && bras.g) || BRAS_REPOS, d: (bras && bras.d) || BRAS_REPOS };
    const arriere = c => (b[c][2] ? "" : brasSvg(c, b[c][0], b[c][1])), avant = c => (b[c][2] ? brasSvg(c, b[c][0], b[c][1]) : "");
    return '<svg class="diosl linouche" viewBox="20 20 260 330" aria-hidden="true" focusable="false">' +
      '<ellipse class="ombre" cx="150" cy="324" rx="60" ry="6" fill="#000" opacity=".3" style="transform-origin:150px 324px"/>' +
      '<g class="corps" data-p="corps"><g data-p="pose" transform="' + f.pose + '">' +
        // grosse queue touffue, derrière, bout crème
        '<g data-p="queue">' + vol(uid + "-q", "M188 298 C236 312 274 284 270 240 C269 220 272 204 279 188 C252 184 226 194 214 214 C222 236 214 258 188 268 Z", POIL, POIL_O, -7, -5) +
          vol(uid + "-qb", "M279 188 C252 184 226 194 214 214 L227 211 L225 226 L238 216 L241 234 L252 221 L258 240 L270 230 C269 214 273 201 279 188 Z", CREME, CREME_O, -5, -3) + "</g>" +
        // petites jambes brunes, pieds ronds
        '<rect class="jambe" x="123" y="280" width="22" height="36" rx="11" fill="' + POIL_O + '"/><rect class="jambe" x="155" y="280" width="22" height="36" rx="11" fill="' + POIL_O + '"/>' +
        '<g class="pied">' + vol(uid + "-pg", ov(131, 317, 17.5, 9), CREME, CREME_O, -2.5, -3) + '</g><g class="pied">' + vol(uid + "-pd", ov(169, 317, 17.5, 9), CREME, CREME_O, -2.5, -3) + "</g>" +
        // petit corps : blouse noire courte et arrondie, liseré or, pull rose dans l'ouverture, badge
        // revers de la veste, pull rose en V, taille marquée, deux boutons or, poches, badge
        "<g>" + vol(uid + "-bl", "M108 210 Q109 198 124 198 H176 Q191 198 192 210 C194 232 187 244 189 257 C192 274 204 284 207 295 Q208 302 198 302 H102 Q92 302 93 295 C96 284 108 274 111 257 C113 244 106 232 108 210 Z", VESTE, VESTE_O, -9, -4,
          '<path d="M88 291 Q150 299 212 291" fill="none" stroke="' + OR + '" stroke-width="3.4"/>') + "</g>" +
        '<path d="M126 199 H174 L150 259 Z" fill="' + PULL + '"/><path d="M160 199 H174 L150 259 Z" fill="' + PULL_FONCE + '" opacity=".6"/>' +
        '<path d="M150 260 L126 199 L114 203 L117 224 L129 228 L122 236 Z M150 260 L174 199 L186 203 L183 224 L171 228 L178 236 Z" fill="' + VESTE_L + '" stroke="' + VESTE_L + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M126 199 L150 260 L174 199" fill="none" stroke="' + OR + '" stroke-width="3" stroke-linejoin="round"/>' +
        vol(uid + "-pl", "M114 198 H186 C191 208 189 219 183 228 L178 222 L174 238 L167 233 C163 246 157 256 150 264 C143 256 137 246 133 233 L126 238 L122 222 L117 228 C111 219 109 208 114 198 Z", CREME, CREME_O, -6, -4) +
        '<path d="M150 262 Q151 280 149 300" fill="none" stroke="' + VESTE_O + '" stroke-width="2.6"/>' +
        '<circle cx="156.5" cy="267" r="3.4" fill="' + OR + '"/><circle cx="156.5" cy="280" r="3.4" fill="' + OR + '"/>' +
        '<path d="M112 277 L128 273 M172 273 L188 277" stroke="' + VESTE_L + '" stroke-width="4" stroke-linecap="round"/>' +
        '<g transform="translate(-10 8)">' + '<rect x="122" y="243" width="17" height="11" rx="2" fill="#fffaf0" transform="rotate(4 130 248)"/><rect x="128" y="239.5" width="5" height="4.5" rx="1" fill="#9aa0a8"/><path d="M126 249 H135" stroke="#c9b48c" stroke-width="1.8"/>' + "</g>" +
        // les bras passent devant la veste
        '<g data-p="place-g">' + arriere("g") + '</g><g data-p="place-d">' + arriere("d") + "</g>" +
        '<g data-p="tete" transform="' + f.tete + '">' +
          '<g class="oreille">' + oreille(uid + "-og", -1) + '</g><g class="oreille droite"><g transform="translate(300 0) scale(-1 1)">' + oreille(uid + "-od", 1) + "</g></g>" +
          // tête énorme et ronde, deux touffes de joues, masque crème
          vol(uid + "-t", "M150 62 C198 62 229 86 231 120 C232 132 238 138 251 138 C248 142 245 145 241 147 C250 148 258 146 266 142 C262 158 252 170 239 178 L248 180 C241 187 233 192 225 195 L231 199 C214 209 184 214 150 214 C116 214 86 209 69 199 L75 195 C67 192 59 187 52 180 L61 178 C48 170 38 158 34 142 C42 146 50 148 59 147 C55 145 52 142 49 138 C62 138 68 132 69 120 C71 86 102 62 150 62 Z", POIL, POIL_O, -8, -5, '<path d="M112 74 C108 92 128 104 144 118 C150 104 172 98 190 84 L186 70 Z" fill="' + POIL_O + '" opacity=".45"/>') +
          vol(uid + "-m", "M72 197 L82 193 L75 187 L90 185 L84 178 C100 176 114 170 126 161 C138 153 162 153 174 161 C186 170 200 176 216 178 L210 185 L225 187 L218 193 L228 197 C212 208 184 214 150 214 C116 214 88 208 72 197 Z", CREME, CREME_O, -7, -6, '<path d="M72 197 L82 193 L75 187 L90 185 L84 178 C100 176 114 170 126 161 C138 153 162 153 174 161 C186 170 200 176 216 178 L210 185 L225 187 L218 193 L228 197 C206 202 180 205 150 205 C116 205 90 202 72 197 Z" fill="' + CREME + '"/>') +
          '<g data-p="houppe">' + vol(uid + "-me", "M110 80 C102 52 126 33 156 35 C167 36 176 40 181 46 C180 38 177 32 172 27 C184 31 192 40 195 51 C198 45 199 40 198 34 C206 47 206 62 199 74 C188 91 158 88 141 108 C137 97 116 96 110 80 Z", POIL_L, POIL_O, -5, -4,
              '<path d="M141 108 C137 88 160 78 178 66 C188 59 193 55 195 51 L204 44 L206 70 C190 92 160 88 141 108 Z" fill="#ee8429"/><path d="M121 76 C116 58 134 45 156 46 C142 51 130 60 128 78 Z" fill="#ffd894"/>') +
            '<path d="M141 108 C137 88 160 78 178 66" fill="none" stroke="#c04f1c" stroke-width="2.4" stroke-linecap="round"/></g>' +
          '<g data-p="joues" opacity="' + f.joues + '"><ellipse cx="86" cy="167" rx="10" ry="5" fill="#f2583e"/><ellipse cx="214" cy="167" rx="10" ry="5" fill="#f2583e"/></g>' +
          '<path d="M140 165 Q150 159 160 165 Q160 171 150 175 Q140 171 140 165 Z" fill="' + SOMBRE + '"/><ellipse cx="146" cy="164.6" rx="3" ry="1.5" fill="#fff" opacity=".6"/>' +
          '<g data-p="bouche">' + bouche(E.bouche) + "</g>" +
          '<g data-p="creole-g"><circle cx="56" cy="115" r="5.5" fill="none" stroke="' + OR + '" stroke-width="2.6"/></g>' +
          '<g data-p="creole-d"><circle cx="244" cy="115" r="5.5" fill="none" stroke="' + OR + '" stroke-width="2.6"/></g>' +
          '<g class="yeux" style="transform-origin:150px 129px">' + unOeil("g", f, E, uid) + unOeil("d", f, E, uid) + "</g>" +
          // lunettes écaille, monture fine, verres carrés arrondis, double barre
          '<g data-p="lunettes" transform="translate(0 ' + n1(E.lun) + ')">' +
            '<rect class="verre" x="84" y="104" width="60" height="50" rx="18" fill="' + OR + '" fill-opacity="0" stroke="' + ECAILLE + '" stroke-width="4.6"/>' +
            '<rect class="verre" x="156" y="104" width="60" height="50" rx="18" fill="' + OR + '" fill-opacity="0" stroke="' + ECAILLE + '" stroke-width="4.6"/>' +
            '<path d="M144 122 Q150 116 156 122" fill="none" stroke="' + ECAILLE + '" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M138.5 109 H161.5" stroke="' + ECAILLE + '" stroke-width="4.4" stroke-linecap="round"/>' +
            '<path d="M84 118 L64 112 M216 118 L236 112" stroke="' + ECAILLE + '" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M83.5 112 h3.5 M213 112 h3.5" stroke="#ecd3a0" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M92 141 L100 122 M201 141 L209 122" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".32"/>' +
          "</g>" +
          ["g", "d"].map(c => '<path data-p="sourcil-' + c + '" d="' + f["sourcil-" + c].d + '" transform="' + f["sourcil-" + c].transform + '" fill="none" stroke="#8a2714" stroke-width="4" stroke-linecap="round"/>').join("") +
          '<g data-p="effets" transform="translate(0 4)"></g>' +
        "</g>" +
        '<g data-p="devant">' + avant("g") + avant("d") + '<g data-p="loupe" opacity="0"><path class="manche-loupe" stroke="' + SOMBRE + '" stroke-width="7" stroke-linecap="round"/>' +
          '<circle class="verre-loupe" r="25" fill="#cfe6ff" fill-opacity=".16" stroke="' + OR + '" stroke-width="5.5"/></g></g>' +
      "</g></g>" +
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
      $("houppe").setAttribute("transform", "rotate(" + n1(R.h[0]) + " 152 88)");
      $("creole-g").setAttribute("transform", "rotate(" + n1(R.cg[0]) + " 56 109.5)");
      $("creole-d").setAttribute("transform", "rotate(" + n1(R.cd[0]) + " 244 109.5)");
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
    // elle suit du regard la souris ou le doigt (même moteur que DioSL)
    const REG = O.regard ? O.regard(svg, () => poserVisage()) : { x: 0, y: 0 };
    function poserVisage() {
      const f = formes(REG.x || REG.y ? Object.assign({}, E, { px: E.px + REG.x, py: E.py + REG.y }) : E);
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
