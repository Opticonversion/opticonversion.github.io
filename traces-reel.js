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

  // Niveau qu'on sait montrer en vrai : un montage de lentilles (ni schéma de l'examen, ni mécanique, ni œil hors échelle)
  const possible = S => !!(window.Objets && S && S.sys && !S.vision && !S.schema && !S.meca && S.sys.lentilles.length);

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

  return { possible, demiHauteur, decor, lumiere };
})();
