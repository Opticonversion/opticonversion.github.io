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
//   { brouillon: { titre, elements, photos, id }, liste: [{ titre, ids, le } (version 1) | { titre, id, nb, le } (version 2)] }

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
  const sansAccents = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const enonceSite = q => String(q.question || "").replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, "$1/$2");   // fractions [[a|b]] → a/b
  const nomEpreuve = code => { const e = EPREUVES.find(x => x.code === code); return e ? (e.court || e.nom) : code; };
  const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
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
  // Les éléments d'une série : "U5-012" (question du site) ou { eleve: {…} }. Les inconnus sont retirés.
  function propresElements(liste, ids) {
    ids = ids || tableIds();
    return (Array.isArray(liste) ? liste : []).map(e => {
      if (typeof e === "string") return ids.has(e) ? e : null;
      if (e && typeof e.site === "string") return ids.has(e.site) ? e.site : null;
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
    if (parties[0] !== "serie") return null;
    if (parties[1] === "essai") return { v: 2, essai: true, aCharger: true };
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
  function questionsJouables(elements, photos, serieId) {
    const ids = tableIds();
    let k = 0;
    return elements.map(e => {
      if (typeof e === "string") return ids.get(e) || null;
      const q = e.eleve;
      k++;
      return {
        id: "eleve:" + (serieId || "essai") + ":" + k, epreuve: "", theme: "Question d'un élève",
        question: q.enonce, choix: q.choix.slice(), bonne: q.bonne,
        explication: q.explication || "Pas d'explication : demande-la à la personne qui a écrit la question.",
        eleve: true, serieId: serieId || null, photoEleve: q.photo && photos && photos[q.photo] ? photos[q.photo] : null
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

  // ---------- Mes séries (ce navigateur) ----------
  let brouillonEnMemoire = null;          // les photos du brouillon, si le navigateur n'a pas la place de les garder
  function lireMesSeries() {
    let d = null;
    try { d = JSON.parse(Coffre.lireTexte(CLE) || "null"); } catch (e) {}
    const ids = tableIds();
    const b = d && d.brouillon ? d.brouillon : {};
    const elements = propresElements(Array.isArray(b.elements) ? b.elements : b.ids, ids);   // b.ids : brouillon de la version 1
    const photos = {};
    elements.forEach(e => { const p = e.eleve && e.eleve.photo; if (p && b.photos && typeof b.photos[p] === "string") photos[p] = b.photos[p]; });
    const brouillon = { titre: nettoyerTitre(b.titre), elements, photos, id: typeof b.id === "string" && /^[a-z0-9]{8}$/.test(b.id) ? b.id : null };
    if (brouillonEnMemoire && brouillonEnMemoire.elements.length === elements.length) Object.assign(brouillon.photos, brouillonEnMemoire.photos);
    const liste = (d && Array.isArray(d.liste) ? d.liste : []).map(s => {
      const le = s && typeof s.le === "string" ? s.le : "";
      if (s && typeof s.id === "string" && /^[a-z0-9]{8}$/.test(s.id)) return { titre: nettoyerTitre(s.titre), id: s.id, nb: Number(s.nb) || 0, le };
      const sIds = (s && Array.isArray(s.ids) ? s.ids : []).filter(id => ids.has(id)).slice(0, MAX);
      return sIds.length ? { titre: nettoyerTitre(s && s.titre), ids: sIds, le } : null;
    }).filter(Boolean).slice(0, GARDEES);
    return { brouillon, liste };
  }
  function ecrireMesSeries(d) {
    brouillonEnMemoire = d.brouillon;
    const texte = JSON.stringify(d);
    Coffre.ecrireTexte(CLE, texte);
    // Plus de place (photos) : on garde au moins le texte ; les photos restent dans cet onglet
    if (Coffre.lireTexte(CLE) !== texte) Coffre.ecrireTexte(CLE, JSON.stringify(Object.assign({}, d, { brouillon: Object.assign({}, d.brouillon, { photos: {} }) })));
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
  function afficherCreation(conteneur) {
    const d = lireMesSeries();
    const etat = { titre: d.brouillon.titre, elements: d.brouillon.elements.slice(), photos: Object.assign({}, d.brouillon.photos),
      id: d.brouillon.id, epreuve: null, theme: "", cherche: "", montrees: PAR_PAGE };
    const table = tableIds();
    const derniere = etat.elements.slice().reverse().find(e => typeof e === "string");
    etat.epreuve = derniere ? table.get(derniere).epreuve : epreuvesTriees()[0].code;
    const photosUtiles = () => { const p = {}; etat.elements.forEach(e => { const x = e.eleve && e.eleve.photo; if (x && etat.photos[x]) p[x] = etat.photos[x]; }); return p; };
    const sauver = () => { const m = lireMesSeries(); m.brouillon = { titre: etat.titre, elements: etat.elements, photos: photosUtiles(), id: etat.id }; ecrireMesSeries(m); };
    const ids = () => etat.elements.filter(e => typeof e === "string");

    conteneur.innerHTML = "";
    conteneur.className = "creer-serie";
    conteneur.appendChild(el("p", "creer-aide", "De " + MIN + " à " + MAX + " questions, dans l'ordre où ton pote les fera. Coche des questions du site, mélange les épreuves si tu veux, et écris les tiennes."));

    // Titre
    const blocTitre = el("p", "creer-titre");
    const lab = el("label", null, "Titre de la série ");
    lab.htmlFor = "serie-titre";
    lab.appendChild(el("small", "doux", "(facultatif)"));
    const champTitre = el("input");
    Object.assign(champTitre, { id: "serie-titre", type: "text", maxLength: TITRE_MAX, placeholder: "Révisions du jeudi", autocomplete: "off", value: etat.titre });
    champTitre.oninput = () => { etat.titre = nettoyerTitre(champTitre.value); sauver(); majSerie(); };
    blocTitre.append(lab, champTitre);
    conteneur.appendChild(blocTitre);

    // ----- Écrire ses questions (compte obligatoire) -----
    const blocEcrire = el("section", "creer-ecrire");
    conteneur.appendChild(blocEcrire);

    // ----- Choisir des questions du site -----
    conteneur.appendChild(el("h2", "creer-sous-titre", "Questions du site"));
    const choixEp = el("fieldset", "choix-pastilles creer-epreuves");
    choixEp.appendChild(el("legend", null, "Épreuve"));
    epreuvesTriees().forEach(e => {
      const l = el("label");
      const r = el("input");
      r.type = "radio"; r.name = "serie-epreuve"; r.value = e.code; r.checked = e.code === etat.epreuve;
      r.onchange = () => { etat.epreuve = e.code; etat.theme = ""; etat.montrees = PAR_PAGE; remplirThemes(); afficherListe(); };
      const s = el("span", null, e.code);
      s.title = e.nom;
      l.append(r, s);
      choixEp.appendChild(l);
    });
    conteneur.appendChild(choixEp);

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
    conteneur.appendChild(filtres);

    const compteListe = el("p", "creer-compte doux");
    compteListe.setAttribute("aria-live", "polite");
    const liste = el("ul", "creer-liste");
    const plus = bouton("", "bouton secondaire creer-plus", () => { etat.montrees += PAR_PAGE; afficherListe(); });
    conteneur.append(compteListe, liste, plus);

    // ----- Ta série (dans l'ordre), puis la barre collante : nombre, Essayer, Envoyer -----
    const blocSerie = el("details", "creer-ma-serie");
    const resume = el("summary");
    const ordre = el("ol", "creer-ordre");
    const vider = bouton("Tout retirer, pour une nouvelle série", "lien-correction", () => {
      etat.elements = []; etat.titre = ""; etat.photos = {}; etat.id = null; champTitre.value = "";
      sauver(); afficherListe(); majSerie(); champTitre.focus();
    });
    blocSerie.append(resume, ordre, vider);
    conteneur.appendChild(blocSerie);

    const barre = el("div", "creer-barre");
    const nb = el("p", "creer-nb");
    nb.setAttribute("aria-live", "polite");
    const essayer = el("a", "bouton secondaire", "Essayer");
    const envoyer = el("button", "bouton");
    envoyer.innerHTML = 'Envoyer<span class="creer-mot-long"> à un pote</span>';
    envoyer.type = "button";
    const etatEnvoi = el("p", "creer-etat doux");
    etatEnvoi.setAttribute("role", "status");
    barre.append(nb, essayer, envoyer);
    conteneur.append(barre, etatEnvoi);

    const MESSAGES = {
      compte: "Pour envoyer une série avec tes propres questions, connecte-toi d'abord (profil, en haut).",
      reseau: "Pas de connexion pour l'instant : réessaie dans un moment.",
      "trop-de-series": "Tu as déjà 20 séries en ligne : supprimes-en une dans « Tes séries envoyées ».",
      "trop-long": "La série est trop longue : raccourcis quelques questions.",
      introuvable: "Cette série n'existe plus en ligne : elle sera envoyée comme une nouvelle série."
    };
    envoyer.onclick = async () => {
      if (etat.elements.length < MIN) return;
      etatEnvoi.textContent = "";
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
        afficherMesSeries();
        if (parti) window.compter?.("serie-creee", "Série créée et envoyée à un pote");
      }
    };

    const mesSeries = el("section", "creer-mes-series");
    conteneur.appendChild(mesSeries);

    // ----- Le formulaire d'une question d'élève -----
    // index : position dans etat.elements pour modifier, null pour en ajouter une
    function afficherEcrire() {
      blocEcrire.innerHTML = "";
      blocEcrire.appendChild(el("h2", "creer-sous-titre", "Tes questions"));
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
      f.appendChild(el("h3", null, ancien ? "Modifier ta question" : "Ta question"));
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
      const en = champ("textarea", "eleve-enonce", "Énoncé", LIM.enonce, ancien && ancien.enonce);
      f.appendChild(en.p);
      const groupe = el("fieldset", "creer-choix");
      groupe.appendChild(el("legend", null, "Les 4 choix (coche la bonne réponse)"));
      const champsChoix = [], radios = [];
      for (let i = 0; i < 4; i++) {
        const ligne = el("div", "creer-choix-ligne");
        const r = el("input");
        r.type = "radio"; r.name = "eleve-bonne"; r.value = String(i); r.id = "eleve-bonne-" + i;
        r.checked = ancien ? ancien.bonne === i : false;
        r.setAttribute("aria-label", "Bonne réponse : choix " + "ABCD"[i]);
        const c = el("input");
        c.type = "text"; c.maxLength = LIM.choix; c.id = "eleve-choix-" + i; c.autocomplete = "off";
        c.value = ancien ? ancien.choix[i] : "";
        c.setAttribute("aria-label", "Choix " + "ABCD"[i]);
        c.placeholder = "Choix " + "ABCD"[i];
        ligne.append(r, c);
        groupe.appendChild(ligne);
        champsChoix.push(c); radios.push(r);
      }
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
          etatPhoto.textContent = e && e.message === "pas-image" ? "Ce fichier n'est pas une image." : "Cette photo ne passe pas : essaie une autre image.";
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
          erreur.textContent = !propreTexte(en.c.value, LIM.enonce) ? "Écris l'énoncé." : champsChoix.some(c => !c.value.trim()) ? "Remplis les 4 choix." : "Coche la bonne réponse.";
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
        blocSerie.open = true;
        etatEnvoi.textContent = ancien ? "Question modifiée." : "Question ajoutée à ta série.";
      };
      blocEcrire.innerHTML = "";
      blocEcrire.appendChild(f);
      f.scrollIntoView({ behavior: "smooth", block: "start" });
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
        const t = el("span", "creer-texte");
        t.appendChild(el("span", "creer-enonce", enonceSite(q)));
        t.appendChild(el("small", "doux", q.theme + (q.type === "calcul" || q.type === "pose" ? " · calcul" : "") + (q.difficulte ? " · " + q.difficulte : "")));
        l.append(c, t);
        li.appendChild(l);
        liste.appendChild(li);
      });
      compteListe.textContent = qs.length === 0 ? "Aucune question ne contient ces mots." : pluriel(qs.length, "question") + (qs.length > etat.montrees ? ", " + etat.montrees + " affichées" : "");
      plus.hidden = qs.length <= etat.montrees;
      plus.textContent = "Afficher " + Math.min(PAR_PAGE, qs.length - etat.montrees) + " de plus";
    }

    function majSerie() {
      const n = etat.elements.length, enLigne = aDesQuestionsEleve(etat.elements);
      nb.textContent = n === 0 ? "Aucune question" : pluriel(n, "question") + (n < MIN ? " · encore " + (MIN - n) + " au moins" : n >= MAX ? " · c'est le maximum" : "");
      barre.hidden = n === 0;
      envoyer.disabled = n < MIN;
      essayer.hidden = n < MIN;
      essayer.href = n < MIN ? "#creer" : enLigne ? "#serie/essai" : "#" + adresse({ titre: etat.titre, ids: ids() });
      resume.textContent = "Ta série dans l'ordre (" + n + ")";
      blocSerie.hidden = n === 0;
      ordre.innerHTML = "";
      etat.elements.forEach((e, i) => {
        const li = el("li");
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
          li.appendChild(el("small", "doux", q.epreuve + " · " + q.theme));
        } else {
          li.appendChild(el("span", "creer-enonce", e.eleve.enonce));
          li.appendChild(el("small", "doux", "Ta question" + (e.eleve.photo ? " · avec photo" : "")));
          if (window.compteUid) lienAction("Modifier", "Modifier la question " + (i + 1), () => ouvrirFormulaire(i));
        }
        lienAction("Monter", "Monter la question " + (i + 1), () => { etat.elements.splice(i - 1, 0, etat.elements.splice(i, 1)[0]); sauver(); majSerie(); }, i === 0);
        lienAction("Retirer", "Retirer la question " + (i + 1), () => { etat.elements.splice(i, 1); sauver(); afficherListe(); majSerie(); });
        li.appendChild(actions);
        ordre.appendChild(li);
      });
      // Les cases de la liste suivent (une case décochée depuis « Ta série », plus de place quand on atteint 30)
      liste.querySelectorAll("input[type=checkbox]").forEach(c => {
        c.checked = etat.elements.includes(c.value);
        c.disabled = !c.checked && n >= MAX;
      });
      const ouvrir = blocEcrire.querySelector(":scope > .bouton");
      if (ouvrir) ouvrir.disabled = n >= MAX;
    }

    function afficherMesSeries() {
      const m = lireMesSeries();
      mesSeries.innerHTML = "";
      if (!m.liste.length) { mesSeries.hidden = true; return; }
      mesSeries.hidden = false;
      mesSeries.appendChild(el("h2", null, "Tes séries envoyées"));
      const ul = el("ul");
      m.liste.forEach(s => {
        const li = el("li");
        const texte = el("p");
        const n = s.id ? s.nb : s.ids.length;
        texte.appendChild(el("b", null, s.titre || "Série sans titre"));
        texte.appendChild(el("small", "doux", pluriel(n, "question") + (s.id ? " · avec tes questions" : "") + (s.le ? " · le " + s.le.split("-").reverse().join("/") : "")));
        const actions = el("p", "creer-ordre-actions");
        const statut = el("span", "doux");
        statut.setAttribute("role", "status");
        actions.appendChild(bouton("Renvoyer le lien", "lien-correction", () =>
          partager((s.titre ? "« " + s.titre + " » : " : "") + "ma série de " + n + " questions.", lien(s), statut, "Lien copié.")));
        actions.appendChild(bouton("Modifier", "lien-correction", async () => {
          if (!s.id) {
            etat.titre = s.titre; etat.elements = s.ids.slice(); etat.photos = {}; etat.id = null;
          } else {
            statut.textContent = "Chargement…";
            let r = null;
            try { r = window.SeriesEnLigne ? await window.SeriesEnLigne.lire(s.id) : null; } catch (e) { statut.textContent = MESSAGES.reseau; return; }
            if (!r || !r.aMoi) { statut.textContent = r ? "Connecte-toi avec le compte qui a créé cette série." : "Cette série n'existe plus en ligne."; if (!r) oublierEnvoyee(s.id); return; }
            etat.titre = nettoyerTitre(r.titre); etat.elements = propresElements(r.contenu.elements, table); etat.photos = r.photos; etat.id = s.id;
            statut.textContent = "";
          }
          champTitre.value = etat.titre;
          sauver(); afficherListe(); majSerie();
          blocSerie.open = true;
          champTitre.focus();
        }));
        if (s.id) {
          let confirmer = false;
          const sup = bouton("Supprimer", "lien-correction", async () => {
            if (!confirmer) { confirmer = true; sup.textContent = "Supprimer pour de bon ?"; return; }
            sup.disabled = true;
            try {
              await window.SeriesEnLigne.supprimer(s.id);
              oublierEnvoyee(s.id);
              if (etat.id === s.id) etat.id = null;
              afficherMesSeries();
            } catch (e) {
              console.error(e);
              statut.textContent = e && e.code === "not-found" ? "" : "La suppression n'a pas marché. Réessaie connecté avec le compte qui l'a créée.";
              sup.disabled = false;
            }
          });
          actions.appendChild(sup);
        }
        actions.appendChild(statut);
        li.append(texte, actions);
        ul.appendChild(li);
      });
      mesSeries.appendChild(ul);
    }

    // Le compte arrive après l'affichage (compte.js se charge en dernier) : la partie « Tes questions » suit
    window.addEventListener("compte-change", () => { if (conteneur.isConnected && !blocEcrire.querySelector("form")) { afficherEcrire(); majSerie(); } });

    afficherEcrire();
    remplirThemes();
    afficherListe();
    majSerie();
    afficherMesSeries();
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
      const autre = el("p", "recue-autre");
      const a = el("a", "lien-correction", "Créer ma propre série");
      a.href = "#creer";
      autre.appendChild(a);
      conteneur.appendChild(autre);
    };
    const montrer = s => {
      if (!s.questions.length) { message("Ce lien ne contient aucune question. Il a peut-être été coupé en le copiant : demande-le à nouveau."); fin(); return; }
      if (s.titre && titre) titre.textContent = s.titre;
      const carte = el("div", "carte recue-carte");
      const site = s.questions.filter(q => !q.eleve);
      const n = s.questions.length;
      carte.appendChild(el("p", null, pluriel(n, "question") + (s.essai ? " : c'est ta série, telle que ton pote la verra." :
        (site.length ? " : " + resumeEpreuves(site) + (s.nbEleve ? ", et " + s.nbEleve + " écrite" + (s.nbEleve > 1 ? "s" : "") + " par ton pote" : "") + "." : " écrite" + (n > 1 ? "s" : "") + " par ton pote."))));
      if (s.perdues) carte.appendChild(el("p", "doux", pluriel(s.perdues, "question") + " de la série n'existe" + (s.perdues > 1 ? "nt" : "") + " plus sur le site."));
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
    if (!serie.aCharger) { montrer(serie); return; }
    if (serie.essai) {
      const b = lireMesSeries().brouillon;
      if (titre) titre.textContent = b.titre || "Ta série";
      montrer({ v: 2, essai: true, titre: b.titre, questions: questionsJouables(b.elements, b.photos, null), nbEleve: b.elements.filter(e => typeof e === "object").length, perdues: 0 });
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
    charger().then(r => {
      attente.remove();
      if (!r) { message("Cette série n'existe plus : elle a été supprimée, ou elle avait plus de 6 mois."); fin(); return; }
      const elements = propresElements((r.contenu.elements || []).map(e => (e && e.site ? e.site : e)));
      const perdues = (r.contenu.elements || []).length - elements.length;
      montrer({ v: 2, id: r.id, titre: nettoyerTitre(r.titre), aMoi: r.aMoi, questions: questionsJouables(elements, r.photos, r.id),
        nbEleve: elements.filter(e => typeof e === "object").length, perdues });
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
    enonceEl.before(el("p", "mention-eleve", MENTION));
    if (q.photoEleve) {
      const img = el("img", "photo-eleve");
      img.src = q.photoEleve;
      img.alt = "Photo ajoutée par l'élève qui a écrit la question";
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
      const texte = score + "/" + total + " sur ta série" + (serie.titre ? " « " + serie.titre + " »" : "") + ".";
      // Le lien de la série, pour que celui qui l'a créée puisse la refaire ou la renvoyer
      if (await partager(texte, lien(serie), etat, "Message copié : colle-le dans votre conversation.")) window.compter?.("serie-score-renvoye", "Score renvoyé à celui qui a créé la série");
    });
    p.append(b, etat);
    return p;
  }

  return { MIN, MAX, MENTION, TYPES, adresse, lien, lire, afficherCreation, afficherReception, creerRenvoiScore,
    creerSignalementSerie, habillerQuestion, lireMesSeries, questionsJouables };
})();
