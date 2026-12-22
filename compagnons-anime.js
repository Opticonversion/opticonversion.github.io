// =====================================================================
// Les autres personnages du profil, au style de DioSL rond (formes rondes en aplats, sans contour), animés par le code.
// Même moteur que DioSL : diosl-anime.js doit être chargé AVANT (DioSL.outils : effets, yeux spéciaux, bouches, visages).
// Même charpente que DioSL (yeux, lunettes, bras, corps aux mêmes places) : seuls la tête, les oreilles, le museau,
// les couleurs, le pull, les lunettes et les pattes changent d'un personnage à l'autre (voir PERSOS).
//
//   const p = Compagnons.creer(id, hote, { bulle })   id : celui de AVATARS (compte.js), par exemple "chat"
//                                                      mêmes gestes que DioSL : arrive, glisse, coucou, remonterLunettes,
//                                                      deTravers, sauteOr, loupe, expression(nom, ms), effet(nom, oui),
//                                                      dire(texte), tic(oui), poserBras, devant, arreter
//   Compagnons.dessin(id, nom, { bras })              le dessin fixe d'une expression, en texte SVG (pour fabriquer les images)
//   Compagnons.existe(id) · Compagnons.ids
// Animations coupées si l'élève les a désactivées (prefers-reduced-motion) : chaque geste finit aussitôt.
// =====================================================================
(function () {
  const racine = typeof window !== "undefined" ? window : globalThis;
  if (!racine.DioSL || !racine.DioSL.outils) return; // diosl-anime.js manque
  const O = racine.DioSL.outils;
  const { anim, pause, calme, entre, rejouer, n1 } = O;
  const YEUX = O.yeux, EFFETS = O.effets, EXPRESSIONS = O.expressions, BASE = O.base, BOUCHES = O.bouches;
  // Les visages de DioSL, plus ceux des tics des personnages
  const EXPR = Object.assign({}, EXPRESSIONS, {
    parDessus: { hG: 0.16, hD: 0.16, s: 0.95, py: -9, sgY: -13, sdY: -13, sgK: 1.3, sdK: 1.3, sgA: 6, sdA: 6, bouche: "plat", tete: -7 },
    langue: { hG: 0.3, hD: 0.3, bG: 0.55, bD: 0.55, sgY: -7, sdY: -7, sgK: 1.3, sdK: 1.3, bouche: "langue", tete: 6, sx: 0.98, sy: 1.03 },
    plisse: { hG: 0.9, hD: 0.9, sgY: 4, sdY: 4, bouche: "grimace", sx: 1.02, sy: 0.98 },
    mache: { hG: 0.45, hD: 0.45, bG: 0.5, bD: 0.5, sgY: -4, sdY: -4, bouche: "sourire", tete: 4 },
    rawr: { hG: 0.3, aG: 12, hD: 0.3, aD: 12, sgY: 2, sdY: 2, sgA: 14, sdA: 14, bouche: "grand", tete: -3, sx: 1.03, sy: 1.03 },
    hurle: { hG: 0.92, hD: 0.92, sgY: -8, sdY: -8, sgA: -10, sdA: -10, bouche: "O", tete: -12, sy: 1.05, pench: -3 },
    malicieux: { hG: 0.42, aG: 12, hD: 0.42, aD: 12, bG: 0.3, bD: 0.3, sgY: -2, sdY: -2, sgA: 16, sdA: 16, bouche: "malin", tete: -4 },
    bele: { hG: 0.5, hD: 0.5, bG: 0.4, bD: 0.4, sgY: -6, sdY: -6, sgK: 1.3, sdK: 1.3, bouche: "grand", tete: 4 },
    rumine: { hG: 0.5, hD: 0.5, bG: 0.2, bD: 0.2, sgY: 2, sdY: 2, bouche: "sourire", tete: 3 },
    souffle: { hG: 0.35, hD: 0.35, py: -8, sgY: -6, sdY: -6, bouche: "petitO", tete: -3, sx: 1.02 },
    eternue: { hG: 0.5, hD: 0.5, bG: 0.55, bD: 0.55, sgY: -10, sdY: -10, sgK: 1.3, sdK: 1.3, bouche: "grand", tete: 8, sx: 1.04, sy: 0.96 },
    guette: { hG: 0.25, hD: 0.25, s: 0.8, sgY: 2, sdY: 2, sgA: 8, sdA: 8, bouche: "plat" }
  });
  const reglages = nom => Object.assign({}, BASE, EXPR[nom] || EXPR.neutre);
  const OR = "#d9b26f", BLANC_OEIL = "#fffaf0";

  // ---- Petits outils de dessin ----
  const rond = (cx, cy, r, c) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + c + '"/>';
  const ovale = (cx, cy, rx, ry, c, extra) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"' + (extra || "") + "/>";
  const forme = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
  const ligne = (d, c, l) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linecap="round" stroke-linejoin="round"/>';

  // ---- Le dessin soigné (22 déc. 2026, même recette que DioSL) : aplats, ombre nette en bas à droite, reflet en haut à gauche ----
  // « §U§ » : remplacé par l'identifiant du dessin (les découpes ont besoin d'un nom unique dans la page)
  const nuance = (hex, k) => "#" + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, "0"); }).join("");
  const ov = (x, y, a, b) => "M" + (x - a) + " " + y + "A" + a + " " + (b || a) + " 0 1 1 " + (x + a) + " " + y + "A" + a + " " + (b || a) + " 0 1 1 " + (x - a) + " " + y + "Z";
  const miroir = s => '<g transform="translate(300 0) scale(-1 1)">' + s + "</g>";
  const deux = s => s + miroir(s);
  // une forme d'une couleur, avec son ombre d'une autre couleur
  const vol = (id, d, base, ombre, dx, dy, dedans) => '<clipPath id="§U§-' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + ombre + '"/><g clip-path="url(#§U§-' + id + ')"><path d="' + d + '" fill="' + base + '" transform="translate(' + dx + " " + dy + ')"/>' + (dedans || "") + "</g>";
  // une forme avec des taches ou des rayures : l'ombre passe par-dessus tout
  const relief = (id, d, base, dedans, ombre, force, dx, dy) => '<clipPath id="§U§-' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#§U§-' + id + ')"><path d="' + d + '" fill="' + base + '"/>' + (dedans || "") +
    '<path d="M-90 -90H390V430H-90Z ' + d + '" fill-rule="evenodd" fill="' + ombre + '" opacity="' + force + '" transform="translate(' + dx + " " + dy + ')"/></g>';
  // les silhouettes de tête
  const TETES = {
    felin: "M150 40 C200 40 236 68 243 112 C245 126 250 134 262 140 C254 146 247 148 242 149 C246 156 251 160 258 165 C249 173 240 176 230 180 C212 198 186 206 150 206 C114 206 88 198 70 180 C60 176 51 173 42 165 C49 160 54 156 58 149 C53 148 46 146 38 140 C50 134 55 126 57 112 C64 68 100 40 150 40Z",
    loup: "M150 40 C198 40 232 64 241 104 C244 120 252 130 266 142 C257 147 250 149 243 149 C248 158 253 164 261 170 C250 176 240 178 230 178 C232 183 234 186 237 190 C216 196 190 207 150 207 C110 207 84 196 63 190 C66 186 68 183 70 178 C60 178 50 176 39 170 C47 164 52 158 57 149 C50 149 43 147 34 142 C48 130 56 120 59 104 C68 64 102 40 150 40Z",
    duvet: "M150 39 C206 39 240 70 246 114 C248 128 252 138 257 146 C253 151 248 153 243 153 C244 159 247 164 250 168 C245 173 239 174 233 173 C214 196 186 206 150 206 C114 206 86 196 67 173 C61 174 55 173 50 168 C53 164 56 159 57 153 C52 153 47 151 43 146 C48 138 52 128 54 114 C60 70 94 39 150 39Z",
    lisse: "M150 39 C204 39 240 70 247 118 C252 162 214 206 150 206 C86 206 48 162 53 118 C60 70 96 39 150 39Z",
    fine: "M150 40 C200 40 234 70 239 116 C243 160 210 205 150 205 C90 205 57 160 61 116 C66 70 100 40 150 40Z",
    plumes: "M150 36 C210 36 248 72 250 122 C251 132 252 138 256 145 L246 147 C247 153 248 158 251 164 L240 165 C240 171 240 175 241 180 L229 180 C212 198 184 206 150 206 C116 206 88 198 71 180 L59 180 C60 175 60 171 60 165 L49 164 C52 158 53 153 54 147 L44 145 C48 138 49 132 50 122 C52 72 90 36 150 36Z"
  };
  const tete = (d, P, marques, sansReflet) => relief("tete", d, P, (sansReflet ? "" : ovale(112, 56, 25, 7.5, nuance(P, 0.2), ' transform="rotate(-24 112 56)"')) + (marques || ""), nuance(P, -0.68), 0.4, -9, -8);
  // une mèche de poil, plantée derrière la tête
  const meche = (P, d) => vol("meche", d || "M118 60 C114 42 122 27 139 19 C136 27 138 31 143 33 C148 21 160 14 176 15 C167 22 165 28 167 34 C173 29 180 28 188 31 C184 40 182 50 180 62 Z", P, nuance(P, -0.24), -5, 1);
  // les oreilles : s = 1 à gauche, -1 à droite (dessinée en miroir : la lumière reste du même côté)
  const oreilles = (d, P, din, C, touffe) => s => vol("or" + s, d, P, nuance(P, -0.24), -4 * s, -3) + (din ? vol("oi" + s, din, C, nuance(C, -0.2), 2 * s, 6, touffe || "") : "");
  const TOUFFE = c => forme("M78 104 L80 72 L88 82 L91 62 L99 75 L106 62 L118 90 Z", c);
  // les museaux et les nez
  const MUSEAUX = {
    double: "M150 147 C160 139 192 142 194 166 C195 180 180 187 167 185 C162 196 138 196 133 185 C120 187 105 180 106 166 C108 142 140 139 150 147Z",
    rond: "M150 134 C177 134 193 148 193 167 C193 187 173 198 150 198 C127 198 107 187 107 167 C107 148 123 134 150 134Z",
    poil: "M150 131 C178 131 197 145 201 163 L208 164 L202 172 L206 177 L198 180 C190 194 172 201 150 201 C128 201 110 194 102 180 L94 177 L98 172 L92 164 L99 163 C103 145 122 131 150 131Z"
  };
  const museau = (nom, C) => vol("museau", MUSEAUX[nom], C, nuance(C, -0.17), -3, -5);
  const petitNez = c => forme("M138 148 Q150 142 162 148 Q160 158 150 162 Q140 158 138 148Z", c) + ovale(146, 149, 4.5, 2, "#fff", ' opacity=".4"');
  const grosNez = c => forme("M133 146 Q150 137 167 146 Q169 157 150 164 Q131 157 133 146Z", c) + ovale(144, 147, 6, 2.5, "#fff", ' opacity=".38"');
  const joues = (c, y) => ovale(80, y || 156, 12, 7.5, c, ' opacity=".55"') + ovale(220, y || 156, 12, 7.5, c, ' opacity=".55"');
  // un rond hérissé (crinière, piquants, oreilles de koala) et un rond bouclé (laine)
  const herisse = (cx, cy, rx, ry, n, amp, dec) => {
    const p = (i, k) => { const a = ((i + (dec || 0)) / n) * 2 * Math.PI; return n1(cx + rx * k * Math.cos(a)) + " " + n1(cy + ry * k * Math.sin(a)); };
    let d = "M" + p(0, 1);
    for (let i = 0; i < n; i++) d += " Q" + p(i + 0.32, 1 + amp * 0.35) + " " + p(i + 0.62, 1 + amp) + " Q" + p(i + 0.78, 1 + amp * 0.3) + " " + p(i + 1, 1);
    return d + "Z";
  };
  const boucle = (cx, cy, rx, ry, n, dec) => {
    const p = i => { const a = ((i + (dec || 0)) / n) * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; };
    let d = "M" + p(0).map(n1).join(" ");
    for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1), r = n1(Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.56); d += " A" + r + " " + r + " 0 0 1 " + b.map(n1).join(" "); }
    return d + "Z";
  };

  // ---- Les tenues : le haut (col, par-dessus les bras) et ce qu'il y a sur le pull (motif) ----
  const clair = S => nuance(S.pull, 0.13), sombreP = S => nuance(S.pull, -0.32);
  const COLS = {
    capuche: (ts, cordon) => S => vol("capuche", "M150 160 C216 160 241 176 235 199 C229 221 196 229 170 232 L150 247 L130 232 C104 229 71 221 65 199 C59 176 84 160 150 160Z", clair(S), sombreP(S), -5, -5) +
      forme("M106 196 H194 L168 225 L150 240 L132 225 Z", ts || "#fff3df") + forme("M106 196 H194 L183 209 Q150 220 117 209 Z", nuance(ts || "#fff3df", -0.13)) +
      ligne("M66 201 Q74 224 130 232 L150 247 L170 232 Q226 224 234 201", S.lisere, 4.5) + ligne("M130 229 L127 254 M170 229 L173 254", cordon || "#ecd3a0", 5) + rond(126.5, 257, 5, S.lisere) + rond(173.5, 257, 5, S.lisere),
    roule: () => S => vol("col", "M104 188 Q150 212 196 188 L203 213 Q202 224 188 229 Q150 242 112 229 Q98 224 97 213 Z", clair(S), sombreP(S), -5, -5, ligne("M118 200 L114 232 M134 204 L132 238 M150 206 V240 M166 204 L168 238 M182 200 L186 232", sombreP(S), 2.6)) + ligne("M98 214 Q100 224 112 229 Q150 242 188 229 Q200 224 202 214", S.lisere, 4),
    chemise: (c, plus) => S => forme("M108 190 H192 L150 254 Z", nuance(c, -0.12)) + ligne("M105 194 L150 256 L195 194", clair(S), 9) + ligne("M111 194 L150 249 L189 194", S.lisere, 3) +
      vol("col-g", "M106 192 L150 212 L128 240 Q108 224 106 192Z", c, nuance(c, -0.16), -4, -3) + vol("col-d", "M194 192 L150 212 L172 240 Q192 224 194 192Z", c, nuance(c, -0.16), -4, -3) + (plus || ""),
    echarpe: c => S => vol("pan", "M166 222 L194 216 L203 268 L197 263 L192 271 L186 265 L180 272 L175 266 Z", c, nuance(c, -0.26), -5, 0, ligne("M172 250 L201 246", nuance(c, 0.35), 5)) +
      vol("col", "M94 190 Q150 222 206 190 Q217 206 206 224 Q150 250 94 224 Q83 206 94 190Z", c, nuance(c, -0.26), -5, -6, ligne("M112 200 L106 234 M190 200 L197 232", nuance(c, 0.35), 5)),
    bandana: c => S => vol("col", "M98 190 Q150 218 202 190 Q208 200 204 208 L152 262 Q150 264 148 262 L96 208 Q92 200 98 190Z", c, nuance(c, -0.26), -5, -5, [[118, 212], [150, 222], [182, 212], [134, 230], [166, 230], [150, 246]].map(p => rond(p[0], p[1], 3.2, "#fff6e6")).join("")),
    rond: c => S => ligne("M106 192 Q150 232 194 192", sombreP(S), 15) + ligne("M106 190 Q150 229 194 190", c || clair(S), 11)
  };
  const noeud = c => vol("nd-g", "M150 218 L126 206 Q120 218 126 232 Z", c, nuance(c, -0.25), -3, -3) + vol("nd-d", "M150 218 L174 206 Q180 218 174 232 Z", c, nuance(c, -0.25), -3, -3) + rond(150, 218, 6, nuance(c, -0.2));
  const MOTIFS = {
    poche: S => ligne("M116 281 L123 262 Q150 257 177 262 L184 281", clair(S), 3.5),
    gilet: S => ligne("M150 244 V304", sombreP(S), 15) + ligne("M148 244 V304", clair(S), 11) + rond(148, 264, 4, S.lisere) + rond(148, 281, 4, S.lisere),
    rayures: S => [222, 242, 262, 282].map(y => ligne("M70 " + (y - 6) + " Q150 " + (y + 10) + " 230 " + (y - 6), "#f3ead8", 7)).join(""),
    zigzag: S => ligne("M70 262 L86 250 L102 262 L118 250 L134 262 L150 250 L166 262 L182 250 L198 262 L214 250 L230 262", "#fbe9d2", 5) + ligne("M70 275 L86 263 L102 275 L118 263 L134 275 L150 263 L166 275 L182 263 L198 275 L214 263 L230 275", S.lisere, 4),
    salopette: c => S => forme("M108 244 H192 L200 270 H226 V306 H74 V270 H100 Z", c) + ligne("M112 246 L98 184 M188 246 L202 184", c, 13) + rond(113, 250, 5, S.lisere) + rond(187, 250, 5, S.lisere) + ligne("M130 260 H170 V276 Q150 284 130 276 Z", nuance(c, 0.22), 3)
  };
  // les pieds, selon les pattes
  const PIEDS = {
    ronde: (x, c, s) => vol("pied" + s, ov(x, 319, 28, 14.5), c, nuance(c, -0.26), -3, -4, ligne("M" + (x - 6 + 5 * s * -1) + " 325 V333 M" + (x + 6 + 5 * s * -1) + " 325 V333", nuance(c, -0.36), 3)),
    sabot: (x, c, s) => vol("pied" + s, "M" + (x - 25) + " 330 Q" + (x - 25) + " 303 " + x + " 303 Q" + (x + 25) + " 303 " + (x + 25) + " 330 Q" + x + " 337 " + (x - 25) + " 330Z", c, nuance(c, -0.26), -4, -3, ligne("M" + x + " 318 V338", nuance(c, -0.4), 3.5)),
    aile: (x, c, s) => vol("pied" + s, "M" + (x - 14) + " 308 Q" + x + " 300 " + (x + 14) + " 308 L" + (x + 28) + " 327 Q" + (x + 20) + " 336 " + (x + 11) + " 329 Q" + x + " 339 " + (x - 11) + " 329 Q" + (x - 20) + " 336 " + (x - 28) + " 327Z", c, nuance(c, -0.24), -3, -4),
    grenouille: (x, c, s) => vol("pied" + s, "M" + (x - 12) + " 308 Q" + x + " 300 " + (x + 12) + " 308 L" + (x + 28) + " 324 Q" + (x + 30) + " 335 " + (x + 19) + " 333 Q" + (x + 12) + " 326 " + (x + 8) + " 331 Q" + x + " 340 " + (x - 8) + " 331 Q" + (x - 12) + " 326 " + (x - 19) + " 333 Q" + (x - 30) + " 335 " + (x - 28) + " 324Z", c, nuance(c, -0.26), -3, -4)
  };
  // Les lunettes (class "verre" : ce qui s'allume en or pendant une série)
  const verre = (x, y, l, h, r, c, ep) => '<rect class="verre" x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="' + r + '" fill="' + OR + '" fill-opacity="0" stroke="' + c + '" stroke-width="' + ep + '"/>';
  const verreRond = (cx, cy, r, c, ep) => '<circle class="verre" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + OR + '" fill-opacity="0" stroke="' + c + '" stroke-width="' + ep + '"/>';
  const REFLETS = '<path d="M97 125 L104 109 M196 125 L203 109" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".28"/>';
  const LUNETTES = {
    // monture rectangulaire arrondie, comme DioSL, plus ou moins épaisse
    carrees: (c, ep) => verre(81, 92, 64, 50, 15, c, ep) + verre(155, 92, 64, 50, 15, c, ep) +
      '<rect x="140" y="103" width="20" height="' + n1(ep * 0.8) + '" rx="' + n1(ep * 0.4) + '" fill="' + c + '"/>' + ligne("M78 104 L58 99 M222 104 L242 99", c, n1(ep * 0.8)) + REFLETS,
    rondes: (c, ep, r) => verreRond(113, 117, r || 30, c, ep) + verreRond(187, 117, r || 30, c, ep) +
      ligne("M" + (143 - (30 - (r || 30))) + " 114 Q150 107 " + (157 + (30 - (r || 30))) + " 114", c, ep) + ligne("M" + (83 + (30 - (r || 30))) + " 110 L60 104 M" + (217 - (30 - (r || 30))) + " 110 L240 104", c, ep) + REFLETS,
    // papillon : le coin du haut, côté extérieur, relevé en pointe
    chat: (c, ep) => forme("M88 98 Q70 86 60 78 Q60 94 84 112 Z", c) + forme("M212 98 Q230 86 240 78 Q240 94 216 112 Z", c) +
      verre(84, 94, 60, 46, 15, c, ep) + verre(156, 94, 60, 46, 15, c, ep) +
      '<rect x="142" y="104" width="16" height="6" rx="3" fill="' + c + '"/>' + ligne("M80 106 L60 100 M220 106 L240 100", c, 6) + REFLETS
  };

  // ---- Les pattes, doigts vers le bout du bras ----
  const PATTES = {
    // patte ronde : 3 doigts ronds, la paume, et (si coussinet) le coussinet et 3 petits coussinets
    ronde: (fond, cous) => rond(-12.5, 12.5, 8.5, fond) + rond(0, 17.5, 8.5, fond) + rond(12.5, 12.5, 8.5, fond) + rond(0, 0, 20, fond) +
      (cous ? ovale(0, -2, 10.5, 8.5, cous) + rond(-12, 14, 4, cous) + rond(0, 19, 4, cous) + rond(12, 14, 4, cous) : ""),
    // aile : une palette de plumes, bouts plus clairs
    aile: (fond, bout) => forme("M-19 -8 Q-22 16 -12 30 Q-6 24 -3 33 Q0 26 4 33 Q8 24 13 30 Q22 16 19 -8 Q0 -18 -19 -8 Z", fond) +
      forme("M-15 18 Q-12 26 -12 30 Q-6 24 -3 33 Q0 26 4 33 Q8 24 13 30 Q14 25 15 18 Q0 24 -15 18 Z", bout),
    // sabot : un bout de patte rond, le sabot fendu au bout
    sabot: (fond, corne) => rond(0, 2, 18, fond) + forme("M-15 10 L-1.5 10 L-1.5 27 Q-15 27 -15 15 Z", corne) + forme("M15 10 L1.5 10 L1.5 27 Q15 27 15 15 Z", corne),
    // main de grenouille : la paume, 3 longs doigts aux bouts ronds
    grenouille: (fond, bout) => rond(0, 0, 17, fond) + ligne("M-4 6 L-15 26 M0 8 L0 31 M4 6 L15 26", fond, 8) +
      rond(-15, 27, 6.5, bout) + rond(0, 32, 6.5, bout) + rond(15, 27, 6.5, bout)
  };

  // ---- Les becs (pour les oiseaux, le bec est la bouche) ----
  const BOUCHES_OUVERTES = new Set(["grand", "O", "parle", "rire", "baille", "pleure", "fache", "dents", "grimace", "petitO"]);
  const bec = (haut, bas, gorge) => ({
    ferme: forme("M136 141 Q150 134 164 141 Q159 160 150 171 Q141 160 136 141 Z", haut) + forme("M141 142 Q150 139 159 142 Q156 147 150 149 Q144 147 141 142 Z", "#fff") .replace('fill="#fff"', 'fill="#fff" opacity=".25"'),
    ouvert: forme("M140 160 Q150 156 160 160 Q158 182 150 188 Q142 182 140 160 Z", bas) + ovale(150, 164, 9, 7, gorge) +
      forme("M135 138 Q150 131 165 138 Q160 152 150 160 Q140 152 135 138 Z", haut)
  });

  // =====================================================================
  // Les personnages. Coordonnées : celles de DioSL (yeux en 113 et 187, à la hauteur 117 ; lunettes de 81 à 219).
  //   poil, fonce, sombre (traits des paupières), paupiere (couleur des paupières : le poil autour des yeux)
  //   oreille (fonction : la gauche, l'autre en miroir), pivot (où elle tourne), oreillesDevant (oreilles tombantes, devant la tête)
  //   derriere (derrière la tête), tete, dessus (taches, rayures), museau (avec le nez), bouche { k, sx, y } ou bec
  //   oeil { cy, rx, ry }, iris, sourcil { c, l, y }, lunettes, lunCentre, pull, col (le haut du pull), patte, jambe, pied
  //   cadre : le cadrage des images fixes, si les oreilles dépassent (même rapport 260 × 286)
  // =====================================================================
  const PERSOS = {
    // Mamie Rosette : chatte grise, yeux verts, lunettes papillon rouges, collier de perles
    chat: (() => {
      const P = "#8f949e", F = "#767b85", C = "#f1f2f5", S = "#2e2a33", R = "#5f646f";
      const perles = Array.from({ length: 9 }, (_, i) => { const t = 0.06 + i * 0.11, x = (1 - t) * (1 - t) * 104 + 2 * t * (1 - t) * 150 + t * t * 196, y = (1 - t) * (1 - t) * 196 + 2 * t * (1 - t) * 242 + t * t * 196; return rond(n1(x), n1(y), 6, "#e2d6c2") + rond(n1(x - 1), n1(y - 1), 4.8, "#fffaf0"); }).join("");
      return {
        nom: "Mamie Rosette", cadre: "19 -7 276 304", poil: P, fonce: F, sombre: S,
        oreille: oreilles("M58 108 C52 72 54 38 64 19 Q71 11 81 19 C104 33 124 50 138 66 Z", P, "M73 98 C68 72 70 50 77 38 C94 50 108 60 119 74 Z", "#f2b3bd", TOUFFE("#dfe1e6")),
        pivot: [92, 70],
        meche: meche(P, "M126 56 C124 42 130 32 142 25 C141 32 143 36 147 38 C151 29 159 25 170 26 C164 32 163 38 166 43 C171 41 175 42 180 45 L176 62 Z"),
        tete: tete(TETES.felin, P, forme("M143 34 H157 L153 68 Q150 72 147 68 Z", R) + deux(forme("M117 36 L131 34 L139 62 Q138 67 134 63 Z", R) + forme("M34 118 L72 130 Q77 134 71 137 L34 137Z", R) + forme("M34 154 L74 151 Q80 154 74 158 L44 172Z", R))),
        museau: museau("double", C) + petitNez("#e88a9a") + joues("#f2a3ad") + ligne("M112 163 L78 156 M112 171 L79 174 M188 163 L222 156 M188 171 L221 174", "#fff", 2.6),
        bouche: { k: 0.62, y: 174 }, iris: "#86c06b",
        sourcil: { c: "#4d525c", l: 6 }, lunettes: LUNETTES.chat("#c8323f", 7),
        pull: "#5b3f8c", motif: MOTIFS.gilet, col: S => COLS.rond("#efe6f7")(S) + perles, patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
        // son tic : ses lunettes glissent au bout du nez, elle te regarde par-dessus, puis les remonte
        tic: async k => {
          await Promise.all([k.lunettes(20, 0, 380), k.expression("parDessus", 380)]);
          await k.pause(1300);
          await k.remonter(true);
        }
      };
    })(),
    // Archibald : hibou brun, disque clair autour des yeux, bec orange, lunettes rondes dorées, nœud papillon
    hibou: (() => {
      const P = "#7a5534", F = "#5e3f24", D = "#e4cb9f", S = "#3a2416";
      return {
        nom: "Archibald", cadre: "16 -15 284 312", poil: P, fonce: F, sombre: S, paupiere: D,
        oreille: oreilles("M58 104 C42 72 40 40 50 8 C58 26 68 28 75 16 C80 34 90 42 102 40 C108 50 116 58 122 66 Z", F, "M68 88 C58 66 56 48 60 34 C72 46 84 54 96 60 Z", "#a87a4c"), pivot: [86, 64],
        tete: tete(TETES.plumes, P, deux(forme("M36 118 Q58 122 66 136 Q50 134 36 138Z", F) + forme("M42 144 Q62 146 70 158 Q56 158 44 164Z", F)) + ligne("M134 46 L150 58 L166 46 M138 62 L150 71 L162 62", nuance(P, 0.28), 5)), crane: [150, 120, 98, 84],
        museau: relief("disque", "M150 88 C132 68 86 66 68 102 C54 134 78 172 112 188 C130 197 170 197 188 188 C222 172 246 134 232 102 C214 66 168 68 150 88Z", D, rond(113, 119, 33, nuance(D, 0.4)) + rond(187, 119, 33, nuance(D, 0.4)) + ligne("M100 172 q6 8 12 0 M118 182 q6 8 12 0 M170 182 q6 8 12 0 M188 172 q6 8 12 0", "#b99560", 3), "#5a3310", 0.3, -4, -5),
        bec: bec("#e9a23b", "#c27a1f", "#5a2a14"), oeil: { rx: 22, ry: 24 }, iris: "#f0b43c",
        sourcil: { c: F, l: 8, y: 68 }, lunettes: LUNETTES.rondes("#a8792f", 5, 31),
        pull: "#2f6b3e", motif: MOTIFS.gilet, col: COLS.chemise("#fff6e6", noeud(OR)),
        patte: ["aile", P, D], jambe: "#d18a2c", pied: "#e9a23b",
        // son tic : il fait le tour complet de sa tête, comme un vrai hibou (le visage file d'un côté, revient de l'autre)
        tic: async k => {
          const m = k.$("masque"), v = k.$("visage");
          m.setAttribute("clip-path", "url(#" + k.uid + "-crane)");
          await k.expression("fier", 200);
          await k.anim(420, t => v.setAttribute("transform", "translate(" + k.n1(212 * t) + " 0)"));
          k.pousser(120);
          await k.pause(240);
          await k.anim(440, t => v.setAttribute("transform", "translate(" + k.n1(-212 * (1 - t)) + " 0)"));
          v.removeAttribute("transform");
          m.removeAttribute("clip-path");
          k.pousser(-160);
          await k.expression("ravi", 200);
          await k.pause(450);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Bambou : panda, taches noires autour des yeux, lunettes rondes dorées
    panda: (() => {
      const P = "#f4f1ea", F = "#dcd6ca", N = "#26262c", M = "#3b3b44";
      return {
        nom: "Bambou", cadre: "20 2 268 295", poil: P, fonce: F, sombre: "#8d8a94", cerne: N, paupiere: N,
        oreille: oreilles(ov(74, 56, 32, 31), M, ov(76, 60, 18, 17), "#5c5c68"), pivot: [96, 80],
        meche: meche(P, "M126 58 C122 42 130 30 143 24 C141 31 143 35 148 37 C153 27 162 22 174 24 C167 30 166 36 169 41 L176 60 Z"),
        tete: tete(TETES.duvet, P, deux(forme("M136 96 C140 118 134 146 116 158 C96 166 74 154 74 134 C74 112 92 88 114 84 C126 82 134 86 136 96Z", N))),
        museau: museau("rond", "#fffdf8") + grosNez(N) + joues("#f0a6a0", 166),
        sourcil: { c: N, l: 7, y: 68 }, lunettes: LUNETTES.rondes(OR, 5, 31),
        pull: "#a8323a", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", M, "#77778a"], jambe: M, pied: M,
        // son tic : il sort une pousse de bambou et la grignote, trois bouchées
        tic: async k => {
          const tenu = k.$("tenu"), B = [214, 250], H = [148, 158];
          const pousse = reste => {
            const x = B[0] + (H[0] - B[0]) * reste, y = B[1] + (H[1] - B[1]) * reste, noeud = f => k.n1(B[0] + (H[0] - B[0]) * f) + " " + k.n1(B[1] + (H[1] - B[1]) * f);
            return ligne("M" + B[0] + " " + B[1] + " L" + k.n1(x) + " " + k.n1(y), "#7cb342", 12) +
              ligne("M" + noeud(0.35) + " l9 4 M" + noeud(0.35) + " l-9 -4 M" + noeud(0.7) + " l9 4 M" + noeud(0.7) + " l-9 -4", "#5b8f2a", 3.5) +
              (reste > 0.99 ? forme("M" + k.n1(x) + " " + k.n1(y) + " q-26 -6 -36 -24 q24 0 36 24 Z", "#8fd14f") + forme("M" + k.n1(x) + " " + k.n1(y) + " q22 -14 24 -36 q-20 12 -24 36 Z", "#6fae3a") : "");
          };
          k.devant("d", true);
          await Promise.all([k.bras("d", -98, 21, 380), k.expression("ravi", 300)]);
          tenu.innerHTML = pousse(1);
          k.pousser(80);
          await k.pause(350);
          let reste = 1;
          for (let i = 0; i < 3; i++) {
            k.ouvrir(true);
            await k.pause(140);
            reste -= 0.08;
            tenu.innerHTML = pousse(reste);
            k.ouvrir(false);
            await k.expression("mache", 120);
            for (let j = 0; j < 2; j++) { k.ouvrir(true); await k.pause(90); k.ouvrir(false); await k.pause(110); }
          }
          await k.expression("fier", 250);
          await k.pause(350);
          tenu.innerHTML = "";
          await Promise.all([k.bras("d", k.REPOS[0], k.REPOS[1], 320), k.expression("neutre", 320)]);
          k.devant("d", false);
        }
      };
    })(),
    // Pompon : lapin blanc, longues oreilles roses dedans, gros sourcils bruns, lunettes argent
    lapin: (() => {
      const P = "#f1ebe6", F = "#dcd2c9";
      return {
        nom: "Pompon", cadre: "5 -43 309 340", poil: P, fonce: F, sombre: "#4a3a32",
        oreille: oreilles("M94 84 C74 42 68 6 78 -12 Q86 -23 98 -16 C124 6 134 42 134 76 Z", P, "M104 76 C88 42 82 12 88 -2 C106 14 118 44 122 72 Z", "#f2b3bd"),
        pivot: [112, 66],
        meche: meche(P, "M124 58 C118 42 126 30 139 25 C137 32 139 36 144 38 C148 27 157 21 170 22 C163 28 162 34 164 39 C170 36 176 37 181 41 L178 62 Z"),
        tete: tete(TETES.duvet, P),
        museau: museau("double", "#fffaf6") + joues("#f2a3ad") + ligne("M112 164 L84 159 M112 172 L85 175 M188 164 L216 159 M188 172 L215 175", "#cfc3b9", 2.4),
        nez: petitNez("#e88a9a"),
        bouche: { k: 0.62, y: 175 },
        bouches: { sourire: '<rect x="140" y="172" width="20" height="17" rx="4" fill="#fff" stroke="#cfc3b9" stroke-width="2"/><path d="M150 172 V188" stroke="#cfc3b9" stroke-width="2"/>' + ligne("M131 168 Q150 180 169 168", "#3a2416", 5) },
        sourcil: { c: "#6b4a3a", l: 9 }, lunettes: LUNETTES.carrees("#9aa0a8", 7),
        pull: "#2f5597", col: COLS.chemise("#fff6e6", noeud("#c8483a")), patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
        // son tic : le nez frétille, puis une oreille se plie et se redresse
        tic: async k => {
          const nez = k.$("nez");
          await k.expression("attendri", 200);
          for (let i = 0; i < 6; i++) {
            const aller = i % 2 === 0;
            await k.anim(70, t => { const u = aller ? t : 1 - t; nez.setAttribute("transform", "translate(150 153) scale(" + k.n1(100 + 20 * u) / 100 + " " + k.n1(100 - 14 * u) / 100 + ") translate(-150 -153)"); });
          }
          nez.removeAttribute("transform");
          // l'oreille droite se plie sur le côté, reste un instant, puis se redresse en rebondissant
          const plier = a => k.oreille("d", a);
          await Promise.all([k.anim(180, t => plier(62 * t)), k.expression("oups", 180)]);
          await k.pause(750);
          await k.anim(160, t => plier(62 * (1 - t)));
          k.R.od[1] -= 260;
          k.reveiller();
          await k.pause(400);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Kiwi : grenouille verte, yeux en haut de la tête, monocle doré
    grenouille: (() => {
      const P = "#6cbf4a", F = "#4f9c33", V = "#d3efa9", S = "#23401a";
      return {
        nom: "Kiwi", cadre: "32 6 265 292", poil: P, fonce: F, sombre: S,
        tete: tete("M113 54 C134 54 147 67 150 82 C153 67 166 54 187 54 C210 54 227 72 226 97 C247 108 260 129 260 152 C260 188 214 212 150 212 C86 212 40 188 40 152 C40 129 53 108 74 97 C73 72 90 54 113 54Z", P,
          ovale(94, 66, 15, 5, "#a5df84", ' transform="rotate(-30 94 66)"') + ovale(150, 194, 84, 32, V) + rond(62, 138, 7, F) + rond(76, 154, 4.5, F) + rond(238, 138, 7, F) + rond(224, 154, 4.5, F) + rond(150, 104, 5, F) + rond(139, 97, 3, F), true),
        museau: rond(143, 134, 3.4, F) + rond(157, 134, 3.4, F) + ovale(74, 170, 13, 8, "#ffb08a", ' opacity=".75"') + ovale(226, 170, 13, 8, "#ffb08a", ' opacity=".75"'),
        bouche: { k: 1, sx: 1.4, y: 162 }, oeil: { cy: 94, rx: 21, ry: 23 }, iris: "#d9a23a",
        sourcil: { c: "#3d7a26", l: 6, y: 58 },
        lunettes: verreRond(187, 94, 30, OR, 5) + ligne("M215 106 Q232 140 214 178", OR, 2.5) + ligne("M172 104 L179 88", "#fff", 4).replace("/>", ' opacity=".3"/>'), lunCentre: [187, 94],
        pull: "#e0a92e", motif: MOTIFS.poche, lisere: "#fff3df", col: COLS.capuche("#4b8fc4", "#fff3df"), patte: ["grenouille", P, V], jambe: F, pied: P,
        // son tic : une mouche passe, il la suit des yeux, l'attrape avec sa langue ; son monocle saute
        tic: async k => {
          const plus = k.$("tete-plus");
          plus.innerHTML = '<path class="langue" fill="none" stroke="#e8667a" stroke-width="9" stroke-linecap="round"/>' +
            '<g class="mouche"><g class="ailes"><ellipse cx="-5" cy="-5" rx="5.5" ry="3.5" fill="#e6eef5" opacity=".9" transform="rotate(-30 -5 -5)"/><ellipse cx="5" cy="-5" rx="5.5" ry="3.5" fill="#e6eef5" opacity=".9" transform="rotate(30 5 -5)"/></g>' +
            '<ellipse rx="5.5" ry="4.5" fill="#2b2b33"/></g>';
          const langue = plus.querySelector(".langue"), mouche = plus.querySelector(".mouche"), ailes = plus.querySelector(".ailes");
          const borne = (v, m) => Math.max(-m, Math.min(m, v));
          const vol = u => [246 - 60 * u + Math.sin(u * 19) * 16, 62 + 14 * u + Math.cos(u * 23) * 12];
          const placer = (x, y, e) => mouche.setAttribute("transform", "translate(" + k.n1(x) + " " + k.n1(y) + ") scale(" + k.n1(1.7 * e * 100) / 100 + ")");
          await k.expression("guette", 200);
          await k.anim(1500, t => {
            const [x, y] = vol(t);
            placer(x, y, 1);
            ailes.setAttribute("transform", "scale(1 " + k.n1(30 + 70 * Math.abs(Math.sin(t * 90))) / 100 + ")");
            k.E.px = borne((x - 150) / 10, 7); k.E.py = borne((y - 94) / 8, 6); k.poserVisage();
          });
          const [fx, fy] = vol(1), bx = 150, by = 166;
          k.ouvrir(true);
          await k.anim(110, t => langue.setAttribute("d", "M" + bx + " " + by + " L" + k.n1(bx + (fx - bx) * t) + " " + k.n1(by + (fy - by) * t)));
          await k.anim(200, t => {
            const x = fx + (bx - fx) * t, y = fy + (by - fy) * t;
            langue.setAttribute("d", "M" + bx + " " + by + " L" + k.n1(x) + " " + k.n1(y));
            placer(x, y, k.n1(1 - 0.6 * t));
          });
          plus.innerHTML = "";
          k.ouvrir(false);
          k.pousser(140);
          await Promise.all([k.lunettes(-12, 8, 130), k.expression("fier", 160)]);
          await k.lunettes(0, 0, 320);
          await k.pause(500);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Biscuit : chien caramel clair, oreilles tombantes brunes, gros nez noir, lunettes brunes
    chien: (() => {
      const P = "#d6a46c", F = "#bc8a52", E = "#7d4f2b", N = "#2a1c14";
      return {
        nom: "Biscuit", cadre: "20 -1 271 298", poil: P, fonce: F, sombre: N, oeilTache: { paupiere: "#a8703c", sombre: N },
        oreille: oreilles("M106 50 C82 28 50 44 42 82 C36 112 32 146 42 168 L52 164 L56 176 L66 168 L76 172 C90 144 96 104 114 68 Z", E), pivot: [94, 56], oreillesDevant: true,
        meche: meche(P, "M122 58 C118 42 126 29 140 23 C138 30 140 34 145 36 C150 25 160 19 174 21 C166 27 165 33 167 38 C172 35 178 36 183 40 L178 62 Z"),
        tete: tete(TETES.duvet, P, forme("M136 30 H166 C158 62 160 104 172 150 H128 C140 104 144 62 136 30Z", "#f6e6ca") + forme("M160 84 C182 66 222 78 226 112 C228 146 196 156 176 146 C160 136 154 102 160 84Z", "#a8703c")),
        museau: museau("poil", "#f6e6ca") + grosNez(N),
        bouche: { k: 0.9, y: 176 },
        bouches: { langue: '<path d="M126 161 Q150 169 174 161 Q172 192 150 192 Q128 192 126 161 Z" fill="#3a2416"/>' +
          '<path d="M137 176 Q150 172 163 176 L163 199 Q163 213 150 213 Q137 213 137 199 Z" fill="#ef7a86"/>' + ligne("M150 182 V202", "#d65a6a", 2.5) },
        sourcil: { c: N, l: 7 }, lunettes: LUNETTES.carrees("#5a3518", 9),
        pull: "#6b7a2e", col: COLS.bandana("#c8483a"), patte: ["ronde", P, "#f6e6ca"], jambe: F, pied: P,
        // son tic : il s'ébroue comme un chien mouillé (les oreilles volent), puis sort la langue, content
        tic: async k => {
          await k.expression("plisse", 160);
          k.reveiller();
          await k.anim(900, t => { k.E.tete = Math.sin(t * Math.PI * 7) * 15 * (1 - t * 0.6); k.poserTete(); });
          k.E.tete = 0;
          k.poserTete();
          await k.expression("langue", 250);
          k.pousser(90);
          await k.pause(1400);
          await k.expression("neutre", 300);
        }
      };
    })(),    // Margot : koala gris, grandes oreilles duveteuses, gros nez noir, lunettes rondes vertes
    koala: (() => {
      const P = "#9aa0a6", F = "#82888f", C = "#f1ede7";
      return {
        nom: "Margot", cadre: "5 -12 281 309", poil: P, fonce: F, sombre: "#2b2b30",
        oreille: oreilles(herisse(66, 72, 38, 38, 11, 0.2, 0.2), P, herisse(70, 76, 23, 23, 9, 0.3, 0.1), C), pivot: [96, 84],
        meche: meche(P, "M122 58 C118 43 126 31 139 26 C137 32 139 36 144 38 C149 27 159 21 172 23 C165 29 164 35 166 40 C172 37 177 38 182 42 L178 62 Z"),
        tete: tete(TETES.duvet, P),
        museau: vol("menton", "M150 172 C172 172 188 180 190 194 L184 204 H116 L110 194 C112 180 128 172 150 172Z", C, nuance(C, -0.15), -3, -3) + joues("#f0a6a0", 164) +
          vol("nez", "M150 128 C163 128 170 142 170 156 C170 170 162 178 150 178 C138 178 130 170 130 156 C130 142 137 128 150 128Z", "#3b3b44", "#232328", -3, -4, ovale(143, 141, 5, 7, "#fff", ' opacity=".28" transform="rotate(18 143 141)"')),
        bouche: { k: 0.66, y: 189 },
        sourcil: { c: "#555b63", l: 7 }, lunettes: LUNETTES.rondes("#3f8f6a", 6, 30),
        pull: "#c8692e", col: COLS.roule(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : elle s'endort une seconde (les koalas dorment presque tout le temps), pique du nez, se réveille en sursaut
        tic: async k => {
          await k.expression("baille", 320);
          await k.pause(450);
          await k.expression("endormi", 500);
          await k.pause(1500);
          k.pousser(220);
          await Promise.all([k.lunettes(-10, 0, 110), k.expression("alerte", 110)]);
          await k.lunettes(0, 0, 260);
          await k.pause(450);
          await k.expression("gene", 250);
          await k.pause(700);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Gaston : manchot, tête noire, masque blanc, bec orange, petites lunettes rondes dorées
    pingouin: (() => {
      const N = "#343a48", B = "#f6f5f1";
      return {
        nom: "Gaston", cadre: "24 -15 284 312", poil: N, fonce: "#272c38", sombre: "#22252c", paupiere: B,
        meche: meche("#454c5e", "M132 54 C124 38 126 24 136 12 C138 24 143 30 149 34 C150 22 157 12 168 7 C165 18 167 26 172 32 C176 28 182 27 188 28 C182 36 178 46 174 58 Z"),
        tete: tete(TETES.lisse, N, forme("M150 98 C138 72 98 64 78 94 C62 122 66 158 92 184 C112 204 188 204 208 184 C234 158 238 122 222 94 C202 64 162 72 150 98Z", B)),
        museau: joues("#f2a08e", 158),
        bec: bec("#e9a23b", "#c27a1f", "#5a2a14"),
        sourcil: { c: N, l: 6, y: 82 }, lunettes: LUNETTES.rondes(OR, 5, 29),
        pull: "#4b8fc4", col: COLS.echarpe("#c8483a"), patte: ["aile", N, "#5a6379"], jambe: "#d18a2c", pied: "#e9a23b",
        // son tic : il se dandine d'un pied sur l'autre en battant des ailerons
        tic: async k => {
          await k.expression("ravi", 200);
          for (let i = 0; i < 4; i++) {
            const c = i % 2 ? 1 : -1, de = k.E.pench;
            await Promise.all([
              k.anim(230, t => { k.E.pench = k.entre(de, c * 8, t); k.E.tete = -c * 4 * t; k.poserVisage(); }),
              k.bras("g", c > 0 ? 62 : 28, 56, 230), k.bras("d", c > 0 ? 28 : 62, 56, 230)
            ]);
          }
          await Promise.all([k.expression("neutre", 300), k.bras("g", k.REPOS[0], k.REPOS[1], 300), k.bras("d", k.REPOS[0], k.REPOS[1], 300)]);
        }
      };
    })(),
    // Paprika : tigresse orange à rayures, museau crème, lunettes bleu nuit
    tigre: (() => {
      const P = "#e8892e", F = "#c96f1c", C = "#fbf2e4", R = "#3a2010";
      return {
        nom: "Paprika", cadre: "17 -7 276 304", poil: P, fonce: F, sombre: "#2a1a10",
        oreille: oreilles(ov(74, 58, 32, 31), P, ov(76, 62, 19, 18), C, forme("M56 84 L64 66 L72 76 L78 60 L86 74 L96 62 L98 86Z", "#f0b98a")), pivot: [96, 82],
        meche: meche(P),
        tete: tete(TETES.felin, P, deux(forme("M92 74 C100 64 122 64 134 76 C124 84 102 86 92 84Z", C)) + forme("M142 34 H158 L153 64 Q150 69 147 64 Z", R) +
          deux(forme("M112 36 L128 33 L139 58 Q138 63 133 60 Z", R) + forme("M34 106 L78 118 Q84 122 78 126 L34 126Z", R) + forme("M34 140 L76 142 Q82 146 76 150 L40 158Z", R) + forme("M52 172 L84 164 Q90 166 86 171 L64 186Z", R))),
        museau: museau("double", C) + petitNez("#d86a7a") + ligne("M112 163 L80 157 M112 171 L81 174 M188 163 L220 157 M188 171 L219 174", "#fff", 2.4),
        bouche: { k: 0.62, y: 175 },
        sourcil: { c: R, l: 7 }, lunettes: LUNETTES.carrees("#24325c", 9),
        pull: "#1f6f8b", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : un grand bâillement, puis un petit « rawr » toutes griffes dehors, et elle rit
        tic: async k => {
          await k.expression("baille", 350);
          await k.pause(550);
          await Promise.all([k.bras("g", 128, 62, 200), k.bras("d", 128, 62, 200), k.expression("rawr", 200)]);
          k.pousser(160);
          await k.pause(550);
          await Promise.all([k.bras("g", k.REPOS[0], k.REPOS[1], 260), k.bras("d", k.REPOS[0], k.REPOS[1], 260), k.expression("rigole", 260)]);
          await k.pause(800);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Léon : lion, grande crinière rousse, lunettes noires épaisses
    lion: (() => {
      const P = "#e8b04a", F = "#c98a3a", M = "#b5652a", C = "#fae8c4";
      const criniere = vol("cr1", herisse(150, 122, 112, 104, 17, 0.14, 0.1), M, nuance(M, -0.28), -6, -6) + vol("cr2", herisse(150, 122, 99, 91, 15, 0.13, 0.4), nuance(M, 0.16), nuance(M, -0.12), -5, -5);
      return {
        nom: "Léon", cadre: "4 -20 288 317", poil: P, fonce: F, sombre: "#3a2010",
        derriere: criniere, oreille: oreilles(ov(80, 62, 25, 24), P, ov(81, 65, 14, 13), "#c9864a"), pivot: [98, 78],
        tete: tete("M150 46 C200 46 232 76 237 116 C241 158 208 204 150 204 C92 204 59 158 63 116 C68 76 100 46 150 46Z", P), crane: [150, 124, 86, 78],
        dessus: vol("frange", "M110 70 C112 48 128 36 150 36 C172 36 188 48 190 70 C182 62 176 60 170 62 C170 70 166 78 158 82 C160 74 157 68 151 65 C148 73 141 78 132 79 C136 72 136 67 133 62 C125 60 117 63 110 70Z", M, nuance(M, -0.28), -4, -4),
        museau: museau("double", C) + forme("M136 147 Q150 140 164 147 Q162 160 150 164 Q138 160 136 147 Z", "#5a2e12") + ovale(145, 149, 5, 2.2, "#fff", ' opacity=".35"'),
        bouche: { k: 0.66, y: 177 },
        sourcil: { c: "#5a2e12", l: 8 }, lunettes: LUNETTES.carrees("#1d1d22", 10),
        pull: "#8a2f4a", col: COLS.chemise("#fff6e6", vol("cravate", "M143 214 H157 L161 226 L166 262 L150 276 L134 262 L139 226Z", OR, nuance(OR, -0.25), -4, -2)), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : il se recoiffe la crinière du bout de la patte, très fier de lui, et fait un clin d'œil
        tic: async k => {
          k.devant("d", true);
          await Promise.all([k.bras("d", 150, 86, 300), k.expression("fier", 300)]);
          for (let i = 0; i < 2; i++) { await k.bras("d", 168, 90, 220); k.pousser(70); await k.bras("d", 140, 84, 220); }
          await Promise.all([k.bras("d", k.REPOS[0], k.REPOS[1], 300), k.expression("clinDoeil", 300)]);
          k.devant("d", false);
          await k.pause(700);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Ella : éléphante gris bleuté, grandes oreilles roses dedans, trompe, lunettes framboise
    elephant: (() => {
      const P = "#a3adbf", F = "#8f9bb0", R = "#f0b8c2";
      return {
        nom: "Ella", cadre: "-2 -29 296 326", poil: P, fonce: F, sombre: "#3d4452",
        oreille: oreilles("M108 72 C70 36 28 46 14 86 C2 126 18 174 56 187 C84 194 104 176 108 154 Z", F, "M98 86 C68 60 42 64 30 94 C22 126 34 160 60 170 C80 174 94 160 98 144 Z", R),
        pivot: [96, 110], tete: tete(TETES.fine, P), crane: [150, 120, 90, 82],
        meche: ligne("M140 48 C136 34 130 26 122 22 M150 46 C150 32 152 22 158 14 M160 48 C166 36 174 30 184 28", nuance(P, -0.38), 5),
        nez: vol("trompe", "M127 132 Q150 120 173 132 C169 144 165 152 166 158 C168 166 176 166 180 160 Q187 154 193 162 C195 178 182 188 166 187 C145 185 135 170 132 156 Q129 142 127 132Z", nuance(P, 0.16), nuance(P, -0.3), -5, -4, ligne("M133 141 Q150 147 166 142 M135 153 Q149 159 163 154 M140 166 Q151 170 163 165", nuance(P, -0.3), 3.2)) + joues("#f0a3b0", 162), nezDevant: true,
        bouche: { k: 0.6, sx: 1.1, y: 194 },
        sourcil: { c: "#5d6678", l: 7 }, lunettes: LUNETTES.carrees("#c45a7a", 8),
        pull: "#7a3fa0", col: COLS.roule(), patte: ["ronde", P, "#dde2ea"], jambe: F, pied: P,
        // son tic : elle bat de ses grandes oreilles, si fort qu'elle décolle un peu
        tic: async k => {
          await k.expression("ravi", 200);
          for (let i = 0; i < 4; i++) {
            if (i === 1) { k.svg.querySelector(".corps").classList.remove("respire"); k.svg.querySelector(".corps").classList.add("saute"); }
            await k.anim(150, t => { k.oreille("g", 48 * t); k.oreille("d", 48 * t); });
            await k.anim(150, t => { k.oreille("g", 48 * (1 - t)); k.oreille("d", 48 * (1 - t)); });
          }
          const c = k.svg.querySelector(".corps"); c.classList.remove("saute"); c.classList.add("respire");
          k.pousser(120);
          await k.pause(400);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Zou : girafe jaune à taches, petites cornes, oreilles de côté, lunettes argent
    girafe: (() => {
      const P = "#f0c25a", F = "#d9a040", T = "#b9742f", O = "#8a4a1a", M = "#fbe6b8";
      return {
        nom: "Zou", cadre: "-2 -27 295 324", poil: P, fonce: F, sombre: "#3a2010",
        derriere: deux(ligne("M124 58 L114 14", nuance(P, -0.22), 17) + ligne("M122 58 L112 14", P, 13)) + deux(rond(113, 8, 12, nuance(O, -0.25)) + rond(111, 6, 10, O)),
        oreille: oreilles("M92 98 C62 66 36 62 18 72 C24 102 52 118 90 116 Z", P, "M84 98 C62 80 44 76 32 80 C40 98 58 106 84 107 Z", "#eba79c"), pivot: [84, 98],
        meche: meche(T, "M130 56 C126 40 132 26 144 18 C143 26 146 31 151 33 C154 24 162 18 172 18 C167 26 168 34 172 42 L172 58 Z"),
        tete: tete(TETES.fine, P, [["M84 58 L104 46 L118 58 L110 74 L90 76Z"], ["M196 46 L216 60 L212 78 L194 74 L186 58Z"], ["M56 98 L74 92 L82 108 L72 126 L54 124Z"], ["M230 92 L248 104 L246 126 L228 124 L220 108Z"], ["M58 140 L76 138 L82 154 L70 166 L58 158Z"], ["M224 140 L244 142 L240 162 L226 166 L217 153Z"], ["M136 48 L156 44 L166 56 L154 70 L138 66Z"]].map(p => '<path d="' + p[0] + '" fill="' + T + '" stroke="' + T + '" stroke-width="5" stroke-linejoin="round"/>').join("")),
        museau: vol("museau", "M150 136 C182 136 206 152 206 174 C206 194 180 204 150 204 C120 204 94 194 94 174 C94 152 118 136 150 136Z", M, nuance(M, -0.17), -4, -5) + ovale(136, 156, 5, 4, O) + ovale(164, 156, 5, 4, O) + ovale(106, 170, 9, 6, "#f0988a", ' opacity=".5"') + ovale(194, 170, 9, 6, "#f0988a", ' opacity=".5"'),
        bouche: { k: 0.8, y: 181 },
        sourcil: { c: O, l: 7 }, lunettes: LUNETTES.carrees("#7d8492", 8),
        pull: "#2d4f8a", col: COLS.roule(), patte: ["sabot", P, O], jambe: F, pied: O,
        // son tic : elle sort sa longue langue violette et se lèche le nez
        tic: async k => {
          const plus = k.$("tete-plus");
          plus.innerHTML = '<path d="M150 184 Q196 204 165 158" pathLength="1" fill="none" stroke="#6b3f8a" stroke-width="11" stroke-linecap="round" stroke-dasharray="0 1"/>';
          const l = plus.firstChild;
          await k.expression("attendri", 200);
          k.ouvrir(true);
          await k.anim(420, t => l.setAttribute("stroke-dasharray", k.n1(t * 100) / 100 + " 1"));
          for (let i = 0; i < 2; i++) { await k.anim(130, t => l.setAttribute("d", "M150 184 Q" + k.n1(196 - 10 * t) + " 204 " + k.n1(165 - 8 * t) + " 158")); await k.anim(130, t => l.setAttribute("d", "M150 184 Q" + k.n1(186 + 10 * t) + " 204 " + k.n1(157 + 8 * t) + " 158")); }
          await k.anim(300, t => l.setAttribute("stroke-dasharray", k.n1((1 - t) * 100) / 100 + " 1"));
          plus.innerHTML = "";
          k.ouvrir(false);
          await k.expression("fier", 250);
          await k.pause(600);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Coco : singe brun, visage beige en cœur, oreilles rondes, lunettes rondes rouges
    singe: (() => {
      const P = "#6b4226", F = "#55331c", C = "#f0cda8";
      return {
        nom: "Coco", cadre: "5 -14 283 311", poil: P, fonce: F, sombre: "#2a1a10", paupiere: C,
        oreille: oreilles(ov(48, 118, 32, 33), P, ov(51, 119, 19, 20), "#e8b490"), pivot: [72, 120],
        meche: meche(P, "M122 58 C112 40 120 20 142 8 C138 20 141 27 147 30 C152 16 164 8 182 9 C172 17 170 25 172 32 C178 29 186 30 192 35 C186 42 182 50 178 62 Z"),
        tete: tete(TETES.duvet, P, forme("M150 94 C140 70 98 64 78 94 C62 122 74 146 82 160 C92 190 122 202 150 202 C178 202 208 190 218 160 C226 146 238 122 222 94 C202 64 160 70 150 94Z", C)),
        museau: rond(143, 150, 3.4, "#3a2010") + rond(157, 150, 3.4, "#3a2010") + joues("#ee9484", 160),
        bouche: { k: 0.9, y: 179 },
        sourcil: { c: "#2a1a10", l: 7, y: 76 }, lunettes: LUNETTES.rondes("#b8323a", 6, 30),
        pull: "#c8692e", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : il se gratte la tête, perplexe… puis il a une idée
        tic: async k => {
          k.devant("d", true);
          await Promise.all([k.bras("d", 158, 88, 300), k.expression("perplexe", 300)]);
          for (let i = 0; i < 5; i++) { await k.bras("d", 166, 92, 90); await k.bras("d", 154, 88, 90); }
          await k.pause(250);
          await Promise.all([k.expression("idee", 220), k.bras("d", 175, 96, 220)]);
          k.pousser(140);
          await k.pause(800);
          await Promise.all([k.bras("d", k.REPOS[0], k.REPOS[1], 300), k.expression("neutre", 300)]);
          k.devant("d", false);
        }
      };
    })(),    // Mimi : souris grise, grandes oreilles rondes roses, moustaches, petites lunettes dorées
    souris: (() => {
      const P = "#b0b4bc", F = "#979ba4", C = "#f0f1f4";
      return {
        nom: "Mimi", cadre: "-3 -29 296 326", poil: P, fonce: F, sombre: "#3a3438",
        oreille: oreilles(ov(62, 54, 47, 46), P, ov(65, 58, 32, 31), "#f2b3bd"), pivot: [96, 84],
        meche: meche(P, "M126 56 C122 41 130 30 142 25 C141 32 143 36 148 38 C152 28 161 23 173 25 C166 31 165 37 168 42 L176 60 Z"),
        tete: tete(TETES.fine, P),
        museau: museau("double", C) + vol("nez", ov(150, 150, 10, 8.5), "#e87f92", "#c9607a", -2, -2, ovale(146, 147, 3.5, 2, "#fff", ' opacity=".5"')) + joues("#f2a3ad") +
          ligne("M112 163 L76 156 M112 171 L77 175 M188 163 L224 156 M188 171 L223 175", "#6a6e78", 2.4),
        bouche: { k: 0.62, y: 175 },
        bouches: { sourire: '<rect x="141" y="172" width="18" height="15" rx="4" fill="#fff" stroke="#c9ccd4" stroke-width="2"/><path d="M150 172 V186" stroke="#c9ccd4" stroke-width="2"/>' + ligne("M131 168 Q150 180 169 168", "#3a2416", 5) },
        sourcil: { c: "#6a6e78", l: 6 }, lunettes: LUNETTES.rondes(OR, 5, 29),
        pull: "#3a8a6a", col: COLS.echarpe("#e0a92e"), patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
        // son tic : elle sursaute, se cache les yeux derrière ses pattes, regarde entre ses doigts, puis rit
        tic: async k => {
          k.pousser(220);
          await k.expression("choque", 140);
          k.devant("g", true);
          k.devant("d", true);
          await Promise.all([k.bras("g", -168, 77, 220), k.bras("d", -168, 77, 220), k.expression("gene", 220)]);
          await k.pause(700);
          await Promise.all([k.bras("d", -150, 64, 200), k.expression("inquiet", 200)]);
          await k.pause(600);
          await Promise.all([k.bras("g", k.REPOS[0], k.REPOS[1], 280), k.bras("d", k.REPOS[0], k.REPOS[1], 280), k.expression("rigole", 280)]);
          k.devant("g", false);
          k.devant("d", false);
          await k.pause(700);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Piquant : hérisson, visage beige, couronne de piquants bruns, lunettes rondes noires
    herisson: (() => {
      const P = "#ecd4ae", F = "#cfb48a", E1 = "#6b4a2e", E2 = "#8f6843";
      return {
        nom: "Piquant", cadre: "0 -26 294 323", poil: P, fonce: F, sombre: "#4a3020",
        derriere: vol("piq1", herisse(150, 118, 106, 98, 22, 0.24, 0.1), E1, nuance(E1, -0.25), -5, -5) + vol("piq2", herisse(150, 120, 96, 88, 20, 0.2, 0.5), E2, nuance(E2, -0.2), -4, -4),
        oreille: oreilles(ov(76, 68, 20, 19), E1, ov(78, 70, 11, 11), "#e8a99a"), pivot: [88, 82],
        tete: tete("M150 44 C200 44 232 74 238 116 C242 158 208 205 150 205 C92 205 58 158 62 116 C68 74 100 44 150 44Z", P),
        dessus: vol("frange", "M84 78 C100 44 126 32 150 32 C174 32 200 44 216 78 L198 70 L196 86 L180 70 L172 88 L160 70 L150 90 L140 70 L128 88 L120 70 L104 86 L102 70 Z", E1, nuance(E1, -0.25), -3, -4, ligne("M120 50 L128 66 M150 44 V66 M180 50 L172 66", E2, 4)),
        museau: museau("rond", "#fbeed6") + vol("nez", ov(150, 149, 13, 11), "#2e1f16", "#180e08", -2, -3, ovale(145, 145, 4.5, 2.6, "#fff", ' opacity=".4"')) + joues("#f0988a", 160),
        bouche: { k: 0.7, y: 178 },
        sourcil: { c: "#4a3020", l: 6, y: 78 }, lunettes: LUNETTES.rondes("#1d1d22", 7, 29),
        pull: "#2d6f8a", col: COLS.echarpe("#c8692e"), patte: ["ronde", P, "#e8a99a"], jambe: F, pied: P,
        // son tic : il se met en boule, piquants hérissés, puis se déroule, tout content
        tic: async k => {
          const der = k.$("derriere");
          const boule = u => { der.setAttribute("transform", "translate(150 126) scale(" + k.n1(100 + 20 * u) / 100 + ") translate(-150 -126)"); k.E.sy = 1 - 0.1 * u; k.E.sx = 1 + 0.06 * u; k.poserVisage(); };
          await k.expression("plisse", 150);
          await k.anim(260, boule);
          k.pousser(180);
          await k.pause(800);
          await k.anim(300, t => boule(1 - t));
          der.removeAttribute("transform");
          await k.expression("fier", 250);
          await k.pause(600);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Lou : loup gris, oreilles pointues, bas du visage clair, lunettes bleu ciel
    loup: (() => {
      const P = "#6e7480", F = "#5a606c", C = "#eceef2";
      return {
        nom: "Lou", cadre: "12 -19 287 316", poil: P, fonce: F, sombre: "#22262e",
        oreille: oreilles("M56 110 C48 70 50 30 62 8 Q69 0 79 9 C102 28 124 50 138 68 Z", P, "M72 100 C66 70 68 44 75 28 C93 46 108 60 120 76 Z", "#3e434e", TOUFFE("#c5c9d2")), pivot: [94, 66],
        meche: meche(P, "M120 60 C114 42 122 25 140 15 C137 24 139 30 145 33 C149 20 160 11 176 11 C168 19 167 26 169 33 C175 29 183 29 190 33 C185 41 182 50 180 62 Z"),
        tete: tete(TETES.loup, P, deux(forme("M150 128 C136 112 132 100 138 86 C120 72 90 78 80 96 C62 118 44 128 30 140 V210 H150Z", C)) + forme("M150 60 C144 80 144 104 150 128 C156 104 156 80 150 60Z", "#4b505c")),
        museau: museau("poil", "#ffffff") + grosNez("#22262e"),
        bouche: { k: 0.8, y: 177 },
        sourcil: { c: "#3e434e", l: 7 }, lunettes: LUNETTES.carrees("#3f86b3", 9), iris: "#6fb3d6",
        pull: "#a8323a", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : il hurle à la lune, tête en arrière (une petite lune dorée apparaît)
        tic: async k => {
          const plus = k.$("tete-plus");
          plus.innerHTML = '<g class="lune" opacity="0"><circle cx="234" cy="52" r="17" fill="' + OR + '"/><circle cx="243" cy="46" r="15" fill="#1b1e26"/></g>' +
            '<path class="onde" d="M168 168 Q180 156 176 140 M178 176 Q194 158 188 136" fill="none" stroke="#e6e8ed" stroke-width="3.5" stroke-linecap="round" opacity="0"/>';
          const lune = plus.querySelector(".lune"), onde = plus.querySelector(".onde");
          await Promise.all([k.expression("hurle", 320), k.anim(320, t => lune.setAttribute("opacity", k.n1(t * 100) / 100))]);
          await k.anim(1200, t => onde.setAttribute("opacity", k.n1(Math.abs(Math.sin(t * Math.PI * 3)) * 100) / 100));
          await Promise.all([k.expression("fier", 280), k.anim(280, t => lune.setAttribute("opacity", k.n1((1 - t) * 100) / 100))]);
          plus.innerHTML = "";
          await k.pause(500);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Filou : raton laveur gris, masque noir autour des yeux, front et museau blancs, lunettes rondes dorées
    raton: (() => {
      const P = "#8a8f99", F = "#737882", W = "#f4f4f6", K = "#2e3038";
      return {
        nom: "Filou", cadre: "17 -7 276 304", poil: P, fonce: F, sombre: "#8f95a3", cerne: K, paupiere: K,
        oreille: oreilles("M58 104 C48 68 54 38 66 26 Q76 18 88 28 C108 44 122 58 132 72 Z", P, "M72 94 C66 70 70 50 78 42 C92 54 106 66 116 78 Z", W, forme("M76 100 L80 74 L88 84 L94 68 L104 90Z", "#a9aeb8")), pivot: [92, 72],
        meche: meche(P),
        tete: tete(TETES.loup, P, forme("M150 104 C140 84 118 68 88 74 C68 80 50 104 32 128 V208 H268 V128 C250 104 232 80 212 74 C182 68 160 84 150 104Z", W) +
          deux(forme("M141 108 C130 92 108 86 90 92 C72 102 56 126 34 142 C46 158 66 166 86 164 C112 160 136 142 141 108Z", K)) + forme("M150 44 C143 62 143 84 150 106 C157 84 157 62 150 44Z", K)),
        museau: museau("rond", W) + petitNez(K),
        bouche: { k: 0.8, y: 178 },
        sourcil: { c: K, l: 7, y: 72 }, lunettes: LUNETTES.rondes(OR, 5, 30),
        pull: "#c8862e", motif: MOTIFS.poche, lisere: "#fff3df", col: COLS.capuche("#3b4a6b", "#fff3df"), patte: ["ronde", "#4a4c55", "#8b8f9c"], jambe: F, pied: "#4a4c55",
        // son tic : il se frotte les pattes, l'air malin, comme s'il préparait un coup
        tic: async k => {
          k.devant("g", true);
          k.devant("d", true);
          await Promise.all([k.bras("g", -65, 44, 260), k.bras("d", -65, 44, 260), k.expression("malicieux", 260)]);
          for (let i = 0; i < 6; i++) {
            const c = i % 2;
            await Promise.all([k.bras("g", c ? -58 : -66, c ? 40 : 45, 110), k.bras("d", c ? -66 : -58, c ? 45 : 40, 110)]);
          }
          await k.expression("clinDoeil", 200);
          await k.pause(500);
          await Promise.all([k.bras("g", k.REPOS[0], k.REPOS[1], 280), k.bras("d", k.REPOS[0], k.REPOS[1], 280), k.expression("neutre", 300)]);
          k.devant("g", false);
          k.devant("d", false);
        }
      };
    })(),
    // Flocon : mouton, laine blanche bouclée, visage beige, oreilles de côté, lunettes rondes brunes
    mouton: (() => {
      const P = "#ecd9c2", F = "#d4bfa4", L = "#fbf8f1", L2 = "#e2d9c9";
      return {
        nom: "Flocon", cadre: "2 -20 288 317", poil: P, fonce: F, sombre: "#4a3a2a",
        derriere: vol("laine1", boucle(150, 116, 106, 96, 13, 0.2), L, L2, -7, -8),
        oreille: oreilles("M84 104 C52 84 26 90 14 108 C24 130 58 134 86 124 Z", P, "M78 108 C56 98 38 100 28 109 C40 122 60 122 78 117 Z", "#f0b0a6"), pivot: [78, 112],
        tete: tete("M150 52 C196 52 226 80 231 118 C236 160 204 204 150 204 C96 204 64 160 69 118 C74 80 104 52 150 52Z", P),
        dessus: vol("laine2", boucle(150, 56, 60, 28, 10, 0.3), L, L2, -5, -6),
        museau: museau("rond", "#fbefdf") + petitNez("#6b4a3a") + joues("#f0988a", 160),
        bouche: { k: 0.72, y: 177 },
        sourcil: { c: "#8a5a2a", l: 6, y: 84 }, lunettes: LUNETTES.rondes("#8a5a2a", 6, 29),
        pull: "#3a5a9c", motif: MOTIFS.gilet, col: COLS.chemise("#fff6e6"), patte: ["sabot", P, "#4a3a2a"], jambe: F, pied: "#4a3a2a",
        // son tic : un grand « bêê » qui tremble, et sa laine qui bouffe
        tic: async k => {
          const der = k.$("derriere"), des = k.$("dessus");
          const bouffe = e => { const t = "translate(150 110) scale(" + k.n1(e * 100) / 100 + ") translate(-150 -110)"; der.setAttribute("transform", t); des.setAttribute("transform", t); };
          await k.expression("bele", 220);
          k.ouvrir(false);
          await k.anim(900, t => { k.E.tete = 4 + Math.sin(t * Math.PI * 14) * 3; k.poserTete(); bouffe(1 + 0.08 * Math.sin(t * Math.PI)); });
          der.removeAttribute("transform");
          des.removeAttribute("transform");
          k.pousser(120);
          await k.expression("attendri", 250);
          await k.pause(600);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Rosie : cochonne rose, grand groin, oreilles pointues, lunettes rondes bleues
    cochon: (() => {
      const P = "#f2a7b5", F = "#e18fa0", N = "#9a4a5c";
      return {
        nom: "Rosie", cadre: "18 -5 275 302", poil: P, fonce: F, sombre: "#7a3a4a",
        oreille: oreilles("M62 100 C44 70 40 42 50 22 Q56 14 66 20 C96 30 120 48 134 68 Z", P, "M72 88 C60 66 58 48 64 38 C86 46 104 58 116 72 Z", "#e07f96"), pivot: [92, 72],
        meche: meche("#e88a9c", "M136 56 C130 42 134 30 146 24 C145 31 148 35 152 36 C156 28 164 25 174 27 C168 33 167 41 169 48 L170 58 Z"),
        tete: tete(TETES.lisse, P),
        museau: joues("#e8708a", 160),
        nez: vol("groin", "M150 134 C170 134 184 144 184 158 C184 173 170 181 150 181 C130 181 116 173 116 158 C116 144 130 134 150 134Z", "#ec8fa2", "#cc6b82", -3, -4, ovale(139, 158, 5.5, 8.5, N) + ovale(161, 158, 5.5, 8.5, N) + ovale(133, 143, 9, 3.4, "#fff", ' opacity=".35" transform="rotate(-20 133 143)"')),
        bouche: { k: 0.72, y: 190 },
        sourcil: { c: "#c0607a", l: 7 }, lunettes: LUNETTES.rondes("#2a5a9a", 6, 30),
        pull: "#2a9a9a", motif: MOTIFS.salopette("#2f4f86"), sansOurlet: true, patte: ["sabot", P, "#c96f86"], jambe: "#2f4f86", pied: "#c96f86",
        // son tic : elle renifle (le groin frétille), puis éclate de rire
        tic: async k => {
          const nez = k.$("nez");
          await k.expression("attendri", 200);
          for (let i = 0; i < 6; i++) {
            const aller = i % 2 === 0;
            await k.anim(80, t => { const u = aller ? t : 1 - t; nez.setAttribute("transform", "translate(0 " + k.n1(-4 * u) + ") translate(150 157) scale(" + k.n1(100 + 8 * u) / 100 + ") translate(-150 -157)"); });
          }
          nez.removeAttribute("transform");
          k.pousser(150);
          await k.expression("rigole", 250);
          await k.pause(1100);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Praline : vache blanche à taches noires, petites cornes, grand museau rose, lunettes rouges, clochette
    vache: (() => {
      const P = "#f6f4f0", F = "#dcd8d0", T = "#34333a", R = "#f4b6bf";
      return {
        nom: "Praline", cadre: "1 -23 291 320", poil: P, fonce: F, sombre: "#4a2a30", oeilTache: { paupiere: T, sombre: "#a5a2ad" },
        derriere: deux(vol("corne", "M108 66 C84 58 74 34 84 8 C94 28 108 40 126 48 Z", "#ecdfc0", "#c4b088", -3, -4)),
        oreille: oreilles("M88 102 C54 74 30 76 14 90 C22 116 54 130 90 120 Z", P, "M80 104 C58 88 42 88 30 95 C42 110 60 116 80 113 Z", R), pivot: [82, 102],
        meche: meche(T, "M122 60 C114 42 122 26 140 17 C137 25 139 30 145 33 C149 21 160 13 176 14 C168 21 167 28 169 34 C175 30 183 31 189 35 C184 43 182 52 180 62 Z"),
        tete: tete(TETES.fine, P, forme("M166 60 C188 42 226 52 246 84 C254 112 238 146 206 150 C178 152 160 132 158 106 C156 88 158 72 166 60Z", T) + forme("M48 128 C66 126 82 138 82 156 C80 172 66 178 52 174Z", T)),
        museau: vol("museau", "M150 140 C184 140 206 156 206 176 C206 196 182 206 150 206 C118 206 94 196 94 176 C94 156 116 140 150 140Z", R, nuance(R, -0.18), -4, -5) + ovale(131, 163, 7, 5, "#c46a7e") + ovale(169, 163, 7, 5, "#c46a7e"),
        bouche: { k: 0.66, y: 187 },
        sourcil: { c: "#5a4a40", l: 7 }, lunettes: LUNETTES.carrees("#c8323f", 9),
        pull: "#5b3f8c",
        col: S => COLS.rond()(S) + ligne("M104 194 Q150 232 196 194", "#c8483a", 8) + '<g data-p="cloche">' + vol("cloche", "M135 232 Q135 211 150 211 Q165 211 165 232 L171 239 H129 Z", OR, nuance(OR, -0.28), -4, -2) + rond(150, 241, 5, "#a8792f") + "</g>",
        patte: ["sabot", P, "#5a5560"], jambe: F, pied: "#5a5560",
        // son tic : elle rumine tranquillement, puis fait sonner sa clochette
        tic: async k => {
          const b = k.$("bouche"), cl = k.$("cloche");
          await k.expression("rumine", 300);
          for (let i = 0; i < 6; i++) { const c = i % 2 ? 1 : -1; await k.anim(170, t => b.setAttribute("transform", "translate(" + k.n1(c * 5 * Math.sin(t * Math.PI)) + " 0)")); }
          b.removeAttribute("transform");
          await k.expression("ravi", 200);
          await k.anim(1000, t => cl.setAttribute("transform", "rotate(" + k.n1(Math.sin(t * Math.PI * 6) * 22 * (1 - t)) + " 150 208)"));
          cl.removeAttribute("transform");
          await k.pause(300);
          await k.expression("neutre", 300);
        }
      };
    })(),    // Noisette : écureuil roux, joues crème, oreilles à pinceaux, dents de devant, grande queue, lunettes bleu canard
    ecureuil: (() => {
      const P = "#c8662e", F = "#a9521f", C = "#fae5cb", T = "#8a3a14";
      return {
        nom: "Noisette", cadre: "15 -21 289 318", poil: P, fonce: F, sombre: "#3a1a0a",
        dos: '<g data-p="queue">' + vol("queue", "M196 306 C250 312 284 276 284 224 C284 188 272 158 246 146 C222 138 204 154 208 176 C212 194 230 196 232 212 C234 240 220 258 196 268 Z", P, nuance(P, -0.26), -6, -4, ligne("M212 292 C250 286 266 254 264 218 C262 190 252 172 234 164", "#e8995c", 11)) + "</g>",
        oreille: oreilles("M60 106 C52 70 58 44 68 34 L58 6 L74 20 L82 2 L90 34 C110 50 124 62 134 74 Z", P, "M74 96 C68 72 72 54 78 46 C94 58 108 68 118 80 Z", "#f4cfa2", TOUFFE(C)), pivot: [92, 72],
        meche: meche(P),
        tete: tete(TETES.duvet, P, deux(forme("M150 140 C130 132 98 144 76 142 C66 148 58 158 54 168 C74 204 110 212 150 212Z", C))),
        museau: joues("#f0906a", 158),
        nez: museau("double", "#fffaf0") + petitNez("#3a1a0a"),
        bouche: { k: 0.7, y: 176 },
        bouches: { sourire: '<rect x="140" y="172" width="20" height="17" rx="4" fill="#fff" stroke="#d8c8b4" stroke-width="2"/><path d="M150 172 V188" stroke="#d8c8b4" stroke-width="2"/>' + ligne("M132 168 Q150 180 168 168", "#3a2416", 5) },
        sourcil: { c: T, l: 7 }, lunettes: LUNETTES.chat("#1f6f8b", 7),
        pull: "#2f5d3a", col: COLS.echarpe("#e0a92e"), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : elle sort une noisette, la fourre dans sa joue (la joue gonfle) et remue la queue
        tic: async k => {
          const tenu = k.$("tenu"), nez = k.$("nez"), queue = k.$("queue");
          k.devant("d", true);
          await Promise.all([k.bras("d", -98, 21, 320), k.expression("ravi", 300)]);
          const noisette = (x, y) => '<g transform="translate(' + x + " " + y + ')">' + ovale(0, 2, 9, 10, "#9a5a24") + forme("M-10 -2 Q0 -12 10 -2 Q0 -6 -10 -2 Z", "#5e3412") + "</g>";
          tenu.innerHTML = noisette(176, 186);
          await k.pause(300);
          await k.anim(220, t => { tenu.innerHTML = noisette(k.n1(176 - 20 * t), k.n1(186 - 14 * t)); });
          tenu.innerHTML = "";
          k.ouvrir(true); await k.pause(90); k.ouvrir(false);
          await k.anim(180, t => nez.setAttribute("transform", "translate(170 168) scale(" + k.n1(100 + 18 * t) / 100 + ") translate(-170 -168)"));
          await Promise.all([k.bras("d", k.REPOS[0], k.REPOS[1], 280), k.expression("fier", 280)]);
          k.devant("d", false);
          await k.anim(900, t => queue.setAttribute("transform", "rotate(" + k.n1(Math.sin(t * Math.PI * 4) * 9) + " 204 288)"));
          queue.removeAttribute("transform");
          await k.anim(250, t => nez.setAttribute("transform", "translate(170 168) scale(" + k.n1(118 - 18 * t) / 100 + ") translate(-170 -168)"));
          nez.removeAttribute("transform");
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Piou : poussin jaune, houppette, petit bec, lunettes rondes bleu canard
    poussin: (() => {
      const P = "#f6d04a", F = "#e0b030";
      return {
        nom: "Piou", cadre: "17 -23 291 320", poil: P, fonce: F, sombre: "#5a4410",
        meche: meche(P, "M128 58 C112 44 108 28 114 14 C122 26 130 32 138 34 C134 20 140 8 152 0 C152 14 156 24 162 30 C168 20 178 16 190 18 C182 26 178 40 176 58 Z"),
        tete: tete(TETES.duvet, P),
        museau: joues("#f0884a", 158),
        bec: bec("#ec8f32", "#c27a1f", "#5a2a14"),
        sourcil: { c: "#b98a1c", l: 6 }, lunettes: LUNETTES.rondes("#2a9a9a", 6, 30),
        pull: "#3a6ea5", col: COLS.chemise("#fff6e6", noeud("#c8483a")), patte: ["aile", P, "#fdeb9c"], jambe: "#d18a2c", pied: "#e9a23b",
        // son tic : deux petits sauts « piou piou », ailes qui battent, des notes qui s'envolent
        tic: async k => {
          const plus = k.$("tete-plus"), corps = k.svg.querySelector(".corps");
          plus.innerHTML = '<g class="note" opacity="0"><ellipse rx="6.5" ry="5" transform="rotate(-20)" fill="' + OR + '"/><path d="M5.5 -2 V-24 Q14 -20 15 -12" fill="none" stroke="' + OR + '" stroke-width="3" stroke-linecap="round"/></g>' + '<g class="note" opacity="0"><ellipse rx="6.5" ry="5" transform="rotate(-20)" fill="' + OR + '"/><path d="M5.5 -2 V-24 Q14 -20 15 -12" fill="none" stroke="' + OR + '" stroke-width="3" stroke-linecap="round"/></g>';
          const notes = plus.querySelectorAll(".note");
          for (let i = 0; i < 2; i++) {
            corps.classList.remove("respire", "saute"); void corps.getBoundingClientRect(); corps.classList.add("saute");
            k.ouvrir(true);
            await Promise.all([
              k.expression("ravi", 120), k.bras("g", 70, 58, 150), k.bras("d", 70, 58, 150),
              k.anim(650, t => { const n = notes[i]; n.setAttribute("opacity", k.n1((t < 0.7 ? 1 : (1 - t) / 0.3) * 100) / 100); n.setAttribute("transform", "translate(" + k.n1(212 + i * 22 + 18 * t) + " " + k.n1(110 - 70 * t) + ")"); })
            ]);
            k.ouvrir(false);
            await Promise.all([k.bras("g", 40, 58, 150), k.bras("d", 40, 58, 150)]);
          }
          corps.classList.remove("saute"); corps.classList.add("respire");
          plus.innerHTML = "";
          await Promise.all([k.bras("g", k.REPOS[0], k.REPOS[1], 260), k.bras("d", k.REPOS[0], k.REPOS[1], 260), k.expression("neutre", 300)]);
        }
      };
    })(),
    // Pelote : alpaga crème, grosse frange de laine, longues oreilles, lunettes dorées brunes
    alpaga: (() => {
      const P = "#f3e6d2", F = "#e0cdb2", L = "#fffaf0", L2 = "#e6d6bc";
      return {
        nom: "Pelote", cadre: "9 -32 299 329", poil: P, fonce: F, sombre: "#4a3a2a",
        oreille: oreilles("M88 84 C64 42 62 8 76 -8 C98 4 118 34 124 72 Z", P, "M96 76 C78 44 76 20 82 8 C98 22 110 44 114 70 Z", "#e0a894"), pivot: [104, 66],
        derriere: vol("laine1", boucle(150, 126, 100, 82, 14, 0.2), L, L2, -6, -7),
        tete: tete("M150 50 C196 50 226 80 230 118 C234 160 204 205 150 205 C96 205 66 160 70 118 C74 80 104 50 150 50Z", P),
        dessus: vol("laine2", "M98 74 A17 17 0 0 1 96 46 A20 20 0 0 1 122 26 A22 22 0 0 1 156 18 A21 21 0 0 1 186 32 A18 18 0 0 1 205 52 A16 16 0 0 1 200 76 A15 15 0 0 1 178 82 A16 16 0 0 1 152 84 A17 17 0 0 1 124 82 A15 15 0 0 1 98 74Z", L, L2, -5, -6),
        museau: museau("rond", "#fffaf0") + petitNez("#6b4a3a") + joues("#f0988a", 160),
        bouche: { k: 0.7, y: 178 },
        sourcil: { c: "#a07a4a", l: 6, y: 88 }, lunettes: LUNETTES.rondes("#b9803a", 6, 29),
        pull: "#c45a7a", motif: MOTIFS.zigzag, col: COLS.roule(), patte: ["sabot", P, "#7a5a3e"], jambe: F, pied: "#7a5a3e",
        // son tic : elle souffle sur sa frange, qui se soulève et retombe
        tic: async k => {
          const des = k.$("dessus");
          await k.expression("souffle", 220);
          await k.anim(260, t => des.setAttribute("transform", "translate(0 " + k.n1(-12 * t) + ") translate(150 60) scale(" + k.n1(100 + 6 * t) / 100 + ") translate(-150 -60)"));
          k.pousser(90);
          await k.pause(250);
          await k.anim(420, t => des.setAttribute("transform", "translate(0 " + k.n1(-12 * (1 - t) + Math.sin(t * Math.PI * 3) * 3 * (1 - t)) + ")"));
          des.removeAttribute("transform");
          await k.expression("fier", 250);
          await k.pause(500);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Zen : paresseux, visage clair, bandes foncées autour des yeux, gros nez, lunettes beige
    paresseux: (() => {
      const P = "#a88660", F = "#8f6f4c", C = "#f0deba", B = "#7d5c3a";
      return {
        nom: "Zen", cadre: "15 -21 289 318", poil: P, fonce: F, sombre: "#4a3018", cerne: "#4a3018", paupiere: B,
        meche: meche(P, "M124 58 C112 42 108 28 112 14 C122 28 132 32 142 32 C138 20 144 8 156 2 C154 14 158 24 164 30 C172 22 182 20 194 24 C184 32 180 44 178 60 Z"),
        tete: tete(TETES.duvet, P, forme("M150 76 C182 62 220 76 226 112 C232 160 196 198 150 198 C104 198 68 160 74 112 C80 76 118 62 150 76Z", C) +
          deux(forme("M138 110 C134 92 108 86 90 98 C74 110 62 134 54 158 C70 162 88 154 104 146 C126 142 142 130 138 110Z", B)) + ligne("M120 46 L126 58 M150 42 V56 M180 46 L174 58", nuance(P, -0.24), 5)),
        museau: vol("nez", "M150 142 C162 142 169 147 168 154 C166 162 158 165 150 165 C142 165 134 162 132 154 C131 147 138 142 150 142Z", "#4a3220", "#2a1a0e", -2, -3, ovale(144, 149, 5, 2.4, "#fff", ' opacity=".35"')) + joues("#ee9484", 172),
        bouche: { k: 0.85, y: 179 },
        sourcil: { c: "#5a3e24", l: 6, y: 78 }, lunettes: LUNETTES.rondes("#c79a4a", 6, 30),
        pull: "#6b7a2e", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : il fait coucou… au ralenti
        tic: async k => {
          await Promise.all([k.bras("d", 140, 78, 1500), k.expression("attendri", 1500)]);
          await k.bras("d", 118, 78, 1100);
          await k.bras("d", 140, 78, 1100);
          await Promise.all([k.bras("d", k.REPOS[0], k.REPOS[1], 1500), k.expression("neutre", 1500)]);
        }
      };
    })(),
    // Ondine : loutre brune, bas du visage crème, petites oreilles rondes, moustaches, lunettes bleues
    loutre: (() => {
      const P = "#8b5e3c", F = "#6e4a2e", C = "#f3e1c6";
      return {
        nom: "Ondine", cadre: "24 3 267 294", poil: P, fonce: F, sombre: "#22140a",
        oreille: oreilles(ov(66, 74, 20, 19), P, ov(68, 76, 11, 10), "#c98f6a"), pivot: [86, 88],
        meche: meche(P, "M124 58 C120 43 127 31 140 26 C138 32 140 36 145 38 C150 28 160 23 172 25 C165 31 164 36 166 41 L176 60 Z"),
        tete: tete(TETES.lisse, P, forme("M40 138 C68 116 118 118 150 138 C182 118 232 116 260 138 V214 H40Z", C)),
        museau: museau("double", "#fffaf0") + grosNez("#3a2418") + joues("#ee9484", 162) + ligne("M112 163 L78 156 M112 171 L79 175 M188 163 L222 156 M188 171 L221 175", "#8a6a4a", 2.4),
        bouche: { k: 0.62, y: 177 },
        sourcil: { c: "#4a2c18", l: 7 }, lunettes: LUNETTES.rondes("#3a6ea5", 6, 30),
        pull: "#2f6f86", motif: MOTIFS.rayures, col: COLS.bandana("#c8483a"), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : elle sort un galet et le fait sauter d'une patte à l'autre
        tic: async k => {
          const tenu = k.$("tenu");
          k.devant("g", true);
          k.devant("d", true);
          await Promise.all([k.bras("g", -40, 40, 280), k.bras("d", -40, 40, 280), k.expression("ravi", 280)]);
          const galet = (x, y, r) => '<g transform="translate(' + k.n1(x) + " " + k.n1(y) + ") rotate(" + k.n1(r) + ')">' + ovale(0, 0, 11, 8, "#9aa3ad") + ovale(-3, -3, 4, 2, "#c9d0d8") + "</g>";
          const G = [126, 214], D = [174, 214];
          for (let i = 0; i < 4; i++) {
            const [a, b] = i % 2 ? [D, G] : [G, D];
            await k.anim(330, t => { tenu.innerHTML = galet(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 70, t * 360); k.E.px = ((a[0] + (b[0] - a[0]) * t) - 150) / 6; k.E.py = -Math.sin(t * Math.PI) * 6; k.poserVisage(); });
          }
          tenu.innerHTML = "";
          await Promise.all([k.bras("g", k.REPOS[0], k.REPOS[1], 280), k.bras("d", k.REPOS[0], k.REPOS[1], 280), k.expression("fier", 280)]);
          k.devant("g", false);
          k.devant("d", false);
          await k.pause(500);
          await k.expression("neutre", 300);
        }
      };
    })(),
    // Pistache : petit dragon rouge, crête jaune, cornes bleues, museau corail, petites ailes, sans lunettes (comme avant)
    dragon: (() => {
      const P = "#e2513a", F = "#c43e2a", C = "#ffc08a", J = "#f4b73a", B = "#3a8ad6";
      return {
        nom: "Pistache", cadre: "0 -26 294 323", poil: P, fonce: F, sombre: "#5a1a10",
        dos: deux(vol("aile", "M104 236 C76 214 58 196 26 160 C22 184 20 200 8 214 C24 212 32 218 36 234 C48 226 58 230 66 246 C78 236 90 238 104 256 Z", B, nuance(B, -0.28), -4, -4, ligne("M100 240 C74 220 52 196 26 162 M84 226 L38 232 M92 234 L66 244", nuance(B, -0.34), 3.5))),
        derriere: deux(vol("corne", "M104 74 C76 62 66 36 78 4 C86 26 102 42 126 50 Z", J, nuance(J, -0.26), -3, -4, ligne("M74 34 L92 28 M80 50 L102 42", nuance(J, -0.3), 3))) +
          vol("crete", "M120 58 L122 24 Q130 28 136 36 L144 6 Q154 16 160 34 L176 20 Q180 38 180 58Z", B, nuance(B, -0.28), -4, -3),
        oreille: oreilles("M76 108 C52 90 34 84 14 86 C22 96 26 104 24 112 C32 112 40 118 42 128 C52 126 64 130 76 132 Z", B, "M72 112 C58 102 46 96 34 95 C44 108 56 118 72 122 Z", "#8fc4f0"), pivot: [62, 120],
        tete: tete(TETES.lisse, P, ligne("M136 60 q7 7 14 0 M150 60 q7 7 14 0 M143 71 q7 7 14 0 M72 138 q6 6 12 0 M66 150 q6 6 12 0 M216 138 q6 6 12 0 M222 150 q6 6 12 0", nuance(P, -0.24), 3.5)),
        museau: vol("museau", "M150 134 C180 134 202 150 202 172 C202 192 178 202 150 202 C122 202 98 192 98 172 C98 150 120 134 150 134Z", C, nuance(C, -0.18), -4, -5) + ovale(136, 153, 5, 3.4, "#8e2416") + ovale(164, 153, 5, 3.4, "#8e2416"),
        bouche: { k: 0.85, y: 178 },
        bouches: { sourire: forme("M135 172 L141 183 L146 175 Z", "#fff") + forme("M165 172 L159 183 L154 175 Z", "#fff") + ligne("M131 168 Q150 182 169 168", "#3a2416", 5) },
        sourcil: { c: "#8e2416", l: 7 }, lunettes: "", iris: "#f0a832",
        pull: "#6a4a9a", motif: MOTIFS.poche, col: COLS.capuche(), patte: ["ronde", P, C], jambe: F, pied: P,
        // son tic : il éternue… et une petite flamme jaillit de sa bouche, puis un nuage de fumée monte ; il est tout gêné
        tic: async k => {
          const plus = k.$("tete-plus");
          await k.expression("alerte", 160);
          await k.pause(250);
          await k.expression("eternue", 260);
          const pts = Array.from({ length: 10 }, (_, i) => { const a = (i * 36 * Math.PI) / 180, r = i % 2 ? 22 : 46; return k.n1(150 + r * Math.cos(a)) + " " + k.n1(190 + r * Math.sin(a) * 0.8); }).join(" L");
          plus.innerHTML = '<g class="flamme">' + forme("M" + pts + " Z", "#f4b73a") + ovale(150, 190, 20, 15, "#fff1c0") + "</g>" +
            '<g class="fumee" opacity="0">' + rond(126, 186, 16, "#9aa0a8") + rond(150, 178, 20, "#b0b4bc") + rond(174, 186, 16, "#9aa0a8") + "</g>";
          const fl = plus.querySelector(".flamme"), fu = plus.querySelector(".fumee");
          k.pousser(-200);
          await k.anim(240, t => fl.setAttribute("transform", "translate(150 190) scale(" + k.n1(30 + 90 * t) / 100 + ") translate(-150 -190)"));
          await k.pause(250);
          await k.anim(220, t => { fl.setAttribute("opacity", k.n1((1 - t) * 100) / 100); fu.setAttribute("opacity", k.n1(t * 90) / 100); });
          await Promise.all([k.expression("gene", 250), k.anim(1000, t => { fu.setAttribute("opacity", k.n1((1 - t) * 90) / 100); fu.setAttribute("transform", "translate(0 " + k.n1(-90 * t) + ")"); })]);
          plus.innerHTML = "";
          await k.pause(300);
          await k.expression("neutre", 300);
        }
      };
    })()
  };

  // Les réglages par défaut d'un personnage
  function prep(id) {
    const S = PERSOS[id];
    if (!S || S._ok) return S;
    S.id = id;
    S.oeil = Object.assign({ g: 113, d: 187, cy: 117, rx: 19, ry: 21 }, S.oeil || {});
    S.sourcil = Object.assign({ c: S.fonce, l: 7, y: 73 }, S.sourcil || {});
    S.paupiere = S.paupiere || S.poil;
    S.lunCentre = S.lunCentre || [150, 107];
    S.lisere = S.lisere || OR;                       // ourlet, poignets, boutons
    S.cerne = S.cerne || S.sombre;                   // le tour de l'œil
    S.col = (S.col || COLS.rond())(S);
    if (S.motif) S.motif = S.motif(S);
    S.cadre = S.cadre || "20 2 260 286";
    S.crane = S.crane || [150, 120, 94, 82];
    S._ok = true;
    return S;
  }

  // ---- Les formes calculées à partir des réglages (comme DioSL, à la place des yeux du personnage) ----
  function formes(E, S) {
    const f = {}, CY = S.oeil.cy, RY = S.oeil.ry;
    for (const c of ["g", "d"]) {
      const C = c.toUpperCase(), cx = S.oeil[c], cote = c === "g" ? 1 : -1, h = E["h" + C], a = E["a" + C], b = E["b" + C];
      const y0 = CY - RY - 3 + (2 * RY + 6) * h, t = Math.tan((a * Math.PI) / 180) * cote, x1 = cx - 30, x2 = cx + 30;
      f["paupiere-" + c] = "M" + x1 + " " + n1(y0 - 30 * t) + " L" + x2 + " " + n1(y0 + 30 * t) + " L" + x2 + " " + (CY - 60) + " L" + x1 + " " + (CY - 60) + " Z";
      const R = 34, yb = CY + RY + 3 - (2 * RY + 6) * b + R;
      f["bas-" + c] = "M" + (cx - R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (cx + R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (cx - R) + " " + n1(yb) + " Z";
      f["pupille-" + c] = "translate(" + n1(cx + 4 * cote + E.px) + " " + n1(CY + 3 + E.py) + ") scale(" + Math.round(E.s * 100) / 100 + ")";
      const Y = E["s" + c + "Y"], A = E["s" + c + "A"], K = E["s" + c + "K"];
      f["sourcil-" + c] = { d: "M-17 4 Q0 " + n1(4 - 10 * K) + " 17 4", transform: "translate(" + cx + " " + n1(S.sourcil.y + Y) + ") rotate(" + n1(A * cote) + ")" };
    }
    f.tete = "rotate(" + n1(E.tete) + " 150 205)";
    f.pose = "rotate(" + n1(E.pench) + " 150 330) translate(150 330) scale(" + Math.round(E.sx * 100) / 100 + " " + Math.round(E.sy * 100) / 100 + ") translate(-150 -330)";
    f.eclat = n1(E.ecl);
    return f;
  }

  // La bouche : celles de DioSL, ramenées au museau du personnage ; un bec s'ouvre ou se ferme
  function bouche(S, nom) {
    if (S.bec) return BOUCHES_OUVERTES.has(nom) ? S.bec.ouvert : S.bec.ferme;
    const B = S.bouche || {}, k = B.k || 1, kx = k * (B.sx || 1), y = B.y || 170;
    const d = (S.bouches && S.bouches[nom]) || BOUCHES[nom] || BOUCHES.sourire;
    return k === 1 && kx === 1 && y === 170 ? d : '<g transform="matrix(' + n1(kx * 100) / 100 + " 0 0 " + k + " " + n1(150 * (1 - kx)) + " " + n1(y - 170 * k) + ')">' + d + "</g>";
  }

  // ---- Les bras : épaule fixe, un angle (0 = pendu, 90 = à l'horizontale vers l'extérieur, 180 = levé), une longueur ----
  const EPAULES = { d: [205, 200], g: [95, 200] }, COTES = { d: 1, g: -1 }, BRAS_REPOS = [19, 62];
  function geometrieBras(c, a, L) {
    const r = (a * Math.PI) / 180, dx = COTES[c] * Math.sin(r), dy = Math.cos(r), [x, y] = EPAULES[c];
    const bout = [x + dx * L, y + dy * L], patte = [x + dx * (L + 8), y + dy * (L + 8)], p = [x + dx * (L - 4), y + dy * (L - 4)];
    return {
      patte,
      manche: "M" + x + " " + (y + 5) + " L" + n1(bout[0]) + " " + n1(bout[1]),
      poignet: "M" + n1(p[0] - dy * 17.5) + " " + n1(p[1] + dx * 17.5) + " L" + n1(p[0] + dy * 17.5) + " " + n1(p[1] - dx * 17.5),
      main: "translate(" + n1(patte[0]) + " " + n1(patte[1]) + ") rotate(" + n1((Math.atan2(-dx, dy) * 180) / Math.PI) + ")"
    };
  }
  function brasSvg(c, a, L, S) {
    const g = geometrieBras(c, a, L);
    return '<g data-p="bras-' + c + '"><path class="manche" d="' + g.manche + '" stroke="' + clair(S) + '" stroke-width="35" stroke-linecap="round"/>' +
      '<path class="poignet" d="' + g.poignet + '" stroke="' + S.lisere + '" stroke-width="10"/>' +
      '<g class="patte" transform="' + g.main + '">' + PATTES[S.patte[0]](S.patte[1], S.patte[2]) + "</g></g>";
  }

  // ---- Le dessin ----
  function unOeil(c, f, E, uid, S) {
    const cx = S.oeil[c], { cy, rx, ry } = S.oeil, el = d => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx + d) + '" ry="' + (ry + d) + '"', I = S.iris || "#c98138";
    const V = (c === "d" && S.oeilTache) || S;       // œil droit posé sur une tache : paupière de la couleur de la tache
    const k = Math.round((rx / 19) * 100) / 100;
    const pupille = '<g transform="scale(' + k + ')"><ellipse rx="14.2" ry="16.2" fill="' + nuance(I, -0.55) + '"/>' + forme("M-12.2 4 Q0 0 12.2 4 Q10 13.8 0 13.8 Q-10 13.8 -12.2 4 Z", I) +
      '<ellipse cy="-1" rx="9.6" ry="11.4" fill="#1d0f08"/>' + rond(4, -6, 4.7, "#fff") + '<circle cx="-4.5" cy="6" r="1.9" fill="#fff" opacity=".8"/></g>';
    return '<g data-p="oeil-' + c + '"><clipPath id="' + uid + "-" + c + '">' + el(1.2) + "/></clipPath>" + el(0) + ' fill="' + BLANC_OEIL + '"/>' +
      '<g clip-path="url(#' + uid + "-" + c + ')">' +
        '<g data-p="pupille-' + c + '" transform="' + f["pupille-" + c] + '">' +
          '<g class="pupille-normale"' + (YEUX[E.yeux] ? ' display="none"' : "") + ">" + pupille +
            '<circle class="eclat" cx="-5" cy="6" r="2.6" fill="#fff" opacity="' + f.eclat + '"/></g>' +
          Object.keys(YEUX).map(n => '<g class="yeux-' + n + '" display="' + (n === E.yeux ? "inline" : "none") + '"><g class="tourne">' + YEUX[n] + "</g></g>").join("") +
        "</g>" + el(0) + ' fill="none" stroke="' + S.cerne + '" stroke-width="3.5"/>' +
        '<path data-p="paupiere-' + c + '" d="' + f["paupiere-" + c] + '" fill="' + V.paupiere + '" stroke="' + V.sombre + '" stroke-width="4.5"/>' +
        '<path data-p="bas-' + c + '" d="' + f["bas-" + c] + '" fill="' + V.paupiere + '" stroke="' + V.sombre + '" stroke-width="4.5"/>' +
      "</g></g>";
  }
  // bras : { g: [angle, longueur, devant?], d: [...] }
  function gabarit(uid, E, bras, S) {
    const f = formes(E, S), b = { g: (bras && bras.g) || BRAS_REPOS, d: (bras && bras.d) || BRAS_REPOS };
    const arriere = c => (b[c][2] ? "" : brasSvg(c, b[c][0], b[c][1], S)), avant = c => (b[c][2] ? brasSvg(c, b[c][0], b[c][1], S) : "");
    const oreilles = S.oreille ? '<g class="oreille"><g data-o="g">' + S.oreille(1) + '</g></g><g class="oreille droite"><g data-o="d" transform="translate(300 0) scale(-1 1)">' + S.oreille(-1) + "</g></g>" : "";
    const pied = PIEDS[S.patte[0]], O = nuance(S.jambe, -0.12);
    const L = S.lunCentre;
    return ('<svg class="diosl compagnon" data-perso="' + S.id + '" viewBox="20 20 260 330" aria-hidden="true" focusable="false">' +
      '<g class="corps" data-p="corps"><g data-p="pose" transform="' + f.pose + '">' + '<g data-p="dos">' + (S.dos || "") + "</g>" +
        '<rect class="jambe" x="104" y="268" width="36" height="50" fill="' + O + '"/><rect class="jambe" x="160" y="268" width="36" height="50" fill="' + O + '"/>' +
        '<g class="pied">' + pied(118, S.pied, 1) + '</g><g class="pied">' + pied(182, S.pied, -1) + "</g>" +
        relief("pull", "M130 176 H170 C198 178 212 204 216 238 C219 262 218 280 212 290 Q206 298 150 298 Q94 298 88 290 C82 280 81 262 84 238 C88 204 102 178 130 176Z", S.pull,
          (S.motif || "") + (S.sansOurlet ? "" : forme("M70 283 Q150 299 230 283 V304 H70Z", sombreP(S)) + ligne("M70 283 Q150 299 230 283", S.lisere, 4.5)), nuance(S.pull, -0.7), 0.42, -10, -5) +
        '<g data-p="place-g">' + arriere("g") + '</g><g data-p="place-d">' + arriere("d") + "</g>" + S.col +
        '<g data-p="tete" transform="' + f.tete + '">' +
          '<g data-p="derriere">' + (S.derriere || "") + "</g>" + (S.oreillesDevant ? "" : oreilles) + (S.meche ? '<g class="meche">' + S.meche + "</g>" : "") + S.tete + '<g data-p="dessus">' + (S.dessus || "") + "</g>" + (S.oreillesDevant ? oreilles : "") +
          // le visage, dans un masque à la forme du crâne (le hibou fait le tour de sa tête : le visage glisse et disparaît)
          '<clipPath id="' + uid + '-crane">' + ovale(S.crane[0], S.crane[1], S.crane[2], S.crane[3], "#000") + "</clipPath>" +
          '<g data-p="masque"><g data-p="visage">' + (S.museau || "") + (S.nezDevant ? "" : '<g data-p="nez">' + (S.nez || "") + "</g>") +
          '<g data-p="bouche">' + bouche(S, E.bouche) + "</g>" + (S.nezDevant ? '<g data-p="nez">' + S.nez + "</g>" : "") +
          '<g class="yeux" style="transform-origin:150px ' + S.oeil.cy + 'px">' + unOeil("g", f, E, uid, S) + unOeil("d", f, E, uid, S) + "</g>" +
          '<g data-p="lunettes" transform="translate(0 ' + n1(E.lun) + ') rotate(0 ' + L[0] + " " + L[1] + ')">' + (S.lunettes || "") + "</g>" +
          ["g", "d"].map(c => '<path data-p="sourcil-' + c + '" d="' + f["sourcil-" + c].d + '" transform="' + f["sourcil-" + c].transform + '" fill="none" stroke="' + S.sourcil.c + '" stroke-width="' + S.sourcil.l + '" stroke-linecap="round"/>').join("") + "</g></g>" +
          '<g data-p="tete-plus"></g><g data-p="effets"></g>' +
        "</g>" +
        '<g data-p="devant"><g data-p="tenu"></g>' + avant("g") + avant("d") + '<g data-p="loupe" opacity="0"><path class="manche-loupe" stroke="' + S.sombre + '" stroke-width="8" stroke-linecap="round"/>' +
          '<circle class="verre-loupe" r="27" fill="#cfe6ff" fill-opacity=".16" stroke="' + OR + '" stroke-width="6"/></g></g>' +
      "</g></g>" +
      '<ellipse class="ombre" cx="150" cy="334" rx="72" ry="8" fill="#000" opacity=".35"/>' +
    "</svg>").split("§U§").join(uid);
  }
  function dessin(id, nom, opt) {
    const S = prep(id);
    if (!S) return "";
    return gabarit("perso-" + id + "-" + nom, reglages(nom), (opt && opt.bras) || {}, S);
  }

  // ---- Le personnage animé (mêmes gestes que DioSL) ----
  function creer(id, hote, options) {
    const S = prep(id);
    if (!S) return null;
    options = options || {};
    const A = O.animateur(), anim = A.anim, pause = A.pause;     // ses gestes à lui (animateur de diosl-anime.js)
    const uid = "perso" + Math.random().toString(36).slice(2, 8);
    let E = reglages("neutre");
    hote.insertAdjacentHTML("beforeend", gabarit(uid, E, {}, S));
    const svg = hote.lastElementChild;
    const $ = p => svg.querySelector('[data-p="' + p + '"]');
    const corps = $("corps"), pose = $("pose");
    const BRAS = { d: { a: BRAS_REPOS[0], L: BRAS_REPOS[1] }, g: { a: BRAS_REPOS[0], L: BRAS_REPOS[1] } };
    const LUN = { dy: 0, r: 0 };
    let nomExpr = "neutre", parle = false, loupeVisible = false, occupe = false, minuteurTic = null;

    // ---- La vie : effets, yeux spéciaux, oreilles sur ressorts ----
    const oreilles = svg.querySelectorAll(".oreille");
    const couche = $("effets"), actifs = new Map();
    const maintenant = () => (typeof performance !== "undefined" ? performance.now() : 0);
    const debutVie = maintenant();
    let yeuxSpeciaux = null, secousse = 0, sautTete = 0, vieActive = false, tPrec = 0, avant = null;
    const R = { og: [0, 0], od: [0, 0] }, RAIDEUR = { og: 170, od: 150 }, AMORTI = { og: 6.5, od: 6.5 };
    // une oreille tombante pend : elle balance plus mollement
    if (S.oreillesDevant) { RAIDEUR.og = 70; RAIDEUR.od = 62; AMORTI.og = AMORTI.od = 3.2; }
    const borne = (v, m) => Math.max(-m, Math.min(m, v));
    const apres = (ms, f) => { if (!calme()) setTimeout(f, ms); };
    const P = S.pivot || [96, 80];
    function poserTete() { $("tete").setAttribute("transform", "rotate(" + n1(E.tete + secousse) + " 150 205) translate(0 " + n1(sautTete) + ")"); }
    function poserRessorts() {
      if (!oreilles.length) return;
      oreilles[0].setAttribute("transform", "rotate(" + n1(R.og[0]) + " " + P[0] + " " + P[1] + ")");
      oreilles[1].setAttribute("transform", "rotate(" + n1(R.od[0]) + " " + (300 - P[0]) + " " + P[1] + ")");
    }
    function pousser(force) { R.og[1] -= force; R.od[1] += force; reveiller(); }
    function pencher(force) { R.og[1] += force; R.od[1] += force; reveiller(); }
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
      const ici = { tete: E.tete + E.pench, sy: E.sy };
      const v = avant ? { tete: (ici.tete - avant.tete) / dt, sy: (ici.sy - avant.sy) / dt } : { tete: 0, sy: 0 };
      avant = ici;
      const pend = S.oreillesDevant ? -ici.tete * 0.6 : 0; // une oreille tombante reste à pendre quand la tête penche
      const cible = { og: borne(pend - 0.22 * v.tete + 28 * v.sy, 22), od: borne(pend - 0.22 * v.tete - 28 * v.sy, 22) };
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
    // de temps en temps, une oreille frémit
    const minuteurFrisson = calme() || !oreilles.length ? null : setInterval(() => {
      if (!svg.isConnected) { clearInterval(minuteurFrisson); return; }
      if (document.hidden || Math.random() < 0.4) return;
      if (Math.random() < 0.5) R.og[1] -= 130 + Math.random() * 80; else R.od[1] += 130 + Math.random() * 80;
      reveiller();
    }, 4500);

    // ---- Le visage ----
    // il suit du regard la souris ou le doigt (même moteur que DioSL)
    const REG = O.regard ? O.regard(svg, () => poserVisage()) : { x: 0, y: 0 };
    function poserVisage() {
      const f = formes(REG.x || REG.y ? Object.assign({}, E, { px: E.px + REG.x, py: E.py + REG.y }) : E, S);
      for (const c of ["g", "d"]) {
        $("paupiere-" + c).setAttribute("d", f["paupiere-" + c]);
        $("bas-" + c).setAttribute("d", f["bas-" + c]);
        $("pupille-" + c).setAttribute("transform", f["pupille-" + c]);
        $("pupille-" + c).querySelector(".eclat").setAttribute("opacity", f.eclat);
        $("sourcil-" + c).setAttribute("d", f["sourcil-" + c].d);
        $("sourcil-" + c).setAttribute("transform", f["sourcil-" + c].transform);
      }
      poserTete();
      pose.setAttribute("transform", f.pose);
      poserLunettes();
      reveiller();
    }
    function poserBouche() { $("bouche").innerHTML = bouche(S, parle ? "parle" : E.bouche); }
    function expression(nom, ms) {
      if (!EXPR[nom]) nom = "neutre";
      const de = Object.assign({}, E), vers = reglages(nom);
      let change = false;
      nomExpr = nom;
      return anim(ms == null ? 220 : ms, t => {
        for (const k in BASE) E[k] = entre(de[k], vers[k], t);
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
    function poserLunettes() { $("lunettes").setAttribute("transform", "translate(0 " + n1(LUN.dy + E.lun) + ") rotate(" + n1(LUN.r) + " " + S.lunCentre[0] + " " + S.lunCentre[1] + ")"); }
    function lunettes(dy, r, ms) { const d0 = LUN.dy, r0 = LUN.r; return anim(ms, t => { LUN.dy = entre(d0, dy, t); LUN.r = entre(r0, r, t); poserLunettes(); }); }
    async function verresOr(fois) {
      const verres = svg.querySelectorAll('[data-p="lunettes"] .verre');
      for (let k = 0; k < fois; k++) await anim(320, t => verres.forEach(v => v.setAttribute("fill-opacity", (Math.sin(t * Math.PI) * 0.6).toFixed(2))));
    }
    function placerLoupe(patte) {
      if (!loupeVisible) return;
      const cx = patte[0] - 15, cy = patte[1] - 64, v = $("loupe").querySelector(".verre-loupe");
      v.setAttribute("cx", cx);
      v.setAttribute("cy", cy);
      $("loupe").querySelector(".manche-loupe").setAttribute("d", "M" + patte[0] + " " + patte[1] + " L" + (cx + 6) + " " + (cy + 26));
    }
    function oeilGrossi(s, ms) {
      const el = $("oeil-g"), s0 = +(el.dataset.s || 1), x = S.oeil.g, y = S.oeil.cy;
      return anim(ms, t => { const v = entre(s0, s, t); el.dataset.s = v; el.setAttribute("transform", "translate(" + x + " " + y + ") scale(" + v + ") translate(" + -x + " " + -y + ")"); });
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

    // ---- Les gestes (ceux de DioSL) ----
    const coucou = geste(async () => {
      await Promise.all([bras("d", 140, 78, 350), expression("ravi", 250)]);
      for (let i = 0; i < 3; i++) { await bras("d", 115, 78, 200); await bras("d", 140, 78, 200); }
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 400), expression("neutre", 400)]);
    });
    async function remonter(dejaDeTravers) {
      if (!dejaDeTravers) await Promise.all([lunettes(7, 0, 260), expression("oups", 260)]);
      devant("d", true);
      await bras("d", -90, 62, 280);
      await bras("d", -148, 93, 300);
      await Promise.all([bras("d", -150, 98, 200), lunettes(0, 0, 200), expression("decide", 200)]);
      await pause(250);
      await bras("d", -90, 62, 300);
      devant("d", false);
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 280), expression("neutre", 280)]);
    }
    const remonterLunettes = geste(() => remonter(false));
    const deTravers = geste(async () => { await Promise.all([lunettes(8, -11, 260), expression("decu", 260)]); await pause(700); await remonter(true); });
    const sauteOr = geste(async () => {
      rejouer(corps, "saute");
      apres(140, () => pousser(150));
      apres(340, () => pousser(-220));
      apres(550, () => pousser(300));
      await Promise.all([bras("g", 140, 70, 200), bras("d", 140, 70, 200), verresOr(2), expression("ravi", 160)]);
      await pause(200);
      await Promise.all([bras("g", BRAS_REPOS[0], BRAS_REPOS[1], 300), bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 300), expression("neutre", 500)]);
    });
    const loupe = geste(async () => {
      devant("d", true);
      loupeVisible = true;
      $("loupe").setAttribute("opacity", 1);
      await Promise.all([bras("d", -90, 62, 300), expression("pensif", 300)]);
      await bras("d", -106, 72, 350);
      await oeilGrossi(1.45, 250);
      await pause(1500);
      await oeilGrossi(1, 200);
      await bras("d", -90, 62, 300);
      loupeVisible = false;
      $("loupe").setAttribute("opacity", 0);
      devant("d", false);
      await Promise.all([bras("d", BRAS_REPOS[0], BRAS_REPOS[1], 280), expression("neutre", 280)]);
    });
    // ---- Son tic à lui (PERSOS[id].tic) : il reçoit de quoi bouger ; sans tic, il remonte ses lunettes ----
    // plier une oreille (a > 0 : vers l'extérieur), sans gêner ses ressorts
    const oreille = (c, a) => { const o = svg.querySelector('[data-o="' + c + '"]'); if (o) o.setAttribute("transform", (c === "d" ? "translate(300 0) scale(-1 1) " : "") + "rotate(" + n1(-a) + " " + P[0] + " " + P[1] + ")"); };
    const outils = { S, E, oreille, svg, $, uid, bras, expression, lunettes, pause, anim, entre, devant, remonter, pousser, R, poserVisage, poserTete, reveiller, ouvrir: o => ouvrir(o), REPOS: BRAS_REPOS, n1, calme };
    const monTic = geste(async () => { if (S.tic) await S.tic(outils); else await remonter(false); });
    function entree(c) {
      corps.classList.remove("arrive", "glisse", "respire", "saute");
      rejouer(corps, c);
      if (c === "arrive") { apres(380, () => pousser(-160)); apres(520, () => pousser(240)); }
      if (c === "glisse") { pencher(220); apres(420, () => pencher(-300)); }
      return pause(650).then(() => { corps.classList.remove(c); corps.classList.add("respire"); });
    }

    // ---- Il parle : la bouche s'ouvre et se ferme, la bulle s'écrit mot à mot (comme DioSL) ----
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

    // ---- Au repos : de temps en temps, il remonte ses lunettes ----
    function tic(oui) {
      clearInterval(minuteurTic);
      if (!oui || calme()) return;
      minuteurTic = setInterval(() => {
        if (!svg.isConnected) { clearInterval(minuteurTic); return; }
        if (!occupe && !document.hidden && Math.random() < 0.5) (S.tic && Math.random() < 0.6 ? monTic : remonterLunettes)();
      }, 7000);
    }

    poserRessorts();
    corps.classList.add("respire");
    const api = {
      svg, dire, tic, monTic, coucou, remonterLunettes, deTravers, sauteOr, loupe, expression, effet,
      get expressionActuelle() { return nomExpr; },
      poserBras(c, a, L) { BRAS[c].a = a; BRAS[c].L = L; poser(c); }, devant,
      arrive: () => entree("arrive"), glisse: () => entree("glisse"),
      arreter() { tic(false); numPhrase++; clearInterval(minuteurFrisson); }
    };
    return O.retenir ? O.retenir(api) : api;   // pour le toucher (diosl-anime.js)
  }

  racine.Compagnons = {
    creer, dessin,
    existe: id => !!PERSOS[id],
    ids: Object.keys(PERSOS),
    cadre: id => (prep(id) || {}).cadre,
    nom: id => (PERSOS[id] || {}).nom
  };
})();
