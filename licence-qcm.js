// =====================================================================
// LES SÉRIES DE LA LICENCE PRO (licence-qcm.html) : questions et photos, jouées comme le QCM du BTS (qcm.html). La barre qui
// change de couleur, la correction dans son panneau, le compagnon qui réagit, les erreurs qui reviennent à la fin, la flamme,
// le bilan et son étui : mêmes écrans, mêmes classes (qcm.css), en bleu. Un réglage changé dans qcm.html se reporte ici.
// Les pages des thèmes, d'où partent les séries : licence-themes.html (licence.js). Ce que l'élève a fait : licence-suivi.js.
//
// Une adresse par série :
//   #vimoc, #urgences-et-maladies-de-l-oeil   10 photos, les moins vues d'abord ; /K : la cornée seule ; /ratees
//   #opto                                     20 questions de toute l'optométrie ; /ratees
//   #basse-vision, #anatomie-de-l-oeil…       les 20 questions d'un thème ; /ratees
//   #examen-surprise                          deux questions par thème
//   #seance, #cinq-minutes, #a-revoir         les séances proposées par l'accueil (licence.html)
// =====================================================================
(() => {
  "use strict";
  const { SERIES, QUAND, slug } = Licence;
  const Q = LICENCE_QCM, L = LICENCE_PHOTOS.maladies, PARTIES = LICENCE_PHOTOS.zones, IMG = "img/licence/";
  const QUESTION = Object.fromEntries(Q.map(x => [x.id, x])), MALADIE = Object.fromEntries(L.map(m => [m.id, m]));
  const THEMES = [...new Set(Q.map(x => x.theme))];
  const TAILLE_PHOTOS = 10, TAILLE_QUESTIONS = 20;
  const zone = document.getElementById("zone"), principal = document.querySelector("main"), barreQ = document.getElementById("barre-q");
  const creer = (balise, classe, texte) => {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  };
  const court = theme => theme.split(" : ")[0];      // « Vision binoculaire : fusion, relief, suppression » → « Vision binoculaire »
  const minuscule = t => t.charAt(0).toLowerCase() + t.slice(1);
  const matiereDe = theme => (theme === "Basse vision" ? "basse-vision" : /^Urgences/.test(theme) ? "urgences" : "opto");
  const NOM_MATIERE = { opto: "Opto", urgences: "Urgences", "basse-vision": "" };      // « Basse vision » est déjà le nom de son thème

  // ---------------- Les cartes : une question, ou une photo à reconnaître ----------------
  // ordre : celui des quatre réponses à l'écran (gardé pour reprendre une série laissée au milieu)
  function carteQuestion(x, ordre) {
    ordre = ordre || melangerListe([0, 1, 2, 3]);
    return { cle: x.id, x, theme: x.theme, enonce: x.question, ordre, reponses: ordre.map(i => ({ texte: x.choix[i], juste: i === x.bonne })) };
  }
  function cartePhoto(c, m, ordre, k) {
    ordre = ordre || melangerListe([m.id, ...melangerListe(m.faux).slice(0, 3)]);
    if (k === undefined || k === null) k = Math.floor(Math.random() * m.photos.length);
    return { cle: c + ":" + m.id, c, m, k, photo: m.photos[k], theme: PARTIES[m.zone], enonce: "C'est quoi ?", ordre, reponses: ordre.map(id => ({ texte: MALADIE[id].nom, juste: id === m.id })) };
  }
  // La carte d'une clé (« LOPT-VB-01 », « vimoc:gafa »), ou null si la question ou la photo n'existe plus
  function carteDe(cle, ordre, k) {
    const [c, id] = cle.split(":");
    if (id === undefined) return QUESTION[cle] && (!ordre || ordre.length === 4) ? carteQuestion(QUESTION[cle], ordre) : null;
    const m = MALADIE[id];
    return SERIES[c] && m && (!ordre || (ordre.includes(id) && ordre.every(x => MALADIE[x]))) && (!k || m.photos[k]) ? cartePhoto(c, m, ordre, k) : null;
  }
  // La même, pour être refaite : réponses remélangées, une autre photo s'il y en a une
  const refaite = q => (q.x ? carteQuestion(q.x) : cartePhoto(q.c, q.m, null, q.m.photos.length > 1 ? (q.k + 1) % q.m.photos.length : 0));

  // ---------------- Les séries ----------------
  // Les questions jamais faites d'abord, puis les ratées, puis les réussies ; les photos les moins vues d'abord
  const rangFait = v => (v === undefined ? 0 : v ? 2 : 1);
  const parProgression = (l, qcm) => melangerListe(l).sort((a, b) => rangFait(qcm[a.id]) - rangFait(qcm[b.id]));
  const moinsVues = (l, vus) => melangerListe(l).sort((a, b) => (vus[a.id] || 0) - (vus[b.id] || 0));

  // { lieu (le nom dans la barre), tirer() (les cartes), et selon la série : photos, theme, liste, retour, seance }
  function serieDe(adresse) {
    const [base, suite] = adresse.split("/"), fait = Licence.lire(), retour = "licence-themes.html#" + base, rates = suite === "ratees";
    if (base === "seance") return { seance: true, lieu: "Ta séance du jour", tirer: () => seance(tailleSeanceDuJour() || TAILLE_CINQ_MINUTES) };
    if (base === "cinq-minutes") return { seance: true, lieu: "5 minutes", tirer: () => seance(TAILLE_CINQ_MINUTES) };
    if (base === "a-revoir") return { seance: true, lieu: "À revoir aujourd'hui", tirer: () => { const l = melangerListe(Licence.aRevoir()).map(c => carteDe(c)).filter(Boolean); return l.length ? l : seance(TAILLE_CINQ_MINUTES); } };
    if (base === "examen-surprise") return { retour, lieu: "Examen surprise", tirer: () => melangerListe(THEMES.flatMap(t => melangerListe(Q.filter(x => x.theme === t)).slice(0, 2))).map(x => carteQuestion(x)) };
    const c = Object.keys(SERIES).find(k => slug(SERIES[k].nom) === base);
    if (c) {
      const toutes = L.filter(m => SERIES[c].zones.includes(m.zone)), partie = suite && suite.length === 1 && SERIES[c].zones.includes(suite) ? suite : "";
      const aRefaire = rates ? toutes.filter(m => fait.rate[c].includes(m.id)) : [];
      const liste = aRefaire.length ? aRefaire : partie ? toutes.filter(m => m.zone === partie) : toutes;
      return { photos: c, matiere: c, retour, liste, lieu: SERIES[c].court + (aRefaire.length ? " · mes ratées" : partie ? " · " + PARTIES[partie] : ""),
        tirer: () => moinsVues(liste, Licence.lire().vus).slice(0, TAILLE_PHOTOS).map(m => cartePhoto(c, m)) };
    }
    const theme = THEMES.find(t => slug(t) === base);
    if (!theme && base !== "opto") return null;
    const matiere = theme ? matiereDe(theme) : "opto", toutes = Q.filter(x => (theme ? x.theme === theme : matiereDe(x.theme) === "opto"));
    const aRefaire = rates ? toutes.filter(x => fait.qcm[x.id] === 0) : [], liste = aRefaire.length ? aRefaire : toutes;
    return { theme, matiere, retour, liste, lieu: [theme ? NOM_MATIERE[matiere] : "Opto", theme && theme, aRefaire.length && "mes ratées"].filter(Boolean).join(" · "),
      tirer: () => parProgression(liste, Licence.lire().qcm).slice(0, TAILLE_QUESTIONS).map(x => carteQuestion(x)) };
  }
  // Une séance : ce qui est à revoir d'abord, puis du jamais vu (une question, une photo, une question…, les plus faciles d'abord),
  // puis ce qui reste raté, puis n'importe quoi
  function seance(taille) {
    const fait = Licence.lire(), pris = new Set(), cartes = [];
    const prendre = cles => {
      for (const cle of cles) {
        const id = cle.split(":").pop();
        if (cartes.length >= taille) return;
        if (pris.has(id)) continue;
        const q = carteDe(cle);
        if (q) { pris.add(id); cartes.push(q); }
      }
    };
    prendre(melangerListe(Licence.aRevoir()));
    const questions = melangerListe(Q).sort((a, b) => rangDifficulte(a) - rangDifficulte(b)).filter(x => !(x.id in fait.qcm)).map(x => x.id);
    const photos = melangerListe(L.filter(m => !fait.vus[m.id])).map(m => "urgences:" + m.id);
    prendre(Array.from({ length: Math.max(questions.length, photos.length) }, (x, i) => [questions[i], photos[i]]).flat().filter(Boolean));
    prendre(melangerListe([...Object.keys(fait.qcm).filter(id => !fait.qcm[id]), ...Object.keys(SERIES).flatMap(c => fait.rate[c].map(id => c + ":" + id))]));
    prendre(melangerListe([...Q.map(x => x.id), ...L.map(m => "urgences:" + m.id)]));
    return cartes;
  }

  // ---------------- L'état de la série ----------------
  let adresse = "", def = null;      // l'adresse sans le #, et sa série (serieDe)
  let serie = [], numero = 0, score = 0, erreurs = [];
  let compte = { noms: 0, delais: 0, deux: 0 };      // les photos à deux étapes : noms trouvés, délais justes, combien de photos
  let revision = false;              // « Revoir mes erreurs »
  let serieNotee = 0;                // les erreurs qui reviennent à la fin ne comptent pas dans la note
  let retoursFaits = false, serieArretee = false, flammeMontree = false, missionNotee = false;
  let serieEnCours = 0, meilleureSerie = 0, fautesDeSuite = 0, recordAvantSuite = 0;
  let gainDepart = null;
  let mien = null;                   // la réponse en cours : { nom, delai }
  let dejaFaites = [], enRevue = null, persoQuestion = null, pageChargee = false, minuteurAnnonce = null;

  function ouvrir() {
    let demandee = location.hash.slice(1);
    try { demandee = decodeURIComponent(demandee); } catch (e) {}
    const trouvee = serieDe(demandee);
    if (!trouvee) { location.replace("licence.html"); return; }
    adresse = demandee; def = trouvee;
    document.title = def.lieu + " · Licence pro · Opticonversion";
    document.getElementById("titre").textContent = def.lieu;
    document.getElementById("changer-theme").hidden = !def.retour;
    document.getElementById("quitter-serie").hidden = !!def.retour;
    document.querySelectorAll(".entete nav a").forEach(a => {
      const ici = !!def.matiere && a.classList.contains("o-" + def.matiere);
      a.classList.toggle("actif", ici);
      if (ici) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    lancer();
  }
  // cartes : « Revoir mes erreurs » ; sinon la série de l'adresse, reprise où l'élève l'a laissée s'il y en a une
  function lancer(cartes) {
    revision = !!cartes;
    numero = score = serieEnCours = meilleureSerie = fautesDeSuite = 0;
    erreurs = []; dejaFaites = []; enRevue = null; mien = null;
    compte = { noms: 0, delais: 0, deux: 0 };
    retoursFaits = serieArretee = flammeMontree = missionNotee = false;
    window.Etuis?.debutDeSerie();
    if (revision) serie = cartes;
    else if (!reprendre()) serie = def.tirer();
    serieNotee = serie.length;
    gainDepart = etatDeLaListe();
    if (numero >= serieNotee) { finDeSerie(); return; }      // rechargée juste après la dernière réponse
    afficherQuestion();
  }
  const relancer = cartes => { lancer(cartes); zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" }); };

  // ---------------- La série laissée au milieu ----------------
  // Gardée dès la première réponse (clé « licence », enCours), reprise à la même adresse et proposée 7 jours par l'accueil
  // (rythme.js, creerCarteReprise). Ni les séances ni « Mes erreurs » : leurs cartes changent d'un moment à l'autre.
  function sauver(prochaine) {
    if (def.seance || revision || retoursFaits) return;
    Licence.modifier(m => {
      m.enCours = {
        adresse: "#" + adresse, titre: def.lieu, photos: !!def.photos, t: Date.now(), numero: prochaine, score, compte, serieEnCours, meilleureSerie, recordAvantSuite,
        ids: serie.map(q => q.cle), detail: serie.map(q => [q.ordre, q.k]), erreurs: erreurs.map(e => [serie.findIndex(q => q.cle === e.cle), e.nom, e.delai])
      };
    });
  }
  function oublier() { Licence.modifier(m => { if (m.enCours && m.enCours.adresse === "#" + adresse) delete m.enCours; }); }
  function reprendre() {
    const p = Licence.lire().enCours;
    if (!p || p.adresse !== "#" + adresse || !Array.isArray(p.ids) || !Array.isArray(p.detail) || !(p.numero > 0)) return false;
    if (Date.now() - p.t > (p.numero < p.ids.length ? 7 * 864e5 : 36e5)) return false;
    const cartes = p.ids.map((cle, i) => carteDe(cle, ...(p.detail[i] || [])));
    if (cartes.includes(null)) return false;
    serie = cartes;
    numero = p.numero; score = p.score || 0; serieEnCours = p.serieEnCours || 0; meilleureSerie = p.meilleureSerie || 0; recordAvantSuite = p.recordAvantSuite || 0;
    compte = Object.assign(compte, p.compte);
    erreurs = (p.erreurs || []).filter(([i]) => serie[i]).map(([i, nom, delai]) => ({ ...serie[i], nom, delai }));
    return true;
  }

  // ---------------- La barre ----------------
  // Sa couleur suit les bonnes réponses d'affilée (qcm.css, data-palier) : 0 bleu, 1 et 2 turquoise, 3 et 4 vert, 5 à 9 orange,
  // 10 et plus or. Une faute : retour au bleu. Un liseré tant que la série est sans faute.
  const palierBarre = n => (n >= 10 ? 4 : n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0);
  const lireRecordAffilee = () => Number(Coffre.lireTexte("record-affilee")) || 0;
  function etatBarre() {
    const record = serieEnCours >= 5 && serieEnCours > recordAvantSuite, sansFaute = serieEnCours > 0 && !erreurs.length;
    return { record, sansFaute, texte: record ? "Record : " + serieEnCours + " d'affilée" : serieEnCours + " d'affilée" + (sansFaute ? " · sans faute" : "") };
  }
  function majBarre(faites) {
    barreQ.querySelector(".barre-remplie").style.width = Math.min(100, Math.round(faites / serieNotee * 100)) + "%";
    barreQ.dataset.palier = palierBarre(serieEnCours);
    barreQ.toggleAttribute("data-sans-faute", etatBarre().sansFaute);
  }
  function majBarreSerie() {
    const barre = document.getElementById("barre-serie"), lieu = barre.querySelector(".bs-lieu"), q = serie[numero];
    lieu.textContent = lieu.title = revision ? "Mes erreurs" : def.lieu;
    barre.querySelector(".bs-num").innerHTML = !q ? "Terminé" : q.retour ? 'Erreurs<span class="bs-fin"> à revoir</span>' : numero + 1 + " / " + serieNotee;
    barre.querySelector(".bs-long").textContent = score + (score > 1 ? " justes" : " juste");
    barre.querySelector(".bs-court").textContent = score + " ✓";
  }
  function majAffilee(monte) {
    const a = zone.querySelector(".affilee"), e = etatBarre();
    if (!a) return;
    a.toggleAttribute("data-record", e.record);
    a.hidden = serieEnCours < 2;
    a.textContent = e.texte;
    if (monte && !a.hidden) { a.classList.remove("monte"); void a.offsetWidth; a.classList.add("monte"); }
  }
  document.getElementById("changer-theme").onclick = () => { location.href = def.retour; };
  document.getElementById("quitter-serie").onclick = () => { location.href = "licence.html"; };

  // ---------------- Une question ----------------
  const DIFFICULTES = { facile: [1, "Facile"], moyen: [2, "Moyen"], difficile: [3, "Difficile"] };
  function creerDifficulte(x) {
    const d = x && DIFFICULTES[x.difficulte];
    if (!d) return null;
    const p = creer("p", "difficulte");
    p.dataset.niveau = d[0];
    p.innerHTML = '<span class="difficulte-traits" aria-hidden="true"><i></i><i></i><i></i></span><span class="visuellement-cache">Difficulté : </span>';
    p.append(d[1]);
    return p;
  }
  // Relance l'animation d'apparition (petit glissement) sur un élément
  function rejouerAnimation(el) {
    el.classList.remove("apparait");
    void el.offsetWidth;
    el.classList.add("apparait");
  }
  function arreterPerso() { if (persoQuestion) { persoQuestion.arreter(); persoQuestion = null; } }

  function boutonReponse(r, i) {
    const b = creer("button"), mot = creer("span", "choix-texte");
    b.type = "button";
    ecrireTexteMath(mot, r.texte);
    b.append(mot);
    b.dataset.lettre = "ABCD"[i];
    b.onclick = e => { if (!(e.detail && toucherDefilement)) choisirReponse({ ...r, lettre: "ABCD"[i] }, b); };
    return b;
  }
  const paroles = m => {
    const p = creer("p", "l-dit");
    p.append(creer("b", "", "La personne te dit"), " «\u00a0" + m.dit + "\u00a0»");
    return p;
  };
  // La photo, à gauche de la question (au-dessus au téléphone) : son auteur toujours écrit, un toucher l'ouvre en grand
  function creerPhoto(q) {
    const f = creer("figure", "q-dossier q-photo"), cadre = creer("button", "q-photo-cadre"), img = creer("img"), p = q.photo;
    cadre.type = "button";
    cadre.setAttribute("aria-label", "Voir la photo en grand");
    img.src = IMG + p.f; img.alt = "Photo à reconnaître"; img.width = p.w; img.height = p.h;
    img.style.maxWidth = p.w * 2 + "px";      // une petite photo n'est pas agrandie plus de deux fois
    cadre.append(img);
    cadre.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>');
    cadre.onclick = () => voirEnGrand(img);
    f.append(cadre, creer("figcaption", "", "Photo : " + p.cr));
    return f;
  }
  function afficherQuestion() {
    const q = serie[numero];
    zone.classList.remove("en-revue");
    enRevue = null; mien = null;
    arreterPerso();
    majBarre(numero);
    if (serieNotee - numero <= 2) window.Etuis?.finApproche();      // l'étui de fin de série se charge en avance
    zone.innerHTML =
      '<div class="q-grille' + (q.m ? " avec-dossier avec-photo" : "") + '"><div class="q-carte">' +
      '<div class="progression">' + (q.retour ? '<span class="pastille ancienne-erreur">Ancienne erreur</span>'
        : '<span class="numero-question"><span class="mot-question">' + (q.m ? "Photo " : "Question ") + "</span>" + (numero + 1) + " / " + serieNotee + "</span>") +
      '<span class="pastille pastille-theme"></span><span class="affilee" hidden></span></div>' +
      '<h2 class="enonce" tabindex="-1"></h2><div class="choix"></div><div class="q-aides"></div></div><div class="q-cote"></div></div>';
    if (q.m) {
      zone.firstChild.prepend(creerPhoto(q));
      const suivante = serie[numero + 1];
      if (suivante && suivante.m) new Image().src = IMG + suivante.photo.f;
    }
    majAffilee();
    // « Question précédente » : la revoir avec sa correction, sans rien changer à la note
    if (numero > 0 && dejaFaites[numero - 1]) {
      const prec = creer("button", "lien-precedente");
      prec.type = "button";
      prec.innerHTML = '<span class="prec-long">' + (serie[numero - 1].m ? "Photo" : "Question") + ' précédente</span><span class="prec-court" aria-hidden="true">Précédente</span>';
      prec.setAttribute("aria-label", prec.firstChild.textContent);
      prec.onclick = voirPrecedente;
      zone.querySelector(".progression").append(prec);
    }
    // Le thème, sauf si la barre de la série le dit déjà
    const pastille = zone.querySelector(".pastille-theme");
    pastille.textContent = pastille.title = q.theme;
    pastille.hidden = !revision && (!!def.theme || (!!def.photos && def.liste.every(m => m.zone === q.m.zone)));
    const enonce = zone.querySelector(".enonce"), niveau = creerDifficulte(q.x);
    enonce.classList.toggle("long", q.enonce.length > 95);
    ecrireTexteMath(enonce, q.enonce);
    if (niveau) zone.querySelector(".affilee").before(niveau);
    if (q.m && q.m.avant) enonce.before(paroles(q.m));      // les maladies qu'on ne trouve pas sans entendre la personne
    const bloc = zone.querySelector(".choix");
    bloc.append(...q.reponses.map(boutonReponse));
    if (q.reponses.every(r => r.texte.length <= 14)) deuxParLigne(bloc);
    const nsp = creer("button", "bouton-nsp", "Je ne sais pas");
    nsp.type = "button";
    nsp.onclick = () => { annulerChoix(); repondre({ juste: false, nsp: true }, null); };
    zone.querySelector(".q-aides").append(nsp);
    if (!q.m) { poserCompagnonQuestion(); window.preparerSchemas?.("LIC"); }      // les dessins de la correction, prêts avant la réponse
    if (numero === 0) {      // l'astuce clavier : à la première question seulement (et cachée au doigt)
      const aide = creer("p", "raccourcis");
      aide.innerHTML = "Astuce : réponds avec les touches <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> <kbd>D</kbd> (<kbd>?</kbd> si tu ne sais pas), puis <kbd>Entrée</kbd> pour continuer. <kbd>←</kbd> revoit la question précédente.";
      zone.querySelector(".q-carte").append(aide);
    }
    annulerChoix();
    majBarreSerie();
    if (pageChargee) enonce.focus({ preventScroll: true });      // lecteurs d'écran ; pas au chargement de la page
    clearTimeout(minuteurAnnonce);
    document.getElementById("annonce-correction").textContent = "";
    rejouerAnimation(zone);
  }
  // À droite de la question tant qu'elle n'a pas de réponse : le compagnon debout (au téléphone, petit, dessous). Du décor.
  function poserCompagnonQuestion() {
    const place = creer("div", "q-compagnon"), perso = creer("div", "q-perso");
    place.setAttribute("aria-hidden", "true");
    place.append(perso);
    zone.querySelector(".q-cote").append(place);
    persoQuestion = pantinCompagnon(perso, {});
    if (persoQuestion) { persoQuestion.expression("pensif", 0); persoQuestion.tic(true); return; }
    const img = Object.assign(creer("img"), { alt: "", width: 220, height: 242 });
    montrerCompagnon(img, "pensif");
    perso.append(img);
  }

  // Raccourcis clavier : A, B, C, D (ou 1, 2, 3, 4) pour répondre ; Entrée pour continuer (bouton déjà sélectionné)
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]")) return;
    // En train de revoir la question précédente : Entrée (sur rien de précis), → ou Échap ramènent à la question en cours
    if (enRevue) {
      if (e.key === "ArrowRight" || e.key === "Escape" || (e.key === "Enter" && !e.target.closest("a, button, summary, [tabindex]"))) { e.preventDefault(); revenirQuestion(); }
      return;
    }
    if (e.key === "ArrowLeft") {
      const prec = zone.querySelector(".lien-precedente");
      if (prec) { e.preventDefault(); prec.click(); }
      return;
    }
    if (e.key === "?" || e.key === "0") {
      const nsp = zone.querySelector(".bouton-nsp");
      if (nsp) { e.preventDefault(); nsp.click(); }
      return;
    }
    // Entrée pendant le court délai d'un choix (touche « b » puis Entrée) : le choix part tout de suite
    if (e.key === "Enter" && choixEnAttente && !e.target.closest("a, button, summary")) { e.preventDefault(); choixEnAttente.valider(); return; }
    if (e.key === "Enter" && !e.target.closest("a, button, summary, [tabindex]")) {
      const suivant = zone.querySelector(".bouton-suivant:not([hidden])");
      if (suivant) { e.preventDefault(); suivant.click(); return; }
    }
    const bloc = zone.querySelector(".choix:not(.repondu)");
    if (!bloc) return;
    const n = "abcd".indexOf(e.key.toLowerCase()) !== -1 ? "abcd".indexOf(e.key.toLowerCase()) : "1234".indexOf(e.key);
    const bouton = n >= 0 ? bloc.querySelectorAll("button")[n] : null;
    if (bouton) { e.preventDefault(); bouton.click(); }
  });

  // Une réponse se valide un court instant après le toucher (DELAI_CHOIX) : elle s'allume et un trait se remplit dessous.
  // Pendant ce temps, toucher une autre réponse change d'avis ; toucher la même (ou Entrée) valide tout de suite.
  const DELAI_CHOIX = 450;
  let choixEnAttente = null;               // { bouton, minuteur, valider }
  function annulerChoix() {
    if (!choixEnAttente) return;
    clearTimeout(choixEnAttente.minuteur);
    choixEnAttente.bouton.classList.remove("choisi");
    choixEnAttente = null;
  }
  // Un doigt qui glisse de plus de 10 px pour faire défiler la page ne choisit pas de réponse
  let toucherDefilement = false, departToucher = null;
  document.addEventListener("pointerdown", e => { toucherDefilement = false; departToucher = e.pointerType === "mouse" ? null : [e.clientX, e.clientY]; }, true);
  document.addEventListener("pointermove", e => {
    if (departToucher && Math.hypot(e.clientX - departToucher[0], e.clientY - departToucher[1]) > 10) toucherDefilement = true;
  }, true);
  document.addEventListener("scroll", () => { if (departToucher) toucherDefilement = true; }, { capture: true, passive: true });
  document.addEventListener("pointerup", () => { departToucher = null; }, true);   // le drapeau reste jusqu'au prochain toucher : le clic qui suit est ignoré
  function choisirReponse(r, b) {
    if (b.closest(".repondu")) return;
    if (choixEnAttente && choixEnAttente.bouton === b) { choixEnAttente.valider(); return; }
    annulerChoix();
    const valider = () => { annulerChoix(); repondre(r, b); };
    b.classList.add("choisi");
    choixEnAttente = { bouton: b, valider, minuteur: setTimeout(valider, DELAI_CHOIX) };
  }

  // ---------------- La réponse ----------------
  // Une photo de la série « Urgences » demande deux choses, l'une après l'autre dans la même carte : le nom, puis le délai.
  // La correction vient à la fin, et la photo n'est juste que si les deux le sont.
  function repondre(r, b) {
    const q = serie[numero], bloc = zone.querySelector(".choix:not(.repondu)");
    if (!bloc || enRevue) return;
    const estDelai = bloc.classList.contains("choix-delai"), bonne = bloc.children[(estDelai ? Object.keys(QUAND).indexOf(q.m.urg) : q.reponses.findIndex(x => x.juste))];
    zone.querySelector(".raccourcis")?.remove();
    bloc.classList.add("repondu");
    bloc.querySelectorAll("button").forEach(x => { x.disabled = true; });
    bonne.classList.add("juste");
    if (!r.juste) {
      if (b) b.classList.add("faux");
      // « Ta réponse » et « Bonne réponse » écrits au bout de leur ligne (la correction le dit déjà aux lecteurs d'écran)
      for (const [ou, mot] of [[b, "Ta réponse"], [bonne, "Bonne réponse"]]) if (ou) ou.append(Object.assign(creer("small", "choix-mot", mot), { ariaHidden: "true" }));
    }
    // Une photo : il ne reste que le bon nom, et celui de l'élève s'il est faux
    if (q.m && !estDelai) bloc.querySelectorAll("button:not(.juste, .faux)").forEach(x => x.remove());
    if (estDelai) { mien.delai = r; conclure(q, b || bloc); return; }
    mien = { nom: r, delai: null };
    if (q.m && SERIES[q.c].deux && !r.nsp) demanderDelai(q); else conclure(q, b || bloc);
  }
  function demanderDelai(q) {
    const suite = creer("div", "l-delai"), titre = creer("h3", "l-question", "Tu l'envoies quand chez l'ophtalmo ?"), bloc = creer("div", "choix choix-delai");
    titre.tabIndex = -1;
    bloc.append(...Object.keys(QUAND).map((u, i) => boutonReponse({ texte: QUAND[u], juste: u === q.m.urg }, i)));
    if (!q.m.avant) suite.append(paroles(q.m));
    suite.append(titre, bloc);
    zone.querySelector(".q-aides").before(suite);
    titre.focus({ preventScroll: true });
    annoncer((mien.nom.juste ? "Le nom est juste. " : "Faux, c'est : " + q.m.nom + ". ") + titre.textContent);
    montrerBloc(suite);
  }

  function conclure(q, depart) {
    const { nom, delai } = mien, nsp = !!(nom.nsp || (delai && delai.nsp)), juste = nom.juste && (!delai || delai.juste);
    zone.querySelectorAll(".bouton-nsp").forEach(x => x.remove());
    // Petit son et vibration légère (sons.js), coupés si l'élève les a coupés ; aucun pour « Je ne sais pas »
    if (window.Sons) { if (nsp) Sons.rompre?.(); else { Sons[juste ? "juste" : "faux"](); Sons.vibrer?.(juste); } }
    if (juste) {
      if (q.retour) q.rattrapee = true; else score++;
      serieEnCours++;
      if (serieEnCours === 1) recordAvantSuite = lireRecordAffilee();
      if (serieEnCours > lireRecordAffilee()) Coffre.ecrireTexte("record-affilee", String(serieEnCours));
      fautesDeSuite = 0;
      meilleureSerie = Math.max(meilleureSerie, serieEnCours);
      compterMission("affilee", serieEnCours);      // mission « 3 bonnes réponses d'affilée » (essentiel.js)
    } else {
      if (!q.retour) erreurs.push({ ...q, nom, delai });
      serieEnCours = 0;
      fautesDeSuite++;
    }
    // Une ancienne erreur revue à la fin (q.retour) : ni dans la note, ni dans « À revoir », ni dans l'objectif du jour
    let suite = null;
    if (!q.retour) {
      if (q.m && SERIES[q.c].deux) { compte.deux++; compte.noms += nom.juste ? 1 : 0; compte.delais += delai && delai.juste ? 1 : 0; }
      suite = Licence.noter(q.cle, juste);
      compterJour(juste);                           // la série de jours et l'objectif sont communs au BTS et à la licence
      window.dispatchEvent(new Event("progression-modifiee"));
    }

    // Un grain de lumière part de la réponse (vivant.js) ; la barre et le score s'allument quand il arrive
    const trajet = juste && window.lumiereVers ? lumiereVers(depart, barreQ.querySelector(".barre-remplie")) : 0;
    barreQ.style.setProperty("--trajet", trajet + "ms");
    majBarre(numero + 1);
    if (juste) [barreQ, document.querySelector("#barre-serie .bs-etat")].forEach(el => { el.style.setProperty("--trajet", trajet + "ms"); el.classList.remove("s-allume"); void el.offsetWidth; el.classList.add("s-allume"); });
    majAffilee(juste);

    const expl = creer("div", "explication " + (juste ? "bien" : "mal")), rang = q.reponses.findIndex(r => r.juste);
    expl.innerHTML = '<div class="expl-tete"><img class="expl-diosl" alt="" width="52" height="57"><strong></strong></div><div class="expl-verdict"></div>';
    poserReaction(expl.querySelector(".expl-diosl"), juste ? "juste" : nsp ? "nsp" : nom.juste ? "presque" : "faux");
    const titre = titreDeCorrection(q, juste, nsp);
    expl.querySelector("strong").textContent = titre;
    // Le verdict en détail : la bonne réponse, la sienne, le délai, quand elle reviendra. Une seule feuille sous le titre.
    const verdict = expl.querySelector(".expl-verdict"), ligne = (classe, texte) => { const p = creer("p", classe); ecrireTexteMath(p, texte); verdict.append(p); };
    if (!nom.juste) {
      ligne("bonne-reponse", "ABCD"[rang] + " : " + q.reponses[rang].texte);
      if (!nom.nsp) ligne("ta-reponse", "Tu as répondu " + nom.lettre + " : " + nom.texte + ".");
    }
    if (!juste && q.m && SERIES[q.c].deux) {
      const quand = minuscule(QUAND[q.m.urg]);
      ligne("ta-reponse", delai && delai.juste ? "Le bon délai : " + quand + "." : "Chez l'ophtalmo : " + quand + "." + (delai && !delai.nsp ? " Tu as répondu « " + minuscule(delai.texte) + " »." : ""));
    }
    if (q.retour) ligne("info-revision", "Ancienne erreur : elle ne compte pas dans ta note.");
    if (suite) ligne("info-revision", suite.acquise ? (q.m ? "Photo" : "Question") + " acquise : elle ne reviendra plus dans « À revoir »."
      : "Elle reviendra " + (suite.jours === 1 ? "demain" : "dans " + suite.jours + " jours") + " dans «\u00a0À revoir\u00a0».");
    if (!verdict.children.length) verdict.remove();

    // Le dessin de la question : AVANT le texte et jamais replié, que la réponse soit juste ou non. Il se construit une fois
    // le grain de lumière arrivé (dessin-vivant.js). Une photo à reconnaître n'en a pas : elle reste affichée à côté.
    const dessin = creerDessin(q, nom.juste || nom.nsp ? null : q.ordre["ABCD".indexOf(nom.lettre)]);
    if (dessin) { expl.append(dessin); window.animerDessin?.(dessin, juste ? 420 : 200); }

    // Bonne réponse : l'explication se replie sous « Voir l'explication ». Une réponse fausse garde tout ouvert.
    const texte = creerExplication(q);
    if (juste) {
      const pli = creer("details", "pourquoi");
      pli.append(creer("summary", "", "Voir l'explication"), texte);
      expl.append(pli);
    } else expl.append(texte);

    const liens = creer("div", "liens-correction");
    if (q.m) {
      const a = creer("a", "lien-correction", "Voir la source");
      a.href = q.photo.url; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", "Voir la source de la photo, dans un nouvel onglet");
      liens.append(a);
      zone.querySelector(".q-photo img").alt = q.m.nom + ". " + q.m.voir;
    }
    liens.append(creerSignalement(q));
    expl.append(liens);
    arreterPerso();
    zone.querySelector(".q-cote").replaceChildren(expl);
    const suivant = creerSuivant(expl);
    suivant.focus({ preventScroll: true });
    majBarreSerie();
    sauver(numero + 1);
    annoncer([titre + ".", ...[...verdict.children].map(p => p.textContent), juste ? "L'explication est sous le bouton Voir l'explication." : texte.textContent].join(" "));
    montrerCorrection(expl, suivant);
  }
  function titreDeCorrection(q, juste, nsp) {
    const lettre = "ABCD"[q.reponses.findIndex(r => r.juste)];
    if (juste) return serieEnCours >= 3 ? "Bonne réponse · " + serieEnCours + " d'affilée" : "Bonne réponse";
    if (mien.nom.juste) return "Le nom est juste, pas le délai";
    return nsp ? "Réponse : " + lettre : "Faux · c'était " + lettre;
  }
  // Les dessins des questions : schemas-questions-LIC.js, chargé à la demande par schemas-questions.js. faux : le choix de l'élève
  const creerDessin = (q, faux) => (q.x && window.creerSchemaDessine ? creerSchemaDessine({ id: q.x.id, epreuve: "LIC" }, faux) : null);
  function creerExplication(q) {
    const s = creer("span");
    if (q.x) { ecrireTexteMath(s, q.x.explication); return s; }
    for (const [quoi, texte] of [["Ce qu'on voit", q.m.voir], ["Quoi faire", q.m.faire]]) {
      const l = creer("span", "l-ligne");
      l.append(creer("b", "", quoi + " : "), texte);
      s.append(l, " ");
    }
    return s;
  }

  // « Signaler une erreur » : le même petit formulaire qu'au QCM du BTS (collection « signalements », sans compte ni donnée
  // personnelle ; secours : un e-mail pré-rempli). La matière est « LIC ».
  const TYPES_SIGNALEMENT = ["Réponse fausse", "Explication pas claire", "Faute ou coquille", "Autre"];
  function creerSignalement(q) {
    const bloc = creer("div", "signalement"), lien = creer("button", "lien-signaler", "Signaler une erreur");
    const quoi = q.x ? q.x.id + " : " + q.x.question : "Photo " + q.photo.f + " : " + q.m.nom;
    lien.type = "button";
    bloc.append(lien);
    lien.onclick = () => {
      const form = creer("form", "form-signalement");
      form.innerHTML =
        '<p class="titre-signalement">Qu\'est-ce qui ne va pas ?</p>' +
        '<div class="types-signalement" role="radiogroup" aria-label="Type d\'erreur"></div>' +
        '<label class="aide" for="detail-signalement" style="margin:10px 0 4px;display:block">Précise si tu veux (facultatif) :</label>' +
        '<textarea id="detail-signalement" maxlength="500" rows="3"></textarea>' +
        '<div class="actions-signalement"><button class="bouton" type="submit">Envoyer</button>' +
        '<button class="bouton secondaire" type="button" data-annuler>Annuler</button></div>' +
        '<p class="aide etat-signalement" role="status"></p>';
      let choisi = null;
      const types = form.querySelector(".types-signalement"), etat = form.querySelector(".etat-signalement");
      TYPES_SIGNALEMENT.forEach(t => {
        const b = creer("button", "", t);
        b.type = "button";
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false");
        b.onclick = () => { choisi = t; types.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", x === b)); };
        types.append(b);
      });
      form.querySelector("[data-annuler]").onclick = () => { form.replaceWith(lien); lien.focus({ preventScroll: true }); };
      form.onsubmit = async e => {
        e.preventDefault();
        if (!choisi) { etat.textContent = "Choisis d'abord le type d'erreur."; return; }
        const message = form.querySelector("textarea").value.trim().slice(0, 500), envoyer = form.querySelector('[type="submit"]');
        envoyer.disabled = true;
        etat.textContent = "Envoi…";
        try {
          if (!window.envoyerSignalement) throw new Error("hors ligne");
          await window.envoyerSignalement({ epreuve: "LIC", theme: q.theme.slice(0, 80), question: quoi.slice(0, 600), type: choisi, message });
          form.replaceWith(creer("p", "merci-signalement", "Merci, c'est reçu. On vérifie et on corrige si besoin."));
        } catch (err) {
          envoyer.disabled = false;
          if (err && err.code === "limite-delai") { etat.textContent = "Tu viens déjà d'envoyer un signalement : patiente quelques secondes et réessaie."; return; }
          const a = creer("a", "", "Envoie-le par e-mail");
          a.href = "mailto:opticonversion.bts@gmail.com?subject=" + encodeURIComponent("Erreur dans la licence pro") + "&body=" + encodeURIComponent(quoi + "\nProblème : " + choisi + "\n" + message);
          etat.replaceChildren(err && err.code === "limite-jour" ? "Merci, tu as déjà envoyé 10 signalements aujourd'hui. Pour celui-ci : " : "L'envoi n'a pas marché. ", a, ".");
        }
      };
      lien.replaceWith(form);
      types.querySelector("button").focus();
    };
    return bloc;
  }

  // ---------------- La suite ----------------
  function creerSuivant(expl) {
    const suivant = creer("button", "bouton bouton-suivant"), prochaine = serie[numero + 1];
    // La dernière : « Voir mon score », sauf si les erreurs reviennent ou si l'écran de la série du jour suit
    const apres = retoursPossibles() || (!prochaine && !flammeMontree && !!flammeDuJour());
    suivant.textContent = prochaine ? (prochaine.m ? "Photo suivante" : "Question suivante") : apres ? "Continuer" : "Voir mon score";
    suivant.onclick = () => {
      if (enRevue) return;
      const faite = document.createDocumentFragment();     // pour « Question précédente »
      faite.append(...zone.childNodes);
      dejaFaites[numero] = faite;
      numero++;
      if (numero < serie.length) {
        const inter = interludeDu();
        if (inter) afficherInterlude(inter, afficherQuestion); else afficherQuestion();
      } else finDeSerie();
      zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    };
    const suite = creer("div", "suite-serie");
    suite.append(suivant);
    expl.append(suite);
    // Une série longue : on peut s'arrêter à tout moment et voir son bilan sur les questions faites
    if (numero + 1 < serieNotee && numero >= 2) {
      const arreter = creer("button", "lien-arreter", "Arrêter ici et voir mon bilan (" + (numero + 1) + " " + (def.photos ? "photos" : "questions") + " faites)");
      arreter.type = "button";
      arreter.onclick = () => {
        serie = serie.slice(0, numero + 1);
        numero = serieNotee = serie.length;
        serieArretee = true;
        afficherBilan();
        zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
      };
      expl.append(arreter);
    }
    return suivant;
  }
  function voirPrecedente() {
    const k = numero - 1, faite = dejaFaites[k];
    if (enRevue || !faite) return;
    annulerChoix();
    const courante = document.createDocumentFragment();
    courante.append(...zone.childNodes);
    enRevue = { courante, k };
    zone.append(faite);
    zone.classList.add("en-revue");
    const nom = i => (serie[i].m ? "photo " : "question ") + (i + 1);
    const tete = creer("p", "revue-tete", nom(k).replace(/^./, x => x.toUpperCase()) + ", déjà corrigée. Ta note ne change pas.");
    zone.prepend(tete);
    const retour = creer("button", "bouton bouton-retour", "Revenir à la " + nom(numero)), suite = creer("div", "suite-serie suite-retour");
    retour.type = "button";
    retour.onclick = revenirQuestion;
    suite.append(retour);
    zone.append(suite);
    zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    zone.querySelector(".enonce")?.focus({ preventScroll: true });
    annoncer(tete.textContent);
  }
  function revenirQuestion() {
    if (!enRevue) return;
    zone.querySelectorAll(".revue-tete, .suite-retour").forEach(x => x.remove());
    const faite = document.createDocumentFragment();
    faite.append(...zone.childNodes);
    dejaFaites[enRevue.k] = faite;
    zone.classList.remove("en-revue");
    zone.append(enRevue.courante);
    enRevue = null;
    zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    const suivant = zone.querySelector(".bouton-suivant"), cible = suivant || zone.querySelector(".l-question") || zone.querySelector(".enonce");
    if (cible) cible.focus({ preventScroll: true });
    annoncer((serie[numero].m ? "Photo " : "Question ") + (numero + 1) + (suivant ? ", déjà corrigée." : "."));
  }

  // ---------------- À l'écran ----------------
  const mouvementDoux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  // La hauteur de la barre d'onglets fixée en bas (téléphone), 0 ailleurs
  function basOnglets() {
    const nav = document.querySelector(".entete nav");
    if (!nav || getComputedStyle(nav).position !== "fixed") return 0;
    return Math.max(0, window.innerHeight - nav.getBoundingClientRect().top);
  }
  function noterHauteurEntete() {
    document.documentElement.style.setProperty("--haut-entete", document.querySelector(".entete").offsetHeight + "px");
    document.documentElement.style.setProperty("--bas-onglets", basOnglets() + "px");   // « Question suivante » collant s'arrête au-dessus
  }
  noterHauteurEntete();
  window.addEventListener("resize", noterHauteurEntete);
  // Au téléphone, le haut du site s'efface pendant une série (qcm.css) : la ligne de la série suit aussitôt
  if ("ResizeObserver" in window) new ResizeObserver(noterHauteurEntete).observe(document.querySelector(".entete"));

  // La place libre entre la barre de la série et le bas de l'écran, et la position d'un élément sans son animation d'apparition
  function placeLibre(fixeEnBas) {
    const tete = document.querySelector(".entete"), fixe = Math.max(getComputedStyle(tete).position !== "static" ? tete.getBoundingClientRect().bottom : 0, document.getElementById("barre-serie").getBoundingClientRect().bottom);
    return { haut: Math.max(0, fixe) + 12, bas: window.innerHeight - basOnglets() - (fixeEnBas || 0) - 12 };
  }
  const surPage = el => { let y = 0; for (let x = el; x; x = x.offsetParent) y += x.offsetTop; return y - window.scrollY; };
  // La correction doit se voir : on descend juste ce qu'il faut pour la montrer avec « Question suivante », sans jamais dépasser
  // son haut. Rien ne bouge si elle est déjà visible.
  function montrerCorrection(bloc, bouton) {
    const suite = bouton.closest(".suite-serie"), { haut, bas } = placeLibre(getComputedStyle(suite).position === "fixed" ? suite.offsetHeight : 0);
    const debut = surPage(bloc), fin = debut + bloc.offsetHeight;
    if (debut >= haut && debut + 120 <= bas && fin <= bas) return;                  // tout est déjà là
    const descente = debut < haut || fin - debut > bas - haut ? debut - haut : fin - bas;
    if (descente > 0 || debut < haut) window.scrollBy({ top: descente, behavior: mouvementDoux() });
  }
  // La deuxième question d'une photo : pareil, sans jamais cacher le nom de la maladie, juste au-dessus
  function montrerBloc(bloc) {
    const { haut, bas } = placeLibre(), fin = surPage(bloc) + bloc.offsetHeight, nom = surPage(zone.querySelector(".choix"));
    if (fin > bas) window.scrollBy({ top: Math.min(fin - bas, Math.max(0, nom - haut)), behavior: mouvementDoux() });
  }
  function annoncer(texte) {
    const lue = document.getElementById("annonce-correction");
    lue.textContent = "";
    clearTimeout(minuteurAnnonce);
    minuteurAnnonce = setTimeout(() => { lue.textContent = texte; }, 120);
  }
  // La photo en grand : une fenêtre, fermée aussi d'un toucher à côté de la photo
  const grand = document.getElementById("grand");
  function voirEnGrand(img) {
    const g = grand.querySelector("img");
    g.src = img.src; g.alt = img.alt;
    grand.showModal();
  }
  grand.addEventListener("click", () => grand.close());

  // ---------------- Le compagnon ----------------
  // Sa réaction dans la correction : un groupe selon la réponse, puis une expression au hasard, jamais la même deux fois de suite
  const REACTIONS = {
    juste: { expr: ["ravi", "fier", "clinDoeil", "rigole"], poses: ["bouche-ouverte", "clin-doeil"] },
    serie: { expr: ["emerveille", "amoureux", "idee"], poses: ["bouche-ouverte", "choque"] },          // 3 justes d'affilée ou plus
    faux: { expr: ["pensif", "perplexe", "oups", "sceptique"], poses: ["pensif", "bouche-fermee"] },
    presque: { expr: ["gene", "oups"], poses: ["choque", "pensif"] },                                  // le nom est juste, pas le délai
    encourage: { expr: ["attendri", "decide"], poses: ["clin-doeil", "bouche-fermee"] }                // « Je ne sais pas », 3 fautes de suite
  };
  let derniereReaction = null;
  function auHasardSauf(liste, sauf) {
    const reste = liste.filter(x => x !== sauf), dans = reste.length ? reste : liste;
    return dans[Math.floor(Math.random() * dans.length)];
  }
  function poserReaction(img, resultat) {
    const g = REACTIONS[resultat === "juste" ? (serieEnCours >= 3 ? "serie" : "juste") : resultat === "nsp" || fautesDeSuite >= 3 ? "encourage" : resultat];
    const hote = creer("div", "expl-diosl expl-pantin");
    hote.setAttribute("aria-hidden", "true");
    img.replaceWith(hote);
    const pantin = pantinCompagnon(hote, {});
    if (pantin) {
      // le buste, comme les images img/nounours-*.svg ; plus haut pour les grandes oreilles (Pompon, Pelote)
      const hautCadre = window.Compagnons && Compagnons.existe(compagnon()) ? Math.min(0, Number(Compagnons.cadre(compagnon()).split(" ")[1])) : 0;
      pantin.svg.setAttribute("viewBox", "20 " + hautCadre + " 260 " + (293 - hautCadre));
      derniereReaction = auHasardSauf(g.expr, derniereReaction);
      pantin.expression(derniereReaction);
      hote.dataset.reaction = derniereReaction;
      hote.addEventListener("click", e => { e.stopPropagation(); (pantin.monTic || pantin.remonterLunettes)(); });
      return;
    }
    hote.replaceWith(img);
    derniereReaction = auHasardSauf(g.poses, derniereReaction);
    img.dataset.reaction = derniereReaction;
    montrerCompagnon(img, derniereReaction);
  }
  // Le compagnon en dessin animé : DioSL, Linouche ou un personnage rond ; null si son dessin n'est pas chargé (alors son image)
  function pantinCompagnon(place, opt) {
    const qui = compagnon();
    if (!qui && window.DioSL) return DioSL.creer(place, opt);
    if (qui === "renarde" && window.Linouche) return Linouche.creer(place, opt);
    if (qui && window.Compagnons && Compagnons.existe(qui)) return Compagnons.creer(qui, place, opt);
    return null;
  }
  // Entre deux questions, à 5 et à 10 bonnes réponses d'affilée
  function interludeDu() {
    const q = serie[numero], prec = serie[numero - 1];
    if (!prec || q.retour || prec.retour) return null;
    if (serieEnCours === 5) return { texte: "5 d'affilée. Ta barre chauffe.", geste: "sauteOr", pose: "bouche-ouverte" };
    if (serieEnCours === 10) return { texte: "10 d'affilée. Ta barre est en or.", geste: "sauteOr", pose: "choque" };
    return null;
  }
  // Il glisse du bord gauche, dit sa phrase, puis « Continuer ». Si son dessin animé manque : son image, qui saute.
  function afficherInterlude(inter, ensuite) {
    zone.classList.remove("en-revue");
    arreterPerso();
    majBarre(numero);
    zone.innerHTML = '<div class="interlude"><div class="diosl-cote"><div class="interlude-ourson"></div><p class="bulle-diosl" aria-live="polite"></p></div></div>';
    const boite = zone.firstChild, bulle = boite.querySelector(".bulle-diosl"), place = boite.querySelector(".interlude-ourson"), pantin = pantinCompagnon(place, { bulle });
    if (pantin) {
      pantin.glisse().then(() => pantin[inter.geste] && pantin[inter.geste]());
      pantin.dire(inter.texte, {});
    } else {
      const img = Object.assign(creer("img"), { alt: "", width: 150, height: 165 });
      montrerCompagnon(img, inter.pose);
      place.append(img);
      if (inter.geste === "sauteOr") setTimeout(() => img.classList.add("saute"), 650);
      bulle.append(inter.texte);
      requestAnimationFrame(() => bulle.classList.add("vue"));
    }
    const b = creer("button", "bouton bouton-suivant", "Continuer");
    b.type = "button";
    b.onclick = () => {
      if (pantin) pantin.arreter();
      ensuite();
      zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    };
    boite.append(b);
    majBarreSerie();
    b.focus({ preventScroll: true });
    rejouerAnimation(zone);
  }

  // ---------------- La fin de la série ----------------
  // La mission « Finis une série de photos » : avant l'écran de la flamme, qui montre les missions du jour
  const assezLongue = () => serieNotee >= (serieArretee ? 10 : 5), serieDePhotos = () => serie.slice(0, serieNotee).every(q => q.m);
  function noterMission() {
    if (missionNotee || !assezLongue() || !serieDePhotos()) return;
    missionNotee = true;
    compterMission("atelier");
  }
  const retoursPossibles = () => !retoursFaits && !serieArretee && numero + 1 >= serieNotee && erreurs.length > 0;
  // D'abord les ratées reviennent (hors note), puis la flamme du jour si elle vient d'être gagnée, puis le bilan
  function finDeSerie() {
    if (retoursPossibles()) {
      retoursFaits = true;
      if (!revision && !def.seance) oublier();
      const n = erreurs.length, quoi = def.photos ? "photo" : "question";
      serie = serie.concat(erreurs.map(e => Object.assign(refaite(e), { retour: true })));
      afficherInterlude({ texte: n > 1 ? "Avant de finir, on revoit de près les " + n + " " + quoi + "s ratées. Elles ne comptent pas dans ta note."
        : "Avant de finir, on revoit de près la " + quoi + " ratée. Elle ne compte pas dans ta note.", geste: "loupe", pose: "pensif" }, afficherQuestion);
      return;
    }
    noterMission();
    const r = flammeMontree ? null : flammeDuJour();
    if (r) afficherFlamme(r); else afficherBilan();
  }
  // L'écran de la série du jour, une fois par jour : la lumière traverse la lentille, la flamme s'allume au foyer (or, cuivre
  // dès 7 jours), la semaine, l'étui au bout, puis les missions du jour (rythme.js, etuis.js)
  function afficherFlamme(r) {
    flammeMontree = true;
    noterFlammeVue();
    const n = r.serie, cuivre = n >= FLAMME_CUIVRE;
    const sous = n === 1 ? "Premier jour de ta série" : n === FLAMME_CUIVRE ? "Ta flamme passe au cuivre." : "de révision d'affilée";
    const ETATS = { ok: ["fait", "fait"], pause: ["pause", "jour de pause"], futur: ["futur", "à venir"], aujourdhui: ["vide", "pas encore fait"], vide: ["vide", "pas fait"] };
    const jours = (r.fenetre || r.semaine).map(j => {
      const [classe, dit] = ETATS[j.etat] || ETATS.vide;
      return '<li class="' + classe + (j.estAujourdhui ? " auj" : "") + '"><span aria-hidden="true">' + j.nom.charAt(0).toUpperCase() + '</span>' +
        '<span class="rond" aria-hidden="true">' + (j.etat === "ok" ? '<svg viewBox="0 0 20 20"><path d="M4 10.5 8.3 14.5 16 5.5"/></svg>' : "") + '</span>' +
        '<span class="visuellement-cache">' + j.nom + (j.estAujourdhui ? " (aujourd'hui)" : "") + " : " + dit + '</span></li>';
    }).join("");
    const note = phrasePauseFlamme(r);
    zone.innerHTML = '<div class="ecran-flamme' + (cuivre ? " cuivre" : "") + '">' + svgSceneFlamme(n) +
      '<h2 tabindex="-1"><span class="flamme-nombre">' + n + (n > 1 ? " jours" : " jour") + '</span><span class="flamme-sous">' + sous + '</span></h2>' +
      '<div class="flamme-semaine"><ol aria-label="Ta série, jour par jour">' + jours + '</ol>' + (note ? '<p>' + note + '</p>' : "") + '</div>' +
      '<button type="button" class="bouton bouton-suivant">Continuer</button></div>';
    // Le compagnon parle au-dessus de la flamme : un palier (3, 7, 30, 100 jours) ou la série qui repart
    const texteFlamme = phraseFlamme(r);
    if (texteFlamme) {
      const rangee = creer("div", "bilan-dit");
      rangee.innerHTML = '<p class="bulle-diosl" aria-live="polite"></p><div class="bilan-dit-perso"></div>';
      zone.firstChild.prepend(rangee);
      parlerCompagnon(rangee.lastChild, rangee.firstChild, texteFlamme, "bouche-ouverte");
    }
    const bouton = zone.querySelector(".ecran-flamme > .bouton-suivant");
    bouton.before(creerObjectifSerie(n));
    // Au bout de la semaine, l'étui légendaire : un tous les 7 jours de série. Fermé d'ici là, il brille le jour venu.
    if (window.Etuis) {
      Etuis.verifier();
      const attend = Etuis.attente().filter(x => x.sorte === "flamme").pop(), reste = attend ? 0 : (7 - n % 7) % 7, li = creer("li", "au-bout");
      const etui = Etuis.bouton(attend ? attend.id : jourLocal(reste) + "/flamme");
      if (reste) etui.setAttribute("aria-label", "Étui légendaire dans " + reste + (reste > 1 ? " jours" : " jour"));
      li.append(etui);
      const ol = zone.querySelector(".flamme-semaine ol");
      ol.classList.add("avec-etui"); ol.append(li);
    }
    bouton.before(creerMissions());
    bouton.onclick = () => { finDeSerie(); zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" }); };
    majBarreSerie();
    zone.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    zone.querySelector("h2").focus({ preventScroll: true });
  }

  // ---------------- Le bilan ----------------
  // 5 paliers : la couleur, le compagnon, le message et les confettis changent selon le score. Sous 50 % : ni confettis ni son de fin.
  function palierDe(pourcent) {
    if (pourcent === 100) return { nom: "or", titre: "Sans faute !", sous: "Même " + nomCompagnon() + " n'en revient pas.", nounours: "choque", confettis: 160 };
    if (pourcent >= 80) return { nom: "or", titre: "Très bien", sous: "Relis les quelques erreurs de la série.", nounours: "clin-doeil", confettis: 90 };
    if (pourcent >= 60) return { nom: "argent", titre: "Plus de la moitié", sous: "Relis tes erreurs, puis refais la série : ça devrait passer.", nounours: "bouche-ouverte", confettis: 0 };
    if (pourcent >= 50) return { nom: "bronze", titre: "Les bases sont là", sous: "Relis l'explication de chaque erreur avant de refaire la série.", nounours: "pensif", confettis: 0 };
    return { nom: "bronze", titre: "À retravailler", sous: "Relis l'explication de chaque erreur, puis refais la série.", nounours: "pensif", confettis: 0 };
  }
  // Le meilleur score de chaque adresse (clé « licence », rec)
  function noterRecord(pourcent) {
    setTimeout(() => window.dispatchEvent(new Event("progression-modifiee")));      // le score part aussi dans le compte (compte.js)
    return Licence.modifier(m => {
      const ancien = m.rec[adresse];
      if (ancien === undefined || pourcent > ancien) m.rec[adresse] = pourcent;
      return { ancien, nouveau: ancien !== undefined && pourcent > ancien };
    });
  }
  // Où en est l'élève dans la matière de la série : sert à dire ce que la série a fait avancer (« 7 sur 20 réussies, + 3 »)
  function etatDeLaListe() {
    const m = Licence.lire();
    if (def.photos) {
      const l = L.filter(x => SERIES[def.photos].zones.includes(x.zone));
      return { nom: SERIES[def.photos].court, reussies: l.filter(x => m.vus[x.id] && !m.rate.urgences.includes(x.id) && !m.rate.vimoc.includes(x.id)).length, total: l.length, mot: "trouvée" };
    }
    if (def.seance || !def.liste) return null;
    const l = Q.filter(x => (def.theme ? x.theme === def.theme : matiereDe(x.theme) === "opto"));
    return { nom: def.theme ? court(def.theme) : "Opto", reussies: l.filter(x => m.qcm[x.id] === 1).length, total: l.length, mot: "réussie" };
  }
  // Petite pluie de confettis (rien si l'élève a coupé les animations)
  function lancerConfettis(conteneur, nombre) {
    if (!nombre || mouvementDoux() !== "smooth") return;
    const canvas = creer("canvas", "confettis");
    conteneur.append(canvas);
    const ctx = canvas.getContext("2d"), ratio = window.devicePixelRatio || 1;
    const w = canvas.width = conteneur.offsetWidth * ratio, h = canvas.height = conteneur.offsetHeight * ratio;
    const couleurs = ["#7cc4ff", "#cfe7ff", "#5fd39a", "#ffffff", "#ffcf5a"];
    const morceaux = Array.from({ length: nombre }, () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.28,
      vx: (Math.random() - 0.5) * 14 * ratio, vy: (-Math.random() * 13 - 4) * ratio,
      taille: (Math.random() * 6 + 4) * ratio, angle: Math.random() * Math.PI, tourne: (Math.random() - 0.5) * 0.3,
      couleur: couleurs[Math.floor(Math.random() * couleurs.length)]
    }));
    const debut = performance.now();
    function image(t) {
      const ecoule = t - debut;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, 1 - ecoule / 2600);
      morceaux.forEach(m => {
        m.vy += 0.35 * ratio; m.vx *= 0.99; m.x += m.vx; m.y += m.vy; m.angle += m.tourne;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.fillStyle = m.couleur;
        ctx.fillRect(-m.taille / 2, -m.taille / 4, m.taille, m.taille / 2);
        ctx.restore();
      });
      if (ecoule < 2600) requestAnimationFrame(image); else canvas.remove();
    }
    requestAnimationFrame(image);
  }

  function afficherBilan() {
    const pourcent = Math.round(score / Math.max(1, serieNotee) * 100), palier = palierDe(pourcent), photos = serieDePhotos();
    zone.classList.remove("en-revue");
    arreterPerso();
    if (!revision && !def.seance) oublier();
    majBarre(serieNotee);
    const record = revision || serieArretee || def.seance || def.lieu.endsWith("mes ratées") ? { nouveau: false } : noterRecord(pourcent);
    // L'étui de la série (5 réponses au moins, 10 si l'élève l'a coupée ; 3 par jour) tombe sur le bilan quand le score a fini de monter
    noterMission();
    const etuis = window.Etuis ? Etuis.duBilan(assezLongue()) : [];
    window.compter?.(photos ? "licence-photos" : "licence-qcm", photos ? "Licence : série de photos terminée" : "Licence : série de QCM terminée");

    zone.innerHTML =
      '<div class="bilan-grille"><div class="bilan palier-' + palier.nom + '">' +
        '<div class="bilan-tete"><div class="anneau"><div class="anneau-int"><p class="score">0 %<small>' + score + " / " + serieNotee + "</small></p></div></div></div>" +
        '<h2 class="bilan-titre" tabindex="-1"></h2><p class="bilan-sous"></p><div class="bilan-stats"></div><div class="bilan-actions"></div>' +
      '</div><div class="bilan-apres"></div></div>';
    const carteBilan = zone.querySelector(".bilan"), tete = zone.querySelector(".bilan-tete"), apres = zone.querySelector(".bilan-apres");
    // Le compagnon : sa phrase au-dessus du score (rythme.js, PHRASES_DIOSL) ; en révision ou si la série est coupée, à côté de l'anneau, sans bulle
    let persoBilan = null;
    const rates = {};
    erreurs.forEach(e => { rates[e.theme] = (rates[e.theme] || 0) + 1; });
    const faible = def.theme || def.photos ? null : Object.keys(rates).sort((a, b) => rates[b] - rates[a])[0];
    const phrase = revision || serieArretee ? null : phraseFinSerie(score, serieNotee, null, faible ? "« " + court(faible) + " »" : null);
    if (phrase) {
      const rangee = creer("div", "bilan-dit");
      rangee.innerHTML = '<p class="bulle-diosl" aria-live="polite"></p><div class="bilan-dit-perso"></div>';
      tete.before(rangee);
      carteBilan.classList.add("avec-bulle");
      persoBilan = parlerCompagnon(rangee.lastChild, rangee.firstChild, phrase, palier.nounours);
    } else {
      const place = creer("div", "bilan-nounours bilan-pantin");
      place.setAttribute("aria-hidden", "true");
      tete.append(place);
      persoBilan = pantinCompagnon(place, {});
      if (persoBilan) {
        const qui = compagnon();
        persoBilan.svg.setAttribute("viewBox", window.Compagnons && Compagnons.existe(qui) ? Compagnons.cadre(qui) : "20 2 260 286");
        persoBilan.expression({ "bouche-ouverte": "ravi", "clin-doeil": "clinDoeil", pensif: "pensif", choque: "choque" }[palier.nounours] || "neutre");
      } else {
        const img = Object.assign(creer("img", "bilan-nounours"), { alt: "", width: 96, height: 106 });
        montrerCompagnon(img, palier.nounours);
        place.replaceWith(img);
      }
    }
    const pseudo = String(lireProfil().pseudo || "").trim(), titre = zone.querySelector(".bilan-titre"), surN = score + " sur " + serieNotee + ". ";
    titre.textContent = pseudo && palier.titre.endsWith(" !") ? palier.titre.slice(0, -2) + ", " + pseudo + " !" : palier.titre;
    zone.querySelector(".bilan-sous").textContent = revision ? (erreurs.length ? "Encore " + erreurs.length + " à retravailler." : "Toutes tes erreurs sont corrigées.")
      : !erreurs.length && def.seance ? surN + "Aucune erreur."
      : pourcent < 50 ? surN + "Elles reviennent demain pour que tu les retravailles."
      : def.seance ? surN + "Les ratées reviennent demain dans «\u00a0À revoir\u00a0»." : palier.sous;
    rejouerAnimation(zone);

    // Les petites médailles sous le score
    const stats = zone.querySelector(".bilan-stats"), medaille = (texte, classe) => stats.append(creer("span", "medaille " + (classe || ""), texte));
    if (compte.deux) { medaille("Noms trouvés : " + compte.noms + " sur " + compte.deux); medaille("Bons délais : " + compte.delais + " sur " + compte.deux); }
    if (meilleureSerie >= 3) medaille(meilleureSerie + " bonnes réponses d'affilée");
    const revues = serie.slice(serieNotee);
    if (revues.length) medaille("Erreurs revues à la fin\u00a0: " + revues.filter(q => q.rattrapee).length + " sur " + revues.length);
    if (record.nouveau) medaille("Nouveau record (avant : " + record.ancien + " %)", "or");
    const gain = gainDepart && etatDeLaListe(), plus = gain ? gain.reussies - gainDepart.reussies : 0;
    if (plus > 0) {
      const s = creer("span", "medaille gain-theme"), part = n => (n / gain.total * 100).toFixed(1) + "%";
      s.innerHTML = '<span class="gain-ligne"><b></b> <span class="gain-plus"></span></span><span class="gain-barre" aria-hidden="true"><i></i><i class="neuf"></i></span>';
      s.querySelector("b").textContent = gain.nom + " : " + gain.reussies + " " + gain.mot + (gain.reussies > 1 ? "s" : "") + " sur " + gain.total;
      s.querySelector(".gain-plus").textContent = "+ " + plus;
      s.querySelector(".gain-plus").setAttribute("aria-label", ", " + plus + " de plus");
      s.querySelector("i").style.width = part(gainDepart.reussies);
      s.querySelector(".neuf").style.width = part(plus);
      stats.prepend(s);
    }
    if (!stats.children.length) stats.remove();

    // Les boutons : la prochaine étape la plus utile d'abord. Deux gros boutons au plus, les autres deviennent des liens à droite.
    const actions = zone.querySelector(".bilan-actions");
    const bouton = (texte, action) => {
      const b = creer("button", "bouton" + (actions.children.length ? " secondaire" : ""), texte);
      b.onclick = action;
      actions.append(b);
    };
    const aller = a => { if (location.hash === "#" + a) relancer(); else location.hash = a; };
    if (erreurs.length) bouton(erreurs.length > 1 ? "Revoir mes " + erreurs.length + " erreurs" : "Revoir mon erreur", () => relancer(melangerListe(erreurs).map(refaite)));
    if (def.seance) {
      bouton("5 minutes de plus", () => aller("cinq-minutes"));
      bouton("Retour à l'accueil", () => { location.href = "licence.html"; });
    } else {
      // Le thème suivant de la même matière, tant qu'il n'est pas bien réussi
      const fait = Licence.lire().qcm, voisins = def.theme && def.matiere === "opto" ? Licence.THEMES_OPTO : [], i = voisins.indexOf(def.theme);
      const suivant = voisins.slice(i + 1).concat(voisins.slice(0, Math.max(0, i))).find(t => { const l = Q.filter(x => x.theme === t); return l.filter(x => fait[x.id] === 1).length < l.length * SEUIL_BIEN_REUSSI; });
      if (suivant) bouton("Thème suivant : " + court(suivant), () => aller(slug(suivant)));
      const encore = !revision && !serieArretee && (def.photos ? def.liste.length > serieNotee : !def.theme);
      bouton(encore && def.photos ? TAILLE_PHOTOS + " autres photos" : encore && adresse === "opto" ? TAILLE_QUESTIONS + " autres questions" : revision ? "Refaire toute la série" : "Recommencer", () => relancer());
      bouton(def.matiere ? "Retour aux thèmes" : "Retour à l'accueil", () => { location.href = def.matiere ? def.retour : "licence.html"; });
    }
    // Où en est l'objectif du jour (rythme.js), si l'élève en a choisi un
    const objectif = etatObjectifDuJour();
    if (objectif) actions.after(creer("p", "bilan-objectif", objectif.texte + "."));
    const autres = creer("div", "bilan-plus");
    [...actions.children].slice(2).forEach(b => { b.className = "lien-correction"; autres.append(b); });
    autres.append(creerPartage());
    apres.append(autres);

    majBarreSerie();
    titre.focus({ preventScroll: true });      // lecteurs d'écran : le focus va sur le résultat
    monterScore(pourcent, palier, carteBilan, persoBilan, etuis);

    // Les erreurs : une carte dépliable chacune, avec la réponse donnée, la bonne et l'explication
    if (erreurs.length) {
      const liste = creer("ul", "erreurs erreurs-pliees");
      liste.append(...erreurs.map(carteErreur));
      if (erreurs.length === 1) liste.querySelector("details").open = true;
      apres.prepend(creer("h2", "erreurs-titre", erreurs.length > 1 ? "Tes " + erreurs.length + " erreurs" : "Ton erreur"), liste);
    } else zone.firstChild.classList.add("seule");
  }
  function carteErreur(e) {
    const li = creer("li"), d = creer("details"), resume = creer("summary"), nom = creer("strong");
    ecrireTexteMath(nom, e.x ? e.enonce : e.m.nom);
    if (e.m) {
      const img = Object.assign(creer("img", "l-vignette"), { src: IMG + e.photo.f, alt: "", loading: "lazy" });
      resume.classList.add("avec-vignette");
      resume.append(img);
    }
    resume.append(nom);
    const ligne = (classe, texte) => { const s = creer("span", classe); ecrireTexteMath(s, texte); d.append(s); }, quand = e.m && SERIES[e.c].deux ? QUAND[e.m.urg] : "";
    d.append(resume);
    if (e.nom.nsp) ligne("erreur-tienne", "✕ Tu as répondu « Je ne sais pas »");
    else if (!e.nom.juste) ligne("erreur-tienne", "✕ Ta réponse : " + e.nom.texte);
    if (e.delai && !e.delai.juste) ligne("erreur-tienne", e.delai.nsp ? "✕ Le délai : tu as répondu « Je ne sais pas »" : "✕ Ton délai : " + minuscule(e.delai.texte));
    ligne("erreur-reponse", "✓ " + (e.x ? e.x.choix[e.x.bonne] : e.m.nom + (quand ? ". " + quand : "")));
    const texte = creerExplication(e);
    texte.className = "doux";
    d.append(texte);
    // Le même dessin que dans la correction, posé seulement quand l'élève déplie la question
    d.addEventListener("toggle", () => {
      if (!d.open || d.querySelector("figure")) return;
      const dessin = creerDessin(e, null);
      if (dessin) { texte.before(dessin); window.animerDessin?.(dessin, 60); }
    });
    li.append(d);
    return li;
  }
  // « Partager à ta classe » : la feuille de partage du téléphone quand elle existe, sinon le lien est copié
  function creerPartage() {
    const p = creer("p", "bilan-partage"), b = creer("button", "lien-correction", "Partager le site à ta classe"), etat = creer("span", "doux"), lien = "https://opticonversion.fr/licence.html?ref=partage";
    b.type = "button";
    etat.setAttribute("role", "status");
    const partage = () => window.compter?.("partage-site", "Site partagé depuis un bilan");
    b.onclick = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: "Opticonversion", text: "Je révise la licence pro d'optique sur Opticonversion : photos de l'œil et QCM corrigés, gratuit.", url: lien });
          partage();
        } catch (e) { /* partage annulé : rien à dire */ }
        return;
      }
      try { await navigator.clipboard.writeText(lien); etat.textContent = " Lien copié : colle-le dans le groupe de ta classe."; partage(); }
      catch (e) { etat.textContent = " Le lien : " + lien; }
    };
    p.append(b, etat);
    return p;
  }
  // L'anneau se remplit et le pourcentage monte, avec un cran de molette par bonne réponse (dix au plus). Quand il s'arrête : le
  // son de fin, les confettis, ce qui a été gagné ligne par ligne, puis l'étui. Un appui n'importe où ou une touche saute au
  // résultat ; animations coupées : tout est là d'un coup.
  function monterScore(pourcent, palier, carte, perso, etuis) {
    const anneau = carte.querySelector(".anneau"), texte = carte.querySelector(".score");
    const debut = performance.now(), crans = Math.min(10, score), duree = 500 + 90 * crans;
    let cransFaits = 0, montee = true;
    carte.classList.add("monte");
    const ecrire = v => { anneau.style.setProperty("--p", v); texte.firstChild.textContent = Math.round(v) + " %"; };
    function arriver() {
      if (!montee) return;
      montee = false;
      document.removeEventListener("pointerdown", arriver, true);
      document.removeEventListener("keydown", arriver, true);
      if (!anneau.isConnected) return;                            // l'élève est déjà parti : ni son ni confettis
      ecrire(pourcent);
      carte.classList.remove("monte");
      window.Sons?.fin(pourcent, true);
      lancerConfettis(carte, palier.confettis);
      if (pourcent === 100) sautDeJoie();
      window.Etuis?.tomber(etuis, 1300, () => anneau.isConnected);
    }
    function etape(t) {
      if (!montee) return;
      if (!anneau.isConnected) { arriver(); return; }
      const avance = Math.min(1, Math.max(0, (t - debut) / duree)), monte = 1 - Math.pow(1 - avance, 1.6);
      ecrire(pourcent * monte);
      if (cransFaits < crans && monte * crans >= cransFaits + 0.6) window.Sons?.tic?.(cransFaits++, crans);
      if (avance < 1) requestAnimationFrame(etape); else arriver();
    }
    // 100 % : le compagnon fait un saut de joie quand l'anneau se ferme
    function sautDeJoie() {
      if (mouvementDoux() !== "smooth") return;
      if (perso && perso.svg.isConnected) { perso.sauteOr(); return; }
      const image = carte.querySelector(".bilan-dit-perso img, img.bilan-nounours");
      if (!image) return;
      image.classList.add("perso-saut");
      image.addEventListener("animationend", () => image.classList.remove("perso-saut"), { once: true });
    }
    if (mouvementDoux() === "smooth") {
      document.addEventListener("pointerdown", arriver, true);
      document.addEventListener("keydown", arriver, true);
      requestAnimationFrame(etape);
      setTimeout(arriver, duree + 400);                           // onglet passé en arrière-plan : le résultat est là quand même
    } else arriver();
  }

  // Des cartes à revoir qui n'existent plus (une question ou une photo retirée du site) : oubliées
  if (Object.keys(Licence.lire().rev).some(c => !carteDe(c))) Licence.modifier(m => { for (const c in m.rev) if (!carteDe(c)) delete m.rev[c]; });
  ouvrir();
  pageChargee = true;
  addEventListener("hashchange", () => { if (location.hash.slice(1) !== adresse) { ouvrir(); window.scrollTo(0, 0); } });
  window.__licence = { serie: () => serie, etat: () => ({ adresse, numero, score, serieNotee, erreurs, serieEnCours }), carteDe, serieDe, lancer, Q, L, THEMES };      // pour les tests
})();
