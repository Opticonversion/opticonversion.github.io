// ---------- Page « Ta classe » (classe.html) : l'élève rejoint la classe de son prof ----------
// Affichage seul. L'accès à Firestore est dans compte.js (window.Classe), le résumé envoyé au prof est calculé
// par rythme.js (calculerResumeClasse). Le QR code d'une classe ouvre classe.html#CODE. Sans compte, l'élève le crée
// sur place (formulaire branché par compte.js), puis donne « Prénom + initiale » et rejoint. Il peut quitter quand
// il veut : son prénom et son résumé sont effacés. Le prof ne voit que des totaux, sauf aux séries qu'il envoie
// à la classe : là il voit la réponse à chaque question (premier essai, choix de David du 4 déc. 2026).

(() => {
  const $ = id => document.getElementById(id);
  const MESSAGES = {
    format: "Un code de classe a 6 caractères, lettres et chiffres.",
    inconnu: "Ce code ne correspond à aucune classe. Vérifie-le avec ton prof.",
    prenom: "Écris ton prénom et l'initiale de ton nom.",
    prof: "C'est votre propre classe : vous en êtes le prof.",
    deja: "Tu es déjà dans cette classe.",
    deconnecte: "Connecte-toi d'abord à ton compte.",
    pseudo: "Choisis ton pseudo : c'est lui que ta classe verra."
  };
  const message = e => MESSAGES[e && e.code] || "Ça n'a pas marché. Vérifie ta connexion et réessaie.";
  const nomEpreuve = code => { const e = EPREUVES.find(x => x.code === code); return e ? e.nom : ""; };
  const ETATS = ["chargement", "sans-code", "deconnecte", "rejoindre", "membre", "prof"];

  function dire(id, texte, erreur) {
    const el = $(id);
    if (!el) return;
    el.textContent = texte || "";
    el.classList.toggle("erreur", !!erreur);
  }
  function montrer(qui) {
    ETATS.forEach(e => { $("classe-" + e).hidden = e !== qui; });
    // « Ce que ton prof verra » : avant de rejoindre (avec ou sans compte), et une fois dedans
    $("classe-vu").hidden = !["deconnecte", "rejoindre", "membre"].includes(qui);
    $("titre-vu").textContent = qui === "membre" ? "Ce que ton prof voit" : "Ce que ton prof verra";
    if (qui !== "chargement") delete document.documentElement.dataset.connu;       // la ligne sous le titre est la bonne (classe.html)
  }

  // Le code de la classe : dans l'adresse (QR code), sinon celui gardé en attendant un compte
  const normaliser = t => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const codeValide = c => /^[A-HJ-NP-Z2-9]{6}$/.test(c);
  function codeDeLAdresse() {
    let brut = "";
    try { brut = normaliser(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (codeValide(brut)) { Coffre.ecrireTexte("classe-invitation", brut); return brut; }
    return Coffre.lireTexte("classe-invitation") || "";
  }
  let code = codeDeLAdresse(), classe = null, charge = 0, pret = false;

  // En-tête de la page : nom de la classe, école, et le ou les profs avec leur matière
  function afficherClasse() {
    $("classe-titre").textContent = classe.nom;
    const profs = (classe.profs || []).map(uid => classe.equipe && classe.equipe[uid]).filter(Boolean)
      .map(p => p.nom + (p.matiere ? " (" + nomEpreuve(p.matiere) + ")" : ""));
    $("classe-sous-titre").textContent = classe.ecole + (profs.length ? " · avec " + profs.join(", ") : "");
    delete document.documentElement.dataset.connu;
    document.title = classe.nom + " · Opticonversion";
  }
  function oublierInvitation() { Coffre.ecrireTexte("classe-invitation", null); }

  async function charger() {
    const tour = ++charge;
    if (!window.Classe) return;
    // Sans code dans l'adresse (« Ma classe » avant que le profil ait mis le code dans le lien, page tapée à la main,
    // historique) : la classe où l'élève est déjà. Avant le 4 déc. 2026, on lui redemandait le code de SA classe.
    if (!code) {
      try { code = (Coffre.lireJson("classe") || {}).code || ""; } catch (e) {}
      if (!code && window.compteUid) {
        const etat = await Classe.maClasse().catch(() => null);
        if (tour !== charge) return;
        if (etat && etat.classe) code = etat.classe.code;
      }
    }
    if (!code) { montrer("sans-code"); return; }
    try {
      // La classe et « où en est l'élève » en même temps : un seul aller-retour avec Firebase s'il est dans cette classe
      const etatP = window.compteUid ? Classe.maClasse(code) : null;
      if (etatP) etatP.catch(() => {});
      classe = await Classe.lire(code);
      if (tour !== charge) return;
      if (!classe) {
        oublierInvitation();
        code = "";
        montrer("sans-code");
        dire("code-etat", MESSAGES.inconnu, true);
        return;
      }
      afficherClasse();
      if (!window.compteUid) { montrer("deconnecte"); return; }
      if ((classe.profs || []).includes(window.compteUid)) { oublierInvitation(); montrer("prof"); return; }
      const etat = await etatP;
      if (tour !== charge) return;
      if (etat && etat.classe && etat.classe.code === code) {
        oublierInvitation();
        afficherMembre(etat.prenom);
        return;
      }
      // Pas encore dans cette classe : dans une autre ? retiré d'une classe ?
      const ailleurs = $("classe-ailleurs");
      ailleurs.hidden = true;
      if (etat && etat.classe) {
        ailleurs.hidden = false;
        ailleurs.textContent = "Tu es dans la classe « " + etat.classe.nom + " » (" + etat.classe.ecole + "). En rejoignant celle-ci, tu quittes l'autre : un élève est dans une seule classe à la fois.";
        if (!$("champ-prenom").value) $("champ-prenom").value = etat.prenom || "";
      } else if (etat && etat.retire && etat.retire.code === code) {
        ailleurs.hidden = false;
        ailleurs.textContent = "Tu n'es plus dans cette classe : ton prof t'a retiré. Tu peux la rejoindre à nouveau si c'est une erreur.";
      }
      $("bouton-rejoindre").textContent = etat && etat.classe ? "Changer de classe" : "Rejoindre la classe";
      montrer("rejoindre");
    } catch (e) {
      console.error(e);
      montrer("chargement");
      dire("classe-chargement-texte", "Impossible de charger la classe pour le moment. Vérifie ta connexion et recharge la page.", true);
    }
  }

  // L'élève est dans cette classe : on l'affiche tout de suite, la case et les séries arrivent ensuite
  function afficherMembre(prenom) {
    $("membre-prenom").textContent = prenom;
    montrer("membre");
    Classe.estVisible().then(v => { $("case-visible").checked = v; }).catch(e => console.error(e));
    afficherSeriesProf();
  }
  // Après un changement (rejoindre, quitter) : la main et l'écran vont au titre de la partie qui vient d'apparaître.
  // Sur téléphone, sans ça, l'élève reste en bas de la page et ne voit pas que c'est fait.
  function allerAuTitre(id) {
    const t = $(id);
    t.setAttribute("tabindex", "-1");
    t.focus({ preventScroll: true });
    const doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollIntoView({ block: "start", behavior: doux ? "smooth" : "auto" });
  }

  // ---------- Séries de tes profs (3 déc. 2026) ----------
  // Les séries envoyées par les profs de la classe : à faire (lien vers le QCM) ou faite, avec la note envoyée
  async function afficherSeriesProf() {
    const bloc = $("series-de-classe"), ul = $("liste-series-eleve");
    let liste = [];
    try { liste = await Classe.devoirs(); } catch (e) { console.error(e); return; }
    ul.innerHTML = "";
    bloc.hidden = !liste.length;
    const date = ms => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const matiere = c => { const e = (typeof EPREUVES !== "undefined" ? EPREUVES : []).find(x => x.code === c); return e ? e.nom : ""; };
    liste.forEach(x => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "qcm.html#devoir/" + x.code + "/" + x.id;
      a.className = "a-faire-lien";
      const b = document.createElement("b");
      b.textContent = x.titre || "Série de " + x.nb + " questions";
      const info = document.createElement("small");
      const retard = !x.note && x.limite && x.limite < Date.now();
      info.className = retard ? "en-retard" : "doux";
      info.textContent = [x.profNom, matiere(x.matiere), x.nb + " questions",
        x.note ? "faite : " + x.note.score + " / " + x.note.total : x.limite ? (retard ? "en retard (avant le " + date(x.limite) + ")" : "à faire avant le " + date(x.limite)) : "à faire"].filter(Boolean).join(" · ");
      a.append(b, info);
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  // ---------- Taper le code ----------
  $("form-code").addEventListener("submit", e => {
    e.preventDefault();
    const c = normaliser($("champ-code-classe").value);
    if (!codeValide(c)) { dire("code-etat", MESSAGES.format, true); return; }
    dire("code-etat", "");
    // L'adresse garde le code : la page se recharge sur la classe (hashchange)
    location.hash = c;
  });
  window.addEventListener("hashchange", () => {
    code = codeDeLAdresse();
    montrer("chargement");
    if (pret) charger();
  });

  // ---------- Rejoindre ----------
  // « Me montrer à ma classe » dès l'arrivée : sans pseudo dans son profil, il le choisit ici
  const pseudoDuProfil = () => String((lireProfil() || {}).pseudo || "").trim();
  $("case-visible-rejoindre").addEventListener("change", () => {
    const besoin = $("case-visible-rejoindre").checked && !pseudoDuProfil();
    $("zone-pseudo-rejoindre").hidden = !besoin;
    if (besoin) $("champ-pseudo-rejoindre").focus();
  });
  $("form-rejoindre").addEventListener("submit", async e => {
    e.preventDefault();
    const champ = $("champ-prenom"), bouton = $("bouton-rejoindre");
    if (!champ.value.trim()) { dire("rejoindre-etat", MESSAGES.prenom, true); champ.focus(); return; }
    const seMontrer = $("case-visible-rejoindre").checked;
    const nouveauPseudo = $("champ-pseudo-rejoindre").value.trim().replace(/\s+/g, " ").slice(0, 20);
    if (seMontrer && !pseudoDuProfil() && !nouveauPseudo) { dire("rejoindre-etat", MESSAGES.pseudo, true); $("champ-pseudo-rejoindre").focus(); return; }
    bouton.disabled = true;
    dire("rejoindre-etat", "Un instant…");
    try {
      if (seMontrer && !pseudoDuProfil()) enregistrerProfil(Object.assign({}, lireProfil(), { pseudo: nouveauPseudo }));
      await Classe.rejoindre(code, champ.value);
      oublierInvitation();
      // Se montrer : une erreur ici ne défait pas l'arrivée dans la classe (la case reste plus bas)
      let montre = false;
      if (seMontrer) { try { await Classe.montrer(); montre = true; } catch (err) { console.error(err); } }
      dire("rejoindre-etat", "");
      // On sait déjà où on en est : pas besoin de tout relire (sur un téléphone, chaque lecture prend du temps)
      charge++;
      afficherMembre(champ.value.replace(/\s+/g, " ").trim().slice(0, 30));
      allerAuTitre("titre-membre");
      dire("membre-etat", "C'est fait : tu es dans la classe. Ton prof voit maintenant le résumé de ta progression." +
        (seMontrer ? (montre ? " Tu te montres à ta classe : les élèves qui se montrent aussi sont dans Mes amis." : " Te montrer à ta classe n'a pas marché : coche la case juste au-dessus pour réessayer.") : ""), seMontrer && !montre);
    } catch (err) {
      if (!MESSAGES[err.code]) console.error(err);
      dire("rejoindre-etat", message(err), true);
      if (err.code === "deja") charger();
    } finally {
      bouton.disabled = false;
    }
  });

  // ---------- Changer son prénom, quitter ----------
  $("bouton-prenom").addEventListener("click", () => {
    const form = $("form-prenom");
    form.hidden = !form.hidden;
    if (!form.hidden) { $("champ-nouveau-prenom").value = $("membre-prenom").textContent; $("champ-nouveau-prenom").focus(); }
  });
  $("form-prenom").addEventListener("submit", async e => {
    e.preventDefault();
    try {
      await Classe.changerPrenom($("champ-nouveau-prenom").value);
      $("membre-prenom").textContent = $("champ-nouveau-prenom").value.replace(/\s+/g, " ").trim().slice(0, 30);
      $("form-prenom").hidden = true;
      dire("membre-etat", "Prénom changé.");
    } catch (err) {
      if (!MESSAGES[err.code]) console.error(err);
      dire("membre-etat", message(err), true);
    }
  });
  const fenetre = $("fenetre-quitter");
  $("bouton-quitter").addEventListener("click", async () => {
    fenetre.returnValue = "";
    fenetre.showModal();
    const oui = await new Promise(fini => fenetre.addEventListener("close", () => fini(fenetre.returnValue === "oui"), { once: true }));
    if (!oui) return;
    $("bouton-quitter").disabled = true;
    // Tout de suite sous le bouton : sur un téléphone, quitter prend quelques secondes
    dire("quitter-etat", "Un instant…");
    try {
      const prenom = $("membre-prenom").textContent;
      await Classe.quitter();
      dire("quitter-etat", "");
      // On sait déjà où on en est : pas besoin de tout relire
      charge++;
      const ailleurs = $("classe-ailleurs");
      ailleurs.hidden = false;
      ailleurs.textContent = "Tu as quitté la classe. Ton prénom et ton résumé ont été effacés. Tu peux la rejoindre à nouveau avec le même code.";
      $("bouton-rejoindre").textContent = "Rejoindre la classe";
      if (!$("champ-prenom").value) $("champ-prenom").value = prenom;
      $("series-de-classe").hidden = true;
      dire("rejoindre-etat", "");
      montrer("rejoindre");
      allerAuTitre("titre-rejoindre");
    } catch (err) {
      console.error(err);
      dire("quitter-etat", message(err), true);
    } finally {
      $("bouton-quitter").disabled = false;
    }
  });

  // ---------- Connexion ----------
  window.addEventListener("compte-change", () => {
    pret = true;
    if ($("classe-sans-code").hidden) montrer("chargement");
    charger();
  });
  // Pas de code, pas de classe connue ici : « Le code de ta classe » tout de suite, sans attendre la connexion. Si le compte est dans
  // une classe rejointe sur un autre appareil, elle prend la place (charger)
  if (!code && !(Coffre.lireJson("classe") || {}).code) montrer("sans-code");
  // Sans connexion possible (hors ligne, Firebase bloqué) : on le dit au bout de 10 s
  setTimeout(() => {
    if (!pret) dire("classe-chargement-texte", "La connexion est indisponible pour le moment. Ta classe a besoin d'internet.");
  }, 10000);
  // « Me montrer à ma classe » : la liste elle-même est dans Mes amis
  $("case-visible").addEventListener("change", async () => {
    const caseV = $("case-visible"), voulu = caseV.checked;
    caseV.disabled = true;
    dire("membre-etat", voulu ? "Un instant…" : "");
    try {
      if (voulu) await Classe.montrer(); else await Classe.cacher();
      dire("membre-etat", voulu ? "Tu te montres à ta classe. Les élèves qui se montrent aussi sont dans Mes amis." : "Tu ne te montres plus à ta classe.");
    } catch (e) {
      console.error(e);
      caseV.checked = !voulu;
      dire("membre-etat", e && e.code === "sans-pseudo" ? "Choisis d'abord un pseudo dans ton profil : c'est lui que ta classe verra."
        : "Ça n'a pas marché. Vérifie ta connexion et réessaie.", true);
    } finally {
      caseV.disabled = false;
    }
  });
})();
