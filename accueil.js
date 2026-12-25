// =====================================================================
// ACCUEIL (index.html) : cartes d'épreuve, chiffres, premiers pas, séance du jour, sujet blanc.
// Chargé en defer juste après rythme.js : tous les scripts de l'accueil sont en defer, la page
// s'affiche donc avant le téléchargement des questions, et l'ordre d'exécution reste le même
// (épreuves, questions, sujets, coffre, essentiel, rythme, accueil, puis banc, vivant…, compte).
// =====================================================================
// Les séries du prof de sa classe pas encore faites, tout en haut, avant tout (series.js ; rien sans compte ni classe)
if (typeof Series !== "undefined") Series.afficherAFaire(document.getElementById("a-faire-accueil"), { page: "qcm.html" });
// Le sujet blanc des outils : le bouton ouvre ou referme le choix des matières
{
  const b = document.getElementById("examen-ouvrir"), choix = document.getElementById("examen-matieres");
  // Une matière sans sujet est retirée ; la durée suit la règle de examen.js (minutesSujet) :
  // 2 min par QCM, 3 min par calcul, arrondi aux 5 minutes au-dessus
  choix.querySelectorAll("a[data-epreuve]").forEach(a => {
    const s = Catalogue.sujets(a.dataset.epreuve)[0];
    if (!s) { a.remove(); return; }
    const qs = Catalogue.questionsDuSujet(s.id);
    const min = Math.ceil(qs.reduce((t, q) => t + (q.type === "calcul" || q.type === "pose" ? 3 : 2), 0) / 5) * 5;
    const h = Math.floor(min / 60), m = min % 60;
    a.querySelector("small").textContent = h ? h + " h" + (m ? " " + String(m).padStart(2, "0") : "") : m + " min";
  });
  if (!choix.querySelector("a")) b.closest(".outil-examen").remove();
  b.addEventListener("click", () => {
    const ouvert = choix.hidden;
    choix.hidden = !ouvert;
    b.setAttribute("aria-expanded", String(ouvert));
    if (ouvert) choix.querySelector("a").focus({ preventScroll: true });
  });
}
// Les amis (une demande qui attend, ceux qui ont révisé aujourd'hui) : ce qu'on sait déjà (rythme.js), corrigé à la connexion (tout en bas)
const amisDuDebut = amisConnus();
majAmisRevises(amisDuDebut.revises, amisDuDebut.demandes);
// Première ouverture : l'écran « Cinq questions pour commencer » (rythme.js)
if (document.documentElement.dataset.accueil === "premier") {
  preparerPremiersPas(document.getElementById("premiers-pas"));
  // Le démarrage plein écran (demarrage.js) : DioSL se présente, puis 4 questions. L'écran ci-dessus reste dessous, en secours.
  if (typeof Demarrage !== "undefined") Demarrage.ouvrir();
} else document.querySelector(".demarrage")?.remove();
// Les jours suivants : l'écran de la séance du jour, tant qu'elle n'est ni faite ni passée (rythme.js)
const ecranDuJourMontre = preparerEcranDuJour(document.getElementById("ecran-jour"));
// La phrase du jour du compagnon, dans sa bulle : une seule fois par jour (rythme.js)
if (typeof afficherBulleAccueil === "function") afficherBulleAccueil();
// La salle : le compagnon de l'élève à gauche (celui qui vient de parler, s'il a une bulle), Linouche à droite ; pour qui a
// choisi Linouche, c'est DioSL qui est à droite. Mêmes dessins animés que partout ; sans eux, les images de la page restent.
{
  const ecrit = Object.keys(Coffre.lireJson("progression")).length > 0;
  const poser = (place, qui, visage) => {
    if (!place || place.querySelector("svg")) return;
    const moteur = !qui ? window.DioSL : qui === "renarde" ? window.Linouche : window.Compagnons && Compagnons.existe(qui) ? { creer: (h, o) => Compagnons.creer(qui, h, o) } : null;
    if (!moteur) return;
    place.replaceChildren();
    const d = moteur.creer(place);
    if (d) { if (visage) d.expression(visage, 0); d.tic(true); }
  };
  const mien = compagnon();
  poser(document.getElementById("salle-gauche"), mien, ecrit ? "ravi" : "");
  poser(document.getElementById("salle-droite"), mien === "renarde" ? null : "renarde");
  document.documentElement.removeAttribute("data-perso");
  document.querySelectorAll("#cases-histoire .case[data-epreuve] > i").forEach(i => { if (window.rondMatiere) i.innerHTML = rondMatiere(i.parentNode.dataset.epreuve); });
  // Sur le chemin du mode histoire : le compagnon sur la première case ; s'il y était déjà plus loin, DioSL prend sa place
  if (mien) {
    const cases = document.getElementById("cases-histoire");
    const dessiner = (c, qui) => {
      const moteur = !qui ? window.DioSL : qui === "renarde" ? window.Linouche : window.Compagnons && Compagnons.existe(qui) ? { dessin: n => Compagnons.dessin(qui, n) } : null;
      const img = c && c.querySelector("img");
      if (moteur && img) img.outerHTML = moteur.dessin("ravi");
    };
    dessiner(cases.querySelector('[data-perso="' + mien + '"]'), null);
    dessiner(cases.querySelector('[data-perso=""]'), mien);
  }
}
// Le compagnon choisi dans le profil (DioSL par défaut) est aussi l'objet du banc d'optique
montrerCompagnon(document.querySelector(".hero-diosl img"), "clin-doeil");
// Petit mot d'accueil si l'élève a choisi un pseudo
{ const p = pseudoBulle(); if (p) document.getElementById("salut").textContent = "Content de te revoir, " + p + "."; }
if (typeof QUESTIONS !== "undefined") {
  // Un seul total partout : les questions de « Tous » (comme la page QCM et les cartes), les cas pratiques à part
  const base = Catalogue.ordinaires();
  const nbCasP = Catalogue.cas().length;
  document.getElementById("nb-questions").textContent = base.length + " questions et " + nbCasP + " cas pratiques";
  document.getElementById("outil-qcm").textContent = base.length + " questions corrigées et expliquées, et " + nbCasP + " cas pratiques.";
  document.getElementById("nb-epreuves").textContent = EPREUVES.length;
  const faites = ESSENTIEL.filter(n => etatNotion(n.epreuve, n.theme).maitrisee).length;
  document.getElementById("essentiel-resume").textContent = faites > 0
    ? "Tu maîtrises " + faites + " des " + ESSENTIEL.length + " notions essentielles. Reprends là où tu en étais."
    : "Les " + ESSENTIEL.length + " notions qui tombent le plus souvent, classées par priorité.";
  // Les trois premières notions de l'Essentiel, dans son petit tableau
  document.getElementById("apercu-essentiel").replaceChildren(...ESSENTIEL.slice(0, 3).map(n => {
    const l = Object.assign(document.createElement("span"), { className: "notion", textContent: n.nom || n.theme });
    l.appendChild(Object.assign(document.createElement("small"), { textContent: n.tombe + " sujets sur " + n.sur }));
    return l;
  }));

  // Ta progression : l'essentiel, tous les QCM, et les deux réunis
  {
    // Chaque nombre dit ce qu'il compte. « Tous les QCM » et la maîtrise comptent les mêmes questions que les cartes
    // d'épreuve et la page QCM (hors cas pratiques, comptés à part) ; l'Essentiel compte ses propres questions.
    const bq = bilanQuestions(base);
    const pl = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
    const zoneBarres = document.getElementById("barres-generales");
    const be = bilanQuestions(base.filter(q => estEssentiel(q.epreuve, q.theme)));      // l'Essentiel, parmi ces mêmes questions
    zoneBarres.appendChild(creerBarreProgression(be, { titre: "★ L'essentiel", motPct: "faites",
      detail: be.faites + " faites sur les " + be.total + " questions de l'Essentiel · " + pl(faites, "notion maîtrisée") + " sur " + ESSENTIEL.length }));
    zoneBarres.appendChild(creerBarreProgression(bq, { titre: "Tous les QCM", motPct: "faites",
      detail: bq.faites + " faites sur " + bq.total + " questions" + (nbCasP ? " (et " + nbCasP + " cas pratiques)" : "") }));
    zoneBarres.appendChild(creerBarreProgression({ total: bq.total, faites: bq.reussies, reussies: bq.reussies }, {
      titre: "Niveau de maîtrise", motPct: "réussies",
      aria: "Niveau de maîtrise : " + Math.round(bq.reussies / bq.total * 100) + " %, " + bq.reussies + " questions réussies sur " + bq.total,
      detail: bq.faites === 0
        ? "Les questions que tu sais : réussies à ta dernière tentative. Lance-toi avec l'essentiel !"
        : bq.reussies + " réussies sur ces " + bq.total + " questions, à ta dernière tentative"
    }));
  }

  // Révision espacée : les questions ratées reviennent au bon moment
  const dues = questionsARevoir().length;

  // Élève qui revient : le haut de page propose directement la suite
  {
    const deja = bilanQuestions(base).faites;            // même total que les barres : hors cas
    if (deja > 0) {
      const principale = document.getElementById("action-principale");
      const secondaire = document.getElementById("action-secondaire");
      const prochaine = ESSENTIEL.find(n => !etatNotion(n.epreuve, n.theme).maitrisee);
      const lienNotion = n => "qcm.html#" + n.epreuve + "/" + encodeURIComponent(n.theme);
      document.getElementById("accroche").textContent = "Tu as déjà fait " + deja + " question" + (deja > 1 ? "s" : "") + " sur " + base.length +
        (dues > 0 ? ", et " + dues + (dues > 1 ? " sont à revoir" : " est à revoir") + " aujourd'hui." : ".");
      // Élève qui a déjà commencé : sa progression remonte juste sous le haut de page,
      // et la présentation du site ne sert plus qu'aux nouveaux venus.
      document.getElementById("atouts").hidden = true;
      document.getElementById("bloc-progression").hidden = false;
      // Haut de page compact : un titre court, la suite à faire tout de suite visible
      const pseudo = pseudoBulle();
      document.querySelector(".hero").classList.add("hero-retour");
      document.getElementById("salut").textContent = "Content de te revoir";
      // Ta séance du jour (rythme.js) : la seule grande action du haut de page. Les boutons et la phrase
      // d'accueil des nouveaux venus sont cachés (.hero-retour), les outils passent en dessous, plus discrets.
      // Tant que l'écran de la séance du jour est là, la carte attend : elle ne doit pas « montrer » une invitation cachée
      if (!ecranDuJourMontre) afficherCarteJour(document.getElementById("jour"));
      // Le titre et la ligne sous le titre, selon le jour (recalculés après « Passer pour aujourd'hui », rythme.js) :
      // séance faite → « Séance faite, Léa. » ; passée → « À demain, Léa. » ; sinon « On continue, Léa ? ».
      // La ligne ne propose que les questions à revoir, en lien discret : la séance a son seul bouton dans la carte du jour.
      window.majHautAccueil = () => {
        const a = calculerRythme().aujourdhui, ligne = document.getElementById("ligne-action");
        const [mot, fin] = a.atteint ? ["Séance faite", "."] : seancePassee() ? ["À demain", "."] : ["On continue", "\u00a0?"];
        ecrireTitreSalut(document.querySelector(".hero h1"), mot, pseudo, fin);
        ligne.innerHTML = "";
        if (dues > 0) {
          const lien = document.createElement("a");
          lien.href = "qcm.html#a-revoir";
          lien.innerHTML = '<span class="ico i-calendrier" aria-hidden="true"></span><span></span>';
          lien.lastChild.textContent = dues + (dues > 1 ? " questions à revoir aujourd'hui" : " question à revoir aujourd'hui");
          ligne.appendChild(lien);
        }
        ligne.hidden = !dues;
      };
      majHautAccueil();
      if (dues > 0) {
        principale.innerHTML = '<span class="ico i-calendrier" aria-hidden="true"></span> ';
        principale.append("Réviser mes " + dues + " question" + (dues > 1 ? "s" : "") + " du jour");
        principale.href = "qcm.html#a-revoir";
        if (prochaine) { secondaire.textContent = "Continuer : " + prochaine.theme; secondaire.href = lienNotion(prochaine); }
      } else if (prochaine) {
        principale.textContent = "Continuer : " + prochaine.theme;
        principale.href = lienNotion(prochaine);
      } else {
        // Tout l'essentiel est maîtrisé et rien à revoir : place au reste du programme
        principale.textContent = "Faire un QCM";
        principale.href = "qcm.html";
        secondaire.hidden = true;
      }
    } else if (document.documentElement.dataset.accueil === "retour") {
      // Aucune question comptée ici (seulement de l'entraînement, par exemple) : l'accueil des nouveaux, pas celui qu'index.html prévoyait
      delete document.documentElement.dataset.accueil;
      document.querySelector(".hero").classList.remove("hero-retour");
      document.querySelectorAll(".hero h1 > :is(.r1, .r2)").forEach(x => x.remove());
    }
  }
  const prochaine = prochaineRevision();
  // L'élève qui a déjà répondu a sa séance du jour (questions à revoir comprises) : pas de carte en double
  const dejaPropose = bilanQuestions(QUESTIONS).faites > 0;
  if ((dues > 0 || prochaine) && !dejaPropose) {
    const carte = document.getElementById("carte-revoir");
    carte.hidden = false;
    if (dues > 0) {
      document.getElementById("revoir-titre").textContent = dues + (dues > 1 ? " questions à revoir aujourd'hui" : " question à revoir aujourd'hui");
      document.getElementById("revoir-texte").textContent = "Des questions que tu avais ratées. Réussie, une question revient de plus en plus tard (3, 7, 14 puis 30 jours) ; ratée, dès le lendemain.";
    } else {
      const j = new Date(prochaine.j + "T12:00:00");
      const demain = jourLocal(1) === prochaine.j;
      document.getElementById("revoir-titre").textContent = "Rien à revoir aujourd'hui";
      document.getElementById("revoir-texte").textContent = "Prochaine révision " + (demain ? "demain" : "le " + j.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })) +
        " : " + prochaine.nombre + (prochaine.nombre > 1 ? " questions." : " question.");
      carte.href = "qcm.html";
      carte.querySelector(".fleche").textContent = "";
    }
  }

  // « Reprendre » (la dernière série laissée en cours) et les missions du jour (rythme.js), juste sous la salle.
  // Rien pour un nouveau venu.
  if (ecranDuJourMontre || !document.getElementById("jour").hidden) {
    const reprise = creerCarteReprise();
    document.getElementById("suite-jour").prepend(...(reprise ? [reprise] : []), creerMissions({}));
  }

  // Une carte par épreuve, qui ouvre directement son QCM. Même ordre que la page QCM et l'examen blanc :
  // ce qui rapporte le plus d'abord (U5 coef 6, U3 coef 5, U42, U43, puis U41 en CCF).
  // Le nombre de questions est celui de « Tous » sur la page QCM ; les cas pratiques sont comptés en cas.
  const liste = document.getElementById("liste-epreuves");
  const ORDRE = ["U5", "U3", "U42", "U43", "U41"], rang = e => (ORDRE.includes(e.code) ? ORDRE.indexOf(e.code) : ORDRE.length);
  EPREUVES.slice().sort((x, y) => rang(x) - rang(y)).forEach(e => {
    const ordinaires = Catalogue.ordinaires(e.code);
    const nb = ordinaires.length, nbCas = Catalogue.cas(e.code).length;
    const a = document.createElement("a");
    a.className = "epreuve";
    a.dataset.epreuve = e.code;
    a.href = "qcm.html#" + e.code;
    a.innerHTML = '<h3 class="nom"></h3><span class="complet"></span><span class="info"></span><span class="poids"></span>';
    // Un seul système de noms : Vision, Éco, OGP, ETSO, Maths (comme les choix de séance), le nom complet dessous, puis
    // les questions (nouveau venu) ou la progression (élève qui a commencé), et en bas le code U avec le coefficient.
    // L'icône de la matière est posée au-dessus par icones-matieres.js.
    const m = MATIERES_SEANCE.find(x => x[0] === e.code);
    a.querySelector(".nom").textContent = m ? m[1] : e.nom;
    a.querySelector(".complet").textContent = m ? m[2] : e.nom;
    const bilan = bilanQuestions(ordinaires), info = a.querySelector(".info");
    info.innerHTML = nb + ' questions<span class="grand-ecran"></span>';
    if (nbCas) info.lastChild.textContent = " · " + nbCas + (nbCas > 1 ? " cas pratiques" : " cas pratique");
    // « coef 6 » ou « CCF », la fin de la ligne d'infos de l'épreuve (epreuves.js)
    a.querySelector(".poids").innerHTML = '<span class="grand-ecran">' + e.code + " · </span>" + String(e.detail || "").split(" · ").pop();
    if (dejaPropose) {
      a.classList.add("commencee");
      info.replaceWith(creerBarreProgression(bilan, { petite: true }));
      a.insertAdjacentHTML("beforeend", '<span class="compte-court" aria-hidden="true">' + bilan.faites + " / " + bilan.total + "</span>");
    }
    liste.appendChild(a);
  });
}

