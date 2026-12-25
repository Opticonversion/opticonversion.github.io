// ---------------- Les séries d'un pote ----------------
// Un élève choisit des questions du site, peut aussi ÉCRIRE les siennes, donne un titre s'il veut, et envoie un LIEN
// à un pote (WhatsApp, Insta, SMS). Chargé par qcm.html seulement, après essentiel.js.
// Écrans (qcm.html) : #creer (fabriquer une série), #serie/… (la série reçue : présentation, puis les questions).
// Le pote fait la série comme une série de questions choisies ; à la fin, « Renvoyer mon score » prépare un message.
//
// Deux formats de lien :
//   Version 1, rien en ligne (questions du site seulement) :   #serie/1/U5.12.20/U3.3.7/U5.45/t:Révisions+du+jeudi
//     - chaque morceau « U5.12.20 » = des questions d'une épreuve, par leur numéro (U5-012 → 12), dans l'ordre choisi ;
//       l'épreuve se répète si l'élève alterne (l'ordre est gardé). « t:… » : le titre (espaces en +, le reste encodé).
//   Version 2, rangée en ligne (au moins une question écrite par l'élève, compte obligatoire) :   #serie/2/k7f3q9xa
//     - series/{id} dans Firestore (accès : SeriesEnLigne, compte.js ; règles : firestore.rules) ; effacée après 6 mois.
//     - contenu = { v: 2, elements: [ { site: "U5-012" } | { eleve: { enonce, choix: [4], bonne: 0-3, explication, photo } } ] }
//       Une question d'élève est NEUTRE (ni épreuve ni thème) : la plateforme pourra servir à d'autres sujets.
//       photo = identifiant (6 caractères) d'une photo rangée à part (series/{id}/photos/{pid}), JPEG réduit ici.
// Les questions d'élève ne comptent ni dans la progression, ni dans « À revoir », ni dans les records (qcm.html).
// Seules les questions ordinaires du site (Catalogue.ordinaires) se choisissent : ni cas, ni sujets blancs, ni entraînement.
//
// Dans le navigateur (Coffre.CLES « mes-series ») :
//   { brouillon: { titre, elements, photos, id, biblio }, brouillonClasse: {…}, liste: [{ titre, ids, le } (version 1) | { titre, id, nb, le } (version 2)],
//     importe: { pote, classe } }
// « Mes séries » (4 déc. 2026, demande de David) : avec un compte, chaque série préparée est gardée sur le compte
// (compte.js, MesSeries ; biblio = son id), envoyée ou pas. Écran #mes-series (élève) et #mes-series/classe/CODE (prof),
// un onglet à côté de « Créer une série ». Sans compte : la liste « liste » de ce navigateur, comme avant.

