// =====================================================================
// LES OBJETS DES SCHÉMAS : œil en coupe, patient, verre, faisceau, écran de test, blocs, monture, pastille du résultat…
// Style choisi par David le 23 déc. 2026 (« de vrais objets », pas de simples traits). Lisible sur les deux fonds :
// les couleurs qui changent sont des classes « so-… » (style.css). Utilisé par schemas-questions-<épreuve>.js.
// Cadre : 320 de large. Tout rend du texte SVG ; les positions et les rayons restent calculés par celui qui dessine.
// =====================================================================
(function () {
  const n = v => Math.round(v * 10) / 10, rad = Math.PI / 180;
  let numero = 0;
  // Dégradés et ombres, posés une seule fois dans la page
  const DEFS = `<defs>
<radialGradient id="so-iris"><stop offset=".3" stop-color="#5b3312"/><stop offset=".62" stop-color="#a4632a"/><stop offset=".9" stop-color="#7a4417"/><stop offset="1" stop-color="#3d200a"/></radialGradient>
<radialGradient id="so-blanc" cx=".5" cy=".4"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#d9dbe6"/></radialGradient>
<radialGradient id="so-vitre" cx=".4" cy=".4"><stop offset="0" stop-color="#fdf3e6"/><stop offset="1" stop-color="#f3d9c2"/></radialGradient>
<linearGradient id="so-verre" x1="0" x2="1"><stop offset="0" stop-color="#d6efff"/><stop offset=".5" stop-color="#8ec9ee"/><stop offset="1" stop-color="#5fa9d8"/></linearGradient>
<linearGradient id="so-poil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d79a58"/><stop offset="1" stop-color="#c07f3f"/></linearGradient>
<linearGradient id="so-metal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".45" stop-color="#b9c0cd"/><stop offset="1" stop-color="#7d8698"/></linearGradient>
<linearGradient id="so-laiton" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f8dc98"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#a87420"/></linearGradient>
<linearGradient id="so-tube" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5d6880"/><stop offset=".4" stop-color="#3a4359"/><stop offset="1" stop-color="#1f2637"/></linearGradient>
<filter id="so-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#1b2233" flood-opacity=".28"/></filter>
<filter id="so-flou1" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1"/></filter><filter id="so-flou2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="so-flou3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.8"/></filter></defs>`;
  const poser = () => { if (document.getElementById("so-defs") || !document.body) return; const b = document.createElement("div"); b.innerHTML = `<svg id="so-defs" width="0" height="0" aria-hidden="true" style="position:absolute">${DEFS}</svg>`; document.body.appendChild(b.firstChild); };
  document.body ? poser() : addEventListener("DOMContentLoaded", poser);

  // ---------- Textes ----------
  // c : "" (12,5 px), "fort", "faible" (légende), "titre", "rouge", "vert", "blanc", "encre" (toujours foncé, sur un aplat clair)
  const texte = (x, y, t, a = "middle", c = "") => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}"${c ? ` class="${c.split(" ").map(k => "so-" + k).join(" ")}"` : ""}>${t}</text>`;
  const largeur = (t, k = 6.7) => [...String(t).replace(/<[^>]+>/g, "")].reduce((s, c) => s + (/[il.,;:'’!|1 ]/.test(c) ? 0.55 : /[mwMWŒœ%]/.test(c) ? 1.45 : /[A-Z0-9=÷×+−→]/.test(c) ? 1.1 : 1), 0) * k;
  // Le résultat à retenir, en bas du dessin. c : "" (nuit), "vert", "rouge". Trop long : coupé en deux lignes au « | »
  const pastille = (y, t, c = "", x = 160) => { const l = t.split("|"), w = Math.min(312, Math.max(...l.map(k => largeur(k, 7))) + 26), h = l.length * 16 + 6; return `<rect x="${n(x - w / 2)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="${l.length > 1 ? 12 : 11}" class="so-pastille${c ? " so-p-" + c : ""}"/>` + l.map((k, i) => `<text x="${n(x)}" y="${n(y + 15.4 + i * 16)}" text-anchor="middle" class="so-dans${c ? " so-d-" + c : ""}">${k.trim()}</text>`).join(""); };

  // ---------- Flèches et cotes (c : "", "rouge", "vert", "bleu", "or", "faible") ----------
  const ligne = (x1, y1, x2, y2, c = "", e = 1.6) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" class="so-l${c ? " so-l-" + c : ""}" stroke-width="${e}"/>`;
  const fleche = (x1, y1, x2, y2, c = "rouge", e = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 4 + e * 1.5, p = s => `${n(x2 - l * Math.cos(a + s))} ${n(y2 - l * Math.sin(a + s))}`; return `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${p(0.65)}L${n(x2)} ${n(y2)}L${p(-0.65)}" class="so-l${c ? " so-l-" + c : ""}" stroke-width="${e}"/>`; };
  const cote = (x1, x2, y, t, c = "", dessus = true) => `<path d="M${n(x1)} ${n(y)}H${n(x2)}M${n(x1)} ${n(y - 4)}v8M${n(x2)} ${n(y - 4)}v8" class="so-l so-l-${c || "faible"}" stroke-width="${c ? 2.6 : 1.3}"/>` + (t ? texte((x1 + x2) / 2, dessus ? y - 6 : y + 16, t, "middle", c ? "fort " + c : "") : "");

  // ---------- Optique ----------
  const axe = (x1, x2, y) => `<path d="M${n(x1)} ${n(y)}H${n(x2)}" class="so-l so-l-faible" stroke-width="1.2" stroke-dasharray="7 3 2 3"/>`;
  // Verre mince dessiné en vrai verre, avec les flèches du symbole. f : "conv", "div", "plan"
  const verre = (x, y, h, f = "conv", o = {}) => { const b = o.bombe || Math.min(13, h * 0.32), d = f === "conv" ? `M${x} ${y - h}Q${x + b} ${y} ${x} ${y + h}Q${x - b} ${y} ${x} ${y - h}Z` : f === "div" ? `M${x - 6} ${y - h}H${x + 6}Q${x - 2} ${y} ${x + 6} ${y + h}H${x - 6}Q${x + 2} ${y} ${x - 6} ${y - h}Z` : `M${x - 3} ${y - h}h6v${2 * h}h-6Z`;
    const s = f === "div" ? -1 : 1, p = k => `M${x - 5} ${n(y + k * (h - s * 6 + (s < 0 ? 0 : 0)))}L${x} ${n(y + k * h)}L${x + 5} ${n(y + k * (h - s * 6))}`;
    return `<path d="${d}" class="so-verre"/><path d="M${n(x - b * 0.24)} ${n(y - h * 0.62)}Q${n(x - b * 0.46)} ${n(y - h * 0.2)} ${n(x - b * 0.42)} ${n(y + h * 0.12)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>` + (o.symbole === false || f === "plan" ? "" : `<path d="${p(-1)}${p(1)}" class="so-l" stroke-width="1.8"/>`); };
  // Faisceau plein : bord du haut puis bord du bas, listes de points [x, y]. c : "" (lumière), "bleu", "rouge", "vert"
  const faisceau = (haut, bas, c = "") => { const p = l => l.map(k => n(k[0]) + " " + n(k[1])).join("L"); return `<path d="M${p(haut)}L${p([...bas].reverse())}Z" class="so-lum${c ? " so-lum-" + c : ""}"/><path d="M${p(haut)}M${p(bas)}" class="so-rayon${c ? " so-rayon-" + c : ""}"/>`; };
  const rayon = (pts, c = "", pointille) => `<path d="M${pts.map(k => n(k[0]) + " " + n(k[1])).join("L")}" class="so-rayon${c ? " so-rayon-" + c : ""}"${pointille ? ' stroke-dasharray="4 4"' : ""}/>`;
  // Objet ou image : flèche pleine de hauteur h (h < 0 : renversée) ; virtuel : pointillé
  const objet = (x, y, h, o = {}) => { const s = Math.sign(h), l = Math.min(9, Math.max(4, Math.abs(h) * 0.35)), c = o.c || "rouge"; return `<path d="M${n(x)} ${n(y)}V${n(y - h + s * l * 0.8)}" class="so-l so-l-${c}" stroke-width="${Math.abs(h) > 20 ? 5 : 3.6}"${o.virtuel ? ' stroke-dasharray="4 5"' : ""}/><path d="M${n(x - l)} ${n(y - h + s * l * 1.1)}L${n(x)} ${n(y - h)}L${n(x + l)} ${n(y - h + s * l * 1.1)}Z" class="so-f-${c}"${o.virtuel ? ' opacity=".7"' : ""}/>`; };
  const point = (x, y, c = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="3.2" class="${c ? "so-f-" + c : "so-f"}"/>`;

  // Œil en coupe, de rayon r (défaut 40), qui regarde à gauche. Rétine en x + 0,92 r ; plan de réfraction en x − 1,05 r
  // o.pupille : demi-ouverture de l'iris (défaut 9, pour r = 40 ; 27 : pas d'iris)
  // o.cristallin : "bombe" (il accommode), "opaque", "aucun" (aphaque), "implant" ; o.nerf : false ; o.long : allongement axial en px (myope > 0)
  const oeil = (x, y, r = 40, o = {}) => { const k = r / 40, X = v => n(x + v * k), Yy = v => n(y + v * k), d = (o.long || 0) / k, rx = 40 + d / 2, cx = d / 2, pu = o.pupille || 9;
    return `<ellipse cx="${X(cx)}" cy="${n(y)}" rx="${n(rx * k)}" ry="${n(r)}" fill="url(#so-vitre)" stroke="#fff" stroke-width="${n(5 * k)}"/><ellipse cx="${X(cx)}" cy="${n(y)}" rx="${n((rx + 2.5) * k)}" ry="${n(42.5 * k)}" class="so-sclere"/><path d="M${X(12 + d)} ${Yy(-36)}A${n((38 + d / 2) * k)} ${n(38 * k)} 0 0 1 ${X(12 + d)} ${Yy(36)}" fill="none" stroke="#d9583f" stroke-width="${n(4 * k)}"/>`
      + (o.nerf === false ? "" : `<path d="M${X(37 + d)} ${Yy(13)}l${n(17 * k)} ${n(7 * k)}M${X(34 + d)} ${Yy(20)}l${n(16 * k)} ${n(9 * k)}" stroke="#e2b04a" stroke-width="${n(4 * k)}"/>`)
      + `<path d="M${X(-35)} ${Yy(-22)}Q${X(-56)} ${n(y)} ${X(-35)} ${Yy(22)}" fill="#dff2fb" stroke="#7db7d6" stroke-width="${n(2 * k)}"/><path d="M${X(-29)} ${Yy(-27)}V${Yy(-pu)}M${X(-29)} ${Yy(27)}V${Yy(pu)}" stroke="#8a4f1f" stroke-width="${n(5 * k)}"/>`
      + (o.cristallin === "aucun" ? "" : `<ellipse cx="${X(-20)}" cy="${n(y)}" rx="${n((o.cristallin === "bombe" ? 11 : o.cristallin === "implant" ? 3.5 : 7) * k)}" ry="${n((o.cristallin === "implant" ? 13 : 16) * k)}" ${o.cristallin === "opaque" ? 'fill="#b9b3a4" stroke="#7d7666"' : 'fill="url(#so-verre)" stroke="#4d93bd"'}/>`); };
  // Lumière dans l'œil : faisceau de demi-hauteur h venu de x0, qui converge à d px de la rétine (d < 0 : devant, myope ; d > 0 : derrière)
  // o.depuis : x d'un point proche (sinon parallèle). Rend aussi la tache rouge sur la rétine.
  const lumiereOeil = (x, y, r, h, d, x0, o = {}) => { const k = r / 40, xr = x + 37 * k + (o.long || 0), xe = x - 42 * k, xf = xr + d, s = h * (xr - xf) / (xf - xe), t = Math.abs(s), dep = o.depuis !== undefined;
    const b = v => [[dep ? o.depuis : x0, dep ? y : y - v * h], [xe, y - v * h], [Math.min(xf, xr), d < 0 ? y : y + v * s], [xr, y + v * s]];
    return faisceau(b(1), b(-1), o.c) + `<path d="M${n(xr)} ${n(y - t - 1)}V${n(y + t + 1)}" stroke="#7a1408" stroke-width="${n(5 * k)}" stroke-linecap="round"/>` + (d > 0 && o.derriere !== false ? rayon([[xr, y - s * -1], [xf, y]], o.c, true) + rayon([[xr, y - s], [xf, y]], o.c, true) : ""); };

  // ---------- Le patient : un ourson, vu de face. L'OD est à GAUCHE de l'image ----------
  // o.od, o.og : [dx, dy] du regard (px, 8 au plus) ; o.cache : "OD" | "OG" ; o.fantome : { od | og : [dx, dy] } (position d'avant, en pointillé)
  const iris = (x, y, dx, dy, r = 19) => { const id = "so-c" + ++numero, k = r / 19; return `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#so-blanc)"/><clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${n(10.5 * k)}" fill="url(#so-iris)"/><circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${n(5 * k)}" fill="#0d0f16"/><circle cx="${n(x + dx - 3.4 * k)}" cy="${n(y + dy - 3.8 * k)}" r="${n(2.4 * k)}" fill="#fff"/></g><path d="M${n(x - r)} ${n(y - 3 * k)}A${r} ${r} 0 0 1 ${n(x + r)} ${n(y - 3 * k)}" fill="none" stroke="#5b3312" stroke-width="${n(3.2 * k)}" stroke-linecap="round"/>`; };
  const patient = (x, y, o = {}) => { const e = o.echelle || 1, d = [-1, 1], od = o.od || [0, 0], og = o.og || [0, 0], f = o.fantome || {};
    const rond = (c, p) => p ? `<circle cx="${c * 25 + p[0]}" cy="${-2 + p[1]}" r="10.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 3"/>` : "";
    const cache = c => `<g filter="url(#so-ombre)"><path d="M${c * 31} 24l${c * 10} 26" class="so-manche" stroke-width="7" stroke-linecap="round"/><circle cx="${c * 25}" cy="-2" r="25" fill="#1b2233" fill-opacity=".5" class="so-cache"/></g>`;
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${e})"><g filter="url(#so-ombre)">${d.map(k => `<circle cx="${k * 44}" cy="-30" r="15" fill="#c98a4b"/><circle cx="${k * 44}" cy="-30" r="8" fill="#f1d3a6"/>`).join("")}<ellipse cx="0" cy="4" rx="64" ry="46" fill="url(#so-poil)"/></g><ellipse cx="0" cy="30" rx="22" ry="16" fill="#f6dfba"/><ellipse cx="0" cy="23" rx="7.5" ry="5" fill="#2a1a12"/><path d="M0 28v5M-8 33q4 5 8 0q4 5 8 0" fill="none" stroke="#2a1a12" stroke-width="2" stroke-linecap="round"/>${d.map(k => `<ellipse cx="${k * 45}" cy="22" rx="7" ry="4" fill="#e88f6b" opacity=".55"/>`).join("")}`
      + iris(-25, -2, ...od) + iris(25, -2, ...og) + rond(-1, f.od) + rond(1, f.og) + (o.cache === "OD" ? cache(-1) : o.cache === "OG" ? cache(1) : "") + (o.plus || "") + `</g>`; };

  // ---------- Écrans et optotypes ----------
  const ecran = (x, y, w, h, dedans = "", clair) => `<g filter="url(#so-ombre)"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="7" class="so-ecran"/><rect x="${n(x + 4)}" y="${n(y + 4)}" width="${n(w - 8)}" height="${n(h - 8)}" rx="4" fill="${clair ? "#fff" : "#10141d"}"/></g>${dedans}`;
  const lettre = (x, y, t, taille = 22, flou = 0) => `<g${flou ? ` filter="url(#so-flou${flou})"` : ""}><text x="${n(x)}" y="${n(y + taille * 0.36)}" text-anchor="middle" style="font:900 ${taille}px Nunito,sans-serif;fill:#10141d">${t}</text></g>`;

  // ---------- Blocs de valeurs, à l'échelle ----------
  // rangee(x, y, h, total en px, [[valeur, titre, montant, couleur], …], somme) ; couleurs : nuit, vert, sable, gris, rouge, or, bleu, clair
  const bloc = (x, y, w, h, c, t, v) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(2, w - 2))}" height="${n(h)}" rx="${Math.min(6, h / 4, w / 3)}" class="so-b-${c}"/>` + (t ? texte(x + w / 2 - 1, v ? y + h / 2 - 3 : y + h / 2 + 4.5, t, "middle", "t-" + c) : "") + (v ? texte(x + w / 2 - 1, t ? y + h / 2 + 13 : y + h / 2 + 5, v, "middle", "montant t-" + c) : "");
  const rangee = (x, y, h, w, l, somme) => { const s = somme || l.reduce((a, b) => a + b[0], 0); let u = x; return l.map(b => { const v = w * b[0] / s, r = bloc(u, y, v, h, b[3], b[1], b[2]); u += v; return r; }).join(""); };
  const accolade = (x1, x2, y, c = "vert", bas = true) => `<path d="M${n(x1)} ${n(y)}v${bas ? 5 : -5}H${n(x2)}v${bas ? -5 : 5}M${n((x1 + x2) / 2)} ${n(y + (bas ? 5 : -5))}v${bas ? 6 : -6}" class="so-l so-l-${c}" stroke-width="2"/>`;

  // ---------- Petits objets ----------
  const monture = (x, y, k = 0.8) => `<g transform="translate(${n(x)} ${n(y)}) scale(${k})" class="so-monture"><rect x="-34" y="-12" width="28" height="24" rx="10"/><rect x="6" y="-12" width="28" height="24" rx="10"/><path d="M-6 -4Q0 -9 6 -4M-34 -6l-8 -4M34 -6l8 -4" fill="none"/></g>`;
  const prix = (x, y, t) => { const w = largeur(t, 7) + 30; return `<g filter="url(#so-ombre)"><path d="M${n(x)} ${n(y)}l10 -11H${n(x + w)}v22H${n(x + 10)}Z" fill="#edc063"/><circle cx="${n(x + 11)}" cy="${n(y)}" r="2.6" fill="#fff"/></g>` + texte(x + 11 + w / 2 - 3, y + 4.5, t, "middle", "fort encre"); };
  const coche = (x, y, oui = true) => `<circle cx="${n(x)}" cy="${n(y)}" r="9" class="so-f-${oui ? "vert" : "rouge"}"/><path d="${oui ? `M${n(x - 4)} ${n(y)}l3 3.4l5.4 -6.6` : `M${n(x - 3.4)} ${n(y - 3.4)}l6.8 6.8m0 -6.8l-6.8 6.8`}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Feuille de calendrier ou document : titre sur le bandeau, texte dessous
  const feuille = (x, y, w, h, titre, t, c = "rouge") => `<g filter="url(#so-ombre)"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="6" fill="#fff"/><path d="M${n(x)} ${n(y + 18)}v-12a6 6 0 0 1 6 -6h${n(w - 12)}a6 6 0 0 1 6 6v12Z" class="so-b-${c}"/></g>` + texte(x + w / 2, y + 13.5, titre, "middle", "petit t-" + c) + (t ? texte(x + w / 2, y + 18 + (h - 18) / 2 + 5, t, "middle", "montant encre") : "");
  // Tube d'instrument (lunette, microscope, objectif) et pièce de métal
  const tube = (x, y, w, h, c = "tube") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="3" fill="url(#so-${c})" class="so-piece"/>`;

  window.Objets = { DEFS, n, rad, texte, largeur, pastille, ligne, fleche, cote, axe, verre, faisceau, rayon, objet, point, oeil, lumiereOeil, iris, patient, ecran, lettre, bloc, rangee, accolade, monture, prix, coche, feuille, tube };
})();
