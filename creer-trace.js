// =====================================================================
// CRÉER UN TRACÉ (dans « Créer une série », qcm.html#creer ; décision de David du 4 déc. 2026)
// ---------------------------------------------------------------------
// Un prof ou un élève fabrique un niveau de l'Atelier des tracés (OGP ou ETSO) : il part d'un niveau de l'Atelier
// ou d'une feuille vide, pose l'objet, les lentilles, les diaphragmes, l'œil (glisser sur la feuille ou taper le
// chiffre), choisit les étapes. Il n'écrit JAMAIS une réponse : optique.js les calcule. traces-controle.js (les
// mêmes contrôles que le vérificateur) refuse un montage dont une réponse sortirait de la feuille, ou dont la
// pupille ou la lucarne serait ambiguë.
// Le tracé est un élément { trace: {…niveau} } d'une série (series.js). On le joue dans le vrai Atelier, ouvert en
// plein écran dans un cadre (traces.html?integre=1, messages « trace-pret », « trace-jouer », « trace-fini »,
// « trace-fermer »), pour l'essai comme pendant la série.
// window.CreerTrace : propre, controler, jouer, carteSerie, texteRatees, ligneBilan, vignette, resume,
//                     ouvrirEditeur, enCours.
// =====================================================================

(function () {
  "use strict";
  if (typeof Optique === "undefined" || typeof ControleTraces === "undefined") return;

  const NS = "http://www.w3.org/2000/svg";
  const EPREUVES = { U42: "OGP", U43: "ETSO" };
  const ETAPES_MAX = 8, TITRE_MAX = 60, TEXTE_MAX = 300, TEXTE_ETAPE_MAX = 200;
  const LENTILLES_MAX = 3, DIAPHRAGMES_MAX = 4;
  const NOM_PERMIS = /^[\p{L}\p{N}'’₀-₉ .-]{1,10}$/u;
  const num = v => typeof v === "number" && isFinite(v);
  const arrondi = v => Math.round(v * 1000) / 1000;
  const copie = o => JSON.parse(JSON.stringify(o));

  // ---------- Nettoyage : seuls les champs connus, des nombres raisonnables, des textes sans balises ----------
  function texteSur(v, max) {
    if (typeof v !== "string") return "";
    return v.replace(/[<>\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }
  const borne = (v, min, max) => num(v) && v >= min && v <= max;
  const nomSur = v => { const n = texteSur(v, 10); return NOM_PERMIS.test(n) ? n : null; };

  function nettoyerElement(e) {
    if (!e || typeof e !== "object") return null;
    const nom = nomSur(e.nom);
    if (!nom || !borne(e.x, -5000, 5000)) return null;
    if (e.type === "lentille") {
      const f = e.f !== undefined ? e.f : num(e.P) && e.P !== 0 ? 1000 / e.P : NaN;
      if (!num(f) || f === 0 || Math.abs(f) > 5000 || Math.abs(f) < 1) return null;
      const L = { type: "lentille", nom, x: arrondi(e.x), f: arrondi(f) };
      if (e.rayon !== undefined) { if (!borne(e.rayon, 0.01, 1000)) return null; L.rayon = arrondi(e.rayon); }
      return L;
    }
    if (e.type === "diaphragme") {
      if (!borne(e.rayon, 0.01, 1000)) return null;
      return { type: "diaphragme", nom, x: arrondi(e.x), rayon: arrondi(e.rayon) };
    }
    if (e.type === "oeil") {
      const O = { type: "oeil", nom, x: arrondi(e.x) };
      if (e.ametropie !== undefined) { if (!borne(e.ametropie, -30, 30)) return null; O.ametropie = arrondi(e.ametropie); }
      if (e.amplitude !== undefined) { if (!borne(e.amplitude, 0.01, 20)) return null; O.amplitude = arrondi(e.amplitude); }
      if (e.echelle === true) O.echelle = true;
      return O;
    }
    return null;
  }

  const PAR = ["parallele", "O", "F"];
  function nettoyerEtape(E) {
    if (!E || typeof E !== "object") return null;
    const s = v => (typeof v === "string" && v.length <= 40 ? v : undefined);
    const b = v => (typeof v === "boolean" ? v : undefined);
    let R;
    switch (E.action) {
      case "rayon":
        R = { action: "rayon", apres: s(E.apres), rayon: { depuis: "B", par: E.rayon && PAR.includes(E.rayon.par) ? E.rayon.par : undefined } };
        break;
      case "placer":
        R = { action: "placer", quoi: s(E.quoi), apres: s(E.apres), diaphragme: s(E.diaphragme), construire: b(E.construire),
          rayons: Array.isArray(E.rayons) && E.rayons.length <= 3 && E.rayons.every(p => PAR.includes(p)) ? E.rayons.slice() : undefined,
          prolonger: typeof E.prolonger === "boolean" || ["avant", "arriere"].includes(E.prolonger) ? E.prolonger : undefined,
          tolerance: borne(E.tolerance, 0.1, 3) ? E.tolerance : undefined };
        break;
      case "designer": R = { action: "designer", quoi: s(E.quoi), images: b(E.images) }; break;
      case "relier": R = { action: "relier", quoi: s(E.quoi) }; break;
      case "faisceau": R = { action: "faisceau", depuis: E.depuis === "A" ? "A" : E.depuis === "B" ? "B" : undefined }; break;
      case "calcul":
        R = { action: "calcul", grandeur: s(E.grandeur), apres: s(E.apres), champ: s(E.champ),
          unite: typeof E.unite === "string" && E.unite.length <= 4 ? E.unite : undefined,
          decimales: Number.isInteger(E.decimales) && E.decimales >= 0 && E.decimales <= 4 ? E.decimales : undefined,
          signe: b(E.signe), tolerance: borne(E.tolerance, 0.001, 3) ? E.tolerance : undefined,
          toleranceRelative: borne(E.toleranceRelative, 0.001, 0.5) ? E.toleranceRelative : undefined };
        break;
      default: return null;
    }
    const t = texteSur(E.texte, TEXTE_ETAPE_MAX);
    if (t) R.texte = t;
    Object.keys(R).forEach(k => R[k] === undefined && delete R[k]);
    return R;
  }

  // Le niveau nettoyé (sans rien vérifier d'optique) et la liste des problèmes de forme
  function nettoyer(N) {
    const pb = [];
    if (!N || typeof N !== "object") return { N: null, pb: ["Ce tracé est illisible."] };
    const epreuve = EPREUVES[N.epreuve] ? N.epreuve : null;
    if (!epreuve) pb.push("Ce tracé n'est ni d'OGP ni d'ETSO.");
    const R = { epreuve: epreuve || "U42", titre: texteSur(N.titre, TITRE_MAX) };
    const regle = texteSur(N.regle, TEXTE_MAX), consigne = texteSur(N.consigne, TEXTE_MAX);
    if (regle) R.regle = regle;
    if (consigne) R.consigne = consigne;
    const s = N.systeme || {};
    const elements = Array.isArray(s.elements) ? s.elements.slice(0, 8).map(nettoyerElement) : [];
    if (elements.some(e => !e)) pb.push("Une pièce du montage a un chiffre impossible.");
    R.systeme = { elements: elements.filter(Boolean) };
    const o = s.objet;
    if (o && o.infini) { if (borne(o.angle, -45, 45) && o.angle !== 0) R.systeme.objet = { infini: true, angle: arrondi(o.angle) }; else pb.push("L'angle de l'objet à l'infini doit être entre −45° et 45°, sans valoir 0."); }
    else if (o) { if (borne(o.x, -5000, 5000) && borne(o.h, -1000, 1000) && o.h !== 0) R.systeme.objet = { x: arrondi(o.x), h: arrondi(o.h) }; else pb.push("L'objet doit avoir une hauteur (pas 0)."); }
    const v = N.vue;
    if (!v || !num(v.xmin) || !num(v.xmax) || !num(v.hmax) || !num(v.carreauX) || !num(v.carreauY)) pb.push("La feuille n'a pas de taille.");
    else {
      const large = v.xmax - v.xmin;
      if (large < 10 || large > 10000 || Math.abs(v.xmin) > 5000 || Math.abs(v.xmax) > 5000) pb.push("La feuille est trop petite ou trop grande.");
      else if (v.hmax <= 0 || v.hmax > 1000) pb.push("La hauteur de la feuille doit être entre 0 et 1 000 mm.");
      else if (v.carreauX <= 0 || large / v.carreauX < 4 || large / v.carreauX > 80) pb.push("Le carreau en largeur donne moins de 4 ou plus de 80 carreaux : change-le.");
      else if (v.carreauY <= 0 || v.hmax / v.carreauY < 1 || v.hmax / v.carreauY > 30) pb.push("Le carreau en hauteur donne trop peu ou trop de carreaux : change-le.");
      R.vue = { xmin: arrondi(v.xmin), xmax: arrondi(v.xmax), hmax: arrondi(v.hmax), carreauX: arrondi(v.carreauX), carreauY: arrondi(v.carreauY) };
    }
    const ec = N.espaceChamps;
    if (ec && typeof ec === "object" && nomSur(ec.apres)) {
      R.espaceChamps = { apres: nomSur(ec.apres) };
      ["pupille", "lucarne"].forEach(c => { const t = texteSur(ec[c], 10); if (t) R.espaceChamps[c] = t; });
    }
    const etapes = Array.isArray(N.etapes) ? N.etapes.slice(0, ETAPES_MAX + 1).map(nettoyerEtape) : [];
    if (etapes.some(e => !e)) pb.push("Une étape est illisible.");
    R.etapes = etapes.filter(Boolean);
    if (!R.etapes.length) pb.push("Ajoute au moins une étape.");
    if (R.etapes.length > ETAPES_MAX) pb.push("8 étapes au plus.");
    return { N: R, pb };
  }

  // Les messages du contrôle, dits simplement (ils sont écrits pour le vérificateur)
  function direSimplement(m, N) {
    let t = m.replace(/^§ : /, "")
      .replace(/^§, élément (\d+) : /, (x, k) => { const e = N.systeme.elements[k - 1]; return (e ? e.nom : "Pièce " + k) + " : "; })
      .replace(/^§, étape (\d+) : /, "Étape $1 : ")
      .replace(/agrandis vue/g, "agrandis la feuille (ou « Cadrer tout seul »)")
      .replace(/apres = « ([^»]+) » n'est pas une lentille du montage/, "« $1 » n'est plus une lentille du montage")
      .replace(/f ou P doit être un nombre non nul/, "la focale ne peut pas valoir 0")
      .replace(/ \(il faut une pupille et une lucarne[^)]*\)/, " (il faut une pupille et une lucarne nettes)");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  // { N: le niveau propre ou null, erreurs: [phrases] }. titre: false = ne pas réclamer le titre (pendant l'édition)
  function controler(N0, options) {
    const { N, pb } = nettoyer(N0);
    if (!N) return { N: null, erreurs: pb };
    const erreurs = pb.slice();
    if ((!options || options.titre !== false) && !N.titre) erreurs.unshift("Donne un titre au tracé.");
    if (!pb.length) {
      let liste;
      try { liste = ControleTraces.montage(N, Optique, N.epreuve, "§"); } catch (e) { liste = ["§ : montage illisible"]; }
      liste.forEach(m => erreurs.push(direSimplement(m, N)));
    }
    return { N: erreurs.length ? null : N, erreurs: Array.from(new Set(erreurs)) };
  }
  const propre = N => controler(N).N;

  // ---------- Dessin de la feuille (éditeur et miniatures) ----------
  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function preparerSur(N) { try { return Optique.preparer(N.systeme); } catch (e) { return null; } }
  function joli(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    return (m < 1.5 ? 1 : m < 2.25 ? 2 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p;
  }
  // Cadrage tout seul : tout le montage et toutes les images, avec une marge, en carreaux ronds
  function cadrer(N) {
    const sys = preparerSur(N);
    if (!sys) return N.vue;
    const xs = [], hs = [];
    if (!sys.objet.infini) { xs.push(sys.objet.x); hs.push(sys.objet.h); }
    sys.lentilles.forEach(L => { xs.push(L.x); if (!L.oeil) xs.push(L.x - L.f, L.x + L.f); if (L.rayon) hs.push(L.rayon); });
    sys.diaphragmes.forEach(d => { xs.push(d.x); hs.push(d.rayon); });
    try { Optique.chaine(sys).slice(1).forEach(p => { if (!p.infini && Math.abs(p.x) < 5000) { xs.push(p.x); hs.push(p.h); } }); } catch (e) {}
    try { (sys.diaphragmes || []).forEach(d => { const im = Optique.imageDiaphragme(sys, d); if (im && !im.infini && Math.abs(im.x) < 5000) { xs.push(im.x); hs.push(im.rayon); } }); } catch (e) {}
    try { if (sys.oeil && sys.oeil.echelle) xs.push(Optique.retine(sys)); } catch (e) {}
    if (!xs.length) return N.vue;
    let xmin = Math.min(...xs), xmax = Math.max(...xs);
    const marge = Math.max(10, (xmax - xmin) * 0.1);
    xmin -= marge; xmax += marge;
    const cx = joli((xmax - xmin) / 24);
    const hmax0 = Math.max(1, ...hs.map(Math.abs)) * 1.25, cy = joli(hmax0 / 6);
    return { xmin: Math.floor(xmin / cx) * cx, xmax: Math.ceil(xmax / cx) * cx, hmax: Math.ceil(hmax0 / cy) * cy, carreauX: cx, carreauY: cy };
  }

  // Dessine le montage de N dans svg (vidé d'abord). o : { W, H, mini, choisi, poignees }
  // Rend { sx, sy, X, Y, versMm } pour les poignées.
  function dessiner(svg, N, o) {
    const W = o.W, H = o.H, v = N.vue;
    svg.textContent = "";
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const marge = o.mini ? 3 : 14;
    const sx = W / (v.xmax - v.xmin), sy = (H / 2 - marge) / v.hmax;
    const X = x => (x - v.xmin) * sx, Y = y => H / 2 - y * sy;
    const geo = { sx, sy, X, Y, versMm: (px, py) => ({ x: px / sx + v.xmin, y: (H / 2 - py) / sy }) };
    svgEl("rect", { x: 0, y: 0, width: W, height: H, class: "ct-papier" }, svg);
    // Le quadrillage (au plus 120 traits dans chaque sens)
    let d = "";
    if ((v.xmax - v.xmin) / v.carreauX <= 120) for (let x = Math.ceil(v.xmin / v.carreauX) * v.carreauX; x <= v.xmax + 1e-9; x += v.carreauX) d += "M" + X(x).toFixed(1) + " 0V" + H;
    if (v.hmax / v.carreauY <= 60) for (let y = 0; y <= v.hmax * 1.2; y += v.carreauY) { [y, -y].forEach(yy => { if (Math.abs(Y(yy) - H / 2) <= H / 2) d += "M0 " + Y(yy).toFixed(1) + "H" + W; }); if (y === 0) continue; }
    if (d) svgEl("path", { d, class: "ct-grille" }, svg);
    svgEl("path", { d: "M0 " + Y(0) + "H" + W, class: "ct-axe" }, svg);
    const sys = preparerSur(N);
    const g = svgEl("g", {}, svg);
    const texte = (x, y, t, cls) => { if (o.mini) return; const e = svgEl("text", { x, y, class: "ct-lettre" + (cls ? " " + cls : "") }, g); e.textContent = t; return e; };
    const fleche = (x1, y1, x2, y2, cls) => {
      const a = Math.atan2(y2 - y1, x2 - x1), l = o.mini ? 3 : 7;
      svgEl("path", { d: "M" + x1 + " " + y1 + "L" + x2 + " " + y2 + "M" + (x2 - l * Math.cos(a - 0.45)) + " " + (y2 - l * Math.sin(a - 0.45)) + "L" + x2 + " " + y2 + "L" + (x2 - l * Math.cos(a + 0.45)) + " " + (y2 - l * Math.sin(a + 0.45)), class: cls }, g);
    };
    // L'objet
    const ob = N.systeme.objet;
    if (ob && !ob.infini) {
      fleche(X(ob.x), Y(0), X(ob.x), Y(ob.h), "ct-objet" + (o.choisi === "objet" ? " choisi" : ""));
      texte(X(ob.x) - 4, Y(0) + (ob.h > 0 ? 15 : -6), "A", "fin");
      texte(X(ob.x) - 4, Y(ob.h) + (ob.h > 0 ? -6 : 15), "B", "fin");
    } else if (ob && ob.infini) {
      const pente = Math.tan(ob.angle * Math.PI / 180) * sy / sx, x0 = 0, x1 = Math.min(W * 0.18, 70);
      [-0.22, 0, 0.22].forEach(k => {
        const y0 = Y(0) + k * H * 0.6;
        fleche(x0, y0 - pente * 0, x1, y0 + pente * (x1 - x0), "ct-objet ct-infini" + (o.choisi === "objet" ? " choisi" : ""));
      });
      texte(6, 16, "Objet à l'infini, " + String(ob.angle).replace(".", ",") + "°", "debut petit");
    }
    // Les pièces
    N.systeme.elements.forEach((e, k) => {
      const choisi = o.choisi === k ? " choisi" : "";
      if (e.type === "lentille") {
        const h = Math.min(v.hmax * 0.92, e.rayon || v.hmax * 0.82);
        if (e.f > 0) fleche(X(e.x), Y(0), X(e.x), Y(h), "ct-lentille" + choisi), fleche(X(e.x), Y(0), X(e.x), Y(-h), "ct-lentille" + choisi);
        else {
          svgEl("path", { d: "M" + X(e.x) + " " + Y(h) + "V" + Y(-h), class: "ct-lentille" + choisi }, g);
          const l = o.mini ? 3 : 7;
          svgEl("path", { d: "M" + (X(e.x) - l) + " " + (Y(h) - l) + "L" + X(e.x) + " " + Y(h) + "L" + (X(e.x) + l) + " " + (Y(h) - l) + "M" + (X(e.x) - l) + " " + (Y(-h) + l) + "L" + X(e.x) + " " + Y(-h) + "L" + (X(e.x) + l) + " " + (Y(-h) + l), class: "ct-lentille" + choisi }, g);
        }
        if (e.rayon) svgEl("path", { d: "M" + (X(e.x) - 6) + " " + Y(e.rayon) + "H" + (X(e.x) + 6) + "M" + (X(e.x) - 6) + " " + Y(-e.rayon) + "H" + (X(e.x) + 6), class: "ct-monture" + choisi }, g);
        texte(X(e.x) + 5, Y(h) + 2, e.nom, "debut");
        // Les foyers de la lentille choisie (ou de la seule lentille)
        if (!o.mini && (choisi || N.systeme.elements.filter(x => x.type === "lentille").length === 1)) {
          [[e.x - e.f, "F"], [e.x + e.f, "F'"]].forEach(([xf, n]) => {
            if (xf < v.xmin || xf > v.xmax) return;
            svgEl("path", { d: "M" + X(xf) + " " + (Y(0) - 5) + "V" + (Y(0) + 5), class: "ct-foyer" }, g);
            texte(X(xf), Y(0) + 17, n, "milieu petit");
          });
        }
      } else if (e.type === "diaphragme") {
        const r = Math.min(e.rayon, v.hmax), bout = Math.min(v.hmax * 1.05, r + Math.max(v.hmax * 0.28, v.carreauY));
        svgEl("path", { d: "M" + X(e.x) + " " + Y(r) + "V" + Y(bout) + "M" + X(e.x) + " " + Y(-r) + "V" + Y(-bout), class: "ct-diaphragme" + choisi }, g);
        texte(X(e.x) + 5, Y(bout) + 10, e.nom, "debut");
      } else if (e.type === "oeil") {
        let xr = null;
        try { if (e.echelle && sys) xr = Optique.retine(sys); } catch (err) {}
        const larg = xr !== null && X(xr) - X(e.x) > 6 ? X(xr) - X(e.x) : (o.mini ? 8 : 22), haut = Math.min(H * 0.32, larg * 0.95);
        svgEl("path", { d: "M" + X(e.x) + " " + (Y(0) - haut / 2) + "C" + (X(e.x) + larg * 1.3) + " " + (Y(0) - haut * 0.75) + " " + (X(e.x) + larg * 1.3) + " " + (Y(0) + haut * 0.75) + " " + X(e.x) + " " + (Y(0) + haut / 2) + "Q" + (X(e.x) - larg * 0.18) + " " + Y(0) + " " + X(e.x) + " " + (Y(0) - haut / 2), class: "ct-oeil" + choisi }, g);
        texte(X(e.x) + 4, Y(0) - haut / 2 - 6, e.nom, "debut");
      }
    });
    // L'image finale, en fantôme (ce que l'élève devra trouver ; ici seulement pour l'auteur)
    if (sys && !o.mini) {
      try {
        const ch = Optique.chaine(sys);
        let k = sys.lentilles.length;
        while (k > 0 && sys.lentilles[k - 1].oeil) k--;
        const im = ch[k];
        if (k > 0 && im && !im.infini && im.x >= v.xmin && im.x <= v.xmax && Math.abs(im.h) <= v.hmax * 1.1) {
          fleche(X(im.x), Y(0), X(im.x), Y(im.h), "ct-fantome");
          texte(X(im.x) + 4, Y(im.h) + (im.h > 0 ? -5 : 14), "B'", "debut petit fantome-texte");
        }
      } catch (e) {}
    }
    return geo;
  }

  function vignette(N) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "ct-vignette");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    if (!N) { dessiner(s, { systeme: { elements: [] }, vue: { xmin: 0, xmax: 96, hmax: 27, carreauX: 8, carreauY: 9 } }, { W: 96, H: 55, mini: true }); return s; }
    const M = N.systeme === true ? DEFAUT() : N;
    dessiner(s, M, { W: 96, H: 55, mini: true });
    return s;
  }

  // ---------- Textes partagés avec le joueur de séries et le prof ----------
  const resume = N => N.etapes.length + (N.etapes.length > 1 ? " étapes" : " étape") + " · " + (EPREUVES[N.epreuve] || "");
  function texteRatees(r) {
    if (!r || !r.length) return "Toutes les étapes justes du premier coup.";
    if (r.length === 1) return "Étape " + r[0] + " ratée au premier essai.";
    return "Étapes " + r.slice(0, -1).join(", ") + " et " + r[r.length - 1] + " ratées au premier essai.";
  }
  const motEtoiles = n => n + (n > 1 ? " étoiles" : " étoile") + " sur 3";
  function ligneBilan(N, r) {
    const p = document.createElement("p");
    p.className = "bilan-trace";
    const b = document.createElement("b");
    b.textContent = "Tracé « " + N.titre + " » : " + motEtoiles(r.etoiles) + ".";
    p.append(b, " " + texteRatees(r.ratees));
    return p;
  }
  function carteSerie(N, surDebut) {
    const c = document.createElement("div");
    c.className = "trace-serie";
    const haut = document.createElement("div");
    haut.className = "trace-serie-haut";
    const info = document.createElement("div");
    const r = document.createElement("p");
    r.className = "trace-serie-resume";
    r.textContent = "Tracé sur la feuille quadrillée · " + resume(N);
    info.appendChild(r);
    if (N.regle) { const a = document.createElement("p"); a.className = "doux"; a.textContent = N.regle; info.appendChild(a); }
    haut.append(vignette(N), info);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bouton trace-serie-go";
    b.textContent = "Faire le tracé";
    b.onclick = () => surDebut && surDebut();
    c.append(haut, b);
    return c;
  }

  // ---------- Jouer un tracé : l'Atelier en plein écran, dans un cadre ----------
  let enJeu = null;
  function jouer(N0, mode) {
    if (enJeu) return enJeu.promesse;
    const N = copie(N0);
    if (!N.titre) N.titre = "Ton tracé";
    const avant = document.activeElement;
    const fond = document.createElement("div");
    fond.className = "trace-plein";
    fond.setAttribute("role", "dialog");
    fond.setAttribute("aria-modal", "true");
    fond.setAttribute("aria-label", "Atelier des tracés : " + N.titre);
    const cadre = document.createElement("iframe");
    cadre.src = "traces.html?integre=1";
    cadre.title = "Atelier des tracés : " + N.titre;
    fond.appendChild(cadre);
    // Secours : si l'Atelier ne répond pas, un message et de quoi fermer
    const secours = document.createElement("div");
    secours.className = "trace-plein-secours";
    secours.hidden = true;
    const ps = document.createElement("p");
    ps.textContent = "L'Atelier ne s'ouvre pas : vérifie ta connexion, puis réessaie.";
    const bs = document.createElement("button");
    bs.type = "button"; bs.className = "bouton"; bs.textContent = "Fermer";
    bs.onclick = () => fermer();
    secours.append(ps, bs);
    fond.appendChild(secours);
    // La page derrière ne se lit ni ne se tabule pendant le tracé
    const derriere = [...document.body.children].filter(x => x !== fond && !x.inert);
    document.body.appendChild(fond);
    derriere.forEach(x => { x.inert = true; });
    document.documentElement.classList.add("trace-plein-ouvert");
    const minuteur = setTimeout(() => { secours.hidden = false; bs.focus(); }, 10000);
    const echap = e => { if (e.key === "Escape") fermer(); };
    addEventListener("keydown", echap);
    let resultat = null, fin;
    const promesse = new Promise(ok => { fin = ok; });
    function recevoir(e) {
      if (e.origin !== location.origin || e.source !== cadre.contentWindow || !e.data) return;
      if (e.data.type === "trace-pret") { clearTimeout(minuteur); secours.hidden = true; cadre.contentWindow.postMessage({ type: "trace-jouer", niveau: N, mode: mode === "serie" ? "serie" : "essai" }, location.origin); cadre.focus(); }
      else if (e.data.type === "trace-fini") {
        const et = Math.max(0, Math.min(3, Math.round(Number(e.data.etoiles) || 0)));
        const ra = (Array.isArray(e.data.ratees) ? e.data.ratees : []).map(Number).filter(x => Number.isInteger(x) && x >= 1 && x <= ETAPES_MAX);
        resultat = { etoiles: et, ratees: Array.from(new Set(ra)).sort((a, b) => a - b) };
      } else if (e.data.type === "trace-fermer") fermer();
    }
    function fermer() {
      removeEventListener("message", recevoir);
      removeEventListener("keydown", echap);
      clearTimeout(minuteur);
      derriere.forEach(x => { x.inert = false; });
      fond.remove();
      document.documentElement.classList.remove("trace-plein-ouvert");
      enJeu = null;
      if (avant && avant.isConnected && avant.focus) avant.focus({ preventScroll: true });
      fin(resultat);
    }
    addEventListener("message", recevoir);
    enJeu = { promesse };
    return promesse;
  }

  // ---------- Les mots des étapes ----------
  const NOMS_PAR = { parallele: "parallèle à l'axe", O: "passe par le centre O", F: "passe par le foyer objet F" };
  const NOMS_PLACER = { image: "L'image après une lentille", "image-diaphragme": "L'image d'un diaphragme", "foyer-image": "Le foyer image du système", "foyer-objet": "Le foyer objet du système", remotum: "Le remotum R (œil)", "image-retine": "L'image sur la rétine (œil)" };
  const NOMS_DESIGNER = { "pupille-entree": "La pupille d'entrée", "diaphragme-ouverture": "Le diaphragme d'ouverture", "lucarne-entree": "La lucarne d'entrée", "diaphragme-champ": "Le diaphragme de champ" };
  const NOMS_RELIER = { "champ-pleine-lumiere": "Le champ de pleine lumière", "champ-moyen": "Le champ moyen", "champ-total": "Le champ total" };
  const NOMS_GRANDEUR = { "OA'": "La position de l'image (OA')", "A'B'": "La taille de l'image (A'B')", gamma: "Le grandissement γ", "f-systeme": "La focale du système", "rayon-champ": "Le rayon du champ", "angle-champ": "L'angle du champ", FA: "La position par rapport au foyer objet (FA)", grossissement: "Le grossissement", remotum: "Le remotum (HR)" };
  const AVEC_APRES = ["OA'", "A'B'", "FA", "gamma"], AVEC_CHAMP = ["rayon-champ", "angle-champ"], SANS_SIGNE = ["rayon-champ", "angle-champ"];
  const GESTES = { rayon: "Rayon", placer: "Placer", designer: "Désigner", relier: "Relier", faisceau: "Faisceau", calcul: "Calcul" };
  // Ce que l'élève fera, en quelques mots (le geste est écrit à côté)
  const minuscule = t => t.charAt(0).toLowerCase() + t.slice(1);
  function phraseEtape(E) {
    switch (E.action) {
      case "rayon": return "le rayon " + (NOMS_PAR[E.rayon && E.rayon.par] || "") + ", après " + E.apres;
      case "placer": return E.quoi === "image" ? "l'image après " + E.apres : E.quoi === "image-diaphragme" ? "l'image de " + E.diaphragme : minuscule(NOMS_PLACER[E.quoi] || "");
      case "designer": return minuscule(NOMS_DESIGNER[E.quoi] || "");
      case "relier": return minuscule(NOMS_RELIER[E.quoi] || "");
      case "faisceau": return "le faisceau issu de " + (E.depuis || "B");
      case "calcul": return minuscule(NOMS_GRANDEUR[E.grandeur] || "") + (E.apres && AVEC_APRES.includes(E.grandeur) ? ", après " + E.apres : "");
    }
    return "";
  }

  // ---------- Les départs ----------
  function DEFAUT() {
    return { epreuve: "U42", titre: "", systeme: { objet: { x: -150, h: 40 }, elements: [{ type: "lentille", nom: "L", x: 0, f: 60 }] },
      vue: { xmin: -240, xmax: 240, hmax: 100, carreauX: 20, carreauY: 20 }, etapes: [{ action: "placer", quoi: "image", apres: "L", rayons: ["parallele", "O"] }] };
  }
  // Les niveaux de l'Atelier qu'on peut reprendre : OGP et ETSO à montage, sans les textes propres au niveau d'origine
  let sourcesEnCache = null;
  function sources() {
    if (sourcesEnCache) return sourcesEnCache;
    const liste = [];
    (typeof TRACES !== "undefined" ? TRACES : []).forEach(L => {
      if (!EPREUVES[L.epreuve] || !L.systeme || L.schema || L.mecanique || L.defi) return;
      const N = copie({ epreuve: L.epreuve, titre: L.titre, regle: L.regle, systeme: L.systeme, vue: L.vue, espaceChamps: L.espaceChamps,
        etapes: (L.etapes || []).map(E => { const c = Object.assign({}, E); delete c.texte; return c; }) });
      if (!N.vue) N.vue = cadrer(N);
      const r = controler(N);
      if (r.N) liste.push({ id: L.id, chapitre: L.chapitre || "", titre: L.titre, N: r.N });
    });
    return (sourcesEnCache = liste);
  }

  // ---------- L'éditeur ----------
  let brouillon = null;            // le tracé commencé, gardé quand on revient aux questions
  const enCours = () => !!brouillon;

  function ouvrirEditeur(hote, opt) {
    opt = opt || {};
    const tv = (tu, vous) => (opt.classe ? vous : tu);
    const modifier = !!opt.modifier;
    let source = null;              // le niveau de l'Atelier dont on est parti
    let N;
    if (modifier && opt.depart && typeof opt.depart === "object") N = copie(opt.depart);
    else if (opt.depart === "reprendre" && brouillon) { N = brouillon.N; source = brouillon.source; }
    else if (opt.depart === "niveau" && sources().length) { source = sources()[0]; N = copie(source.N); }
    else N = DEFAUT();
    const ed = { temps: 1, choisi: N.systeme.objet ? "objet" : 0, focus: null };
    if (opt.depart === "reprendre" && brouillon) ed.temps = brouillon.temps || 1;

    hote.innerHTML = "";
    hote.className = "creer-trace-hote ct";
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    const btn = (txt, cls, action, label) => { const b = el("button", cls, txt); b.type = "button"; b.onclick = action; if (label) b.setAttribute("aria-label", label); return b; };

    // Le fil de la série : revenir aux questions, la place du tracé
    const fil = el("div", "ct-fil");
    fil.append(btn("‹ Revenir aux questions", "lien-correction ct-retour", () => quitter()),
      el("span", "doux", "Ce tracé sera le n° " + (opt.place || 1) + " de " + tv("ta", "la") + " série."));
    hote.appendChild(fil);

    const carte = el("section", "ct-carte");
    carte.setAttribute("aria-labelledby", "ct-titre");
    hote.appendChild(carte);
    const tete = el("div", "ct-tete");
    const titres = el("div");
    const h2 = el("h2", "ct-h2", modifier ? "Modifier le tracé" : "Nouveau tracé");
    h2.id = "ct-titre";
    const sous = el("p", "ct-sous doux");
    titres.append(h2, sous);
    const tempsNav = el("div", "ct-temps");
    tempsNav.setAttribute("role", "tablist");
    tempsNav.setAttribute("aria-label", "Les trois temps du tracé");
    const NOMS_TEMPS = ["Le montage", "Les étapes", "Titre et essai"];
    const ongletsTemps = NOMS_TEMPS.map((t, k) => {
      const b = btn("", "ct-temps-btn", () => allerTemps(k + 1));
      b.setAttribute("role", "tab");
      b.id = "ct-temps-" + (k + 1);
      b.append(el("em", null, String(k + 1)), t);
      tempsNav.appendChild(b);
      return b;
    });
    tempsNav.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      allerTemps(((ed.temps - 1 + (e.key === "ArrowRight" ? 1 : 2)) % 3) + 1);
      ongletsTemps[ed.temps - 1].focus();
    });
    tete.append(titres, tempsNav);
    carte.appendChild(tete);

    // Partir de : un niveau de l'Atelier ou une feuille vide (pas en modification)
    const depart = el("div", "ct-depart");
    if (!modifier) {
      depart.appendChild(el("span", "ct-depart-mot", "Partir de"));
      const bNiveau = btn("Un niveau de l'Atelier", "ct-bascule", () => { if (!source) changerSource(sources()[0]); });
      const bVide = btn("Une feuille vide", "ct-bascule", () => { if (source) changerSource(null); });
      const choix = el("select", "ct-select");
      choix.setAttribute("aria-label", "Le niveau de l'Atelier de départ");
      const groupes = {};
      sources().forEach((s, k) => {
        const cle = EPREUVES[s.N.epreuve] + (s.chapitre ? " · " + s.chapitre : "");
        if (!groupes[cle]) { groupes[cle] = el("optgroup"); groupes[cle].label = cle; choix.appendChild(groupes[cle]); }
        const op = el("option", null, s.titre);
        op.value = String(k);
        groupes[cle].appendChild(op);
      });
      choix.onchange = () => changerSource(sources()[Number(choix.value)]);
      depart.append(bNiveau, choix, bVide);
      ed.departs = { bNiveau, bVide, choix };
    }
    carte.appendChild(depart);

    const corps = el("div", "ct-corps");
    carte.appendChild(corps);
    // La feuille, toujours à l'écran
    const colFeuille = el("div", "ct-col-feuille");
    const feuille = el("div", "ct-feuille");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "ct-svg");
    svg.setAttribute("role", "group");
    feuille.appendChild(svg);
    const pied = el("div", "ct-pied-feuille");
    const carreauMot = el("span"), lumiere = el("span", null, "Lumière de gauche à droite");
    pied.append(carreauMot, lumiere);
    feuille.appendChild(pied);
    const aide = el("p", "ct-aide doux");
    aide.id = "ct-aide";
    colFeuille.append(feuille, aide);
    const pieces = el("div", "ct-pieces");
    colFeuille.appendChild(pieces);
    const colDroite = el("div", "ct-col-droite");
    const zone = el("div", "ct-zone");
    zone.setAttribute("role", "tabpanel");
    const garde = el("div", "ct-garde");
    garde.setAttribute("role", "status");
    const actions = el("div", "ct-actions");
    colDroite.append(zone, garde, actions);
    corps.append(colFeuille, colDroite);

    // ----- Petits outils de saisie -----
    const lireNombre = t => { const v = Number(String(t).replace(/−/g, "-").replace(/,/g, ".").replace(/\s/g, "")); return String(t).trim() && isFinite(v) ? v : null; };
    const montrer = v => String(Math.round(v * 1000) / 1000).replace(".", ",").replace(/^-/, "−");
    let uid = 0;
    // Un champ nombre : on tape (virgule, − acceptés) ou on appuie sur − / +
    function champNombre(label, valeur, unite, pas, regler, aideTexte) {
      const id = "ct-c" + (++uid);
      const c = el("div", "ct-champ");
      const lab = el("label", null, label);
      lab.htmlFor = id;
      const s = el("div", "ct-saisie");
      const i = el("input");
      i.id = id; i.type = "text"; i.inputMode = "decimal"; i.autocomplete = "off"; i.spellcheck = false;
      i.value = valeur === undefined || valeur === null ? "" : montrer(valeur);
      const valider = () => { const v = lireNombre(i.value); if (v === null) { i.value = valeur === undefined ? "" : montrer(valeur); return; } if (v !== valeur) { valeur = v; regler(v); apresChangement(false); } };
      i.addEventListener("change", valider);
      i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); valider(); } });
      const moins = btn("−", "ct-pas", () => { valeur = arrondi((valeur || 0) - pas); regler(valeur); i.value = montrer(valeur); apresChangement(false); }, "Moins " + montrer(pas) + (unite ? " " + unite : "") + " : " + label);
      const plus = btn("+", "ct-pas", () => { valeur = arrondi((valeur || 0) + pas); regler(valeur); i.value = montrer(valeur); apresChangement(false); }, "Plus " + montrer(pas) + (unite ? " " + unite : "") + " : " + label);
      s.append(i);
      if (unite) s.appendChild(el("i", null, unite));
      s.append(moins, plus);
      c.append(lab, s);
      if (aideTexte) c.appendChild(el("small", "doux", aideTexte));
      return c;
    }
    function champTexte(label, valeur, max, regler, aideTexte, long) {
      const id = "ct-c" + (++uid);
      const c = el("div", "ct-champ ct-champ-texte");
      const lab = el("label", null, label);
      lab.htmlFor = id;
      const i = el(long ? "textarea" : "input");
      i.id = id; i.maxLength = max; i.value = valeur || "";
      if (!long) i.type = "text";
      else i.rows = 2;
      i.addEventListener("input", () => { regler(i.value); apresChangement(false, true); });
      c.append(lab, i);
      if (aideTexte) c.appendChild(el("small", "doux", aideTexte));
      return c;
    }
    function champChoix(label, valeur, options, regler) {
      const id = "ct-c" + (++uid);
      const c = el("div", "ct-champ");
      const lab = el("label", null, label);
      lab.htmlFor = id;
      const s = el("select", "ct-select");
      s.id = id;
      options.forEach(([v, t]) => { const o = el("option", null, t); o.value = v; s.appendChild(o); });
      s.value = valeur;
      s.onchange = () => { regler(s.value); apresChangement(true); };
      c.append(lab, s);
      return c;
    }
    function bascule(options, valeur, regler, label) {
      const g = el("div", "ct-bascules");
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", label);
      options.forEach(([v, t]) => {
        const b = btn(t, "ct-bascule", () => { if (v !== valeur) { regler(v); apresChangement(true); } });
        b.setAttribute("aria-pressed", String(v === valeur));
        g.appendChild(b);
      });
      return g;
    }

    // ----- Les noms : une pièce renommée ou retirée l'est aussi dans les étapes -----
    function renommer(ancien, nouveau) {
      N.etapes.forEach(E => { if (E.apres === ancien) E.apres = nouveau; if (E.diaphragme === ancien) E.diaphragme = nouveau; });
      if (N.espaceChamps && N.espaceChamps.apres === ancien) N.espaceChamps.apres = nouveau;
    }
    function retirerPiece(k) {
      const nom = N.systeme.elements[k].nom;
      N.systeme.elements.splice(k, 1);
      N.etapes = N.etapes.filter(E => E.apres !== nom && E.diaphragme !== nom);
      if (N.espaceChamps && N.espaceChamps.apres === nom) delete N.espaceChamps;
      ed.choisi = N.systeme.objet ? "objet" : null;
    }
    function nomLibre(base) {
      const pris = new Set(N.systeme.elements.map(e => e.nom));
      for (let k = 1; k < 20; k++) { const n = base + k; if (!pris.has(n)) return n; }
      return base + Date.now() % 100;
    }
    const lentilles = () => { const s = preparerSur(N); return s ? s.lentilles.map(L => L.nom) : []; };
    const lentillesVraies = () => { const s = preparerSur(N); return s ? s.lentilles.filter(L => !L.oeil).map(L => L.nom) : []; };
    const diaphragmes = () => { const s = preparerSur(N); return s ? s.diaphragmes.map(d => d.nom) : []; };
    const nb = t => N.systeme.elements.filter(e => e.type === t).length;
    const nbDiaph = () => N.systeme.elements.filter(e => e.type === "diaphragme" || (e.type === "lentille" && e.rayon)).length;

    // ----- Les pièces à ajouter -----
    function ajouterPiece(type) {
      const v = N.vue, milieu = arrondi(Math.round((v.xmin + v.xmax) / 2 / v.carreauX) * v.carreauX);
      const libre = x => { let y = x; for (let k = 0; k < 40 && N.systeme.elements.some(e => Math.abs(e.x - y) < v.carreauX / 2); k++) y = arrondi(y + v.carreauX); return Math.min(y, v.xmax); };
      let e;
      if (type === "lentille") e = { type: "lentille", nom: nomLibre("L"), x: libre(milieu), f: arrondi(joli((v.xmax - v.xmin) / 6)) };
      else if (type === "diaphragme") e = { type: "diaphragme", nom: nomLibre("D"), x: libre(milieu + v.carreauX), rayon: arrondi(Math.max(v.carreauY, Math.round(v.hmax * 0.4 / v.carreauY) * v.carreauY)) };
      else e = { type: "oeil", nom: "Œil", x: libre(arrondi(v.xmax - (v.xmax - v.xmin) * 0.2)), ametropie: 0, echelle: true };
      N.systeme.elements.push(e);
      ed.choisi = N.systeme.elements.length - 1;
      apresChangement(true);
    }
    function majPieces() {
      pieces.textContent = "";
      if (ed.temps !== 1) { pieces.hidden = true; return; }
      pieces.hidden = false;
      const b1 = btn("Ajouter une lentille", "ct-bascule ct-ajout", () => ajouterPiece("lentille"));
      b1.disabled = nb("lentille") >= LENTILLES_MAX;
      const b2 = btn("Ajouter un diaphragme", "ct-bascule ct-ajout", () => ajouterPiece("diaphragme"));
      b2.disabled = nbDiaph() >= DIAPHRAGMES_MAX;
      const b3 = btn("Ajouter l'œil", "ct-bascule ct-ajout", () => ajouterPiece("oeil"));
      b3.disabled = nb("oeil") >= 1;
      const bf = btn("La feuille", "ct-bascule ct-ajout", () => { ed.choisi = "feuille"; apresChangement(true); });
      bf.setAttribute("aria-pressed", String(ed.choisi === "feuille"));
      pieces.append(b1, b2, b3, bf);
    }

    // ----- La feuille : dessin et poignées -----
    let geo = null;
    function cible(cle) {
      if (cle === "objet") return N.systeme.objet;
      return N.systeme.elements[Number(cle.split(":")[0])];
    }
    function majDessin() {
      const surPoignee = svg.contains(document.activeElement);
      geo = dessiner(svg, N, { W: 480, H: 300, choisi: ed.temps === 1 ? ed.choisi : null });
      const v = N.vue;
      carreauMot.textContent = "1 carreau = " + montrer(v.carreauX) + " mm" + (v.carreauY !== v.carreauX ? " (en hauteur " + montrer(v.carreauY) + " mm)" : "");
      svg.setAttribute("aria-label", "Feuille du tracé : " + decrire());
      if (ed.temps !== 1) return;
      // Poignées : objet (B, dans les deux sens), chaque pièce (le long de l'axe), le bord des ouvertures (en hauteur)
      const poignee = (cle, px, py, label, valeur, forme, now, min, max) => {
        const p = svgEl("g", { class: "ct-poignee" + (forme ? " " + forme : ""), tabindex: 0, role: "slider", "aria-roledescription": "poignée", "aria-label": label, "aria-valuetext": valeur,
          "aria-valuenow": arrondi(now), "aria-valuemin": arrondi(min), "aria-valuemax": arrondi(max), "aria-describedby": aide.id, "data-cle": cle }, svg);
        svgEl("circle", { cx: px, cy: py, r: 16, class: "ct-zone-touche" }, p);
        svgEl("circle", { cx: px, cy: py, r: 6, class: "ct-bouton-poignee" }, p);
      };
      const o = N.systeme.objet;
      if (o && !o.infini) poignee("objet", geo.X(o.x), geo.Y(o.h), "Objet AB, glisser B", "A à " + montrer(o.x) + " mm, hauteur " + montrer(o.h) + " mm", "", o.x, v.xmin, v.xmax);
      N.systeme.elements.forEach((e, k) => {
        poignee(String(k), geo.X(e.x), geo.Y(0), e.nom + ", position sur l'axe", montrer(e.x) + " mm", "", e.x, v.xmin, v.xmax);
        const r = e.type === "diaphragme" ? e.rayon : e.type === "lentille" && e.rayon ? e.rayon : null;
        if (r !== null && r <= v.hmax) poignee(k + ":rayon", geo.X(e.x), geo.Y(r), e.nom + ", rayon de l'ouverture", montrer(r) + " mm", "haut", r, v.carreauY / 2, v.hmax);
      });
      if (ed.focus && (surPoignee || document.activeElement === document.body)) { const f = svg.querySelector('[data-cle="' + ed.focus + '"]'); if (f) f.focus({ preventScroll: true }); }
    }
    function decrire() {
      const o = N.systeme.objet, morceaux = [];
      if (o) morceaux.push(o.infini ? "objet à l'infini, " + montrer(o.angle) + "°" : "objet AB en " + montrer(o.x) + " mm, hauteur " + montrer(o.h) + " mm");
      N.systeme.elements.forEach(e => morceaux.push(e.type === "lentille" ? "lentille " + e.nom + " en " + montrer(e.x) + " mm, f' = " + montrer(e.f) + " mm" + (e.rayon ? ", monture de rayon " + montrer(e.rayon) + " mm" : "")
        : e.type === "diaphragme" ? "diaphragme " + e.nom + " en " + montrer(e.x) + " mm, rayon " + montrer(e.rayon) + " mm" : "œil en " + montrer(e.x) + " mm"));
      return morceaux.join(" ; ");
    }
    const aimant = (v, pas) => arrondi(Math.round(v / pas) * pas);
    const borner = (v, a, b) => Math.max(a, Math.min(b, v));
    function deplacer(cle, mm) {
      const v = N.vue, t = cible(cle);
      if (!t) return;
      if (cle === "objet") {
        t.x = borner(aimant(mm.x, v.carreauX / 2), v.xmin, v.xmax);
        const h = borner(aimant(mm.y, v.carreauY / 2), -v.hmax, v.hmax);
        t.h = h === 0 ? (mm.y < 0 ? -v.carreauY / 2 : v.carreauY / 2) : h;
      } else if (cle.endsWith(":rayon")) t.rayon = borner(aimant(Math.abs(mm.y), v.carreauY / 2), v.carreauY / 2, v.hmax);
      else t.x = borner(aimant(mm.x, v.carreauX / 2), v.xmin, v.xmax);
    }
    let glisse = null;
    const versSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener("pointerdown", e => {
      const p = e.target.closest && e.target.closest(".ct-poignee");
      if (!p) return;
      e.preventDefault();
      const cle = p.getAttribute("data-cle");
      glisse = { cle, id: e.pointerId };
      ed.choisi = cle === "objet" ? "objet" : Number(cle.split(":")[0]);
      ed.focus = cle;
      svg.setPointerCapture(e.pointerId);
      svg.classList.add("glisse");
      majDessin();
    });
    svg.addEventListener("pointermove", e => {
      if (!glisse || e.pointerId !== glisse.id) return;
      const q = versSvg(e);
      deplacer(glisse.cle, geo.versMm(q.x, q.y));
      majDessin();
      majGarde();
    });
    const lacher = e => { if (!glisse || e.pointerId !== glisse.id) return; glisse = null; svg.classList.remove("glisse"); apresChangement(true); };
    svg.addEventListener("pointerup", lacher);
    svg.addEventListener("pointercancel", lacher);
    svg.addEventListener("keydown", e => {
      const p = e.target.closest && e.target.closest(".ct-poignee");
      if (!p || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const cle = p.getAttribute("data-cle"), t = cible(cle), v = N.vue;
      const dx = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, dy = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
      if (cle === "objet") deplacer(cle, { x: t.x + dx * v.carreauX / 2, y: t.h + dy * v.carreauY / 2 });
      else if (cle.endsWith(":rayon")) { if (dy) deplacer(cle, { x: t.x, y: t.rayon + dy * v.carreauY / 2 }); }
      else if (dx) deplacer(cle, { x: t.x + dx * v.carreauX / 2, y: 0 });
      ed.choisi = cle === "objet" ? "objet" : Number(cle.split(":")[0]);
      ed.focus = cle;
      apresChangement(true);
    });
    svg.addEventListener("focusin", e => {
      const p = e.target.closest && e.target.closest(".ct-poignee");
      if (!p) return;
      const cle = p.getAttribute("data-cle"), k = cle === "objet" ? "objet" : Number(cle.split(":")[0]);
      ed.focus = cle;
      if (ed.choisi !== k) { ed.choisi = k; majZone(); majDessinSansFocus(); }
    });
    function majDessinSansFocus() { const f = ed.focus; majDessin(); ed.focus = f; }
    svg.addEventListener("focusout", e => { if (!(e.relatedTarget && svg.contains(e.relatedTarget)) && svg.isConnected && !glisse) setTimeout(() => { if (!svg.contains(document.activeElement)) ed.focus = null; }); });

    // ----- La zone de droite : le montage (pièce choisie), les étapes, le titre -----
    function majZone() {
      zone.textContent = "";
      zone.setAttribute("aria-labelledby", "ct-temps-" + ed.temps);
      ongletsTemps.forEach((b, k) => { b.setAttribute("aria-selected", String(k + 1 === ed.temps)); b.tabIndex = k + 1 === ed.temps ? 0 : -1; b.classList.toggle("fait", k + 1 < ed.temps); });
      if (ed.temps === 1) zoneMontage();
      else if (ed.temps === 2) zoneEtapes();
      else zoneTitre();
    }
    function zoneMontage() {
      const c = el("div", "ct-bloc");
      const k = ed.choisi, o = N.systeme.objet;
      if (k === "feuille") {
        c.appendChild(el("h3", "ct-h3", "La feuille"));
        const v = N.vue;
        const champs = el("div", "ct-champs");
        champs.append(
          champNombre("Bord gauche", v.xmin, "mm", v.carreauX, x => { v.xmin = x; }),
          champNombre("Bord droit", v.xmax, "mm", v.carreauX, x => { v.xmax = x; }),
          champNombre("Hauteur au-dessus de l'axe", v.hmax, "mm", v.carreauY, x => { v.hmax = x; }),
          champNombre("Carreau en largeur", v.carreauX, "mm", 1, x => { v.carreauX = x; }),
          champNombre("Carreau en hauteur", v.carreauY, "mm", 1, x => { v.carreauY = x; }));
        c.append(champs, btn("Cadrer tout seul", "bouton secondaire", () => { N.vue = cadrer(N); apresChangement(true); }));
        c.appendChild(el("p", "doux", "« Cadrer tout seul » prend tout le montage et toutes les images, avec des carreaux ronds."));
      } else if (k === "objet" && o) {
        c.appendChild(el("h3", "ct-h3", "L'objet AB"));
        c.appendChild(bascule([["proche", "Objet proche"], ["infini", "À l'infini"]], o.infini ? "infini" : "proche", v => {
          N.systeme.objet = v === "infini" ? { infini: true, angle: 2 } : { x: arrondi(N.vue.xmin + (N.vue.xmax - N.vue.xmin) * 0.15), h: arrondi(Math.max(N.vue.carreauY, Math.round(N.vue.hmax * 0.4 / N.vue.carreauY) * N.vue.carreauY)) };
        }, "Où est l'objet"));
        const champs = el("div", "ct-champs");
        if (o.infini) champs.appendChild(champNombre("Angle α sous lequel on le voit", o.angle, "°", 0.5, x => { o.angle = x; }));
        else champs.append(champNombre("Position de A", o.x, "mm", N.vue.carreauX / 2, x => { o.x = x; }), champNombre("Hauteur AB", o.h, "mm", N.vue.carreauY / 2, x => { o.h = x; }, "Négative : l'objet pointe vers le bas."));
        c.appendChild(champs);
      } else if (typeof k === "number" && N.systeme.elements[k]) {
        const e = N.systeme.elements[k];
        const h3 = el("h3", "ct-h3");
        h3.append(el("span", "ct-pastille", e.nom), " " + (e.type === "lentille" ? (e.f > 0 ? "Lentille convergente" : "Lentille divergente") : e.type === "diaphragme" ? "Diaphragme" : "Œil"));
        c.appendChild(h3);
        const champs = el("div", "ct-champs");
        const cn = champTexte("Nom", e.nom, 10, t => {
          const n = nomSur(t);
          if (!n || N.systeme.elements.some((x, j) => j !== k && x.nom === n)) return;
          renommer(e.nom, n); e.nom = n;
        }, "Court : L1, Ob, Oc, D…");
        champs.appendChild(cn);
        champs.appendChild(champNombre("Position sur l'axe", e.x, "mm", N.vue.carreauX / 2, x => { e.x = x; }));
        if (e.type === "lentille") {
          champs.appendChild(champNombre("Distance focale f'", e.f, "mm", N.vue.carreauX / 2, x => { if (x !== 0) e.f = x; }, "Négative : divergente."));
          champs.appendChild(bascule([["sans", "Sans monture"], ["avec", "Avec une monture"]], e.rayon ? "avec" : "sans", v => {
            if (v === "avec") e.rayon = arrondi(Math.max(N.vue.carreauY, Math.round(N.vue.hmax * 0.6 / N.vue.carreauY) * N.vue.carreauY)); else delete e.rayon;
          }, "Monture de " + e.nom));
          if (e.rayon) champs.appendChild(champNombre("Rayon de la monture", e.rayon, "mm", N.vue.carreauY / 2, x => { if (x > 0) e.rayon = x; }, "La monture compte comme un diaphragme."));
        } else if (e.type === "diaphragme") champs.appendChild(champNombre("Rayon de l'ouverture", e.rayon, "mm", N.vue.carreauY / 2, x => { if (x > 0) e.rayon = x; }));
        else {
          champs.appendChild(champNombre("Amétropie", e.ametropie || 0, "δ", 0.25, x => { e.ametropie = x; e.echelle = true; }, "0 : emmétrope. Négative : myope. L'œil réduit (60 δ) est dessiné à l'échelle."));
        }
        c.appendChild(champs);
        c.appendChild(btn("Retirer " + e.nom, "lien-correction ct-retirer", () => { retirerPiece(k); apresChangement(true); }));
      } else c.appendChild(el("p", "doux", "Touche une pièce sur la feuille pour la régler."));
      zone.appendChild(c);
    }

    // Les réglages d'une étape, selon son geste
    function formEtape(E, i) {
      const f = el("div", "ct-champs");
      const L = lentilles(), Lv = lentillesVraies(), D = diaphragmes();
      const opts = noms => noms.map(n => [n, n]);
      if (E.action === "rayon") {
        if (!L.includes(E.apres)) E.apres = L[0];
        f.append(champChoix("Après la lentille", E.apres, opts(L), v => { E.apres = v; }),
          champChoix("Le rayon issu de B", E.rayon.par, Object.entries(NOMS_PAR), v => { E.rayon.par = v; }));
      } else if (E.action === "placer") {
        f.appendChild(champChoix("Ce qu'il place", E.quoi, Object.entries(NOMS_PLACER), v => {
          E.quoi = v; delete E.apres; delete E.diaphragme; delete E.rayons; delete E.construire; delete E.prolonger;
          if (v === "image") { E.apres = Lv[Lv.length - 1] || L[0]; E.rayons = rayonsPossibles(E.apres); }
          if (v === "image-diaphragme") E.diaphragme = D[0];
        }));
        if (E.quoi === "image") {
          if (!L.includes(E.apres)) E.apres = Lv[Lv.length - 1] || L[0];
          f.appendChild(champChoix("Après la lentille", E.apres, opts(L), v => { E.apres = v; if (E.rayons) E.rayons = rayonsPossibles(v); }));
          f.appendChild(champChoix("Les rayons", E.construire ? "construire" : E.rayons ? "donnes" : "avant", [["donnes", "Dessinés par le site"], ["construire", tv("Ton pote les trace lui-même", "L'élève les trace lui-même")], ["avant", "Ceux des étapes d'avant"]], v => {
            delete E.construire; delete E.rayons;
            if (v === "construire") E.construire = true; else if (v === "donnes") E.rayons = rayonsPossibles(E.apres);
          }));
        } else if (E.quoi === "image-diaphragme") {
          if (!D.includes(E.diaphragme)) E.diaphragme = D[0];
          f.appendChild(champChoix("Le diaphragme", E.diaphragme || "", opts(D), v => { E.diaphragme = v; }));
        }
      } else if (E.action === "designer") f.appendChild(champChoix("Ce qu'il désigne", E.quoi, Object.entries(NOMS_DESIGNER), v => { E.quoi = v; }));
      else if (E.action === "relier") f.appendChild(champChoix("Le champ", E.quoi, Object.entries(NOMS_RELIER), v => { E.quoi = v; }));
      else if (E.action === "faisceau") f.appendChild(champChoix("Le faisceau issu de", E.depuis || "B", [["B", "B (haut de l'objet)"], ["A", "A (sur l'axe)"]], v => { E.depuis = v; }));
      else if (E.action === "calcul") {
        f.appendChild(champChoix("La grandeur", E.grandeur, Object.entries(NOMS_GRANDEUR), v => {
          E.grandeur = v; delete E.apres; delete E.champ; delete E.unite;
          if (AVEC_APRES.includes(v)) E.apres = Lv[Lv.length - 1] || L[0];
          if (AVEC_CHAMP.includes(v)) E.champ = "moyen";
          if (SANS_SIGNE.includes(v)) delete E.signe; else E.signe = true;
        }));
        if (AVEC_APRES.includes(E.grandeur)) f.appendChild(champChoix("Après la lentille", E.apres || "", [["", "Le système entier"]].concat(opts(L)), v => { if (v) E.apres = v; else delete E.apres; }));
        if (AVEC_CHAMP.includes(E.grandeur)) f.appendChild(champChoix("Le champ", E.champ || "moyen", [["pleine-lumiere", "Pleine lumière"], ["moyen", "Moyen"], ["total", "Total"]], v => { E.champ = v; }));
        f.appendChild(champChoix("Arrondi", String(E.decimales !== undefined ? E.decimales : 1), [["0", "à l'unité"], ["1", "à 0,1"], ["2", "à 0,01"], ["3", "à 0,001"]], v => { E.decimales = Number(v); }));
        if (!SANS_SIGNE.includes(E.grandeur)) f.appendChild(bascule([["oui", "Avec son signe"], ["non", "Sans le signe"]], E.signe === false ? "non" : "oui", v => { E.signe = v === "oui"; }, "Le signe de la réponse"));
      }
      f.appendChild(champTexte("Consigne de l'étape (facultatif)", E.texte || "", TEXTE_ETAPE_MAX, t => { const s = texteSur(t, TEXTE_ETAPE_MAX); if (s) E.texte = s; else delete E.texte; }, "Sinon, le site écrit la consigne habituelle."));
      return f;
    }
    function rayonsPossibles(apres) {
      const s = preparerSur(N);
      if (!s) return ["O"];
      const k = Optique.indexLentille(s, apres);
      const r = k < 0 ? [] : PAR.filter(p => { try { return !!Optique.rayonType(s, k, p); } catch (e) { return false; } });
      return r.length ? r.slice(0, 2) : ["O"];
    }
    function nouvelleEtape(action) {
      const L = lentilles(), Lv = lentillesVraies(), der = Lv[Lv.length - 1] || L[0];
      const o = N.systeme.objet;
      switch (action) {
        case "rayon": return { action, apres: L[0], rayon: { depuis: "B", par: o && o.infini ? "O" : "parallele" } };
        case "placer": return { action, quoi: "image", apres: der, rayons: rayonsPossibles(der) };
        case "designer": return { action, quoi: "pupille-entree", images: true };
        case "relier": return { action, quoi: "champ-pleine-lumiere" };
        case "faisceau": return { action, depuis: "B" };
        case "calcul": return { action, grandeur: "OA'", apres: der, decimales: 1, signe: true };
      }
    }
    let etapeOuverte = 0;
    function zoneEtapes() {
      const c = el("div", "ct-bloc");
      c.appendChild(el("h3", "ct-h3", tv("Ce que ton pote fera", "Ce que l'élève fera")));
      const ol = el("ol", "ct-etapes");
      N.etapes.forEach((E, i) => {
        if (E.action === "designer") E.images = true;      // le site dessine les images des diaphragmes
        const li = el("li", "ct-etape geste-" + E.action + (i === etapeOuverte ? " ouverte" : ""));
        const haut = el("div", "ct-etape-haut");
        const ouvrir = btn("", "ct-etape-titre", () => { etapeOuverte = etapeOuverte === i ? -1 : i; majZone(); const b = zone.querySelectorAll(".ct-etape-titre")[i]; if (b) b.focus(); });
        ouvrir.setAttribute("aria-expanded", String(i === etapeOuverte));
        ouvrir.append(el("span", "ct-num", String(i + 1)), el("span", "ct-etape-geste", GESTES[E.action]), el("span", null, phraseEtape(E)));
        haut.appendChild(ouvrir);
        const outils = el("span", "ct-etape-outils");
        if (i > 0) outils.appendChild(btn("Monter", "lien-correction", () => { N.etapes.splice(i - 1, 0, N.etapes.splice(i, 1)[0]); etapeOuverte = i - 1; apresChangement(true); }, "Monter l'étape " + (i + 1)));
        outils.appendChild(btn("Retirer", "lien-correction", () => { N.etapes.splice(i, 1); etapeOuverte = -1; apresChangement(true); }, "Retirer l'étape " + (i + 1)));
        haut.appendChild(outils);
        li.appendChild(haut);
        if (i === etapeOuverte) li.appendChild(formEtape(E, i));
        ol.appendChild(li);
      });
      if (!N.etapes.length) c.appendChild(el("p", "doux", "Aucune étape pour l'instant."));
      c.appendChild(ol);
      c.appendChild(el("p", "ct-titre-ajout", "Ajouter une étape"));
      const aj = el("div", "ct-ajouter-etape");
      Object.keys(GESTES).forEach(a => {
        const b = btn(GESTES[a], "ct-geste geste-" + a, () => { N.etapes.push(nouvelleEtape(a)); etapeOuverte = N.etapes.length - 1; apresChangement(true); }, "Ajouter une étape : " + GESTES[a]);
        b.disabled = N.etapes.length >= ETAPES_MAX;
        aj.appendChild(b);
      });
      c.appendChild(aj);
      if (N.espaceChamps) c.appendChild(el("p", "doux", "Champs étudiés après " + N.espaceChamps.apres + ", comme dans le niveau de départ."));
      zone.appendChild(c);
    }
    function zoneTitre() {
      const c = el("div", "ct-bloc");
      c.appendChild(el("h3", "ct-h3", "Titre et essai"));
      c.appendChild(bascule([["U42", "OGP (U42)"], ["U43", "ETSO (U43)"]], N.epreuve, v => { N.epreuve = v; }, "L'épreuve du tracé"));
      const t = champTexte("Titre du tracé", N.titre, TITRE_MAX, x => { N.titre = x; }, tv("Ton pote le voit en haut du tracé.", "L'élève le voit en haut du tracé."));
      t.classList.add("ct-champ-titre");
      c.appendChild(t);
      c.appendChild(champTexte("À savoir (facultatif)", N.regle || "", TEXTE_MAX, x => { const s = texteSur(x, TEXTE_MAX); if (s) N.regle = s; else delete N.regle; }, "La règle utile, affichée sous la feuille.", true));
      c.appendChild(champTexte("Consigne (facultatif)", N.consigne || "", TEXTE_MAX, x => { const s = texteSur(x, TEXTE_MAX); if (s) N.consigne = s; else delete N.consigne; }, "Pour un tracé d'une seule étape, elle remplace la consigne de l'étape.", true));
      c.appendChild(el("p", "doux", tv("« Essayer » ouvre ton tracé dans l'Atelier, comme ton pote le verra.", "« Essayer » ouvre le tracé dans l'Atelier, comme l'élève le verra.")));
      zone.appendChild(c);
    }

    // ----- Le garde-fou et les boutons -----
    let dernier = null;
    function majGarde() {
      dernier = controler(N, { titre: false });
      const signe = (dernier.N ? "ok" : dernier.erreurs.join("|")) + ed.temps + N.etapes.length;
      if (garde.dataset.signe === signe) { majActions(); return; }
      garde.dataset.signe = signe;
      garde.textContent = "";
      garde.className = "ct-garde " + (dernier.N ? "ok" : "pas-ok");
      const rond = el("span", "ct-rond");
      rond.setAttribute("aria-hidden", "true");
      const d = el("div");
      if (dernier.N) d.append(el("b", null, ed.temps === 2 ? (N.etapes.length > 1 ? "Les " + N.etapes.length + " étapes ont une réponse." : "L'étape a une réponse.") : "Le montage tient."),
        el("span", null, " Toutes les réponses tombent dans la feuille. Le site les calcule, " + tv("tu n'en tapes aucune.", "vous n'en tapez aucune.")));
      else {
        d.appendChild(el("b", null, "À régler avant d'ajouter le tracé"));
        const ul = el("ul");
        dernier.erreurs.slice(0, 4).forEach(m => ul.appendChild(el("li", null, m)));
        if (dernier.erreurs.length > 4) ul.appendChild(el("li", null, "et " + (dernier.erreurs.length - 4) + " de plus"));
        d.appendChild(ul);
      }
      garde.append(rond, d);
      majActions();
    }
    const messageTitre = el("p", "ct-manque", "");
    messageTitre.setAttribute("role", "alert");
    function majActions() {
      actions.textContent = "";
      const essayer = btn("Essayer", "bouton secondaire", () => { const r = controler(N, { titre: false }); if (r.N) jouer(r.N, "essai"); });
      essayer.disabled = !dernier || !dernier.N;
      actions.appendChild(essayer);
      if (ed.temps < 3) actions.appendChild(btn(ed.temps === 1 ? "Passer aux étapes" : "Passer au titre", "bouton", () => allerTemps(ed.temps + 1)));
      else {
        const ajout = btn(modifier ? "Garder les changements" : tv("Ajouter à ma série", "Ajouter à la série"), "bouton", ajouter);
        ajout.disabled = !dernier || !dernier.N;
        actions.appendChild(ajout);
      }
      actions.appendChild(messageTitre);
    }
    function ajouter() {
      const r = controler(N);
      if (!r.N) {
        messageTitre.textContent = r.erreurs[0];
        const t = zone.querySelector(".ct-champ-titre input");
        if (!N.titre && t) t.focus();
        return;
      }
      brouillon = null;
      opt.surAjout && opt.surAjout(r.N);
    }
    function quitter() {
      if (!modifier) brouillon = { N, source, temps: ed.temps };
      opt.surFermer && opt.surFermer();
    }

    // ----- Changer de départ, de temps ; tout remettre à jour -----
    function changerSource(s) {
      source = s;
      N = s ? copie(s.N) : DEFAUT();
      ed.choisi = N.systeme.objet ? "objet" : 0;
      etapeOuverte = 0;
      apresChangement(true);
    }
    function allerTemps(t) { ed.temps = t; messageTitre.textContent = ""; apresChangement(true); }
    function majTete() {
      sous.textContent = "";
      sous.append(el("b", null, EPREUVES[N.epreuve]), source ? " · parti de « " + source.titre + " », à modifier comme " + tv("tu veux", "vous voulez") : modifier ? " · " + resume(N) : " · feuille vide");
      if (ed.departs) {
        ed.departs.bNiveau.setAttribute("aria-pressed", String(!!source));
        ed.departs.bVide.setAttribute("aria-pressed", String(!source));
        ed.departs.choix.hidden = !source;
        if (source) ed.departs.choix.value = String(sources().indexOf(source));
        ed.departs.bNiveau.disabled = !sources().length;
      }
      aide.textContent = ed.temps === 1 ? (typeof ed.choisi === "number" && N.systeme.elements[ed.choisi] ? N.systeme.elements[ed.choisi].nom + " choisie : fais-la glisser le long de l'axe (elle s'aimante au demi-carreau) ou tape ses chiffres." : "Fais glisser les ronds dorés (B, les pièces, le bord des ouvertures) ou tape les chiffres. Le trait pointillé est l'image finale, que seul l'auteur voit ici.")
        : ed.temps === 2 ? "La feuille ne bouge plus : choisis les étapes, dans l'ordre." : "";
      if (opt.classe && ed.temps === 1) aide.textContent = aide.textContent.replace("fais-la", "faites-la").replace("tape ses", "tapez ses").replace("Fais glisser", "Faites glisser").replace("tape les", "tapez les");
      if (opt.classe && ed.temps === 2) aide.textContent = "La feuille ne bouge plus : choisissez les étapes, dans l'ordre.";
    }
    // tout = la zone de droite aussi (sinon on garde le champ en cours de saisie)
    function apresChangement(tout, texteSeul) {
      if (texteSeul) { majTete(); if (ed.temps === 3) majGarde(); return; }
      const cle = cleFocus();
      majTete();
      majDessin();
      majPieces();
      if (tout) majZone();
      majGarde();
      remettreFocus(cle);
      ed.focus = null;
    }
    // Le focus d'un bouton ou d'un champ de la carte (hors feuille), pour le retrouver après qu'une zone a été refaite
    function nomFocus(a) {
      const lab = a.labels && a.labels[0];
      return a.tagName + "|" + (lab ? lab.textContent : a.getAttribute("aria-label") || a.textContent.trim());
    }
    function cleFocus() {
      const a = document.activeElement;
      if (!a || !carte.contains(a) || svg.contains(a)) return null;
      const memes = [...carte.querySelectorAll(a.tagName)].filter(x => nomFocus(x) === nomFocus(a));
      return { nom: nomFocus(a), rang: memes.indexOf(a), tag: a.tagName };
    }
    function remettreFocus(cle) {
      if (!cle || (document.activeElement && document.activeElement !== document.body && carte.contains(document.activeElement))) return;
      const memes = [...carte.querySelectorAll(cle.tag)].filter(x => nomFocus(x) === cle.nom && !x.disabled);
      const cible = memes[Math.max(0, Math.min(cle.rang, memes.length - 1))] || zone.querySelector(".ct-h3");
      if (cible) { if (cible.classList.contains("ct-h3")) cible.tabIndex = -1; cible.focus({ preventScroll: true }); }
    }
    apresChangement(true);
    return { fermer: quitter };
  }

  window.CreerTrace = { propre, controler, jouer, carteSerie, texteRatees, ligneBilan, vignette, resume, ouvrirEditeur, enCours, cadrer, sources };
})();
