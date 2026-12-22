// =====================================================================
// LES DESSINS DES CHAPITRES DE L'ATELIER (traces.html, 22 déc. 2026)
// ---------------------------------------------------------------------
// Une grande illustration par chapitre, en tête de sa carte. dessinChapitre("U42", "Loupe") rend un <svg> (texte),
// ou un dessin de lentille simple si le chapitre n'a pas encore le sien : un nouveau chapitre s'affiche donc toujours.
// Les rayons portent la classe d-rayon : ils se tracent au passage de la souris (pages.css).
// Ce sont des illustrations : les vrais calculs sont dans optique.js.
// =====================================================================
const dessinChapitre = (() => {
  const N = "#1b2233", V = "#cfe6ff", O = "#e9a21f", R = "#d8432f", B = "#2f6fe0", G = "#1b7a4b";
  const svg = d => '<svg class="chapitre-dessin" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + d + "</svg>";
  const axe = '<path d="M8 90H312" stroke="#7a8296" stroke-width="2.5" stroke-dasharray="16 6 3 6" fill="none"/>';
  const lentille = (x, h, e = 15) => `<path d="M${x} ${90 - h}Q${x + e * 2} 90 ${x} ${90 + h}Q${x - e * 2} 90 ${x} ${90 - h}z" fill="${V}" stroke="${N}" stroke-width="4.5" stroke-linejoin="round"/>`;
  const fleche = (x, y, c) => { const s = y < 90 ? 1 : -1; return `<path d="M${x} 90V${y + 7 * s}" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M${x - 11} ${y + 14 * s}L${x} ${y}L${x + 11} ${y + 14 * s}z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`; };
  const rayon = (d, c, w = 4.5) => `<path class="d-rayon" pathLength="1" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const plein = (d, c, e = 4.5) => `<path d="${d}" fill="${c}" stroke="${N}" stroke-width="${e}" stroke-linejoin="round"/>`;
  const rond = (x, y, r, c, e = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${e ? ` stroke="${N}" stroke-width="${e}"` : ""}/>`;
  const mire = (x, y) => rond(x, y, 9, R, 0);
  // Un œil vu de dessus : le globe, l'iris tourné vers (dx, dy)
  const oeilDessus = (x, y, dx, dy) => rond(x, y, 31, "#fff") + `<g transform="translate(${x} ${y}) rotate(${Math.atan2(dx, -dy) * 180 / Math.PI})"><path d="M-17 -26A31 31 0 0 1 17 -26L10 -17H-10z" fill="${B}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/></g>`;
  // Un œil vu de côté : le globe ouvert à gauche, la cornée, le cristallin
  const oeilCote = (x, r) => plein(`M${x - r * 0.72} ${90 - r * 0.69}A${r} ${r} 0 1 1 ${x - r * 0.72} ${90 + r * 0.69}Q${x - r * 1.35} 90 ${x - r * 0.72} ${90 - r * 0.69}z`, "#fff") + plein(`M${x - r * 0.62} ${90 - r * 0.42}q${r * 0.3} ${r * 0.42} 0 ${r * 0.84}q${-r * 0.3} ${-r * 0.42} 0 ${-r * 0.84}z`, V, 4);
  const lettreE = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0h24v7H8v6h14v7H8v7h16v7H0z" fill="${c}"/>`;

  const champs = axe + `<path d="M8 34L130 72L222 18V162L130 108L8 146z" fill="${O}" fill-opacity=".32"/><path d="M130 6V68M130 112V174" stroke="${N}" stroke-width="13" stroke-linecap="round"/>` + lentille(90, 66, 11) +
    rond(250, 90, 60, "#8d95a8", 0) + rond(250, 90, 45, "#f6d48c", 0) + rond(250, 90, 27, "#fffbe9", 0) + `<circle cx="250" cy="90" r="60" fill="none" stroke="${N}" stroke-width="4.5"/>`;
  const chaine = axe + `<path d="M34 90L104 50L164 90L224 50L294 90L224 130L164 90L104 130z" fill="${O}" fill-opacity=".34"/>` + lentille(104, 62, 12) + lentille(224, 62, 12) + fleche(34, 48, N) + fleche(164, 126, R) + fleche(290, 44, G);

  const DESSINS = {
    "U42/Lentille mince": axe + lentille(160, 72) + rayon("M56 46H160L268 137", O) + rayon("M56 46L268 134", B) + rayon("M56 46L160 137H268", R) + fleche(56, 46, N) + fleche(264, 134, G),
    "U42/Loupe": `<text x="20" y="102" font-family="Nunito" font-weight="900" font-size="38" fill="${N}">BTS</text><path d="M214 128L276 172" stroke="${N}" stroke-width="22" stroke-linecap="round"/><path d="M218 131L272 169" stroke="#c98a4b" stroke-width="11" stroke-linecap="round"/>` + rond(172, 84, 66, V, 10) + `<text x="172" y="116" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="92" fill="${N}">O</text><path d="M128 62Q138 40 160 34" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>`,
    "U42/Doublets": axe + `<path d="M8 40H128L292 90L128 140H8z" fill="${O}" fill-opacity=".28"/>` + plein("M128 18Q160 90 128 162Q88 90 128 18z", V) + plein("M128 18H164Q150 90 164 162H128Q160 90 128 18z", "#f3b9a4") + rayon("M8 40H108", O) + rayon("M8 140H108", O) + rayon("M158 50L292 90L158 130", O) + mire(292, 90),
    "U42/Chaîne des images": chaine,
    "U42/Lunettes": `<path d="M150 108L112 174M160 108V174M170 108L208 174" stroke="${N}" stroke-width="9" stroke-linecap="round"/><g transform="rotate(-18 160 92)"><rect x="40" y="76" width="62" height="32" rx="7" fill="#8a5f10" stroke="${N}" stroke-width="4.5"/><rect x="96" y="66" width="96" height="52" rx="8" fill="#edc063" stroke="${N}" stroke-width="4.5"/><rect x="186" y="56" width="74" height="72" rx="9" fill="${B}" stroke="${N}" stroke-width="4.5"/>` + plein("M262 56Q282 92 262 128z", V) + `</g><path d="M44 24l5 11 12 2-9 8 2 12-10-6-11 6 3-12-9-8 12-2zM100 16l3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1z" fill="${O}"/>`,
    "U42/Champs": champs,

    // ETSO : un microscope, un iris, les champs, le faisceau d'un appareil photo, l'œil derrière l'oculaire, une vis et son écrou
    "U43/Chaîne des images": plein("M92 158H232Q236 146 218 144H108Q92 146 92 158z", "#8d95a8") + plein("M196 144Q246 116 226 66L206 40L190 54Q214 92 182 122H128V134H172z", "#edc063") + plein("M120 122H190V132H120z", N) + `<g transform="rotate(-24 170 70)">` + plein("M152 8H186V34H152z", N) + plein("M146 34H192V84H146z", B) + plein("M156 84H182V104H156z", "#cfd5e0") + `</g><path d="M133 116h22" stroke="${O}" stroke-width="7" stroke-linecap="round"/>` + rond(218, 96, 11, "#fff"),
    "U43/Pupille": rond(160, 90, 76, "#8d95a8", 5) + [0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 160 90)" d="M160 16Q206 22 224 55L176 62L160 62L144 62L136 76Q132 40 160 16z" fill="#3a445c" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`).join("") + plein("M144 62H176L192 90L176 118H144L128 90z", "#ffe9b0", 4) + `<circle cx="160" cy="90" r="76" fill="none" stroke="${N}" stroke-width="5"/>`,
    "U43/Champs": champs,
    "U43/Faisceau": axe + `<path d="M24 90L112 30L176 58L292 90L176 122L112 150z" fill="${O}" fill-opacity=".34"/>` + lentille(112, 68, 13) + `<path d="M176 8V56M176 124V172" stroke="${N}" stroke-width="13" stroke-linecap="round"/>` + rayon("M24 90L112 30L176 58L292 90", O) + rayon("M24 90L112 150L176 122L292 90", O) + mire(292, 90),
    "U43/Instrument et œil": `<path d="M8 90H312" stroke="#7a8296" stroke-width="2.5" stroke-dasharray="16 6 3 6" fill="none"/>` + plein("M22 58H112V122H22z", "#edc063") + plein("M112 46H142Q150 90 142 134H112z", B) + plein("M22 58Q6 90 22 122z", V) + `<path d="M146 72L214 82V98L146 108z" fill="${O}" fill-opacity=".45"/>` + oeilCote(246, 52) + rayon("M146 74L212 86L296 90", O) + rayon("M146 106L212 94L296 90", O),
    "U43/Mécanique": `<g transform="translate(222 104)">` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect transform="rotate(${a})" x="-11" y="-62" width="22" height="26" rx="4" fill="#edc063" stroke="${N}" stroke-width="4.5"/>`).join("") + `<circle r="46" fill="#edc063" stroke="${N}" stroke-width="4.5"/><circle r="17" fill="#fff" stroke="${N}" stroke-width="4.5"/></g>` + plein("M52 20H126V52H52z", B) + plein("M72 52H106V150L89 168L72 150z", "#cfd5e0") + `<path d="M72 72L106 62M72 92L106 82M72 112L106 102M72 132L106 122M72 150L106 142" stroke="${N}" stroke-width="4.5"/><path d="M74 36H104" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,

    // Vision : les deux yeux vus de dessus, un œil vu de côté, le prisme et ses deux images
    "U5/Le couple oculaire": rayon("M104 116L160 26", B) + rayon("M216 116L160 26", B) + mire(160, 24) + oeilDessus(98, 132, 56, -106) + oeilDessus(222, 132, -56, -106),
    // Prismes base interne : la lumière est déviée vers la base (vers le nez), les yeux restent droits
    "U5/Plus loin avec le couple oculaire": rayon("M98 120V82L160 26", B) + rayon("M222 120V82L160 26", B) + mire(160, 24) + plein("M70 88H126V66z", V) + plein("M250 88H194V66z", V) + oeilDessus(98, 140, 0, -1) + oeilDessus(222, 140, 0, -1),
    "U5/L'œil amétrope": axe + oeilCote(214, 76) + `<path d="M8 62H156L240 90L156 118H8z" fill="${O}" fill-opacity=".28"/>` + rayon("M8 62H156L286 105", O) + rayon("M8 118H156L286 75", O) + mire(240, 90),
    "U5/L'image rétinienne": axe + oeilCote(222, 74) + rayon("M44 34L170 90L292 116", B) + fleche(44, 34, N) + fleche(286, 116, R),
    // Base en bas : le rayon descend vers la base, l'œil voit le E remonté vers l'arête (en gris)
    "U5/Le prisme vertical": plein("M158 20L200 154H116z", V, 5) + lettreE(24, 80, 1.5, N) + lettreE(24, 14, 1.5, "#8d95a8") + rayon("M72 101H146L176 104L258 136", O) + `<path d="M176 104L72 47" stroke="#8d95a8" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>` + rond(276, 142, 26, "#fff") + `<path d="M252 132A26 26 0 0 0 256 159L264 152V136z" fill="${B}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>`
  };
  const SIMPLE = axe + lentille(160, 72) + rayon("M20 50H160L280 90", O) + rayon("M20 130H160L280 90", O) + mire(280, 90);
  return (epreuve, chapitre) => svg(DESSINS[epreuve + "/" + chapitre] || SIMPLE);
})();
