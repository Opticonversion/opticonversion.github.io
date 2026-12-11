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
  // Tête ronde de DioSL : le grand rond et l'ombre du bas des joues (un ton plus foncé)
  const teteRonde = (poil, fonce, cy, rx, ry) => {
    cy = cy || 120; rx = rx || 94; ry = ry || 82;
    const b = cy + ry * 0.24, x1 = 150 - rx, x2 = 150 + rx;
    return ovale(150, cy, rx, ry, poil) +
      forme("M" + (x1 + 8) + " " + n1(b) + " Q" + (x1 + 34) + " " + n1(cy + ry * 0.93) + " 150 " + n1(cy + ry * 0.98) + " Q" + (x2 - 34) + " " + n1(cy + ry * 0.93) + " " + (x2 - 8) + " " + n1(b) +
        " Q" + (x2 - 16) + " " + n1(cy + ry * 0.8) + " 150 " + n1(cy + ry) + " Q" + (x1 + 16) + " " + n1(cy + ry * 0.8) + " " + (x1 + 8) + " " + n1(b) + " Z", fonce);
  };
  // Les lunettes (class "verre" : ce qui s'allume en or pendant une série)
  const verre = (x, y, l, h, r, c, ep) => '<rect class="verre" x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="' + r + '" fill="' + OR + '" fill-opacity="0" stroke="' + c + '" stroke-width="' + ep + '"/>';
  const verreRond = (cx, cy, r, c, ep) => '<circle class="verre" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + OR + '" fill-opacity="0" stroke="' + c + '" stroke-width="' + ep + '"/>';
  const LUNETTES = {
    // monture rectangulaire arrondie, comme DioSL, plus ou moins épaisse
    carrees: (c, ep) => verre(81, 92, 64, 50, 15, c, ep) + verre(155, 92, 64, 50, 15, c, ep) +
      '<rect x="140" y="103" width="20" height="' + n1(ep * 0.8) + '" rx="' + n1(ep * 0.4) + '" fill="' + c + '"/>' + ligne("M78 104 L60 98 M222 104 L240 98", c, n1(ep * 0.8)),
    rondes: (c, ep, r) => verreRond(113, 117, r || 30, c, ep) + verreRond(187, 117, r || 30, c, ep) +
      ligne("M" + (143 - (30 - (r || 30))) + " 114 Q150 107 " + (157 + (30 - (r || 30))) + " 114", c, ep) + ligne("M" + (83 + (30 - (r || 30))) + " 110 L60 104 M" + (217 - (30 - (r || 30))) + " 110 L240 104", c, ep),
    // papillon : le coin du haut, côté extérieur, relevé en pointe
    chat: (c, ep) => forme("M88 98 Q70 86 60 78 Q60 94 84 112 Z", c) + forme("M212 98 Q230 86 240 78 Q240 94 216 112 Z", c) +
      verre(84, 94, 60, 46, 15, c, ep) + verre(156, 94, 60, 46, 15, c, ep) +
      '<rect x="142" y="104" width="16" height="6" rx="3" fill="' + c + '"/>' + ligne("M80 106 L60 100 M220 106 L240 100", c, 6)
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
  //   oreille (oreille gauche, l'autre en miroir), pivot (où elle tourne), oreillesDevant (oreilles tombantes, devant la tête)
  //   derriere (derrière la tête), tete, dessus (taches, rayures), museau (avec le nez), bouche { k, sx, y } ou bec
  //   oeil { cy, rx, ry }, iris, sourcil { c, l, y }, lunettes, lunCentre, pull, col (le haut du pull), patte, jambe, pied
  //   cadre : le cadrage des images fixes, si les oreilles dépassent (même rapport 260 × 286)
  // =====================================================================
  const PERSOS = {
    // Mamie Rosette : chatte grise, yeux verts, lunettes papillon rouges, collier de perles
    chat: (() => {
      const P = "#8f949e", F = "#767b85", C = "#eef0f3", S = "#2e2a33";
      const perles = Array.from({ length: 9 }, (_, i) => { const t = 0.1 + i * 0.1, x = (1 - t) * (1 - t) * 110 + 2 * t * (1 - t) * 150 + t * t * 190, y = (1 - t) * (1 - t) * 194 + 2 * t * (1 - t) * 222 + t * t * 194; return rond(n1(x), n1(y), 5, "#f7f0e4"); }).join("");
      return {
        nom: "Mamie Rosette", poil: P, fonce: F, sombre: S,
        oreille: forme("M64 104 Q56 52 66 30 Q72 20 84 26 Q112 44 132 60 Z", P) + forme("M76 88 Q72 56 78 40 Q98 52 114 64 Z", "#f2b3bd"),
        pivot: [92, 70],
        tete: teteRonde(P, F, 120, 96, 80) + forme("M62 142 L40 158 L66 166 Z", P) + forme("M238 142 L260 158 L234 166 Z", P),
        dessus: ligne("M150 44 V62 M128 49 L134 63 M172 49 L166 63", "#6a6f79", 7),
        museau: ovale(135, 166, 23, 17, C) + ovale(165, 166, 23, 17, C) + ovale(150, 182, 16, 10, C) +
          forme("M141 149 Q150 145 159 149 Q156 158 150 161 Q144 158 141 149 Z", "#e88a9a") +
          ligne("M110 162 L80 155 M110 171 L80 173 M190 162 L220 155 M190 171 L220 173", "#e6e8ed", 2.6),
        bouche: { k: 0.62, y: 174 }, iris: "#86c06b",
        sourcil: { c: "#5d626c", l: 6 }, lunettes: LUNETTES.chat("#c8323f", 6),
        pull: "#5b3f8c", col: perles, patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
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
      const P = "#7a5534", F = "#5e3f24", D = "#dcc092", S = "#3a2416";
      return {
        nom: "Archibald", poil: P, fonce: F, sombre: S, paupiere: D,
        oreille: forme("M72 78 Q56 46 60 18 Q88 32 108 58 Z", F), pivot: [86, 64],
        tete: teteRonde(P, F, 120, 98, 84), crane: [150, 120, 98, 84],
        museau: rond(113, 120, 43, D) + rond(187, 120, 43, D) + ovale(150, 152, 46, 38, D) + ligne("M134 64 L150 76 L166 64", F, 5) + ligne("M140 50 L150 57 L160 50", F, 4),
        bec: bec("#e9a23b", "#c27a1f", "#5a2a14"), oeil: { rx: 22, ry: 24 }, iris: "#f0b43c",
        sourcil: { c: F, l: 7, y: 70 }, lunettes: LUNETTES.rondes("#a8792f", 5, 31),
        pull: "#2f6b3e",
        col: forme("M150 204 L132 194 Q128 204 132 214 Z", OR) + forme("M150 204 L168 194 Q172 204 168 214 Z", OR) + rond(150, 204, 5, "#b8913f"),
        patte: ["aile", P, D], jambe: F, pied: "#e9a23b",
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
        nom: "Bambou", poil: P, fonce: F, sombre: "#d6d3cc", paupiere: N,
        oreille: rond(78, 54, 28, M) + rond(80, 57, 13, "#54545e"), pivot: [96, 80],
        tete: teteRonde(P, F),
        dessus: ovale(108, 123, 30, 38, N, ' transform="rotate(30 108 123)"') + ovale(192, 123, 30, 38, N, ' transform="rotate(-30 192 123)"'),
        museau: ovale(150, 161, 40, 29, "#fffdf8") + forme("M138 145 Q150 139 162 145 Q160 156 150 159 Q140 156 138 145 Z", N) + ovale(145, 145, 4, 2, "#fff", ' opacity=".35"'),
        sourcil: { c: N, l: 6, y: 70 }, lunettes: LUNETTES.rondes(OR, 5, 31),
        pull: "#a8323a", patte: ["ronde", M, "#5e5e69"], jambe: M, pied: M,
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
        nom: "Pompon", poil: P, fonce: F, sombre: "#4a3a32",
        oreille: forme("M100 72 Q74 22 82 -8 Q88 -20 102 -15 Q124 12 128 66 Z", P) + forme("M104 62 Q86 24 92 -2 Q110 12 120 58 Z", "#f2b3bd"),
        pivot: [112, 66], cadre: "20 -18 260 286",
        tete: teteRonde(P, F, 122, 92, 80),
        museau: ovale(136, 166, 21, 16, "#fffaf6") + ovale(164, 166, 21, 16, "#fffaf6"),
        nez: forme("M142 150 Q150 146 158 150 Q156 157 150 160 Q144 157 142 150 Z", "#e88a9a"),
        bouche: { k: 0.62, y: 175 },
        sourcil: { c: "#6b4a3a", l: 10 }, lunettes: LUNETTES.carrees("#9aa0a8", 6),
        pull: "#2f5597", patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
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
      const P = "#6cbf4a", F = "#4f9c33", V = "#c4e69a", S = "#23401a";
      return {
        nom: "Kiwi", poil: P, fonce: F, sombre: S,
        tete: rond(113, 96, 37, P) + rond(187, 96, 37, P) + teteRonde(P, F, 150, 106, 62),
        dessus: ovale(150, 180, 68, 27, V),
        museau: rond(143, 134, 3.2, F) + rond(157, 134, 3.2, F),
        bouche: { k: 1, sx: 1.4, y: 162 }, oeil: { cy: 94, rx: 21, ry: 23 },
        sourcil: { c: "#3d7a26", l: 6, y: 60 },
        lunettes: verreRond(187, 94, 30, OR, 5) + ligne("M215 106 Q232 140 214 178", OR, 2.5), lunCentre: [187, 94],
        pull: "#e0a92e", patte: ["grenouille", P, V], jambe: F, pied: P,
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
        nom: "Biscuit", poil: P, fonce: F, sombre: N,
        oreille: forme("M98 50 Q62 38 47 74 Q35 114 44 152 Q53 174 71 163 Q86 124 108 68 Z", E), pivot: [94, 56], oreillesDevant: true,
        tete: teteRonde(P, F),
        museau: ovale(150, 164, 46, 32, "#f4e2c4") + forme("M133 146 Q150 137 167 146 Q165 160 150 164 Q135 160 133 146 Z", N) + ovale(144, 145, 5, 2.4, "#fff", ' opacity=".35"'),
        bouche: { k: 0.9, y: 176 },
        bouches: { langue: '<path d="M126 161 Q150 169 174 161 Q172 192 150 192 Q128 192 126 161 Z" fill="#3a2416"/>' +
          '<path d="M137 176 Q150 172 163 176 L163 199 Q163 213 150 213 Q137 213 137 199 Z" fill="#ef7a86"/>' + ligne("M150 182 V202", "#d65a6a", 2.5) },
        sourcil: { c: N, l: 8 }, lunettes: LUNETTES.carrees("#6b4423", 8),
        pull: "#6b7a2e", patte: ["ronde", P, "#f4e2c4"], jambe: F, pied: P,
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
      const P = "#9aa0a6", F = "#82888f", C = "#e6e2dc";
      const oreille = rond(68, 64, 38, P) + rond(72, 68, 24, C) + rond(40, 52, 9, P) + rond(38, 74, 9, P) + rond(52, 96, 9, P) + rond(56, 32, 9, P);
      return {
        nom: "Margot", poil: P, fonce: F, sombre: "#2b2b30",
        oreille, pivot: [96, 84], tete: teteRonde(P, F),
        museau: ovale(150, 188, 30, 14, C) + ovale(150, 152, 17, 23, "#2b2b30") + ovale(145, 141, 4.5, 6, "#fff", ' opacity=".3"'),
        bouche: { k: 0.72, y: 185 },
        sourcil: { c: "#5d636b", l: 7 }, lunettes: LUNETTES.rondes("#3f8f6a", 5, 30),
        pull: "#c8692e", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const N = "#343a48", B = "#f4f4f2";
      return {
        nom: "Gaston", poil: N, fonce: "#272c38", sombre: "#22252c", paupiere: B,
        tete: teteRonde(N, "#272c38"),
        museau: rond(113, 118, 45, B) + rond(187, 118, 45, B) + ovale(150, 160, 54, 40, B),
        bec: bec("#e9a23b", "#c27a1f", "#5a2a14"),
        sourcil: { c: N, l: 6, y: 82 }, lunettes: LUNETTES.rondes(OR, 4, 29),
        pull: "#4b8fc4", patte: ["aile", N, "#4a5163"], jambe: "#e9a23b", pied: "#e9a23b",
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
      const P = "#e8892e", F = "#c96f1c", C = "#faf1e4", R = "#3a2010";
      const rayures = (x1, x2) => forme("M" + x1 + " 110 L" + x2 + " 117 L" + x1 + " 125 Z", R) + forme("M" + (x1 + 3) + " 138 L" + x2 + " 142 L" + (x1 + 5) + " 151 Z", R);
      return {
        nom: "Paprika", poil: P, fonce: F, sombre: "#2a1a10",
        oreille: rond(76, 60, 28, P) + rond(78, 63, 15, C), pivot: [96, 82], tete: teteRonde(P, F),
        dessus: ligne("M150 42 V60 M130 46 L136 61 M170 46 L164 61", R, 7) + rayures(57, 84) + '<g transform="translate(300 0) scale(-1 1)">' + rayures(57, 84) + "</g>",
        museau: ovale(135, 166, 24, 18, C) + ovale(165, 166, 24, 18, C) + ovale(150, 184, 18, 11, C) +
          forme("M141 149 Q150 145 159 149 Q156 158 150 161 Q144 158 141 149 Z", "#d86a7a"),
        bouche: { k: 0.62, y: 175 },
        sourcil: { c: R, l: 7 }, lunettes: LUNETTES.carrees("#24325c", 7),
        pull: "#1f6f8b", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const P = "#e8b04a", F = "#c98a3a", M = "#b5652a", C = "#f6e2b8";
      const criniere = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * Math.PI; return rond(n1(150 + 90 * Math.cos(a)), n1(122 + 80 * Math.sin(a)), 26, M); }).join("") + ovale(150, 122, 98, 88, M);
      return {
        nom: "Léon", poil: P, fonce: F, sombre: "#3a2010",
        derriere: criniere, oreille: rond(88, 62, 20, P) + rond(89, 64, 10, F), pivot: [98, 78],
        tete: teteRonde(P, F, 124, 86, 78), crane: [150, 124, 86, 78],
        museau: ovale(135, 167, 23, 17, C) + ovale(165, 167, 23, 17, C) + ovale(150, 185, 16, 10, C) +
          forme("M139 148 Q150 143 161 148 Q158 159 150 162 Q142 159 139 148 Z", "#5a2e12"),
        bouche: { k: 0.66, y: 177 },
        sourcil: { c: "#5a2e12", l: 8 }, lunettes: LUNETTES.carrees("#1d1d22", 9),
        pull: "#8a2f4a", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const P = "#a3adbf", F = "#8f9bb0", R = "#e8b4c0";
      return {
        nom: "Ella", poil: P, fonce: F, sombre: "#3d4452",
        oreille: forme("M98 76 Q62 48 34 66 Q12 90 20 132 Q28 174 66 182 Q88 184 100 160 Z", F) + forme("M88 88 Q62 68 44 82 Q30 100 34 130 Q40 162 68 168 Q84 168 92 150 Z", R),
        pivot: [96, 110], tete: teteRonde(P, F, 120, 90, 82), crane: [150, 120, 90, 82],
        nez: forme("M134 134 Q131 158 137 172 Q143 185 160 183 Q173 181 171 170 Q161 174 158 166 Q156 152 166 134 Z", P) +
          ligne("M138 150 Q150 154 161 150 M139 162 Q149 166 159 162", F, 3), nezDevant: true,
        bouche: { k: 0.62, sx: 1.15, y: 196 },
        sourcil: { c: "#5d6678", l: 7 }, lunettes: LUNETTES.carrees("#c45a7a", 7),
        pull: "#7a3fa0", patte: ["ronde", P, "#d3d8e2"], jambe: F, pied: P,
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
      const P = "#f0c25a", F = "#d9a040", T = "#b06a2a", O = "#8a4a1a", M = "#f6dca0";
      return {
        nom: "Zou", poil: P, fonce: F, sombre: "#3a2010",
        derriere: ligne("M126 54 L116 16 M174 54 L184 16", P, 13) + rond(116, 13, 10, O) + rond(184, 13, 10, O),
        oreille: forme("M86 92 Q54 72 28 80 Q46 106 86 106 Z", P) + forme("M80 95 Q58 84 42 85 Q56 99 80 100 Z", "#e8a8a0"), pivot: [84, 98],
        tete: teteRonde(P, F),
        dessus: ovale(78, 126, 12, 9, T) + ovale(94, 66, 11, 8, T) + ovale(208, 68, 12, 8, T) + ovale(222, 128, 12, 9, T) + ovale(150, 50, 9, 7, T) + ovale(70, 156, 8, 6, T) + ovale(230, 156, 8, 6, T),
        museau: ovale(150, 168, 54, 34, M) + ovale(137, 156, 4.5, 3.4, O) + ovale(163, 156, 4.5, 3.4, O),
        bouche: { k: 0.8, y: 181 },
        sourcil: { c: O, l: 7 }, lunettes: LUNETTES.carrees("#b9bcc4", 6),
        pull: "#2d4f8a", patte: ["sabot", P, O], jambe: F, pied: O,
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
      const P = "#6b4226", F = "#55331c", C = "#e8c4a0";
      return {
        nom: "Coco", poil: P, fonce: F, sombre: "#2a1a10", paupiere: C,
        oreille: rond(52, 120, 27, P) + rond(55, 120, 15, C), pivot: [72, 120], tete: teteRonde(P, F),
        dessus: forme("M138 46 Q142 26 152 18 Q150 31 160 28 Q154 38 162 44 Z", F),
        museau: rond(113, 118, 39, C) + rond(187, 118, 39, C) + ovale(150, 160, 56, 42, C) + rond(145, 150, 3, "#3a2010") + rond(155, 150, 3, "#3a2010"),
        bouche: { k: 0.9, y: 179 },
        sourcil: { c: "#2a1a10", l: 7, y: 76 }, lunettes: LUNETTES.rondes("#b8323a", 5, 30),
        pull: "#c8692e", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const P = "#b0b4bc", F = "#979ba4", C = "#e2e4e8";
      return {
        nom: "Mimi", poil: P, fonce: F, sombre: "#3a3438",
        oreille: rond(64, 54, 42, P) + rond(66, 56, 27, "#f2b3bd"), pivot: [96, 84], tete: teteRonde(P, F),
        museau: ovale(136, 166, 22, 16, C) + ovale(164, 166, 22, 16, C) + rond(150, 151, 8, "#e58a9a") +
          ligne("M112 162 L82 156 M112 171 L82 173 M188 162 L218 156 M188 171 L218 173", "#6a6e78", 2.4),
        bouche: { k: 0.62, y: 175 },
        sourcil: { c: "#6a6e78", l: 6 }, lunettes: LUNETTES.rondes(OR, 4, 29),
        pull: "#3a8a6a", patte: ["ronde", P, "#f2b3bd"], jambe: F, pied: P,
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
      const P = "#e8cfa8", F = "#cfb48a", E1 = "#6b4a2e", E2 = "#8a6440";
      const piquants = (couleur, decal, r) => Array.from({ length: 13 }, (_, i) => {
        const a = ((-196 + i * 17 + decal) * Math.PI) / 180, b = 0.16;
        const pt = (ang, R) => n1(150 + R * 1.05 * Math.cos(ang)) + " " + n1(126 + R * 0.92 * Math.sin(ang));
        return forme("M" + pt(a - b, 78) + " L" + pt(a, r) + " L" + pt(a + b, 78) + " Z", couleur);
      }).join("");
      return {
        nom: "Piquant", poil: P, fonce: F, sombre: "#4a3020",
        derriere: piquants(E2, 8.5, 124) + piquants(E1, 0, 118),
        tete: teteRonde(P, F),
        dessus: forme("M112 48 L122 64 L132 46 L142 62 L150 42 L158 62 L168 46 L178 64 L188 48 Q170 36 150 36 Q130 36 112 48 Z", E1),
        museau: ovale(150, 162, 40, 28, "#f4e4c8") + rond(150, 147, 10, "#22160e") + ovale(146, 143, 3.5, 2.4, "#fff", ' opacity=".35"'),
        bouche: { k: 0.7, y: 177 },
        sourcil: { c: "#4a3020", l: 7 }, lunettes: LUNETTES.rondes("#1d1d22", 6, 29),
        pull: "#2d6f8a", patte: ["ronde", F, "#f4e4c8"], jambe: E2, pied: E1,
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
      const P = "#6e7480", F = "#5a606c", C = "#d8dbe0";
      return {
        nom: "Lou", poil: P, fonce: F, sombre: "#22262e",
        oreille: forme("M64 102 Q54 44 68 16 Q76 8 86 18 Q116 46 130 62 Z", P) + forme("M76 88 Q70 48 78 30 Q100 50 114 66 Z", "#3e434e"), pivot: [94, 66],
        tete: teteRonde(P, F),
        dessus: forme("M62 130 Q100 116 150 146 Q200 116 238 130 Q230 186 150 202 Q70 186 62 130 Z", C),
        museau: ovale(150, 164, 36, 26, "#eef0f3") + forme("M137 146 Q150 140 163 146 Q161 157 150 160 Q139 157 137 146 Z", "#22262e") + ovale(145, 145, 4, 2, "#fff", ' opacity=".35"'),
        bouche: { k: 0.72, y: 177 },
        sourcil: { c: "#3e434e", l: 7 }, lunettes: LUNETTES.carrees("#5aa0c8", 7),
        pull: "#a8323a", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const P = "#8a8f99", F = "#737882", W = "#f0f0f2", K = "#2e3038";
      return {
        nom: "Filou", poil: P, fonce: F, sombre: "#b0b4bc", paupiere: K,
        oreille: forme("M64 98 Q58 52 74 32 Q84 24 94 34 Q114 56 124 70 Z", P) + forme("M76 86 Q72 56 82 44 Q98 58 110 72 Z", W), pivot: [92, 72],
        tete: teteRonde(P, F),
        dessus: forme("M82 84 Q150 58 218 84 Q200 98 150 98 Q100 98 82 84 Z", W) +
          forme("M56 120 Q78 92 113 95 Q140 99 150 112 Q160 99 187 95 Q222 92 244 120 Q228 148 187 143 Q160 139 150 128 Q140 139 113 143 Q72 148 56 120 Z", K),
        museau: ovale(150, 167, 44, 32, W) + forme("M138 148 Q150 142 162 148 Q160 158 150 161 Q140 158 138 148 Z", K),
        bouche: { k: 0.8, y: 178 },
        sourcil: { c: K, l: 7, y: 80 }, lunettes: LUNETTES.rondes(OR, 5, 30),
        pull: "#d9a03a", patte: ["ronde", "#4a4c55", "#6b6e78"], jambe: F, pied: "#4a4c55",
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
      const P = "#e8d6c0", F = "#d4bfa4", L = "#f6f2ea", L2 = "#e6dfd2";
      const laine = Array.from({ length: 12 }, (_, i) => { const a = ((-205 + i * 21) * Math.PI) / 180; return rond(n1(150 + 96 * Math.cos(a)), n1(124 + 86 * Math.sin(a)), 27, i % 2 ? L : L2); }).join("");
      return {
        nom: "Flocon", poil: P, fonce: F, sombre: "#4a3a2a",
        derriere: laine,
        oreille: forme("M76 106 Q46 92 28 104 Q44 124 78 120 Z", F), pivot: [78, 112],
        tete: teteRonde(P, F),
        dessus: rond(100, 66, 19, L2) + rond(200, 66, 19, L2) + rond(122, 54, 23, L) + rond(178, 54, 23, L) + rond(150, 48, 25, L2) + rond(136, 64, 14, L) + rond(164, 64, 14, L),
        museau: ovale(150, 166, 40, 28, "#f3e6d4") + forme("M140 150 Q150 145 160 150 Q158 158 150 161 Q142 158 140 150 Z", "#6b4a3a"),
        bouche: { k: 0.72, y: 177 },
        sourcil: { c: "#8a5a2a", l: 6, y: 82 }, lunettes: LUNETTES.rondes("#8a5a2a", 5, 29),
        pull: "#3a5a9c", patte: ["sabot", P, "#4a3a2a"], jambe: F, pied: "#4a3a2a",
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
        nom: "Rosie", poil: P, fonce: F, sombre: "#7a3a4a",
        oreille: forme("M70 90 Q58 50 70 26 Q100 38 122 64 Z", P) + forme("M78 80 Q70 52 78 38 Q98 50 110 64 Z", "#e48aa0"), pivot: [92, 72],
        tete: teteRonde(P, F),
        nez: ovale(150, 157, 30, 21, "#e88a9c") + ovale(140, 157, 5, 8, N) + ovale(160, 157, 5, 8, N),
        bouche: { k: 0.72, y: 187 },
        sourcil: { c: "#c0607a", l: 7 }, lunettes: LUNETTES.rondes("#2a5a9a", 5, 30),
        pull: "#2a9a9a", patte: ["sabot", P, "#c96f86"], jambe: F, pied: "#c96f86",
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
      const P = "#f4f2ee", F = "#dcd8d0", T = "#2a2a2e", R = "#f2b3bd";
      return {
        nom: "Praline", poil: P, fonce: F, sombre: "#4a2a30",
        derriere: forme("M100 60 Q84 40 86 16 Q98 30 114 54 Z", "#e8dcc0") + forme("M200 60 Q216 40 214 16 Q202 30 186 54 Z", "#e8dcc0"),
        oreille: forme("M82 98 Q52 82 28 92 Q46 116 84 112 Z", P) + forme("M76 100 Q56 92 42 95 Q56 108 76 107 Z", R), pivot: [82, 102],
        tete: teteRonde(P, F),
        dessus: ovale(198, 68, 32, 22, T, ' transform="rotate(-18 198 68)"') + ovale(82, 146, 14, 19, T) + ovale(112, 54, 12, 8, T),
        museau: ovale(150, 172, 52, 32, R) + ovale(134, 166, 6.5, 4.5, "#c46a7e") + ovale(166, 166, 6.5, 4.5, "#c46a7e"),
        bouche: { k: 0.66, y: 188 },
        sourcil: { c: "#5a4a40", l: 7 }, lunettes: LUNETTES.carrees("#b8323a", 7),
        pull: "#5b3f8c",
        col: ligne("M110 192 Q150 220 190 192", OR, 7) + '<g data-p="cloche">' + forme("M138 226 Q138 208 150 208 Q162 208 162 226 L167 231 L133 231 Z", OR) + rond(150, 233, 4.5, "#a8792f") + "</g>",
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
      const P = "#c8662e", F = "#a9521f", C = "#f6dcc0", T = "#8a3a14";
      return {
        nom: "Noisette", poil: P, fonce: F, sombre: "#3a1a0a",
        dos: '<g data-p="queue">' + forme("M198 300 Q264 302 270 232 Q274 168 234 146 Q218 176 234 214 Q242 258 202 270 Z", P) + forme("M270 232 Q274 168 234 146 Q226 162 228 182 Q252 192 270 232 Z", "#e08a4e") + "</g>",
        oreille: forme("M70 96 Q60 52 74 30 Q84 22 92 32 Q114 56 124 72 Z", P) + forme("M80 84 Q74 56 82 42 Q98 56 110 72 Z", "#f0c49a") + forme("M74 32 Q64 14 72 2 Q82 16 86 26 Z", T), pivot: [92, 72],
        tete: teteRonde(P, F),
        nez: ovale(130, 168, 27, 20, C) + ovale(170, 168, 27, 20, C) + forme("M142 148 Q150 144 158 148 Q156 156 150 158 Q144 156 142 148 Z", "#3a1a0a"),
        bouche: { k: 0.7, y: 176 },
        bouches: { sourire: '<rect x="141" y="172" width="18" height="15" rx="3" fill="#fff"/><path d="M150 172 V187" stroke="#d8d0c8" stroke-width="2"/>' + ligne("M134 168 Q150 178 166 168", "#3a2416", 5) },
        sourcil: { c: T, l: 7 }, lunettes: LUNETTES.chat("#1f6f8b", 6),
        pull: "#2f5d3a", patte: ["ronde", P, C], jambe: F, pied: P,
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
        nom: "Piou", poil: P, fonce: F, sombre: "#5a4410",
        derriere: forme("M146 44 Q132 20 138 8 Q148 24 152 40 Z", F) + forme("M152 42 Q156 14 170 6 Q166 26 158 44 Z", F),
        tete: teteRonde(P, F),
        bec: bec("#e9a23b", "#c27a1f", "#5a2a14"),
        sourcil: { c: "#b98a1c", l: 6 }, lunettes: LUNETTES.rondes("#2a9a9a", 5, 30),
        pull: "#3a6ea5", patte: ["aile", P, "#fbe38a"], jambe: "#e9a23b", pied: "#e9a23b",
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
      const P = "#f3e6d2", F = "#e0cdb2", L = "#fffaf0", L2 = "#efe4d0";
      return {
        nom: "Pelote", poil: P, fonce: F, sombre: "#4a3a2a",
        oreille: forme("M92 70 Q70 30 80 4 Q90 -4 100 6 Q114 34 116 64 Z", "#e8d6bc") + forme("M96 60 Q82 32 88 14 Q102 30 108 58 Z", "#d8b89a"), pivot: [104, 66], cadre: "20 -10 260 286",
        tete: teteRonde(P, F),
        dessus: rond(104, 68, 20, L2) + rond(196, 68, 20, L2) + rond(124, 54, 25, L) + rond(176, 54, 25, L) + rond(150, 46, 28, L2) + rond(134, 70, 16, L) + rond(166, 70, 16, L) + rond(150, 66, 15, L2),
        museau: ovale(150, 168, 38, 28, "#fbf3e6") + forme("M141 152 Q150 148 159 152 Q157 159 150 161 Q143 159 141 152 Z", "#6b4a3a"),
        bouche: { k: 0.7, y: 178 },
        sourcil: { c: "#a07a4a", l: 6, y: 84 }, lunettes: LUNETTES.rondes("#c99a5a", 5, 29),
        pull: "#c45a7a", patte: ["sabot", P, "#7a5a3e"], jambe: F, pied: "#7a5a3e",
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
      const P = "#a88660", F = "#8f6f4c", C = "#e8d4b0", B = "#8a6a48";
      return {
        nom: "Zen", poil: P, fonce: F, sombre: "#e8d4b0", paupiere: B,
        tete: teteRonde(P, F),
        dessus: ovale(150, 132, 80, 66, C) + ovale(108, 126, 30, 15, B, ' transform="rotate(16 108 126)"') + ovale(192, 126, 30, 15, B, ' transform="rotate(-16 192 126)"'),
        museau: ovale(150, 152, 16, 11, "#3a2616") + ovale(146, 149, 4, 2.4, "#fff", ' opacity=".3"'),
        bouche: { k: 0.75, y: 176 },
        sourcil: { c: "#5a3e24", l: 6, y: 78 }, lunettes: LUNETTES.rondes("#c4b088", 5, 30),
        pull: "#6b7a2e", patte: ["ronde", P, C], jambe: F, pied: P,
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
      const P = "#8b5e3c", F = "#6e4a2e", C = "#ecd9bf";
      return {
        nom: "Ondine", poil: P, fonce: F, sombre: "#22140a",
        oreille: rond(72, 76, 18, P) + rond(73, 78, 9, F), pivot: [86, 88], tete: teteRonde(P, F),
        dessus: forme("M60 136 Q100 120 150 140 Q200 120 240 136 Q232 186 150 202 Q68 186 60 136 Z", C),
        museau: ovale(135, 160, 22, 16, "#f6ead8") + ovale(165, 160, 22, 16, "#f6ead8") + forme("M139 145 Q150 140 161 145 Q159 154 150 157 Q141 154 139 145 Z", "#3a2418") +
          ligne("M112 158 L84 152 M112 166 L84 168 M188 158 L216 152 M188 166 L216 168", "#5e3c22", 2.4),
        bouche: { k: 0.62, y: 174 },
        sourcil: { c: "#4a2c18", l: 7 }, lunettes: LUNETTES.rondes("#3a6ea5", 5, 30),
        pull: "#2f6f86", patte: ["ronde", F, C], jambe: F, pied: F,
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
      const P = "#e2513a", F = "#c43e2a", C = "#f58a6a", J = "#f4b73a", B = "#3a8ad6";
      return {
        nom: "Pistache", poil: P, fonce: F, sombre: "#5a1a10",
        dos: forme("M100 206 Q52 170 40 196 Q56 206 50 222 Q66 214 72 232 Q82 218 100 230 Z", B) + forme("M200 206 Q248 170 260 196 Q244 206 250 222 Q234 214 228 232 Q218 218 200 230 Z", B),
        derriere: forme("M104 62 Q86 34 94 10 Q104 30 120 52 Z", B) + forme("M196 62 Q214 34 206 10 Q196 30 180 52 Z", B) +
          forme("M128 44 L136 22 L144 40 L150 16 L156 40 L164 22 L172 44 Z", J),
        oreille: forme("M60 112 L34 96 L44 118 L28 126 L58 132 Z", B), pivot: [62, 120],
        tete: teteRonde(P, F),
        museau: ovale(150, 166, 50, 32, C) + ovale(138, 154, 4.5, 3, "#8e2416") + ovale(162, 154, 4.5, 3, "#8e2416"),
        bouche: { k: 0.85, y: 178 },
        bouches: { sourire: ligne("M136 168 Q150 180 164 168", "#3a2416", 5) + forme("M140 172 L144 180 L147 174 Z", "#fff") + forme("M160 172 L156 180 L153 174 Z", "#fff") },
        sourcil: { c: "#8e2416", l: 7 }, lunettes: "",
        pull: "#6a4a9a", patte: ["ronde", P, C], jambe: F, pied: P,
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
    S.col = S.col == null ? ligne("M110 192 Q150 220 190 192", OR, 7) : S.col;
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
    const bout = [x + dx * L, y + dy * L], patte = [x + dx * (L + 8), y + dy * (L + 8)], p = [x + dx * (L - 10), y + dy * (L - 10)];
    return {
      patte,
      manche: "M" + x + " " + (y + 5) + " L" + n1(bout[0]) + " " + n1(bout[1]),
      poignet: "M" + n1(p[0] - dy * 16) + " " + n1(p[1] + dx * 16) + " L" + n1(p[0] + dy * 16) + " " + n1(p[1] - dx * 16),
      main: "translate(" + n1(patte[0]) + " " + n1(patte[1]) + ") rotate(" + n1((Math.atan2(-dx, dy) * 180) / Math.PI) + ")"
    };
  }
  function brasSvg(c, a, L, S) {
    const g = geometrieBras(c, a, L);
    return '<g data-p="bras-' + c + '"><path class="manche" d="' + g.manche + '" stroke="' + S.pull + '" stroke-width="34" stroke-linecap="round"/>' +
      '<path class="poignet" d="' + g.poignet + '" stroke="' + OR + '" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="patte" transform="' + g.main + '">' + PATTES[S.patte[0]](S.patte[1], S.patte[2]) + "</g></g>";
  }

  // ---- Le dessin ----
  function unOeil(c, f, E, uid, S) {
    const cx = S.oeil[c], el = '<ellipse cx="' + cx + '" cy="' + S.oeil.cy + '" rx="' + S.oeil.rx + '" ry="' + S.oeil.ry + '"';
    const pupille = S.iris
      ? rond(0, 0, 13, S.iris) + rond(0, 0, 8.5, "#1a0d05") + rond(3.5, -5, 3.6, "#fff")
      : '<ellipse rx="10" ry="12" fill="#21140b"/>' + rond(3, -5, 3.5, "#fff");
    return '<g data-p="oeil-' + c + '"><clipPath id="' + uid + "-" + c + '">' + el + "/></clipPath>" + el + ' fill="' + BLANC_OEIL + '"/>' +
      '<g clip-path="url(#' + uid + "-" + c + ')">' +
        '<g data-p="pupille-' + c + '" transform="' + f["pupille-" + c] + '">' +
          '<g class="pupille-normale"' + (YEUX[E.yeux] ? ' display="none"' : "") + ">" + pupille +
            '<circle class="eclat" cx="-4" cy="5" r="2" fill="#fff" opacity="' + f.eclat + '"/></g>' +
          Object.keys(YEUX).map(n => '<g class="yeux-' + n + '" display="' + (n === E.yeux ? "inline" : "none") + '"><g class="tourne">' + YEUX[n] + "</g></g>").join("") +
        "</g>" +
        '<path data-p="paupiere-' + c + '" d="' + f["paupiere-" + c] + '" fill="' + S.paupiere + '" stroke="' + S.sombre + '" stroke-width="3"/>' +
        '<path data-p="bas-' + c + '" d="' + f["bas-" + c] + '" fill="' + S.paupiere + '" stroke="' + S.sombre + '" stroke-width="3"/>' +
      "</g>" +
      // fin liseré sur le bord de l'œil : cache le petit trait clair quand l'œil est fermé
      el + ' fill="none" stroke="' + S.paupiere + '" stroke-width="1.6"/>' +
      "</g>";
  }
  // bras : { g: [angle, longueur, devant?], d: [...] }
  function gabarit(uid, E, bras, S) {
    const f = formes(E, S), b = { g: (bras && bras.g) || BRAS_REPOS, d: (bras && bras.d) || BRAS_REPOS };
    const arriere = c => (b[c][2] ? "" : brasSvg(c, b[c][0], b[c][1], S)), avant = c => (b[c][2] ? brasSvg(c, b[c][0], b[c][1], S) : "");
    const oreilles = S.oreille ? '<g class="oreille"><g data-o="g">' + S.oreille + '</g></g><g class="oreille droite"><g data-o="d" transform="translate(300 0) scale(-1 1)">' + S.oreille + "</g></g>" : "";
    const L = S.lunCentre;
    return '<svg class="diosl compagnon" data-perso="' + S.id + '" viewBox="20 20 260 330" aria-hidden="true" focusable="false">' +
      '<g class="corps" data-p="corps"><g data-p="pose" transform="' + f.pose + '">' + '<g data-p="dos">' + (S.dos || "") + "</g>" +
        '<rect x="102" y="262" width="38" height="58" rx="18" fill="' + S.jambe + '"/><rect x="160" y="262" width="38" height="58" rx="18" fill="' + S.jambe + '"/>' +
        ovale(120, 320, 25, 13, S.pied) + ovale(180, 320, 25, 13, S.pied) +
        '<g data-p="place-g">' + arriere("g") + '</g><g data-p="place-d">' + arriere("d") + "</g>" +
        '<rect x="86" y="176" width="128" height="114" rx="48" fill="' + S.pull + '"/>' + S.col +
        '<g data-p="tete" transform="' + f.tete + '">' +
          '<g data-p="derriere">' + (S.derriere || "") + "</g>" + (S.oreillesDevant ? "" : oreilles) + S.tete + '<g data-p="dessus">' + (S.dessus || "") + "</g>" + (S.oreillesDevant ? oreilles : "") +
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
    "</svg>";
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
    function poserVisage() {
      const f = formes(E, S);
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
