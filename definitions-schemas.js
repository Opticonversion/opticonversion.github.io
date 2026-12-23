// =====================================================================
// SCHÉMAS DES DÉFINITIONS : le petit dessin au dos de la carte (definitions.js)
// ---------------------------------------------------------------------
// schemaDefinition("D-U5-003") rend un <svg> (ou null : pas de schéma pour cette définition).
// Tout est tracé par le code, dans un cadre de 320 × 130, avec les couleurs du site (pages.css, .sd) : lisible sur les
// deux fonds. Les rayons, foyers et courbes sont calculés, jamais posés à l'œil.
// SCHEMAS : id de la définition → [texte lu par les lecteurs d'écran, fonction qui dessine].
// =====================================================================
(function () {
  const n = v => Math.round(v * 10) / 10;
  // ---------- Les traits de base (c = classe : t trait, f fin, r rayon, p pointillé, a aplat, g gras) ----------
  const L = (x1, y1, x2, y2, c) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="sd-${c || "t"}"/>`;
  const P = (d, c) => `<path d="${d.replace(/-?\d+\.\d+/g, v => n(+v))}" class="sd-${c || "t"}"/>`;
  const R = (x, y, w, h, c, r) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r || 0}" class="sd-${c || "t"}"/>`;
  const E = (x, y, rx, ry, c) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry === undefined ? rx : ry)}" class="sd-${c || "t"}"/>`;
  const T = (x, y, s, a, c) => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a || "middle"}"${c ? ` class="sd-${c}"` : ""}>${s}</text>`;
  const pt = (x, y, c) => E(x, y, 3, 3, c || "point");
  const poly = pts => "M" + pts.map(p => n(p[0]) + " " + n(p[1])).join("L");
  // Une pointe de flèche au bout d'un segment ; F : la flèche entière
  const pointe = (x1, y1, x2, y2, c, l = 7) => { const a = Math.atan2(y2 - y1, x2 - x1), q = s => [x2 - l * Math.cos(a + s), y2 - l * Math.sin(a + s)]; return P(poly([q(0.45), [x2, y2], q(-0.45)]), c); };
  const F = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, c) + pointe(x1, y1, x2, y2, c);
  const rayon = (pts, c) => P(poly(pts), c || "r");
  const sens = (x1, y1, x2, y2, c) => pointe(x1, y1, (x1 + x2) / 2 + 3 * Math.sign(x2 - x1), (y1 + y2) / 2 + 3 * Math.sign(x2 - x1) * (y2 - y1) / (x2 - x1 || 1), c || "r", 6);
  const Y = 62;                                   // l'axe optique
  const axe = (x1, x2, y) => L(x1, y || Y, x2, y || Y, "f");
  // Lentille mince (flèches vers l'extérieur : convergente ; vers l'intérieur : divergente)
  const lentille = (x, h, div, y = Y) => L(x, y - h, x, y + h) + [-1, 1].map(s => P(poly([[x - 5, y + s * (h + (div ? 5 : -6))], [x, y + s * h], [x + 5, y + s * (h + (div ? 5 : -6))]]))).join("");
  const deg = Math.PI / 180;

  // ---------- L'œil (en coupe) : l'image d'un objet se forme en xf ; rétine en X + 38 ----------
  function oeil(X, o = {}) {
    const r = 38, y = o.y || Y;
    let s = P(`M${X - 27} ${y - 27}A${r} ${r} 0 1 1 ${X - 27} ${y + 27}`) + P(`M${X - 27} ${y - 27}Q${X - 54} ${y} ${X - 27} ${y + 27}`);
    if (o.cristallin !== 0) s += E(X - 21, y, o.bombe ? 9 : 6, 16, o.cristallin || "a");
    return s;
  }
  // Rayons venus de l'infini (ou d'un point à gauche), réfractés en X − 36, qui convergent en X + 38 + d (d < 0 : devant la rétine)
  function oeilRayons(X, d, o = {}) {
    const xr = X + 38, x0 = X - 36, xf = xr + d, h = 14, x1 = o.depuis === undefined ? (o.x1 || 20) : o.depuis;
    let s = axe(12, xr);
    [-h, h].forEach(k => {
      const y1 = o.depuis === undefined ? Y + k : Y;
      s += rayon([[x1, y1], [x0, Y + k]]) + sens(x1, y1, x0, Y + k);
      const y = x => Y + k * (1 - (x - x0) / (xf - x0));
      s += rayon([[x0, Y + k], [xr, y(xr)]]) + (d > 0 ? rayon([[xr, y(xr)], [xf, Y]], "p") : "");
    });
    return s + pt(xf, Y) + (o.depuis === undefined ? "" : pt(o.depuis, Y));
  }
  // Un œil vu de dessus, qui regarde vers le haut (a = angle du regard, en degrés, positif vers la droite)
  const globe = (x, y, a, l, c) => { const u = Math.sin(a * deg), v = -Math.cos(a * deg); return E(x, y, 15) + E(x + 13 * u, y + 13 * v, 5, 5, "a") + F(x + 19 * u, y + 19 * v, x + l * u, y + l * v, c || "r"); };

  // ---------- Dessins partagés ----------
  // Œil astigmate : faisceau, deux focales, cercle de moindre diffusion (calculés le long de l'axe)
  function conoide(quoi) {
    const x0 = 58, h = 34, x1 = 150, x2 = 252, v = x => h * Math.abs(1 - (x - x0) / (x1 - x0)), w = x => h * Math.abs(1 - (x - x0) / (x2 - x0));
    const o = k => [0.55 * k, -0.4 * k], c = (h * 1) / (x1 - x0), e = h / (x2 - x0), xc = (h + h + c * x0 + e * x0) / (c + e);      // v = w entre les deux focales
    const [a, b] = o(w(x1));
    return axe(14, 306) + E(x0, Y, 13, h, "a") + P(`M${x0} ${Y - h}L${x1} ${Y}L${x2} ${Y + v(x2)}`, "r") + P(`M${x0} ${Y + h}L${x1} ${Y}L${x2} ${Y - v(x2)}`, "r")
      + L(x1 - a, Y - b, x1 + a, Y + b, "g") + L(x2, Y - v(x2), x2, Y + v(x2), "g")
      + E(xc, Y, v(xc) * 0.55, v(xc), quoi === "cercle" ? "ag" : "f")
      + (quoi === "cercle" ? T(xc, 122, "cercle de moindre diffusion", "middle", "fort") : T(x1, Y + 34, "1re focale") + T(x2, Y - 45, "2e focale"));
  }
  const adaptation = (x, jeu, nom) => {            // cornée et lentille ; jeu(u) = épaisseur de larmes, u de −1 à 1
    const c = u => 58 + 26 * u * u, us = [...Array(21)].map((_, i) => -1 + i / 10);
    const bas = us.map(u => [x + 42 * u, c(u)]), haut = us.map(u => [x + 42 * u, c(u) - 1.5 - jeu(u)]);
    return P(poly(haut) + "L" + bas.slice().reverse().map(p => n(p[0]) + " " + n(p[1])).join("L") + "Z", "larmes") + P(poly(bas)) + P(poly(haut), "g") + T(x, 112, nom);
  };
  const barre = (x, y, w, h, c, s, fort) => R(x, y, w, h, c, 3) + (s ? T(x + w / 2, y + h / 2 + 4, s, "middle", fort ? "fort" : "") : "");
  const repere = (x = 34, y = 108, X = 300, H = 12) => F(x, y, X, y, "f") + F(x, y, x, H, "f");
  const courbe = (f, a, b, c, N = 60) => P(poly([...Array(N + 1)].map((_, i) => { const x = a + (b - a) * i / N; return [x, f(x)]; })), c || "r");
  const marge = base => barre(40, 26, 240, 30, base === "vente" ? "ag" : "v", "Prix de vente HT", base === "vente") + barre(40, 62, 150, 30, base === "achat" ? "ag" : "v", "Coût d'achat HT", base === "achat") + barre(190, 62, 90, 30, "a", "Marge", true)
    + (base ? T(160, 116, base === "vente" ? "taux de marque = marge ÷ prix de vente" : "taux de marge = marge ÷ coût d'achat") : "");
  // Le champ vu de face : pleine lumière au centre, contour qui s'éteint
  // quoi : « pleine », « moyen », « contour » ou « total », la zone mise en avant
  function champ(quoi) {
    const x = 92; let s = "";
    for (let i = 0; i < 9; i++) s += `<circle cx="${x}" cy="${Y}" r="${54 - i * 2.75}" class="sd-lum" style="opacity:${n(0.1 + 0.02 * i)}"/>`;
    s += E(x, Y, 30, 30, quoi === "pleine" ? "ag" : "lumiere") + E(x, Y, 42, 42, quoi === "moyen" ? "gp" : "p") + E(x, Y, 54, 54, quoi === "total" ? "gc" : "f");
    if (quoi === "contour") s += `<path fill-rule="evenodd" class="sd-ag" d="M${x - 54} ${Y}a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM${x - 30} ${Y}a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z"/>`;
    const l = (y, r, t, k) => L(x + r, y === 62 ? Y : Y + (y - 62) * 0.55, 172, y, "f") + T(177, y + 4, t, "start", quoi === k ? "fort" : "");
    return s + (quoi === "total" ? l(30, 50, "champ total : tout", "total") : l(30, 50, "champ de contour", "contour")) + l(62, 42, "champ moyen", "moyen") + l(94, 24, "pleine lumière", "pleine");
  }
  const cloche = (m, s, H, y0 = 100) => x => y0 - H * Math.exp(-((x - m) ** 2) / (2 * s * s));
  const aire = (f, a, b, y0, c) => { const N = 40, q = [...Array(N + 1)].map((_, i) => { const x = a + (b - a) * i / N; return [x, f(x)]; }); return P(poly(q) + `L${b} ${y0}L${a} ${y0}Z`, c || "a"); };
  const nuage = [[60, 90], [88, 84], [112, 70], [140, 74], [166, 55], [194, 58], [220, 38], [250, 34]];
  const mc = (() => { const N = nuage.length, mx = nuage.reduce((a, p) => a + p[0], 0) / N, my = nuage.reduce((a, p) => a + p[1], 0) / N, a = nuage.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / nuage.reduce((s, p) => s + (p[0] - mx) ** 2, 0); return x => my + a * (x - mx); })();
  const ajustement = ecarts => repere() + (ecarts ? nuage.map(p => L(p[0], p[1], p[0], mc(p[0]), "g")).join("") : "") + courbe(mc, 44, 280, "r", 2) + nuage.map(p => pt(p[0], p[1])).join("");
  // Deux façons d'avoir une image : les rayons se croisent (réelle) ; seuls leurs prolongements (virtuelle)
  function reelleVirtuelle() {
    let s = L(160, 8, 160, 118, "f"), x = 62, f = 26, a = 22, y = Y;
    // réelle : point objet sur l'axe à 52 de la lentille (2f), image à 52
    s += axe(6, 150) + lentille(x, 30); [-20, 20].forEach(k => { s += rayon([[x - 52, y], [x, y + k], [x + 52, y]]) + rayon([[x + 52, y], [x + 80, y - k * 28 / 52]]); }); s += pt(x - 52, y) + pt(x + 52, y, "image") + T(80, 114, "réelle");
    // virtuelle : objet à 20 (dans le foyer, f = 32), image à 1 / (1/20 − 1/32) = 53,3 du même côté
    x = 236; const i = 1 / (1 / 20 - 1 / 32); s += axe(168, 314) + lentille(x, 30); [-16, 16].forEach(k => { s += rayon([[x - 20, y], [x, y + k], [x + 70, y + k + k * 70 / i]]) + rayon([[x - i, y], [x, y + k]], "p"); });
    return s + pt(x - 20, y) + pt(x - i, y, "image") + T(238, 114, "virtuelle");
  }
  const parallele = (x0, f, ys, x1 = 20, suite = 0) => ys.map(k => rayon([[x1, Y + k], [x0, Y + k], [x0 + f + suite, Y - k * suite / f]]) + sens(x1, Y + k, x0, Y + k)).join("");
  const foyerImage = () => axe(12, 308) + lentille(120, 42) + parallele(120, 110, [-26, 0, 26], 20, 45) + pt(230, Y) + T(232, Y + 24, "F'", "middle", "fort");
  const foyerObjet = () => axe(12, 308) + lentille(200, 42) + [-26, 0, 26].map(k => rayon([[90, Y], [200, Y + k], [305, Y + k]]) + (k ? sens(90, Y, 200, Y + k) + sens(200, Y + k, 305, Y + k) : "")).join("") + pt(90, Y) + T(90, Y + 24, "F", "middle", "fort");
  function lunette(galilee) {
    const x1 = 70, f1 = galilee ? 180 : 130, f2 = galilee ? -60 : 45, x2 = x1 + f1 + f2, h = 26, h2 = -h * f2 / f1;
    let s = axe(12, 308) + lentille(x1, 38) + lentille(x2, 26, galilee);
    [h, -h].forEach(k => { const k2 = k * (h2 / h); s += rayon([[14, Y + k], [x1, Y + k], [x2, Y + k2], [308, Y + k2]]) + sens(14, Y + k, x1, Y + k) + sens(x2, Y + k2, 308, Y + k2); });
    if (galilee) s += [1, -1].map(k => rayon([[x2, Y + k * h2], [x1 + f1, Y]], "p")).join("");
    return s + pt(x1 + f1, Y) + T(x1 + f1, Y + (galilee ? 34 : 24), "F'₁ = F₂") + T(x1, 118, "objectif") + T(x2 + (galilee ? 0 : 8), 118, "oculaire");
  }
  const afocal = () => { const x1 = 110, x2 = 215, k = 30, k2 = 13; return axe(12, 308) + R(x1, 20, x2 - x1, 84, "a", 8) + T((x1 + x2) / 2, 118, "système afocal") + [1, -1].map(s => rayon([[14, Y + s * k], [x1, Y + s * k]]) + sens(14, Y + s * k, x1, Y + s * k) + rayon([[x2, Y + s * k2], [306, Y + s * k2]]) + sens(x2, Y + s * k2, 306, Y + s * k2)).join(""); };
  const chromatique = () => axe(12, 308) + lentille(100, 42) + [-30, 30].map(k => rayon([[16, Y + k], [100, Y + k]]) + rayon([[100, Y + k], [210, Y], [300, Y - k * 90 / 110]], "bleu") + rayon([[100, Y + k], [252, Y], [300, Y - k * 48 / 152]], "rouge")).join("") + pt(210, Y, "ptbleu") + pt(252, Y, "ptrouge") + T(206, Y + 44, "bleu") + T(258, Y + 44, "rouge");
  const achromat = () => axe(12, 308) + P(`M100 ${Y - 38}Q124 ${Y} 100 ${Y + 38}Q76 ${Y} 100 ${Y - 38}Z`, "a") + P(`M100 ${Y - 38}Q124 ${Y} 100 ${Y + 38}L122 ${Y + 38}Q112 ${Y} 122 ${Y - 38}Z`, "v") + [-26, 26].map(k => rayon([[16, Y + k], [106, Y + k]]) + rayon([[106, Y + k - 0.9], [262, Y - 0.9]], "bleu") + rayon([[106, Y + k + 0.9], [262, Y + 0.9]], "rouge")).join("") + pt(262, Y) + T(92, 118, "crown", "end") + T(118, 118, "flint", "start") + T(262, Y + 24, "même foyer");
  const prentice = () => { const x = 130, f = 120, k = -28; return axe(12, 308) + P(`M${x} ${Y - 44}Q${x + 26} ${Y} ${x} ${Y + 44}Q${x - 26} ${Y} ${x} ${Y - 44}Z`, "a") + rayon([[16, Y + k], [x, Y + k], [300, Y + k + -k * 170 / f]]) + sens(16, Y + k, x, Y + k) + L(x, Y + k, 270, Y + k, "p") + F(x - 24, Y, x - 24, Y + k + 1, "g") + T(x - 32, Y - 10, "décentrement", "end") + T(262, Y - 8, "déviation", "start") + pt(x, Y) + T(x, 122, "centre optique"); };
  const deuxPoints = s => { const x = 270; return axe(24, x) + oeil(x + 8) + rayon([[40, Y - 22], [x - 36, Y]]) + rayon([[40, Y + 22], [x - 36, Y]]) + pt(40, Y - 22) + pt(40, Y + 22) + P(`M150 ${Y - 22 * 84 / 194}Q144 ${Y} 150 ${Y + 22 * 84 / 194}`, "g") + T(134, Y + 34, s, "middle", "fort"); };
  const signe = (x, y, oui) => oui ? P(`M${x - 6} ${y}l4 5l8 -10`, "oui") : P(`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`, "non");
  // Liaison : un axe dans un fourreau ; ce qui est permis (✓) et interdit (✗)
  const liaison = (rot, tra, filet) => { let s = R(96, 24, 128, 38, "a", 5) + L(40, 43, 280, 43, "g"); if (filet) for (let i = 0; i < 9; i++) s += L(112 + i * 13, 58, 104 + i * 13, 28, "f");
    s += P("M52 26a7 17 0 1 0 6 2", rot ? "r" : "p") + (rot ? pointe(50, 40, 59, 27, "r") : "") + F(244, 24, 290, 24, tra ? "r" : "p") + F(290, 24, 244, 24, tra ? "r" : "p");
    return s + T(88, 90, "rotation") + signe(88, 106, rot) + T(232, 90, "translation") + signe(232, 106, tra) + (filet ? T(160, 108, "liées", "middle", "fort") : rot && tra ? T(160, 108, "indépendantes", "middle", "fort") : ""); };
  const vis = () => { let s = R(40, 48, 240, 22, "v", 3); for (let i = 0; i < 15; i++) s += L(54 + i * 16, 70, 46 + i * 16, 48, "f"); return s + R(140, 34, 40, 50, "a", 4) + F(140, 100, 156, 100, "g") + F(156, 100, 140, 100, "g") + T(166, 104, "un pas, en un tour", "start", "fort") + F(186, 26, 236, 26, "r") + T(160, 26, "écrou") + P("M26 44a8 15 0 1 0 5 1", "r") + pointe(25, 58, 32, 45, "r"); };
  const interference = (f1, f2, nom, x) => { const g = p => u => 30 - 9 * Math.sin((u - x) / 128 * 4 * Math.PI + p); return courbe(g(f1), x, x + 128, "r") + courbe(u => g(f2)(u) + 26, x, x + 128, "bleu") + courbe(u => 90 - 9 * (Math.sin((u - x) / 128 * 4 * Math.PI + f1) + Math.sin((u - x) / 128 * 4 * Math.PI + f2)), x, x + 128, "g") + T(x + 64, 126, nom); };
  const polar = (x, a, nom) => E(x, 56, 13, 34, "a") + L(x - 11 * Math.sin(a * deg), 56 + 28 * Math.cos(a * deg), x + 11 * Math.sin(a * deg), 56 - 28 * Math.cos(a * deg), "g") + T(x, 110, nom);
  const vib = (x, a, l) => { const u = l * Math.sin(a * deg), v = -l * Math.cos(a * deg); return F(x, 56, x + u, 56 + v, "r") + F(x, 56, x - u, 56 - v, "r"); };
  const suite = (x, y, s, c) => R(x, y, 74, 34, c || "v", 7) + T(x + 37, y + 21, s);
  const arbre = () => { const s = (a, b, t, up) => L(a[0], a[1], b[0], b[1]) + T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7 * up + (up < 0 ? 8 : 0), t); return s([26, 62], [120, 30], "P(A)", 1) + s([26, 62], [120, 94], "P(Ā)", -1) + L(144, 28, 236, 14, "r") + T(188, 13, "P<tspan dy='3' font-size='9'>A</tspan><tspan dy='-3'>(B)</tspan>", "middle", "fort") + L(144, 32, 236, 46) + L(144, 92, 236, 78, "r") + L(144, 96, 236, 110) + T(132, 34, "A", "middle", "fort") + T(132, 98, "Ā", "middle", "fort") + T(248, 18, "B", "middle", "fort") + T(248, 50, "B̄") + T(248, 82, "B", "middle", "fort") + T(248, 114, "B̄"); };
  const seuil = () => { const ca = x => 108 - (x - 34) * 0.36, ch = x => 78 - (x - 34) * 0.19, xs = 34 + 30 / 0.17; return repere() + courbe(ca, 34, 280, "r", 2) + courbe(ch, 34, 280, "bleu", 2) + L(xs, ca(xs), xs, 108, "p") + pt(xs, ca(xs)) + T(xs, 124, "seuil", "middle", "fort") + T(284, 22, "CA", "start") + T(318, 48, "charges", "end"); };
  const pupilles = [["direct", 1], ["inverse", -1], ["neutre", 0]];
  const colonne = (x, w, blocs) => { let y = 14; return blocs.map(([h, c, s, fort]) => { const r = barre(x, y, w, h, c, s, fort); y += h; return r; }).join(""); };
  const paire = (X, a1, a2, nom, c) => globe(X - 26, 86, a1, 62, c) + globe(X + 26, 86, a2, 62, c) + T(X, 122, nom);
  const cache = (x, y) => R(x - 17, y, 34, 7, "noir", 2);

  // ---------- Une définition, un dessin ----------
  const S = {
    // ===== Vision =====
    "U5-001": ["Œil emmétrope : les rayons venus de l'infini convergent sur la rétine.", () => oeilRayons(210, 0) + oeil(210) + T(254, Y - 10, "sur la rétine", "start")],
    "U5-003": ["Œil myope : les rayons convergent en avant de la rétine.", () => oeilRayons(200, -26) + oeil(200) + T(200, 118, "image en avant de la rétine", "middle", "fort")],
    "U5-004": ["Œil hypermétrope : les rayons convergeraient en arrière de la rétine.", () => oeilRayons(190, 34) + oeil(190) + T(200, 118, "image en arrière de la rétine", "middle", "fort")],
    "U5-005": ["Le faisceau d'un œil astigmate passe par deux focales perpendiculaires.", () => conoide()],
    "U5-010": ["Entre les deux focales, la tache la plus petite est le cercle de moindre diffusion.", () => conoide("cercle")],
    "U5-006": ["Direct : le méridien vertical est le plus convergent. Inverse : c'est l'horizontal.", () => [[86, 1, "Direct"], [234, 0, "Inverse"]].map(([x, v, s]) => E(x, 54, 38) + L(x, 16, x, 92, v ? "ag2" : "f") + L(x - 38, 54, x + 38, 54, v ? "f" : "ag2") + T(x, 116, s, "middle", "fort")).join("") + T(160, 50, "le plus") + T(160, 65, "convergent")],
    "U5-011": ["Un verre convergent devant l'œil place l'image en avant de la rétine.", () => { const k2 = 10, x0 = 178, xf = 224; return axe(12, 252) + [-1, 1].map(v => rayon([[20, Y + 15 * v], [104, Y + 15 * v], [x0, Y + k2 * v], [xf, Y], [252, Y - v * k2 * 28 / 46]]) + sens(20, Y + 15 * v, 104, Y + 15 * v)).join("") + pt(xf, Y) + oeil(214) + lentille(104, 34) + T(104, 116, "verre +", "middle", "fort") + T(232, 118, "en avant de la rétine"); }],
    "U5-012": ["Le cylindre croisé : deux axes à 90 degrés, points rouges et points blancs, manche entre les deux.", () => { const x = 130, y = 58, r = 40, q = a => [x + r * 0.78 * Math.cos(a * deg), y - r * 0.78 * Math.sin(a * deg)]; let s = E(x, y, r, r, "a") + L(x + r, y, x + 98, y, "g"); [[45, "ptrouge"], [225, "ptrouge"], [135, "ptblanc"], [315, "ptblanc"]].forEach(([a, c]) => { const [u, v] = q(a); s += L(x, y, u, v, "p") + E(u, v, 5, 5, c); }); return s + E(196, 88, 5, 5, "ptrouge") + T(207, 92, "axe du cylindre −", "start") + E(196, 108, 5, 5, "ptblanc") + T(207, 112, "axe du cylindre +", "start"); }],
    "U5-016": ["En faible lumière l'œil accommode un peu : l'image passe en avant de la rétine.", () => oeilRayons(200, -14) + oeil(200, { bombe: 1 }) + P("M40 16a11 11 0 1 0 10 14a9 9 0 0 1 -10 -14Z", "a") + T(200, 118, "un peu en avant de la rétine", "middle", "fort")],
    "U5-020": ["Objet proche : le cristallin se bombe et l'image se forme sur la rétine.", () => oeilRayons(220, 0, { depuis: 70 }) + oeil(220, { bombe: 1, cristallin: "ag" }) + T(70, Y + 24, "objet proche") + T(212, 118, "le cristallin se bombe", "middle", "fort")],
    "U5-021": ["Le remotum : le point vu net sans accommoder.", () => oeilRayons(240, 0, { depuis: 40 }) + oeil(240) + T(46, Y + 24, "remotum", "middle", "fort") + T(230, 118, "n'accommode pas")],
    "U5-022": ["Le proximum : le point le plus proche vu net, accommodation au maximum.", () => oeilRayons(230, 0, { depuis: 116 }) + oeil(230, { bombe: 1, cristallin: "ag" }) + T(112, Y + 24, "proximum", "middle", "fort") + T(224, 118, "accommode au maximum")],
    "U5-023": ["Le parcours va du remotum au proximum, devant l'œil.", () => axe(12, 300) + R(54, Y - 9, 106, 18, "a", 4) + oeil(256) + pt(54, Y) + pt(160, Y) + T(54, Y + 28, "remotum") + T(160, Y + 28, "proximum") + T(107, Y - 18, "vision nette", "middle", "fort")],
    "U5-026": ["Homonyme : l'image de chaque œil est de son côté. Croisée : elle est du côté opposé.", () => [[84, 1, "homonyme (éso)"], [236, -1, "croisée (exo)"]].map(([x, k, s]) => E(x - 28, 78, 13) + E(x + 28, 78, 13) + T(x - 28, 82, "G") + T(x + 28, 82, "D") + L(x - 28, 62, x - 28 * k, 32, "r") + L(x + 28, 62, x + 28 * k, 32, "bleu") + E(x - 28 * k, 24, 6, 6, "ptrouge2") + E(x + 28 * k, 24, 6, 6, "ptbleu") + T(x, 114, s, "middle", "fort")).join("")],
    "U5-030": ["Phorie : l'œil dévie seulement sous le cache.", () => paire(84, 0, 0, "deux yeux ouverts") + globe(210, 86, 0, 62) + globe(262, 86, 22, 40, "bleu") + cache(266, 40) + T(236, 122, "sous un cache : dévie", "middle", "fort")],
    "U5-031": ["Tropie : un œil ne fixe pas, même les deux yeux ouverts.", () => pt(134, 14) + globe(134, 90, 0, 68) + globe(190, 90, 24, 68, "bleu") + T(226, 50, "ne fixe pas", "start") + T(226, 65, "l'objet", "start") + T(126, 18, "objet", "end")],
    "U5-032": ["Éso : vers le nez. Exo : vers les tempes. Hyper : un œil plus haut que l'autre.", () => paire(56, 20, -20, "éso") + paire(166, -20, 20, "exo") + E(248, 66, 14, 9) + E(248, 66, 4, 4, "a") + E(292, 66, 14, 9) + E(292, 60, 4, 4, "ag") + L(238, 66, 306, 66, "p") + T(270, 122, "hyper")],
    "U5-035": ["L'image tombe à côté de la fovéa, mais dans l'aire de Panum.", () => E(120, 58, 50, 38, "a") + pt(120, 58) + pt(140, 52, "image") + T(120, 78, "fovéa") + L(144, 50, 192, 38, "f") + T(196, 42, "image, un peu à côté", "start") + L(166, 76, 192, 88, "f") + T(196, 92, "aire de Panum", "start", "fort")],
    "U5-037": ["On augmente les prismes : flou, puis bris. On les diminue : recouvrement.", () => F(24, 44, 300, 44, "f") + [[130, "flou"], [240, "bris"]].map(([x, s]) => L(x, 36, x, 52, "g") + T(x, 28, s, "middle", "fort")).join("") + T(70, 62, "net et simple") + T(185, 62, "flou, simple") + T(272, 62, "double") + F(240, 88, 170, 88, "r") + L(170, 80, 170, 96, "g") + T(166, 116, "recouvrement", "middle", "fort") + T(246, 92, "on diminue", "start")],
    "U5-038": ["Percival : la demande est dans le tiers central entre les deux points de flou.", () => [0, 1, 2].map(i => R(40 + i * 80, 40, 80, 26, i === 1 ? "ag" : "v")).join("") + L(40, 32, 40, 74, "g") + L(280, 32, 280, 74, "g") + T(40, 26, "flou") + T(280, 26, "flou") + pt(150, 53) + L(150, 56, 150, 84, "f") + T(150, 98, "demande : dans le tiers central", "middle", "fort") + T(160, 118, "critère de Percival")],
    "U5-040": ["Les deux yeux voient le même anneau avec deux tailles différentes.", () => E(100, 54, 26, 26, "g") + E(220, 54, 34, 34, "g") + L(100, 28, 220, 28, "p") + L(100, 80, 220, 80, "p") + T(100, 112, "image OD") + T(220, 112, "image OG")],
    "U5-043": ["Loin du centre optique, le verre dévie le rayon comme un prisme.", prentice],
    "U5-044": ["L'oxygène traverse une lentille d'épaisseur e et de perméabilité Dk.", () => R(60, 46, 200, 30, "a", 4) + [100, 140, 180, 220].map(x => F(x, 18, x, 98, "r")).join("") + T(84, 26, "O₂", "end", "fort") + F(272, 46, 272, 76, "g") + F(272, 76, 272, 46, "g") + T(281, 65, "e", "start", "fort") + T(54, 65, "Dk", "end", "fort") + T(160, 120, "cornée")],
    "U5-049": ["De l'air vers la cornée : couche lipidique, aqueuse, mucinique.", () => barre(70, 22, 180, 16, "a", "lipidique") + barre(70, 38, 180, 42, "larmes", "aqueuse") + barre(70, 80, 180, 16, "a", "mucinique") + T(160, 14, "air") + T(160, 114, "cornée")],
    "U5-051": ["La couche de larmes entre la lentille et la cornée.", () => { const u = [...Array(21)].map((_, i) => -1 + i / 10), c = u.map(v => [160 + 100 * v, 62 + 40 * v * v]), l = u.map(v => [160 + 100 * v, 46 + 50 * v * v]); return P(poly(l) + "L" + c.slice().reverse().map(p => p.join(" ")).join("L") + "Z", "larmes") + P(poly(c)) + P(poly(l), "g") + T(160, 36, "lentille") + T(160, 58, "larmes", "middle", "fort") + T(160, 84, "cornée"); }],
    "U5-054": ["Plate : appui au centre. Serrée : réservoir au centre. Alignée : film régulier.", () => adaptation(56, u => 11 * u * u, "plate") + adaptation(160, u => 11 * (1 - u * u), "serrée") + adaptation(264, () => 3, "alignée")],
    "U5-056": ["Le cristallin opaque arrête une partie de la lumière.", () => axe(12, 200) + [-12, 0, 12].map(k => rayon([[60, Y + k], [198, Y + k]]) + sens(60, Y + k, 198, Y + k)).join("") + oeil(220, { cristallin: "noir" }) + T(200, 118, "cristallin opaque", "middle", "fort")],
    "U5-063": ["Aphaque : sans cristallin. Pseudophaque : avec un implant.", () => oeil(90, { cristallin: 0 }) + oeil(240, { cristallin: "ag" }) + T(80, 118, "aphaque : sans") + T(236, 118, "pseudophaque : implant", "middle", "fort")],
    "U5-064": ["Les deux yeux convergent sur le point le plus proche encore vu simple.", () => { const a = Math.atan2(40, 58) / deg; return globe(120, 96, a, 66) + globe(200, 96, -a, 66) + pt(160, 38) + T(172, 34, "PPC : encore simple", "start", "fort"); }],
    "U5-067": ["Test de Worth : un rouge, deux verts, un blanc, vus avec un filtre rouge et un filtre vert.", () => P("M88 14l12 12l-12 12l-12 -12Z", "ptrouge") + [48, 128].map(x => P(`M${x - 11} 58h22M${x} 47v22`, "vert")).join("") + E(88, 92, 11, 11, "ptblanc") + E(214, 54, 24, 20, "ptrouge3") + E(270, 54, 24, 20, "ptvert3") + P("M238 52q4 -6 8 0") + T(214, 94, "filtre rouge") + T(276, 110, "filtre vert")],
    "U5-017": ["Deux points séparés par le plus petit angle visible.", () => deuxPoints("angle minimal")],
    // ===== Éco =====
    "U3-001": ["Le prix de vente hors taxes est fait du coût d'achat et de la marge.", () => marge()],
    "U3-002": ["Taux de marque : la marge comparée au prix de vente.", () => marge("vente")],
    "U3-003": ["Taux de marge : la marge comparée au coût d'achat.", () => marge("achat")],
    "U3-005": ["TVA collectée moins TVA déductible égale TVA à décaisser.", () => barre(30, 26, 260, 30, "v", "TVA collectée (clients)") + barre(30, 64, 160, 30, "v", "déductible (achats)") + barre(190, 64, 100, 30, "ag", "à décaisser", true) + T(240, 114, "pour l'État")],
    "U3-014": ["La droite passe au plus près des ventes passées, puis se prolonge.", () => ajustement() + courbe(mc, 280, 300, "p", 2) + T(150, 124, "années") + T(48, 18, "CA", "start")],
    "U3-024": ["Les charges fixes restent les mêmes, les charges variables montent avec l'activité.", () => repere() + L(34, 74, 280, 74, "bleu") + L(34, 108, 280, 26, "r") + T(276, 90, "fixes", "end", "fort") + T(236, 30, "variables", "end", "fort") + T(280, 124, "activité", "end")],
    "U3-027": ["Le seuil de rentabilité : le chiffre d'affaires couvre juste les charges.", seuil],
    "U3-028": ["Le point mort est la date où le seuil est atteint.", () => R(30, 48, 170, 20, "v") + R(200, 48, 90, 20, "ag") + L(200, 36, 200, 80, "g") + T(200, 28, "point mort", "middle", "fort") + T(115, 62, "on couvre les charges") + T(245, 62, "bénéfice") + T(34, 90, "janvier", "start") + T(290, 90, "décembre", "end")],
    "U3-030": ["À l'actif ce que l'entreprise possède, au passif comment c'est financé.", () => R(40, 30, 118, 74, "a", 4) + R(162, 30, 118, 74, "v", 4) + T(99, 22, "ACTIF", "middle", "fort") + T(221, 22, "PASSIF", "middle", "fort") + T(99, 64, "ce qu'elle") + T(99, 79, "possède") + T(221, 64, "comment") + T(221, 79, "c'est financé")],
    "U3-033": ["Les ressources stables dépassent les emplois stables : la différence est le fonds de roulement.", () => colonne(40, 116, [[62, "v", "emplois stables"], [36, "ag", "FRNG", true]]) + colonne(164, 116, [[98, "v", "ressources stables"]])],
    "U3-034": ["Stocks et créances moins dettes d'exploitation : la différence est le besoin.", () => colonne(40, 116, [[44, "v", "stocks"], [54, "v", "créances clients"]]) + colonne(164, 116, [[58, "v", "dettes d'exploit."], [40, "ag", "BFR", true]])],
    "U3-035": ["Trésorerie nette : fonds de roulement moins besoin en fonds de roulement.", () => barre(30, 26, 260, 30, "v", "FRNG") + barre(30, 64, 170, 30, "v", "BFR") + barre(200, 64, 90, 30, "ag", "trésorerie", true)],
    "U3-036": ["De la marge commerciale au résultat net, on retire des charges à chaque étape.", () => [["marge com.", 88], ["VA", 70], ["EBE", 50], ["exploit.", 38], ["net", 24]].map(([s, h], i) => barre(22 + i * 57, 104 - h, 50, h, i === 4 ? "ag" : "a", "") + T(47 + i * 57, 120, s)).join("")],
    "U3-044": ["La valeur du bien baisse chaque année de la durée d'utilisation.", () => repere() + [90, 72, 54, 36, 18].map((h, i) => barre(46 + i * 48, 108 - h, 38, h, "a", "")).join("") + T(270, 32, "valeur du bien", "end", "fort") + T(165, 124, "années")],
    "U3-045": ["Valeur d'achat moins amortissements cumulés égale valeur nette.", () => barre(30, 26, 260, 30, "v", "valeur d'achat") + barre(30, 64, 160, 30, "v", "amortissements cumulés") + barre(190, 64, 100, 30, "ag", "VNC", true)],
    "U3-046": ["Chaque année la même somme : la part d'intérêts baisse, la part de capital monte.", () => [40, 33, 25, 17, 9].map((k, i) => barre(38 + i * 34, 18, 26, k, "ag", "") + barre(38 + i * 34, 18 + k, 26, 84 - k, "v", "")).join("") + T(222, 36, "intérêts", "start", "fort") + T(222, 84, "capital", "start") + T(118, 120, "années")],
    "U3-054": ["Le net est le brut moins les cotisations salariales. Le coût est le brut plus les cotisations patronales.", () => barre(30, 14, 140, 26, "ag", "net", true) + barre(30, 48, 180, 26, "a", "brut", true) + barre(30, 82, 262, 26, "ag", "coût employeur", true) + T(176, 31, "− cot. salariales", "start") + T(216, 65, "+ cot. patronales", "start")],
    // ===== OGP =====
    "U42-004": ["Les rayons parallèles à l'axe convergent en F'.", foyerImage],
    "U42-005": ["Les rayons issus de F ressortent parallèles à l'axe.", foyerObjet],
    "U42-007": ["Objet à deux fois la focale : image de même taille, renversée.", () => axe(12, 308) + lentille(160, 44) + F(40, Y, 40, Y - 26, "g") + F(280, Y, 280, Y + 26, "g") + rayon([[40, Y - 26], [160, Y - 26], [280, Y + 26]]) + rayon([[40, Y - 26], [280, Y + 26]]) + T(40, Y + 18, "objet") + T(280, Y - 10, "image") + T(160, 124, "même taille, renversée", "middle", "fort")],
    "U42-008": ["Le grandissement compare la taille de l'image à celle de l'objet.", () => { const f = 42, p = 66, q = 1 / (1 / f - 1 / p), h = 22, h2 = h * q / p, x = 130; return axe(12, 308) + lentille(x, 44) + F(x - p, Y, x - p, Y - h, "g") + F(x + q, Y, x + q, Y + h2, "g") + rayon([[x - p, Y - h], [x, Y - h], [x + q, Y + h2]]) + rayon([[x - p, Y - h], [x + q, Y + h2]]) + T(x - p - 8, Y - 8, "AB", "end", "fort") + T(x + q + 8, Y + 26, "A'B'", "start", "fort"); }],
    "U42-009": ["Image réelle : les rayons se croisent. Image virtuelle : seuls leurs prolongements se croisent.", reelleVirtuelle],
    "U42-010": ["L'œil voit net à l'infini sans effort.", () => oeilRayons(210, 0) + oeil(210) + T(206, 118, "sans accommoder", "middle", "fort")],
    "U42-016": ["Un faisceau parallèle entre, un faisceau parallèle ressort.", afocal],
    "U42-017": ["Lunette de Kepler : deux lentilles convergentes, foyers confondus.", () => lunette(false)],
    "U42-018": ["Lunette de Galilée : objectif convergent, oculaire divergent, lunette courte.", () => lunette(true)],
    "U42-020": ["Une convergente puis une divergente : grande focale dans un tube court.", () => { const x1 = 60, f1 = 110, e = 70, x2 = x1 + e, k = 30, k2 = k * (1 - e / f1), d2 = -70, s = 1 / (1 / (f1 - e) + 1 / d2), xf = x2 + s; return axe(12, 308) + lentille(x1, 40) + lentille(x2, 24, true) + [1, -1].map(v => rayon([[14, Y + v * k], [x1, Y + v * k], [x2, Y + v * k2], [xf, Y]])).join("") + pt(xf, Y) + T(xf, Y + 22, "F'", "middle", "fort") + T(x1, 118, "convergente") + T(x2 + 14, 118, "divergente"); }],
    "U42-022": ["Un prisme dévie plus le bleu que le rouge.", () => P("M130 14L182 104L78 104Z", "a") + rayon([[20, 84], [102, 62]]) + rayon([[102, 62], [157, 60], [290, 88]], "rouge") + rayon([[102, 62], [159, 64], [280, 112]], "bleu") + T(284, 76, "rouge", "start") + T(250, 124, "bleu") + T(22, 66, "blanc", "start")],
    "U42-025": ["Chaque couleur a son propre foyer : le bleu plus près que le rouge.", chromatique],
    "U42-027": ["Une convergente et une divergente donnent la même focale à deux couleurs.", achromat],
    "U42-028": ["Le diaphragme d'ouverture limite la largeur des faisceaux.", () => axe(12, 308) + L(150, 8, 150, Y - 18, "noirl") + L(150, Y + 18, 150, 116, "noirl") + lentille(120, 44) + [-34, 34].map(k => rayon([[16, Y + k], [120, Y + k], [150, Y + k * (1 - 30 / 150)]], "p")).join("") + [-20, 0, 20].map(k => rayon([[16, Y + k], [120, Y + k], [270, Y]])).join("") + T(158, 20, "diaphragme d'ouverture", "start", "fort")],
    "U42-033": ["Au centre, le champ de pleine lumière.", () => champ("pleine")],
    "U42-034": ["Le champ moyen, au milieu du contour.", () => champ("moyen")],
    "U42-035": ["Autour de la pleine lumière, le contour s'assombrit jusqu'au bord.", () => champ("contour")],
    "U42-037": ["Les coins de l'image sont sombres.", () => { let s = R(90, 12, 140, 92, "lumiere", 2); [[90, 12, 1, 1], [230, 12, -1, 1], [90, 104, 1, -1], [230, 104, -1, -1]].forEach(([x, y, a, b]) => { [38, 28, 18].forEach(r => { s += P(`M${x} ${y}h${a * r}q${-a * r * 0.7} ${b * r * 0.3} ${-a * r} ${b * r}Z`, "ombre"); }); }); return s + T(160, 62, "bords sombres", "middle", "fort"); }],
    "U42-038": ["N est la focale divisée par le diamètre de la pupille d'entrée.", () => axe(12, 308) + lentille(110, 34) + parallele(110, 150, [-30, 30], 24) + pt(260, Y) + T(262, Y - 10, "F'") + F(76, Y - 2, 76, Y - 29, "g") + F(76, Y + 2, 76, Y + 29, "g") + T(68, Y + 18, "D", "end", "fort") + F(114, 112, 258, 112, "g") + F(258, 112, 114, 112, "g") + T(186, 106, "f'", "middle", "fort")],
    "U42-039": ["À travers une petite ouverture, la lumière s'étale.", () => L(110, 8, 110, 54, "noirl") + L(110, 70, 110, 116, "noirl") + [-5, 0, 5].map(k => rayon([[20, Y + k], [108, Y + k]])).join("") + [16, 30, 44, 58].map(r => P(`M${n(110 + r * Math.cos(0.75))} ${n(Y - r * Math.sin(0.75))}A${r} ${r} 0 0 1 ${n(110 + r * Math.cos(0.75))} ${n(Y + r * Math.sin(0.75))}`, "r")).join("") + E(240, Y, 32, 32, "f") + E(240, Y, 22, 22, "a") + E(240, Y, 13, 13, "ag") + T(240, 114, "une tache, pas un point", "middle", "fort")],
    "U42-040": ["Le plus petit écart entre deux points encore vus séparés.", () => deuxPoints("limite")],
    "U42-041": ["L'œil sépare deux points sous une minute d'arc.", () => deuxPoints("1 minute d'arc")],
    "U42-042": ["Deux images sur deux pixels différents.", () => [0, 1, 2, 3, 4, 5].map(i => R(70 + i * 30, 44, 30, 30, i === 1 || i === 4 ? "ag" : "t")).join("") + pt(115, 59) + pt(205, 59) + T(160, 34, "pixels du capteur") + T(160, 98, "deux pixels différents : séparés", "middle", "fort")],
    "U42-043": ["La lumière se partage entre réflexion et transmission.", () => L(30, 66, 290, 66, "g") + rayon([[90, 14], [160, 66]]) + sens(90, 14, 160, 66) + rayon([[160, 66], [230, 14]]) + sens(160, 66, 230, 14) + rayon([[160, 66], [196, 118]]) + sens(160, 66, 196, 118) + T(216, 50, "réfléchie : R", "start") + T(200, 100, "transmise : T", "start")],
    "U42-044": ["Les deux ondes réfléchies, sur la couche et sur le verre, s'annulent.", () => R(20, 60, 150, 16, "a") + R(20, 76, 150, 42, "v") + T(34, 72, "couche", "start") + T(34, 104, "verre", "start") + rayon([[60, 14], [96, 60], [84 + 24, 76]]) + rayon([[96, 60], [132, 14]]) + rayon([[108, 76], [120, 60], [156, 14]], "bleu") + courbe(x => 32 - 9 * Math.sin((x - 190) / 110 * 4 * Math.PI), 190, 300) + courbe(x => 58 + 9 * Math.sin((x - 190) / 110 * 4 * Math.PI), 190, 300, "bleu") + L(190, 88, 300, 88, "g") + T(245, 110, "elles s'annulent", "middle", "fort")],
    "U42-046": ["En phase, les ondes s'additionnent. En opposition de phase, elles s'annulent.", () => interference(0, 0, "en phase", 18) + interference(0, Math.PI, "en opposition", 174)],
    "U42-050": ["Le pas a est la distance entre deux traits.", () => [...Array(9)].map((_, i) => L(64 + i * 24, 16, 64 + i * 24, 78, i === 3 || i === 4 ? "g" : "t")).join("") + F(124, 92, 135, 92, "f") + F(172, 92, 161, 92, "f") + T(148, 114, "pas a", "middle", "fort")],
    "U42-052": ["La vibration va dans toutes les directions au hasard.", () => axe(40, 280, 56) + [0, 30, 60, 90, 120, 150].map(a => vib(160, a, 36)).join("") + T(160, 116, "aucune direction privilégiée", "middle", "fort")],
    "U42-054": ["Seule la vibration parallèle au filtre passe.", () => axe(16, 304, 56) + [0, 45, 90, 135].map(a => vib(60, a, 24)).join("") + polar(160, 0, "polariseur") + vib(256, 0, 24)],
    "U42-055": ["L'intensité dépend de l'angle entre la polarisation et l'analyseur.", () => axe(16, 304, 56) + vib(60, 0, 30) + polar(160, 40, "analyseur") + L(160, 56, 160, 18, "p") + T(172, 18, "θ", "start", "fort") + vib(256, 40, 30 * Math.cos(40 * deg)) + T(60, 110, "I₀", "middle", "fort") + T(262, 110, "I₀ cos² θ", "middle", "fort")],
    "U42-056": ["À l'angle de Brewster, le rayon réfléchi et le rayon réfracté sont perpendiculaires.", () => { const i = Math.atan(1.5), r = Math.asin(Math.sin(i) / 1.5), x = 150, y = 60, l = 62, q = 9, a = [Math.sin(i), -Math.cos(i)], b = [Math.sin(r), Math.cos(r)]; return R(30, y, 240, 60, "a") + L(x, 8, x, 118, "p") + rayon([[x - l * Math.sin(i), y - l * Math.cos(i)], [x, y]]) + sens(x - l * Math.sin(i), y - l * Math.cos(i), x, y) + rayon([[x, y], [x + l * a[0], y + l * a[1]]], "g") + rayon([[x, y], [x + l * b[0], y + l * b[1]]]) + P(poly([[x + q * a[0], y + q * a[1]], [x + q * (a[0] + b[0]), y + q * (a[1] + b[1])], [x + q * b[0], y + q * b[1]]]), "f") + T(x - 12, 34, "i<tspan dy='3' font-size='9'>B</tspan>", "end", "fort") + T(208, 32, "polarisée", "start", "fort"); }],
    // ===== ETSO =====
    "U43-001": ["De l'objet à l'image finale, élément après élément.", () => suite(14, 46, "objet AB", "a") + suite(123, 46, "A₁B₁") + suite(232, 46, "A'B'", "ag") + F(90, 63, 120, 63, "r") + F(199, 63, 229, 63, "r") + T(105, 38, "objectif") + T(214, 38, "oculaire") + T(160, 108, "dans l'ordre de la lumière", "middle", "fort")],
    "U43-002": ["Les rayons parallèles convergent en F' ; ceux issus de F ressortent parallèles.", () => { const x = 160, f = 75; return axe(12, 308) + lentille(x, 44) + rayon([[20, Y - 24], [x, Y - 24], [x + f + 45, Y - 24 + 24 * (f + 45) / f]]) + sens(20, Y - 24, x, Y - 24) + rayon([[x - f - 40, Y - 24 * 40 / f], [x, Y + 24], [300, Y + 24]], "bleu") + pt(x - f, Y) + pt(x + f, Y) + T(x - f, Y + 20, "F", "middle", "fort") + T(x + f + 4, Y - 10, "F'", "middle", "fort"); }],
    "U43-003": ["Un faisceau parallèle incliné converge dans le plan focal image.", () => { const x = 110, f = 130, t = 0.17; return axe(12, 308) + lentille(x, 44) + L(x + f, 10, x + f, 112, "p") + [-22, 0, 22].map(k => rayon([[24, Y + k - t * (x - 24)], [x, Y + k], [x + f, Y + t * f]])).join("") + pt(x + f, Y + t * f) + pt(x + f, Y) + T(x + f + 8, Y - 6, "F'", "start", "fort") + T(x + f + 6, 22, "plan focal", "start"); }],
    "U43-004": ["Réelle : les rayons se croisent. Virtuelle : seuls leurs prolongements se croisent.", reelleVirtuelle],
    "U43-005": ["Un faisceau parallèle entre, un faisceau parallèle ressort.", afocal],
    "U43-008": ["La lumière issue du foyer objet ressort en faisceau parallèle.", () => foyerObjet() + T(90, Y - 14, "source")],
    "U43-013": ["Le remotum : le point vu net sans accommoder.", () => oeilRayons(240, 0, { depuis: 40 }) + oeil(240) + T(46, Y + 24, "remotum", "middle", "fort") + T(230, 118, "n'accommode pas")],
    "U43-015": ["L'œil voit net à l'infini sans accommoder.", () => oeilRayons(210, 0) + oeil(210) + T(206, 118, "sans accommoder", "middle", "fort")],
    "U43-016": ["Le cristallin se bombe pour voir net plus près.", () => oeilRayons(220, 0, { depuis: 70 }) + oeil(220, { bombe: 1, cristallin: "ag" }) + T(70, Y + 24, "objet proche") + T(212, 118, "le cristallin se bombe", "middle", "fort")],
    "U43-017": ["Le parcours va du remotum au proximum, devant l'œil.", () => axe(12, 300) + R(54, Y - 9, 106, 18, "a", 4) + oeil(256) + pt(54, Y) + pt(160, Y) + T(54, Y + 28, "remotum") + T(160, Y + 28, "proximum", "middle", "fort") + T(107, Y - 18, "parcours", "middle", "fort")],
    "U43-019": ["Vue du centre du plan des champs, la pupille est le diaphragme sous le plus petit angle.", () => { const d = (x, h, c) => L(x, 10, x, Y - h, c) + L(x, Y + h, x, 114, c); return axe(30, 304) + d(150, 26, "t") + d(236, 18, "noirl") + [1, -1].map(k => rayon([[40, Y], [296, Y + k * 18 * 256 / 196]]) + L(40, Y, 150, Y + k * 26, "p")).join("") + pt(40, Y) + T(244, 22, "pupille", "start", "fort") + T(14, 112, "centre du champ", "start"); }],
    "U43-020": ["Vue du centre de la pupille, la lucarne est le diaphragme sous le plus petit angle.", () => { const d = (x, h, c) => L(x, 10, x, Y - h, c) + L(x, Y + h, x, 114, c); return axe(16, 290) + d(170, 28, "t") + d(84, 18, "noirl") + L(280, Y - 14, 280, Y + 14, "g") + [1, -1].map(k => rayon([[280, Y], [24, Y + k * 18 * 256 / 196]]) + L(280, Y, 170, Y + k * 28, "p")).join("") + pt(280, Y) + T(92, 22, "lucarne", "start", "fort") + T(306, Y + 32, "pupille", "end"); }],
    "U43-024": ["Au centre, le champ de pleine lumière.", () => champ("pleine")],
    "U43-025": ["Le champ total va jusqu'au bord où il ne passe plus aucun rayon.", () => champ("total")],
    "U43-026": ["Le champ moyen, au milieu du contour.", () => champ("moyen")],
    "U43-027": ["Le contour : la couronne autour de la pleine lumière.", () => champ("contour")],
    "U43-030": ["Le faisceau s'appuie sur tout le bord de la pupille.", () => axe(20, 300) + P(`M50 ${Y}L200 ${Y - 32}L200 ${Y + 32}Z`, "a") + rayon([[50, Y], [200, Y - 32], [280, Y - 32 - 17]]) + rayon([[50, Y], [200, Y + 32], [280, Y + 32 + 17]]) + E(200, Y, 9, 32, "g") + pt(50, Y) + T(52, Y + 22, "point objet") + T(214, Y - 8, "pupille", "start", "fort")],
    "U43-035": ["Encastrement : ni rotation, ni translation.", () => liaison(false, false)],
    "U43-036": ["Pivot : rotation seule.", () => liaison(true, false)],
    "U43-037": ["Glissière : translation seule.", () => liaison(false, true)],
    "U43-038": ["Pivot glissant : rotation et translation, indépendantes.", () => liaison(true, true)],
    "U43-039": ["Hélicoïdale : rotation et translation liées par le filetage.", () => liaison(true, true, true)],
    "U43-042": ["La vis tourne, l'écrou avance d'un pas à chaque tour.", vis],
    "U43-044": ["En un tour, l'écrou avance d'un pas.", vis],
    "U43-043": ["Le pignon tourne et fait avancer la crémaillère.", () => { let s = "", x = 150, y = 44; const N = 14, q = []; for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI + Math.PI / 2, w = Math.PI / N; [[25, -0.62], [33, -0.3], [33, 0.3], [25, 0.62]].forEach(([r, k]) => q.push([x + r * Math.cos(a + k * w), y + r * Math.sin(a + k * w)])); } s += P(poly(q) + "Z", "a") + pt(x, y); const pas = 2 * Math.PI * 29 / N, d = []; for (let i = -8; i < 9; i++) { const c = x + (i + 0.5) * pas; d.push([c - pas * 0.31, 81], [c - pas * 0.15, 73], [c + pas * 0.15, 73], [c + pas * 0.31, 81]); } s += P(poly(d) + `L${n(d[d.length - 1][0])} 94L${n(d[0][0])} 94Z`, "v"); return s + P(`M${x + 42} 30a44 44 0 0 0 -28 -24`, "r") + pointe(x + 24, 9, x + 13, 5, "r") + F(150, 108, 200, 108, "bleu") + T(210, 112, "crémaillère", "start", "fort") + T(200, 48, "pignon", "start", "fort"); }],
    "U43-047": ["Un système divergent avant le plan image recule le foyer et allonge la focale.", () => { const x1 = 50, f1 = 150, x2 = 150, k = 30, k2 = k * (1 - (x2 - x1) / f1), s = 50, d = -100, s2 = 1 / (1 / s + 1 / d), xf = x2 + s2; return axe(12, 308) + lentille(x1, 40) + lentille(x2, 24, true) + [1, -1].map(v => rayon([[14, Y + v * k], [x1, Y + v * k], [x2, Y + v * k2], [xf, Y]]) + L(x2, Y + v * k2, x1 + f1, Y, "p")).join("") + pt(x1 + f1, Y, "image") + pt(xf, Y) + T(xf, Y + 22, "nouveau foyer", "middle", "fort") + T(x1, 118, "objectif") + T(x2, 118, "Barlow", "middle", "fort"); }],
    "U43-049": ["Un œil astigmate donne d'un point deux segments perpendiculaires.", () => conoide()],
    "U43-050": ["Le faisceau ne converge pas sur la rétine : il y laisse une tache.", () => oeilRayons(190, -30) + oeil(190) + L(228, Y - 9.5, 228, Y + 9.5, "ag2") + L(232, Y, 250, Y, "f") + T(254, Y + 4, "tache", "start", "fort")],
    "U43-053": ["Direct : même sens que le skiascope. Inverse : sens contraire. Neutre : tout d'un coup.", () => pupilles.map(([s, k], i) => { const x = 58 + i * 102; return E(x, 50, 26, 26, k ? "noir" : "ag") + (k ? P(k > 0 ? `M${x} 24a26 26 0 0 0 0 52Z` : `M${x} 24a26 26 0 0 1 0 52Z`, "reflet") : "") + F(x - 16, 14, x + 16, 14, "f") + (k ? F(x - 14 * k, 90, x + 14 * k, 90, "r") : "") + T(x, 116, s, "middle", "fort"); }).join("")],
    "U43-056": ["Loin du centre optique, le verre dévie le rayon comme un prisme.", prentice],
    "U43-057": ["Rayons proches de l'axe et peu inclinés.", () => axe(12, 308) + lentille(140, 46) + [-10, -4, 4, 10].map(k => rayon([[20, Y + k * 0.4], [140, Y + k], [290, Y - k * 0.3]])).join("") + [-40, 40].map(k => rayon([[40, Y + k * 0.2], [140, Y + k]], "p")).join("") + T(236, 40, "près de l'axe : oui", "middle", "fort") + T(110, 118, "trop loin : non", "end")],
    "U43-058": ["Chaque couleur a son propre foyer : le bleu plus près que le rouge.", chromatique],
    "U43-059": ["Les rayons du bord convergent avant ceux du centre.", () => axe(12, 308) + P(`M100 ${Y - 46}Q130 ${Y} 100 ${Y + 46}Q70 ${Y} 100 ${Y - 46}Z`, "a") + [-38, 38].map(k => rayon([[16, Y + k], [100, Y + k], [205, Y], [250, Y - k * 45 / 105]], "bleu")).join("") + [-14, 14].map(k => rayon([[16, Y + k], [100, Y + k], [262, Y], [300, Y - k * 38 / 162]])).join("") + pt(205, Y, "ptbleu") + pt(262, Y) + T(200, 116, "bord") + T(270, 90, "centre")],
    "U43-060": ["Crown convergent et flint divergent : même foyer pour deux couleurs.", achromat],
    // ===== Maths =====
    "U41-003": ["Les termes de la suite se rapprochent de ℓ.", () => repere() + L(34, 34, 296, 34, "p") + [...Array(11)].map((_, i) => pt(50 + i * 23, 34 + 66 * Math.pow(0.68, i))).join("") + T(26, 38, "ℓ", "middle", "fort") + T(290, 124, "n")],
    "U41-004": ["f'(a) est la pente de la tangente au point d'abscisse a.", () => tangente(true)],
    "U41-007": ["La tangente touche la courbe au point d'abscisse a, avec la même pente.", () => tangente()],
    "U41-005": ["Croissante quand la courbe monte, décroissante quand elle descend.", () => { const f = x => 100 - 80 * Math.sin((x - 40) / 230 * Math.PI) ** 1; return repere() + courbe(f, 40, 155, "r") + courbe(f, 155, 270, "bleu") + T(82, 20, "croissante", "middle", "fort") + T(212, 20, "décroissante", "start", "fort"); }],
    "U41-006": ["La courbe se rapproche de la droite y = ℓ.", () => repere() + L(34, 78, 296, 78, "p") + courbe(x => 78 - 62 * Math.exp(-(x - 40) / 48), 40, 292) + T(26, 82, "ℓ", "middle", "fort") + T(236, 68, "y = ℓ", "middle", "fort")],
    "U41-010": ["L'intégrale est l'aire sous la courbe, de a à b.", () => { const f = x => 62 - 26 * Math.sin((x - 40) / 70); return repere() + aire(f, 90, 220, 108, "a") + courbe(f, 44, 280) + T(90, 124, "a") + T(220, 124, "b") + T(156, 90, "F(b) − F(a)", "middle", "fort"); }],
    "U41-011": ["Le rectangle de même aire a pour hauteur la valeur moyenne.", () => { const f = x => 62 - 26 * Math.sin((x - 40) / 70), N = 400; let m = 0; for (let i = 0; i < N; i++) m += f(90 + 130 * (i + 0.5) / N) / N; return repere() + R(90, m, 130, 108 - m, "a") + courbe(f, 44, 280) + L(34, m, 220, m, "p") + T(90, 124, "a") + T(220, 124, "b") + T(155, 92, "même aire", "middle", "fort") + T(226, m + 4, "moyenne", "start", "fort"); }],
    "U41-014": ["Une droite passe au plus près des points.", () => ajustement()],
    "U41-015": ["Points alignés : r proche de 1. Points dispersés : r proche de 0.", () => [[24, 40], [44, 34], [66, 26], [88, 21], [108, 12]].map(([x, y]) => pt(x + 12, y * 2 + 6)).join("") + L(28, 90, 130, 24, "f") + [[196, 40], [216, 78], [236, 30], [252, 84], [270, 50], [288, 72], [228, 56]].map(([x, y]) => pt(x, y)).join("") + L(160, 12, 160, 100, "f") + T(80, 118, "r proche de 1", "middle", "fort") + T(240, 118, "r proche de 0", "middle", "fort")],
    "U41-016": ["La droite rend minimale la somme des carrés des écarts verticaux.", () => ajustement(true) + T(210, 96, "écarts verticaux", "middle", "fort")],
    "U41-020": ["Arbre de probabilités : la branche de A vers B porte la probabilité de B sachant A.", arbre],
    "U41-022": ["On additionne les deux chemins qui mènent à B.", arbre],
    "U41-026": ["Courbe en cloche, symétrique autour de μ.", () => { const f = cloche(160, 42, 78); return axe(24, 300, 100) + aire(f, 118, 202, 100) + courbe(f, 30, 290) + L(160, 100, 160, 22, "p") + T(160, 118, "μ", "middle", "fort") + T(118, 118, "μ − σ") + T(202, 118, "μ + σ"); }],
    "U41-028": ["Chaque bâton entier devient un intervalle d'une demi-unité de chaque côté.", () => { const f = cloche(160, 52, 74); return axe(24, 300, 100) + [-3, -2, -1, 0, 1, 2, 3].map(i => R(160 + i * 36 - 18, f(160 + i * 36), 36, 100 - f(160 + i * 36), i === 1 ? "ag" : "a")).join("") + courbe(f, 30, 290) + T(196, 116, "k", "middle", "fort") + T(172, 116, "−0,5", "end") + T(220, 116, "+0,5", "start"); }],
    "U41-029": ["La probabilité que la durée dépasse t décroît vers zéro.", () => { const f = x => 108 - 86 * Math.exp(-(x - 34) / 62); return repere() + aire(f, 34, 120, 108) + courbe(f, 34, 294) + T(120, 124, "t", "middle", "fort") + T(72, 96, "P(T ≤ t)", "middle", "fort"); }],
    "U41-031": ["Même chance partout entre a et b.", () => repere() + R(90, 48, 140, 60, "a") + L(90, 48, 230, 48, "r") + T(90, 124, "a", "middle", "fort") + T(230, 124, "b", "middle", "fort") + T(160, 82, "même chance")],
    "U41-033": ["Sur vingt échantillons, environ dix-neuf intervalles contiennent la vraie valeur p.", () => { const d = [4, -9, 12, -3, 7, -14, 2, 9, -6, 15, -11, 5, 34, -2, 10, -7, 1, -13, 6, -4]; return L(160, 8, 160, 104, "p") + d.map((v, i) => L(160 + v - 22, 10 + i * 4.8, 160 + v + 22, 10 + i * 4.8, Math.abs(v) > 22 ? "rouge" : "r")).join("") + T(160, 120, "p", "middle", "fort") + T(230, 72, "raté", "start") + T(60, 60, "19 sur 20", "middle", "fort"); }],
    "U41-035": ["Bilatéral : rejet des deux côtés. Unilatéral : rejet d'un seul côté.", () => [[84, 1], [236, 0]].map(([m, bi]) => { const f = cloche(m, 24, 70), z = bi ? 47 : 39.5; return axe(m - 70, m + 70, 100) + (bi ? aire(f, m - 70, m - z, 100, "rejet") : "") + aire(f, m + z, m + 70, 100, "rejet") + courbe(f, m - 70, m + 70) + T(m, 118, bi ? "bilatéral" : "unilatéral", "middle", "fort"); }).join("")],
    "U41-036": ["Le risque est l'aire des zones de rejet quand H0 est vraie.", () => rejet("5 % en tout")],
    "U41-038": ["Si la valeur observée tombe dans une zone de rejet, on rejette H0.", () => rejet("rejet")]
  };
  function tangente(pente) { const f = x => 106 - 0.0016 * (x - 34) ** 2, a = 170, p = -2 * 0.0016 * (a - 34); const t = x => f(a) + p * (x - a); return repere() + courbe(f, 34, 266) + courbe(t, 108, 262, "g", 2) + pt(a, f(a)) + L(a, f(a), a, 108, "p") + T(a, 124, "a", "middle", "fort") + (pente ? L(200, t(200), 250, t(200), "p") + L(250, t(200), 250, t(250), "p") + T(256, (t(200) + t(250)) / 2 + 8, "f'(a)", "start", "fort") + T(225, t(200) + 14, "1") : T(100, 46, "même pente", "middle", "fort")); }
  function rejet(s) { const f = cloche(160, 42, 78); return axe(20, 300, 100) + aire(f, 24, 160 - 82, 100, "rejet") + aire(f, 160 + 82, 296, 100, "rejet") + courbe(f, 24, 296) + T(160, 80, "on garde H0") + T(160, 120, s === "rejet" ? "on rejette H0 aux deux bouts" : "les deux bouts : 5 % en tout", "middle", "fort"); }

  // Les mêmes outils pour les schémas des corrections du QCM (schemas-questions-<épreuve>.js)
  window.SchemaOutils = { n, L, P, R, E, T, pt, poly, pointe, F, rayon, sens, Y, axe, lentille, deg, oeil, oeilRayons, globe, cache, conoide, adaptation, barre, repere, courbe, marge, champ, cloche, aire, ajustement, reelleVirtuelle, foyerImage, foyerObjet, lunette, afocal, chromatique, achromat, prentice, deuxPoints, signe, liaison, vis, interference, polar, vib, suite, arbre, seuil, colonne, paire, tangente, rejet, definition: id => S[id.replace(/^D-/, "")] };
  window.schemaDefinition = id => {
    const s = S[String(id).replace(/^D-/, "")];
    if (!s) return null;
    const d = document.createElement("div");
    d.innerHTML = `<svg viewBox="0 0 320 130" class="sd" role="img" aria-label="${s[0].replace(/"/g, "&quot;")}">${s[1]()}</svg>`;
    return d.firstChild;
  };
  window.SCHEMAS_DEFINITIONS = Object.keys(S).map(k => "D-" + k);
})();
