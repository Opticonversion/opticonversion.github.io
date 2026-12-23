// =====================================================================
// DÉFINITIONS (page definitions.html)
// ---------------------------------------------------------------------
// Les définitions viennent des fichiers definitions-XX.js (liste DEFINITIONS,
// déclarée dans epreuves.js). Chaque définition : id, epreuve, theme, terme,
// definition (seulement la phrase à réciter), explication (facultative : le complément pour comprendre, affiché
// plus petit, jamais à réciter), sessions (années où elle est tombée ; [] = probable), et
// indispensable: true pour les définitions « à savoir par cœur » : elles passent
// en tête de liste, en or, ont leur filtre et sont proposées en premier en révision.
// Mode révision : la carte montre le terme, l'élève récite, la retourne et se note.
// Les tiroirs (boîte de Leitner) : une carte « à revoir » va dans le tiroir 1 et revient quelques cartes plus loin
// (RETOUR_CARTE), jusqu'à ce qu'elle soit sue ; une carte sue monte d'un tiroir. Trois tiroirs seulement, pour que ça aille vite :
// à revoir (tout de suite), demain (1 jour de repos), acquis (elle repasse au bout de 3 jours, pour vérifier).
// Un tour = 10 cartes (TOUR). Au dos, les mots attendus par le jury en gras (definitions-mots.js) et parfois un schéma
// (definitions-schemas.js). La carte retournée se glisse au doigt. « À l'envers » : la définition d'abord, le mot à retrouver.
// À la fin d'un tour, un exercice : pour un terme, choisir la bonne définition parmi quatre cartes.
// Mémoire : localStorage « definitions » = { "D-U5-001": { s: 1 (je savais) ou 0 (à revoir), t: horodatage, b: tiroir 1 à 5 } }
// Synchronisée avec le compte élève (coffre.js, champ « definitions ») : pour chaque carte, la plus récente gagne entre appareils.
// Une réponse annulée garde l'heure de l'annulation (m) ; sur une carte jamais vue, elle laisse { m } seul (sans s), que la
// page lit comme « pas encore vue » : ainsi la réponse annulée ne revient pas d'un autre appareil.
// Révision en cours : localStorage « definitions-seances » = { "U42": { pile: [ids qui restent], toutes: [ids], sues1, ratees: [ids], depart: [sues, acquises] } }.
// Une révision quittée (changement de matière, « Arrêter », page fermée) reste en pause : la page de sa matière
// propose de la reprendre là où l'élève s'était arrêté.
// =====================================================================

