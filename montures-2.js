// =====================================================================
// Les 115 montures des étuis (n°101 à 215, 24 déc. 2026), en plus des 62 de montures.js. Même repère : yeux en 113 et 187,
// à la hauteur 117, moitié gauche recopiée en miroir puis le pont.
// Chargé seulement quand il faut (Montures.charger, montures.js) : ouvrir un étui, la vitrine, un ami qui en porte une.
// Une liste par rang : r = 0 commune, 1 rare, 2 épique, 3 légendaire, 4 mythique. Leurs mouvements : montures-2.css (classes mv-…).
// =====================================================================
(function () {
if (!window.Montures || !Montures.completer) return;
// Les 3 montures légendaires, qui bougent. Même repère que montures.js (yeux en 113 et 187, à la hauteur 117) :
// la moitié gauche est recopiée en miroir, puis on ajoute le pont. Les mouvements sont dans montures-2.css (classes l-…).
const Legendaires = (() => {
  const sym = (g, pont) => g + '<g transform="matrix(-1 0 0 1 300 0)">' + g + "</g>" + pont;
  const cadre = (c, l, plus = "") => `<rect x="81" y="92" width="64" height="50" rx="17" fill="none" stroke="${c}" stroke-width="${l}" ${plus}/>`;
  const dedans = (c, l, plus = "") => `<rect x="88" y="99" width="50" height="36" rx="11" fill="none" stroke="${c}" stroke-width="${l}" ${plus}/>`;
  const trait = (d, c, l, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
  const etincelle = (x, y, s, c, cl) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cl}" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="${c}"/></g>`;

  const neon = sym(
    `<g class="mv-l-halo">${cadre("#ff3d9a", 15, 'opacity=".3"')}${dedans("#3fe3ff", 9, 'opacity=".28"')}</g>` +
    `<g class="mv-l-neon">${cadre("#ff3d9a", 7)}${cadre("#ffe1ef", 2.2)}${trait("M80 102 L60 97", "#ff3d9a", 6)}${trait("M79 101.500 L62 97.500", "#ffe1ef", 1.800)}</g>` +
    `<g class="mv-l-neon2">${dedans("#3fe3ff", 3.6)}${dedans("#e6fcff", 1.2)}<path d="M70 62 L56 84 H66 L60 100 L80 76 H69 L76 62Z" fill="#3fe3ff"/><path d="M71 66 L62 81 H70 L67 89 L75 78 H66Z" fill="#e6fcff"/></g>`,
    `<g class="mv-l-neon">${trait("M145 108 Q150 101 155 108", "#ff3d9a", 7)}${trait("M145 108 Q150 101 155 108", "#ffe1ef", 2)}</g>`);

  const langue = (x, h, l, k) => {
    const f = (hh, ll, c) => `<path d="M${x} 98 C${x - ll} 94 ${x - ll} ${98 - hh * 0.45} ${x - ll * 0.15} ${98 - hh} C${x + ll * 0.25} ${98 - hh * 0.6} ${x + ll} ${98 - hh * 0.5} ${x + ll * 0.8} 92 Q${x + ll * 0.5} 98 ${x} 98Z" fill="${c}"/>`;
    return `<g class="mv-l-flamme mv-l-f${k}">${f(h, l, "#e2472b")}${f(h * 0.68, l * 0.68, "#f7962f")}${f(h * 0.38, l * 0.4, "#ffe58a")}</g>`;
  };
  const CHAT = "M85 110 Q82 93 99 93 L131 96 Q145 97 144 111 Q142 137 116 139 Q90 140 86 124 Z";
  const feu = sym(
    langue(80, 46, 13, 1) + langue(98, 37, 12, 2) + langue(116, 29, 11, 3) + langue(133, 23, 10, 1) +
    trait(CHAT, "#8f1d18", 11) + trait(CHAT, "#e2472b", 6) + `<path class="mv-l-braise" d="${CHAT}" pathLength="100" fill="none" stroke="#ffd45e" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="6 9 2 8"/>` +
    trait("M84 107 L60 100", "#8f1d18", 7),
    trait("M144 108 Q150 103 156 108", "#8f1d18", 9) + trait("M144 108 Q150 103 156 108", "#e2472b", 4));

  const COULEURS = ["#ff8fc6", "#ffd166", "#6ff0c0", "#74c0ff"];
  const holo = sym(
    `<rect class="mv-l-verre" x="81" y="92" width="64" height="50" rx="17"/>` + cadre("#eef4ff", 13) +
    COULEURS.map((c, i) => cadre(c, 8, `class="mv-l-holo mv-l-h${i}" pathLength="200" stroke-dasharray="50 150"`)).join("") +
    trait("M122 99 Q130 102 133 109", "#ffffff", 3.5) + trait("M80 102 L60 97", "#eef4ff", 7) +
    etincelle(72, 84, 0.9, "#ffffff", "mv-l-et1") + etincelle(92, 150, 0.6, "#ffd166", "mv-l-et2") + etincelle(140, 82, 0.5, "#74c0ff", "mv-l-et3"),
    trait("M144 108 Q150 101 156 108", "#eef4ff", 9) + trait("M144 108 Q150 101 156 108", "#ff8fc6", 4));

  const liste = [{ n: 101, nom: "Néon", svg: neon }, { n: 102, nom: "Grand feu", svg: feu }, { n: 103, nom: "Hologramme", svg: holo }];
  return { liste };
})();

// La boîte à dessin des 100 montures (cent-1.js, cent-2.js, cent-3.js). Même repère que montures.js : yeux en 113 et 187 à la
// hauteur 117 ; on dessine la moitié gauche, sym() la recopie en miroir, puis on ajoute le pont.
// Aucun « id » dans les dessins (la même monture est affichée à plusieurs endroits) : les motifs sont posés le long de la forme.
const Formes = (() => {
  const n1 = v => Math.round(v * 10) / 10;
  // Les formes de verre : on part du haut à gauche et on tourne dans le sens des aiguilles d'une montre
  const F = {
    ronde: "M85 117 C85 101.5 97.5 89 113 89 C128.5 89 141 101.5 141 117 C141 132.5 128.5 145 113 145 C97.5 145 85 132.5 85 117Z",
    carree: "M83 106 Q83 94 95 94 L131 94 Q143 94 143 106 L143 128 Q143 140 131 140 L95 140 Q83 140 83 128Z",
    rect: "M82 106 Q82 98 90 98 L136 98 Q144 98 144 106 L144 128 Q144 136 136 136 L90 136 Q82 136 82 128Z",
    chat: "M86 113 Q80 92 99 93 L131 96 Q145 97 144 111 Q142 137 116 139 Q91 140 86 113Z",
    pilote: "M84 102 Q84 91 98 91 L131 91 Q145 91 144 104 Q142 129 124 140 Q106 149 93 138 Q83 127 84 102Z",
    pantos: "M86 102 Q86 92 96 92 L130 92 Q142 92 142 102 Q143 139 114 140 Q86 140 86 102Z",
    hexa: "M82 117 L98 91 L128 91 L144 117 L128 143 L98 143Z",
    octo: "M84.4 106.7 L101.1 92.1 L124.9 92.1 L141.6 106.7 L141.6 127.3 L124.9 141.9 L101.1 141.9 L84.4 127.3Z",
    papillon: "M83 108 Q82 90 99 90 L131 93 Q145 95 144 109 Q143 144 114 146 Q85 146 83 108Z",
    coeur: "M82 107 C82 95 90 89 99 89 C106 89 111 93 113 99 C115 93 120 89 127 89 C136 89 144 95 144 107 C144 122 127 134 113 145 C99 134 82 122 82 107Z",
    etoile: "M79.7 108.2 L101.8 103.6 L113 84 L124.2 103.6 L146.3 108.2 L131.1 124.9 L133.6 147.3 L113 138 L92.4 147.3 L94.9 124.9Z",
    demi: "M83 112 Q83 106 89 106 L137 106 Q143 106 143 112 Q141 139 113 139 Q85 139 83 112Z"
  };
  // Où s'attachent la branche (à gauche) et le pont (à droite)
  const PRISE = { ronde: [86, 108, 141, 112], carree: [83, 104, 143, 110], rect: [82, 106, 144, 109], chat: [84, 102, 144, 109], pilote: [84, 102, 144, 103], pantos: [86, 102, 142, 106], hexa: [87, 109, 140, 110], octo: [85, 108, 141, 110], papillon: [83, 105, 144, 107], coeur: [83, 104, 143, 104], etoile: [82, 108, 145, 108], demi: [84, 109, 142, 110] };

  // Une forme en suite de points, pour poser un motif à intervalles réguliers
  function suivre(d) {
    const t = d.match(/[MLQCZ]|-?\d*\.?\d+/g), p = []; let i = 0, x = 0, y = 0, x0 = 0, y0 = 0, k = "M";
    const n = () => +t[i++];
    while (i < t.length) {
      if (/[MLQCZ]/.test(t[i])) k = t[i++];
      if (k === "Z") { p.push([x0, y0]); x = x0; y = y0; continue; }
      if (k === "M") { x = x0 = n(); y = y0 = n(); p.push([x, y]); k = "L"; continue; }
      if (k === "L") { x = n(); y = n(); p.push([x, y]); continue; }
      const c = [[x, y]]; for (let j = 0; j < (k === "Q" ? 2 : 3); j++) c.push([n(), n()]);
      for (let j = 1; j <= 20; j++) { const u = j / 20, v = 1 - u, b = k === "Q" ? [v * v, 2 * u * v, u * u] : [v ** 3, 3 * u * v * v, 3 * u * u * v, u ** 3]; p.push([0, 1].map(q => b.reduce((s, w, m) => s + w * c[m][q], 0))); }
      [x, y] = c[c.length - 1];
    }
    return p;
  }
  const points = {};
  // S(forme, n, (x, y, angle, i) => dessin, décalage) : n motifs le long de la forme ; dans G(x, y, angle, …), le haut est l'extérieur
  function S(f, n, dessin, dec = 0) {
    const p = points[f] || (points[f] = suivre(F[f])), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let s = "";
    for (let i = 0; i < n; i++) {
      const c = ((i + dec) / n % 1) * L[L.length - 1]; let j = 1; while (j < L.length - 1 && L[j] < c) j++;
      const a = p[j - 1], b = p[j], u = (c - L[j - 1]) / (L[j] - L[j - 1] || 1);
      s += dessin(n1(a[0] + (b[0] - a[0]) * u), n1(a[1] + (b[1] - a[1]) * u), n1(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), i);
    }
    return s;
  }
  // tour(rayon, n, (x, y, angle vers l'extérieur, i) => dessin, angle de départ) : n motifs en rond autour de l'œil gauche
  const tour = (r, n, dessin, dec = 0) => Array.from({ length: n }, (_, i) => { const a = (dec + i * 360 / n) * Math.PI / 180; return dessin(n1(113 + r * Math.cos(a)), n1(117 + r * Math.sin(a)), n1(dec + i * 360 / n), i); }).join("");

  const sym = (g, pont = "") => g + '<g transform="matrix(-1 0 0 1 300 0)">' + g + "</g>" + pont;
  const T = (d, c, l, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(l)}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
  const P = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
  const R = (x, y, r, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${plus}/>`;
  const O = (x, y, rx, ry, c, rot = 0, plus = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ""} ${plus}/>`;
  const K = (x, y, w, h, rx, c, plus = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${plus}/>`;
  const C = (r, c, l, plus = "") => R(113, 117, r, "none", `stroke="${c}" stroke-width="${l}" ${plus}`);
  const A = (f, c, l, plus = "") => `<path d="${F[f]}" fill="none" stroke="${c}" stroke-width="${n1(l)}" stroke-linejoin="round" ${plus}/>`;
  const D = (a, b, dec = 0) => `pathLength="100" stroke-dasharray="${a} ${b}" stroke-dashoffset="${-dec}"`;
  const G = (x, y, a, g, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a})${s === 1 ? "" : ` scale(${s})`}">${g}</g>`;
  const V = (cl, g) => `<g class="${cl}">${g}</g>`;                 // ce qui bouge : jamais d'attribut transform sur le même élément
  const bord = (c, l) => `stroke="${c}" stroke-width="${l}" stroke-linejoin="round"`;
  const H = (f, c, l) => A(f, c, l, D(17, 83, 6) + ' stroke-linecap="round"');
  const B = (f, c, l) => T(`M${PRISE[f][0]} ${PRISE[f][1]} L60 ${PRISE[f][1] - 7}`, c, l);
  const N = (f, c, l) => { const [, , x, y] = PRISE[f]; return T(`M${x} ${y} Q150 ${y - 8} ${300 - x} ${y}`, c, l); };
  const RE = o => T("M122 100 Q130 103 133 110", "#ffffff", 3, `opacity="${o}"`);
  const E = (x, y, s, c, cl) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cl}" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="${c}"/></g>`;
  // Deux bases : l'acétate et le fil de métal
  const acetate = (f, c, clair, l = 9, plus = "") => sym(A(f, c, l) + H(f, clair, l * 0.28) + B(f, c, l * 0.75) + RE(0.35) + plus, N(f, c, l * 0.85));
  const metal = (f, c, clair, plus = "", pont = "") => sym(A(f, c, 4.4) + H(f, clair, 1.6) + B(f, c, 3.8) + T("M139 122 Q146 122 145 129", c, 1.8) + O(145, 131, 2.4, 4.2, "#ffffff", 8, 'opacity=".65"') + RE(0.4) + plus, N(f, c, 4.4) + pont);
  // Pour les objets : un trou rond dans une forme pleine (fill-rule evenodd), un cadre large écarté du nez, ce qui tourne autour de l'œil.
  // Le cercle invisible de rot() garde le centre de rotation au milieu de l'œil, quel que soit le dessin (transform-box: fill-box).
  const trou = (r, x = 113, y = 117) => `M${n1(x - r)} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const PL = (d, c, plus = "") => P(d, c, 'fill-rule="evenodd" ' + plus);
  const ecarte = (g, dx = -3) => `<g transform="translate(${dx} 0)">${g}</g>`;
  const large = (g, pont = "") => sym(ecarte(g, -3.5), pont);
  const rot = (cl, r, g) => `<g transform="translate(113 117)"><g class="${cl}"><circle r="${r}" fill="none"/>${g}</g></g>`;
  const autour = (r, n, dessin, dec = 0) => Array.from({ length: n }, (_, i) => { const d = dec + i * 360 / n, a = d * Math.PI / 180; return dessin(n1(r * Math.cos(a)), n1(r * Math.sin(a)), n1(d), i); }).join("");
  // phases(n, classe, k => dessin) : ce qui clignote ensemble est dans un seul groupe, une seule animation par phase
  const phases = (n, cl, f) => Array.from({ length: n }, (_, k) => V(cl + k, f(k))).join("");
  let suivant = 116;
  const ajouter = (r, liste) => liste.forEach(([nom, svg]) => Legendaires.liste.push({ n: suivant++, r, nom, svg }));
  return { n1, sym, T, P, R, O, K, C, A, D, G, V, bord, H, B, N, RE, E, S, tour, trou, PL, ecarte, large, phases, rot, autour, acetate, metal, ajouter };
})();

// Les 12 nouvelles montures (24 déc. 2026) : 4 communes, 2 épiques, 3 légendaires, 3 mythiques. Même repère que montures.js :
// yeux en 113 et 187 à la hauteur 117, moitié gauche recopiée en miroir, puis le pont. r = rang dans RANGS (montures.js).
// Les mouvements sont dans montures-2.css (classes m-…). Tout ce qui tourne est un pointillé qui avance : aucun centre de rotation à régler.
{
  const sym = (g, pont) => g + '<g transform="matrix(-1 0 0 1 300 0)">' + g + "</g>" + pont;
  const trait = (d, c, l, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
  const plein = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
  const rond = (x, y, r, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${plus}/>`;
  const cercle = (r, c, l, plus = "") => rond(113, 117, r, "none", `stroke="${c}" stroke-width="${l}" ${plus}`);
  const boite = (x, y, w, h, rx, c, l, plus = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="${l}" ${plus}/>`;
  const etincelle = (x, y, s, c, cl) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cl}" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="${c}"/></g>`;
  const reflet = o => trait("M122 99 Q130 102 133 109", "#ffffff", 3, `opacity="${o}"`);

  // ---------------------------------------------------------------- communes
  const kaki = sym(boite(83, 94, 60, 46, 15, "#5d6b3a", 9) + trait("M92 95 L128 95", "#8a9a5c", 2.5) + trait("M81 104 L60 98", "#5d6b3a", 7) + reflet(0.35), trait("M143 110 Q150 104 157 110", "#5d6b3a", 8));
  const craie = sym(cercle(28, "#cfc6b4", 9) + cercle(28, "#fbf6ea", 6) + trait("M86 110 L60 101", "#fbf6ea", 6) + reflet(0.4), trait("M140 111 Q150 101 160 111", "#cfc6b4", 8) + trait("M140 111 Q150 101 160 111", "#fbf6ea", 5));
  const brique = sym(`<rect x="82" y="98" width="62" height="38" rx="7" fill="none" stroke="#a8492f" stroke-width="9"/>` + trait("M86 96 L140 96", "#d06f4e", 2.5) + trait("M80 105 L60 100", "#a8492f", 7) + reflet(0.3), trait("M144 108 L156 108", "#a8492f", 8));
  const cristal = sym(boite(83, 94, 60, 46, 19, "#eaf4fb", 10, 'opacity=".55"') + boite(78, 89, 70, 56, 23, "#ffffff", 1.8, 'opacity=".9"') + boite(88, 99, 50, 36, 15, "#ffffff", 1.6, 'opacity=".8"') + trait("M79 103 L60 98", "#eaf4fb", 6, 'opacity=".7"') + rond(80, 102, 1.8, "#9aa9b8") + reflet(0.6), trait("M146 109 Q150 105 154 109", "#eaf4fb", 8, 'opacity=".7"'));

  // ---------------------------------------------------------------- épiques
  // Pixel : la monture dessinée en petits carrés, comme dans un vieux jeu ; un reflet la traverse carré par carré
  const GRILLE = ["...rrrrrrr..", "..rRRRRRRRr.", "rrrR.....Rrr", "rRrr......rr", "...r......r.", "...rr....rr.", "....rrrrrr.."];
  const TON = { r: "#ff3e8a", R: "#ffa6cb" };
  const pixel = sym(GRILLE.map((l, y) => [...l].map((k, x) => (TON[k] ? `<rect x="${(60 + x * 7.4).toFixed(1)}" y="${(90 + y * 7.4).toFixed(1)}" width="7.8" height="7.8" fill="${TON[k]}"/>` : "")).join("")).join("") +
    [[3, 1], [5, 1], [8, 1], [9, 3], [3, 4], [6, 6]].map(([x, y], i) => `<rect class="mv-pix mv-p${i % 2}" x="${(60 + x * 7.4).toFixed(1)}" y="${(90 + y * 7.4).toFixed(1)}" width="7.4" height="7.4" fill="#ffffff"/>`).join(""),
    `<rect x="146" y="105" width="8" height="8" fill="#ff3e8a"/>`);
  // Aquarium : un tube d'eau autour du verre, un poisson qui nage, des bulles qui montent
  const poisson = `<g class="mv-poisson"><path d="M71 133 L61 126 L62 140Z" fill="#f0661f"/><ellipse cx="80" cy="133" rx="11" ry="7.500" fill="#ff8a3c"/><path d="M80 126 Q84 133 80 140" fill="none" stroke="#fff" stroke-width="2.600"/><circle cx="86" cy="131" r="1.900" fill="#1b2233"/></g>`;
  const aquarium = sym(boite(83, 93, 60, 48, 21, "#1c6f9e", 15) + boite(83, 93, 60, 48, 21, "#58c6ee", 11) + boite(83, 93, 60, 48, 21, "#a5e8ff", 3, 'class="mv-eau" pathLength="100" stroke-dasharray="7 9"') +
    trait("M130 147 Q124 138 131 131 Q137 125 131 118", "#2f9a5d", 4.5) + trait("M138 146 Q142 138 137 132", "#48bd78", 3.5) +
    rond(97, 90, 2.6, "#fff", 'class="mv-bulle mv-b1"') + rond(108, 92, 1.9, "#fff", 'class="mv-bulle mv-b2"') + rond(84, 110, 2.2, "#fff", 'class="mv-bulle mv-b3"') + trait("M76 104 L60 99", "#1c6f9e", 7),
    trait("M148 110 Q150 107 152 110", "#1c6f9e", 11) + poisson);

  // ---------------------------------------------------------------- légendaires
  // Orage : des nuages sur les verres, l'éclair claque, la pluie tombe
  const nuage = (dx, dy, c) => [[81, 97, 9], [92, 92, 10.5], [106, 90, 11.5], [121, 91, 11], [133, 94, 9.5], [141, 98, 7]].map(([x, y, r]) => rond(x + dx, y + dy, r, c)).join("") + `<rect x="${72 + dx}" y="${93 + dy}" width="76" height="13" rx="6.500" fill="${c}"/>`;
  const orage = sym(boite(83, 97, 60, 44, 17, "#26304e", 8) + trait("M80 106 L60 101", "#26304e", 6) + nuage(0, 0, "#4f5f88") + nuage(1, -3, "#8fa1cc").replace(/<rect.*?\/>/, "") + trait("M98 84 Q106 78 115 82", "#b9c7e8", 4) +
    [[92, 151, 1], [106, 153, 2], [120, 151, 3], [133, 152, 1]].map(([x, y, k]) => trait(`M${x} ${y} l-3 10`, "#2f7fe6", 4.4, `class="mv-pluie mv-g${k}"`)).join("") +
    `<g class="mv-eclair"><path d="M74 100 L56 126 H68 L58 150 L86 118 H73 L84 100Z" fill="#fff" stroke="#26304e" stroke-width="5" stroke-linejoin="round"/><path d="M74 100 L56 126 H68 L58 150 L86 118 H73 L84 100Z" fill="#ffe14a"/></g>`,
    trait("M143 110 Q150 104 157 110", "#26304e", 8));
  // Galaxie : la nuit dans la monture, une planète à anneau au coin, une lune qui tourne autour du verre
  const etoiles = [[90, 95], [104, 87], [124, 88], [137, 97], [143, 116], [136, 137], [120, 146], [101, 145], [87, 134], [82, 114]];
  const galaxie = sym(cercle(30, "#1b1147", 13) + cercle(30, "#4b2fa8", 8) + cercle(30, "#d65bd0", 8, 'class="mv-neb" pathLength="100" stroke-dasharray="22 28" opacity=".75"') + [0, 1, 2].map(k => `<g class="mv-et mv-t${k}">${etoiles.map(([x, y], i) => (i % 3 === k ? rond(x, y, i % 3 ? 1.1 : 1.9, "#fff") : "")).join("")}</g>`).join("") +
    cercle(40, "#8c7be0", 1.4, 'stroke-dasharray="3 5" opacity=".8"') + cercle(40, "#2a1a63", 11, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round"') + cercle(40, "#fff3c9", 7.5, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round"') +
    trait("M80 108 L60 101", "#1b1147", 7) + `<g transform="rotate(-22 80 84)"><path d="M58 84 a22 6.500 0 0 1 44 0" fill="none" stroke="#ffd98a" stroke-width="4"/><circle cx="80" cy="84" r="12.500" fill="#ff8f4a"/><path d="M69 79 Q80 83 91 79 M68.500 88 Q80 92 91.500 88" fill="none" stroke="#d9602a" stroke-width="3"/><path d="M58 84 a22 6.500 0 0 0 44 0" fill="none" stroke="#ffd98a" stroke-width="4"/></g>`,
    trait("M143 111 Q150 103 157 111", "#1b1147", 10) + trait("M143 111 Q150 103 157 111", "#4b2fa8", 5));
  // Glace : taillée à facettes, de la neige dessus, des stalactites dessous
  const HEXA = "M92 92 L134 92 L146 106 L142 130 L128 142 L98 142 L84 130 L80 106 Z";
  const glace = sym(trait(HEXA, "#2f7fb4", 14) + trait(HEXA, "#8fdcff", 10) + trait(HEXA, "#e8fbff", 3) + trait("M92 92 L84 87 M134 92 L141 87 M146 106 L151 104 M142 130 L148 133 M128 142 L131 148 M98 142 L95 148 M84 130 L78 133", "#e8fbff", 2.2) +
    [[90, 13], [101, 21], [112, 14], [123, 24], [134, 12]].map(([x, h]) => plein(`M${x - 4.5} 145 L${x + 4.5} 145 L${x} ${145 + h}Z`, "#8fdcff", 'stroke="#2f7fb4" stroke-width="1.500" stroke-linejoin="round"') + trait(`M${x - 1.5} 147 L${x - 0.5} ${145 + h * 0.55}`, "#fff", 1.6)).join("") +
    plein("M76 98 Q74 86 85 86 Q88 78 98 81 Q106 74 115 80 Q124 75 131 82 Q142 80 145 90 Q150 98 141 97 Q134 92 127 97 Q118 92 110 97 Q101 92 94 98 Q84 104 76 98Z", "#ffffff", 'stroke="#b8def0" stroke-width="2"') + trait("M80 112 L60 104", "#2f7fb4", 7) + trait("M80 112 L60 104", "#8fdcff", 4) +
    etincelle(72, 128, 0.8, "#ffffff", "mv-l-et1") + etincelle(140, 118, 0.5, "#ffffff", "mv-l-et2"),
    trait("M145 109 L150 104 L155 109", "#2f7fb4", 10) + trait("M145 109 L150 104 L155 109", "#8fdcff", 6));

  // ---------------------------------------------------------------- mythiques
  // Dragon : écailles, cornes, crête, et les membranes qui battent sur les côtés
  const OEIL = "M84 108 Q84 93 100 94 L130 98 Q145 100 144 113 Q141 138 116 139 Q89 140 84 108 Z";
  const ecailles = [[92, 97], [103, 95], [114, 96.5], [125, 98], [136, 101], [143, 111], [139, 124], [130, 133], [119, 138], [107, 138], [96, 133], [88, 123], [84.5, 111]];
  const dragon = sym(`<g class="mv-aile">${plein("M84 112 L44 88 Q50 101 42 108 Q52 113 46 126 Q58 124 60 136 Q72 124 88 124Z", "#0d4b35")}${plein("M82 113 L51 95 Q55 104 49 109 Q58 114 53 122 Q62 120 65 130 Q73 120 86 121Z", "#ffb03a")}${trait("M84 113 L50 94 M84 115 L48 109 M85 118 L52 124", "#0d4b35", 2.6)}</g>` +
    [[103, 92, 15], [116, 93, 18], [129, 96, 15]].map(([x, y, h]) => plein(`M${x - 7} ${y} L${x - 2} ${y - h} L${x + 6} ${y + 1}Z`, "#ffc94d", 'stroke="#0d4b35" stroke-width="2.500" stroke-linejoin="round"')).join("") +
    plein("M80 104 C66 95 58 78 66 56 C71 74 84 84 99 92 Z", "#fff0cf", 'stroke="#0d4b35" stroke-width="3" stroke-linejoin="round"') + trait("M69 80 L76 75 M75 90 L84 84", "#d9b77a", 2.6) +
    trait(OEIL, "#0d4b35", 15) + trait(OEIL, "#1fa56b", 11) + ecailles.map(([x, y]) => trait(`M${x - 4.5} ${y - 2} q4.500 7 9 0`, "#0d6b47", 2.4)).join("") + trait(OEIL, "#c9ff7a", 3.4, 'class="mv-lueur" pathLength="100" stroke-dasharray="9 41"'),
    plein("M142 104 L150 94 L158 104 L154 118 L150 122 L146 118Z", "#1fa56b", 'stroke="#0d4b35" stroke-width="3.500" stroke-linejoin="round"') + plein("M150 100 L154.500 107 L150 114 L145.500 107Z", "#ff3b3b", 'stroke="#ffc94d" stroke-width="1.800"'));
  // Couronne : or massif, cinq pointes, des pierres qui brillent l'une après l'autre
  const pierre = (x, y, r, c, k) => rond(x, y, r + 1.8, "#8a5a0c") + rond(x, y, r, c) + rond(x - r * 0.3, y - r * 0.35, r * 0.32, "#fff", `class="mv-et mv-t${k}"`);
  const COUR = "M77 98 L70 62 L91 82 L105 54 L121 82 L137 62 L144 98 Z";
  const couronne = sym(plein(COUR, "#ffcb45", 'stroke="#8a5a0c" stroke-width="4" stroke-linejoin="round"') + plein("M80 93 L76 72 L91 88 L105 66 L119 88 L134 73 L140 93Z", "#ffe48c") + cercle(29, "#8a5a0c", 13) + cercle(29, "#ffcb45", 9) + cercle(29, "#fff6cf", 2.6, 'class="mv-eclat" pathLength="100" stroke-dasharray="14 36" stroke-linecap="round"') +
    `<rect x="76" y="87" width="70" height="10" rx="5" fill="#c4162a" stroke="#8a5a0c" stroke-width="2.500"/>` + [84, 95, 106, 117, 128, 138].map((x, i) => rond(x, 92, 2.4, i % 2 ? "#fff" : "#ffe48c")).join("") +
    pierre(70, 60, 5, "#ff4d6b", 0) + pierre(105, 52, 6.5, "#36c5ff", 1) + pierre(137, 60, 5, "#49e08c", 2) + trait("M80 112 L60 105", "#8a5a0c", 8) + trait("M80 112 L60 105", "#ffcb45", 4.5),
    trait("M142 113 Q150 105 158 113", "#8a5a0c", 11) + trait("M142 113 Q150 105 158 113", "#ffcb45", 6.5) + pierre(150, 104, 6, "#c86bff", 0));
  // Éclipse : le disque noir, la couronne du soleil qui tourne, et l'éclat de diamant qui fait le tour
  const rayonsSoleil = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832, l = i % 2 ? 47 : 55, p = (r, b) => `${(113 + r * Math.cos(b)).toFixed(1)} ${(117 + r * Math.sin(b)).toFixed(1)}`; return Math.cos(a) > 0.55 ? "" : `<path class="mv-soleil mv-s${i % 3}" d="M${p(36, a - 0.13)} L${p(l, a)} L${p(36, a + 0.13)}Z" fill="${i % 2 ? "#ffd45e" : "#ff9a2e"}"/>`; }).join("");
  const eclipse = sym(rayonsSoleil + cercle(35, "#ff8a1e", 9) + cercle(35.5, "#ffe38a", 5, 'class="mv-couronne" pathLength="100" stroke-dasharray="6 4 11 4"') + cercle(29, "#140a1e", 9) + cercle(33.5, "#fff", 2, 'opacity=".9"') + trait("M79 104 L58 96", "#140a1e", 7) +
    cercle(33.5, "#ffd45e", 14, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round" opacity=".55"') + cercle(33.5, "#ffffff", 8, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round"'),
    trait("M142 112 Q150 103 158 112", "#ff8a1e", 11) + trait("M142 112 Q150 103 158 112", "#140a1e", 7));

  Legendaires.liste.push(
    { n: 104, r: 0, nom: "Kaki", svg: kaki }, { n: 105, r: 0, nom: "Craie", svg: craie }, { n: 106, r: 0, nom: "Brique", svg: brique }, { n: 107, r: 0, nom: "Cristal", svg: cristal },
    { n: 108, r: 2, nom: "Pixel", svg: pixel }, { n: 109, r: 2, nom: "Aquarium", svg: aquarium },
    { n: 110, r: 3, nom: "Orage", svg: orage }, { n: 111, r: 3, nom: "Galaxie", svg: galaxie }, { n: 112, r: 3, nom: "Glace", svg: glace },
    { n: 113, r: 4, nom: "Dragon", svg: dragon }, { n: 114, r: 4, nom: "Couronne", svg: couronne }, { n: 115, r: 4, nom: "Éclipse", svg: eclipse });
}

// Les 100 montures (24 déc. 2026), première partie : 28 communes (une matière, une couleur, une forme) et 27 rares (un vrai motif).
{
  const { sym, large, T, P, R, O, K, C, A, D, G, bord, H, B, N, RE, S, tour, acetate, metal, ajouter } = Formes;
  const rondes = ' stroke-linecap="round"';

  // ================================================================ communes
  const brume = sym(A("octo", "#dfe8f2", 11, 'opacity=".5"') + A("octo", "#ffffff", 1.6, 'opacity=".9"') + B("octo", "#dfe8f2", 7) + R(82, 107, 1.8, "#8b99ab") + RE(0.6), N("octo", "#dfe8f2", 8));
  const miel = sym(A("pantos", "#e39a1e", 11, 'opacity=".85"') + A("pantos", "#ffd27a", 3, 'opacity=".9"') + B("pantos", "#e39a1e", 7.5) + R(83, 101, 1.8, "#8a5410") + RE(0.5), N("pantos", "#e39a1e", 9));
  const creme = sym(A("pantos", "#f1dfc3", 10) + A("pantos", "#5f3b22", 10, D(46, 54, 0)) + A("pantos", "#8a5c3a", 2.4, D(20, 80, 6) + rondes) + B("pantos", "#5f3b22", 7.5) + RE(0.35), N("pantos", "#5f3b22", 8.5));
  const jean = sym(A("carree", "#3d639c", 12) + S("carree", 40, (x, y, a) => G(x, y, a, T("M-1.4 -3.6 h2.8 M-1.4 3.6 h2.8", "#f2a852", 1.3))) + B("carree", "#3d639c", 8) + [[85, 96], [141, 96], [85, 138], [141, 138]].map(([x, y]) => R(x, y, 2.7, "#c87a4a") + R(x, y, 1, "#7d4526")).join("") + RE(0.3), N("carree", "#3d639c", 9));
  const noyer = sym(A("rect", "#5a3118", 13) + A("rect", "#8a5530", 10.5) + A("rect", "#6b3d1f", 1.3, 'stroke-dasharray="22 5 9 4"') + `<g transform="translate(5.900 6.100) scale(.948)">${A("rect", "#a9744a", 1.2, 'stroke-dasharray="14 8 30 6"')}</g><g transform="translate(-6.200 -6.300) scale(1.054)">${A("rect", "#a9744a", 1.1, 'stroke-dasharray="26 7 12 9"')}</g>` + O(97, 98, 4.200, 2.400, "#5a3118") + O(97, 98, 2, 1.100, "#a9744a") + O(130, 136, 3.600, 2.200, "#5a3118") + O(130, 136, 1.700, 1, "#a9744a") + B("rect", "#5a3118", 8) + RE(0.25), N("rect", "#5a3118", 9.5) + T("M147 101.500 H153", "#8a5530", 5));
  const lune = sym(A("demi", "#e2b659", 4.4) + H("demi", "#fff0bf", 1.6) + T("M84 109 L60 102", "#e2b659", 3.8) + R(83, 109, 3, "#b98a35") + RE(0.4).replace("M122 100 Q130 103 133 110", "M124 112 Q131 113 133 118"), T("M142 110 Q150 100 158 110", "#e2b659", 4.4));
  ajouter(0, [
    ["Sable", acetate("carree", "#cbb188", "#ead9b8")],
    ["Olive", acetate("pantos", "#777d39", "#a9ae62")],
    ["Prune", acetate("chat", "#6d2f5e", "#9a5686")],
    ["Ciel", acetate("ronde", "#86c3ee", "#c9e8fc")],
    ["Encre", acetate("rect", "#1e2944", "#4d5f86")],
    ["Abricot", acetate("papillon", "#f2a067", "#ffd0a9")],
    ["Pistache", acetate("octo", "#a4cc86", "#d6eec2")],
    ["Ardoise", acetate("hexa", "#3c4a5e", "#8a9ab0")],
    ["Cannelle", acetate("chat", "#7a3f1d", "#c98350")],
    ["Citron", acetate("rect", "#f0ce3a", "#fff2a8")],
    ["Framboise", acetate("papillon", "#cb2b5d", "#f3769b")],
    ["Lagon", acetate("carree", "#1c9ea8", "#74d8db")],
    ["Réglisse", acetate("ronde", "#22232b", "#5c5f70", 12)],
    ["Vanille", acetate("hexa", "#f4e3b6", "#fffaea", 9, A("hexa", "#c9a25c", 1.4))],
    ["Rouille", acetate("octo", "#b4522a", "#e08a58")],
    ["Brume", brume],
    ["Cuivre", metal("ronde", "#9c4a1f", "#ffc49a", A("ronde", "#d9824c", 1.8))],
    ["Acier", metal("rect", "#a3b0bf", "#e6edf4", "", T("M144 100 L156 100", "#a3b0bf", 3))],
    ["Aubergine", acetate("pantos", "#4a2452", "#7f4e88")],
    ["Miel", miel],
    ["Cobalt", acetate("carree", "#2450c9", "#7699f7")],
    ["Dragée", acetate("chat", "#f4bfcc", "#fff0f3")],
    ["Fougère", metal("pilote", "#4f8f5c", "#a5d6a9", "", T("M143 94 L157 94", "#4f8f5c", 4))],
    ["Grenat", acetate("octo", "#8d1e34", "#c5536a", 10)],
    ["Demi-lune", lune],
    ["Café crème", creme],
    ["Jean", jean],
    ["Noyer", noyer]
  ]);

  // ================================================================ rares
  const damier = large(A("carree", "#ffffff", 13) + S("carree", 24, (x, y, a, i) => G(x, y, a, K(-4, i % 2 ? -6.4 : 0, 8, 6.4, 0, "#17181f"))) + B("carree", "#17181f", 8), N("carree", "#17181f", 9));
  const leopard = large(A("chat", "#e2a54f", 14) + S("chat", 13, (x, y, a, i) => G(x, y, a + i * 40, O(0, 0, 4.3, 3.4, "#3a2312") + O(0.8, 0.3, 2.3, 1.6, "#b56f2b"))) + S("chat", 13, (x, y, a, i) => G(x, y, a, R(0, i % 2 ? -4.4 : 4.4, 1.3, "#3a2312")), 0.5) + B("chat", "#e2a54f", 9), N("chat", "#e2a54f", 10));
  const zebre = sym(A("ronde", "#fdfbf4", 14) + S("ronde", 17, (x, y, a, i) => G(x, y, a, P(i % 2 ? "M-1.500 -7 Q3 -1 -1 7 L2 7 Q6 -1 2.500 -7Z" : "M-2 -7 Q1 0 -.5 3 Q3 0 1.500 -7Z M-1 7 L1.500 7 L0 4Z", "#1d1d24"))) + B("ronde", "#1d1d24", 8), N("ronde", "#fdfbf4", 10) + T("M147 105 L149 110 M153 105 L151 110", "#1d1d24", 2));
  const tartan = large(A("carree", "#b3202f", 14) + A("carree", "#1d5b3b", 14, D(4.2, 8.3) + ' opacity=".8"') + A("carree", "#14213f", 5, 'opacity=".65"') + A("carree", "#f5d658", 1.3) + A("carree", "#ffffff", 14, D(0.7, 11.8, 6)) + B("carree", "#14213f", 8), N("carree", "#b3202f", 10));
  const pois = large(A("papillon", "#e0364f", 14) + S("papillon", 15, (x, y) => R(x, y, 2.9, "#ffffff")) + S("papillon", 15, (x, y, a) => G(x, y, a, R(0, -5.3, 1.1, "#ffffff") + R(0, 5.3, 1.1, "#ffffff")), 0.5) + B("papillon", "#e0364f", 9), N("papillon", "#e0364f", 10));
  const vichy = large(A("rect", "#ffffff", 13) + A("rect", "#2f6fd0", 13, D(3.57, 3.572) + ' opacity=".55"') + A("rect", "#2f6fd0", 6.5, 'opacity=".55"') + B("rect", "#2f6fd0", 8), N("rect", "#2f6fd0", 9));
  const rotin = sym(A("ronde", "#6e4418", 15) + S("ronde", 22, (x, y, a, i) => G(x, y, a, T("M-3.400 -4.600 L3.400 4.600", i % 2 ? "#ffeec6" : "#e6c088", 4))) + T("M84 108 L61 101", "#6e4418", 9) + T("M80 107 L64 102", "#ffeec6", 4, 'stroke-dasharray="1.500 6"'), N("ronde", "#6e4418", 10) + T("M146 105 H154", "#ffeec6", 4, 'stroke-dasharray="1 6"'));
  const liege = large(A("pantos", "#8a5a2b", 16) + A("pantos", "#ecc998", 13) + S("pantos", 38, (x, y, a, i) => G(x, y, a, O(0, (i * 5) % 11 - 5, 1 + (i % 3) * 0.7, 1 + (i % 2) * 0.4, i % 4 ? "#b98448" : "#75481f", i * 31))) + B("pantos", "#8a5a2b", 9), N("pantos", "#8a5a2b", 10) + T("M146 103 Q150 101 154 103", "#ecc998", 5));
  const marbre = large(A("octo", "#f5f4f0", 14) + S("octo", 11, (x, y, a, i) => G(x, y, a, T(i % 2 ? "M-7 -5 Q-3 -2 -1 0 T6 5 M-1 0 L2 -5" : "M-6 4 Q-2 3 1 0 T7 -4", i % 3 ? "#a7adb8" : "#d9b26f", 1.3))) + B("octo", "#f5f4f0", 9), N("octo", "#f5f4f0", 10) + T("M147 104 Q150 107 154 105", "#a7adb8", 1.3));
  const tricot = sym(T("M84 108 L64 101", "#c8443c", 9) + A("ronde", "#b83a33", 15) + S("ronde", 20, (x, y, a) => G(x, y, a, T("M-3.800 -4 L0 3.500 L3.800 -4", "#f39a8c", 2.4))) + R(70, 100, 9, "#ffffff") + T("M65 95 L68 99 M71 93 L71 97 M76 97 L73 100 M64 102 L68 103 M70 107 L71 103 M76 104 L73 102", "#c9d3df", 1.7), N("ronde", "#c8443c", 11));
  const corde = sym(A("ronde", "#6b4d22", 15.5) + A("ronde", "#e6cc9b", 12) + S("ronde", 19, (x, y, a) => G(x, y, a, T("M-3.600 5 Q0 0 3.600 -5", "#9d7a47", 2))) + T("M84 108 L62 101", "#6b4d22", 10) + T("M84 108 L62 101", "#e6cc9b", 6.5) + T("M79 102 L76 109 M72 100 L69 107", "#9d7a47", 2), R(150, 106, 8, "#6b4d22") + R(150, 106, 6, "#e6cc9b") + T("M146 109 Q150 103 154 104 M147 103 Q151 107 154 108", "#9d7a47", 1.8));
  const cuir = large(A("pilote", "#7a4425", 14) + S("pilote", 34, (x, y, a) => G(x, y, a, T("M-1.600 -4.400 h3.200", "#f3dfb8", 1.5))) + S("pilote", 26, (x, y, a) => G(x, y, a, T("M-1.300 4.600 h2.600", "#a7683f", 1.2))) + B("pilote", "#7a4425", 9) + R(82, 102, 3, "#e2b659") + R(82, 102, 1.2, "#8a6526"), N("pilote", "#7a4425", 10) + T("M146 100 h8", "#f3dfb8", 1.5));
  const M5 = ["#1f8fa8", "#f2a03d", "#e4573d", "#7cc4a0", "#2c4f7c"];
  const mosaique = large(A("carree", "#f4efe6", 15) + S("carree", 20, (x, y, a, i) => G(x, y, a, K(-4.1, -6, 8.2, 5.4, 1, M5[i % 5]) + K(-4.1, 0.6, 8.2, 5.4, 1, M5[(i * 3 + 2) % 5]))) + B("carree", "#2c4f7c", 8), N("carree", "#2c4f7c", 9));
  const terrazzo = large(A("carree", "#f3ece0", 15) + S("carree", 25, (x, y, a, i) => G(x, y, a, G(0, (i * 4) % 9 - 4, i * 47, P("M-3 -1.800 L1.600 -2.600 L3.200 1 L-1 2.600Z", ["#d9674a", "#3f7f78", "#e8b04a", "#6b6f8a", "#c98fa0"][i % 5])))) + B("carree", "#f3ece0", 9), N("carree", "#f3ece0", 10));
  const camouflage = large(A("rect", "#76844d", 14) + S("rect", 13, (x, y, a, i) => G(x, y, a, O((i % 2) * 2, (i % 3) * 2.5 - 2.5, 6.2, 3.3, ["#46522f", "#aba16a", "#2f3822"][i % 3], (i % 2 ? 18 : -16)))) + B("rect", "#46522f", 9), N("rect", "#76844d", 10));
  const arc = sym([["#ff5a5f", 34], ["#ff9f43", 31.2], ["#ffe14a", 28.4], ["#4cd07d", 25.6], ["#4aa8ff", 22.8]].map(([c, r]) => C(r, c, 3)).join("") + T("M81 106 L60 100", "#ff5a5f", 6) + R(80, 140, 6.5, "#ffffff") + R(89, 136, 8, "#ffffff") + R(98, 141, 6.5, "#ffffff") + K(74, 140, 30, 7.500, 3.7, "#ffffff"), T("M145 107 Q150 103 155 107", "#ff5a5f", 6));
  const sucre = large(A("pantos", "#ffffff", 14) + S("pantos", 15, (x, y, a) => G(x, y, a, P("M-5.500 7 L-1 7 L5.500 -7 L1 -7Z", "#e0313f"))) + T("M84 102 L60 95", "#ffffff", 9) + T("M80 97 L77 104 M71 94 L68 101 M63 92 L61 98", "#e0313f", 3.4), N("pantos", "#e0313f", 9));
  const paquerette = sym(T("M84 108 L60 101", "#4f9a4a", 6) + tour(32, 13, (x, y, a) => G(x, y, a, O(0, 0, 8, 5.4, "#ffffff") + T("M-5 0 H2", "#d5dcea", 1.3))) + C(24.5, "#f5b52a", 7) + tour(24.5, 22, (x, y, a, i) => R(x, y, 1.1, i % 2 ? "#d98912" : "#ffe08a")), T("M145 108 Q150 104 155 108", "#4f9a4a", 5));
  const coeur = sym(A("coeur", "#e5294b", 10) + H("coeur", "#ff9db0", 3) + B("coeur", "#e5294b", 7) + RE(0.35), N("coeur", "#e5294b", 8));
  const star = sym(A("etoile", "#e09a12", 13) + A("etoile", "#ffd23f", 9.5) + S("etoile", 20, (x, y, a, i) => R(x, y, i % 2 ? 1.1 : 1.9, "#fffbe0")) + T("M80 108 L60 101", "#e09a12", 7), T("M146 108 Q150 106 154 108", "#e09a12", 7));
  const trefle = sym(T("M92 140 Q84 152 72 153", "#1d5c2e", 5) + tour(0, 4, (x, y, a) => G(113, 117, a, P("M12 0 C16 -17 27 -25 36 -19 Q43 -12 37.500 0 Q43 12 36 19 C27 25 16 17 12 0Z", "#3aa64c", bord("#1d5c2e", 2.2)) + T("M22 0 H33 M27 -9 L31 -13 M27 9 L31 13", "#9ee59a", 1.8)), 45) + C(23, "#1d5c2e", 5) + T("M84 108 L60 101", "#1d5c2e", 6), T("M147 106 Q150 104 153 106", "#1d5c2e", 7));
  const boutons = large(A("octo", "#e9dcc3", 13) + A("octo", "#b99f73", 1.3, D(1.6, 1.4)) + S("octo", 8, (x, y, a, i) => R(x, y, 6.6, ["#b32b3f", "#24628c", "#d98a1f", "#3c7c50"][i % 4]) + R(x, y, 4.3, "none", 'stroke="#ffffff" stroke-width="1" opacity=".45"') + R(x - 1.6, y, 1.1, "#1b1d26") + R(x + 1.6, y, 1.1, "#1b1d26"), 0.5) + B("octo", "#e9dcc3", 8), N("octo", "#e9dcc3", 9));
  const zip = large(A("carree", "#1c2440", 17) + A("carree", "#33416e", 14) + A("carree", "#11162b", 6.4) + S("carree", 34, (x, y, a, i) => G(x, y, a, K(-1.5, i % 2 ? -3.4 : -1, 3, 4.4, 0.8, "#f1f4f8"))) + B("carree", "#1c2440", 9) + K(76.5, 116, 13, 13, 3, "#f0c04f", bord("#8a6312", 1.6)) + T("M80 120 H86", "#8a6312", 1.6) + R(83, 133, 3.600, "none", 'stroke="#f0c04f" stroke-width="2.600"') + K(79.8, 136.500, 6.400, 15, 2.6, "#f0c04f", bord("#8a6312", 1.4)) + R(83, 147, 1.3, "#8a6312"), N("carree", "#1c2440", 10));
  const pips = (x, y, l) => l.map(([a, b]) => R(x + a * 4.4, y + b * 4, 1.6, "#1b1d26")).join("");
  const domino = sym(A("rect", "#1b1d26", 9) + B("rect", "#1b1d26", 8) + K(79, 84, 67, 17, 4.5, "#fdfaf2", bord("#1b1d26", 2)) + T("M112.500 86 V99", "#1b1d26", 1.6) + pips(96, 92.5, [[-1, -1], [0, 0], [1, 1]]) + pips(129, 92.5, [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) + RE(0.25), N("rect", "#1b1d26", 8));
  const dentelle = sym(S("ronde", 17, (x, y, a) => G(x, y, a, R(0, -5, 4.8, "none", 'stroke="#ffffff" stroke-width="1.900"') + R(0, -5, 1.5, "#ffffff") + R(0, -11.2, 1.3, "#ffffff"))) + A("ronde", "#ffffff", 5) + S("ronde", 34, (x, y) => R(x, y, 0.9, "#c5b8d6")) + T("M84 107 L60 100", "#ffffff", 5), N("ronde", "#ffffff", 5));
  const timbre = sym(S("carree", 27, (x, y, a) => G(x, y, a, R(0, -6.4, 2.6, "#f9f1df"))) + A("carree", "#f9f1df", 13) + A("carree", "#d0473e", 2.4) + T("M76 90 Q80 86 84 90 T92 90 T100 90 M76 95 Q80 91 84 95 T92 95 T100 95 M76 100 Q80 96 84 100 T92 100", "#2f3b63", 1.5, 'opacity=".85"') + B("carree", "#d0473e", 7), N("carree", "#d0473e", 7));
  const PZ = ["#e4573d", "#f2b53d", "#3f9fd0", "#5bb974"];
  const puzzle = large(PZ.map((c, i) => A("carree", c, 14, D(25.2, 74.8, i * 25))).join("") + S("carree", 4, (x, y, a, i) => G(x, y, a, R(3, 0, 4.6, PZ[(i + 3) % 4]) + T("M0 -7 V-2.800 A4.600 4.600 0 1 1 0 2.800 V7", "#1b2233", 1.4))) + B("carree", "#3f9fd0", 8), N("carree", "#e4573d", 9));
  ajouter(1, [
    ["Damier", damier], ["Léopard", leopard], ["Zèbre", zebre], ["Tartan", tartan], ["À pois", pois], ["Vichy", vichy], ["Rotin", rotin], ["Liège", liege], ["Marbre", marbre],
    ["Tricot", tricot], ["Corde", corde], ["Cuir", cuir], ["Mosaïque", mosaique], ["Terrazzo", terrazzo], ["Camouflage", camouflage], ["Arc-en-ciel", arc], ["Sucre d'orge", sucre],
    ["Pâquerette", paquerette], ["Cœur", coeur], ["Star", star], ["Trèfle", trefle], ["Boutons", boutons], ["Fermeture", zip], ["Domino", domino], ["Dentelle", dentelle], ["Timbre", timbre], ["Puzzle", puzzle]
  ]);
}

// Les 100 montures, deuxième partie : 28 épiques. Chacune est un vrai objet ; quelques-unes ont un petit mouvement (classes m-… dans montures-2.css).
{
  const { sym, T, P, R, O, K, C, A, D, G, V, bord, B, N, RE, E, S, tour, trou, PL, ecarte, phases, rot, autour, ajouter } = Formes;
  const NOIR = "#171a22";

  // Jumelles : les prismes au-dessus, la molette de mise au point au milieu
  const jumelles = sym(T("M84 106 Q68 98 58 112", "#8a5a2b", 5) + P("M84 112 L93 73 Q95 66 103 66 L125 66 Q133 66 134 73 L141 112Z", "#2c303c", bord(NOIR, 2.5)) + K(98, 69, 32, 6, 3, "#4a5163") + T("M96 80 L93 94 M130 80 L133 94", "#555c6e", 2.4) +
    C(30.5, NOIR, 13) + C(31, "#3a404f", 8) + C(35, "#e0a63a", 1.8) + C(24.6, "#0b0d12", 2.6) + T("M90 104 A27 27 0 0 1 103 92", "#9fd8ff", 2.6, 'opacity=".85"') + RE(0.25),
    K(141, 98, 18, 25, 5, "#2c303c", bord(NOIR, 2.5)) + K(143.5, 82, 13, 23, 4, "#e0a63a", bord(NOIR, 2)) + T("M146 87 H154 M146 91.500 H154 M146 96 H154 M146 100.500 H154", "#8a5f14", 1.7));

  // Cassette : les deux bobines sont autour des yeux, et elles tournent
  const cassette = sym(PL(`M150.500 86 H75 Q65 86 65 96 V138 Q65 148 75 148 H150.500Z ${trou(20.5)}`, "#2b3046") + PL(`M150.500 90 H77 Q71 90 71 96 V133 H150.500Z ${trou(23)}`, "#fbf1dc") + T("M73 92.500 H150", "#e4573d", 3.4) + T("M72 96.800 H92 M134 96.800 H150", "#f2b53d", 3) + T("M74 128 H92 M134 128 H150", "#2fa39a", 3.4) +
    P("M150.500 148 V138 H93 L88 148Z", "#191d2e") + R(100, 143.5, 2, "#8b93a6") + R(140, 143.5, 1.6, "#8b93a6") + T("M150 86 H75 Q65 86 65 96 V138 Q65 148 75 148 H150", NOIR, 2.6) + R(70, 91, 1.4, "#8b93a6") + R(70, 143, 1.4, "#8b93a6") +
    C(24, "#1c2032", 7.5) + C(24, "#ffffff", 5) + rot("mv-tourne mv-lent", 24, autour(21.5, 6, (x, y, a) => G(x, y, a, K(-3, -2, 5, 4, 1, "#ffffff")))) + T("M65 104 L56 101", NOIR, 6),
    K(138.5, 107, 23, 17, 3, "#4a382b", bord("#1c2032", 1.8)) + T("M142 111 Q150 115 158 111", "#8d6a4c", 2));

  // Donut : le glaçage qui coule et les vermicelles
  const donut = sym(T("M84 107 L60 100", "#c27a38", 7) + C(29.5, "#b56c2e", 17) + C(29.5, "#e3a35c", 14) + C(29, "#ff84bb", 11) + tour(33.6, 12, (x, y, a, i) => R(x, y, i % 3 ? 3.4 : 2.2, "#ff84bb"), 8) + T("M89 105 A26.500 26.500 0 0 1 104 92", "#ffd3e6", 3) +
    tour(29, 15, (x, y, a, i) => G(x, y, i * 67, T("M-2.600 0 H2.600", ["#ffe14a", "#5fd0ff", "#ffffff", "#7be08c", "#8b5cff"][i % 5], 2.3)), 5), T("M147 108 Q150 106 153 108", "#b56c2e", 8));

  // Pastèque : l'écorce rayée, la chair et les pépins
  const pasteque = sym(T("M82 107 L60 100", "#1f6b34", 6.5) + C(33.5, "#1f6b34", 6.4) + tour(33.5, 13, (x, y, a) => G(x, y, a, T("M-2 -3.400 Q1.500 0 -2 3.400", "#5cb56a", 2.2))) + C(29.4, "#e2f3bd", 3.4) + C(25, "#f2485b", 7) + tour(25.3, 9, (x, y, a) => G(x, y, a, O(0, 0, 2.5, 1.5, "#2a1a1c")), 20) + RE(0.4), T("M146 108 Q150 104 154 108", "#1f6b34", 6.5));

  // Ananas : la couronne de feuilles sur le côté
  const feuille = (dx, h, l, c) => P(`M${dx - l} 2 Q${dx - l * 0.7} ${-h * 0.6} ${dx * 2} ${-h} Q${dx + l} ${-h * 0.5} ${dx + l} 2Z`, c, bord("#1d5c33", 1.2));
  const ananas = sym(T("M84 108 L60 103", "#c47f14", 6.5) + G(91, 95, -36, feuille(-8, 20, 4, "#2f8a48") + feuille(8, 20, 4, "#2f8a48") + feuille(-4, 29, 4.6, "#43a85c") + feuille(4, 29, 4.6, "#43a85c") + feuille(0, 36, 4.8, "#63c774")) +
    C(29.5, "#b8720f", 16) + C(29.5, "#f7bf3a", 13) + tour(29.5, 17, (x, y, a) => G(x, y, a, T("M-6 -5 L6 5 M-6 5 L6 -5", "#cf8a1c", 1.5))) + tour(29.5, 17, (x, y) => R(x, y, 1.4, "#8a5410"), 10.6), T("M145 108 Q150 105 155 108", "#b8720f", 9));

  // Hibou : les plumes autour des yeux, les aigrettes et le bec
  const hibou = sym(P("M76 104 Q62 84 60 60 Q78 66 100 88Z", "#6b4526", bord("#4a2d16", 2.4)) + T("M70 72 Q76 84 86 92", "#c99a63", 2.6) + tour(31, 19, (x, y, a, i) => G(x, y, a, O(0, 0, 8, 5.2, i % 2 ? "#8a5a33" : "#a9764a") + T("M-3 0 H5", "#5d3a1e", 1.2))) + C(26, "#f7e3bd", 4) + C(23, "#f29a1f", 3.6) + T("M80 112 L60 104", "#6b4526", 6.5),
    P("M141 106 Q150 97 159 106 Q157 121 150 130 Q143 121 141 106Z", "#f7b52e", bord("#a5660c", 2.4)) + T("M150 104 V118", "#fff0b8", 2));

  // Chat noir : les oreilles et les moustaches
  const chatnoir = sym(P("M80 104 L74 62 Q92 70 106 90Z", "#1f2029", bord("#1f2029", 5)) + P("M83 92 L80 72 Q90 78 96 88Z", "#ff9db0") + A("chat", "#1f2029", 13) + A("chat", "#b9e34a", 2.6, D(100, 0)) + T("M84 104 L60 97", "#1f2029", 7) + T("M76 128 L46 122 M77 135 L46 137 M80 142 L52 151", "#ffffff", 1.9) + RE(0.35),
    T("M144 108 Q150 103 156 108", "#1f2029", 9) + P("M145 104 H155 L150 110.500Z", "#ff9db0"));

  // Coccinelle : les élytres, la tête et les antennes au milieu
  const coccinelle = sym(T("M84 107 L60 100", "#1c1c24", 6) + C(29.5, "#8d1220", 17) + C(29.5, "#e8323f", 13.6) + tour(29.5, 9, (x, y, a, i) => R(x, y, i % 2 ? 4 : 3, "#1c1c24"), 12) + T("M90 103 A27 27 0 0 1 105 92", "#ffb0b0", 2.6),
    T("M147 100 Q142 86 135 84 M153 100 Q158 86 165 84", "#1c1c24", 2.4) + R(135, 84, 2.6, "#1c1c24") + R(165, 84, 2.6, "#1c1c24") + O(150, 107, 9.5, 9, "#1c1c24") + R(146.4, 105, 2.3, "#ffffff") + R(153.6, 105, 2.3, "#ffffff") + R(146.8, 105.4, 1, "#1c1c24") + R(153.2, 105.4, 1, "#1c1c24"));

  // Cactus : les bras, les épines et une fleur
  const cactus = sym(T("M80 122 H69 V104", "#2b7540", 13) + T("M80 122 H69 V104", "#47a862", 9.5) + T("M69 122 V104", "#2b7540", 1.6) + C(29.5, "#2b7540", 16.5) + C(29.5, "#47a862", 13) + C(32, "#2b7540", 1.5) + C(27, "#2b7540", 1.5) + tour(29.5, 16, (x, y, a) => G(x, y, a, T("M0 0 L3 -2.600 M0 0 L3.600 0 M0 0 L3 2.600", "#ffffff", 1.2))) +
    T("M64 112 l-5 -2 M64 118 l-5 1", "#ffffff", 1.3) + G(96, 87, 0, autour(6, 6, (x, y, a) => O(x, y, 5, 3.6, "#ff6fae", a)) + R(0, 0, 3.6, "#ffd84a")) + R(69, 99, 0.1, "#fff"), T("M146 110 Q150 107 154 110", "#2b7540", 9) + T("M146 110 Q150 107 154 110", "#47a862", 5.5));

  // Citrouille : creusée, avec la bougie qui éclaire dedans
  const PEPO = "M113 85 Q124 79 134 85 Q150 92 150 117 Q149 143 134 149 Q123 154 113 149 Q103 154 92 149 Q77 143 76 117 Q76 92 92 85 Q102 79 113 85Z";
  const citrouille = sym(T("M78 106 L60 100", "#3f7a36", 6) + T("M92 84 Q74 82 72 70 Q75 63 81 69 Q82 75 76 75", "#3f7a36", 2.6) + PL(`${PEPO} ${trou(21.5)}`, "#f28a1e", bord("#a84a08", 2.6)) + T("M93 86 Q81 100 82 118 Q82 136 93 148 M133 86 Q145 100 144 118 Q144 136 133 148 M104 84 Q99 88 98 97 M122 84 Q127 88 128 97 M104 150 Q99 146 98 137 M122 150 Q127 146 128 137", "#c9600c", 2.4) + P("M107 87 Q106 78 97 73 L105 67 Q117 73 118 87Z", "#4f9a44", bord("#27521f", 2)) + C(21.8, "#ffe14a", 3.4, 'class="mv-bougie"'),
    T("M147 108 Q150 106 153 108", "#a84a08", 8) + P("M145.500 124 L150 115 L154.500 124Z", "#ffe14a", bord("#a84a08", 1.4)));

  // Guirlande : le fil torsadé et les ampoules qui s'allument l'une après l'autre
  const AMP = ["#ff4b4b", "#ffd23f", "#45d06f", "#4aa8ff", "#ff7ac8"];
  const guirlande = sym(T("M84 104 Q70 108 60 98", "#1f5a34", 4) + A("carree", "#1f5a34", 6.5) + S("carree", 34, (x, y, a) => G(x, y, a, T("M-1.800 -2 L1.800 2", "#5fae74", 1.5))) + S("carree", 12, (x, y, a, i) => (x > 141 ? "" : G(x, y, a, K(-2.2, -7, 4.4, 4.5, 1.2, "#d9b45a") + O(0, -11.4, 3.9, 5.6, AMP[i % 5]) + O(-1.2, -13, 1, 1.7, "#ffffff", 0, 'opacity=".8"'))), 0.4) + phases(3, "mv-allume mv-a", k => S("carree", 12, (x, y, a, i) => (x > 141 || i % 3 !== k ? "" : G(x, y, a, O(0, -11.4, 3.9, 5.6, "#ffffff"))), 0.4)),
    T("M143 108 Q150 114 157 108", "#1f5a34", 5) + K(147.8, 111, 4.4, 4, 1.2, "#d9b45a") + O(150, 119, 4, 5.6, "#ffd23f") + O(150, 119, 4, 5.6, "#ffffff", 0, 'class="mv-allume mv-a1"'));

  // Cadeau : le papier, le ruban et le gros nœud
  const cadeau = sym(ecarte(A("carree", "#8e1426", 15.5) + A("carree", "#e0304a", 12) + S("carree", 22, (x, y, a, i) => R(x, y, i % 2 ? 1.5 : 2.2, "#ffd9df")) + S("carree", 4, (x, y, a) => G(x, y, a, K(-4, -7.6, 8, 15.2, 0, "#ffcf4a") + K(-1.2, -7.6, 2.4, 15.2, 0, "#fff0b8")), 0.5) + B("carree", "#8e1426", 7)),
    P("M150 106 Q136 88 127 96 Q122 106 131 113 Q141 116 150 106Z", "#ffcf4a", bord("#b27a10", 2.2)) + P("M150 106 Q164 88 173 96 Q178 106 169 113 Q159 116 150 106Z", "#ffcf4a", bord("#b27a10", 2.2)) + P("M148 108 L139 126 L145 124 L148 130 L151 111Z", "#f0b52a", bord("#b27a10", 1.8)) + P("M152 108 L161 126 L155 124 L152 130 L149 111Z", "#f0b52a", bord("#b27a10", 1.8)) + O(136, 104, 4, 3, "#e09a1a", -20) + O(164, 104, 4, 3, "#e09a1a", 20) + K(144.5, 100, 11, 12, 4, "#ffe08a", bord("#b27a10", 2)));

  // Château fort : la tour, les créneaux, le drapeau et le pont-levis
  const chateau = sym(T("M66 112 L56 109", "#6b7385", 7) + ecarte(A("carree", "#6b7385", 15) + A("carree", "#a9b2c3", 12) + S("carree", 24, (x, y, a, i) => G(x, y, a, T(i % 2 ? "M0 -5.500 V0" : "M0 0 V5.500", "#7d879b", 1.3))) + A("carree", "#7d879b", 1.2) + [89, 101, 113, 125, 137].map(x => K(x - 4, 79, 8, 10, 1, "#a9b2c3", bord("#6b7385", 1.6))).join(""), -1) +
    K(62, 80, 18, 66, 2, "#c2c9d6", bord("#6b7385", 2.2)) + [62, 69, 76].map(x => K(x - 1.5, 73, 6, 9, 1, "#c2c9d6", bord("#6b7385", 1.8))).join("") + K(68.5, 94, 5, 10, 2.5, "#3b4254") + K(68.5, 120, 5, 10, 2.5, "#3b4254") + T("M71 73 V56", "#6b7385", 2) + V("mv-drapeau", P("M71 55 Q61 58 52 56 L55 61.500 L52 67 Q61 69 71 66Z", "#e0304a")),
    K(141, 104, 18, 14, 1, "#8a5a2b", bord("#55340f", 2)) + T("M145.500 105 V117 M150 105 V117 M154.500 105 V117", "#55340f", 1.4));

  // Pirate : le cache-œil d'un côté, la longue-vue de l'autre
  const crane = O(113, 113, 11, 10, "#f7f3e8") + K(107, 119, 12, 8, 2.5, "#f7f3e8") + O(108.8, 114, 2.9, 3.3, NOIR) + O(117.2, 114, 2.9, 3.3, NOIR) + P("M111.600 119.500 L113 117 L114.400 119.500Z", NOIR) + T("M111 122.500 V126.500 M115 122.500 V126.500", NOIR, 1.3) + T("M98 133 L128 141 M128 133 L98 141", "#f7f3e8", 3.4);
  const pirate = T("M58 92 L92 100 M136 99 Q190 74 244 84", "#26212a", 5) + P("M85 101 Q113 86 141 101 Q145 134 113 147 Q81 134 85 101Z", "#26212a", bord("#0f0d12", 2.4)) + `<path d="M89 104 Q113 91 137 104 Q140 130 113 142 Q86 130 89 104Z" fill="none" stroke="#6b6274" stroke-width="1.500" stroke-dasharray="4 3"/>` + crane +
    `<g transform="translate(74 0)">` + C(33, "#6e4410", 5) + C(29.5, "#c98f2c", 9) + C(32, "#ffe2a0", 1.8) + C(25, "#6e4410", 2.6) + C(22.4, "#e5b04c", 2.2) + tour(29.5, 10, (x, y) => R(x, y, 1.6, "#6e4410")) + T("M91 105 A25 25 0 0 1 103 94", "#fff6d8", 2.4) + "</g>" + T("M219 108 L240 101", "#c98f2c", 6) + T("M141 108 Q148 104 156 108", "#6e4410", 6);

  // Astronaute : le casque, la visière dorée, les tuyaux
  const astronaute = sym(T("M80 122 Q64 124 58 108", "#8b95a8", 9) + T("M80 122 Q64 124 58 108", "#e9eef6", 6, 'stroke-dasharray="1.500 4.500"') + C(30, "#8b95a8", 15.5) + C(30, "#f4f7fb", 12.5) + C(35, "#c3cddc", 2) + C(23.2, "#f2b233", 3.6) + K(75, 96, 10, 13, 3, "#e0394f", bord("#8b95a8", 1.6)) + tour(30.4, 3, (x, y, a, i) => R(x, y, 2.8, ["#4aa8ff", "#e0394f", "#45d06f"][i]), 65) +
    T("M88 92 L78 72", "#8b95a8", 2.4) + R(78, 71, 3.6, "#ffcf4a", 'class="mv-allume2"') + T("M92 103 A25 25 0 0 1 105 92.500", "#ffffff", 3), K(143, 104, 14, 12, 3, "#f4f7fb", bord("#8b95a8", 2)) + T("M147 108 H153 M147 112 H153", "#4a6fd0", 1.8));

  // Robot : la tôle, les vis, l'antenne qui clignote et la grille qui parle
  const robot = sym(K(58, 106, 14, 20, 3, "#5f6f86", bord("#33405a", 2)) + T("M63 109 V123 M67.500 109 V123", "#33405a", 1.6) + T("M72 116 H80", "#33405a", 5) + T("M94 92 V74", "#33405a", 3) + R(94, 71, 5, "#ff4b4b", bord("#33405a", 1.6)) + R(94, 71, 3.4, "#ffd3d3", 'class="mv-allume2"') + ecarte(A("carree", "#33405a", 16) + A("carree", "#a4b4ca", 12.5) + S("carree", 4, (x, y) => "", 0) + [[86, 97], [140, 97], [86, 137], [140, 137]].map(([x, y]) => R(x, y, 3, "#5f6f86") + T(`M${x - 1.6} ${y - 1.6} L${x + 1.6} ${y + 1.6}`, "#dbe4f0", 1.2)).join(""), -1) + `<rect x="89.500" y="101.500" width="45" height="31" rx="6" fill="none" stroke="#3fe3ff" stroke-width="2.600" class="mv-led"/>`,
    K(144.5, 102, 11, 20, 2, "#33405a") + [105, 110, 115].map((y, i) => K(147, y, 6, 3, 1, "#3fe3ff", `class="mv-allume2" style="animation-delay:-${i * 0.3}s"`)).join(""));

  // Manette : les deux sticks sont autour des yeux
  const manette = sym(PL(`M150.500 91 Q134 85 106 85 Q74 84 65 108 L55 138 Q51 155 65 156 Q76 156 87 144 Q100 151 113 151 Q129 151 137 141 Q142 136 150.500 136Z ${trou(21.5)}`, "#6a4be0") + T("M150 91 Q134 85 106 85 Q74 84 65 108 L55 138 Q51 155 65 156 Q76 156 87 144 Q100 151 113 151 Q129 151 137 141 Q142 136 150 136", "#33208a", 3) + T("M70 100 Q80 90 104 90", "#a591ff", 2.6) + P("M80 88 Q84 78 98 79 L108 80 L108 85 Q90 85 80 88Z", "#33208a") + C(24.8, "#20163f", 7) + C(24.8, "#4d4370", 1.6)) +
    K(70.5, 113.5, 14, 5, 1.4, "#f3efff") + K(75, 109, 5, 14, 1.4, "#f3efff") + R(222.5, 109, 2.9, "#ffd23f") + R(216.4, 116, 2.9, "#4aa8ff") + R(228.6, 116, 2.9, "#ff5a6b") + R(222.5, 123, 2.9, "#4fdc86") + K(141, 104, 7, 3.4, 1.7, "#d9d0ff") + K(152, 104, 7, 3.4, 1.7, "#d9d0ff") + R(150, 116, 4, "#ffffff", 'class="mv-led"');

  // Piano : le clavier fait le tour de l'œil
  const NOIRES = [1, 1, 0, 1, 1, 1, 0];
  const piano = sym(T("M80 107 L60 100", "#17181f", 7) + C(29, "#17181f", 16) + C(28.6, "#fdfbf4", 12.6) + tour(28.6, 21, (x, y, a) => G(x, y, a, T("M-6 0 H6", "#a7a9b5", 1))) + tour(31, 21, (x, y, a, i) => (NOIRES[i % 7] ? G(x, y, a, K(-4, -2, 8, 4, 0.8, "#17181f")) : ""), 0) + C(36, "#d9a43c", 1.6), T("M146 108 Q150 105 154 108", "#17181f", 8) + P("M150 91 V104 M150 91", "#17181f") + T("M151.500 104 V91 Q157 92 157 97", "#17181f", 2) + O(149, 104.5, 3.2, 2.4, "#17181f", -18));

  // Popcorn : le cornet rayé et le maïs qui déborde
  const grain = (x, y, s, cl = "") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cl}">${R(-4, 1, 4.6, "#fff3cf")}${R(3.6, 1.4, 4.8, "#ffe9ad")}${R(0, -3.6, 5, "#fffaf0")}${T("M-2 0 Q0 2.500 2.600 0", "#e8b84a", 1.6)}</g></g>`;
  const popcorn = sym(ecarte(A("carree", "#ffffff", 14) + S("carree", 16, (x, y, a) => G(x, y, a, K(-2.9, -7, 5.8, 14, 0, "#e0303f"))) + B("carree", "#e0303f", 7) + T("M83 110 L83 128", "#ffffff", 0.1)) + grain(78, 91, 1) + grain(90, 88, 1.15) + grain(103, 86, 1.05) + grain(116, 87, 1.2) + grain(130, 87, 1.05) + grain(141, 91, 0.9) + grain(72, 74, 0.8, "mv-pop") + grain(123, 74, 0.7, "mv-pop mv-pop2"), T("M143 110 Q150 105 157 110", "#e0303f", 8));

  // Clap : la barre du haut claque
  const barre = (x, y) => K(x, y, 70, 10, 2, "#17181f") + [0, 1, 2, 3].map(i => P(`M${x + 5 + i * 17} ${y + 10} L${x + 12 + i * 17} ${y} H${x + 20 + i * 17} L${x + 13 + i * 17} ${y + 10}Z`, "#ffffff")).join("");
  const clap = sym(A("rect", "#17181f", 11) + T("M82 108 L60 101", "#17181f", 7) + barre(78, 90) + `<g transform="translate(78 89)"><g class="mv-clap">${barre(0, -10)}</g></g>` + R(81.5, 90, 2.4, "#d9a43c") + T("M90 136 H106 M112 136 H120 M126 136 H136", "#ffffff", 1.6, 'opacity=".8"') + RE(0.25), N("rect", "#17181f", 9));

  // Bouée : les quatre bandes rouges et la corde
  const bouee = sym(T("M80 107 L60 100", "#e0303f", 6.5) + tour(35, 4, (x, y, a) => G(x, y, a, T("M-2 -12 Q7 0 -2 12", "#d9b36a", 2.6)), 0) + C(29, "#b9c6d8", 16) + C(29, "#ffffff", 13.6) + C(29, "#e0303f", 13.6, D(12, 13, 6.5)) + T("M90 103 A27 27 0 0 1 104 92", "#ffffff", 2.4, 'opacity=".6"') + tour(29, 4, (x, y, a) => G(x, y, a, T("M-7 0 H7", "#d9b36a", 2.4)), 45), T("M146 108 Q150 105 154 108", "#e0303f", 8));

  // Vélo : les roues tournent
  const velo = sym(T("M84 104 L70 96 L58 99", "#c9ced8", 3.4) + T("M66 97 L56 99.500", "#17181f", 6) + C(31.5, "#17181f", 6) + C(31.5, "#4b505e", 1.4, 'stroke-dasharray="2 2.500"') + C(27, "#d5dbe5", 2.6) + rot("mv-tourne", 30, autour(24.8, 18, (x, y, a, i) => G(x, y, a + (i % 2 ? 14 : -14), T("M-3 0 H2.500", "#aeb6c4", 1.2)), 0) + K(-3, -30, 6, 4.5, 1, "#ff9f2e")) + C(22.6, "#d5dbe5", 1.4),
    T("M143 116 L150 97 L157 116 M143 116 L157 116", "#e0303f", 4) + T("M150 97 V92", "#c9ced8", 2.6) + P("M142 88 Q150 85 158 88 Q159 92 154 92 H146 Q141 92 142 88Z", "#17181f"));

  // Gousset : la montre de gilet, sa chaîne et la trotteuse
  const gousset = sym(T("M80 104 L58 95", "#b27d1c", 5, 'stroke-dasharray="3.500 6"') + T("M80 104 L58 95", "#ffd873", 2.4, 'stroke-dasharray="3.500 6"') + G(90, 92, -42, K(-3.5, -13, 7, 9, 1.5, "#e0a93a", bord("#8a5f14", 1.4)) + R(0, -17, 5, "none", 'stroke="#e0a93a" stroke-width="2.600"')) + C(33, "#8a5f14", 7) + C(33, "#f0bf52", 4.6) + C(25.8, "#fffaf0", 8.6) + tour(27, 12, (x, y, a, i) => G(x, y, a, T(i % 3 ? "M0 0 H1.800" : "M-1.800 0 H2.400", "#2a2320", i % 3 ? 1.3 : 2.4))) +
    rot("mv-tic", 30, T("M0 -21.600 V-29", "#e0303f", 2)) + T("M89 101 A29 29 0 0 1 102 89.500", "#fff3c4", 2), T("M146 107 Q150 103 154 107", "#8a5f14", 6.5) + T("M146 107 Q150 103 154 107", "#f0bf52", 3.6));

  // Palette : les tas de peinture et le pinceau
  const palette = sym(T("M82 112 L52 100", "#a8743c", 4.4) + T("M54 101 L48 98.500", "#c9ced8", 5) + P("M48 95 Q36 92 34 99 Q40 103 47 102Z", "#3d7fe0") + PL(`M113 80 C139 79 150 92 148 112 C147 128 134 134 134 144 C133 154 122 153 112 153 C88 152 74 138 75 117 C76 95 91 81 113 80Z ${trou(21.5)}`, "#f0cf9c", bord("#8a5a2b", 2.4)) +
    [[89, 98, 6, "#e0303f"], [104, 88, 5.4, "#ff9f2e"], [120, 87.5, 5.6, "#ffe14a"], [134, 95, 5.4, "#4fc46a"], [84, 114, 5.2, "#8b5cff"], [88, 131, 5.8, "#3d7fe0"], [101, 143, 5.4, "#ffffff"]].map(([x, y, r, c]) => R(x, y, r, c) + R(x + r * 0.7, y + r * 0.6, r * 0.45, c) + R(x - r * 0.3, y - r * 0.35, r * 0.25, "#ffffff", 'opacity=".7"')).join("") + O(119, 146, 5, 3.4, "#c08a48", 0, bord("#8a5a2b", 1.6)), T("M147 108 Q150 106 153 108", "#8a5a2b", 6));

  // Origami : la feuille pliée et la grue en papier
  const OG = ["#ff8a6b", "#ffb199", "#f26a4c", "#ffd2c2"];
  const pli = (a, r) => `${Formes.n1(113 + r * Math.cos(a * Math.PI / 180))} ${Formes.n1(117 + r * Math.sin(a * Math.PI / 180))}`;
  const origami = sym(T("M82 108 L60 101", "#f26a4c", 5) + Array.from({ length: 12 }, (_, i) => { const e = k => (k % 2 ? 31.6 : 36.4), a = i * 30; return P(`M${pli(a, e(i))} L${pli(a + 30, e(i + 1))} L${pli(a + 30, 22.4)}Z`, OG[i % 4], bord("#ffffff", 0.5)) + P(`M${pli(a, e(i))} L${pli(a + 30, 22.4)} L${pli(a, 22.4)}Z`, OG[(i + 1) % 4], bord("#ffffff", 0.5)); }).join("") +
    G(76, 84, -8, P("M-3 2 L-18 -14 L6 -4Z", "#7ec8ff") + P("M-3 2 L6 -4 L14 -20 L12 0Z", "#b9e2ff") + P("M-3 2 L12 0 L2 9Z", "#4ea6ec") + P("M-3 2 L-16 8 L2 9Z", "#9bd4ff") + P("M12 0 L23 -8 L20 -3 L8 5Z", "#4ea6ec")), P("M144 106 L150 101 L156 106 L150 113Z", "#ffb199") + P("M144 106 L150 101 L150 113Z", "#f26a4c"));

  // Paon : la roue de plumes sur les côtés
  const plume = (a, l) => G(113, 117, a, T(`M26 0 H${l}`, "#1f7a5a", 2) + O(l + 4, 0, 12, 8, "#2f9a6a") + O(l + 5, 0, 8.4, 5.8, "#e2b33c") + O(l + 6, 0, 5.6, 4.2, "#1fa0c4") + O(l + 7, 0, 2.8, 2.4, "#1d2470"));
  const paon = sym(plume(140, 36) + plume(262, 34) + plume(162, 42) + plume(238, 39) + plume(186, 47) + plume(212, 45) + C(28, "#0f4a63", 11) + C(28, "#1fa0c4", 7.4) + tour(28, 20, (x, y) => R(x, y, 1.3, "#ffd873")) + C(23, "#e2b33c", 1.8),
    T("M141 110 Q150 103 159 110", "#0f4a63", 8) + T("M141 110 Q150 103 159 110", "#1fa0c4", 4.6) + T("M150 100 V88 M149 100 L144 89 M151 100 L156 89", "#1f7a5a", 1.6) + R(150, 87, 2.2, "#1fa0c4") + R(144, 88, 2.2, "#1fa0c4") + R(156, 88, 2.2, "#1fa0c4") + P("M146 101 Q150 97 154 101 L150 111Z", "#1d2470"));

  // Relief : les lunettes en carton du cinéma, un œil rouge et un œil cyan
  const relief = `<rect x="88" y="99" width="50" height="35" rx="3" fill="#ff2b3d" opacity=".42"/><rect x="162" y="99" width="50" height="35" rx="3" fill="#12c8ff" opacity=".42"/>` + sym(PL(`M150.500 88 H70 Q64 88 64 94 V136 Q64 144 72 144 H132 Q140 144 143 132 Q146 126 150.500 126Z M88 102 Q88 99 91 99 H135 Q138 99 138 102 V131 Q138 134 135 134 H91 Q88 134 88 131Z`, "#fbf7ee") + T("M150 88 H70 Q64 88 64 94 V136 Q64 144 72 144 H132 Q140 144 143 132 Q146 126 150 126", "#c9bfa8", 1.8) + P("M64 96 L46 90 V112 L64 126Z", "#ece4d2", bord("#c9bfa8", 1.6)) + RE(0.5)) +
    T("M70 91.500 H94 M106 91.500 H140", "#ff2b3d", 2.2) + T("M160 91.500 H194 M206 91.500 H230", "#12b4e6", 2.2) + R(76, 114, 5.5, "#ff2b3d") + R(224, 114, 5.5, "#12b4e6") + P("M74.500 111 L79 114 L74.500 117Z", "#ffffff") + P("M225.500 111 L221 114 L225.500 117Z", "#ffffff");

  // Ski : le masque, la sangle, et la montagne dans le reflet
  const ski = P("M84 94 Q113 84 150 90 Q187 84 216 94 Q224 116 214 136 Q196 149 174 144 Q162 141 158 131 Q150 122 142 131 Q138 141 126 144 Q104 149 86 136 Q76 116 84 94Z", "#ff9a3d", 'opacity=".34"') + P("M88 130 L100 112 L107 121 L117 104 L132 128 L126 140 Q104 144 90 134Z", "#ffffff", 'opacity=".2"') + sym(P("M80 98 L52 92 V122 L78 128Z", "#e0303f", bord("#8e1426", 2)) + T("M78 107 L53 101 M77 116 L53 111", "#ffffff", 3.4)) +
    T("M84 94 Q113 84 150 90 Q187 84 216 94 Q224 116 214 136 Q196 149 174 144 Q162 141 158 131 Q150 122 142 131 Q138 141 126 144 Q104 149 86 136 Q76 116 84 94Z", "#1b2338", 11) + T("M84 94 Q113 84 150 90 Q187 84 216 94 Q224 116 214 136 Q196 149 174 144 Q162 141 158 131 Q150 122 142 131 Q138 141 126 144 Q104 149 86 136 Q76 116 84 94Z", "#f4f7fb", 6.5) + T("M196 100 L206 122 M186 98 L192 110", "#ffffff", 4, 'opacity=".55"');

  ajouter(2, [
    ["Jumelles", jumelles], ["Cassette", cassette], ["Donut", donut], ["Pastèque", pasteque], ["Ananas", ananas], ["Hibou", hibou], ["Chat noir", chatnoir], ["Coccinelle", coccinelle], ["Cactus", cactus], ["Citrouille", citrouille],
    ["Guirlande", guirlande], ["Cadeau", cadeau], ["Château fort", chateau], ["Pirate", pirate], ["Astronaute", astronaute], ["Robot", robot], ["Manette", manette], ["Piano", piano], ["Popcorn", popcorn], ["Clap", clap],
    ["Bouée", bouee], ["Vélo", velo], ["Gousset", gousset], ["Palette", palette], ["Origami", origami], ["Paon", paon], ["Relief", relief], ["Ski", ski]
  ]);
}

// Les 100 montures, troisième partie : 11 légendaires et 6 mythiques, qui bougent toutes (classes m-… dans montures-2.css).
{
  const { n1, sym, T, P, R, O, K, C, A, D, G, V, bord, RE, E, S, tour, trou, PL, ecarte, phases, rot, autour, ajouter } = Formes;
  const pol = (r, a, x = 113, y = 117) => `${n1(x + r * Math.cos(a * Math.PI / 180))} ${n1(y + r * Math.sin(a * Math.PI / 180))}`;
  const miroir = g => `<g transform="matrix(-1 0 0 1 300 0)">${g}</g>`;
  const ici = (x, y, cl, g, st = "") => `<g transform="translate(${x} ${y})"><g class="${cl}"${st ? ` style="${st}"` : ""}>${g}</g></g>`;

  // ================================================================ légendaires
  // Grande roue : les nacelles tournent et restent droites
  const NAC = ["#ff5a5f", "#ffd23f", "#4fd08a", "#4aa8ff", "#b06bff", "#ff9f43", "#ff7ac8", "#41d6d0"];
  const nacelle = c => T("M0 -6 V-2", "#ffffff", 1.3) + P("M-5 -1.500 H5 L4 4.600 Q0 6.400 -4 4.600Z", c, bord("#2a1a63", 1.2)) + P("M-5.600 -1.500 Q0 -7 5.600 -1.500Z", "#ffffff", bord("#2a1a63", 1.1));
  const treillis = Array.from({ length: 24 }, (_, i) => `M${pol(25.5, i * 15)} L${pol(32.5, i * 15 + 7.5)} L${pol(25.5, i * 15 + 15)}`).join(" ");
  const roue = sym(ecarte(T("M98 143 L86 157 M128 143 L140 157 M82 157 H144", "#2a1a63", 4) + T("M98 143 L86 157 M128 143 L140 157", "#c9bcff", 1.6) + C(29, "#2a1a63", 12) + T(treillis, "#a895ff", 1.4) + C(32.6, "#ffffff", 2.4) + C(25.4, "#ffffff", 2.2) + phases(3, "mv-et mv-t", k => tour(29, 16, (x, y, a, i) => (i % 3 === k ? R(x, y, 1.7, i % 2 ? "#ffd23f" : "#ff8fc6") : ""))) +
    rot("mv-tourne mv-roue", 42, autour(33.5, 8, (x, y, a, i) => ici(x, y, "mv-tourne mv-roue mv-envers", '<circle r="8" fill="none"/>' + nacelle(NAC[i]))))) + T("M80 104 L60 97", "#2a1a63", 6) + P("M46 112 L57 98 L68 112Z", "#ff5a5f", bord("#2a1a63", 1.8)) + P("M53 112 L57 98 L61 112Z", "#ffffff") + K(48.5, 112, 17, 13, 1, "#ffe9ad", bord("#2a1a63", 1.8)) + K(54, 117, 6, 8, 1, "#2a1a63"),
    T("M137 98 Q150 107 163 98", "#ffffff", 1.4) + [[142, 100.5, "#ff5a5f"], [150, 102.5, "#ffd23f"], [158, 100.5, "#4aa8ff"]].map(([x, y, c]) => P(`M${x - 3.2} ${y} H${x + 3.2} L${x} ${y + 6.500}Z`, c)).join(""));

  // Petit train : il fait le tour des verres et passe sous la montagne
  const loco = K(-5.4, -8, 10.8, 8, 2, "#e0303f", bord("#3a1016", 1.3)) + K(-3.9, -1, 7.8, 10, 3.6, "#2a3145", bord("#11151f", 1.2)) + R(0, 5, 2.3, "#ffd23f") + T("M-3.600 0.600 H3.600", "#ffd23f", 1.6);
  const wagon = c => K(-5, -5.8, 10, 11.6, 1.8, c, bord("#2b1d14", 1.3));
  const surRail = (a, g) => G(n1(30 * Math.cos(a * Math.PI / 180)), n1(30 * Math.sin(a * Math.PI / 180)), a, g);
  const sapin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${P("M0 -16 L6 -6 H3.500 L8 2 H-8 L-3.500 -6 H-6Z", "#1f7a4a", bord("#0f4a2b", 1.4))}${P("M0 -16 L3 -11 H-3Z", "#ffffff")}</g>`;
  const train = sym(T("M82 104 L60 97", "#7a4b28", 6) + C(30, "#54402f", 15) + C(30, "#8d755c", 12) + tour(30, 26, (x, y, a) => G(x, y, a, K(-6, -1.4, 12, 2.8, 0.8, "#5b341b"))) + C(26.6, "#e6ebf3", 1.8) + C(33.4, "#e6ebf3", 1.8) + O(83, 97, 7.5, 3.6, "#17110c") + O(83, 138, 7.5, 3.6, "#17110c") +
    rot("mv-tourne mv-train", 40, [["#2f9a5a", -29], ["#3d7fe0", -58], ["#f2a52a", -87]].map(([c, a], i) => surRail(a, wagon(c) + (i === 0 ? R(-1.6, -2, 2.2, "#ffd23f") + R(1.6, 1.8, 2.2, "#ff7ac8") : i === 1 ? K(-3, -3.6, 6, 7, 1, "#ffffff") + T("M0 -3.600 V3.400 M-3 0 H3", "#e0303f", 1.4) : T("M-3 -3 H3 M-3 0 H3 M-3 3 H3", "#8a5a10", 1.5)))).join("") + surRail(0, loco) + [-12, -26, -42].map((a, i) => surRail(a, ici(7, 0, `mv-fumee mv-u${i}`, R(0, 0, 4.6, "#ffffff")))).join("")) +
    P("M54 142 Q58 118 68 104 L76 92 L83 100 L90 96 Q92 106 91 117 Q92 130 92 142Z", "#6c7f95", bord("#33425a", 2)) + P("M68 104 L76 92 L83 100 L90 96 Q91.500 101 91.500 106 L86 104 L81 110 L75 103Z", "#ffffff") + sapin(64, 138, 0.95) + sapin(78, 141, 1.15),
    K(141, 103, 18, 12, 1.5, "#a9764a", bord("#5b341b", 1.8)) + P("M145 115 Q145 108 150 108 Q155 108 155 115Z", "#5b341b") + T("M140 103 H160", "#e6ebf3", 2.2));

  // Boule à neige : la neige tombe devant les yeux
  const boule = sym(T("M84 108 L60 101", "#a8323e", 6.5) + C(28.5, "#5f8fbd", 7) + C(28.5, "#d8efff", 4) + P("M94 136 Q104 131 113 135 Q122 130 132 136 A27 27 0 0 1 94 136Z", "#ffffff") + P("M97 124 L103 137 H91Z", "#1f7a4a") + P("M97 119 L101.500 128 H92.500Z", "#2f9a5a") + K(122, 128, 10, 8.4, 0.6, "#e8b04a") + P("M120 129 L127 122.500 L134 129Z", "#c4303f") + K(125.4, 131.4, 3, 5, 0.4, "#5b341b") +
    [[98, 98, 1.6], [104, 95, 1.2], [110, 93, 1.8], [116, 95, 1.3], [122, 94, 1.7], [128, 98, 1.3], [107, 97, 1.1], [119, 98, 1.2]].map(([x, y, r], i) => R(x, y, r, "#ffffff", `class="mv-flocon" style="animation-delay:-${n1(i * 0.77 % 3.4)}s"`)).join("") + P("M89 142 H137 L142 157 H84Z", "#a8323e", bord("#6b1824", 2)) + T("M88 148.500 H138", "#ffcf4a", 2.6) + K(105, 146, 16, 6, 1.5, "#ffe9ad", bord("#b27a10", 1)) +
    P("M88 101 Q92 84 113 83.500 Q134 84 138 101 Q132 94 126 97 Q120 90 113 95 Q106 90 100 96 Q94 94 88 101Z", "#ffffff", bord("#bcdcf0", 1.4)) + T("M93 110 A21 21 0 0 1 98 103", "#ffffff", 2.6, 'opacity=".9"'), T("M142 110 Q150 104 158 110", "#a8323e", 7.5) + T("M144 107 Q150 102.500 156 107", "#ffffff", 3));

  // Aurore : les voiles de lumière au-dessus de la montagne
  const rideau = (a, h, c, k) => { const t = a * Math.PI / 180; return `<g transform="translate(${n1(113 + 33 * Math.cos(t))} ${n1(117 + 33 * Math.sin(t))}) rotate(${n1((a - 270) * 0.6)})"><g class="mv-voile mv-v${k}">${K(-5, -h, 10, h + 3, 5, c, 'opacity=".32"')}${K(-3.4, -h * 0.72, 6.8, h * 0.72 + 3, 3.4, c, 'opacity=".55"')}${K(-1.8, -h * 0.42, 3.6, h * 0.42 + 3, 1.8, "#eafff5", 'opacity=".85"')}</g></g>`; };
  const aurore = sym([[176, 26, "#3bf0a8"], [192, 33, "#46d7ff"], [207, 38, "#3bf0a8"], [221, 36, "#9b6bff"], [235, 34, "#3bf0a8"], [249, 27, "#46d7ff"], [263, 23, "#ff7ad9"], [277, 19, "#3bf0a8"], [291, 16, "#9b6bff"], [305, 14, "#46d7ff"]].map(([a, h, c], i) => rideau(a, h, c, i % 3)).join("") + T("M82 110 L60 105", "#0b1a3d", 6.5) + C(29.5, "#0b1a3d", 15) + C(29.5, "#3bf0a8", 8, D(24, 26) + ' class="mv-flux" opacity=".8"') + C(31, "#9b6bff", 5, D(16, 34, 20) + ' class="mv-flux mv-flux2" opacity=".85"') + C(27, "#46d7ff", 3, D(12, 21) + ' class="mv-flux" opacity=".9"') +
    phases(3, "mv-et mv-t", k => tour(29.5, 11, (x, y, a, i) => (i % 3 === k ? R(x, y, i % 2 ? 0.9 : 1.5, "#ffffff") : ""), 9)) + P("M80 132 L89 122 L94 131 L102 138 L111 134 L121 141 L130 133 L137 124 L146 133 Q136 153 113 154 Q90 153 80 132Z", "#16264d", bord("#0b1a3d", 2)) + P("M89 122 L93 129.500 L88.500 128 L85.500 126Z M137 124 L141 128.500 L136.500 130 L133 128.500Z", "#ffffff") + [96, 104, 113, 122, 130].map((x, i) => P(`M${x} ${140 + (i % 2) * 2} L${x + 3.6} 150.500 H${x - 3.6}Z`, "#0b1a3d")).join(""), T("M144 110 Q150 105 156 110", "#0b1a3d", 9) + T("M144 110 Q150 105 156 110", "#3bf0a8", 3.4));

  // Disco : la boule à facettes et ses rayons de couleur
  const FAC = ["#ffffff", "#ff8fd0", "#dfe8ff", "#7fd0ff", "#ffffff", "#c39bff", "#ffe07a", "#aebad2"];
  const disco = sym(rot("mv-tourne mv-lent", 60, ["#ff5fb8", "#ffe14a", "#4fd0ff", "#9b6bff", "#5ff0a0", "#ff9f43"].map((c, i) => { const a = i * 60; return `<path d="M${pol(30, a - 5, 0, 0)} L${pol(56, a - 11, 0, 0)} L${pol(56, a + 11, 0, 0)} L${pol(30, a + 5, 0, 0)}Z" fill="${c}" opacity=".5"/>`; }).join("")) + T("M84 106 L60 99", "#5d6b86", 6) + C(29, "#3d4860", 15.5) + phases(4, "mv-facette mv-c", k => tour(25.4, 20, (x, y, a, i) => ((i * 7) % 4 === k ? G(x, y, a, K(-2.7, -3.4, 5.4, 6.8, 0.8, FAC[(i * 3) % 8])) : "")) + tour(32.4, 26, (x, y, a, i) => ((i * 5) % 4 === k ? G(x, y, a, K(-2.9, -3.4, 5.8, 6.8, 0.8, FAC[(i * 5 + 2) % 8])) : ""))) +
    E(84, 95, 0.75, "#ffffff", "mv-l-et1") + E(137, 139, 0.55, "#ffffff", "mv-l-et2") + E(97, 145, 0.5, "#ffe14a", "mv-l-et3"), T("M147 108 Q150 106 153 108", "#5d6b86", 7));

  // Volcan : la roche noire, la lave qui coule dans les fissures, l'éruption sur le côté
  const ROC = "M87 100 L98 89 L112 92 L127 88 L140 97 L144 114 L139 131 L128 143 L111 140 L96 144 L86 132 L82 115Z";
  const volcan = sym([[-18, -20, 0], [-8, -30, 1], [3, -34, 2], [12, -26, 0], [-13, -34, 2], [8, -16, 1]].map(([x, y, k], i) => ici(70, 80, `mv-jet mv-j${k}`, R(0, 0, i % 2 ? 2.6 : 3.6, i % 2 ? "#ffd84a" : "#ff6a1a"), `--x:${x}px;--y:${y}px`)).join("") + P("M42 124 L62 81 H79 L94 108 L88 124Z", "#2a1d20", bord("#120b0d", 2.4)) + P("M61 82 L58 98 L63 94 L65 108 L70 96 L74 103 L76 92 L80 98 L79 82Z", "#ff5a1e") + P("M64 82 L63 90 L67 88 L70 95 L73 87 L76 89 L77 82Z", "#ffd84a") + O(70.5, 81.5, 9, 2.8, "#fff0b0", 0, bord("#ff5a1e", 1.6)) +
    T(ROC, "#120b0d", 16) + T(ROC, "#3b2a2d", 12) + T("M93 91 L98 97 M127 84 L125 93 M147 113 L138 116 M130 147 L126 138 M95 148 L98 139 M78 116 L87 114", "#ff6a1a", 2.2, 'class="mv-bougie"') + T(ROC, "#ff5a1e", 4.4) + T(ROC, "#ffe27a", 2.2, D(10, 6, 0) + ' class="mv-lave"') +
    [[96, 150, 0], [112, 147, 1], [128, 149, 2]].map(([x, y, k]) => ici(x, y, `mv-goutte mv-j${k}`, P("M0 -7 Q5 1 0 4.600 Q-5 1 0 -7Z", "#ff6a1a") + R(-0.6, 1.4, 1.3, "#ffe27a"))).join(""), T("M144 109 L150 104 L156 109", "#120b0d", 11) + T("M144 109 L150 104 L156 109", "#ff5a1e", 3.4));

  // Méduse : l'ombrelle au-dessus de l'œil, les tentacules qui ondulent dessous
  const filament = (x, h, c, k) => ici(x, 141, `mv-tentacule mv-q${k}`, T(`M0 0 q5 ${n1(h * 0.25)} 0 ${n1(h * 0.5)} q-5 ${n1(h * 0.25)} 0 ${n1(h * 0.5)}`, c, 3));
  const meduse = sym([[90, 17, "#ff8ff0", 0], [98, 22, "#8fd0ff", 1], [106, 18, "#ff8ff0", 2], [114, 24, "#c79bff", 0], [122, 18, "#8fd0ff", 1], [130, 21, "#ff8ff0", 2], [137, 15, "#c79bff", 0]].map(a => filament(...a)).join("") + T("M80 108 L60 101", "#5a2aa8", 6) + PL(`M75 122 Q70 80 113 78 Q152 80 149 122 Q143 114 137 122 L128 134 L113 141 L98 134 L88 122 Q82 114 75 122Z ${trou(22.5)}`, "#a45cf0", bord("#4b1f96", 2.4)) + T("M82 108 Q84 86 110 84", "#e6c4ff", 4) + T("M141 108 Q140 95 132 90", "#c79bff", 2.6) + C(25, "#ff9ff2", 4.4) + C(25, "#ffffff", 1.4, D(9, 16) + ' class="mv-lueur"') +
    [[80, 100, 2], [90, 90, 2.4], [103, 86, 1.8], [122, 86, 2.2], [136, 95, 1.8], [143, 107, 2.2]].reduce((t, [x, y, r], i) => { t[i % 3] += R(x, y, r, "#fff3ff"); return t; }, ["", "", ""]).map((g, k) => V(`mv-et mv-t${k}`, g)).join("") + tour(29, 7, (x, y, a) => G(x, y, a, O(0, 0, 4, 3, "#ff8ff0")), 48).replace(/$/, ""), T("M147 110 Q150 107 153 110", "#4b1f96", 9));

  // Platine : les disques tournent, le bras lit le sillon, l'égaliseur bat la mesure
  const note = (x, y, k, c) => ici(x, y, `mv-note mv-n${k}`, O(-3, 6, 4, 3, c, -20) + T("M0.700 5.500 V-7 Q6 -5 6.500 0", c, 2.2));
  const platine = sym(T("M84 106 L60 99", "#17181f", 7) + C(29, "#0c0d12", 16) + [23.6, 26, 28.4, 30.8, 33.2, 35.4].map(r => C(r, "#3d4152", 0.9)).join("") + rot("mv-tourne mv-disque", 38, `<path d="M${pol(23.5, -34, 0, 0)} L${pol(36, -40, 0, 0)} A36 36 0 0 1 ${pol(36, -8, 0, 0)} L${pol(23.5, -14, 0, 0)}Z M${pol(23.5, 146, 0, 0)} L${pol(36, 140, 0, 0)} A36 36 0 0 1 ${pol(36, 172, 0, 0)} L${pol(23.5, 166, 0, 0)}Z" fill="#aab4ff" opacity=".38"/>` + autour(23, 12, (x, y, a, i) => G(x, y, a, K(-1.8, -6, 3.6, 12, 0, i % 2 ? "#ff5a3c" : "#ffd23f")))) + C(21, "#0c0d12", 1.2) +
    ici(68, 84, "mv-bras", '<circle r="46" fill="none"/>' + T("M0 0 L6 30 L19 40", "#c9ced8", 3.6) + T("M0 0 L6 30 L19 40", "#ffffff", 1.2) + K(14.5, 37, 10, 6.4, 1.5, "#ff5a3c", 'transform="rotate(35 19 40)"') + R(0, 0, 7.5, "#c9ced8", bord("#5b6272", 2)) + R(0, 0, 3, "#5b6272")),
    [0, 1, 2, 3].map(i => K(142.6 + i * 3.9, 98, 3, 16, 0.8, ["#4fdc86", "#c8f04a", "#ffd23f", "#ff5a3c"][i], `class="mv-egal mv-e${i}"`)).join("") + note(52, 74, 0, "#ff5a3c") + note(244, 78, 1, "#4aa8ff") + note(36, 92, 2, "#ffd23f"));

  // Diamant : une rivière de brillants, et la lumière qui se décompose
  const brillant = (r, k) => { const p = (q, n, d = 0) => Array.from({ length: n }, (_, i) => pol(q, d + i * 360 / n, 0, 0)); const o = p(r, 8, 22.5), t = p(r * 0.52, 8, 0); return P(`M${o.join(" L")}Z`, "#cfeaff", bord("#5c95bd", 1.1)) + o.map((a, i) => (i % 2 ? P(`M${a} L${o[(i + 1) % 8]} L${t[(i + 1) % 8]}Z`, ["#ffd3ec", "#ffffff", "#fff3b8", "#c5ffe6"][(i >> 1) % 4]) : "")).join("") + P(`M${t.join(" L")}Z`, "#ffffff", bord("#9fcbe6", 0.7)); };
  const diamant = sym(rot("mv-tourne mv-lent", 60, ["#ff4b4b", "#ff9f2e", "#ffe14a", "#4fdc86", "#4aa8ff", "#9b6bff"].map((c, i) => `<path d="M${pol(34, 150 + i * 5, 0, 0)} L${pol(58, 140 + i * 10, 0, 0)} L${pol(58, 150 + i * 10, 0, 0)}Z M${pol(34, -30 + i * 5, 0, 0)} L${pol(50, -40 + i * 10, 0, 0)} L${pol(50, -30 + i * 10, 0, 0)}Z" fill="${c}" opacity=".55"/>`).join("")) + T("M82 107 L60 100", "#b8862b", 5) + A("octo", "#8a5f14", 8) + A("octo", "#f0c95a", 5) + S("octo", 13, (x, y, a, i) => G(x, y, a, brillant(i % 2 ? 5.4 : 7.2, i)), 0.5) + phases(3, "mv-et mv-t", k => S("octo", 13, (x, y, a, i) => (i % 3 === k ? R(x - 0.9, y - 0.9, i % 2 ? 1.4 : 1.9, "#8fd0ff") : ""), 0.5)) + E(83, 93, 0.95, "#ffffff", "mv-l-et1") + E(140, 137, 0.7, "#ffffff", "mv-l-et2") + E(101, 146, 0.55, "#ffffff", "mv-l-et3"),
    T("M143 108 Q150 104 157 108", "#8a5f14", 6) + `<g transform="translate(150 105)">${brillant(9, 1)}</g>`);

  // Feu d'artifice : la nuit, la mèche qui brûle, les gerbes qui éclatent
  const gerbe = (x, y, r, c, c2, k) => ici(x, y, `mv-gerbe mv-k${k}`, `<circle r="${r}" fill="none"/>` + `<path d="${Array.from({ length: 12 }, (_, i) => `M${pol(r * 0.3, i * 30, 0, 0)} L${pol(i % 2 ? r * 0.72 : r * 0.9, i * 30, 0, 0)}`).join(" ")}" stroke="${c}" stroke-width="2.600" stroke-linecap="round" fill="none"/>` + autour(r * 0.98, 6, (a, b) => R(a, b, 2, c2)) + autour(r * 0.55, 6, (a, b) => R(a, b, 1.5, c2), 30) + R(0, 0, 3, "#ffffff"));
  const artifice = sym(gerbe(64, 84, 27, "#ff5fb8", "#ffe14a", 0) + gerbe(100, 72, 20, "#4fd0ff", "#ffffff", 1) + gerbe(56, 126, 21, "#ffcf3a", "#ff7a3c", 2) + T("M82 108 L62 103", "#131a45", 6.5) + C(29.5, "#131a45", 15) + C(29.5, "#2a3a8c", 9) + phases(3, "mv-et mv-t", k => tour(29.5, 18, (x, y, a, i) => (i % 3 === k ? R(x, y, [1.9, 1.1, 1.5][k], ["#ffe14a", "#ffffff", "#ff8fc6"][k]) : ""))) + C(37, "#ffcf3a", 2, 'stroke-dasharray="2.500 3.500"') +
    C(37, "#ff7a1e", 8, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round" opacity=".6"') + C(37, "#fff6cf", 4.6, 'class="mv-lune" pathLength="100" stroke-dasharray="0.01 99.99" stroke-linecap="round"'), T("M144 109 Q150 104 156 109", "#131a45", 9) + E(150, 104, 0.6, "#ffe14a", "mv-l-et1"));

  // Cerisier : la branche en fleurs, les pétales qui s'envolent
  const fleur = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${autour(5.6, 5, (u, v, b) => O(u, v, 5.2, 4.2, "#ffc1dc", b, bord("#ff8fbd", 0.9)))}${R(0, 0, 2.6, "#ff5f9e")}${autour(3.4, 5, (u, v) => R(u, v, 0.8, "#ffe14a"), 36)}</g>`;
  const petale = (x, y, k) => ici(x, y, "mv-petale", P("M0 -4.500 Q4.500 -1 0 4.500 Q-4.500 -1 0 -4.500Z", "#ffb3d4", bord("#ff8fbd", 0.7)), `animation-delay:-${k}s`);
  const cerisier = sym(T("M88 98 Q72 90 64 72 M76 88 Q66 90 58 84 M84 110 Q70 108 58 102", "#5b3a2a", 5) + T("M88 98 Q72 90 64 72 M84 110 Q70 108 58 102", "#8a5c42", 1.8) + A("ronde", "#45261a", 11) + C(29, "#9a6a4c", 2, 'stroke-dasharray="14 7 5 9"') + T("M138 132 Q146 138 145 147 M98 143 Q94 150 86 152", "#5b3a2a", 3.6) + fleur(64, 71, 0.95, 20) + fleur(57, 85, 0.75, 50) + fleur(81, 92, 1.25, 10) + fleur(96, 87, 0.9, 40) + fleur(58, 102, 0.8, 0) + fleur(85, 131, 0.85, 25) + fleur(86, 151, 0.65, 0) + fleur(127, 142, 1.05, 15) + fleur(145, 147, 0.6, 30) + fleur(137, 96, 0.8, 5) + R(112, 86, 2.6, "#ff8fbd") + R(119, 88.5, 2, "#ffc1dc") +
    petale(74, 96, 0) + petale(96, 90, 1.3) + petale(122, 92, 2.6) + petale(62, 78, 3.6), T("M140 111 Q150 103 160 111", "#5b3a2a", 8) + T("M143 109 Q150 104.500 157 109", "#8a5c42", 2) + fleur(150, 104, 0.85, 0));

  // ================================================================ mythiques
  // Phénix : les ailes de feu, l'aigrette, les braises
  const penne = (a, l, w, c, c2) => `<g transform="translate(88 116) rotate(${a})">${P(`M0 0 Q${-l * 0.45} ${-w} ${-l} 0 Q${-l * 0.45} ${w * 0.7} 0 0Z`, c, bord("#7a0d0d", 1.3))}${T(`M-8 0 Q${n1(-l * 0.5)} ${n1(-w * 0.25)} ${n1(-l * 0.84)} 0`, c2, 1.8)}</g>`;
  const phenix = sym([[60, 104, 0], [48, 126, 1], [74, 84, 2], [66, 140, 0]].map(([x, y, k]) => ici(x, y, `mv-escarbille mv-j${k}`, R(0, 0, 2.4, "#ffd84a"))).join("") + V("mv-aile", [[62, 50], [44, 60], [26, 64], [8, 62], [-10, 54], [-28, 44]].map(([a, l]) => penne(a, l + 3, 13, "#d9201c", "#ff8a3c")).join("") + [[54, 38], [35, 44], [16, 46], [-3, 42], [-22, 34]].map(([a, l]) => penne(a, l + 2, 11, "#ff7a1e", "#ffd84a")).join("") + [[45, 27], [22, 30], [-1, 28], [-20, 24]].map(([a, l]) => penne(a, l + 1, 9, "#ffcf3a", "#fff6cf")).join("")) +
    C(28.5, "#7a0d0d", 14) + C(28.5, "#ff5a1e", 10) + tour(28.5, 14, (x, y, a) => G(x, y, a + 90, T("M-4.500 2 Q0 -4 4.500 2", "#b3170f", 2))) + C(28.5, "#ffe27a", 3.6, D(13, 37) + ' class="mv-eclat"'),
    [[-26, 34, "#d9201c"], [26, 34, "#d9201c"], [-13, 42, "#ff7a1e"], [13, 42, "#ff7a1e"], [0, 47, "#ffcf3a"]].map(([a, h, c]) => `<g transform="translate(150 98) rotate(${a})">${P(`M0 0 Q-5 ${-h * 0.6} 0 ${-h} Q5 ${-h * 0.6} 0 0Z`, c, bord("#7a0d0d", 1.2))}${R(0, -h + 5, 2, "#fff6cf", 'class="mv-et"')}</g>`).join("") + P("M139 104 Q150 90 161 104 Q160 116 150 128 Q140 116 139 104Z", "#ff7a1e", bord("#7a0d0d", 2.2)) + P("M145 111 H155 L150 127Z", "#ffcf3a", bord("#7a0d0d", 1.4)) + O(144.6, 105, 2.4, 1.7, "#fff6cf", 22) + O(155.4, 105, 2.4, 1.7, "#fff6cf", -22));

  // Kraken : les tentacules à ventouses qui s'enroulent et les deux yeux jaunes au milieu
  const bras = (d, p, cl) => V(`mv-tentacule2 ${cl}`, T(d, "#0a3038", 13) + T(d, "#1f8f8a", 9) + T(d, "#56d0be", 2.4, 'opacity=".7" transform="translate(-1.500 -2)"') + p.map(([x, y]) => R(x, y, 2.3, "#ffd9e6") + R(x, y, 1, "#c46a8c")).join(""));
  const kraken = sym(bras("M88 98 Q70 92 62 76 Q56 62 66 58 Q76 57 74 66 Q72 71 67 69", [[80, 97], [71, 91], [64, 82], [61, 72]], "mv-w0") + bras("M82 114 Q62 116 50 106 Q38 95 46 88 Q54 84 56 92 Q56 97 51 96", [[74, 118], [64, 117], [54, 112], [46, 105]], "mv-w1") + bras("M86 130 Q70 138 56 132 Q42 126 40 136 Q41 145 49 142", [[78, 136], [68, 138], [58, 136]], "mv-w2") + C(28.5, "#0a3038", 15) + C(28.5, "#1f8f8a", 11) + T("M89 103 A27 27 0 0 1 104 91", "#7fe6d2", 3) + tour(28.5, 13, (x, y) => R(x, y, 2.6, "#ffd9e6") + R(x, y, 1.1, "#c46a8c"), 20) +
    [[76, 152, 0], [100, 156, 1], [128, 154, 2]].map(([x, y, k]) => R(x, y, 2.4, "none", `stroke="#b9f3ff" stroke-width="1.500" class="mv-bulle mv-b${k + 1}"`)).join(""),
    P("M137 112 Q128 94 135 76 Q141 60 150 58 Q159 60 165 76 Q172 94 163 112 Q157 124 150 124 Q143 124 137 112Z", "#1f8f8a", bord("#0a3038", 2.6)) + O(145, 72, 3, 4, "#56d0be", 18) + O(155, 80, 2.4, 3, "#56d0be") + O(146, 86, 2, 2.6, "#56d0be") + O(143, 103, 5.2, 6, "#ffe14a", 0, bord("#0a3038", 1.6)) + O(157, 103, 5.2, 6, "#ffe14a", 0, bord("#0a3038", 1.6)) + O(143.6, 103, 1.6, 4.4, "#17110c") + O(156.4, 103, 1.6, 4.4, "#17110c") + T("M136.500 96 L147 99 M163.500 96 L153 99", "#0a3038", 2.8));

  // Œil d'Horus : l'or, le lapis et le soleil
  const AMANDE = "M75 119 Q91 89 117 90 Q139 92 148 114 Q137 142 113 143 Q90 142 75 119Z";
  const horus = sym(T("M79 119 L48 113", "#8a5f14", 11) + T("M79 119 L48 113", "#1c3fa8", 6.5) + T("M94 138 Q86 156 70 156 Q56 155 56 145 Q58 137 66 139 Q71 143 66 147", "#8a5f14", 8) + T("M94 138 Q86 156 70 156 Q56 155 56 145 Q58 137 66 139 Q71 143 66 147", "#1c3fa8", 4.4) + P("M108 142 L103 162 Q109 167 115 161 L117 142Z", "#1c3fa8", bord("#8a5f14", 2.4)) + T(AMANDE, "#8a5f14", 16) + T(AMANDE, "#f0bf4a", 12) + T(AMANDE, "#1c3fa8", 6.5) + T(AMANDE, "#7df0e2", 2.4, D(8, 17) + ' class="mv-lueur"') +
    [[88, 99, "#e0453a"], [102, 90.5, "#3fd0c0"], [118, 89, "#e0453a"], [133, 95, "#3fd0c0"], [134, 134, "#e0453a"], [119, 142.5, "#3fd0c0"], [92, 135, "#3fd0c0"]].reduce((t, [x, y, c], i) => { t[0] += R(x, y, 3, c, bord("#8a5f14", 1.3)); t[1 + (i % 2)] += R(x - 0.8, y - 0.9, 0.9, "#ffffff"); return t; }, ["", "", ""]).map((g, k) => (k ? V(`mv-et mv-t${k}`, g) : g)).join(""),
    `<g transform="translate(150 84)"><g class="mv-tourne"><circle r="24" fill="none"/>${autour(17, 12, (x, y, a, i) => G(x, y, a, P(`M-3 -2.600 L${i % 2 ? 6 : 3} 0 L-3 2.600Z`, i % 2 ? "#ffcf3a" : "#ff8a2b")))}</g></g>` + R(150, 84, 12, "#ff7a2b", bord("#8a5f14", 2.6)) + T("M143.500 80 A8 8 0 0 1 150 76", "#ffe0a8", 2.4) + P("M150 102 Q128 92 122 104 Q134 116 146 114Z", "#3fd0c0", bord("#8a5f14", 1.8)) + P("M150 102 Q172 92 178 104 Q166 116 154 114Z", "#3fd0c0", bord("#8a5f14", 1.8)) + T("M130 102 L141 111 M137 99 L146 109 M170 102 L159 111 M163 99 L154 109", "#1c3fa8", 1.8) + O(150, 111, 7.4, 10, "#1c3fa8", 0, bord("#8a5f14", 2)) + T("M150 105 V120 M143.500 107.500 H156.500", "#f0bf4a", 1.6));

  // Gorgone : les serpents vivants, et le regard qui change en pierre
  const serpent = (a, h, c, c2, k, t) => `<g transform="translate(${pol(31, a)}) rotate(${t})"><g class="mv-serpent mv-s-${k}">${T(`M0 4 q${7} ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)} q-7 ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)}`, "#0d3a24", 9)}${T(`M0 4 q${7} ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)} q-7 ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)}`, c, 6)}${T(`M0 4 q${7} ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)} q-7 ${n1(-h * 0.27)} 0 ${n1(-h * 0.5)}`, c2, 2, 'stroke-dasharray="2.500 4"')}${T(`M0 ${n1(-h - 3)} V${n1(-h - 10)} l-2 -3 M0 ${n1(-h - 10)} l2 -3`, "#ff3b4e", 1.4, 'class="mv-langue"')}${O(0, n1(-h + 1), 5.6, 7, c, 0, bord("#0d3a24", 1.7))}${R(-2.5, n1(-h - 1), 1.4, "#fff36b")}${R(2.5, n1(-h - 1), 1.4, "#fff36b")}</g></g>`;
  const gorgone = sym([[158, 27, "#2f9a55", "#b9f26b", 1, -100], [180, 34, "#57b83c", "#e8ff9a", 0, -82], [200, 39, "#1f8a5f", "#8ff0b0", 2, -65], [220, 38, "#57b83c", "#e8ff9a", 1, -49], [238, 33, "#2f9a55", "#b9f26b", 0, -33]].map(a => serpent(...a)).join("") + C(28.5, "#0d3a24", 14) + C(28.5, "#3aa655", 10) + tour(26.5, 15, (x, y, a) => G(x, y, a + 90, T("M-4 2 Q0 -4 4 2", "#1c6b3c", 1.8))) + tour(31, 17, (x, y, a) => G(x, y, a + 90, T("M-4 2 Q0 -4 4 2", "#1c6b3c", 1.8)), 11) + C(23, "#e6ff6b", 3, 'class="mv-regard"'),
    P("M141 101 H159 L157 119 L150 125 L143 119Z", "#f0bf4a", bord("#8a5f14", 2.2)) + T("M145.500 115 V105.500 H154.500 V112.500 H149.500 V109", "#8a5f14", 1.9));

  // Ange et démon : une aile de chaque
  const aileAnge = V("mv-aile", [[62, 46, 13], [42, 58, 15], [21, 62, 15], [0, 57, 14], [-20, 45, 12]].map(([a, l, w]) => `<g transform="translate(88 114) rotate(${a})">${P(`M0 0 Q${-l * 0.5} ${-w} ${-l} 1 Q${-l * 0.5} ${w * 0.8} 0 0Z`, "#ffffff", bord("#a9bfe0", 1.5))}</g>`).join("") + [[50, 33], [29, 38], [8, 37], [-13, 30]].map(([a, l]) => `<g transform="translate(88 114) rotate(${a})">${P(`M0 0 Q${-l * 0.5} -12 ${-l} 1 Q${-l * 0.5} 9 0 0Z`, "#e3edfb", bord("#a9bfe0", 1.2))}</g>`).join(""));
  const ange = aileAnge + C(28.5, "#c4922a", 13) + C(28.5, "#fffdf5", 9.6) + tour(28.5, 12, (x, y) => R(x, y, 1.9, "#f0bf4a")) + ici(106, 60, "mv-halo", O(0, 0, 25, 6.5, "none", 0, 'stroke="#fff3b8" stroke-width="7" opacity=".45"') + O(0, 0, 25, 6.5, "none", 0, 'stroke="#ffcf3a" stroke-width="3.600"')) + E(66, 90, 0.6, "#ffffff", "mv-l-et1") + E(80, 150, 0.5, "#ffe08a", "mv-l-et2");
  const demon = V("mv-aile", P("M86 114 L40 76 Q47 92 34 100 Q46 106 40 121 Q53 118 57 133 Q70 122 88 124Z", "#1f0a10", bord("#1f0a10", 2)) + P("M84 114 L48 87 Q52 98 43 103 Q54 109 50 119 Q61 117 64 127 Q73 119 86 121Z", "#c4162a") + T("M86 114 L47 86 M86 116 L42 103 M86 118 L50 120", "#1f0a10", 2.4)) + V("mv-queue", T("M92 140 Q80 158 62 153 Q50 148 56 140", "#1f0a10", 5) + T("M92 140 Q80 158 62 153 Q50 148 56 140", "#c4162a", 2.4) + P("M56 128 L63 142 L56 139.500 L48.500 142Z", "#c4162a", bord("#1f0a10", 1.8))) + P("M88 98 Q72 88 74 58 Q82 76 104 86Z", "#2b1016", bord("#1f0a10", 2)) + T("M77 73 L84 71 M80 82 L90 78", "#c4162a", 2) + C(28.5, "#1f0a10", 14) + C(28.5, "#c4162a", 9.6) + C(28.5, "#ff9a3c", 3, D(9, 16) + ' class="mv-eclat"');
  const demiPont = (c, l) => `<path d="M139 111 Q144.500 105.500 150 105.500" fill="none" stroke="${c}" stroke-width="${l}"/>`;
  const angeDemon = demiPont("#c4922a", 10) + demiPont("#fffdf5", 6.4) + miroir(demiPont("#1f0a10", 10) + demiPont("#c4162a", 6)) + ange + miroir(demon);

  // Licorne : la corne d'or, la crinière et la poussière d'étoiles
  const meche = (d, c, k) => V(`mv-meche mv-w${k}`, T(d, c, 7.4));
  const licorne = sym(meche("M92 92 Q70 88 62 72 Q54 62 44 68", "#ff8fc6", 0) + meche("M88 99 Q66 98 56 84 Q47 76 38 84", "#b99bff", 1) + meche("M84 108 Q62 110 52 98 Q44 91 36 101", "#7cc7ff", 2) + meche("M83 118 Q62 124 52 113 Q44 107 38 117", "#7ff0c2", 0) + meche("M85 128 Q66 138 56 128 Q48 123 43 133", "#ffe27a", 1) + P("M92 90 Q80 78 84 58 Q100 64 106 84Z", "#ffffff", bord("#b7a2e6", 2.2)) + P("M94 85 Q87 77 88.500 67 Q97 71 100 82Z", "#ffc1dc") + C(28.5, "#b7a2e6", 14) + C(28.5, "#ffffff", 11) + ["#ff8fc6", "#ffe27a", "#7ff0c2", "#7cc7ff"].map((c, i) => C(28.5, c, 5, D(12, 88, i * 25) + ` class="mv-crin" style="animation-delay:-${n1(i * 1.5)}s" opacity=".85"`)).join("") +
    E(70, 142, 0.8, "#ffffff", "mv-l-et1") + E(58, 58, 0.6, "#ffe27a", "mv-l-et2") + E(130, 147, 0.5, "#ff8fc6", "mv-l-et3"),
    T("M141 110 Q150 104 159 110", "#b7a2e6", 10) + T("M141 110 Q150 104 159 110", "#ffffff", 6.5) + P("M141.500 103 L150 44 L158.500 103 Q150 108 141.500 103Z", "#ffcf4a", bord("#b27a10", 2.2)) + T("M143.500 96 L157 89 M145 86 L155.500 80 M146.300 76 L154 71 M147.600 66 L152.500 62.500", "#b27a10", 2) + T("M147.500 97 L150 60", "#fff3c4", 2.2) + E(150, 46, 0.75, "#ffffff", "mv-l-et1"));

  ajouter(3, [["Grande roue", roue], ["Petit train", train], ["Boule à neige", boule], ["Aurore", aurore], ["Disco", disco], ["Volcan", volcan], ["Méduse", meduse], ["Platine", platine], ["Diamant", diamant], ["Feu d'artifice", artifice], ["Cerisier", cerisier]]);
  ajouter(4, [["Phénix", phenix], ["Kraken", kraken], ["Œil d'Horus", horus], ["Gorgone", gorgone], ["Ange et démon", angeDemon], ["Licorne", licorne]]);
}

Montures.completer(Legendaires.liste);
})();
