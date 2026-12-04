// ---------- Page de gestion de David (gestion.html, hors menu) ----------
// Affichage seul. L'accès à Firestore est dans compte.js (window.Gestion). Seul le compte Opticonversion
// (opticonversion.bts@gmail.com, adresse vérifiée) peut créer et lister les codes prof : les règles Firestore le
// vérifient aussi, cacher la page ne suffirait pas. Étape 1 : créer un code prof, voir ceux déjà donnés ; l'école
// se choisit parmi celles déjà données, pour que les collègues d'une même école puissent partager leurs classes.
// Classes et demandes : David accepte ou refuse la demande d'un collègue à la place d'un responsable absent, nomme un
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
  const joli = code => code.slice(0, 4) + "-" + code.slice(4);
  const date = t => (t && typeof t.toDate === "function" ? t.toDate().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "");
  const adresseProf = () => new URL("prof.html", location.href).href;

  function messagePour(code) {
    return "Bonjour,\n\n" +
      "Voici votre accès à l'espace prof d'Opticonversion. Votre code prof : " + joli(code) + "\n\n" +
      "1. Allez sur " + adresseProf() + " et créez votre compte (avec Google ou une adresse e-mail).\n" +
      "2. Entrez votre code prof. Vous n'aurez à le faire qu'une fois.\n" +
      "3. Créez votre classe. Ça prend une minute. (Si un collègue de votre école l'a déjà créée, choisissez plutôt « Rejoindre un collègue ».)\n" +
      "4. Affichez le QR code de la classe au tableau.\n" +
      "5. Les élèves le scannent avec leur téléphone, se créent un compte et arrivent directement dans votre classe.\n\n" +
      "Ensuite, vous voyez leur progression thème par thème. Vous pouvez leur envoyer une série de questions du site, ou créer vos propres séries pour eux.\n\n" +
      "Le site va continuer à s'enrichir, en fonction des demandes des profs. Si vous avez une idée ou un besoin, écrivez-moi.\n\n" +
      "Bonne journée,\nOpticonversion";
  }

  async function charger() {
    if (!window.Gestion) return;
    if (!Gestion.estAdmin()) {
      montrer("refuse");
      dire("gestion-refuse-texte", window.compteUid
        ? "Ce compte n'est pas le compte Opticonversion. Déconnecte-toi dans ton profil, puis reconnecte-toi avec le compte Google Opticonversion."
        : "Connecte-toi au site avec le compte Google Opticonversion pour ouvrir cette page.");
      return;
    }
    montrer("admin");
    await Promise.all([afficherCodes(), afficherClasses()]);
  }

  // Les écoles déjà données, écrites à l'identique : un collègue rejoint les classes d'un prof seulement si leurs deux
  // codes portent exactement la même école (règles Firestore). « ort  strasbourg » devient donc « ORT Strasbourg ».
  let ecoles = [];
  const cleEcole = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const ecoleConnue = t => ecoles.find(e => cleEcole(e) === cleEcole(t));

  async function afficherCodes() {
    const liste = $("liste-codes");
    try {
      const codes = await Gestion.codes();
      ecoles = [...new Set(codes.map(c => c.ecole).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
      $("ecoles-connues").innerHTML = "";
      ecoles.forEach(e => { const o = document.createElement("option"); o.value = e; $("ecoles-connues").appendChild(o); });
      liste.innerHTML = "";
      $("codes-vide").hidden = codes.length > 0;
      codes.forEach(c => {
        const li = creer("li", "code-prof");
        const tete = creer("p", "code-prof-tete");
        tete.append(creer("b", "code-prof-code", joli(c.code)), " " + c.ecole + (c.pour ? " · " + c.pour : ""));
        const etat = creer("p", "aide code-prof-etat", "Créé le " + date(c.cree) + " · " +
          (c.uid ? "utilisé le " + date(c.utilise) + " : espace prof ouvert" : "pas encore utilisé"));
        li.append(tete, etat);
        if (!c.uid) {
          const actions = creer("div", "demande-actions");
          const copier = creer("button", "bouton secondaire", "Copier le message");
          copier.type = "button";
          copier.onclick = () => copierTexte(messagePour(c.code), "codes-etat");
          const suppr = creer("button", "bouton danger", "Supprimer");
          suppr.type = "button";
          suppr.onclick = async () => {
            if (!confirm("Supprimer le code " + joli(c.code) + " (" + c.ecole + ") ? Il ne pourra plus servir.")) return;
            try { await Gestion.supprimerCode(c.code); await afficherCodes(); dire("codes-etat", "Code supprimé."); }
            catch (e) { console.error(e); dire("codes-etat", "La suppression n'a pas marché.", true); }
          };
          actions.append(copier, suppr);
          li.appendChild(actions);
        }
        liste.appendChild(li);
      });
    } catch (e) {
      console.error(e);
      dire("codes-etat", "Impossible de lire les codes. Vérifie ta connexion.", true);
    }
  }

  // Les classes (nom, école, code, profs) et leurs demandes en attente ; celles qui attendent une réponse d'abord,
  // la plus ancienne demande en tête (plus de 7 jours : signalée). Pour chaque classe : nommer un autre responsable,
  // retirer un prof (jamais le dernier ; le suivant devient responsable), débloquer un prof retiré.
  const matieres = { U41: "Maths", U42: "OGP", U43: "ETSO", U5: "Vision", U3: "Éco-gestion" };
  const JOUR = 24 * 3600 * 1000, ATTENTE_LONGUE = 7;
  const millis = t => (t && typeof t.toMillis === "function" ? t.toMillis() : Date.now());
  const joursDepuis = t => Math.max(0, Math.floor((Date.now() - millis(t)) / JOUR));
  const plusVieille = c => (c.demandes.length ? Math.min(...c.demandes.map(d => millis(d.cree))) : Infinity);
  async function action(promesse, reussi) {
    try { await promesse(); await afficherClasses(); dire("classes-etat", reussi); }
    catch (e) { console.error(e); dire("classes-etat", "Ça n'a pas marché (la classe a changé entre-temps ?). Recharge la page.", true); }
  }
  async function afficherClasses() {
    const liste = $("liste-classes");
    try {
      const [classes, codes] = await Promise.all([Gestion.classes(), Gestion.codes()]);
      // Le nom d'un prof retiré n'est plus dans la classe : on reprend « pour qui » de son code prof
      const nomCode = uid => { const c = codes.find(x => x.uid === uid); return c ? (c.pour || "code " + joli(c.code)) : "un prof"; };
      classes.sort((a, b) => plusVieille(a) - plusVieille(b) || a.ecole.localeCompare(b.ecole, "fr") || a.nom.localeCompare(b.nom, "fr"));
      liste.innerHTML = "";
      $("classes-vide").hidden = classes.length > 0;
      classes.forEach(c => {
        const li = creer("li", "code-prof");
        const tete = creer("p", "code-prof-tete");
        tete.append(creer("b", "", c.nom), " · " + c.ecole + " · code " + c.code);
        li.appendChild(tete);
        c.demandes.forEach(d => {
          const jours = joursDepuis(d.cree), longue = jours >= ATTENTE_LONGUE;
          const ligne = creer("div", "gestion-demande" + (longue ? " gestion-demande-longue" : ""));
          const texte = creer("p", "", d.nom + (d.matiere ? " (" + (matieres[d.matiere] || d.matiere) + ")" : "") + " demande à suivre cette classe, ");
          texte.appendChild(longue ? creer("b", "", "en attente depuis " + jours + " jours") : document.createTextNode(jours ? "depuis " + jours + " jour" + (jours > 1 ? "s" : "") : "depuis aujourd'hui"));
          texte.appendChild(document.createTextNode("."));
          ligne.appendChild(texte);
          const actions = creer("div", "demande-actions");
          const oui = creer("button", "bouton", "Accepter"), non = creer("button", "bouton secondaire", "Refuser");
          oui.type = non.type = "button";
          oui.onclick = () => { oui.disabled = non.disabled = true;
            action(() => Gestion.accepter(c.code, d.uid), d.nom + " fait maintenant partie de « " + c.nom + " »."); };
          non.onclick = () => { if (!confirm("Refuser la demande de " + d.nom + " pour « " + c.nom + " » ?")) return;
            oui.disabled = non.disabled = true;
            action(() => Gestion.refuser(c.code, d.uid), "Demande de " + d.nom + " refusée."); };
          actions.append(oui, non);
          ligne.appendChild(actions);
          li.appendChild(ligne);
        });
        // Les profs : le responsable en premier
        const profs = c.profs || [], ul = creer("ul", "liste-profs gestion-profs");
        ul.setAttribute("aria-label", "Profs de " + c.nom);
        profs.forEach((uid, i) => {
          const e = (c.equipe || {})[uid] || {}, nom = e.nom || "Prof";
          const ligne = creer("li", "prof-equipier");
          const texte = creer("p", "prof-equipier-texte");
          texte.append(creer("b", "", nom), " · " + (e.matiere ? matieres[e.matiere] || e.matiere : "autre matière"));
          if (i === 0) texte.appendChild(creer("span", "prof-equipier-moi", " (responsable)"));
          ligne.appendChild(texte);
          if (profs.length > 1) {
            const actions = creer("div", "demande-actions");
            if (i > 0) {
              const nommer = creer("button", "prof-outil", "Nommer responsable");
              nommer.type = "button";
              nommer.setAttribute("aria-label", "Nommer " + nom + " responsable de « " + c.nom + " »");
              nommer.onclick = () => { if (!confirm("Nommer " + nom + " responsable de « " + c.nom + " » ? " + ((c.equipe || {})[profs[0]] || {}).nom + " reste dans la classe.")) return;
                nommer.disabled = true;
                action(() => Gestion.nommerResponsable(c.code, uid), nom + " est maintenant responsable de « " + c.nom + " »."); };
              actions.appendChild(nommer);
            }
            const retirer = creer("button", "prof-outil", "Retirer");
            retirer.type = "button";
            retirer.setAttribute("aria-label", "Retirer " + nom + " de « " + c.nom + " »");
            retirer.onclick = () => { if (!confirm("Retirer " + nom + " de « " + c.nom + " » ? Ce prof ne verra plus les élèves de la classe et ne pourra plus demander à la rejoindre, sauf déblocage de ta part." + (i === 0 ? " " + (((c.equipe || {})[profs[1]] || {}).nom || "Le suivant") + " deviendra responsable." : ""))) return;
              retirer.disabled = true;
              action(() => Gestion.retirerProf(c.code, uid), nom + " ne fait plus partie de « " + c.nom + " »."); };
            actions.appendChild(retirer);
            ligne.appendChild(actions);
          }
          ul.appendChild(ligne);
        });
        li.appendChild(ul);
        // Les profs retirés : ils ne peuvent plus demander à revenir, sauf si David les débloque
        (c.retires || []).forEach(uid => {
          const nom = nomCode(uid);
          const ligne = creer("div", "gestion-retire");
          ligne.appendChild(creer("p", "aide", nom + " ne fait plus partie de la classe et ne peut plus demander à la rejoindre."));
          const debloquer = creer("button", "prof-outil", "Débloquer");
          debloquer.type = "button";
          debloquer.setAttribute("aria-label", "Débloquer " + nom + " pour « " + c.nom + " »");
          debloquer.onclick = () => { debloquer.disabled = true;
            action(() => Gestion.debloquer(c.code, uid), nom + " peut de nouveau demander à rejoindre « " + c.nom + " »."); };
          ligne.appendChild(debloquer);
          li.appendChild(ligne);
        });
        liste.appendChild(li);
      });
    } catch (e) {
      console.error(e);
      dire("classes-etat", "Impossible de lire les classes. Vérifie ta connexion.", true);
    }
  }

  async function copierTexte(texte, zone) {
    try { await navigator.clipboard.writeText(texte); dire(zone, "Message copié."); }
    catch (e) { dire(zone, "Copie impossible ici : sélectionne le texte et copie-le.", true); }
  }

  $("form-code").addEventListener("submit", async e => {
    e.preventDefault();
    const bouton = $("bouton-creer-code");
    if (!$("champ-ecole").value.trim()) { dire("creer-etat", "Écris le nom de l'école.", true); $("champ-ecole").focus(); return; }
    // Même école qu'un code déjà donné, à une majuscule, un accent ou une espace près : on reprend son écriture
    const connue = ecoleConnue($("champ-ecole").value), corrigee = connue && connue !== $("champ-ecole").value.trim();
    if (connue) $("champ-ecole").value = connue;
    bouton.disabled = true;
    dire("creer-etat", "Création…");
    try {
      const code = await Gestion.creerCode({ ecole: $("champ-ecole").value, pour: $("champ-pour").value });
      dire("creer-etat", "Code créé" + (corrigee ? " pour l'école « " + connue + " », écrite comme pour ses collègues" : "") + ". Envoie-le au prof avec le message ci-dessous.");
      $("code-cree").hidden = false;
      $("code-cree-code").textContent = joli(code);
      $("code-cree-message").value = messagePour(code);
      $("champ-pour").value = "";
      dire("copie-etat", "");
      await afficherCodes();
    } catch (err) {
      console.error(err);
      dire("creer-etat", "La création n'a pas marché. Vérifie ta connexion et réessaie.", true);
    } finally {
      bouton.disabled = false;
    }
  });
  $("bouton-copier-message").addEventListener("click", () => copierTexte($("code-cree-message").value, "copie-etat"));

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
    let confirmer = false;
    sup.onclick = async () => {
      if (!confirmer) { confirmer = true; sup.textContent = "Supprimer pour de bon ?"; return; }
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
