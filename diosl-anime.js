// =====================================================================
// DioSL animé : l'ourson opticien en formes rondes (aplats, sans contour), animé par le code.
// Repris de l'essai notes/maquettes/diosl-plat.html, validé le 10 déc. 2026 ; dessin soigné le 22 déc. 2026
// (capuche, manches, yeux marron, ombres nettes : essais dans notes/maquettes/diosl-silhouette/), mêmes repères qu'avant.
// Seul DioSL du site : les dessins img/nounours-*.svg sont aussi fabriqués à partir d'ici
// (notes/diosl/fabriquer-diosl.js, qui appelle DioSL.dessin).
//
//   const d = DioSL.creer(hote, { bulle })   hote : où poser le dessin ; bulle : l'élément où il parle (facultatif)
//   d.arrive() · d.glisse() · d.coucou() · d.remonterLunettes() · d.deTravers() · d.sauteOr() · d.loupe()
//   d.expression(nom, ms)                    change de visage (voir EXPRESSIONS), en douceur ; une expression peut
//                                            amener ses yeux spéciaux (cœurs, étoiles, spirales) et ses effets
//   d.effet(nom, oui)                        ajoute (ou retire, oui = false) un effet autour de la tête (voir EFFETS),
//                                            jusqu'à la prochaine expression
//   d.dire(texte, { etiquette, titre, avant }) la bulle s'écrit mot à mot, la bouche s'ouvre et se ferme
//   d.tic(true)                              au repos, il remonte ses lunettes de temps en temps (son tic d'opticien)
//   DioSL.dessin(nom, { bras })              le dessin fixe d'une expression, en texte SVG (sert à la fabrication)
// Expressivité : paupières qui coupent l'œil (haut et bas), sourcils qui montent, descendent et penchent,
// pupilles qui rétrécissent ou grossissent, grande bouche, tête qui penche, corps qui s'écrase ou s'étire.
// Vie (10 déc. 2026, façon Duo) : 25 expressions, effets (larmes, sueur, cœurs, étoiles, zzz, nuage, colère,
// tourbillon, idée, ?, !, choc, rire qui secoue), oreilles et cordons du sweat qui rebondissent après chaque
// mouvement (ressorts), oreilles qui frémissent de temps en temps. Rien de tout cela n'entre dans DioSL.dessin :
// les 5 img/nounours-*.svg restent identiques.
// Animations coupées si l'élève les a désactivées (prefers-reduced-motion) : chaque geste finit aussitôt.
// =====================================================================
(function () {
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doux = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const entre = (a, b, t) => a + (b - a) * t;
  const pause = ms => new Promise(r => setTimeout(r, calme() ? 0 : ms));
  function anim(ms, f) {
    return new Promise(fin => {
      if (calme() || !ms) { f(1); fin(); return; }
      const t0 = performance.now();
      const pas = now => { const t = Math.min(1, (now - t0) / ms); f(doux(t)); if (t < 1) requestAnimationFrame(pas); else fin(); };
      requestAnimationFrame(pas);
    });
  }
  function rejouer(el, c) { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); }
  // Un animateur par personnage : le même anim et la même pause, mais un geste peut être « pressé » (on retouche le
  // personnage pendant son tic) : ce qui reste à jouer file vers sa fin en quelques images, sans saut d'image et sans
  // rien laisser en plan (objet tenu, loupe, tête tournée), puis le geste suivant part de la pose de repos.
  // Quand il file, chaque étape va à vitesse régulière, en deux fois moins de temps : c'est la vitesse de pointe d'un
  // geste normal (sa courbe accélère au milieu), donc pas d'à-coup. Mesuré le 11 déc. 2026 : la patte ne va pas plus vite
  // qu'au cours d'un tic ordinaire.
  const VITE = 0.5, VITE_MIN = 60;   // part de la durée d'origine ; durée minimale d'une étape (ms)
  function animateur() {
    let presse = false;
    const enCours = new Set(), attentes = new Set();
    function animP(ms, f) {
      return new Promise(fin => {
        if (calme() || !ms) { f(1); fin(); return; }
        // t1 : quand l'étape a été pressée (null tant qu'elle ne l'est pas) ; v0 : où elle en était ; reste : en combien de ms elle finit
        const r = { t0: performance.now(), ms, v0: 0, t1: presse ? performance.now() : null, reste: Math.max(VITE_MIN, ms * VITE) };
        enCours.add(r);
        const pas = now => {
          let t, v;
          if (r.t1 === null) { t = Math.min(1, Math.max(0, (now - r.t0) / r.ms)); v = doux(t); }
          else { t = Math.min(1, Math.max(0, (now - r.t1) / r.reste)); v = r.v0 + (1 - r.v0) * t; }
          f(v);
          if (t < 1) requestAnimationFrame(pas); else { enCours.delete(r); fin(); }
        };
        requestAnimationFrame(pas);
      });
    }
    function pauseP(ms) {
      if (presse && !calme()) return Promise.resolve();
      return new Promise(ok => {
        const a = { ok, id: setTimeout(() => { attentes.delete(a); ok(); }, calme() ? 0 : ms) };
        attentes.add(a);
      });
    }
    function presser() {
      presse = true;
      const now = performance.now();
      enCours.forEach(r => {
        if (r.t1 !== null) return;
        r.v0 = doux(Math.min(1, Math.max(0, (now - r.t0) / r.ms)));
        r.t1 = now;
        r.reste = Math.max(VITE_MIN / 2, r.ms * VITE * (1 - r.v0));     // le chemin qui reste, à la même vitesse
      });
      attentes.forEach(a => { clearTimeout(a.id); a.ok(); });
      attentes.clear();
    }
    return { anim: animP, pause: pauseP, presser, relacher: () => { presse = false; } };
  }
  const n1 = v => String(Math.round(v * 10) / 10);

  const POIL = "#c98a4b", SOMBRE = "#3a2416";

  // ---- Les bouches : chacune un petit dessin dans le museau ----
  const trait = (d, l) => '<path d="' + d + '" fill="none" stroke="' + SOMBRE + '" stroke-width="' + (l || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const BOUCHES = {
    accueil: '<path d="M137 175 Q153 183 166 172 Q165 190 152 190 Q140 189 137 175 Z" fill="' + SOMBRE + '"/><path d="M143 185 Q152 178 161 184 Q157 190 152 190 Q146 190 143 185 Z" fill="#e58a7c"/>' + trait("M131 172 Q153 187 171 168", 4.6),
    sourire: trait("M136 168 Q150 180 164 168"),
    grand: '<path d="M126 161 Q150 169 174 161 Q173 201 150 201 Q127 201 126 161 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="192" rx="13" ry="7" fill="#d9705f"/>',
    malin: trait("M136 171 Q152 182 166 163"),
    coin: trait("M140 174 Q152 172 163 166"),
    O: '<ellipse cx="150" cy="181" rx="11" ry="15" fill="' + SOMBRE + '"/><ellipse cx="150" cy="190" rx="6.5" ry="4" fill="#d9705f"/>',
    triste: trait("M137 179 Q150 166 163 179"),
    ondulee: trait("M133 174 Q137.5 168 142 174 Q146.5 180 151 174 Q155.5 168 160 174 Q164.5 180 168 174", 4.5),
    dents: '<rect x="131" y="164" width="38" height="18" rx="9" fill="' + SOMBRE + '"/><rect x="135" y="167" width="30" height="12" rx="5" fill="#fffaf0"/><path d="M145 167 V179 M155 167 V179" stroke="' + SOMBRE + '" stroke-width="2"/>',
    petitO: '<ellipse cx="150" cy="175" rx="6" ry="7" fill="' + SOMBRE + '"/>',
    parle: '<path d="M133 164 Q150 166 167 164 Q165 190 150 190 Q135 190 133 164 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="183" rx="9" ry="5" fill="#d9705f"/>',
    fier: trait("M131 166 Q151 184 170 164"),
    rire: '<path d="M121 160 Q150 170 179 160 Q177 207 150 207 Q123 207 121 160 Z" fill="' + SOMBRE + '"/><path d="M125 162 Q150 171 175 162 L174 170 Q150 178 126 170 Z" fill="#fffaf0"/><ellipse cx="150" cy="197" rx="15" ry="8" fill="#d9705f"/>',
    fache: '<path d="M128 188 Q150 160 172 188 Z" fill="' + SOMBRE + '"/><path d="M136 182 Q150 167 164 182 L162 185 Q150 173 138 185 Z" fill="#fffaf0"/>',
    boude: trait("M140 179 Q150 172 160 179"),
    pleure: '<path d="M128 188 Q131 166 150 165 Q169 166 172 188 Q161 182 150 184 Q139 182 128 188 Z" fill="' + SOMBRE + '"/><ellipse cx="150" cy="181" rx="9" ry="3.5" fill="#d9705f"/>',
    plat: trait("M137 175 L163 171"),
    baille: '<ellipse cx="150" cy="182" rx="13" ry="20" fill="' + SOMBRE + '"/><ellipse cx="150" cy="194" rx="8" ry="5.5" fill="#d9705f"/>',
    grimace: '<g transform="rotate(-6 150 172)"><rect x="127" y="164" width="46" height="16" rx="8" fill="' + SOMBRE + '"/><rect x="131" y="167" width="38" height="10" rx="4" fill="#fffaf0"/><path d="M140.5 167 V177 M150 167 V177 M159.5 167 V177" stroke="' + SOMBRE + '" stroke-width="2"/></g>'
  };

  // ---- Les expressions : des réglages en chiffres, pour passer de l'une à l'autre en douceur ----
  // h : paupière du haut (0 ouvert, 1 fermé, négatif = œil écarquillé) · a : pente de la paupière (+ = côté nez plus bas : fâché, décidé ;
  // - = côté nez plus haut : triste) · b : paupière du bas (yeux qui sourient) · s : taille des pupilles · px, py : où il regarde ·
  // ecl : second éclat dans l'œil (attendri) · sourcils : dy (- = monte), a (+ = froncé), k (courbure) · tete : penche (degrés) ·
  // sx, sy : corps écrasé ou étiré · pench : tout le corps penche · lun : lunettes qui sautent (-) ou glissent (+)
  const BASE = { hG: 0.1, aG: 0, bG: 0, hD: 0.1, aD: 0, bD: 0, s: 1, px: 0, py: 0, ecl: 0, sgY: 0, sgA: 0, sgK: 1, sdY: 0, sdA: 0, sdK: 1, tete: 0, sx: 1, sy: 1, pench: 0, lun: 0 };
  const EXPRESSIONS = {
    neutre: { bouche: "sourire" },
    ravi: { hG: 0.02, hD: 0.02, bG: 0.68, bD: 0.68, py: -3, sgY: -9, sdY: -9, sgK: 1.3, sdK: 1.3, bouche: "grand", tete: 4, sx: 0.97, sy: 1.04 },
    clinDoeil: { hG: 0.02, bG: 0.22, hD: 0.62, bD: 0.42, sgY: -7, sdY: 5, sdA: -6, bouche: "malin", tete: -5 },
    pensif: { hG: 0.3, hD: 0.3, px: 6, py: -7, sgY: 2, sgA: 7, sdY: -10, sdA: -6, sdK: 1.3, bouche: "coin", tete: -6 },
    choque: { hG: -0.12, hD: -0.12, s: 0.5, sgY: -15, sdY: -15, sgK: 1.4, sdK: 1.4, bouche: "O", sx: 0.95, sy: 1.06, lun: -6 },
    decu: { hG: 0.38, aG: -16, hD: 0.38, aD: -16, py: 5, sgY: 2, sgA: -14, sdY: 2, sdA: -14, sgK: 0.6, sdK: 0.6, bouche: "triste", tete: -3, sx: 1.04, sy: 0.95, lun: 7 },
    inquiet: { hG: -0.04, hD: -0.04, s: 0.72, px: -5, py: 2, sgY: -6, sgA: -16, sdY: -6, sdA: -16, bouche: "ondulee", sx: 0.98, sy: 0.98, pench: -3 },
    decide: { hG: 0.36, aG: 15, hD: 0.36, aD: 15, s: 0.9, sgY: 3, sgA: 18, sdY: 3, sdA: 18, sgK: 0.7, sdK: 0.7, bouche: "malin", sy: 1.03, pench: 3 },
    attendri: { hG: -0.04, hD: -0.04, s: 1.35, ecl: 1, sgY: -6, sgA: -14, sdY: -6, sdA: -14, bouche: "petitO", tete: 8 },
    oups: { hG: 0.14, hD: 0.14, s: 0.85, px: -4, sgY: -11, sgA: -8, sdY: -2, sdA: -5, bouche: "dents", tete: -4, lun: 5 },
    // Ajoutées le 10 déc. 2026 (façon Duo). yeux : pupilles remplacées (voir YEUX) ; effets : autour de la tête (voir EFFETS)
    fier: { hG: 0.4, hD: 0.4, bG: 0.25, bD: 0.25, py: -2, sgY: -5, sdY: -5, sgA: -6, sdA: -6, bouche: "fier", tete: -5, sx: 0.98, sy: 1.04, lun: -2 },
    rigole: { hG: 0.48, hD: 0.48, bG: 0.62, bD: 0.62, sgY: -9, sdY: -9, sgK: 1.35, sdK: 1.35, bouche: "rire", tete: 6, sx: 1.04, sy: 0.97, effets: ["rire"] },
    endormi: { hG: 0.97, hD: 0.97, sgY: 3, sdY: 3, sgK: 0.8, sdK: 0.8, bouche: "petitO", tete: 9, pench: 3, sx: 1.02, sy: 0.97, lun: 5, effets: ["zzz", "yeuxFermes"] },
    amoureux: { hG: 0, hD: 0, s: 1.05, sgY: -9, sdY: -9, sgA: -10, sdA: -10, sgK: 1.3, sdK: 1.3, bouche: "sourire", tete: 7, yeux: "coeur", effets: ["coeurs"] },
    furieux: { hG: 0.42, aG: 24, hD: 0.42, aD: 24, s: 0.7, sgY: 7, sdY: 7, sgA: 26, sdA: 26, sgK: 0.5, sdK: 0.5, bouche: "fache", sx: 1.05, sy: 0.95, effets: ["colere"] },
    boude: { hG: 0.42, aG: 6, hD: 0.42, aD: 6, px: 7, py: 2, sgY: 3, sdY: 3, sgA: 12, sdA: 12, sgK: 0.8, sdK: 0.8, bouche: "boude", tete: -8, sx: 1.03, sy: 0.97, effets: ["nuage"] },
    pleure: { hG: 0.18, aG: -18, hD: 0.18, aD: -18, bG: 0.22, bD: 0.22, s: 1.15, ecl: 1, py: 2, sgY: -6, sdY: -6, sgA: -20, sdA: -20, bouche: "pleure", sx: 1.03, sy: 0.96, lun: 4, effets: ["larmes"] },
    emerveille: { hG: -0.1, hD: -0.1, s: 1.25, sgY: -13, sdY: -13, sgK: 1.4, sdK: 1.4, bouche: "grand", tete: 3, sx: 0.97, sy: 1.05, yeux: "etoile", effets: ["etoiles"] },
    etourdi: { hG: 0.08, hD: 0.08, sgY: -4, sdY: 2, sgA: -10, sdA: 12, bouche: "ondulee", tete: -7, pench: -4, yeux: "spirale", effets: ["tourbillon"] },
    gene: { hG: 0.06, hD: 0.06, s: 0.8, px: -6, py: 2, sgY: -5, sdY: -5, sgA: -14, sdA: -14, bouche: "grimace", tete: 5, sx: 0.98, sy: 0.98, effets: ["sueur"] },
    sceptique: { hG: 0.34, aG: 8, hD: 0.08, px: 5, sgY: 5, sgA: 14, sgK: 0.7, sdY: -14, sdK: 1.4, bouche: "plat", tete: -3 },
    baille: { hG: 0.72, hD: 0.72, sgY: -7, sdY: -7, sgA: -10, sdA: -10, bouche: "baille", tete: -5, sx: 0.96, sy: 1.06 },
    idee: { hG: -0.08, hD: -0.08, s: 0.9, px: 4, py: -8, sgY: -13, sdY: -13, sgK: 1.3, sdK: 1.3, bouche: "grand", tete: 4, sy: 1.04, effets: ["idee"] },
    perplexe: { hG: 0.16, hD: 0.16, px: -5, py: -5, sgY: -11, sgA: -8, sgK: 1.3, sdY: 3, sdA: 12, sdK: 0.8, bouche: "coin", tete: -9, effets: ["question"] },
    alerte: { hG: -0.1, hD: -0.1, s: 0.62, sgY: -13, sdY: -13, sgK: 1.35, sdK: 1.35, bouche: "petitO", sx: 0.97, sy: 1.04, lun: -4, effets: ["exclamation", "choc"] }
  };
  // Trois visages réglés pour lui seul (yeux bien fermés quand il sourit, sourire en coin au repos) : EXPRESSIONS est partagé
  // avec linouche-anime.js et compagnons-anime.js, on n'y touche pas pour lui.
  const SIENNES = {
    neutre: { hG: 0.13, hD: 0.13, sgY: -1, sdY: -4, sgA: -3, sdA: -5, tete: 2.5, bouche: "accueil" },
    ravi: { hG: 0.45, hD: 0.45, bG: 0.66, bD: 0.66, py: -3, sgY: -9, sdY: -9, sgK: 1.3, sdK: 1.3, bouche: "grand", tete: 4, sx: 0.97, sy: 1.04 },
    clinDoeil: { hG: 0.02, bG: 0.22, hD: 0.45, bD: 0.62, sgY: -7, sdY: 5, sdA: -6, bouche: "malin", tete: -5 }
  };
  const reglages = nom => Object.assign({}, BASE, SIENNES[nom] || EXPRESSIONS[nom] || SIENNES.neutre);

  // ---- Les yeux spéciaux : remplacent la pupille (cœur qui bat, étoile qui tourne, spirale d'étourdi) ----
  function etoile(r1, r2, n) {
    let d = "";
    for (let i = 0; i < 2 * n; i++) { const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2; d += (i ? "L" : "M") + n1(r * Math.cos(a)) + " " + n1(r * Math.sin(a)); }
    return d + "Z";
  }
  function spirale() {
    let d = "";
    for (let i = 0; i <= 40; i++) { const a = i * 0.45, r = 1 + i * 0.27; d += (i ? "L" : "M") + n1(r * Math.cos(a)) + " " + n1(r * Math.sin(a)); }
    return d;
  }
  const COEUR = "M0 10 C-15 0 -10 -13 0 -5 C10 -13 15 0 0 10Z";
  const YEUX = {
    coeur: '<path d="' + COEUR + '" fill="#e0526b"/><circle cx="-5" cy="-4" r="2.6" fill="#fff"/>',
    etoile: '<path d="' + etoile(13, 5.6, 5) + '" fill="#d9b26f" stroke="#a8792f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-3" cy="-4" r="2.2" fill="#fff"/>',
    spirale: '<path d="' + spirale() + '" fill="none" stroke="#21140b" stroke-width="2.6" stroke-linecap="round"/>'
  };

  // ---- Les effets autour de la tête : chacun ses formes (class "e"), puis où elles sont à l'instant t ----
  // image(formes, t, age) : t = temps qui passe (s), age = depuis quand l'effet est là (s). Repère : celui de la tête.
  const cycle = (t, periode, decalage) => (((t / periode + decalage) % 1) + 1) % 1;
  const surgit = a => (a <= 0 ? 0 : a >= 1 ? 1 : 1 - Math.pow(2, -9 * a) * Math.cos(a * 11)); // arrive en rebondissant
  function placer(el, x, y, s, r, o) {
    el.setAttribute("transform", "translate(" + n1(x) + " " + n1(y) + ") rotate(" + n1(r || 0) + ") scale(" + Math.max(0, Math.round(s * 100) / 100) + ")");
    el.setAttribute("opacity", Math.max(0, Math.min(1, Math.round(o * 100) / 100)));
  }
  const fois = (n, html) => Array.from({ length: n }, () => html).join("");
  const GOUTTE = "M0 -10 C4 -3 7 1 7 4 A7 7 0 0 1 -7 4 C-7 1 -4 -3 0 -10Z";
  const ETINCELLE = "M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z";
  const OR = "#d9b26f", BLEU = "#6fb7ea";
  const EFFETS = {
    // deux gouttes de chaque côté, sous les lunettes, qui coulent sur les joues
    larmes: {
      html: fois(4, '<path class="e" d="' + GOUTTE + '" fill="' + BLEU + '"/>'),
      image(els, t) {
        els.forEach((el, i) => { const c = i % 2 ? 1 : -1, p = cycle(t, 1.1, i < 2 ? 0 : 0.5); placer(el, 150 + c * (56 + p * 5), 150 + p * p * 44, 0.5 + 0.45 * Math.min(1, p * 5), 0, p < 0.75 ? 1 : (1 - p) / 0.25); });
      }
    },
    // une grosse goutte sur la tempe, qui grossit puis glisse
    sueur: {
      html: '<path class="e" d="' + GOUTTE + '" fill="#8ccbf2"/>',
      image(els, t) { const p = cycle(t, 2.4, 0.3); placer(els[0], 238, 72 + Math.max(0, p - 0.25) * 36, 1.1 * Math.min(1, p * 4), 0, p < 0.8 ? 1 : (1 - p) / 0.2); }
    },
    coeurs: {
      html: fois(3, '<path class="e" d="' + COEUR + '" fill="#e0526b"/>'),
      image(els, t) {
        const D = [[56, 120], [246, 104], [222, 52]];
        els.forEach((el, i) => { const p = cycle(t, 2, i / 3); placer(el, D[i][0] + Math.sin(p * 6.3) * 6, D[i][1] - p * 46, 0.35 + 0.55 * Math.min(1, p * 3), Math.sin(p * 6.3) * 10, p < 0.65 ? 1 : (1 - p) / 0.35); });
      }
    },
    etoiles: {
      html: fois(4, '<path class="e" d="' + ETINCELLE + '" fill="' + OR + '"/>'),
      image(els, t) { const D = [[44, 76], [256, 66], [42, 168], [260, 176]]; els.forEach((el, i) => placer(el, D[i][0], D[i][1], 0.9 * Math.max(0, Math.sin(t * 4.2 + i * 1.7)), t * 40, 1)); }
    },
    zzz: {
      html: fois(3, '<path class="e" d="M-7 -7 H7 L-7 7 H7" fill="none" stroke="#9cc3ea" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
      image(els, t) { els.forEach((el, i) => { const p = cycle(t, 2.6, i / 3); placer(el, 226 + p * 34, 72 - p * 56, 0.55 + p * 0.75, -12 + p * 14, p < 0.15 ? p / 0.15 : p > 0.7 ? (1 - p) / 0.3 : 1); }); }
    },
    // un petit nuage gris entre les oreilles, qui lui pleut sur la tête
    nuage: {
      html: '<g class="e"><circle cx="-17" cy="3" r="12" fill="#5b6270"/><circle cx="1" cy="-5" r="16" fill="#5b6270"/><circle cx="18" cy="3" r="11" fill="#5b6270"/><rect x="-29" y="1" width="58" height="14" rx="7" fill="#5b6270"/></g>' +
        fois(3, '<path class="e" d="M0 0 L-2 7" stroke="' + BLEU + '" stroke-width="3" stroke-linecap="round"/>'),
      image(els, t, age) {
        const y = 20 + Math.sin(t * 2) * 2, a = surgit(age / 0.5);
        placer(els[0], 150, y, a, 0, 1);
        for (let i = 1; i < 4; i++) { const p = cycle(t, 0.7, i / 3); placer(els[i], 134 + (i - 1) * 16 - p * 3, y + 16 + p * 20, a, 0, 1 - p); }
      }
    },
    // le signe de colère des dessins animés, qui palpite sur le front
    colere: {
      html: '<path class="e" d="M-10 -3 Q-3 -3 -3 -10 M3 -10 Q3 -3 10 -3 M10 3 Q3 3 3 10 M-3 10 Q-3 3 -10 3" fill="none" stroke="#d94a3a" stroke-width="4.5" stroke-linecap="round"/>',
      image(els, t, age) { placer(els[0], 216, 50, surgit(age / 0.4) * (1 + 0.18 * Math.abs(Math.sin(t * 5))), 0, 1); }
    },
    // trois étoiles qui tournent autour de la tête
    tourbillon: {
      html: fois(3, '<path class="e" d="' + etoile(10, 4.4, 5) + '" fill="' + OR + '"/>'),
      image(els, t) { els.forEach((el, i) => { const a = t * 2.6 + i * 2.094; placer(el, 150 + 68 * Math.cos(a), 26 + 12 * Math.sin(a), 0.6 + 0.2 * Math.sin(a), t * 120, 1); }); }
    },
    // une ampoule qui s'allume au-dessus de la tête
    idee: {
      html: '<g class="e"><path d="M0 -26 V-32 M18 -18 L22 -22 M-18 -18 L-22 -22 M26 -4 H32 M-26 -4 H-32" stroke="#f4d27a" stroke-width="3.5" stroke-linecap="round"/></g>' +
        '<g class="e"><circle cy="-4" r="13" fill="#f4d27a"/><rect x="-6" y="5" width="12" height="7" fill="#f4d27a"/><rect x="-6.5" y="11" width="13" height="8" rx="3" fill="#8b8f99"/><path d="M-4 6 L-2 -2 L2 -2 L4 6" fill="none" stroke="#c98a2b" stroke-width="2"/></g>',
      image(els, t, age) { const a = surgit(age / 0.5); placer(els[1], 254, 36, a, 0, 1); placer(els[0], 254, 36, a * (1 + 0.08 * Math.sin(t * 6)), 0, 0.45 + 0.55 * Math.abs(Math.sin(t * 3))); }
    },
    question: {
      html: '<g class="e"><path d="M-8 -9 Q-8 -19 0 -19 Q9 -19 9 -10 Q9 -4 2 -1 Q0 0 0 5" fill="none" stroke="' + OR + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cy="14" r="3.6" fill="' + OR + '"/></g>',
      image(els, t, age) { placer(els[0], 256, 40, surgit(age / 0.5), Math.sin(t * 3) * 10, 1); }
    },
    exclamation: {
      html: '<g class="e"><rect x="-4" y="-21" width="8" height="25" rx="4" fill="#e0603f"/><circle cy="12" r="4.5" fill="#e0603f"/></g>',
      image(els, t, age) { placer(els[0], 254, 38, surgit(age / 0.4), age < 0.7 ? Math.sin(t * 22) * 6 : 0, 1); }
    },
    // petits traits de surprise de chaque côté du haut de la tête
    choc: {
      html: '<path class="e" d="M0 0 L-13 -5 M2 -9 L-6 -20 M11 -13 L10 -26" fill="none" stroke="' + OR + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path class="e" d="M0 0 L13 -5 M-2 -9 L6 -20 M-11 -13 L-10 -26" fill="none" stroke="' + OR + '" stroke-width="4.5" stroke-linecap="round"/>',
      image(els, t, age) { const s = surgit(age / 0.4) * (1 + 0.06 * Math.sin(t * 8)); placer(els[0], 46, 40, s, 0, 1); placer(els[1], 254, 40, s, 0, 1); }
    },
    // les yeux fermés de celui qui dort : un trait en arc sur chaque paupière
    yeuxFermes: {
      html: fois(2, '<path class="e" d="M-14 -3 Q0 8 14 -3" fill="none" stroke="' + SOMBRE + '" stroke-width="4.5" stroke-linecap="round"/>'),
      image(els) { placer(els[0], 113, 126, 1, 0, 1); placer(els[1], 187, 126, 1, 0, 1); }
    },
    rire: { html: "" } // pas de forme : le rire secoue la tête (voir « la vie » dans creer)
  };

  // ---- Les formes calculées à partir des réglages (servent au dessin animé comme au dessin fixe) ----
  const OEIL = { g: { cx: 113, cote: 1, pupille: 4 }, d: { cx: 187, cote: -1, pupille: -4 } };
  const CY = 117, RX = 21, RY = 21;
  function formes(E) {
    const f = {};
    for (const c of ["g", "d"]) {
      const o = OEIL[c], h = E["h" + (c === "g" ? "G" : "D")], a = E["a" + (c === "g" ? "G" : "D")], b = E["b" + (c === "g" ? "G" : "D")];
      // paupière du haut : tout ce qui est au-dessus d'une droite qui coupe l'œil (le bord a un trait foncé, le reste est hors de l'œil)
      const y0 = CY - RY - 3 + (2 * RY + 6) * h, t = Math.tan((a * Math.PI) / 180) * o.cote, x1 = o.cx - 30, x2 = o.cx + 30;
      f["paupiere-" + c] = "M" + x1 + " " + n1(y0 - 30 * t) + " L" + x2 + " " + n1(y0 + 30 * t) + " L" + x2 + " " + (CY - 60) + " L" + x1 + " " + (CY - 60) + " Z";
      // paupière du bas : un grand rond qui remonte, l'œil sourit
      const R = 34, yb = CY + RY + 3 - (2 * RY + 6) * b + R;
      f["bas-" + c] = "M" + (o.cx - R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (o.cx + R) + " " + n1(yb) + " A" + R + " " + R + " 0 1 1 " + (o.cx - R) + " " + n1(yb) + " Z";
      f["pupille-" + c] = "translate(" + n1(o.cx + o.pupille + E.px) + " " + n1(CY + 3 + E.py) + ") scale(" + n1(E.s * 100) / 100 + ")";
      const Y = E["s" + c + "Y"], A = E["s" + c + "A"], K = E["s" + c + "K"];
      f["sourcil-" + c] = { d: "M-17 4 Q0 " + n1(4 - 10 * K) + " 17 4", transform: "translate(" + o.cx + " " + n1(73 + Y) + ") rotate(" + n1(A * o.cote) + ")" };
    }
    f.tete = "rotate(" + n1(E.tete) + " 150 205)";
    f.pose = "rotate(" + n1(E.pench) + " 150 330) translate(150 330) scale(" + n1(E.sx * 100) / 100 + " " + n1(E.sy * 100) / 100 + ") translate(-150 -330)";
    f.eclat = n1(E.ecl);
    return f;
  }

  // ---- Le dessin ----
  const OMBRE = "#a5632b", SWEAT = "#363c4a", SWEAT_O = "#262b36", SWEAT_L = "#474e60";
  const vol = (id, d, base, ombre, dx, dy, dedans) => '<clipPath id="§U§-' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + ombre + '"/><g clip-path="url(#§U§-' + id + ')"><path d="' + d + '" fill="' + base + '" transform="translate(' + dx + " " + dy + ')"/>' + (dedans || "") + "</g>";
  const ov = (x, y, a, b) => "M" + (x - a) + " " + y + "A" + a + " " + b + " 0 1 1 " + (x + a) + " " + y + "A" + a + " " + b + " 0 1 1 " + (x - a) + " " + y + "Z";
  // Patte d'ours, dessinée doigts vers le bout du bras : 3 doigts ronds, la paume, le coussinet et 3 petits coussinets clairs
  const PATTE = '<g class="patte">' +
    '<circle cx="-12.5" cy="12.5" r="8.5" fill="' + POIL + '"/><circle cx="0" cy="17.5" r="8.5" fill="' + POIL + '"/><circle cx="12.5" cy="12.5" r="8.5" fill="' + POIL + '"/>' +
    '<circle r="20" fill="' + POIL + '"/>' +
    '<ellipse cx="0" cy="-2" rx="10.5" ry="8.5" fill="#f2d2a8"/><circle cx="-12" cy="14" r="4" fill="#f2d2a8"/><circle cx="0" cy="19" r="4" fill="#f2d2a8"/><circle cx="12" cy="14" r="4" fill="#f2d2a8"/>' +
    "</g>";
  const BRAS_SVG = '<path class="manche" stroke="#474e60" stroke-width="35" stroke-linecap="round"/><path class="poignet" stroke="#d9b26f" stroke-width="10"/>' + PATTE;
  const UN_OEIL = c => {
    const o = OEIL[c];
    return '<g data-p="oeil-' + c + '"><clipPath id="§U§-' + c + '"><ellipse cx="' + o.cx + '" cy="' + CY + '" rx="' + (RX + 1.2) + '" ry="' + (RY + 1.2) + '"/></clipPath>' +
      '<ellipse cx="' + o.cx + '" cy="' + CY + '" rx="' + RX + '" ry="' + RY + '" fill="#fffaf0"/>' +
      '<g clip-path="url(#§U§-' + c + ')">' +
        '<g data-p="pupille-' + c + '"><ellipse rx="14.2" ry="16.2" fill="#5f3415"/><path d="M-12.2 4 Q0 0 12.2 4 Q10 13.8 0 13.8 Q-10 13.8 -12.2 4 Z" fill="#c98138"/><ellipse cy="-1" rx="9.6" ry="11.4" fill="#1d0f08"/><circle cx="4" cy="-6" r="4.7" fill="#fff"/><circle cx="-4.5" cy="6" r="1.9" fill="#fff" opacity=".8"/><circle class="eclat" cx="-5" cy="6" r="2.6" fill="#fff" opacity="0"/></g>' +
        '<ellipse cx="' + o.cx + '" cy="' + CY + '" rx="' + RX + '" ry="' + RY + '" fill="none" stroke="' + SOMBRE + '" stroke-width="3.5"/>' +
        '<path data-p="paupiere-' + c + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="4.5"/>' +
        '<path data-p="bas-' + c + '" fill="' + POIL + '" stroke="' + SOMBRE + '" stroke-width="4.5"/>' +
      "</g></g>";
  };
  const DESSIN =
    '<svg class="diosl" viewBox="20 20 260 330" aria-hidden="true" focusable="false">' +
      '<ellipse class="ombre" cx="150" cy="334" rx="72" ry="8" fill="#000" opacity=".35"/>' +
      '<g class="corps" data-p="corps"><g data-p="pose">' +
        '<rect class="jambe" x="104" y="268" width="36" height="50" fill="' + OMBRE + '"/><rect class="jambe" x="160" y="268" width="36" height="50" fill="' + OMBRE + '"/>' +
        '<g class="pied">' + vol("pied-g", ov(118, 319, 28, 14.5), POIL, OMBRE, -3, -4, '<path d="M107 323 v8 M119 325 v8" stroke="' + OMBRE + '" stroke-width="3" stroke-linecap="round"/>') + '</g><g class="pied">' + vol("pied-d", ov(182, 319, 28, 14.5), POIL, OMBRE, -3, -4, '<path d="M181 325 v8 M193 323 v8" stroke="' + OMBRE + '" stroke-width="3" stroke-linecap="round"/>') + "</g>" +
        '<g class="sweat">' + vol("sweat", "M130 176 H170 C198 178 212 204 216 238 C219 262 218 280 212 290 Q206 298 150 298 Q94 298 88 290 C82 280 81 262 84 238 C88 204 102 178 130 176Z", SWEAT, SWEAT_O, -10, -5,
          '<g class="ourlet"><path d="M70 283 Q150 299 230 283 V304 H70Z" fill="' + SWEAT_O + '"/><path d="M70 283 Q150 299 230 283" fill="none" stroke="#d9b26f" stroke-width="4.5"/></g>') + "</g>" +
        '<path d="M116 281 L123 262 Q150 257 177 262 L184 281" fill="none" stroke="' + SWEAT_L + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // les deux bras passent devant le sweat : derrière, son coin arrondi coupait la patte baissée (remarque de David, 11 déc. 2026)
        '<g data-p="bras-g">' + BRAS_SVG + "</g>" +
        '<g data-p="bras-d">' + BRAS_SVG + "</g>" +
        '<g data-p="capuche">' + vol("capuche", "M150 160 C216 160 241 176 235 199 C229 221 196 229 170 232 L150 247 L130 232 C104 229 71 221 65 199 C59 176 84 160 150 160Z", SWEAT_L, SWEAT_O, -5, -5) +
          '<path d="M106 196 H194 L168 225 L150 240 L132 225 Z" fill="#fff3df"/><path d="M106 196 H194 L183 209 Q150 220 117 209 Z" fill="#e3cba6"/>' +
          '<path d="M66 201 Q74 224 130 232 L150 247 L170 232 Q226 224 234 201" fill="none" stroke="#d9b26f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<path d="M130 229 L127 254 M170 229 L173 254" stroke="#ecd3a0" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="126.5" cy="257" r="5" fill="#d9b26f"/><circle cx="173.5" cy="257" r="5" fill="#d9b26f"/>' +
        '<g data-p="tete">' +
          '<g class="oreille">' + vol("or-g", ov(76, 58, 31, 30), POIL, OMBRE, -3, -4) + vol("in-g", ov(77, 60, 19, 18), "#e8a883", "#c98260", 2, 6, '<path d="M60 90 L66 70 L73 78 L78 63 L85 74 L93 62 L100 84 Z" fill="#f4d8b0"/>') + "</g>" +
          '<g class="oreille droite">' + vol("or-d", ov(224, 58, 31, 30), POIL, OMBRE, -5, -4) + vol("in-d", ov(223, 60, 19, 18), "#e8a883", "#c98260", 2, 6, '<path d="M240 90 L234 70 L227 78 L222 63 L215 74 L207 62 L200 84 Z" fill="#f4d8b0"/>') + "</g>" +
          '<g class="meche">' + vol("meche", "M118 60 C114 42 122 27 139 19 C136 27 138 31 143 33 C148 21 160 14 176 15 C167 22 165 28 167 34 C173 29 180 28 188 31 C184 40 182 50 180 62 Z", POIL, OMBRE, -5, 1) + "</g>" +
          vol("tete", "M150 39 C204 39 239 68 245 112 C246 122 249 130 256 137 C252 140 248 141 244 142 C247 147 250 150 254 153 C247 165 239 173 229 179 L235 184 C215 199 187 206 150 206 C113 206 85 199 65 184 L71 179 C61 173 53 165 46 153 C50 150 53 147 56 142 C52 141 48 140 44 137 C51 130 54 122 55 112 C61 68 96 39 150 39Z", POIL, OMBRE, -9, -8,
            '<ellipse cx="112" cy="55" rx="25" ry="7.5" fill="#d39858" transform="rotate(-24 112 55)"/>') +
          vol("museau", "M150 131 C178 131 197 145 201 163 L208 164 L202 172 L206 177 L198 180 C190 194 172 201 150 201 C128 201 110 194 102 180 L94 177 L98 172 L92 164 L99 163 C103 145 122 131 150 131Z", "#f7dfba", "#e0b57f", -3, -5) +
          '<g data-p="bouche"></g>' +
          '<g class="yeux">' + UN_OEIL("g") + UN_OEIL("d") + "</g>" +
          '<g data-p="lunettes">' +
            '<rect class="verre" x="81" y="92" width="64" height="50" rx="15" fill="#d9b26f" fill-opacity="0" stroke="#121316" stroke-width="11"/>' +
            '<rect class="verre" x="155" y="92" width="64" height="50" rx="15" fill="#d9b26f" fill-opacity="0" stroke="#121316" stroke-width="11"/>' +
            '<rect x="140" y="103" width="20" height="9" rx="4.5" fill="#121316"/>' +
            '<path d="M78 103 L57 99 M222 103 L243 99" stroke="#121316" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M97 90.5 H129 M171 90.5 H203" stroke="#5d626e" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path d="M79 100 h5 M216 100 h5" stroke="#dfe3ea" stroke-width="4" stroke-linecap="round"/>' +
            '<path d="M90 126 L97 109 M205 126 L212 109" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/>' +
          "</g>" +
          '<path d="M131 149 Q150 140 169 149 Q172 160 150 168 Q128 160 131 149Z" fill="' + SOMBRE + '"/><ellipse cx="143" cy="151" rx="6.5" ry="2.6" fill="#a77f63"/>' +
          '<path data-p="sourcil-g" fill="none" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>' +
          '<path data-p="sourcil-d" fill="none" stroke="#5a3a22" stroke-width="7" stroke-linecap="round"/>' +
        "</g>" +
        '<g data-p="devant"><g data-p="loupe" opacity="0"><path class="manche-loupe" stroke="' + SOMBRE + '" stroke-width="8" stroke-linecap="round"/>' +
          '<circle class="verre-loupe" r="27" fill="#cfe6ff" fill-opacity=".16" stroke="#d9b26f" stroke-width="6"/></g></g>' +
      "</g></g>" +
    "</svg>";

  // Les bras : épaule fixe, un angle (0 = pendu, 90 = à l'horizontale vers l'extérieur, 180 = levé) et une longueur
  const EPAULES = { d: [205, 200], g: [95, 200] }, COTES = { d: 1, g: -1 };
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

  // ---- Le dessin fixe d'une expression, en texte (sans navigateur) : pour fabriquer img/nounours-*.svg ----
  // bras : { g: [angle, longueur, devant?], d: [...] } ; par défaut, pendus
  function dessin(nom, opt) {
    opt = opt || {};
    const E = reglages(nom), f = formes(E);
    let s = DESSIN.split("§U§").join("diosl-" + nom);
    const attr = (p, a, v) => { s = s.replace('data-p="' + p + '"', 'data-p="' + p + '" ' + a + '="' + v + '"'); };
    for (const c of ["g", "d"]) {
      attr("paupiere-" + c, "d", f["paupiere-" + c]);
      attr("bas-" + c, "d", f["bas-" + c]);
      attr("pupille-" + c, "transform", f["pupille-" + c]);
      attr("sourcil-" + c, "d", f["sourcil-" + c].d);
      attr("sourcil-" + c, "transform", f["sourcil-" + c].transform);
      const [a, L, devant] = (opt.bras && opt.bras[c]) || [19, 62];
      const g = geometrieBras(c, a, L);
      const avant = s.indexOf('data-p="bras-' + c + '"');
      let bloc = s.slice(s.lastIndexOf("<g", avant), s.indexOf("</g></g>", avant) + 8);
      const neuf = bloc.replace('class="manche"', 'class="manche" d="' + g.manche + '"').replace('class="poignet"', 'class="poignet" d="' + g.poignet + '"')
        .replace('<g class="patte">', '<g class="patte" transform="' + g.main + '">');
      s = s.replace(bloc, devant ? "" : neuf);
      if (devant) s = s.replace('<g data-p="devant">', '<g data-p="devant">' + neuf);
    }
    s = s.replace(/class="eclat"([^>]*)opacity="0"/g, 'class="eclat"$1opacity="' + f.eclat + '"');
    attr("tete", "transform", f.tete);
    attr("pose", "transform", f.pose);
    attr("lunettes", "transform", "translate(0 " + E.lun + ")");
    s = s.replace('<g data-p="bouche"></g>', '<g data-p="bouche">' + BOUCHES[E.bouche] + "</g>");
    return s;
  }

  // ---- Il suit du regard la souris ou le doigt, puis revient au bout de 1,8 s (22 déc. 2026) ----
  // poserVisage : redessine le visage ; rend { x, y }, le décalage à ajouter aux pupilles. Rien si les animations sont coupées.
  function regard(svg, poserVisage) {
    const G = { x: 0, y: 0 };
    if (calme() || typeof document === "undefined") return G;
    let cx = 0, cy = 0, va = false, fin = null;
    function suivre() {
      if (!svg.isConnected) { va = false; return; }
      G.x += (cx - G.x) * 0.16; G.y += (cy - G.y) * 0.16;
      const fini = Math.abs(cx - G.x) + Math.abs(cy - G.y) < 0.05;
      if (fini) { G.x = cx; G.y = cy; }
      poserVisage();
      if (fini) va = false; else requestAnimationFrame(suivre);
    }
    function vers(x, y) { cx = x; cy = y; if (!va) { va = true; requestAnimationFrame(suivre); } }
    function viser(e) {
      if (!svg.isConnected) { document.removeEventListener("pointermove", viser); return; }
      const b = svg.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * 0.32), n = Math.hypot(dx, dy) || 1, f = Math.min(1, n / 160);
      vers((dx / n) * 5 * f, (dy / n) * 4.5 * f);
      clearTimeout(fin); fin = setTimeout(() => vers(0, 0), 1800);
    }
    document.addEventListener("pointermove", viser, { passive: true });
    return G;
  }

  function creer(hote, options) {
    options = options || {};
    const A = animateur(), anim = A.anim, pause = A.pause;     // ses gestes à lui (voir animateur)
    const uid = "diosl" + Math.random().toString(36).slice(2, 8);
    hote.insertAdjacentHTML("beforeend", DESSIN.split("§U§").join(uid));
    const svg = hote.lastElementChild;
    const $ = p => svg.querySelector('[data-p="' + p + '"]');
    const corps = $("corps"), pose = $("pose");
    const BRAS = { d: { a: 19, L: 62 }, g: { a: 19, L: 62 } };
    const LUN = { dy: 0, r: 0 };
    let E = reglages("neutre"), nomExpr = "neutre", parle = false;
    let loupeVisible = false, occupe = false, minuteurTic = null;

    // ---- La vie (façon Duo) : effets autour de la tête, yeux spéciaux, oreilles et cordons qui rebondissent ----
    // Un seul minuteur d'image, qui s'arrête de lui-même quand tout est immobile. Rien de tout cela sans mouvement (calme).
    const oreilles = svg.querySelectorAll(".oreille");
    // les deux cordons du sweat deviennent deux pendules (même dessin, même place)
    const vieuxCordon = pose.querySelector('path[d="M130 229 L127 254 M170 229 L173 254"]');
    vieuxCordon.insertAdjacentHTML("beforebegin",
      '<g data-p="cordon-g"><path d="M130 229 L127 254" stroke="#ecd3a0" stroke-width="5" stroke-linecap="round"/><circle cx="126.5" cy="257" r="5" fill="#d9b26f"/></g>' +
      '<g data-p="cordon-d"><path d="M170 229 L173 254" stroke="#ecd3a0" stroke-width="5" stroke-linecap="round"/><circle cx="173.5" cy="257" r="5" fill="#d9b26f"/></g>');
    pose.querySelectorAll(':scope > circle[cy="257"]').forEach(b => b.remove());
    vieuxCordon.remove();
    // chaque pupille reçoit ses formes spéciales, cachées
    for (const c of ["g", "d"]) {
      const p = $("pupille-" + c);
      p.innerHTML = '<g class="pupille-normale">' + p.innerHTML + "</g>" +
        Object.keys(YEUX).map(n => '<g class="yeux-' + n + '" display="none"><g class="tourne">' + YEUX[n] + "</g></g>").join("");
    }
    $("tete").insertAdjacentHTML("beforeend", '<g data-p="effets"></g>');
    const couche = $("effets"), actifs = new Map();
    const maintenant = () => (typeof performance !== "undefined" ? performance.now() : 0);
    const debutVie = maintenant();
    let yeuxSpeciaux = null, secousse = 0, sautTete = 0, vieActive = false, tPrec = 0, avant = null;
    // Les ressorts : [angle, vitesse]. og, od : oreilles ; cg, cd : cordons (plus mous, ils balancent plus longtemps)
    const R = { og: [0, 0], od: [0, 0], cg: [0, 0], cd: [0, 0] };
    const RAIDEUR = { og: 170, od: 150, cg: 60, cd: 75 }, AMORTI = { og: 6.5, od: 6.5, cg: 2.8, cd: 3.2 };
    const borne = (v, m) => Math.max(-m, Math.min(m, v));
    const apres = (ms, f) => { if (!calme()) setTimeout(f, ms); };
    function poserTete() { $("tete").setAttribute("transform", "rotate(" + n1(E.tete + secousse) + " 150 205) translate(0 " + n1(sautTete) + ")"); }
    function poserRessorts() {
      oreilles[0].setAttribute("transform", "rotate(" + n1(R.og[0]) + " 96 80)");
      oreilles[1].setAttribute("transform", "rotate(" + n1(R.od[0]) + " 204 80)");
      $("cordon-g").setAttribute("transform", "rotate(" + n1(R.cg[0]) + " 130 229)");
      $("cordon-d").setAttribute("transform", "rotate(" + n1(R.cd[0]) + " 170 229)");
    }
    // un choc vertical (saut, atterrissage) : les oreilles s'écartent (force > 0) ou se serrent, les cordons balancent
    function pousser(force) { R.og[1] -= force; R.od[1] += force; R.cg[1] += force * 0.9; R.cd[1] -= force * 0.7; reveiller(); }
    // un élan de côté (il glisse depuis le bord) : tout part du même côté
    function pencher(force) { for (const k in R) R[k][1] += force * (k[0] === "c" ? 1.3 : 1); reveiller(); }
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
      // ce que fait le corps : la tête tourne, le corps penche, s'écrase ou s'étire ; les ressorts suivent avec retard
      const ici = { tete: E.tete + E.pench, pench: E.pench, sy: E.sy };
      const v = avant ? { tete: (ici.tete - avant.tete) / dt, pench: (ici.pench - avant.pench) / dt, sy: (ici.sy - avant.sy) / dt } : { tete: 0, pench: 0, sy: 0 };
      avant = ici;
      const cible = {
        og: borne(-0.22 * v.tete + 28 * v.sy, 22), od: borne(-0.22 * v.tete - 28 * v.sy, 22),
        cg: borne(-0.9 * E.pench - 0.25 * v.pench, 30), cd: borne(-0.9 * E.pench - 0.25 * v.pench, 30)
      };
      let immobile = Math.abs(v.tete) < 0.01 && Math.abs(v.sy) < 0.001;
      for (let pas = 0; pas < 2; pas++) for (const k in R) {
        const r = R[k], h = dt / 2;
        r[1] += (RAIDEUR[k] * (cible[k] - r[0]) - AMORTI[k] * r[1]) * h;
        r[0] += r[1] * h;
      }
      for (const k in R) if (Math.abs(R[k][0] - cible[k]) > 0.05 || Math.abs(R[k][1]) > 0.3) immobile = false;
      poserRessorts();
      // le rire secoue la tête et la fait sautiller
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
      // sans mouvement : l'effet est posé une fois, immobile et entier
      if (EFFETS[nom].image) { if (calme()) EFFETS[nom].image(a.els, 0.4, 1); else EFFETS[nom].image(a.els, t0, 0); }
      reveiller();
    }
    function changerEffets(liste) {
      for (const nom of [...actifs.keys()]) if (!liste.includes(nom)) effet(nom, false);
      liste.forEach(nom => effet(nom));
    }
    // de temps en temps, une oreille frémit
    const minuteurFrisson = calme() ? null : setInterval(() => {
      if (!svg.isConnected) { clearInterval(minuteurFrisson); return; }
      if (document.hidden || Math.random() < 0.4) return;
      const k = Math.random() < 0.5 ? "og" : "od";
      R[k][1] += (k === "og" ? -1 : 1) * (130 + Math.random() * 80);
      reveiller();
    }, 4500);

    // ---- Le visage ----
    const REG = regard(svg, () => poserVisage());
    function poserVisage() {
      const f = formes(REG.x || REG.y ? Object.assign({}, E, { px: E.px + REG.x, py: E.py + REG.y }) : E);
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
    function poserBouche() { $("bouche").innerHTML = BOUCHES[parle ? "parle" : E.bouche]; }
    // Passe d'une expression à l'autre : les chiffres glissent, la bouche change à mi-chemin
    function expression(nom, ms) {
      if (!EXPRESSIONS[nom]) nom = "neutre";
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
    // un bras passe devant le visage (lunettes, loupe), puis revient à sa place
    function devant(c, oui) {
      const el = $("bras-" + c);
      const brasD = $("bras-d");
      if (oui) $("devant").appendChild(el); else pose.insertBefore(el, c === "g" && brasD.parentNode === pose ? brasD : $("capuche"));
    }
    function poserLunettes() { $("lunettes").setAttribute("transform", "translate(0 " + n1(LUN.dy + E.lun) + ") rotate(" + n1(LUN.r) + " 150 107)"); }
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
      $("loupe").querySelector(".manche-loupe").setAttribute("d", "M" + patte[0] + " " + patte[1] + " L" + (cx + 6) + " " + (cy + 26));
    }
    function oeilGrossi(s, ms) {
      const el = $("oeil-g"), s0 = +(el.dataset.s || 1);
      return anim(ms, t => { const v = entre(s0, s, t); el.dataset.s = v; el.setAttribute("transform", "translate(113 117) scale(" + v + ") translate(-113 -117)"); });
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

    // ---- Les gestes (chacun avec sa tête) ----
    const coucou = geste(async () => {
      await Promise.all([bras("d", 140, 78, 350), expression("ravi", 250)]);
      for (let i = 0; i < 3; i++) { await bras("d", 115, 78, 200); await bras("d", 140, 78, 200); }
      await Promise.all([bras("d", 19, 62, 400), expression("neutre", 400)]);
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
      await Promise.all([bras("d", 19, 62, 280), expression("neutre", 280)]);
    }
    const remonterLunettes = geste(() => remonter(false));
    // Au toucher : un clin d'œil puis un grand sourire, et la fois d'après il remonte ses lunettes (22 déc. 2026)
    const complice = geste(async () => { await expression("clinDoeil", 200); await pause(700); await expression("ravi", 220); await pause(800); await expression("neutre", 350); });
    let nbTouchers = 0;
    const monTic = () => (nbTouchers++ % 2 ? remonterLunettes() : complice());
    // Une erreur : les lunettes glissent de travers, il est déçu, puis il les remet, décidé
    const deTravers = geste(async () => { await Promise.all([lunettes(8, -11, 260), expression("decu", 260)]); await pause(700); await remonter(true); });
    // Une série : il saute, bras levés, ravi, et ses verres s'allument en or
    const sauteOr = geste(async () => {
      rejouer(corps, "saute");
      apres(140, () => pousser(150));
      apres(340, () => pousser(-220));
      apres(550, () => pousser(300));
      await Promise.all([bras("g", 140, 70, 200), bras("d", 140, 70, 200), verresOr(2), expression("ravi", 160)]);
      await pause(200);
      await Promise.all([bras("g", 19, 62, 300), bras("d", 19, 62, 300), expression("neutre", 500)]);
    });
    // Le retour des erreurs : la loupe devant l'œil, qui grossit ; l'autre œil plissé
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
      await Promise.all([bras("d", 19, 62, 280), expression("neutre", 280)]);
    });
    // Entrées : il monte du bas (grand), ou glisse depuis le bord gauche (entre deux questions)
    function entree(c) {
      corps.classList.remove("arrive", "glisse", "respire", "saute");
      rejouer(corps, c);
      if (c === "arrive") { apres(380, () => pousser(-160)); apres(520, () => pousser(240)); }
      if (c === "glisse") { pencher(220); apres(420, () => pencher(-300)); }
      return pause(650).then(() => { corps.classList.remove(c); corps.classList.add("respire"); });
    }

    // ---- Il parle : la bouche s'ouvre et se ferme, la bulle s'écrit mot à mot ----
    function bouche(o) { parle = !!o; poserBouche(); }
    // Chaque phrase a son numéro : une phrase lancée avant (clics rapides) s'arrête d'elle-même, sans couper la nouvelle
    let numPhrase = 0;
    function dire(texte, opt) {
      opt = opt || {};
      const bulle = options.bulle;
      if (!bulle) return Promise.resolve();
      const moi = ++numPhrase;
      bouche(false);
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
            bouche(t % 2);
            if (t % 2 && i < mots.length) mots[i++].classList.add("dit");
            if (i >= mots.length && !(t % 2)) { clearInterval(minuteur); bouche(false); fin(); }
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
        if (!occupe && !document.hidden && Math.random() < 0.5) remonterLunettes();
      }, 7000);
    }

    poser("d");
    poser("g");
    poserVisage();
    poserBouche();
    corps.classList.add("respire");
    return retenir({
      svg, dire, tic, monTic, complice, coucou, remonterLunettes, deTravers, sauteOr, loupe, expression, effet,
      get expressionActuelle() { return nomExpr; },
      poserBras(c, a, L) { BRAS[c].a = a; BRAS[c].L = L; poser(c); }, devant,
      arrive: () => entree("arrive"), glisse: () => entree("glisse"),
      arreter() { tic(false); numPhrase++; clearInterval(minuteurFrisson); }
    });
  }

  // ---- Le toucher, là où le personnage n'a pas son propre clic (David, 11 déc. 2026) ----
  // Chaque personnage animé (DioSL, Linouche, les personnages ronds) est retenu par son dessin. Toucher l'un de ces endroits
  // lui fait faire son tic, comme en haut des pages ou dans la correction : écran de démarrage, bulle de l'accueil
  // (« On continue ? »), interlude d'une série (« Piège du BTS »…), bilan et flamme de fin de série, « Comment je t'appelle ? ».
  // [data-toucher="fier"] : l'écran « Nouvelle monture », une fois son animation finie (montures-anime.js) ; après le tic,
  // il reprend cette expression. Le bruit et la limite dans une classe : sons.js (même liste). Rien si les animations sont coupées.
  const pantins = typeof WeakMap === "function" ? new WeakMap() : null;
  function retenir(p) { if (pantins && p && p.svg) pantins.set(p.svg, p); return p; }
  const TOUCHER = ".dm-ourson, .bulle-accueil-perso, .interlude-ourson, .bilan-dit-perso, [data-toucher]";
  if (typeof document !== "undefined" && document.addEventListener) {
    const touches = new WeakMap();
    document.addEventListener("click", e => {
      const hote = e.target && e.target.closest ? e.target.closest(TOUCHER) : null;
      if (!hote || calme()) return;
      const p = [...hote.querySelectorAll("svg")].map(x => pantins && pantins.get(x)).find(Boolean);
      if (!p) {
        // son dessin animé n'est pas chargé : son image saute (style.css, perso-saut)
        const img = hote.querySelector("img");
        if (!img) return;
        img.classList.remove("perso-saut");
        void img.offsetWidth;
        img.classList.add("perso-saut");
        img.addEventListener("animationend", () => img.classList.remove("perso-saut"), { once: true });
        return;
      }
      const geste = p.monTic || p.remonterLunettes;
      if (typeof geste !== "function") return;
      const n = (touches.get(p) || 0) + 1;
      touches.set(p, n);
      const retour = hote.dataset.toucher;
      Promise.resolve(geste()).then(() => {
        // seul le dernier toucher remet l'expression (des touchers rapprochés ne se la disputent pas)
        if (retour && touches.get(p) === n && p.svg.isConnected) p.expression(retour, 300);
      }, () => {});
    });
  }

  const racine = typeof window !== "undefined" ? window : globalThis;
  racine.DioSL = { creer, dessin, EXPRESSIONS: Object.keys(EXPRESSIONS), EFFETS: Object.keys(EFFETS),
    // partagé avec linouche-anime.js (même moteur, mêmes effets, mêmes visages en chiffres)
    outils: { anim, pause, animateur, calme, retenir, regard, entre, rejouer, n1, effets: EFFETS, yeux: YEUX, bouches: BOUCHES, expressions: EXPRESSIONS, base: BASE } };
})();