// Mes amis : sous la salle, une ligne quand il s'est passé quelque chose (« Lina a révisé aujourd'hui », une demande
// reçue), d'après l'aperçu de compte.js (gardé 5 minutes). Rien à dire : pas de ligne. Jamais de chiffre ni de rang.
// compte.js est chargé après ce fichier : son événement arrive ensuite.
// Connue à l'ouverture, elle est au-dessus des missions ; apprise ensuite, elle va dessous : rien n'est poussé sous le doigt.
function afficherCarteAmis(a, apres) {
  const suite = document.getElementById("suite-jour"), missions = suite.querySelector(".missions"), ancienne = suite.querySelector(".carte-amis");
  const phrase = a.demandes ? (a.demandes > 1 ? a.demandes + " demandes d'ami t'attendent" : "Une demande d'ami t'attend") : phraseAmisRevises(a.revises);
  if (!phrase || document.querySelector(".hero:not([hidden]) .jour-amis:not([hidden])")?.offsetParent) { ancienne?.remove(); return; }
  const carte = document.createElement("a");
  carte.className = "carte-amis" + (a.demandes ? " attente" : "");
  carte.href = "amis.html";
  carte.innerHTML = '<span class="carte-amis-visages" aria-hidden="true"></span><b></b><span class="fleche" aria-hidden="true"></span>';
  const visages = carte.querySelector(".carte-amis-visages");
  if (a.demandes || !(a.visages || []).length) visages.innerHTML = '<span class="ico i-main"></span>';
  else a.visages.forEach(v => {
    const img = document.createElement("img"), connu = v.avatar || "clin-doeil";
    let src = null;
    try { if (v.portee && window.Montures) src = Montures.srcFixe(connu === "clin-doeil" ? null : connu, connu === "clin-doeil" ? connu : "bouche-fermee", v.portee); } catch (e) {}
    img.src = src || (connu === "clin-doeil" ? "img/nounours-clin-doeil.svg" : "img/avatar-" + connu + ".svg"); img.alt = ""; img.width = 44; img.height = 44;
    visages.appendChild(img);
  });
  carte.querySelector("b").textContent = phrase.replace(/\.$/, "");
  if (ancienne) ancienne.replaceWith(carte);
  else if (!missions) suite.prepend(carte);
  else if (apres) missions.after(carte);
  else missions.before(carte);
}
afficherCarteAmis(amisDuDebut);
window.addEventListener("compte-change", e => {
  if (!e.detail.uid || !window.Amis) { majAmisRevises([]); afficherCarteAmis({}); return; }
  Amis.apercu({ revises: true }).then(a => {
    // Rien de connu à l'ouverture : pas de ligne ajoutée après coup dans la planche (elle grandirait), seulement la carte, plus bas
    if (amisDuDebut.demandes || (amisDuDebut.revises || []).length) majAmisRevises(a.revises, a.demandes);
    afficherCarteAmis(a, true);
    if (window.Montures && Montures.manque((a.visages || []).map(v => v.portee))) Montures.charger().then(la => { if (la) afficherCarteAmis(a, true); });
  }).catch(err => console.error(err));
});

// En septembre-octobre, à un élève de 1re année : « Tu passes en 2e année ? » (essentiel.js), en haut de la page
proposerPassage(document.querySelector("main"));

// La page est remplie : elle se montre (data-attente, index.html). « Passer pour aujourd'hui » touché avant est joué maintenant.
{ const passer = document.getElementById("ecran-jour-passer"); if (passer && "attend" in passer.dataset) passer.click(); }
Fond.pret();
