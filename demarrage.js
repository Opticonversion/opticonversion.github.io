// =====================================================================
// Démarrage plein écran de l'accueil (index.html), pour le nouvel élève seulement (html[data-accueil="premier"] :
// aucune réponse, pas de compte, rien de passé). Plan validé par David le 10 déc. 2026, maquette
// notes/maquettes/demarrage-duolingo.html. L'élève qui revient et les robots d'indexation voient l'accueil habituel.
//
// Deux écrans où DioSL se présente, puis 4 questions, une par écran : l'année, la date des écrits (sautée pour
// « Déjà opticien »), combien de questions par jour, la matière. Puis la première série de 5 questions, sans compte
// (qcm.html#premiers-pas/U5). Chaque réponse est enregistrée tout de suite, comme dans le profil (où elle se change).
// « Je connais le site » = l'ancien « Passer » de l'écran #premiers-pas (rythme.js, preparerPremiersPas), qui reste
// en dessous et sert aussi de secours si ce fichier ne se charge pas.
// =====================================================================
const Demarrage = (function () {
  // Les années : mêmes valeurs que la liste du profil (compte.html, champ-annee)
  const ANNEES = [["1re année de BTS", "1re année de BTS"], ["2e année de BTS", "2e année de BTS"], ["Je redouble", "Je repasse le BTS"],
    ["Déjà opticien, je révise", "Déjà opticien"]];
  const RYTHMES = { 5: "Tranquille", 10: "Régulier", 20: "Intensif" };

  // La session du BTS d'un élève (de septembre à août), d'après son année : la 1re année passe l'année d'après
  function sessionCourante() { const d = rythmeMidi(0); return d.getMonth() >= 8 ? d.getFullYear() + 1 : d.getFullYear(); }
  function sessionDe(annee) { return sessionCourante() + (String(annee).startsWith("1re") ? 1 : 0); }
  // Ce que dit DioSL de la date : le jour exact s'il est officiel (ECRITS_BTS, rythme.js), sinon la mi-mai, annoncée comme telle
  function phraseDate(session) {
    const officielle = ECRITS_BTS[session];
    const debut = new Date((officielle || session + "-05-11") + "T12:00:00"), jours = Math.round((debut - rythmeMidi(0)) / 864e5);
    if (jours < 1) return "Les écrits " + session + " ont déjà commencé.";
    if (officielle) return "Tes écrits commencent le " + debut.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ". Dans " + jours + " jours.";
    const mois = Math.max(1, Math.round(jours / 30.4));
    return "Tes écrits : vers la mi-mai " + session + ", dans environ " + mois + " mois. La date officielle sort plus tard.";
  }

  function ouvrir() {
    if (typeof DioSL === "undefined" || document.querySelector(".demarrage")) return false;
    let demandee = "";
    try { demandee = (new URLSearchParams(location.search).get("matiere") || "").toUpperCase(); } catch (e) {}
    const choix = { annee: lireProfil().annee || "", session: null, objectif: 0, matiere: matiereSeance(demandee) || "" };

    const fond = document.createElement("div");
    fond.className = "demarrage";
    fond.setAttribute("role", "dialog");
    fond.setAttribute("aria-modal", "true");
    fond.setAttribute("aria-label", "Bienvenue sur Opticonversion");
    fond.innerHTML =
      '<div class="dm-colonne">' +
        '<div class="dm-haut" hidden><button type="button" class="dm-retour" aria-label="Écran précédent">' +
          '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '<div class="dm-barre" role="progressbar" aria-label="Questions" aria-valuemin="0"><i></i></div></div>' +
        '<div class="dm-scene"><p class="bulle-diosl" aria-live="polite"></p><div class="dm-ourson"></div></div>' +
        '<fieldset class="dm-options" tabindex="-1" hidden><legend class="visuellement-cache"></legend></fieldset>' +
        '<div class="dm-pied"><button type="button" class="bouton bouton-grand dm-continuer">Continuer</button><p class="dm-liens" hidden>' +
          '<a href="compte.html">J\'ai déjà un compte</a><span aria-hidden="true">·</span><button type="button" class="dm-connais">Je connais le site</button></p></div>' +
      "</div>";
    document.body.appendChild(fond);
    document.documentElement.classList.add("demarrage-ouvert");
    const $ = s => fond.querySelector(s);
    const scene = $(".dm-scene"), options = $(".dm-options"), continuer = $(".dm-continuer"), barre = $(".dm-barre");
    const ourson = DioSL.creer($(".dm-ourson"), { bulle: $(".bulle-diosl") });
    ourson.tic(true);

    // Les écrans, dans l'ordre. question : la liste des choix [valeur, texte, petit mot] et la clé du choix
    const ECRANS = [
      { id: "bonjour", texte: "Moi, c'est DioSL. On révise ton BTS OL ensemble.", geste: () => ourson.arrive().then(ourson.coucou), liens: true },
      { id: "intro", texte: "Quatre questions, puis ta première série.", geste: () => ourson.remonterLunettes() },
      { id: "annee", cle: "annee", texte: "Tu es en quelle année ?", liste: () => ANNEES.map(([v, t]) => [v, t]) },
      { id: "date", cle: "session", saute: () => choix.annee.startsWith("Déjà opticien"), texte: () => phraseDate(choix.session === "?" ? sessionDe(choix.annee) : choix.session),
        liste: () => { const s = sessionCourante(); return [[s, "Mai " + s], [s + 1, "Mai " + (s + 1)], ["?", "Je ne sais pas encore"]]; } },
      { id: "objectif", cle: "objectif", texte: "Combien de questions par jour ?", liste: () => OBJECTIFS.map(n => [n, n + " par jour", RYTHMES[n]]) },
      { id: "matiere", cle: "matiere", texte: "On commence par quelle matière ?",
        liste: () => [["", SANS_MATIERE, "une question par matière"], ...MATIERES_SEANCE.map(([c, court, complet]) => [c, court, complet])] }
    ];
    const questions = () => ECRANS.filter(e => e.cle && !(e.saute && e.saute()));
    let n = 0;

    function majContinuer(e) {
      const v = e.cle ? choix[e.cle] : true;
      continuer.disabled = e.cle && (v === null || v === 0 || (v === "" && e.cle !== "matiere"));
      continuer.textContent = e.id === "matiere" ? "Commencer ma série" : "Continuer";
    }
    function montrer(sens) {
      const e = ECRANS[n];
      const qs = questions(), k = qs.indexOf(e);
      fond.dataset.ecran = e.id;
      scene.classList.toggle("petit", !!e.cle);
      $(".dm-haut").hidden = !e.cle && n === 0;
      $(".dm-barre").hidden = !e.cle;
      $(".dm-liens").hidden = !e.liens;
      if (e.cle) {
        barre.firstChild.style.width = Math.round(((k + 1) / qs.length) * 100) + "%";
        barre.setAttribute("aria-valuemax", qs.length);
        barre.setAttribute("aria-valuenow", k + 1);
        barre.setAttribute("aria-valuetext", "Question " + (k + 1) + " sur " + qs.length);
      }
      // La date : celle de l'année choisie, cochée d'avance
      if (e.id === "date" && choix.session === null) choix.session = sessionDe(choix.annee);
      const texte = typeof e.texte === "function" ? e.texte() : e.texte;
      options.hidden = !e.cle;
      options.querySelectorAll("label").forEach(l => l.remove());
      if (e.cle) {
        options.querySelector("legend").textContent = texte;
        e.liste().forEach(([valeur, libelle, mot]) => {
          const l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
          i.type = "radio";
          i.name = "dm-" + e.cle;
          i.value = String(valeur);
          i.checked = String(choix[e.cle]) === String(valeur);
          s.className = "dm-libelle";
          s.textContent = libelle;
          l.append(i, s);
          if (mot) l.appendChild(Object.assign(document.createElement("small"), { textContent: mot }));
          i.addEventListener("change", () => choisir(e, valeur));
          options.appendChild(l);
        });
      }
      majContinuer(e);
      fond.classList.remove("dm-entre", "dm-recule");
      void fond.offsetWidth;
      fond.classList.add(sens < 0 ? "dm-recule" : "dm-entre");
      ourson.dire(texte);
      if (e.geste) e.geste();
      // Le focus : sur la question (le lecteur d'écran lit la légende ; rien ne paraît choisi d'avance), ou sur « Continuer »
      (e.cle ? options : continuer).focus({ preventScroll: true });
    }
    function choisir(e, valeur) {
      if (e.cle === "annee") {
        choix.annee = valeur;
        choix.session = null;                       // la date suivra la nouvelle année
        enregistrerProfil(Object.assign(lireProfil(), { annee: valeur }));
        if (typeof noterAnneeRepondue === "function") noterAnneeRepondue();
      } else if (e.cle === "session") {
        choix.session = valeur === "?" ? "?" : Number(valeur);
        // Une autre session que celle de l'année choisie : l'année suit (1re ↔ 2e année seulement)
        const a = choix.annee, s = choix.session;
        if (s !== "?" && s !== sessionDe(a) && (a.startsWith("1re") || a.startsWith("2e"))) {
          choix.annee = s === sessionCourante() ? "2e année de BTS" : "1re année de BTS";
          enregistrerProfil(Object.assign(lireProfil(), { annee: choix.annee }));
        }
        if (s !== "?") ourson.dire(phraseDate(s));
      } else if (e.cle === "objectif") {
        choix.objectif = Number(valeur);
        choisirObjectif(choix.objectif);
        // L'objectif est choisi aujourd'hui : la carte du jour de l'accueil ne le redemandera pas (rythme.js)
        try { localStorage.setItem("objectif-choisi-le", rythmeCle(rythmeMidi(0))); } catch (err) {}
      } else if (e.cle === "matiere") {
        choix.matiere = valeur;
      }
      majContinuer(e);
    }
    function suivant(sens) {
      do n += sens; while (ECRANS[n] && ECRANS[n].saute && ECRANS[n].saute());
      if (n < 0) { n = 0; return; }
      if (n >= ECRANS.length) { location.href = "qcm.html#premiers-pas" + (choix.matiere ? "/" + choix.matiere : ""); return; }
      montrer(sens);
    }
    continuer.addEventListener("click", () => { if (!continuer.disabled) suivant(1); });
    $(".dm-retour").addEventListener("click", () => suivant(-1));
    // « Je connais le site » : l'accueil habituel (le « Passer » de rythme.js, qui ne revient plus)
    $(".dm-connais").addEventListener("click", () => {
      ourson.arreter();
      fond.remove();
      document.documentElement.classList.remove("demarrage-ouvert");
      const passer = document.getElementById("premiers-passer");
      if (passer) passer.click();
    });
    // Entrée sur un choix : on continue (comme le bouton)
    options.addEventListener("keydown", ev => { if (ev.key === "Enter" && !continuer.disabled) { ev.preventDefault(); suivant(1); } });
    montrer(1);
    return true;
  }
  return { ouvrir };
})();
