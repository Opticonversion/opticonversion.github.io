// =====================================================================
// QR code fabriqué dans le navigateur (espace prof : le QR code d'une classe)
// ---------------------------------------------------------------------
// Aucun service extérieur : le lien de la classe ne quitte pas la page.
// Norme QR (ISO 18004), mode « octets » (UTF-8), correction d'erreur M (15 %), versions 1 à 10
// (jusqu'à 213 octets : un lien de classe en fait une cinquantaine). Masque choisi par les pénalités de la norme.
// QR.matrice(texte) → { taille, sombre(x, y) } ; QR.svg(texte) → un <svg> noir sur blanc, marge de 4 modules.
// Vérifié par notes/tests/tester-qr.js (lecture des codes fabriqués par le lecteur de QR code de macOS).
// =====================================================================
(() => {
  // Version v (1 à 10), niveau M : nombre total d'octets, octets de correction par bloc, nombre de blocs
  const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const CORRECTION = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const BLOCS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ALIGNEMENT = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const capacite = v => TOTAL[v] - CORRECTION[v] * BLOCS[v];

  // ---------- Reed-Solomon dans GF(256), polynôme 0x11D ----------
  function multiplier(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }
  function diviseur(degre) {
    const r = new Array(degre).fill(0);
    r[degre - 1] = 1;
    let racine = 1;
    for (let i = 0; i < degre; i++) {
      for (let j = 0; j < r.length; j++) {
        r[j] = multiplier(r[j], racine);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      racine = multiplier(racine, 0x02);
    }
    return r;
  }
  function reste(donnees, div) {
    let r = div.map(() => 0);
    for (const b of donnees) {
      const facteur = b ^ r.shift();
      r.push(0);
      r = r.map((y, i) => y ^ multiplier(div[i], facteur));
    }
    return r;
  }

  // ---------- Les octets à placer : données, remplissage, correction, entrelacement ----------
  function octetsDuTexte(texte) {
    return Array.from(new TextEncoder().encode(texte));
  }
  function codewords(octets, v) {
    const bits = [];
    const pousser = (valeur, n) => { for (let i = n - 1; i >= 0; i--) bits.push((valeur >>> i) & 1); };
    pousser(0b0100, 4);                       // mode octets
    pousser(octets.length, v < 10 ? 8 : 16);  // nombre d'octets
    octets.forEach(o => pousser(o, 8));
    const max = capacite(v) * 8;
    pousser(0, Math.min(4, max - bits.length));   // fin
    while (bits.length % 8) bits.push(0);
    const donnees = [];
    for (let i = 0; i < bits.length; i += 8) donnees.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let p = 0xEC; donnees.length < capacite(v); p ^= 0xEC ^ 0x11) donnees.push(p);
    // Blocs courts d'abord, puis blocs longs (un octet de données de plus)
    const nBlocs = BLOCS[v], ec = CORRECTION[v], total = TOTAL[v];
    const courts = nBlocs - (total % nBlocs), longueurCourte = Math.floor(total / nBlocs) - ec;
    const blocs = [], corrections = [], div = diviseur(ec);
    for (let i = 0, k = 0; i < nBlocs; i++) {
      const n = longueurCourte + (i < courts ? 0 : 1);
      const bloc = donnees.slice(k, k + n);
      k += n;
      blocs.push(bloc);
      corrections.push(reste(bloc, div));
    }
    const resultat = [];
    for (let i = 0; i <= longueurCourte; i++) blocs.forEach(b => { if (i < b.length) resultat.push(b[i]); });
    for (let i = 0; i < ec; i++) corrections.forEach(c => resultat.push(c[i]));
    return resultat;
  }

  // ---------- La matrice ----------
  function fabriquer(octets, v, masqueImpose) {
    const taille = v * 4 + 17;
    const sombre = Array.from({ length: taille }, () => new Array(taille).fill(false));
    const fonction = Array.from({ length: taille }, () => new Array(taille).fill(false));
    const poser = (x, y, s) => { sombre[y][x] = s; fonction[y][x] = true; };

    for (let i = 0; i < taille; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }   // lignes de synchronisation
    // Trois repères (7 × 7) entourés d'un bord clair
    [[3, 3], [taille - 4, 3], [3, taille - 4]].forEach(([cx, cy]) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < taille && y >= 0 && y < taille) poser(x, y, d !== 2 && d !== 4);
      }
    });
    // Motifs d'alignement (5 × 5)
    const pos = ALIGNEMENT[v], n = pos.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    // Informations de format (réservées ici, écrites avec le masque) et de version (à partir de la version 7)
    const format = masque => {
      const donnees = (0 << 3) | masque;     // niveau M = 00
      let r = donnees;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const bits = ((donnees << 10) | r) ^ 0x5412;
      const bit = i => ((bits >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) poser(8, i, bit(i));
      poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8));
      for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) poser(taille - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) poser(8, taille - 15 + i, bit(i));
      poser(8, taille - 8, true);            // module toujours sombre
    };
    format(0);
    if (v >= 7) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      const bits = (v << 12) | r;
      for (let i = 0; i < 18; i++) {
        const s = ((bits >>> i) & 1) === 1, a = taille - 11 + (i % 3), b = Math.floor(i / 3);
        poser(a, b, s); poser(b, a, s);
      }
    }
    // Les octets, en zigzag de deux colonnes, du bas à droite vers le haut
    const donnees = codewords(octets, v);
    let i = 0;
    for (let droite = taille - 1; droite >= 1; droite -= 2) {
      if (droite === 6) droite = 5;
      for (let vert = 0; vert < taille; vert++) for (let j = 0; j < 2; j++) {
        const x = droite - j, monte = ((droite + 1) & 2) === 0, y = monte ? taille - 1 - vert : vert;
        if (!fonction[y][x] && i < donnees.length * 8) { sombre[y][x] = ((donnees[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
      }
    }
    // Masque : le plus lisible des huit (pénalités de la norme), sauf s'il est imposé
    const MASQUES = [
      (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
      (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0
    ];
    const appliquer = m => {
      for (let y = 0; y < taille; y++) for (let x = 0; x < taille; x++) if (!fonction[y][x] && MASQUES[m](x, y)) sombre[y][x] = !sombre[y][x];
    };
    let meilleur = masqueImpose, plusPetite = Infinity;
    if (meilleur === undefined) {
      for (let m = 0; m < 8; m++) {
        appliquer(m); format(m);
        const p = penalite(sombre, taille);
        if (p < plusPetite) { plusPetite = p; meilleur = m; }
        appliquer(m);       // on enlève le masque (il s'annule en le repassant)
      }
    }
    appliquer(meilleur); format(meilleur);
    return { taille, version: v, masque: meilleur, sombre: (x, y) => sombre[y][x] };
  }

  function penalite(s, taille) {
    let p = 0;
    const ligne = (y, x) => s[y][x], colonne = (x, y) => s[y][x];
    for (const lire of [ligne, colonne]) {
      for (let a = 0; a < taille; a++) {
        let suite = 1;
        for (let b = 1; b < taille; b++) {
          if (lire(a, b) === lire(a, b - 1)) { suite++; if (suite === 5) p += 3; else if (suite > 5) p++; }
          else suite = 1;
        }
        // Motif qui ressemble à un repère : 1 0 1 1 1 0 1 avec 4 modules clairs d'un côté
        for (let b = 0; b + 10 < taille; b++) {
          const m = [];
          for (let k = 0; k < 11; k++) m.push(lire(a, b + k) ? 1 : 0);
          const t = m.join("");
          if (t === "10111010000" || t === "00001011101") p += 40;
        }
      }
    }
    for (let y = 0; y + 1 < taille; y++) for (let x = 0; x + 1 < taille; x++) {
      const c = s[y][x];
      if (c === s[y][x + 1] && c === s[y + 1][x] && c === s[y + 1][x + 1]) p += 3;
    }
    let sombres = 0;
    for (let y = 0; y < taille; y++) for (let x = 0; x < taille; x++) if (s[y][x]) sombres++;
    const total = taille * taille;
    p += (Math.ceil(Math.abs(sombres * 20 - total * 10) / total) - 1) * 10;
    return p;
  }

  function matrice(texte, masque) {
    const octets = octetsDuTexte(texte);
    for (let v = 1; v <= 10; v++) {
      const enTete = 4 + (v < 10 ? 8 : 16);
      if (enTete + octets.length * 8 <= capacite(v) * 8) return fabriquer(octets, v, masque);
    }
    throw new Error("Texte trop long pour le QR code");
  }

  // Le dessin : un chemin par ligne de modules sombres, marge claire de 4 modules
  function svg(texte, options) {
    const o = options || {}, m = matrice(texte), marge = 4, cote = m.taille + 2 * marge;
    let d = "";
    for (let y = 0; y < m.taille; y++) {
      let x = 0;
      while (x < m.taille) {
        if (!m.sombre(x, y)) { x++; continue; }
        let fin = x;
        while (fin < m.taille && m.sombre(fin, y)) fin++;
        d += "M" + (x + marge) + " " + (y + marge) + "h" + (fin - x) + "v1h-" + (fin - x) + "z";
        x = fin;
      }
    }
    const ns = "http://www.w3.org/2000/svg";
    const el = document.createElementNS(ns, "svg");
    el.setAttribute("viewBox", "0 0 " + cote + " " + cote);
    el.setAttribute("shape-rendering", "crispEdges");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", o.label || "QR code");
    const fond = document.createElementNS(ns, "rect");
    fond.setAttribute("width", cote); fond.setAttribute("height", cote); fond.setAttribute("fill", "#ffffff");
    const chemin = document.createElementNS(ns, "path");
    chemin.setAttribute("d", d); chemin.setAttribute("fill", "#000000");
    el.append(fond, chemin);
    return el;
  }

  // Image PNG (pour l'enregistrer et la mettre dans un document) : cote = taille en pixels
  function png(texte, cote) {
    const m = matrice(texte), marge = 4, modules = m.taille + 2 * marge, echelle = Math.max(1, Math.floor((cote || 800) / modules));
    const c = document.createElement("canvas");
    c.width = c.height = modules * echelle;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#000000";
    for (let y = 0; y < m.taille; y++) for (let x = 0; x < m.taille; x++) if (m.sombre(x, y)) ctx.fillRect((x + marge) * echelle, (y + marge) * echelle, echelle, echelle);
    return c.toDataURL("image/png");
  }

  const QR = { matrice, svg, png };
  if (typeof window !== "undefined") window.QR = QR;
  if (typeof module !== "undefined") module.exports = QR;
})();
