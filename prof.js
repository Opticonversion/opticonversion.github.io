// ---------- Espace prof (prof.html) : la classe, son QR code, la progression des élèves ----------
// Affichage seul. L'accès à Firestore est dans compte.js (window.Prof), le QR code est fabriqué par qr.js.
// Tout compte crée ses classes, une par onglet (plus de code prof depuis le 23 déc. 2026, choix de David), ou demande à
// rejoindre celle d'un collègue avec le code de la classe (plusieurs profs par classe, 3 déc. 2026 ; le responsable,
// premier de « profs », accepte la demande, retire un collègue et supprime la classe).
// Il voit, par élève : prénom + initiale, pseudo, questions faites, réussite par épreuve et par thème, jours de
// révision des 4 dernières semaines, meilleures notes d'examen blanc et de sujet blanc ; pour la classe : les
// questions les plus ratées, comptées sans nom (au moins 3 élèves). Le détail des réponses d'un élève
// seulement pour les séries envoyées à la classe (premier essai, depuis le 4 déc. 2026, choix de David).
// Détail : notes/coordination/espace-prof-technique.md.

(() => {
  const $ = id => document.getElementById(id);
  const creer = (balise, classe, texte) => {
    const el = document.createElement(balise);
    if (classe) el.className = classe;
    if (texte !== undefined) el.textContent = texte;
    return el;
  };
  // Un outil avec son dessin (espace prof en clair, 4 déc. 2026) : <span class="ico"> puis <span> du texte.
  // Le texte d'un outil se change par texteOutil, jamais par textContent (sinon le dessin part).
  const outil = (balise, texte, icone) => {
    const b = creer(balise, "prof-outil");
    const i = creer("span", "ico i-" + icone);
    i.setAttribute("aria-hidden", "true");
    b.append(i, creer("span", "", texte));
    return b;
  };
  const texteOutil = (b, texte) => { const s = b.querySelector(":scope > span:not(.ico)"); if (s) s.textContent = texte; else b.textContent = texte; };
  const MESSAGES = {
    champs: "Remplissez le nom de la classe, l'école et votre nom.",
    "trop-de-classes": "Vous avez déjà 10 classes, le maximum. Supprimez celles qui ne servent plus.",
    deconnecte: "Connectez-vous d'abord.",
    // Rejoindre la classe d'un collègue : demande (Prof.demander), acceptée par le responsable ou par Opticonversion
    format: "Le code d'une classe a 6 lettres et chiffres.",
    "classe-inconnue": "Aucune classe n'a ce code. Vérifiez-le avec votre collègue.",
    eleve: "Vous êtes élève de cette classe avec ce compte : vous ne pouvez pas en devenir prof.",
    "deja-demande": "Votre demande est déjà envoyée : elle attend la réponse de votre collègue.",
    "trop-de-demandes": "Vous avez déjà 10 demandes en attente. Annulez-en une d'abord.",
    "nom-prof": "Écrivez votre nom, tel que vos élèves le verront.",
    "deja-prof": "Vous êtes déjà prof de cette classe.",
    retire: "Vous ne faites plus partie de cette classe et ne pouvez plus la rejoindre. Si c'est une erreur, écrivez à Opticonversion.",
    pleine: "Cette classe a déjà 8 profs, le maximum.",
    "demande-partie": "Cette demande a été annulée entre-temps.",
    "plus-prof": "Ce prof ne fait plus partie de la classe."
  };
  const message = e => MESSAGES[e && e.code] || "Ça n'a pas marché. Vérifiez votre connexion et réessayez.";
  // Épreuves dans l'ordre du site (QCM), la matière du prof d'abord
  const ORDRE = ["U5", "U3", "U42", "U43", "U41"];
  const epreuve = code => EPREUVES.find(e => e.code === code) || { code, nom: code };
  const nomCourt = code => { const e = epreuve(code); return e.court || (code === "U5" ? "Vision" : code === "U3" ? "Éco-gestion" : code === "U41" ? "Maths" : e.nom); };
  const pluriel = (n, mot, motPluriel) => n + " " + (n > 1 ? (motPluriel || mot + "s") : mot);
  const pourcent = (r, f) => (f ? Math.round(r / f * 100) : 0);
  const niveau = (r, f) => (!f ? "vide" : pourcent(r, f) >= 80 ? "acquis" : pourcent(r, f) >= 50 ? "en-cours" : "a-reprendre");
  const entier = v => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0);
  const paire = p => (Array.isArray(p) && p.length === 2 ? [Math.min(entier(p[0]), entier(p[1])), entier(p[1])] : [0, 0]);
  const noteSur20 = p => { const v = Math.round(Math.max(0, Number(p) || 0) / 5 * 10) / 10; return ecrireNombre(v, Number.isInteger(v) ? 0 : 1) + " / 20"; };

  // Thèmes d'une épreuve, dans l'ordre du site, avec leur nombre de questions
  const themesCache = {};
  function themesDe(code) {
    if (!themesCache[code]) {
      const liste = [];
      Catalogue.ordinaires(code).forEach(q => {
        let t = liste.find(x => x.nom === q.theme);
        if (!t) liste.push(t = { nom: q.theme, total: 0 });
        t.total++;
      });
      themesCache[code] = liste;
    }
    return themesCache[code];
  }

  // ---------- Jours ----------
  const pad = n => String(n).padStart(2, "0");
  const cleJour = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  function joursDepuis(cle) {
    const [a, m, j] = cle.split("-").map(Number);
    const auj = new Date(); auj.setHours(12, 0, 0, 0);
    return Math.round((auj - new Date(a, m - 1, j, 12)) / 864e5);
  }
  // Jours de révision de l'élève sur les 4 dernières semaines (aujourd'hui compris) et le dernier
  function joursEleve(e) {
    const jours = e.jours && typeof e.jours === "object" ? e.jours : {};
    const cles = Object.keys(jours).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && entier(jours[k]) > 0).sort();
    const recents = cles.filter(k => joursDepuis(k) >= 0 && joursDepuis(k) < 28);
    return { nombre: recents.length, dernier: cles.length ? cles[cles.length - 1] : null, parJour: jours };
  }
  function texteDernier(cle, questions) {
    if (!cle) return questions ? "plus de 4 semaines" : "pas encore";
    const n = joursDepuis(cle);
    return n <= 0 ? "aujourd'hui" : n === 1 ? "hier" : "il y a " + n + " jours";
  }

  // ---------- État de la page ----------
  let classes = [], courante = null, eleves = [], totaux = {}, epreuveVue = "U5", charge = 0, ouverture = null;
  let seriesEnCours = null;      // le chargement des séries lancé par ouvrirClasse (il finit après le tableau)
  let lue = null;                  // code de la classe dont les élèves sont lus
  let demandesEnAttente = {};      // demandes de collègues reçues, par classe
  // Colonne qui range les élèves (1 croissant, -1 décroissant). Au départ : la réussite, les élèves en difficulté d'abord
  let tri = { cle: "reussite", sens: 1 };
  let seulsFaibles = false;      // le tableau ne montre que les élèves sous 50 % (bouton de la synthèse)
  // Projection au tableau : aucun prénom à l'écran. Gardée pour l'onglet : recharger la page pendant le cours ne fait
  // pas réapparaître les prénoms.
  let projection = false;
  try { projection = sessionStorage.getItem("prof-projection") === "1"; } catch (e) {}
  let exemple = false;           // classe d'exemple affichée (élèves fictifs, tant que la vraie classe est vide)
  let refVisite = null;          // photo de la classe à la dernière visite du prof (« Depuis votre dernière visite »)
  // ---------- Les classes déjà vues, gardées pour cet onglet (24 déc. 2026, choix de David) ----------
  // La page montre tout de suite ce qu'elle a lu la dernière fois, puis se met à jour toute seule : avant, elle attendait à
  // chaque visite la connexion, puis les classes, puis les élèves. sessionStorage « prof-garde » : effacé quand le prof ferme
  // l'onglet ou se déconnecte (compte.js), et montré seulement si ce navigateur est encore connecté au même compte
  // (« compte-uid »). Prénoms et chiffres du tableau, titres et notes des séries ; jamais les réponses.
  // Écrit dans confidentialite.html : le compléter si on garde autre chose.
  const PROFS_MAX = 8;      // comme Prof.PROFS_MAX (compte.js), avant qu'il soit là
  const lireNavigateur = () => { try { return localStorage.getItem("compte-uid"); } catch (e) { return null; } };
  const moiUid = () => (window.compteUid === undefined ? lireNavigateur() : window.compteUid);
  const responsableDe = c => !!(c && moiUid() && (c.profs || [])[0] === moiUid());
  const connecte = () => !!(window.Prof && window.compteUid);
  // Les dates de Firestore deviennent { _t: ms }, et redeviennent des dates à la lecture
  const enTexte = v => JSON.stringify(v, function (k, x) { const d = this[k]; return d && typeof d === "object" && typeof d.toMillis === "function" ? { _t: d.toMillis() } : x; });
  const enObjet = t => JSON.parse(t, (k, x) => (x && typeof x === "object" && Number.isFinite(x._t) ? { toMillis: () => x._t, toDate: () => new Date(x._t) } : x));
  let garde = null;
  function lireGarde() {
    try { const g = enObjet(sessionStorage.getItem("prof-garde") || "null"); if (g && g.uid && g.uid === moiUid() && Array.isArray(g.classes) && g.par) return g; } catch (e) {}
    return null;
  }
  function ecrireGarde() {
    try { if (garde && garde.uid === window.compteUid) sessionStorage.setItem("prof-garde", enTexte(garde)); }
    catch (e) { try { sessionStorage.removeItem("prof-garde"); } catch (e2) {} }      // plus de place : la page attendra le serveur, comme avant
  }
  function garderClasses() {
    if (!garde || garde.uid !== window.compteUid) garde = { uid: window.compteUid, classes: [], par: {} };
    garde.classes = classes;
    Object.keys(garde.par).forEach(c => { if (!classes.some(x => x.code === c)) delete garde.par[c]; });
    ecrireGarde();
  }
  function garderClasse(code, champs) {
    if (!garde || garde.uid !== window.compteUid) return;
    garde.par[code] = Object.assign(garde.par[code] || {}, champs);
    ecrireGarde();
  }
  // Une série gardée : de quoi écrire sa ligne et sa moyenne, sans les questions ni les réponses des élèves
  function garderSeries(code, liste) {
    garderClasse(code, { series: liste.map(x => {
      const r = x.res || x.resGardee, notes = {};
      if (r) Object.keys(r.notes).forEach(u => { notes[u] = { score: r.notes[u].score, total: r.notes[u].total }; });
      const { code: c, id, titre, auteur, nb, traces, cree, limite, modifie, profNom, matiere } = x;
      return { code: c, id, titre, auteur, nb, traces, cree, limite, modifie, profNom, matiere, resGardee: r ? { notes } : null };
    }) });
  }
  // Ce que montre la page : "chargement", "deconnecte" (le compte), "nouvelle" (créer, rejoindre) ou "classe".
  // Sans classe, l'aperçu d'une classe d'exemple est à côté du formulaire.
  function montrer(qui) {
    ["chargement", "deconnecte", "nouvelle", "classe"].forEach(e => { $("prof-" + e).hidden = e !== qui; });
    $("prof-entree").hidden = qui !== "deconnecte" && qui !== "nouvelle";
    $("prof-apercu").hidden = qui === "nouvelle" && classes.length > 0;
    $("prof-onglets").hidden = !classes.length || (qui !== "nouvelle" && qui !== "classe");
    majFiche(qui === "classe");
    $("prof-sous-titre").hidden = (qui === "nouvelle" || qui === "classe") && classes.length > 0;
    if (qui !== "chargement") delete document.documentElement.dataset.connu;      // la phrase est réglée (prof.html)
  }
  // La carte de l'en-tête : la classe ouverte, ses élèves, ceux qui ont révisé en 7 jours, son QR code. La classe
  // « tableau » lui donne sa place à droite (pages.css) ; sans elle, le personnage prend toute la place.
  function majFiche(visible) {
    const f = $("prof-fiche"), oui = !!(visible && courante);
    f.hidden = !oui;
    f.classList.toggle("tableau", oui);
    if (!oui) return;
    const pret = exemple || lue === courante.code;      // avant : des points, pas « 0 élève »
    const n = eleves.length, actifs = eleves.filter(e => { const d = joursEleve(e).dernier; return d && joursDepuis(d) < 7; }).length;
    $("titre-classe").textContent = exemple ? "Classe d'exemple" : courante.nom;
    $("bouton-qr-rapide").hidden = exemple;
    $("classe-lieu").textContent = exemple ? "Des élèves fictifs, pour voir" : courante.ecole + " · code " + courante.code;
    $("tuile-eleves").textContent = pret ? n : "…";
    $("tuile-eleves-mot").textContent = n > 1 ? "élèves" : "élève";
    $("tuile-semaine").textContent = pret ? actifs : "…";
    $("tuile-semaine-mot").textContent = (actifs > 1 ? "ont" : "a") + " révisé en 7 jours";
  }
  // ---------- Les quatre parties d'une classe : Élèves, Séries, Questions ratées, Réglages (23 déc. 2026, choix de David) ----------
  // Une seule à l'écran ; toutes restent dans la page (l'impression et la projection en montrent deux à la suite).
  const PARTIES = ["eleves", "series", "ratees", "reglages"];
  let partie = "eleves";
  // L'adresse : prof.html#CODE, ou #CODE/series. Recharger la page ou revenir d'une série rouvre la même partie.
  function lireAdresse() {
    const [code, p] = location.hash.slice(1).split("/");
    return { code: (code || "").toUpperCase(), partie: PARTIES.includes(p) ? p : "" };
  }
  function ecrireAdresse() {
    if (!courante || exemple) return;
    const a = "#" + courante.code + (partie === "eleves" ? "" : "/" + partie);
    if (location.hash !== a) history.replaceState(null, "", a);
  }
  function montrerPartie(p, main) {
    // Projection et classe d'exemple : rien à montrer dans les séries ni dans les réglages
    partie = projection || (exemple && p !== "ratees") || !PARTIES.includes(p) ? "eleves" : p;
    PARTIES.forEach(x => {
      const o = $("ong-" + x), oui = x === partie;
      o.setAttribute("aria-selected", String(oui));
      o.tabIndex = oui ? 0 : -1;
      $("partie-" + x).classList.toggle("ouverte", oui);
    });
    // Le choix de l'épreuve sert au tableau et aux questions ratées : il suit la partie ouverte
    const place = $("place-epreuves-" + (partie === "ratees" ? "ratees" : "eleves"));
    if (!place.contains($("prof-epreuves"))) place.append($("prof-epreuves"));
    ecrireAdresse();
    if (partie === "eleves") { mesurerTitres(); indiceDefilement(); }      // le tableau ne se mesure que visible
    if (main) $("ong-" + partie).focus();
  }
  $("prof-parties").addEventListener("click", ev => {
    const b = ev.target.closest("[data-partie]");
    if (b) montrerPartie(b.dataset.partie);
  });
  // Au clavier : flèches, Début et Fin passent d'un onglet à l'autre
  $("prof-parties").addEventListener("keydown", ev => {
    const visibles = PARTIES.filter(x => !$("ong-" + x).hidden), i = visibles.indexOf(partie);
    const vers = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: visibles.length - 1 }[ev.key];
    if (vers === undefined) return;
    ev.preventDefault();
    montrerPartie(visibles[(vers + visibles.length) % visibles.length], true);
  });
  function nombreOnglet(p, n) { $("nombre-" + p).textContent = n || ""; $("nombre-" + p).hidden = !n; }
  function dire(id, texte, erreur) {
    const el = $(id);
    if (!el) return;
    el.textContent = texte || "";
    el.classList.toggle("erreur", !!erreur);
  }

  function remplirMatieres(select, choisie) {
    select.innerHTML = "";
    ORDRE.concat([""]).forEach(code => {
      const o = creer("option", "", code ? epreuve(code).nom + " (" + code + ")" : "Autre matière");
      o.value = code;
      select.appendChild(o);
    });
    select.value = choisie === undefined ? "U5" : choisie;
  }
  remplirMatieres($("champ-matiere"));
  remplirMatieres($("champ-modif-matiere"));

  let avance = null;             // { code, p } : élèves et totaux demandés d'avance par charger
  function lireEleves(code) {
    if (avance && avance.code === code) { const p = avance.p; avance = null; return p; }
    avance = null;
    const p = Promise.all([Prof.eleves(code), Prof.totaux(code)]);
    p.catch(() => {});           // l'erreur est traitée par qui l'attend
    return p;
  }
  async function charger() {
    const tour = ++charge;
    if (!window.Prof) return;
    if (!window.compteUid) { classes = []; courante = null; garde = null; montrer("deconnecte"); return; }
    // La classe à ouvrir est déjà connue (l'adresse) : ses élèves sont demandés en même temps que la liste des classes
    const prevue = lireAdresse().code;
    if (/^[A-Z0-9]{6}$/.test(prevue)) { const p = lireEleves(prevue); avance = { code: prevue, p }; }
    try {
      const cl = await Prof.classes();
      if (tour !== charge && !(garde && garde.uid === window.compteUid)) return;
      classes = cl;
      garderClasses();
      // Le prof a ouvert « Ajouter une classe » pendant ce temps : on ne lui retire pas le formulaire
      if (!$("prof-nouvelle").hidden && classes.length && !/^#rejoindre-/i.test(location.hash)) { afficherOnglets(); afficherMesDemandes(); return; }
      // Le lien envoyé par un collègue (prof.html#rejoindre-K7MPQ3) : le formulaire s'ouvre avec le code de sa classe
      const invite = (location.hash.match(/^#rejoindre-([a-z0-9]{6})$/i) || [])[1];
      if (invite && !classes.some(c => c.code === invite.toUpperCase())) {
        $("champ-code-collegue").value = invite.toUpperCase();
        afficherNouvelle(true, true);
        return;
      }
      const adresse = lireAdresse(), voulue = invite ? invite.toUpperCase() : adresse.code;
      partie = adresse.partie || "eleves";
      const choix = classes.find(c => c.code === voulue) || classes.find(c => courante && c.code === courante.code) || classes[0];
      // Les demandes en attente des classes dont il est responsable : leur nombre arrive sur l'onglet après coup,
      // sans retarder l'ouverture de la classe
      demandesEnAttente = {};
      Promise.all(classes.filter(c => responsableDe(c)).map(async c => {
        try { demandesEnAttente[c.code] = (await Prof.demandes(c.code)).length; } catch (e) { console.error(e); }
      })).then(() => { if (classes === cl) afficherOnglets(); });
      if (choix) await ouvrirClasse(choix.code);
      else {
        courante = null;
        afficherNouvelle(false);
      }
    } catch (e) {
      console.error(e);
      if (garde && courante) { dire("eleves-etat", "Impossible de mettre à jour la classe pour le moment. Voici les chiffres de votre dernière visite.", true); return; }
      montrer("chargement");
      dire("prof-chargement-texte", "Impossible de charger l'espace prof pour le moment. Vérifiez votre connexion et rechargez la page.", true);
    }
  }

  // ---------- Onglets des classes ----------
  function afficherOnglets() {
    const zone = $("prof-onglets");
    zone.innerHTML = "";
    classes.forEach(c => {
      const n = demandesEnAttente[c.code] || 0;
      // Les demandes de collègues : à la suite du nom, en or (le texte reste lu : « 2nde A, 1 demande »)
      const b = creer("button", "prof-onglet", c.nom);
      if (n) { const d = creer("span", "prof-onglet-demandes", pluriel(n, "demande")); d.prepend(creer("span", "visuellement-cache", ", ")); b.appendChild(d); }
      b.type = "button";
      b.setAttribute("aria-pressed", String(!!(courante && courante.code === c.code) && $("prof-nouvelle").hidden));
      b.onclick = () => ouvrirClasse(c.code);
      zone.appendChild(b);
    });
    const plus = creer("button", "prof-onglet prof-onglet-plus", "Ajouter une classe");
    plus.type = "button";
    plus.setAttribute("aria-pressed", String(!$("prof-nouvelle").hidden));
    plus.onclick = () => afficherNouvelle(true);
    zone.appendChild(plus);
  }

  function afficherNouvelle(annulable, rejoindre) {
    montrer("nouvelle");
    $("bouton-annuler-classe").hidden = !annulable || !classes.length;
    // Le nom, l'école et la matière de la classe précédente, pour aller plus vite
    const derniere = classes[classes.length - 1], fiche = derniere && derniere.equipe && derniere.equipe[moiUid()];
    if (fiche && !$("champ-nom-prof").value) { $("champ-nom-prof").value = fiche.nom; $("champ-matiere").value = fiche.matiere; }
    if (derniere && !$("champ-ecole").value) $("champ-ecole").value = derniere.ecole;
    choisirMode(!!rejoindre, annulable);
    afficherOnglets();
    afficherMesDemandes();
  }
  $("bouton-annuler-classe").addEventListener("click", () => {
    const c = classes.find(x => courante && x.code === courante.code) || classes[0];
    if (c) ouvrirClasse(c.code);
  });

  // Créer une classe, ou demander à rejoindre celle d'un collègue avec son code (même formulaire : son nom et sa matière
  // servent aux deux). Le responsable de la classe (ou Opticonversion, s'il est absent) accepte la demande.
  let modeRejoindre = false;
  function choisirMode(rejoindre, focus) {
    modeRejoindre = rejoindre;
    $("mode-creer").setAttribute("aria-selected", String(!rejoindre));
    $("mode-rejoindre").setAttribute("aria-selected", String(rejoindre));
    $("champs-creer").hidden = rejoindre;
    $("champs-rejoindre").hidden = !rejoindre;
    $("titre-nouvelle").textContent = rejoindre ? "Rejoindre la classe d'un collègue" : classes.length ? "Créer une autre classe" : "Créer votre classe";
    $("bouton-creer").textContent = rejoindre ? "Demander à rejoindre" : "Créer la classe";
    dire("nouvelle-etat", "");
    if (focus) $(rejoindre ? "champ-code-collegue" : "champ-nom-classe").focus();
  }
  $("mode-creer").addEventListener("click", () => choisirMode(false, true));
  $("mode-rejoindre").addEventListener("click", () => choisirMode(true, true));

  // Ses demandes en attente. Le site n'envoie pas d'e-mail : il prévient lui-même son collègue (message à copier).
  async function afficherMesDemandes() {
    const liste = $("liste-mes-demandes");
    let demandes = [];
    try { demandes = await Prof.mesDemandes(); } catch (e) { console.error(e); return; }
    liste.innerHTML = "";
    $("mes-demandes").hidden = !demandes.length;
    demandes.forEach(x => {
      const li = creer("li"), c = x.classe, responsable = nomEquipier(c, (c.profs || [])[0]);
      li.append(creer("b", "", c.nom), creer("span", "", c.ecole));
      liste.appendChild(li);
      if (x.refusee) { li.append(creer("p", "aide", "Votre demande n'a pas été acceptée.")); return; }
      li.append(creer("p", "aide", "En attente de " + responsable + ". Le site ne le prévient pas : envoyez-lui le message à copier."));
      const prevenir = creer("button", "prof-outil", "Copier le message"), annuler = creer("button", "prof-outil", "Annuler la demande");
      prevenir.type = annuler.type = "button";
      prevenir.onclick = async () => {
        const texte = "Bonjour,\n\nJ'ai demandé à rejoindre la classe « " + c.nom + " » sur Opticonversion, pour suivre ses élèves avec vous.\n" +
          "Vous pouvez accepter ma demande dans votre espace prof, en haut de la classe : " + new URL("prof.html", location.href).href + "#" + x.code + "\n\n" +
          "Merci,\n" + (x.demande.nom || "");
        try { await navigator.clipboard.writeText(texte); dire("nouvelle-etat", "Message copié : envoyez-le à " + responsable + "."); }
        catch (err) {
          // Copie refusée par le navigateur : le message s'affiche, prêt à être sélectionné
          let zone = li.querySelector("textarea");
          if (!zone) { zone = creer("textarea", "gestion-message"); zone.readOnly = true; zone.rows = 6; zone.setAttribute("aria-label", "Message pour " + responsable); li.appendChild(zone); }
          zone.value = texte;
          zone.focus(); zone.select();
          dire("nouvelle-etat", "Copie impossible ici : sélectionnez le message et copiez-le.", true);
        }
      };
      annuler.onclick = async () => {
        annuler.disabled = true;
        try { await Prof.annulerDemande(x.code); await afficherMesDemandes(); dire("nouvelle-etat", "Demande annulée."); }
        catch (err) { console.error(err); dire("nouvelle-etat", message(err), true); annuler.disabled = false; }
      };
      const actions = creer("div", "demande-actions");
      actions.append(prevenir, annuler);
      li.append(actions);
    });
  }

  $("form-classe").addEventListener("submit", async e => {
    e.preventDefault();
    const bouton = $("bouton-creer");
    const champs = { nom: $("champ-nom-classe").value, ecole: $("champ-ecole").value, nomProf: $("champ-nom-prof").value, matiere: $("champ-matiere").value };
    bouton.disabled = true;
    dire("nouvelle-etat", modeRejoindre ? "Envoi de la demande…" : "Création de la classe…");
    try {
      if (modeRejoindre) {
        const c = await Prof.demander($("champ-code-collegue").value, champs);
        $("champ-code-collegue").value = "";
        if (/^#rejoindre-/i.test(location.hash)) history.replaceState(null, "", location.pathname);
        await afficherMesDemandes();
        dire("nouvelle-etat", "Demande envoyée. Vous verrez la classe « " + c.nom + " » ici dès que " + nomEquipier(c, c.profs[0]) + " l'aura acceptée.");
        return;
      }
      const code = await Prof.creerClasse(champs);
      $("champ-nom-classe").value = "";
      dire("nouvelle-etat", "");
      classes = await Prof.classes();
      partie = "eleves";          // la classe neuve s'ouvre sur ses trois étapes
      const ouvre = ouvrirClasse(code);
      window.scrollTo(0, 0);          // le formulaire était plus bas : la classe neuve se lit depuis le haut
      await ouvre;
    } catch (err) {
      if (!MESSAGES[err.code]) console.error(err);
      dire("nouvelle-etat", message(err), true);
      // La main va à la première case à remplir
      const vide = ["champ-nom-classe", "champ-ecole", "champ-code-collegue", "champ-nom-prof"].find(id => $(id).offsetParent && !$(id).value.trim());
      if (vide && ["champs", "nom-prof", "format"].includes(err.code)) $(vide).focus();
    } finally {
      bouton.disabled = false;
    }
  });

  // ---------- Une classe ----------
  async function ouvrirClasse(code) {
    const tour = ++charge;
    arreterSuivis();          // les séries suivies en direct étaient celles de l'ancienne classe
    courante = classes.find(c => c.code === code) || null;
    if (!courante) return;
    exemple = false;          // la vraie classe revient (Actualiser, autre onglet, « Revenir à ma classe »)
    const affichee = lue === code && ouverture === code;
    const dejaVue = !affichee && garde && garde.par[code] && garde.par[code].eleves ? garde.par[code] : null;
    if (ouverture !== code) { eleves = []; totaux = {}; }
    afficherModes();          // projection : la page reste sans prénom dès le chargement
    montrer("classe");
    montrerPartie(partie);    // en changeant de classe, on reste sur la même partie
    const fiche = (courante.equipe && courante.equipe[moiUid()]) || {};
    if (ouverture !== code) { epreuveVue = fiche.matiere || "U5"; ouverture = code; }
    afficherOnglets();
    afficherQR();
    remplirReglages(fiche);
    if (dejaVue) {               // la dernière lecture tout de suite, avec son heure
      eleves = dejaVue.eleves; totaux = dejaVue.totaux; lue = code;
      refVisite = noterVisite(true);
      dire("eleves-etat", "");
      direHeure(new Date(dejaVue.t));
      dessinerClasse();
      if (dejaVue.series) dessinerSeries(dejaVue.series, true);
      copie = { code, texte: enTexte([eleves, totaux, refVisite, courante.equipe]) };
    }
    bloquerActions(!connecte());
    const actualiser = $("bouton-actualiser");
    if (!connecte()) { actualiser.disabled = true; texteOutil(actualiser, "Actualisation…"); return; }      // la suite vient de charger, à la connexion
    afficherDemandes();
    if (!dejaVue && !affichee) dire("eleves-etat", "Chargement des élèves…");
    actualiser.disabled = true;
    texteOutil(actualiser, "Actualisation…");
    // Les séries de la classe partent en même temps que les élèves et les totaux (affichées ensuite, sous le tableau)
    const devoirsP = Prof.devoirs(code, courante);
    devoirsP.catch(() => {});
    let pareil = false;          // rien de neuf depuis la copie affichée : on ne refait pas le tableau sous les yeux du prof
    try {
      const [e, t] = await lireEleves(code);
      if (tour !== charge) return;
      eleves = e.sort((a, b) => String(a.prenom || "").localeCompare(String(b.prenom || ""), "fr"));
      totaux = t;
      lue = code;
      refVisite = noterVisite();
      pareil = !!copie && copie.code === code && copie.texte === enTexte([eleves, totaux, refVisite, courante.equipe]);
      garderClasse(code, { t: Date.now(), eleves, totaux });
      dire("eleves-etat", "");
      direHeure(new Date());
    } catch (err) {
      // Retiré de la classe par son responsable, ou classe supprimée entre-temps : on recharge la liste des classes
      if (err && err.code === "permission-denied" && tour === charge) { courante = null; if (garde) { delete garde.par[code]; ecrireGarde(); } history.replaceState(null, "", location.pathname); charger(); return; }
      console.error(err);
      eleves = []; totaux = {}; refVisite = null; lue = null;          // pas lue : ne pas la dire vide
      $("eleves-maj").textContent = "";
      dire("eleves-etat", "Impossible de charger les élèves. Vérifiez votre connexion, puis « Actualiser ».", true);
    } finally {
      if (tour === charge) { actualiser.disabled = false; texteOutil(actualiser, "Actualiser"); }
    }
    if (!pareil) {
      const rendre = copie ? retenirMain() : null;
      dessinerClasse();
      if (rendre) rendre();
    }
    copie = null;
    seriesEnCours = afficherSeries(devoirsP);
  }
  let copie = null;              // { code, texte } : la classe gardée qui est à l'écran, pas encore relue en ligne
  function dessinerClasse() {
    majFiche(true);
    afficherEpreuves();
    afficherRatees();
    afficherTableau();
  }
  // L'heure des chiffres affichés : le prof sait s'ils sont frais
  function direHeure(h) { $("eleves-maj").textContent = "À jour à " + h.getHours() + " h " + pad(h.getMinutes()); }
  // Avant la réponse de la connexion, on lit et on change d'onglet ; ce qui écrit en ligne attend (quelques dixièmes de seconde)
  function bloquerActions(oui) { ["partie-reglages", "prof-demandes"].forEach(x => { $(x).inert = oui; }); }
  // Classe vide : « Vérifier maintenant » relit les élèves, et dit s'il n'y a toujours personne
  $("bouton-verifier").addEventListener("click", async () => {
    if (!courante) return;
    const b = $("bouton-verifier");
    b.disabled = true;
    try { await ouvrirClasse(courante.code); } finally { b.disabled = false; }
    if ($("eleves-etat").classList.contains("erreur")) return;
    if (eleves.length) { const t = $("titre-eleves"); t.tabIndex = -1; t.focus({ preventScroll: true }); }
    else { b.focus({ preventScroll: true }); dire("eleves-etat", "Toujours personne pour l'instant."); }
  });
  $("bouton-actualiser").addEventListener("click", async () => {
    if (!courante) return;
    await ouvrirClasse(courante.code);
    mettreAuPoint();
    if (!$("eleves-etat").classList.contains("erreur")) dire("eleves-etat", "Chiffres actualisés.");
  });
  // Une page pour l'école : le tableau de l'épreuve affichée, la synthèse et les questions ratées (styles d'impression de prof.html)
  $("bouton-imprimer").addEventListener("click", () => window.print());
  // Le QR code en grand en un geste, depuis l'en-tête, quelle que soit la partie ouverte
  $("bouton-qr-rapide").addEventListener("click", () => $("bouton-grand").click());

  // ---------- QR code ----------
  const lienClasse = code => new URL("classe.html#" + code, location.href).href;
  function afficherQR() {
    const code = courante.code, lien = lienClasse(code);
    const carte = $("qr-carte");
    carte.innerHTML = "";
    carte.appendChild(QR.svg(lien, { label: "QR code de la classe " + courante.nom }));
    $("qr-code").textContent = code;
    $("qr-adresse").textContent = new URL("classe.html", location.href).href.replace(/^https?:\/\//, "");
    const image = $("bouton-image");
    image.href = QR.png(lien, 900);
    image.download = "qr-code-" + nomFichier(courante.nom) + ".png";
    dire("qr-etat", "");
  }
  $("bouton-copier-lien").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(lienClasse(courante.code)); dire("qr-etat", "Lien copié. Collez-le dans le groupe de la classe."); }
    catch (e) { dire("qr-etat", "Copie impossible ici. Le lien : " + lienClasse(courante.code), true); }
  });
  $("bouton-grand").addEventListener("click", () => {
    const f = $("fenetre-qr");
    $("qr-grand-titre").textContent = courante.nom;
    const zone = $("qr-grand-image");
    zone.innerHTML = "";
    zone.appendChild(QR.svg(lienClasse(courante.code), { label: "QR code de la classe " + courante.nom }));
    $("qr-grand-code").textContent = courante.code;
    $("qr-grand-lien").textContent = lienClasse(courante.code).replace(/^https?:\/\//, "");
    f.showModal();
  });

  // Le lien d'une épreuve du QCM, à donner aux élèves
  const lienEpreuve = code => new URL("qcm.html#" + code, location.href).href;
  $("epreuve-vide-copier").addEventListener("click", async () => {
    const lien = lienEpreuve(epreuveVue);
    try { await navigator.clipboard.writeText(lien); dire("eleves-etat", "Lien copié. Collez-le dans le groupe de la classe."); }
    catch (e) { dire("eleves-etat", "Copie impossible ici. Le lien : " + lien, true); }
  });

  // ---------- Choix de l'épreuve affichée ----------
  function afficherEpreuves() {
    const zone = $("prof-epreuves");
    zone.innerHTML = "";
    const fiche = (courante.equipe && courante.equipe[moiUid()]) || {};
    const ordre = fiche.matiere ? [fiche.matiere].concat(ORDRE.filter(c => c !== fiche.matiere)) : ORDRE;
    ordre.forEach(code => {
      // Épreuve que personne n'a encore travaillée (ni question ni examen blanc) : pastille plus discrète, dite au lecteur d'écran
      const vide = epreuveSansDonnees(code);
      const b = creer("button", "prof-epreuve" + (vide ? " sans-donnees" : ""), nomCourt(code));
      b.type = "button";
      b.dataset.epreuve = code;
      b.setAttribute("aria-pressed", String(code === epreuveVue));
      b.title = epreuve(code).nom + (vide ? " : personne n'a encore travaillé cette épreuve" : "");
      if (vide) b.appendChild(creer("span", "visuellement-cache", " (pas encore travaillée)"));
      b.onclick = () => {
        epreuveVue = code; afficherEpreuves(); afficherRatees(); afficherTableau(); mettreAuPoint();
        const choisi = $("prof-epreuves").querySelector('[data-epreuve="' + code + '"]');
        if (choisi) choisi.focus();
        dire("eleves-etat", "Épreuve affichée : " + epreuve(code).nom + ".");
      };
      zone.appendChild(b);
    });
    $("prof-eleves").dataset.epreuve = epreuveVue;
    $("prof-ratees").dataset.epreuve = epreuveVue;
  }

  // Chiffres d'un élève dans une épreuve (partagés par le tableau, la liste du téléphone et le fichier tableur)
  const reussiteDe = (el, code) => paire(el.reussite && el.reussite[code]);
  const themeDe = (el, code, nom) => paire(((el.themes && el.themes[code]) || {})[nom]);
  const noteDe = (el, code) => { const n = el.notes && el.notes[code + "/examen"]; return Number.isFinite(Number(n)) ? Math.max(0, Math.min(100, Number(n))) : null; };
  // Cas pratiques (5 déc. 2026, choix de David) : le meilleur score de l'élève à chaque cas de l'épreuve, en %, envoyé
  // dans le champ « cas » de son résumé ({ "U5/CAS-U5-01": 72 }, calculerResumeClasse). Le score seulement, jamais ses réponses.
  const casEpreuve = code => (typeof CAS !== "undefined" ? CAS.filter(c => c.epreuve === code) : []);
  const scoreCas = (el, code, id) => { const v = el.cas && el.cas[code + "/" + id]; return v !== undefined && v !== null && Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Math.round(Number(v)))) : null; };
  // Les cas faits par l'élève dans l'épreuve : { faits: [{ c, score }], moyenne } (moyenne null : aucun cas)
  function casDe(el, code) {
    const faits = casEpreuve(code).map(c => ({ c, score: scoreCas(el, code, c.id) })).filter(x => x.score !== null);
    return { faits, moyenne: faits.length ? faits.reduce((t, x) => t + x.score, 0) / faits.length : null };
  }
  // Un cas pour la classe : combien d'élèves l'ont fait et leur score moyen
  function statCas(code, c) {
    const scores = eleves.map(el => scoreCas(el, code, c.id)).filter(v => v !== null);
    return { n: scores.length, moyenne: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null };
  }
  const niveauPour = p => (p === null ? "vide" : p >= 80 ? "acquis" : p >= 50 ? "en-cours" : "a-reprendre");
  // Personne dans la classe n'a fait de question, d'examen blanc ni de cas pratique dans cette épreuve
  const epreuveSansDonnees = code => eleves.length > 0 && !eleves.some(el => reussiteDe(el, code)[1] > 0 ||
    Object.keys(el.notes || {}).some(k => k.startsWith(code + "/")) || casDe(el, code).faits.length > 0);
  const nomFichier = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
  // Toute la classe : totaux mis en commun, moyenne des notes
  function sommeClasse(code, themes) {
    const somme = { jours: 0, r: 0, f: 0, themes: {}, notes: [], cas: [] };
    eleves.forEach(el => {
      const p = reussiteDe(el, code);
      somme.jours += joursEleve(el).nombre; somme.r += p[0]; somme.f += p[1];
      themes.forEach(t => { const q = themeDe(el, code, t.nom); const s = somme.themes[t.nom] || (somme.themes[t.nom] = [0, 0]); s[0] += q[0]; s[1] += q[1]; });
      const n = noteDe(el, code);
      if (n !== null) somme.notes.push(n);
      const c = casDe(el, code);
      if (c.moyenne !== null) somme.cas.push(c);
    });
    return somme;
  }
  const joursMoyens = s => ecrireNombre(Math.round(s.jours / eleves.length * 10) / 10, s.jours % eleves.length ? 1 : 0);
  const noteMoyenne = s => (s.notes.length ? s.notes.reduce((a, b) => a + b, 0) / s.notes.length : null);
  // Cas pratiques de la classe : la moyenne des moyennes des élèves qui en ont fait (chaque élève compte autant)
  const casMoyenne = s => (s.cas.length ? s.cas.reduce((a, c) => a + c.moyenne, 0) / s.cas.length : null);
  // La case « Cas pratiques » : le score moyen en couleur, le nombre de cas (ou d'élèves) dessous
  function caseCas(moyenne, sous, titre) {
    const td = creer("td", "col-cas" + (moyenne === null ? "" : " case-niveau " + niveauPour(Math.round(moyenne))));
    if (moyenne === null) { td.textContent = "·"; td.title = titre + " : pas encore fait"; td.appendChild(creer("span", "visuellement-cache", " (pas encore fait)")); return td; }
    td.append(creer("span", "cas-score", Math.round(moyenne) + " %"), creer("span", "cas-nombre", sous));
    td.title = titre + " : score moyen " + Math.round(moyenne) + " %, " + sous;
    return td;
  }

  // ---------- Le tableau de la classe : une ligne par élève, une colonne par thème ----------
  function cellule(r, f, titre, balise) {
    const td = creer(balise || "td", "case-niveau " + niveau(r, f) + (f && f < 3 ? " peu" : ""));
    td.textContent = f ? pourcent(r, f) + " %" : "·";
    // Le détail, lu par les lecteurs d'écran et montré au survol : « 22 réussies sur 31 »
    const detail = f ? r + " réussie" + (r > 1 ? "s" : "") + " sur " + f + (f < 3 ? ", peu de questions faites" : "") : "pas encore fait";
    td.appendChild(creer("span", "visuellement-cache", " (" + detail + ")"));
    td.title = titre + " : " + detail;
    return td;
  }
  // Les colonnes du tableau : la valeur qui sert à trier les élèves, la case d'un élève (td) et celle de la ligne
  // « Toute la classe » (tdClasse). « premier » : sens du premier clic, qui met d'abord les élèves qui ont le plus
  // besoin d'aide (réussite la plus basse, révision la plus ancienne…). valeur null = pas encore fait : toujours en bas.
  // Ordre : la réussite juste après le prénom, puis les thèmes (visibles sans défiler sur téléphone), puis le travail fourni.
  function colonnesTableau(code, e, themes) {
    const reussite = el => reussiteDe(el, code);
    const duTheme = (el, t) => themeDe(el, code, t.nom);
    const taux = q => (q[1] ? q[0] / q[1] : null);
    const chiffre = (texte, classe, titre) => { const td = creer("td", "col-chiffre" + (classe ? " " + classe : ""), texte); if (titre) td.title = titre; return td; };
    const note = el => noteDe(el, code);
    return [
      { cle: "eleve", titre: "Élève", classe: "col-eleve", premier: 1, valeur: el => String(el.prenom || "") },
      { cle: "reussite", titre: "Réussite", aide: "Réussite en " + e.nom, premier: 1, valeur: el => taux(reussite(el)),
        td: el => { const p = reussite(el); return cellule(p[0], p[1], "Réussite en " + e.nom); },
        tdClasse: s => cellule(s.r, s.f, "Réussite de la classe en " + e.nom) }
    ].concat(themes.map(t => ({ cle: "theme:" + t.nom, titre: t.nom, classe: "col-theme", premier: 1,
      aide: t.nom + " (" + pluriel(t.total, "question") + " sur le site)",
      valeur: el => taux(duTheme(el, t)),
      td: el => { const q = duTheme(el, t); return cellule(q[0], q[1], t.nom); },
      tdClasse: s => { const q = s.themes[t.nom] || [0, 0]; return cellule(q[0], q[1], t.nom + ", toute la classe"); } })),
    [
      { cle: "questions", titre: "Questions", classe: "col-chiffre debut-groupe", aide: "Questions faites en " + e.nom, premier: 1, valeur: el => reussite(el)[1],
        td: el => chiffre(String(reussite(el)[1]), "debut-groupe"), tdClasse: s => chiffre(String(s.f), "debut-groupe") },
      { cle: "jours", titre: "Jours de révision", aide: "Jours de révision sur les 4 dernières semaines, toutes épreuves", premier: 1, valeur: el => joursEleve(el).nombre,
        td: el => chiffre(String(joursEleve(el).nombre)),
        tdClasse: s => chiffre(joursMoyens(s), "", "Jours de révision par élève, en moyenne, sur 4 semaines, toutes épreuves") },
      { cle: "dernier", titre: "Dernière révision", premier: -1, valeur: el => { const d = joursEleve(el).dernier; return d ? joursDepuis(d) : 1e6; },
        td: el => { const j = joursEleve(el); return chiffre(texteDernier(j.dernier, entier(el.questions)), "col-dernier" + (!j.dernier || joursDepuis(j.dernier) > 7 ? " en-retard" : "")); },
        tdClasse: () => chiffre("") },
      { cle: "examen", titre: "Examen blanc", aide: "Meilleure note à l'examen blanc de " + e.nom, premier: 1, valeur: note,
        td: el => chiffre(note(el) === null ? "·" : noteSur20(note(el))),
        tdClasse: s => { const m = noteMoyenne(s);
          return chiffre(m === null ? "·" : noteSur20(m), "", m === null ? "Aucun examen blanc rendu" : "Moyenne des meilleures notes de " + pluriel(s.notes.length, "élève")); } }
    ], casEpreuve(code).length ? [
      { cle: "cas", titre: "Cas pratiques", aide: "Cas pratiques faits en " + e.nom + " et score moyen (meilleur score de chaque cas)", premier: 1,
        valeur: el => casDe(el, code).moyenne,
        td: el => { const c = casDe(el, code); return caseCas(c.moyenne, pluriel(c.faits.length, "cas", "cas"), "Cas pratiques"); },
        tdClasse: s => caseCas(casMoyenne(s), pluriel(s.cas.length, "élève"), "Cas pratiques, toute la classe") }
    ] : []);
  }
  const parPrenom = (a, b) => String(a.prenom || "").localeCompare(String(b.prenom || ""), "fr");
  // Pseudo qui redit le prénom (« Inès » pour « Inès K. ») : pas répété sous le prénom dans le tableau (il reste dans la fiche)
  const simple = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const pseudoRedit = (prenom, pseudo) => { const p = simple(prenom), s = simple(pseudo); return !!s && (p === s || p.replace(/ [a-z]$/, "") === s); };
  function trierEleves(liste, col, sens) {
    return liste.slice().sort((a, b) => {
      const va = col.valeur(a), vb = col.valeur(b);
      if (va === null || vb === null) return (va === null) - (vb === null) || parPrenom(a, b);
      const d = typeof va === "string" ? va.localeCompare(vb, "fr") : va === vb ? 0 : va < vb ? -1 : 1;
      return d * sens || parPrenom(a, b);
    });
  }

  // La lecture en 1 minute, au-dessus du tableau : le thème le plus faible de la classe (au moins 3 questions faites,
  // comme les cases colorées) et les élèves sous 50 % dans l'épreuve affichée (au moins 3 questions faites)
  const listeNoms = noms => (noms.length <= 4 ? noms.slice(0, -1).join(", ") + (noms.length > 1 ? " et " : "") + noms[noms.length - 1]
    : noms.slice(0, 3).join(", ") + " et " + (noms.length - 3) + " autres");
  function afficherSynthese(code, themes, somme) {
    const p = $("prof-synthese");
    p.innerHTML = "";
    const faits = themes.map(t => ({ nom: t.nom, s: somme.themes[t.nom] || [0, 0] })).filter(x => x.s[1] >= 3);
    p.hidden = !faits.length;
    if (!faits.length) return;
    const faible = faits.sort((a, b) => pourcent(a.s[0], a.s[1]) - pourcent(b.s[0], b.s[1]) || b.s[1] - a.s[1])[0];
    const taux = pourcent(faible.s[0], faible.s[1]);
    // Deux cases (espace prof en clair, 4 déc. 2026), teintées par le niveau dont elles parlent : le thème le plus
    // faible, puis les élèves sous 50 %. Mêmes phrases qu'avant ; chaque case porte ses liens.
    const case1 = creer("div", "synthese-case " + (taux >= 80 ? "acquis" : taux >= 50 ? "en-cours" : "a-reprendre"));
    const phrase1 = creer("p", "synthese-phrase");
    if (taux >= 80) phrase1.textContent = "Tous les thèmes travaillés sont à 80\u00a0% ou plus.";
    else {
      // « pour la classe » seulement si tous les élèves ont travaillé ce thème
      const ont = eleves.filter(el => paire(((el.themes && el.themes[code]) || {})[faible.nom])[1] > 0).length;
      const qui = ont >= eleves.length ? "pour la classe" : ont === 1 ? "pour le seul élève qui l'a travaillé" : "pour les " + ont + " élèves qui l'ont travaillé";
      phrase1.append("Thème le plus faible\u00a0: ", creer("b", "", faible.nom), ", ", creer("b", "", taux + "\u00a0%"), " de réussite " + qui + ".");
    }
    const sous = eleves.filter(el => { const r = paire(el.reussite && el.reussite[code]); return r[1] >= 3 && pourcent(r[0], r[1]) < 50; })
      .sort(parPrenom).map(el => el.prenom || "Sans prénom");
    const case2 = creer("div", "synthese-case noms " + (sous.length ? "a-reprendre" : "acquis"));
    const phrase2 = creer("p", "synthese-phrase");
    const noms = listeNoms(sous);
    if (sous.length) phrase2.append("Sous 50\u00a0% en " + nomCourt(code) + "\u00a0: ", creer("b", "", noms), noms.endsWith(".") ? "" : ".");   // « Inès K. » finit déjà par un point
    else phrase2.textContent = "Personne n'est sous 50\u00a0% en " + nomCourt(code) + ".";
    // Projection au tableau : jamais de prénom, donc pas la phrase des élèves sous 50 % (ni le bouton qui les isole)
    case1.append(phrase1);
    case2.append(phrase2);
    p.append(case1);
    if (!projection) p.append(case2);
    // Et maintenant : de quoi préparer le prochain cours (le thème et les plus ratées dans la première case,
    // « Seulement ces élèves » dans la seconde)
    const liens = creer("p", "synthese-liens"), liens2 = creer("p", "synthese-liens");
    if (taux < 80) {
      const lien = creer("a", "prof-synthese-lien", "Questions de ce thème");
      lien.href = "qcm.html#" + code + "/" + encodeURIComponent(faible.nom);
      lien.target = "_blank"; lien.rel = "noopener";
      liens.append(lien);
    }
    if (!$("prof-ratees").hidden && $("liste-ratees").children.length) {
      const vers = creer("a", "prof-synthese-lien", "Les plus ratées");
      vers.href = "#prof-ratees";
      // On descend jusqu'à la liste sans changer l'adresse (elle garde le code de la classe)
      // La main suit : au clavier, la tabulation suivante part de la liste, pas de la synthèse
      vers.onclick = ev => {
        ev.preventDefault();
        montrerPartie("ratees");          // projection : la liste est déjà sous les thèmes, on y descend
        const t = $("titre-ratees");
        t.tabIndex = -1;
        t.focus({ preventScroll: true });
        (projection ? t : $("prof-parties")).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      };
      liens.append(vers);
    }
    // Ne montrer que les élèves sous 50 % (et revenir à toute la classe)
    if (!projection && (sous.length && sous.length < eleves.length || seulsFaibles)) {
      const filtre = creer("button", "prof-synthese-lien prof-filtre", seulsFaibles ? "Toute la classe" : (sous.length > 1 ? "Seulement ces élèves" : "Seulement cet élève"));
      filtre.type = "button";
      filtre.setAttribute("aria-pressed", String(seulsFaibles));
      filtre.onclick = () => {
        seulsFaibles = !seulsFaibles;
        afficherTableau();
        const b = $("prof-synthese").querySelector(".prof-filtre");
        if (b) b.focus();
        dire("eleves-etat", seulsFaibles ? "Le tableau montre seulement les élèves sous 50 %." : "Le tableau montre toute la classe.");
      };
      liens2.append(filtre);
    }
    if (liens.children.length) case1.append(liens);
    if (liens2.children.length) case2.append(liens2);
  }

  function afficherTableau() {
    const table = $("tableau-classe");
    table.innerHTML = "";
    // Projection : le nom de la classe à la place de « Vos élèves (n) » ; exemple : des élèves fictifs, dit dans le titre
    $("titre-eleves").textContent = projection && courante ? courante.nom
      : exemple ? "Élèves fictifs (" + eleves.length + ")"
      : eleves.length ? "Vos élèves (" + eleves.length + ")" : "Vos élèves";
    // Classe lue et encore vide : les trois étapes à la place du tableau, avec le QR code dans la première
    const neuve = !exemple && !eleves.length && !!courante && lue === courante.code;
    $("prof-etapes").hidden = !neuve;
    $("prof-eleves").hidden = neuve;
    $("prof-qr").hidden = neuve;
    $(neuve ? "place-qr-etape" : "place-qr-reglages").append($("qr-corps"));
    nombreOnglet("eleves", eleves.length);
    $("prof-epreuves").hidden = !eleves.length;      // classe encore vide : pas d'épreuve à choisir
    afficherModes();
    const code = epreuveVue, themes = themesDe(code), e = epreuve(code);
    afficherDepuis(code, themes);
    $("projection-themes").hidden = true;
    // Personne n'a fait de question ni d'examen blanc dans cette épreuve : une phrase et le lien à donner aux élèves
    const vide = epreuveSansDonnees(code);
    $("epreuve-vide").hidden = !vide;
    if (vide) {
      $("epreuve-vide-texte").textContent = "Personne dans la classe n'a encore fait de question en " + e.nom + " (" + code + "). Pour y envoyer vos élèves, donnez-leur ce lien :";
      const lien = $("epreuve-vide-lien");
      lien.href = "qcm.html#" + code;
      lien.textContent = lienEpreuve(code).replace(/^https?:\/\//, "");
    }
    $("prof-tableau").hidden = !eleves.length || vide;      // la case blanche du tableau, vide sinon
    $("tableau-cadre").hidden = !eleves.length || vide;
    $("prof-legende").hidden = !eleves.length || vide;
    $("prof-aide-tableau").hidden = !eleves.length || vide;
    $("liste-classe").hidden = !eleves.length || vide;
    $("prof-export").hidden = !eleves.length || vide;
    afficherCas();
    if (!eleves.length || vide) { $("prof-synthese").hidden = true; return; }
    const colonnes = colonnesTableau(code, e, themes);
    if (!colonnes.some(c => c.cle === tri.cle)) tri = { cle: "reussite", sens: 1 };      // thème d'une autre épreuve
    const faibleEl = el => { const r = paire(el.reussite && el.reussite[code]); return r[1] >= 3 && pourcent(r[0], r[1]) < 50; };
    if (seulsFaibles && !eleves.some(faibleEl)) seulsFaibles = false;      // autre épreuve sans élève sous 50 %
    // L'ordre des élèves, écrit en clair sous le tableau
    const colTri = colonnes.find(c => c.cle === tri.cle), monte = tri.sens === 1;
    const parQuoi = { eleve: "par ordre alphabétique" + (monte ? "" : " inverse"),
      dernier: "par dernière révision, " + (monte ? "la plus récente" : "la plus ancienne") + " d'abord",
      jours: "par jours de révision, " + (monte ? "du plus petit au plus grand nombre" : "du plus grand au plus petit nombre"),
      questions: "par questions faites, " + (monte ? "du plus petit au plus grand nombre" : "du plus grand au plus petit nombre"),
      examen: "par note d'examen blanc, " + (monte ? "de la plus basse à la plus haute" : "de la plus haute à la plus basse"),
      cas: "par score moyen aux cas pratiques, " + (monte ? "du plus bas au plus haut" : "du plus haut au plus bas"),
      reussite: "par réussite, " + (monte ? "du plus faible au plus fort" : "du plus fort au plus faible") }[tri.cle]
      || "par réussite en «\u00a0" + colTri.titre + "\u00a0», " + (monte ? "du plus faible au plus fort" : "du plus fort au plus faible");
    $("prof-tri-etat").textContent = (seulsFaibles ? "Seulement les élèves sous 50\u00a0%, classés " : "Élèves classés ") + parQuoi + ".";
    const caption = creer("caption", "visuellement-cache", "Progression de la classe en " + e.nom + ", par thème");
    table.appendChild(caption);
    table.classList.toggle("dense", themes.length >= 9);      // beaucoup de thèmes : cases plus étroites (style.css)
    const thead = creer("thead"), tr = creer("tr");
    // Chaque titre de colonne est un bouton qui trie les élèves (la ligne « Toute la classe » reste en tête)
    colonnes.forEach(c => {
      const th = creer("th", c.classe || "col-chiffre");
      th.scope = "col";
      if (tri.cle === c.cle) th.setAttribute("aria-sort", tri.sens === 1 ? "ascending" : "descending");
      const b = creer("button", "tri");
      b.type = "button";
      b.dataset.tri = c.cle;
      b.appendChild(creer("span", "", c.titre));
      b.title = (c.aide ? c.aide + ". " : "") + "Trier les élèves par cette colonne";
      b.onclick = () => {
        tri = tri.cle === c.cle ? { cle: c.cle, sens: -tri.sens } : { cle: c.cle, sens: c.premier };
        afficherTableau();
        const meme = [...$("tableau-classe").querySelectorAll("button.tri")].find(x => x.dataset.tri === c.cle);
        if (meme) meme.focus();
        dire("eleves-etat", "Élèves triés par " + c.titre + ".");
      };
      th.appendChild(b);
      tr.appendChild(th);
    });
    thead.appendChild(tr);
    table.appendChild(thead);

    // Toute la classe d'abord, dans son propre corps de tableau : la ligne est détachée de celles des élèves (style.css)
    const tbodyClasse = creer("tbody", "corps-classe"), tbody = creer("tbody");
    const somme = sommeClasse(code, themes);
    const ligneClasse = creer("tr", "ligne-classe");
    const thClasse = creer("th", "col-eleve", "Toute la classe");
    thClasse.scope = "row";
    ligneClasse.appendChild(thClasse);
    colonnes.slice(1).forEach(c => ligneClasse.appendChild(c.tdClasse(somme)));
    tbodyClasse.appendChild(ligneClasse);
    table.appendChild(tbodyClasse);
    afficherSynthese(code, themes, somme);
    afficherProjection(themes, somme);

    const montres = trierEleves(seulsFaibles ? eleves.filter(faibleEl) : eleves, colTri, tri.sens);
    montres.forEach(el => {
      const ligne = creer("tr", "ligne-eleve");
      const th = creer("th", "col-eleve");
      th.scope = "row";
      const b = creer("button", "lien-eleve");
      b.type = "button";
      b.appendChild(creer("span", "eleve-nom", el.prenom || "Sans prénom"));
      if (el.pseudo && !pseudoRedit(el.prenom, el.pseudo)) b.appendChild(creer("span", "eleve-pseudo", el.pseudo));
      b.setAttribute("aria-haspopup", "dialog");          // le nom lu reste le prénom affiché, qui sert aussi d'en-tête à la ligne
      b.onclick = () => ouvrirEleve(el);
      th.appendChild(b);
      ligne.appendChild(th);
      colonnes.slice(1).forEach(c => ligne.appendChild(c.td(el)));
      // Toucher n'importe quelle case de la ligne ouvre aussi la fiche (au clavier : le bouton du prénom)
      ligne.addEventListener("click", ev => { if (!ev.target.closest("button")) ouvrirEleve(el); });
      tbody.appendChild(ligne);
    });
    table.appendChild(tbody);
    afficherListe(code, e, themes, somme, montres, parQuoi);
    mesurerTitres();
    indiceDefilement();
  }

  // ---------- Sur téléphone : la classe en liste (style.css cache le tableau, trop large, sous 720 px) ----------
  // Même ordre, même filtre et mêmes couleurs que le tableau ; pour chaque élève, sa réussite et son thème le plus faible.
  const CHOIX_TRI = [
    ["reussite:1", "Plus faibles d'abord"],
    ["reussite:-1", "Plus forts d'abord"],
    ["dernier:-1", "Révision la plus ancienne"],
    ["jours:1", "Moins de jours de révision"],
    ["examen:1", "Examen blanc le plus bas"],
    ["cas:1", "Cas pratiques les plus bas"],
    ["eleve:1", "Prénom, de A à Z"]
  ];
  function afficherListe(code, e, themes, somme, montres, parQuoi) {
    const select = $("tri-liste"), actuel = tri.cle + ":" + tri.sens;
    select.innerHTML = "";
    const choix = CHOIX_TRI.slice();
    // Ordre choisi dans le tableau (un thème…) : il garde sa place dans la liste
    if (!choix.some(c => c[0] === actuel)) choix.unshift([actuel, parQuoi.replace(/^par /, "").replace(/^./, l => l.toUpperCase())]);
    choix.forEach(([valeur, texte]) => { const o = creer("option", "", texte); o.value = valeur; select.appendChild(o); });
    select.value = actuel;

    const ul = $("liste-eleves");
    ul.innerHTML = "";
    const ligne = (classe, texte) => creer("span", "carte-ligne" + (classe ? " " + classe : ""), texte);
    // Toute la classe à la fin de la liste : sur un téléphone, les élèves passent d'abord (la synthèse résume déjà la classe)
    const li = creer("li", "carte-classe");
    const tete = creer("span", "carte-tete");
    tete.append(creer("span", "carte-nom", "Toute la classe"), cellule(somme.r, somme.f, "Réussite de la classe en " + e.nom, "span"));
    const m = noteMoyenne(somme);
    const mc = casMoyenne(somme);
    li.append(tete, ligne("", pluriel(somme.f, "question faite", "questions faites") + " · " + joursMoyens(somme) + " jours de révision par élève" +
      (m === null ? "" : " · moyenne d'examen blanc " + noteSur20(m)) +
      (mc === null ? "" : " · cas pratiques " + Math.round(mc) + " % (" + pluriel(somme.cas.length, "élève") + ")")));

    montres.forEach(el => {
      const item = creer("li");
      const b = creer("button", "carte-eleve");
      b.type = "button";
      const p = reussiteDe(el, code), j = joursEleve(el), note = noteDe(el, code);
      const haut = creer("span", "carte-tete");
      const nom = creer("span", "carte-nom");
      nom.appendChild(creer("span", "eleve-nom", el.prenom || "Sans prénom"));
      if (el.pseudo && !pseudoRedit(el.prenom, el.pseudo)) nom.appendChild(creer("span", "eleve-pseudo", " " + el.pseudo));
      haut.append(nom, cellule(p[0], p[1], "Réussite en " + e.nom, "span"));
      b.appendChild(haut);
      // Le thème le plus faible (au moins 3 questions faites, comme les cases colorées)
      const faits = themes.map(t => ({ nom: t.nom, q: themeDe(el, code, t.nom) })).filter(x => x.q[1] >= 3)
        .sort((a, c) => pourcent(a.q[0], a.q[1]) - pourcent(c.q[0], c.q[1]) || c.q[1] - a.q[1]);
      const faible = ligne("carte-faible");
      if (!p[1]) faible.textContent = "Pas encore de question en " + nomCourt(code) + ".";
      else if (!faits.length) faible.textContent = "Moins de 3 questions faites dans chaque thème.";
      else if (pourcent(faits[0].q[0], faits[0].q[1]) >= 80) faible.textContent = "Tous ses thèmes travaillés à 80 % ou plus.";
      else {
        const t = faits[0], n = niveau(t.q[0], t.q[1]);
        faible.append("Plus faible : ", creer("b", "", t.nom), ", ", creer("span", "carte-taux-theme " + n, pourcent(t.q[0], t.q[1]) + " %"));
      }
      b.appendChild(faible);
      const travail = ligne("carte-travail");
      const retard = !j.dernier || joursDepuis(j.dernier) > 7;
      travail.append(pluriel(p[1], "question") + " · ", creer("span", retard ? "en-retard" : "", "dernière révision " + texteDernier(j.dernier, entier(el.questions))));
      if (note !== null) travail.append(" · examen blanc " + noteSur20(note));
      const cas = casDe(el, code);
      if (cas.moyenne !== null) travail.append(" · " + pluriel(cas.faits.length, "cas pratique", "cas pratiques") + " ",
        creer("span", "carte-taux-theme " + niveauPour(Math.round(cas.moyenne)), Math.round(cas.moyenne) + " %"));
      b.appendChild(travail);
      b.onclick = () => ouvrirEleve(el);
      item.appendChild(b);
      ul.appendChild(item);
    });
    ul.appendChild(li);
  }
  $("tri-liste").addEventListener("change", () => {
    const [cle, sens] = $("tri-liste").value.split(":");
    tri = { cle, sens: Number(sens) === -1 ? -1 : 1 };
    afficherTableau();
    $("tri-liste").focus();
    dire("eleves-etat", "Ordre : " + $("tri-liste").selectedOptions[0].textContent + ".");
  });

  // ---------- Le tableau en fichier, pour le tableur (Excel, LibreOffice, Numbers) ----------
  // Point-virgule entre les colonnes et virgule décimale : le fichier s'ouvre en colonnes dans un tableur réglé en français.
  // Toute la classe dans l'ordre choisi, les mêmes chiffres que le tableau : jamais le détail des réponses.
  function telechargerTableau() {
    if (!courante || !eleves.length) return;
    const code = epreuveVue, e = epreuve(code), themes = themesDe(code);
    // Un prénom tapé par un élève qui commence par = + - @ serait lu comme une formule : on le neutralise
    const texte = v => { const s = String(v); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
    const champ = v => { const s = v === null || v === undefined ? "" : String(v); return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const decimal = n => String(n).replace(".", ",");
    const taux = q => (q[1] ? pourcent(q[0], q[1]) : "");
    const sur20 = n => (n === null ? "" : decimal(Math.round(n / 5 * 10) / 10));
    const dateFr = cle => (cle ? cle.split("-").reverse().join("/") : "");
    // Les cas pratiques : le nombre fait et le score moyen, puis une colonne par cas fait dans la classe (meilleur score)
    const avecCas = casEpreuve(code).length > 0;
    const casFaits = casEpreuve(code).filter(c => eleves.some(el => scoreCas(el, code, c.id) !== null));
    const arrondi = v => (v === null ? "" : Math.round(v));
    const lignes = [["Élève", "Réussite (%)", "Questions réussies", "Questions faites"]
      .concat(themes.map(t => t.nom + " (%)"), ["Jours de révision (4 dernières semaines)", "Dernière révision", "Examen blanc (sur 20)"],
        avecCas ? ["Cas pratiques faits", "Cas pratiques, score moyen (%)"] : [], casFaits.map(c => "Cas : " + c.titre + " (%)"))];
    const s = sommeClasse(code, themes);
    lignes.push(["Toute la classe", taux([s.r, s.f]), s.r, s.f].concat(themes.map(t => taux(s.themes[t.nom] || [0, 0])),
      [decimal(Math.round(s.jours / eleves.length * 10) / 10), "", sur20(noteMoyenne(s))],
      avecCas ? ["", arrondi(casMoyenne(s))] : [], casFaits.map(c => arrondi(statCas(code, c).moyenne))));
    const colonnes = colonnesTableau(code, e, themes);
    trierEleves(eleves, colonnes.find(c => c.cle === tri.cle) || colonnes[1], tri.sens).forEach(el => {
      const p = reussiteDe(el, code), j = joursEleve(el);
      lignes.push([texte(el.prenom || "Sans prénom"), taux(p), p[0], p[1]].concat(themes.map(t => taux(themeDe(el, code, t.nom))),
        [j.nombre, dateFr(j.dernier), sur20(noteDe(el, code))],
        avecCas ? [casDe(el, code).faits.length, arrondi(casDe(el, code).moyenne)] : [], casFaits.map(c => arrondi(scoreCas(el, code, c.id)))));
    });
    const contenu = "﻿" + lignes.map(l => l.map(champ).join(";")).join("\r\n") + "\r\n";
    const nom = "classe-" + (nomFichier(courante.nom) || courante.code.toLowerCase()) + "-" + code.toLowerCase() + "-" + cleJour(new Date()) + ".csv";
    const url = URL.createObjectURL(new Blob([contenu], { type: "text/csv;charset=utf-8" }));
    const lien = creer("a");
    lien.href = url; lien.download = nom;
    document.body.appendChild(lien); lien.click(); lien.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    dire("eleves-etat", "Tableau téléchargé : " + nom + ". Il s'ouvre avec Excel, LibreOffice ou Numbers.");
  }
  $("bouton-tableur").addEventListener("click", telechargerTableau);
  // Les titres de thème sont inclinés : la ligne des titres prend la hauteur du plus long (Vision : « Masquage et
  // phories » ; Éco-gestion : « Réglementation de l'opticien »). Rien à mesurer tant que le tableau est caché (téléphone).
  function mesurerTitres() {
    const table = $("tableau-classe"), titres = [...table.querySelectorAll("th.col-theme .tri")];
    if (!titres.length || !table.offsetParent) return;
    const haut = Math.max(...titres.map(b => b.getBoundingClientRect().height));
    if (haut > 0) table.style.setProperty("--haut-titres", Math.ceil(haut + 14) + "px");
  }
  // Les chiffres viennent de changer (autre épreuve, « Actualiser ») : ils se mettent au point, comme partout sur le site
  function mettreAuPoint() {
    [$("tableau-classe"), $("liste-eleves"), $("prof-synthese")].forEach(el => {
      el.classList.remove("net");
      void el.offsetWidth;
      el.classList.add("net");
    });
  }
  // « Faites glisser le tableau » seulement quand il est plus large que son cadre (téléphone, ou 8 thèmes et plus)
  function indiceDefilement() {
    const cadre = $("tableau-cadre");
    const deborde = !cadre.hidden && cadre.scrollWidth > cadre.clientWidth + 1;
    $("prof-aide-tableau").classList.toggle("deborde", deborde);
    // Le cadre ne s'arrête à la tabulation, et ne dit « il défile de côté », que s'il défile vraiment
    if (deborde) {
      cadre.tabIndex = 0;
      cadre.setAttribute("role", "region");
      cadre.setAttribute("aria-label", "Tableau de la classe, il défile de côté");
    } else {
      ["tabindex", "role", "aria-label"].forEach(a => cadre.removeAttribute(a));
    }
  }
  window.addEventListener("resize", () => { mesurerTitres(); indiceDefilement(); });

  // ---------- Les questions les plus ratées (totaux sans nom) ----------
  // Au moins 3 élèves ont fait la question, et au moins 2 l'ont ratée : jamais une erreur qui désigne un seul élève
  const MINIMUM = 3, RATEE_PAR = 2, NOMBRE_RATEES = 10;
  function afficherRatees() {
    const liste = $("liste-ratees"), code = epreuveVue;
    liste.innerHTML = "";
    const t = totaux[code] || {}, n = t.n || {}, f = t.f || {};
    const ratees = Object.keys(f).map(id => ({ id, n: entier(n[id]), f: entier(f[id]) }))
      .filter(x => x.f >= RATEE_PAR && x.n >= MINIMUM && x.f <= x.n)
      .map(x => Object.assign(x, { q: QUESTIONS.find(q => q.id === x.id) }))
      .filter(x => x.q)
      .sort((a, b) => b.f / b.n - a.f / a.n || b.f - a.f)
      .slice(0, NOMBRE_RATEES);
    ratees.forEach(x => {
      const li = creer("li", "ratee");
      const enonce = creer("p", "ratee-enonce");
      ecrireTexteMath(enonce, x.q.question);
      // La part de la classe qui se trompe, en jauge : toutes de même longueur et alignées, elles se comparent d'un coup d'œil.
      // La jauge est un dessin (cachée aux lecteurs d'écran) : le chiffre écrit à côté dit la même chose.
      const part = pourcent(x.f, x.n);
      const mesure = creer("div", "ratee-mesure");
      const jauge = creer("span", "ratee-jauge");
      jauge.setAttribute("aria-hidden", "true");
      jauge.title = x.f + " élèves sur " + x.n + " se trompent";
      const rempli = creer("span", "ratee-jauge-part");
      rempli.style.width = part + "%";
      jauge.appendChild(rempli);
      const chiffre = creer("span", "ratee-part");
      chiffre.append(creer("b", "", part + " %"), " de la classe se trompe (" + x.f + " sur " + x.n + ")");
      mesure.append(jauge, chiffre);
      const info = creer("p", "ratee-info", x.q.theme);
      info.appendChild(creer("span", "ratee-sep", " · "));      // pas imprimé : le lien qui suit ne l'est pas non plus
      const lien = creer("a", "", "Voir la question");
      lien.setAttribute("aria-label", "Voir la question " + (liste.children.length + 1) + " dans le QCM");
      lien.href = "qcm.html#" + code + "/questions:" + x.id;
      lien.target = "_blank"; lien.rel = "noopener";
      info.appendChild(lien);
      li.append(enonce, mesure, info);
      liste.appendChild(li);
    });
    const vide = $("ratees-vide");
    $("ratees-intro").hidden = !ratees.length;
    vide.hidden = ratees.length > 0;
    vide.textContent = eleves.length < MINIMUM
      ? "Elles apparaissent ici quand au moins " + MINIMUM + " élèves ont fait les mêmes questions, pour que personne ne soit reconnu."
      : "Pas encore de question ratée par au moins " + RATEE_PAR + " élèves en " + epreuve(code).nom + ", parmi celles faites par au moins " + MINIMUM + " élèves.";
    const serie = $("ratees-serie");
    serie.hidden = !ratees.length;
    // Les questions ratées, déjà cochées dans une nouvelle série pour la classe (series.js, mode classe)
    serie.href = "qcm.html#creer/classe/" + (courante ? courante.code : "") + "/" + ratees.map(x => x.id).join(",");
    serie.hidden = !ratees.length || exemple;
  }

  // ---------- Les cas pratiques de la classe (5 déc. 2026, choix de David) ----------
  // Sous le tableau : chaque cas fait par au moins un élève, avec le nombre d'élèves et leur score moyen (meilleur score
  // de chacun), du plus raté au mieux réussi ; au-dessus, le plus raté dans une case teintée. Jamais le détail des réponses.
  function afficherCas() {
    const code = epreuveVue, tous = casEpreuve(code), zone = $("prof-cas");
    const faits = tous.map(c => Object.assign({ c }, statCas(code, c))).filter(x => x.n > 0)
      .sort((a, b) => a.moyenne - b.moyenne || b.n - a.n);
    zone.hidden = !eleves.length || !faits.length;
    zone.dataset.epreuve = code;
    const liste = $("liste-cas"), haut = $("cas-plus-rate"), reste = $("cas-reste");
    liste.innerHTML = ""; haut.innerHTML = "";
    if (zone.hidden) return;
    const lien = (c, texte) => {
      const a = creer("a", "", texte);
      a.href = "qcm.html#" + code + "/cas:" + c.id;
      a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", texte + " : " + c.titre);
      return a;
    };
    const qui = n => pluriel(n, "élève") + " sur " + eleves.length;
    // Le plus raté (dès 2 cas faits) : la même case teintée que la lecture en 1 minute
    const pire = faits[0], m = Math.round(pire.moyenne);
    haut.hidden = faits.length < 2;
    haut.className = "synthese-case cas-plus-rate " + niveauPour(m);
    const phrase = creer("p", "synthese-phrase");
    if (m >= 80) phrase.textContent = "Tous les cas faits par la classe sont réussis à 80\u00a0% ou plus.";
    else phrase.append("Cas le plus raté\u00a0: ", creer("b", "", pire.c.titre), ", ", creer("b", "", m + "\u00a0%"),
      " de score moyen (" + qui(pire.n) + " l'" + (pire.n > 1 ? "ont" : "a") + " fait).");
    const liens = creer("p", "synthese-liens");
    if (m < 80) { const a = lien(pire.c, "Voir le cas"); a.className = "prof-synthese-lien"; liens.append(a); }
    haut.append(phrase);
    if (liens.children.length) haut.append(liens);
    faits.forEach(x => {
      const p = Math.round(x.moyenne), li = creer("li", "cas-ligne");
      const nom = creer("p", "cas-titre", x.c.titre);
      const info = creer("p", "ratee-info", qui(x.n));
      info.append(creer("span", "ratee-sep", " · "), lien(x.c, "Voir le cas"));
      const mesure = creer("div", "cas-mesure");
      const jauge = creer("span", "cas-jauge " + niveauPour(p));
      jauge.setAttribute("aria-hidden", "true");
      const rempli = creer("span", "cas-jauge-part");
      rempli.style.width = Math.max(p, 2) + "%";
      jauge.appendChild(rempli);
      const chiffre = creer("span", "cas-moyenne case-niveau " + niveauPour(p), p + " %");
      chiffre.appendChild(creer("span", "visuellement-cache", " de score moyen"));
      mesure.append(chiffre, jauge);
      li.append(nom, info, mesure);
      liste.appendChild(li);
    });
    const autres = tous.length - faits.length;
    reste.hidden = !autres;
    reste.textContent = autres === 1 ? "Un autre cas de l'épreuve n'est pas encore fait par la classe."
      : autres + " autres cas de l'épreuve ne sont pas encore faits par la classe.";
  }

  // ---------- Séries de la classe (3 déc. 2026, choix de David) ----------
  // Créées dans qcm.html (#creer/classe/CODE), rangées par compte.js (Prof.envoyerSerie). Ici : la liste, la note de
  // chaque élève au premier essai, ceux qui ne l'ont pas faite, et les questions les plus ratées, comptées sans nom
  // (mêmes seuils que plus haut : faites par au moins 3 élèves, ratées par au moins 2). Jamais les réponses d'un élève.
  const dateCourte = ms => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  // ---------- En direct : où en sont les élèves pendant une série (4 déc. 2026, choix de David) ----------
  // Les séries récentes (DIRECT_MAX, DIRECT_JOURS) sont suivies dès l'affichage de la liste (« En cours : Léa M. 3 / 10 »
  // sous le résumé) ; les autres, tant que leurs notes sont ouvertes (Prof.suivreDevoir). Le numéro seulement, jamais
  // juste ou faux avant la fin.
  // Sans réponse depuis ARRET_MIN minutes : « 4 / 10, plus rien depuis 25 min ». Les suivis s'arrêtent dès qu'on ferme les notes,
  // qu'on change de classe, qu'on recharge les séries ou qu'on passe à l'exemple (sinon ils coûtent des lectures).
  const ARRET_MIN = 10;
  const DIRECT_MAX = 5, DIRECT_JOURS = 7;      // séries suivies sans rien ouvrir : les 5 dernières, de moins de 7 jours
  const suivis = new Set();
  function arreterSuivis() { [...suivis].forEach(a => a()); suivis.clear(); }
  function ilYa(ms) {
    const min = Math.floor((Date.now() - ms) / 60000);
    if (min < 1) return "à l'instant";
    if (min < 60) return "il y a " + min + " min";
    if (min < 24 * 60) return "il y a " + Math.floor(min / 60) + " h";
    return "le " + dateCourte(ms);
  }
  // Les élèves de la classe qui ont commencé la série sans l'avoir finie : les plus avancés d'abord, les arrêtés ensuite
  function elevesEnCours(x) {
    const encours = x.encours || {}, notes = (x.res && x.res.notes) || {};
    return eleves.filter(e => encours[e.uid] && !notes[e.uid])
      .map(e => ({ e, c: encours[e.uid], arrete: Date.now() - encours[e.uid].maj > ARRET_MIN * 60000 }))
      .sort((a, b) => a.arrete - b.arrete || b.c.fait / b.c.total - a.c.fait / a.c.total);
  }
  // Classe encore vide, troisième étape : envoyer une série, ou celle qui attend déjà les élèves
  function etapeSerie(liste) {
    const n = liste.length, lien = $("lien-etape-serie");
    $("titre-etape-serie").textContent = n ? (n > 1 ? "Vos séries sont prêtes" : "Votre première série est prête") : "Envoyez-leur une première série";
    $("texte-etape-serie").textContent = n
      ? "Vos élèves " + (n > 1 ? "les" : "la") + " trouveront en haut du QCM dès qu'ils auront rejoint la classe."
      : "Choisissez des questions du site ou écrivez les vôtres. Vos élèves les trouvent en haut du QCM, et vous voyez la note de chacun.";
    lien.textContent = n ? "Voir " + (n > 1 ? "les séries" : "la série") : "Créer une série";
    lien.href = n ? "#" + courante.code + "/series" : "qcm.html#creer/classe/" + courante.code;
  }
  async function afficherSeries(pret) {
    arreterSuivis();
    const zone = $("prof-series"), ul = $("liste-series");
    if (!courante || exemple) { zone.hidden = true; return; }
    const code = courante.code, tour = charge;
    $("bouton-creer-serie").href = "qcm.html#creer/classe/" + code;
    $("bouton-mes-series").href = "qcm.html#mes-series/classe/" + code;
    zone.hidden = false;
    const gardees = garde && garde.par[code] && garde.par[code].series || null;      // déjà à l'écran (ouvrirClasse) : rien à vider
    if (!gardees) { etapeSerie([]); nombreOnglet("series", 0); }
    let liste;
    try { liste = await (pret || Prof.devoirs(code, courante)); }
    catch (e) { console.error(e); dire("series-etat", "Impossible de charger les séries. Vérifiez votre connexion et rechargez la page.", true); return; }
    if (tour !== charge || !courante || courante.code !== code) return;
    // Les notes d'avant restent affichées le temps que les nouvelles arrivent
    if (gardees) liste.forEach(x => { const g = gardees.find(y => y.id === x.id); if (g && g.modifie === x.modifie) x.resGardee = g.resGardee; });
    garderSeries(code, liste);
    dessinerSeries(liste);
  }
  let listeSeries = [];          // les séries à l'écran : leurs notes sont gardées à mesure qu'elles arrivent (ligneSerie)
  function dessinerSeries(liste, copie) {
    const ul = $("liste-series");
    $("prof-series").hidden = false;
    listeSeries = liste;
    dire("series-etat", "");
    ul.innerHTML = "";
    $("series-intro").hidden = liste.length > 0;
    nombreOnglet("series", liste.length);
    etapeSerie(liste);
    // Les séries récentes (7 jours, les 5 dernières) sont suivies en direct dès l'affichage, sans rien ouvrir
    liste.forEach((x, i) => ul.appendChild(ligneSerie(x, i < DIRECT_MAX && Date.now() - x.cree < DIRECT_JOURS * 864e5, copie)));
  }
  // Une ligne par série, comme les questions ratées : à gauche le titre et ses outils, à droite où en est la classe
  // (la moyenne en grand, et une jauge de même longueur à chaque ligne : la moyenne de la classe, en couleur ; règle de
  // David du 4 déc. 2026 : jusqu'au tiers des points rouge, jusqu'aux deux tiers orange, au-delà vert. 3/10 rouge,
  // 4 à 6/10 orange, 7/10 et plus vert ; elle suit le nombre de questions de la série).
  // copie : une série gardée, montrée en attendant la vraie liste (rien n'y est branché)
  function ligneSerie(x, enDirect, copie) {
    const li = creer("li", "serie-classe");
    li.inert = !!copie;
    const titre = creer("p", "serie-classe-titre");
    titre.appendChild(creer("b", "", x.titre || "Série de " + pluriel(x.nb, "question")));
    const infos = [x.auteur !== moiUid() && x.profNom ? x.profNom : "", pluriel(x.nb, "question") + (x.traces ? " et " + pluriel(x.traces, "tracé") : ""), "envoyée le " + dateCourte(x.cree),
      x.modifie ? "modifiée le " + dateCourte(x.modifie) : "",
      x.limite ? "à faire avant le " + dateCourte(x.limite) : ""].filter(Boolean);
    titre.appendChild(creer("small", "aide", infos.join(" · ")));
    const resume = creer("p", "serie-classe-mesure");
    const part = creer("span", "serie-classe-part", "Chargement des notes…");
    const jauge = creer("span", "serie-jauge");
    jauge.setAttribute("aria-hidden", "true");      // un dessin : le texte à côté dit la même chose
    jauge.hidden = true;
    const rempli = creer("span", "serie-jauge-part");
    jauge.appendChild(rempli);
    resume.append(part, jauge);
    const outils = creer("p", "serie-classe-outils");
    const voir = outil("button", "Voir les notes", "notes");
    voir.type = "button";
    voir.setAttribute("aria-expanded", "false");
    const essayer = outil("a", "Voir la série", "oeil");
    essayer.href = "qcm.html#devoir/" + x.code + "/" + x.id;
    essayer.target = "_blank"; essayer.rel = "noopener";
    outils.append(voir, essayer);
    // Modifier (4 déc. 2026, choix de David) : son auteur seul (les règles le vérifient aussi), même après des notes
    if (x.auteur === moiUid()) {
      const modifier = outil("a", "Modifier", "crayon");
      modifier.href = "qcm.html#modifier/classe/" + x.code + "/" + x.id;
      outils.appendChild(modifier);
    }
    // Supprimer : son auteur, ou le responsable de la classe (les règles le vérifient aussi)
    if (x.auteur === moiUid() || responsableDe(courante)) {
      let confirmer = false;
      const sup = outil("button", "Supprimer", "corbeille");
      sup.classList.add("outil-supprimer");
      sup.type = "button";
      sup.addEventListener("click", async () => {
        // Le texte du bouton change, ce qu'un lecteur d'écran ne redit pas toujours : la question est aussi écrite dessous
        if (!confirmer) { confirmer = true; texteOutil(sup, "Supprimer pour de bon ? Les notes partent aussi"); dire("series-etat", "Touchez le bouton une seconde fois pour supprimer la série."); return; }
        sup.disabled = true;
        try { await Prof.supprimerDevoir(x.code, x.id); li.remove(); dire("series-etat", "Série supprimée."); if (!$("liste-series").children.length) $("series-intro").hidden = false; }
        catch (e) { console.error(e); sup.disabled = false; dire("series-etat", "La suppression n'a pas marché. Réessayez.", true); }
      });
      // On passe à autre chose sans confirmer : le bouton redevient « Supprimer »
      sup.addEventListener("blur", () => {
        if (!confirmer || sup.disabled) return;
        confirmer = false;
        texteOutil(sup, "Supprimer");
        dire("series-etat", "");
      });
      outils.appendChild(sup);
    }
    const detail = creer("div", "serie-classe-detail");
    detail.hidden = true;
    li.append(titre, resume, outils, detail);
    const code = courante.code;
    // En direct (4 déc. 2026, choix de David : sans rien ouvrir). Espace prof en clair : une bande sombre dans la case de
    // la série, une ligne par élève qui répond (son personnage, son prénom, une case par question : dorée = faite,
    // cernée = celle où il en est). Le numéro seulement, jamais juste ou faux. Les cases sont un dessin (aria-hidden) :
    // « 3 / 8 » à côté dit la même chose.
    const direct = creer("div", "direct");
    direct.hidden = true;
    li.insertBefore(direct, detail);
    // Les coins du bas de la bande suivent ceux de la case quand les notes sont repliées (remplace :has, vieux Safari)
    const coinsDirect = () => direct.classList.toggle("en-bas", detail.hidden);
    coinsDirect();
    // La ligne du résumé : moyenne et combien l'ont faite
    function majResume() {
      const r = x.res || x.resGardee;
      if (!r) return;
      if (x.res && listeSeries.includes(x)) garderSeries(code, listeSeries);
      // Seuls les élèves encore dans la classe (un élève retiré ou parti n'a plus de note)
      const faites = eleves.filter(e => r.notes[e.uid]);
      part.textContent = "";
      jauge.hidden = !eleves.length;
      rempli.style.width = "0%";
      rempli.className = "serie-jauge-part";
      if (!eleves.length) part.textContent = "Personne dans la classe pour l'instant.";
      else if (!faites.length) part.textContent = "Pas encore faite (" + pluriel(eleves.length, "élève") + ").";
      else {
        const moy = Math.round(faites.reduce((t, e) => t + r.notes[e.uid].score / r.notes[e.uid].total, 0) / faites.length * x.nb * 10) / 10;
        const taux = x.nb ? moy / x.nb : 0;
        rempli.style.width = Math.max(2, Math.round(taux * 100)) + "%";
        rempli.classList.add(taux * 3 <= 1 + 1e-9 ? "faible" : taux * 3 <= 2 + 1e-9 ? "moyen" : "bon");
        part.append(creer("b", "", ecrireNombre(moy, Number.isInteger(moy) ? 0 : 1) + " / " + x.nb),
          " de moyenne · faite par " + faites.length + " élève" + (faites.length > 1 ? "s" : "") + " sur " + eleves.length);
      }
    }
    // Ceux qui répondent d'abord (les plus avancés en haut), puis « Plus rien depuis 10 min », à part et en pâle
    const dejaFaites = {};      // uid -> cases déjà dorées : seules les nouvelles se mettent au point
    function majDirect() {
      const liste = x.encours ? elevesEnCours(x) : [];
      direct.textContent = "";
      direct.hidden = !liste.length;
      if (!liste.length) return;
      const nom = c => (c.e.prenom || c.e.pseudo || "Élève");
      const actifs = liste.filter(c => !c.arrete), arretes = liste.filter(c => c.arrete);
      const tete = creer("p", "direct-tete");
      if (actifs.length) { const t = creer("span", "direct-temoin"); t.setAttribute("aria-hidden", "true"); tete.appendChild(t); }
      tete.append(creer("b", "", "En direct"), creer("span", "direct-resume", actifs.length
        ? actifs.length + (actifs.length > 1 ? " élèves répondent en ce moment" : " élève répond en ce moment")
        : "Personne ne répond en ce moment"));
      direct.appendChild(tete);
      const couloir = c => {
        const l = creer("li", "direct-eleve" + (c.arrete ? " arrete" : ""));
        const img = creer("img", "direct-avatar");
        const av = (window.AVATARS || []).some(a => a.id === c.e.avatar) ? c.e.avatar : "clin-doeil";
        img.src = window.cheminAvatar ? window.cheminAvatar(av) : "img/nounours-clin-doeil.svg";
        img.alt = ""; img.width = 28; img.height = 28; img.loading = "lazy";
        const piste = creer("span", "direct-piste");
        piste.setAttribute("aria-hidden", "true");
        const fait = Math.min(c.c.fait, c.c.total), avant = dejaFaites[c.e.uid] === undefined ? fait : dejaFaites[c.e.uid];
        for (let k = 0; k < c.c.total; k++) piste.appendChild(creer("i", k < fait ? (k >= avant ? "fait neuf" : "fait") : k === fait && !c.arrete ? "ici" : ""));
        dejaFaites[c.e.uid] = fait;
        const depuis = c.arrete ? " · " + Math.floor((Date.now() - c.c.maj) / 60000) + "\u00a0min" : "";
        l.append(img, creer("span", "direct-nom", nom(c)), piste, creer("span", "direct-n", c.c.fait + " / " + c.c.total + depuis));
        return l;
      };
      if (actifs.length) { const ul = creer("ul", "direct-couloirs"); actifs.forEach(c => ul.appendChild(couloir(c))); direct.appendChild(ul); }
      if (arretes.length) {
        direct.appendChild(creer("p", "direct-arretes-titre", "Plus rien depuis " + ARRET_MIN + " min"));
        const ul = creer("ul", "direct-couloirs"); arretes.forEach(c => ul.appendChild(couloir(c))); direct.appendChild(ul);
      }
    }
    function chargerUneFois() {
      Prof.resultatsDevoir(x.code, x.id).then(r => {
        if (!courante || courante.code !== code) return;
        if (!x.res) x.res = r;           // le suivi en direct a pu arriver avant : il est plus récent
        majResume();
        if (!detail.hidden) remplirDetailSerie(x, detail);
      }).catch(e => { console.error(e); jauge.hidden = true; part.textContent = "Notes indisponibles pour l'instant."; });
    }
    // Le suivi en direct : tout de suite pour les séries récentes (enDirect), sinon pendant que les notes sont ouvertes
    let arret = null;
    function suivre() {
      let minuterie = null, premier = true;
      const fin = Prof.suivreDevoir(x.code, x.id, r => {
        if (!courante || courante.code !== code) return;
        const partiel = !premier && r.change === "encours";
        premier = false;
        x.res = { notes: r.notes, totaux: r.totaux };
        x.encours = r.encours;
        majResume(); majDirect();
        if (detail.hidden) return;
        // Une réponse d'élève ne refait que la colonne des notes (le tableau des réponses garde son défilement)
        const col = detail.querySelector(".serie-notes");
        if (partiel && col) remplirNotesSerie(x, col);
        else remplirDetailSerie(x, detail);
      }, () => { if (arret) arret(); if (!x.res) chargerUneFois(); });
      // « il y a 3 min » avance, et un élève sans réponse depuis ARRET_MIN minutes passe à « plus rien depuis … »
      minuterie = setInterval(() => {
        if (!x.res || !x.encours) return;
        majDirect();
        const col = detail.querySelector(".serie-notes");
        if (!detail.hidden && col) remplirNotesSerie(x, col);
      }, 30000);
      arret = () => { fin(); clearInterval(minuterie); suivis.delete(arret); arret = null; };
      suivis.add(arret);
    }
    majResume();
    if (copie) return li;
    if (enDirect) suivre(); else chargerUneFois();
    voir.addEventListener("click", () => {
      const ouvrir = detail.hidden;
      detail.hidden = !ouvrir;
      voir.setAttribute("aria-expanded", String(ouvrir));
      texteOutil(voir, ouvrir ? "Masquer les notes" : "Voir les notes");
      if (ouvrir) { remplirDetailSerie(x, detail); if (!arret) suivre(); }
      else if (arret && !enDirect) { arret(); direct.hidden = true; }
      coinsDirect();
    });
    return li;
  }
  function remplirDetailSerie(x, detail) {
    detail.innerHTML = "";
    if (!x.res) { detail.appendChild(creer("p", "aide", "Chargement…")); return; }
    const notes = x.res.notes;
    const faites = eleves.filter(e => notes[e.uid]);
    // Deux colonnes sur ordinateur (style.css) : les notes à gauche, les questions les plus ratées à droite
    const colNotes = creer("div", "serie-notes"), colRatees = creer("div", "serie-ratees");
    detail.append(colNotes, colRatees);
    remplirNotesSerie(x, colNotes);
    // Les questions les plus ratées, sans nom
    const t = x.res.totaux, elements = x.contenu && Array.isArray(x.contenu.elements) ? x.contenu.elements : [];
    const ratees = Object.keys(t.f || {}).map(k => ({ k: Number(k), f: entier(t.f[k]) }))
      .filter(r => r.f >= RATEE_PAR && t.n >= MINIMUM && elements[r.k])
      .sort((a, b) => b.f - a.f || a.k - b.k).slice(0, 5);
    if (t.n < MINIMUM) colRatees.appendChild(creer("p", "aide", "Les questions les plus ratées s'affichent quand au moins " + MINIMUM + " élèves ont fini la série."));
    else if (!ratees.length) colRatees.appendChild(creer("p", "aide", "Aucune question ratée par au moins " + RATEE_PAR + " élèves."));
    else {
      colRatees.appendChild(creer("h3", "", "Les questions les plus ratées"));
      const ol = creer("ul", "liste-ratees-serie");
      ratees.forEach(r => {
        const e = elements[r.k], q = e.site ? QUESTIONS.find(y => y.id === e.site) : null;
        const li = creer("li");
        const enonce = creer("p", "ratee-enonce");
        ecrireTexteMath(enonce, q ? q.question : e.eleve ? e.eleve.enonce : "");
        li.append(creer("small", "aide", "Question " + (r.k + 1) + (e.eleve ? " (la vôtre)" : "")), enonce,
          creer("p", "ratee-part", r.f + " élève" + (r.f > 1 ? "s" : "") + " sur " + t.n + " se trompe" + (r.f > 1 ? "nt" : "")));
        ol.appendChild(li);
      });
      colRatees.appendChild(ol);
    }
    if (faites.length && elements.length) remplirReponsesSerie(elements, notes, faites, detail, x.modifie);
  }

  // La colonne des notes : un tableau (élèves finis, puis ceux qui la font en ce moment) et les élèves pas commencés.
  // Refaite seule à chaque réponse d'un élève pendant le suivi en direct.
  function remplirNotesSerie(x, colNotes) {
    colNotes.innerHTML = "";
    const notes = x.res.notes;
    const faites = eleves.filter(e => notes[e.uid]), enCours = elevesEnCours(x);
    const pasFaites = eleves.filter(e => !notes[e.uid] && !enCours.some(c => c.e === e));
    if (faites.length || enCours.length) {
      const table = creer("table", "tableau-notes-serie");
      const cap = creer("caption", "visuellement-cache", "Notes de la série, premier essai, et élèves qui la font en ce moment");
      const tete = creer("tr");
      ["Élève", "Note", "Faite le"].forEach(t => { const th = creer("th", "", t); th.scope = "col"; tete.appendChild(th); });
      const thead = creer("thead"); thead.appendChild(tete);
      const tbody = creer("tbody");
      // En cours : le numéro de la question seulement, et l'heure de la dernière réponse
      enCours.forEach(({ e, c, arrete }) => {
        const tr = creer("tr", "eleve-en-cours");
        const th = creer("th", "", e.prenom || e.pseudo || "Élève"); th.scope = "row";
        const note = creer("td", "note-serie");
        note.appendChild(creer("span", "case-niveau " + (arrete ? "vide" : "peu"), c.fait + " / " + c.total));
        note.setAttribute("aria-label", (arrete ? "arrêté à la question " : "en cours, question ") + c.fait + " sur " + c.total);
        tr.append(th, note, creer("td", "etat-en-cours", arrete ? "plus rien depuis " + ilYa(c.maj).replace(/^il y a /, "")
          : "en cours" + (c.maj && Date.now() - c.maj >= 60000 ? ", " + ilYa(c.maj) : "")));
        tbody.appendChild(tr);
      });
      faites.forEach(e => {
        const n = notes[e.uid], tr = creer("tr");
        const th = creer("th", "", e.prenom || e.pseudo || "Élève"); th.scope = "row";
        const retard = x.limite && n.date > x.limite;
        // La note dans une case à la couleur de son niveau, comme dans le tableau de la classe (mêmes seuils)
        const note = creer("td", "note-serie");
        note.appendChild(creer("span", "case-niveau " + niveau(n.score, n.total), n.score + " / " + n.total));
        // Faite avant que le prof change les questions (choix A de David) : la note reste, sans son détail
        const avantModif = x.modifie && n.date && n.date < x.modifie;
        tr.append(th, note, creer("td", retard ? "en-retard" : "", n.date ? dateCourte(n.date) + (retard ? " (en retard)" : "") + (avantModif ? " (avant la modification)" : "") : ""));
        tbody.appendChild(tr);
      });
      table.append(cap, thead, tbody);
      colNotes.appendChild(table);
    }
    if (pasFaites.length) {
      const noms = pasFaites.map(e => e.prenom || e.pseudo || "un élève").join(", ");
      colNotes.appendChild(creer("p", "aide", "Pas encore commencée : " + noms + (/\.$/.test(noms) ? "" : ".")));
    }
    if (x.encours) colNotes.appendChild(creer("p", "aide", "En direct : la page se met à jour toute seule pendant que vos élèves répondent."));
  }

  // ---------- Les réponses de chaque élève à une série du prof (depuis le 4 déc. 2026, choix de David) ----------
  // Une ligne par élève, une colonne par question : juste (vert) ou faux (rouge), avec la lettre choisie. Les lettres A à D
  // suivent l'ordre des choix tel que le prof l'a écrit ou tel qu'il est dans le site (chez l'élève, les choix sont
  // mélangés) : les cases « Question par question », dessous, les redonnent. Note envoyée avant le 4 déc. : pas de détail.
  // Code d'une réponse (qcm.html, codeReponse) : « 1 »/« 0 » puis 0-3 (choix d'origine), « ? », « =nombre », « p », « r ».
  function lireReponse(c) {
    if (typeof c !== "string" || !c) return null;
    // Un tracé (« Créer un tracé », creer-trace.js) : « t » + étoiles du premier essai + « . » + étapes ratées (t2.1.3)
    if (/^t[0-3](\.[1-8])*$/.test(c)) {
      const etoiles = Number(c[1]), ratees = c.slice(3) ? c.slice(3).split(".").map(Number) : [];
      return { trace: true, juste: etoiles === 3, etoiles, ratees, texte: etoiles + "\u00a0★",
        long: etoiles + (etoiles > 1 ? " étoiles" : " étoile") + " sur 3" + (ratees.length ? ", étape" + (ratees.length > 1 ? "s " : " ") + ratees.join(", ") + " ratée" + (ratees.length > 1 ? "s" : "") : ", sans faute") };
    }
    const juste = c[0] === "1", reste = c.slice(1);
    if (/^[0-3]$/.test(reste)) return { juste, choix: Number(reste), texte: "ABCD"[Number(reste)] };
    if (reste === "?") return { juste: false, texte: "?", long: "Je ne sais pas" };
    if (reste[0] === "=") { const v = Number(reste.slice(1)); return { juste, texte: Number.isFinite(v) ? ecrireNombre(v, (reste.split(".")[1] || "").length) : "?" }; }
    return { juste, texte: juste ? "juste" : "faux" };
  }
  function questionDe(e) {
    if (e && e.site) {
      const q = QUESTIONS.find(y => y.id === e.site);
      return q ? { enonce: q.question, choix: Array.isArray(q.choix) ? q.choix : null, bonne: q.bonne,
        calcul: q.reponse ? ecrireNombre(q.reponse.valeur, q.reponse.decimales || 0) + (q.reponse.unite ? " " + q.reponse.unite : "") : "",
        explication: q.explication || "" } : null;
    }
    if (e && e.eleve) return { enonce: e.eleve.enonce, choix: e.eleve.choix, bonne: e.eleve.bonne, calcul: "", vous: true, explication: e.eleve.explication || "" };
    if (e && e.trace && typeof e.trace.titre === "string") return { enonce: "Tracé : " + e.trace.titre, trace: true, vous: true, explication: "" };
    return null;
  }
  // modifie : heure où le prof a changé les questions ; les réponses d'avant ne correspondent plus, elles ne s'affichent pas
  function remplirReponsesSerie(elements, notes, faites, detail, modifie) {
    const avant = e => modifie && notes[e.uid].date && notes[e.uid].date < modifie;
    const bloc = creer("div", "serie-reponses");
    bloc.appendChild(creer("h3", "", "Les réponses de chaque élève"));
    const avecDetail = faites.filter(e => Array.isArray(notes[e.uid].reponses) && !avant(e));
    if (!avecDetail.length) {
      bloc.appendChild(creer("p", "aide", faites.some(avant)
        ? "Ces notes datent d'avant la modification des questions : leurs réponses question par question ne correspondent plus, seule la note est gardée."
        : "Ces notes ont été envoyées avant que le détail des réponses existe (4 décembre) : seule la note est connue."));
      detail.appendChild(bloc);
      return;
    }
    const nb = Math.min(elements.length, 30);
    const cadre = creer("div", "cadre-reponses");
    const table = creer("table", "tableau-reponses");
    table.appendChild(creer("caption", "visuellement-cache", "Réponses de chaque élève, premier essai. Vert : juste. Rouge : faux, avec la réponse choisie." + (elements.some(e => e && e.trace) ? " Colonnes T : tracés, étoiles sur 3." : "")));
    const tete = creer("tr");
    const coin = creer("th", "", "Élève"); coin.scope = "col"; tete.appendChild(coin);
    for (let k = 0; k < nb; k++) {
      const estTrace = !!(elements[k] && elements[k].trace);
      const th = creer("th", "", (estTrace ? "T" : "Q") + (k + 1)); th.scope = "col";
      th.setAttribute("aria-label", (estTrace ? "Tracé " : "Question ") + (k + 1));
      tete.appendChild(th);
    }
    const thead = creer("thead"); thead.appendChild(tete);
    const tbody = creer("tbody");
    // Pour les cases des questions : la réponse de chaque élève, question par question
    const parQuestion = Array.from({ length: nb }, () => []);
    faites.forEach(e => {
      const tr = creer("tr"), rep = notes[e.uid].reponses;
      const th = creer("th", "", e.prenom || e.pseudo || "Élève"); th.scope = "row";
      tr.appendChild(th);
      if (avant(e)) {
        const td = creer("td", "sans-detail", "Faite avant la modification des questions");
        td.colSpan = nb;
        tr.appendChild(td);
      } else if (!Array.isArray(rep)) {
        const td = creer("td", "sans-detail", "Note envoyée avant le détail des réponses");
        td.colSpan = nb;
        tr.appendChild(td);
      } else for (let k = 0; k < nb; k++) {
        const r = lireReponse(rep[k]);
        const td = creer("td");
        if (!r) { td.textContent = "–"; td.setAttribute("aria-label", "Question " + (k + 1) + " : pas de réponse"); }
        else {
          td.appendChild(creer("span", "case-niveau " + (r.juste ? "acquis" : "a-reprendre"), r.texte));
          if (r.trace) { td.firstChild.className = "case-niveau case-trace " + (r.etoiles === 3 ? "acquis" : r.etoiles === 2 ? "en-cours" : "a-reprendre"); td.setAttribute("aria-label", "Tracé " + (k + 1) + " : " + r.long); td.title = r.long; }
          else td.setAttribute("aria-label", "Question " + (k + 1) + " : " + (r.juste ? "juste" : "faux") + (r.texte && r.texte !== "juste" && r.texte !== "faux" ? ", " + (r.long || r.texte) : ""));
          parQuestion[k].push({ nom: e.prenom || e.pseudo || "Élève", r });
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
    cadre.appendChild(table);
    bloc.appendChild(cadre);
    // Une case par question (demande de David, 4 déc. 2026) : l'énoncé, puis chaque réponse possible avec, à côté, les
    // élèves qui l'ont choisie ; pour un calcul, la réponse attendue puis le nombre tapé par chaque élève.
    bloc.appendChild(creer("h3", "titre-cases-questions", "Question par question"));
    const cases = creer("ol", "cases-questions");
    for (let k = 0; k < nb; k++) {
      const q = questionDe(elements[k]), li = creer("li", "case-question"), reps = parQuestion[k];
      const justes = reps.filter(x => x.r.juste).length;
      const tete = creer("div", "case-question-tete");
      tete.appendChild(creer("span", "case-question-num", (q && q.trace ? "T" : "Q") + (k + 1)));
      if (q && q.vous) tete.appendChild(creer("span", "case-question-vous", q.trace ? "Votre tracé" : "Votre question"));
      const bilan = creer("span", "case-niveau " + niveau(justes, reps.length), !reps.length ? "pas de réponse" : q && q.trace ? justes + " / " + reps.length + " à 3 étoiles" : justes + " / " + reps.length + " juste" + (justes > 1 ? "s" : ""));
      tete.appendChild(bilan);
      li.appendChild(tete);
      const enonce = creer("p", "case-question-enonce");
      ecrireTexteMath(enonce, q ? q.enonce : "Question retirée du site depuis l'envoi.");
      li.appendChild(enonce);
      const eleves = liste => {
        const span = creer("span", "case-question-eleves");
        liste.forEach(x => {
          const n = creer("span", "nom-eleve " + (x.r.juste ? "juste" : "faux"), x.nom + (x.valeur ? "\u00a0: " + x.valeur : ""));
          // Pour un calcul, juste ou faux ne se lit qu'à la couleur : on le dit aussi aux lecteurs d'écran
          if (x.valeur !== undefined) n.appendChild(creer("span", "visuellement-cache", x.r.juste ? " (juste)" : " (faux)"));
          span.appendChild(n);
        });
        return span;
      };
      if (q && q.trace) {
        // Un tracé : chaque élève, ses étoiles du premier essai et les étapes ratées
        if (reps.length) {
          const ul = creer("ul", "case-trace-eleves");
          reps.forEach(x => {
            const l = creer("li");
            l.append(creer("span", "nom-eleve " + (x.r.etoiles === 3 ? "juste" : "faux"), x.nom), " " + x.r.long + ".");
            ul.appendChild(l);
          });
          li.appendChild(ul);
        }
      } else if (q && Array.isArray(q.choix)) {
        const ul = creer("ul", "case-question-choix");
        q.choix.slice(0, 4).forEach((t, i) => {
          const qui = reps.filter(x => x.r.choix === i);
          const c = creer("li", (i === q.bonne ? "bonne" : "") + (qui.length && i !== q.bonne ? " choisie" : ""));
          c.appendChild(creer("b", "lettre-choix", "ABCD"[i]));
          const texte = creer("span", "texte-choix");
          ecrireTexteMath(texte, String(t));
          if (i === q.bonne) texte.appendChild(creer("span", "visuellement-cache", " (bonne réponse)"));
          c.appendChild(texte);
          if (qui.length) c.appendChild(eleves(qui));
          ul.appendChild(c);
        });
        const nsp = reps.filter(x => x.r.texte === "?" && !Number.isInteger(x.r.choix));
        if (nsp.length) {
          const c = creer("li", "choisie nsp");
          c.appendChild(creer("b", "lettre-choix", "?"));
          c.append(creer("span", "texte-choix", "Je ne sais pas"), eleves(nsp));
          ul.appendChild(c);
        }
        li.appendChild(ul);
      } else {
        if (q && q.calcul) li.appendChild(creer("p", "case-question-attendu", "Réponse attendue\u00a0: " + q.calcul));
        if (reps.length) {
          const l = eleves(reps.map(x => ({ nom: x.nom, r: x.r, valeur: x.r.texte === "?" ? "je ne sais pas" : /^(juste|faux)$/.test(x.r.texte) ? "" : x.r.texte })));
          l.classList.add("seuls");
          li.appendChild(l);
        }
      }
      // Le corrigé, replié (demande de David, 4 déc. 2026) : l'explication de la question, comme l'élève la lit après sa réponse
      if (q && String(q.explication || "").trim()) {
        const corrige = creer("details", "case-question-corrige");
        corrige.appendChild(creer("summary", "", "Le corrigé"));
        const texte = creer("p", "case-question-explication");
        ecrireTexteMath(texte, String(q.explication));
        corrige.appendChild(texte);
        li.appendChild(corrige);
      }
      cases.appendChild(li);
    }
    bloc.appendChild(cases);
    detail.appendChild(bloc);
    // Le cadre ne s'arrête à la tabulation que s'il défile vraiment de côté (téléphone, longue série)
    requestAnimationFrame(() => {
      if (cadre.scrollWidth > cadre.clientWidth + 1) { cadre.tabIndex = 0; cadre.setAttribute("role", "region"); cadre.setAttribute("aria-label", "Réponses de chaque élève, défile de côté"); }
    });
  }

  // ---------- Bandeaux et boutons des modes (projection, exemple) ----------
  function afficherModes() {
    $("prof-classe").closest(".page-prof").classList.toggle("projection", projection);
    $("projection-bandeau").hidden = !projection;
    $("exemple-bandeau").hidden = !exemple;
    $("ong-series").hidden = $("ong-reglages").hidden = exemple;      // ceux de la vraie classe
    $("bouton-projeter").hidden = !eleves.length;
  }

  // ---------- Projeter au tableau, sans aucun prénom ----------
  // Le prof montre la page au vidéoprojecteur (questions ratées, thèmes à reprendre) : la classe reste visible thème par
  // thème, en barres, avec les questions les plus ratées. Le tableau des élèves, leur détail, la phrase des élèves sous
  // 50 %, les réglages et les demandes disparaissent (style.css, .page-prof.projection).
  const mouvementReduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function projeter(oui) {
    projection = oui;
    try { if (oui) sessionStorage.setItem("prof-projection", "1"); else sessionStorage.removeItem("prof-projection"); } catch (e) {}
    if (oui && $("fenetre-eleve").open) $("fenetre-eleve").close();
    montrerPartie("eleves");
    afficherTableau();
    if (oui) { window.scrollTo({ top: 0, behavior: mouvementReduit() ? "auto" : "smooth" }); $("bouton-fin-projection").focus({ preventScroll: true }); }
    else $("bouton-projeter").focus();
    dire("eleves-etat", oui ? "Projection : aucun prénom n'est affiché." : "Fin de la projection : les prénoms sont de nouveau affichés.");
  }
  $("bouton-projeter").addEventListener("click", () => projeter(true));
  $("bouton-fin-projection").addEventListener("click", () => projeter(false));
  // La classe thème par thème : une barre par thème, à la couleur de son niveau (mêmes seuils que le tableau)
  function afficherProjection(themes, somme) {
    const zone = $("projection-themes"), ul = $("liste-projection");
    zone.hidden = !projection;
    ul.innerHTML = "";
    if (!projection) return;
    themes.forEach(t => {
      const q = somme.themes[t.nom] || [0, 0], taux = pourcent(q[0], q[1]);
      const li = creer("li", "projection-theme");
      const jauge = creer("span", "projection-jauge");
      jauge.setAttribute("aria-hidden", "true");
      const part = creer("span", "projection-jauge-part " + niveau(q[0], q[1]) + (q[1] && q[1] < 3 ? " peu" : ""));
      part.style.width = (q[1] ? Math.max(taux, 2) : 0) + "%";
      jauge.appendChild(part);
      const chiffre = creer("span", "projection-chiffre" + (q[1] ? "" : " vide"), q[1] ? taux + " %" : "pas encore travaillé");
      if (q[1]) chiffre.appendChild(creer("span", "visuellement-cache", " (" + q[0] + " réussie" + (q[0] > 1 ? "s" : "") + " sur " + q[1] + ")"));
      li.title = t.nom + " : " + (q[1] ? q[0] + " réussies sur " + q[1] + " questions faites par la classe" : "pas encore travaillé");
      li.append(creer("span", "projection-nom", t.nom), jauge, chiffre);
      ul.appendChild(li);
    });
  }

  // ---------- Depuis votre dernière visite ----------
  // Une « photo » de la classe (questions faites et réponses du jour par élève, totaux de la classe par thème ; jamais
  // de prénom) est gardée sur cet appareil seulement (« prof-visites », une par classe). Plus de 2 h sans ouvrir la
  // classe : la photo précédente devient la référence de cette visite, et le reste jusqu'à la visite suivante.
  const CLE_VISITES = "prof-visites", NOUVELLE_VISITE = 2 * 3600e3;
  const joursDe = el => (el.jours && typeof el.jours === "object" ? el.jours : {});
  function photoClasse() {
    const jour = cleJour(new Date()), photo = { t: Date.now(), jour, eleves: {}, themes: {} };
    eleves.forEach(el => { if (el.uid) photo.eleves[el.uid] = { q: entier(el.questions), j: entier(joursDe(el)[jour]) }; });
    ORDRE.forEach(code => {
      const s = sommeClasse(code, themesDe(code)), th = {};
      Object.keys(s.themes).forEach(nom => { if (s.themes[nom][1]) th[nom] = s.themes[nom]; });
      if (Object.keys(th).length) photo.themes[code] = th;
    });
    return photo;
  }
  // Enregistre la photo d'aujourd'hui et rend celle de la visite précédente (null à la première visite)
  function noterVisite(lireSeulement) {
    if (typeof Coffre === "undefined" || !courante) return null;
    const toutes = Coffre.lireJson(CLE_VISITES), v = toutes[courante.code] && typeof toutes[courante.code] === "object" ? toutes[courante.code] : {};
    const valide = p => (p && typeof p === "object" && Number.isFinite(p.t) && typeof p.jour === "string" ? p : null);
    const maintenant = photoClasse(), der = valide(v.der);
    let ref = valide(v.ref);
    if (der && maintenant.t - der.t > NOUVELLE_VISITE) ref = der;
    if (lireSeulement) return ref;
    toutes[courante.code] = ref ? { ref, der: maintenant } : { der: maintenant };
    // Seulement les classes qu'il suit encore
    Object.keys(toutes).forEach(c => { if (!classes.some(x => x.code === c)) delete toutes[c]; });
    Coffre.ecrireJson(CLE_VISITES, toutes);
    return ref;
  }
  function quandVisite(t) {
    const d = new Date(t), n = joursDepuis(cleJour(d)), heure = d.getHours() + " h " + pad(d.getMinutes());
    if (n <= 0) return "aujourd'hui à " + heure;
    if (n === 1) return "hier à " + heure;
    return d.toLocaleDateString("fr-FR", { weekday: "long" }) + " " + (d.getDate() === 1 ? "1er" : d.getDate()) + " " + d.toLocaleDateString("fr-FR", { month: "long" });
  }
  const finPoint = t => (t.endsWith(".") ? "" : ".");      // « Inès K. » finit déjà par un point
  function afficherDepuis(code, themes) {
    const zone = $("prof-depuis");
    zone.innerHTML = "";
    zone.hidden = exemple || !eleves.length;
    if (zone.hidden) return;
    const ref = refVisite;
    if (!ref) { zone.appendChild(creer("p", "aide", "À votre prochaine visite, vous verrez ici ce qui a changé depuis aujourd'hui.")); return; }
    // Qui a révisé, combien de nouvelles questions, qui est arrivé
    const avant = ref.eleves && typeof ref.eleves === "object" ? ref.eleves : {};
    let ont = 0, nouvelles = 0;
    const arrives = [];
    eleves.forEach(el => {
      const a = avant[el.uid], q = entier(el.questions), jours = joursDe(el);
      const apres = Object.keys(jours).some(k => k > ref.jour && entier(jours[k]) > 0);
      if (!a) { arrives.push(el.prenom || "Sans prénom"); if (apres) ont++; return; }
      if (q > entier(a.q) || apres || entier(jours[ref.jour]) > entier(a.j)) ont++;
      nouvelles += Math.max(0, q - entier(a.q));
    });
    const p1 = creer("p");
    p1.append("Depuis votre dernière visite (" + quandVisite(ref.t) + ") : ");
    if (!ont) p1.append("personne n'a révisé.");
    else p1.append(creer("b", "", ont + " élève" + (ont > 1 ? "s" : "") + " sur " + eleves.length),
      (ont > 1 ? " ont révisé" : " a révisé") + (nouvelles ? ", " + pluriel(nouvelles, "nouvelle question faite", "nouvelles questions faites") : "") + ".");
    if (arrives.length) {
      const noms = listeNoms(arrives);
      p1.append(" " + (arrives.length > 1 ? "Ont" : "A") + " rejoint la classe : ", creer("b", "", noms), finPoint(noms));
    }
    zone.appendChild(p1);
    if (!ont) return;
    // Dans l'épreuve affichée : les thèmes qui ont bougé d'au moins 5 points, et ceux que la classe a commencés
    const avantT = (ref.themes && ref.themes[code]) || {}, s = sommeClasse(code, themes);
    const bouges = [], commences = [];
    themes.forEach(t => {
      const maint = s.themes[t.nom] || [0, 0], old = paire(avantT[t.nom]);
      if (maint[1] < 3) return;
      if (old[1] < 3) { if (maint[1] > old[1]) commences.push(t.nom); return; }
      const de = pourcent(old[0], old[1]), a = pourcent(maint[0], maint[1]);
      if (Math.abs(a - de) >= 5) bouges.push({ nom: t.nom, de, a });
    });
    if (!bouges.length && !commences.length && !s.f) return;
    bouges.sort((x, y) => Math.abs(y.a - y.de) - Math.abs(x.a - x.de));
    const p2 = creer("p"), morceaux = bouges.slice(0, 3);
    p2.append("En " + nomCourt(code) + ", ");
    if (!morceaux.length && !commences.length) p2.append("pas de changement de plus de 5 points par thème.");
    morceaux.forEach((x, i) => {
      p2.append(i ? (i === morceaux.length - 1 ? " et " : ", ") : "", creer("b", "", x.nom), (x.a > x.de ? " monte" : " baisse") + " de " + x.de + " à " + x.a + " %");
    });
    if (morceaux.length) p2.append(".");
    if (commences.length) {
      const noms = commences.slice(0, 3);
      p2.append((morceaux.length ? " Thème" : "thème") + (noms.length > 1 ? "s commencés" : " commencé") + " par la classe : ");
      noms.forEach((nom, i) => p2.append(i ? (i === noms.length - 1 ? " et " : ", ") : "", creer("b", "", nom)));
      p2.append(commences.length > 3 ? " et " + (commences.length - 3) + " autres." : ".");
    }
    zone.appendChild(p2);
  }

  // ---------- Exemple : une classe fictive, tant que la vraie est vide ----------
  // Pour qu'un prof voie tout de suite ce que donnera sa classe. Rien n'est lu ni écrit en ligne, et c'est toujours la
  // même classe (tirage à graine fixe) : 12 élèves, plus de travail dans la matière du prof, les thèmes du début de
  // l'année plus travaillés que ceux de la fin, un thème plus dur que les autres, un élève qui n'a pas commencé (le dernier)
  // et un autre qui ne révise plus depuis 12 jours (le dixième).
  const ELEVES_EXEMPLE = [["Camille R.", "Camcam"], ["Lucas M."], ["Inès K."], ["Hugo D.", "Hugo"], ["Jade L."], ["Nathan P.", "natpro"],
    ["Léna B."], ["Yanis T.", "yaya"], ["Manon G."], ["Tom V."], ["Sarah C."], ["Enzo F."]];
  function classeExemple(matiere) {
    let graine = 2026;
    const hasard = () => {      // mulberry32
      graine = (graine + 0x6D2B79F5) | 0;
      let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const entre = (a, b) => a + (b - a) * hasard();
    const borne = (v, a, b) => Math.max(a, Math.min(b, v));
    const avatars = (window.AVATARS || []).map(a => a.id);
    const difficulte = {};
    ORDRE.forEach(code => themesDe(code).forEach((t, i) => { difficulte[code + "/" + t.nom] = i === 1 ? entre(-0.24, -0.14) : entre(-0.1, 0.1); }));
    const auj = new Date();
    const fictifs = ELEVES_EXEMPLE.map(([prenom, pseudo], i) => {
      const base = entre(0.5, 0.93), activite = i === ELEVES_EXEMPLE.length - 1 ? 0 : entre(0.5, 1);
      const arrivee = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() - 40 + i);
      const el = { uid: "exemple-" + (i + 1), prenom, pseudo: pseudo || "", avatar: avatars.length ? avatars[i % avatars.length] : "clin-doeil",
        rejoint: { toDate: () => arrivee }, questions: 0, reussite: {}, themes: {}, jours: {}, notes: {}, cas: {} };
      if (!activite) return el;
      ORDRE.forEach(code => {
        const poids = code === matiere ? 1 : hasard() < 0.5 ? 0 : 0.3;
        if (!poids) return;
        const liste = themesDe(code), th = {};
        let r = 0, f = 0;
        liste.forEach((t, k) => {
          if (hasard() > activite * poids * (1.3 - 0.6 * k / liste.length)) return;
          const faites = Math.max(2, Math.round(t.total * entre(0.2, 0.75) * activite * poids));
          const reussies = Math.round(faites * borne(base + difficulte[code + "/" + t.nom] + entre(-0.12, 0.12), 0.05, 1));
          th[t.nom] = [reussies, faites]; r += reussies; f += faites;
        });
        if (!f) return;
        el.themes[code] = th; el.reussite[code] = [r, f]; el.questions += f;
        if (code === matiere && activite > 0.55) el.notes[code + "/examen"] = Math.round(borne(base * 100 + entre(-14, 6), 22, 94));
        // Cas pratiques : les premiers de l'épreuve, plus souvent faits que les derniers ; le deuxième plus dur
        casEpreuve(code).forEach((c, k, l) => {
          if (hasard() > activite * poids * (0.9 - 0.5 * k / l.length)) return;
          el.cas[code + "/" + c.id] = Math.round(borne(base * 100 + (k === 1 ? -22 : 0) + entre(-15, 10), 10, 100));
        });
      });
      // Leur vitrine de montures (sans tirage au hasard : les chiffres fictifs restent les mêmes)
      el.montures = Array.from({ length: 2 + (i * 7) % 15 }, (_, k) => k + 1).concat(i % 4 === 0 ? [25, 26] : []);
      el.portee = i % 3 === 2 ? 0 : el.montures[(i * 5) % el.montures.length];
      const recent = i === 9 ? 12 : Math.floor(entre(0, 4)), nombre = Math.max(1, Math.round(activite * entre(5, 14)));
      for (let n = 0; n < nombre; n++) {
        const recul = n ? recent + 1 + Math.floor(entre(0, 27 - recent)) : recent;
        const d = new Date(auj); d.setDate(d.getDate() - recul);
        el.jours[cleJour(d)] = (el.jours[cleJour(d)] || 0) + Math.round(entre(6, 30));
      }
      return el;
    });
    // Les questions les plus ratées : des questions du site, comptées comme pour une vraie classe (au moins 3 élèves)
    const totauxFictifs = {};
    ORDRE.forEach(code => {
      const liste = Catalogue.ordinaires(code), actifs = fictifs.filter(el => el.reussite[code]).length, n = {}, f = {};
      if (actifs < MINIMUM) return;
      for (let k = 0; k < 9 && liste.length; k++) {
        const q = liste[Math.floor((k + 0.5) * liste.length / 9)], faites = Math.round(entre(MINIMUM, actifs));
        n[q.id] = faites;
        f[q.id] = Math.round(borne(faites * entre(0.2, 0.85), 1, faites));
      }
      totauxFictifs[code] = { n, f };
    });
    return { eleves: fictifs, totaux: totauxFictifs };
  }
  $("bouton-exemple").addEventListener("click", () => {
    if (!courante) return;
    const fiche = (courante.equipe && courante.equipe[moiUid()]) || {};
    const ex = classeExemple(fiche.matiere || epreuveVue || "U5");
    exemple = true; eleves = ex.eleves; totaux = ex.totaux;
    majFiche(true);
    arreterSuivis();
    tri = { cle: "reussite", sens: 1 }; seulsFaibles = false;
    montrerPartie("eleves");
    afficherEpreuves(); afficherRatees(); afficherTableau();
    $("bouton-fin-exemple").focus();
    dire("eleves-etat", "Exemple affiché : " + eleves.length + " élèves fictifs.");
  });
  $("bouton-fin-exemple").addEventListener("click", async () => {
    if (!courante) return;
    partie = "eleves";          // on revient aux trois étapes
    await ouvrirClasse(courante.code);
    if (!$("prof-etapes").hidden) $("bouton-exemple").focus();
  });

  // ---------- Le détail d'un élève ----------
  // Montures à collectionner (montures.js, montures-vitrine.js, chargés en « defer ») : son personnage porte la monture
  // qu'il a choisie, et sa vitrine. null si l'élève n'en a pas (ou fiche envoyée avant les montures).
  function srcAvecMonture(avatar, portee) {
    try { return window.MonturesVitrine ? MonturesVitrine.src(avatar, portee) : null; } catch (e) { return null; }
  }
  function vitrineMontures(el) {
    try { return window.MonturesVitrine ? MonturesVitrine.ami({ montures: el.montures, portee: el.portee }, { prof: true }) : null; } catch (e) { return null; }
  }
  let eleveOuvert = null;
  function ouvrirEleve(el) {
    eleveOuvert = el;
    const corps = $("eleve-corps");
    corps.innerHTML = "";
    const tete = creer("div", "eleve-tete");
    const img = creer("img", "ami-avatar");
    const avatar = (window.AVATARS || []).some(a => a.id === el.avatar) ? el.avatar : "clin-doeil";
    img.src = srcAvecMonture(avatar, el.portee) || (window.cheminAvatar ? window.cheminAvatar(avatar) : "img/nounours-clin-doeil.svg");
    if (window.Montures && Montures.manque([el.portee])) Montures.charger().then(la => { if (la && eleveOuvert === el) img.src = srcAvecMonture(avatar, el.portee) || img.src; });
    img.alt = ""; img.width = 64; img.height = 64;
    const qui = creer("div", "ami-qui");
    const h = creer("h2", "ami-pseudo", el.prenom || "Sans prénom");
    h.id = "eleve-prenom";
    qui.appendChild(h);
    const rejoint = el.rejoint && typeof el.rejoint.toDate === "function" ? el.rejoint.toDate() : null;
    qui.appendChild(creer("p", "ami-annee", (el.pseudo ? "Pseudo : " + el.pseudo : "Sans pseudo") +
      (rejoint ? " · dans la classe depuis le " + rejoint.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "")));
    tete.append(img, qui);
    corps.appendChild(tete);
    // Sa vitrine de montures (10 déc. 2026, choix de David) : à ouvrir d'un clic, en lecture seule, les mêmes étagères
    // que pour un ami. Rien d'autre (ses thèmes réussis restent chez ses amis : la réussite par thème est plus bas).
    const vitrine = vitrineMontures(el);
    if (vitrine) corps.appendChild(vitrine);

    // Jours de révision : 4 semaines, une case par jour (la plus à droite : aujourd'hui)
    const j = joursEleve(el), questions = entier(el.questions);
    corps.appendChild(creer("p", "ami-semaine", pluriel(questions, "question faite", "questions faites") + " en tout · dernière révision : " + texteDernier(j.dernier, questions) + "."));
    const bande = creer("div", "eleve-jours");
    bande.setAttribute("role", "img");
    bande.setAttribute("aria-label", pluriel(j.nombre, "jour") + " de révision sur les 4 dernières semaines");
    for (let i = 27; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = cleJour(d), nb = entier(j.parJour[k]);
      const c = creer("span", "eleve-jour" + (nb ? " fait" : ""));
      c.title = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " : " + (nb ? pluriel(nb, "réponse") : "pas de révision");
      bande.appendChild(c);
    }
    corps.appendChild(creer("p", "ami-detail", pluriel(j.nombre, "jour") + " de révision sur les 4 dernières semaines :"));
    corps.appendChild(bande);

    // Par épreuve, puis par thème
    ORDRE.forEach(code => {
      const p = paire(el.reussite && el.reussite[code]);
      // L'examen blanc d'abord, puis les sujets blancs dans l'ordre
      const notes = Object.keys(el.notes || {}).filter(k => k.startsWith(code + "/")).sort((a, b) => (b.endsWith("/examen") - a.endsWith("/examen")) || a.localeCompare(b));
      const cas = casDe(el, code);
      if (!p[1] && !notes.length && !cas.faits.length) return;
      const bloc = creer("div", "eleve-epreuve");
      bloc.dataset.epreuve = code;
      const e = epreuve(code), total = Math.max(Catalogue.ordinaires(code).length, p[1]);
      const titre = creer("h3", "", e.nom);
      bloc.appendChild(titre);
      if (p[1]) {
        bloc.appendChild(creerBarreProgression({ total, faites: p[1], reussies: p[0] }, { petite: true,
          detail: p[1] + " / " + total + (p[1] > 1 ? " faites · " : " faite · ") + motReussies(p[0]) + " (" + pourcent(p[0], p[1]) + " %)",
          aria: e.nom + " : " + p[1] + " questions faites sur " + total + ", " + p[0] + " réussies" }));
        const th = (el.themes && el.themes[code]) || {};
        const ul = creer("ul", "eleve-themes");
        themesDe(code).forEach(t => {
          const q = paire(th[t.nom]);
          if (!q[1]) return;
          const li = creer("li", "eleve-theme");
          li.append(creer("span", "eleve-theme-nom", t.nom), creer("span", "case-niveau " + niveau(q[0], q[1]) + (q[1] < 3 ? " peu" : ""), pourcent(q[0], q[1]) + " %"),
            creer("span", "eleve-theme-detail", q[0] + " / " + q[1]));
          li.title = t.nom + " : " + q[0] + " réussies sur " + q[1] + " faites (" + t.total + " questions sur le site)";
          ul.appendChild(li);
        });
        if (ul.children.length) bloc.appendChild(ul);
      }
      notes.forEach(k => {
        const id = k.slice(code.length + 1);
        const sujet = typeof SUJETS !== "undefined" ? SUJETS.find(s => s.id === id) : null;
        const nom = id === "examen" ? "Examen blanc" : (sujet && sujet.titre) ? "Sujet blanc : " + sujet.titre : "Sujet blanc";
        bloc.appendChild(creer("p", "eleve-note", nom + " : meilleure note " + noteSur20(el.notes[k]) + "."));
      });
      // Ses cas pratiques : le meilleur score de chacun, jamais ses réponses
      if (cas.faits.length) {
        bloc.appendChild(creer("p", "eleve-note", "Cas pratiques : " + pluriel(cas.faits.length, "fait", "faits") + " sur " + casEpreuve(code).length +
          ", score moyen " + Math.round(cas.moyenne) + " %."));
        const ul = creer("ul", "eleve-themes eleve-cas");
        cas.faits.forEach(x => {
          const li = creer("li", "eleve-theme");
          li.append(creer("span", "eleve-theme-nom", x.c.titre), creer("span", "case-niveau " + niveauPour(x.score), x.score + " %"));
          li.title = x.c.titre + " : meilleur score " + x.score + " %";
          ul.appendChild(li);
        });
        bloc.appendChild(ul);
      }
      corps.appendChild(bloc);
    });
    if (!questions) corps.appendChild(creer("p", "aide", "Pas encore de question faite depuis qu'il a rejoint la classe, ou son résumé n'est pas encore arrivé (il part quand il révise sur le site)."));
    $("eleve-retirer").parentElement.hidden = exemple;      // un élève fictif ne se retire pas
    $("fenetre-eleve").showModal();
  }
  $("eleve-fermer").addEventListener("click", () => $("fenetre-eleve").close());
  $("eleve-retirer").addEventListener("click", async () => {
    const el = eleveOuvert;
    if (!el || exemple) return;
    const nom = el.prenom || "cet élève";
    // La fiche reste ouverte sous la question : si on annule, on y revient, la main sur ce bouton
    if (!(await confirmer("Retirer " + nom + " de la classe ?", "Vous ne verrez plus sa progression, et son prénom est effacé. Sa progression personnelle ne change pas. Il pourra revenir avec le QR code.", "Retirer"))) return;
    $("fenetre-eleve").close();
    try {
      await Prof.retirer(courante.code, el.uid);
      await ouvrirClasse(courante.code);
      // Le tableau vient d'être refait : la main va au titre de la partie, pas en haut de la page
      const t = $("titre-eleves");
      t.tabIndex = -1;
      t.focus({ preventScroll: true });
      dire("eleves-etat", nom + " a été retiré de la classe.");
    } catch (err) {
      console.error(err);
      dire("eleves-etat", message(err), true);
    }
  });

  // ---------- Demandes de collègues (responsable seul) : accepter ou refuser ----------
  async function afficherDemandes() {
    const zone = $("prof-demandes"), c = courante;
    if (!responsableDe(c)) { zone.hidden = true; return; }
    let liste = [];
    try { liste = await Prof.demandes(c.code); } catch (e) { console.error(e); }
    if (courante !== c) return;
    demandesEnAttente[c.code] = liste.length;
    afficherOnglets();
    zone.hidden = !liste.length;
    const ul = $("liste-demandes");
    ul.innerHTML = "";
    liste.forEach(d => {
      const li = creer("li", "prof-equipier");
      const texte = creer("p", "prof-equipier-texte");
      texte.append(creer("b", "", d.nom), " · " + (d.matiere ? nomCourt(d.matiere) : "autre matière") + " demande à suivre cette classe.");
      const actions = creer("div", "demande-actions");
      const oui = creer("button", "bouton", "Accepter"), non = creer("button", "prof-outil", "Refuser");
      oui.type = non.type = "button";
      oui.setAttribute("aria-label", "Accepter " + d.nom);
      non.setAttribute("aria-label", "Refuser " + d.nom);
      oui.onclick = async () => {
        oui.disabled = non.disabled = true;
        try {
          await Prof.accepter(c.code, d.uid);
          classes = await Prof.classes();
          partie = "eleves";          // le message ci-dessous est dans cette partie
          await ouvrirClasse(c.code);
          dire("demandes-etat", "");
          dire("eleves-etat", d.nom + " fait maintenant partie de la classe et voit les mêmes élèves que vous.");
        } catch (err) { if (!MESSAGES[err.code]) console.error(err); dire("demandes-etat", message(err), true); afficherDemandes(); }
      };
      non.onclick = async () => {
        oui.disabled = non.disabled = true;
        try { await Prof.refuser(c.code, d.uid); await afficherDemandes(); dire("demandes-etat", "Demande de " + d.nom + " refusée."); }
        catch (err) { console.error(err); dire("demandes-etat", message(err), true); oui.disabled = non.disabled = false; }
      };
      actions.append(oui, non);
      li.append(texte, actions);
      ul.appendChild(li);
    });
  }

  // ---------- Réglages : renommer, changer de matière, les profs de la classe, quitter, supprimer ----------
  const nomEquipier = (c, uid) => ((c.equipe || {})[uid] || {}).nom || "un collègue";
  function remplirReglages(fiche) {
    $("champ-modif-classe").value = courante.nom;
    $("champ-modif-ecole").value = courante.ecole;
    $("champ-modif-prof").value = fiche.nom || "";
    $("champ-modif-matiere").value = fiche.matiere || "";
    dire("modifier-etat", "");
    dire("profs-etat", "");
    afficherProfs();
  }
  // La liste des profs : le responsable en premier (celui qui a créé la classe, ou le plus ancien s'il est parti)
  function afficherProfs() {
    const c = courante, profs = c.profs || [], moi = moiUid(), responsable = responsableDe(c);
    const liste = $("liste-profs");
    liste.innerHTML = "";
    profs.forEach((uid, i) => {
      const e = (c.equipe || {})[uid] || {};
      const li = creer("li", "prof-equipier");
      const texte = creer("p", "prof-equipier-texte");
      texte.append(creer("b", "", e.nom || "Prof"), " · " + (e.matiere ? nomCourt(e.matiere) : "autre matière"));
      const precisions = [uid === moi ? "vous" : "", i === 0 && profs.length > 1 ? "responsable de la classe" : ""].filter(Boolean);
      if (precisions.length) texte.append(creer("span", "prof-equipier-moi", " (" + precisions.join(", ") + ")"));
      li.appendChild(texte);
      if (responsable && uid !== moi) {
        const actions = creer("div", "demande-actions");
        const nommer = creer("button", "prof-outil", "Nommer responsable");
        nommer.type = "button";
        nommer.setAttribute("aria-label", "Nommer " + (e.nom || "ce collègue") + " responsable de la classe");
        nommer.onclick = () => nommerResponsable(uid);
        const b = creer("button", "prof-outil", "Retirer");
        b.type = "button";
        b.setAttribute("aria-label", "Retirer " + (e.nom || "ce collègue") + " de la classe");
        b.onclick = () => retirerCollegue(uid);
        actions.append(nommer, b);
        li.appendChild(actions);
      }
      liste.appendChild(li);
    });
    $("profs-regle").hidden = profs.length < 2;
    $("profs-regle").textContent = "Tous les profs de la classe voient les mêmes élèves. Le responsable accepte les demandes, peut retirer un collègue, nommer un autre responsable et supprimer la classe ; s'il la quitte, le plus ancien de ses collègues prend sa place.";
    const pleine = profs.length >= PROFS_MAX;
    $("inviter-texte").textContent = pleine
      ? "La classe a " + PROFS_MAX + " profs, le maximum."
      : "Un collègue peut suivre cette classe avec vous. Envoyez-lui le message à copier : le lien ouvre son espace prof avec le code de la classe, et il envoie sa demande. " +
        (responsable ? "Vous l'acceptez ici, en haut de la classe." : nomEquipier(c, profs[0]) + ", responsable de la classe, l'accepte.");
    $("bouton-inviter").hidden = pleine;
    // Quitter : seulement s'il reste un autre prof (le dernier supprime la classe) ; supprimer : le responsable seul
    $("zone-quitter").hidden = profs.length < 2;
    $("quitter-texte").textContent = responsable
      ? "Vous ne verrez plus les élèves de cette classe. " + nomEquipier(c, profs[1]) + " en devient responsable."
      : "Vous ne verrez plus les élèves de cette classe. Pour revenir, vous enverrez une nouvelle demande.";
    $("zone-supprimer").hidden = !responsable;
    $("supprimer-texte").textContent = "Les élèves en sont retirés et leur résumé est effacé. Leur progression personnelle ne change pas." +
      (profs.length > 1 ? " Vos collègues ne verront plus la classe non plus." : "");
  }
  // Le message à envoyer à un collègue (e-mail, messagerie de l'école)
  $("bouton-inviter").addEventListener("click", async () => {
    const texte = "Bonjour,\n\nPour suivre avec moi la classe « " + courante.nom + " » sur Opticonversion :\n" +
      "1. Ouvrez " + new URL("prof.html", location.href).href + "#rejoindre-" + courante.code + " et connectez-vous (le compte est gratuit).\n" +
      "2. Écrivez votre nom et votre matière, puis « Demander à rejoindre ». Le code de la classe est " + courante.code + ".\n\n" +
      "Dès que la demande est acceptée, vous voyez les mêmes élèves que moi, thème par thème.";
    try { await navigator.clipboard.writeText(texte); dire("profs-etat", "Message copié : collez-le dans un e-mail à votre collègue."); }
    catch (e) { dire("profs-etat", "Copie impossible ici. Dites à votre collègue de choisir « Rejoindre un collègue » dans son espace prof, avec le code " + courante.code + ".", true); }
  });
  async function retirerCollegue(uid) {
    const nom = nomEquipier(courante, uid);
    if (!(await confirmer("Retirer " + nom + " de la classe ?", nom + " ne verra plus les élèves de cette classe et ne pourra plus la rejoindre, sauf accord d'Opticonversion.", "Retirer"))) return;
    try {
      await Prof.retirerCollegue(courante.code, uid);
      classes = await Prof.classes();
      await ouvrirClasse(courante.code);
      dire("profs-etat", nom + " ne fait plus partie de la classe.");
    } catch (err) {
      console.error(err);
      dire("profs-etat", message(err), true);
    }
  }
  // Passer la main : le collègue devient responsable, le prof reste dans la classe
  async function nommerResponsable(uid) {
    const nom = nomEquipier(courante, uid);
    if (!(await confirmer("Nommer " + nom + " responsable ?", nom + " acceptera les demandes de vos collègues et pourra retirer un prof ou supprimer la classe. Vous restez dans la classe et voyez toujours les mêmes élèves.", "Nommer", true))) return;
    try {
      await Prof.nommerResponsable(courante.code, uid);
      classes = await Prof.classes();
      await ouvrirClasse(courante.code);
      dire("profs-etat", nom + " est maintenant responsable de la classe.");
    } catch (err) {
      console.error(err);
      dire("profs-etat", message(err), true);
    }
  }
  $("bouton-quitter-classe").addEventListener("click", async () => {
    if (!(await confirmer("Quitter la classe « " + courante.nom + " » ?", $("quitter-texte").textContent, "Quitter"))) return;
    $("bouton-quitter-classe").disabled = true;
    try {
      await Prof.quitterClasse(courante.code);
      courante = null;
      history.replaceState(null, "", location.pathname);
      partie = "eleves";
      await charger();
    } catch (err) {
      console.error(err);
      dire("profs-etat", message(err), true);
    } finally {
      $("bouton-quitter-classe").disabled = false;
    }
  });
  $("form-modifier").addEventListener("submit", async e => {
    e.preventDefault();
    try {
      await Prof.modifierClasse(courante.code, { nom: $("champ-modif-classe").value, ecole: $("champ-modif-ecole").value, nomProf: $("champ-modif-prof").value, matiere: $("champ-modif-matiere").value });
      classes = await Prof.classes();
      ouverture = null;          // la matière a pu changer : elle redevient l'épreuve affichée
      await ouvrirClasse(courante.code);
      dire("modifier-etat", "Enregistré.");
    } catch (err) {
      if (!MESSAGES[err.code]) console.error(err);
      dire("modifier-etat", message(err), true);
    }
  });
  $("bouton-supprimer-classe").addEventListener("click", async () => {
    const n = eleves.length;
    if (!(await confirmer("Supprimer la classe « " + courante.nom + " » ?", (n ? pluriel(n, "élève") + " en " + (n > 1 ? "sont retirés" : "est retiré") + " et leur résumé est effacé. " : "") +
      "Le QR code ne marchera plus. C'est définitif.", "Supprimer"))) return;
    $("bouton-supprimer-classe").disabled = true;
    try {
      await Prof.supprimerClasse(courante.code);
      courante = null;
      history.replaceState(null, "", location.pathname);
      partie = "eleves";
      await charger();
    } catch (err) {
      console.error(err);
      dire("modifier-etat", message(err), true);
    } finally {
      $("bouton-supprimer-classe").disabled = false;
    }
  });

  const fenetre = $("fenetre-confirmer");
  // doux : un geste qui n'efface rien (nommer un responsable) ; le bouton n'est alors pas rouge
  function confirmer(titre, texte, bouton, doux) {
    $("confirmer-titre").textContent = titre;
    $("confirmer-texte").textContent = texte;
    $("confirmer-oui").textContent = bouton;
    $("confirmer-oui").classList.toggle("danger", !doux);
    fenetre.returnValue = "";
    fenetre.showModal();
    return new Promise(fini => fenetre.addEventListener("close", () => fini(fenetre.returnValue === "oui"), { once: true }));
  }

  // Une adresse prof.html#CODE ouverte alors que la page est déjà affichée : on montre cette classe
  window.addEventListener("hashchange", () => {
    if (/^#rejoindre-/i.test(location.hash) && window.compteUid) { charger(); return; }
    const a = lireAdresse();
    if (!classes.some(c => c.code === a.code)) return;
    if (!courante || courante.code !== a.code) { partie = a.partie || "eleves"; ouvrirClasse(a.code); }
    else montrerPartie(a.partie || "eleves");
  });

  // ---------- Connexion ----------
  window.addEventListener("compte-change", () => {
    if (!garde || garde.uid !== window.compteUid) { garde = null; if (window.compteUid) montrer("chargement"); }
    charger();
  });
  setTimeout(() => {
    if (garde && window.compteUid === undefined) dire("eleves-etat", "Connexion impossible pour le moment. Voici les chiffres de votre dernière visite.", true);
    if (!$("prof-chargement").hidden && window.compteUid === undefined) {
      dire("prof-chargement-texte", "La connexion est indisponible pour le moment. L'espace prof a besoin d'internet.");
    }
  }, 10000);
  // Retour sur la page après un moment (autre onglet, ordinateur réveillé) : les élèves ont pu avancer
  let dernierRetour = Date.now();
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden || !courante || exemple || !connecte() || Date.now() - dernierRetour < 60000) return;      // l'exemple reste affiché
    dernierRetour = Date.now();
    const rendre = retenirMain();
    await ouvrirClasse(courante.code);
    rendre();
    await seriesEnCours;          // les séries arrivent après le tableau
    rendre();
  });
  // La classe est refaite en entier : de quoi rendre la main au même élément (même partie, même genre, même texte).
  // Sinon, au retour d'un lien ouvert dans un autre onglet, le clavier et le lecteur d'écran repartent du haut de la page.
  function retenirMain() {
    const a = document.activeElement, zone = a && a.parentElement && a.parentElement.closest("[id]");
    if (!zone || !$("prof-classe").contains(a)) return () => {};
    const pareils = z => [...z.querySelectorAll(a.tagName)].filter(x => x.textContent === a.textContent);
    const rang = pareils(zone).indexOf(a);
    return () => {
      if (document.activeElement && document.activeElement !== document.body) return;      // la main n'a pas été perdue
      const z = $(zone.id), b = a.id ? $(a.id) : z && pareils(z)[rang];
      if (b && !b.disabled && b.offsetParent) b.focus({ preventScroll: true });
    };
  }

  // ---------- Au démarrage : la dernière classe vue, sans attendre la connexion ----------
  garde = lireGarde();
  if (garde && garde.classes.length && !/^#rejoindre-/i.test(location.hash)) {
    const a = lireAdresse(), c = garde.classes.find(x => x.code === a.code) || (a.code ? null : garde.classes[0]);
    if (c && garde.par[c.code] && garde.par[c.code].eleves) { classes = garde.classes; partie = a.partie || "eleves"; ouvrirClasse(c.code); }
  }
  // Personne n'est connecté dans ce navigateur : le compte à créer et l'exemple tout de suite, sans attendre la connexion
  if (!garde && !lireNavigateur()) montrer("deconnecte");
  Fond.pret();
})();
