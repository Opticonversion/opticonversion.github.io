// Schémas des définitions : U41. Objets communs : schemas-objets.js (window.Objets), chargé avant.
// Chaque dessin montre ce que le mot veut dire. Courbes, droites de régression, moyennes et aires sont calculées.
// Contrôle : node notes/tests/tester-schemas-questions.js D-U41 <dossier> [planche] [nuit]
(function () {
  const O = window.Objets, n = O.n, T = O.texte;
  // ---------- Traits et blocs. Couleurs : bleu (courbe), or (seconde courbe, asymptote), vert (tangente), rouge (ce qui compte), faible (axes) ----------
  const D = (d, c, e = 3, t) => `<path d="${d}" class="so-l${c ? " so-l-" + c : ""}" stroke-width="${e}"${t ? ` stroke-dasharray="${t}"` : ""}/>`;
  const L = (x1, y1, x2, y2, c = "faible", e = 1.4, t) => D(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, c, e, t);
  const F = (x1, y1, x2, y2, c = "faible", e = 2.2) => O.fleche(x1, y1, x2, y2, c, e);
  const R = (x, y, w, h, c, rx = 3) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" class="so-b-${c}"/>`;
  const pt = (x, y, c = "bleu", r = 4) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" class="so-f-${c}" stroke="#fff" stroke-width="1.4"/>`;
  const chemin = p => "M" + p.map(k => n(k[0]) + " " + n(k[1])).join("L");
  const zone = (d, c) => `<path d="${d}" class="${c === "rejet" ? "so-f-rouge" : "so-lum" + (c ? " so-lum-" + c : "")}"${c === "rejet" ? ' fill-opacity=".85"' : ""}/>`;
  const bas = (t, y = 122) => O.pastille(y, t);
  // Un repère : x de x0 à x1, y de y0 à y1, dans le cadre u, v (gauche, droite), h, b (haut, bas)
  function rep(x0, x1, y0, y1, o = {}) {
    const { u = 26, v = 300, h = 12, b = 100 } = o, X = x => u + (x - x0) / (x1 - x0) * (v - u), Y = y => b - (y - y0) / (y1 - y0) * (b - h);
    const pts = (f, a, c, N = 70) => [...Array(N + 1)].map((_, i) => { const x = a + (c - a) * i / N; return [X(x), Y(f(x))]; });
    return { X, Y,
      c: (f, a = x0, c = x1, cl = "bleu", e = 3.4, t) => D(chemin(pts(f, a, c)), cl, e, t),
      aire: (f, a, c, cl, k = () => 0) => zone(chemin(pts(f, a, c).concat(pts(k, a, c).reverse())) + "Z", cl),
      axes: (sansY, y = 0) => F(u - (sansY ? 8 : 0), Y(y), v + 10, Y(y)) + (sansY ? "" : F(X(Math.max(x0, 0)), b, X(Math.max(x0, 0)), h - 8)) };
  }
  // ---------- Calculs ----------
  const gauss = (m, s) => x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  const bino = (N, p) => k => { let r = Math.pow(1 - p, N); for (let i = 0; i < k; i++) r *= (N - i) / (i + 1) * p / (1 - p); return r; };
  const regr = (x, y) => { const N = x.length, mx = x.reduce((a, b) => a + b) / N, my = y.reduce((a, b) => a + b) / N, a = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0); return { mx, my, f: t => my + a * (t - mx) }; };
  const moyenne = (f, a, b, N = 2000) => { let s = 0; for (let i = 0; i < N; i++) s += f(a + (b - a) * (i + 0.5) / N); return s / N; };
  // ---------- Petits objets ----------
  const rond = (x, y, r, a) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${a}/>`;
  // Un verre vu de face ; raye : il a un défaut
  const disque = (x, y, r, raye) => rond(x, y, r, raye ? 'fill="#f6b9ad" stroke="#d2432f" stroke-width="1.8"' : 'class="so-verre"') + `<path d="M${n(x - r * 0.6)} ${n(y - r * 0.1)}A${n(r * 0.62)} ${n(r * 0.62)} 0 0 1 ${n(x - r * 0.05)} ${n(y - r * 0.62)}" fill="none" stroke="#fff" stroke-width="${n(r * 0.15)}" stroke-linecap="round"/>` + (raye ? `<path d="M${n(x - r * 0.35)} ${n(y + r * 0.45)}l${n(r * 0.35)} ${n(-r * 0.5)}l${n(r * 0.12)} ${n(r * 0.3)}l${n(r * 0.4)} ${n(-r * 0.6)}" fill="none" stroke="#b5301d" stroke-width="${n(r * 0.17)}" stroke-linecap="round" stroke-linejoin="round"/>` : "");
  // Une tête d'ourson : une personne ; gris : pas concernée
  const ours = (x, y, r, gris) => { const p = gris ? "#b9c0cd" : "#c98a4b", q = gris ? "#e6e9ef" : "#f6dfba", k = gris ? "#5d6880" : "#2a1a12"; return [-1, 1].map(s => rond(x + s * r * 0.72, y - r * 0.68, r * 0.36, `fill="${p}"`)).join("") + rond(x, y, r, `fill="${p}"`) + `<ellipse cx="${n(x)}" cy="${n(y + r * 0.42)}" rx="${n(r * 0.46)}" ry="${n(r * 0.36)}" fill="${q}"/>` + rond(x, y + r * 0.27, r * 0.15, `fill="${k}"`) + [-1, 1].map(s => rond(x + s * r * 0.38, y - r * 0.12, r * 0.12, `fill="${k}"`)).join(""); };
  // Un dé posé en (x, y), de côté c, face k
  const de = (x, y, c, k) => { const g = c * 0.27, P = { 1: [[0, 0]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[k]; return `<g filter="url(#so-ombre)"><rect x="${n(x - c / 2)}" y="${n(y - c / 2)}" width="${c}" height="${c}" rx="${n(c * 0.2)}" fill="#fff" stroke="#7d8698" stroke-width="1.4"/></g>` + P.map(p => rond(x + p[0] * g, y + p[1] * g, c * 0.09, 'fill="#1b2233"')).join(""); };
  // Une cloche et ses zones de rejet. cotes : [gauche, droite]
  const cloche = (g, f, a, b, cotes) => g.aire(f, cotes[0] ? a : -3.4, cotes[1] ? b : 3.4, "vert") + (cotes[0] ? g.aire(f, -3.4, a, "rejet") : "") + (cotes[1] ? g.aire(f, b, 3.4, "rejet") : "") + g.c(f, -3.4, 3.4);
  const phi = gauss(0, 1);
  // Les solutions de y' = −0,5 (y − 4) : même famille pour l'équation et pour la condition initiale
  const sol = y0 => t => 4 + (y0 - 4) * Math.exp(-0.5 * t);

  Object.assign(window.SCHEMAS_DEF = window.SCHEMAS_DEF || {}, {
    // ---------- Suites ----------
    "D-U41-001": ["Quatre termes en barres : pour passer de l'un au suivant, on multiplie toujours par le même nombre q.", () => {
      const u = [20, 30, 45, 67.5], X = i => 52 + i * 72, b = 104; let s = "";
      u.forEach((v, i) => { s += R(X(i) - 20, b - v, 40, v, i ? "bleu" : "sable") + T(X(i), b + 15, "u" + "₀₁₂₃"[i]); if (i < 3) { const y = b - u[i + 1] - 12, m = X(i) + 34; s += D(`M${X(i)} ${n(b - v - 6)}Q${X(i) + 6} ${n(y - 4)} ${n(X(i + 1) - 25)} ${n(y + 14)}`, "vert", 2.8) + D(`M${n(X(i + 1) - 33)} ${n(y + 5)}L${n(X(i + 1) - 25)} ${n(y + 14)}L${n(X(i + 1) - 37)} ${n(y + 16)}`, "vert", 2.8) + T(m - 14, y - 4, "× q", "middle", "fort vert"); } });
      return s + L(14, b, 306, b, "faible", 2.2) + bas("toujours le même multiplicateur, la raison q", 124);
    }, 148],
    "D-U41-003": ["Les termes se rapprochent de ℓ. À partir d'un certain rang, ils restent tous dans une bande étroite autour de ℓ.", () => {
      const f = k => 5 - 4.4 * Math.pow(0.68, k), g = rep(0, 12.4, 0, 6), e = 0.6, N = [...Array(13).keys()].find(k => 5 - f(k) < e);
      return `<rect x="${n(g.X(0))}" y="${n(g.Y(5 + e))}" width="${n(g.X(12.4) - g.X(0))}" height="${n(g.Y(5 - e) - g.Y(5 + e))}" class="so-lum so-lum-vert"/>` + g.axes() + L(g.X(0), g.Y(5), g.X(12.4), g.Y(5), "or", 2.4, "7 5") + T(16, g.Y(5) + 4, "ℓ", "middle", "fort or") + L(g.X(N), g.Y(f(N)), g.X(N), g.Y(0), "faible", 1.4, "2 4") + [...Array(13)].map((_, k) => pt(g.X(k), g.Y(f(k)), k < N ? "bleu" : "vert")).join("") + T(g.X(N) + 7, 92, "à partir de ce rang", "start", "fort") + T(304, 115, "n") + bas("tous les termes suivants sont dans la bande");
    }, 148],
    // ---------- Fonctions ----------
    "D-U41-004": ["La tangente au point d'abscisse a. Quand on avance de 1, elle monte de f'(a) : c'est sa pente.", () => {
      const f = x => 0.32 * x * x + 0.5, p = x => 0.64 * x, a = 1.5, g = rep(0, 4, 0, 4.4, { v: 290 }), y = x => f(a) + p(a) * (x - a);
      return g.axes() + g.c(f, 0, 3.4) + L(g.X(0.75), g.Y(y(0.75)), g.X(3.6), g.Y(y(3.6)), "vert", 3) + L(g.X(a), g.Y(f(a)), g.X(a), 100, "faible", 1.4, "2 4") + F(g.X(a), g.Y(f(a)), g.X(a + 1) - 1, g.Y(f(a)), "", 2.4) + F(g.X(a + 1), g.Y(f(a)), g.X(a + 1), g.Y(y(a + 1)) + 2, "rouge", 3.4) + pt(g.X(a), g.Y(f(a)), "bleu", 4.6) + T(g.X(a + 0.5), g.Y(f(a)) + 15, "1", "middle", "fort") + T(g.X(a + 1) + 13, g.Y(f(a) + 0.35), "f'(a)", "start", "fort rouge") + T(g.X(a), 115, "a", "middle", "fort") + bas("f'(a) : la pente de la tangente en a");
    }, 148],
    "D-U41-005": ["La courbe monte : f est croissante et f' est positive. La courbe descend : f est décroissante et f' est négative.", () => {
      const f = x => Math.sin(x), P = Math.PI / 2, g = rep(-P, 3 * P, -1.1, 1.1, { u: 16, v: 304, h: 10, b: 88 }), m = g.X(P);
      return g.c(f, -P, P, "vert", 4) + g.c(f, P, 3 * P, "rouge", 4) + L(m, g.Y(1), m, 122, "faible", 1.4, "2 4") + pt(m, g.Y(1), "bleu", 4.6) + T(72, 28, "croissante", "middle", "fort vert") + T(250, 28, "décroissante", "middle", "fort rouge") + R(16, 98, m - 18, 24, "vert", 6) + R(m + 2, 98, 302 - m, 24, "rouge", 6) + T((16 + m) / 2, 114.5, "f' > 0", "middle", "fort t-vert") + T((m + 304) / 2, 114.5, "f' < 0", "middle", "fort t-rouge");
    }, 130],
    "D-U41-006": ["La courbe se rapproche de la droite horizontale y = ℓ : l'écart entre les deux tend vers 0.", () => {
      const f = x => 4 - 3.4 * Math.exp(-0.55 * x), g = rep(0, 9, 0, 4.9);
      return g.axes() + [0.6, 1.5, 2.4, 3.3, 4.2, 5.1].map(x => L(g.X(x), g.Y(f(x)), g.X(x), g.Y(4), "vert", 2.6)).join("") + g.c(f) + L(g.X(0), g.Y(4), g.X(9), g.Y(4), "or", 2.6, "7 5") + T(16, g.Y(4) + 4, "ℓ", "middle", "fort or") + T(272, g.Y(4) - 8, "y = ℓ", "middle", "fort or") + T(g.X(2.7), g.Y(1.9), "l'écart tend vers 0", "start", "fort vert") + T(302, 115, "x") + bas("la courbe se stabilise vers ℓ");
    }, 148],
    "D-U41-007": ["La tangente touche la courbe au point d'abscisse a. Vues à la loupe, la courbe et la tangente se confondent.", () => {
      const f = x => 3.6 - 0.42 * (x - 3) ** 2, a = 1.7, p = -0.84 * (a - 3), g = rep(0, 5.4, 0, 4.4, { v: 176, b: 106 }), X = g.X(a), Y = g.Y(f(a)), cx = 254, cy = 60, r = 46, z = 6, y = x => f(a) + p * (x - a);
      const gros = h => chemin([...Array(41)].map((_, i) => { const x = a - 0.55 + 1.1 * i / 40; return [cx + (g.X(x) - X) * z, cy + (g.Y(h(x)) - Y) * z]; }));
      return g.axes() + g.c(f, 0.15, 5.3) + L(g.X(0.1), g.Y(y(0.1)), g.X(2.55), g.Y(y(2.55)), "vert", 3) + L(X, Y, X, 106, "faible", 1.4, "2 4") + pt(X, Y, "rouge", 4.4) + T(X, 121, "a", "middle", "fort") + rond(X, Y, 10, 'class="so-l" stroke-width="1.6"') + L(X + 4, Y - 9, cx - 16, cy - r + 3, "faible", 1.2) + L(X + 4, Y + 9, cx - 16, cy + r - 3, "faible", 1.2)
        + `<path d="M${cx + 33} ${cy + 33}l17 17" stroke="url(#so-tube)" class="so-manche" stroke-width="9" stroke-linecap="round"/>` + rond(cx, cy, r, 'class="so-verre" fill-opacity=".2" stroke-width="0"') + `<clipPath id="so-d41-loupe"><circle cx="${cx}" cy="${cy}" r="${r - 2}"/></clipPath><g clip-path="url(#so-d41-loupe)">${D(gros(f), "bleu", 6)}${D(gros(y), "vert", 3)}</g>` + pt(cx, cy, "rouge", 6) + rond(cx, cy, r, 'class="so-l" stroke-width="4"') + bas("tout près de a, elles se confondent", 126);
    }, 152],
    "D-U41-008": ["Près de 0, la courbe de f et celle du polynôme a0 plus a1 x plus a2 x carré sont presque confondues. Plus loin, elles s'écartent.", () => {
      const f = Math.exp, q = x => 1 + x + x * x / 2, g = rep(-3, 2.1, 0, 6.6, { u: 14, v: 304, h: 6 });
      return `<rect x="${n(g.X(-0.8))}" y="8" width="${n(g.X(0.8) - g.X(-0.8))}" height="92" rx="6" class="so-lum"/>` + g.axes(1) + F(g.X(0), 100, g.X(0), 4) + g.c(q, -3, 2.1, "or", 3.4) + g.c(f, -3, 1.88, "bleu", 3) + pt(g.X(0), g.Y(1), "rouge", 4.6) + T(g.X(1.42), 26, "f", "end", "fort bleu") + T(16, 44, "a₀ + a₁x + a₂x²", "start", "fort or") + T(g.X(0), 115, "0", "middle", "fort") + bas("près de 0, f est presque ce polynôme");
    }, 148],
    // ---------- Calcul intégral ----------
    "D-U41-009": ["x carré, x carré plus 1, x carré moins 3 : trois primitives de la même fonction 2x, car leur dérivée est 2x.", () =>
      ["x² + 1", "x²", "x² − 3"].map((t, i) => R(20, 14 + i * 34, 84, 26, "sable", 7) + T(62, 31.5 + i * 34, t, "middle", "fort t-sable") + F(110, 27 + i * 34, 204, 55 + i * 6, "vert", 2.6)).join("") + R(212, 44, 84, 34, "bleu", 8) + T(254, 66, "2x", "middle", "montant t-bleu") + T(170, 22, "on dérive", "start", "fort vert") + T(62, 122, "des primitives F") + T(254, 95, "la fonction f") + bas("toutes ont la même dérivée : 2x", 129), 154],
    "D-U41-010": ["L'intégrale de f entre a et b est l'aire sous la courbe, entre x = a et x = b, quand f est positive.", () => {
      const f = x => 2.4 + 0.9 * Math.sin(x * 1.1 - 0.6), g = rep(0, 6, 0, 4.1), a = 1.1, b = 4.7;
      return g.aire(f, a, b) + g.axes() + g.c(f, 0.2, 5.8) + [a, b].map(x => L(g.X(x), 100, g.X(x), g.Y(f(x)), "rouge", 2.4)).join("") + T(g.X(a), 115, "a", "middle", "fort rouge") + T(g.X(b), 115, "b", "middle", "fort rouge") + T(g.X(2.9), 74, "F(b) − F(a)", "middle", "montant") + T(g.X(5.55), g.Y(f(5.55)) - 9, "f", "middle", "fort bleu") + bas("l'aire sous la courbe, si f est positive");
    }, 148],
    "D-U41-011": ["Le rectangle de base a b qui a la même aire que sous la courbe : sa hauteur est la valeur moyenne. Ce qui dépasse remplit le creux.", () => {
      const f = x => 2.3 + 1.25 * Math.sin(x * 1.25 - 0.55), g = rep(0, 6, 0, 4.1, { u: 34 }), a = 0.7, b = 5.1, m = moyenne(f, a, b), haut = x => Math.max(f(x), m), creux = x => Math.min(f(x), m);
      return g.aire(creux, a, b, "bleu") + g.aire(haut, a, b, "", () => m) + g.aire(() => m, a, b, "vert", creux) + g.axes() + g.c(f, 0.1, 5.9) + D(`M${n(g.X(a))} 100V${n(g.Y(m))}H${n(g.X(b))}V100`, "vert", 3) + L(g.X(0), g.Y(m), g.X(a), g.Y(m), "vert", 1.6, "3 4") + T(27, g.Y(m) + 4, "m", "end", "fort vert") + T(g.X(a), 115, "a", "middle", "fort") + T(g.X(b), 115, "b", "middle", "fort") + D(`M${n(g.X(2.3))} ${n(g.Y(3.65))}Q${n(g.X(3.5))} ${n(g.Y(4.7))} ${n(g.X(4.15))} ${n(g.Y(2.75))}`, "", 2) + D(`M${n(g.X(4.15) - 9)} ${n(g.Y(2.75) - 5)}L${n(g.X(4.15))} ${n(g.Y(2.75))}L${n(g.X(4.15) + 4)} ${n(g.Y(2.75) - 10)}`, "", 2) + bas("la bosse remplit le creux : même aire");
    }, 148],
    // ---------- Équations différentielles ----------
    "D-U41-012": ["En chaque point, l'équation donne la pente y' selon la hauteur y. Les solutions sont les courbes qui suivent ces pentes.", () => {
      const g = rep(0, 6, 0, 8, { h: 8 }); let s = "";
      for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) { const x = 0.3 + i * 0.54, y = 0.7 + j * 1.1, a = Math.atan2((g.Y(0) - g.Y(1)) * -0.5 * (y - 4), g.X(1) - g.X(0)), u = 6 * Math.cos(a), v = 6 * Math.sin(a); s += L(g.X(x) - u, g.Y(y) + v, g.X(x) + u, g.Y(y) - v, "faible", 1.6); }
      return `<g opacity=".7">${s}</g>` + g.axes() + g.c(sol(7.6)) + g.c(sol(4)) + g.c(sol(0.4)) + T(12, 14, "y") + T(302, 115, "t") + bas("l'inconnue est une fonction y, pas un nombre");
    }, 148],
    "D-U41-013": ["Plusieurs solutions possibles, en gris. Une seule part du point imposé y(0) : c'est la solution cherchée.", () => {
      const g = rep(0, 6, 0, 8, { u: 58, h: 8 });
      return g.axes() + [7.6, 6.4, 5.2, 2.6, 0.6].map(k => g.c(sol(k), 0, 6, "faible", 1.6)).join("") + g.c(sol(1.6), 0, 6, "bleu", 4) + pt(g.X(0), g.Y(1.6), "rouge", 6) + T(48, g.Y(1.6) + 4, "y(0)", "end", "fort rouge") + T(302, 115, "t") + bas("un départ imposé, une seule solution");
    }, 148],
    // ---------- Statistique ----------
    "D-U41-014": ["Une droite remplace le nuage de points. En la prolongeant, on lit une prévision.", () => {
      const x = [0.6, 1.3, 2, 2.7, 3.4, 4.1, 4.8], y = [1.1, 1.75, 1.7, 2.5, 2.45, 3.2, 3.25], q = regr(x, y), g = rep(0, 7.4, 0, 5.2), p = 6.6;
      return g.axes() + g.c(q.f, 0.2, 5) + g.c(q.f, 5, 7.1, "bleu", 3, "6 6") + x.map((v, i) => pt(g.X(v), g.Y(y[i]), "or", 4.6)).join("") + L(g.X(p), g.Y(q.f(p)), g.X(p), 100, "faible", 1.4, "2 4") + pt(g.X(p), g.Y(q.f(p)), "rouge", 6) + T(g.X(p) - 14, g.Y(q.f(p)) - 1, "prévision", "end", "fort rouge") + T(302, 115, "x") + T(12, 14, "y") + bas("une droite à la place du nuage");
    }, 148],
    "D-U41-015": ["Trois nuages. r proche de moins 1 : points alignés, en descente. r proche de 0 : points dispersés. r proche de 1 : points alignés, en montée.", () => {
      const e = [0.9, -1.1, 0.4, -0.6, 1.3, -1, 0.7, -0.5, 1.1, -1.2], x = e.map((_, i) => i), q = regr(x, e), u = l => { const k = Math.sqrt(l.reduce((s, v) => s + v * v, 0)); return l.map(v => v / k); }, a = u(x.map(v => v - 4.5)), b = u(e.map((v, i) => v - q.f(i)));
      return [[-0.98, "−0,98"], [0.05, "0,05"], [0.98, "0,98"]].map(([r, t], i) => { const x0 = 12 + i * 103; return `<rect x="${x0}" y="6" width="90" height="74" rx="8" class="so-lum${i === 1 ? " so-lum-bleu" : ""}" fill-opacity=".16"/>` + x.map((v, k) => pt(x0 + 9 + v * 8, 43 - 50 * (r * a[k] + Math.sqrt(1 - r * r) * b[k]), i === 1 ? "bleu" : "vert", 3.8)).join("") + T(x0 + 45, 97, "r = " + t, "middle", "fort" + (i === 1 ? " bleu" : " vert")); }).join("") + bas("points alignés : r proche de 1 ou de −1", 108);
    }, 134],
    "D-U41-016": ["Chaque écart vertical entre un point et la droite porte un carré. La droite de régression rend la somme de ces carrés minimale ; elle passe par le point moyen G.", () => {
      const x = [0.7, 2, 3.2, 4.5, 5.6], y = [2.1, 0.9, 3.3, 1.9, 4.2], q = regr(x, y), g = rep(0, 8.6, 0, 4.8, { b: 106, h: 8 });
      return x.map((v, i) => { const Y1 = g.Y(y[i]), Y2 = g.Y(q.f(v)), c = Math.abs(Y1 - Y2); return `<rect x="${n(g.X(v))}" y="${n(Math.min(Y1, Y2))}" width="${n(c)}" height="${n(c)}" class="so-lum"/>` + L(g.X(v), Y1, g.X(v), Y2, "rouge", 2.4); }).join("") + g.axes() + g.c(q.f, 0.1, 6.9) + x.map((v, i) => pt(g.X(v), g.Y(y[i]), "or", 4.6)).join("") + pt(g.X(q.mx), g.Y(q.my), "vert", 5.4) + T(g.X(q.mx) - 9, g.Y(q.my) - 7, "G", "end", "fort vert") + T(268, 66, "écart²", "middle", "fort or") + bas("somme des carrés la plus petite possible", 116);
    }, 142],
    // ---------- Probabilités ----------
    "D-U41-020": ["Quinze verres, dont cinq dans A. Sachant A, on ne regarde que ces cinq-là : deux sont dans B. La probabilité de B sachant A vaut 2 sur 5.", () =>
      `<g filter="url(#so-ombre)"><rect x="14" y="20" width="142" height="88" rx="10" class="so-b-clair"/></g>` + T(85, 14, "A : on ne garde que lui", "middle", "fort") + [[42, 46], [85, 46], [128, 46], [62, 84], [106, 84]].map((p, i) => disque(p[0], p[1], 15, i === 1 || i === 3)).join("") + `<g opacity=".3">` + [...Array(10)].map((_, i) => disque(186 + (i % 5) * 28, 50 + Math.floor(i / 5) * 30, 11, i === 7)).join("") + `</g>` + T(242, 26, "le reste : oublié", "middle", "faible") + disque(206, 104, 7, true) + T(219, 108.5, "B : un défaut", "start", "fort rouge") + bas("P(B) sachant A : 2 sur 5, soit 0,4", 118), 144],
    "D-U41-021": ["Un carré partagé par A en largeur et par B en hauteur. B a la même hauteur dans A et hors de A : l'aire commune est P(A) fois P(B).", () => {
      const x = 62, y = 18, k = 92, a = 0.4 * k, b = 0.5 * k;
      return R(x, y, a - 1, k - b - 1, "clair") + R(x + a, y, k - a, k - b - 1, "clair") + R(x, y + k - b, a - 1, b, "bleu") + R(x + a, y + k - b, k - a, b, "sable") + T(x + a / 2, 13, "A", "middle", "fort") + T(x + a + (k - a) / 2, 13, "non A") + T(x - 9, y + k - b / 2 + 4, "B", "end", "fort") + D(`M${x - 4} ${y + k - b}V${y + k}`, "vert", 3) + D(`M${x + k + 5} ${y + k - b}V${y + k}`, "vert", 3) + T(x + k + 13, y + k - b / 2 + 4, "même hauteur", "start", "fort vert") + R(172, 26, 12, 12, "bleu") + T(190, 36.5, "A et B ensemble :", "start") + T(190, 52, "P(A) × P(B)", "start", "fort bleu") + bas("savoir A ne change rien pour B", 118);
    }, 144],
    "D-U41-022": ["Arbre : deux chemins mènent à B, par A et par son contraire. On additionne leurs probabilités.", () => {
      const N = (x, y, t, c) => R(x - 15, y - 11, 30, 22, c, 7) + T(x, y + 4.6, t, "middle", "fort t-" + c), B = (a, b, c, d, on) => on ? L(a, b, c, d, "bleu", 5) : `<g opacity=".5">${L(a, b, c, d, "faible", 3)}</g>`;
      return B(22, 60, 78, 32, 1) + B(22, 60, 78, 90, 1) + B(108, 32, 158, 16, 1) + B(108, 32, 158, 48) + B(108, 90, 158, 74, 1) + B(108, 90, 158, 106) + pt(18, 60, "bleu", 6) + N(93, 32, "A", "bleu") + N(93, 90, "Ā", "bleu") + N(173, 16, "B", "bleu") + N(173, 48, "B̄", "gris") + N(173, 74, "B", "bleu") + N(173, 106, "B̄", "gris") + T(196, 20.5, "P(A ∩ B)", "start", "fort bleu") + T(196, 78.5, "P(Ā ∩ B)", "start", "fort bleu") + T(222, 51, "+", "middle", "titre") + D("M262 14h7V76h-7M269 45h9", "vert", 2.4) + T(299, 49.5, "P(B)", "middle", "fort vert") + bas("on additionne les chemins qui mènent à B", 124);
    }, 148],
    // ---------- Lois ----------
    "D-U41-023": ["La même épreuve répétée dix fois, chacune réussie ou ratée. X compte les réussites : ici 3 sur 10.", () => {
      const ok = [1, 4, 8]; return T(160, 17, "n fois la même épreuve, sans influence", "middle", "fort") + [...Array(10)].map((_, i) => { const x = 25 + i * 30, on = ok.includes(i); return R(x - 13, 28, 26, 46, on ? "clair" : "gris", 6) + O.coche(x, 44, on) + T(x, 68, String(i + 1), "middle", "encre"); }).join("") + O.coche(64, 95) + T(79, 99.5, "succès : p", "start", "fort vert") + O.coche(176, 95, false) + T(191, 99.5, "échec : 1 − p", "start", "fort rouge") + bas("X compte les succès : ici 3 sur 10", 114);
    }, 140],
    "D-U41-024": ["Exemple : on lance un dé et on note la moyenne des résultats. Au début elle bouge beaucoup, puis elle se stabilise vers 3,5, l'espérance.", () => {
      let g0 = 3645, s = 0; const M = [], N = 120; for (let i = 1; i <= N; i++) { g0 = (g0 * 48271) % 2147483647; s += 1 + Math.floor(g0 / 2147483647 * 6); M.push(s / i); }
      const g = rep(0, N, 1, 6, { u: 80 }), p = M.map((v, i) => [g.X(i + 1), g.Y(v)]).filter((_, i) => i < 60 || i % 2 === 0);
      return de(28, 36, 30, 5) + de(44, 78, 30, 3) + g.axes(1, 1) + F(g.X(0), 100, g.X(0), 4) + L(g.X(0), g.Y(3.5), g.X(N), g.Y(3.5), "rouge", 2.4, "7 5") + D(chemin(p), "bleu", 2.8) + T(300, g.Y(3.5) + 20, "espérance : 3,5", "end", "fort rouge") + T(88, 16, "moyenne des lancers", "start") + T(304, 115, "nombre de lancers", "end") + bas("la moyenne quand on répète très longtemps");
    }, 148],
    "D-U41-025": ["Deux séries de même moyenne. Valeurs serrées : petit écart type. Valeurs étalées : grand écart type.", () => {
      const v = [-2.1, -1.4, -0.9, -0.5, -0.15, 0.15, 0.5, 0.9, 1.4, 2.1], sd = Math.sqrt(v.reduce((a, b) => a + b * b, 0) / v.length), c = 186;
      return L(c, 18, c, 104, "or", 2.4, "7 5") + [[18, "serrées", "bleu"], [52, "étalées", "vert"]].map(([k, t, cl], i) => { const y = 34 + i * 48, e = sd * k; return T(12, y - 2, "valeurs", "start") + T(12, y + 13, t, "start", "fort " + cl) + L(76, y, 306, y, "faible", 1.4) + v.map(a => pt(c + a * k, y, cl, 4.4)).join("") + D(`M${n(c - e)} ${y - 11}V${y + 11}M${n(c + e)} ${y - 11}V${y + 11}`, "rouge", 2.4) + F(c + 2, y + 15, c + e, y + 15, "rouge", 2.4) + T(c + e + 8, y + 20, "σ", "start", "fort rouge"); }).join("") + T(c, 12, "espérance", "middle", "fort or") + bas("σ : la distance typique à l'espérance", 114);
    }, 140],
    "D-U41-026": ["Une cloche symétrique autour de l'espérance μ. À un écart type de chaque côté : 68 % des valeurs ; à deux écarts types : 95 %.", () => {
      const g = rep(-3.4, 3.4, 0, 0.42, { u: 14, v: 304, h: 8, b: 92 });
      return g.aire(phi, -3.4, -2, "bleu") + g.aire(phi, 2, 3.4, "bleu") + g.aire(phi, -2, -1, "vert") + g.aire(phi, 1, 2, "vert") + g.aire(phi, -1, 1) + g.axes(1) + L(g.X(0), 47, g.X(0), g.Y(phi(0)), "faible", 1.6, "2 4") + L(g.X(0), 92, g.X(0), 74, "faible", 1.6, "2 4") + g.c(phi) + T(g.X(0), 66, "68 %", "middle", "montant") + [[-2, "μ − 2σ"], [-1, "μ − σ"], [0, "μ"], [1, "μ + σ"], [2, "μ + 2σ"]].map(([v, t]) => L(g.X(v), 89, g.X(v), 95) + T(g.X(v), 107, t, "middle", v ? "petit" : "fort or")).join("") + bas("68 % à σ près, 95 % à 2σ, 99,7 % à 3σ", 116);
    }, 142],
    "D-U41-027": ["Les bâtons de la loi binomiale, avec n grand, suivent la cloche de la loi normale de même espérance et de même écart type.", () => {
      const N = 40, p = 0.5, f = bino(N, p), h = gauss(N * p, Math.sqrt(N * p * (1 - p))), g = rep(9, 31, 0, 0.135, { u: 14, v: 304, h: 8, b: 98 }), l = (g.X(1) - g.X(0)) * 0.74;
      return [...Array(21)].map((_, i) => { const y = g.Y(f(i + 10)); return 98 - y < 0.6 ? "" : R(g.X(i + 10) - l / 2, y, l, 98 - y, "bleu", 2); }).join("") + g.axes(1) + g.c(h, 9, 31, "rouge") + T(74, 40, "bâtons :", "middle") + T(74, 56, "B(n ; p)", "middle", "fort bleu") + T(254, 40, "cloche :", "middle") + T(254, 56, "loi normale", "middle", "fort rouge") + T(g.X(20), 114, "np", "middle", "fort") + bas("même espérance, même écart type");
    }, 148],
    "D-U41-028": ["Chaque valeur entière occupe une barre de largeur 1. La barre du 10 va de 9,5 à 10,5 : la loi normale doit aller jusqu'à 10,5.", () => {
      const f = bino(20, 0.5), h = gauss(10, Math.sqrt(5)), g = rep(5.5, 14.5, 0, 0.2, { u: 20, v: 300, h: 10, b: 96 });
      return [...Array(9)].map((_, i) => { const k = i + 6; return R(g.X(k - 0.5) + 0.6, g.Y(f(k)), g.X(1) - g.X(0) - 1.2, 96 - g.Y(f(k)), k <= 10 ? "bleu" : "sable", 2) + T(g.X(k), 111, String(k), "middle", k === 10 ? "fort bleu" : ""); }).join("") + g.axes(1) + g.c(h, 5.5, 14.5, "or") + L(g.X(10.5), 96, g.X(10.5), 6, "rouge", 3) + T(g.X(10.5) + 7, 15, "10,5", "start", "fort rouge") + T(24, 26, "X ≤ 10", "start", "fort bleu") + bas("la barre du 10 finit à 10,5", 118);
    }, 144],
    "D-U41-029": ["La densité d'une durée T décroît. L'aire jusqu'à t est la probabilité que la durée soit au plus t.", () => {
      const f = x => Math.exp(-x), g = rep(0, 4.4, 0, 1.12), t = 1.35;
      return g.aire(f, 0, t) + g.aire(f, t, 4.4, "bleu") + g.axes() + g.c(f) + L(g.X(t), 100, g.X(t), g.Y(f(t)), "rouge", 2.6) + T(16, g.Y(1) + 4, "λ", "middle", "fort") + T(g.X(t), 115, "t", "middle", "fort rouge") + T(g.X(0.6), 84, "P(T ≤ t)", "middle", "fort") + T(g.X(t) + 34, 50, "dure plus que t : e^(−λt)", "start", "fort bleu") + L(g.X(t) + 58, 55, g.X(t) + 34, 90, "bleu", 1.4) + T(302, 115, "durée", "end") + bas("aire jusqu'à t : 1 − e^(−λt)");
    }, 148],
    "D-U41-030": ["Exemple : les clients arrivent au hasard. On en compte 2, puis 4, puis 3 en une heure : 3 en moyenne, c'est λ.", () =>
      [[[0.22, 0.71], 2], [[0.08, 0.36, 0.5, 0.88], 4], [[0.3, 0.58, 0.8], 3]].map(([a, k], i) => { const y = 22 + i * 32, X = v => 74 + v * 192; return T(12, y + 4.5, ["1re heure", "2e heure", "3e heure"][i], "start") + L(74, y, 266, y, "faible", 2.2) + L(74, y - 6, 74, y + 6, "faible", 2.2) + L(266, y - 6, 266, y + 6, "faible", 2.2) + a.map(v => ours(X(v), y, 10)).join("") + R(280, y - 11, 26, 22, "bleu", 7) + T(293, y + 5, String(k), "middle", "fort t-bleu"); }).join("") + bas("en moyenne λ = 3 clients par heure", 108), 134],
    "D-U41-031": ["Un rectangle entre a et b : toutes les valeurs ont la même chance. La probabilité d'un intervalle est sa part de la longueur.", () => {
      const g = rep(0, 6, 0, 1.5), a = 0.9, b = 5.3, c = 2.2, d = 3.6, y = g.Y(1);
      return R(g.X(a), y, g.X(b) - g.X(a), 100 - y, "sable", 0) + R(g.X(c), y, g.X(d) - g.X(c), 100 - y, "bleu", 0) + g.axes() + L(g.X(a), y, g.X(b), y, "", 3) + T((g.X(a) + g.X(b)) / 2, y - 9, "même hauteur, même chance partout", "middle", "fort") + T(g.X(a), 115, "a", "middle", "fort") + T(g.X(b), 115, "b", "middle", "fort") + T((g.X(c) + g.X(d)) / 2, 75, "sa part", "middle", "fort t-bleu") + bas("probabilité = longueur bleue ÷ (b − a)");
    }, 148],
    // ---------- Estimation et tests ----------
    "D-U41-032": ["Dans toute la population, la proportion p est inconnue. Sur un échantillon de 10 personnes, 4 sont concernées : f vaut 0,4 et sert d'estimation de p.", () =>
      T(66, 14, "population", "middle", "fort") + [...Array(48)].map((_, i) => ours(17 + (i % 8) * 14, 29 + Math.floor(i / 8) * 13.4, 5, true)).join("") + F(130, 62, 166, 62, "vert", 3.4) + T(243, 14, "échantillon", "middle", "fort") + [...Array(10)].map((_, i) => ours(187 + (i % 5) * 28, 42 + Math.floor(i / 5) * 32, 11.5, ![1, 3, 5, 9].includes(i))).join("") + T(66, 117, "p = ?", "middle", "fort rouge") + T(243, 106, "f = 4/10 = 0,4", "middle", "fort bleu") + bas("on estime p par f : p ≈ 0,4", 125), 150],
    "D-U41-033": ["Vingt échantillons donnent vingt intervalles différents. Environ dix-neuf contiennent la vraie valeur p, un la rate.", () => {
      const d = [4, -9, 12, -3, 7, -14, 2, 9, -6, 15, -11, 5, 31, -2, 10, -7, 1, -13, 6, -4], y = 54, h = 23;
      return d.map((v, i) => { const x = 18 + i * 14, c = Math.abs(v) > h ? "rouge" : "bleu"; return D(`M${x} ${y + v - h}V${y + v + h}M${x - 4} ${y + v - h}h8M${x - 4} ${y + v + h}h8`, c, c === "rouge" ? 4 : 2.8); }).join("") + L(8, y, 294, y, "or", 2.6, "7 5") + T(304, y + 4.5, "p", "middle", "titre or") + T(200, 104, "raté", "start", "fort rouge") + bas("environ 19 intervalles sur 20 contiennent p", 114);
    }, 140],
    "D-U41-034": ["Deux fiches. H0, celle que l'on teste : rien n'a changé, mu égale 14. H1, retenue si l'on rejette H0 : mu est différent de 14.", () =>
      O.feuille(16, 10, 112, 66, "H0", "μ = 14", "bleu") + O.feuille(192, 10, 112, 66, "H1", "μ ≠ 14", "rouge") + F(136, 48, 184, 48, "rouge", 3.4) + T(160, 24, "si on", "middle", "fort rouge") + T(160, 39, "rejette", "middle", "fort rouge") + T(72, 95, "« rien n'a changé »", "middle", "fort bleu") + T(248, 95, "« ça a changé »", "middle", "fort rouge") + bas("on teste H0 ; H1 prend la place si H0 tombe", 107), 132],
    "D-U41-035": ["Test bilatéral, H1 dit différent : rejet des deux côtés, 2,5 % de chaque. Test unilatéral, H1 dit plus grand : rejet d'un seul côté, 5 %.", () =>
      [[14, "bilatéral", "H1 : μ ≠ 14", 1.96, [1, 1]], [174, "unilatéral", "H1 : μ > 14", 1.645, [0, 1]]].map(([u, t, h, z, c]) => { const g = rep(-3.4, 3.4, 0, 0.42, { u, v: u + 124, h: 24, b: 92 }); return T(u + 62, 15, t, "middle", "titre") + cloche(g, phi, -z, z, c) + g.axes(1) + (c[0] ? T(g.X(-2.6), 69, "2,5 %", "middle", "petit rouge") : "") + T(g.X(2.6), 69, c[0] ? "2,5 %" : "5 %", "middle", "petit rouge") + T(u + 62, 110, h, "middle", "fort"); }).join("") + bas("≠ : deux côtés ; > ou < : un seul côté", 119), 144],
    "D-U41-036": ["H0 est vraie et on refait le test sur cent échantillons : environ cinq font rejeter H0 à tort. C'est le risque de 5 %.", () =>
      T(160, 16, "H0 est vraie, on teste 100 échantillons", "middle", "fort") + [...Array(100)].map((_, i) => { const k = [13, 38, 46, 71, 92].includes(i); return pt(27 + (i % 20) * 14, 33 + Math.floor(i / 20) * 14, k ? "rouge" : "vert", k ? 6 : 4.6); }).join("") + T(160, 112, "environ 5 la font rejeter, à tort", "middle", "fort rouge") + bas("seuil de 5 % : le risque de se tromper ainsi", 121), 146],
    "D-U41-038": ["Sur l'axe des moyennes possibles, les deux bouts sont la région de rejet : on y tombe rarement, 5 % des fois, si H0 est vraie.", () => {
      const g = rep(-3.4, 3.4, 0, 0.42, { u: 14, v: 304, h: 8, b: 84 }), z = 1.96;
      return cloche(g, phi, -z, z, [1, 1]) + F(6, 84, 314, 84) + L(g.X(-3.3), 89, g.X(-z) - 3, 89, "rouge", 6) + L(g.X(z) + 3, 89, g.X(3.2), 89, "rouge", 6) + T(g.X(0), 71, "on ne rejette pas", "middle", "fort vert") + T(g.X(-2.62), 106, "rejet", "middle", "fort rouge") + T(g.X(2.6), 106, "rejet", "middle", "fort rouge") + T(g.X(0), 101, "valeur si H0 est vraie") + L(g.X(0), 81, g.X(0), 87, "", 2) + bas("les valeurs trop loin de H0 : 5 % en tout", 115);
    }, 141],
    "D-U41-039": ["Deux cas. La valeur observée tombe dans la région de rejet : on rejette H0. Elle tombe en dehors : on ne rejette pas H0.", () =>
      [[34, 262, "rouge", "on rejette H0"], [106, 186, "vert", "on ne rejette pas H0"]].map(([y, x, c, t], i) => { const u = 14, v = 306; return R(u, y, 62, 12, "rouge", 6) + R(u + 64, y, v - u - 128, 12, "vert", 0) + R(v - 62, y, 62, 12, "rouge", 6) + F(x, y - 22, x, y - 2, "", 3.4) + pt(x, y + 6, "or", 6) + T(x - 12, y - 11, "valeur observée", "end", "fort") + O.coche(c === "vert" ? 88 : 107, y + 26, c === "vert") + T(c === "vert" ? 102 : 121, y + 30.5, t, "start", "fort " + c); }).join(""), 144]
  });
})();
