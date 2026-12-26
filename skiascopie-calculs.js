// =====================================================================
// SKIASCOPIE : les calculs seuls, sans affichage (skiascopie.html).
// 1. Skia   : l'optique du skiascope (écart au point neutre, lueur dans la pupille, accommodation)
// 2. Examen : les patients, les conseils, la notation
// 3. Cas    : les cas créés par un élève ou un prof, l'analyse des réponses
// 4. Lien   : un cas ou une réponse écrit tout entier dans une adresse
// Tests (dossier notes/maquettes/skiascopie, privé) : tester-optique.js, tester-lueur.js, tester-examen.js, tester-cas.js, tester-lien.js
// =====================================================================

// ---------------- 1. L'optique ----------------
// Optique du skiascope (calculs seuls). Millimètres dans le plan de la pupille, dioptries.
// x vers la droite, y vers le haut, vu par l'examinateur : 0° à droite, sens inverse des aiguilles (TABO).
// Un œil ou un verre { s, c, a } : sphère, cylindre, axe. Dans le méridien m, sa puissance vaut s + c·sin²(m − a).
// Tout se lit dans la matrice E = œil + 1/d − verre (2 × 2, symétrique) : point neutre quand E = 0.
// Faisceau divergent : la lumière semble venir d'un trait placé 1 m derrière le miroir plan.
const Skia = {
  A: 3.4, // rayon de la pupille, dans le noir
  W: { 50: 2, 67: 1.5 },
  w(d) {
    return Skia.W[d] || 100 / d;
  }, // 1/d ; 50 et 67 cm arrondis comme au cabinet, les autres distances calculées
  BANDE: 2.7, // demi-largeur de la bande de lumière sur l'œil
  matrice(o) {
    const t = o.a * Math.PI / 180, x = -Math.sin(t), y = Math.cos(t);
    return [o.s + o.c * x * x, o.c * x * y, o.s + o.c * y * y];
  },
  ecart(oeil, verre, d) {
    const m = Skia.matrice(oeil), v = Skia.matrice(verre), w = Skia.w(d);
    return [m[0] - v[0] + w, m[1] - v[1], m[2] - v[2] + w];
  },
  // Les deux méridiens principaux de E : valeurs l1 >= l2, et direction a1 de l1.
  propres([p, q, r]) {
    const m = (p + r) / 2, h = Math.hypot((p - r) / 2, q), t = h < 1e-9 ? 0 : Math.atan2(2 * q, p - r) / 2;
    return { l1: m + h, l2: m - h, x: Math.cos(t), y: Math.sin(t) };
  },
  // Fente tournée de b degrés (90 = verticale) : on balaie perpendiculairement à la fente.
  sens(b) {
    const t = b * Math.PI / 180;
    return [Math.sin(t), -Math.cos(t)];
  },
  // Ce qu'on voit avec cette fente. e > 0 : même sens, e < 0 : sens inverse. travers : degrés entre le reflet et la fente.
  lire(E, b) {
    const [x, y] = Skia.sens(b), u = E[0] * x + E[1] * y, v = E[1] * x + E[2] * y, n = Math.hypot(u, v), e = u * x + v * y;
    let t = n < 1e-9 ? 0 : (Math.atan2(v, u) - Math.atan2(y, x)) * 180 / Math.PI;
    t = ((t + 90) % 180 + 180) % 180 - 90;
    return { e, n, travers: t };
  },
  gain(d) {
    const D = 1 / Skia.w(d);
    return Skia.w(d) - 1 / (D + 1);
  },
  eclat(E) {
    const e = Math.sqrt((E[0] * E[0] + 2 * E[1] * E[1] + E[2] * E[2]) / 2);
    return Math.max(0.3, 1 - 0.12 * e) * (e > 6.5 ? Math.exp((6.5 - e) / 1.5) : 1);
  }, // plus terne loin du point neutre, puis plus rien
  CISEAUX: 0.36, // cornée irrégulière : la puissance change d'un bord à l'autre de la pupille,
  VE: 0.24, // et plus vite d'un côté que de l'autre, ce qui ouvre les deux bandes en V
  // Prépare le calcul pour une position (px, py) de la lumière ; rend une fonction : lumière (0 à 1) vue au point (x, y) de la pupille.
  // o.A : rayon de la pupille. o.ciseaux : angle de l'irrégularité en degrés, ou rien.
  reflet(E, d, type, b, px, py, o = {}) {
    const A = o.A || Skia.A,
      irr = o.ciseaux == null ? 0 : Skia.CISEAUX,
      [jx, jy] = irr ? [Math.cos(o.ciseaux * Math.PI / 180), Math.sin(o.ciseaux * Math.PI / 180)] : [0, 0];
    const g = Skia.gain(d), A2 = Skia.A * Skia.A, bord = 0.12, force = Skia.eclat(E); // bord : le bord de la pupille est un peu plus myope que le centre
    const doux = (t, haut, bas) => {
      const k = Math.min(1, Math.max(0, (bas - t) / (bas - haut)));
      return k * k * (3 - 2 * k);
    };
    const bornes = (l, s) => {
      const f = Math.abs(l) * 1.5 * A / Skia.A, h = Math.abs(f - s);
      return [h, Math.max(f + s, h + 0.5)];
    };
    if (type === "tache") {
      const p = Skia.propres(E), s = 2, [h1, b1] = bornes(p.l1 - g, s), [h2, b2] = bornes(p.l2 - g, s);
      const entre = 1 - doux(A + 3.6 - Math.hypot(px, py), 0, 2);
      return (x, y) => {
        const r2 = x * x + y * y,
          m = bord * r2 / A2,
          j = x * jx + y * jy,
          wj = 3 * irr * j * j * (1 + Skia.VE * (y * jx - x * jy)),
          wt = irr * Skia.VE * j * j * j,
          u = E[0] * x + E[1] * y - m * x - g * px + wj * jx - wt * jy,
          v = E[1] * x + E[2] * y - m * y - g * py + wj * jy + wt * jx;
        const i = (u * p.x + v * p.y) / b1,
          l = (v * p.x - u * p.y) / b2,
          q = Math.hypot(i, l),
          r = q < 1e-9 ? 0 : (h1 / b1 * i * i + h2 / b2 * l * l) / (q * q);
        return doux(q, r, 1) * force * entre;
      };
    }
    const [nx, ny] = Skia.sens(b), pn = px * nx + py * ny, u = E[0] * nx + E[1] * ny, v = E[1] * nx + E[2] * ny;
    const [haut, bas] = bornes(Math.hypot(u - g * nx, v - g * ny), 1.2), entre = 1 - doux(A + Skia.BANDE - Math.abs(pn), 0, 2);
    const jn = jx * nx + jy * ny, tn = jx * ny - jy * nx;
    return (x, y) => {
      const j = x * jx + y * jy;
      return doux(
        Math.abs(
          u * x + v * y - bord * (x * x + y * y) / A2 * (x * nx + y * ny) - g * pn +
            irr * j * j * (3 * jn * (1 + Skia.VE * (y * jx - x * jy)) + Skia.VE * j * tn),
        ),
        haut,
        bas,
      ) * force * entre;
    };
  },
  // ---------- Le même reflet en vraie lumière, pour l'image : rouge, vert, bleu, sans limite de clarté ----------
  // Place, largeur et sens suivent les lois de « reflet ». En plus : la bande éclairée sur la rétine est bombée (corde d'un disque), adoucie
  // par le filament puis par le trou du skiascope ; l'œil n'a pas la même puissance pour chaque couleur ; le fond de l'œil diffuse une lueur rouge.
  CHROMA: [0.07, 0, -0.07], // dioptries en plus ou en moins pour le rouge, le vert, le bleu (équilibré : au point neutre, aucun côté ne paraît plus clair)
  TEINTE: [1, 0.24, 0.10], // ce que la rétine renvoie de chaque couleur
  LUEUR: [1, 0.15, 0.06], // la lumière qui a voyagé dans la choroïde : bien plus rouge
  MYOPE: 0.08, // le bord de la pupille est un peu plus myope que le centre (0,2 à 1,5 en vrai ; plus fort, le point neutre se lit comme un sens inverse)
  FORCE: 4.6, // clarté au point neutre, par rapport à un papier blanc bien éclairé
  corde(t) {
    return t <= -1 ? 0 : t >= 1 ? 1 : (t * Math.sqrt(1 - t * t) + Math.asin(t)) / Math.PI + .5;
  },
  // Demi-profil, du centre (1) vers le bord (0). f : demi-largeur à mi-hauteur, s : filament, w : flou du trou (mrad).
  profil(f, s, w) {
    const n = 96,
      c = Math.max(.05, 1.155 * f),
      R = c + s + 2.4 * w,
      h = R / n,
      m0 = Math.max(1, Math.ceil(2.4 * w / h)),
      net = new Float32Array(n + m0 + 1),
      G = new Float32Array(m0 + 1),
      v = new Float32Array(n + 2);
    for (let i = 0; i <= n + m0; i++) net[i] = Skia.corde((i * h + s) / c) - Skia.corde((i * h - s) / c);
    for (let j = 0; j <= m0; j++) G[j] = Math.exp(-((j * h / (1.22 * w)) ** 2) / 2); // flou continu : avec quelques points seulement, le bord faisait des marches
    for (let i = 0; i <= n; i++) {
      let q = G[0] * net[i];
      for (let j = 1; j <= m0; j++) q += G[j] * (net[i + j] + net[Math.abs(i - j)]);
      v[i] = q;
    }
    const m = v[0];
    for (let i = 0; i <= n; i++) v[i] = Math.pow(v[i] / m, 2.2); // 2,2 : à l'écran, le bord visible tombe alors là où « reflet » le place
    const q = n / R;
    return (t) => {
      const a = Math.abs(t) * q;
      if (a >= n) return 0;
      const i = a | 0;
      return v[i] + (v[i + 1] - v[i]) * (a - i);
    };
  },
  // Rend une fonction (x, y, T, i) qui écrit rouge, vert, bleu dans T à partir de la case i.
  lueur(E, d, type, b, px, py, o = {}) {
    const A = o.A || Skia.A,
      irr = o.ciseaux == null ? 0 : Skia.CISEAUX,
      [jx, jy] = irr ? [Math.cos(o.ciseaux * Math.PI / 180), Math.sin(o.ciseaux * Math.PI / 180)] : [0, 0];
    const g = Skia.gain(d),
      A2 = Skia.A * Skia.A,
      ech = 1.5 * A / Skia.A,
      w = .42 * Skia.w(d),
      clair = Skia.eclat(E),
      D = Skia.CHROMA,
      fond = o.fond || [1, 1, 1];
    const doux = (t, haut, bas) => {
      const k = Math.min(1, Math.max(0, (bas - t) / (bas - haut)));
      return k * k * (3 - 2 * k);
    };
    const entre = 1 -
      doux(A + (type === "tache" ? 3.6 : Skia.BANDE) - (type === "tache" ? Math.hypot(px, py) : Math.abs(px * Skia.sens(b)[0] + py * Skia.sens(b)[1])), 0, 2);
    const force = Skia.FORCE * Math.pow(clair, 2.3) * entre,
      reste = .27 * entre * (.04 + .96 * Math.min(1, clair / .45)),
      K = [0, 1, 2].map((c) => Skia.TEINTE[c] * fond[c] * force),
      Q = [0, 1, 2].map((c) => Skia.LUEUR[c] * fond[c] * reste);
    if (type === "tache") {
      const p = Skia.propres(E),
        s = 2,
        B = D.map((q) =>
          [p.l1 + q - g, p.l2 + q - g].map((l) => {
            const f = Math.abs(l) * ech, h = Math.abs(f - s);
            return [h, Math.max(f + s, h + .5) + w];
          })
        );
      return (x, y, T, k) => {
        const r2 = x * x + y * y,
          m = Skia.MYOPE * r2 / A2,
          j = x * jx + y * jy,
          wj = 3 * irr * j * j * (1 + Skia.VE * (y * jx - x * jy)),
          wt = irr * Skia.VE * j * j * j,
          u = E[0] * x + E[1] * y - m * x - g * px + wj * jx - wt * jy,
          v = E[1] * x + E[2] * y - m * y - g * py + wj * jy + wt * jx;
        const i0 = u * p.x + v * p.y, l0 = v * p.x - u * p.y, xi = x * p.x + y * p.y, xl = y * p.x - x * p.y, h = Math.exp(-Math.hypot(u, v) / 7);
        for (let c = 0; c < 3; c++) {
          const [[h1, b1], [h2, b2]] = B[c],
            i = (i0 + D[c] * xi) / b1,
            l = (l0 + D[c] * xl) / b2,
            q = Math.hypot(i, l),
            r = q < 1e-9 ? 0 : (h1 / b1 * i * i + h2 / b2 * l * l) / (q * q);
          T[k + c] = K[c] * doux(q, r * .4, 1.04) + Q[c] * (.4 + .6 * h);
        }
      };
    }
    const [nx, ny] = Skia.sens(b), pn = px * nx + py * ny, u = E[0] * nx + E[1] * ny, v = E[1] * nx + E[2] * ny, jn = jx * nx + jy * ny, tn = jx * ny - jy * nx;
    const R = D.map((q) => Skia.profil(Math.hypot(u + (q - g) * nx, v + (q - g) * ny) * ech, 1.2, w));
    return (x, y, T, k) => {
      const j = x * jx + y * jy,
        m = x * nx + y * ny,
        a = u * x + v * y - Skia.MYOPE * (x * x + y * y) / A2 * m - g * pn + irr * j * j * (3 * jn * (1 + Skia.VE * (y * jx - x * jy)) + Skia.VE * j * tn),
        h = .4 + .6 * Math.exp(-Math.abs(a) / 7);
      T[k] = K[0] * R[0](a + D[0] * m) + Q[0] * h;
      T[k + 1] = K[1] * R[1](a + D[1] * m) + Q[1] * h;
      T[k + 2] = K[2] * R[2](a + D[2] * m) + Q[2] * h;
    };
  },
  RAYONS: { 3: 1.5, 5: 2.5, 7: 3.4 }, // diamètre de la pupille en mm : rayon dessiné
  // Ce qu'un cristallin trouble laisse passer (0 à 1) au point (x, y) : tache au milieu, ou rayons qui partent du bord.
  RAIES: [[24, .34, 2.3], [77, .3, 1.9], [92, .26, 2.6], [158, .4, 2.2], [203, .46, 1.7], [226, .34, 2.4], [247, .6, 1.15], [274, .4, 2.0], [296, .62, 1.4], [
    322,
    .3,
    2.5,
  ], [338, .44, 1.9]],
  trouble(cas, x, y) {
    const doux = (a, b, t) => {
      const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    if (cas === "centre") { // une plaque aux bords irréguliers et flous
      const X = x + .1,
        Y = y - .05,
        a = Math.atan2(Y, X),
        R = 1 + .12 * Math.sin(2 * a + .5) + .06 * Math.sin(5 * a + 1.9) + .035 * Math.sin(9 * a + .3),
        g = Math.sin(2.9 * x + 1.7 * y + .4) * Math.sin(3.1 * y - 1.3 * x + 2);
      return .9 * (1 - (.92 - .05 * g) * (1 - doux(R - .5, R + .45, Math.hypot(X, Y))));
    }
    if (cas !== "bord") return 1;
    const r = Math.hypot(x, y), a = Math.atan2(y, x);
    let t = 1 - .24 * doux(2.0, 3.5, r); // un léger voile sur tout le bord, puis des coins sombres aux bords irréguliers, les uns nets, les autres flous
    for (const [deg, large, debut] of Skia.RAIES) {
      const e = ((a + .035 * Math.sin(2.3 * r + deg) - deg * Math.PI / 180 + 5 * Math.PI) % (2 * Math.PI)) - Math.PI,
        bord = e < 0 ? 1.9 : 0,
        h = large * (.84 + .22 * Math.sin(3.7 * deg + 2.6 * r) + .11 * Math.sin(6.7 * r + deg + 2 * bord) + .06 * Math.sin(15 * r + 2 * deg + 3.1 * bord)) *
          Math.max(0, r - debut) / (3.4 - debut),
        flou = deg % 3 ? .08 : .17;
      if (h > 0 && Math.abs(e) < 1.2) {
        t *= 1 -
          (.66 + .026 * (deg % 11)) * (.70 + .30 * doux(debut, 3.2, r)) * doux(h + flou, h - flou, r * Math.sin(Math.abs(e))) * doux(debut, debut + .6, r);
      }
    }
    for (const deg of [41, 118, 139, 184, 214, 262, 285, 309, 352]) {
      const e = Math.abs(((a + .05 * Math.sin(1.9 * r + deg) - deg * Math.PI / 180 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (e < 1.2) t *= 1 - .34 * doux(.13, .02, r * Math.sin(e)) * doux(1.9 + .05 * (deg % 9), 3.0, r);
    } // de fines stries entre les coins
    return .92 * t;
  },
  // L'accommodation d'un patient qui ne fixe pas loin, en dioptries, au bout de t millisecondes : elle monte et descend sans arrêt.
  accommode(t) {
    return Math.min(2.25, Math.max(0, 1.1 + .85 * Math.sin(t / 820) + .45 * Math.sin(t / 370 + 1)));
  },
  // Réfraction = verre du point neutre − 1/d, sur la sphère seulement.
  reste(E) {
    const p = Skia.propres(E);
    return Math.max(Math.abs(p.l1), Math.abs(p.l2));
  },
  nature(o) {
    const a = o.s, b = o.s + o.c;
    if (Math.abs(o.c) < .01) return Math.abs(a) < .01 ? "œil emmétrope" : a > 0 ? "œil hypermétrope" : "œil myope";
    const t = Math.abs(a) < .01
      ? "myopique simple"
      : Math.abs(b) < .01
      ? "hypermétropique simple"
      : a < 0
      ? "myopique composé"
      : b > 0
      ? "hypermétropique composé"
      : "mixte";
    const x = o.a % 180;
    return `astigmatisme ${t}, ${x <= 30 || x >= 150 ? "direct" : x >= 60 && x <= 120 ? "inverse" : "oblique"}`;
  },
};

// ---------------- 2. Les patients et la notation ----------------
// L'examen : patients, conseils, notation. Calculs seuls, sans affichage (contrôlés par tester-examen.js).
const Examen = {
  nb: (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2).replace(".", ","),
  formule: (o) => Examen.nb(o.s) + (Math.abs(o.c) > .01 ? `\u00a0(${Examen.nb(o.c)})\u00a0${o.a}°` : ""), // jamais coupée en deux par la fin d'une ligne
  axe: (a) => ((Math.round(a / 5) * 5 - 5) % 180 + 180) % 180 + 5, // de 5° en 5°, entre 5° et 180°
  PREMIERS: [{ s: .5, c: 0, a: 180, cote: "D", peau: 0, iris: "marron", pupille: 7, cas: "" }, {
    s: 1,
    c: -2,
    a: 180,
    cote: "G",
    peau: 1,
    iris: "bleu",
    pupille: 7,
    cas: "",
  }, { s: -1, c: -1.5, a: 30, cote: "D", peau: 2, iris: "ambre", pupille: 7, cas: "" }],
  IRIS: ["marron", "bleu", "vert", "noisette", "gris", "ambre", "brun"], // le violet : seulement au choix
  hasard(avant = -1, r = Math.random) {
    const q = (v) => Math.round(v * 4) / 4, u = r(), t = r(), v = r();
    const s = q(u < .65 ? -3 + r() * 5 : -6.5 + r() * 11), c = t < .22 ? 0 : -q(t < .85 ? .5 + r() * 2 : 2.5 + r() * 1.5);
    const a = v < .5 ? 180 + (r() - .5) * 30 : v < .75 ? 90 + (r() - .5) * 30 : r() * 180;
    let peau = Math.floor(r() * 4);
    if (peau === avant) peau = (peau + 1) % 4;
    const o = {
      s,
      c,
      a: Examen.axe(a),
      cote: r() < .5 ? "D" : "G",
      peau,
      iris: peau === 2 && r() < .6 ? "brun" : Examen.IRIS[Math.floor(r() * 7)],
      pupille: 7,
      cas: "",
    };
    return r() < .4 ? Examen.difficile(o, ["acc", "cis", "centre", "bord", "petite", "noir"][Math.floor(r() * 6)], r) : o;
  },
  // Un patient difficile : une seule difficulté à la fois.
  difficile(o, quoi, r = Math.random) {
    const q = (v) => Math.round(v * 4) / 4;
    if (quoi === "petite") return { ...o, pupille: 3 };
    if (quoi === "noir") return { ...o, s: r() < .7 ? q(-10.5 - r() * 2) : q(9 + r() * 2), c: Math.max(o.c, -1.5) };
    if (quoi === "acc") return { ...o, s: q(.75 + r() * 2.25), c: Math.max(o.c, -1), cas: quoi };
    if (quoi === "cis") return { ...o, s: q(-1 - r() * 3), c: -q(1 + r() * 2.5), cas: quoi };
    return { ...o, cas: quoi };
  },
  CAS: {
    acc: "Il accommode : le reflet change de sens tout seul et la pupille bouge. Fais-le fixer au loin. Si ça dure, il faut des gouttes, donc l'ophtalmo.",
    cis:
      "Reflet en ciseaux : deux bandes se referment l'une vers l'autre, souvent à cause d'un kératocône. Règle-toi sur le centre de la pupille, puis adresse à l'ophtalmo.",
    centre: "Tache noire au milieu : cataracte sous-capsulaire postérieure. Lis le reflet autour, puis adresse à l'ophtalmo.",
    bord: "Rayons noirs qui partent du bord : cataracte corticale. Lis le reflet au centre, puis adresse à l'ophtalmo.",
  },
  // La page de choix : [nom, explication]. Les cas pathologiques sont à part, jamais tirés au hasard avec les autres.
  NIVEAUX: {
    facile: ["Facile", "Sphère seule, petite correction"],
    moyen: ["Moyen", "Astigmatisme, axes à 90° et 180°"],
    difficile: ["Difficile", "Axe oblique, forte correction, petite pupille, patient qui accommode"],
    hasard: ["Aléatoire", "N'importe lequel des trois niveaux"],
  },
  PATHOS: {
    cis: ["Ciseaux", "Cornée irrégulière, kératocône"],
    centre: ["Cataracte au centre", "Une ombre au milieu de la pupille"],
    bord: ["Cataracte au bord", "Des ombres en rayons"],
    patho: ["Aléatoire", "Un des trois, sans dire lequel"],
  },
  GUIDES: [{ s: 1, c: -1, a: 180, iris: "bleu" }, { s: -1, c: -1.5, a: 90, iris: "marron" }, { s: 2, c: -.75, a: 180, iris: "vert" }],
  tirer(niveau, avant = -1, r = Math.random, n = 0) {
    const q = (v) => Math.round(v * 4) / 4 + 0, un = (l) => l[Math.floor(r() * l.length)], o = { ...Examen.hasard(avant, r), pupille: 7, cas: "" };
    if (niveau === "guide") return { ...o, ...Examen.GUIDES[n % 3] };
    if (niveau === "hasard") niveau = un(["facile", "moyen", "difficile"]);
    if (niveau === "facile") return { ...o, s: q(-3 + r() * 5.5), c: 0, a: 180 };
    if (niveau === "moyen") return { ...o, s: q(-4 + r() * 6.5), c: -q(.5 + r() * 1.5), a: un([90, 180]) };
    if (niveau === "difficile") {
      const biais = {
          ...o,
          s: q(-6 + r() * 10),
          c: -q(1 + r() * 3),
          a: un([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160]),
        },
        quoi = un(["", "", "", "noir", "petite", "acc"]);
      return quoi ? Examen.difficile(biais, quoi, r) : biais;
    }
    return {
      ...o,
      s: q(-3 + r() * 5),
      c: r() < .4 ? 0 : -q(.5 + r() * 1.5),
      a: un([90, 180]),
      cas: niveau === "patho" ? un(["cis", "centre", "bord"]) : niveau,
    };
  },
  // Ce que cet œil avait de particulier, en clair.
  vu(o) {
    const fort = Math.abs(o.s) > 8.5 ? "Pupille noire sans verre : forte amétropie. On fait venir le reflet en sautant de 3 en 3 dioptries." : "",
      petite = o.pupille === 3 ? "Petite pupille : il y a peu de place pour lire le reflet. S'approcher à 50 cm aide." : "";
    return [Examen.CAS[o.cas], petite, fort].filter(Boolean).join(" ");
  },
  noir: (E) => Skia.eclat(E) < .16,
  // Ce qu'on voit et ce qu'il faut faire. geste : { verre: {…} } ou { b } ou null, pour vérifier que les conseils mènent bien au point neutre.
  conseil(o) {
    const E = Skia.ecart(o.oeil, o.verre, o.d), p = Skia.propres(E), cyl = p.l1 - p.l2, v = o.verre, plus = (x) => ({ verre: { ...v, s: v.s + x } });
    if (o.dx) {
      return Skia.reste(E) < .13
        ? {
          mot: o.dx < 0
            ? "Tu t'es avancé et le reflet part dans le même sens : ton point neutre est bon. Reprends ta place."
            : "Tu as reculé et le reflet part en sens inverse : ton point neutre est bon. Reprends ta place.",
          geste: { dx: 0 },
        }
        : { mot: `Tu n'es plus à ${o.d} cm. Reprends ta place avant de toucher aux verres.`, geste: { dx: 0 } };
    }
    if (o.oeil.cas === "acc" && !o.loin) {
      return { mot: "Le reflet change tout seul et la pupille bouge : il accommode. Fais-le fixer au loin.", geste: { loin: true } };
    }
    if (Examen.noir(E)) {
      return {
        mot: "Pupille noire, aucun reflet : forte amétropie. Saute de 3 en 3 dioptries, et change de signe si rien ne vient.",
        geste: plus(p.l1 + p.l2 > 0 ? 3 : -3),
      };
    }
    if (o.oeil.cas === "cis" && Skia.reste(E) < .13) {
      return { mot: "Au centre, le reflet ne part plus d'un côté : point neutre. Les deux bandes en ciseaux, elles, resteront.", geste: null };
    }
    if (Skia.reste(E) < .01) {
      return { mot: "Toute la pupille s'allume et s'éteint d'un coup, dans toutes les directions : point neutre sur les deux axes.", geste: null };
    }
    if (Skia.reste(E) < .13) {
      return { mot: "Presque plus rien ne bouge, dans aucune direction : point neutre sur les deux axes, à moins d'un quart de dioptrie près.", geste: null };
    }
    if (o.l === "tache") {
      return cyl > .2
        ? { mot: "Le reflet n'a pas la même vitesse dans toutes les directions : astigmatisme. Passe à la fente pour trouver l'axe.", geste: { l: "fente" } }
        : p.l1 + p.l2 > 0
        ? { mot: "Même sens que ta lumière : ajoute du plus.", geste: plus(.25) }
        : { mot: "Sens inverse de ta lumière : ajoute du moins.", geste: plus(-.25) };
    }
    if (cyl > .2 && v.c < -.01 && Math.abs(((v.a - o.oeil.a + 90) % 180 + 180) % 180 - 90) > 2.5) {
      return {
        mot: "Il reste de l'astigmatisme et l'axe de ton cylindre est à revoir. Remets le cylindre à zéro, aligne ta fente avec le reflet, puis recommence.",
        geste: { verre: { ...v, c: 0 } },
      };
    }
    const L = Skia.lire(E, o.b),
      autre = p.l1 + p.l2 - L.e,
      x = Math.cos((o.b - 90) * Math.PI / 180) * p.x + Math.sin((o.b - 90) * Math.PI / 180) * p.y,
      biais = Math.min(Math.acos(Math.min(1, Math.abs(x))), Math.asin(Math.min(1, Math.abs(x)))) * 180 / Math.PI;
    if (cyl > .2 && biais > 2) {
      return {
        mot: "Le reflet est de travers par rapport à ta bande : tu n'es pas sur un axe. Tourne la fente jusqu'à les aligner.",
        geste: { b: Examen.axe(Math.atan2(p.y, p.x) * 180 / Math.PI + 90) },
      };
    }
    const tourne = { b: Examen.axe(o.b + 90) };
    const la = o.notes?.[tourne.b]; // l'autre axe est déjà noté : ici, la sphère suffit
    if (Math.abs(L.e) < .13) {
      return la
        ? { mot: "Cette direction est neutre aussi : touche « Point neutre ».", geste: null }
        : { mot: "Cette direction est neutre. Touche « Point neutre », puis tourne la fente de 90° pour l'autre axe.", geste: tourne };
    }
    if (la) {
      return L.e > 0
        ? { mot: "L'autre axe est noté. Ici, même sens que ta lumière : ajoute du plus sur la sphère.", geste: plus(.25) }
        : { mot: "L'autre axe est noté. Ici, sens inverse de ta lumière : ajoute du moins sur la sphère.", geste: plus(-.25) };
    }
    if (cyl < .2) {
      return L.e > 0
        ? { mot: "Même sens que ta lumière : ajoute du plus sur la sphère.", geste: plus(.25) }
        : { mot: "Sens inverse de ta lumière : ajoute du moins sur la sphère.", geste: plus(-.25) };
    }
    if (L.e > autre) {
      return L.e > 0
        ? { mot: "Même sens que ta lumière : ajoute du plus sur la sphère, jusqu'au neutre de cette direction.", geste: plus(.25) }
        : { mot: "Sens inverse de ta lumière : ajoute du moins sur la sphère, jusqu'au neutre de cette direction.", geste: plus(-.25) };
    }
    if (Math.abs(autre) < .13) {
      return {
        mot:
          `Sens inverse ici, alors que l'autre direction est neutre : c'est pour le cylindre. Garde ta fente à ${o.b}°, choisis Cylindre et ajoute du moins.`,
        geste: { verre: { s: v.s, c: v.c - .25, a: o.b } },
      };
    }
    return {
      mot: (L.e > 0 ? "Même sens" : "Sens inverse") + " ici, mais l'autre direction passe d'abord : tourne la fente de 90° et règle-la avec la sphère.",
      geste: tourne,
    };
  },
  // Un point neutre par axe. La fente à b et la fente à b + 90 : chacune donne la puissance du verre dans la direction qu'elle balaie.
  paire: (b) => {
    const p = b > 90 ? b - 90 : b;
    return [p, p + 90];
  },
  relever(v, b) {
    const M = Skia.matrice(v), p = Examen.paire(b)[0], [x, y] = Skia.sens(p), [z, t] = Skia.sens(p + 90);
    return { v: Skia.lire(M, b).e, t: x * (M[0] * z + M[1] * t) + y * (M[1] * z + M[2] * t) };
  },
  // Les deux relevés réunis en un seul verre, cylindre négatif. dernier : le relevé le plus récent (cylindre posé en biais).
  assembler(un, deux, p, dernier = deux) {
    const [x, y] = Skia.sens(p),
      [z, t] = Skia.sens(p + 90),
      g = dernier.t,
      m = Skia.propres([
        un.v * x * x + deux.v * z * z + 2 * g * x * z,
        un.v * x * y + deux.v * z * t + g * (x * t + y * z),
        un.v * y * y + deux.v * t * t + 2 * g * y * t,
      ]);
    const q = (v) => Math.round(v * 4) / 4 + 0, s = q(m.l1), c = q(m.l2 - m.l1);
    return { s, c, a: c ? Examen.axe(Math.atan2(m.y, m.x) * 180 / Math.PI) : 180 };
  },
  inverse: (d) => d === 50 ? "1/0,50 = 2,00 δ" : "1/0,67 ≈ 1,50 δ",
  // La réfraction tapée par l'élève, à partir de SON verre du point neutre.
  corriger(rep, verre, d) {
    const w = Skia.W[d],
      pareil = (a, b) => Math.abs(a - b) < .01,
      cyl = pareil(rep.c, verre.c) && (pareil(verre.c, 0) || rep.a === verre.a),
      inv = Examen.inverse(d);
    if (!cyl) return { juste: false, mot: "Le cylindre et l'axe se recopient tels quels. Le verre de travail ne change que la sphère." };
    if (pareil(rep.s, verre.s - w)) return { juste: true, mot: "" };
    return {
      juste: false,
      mot: pareil(rep.s, verre.s)
        ? `Ça, c'est le point neutre. Il reste à retirer ton verre de travail : ${inv}.`
        : pareil(rep.s, verre.s + w)
        ? `Le verre de travail se retire, il ne s'ajoute pas : ${inv}.`
        : `Non. Pars de la sphère du point neutre et retire ton verre de travail : ${inv}.`,
    };
  },
};

// ---------------- 3. Les cas ----------------
// Les cas créés par un élève ou un prof : contenu, analyse des réponses, exemples de départ.
const Cas = {
  NOMS: { D: "Œil droit", G: "Œil gauche" },
  REMARQUES: { rien: "Rien de spécial", acc: "Il accommode", cis: "Ciseaux", cataracte: "Cataracte", petite: "Petite pupille", noir: "Pupille noire" },
  liste: (c) => c.deux ? ["D", "G"] : [c.seul],
  // num : le numéro du cas, qui voyage dans le lien pour ranger la réponse. essaye : l'empreinte du cas tel qu'il a été essayé.
  // envoye : le jour du dernier envoi (Lien.jour), 0 si jamais. reponses : les réponses reçues, telles qu'elles étaient dans leur lien.
  cree: (yeux, plus = {}) => ({ num: 0, nom: "", consigne: "", aide: true, deux: true, seul: "D", yeux, essaye: "", envoye: 0, reponses: [], ...plus }),
  neuf(r = Math.random) {
    const o = { s: -1, c: 0, a: 180, peau: Math.floor(r() * 4), iris: "bleu", pupille: 7, cas: "" };
    return Cas.cree({ D: { ...o, cote: "D" }, G: { ...o, cote: "G" } }, { num: Lien.numero(r) });
  },
  // Un cas relu dans le navigateur : remis en ordre, ou laissé de côté s'il est abîmé.
  propre(c) {
    try {
      const o = Cas.cree({ D: { ...c.yeux.D, cote: "D" }, G: { ...c.yeux.G, cote: "G" } }, {
        num: c.num,
        nom: String(c.nom || "").slice(0, 50),
        consigne: String(c.consigne || "").slice(0, 200),
        aide: !!c.aide,
        deux: !!c.deux,
        seul: c.seul === "G" ? "G" : "D",
        essaye: String(c.essaye || ""),
        envoye: Math.max(0, c.envoye | 0),
      });
      o.reponses = (Array.isArray(c.reponses) ? c.reponses : []).filter(Cas.lue);
      Lien.cas({ ...o, deux: true });
      return o;
    } catch {
      return null;
    }
  },
  // Une réponse, telle qu'elle est dans son lien : { cas, reponse }, ou null si elle ne se lit pas. Chacune n'est déchiffrée qu'une fois.
  lues: new Map(),
  lue(code) {
    if (!Cas.lues.has(code)) {
      const x = Lien.lire("#reponse=" + code);
      Cas.lues.set(code, x && x.genre === "reponse" ? x : null);
    }
    return Cas.lues.get(code);
  },
  // Deux yeux au hasard qui vont ensemble : sphères proches, axes en miroir.
  paire(avant, r = Math.random) {
    const d = Examen.hasard(avant, r), q = (v) => Math.round(v * 4) / 4, s = q(d.s + (r() - .5) * 1.5), c = d.c ? Math.min(0, q(d.c + (r() - .5) * .8)) : 0;
    return { D: { ...d, cote: "D" }, G: { ...d, cote: "G", s, c, a: c ? Examen.axe(180 - d.a) : 180 } };
  },
  decrire(o) {
    const p = o.cas === "acc" ? "accommode" : o.cas === "cis" ? "ciseaux" : o.cas ? "cataracte" : o.pupille === 3 ? "petite pupille" : "";
    return Examen.formule(o) + (p ? ", " + p : "");
  },
  titre: (c) => c.nom.trim() || (Cas.liste(c).length > 1 ? "Cas sans nom" : "Cas sans nom, un seul œil"),
  // Ce qui compte pour dire « déjà essayé » : les yeux à examiner, leur correction, la pupille, la particularité. Ni la couleur, ni le nom.
  empreinte: (c) =>
    JSON.stringify(
      Cas.liste(c).map((q) => {
        const o = c.yeux[q];
        return [q, o.s, o.c, o.a, o.pupille || 7, o.cas || ""];
      }),
    ),
  // Ce qui s'est passé dans la réponse { verre, rep, d }.
  diagnostic(oeil, r) {
    const w = Skia.W[r.d], v = r.verre, p = (a, b) => Math.abs(a - b) < .01, x = (n) => Math.abs(n).toFixed(2).replace(".", ",") + " δ";
    const M = Skia.matrice(r.rep),
      O = Skia.matrice(oeil),
      ecart = Skia.reste([M[0] - O[0], M[1] - O[1], M[2] - O[2]]),
      E = Skia.ecart(oeil, v, r.d),
      rend = (type, mot) => ({ type, mot, ecart });
    if (ecart < .01) return rend("juste", "Juste");
    if (ecart < .27) return rend("juste", "Juste, à un quart de dioptrie près");
    const cyl = p(r.rep.c, v.c) && (p(v.c, 0) || r.rep.a === v.a);
    if (Skia.reste(E) < .27) {
      return !cyl
        ? rend("calcul", "Bon verre, mais cylindre changé dans le calcul")
        : p(r.rep.s, v.s)
        ? rend("distance", "Bon verre, distance pas retirée")
        : p(r.rep.s, v.s + w)
        ? rend("distance", "Bon verre, distance ajoutée au lieu d'être retirée")
        : rend("calcul", "Bon verre, erreur de calcul sur la sphère");
    }
    const suite = cyl && p(r.rep.s, v.s) ? ", et distance pas retirée" : "",
      l = Skia.propres(E),
      moy = (l.l1 + l.l2) / 2,
      da = Math.abs(((v.a - oeil.a + 90) % 180 + 180) % 180 - 90);
    if (Examen.noir(E)) return rend("noir", "Pupille noire prise pour un point neutre" + suite);
    if (oeil.c <= -.5 && v.c > -.01) return rend("astig", "Astigmatisme pas vu" + suite);
    if (oeil.c <= -.5 && da > 4) return rend("axe", (da > 70 ? "Cylindre posé sur l'autre axe" : `Axe décalé de ${da}°`) + suite);
    if (oeil.cas === "acc" && moy > .3) return rend("acc", `Trompé par l'accommodation, de ${x(moy)}` + suite);
    if (Math.abs(v.c - oeil.c) > .3 && Math.abs(moy) < Math.abs(v.c - oeil.c)) {
      return rend("cyl", (v.c < oeil.c ? "Cylindre trop fort" : "Cylindre trop faible") + `, de ${x(v.c - oeil.c)}` + suite);
    }
    return rend("neutre", `Point neutre raté de ${x(moy)}, ${moy > 0 ? "il manque du plus" : "il y a trop de plus"}` + suite);
  },
  attendu: (o) => o.cas === "centre" || o.cas === "bord" ? "cataracte" : o.cas || (o.pupille === 3 ? "petite" : Math.abs(o.s) > 8.5 ? "noir" : "rien"),
  // A-t-on vu la particularité ? Rien à dire si l'œil n'en a pas et que rien n'a été signalé.
  remarque(o, vu) {
    const a = Cas.attendu(o), nom = (q) => Cas.REMARQUES[q].toLowerCase();
    return a === vu
      ? a === "rien" ? null : { bon: true, mot: "Reconnu : " + nom(a) }
      : { bon: false, mot: a === "rien" ? "Signalé à tort : " + nom(vu) : "Pas vu : " + nom(a) };
  },
  TYPES: {
    juste: "Juste",
    distance: "Distance pas retirée",
    calcul: "Erreur de calcul",
    axe: "Axe à revoir",
    astig: "Astigmatisme pas vu",
    cyl: "Cylindre à revoir",
    acc: "Trompé par l'accommodation",
    noir: "Pupille noire",
    neutre: "Point neutre raté",
  },
  // Le bilan de plusieurs réponses, { cas, reponse } : chacune est comparée à l'œil qu'elle a examiné, même si le cas a été modifié depuis.
  bilan(l) {
    const t = {};
    let n = 0;
    for (const { cas, reponse } of l) {
      for (const q of Cas.liste(cas)) {
        const k = Cas.diagnostic(cas.yeux[q], reponse.yeux[q]).type;
        t[k] = (t[k] || 0) + 1;
        n++;
      }
    }
    return { n, types: Object.entries(t).sort((a, b) => (b[0] === "juste") - (a[0] === "juste") || b[1] - a[1]) };
  },
  duree: (t) => t < 60 ? `${t} s` : `${Math.floor(t / 60)} min${t % 60 ? " " + String(t % 60).padStart(2, "0") : ""}`,
  // Pour démarrer : trois cas tout faits, à prendre et à modifier.
  exemples() {
    const o = (cote, s, c, a, q = {}) => ({ s, c, a, cote, peau: 0, iris: "marron", pupille: 7, cas: "", ...q });
    return [
      Cas.cree({ D: o("D", -2, 0, 180, { iris: "vert", peau: 3 }), G: o("G", -1.5, 0, 180, { iris: "vert", peau: 3 }) }, { nom: "Myope, pour commencer" }),
      Cas.cree({ D: o("D", 1, -2, 30, { iris: "bleu", peau: 1 }), G: o("G", .5, -1.5, 150, { iris: "bleu", peau: 1 }) }, {
        nom: "Trouver l'axe",
        consigne: "Prends ton temps pour l'axe, puis donne la réfraction des deux yeux.",
        aide: false,
      }),
      Cas.cree({ D: o("D", -1, -1, 180, { iris: "ambre", peau: 2 }), G: o("G", -3, -2, 60, { iris: "ambre", peau: 2, cas: "cis" }) }, {
        nom: "Kératocône",
        consigne: "Note ce que tu vois d'inhabituel.",
        aide: false,
        deux: false,
        seul: "G",
      }),
    ];
  },
};

// ---------------- 4. Les liens ----------------
// Un cas, ou une réponse, écrit tout entier dans un lien. Calculs seuls (contrôlés par tester-lien.js).
// Rien n'est gardé sur un serveur : tout est dans l'adresse, après le « # », que le navigateur n'envoie à personne.
//   skiascopie.html#cas=…       le cas à faire : les yeux, la consigne, l'aide permise ou non. Jamais le nom du cas, qui donnerait la réponse.
//   skiascopie.html#reponse=…   le même cas et ce que la personne a trouvé.
// Des lettres minuscules et des chiffres seulement, cinq bits par signe : aucune messagerie ne coupe ni ne transforme ça.
// Les trois premiers octets sont une empreinte du reste : elle le brouille (la réponse ne se lit pas dans l'adresse) et montre un lien abîmé.
// Un signe ne change jamais de sens : pour ajouter quelque chose, passer VERSION à 2 et garder la lecture de la version 1.
const Lien = {
  VERSION: 1,
  SIGNES: "abcdefghijkmnpqrstuvwxyz23456789",
  PUPILLES: [3, 5, 7],
  CAS: ["", "acc", "cis", "centre", "bord"],
  IRIS: ["marron", "brun", "noisette", "ambre", "vert", "bleu", "gris", "violet"],
  VUS: ["rien", "acc", "cis", "cataracte", "petite", "noir"],
  numero: (r = Math.random) => 1 + Math.floor(r() * 0xfffffe), // pour ranger une réponse avec son cas
  // Une file de bits, dans un sens puis dans l'autre.
  ecrivain() {
    const b = [];
    return {
      b,
      n(v, t) {
        if (!Number.isInteger(v) || v < 0 || v >= 2 ** t) throw new Error("valeur hors du lien : " + v);
        for (let i = t - 1; i >= 0; i--) b.push(Math.floor(v / 2 ** i) % 2);
      },
      texte(m, max, t) {
        const o = [...new TextEncoder().encode(Lien.couper(m, max))];
        this.n(o.length, t);
        o.forEach((x) => this.n(x, 8));
      },
    };
  },
  lecteur(b) {
    let i = 0;
    return {
      n(t) {
        if (i + t > b.length) throw new Error("trop court");
        let v = 0;
        while (t--) v = v * 2 + b[i++];
        return v;
      },
      un(l, t) {
        const v = this.n(t);
        if (v >= l.length) throw new Error("inconnu");
        return l[v];
      },
      texte(max, t) {
        const o = Array.from({ length: this.n(t) }, () => this.n(8));
        return Lien.couper(new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(o)), max);
      },
    };
  },
  couper: (m, max) =>
    [...String(m || "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g, " ").replace(/ {2,}/g, " ").trim()].slice(0, max)
      .join("").trim(), // ni saut de ligne, ni signe invisible, ni demi-émoji
  // Un verre : sphère de −16 à +16, cylindre de 0 à −6, axe de 5° en 5°.
  verre(e, v) {
    if (Math.abs(v.s) > 16 || v.c < -6 || v.a > 180) throw new Error("verre hors du lien");
    e.n(v.s * 4 + 64, 8);
    e.n(0 - v.c * 4, 5);
    e.n(v.a / 5 - 1, 6);
  },
  lireVerre(l) {
    const s = l.n(8), c = l.n(5), a = l.n(6);
    if (s > 128 || c > 24 || a > 35) throw new Error("verre impossible");
    return { s: s / 4 - 16, c: 0 - c / 4, a: a * 5 + 5 };
  },
  oeil(e, o) {
    Lien.verre(e, o);
    e.n(Lien.rang(Lien.PUPILLES, o.pupille || 7), 2);
    e.n(Lien.rang(Lien.CAS, o.cas || ""), 3);
    e.n(Lien.rang(Lien.IRIS, o.iris), 3);
    e.n(o.peau, 2);
  },
  lireOeil(l, cote) {
    return { ...Lien.lireVerre(l), cote, pupille: l.un(Lien.PUPILLES, 2), cas: l.un(Lien.CAS, 3), iris: l.un(Lien.IRIS, 3), peau: l.n(2) };
  },
  rang(l, v) {
    const i = l.indexOf(v);
    if (i < 0) throw new Error("inconnu : " + v);
    return i;
  },
  tete(e, genre, c) {
    e.n(Lien.VERSION, 3);
    e.n(genre, 1);
    e.n(c.num, 24);
    e.n(c.aide ? 1 : 0, 1);
    e.n(c.deux ? 0 : c.seul === "D" ? 1 : 2, 2);
  },
  cotes: (c) => c.deux ? ["D", "G"] : [c.seul],
  // ---------- Écrire ----------
  cas(c) {
    const e = Lien.ecrivain();
    Lien.tete(e, 0, c);
    Lien.cotes(c).forEach((q) => Lien.oeil(e, c.yeux[q]));
    e.texte(c.consigne, 200, 10);
    return Lien.fermer(e.b);
  },
  // r : { qui, essai (1 pour le premier), jour (nombre de jours depuis le 1er janvier 2026), yeux: { D: { verre, rep, d, vu, aide, temps } } }
  reponse(c, r) {
    const e = Lien.ecrivain();
    Lien.tete(e, 1, c);
    Lien.cotes(c).forEach((q) => {
      const y = r.yeux[q];
      Lien.oeil(e, c.yeux[q]);
      Lien.verre(e, y.verre);
      Lien.verre(e, y.rep);
      e.n(y.d === 50 ? 0 : 1, 1);
      e.n(Lien.rang(Lien.VUS, y.vu), 3);
      e.n(y.aide ? 1 : 0, 1);
      e.n(Math.max(1, Math.min(4095, Math.round(y.temps) || 1)), 12);
    });
    e.n(Math.max(1, Math.min(15, r.essai || 1)), 4);
    e.n(Math.max(0, Math.min(16383, r.jour || 0)), 14);
    e.texte(r.qui, 20, 7);
    return Lien.fermer(e.b);
  },
  jour: (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5),
  date: (n) => new Date(2026, 0, 1 + n, 12),
  // ---------- Lire : { genre: "cas" | "reponse", cas, reponse }, ou { faux: "abime" | "recent" } ----------
  lire(texte) {
    const m = String(texte || "").match(/(?:^|[#?&])(cas|reponse)=([a-z0-9]+)/i);
    if (!m) return null;
    try {
      const b = Lien.ouvrir(m[2].toLowerCase());
      if (!b) return { faux: "abime" };
      const l = Lien.lecteur(b);
      if (l.n(3) !== Lien.VERSION) return { faux: "recent" };
      const genre = l.n(1) ? "reponse" : "cas", num = l.n(24), aide = !!l.n(1), quels = l.n(2);
      if (quels > 2) return { faux: "abime" };
      const cotes = [["D", "G"], ["D"], ["G"]][quels], c = { num, aide, deux: !quels, seul: quels === 2 ? "G" : "D", consigne: "", yeux: {} };
      if (genre === "cas") {
        cotes.forEach((q) => c.yeux[q] = Lien.lireOeil(l, q));
        c.consigne = l.texte(200, 10);
        return { genre, cas: c };
      }
      const r = { yeux: {} };
      cotes.forEach((q) => {
        c.yeux[q] = Lien.lireOeil(l, q);
        r.yeux[q] = { verre: Lien.lireVerre(l), rep: Lien.lireVerre(l), d: l.n(1) ? 67 : 50, vu: l.un(Lien.VUS, 3), aide: !!l.n(1), temps: l.n(12) };
      });
      r.essai = l.n(4) || 1;
      r.jour = l.n(14);
      r.qui = l.texte(20, 7);
      return { genre, cas: c, reponse: r };
    } catch {
      return { faux: "abime" };
    }
  },
  // ---------- Le brouillage et l'empreinte ----------
  empreinte(o) {
    let h = 0x811c9dc5;
    for (const x of o) h = Math.imul(h ^ x, 0x01000193) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h ^= h >>> 12;
    return h & 0xffffff;
  },
  brouiller(o, g) {
    return o.map((x) => {
      g = Math.imul(g ^ g >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0;
      const t = Math.imul(g ^ g >>> 7, 61 | g);
      return x ^ (t ^ t >>> 14) & 255;
    });
  },
  fermer(b) {
    const o = [];
    for (let i = 0; i < b.length; i += 8) o.push(Array.from({ length: 8 }, (_, k) => b[i + k] || 0).reduce((v, x) => v * 2 + x, 0));
    const h = Lien.empreinte(o),
      tout = [h >>> 16, h >>> 8 & 255, h & 255, ...Lien.brouiller(o, h)].flatMap((x) => Array.from({ length: 8 }, (_, k) => x >> 7 - k & 1));
    let m = "";
    for (let i = 0; i < tout.length; i += 5) m += Lien.SIGNES[Array.from({ length: 5 }, (_, k) => tout[i + k] || 0).reduce((v, x) => v * 2 + x, 0)];
    return m;
  },
  ouvrir(m) {
    const b = [], o = [];
    for (const s of m) {
      const v = Lien.SIGNES.indexOf(s);
      if (v < 0) return null;
      for (let k = 4; k >= 0; k--) b.push(v >> k & 1);
    }
    for (let i = 0; i + 8 <= b.length; i += 8) o.push(b.slice(i, i + 8).reduce((v, x) => v * 2 + x, 0));
    if (o.length < 5 || b.slice(o.length * 8).some((x) => x)) return null;
    const h = o[0] * 65536 + o[1] * 256 + o[2], c = Lien.brouiller(o.slice(3), h);
    return Lien.empreinte(c) === h ? c.flatMap((x) => Array.from({ length: 8 }, (_, k) => x >> 7 - k & 1)) : null;
  },
};

if (typeof module !== "undefined") module.exports = { Skia, Examen, Cas, Lien };
