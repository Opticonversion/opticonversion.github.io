// Schémas des corrections : Étude technique des systèmes optiques (U43).
// Objets : schemas-objets.js (œil, verres, faisceaux, tubes). Les instruments, la mécanique et le reflet de skiascopie sont dessinés ici.
// Contrôle : node notes/tests/tester-schemas-questions.js U43 [dossier d'images] [planche] [nuit]
// Les positions, les rayons et les cotes sont calculés avec les chiffres de la question. L'échelle le long de l'axe et l'échelle
// en hauteur sont indépendantes, comme sur un tracé du BTS : les droites restent des droites.
(function () {
  const O = window.Objets, { n, rad, texte: t, largeur, pastille: past, ligne, fleche, axe, verre, faisceau, rayon, objet, point, oeil, iris, ecran, lettre, bloc, rangee, accolade, monture, coche, tube } = O;

  // ---------- Écriture ----------
  const nb = (v, d) => { let s = Math.abs(v).toFixed(d === undefined ? 1 : d).replace(".", ","); if (d === undefined) s = s.replace(",0", ""); return (v < 0 && +s.replace(",", ".") !== 0 ? "−" : "") + s.replace(/^(\d+)(\d{3})(?=,|$)/, "$1 $2"); };
  const mm = v => nb(v) + " mm", dio = v => (v > 0 ? "+" : "") + nb(v, 2) + " δ";
  const g = (x, y, s, a = "middle", c = "") => t(x, y, s, a, ("fort " + c).trim());              // étiquette en gras
  const d2 = (x, y, s, a = "middle") => t(x, y, s, a, "faible");                                  // légende
  const trait = (x1, y1, x2, y2, c = "faible") => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" class="so-l so-l-${c}" stroke-width="1.3" stroke-dasharray="3 3"/>`;
  const forme = (d, f, plus = "") => `<path d="${d}" fill="${f}" ${plus}/>`;
  const piece = (d, c = "metal", plus = "") => `<path d="${d}" fill="url(#so-${c})" class="so-piece" stroke-linejoin="round"${plus}/>`;
  const rond = (x, y, r, f, plus = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${plus}/>`;
  const chemin = p => "M" + p.map(q => n(q[0]) + " " + n(q[1])).join("L");
  const gr = (x, y, dedans, k = 1, a = 0, o = 1) => `<g transform="translate(${n(x)} ${n(y)})${a ? ` rotate(${a})` : ""}${k !== 1 ? ` scale(${Array.isArray(k) ? k.join(" ") : k})` : ""}"${o < 1 ? ` opacity="${o}"` : ""}>${dedans}</g>`;
  // Cote : le texte au-dessus s'il tient, sinon à côté (cote = "g" à gauche, "d" à droite)
  const ct = (x1, x2, y, s, cote, c = "") => { const a = Math.min(x1, x2), b = Math.max(x1, x2); if (!s) return O.cote(a, b, y, "", c); if (!cote && largeur(s, c ? 7 : 6.7) < b - a + 4) return O.cote(a, b, y, s, c); const d = cote ? cote === "d" : b + 6 + largeur(s) < 316; return O.cote(a, b, y, "", c) + t(d ? b + 7 : a - 7, y + 4.5, s, d ? "start" : "end", c ? "fort " + c : ""); };
  const cv = (x, y1, y2, s, a = "start", c = "") => `<path d="M${n(x)} ${n(y1)}V${n(y2)}M${n(x - 4)} ${n(y1)}h8M${n(x - 4)} ${n(y2)}h8" class="so-l so-l-${c || "faible"}" stroke-width="${c ? 2.4 : 1.3}"/>` + (s ? t(x + (a === "end" ? -8 : 8), (y1 + y2) / 2 + 4.5, s, a, c ? "fort " + c : "") : "");

  // ---------- Pièces d'instrument ----------
  const murs = (x1, x2, y, h, c = "tube", e = 6) => tube(x1, y - h - e, x2 - x1, e, c) + tube(x1, y + h, x2 - x1, e, c);           // tube coupé en long : on voit la lumière dedans
  const monte = (x, y, h, f = "conv", c = "laiton") => verre(x, y, h, f, { symbole: false }) + tube(x - 7, y - h - 7, 14, 9, c) + tube(x - 7, y + h - 2, 14, 9, c);   // lentille sertie dans sa bague
  const diaph = (x, y, o, H, e = 6) => tube(x - e / 2, y - H, e, H - o) + tube(x - e / 2, y + o, e, H - o);
  const halo = (x, y, r = 5) => rond(x, y, r * 1.9, "#ffcf5a", 'opacity=".35"') + rond(x, y, r, "#ffe08a") + rond(x, y, r * 0.5, "#fff");
  const etoile = (x, y, r = 8) => `<path d="${chemin([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }))}Z" fill="#edc063" stroke="#a87420" stroke-width="1.2" stroke-linejoin="round"/>`;
  const capteur = (x, y, h) => `<rect x="${n(x)}" y="${n(y - h)}" width="6" height="${n(2 * h)}" rx="1.5" fill="#2c8f5b" stroke="#164c30" stroke-width="1"/>`;
  const toile = (x, y, h) => `<rect x="${n(x)}" y="${n(y - h)}" width="7" height="${n(2 * h)}" rx="2" fill="#fff" stroke="#7d8698" stroke-width="1.6"/>`;
  const miroir = (pts, e = 7) => piece(chemin([...pts, ...pts.slice().reverse().map(q => [q[0] + e, q[1]])]) + "Z") + `<path d="${chemin(pts)}" fill="none" stroke="#8ec9ee" stroke-width="2.6" stroke-linecap="round"/>`;
  const plan = (x, y, l, a, e = 6) => gr(x, y, `<rect x="${-l}" y="0" width="${2 * l}" height="${e}" rx="1.5" fill="url(#so-metal)" class="so-piece"/><path d="M${-l} 0H${l}" stroke="#8ec9ee" stroke-width="2.6" stroke-linecap="round"/>`, 1, a);
  const ampoule = (x, y, r = 11) => rond(x, y, r * 1.7, "#ffcf5a", 'opacity=".3"') + rond(x, y, r, "#fff2d0", 'stroke="#c98a10" stroke-width="1.6"') + `<path d="M${n(x - r * 0.45)} ${n(y + r * 0.9)}V${n(y - 1)}l${n(r * 0.22)} 3l${n(r * 0.23)} -5l${n(r * 0.23)} 5l${n(r * 0.22)} -3V${n(y + r * 0.9)}" fill="none" stroke="#c0461f" stroke-width="1.7" stroke-linejoin="round"/>` + tube(x - r * 0.55, y + r * 0.9, r * 1.1, r * 0.95, "metal");
  // Œil en coupe derrière l'instrument. cornée : x de la cornée. avant = [[x, demi-hauteur], …] : le faisceau qui arrive, prolongé jusqu'à l'œil ; d : foyer avant (< 0) ou derrière la rétine
  const oe = (xc, y, r = 20, o = {}) => oeil(xc + 1.05 * r, y, r, { nerf: false, ...o });
  const voit = (xc, y, r, avant, o = {}) => { const X = xc + 1.05 * r, xr = X + 0.925 * r + (o.long || 0), [[xa, ha], [xb, hb]] = avant.slice(-2), hc = hb + (hb - ha) * (xc - xb) / (xb - xa), d = o.d || 0, tch = Math.abs(hc * d / (xr - xc + d)), xf = Math.min(xr, xr + d);
    const bord = u => [...avant.map(q => [q[0], y - u * q[1]]), [xc, y - u * hc], ...(d < 0 ? [[xf, y], [xr, y + u * tch]] : [[xr, y - u * tch]])];
    return oeil(X, y, r, { nerf: false, long: o.long, cristallin: o.cristallin }) + faisceau(bord(1), bord(-1)) + (o.tache === false ? "" : `<path d="M${n(xr)} ${n(y - tch - 1)}V${n(y + tch + 1)}" stroke="#7a1408" stroke-width="${n(Math.max(3, r / 8))}" stroke-linecap="round"/>`); };

  const D = {};
  const mettre = o => Object.assign(D, o);

  // =====================================================================
  // 1. BANC : une ou deux lentilles minces, rayons calculés
  // =====================================================================
  // o.L = [[x, f', nom, décalage du nom], …] en mm ; o.A : abscisse de l'objet (absent : à l'infini) ; o.h : hauteur de l'objet (absent : point sur l'axe)
  // o.de, o.a : bornes ; o.noms = [[x, nom, décalage], …] ; o.cotes : une ligne par cote [x1, x2, texte, côté, couleur], ou une ligne de plusieurs
  // o.corps : tube de l'instrument ; o.oeil : abscisse de la cornée ; o.ecran, o.capteur : abscisse ; o.past : le résultat
  function banc(alt, o) {
    const amp = o.amp || 32, y0 = o.y || amp + (o.corps ? 18 : 12), X = v => 14 + (v - o.de) * 292 / (o.a - o.de), ro = o.ro || 19;
    const im = []; let p = o.A === undefined ? -Infinity : o.A, h = o.h || 0;
    o.L.forEach(([x, f]) => { const oa = p - x, v = 1 / f + (isFinite(oa) ? 1 / oa : 0), q = Math.abs(v) < 1e-9 ? Infinity : 1 / v; h = isFinite(oa) ? h * q / oa : 0; p = isFinite(q) ? x + q : Infinity; im.push([p, h]); });
    const x1 = o.L[0][0], xl = o.L[o.L.length - 1][0], inf = o.A === undefined, fin = o.dep ? Infinity : im[im.length - 1][0];
    const dep = o.dep || (o.h ? [[o.h, 0], [0, -o.h / (x1 - o.A)]] : inf ? [[1, 0], [-1, 0]] : [[1, 1 / (x1 - o.A)], [-1, -1 / (x1 - o.A)]]);
    const bout = o.oeil !== undefined ? o.oeil : o.bout !== undefined ? o.bout : isFinite(fin) && fin > xl ? (o.ecran || o.capteur ? fin : Math.min(o.a, fin + (o.suite === undefined ? 0.06 * (o.a - o.de) : o.suite))) : o.a;
    const traces = dep.map(([y, m]) => { const d = inf || o.A > x1 ? o.de : o.A, pts = [[d, y - m * (x1 - d)]], tirets = []; let x = x1; if (o.A > x1) tirets.push([[x1, y], [o.A, y + m * (o.A - x1)]]);
      o.L.forEach(([xi, f], i) => { y += m * (xi - x); x = xi; pts.push([x, y]); m -= y / f; const q = o.dep ? Infinity : im[i][0], suiv = o.L[i + 1];
        if (isFinite(q) && q < x) tirets.push([[x, y], [q, y + m * (q - x)]]);
        if (suiv && isFinite(q) && q > suiv[0]) tirets.push([[suiv[0], y + m * (suiv[0] - x)], [q, y + m * (q - x)]]); });
      pts.push([bout, y + m * (bout - x)]); return [pts, tirets]; });
    const ys = traces.flatMap(q => [...q[0].slice(0, -1), ...(o.tout ? q[0].slice(-1) : []), ...(o.plan ? [] : q[1].flat())].map(q => Math.abs(q[1]))), k = amp / Math.max(...ys, ...(o.h ? im.map(q => isFinite(q[0]) ? Math.abs(q[1]) : 0) : [])), Y = v => y0 - v * k;
    const fini = pts => { const [a, b] = pts.slice(-2), m = (b[1] - a[1]) / (b[0] - a[0]); return Math.abs(b[1]) * k > amp + 4 ? a[0] + (Math.sign(b[1]) * (amp + 4) / k - a[1]) / m : b[0]; }, xfin = Math.min(...traces.map(q => fini(q[0])));      // les deux bords s'arrêtent ensemble
    const coupe = pts => { const [a, b] = pts.slice(-2), m = (b[1] - a[1]) / (b[0] - a[0]); return xfin < b[0] && xfin > a[0] ? [...pts.slice(0, -1), [xfin, a[1] + m * (xfin - a[0])]] : pts; };
    const px = pts => pts.map(q => [X(q[0]), Y(q[1])]);
    let s = axe(8, 312, y0), sus = "";
    if (o.corps) s += murs(X(x1) - 6, X(xl) + 6, y0, amp + 7);
    if (o.oeil !== undefined) s += oe(X(o.oeil), y0, ro);
    const L = traces.map(([pts]) => { const q = px(coupe(pts)); if (o.oeil !== undefined) { const xc = X(o.oeil), xr = xc + 1.975 * ro, N = xc + 0.35 * ro; let yr = y0; if (isFinite(fin) && o.h) { const hi = im[im.length - 1]; yr = y0 + (y0 - Y(hi[1])) * (xr - N) / (N - X(hi[0])); } else if (o.h || o.dep) { const u = q[q.length - 1], w = q[q.length - 2]; yr = y0 + (u[1] - w[1]) / (u[0] - w[0]) * (xr - N); } yr = Math.max(y0 - ro * 0.7, Math.min(y0 + ro * 0.7, yr)); q.push([xc + 1.05 * ro + Math.sqrt((0.925 * ro) ** 2 - (yr - y0) ** 2), yr]); /* il s'arrête sur la rétine, qui est courbe */ } return q; });
    const lens = o.L.map(([x, f]) => o.loupe ? tube(X(x) - 4, y0 + amp + 12, 8, 26) + monte(X(x), y0, amp + 4) : o.corps ? monte(X(x), y0, amp + 4, f < 0 ? "div" : "conv") : verre(X(x), y0, amp + 6, f < 0 ? "div" : "conv", { bombe: 10 })).join("");
    s += lens + (L.length === 2 && !o.fils ? faisceau(L[0], L[1]) : L.map(q => rayon(q)).join(""));
    if (!o.plan) traces.forEach(([, tir]) => tir.forEach(q => { s += rayon(px(q), "", true); }));
    if (o.ecran !== undefined) s += toile(X(o.ecran), y0, amp + 8); if (o.capteur !== undefined) s += capteur(X(o.capteur), y0, amp + 2);
    const bas = y0 + amp + (o.corps ? 32 : 24), lignes = (o.cotes || []).map(c => Array.isArray(c[0]) ? c : [c]), yc = i => bas + 23 + 22 * i;
    // rappels : du point vers son nom, puis vers ses cotes
    const rappel = {}; lignes.forEach((l, i) => l.forEach(c => [c[0], c[1]].forEach(x => { rappel[x] = Math.max(rappel[x] || 0, yc(i)); })));
    Object.keys(rappel).forEach(x => { const li = o.L.find(q => q[0] === +x), nom = (o.noms || []).some(q => Math.abs(q[0] - x) < 0.01 && Math.abs(q[2] || 0) < 20) || (li && li[2] && Math.abs(li[3] || 0) < 26), hb = li ? y0 + amp + (o.corps ? 16 : o.loupe ? 40 : 9) : y0 + 4; if (nom) { if (!li && !(o.corps && +x > x1 && +x < xl)) s += trait(X(+x), hb, X(+x), bas - 13); s += trait(X(+x), bas + 5, X(+x), rappel[x] - 5); } else s += trait(X(+x), hb, X(+x), rappel[x] - 5); });
    const petite = (x, h, c) => { const e = Math.sign(h); return `<path d="M${n(x)} ${n(y0)}V${n(y0 - h + 2.6 * e)}" class="so-l so-l-${c}" stroke-width="2"/><path d="M${n(x - 3)} ${n(y0 - h + 3 * e)}h6L${n(x)} ${n(y0 - h - 0.8 * e)}Z" class="so-f-${c}"/>`; };      // une flèche de quelques pixels reste une flèche
    const fl = (x, v, c, vi) => Math.abs(v * k) < 9 && !vi ? petite(X(x), Math.max(5.5, Math.abs(v * k)) * Math.sign(v), c) : Math.abs(v * k) > 5 ? objet(X(x), y0, v * k, { c, virtuel: vi }) : objet(X(x), y0, 5 * Math.sign(v), { c });
    if (o.h) { if (!inf) s += fl(o.A, o.h, "vert", o.A > x1); im.forEach(([x, v], i) => { if (isFinite(x) && x >= o.de && x <= o.a) { const suiv = o.L[i + 1]; s += fl(x, v, "rouge", x < o.L[i][0] || (suiv && x > suiv[0])); } }); }
    else if (!o.dep) { if (!inf && o.A > x1) s += point(X(o.A), y0, "vert"); else if (!inf) s += halo(X(o.A), y0, 4) + point(X(o.A), y0, "vert"); im.forEach(([x], i) => { if (isFinite(x) && x >= o.de && x <= o.a && !(o.plan && i < im.length - 1)) s += point(X(x), y0, "rouge"); }); }
    o.L.forEach(([x, , nom, dx]) => { if (nom) s += g(X(x) + (dx || 0), bas, nom); });
    (o.noms || []).forEach(([x, nom, dx, haut]) => { s += g(X(x) + (dx || 0), haut ? y0 - haut : bas, nom); });
    lignes.forEach((l, i) => l.forEach(c => { s += ct(X(c[0]), X(c[1]), yc(i), c[2], c[3], c[4]); }));
    if (o.plan) { const a = traces[0][0], z = a[a.length - 2], w = a[a.length - 1], xh = z[0] + (a[0][1] - z[1]) * (w[0] - z[0]) / (w[1] - z[1]); s += rayon(px([z, [xh, a[0][1]]]), "", true) + trait(X(xh), y0 - amp - 8, X(xh), y0 + amp + 8, "rouge") + (o.nomPlan ? g(X(xh) - 6, bas, "H'", "end", "rouge") : ""); }
    if (o.plus) s += o.plus(X, y0, amp, Y);
    let H = lignes.length ? yc(lignes.length - 1) + 8 : bas + 8;
    if (o.past) { s += past(H, o.past, o.cp); H += o.past.split("|").length * 16 + 10; }
    return [alt, () => s, H];
  }
  const une = (f, A, cotes, o = {}) => { const q = 1 / (1 / f + 1 / A), gm = q / A, lo = Math.min(A, q, -0.22 * Math.abs(q)), hi = Math.max(A, q, 0.3 * Math.abs(A), o.fin || 0), m = 0.05 * (hi - lo); return banc(`Lentille de focale ${mm(f)}. Objet ${A < 0 ? "à " + mm(-A) + " devant" : "virtuel, " + mm(A) + " après"} la lentille, image à ${mm(Math.abs(q))} ${q < 0 ? "devant, virtuelle" : "après, réelle"}, ${gm < 0 ? "renversée" : "droite"}.`, { L: [[0, f, ""]], A, h: 1, de: lo - m, a: hi + m, noms: [[A, "A"], [q, "A'"]], cotes, ...o }); };
  const deuxL = (alt, L0, A, noms, cotes, o) => { const xs = [A === undefined ? L0[0][0] - 0.3 * (L0[1][0] || 50) : A, ...L0.map(q => q[0]), ...noms.map(q => q[0])], lo = Math.min(...xs), hi = Math.max(...xs), m = 0.06 * (hi - lo); return banc(alt, { L: L0, A, de: lo - m, a: hi + m, noms, cotes, ...o }); };

  // =====================================================================
  // 2. LUNETTE afocale en coupe : tube, objectif, oculaire, œil derrière. Distances à l'échelle le long de l'axe
  // =====================================================================
  function lunette(alt, f1, f2, o = {}) {
    const x1 = 34, dg = Math.max(f2, 0), larg = o.larg || 196, k = larg / (f1 + dg), y = 48, h = 26, xf = x1 + f1 * k, x2 = xf + f2 * k, h2 = h * f2 / f1, xe = Math.max(x2 + (f2 < 0 ? 26 : 22), xf + 14), r = 19, he = f2 < 0 ? 17 : 15;
    let s = axe(6, 316, y) + murs(x1 - 8, x2 - 14, y, h + 7) + murs(x2 - 22, x2 + 9, y, he + 4, "metal", 5) + voit(xe, y, r, [[4, h], [x1, h], [x2, -h2 || 0]].map((q, i) => i === 2 ? [x2, -h2] : q).concat([[x2 + 1, -h2]])) + monte(x1, y, h + 4) + monte(x2, y, he, f2 < 0 ? "div" : "conv");
    if (f2 < 0) s += [1, -1].map(u => rayon([[x2, y + u * h2], [xf, y]], "", true)).join("");
    s += point(xf, y, "rouge") + (o.foyer ? (x2 - xf > 0 && x2 - xf < 24 ? g(xf - 5, y - 13, o.foyer, "end") : g(xf, y - 14, o.foyer)) : "");
    const yn = 102; s += g(x1 + 14, yn, o.n1 || "objectif") + g(Math.min(x2, 270), yn, o.n2 || "oculaire");
    const L = (o.cotes || []).map(c => Array.isArray(c[0]) ? c : [c]), yl = i => 126 + 22 * i, v = { 1: x1, 2: x2, F: xf }, vus = {};
    L.forEach((l, i) => l.forEach(q => { [q[0], q[1]].forEach(z => { vus[z] = i; }); s += ct(v[q[0]], v[q[1]], yl(i), q[2], q[3], q[4]); }));
    Object.keys(vus).forEach(z => { s += trait(v[z], z === "F" ? (Math.abs(xf - x2) < 34 ? 110 : y + 4) : 107, v[z], yl(vus[z]) - 5); });
    let H = L.length ? yl(L.length - 1) + 9 : 112; if (o.past) { s += past(H, o.past); H += o.past.split("|").length * 16 + 10; }
    return [alt, () => s, H];
  }
  const lun = (f1, f2, p, cotes, o) => lunette(`Lunette à l'échelle : focale de l'objectif ${mm(f1)}, de l'oculaire ${mm(f2)}, foyers confondus.`, f1, f2, { cotes: cotes || [[[1, "F", "f'obj = " + mm(f1)], ["F", 2, "f'oc = " + mm(f2), "d"]].slice(0, 1)], past: p, ...o });

  // =====================================================================
  // 3. CHAÎNE DES CONJUGUÉS : les images, et la vraie pièce traversée entre deux
  // =====================================================================
  function chaine(alt, cases, elements, p) {          // elements : [nom, "conv" | "div" | "oeil"]
    const N = cases.length, e = N > 3 ? 36 : 46, w = (312 - e * (N - 1)) / N, y = 58, c = ["clair", "sable", "or", "vert"]; let s = axe(4, 316, y);
    cases.forEach(([a, b], i) => { const x = 4 + i * (w + e); s += bloc(x + 1, y - 23, w, 46, i === N - 1 ? "vert" : c[i], "", "") + t(x + w / 2, y - 3, a, "middle", "montant t-" + (i === N - 1 ? "vert" : c[i])) + t(x + w / 2, y + 14, b, "middle", "t-" + (i === N - 1 ? "vert" : c[i]));
      if (i) { const [nom, f] = elements[i - 1], xm = x - e / 2; s += (f === "oeil" ? oe(xm - 13, y, 13) : verre(xm, y, 26, f || "conv", { bombe: 8, symbole: false })) + g(xm, 18, nom) + `<path d="M${n(xm - 4)} ${y + 38}l8 0m-4 -4l4 4l-4 4" class="so-l so-l-rouge" stroke-width="2.4"/>`; } });
    return [alt, () => s + (p ? past(106, p) : ""), p ? 110 + p.split("|").length * 16 + 6 : 106];
  }

  // =====================================================================
  // 4. MIROIRS, TÉLESCOPE, REFLEX, PROJECTEUR
  // =====================================================================
  const nounours = (x, y, k, o = 1) => gr(x, y, O.patient(0, 0), k, 0, o);
  const miroirPlan = alt => [alt, () => { const xm = 166, xo = 84, xi = 248, y = 42, ex = 58, ey = 112, r = 18, yi = v => ey + v + (y - ey - v) * (xm - ex) / (xi - ex);
    return `<rect x="${xm}" y="4" width="8" height="126" rx="2" fill="url(#so-metal)" class="so-piece"/><path d="M${xm} 5V129" stroke="#8ec9ee" stroke-width="3"/>` + nounours(xo, y, 0.5) + nounours(xi, y, 0.5, 0.45) + gr(ex - 1.05 * r, ey, oeil(0, 0, r, { nerf: false }), [-1, 1]) + faisceau([[xo + 14, y + 4], [xm, yi(-4)], [ex, ey - 4]], [[xo + 14, y + 4], [xm, yi(4)], [ex, ey + 4]]) + rayon([[xm + 8, yi(-4) - 3], [xi, y]], "", true) + rayon([[xm + 8, yi(4) - 3], [xi, y]], "", true)
      + g(xo, 82, "objet", "end") + g(xi, 84, "image virtuelle") + ct(xo, xm, 142, "d") + ct(xm, xi, 142, "d") + trait(xi, 90, xi, 138) + past(152, "même distance, même taille"); }, 178];
  const projecteur = alt => [alt, () => { const y = 58, xl = 30, xc = 78, xd = 100, xo = 192, xe = 302, h = 28;
    return axe(8, 312, y) + `<rect x="6" y="12" width="104" height="92" rx="8" fill="url(#so-tube)" class="so-piece" opacity=".3"/>` + faisceau([[xl, y], [xc, y - h], [xo, y], [xe, y + h * (xe - xo) / (xo - xc)]], [[xl, y], [xc, y + h], [xo, y], [xe, y - h * (xe - xo) / (xo - xc)]]) + ampoule(xl, y, 10) + verre(xc, y, 34, "conv", { symbole: false }) + `<rect x="${xd - 3}" y="${y - 26}" width="6" height="52" rx="1" fill="#fff" stroke="#1b2233"/><rect x="${xd - 3}" y="${y - 15}" width="6" height="30" fill="#d2432f"/>` + murs(xo - 20, xo + 18, y, 24) + monte(xo, y, 20) + halo(xo, y, 4) + toile(xe, y, 46)
      + g(xc - 8, 122, "condenseur") + g(xd + 8, 24, "diapositive", "start") + g(xo, 122, "objectif") + g(xe + 6, 122, "écran", "end") + past(134, "l'image du filament tombe dans l'objectif"); }, 160];
  // Miroir concave : réflexion exacte. o.para : parabole ; o.hs : hauteurs des rayons ; dernier en bleu si o.bord
  function concave(alt, o) {
    const xs = o.xs || 280, y = 58, R0 = o.R, f = R0 / 2, C = xs - R0, Xm = h => o.para ? xs - h * h / (4 * f) : C + Math.sqrt(R0 * R0 - h * h), cr = h => o.para ? xs - f : C + R0 / (2 * Math.cos(Math.asin(h / R0)));
    let s = axe(6, 314, y); [...o.hs].reverse().forEach((h, i) => { const c = cr(h), x = Xm(h), z = c - (o.q || 34), v = h * (1 - (x - z) / (x - c)), q = o.bord && i === 0 ? "bleu" : "", l = u => [[10, y - u * h], [x, y - u * h], [z, y - u * v]]; s += o.hs.length > 1 && !o.bord ? rayon(l(1)) + rayon(l(-1)) : faisceau(l(1), l(-1), q); });
    s += miroir([...Array(27)].map((_, i) => { const h = -52 + i * 4; return [Xm(h), y - h]; })); o.hs.forEach((h, i) => { s += point(cr(h), y, o.bord && i === o.hs.length - 1 ? "bleu" : "rouge"); });
    return [alt, () => s + (o.plus ? o.plus(y, C, xs - f, xs) : ""), o.H];
  }
  const miroirFC = (alt, p) => concave(alt, { R: 232, para: true, hs: [44], H: 194, plus: (y, C, F, xs) => point(C, y) + g(C, y - 10, "C") + g(F, y - 14, "F", "middle", "rouge") + trait(C, y + 6, C, 152) + trait(F, y + 6, F, 124) + trait(xs, y + 54, xs, 152) + ct(F, xs, 130, "300 mm", "", "rouge") + ct(C, xs, 158, "R = 600 mm") + past(168, p) });
  const centreC = (alt, R = "R = 600 mm", nu) => [alt, () => { const y = 58, xs = 286, C = 60, Fo = 173, h = 32; return axe(6, 314, y) + faisceau([[C, y - h], [xs - 2, y - h], [C, y + h]], [[C, y - h], [xs - 2, y + h], [C, y + h]]) + miroir([...Array(27)].map((_, i) => { const v = -52 + i * 4; return [xs - v * v / 460, y + v]; })) + objet(C, y, h, { c: "vert" }) + objet(C, y, -h) + point(Fo, y) + g(Fo, y - 12, "F") + g(C - 10, y + 18, nu ? "C = A" : "C", "end") + (nu ? g(C - 13, y - h + 6, "B", "end") + g(C - 13, y + h + 4, "B'", "end") + g(xs + 9, y - 7, "S", "start") : g(C + 10, y - h - 6, "objet", "start", "vert") + g(C + 10, y + h + 14, "image", "start", "rouge") + trait(C, y + h + 4, C, 122) + trait(xs, y + 54, xs, 122) + ct(C, xs, 128, R) + past(138, "objet en C : image en C, renversée")); }, nu ? 116 : 164];
  // Télescope de Newton
  function newton(alt, o = {}) {
    const xs = 296, f = 226, y = 92, xF = xs - f, xm = xF + 52, h = 26, yo = y - 52, tb = 34;
    let s = axe(8, xs, y) + (o.plan === false ? tube(26, y - tb - 6, xs - 16, 6) : tube(26, y - tb - 6, xm - 42, 6) + tube(xm + 16, y - tb - 6, xs + 10 - xm - 16, 6)) + tube(26, y + tb, xs - 16, 6);
    if (o.plan === false) s += faisceau([[4, y - h], [xs, y - h], [xF, y]], [[4, y + h], [xs, y + h], [xF, y]]);
    else { const b = v => { const m = v / f, x = xm + (xm - xF) * m / (1 - m), yy = y + (x - xF) * m, a = (xm - x) / (yo - yy); return [[4, y + v], [xs, y + v], [x, yy], [xm, yo], [xm + a * -14, yo - 14]]; }, B = [b(-h), b(h)]; const k = B.map(q => q[4][0]); s += faisceau(B[0].slice(0, 4), B[1].slice(0, 4)) + faisceau([B[0][3], B[0][4], [k[0], 6]], [B[1][3], B[1][4], [k[1], 6]]) + [0, 1].map(i => rayon([B[i][2], [xF, y]], "", true)).join(""); }
    s += miroir([...Array(17)].map((_, i) => { const v = -32 + i * 4; return [xs - v * v / (4 * f), y + v]; }), 8);
    if (o.plan !== false) s += plan(xm - 2, y - 2, 15, 45, 4) + tube(xm - 18, yo - 26, 5, 38, "metal") + tube(xm + 13, yo - 26, 5, 38, "metal") + `<ellipse cx="${xm}" cy="${yo - 14}" rx="13" ry="4" class="so-verre"/>` + point(xm, yo, "rouge") + g(xm + 26, yo - 12, "oculaire", "start") + point(xF, y, "rouge") + g(xm - 22, y + 19, "miroir plan", "end") + (o.replie ? g(xF, y - 10, "A₁") + g(xm - 24, yo + 4, "A₂", "end") : "") + g(xs + 14, y - 46, "miroir principal", "end");
    else s += halo(xF, y, 5) + point(xF, y, "rouge") + g(xF, y - 12, "A₁") + trait(xF, y + 8, xF, 146) + trait(xs, y + 40, xs, 146) + ct(xF, xs, 152, "f' = 800 mm", "", "rouge");
    const H = o.plan === false ? 162 : 144; return [alt, () => s + past(H, o.past), H + o.past.split("|").length * 16 + 10];
  }
  // Appareil reflex en coupe : objectif, miroir à 45°, dépoli, loupe (k px par mm)
  function reflex(alt, k, loupe, p) {
    const x0 = 56, y0 = loupe ? 126 : 84, xm = x0 + 30 * k, xF = x0 + 50 * k, yd = y0 - 20 * k, h = loupe ? 15 : 24, u = loupe ? 17 : 26;
    let s = `<path d="M${n(x0 + 12)} ${n(yd - 6)}H${n(xF + 34)}V${n(y0 + h + 12)}H${n(x0 + 12)}Z" fill="url(#so-tube)" class="so-piece" opacity=".28"/>` + axe(8, xF + 30, y0) + capteur(xF + 24, y0, h);
    const b = v => { const m = v / (xF - x0), x = x0 + (xm - x0 + v) / (1 + m), y = y0 - v + m * (x - x0); return [[8, y0 - v], [x0, y0 - v], [x, y], [xm, yd], x, y]; }, B = [b(h), b(-h)];
    s += faisceau(B[0].slice(0, 4), B[1].slice(0, 4)) + [0, 1].map(i => rayon([B[i][2], [xF, y0]], "", true)).join("");
    if (loupe) { const yl = yd - 40 * k, q = B.map(z => { const a = (xm - z[4]) / (yd - z[5]); return [[xm, yd], [xm + a * (yl - yd), yl], [xm + a * (yl - yd), 6]]; }); s += faisceau(q[0], q[1]) + `<ellipse cx="${n(xm)}" cy="${n(yl)}" rx="28" ry="7" class="so-verre"/>` + tube(xm - 37, yl - 6, 9, 12, "laiton") + tube(xm + 28, yl - 6, 9, 12, "laiton") + g(xm + 46, yl + 4, "loupe", "start") + d2(xm + 46, 16, "A' à l'infini", "start") + cv(xm - 48, yl, yd, "40 mm", "end"); }
    s += plan(xm, y0, u, -45, 5) + murs(x0 - 18, x0 + 12, y0, h + 6) + monte(x0, y0, h + 2) + `<rect x="${n(xm - 34)}" y="${n(yd - 3)}" width="68" height="5" rx="1.5" fill="#fff" stroke="#7d8698" stroke-width="1.4"/>` + point(xF, y0, "rouge") + point(xm, yd, "rouge") + g(xF + 4, y0 - 8, "A₁");
    s += (loupe ? g(xm + 46, yd + 3, "dépoli : A₂ = Flou", "start") : g(xm - 42, yd + 3, "dépoli", "end")) + g(x0 - 4, y0 + h + 28, "objectif") + g(xm + 8, y0 + h + 28, "miroir");
    if (!loupe) s += cv(xF + 44, yd, y0, "20 mm", "start", "rouge") + trait(xm + 36, yd, xF + 38, yd) + trait(xF + 8, y0, xF + 38, y0) + trait(x0, y0 + h + 34, x0, y0 + h + 44) + trait(xm, y0 + h + 34, xm, y0 + h + 44) + ct(x0, xm, y0 + h + 50, "30 mm");
    const H = y0 + h + (loupe ? 38 : 60); return [alt, () => s + past(H, p), H + 26];
  }
  // =====================================================================
  // 5. FOYERS, VERGENCES, FORME DES VERRES
  // =====================================================================
  function foyer(f, p, o = {}) {                     // f en mm ; le faisceau parallèle et son foyer
    const d = f < 0, x0 = d ? 200 : 92, L = 150, xf = d ? x0 - L : x0 + L, y = 50, k = 30; let s = axe(8, 312, y);
    if (d) s += verre(x0, y, 38, "div") + faisceau([[12, y - 20], [x0, y - 20], [308, y - 20 - 20 * 108 / L]], [[12, y + 20], [x0, y + 20], [308, y + 20 + 20 * 108 / L]]) + [1, -1].map(u => rayon([[x0, y - u * 20], [xf, y]], "", true)).join("");
    else s += toile(xf, y, 34) + verre(x0, y, 40, "conv") + faisceau([[12, y - k], [x0, y - k], [xf, y]], [[12, y + k], [x0, y + k], [xf, y]]) + halo(xf, y, 5);
    s += point(xf, y, "rouge") + g(xf + (d ? 0 : 16), y - (d ? 27 : 12), "F'", d ? "middle" : "start", "rouge") + trait(xf, d ? y + 6 : y + 38, xf, 106) + trait(x0, 94, x0, 106) + ct(x0, xf, 112, o.cote || "f' = " + mm(f), "", "rouge") + (o.plus || "") + past(122, p);
    return [o.alt || (d ? `Lentille divergente : les rayons sortent en s'écartant, comme venus de F', ${nb(-f)} mm avant la lentille.` : `Le faisceau parallèle converge en F', à ${nb(f)} mm après la lentille.`), () => s, 126 + p.split("|").length * 16 + 6];
  }
  const fleur = (x, y, k = 1) => gr(x, y, `<path d="M0 6V34M0 24q10 -10 13 -2q-6 7 -13 6" fill="#2c8f5b" stroke="#1c7045" stroke-width="2.4"/>` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="5.4" ry="7.5" fill="#e88f6b" stroke="#b5301d" stroke-width="1" transform="rotate(${a})"/>`).join("") + rond(0, 0, 4.6, "#edc063", 'stroke="#a87420"'), k);
  // Bonnette macro : la fleur au foyer de la bonnette, l'appareil réglé sur l'infini
  const macro = (alt, D, d) => [alt, () => { const y = 58, xa = 40, xb = 166, xo = 196, xs = 262, h = 22; return axe(8, 300, y) + `<rect x="184" y="${y - 40}" width="102" height="80" rx="9" fill="url(#so-tube)" class="so-piece" opacity=".35"/>` + faisceau([[xa, y], [xb, y - h], [xo, y - h], [xs, y]], [[xa, y], [xb, y + h], [xo, y + h], [xs, y]]) + capteur(xs, y, 28) + verre(xb, y, 32, "conv") + murs(xo - 14, xo + 16, y, 28) + monte(xo, y, 25) + fleur(xa, y, 1) + g(xb - 4, 14, "bonnette " + D, "end") + g(236, 14, "réglé sur l'infini") + trait(xa, y + 38, xa, 112) + trait(xb, y + 36, xb, 112) + ct(xa, xb, 118, "f' = " + d, "", "rouge") + past(128, "la fleur au foyer : rayons parallèles, net"); }, 154];
  // Forme d'un verre : faces à l'échelle avec leurs centres. R1, R2 en mm (Infinity : plane), positifs si le centre est du côté de la sortie
  function forme2(alt, R1, R2, n1, n2, p, o = {}) {
    const k = o.k, x = o.x, y = 60, h = o.h || 44, fl = (r, v) => isFinite(r) ? Math.sign(r) * (Math.abs(r) * k - Math.sqrt((r * k) ** 2 - v * v)) : 0, xb = x + 7 + Math.max(0, fl(R1, h) - fl(R2, h)), arc = (sx, r) => [...Array(23)].map((_, i) => { const v = -h + h * i / 11; return [sx + fl(r, v), y + v]; });
    const A = arc(x, R1), B = arc(xb, R2); let s = axe(8, 312, y) + `<path d="${chemin([...A, ...B.slice().reverse()])}Z" class="so-verre"/><path d="${chemin(A.slice(3, 11).map(q => [q[0] + 4, q[1]]))}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`;
    [[R1, x, A[4], o.une ? "C" : "C₁", -12, "vert"], [R2, xb, B[18], "C₂", 20, "rouge"]].forEach(([r, sx, z, c, dy, q]) => { if (!isFinite(r)) return; const cx = sx + r * k; q = o.coul ? o.coul[c === "C₂" ? 1 : 0] : q; s += trait(cx, y, z[0], z[1], q) + point(cx, y, q) + g(cx, y + dy, c, "middle", q) + (r === R1 ? g((cx + z[0]) / 2 + 6, (y + z[1]) / 2 - 17, "R = " + mm(Math.abs(r)), "start") : g((cx + z[0]) / 2 + (r < 0 ? -6 : 6), (y + z[1]) / 2 + 26, "R = " + mm(Math.abs(r)), r < 0 ? "end" : "start")); });
    return [alt, () => s + (n1 ? g(o.xn1 || 12, o.yn1 || 20, n1, "start") : "") + (n2 ? g(o.xn2 || 12, o.yn2 || 112, n2, "start") : "") + past(122, p), 126 + p.split("|").length * 16 + 6];
  }
  // Deux lentilles accolées : leurs vergences s'ajoutent
  const signe = (x, y, c) => `<path d="${c === "=" ? `M${x - 6} ${y - 4}h12M${x - 6} ${y + 4}h12` : `M${x - 7} ${y}h14M${x} ${y - 7}v14`}" class="so-l" stroke-width="3"/>`;
  function accolees(alt, l, p) {                     // l = [[D, nom], [D, nom], [D, nom]]
    const y = 54; return [alt, () => l.map(([D, nom], i) => { const x = [52, 160, 268][i]; return (i === 2 ? `<g>${verre(x - 5, y, 34, "conv", { symbole: false })}</g>` : verre(x, y, 34, D < 0 ? "div" : "conv", { bombe: 5 + Math.abs(D) * 0.75, symbole: false })) + (i === 2 && l.colle !== false ? verre(x + 5, y, 34, "div", { symbole: false }) : "") + g(x, 108, dio(D), "middle", D < 0 ? "rouge" : "vert") + (nom ? d2(x, 12, nom) : ""); }).join("") + signe(106, y, "+") + signe(214, y, "=") + past(120, p), 146];
  }

  // =====================================================================
  // 6. L'ŒIL DEVANT UNE IMAGE : distances à l'échelle, puis le compte de l'accommodation en blocs
  // =====================================================================
  // R : réfraction (δ) ; im : distance de l'image devant l'œil en cm (Infinity possible) ; acc : montrer le compte ; zone : [loin, près] ; prox
  const barre = (x, y, w, c, a, b) => { const plein = `${a} ${b}`; return bloc(x, y, w, 25, c, "", "") + t(x + w / 2 - 1, y + 17, largeur(plein, 7) + 8 < w ? plein : b, "middle", "fort t-" + c); };
  function regard(alt, o) {
    const R = o.R, dr = R ? 100 / Math.abs(R) : Infinity, hyper = R > 0, y = 40, r = 24, xc = hyper && !o.sansR ? 176 : 246, ds = [o.im, hyper ? 0 : dr, o.prox].filter(v => v && isFinite(v)), max = o.max || Math.max(...ds, 1), kx = Math.min((xc - (o.im === Infinity || dr === Infinity ? 60 : 40)) / max, hyper && !o.sansR ? 124 / dr : 99), X = v => xc - v * kx, xr = xc + 1.975 * r;
    let s = axe(8, 314, y);
    if (o.zone) { const a = o.zone[0] === Infinity ? 10 : X(o.zone[0]), b = X(o.zone[1]); s += `<rect x="${n(a)}" y="${y - 14}" width="${n(b - a)}" height="28" rx="6" class="so-lum so-lum-vert"/>`; }
    const h = 8, rm = hyper ? -dr : dr;
    // la lumière qui entre : venue de l'image, ou visant le remotum derrière l'œil
    if (o.im === Infinity) s += R < 0 ? oe(xc, y, r) + O.lumiereOeil(xc + 1.05 * r, y, r, h + 2, -14, 10) : voit(xc, y, r, [[10, h + 2], [xc - 1, h + 2]], { cristallin: o.acc ? "bombe" : undefined });
    else if (o.im) s += voit(xc, y, r, [[X(o.im), 0], [xc - 1, h]], { cristallin: o.acc && 100 / o.im + R > 0.1 ? "bombe" : undefined });
    else if (hyper) s += voit(xc, y, r, [[10, 9 * (X(rm) - 10) / (X(rm) - xc)], [xc - 1, 9]]) + [1, -1].map(u => rayon([[xr, y - u * 9 * (X(rm) - xr) / (X(rm) - xc)], [X(rm), y]], "", true)).join("");
    else s += voit(xc, y, r, [[X(rm), 0], [xc - 1, h]]);
    if (R && !o.sansR) { const nom = o.cr || nb(dr) + " cm", xq = Math.min(X(rm), 278); s += point(X(rm), y, "vert") + g(xq, y + 24, "remotum", "middle", "vert") + (o.cote ? "" : t(xq, y + 39, nom)); if (o.cote) s += trait(X(rm), y + 28, X(rm), y + 50) + trait(xc, y + 26, xc, y + 50) + ct(xc, X(rm), y + 55, o.cr, "", "rouge"); }
    if (o.im === Infinity) s += g(10, 12, o.nomIm || "image à l'infini", "start", "rouge"); else if (o.im) s += objet(X(o.im), y, 22) + g(Math.max(X(o.im) + (o.dx || 0), 6 + largeur(o.nomIm || "image à " + nb(o.im) + " cm") / 2), 12, o.nomIm || "image à " + nb(o.im) + " cm", "middle", "rouge");
    if (o.prox) s += point(X(o.prox), y, "bleu") + g(X(o.prox), y + 24, o.nomProx || "proximum", "middle", "bleu") + t(X(o.prox), y + 39, o.cp || nb(Math.round(o.prox)) + " cm");
    let H = o.cote ? 102 : (R && !o.sansR) || o.prox ? 88 : 74; const v = o.im === Infinity ? 0 : 100 / o.im;
    if (o.acc) { const ac = v + R, k = 276 / Math.max(v, ac), a = 22;
      if (hyper) s += barre(a, H, ac * k, "vert", "à fournir", nb(ac, 2) + " δ") + (v ? barre(a, H + 28, v * k, "gris", "image", nb(v, 2) + " δ") + barre(a + v * k, H + 28, R * k, "or", "hypermétropie", nb(R, 2) + " δ") : barre(a, H + 28, R * k, "or", "son hypermétropie", nb(R, 2) + " δ"));
      else if (R) s += barre(a, H, v * k, "gris", "pour voir l'image", nb(v, 2) + " δ") + barre(a, H + 28, -R * k, "or", "sa myopie", nb(-R, 2) + " δ") + barre(a - R * k, H + 28, ac * k, "vert", "à fournir", nb(ac, 2) + " δ");
      else s += barre(a, H, v * k, "vert", "à fournir", nb(v, 2) + " δ");
      H += R ? 62 : 34; o.past = o.past || (R ? v ? `${nb(v, 2)} ${R < 0 ? "−" : "+"} ${nb(Math.abs(R), 2)} = ${nb(ac, 2)} δ à fournir` : `${nb(ac, 2)} δ rien que pour voir net au loin` : `1 ÷ ${nb(o.im / 100, 2)} = ${nb(v, 2)} δ`); }
    if (o.past) { s += past(H, o.past); H += o.past.split("|").length * 16 + 10; }
    return [alt, () => s, H];
  }
  const acc = (R, im, o) => regard(`L'image est à ${nb(im)} cm devant l'œil. ${R ? `Réfraction ${dio(R)}. ` : ""}Accommodation à fournir : ${nb(100 / im + R, 2)} δ.`, { R, im, acc: true, ...o });
  const sansAcc = (R, p, o) => regard(R < 0 ? `Le remotum du myope est à ${nb(-100 / R)} cm devant l'œil.` : `Le remotum de l'hypermétrope est à ${nb(100 / R)} cm derrière l'œil.`, { R, past: p, cote: true, ...o });

  // =====================================================================
  // 7. RÉGLAGE DE L'OCULAIRE : A₁ ne bouge pas, l'oculaire se déplace dans son tube
  // =====================================================================
  // R : réfraction (δ) ; f : focale de l'oculaire (mm) ; l'œil reste au foyer image de l'oculaire
  function oculaire(R, f, o = {}) {
    const fx = 84, xA = 52, l0 = xA + fx, vrai = -f * f * R / 1000, gros = Math.abs(vrai) / f * fx < 8, dx = gros ? 13 * Math.sign(vrai) : vrai / f * fx, l1 = l0 - dx, k = 5.4, y1 = 40, y2 = 128, p = k * (1 / (fx - dx) - 1 / fx), my = R < 0, r = 21;      // k : demi-largeur du faisceau, celle de la pupille
    const scene = (y, l, pente) => axe(8, 308, y) + murs(l - 40, l + 14, y, 25, "metal", 5) + voit(l + fx, y, r, [[xA, 0], [l, k], [l + fx - 1, k + pente * (fx - 1)]]) + monte(l, y, 22) + `<path d="M${xA} ${y - 20}V${y + 20}" class="so-l so-l-rouge" stroke-width="2.4"/>` + halo(xA, y, 4) + point(xA, y, "rouge");
    let s = trait(xA, y1 + 20, xA, y2 - 20, "rouge") + trait(l0, y1 + 34, l0, y2 - 34) + scene(y1, l0, 0) + scene(y2, l1, p);
    s += g(xA, y1 - 24, "A₁", "middle", "rouge") + g(312, y1 - 27, "emmétrope", "end") + g(312, y2 - 27, o.nom || (my ? "myope" : "hypermétrope"), "end") + t(l0 + 18, y2 + 39, my ? "rayons divergents" : "rayons convergents", "start") + t(l0 + 18, y1 + 39, "rayons parallèles", "start");
    s += fleche(l0, (y1 + y2) / 2 + 5, l1, (y1 + y2) / 2 + 5, "rouge", Math.abs(dx) > 16 ? 4 : 3) + trait(l1, (y1 + y2) / 2 + 10, l1, y2 - 34);
    if (gros && !o.sansValeur) s += d2(l0 + (my ? 12 : 24), (y1 + y2) / 2 + 9, "agrandi", "start");
    const val = nb(Math.abs(vrai)), q = o.past || (o.sansValeur ? (my ? "myope : rapprocher l'oculaire de A₁" : "hypermétrope : éloigner l'oculaire de A₁") : `${nb(f)}² × ${nb(Math.abs(R), 2).replace(/,?0+$/, "")} ÷ 1 000 = ${val} mm|` + (o.pas ? `${val} ÷ ${nb(o.pas, 2).replace(/0$/, "")} = ${nb(Math.abs(vrai) / o.pas)} tours de bague` : (my ? "rapprocher" : "éloigner") + " l'oculaire de A₁"));
    if (o.faux) { const xf = l0 - o.faux / Math.abs(vrai) * Math.abs(dx); s += trait(xf, y2 - 32, xf, y2 + 30, "rouge") + coche(xf, y2 + 30, false); }       // l'oculaire là où la réponse choisie le met
    return [`Au-dessus, réglage de l'emmétrope : A₁ au foyer objet, rayons parallèles. En dessous, ${my ? "pour le myope, l'oculaire est rapproché" : "pour l'hypermétrope, l'oculaire est éloigné"} de l'image intermédiaire${o.sansValeur ? "" : " de " + mm(Math.abs(vrai))} : les rayons sortent ${my ? "divergents" : "convergents"}.`, () => s + past(174, q), 178 + q.split("|").length * 16 - (q.includes("|") ? 10 : 0) + (q.includes("|") ? 14 : 6)];
  }

  // =====================================================================
  // 8. L'ŒIL RÉDUIT : un œil en coupe, plan de réfraction et rétine (écart à 16,7 mm agrandi 3 fois)
  // =====================================================================
  function oeilReduit(alt, V, l, p) {
    const f = 1000 / V, r = 50, k = 79 / 40 * r / (1000 / 60), x = 170, y = 56, xp = x - 1.05 * r, lg = (l - 1000 / 60) * k * 3, xf = x + 0.925 * r, xr = xf + lg, em = Math.abs(l - f) < 0.05;
    let s = axe(8, 312, y) + oeil(x, y, r, { nerf: false, long: lg }) + O.lumiereOeil(x, y, r, 20, -lg, 10, { long: lg }) + trait(xp, y - 48, xp, em ? 124 : 146) + point(xf, y, "rouge") + trait(xf, y + 6, xf, 124, "rouge") + g(xr + 12, 16, "rétine", "start") + ligne(xr + 10, 20, xr - 2, 34, "faible", 1.4);
    s += ct(xp, xf, 130, "f' = " + nb(f, 1) + " mm", "", "rouge"); let H = 140; if (!em) { s += trait(xr, y + 14, xr, 146) + ct(xp, xr, 152, "œil : " + nb(l) + " mm"); H = 162; s += d2(312, 134, "écart ×3", "end"); }
    return [alt, () => s + past(H, p), H + p.split("|").length * 16 + 10];
  }

  // ---------- Vergences : cas particuliers ----------
  const echelle2 = alt => [alt, () => [[38, 2, "dessin, 2 fois plus grand", "40 mm", ""], [128, 1, "vraie grandeur", "20 mm", "rouge"]].map(([y, k, nom, c, q]) => { const x = 40, f = 84 * k, h = 12 * k; return axe(8, 312, y) + faisceau([[12, y - h], [x, y - h], [x + f, y]], [[12, y + h], [x, y + h], [x + f, y]]) + verre(x, y, 14 * k + 4) + point(x + f, y, "rouge") + g(x + f + 8, y - 8, "F'", "start", "rouge") + trait(x, y + 16 * k + 4, x, y + 41 - (k === 1 ? 8 : 0)) + trait(x + f, y + 4, x + f, y + 41 - (k === 1 ? 8 : 0)) + ct(x, x + f, y + 46 - (k === 1 ? 8 : 0), c, "", q) + d2(312, y + (k === 1 ? 40 : -24), nom, "end"); }).join("") + past(174, "40 ÷ 2 = 20 mm, donc 1 ÷ 0,020 = +50 δ"), 200];
  const bleuRouge = (alt, fb, fr, nb1, nr, p) => [alt, () => { const x0 = 64, k = 200 / fr, y = 52, X = f => x0 + f * k, h = 32, L = (f, c) => faisceau([[x0, y - h], [X(f), y], [300, y + h * (300 - X(f)) / (f * k)]], [[x0, y + h], [X(f), y], [300, y - h * (300 - X(f)) / (f * k)]], c); return axe(8, 312, y) + faisceau([[10, y - h], [x0, y - h]], [[10, y + h], [x0, y + h]]) + L(fr, "rouge") + L(fb, "bleu") + `<path d="M${x0 - 4} ${y - 40}Q${x0 + 24} ${y} ${x0 - 4} ${y + 40}Z" class="so-verre"/>` + point(X(fb), y, "bleu") + point(X(fr), y, "rouge") + trait(X(fb), y + 6, X(fb), 107, "bleu") + trait(X(fr), y + 6, X(fr), 131, "rouge") + trait(x0, y + 42, x0, 131) + ct(x0, X(fb), 113, nb1, "", "bleu") + ct(x0, X(fr), 137, nr, "", "rouge") + past(148, p); }, 174];
  const troisCouleurs = alt => [alt, () => { const y = 54, x0 = 90, h = 34, C = [[190, "bleu"], [222, "vert"], [256, "rouge"]]; return axe(8, 312, y) + faisceau([[10, y - h], [x0, y - h]], [[10, y + h], [x0, y + h]]) + C.map(([x, c]) => rayon([[x0, y - h], [x, y], [300, y + h * (300 - x) / (x - x0)]], c) + rayon([[x0, y + h], [x, y], [300, y - h * (300 - x) / (x - x0)]], c)).join("") + verre(x0, y, 40) + C.map(([x, c]) => point(x, y, c)).join("") + trait(190, y + 6, 180, 96, "bleu") + trait(222, y + 6, 222, 96, "vert") + trait(256, y + 6, 264, 96, "rouge") + g(174, 110, "bleu", "middle", "bleu") + g(222, 110, "raie verte", "middle", "vert") + g(278, 110, "rouge", "middle", "rouge") + past(122, "une seule couleur imposée : un seul foyer", "vert"); }, 148];
  const foyersSymetriques = alt => [alt, () => { const y = 50, x = 160, f = 96; return axe(8, 312, y) + faisceau([[x - f, y], [x, y - 28], [312, y - 28]], [[x - f, y], [x, y + 28], [312, y + 28]]) + verre(x, y, 38) + halo(x - f, y, 4) + point(x - f, y, "vert") + point(x + f, y, "rouge") + g(x - f, y - 14, "F", "middle", "vert") + g(x + f, y - 12, "F'", "middle", "rouge") + trait(x - f, y + 8, x - f, 102) + trait(x, y + 42, x, 102) + trait(x + f, y + 6, x + f, 102) + ct(x - f, x, 108, "f < 0", "", "vert") + ct(x, x + f, 108, "f' > 0", "", "rouge") + past(118, "même distance, de l'autre côté : f = −f'"); }, 144];
  // Prisme : la lumière se sépare ; miroir : elle reste ensemble
  const prismeMiroir = (alt, p) => [alt, () => { const m = [...Array(13)].map((_, i) => { const v = -36 + i * 6; return [286 - v * v / 190, 54 + v]; }), xF = 206; return faisceau([[6, 70], [50, 52]], [[6, 76], [47, 59]]) + faisceau([[50, 52], [90, 52], [150, 64]], [[47, 59], [94, 58], [150, 74]], "rouge") + faisceau([[50, 52], [94, 58], [150, 78]], [[47, 59], [98, 64], [150, 94]], "bleu") + `<path d="M72 14L114 88H30Z" class="so-verre" stroke-linejoin="round"/><path d="M68 32L44 76" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>` + axe(172, 312, 54) + [["bleu", 26], ["rouge", 28]].map(([c, h]) => { const x = 286 - h * h / 190; return rayon([[172, 54 - h], [x, 54 - h], [xF, 54]], c) + rayon([[172, 54 + h], [x, 54 + h], [xF, 54]], c); }).join("") + miroir(m) + point(xF, 54, "rouge") + g(76, 110, "lentille : effet de prisme") + g(244, 110, "miroir : un seul foyer") + past(122, p); }, 148];

  // =====================================================================
  // 9. ÉTUDE DES CHAMPS
  // =====================================================================
  const bords = (l, p) => { const q = b => l[1] + (l[1] - b) * l[0] / (p[0] - l[0]); return { pleine: q(p[1]), moyen: q(0), total: q(-p[1]) }; };
  // Ce que l'œil voit dans l'instrument : fond noir, disque bien éclairé, puis le contour qui s'éteint
  const vue = (x, y, R, rp, rt) => { let s = rond(x, y, R, "#10141d", 'stroke="#7d8698" stroke-width="2.4"'); const N = 7; if (rt > rp + 0.5) for (let i = 0; i < N; i++) s += rond(x, y, rt - (rt - rp) * i / N, "#ffd766", `opacity="${n(0.16 + 0.02 * i) || 0.16}"`); return s + rond(x, y, rp, "#ffe9a8"); };
  function champs(alt, l, p, quoi, o = {}) {
    const c = bords(l, p), y = 60, x0 = 58, kx = 152 / p[0], amp = 46, ky = 44 / (o.ref || c.total), X = v => x0 + v * kx, Y = v => y - v * ky, xf = 276, kf = 34 / (o.ref || c.total);
    let s = axe(x0 - 8, X(p[0]) + 14, y); const lim = { pleine: p[1], total: -p[1] }, cl = { pleine: "vert", total: "bleu" };
    if (l[0] > 0) quoi.forEach(q => { [1, -1].forEach(u => { s += rayon([[x0, Y(u * c[q])], [X(p[0]), Y(u * lim[q])]], cl[q]); }); });
    if (quoi.length === 1 && quoi[0] === "pleine" || l[0] === 0) { const q = quoi[0]; s += faisceau([[x0, Y(c[q])], [X(p[0]), Y(p[1])]], [[x0, Y(c[q])], [X(p[0]), Y(-p[1])]], l[0] ? cl[q] : ""); }
    s += `<rect x="${x0 - 2.5}" y="${y - amp - 6}" width="5" height="${2 * amp + 12}" rx="2" fill="#fff" stroke="#7d8698" stroke-width="1.4"/>` + (l[0] ? diaph(X(l[0]), y, l[1] * ky, amp + 6) + g(X(l[0]), 126, "lucarne") : diaph(x0, y, l[1] * ky, amp + 8, 8)) + diaph(X(p[0]), y, p[1] * ky, amp + 6) + g(X(p[0]), 126, "pupille");
    quoi.forEach(q => { s += point(x0, Y(c[q]), cl[q]) + (o.unite === false ? "" : g(x0 - 8, Y(c[q]) + 4, nb(c[q]) + " mm", "end", cl[q])); });
    s += vue(xf, y, 40, c.pleine * kf, c.total * kf) + quoi.map(q => `<circle cx="${xf}" cy="${y}" r="${n(c[q] * kf)}" class="so-l so-l-${cl[q]}" stroke-width="2.6"/>`).join("") + d2(xf, 126, "vu de face");
    let H = 136; if (o.leg) { s += g(60, 146, "plein : pleine lumière", "start", "vert") + g(206, 146, "champ total", "start", "bleu"); H = 154; }
    return [alt, () => s + past(H, o.past), H + o.past.split("|").length * 16 + 10];
  }
  const pupilles = (alt, a, b, na, nb2, p) => { const c = q => bords([80, 14], [200, q]), k = 1.42; return [alt, () => [[78, a, na], [242, b, nb2]].map(([x, q, nom]) => vue(x, 52, 48, c(q).pleine * k, c(q).total * k) + iriseau(x, 122, 14, q * 1.15) + t(x + 22, 126, nom, "start")).join("") + fleche(142, 52, 178, 52) + past(144, p), 148 + p.split("|").length * 16 + 6]; };
  // Diaphragme à iris vu de face : lamelles de métal, trou de rayon o
  const iriseau = (x, y, r, o) => rond(x, y, r, "url(#so-metal)", 'class="so-piece"') + [...Array(6)].map((_, i) => { const a = i * Math.PI / 3, b = a + 1.25; return `<path d="M${n(x + o * Math.cos(a))} ${n(y + o * Math.sin(a))}L${n(x + r * Math.cos(b))} ${n(y + r * Math.sin(b))}" stroke="#5d6880" stroke-width="1.1"/>`; }).join("") + rond(x, y, o, "#ffe9a8", 'stroke="#2a3244" stroke-width="1.2"');
  // Demi-champ : la lucarne vue du centre de la pupille. o.quoi : ce qu'il y a au centre de la pupille
  function demiChamp(alt, d, r, o = {}) {
    const q = o.quoi === "objectif" ? -1 : 1, x1 = q < 0 ? 64 : o.quoi === "miroir" ? 276 : 250, k = 176 / d, kv = o.ky ? o.ky * 176 / 210 : Math.min(k, 36 / r), xl = x1 - q * d * k, y = 52, a = Math.atan(r * kv / (d * k)), lim = Math.min((q < 0 ? 306 - x1 : x1 - 14) * Math.tan(a), 44), xb = x1 - q * lim / Math.tan(a), ang = o.angle;
    let s = axe(8, 312, y) + faisceau([[xb, y - lim], [x1, y]], [[xb, y + lim], [x1, y]]) + diaph(xl, y, r * kv, 48, 7);
    s += o.quoi === "miroir" ? miroir([...Array(15)].map((_, i) => { const v = -42 + i * 6; return [x1 - v * v / 260, y + v]; })) : o.quoi === "objectif" ? verre(x1, y, 34) : o.quoi === "oculaire" ? monte(x1, y, 24) + oe(x1 + 16, y, 18) : diaph(x1, y, 10, 40);
    const ra = 54; s += `<path d="M${n(x1 - q * ra)} ${y}A${ra} ${ra} 0 0 ${q < 0 ? 0 : 1} ${n(x1 - q * ra * Math.cos(a))} ${n(y - ra * Math.sin(a))}" class="so-l so-l-rouge" stroke-width="2.6"/>` + cv(xl + 12, y, y - r * kv, "", "start", "bleu") + g(xl + 9, Math.max(12, y - r * kv - 7), mm(r), "start", "bleu") + g(xl, 118, o.nom || "lucarne") + g(x1, 118, { miroir: "miroir", objectif: "objectif", oculaire: "oculaire" }[o.quoi] || "pupille") + trait(xl, 122, xl, 138) + trait(x1, 122, x1, 138) + ct(Math.min(xl, x1), Math.max(xl, x1), 143, mm(d)) + (o.ky ? d2(x1 - q * 60, 20, "angle agrandi", "middle") : "");
    return [alt, () => s + past(153, o.past), 157 + o.past.split("|").length * 16 + 6];
  }
  function angles(alt, ds, p) {
    const k = 246 / Math.max(...ds.map(d => d[0])), x0 = 26, y = 56, m = Math.min(...ds.map(d => d[1] / d[0])); let s = axe(8, 312, y);
    ds.forEach(([d, r, nom]) => { const e = r / d === m, X = x0 + d * k, v = r * k * 1.35; if (e) s += faisceau([[x0, y], [308, y - v / (d * k) * (308 - x0)]], [[x0, y], [308, y + v / (d * k) * (308 - x0)]]); else s += [1, -1].map(u => trait(x0, y, X, y - u * v)).join(""); s += diaph(X, y, v, 48, 6) + g(X, 122, nom, "middle", e ? "rouge" : "") + t(X, 138, nb(r / d, 2), "middle", e ? "fort rouge" : ""); });
    return [alt, () => s + halo(x0, y, 4) + point(x0, y) + g(x0, y - 14, "A") + d2(8, 138, "rayon ÷ dist.", "start") + past(148, p), 174];
  }
  const eclairement = (alt, v) => [alt, () => { const Yy = p => 100 - 0.76 * p, x0 = 40, x1 = 124, x2 = 262, xv = v === 100 ? x1 : 193; let s = `<path d="M${x0} 100V${Yy(100)}H${x1}L${x2} 100Z" fill="#f6b21b" opacity=".45"/><path d="M${x0} ${Yy(100)}H${x1}L${x2} 100" class="so-rayon" stroke-width="3"/>` + fleche(x0, 100, 306, 100, "", 1.8) + fleche(x0, 104, x0, 6, "", 1.8); s += `<rect x="${x0}" y="106" width="256" height="14" fill="#10141d"/>`; for (let x = x1; x < x2; x += 6) s += `<rect x="${x}" y="106" width="6" height="14" fill="#ffe08a" opacity="${((x2 - x - 3) / (x2 - x1)).toFixed(2)}" shape-rendering="crispEdges"/>`; s += `<rect x="${x0}" y="106" width="${x1 - x0}" height="14" fill="#ffe08a"/>`;
    return s + trait(x0, Yy(v), xv, Yy(v), "rouge") + trait(xv, Yy(v), xv, 124, "rouge") + point(xv, Yy(v), "rouge") + g(x0 - 5, Yy(v) + 4, v, "end", "rouge") + t(x0 + 8, 13, "éclairement en %", "start") + (v === 100 ? "" : t(x0, 136, "centre", "start")) + g(xv, 136, v === 100 ? "bord de la pleine lumière" : "champ moyen", "middle", "rouge") + t(316, 136, "champ total", "end") + past(146, v === 100 ? "encore 100 %, puis ça baisse jusqu'à 0" : "la moitié du faisceau passe : 50 %"); }, 172];
  const capteurCercle = alt => [alt, () => { const r = 58, y = 62, x = 92, a = Math.atan(2 / 3), u = r * Math.cos(a), v = r * Math.sin(a), id = "sq-ph"; return rond(x, y, r + 1, "#10141d") + rond(x, y, r, "#ffe9a8") + `<rect x="${n(x - u)}" y="${n(y - v)}" width="${n(2 * u)}" height="${n(2 * v)}" fill="#8ec9ee" stroke="#1b2233" stroke-width="2"/><path d="M${n(x - u + 1)} ${n(y + v - 1)}V${y + 6}L${x - 22} ${y - 14}L${x - 4} ${y + 8}L${x + 14} ${y - 8}L${n(x + u - 1)} ${y + 14}V${n(y + v - 1)}Z" fill="#2c8f5b"/><circle cx="${x + 28}" cy="${y - 18}" r="6" fill="#edc063"/>` + ligne(x - u, y + v, x + u, y - v, "rouge", 3) + point(x - u, y + v, "rouge") + point(x + u, y - v, "rouge") + g(168, 40, "cercle bien éclairé", "start") + ligne(164, 36, x + 50, 34, "faible", 1.4) + g(168, 74, "diagonale = diamètre", "start", "rouge") + ligne(164, 70, x + 8, y - 4, "rouge", 1.4) + past(130, "les coins du capteur touchent le cercle"); }, 156];
  // Tous les faisceaux sortent par le cercle oculaire : trois points du ciel, trois couleurs
  const cercleOculaire = (alt, f1, f2, p) => { const o = { L: [[0, f1, "objectif"], [f1 + f2, f2, "oculaire"]] }, e = f1 + f2, G = f1 / f2, co = f2 * e / f1, amp = 30, y = 48, a = e + co, X = v => 44 + v * 196 / a; return [alt, () => { const k = 1; const Rr = 22, tr = (h, m) => { const m1 = m - h / f1, h2 = h + m1 * e, m2 = m1 - h2 / f2; return [[10, y - (h - m * (44 - 10) / 196 * a) * k], [X(0), y - h * k], [X(e), y - h2 * k], [X(a), y - (h2 + m2 * co) * k]]; }; const pente = 9 / f1; let s = axe(6, 314, y); const xc = X(a), r = 23;
      s += oe(xc - 1, y, r); [[-pente, "bleu", 7], [pente, "rouge", -7], [0, "", 0]].forEach(([m, c, u]) => { const A = tr(Rr, m), B = tr(-Rr, m); s += faisceau([...A, [xc + 1.95 * r, y + u]], [...B, [xc + 1.95 * r, y + u]], c); });
      s += murs(X(0) - 6, X(e) + 6, y, 33) + monte(X(0), y, 30) + monte(X(e), y, 30) + `<path d="M${n(xc)} ${n(y - Rr / G - 3)}V${n(y + Rr / G + 3)}" class="so-l so-l-vert" stroke-width="4"/>` + trait(xc, y + 14, xc, 108, "vert") + g(X(0) + 6, 108, "objectif") + g(X(e) - 16, 108, "oculaire", "middle") + g(xc + 2, 122, "cercle oculaire", "middle", "vert"); return s + past(132, p, "vert"); }, 136 + p.split("|").length * 16 + 6]; };
  // Des disques à l'échelle : [[diamètre, nom, "verre" | "lumiere" | "trou"], …]
  const lentilleFace = (x, y, r) => rond(x, y, r + 5, "url(#so-laiton)", 'class="so-piece"') + rond(x, y, r, "url(#so-verre)", 'stroke="#3f86b3" stroke-width="1.4"') + `<path d="M${n(x - r * 0.68)} ${n(y - r * 0.2)}A${n(r * 0.72)} ${n(r * 0.72)} 0 0 1 ${n(x - r * 0.1)} ${n(y - r * 0.7)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  function disques(alt, l, p, o = {}) {
    const m = Math.max(...l.map(d => d[0])), k = 68 / m, pas = 320 / l.length, y = 46; return [alt, () => l.map(([d, nom, c], i) => { const x = pas * (i + 0.5), r = Math.max(d * k / 2, 1.6); return (c === "verre" ? lentilleFace(x, y, r) : c === "trou" ? iriseau(x, y, 42, r) : rond(x, y, Math.max(24, r + 8), "#10141d") + rond(x, y, r + 1.4, "#ffcf5a", 'opacity=".5"') + rond(x, y, r, "#fff2c0")) + g(x, 106, nom); }).join("") + (o.fleche ? fleche(142, y, 178, y) + (typeof o.fleche === "string" ? g(160, y - 14, o.fleche) : "") : "") + past(118, p), 122 + p.split("|").length * 16 + 6];
  }
  // Un œil de face : pupille de d mm, et le disque de lumière de D mm sorti de l'oculaire
  const oeilFace = (x, y, r, k, d, D) => rond(x, y, r, "url(#so-blanc)", 'stroke="#b9a58f" stroke-width="1.6"') + rond(x, y, r * 0.86, "url(#so-iris)") + rond(x, y, d * k / 2, "#0d0f16") + rond(x, y, D * k / 2, D > d ? "#ffd766" : "#fff2c0", `opacity="${D > d ? 0.62 : 1}" stroke="#d18a00" stroke-width="1.6"`) + (D > d ? rond(x, y, d * k / 2, "#fff2c0") : "");
  const superpose = (alt, D, d, p) => [alt, () => { const k = 74 / D, x = 78, y = 54; return oeilFace(x, y, 50, k, d, D) + g(148, 32, `lumière qui sort : ${nb(D)} mm`, "start", "or") + ligne(144, 28, x + 30, y - 22, "or", 1.4) + g(148, 62, `pupille de l'œil : ${nb(d)} mm`, "start") + ligne(144, 58, x + d * k / 2 - 3, y + 2, "faible", 1.4) + d2(148, 88, "sur l'iris : lumière perdue", "start") + past(116, p, "rouge"); }, 142];
  const angleOeil = (alt, a, b, na, nb2, p) => [alt, () => [[96, a, na, 8], [256, b, nb2, 168]].map(([xc, a1, nom, x0]) => { const y = 54, r = 20, l = Math.min(xc - x0, 44 / Math.tan(a1 * rad)), h = l * Math.tan(a1 * rad); return axe(x0, xc + 44, y) + oe(xc, y, r) + faisceau([[xc - l, y - h], [xc + 7, y], [xc + 39, y + Math.min(13, 32 * Math.tan(a1 * rad))]], [[xc - l, y + h], [xc + 7, y], [xc + 39, y - Math.min(13, 32 * Math.tan(a1 * rad))]]) + g((x0 + xc + 44) / 2, 114, nom); }).join("") + past(126, p), 130 + p.split("|").length * 16 + 6];
  const pupilleEntree = alt => [alt, () => { const X = v => 160 + v * 1.25, y = 54, k = 20, q = 1.0714, b = u => [[X(-120), y], [X(0), y - u * q * k], [X(100), y - u * (q - 0.1786) * k]]; let s = axe(8, 312, y) + faisceau(b(1), b(-1)) + verre(X(0), y, 38) + halo(X(-120), y, 4) + diaph(X(40), y, k, 48, 7); [1, -1].forEach(u => { s += rayon([[X(0), y - u * q * k], [X(66.7), y - u * 1.667 * k]], "", true) + `<path d="M${X(66.7)} ${n(y - u * 1.667 * k)}V${y - u * 50}" class="so-l so-l-rouge" stroke-width="6" stroke-dasharray="4 5"/>`; }); return s + g(X(-120), y + 22, "A") + g(X(40) - 2, 120, "diaphragme", "end") + g(X(66.7) - 24, 120, "son image", "start", "rouge") + past(130, "l'image du diaphragme : la pupille d'entrée"); }, 156];
  const appareil = (x0, xc, y, h) => `<path d="M${x0 + 26} ${y - h - 20}H${xc + 20}a8 8 0 0 1 8 8V${y + h + 12}a8 8 0 0 1 -8 8H${x0 + 26}Z" fill="url(#so-tube)" class="so-piece" opacity=".35"/>` + murs(x0 - 16, x0 + 28, y, h - 2);
  const angleChamp = (alt, o = {}) => [alt, () => { const F = o.f || 50, k = 86 / F, x0 = 176, xc = x0 + F * k, h = 18 * k, y = 58, m = h / (xc - x0), l = 132, B = u => [[x0 - l, y - u * l * m], [x0, y], [xc, y + u * h]]; let s = appareil(x0, xc, y, h) + axe(8, xc, y) + faisceau(B(1), B(-1)) + verre(x0 - 3, y, 26, "conv", { symbole: false }) + diaph(x0 + 6, y, 6, 28, 5) + capteur(xc, y, h); if (o.noms) return s + g(x0, 126, "diaphragme : pupille", "end") + g(x0 + 26, 126, "capteur : lucarne", "start", "rouge") + past(136, "les bords du capteur coupent la scène"); s += `<path d="M${n(x0 - 62)} ${n(y - 62 * m)}A66 66 0 0 0 ${n(x0 - 62)} ${n(y + 62 * m)}" class="so-l so-l-rouge" stroke-width="2.6"/>` + g(x0 - 74, y - 6, o.angle || "39,6°", "end", "rouge") + cv(xc + 22, y - h, y + h, "", "start") + t(xc + 26, 18, "36 mm", "middle") + trait(x0, y + 36, x0, 128) + trait(xc, y + h + 24, xc, 128) + ct(x0, xc, 133, mm(F)); return s + past(143, o.past || "18 ÷ 50 = 0,36 : 19,8° de chaque côté"); }, o.noms ? 162 : 169];

  // =====================================================================
  // 10. MÉCANIQUE : pièces en métal et en laiton. Filets à droite : ceux qu'on voit penchent comme « \ »
  // =====================================================================
  // Vis qui tourne sur place, l'avant monte : l'écrou va à droite. Bague qui tourne sur une vis fixe, l'avant descend : elle va à droite.
  const vis = (xa, xb, y, h, pas, c = "metal") => { const R = h / 2, r = R - Math.min(3.4, pas * 0.35); let s = tube(xa, y - r, xb - xa, 2 * r, c); for (let x = xa + pas * 0.3; x + pas * 0.78 <= xb; x += pas) { const a = pas / 2; s += `<path d="M${n(x - pas * 0.25)} ${n(y - r)}L${n(x)} ${n(y - R)}L${n(x + pas * 0.25)} ${n(y - r)}L${n(x + a + pas * 0.25)} ${n(y + r)}L${n(x + a)} ${n(y + R)}L${n(x + a - pas * 0.25)} ${n(y + r)}Z" fill="url(#so-${c})" stroke="#4a5263" stroke-width=".9" stroke-linejoin="round"/>`; } return s; };
  // Pièce tournante moletée (bouton, bague) vue de côté : stries parallèles à l'axe, serrées vers les bords
  const molete = (x, y, w, h, c = "laiton") => { let s = tube(x - w / 2, y - h / 2, w, h, c); for (let i = 1; i < 12; i++) { const v = -Math.cos(i * Math.PI / 12) * h / 2; s += `<path d="M${n(x - w / 2 + 2)} ${n(y + v)}H${n(x + w / 2 - 2)}" stroke="#6b4a10" stroke-width="1" opacity=".55"/>`; } return s; };
  const ecrou = (x, y, w, h) => tube(x - w / 2, y - h / 2, w, h, "metal") + `<path d="M${n(x - w / 2 + 1)} ${n(y - h / 4)}H${n(x + w / 2 - 1)}M${n(x - w / 2 + 1)} ${n(y + h / 4)}H${n(x + w / 2 - 1)}" stroke="#4a5263" stroke-width="1.2"/>`;
  // Flèche courbe sur l'avant d'une pièce qui tourne autour d'un axe horizontal. s = 1 : l'avant monte ; −1 : il descend
  const courbe = (pts, c = "rouge", e = 3.6) => { const [a, b, d] = pts, u = Math.atan2(d[1] - b[1], d[0] - b[0]), l = 9, q = k => `${n(d[0] - l * Math.cos(u + k))} ${n(d[1] - l * Math.sin(u + k))}`; return `<path d="M${n(a[0])} ${n(a[1])}Q${n(b[0])} ${n(b[1])} ${n(d[0])} ${n(d[1])}M${q(0.6)}L${n(d[0])} ${n(d[1])}L${q(-0.6)}" class="so-l so-l-${c}" stroke-width="${e}"/>`; };
  const tourneX = (x, y, h, s = 1, c, b = 12) => courbe([[x - 3, y + s * h], [x + b, y], [x - 3, y - s * h]], c);
  const tourneY = (x, y, w, s = 1, c, b = 10) => courbe([[x - s * w, y - 2], [x, y + b], [x + s * w, y - 2]], c);
  // Flèche circulaire, vue de face : de a1 à a2 degrés (sens des aiguilles d'une montre quand a2 > a1)
  const cercleFl = (x, y, r, a1, a2, c = "rouge", e = 3.6) => { const p = a => [x + r * Math.cos(a * rad), y + r * Math.sin(a * rad)], [u, v] = p(a1), [w, z] = p(a2), k = Math.sign(a2 - a1), t0 = (a2 + k * 90 - k * 6) * rad, q = s => `${n(w - 9 * Math.cos(t0 + s))} ${n(z - 9 * Math.sin(t0 + s))}`; return `<path d="M${n(u)} ${n(v)}A${n(r)} ${n(r)} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${k > 0 ? 1 : 0} ${n(w)} ${n(z)}M${q(0.6)}L${n(w)} ${n(z)}L${q(-0.6)}" class="so-l so-l-${c}" stroke-width="${e}"/>`; };
  const vaEtVient = (x1, x2, y, c = "vert") => fleche((x1 + x2) / 2 + 4, y, x2, y, c, 3.6) + fleche((x1 + x2) / 2 - 4, y, x1, y, c, 3.6);

  // ---------- Liaisons : la pièce à gauche, ce qu'elle permet à droite ----------
  const jeton = (x, y, a, ok) => `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" rx="6" ${ok ? 'class="so-b-vert"' : 'fill="#dfe3ea"'}/>` + t(x, y + 4.8, a, "middle", ok ? "fort t-vert" : "encre") + (ok ? "" : `<path d="M${x - 8} ${y + 8}L${x + 8} ${y - 8}" stroke="#b5301d" stroke-width="2" stroke-linecap="round"/>`);
  const permis = (tra, rot, liees, x0 = 232, y0 = 34) => g(x0 + 30, y0 - 18, "glisse") + g(x0 + 30, y0 + 36, "tourne") + "XYZ".split("").map((a, i) => jeton(x0 + 30 * i, y0, a, tra.includes(a)) + jeton(x0 + 30 * i, y0 + 54, a, rot.includes(a))).join("") + (liees ? (() => { const i = "XYZ".indexOf(liees), x = x0 + 30 * i; return `<path d="M${x} ${y0 + 13}V${y0 + 41}" class="so-l so-l-rouge" stroke-width="4"/>`; })() : "");
  const liaison = (alt, dessin, tra, rot, p, o = {}) => [alt, () => dessin() + permis(tra, rot, o.liees) + past(o.H || 116, p), (o.H || 116) + 4 + p.split("|").length * 16 + 6];
  const axeN = (x1, x2, y, a) => axe(x1, x2, y) + g(x2 + 8, y + 4.5, a);
  const S = {
    molette: () => tube(24, 14, 50, 88) + tube(70, 50, 70, 12, "metal") + molete(130, 56, 34, 72) + axeN(12, 178, 56, "X") + tourneX(128, 56, 26),
    porteMire: () => tube(14, 82, 176, 12, "metal") + `<path d="M14 88H190" stroke="#4a5263" stroke-width="2"/>` + tube(76, 70, 52, 16, "laiton") + tube(98, 58, 8, 14, "metal") + O.ecran(76, 10, 52, 50, `<path d="M102 19V51M86 35H118" stroke="#2fc27a" stroke-width="3"/>`) + axeN(10, 186, 35, "Z").replace("M10", "M10") + vaEtVient(24, 180, 104),
    blocOptique: () => murs(20, 120, 56, 32, "tube", 9) + vis(34, 150, 56, 62, 14, "laiton") + verre(158, 56, 28, "conv", { symbole: false }) + tube(150, 22, 6, 68, "laiton") + axeN(8, 194, 56, "Z") + tourneX(92, 56, 22, -1) + fleche(166, 14, 196, 14, "vert", 3.6),
    volet: () => rond(74, 58, 40, "url(#so-laiton)", 'class="so-piece"') + rond(74, 58, 33, "url(#so-verre)", 'stroke="#3f86b3"') + `<path d="M118 22L172 10V108L118 94Z" fill="url(#so-tube)" class="so-piece" stroke-linejoin="round"/>` + tube(112, 16, 9, 24, "metal") + tube(112, 76, 9, 24, "metal") + tube(112, 42, 9, 32, "laiton") + `<path d="M116.500 4V112" class="so-l so-l-faible" stroke-width="1.2" stroke-dasharray="7 3 2 3"/>` + g(104, 12, "Y") + courbe([[92, 100], [130, 118], [160, 92]], "rouge"),
    aronde: () => { const f = (x, y) => `<path d="M${x} ${y}h22l-10 -20h56l-10 20h22v28h-80Z" fill="url(#so-metal)" class="so-piece" stroke-linejoin="round"/>`; const c = (x, y) => `<path d="M${x} ${y}h-14v-34h88v34h-14l-10 -19h-40Z" fill="url(#so-laiton)" class="so-piece" stroke-linejoin="round"/>`; let s = ""; for (let i = 6; i >= 0; i--) s += `<g opacity="1">${f(30 + i * 9, 86 - i * 7)}</g>`; for (let i = 4; i >= 0; i--) s += c(44 + 12 + i * 9 - 9, 82 - i * 7); return s + fleche(160, 74, 182, 57, "vert", 3.6) + fleche(24, 62, 6, 76, "vert", 3.6) + g(194, 54, "X"); },
    visEcrou: () => vis(12, 180, 56, 26, 11) + ecrou(96, 56, 36, 58) + axeN(6, 190, 56, "Z") + tourneX(36, 56, 18) + fleche(122, 24, 158, 24, "vert", 3.6),
    platine: () => `<path d="M8 96L58 46H200L150 96Z" fill="url(#so-metal)" class="so-piece" stroke-linejoin="round"/><path d="M8 96v8h142l50 -50v-8" fill="url(#so-tube)" class="so-piece" stroke-linejoin="round"/><path d="M62 74L86 50H146L122 74Z" fill="url(#so-laiton)" class="so-piece" stroke-linejoin="round"/><path d="M62 74v12h60l24 -24v-12l-24 24Z" fill="#b9831f" class="so-piece" stroke-linejoin="round"/>` + fleche(134, 80, 164, 80, "vert", 3.6) + fleche(56, 82, 36, 100, "vert", 3.6) + axe(104, 104, 62) + `<path d="M104 60V12" class="so-l so-l-faible" stroke-width="1.2" stroke-dasharray="7 3 2 3"/>` + g(116, 14, "Z") + courbe([[88, 30], [104, 44], [122, 28]], "rouge"),
    rotuleMiroir: () => tube(66, 94, 64, 12, "metal") + tube(92, 74, 12, 22, "metal") + rond(98, 62, 15, "url(#so-laiton)", 'class="so-piece"') + `<path d="M80 62a18 18 0 0 0 36 0" fill="url(#so-metal)" class="so-piece"/>` + `<path d="M98 50L104 38" class="so-l" stroke-width="6"/><g transform="rotate(-12 108 28)"><ellipse cx="108" cy="28" rx="56" ry="17" fill="url(#so-metal)" class="so-piece"/><ellipse cx="108" cy="25" rx="49" ry="13" class="so-verre"/></g>` + cercleFl(98, 62, 30, 200, 130) + cercleFl(98, 62, 30, -20, 50) + courbe([[60, 58], [44, 46], [44, 30]], "rouge"),
    rotule: () => tube(20, 40, 58, 36, "metal") + rond(82, 58, 30, "url(#so-metal)", 'class="so-piece"') + rond(86, 58, 22, "url(#so-laiton)", 'class="so-piece"') + tube(104, 52, 62, 12, "laiton") + rond(79, 50, 5, "#fff", 'opacity=".7"') + courbe([[172, 40], [186, 58], [172, 78]], "rouge") + courbe([[140, 34], [128, 58], [140, 82]], "rouge") + courbe([[118, 90], [146, 100], [170, 90]], "rouge"),
    carre: () => `<path d="M20 70L44 50H196L172 70Z" fill="#c9cfda" class="so-piece"/><path d="M20 70H172V90H20Z" fill="url(#so-metal)" class="so-piece"/><path d="M172 70L196 50V70L172 90Z" fill="#7d8698" class="so-piece"/><path d="M62 60L98 30H152L116 60Z" fill="#f0cf86" class="so-piece"/><path d="M62 60H116V102H62Z" fill="url(#so-laiton)" class="so-piece"/><path d="M116 60L152 30V72L116 102Z" fill="#a87420" class="so-piece"/><path d="M20 70H62M20 90H62" class="so-l" stroke-width="1"/>` + vaEtVient(20, 104, 112) + g(116, 114, "X"),
    paliers: () => tube(10, 50, 174, 13, "metal") + tube(44, 28, 16, 66) + tube(134, 28, 16, 66) + tube(36, 90, 122, 12) + tube(76, 14, 42, 84, "laiton") + axeN(4, 188, 56, "X") + tourneX(96, 56, 30),
    barillet: () => murs(16, 176, 58, 30, "tube", 10) + vis(28, 150, 58, 58, 14, "laiton") + verre(96, 58, 26, "conv", { symbole: false }) + tube(148, 26, 18, 64, "metal") + [34, 46, 70, 82].map(v => `<path d="M150 ${v}h14" stroke="#4a5263" stroke-width="1"/>`).join("") + g(164, 14, "bague serrée", "middle", "rouge"),
    boulons: () => tube(14, 66, 172, 26, "metal") + tube(48, 40, 104, 26, "laiton") + [72, 128].map(x => tube(x - 11, 30, 22, 11, "metal") + `<path d="M${x - 4} 30v11M${x + 4} 30v11" stroke="#4a5263"/>` + `<path d="M${x - 5} 42V90M${x + 5} 42V90" class="so-l so-l-faible" stroke-width="1" stroke-dasharray="3 3"/>` + tube(x - 9, 92, 18, 9, "metal")).join(""),
    rail: () => tube(10, 72, 180, 16, "metal") + tube(24, 88, 20, 14) + tube(156, 88, 20, 14) + `<path d="M62 76V40a5 5 0 0 1 5 -5h64a5 5 0 0 1 5 5V76h-14v-8H76v8Z" fill="url(#so-laiton)" class="so-piece"/>` + rond(84, 50, 4, "#6b4a10") + rond(114, 50, 4, "#6b4a10") + vaEtVient(34, 166, 20) + g(182, 24, "X"),
    tirage: () => murs(12, 116, 56, 32, "tube", 9) + tube(48, 26, 130, 60, "metal") + `<path d="M58 34H168" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>` + axeN(6, 192, 56, "X") + tourneX(140, 56, 20) + vaEtVient(96, 186, 104),
    bille: () => `<path d="M10 100L56 72H198L152 100Z" fill="url(#so-metal)" class="so-piece" stroke-linejoin="round"/>` + `<ellipse cx="106" cy="86" rx="24" ry="5" fill="#1b2233" opacity=".25"/>` + rond(104, 54, 32, "url(#so-laiton)", 'class="so-piece"') + rond(94, 42, 7, "#fff", 'opacity=".75"') + point(104, 86, "rouge") + fleche(140, 88, 170, 88, "vert", 3.6) + fleche(70, 90, 48, 100, "vert", 3.2) + cercleFl(104, 54, 42, -70, 10) + cercleFl(104, 54, 42, 190, 120) + courbe([[84, 14], [104, 4], [120, 14]], "rouge"),
    zoom: () => tube(16, 26, 168, 62) + verre(188, 57, 28, "conv", { symbole: false }) + molete(100, 57, 62, 76, "metal") + ["24", "50", "70"].map((v, i) => t(76 + i * 24, 14, v, "middle", "petit")).join("") + axeN(4, 198, 57, "Z") + tourneX(98, 57, 28)
  };
  // Molette et mouvement utile
  const utile = alt => [alt, () => axe(8, 200, 56) + murs(20, 190, 56, 34) + verre(74, 56, 28, "conv", { symbole: false }) + `<g opacity=".4">${verre(74, 56, 28, "conv", { symbole: false })}</g>` + gr(66, 0, verre(74, 56, 28, "conv", { symbole: false }), 1, 0, 0.45) + fleche(86, 22, 134, 22, "vert") + molete(258, 56, 40, 74) + tourneX(256, 56, 28) + tube(196, 50, 44, 12, "metal") + g(104, 122, "utile : la lentille avance", "middle", "vert") + g(262, 122, "le moyen", "middle", "rouge") + past(134, "le mouvement utile : la translation"), 160];

  // ---------- Vis et écrou : chaque tour fait avancer d'un pas ----------
  // o.porte : "oculaire" (bague qui tourne sur un tube fileté fixe), "platine", "mire" ou rien (écrou nu)
  function tours(alt, pas, N, o = {}) {
    const bag = o.porte === "oculaire", w = Math.min(190 / N, 36), xa = 52, y = o.porte && !bag ? 78 : 60, x2 = xa + N * w, E = Math.floor(N + 1e-6), p = w;
    const mobile = x => bag ? verre(x + 21, y, 20, "conv", { symbole: false }) + molete(x, y, 28, 50) + tube(x + 14, y - 23, 7, 46, "laiton") : (o.porte === "platine" ? tube(x - 30, y - 34, 60, 9, "laiton") + tube(x - 18, y - 39, 36, 5, "metal") + `<rect x="${n(x - 12)}" y="${y - 41}" width="24" height="3" fill="#5fa9d8"/>` + tube(x - 6, y - 28, 12, 10, "laiton") : o.porte === "mire" ? tube(x - 3, y - 28, 6, 10, "metal") + O.ecran(x - 17, y - 58, 34, 32, `<path d="M${n(x)} ${y - 51}v18M${n(x - 9)} ${y - 42}h18" stroke="#2fc27a" stroke-width="2.4"/>`) : "") + ecrou(x, y, 26, 40);
    let s = vis(bag ? 6 : 16, 306, y, 24, p) + (bag ? tube(2, y - 22, 14, 44) : "") + gr(0, 0, mobile(xa), 1, 0, 0.32) + mobile(x2);
    const h0 = o.porte && !bag ? y - 62 : y - 30; for (let i = 0; i < E; i++) s += courbe([[xa + i * w, h0], [xa + (i + 0.5) * w, h0 - Math.min(18, w * 0.7)], [xa + (i + 1) * w, h0]], "rouge", w > 24 ? 3 : 2.2); if (N - E > 0.01) s += courbe([[xa + E * w, h0], [xa + E * w + w * (N - E) / 2, h0 - Math.min(10, w * 0.4)], [x2, h0]], "or", 2.2);
    s += bag ? tourneX(x2 - 2, y, 17, -1) : tourneX(26, y, 15, 1);
    const yc = y + 42; s += trait(xa, y + 28, xa, yc - 4) + trait(x2, y + 28, x2, yc - 4) + ct(xa, x2, yc, mm(pas * N), N * w < 50 ? "d" : "", "rouge") + (o.nomC ? t(16, yc + 4, o.nomC, "start") : "");
    return [alt, () => s + past(yc + 12, o.past || `${nb(N)} tours × ${nb(pas, 2).replace(/0$/, "")} mm = ${mm(pas * N)}`), yc + 38];
  }

  // ---------- Roues dentées ----------
  const denture = (x, y, N, p, a0) => { const r = N * p / (2 * Math.PI), h = Math.min(p * 0.32, 5), q = []; for (let i = 0; i < N; i++) { const a = a0 + i / N * 2 * Math.PI, w = 2 * Math.PI / N; [[r - h, -0.32], [r + h, -0.17], [r + h, 0.17], [r - h, 0.32]].forEach(([d, k]) => q.push([x + d * Math.cos(a + k * w), y + d * Math.sin(a + k * w)])); } return chemin(q) + "Z"; };
  const roue = (x, y, N, p, a0, c) => { const r = N * p / (2 * Math.PI); return piece(denture(x, y, N, p, a0), c) + (r > 32 ? [0, 1, 2, 3, 4].map(i => rond(x + r * 0.55 * Math.cos(i * 1.2566 + 0.6), y + r * 0.55 * Math.sin(i * 1.2566 + 0.6), r * 0.16, "#10141d", 'opacity=".75"')).join("") : "") + rond(x, y, Math.max(4.5, r * 0.16), "url(#so-metal)", 'class="so-piece"') + rond(x, y, 1.8, "#1b2233"); };
  // Pignon au-dessus de la crémaillère : il tourne à l'inverse des aiguilles d'une montre, elle part à droite. o.tube : la crémaillère est fixée au tube
  function pignon(alt, N, pas, k, p, o = {}) {
    const av = Math.min(200, N * 9), q = av / N, r = N * q / (2 * Math.PI), h = Math.min(q * 0.32, 5), x = 56, y = 16 + r, yc = y + r, dx = N * k * q, d = []; for (let i = -Math.floor((x - 6) / q); x + (i + 1.5) * q < 314; i++) { const c = x + (i + 0.5) * q; if (c - q / 2 < 6) continue; d.push([c - q * 0.32, yc + h], [c - q * 0.17, yc - h], [c + q * 0.17, yc - h], [c + q * 0.32, yc + h]); }
    let s = piece(chemin(d) + `L${n(d[d.length - 1][0])} ${n(yc + 14)}L${n(d[0][0])} ${n(yc + 14)}Z`, "metal") + (o.tube ? tube(d[0][0], yc + 13, d[d.length - 1][0] - d[0][0], 18) + g(296, yc + 26, "tube", "end", "t-nuit") : "") + roue(x, y, N, q, Math.PI / 2, "laiton") + cercleFl(x, y, r + 9, -20, -110) + g(x + r + 20, y - 8, `${N} dents`, "start") + fleche(x + r + 22, y + 10, x + r + 70, y + 10, "vert", 3.6);
    const y0 = yc + (o.tube ? 32 : 15), y1 = y0 + 25; s += trait(x, y0, x, y1 - 5) + trait(x + dx, y0, x + dx, y1 - 5) + ct(x, x + dx, y1, mm(N * k * pas), "", "rouge");
    return [alt, () => s + past(y1 + 11, p), y1 + 38];
  }
  function engrenage(alt, a, b, nomA, nomB, p, o = {}) {
    const q = Math.min(2 * Math.PI * 46 / b, 14), r1 = a * q / (2 * Math.PI), r2 = b * q / (2 * Math.PI), x1 = 92, x2 = x1 + r1 + r2, y = 58; let s = roue(x1, y, a, q, 0, "laiton") + roue(x2, y, b, q, Math.PI + Math.PI / b, "metal") + cercleFl(x1, y, r1 + 11, 130, 235) + cercleFl(x2, y, r2 + 11, 20, -60, "vert") + t(x1 - r1 - 16, y - 6, nomA[0], "end") + g(x1 - r1 - 16, y + 12, nomA[1], "end", "rouge") + t(x2 + r2 + 20, y + 18, nomB[0], "start") + g(x2 + r2 + 20, y + 36, nomB[1], "start", "vert");
    return [alt, () => s + past(118, p), 122 + p.split("|").length * 16 + 6];
  }
  // Microscope vu de côté : le bouton porte le pignon, la crémaillère est fixée au tube
  const microscope = (alt, p) => [alt, () => { const xt = 122, xr = 141, q = 7, N = 10, r = N * q / (2 * Math.PI), xp = xr + 5 + r, y = 66; let d = [[xr - 4, 20]]; for (let i = 0; i < 12; i++) { const c = 24 + i * q; d.push([xr + 3, c - 2.2], [xr + 7, c - 1.2], [xr + 7, c + 1.2], [xr + 3, c + 2.2]); } d.push([xr - 4, 108]);
    return `<path d="M70 164h112a10 10 0 0 0 0 -16h-26q38 -30 30 -84l-10 -14h-20l8 24q2 40 -30 58h-30v16h-34a8 8 0 0 0 0 16Z" fill="url(#so-tube)" class="so-piece" stroke-linejoin="round"/>` + tube(76, 124, 78, 7, "metal") + `<rect x="98" y="121" width="42" height="3" fill="#5fa9d8"/>` + tube(xt - 15, 20, 30, 84, "metal") + tube(xt - 11, 6, 22, 16, "laiton") + `<path d="M${xt - 10} 104h20l-5 14h-10Z" fill="url(#so-laiton)" class="so-piece"/>` + piece(chemin(d) + "Z", "metal") + roue(xp, y, N, q, Math.PI + Math.PI / N, "laiton") + cercleFl(xp, y, r + 13, -150, -20) + fleche(xt - 32, 96, xt - 32, 44, "vert", 5) + g(xt - 42, 66, "le tube", "end", "vert") + g(xt - 42, 82, "monte", "end", "vert") + g(206, 46, "pignon : il tourne", "start", "rouge") + ligne(xr + 8, 30, 202, 18, "faible", 1.4) + t(206, 22, "crémaillère", "start") + t(196, 128, "platine", "start") + ligne(156, 128, 192, 126, "faible", 1.4); }, 200].map((v, i) => i === 1 ? () => v() + past(172, p) : v);
  const came = alt => [alt, () => { const r = 26, e = 15, y = 82, c = (x, u, nom) => { const cy = y - e * u, top = cy - r; return tube(x - 24, 22, 8, 26, "tube") + tube(x + 16, 22, 8, 26, "tube") + tube(x - 8, top - 40, 16, 36, "metal") + tube(x - 20, top - 7, 40, 7, "metal") + rond(x, cy, r, "url(#so-laiton)", 'class="so-piece"') + rond(x, y, 6, "url(#so-metal)", 'class="so-piece"') + rond(x, y, 1.8, "#1b2233") + g(x, 136, nom); }; return gr(0, 0, c(78, 1, "poussoir en haut") + c(242, -1, "poussoir en bas")) + cercleFl(78, y - 6, 40, 20, 100) + fleche(160, 74, 160, 30, "vert") + fleche(160, 34, 160, 78, "vert") + past(148, "l'arbre tourne, le poussoir va et vient"); }, 174];
  const courroie = alt => [alt, () => { const x1 = 74, x2 = 212, r1 = 16, r2 = 48, y = 56, a = Math.asin((r2 - r1) / (x2 - x1)), p = (x, r, u) => [x - r * Math.sin(a), y - u * r * Math.cos(a)]; const P = [p(x1, r1 + 2, 1), p(x2, r2 + 2, 1), p(x2, r2 + 2, -1), p(x1, r1 + 2, -1)]; return rond(x2, y, r2, "url(#so-metal)", 'class="so-piece"') + rond(x2, y, r2 * 0.72, "url(#so-tube)", 'opacity=".25"') + rond(x1, y, r1, "url(#so-laiton)", 'class="so-piece"') + `<path d="M${n(P[0][0])} ${n(P[0][1])}L${n(P[1][0])} ${n(P[1][1])}A${r2 + 2} ${r2 + 2} 0 1 1 ${n(P[2][0])} ${n(P[2][1])}L${n(P[3][0])} ${n(P[3][1])}A${r1 + 2} ${r1 + 2} 0 0 1 ${n(P[0][0])} ${n(P[0][1])}Z" fill="none" stroke="#8a4f1f" stroke-width="5" stroke-linejoin="round"/>` + rond(x1, y, 3.5, "#1b2233") + rond(x2, y, 5, "#1b2233") + cercleFl(x1, y, r1 + 14, 130, 235) + cercleFl(x2, y, 26, 170, 300, "vert") + t(x1 - 4, 106, "20 mm") + g(x1 - 4, 122, "300 tr/min", "middle", "rouge") + t(278, 106, "60 mm") + g(276, 122, "100 tr/min", "middle", "vert") + past(132, "300 × 20 ÷ 60 = 100 tr/min"); }, 158];
  // Tambour gradué d'une vis micrométrique, vu de face : une division en couleur
  const tambour = (alt, u) => [alt, () => { const x = 74, y = 60, r = 52, b = 2 * Math.PI / 50; let s = rond(x, y, r, "url(#so-metal)", 'class="so-piece" filter="url(#so-ombre)"') + `<path d="M${n(x + 34 * 0)} ${y - 34}L${x} ${y - r}A${r} ${r} 0 0 1 ${n(x + r * Math.sin(b))} ${n(y - r * Math.cos(b))}L${n(x + 34 * Math.sin(b))} ${n(y - 34 * Math.cos(b))}Z" class="so-f-rouge"/>`; for (let i = 0; i < 50; i++) { const a = -Math.PI / 2 + i * b, l = i % 5 ? 6 : 12; s += `<path d="M${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}L${n(x + (r - l) * Math.cos(a))} ${n(y + (r - l) * Math.sin(a))}" stroke="#1b2233" stroke-width="${i % 5 ? 1 : 1.8}"/>`; } return s + rond(x, y, 20, "url(#so-laiton)", 'class="so-piece"') + cercleFl(x, y, 28, -88, -40) + t(150, 34, "1 tour = 50 divisions", "start") + t(150, 52, "le pas : " + (u === "µm" ? "0,5 mm = 500 µm" : "0,5 mm"), "start") + g(150, 84, "1 division", "start", "rouge") + past(122, u === "µm" ? "500 ÷ 50 = 10 µm" : "0,5 ÷ 50 = 0,01 mm"); }, 148];
  const cadran = (alt, a, l, p) => [alt, () => { const x = 78, y = 60, r = 52, q = v => [x + r * Math.sin(v * rad), y - r * Math.cos(v * rad)], [u, v] = q(a); let s = rond(x, y, r, "url(#so-metal)", 'class="so-piece"') + `<path d="M${x} ${y}L${x} ${y - r}A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${n(u)} ${n(v)}Z" fill="#edc063" stroke="#a87420" stroke-width="1.4"/>`; for (let i = 0; i < 36; i++) { const b = i * 10 * rad; s += `<path d="M${n(x + r * Math.sin(b))} ${n(y - r * Math.cos(b))}L${n(x + (r - 6) * Math.sin(b))} ${n(y - (r - 6) * Math.cos(b))}" stroke="#1b2233" stroke-width="1.1"/>`; } return s + rond(x, y, 17, "url(#so-verre)", 'stroke="#3f86b3" stroke-width="3"') + cercleFl(x, y, 34, -86, a - 98) + l.map((z, i) => z[0] === "*" ? g(148, 38 + i * 24, z.slice(1), "start", "rouge") : t(148, 38 + i * 24, z, "start")).join("") + past(122, p); }, 148];
  const deuxPas = alt => [alt, () => [[34, 8, "pas fin"], [96, 34, "gros pas"]].map(([y, p, nom]) => vis(84, 306, y, 24, p) + gr(0, 0, ecrou(140, y, 24, 42), 1, 0, 0.35) + ecrou(140 + p, y, 24, 42) + g(74, y + 4, nom, "end") + tourneX(98, y, 15, 1) + fleche(140 + p + 18, y - 20, 140 + p + 18 + Math.max(12, p), y - 20, "vert", 3)).join("") + past(128, "un tour de vis : l'écrou avance d'un pas"), 154];

  // ---------- Mise au point du monoculaire : bague (3) entre ses butées, porte-oculaire (4) fileté ----------
  // L'avant de la bague monte ; avec un filet à droite, le porte-oculaire part vers la droite
  const porteOc = (y, xa, xb, lens = true) => tube(xa, y - 11, 26, 22, "metal") + vis(xa + 20, xb, y, 26, 16, "metal") + (lens ? tube(xb - 2, y - 20, 14, 40, "laiton") + verre(xb + 14, y, 18, "conv", { symbole: false }) : "");
  const bagueFixe = (alt, N, o) => [alt, () => { const y = 58, d = N * 16, xa = 40, xb = 190; let s = axe(6, 314, y) + murs(8, 100, y, 24, "tube", 9) + gr(0, 0, porteOc(y, xa, xb), 1, 0, 0.3) + porteOc(y, xa + d, xb + d) + molete(128, y, 40, 60) + tube(100, y - 34, 6, 68) + tube(150, y - 34, 6, 68) + tourneX(126, y, 22, 1) + g(128, 16, "bague", "middle", "rouge") + fleche(xb + d - 38, y - 32, xb + d + 6, y - 32, "vert"); if (o.cote) s += trait(xb + 5, y + 24, xb + 5, y + 44) + trait(xb + 5 + d, y + 24, xb + 5 + d, y + 44) + ct(xb + 5, xb + 5 + d, y + 49, o.cote, "d", "rouge"); else s += t(128, 108, "on la tourne") + g(xb + d + 6, 108, "l'oculaire avance", "middle", "vert"); return s + past(o.cote ? 118 : 118, o.past); }, 122 + o.past.split("|").length * 16 + 6];
  const ergot = (alt, p) => [alt, () => [[42, 0], [128, 40]].map(([y, d]) => porteOc(y, 30 + d, 160 + d) + (d ? tube(34 + d, y - 4, 60, 8, "tube") + rond(84, y, 5, "url(#so-laiton)", 'class="so-piece"') : "") + molete(128, y, 30, 54) + tourneX(126, y, 20, 1) + (d ? fleche(226, y, 256, y, "vert") : tourneX(172, y, 15, 1)) + g(8, y - 32, d ? "avec l'ergot dans la rainure" : "sans l'ergot", "start") + (d ? g(264, y + 4, "il avance", "start", "vert") : g(208, y - 3, "il tourne avec", "start", "rouge") + g(208, y + 13, "la bague", "start", "rouge"))).join("") + past(168, p), 194];

  // =====================================================================
  // 11. GROSSISSEMENT ET PHOTO
  // =====================================================================
  const lune = (x, y, r) => rond(x, y, r, "#fff2c0") + (r > 6 ? [[-0.35, -0.2, 0.2], [0.3, 0.1, 0.26], [-0.1, 0.5, 0.16], [0.25, -0.5, 0.12]].map(([a, b, c]) => rond(x + a * r, y + b * r, c * r, "#d9c78a")).join("") : "");
  const ciel = (x, y, R, dedans) => rond(x, y, R, "#10141d", 'stroke="#7d8698" stroke-width="2.4"') + dedans;
  // Ce que l'œil voit : la Lune à l'œil nu, puis dans la lunette, au même grossissement que dans la question
  const deuxVues = (alt, G, p) => [alt, () => { const R = 44, r2 = 36; return ciel(76, 52, R, lune(76, 52, Math.max(1, r2 / G))) + ciel(240, 52, R, lune(240, 52, r2)) + fleche(136, 56, 180, 56) + g(158, 40, "× " + G) + g(76, 114, "à l'œil nu") + g(240, 114, "dans la lunette") + past(126, p); }, 152];
  const vueOculaire = alt => [alt, () => [[80, 13, "G = 30"], [240, 26, "G = 60"]].map(([x, r, nom]) => { const k = r / 13, y = 52, R = 46; return ciel(x, y, R, [[-24, -14], [22, 20], [30, -12], [-16, 26], [4, -28], [-36, 6], [12, 34]].filter(([a, b]) => Math.hypot(a * k, b * k) < R - 4).map(([a, b]) => rond(x + a * k, y + b * k, 1.7, "#fff")).join("") + lune(x, y, r)) + g(x, 116, nom); }).join("") + fleche(142, 52, 178, 52) + past(128, "plus gros, mais moins de ciel dans le champ"), 154];
  // Microscope posé, avec le rôle de l'objectif et de l'oculaire
  const microscopeG = (alt, a, b, p) => [alt, () => `<path d="M34 132h92a8 8 0 0 0 0 -14h-18q32 -24 26 -68l-9 -12h-16l6 20q2 32 -24 46h-26v14h-31a7 7 0 0 0 0 14Z" fill="url(#so-tube)" class="so-piece" stroke-linejoin="round"/>` + tube(40, 98, 62, 6, "metal") + `<rect x="58" y="95.500" width="34" height="2.500" fill="#5fa9d8"/>` + tube(62, 26, 26, 52, "metal") + tube(65, 8, 20, 20, "laiton") + `<path d="M64 78h22l-6 15h-10Z" fill="url(#so-laiton)" class="so-piece"/>` + ligne(90, 17, 146, 24, "faible", 1.4) + ligne(88, 84, 146, 80, "faible", 1.4) + t(150, 20, "oculaire", "start") + g(150, 37, b, "start") + t(150, 76, "objectif", "start") + g(150, 93, a, "start") + past(142, p), 168];
  // Combien de pupilles tiennent dans la focale : elles sont posées le long de l'axe, à l'échelle
  function ouverture(alt, f, d, p, o = {}) {
    const x0 = 44, k = 226 / f, D = d * k, y = Math.max(D / 2 + 14, 46), xc = x0 + f * k, N = Math.floor(f / d + 1e-6); let s = axe(8, xc + 8, y) + `<rect x="${x0 + 14}" y="${n(y - D / 2 - 10)}" width="${n(xc - x0 + 4)}" height="${n(D + 20)}" rx="8" fill="url(#so-tube)" class="so-piece" opacity=".2"/>`;
    for (let i = 0; i < N; i++) s += rond(x0 + (i + 0.5) * D, y, D / 2, "#f6b21b", 'opacity=".55" stroke="#d18a00" stroke-width="1.6"'); const e = f - N * d; if (e > d * 0.05) { const xa = x0 + N * D, w = e * k, h = Math.sqrt(Math.max(0, (D / 2) ** 2 - (w - D / 2) ** 2)); s += `<path d="M${n(xa + w)} ${n(y - h)}A${n(D / 2)} ${n(D / 2)} 0 1 0 ${n(xa + w)} ${n(y + h)}Z" fill="#f6b21b" opacity=".55" stroke="#d18a00" stroke-width="1.6"/>`; }
    s += verre(x0, y, D / 2 + 8, "conv", { symbole: false }) + capteur(xc, y, D / 2 + 6) + cv(x0 - 14, y - D / 2, y + D / 2, "", "end", "or"); const yb = y + D / 2 + 20;
    s += t(6, y + D / 2 + 26, o.nomD || "pupille " + mm(d), "start", "fort or") + trait(xc, y + D / 2 + 8, xc, yb + 16) + trait(x0, y + D / 2 + 30, x0, yb + 16) + ct(x0, xc, yb + 22, "focale " + mm(f));
    return [alt, () => s + past(yb + 33, p), yb + 59];
  }
  const doubleur = alt => [alt, () => { const k = 1.12, x0 = 36, D = 25 * k; return [[24, 100, "f/4"], [82, 200, "f/8"]].map(([y, f, N]) => { let s = ""; for (let i = 0; i < f / 25; i++) s += rond(x0 + (i + 0.5) * D, y, D / 2, "#f6b21b", 'opacity=".55" stroke="#d18a00" stroke-width="1.6"'); return s + verre(x0, y, 19, "conv", { symbole: false }) + capteur(x0 + f * k, y, 16) + ct(x0, x0 + f * k, y + 30, f + " mm").replace(/<text/, "<text") + g(x0 + f * k + 12, y + 5, N, "start", "rouge"); }).join("") + past(124, "même pupille de 25 mm, focale doublée :|8² ÷ 4² = 4 fois moins de lumière"); }, 166];
  // La loupe : le même objet à 250 mm, puis au foyer de la loupe (distances à l'échelle)
  const loupe = (alt, f, G, p) => [alt, () => { const k = 0.9, xe = 250, h = 10, d = f * k, r = 18, y1 = 36, y2 = 116, xl = xe - 6, m = h / d, L = Math.min(150, 40 / m); let s = axe(8, 300, y1) + oe(xe, y1, r) + faisceau([[xe - 225, y1 - h], [xe + 6, y1], [xe + 34, y1 + 1.4]], [[xe - 225, y1], [xe + 6, y1], [xe + 34, y1]]) + objet(xe - 225, y1, h, { c: "vert" }) + ct(xe - 225, xe, y1 + 26, "250 mm") + g(8, 12, "à l'œil nu", "start");
    s += axe(8, 300, y2) + oe(xe + 6, y2, r) + faisceau([[xl - L, y2 - L * m], [xl, y2], [xe + 40, y2 + Math.min(14, 46 * m)]], [[xl - L, y2], [xl, y2], [xe + 40, y2]]) + tube(xl - 4, y2 + 26, 8, 24) + monte(xl, y2, 20) + objet(xl - d, y2, h, { c: "vert" }) + trait(xl - d, y2 + 4, xl - d, y2 + 34) + ct(xl - d, xl - 4, y2 + 40, "f' = " + mm(f), "g", "rouge") + g(8, y2 - 32, "avec la loupe", "start"); return s + past(174, p || `angle ${G} fois plus grand : 250 ÷ ${nb(f)}`); }, 200];
  // Exposition : l'ouverture et le temps de pose
  const pose2 = (alt, N1, t1, N2, t2) => [alt, () => [[N1, t1, 1, 30], [N2, t2, 4, 92]].map(([N, T, q, y]) => iriseau(44, y, 27, 24 * N1 / N) + g(84, y + 5, "f/" + N, "start") + [...Array(q)].map((_, i) => bloc(130 + i * 44, y - 13, 44, 26, i ? "or" : "vert", "", "")).join("") + (q === 1 ? g(184, y + 5, `1/${T} s`, "start") : g(218, y + 32, `4 fois 1/${t1} s = 1/${T} s`))).join("") + past(136, "4 fois moins de surface : pose 4 fois plus longue"), 162];
  // Appareil photo : le sujet, l'objectif, le capteur (la distance du sujet est coupée)
  const cible = (x, y, r) => [1, 0.72, 0.44, 0.18].map((k, i) => rond(x, y, r * k, i % 2 ? "#fff" : "#d2432f")).join("");
  const photo = (alt, ho, hi, d, f, o = {}) => [alt, () => { const y = 60, xo = 36, x0 = 196, xi = 276, h = 36, v = h * (xi - x0) / (x0 - xo); return axe(8, 306, y) + `<path d="M${x0 + 18} ${y - 42}H${xi + 16}a8 8 0 0 1 8 8V${y + 34}a8 8 0 0 1 -8 8H${x0 + 18}Z" fill="url(#so-tube)" class="so-piece" opacity=".3"/>` + faisceau([[xo, y - h], [x0, y - h], [xi, y + v]], [[xo, y - h], [x0, y], [xi, y + v]]) + murs(x0 - 12, x0 + 20, y, 42) + verre(x0, y, 40, "conv", { symbole: false }) + capteur(xi, y, 30) + objet(xo, y, h, { c: "vert" }) + (o.cible ? cible(xo - 16, y - h / 2, 13) : gr(xo - 16, y - h + 8, O.patient(0, 0), 0.22)) + objet(xi - 2, y, -v) + `<path d="M112 ${y - 46}l-7 92M120 ${y - 46}l-7 92" class="so-l so-l-faible" stroke-width="2"/>` + g(xo + 10, y + 20, ho, "start", "vert") + g(xi - 10, y + 32, hi, "end", "rouge") + trait(xo, y + 24, xo, 122) + trait(x0, y + 52, x0, 122) + trait(xi, y + 44, xi, 122) + ct(xo, x0, 127, d) + ct(x0, xi, 127, f) + past(137, o.past); }, 163];
  const profondeur = alt => [alt, () => [[38, "f/2", 26, 3], [112, "f/8", 7, 0]].map(([y, nom, h, fl]) => { const x0 = 62, xc = 164, xf = 200, b = h * (xf - xc) / (xf - x0); return axe(8, 210, y) + faisceau([[10, y - h * 0.8], [x0, y - h], [xf, y]], [[10, y + h * 0.8], [x0, y + h], [xf, y]]) + diaph(x0, y, h, 34, 6) + capteur(xc, y, 28) + `<path d="M${xc} ${n(y - b)}V${n(y + b)}" stroke="#d2432f" stroke-width="4" stroke-linecap="round"/>` + g(30, y - 26, nom) + O.ecran(224, y - 32, 84, 64, "", 1) + `<g${fl ? ` filter="url(#so-flou${fl})"` : ""}>${fleur(266, y - 8, 0.85)}</g>`; }).join("") + past(152, "faisceau plus fin : moins de flou"), 178];

  // =====================================================================
  // 12. ŒIL ASTIGMATE : le méridien vertical vu de côté, l'horizontal vu de dessus, puis la tache sur la rétine
  // =====================================================================
  const astigmate = (alt, dv, dh, p) => [alt, () => { const y = 58, r = 27, h = 11, E = (x, d, c) => oe(x, y, r) + O.lumiereOeil(x + 1.05 * r, y, r, h, d, x - 34, { c, derriere: true }), tc = d => { const xr = 1.05 * r + 0.925 * r; return h * Math.abs(d) / (xr + d) * 2.6; }, v = Math.max(2.6, tc(dv)), w = Math.max(2.6, tc(dh)); return axe(6, 106, y) + axe(114, 214, y) + E(40, dv, "rouge") + E(148, dh, "bleu") + rond(268, y, 34, "url(#so-vitre)", 'stroke="#d9583f" stroke-width="4"') + `<ellipse cx="268" cy="${y}" rx="${n(w)}" ry="${n(v)}" fill="#7a1408"/>` + g(58, 106, "vertical", "middle", "rouge") + g(166, 106, "horizontal", "middle", "bleu") + g(268, 110, "sur la rétine") + d2(58, 16, "vu de côté") + d2(166, 16, "vu de dessus") + past(120, p); }, 146];
  // Le faisceau d'un œil astigmate, coupé en trois endroits
  const conoide = (alt, quoi, p) => [alt, () => { const x0 = 34, xa = 150, xb = 270, y = 40, h = 28, xm = x0 + 2 / (1 / (xa - x0) + 1 / (xb - x0)), F = (f, c) => faisceau([[x0, y - h], [f, y], [304, y + h * (304 - f) / (f - x0)]], [[x0, y + h], [f, y], [304, y - h * (304 - f) / (f - x0)]], c); const R = 24, yb = 112, rc = 9; const E = (x, d, nom, c, vis) => trait(x, y + 6, x, yb - R - 2, c) + rond(x, yb, R, "#10141d", 'stroke="#7d8698" stroke-width="2"') + d + g(x, yb + R + 16, nom, "middle", c); const L = (x, w, v) => `<rect x="${n(x - w)}" y="${n(yb - v)}" width="${n(2 * w)}" height="${n(2 * v)}" rx="1.6" fill="#ffe08a"/>`;
      return axe(8, 312, y) + F(xb, "bleu") + F(xa, "rouge") + verre(x0, y, 32, "conv", { symbole: false }) + point(xa, y, "rouge") + point(xb, y, "bleu") + E(xa - 24, L(xa - 24, 17, 1.8), "1re focale", quoi === "deux" ? "rouge" : "").replace(`M${xa - 24} ${y + 6}`, `M${xa} ${y + 6}`) + E(xm + 8, rond(xm + 8, yb, rc, "#ffe08a"), quoi === "deux" ? "" : "le cercle", quoi === "deux" ? "" : "vert").replace(`M${n(xm + 8)} ${y + 6}`, `M${n(xm)} ${y - 14}`) + E(xb, L(xb, 1.8, 17), "2e focale", quoi === "deux" ? "bleu" : "") + past(160, p); }, 186];
  // Avant et après le réglage de l'oculaire : les deux focales avancent ensemble
  const deuxFocales = (alt, p) => [alt, () => { const y = 54, r = 40, E = (x, u, nom) => { const xr = x + 0.925 * r, a = xr - 24 + u, b = xr + u; return oeil(x, y, r, { nerf: false }) + O.faisceau([[x - 62, y - 13], [x - 42, y - 13], [a, y]], [[x - 62, y + 13], [x - 42, y + 13], [a, y]], "rouge") + rayon([[x - 62, y - 13], [x - 42, y - 13], [b, y]], "bleu") + rayon([[x - 62, y + 13], [x - 42, y + 13], [b, y]], "bleu") + `<path d="M${n(a - 6)} ${y + 4}L${n(a + 6)} ${y - 4}" class="so-l so-l-rouge" stroke-width="4"/><path d="M${n(b)} ${y - 9}V${y + 9}" class="so-l so-l-bleu" stroke-width="4"/>` + O.accolade(a, b, y + 44, "vert") + trait(a, y + 12, a, y + 42) + trait(b, y + 8, b, y + 42) + g(x - 14, 12 + 104, "écart", "end", "vert") + g(x, 134, nom); }; return E(74, 0, "une focale nette") + E(238, 24, "l'autre focale nette") + fleche(140, 24, 172, 24) + past(146, p); }, 150 + p.split("|").length * 16 + 6];
  function remotums(alt, a, b, o = {}) {              // a, b = [nom du méridien, distance en cm]
    const xc = 256, max = Math.max(a[1], b[1]), k = 216 / max, X = d => xc - d * k, y = 58, u = o.u || (v => nb(v) + " cm"), C = ["rouge", "bleu"]; let s = axe(8, 310, y) + oe(xc, y, 24) + [a, b].map(([, d], i) => faisceau([[X(d), y], [xc, y - 9 + i * 3], [xc + 47, y]], [[X(d), y], [xc, y + 9 - i * 3], [xc + 47, y]], C[i])).join("");
    [a, b].forEach(([nom, d], i) => { s += point(X(d), y, C[i]) + ligne(X(d), y - 5, X(d), y - 16, C[i], 1.4) + t(X(d), y - 36, nom) + g(X(d), y - 21, u(d), "middle", C[i]); });
    if (o.im) s += fleche(X(o.im), y + 34, X(o.im), y + 7, "vert") + g(X(o.im) + 10, y + 34, "image finale", "start", "vert");
    if (o.ecart) s += trait(X(a[1]), y + 5, X(a[1]), y + 36) + trait(X(b[1]), y + 5, X(b[1]), y + 36) + ct(X(a[1]), X(b[1]), y + 41, u(Math.abs(a[1] - b[1])), "", "vert");
    const H = y + (o.ecart || o.im ? 52 : 30); return [alt, () => s + past(H, o.past), H + 26];
  }
  // Une règle graduée en dioptries avec des épingles : [[valeur, nom, couleur, décalage], …]
  function regle(alt, pts, o = {}) {
    const vs = pts.map(q => q[0]).concat(0), lo = Math.floor(Math.min(...vs) - 0.6), hi = Math.ceil(Math.max(...vs) + 0.6), X = v => 26 + (v - lo) * 268 / (hi - lo), y = 62; let s = `<rect x="8" y="${y}" width="304" height="34" rx="5" fill="#fff2d0" stroke="#c98a10" stroke-width="1.6"/><path d="M${n(X(0))} ${y + 1}H311V${y + 6}H${n(X(0))}Z" fill="#2c8f5b"/><path d="M9 ${y + 1}H${n(X(0))}V${y + 6}H9Z" fill="#d2432f"/>`;
    for (let i = lo; i <= hi; i++) { s += `<path d="M${n(X(i))} ${y}v13" stroke="#1b2233" stroke-width="1.6"/>` + (o.nus ? "" : t(X(i), y + 28, (i > 0 ? "+" : i < 0 ? "−" : "") + Math.abs(i), "middle", "encre")); if (i < hi) s += `<path d="M${n(X(i + 0.5))} ${y}v8" stroke="#1b2233" stroke-width="1"/>`; }
    pts.forEach(([v, nom, c, dx]) => { s += `<path d="M${n(X(v))} ${y}V${y - 22}" stroke="#4a5263" stroke-width="2"/>` + rond(X(v), y - 26, 7, { rouge: "#d2432f", vert: "#2c8f5b", bleu: "#3b74d6", or: "#edc063" }[c], 'stroke="#fff" stroke-width="1.4"') + g(X(v) + (dx || 0), y - 40, nom, "middle", c); });
    let H = y + 46; if (o.ecart) { const [a, b, q] = o.ecart; s += O.accolade(X(Math.min(a, b)), X(Math.max(a, b)), y + 38, "vert") + g((X(a) + X(b)) / 2, y + 64, q, "middle", "vert"); H = y + 74; } if (o.nus) s += t(X(0), y + 28, "0", "middle", "encre");
    return [alt, () => s + past(H, o.past), H + 26];
  }
  // Les deux méridiens d'un verre ou d'un œil vus de face, axes en TABO
  function croix(alt, mer, lignes, p, o = {}) {
    const x = 96, y = 66, r = 38; let s = o.oeil ? rond(x, y, r, "url(#so-blanc)", 'stroke="#b9a58f" stroke-width="1.4"') + rond(x, y, r * 0.84, "url(#so-iris)") + rond(x, y, r * 0.42, "#0d0f16") : lentilleFace(x, y, r - 4);
    mer.forEach(([a, v], i) => { const c = i ? "bleu" : "rouge", u = Math.cos(a * rad), w = -Math.sin(a * rad), R = r + 8; s += ligne(x - R * u, y - R * w, x + R * u, y + R * w, c, 4) + (a === 90 ? g(x, y - R - 7, v, "middle", c) + d2(x + 10, y + R + 10, "90°", "start") : g(x - R - 5, y + 4, v, "end", c) + d2(x + R + 5, y + 4, "0°", "start")); });
    lignes.forEach((l, i) => { const c = l[1] || ""; s += t(186, y - (lignes.length - 1) * 10 + 4 + i * 20, l[0], "start", c); });
    return [alt, () => s + past(134, p), 160];
  }

  // =====================================================================
  // 13. SKIASCOPIE : la vraie pupille et son reflet, le skiascope tenu par l'examinateur, la lumière qui revient de la rétine
  // =====================================================================
  let num = 0;
  const skiascope = (x, y, k = 1) => gr(x, y, tube(-9, 15, 12, 40, "metal") + tube(-10, 24, 14, 32) + tube(-12, -20, 17, 38) + tube(5, -9, 5, 18, "laiton") + `<rect x="-16" y="-6" width="5" height="12" rx="1.500" fill="#8ec9ee" stroke="#1b2233" stroke-width="1"/>` + rond(9, 0, 3.4, "#fff2c0", 'stroke="#c98a10" stroke-width="1"'), k);
  // Verre d'essai : cerclage en laiton et petit manche
  const essai = (x, y, h, V) => tube(x - 2.5, y + h + 4, 5, 13, "metal") + verre(x, y, h, V < 0 ? "div" : "conv", { symbole: false }) + tube(x - 5, y - h - 4, 10, 6, "laiton") + tube(x - 5, y + h - 2, 10, 6, "laiton");
  // Œil de face, la bande de lumière du skiascope et le reflet dans la pupille. o.b : décalage de la bande ; o.d : décalage du reflet ; o.w : largeur du reflet ; o.pale ; o.plein
  function reflet(x, y, R, o = {}) {
    const id = "sr" + ++num, r = R * 0.5, w = o.w || r * 0.75, gros = o.plein, S = (c, W, a) => `<rect x="${n(x + c - W / 2)}" y="${n(y - R)}" width="${n(W)}" height="${n(2 * R)}" fill="${a}"/>`;
    return `<clipPath id="${id}a"><circle cx="${n(x)}" cy="${n(y)}" r="${n(R)}"/></clipPath><clipPath id="${id}b"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath>` + rond(x, y, R, "url(#so-blanc)", 'stroke="#b9a58f" stroke-width="1.4"') + rond(x, y, R * 0.86, "url(#so-iris)") + (o.sans ? "" : `<g clip-path="url(#${id}a)">${gr(0, 0, S(o.b || 0, R * 0.5, "#ffe9a8"), 1, 0, 0.55)}</g>`) + rond(x, y, r, "#1a0c08")
      + (gros ? rond(x, y, r, "#ee7f2d") + rond(x, y, r * 0.66, "#ffb765") : `<g clip-path="url(#${id}b)"${o.pale ? ' opacity=".55"' : ""}>${S(o.d || 0, w, "#ee7f2d") + S(o.d || 0, w * 0.5, "#ffb765")}</g>`);
  }
  const pupilles3 = (alt, l, p, o = {}) => [alt, () => { const w = 312 / l.length, y = 52, R = o.R || (l.length > 2 ? 40 : 46); return l.map(([nom, q, c], i) => { const x = 4 + w * (i + 0.5); return reflet(x, y, R, q) + g(x, y + R + 19, nom, "middle", c || "") + (q.b && q.d ? "" : ""); }).join("") + (o.plus ? o.plus(y, R, w) : "") + past(y + R + 29, p); }, 52 + (o.R || (l.length > 2 ? 40 : 46)) + 33 + p.split("|").length * 16 + 6];
  // Où se trouve le remotum, et ce que fait le reflet
  const mouvement = (alt, dist, sens, nom, p) => [alt, () => { const y = 42, xe = 262, xs = 122, r = 21, xr = xe + 1.975 * r, X = sens < 0 ? 194 : 34, h = 7, yb = 126, m = h / (xe - X); let s = axe(6, 316, y) + oe(xe, y, r);
    s += sens < 0 ? faisceau([[xs + 8, y + m * (X - xs - 8)], [X, y], [xe, y - h], [xr, y]], [[xs + 8, y - m * (X - xs - 8)], [X, y], [xe, y + h], [xr, y]], "rouge") : faisceau([[X, y], [xe, y - h], [xr, y]], [[X, y], [xe, y + h], [xr, y]], "rouge");
    s += skiascope(xs, y, 0.8) + point(X, y, "rouge") + g(X, y - 14, "remotum", "middle", "rouge") + trait(xe, y + 10, xe, y + 38) + ct(xs, xe, y + 43, dist);
    s += reflet(70, yb, 36, { b: 15, d: sens * 11, w: 15 }) + fleche(48, yb - 46, 92, yb - 46, "or", 3.6) + fleche(70 - sens * 22, yb + 45, 70 + sens * 22, yb + 45, "rouge", 3.6) + g(128, yb - 18, "la bande de lumière", "start", "or").replace(/<text/, "<text") + g(128, yb + 28, sens > 0 ? "le reflet va avec elle" : "le reflet va à l'inverse", "start", "rouge") + (nom ? t(128, yb + 5, nom, "start") : ""); return s + past(180, p); }, 206];
  // Au point neutre : la lumière qui revient de la rétine converge sur l'examinateur. V : verre, d : distance en m, R : réfraction de l'œil
  function neutre(V, d, p, o = {}) {
    const R = Math.round((V - 1 / d) * 100) / 100, y = 54, xe = 262, xl = o.lun ? 204 : 224, r = 22, xs = xl - Math.min(196, 58 + 72 * d), h = 14, hc = h - Math.max(-4.5, Math.min(4.5, R * 1.7)), lg = R < 0 ? 5 : R > 0 ? -3 : 0, xr = xe + 1.975 * r + lg, cm = d < 1 ? nb(d * 100) + " cm" : nb(d) + " m";
    const pts = u => [[xs + 8, y], [xl, y - u * h], ...(o.lun ? [[236, y - u * (h + hc) / 2]] : []), [xe, y - u * hc], [xr, y]];
    let s = axe(6, 318, y) + oe(xe, y, r, { long: lg }) + faisceau(pts(1), pts(-1), "rouge") + essai(xl, y, 22, o.lun ? 1 : V) + (o.lun ? verre(236, y, 20, "div", { symbole: false }) + g(212, y - 32, "lunettes −3,00", "start") + g(204, y - 32, "+0,50", "end") : g(xl, y - 32, o.nomV || dio(V))) + skiascope(xs, y);
    s += ct(xs + 6, xe, y + 66, (o.court ? cm : `${cm}, soit ${nb(1 / d, 2)} δ`)) + trait(xe, y + 14, xe, y + 60); if (o.leg) s += d2(o.leg[1] || (xs + xl) / 2, y - 26, o.leg[0]);
    return [o.alt || `L'examinateur est à ${cm}. Avec le verre de ${dio(V).replace(" δ", "")} δ, la lumière qui revient de la rétine converge sur lui. L'œil : ${R ? dio(R) : "0"}.`, () => s + past(y + 78, p), y + 82 + p.split("|").length * 16 + 6];
  }
  const calc = (V, d) => { const R = Math.round((V - 1 / d) * 100) / 100, w = 1 / d; return `${dio(V).replace(" δ", "")} − ${nb(w, 2)} = ${R ? dio(R) : "0 : emmétrope"}`; };
  // Un méridien neutralisé : la bande de lumière balaie ce méridien, toute la pupille est éclairée
  const balaye = (alt, V, d, vert, p) => [alt, () => { const x = 74, y = 58, R = 42; return gr(0, 0, reflet(0, 0, R, { plein: true }), 1).replace("translate(0 0)", `translate(${x} ${y})${vert ? " rotate(90)" : ""}`) + rond(x, y, R + 6, "none", 'stroke="#a87420" stroke-width="7"') + rond(x, y, R + 6, "none", 'stroke="#f0cf86" stroke-width="3"') + (vert ? fleche(x, y + 4, x, y - 34, "bleu", 3.6) + fleche(x, y - 4, x, y + 34, "bleu", 3.6) : fleche(x - 4, y, x + 34, y, "bleu", 3.6) + fleche(x + 4, y, x - 34, y, "bleu", 3.6)) + g(142, 32, vert ? "méridien vertical" : "méridien horizontal", "start", "bleu") + t(142, 54, "verre : " + dio(V), "start") + t(142, 74, `distance : ${nb(1 / d, 2)} δ`, "start") + t(142, 94, "point neutre", "start", "faible") + past(120, p); }, 146];
  const distance = (alt, p) => [alt, () => { const y = 44, x1 = 44, x2 = 262, u = x2 - x1; let s = skiascope(x1, y) + gr(x2 + 6, y + 4, O.patient(0, 0), 0.62) + rayon([[x1 + 10, y], [x2 - 12, y + 3]]); s += `<rect x="${x1}" y="92" width="${u}" height="20" rx="3" fill="#ffe08a" stroke="#c98a10" stroke-width="1.4"/>`; for (let i = 0; i <= 50; i++) s += `<path d="M${n(x1 + u * i / 50)} 92v${i % 10 ? (i % 5 ? 4 : 7) : 10}" stroke="#1b2233" stroke-width="${i % 10 ? 0.8 : 1.6}"/>`; return s + g(x1 + u / 2, 82, "50 cm = 0,50 m") + past(124, p); }, 150];
  const deuxDistances = alt => [alt, () => [[34, 160, "50 cm", "R + 2,00"], [106, 60, "1 m", "R + 1,00"]].map(([y, xs, c, V]) => axe(xs, 312, y) + oe(262, y, 19) + faisceau([[xs + 8, y], [232, y - 11], [262, y - 11], [299, y]], [[xs + 8, y], [232, y + 11], [262, y + 11], [299, y]], "rouge") + essai(232, y, 16, 1) + g(232, y - 24, V) + skiascope(xs, y, 0.72) + g(xs - 16, y + 4, c, "end")).join("") + past(156, "on s'éloigne : 2,00 − 1,00 = 1,00 δ de moins"), 182];
  const gouttes = alt => [alt, () => gr(86, 86, O.patient(0, 0), 1) + `<path d="M101 3h20a3 3 0 0 1 3 3v18l-8 7h-10l-8 -7v-18a3 3 0 0 1 3 -3Z" fill="#fff" stroke="#7d8698" stroke-width="1.6" stroke-linejoin="round"/><path d="M98 9h26v10h-26Z" fill="#2f7fd0"/><path d="M107 31h8l-2.500 9h-3Z" fill="#d2432f"/><path d="M111 43q-6 9 0 12q6 -3 0 -12Z" fill="#7cc4f0" stroke="#2f6f9c" stroke-width="1.2"/>` + oe(208, 80, 34) + g(238, 22, "cristallin au repos") + ligne(228, 28, 226, 64, "faible", 1.4) + past(144, "il n'accommode plus : la mesure est juste"), 170];
  const cacheHyper = alt => [alt, () => { const y = 56, r = 31, E = (x, cr, d) => axe(x - 62, x + 62, y) + oeil(x, y, r, { nerf: false, cristallin: cr }) + O.lumiereOeil(x, y, r, 12, d, x - 62); return E(78, "bombe", 0) + E(238, undefined, 13) + g(78, 110, "sans goutte") + g(238, 110, "avec cycloplégique") + d2(78, 126, "il accommode, ça semble net") + d2(238, 126, "l'hypermétropie se voit") + past(138, "sans goutte, elle est sous-estimée"); }, 164];

  // =====================================================================
  // 14. FRONTOFOCOMÈTRE
  // =====================================================================
  // Ce qu'on voit dans l'oculaire : réticule gradué en Δ, mire verte. o.dx, o.dy en Δ ; o.fv, o.fh : flou des traits verticaux, horizontaux
  function champ(x, y, R, o = {}) {
    const k = R * (o.pas || 0.24), X = x + (o.dx || 0) * k, Y = y - (o.dy || 0) * k, L = R * 0.36, tr = (v, f) => `<g${f ? ` filter="url(#so-flou${f})"` : ""}>${f ? `<path d="M${n(X - L)} ${n(Y - L)}h${n(2 * L)}v${n(2 * L)}h${n(-2 * L)}Z" fill="none"/>` : ""}${[-4, 0, 4].map(e => `<path d="${v ? `M${n(X + e)} ${n(Y - L)}V${n(Y + L)}` : `M${n(X - L)} ${n(Y + e)}H${n(X + L)}`}" stroke="#46e08f" stroke-width="1.8" stroke-linecap="round"/>`).join("")}</g>`;
    return rond(x, y, R, "#10141d", 'stroke="url(#so-laiton)" stroke-width="5"') + (o.nu ? "" : (o.pas ? [1, 2] : [1, 2, 3]).map(i => `<circle cx="${x}" cy="${y}" r="${n(i * k)}" fill="none" stroke="#8b95a8" stroke-width=".9"/>`).join("") + `<path d="M${x - R + 4} ${y}H${x + R - 4}M${x} ${y - R + 4}V${y + R - 4}" stroke="#8b95a8" stroke-width=".9"/>`) + (o.vide ? "" : tr(true, o.fv) + tr(false, o.fh));
  }
  // Le verre de face, son centre optique (point) et le point de mesure (croix), puis la mire, décalée du côté de la base :
  // vers le centre optique si le verre converge, à l'opposé s'il diverge
  const decale = (alt, D, c, vert, p, nom) => [alt, () => { const P = D * c / 10, x = 74, y = 68, q = c * 3.4; const a = vert ? [x, y + q] : [x - q, y], b = vert ? [x, y - q] : [x + q, y]; const cx = (u, v) => `<path d="M${n(u - 5)} ${n(v)}h10M${n(u)} ${n(v - 5)}v10" stroke="#b5301d" stroke-width="2.4" stroke-linecap="round"/>`; return lentilleFace(x, y, 42) + rond(a[0], a[1], 4, "#1b2233") + cx(b[0], b[1]) + (vert ? cv(x + 16, b[1], a[1], "", "start", "rouge") + t(x + 6, y + 4, mm(c), "end", "fort encre") : ct(a[0], b[0], y + 17, "", "", "rouge") + t(x, y + 34, mm(c), "middle", "fort encre")) + g(x, 136, nom || dio(D)) + champ(240, y, 46, vert ? { dy: -P } : { dx: -P }) + g(240, 136, "mire du côté de la base") + (vert ? `<path d="M${n(a[0] + 5)} ${n(a[1] + 2)}L122 101" class="so-l"/>` + d2(126, 102, "centre", "start") + d2(126, 115, "optique", "start") : `<path d="M30 15L${n(a[0] - 2)} ${n(a[1] - 5)}" class="so-l"/>` + d2(2, 11, "centre optique", "start")) + fleche(136, y, 172, y) + past(148, p); }, 174];
  // Règle de Prentice en coupe : le rayon qui passe à c mm du centre optique est dévié
  function prentice(D, c, p, o = {}) {
    const x = 142, y = 62, k = 5, yr = y - c * k, P = Math.abs(D) * c / 10, s0 = Math.sign(D), dv = s0 * P * 13, conv = D > 0, b = 15, H = 46, e = v => conv ? 3 + 11 * (1 - v * v / (H * H)) : 4 + 9 * v * v / (H * H), prof = [...Array(24)].map((_, i) => -H + i * 4);
    const lens = `<path d="${chemin([...prof.map(v => [x + e(v), y + v]), ...prof.slice().reverse().map(v => [x - e(v), y + v])])}Z" class="so-verre"/>`, u = 9, pr = `<path d="${chemin([[x - e(yr - y - u), yr - u], [x + e(yr - y - u), yr - u], [x + e(yr - y + u), yr + u], [x - e(yr - y + u), yr + u]])}Z" fill="#f08a3c" stroke="#b5301d" stroke-width="1.4" stroke-linejoin="round"/>`;
    let s = axe(8, 312, y) + lens + pr + tube(56, yr - 12, 66, 6) + tube(56, yr + 6, 66, 6) + faisceau([[30, yr - 3], [x, yr - 3], [300, yr - 3 + dv * 1.3]], [[30, yr + 3], [x, yr + 3], [300, yr + 3 + dv * 1.3]]) + rayon([[x + 10, yr], [300, yr]], "bleu", true) + cv(24, yr, y, "", "start", "rouge") + g(8, y + 20, mm(c), "start", "rouge") + point(x, y) + g(x + 22, y + 20, "centre optique", "start") + g(x, y + H + 18, o.nom || dio(D)) + g(304, yr + (dv > 0 ? -8 : 16), nb(P, 2).replace(/0$/, "") + " Δ", "end", "bleu");
    return [o.alt || `À ${mm(c)} du centre optique, le verre de ${dio(D)} dévie le rayon de ${nb(P, 2).replace(/0$/, "")} dioptrie prismatique, ${conv ? "vers le centre" : "vers le bord"}.`, () => s + past(y + H + 28, p), y + H + 54];
  }
  // Où est la base : le verre en coupe, le côté épais du petit prisme découpé au point de mesure
  function base(alt, D, c, cote, p) {
    const T = cote === "temporal" ? -1 : 1, k = 14, co = 160 + T * c * k / 2, me = 160 - T * c * k / 2, y = 62, conv = D > 0, W = 116, ep = x => { const v = (x - co) / 140; return conv ? 26 * (1 - v * v) : 7 + 27 * v * v; }, xs = [...Array(30)].map((_, i) => 160 - W + i * 8), w = 15, v = conv ? T : -T, b = me + v * w, a = me - v * w;
    const lens = `<path d="${chemin([...xs.map(x => [x, y - ep(x)]), ...xs.slice().reverse().map(x => [x, y + (conv ? 5 : 6)])])}Z" class="so-verre"/>`, bas = y + (conv ? 5 : 6);
    return [alt, () => lens + `<path d="M${n(a)} ${bas}V${n(y - ep(a))}L${n(b)} ${n(y - ep(b))}V${bas}Z" fill="#f08a3c" stroke="#b5301d" stroke-width="1.6" stroke-linejoin="round"/>` + `<path d="M${n(b)} ${bas}V${n(y - ep(b))}" stroke="#b5301d" stroke-width="5" stroke-linecap="round"/>` + g(6, 16, "côté temporal", "start") + g(314, 16, "côté nasal", "end") + trait(co, y - ep(co) - 12, co, bas + 14) + trait(me, bas + 2, me, bas + 14) + ct(co, me, bas + 20, mm(c), "", "rouge") + (c * k > 40 ? "" : "") + t(co + T * 8, bas + 25, "centre optique", T < 0 ? "end" : "start") + t(me - T * 8, bas + 25, "mesure", T < 0 ? "start" : "end") + fleche(me, bas + 42, me + v * 46, bas + 42) + g(me + v * 54, bas + 46.500, "base", v > 0 ? "start" : "end", "rouge") + past(bas + 58, p), bas + 84];
  }
  const surMonture = alt => [alt, () => { const x = 100, y = 52, c = 40, V = "M32 30q4 -18 26 -18h84q26 0 28 20q2 34 -20 58q-10 12 -38 12h-28q-44 0 -52 -44q-2 -16 0 -28Z"; return rond(x, y, 23, "url(#so-blanc)", 'stroke="#b9a58f"') + rond(x, y, 17, "url(#so-iris)") + rond(x, y, 7.5, "#0d0f16") + `<path d="${V}" fill="url(#so-verre)" opacity=".3"/><path d="${V}" class="so-l" stroke-width="7"/><path d="M170 34q22 -14 40 -2" class="so-l" stroke-width="7"/><path d="M34 26l-26 4" class="so-l" stroke-width="7"/>` + `<path d="M${x - 6} ${y}h12M${x} ${y - 6}v12" stroke="#fff" stroke-width="2.4"/>` + rond(x + c, y, 4.5, "#d2432f") + ct(x, x + c, y + 40, "4 mm", "", "rouge") + ligne(x + c + 6, y - 2, 224, 52, "faible", 1.4) + g(228, 56, "centre optique", "start") + g(228, 76, "à 4 mm", "start", "rouge") + t(228, 96, "de la pupille", "start") + past(116, "0,4 cm × 3,00 δ = 1,2 Δ"); }, 142];
  // Le verre posé sur l'appui, vu de près
  const menisque = (x, y, h, k = 1) => { const p = v => 26 * k * (1 - v * v / (h * h)), q = v => 13 * k * (1 - v * v / (h * h)), l = [...Array(25)].map((_, i) => -h + i * h / 12); return `<path d="${chemin([...l.map(v => [x + 4 + p(v), y + v]), ...l.slice().reverse().map(v => [x + q(v), y + v])])}Z" class="so-verre" stroke-linejoin="round"/>`; };
  const appui = (alt, p) => [alt, () => { const y = 62, x = 150; return axe(48, 312, y) + faisceau([[52, y], [176, y - 12], [312, y - 12]], [[52, y], [176, y + 12], [312, y + 12]], "vert") + tube(20, y - 26, 112, 16) + tube(20, y + 10, 112, 16) + piece(`M132 ${y - 22}l24 8v5h-24Z`, "laiton") + piece(`M132 ${y + 22}l24 -8v-5h-24Z`, "laiton") + menisque(x, y, 50) + point(52, y) + g(43, y + 5, "Fv", "end", "rouge") + g(60, y - 36, "appui") + g(310, y + 30, "rayons parallèles", "end", "vert") + g(222, 22, "face avant", "start") + ligne(218, 20, 178, 38, "faible", 1.4) + g(100, 122, "face arrière", "end", "rouge") + ligne(104, 116, 153, 90, "rouge", 1.6) + past(132, p); }, 158];
  const frontale = (alt, p) => [alt, () => { const y = 56, x = 84, xF = 270; return axe(8, 312, y) + faisceau([[10, y - 30], [x, y - 30], [xF, y]], [[10, y + 30], [x, y + 30], [xF, y]]) + gr(x, y, menisque(-26, 0, 42, 1), [-1, 1]) + point(xF, y, "rouge") + g(xF, y - 12, "F'", "middle", "rouge") + `<path d="M${x + 13} ${y - 7}v14" stroke="#b5301d" stroke-width="4" stroke-linecap="round"/>` + trait(x + 13, y + 10, x + 13, 110) + trait(xF, y + 6, xF, 110) + ct(x + 13, xF, 116, "de la face arrière à F'", "", "rouge") + g(54, 14, "face avant", "end").replace('text-anchor="end"', 'text-anchor="middle"') + g(140, 14, "face arrière", "start", "rouge") + ligne(136, 16, x + 12, 38, "rouge", 1.4) + past(126, p); }, 152];
  const fronto = (alt, p) => [alt, () => { const y = 46; return tube(40, 128, 236, 10, "metal") + tube(148, 66, 14, 62, "metal") + tube(26, y - 18, 104, 36) + molete(66, y + 26, 34, 18) + tube(16, y - 13, 10, 26, "metal") + piece(`M130 ${y - 13}l20 6v14l-20 6Z`, "laiton") + tube(130, 62, 74, 8, "metal") + tube(194, y - 18, 74, 36) + tube(268, y - 13, 24, 26, "laiton") + menisque(151, y, 22, 0.5) + `<path d="M158 ${y - 24}h6v-5h-10v5Z" fill="url(#so-tube)" class="so-piece"/><path d="M156 ${y + 23}h9v5h-9Z" fill="url(#so-tube)" class="so-piece"/>` + g(178, 14, "verre des lunettes", "start") + ligne(174, 12, 162, 22, "faible", 1.4) + g(124, 14, "appui-verre", "end") + ligne(126, 14, 142, 34, "faible", 1.4) + t(178, 108, "face arrière", "start", "fort rouge") + ligne(176, 100, 155, 56, "rouge", 1.6) + t(83, 90, "molette") + g(280, 78, "oculaire") + past(146, p); }, 172];
  const reglageOculaire = alt => [alt, () => champ(66, 52, 44, { fv: 2, fh: 2 }) + champ(204, 52, 44) + fleche(120, 52, 152, 52) + molete(278, 52, 34, 58) + tourneX(276, 52, 20) + g(66, 114, "mire floue") + g(204, 114, "mire nette") + g(280, 114, "oculaire") + past(126, "réglé pour ton œil : tu n'accommodes pas"), 152];
  const deuxMires = (alt, a, b, p) => [alt, () => champ(80, 54, 46, { nu: true, fh: 2 }) + champ(240, 54, 46, { nu: true, fv: 2 }) + g(80, 118, a) + g(240, 118, b) + molete(160, 44, 32, 40) + tourneX(158, 44, 14) + d2(160, 82, "molette") + past(130, p), 156];
  const deuxPrismes = (alt, h, v, r, p) => [alt, () => { const x = 88, y = 66, k = 0.44 * 56, X = x + h * k, Y = y - v * k; return champ(x, y, 56, { vide: true, pas: 0.44 }) + ligne(x, y, X, y, "bleu", 4) + ligne(X, y, X, Y, "vert", 4) + fleche(x, y, X, Y, "rouge", 3.6) + g(168, 40, `horizontal : ${nb(h)} Δ`, "start", "bleu") + g(168, 62, `vertical : ${nb(v)} Δ`, "start", "vert") + g(168, 84, `ensemble : ${nb(r)} Δ`, "start", "rouge") + past(134, p); }, 160];
  const centrer = alt => [alt, () => champ(80, 54, 46, { dx: 1.2, dy: 0.8 }) + champ(240, 54, 46) + fleche(142, 54, 178, 54) + d2(160, 40, "on glisse") + d2(160, 74, "le verre") + g(80, 118, "à côté du centre") + g(240, 118, "au centre optique") + past(130, "mire centrée : aucun effet prismatique"), 156];
  const prisme1m = alt => [alt, () => { const y = 44, x = 60, xe = 250; let s = axe(8, xe, y) + `<path d="M${x} ${y - 24}L${x + 26} ${y + 28}H${x - 18}Z" class="so-verre" stroke-linejoin="round"/>` + rayon([[8, y], [x, y + 1], [xe, y + 46]]) + rayon([[x + 10, y], [xe, y]], "bleu", true) + `<rect x="${xe}" y="6" width="18" height="104" rx="3" fill="#ffe08a" stroke="#c98a10" stroke-width="1.4"/>`; for (let i = 0; i <= 8; i++) s += `<path d="M${xe} ${n(y - 34.5 + i * 11.5)}h${i % 2 ? 6 : 11}" stroke="#1b2233" stroke-width="1.4"/>`; return s + cv(xe + 26, y, y + 46, "2 cm", "start", "rouge") + ct(x + 4, xe, 118, "1 m") + g(x, 98, "2 Δ") + past(128, "1 Δ : 1 cm à 1 m, donc 2 Δ : 2 cm"); }, 154];

  // =====================================================================
  // 15. ABERRATIONS
  // =====================================================================
  function spherique(alt, p, o = {}) {
    const y = 56, x0 = 86, xb = 206, xc = 264, hb = 38, hc = 12, xf = 308, bout = (h, X) => y + h * (xf - X) / (X - x0); let s = axe(8, 314, y);
    s += o.d ? rayon([[8, y - hb], [56, y - hb]], "bleu") + rayon([[8, y + hb], [56, y + hb]], "bleu") : [1, -1].map(u => rayon([[8, y - u * hb], [x0, y - u * hb], [xb, y], [xf, bout(u * hb, xb)]].map(q => q), "bleu")).join("");
    s += faisceau([[8, y - hc], [x0, y - hc], [xc, y], [xf, bout(hc, xc)]], [[8, y + hc], [x0, y + hc], [xc, y], [xf, bout(-hc, xc)]], "rouge") + verre(x0, y, 46, "conv", { symbole: false, bombe: 24 }) + (o.d ? diaph(60, y, 18, 50, 7) + g(60, 122, "diaphragme") : point(xb, y, "bleu") + g(xb, 122, "bord", "middle", "bleu") + trait(xb, y + 6, xb, 108, "bleu")) + point(xc, y, "rouge") + trait(xc, y + 6, xc, 108, "rouge") + g(xc, 122, "centre", "middle", "rouge");
    return [alt, () => s + past(132, p), 158];
  }
  const comete = (x, y, k = 1, a = 0) => gr(x, y, [...Array(10)].map((_, i) => 9 - i).map(i => rond(i * 5.4, 0, 1.6 + i * 2.7, "#ffd766", `opacity="${n(0.12 + (9 - i) * 0.03) || 0.1}"`)).join("") + rond(0, 0, 2.6, "#fff"), k, a);
  const comaTrace = alt => [alt, () => { const y = 52, x0 = 60, q = u => [[8, y - 14 - u * 30], [x0, y - u * 30], [150, y + 22 + u * (u > 0 ? 9 : 2)]]; return axe(6, 176, y) + faisceau(q(1), q(-1)) + rayon(q(0)) + verre(x0, y, 40, "conv", { symbole: false }) + g(x0, 112, "rayons inclinés") + `<rect x="190" y="6" width="122" height="92" rx="7" fill="#10141d" stroke="#7d8698" stroke-width="2"/>` + comete(222, 40, 1.05, 32) + g(251, 112, "l'image du point") + fleche(158, 66, 184, 60) + past(124, "point hors de l'axe : une tache en comète"); }, 150];
  const comaCiel = alt => [alt, () => { const R = 48, y = 54, E = [[0, 0], [-26, -20], [24, -24], [28, 18], [-22, 24]]; return [80, 240].map((x, i) => ciel(x, y, R, E.map(([a, b]) => i && (a || b) ? comete(x + a * 0.9, y + b * 0.9, 0.3, Math.atan2(b, a) / rad) : etoile(x + a, y + b, 4.4)).join(""))).join("") + g(80, 120, "ciel réel") + g(240, 120, "avec la coma") + fleche(142, y, 178, y) + past(132, "la queue grandit loin de l'axe : la coma"); }, 158];
  // Quadrillage déformé : k > 0 barillet
  const tordre = (x, y, k) => (u, v) => { const r2 = u * u + v * v; return [x + u * (1 - k * r2), y + v * (1 - k * r2)]; };
  const courbeT = (f, a, b) => chemin([...Array(13)].map((_, i) => f(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12)));
  const quadrille = (x, y, k, c = "#1b2233") => { const f = tordre(x, y, k); let d = ""; for (let i = -3; i <= 3; i++) d += courbeT(f, [i * 17, -42], [i * 17, 42]) + courbeT(f, [-51, i * 14], [51, i * 14]); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8"/>`; };
  const grille = alt => [alt, () => ecran(18, 4, 124, 98, quadrille(80, 53, 0), 1) + ecran(178, 4, 124, 98, quadrille(240, 53, 0.00006, "#b5301d"), 1) + fleche(146, 53, 174, 53) + g(80, 118, "la vraie grille") + g(240, 118, "la photo") + past(130, "lignes bombées vers l'extérieur : barillet"), 156];
  const briques = alt => [alt, () => { const f = tordre(160, 60, 0.0000135); let s = ""; for (let r = -3; r < 3; r++) for (let i = -4; i <= 4; i++) { const dec = r % 2 ? 18 : 0, a = Math.max(-126, i * 36 + dec - 18), b = Math.min(126, i * 36 + dec + 18); if (b - a < 4) continue; const y1 = r * 16 + 1, y2 = r * 16 + 15, l = (p, q) => [...Array(7)].map((_, j) => f(p[0] + (q[0] - p[0]) * j / 6, p[1] + (q[1] - p[1]) * j / 6)); s += `<path d="${chemin([...l([a + 1, y1], [b - 1, y1]), ...l([b - 1, y2], [a + 1, y2])])}Z" fill="${["#c8643f", "#b9552f", "#d2734c"][(i + r + 12) % 3]}" stroke="#7d3a1f" stroke-width=".8"/>`; } return ecran(16, 2, 288, 116, s, 1) + past(130, "courbées, mais nettes : distorsion"); }, 156];
  const champCourbe = alt => [alt, () => { const y = 58, xl = 74, xc = 186; let s = ""; for (let i = 0; i < 9; i++) s += `<rect x="8" y="${8 + i * 11.2}" width="14" height="9.600" rx="1" fill="${i % 2 ? "#c8643f" : "#b9552f"}" stroke="#7d3a1f" stroke-width=".8"/>`; return axe(8, 206, y) + [1, -1].map(u => faisceau([[22, y - u * 40], [xl, y - 16], [160, y + u * 34], [xc, y + u * 34 + (u * 34 + 16) * 26 / 86]], [[22, y - u * 40], [xl, y + 16], [160, y + u * 34], [xc, y + u * 34 + (u * 34 - 16) * 26 / 86]], "bleu")).join("") + faisceau([[22, y], [xl, y - 16], [xc, y]], [[22, y], [xl, y + 16], [xc, y]], "rouge") + verre(xl, y, 24, "conv", { symbole: false }) + s + capteur(xc, y, 48) + `<path d="M160 ${y - 34}Q212 ${y} 160 ${y + 34}" fill="none" stroke="#b5301d" stroke-width="3" stroke-dasharray="5 3"/>` + ecran(218, 12, 96, 82, fleur(266, 47, 0.8) + [[-32, -24], [32, -24], [-32, 20], [32, 20]].map(([a, b]) => `<g filter="url(#so-flou2)">${fleur(266 + a, 50 + b, 0.55)}</g>`).join(""), 1) + g(15, 124, "mur", "start") + g(140, 124, "image courbe", "middle", "rouge") + g(266, 124, "bords flous") + past(136, "image courbe, capteur plat : courbure de champ"); }, 162];
  const prix94 = alt => [alt, () => { const l = [[54, 24, "ouvert"], [160, 11, "plus fermé"], [266, 3.5, "très fermé"]]; return l.map(([x, o, nom], i) => iriseau(x, 32, 28, o) + `<rect x="${x - 30}" y="68" width="60" height="50" rx="6" fill="#10141d" stroke="#7d8698" stroke-width="1.6"/>` + (i === 0 ? `<g filter="url(#so-flou2)">${rond(x, 93, 13, "#fff2c0")}</g>` : i === 1 ? rond(x, 93, 4.5, "#ffe08a") : [19, 14, 9].map((r, j) => `<circle cx="${x}" cy="93" r="${r}" fill="none" stroke="#c9a94a" stroke-width="2" opacity="${0.3 + j * 0.15}"/>`).join("") + rond(x, 93, 5.5, "#c9a94a")) + g(x, 134, nom)).join("") + past(144, "moins de lumière, puis la diffraction étale"); }, 170];
  // Doublet : crown convergent et flint divergent collés
  const doublet = (x, y, h) => { const l = [...Array(17)].map((_, i) => -h + i * h / 8), a = v => x - 13 * (1 - v * v / (h * h)) - 2, b = v => x + 11 * (1 - v * v / (h * h)), c = v => x + 15 - 3 * (1 - v * v / (h * h)) * -1 * 0; return `<path d="${chemin([...l.map(v => [a(v), y + v]), ...l.slice().reverse().map(v => [b(v), y + v])])}Z" class="so-verre"/><path d="${chemin([...l.map(v => [b(v), y + v]), [c(h), y + h], [c(h), y - h]])}Z" fill="#c9b6e6" stroke="#7a5fae" stroke-width="1.6" stroke-linejoin="round"/>`; };
  const couleurs = (x0, y, h, F, xf) => F.map(([X, c]) => faisceau([[x0, y - h], [X, y], [xf, y + h * (xf - X) / (X - x0)]], [[x0, y + h], [X, y], [xf, y - h * (xf - X) / (X - x0)]], c)).join("");
  const doubletSeul = alt => [alt, () => { const y = 60, x = 96, h = 36; return axe(8, 312, y) + faisceau([[8, y - h], [x, y - h]], [[8, y + h], [x, y + h]]) + couleurs(x, y, h, [[244, "rouge"], [244, "bleu"]], 300) + doublet(x, y, 44) + point(244, y) + g(80, 122, "crown", "end") + g(112, 122, "flint", "start") + g(244, y - 14, "un seul foyer") + past(132, "crown convergent + flint divergent"); }, 158];
  const avantDoublet = alt => [alt, () => axe(8, 312, 40) + faisceau([[8, 12], [84, 12]], [[8, 68], [84, 68]]) + couleurs(84, 40, 28, [[256, "rouge"], [214, "bleu"]], 296) + verre(84, 40, 34, "conv", { symbole: false }) + point(214, 40, "bleu") + point(256, 40, "rouge") + axe(8, 312, 122) + faisceau([[8, 94], [84, 94]], [[8, 150], [84, 150]]) + couleurs(84, 122, 28, [[236, "rouge"], [236, "bleu"]], 296) + doublet(84, 122, 34) + point(236, 122) + g(150, 12, "lentille simple : deux foyers", "start") + g(150, 94, "crown + flint : un seul foyer", "start") + past(164, "les deux dispersions se compensent"), 190];
  const mot = (x, y, k, e) => { const T = (dx, c) => gr(x + dx, y, `<path d="M-19 -28h38v13h-23v8h20v13h-20v9h23v13h-38Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`, k); return e ? T(-e, "#e0432c") + T(e, "#2f6be0") + T(0, "#101420") : T(0, "#101420"); };
  const franges = (alt, a, b, p) => [alt, () => ecran(16, 4, 128, 92, mot(80, 50, 1, 4), 1) + ecran(176, 4, 128, 92, mot(240, 50, 1, 0), 1) + fleche(147, 50, 173, 50) + g(80, 112, a) + g(240, 112, b) + past(124, p), 150];
  const frangeSeule = alt => [alt, () => { const y = 54; return axe(8, 178, y) + faisceau([[8, y - 26], [54, y - 26]], [[8, y + 26], [54, y + 26]]) + couleurs(54, y, 26, [[150, "rouge"], [118, "bleu"]], 172) + verre(54, y, 32, "conv", { symbole: false }) + point(118, y, "bleu") + point(150, y, "rouge") + ecran(196, 4, 116, 98, mot(254, 53, 1.1, 4.5), 1) + g(92, 118, "un foyer par couleur") + g(254, 118, "bords colorés") + past(130, "aberration chromatique"); }, 156];
  const abbe = alt => [alt, () => { const y = 54; return rayon([[6, 72], [72, 56]]) + `<path d="M96 8L142 92H50Z" class="so-verre" stroke-linejoin="round"/><path d="M90 28L64 76" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` + [["rouge", 58, 60], ["or", 61, 74], ["bleu", 65, 92]].map(([c, a, b]) => rayon([[72, 56], [120, a], [226, b]], c)).join("") + toile(226, 72, 40) + g(242, 56, "nC = 1,520", "start", "rouge") + g(242, 78, "nd = 1,523", "start", "or") + g(242, 100, "nF = 1,529", "start", "bleu") + past(120, "0,523 ÷ 0,009 = 58,1"); }, 146];

  // =====================================================================
  // 16. LE MONOCULAIRE 8 × 40 (sujet blanc)
  // =====================================================================
  const oiseau = (x, y, k = 1, a = 0) => gr(x, y, `<path d="M-34 12L-12 2L-14 14Z" fill="#2f5fb3"/><ellipse cx="2" cy="2" rx="19" ry="13" fill="#3f7ad0" transform="rotate(-14 2 2)"/><path d="M-8 -1Q4 -9 14 1Q4 13 -14 11Z" fill="#274f97"/><circle cx="19" cy="-10" r="9.500" fill="#3f7ad0"/><path d="M27 -12l11 3l-11 3Z" fill="#edc063" stroke="#a87420" stroke-width=".8"/><circle cx="21" cy="-12" r="1.900" fill="#10141d"/><path d="M2 14v7M8 13v8" stroke="#a87420" stroke-width="2"/><path d="M-26 22H32" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/>`, k, a);
  const porro = alt => [alt, () => { const y = 54, R = 46, v = (x, a) => rond(x, y, R, "#cfe6f5", 'stroke="#1b2233" stroke-width="5"') + oiseau(x, y, 0.95, a); return v(62, 180) + v(258, 0) + `<path d="M136 28V80L162 54Z" class="so-verre" stroke-linejoin="round"/><path d="M188 28V80L162 54Z" class="so-verre" stroke-linejoin="round" opacity="0"/>` + rayon([[118, 40], [148, 40], [148, 68], [122, 68]]) + `<path d="M127 64l-6 4l6 4" class="so-l so-l-or" stroke-width="2.4"/>` + fleche(174, 54, 202, 54) + g(62, 118, "sans les prismes") + g(154, 100, "prisme") + g(258, 118, "avec les prismes") + past(130, "sans prismes, rien ne redresse : il est renversé"); }, 156];
  const pointer = (alt, cotes, p) => [alt, () => { const L = (y, u, pres) => { const x0 = 66, xf = 218 + u, xo = xf + 34, h = 21, h2 = h * 34 / (xf - x0); return axe(6, 314, y) + (pres ? oiseau(20, y - 6, 0.48) + faisceau([[30, y], [x0, y - h], [xf, y], [xo, y + h2], [xo + 26, y + h2]], [[30, y], [x0, y + h], [xf, y], [xo, y - h2], [xo + 26, y - h2]]) : faisceau([[6, y - h], [x0, y - h], [xf, y], [xo, y + h2], [xo + 26, y + h2]], [[6, y + h], [x0, y + h], [xf, y], [xo, y - h2], [xo + 26, y - h2]])) + verre(x0, y, 27, "conv", { symbole: false }) + monte(xo, y, 13) + point(xf, y, "rouge") + g(xf - 4, y - 12, "A₁", "end", "rouge") + (cotes ? trait(x0, y + 30, x0, y + 39) + trait(xo, y + 24, xo, y + 39) + ct(x0, xo, y + 44, cotes[pres ? 1 : 0], "", pres ? "rouge" : "") : g(x0, y + 42, pres ? "oiseau proche" : "oiseau à l'infini") + (pres ? fleche(xo - 24, y + 36, xo + 6, y + 36) + g(xo - 32, y + 40.500, "l'oculaire recule", "end", "rouge") : "")); }; return L(32, 0, false) + L(116, 26, true) + trait(218, 40, 218, 108) + past(170, p); }, 196];
  const avecVerres = (alt, p) => [alt, () => { const y = 52, xl = 196, xe = 222, r = 27, R = 46, h = 13, hc = h * (xe - R) / (xl - R), lg = 6, xr = xe + 1.975 * r + lg; return axe(6, 316, y) + oe(xe, y, r, { long: lg }) + [1, -1].map(u => rayon([[R, y], [xl, y - u * h]], "", true)).join("") + faisceau([[8, y - h], [xl, y - h], [xe, y - hc], [xr, y]], [[8, y + h], [xl, y + h], [xe, y + hc], [xr, y]]) + verre(xl, y, 26, "div", { symbole: false }) + point(R, y, "rouge") + g(R, y + 36, "son remotum", "middle", "rouge") + trait(R, y + 6, R, y + 23, "rouge") + g(xl, y + 48, "−4,00 δ") + point(xr, y, "rouge") + past(y + 60, p); }, 138];
  const oeilleton = alt => [alt, () => [[44, 26, 0], [134, 15, 1]].map(([y, v, ok]) => { const x0 = 52, k = 2.6, xc = x0 + 28 * k, xv = x0 + v * k, xe = xv + 12 * k, r = 21, xp = xe + 0.35 * r, m = 20 / (28 * k), B = u => { const e = w => [[x0, y - u * 20 - w * 6], [Math.min(xe, xc + 200), y - u * (20 - m * (xe - x0)) - w * 6]]; const f = (a, w) => ok ? [...a, [xe + 1.975 * r, y + u * 11]] : [...a, [xp - 2, y - u * (20 - m * (xp - x0)) - w * 6]]; return faisceau(f(e(1), 1), f(e(-1), -1)); }; return axe(8, 230, y) + tube(8, y - 34, 40, 8) + tube(8, y + 26, 40, 8) + oe(xe, y, r) + B(1) + B(-1) + monte(x0, y, 26) + (ok ? tube(38, y - 41, 24, 7, "laiton").replace("so-laiton", "so-tube") + tube(38, y + 34, 24, 7) : tube(58, y - 36, xv - 60, 7) + tube(58, y + 29, xv - 60, 7)) + verre(xv, y, 23, "div", { symbole: false }) + coche(246, y - 6, !!ok) + g(262, y - 10, ok ? "rabattu" : "déplié", "start") + t(262, y + 8, ok ? "tout passe" : "trop loin", "start"); }).join("") + past(184, "rabattu, l'œil atteint le cercle oculaire"), 210];
  // Les trois diaphragmes : objectif 40 mm, champ 14 mm à 200 mm, oculaire 24 mm à 225 mm
  function mono(alt, quoi, p) {
    const y = 56, x0 = 40, k = 0.86, kv = 1.55, X = v => x0 + v * k, h1 = 20 * kv, hd = 7 * kv, ho = 12 * kv, xd = X(200), xo = X(225), xe = X(225) + 22, r = 18; let s = axe(6, 316, y) + murs(x0 - 6, xo + 6, y, h1 + 9);
    const fin = monte(x0, y, h1) + diaph(xd, y, hd, h1 + 8, 5) + diaph(xo, y, ho, h1 + 8, 5) + verre(xo, y, ho, "conv", { symbole: false });
    if (quoi === "pupille") s += voit(xe, y, r, [[4, h1], [x0, h1], [xo, -h1 / 8], [xo + 1, -h1 / 8]]) + [1, -1].map(u => rayon([[4, y - u * (h1 + 5)], [x0 - 7, y - u * (h1 + 5)]], "rouge") + `<path d="M${x0 - 12} ${y - u * (h1 + 5) - 4}l8 8m0 -8l-8 8" class="so-l so-l-rouge" stroke-width="2.4"/>`).join("") + fin;
    else if (quoi === "lucarne") s += fin + faisceau([[x0, y], [xd, y - hd]], [[x0, y], [xd, y + hd]], "vert") + [1, -1].map(u => rayon([[x0, y], [xo, y - u * ho]], "bleu")).join("") + point(x0, y);
    else { const F = (a, c, stop) => { const m = -a / (xd - x0), xi = 4, z = u => { const q = [[xi, y - u * h1 * 0.96 + (x0 - xi) * m * -1 * -1], [x0, y - u * h1 * 0.96], [xd, y + a]]; if (!stop) q.push([xo, y + a + (a + u * h1 * 0.96) * (xo - xd) / (xd - x0)]); return q; }; return faisceau(z(1), z(-1), c); }; s += F(-4, "vert") + F(24, "bleu", true) + fin + point(xd, y - 4, "vert") + `<path d="M${n(xd - 9)} ${y + 20}l8 8m0 -8l-8 8" class="so-l so-l-rouge" stroke-width="3"/>`; }
    const L = { pupille: g(x0 - 6, 116, "objectif : 40 mm", "start", "rouge") + g(xd - 6, 116, "champ", "end") + g(xo + 4, 116, "oculaire", "start"), lucarne: g(xd - 10, 116, "champ : 7 ÷ 200 = 0,035", "end", "vert") + g(316, 116, "12 ÷ 225 = 0,053", "end", "bleu"), contour: g(xd - 8, 116, "diaphragme de champ", "end") + g(248, y - 6, "tout passe", "start", "vert") + g(248, y + 22, "arrêté", "start", "bleu") }[quoi];
    return [alt, () => s + L + past(126, p), 130 + p.split("|").length * 16 + 6];
  }
  const paysage = alt => [alt, () => { const y = 56, xl = 206, xg = 58, xd = 290, h = 40, hd = h * (xd - xl) / (xl - xg); return axe(20, 312, y) + faisceau([[xg, y - h], [xl, y], [xd, y + hd]], [[xg, y + h], [xl, y], [xd, y - hd]], "vert") + [...Array(9)].map((_, i) => rond(xg - 6 + (i % 2) * 6, y - 48 + i * 12, 8, i % 3 ? "#2c8f5b" : "#3fae72", 'stroke="#1c7045" stroke-width="1"')).join("") + cv(30, y - h, y + h, "", "start", "rouge") + g(92, y - 9, "70 m", "middle", "rouge") + monte(xl, y, 22) + diaph(xd, y, hd, 40, 6) + g(262, y - 32, "7 mm", "middle") + trait(xg, y + 52, xg, 118) + trait(xl, y + 34, xl, 118) + trait(xd, y + 44, xd, 118) + ct(xg, xl, 122, "1 000 m") + ct(xl, xd, 122, "200 mm") + past(132, "1 000 × 7 ÷ 200 = 35 m de chaque côté"); }, 158];

  // ----- Chaîne des conjugués -----
  const timbre = (x, y) => gr(x, y, `<path d="M-13 -16h26v32h-26Z" fill="#fff" stroke="#7d8698" stroke-width="1.6" stroke-dasharray="3 1.6"/><path d="M-9 -12h18v24h-18Z" fill="#2f5fa8"/><circle cx="0" cy="-2" r="5" fill="#edc063"/>`);
  const micro = (alt, L, A, noms, cotes, o) => deuxL(alt, L, A, noms, cotes, { h: 1, corps: true, ...o });
  const TP = (cotes, p, o) => banc("Deux lentilles : l'image intermédiaire est renversée, 150 mm après L₁ ; l'image finale est droite, 50 mm après L₂.", { L: [[0, 50, "L₁"], [200, 25, "L₂"]], A: -75, h: 1, de: -90, a: 268, noms: [[-75, "AB"], [150, "A₁B₁", -6], [250, "A'B'"]], cotes, past: p, ecran: 250, ...o });
  mettre({
    "U43-001": banc("L'objet A est au foyer objet F : les rayons ressortent parallèles, l'image est à l'infini.", { L: [[0, 60, ""]], A: -60, de: -72, a: 90, noms: [[-60, "A = F"]], cotes: [[-60, 0, "distance focale f'", "", "rouge"]], past: "rayons parallèles : A' à l'infini" }),
    "U43-002": lunette("L'image de l'étoile est au foyer image de l'objectif, confondu avec le foyer objet de l'oculaire.", 150, 45, { cotes: [[[1, "F", "f'obj"], ["F", 2, "f'oc"]]], foyer: "A₁", past: "l'étoile fait son image en F'obj = Foc" }),
    "U43-005": miroirPlan("Le miroir plan donne une image virtuelle, à la même distance derrière lui, de même taille."),
    "U43-131": chaine("La mire T donne Tc au foyer objet du verre, puis T' à l'infini, puis T'' au foyer image de l'objectif, sur le réticule.", [["T", "mire"], ["Tc", "= Fv"], ["T'", "à l'infini"], ["T''", "= F'obj"]], [["collim."], ["verre"], ["objectif"]], "T'' tombe sur le réticule : mire nette"),
    "U43-133": reflex("L'objectif forme l'image à 50 mm. Le miroir est à 30 mm : il reste 20 mm jusqu'au dépoli.", 2.9, false, "50 − 30 = 20 mm, du miroir au dépoli"),
    "U43-132": reflex("Le miroir envoie A₁ sur le dépoli, au foyer objet de la loupe : la lumière sort en faisceau parallèle.", 1.6, true, "A₁ = F'obj, A₂ sur le dépoli, A' à l'infini"),
    "U43-135": une(50, -40, [[[-200, 0, "200 mm"], [0, 20, "20", "d"]], [-200, 20, "220 mm = 0,220 m", "", "rouge"]], { loupe: true, fin: 74, a: 84, oeil: 20, noms: [[-200, "A'"], [-40, "A"]], past: "1 ÷ 0,220 = 4,5 δ" }),
    "U43-136": deuxL("L₁ vise son foyer, 10 mm après L₂. L₂ divergente recule l'image à 16,7 mm.", [[0, 50, "L₁"], [40, -25, "L₂", -4]], undefined, [[50, "A₁", 0], [56.67, "A'", 10]], [[40, 50, "10 mm", "g"], [40, 56.67, "O₂A' = 16,7 mm", "g", "rouge"]], { a: 62, de: -14, corps: true, capteur: 56.67, past: "A₁ est après L₂ : objet virtuel" }),
    "U43-137": deuxL("Deux renversements de suite : l'image finale est droite, 4,5 fois plus grande.", [[0, 30, "L₁"], [180, 36, "L₂"]], -40, [[-40, "AB"], [120, "A₁B₁"], [270, "A₂B₂"]], [[[120, 180, "60 mm"], [180, 270, "90 mm"]]], { h: 1, corps: true, amp: 30, past: "γ = (−3) × (−1,5) = +4,5 : image droite" }),
    "U43-139": une(50, -43.75, [[-43.75, 0, "43,75 mm", "g", "rouge"], [-350, 50, "400 mm : le remotum"]], { loupe: true, fin: 120, a: 126, oeil: 50, noms: [[-350, "A'"], [-43.75, "A"]], past: "A' sur le remotum : net sans accommoder" }),
    "U43-140": micro("L'objectif forme A₁ à 110 mm. L'oculaire est 16 mm après A₁ : l'image finale est virtuelle, sur le remotum.", [[0, 10, "objectif", 10], [126, 20, "oculaire", 4]], -11, [[-11, "A", -8], [110, "A₁", -8], [46, "A' = R"]], [[[0, 110, "110 mm"], [110, 126, "16 mm", "d"]]], { a: 196, oeil: 146, past: "110 + 16 = 126 mm entre les lentilles" }),
    "U43-141": lunette("Lunette de Galilée : la lumière traverse l'oculaire divergent avant de converger en A₁, foyer objet de l'oculaire.", 200, -60, { larg: 210, foyer: "A₁", cotes: [[[1, "F", "f'obj"]]], past: "A₁ est après l'oculaire : objet virtuel" }),
    "U43-142": projecteur("Le condenseur forme l'image du filament dans l'objectif ; l'objectif forme l'image de la diapositive sur l'écran."),
    "U43-143": deuxL("L₁ forme A₁ à 120 mm, soit 30 mm avant L₂, à son foyer objet : les rayons sortent parallèles.", [[0, 40, "L₁"], [150, 30, "L₂"]], -60, [[-60, "A"], [120, "A₁"]], [[[0, 120, "120 mm"], [120, 150, "30 mm", "d"]]], { a: 216, past: "A₁ au foyer de L₂ : A' à l'infini" }),
    "U43-144": banc("Le rayon passe par F₁, sort de L₁ parallèle à l'axe, puis passe par F'₂ après L₂.", { L: [[0, 60, "L₁"], [110, 50, "L₂"]], dep: [[-1, -1 / 60]], de: -96, a: 196, amp: 28, noms: [[-60, "F₁"], [160, "F'₂"]], plus: (X, y) => point(X(-60), y, "vert") + point(X(160), y, "rouge"), past: "par F₁, puis parallèle, puis par F'₂" }),
    "U43-145": banc("L'objet virtuel B₁ est après L₂. Le rayon qui vise B₁ par le centre n'est pas dévié et donne B₂.", { L: [[0, 60, "L₂"]], A: 110, h: 1, de: -70, a: 130, fils: true, noms: [[110, "B₁"], [38.8, "B₂"]], past: "par O₂ : tout droit vers B₁" }),
    "U43-146": banc("B₁ est dans le plan focal objet de l'oculaire : le rayon par le centre et les autres sortent parallèles entre eux.", { L: [[0, 40, "oculaire", 20]], A: -40, h: 1, de: -56, a: 74, noms: [[-40, "B₁"]], past: "le rayon du centre donne la direction de sortie" }),
    "U43-043": micro("L'image A₁B₁ est à 120 mm de l'objectif et à 25 mm avant l'oculaire, à son foyer objet : la lumière sort parallèle.", [[0, 20, "objectif", 12], [145, 25, "oculaire", 6]], -24, [[-24, "AB", -8], [120, "A₁ = Foc", -20]], [[[0, 120, "120 mm"], [120, 145, "25 mm", "d"]]], { oeil: 172, a: 226, past: "120 + 25 = 145 mm" }),
    "U43-126": deuxL("A₁ est à 180 mm de L₁, donc 80 mm après L₂. L'image finale est à 26,7 mm de L₂, renversée et réduite.", [[0, 60, "L₁"], [100, 40, "L₂"]], -90, [[-90, "AB"], [180, "A₁B₁"], [126.67, "A'B'", 8]], [[100, 126.67, "26,7 mm", "g", "rouge"], [[100, 180, "80 mm"]]], { h: 1, past: "γ = (−2) × (1/3) = −0,67" }),
    "U43-130": micro("L'image intermédiaire est à 60 mm de l'objectif, 5 fois plus grande, au foyer objet de l'oculaire : la lumière sort parallèle.", [[0, 10, "objectif", 16], [85, 25, "oculaire", 8]], -12, [[-12, "AB", -8], [60, "A₁B₁"]], [[[0, 60, "60 mm"], [60, 85, "25 mm"]]], { oeil: 117, a: 146, past: "60 + 25 = 85 mm ; G = 5 × 10 = 50" }),
    "U43-148": lun(600, 20, "distance : 600 + 20 = 620 mm", undefined, { foyer: "A₁" }),
    "U43-152": newton("Le miroir concave renvoie la lumière vers l'avant : l'étoile a son image au foyer, à 800 mm.", { plan: false, past: "l'étoile fait son image au foyer du miroir" }),
    "U43-153": newton("Le miroir plan replie le faisceau : l'image passe sur le côté, symétrique, à la même distance parcourue.", { replie: true, past: "trajet replié, mais même longueur" }),
    "U43-271": newton("Le petit miroir à 45° envoie le faisceau sur le côté du tube, vers l'oculaire.", { past: "l'œil se place sur le côté, hors du tube" }),
    "U43-202": une(-100, -100, [[-50, 0, "50 mm", "g", "rouge"], [-100, 0, "100 mm"]], { fin: 50, past: "OA' = −50 mm : image virtuelle, plus petite" }),
    "U43-203": une(100, -150, [[[-150, 0, "150 mm"], [0, 300, "300 mm"]]], { ecran: 300, past: "γ = 300 ÷ (−150) = −2 : 20 mm, à l'envers" }),
    "U43-204": lun(500, 25, "distance : 500 + 25 = 525 mm"),
    "U43-205": banc("Lunette de Galilée : le faisceau incliné ressort incliné du même côté, l'image est droite.", { L: [[0, 180, "objectif"], [120, -60, "oculaire"]], dep: [[0.9, 0.0022], [-0.9, 0.0022]], de: -80, a: 214, oeil: 152, ro: 24, tout: true, corps: true, amp: 28, past: "même pente à l'entrée et à la sortie :|image droite" }),
    "U43-206": une(8, -8.5, [[0, 136, "OA' = 136 mm", "", "rouge"]], { noms: [[-8.5, "A", -6], [136, "A'"]], L: [[0, 8, "objectif", 28]], past: "1/8 − 1/8,5 = 1/136" }),
    "U43-217": une(40, -80, [[[-80, 0, "OA < 0", "", "rouge"], [0, 80, "OA' > 0", "", "vert"]]], { past: "objet avant la lentille : OA négatif" }),
    "U43-240": deuxL("L₁ forme A₁ à son foyer, 50 mm. A₁ est 150 mm avant L₂, qui en donne une image à 300 mm.", [[0, 50, "L₁"], [200, 100, "L₂"]], undefined, [[50, "A₁"], [500, "A'"]], [[[0, 50, "50"], [50, 200, "150 mm"], [200, 500, "300 mm", "", "rouge"]]], { ecran: 500, past: "1/100 − 1/150 = 1/300" }),
    "U43-241": banc("Un faisceau parallèle venu de l'infini, incliné, converge en un point du plan focal image.", { L: [[0, 100, ""]], dep: [[1, -0.0055], [-1, -0.0055]], de: -70, a: 130, bout: 100, tout: true, amp: 34, ecran: 100, noms: [[100, "F'"]], cotes: [[0, 100, "f'", "", "rouge"]], plus: (X, y) => point(X(100), y, "rouge"), past: "l'image est dans le plan focal image" }),
    "U43-242": une(40, -60, [[[-60, 0, "60 mm"], [0, 120, "120 mm"]]], { ecran: 120, past: "γ = 120 ÷ (−60) = −2" }),
    "U43-243": une(60, -76, undefined, { noms: [[-76, "diapositive", 13], [285, "écran", -8]], ecran: 285, plus: (X, y) => point(X(-60), y) + g(X(-60) + 4, y + 18, "F"), past: "juste avant F : image réelle, loin et grande" }),
    "U43-244": une(60, -84, [[[-84, 0, "102,0 mm", "", "rouge"], [0, 210, "5 m"]]], { noms: [[-84, "diapositive", 13], [210, "écran", -8]], ecran: 210, past: "un peu plus loin que f' = 100 mm|(l'écran est rapproché sur le dessin)" }),
    "U43-245": une(10, -10.5, [[-10.5, 0, "10,5 mm", "d"], [0, 210, "210 mm"]], { noms: [[-10.5, "AB", -4], [210, "A₁B₁", -6]], past: "210 ÷ 10,5 = 20 : 0,1 mm devient 2 mm" }),
    "U43-272": centreC("L'objet est au centre de courbure C : l'image se forme au même endroit, renversée, de même taille."),
    "U43-284": deuxL("A₁ est à 300 mm de L₁, donc 180 mm après L₂. L'image finale est à 39,1 mm de L₂, renversée et réduite.", [[0, 100, "L₁"], [120, 50, "L₂"]], -150, [[-150, "AB"], [300, "A₁B₁", -6], [159.13, "A'B'", 8]], [[120, 159.13, "39,1 mm", "g", "rouge"], [[120, 300, "180 mm"]]], { h: 1, past: "γ = (−2) × 0,217 = −0,43" }),
    "U43-285": deuxL("La lumière sortie de L₁ converge vers A₁, situé après L₂ : L₂ l'arrête avant.", [[0, 100, "L₁"], [60, 60, "L₂"]], undefined, [[100, "A₁"], [84, "A'"]], undefined, { past: "A₁ après L₂ : objet virtuel pour L₂" }),
    "U43-286": une(-50, 25, [[0, 25, "25 mm", "g"], [0, 50, "50 mm", "g", "rouge"]], { past: "OA' = +50 mm : image réelle" }),
    "U43-287": une(60, -120, [[[-120, 0, "2f'"], [0, 120, "2f'"]]], { ecran: 120, past: "même distance, même taille, renversée" }),
    "U43-306": une(40, -30, [[-30, 0, "30 mm", "g"], [-120, 0, "120 mm"]], { loupe: true, a: 78, oeil: 30, past: "120 ÷ 30 = 4 : quatre fois plus grande, droite" }),
    "U43-307": une(60, 60, [[0, 30, "30 mm", "g", "rouge"], [0, 60, "60 mm", "g"]], { fin: 74, de: -50, past: "1/60 + 1/60 = 1/30" }),
    "U43-308": banc("Le rayon qui passe par le centre optique O traverse tout droit.", { L: [[0, 60, "O"]], dep: [[0, 0.02]], de: -90, a: 90, tout: true, amp: 30, plus: (X, y) => point(X(0), y, "rouge"), past: "par le centre : pas dévié" }),
    "U43-309": banc("Un rayon parallèle à l'axe ressort en passant par le foyer image F'.", { L: [[0, 60, ""]], dep: [[1, 0]], de: -90, a: 100, amp: 30, noms: [[60, "F'"]], cotes: [[0, 60, "f'", "", "rouge"]], plus: (X, y) => point(X(60), y, "rouge"), past: "parallèle à l'axe, puis par F'" }),
    "U43-365": une(50, -40, [[-40, 0, "40 mm", "g"], [-200, 0, "OA' = −200 mm", "", "rouge"]], { loupe: true, a: 84, oeil: 20, past: "l'œil voit le timbre plus loin et plus grand" }),
    "U43-366": une(50, -40, [[-40, 0, "40 mm", "g"], [-200, 0, "200 mm"]], { loupe: true, a: 84, oeil: 20, past: "200 ÷ 40 = 5 : cinq fois plus grande, droite" }),
    "U43-375": TP([[0, 150, "O₁A₁ = 150 mm", "", "rouge"]], "1/50 − 1/75 = 1/150"),
    "U43-376": TP([[[-75, 0, "75 mm"], [0, 150, "150 mm"]]], "γ₁ = 150 ÷ (−75) = −2 : renversée"),
    "U43-377": TP([[[0, 150, "150 mm"], [150, 200, "50 mm", "d", "rouge"]], [0, 200, "200 mm"]], "A₁B₁ est avant L₂ : O₂A₁ = −50 mm"),
    "U43-378": TP([[[150, 200, "50 mm", "g"], [200, 250, "50", "", "rouge"]]], "1/25 − 1/50 = 1/50 : O₂A' = 50 mm"),
    "U43-379": TP(undefined, "γ = (−2) × (−1) = +2 : droite, 2 fois plus grande"),
    "U43-051": une(30, -40, [[[-40, 0, "40 mm"], [0, 120, "120 mm", "", "rouge"]]], { past: "1/30 − 1/40 = 1/120" }),
    "U43-076": deuxL("A₁ est à 300 mm de L₁, soit 150 mm après L₂ : objet virtuel. L'image finale est à 37,5 mm de L₂.", [[0, 100, "L₁"], [150, 50, "L₂"]], -150, [[-150, "A"], [300, "A₁"], [187.5, "A'"]], [[150, 187.5, "37,5 mm", "g", "rouge"], [150, 300, "150 mm"]], { past: "1/50 + 1/150 = 4/150" }),
    "U43-077": deuxL("La lumière sortie de L₁ converge vers A₁, 20 mm après L₂ : c'est un objet virtuel pour L₂.", [[0, 60, "L₁"], [40, 40, "L₂"]], undefined, [[60, "A₁"]], [[40, 60, "20 mm", "g"]], { a: 74, past: "A₁ visé après L₂ : objet virtuel" }),
    "U43-078": deuxL("Première image renversée et deux fois plus petite, seconde renversée à son tour : l'image finale est droite, trois fois plus grande.", [[0, 20, "L₁"], [40, 60 / 7, "L₂"]], -60, [[-60, "AB"], [30, "A₁B₁", -10], [100, "A'B'"]], undefined, { h: 1, ecran: 100, past: "γ = (−0,5) × (−6) = +3" }),
    "U43-109": miroirFC("Miroir concave de rayon 600 mm : le faisceau parallèle converge au foyer F, à 300 mm, à mi-chemin du centre C.", "le foyer est à mi-chemin du centre"),
    "U43-110": lunette("Lunette de Galilée à l'échelle : l'oculaire est 50 mm avant le foyer de l'objectif, à 150 mm de l'objectif.", 200, -50, { larg: 210, cotes: [[[1, 2, "150 mm", "", "rouge"], [2, "F", "50 mm"]], [[1, "F", "f'obj = 200 mm"]]], past: "200 − 50 = 150 mm" }),
    "U43-112": une(40, -66.67, [[[-66.67, 0, "66,7 mm"], [0, 100, "100 mm"]]], { ecran: 100, past: "γ = 100 ÷ (−66,7) = −1,5" }),
    "U43-332": chaine("L'objectif forme A₁ en F'obj, confondu avec Foc. L'oculaire renvoie A' à l'infini, l'œil forme A'' sur la rétine.", [["A", "à l'infini"], ["A₁", "= F'obj"], ["A'", "à l'infini"], ["A''", "rétine"]], [["objectif"], ["oculaire"], ["œil", "oeil"]], "F'obj = Foc : l'instrument est afocal"),
  });

  // ----- Vergences et focales, œil et instrument -----
  mettre({
    "U43-004": regard("L'image finale donnée par l'instrument est placée sur le remotum de l'œil.", { R: -2.5, im: 40, nomIm: "image finale", cr: " ", max: 52, past: "image sur le remotum : net sans accommoder" }),
    "U43-134": oculaire(-5, 40, { past: "40² × 5 ÷ 1 000 = 8 mm|la loupe passe de 40 à 32 mm du dépoli", nom: "myope" }),
    "U43-138": oeilReduit("Œil emmétrope : les rayons parallèles convergent au foyer image, sur la rétine.", 60, 1000 / 60, "A'' = F'œil, sur la rétine"),
    "U43-007": foyer(125, "1 ÷ 0,125 m = +8,00 δ"),
    "U43-008": forme2("Condenseur plan-convexe : seule la face bombée, de rayon 50 mm, a une vergence.", 50, Infinity, "n = 1,5", "", "0,5 ÷ 0,050 = +10 δ (face plane : 0)", { k: 3.2, x: 96, une: 1, coul: ["vert"] }),
    "U43-009": macro("La fleur est au foyer de la bonnette macro : l'objectif reçoit des rayons parallèles et fait l'image sur le capteur.", "+5 δ", "20 cm"),
    "U43-052": foyer(80, "1 ÷ 0,08 m = +12,5 δ"),
    "U43-053": forme2("Lentille plan-convexe : seule la face courbe, de rayon 40 mm, a une vergence.", 40, Infinity, "n = 1,6", "", "0,6 ÷ 0,040 = +15 δ (face plane : 0)", { k: 4, x: 96, une: 1, coul: ["vert"] }),
    "U43-055": macro("La fleur est au foyer de la bonnette macro : l'objectif reçoit des rayons parallèles et fait l'image sur le capteur.", "+2,5 δ", "40 cm"),
    "U43-079": banc("Deux lentilles séparées de 100 mm : la focale du système se compte depuis le plan principal image.", { L: [[0, 1000 / 6, "+6 δ"], [100, -500, "−2 δ"]], de: -44, a: 200, noms: [[176.9, "F'"]], cotes: [[0, 100, "100 mm"], [-15.4, 176.9, "f' = 192,3 mm", "", "rouge"]], plan: true, past: "6 − 2 + 0,1 × 6 × 2 = +5,2 δ" }),
    "U43-080": forme2("Ménisque : les deux centres sont du même côté, les vergences des deux faces se retranchent.", 50, 100, "", "", "+10 δ devant, −5 δ derrière : +5 δ", { k: 2, x: 70, coul: ["vert", "rouge"] }),
    "U43-081": foyer(-250, "F' est avant la lentille : foyer virtuel"),
    "U43-111": accolees("La lentille de +10 δ, puis celle de −5 δ : il reste +5 δ.", [[10, ""], [-5, ""], [5, "accolées"]], "f' = 1 ÷ 5 = 0,200 m = 200 mm"),
    "U43-179": foyer(40, "1 ÷ 0,040 m = +25 δ"),
    "U43-180": accolees("On part de +6,00 δ, la seconde lentille retire 2,50 δ : il reste +3,50 δ.", [[6, ""], [-2.5, ""], [3.5, "accolées"]], "accolées : les vergences s'ajoutent"),
    "U43-181": foyer(-125, "1 ÷ (−8,00) = −0,125 m"),
    "U43-182": banc("L'objet est au foyer objet, à 100 mm de la loupe : les rayons sortent parallèles.", { L: [[0, 100, ""]], A: -100, loupe: true, de: -114, a: 130, oeil: 66, ro: 22, noms: [[-100, "F"]], cotes: [[-100, 0, "100 mm", "", "rouge"]], past: "rayons parallèles : image à l'infini" }),
    "U43-231": foyer(-250, "1 ÷ (−0,250 m) = −4,00 δ : divergente"),
    "U43-232": forme2("Lentille plan-convexe : seule la face courbe, de rayon 200 mm, a une vergence.", 200, Infinity, "n = 1,6", "", "0,6 ÷ 0,20 = +3,00 δ (face plane : 0)", { k: 0.95, x: 80, une: 1, coul: ["vert"] }),
    "U43-233": banc("Deux lentilles de +10 δ à 50 mm l'une de l'autre : la focale du système est 66,7 mm, comptée depuis le plan principal image.", { L: [[0, 100, "+10 δ"], [50, 100, "+10 δ"]], de: -34, a: 104, noms: [[83.33, "F'"]], cotes: [[0, 50, "50 mm"], [16.67, 83.33, "f' = 66,7 mm", "", "rouge"]], plan: true, past: "10 + 10 − 0,05 × 10 × 10 = +15 δ" }),
    "U43-268": miroirFC("Miroir concave de rayon 600 mm : le foyer F est à mi-chemin entre le miroir et le centre C.", "f = R ÷ 2 = 300 mm"),
    "U43-283": forme2("Lentille biconvexe : les deux faces ont un rayon de 100 mm et convergent toutes les deux.", 100, -100, "", "", "+5 δ et +5 δ : les deux faces font +10 δ", { k: 1.25, x: 144, coul: ["vert", "bleu"] }),
    "U43-324": foyer(250, "1 ÷ 4,00 = 0,25 m après la lentille", { cote: "f' = 25 cm" }),
    "U43-326": foyer(200, "1 ÷ 0,200 m = +5,00 δ", { plus: g(82, 14, "objectif", "end") }),
    "U43-331": foyer(200, "A₁ = F'obj : image réelle, renversée", { cote: "200 mm", plus: g(82, 14, "objectif", "end"), alt: "Les rayons venus de l'infini convergent au foyer image de l'objectif, 200 mm après lui." }),
    "U43-327": accolees("Le crown apporte 12,50 δ, le flint en retire 7,50 : il reste 5,00 δ.", [[12.5, "crown"], [-7.5, "flint"], [5, "objectif collé"]], "12,50 − 7,50 = +5,00 δ"),
    "U43-370": forme2("Ménisque : la face avant, plus bombée, apporte plus que ce que la face arrière retire.", 100, 250, "", "", "+5 δ devant, −2 δ derrière : +3,00 δ", { k: 0.92, x: 56, coul: ["vert", "rouge"] }),
    "U43-371": foyer(333, "1 ÷ 3 = 0,333 m", { cote: "f' = 33,3 cm" }),

    "U43-010": sansAcc(-8, "1 ÷ (−0,125 m) = −8,00 δ : myope", { cr: "125 mm" }),
    "U43-011": sansAcc(4, "1 ÷ (+0,25 m) = +4,00 δ : hypermétrope", { cr: "250 mm" }),
    "U43-012": acc(-4, 20, { dx: 6 }),
    "U43-013": regard("Le remotum est à 25 cm, l'image est à l'infini : elle est au-delà, hors de la zone de vision nette.", { R: -4, im: Infinity, zone: [25, 8], max: 40, past: "net seulement dans la zone verte : trop loin" }),
    "U43-014": oculaire(-8, 25, { sansValeur: true }),
    "U43-046": oculaire(-8, 25, { nom: "myope −8,00 δ" }),
    "U43-056": sansAcc(-6.25, "1 ÷ (−0,160 m) = −6,25 δ : myope", { cr: "160 mm" }),
    "U43-057": sansAcc(2.5, "1 ÷ (+0,40 m) = +2,5 δ : hypermétrope", { cr: "400 mm" }),
    "U43-058": acc(-2.5, 25),
    "U43-059": oculaire(-5, 20, { nom: "myope −5 δ" }),
    "U43-082": acc(3, 40),
    "U43-083": regard("L'hypermétrope de +2,00 δ a son remotum derrière l'œil : pour une image à l'infini, il fournit 2 δ.", { R: 2, im: Infinity, acc: true }),
    "U43-113": oculaire(2, 40, { sansValeur: true }),
    "U43-114": regard("Zone de vision nette : de 50 cm devant l'œil jusqu'à l'infini.", { R: 0, im: Infinity, nomIm: "jusqu'à l'infini", prox: 50, zone: [Infinity, 50], max: 100, past: "l'image peut être partout dans la zone verte" }),
    "U43-127": oculaire(-5, 30, { pas: 0.75, nom: "myope −5 δ" }),
    "U43-150": oculaire(-4, 20, { nom: "myope −4 δ" }),
    "U43-193": regard("L'hypermétrope de +3,00 δ a son remotum derrière l'œil : pour une image à l'infini, il fournit 3,00 δ.", { R: 3, im: Infinity, acc: true }),
    "U43-194": oculaire(2, 20),
    "U43-195": acc(0, 40),
    "U43-227": sansAcc(-3, "1 ÷ 3,00 = 0,333 m, environ 33 cm", { cr: "33 cm" }),
    "U43-228": oculaire(-2.5, 40),
    "U43-229": regard("L'image finale est sur le remotum du myope de −5,00 δ, à 20 cm devant l'œil.", { R: -5, im: 20, nomIm: "image finale", max: 28, past: "1 ÷ 5,00 = 0,20 m : net sans accommoder" }),
    "U43-230": oculaire(4, 25, { pas: 0.5 }),
    "U43-273": regard("L'emmétrope qui n'accommode plus voit net seulement à l'infini.", { R: 0, im: Infinity, nomIm: "image finale à l'infini", past: "n'accommode plus : net seulement à l'infini" }),
    "U43-274": oeilReduit("Œil réduit de 60 δ : le foyer image est à 16,7 mm, sur la rétine.", 60, 1000 / 60, "1 ÷ 60 = 0,0167 m"),
    "U43-275": oeilReduit("Œil réduit de 60 δ, long de 17,5 mm : les rayons parallèles convergent avant la rétine.", 60, 17.5, "57,14 − 60 = −2,86 δ : œil trop long, myope"),
    "U43-276": regard("Accommodation maximale 5,00 δ, dont 2,00 δ pour son hypermétropie : il reste 3,00 δ, soit 33 cm.", { R: 2, im: 100 / 3, nomIm: "au plus près : 33 cm", acc: true, past: "5,00 − 2,00 = 3,00 δ, donc 1 ÷ 3 = 33 cm" }),
    "U43-299": une(50, -40, [[-40, 0, "40 mm", "g"], [-200, 0, "200 mm", "", "rouge"]], { loupe: true, a: 84, oeil: 20, past: "objet entre F et la loupe : image droite" }),
    "U43-300": oculaire(4, 25, { sansValeur: true }),
    "U43-301": acc(-2.5, 25),
    "U43-310": regard("Avec 1,50 δ d'accommodation, l'emmétrope voit net jusqu'à 67 cm.", { R: 0, im: 100 / 1.5, nomIm: "au plus près : 67 cm", dx: 30, acc: true, max: 80, past: "1 ÷ 1,50 = 0,67 m" }),
    "U43-311": acc(-3, 25, { nomIm: "vu net : 25 cm", dx: 20 }),
    "U43-312": oeilReduit("Œil réduit de 60 δ, long de 16 mm : la rétine est avant le foyer image.", 60, 16, "62,5 − 60 = +2,50 δ : œil court, hypermétrope"),
    "U43-337": sansAcc(-4, "1 ÷ (−4,00) = −0,25 m : devant l'œil", { cr: "25 cm" }),
    "U43-338": regard("L'image finale A' est sur le remotum du myope, 25 cm devant son œil.", { R: -4, im: 25, nomIm: "image finale A'", max: 34, past: "sans accommoder, il voit net seulement là" }),
    "U43-339": oculaire(-4, 25, { nom: "myope −4,00 δ", past: "25² × 4 ÷ 1 000 = 2,5 mm|225 − 2,5 = 222,5 mm entre les lentilles" }),
    "U43-367": acc(0, 20),
    "U43-368": acc(-3, 20),
    "U43-369": une(50, -1000 / 23, [[-1000 / 23, 0, "43,5 mm", "g", "rouge"], [-1000 / 3, 0, "333 mm : le remotum"]], { loupe: true, a: 110, oeil: 14, past: "1/50 + 1/333 = 1/43,5" }),
  });

  // ----- Étude des champs -----
  const dc = (X, y, a) => diaph(X(120), y, a - 4, a + 6, 6);
  mettre({
    "U43-054": echelle2("Sur le dessin on mesure 40 mm, mais l'échelle est 2:1 : la vraie focale est 20 mm."),
    "U43-164": bleuRouge("Le foyer bleu est à 94,3 mm, le foyer rouge à 98,0 mm : le bleu est plus convergent.", 94.34, 98.04, "bleu : 94,3 mm, 10,6 δ", "rouge : 98,0 mm, 10,2 δ", "écart : 0,40 δ"),
    "U43-269": prismeMiroir("Le verre sépare les couleurs, le miroir les renvoie toutes de la même façon.", "un miroir ne sépare pas les couleurs"),
    "U43-305": foyersSymetriques("Dans l'air, le foyer objet et le foyer image sont à la même distance de la lentille, de part et d'autre."),
    "U43-019": [`Sans diaphragme de champ le bord est dégradé ; avec un diaphragme dans le plan de l'image, il est net.`, () => vue(78, 54, 50, 26, 46) + vue(242, 54, 50, 36, 36) + `<circle cx="242" cy="54" r="41" fill="none" stroke="url(#so-metal)" stroke-width="10"/>` + fleche(142, 54, 178, 54) + g(78, 124, "sans : bord dégradé") + g(242, 124, "avec : bord net") + past(136, "le diaphragme est dans le plan d'une image"), 162],
    "U43-020": eclairement("L'éclairement vaut 100 % en pleine lumière, environ 50 % au bord du champ moyen, 0 au bord du champ total.", 50),
    "U43-021": capteurCercle("Le capteur tient dans le cercle de pleine lumière : ses coins touchent le cercle."),
    "U43-045": micro("Le diaphragme est dans le plan de l'image A₁B₁, au foyer objet de l'oculaire.", [[0, 20, "objectif", 12], [145, 25, "oculaire", 10]], -24, [[-24, "AB", -8], [120, "A₁B₁", -22]], [[[0, 120, "120 mm"], [120, 145, "25 mm", "d"]]], { oeil: 172, a: 226, plus: dc, past: "un diaphragme en A₁B₁ : bord net" }),
    "U43-060": angles("Vu de A, le diaphragme D₂ est sous le plus petit angle : c'est la pupille.", [[50, 8, "D₁"], [125, 10, "D₂"], [200, 24, "D₃"]], "D₂ : le plus petit angle, c'est la pupille"),
    "U43-061": champs("La droite passe par le bord haut de la pupille et le bord haut de la lucarne : elle coupe le plan des champs à 18 mm.", [120, 15], [240, 12], ["pleine"], { past: "tout le faisceau passe : bord haut, bord haut" }),
    "U43-062": champs("La droite passe par le bord bas de la pupille et le bord haut de la lucarne : elle coupe le plan des champs à 42 mm.", [120, 15], [240, 12], ["total"], { past: "un seul rayon passe : bord bas, bord haut" }),
    "U43-084": champs("Tout le faisceau passe jusqu'à 20 mm du centre du plan des champs.", [80, 14], [200, 5], ["pleine"], { past: "tout le faisceau passe : bord haut, bord haut" }),
    "U43-085": champs("Champ total 26,7 mm : le dernier rayon vise le bord bas de la pupille en rasant la lucarne.", [80, 14], [200, 5], ["total"], { past: "un seul rayon passe : bord bas, bord haut" }),
    "U43-086": pupilles("Pupille de 5 mm : 20 et 26,7 mm. Pupille de 2 mm : 22 et 24,7 mm. Le contour se resserre.", 5, 2, "5 mm", "2 mm", "pleine lumière : 20 mm, puis 22 mm|champ total : 26,7 mm, puis 24,7 mm"),
    "U43-115": demiChamp("Le diaphragme de 10 mm de rayon, à 500 mm de l'objectif, donne un champ total de 2,3 degrés.", 500, 10, { quoi: "objectif", nom: "diaphragme de champ", ky: 2.6, past: "10 ÷ 500 = 0,02 : 1,15° de chaque côté|champ total : 2,3°" }),
    "U43-116": cercleOculaire("Tous les faisceaux sortis de l'oculaire passent par le cercle oculaire : l'œil se place là.", 120, 40, "tous les faisceaux passent là : l'œil aussi"),
    "U43-117": champs("Diaphragme dans le plan des champs : pleine lumière et champ total valent 14 mm.", [0, 14], [200, 5], ["pleine"], { ref: 18, past: "le diaphragme coupe net : plus de contour" }),
    "U43-155": demiChamp("Le diaphragme de champ de 12 mm de rayon, à 800 mm du miroir, donne un champ total de 1,7 degré.", 800, 12, { quoi: "miroir", nom: "diaphragme de champ", ky: 2.3, past: "12 ÷ 800 = 0,015 : 0,86° de chaque côté|champ total : 1,7°" }),
    "U43-190": champs("La lucarne limite l'étendue vue dans le plan des champs, la pupille limite le faisceau.", [80, 14], [200, 5], ["pleine", "total"], { unite: false, past: "la lucarne fixe le champ, la pupille la lumière" }),
    "U43-191": pupilles("Grande pupille : le champ de pleine lumière diminue, le champ total augmente.", 3, 9, "petite", "grande", "pleine lumière plus petite,|champ total plus grand"),
    "U43-192": demiChamp("La lucarne de 12 mm de rayon, à 80 mm de la pupille, est vue sous un demi-angle de 8,5 degrés.", 80, 12, { past: "12 ÷ 80 = 0,15 : demi-champ 8,5°" }),
    "U43-207": cercleOculaire("Tous les faisceaux sortis de l'oculaire passent par le cercle oculaire : la pupille de l'œil se place là.", 120, 40, "la pupille de l'œil se met là : rien n'est perdu"),
    "U43-208": disques("Le cercle oculaire est 20 fois plus petit que l'objectif : 4 mm pour 80 mm.", [[80, "objectif : 80 mm", "verre"], [4, "cercle oculaire : 4 mm"]], "80 ÷ 20 = 4 mm", { fleche: "÷ 20" }),
    "U43-209": superpose("Le cercle oculaire de 8 mm déborde de la pupille de l'œil de 3 mm : une partie de la lumière est perdue.", 8, 3, "la pupille arrête une partie du faisceau"),
    "U43-238": champs("La lucarne n'est pas dans le plan des champs : pleine lumière au centre, puis un contour dégradé.", [80, 14], [200, 7], ["pleine", "total"], { unite: false, past: "entre le vert et le bleu : le bord dégradé" }),
    "U43-239": angleOeil("L'objet est vu sous 4,5 degrés à l'œil nu et 38,2 degrés dans la lunette.", 4.5, 38.2, "à l'œil nu : 4,5°", "dans la lunette : 38,2°", "tan θ' = 10 × tan 4,5° = 0,787"),
    "U43-254": micro("Le diaphragme de champ est dans le plan de l'image intermédiaire, au foyer objet de l'oculaire.", [[0, 20, "objectif", 12], [145, 25, "oculaire", 10]], -24, [[-24, "AB", -8], [120, "A₁ = Foc", -34]], undefined, { oeil: 172, a: 226, plus: dc, past: "il est au foyer objet de l'oculaire" }),
    "U43-255": demiChamp("La lucarne de 9 mm de rayon, à 120 mm de la pupille, est vue sous un demi-angle de 4,3 degrés.", 120, 9, { past: "9 ÷ 120 = 0,075 : demi-champ 4,3°" }),
    "U43-256": pupilleEntree("Vu à travers la lentille qui le précède, le diaphragme a une image : c'est la pupille d'entrée, que visent les rayons."),
    "U43-257": pupilles("Pupille réduite : le champ de pleine lumière s'agrandit.", 9, 3, "grande", "réduite", "pupille réduite : pleine lumière plus grande"),
    "U43-281": eclairement("L'éclairement reste à 100 % jusqu'au bord du champ de pleine lumière, puis il baisse.", 100),
    "U43-289": angleChamp("Le bord du capteur limite la scène photographiée : c'est la lucarne. Le diaphragme est la pupille.", { noms: true }),
    "U43-290": pupilles("Diaphragme fermé : la pleine lumière couvre une plus grande part de l'image.", 9, 3, "ouvert", "fermé", "diaphragme fermé : bords moins sombres"),
    "U43-291": disques("L'objectif est 24 fois plus grand que le cercle oculaire de 2,5 mm : 60 mm.", [[2.5, "cercle oculaire : 2,5 mm"], [60, "objectif : 60 mm", "verre"]], "24 × 2,5 = 60 mm", { fleche: "× 24" }),
    "U43-318": demiChamp("À 100 mm de la pupille, un demi-angle de 6 degrés correspond à un rayon de 10,5 mm.", 100, 100 * Math.tan(6 * rad), { past: "100 × tan 6° = 10,5 mm|diamètre : 21,0 mm" }),
    "U43-319": champs("La lucarne est dans le plan des champs : un seul bord, net.", [0, 14], [200, 5], ["pleine"], { ref: 18, unite: false, past: "un seul bord, net : pas de contour" }),
    "U43-320": disques("Une grande pupille laisse passer plus de lumière qu'une petite.", [[30, "petite pupille", "trou"], [60, "grande pupille", "trou"]], "diamètre double : 4 fois plus de lumière,|et des détails 2 fois plus fins", { fleche: true }),
    "U43-329": angleOeil("L'aigle est vu sous 0,5 degré à l'œil nu et sous 4 degrés dans le monoculaire.", Math.atan(4 * Math.tan(0.5 * rad)) / rad, Math.atan(32 * Math.tan(0.5 * rad)) / rad, "à l'œil nu : 0,5°", "monoculaire : 4°", "tan α' = 8 × tan 0,5° = 0,070|(angles agrandis 4 fois sur le dessin)"),
    "U43-330": ["Dans une pupille de 6 mm, le cercle oculaire de 5 mm du 8×40 laisse entrer plus de lumière que celui de 4 mm du 10×40.", () => [[82, 5, "8×40 : 5 mm"], [238, 4, "10×40 : 4 mm"]].map(([x, D, nom]) => oeilFace(x, 52, 48, 9, 6, D) + g(x, 118, nom)).join("") + d2(160, 16, "") + past(130, "au crépuscule, la pupille s'ouvre à 6 mm :|le 10×40 y met moins de lumière"), 172],
    "U43-353": demiChamp("Le bord du diaphragme de champ, à 7 mm de l'axe et 25 mm de l'oculaire, est vu sous un demi-angle de 15,6 degrés.", 25, 7, { quoi: "oculaire", nom: "diaphragme de champ", past: "7 ÷ 25 = 0,28 : 15,6° de chaque côté|31° en tout" }),
    "U43-354": cercleOculaire("L'oculaire donne de la monture de l'objectif une image, le cercle oculaire : tous les faisceaux y passent, l'œil s'y place.", 200, 25, "l'image de l'objectif par l'oculaire : l'œil là"),
    "U43-355": une(25, -225, [[[-225, 0, "225 mm"], [0, 28.125, "28,1 mm", "d", "rouge"]]], { fin: 110, a: 118, noms: [[-225, "objectif", 14], [28.125, "cercle oculaire", 34, 24]], L: [[0, 25, "oculaire", -50]], past: "28,1 ÷ 225 = 1/8 : 40 mm deviennent 5 mm" }),
  });

  // ----- Liaisons mécaniques, mécanismes de réglage -----
  mettre({
    "U43-022": liaison("La molette tourne seulement autour de X : liaison pivot d'axe X.", S.molette, "", "X", "une seule rotation : pivot d'axe X"),
    "U43-023": liaison("Le porte-mire coulisse seulement suivant Z : liaison glissière d'axe Z.", S.porteMire, "Z", "", "une seule translation : glissière d'axe Z", { H: 118 }),
    "U43-025": liaison("Le bloc optique avance en tournant : les deux mouvements sont liés par le filet.", S.blocOptique, "Z", "Z", "liées par le filetage : hélicoïdale", { liees: "Z" }),
    "U43-026": utile("La molette tourne, la lentille avance sur l'axe optique : la translation est le mouvement utile."),
    "U43-063": liaison("Le volet tourne seulement autour de sa charnière Y : liaison pivot d'axe Y.", S.volet, "", "Y", "la charnière : pivot d'axe Y", { H: 120 }),
    "U43-064": liaison("Le chariot coulisse seulement suivant X, dans sa queue d'aronde : glissière d'axe X.", S.aronde, "X", "", "queue d'aronde : glissière d'axe X", { H: 122 }),
    "U43-065": liaison("Rotation et translation liées par le filet : un seul degré de liberté.", S.visEcrou, "Z", "Z", "liées par le filet : 1 seul degré de liberté", { liees: "Z" }),
    "U43-096": liaison("La platine glisse sur le plan suivant X et Y et pivote autour de Z : appui plan.", S.platine, "XY", "Z", "2 + 1 = 3 degrés de liberté : appui plan"),
    "U43-097": liaison("Une rotule porte le miroir : les trois rotations sont permises, aucune translation.", S.rotuleMiroir, "", "XYZ", "3 rotations, 0 translation : rotule", { H: 118 }),
    "U43-098": liaison("Une tige carrée dans un fourreau carré ne peut pas tourner, elle coulisse seulement.", S.carre, "X", "", "le carré bloque la rotation : glissière", { H: 126 }),
    "U43-118": liaison("La pivot laisse une rotation et supprime cinq mouvements sur six.", S.paliers, "", "X", "1 mouvement permis, 5 supprimés"),
    "U43-119": liaison("Bague de blocage serrée contre le tube : aucun mouvement ne reste.", S.barillet, "", "", "serré : encastrement, 0 degré de liberté"),
    "U43-187": liaison("Une bille dans son logement : les trois rotations sont permises, aucune translation.", S.rotule, "", "XYZ", "3 rotations, 0 translation"),
    "U43-188": liaison("Deux pièces boulonnées : les six mouvements sont bloqués.", S.boulons, "", "", "aucun mouvement : un seul bloc"),
    "U43-189": liaison("Un appui plan de normale Z : deux translations dans le plan, X et Y, et une rotation autour de Z.", S.platine, "XY", "Z", "2 translations dans le plan, 1 rotation"),
    "U43-218": liaison("Le chariot coulisse le long de son rail : la glissière laisse une seule translation.", S.rail, "X", "", "1 seul degré de liberté"),
    "U43-219": liaison("Le tube coulisse et tourne dans un autre tube : une rotation et une translation, indépendantes, sur le même axe.", S.tirage, "X", "X", "mouvements indépendants :|2 degrés de liberté", { H: 118 }),
    "U43-220": liaison("La vis tourne et avance, mais le pas lie les deux mouvements.", S.visEcrou, "Z", "Z", "un tour = un pas : 1 degré de liberté", { liees: "Z" }),
    "U43-221": liaison("La bille sur un plan de normale Z : deux translations et trois rotations, elle ne traverse pas le plan.", S.bille, "XY", "XYZ", "2 + 3 = 5 degrés de liberté"),
    "U43-222": liaison("La bague de zoom tourne seulement autour de Z : liaison pivot d'axe Z.", S.zoom, "", "Z", "elle tourne sans avancer : pivot d'axe Z"),
    "U43-279": liaison("Un arbre dans ses deux paliers : le pivot laisse une seule rotation.", S.paliers, "", "X", "1 seul degré de liberté"),
    "U43-343": liaison("La bague tourne autour de X et les butées bloquent la translation : pivot d'axe X.", () => axeN(6, 192, 56, "X") + tube(14, 32, 168, 48) + tube(58, 22, 8, 68, "metal") + tube(122, 22, 8, 68, "metal") + molete(94, 56, 54, 80) + tourneX(92, 56, 28) + g(38, 100, "butée") + g(150, 100, "butée"), "", "X", "les butées bloquent la translation : pivot"),
    "U43-344": liaison("Le porte-oculaire coulisse suivant X, l'ergot l'empêche de tourner : glissière d'axe X.", () => axeN(6, 192, 56, "X") + murs(10, 112, 56, 28, "tube", 9) + tube(34, 30, 128, 52, "metal") + tube(50, 51, 92, 10) + rond(76, 56, 7, "url(#so-laiton)", 'class="so-piece"') + tube(162, 24, 10, 64, "laiton") + ligne(76, 64, 62, 98, "faible", 1.4) + g(52, 110, "ergot") + ligne(126, 60, 134, 98, "faible", 1.4) + g(140, 110, "rainure") + vaEtVient(84, 172, 15), "X", "", "l'ergot bloque la rotation : glissière", { H: 120 }),
    "U43-345": liaison("Le filetage lie la rotation et la translation suivant X : hélicoïdale d'axe X.", () => axeN(6, 194, 56, "X") + porteOc(56, 14, 160) + molete(98, 56, 38, 68) + tourneX(96, 56, 24, 1) + fleche(140, 24, 176, 24, "vert", 3.6) + g(98, 108, "bague"), "X", "X", "liées par le filetage : hélicoïdale d'axe X", { liees: "X" }),
    "U43-346": bagueFixe("La bague tourne entre ses butées, le porte-oculaire et l'oculaire avancent le long de l'axe.", 2, { past: "entrée : rotation ; utile : translation" }),
    "U43-347": ergot("Sans l'ergot, le porte-oculaire tourne avec la bague et n'avance pas. Avec l'ergot, il avance sans tourner.", "l'ergot empêche de tourner : il doit avancer"),
    "U43-348": bagueFixe("La bague fait 2,75 tours : le porte-oculaire avance de 5,5 mm, 2 mm par tour.", 2.75, { cote: "5,5 mm", past: "230,5 − 225 = 5,5 mm|5,5 ÷ 2 = 2,75 tours" }),

    "U43-027": microscope("Le bouton du microscope porte un pignon : il tourne, la crémaillère fixée au tube monte.", "rotation du bouton : translation du tube"),
    "U43-028": tours("Quatre tours de 0,6 mm font 2,4 mm.", 0.6, 4, { porte: "oculaire", past: "2,4 ÷ 0,6 = 4 tours" }),
    "U43-047": tours("La bague avance de 0,5 mm par tour : 10 tours pour 5 mm.", 0.5, 10, { porte: "oculaire", past: "hélicoïdale : 5 ÷ 0,5 = 10 tours" }),
    "U43-066": tours("Six tours de 0,75 mm font 4,5 mm.", 0.75, 6, { porte: "oculaire", past: "4,5 ÷ 0,75 = 6 tours" }),
    "U43-067": tours("Un tour de vis déplace la platine d'un seul pas, 0,5 mm.", 0.5, 1, { porte: "platine", past: "vis-écrou : un tour, un pas" }),
    "U43-068": pignon("Un tour fait défiler les 20 dents de 2 mm : la crémaillère avance de 40 mm.", 20, 2, 1, "un tour : 20 dents × 2 mm = 40 mm", { tube: true }),
    "U43-099": tambour("Une division du tambour est un cinquantième de tour : la vis avance de 10 µm.", "µm"),
    "U43-304": tambour("Une division du tambour est un cinquantième de tour : la vis avance de 0,01 mm.", "mm"),
    "U43-100": engrenage("Le pignon de 10 dents fait 4 tours, la roue de 40 dents en fait 1, en sens contraire.", 10, 40, ["10 dents", "4 tours"], ["40 dents", "1 tour"], "4 × 10 = 40 dents : 1 tour, en sens contraire"),
    "U43-120": cadran("Un tour complet déplace de 1,25 mm : pour 0,5 mm il faut 0,4 tour, soit 144 degrés.", 144, ["360° : 1,25 mm", "*144° : 0,5 mm"], "0,5 ÷ 1,25 × 360 = 144°"),
    "U43-121": engrenage("Le pignon de 12 dents fait 1 tour, la roue de 36 dents un tiers de tour, et la vis avance d'un tiers de pas.", 12, 36, ["12 dents", "1 tour"], ["36 dents", "1/3 tour"], "vis de pas 1,5 mm : 1,5 ÷ 3 = 0,5 mm"),
    "U43-151": tours("Deux tours de 0,8 mm font 1,6 mm.", 0.8, 2, { porte: "oculaire", past: "hélicoïdale : 1,6 ÷ 0,8 = 2 tours" }),
    "U43-156": pignon("Un tour fait défiler les 16 dents de 1,5 mm : le tube avance de 24 mm.", 16, 1.5, 1, "utile : le tube avance de 16 × 1,5 = 24 mm", { tube: true }),
    "U43-183": tours("Six tours de 0,5 mm font 3 mm.", 0.5, 6),
    "U43-184": tours("Quatre tours et demi de 0,6 mm font 2,7 mm.", 0.6, 4.5, { porte: "oculaire", past: "2,7 ÷ 0,6 = 4,5 tours" }),
    "U43-185": pignon("Un demi-tour fait défiler 10 dents de 1,5 mm : la crémaillère avance de 15 mm.", 20, 1.5, 0.5, "un demi-tour : 10 dents × 1,5 mm = 15 mm"),
    "U43-186": deuxPas("Pour un même tour, l'écrou avance peu avec un pas fin, beaucoup avec un gros pas."),
    "U43-223": tours("Huit tours de 0,75 mm font 6 mm.", 0.75, 8),
    "U43-224": tours("Sept tours et demi de 0,8 mm font 6 mm.", 0.8, 7.5, { porte: "oculaire", past: "6 ÷ 0,8 = 7,5 tours" }),
    "U43-225": came("La came excentrée tourne : le poussoir monte puis redescend."),
    "U43-226": engrenage("Le pignon de 20 dents fait 10 tours, la roue de 80 dents en fait 2,5.", 20, 80, ["20 dents", "10 tours"], ["80 dents", "2,5 tours"], "10 × 20 = 200 dents ; 200 ÷ 80 = 2,5"),
    "U43-280": courroie("La même courroie passe sur les deux poulies : la grande, 3 fois plus large, tourne 3 fois moins vite."),
    "U43-317": engrenage("Le pignon de 15 dents tourne à 90 tours par minute, la roue de 45 dents à 30.", 15, 45, ["15 dents", "90 tr/min"], ["45 dents", "30 tr/min"], "3 fois plus de dents : 3 fois moins vite"),
    "U43-374": tours("Six tours de 0,75 mm déplacent la mire de 4,5 mm.", 0.75, 6, { porte: "mire", past: "4,5 ÷ 0,75 = 6 tours" }),
  });

  // ----- Grossissement et photo, œil astigmate -----
  mettre({
    "U43-029": lun(600, 20, "G = 600 ÷ 20 = 30"),
    "U43-030": vueOculaire("Avec la Barlow l'objet paraît deux fois plus gros, mais une plus petite partie du ciel est visible."),
    "U43-031": microscopeG("L'objectif agrandit 40 fois, l'oculaire encore 10 fois : 400 en tout.", "× 40", "× 10", "40 × 10 = 400"),
    "U43-032": ouverture("La pupille de 25 mm tient quatre fois dans la focale de 100 mm.", 100, 25, "elle tient 4 fois dans la focale : f/4"),
    "U43-033": doubleur("La pupille reste à 25 mm. Elle tient 4 fois dans 100 mm, 8 fois dans 200 mm."),
    "U43-069": lun(900, 20, "G = 900 ÷ 20 = 45"),
    "U43-070": microscopeG("L'objectif agrandit 20 fois, l'oculaire encore 15 fois : 300 en tout.", "× 20", "× 15", "20 × 15 = 300"),
    "U43-071": ouverture("La pupille de 30 mm tient cinq fois dans la focale de 150 mm.", 150, 30, "elle tient 5 fois dans la focale : f/5"),
    "U43-101": loupe("Un objet amené de 250 mm à 40 mm est vu sous un angle 6,25 fois plus grand.", 40, "6,25", "250 ÷ 40 = 6,25"),
    "U43-102": disques("Le cercle oculaire est 16 fois plus petit que l'objectif : 5 mm pour 80 mm.", [[80, "objectif : 80 mm", "verre"], [5, "cercle oculaire : 5 mm"]], "80 ÷ 16 = 5 mm", { fleche: "÷ 16" }),
    "U43-103": superpose("La pupille de 3 mm ne couvre que 36 % de la surface du faisceau de 5 mm.", 5, 3, "3² ÷ 5² = 9 ÷ 25 = 36 % entrent"),
    "U43-104": pose2("De f/4 à f/8, la surface de la pupille est divisée par 4 : le temps de pose est multiplié par 4.", 4, 500, 8, 125),
    "U43-105": photo("Les deux triangles ont le même angle : 1,80 m à 10 m donne 9 mm à 50 mm environ.", "1,80 m", "9,0 mm", "10 m", "50,25 mm", { past: "1 800 × 50,25 ÷ 10 000 = 9,0 mm" }),
    "U43-106": microscopeG("L'objectif agrandit 20 fois, l'oculaire encore 10 fois : 200 en tout.", "160 ÷ 8 = 20", "250 ÷ 25 = 10", "20 × 10 = 200"),
    "U43-107": angleChamp("Capteur de 36 mm à 85 mm de l'objectif, à l'échelle : l'angle total est 23,9 degrés.", { f: 85, angle: "23,9°", past: "18 ÷ 85 = 0,212 : 11,96° de chaque côté" }),
    "U43-108": profondeur("À f/2, un point hors du plan net fait une grosse tache. À f/8, la tache est presque quatre fois plus petite."),
    "U43-129": disques("Sans Barlow le cercle oculaire mesure 1,8 mm, avec Barlow 0,9 mm.", [[1.8, "G = 50 : 1,8 mm"], [0.9, "G = 100 : 0,9 mm"]], "Barlow × 2 : image plus grosse,|cercle oculaire 2 fois plus petit", { fleche: "÷ 2" }),
    "U43-147": deuxVues("La Lune à l'œil nu, puis 30 fois plus grande dans la lunette.", 30, "G = 600 ÷ 20 = 30"),
    "U43-149": disques("Le cercle oculaire est 30 fois plus petit que l'objectif : 2 mm pour 60 mm.", [[60, "objectif : 60 mm", "verre"], [2, "cercle oculaire : 2 mm"]], "60 ÷ 30 = 2 mm", { fleche: "÷ 30" }),
    "U43-154": newton("La focale du miroir, 800 mm, est 32 fois celle de l'oculaire, 25 mm.", { past: "800 ÷ 25 = 32 : le miroir plan ne change rien" }),
    "U43-196": deuxVues("La Lune à l'œil nu, puis 32 fois plus grande dans la lunette.", 32, "G = 800 ÷ 25 = 32"),
    "U43-197": microscopeG("L'objectif agrandit 40 fois, l'oculaire encore 15 fois : 600 en tout.", "× 40", "× 15", "40 × 15 = 600"),
    "U43-198": ouverture("À f/2,8, la pupille tient 2,8 fois dans la focale de 50 mm : 17,9 mm.", 50, 50 / 2.8, "elle tient 2,8 fois : 50 ÷ 2,8 = 17,9 mm"),
    "U43-199": disques("De f/4 à f/8 le diamètre est divisé par 2, la surface par 4.", [[2, "f/4", "trou"], [1, "f/8", "trou"]], "diamètre ÷ 2, surface ÷ 4 :|4 fois moins de lumière", { fleche: true }),
    "U43-200": photo("Les deux triangles ont le même angle : 2 m à 10 m donne 10 mm à 50 mm environ.", "2 m", "10 mm", "10 m", "50,25 mm", { past: "2 000 × 50,25 ÷ 10 000 = 10 mm" }),
    "U43-201": profondeur("À f/2, un point hors du plan net fait une grosse tache. À f/8, la tache est presque quatre fois plus petite."),
    "U43-236": ["La Barlow double la focale : 2 400 mm au lieu de 1 200, puis on divise par la focale de l'oculaire, 10 mm.", () => rangee(20, 24, 42, 280, [[1, "télescope", "1 200 mm", "bleu"], [1, "Barlow × 2", "1 200 mm", "or"]]) + O.accolade(20, 298, 72) + g(160, 100, "focale : 2 400 mm", "middle", "vert") + past(114, "2 400 ÷ 10 = 240"), 140],
    "U43-237": ouverture("La pupille de 50 mm tient quatre fois dans la focale de 200 mm.", 200, 50, "200 ÷ 4 = 50 mm"),
    "U43-258": loupe("Un objet amené de 250 mm à 25 mm est vu sous un angle 10 fois plus grand.", 25, "10", "250 ÷ 25 = 10"),
    "U43-259": pose2("De f/4 à f/8, la surface de la pupille est divisée par 4 : le temps de pose est multiplié par 4.", 4, 500, 8, 125),
    "U43-260": angleChamp("Capteur de 36 mm à 50 mm de l'objectif, à l'échelle : l'angle total est 39,6 degrés."),
    "U43-261": disques("Quand le grossissement double, le diamètre du cercle oculaire est divisé par 2.", [[2, "avant"], [1, "G doublé"]], "même objectif, G doublé : diamètre ÷ 2", { fleche: "÷ 2" }),
    "U43-270": newton("La focale du miroir, 900 mm, est 36 fois celle de l'oculaire, 25 mm.", { past: "G = 900 ÷ 25 = 36, comme pour une lunette" }),
    "U43-282": lun(300, -30, "−(300 ÷ −30) = +10 : image droite", [[[1, "F", "f'obj = 300 mm"]], [[2, "F", "30 mm", "g"]]]),
    "U43-288": lun(400, 20, "21 × f'oc = 420 : f'oc = 20, f'obj = 400 mm", [[[1, "F", "20 × f'oc", "", "rouge"], ["F", 2, "f'oc", "d"]], [[1, 2, "420 mm"]]]),
    "U43-302": ["La focale de 8 mm tient 20 fois dans l'intervalle optique de 160 mm.", () => bloc(20, 14, 282, 30, "bleu", "intervalle optique : 160 mm", "") + [...Array(20)].map((_, i) => bloc(20 + i * 14, 52, 14, 30, i ? "sable" : "vert", "", "")).join("") + g(20, 102, "f'obj = 8 mm", "start", "vert") + ligne(27, 84, 32, 90, "vert", 1.6) + t(300, 102, "il y tient 20 fois", "end").replace("il y tient", "elle y tient") + past(116, "160 ÷ 8 = 20"), 142],
    "U43-303": ouverture("La pupille de 27 mm tient cinq fois dans la focale de 135 mm.", 135, 27, "135 ÷ 27 = 5 : f/5"),
    "U43-321": pose2("De f/2 à f/4, la surface de la pupille est divisée par 4 : le temps de pose est multiplié par 4.", 2, 800, 4, 200),
    "U43-322": loupe("Un objet amené de 250 mm à 20 mm est vu sous un angle 12,5 fois plus grand.", 20, "12,5", "250 ÷ 20 = 12,5"),
    "U43-323": photo("Les deux triangles ont le même angle : 1 m à 20 m donne 10 mm à 202 mm.", "1 m", "10 mm", "20 m", "202 mm", { cible: true, past: "1 000 × 202 ÷ 20 000 = 10 mm" }),
    "U43-333": lun(200, 25, "200 + 25 = 225 mm", [[[1, "F", "f'obj = 200 mm"], ["F", 2, "25"]], [[1, 2, "225 mm", "", "rouge"]]]),

    "U43-034": astigmate("Le méridien vertical converge sur la rétine, l'horizontal derrière : la tache est un segment horizontal.", 0, 22, "vertical net : il reste un trait horizontal"),
    "U43-035": deuxFocales("Le réglage de l'oculaire déplace les deux focales ensemble : l'écart entre elles ne change pas.", "l'écart ne change pas : garder ses lunettes"),
    "U43-072": astigmate("Le méridien horizontal converge sur la rétine, le vertical derrière : la tache est un segment vertical.", 22, 0, "horizontal net : il reste un trait vertical"),
    "U43-087": astigmate("Le méridien vertical converge avant la rétine, l'horizontal après : la tache reste floue.", -13, 13, "une focale devant, l'autre derrière : flou"),
    "U43-124": regle("Les deux méridiens sont à +1,00 et −1,00 δ : le milieu est 0.", [[1, "+1,00", "vert"], [-1, "−1,00", "rouge"], [0, "le cercle", "or"]], { past: "+1,00 + (−2,00 ÷ 2) = 0,00 δ" }),
    "U43-174": conoide("Le faisceau d'un œil astigmate converge en deux lignes perpendiculaires, à deux distances.", "deux", "deux lignes, à deux distances"),
    "U43-234": conoide("Entre les deux focales, la section du faisceau est un petit cercle : le cercle de moindre diffusion.", "cercle", "entre les deux : cercle de moindre diffusion"),
    "U43-175": remotums("Le remotum du méridien 0 degré est à 50 cm, sur l'image. Celui du méridien 90 degrés est à 25 cm.", ["méridien 0°", 50], ["méridien 90°", 25], { im: 50, past: "méridien 0° net, méridien 90° flou" }),
    "U43-176": remotums("Le remotum du méridien 90 degrés est à 25 cm, celui du méridien 0 degré à 66,7 cm.", ["méridien 0°", 200 / 3], ["méridien 90°", 25], { past: "1 ÷ 4,00 = 0,25 m = 25 cm" }),
    "U43-177": deuxFocales("Déplacer l'oculaire décale les deux focales ensemble : une seule peut être sur la rétine.", "elles avancent ensemble : jamais nettes à la fois"),
    "U43-178": remotums("Remotums à 400 mm et 250 mm devant l'œil : 150 mm d'écart.", ["méridien 0°", 40], ["méridien 90°", 25], { ecart: true, u: v => mm(v * 10), past: "400 − 250 = 150 mm d'écart" }),
    "U43-235": regle("Entre −1,00 et −3,50 δ, l'écart est 2,50 δ.", [[-1, "−1,00", "rouge"], [-3.5, "−3,50", "bleu"]], { ecart: [-3.5, -1, "2,50 δ"], past: "3,50 − 1,00 = 2,50 δ" }),
    "U43-292": croix("Le méridien 180 degrés garde la sphère, −1,00 δ. Le méridien 90 degrés reçoit −3,00 δ.", [[90, "−3,00"], [0, "−1,00"]], [["axe du cylindre, 180° :", ""], ["la sphère, −1,00", "fort bleu"], ["à 90° de l'axe :", ""], ["sphère + cylindre", "fort rouge"]], "à 90° : −1,00 + (−2,00) = −3,00 δ"),
    "U43-293": remotums("Remotums à 50 cm et 20 cm devant l'œil : 30 cm d'écart.", ["−2,00 δ", 50], ["−5,00 δ", 20], { ecart: true, past: "50 − 20 = 30 cm d'écart" }),
    "U43-294": regle("Entre −1,00 et −3,00 δ, le milieu est −2,00 δ.", [[-1, "−1,00", "rouge"], [-3, "−3,00", "bleu"], [-2, "le cercle", "or"]], { past: "le milieu : −4,00 ÷ 2 = −2,00 δ" }),
    "U43-325": regle("Un méridien est myope, l'autre hypermétrope : le zéro est entre les deux.", [[-1, "myope", "rouge"], [1, "hypermétrope", "vert"]], { past: "de part et d'autre de zéro : mixte" }),
    "U43-341": deuxFocales("La bague déplace les deux focales ensemble : une seule peut arriver sur la rétine.", "la bague déplace les deux ensemble :|l'écart de 2,00 δ reste"),
  });

  // ----- Skiascopie, frontofocomètre, aberrations, monoculaire -----
  mettre({
    "U43-036": neutre(3, 0.5, calc(3, 0.5)),
    "U43-073": regle("Le verre est à +1,25 δ. On retire 2,00 δ pour la distance de 50 cm : l'œil est à −0,75 δ.", [[1.25, "verre +1,25", "bleu"], [-0.75, "œil −0,75", "vert"]], { ecart: [-0.75, 1.25, "50 cm : − 2,00 δ"], past: "1,25 − 2,00 = −0,75 δ" }),
    "U43-074": neutre(1, 1, calc(1, 1)),
    "U43-088": neutre(-2.5, 0.5, "−3,00 + 0,50 = −2,50 ; −2,50 − 2,00 = −4,50 δ", { lun: true, alt: "Lunettes de −3,00 et verre de +0,50 : −2,50 δ en tout. On retire 2,00 δ pour les 50 cm : l'œil est à −4,50 δ." }),
    "U43-089": neutre(2.5, 0.4, "1 ÷ 0,40 m = 2,50 δ : verre de +2,50 δ", { court: true, nomV: "+2,50 δ", alt: "L'œil emmétrope renvoie des rayons parallèles. Le verre de +2,50 δ les fait converger sur l'examinateur, à 40 cm." }),
    "U43-090": cacheHyper("Sans goutte, l'enfant accommode et l'image paraît nette. Avec le cycloplégique, elle se forme derrière la rétine."),
    "U43-278": gouttes("Des gouttes de cycloplégique dans l'œil de l'enfant : son cristallin reste au repos."),
    "U43-122": regle("Verres de +1,50 et +3,00 δ : l'écart est 1,50 δ, avec ou sans la distance de travail.", [[1.5, "+1,50", "bleu"], [3, "+3,00", "rouge"]], { ecart: [1.5, 3, "1,50 δ"], past: "3,00 − 1,50 = 1,50 δ : la distance s'élimine" }),
    "U43-167": mouvement("Le remotum du myope de 3 δ est à 33 cm, entre l'examinateur et l'œil : le reflet va en sens inverse.", "1 m", -1, "remotum à 33 cm", "inverse ; verre : −3,00 + 1,00 = −2,00 δ"),
    "U43-168": croix("Les verres −0,50 et −1,50 donnent −2,50 δ à l'horizontale et −3,50 δ à la verticale.", [[90, "−1,50"], [0, "−0,50"]], [["on retire 2,00 δ :"], ["horizontal : −2,50", "fort bleu"], ["vertical : −3,50", "fort rouge"], ["écart : −1,00", ""]], "−2,50 (−1,00) à 180°", { oeil: true }),
    "U43-169": pupilles3("Avant, une bande rouge se déplace dans la pupille. Au point neutre, toute la pupille s'éclaire d'un coup.", [["avant : il bouge", { b: 14, d: 9 }], ["point neutre", { plein: true }, "vert"]], "toute la pupille s'éclaire, sans mouvement", { plus: (y, R) => fleche(142, y, 178, y) }),
    "U43-170": regle("Le verre est à −1,75 δ. On retire 1,25 δ pour la distance de 80 cm : l'œil est à −3,00 δ.", [[-1.75, "verre −1,75", "bleu", 14], [-3, "œil −3,00", "vert", -14]], { ecart: [-3, -1.75, "80 cm : − 1,25 δ"], past: "−1,75 − 1,25 = −3,00 δ" }),
    "U43-210": neutre(1.5, 1, calc(1.5, 1)),
    "U43-211": mouvement("Le remotum est au-delà de l'examinateur : le reflet va dans le même sens que la bande de lumière.", "1 m", 1, "remotum à plus de 1 m", "hypermétrope, emmétrope,|ou myope de moins de 1 δ").map((v, i) => i === 2 ? 222 : v),
    "U43-212": neutre(-2, 2, calc(-2, 2)),
    "U43-213": neutre(2, 0.5, "1 ÷ 0,50 m = 2,00 δ : verre de +2,00 δ", { court: true, alt: "L'œil emmétrope renvoie des rayons parallèles. Le verre de +2,00 δ les fait converger sur l'examinateur, à 50 cm." }),
    "U43-246": neutre(4, 0.4, calc(4, 0.4)),
    "U43-247": pupilles3("Le reflet va en sens inverse de la bande de lumière. On ajoute des verres divergents, et toute la pupille s'éclaire.", [["reflet inverse", { b: 16, d: -11 }], ["point neutre", { plein: true }, "vert"]], "on ajoute des verres divergents", { R: 42, plus: (y) => essai(146, y, 24, -1) + fleche(162, y, 188, y) }),
    "U43-248": regle("L'œil est à −2,00 δ. On ajoute 1,00 δ pour la distance de 1 m : le verre est à −1,00 δ.", [[-2, "œil −2,00", "vert", -12], [-1, "verre −1,00", "bleu", 14]], { ecart: [-2, -1, "1 m : + 1,00 δ"], past: "−2,00 + 1,00 = −1,00 δ" }),
    "U43-249": distance("Le skiascope est à 50 cm de l'œil : cette distance vaut 2,00 δ.", "1 ÷ 0,50 = 2,00 δ"),
    "U43-295": balaye("Le méridien vertical est neutralisé par +2,50 δ à 1 m.", 2.5, 1, true, calc(2.5, 1)),
    "U43-296": deuxDistances("Pour le même œil, le verre vaut R + 2 à 50 cm et R + 1 à 1 m."),
    "U43-313": pupilles3("Loin du point neutre, le reflet est étroit et terne. Près, il est large et vif. Au point neutre, il remplit la pupille.", [["loin", { b: 13, d: 5, w: 5, pale: true }], ["plus près", { b: 10, d: 5, w: 22 }], ["point neutre", { plein: true }, "vert"]], "étroit et terne : le point neutre est encore loin"),
    "U43-314": neutre(-0.5, 0.5, calc(-0.5, 0.5)),
    "U43-360": distance("Le skiascope est à 50 cm de l'œil de l'enfant : cette distance vaut 2,00 δ.", "1 ÷ 0,50 = 2,00 δ"),
    "U43-361": balaye("Le méridien horizontal est neutralisé par +3,50 δ à 50 cm.", 3.5, 0.5, false, calc(3.5, 0.5)),
    "U43-362": balaye("Le méridien vertical est neutralisé par +5,50 δ à 50 cm.", 5.5, 0.5, true, calc(5.5, 0.5)),
    "U43-363": regle("Entre +1,50 et +3,50 δ, l'écart est 2,00 δ.", [[1.5, "+1,50", "bleu"], [3.5, "+3,50", "rouge"]], { ecart: [1.5, 3.5, "2,00 δ"], past: "3,50 − 1,50 = 2,00 δ" }),
    "U43-364": regle("Les deux méridiens sont du côté hypermétrope, à +1,50 et +3,50 δ.", [[1.5, "+1,50", "bleu"], [3.5, "+3,50", "rouge"]], { past: "les deux du côté + : hypermétropique composé" }),

    "U43-038": troisCouleurs("Chaque couleur a son foyer : on mesure toujours celui de la raie verte."),
    "U43-039": prentice(4, 5, "2 ÷ 4,00 = 0,5 cm = 5 mm"),
    "U43-075": prentice(-5, 4, "0,4 cm × 5,00 δ = 2 Δ"),
    "U43-091": decale("Verre convergent à l'horizontale, à 6 mm du centre optique : la mire se décale de 0,6 Δ vers le centre optique, du côté de la base.", 1, 6, false, "0,6 cm × 1,00 δ = 0,6 Δ", "à l'horizontale : +1,00 δ"),
    "U43-092": frontale("La puissance frontale image se mesure depuis la face arrière du verre jusqu'au foyer.", "on mesure depuis la face arrière"),
    "U43-123": deuxMires("La mire est nette dans une direction à +2,50 δ, dans l'autre à +1,00 δ.", "+2,50 δ", "+1,00 δ", "1,00 − 2,50 = −1,50 : +2,50 (−1,50)"),
    "U43-128": deuxPrismes("Prisme horizontal 2 Δ, prisme vertical 0,6 Δ : le résultant est la diagonale, 2,1 Δ.", 2, 0.6, Math.sqrt(4.36), "√(2² + 0,6²) = 2,1 Δ"),
    "U43-171": base("Verre convergent, centre optique côté temporal : au point de mesure, le côté épais est vers le centre optique, donc temporal.", 3, 5, "temporal", "0,5 × 3,00 = 1,5 Δ, base temporale"),
    "U43-172": base("Verre divergent, centre optique côté temporal : au point de mesure, le côté épais est à l'opposé, donc nasal.", -4, 3, "temporal", "0,3 × 4,00 = 1,2 Δ, base nasale"),
    "U43-173": prentice(2.5, 4, "1,0 ÷ 2,50 = 0,4 cm = 4 mm"),
    "U43-214": reglageOculaire("Oculaire mal réglé : la mire est floue. On tourne sa bague : elle devient nette."),
    "U43-215": decale("Verre divergent, 6 mm au-dessus du centre optique : la mire se décale de 1,8 Δ vers le haut, à l'opposé du centre optique, du côté de la base.", -3, 6, true, "0,6 cm × 3,00 δ = 1,8 Δ"),
    "U43-216": croix("Le méridien 90 degrés garde la sphère, +2,00 δ. Le méridien 0 degré reçoit +0,50 δ.", [[90, "+2,00"], [0, "+0,50"]], [["axe à 90° :", ""], ["la sphère, +2,00", "fort rouge"], ["à 90° de l'axe :", ""], ["+2,00 + (−1,50)", "fort bleu"]], "+2,00 δ et +0,50 δ"),
    "U43-250": decale("Verre convergent, à 2 mm du centre optique : la mire se décale de 1,2 Δ vers le centre optique, du côté de la base.", 6, 2, false, "0,2 cm × 6,00 δ = 1,2 Δ"),
    "U43-251": prentice(-4, 5, "2,0 ÷ 4,00 = 0,5 cm = 5 mm"),
    "U43-252": appui("Le verre est posé par sa face arrière, creuse, sur l'appui de l'appareil.", "face arrière : puissance frontale image"),
    "U43-253": deuxMires("Première position : une seule direction de la mire est nette. Deuxième position : l'autre.", "1re position", "2e position", "deux méridiens, deux puissances"),
    "U43-277": prisme1m("Un prisme de 2 Δ dévie le rayon de 2 cm à 1 m."),
    "U43-297": deuxPrismes("Prisme horizontal 1,5 Δ, prisme vertical 1,0 Δ : le résultant est la diagonale, 1,8 Δ.", 1.5, 1, Math.sqrt(3.25), "√(1,5² + 1,0²) = 1,8 Δ"),
    "U43-298": centrer("Loin du centre optique la mire est décentrée. Au centre optique elle est au milieu du réticule."),
    "U43-315": decale("Verre convergent, à 3 mm du centre optique : la mire se décale de 2,4 Δ vers le centre optique, du côté de la base.", 8, 3, false, "0,3 cm × 8,00 δ = 2,4 Δ"),
    "U43-316": base("Verre divergent, centre optique côté nasal : au point de mesure, le côté épais est à l'opposé, donc temporal.", -2, 4, "nasal", "0,4 × 2,00 = 0,8 Δ, base temporale"),
    "U43-356": croix("Le méridien 90 degrés garde la sphère, +4,00 δ. Le méridien 0 degré reçoit +2,50 δ.", [[90, "+4,00"], [0, "+2,50"]], [["axe à 90° :", ""], ["la sphère, +4,00", "fort rouge"], ["à 90° de l'axe :", ""], ["+4,00 + (−1,50)", "fort bleu"]], "+4,00 δ et +2,50 δ"),
    "U43-357": decale("Verre convergent, à 5 mm du centre optique : la mire se décale de 1,25 Δ vers le centre optique, du côté de la base.", 2.5, 5, false, "0,5 cm × 2,50 δ = 1,25 Δ", "à l'horizontale : +2,50 δ"),
    "U43-358": base("Verre convergent, centre optique côté temporal : au point de mesure, le côté épais est vers le centre optique, donc temporal.", 2.5, 5, "temporal", "le côté épais est temporal : base temporale"),
    "U43-359": prentice(2.5, 4, "1,00 ÷ 2,50 = 0,4 cm = 4,0 mm", { nom: "à l'horizontale : +2,50 δ" }),
    "U43-372": fronto("Le frontofocomètre : le verre des lunettes est posé par sa face arrière contre l'appui-verre.", "face arrière contre l'appui-verre"),
    "U43-373": surMonture("Le centre optique est à 4 mm de la pupille : le prisme ressenti est de 1,2 Δ."),

    "U43-040": doubletSeul("Une lentille convergente en crown collée à une divergente en flint : le bleu et le rouge ont le même foyer."),
    "U43-041": concave("Miroir sphérique : les rayons du bord coupent l'axe plus près du miroir que ceux du centre.", { R: 96, hs: [13, 46], bord: true, q: 9, H: 166, plus: (y, C, F, xs) => { const b = C + 48 / Math.sqrt(1 - (46 / 96) ** 2); return trait(b, y + 5, b + 12, 116, "bleu") + trait(F, y + 5, F - 12, 116, "rouge") + g(b + 16, 129, "bord", "middle", "bleu") + g(F - 20, 129, "centre", "middle", "rouge") + past(140, "le bord converge plus près du miroir"); } }),
    "U43-093": comaTrace("Un faisceau incliné traverse la lentille : l'image du point est une tache en forme de comète."),
    "U43-094": prix94("Diaphragme ouvert : grosse tache. Plus fermé : petite tache. Très fermé : peu de lumière, et la diffraction étale la tache."),
    "U43-095": grille("La grille droite devient bombée vers l'extérieur : distorsion en barillet."),
    "U43-125": prismeMiroir("Le verre sépare les couleurs, le miroir les renvoie toutes de la même façon.", "la réflexion ne dépend pas de la couleur"),
    "U43-162": spherique("Le diaphragme arrête les rayons du bord : il ne reste que ceux du centre, qui convergent au même point.", "sphérique : on arrête les rayons du bord", { d: true }),
    "U43-163": bleuRouge("Le bleu, plus dévié par le verre, converge plus près de la lentille que le rouge.", 150, 190, "bleu", "rouge", "indice plus grand pour le bleu : plus près"),
    "U43-165": concave("Miroir parabolique : tous les rayons parallèles à l'axe passent par le même foyer.", { R: 200, para: true, hs: [16, 48], H: 162, plus: (y, C, F) => trait(F, y + 5, F, 116, "rouge") + g(F, 129, "F'", "middle", "rouge") + past(136, "parabole : tous les rayons au même foyer") }),
    "U43-166": champCourbe("L'image nette d'un mur plat est sur une surface courbe : au bord du capteur plat, elle est floue."),
    "U43-262": spherique("Les rayons du bord convergent plus près de la lentille que ceux du centre.", "le bord trop dévié : aberration sphérique"),
    "U43-263": frangeSeule("Chaque couleur a son foyer : l'image a des bords rouges et bleus."),
    "U43-264": avantDoublet("Lentille simple : le bleu et le rouge ont deux foyers. Doublet crown et flint : un seul foyer."),
    "U43-265": briques("Un mur de briques photographié : les lignes sont bombées vers l'extérieur, mais restent nettes."),
    "U43-266": comaCiel("Les étoiles au bord du champ deviennent de petites comètes, la queue vers l'extérieur."),
    "U43-267": abbe("Le prisme écarte un peu le bleu du rouge : c'est la dispersion, 0,009, au dénominateur."),

    "U43-328": franges("Avec une lentille simple la lettre a des bords colorés, avec le doublet elle est nette.", "crown seul", "crown + flint", "le flint supprime les bords colorés"),
    "U43-334": porro("Sans les prismes, l'oiseau est vu à l'envers. Avec les prismes de Porro, il est droit."),
    "U43-335": pointer("Quand l'oiseau se rapproche, A₁ s'éloigne de l'objectif et l'oculaire doit reculer d'autant.", null, "A₁ s'éloigne : l'oculaire aussi, d'autant"),
    "U43-336": pointer("Pour un oiseau à 5,2 m, A₁ est à 208 mm de l'objectif : l'oculaire passe de 225 à 233 mm.", ["200 + 25 = 225 mm", "208 + 25 = 233 mm"], "233 − 225 = 8 mm de plus"),
    "U43-340": avecVerres("Avec ses lunettes, les rayons venus de l'infini semblent partir du remotum : l'œil voit net sans accommoder.", "avec ses lunettes : comme un emmétrope"),
    "U43-342": oeilleton("Avec des lunettes, l'œil reste trop loin si l'œilleton est déplié. Œilleton rabattu, il atteint le cercle oculaire à 28 mm."),
    "U43-349": mono("Le faisceau venu de l'infini est limité par la monture de l'objectif, puis passe largement dans les deux autres diaphragmes.", "pupille", "l'objectif limite le faisceau : c'est la pupille"),
    "U43-350": mono("Vu du centre de l'objectif, le diaphragme de champ est sous un angle plus petit que la monture de l'oculaire.", "lucarne", "le plus petit angle : le diaphragme de champ"),
    "U43-351": mono("Un faisceau qui converge dans l'ouverture passe en entier ; un faisceau qui converge à côté est arrêté en entier.", "contour", "tout ou rien : les trois champs sont égaux"),
    "U43-352": paysage("Le même angle des deux côtés de l'objectif : 7 mm à 200 mm correspondent à 35 m à 1 000 m, soit 70 m en tout."),
  });

  // =====================================================================
  // Ces questions avaient une image à part (img/schemas/U43) : redessinées avec les objets le 23 déc. 2026
  // =====================================================================
  // Microscope : A₁ entre les deux montures, chacune vue sous son angle (hauteurs agrandies)
  const deuxMontures = () => { const y = 54, X = v => 26 + v * 1.76, a = X(120), k = 4; return axe(8, 312, y) + faisceau([[a, y], [X(0), y - 4 * k]], [[a, y], [X(0), y + 4 * k]], "rouge") + faisceau([[a, y], [X(145), y - 10 * k]], [[a, y], [X(145), y + 10 * k]], "bleu") + monte(X(0), y, 4 * k) + monte(X(145), y, 10 * k) + halo(a, y, 4) + point(a, y) + g(a - 6, y - 12, "A₁") + g(8, 22, "objectif", "start") + g(a - 26, 14, "oculaire", "end") + ligne(a - 24, 10, X(145) - 12, 14, "faible", 1.2) + O.cote(X(0), a, 112, "120 mm") + O.cote(a, X(145), 112, "25") + g((X(0) + a) / 2, 134, "4 ÷ 120 ≈ 0,03", "middle", "rouge") + g(X(145) + 14, 134, "10 ÷ 25 = 0,40", "end", "bleu") + past(143, "le plus petit angle : l'objectif est la pupille"); };
  // Ce qu'on voit dans l'instrument : pleine lumière, contour, bord du champ total
  const contour = () => { const x = 82, y = 60, a = 26, b = 47; return vue(x, y, 56, a, b) + rond(x, y, a, "none", 'class="so-l so-l-vert" stroke-width="2.6"').replace('fill="none" class', 'class') + rond(x, y, b, "none", 'class="so-l so-l-bleu" stroke-width="2.6"').replace('fill="none" class', 'class') + fleche(x + a + 1, y, x + b - 1, y, "rouge", 3.4) + fleche(x + b - 1, y, x + a + 1, y, "rouge", 3.4)
    + ligne(x + 12, y - 16, 156, 26, "vert", 1.4) + g(161, 30, "pleine lumière", "start", "vert") + ligne(x + b + 1, y, 156, y, "rouge", 1.4) + g(161, y + 4, "champ de contour", "start", "rouge") + ligne(x + 36, y + 31, 156, 92, "bleu", 1.4) + g(161, 96, "bord du champ total", "start", "bleu") + past(128, "contour : l'éclairement baisse jusqu'à 0"); };

  // Les champs dans le plan x = 0 : diaphragme D₁ (rayon r) à 120 mm, D₂ (rayon 50 mm) à 300 mm. Le rôle de pupille va à celui
  // qu'on voit du centre sous le plus petit angle. Tout est recalculé quand r change ; les hauteurs sont agrandies.
  const DF = 120, DG = 300, RG = 50, KV = 0.7, XD = v => 46 + v * 0.5, YD = v => 84 - v * KV;
  function lesChamps(r) { const second = r / DF > RG / DG, [xP, rP, xL, rL] = second ? [DG, RG, DF, r] : [DF, r, DG, RG], u = xL / xP, k = Math.abs(1 - u); return { second, pl: Math.max(0, (rL - rP * u) / k), moy: rL / k, tot: (rL + rP * u) / k }; }
  function champsVivants({ v = 35 } = {}) {
    const { second, pl, tot } = lesChamps(v), y = YD(0), x0 = XD(0), xf = 266, kf = 0.44, nul = pl < 0.5, bout = second ? [DG, RG] : [DG, RG];
    let s = axe(x0 - 10, 210, y);
    // le faisceau du bord de la pleine lumière remplit la pupille ; le dernier rayon du champ total ne fait que la frôler
    const xP = second ? DG : DF, rP = second ? RG : v, droite = (h, b) => [[x0, YD(h)], [XD(xP), YD(b)]];
    s += faisceau(droite(pl, rP), droite(pl, -rP), nul ? "" : "vert") + (YD(tot) > 2 ? rayon(droite(tot, -rP), "bleu") : "");
    s += `<rect x="${x0 - 2.5}" y="8" width="5" height="152" rx="2" fill="#fff" stroke="#7d8698" stroke-width="1.4"/>` + diaph(XD(DF), y, v * KV, 72) + diaph(XD(DG), y, RG * KV, 72) + point(x0, YD(pl), "vert") + (YD(tot) > 2 ? point(x0, YD(tot), "bleu") : "");
    s += vue(xf, 66, 50, pl * kf, tot * kf) + (nul ? "" : `<circle cx="${xf}" cy="66" r="${n(pl * kf)}" class="so-l so-l-vert" stroke-width="2.6"/>`) + `<circle cx="${xf}" cy="66" r="${n(tot * kf)}" class="so-l so-l-bleu" stroke-width="2.6"/>` + g(xf, 134, "pleine lumière", "middle", "vert") + g(xf, 151, "champ total", "middle", "bleu");
    s += g(XD(DF), 174, second ? "lucarne" : "pupille") + g(XD(DG), 174, second ? "pupille" : "lucarne") + d2(24, 174, "plan");
    return s + past(182, "pleine lumière : " + (nul ? "0" : nb(pl)) + " mm|champ total : " + nb(tot) + " mm");
  }
  const gesteChamps = {
    depart: 35, min: 9, max: 50, pas: 1, nom: "Rayon du premier diaphragme", aide: "Fais glisser le bord du premier diaphragme", sens: "v",
    lire: (x, y) => (84 - y) / KV, poignee: v => [XD(DF), YD(v)], valeur: v => "rayon " + nb(v) + " mm",
    defis: [
      { texte: "règle le champ de pleine lumière à 40 mm", cible: 44, ok: v => Math.abs(lesChamps(v).pl - 40) < 2, bravo: "À 44 mm de rayon, la lucarne laisse passer tous les faisceaux jusqu'à 40 mm du centre." },
      { texte: "fais disparaître la pleine lumière", cible: 20, ok: v => lesChamps(v).pl < 1, bravo: "À 20 mm, les deux diaphragmes sont vus sous le même angle : aucun point ne remplit plus la pupille." },
      { texte: "fais du premier diaphragme la pupille", cible: 14, ok: v => !lesChamps(v).second && v < 18.5, bravo: "Vu du centre, il est maintenant sous le plus petit angle : c'est lui la pupille." }
    ]
  };
  // Une fausse réponse sur le réglage de l'oculaire : la marque est posée à l'échelle du dessin
  const reglageMyope = f => oculaire(-4, 25, { nom: "myope −4,00 δ", faux: f });

  mettre({
    "U43-006": micro("La préparation est un peu plus loin que le foyer objet F de l'objectif. L'image A₁ est réelle, agrandie, au foyer objet de l'oculaire : la lumière sort parallèle.", [[0, 40, "objectif", 8], [145, 25, "oculaire", 8]], -60, [[-60, "préparation", 8, 38], [120, "A₁", -8]], undefined, { oeil: 172, a: 214, plus: (X, y) => point(X(-40), y, "rouge") + g(X(-40), y + 18, "F", "middle", "rouge"), past: "un peu plus loin que F : image réelle, agrandie" }),
    "U43-042": micro("L'image A₁B₁ se forme à 120 mm après l'objectif, réelle et renversée.", [[0, 20, "objectif", 12], [145, 25, "oculaire", 6]], -24, [[-24, "AB", -8], [120, "A₁", -8]], [[[0, 120, "OA₁ = +120 mm", "", "rouge"]]], { oeil: 172, a: 226, past: "1/20 − 1/24 = 1/120" }),
    "U43-015": Object.assign([reglageMyope()[0], (e = {}) => reglageMyope({ 0: 0.25, 2: 4, 3: 25 }[e.faux])[1](), reglageMyope()[2]], { erreurs: { 0: ["0,25 mm", "x' = −625 / 0,25 = −2 500 mm : réglage pour −0,40 δ. Vérifie l'unité : x = 625 / 250 = 2,5 mm."], 2: ["4 mm", "x' = −625 / 4 ≈ −156 mm : réglage pour −6,40 δ. 4 est la valeur de l'amétropie, pas un déplacement."], 3: ["25 mm", "A₁ serait sur l'oculaire : plus d'image du tout. Utilise x·x' = −f'², avec x' = −250 mm."] } }),
    "U43-016": angles("Trois diaphragmes vus du centre du plan des champs : celui du milieu est vu sous le plus petit angle, c'est la pupille.", [[60, 14, "D₁"], [140, 9, "D₂"], [200, 20, "D₃"]], "vu sous le plus petit angle : la pupille est D₂"),
    "U43-017": Object.assign(["Du bord de la pleine lumière, le faisceau remplit encore toute la pupille. Du bord du champ total, un seul rayon passe. À droite, ce que l'œil voit.", champsVivants, 226], { 3: gesteChamps }),
    "U43-018": ["Vu dans l'instrument : au centre la pleine lumière, autour le champ de contour qui s'assombrit, jusqu'au bord du champ total.", contour, 154],
    "U43-024": liaison("Le tube tourne sur lui-même et coulisse sur le même axe, sans lien entre les deux : pivot glissant.", S.tirage, "X", "X", "mouvements indépendants :|pivot glissant d'axe X", { H: 118 }),
    "U43-037": mouvement("Le remotum est entre l'examinateur et l'œil, à moins de 50 cm : le reflet va en sens inverse.", "50 cm", -1, "remotum à moins de 50 cm", "sens inverse : myopie de plus de 1 ÷ 0,5 = 2 δ"),
    "U43-044": ["Depuis A₁, la monture de l'objectif est vue sous un angle bien plus petit que celle de l'oculaire : c'est la pupille.", deuxMontures, 169],
    "U43-157": une(40, -60, [[[-60, 0, "60 mm"], [0, 120, "OA' = +120 mm", "", "rouge"]]], { plus: (X, y) => [-60, -40, -20, 20, 40, 60, 80, 100, 120].map(v => ligne(X(v), y - 4, X(v), y + 4, "faible", 1.6)).join(""), past: "un trait tous les 20 mm : A' est au 6e trait" }),
    "U43-160": centreC("L'objet est au centre de courbure C : les rayons réfléchis se recoupent sous l'axe, l'image est en C, renversée, de même taille.", "R")
  });
  // Les images des énoncés, sans la réponse (creerSchemaEnonce, schemas-questions.js)
  D["U43-157"].enonce = une(40, -60, [[[-60, 0, "60 mm"]]], { noms: [], plus: (X, y, amp, Y) => [-60, -40, -20, 20, 40, 60, 80, 100, 120].map(v => ligne(X(v), y - 4, X(v), y + 4, "faible", 1.6)).join("") + [40, 80, 120].map(v => g(X(v), y - 10, v)).join("") + g(X(0) - 9, y + 15, "O", "end") + g(X(-60) - 6, y + 15, "A", "end") + g(X(-60) - 6, Y(1) + 4, "B", "end") + g(X(120) + 8, y + 16, "A'", "start") + g(X(120), Y(-2) + 15, "B'") });
  D["U43-157"].enonce[0] = "Lentille convergente de focale 40 mm, objet AB à 60 mm avant la lentille. Deux rayons issus de B se croisent en B', sous l'axe, après la lentille. Un trait tous les 20 mm à partir de O ; 40, 80 et 120 sont écrits.";
  D["U43-160"].enonce = centreC("Miroir concave de sommet S, de foyer F et de centre de courbure C. L'objet AB est en C. Les rayons issus de B se réfléchissent et se recoupent en B', sous l'axe.", "", 1);
  (window.SCHEMAS_QUESTIONS = window.SCHEMAS_QUESTIONS || {}).U43 = D;
})();
