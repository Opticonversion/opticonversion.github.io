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
// À la fin d'un tour, un exercice : pour un terme, choisir la bonne définition parmi quatre cartes.
// Mémoire : localStorage « definitions » = { "D-U5-001": { s: 1 (je savais) ou 0 (à revoir), t: horodatage, b: tiroir 1 à 5 } }
// Gardée dans ce navigateur seulement (pas encore synchronisée avec le compte élève).
// Révision en cours : localStorage « definitions-seances » = { "U42": { pile: [ids qui restent], toutes: [ids], sues1, ratees: [ids] } }.
// Une révision quittée (changement de matière, « Arrêter », page fermée) reste en pause : la page de sa matière
// propose de la reprendre là où l'élève s'était arrêté.
// =====================================================================

(function () {
  const $ = id => document.getElementById(id);
  const DEFS = typeof DEFINITIONS !== "undefined" ? DEFINITIONS : [];

  // ---------------- Mémoire de révision ----------------
  const lireMemoire = () => { try { return JSON.parse(localStorage.getItem("definitions") || "{}"); } catch (e) { return {}; } };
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
    const m = lireMemoire();
    const b = savait ? Math.min(DERNIER, Math.max(1, tiroirDe(m[id])) + 1) : 1;      // sue : un tiroir de plus ; à revoir : retour au tiroir 1
    m[id] = { s: savait ? 1 : 0, t: Date.now(), b };
    try { localStorage.setItem("definitions", JSON.stringify(m)); } catch (e) {}
  }

  // ---------------- État de l'affichage ----------------
  const epreuvesAvecDefs = EPREUVES.filter(e => DEFS.some(d => d.epreuve === e.code));
  let epreuve = null, theme = "Tous", recherche = "", tombeesSeules = false, parCoeurSeules = false;
  const parCoeur = d => d.indispensable === true;
  const MENTION = "À savoir par cœur";

  // Lecture de l'adresse : definitions.html#U5 ou #U5/Réfraction ; #D-U5-027 = une définition précise
  // (liens de la recherche du site, recherche.js) : sa matière et son thème s'ouvrent, la page descend jusqu'à elle.
  const defDeLAdresse = () => /^#D-/.test(location.hash) ? DEFS.find(d => d.id === decodeURIComponent(location.hash.slice(1))) : null;
  {
    const d = defDeLAdresse();
    const [code, th] = location.hash.slice(1).split("/");
    if (d) { epreuve = d.epreuve; theme = d.theme; }
    else if (epreuvesAvecDefs.some(e => e.code === code)) { epreuve = code; if (th) theme = decodeURIComponent(th); }
  }
  if (!epreuve && epreuvesAvecDefs.length) epreuve = epreuvesAvecDefs[0].code;

  // Recherche sans tenir compte des accents ni des majuscules
  const simplifier = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Surligne le mot cherché dans un texte (en ignorant les accents)
  const avecMath = t => typeof t === "string" && (t.indexOf("[[") >= 0 || t.indexOf("\n") >= 0);
  function surligner(texte) {
    const q = simplifier(recherche.trim());
    if (q.length < 2) return echapper(texte);
    const simple = simplifier(texte);
    let res = "", i = 0, k;
    while ((k = simple.indexOf(q, i)) !== -1) {
      res += echapper(texte.slice(i, k)) + "<mark>" + echapper(texte.slice(k, k + q.length)) + "</mark>";
      i = k + q.length;
    }
    return res + echapper(texte.slice(i));
  }

  const defsEpreuve = () => DEFS.filter(d => d.epreuve === epreuve);
  // Les définitions de la matière qui passent la recherche et les filtres, tous thèmes confondus
  function defsFiltrees() {
    const q = simplifier(recherche.trim());
    return defsEpreuve().filter(d =>
      (!tombeesSeules || (Array.isArray(d.sessions) && d.sessions.length > 0)) &&
      (!parCoeurSeules || parCoeur(d)) &&
      (!q || simplifier(d.terme + " " + d.definition + " " + (d.explication || "") + " " + d.theme).includes(q)));
  }
  const filtresActifs = () => !!recherche.trim() || tombeesSeules || parCoeurSeules;
  function defsAffichees() {
    const q = simplifier(recherche.trim());
    const defs = defsEpreuve().filter(d =>
      (theme === "Tous" || d.theme === theme) &&
      (!tombeesSeules || (Array.isArray(d.sessions) && d.sessions.length > 0)) &&
      (!parCoeurSeules || parCoeur(d)) &&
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
  function badge(d) {
    const tombee = Array.isArray(d.sessions) && d.sessions.length > 0;
    const s = document.createElement("span");
    s.className = "def-badge " + (tombee ? "tombee" : "probable");
    s.textContent = tombee ? "★ Tombée en " + d.sessions.slice().sort().join(", ") : "Pas encore tombée";
    s.title = tombee ? "Déjà demandée à l'écrit du BTS" : "Au programme, mais pas encore demandée à l'écrit du BTS";
    return s;
  }

  // « Utilisée dans les sujets 2018, 2021 » : la notion sert dans le sujet sans qu'on demande de la définir.
  // (N'influence ni le badge « Tombée » ni le filtre « déjà tombées », qui ne regardent que sessions.)
  function mentionUtilise(d) {
    if (!Array.isArray(d.utilise) || !d.utilise.length) return null;
    const p = document.createElement("span");
    p.className = "def-utilise";
    p.textContent = "Sert dans " + (d.utilise.length > 1 ? "les sujets " : "le sujet ") + d.utilise.slice().sort().join(", ");
    p.title = "La notion sert dans le sujet, sans qu'on demande de la définir";
    return p;
  }

  // ---------------- Les onglets d'épreuves et de thèmes ----------------
  function afficherEpreuves() {
    const zone = $("def-epreuves");
    zone.innerHTML = "";
    EPREUVES.forEach(e => {
      const n = DEFS.filter(d => d.epreuve === e.code).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "def-epreuve" + (e.code === epreuve ? " actif" : "");
      b.dataset.epreuve = e.code;
      b.setAttribute("aria-pressed", e.code === epreuve);
      b.setAttribute("aria-label", e.nom + (n ? ", " + n + " définitions" : ", bientôt"));
      b.disabled = n === 0;
      b.innerHTML = '<b></b><span></span>';
      b.querySelector("b").textContent = e.court || e.code;
      b.querySelector("span").textContent = n ? n : "bientôt";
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
        + (parCoeurSeules ? " à savoir par cœur" : nbCoeur ? ", dont " + nbCoeur + " à savoir par cœur" : "");
    // Deux groupes, chacun avec son titre, dès que la liste mélange les deux
    const deuxGroupes = nbCoeur > 0 && nbCoeur < defs.length;
    const titreGroupe = (nom, nombre) => {
      const li = document.createElement("li");
      li.className = "def-groupe";
      li.innerHTML = '<h2 class="def-groupe-nom"></h2><span class="def-groupe-nb"></span>';
      li.querySelector(".def-groupe-nom").textContent = nom;
      li.querySelector(".def-groupe-nb").textContent = nombre;
      liste.appendChild(li);
    };
    defs.forEach((d, rang) => {
      if (deuxGroupes && rang === 0) titreGroupe(MENTION, nbCoeur);
      if (deuxGroupes && rang === nbCoeur) titreGroupe("Les autres définitions", defs.length - nbCoeur);
      const li = document.createElement("li");
      li.className = "def" + (parCoeur(d) ? " par-coeur" : "");
      li.id = d.id;                                   // ancre : definitions.html#D-U5-027
      // Le terme est un titre de niveau 3 quand la liste a ses deux groupes (titres de niveau 2), sinon de niveau 2
      li.innerHTML = '<div class="def-haut"><h' + (deuxGroupes ? 3 : 2) + ' class="def-terme"></h' + (deuxGroupes ? 3 : 2) + '></div><p class="def-texte"></p><div class="def-bas"><span class="def-theme"></span></div>';
      // L'explication : sous la phrase à réciter, plus petite et plus discrète (elle aide à comprendre, on ne la récite pas)
      if (d.explication) {
        const ex = document.createElement("p");
        ex.className = "def-explication";
        ex.innerHTML = "<b>Pour comprendre :</b> " + (avecMath(d.explication) ? texteMathHTML(d.explication) : surligner(d.explication));
        li.querySelector(".def-bas").before(ex);
      }
      li.querySelector(".def-terme").innerHTML = surligner(d.terme);
      li.querySelector(".def-texte").innerHTML = avecMath(d.definition) ? texteMathHTML(d.definition) : surligner(d.definition);
      li.querySelector(".def-theme").textContent = d.theme;
      if (parCoeur(d)) li.querySelector(".def-bas").prepend(mentionParCoeur());
      li.querySelector(".def-haut").appendChild(badge(d));
      const utilise = mentionUtilise(d);
      if (utilise) li.querySelector(".def-haut").after(utilise);
      const etat = m[d.id];
      if (etat) {
        const e = document.createElement("span");
        e.className = "def-etat " + (etat.s ? "sue" : "arevoir");
        e.textContent = ["", "À revoir", "Sue une fois", "Acquise"][tiroirDe(etat)];
        li.querySelector(".def-bas").appendChild(e);
      }
      liste.appendChild(li);
    });
    // Barre : définitions sues (« je savais ») et marquées à revoir, parmi celles affichées
    const bilan = { total: defs.length, faites: defs.filter(d => m[d.id]).length, reussies: defs.filter(d => m[d.id] && m[d.id].s).length };
    const zone = $("def-progression");
    zone.innerHTML = "";
    const maintenant = Date.now();
    const nouvelles = bilan.total - bilan.faites, dues = defs.filter(d => aVoir(m[d.id], maintenant)).length;
    if (defs.length && typeof creerBarreProgression === "function") {
      zone.appendChild(creerBarreProgression(bilan, {
        titre: "Ta révision",
        detail: bilan.faites === 0 ? "Pas encore révisées : lance le mode révision !"
          : dues + " à voir aujourd'hui" + (nouvelles ? ", dont " + nouvelles + " pas encore vue" + (nouvelles > 1 ? "s" : "") : "") + (defs.length - dues ? " · " + (defs.length - dues) + " déjà sue" + (defs.length - dues > 1 ? "s" : "") + ", à revoir plus tard" : "")
      }));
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
    // Une révision en pause dans cette matière : on propose de la reprendre (c'est alors le bouton doré)
    const pause = seanceEnPause(epreuve);
    $("def-reprise").hidden = !pause;
    if (pause) $("def-reprise-texte").textContent = "Révision en pause : il te reste " + pause.pile.length + (pause.pile.length > 1 ? " cartes" : " carte") + " sur " + pause.toutes.length + ".";
    $("def-reviser").classList.toggle("secondaire", !!pause);
    // Deux boutons quand la liste mélange les deux groupes : les « à savoir par cœur » en premier (bouton doré), puis tout
    const icone = '<span class="ico i-cartes" aria-hidden="true"></span> ';
    // Le bouton doré ne prend que les cartes « à voir » (nouvelles, tiroir 1, ou repos fini) : c'est le principe des
    // tiroirs. « Tout réviser » reprend tout, cartes au repos comprises.
    const choix = paquetPropose(defs, m, maintenant), n = choix.cartes.length;
    // Aucune définition : pas de bouton de révision, mais un bouton pour tout effacer
    $("def-reviser").hidden = defs.length === 0;
    $("def-effacer").hidden = !(defs.length === 0 && (filtresActifs() || theme !== "Tous"));
    $("def-reviser").innerHTML = icone + "Réviser " + (choix.parCoeur ? (n > 1 ? "les " + n : "la définition") + " à savoir par cœur" : n > 1 ? "ces " + n + " définitions" : "cette définition");
    $("def-reviser-tout").hidden = n === defs.length;
    $("def-reviser-tout").textContent = "Tout réviser (" + defs.length + ")";
    $("def-repos").hidden = !choix.repos;
    $("def-repos").textContent = choix.toutAuRepos ? "Tu sais déjà tout pour aujourd'hui : rien à revoir, mais tu peux quand même faire un tour."
      : choix.repos + (choix.repos > 1 ? " définitions déjà sues ne sont pas dans ce tour : elles reviendront" : " définition déjà sue n'est pas dans ce tour : elle reviendra") + " plus tard, pour vérifier.";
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
  // Une carte pas sue revient après ce nombre d'autres cartes (à la fin s'il en reste moins) : assez tôt pour que
  // l'élève s'en souvienne encore, assez tard pour qu'il doive la retrouver de mémoire. Pour changer : ce nombre.
  const RETOUR_CARTE = 4;
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

  // ----- La révision en cours est gardée après chaque carte, une par matière -----
  const lireSeances = () => { try { return JSON.parse(localStorage.getItem("definitions-seances") || "{}") || {}; } catch (e) { return {}; } };
  const ecrireSeances = s => { try { localStorage.setItem("definitions-seances", JSON.stringify(s)); } catch (e) {} };
  function garderSeance() {
    if (!toutes.length) return;
    const s = lireSeances(), ids = t => t.map(d => d.id);
    s[toutes[0].epreuve] = { pile: ids(pile), toutes: ids(toutes), sues1, ratees: ids(ratees) };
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
    return { pile: p, toutes: t, ratees: r, sues1: Math.max(0, Math.min(Number(g.sues1) || 0, t.length)) };
  }

  function lancerRevision(defs, reprise) {
    annulable = null;
    if (reprise) {
      // On reprend là où l'élève s'était arrêté : même pile, même carte
      pile = reprise.pile; toutes = reprise.toutes; sues1 = reprise.sues1; ratees = reprise.ratees;
    } else {
      // L'ordre des tiroirs : d'abord le tiroir 1 (à revoir), puis les cartes jamais vues, puis les tiroirs suivants ;
      // et dans chacun de ces paquets, les « à savoir par cœur » passent avant les autres.
      const m = lireMemoire(), rang = d => { const b = tiroirDe(m[d.id]); return (b === 1 ? 0 : b === 0 ? 1 : b) * 2 + (parCoeur(d) ? 0 : 1); };
      pile = [...new Set(defs.map(rang))].sort((x, y) => x - y).flatMap(g => melanger(defs.filter(d => rang(d) === g)));
      toutes = pile.slice(); sues1 = 0; ratees = [];
      garderSeance();                    // une nouvelle révision remplace celle qui était en pause dans cette matière
    }
    $("ecran-liste").hidden = true;
    $("ecran-fin").hidden = true;
    $("ecran-exercice").hidden = true;
    $("ecran-revision").hidden = false;
    montrerCarte();
    $("ecran-revision").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function montrerCarte() {
    const d = pile[0], revient = ratees.includes(d);
    $("def-avancement").textContent = "Reste " + pile.length + (pile.length > 1 ? " cartes" : " carte");
    $("def-barre").style.width = Math.round((toutes.length - pile.length) / toutes.length * 100) + "%";
    $("def-carte").classList.remove("retournee");
    $("def-annonce").textContent = "";
    $("def-carte").classList.toggle("par-coeur", parCoeur(d));
    $("def-carte-theme").textContent = $("def-carte-theme-2").textContent = d.theme + (parCoeur(d) ? " · " + MENTION : "");
    $("def-carte-terme").textContent = $("def-carte-terme-2").textContent = d.terme;
    ecrireTexteMath($("def-carte-definition"), d.definition);
    $("def-carte-explication").hidden = !d.explication;
    ecrireTexteMath($("def-carte-explication"), d.explication ? "Pour comprendre : " + d.explication : "");
    $("def-carte-badge").replaceChildren(...[badge(d), mentionUtilise(d)].filter(Boolean));
    $("def-carte-retour").hidden = !revient;          // « Elle revient » : la carte n'était pas sue tout à l'heure
    $("def-actions-recto").hidden = false;
    $("def-actions-verso").hidden = true;
    $("def-retourner").focus({ preventScroll: true });
    montrerAnnuler(!!annulable);
  }
  // ----- Annuler la dernière réponse (« Je savais » ou « À revoir » touché trop vite) -----
  let annulable = null;      // { pile, toutes, sues1, ratees, id, avant } : l'état juste avant la réponse
  function montrerAnnuler(oui) {
    const d = oui && annulable ? DEFS.find(x => x.id === annulable.id) : null;
    $("def-annuler").hidden = !d;
    if (d) $("def-annuler-terme").textContent = d.terme;
    $("def-annuler-fin").hidden = true;
  }
  function annulerReponse() {
    if (!annulable) return;
    const a = annulable;
    annulable = null;
    // La mémoire de la carte redevient ce qu'elle était (ou rien, si elle n'avait jamais été vue)
    const m = lireMemoire();
    if (a.avant) m[a.id] = a.avant; else delete m[a.id];
    try { localStorage.setItem("definitions", JSON.stringify(m)); } catch (e) {}
    pile = a.pile; toutes = a.toutes; sues1 = a.sues1; ratees = a.ratees;
    garderSeance();
    $("ecran-fin").hidden = true;
    $("ecran-revision").hidden = false;
    montrerCarte();
    retourner();                        // la carte revient retournée : l'élève choisit à nouveau
    $("def-annonce").textContent = "Réponse annulée. " + $("def-annonce").textContent;
  }
  function retourner() {
    if ($("ecran-revision").hidden || $("def-carte").classList.contains("retournee")) return;
    $("def-carte").classList.add("retournee");
    montrerAnnuler(false);              // la carte suivante est retournée : on ne peut plus annuler la précédente
    annulable = null;
    $("def-annonce").textContent = pile[0].terme + " : " + texteMathLu(pile[0].definition) + (pile[0].explication ? " Pour comprendre : " + texteMathLu(pile[0].explication) : "");
    $("def-actions-recto").hidden = true;
    $("def-actions-verso").hidden = false;
    $("def-savais").focus({ preventScroll: true });
  }
  function repondre(savait) {
    if (!$("def-carte").classList.contains("retournee")) return;
    // Ce qu'il faut pour annuler cette réponse : la révision et la mémoire de cette carte, telles qu'avant
    annulable = { pile: pile.slice(), toutes: toutes.slice(), sues1, ratees: ratees.slice(), id: pile[0].id, avant: lireMemoire()[pile[0].id] };
    const d = pile.shift();
    noter(d.id, savait);
    if (savait) { if (!ratees.includes(d)) sues1++; }
    else {
      // Pas sue : elle retourne dans la pile, quelques cartes plus loin, et reviendra dans ce tour jusqu'à être sue
      if (!ratees.includes(d)) ratees.push(d);
      pile.splice(Math.min(RETOUR_CARTE, pile.length), 0, d);
    }
    if (pile.length) { garderSeance(); if (savait && window.Sons) Sons.juste(); montrerCarte(); }
    else terminer();
  }
  // Boutons de l'écran de fin
  function boutonsFin(liste) {
    const actions = $("def-fin-actions");
    actions.innerHTML = "";
    liste.forEach(([texte, classe, action]) => { const b = document.createElement("button"); b.type = "button"; b.className = "bouton " + classe; b.textContent = texte; b.onclick = action; actions.appendChild(b); });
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
  function terminer() {
    oublierSeance(toutes[0].epreuve);      // tour fini : plus rien à reprendre
    window.compter?.("definitions-finies-" + toutes[0].epreuve, "Révision de définitions finie (" + toutes[0].epreuve + ")");     // statistiques anonymes (compter.js)
    $("ecran-revision").hidden = true;
    $("ecran-fin").hidden = false;
    const total = toutes.length, parfait = sues1 === total, n = ratees.length;
    if (window.Sons) Sons.fin(Math.round((sues1 / total) * 100));
    $("def-fin-titre").textContent = parfait ? (total > 1 ? "Toutes sues du premier coup" : "Sue du premier coup") : sues1 + " / " + total + " sues du premier coup";
    $("def-fin-texte").textContent = (parfait
      ? (total > 1 ? "Elles reviendront plus tard, pour vérifier que tu les sais toujours." : "Elle reviendra plus tard, pour vérifier que tu la sais toujours.")
      : (n > 1 ? "Les " + n + " autres sont revenues" : "L'autre est revenue") + " quelques cartes plus loin, jusqu'à ce que tu " + (n > 1 ? "les" : "la") + " saches. Tu " + (n > 1 ? "les" : "la") + " reverras demain.")
      + " Vérifie maintenant avec l'exercice : pour chaque terme, retrouve la bonne définition parmi quatre cartes.";
    listeFin(n > 1 ? "Les " + n + " qui sont revenues :" : "Celle qui est revenue :", ratees);
    if (typeof montrerCompagnon === "function") montrerCompagnon($("def-fin-compagnon"), parfait ? "choque" : sues1 / total >= 0.6 ? "bouche-ouverte" : "pensif");
    const nbQuestions = nbExercice();
    $("def-annuler").hidden = true;
    $("def-annuler-fin").hidden = !annulable;
    boutonsFin([
      ["Faire l'exercice (" + nbQuestions + (nbQuestions > 1 ? " questions)" : " question)"), "", lancerExercice],
      ["Retour à la liste", "secondaire", retourListe]
    ]);
  }
  function retourListe() {
    annulable = null;
    $("ecran-revision").hidden = true;
    $("ecran-exercice").hidden = true;
    $("ecran-fin").hidden = true;
    $("ecran-liste").hidden = false;
    afficherListe();
  }

  // ---------------- L'exercice de fin : la bonne définition parmi quatre cartes ----------------
  // Les termes viennent du tour qu'on vient de finir (d'abord ceux qui ont dû revenir). Les trois fausses cartes
  // sont d'autres définitions de la même matière, du même thème quand il y en a assez : elles se ressemblent.
  // Une erreur renvoie la carte au tiroir 1.
  // Nombre de questions selon la matière : 15 pour celles qui ont le plus de définitions à savoir, 10 pour les autres.
  // Jamais plus que le nombre de cartes du tour : un tour de 6 cartes donne 6 questions. Pour changer : ces nombres.
  const NB_EXERCICE = { U3: 15, U5: 15, U43: 15, U42: 10, U41: 10 }, NB_EXERCICE_AUTRE = 10;
  const nbExercice = () => Math.min(NB_EXERCICE[toutes[0].epreuve] || NB_EXERCICE_AUTRE, toutes.length);
  let exo = null;       // { questions: [définitions], rang, justes, ratees: [définitions], repondu }
  function lancerExercice() {
    annulable = null;
    $("def-annuler-fin").hidden = true;
    // S'il y a plus de cartes que de questions : d'abord celles qui ont dû revenir, puis les « à savoir par cœur », puis le reste
    const sues = toutes.filter(d => !ratees.includes(d));
    const autres = melanger(sues.filter(parCoeur)).concat(melanger(sues.filter(d => !parCoeur(d))));
    exo = { questions: melanger(ratees.slice()).concat(autres).slice(0, nbExercice()), rang: 0, justes: 0, ratees: [], repondu: false };
    exo.questions = melanger(exo.questions);
    $("ecran-fin").hidden = true;
    $("ecran-revision").hidden = true;
    $("ecran-exercice").hidden = false;
    montrerQuestion();
    $("ecran-exercice").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function montrerQuestion() {
    const d = exo.questions[exo.rang];
    exo.repondu = false;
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
    if (!exo || exo.repondu) return;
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
    $("exo-retour").className = "exo-retour " + (juste ? "bien" : "mal");
    $("exo-retour").textContent = juste ? "C'est la bonne définition." : "Ce n'est pas celle-là : la bonne est entourée en vert. Cette définition repasse dans « à revoir ».";
    $("exo-explication").hidden = !d.explication;
    ecrireTexteMath($("exo-explication"), d.explication ? "Pour comprendre : " + d.explication : "");
    const dernier = exo.rang + 1 >= exo.questions.length;
    $("exo-suivant").textContent = dernier ? "Voir mon résultat" : "Question suivante";
    $("exo-suivant").hidden = false;
    $("exo-suivant").focus({ preventScroll: true });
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
    if (!exo || !exo.repondu) return;
    exo.rang++;
    if (exo.rang < exo.questions.length) montrerQuestion();
    else finirExercice();
  }
  function finirExercice() {
    const total = exo.questions.length, justes = exo.justes, aRevoir = exo.ratees.slice();
    $("ecran-exercice").hidden = true;
    $("ecran-fin").hidden = false;
    if (window.Sons) Sons.fin(Math.round((justes / total) * 100), true);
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
  }

  // ---------------- Branchements ----------------
  $("def-recherche").addEventListener("input", e => { recherche = e.target.value; afficherThemes(); afficherListe(); });
  function poserFiltres() {
    $("def-tombees").setAttribute("aria-checked", tombeesSeules);
    $("def-tombees-texte").classList.toggle("actif", tombeesSeules);
    $("def-coeur").setAttribute("aria-checked", parCoeurSeules);
    $("def-coeur-texte").classList.toggle("actif", parCoeurSeules);
    afficherThemes(); afficherListe();
  }
  $("def-tombees").addEventListener("click", () => { tombeesSeules = !tombeesSeules; poserFiltres(); });
  $("def-tombees-texte").addEventListener("click", () => $("def-tombees").click());
  $("def-coeur").addEventListener("click", () => { parCoeurSeules = !parCoeurSeules; poserFiltres(); });
  // « Effacer la recherche et les filtres » : tout revient à la liste complète de la matière
  $("def-effacer").onclick = () => {
    recherche = ""; $("def-recherche").value = ""; tombeesSeules = parCoeurSeules = false; theme = "Tous";
    majAdresse(); poserFiltres();
    $("def-reviser").focus({ preventScroll: true });
  };
  $("def-coeur-texte").addEventListener("click", () => $("def-coeur").click());
  // Bouton doré : les cartes à voir aujourd'hui (voir paquetPropose)
  $("def-reviser").onclick = () => {
    const defs = defsAffichees();
    if (defs.length) lancerRevision(paquetPropose(defs, lireMemoire(), Date.now()).cartes);
  };
  $("def-reviser-tout").onclick = () => { const defs = defsAffichees(); if (defs.length) lancerRevision(defs); };
  $("def-reprendre").onclick = () => { const pause = seanceEnPause(epreuve); if (pause) lancerRevision(null, pause); else afficherListe(); };
  $("def-abandonner").onclick = () => { oublierSeance(epreuve); afficherListe(); $("def-reviser").focus({ preventScroll: true }); };
  $("def-carte").addEventListener("click", retourner);
  $("def-retourner").onclick = retourner;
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
    epreuve = d.epreuve; theme = d.theme; recherche = ""; $("def-recherche").value = ""; tombeesSeules = parCoeurSeules = false;
    $("ecran-revision").hidden = true; $("ecran-exercice").hidden = true; $("ecran-fin").hidden = true; $("ecran-liste").hidden = false;
    toutAfficher(); poserFiltres();
    const li = document.getElementById(d.id);
    if (!li) return;
    li.classList.remove("def-cible"); void li.offsetWidth; li.classList.add("def-cible");
    // Sans défilement animé : les définitions ont une hauteur estimée tant qu'elles sont hors de l'écran (content-visibility)
    li.tabIndex = -1;                                 // le lecteur d'écran arrive sur la définition
    setTimeout(() => { li.scrollIntoView({ block: "center" }); li.focus({ preventScroll: true }); }, 0);
  }
  window.addEventListener("hashchange", () => { const d = defDeLAdresse(); if (d) montrerDefinition(d); });

  if (!epreuvesAvecDefs.length) {
    $("ecran-liste").innerHTML = '<p class="aide">Les définitions arrivent très bientôt.</p>';
  } else {
    toutAfficher();
    const d = defDeLAdresse();
    if (d) montrerDefinition(d);
  }
})();