const Series = (() => {
  const MIN = 3, MAX = 30, TITRE_MAX = 60, GARDEES = 10, PAR_PAGE = 40;
  const LIM = { enonce: 300, choix: 120, explication: 400 };
  const PHOTO_MAX = 200000;               // caractères de l'image encodée (environ 150 Ko) ; les règles acceptent 210 000
  const CLE = "mes-series";
  const ORDRE = ["U5", "U3", "U42", "U43", "U41"];      // comme la liste des épreuves du QCM
  const MENTION = "Question écrite par un élève, pas vérifiée par Opticonversion.";

  // ---------- Petits outils ----------
  const el = (tag, classe, texte) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texte != null) e.textContent = texte;
    return e;
  };
  const bouton = (texte, classe, action) => { const b = el("button", classe, texte); b.type = "button"; b.onclick = action; return b; };
  // La réponse de la connexion (compte.js) : l'uid, null si personne n'est connecté, undefined si elle n'a pas
  // répondu dans le délai. Sur téléphone, Firebase peut mettre plus de 6 s : avant le 4 déc. 2026, la page concluait
  // alors « pas connecté » et l'élève se reconnectait pour rien. Ici on attend l'évènement « compte-change ».
  const ceNavigateurEtaitConnecte = () => { try { return !!Coffre.lireTexte("compte-uid"); } catch (e) { return false; } };
  const attendreCompte = delai => new Promise(ok => {
    if (window.compteUid !== undefined && window.Classe) { ok(window.compteUid); return; }
    const t = setTimeout(fini, delai);
    window.addEventListener("compte-change", fini);
    function fini() { clearTimeout(t); window.removeEventListener("compte-change", fini); ok(window.Classe ? window.compteUid : undefined); }
  });
  const sansAccents = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const enonceSite = q => String(q.question || "").replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, "$1/$2");   // fractions [[a|b]] → a/b
  const nomEpreuve = code => { const e = EPREUVES.find(x => x.code === code); return e ? (e.court || e.nom) : code; };
  const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
  // « 4 questions », ou « 3 questions et 1 tracé » quand la série a des tracés (creer-trace.js)
  const compterElements = elements => { const t = elements.filter(e => e && e.trace).length, n = elements.length; return !t ? pluriel(n, "question") : (n > t ? pluriel(n - t, "question") + " et " : "") + pluriel(t, "tracé"); };
  // Séries du prof : « Analyse de la vision », et « · avant le 12 déc. » ou « · en retard » (date limite en ms)
  const nomMatiere = code => { const e = EPREUVES.find(x => x.code === code); return e ? e.nom : ""; };
  const texteLimite = (ms, retard) => !ms ? "" : retard && ms < Date.now() ? " · en retard (avant le " + dateCourte(ms) + ")" : " · à faire avant le " + dateCourte(ms);
  const dateCourte = ms => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const rang = c => (ORDRE.includes(c) ? ORDRE.indexOf(c) : ORDRE.length);
  const epreuvesTriees = () => EPREUVES.filter(e => Catalogue.ordinaires(e.code).length).sort((a, b) => rang(a.code) - rang(b.code));
  const tirer = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join("");
  const propreTexte = (t, max) => String(t == null ? "" : t).replace(/[\u0000-\u0009\u000b-\u001f]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max);
  const nettoyerTitre = t => String(t || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, TITRE_MAX);

  // Les questions du site, par « U5.12 » et par id
  const numeroDe = id => parseInt(String(id).split("-")[1], 10);
  const tableNumeros = () => { const m = new Map(); Catalogue.ordinaires().forEach(q => m.set(q.epreuve + "." + numeroDe(q.id), q)); return m; };
  const tableIds = () => new Map(Catalogue.ordinaires().map(q => [q.id, q]));

  // Une question d'élève valide (format neutre), ou null
  function questionEleve(x) {
    if (!x || typeof x !== "object") return null;
    const choix = Array.isArray(x.choix) ? x.choix.slice(0, 4).map(c => propreTexte(c, LIM.choix)) : [];
    const q = { enonce: propreTexte(x.enonce, LIM.enonce), choix, bonne: Number(x.bonne), explication: propreTexte(x.explication, LIM.explication) };
    if (typeof x.photo === "string" && /^[a-z0-9]{6}$/.test(x.photo)) q.photo = x.photo;
    if (!q.enonce || choix.length !== 4 || choix.some(c => !c) || !(q.bonne >= 0 && q.bonne <= 3)) return null;
    return q;
  }
  // Les éléments d'une série : "U5-012" (question du site), { eleve: {…} } ou { trace: {…} } (un tracé fabriqué,
  // creer-trace.js : nettoyé et contrôlé ; une page sans creer-trace.js le retire). Les inconnus sont retirés.
  const TRACES_MAX = 3;
  function propresElements(liste, ids) {
    ids = ids || tableIds();
    let nbTraces = 0;
    return (Array.isArray(liste) ? liste : []).map(e => {
      if (typeof e === "string") return ids.has(e) ? e : null;
      if (e && typeof e.site === "string") return ids.has(e.site) ? e.site : null;
      if (e && e.trace) {
        // Page sans creer-trace.js (accueil, gestion) : le tracé est gardé tel quel, pour ne pas l'effacer en réécrivant
        if (!window.CreerTrace) return typeof e.trace === "object" && nbTraces++ < TRACES_MAX ? { trace: e.trace } : null;
        const t = nbTraces < TRACES_MAX ? window.CreerTrace.propre(e.trace) : null;
        if (t) nbTraces++;
        return t ? { trace: t } : null;
      }
      const q = e && questionEleve(e.eleve);
      return q ? { eleve: q } : null;
    }).filter(Boolean).slice(0, MAX);
  }
  const aDesQuestionsEleve = elements => elements.some(e => typeof e === "object");

  // ---------- Le lien ----------
  const titreLien = t => encodeURIComponent(t).replace(/%20/g, "+");
  // serie : { id } (version 2, en ligne) ou { titre, ids } (version 1)
  function adresse(serie) {
    if (serie.id) return "serie/2/" + serie.id;
    const morceaux = [];
    (serie.ids || []).forEach(id => {
      const ep = String(id).split("-")[0], n = numeroDe(id);
      const dernier = morceaux[morceaux.length - 1];
      if (dernier && dernier.ep === ep) dernier.n.push(n); else morceaux.push({ ep, n: [n] });
    });
    const titre = nettoyerTitre(serie.titre);
    return "serie/1/" + morceaux.map(m => m.ep + "." + m.n.join(".")).join("/") + (titre ? "/t:" + titreLien(titre) : "");
  }
  function lien(serie) {
    let base = "qcm.html";
    try { base = new URL("qcm.html", location.href).href; } catch (e) {}
    return base + "#" + adresse(serie);
  }
  // Lit l'adresse (sans #). Version 1 : { v: 1, titre, ids, questions, perdues } tout de suite.
  // Version 2 : { v: 2, id, aCharger: true } (afficherReception la charge). « serie/essai » : le brouillon en cours.
  function lire(texte) {
    const parties = String(texte || "").replace(/^#/, "").split("/");
    // #devoir/CODE/id : une série envoyée par le prof à sa classe (compte.js, Classe.lireDevoir)
    if (parties[0] === "devoir") return { v: 2, devoir: { code: parties[1] || "", id: parties[2] || "" }, aCharger: true };
    if (parties[0] !== "serie") return null;
    if (parties[1] === "essai") return { v: 2, essai: true, aCharger: true };
    if (parties[1] === "essai-classe") return { v: 2, essai: true, classe: true, codeClasse: /^[A-HJ-NP-Z2-9]{6}$/.test(parties[2] || "") ? parties[2] : "", aCharger: true };
    const v = parseInt(parties[1], 10);
    if (v === 2) return { v, id: parties[2] || "", aCharger: true };
    if (v !== 1) return { v, titre: "", ids: [], questions: [], perdues: 0, inconnue: true };
    let titre = "", perdues = 0;
    const questions = [], vues = new Set(), table = tableNumeros();
    parties.slice(2).forEach(p => {
      if (p.startsWith("t:")) {
        try { titre = nettoyerTitre(decodeURIComponent(p.slice(2).replace(/\+/g, " "))); } catch (e) {}
        return;
      }
      const [ep, ...nums] = p.split(".");
      nums.forEach(n => {
        const q = table.get(ep + "." + parseInt(n, 10));
        if (!q) { perdues++; return; }
        if (vues.has(q.id) || questions.length >= MAX) return;
        vues.add(q.id);
        questions.push(q);
      });
    });
    return { v, titre, ids: questions.map(q => q.id), questions, perdues };
  }
  // Transforme des éléments en questions jouables par qcm.html. Une question d'élève devient une question QCM
  // ordinaire, marquée eleve: true (pas de progression, mention et photo par habillerQuestion, signalement de la série).
  // prof : true pour une série envoyée par un prof à sa classe (mention « écrite par ton prof », pas de signalement)
  function questionsJouables(elements, photos, serieId, prof) {
    const ids = tableIds();
    let k = 0;
    let kt = 0;
    return elements.map(e => {
      if (typeof e === "string") return ids.get(e) || null;
      if (e.trace) {
        kt++;
        return { id: "trace:" + (serieId || "essai") + ":" + kt, type: "trace", epreuve: e.trace.epreuve, theme: "Atelier des tracés",
          question: e.trace.titre, trace: e.trace, prof: !!prof, serieId: serieId || null };
      }
      const q = e.eleve;
      k++;
      return {
        id: (prof ? "prof:" : "eleve:") + (serieId || "essai") + ":" + k, epreuve: "", theme: prof ? "Question de ton prof" : "Question d'un élève",
        question: q.enonce, choix: q.choix.slice(), bonne: q.bonne,
        explication: q.explication || (prof ? "Pas d'explication : demande-la à ton prof." : "Pas d'explication : demande-la à la personne qui a écrit la question."),
        eleve: true, prof: !!prof, serieId: serieId || null, photoEleve: q.photo && photos && photos[q.photo] ? photos[q.photo] : null
      };
    }).filter(Boolean);
  }

  // ---------- Partager (feuille de partage du téléphone, sinon copier) ----------
  // etat : un élément qui dit ce qui s'est passé. Renvoie true si c'est parti (ou copié).
  async function partager(texte, url, etat, quoiCopie) {
    if (navigator.share) {
      try { await navigator.share({ title: "Opticonversion", text: texte, url }); return true; }
      catch (e) { if (e && e.name === "AbortError") return false; }
    }
    try {
      await navigator.clipboard.writeText(texte + " " + url);
      if (etat) etat.textContent = quoiCopie || "Message copié : colle-le dans ta conversation.";
      return true;
    } catch (e) {
      if (etat) etat.textContent = "Copie ce message : " + texte + " " + url;
      return false;
    }
  }

  // Une série déjà envoyée à la classe (compte.js, Classe.lireDevoir), sous la forme d'un brouillon pour l'écran de
  // création (modification, 4 déc. 2026). Une question du site retirée depuis n'y est plus.
  function brouillonDe(x) {
    const brut = (x.contenu && Array.isArray(x.contenu.elements) ? x.contenu.elements : []).map(e => (e && e.site ? e.site : e));
    const elements = propresElements(brut, tableIds());
    const photos = {};
    elements.forEach(e => { const p = e.eleve && e.eleve.photo; if (p && x.photos && typeof x.photos[p] === "string") photos[p] = x.photos[p]; });
    const r = { titre: nettoyerTitre(x.titre), elements, photos, id: null, limite: "" };
    if (x.limite) { const j = new Date(x.limite); r.limite = j.getFullYear() + "-" + String(j.getMonth() + 1).padStart(2, "0") + "-" + String(j.getDate()).padStart(2, "0"); }
    return r;
  }

  // ---------- Mes séries (ce navigateur) ----------
  let brouillonEnMemoire = null, classeEnMemoire = null;   // les photos des brouillons, si le navigateur n'a pas la place de les garder
  function lireMesSeries() {
    let d = null;
    try { d = JSON.parse(Coffre.lireTexte(CLE) || "null"); } catch (e) {}
    const ids = tableIds();
    // brouillon : la série pour un pote ; brouillonClasse : celle qu'un prof prépare pour sa classe (prof.html)
    const lireBrouillon = (b, enMemoire) => {
      b = b || {};
      const elements = propresElements(Array.isArray(b.elements) ? b.elements : b.ids, ids);   // b.ids : brouillon de la version 1
      const photos = {};
      elements.forEach(e => { const p = e.eleve && e.eleve.photo; if (p && b.photos && typeof b.photos[p] === "string") photos[p] = b.photos[p]; });
      const r = { titre: nettoyerTitre(b.titre), elements, photos, id: typeof b.id === "string" && /^[a-z0-9]{8}$/.test(b.id) ? b.id : null };
      if (enMemoire && enMemoire.elements.length === elements.length) Object.assign(r.photos, enMemoire.photos);
      if (typeof b.limite === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.limite)) r.limite = b.limite;
      if (typeof b.biblio === "string" && /^[a-z0-9]{8}$/.test(b.biblio)) r.biblio = b.biblio;     // sa place dans « Mes séries »
      r.aJour = b.aJour === true;                                    // déjà gardée telle quelle dans « Mes séries »
      return r;
    };
    const brouillon = lireBrouillon(d && d.brouillon, brouillonEnMemoire);
    const brouillonClasse = lireBrouillon(d && d.brouillonClasse, classeEnMemoire);
    const liste = (d && Array.isArray(d.liste) ? d.liste : []).map(s => {
      const le = s && typeof s.le === "string" ? s.le : "";
      if (s && typeof s.id === "string" && /^[a-z0-9]{8}$/.test(s.id)) return { titre: nettoyerTitre(s.titre), id: s.id, nb: Number(s.nb) || 0, le };
      const sIds = (s && Array.isArray(s.ids) ? s.ids : []).filter(id => ids.has(id)).slice(0, MAX);
      return sIds.length ? { titre: nettoyerTitre(s && s.titre), ids: sIds, le } : null;
    }).filter(Boolean).slice(0, GARDEES);
    // importe : { pote: true, classe: true } quand les séries d'avant « Mes séries » y ont été rangées (une fois par navigateur)
    const importe = d && d.importe && typeof d.importe === "object" ? { pote: d.importe.pote === true, classe: d.importe.classe === true } : {};
    return { brouillon, brouillonClasse, liste, importe };
  }
  function ecrireMesSeries(d) {
    brouillonEnMemoire = d.brouillon;
    classeEnMemoire = d.brouillonClasse;
    const texte = JSON.stringify(d);
    Coffre.ecrireTexte(CLE, texte);
    // Plus de place (photos) : on garde au moins le texte ; les photos restent dans cet onglet
    if (Coffre.lireTexte(CLE) !== texte) Coffre.ecrireTexte(CLE, JSON.stringify(Object.assign({}, d, { brouillon: Object.assign({}, d.brouillon, { photos: {} }),
      brouillonClasse: Object.assign({}, d.brouillonClasse, { photos: {} }) })));
  }
  function garderEnvoyee(entree) {
    const d = lireMesSeries();
    const meme = s => (entree.id ? s.id === entree.id : !s.id && s.titre === entree.titre && (s.ids || []).join() === entree.ids.join());
    d.liste = [Object.assign({ le: new Date().toISOString().slice(0, 10) }, entree)].concat(d.liste.filter(s => !meme(s))).slice(0, GARDEES);
    ecrireMesSeries(d);
  }
  function oublierEnvoyee(id) {
    const d = lireMesSeries();
    d.liste = d.liste.filter(s => s.id !== id);
    if (d.brouillon.id === id) d.brouillon.id = null;
    ecrireMesSeries(d);
  }

  // ---------- Photo : réduite dans le navigateur (JPEG, environ 150 Ko) ----------
  function reduirePhoto(fichier) {
    return new Promise((ok, non) => {
      if (!fichier || !/^image\//.test(fichier.type)) { non(new Error("pas-image")); return; }
      const url = URL.createObjectURL(fichier);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let cote = 1200, qualite = 0.82, data = "";
        for (let essai = 0; essai < 12; essai++) {
          const r = Math.min(1, cote / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.naturalWidth * r));
          c.height = Math.max(1, Math.round(img.naturalHeight * r));
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff";                    // un PNG transparent ne devient pas noir
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          data = c.toDataURL("image/jpeg", qualite);
          if (data.length <= PHOTO_MAX) { ok(data); return; }
          if (qualite > 0.55) qualite -= 0.1; else cote = Math.round(cote * 0.8);
        }
        non(new Error("trop-lourde"));
      };
      img.onerror = () => { URL.revokeObjectURL(url); non(new Error("illisible")); };
      img.src = url;
    });
  }

  // ---------- Écran « Créer une série » ----------
  // conteneur : un élément vide (qcm.html, #ecran-serie). La série en cours d'écriture est gardée (brouillon).
  // options.classe = { code, nom } : un prof prépare une série pour sa classe (qcm.html#creer/classe/CODE, depuis
  // prof.html) ; elle part dans la classe (compte.js, Prof.envoyerSerie) au lieu d'un lien. options.ajouter : des
  // questions du site à mettre dans la série (les plus ratées de la classe). Textes au « vous » pour le prof.
  // options.modifier = { devoir, nbNotes } (avec options.classe) : le prof modifie une série déjà envoyée
  // (qcm.html#modifier/classe/CODE/id, 4 déc. 2026) ; l'écran part de la série en ligne, sans toucher au brouillon.
  function afficherCreation(conteneur, options) {
    const classe = options && options.classe ? options.classe : null;
    let attenteBiblio = 0, enCoursBiblio = null, jetonBiblio = 0, biblioPlein = false;
    const MOTS_BIBLIO = {
      ok: classe ? "Gardée dans « Mes séries »." : "Gardée dans « Mes séries ».",
      plein: classe ? "« Mes séries » est plein (50 séries) : supprimez-en une pour garder celle-ci." : "« Mes séries » est plein (50 séries) : supprimes-en une pour garder celle-ci.",
      rate: classe ? "Pas encore gardée dans « Mes séries » : pas de connexion pour l'instant." : "Pas encore gardée dans « Mes séries » : pas de connexion pour l'instant."
    };
    const modif = classe && options.modifier ? options.modifier : null;
    const CHAMP = classe ? "brouillonClasse" : "brouillon";
    const tv = (tu, vous) => (classe ? vous : tu);
    const d = lireMesSeries(), b0 = modif ? brouillonDe(modif.devoir) : d[CHAMP];
    // En modification : la série telle qu'elle est en ligne, mise au même format que ce qui sera enregistré
    // (sert à savoir si les questions ont changé, compte.js, Prof.modifierSerie)
    const avant = modif ? JSON.parse(JSON.stringify({ v: 2, elements: b0.elements.map(e => (typeof e === "string" ? { site: e } : e)) })) : null;
    const etat = { titre: b0.titre, elements: b0.elements.slice(), photos: Object.assign({}, b0.photos),
      id: classe ? null : b0.id, limite: b0.limite || "", biblio: modif ? null : b0.biblio || null, aJour: !!b0.aJour,
      epreuve: null, theme: "", cherche: "", montrees: PAR_PAGE };
    const table = tableIds();
    (!modif && options && options.ajouter || []).forEach(id => { if (table.has(id) && !etat.elements.includes(id) && etat.elements.length < MAX) etat.elements.push(id); });
    const derniere = etat.elements.slice().reverse().find(e => typeof e === "string");
    etat.epreuve = derniere ? table.get(derniere).epreuve : epreuvesTriees()[0].code;
    const photosUtiles = () => { const p = {}; etat.elements.forEach(e => { const x = e.eleve && e.eleve.photo; if (x && etat.photos[x]) p[x] = etat.photos[x]; }); return p; };
    // Dans ce navigateur (brouillon), puis dans « Mes séries » sur le compte, un instant après le dernier changement
    const ecrireLocal = () => { if (modif) return; const m = lireMesSeries(); m[CHAMP] = { titre: etat.titre, elements: etat.elements, photos: photosUtiles(), id: etat.id, limite: etat.limite, biblio: etat.biblio, aJour: etat.aJour }; ecrireMesSeries(m); };
    const sauver = () => { if (modif) return; etat.aJour = false; ecrireLocal(); planifierBiblio(); };
    const ids = () => etat.elements.filter(e => typeof e === "string");
    if (options && options.ajouter && options.ajouter.length) sauver();

    conteneur.innerHTML = "";
    conteneur.className = "creer-serie";
    if (!modif) conteneur.appendChild(ongletsSeries(classe, "creer"));
    // Ordinateur : deux colonnes. À gauche on pioche (écrire ses questions, questions du site) ; à droite la série
    // (titre, date, ordre, Essayer, Envoyer), qui reste à l'écran. Téléphone : la série passe en haut, repliée, et la
    // barre « n questions, Voir, Envoyer » reste collée en bas. Un seul jeu d'éléments, rangé par style.css
    // (.creer-colonnes), qui ne dépend pas de leur ordre dans la page. Cet ordre suit l'écran, pour la tabulation et
    // les lecteurs d'écran : sur ordinateur la pioche puis la série ; plus étroit la série d'abord (elle est en haut).
    const colonnes = el("div", "creer-colonnes");
    const pioche = el("div", "creer-pioche");
    const panneau = el("aside", "creer-panneau replie");
    panneau.setAttribute("aria-label", tv("Ta série", "La série"));
    colonnes.appendChild(pioche);
    const large = matchMedia("(min-width: 960px)");
    const placer = () => { if (large.matches) colonnes.appendChild(panneau); else colonnes.insertBefore(panneau, pioche); };
    placer();
    const ranger = () => {
      if (!colonnes.isConnected) { large.removeEventListener("change", ranger); return; }      // l'écran a été refait depuis
      const actif = document.activeElement;
      placer();
      if (actif && actif !== document.activeElement && panneau.contains(actif)) actif.focus({ preventScroll: true });      // déplacé avec la série, il avait perdu la main
    };
    large.addEventListener("change", ranger);
    conteneur.appendChild(colonnes);
    const defiler = cible => cible.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

    // Modification d'une série que des élèves ont déjà faite (choix A de David) : ce qui arrive à leurs notes
    if (modif && modif.nbNotes > 0) pioche.appendChild(el("p", "creer-aide creer-avertissement", (modif.nbNotes > 1 ? modif.nbNotes + " élèves l'ont" : "Un élève l'a")
      + " déjà faite : " + (modif.nbNotes > 1 ? "ils gardent leur note" : "il garde sa note") + ", marquée « faite avant la modification ». Si vous changez les questions, "
      + (modif.nbNotes > 1 ? "leurs réponses" : "ses réponses") + " question par question ne seront plus affichées, et les questions les plus ratées repartent de zéro."));
    pioche.appendChild(el("p", "creer-aide", tv("De " + MIN + " à " + MAX + " questions, dans l'ordre où ton pote les fera. Tu peux mélanger les épreuves.",
      "De " + MIN + " à " + MAX + " questions, dans l'ordre où vos élèves les feront. Vous pouvez mélanger les épreuves.")));

    // ----- La série : son compte, puis (repliés sur téléphone) son titre, sa date et ses questions dans l'ordre -----
    const tete = el("div", "creer-panneau-tete");
    tete.appendChild(el("h2", "creer-sous-titre", tv("Ta série", "La série")));
    const nb = el("p", "creer-nb");
    nb.setAttribute("aria-live", "polite");
    const corps = el("div", "creer-panneau-corps");
    corps.id = "creer-panneau-corps";
    const bascule = bouton("", "creer-bascule", () => deplier(panneau.classList.contains("replie")));
    bascule.setAttribute("aria-controls", corps.id);
    function deplier(oui) {
      panneau.classList.toggle("replie", !oui);
      bascule.setAttribute("aria-expanded", String(oui));
      bascule.textContent = oui ? "Replier" : classe ? "Titre, date et ordre" : "Titre et ordre";
    }
    deplier(false);
    tete.append(nb, bascule);

    // Titre
    const blocTitre = el("p", "creer-titre");
    const lab = el("label", null, "Titre de la série ");
    lab.htmlFor = "serie-titre";
    lab.appendChild(el("small", "doux", "(facultatif)"));
    const champTitre = el("input");
    Object.assign(champTitre, { id: "serie-titre", type: "text", maxLength: TITRE_MAX, placeholder: "Révisions du jeudi", autocomplete: "off", value: etat.titre });
    champTitre.oninput = () => { etat.titre = nettoyerTitre(champTitre.value); sauver(); majSerie(); };
    blocTitre.append(lab, champTitre);
    corps.appendChild(blocTitre);

    // Date limite (série pour la classe) : facultative ; après, la série reste faisable, marquée « en retard »
    if (classe) {
      const blocLimite = el("p", "creer-titre creer-limite");
      const labL = el("label", null, "À faire avant le ");
      labL.htmlFor = "serie-limite";
      labL.appendChild(el("small", "doux", "(facultatif)"));
      const champL = el("input");
      Object.assign(champL, { id: "serie-limite", type: "date", value: etat.limite, min: new Date().toISOString().slice(0, 10) });
      champL.onchange = () => { etat.limite = /^\d{4}-\d{2}-\d{2}$/.test(champL.value) ? champL.value : ""; sauver(); };
      blocLimite.append(labL, champL);
      corps.appendChild(blocLimite);
    }

    // Les questions dans l'ordre, puis Essayer et « Tout retirer »
    const vide = el("p", "creer-vide doux", tv("Aucune question pour l'instant. Celles que tu coches se rangent ici, dans l'ordre.",
      "Aucune question pour l'instant. Celles que vous cochez se rangent ici, dans l'ordre."));
    const ordre = el("ol", "creer-ordre");
    const essayer = el("a", "bouton secondaire", "Essayer");
    const vider = bouton("Tout retirer", "lien-correction", () => {
      const avait = etat.biblio && etat.aJour;
      etat.elements = []; etat.titre = ""; etat.photos = {}; etat.id = null; etat.limite = ""; etat.biblio = null; champTitre.value = "";
      jetonBiblio++;
      const champL = conteneur.querySelector("#serie-limite");
      if (champL) champL.value = "";
      sauver(); afficherListe(); majSerie(); champTitre.focus();
      etatBiblio.textContent = avait ? tv("La série d'avant reste dans « Mes séries ».", "La série d'avant reste dans « Mes séries ».") : "";
    });
    vider.setAttribute("aria-label", "Tout retirer, pour une nouvelle série");
    vider.hidden = !!modif;            // en modification : rien à vider, la série reste en ligne
    const liens = el("p", "creer-panneau-liens");
    liens.append(essayer, vider);
    const etatBiblio = el("p", "creer-biblio doux");          // « Gardée dans Mes séries. »
    etatBiblio.setAttribute("aria-live", "polite");
    corps.append(vide, ordre, liens, etatBiblio);

    // La barre : sur téléphone « n questions, Voir, Envoyer », collée en bas ; sur ordinateur, Envoyer au pied de la série
    const barre = el("div", "creer-barre");
    const nbBarre = el("p", "creer-barre-nb");
    const voir = bouton("Voir", "lien-correction creer-voir", () => { deplier(true); defiler(tete); bascule.focus({ preventScroll: true }); });
    voir.setAttribute("aria-label", tv("Voir ta série", "Voir la série"));
    const envoyer = el("button", "bouton");
    envoyer.innerHTML = modif ? 'Enregistrer<span class="creer-mot-long"> les modifications</span>'
      : classe ? 'Envoyer<span class="creer-mot-long"> à la classe</span>' : 'Envoyer<span class="creer-mot-long"> à un pote</span>';
    envoyer.type = "button";
    const manque = el("p", "creer-barre-manque");          // téléphone : pourquoi « Envoyer » est grisé (sur ordinateur, la tête de la série le dit)
    const etatEnvoi = el("p", "creer-etat doux");
    etatEnvoi.setAttribute("role", "status");
    barre.append(nbBarre, voir, envoyer, manque, etatEnvoi);
    panneau.append(tete, corps, barre);

    // ----- Écrire ses questions (compte obligatoire) -----
    const blocEcrire = el("section", "creer-ecrire");
    pioche.appendChild(blocEcrire);

    // ----- Tracés de l'Atelier (« Créer un tracé », creer-trace.js ; décision de David du 4 déc. 2026) -----
    const blocTraces = el("section", "creer-traces");
    if (window.CreerTrace) pioche.appendChild(blocTraces);
    function afficherTraces() {
      blocTraces.innerHTML = "";
      blocTraces.appendChild(el("h2", "creer-sous-titre", "Tracés de l'Atelier"));
      blocTraces.appendChild(el("p", "doux", tv("Un tracé sur la feuille quadrillée, au milieu des questions : tu poses les lentilles et les diaphragmes, tu choisis les étapes, le site calcule les réponses.",
        "Un tracé sur la feuille quadrillée, au milieu des questions : vous posez les lentilles et les diaphragmes, vous choisissez les étapes, le site calcule les réponses. Vous voyez les étoiles de chaque élève.")));
      if (!classe && !window.compteUid) {
        const p = el("p", "doux", "Pour créer un tracé, il faut un compte. Ton pote, lui, n'en a pas besoin. ");
        const a = el("a", null, "Créer mon compte ou me connecter");
        a.href = "compte.html";
        p.appendChild(a);
        blocTraces.appendChild(p);
        return;
      }
      const nbT = etat.elements.filter(e => e.trace).length, plein = etat.elements.length >= MAX || nbT >= TRACES_MAX;
      const portes = el("div", "creer-portes");
      const porte = (titre, texte, depart) => {
        const b = bouton("", "creer-porte", () => ouvrirEditeurTrace(null, depart));
        b.append(window.CreerTrace.vignette(depart === "vide" ? null : { systeme: true }), el("b", null, titre), el("small", "doux", texte));
        b.disabled = plein;
        portes.appendChild(b);
      };
      porte("Partir d'un niveau", "Un niveau OGP ou ETSO de l'Atelier, puis on change ses chiffres", "niveau");
      porte("Feuille vide", "On pose soi-même l'objet, les lentilles, les diaphragmes", "vide");
      blocTraces.appendChild(portes);
      if (window.CreerTrace.enCours()) blocTraces.appendChild(bouton("Reprendre le tracé commencé", "lien-correction", () => ouvrirEditeurTrace(null, "reprendre")));
      if (nbT >= TRACES_MAX) blocTraces.appendChild(el("p", "doux", "3 tracés au plus dans une série."));
    }
    // L'éditeur prend la place des deux colonnes ; « Revenir aux questions » les remet (le tracé commencé reste en mémoire)
    function ouvrirEditeurTrace(index, depart) {
      const hote = el("div", "creer-trace-hote");
      const onglets = conteneur.querySelector(".series-onglets");
      colonnes.hidden = true;
      if (onglets) onglets.hidden = true;
      conteneur.appendChild(hote);
      const fermer = () => {
        hote.remove();
        colonnes.hidden = false;
        if (onglets) onglets.hidden = false;
        afficherTraces();
        defiler(index !== null ? ordre : blocTraces);
      };
      window.CreerTrace.ouvrirEditeur(hote, {
        classe: !!classe, depart: index !== null ? etat.elements[index].trace : depart, modifier: index !== null,
        place: index !== null ? index + 1 : etat.elements.length + 1, nbAvant: etat.elements.length,
        surAjout: N => {
          if (index !== null) etat.elements[index] = { trace: N }; else etat.elements.push({ trace: N });
          etatEnvoi.textContent = index !== null ? "Tracé modifié." : tv("Tracé ajouté à ta série.", "Tracé ajouté à la série.");
          sauver(); fermer(); afficherListe(); majSerie();
        },
        surFermer: fermer
      });
      window.scrollTo(0, 0);
    }

    // ----- Choisir des questions du site -----
    pioche.appendChild(el("h2", "creer-sous-titre", "Questions du site"));
    const choixEp = el("fieldset", "choix-pastilles creer-epreuves");
    choixEp.appendChild(el("legend", null, "Épreuve"));
    epreuvesTriees().forEach(e => {
      const l = el("label");
      const r = el("input");
      r.type = "radio"; r.name = "serie-epreuve"; r.value = e.code; r.checked = e.code === etat.epreuve;
      r.onchange = () => { etat.epreuve = e.code; etat.theme = ""; etat.montrees = PAR_PAGE; remplirThemes(); afficherListe(); };
      const m = typeof MATIERES_SEANCE !== "undefined" && MATIERES_SEANCE.find(x => x[0] === e.code), s = el("span", null, m ? m[1] : e.code);   // « Vision », comme partout
      s.title = e.nom;
      l.append(r, s);
      choixEp.appendChild(l);
    });
    pioche.appendChild(choixEp);

    const filtres = el("div", "creer-filtres");
    const pTheme = el("p");
    const labTheme = el("label", null, "Thème");
    labTheme.htmlFor = "serie-theme";
    const selTheme = el("select");
    selTheme.id = "serie-theme";
    selTheme.onchange = () => { etat.theme = selTheme.value; etat.montrees = PAR_PAGE; afficherListe(); };
    pTheme.append(labTheme, selTheme);
    const pCherche = el("p");
    const labCherche = el("label", null, "Chercher");
    labCherche.htmlFor = "serie-cherche";
    const champCherche = el("input");
    Object.assign(champCherche, { id: "serie-cherche", type: "search", placeholder: "Un mot : Prentice, TVA…", autocomplete: "off" });
    champCherche.oninput = () => { etat.cherche = champCherche.value; etat.montrees = PAR_PAGE; afficherListe(); };
    pCherche.append(labCherche, champCherche);
    filtres.append(pTheme, pCherche);
    pioche.appendChild(filtres);

    const compteListe = el("p", "creer-compte doux");
    // Redit aux lecteurs d'écran une fois la frappe finie (pas à chaque lettre tapée dans « Chercher »), jamais à l'arrivée
    const annonceListe = el("p", "visuellement-cache");
    annonceListe.setAttribute("role", "status");
    let attenteAnnonce = 0, dejaComptee = false;
    const liste = el("ul", "creer-liste");
    const plus = bouton("", "bouton secondaire creer-plus", () => { etat.montrees += PAR_PAGE; afficherListe(); });
    pioche.append(compteListe, annonceListe, liste, plus);

    const MESSAGES = {
      compte: "Pour envoyer une série avec tes propres questions, connecte-toi d'abord (profil, en haut).",
      reseau: "Pas de connexion pour l'instant : réessaie dans un moment.",
      "trop-de-series": "Tu as déjà 20 séries en ligne : supprimes-en une dans « Tes séries envoyées ».",
      "trop-long": "La série est trop longue : raccourcis quelques questions.",
      introuvable: "Cette série n'existe plus en ligne : elle sera envoyée comme une nouvelle série."
    };
    if (classe) Object.assign(MESSAGES, {
      compte: "Connectez-vous d'abord avec votre compte prof.",
      reseau: "Pas de connexion pour l'instant : réessayez dans un moment.",
      "trop-de-series": "Cette classe a déjà 50 séries : supprimez-en une dans l'espace prof.",
      "trop-long": "La série est trop longue : raccourcissez quelques questions.",
      "permission-denied": "Vous n'êtes plus prof de cette classe."
    });
    // Série pour la classe : elle part dans la classe, puis l'écran dit où la retrouver
    async function envoyerClasse() {
      envoyer.disabled = true;
      etatEnvoi.textContent = "Envoi de la série…";
      try {
        if (!window.Prof || !window.compteUid) throw Object.assign(new Error("compte"), { code: window.Prof ? "compte" : "reseau" });
        const contenu = { v: 2, elements: etat.elements.map(e => (typeof e === "string" ? { site: e } : e)) };
        const limite = etat.limite ? new Date(etat.limite + "T23:59:59").getTime() : null;
        if (modif) {
          const change = await window.Prof.modifierSerie(classe.code, modif.devoir.id, { titre: etat.titre, contenu, photos: photosUtiles(), limite, avant, enLigne: modif.devoir.contenu });
          serieModifiee(change);
          return;
        }
        const idDevoir = await window.Prof.envoyerSerie(classe.code, { titre: etat.titre, contenu, photos: photosUtiles(), limite });
        // Rangée dans « Mes séries », avec cet envoi (un raté ici n'empêche pas l'envoi, déjà fait)
        try {
          const idB = await enregistrerBiblio(true);
          if (idB) await window.MesSeries.noterEnvoi(idB, { c: classe.code, n: String(classe.nom || "").slice(0, 40), d: idDevoir });
        } catch (e) { console.error(e); }
      } catch (e) {
        console.error(e);
        etatEnvoi.textContent = MESSAGES[e && e.code] || "L'envoi n'a pas marché. Réessayez dans un moment.";
        envoyer.disabled = false;
        return;
      }
      const titreEnvoye = etat.titre, n = compterElements(etat.elements), gardee = !!etat.biblio;
      etat.elements = []; etat.titre = ""; etat.photos = {}; etat.limite = ""; etat.biblio = null; etat.aJour = true;
      jetonBiblio++;
      ecrireLocal();
      conteneur.innerHTML = "";
      const carte = el("div", "carte recue-carte");
      const fait = el("p", null, "Série envoyée à « " + (classe.nom || "votre classe") + " » : " + (titreEnvoye ? "« " + titreEnvoye + " », " : "") + n + ".");
      fait.id = "serie-envoyee";
      carte.appendChild(fait);
      carte.appendChild(el("p", "doux", "Vos élèves la trouvent en haut du QCM et sur la page de leur classe. Dans votre espace prof, vous voyez en direct à quelle question en est chacun, puis sa note et ses réponses (premier essai)."
        + (gardee ? " Elle est aussi gardée dans « Mes séries », pour l'envoyer à une autre classe ou l'an prochain." : "")));
      const retour = el("a", "bouton", "Voir les résultats");
      retour.href = "prof.html#" + classe.code + "/series";
      const autre = bouton("Créer une autre série", "bouton secondaire", () => afficherCreation(conteneur, { classe }));
      const actions = el("p", "creer-form-actions");
      actions.append(retour, autre);
      if (gardee) { const mes = el("a", "bouton secondaire", "Mes séries"); mes.href = "#mes-series/classe/" + classe.code; actions.appendChild(mes); }
      carte.appendChild(actions);
      conteneur.appendChild(carte);
      // Le bouton « Envoyer » vient de disparaître avec l'écran : la carte prend la main (clavier) et sa première phrase est lue
      carte.setAttribute("role", "group");
      carte.setAttribute("aria-labelledby", fait.id);
      carte.tabIndex = -1;
      carte.focus({ preventScroll: true });
      defiler(carte);
    }
    // Après « Enregistrer les modifications » : ce qui a changé, et le retour à l'espace prof
    function serieModifiee(change) {
      conteneur.innerHTML = "";
      const carte = el("div", "carte recue-carte");
      const fait = el("p", null, "Série modifiée : " + (etat.titre ? "« " + etat.titre + " », " : "") + compterElements(etat.elements) + ".");
      fait.id = "serie-envoyee";
      carte.appendChild(fait);
      const n = modif.nbNotes;
      carte.appendChild(el("p", "doux", !change ? "Les questions n'ont pas changé : seuls le titre et la date sont mis à jour."
        : n ? (n > 1 ? "Les " + n + " élèves qui l'avaient déjà faite gardent leur note" : "L'élève qui l'avait déjà faite garde sa note") + ", marquée « faite avant la modification ». Les autres font la nouvelle version."
        : "Vos élèves font la nouvelle version."));
      const retour = el("a", "bouton", "Revenir à l'espace prof");
      retour.href = "prof.html#" + classe.code + "/series";
      const actions = el("p", "creer-form-actions");
      actions.append(retour);
      carte.appendChild(actions);
      conteneur.appendChild(carte);
      carte.setAttribute("role", "group");
      carte.setAttribute("aria-labelledby", fait.id);
      carte.tabIndex = -1;
      carte.focus({ preventScroll: true });
      defiler(carte);
    }
    envoyer.onclick = async () => {
      if (etat.elements.length < MIN) return;
      etatEnvoi.textContent = "";
      if (classe) { await envoyerClasse(); return; }
      let entree;
      if (aDesQuestionsEleve(etat.elements)) {
        envoyer.disabled = true;
        etatEnvoi.textContent = "Enregistrement de ta série…";
        try {
          if (!window.SeriesEnLigne) throw Object.assign(new Error("reseau"), { code: "reseau" });
          const contenu = { v: 2, elements: etat.elements.map(e => (typeof e === "string" ? { site: e } : e)) };
          let id;
          try { id = await window.SeriesEnLigne.enregistrer({ id: etat.id, titre: etat.titre, contenu, photos: etat.photos }); }
          catch (e) {
            if (!(e && e.code === "introuvable")) throw e;
            id = await window.SeriesEnLigne.enregistrer({ id: null, titre: etat.titre, contenu, photos: etat.photos });
          }
          etat.id = id;
          sauver();
          entree = { titre: etat.titre, id, nb: etat.elements.length };
          etatEnvoi.textContent = "";
        } catch (e) {
          console.error(e);
          etatEnvoi.textContent = MESSAGES[e && e.code] || "L'enregistrement n'a pas marché. Réessaie dans un moment.";
          envoyer.disabled = false;
          return;
        }
        envoyer.disabled = false;
      } else {
        entree = { titre: etat.titre, ids: ids() };
      }
      const texte = (entree.titre ? "« " + entree.titre + " » : " : "") + "ma série de " + etat.elements.length + " questions. Fais-la et renvoie-moi ton score.";
      const parti = await partager(texte, lien(entree), etatEnvoi, "Lien copié : colle-le dans WhatsApp, Insta ou un SMS.");
      if (parti || entree.id) {          // une série en ligne est enregistrée même si le partage a été fermé
        garderEnvoyee(entree);
        if (parti) window.compter?.("serie-creee", "Série créée et envoyée à un pote");
        try {
          const idB = await enregistrerBiblio(true);
          if (idB) await window.MesSeries.noterEnvoi(idB, {}, entree.id || null);
        } catch (e) { console.error(e); }
      }
    };


    // ----- Le formulaire d'une question d'élève -----
    // index : position dans etat.elements pour modifier, null pour en ajouter une
    function afficherEcrire() {
      blocEcrire.innerHTML = "";
      blocEcrire.appendChild(el("h2", "creer-sous-titre", tv("Tes questions", "Vos questions")));
      if (classe) {
        blocEcrire.appendChild(el("p", "doux", "Énoncé, 4 choix, la bonne réponse, et une photo si vous voulez. Vos élèves verront «\u00a0Question écrite par ton prof\u00a0»."));
        const ouvrirP = bouton("Écrire une question", "bouton secondaire", () => ouvrirFormulaire(null));
        ouvrirP.disabled = etat.elements.length >= MAX;
        blocEcrire.appendChild(ouvrirP);
        return;
      }
      if (!window.compteUid) {
        const p = el("p", "doux", "Pour écrire tes propres questions, il faut un compte. Ton pote, lui, n'en a pas besoin. ");
        const a = el("a", null, "Créer mon compte ou me connecter");
        a.href = "compte.html";
        p.appendChild(a);
        blocEcrire.appendChild(p);
        return;
      }
      blocEcrire.appendChild(el("p", "doux", "Énoncé, 4 choix, la bonne réponse, et une photo si tu veux. Une série avec tes questions est gardée en ligne 6 mois."));
      const ouvrir = bouton("Écrire une question", "bouton secondaire", () => ouvrirFormulaire(null));
      ouvrir.disabled = etat.elements.length >= MAX;
      blocEcrire.appendChild(ouvrir);
    }
    function ouvrirFormulaire(index) {
      const ancien = index != null && etat.elements[index] && etat.elements[index].eleve;
      const f = el("form", "creer-formulaire carte");
      f.noValidate = true;
      f.appendChild(el("h3", null, ancien ? tv("Modifier ta question", "Modifier votre question") : tv("Ta question", "Votre question")));
      const champ = (tag, id, texte, max, valeur) => {
        const p = el("p", "creer-champ");
        const l = el("label", null, texte);
        l.htmlFor = id;
        const c = el(tag);
        c.id = id; c.maxLength = max; c.value = valeur || "";
        if (tag === "textarea") c.rows = 3; else c.type = "text";
        c.autocomplete = "off";
        p.append(l, c);
        return { p, c };
      };
      // Il ressemble à la question vue par l'élève : l'énoncé en grand, puis quatre choix avec leur lettre.
      // On touche la lettre de la bonne réponse : la ligne passe au vert, comme dans la correction.
      const en = champ("textarea", "eleve-enonce", "Énoncé", LIM.enonce, ancien && ancien.enonce);
      en.p.classList.add("creer-champ-enonce");
      en.c.rows = 2;
      en.c.placeholder = tv("Écris ta question ici", "Écrivez votre question ici");
      f.appendChild(en.p);
      const groupe = el("fieldset", "creer-choix");
      groupe.appendChild(el("legend", null, "Les 4 choix"));
      const champsChoix = [], radios = [];
      const bonneDite = el("p", "creer-bonne");
      bonneDite.setAttribute("aria-live", "polite");
      const direBonne = () => {
        const i = radios.findIndex(r => r.checked);
        bonneDite.textContent = i < 0 ? tv("Touche la lettre de la bonne réponse.", "Touchez la lettre de la bonne réponse.") : "Bonne réponse : " + "ABCD"[i] + ".";
        bonneDite.classList.toggle("choisie", i >= 0);
      };
      for (let i = 0; i < 4; i++) {
        const ligne = el("div", "creer-choix-ligne");
        const lettre = el("label", "creer-lettre");
        const r = el("input");
        r.type = "radio"; r.name = "eleve-bonne"; r.value = String(i); r.id = "eleve-bonne-" + i;
        r.checked = ancien ? ancien.bonne === i : false;
        r.setAttribute("aria-label", "Bonne réponse : choix " + "ABCD"[i]);
        r.onchange = direBonne;
        const rond = el("span", "creer-lettre-rond");
        rond.dataset.lettre = "ABCD"[i];
        rond.setAttribute("aria-hidden", "true");
        lettre.append(r, rond);
        const c = el("input");
        c.type = "text"; c.maxLength = LIM.choix; c.id = "eleve-choix-" + i; c.autocomplete = "off";
        c.value = ancien ? ancien.choix[i] : "";
        c.setAttribute("aria-label", "Choix " + "ABCD"[i]);
        c.placeholder = "Choix " + "ABCD"[i];
        ligne.append(lettre, c);
        groupe.appendChild(ligne);
        champsChoix.push(c); radios.push(r);
      }
      groupe.appendChild(bonneDite);
      direBonne();
      f.appendChild(groupe);
      const ex = champ("textarea", "eleve-explication", "Explication (facultatif)", LIM.explication, ancien && ancien.explication);
      f.appendChild(ex.p);

      // Photo
      let photoId = ancien && ancien.photo && etat.photos[ancien.photo] ? ancien.photo : null;
      let photoData = photoId ? etat.photos[photoId] : null;
      const blocPhoto = el("div", "creer-photo");
      const labPhoto = el("label", "bouton secondaire creer-photo-bouton");
      labPhoto.htmlFor = "eleve-photo";
      labPhoto.innerHTML = '<span class="ico i-photo" aria-hidden="true"></span><span class="txt"></span>';
      const fichier = el("input");
      fichier.type = "file"; fichier.id = "eleve-photo"; fichier.accept = "image/*"; fichier.className = "visuellement-cache";
      const apercu = el("img", "creer-photo-apercu");
      apercu.alt = "Photo de la question";
      const retirer = bouton("Retirer la photo", "lien-correction", () => { photoId = null; photoData = null; majPhoto(); });
      const avertissement = el("p", "creer-avertissement", "Pas de photo de personnes ni de document perso.");
      const etatPhoto = el("p", "doux creer-etat-photo");
      etatPhoto.setAttribute("role", "status");
      const majPhoto = () => {
        labPhoto.querySelector(".txt").textContent = photoData ? "Changer la photo" : "Ajouter une photo";
        apercu.hidden = !photoData;
        if (photoData) apercu.src = photoData; else apercu.removeAttribute("src");
        retirer.hidden = !photoData;
      };
      fichier.onchange = async () => {
        const fi = fichier.files && fichier.files[0];
        fichier.value = "";
        if (!fi) return;
        etatPhoto.textContent = "Réduction de la photo…";
        try {
          photoData = await reduirePhoto(fi);
          photoId = tirer(6);
          etatPhoto.textContent = "";
        } catch (e) {
          etatPhoto.textContent = e && e.message === "pas-image" ? "Ce fichier n'est pas une image." : tv("Cette photo ne passe pas : essaie une autre image.", "Cette photo ne passe pas : essayez une autre image.");
        }
        majPhoto();
      };
      blocPhoto.append(avertissement, labPhoto, fichier, apercu, retirer, etatPhoto);
      f.appendChild(blocPhoto);
      majPhoto();

      const erreur = el("p", "creer-erreur");
      erreur.setAttribute("role", "alert");
      const actions = el("p", "creer-form-actions");
      const valider = el("button", "bouton", ancien ? "Enregistrer" : "Ajouter à la série");
      valider.type = "submit";
      const annuler = bouton("Annuler", "bouton secondaire", () => { f.remove(); afficherEcrire(); });
      actions.append(valider, annuler);
      f.append(erreur, actions);
      f.onsubmit = e => {
        e.preventDefault();
        const bonne = radios.findIndex(r => r.checked);
        const q = questionEleve({ enonce: en.c.value, choix: champsChoix.map(c => c.value), bonne, explication: ex.c.value, photo: photoId });
        if (!q) {
          erreur.textContent = !propreTexte(en.c.value, LIM.enonce) ? tv("Écris l'énoncé.", "Écrivez l'énoncé.") : champsChoix.some(c => !c.value.trim()) ? tv("Remplis les 4 choix.", "Remplissez les 4 choix.") : tv("Touche la lettre de la bonne réponse.", "Touchez la lettre de la bonne réponse.");
          (!propreTexte(en.c.value, LIM.enonce) ? en.c : champsChoix.find(c => !c.value.trim()) || radios[0]).focus();
          return;
        }
        if (photoId) etat.photos[photoId] = photoData;
        if (ancien) etat.elements[index] = { eleve: q };
        else if (etat.elements.length < MAX) etat.elements.push({ eleve: q });
        sauver();
        f.remove();
        afficherEcrire();
        majSerie();
        etatEnvoi.textContent = ancien ? "Question modifiée." : tv("Question ajoutée à ta série.", "Question ajoutée à la série.");
        const suite = blocEcrire.querySelector(":scope > .bouton");
        if (suite) suite.focus({ preventScroll: true });
      };
      blocEcrire.innerHTML = "";
      blocEcrire.appendChild(el("h2", "creer-sous-titre", tv("Tes questions", "Vos questions")));      // le titre reste : le h3 du formulaire se range dessous
      blocEcrire.appendChild(f);
      defiler(f);
      en.c.focus({ preventScroll: true });
    }

    function remplirThemes() {
      selTheme.innerHTML = "";
      const tous = el("option", null, "Tous les thèmes");
      tous.value = "";
      selTheme.appendChild(tous);
      const vus = [];
      Catalogue.ordinaires(etat.epreuve).forEach(q => { if (!vus.includes(q.theme)) vus.push(q.theme); });
      vus.forEach(t => { const o = el("option", null, t); o.value = t; selTheme.appendChild(o); });
      selTheme.value = etat.theme;
    }

    function basculer(id, oui) {
      const i = etat.elements.indexOf(id);
      if (oui && i < 0 && etat.elements.length < MAX) etat.elements.push(id);
      if (!oui && i >= 0) etat.elements.splice(i, 1);
      etatEnvoi.textContent = "";          // « Question ajoutée », « Lien copié »… ne parlent plus de la série qui change
      sauver();
      majSerie();
    }

    function afficherListe() {
      const mots = sansAccents(etat.cherche).split(/\s+/).filter(Boolean);
      const qs = Catalogue.ordinaires(etat.epreuve, etat.theme || undefined)
        .filter(q => !mots.length || mots.every(m => sansAccents(enonceSite(q) + " " + q.theme + " " + q.id).includes(m)));
      liste.innerHTML = "";
      qs.slice(0, etat.montrees).forEach(q => {
        const li = el("li");
        const l = el("label", "creer-question");
        const c = el("input");
        c.type = "checkbox";
        c.value = q.id;
        c.checked = etat.elements.includes(q.id);
        c.disabled = !c.checked && etat.elements.length >= MAX;
        c.onchange = () => basculer(q.id, c.checked);
        const coche = el("span", "creer-coche");            // le numéro de la question dans la série (majCoches)
        coche.setAttribute("aria-hidden", "true");
        const t = el("span", "creer-texte");
        t.appendChild(el("span", "creer-enonce", enonceSite(q)));
        t.appendChild(el("small", "doux", q.theme + (q.type === "calcul" || q.type === "pose" ? " · calcul" : "") + (q.difficulte ? " · " + q.difficulte : "")));
        l.append(c, coche, t);
        li.appendChild(l);
        liste.appendChild(li);
      });
      compteListe.textContent = qs.length === 0 ? "Aucune question ne contient ces mots." : pluriel(qs.length, "question") + (qs.length > etat.montrees ? ", " + etat.montrees + " affichées" : "");
      clearTimeout(attenteAnnonce);
      if (dejaComptee) attenteAnnonce = setTimeout(() => { if (annonceListe.textContent !== compteListe.textContent) annonceListe.textContent = compteListe.textContent; }, 600);
      dejaComptee = true;
      plus.hidden = qs.length <= etat.montrees;
      plus.textContent = "Afficher " + Math.min(PAR_PAGE, qs.length - etat.montrees) + " de plus";
      majCoches();
    }
    // Les cases de la liste suivent la série (une question retirée ou montée à droite, plus de place quand on atteint 30)
    function majCoches() {
      const n = etat.elements.length;
      liste.querySelectorAll("input[type=checkbox]").forEach(c => {
        const i = etat.elements.indexOf(c.value);
        c.checked = i >= 0;
        c.disabled = i < 0 && n >= MAX;
        c.nextElementSibling.textContent = i >= 0 ? String(i + 1) : "";
      });
    }

    function majSerie() {
      const n = etat.elements.length, enLigne = aDesQuestionsEleve(etat.elements);
      const compte = n === 0 ? "Aucune question" : compterElements(etat.elements);
      nb.textContent = compte + (n > 0 && n < MIN ? " · encore " + (MIN - n) + " au moins" : n >= MAX ? " · c'est le maximum" : "");
      nbBarre.textContent = compte;
      manque.textContent = n > 0 && n < MIN ? "Encore " + (MIN - n) + " au moins pour envoyer." : "";
      panneau.classList.toggle("vide", n === 0);
      // Un tracé ne se note pas : une série qui a des tracés garde au moins une question
      const sansQuestion = etat.elements.some(e => e.trace) && !etat.elements.some(e => !e.trace);
      if (sansQuestion && n >= MIN) { nb.textContent = compte + tv(" · ajoute au moins une question", " · ajoutez au moins une question"); manque.textContent = tv("Ajoute au moins une question pour envoyer.", "Ajoutez au moins une question pour envoyer."); }
      envoyer.disabled = n < MIN || sansQuestion;
      essayer.hidden = n < MIN || sansQuestion || !!modif;      // en modification, « Voir la série » de l'espace prof montre la version enregistrée
      essayer.href = n < MIN ? "#creer" + (classe ? "/classe/" + classe.code : "") : classe ? "#serie/essai-classe/" + classe.code : enLigne ? "#serie/essai" : "#" + adresse({ titre: etat.titre, ids: ids() });
      vide.hidden = n > 0;
      ordre.hidden = liens.hidden = n === 0;
      ordre.innerHTML = "";
      // Après « Monter » ou « Retirer », la liste est refaite : on rend la main au même bouton, sur la bonne ligne
      const viser = (j, quoi) => {
        const li = ordre.children[j];
        const b = li && ([...li.querySelectorAll("button")].find(x => x.textContent === quoi && !x.disabled) || li.querySelector("button:not(:disabled)"));
        if (b) b.focus();
      };
      etat.elements.forEach((e, i) => {
        const li = el("li");
        const pied = el("span", "creer-ordre-pied");
        const actions = el("span", "creer-ordre-actions");
        const lienAction = (texte, label, action, inactif) => {
          const b = bouton(texte, "lien-correction", action);
          b.setAttribute("aria-label", label);
          b.disabled = !!inactif;
          actions.appendChild(b);
        };
        if (typeof e === "string") {
          const q = table.get(e);
          li.appendChild(el("span", "creer-enonce", enonceSite(q)));
          pied.appendChild(el("small", "doux", q.epreuve + " · " + q.theme));
        } else if (e.trace) {
          // Un tracé fabriqué (creer-trace.js) : sa miniature, son titre, ses étapes
          li.classList.add("creer-ordre-trace");
          const t = el("span", "creer-enonce");
          t.append(window.CreerTrace.vignette(e.trace), el("b", "creer-trace-mot", "Tracé"), " " + e.trace.titre);
          li.appendChild(t);
          pied.appendChild(el("small", "doux", window.CreerTrace.resume(e.trace)));
          if (window.compteUid || classe) lienAction("Modifier", "Modifier le tracé " + (i + 1), () => ouvrirEditeurTrace(i));
        } else {
          li.appendChild(el("span", "creer-enonce", e.eleve.enonce));
          pied.appendChild(el("small", "doux", tv("Ta question", "Votre question") + (e.eleve.photo ? " · avec photo" : "")));
          if (window.compteUid || classe) lienAction("Modifier", "Modifier la question " + (i + 1), () => ouvrirFormulaire(i));
        }
        lienAction("Monter", "Monter la question " + (i + 1), () => { etat.elements.splice(i - 1, 0, etat.elements.splice(i, 1)[0]); etatEnvoi.textContent = ""; sauver(); majSerie(); viser(i - 1, "Monter"); }, i === 0);
        lienAction("Retirer", "Retirer la question " + (i + 1), () => { etat.elements.splice(i, 1); etatEnvoi.textContent = ""; sauver(); afficherListe(); majSerie(); viser(Math.min(i, etat.elements.length - 1), "Retirer"); });
        pied.appendChild(actions);
        li.appendChild(pied);
        ordre.appendChild(li);
      });
      majCoches();
      const ouvrir = blocEcrire.querySelector(":scope > .bouton");
      if (ouvrir) ouvrir.disabled = n >= MAX;
    }

    // ----- « Mes séries » : la série est gardée sur le compte, un instant après le dernier changement -----
    // jetonBiblio change quand l'écran passe à une autre série (Tout retirer, envoi à la classe) : un enregistrement
    // parti avant ne lui donne pas sa place. plein : 50 séries, on n'essaie plus jusqu'au prochain affichage.
    function planifierBiblio() {
      clearTimeout(attenteBiblio);
      if (modif) return;
      attenteBiblio = setTimeout(() => { enregistrerBiblio(false).catch(e => console.error(e)); }, 1500);
    }
    // Renvoie l'id de la série dans « Mes séries » (null si pas de compte, série vide, ou pas enregistrée).
    // tout : true juste avant un envoi (on attend la fin, et on essaie même si elle est à jour).
    async function enregistrerBiblio(tout) {
      clearTimeout(attenteBiblio);
      while (enCoursBiblio) await enCoursBiblio;
      if (modif || !window.MesSeries || !window.compteUid || !etat.elements.length) return null;
      if (etat.aJour && etat.biblio) return etat.biblio;
      if (biblioPlein && !etat.biblio) { if (tout) etatBiblio.textContent = MOTS_BIBLIO.plein; return null; }
      const jeton = jetonBiblio;
      const contenu = { v: 2, elements: etat.elements.map(e => (typeof e === "string" ? { site: e } : e)) };
      const donnees = { pour: classe ? "classe" : "pote", titre: etat.titre, contenu, photos: photosUtiles() };
      enCoursBiblio = (async () => {
        try {
          let id;
          try { id = await window.MesSeries.enregistrer(Object.assign({ id: etat.biblio }, donnees)); }
          catch (e) {
            if (!(e && e.code === "introuvable")) throw e;              // supprimée entre-temps (autre appareil) : rangée de nouveau
            id = await window.MesSeries.enregistrer(Object.assign({ id: null }, donnees));
          }
          if (jeton !== jetonBiblio) return;
          etat.biblio = id;
          etat.aJour = JSON.stringify(contenu) === JSON.stringify({ v: 2, elements: etat.elements.map(e => (typeof e === "string" ? { site: e } : e)) }) && donnees.titre === etat.titre;
          ecrireLocal();
          etatBiblio.textContent = MOTS_BIBLIO.ok;
          if (!etat.aJour) planifierBiblio();            // elle a encore changé pendant l'enregistrement
        } catch (e) {
          if (jeton !== jetonBiblio) return;
          if (e && e.code === "plein") biblioPlein = true;
          else console.error(e);
          etatBiblio.textContent = MOTS_BIBLIO[e && e.code === "plein" ? "plein" : "rate"];
        }
      })();
      await enCoursBiblio;
      enCoursBiblio = null;
      return etat.biblio;
    }

    // Le compte arrive après l'affichage (compte.js se charge en dernier) : la partie « Tes questions » suit
    window.addEventListener("compte-change", () => {
      if (!conteneur.isConnected) return;
      if (!blocEcrire.querySelector("form")) { afficherEcrire(); majSerie(); }
      if (window.CreerTrace && !conteneur.querySelector(".creer-trace-hote")) afficherTraces();
      if (window.compteUid && !etat.aJour) planifierBiblio();
    });

    afficherEcrire();
    if (window.CreerTrace) afficherTraces();
    remplirThemes();
    afficherListe();
    majSerie();
    // Une série commencée ici sans être encore gardée (hors ligne, pas connecté, ou fermée trop vite) : rangée maintenant
    if (!etat.aJour && etat.elements.length) planifierBiblio();
    else if (etat.biblio && etat.elements.length) etatBiblio.textContent = MOTS_BIBLIO.ok;
  }

  // ---------- « Mes séries » (4 déc. 2026, demande de David) ----------
  // Deux onglets en haut de l'écran : « Créer une série » et « Mes séries (n) ». classe : { code } pour un prof.
  let biblioCompte = null;         // { uid, pour, n } : le nombre affiché dans l'onglet, sans relire à chaque écran
  function ongletsSeries(classe, actif) {
    const nav = el("nav", "series-onglets");
    nav.setAttribute("aria-label", classe ? "Vos séries" : "Tes séries");
    const suite = classe ? "/classe/" + classe.code : "";
    const pour = classe ? "classe" : "pote";
    let n = null;
    [["creer", "Créer une série"], ["mes-series", "Mes séries"]].forEach(([h, texte]) => {
      const a = el("a", null, texte);
      a.href = "#" + h + suite;
      if (h === actif) a.setAttribute("aria-current", "page");
      if (h === "mes-series") { n = el("span", "series-onglets-n"); n.hidden = true; a.appendChild(n); }
      nav.appendChild(a);
    });
    const montrer = nb => { n.textContent = nb; n.hidden = !nb; n.setAttribute("aria-label", nb + (nb > 1 ? " séries" : " série")); };
    if (biblioCompte && biblioCompte.uid === window.compteUid && biblioCompte.pour === pour) montrer(biblioCompte.n);
    else if (actif !== "mes-series") {
      attendreCompte(8000).then(uid => (uid && window.MesSeries ? window.MesSeries.liste(pour) : null)).then(l => {
        if (!l) return;
        biblioCompte = { uid: window.compteUid, pour, n: l.length };
        montrer(l.length);
      }).catch(() => {});
    }
    nav.montrer = nb => { biblioCompte = { uid: window.compteUid, pour, n: nb }; montrer(nb); };
    return nav;
  }

  // L'écran « Mes séries » : qcm.html#mes-series (élève) ou #mes-series/classe/CODE (prof, depuis prof.html).
  // Chaque série dans sa case : jaune pas encore envoyée, verte envoyée (à quelles classes et quand). Boutons :
  // Envoyer à une classe (prof) ou Envoyer le lien (élève), Modifier (elle s'ouvre dans « Créer une série »),
  // Dupliquer, Supprimer. Sans compte (élève) : les séries envoyées depuis ce navigateur, comme avant.
  async function afficherBibliotheque(conteneur, options) {
    const classe = options && options.classe ? options.classe : null;
    const pour = classe ? "classe" : "pote", CHAMP = classe ? "brouillonClasse" : "brouillon";
    const tv = (tu, vous) => (classe ? vous : tu);
    const suite = classe ? "/classe/" + classe.code : "";
    conteneur.innerHTML = "";
    conteneur.className = "mes-series";
    const onglets = ongletsSeries(classe, "mes-series");
    const etatG = el("p", "mes-series-etat doux", "Chargement de " + tv("tes", "vos") + " séries…");
    etatG.setAttribute("role", "status");
    const zone = el("div", "mes-series-zone");
    conteneur.append(onglets, etatG, zone);
    const uid = await attendreCompte(8000);
    if (!conteneur.isConnected) return;
    if (!uid || !window.MesSeries) {
      etatG.textContent = "";
      if (classe || uid === undefined) {
        const p = el("p", "carte mes-series-vide", uid === undefined ? tv("Pas de connexion pour l'instant : réessaie dans un moment.", "Pas de connexion pour l'instant : réessayez dans un moment.")
          : "Connectez-vous avec votre compte prof pour retrouver vos séries. ");
        if (uid === null) { const a = el("a", null, "Me connecter"); a.href = "compte.html"; p.appendChild(a); }
        zone.appendChild(p);
        return;
      }
      afficherLocales(zone);
      return;
    }

    // Une fois par navigateur : les séries d'avant « Mes séries » y entrent (prof : celles déjà envoyées à ses
    // classes ; élève : celles envoyées depuis ce navigateur)
    const m0 = lireMesSeries();
    if (!m0.importe[pour]) {
      try {
        const deja = await window.MesSeries.liste(pour);
        if (classe) {
          const ids = new Set();
          deja.forEach(s => s.envois.l.forEach(e => { if (e.d) ids.add(e.d); }));
          await window.MesSeries.rangerDevoirs(ids);
        } else await rangerLocales(deja);
        const m = lireMesSeries();
        m.importe[pour] = true;
        ecrireMesSeries(m);
      } catch (e) { console.error(e); }
    }

    let series;
    try { series = await window.MesSeries.liste(pour); }
    catch (e) { console.error(e); etatG.textContent = tv("Impossible de charger tes séries. Vérifie ta connexion, puis recharge la page.", "Impossible de charger vos séries. Vérifiez votre connexion, puis rechargez la page."); return; }
    if (!conteneur.isConnected) return;
    etatG.textContent = "";
    let filtre = "toutes";
    const MAXB = window.MesSeries.MAX;
    const envoyee = s => s.envois.l.length > 0;

    // Le haut : les filtres, le compte, et ce que fait « Modifier » pour une série déjà envoyée
    const tete = el("div", "mes-series-tete");
    const choix = el("fieldset", "choix-pastilles mes-series-filtres");
    choix.appendChild(el("legend", "visuellement-cache", "Montrer"));
    [["toutes", "Toutes"], ["pretes", "Pas encore envoyées"], ["envoyees", "Envoyées"]].forEach(([v, t]) => {
      const l = el("label"), r = el("input");
      r.type = "radio"; r.name = "mes-series-filtre"; r.value = v; r.checked = v === filtre;
      r.onchange = () => { filtre = v; dessiner(); };
      l.append(r, el("span", null, t));
      choix.appendChild(l);
    });
    const compte = el("p", "mes-series-compte doux");
    tete.append(choix, compte);
    const aide = el("p", "aide mes-series-aide doux", classe
      ? "« Modifier » change la série gardée ici. Les élèves qui l'ont déjà reçue gardent la version envoyée : pour la changer chez eux, utilisez « Modifier » dans l'espace prof."
      : "Chaque série que tu prépares dans « Créer une série » se range ici toute seule.");
    const ul = el("ul", "mes-series-liste");
    const annonce = el("p", "visuellement-cache");
    annonce.setAttribute("role", "status");
    zone.append(tete, aide, ul, annonce);

    function dessiner() {
      onglets.montrer(series.length);
      compte.textContent = pluriel(series.length, "série") + " sur " + MAXB;
      choix.hidden = !series.some(envoyee) || series.every(envoyee);
      if (choix.hidden) filtre = "toutes";
      ul.innerHTML = "";
      if (!series.length) {
        const li = el("li", "carte mes-series-vide");
        li.appendChild(el("p", null, tv("Aucune série pour l'instant. Celles que tu prépares dans « Créer une série » se rangent ici toutes seules, envoyées ou pas.",
          "Aucune série pour l'instant. Celles que vous préparez dans « Créer une série » se rangent ici toutes seules, envoyées ou pas.")));
        const a = el("a", "bouton", "Créer une série");
        a.href = "#creer" + suite;
        li.appendChild(a);
        ul.appendChild(li);
        return;
      }
      series.filter(s => filtre === "toutes" || (filtre === "envoyees") === envoyee(s)).forEach(s => ul.appendChild(carte(s)));
    }

    // Une case par série
    function carte(s) {
      const ouverte = lireMesSeries()[CHAMP].biblio === s.id;
      const elements = propresElements(s.contenu.elements);
      const n = elements.length, perso = elements.filter(e => e.eleve).length;
      const eps = [];
      elements.forEach(e => { if (typeof e === "string") { const c = e.split("-")[0]; if (!eps.includes(c)) eps.push(c); } });
      const li = el("li", "ma-serie " + (envoyee(s) ? "envoyee" : "prete"));
      li.dataset.id = s.id;
      li.appendChild(el("h3", null, s.titre || "Série sans titre"));
      const infos = [compterElements(elements), eps.sort((a, b) => rang(a) - rang(b)).map(nomEpreuve).join(", "),
        perso ? perso + (perso > 1 ? " écrites" : " écrite") + tv(" par toi", " par vous") : "",
        "créée le " + dateCourte(Math.min(s.cree || Date.now(), ...s.envois.l.map(x => x.le))),
        ouverte ? "ouverte dans « Créer une série »" : ""].filter(Boolean);
      li.appendChild(el("p", "ma-serie-infos", infos.join(" · ")));
      const etatS = el("p", "ma-serie-etat");
      if (!envoyee(s)) etatS.textContent = "Pas encore envoyée";
      else if (classe) {
        const codes = [];
        s.envois.l.forEach(e => { if (e.c && !codes.includes(e.c)) codes.push(e.c); });
        const nomDe = c => { const e = s.envois.l.filter(x => x.c === c).pop(); return e && e.n ? e.n : c; };
        etatS.textContent = codes.length > 1 ? "Envoyée à " + codes.length + " classes" : "Envoyée à « " + nomDe(codes[0]) + " »";
        etatS.appendChild(el("small", null, s.envois.l.slice(-6).map(e => (codes.length > 1 ? (e.n || e.c) + " le " : "le ") + dateCourte(e.le)).join(" · ")));
      } else {
        const fois = s.envois.l.length;
        etatS.textContent = "Lien envoyé le " + dateCourte(s.envois.l[fois - 1].le);
        if (fois > 1) etatS.appendChild(el("small", null, fois + " envois"));
      }
      li.appendChild(etatS);

      const outils = el("p", "ma-serie-outils");
      const statut = el("p", "ma-serie-statut doux");
      statut.setAttribute("role", "status");
      const outil = (texte, icone, action, principal) => {
        const b = bouton("", "outil-serie" + (principal ? " principal" : ""), action);
        const i = el("span", "ico i-" + icone);
        i.setAttribute("aria-hidden", "true");
        b.append(i, el("span", null, texte));
        return b;
      };
      const zoneEnvoi = el("div", "ma-serie-envoi");
      zoneEnvoi.hidden = true;
      const principal = classe
        ? outil("Envoyer à une classe", "envoyer", () => ouvrirEnvoiClasse(s, zoneEnvoi, statut, principal), true)
        : outil(envoyee(s) ? "Renvoyer le lien" : "Envoyer le lien", "lien", () => envoyerLien(s, statut, principal), true);
      if (classe) principal.setAttribute("aria-expanded", "false");
      if (n < MIN) { principal.disabled = true; statut.textContent = "Il faut au moins " + MIN + " questions pour " + tv("l'envoyer : touche « Modifier ».", "l'envoyer : touchez « Modifier »."); }
      const modifier = outil("Modifier", "crayon", () => modifierSerie(s, statut, modifier));
      const dupliquer = outil("Dupliquer", "cartes", () => dupliquerSerie(s, statut, dupliquer));
      let confirmer = false;
      const sup = outil("Supprimer", "corbeille", async () => {
        if (!confirmer) { confirmer = true; sup.lastChild.textContent = "Supprimer pour de bon ?"; statut.textContent = tv("Touche le bouton une seconde fois pour la supprimer.", "Touchez le bouton une seconde fois pour la supprimer.") + (classe && envoyee(s) ? " Les séries déjà envoyées aux classes restent." : ""); return; }
        sup.disabled = true;
        try {
          await window.MesSeries.supprimer(s.id);
          const m = lireMesSeries();
          if (m[CHAMP].biblio === s.id) { m[CHAMP].biblio = null; m[CHAMP].aJour = true; ecrireMesSeries(m); }      // le brouillon reste, sans la ranger de nouveau
          series = series.filter(x => x.id !== s.id);
          dessiner();
          annonce.textContent = "Série supprimée.";
          const suivant = ul.querySelector(".outil-serie");
          if (suivant) suivant.focus({ preventScroll: true });
        } catch (e) { console.error(e); sup.disabled = false; statut.textContent = tv("La suppression n'a pas marché. Réessaie dans un moment.", "La suppression n'a pas marché. Réessayez dans un moment."); }
      });
      sup.classList.add("outil-supprimer");
      sup.onblur = () => { if (!confirmer || sup.disabled) return; confirmer = false; sup.lastChild.textContent = "Supprimer"; statut.textContent = ""; };
      outils.append(principal, modifier, dupliquer, sup);
      li.append(outils, zoneEnvoi, statut);
      return li;
    }
    const remplacer = (s, nouvelle) => { series = series.map(x => (x.id === s.id ? nouvelle : x)); };

    // Prof : choisir la classe (et une date, si on veut), puis envoyer
    let classesProf = null;
    async function ouvrirEnvoiClasse(s, zoneEnvoi, statut, principal) {
      if (!zoneEnvoi.hidden) { zoneEnvoi.hidden = true; principal.setAttribute("aria-expanded", "false"); return; }
      statut.textContent = "Chargement de vos classes…";
      try { classesProf = classesProf || (window.Prof ? await window.Prof.classes() : []); }
      catch (e) { console.error(e); statut.textContent = "Impossible de charger vos classes. Réessayez dans un moment."; return; }
      statut.textContent = "";
      zoneEnvoi.innerHTML = "";
      if (!classesProf.length) {
        const p = el("p", "doux", "Vous n'avez pas encore de classe. ");
        const a = el("a", null, "Créer une classe dans l'espace prof");
        a.href = "prof.html";
        p.appendChild(a);
        zoneEnvoi.appendChild(p);
      } else {
        const f = el("form", "ma-serie-form");
        f.noValidate = true;
        const fs = el("fieldset", "choix-pastilles");
        fs.appendChild(el("legend", null, "À quelle classe ?"));
        const dejaEnvoyee = c => s.envois.l.some(e => e.c === c);
        // Cochée d'avance : la classe de l'espace prof d'où l'on vient si elle ne l'a pas reçue, sinon la première qui ne l'a pas reçue
        const pasRecues = classesProf.filter(c => !dejaEnvoyee(c.code));
        const cochee = (pasRecues.find(c => classe && c.code === classe.code) || pasRecues[0] || classesProf.find(c => classe && c.code === classe.code) || classesProf[0]).code;
        classesProf.forEach(c => {
          const l = el("label"), r = el("input");
          r.type = "radio"; r.name = "classe-" + s.id; r.value = c.code;
          r.checked = c.code === cochee;
          l.append(r, el("span", null, (c.nom || c.code) + (dejaEnvoyee(c.code) ? " (déjà reçue)" : "")));
          fs.appendChild(l);
        });
        const pDate = el("p", "creer-titre creer-limite");
        const lab = el("label", null, "À faire avant le ");
        lab.htmlFor = "limite-" + s.id;
        lab.appendChild(el("small", "doux", "(facultatif)"));
        const date = el("input");
        Object.assign(date, { id: "limite-" + s.id, type: "date", min: new Date().toISOString().slice(0, 10) });
        pDate.append(lab, date);
        const actions = el("p", "creer-form-actions");
        const go = el("button", "bouton", "Envoyer la série");
        go.type = "submit";
        const annuler = bouton("Annuler", "bouton secondaire", () => { zoneEnvoi.hidden = true; principal.setAttribute("aria-expanded", "false"); principal.focus(); });
        actions.append(go, annuler);
        f.append(fs, pDate, actions);
        f.onsubmit = async e => {
          e.preventDefault();
          const r = f.querySelector("input[type=radio]:checked");
          if (!r) return;
          const c = classesProf.find(x => x.code === r.value);
          go.disabled = true;
          statut.textContent = "Envoi de la série…";
          try {
            const pleine = await window.MesSeries.lire(s.id);
            if (!pleine) throw Object.assign(new Error("introuvable"), { code: "introuvable" });
            const elements = propresElements(pleine.contenu.elements);
            if (elements.length < MIN) { statut.textContent = "Il faut au moins " + MIN + " questions."; go.disabled = false; return; }
            const contenu = { v: 2, elements: elements.map(x => (typeof x === "string" ? { site: x } : x)) };
            const limite = /^\d{4}-\d{2}-\d{2}$/.test(date.value) ? new Date(date.value + "T23:59:59").getTime() : null;
            const d = await window.Prof.envoyerSerie(c.code, { titre: pleine.titre, contenu, photos: pleine.photos, limite });
            const envois = await window.MesSeries.noterEnvoi(s.id, { c: c.code, n: String(c.nom || "").slice(0, 40), d });
            remplacer(s, Object.assign({}, s, { envois, maj: Date.now() }));
            dessiner();
            const li = [...ul.children].find(x => x.dataset.id === s.id);
            const st = li ? li.querySelector(".ma-serie-statut") : annonce;
            st.textContent = "Série envoyée à « " + (c.nom || c.code) + " ». ";
            const a = el("a", null, "Voir les résultats");
            a.href = "prof.html#" + c.code + "/series";
            st.appendChild(a);
            if (li) li.querySelector(".outil-serie").focus({ preventScroll: true });
          } catch (e) {
            console.error(e);
            go.disabled = false;
            statut.textContent = { "trop-de-series": "Cette classe a déjà 50 séries : supprimez-en une dans l'espace prof.", "permission-denied": "Vous n'êtes plus prof de cette classe.",
              introuvable: "Cette série n'existe plus." }[e && e.code] || "L'envoi n'a pas marché. Réessayez dans un moment.";
          }
        };
        zoneEnvoi.appendChild(f);
      }
      zoneEnvoi.hidden = false;
      principal.setAttribute("aria-expanded", "true");
      const premier = zoneEnvoi.querySelector("input:checked, a");
      if (premier) premier.focus();
    }

    // Élève : le lien (rangé en ligne s'il y a ses propres questions), comme « Envoyer à un pote »
    async function envoyerLien(s, statut, principal) {
      principal.disabled = true;
      try {
        const elements = propresElements(s.contenu.elements);
        let entree;
        if (!aDesQuestionsEleve(elements)) entree = { titre: s.titre, ids: elements };
        else {
          statut.textContent = "Préparation du lien…";
          const pleine = await window.MesSeries.lire(s.id);
          const contenu = { v: 2, elements: elements.map(x => (typeof x === "string" ? { site: x } : x)) };
          let id;
          try { id = await window.SeriesEnLigne.enregistrer({ id: s.envois.enLigne || null, titre: s.titre, contenu, photos: pleine ? pleine.photos : {} }); }
          catch (e) {
            if (!(e && e.code === "introuvable")) throw e;
            id = await window.SeriesEnLigne.enregistrer({ id: null, titre: s.titre, contenu, photos: pleine ? pleine.photos : {} });
          }
          entree = { titre: s.titre, id, nb: elements.length };
          statut.textContent = "";
        }
        const texte = (s.titre ? "« " + s.titre + " » : " : "") + "ma série de " + elements.length + " questions. Fais-la et renvoie-moi ton score.";
        const parti = await partager(texte, lien(entree), statut, "Lien copié : colle-le dans WhatsApp, Insta ou un SMS.");
        if (parti || entree.id) {
          garderEnvoyee(entree);
          const envois = await window.MesSeries.noterEnvoi(s.id, {}, entree.id || null);
          const garde = statut.textContent;
          remplacer(s, Object.assign({}, s, { envois, maj: Date.now() }));
          dessiner();
          const li = [...ul.children].find(x => x.dataset.id === s.id);
          if (li) { li.querySelector(".ma-serie-statut").textContent = garde; li.querySelector(".outil-serie").focus({ preventScroll: true }); }
          if (parti) window.compter?.("serie-creee", "Série créée et envoyée à un pote");
        }
      } catch (e) {
        console.error(e);
        statut.textContent = e && e.code === "trop-de-series" ? "Tu as déjà 20 séries avec tes questions en ligne : supprimes-en une ici."
          : "L'envoi n'a pas marché. Réessaie dans un moment.";
      }
      if (principal.isConnected) principal.disabled = false;
    }

    // Modifier : la série s'ouvre dans « Créer une série ». Celle qui y était reste dans Mes séries (rangée d'abord).
    let confirmerRemplacer = null;
    async function modifierSerie(s, statut, b) {
      const m = lireMesSeries(), cur = m[CHAMP];
      if (cur.biblio === s.id) { location.hash = "creer" + suite; return; }      // déjà ouverte : ce navigateur a la version la plus récente
      b.disabled = true;
      statut.textContent = "Ouverture…";
      try {
        if (cur.elements.length && (!cur.biblio || !cur.aJour)) {
          try {
            const contenu = { v: 2, elements: cur.elements.map(x => (typeof x === "string" ? { site: x } : x)) };
            const donnees = { pour, titre: cur.titre, contenu, photos: cur.photos };
            try { await window.MesSeries.enregistrer(Object.assign({ id: cur.biblio || null }, donnees)); }
            catch (e) { if (!(e && e.code === "introuvable")) throw e; await window.MesSeries.enregistrer(Object.assign({ id: null }, donnees)); }
          } catch (e) {
            if (confirmerRemplacer !== s.id) {
              confirmerRemplacer = s.id;
              statut.textContent = tv("La série que tu préparais n'a pas pu être gardée (Mes séries est plein ou pas de connexion). Touche encore « Modifier » pour la remplacer quand même.",
                "La série que vous prépariez n'a pas pu être gardée (Mes séries est plein ou pas de connexion). Touchez encore « Modifier » pour la remplacer quand même.");
              b.disabled = false;
              return;
            }
          }
        }
        const pleine = await window.MesSeries.lire(s.id);
        if (!pleine) { statut.textContent = "Cette série n'existe plus."; b.disabled = false; return; }
        const m2 = lireMesSeries();
        m2[CHAMP] = { titre: nettoyerTitre(pleine.titre), elements: propresElements(pleine.contenu.elements), photos: pleine.photos,
          id: classe ? null : pleine.envois.enLigne || null, limite: "", biblio: s.id, aJour: true };
        ecrireMesSeries(m2);
        location.hash = "creer" + suite;
      } catch (e) {
        console.error(e);
        statut.textContent = tv("La série n'a pas pu être ouverte. Réessaie dans un moment.", "La série n'a pas pu être ouverte. Réessayez dans un moment.");
        b.disabled = false;
      }
    }

    async function dupliquerSerie(s, statut, b) {
      if (series.length >= MAXB) { statut.textContent = tv("« Mes séries » est plein (50) : supprimes-en une d'abord.", "« Mes séries » est plein (50) : supprimez-en une d'abord."); return; }
      b.disabled = true;
      statut.textContent = "Copie…";
      try {
        const pleine = await window.MesSeries.lire(s.id);
        if (!pleine) throw new Error("introuvable");
        const titre = ((pleine.titre || "Série") + " (copie)").slice(0, TITRE_MAX);
        await window.MesSeries.enregistrer({ id: null, pour, titre, contenu: pleine.contenu, photos: pleine.photos, envois: { l: [] } });
        series = await window.MesSeries.liste(pour);
        dessiner();
        annonce.textContent = "Série copiée : « " + titre + " », en haut de la liste.";
        const premier = ul.querySelector(".outil-serie");
        if (premier) premier.focus({ preventScroll: true });
      } catch (e) {
        console.error(e);
        statut.textContent = e && e.code === "plein" ? "« Mes séries » est plein (50)." : tv("La copie n'a pas marché. Réessaie dans un moment.", "La copie n'a pas marché. Réessayez dans un moment.");
        b.disabled = false;
      }
    }
    dessiner();
  }

  // Élève qui se connecte pour la première fois sur ce navigateur : ses séries envoyées d'ici entrent dans Mes séries
  // (sauf celles qui y sont déjà : même titre, mêmes questions)
  async function rangerLocales(deja) {
    const cles = new Set(deja.map(s => (s.titre || "") + "\n" + JSON.stringify(s.contenu)));
    const locales = lireMesSeries().liste.slice().reverse();          // les plus anciennes d'abord : la plus récente finit en haut
    for (const s of locales) {
      if (deja.length >= window.MesSeries.MAX) break;
      let contenu, photos = {}, enLigne = null;
      if (s.id) {
        const r = window.SeriesEnLigne ? await window.SeriesEnLigne.lire(s.id).catch(() => null) : null;
        if (!r || !r.aMoi) continue;
        contenu = { v: 2, elements: propresElements(r.contenu.elements).map(x => (typeof x === "string" ? { site: x } : x)) };
        photos = r.photos; enLigne = s.id;
      } else contenu = { v: 2, elements: s.ids.map(x => ({ site: x })) };
      const cle = (s.titre || "") + "\n" + JSON.stringify(contenu);
      if (cles.has(cle)) continue;
      const le = /^\d{4}-\d{2}-\d{2}$/.test(s.le) ? new Date(s.le + "T12:00:00").getTime() : Date.now();
      const env = { l: [{ le }] };
      if (enLigne) env.enLigne = enLigne;
      await window.MesSeries.enregistrer({ id: null, pour: "pote", titre: s.titre, contenu, photos, envois: env });
      cles.add(cle);
      deja.push(null);
    }
  }

  // Sans compte : les séries envoyées depuis ce navigateur (10 au plus), comme avant « Mes séries »
  function afficherLocales(zone) {
    zone.innerHTML = "";
    const p = el("p", "carte mes-series-vide", "Sans compte, tes séries envoyées restent sur cet appareil (les " + GARDEES + " dernières). Avec un compte gratuit, toutes tes séries, envoyées ou pas, te suivent sur tous tes appareils. ");
    const a = el("a", null, "Créer mon compte ou me connecter");
    a.href = "compte.html";
    p.appendChild(a);
    zone.appendChild(p);
    const m = lireMesSeries();
    if (!m.liste.length) return;
    const ul = el("ul", "mes-series-liste");
    m.liste.forEach(s => {
      const n = s.id ? s.nb : s.ids.length;
      const li = el("li", "ma-serie envoyee");
      li.appendChild(el("h3", null, s.titre || "Série sans titre"));
      li.appendChild(el("p", "ma-serie-infos", pluriel(n, "question") + (s.id ? " · avec tes questions" : "")));
      if (s.le) li.appendChild(el("p", "ma-serie-etat", "Lien envoyé le " + s.le.split("-").reverse().join("/")));
      const outils = el("p", "ma-serie-outils");
      const statut = el("p", "ma-serie-statut doux");
      statut.setAttribute("role", "status");
      const b = bouton("", "outil-serie principal", () => partager((s.titre ? "« " + s.titre + " » : " : "") + "ma série de " + n + " questions.", lien(s), statut, "Lien copié."));
      const i = el("span", "ico i-lien");
      i.setAttribute("aria-hidden", "true");
      b.append(i, el("span", null, "Renvoyer le lien"));
      outils.appendChild(b);
      if (!s.id) {
        const mod = bouton("", "outil-serie", () => {
          const m2 = lireMesSeries();
          m2.brouillon = { titre: s.titre, elements: s.ids.slice(), photos: {}, id: null, limite: "", biblio: null, aJour: true };
          ecrireMesSeries(m2);
          location.hash = "creer";
        });
        const i2 = el("span", "ico i-crayon");
        i2.setAttribute("aria-hidden", "true");
        mod.append(i2, el("span", null, "Modifier"));
        outils.appendChild(mod);
      }
      li.append(outils, statut);
      ul.appendChild(li);
    });
    zone.appendChild(ul);
  }

  // ---------- Écran « Une série pour toi » (le pote ouvre le lien) ----------
  // serie : ce que renvoie lire() ; commencer(serieChargee) lance les questions (qcm.html).
  // serieChargee = { v, id?, titre, questions (jouables), nbEleve, perdues }
  function afficherReception(conteneur, serie, commencer) {
    conteneur.innerHTML = "";
    conteneur.className = "recue-serie";
    const titre = document.getElementById("titre");
    const message = texte => conteneur.prepend(el("p", "message-vide", texte));
    const fin = () => {
      if (serie && (serie.devoir || serie.classe)) return;        // série du prof : pas de « Créer ma propre série »
      const autre = el("p", "recue-autre");
      const a = el("a", "lien-correction", "Créer ma propre série");
      a.href = "#creer";
      autre.appendChild(a);
      conteneur.appendChild(autre);
    };
    const montrer = s => {
      if (!s.questions.length) { message("Ce lien ne contient aucune question. Il a peut-être été coupé en le copiant : demande-le à nouveau."); fin(); return; }
      if (s.titre && titre) titre.textContent = s.titre;
      if (s.devoir || s.classe) { montrerDuProf(s); return; }
      const carte = el("div", "carte recue-carte");
      const site = s.questions.filter(q => !q.eleve && q.type !== "trace");
      const n = s.questions.filter(q => q.type !== "trace").length;
      carte.appendChild(el("p", null, pluriel(n, "question") + (s.essai ? " : c'est ta série, telle que ton pote la verra." :
        (site.length ? " : " + resumeEpreuves(site) + (s.nbEleve ? ", et " + s.nbEleve + " écrite" + (s.nbEleve > 1 ? "s" : "") + " par ton pote" : "") + "." : " écrite" + (n > 1 ? "s" : "") + " par ton pote."))));
      if (s.perdues) carte.appendChild(el("p", "doux", pluriel(s.perdues, "question") + " de la série n'existe" + (s.perdues > 1 ? "nt" : "") + " plus sur le site."));
      carte.append(...noteTraces(s, false));
      if (s.nbEleve) carte.appendChild(el("p", "doux", "Les questions écrites par un élève ne sont pas vérifiées par Opticonversion. Elles ne comptent pas dans ta progression."));
      carte.appendChild(el("p", "doux", "À la fin, tu pourras lui renvoyer ton score."));
      carte.appendChild(bouton("Commencer la série", "bouton", () => commencer(s)));
      conteneur.appendChild(carte);
      if (s.id && !s.essai) conteneur.appendChild(creerSignalementSerie(s.id, s.titre || ((s.questions.find(q => q.eleve) || {}).question) || ""));
      // Pas compté quand c'est celui qui la crée qui l'essaie
      if (!s.essai && !s.aMoi && (s.v === 2 || lireMesSeries().brouillon.elements.join() !== (s.ids || []).join())) window.compter?.("serie-ouverte", "Série d'un pote ouverte");
      fin();
    };

    if (!serie || serie.inconnue) {
      message(serie && serie.inconnue ? "Ce lien a été fait avec une version plus récente du site. Recharge la page pour l'ouvrir."
        : "Ce lien ne contient aucune question. Il a peut-être été coupé en le copiant : demande-le à nouveau.");
      fin();
      return;
    }
    // Série du prof : qui l'envoie, pour quand, et ce que devient la note
    const montrerDuProf = s => {
      const carte = el("div", "carte recue-carte");
      const n = s.questions.filter(q => q.type !== "trace").length;
      if (s.essai) {
        carte.appendChild(el("p", null, pluriel(n, "question") + " : c'est votre série, telle que vos élèves la verront."));
        carte.appendChild(el("p", "doux", "Rien n'est noté pendant cet essai."));
      } else {
        const x = s.devoir;
        const phrase = "Série de " + (x.profNom || "ton prof") + (x.matiere ? " (" + nomMatiere(x.matiere) + ")" : "") + " · " + pluriel(n, "question") + texteLimite(x.limite, true);
        carte.appendChild(el("p", null, /[.)]$/.test(phrase) ? phrase : phrase + "."));
        if (x.estProf) carte.appendChild(el("p", "doux", "Vous êtes prof de cette classe : vos réponses ne sont pas notées."));
        else if (x.note) carte.appendChild(el("p", "doux", "Déjà faite : " + x.note.score + "/" + x.note.total + ". Ton prof garde la note du premier essai ; tu peux la refaire pour t'entraîner."));
        else carte.appendChild(el("p", "doux", "Pendant ton premier essai, ton prof voit à quelle question tu en es (pas tes réponses). À la fin, il reçoit ta note et tes réponses. Les questions du site comptent aussi dans ta progression."));
      }
      carte.append(...noteTraces(s, !!s.essai, !s.essai && !(s.devoir && s.devoir.estProf)));
      carte.appendChild(bouton("Commencer la série", "bouton", () => commencer(s)));
      conteneur.appendChild(carte);
    };
    // Les tracés de la série (creer-trace.js) : faits sur la feuille de l'Atelier, hors du score
    function noteTraces(s, vous, profVoit) {
      const t = s.questions.filter(q => q.type === "trace").length;
      if (!t) return [];
      return [el("p", "doux", (t > 1 ? "Avec " + t + " tracés" : "Avec un tracé") + " sur la feuille quadrillée de l'Atelier. " + (vous ? "Il ne compte pas dans la note : vos élèves gagnent des étoiles, que vous voyez." : "Il ne compte pas dans le score : tu y gagnes des étoiles" + (profVoit ? ", que ton prof voit." : ".")))];
    }
    if (!serie.aCharger) { montrer(serie); return; }
    if (serie.essai) {
      const b = lireMesSeries()[serie.classe ? "brouillonClasse" : "brouillon"];
      if (titre) titre.textContent = b.titre || (serie.classe ? "Votre série" : "Ta série");
      montrer({ v: 2, essai: true, classe: !!serie.classe, codeClasse: serie.codeClasse, titre: b.titre, questions: questionsJouables(b.elements, b.photos, null, !!serie.classe),
        nbEleve: b.elements.filter(e => e.eleve).length, perdues: 0 });
      return;
    }
    // Version 2 : la série est en ligne
    const attente = el("p", "doux", "Chargement de la série…");
    attente.setAttribute("role", "status");
    conteneur.appendChild(attente);
    const charger = async () => {
      // SeriesEnLigne vient de compte.js (module chargé après cette page)
      for (let i = 0; i < 50 && !window.SeriesEnLigne; i++) await new Promise(r => setTimeout(r, 100));
      if (!window.SeriesEnLigne) throw Object.assign(new Error("reseau"), { code: "reseau" });
      return window.SeriesEnLigne.lire(serie.id);
    };
    // La série du prof (élève de la classe, ou prof qui la revoit) : il faut être connecté
    async function chargerDevoir() {
      attente.textContent = "Chargement de la série…";
      if (!attente.isConnected) conteneur.appendChild(attente);
      try {
        const etaitConnecte = ceNavigateurEtaitConnecte();
        const lent = setTimeout(() => { attente.textContent = "Connexion à ton compte…"; }, 4000);
        const uid = await attendreCompte(etaitConnecte ? 25000 : 10000);
        clearTimeout(lent);
        if (!conteneur.isConnected) return;
        if (uid === undefined) {
          // Pas de réponse : on ne dit pas « connecte-toi » (il l'est peut-être) ; on réessaie dès qu'elle arrive
          attente.remove();
          const p = el("p", "message-vide", "Ton compte ne répond pas pour le moment (réseau ?). ");
          p.appendChild(bouton("Réessayer", "bouton secondaire", () => { p.remove(); chargerDevoir(); }));
          conteneur.appendChild(p);
          window.addEventListener("compte-change", () => { if (p.isConnected) { p.remove(); chargerDevoir(); } }, { once: true });
          return;
        }
        if (!uid) {
          attente.remove();
          const p = el("p", "message-vide", "Connecte-toi avec ton compte pour faire la série de ton prof. ");
          const a = el("a", null, "Me connecter");
          a.href = "compte.html";
          p.appendChild(a);
          conteneur.appendChild(p);
          return;
        }
        const x = await window.Classe.lireDevoir(serie.devoir.code, serie.devoir.id);
        attente.remove();
        if (!x) { message("Cette série n'existe plus, ou tu n'es plus dans cette classe."); return; }
        // Les positions d'origine des questions gardées (une question du site retirée ne décale pas les totaux du prof)
        const brut = Array.isArray(x.contenu.elements) ? x.contenu.elements : [];
        const elements = [], rangs = [];
        brut.forEach((e, i) => {
          const p = propresElements([e && e.site ? e.site : e]);
          if (p.length) { elements.push(p[0]); rangs.push(i); }
        });
        const questions = questionsJouables(elements.slice(0, MAX), x.photos, x.id, true);
        if (titre) titre.textContent = nettoyerTitre(x.titre) || "Série de " + (x.profNom || "ton prof");
        montrer({ v: 2, devoir: x, titre: nettoyerTitre(x.titre), questions, rangs: rangs.slice(0, MAX), nbEleve: elements.filter(e => e.eleve).length, perdues: brut.length - elements.length });
      } catch (e) {
        console.error(e);
        attente.textContent = "La série ne se charge pas : vérifie ta connexion, puis recharge la page.";
      }
    }
    if (serie.devoir) { chargerDevoir(); return; }
    charger().then(r => {
      attente.remove();
      if (!r) { message("Cette série n'existe plus : elle a été supprimée, ou elle avait plus de 6 mois."); fin(); return; }
      const elements = propresElements((r.contenu.elements || []).map(e => (e && e.site ? e.site : e)));
      const perdues = (r.contenu.elements || []).length - elements.length;
      montrer({ v: 2, id: r.id, titre: nettoyerTitre(r.titre), aMoi: r.aMoi, questions: questionsJouables(elements, r.photos, r.id),
        nbEleve: elements.filter(e => e.eleve).length, perdues });
    }).catch(e => {
      console.error(e);
      attente.textContent = "La série ne se charge pas : vérifie ta connexion, puis recharge la page.";
    });
  }

  // ---------- Signaler une série d'élève ----------
  const TYPES = ["Contenu choquant ou méchant", "Photo à retirer", "Réponse fausse", "Autre"];
  function creerSignalementSerie(id, question) {
    const bloc = el("div", "signalement signalement-serie");
    const lienS = bouton("Signaler cette série", "lien-signaler", () => {
      const f = el("div", "form-signalement");
      f.appendChild(el("p", "titre-signalement", "Qu'est-ce qui ne va pas ?"));
      const types = el("div", "types-signalement");
      types.setAttribute("role", "group");
      const etat = el("p", "aide etat-signalement");
      etat.setAttribute("role", "status");
      TYPES.forEach(t => types.appendChild(bouton(t, null, async () => {
        types.querySelectorAll("button").forEach(b => { b.disabled = true; });
        etat.textContent = "Envoi…";
        try {
          await window.SeriesEnLigne.signaler(id, t, question);
          f.replaceWith(el("p", "merci-signalement", "Merci, c'est reçu. On regarde la série et on la retire si besoin."));
        } catch (e) {
          etat.textContent = e && e.code === "limite-delai" ? "Tu viens déjà d'envoyer un signalement : patiente quelques secondes."
            : e && e.code === "limite-jour" ? "Tu as déjà envoyé 10 signalements aujourd'hui. Écris-nous à opticonversion.bts@gmail.com."
            : "L'envoi n'a pas marché. Écris-nous à opticonversion.bts@gmail.com avec le lien de la série.";
          types.querySelectorAll("button").forEach(b => { b.disabled = false; });
        }
      })));
      f.append(types, bouton("Annuler", "bouton secondaire", () => f.replaceWith(lienS)), etat);
      lienS.replaceWith(f);
    });
    bloc.appendChild(lienS);
    return bloc;
  }

  // ---------- Une question d'élève dans le QCM (qcm.html, afficherQuestion) ----------
  // La mention au-dessus de l'énoncé, la photo dessous, et « Signaler cette série » sous la correction (creerSignalement)
  function habillerQuestion(q, enonceEl) {
    if (!q || !q.eleve || !enonceEl) return;
    enonceEl.before(el("p", "mention-eleve", q.prof ? "Question écrite par ton prof." : MENTION));
    if (q.photoEleve) {
      const img = el("img", "photo-eleve");
      img.src = q.photoEleve;
      img.alt = q.prof ? "Photo ajoutée par ton prof" : "Photo ajoutée par l'élève qui a écrit la question";
      enonceEl.after(img);
    }
  }

  function resumeEpreuves(questions) {
    const n = {};
    questions.forEach(q => { n[q.epreuve] = (n[q.epreuve] || 0) + 1; });
    return Object.keys(n).sort((a, b) => rang(a) - rang(b)).map(c => nomEpreuve(c) + " (" + n[c] + ")").join(", ");
  }

  // ---------- Fin de la série : « Renvoyer mon score » ----------
  function creerRenvoiScore(serie, score, total) {
    const p = el("p", "renvoi-score");
    const etat = el("span", "doux");
    etat.setAttribute("role", "status");
    const b = bouton("Renvoyer mon score", "bouton", async () => {
      // Une phrase qui va dans les deux sens : à celui qui a envoyé la série, ou à celui à qui on l'a envoyée
      const texte = "J'ai fait " + score + "/" + total + " à la série" + (serie.titre ? " « " + serie.titre + " »" : "") + ". Et toi ?";
      // Le lien de la série, pour que celui qui l'a créée puisse la refaire ou la renvoyer
      if (await partager(texte, lien(serie), etat, "Message copié : colle-le dans votre conversation.")) window.compter?.("serie-score-renvoye", "Score renvoyé à celui qui a créé la série");
    });
    p.append(b, etat);
    return p;
  }

  // ---------- Pendant une série du prof : il voit où en est l'élève (4 déc. 2026, choix de David) ----------
  // Après chaque réponse (qcm.html) : le nombre de questions faites, jamais juste ou faux. Seulement au premier essai
  // (pas de note encore), pas pour un prof qui essaie sa série. Rien à attendre (compte.js, Classe.envoyerAvancement).
  function envoyerAvancement(serie, fait, total) {
    const x = serie && serie.devoir;
    if (!x || x.estProf || x.note || !window.Classe || typeof window.Classe.envoyerAvancement !== "function") return;
    window.Classe.envoyerAvancement(x.code, x.id, fait, total);
  }

  // ---------- Fin d'une série du prof : la note du premier essai part toute seule ----------
  // Le détail pour le prof : un texte par question de SA série (dans son ordre), séparés par « | » ; vide pour une question
  // que l'élève n'a pas eue (question du site retirée depuis). null s'il n'y a rien à envoyer.
  function texteReponses(serie, detail) {
    if (!Array.isArray(detail) || !detail.length) return null;
    const nb = serie.devoir && serie.devoir.contenu && Array.isArray(serie.devoir.contenu.elements) ? serie.devoir.contenu.elements.length : detail.length;
    const parPosition = new Array(Math.min(nb, 30)).fill("");
    detail.forEach((c, i) => {
      const k = serie.rangs ? serie.rangs[i] : i;
      if (Number.isInteger(k) && k >= 0 && k < parPosition.length && typeof c === "string") parPosition[k] = c.replace(/\|/g, "").slice(0, 16);
    });
    const texte = parPosition.join("|");
    return texte.length <= 600 ? texte : null;
  }
  // serie = ce que montrer() a lancé ({ devoir, rangs, questions }) ; ratees = positions dans la série jouée.
  // arretee : série arrêtée avant la fin (rien n'est envoyé). detail : la réponse à chaque question jouée (codeReponse
  // de qcm.html), remise dans l'ordre de la série du prof par texteReponses.
  function creerEnvoiNote(serie, score, total, ratees, arretee, detail) {
    const x = serie.devoir;
    const p = el("p", "renvoi-score envoi-note");
    p.setAttribute("role", "status");
    const prof = x.profNom || "ton prof";
    if (x.estProf) { p.textContent = "Vous êtes prof de cette classe : cette note n'est pas envoyée."; return p; }
    if (x.note) { p.textContent = "Ton prof a déjà ta note du premier essai (" + x.note.score + "/" + x.note.total + ") : celle-ci n'est pas envoyée."; return p; }
    if (arretee) { p.textContent = "Série arrêtée avant la fin : ta note n'est pas envoyée. Fais-la en entier pour l'envoyer à " + prof + "."; return p; }
    p.textContent = "Envoi de ta note à " + prof + "…";
    const positions = (ratees || []).map(i => (serie.rangs ? serie.rangs[i] : i)).filter(k => Number.isInteger(k));
    window.Classe.envoyerNote(x.code, x.id, { score, total, ratees: positions, reponses: texteReponses(serie, detail) }).then(r => {
      x.note = { score, total };
      if (aFaireCache && aFaireCache.code === x.code) noterAFaire(x.code, aFaireCache.liste.filter(s => s.id !== x.id));      // faite : sa carte ne revient pas
      else oublierAFaire();
      aFaireCache = null;
      p.textContent = r === "deja" ? "Ton prof avait déjà ta note du premier essai : celle-ci n'est pas envoyée."
        : "Ta note (" + score + "/" + total + ") est envoyée à " + prof + ".";
    }).catch(e => {
      console.error(e);
      p.textContent = "Ta note n'est pas partie (connexion ?). Refais la série en entier quand tu as du réseau : elle sera envoyée.";
    });
    return p;
  }

  // ---------- « À faire pour ta classe » en haut du QCM (qcm.html, afficherEpreuves) ----------
  // Seulement pour un élève dans une classe ; les séries pas encore faites, la date limite la plus proche d'abord.
  // Ce navigateur retient la carte, pour qu'elle soit là dès l'ouverture suivante au lieu de tout pousser vers le bas quand la
  // liste arrive : telle quelle dans l'onglet (sessionStorage « a-faire ») ; après sa fermeture, seulement son titre et sa place
  // (« classe », aFaire : des lettres au hasard à la place des textes, jamais un titre de série ni un nom de prof).
  let aFaireCache = null;          // { code, t, liste } : pas de nouvelle lecture à chaque retour sur la liste des épreuves
  function noterAFaire(code, liste) {
    const classe = Coffre.lireJson("classe") || {}, bloc = carteAFaire(liste, "qcm.html");
    if (classe.code !== code) return;
    try { if (bloc) sessionStorage.setItem("a-faire", JSON.stringify({ code, html: bloc.outerHTML })); else sessionStorage.removeItem("a-faire"); } catch (e) {}
    if (bloc) bloc.querySelectorAll(".a-faire-lien").forEach(a => {
      const place = el("span", "a-faire-lien");
      a.querySelectorAll("b, small").forEach(x => place.append(el(x.localName, null, x.textContent.replace(/\p{L}/gu, "c"))));
      a.replaceWith(place);
    });
    bloc?.querySelector("ul").setAttribute("aria-hidden", "true");
    const place = bloc ? bloc.outerHTML : undefined;
    if (classe.aFaire !== place) Coffre.ecrireJson("classe", Object.assign(classe, { aFaire: place }));
  }
  function oublierAFaire() { const code = (Coffre.lireJson("classe") || {}).code; if (code) noterAFaire(code, []); }
  const aFaireConnue = classe => {
    if (!ceNavigateurEtaitConnecte()) return "";       // déconnecté depuis : la carte n'est plus pour cette personne
    let g = null;
    try { g = JSON.parse(sessionStorage.getItem("a-faire") || "null"); } catch (e) {}
    return g && g.code === classe.code ? g.html : classe.aFaire;
  };
  // La carte des séries à faire (null s'il n'y en a pas) ; page : « qcm.html » ailleurs que sur le QCM
  function carteAFaire(liste, page) {
    const aFaire = liste.filter(x => !x.note && x.nb > 0)
      .sort((a, b) => (a.limite || Infinity) - (b.limite || Infinity) || b.cree - a.cree);
    if (!aFaire.length) return null;
    const bloc = el("section", "carte a-faire-classe");
    bloc.style.gridColumn = "1 / -1";
    bloc.setAttribute("aria-labelledby", "titre-a-faire");
    const h = el("h2", null, aFaire.length > 1 ? aFaire.length + " séries à faire pour ta classe" : "Une série à faire pour ta classe");
    h.id = "titre-a-faire";
    const ul = el("ul");
    aFaire.slice(0, 5).forEach(x => {
      const li = el("li");
      const a = el("a", "a-faire-lien");
      a.href = page + "#devoir/" + x.code + "/" + x.id;
      a.appendChild(el("b", null, x.titre || "Série de " + pluriel(x.nb, "question")));
      const retard = x.limite && x.limite < Date.now();
      const info = el("small", retard ? "en-retard" : "doux", (x.profNom || "Ton prof") + (x.matiere ? " · " + nomMatiere(x.matiere) : "") + " · " + pluriel(x.nb, "question") + texteLimite(x.limite, true));
      a.appendChild(info);
      const fl = el("span", "fleche", "→");
      fl.setAttribute("aria-hidden", "true");
      a.appendChild(fl);
      li.appendChild(a);
      ul.appendChild(li);
    });
    bloc.append(h, ul);
    return bloc;
  }
  // options.page : la page des séries quand le bloc est ailleurs que sur qcm.html (accueil : "qcm.html")
  function afficherAFaire(conteneur, options) {
    const page = (options && options.page) || "", classe = Coffre.lireJson("classe") || {}, code = classe.code || "";
    if (!code) return;
    let bloc = conteneur.querySelector(".a-faire-classe");               // déjà posée par index.html
    if (!bloc) {
      conteneur.insertAdjacentHTML("beforeend", aFaireConnue(classe) || '<section class="carte a-faire-classe" hidden></section>');
      bloc = conteneur.lastElementChild;
    }
    const dire = texte => { bloc.style.minHeight = bloc.offsetHeight + "px"; bloc.replaceChildren(el("h2", null, texte)); };      // à la même place : rien ne saute
    const dessiner = liste => {
      if (!bloc.isConnected) return;
      const carte = carteAFaire(liste, page);
      if (carte) { bloc.replaceWith(carte); bloc = carte; }
      else if (!bloc.hidden) dire("Plus de série à faire pour ta classe");      // elle était là de mémoire : série faite sur un autre appareil, ou retirée par le prof
    };
    // La liste gardée s'affiche tout de suite, puis on la relit (une série que le prof vient d'envoyer doit
    // apparaître : avant le 4 déc. 2026, elle restait cachée 2 minutes). Pas de relecture à moins de 15 s d'intervalle.
    const garde = aFaireCache && aFaireCache.code === code ? aFaireCache : null;
    if (garde) dessiner(garde.liste);
    if (garde && Date.now() - garde.t < 15000) return;
    (async () => {
      const uid = await attendreCompte(navigator.onLine === false ? 500 : ceNavigateurEtaitConnecte() ? 25000 : 10000);
      if (uid === undefined) {           // la connexion n'a pas encore répondu : on relit dès qu'elle répond
        if (bloc.isConnected && bloc.querySelector("span.a-faire-lien")) dire("Ta classe : pas de connexion pour le moment");      // seulement sa place, sans ses mots
        window.addEventListener("compte-change", () => { if (bloc.isConnected && window.compteUid) charger().catch(e => console.error(e)); }, { once: true });
        return;
      }
      if (uid) await charger();
      else { oublierAFaire(); bloc.remove(); }      // connexion terminée depuis la dernière visite
    })().catch(e => console.error(e));
    async function charger() {
      const liste = await window.Classe.devoirs();
      aFaireCache = { code, t: Date.now(), liste };
      noterAFaire(code, liste);
      dessiner(liste);
    }
  }

  return { MIN, MAX, MENTION, TYPES, adresse, lien, partager, lire, afficherCreation, afficherBibliotheque, afficherReception, creerRenvoiScore,
    creerSignalementSerie, habillerQuestion, lireMesSeries, questionsJouables, creerEnvoiNote, envoyerAvancement, afficherAFaire, nomMatiere, texteLimite };
})();
