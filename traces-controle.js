// =====================================================================
// ATELIER DES TRACÉS · contrôle d'un niveau à montage (objet, lentilles, diaphragmes, œil)
// ---------------------------------------------------------------------
// Une seule version des contrôles, partagée par :
//  - le vérificateur des niveaux écrits à la main (.claude/scripts/verifier-questions.js, traces-*.js) ;
//  - « Créer un tracé » (creer-trace.js) : un prof ou un élève fabrique son niveau, le site refuse un montage dont
//    une réponse sortirait du dessin, ou dont la pupille ou la lucarne serait ambiguë.
// Les réponses ne sont jamais écrites par l'auteur : optique.js les calcule. Ici, on vérifie seulement que chaque
// étape a une réponse calculable, nette, et dans le dessin.
// ControleTraces.montage(N, Optique, code, ou) : la liste des erreurs (textes), vide si le niveau est bon.
//   N = le niveau ({ systeme, vue?, etapes, espaceChamps? }), code = l'épreuve ("U42", "U43", "U5"),
//   ou = le début de chaque message (« traces-U42.js (niveau 3 …) »).
// =====================================================================

var ControleTraces = (function () {
  function montage(N, Optique, code, ou) {
    const erreurs = [];
    const texte = v => typeof v === "string" && v.trim().length > 0;
    const num = v => typeof v === "number" && isFinite(v);
    if (!N || typeof N !== "object") return ["Ce tracé est illisible."];
    (function () {
    // Le montage
    const s = N.systeme;
    if (!s || typeof s !== "object" || !Array.isArray(s.elements) || !s.elements.length) { erreurs.push(ou + " : systeme.elements manquant"); return; }
    const noms = {};
    let nbL = 0, nbD = 0, nbO = 0, okSys = true;
    s.elements.forEach((e, k) => {
      const ou2 = ou + ", élément " + (k + 1);
      if (!e || typeof e !== "object") { erreurs.push(ou2 + " : ce n'est pas un objet"); okSys = false; return; }
      if (!texte(e.nom)) erreurs.push(ou2 + " : nom manquant");
      else if (noms[e.nom]) erreurs.push(ou2 + " : nom « " + e.nom + " » déjà utilisé");
      noms[e.nom] = true;
      if (!num(e.x)) { erreurs.push(ou2 + " : x doit être un nombre (mm)"); okSys = false; }
      const permis = { lentille: ["type", "nom", "x", "f", "P", "rayon"], diaphragme: ["type", "nom", "x", "rayon"], oeil: ["type", "nom", "x", "ametropie", "amplitude", "echelle"] }[e.type];
      if (!permis) { erreurs.push(ou2 + " : type inconnu « " + e.type + " » (lentille, diaphragme, oeil)"); okSys = false; return; }
      const inc2 = Object.keys(e).filter(c => !permis.includes(c));
      if (inc2.length) erreurs.push(ou2 + " : champ inconnu " + inc2.join(", "));
      if (e.type === "lentille") {
        nbL++;
        if ((e.f === undefined) === (e.P === undefined)) { erreurs.push(ou2 + " : donne f (mm) OU P (dioptries)"); okSys = false; }
        else if (!num(e.f !== undefined ? e.f : e.P) || (e.f !== undefined ? e.f : e.P) === 0) { erreurs.push(ou2 + " : f ou P doit être un nombre non nul"); okSys = false; }
        if (e.rayon !== undefined) { nbD++; if (!num(e.rayon) || e.rayon <= 0) erreurs.push(ou2 + " : rayon doit être positif (mm)"); }
      } else if (e.type === "diaphragme") {
        nbD++;
        if (!num(e.rayon) || e.rayon <= 0) { erreurs.push(ou2 + " : rayon doit être positif (mm)"); okSys = false; }
      } else {
        nbO++;
        // ametropie (δ, au plan de l'œil) : obligatoire en Vision ; sans elle, l'œil n'est qu'un observateur (loupe)
        if (e.ametropie !== undefined && !num(e.ametropie)) { erreurs.push(ou2 + " : ametropie doit être un nombre (δ)"); okSys = false; }
        if (code === "U5" && e.ametropie === undefined) erreurs.push(ou2 + " : ametropie (δ) manquante");
        if (e.amplitude !== undefined && (!num(e.amplitude) || e.amplitude <= 0)) erreurs.push(ou2 + " : amplitude doit être positive (δ)");
        // echelle: true = l'œil réduit (60 δ) entre dans la chaîne des images, dessiné à l'échelle (ETSO)
        if (e.echelle !== undefined && e.echelle !== true) erreurs.push(ou2 + " : echelle doit valoir true (ou être absent)");
        if (e.echelle && code === "U5") erreurs.push(ou2 + " : echelle n'existe pas en Vision (schéma hors échelle)");
        if (e.echelle && e.ametropie === undefined) erreurs.push(ou2 + " : un œil à l'échelle a besoin de son amétropie (0 pour un emmétrope)");
      }
    });
    if (nbL > 3) erreurs.push(ou + " : 3 lentilles au plus");
    if (nbD > 4) erreurs.push(ou + " : 4 diaphragmes au plus (montures comprises)");
    if (nbO > 1) erreurs.push(ou + " : un seul œil");
    const o = s.objet;
    if (o === undefined) { if (!nbO) { erreurs.push(ou + " : systeme.objet manquant (seuls les niveaux avec un œil peuvent s'en passer)"); okSys = false; } }
    else if (o.infini) { if (!num(o.angle)) { erreurs.push(ou + " : objet à l'infini : angle (degrés) manquant"); okSys = false; } }
    else if (!num(o.x) || !num(o.h)) { erreurs.push(ou + " : objet doit être { x, h } ou { infini: true, angle }"); okSys = false; }
    if (N.vue !== undefined) {
      const v = N.vue;
      if (!v || !num(v.xmin) || !num(v.xmax) || v.xmin >= v.xmax || !num(v.hmax) || v.hmax <= 0 || !num(v.carreauX) || v.carreauX <= 0 || !num(v.carreauY) || v.carreauY <= 0)
        { erreurs.push(ou + " : vue doit être { xmin, xmax, hmax, carreauX, carreauY } (mm, xmin < xmax)"); okSys = false; }
    }
    if (!Array.isArray(N.etapes) || !N.etapes.length || N.etapes.length > 8) { erreurs.push(ou + " : etapes doit contenir 1 à 8 étapes"); return; }
    if (!okSys) return;
    let sys;
    try { sys = Optique.preparer(s); } catch (e) { erreurs.push(ou + " : montage illisible (" + e.message + ")"); return; }
    const ch = Optique.chaine(sys);
    // Œil à l'échelle : la rétine doit être dans le dessin
    if (sys.oeil && sys.oeil.echelle && N.vue && Optique.retine(sys) > N.vue.xmax) erreurs.push(ou + " : la rétine (x = " + Math.round(Optique.retine(sys) * 10) / 10 + " mm) sort du dessin : agrandis vue");
    // espaceChamps : champs étudiés dans l'espace après une lentille (intermédiaire ou image), pupille et lucarne données
    let esp = 0;
    if (N.espaceChamps !== undefined) {
      const ec = N.espaceChamps;
      const inc4 = ec && typeof ec === "object" ? Object.keys(ec).filter(c => !["apres", "pupille", "lucarne"].includes(c)) : [];
      if (inc4.length) erreurs.push(ou + " : espaceChamps, champ inconnu " + inc4.join(", "));
      const kE = ec && typeof ec === "object" ? Optique.indexLentille(sys, ec.apres) : -1;
      if (kE < 0) erreurs.push(ou + " : espaceChamps doit être { apres: \"<lentille>\", pupille?: \"Ps\", lucarne?: \"…\" }");
      else {
        esp = kE + 1;
        ["pupille", "lucarne"].forEach(c => { if (ec[c] !== undefined && !texte(ec[c])) erreurs.push(ou + " : espaceChamps." + c + " vide"); });
        const A = ch[esp], P = Optique.pupilleEntree(sys, esp), Lu = Optique.lucarneEntree(sys, esp);
        if (!A || A.infini) erreurs.push(ou + " : espaceChamps : l'image de l'objet dans cet espace (plan des champs) est à l'infini");
        else if (!P || P.infini || !Lu) erreurs.push(ou + " : espaceChamps : pas de pupille ou de lucarne à distance finie dans cet espace");
        else {
          if (P.ecart < 1.08) erreurs.push(ou + " : espaceChamps : pupille ambiguë (deux ouvertures vues sous presque le même angle)");
          if (Lu.ecart < 1.08) erreurs.push(ou + " : espaceChamps : lucarne ambiguë (deux ouvertures vues sous presque le même angle)");
          [P, Lu].forEach(im => { if (!dansVueE(im.x, im.rayon)) erreurs.push(ou + " : espaceChamps : " + im.nom + " (x = " + Math.round(im.x) + " mm, rayon " + Math.round(im.rayon * 10) / 10 + " mm) sort du dessin"); });
        }
      }
    }
    function dansVueE(x, h) { return !N.vue || (x >= N.vue.xmin && x <= N.vue.xmax && (h === undefined || Math.abs(h) <= N.vue.hmax)); }
    const dansVue = (x, h) => !N.vue || (x >= N.vue.xmin && x <= N.vue.xmax && (h === undefined || Math.abs(h) <= N.vue.hmax));
    const lentille = (nom, ou2) => { const k = Optique.indexLentille(sys, nom); if (k < 0) erreurs.push(ou2 + " : apres = « " + nom + " » n'est pas une lentille du montage"); return k; };
    const CHAMPS = {
      rayon: ["action", "texte", "apres", "rayon"], placer: ["action", "texte", "quoi", "apres", "diaphragme", "rayons", "prolonger", "construire", "tolerance"],
      designer: ["action", "texte", "quoi", "images"], relier: ["action", "texte", "quoi"], faisceau: ["action", "texte", "depuis"],
      calcul: ["action", "texte", "grandeur", "apres", "champ", "unite", "decimales", "signe", "tolerance", "toleranceRelative"]
    };
    N.etapes.forEach((E, i) => {
      const ou2 = ou + ", étape " + (i + 1);
      if (!E || !CHAMPS[E.action]) { erreurs.push(ou2 + " : action inconnue « " + (E && E.action) + " » (rayon, placer, designer, relier, faisceau, calcul)"); return; }
      const inc3 = Object.keys(E).filter(c => !CHAMPS[E.action].includes(c));
      if (inc3.length) erreurs.push(ou2 + " : champ inconnu " + inc3.join(", ") + " pour une étape " + E.action);
      if (E.texte !== undefined && !texte(E.texte)) erreurs.push(ou2 + " : texte vide");
      if (E.tolerance !== undefined && (!num(E.tolerance) || E.tolerance <= 0 || E.tolerance > 3)) erreurs.push(ou2 + " : tolerance entre 0 et 3 (carreaux pour placer, unité de la réponse pour calcul)");
      if (E.action === "rayon") {
        const k = lentille(E.apres, ou2);
        const par = E.rayon && E.rayon.par;
        if (!["parallele", "O", "F"].includes(par)) erreurs.push(ou2 + " : rayon.par doit valoir \"parallele\", \"O\" ou \"F\"");
        else if (k >= 0 && !Optique.rayonType(sys, k, par)) erreurs.push(ou2 + " : ce rayon n'existe pas ici (objet à l'infini incliné et rayon parallèle, ou objet sur le foyer)");
      } else if (E.action === "placer") {
        if (E.quoi === "image") {
          const k = lentille(E.apres, ou2);
          if (k >= 0) {
            const im = ch[k + 1];
            if (im.infini) erreurs.push(ou2 + " : l'image après " + E.apres + " est à l'infini : impossible à placer");
            else if (!dansVue(im.x, im.h)) erreurs.push(ou2 + " : l'image après " + E.apres + " (x = " + Math.round(im.x) + " mm, h = " + Math.round(im.h * 10) / 10 + " mm) sort du dessin : agrandis vue");
          }
          if (E.rayons !== undefined && (!Array.isArray(E.rayons) || E.rayons.some(r => !["parallele", "O", "F"].includes(r)))) erreurs.push(ou2 + " : rayons doit être une liste parmi \"parallele\", \"O\", \"F\"");
          if (E.construire !== undefined && typeof E.construire !== "boolean") erreurs.push(ou2 + " : construire doit valoir true ou false");
          if (E.construire && sys.objet.infini && !N.etapes.slice(0, i).some(x => x && x.action === "rayon")) erreurs.push(ou2 + " : construire: true avec un objet à l'infini : l'élève n'a aucun rayon de départ, ajoute une étape rayon avant ou retire construire");
        } else if (E.quoi === "image-diaphragme") {
          const d = sys.diaphragmes.find(x => x.nom === E.diaphragme);
          if (!d) erreurs.push(ou2 + " : diaphragme « " + E.diaphragme + " » inconnu");
          else { const im = Optique.imageDiaphragme(sys, d); if (im.infini) erreurs.push(ou2 + " : l'image de " + d.nom + " est à l'infini"); else if (!dansVue(im.x, im.rayon)) erreurs.push(ou2 + " : l'image de " + d.nom + " sort du dessin (x = " + Math.round(im.x) + " mm, rayon " + Math.round(im.rayon * 10) / 10 + " mm)"); }
        } else if (E.quoi === "foyer-image" || E.quoi === "foyer-objet") {
          const F = E.quoi === "foyer-image" ? Optique.foyerImage(sys) : Optique.foyerObjet(sys);
          if (!F) erreurs.push(ou2 + " : système afocal, pas de foyer"); else if (!dansVue(F.x)) erreurs.push(ou2 + " : le foyer (x = " + Math.round(F.x) + " mm) sort du dessin");
        } else if (E.quoi === "remotum" || E.quoi === "punctum") {
          if (!sys.oeil) erreurs.push(ou2 + " : il faut un œil dans le montage");
          else if ((E.quoi === "remotum" ? Optique.remotum(sys) : Optique.punctum(sys)) === null) erreurs.push(ou2 + " : " + (E.quoi === "remotum" ? "remotum à l'infini (œil emmétrope)" : "punctum impossible (amplitude manquante ?)"));
        } else if (E.quoi === "image-retine") {
          if (!sys.oeil) erreurs.push(ou2 + " : il faut un œil dans le montage");
          else { const im = Optique.imageOeil(sys); if (!im || im.infini) erreurs.push(ou2 + " : l'œil ne forme pas d'image à distance finie"); }
        } else erreurs.push(ou2 + " : quoi inconnu « " + E.quoi + " » (image, image-diaphragme, foyer-image, foyer-objet, remotum, punctum, image-retine)");
      } else if (E.action === "designer") {
        if (!["pupille-entree", "diaphragme-ouverture", "lucarne-entree", "diaphragme-champ"].includes(E.quoi)) erreurs.push(ou2 + " : quoi inconnu « " + E.quoi + " »");
        else {
          const P = Optique.pupilleEntree(sys), L = Optique.lucarneEntree(sys);
          const vise = E.quoi === "pupille-entree" || E.quoi === "diaphragme-ouverture" ? P : L;
          if (!vise) erreurs.push(ou2 + " : pas de " + (vise === P ? "pupille" : "lucarne") + " (il faut au moins " + (vise === P ? "1 diaphragme" : "2 diaphragmes") + ")");
          else if (vise.ecart < 1.08) erreurs.push(ou2 + " : choix ambigu : deux ouvertures sont vues sous presque le même angle, modifie un rayon");
        }
        // images: true = le moteur dessine les images des diaphragmes. Sinon l'élève doit les avoir placées avant.
        if (E.images !== undefined && typeof E.images !== "boolean") erreurs.push(ou2 + " : images doit valoir true ou false");
        if ((E.quoi === "pupille-entree" || E.quoi === "lucarne-entree") && E.images !== true) {
          const placees = N.etapes.slice(0, i).filter(x => x && x.action === "placer" && x.quoi === "image-diaphragme").map(x => x.diaphragme);
          const manquent = sys.diaphragmes.filter(d => sys.lentilles.some(L => L.x < d.x - 1e-9) && !placees.includes(d.nom)).map(d => d.nom);
          if (manquent.length) erreurs.push(ou2 + " : sans images: true, l'élève doit d'abord placer l'image de " + manquent.join(", ") + " (étape placer, quoi: \"image-diaphragme\") ; sinon ajoute images: true");
        }
      } else if (E.action === "relier") {
        if (!["champ-pleine-lumiere", "champ-moyen", "champ-total"].includes(E.quoi)) erreurs.push(ou2 + " : quoi doit valoir champ-pleine-lumiere, champ-moyen ou champ-total");
        else {
          const c = Optique.champ(sys, E.quoi.replace("champ-", ""), esp);
          if (!c) erreurs.push(ou2 + " : champ impossible à calculer (il faut une pupille et une lucarne à distance finie, un objet hors du plan de la pupille, et une pleine lumière qui existe)");
          else if (E.quoi !== "champ-moyen" && c.ecart < 1.08) erreurs.push(ou2 + " : pleine lumière et champ total presque confondus (lucarne dans le plan de l'objet) : relier n'a pas de bonne réponse nette");
        }
      } else if (E.action === "faisceau") {
        if (E.depuis !== undefined && !["A", "B"].includes(E.depuis)) erreurs.push(ou2 + " : depuis doit valoir \"A\" ou \"B\"");
        const P = Optique.pupilleEntree(sys);
        if (!P || P.infini) erreurs.push(ou2 + " : il faut une pupille d'entrée à distance finie (un diaphragme ou une monture avec rayon)");
      } else if (E.action === "calcul") {
        const G = ["FA", "OA'", "A'B'", "gamma", "f-systeme", "rayon-champ", "angle-champ", "grossissement", "remotum", "punctum"];
        if (!G.includes(E.grandeur)) erreurs.push(ou2 + " : grandeur inconnue « " + E.grandeur + " » (" + G.join(", ") + ")");
        else {
          if (E.apres !== undefined) lentille(E.apres, ou2);
          if (E.champ !== undefined && !["pleine-lumiere", "moyen", "total"].includes(E.champ)) erreurs.push(ou2 + " : champ doit valoir pleine-lumiere, moyen ou total");
          let v = null;
          try { v = Optique.grandeur(sys, E.grandeur, { apres: E.apres, champ: E.champ, espace: N.espaceChamps && N.espaceChamps.apres }); } catch (e) {}
          if (v === null || !isFinite(v)) erreurs.push(ou2 + " : « " + E.grandeur + " » ne se calcule pas pour ce montage");
        }
        if (E.unite !== undefined && typeof E.unite !== "string") erreurs.push(ou2 + " : unite doit être un texte (\"mm\", \"cm\", \"\"…)");
        if (E.decimales !== undefined && (!Number.isInteger(E.decimales) || E.decimales < 0 || E.decimales > 4)) erreurs.push(ou2 + " : decimales entre 0 et 4");
        if (E.signe !== undefined && typeof E.signe !== "boolean") erreurs.push(ou2 + " : signe doit valoir true ou false");
      }
    });
    })();
    return erreurs;
  }
  return { montage };
})();
