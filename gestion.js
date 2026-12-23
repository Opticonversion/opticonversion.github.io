// ---------- Page de gestion de David (gestion.html, hors menu) ----------
// Affichage seul. L'accès à Firestore est dans compte.js (window.Gestion). Seul le compte Opticonversion
// (opticonversion.bts@gmail.com, adresse vérifiée) peut lister et supprimer les classes : les règles Firestore le
// vérifient aussi, cacher la page ne suffirait pas.
// Depuis le 23 déc. 2026, plus de code prof : tout le monde crée sa classe, et David voit ici le nom de toutes les classes
// et supprime celles qu'il veut. Il répond aussi à la demande d'un collègue à la place d'un responsable absent, nomme un
// autre responsable, retire un prof (jamais le dernier) et débloque un prof retiré (questionnaire du 3 déc. 2026).
// Jamais rien sur les élèves ici.

(() => {
  const $ = id => document.getElementById(id);
  const creer = (balise, classe, texte) => {
    const el = document.createElement(balise);
    if (classe) el.className = classe;
    if (texte !== undefined) el.textContent = texte;
    return el;
  };
  function dire(id, texte, erreur) {
    const el = $(id);
    if (!el) return;
    el.textContent = texte || "";
    el.classList.toggle("erreur", !!erreur);
  }
  const ETATS = ["chargement", "refuse", "admin"];
  const montrer = qui => ETATS.forEach(e => { $("gestion-" + e).hidden = e !== qui; });
  const date = ms => (ms ? new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "");

  // Une question avant ce qui ne se défait pas (fenêtre de la page, comme dans l'espace prof)
  const fenetre = $("fenetre-confirmer");
  function confirmer(titre, texte, bouton, doux) {
    $("confirmer-titre").textContent = titre;
    $("confirmer-texte").textContent = texte;
    $("confirmer-oui").textContent = bouton;
    $("confirmer-oui").classList.toggle("danger", !doux);
    fenetre.returnValue = "";
    fenetre.showModal();
    return new Promise(fini => fenetre.addEventListener("close", () => fini(fenetre.returnValue === "oui"), { once: true }));
  }

  async function charger() {
    if (!window.Gestion) return;
    if (!Gestion.estAdmin()) {
      fiche(false);
      montrer("refuse");
      dire("gestion-refuse-texte", window.compteUid
        ? "Ce compte n'est pas le compte Opticonversion. Déconnecte-toi dans ton profil, puis reconnecte-toi avec le compte Google Opticonversion."
        : "Connecte-toi au site avec le compte Google Opticonversion pour ouvrir cette page.");
      return;
    }
    montrer("admin");
    await lireClasses();
  }

  // ---------- Les classes ----------
  // Nom, école, code, date, profs et demandes : celles qui attendent une réponse d'abord (la plus ancienne demande en tête,
  // plus de 7 jours : signalée), puis les plus récentes.
  const matieres = { U41: "Maths", U42: "OGP", U43: "ETSO", U5: "Vision", U3: "Éco-gestion" };
  const JOUR = 24 * 3600 * 1000, ATTENTE_LONGUE = 7;
  const millis = t => (t && typeof t.toMillis === "function" ? t.toMillis() : Date.now());
  const joursDepuis = t => Math.max(0, Math.floor((Date.now() - millis(t)) / JOUR));
  const plusVieille = c => (c.demandes.length ? Math.min(...c.demandes.map(d => millis(d.cree))) : Infinity);
  const simple = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let classes = [];

  // La carte de l'en-tête : combien de classes, combien de demandes en attente
  function fiche(visible) {
    const f = $("gestion-fiche"), demandes = classes.reduce((n, c) => n + c.demandes.length, 0);
    f.hidden = !visible;
    f.classList.toggle("tableau", visible);
    $("tuile-classes").textContent = classes.length;
    $("tuile-classes-mot").textContent = classes.length > 1 ? "classes" : "classe";
    $("tuile-demandes").textContent = demandes;
    $("tuile-demandes-mot").textContent = (demandes > 1 ? "demandes" : "demande") + " en attente";
  }

  async function lireClasses() {
    try { classes = await Gestion.classes(); }
    catch (e) {
      console.error(e);
      dire("classes-etat", "Impossible de lire les classes. Vérifie ta connexion.", true);
      return;
    }
    classes.sort((a, b) => (plusVieille(a) === plusVieille(b) ? b.cree - a.cree : plusVieille(a) - plusVieille(b)));
    fiche(true);
    $("classes-vide").hidden = classes.length > 0;
    $("zone-chercher").hidden = classes.length < 4;
    afficherClasses();
  }

  async function action(promesse, reussi) {
    try { await promesse(); await lireClasses(); dire("classes-etat", reussi); }
    catch (e) {
      console.error(e);
      await lireClasses();
      dire("classes-etat", "Ça n'a pas marché (réseau coupé, ou la classe a changé entre-temps). Réessaie.", true);
    }
    // La main revient au titre : la case touchée vient d'être refaite
    const t = $("titre-classes");
    t.tabIndex = -1;
    t.focus({ preventScroll: true });
  }
  const outil = (texte, nom, clic, classe) => {
    const b = creer("button", "prof-outil" + (classe ? " " + classe : ""), texte);
    b.type = "button";
    if (nom) b.setAttribute("aria-label", nom);
    b.onclick = () => clic(b);
    return b;
  };

  function caseDemande(c, d) {
    const jours = joursDepuis(d.cree), longue = jours >= ATTENTE_LONGUE;
    const ligne = creer("div", "gestion-demande" + (longue ? " gestion-demande-longue" : ""));
    const texte = creer("p", "", d.nom + (d.matiere ? " (" + (matieres[d.matiere] || d.matiere) + ")" : "") + " demande à suivre cette classe, ");
    texte.append(longue ? creer("b", "", "en attente depuis " + jours + " jours") : jours ? "depuis " + jours + " jour" + (jours > 1 ? "s" : "") : "depuis aujourd'hui", ".");
    const actions = creer("div", "demande-actions");
    actions.append(
      outil("Accepter", "Accepter " + d.nom + " dans « " + c.nom + " »", b => { b.disabled = true;
        action(() => Gestion.accepter(c.code, d.uid), d.nom + " fait maintenant partie de « " + c.nom + " »."); }),
      outil("Refuser", "Refuser " + d.nom + " dans « " + c.nom + " »", async b => {
        if (!(await confirmer("Refuser la demande de " + d.nom + " ?", "Ce prof ne verra pas la classe « " + c.nom + " ».", "Refuser"))) return;
        b.disabled = true;
        action(() => Gestion.refuser(c.code, d.uid), "Demande de " + d.nom + " refusée."); }));
    ligne.append(texte, actions);
    return ligne;
  }

  // Les profs, le responsable en premier
  function listeProfs(c) {
    const profs = c.profs || [], equipe = c.equipe || {}, ul = creer("ul", "gestion-profs");
    const nomDe = uid => (equipe[uid] || {}).nom || "Prof";
    ul.setAttribute("aria-label", "Profs de " + c.nom);
    profs.forEach((uid, i) => {
      const e = equipe[uid] || {}, nom = nomDe(uid);
      const ligne = creer("li", "prof-equipier"), texte = creer("p", "prof-equipier-texte");
      texte.append(creer("b", "", nom), " · " + (e.matiere ? matieres[e.matiere] || e.matiere : "autre matière"));
      if (i === 0 && profs.length > 1) texte.appendChild(creer("span", "prof-equipier-moi", " (responsable)"));
      ligne.appendChild(texte);
      if (profs.length > 1 && !c.fermee) {
        const actions = creer("div", "demande-actions");
        if (i > 0) actions.appendChild(outil("Nommer responsable", "Nommer " + nom + " responsable de « " + c.nom + " »", async b => {
          if (!(await confirmer("Nommer " + nom + " responsable ?", nomDe(profs[0]) + " reste dans la classe « " + c.nom + " ».", "Nommer", true))) return;
          b.disabled = true;
          action(() => Gestion.nommerResponsable(c.code, uid), nom + " est maintenant responsable de « " + c.nom + " »."); }));
        actions.appendChild(outil("Retirer", "Retirer " + nom + " de « " + c.nom + " »", async b => {
          if (!(await confirmer("Retirer " + nom + " de la classe ?", "Ce prof ne verra plus les élèves de « " + c.nom + " » et ne pourra plus demander à la rejoindre, sauf si tu le débloques." +
            (i === 0 ? " " + nomDe(profs[1]) + " deviendra responsable." : ""), "Retirer"))) return;
          b.disabled = true;
          action(() => Gestion.retirerProf(c.code, uid), nom + " ne fait plus partie de « " + c.nom + " »."); }));
        ligne.appendChild(actions);
      }
      ul.appendChild(ligne);
    });
    return ul;
  }

  function caseClasse(c) {
    const li = creer("li", "gestion-classe" + (c.demandes.length ? " attend" : ""));
    li.appendChild(creer("h3", "", c.nom));
    li.appendChild(creer("p", "aide", c.ecole + " · code " + c.code + (c.cree ? " · créée le " + date(c.cree) : "")));
    if (c.fermee) li.appendChild(creer("p", "aide erreur", "Suppression commencée, pas terminée. Plus personne ne voit cette classe : relance la suppression pour finir."));
    c.demandes.forEach(d => { if (!c.fermee) li.appendChild(caseDemande(c, d)); });
    li.appendChild(listeProfs(c));
    // Les profs retirés : leur nom n'est plus gardé dans la classe
    if (!c.fermee) (c.retires || []).forEach((uid, i, tous) => {
      const nom = "Prof retiré" + (tous.length > 1 ? " n° " + (i + 1) : "");
      const ligne = creer("div", "gestion-retire");
      ligne.append(creer("p", "aide", nom + " : il ne peut plus demander à revenir."),
        outil("Débloquer", "Débloquer le " + nom.toLowerCase() + " de « " + c.nom + " »", b => { b.disabled = true;
          action(() => Gestion.debloquer(c.code, uid), "Ce prof peut de nouveau demander à rejoindre « " + c.nom + " »."); }));
      li.appendChild(ligne);
    });
    const bas = creer("div", "gestion-bas");
    bas.appendChild(outil(c.fermee ? "Finir la suppression" : "Supprimer la classe", "Supprimer la classe « " + c.nom + " »", async b => {
      if (!(await confirmer("Supprimer « " + c.nom + " » ?", "La classe disparaît pour ses profs et ses élèves, avec ses séries, ses notes et les prénoms. Les élèves gardent leur compte et leur progression. On ne peut pas revenir en arrière.", "Supprimer"))) return;
      b.disabled = true;
      dire("classes-etat", "Suppression de « " + c.nom + " »…");
      action(() => Gestion.supprimerClasse(c.code), "La classe « " + c.nom + " » est supprimée."); }, "outil-supprimer"));
    li.appendChild(bas);
    return li;
  }

  function afficherClasses() {
    const liste = $("liste-classes"), mots = simple($("champ-chercher").value).split(/\s+/).filter(Boolean);
    const vues = classes.filter(c => {
      const texte = simple([c.nom, c.ecole, c.code].concat(Object.values(c.equipe || {}).map(e => e.nom), c.demandes.map(d => d.nom)).join(" "));
      return mots.every(m => texte.includes(m));
    });
    liste.innerHTML = "";
    vues.forEach(c => liste.appendChild(caseClasse(c)));
    dire("classes-etat", mots.length ? (vues.length ? vues.length + (vues.length > 1 ? " classes trouvées." : " classe trouvée.") : "Aucune classe trouvée.") : "");
  }
  $("champ-chercher").addEventListener("input", afficherClasses);

  // ---------- Série d'élève signalée (series.js, SeriesEnLigne dans compte.js) ----------
  // Lire la série par son lien ou son code, puis la supprimer avec ses photos (les règles vérifient que c'est David)
  $("form-serie").addEventListener("submit", async e => {
    e.preventDefault();
    const m = $("champ-serie").value.trim().match(/(?:serie\/2\/)?([a-z0-9]{8})\s*$/);
    const zone = $("serie-lue");
    zone.hidden = true;
    zone.innerHTML = "";
    if (!m) { dire("serie-etat", "Colle le lien de la série (…#serie/2/xxxxxxxx) ou ses 8 caractères.", true); return; }
    const id = m[1];
    dire("serie-etat", "Lecture…");
    let r = null;
    try { r = await window.SeriesEnLigne.lire(id); } catch (err) { console.error(err); dire("serie-etat", "La lecture n'a pas marché. Vérifie ta connexion.", true); return; }
    if (!r) { dire("serie-etat", "Aucune série avec ce code (déjà supprimée, ou plus de 6 mois)."); return; }
    dire("serie-etat", "");
    zone.appendChild(creer("p", null, "Titre : " + (r.titre || "(sans titre)")));
    const ol = creer("ol", "gestion-serie");
    (r.contenu.elements || []).forEach(x => {
      const li = creer("li");
      if (x && x.site) li.textContent = "Question du site " + x.site;
      else if (x && x.eleve) {
        li.appendChild(creer("p", null, String(x.eleve.enonce || "")));
        li.appendChild(creer("p", "aide", (x.eleve.choix || []).map((c, i) => "ABCD"[i] + (i === x.eleve.bonne ? " (bonne)" : "") + " : " + c).join(" · ")));
        if (x.eleve.explication) li.appendChild(creer("p", "aide", "Explication : " + x.eleve.explication));
        const photo = x.eleve.photo && r.photos[x.eleve.photo];
        if (photo) { const img = creer("img", "gestion-photo"); img.src = photo; img.alt = "Photo de la question"; li.appendChild(img); }
      }
      ol.appendChild(li);
    });
    zone.appendChild(ol);
    const sup = creer("button", "bouton danger", "Supprimer cette série");
    sup.type = "button";
    let sur = false;
    sup.onclick = async () => {
      if (!sur) { sur = true; sup.textContent = "Supprimer pour de bon ?"; return; }
      sup.disabled = true;
      try {
        await window.SeriesEnLigne.supprimer(id);
        zone.hidden = true;
        zone.innerHTML = "";
        dire("serie-etat", "Série supprimée, avec ses photos. Pense à supprimer aussi le signalement dans la console.");
      } catch (err) {
        console.error(err);
        dire("serie-etat", "La suppression n'a pas marché.", true);
        sup.disabled = false;
      }
    };
    zone.appendChild(sup);
    zone.hidden = false;
  });

  window.addEventListener("compte-change", () => { montrer("chargement"); charger(); });
  setTimeout(() => {
    if (!$("gestion-chargement").hidden && window.compteUid === undefined) dire("gestion-chargement-texte", "La connexion est indisponible pour le moment.");
  }, 10000);
})();