(function () {
  const $ = id => document.getElementById(id);
  const DEFS = typeof DEFINITIONS !== "undefined" ? DEFINITIONS : [];

  // ---------------- Mémoire de révision ----------------
  // lireBrut : tout ce qui est rangé (pour réécrire) ; lireMemoire : les cartes vues seulement (sans les { m } d'une annulation)
  const lireBrut = () => { try { const m = JSON.parse(localStorage.getItem("definitions") || "{}"); return m && typeof m === "object" && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } };
  const lireMemoire = () => { const m = lireBrut(); for (const id in m) if (!m[id] || m[id].s === undefined) delete m[id]; return m; };
  // Prévient compte.js qu'il y a du nouveau à envoyer en ligne (synchronisation un peu plus tard)
  const signaler = () => { try { window.dispatchEvent(new Event("progression-modifiee")); } catch (e) {} };
  // Une synchronisation (compte.js) a apporté les cartes d'un autre appareil : la liste est redessinée si elle est à l'écran
  window.addEventListener("progression-synchronisee", e => { if (e.detail && e.detail.change && !$("ecran-liste").hidden) afficherListe(); });
  // Les tiroirs : trois seulement, pour qu'une définition soit acquise vite (deux bonnes réponses, sur deux jours).
  // Tiroir 1 : à revoir tout de suite. Tiroir 2 : revient demain. Tiroir 3 : acquis, repasse au bout de 3 jours.
  // Pour changer le rythme, il suffit de changer « jours » (ou d'ajouter un tiroir à la liste).
  const TIROIRS = [null, { nom: "à revoir", jours: 0 }, { nom: "sues une fois", jours: 1 }, { nom: "acquises", jours: 3 }];
  const DERNIER = TIROIRS.length - 1;
  // Le tiroir d'une carte (0 = pas encore vue). Les anciennes notes n'ont pas de tiroir : sue = 2, à revoir = 1.
  const tiroirDe = etat => (!etat ? 0 : etat.b >= 1 ? Math.min(DERNIER, etat.b) : etat.s ? 2 : 1);
  // Une carte est « à voir » si elle est nouvelle, dans le tiroir 1, ou si son repos est fini
  const aVoir = (etat, maintenant) => tiroirDe(etat) <= 1 || maintenant - (etat.t || 0) >= TIROIRS[tiroirDe(etat)].jours * 86400000;
  function noter(id, savait) {
    const m = lireBrut();
    const b = savait ? Math.min(DERNIER, Math.max(1, tiroirDe(m[id] && m[id].s !== undefined ? m[id] : null)) + 1) : 1;      // sue : un tiroir de plus ; à revoir : retour au tiroir 1
    m[id] = { s: savait ? 1 : 0, t: Date.now(), b };
    try { localStorage.setItem("definitions", JSON.stringify(m)); } catch (e) {}
    signaler();
  }

  // Les mots attendus par le jury (definitions-mots.js) : en gras au dos de la carte. Même typographie que ecrireTexteMath.
  const MOTS = typeof DEFINITIONS_MOTS !== "undefined" ? DEFINITIONS_MOTS : {};
  const motsDe = d => MOTS[d.id] || [];
  function ecrireAvecMots(el, d) {
    const modele = document.createElement("span"), lire = t => ecrireTexteMath(modele, t).textContent;
    const texte = lire(d.definition), pris = [];
    motsDe(d).map(lire).forEach(mot => {
      let i = texte.indexOf(mot);
      while (i >= 0 && pris.some(p => i < p[1] && i + mot.length > p[0])) i = texte.indexOf(mot, i + 1);
      if (i >= 0) pris.push([i, i + mot.length]);
    });
    el.replaceChildren();
    let fin = 0;
    pris.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => {
      const fort = document.createElement("strong");
      fort.className = "mot-attendu"; fort.textContent = texte.slice(a, b);
      el.append(texte.slice(fin, a), fort); fin = b;
    });
    el.append(texte.slice(fin));
  }
  // Les cartes à l'envers (la définition d'abord) : jamais une définition qui donne son propre mot, ni un terme qui réunit
  // deux ou trois notions (« Direct et inverse »). Les mots passe-partout ci-dessous ne donnent pas la réponse.
  const PASSE_PARTOUT = /^(lentille|souple|rigide|vision|corneenne|pression|cylindre|binoculaire|liaison|champ|diaphragme|lunette|systeme|plans|verre|lumiere|nombre|difference|angle|faisceau|schema|mouvement|distance|principale|equation|droite|probabilite|valeur|suite|commerce|entreprise|contrat|larmes|indice|image|entre)s?$/;
  function reversible(d) {
    const plat = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const terme = d.terme.replace(/\(.*?\)/g, ""), definition = plat(d.definition);
    if (/ et | \/ |,/.test(terme)) return false;
    const mots = (plat(terme).match(/[a-z]{5,}/g) || []).filter(x => !PASSE_PARTOUT.test(x));
    const sigles = d.terme.match(/\b[A-Z][A-Za-z]*[A-Z]\b/g) || [];
    return !mots.some(x => new RegExp("\\b" + x.slice(0, 6)).test(definition)) && !sigles.some(x => new RegExp("\\b" + x + "\\b").test(d.definition));
  }

  // ---------------- État de l'affichage ----------------
  const NOMS = { U41: "Maths", U42: "OGP", U43: "ETSO", U5: "Vision", U3: "Éco" };      // les noms courts des matières
  const nomCourt = code => NOMS[code] || code;
  const epreuvesAvecDefs = EPREUVES.filter(e => DEFS.some(d => d.epreuve === e.code));
  let epreuve = null, theme = "Tous", recherche = "", tombeesSeules = false;
  const parCoeur = d => d.indispensable === true;
  const MENTION = "À savoir par cœur";
  // Toute la matière affichée : la liste se replie par thème. Les thèmes ouverts le restent tant qu'on est sur la page.
  const themesOuverts = new Set();

  // Lecture de l'adresse : definitions.html#U5 ou #U5/Réfraction ; #D-U5-027 = une définition précise
  // (liens de la recherche du site, recherche.js) : sa matière et son thème s'ouvrent, la page descend jusqu'à elle.
  const veutReviser = location.hash === "#reviser";        // lu avant que la liste ne réécrive l'adresse
  const defDeLAdresse = () => /^#D-/.test(location.hash) ? DEFS.find(d => d.id === decodeURIComponent(location.hash.slice(1))) : null;
  {
    const d = defDeLAdresse();
    const [code, th] = location.hash.slice(1).split("/");
    if (d) { epreuve = d.epreuve; theme = d.theme; }
    else if (epreuvesAvecDefs.some(e => e.code === code)) { epreuve = code; if (th) theme = decodeURIComponent(th); }
  }
  // Sans épreuve dans l'adresse : celle de la dernière carte révisée (mémoire « definitions »), sinon U5, la plus
  // demandée à l'écrit (coef 6) ; jamais U41 (Maths, CCF) par défaut, juste parce qu'elle est la première de la liste
  if (!epreuve && epreuvesAvecDefs.length) epreuve = epreuveDeLEleve();
  function epreuveDeLEleve() {
    const m = lireMemoire();
    let derniere = null, t = 0;
    for (const id in m) {
      const d = m[id] && m[id].t > t ? DEFS.find(x => x.id === id) : null;
      if (d && epreuvesAvecDefs.some(e => e.code === d.epreuve)) { derniere = d.epreuve; t = m[id].t; }
    }
    return derniere || (epreuvesAvecDefs.some(e => e.code === "U5") ? "U5" : epreuvesAvecDefs[0].code);
  }

  // Recherche sans tenir compte des accents ni des majuscules
  const simplifier = t => String(t).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Surligne le mot cherché dans un texte (en ignorant les accents)
  const avecMath = t => typeof t === "string" && (t.indexOf("[[") >= 0 || t.indexOf("\n") >= 0);
  function surligner(texte) {
    const q = simplifier(recherche.trim());
    if (q.length < 2) return echapper(texte);
    // Le texte simplifié lettre par lettre, et pour chaque lettre sa place dans le texte d'origine (« œ » donne
    // « oe » : deux lettres pour une), pour surligner le bon morceau du texte d'origine
    let simple = "";
    const origine = [];
    for (let j = 0; j < texte.length; j++) for (const c of simplifier(texte[j])) { simple += c; origine.push(j); }
    let res = "", i = 0, s = 0, k;
    while ((k = simple.indexOf(q, s)) !== -1) {
      const debut = origine[k], fin = origine[k + q.length - 1] + 1;
      res += echapper(texte.slice(i, debut)) + "<mark>" + echapper(texte.slice(debut, fin)) + "</mark>";
      i = fin; s = k + q.length;
      while (s < origine.length && origine[s] < i) s++;
    }
    return res + echapper(texte.slice(i));
  }

  const defsEpreuve = () => DEFS.filter(d => d.epreuve === epreuve);
  // Les définitions de la matière qui passent la recherche et les filtres, tous thèmes confondus
  function defsFiltrees() {
    const q = simplifier(recherche.trim());
    return defsEpreuve().filter(d =>
      (!tombeesSeules || (Array.isArray(d.sessions) && d.sessions.length > 0)) &&
      (!q || simplifier(d.terme + " " + d.definition + " " + (d.explication || "") + " " + d.theme).includes(q)));
  }
  const filtresActifs = () => !!recherche.trim() || tombeesSeules;
  function defsAffichees() {
    const q = simplifier(recherche.trim());
    const defs = defsEpreuve().filter(d =>
      (theme === "Tous" || d.theme === theme) &&
      (!tombeesSeules || (Array.isArray(d.sessions) && d.sessions.length > 0)) &&
      (!q || simplifier(d.terme + " " + d.definition + " " + (d.explication || "") + " " + d.theme).includes(q)));
    // Les « à savoir par cœur » d'abord, les autres ensuite (l'ordre du fichier est gardé dans chaque groupe)
    return defs.filter(parCoeur).concat(defs.filter(d => !parCoeur(d)));
  }
  // La mention dorée « À savoir par cœur » (une étoile dessinée, puis le texte)
  function mentionParCoeur() {
    const s = document.createElement("span");
    s.className = "def-coeur";
    s.innerHTML = '<span class="ico i-etoile" aria-hidden="true"></span>';
    s.append(MENTION);
    return s;
  }
  // « ★ Tombée en 2022 » : seulement pour une définition déjà demandée au BTS (plus de « Pas encore tombée »
  // ni de « Sert dans le sujet… » depuis la page simplifiée du 11 déc. 2026 ; le champ utilise reste dans les données)
  function badge(d) {
    if (!Array.isArray(d.sessions) || !d.sessions.length) return null;
    const s = document.createElement("span");
    s.className = "def-badge tombee";
    s.textContent = "★ Tombée en " + d.sessions.slice().sort().join(", ");
    s.title = "Déjà demandée au BTS";
    return s;
  }

  // ---------------- Les onglets d'épreuves et de thèmes ----------------
  function afficherEpreuves() {
    const zone = $("def-epreuves");
    zone.innerHTML = "";
    Catalogue.epreuves().forEach(e => {
      const n = DEFS.filter(d => d.epreuve === e.code).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "def-epreuve" + (e.code === epreuve ? " actif" : "");
      b.dataset.epreuve = e.code;
      b.setAttribute("aria-pressed", e.code === epreuve);
      b.setAttribute("aria-label", e.nom + (n ? ", " + n + " définitions" : ", bientôt"));
      b.disabled = n === 0;
      b.innerHTML = '<b></b><span></span>';
      b.querySelector("b").textContent = nomCourt(e.code);
      b.querySelector("span").innerHTML = n ? n + '<span class="def-mot"> définitions</span>' : "bientôt";
      b.title = e.nom;
      // Changer de matière mène toujours à la page de cette matière, même en pleine révision :
      // la révision en cours est déjà gardée (voir garderSeance), l'élève la reprendra en revenant.
      b.onclick = () => {
        epreuve = e.code; theme = "Tous"; majAdresse();
        $("ecran-revision").hidden = true; $("ecran-exercice").hidden = true; $("ecran-fin").hidden = true; $("ecran-liste").hidden = false;
        toutAfficher();
      };
      zone.appendChild(b);
    });
  }
  function afficherThemes() {
    const zone = $("def-themes");
    zone.innerHTML = "";
    const themes = ["Tous", ...new Set(defsEpreuve().map(d => d.theme))];
    if (!themes.includes(theme)) theme = "Tous";
    // Les nombres suivent la recherche et les filtres : un thème à 0 est grisé (sauf celui où l'élève se trouve)
    const filtrees = defsFiltrees();
    themes.forEach(t => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "theme" + (t === theme ? " actif" : "");
      b.setAttribute("aria-pressed", t === theme);
      const n = t === "Tous" ? filtrees.length : filtrees.filter(d => d.theme === t).length;
      b.textContent = t + " (" + n + ")";
      b.disabled = n === 0 && t !== theme;
      b.onclick = () => { theme = t; majAdresse(); toutAfficher(); };
      zone.appendChild(b);
    });
    // Sur téléphone les thèmes défilent sur une ligne : on y amène le thème choisi (sans faire bouger la page)
    const actif = zone.querySelector(".actif");
    if (actif && zone.scrollWidth > zone.clientWidth) zone.scrollLeft = Math.max(0, actif.offsetLeft - zone.offsetLeft - (zone.clientWidth - actif.offsetWidth) / 2);
  }
  function majAdresse() {
    history.replaceState(null, "", "#" + epreuve + (theme === "Tous" ? "" : "/" + encodeURIComponent(theme)));
  }

  // ---------------- La liste ----------------
  function afficherListe() {
    const liste = $("def-liste"), defs = defsAffichees(), m = lireMemoire();
    const nbCoeur = defs.filter(parCoeur).length;
    liste.innerHTML = "";
    $("def-compte").textContent = defs.length === 0
      ? "Aucune définition ne correspond. Essaie un autre mot, ou enlève un filtre."
      : defs.length + " définition" + (defs.length > 1 ? "s" : "") + (tombeesSeules ? " déjà tombée" + (defs.length > 1 ? "s" : "") : "")
        + (nbCoeur ? ", dont " + nbCoeur + " à savoir par cœur" : "");
    // « Tous », sans recherche ni filtre : un pli par thème (dans chacun, les « à savoir par cœur » d'abord)
    const noms = [...new Set(defsEpreuve().map(d => d.theme))];
    const parTheme = theme === "Tous" && !recherche.trim() && !tombeesSeules && noms.length > 1;
    liste.classList.toggle("pliee", parTheme);
    const rangees = parTheme ? noms.flatMap(t => defs.filter(d => d.theme === t)) : defs;
    const pli = t => {
      const li = document.createElement("li"), cle = epreuve + "/" + t, dedans = defs.filter(d => d.theme === t), coeur = dedans.filter(parCoeur).length;
      li.className = "def-pli";
      li.innerHTML = '<h2><button type="button"><span></span><small></small><i aria-hidden="true"></i></button></h2>';
      const b = li.querySelector("button");
      b.querySelector("span").textContent = t;
      b.querySelector("small").textContent = dedans.length + " définition" + (dedans.length > 1 ? "s" : "") + (coeur ? ", " + (coeur === dedans.length ? "à savoir par cœur" : coeur + " par cœur") : "");
      b.setAttribute("aria-expanded", themesOuverts.has(cle));
      b.onclick = () => {
        const oui = !themesOuverts.has(cle);
        if (oui) themesOuverts.add(cle); else themesOuverts.delete(cle);
        b.setAttribute("aria-expanded", oui);
        for (let x = li.nextElementSibling; x && !x.classList.contains("def-pli"); x = x.nextElementSibling) x.hidden = !oui;
      };
      liste.appendChild(li);
    };
    // Deux groupes, chacun avec son titre, dès que la liste mélange les deux
    const deuxGroupes = !parTheme && nbCoeur > 0 && nbCoeur < defs.length;
    const titreGroupe = (nom, nombre) => {
      const li = document.createElement("li");
      li.className = "def-groupe";
      li.innerHTML = '<h2 class="def-groupe-nom"></h2><span class="def-groupe-nb"></span>';
      li.querySelector(".def-groupe-nom").textContent = nom;
      li.querySelector(".def-groupe-nb").textContent = nombre;
      liste.appendChild(li);
    };
    rangees.forEach((d, rang) => {
      if (parTheme && (rang === 0 || rangees[rang - 1].theme !== d.theme)) pli(d.theme);
      if (deuxGroupes && rang === 0) titreGroupe(MENTION, nbCoeur);
      if (deuxGroupes && rang === nbCoeur) titreGroupe("Les autres définitions", defs.length - nbCoeur);
      const li = document.createElement("li");
      li.className = "def" + (parCoeur(d) ? " par-coeur" : "");
      li.hidden = parTheme && !themesOuverts.has(epreuve + "/" + d.theme);
      li.id = d.id;                                   // ancre : definitions.html#D-U5-027
      // Le terme est un titre de niveau 3 quand la liste a ses deux groupes (titres de niveau 2), sinon de niveau 2
      li.innerHTML = '<div class="def-haut"><h' + (deuxGroupes || parTheme ? 3 : 2) + ' class="def-terme"></h' + (deuxGroupes || parTheme ? 3 : 2) + '></div><p class="def-texte"></p><div class="def-bas"><span class="def-theme"></span></div>';
      // L'explication : sous la phrase à réciter, plus petite et plus discrète (elle aide à comprendre, on ne la récite pas)
      if (d.explication) {
        const ex = document.createElement("p");
        ex.className = "def-explication";
        ex.id = "pc-" + d.id;
        ex.innerHTML = "<b>Pour comprendre :</b> " + (avecMath(d.explication) ? texteMathHTML(d.explication) : surligner(d.explication));
        // Téléphone : elle est repliée sous un bouton (pages.css) ; ouverte d'office pendant une recherche, car le mot
        // cherché peut s'y trouver
        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "def-comprendre";
        plus.textContent = "Pour comprendre";
        plus.setAttribute("aria-controls", ex.id);
        plus.setAttribute("aria-label", "Pour comprendre : " + d.terme);
        const ouvrir = oui => { li.classList.toggle("ouverte", oui); plus.setAttribute("aria-expanded", oui); };
        ouvrir(!!recherche.trim());
        plus.onclick = () => ouvrir(!li.classList.contains("ouverte"));
        li.querySelector(".def-bas").before(plus, ex);
      }
      li.querySelector(".def-terme").innerHTML = surligner(d.terme);
      li.querySelector(".def-texte").innerHTML = avecMath(d.definition) ? texteMathHTML(d.definition) : surligner(d.definition);
      li.querySelector(".def-theme").textContent = parTheme ? "" : d.theme;      // le pli le dit déjà
      if (parCoeur(d) && !deuxGroupes) li.querySelector(".def-bas").prepend(mentionParCoeur());      // sinon le titre du groupe le dit déjà
      const b = badge(d);
      if (b) li.querySelector(".def-haut").appendChild(b);
      const etat = m[d.id];
      if (etat) {
        const e = document.createElement("span");
        e.className = "def-etat " + (etat.s ? "sue" : "arevoir");
        e.textContent = ["", "À revoir", "Sue une fois", "Acquise"][tiroirDe(etat)];
        li.querySelector(".def-bas").appendChild(e);
      }
      liste.appendChild(li);
    });
    // La carte blanche de l'en-tête : les « à savoir par cœur » sues (ou toutes les définitions, si la liste affichée n'en
    // mélange pas), puis ce qu'il y a à voir aujourd'hui parmi celles affichées
    const bilan = { total: defs.length, faites: defs.filter(d => m[d.id]).length };
    const zone = $("def-progression");
    zone.innerHTML = "";
    const maintenant = Date.now();
    const nouvelles = bilan.total - bilan.faites, dues = defs.filter(d => aVoir(m[d.id], maintenant)).length;
    $("def-tableau").dataset.epreuve = epreuve;
    if (defs.length) {
      const comptees = nbCoeur ? defs.filter(parCoeur) : defs, sues = comptees.filter(d => m[d.id] && m[d.id].s).length;
      zone.innerHTML = '<div class="tableau-rang"><h2></h2><strong></strong></div><span class="trait-plein"><i></i></span><p></p>';
      zone.querySelector("h2").textContent = nbCoeur ? MENTION : "Définitions sues";
      const compte = zone.querySelector("strong");
      compte.innerHTML = '<span aria-hidden="true"></span><span class="visuellement-cache"></span>';
      compte.firstChild.textContent = sues + " / " + comptees.length;
      compte.lastChild.textContent = sues + (sues > 1 ? " sues" : " sue") + " sur " + comptees.length;
      zone.querySelector("i").style.width = Math.round(sues / comptees.length * 100) + "%";
      zone.querySelector("p").textContent = (theme === "Tous" ? nomCourt(epreuve) : theme) + ", "
        + (nbCoeur && nbCoeur < defs.length ? nbCoeur + " cartes sur " + defs.length : defs.length + (defs.length > 1 ? " cartes" : " carte"))
        + (bilan.faites ? " · " + dues + " à voir aujourd'hui" + (nouvelles ? ", dont " + nouvelles + " pas encore vue" + (nouvelles > 1 ? "s" : "") : "") : "");
    }
    // Les tiroirs : combien de cartes dans chacun (parmi celles affichées)
    if (defs.length && bilan.faites) {
      const rangee = document.createElement("div");
      rangee.className = "tiroirs";
      rangee.setAttribute("role", "img");
      const comptes = TIROIRS.slice(1).map((t, i) => defs.filter(d => tiroirDe(m[d.id]) === i + 1).length);
      rangee.setAttribute("aria-label", "Où en sont ces définitions : " + comptes.map((n, i) => n + " " + TIROIRS[i + 1].nom).join(", "));
      comptes.forEach((n, i) => {
        const t = document.createElement("div");
        t.className = "tiroir" + (n ? "" : " vide") + (i === 0 && n ? " a-revoir" : "");
        t.innerHTML = '<span class="tiroir-poignee"></span><b></b><small></small>';
        t.querySelector("b").textContent = n;
        t.querySelector("small").textContent = TIROIRS[i + 1].nom;
        rangee.appendChild(t);
      });
      zone.appendChild(rangee);
    }
    // Un seul gros bouton : « Réviser » (les cartes à voir aujourd'hui, voir paquetPropose), le nombre de cartes dessous ;
    // une révision en pause dans cette matière prend sa place (« Reprendre ma révision », ou « L'abandonner »)
    const pause = seanceEnPause(epreuve);
    $("def-reprise").hidden = !pause;
    if (pause) $("def-reprise-texte").textContent = "Il te reste " + pause.pile.length + (pause.pile.length > 1 ? " cartes" : " carte") + " sur " + pause.toutes.length + ".";
    const choix = paquetPropose(defs, m, maintenant), n = choix.cartes.length;
    // Aucune définition : pas de bouton de révision, mais un bouton pour tout effacer
    $("def-reviser").parentElement.hidden = defs.length === 0 || !!pause;
    $("def-effacer").hidden = !(defs.length === 0 && (filtresActifs() || theme !== "Tous"));
    const tour = tailleTour(n), cartes = n > 1 ? tour + " cartes" + (tour < n ? " sur les " + n + " à voir" : "") : "1 carte";
    $("def-reviser-aide").textContent = choix.toutAuRepos ? "Rien à revoir aujourd'hui : un tour libre de " + (n > 1 ? tour + " cartes" : cartes) + "."
      : choix.parCoeur ? (n > 1 ? cartes + ", les « par cœur » d'abord" : "1 carte à savoir par cœur") : cartes;
    $("def-envers").hidden = defs.filter(reversible).length < ENVERS_MIN;
  }
  // Ce que le bouton doré fait réviser, dans l'ordre : les « à savoir par cœur » à voir aujourd'hui ; sinon toutes
  // les cartes à voir aujourd'hui ; et si tout est au repos, un tour libre (les « à savoir par cœur », ou tout).
  function paquetPropose(defs, m, maintenant) {
    const due = d => aVoir(m[d.id], maintenant);
    const coeur = defs.filter(parCoeur), melange = coeur.length > 0 && coeur.length < defs.length;
    const coeurDues = coeur.filter(due), toutesDues = defs.filter(due);
    if (melange && coeurDues.length) return { cartes: coeurDues, parCoeur: true, repos: coeur.length - coeurDues.length, toutAuRepos: false };
    if (toutesDues.length) return { cartes: toutesDues, parCoeur: false, repos: defs.length - toutesDues.length, toutAuRepos: false };
    return { cartes: melange ? coeur : defs, parCoeur: melange, repos: defs.length, toutAuRepos: true };
  }
  function toutAfficher() { afficherEpreuves(); afficherThemes(); afficherListe(); }

  // ---------------- Le mode révision ----------------
  // pile : les cartes qui restent à voir, dans l'ordre (la première est à l'écran). Une carte « à revoir » y retourne
  // quelques cartes plus loin. toutes : les cartes du tour. sues1 : sues du premier coup. ratees : celles qui ont dû revenir.
  let pile = [], toutes = [], sues1 = 0, ratees = [];
  // Où en était la matière au début du tour : [définitions sues, définitions acquises]. La fin du tour montre ce qui s'est ajouté.
  let depart = [0, 0];
  function compterMatiere(code) {
    const m = lireMemoire(), l = DEFS.filter(d => d.epreuve === code).map(d => tiroirDe(m[d.id]));
    return [l.filter(b => b >= 2).length, l.filter(b => b >= DERNIER).length];
  }
  // Une carte pas sue revient après ce nombre d'autres cartes (à la fin s'il en reste moins) : assez tôt pour que
  // l'élève s'en souvienne encore, assez tard pour qu'il doive la retrouver de mémoire. Pour changer : ce nombre.
  const RETOUR_CARTE = 4;
  // Un tour court : 10 cartes, puis « 10 cartes de plus » à la fin. Jusqu'à 12 cartes à voir, elles passent toutes
  // (un tour de 10 suivi d'un tour de 2 n'aurait pas de sens). Pour changer : ces deux nombres.
  const TOUR = 10, TOUR_MAX = 12;
  const tailleTour = n => n <= TOUR_MAX ? n : TOUR;
  // Un tour à l'envers (la définition d'abord, le mot à retrouver). Trouver le mot est plus facile que réciter : une carte
  // trouvée ne change pas de tiroir ; une carte ratée repasse dans « à revoir ». Il n'est pas gardé en pause.
  let envers = false;
  const ENVERS_MIN = 4;
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

  // ----- La révision en cours est gardée après chaque carte, une par matière -----
  const lireSeances = () => { try { return JSON.parse(localStorage.getItem("definitions-seances") || "{}") || {}; } catch (e) { return {}; } };
  const ecrireSeances = s => { try { localStorage.setItem("definitions-seances", JSON.stringify(s)); } catch (e) {} };
  function garderSeance() {
    if (!toutes.length || envers) return;
    const s = lireSeances(), ids = t => t.map(d => d.id);
    s[toutes[0].epreuve] = { pile: ids(pile), toutes: ids(toutes), sues1, ratees: ids(ratees), depart };
    ecrireSeances(s);
  }
  function oublierSeance(code) {
    const s = lireSeances();
    if (s[code] === undefined) return;
    delete s[code];
    ecrireSeances(s);
  }
  // La révision en pause d'une matière, remise en état (ou null). Une définition retirée du site depuis est sautée.
  // Elle n'est proposée que si l'élève avait déjà répondu à une carte au moins.
  function seanceEnPause(code) {
    const g = lireSeances()[code];
    if (!g || !Array.isArray(g.pile) || !Array.isArray(g.toutes)) return null;
    const trouver = id => DEFS.find(d => d.id === id && d.epreuve === code), liste = t => (Array.isArray(t) ? t : []).map(trouver).filter(Boolean);
    const p = liste(g.pile), t = liste(g.toutes), r = liste(g.ratees);
    if (!p.length || (p.length >= t.length && !r.length)) return null;
    return { pile: p, toutes: t, ratees: r, sues1: Math.max(0, Math.min(Number(g.sues1) || 0, t.length)),
      depart: Array.isArray(g.depart) && g.depart.length === 2 ? g.depart.map(x => Number(x) || 0) : compterMatiere(code) };
  }

  function lancerRevision(defs, reprise) {
    annulable = null; envers = false;
    exoMax = Infinity;                    // remis à 3 par reviserDepuisMission, juste après
    if (reprise) {
      // On reprend là où l'élève s'était arrêté : même pile, même carte
      pile = reprise.pile; toutes = reprise.toutes; sues1 = reprise.sues1; ratees = reprise.ratees; depart = reprise.depart;
    } else {
      // L'ordre des tiroirs : d'abord le tiroir 1 (à revoir), puis les cartes jamais vues, puis les tiroirs suivants ;
      // et dans chacun de ces paquets, les « à savoir par cœur » passent avant les autres.
      const m = lireMemoire(), rang = d => { const b = tiroirDe(m[d.id]); return (b === 1 ? 0 : b === 0 ? 1 : b) * 2 + (parCoeur(d) ? 0 : 1); };
      pile = [...new Set(defs.map(rang))].sort((x, y) => x - y).flatMap(g => melanger(defs.filter(d => rang(d) === g)));
      pile = pile.slice(0, tailleTour(pile.length));
      toutes = pile.slice(); sues1 = 0; ratees = []; depart = compterMatiere(toutes[0].epreuve);
      garderSeance();                    // une nouvelle révision remplace celle qui était en pause dans cette matière
    }
    ouvrirRevision();
  }
  // À l'envers : dix cartes, d'abord parmi celles que l'élève a déjà vues
  function lancerEnvers(defs) {
    const m = lireMemoire(), bonnes = defs.filter(reversible), vues = bonnes.filter(d => m[d.id]), autres = bonnes.filter(d => !m[d.id]);
    if (!bonnes.length) return;
    annulable = null; envers = true; exoMax = Infinity;
    pile = melanger(melanger(vues).concat(melanger(autres)).slice(0, TOUR));
    toutes = pile.slice(); sues1 = 0; ratees = [];
    ouvrirRevision();
  }
  function ouvrirRevision() {
    $("ecran-liste").hidden = true;
    $("ecran-fin").hidden = true;
    $("ecran-exercice").hidden = true;
    $("ecran-revision").hidden = false;
    montrerCarte();
    $("ecran-revision").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  // Double appui : la 2e touche tombe sur le bouton qui vient d'apparaître au même endroit (« Retourner la carte » après
  // « Je savais », une carte de l'exercice après « Question suivante »). Rien ne répond pendant ce court moment.
  const PAUSE_APPUI = 400;
  let calmeJusqua = 0;
  const tropTot = () => Date.now() < calmeJusqua;
  function montrerCarte() {
    calmeJusqua = Date.now() + PAUSE_APPUI;
    const d = pile[0], revient = ratees.includes(d);
    $("ecran-revision").dataset.epreuve = d.epreuve;
    $("def-matiere").textContent = nomCourt(d.epreuve);
    $("def-carte").classList.toggle("paquet", pile.length > 1);      // le bord des cartes suivantes dépasse derrière
    $("def-avancement").textContent = "Reste " + pile.length + (pile.length > 1 ? " cartes" : " carte");
    $("def-barre").style.width = Math.round((toutes.length - pile.length) / toutes.length * 100) + "%";
    // La nouvelle carte est posée côté terme, sans se retourner : en tournant, elle montrait sa définition un instant
    const carte = $("def-carte");
    carte.classList.add("sans-tour"); carte.classList.remove("retournee");
    void carte.offsetWidth; carte.classList.remove("sans-tour");
    $("def-annonce").textContent = "";
    $("def-carte").classList.toggle("par-coeur", parCoeur(d));
    $("def-carte-theme").textContent = $("def-carte-theme-2").textContent = d.theme + (parCoeur(d) ? " · " + MENTION : "");
    $("def-carte-terme").textContent = $("def-carte-terme-2").textContent = d.terme;
    $("def-carte-terme").hidden = envers; $("def-carte-question").hidden = !envers;
    ecrireTexteMath($("def-carte-question"), envers ? d.definition : "");
    $("def-carte-consigne").textContent = envers ? "Quel est ce mot ? Dis-le dans ta tête, puis retourne la carte." : "Récite la définition dans ta tête (ou à voix haute), puis retourne la carte.";
    ecrireAvecMots($("def-carte-definition"), d);
    $("def-carte-attendus").hidden = envers || attendusDits || !motsDe(d).length;
    const dessin = window.schemaDefinition ? schemaDefinition(d.id) : null;
    $("def-carte-schema").replaceChildren(...[dessin].filter(Boolean)); $("def-carte-schema").hidden = !dessin;
    // Le cadre du schéma se resserre sur le dessin : pas de blanc au-dessus ni au-dessous, la carte tient mieux au téléphone
    if (dessin) try { const b = dessin.getBBox(), h = dessin.viewBox.baseVal.height, y1 = Math.max(-8, Math.floor(b.y - 4)), y2 = Math.min(h, Math.ceil(b.y + b.height + 5)); if (y2 > y1 + 20) dessin.setAttribute("viewBox", "0 " + y1 + " 320 " + (y2 - y1)); } catch (e) {}
    $("ecran-revision").setAttribute("aria-labelledby", envers ? "def-carte-question" : "def-carte-terme");
    $("def-carte-explication").hidden = !d.explication;
    ecrireTexteMath($("def-carte-explication"), d.explication ? "Pour comprendre : " + d.explication : "");
    $("def-carte-badge").replaceChildren(...[badge(d)].filter(Boolean));
    $("def-carte-retour").hidden = !revient;          // « Elle revient » : la carte n'était pas sue tout à l'heure
    $("def-actions-recto").hidden = false;
    $("def-actions-verso").hidden = $("def-glisser").hidden = true;
    $("def-retourner").focus({ preventScroll: true });
    montrerAnnuler(!!annulable);
    // Petit téléphone : après une longue définition, la page restait descendue et le terme suivant passait au-dessus de l'écran
    const haut = matchMedia("(max-width: 720px)").matches ? 70 : 90, y = carte.getBoundingClientRect().top;
    if (y < haut) window.scrollBy({ top: y - haut, behavior: "auto" });
  }
  // ----- Annuler la dernière réponse (« Je savais » ou « À revoir » touché trop vite) -----
  let attendusDits = false;  // la phrase qui explique le gras a déjà été montrée
  let annulable = null;      // { pile, toutes, sues1, ratees, id, avant } : l'état juste avant la réponse
  function montrerAnnuler(oui) {
    const d = oui && annulable ? DEFS.find(x => x.id === annulable.id) : null;
    $("def-annuler").hidden = !d;
    if (d) $("def-annuler-terme").textContent = d.terme;
    $("def-annuler-fin").hidden = true;
  }
  function annulerReponse() {
    if (!annulable || tropTot()) return;          // « Annuler » apparaît là où était « Je savais » : pas sur un double appui
    const a = annulable;
    annulable = null;
    // La mémoire de la carte redevient ce qu'elle était (ou rien, si elle n'avait jamais été vue)
    // m = heure de l'annulation : elle l'emporte sur la réponse annulée si celle-ci est déjà partie en ligne (coffre.js)
    const m = lireBrut();
    m[a.id] = Object.assign({}, a.avant || {}, { m: Date.now() });
    try { localStorage.setItem("definitions", JSON.stringify(m)); } catch (e) {}
    signaler();
    pile = a.pile; toutes = a.toutes; sues1 = a.sues1; ratees = a.ratees;
    garderSeance();
    $("ecran-fin").hidden = true;
    $("ecran-revision").hidden = false;
    montrerCarte();
    retourner(true);                    // la carte revient retournée : l'élève choisit à nouveau
    $("def-annonce").textContent = "Réponse annulée. " + $("def-annonce").textContent;
  }
  // force : sans attendre la fin de la pause du double appui (annulation d'une réponse)
  function retourner(force) {
    if ($("ecran-revision").hidden || $("def-carte").classList.contains("retournee") || (force !== true && tropTot())) return;
    $("def-carte").classList.add("retournee");
    window.Sons?.carte?.();             // un bruit de page
    montrerAnnuler(false);              // la carte suivante est retournée : on ne peut plus annuler la précédente
    annulable = null;
    $("def-annonce").textContent = pile[0].terme + " : " + texteMathLu(pile[0].definition) + (!envers && motsDe(pile[0]).length ? " Mots attendus : " + motsDe(pile[0]).map(texteMathLu).join(", ") + "." : "") + (pile[0].explication ? " Pour comprendre : " + texteMathLu(pile[0].explication) : "");
    $("def-actions-recto").hidden = true;
    $("def-actions-verso").hidden = false;
    if (!$("def-carte-attendus").hidden) attendusDits = true;      // la phrase « En gras, les mots attendus » : une fois par visite
    $("def-glisser").hidden = dejaGlisse;
    $("def-savais").focus({ preventScroll: true });
    calmeJusqua = Date.now() + PAUSE_APPUI;      // un double appui sur la carte ne choisit pas « Je savais » à sa place
    montrerBoutonsCarte();
    // La carte est retournée : les mots attendus s'allument l'un après l'autre, puis le schéma se construit
    const mots = $("def-carte-definition").querySelectorAll(".mot-attendu");
    mots.forEach((mot, i) => { mot.style.setProperty("--rang", i); mot.classList.add("s-allume"); });
    window.animerDessin?.($("def-carte-schema"), 380 + mots.length * 60);
  }
  // Les boutons restent collés en bas de l'écran (pages.css), même quand le schéma allonge la carte : la fin de la carte
  // passe dessous et se lit en descendant, comme la correction du QCM. Ici, une carte qui ne tient pas remonte tout en haut.
  function montrerBoutonsCarte() {
    const haut = matchMedia("(max-width: 720px)").matches ? 70 : 90, carte = $("def-carte").getBoundingClientRect();
    const tient = carte.bottom <= $("def-actions-verso").getBoundingClientRect().top + 1;
    if (carte.top < haut || carte.top > window.innerHeight * 0.4 || !tient) window.scrollBy({ top: carte.top - haut, behavior: "auto" });
  }
  // Le grain de lumière d'une bonne réponse (vivant.js) : la barre attend son arrivée pour avancer
  function allumer(barre, depart) {
    const t = window.lumiereVers ? lumiereVers(depart, barre) : 0, trait = barre.parentElement;
    barre.style.setProperty("--trajet", t + "ms"); trait.style.setProperty("--trajet", t + "ms");
    trait.classList.remove("s-allume"); void trait.offsetWidth; trait.classList.add("s-allume");
  }
  // La carte à laquelle on vient de répondre s'en va : à droite si elle est sue, sous le paquet sinon (elle reviendra).
  // C'est une copie, posée par-dessus : la carte suivante est déjà là dessous, rien n'attend. Animations coupées : pas de copie.
  // Appelée avant montrerCarte (la copie se prend à ce moment-là) ; rend la fonction qui la fait partir, après (la page peut défiler).
  // glisse : la carte a été lancée au doigt ; elle part de là où il l'a laissée, à gauche si elle n'était pas sue
  function envoyerCarte(savait, glisse) {
    const c = $("def-carte"), depart = c.style.transform || "none";
    c.style.transform = ""; delete c.dataset.glisse;
    const r = c.getBoundingClientRect();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !c.animate) return () => {};
    const v = c.cloneNode(true);
    [v, ...v.querySelectorAll("[id]")].forEach(x => x.removeAttribute("id"));
    v.setAttribute("aria-hidden", "true");
    v.classList.add("carte-partie");
    Object.assign(v.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.querySelectorAll(".carte-partie").forEach(x => x.remove());
    return () => {
      document.documentElement.classList.add("carte-en-vol");      // elle sort par le côté sans élargir la page (style.css)
      $("ecran-revision").appendChild(v);
      const o = v.getBoundingClientRect();      // l'écran de révision a son propre repère : on remet la copie pile sur la carte
      v.style.left = 2 * r.left - o.left + "px"; v.style.top = 2 * r.top - o.top + "px";
      v.animate(savait
        ? [{ transform: depart, opacity: 1 }, { transform: "translateX(" + Math.round(innerWidth * 0.75) + "px) rotate(9deg)", opacity: 0 }]
        : glisse ? [{ transform: depart, opacity: 1 }, { transform: "translateX(-" + Math.round(innerWidth * 0.75) + "px) rotate(-9deg)", opacity: 0 }]
        : [{ transform: "none", opacity: 1 }, { transform: "translateY(34px) scale(0.9)", opacity: 0 }],
      { duration: savait ? 380 : 320, easing: "cubic-bezier(.4, 0, .7, .4)", fill: "forwards" }).onfinish = () => { v.remove(); document.documentElement.classList.toggle("carte-en-vol", !!document.querySelector(".carte-partie")); };
    };
  }
  // ----- Glisser la carte retournée au doigt : à droite « Je savais », à gauche « À revoir ». Les boutons restent. -----
  let dejaGlisse = false, doigt = null;      // doigt : { id, x, y, dx, prise }
  const GLISSE_MIN = 90;                     // en dessous, la carte revient à sa place
  function lacherCarte() {
    const c = $("def-carte");
    doigt = null; delete c.dataset.glisse;
    if (!c.style.transform) return;
    c.classList.add("se-repose"); c.style.transform = "";
    setTimeout(() => c.classList.remove("se-repose"), 240);
  }
  function brancherGlisse() {
    const c = $("def-carte");
    c.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" || !e.isPrimary || !c.classList.contains("retournee") || tropTot()) return;
      c.classList.remove("se-repose");
      doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, prise: false };
    });
    c.addEventListener("pointermove", e => {
      if (!doigt || e.pointerId !== doigt.id) return;
      const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y;
      if (!doigt.prise) {
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;      // un défilement de la page n'est pas une réponse
        doigt.prise = true;
        try { c.setPointerCapture(e.pointerId); } catch (err) {}
      }
      doigt.dx = dx;
      c.style.transform = "translateX(" + Math.round(dx) + "px) rotate(" + (dx / 40).toFixed(2) + "deg)";
      if (Math.abs(dx) >= GLISSE_MIN) c.dataset.glisse = dx > 0 ? "oui" : "non"; else delete c.dataset.glisse;
    });
    c.addEventListener("pointerup", e => {
      if (!doigt || e.pointerId !== doigt.id) return;
      const { dx, prise } = doigt;
      if (!prise || Math.abs(dx) < GLISSE_MIN) { lacherCarte(); return; }
      doigt = null; dejaGlisse = true;
      repondre(dx > 0, true);
    });
    c.addEventListener("pointercancel", lacherCarte);
  }
  function repondre(savait, glisse) {
    if (!$("def-carte").classList.contains("retournee") || tropTot()) return;
    // Ce qu'il faut pour annuler cette réponse : la révision et la mémoire de cette carte, telles qu'avant
    annulable = { pile: pile.slice(), toutes: toutes.slice(), sues1, ratees: ratees.slice(), id: pile[0].id, avant: lireMemoire()[pile[0].id] };
    const d = pile.shift();
    if (!envers || !savait) noter(d.id, savait);
    if (savait) { if (!ratees.includes(d)) sues1++; }
    else {
      // Pas sue : elle retourne dans la pile, quelques cartes plus loin, et reviendra dans ce tour jusqu'à être sue
      if (!ratees.includes(d)) ratees.push(d);
      pile.splice(Math.min(RETOUR_CARTE, pile.length), 0, d);
    }
    if (pile.length) {
      garderSeance();
      // Sue : le son monte d'une note à chaque carte de suite (sons.js), un grain de lumière va remplir la barre.
      // À revoir : un simple bruit de carte, la suite repart de la première note
      if (savait) { window.Sons?.juste(); allumer($("def-barre"), $("def-savais")); }
      else { window.Sons?.rompre?.(); window.Sons?.carte?.(); }
      const partir = envoyerCarte(savait, glisse);
      montrerCarte();
      partir();
    } else { $("def-carte").style.transform = ""; delete $("def-carte").dataset.glisse; terminer(); }
  }
  // Boutons de l'écran de fin
  function boutonsFin(liste) {
    const actions = $("def-fin-actions");
    actions.innerHTML = "";
    liste.forEach(([texte, classe, action]) => { const b = document.createElement("button"); b.type = "button"; b.className = "bouton " + classe; b.textContent = texte; b.onclick = () => { if (!tropTot()) action(); }; actions.appendChild(b); });
    // Le focus va sur le titre du résultat (lu par les lecteurs d'écran), Tab mène ensuite aux boutons
    $("def-fin-titre").focus({ preventScroll: true });
    $("ecran-fin").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  // Sous le résultat : les termes à retravailler, pour que l'élève sache lesquels (rien si la liste est vide)
  function listeFin(titre, defs) {
    const zone = $("def-fin-liste");
    zone.replaceChildren();
    zone.hidden = !defs.length;
    if (!defs.length) return;
    const p = document.createElement("p");
    p.className = "def-fin-liste-titre";
    p.textContent = titre;
    const ul = document.createElement("ul");
    defs.forEach(d => { const li = document.createElement("li"); li.textContent = d.terme; ul.appendChild(li); });
    zone.append(p, ul);
  }
  // ----- Les cartes du tour, posées une par une -----
  // Au-dessus du résultat : une petite carte par définition, dans l'ordre du tour. Elles se retournent l'une après l'autre
  // (un cran de molette pour chaque carte sue du premier coup), puis vient le son de fin ; toutes sues : une vague passe
  // dessus. Animations coupées : elles sont déjà retournées, le son de fin part tout de suite. fini : ce qui suit la dernière.
  const PAS_CARTE = 95;
  let tourDeCartes = 0;                 // un écran de fin quitté ne fait plus de bruit
  function poserCartes(sues, fini) {
    const zone = $("def-fin-cartes"), numero = ++tourDeCartes, ecran = $("ecran-fin"), nbSues = sues.filter(Boolean).length;
    zone.hidden = false;
    zone.className = "def-fin-cartes";
    zone.replaceChildren(...sues.map((sue, i) => {
      const c = document.createElement("span");
      c.className = sue ? "sue" : "revenue";
      c.style.setProperty("--rang", i);
      c.innerHTML = '<i></i><b><span class="ico ' + (sue ? "i-valide" : "i-annuler") + '"></span></b>';
      return c;
    }));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { fini(); return; }
    const encore = () => numero === tourDeCartes && !ecran.hidden;
    let crans = 0;
    zone.classList.add("se-posent");
    ecran.classList.add("compte");
    sues.forEach((sue, i) => { if (sue) setTimeout(() => { if (encore()) window.Sons?.tic?.(crans++, nbSues); }, 330 + i * PAS_CARTE); });
    setTimeout(() => {
      ecran.classList.remove("compte");
      if (!encore()) return;
      if (nbSues === sues.length) zone.classList.add("vague");
      fini();
    }, 420 + sues.length * PAS_CARTE);
  }
  // Ce que le tour a ajouté dans la matière : « Vision : 34 sues sur 71 », avec le « + 6 » et la part neuve de la barre.
  // Rien si rien ne s'est ajouté ; un nombre qui baisse n'est jamais montré.
  function montrerGains() {
    const zone = $("def-fin-gains"), code = toutes[0].epreuve, total = DEFS.filter(d => d.epreuve === code).length;
    zone.replaceChildren();
    if (!envers) compterMatiere(code).forEach((n, i) => {
      const plus = n - depart[i];
      if (plus <= 0) return;
      const p = document.createElement("p");
      p.className = "def-gain";
      p.innerHTML = '<span></span> <b></b><i aria-hidden="true"><u></u><u class="neuf"></u></i>';
      p.querySelector("span").textContent = nomCourt(code) + "\u00a0: " + n + (i ? (n > 1 ? " acquises" : " acquise") : (n > 1 ? " sues" : " sue")) + " sur " + total;
      p.querySelector("b").textContent = "+\u00a0" + plus;
      p.querySelector("b").setAttribute("aria-label", ", " + plus + " de plus");
      p.querySelector("u").style.width = depart[i] / total * 100 + "%";
      p.querySelector(".neuf").style.width = plus / total * 100 + "%";
      zone.appendChild(p);
    });
    zone.hidden = !zone.childElementCount;
  }
  function terminer() {
    if (!envers) oublierSeance(toutes[0].epreuve);      // tour fini : plus rien à reprendre
    window.compter?.("definitions-finies-" + toutes[0].epreuve, "Révision de définitions finie (" + toutes[0].epreuve + ")");     // statistiques anonymes (compter.js)
    $("ecran-revision").hidden = true;
    $("ecran-fin").style.marginBottom = "";
    $("ecran-fin").hidden = false;
    calmeJusqua = Date.now() + PAUSE_APPUI;      // un double appui sur la dernière réponse ne lance pas l'exercice
    const total = toutes.length, parfait = sues1 === total, n = ratees.length;
    montrerGains();
    poserCartes(toutes.map(d => !ratees.includes(d)), () => window.Sons?.fin(Math.round((sues1 / total) * 100)));
    // Montures « paliers » : 20, 80, 160 définitions sues (montures.js) ; l'écran vient après le bilan
    // (pas si l'élève est déjà passé à l'exercice ou au tour suivant : elle attend alors le prochain bilan ou la liste)
    if (window.EcranMonture) EcranMonture.verifierEtMontrer(2600, () => !$("ecran-fin").hidden);
    $("def-fin-titre").textContent = parfait ? (total > 1 ? "Toutes sues du premier coup" : "Sue du premier coup") : sues1 + " / " + total + " sues du premier coup";
    // Deux phrases : ce qui s'est passé, puis quand les cartes reviennent (une carte sue revient demain, ou dans 3 jours
    // si elle était déjà « sue une fois » : TIROIRS)
    $("def-fin-texte").textContent = parfait
      ? (total > 1 ? "Elles reviendront demain ou dans quelques jours." : "Elle reviendra demain ou dans quelques jours.") + " Tu verras si tu " + (total > 1 ? "les" : "la") + " sais toujours."
      : (sues1 === 0 ? (n > 1 ? "Elles sont toutes revenues" : "Elle est revenue") : n > 1 ? "Les " + n + " autres sont revenues" : "L'autre est revenue") + " jusqu'à ce que tu " + (n > 1 ? "les" : "la") + " saches."
        + " Tu " + (total > 1 ? "les reverras toutes" : "la reverras") + " demain ou dans quelques jours.";
    if (envers) {
      $("def-fin-titre").textContent = parfait ? "Tous les mots retrouvés" : sues1 + " / " + total + " retrouvés du premier coup";
      $("def-fin-texte").textContent = n ? (n > 1 ? "Les " + n + " ratées repassent" : "La ratée repasse") + " dans « à revoir »." : "Maintenant, sais-tu les réciter ?";
    }
    listeFin(envers && n ? (n > 1 ? "Les " + n + " ratées :" : "La ratée :") : "", envers ? ratees : []);
    if (typeof montrerCompagnon === "function") montrerCompagnon($("def-fin-compagnon"), parfait ? "choque" : sues1 / total >= 0.6 ? "bouche-ouverte" : "pensif");
    const nbQuestions = nbExercice();
    $("def-annuler").hidden = true;
    $("def-annuler-fin").hidden = !annulable;
    // L'exercice est proposé, pas imposé : son nombre de questions est annoncé, « J'ai fini » ramène à la liste
    if (envers) {
      $("def-fin-exo").hidden = true;
      boutonsFin([["Encore un tour à l'envers", "", () => lancerEnvers(defsAffichees())], ["J'ai fini", "secondaire", retourListe]]);
      return;
    }
    // Ce qui reste à voir aujourd'hui dans la liste affichée : le tour suivant est à un doigt, jamais imposé
    const suite = paquetPropose(defsAffichees(), lireMemoire(), Date.now()), reste = suite.toutAuRepos || exoMax !== Infinity ? 0 : tailleTour(suite.cartes.length);
    $("def-fin-exo").hidden = false;
    $("def-fin-exo").textContent = "Envie de vérifier\u00a0? " + nbQuestions + (nbQuestions > 1 ? " questions pour retrouver chaque définition parmi quatre." : " question pour retrouver la définition parmi quatre.");
    boutonsFin([
      ["Faire l'exercice", "", lancerExercice],
      ...(reste ? [[reste > 1 ? reste + " cartes de plus" : "1 carte de plus", "secondaire", () => lancerRevision(suite.cartes)]] : []),
      ["J'ai fini", "secondaire", retourListe]
    ]);
  }
  function retourListe() {
    annulable = null;
    $("ecran-revision").hidden = true;
    $("ecran-exercice").hidden = true;
    $("ecran-fin").hidden = true;
    $("ecran-liste").hidden = false;
    envers = false;
    afficherListe();
    if (window.EcranMonture) EcranMonture.verifierEtMontrer(700, () => !$("ecran-liste").hidden);      // une monture qui attendait
  }

  // ---------------- L'exercice de fin : la bonne définition parmi quatre cartes ----------------
  // Les termes viennent du tour qu'on vient de finir (d'abord ceux qui ont dû revenir). Les trois fausses cartes
  // sont d'autres définitions de la même matière, du même thème quand il y en a assez : elles se ressemblent.
  // Une erreur renvoie la carte au tiroir 1.
  // Nombre de questions selon la matière : 15 pour celles qui ont le plus de définitions à savoir, 10 pour les autres.
  // Jamais plus que le nombre de cartes du tour : un tour de 6 cartes donne 6 questions. Pour changer : ces nombres.
  const NB_EXERCICE = { U3: 15, U5: 15, U43: 15, U42: 10, U41: 10 }, NB_EXERCICE_AUTRE = 10;
  // Un tour lancé par la mission « Récite 2 définitions » (definitions.html#reviser) : exercice de 3 questions au plus
  const EXO_MISSION = 3;
  let exoMax = Infinity;
  const nbExercice = () => Math.min(NB_EXERCICE[toutes[0].epreuve] || NB_EXERCICE_AUTRE, toutes.length, exoMax);
  let exo = null;       // { questions: [définitions], rang, justes, ratees: [définitions], repondu }
  function lancerExercice() {
    annulable = null;
    $("def-annuler-fin").hidden = true;
    // S'il y a plus de cartes que de questions : d'abord celles qui ont dû revenir, puis les « à savoir par cœur », puis le reste
    const sues = toutes.filter(d => !ratees.includes(d));
    const autres = melanger(sues.filter(parCoeur)).concat(melanger(sues.filter(d => !parCoeur(d))));
    exo = { questions: melanger(ratees.slice()).concat(autres).slice(0, nbExercice()), rang: 0, justes: 0, ratees: [], repondu: false };
    exo.questions = melanger(exo.questions);
    $("ecran-exercice").style.minHeight = "";
    $("ecran-fin").hidden = true;
    $("ecran-revision").hidden = true;
    $("ecran-exercice").hidden = false;
    montrerQuestion();
    $("ecran-exercice").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function montrerQuestion() {
    const d = exo.questions[exo.rang];
    exo.repondu = false;
    calmeJusqua = Date.now() + PAUSE_APPUI;
    // La page garde sa hauteur pendant l'exercice : la question suivante, plus courte (sans verdict), ne fait pas
    // remonter le pied de page sous le doigt (un double appui sur « Question suivante » ouvrait les mentions légales)
    const ecran = $("ecran-exercice");
    if (!ecran.hidden) ecran.style.minHeight = Math.max(ecran.offsetHeight, parseFloat(ecran.style.minHeight) || 0) + "px";
    $("ecran-exercice").dataset.epreuve = d.epreuve;
    $("exo-matiere").textContent = nomCourt(d.epreuve);
    $("exo-avancement").textContent = "Question " + (exo.rang + 1) + " / " + exo.questions.length;
    $("exo-barre").style.width = Math.round(exo.rang / exo.questions.length * 100) + "%";
    $("exo-terme").textContent = d.terme;
    $("exo-retour").textContent = "";
    $("exo-retour").className = "exo-retour";
    $("exo-explication").hidden = true;
    $("exo-suivant").hidden = true;
    // Trois fausses cartes : même thème d'abord, puis le reste de la matière
    const memeMatiere = DEFS.filter(x => x.epreuve === d.epreuve && x.id !== d.id && x.definition !== d.definition);
    const memeTheme = melanger(memeMatiere.filter(x => x.theme === d.theme)), ailleurs = melanger(memeMatiere.filter(x => x.theme !== d.theme));
    const cartes = melanger([d].concat(memeTheme.concat(ailleurs).slice(0, 3)));
    const zone = $("exo-choix");
    zone.innerHTML = "";
    cartes.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "exo-carte";
      b.innerHTML = '<span class="exo-lettre" aria-hidden="true"></span><span class="exo-texte"></span>';
      b.querySelector(".exo-lettre").textContent = "ABCD"[i];
      ecrireTexteMath(b.querySelector(".exo-texte"), c.definition);
      b.dataset.def = c.id;
      b.onclick = e => choisirCarte(c, b, e);
      zone.appendChild(b);
    });
    const premier = zone.querySelector("button");
    if (premier) premier.focus({ preventScroll: true });
  }
  function choisirCarte(c, bouton, evenement) {
    if (!exo || exo.repondu || tropTot()) return;
    exo.repondu = true;
    const d = exo.questions[exo.rang], juste = c.id === d.id;
    [...$("exo-choix").children].forEach(b => {
      b.disabled = true;
      if (b.dataset.def === d.id) b.classList.add("juste");
    });
    if (juste) {
      exo.justes++;
      if (typeof window.etincelles === "function" && evenement && evenement.clientX) window.etincelles(evenement.clientX, evenement.clientY);
    } else {
      bouton.classList.add("faux");
      exo.ratees.push(d);
      noter(d.id, false);              // elle n'était pas vraiment sue : retour au tiroir 1
    }
    if (window.Sons) Sons[juste ? "juste" : "faux"]();
    if (juste) allumer($("exo-barre"), bouton); else $("exo-barre").style.removeProperty("--trajet");
    $("exo-barre").style.width = Math.round((exo.rang + 1) / exo.questions.length * 100) + "%";      // la barre avance dès la réponse, comme au QCM
    $("exo-retour").className = "exo-retour " + (juste ? "bien" : "mal");
    $("exo-retour").textContent = juste ? "C'est la bonne définition." : "Tu as choisi la définition de «\u00a0" + c.terme + "\u00a0». La bonne est entourée en vert\u00a0: elle repasse dans «\u00a0à revoir\u00a0».";
    $("exo-explication").hidden = !d.explication;
    ecrireTexteMath($("exo-explication"), d.explication ? "Pour comprendre : " + d.explication : "");
    const dernier = exo.rang + 1 >= exo.questions.length;
    $("exo-suivant").textContent = dernier ? "Voir mon résultat" : "Question suivante";
    $("exo-suivant").hidden = false;
    $("exo-suivant").focus({ preventScroll: true });
    calmeJusqua = Date.now() + PAUSE_APPUI;      // un double appui sur une carte ne passe pas la correction
    montrerRetour();
  }
  // Après une réponse, descend juste ce qu'il faut pour voir le verdict et « Question suivante » au-dessus de la
  // barre d'onglets du téléphone (comme la correction du QCM). Rien ne bouge s'ils sont déjà visibles.
  function montrerRetour() {
    const bas = $("exo-suivant").getBoundingClientRect().bottom + 16;
    const limite = window.innerHeight - (matchMedia("(max-width: 720px)").matches ? 96 : 0);
    if (bas <= limite) return;
    const haut = $("exo-retour").getBoundingClientRect().top - 80;      // jamais au-delà du haut du verdict (sous l'en-tête)
    const dy = Math.min(bas - limite, Math.max(0, haut));
    if (dy > 0) window.scrollBy({ top: dy, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function questionSuivante() {
    if (!exo || !exo.repondu || tropTot()) return;
    exo.rang++;
    if (exo.rang < exo.questions.length) montrerQuestion();
    else finirExercice();
  }
  function finirExercice() {
    const total = exo.questions.length, justes = exo.justes, aRevoir = exo.ratees.slice();
    // L'écran de fin garde la hauteur de l'exercice : le pied de page ne remonte pas sous le doigt (un double appui
    // sur « Voir mon résultat » ouvrait les mentions légales), et ses boutons attendent la fin de la pause
    const hauteur = $("ecran-exercice").offsetHeight;
    calmeJusqua = Date.now() + PAUSE_APPUI;
    $("ecran-exercice").hidden = true;
    $("ecran-exercice").style.minHeight = "";
    $("ecran-fin").hidden = false;
    $("def-fin-exo").hidden = true;
    $("def-fin-gains").hidden = true;
    poserCartes(exo.questions.map(d => !aRevoir.includes(d)), () => window.Sons?.fin(Math.round((justes / total) * 100), true));
    $("def-fin-titre").textContent = "Exercice : " + justes + " / " + total;
    $("def-fin-texte").textContent = justes === total
      ? "Tu as retrouvé chaque définition parmi les quatre cartes. Elles reviendront plus tard, pour vérifier que tu les sais toujours."
      : (aRevoir.length > 1 ? "Les " + aRevoir.length + " définitions ratées repassent" : "La définition ratée repasse") + " dans « à revoir » : refais un tour avec " + (aRevoir.length > 1 ? "elles" : "elle") + " pour " + (aRevoir.length > 1 ? "les" : "la") + " fixer.";
    listeFin(aRevoir.length > 1 ? "Les " + aRevoir.length + " ratées :" : "La définition ratée :", aRevoir);
    if (typeof montrerCompagnon === "function") montrerCompagnon($("def-fin-compagnon"), justes === total ? "clin-doeil" : justes / total >= 0.6 ? "bouche-ouverte" : "pensif");
    exo = null;
    boutonsFin(aRevoir.length
      ? [[aRevoir.length > 1 ? "Revoir ces " + aRevoir.length + " définitions" : "Revoir cette définition", "", () => lancerRevision(aRevoir)], ["Retour à la liste", "secondaire", retourListe]]
      : [["Retour à la liste", "", retourListe]]);
    $("ecran-fin").style.marginBottom = Math.max(0, hauteur - $("ecran-fin").offsetHeight) + "px";
  }

  // ---------------- Branchements ----------------
  $("def-recherche").addEventListener("input", e => { recherche = e.target.value; afficherThemes(); afficherListe(); });
  function poserFiltres() {
    $("def-tombees").setAttribute("aria-checked", tombeesSeules);
    $("def-tombees-texte").classList.toggle("actif", tombeesSeules);
    afficherThemes(); afficherListe();
  }
  $("def-tombees").addEventListener("click", () => { tombeesSeules = !tombeesSeules; poserFiltres(); });
  $("def-tombees-texte").addEventListener("click", () => $("def-tombees").click());
  // « Effacer la recherche et les filtres » : tout revient à la liste complète de la matière
  $("def-effacer").onclick = () => {
    recherche = ""; $("def-recherche").value = ""; tombeesSeules = false; theme = "Tous";
    majAdresse(); poserFiltres();
    $("def-reviser").focus({ preventScroll: true });
  };
  // Bouton doré : les cartes à voir aujourd'hui (voir paquetPropose)
  $("def-reviser").onclick = () => {
    const defs = defsAffichees();
    if (defs.length) lancerRevision(paquetPropose(defs, lireMemoire(), Date.now()).cartes);
  };
  $("def-envers").onclick = () => lancerEnvers(defsAffichees());
  brancherGlisse();
  $("def-reprendre").onclick = () => { const pause = seanceEnPause(epreuve); if (pause) lancerRevision(null, pause); else afficherListe(); };
  $("def-abandonner").onclick = () => { oublierSeance(epreuve); afficherListe(); $("def-reviser").focus({ preventScroll: true }); };
  $("def-carte").addEventListener("click", () => retourner());
  $("def-retourner").onclick = () => retourner();
  $("def-savais").onclick = () => repondre(true);
  $("def-arevoir").onclick = () => repondre(false);
  $("def-annuler").onclick = annulerReponse;
  $("def-annuler-fin").onclick = annulerReponse;
  $("def-arreter").onclick = retourListe;
  $("exo-arreter").onclick = retourListe;
  $("exo-suivant").onclick = questionSuivante;
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    // Exercice : A, B, C, D (ou 1 à 4) choisissent une carte
    if (!$("ecran-exercice").hidden && exo && !exo.repondu) {
      const n = "abcd".indexOf(e.key.toLowerCase()) >= 0 ? "abcd".indexOf(e.key.toLowerCase()) : "1234".indexOf(e.key);
      const b = n >= 0 ? $("exo-choix").children[n] : null;
      if (b) { e.preventDefault(); b.click(); }
      return;
    }
    if (e.key === "Backspace" && annulable && !$("ecran-fin").hidden) { e.preventDefault(); annulerReponse(); return; }
    if ($("ecran-revision").hidden) return;
    if (e.key === " " || e.key === "Enter") {
      if (!$("def-carte").classList.contains("retournee")) { e.preventDefault(); retourner(); }
    } else if (e.key === "ArrowRight") { e.preventDefault(); repondre(true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); repondre(false); }
    else if (e.key === "Backspace" && annulable) { e.preventDefault(); annulerReponse(); }
  });

  // Montre une définition précise (#D-U5-027) : liste de sa matière et de son thème, sans recherche ni filtre,
  // puis la page descend jusqu'à elle et la met en valeur un instant (style.css, .def-cible)
  function montrerDefinition(d) {
    epreuve = d.epreuve; theme = d.theme; recherche = ""; $("def-recherche").value = ""; tombeesSeules = false;
    $("ecran-revision").hidden = true; $("ecran-exercice").hidden = true; $("ecran-fin").hidden = true; $("ecran-liste").hidden = false;
    toutAfficher(); poserFiltres();
    const li = document.getElementById(d.id);
    if (!li) return;
    li.classList.remove("def-cible"); const plus = li.querySelector(".def-comprendre"); if (plus && !li.classList.contains("ouverte")) plus.click();
    void li.offsetWidth; li.classList.add("def-cible");
    // Sans défilement animé : les définitions ont une hauteur estimée tant qu'elles sont hors de l'écran (content-visibility)
    li.tabIndex = -1;                                 // le lecteur d'écran arrive sur la définition
    setTimeout(() => { li.scrollIntoView({ block: "center" }); li.focus({ preventScroll: true }); }, 0);
  }
  // L'adresse change sans recharger (lien dans la page, retour arrière) : #D-… (une définition), #reviser, #U5 ou #U5/thème
  window.addEventListener("hashchange", () => {
    const d = defDeLAdresse();
    if (d) { montrerDefinition(d); return; }
    if (location.hash === "#reviser") { reviserDepuisMission(); return; }
    const [code, th] = location.hash.slice(1).split("/");
    if (!epreuvesAvecDefs.some(e => e.code === code)) return;
    epreuve = code;
    try { theme = th ? decodeURIComponent(th) : "Tous"; } catch (e) { theme = "Tous"; }
    if (theme !== "Tous" && !defsEpreuve().some(x => x.theme === theme)) theme = "Tous";
    annulable = null; exo = null;
    $("ecran-revision").hidden = true; $("ecran-exercice").hidden = true; $("ecran-fin").hidden = true; $("ecran-liste").hidden = false;
    toutAfficher();
  });
  // definitions.html#reviser (mission « Récite 2 définitions » de l'accueil) : la révision laissée en pause, sinon un tour
  // court de cartes à voir aujourd'hui dans l'épreuve de l'élève (pas 15 cartes d'un coup pour une mission de 2)
  const TOUR_MISSION = 5;
  function reviserDepuisMission() {
    const pause = seanceEnPause(epreuve);
    if (pause) { lancerRevision(null, pause); exoMax = EXO_MISSION; return; }
    const defs = defsEpreuve();
    if (defs.length) { lancerRevision(paquetPropose(defs, lireMemoire(), Date.now()).cartes.slice(0, TOUR_MISSION)); exoMax = EXO_MISSION; }
  }

  if (!epreuvesAvecDefs.length) {
    $("ecran-liste").innerHTML = '<p class="aide">Les définitions arrivent très bientôt.</p>';
  } else {
    toutAfficher();
    const d = defDeLAdresse();
    if (d) montrerDefinition(d);
    // definitions.html#reviser (mission « Récite 2 définitions » de l'accueil) : droit en révision, sur les cartes à voir
    // aujourd'hui (comme le bouton doré), ou la révision laissée en pause
    else if (veutReviser) reviserDepuisMission();
  }
})();
