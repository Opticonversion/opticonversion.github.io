// =====================================================================
// Recherche sur tout le site (validée par David d'après notes/maquettes/recherche/maquette.html)
// ---------------------------------------------------------------------
// - Ajoute le bouton « Rechercher » dans l'en-tête (.entete), entre le logo et le menu ;
//   au téléphone (720 px et moins), une loupe ronde fixée en haut à droite, à gauche du profil.
// - Un clic, ou la touche / sur ordinateur, ouvre le panneau : thèmes du QCM, définitions,
//   questions (ordinaires et cas pratiques, jamais l'entraînement), fiches des notions et niveaux de l'Atelier.
// - Les données : celles déjà chargées par la page ; sinon epreuves.js, catalogue.js, questions-*.js,
//   definitions-*.js et traces-*.js sont chargés à la première ouverture seulement, avec les ?v= de sw.js.
//   epreuves.js déclare « const QUESTIONS » : il n'est jamais chargé deux fois.
// - L'index est construit une seule fois. Sans accents ni majuscules (« aniseiconie » trouve « Aniséiconie »).
// - Statistiques : « recherche-ouverte », une fois par ouverture. Le mot tapé n'est JAMAIS envoyé.
// Styles : classes recherche-… à la fin de style.css.
// =====================================================================
(function () {
  const entete = document.querySelector(".entete");
  if (!entete || entete.querySelector(".recherche-bouton")) return;

  const LOUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
  const ORDRE = ["U5", "U3", "U42", "U43", "U41"];                 // même ordre que les épreuves du QCM
  const COURT = { U5: "Vision", U3: "Éco", U42: "OGP", U43: "ETSO", U41: "Maths" };
  const PAR_GROUPE = 5;                                              // résultats montrés par groupe avant « Voir les N autres »
  const GROUPES = [
    { cle: "themes", titre: "Thèmes" },
    { cle: "definitions", titre: "Définitions" },
    { cle: "questions", titre: "Questions" },
    { cle: "fiches", titre: "Fiches et Atelier" }
  ];

  // ---------- Le bouton ----------
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "recherche-bouton";
  bouton.setAttribute("aria-label", "Rechercher sur le site");
  bouton.setAttribute("aria-haspopup", "dialog");
  bouton.setAttribute("aria-keyshortcuts", "/");
  bouton.innerHTML = LOUPE + '<span class="recherche-bouton-texte">Rechercher</span><kbd aria-hidden="true">/</kbd>';
  const nav = entete.querySelector("nav");
  entete.insertBefore(bouton, entete.querySelector(".lien-prof") && entete.querySelector(".lien-prof").parentNode === entete ? entete.querySelector(".lien-prof") : nav);
  bouton.addEventListener("click", () => ouvrir());

  // Au téléphone, la loupe se range juste à gauche du profil (fixé en haut à droite, largeur variable)
  const petit = matchMedia("(max-width: 720px)");
  let observe = null;
  // Sur ordinateur, le texte « Rechercher / » s'efface si l'en-tête déborde (menu, profil et « Vous êtes prof ? » déjà larges)
  function ajusterLargeur() {
    bouton.classList.remove("compacte");
    if (petit.matches) return;
    const bord = entete.getBoundingClientRect().right - parseFloat(getComputedStyle(entete).paddingRight);
    const nav = entete.querySelector("nav");
    if (nav && nav.getBoundingClientRect().right > bord + 1) bouton.classList.add("compacte");
  }
  function placerLoupe() {
    ajusterLargeur();
    const profil = document.querySelector(".entete nav a.lien-compte");
    if (profil && !observe && "ResizeObserver" in window) { observe = new ResizeObserver(placerLoupe); observe.observe(profil); }
    if (!petit.matches || !profil) { entete.style.removeProperty("--recherche-droite"); return; }
    const r = profil.getBoundingClientRect();
    if (r.width) entete.style.setProperty("--recherche-droite", Math.round(innerWidth - r.left + 6) + "px");
  }
  petit.addEventListener("change", placerLoupe);
  addEventListener("resize", placerLoupe);
  // compte.js (module) ajoute le profil après ce script : on attend qu'il soit là
  // compte.js (module) ajoute le profil et « Vous êtes prof ? » après ce script : on suit ce qui change dans l'en-tête
  placerLoupe();
  let attente = 0;
  new MutationObserver(() => { clearTimeout(attente); attente = setTimeout(placerLoupe, 30); })
    .observe(entete, { childList: true, subtree: true, characterData: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placerLoupe);

  // ---------- Texte simplifié : sans accents, sans majuscules ----------
  const simplifier = t => String(t || "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/[’‘]/g, "'").replace(/[−–—]/g, "-").replace(/\s/g, " ");
  // Même chose caractère par caractère, avec pour chaque lettre simplifiée sa place dans le texte d'origine (surlignage)
  function simplifierAvecCarte(t) {
    let s = "";
    const carte = [];
    for (let i = 0; i < t.length; i++) {
      const c = simplifier(t[i]);
      for (let k = 0; k < c.length; k++) { s += c[k]; carte.push(i); }
    }
    return { s, carte };
  }
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Fractions [[a|b]] et calculs sur plusieurs lignes : à plat, sur une ligne
  const aPlat = t => String(t || "").replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, "$1/$2").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

  function surligner(texte, mots) {
    if (!mots.length) return echapper(texte);
    const { s, carte } = simplifierAvecCarte(texte);
    const marques = new Array(texte.length).fill(false);
    for (const m of mots) {
      let i = 0, k;
      while ((k = s.indexOf(m, i)) !== -1) {
        for (let j = carte[k]; j <= carte[k + m.length - 1]; j++) marques[j] = true;
        i = k + m.length;
      }
    }
    let res = "", dedans = false;
    for (let i = 0; i < texte.length; i++) {
      if (marques[i] && !dedans) { res += "<mark>"; dedans = true; }
      if (!marques[i] && dedans) { res += "</mark>"; dedans = false; }
      res += echapper(texte[i]);
    }
    return res + (dedans ? "</mark>" : "");
  }
  // Un extrait du texte autour du premier mot trouvé (le reste est coupé par le style, en « … »)
  function extrait(texte, mots) {
    const s = simplifier(texte);
    let pos = -1;
    for (const m of mots) { const k = s.indexOf(m); if (k >= 0 && (pos < 0 || k < pos)) pos = k; }
    if (pos <= 30) return texte;
    let debut = texte.lastIndexOf(" ", pos - 22);
    debut = debut < 0 ? pos - 22 : debut + 1;
    return "… " + texte.slice(debut);
  }

  // ---------- Chargement des données (une seule fois) ----------
  const FICHIERS_SECOURS = ["questions-U41.js", "questions-U42.js", "questions-U43.js", "questions-U5.js", "questions-U3.js",
    "definitions-U41.js", "definitions-U42.js", "definitions-U43.js", "definitions-U5.js", "definitions-U3.js",
    "traces-U42.js", "traces-U43.js", "traces-U5.js"];
  const dejaLa = f => [...document.scripts].some(s => (s.getAttribute("src") || "").split("?")[0] === f);
  let chargement = null;
  function charger() {
    if (chargement) return chargement;
    chargement = (async () => {
      // Les adresses versionnées (?v=) viennent de la liste du service worker (sw.js, écrite par versionner.py)
      const versions = {};
      let fichiers = [];
      try {
        const texte = await (await fetch("sw.js")).text();
        const motif = /"((?:epreuves|catalogue)\.js|(?:questions|definitions|traces)-U\w+\.js)\?v=(\w+)"/g;
        let m;
        while ((m = motif.exec(texte))) { versions[m[1]] = m[2]; if (/-U/.test(m[1])) fichiers.push(m[1]); }
      } catch (e) {}
      if (!fichiers.length) fichiers = FICHIERS_SECOURS;
      const type = f => f.split("-")[0];
      fichiers.sort((a, b) => ["questions", "definitions", "traces"].indexOf(type(a)) - ["questions", "definitions", "traces"].indexOf(type(b)));
      const aCharger = [];
      if (typeof EPREUVES === "undefined" && !dejaLa("epreuves.js")) aCharger.push("epreuves.js");
      if (typeof Catalogue === "undefined" && !dejaLa("catalogue.js")) aCharger.push("catalogue.js");
      fichiers.forEach(f => { if (!dejaLa(f)) aCharger.push(f); });
      // async = false : les scripts s'exécutent dans l'ordre où ils sont ajoutés (epreuves.js d'abord)
      await Promise.all(aCharger.map(f => new Promise(fin => {
        const s = document.createElement("script");
        s.src = f + (versions[f] ? "?v=" + versions[f] : "");
        s.async = false;
        s.onload = s.onerror = fin;
        document.body.appendChild(s);
      })));
      return construireIndex();
    })();
    return chargement;
  }

  // ---------- L'index (construit une seule fois) ----------
  function construireIndex() {
    const index = { themes: [], definitions: [], questions: [], fiches: [] };
    if (typeof EPREUVES === "undefined" || typeof Catalogue === "undefined") return index;
    const listeDefs = typeof DEFINITIONS !== "undefined" ? DEFINITIONS : [];
    const listeTraces = typeof TRACES !== "undefined" ? TRACES : [];
    const toutes = typeof QUESTIONS !== "undefined" ? QUESTIONS : [];
    const codes = ORDRE.filter(c => EPREUVES.some(e => e.code === c)).concat(EPREUVES.map(e => e.code).filter(c => !ORDRE.includes(c)));
    const element = (groupe, epreuve, titre, texte, lien, action, sousTitre) => ({
      groupe, epreuve, titre, texte, lien, action, sousTitre,
      titreS: simplifier(titre), texteS: simplifier(texte)
    });
    const slug = t => String(t).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");      // comme generer-notions.js (fichierNotion)
    const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");

    for (const code of codes) {
      const defs = listeDefs.filter(d => d.epreuve === code);
      const termes = theme => defs.filter(d => d.theme === theme).map(d => aPlat(d.terme)).join(", ");
      // 1. Thèmes du QCM (questions ordinaires)
      const ordinaires = Catalogue.ordinaires(code);
      const themes = [...new Set(ordinaires.map(q => q.theme))];
      for (const t of themes) {
        const n = ordinaires.filter(q => q.theme === t).length;
        index.themes.push(element("themes", code, t, termes(t), "qcm.html#" + code + "/" + encodeURIComponent(t), "Faire les questions", pluriel(n, "question")));
      }
      // 2. Définitions
      for (const d of defs) {
        const texte = aPlat(d.definition) + " " + aPlat(d.explication);
        index.definitions.push(element("definitions", code, aPlat(d.terme), texte, "definitions.html#" + encodeURIComponent(d.id), "Lire", null));
      }
      // 3. Questions : ordinaires, puis les cas pratiques (un résultat par cas)
      for (const q of ordinaires) {
        const enonce = aPlat(q.question || q.consigne || "");
        if (!enonce) continue;
        index.questions.push(element("questions", code, enonce, aPlat(q.contexte), "qcm.html#" + code + "/questions:" + encodeURIComponent(q.id), "Répondre",
          q.theme + (q.difficulte ? " · " + q.difficulte : "")));
      }
      for (const c of Catalogue.cas(code)) {
        const qs = Catalogue.questionsDuCas(c.id);
        const texte = [c.contexte, ...qs.map(q => q.contexte), ...qs.map(q => q.question)].map(aPlat).join(" ");
        index.questions.push(element("questions", code, aPlat(c.titre), texte, "qcm.html#" + code + "/cas:" + encodeURIComponent(c.id), "Répondre",
          "Cas pratique · " + pluriel(qs.length, "étape")));
      }
      // 4. Fiches des notions : un thème des questions ou des définitions = une page (generer-notions.js)
      const themesNotions = [];
      toutes.filter(q => q.epreuve === code && !q.entrainement && !q.sujet).forEach(q => { if (!themesNotions.includes(q.theme)) themesNotions.push(q.theme); });
      defs.forEach(d => { if (!themesNotions.includes(d.theme)) themesNotions.push(d.theme); });
      for (const t of themesNotions) {
        index.fiches.push(element("fiches", code, "Fiche : " + t, termes(t), "notion-" + code.toLowerCase() + "-" + slug(t) + ".html", "Ouvrir",
          "Définitions et questions de la notion, sur une page"));
      }
      // … l'examen de vue, avec les mots qu'on taperait pour le trouver
      if (code === "U5") index.fiches.push(element("fiches", code, "Examen de vue", "réfracteur tête de réfraction simulateur client patient sphère brouillard cylindre croisé Jackson équilibre Worth phories addition épreuve pratique U6 U61 jury",
        "examen-de-vue.html", "Ouvrir", "Un client, un réfracteur : trouve sa correction"));
      // … et niveaux de l'Atelier des tracés
      for (const n of listeTraces.filter(x => x.epreuve === code)) {
        index.fiches.push(element("fiches", code, aPlat(n.titre), aPlat(n.chapitre) + " " + aPlat(n.consigne), "traces.html#" + encodeURIComponent(n.id), "Ouvrir",
          "Atelier des tracés" + (n.chapitre ? " · " + n.chapitre : "")));
      }
    }
    return index;
  }

  // ---------- Chercher ----------
  // Tous les mots doivent être trouvés. Classement : mot au début d'un mot du titre, puis dans le titre, puis dans le texte.
  function chercher(index, mots) {
    const res = {};
    for (const g of GROUPES) {
      const trouves = [];
      index[g.cle].forEach((el, rang) => {
        let dansTitre = true;
        for (const m of mots) {
          if (el.titreS.includes(m)) continue;
          if (el.texteS.includes(m)) { dansTitre = false; continue; }
          return;
        }
        const k = el.titreS.indexOf(mots[0]);
        const debutDeMot = k === 0 || (k > 0 && !/[a-z0-9]/.test(el.titreS[k - 1]));
        trouves.push({ el, note: (dansTitre ? 0 : 2) + (debutDeMot ? 0 : 1), rang });
      });
      trouves.sort((a, b) => a.note - b.note || a.rang - b.rang);
      res[g.cle] = trouves.map(t => ({ el: t.el, dansTitre: t.note < 2 }));
    }
    return res;
  }

  // ---------- Le panneau ----------
  let voile = null, panneau = null, champ = null, liste = null, bas = null, annonce = null;
  let ouvert = false, index = null, options = [], actif = -1, deplies = {}, prevu = 0, annonceMinuteur = 0;

  function creerPanneau() {
    voile = document.createElement("div");
    voile.className = "recherche-voile";
    voile.hidden = true;
    voile.addEventListener("click", fermer);
    panneau = document.createElement("div");
    panneau.className = "recherche-panneau";
    panneau.hidden = true;
    panneau.setAttribute("role", "dialog");
    panneau.setAttribute("aria-modal", "true");
    panneau.setAttribute("aria-label", "Rechercher sur le site");
    panneau.innerHTML =
      '<div class="recherche-champ">' + LOUPE +
        '<input type="search" id="recherche-champ" role="combobox" aria-expanded="false" aria-controls="recherche-liste" aria-autocomplete="list"' +
        ' aria-label="Rechercher un thème, une définition, une question" placeholder="Un mot, un thème, une notion…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">' +
        '<button type="button" class="recherche-fermer">Fermer</button>' +
      '</div>' +
      '<div id="recherche-liste" class="recherche-liste" role="listbox" aria-label="Résultats de la recherche"></div>' +
      '<p class="recherche-bas"></p>' +
      '<p class="visuellement-cache" role="status" aria-live="polite"></p>';
    document.body.append(voile, panneau);
    champ = panneau.querySelector("input");
    liste = panneau.querySelector(".recherche-liste");
    bas = panneau.querySelector(".recherche-bas");
    annonce = panneau.querySelector('[role="status"]');
    panneau.querySelector(".recherche-fermer").addEventListener("click", fermer);
    champ.addEventListener("input", () => { deplies = {}; prevoir(); });
    champ.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!options.length) return;
        choisir(actif < 0 ? 0 : (actif + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (options[actif]) activer(options[actif]);
      }
    });
    // Le focus reste dans le panneau : Tab tourne entre le champ et « Fermer » ; Échap ferme
    panneau.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); fermer(); return; }
      if (e.key !== "Tab") return;
      const pris = [...panneau.querySelectorAll("input, button")].filter(x => !x.hidden && x.offsetParent !== null);
      if (!pris.length) return;
      const i = pris.indexOf(document.activeElement);
      e.preventDefault();
      pris[(i + (e.shiftKey ? pris.length - 1 : 1) + pris.length) % pris.length].focus();
    });
    liste.addEventListener("mousemove", e => {
      const o = e.target.closest('[role="option"]');
      if (o && options.indexOf(o) !== actif) choisir(options.indexOf(o), true);
    });
    liste.addEventListener("click", e => {
      const o = e.target.closest('[role="option"]');
      if (!o) return;
      e.preventDefault();
      activer(o);
    });
  }

  function prevoir() {                     // on attend une courte pause dans la frappe : elle reste fluide au téléphone
    clearTimeout(prevu);
    prevu = setTimeout(afficher, 60);
  }

  function afficher() {
    const brut = champ.value.trim();
    const mots = simplifier(brut).split(" ").filter(Boolean);
    liste.innerHTML = "";
    options = []; actif = -1;
    champ.removeAttribute("aria-activedescendant");
    if (brut.length < 2) { finir(0, "Tape au moins 2 lettres : un thème, une définition, une question, un niveau de l'Atelier.", ""); return; }
    if (!index) { finir(0, "Chargement…", ""); return; }
    const res = chercher(index, mots);
    let total = 0, n = 0;
    for (const g of GROUPES) {
      const trouves = res[g.cle];
      if (!trouves.length) continue;
      total += trouves.length;
      const bloc = document.createElement("div");
      bloc.className = "recherche-groupe";
      bloc.setAttribute("role", "group");
      bloc.setAttribute("aria-labelledby", "recherche-g-" + g.cle);
      bloc.innerHTML = '<p class="recherche-groupe-titre" id="recherche-g-' + g.cle + '" role="presentation"></p>';
      bloc.firstChild.textContent = g.titre;
      const montres = deplies[g.cle] ? trouves.slice(0, 60) : trouves.slice(0, PAR_GROUPE);
      for (const { el, dansTitre } of montres) {
        const a = document.createElement("a");
        a.className = "recherche-res";
        a.href = el.lien;
        a.id = "recherche-opt-" + n++;
        a.tabIndex = -1;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        a.dataset.epreuve = el.epreuve;
        // Sous le titre : le début de la définition ; ailleurs l'info du résultat, et l'extrait où le mot a été trouvé
        const ext = () => surligner(extrait(el.texte, mots), mots);
        let sous;
        if (el.groupe === "definitions") sous = ext();
        else if (el.groupe === "fiches") sous = dansTitre ? echapper(el.sousTitre) : ext();
        else sous = echapper(el.sousTitre) + (dansTitre ? "" : " · " + ext());
        a.innerHTML = '<span class="recherche-ep">' + echapper(COURT[el.epreuve] || el.epreuve) + '</span>' +
          '<span class="recherche-txt"><span class="recherche-t">' + surligner(el.titre, mots) + '</span><span class="recherche-s">' + sous + '</span></span>' +
          '<span class="recherche-action">' + el.action + '</span>';
        bloc.appendChild(a);
        options.push(a);
      }
      if (trouves.length > montres.length) {
        const plus = document.createElement("div");
        plus.className = "recherche-plus";
        plus.id = "recherche-opt-" + n++;
        plus.setAttribute("role", "option");
        plus.setAttribute("aria-selected", "false");
        plus.dataset.groupe = g.cle;
        const reste = trouves.length - montres.length;
        plus.textContent = reste > 1 ? "Voir les " + reste + " autres" : "Voir l'autre";
        bloc.appendChild(plus);
        options.push(plus);
      }
      liste.appendChild(bloc);
    }
    if (!total) {
      finir(0, "Aucun résultat pour « " + brut + " ». Essaie un autre mot, ou un mot plus court.", "Aucun résultat");
      return;
    }
    const phrase = total + " résultat" + (total > 1 ? "s" : "");
    finir(total, phrase, phrase);
    choisir(0);
  }
  function finir(total, texteBas, texteAnnonce) {
    champ.setAttribute("aria-expanded", options.length ? "true" : "false");
    bas.textContent = texteBas;
    if (total) {
      const clavier = document.createElement("span");
      clavier.className = "recherche-clavier";
      clavier.textContent = " · flèches ↑ ↓ pour choisir, Entrée pour ouvrir";
      bas.appendChild(clavier);
    }
    clearTimeout(annonceMinuteur);
    annonceMinuteur = setTimeout(() => { annonce.textContent = texteAnnonce; }, 500);
  }

  function choisir(i, sansDefiler) {
    if (options[actif]) { options[actif].classList.remove("choisi"); options[actif].setAttribute("aria-selected", "false"); }
    actif = i;
    const o = options[i];
    if (!o) { champ.removeAttribute("aria-activedescendant"); return; }
    o.classList.add("choisi");
    o.setAttribute("aria-selected", "true");
    champ.setAttribute("aria-activedescendant", o.id);
    if (!sansDefiler) o.scrollIntoView({ block: "nearest" });
  }

  function activer(o) {
    if (o.dataset.groupe) {                    // « Voir les N autres » : le groupe s'ouvre, le choix passe au premier nouveau
      const g = o.dataset.groupe, avant = options.indexOf(o);
      deplies[g] = true;
      afficher();
      choisir(Math.min(avant, options.length - 1));
      champ.focus();
      return;
    }
    const cible = new URL(o.getAttribute("href"), location.href);
    fermer({ sansFocus: true });
    if (cible.pathname === location.pathname && cible.search === location.search) {
      // Même page : seule l'ancre change. Si elle est déjà la bonne, on relance la lecture de l'adresse.
      if (cible.hash === location.hash) dispatchEvent(new HashChangeEvent("hashchange"));
      else location.hash = cible.hash;
    } else location.href = cible.href;
  }

  // ---------- Ouvrir, fermer ----------
  function ouvrir() {
    if (ouvert) return;
    if (!panneau) creerPanneau();
    ouvert = true;
    voile.hidden = false;
    panneau.hidden = false;
    document.documentElement.classList.add("recherche-ouverte");
    bouton.setAttribute("aria-expanded", "true");
    champ.focus();
    champ.select();
    afficher();
    try { window.compter?.("recherche-ouverte", "Recherche ouverte"); } catch (e) {}
    if (!index) charger().then(ix => { index = ix; if (ouvert) afficher(); }).catch(() => { index = construireIndex(); if (ouvert) afficher(); });
  }
  function fermer(reglage) {
    if (!ouvert) return;
    ouvert = false;
    voile.hidden = true;
    panneau.hidden = true;
    document.documentElement.classList.remove("recherche-ouverte");
    bouton.setAttribute("aria-expanded", "false");
    if (!(reglage && reglage.sansFocus)) bouton.focus();
  }
  bouton.setAttribute("aria-expanded", "false");

  // La touche / ouvre la recherche (sauf pendant qu'on écrit ailleurs)
  document.addEventListener("keydown", e => {
    if (ouvert || e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || (t.closest && t.closest("input, textarea, select, [contenteditable]")))) return;
    e.preventDefault();
    ouvrir();
  });
  // Retour arrière vers une page gardée en mémoire : le panneau ne reste pas ouvert
  addEventListener("pageshow", e => { if (e.persisted) fermer({ sansFocus: true }); });
})();
