// =====================================================================
// ATELIER DES TRACÉS · la vue « Réel »
// ---------------------------------------------------------------------
// Dessine, sous le tracé, les vrais objets du montage : lentilles dans leur bague, tube de l'instrument, diaphragmes,
// œil, lumière. Il ne calcule aucune réponse et ne change aucune position : tout se pose sur le montage de traces.js.
// La vue « Copie » (les symboles seuls, comme sur la feuille du BTS) cache ce décor par une classe (style.css, 13.4 bis).
// Couleurs et matières : schemas-objets.js (les mêmes que les schémas du QCM).
// =====================================================================
window.DecorReel = (function () {
  const n = v => Math.round(v * 10) / 10;
  const piece = (x, y, w, h, c, q = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="2.5" fill="url(#so-${c})" class="r-piece${q}"/>`;

  // Niveau qu'on sait montrer en vrai : un montage de lentilles, un mécanisme dont on connaît les matières, un schéma de Vision
  // (pas les niveaux où l'œil est hors échelle)
  const possible = S => !!(window.Objets && S && (S.meca ? habille(S) : S.schema ? S.co : S.sys && !S.vision && S.sys.lentilles.length));

  // Demi-hauteur d'une lentille sans rayon donné : assez grande pour les rayons du tracé, assez petite pour laisser voir sa bague
  function demiHauteur(S, k, H) {
    // Le rayon parallèle arrive à la hauteur de l'objet, celui qui passe par F repart à la hauteur de l'image
    const nom = S.sys.lentilles[k].nom, hs = [];
    (S.N.etapes || []).filter(E => E.apres === nom).forEach(E => [].concat(E.rayons || (E.rayon && E.rayon.par) || ["parallele"]).forEach(par => {
      const p = par === "parallele" ? S.ch[k] : par === "F" ? S.ch[k + 1] : null;
      if (p && !p.infini) hs.push(Math.abs(p.h) * S.sy + 8);
    }));
    return Math.min(H / 2 - 34, Math.max(98, ...hs));
  }

  // o : { X, Y, W, H, demis } (demis : demi-hauteur de chaque lentille, en unités du dessin)
  function decor(S, o) {
    const { X, H, demis } = o, y = H / 2, sys = S.sys;
    const verres = sys.lentilles.map((L, k) => ({ L, x: X(L.x), demi: demis[k] })).filter(v => !v.L.oeil);
    if (!verres.length) return "";
    const tube = verres.length > 1, paroi = Math.max(...verres.map(v => v.demi)) + 9;
    const dernier = verres[verres.length - 1], premier = verres[0];
    let s = "";
    if (tube) {
      // L'oculaire coulisse dans le tube : son bout est en laiton
      const coulisse = /^Oc/.test(dernier.L.nom || ""), ecart = dernier.x - verres[verres.length - 2].x;
      const fin = coulisse ? dernier.x - Math.min(46, ecart * 0.42) : dernier.x + 15;
      [-1, 1].forEach(c => {
        const h = yy => c < 0 ? y - yy - 9 : y + yy;
        if (coulisse) s += piece(fin - 14, h(paroi - 7), dernier.x + 17 - fin + 14, 9, "laiton", " r-paroi");
        s += piece(premier.x - 15, h(paroi), fin - premier.x + 15, 9, "tube", " r-paroi");
      });
    }
    // Les diaphragmes : deux plaques, du bord de l'ouverture à la paroi
    sys.diaphragmes.filter(d => !d.monture).forEach(d => {
      const x = X(d.x), r = d.rayon * S.sy, dedans = tube && x > premier.x && x < dernier.x, bout = dedans ? Math.max(paroi, r + 10) : r + 30;
      s += piece(x - 4, y - bout, 8, bout - r, "tube") + piece(x - 4, y + r, 8, bout - r, "tube");
    });
    verres.forEach(({ L, x, demi }) => {
      const conv = L.f > 0, b = Math.max(6, Math.min(17, demi * 0.17)), a = y - demi, z = y + demi;
      // Lentille plus petite que le tube : une plaque la tient, et arrête la lumière autour d'elle
      if (tube && paroi - demi > 20) [-1, 1].forEach(c => { s += piece(x - 4, c < 0 ? y - paroi : y + demi + 8, 8, paroi - demi - 8, "tube"); });
      // Seule : montée sur une tige, comme sur le banc d'optique
      if (!tube && z + 12 < H - 14) s += piece(x - 3, z + 8, 6, H - z - 16, "tube") + piece(x - 20, H - 10, 40, 8, "tube");
      s += `<path class="r-verre" d="${conv ? `M${n(x)} ${n(a)}Q${n(x + 2 * b)} ${y} ${n(x)} ${n(z)}Q${n(x - 2 * b)} ${y} ${n(x)} ${n(a)}Z`
        : `M${n(x - b * 0.8)} ${n(a)}H${n(x + b * 0.8)}Q${n(x - b * 0.5)} ${y} ${n(x + b * 0.8)} ${n(z)}H${n(x - b * 0.8)}Q${n(x + b * 0.5)} ${y} ${n(x - b * 0.8)} ${n(a)}Z`}"/>`;
      if (conv) s += `<path class="r-reflet" d="M${n(x - b * 0.42)} ${n(y - demi * 0.62)}Q${n(x - b * 0.78)} ${n(y - demi * 0.2)} ${n(x - b * 0.7)} ${n(y + demi * 0.1)}"/>`;
      s += piece(x - 9, a - 10, 18, 13, "laiton") + piece(x - 9, z - 3, 18, 13, "laiton");
    });
    // L'œil : au bout de la chaîne des images (à l'échelle), ou simple observateur derrière l'instrument
    sys.lentilles.forEach((L, k) => { if (L.oeil) s += globe(X(L.x), o.retine, y, demis[k]); });
    if (sys.oeil && !sys.oeil.echelle) s += window.Objets.oeil(X(sys.oeil.x) + 17, y, 16, { nerf: false });
    return s;
  }

  // L'œil. À l'échelle (dans la chaîne des images) : le globe s'étire comme le quadrillage, H et la rétine restent à leur place.
  function globe(xh, xr, y, demi) {
    const rx = (xr - xh) / 2, cx = (xh + xr) / 2, p = demi * 0.86;
    return `<ellipse cx="${n(cx)}" cy="${y}" rx="${n(rx + 6)}" ry="${n(demi + 5)}" class="r-sclere"/><ellipse cx="${n(cx)}" cy="${y}" rx="${n(rx + 1)}" ry="${n(demi)}" fill="url(#so-vitre)"/>`
      + `<path d="M${n(xh + 3)} ${n(y - p)}Q${n(xh - 15)} ${y} ${n(xh + 3)} ${n(y + p)}" class="r-cornee"/>`
      + `<path d="M${n(xh + 1)} ${n(y - demi * 0.93)}V${n(y - p)}M${n(xh + 1)} ${n(y + demi * 0.93)}V${n(y + p)}" class="r-iris"/>`
      + `<ellipse cx="${n(xh)}" cy="${y}" rx="7" ry="${n(p)}" class="r-cristallin"/>`
      + `<path d="M${n(cx + rx * 0.5)} ${n(y - demi * 0.87)}A${n(rx)} ${n(demi)} 0 0 1 ${n(cx + rx * 0.5)} ${n(y + demi * 0.87)}" class="r-retine"/>`;
  }

  // La lumière : tous les rayons partis de B qui passent dans les verres dessinés. Elle suit l'élève : jusqu'à la première
  // lentille au départ, puis d'une image à la suivante, une fois l'image trouvée. Elle ne montre donc jamais une réponse.
  // rang : -1 = du montage à la première lentille ; k = jusqu'à l'image formée par la lentille k.
  function lumiere(S, rang, o) {
    const { X, Y, demis, debut } = o, sys = S.sys, L0 = sys.lentilles[0], ob = sys.objet;
    if (!ob || (!ob.infini && ob.x === undefined) || (!ob.infini && ob.x >= L0.x)) return "";
    const rayon = y0 => ({ x: L0.x, y: y0, s: ob.infini ? ob.s : (y0 - ob.h) / (L0.x - ob.x) });
    const ouv = k => demis[k] * 0.93 / S.sy;
    // Hauteur du rayon sur chaque lentille : une droite en fonction de sa hauteur sur la première
    const hauteurs = y0 => { let r = rayon(y0), x = r.x, h = r.y, s = r.s; return sys.lentilles.map(L => { h += s * (L.x - x); x = L.x; const v = h; s -= h / L.f; return v; }); };
    const h0 = hauteurs(0), h1 = hauteurs(1);
    let bas = -ouv(0), haut = ouv(0);
    for (let k = 1; k <= rang; k++) {
      const m = h1[k] - h0[k], R = ouv(k);
      if (Math.abs(m) < 1e-9) { if (Math.abs(h0[k]) > R) return ""; continue; }
      const u = (-R - h0[k]) / m, v = (R - h0[k]) / m;
      bas = Math.max(bas, Math.min(u, v)); haut = Math.min(haut, Math.max(u, v));
    }
    if ((haut - bas) * S.sy < 5) return "";
    let xa = debut, xb = L0.x;
    if (rang >= 0) {
      const im = S.ch[rang + 1], av = S.ch[rang], L = sys.lentilles[rang], suivante = sys.lentilles[rang + 1];
      const borne = suivante ? suivante.x : S.vue.xmax;
      xb = im.infini || im.x < L.x ? borne : Math.min(im.x, borne);
      // d'où elle repart : l'image d'avant si elle est réelle et déjà éclairée, sinon la lentille d'avant
      xa = rang === 0 ? L.x : av.infini || av.x > L.x || av.x < sys.lentilles[rang - 1].x ? sys.lentilles[rang - 1].x : av.x;
      if (S.vue.xmax < xb) xb = S.vue.xmax;
    }
    if (xb <= xa) return "";
    const pts = y0 => Optique.parcours(sys, { k: 0, ...rayon(y0) }, debut, Math.max(xb, L0.x)).points.filter(p => p.x > xa + 1e-9 && p.x <= xb + 1e-9);
    const depart = y0 => { const p = Optique.parcours(sys, { k: 0, ...rayon(y0) }, debut, Math.max(xa, debut + 1e-6)).points; return p[p.length - 1]; };
    const bord = y0 => [depart(y0), ...pts(y0)].map(p => n(X(p.x)) + " " + n(Y(p.y)));
    const h = bord(haut), b = bord(bas);
    return `<path class="r-lum" d="M${h.join("L")}L${b.slice().reverse().join("L")}Z"/><path class="r-lum-bord" d="M${h.join("L")}M${b.join("L")}"/>`;
  }

  // ---------- La mécanique : chaque pièce dans sa matière ----------
  // Les formes et leurs places viennent du niveau (traces-U43.js) ; ici on ne choisit que la matière. Le contour garde la
  // couleur de la pièce, les coupes gardent leurs hachures : le numéro, le tableau et la correction en parlent.
  const TEINTES = {
    acier: ["#949dae", "#f7f9fb", "#bdc5d1", "#6d7689"],
    noir: ["#39425a", "#76829c", "#3c4660", "#161c2b"],
    laiton: ["#b98327", "#fbe5a8", "#dba943", "#86590f"],
    ivoire: ["#cfc3a8", "#fffdf6", "#efe6d2", "#a3967a"],
    bois: ["#a97543", "#e6ba87", "#c8905a", "#85562b"]
  };
  const degrade = (id, t, sens) => `<linearGradient id="${id}" ${sens === "v" ? 'x1="0" x2="1" y1="0" y2="0"' : 'x1="0" x2="0" y1="0" y2="1"'}>${[0, 0.24, 0.6, 1].map((o, i) => `<stop offset="${o}" stop-color="${t[i]}"/>`).join("")}</linearGradient>`;
  const MOTIFS = Object.keys(TEINTES).map(m => degrade("r-" + m + "-h", TEINTES[m], "h") + degrade("r-" + m + "-v", TEINTES[m], "v")
      + `<radialGradient id="r-${m}-r" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="${TEINTES[m][1]}"/><stop offset=".5" stop-color="${TEINTES[m][2]}"/><stop offset="1" stop-color="${TEINTES[m][3]}"/></radialGradient>`).join("")
    + '<pattern id="r-ecaille" width="480" height="300" patternUnits="userSpaceOnUse"><rect width="480" height="300" fill="#a9632a"/><image href="img/ecaille.png" width="480" height="300" preserveAspectRatio="none"/></pattern>'
    + '<linearGradient id="r-poli-v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".25" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a0f02" stop-opacity=".42"/></linearGradient>'
    + '<linearGradient id="r-poli-h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a0f02" stop-opacity=".3"/></linearGradient>'
    + '<pattern id="r-molette" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0L7 7M7 0L0 7" stroke="#3d2a06" stroke-width="1.1" opacity=".55"/><path d="M1 0L7 6" stroke="#fff8e0" stroke-width=".7" opacity=".6"/></pattern>'
    + '<radialGradient id="r-lampe"><stop offset="0" stop-color="#fffbe6"/><stop offset=".25" stop-color="#ffe28a" stop-opacity=".95"/><stop offset="1" stop-color="#f7bd3c" stop-opacity="0"/></radialGradient>'
    + degrade("r-rouge", ["#f0705c", "#e2503f", "#c9271b", "#86130c"], "h") + degrade("r-vert", ["#6fc48b", "#4bb06f", "#1f8a4c", "#0d5a2e"], "h");

  // Par niveau et par pièce : la matière, puis les formes (par leur rang) qui en ont une autre.
  // "molette" : moletage sur la zone donnée ; "gravure" : graduations à l'encre ; ":v" : pièce debout, reflet de côté.
  const MATIERES = {
    "U43-20": { 1: ["ecaille"], 2: ["ecaille"], 3: ["acier"] },
    "U43-21": { 1: ["acier", { 0: "noir", 1: "noir", 3: ["gravure"] }], 2: ["noir"], 3: ["acier", { 2: "noir" }] },
    "U43-22": { 1: ["noir", { 1: "laiton" }], 2: ["acier", { 2: "noir" }] },
    "U43-23": { 1: ["noir", { 2: ["filetage", "acier"] }], 2: ["laiton", { 1: ["molette", 208, 101, 76, 98] }], 3: ["acier"] },
    "U43-24": { 1: ["noir"], 2: ["laiton", { 0: "noir" }], 3: ["acier"] },
    "U43-25": { 1: ["acier", { 0: "noir", 2: ["gravure"] }], 2: ["laiton", { 0: "acier", 4: ["gravure"], 5: "acier", 6: ["molette", 349, 129, 33, 42] }] },
    "U43-26": { 1: ["bois", { 3: "acier", 4: "noir" }], 2: ["ivoire", { 0: "noir", 1: "noir", 3: "noir" }], 3: ["acier", { 1: "acier:v" }] },
    "U43-27": { 1: ["bois"], 2: ["noir", { 2: "acier", 3: "acier", 5: "acier" }], 3: ["noir", { 0: "acier", 3: "acier" }, '<circle cx="368" cy="158" r="33" fill="url(#so-verre)" fill-opacity=".62"/>'] }
  };
  const habille = S => !!(S && S.meca && MATIERES[S.N.id]);

  // Une pièce en vraie matière. hach : numéro des hachures de sa couleur (motif de traces.js)
  function matiere(id, p, hach, chemins) {
    const [base, autres = {}, avant = ""] = MATIERES[id][p.id];
    const corps = [], traits = [];
    const boite = (x, y, w, h, r, q) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r || 0}" ${q}/>`;
    (p.formes || []).forEach((f, i) => {
      const special = Array.isArray(autres[i]) ? autres[i] : null, [m, debout] = (special ? base : autres[i] || base).split(":"), [forme, ...v] = f;
      if (special && special[0] === "molette") { traits.push(boite(special[1], special[2], special[3], special[4], 1, 'fill="url(#r-molette)"')); return; }
      const peindre = (q, sens, poli) => m === "ecaille" ? q('fill="url(#r-ecaille)"') + q(`fill="url(#r-poli-${sens})"`) : q(`fill="url(#r-${m}-${poli ? "r" : sens})"`);
      const contour = q => traits.push(q('class="m-contour"'));
      if (forme === "rect" || forme === "cylindre") {
        const [x, y, w, h] = v, sens = forme === "cylindre" ? v[4] : w >= h ? "h" : "v", r = forme === "cylindre" ? v[5] : v[4], q = a => boite(x, y, w, h, r, a);
        corps.push(peindre(q, sens)); contour(q);
      } else if (forme === "cercle") { const q = a => `<circle cx="${v[0]}" cy="${v[1]}" r="${v[2]}" ${a}/>`; corps.push(peindre(q, "h", true)); contour(q); }
      else if (forme === "chemin") { const q = a => `<path d="${v[0]}" ${a}/>`; corps.push(peindre(q, debout || "h")); contour(q); }
      else if (forme === "coupe") {
        // La matière coupée : de l'acier, sous les hachures de la pièce
        const q = typeof v[0] === "string" ? a => `<path d="${v[0]}" ${a}/>` : a => boite(v[0], v[1], v[2], v[3], v[4], a);
        traits.push(q(`fill="url(#r-acier-${typeof v[0] === "string" || v[2] >= v[3] ? "h" : "v"})"`) + q(`fill="url(#m-hach-${hach})" opacity=".85"`)); contour(q);
      } else if (forme === "ligne") traits.push(`<path d="${v[0]}" class="r-trait${v[1] && !special ? " " + v[1] : ""}${m === "noir" ? " sur-noir" : ""}"/>`);
      else if (forme === "cache") traits.push(boite(v[0], v[1], v[2], v[3], 0, 'class="r-cache-fond"') + boite(v[0], v[1], v[2], v[3], 0, 'class="m-cache r-cache"'));      // cerné de blanc : lisible sur une pièce noire
      else if (forme === "filet") {
        // Le filetage : des filets en biais, sur l'acier
        const [x, y, w, h] = v, vert = h >= w && !special, pas = vert ? 4.2 : 4.6;
        let d = "";
        if (vert) for (let t = y + 2; t < y + h - 2; t += pas) d += `M${n(x)} ${n(t)}l${n(w)} 2.6`;
        else for (let t = x + 3; t < x + w; t += pas) d += `M${n(t)} ${n(y)}l-3 ${n(h)}`;
        traits.push((special ? boite(x, y, w, h, 0, 'fill="url(#r-acier-h)"') : "") + `<path d="${d}" class="r-filets"/>`);
      } else if (forme === "verre") {
        const [cx, cy, h, e] = v, ep = e || Math.max(6, h * 0.28);
        traits.push(`<path d="M${cx} ${cy - h}Q${cx + ep} ${cy} ${cx} ${cy + h}Q${cx - ep} ${cy} ${cx} ${cy - h}Z" class="r-lentille"/><path d="M${n(cx - ep * 0.2)} ${n(cy - h * 0.6)}Q${n(cx - ep * 0.42)} ${n(cy - h * 0.2)} ${n(cx - ep * 0.36)} ${n(cy + h * 0.1)}" class="r-reflet"/>`);
      } else if (forme === "dents") { const q = a => `<path d="${chemins.dents(v)}" ${a}/>`; corps.push(peindre(q, "v")); contour(q); }
      else if (forme === "roue") { const q = a => `<path d="${chemins.roue(v)}" ${a}/>`, r = v[2]; corps.push(peindre(q, "h", true)); contour(q); traits.push(`<circle cx="${v[0]}" cy="${v[1]}" r="${n(r * 0.62)}" class="r-gorge"/><circle cx="${v[0]}" cy="${v[1]}" r="${n(Math.max(2, r * 0.28))}" class="r-axe"/>`); }
    });
    return avant + `<g class="r-corps">${corps.join("")}</g>` + traits.join("");
  }

  // ---------- Les schémas de Vision ----------
  // Tout se pose sous le schéma déjà tracé : on lit la place des yeux, des verres et des rayons dans le dessin lui-même, donc
  // rien n'apparaît avant que l'élève l'ait trouvé ou posé. Les symboles que l'objet remplace reçoivent la classe « t-copie ».
  const num = (e, k) => +e.getAttribute(k);
  const barre = l => { const x1 = num(l, "x1"), y1 = num(l, "y1"), x2 = num(l, "x2"), y2 = num(l, "y2"); return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, l: Math.hypot(x2 - x1, y2 - y1), a: Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI }; };
  const lampe = (x, y, r = 17) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#r-lampe)"/>`;
  const ecranNoir = (x, y, w, h) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="5" class="r-ecran"/>`;
  // Le globe de Objets.oeil a sa rétine à 0,925 r : agrandi d'autant, la fovéa du schéma tombe dessus.
  // Le cristallin est rendu à part : il se pose par-dessus la lumière.
  function oeilReel(x, y, r, angle, o = {}) {
    const N = `M${n(x + r * 0.72)} ${n(y + r * 0.72)}Q${n(x + r * 0.98)} ${n(y + r * 0.95)} ${n(x + r * 1.25)} ${n(y + r)}`, k = r / 37;
    const g = `<g transform="rotate(${n(angle)} ${n(x)} ${n(y)})${o.miroir ? ` translate(0 ${n(2 * y)}) scale(1 -1)` : ""}"${o.pale ? ' opacity=".5"' : ""}>`;
    return {
      globe: g + (o.nerf ? `<path d="${N}" class="r-nerf"/><path d="${N}" class="r-nerf clair"/>` : "") + window.Objets.oeil(x, y, 40 * k, { nerf: false, cristallin: "aucun", pupille: o.pupille }) + "</g>",
      cristallin: g + `<ellipse cx="${n(x - 20 * k)}" cy="${n(y)}" rx="${n(7 * k)}" ry="${n(16 * k)}" class="r-cristallin"/></g>`
    };
  }
  // Un verre mince à la place de son symbole ; angle 90 : vu de dessus, devant un œil qui regarde vers le haut
  function verreReel(x, y, h, conv, couche) {
    const b = Math.min(17, h * 0.24), d = conv ? `M${n(x)} ${n(y - h)}Q${n(x + b)} ${n(y)} ${n(x)} ${n(y + h)}Q${n(x - b)} ${n(y)} ${n(x)} ${n(y - h)}Z`
      : `M${n(x - b * 0.55)} ${n(y - h)}H${n(x + b * 0.55)}Q${n(x - b * 0.3)} ${n(y)} ${n(x + b * 0.55)} ${n(y + h)}H${n(x - b * 0.55)}Q${n(x + b * 0.3)} ${n(y)} ${n(x - b * 0.55)} ${n(y - h)}Z`;
    return `<g${couche ? ` transform="rotate(90 ${n(x)} ${n(y)})"` : ""}><path d="${d}" class="r-lentille"/><path d="M${n(x - b * 0.12)} ${n(y - h * 0.6)}Q${n(x - b * (conv ? 0.4 : 0.02))} ${n(y - h * 0.2)} ${n(x - b * (conv ? 0.36 : 0))} ${n(y + h * 0.1)}" class="r-reflet"/></g>`;
  }
  const LUMIERES = { jaune: "#f7c64a", rouge: "#e0392b", vert: "#2fa35f" };
  // Un pinceau : la suite de points [x, y, demi-largeur]
  function pinceau(pts, c) {
    const g = [], d = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      g.push([p[0] - dy / l * p[2], p[1] + dx / l * p[2]]); d.unshift([p[0] + dy / l * p[2], p[1] - dx / l * p[2]]);
    });
    return `<path d="M${g.concat(d).map(p => n(p[0]) + " " + n(p[1])).join("L")}Z" fill="${LUMIERES[c]}" fill-opacity="${c === "jaune" ? 0.55 : 0.42}"/>`;
  }
  // Les rayons bout à bout : chaque trait qui part de l'arrivée du précédent le prolonge
  function chaines(g) {
    const L = [];
    g.querySelectorAll("line.s-rayon:not(.tirets)").forEach(l => {
      const a = [num(l, "x1"), num(l, "y1")], b = [num(l, "x2"), num(l, "y2")];
      const c = L.find(k => { const z = k[k.length - 1]; return Math.hypot(z[0] - a[0], z[1] - a[1]) < 1.5 || Math.abs(z[1] - a[1]) < 0.6 && Math.abs(z[0] - a[0]) < 9; });
      c ? c.push(b) : L.push([a, b]);
    });
    return L;
  }

  function schema(S, g) {
    const type = S.schema.type, cercles = [...g.querySelectorAll("circle.s-oeil")], profil = type === "prisme-vertical";
    const remplacer = (...l) => l.forEach(e => e && e.classList.add("t-copie"));
    const yeux = [], couche = { yeux: "", lumiere: "", cristallins: "", objets: "" };
    // Les yeux : chacun regarde à l'opposé de sa fovéa (le nerf optique part du côté du nez)
    cercles.forEach((c, i) => {
      const x = num(c, "cx"), y = num(c, "cy"), r = num(c, "r"), cyclope = !profil && i === 2;
      let f = c.nextElementSibling, cornee = null;
      for (; f && !f.classList.contains("s-fovea") && !f.classList.contains("s-oeil"); f = f.nextElementSibling) if (f.classList.contains("s-cornee")) cornee = f;
      if (!cornee) return;
      // L'axe se lit sur la cornée : la fovéa manque tant que l'œil dévié n'est pas orienté
      const b = cornee.getAttribute("d").match(/-?[\d.]+(?:e-?\d+)?/g).map(Number), angle = Math.atan2(b[3] - y, b[2] - x) * 180 / Math.PI - 180;
      // (brouillage : le faisceau dessiné est large, la pupille s'ouvre d'autant)
      const e = oeilReel(x, y, r, angle, { nerf: !profil && !cyclope, miroir: i === 0, pale: cyclope, pupille: type === "brouillage" ? 14 : 9 });
      couche.yeux += e.globe; couche.cristallins += e.cristallin;
      if (!cyclope) yeux.push({ x, y, r });
      remplacer(c, cornee);
    });
    const ellipse = g.querySelector("ellipse.s-oeil");
    if (ellipse) { const e = oeilReel(num(ellipse, "cx"), num(ellipse, "cy"), 20, 0); couche.yeux += e.globe; couche.cristallins += e.cristallin; remplacer(ellipse); }
    // L'œil réduit : un globe pâle autour de ses plans principaux et de sa rétine. Ni iris ni cristallin : ce modèle n'a qu'une
    // seule réfraction, en H H', et les rayons ne tournent que là.
    const retine = g.querySelector("line.t-retine");
    if (retine) couche.yeux += `<g opacity=".62">${oeilReel(num(retine, "x1") - 58, num(retine, "y1") + (num(retine, "y2") - num(retine, "y1")) / 2, 58, 0, { pupille: 27 }).globe}</g>`;

    // Les verres et les prismes
    const plaques = [...g.querySelectorAll("line.s-dissociateur:not(.fin)")].map(l => {
      const b = barre(l), stries = /Maddox/.test(S.schema.dissociateur.nom), c = /vert/.test(l.getAttribute("style") || "") ? "vert" : "rouge", m = b.l / 2;
      const embout = x => `<rect x="${n(x)}" y="-6.5" width="4" height="13" rx="1.4" fill="url(#so-metal)" stroke="#59627a" stroke-width=".8"/>`;
      couche.objets += `<g transform="translate(${n(b.x)} ${n(b.y)}) rotate(${n(b.a)})"><rect x="${n(-m)}" y="-4.5" width="${n(b.l)}" height="9" rx="1.5" fill="url(#r-${c})" fill-opacity=".88"/>`
        + (stries ? `<path d="M${n(-m + 2)} -2.3h${n(b.l - 4)}M${n(-m + 2)} .2h${n(b.l - 4)}M${n(-m + 2)} 2.7h${n(b.l - 4)}" stroke="#ffc3b7" stroke-width=".9" opacity=".85"/>` : "") + embout(-m - 2) + embout(m - 2) + "</g>";
      remplacer(l);
      return { ...b, c };
    });
    g.querySelectorAll("path.s-verre").forEach(p => {
      const d = p.getAttribute("d");
      if (/Z\s*$/.test(d)) { couche.objets += `<path d="${d}" class="r-lentille"/>`; remplacer(p); }
    });
    if (type !== "aniseiconie") g.querySelectorAll("line.s-verre").forEach(l => {
      const b = barre(l), pointes = l.nextElementSibling;
      if (!pointes || !pointes.matches("path.s-verre") || /Z\s*$/.test(pointes.getAttribute("d"))) {       // le prisme dont la base n'est pas encore posée
        couche.objets += `<rect x="${n(b.x - b.l / 2)}" y="${n(b.y - 3)}" width="${n(b.l)}" height="6" rx="1.5" transform="rotate(${n(b.a)} ${n(b.x)} ${n(b.y)})" class="r-lentille"/>`;
        remplacer(l); return;
      }
      const debout = Math.abs(b.a) > 45, q = pointes.getAttribute("d").match(/-?[\d.]+/g).map(Number);
      couche.objets += verreReel(b.x, b.y, b.l / 2, debout ? q[1] > q[3] : true, !debout);
      l.classList.add("r-allege"); pointes.classList.add("r-allege");
    });

    // La lumière
    const L = chaines(g);
    if (["oeil-reduit", "brouillage"].includes(type)) {
      // Deux rayons du bord : la lumière remplit tout l'espace entre eux
      for (let k = 0; k + 1 < L.length; k += 2) couche.lumiere += `<path d="M${L[k].concat(L[k + 1].slice().reverse()).map(p => n(p[0]) + " " + n(p[1])).join("L")}Z" fill="${LUMIERES.jaune}" fill-opacity=".42"/>`;
    } else if (!["image-retinienne", "aniseiconie", "parcours"].includes(type)) L.forEach(pts => {
      const loin = type === "prismes-couple", large = 6.5;            // un point éloigné : le pinceau arrive déjà large
      let total = 0;
      const s = pts.map((p, i) => [p[0], p[1], total += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0]);
      // La pupille : là où le pinceau est le plus large, avant de se refermer sur la rétine
      const oeil = yeux.find(o => Math.hypot(s[s.length - 1][0] - o.x, s[s.length - 1][1] - o.y) <= o.r * 1.12);
      let pupille = 0;
      if (oeil) for (let i = 1; i < s.length && !pupille; i++) {
        const a = s[i - 1], b = s[i], N = 60;
        for (let k = 0; k <= N; k++) { const x = a[0] + (b[0] - a[0]) * k / N, y = a[1] + (b[1] - a[1]) * k / N; if (Math.hypot(x - oeil.x, y - oeil.y) <= oeil.r * 0.84) { pupille = a[2] + (b[2] - a[2]) * k / N; if (k > 0 && k < N) s.splice(i, 0, [x, y, pupille]); break; } }
      }
      const fin = pupille || Math.max(total, 150), dl = t => loin ? (pupille && t > pupille ? large * (total - t) / (total - pupille) : large) : pupille && t > pupille ? large * (total - t) / Math.max(1, total - pupille) : large * t / fin;
      // Après un filtre (ou le Maddox), elle a sa couleur
      const pl = plaques.find(p => s.some((a, i) => { const b = s[i + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = ((p.x - a[0]) * (b[0] - a[0]) + (p.y - a[1]) * (b[1] - a[1])) / l; if (t < 0 || t > l) return false; p.t = a[2] + t; return Math.hypot(a[0] + (b[0] - a[0]) * t / l - p.x, a[1] + (b[1] - a[1]) * t / l - p.y) < 4; }));
      const P = a => [a[0], a[1], dl(a[2])];
      if (pl) {
        const m = [pl.x, pl.y, pl.t];
        couche.lumiere += pinceau([...s.filter(a => a[2] < pl.t), m].map(P), "jaune") + pinceau([m, ...s.filter(a => a[2] > pl.t)].map(P), pl.c);
      } else couche.lumiere += pinceau(s.map(P), "jaune");
    });

    // Le point regardé, et ce que voit le sujet sur son écran
    let sources = "";
    const T = g.querySelector("circle.s-point-or");
    if (T && ["couple-oculaire", "prisme-dissociateur", "convergence", "prisme-vertical"].includes(type)) {
      if (profil) g.querySelectorAll("circle.s-point-or").forEach(b => { sources += lampe(num(b, "cx"), num(b, "cy"), 14); });
      else sources += lampe(num(T, "cx"), num(T, "cy"));
    }
    const vu = g.querySelector(".s-vu");
    if (vu) { const [x, y, w, h] = vu.dataset.cadre.split(" ").map(Number); sources += ecranNoir(x, y, w, h); }
    return couche.yeux + couche.lumiere + couche.cristallins + sources + couche.objets;
  }

  // Les matières ne sont posées qu'une fois dans la page, à côté de celles de schemas-objets.js
  const poser = () => { if (document.getElementById("r-defs") || !document.body) return; document.body.insertAdjacentHTML("beforeend", `<svg id="r-defs" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${MOTIFS}</defs></svg>`); };
  document.body ? poser() : addEventListener("DOMContentLoaded", poser);

  return { possible, demiHauteur, decor, lumiere, matiere, schema };
})();
