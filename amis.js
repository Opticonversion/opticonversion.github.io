// ---------- Page « Mes amis » (amis.html) ----------
// Affichage seul. L'accès à Firestore est dans compte.js (window.Amis), le résumé envoyé aux amis
// est calculé par rythme.js (calculerResumeAmi). Une amitié se fait avec un code ami (ou le lien amis.html#CODE),
// et seulement quand l'autre accepte. On ne montre jamais que des totaux, jamais le détail des réponses.

(() => {
  const $ = id => document.getElementById(id);
  const creer = (balise, classe, texte) => {
    const el = document.createElement(balise);
    if (classe) el.className = classe;
    if (texte !== undefined) el.textContent = texte;
    return el;
  };
  const MESSAGES = {
    format: "Un code ami a 6 caractères, lettres et chiffres.",
    inconnu: "Ce code ne correspond à personne. Vérifie-le avec ton ami.",
    soi: "C'est ton propre code. Envoie-le à tes amis pour qu'ils t'ajoutent.",
    "deja-ami": "Vous êtes déjà amis.",
    "deja-demande": "Ta demande est déjà partie. Elle attend sa réponse.",
    max: "Tu as atteint 50 amis, le maximum.",
    limite: "Tu as envoyé beaucoup de demandes aujourd'hui. Réessaie demain.",
    deconnecte: "Connecte-toi d'abord à ton compte.",
    "sans-classe": "Tu n'es plus dans une classe.",
    "sans-pseudo": "Choisis d'abord un pseudo dans ton profil : c'est lui que ta classe verra."
  };
  const message = e => MESSAGES[e && e.code] || "Ça n'a pas marché. Vérifie ta connexion et réessaie.";
  const nomAvatar = id => (window.AVATARS || []).some(a => a.id === id) ? id : "clin-doeil";
  const image = id => (window.cheminAvatar ? window.cheminAvatar(nomAvatar(id)) : "img/nounours-clin-doeil.svg");
  const mouvementDoux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const pluriel = (n, mot) => n + " " + mot + (n > 1 ? "s" : "");
  const lienInvitation = code => "https://opticonversion.fr/amis.html#" + code;

  // Code reçu par un lien d'invitation : gardé le temps de créer son compte
  function codeDuLien() {
    let brut = "";
    try { brut = decodeURIComponent(location.hash.slice(1)).toUpperCase().replace(/[^A-Z0-9]/g, ""); } catch (e) {}      // lien abîmé
    if (/^[A-HJ-NP-Z2-9]{6}$/.test(brut)) { Coffre.ecrireTexte("amis-invitation", brut); return brut; }
    return Coffre.lireTexte("amis-invitation") || "";
  }
  let invitation = codeDuLien();

  let etat = { amis: [], recues: [], envoyees: [] }, monCode = null, charge = 0;
  // Ta classe : { classe, visible, camarades } ; null sans classe
  let maClasse = null;
  const paire = (a, b) => (a < b ? a + "_" + b : b + "_" + a);

  function dire(id, texte, erreur) {
    const el = $(id);
    if (!el) return;
    el.textContent = texte || "";
    el.classList.toggle("erreur", !!erreur);
  }

  // L'étui légendaire d'une invitation (etuis.js), un pour chacun : dit à celui qui invite et à celui qui arrive
  function direEtui(zone, id, texte, oui) {
    const el = $(zone);
    el.hidden = !oui || !window.Etuis || Etuis.etat(id) === "eu";
    if (!el.hidden) el.replaceChildren(Etuis.bouton(id), creer("span", "", texte));
  }

  // ---------- Les trois états de la page ----------
  function montrer(qui) {
    $("amis-chargement").hidden = qui !== "chargement";
    $("amis-deconnecte").hidden = $("bloc-exemple").hidden = qui !== "deconnecte";
    $("amis-connecte").hidden = qui !== "connecte";
    if (qui === "deconnecte") etat = { amis: [], recues: [], envoyees: [] };
    if (qui !== "chargement") afficherBande();
  }

  function afficherDeconnecte() {
    montrer("deconnecte");
    $("amis-invitation-recue").hidden = !invitation;
    $("amis-pourquoi-compte").hidden = !!invitation;
    direEtui("etui-arrivee", "ami/bienvenue", "Avec un nouveau compte, vous gagnez chacun un étui légendaire.", !!invitation);
    $("titre-sans-compte").textContent = invitation ? "Un ami t'invite" : "Il te faut un compte gratuit";
    if (invitation) $("amis-invitation-code").textContent = invitation;
    $("exemple-deconnecte").replaceChildren(carteExemple());
  }

  async function charger() {
    const tour = ++charge;
    if (!window.Amis || !window.compteUid) return;
    try {
      const [resume, liste, classe] = await Promise.all([Amis.monResume(), Amis.liste(), chargerClasse()]);
      if (tour !== charge) return;
      monCode = resume ? resume.code : null;
      etat = liste;
      AmisVue.garder(liste.amis, window.compteUid);       // le volet des pages de révision n'aura rien à relire
      maClasse = classe;
      afficherTout();
      // Un ami porte une monture dont le dessin n'est pas encore là (montures-2.js) : il arrive, puis on redessine les personnages
      const portees = liste.amis.map(a => a.resume && a.resume.portee).concat(((classe && classe.camarades) || []).map(c => c.portee));
      if (window.Montures && Montures.manque(portees)) Montures.charger().then(la => { if (la && tour === charge) { afficherBande(); afficherClasse(); afficherAmis(); } });
    } catch (e) {
      console.error(e);
      montrer("connecte");
      dire("amis-etat", "Impossible de charger tes amis pour le moment. Vérifie ta connexion.", true);
    }
  }

  function afficherTout() {
    montrer("connecte");
    afficherCode();
    afficherInvitation();
    afficherClasse();
    afficherDemandes();
    afficherAmis();
    $("bloc-arreter").hidden = !monCode;
    $("case-discret").checked = Amis.estDiscret();
    $("amis-cote").hidden = !etat.amis.length;
    $("case-volet").checked = !!AmisVue.choix();
    // Un lien du volet (amis.html#serie=…) : la fenêtre de la série s'ouvre tout de suite
    const vise = /^#serie=/.test(location.hash) && etat.amis.find(a => a.uid === location.hash.slice(7));
    if (vise) { history.replaceState(null, "", location.pathname); ouvrirSerie(vise); }
    // Au téléphone, l'invitation passe en premier tant qu'il n'y a ni ami, ni demande, ni invitation reçue (pages.css)
    $("amis-connecte").classList.toggle("sans-ami", !etat.amis.length && !etat.recues.length && !invitation);
  }

  // ---------- L'étagère : toi et tes amis, debout côte à côte ----------
  // Ceux qui ont révisé aujourd'hui d'abord, puis par ordre alphabétique : ni numéro, ni classement.
  const PLACES = 8;
  // Ce que la page dit comme le volet « Mes amis à côté » (volet-amis.js) : la dernière activité, le bravo, les idées de séries
  const { quand, bravo: motBravo, serieSure, semaineDe, nom: nomDe, themesDe, themesDuSite, mesThemes, idees } = AmisVue;
  const aujourdhui = r => !!(r && r.jour === rythmeCle(rythmeMidi(0)));
  const rangerAmis = liste => liste.slice().sort((a, b) => aujourdhui(b.resume) - aujourdhui(a.resume) || nomDe(a).localeCompare(nomDe(b), "fr"));
  // Le personnage en pied, avec la monture qu'il porte (montures.js) ; sinon son portrait habituel
  function enPied(id, portee, pose) {
    const qui = nomAvatar(id), dioSL = qui === "clin-doeil";
    try {
      const dessin = Montures.dessinFixe(dioSL ? null : qui, pose, Number(portee) || 0);
      const entier = (dioSL ? DioSL.dessin("neutre") : qui === "renarde" ? Linouche.dessin("neutre") : Compagnons.dessin(qui, "neutre")).match(/viewBox="([^"]*)"/)[1].split(" ").map(Number);
      // un peu d'air en haut : les oreilles et les touffes dépassent du cadre, et une image les couperait
      const s = dessin.replace(/viewBox="[^"]*"/, 'viewBox="' + [entier[0], entier[1] - 18, entier[2], entier[3] + 18].join(" ") + '"');
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(/^<svg[^>]*xmlns=/.test(s) ? s : s.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
    } catch (e) { return image(id); }
  }
  let dejaVus = null;            // les amis déjà sur l'étagère : un nouveau y monte sous les yeux
  function afficherBande() {
    const bande = $("bande"), libre = bande.querySelector(".bande-libre");
    bande.querySelectorAll(".bande-ami").forEach(li => li.remove());
    bande.querySelector(".bande-vide").hidden = etat.amis.length > 0;
    rangerAmis(etat.amis).slice(0, PLACES).forEach(ami => {
      const r = ami.resume, li = creer("li", "bande-place bande-ami"), b = creer("button", "bande-voir");
      b.type = "button";
      b.setAttribute("aria-label", "Voir " + nomDe(ami));
      const img = creer("img");
      img.src = enPied(r ? r.avatar : ami.avatar, r && r.portee, aujourdhui(r) ? "bouche-ouverte" : "neutre");
      img.alt = ""; img.width = 260; img.height = 348;
      b.append(img, creer("span", "bande-nom", nomDe(ami)));
      b.onclick = () => montrerCarte(ami.id);
      if (dejaVus && !dejaVus.has(ami.id)) li.classList.add("bande-arrive");
      li.appendChild(b);
      libre.before(li);
    });
    if (window.compteUid) dejaVus = new Set(etat.amis.map(a => a.id));
    // La semaine, tous ensemble : un seul total, jamais qui a fait combien
    const phrase = $("bande-phrase"), n = etat.amis.length;
    delete document.documentElement.dataset.connu;               // la bonne phrase est là (amis.html)
    let total = 0;
    if (n) {
      total = etat.amis.reduce((t, a) => t + semaineDe(a.resume).questions, 0);
      try { total += calculerResumeAmi().semaine.questions; } catch (e) {}
    }
    if (total > 1) {
      const vous = ["", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"][n] || n + 1;
      phrase.textContent = "Cette semaine, à vous " + vous + " : ";
      phrase.appendChild(creer("b", "", total.toLocaleString("fr-FR") + " questions"));
      phrase.append(".");
    } else if (n) phrase.textContent = "Chacun voit où en est l'autre, et vous vous envoyez des séries.";
    else phrase.textContent = "Invite quelqu'un de ta classe. Chacun voit où en est l'autre, et vous vous envoyez des séries.";
  }
  function montrerCarte(id) {
    const carte = document.getElementById("ami-" + id);
    if (!carte) return;
    carte.scrollIntoView({ behavior: mouvementDoux(), block: "start" });
    carte.focus({ preventScroll: true });
  }
  $("bande-inviter").addEventListener("click", () => {
    const bouton = $("amis-connecte").hidden ? $("amis-deconnecte").querySelector(".bouton") : $("bouton-partager");
    const bloc = bouton.closest("section");
    if (bloc.hidden) return;
    bloc.scrollIntoView({ behavior: mouvementDoux(), block: "center" });
    bouton.focus({ preventScroll: true });
  });

  // ---------- Ton code ami ----------
  function afficherCode() {
    const reste = window.Etuis ? Etuis.resteAmis() : 0;
    direEtui("etui-inviter", "ami/suivant", "Ton ami crée son compte avec ton lien : un étui légendaire pour lui, un pour toi (encore " + reste + " fois).", reste > 0);
    $("code-actif").hidden = !monCode;
    $("code-inactif").hidden = !!monCode;
    if (monCode) $("mon-code").textContent = monCode;
    $("bouton-qr").hidden = !monCode || !window.QR;
    $("sans-pseudo").hidden = !!String(Coffre.lireJson("profil").pseudo || "").trim();
  }
  // Le pseudo tapé dans la page (carte « Inviter », ou carte de l'invitation reçue). Rend true s'il est enregistré.
  function garderPseudo(champ) {
    const pseudo = champ.value.trim().replace(/\s+/g, " ").slice(0, 20);
    if (!pseudo) { champ.value = ""; return false; }
    enregistrerProfil(Object.assign(Coffre.lireJson("profil"), { pseudo }));
    window.dispatchEvent(new Event("progression-modifiee"));                         // compte.js : le profil part au compte
    if (monCode) Amis.envoyerResume({ force: true }).catch(e => console.error(e));   // les amis voient le pseudo tout de suite
    return true;
  }
  $("sans-pseudo").addEventListener("submit", e => {
    e.preventDefault();
    const champ = $("champ-pseudo-ami");
    if (!garderPseudo(champ)) { champ.focus(); return; }
    dire("code-etat", "Tes amis te verront sous le nom « " + Coffre.lireJson("profil").pseudo + " ».");
    // La carte de l'invitation reçue : le pseudo est suivi de l'envoi de la demande
    if (invitation) demander(invitation, $("bouton-invitation"), "invitation-etat"); else afficherCode();
  });

  // Un seul appui : le code est créé s'il n'existe pas encore, puis la feuille de partage du téléphone s'ouvre
  async function partager() {
    const bouton = $("bouton-partager");
    if (!monCode) {
      bouton.disabled = true;
      dire("code-etat", "Un instant…");
      try { monCode = await Amis.activer(); dire("code-etat", ""); afficherTout(); }
      catch (e) { console.error(e); dire("code-etat", message(e), true); return; }
      finally { bouton.disabled = false; }
    }
    const url = lienInvitation(monCode);
    const texte = "On révise le BTS OL ensemble sur Opticonversion ? Voilà mon lien pour m'ajouter en ami (code " + monCode + ") :";
    if (navigator.share) {
      try { await navigator.share({ title: "Opticonversion", text: texte, url }); window.compter?.("amis-partage", "Lien d'ami partagé"); return; }
      catch (e) {
        if (e.name === "AbortError") return;
        // Le téléphone refuse d'ouvrir le partage si la création du code a pris trop de temps : un deuxième appui suffit
        if (e.name === "NotAllowedError") { dire("code-etat", "Ton lien est prêt. Touche encore « Envoyer mon lien »."); return; }
      }
    }
    copier();
  }
  async function copier() {
    try {
      await navigator.clipboard.writeText(lienInvitation(monCode));
      dire("code-etat", "Lien copié. Colle-le dans un message à ton ami.");
      window.compter?.("amis-partage", "Lien d'ami partagé");
    } catch (e) {
      dire("code-etat", "Copie impossible ici. Ton lien : " + lienInvitation(monCode).replace("https://", ""), true);
    }
  }
  $("bouton-qr").addEventListener("click", () => {
    $("qr-carte").replaceChildren(QR.svg(lienInvitation(monCode), { label: "QR code de ton lien d'invitation" }));
    $("qr-code").textContent = monCode;
    $("fenetre-qr").showModal();
  });
  // Un message pour un ami : la feuille de partage du téléphone, sinon le message est copié
  const envoyerMessage = (texte, url, zone) => AmisVue.envoyerMessage(texte, url, t => dire(zone, t));
  $("bouton-partager").addEventListener("click", partager);
  $("bouton-copier").addEventListener("click", copier);

  // ---------- Une invitation reçue (amis.html#CODE) : un bouton, rien à recopier ----------
  function oublierInvitation() {
    Coffre.ecrireTexte("amis-invitation", null);
    invitation = "";
    if (location.hash) history.replaceState(null, "", location.pathname);
  }
  function afficherInvitation() {
    if (invitation && invitation === monCode) {
      oublierInvitation();
      dire("code-etat", "C'est ton propre lien. Envoie-le à tes amis pour qu'ils t'ajoutent.");
    }
    $("bloc-invitation").hidden = !invitation;
    // Le champ du pseudo va dans la carte à laquelle il sert ; dans celle de l'invitation, un seul bouton envoie tout
    const form = $("sans-pseudo");
    if (invitation) $("bloc-invitation").querySelector(".demande-actions").before(form); else $("bouton-partager").before(form);
    form.querySelector("button").hidden = !!invitation;
    if (!invitation) return;
    $("invitation-code").textContent = invitation;
    $("invitation-visible").hidden = !!monCode;
    direEtui("etui-bienvenue", "ami/bienvenue", "Envoie ta demande : vous gagnez chacun un étui légendaire.", Coffre.lireTexte("amis-neuf") === invitation);
  }
  $("bouton-invitation").addEventListener("click", () => { garderPseudo($("champ-pseudo-ami")); demander(invitation, $("bouton-invitation"), "invitation-etat"); });
  $("bouton-invitation-non").addEventListener("click", () => { oublierInvitation(); afficherTout(); });

  // ---------- Demander quelqu'un en ami, par son code ----------
  $("form-ajout").addEventListener("submit", e => {
    e.preventDefault();
    demander($("champ-code").value, $("bouton-ajouter"), "ajout-etat");
  });
  async function demander(code, bouton, zone) {
    const recue = zone === "invitation-etat";
    bouton.disabled = true;
    dire(zone, "Envoi de ta demande…");
    try {
      const r = await Amis.demander(code, etat);
      $("champ-code").value = "";
      dire(zone, "");
      if (recue || Amis.normaliserCode(code) === invitation) oublierInvitation();
      await charger();
      if (r === "accepte") dire("amis-etat", "Vous êtes amis.");
      else dire("demandes-etat", "Demande envoyée. Préviens ton ami, pour qu'il pense à l'accepter.");
      const bloc = r === "accepte" ? $("bloc-amis") : $("bloc-demandes");
      bloc.scrollIntoView({ behavior: mouvementDoux(), block: "center" });
      if (window.Etuis && Etuis.etat("ami/bienvenue") === "pret") Etuis.tomber(["ami/bienvenue"], 900);      // l'étui de celui qui arrive
    } catch (err) {
      if (!MESSAGES[err.code]) console.error(err);
      dire(zone, message(err), true);
      // Rien à refaire avec ce code : l'invitation ne reste pas affichée pour toujours
      if (recue && ["soi", "deja-ami", "deja-demande", "inconnu"].includes(err.code)) {
        oublierInvitation();
        $("bouton-invitation").hidden = true;
        $("bouton-invitation-non").textContent = "D'accord";
      }
    } finally {
      bouton.disabled = false;
    }
  }

  // ---------- Ta classe : les élèves qui se montrent, à demander en ami ----------
  // Une erreur ici ne bloque pas le reste de la page : le bloc reste simplement caché.
  async function chargerClasse() {
    if (!window.Classe) return null;
    try {
      const e = await Classe.maClasse();
      if (!e || !e.classe) return null;
      const visible = await Classe.estVisible();
      return { classe: e.classe, visible, camarades: visible ? await Classe.camarades() : null };
    } catch (err) { console.error(err); return null; }
  }
  function afficherClasse() {
    $("bloc-classe").hidden = !maClasse;
    if (!maClasse) return;
    const nom = maClasse.classe.nom, visible = maClasse.visible;
    $("case-visible").checked = visible;
    $("classe-explication").textContent = visible
      ? "Les élèves de « " + nom + " » qui se montrent aussi voient ton pseudo et ton personnage, et peuvent te demander en ami. Ton prénom reste visible de tes profs seulement. Décoche pour te cacher."
      : "Coche pour voir les élèves de « " + nom + " » qui se montrent, et les demander en ami. Eux verront ton pseudo et ton personnage ; ton prénom reste visible de tes profs seulement.";
    const zone = $("liste-camarades");
    zone.innerHTML = "";
    const liste = maClasse.camarades || [];
    $("camarades-vide").hidden = !visible || liste.length > 0;
    $("camarades-vide").textContent = "Personne d'autre ne se montre pour l'instant. Dès qu'un élève de ta classe coche la case, il apparaît ici.";
    const moi = Amis.uid();
    liste.forEach(c => {
      const id = paire(moi, c.uid);
      const li = creer("li", "demande");
      const img = creer("img", "demande-avatar");
      img.src = srcMonture(c.avatar, c.portee) || image(c.avatar); img.alt = ""; img.width = 48; img.height = 48;
      const texte = creer("p", "demande-texte");
      texte.appendChild(creer("b", "", c.pseudo || "Un élève sans pseudo"));
      const actions = creer("div", "demande-actions");
      if (etat.amis.some(a => a.id === id)) texte.append(" · vous êtes amis.");
      else if (etat.envoyees.some(a => a.id === id)) texte.append(" · ta demande attend sa réponse.");
      else {
        const recue = etat.recues.some(a => a.id === id);
        if (recue) texte.append(" veut t'ajouter en ami.");
        const bouton = creer("button", "bouton", recue ? "Accepter" : "Ajouter en ami");
        bouton.type = "button";
        bouton.setAttribute("aria-label", (recue ? "Accepter " : "Ajouter en ami ") + (c.pseudo || "cet élève"));
        bouton.onclick = () => agir(li, () => (recue ? Amis.accepter(id) : Amis.demander(c.code, etat)), "classe-etat");
        actions.appendChild(bouton);
      }
      li.append(img, texte, actions);
      const vitrine = vitrineDe(c);                  // ses montures et ses thèmes réussis (montures-vitrine.js)
      if (vitrine) li.appendChild(vitrine);
      zone.appendChild(li);
    });
  }
  $("case-visible").addEventListener("change", async () => {
    const caseV = $("case-visible"), voulu = caseV.checked;
    caseV.disabled = true;
    dire("classe-etat", voulu ? "Un instant…" : "");
    try {
      if (voulu) await Classe.montrer(); else await Classe.cacher();
      await charger();
      dire("classe-etat", voulu ? "Tu te montres à ta classe." : "Tu ne te montres plus à ta classe. Tes amis restent tes amis.");
    } catch (e) {
      console.error(e);
      caseV.checked = !voulu;
      dire("classe-etat", message(e), true);
    } finally {
      caseV.disabled = false;
    }
  });

  // ---------- Demandes reçues et envoyées ----------
  function afficherDemandes() {
    const zone = $("liste-demandes");
    zone.innerHTML = "";
    $("bloc-demandes").hidden = !etat.recues.length && !etat.envoyees.length;
    etat.recues.forEach(d => {
      const li = creer("li", "demande");
      const img = creer("img", "demande-avatar");
      img.src = image(d.avatar); img.alt = ""; img.width = 48; img.height = 48;
      const texte = creer("p", "demande-texte");
      texte.append(creer("b", "", d.pseudo || "Un élève sans pseudo"), d.neuf ? " a créé son compte avec ton lien et veut t'ajouter en ami." : " veut t'ajouter en ami.");
      const actions = creer("div", "demande-actions");
      const etui = d.neuf && window.Etuis && Etuis.etat(Etuis.idAmi(d.uid)) !== "a-gagner" ? Etuis.bouton(Etuis.idAmi(d.uid)) : null;
      const oui = creer("button", "bouton", "Accepter"), non = creer("button", "bouton secondaire", "Refuser");
      oui.type = non.type = "button";
      oui.onclick = () => agir(li, () => Amis.accepter(d.id));
      non.onclick = () => agir(li, () => Amis.retirer(d.id));
      actions.append(oui, non);
      li.append(img, texte, ...(etui ? [etui] : []), actions);
      zone.appendChild(li);
    });
    etat.envoyees.forEach(d => {
      const li = creer("li", "demande demande-envoyee");
      const texte = creer("p", "demande-texte");
      texte.append("Ta demande au code ", creer("b", "", d.code), " attend une réponse.");
      const prevenir = creer("button", "bouton", "Prévenir"), annuler = creer("button", "bouton secondaire", "Annuler");
      prevenir.type = annuler.type = "button";
      // L'autre ne reçoit rien tout seul : un message tout prêt, avec le lien où accepter
      prevenir.onclick = () => envoyerMessage("Je t'ai demandé en ami sur Opticonversion. Pour accepter :", "https://opticonversion.fr/amis.html", "demandes-etat");
      annuler.onclick = () => agir(li, () => Amis.retirer(d.id));
      const actions = creer("div", "demande-actions");
      actions.append(prevenir, annuler);
      li.append(texte, actions);
      zone.appendChild(li);
    });
    if (etat.recues.length) $("bloc-demandes").querySelector("h2").textContent = etat.recues.length > 1 ? "Demandes d'ami" : "Une demande d'ami";
    else $("bloc-demandes").querySelector("h2").textContent = "Demandes en attente";
  }

  async function agir(li, action, zone) {
    li.querySelectorAll("button").forEach(b => { b.disabled = true; });
    try {
      await action();
      await charger();
    } catch (e) {
      if (!MESSAGES[e.code]) console.error(e);
      li.querySelectorAll("button").forEach(b => { b.disabled = false; });
      dire(zone || "amis-etat", message(e), true);
    }
  }

  // ---------- Tes amis ----------
  const lundiActuel = () => rythmeCle(rythmeLundi(rythmeMidi(0)));

  // Ce qui s'est passé, jamais ce qui manque : ni relance ni reproche pour un ami absent
  function phraseSemaine(r) {
    const s = semaineDe(r);
    const morceaux = [quand(r), s.questions ? pluriel(s.questions, "question") + " cette semaine" : ""].filter(Boolean);
    if (morceaux.length) return morceaux.join(" · ");
    return r.questions ? pluriel(r.questions, "question") + (r.questions > 1 ? " faites" : " faite") + " depuis le début" : "Vient d'arriver sur le site";
  }
  function carteAmi(ami) {
    const r = ami.resume, nom = nomDe(ami);
    const carte = creer("li", "ami");
    carte.id = "ami-" + ami.id;
    carte.tabIndex = -1;
    const tete = creer("div", "ami-tete");
    const img = creer("img", "ami-avatar");
    img.src = (r && srcMonture(r.avatar, r.portee)) || image(r ? r.avatar : ami.avatar); img.alt = ""; img.width = 64; img.height = 64;
    const qui = creer("div", "ami-qui");
    qui.appendChild(creer("p", "ami-pseudo", nom));
    if (r && r.annee) qui.appendChild(creer("p", "ami-annee", r.annee));
    tete.append(img, qui);
    if (ami.exemple) tete.appendChild(creer("span", "ami-etiquette", "Exemple"));
    carte.appendChild(tete);
    const retirer = creer("button", "ami-retirer", "Retirer de mes amis");
    retirer.type = "button";
    retirer.onclick = () => demanderRetrait(ami, carte);
    if (!r) {
      carte.append(creer("p", "ami-semaine", "Son résumé n'est pas encore disponible."), retirer);
      return carte;
    }
    const serie = serieSure(r);
    const semaine = creer("p", "ami-semaine", phraseSemaine(r));
    if (serie) {
      const flamme = creer("span", "ami-flamme");
      flamme.append(creer("span", "ico i-flamme"), pluriel(serie, "jour") + " d'affilée");
      flamme.firstChild.setAttribute("aria-hidden", "true");
      semaine.append(" ", flamme);
    }
    carte.appendChild(semaine);

    // Ses thèmes réussis que tu n'as pas encore réussis : de quoi s'y mettre tout de suite
    const site = themesDuSite(), miens = mesThemes();
    const aTonTour = themesDe(r).filter(k => site.has(k) && !miens.has(k));
    if (aTonTour.length) {
      const bloc = creer("div", "ami-tour");
      bloc.appendChild(creer("p", "", "Réussi par " + nom + ", pas encore par toi :"));
      const liste = creer("ul");
      aTonTour.slice(0, 3).forEach(k => {
        const t = site.get(k), li = creer("li"), a = creer(ami.exemple ? "span" : "a", "", t.theme);
        li.dataset.epreuve = t.epreuve;
        if (!ami.exemple) a.href = "qcm.html#" + t.epreuve + "/" + encodeURIComponent(t.theme);
        li.appendChild(a);
        liste.appendChild(li);
      });
      if (aTonTour.length > 3) liste.appendChild(creer("li", "ami-tour-plus", "et " + (aTonTour.length - 3) + (aTonTour.length > 4 ? " autres" : " autre")));
      bloc.appendChild(liste);
      carte.appendChild(bloc);
    }
    if (ami.exemple) return carte;

    const actions = creer("div", "demande-actions ami-actions");
    const envoyer = creer("button", "bouton", "Envoyer une série");
    envoyer.type = "button";
    envoyer.setAttribute("aria-label", "Envoyer une série à " + nom);
    envoyer.onclick = () => ouvrirSerie(ami);
    actions.appendChild(envoyer);
    // Un mot d'encouragement, seulement quand il y a vraiment de quoi (jamais une relance)
    const bravo = motBravo(r);
    const dit = creer("p", "aide amis-message");
    dit.setAttribute("role", "status");
    dit.id = "dit-" + ami.id;
    if (bravo) {
      const b = creer("button", "bouton secondaire", "Dire bravo");
      b.type = "button";
      b.setAttribute("aria-label", "Dire bravo à " + nom);
      b.onclick = () => envoyerMessage(bravo, "", dit.id);
      actions.appendChild(b);
    }
    carte.append(actions, dit);

    // Le détail, replié : les épreuves, la vitrine, et « Retirer » tout en bas
    const detail = creer("details", "ami-plus");
    detail.appendChild(creer("summary", "", "Sa progression et sa vitrine"));
    detail.appendChild(creer("p", "ami-detail", pluriel(r.questions || 0, "question") + ((r.questions || 0) > 1 ? " faites" : " faite") + " en tout."));
    const epreuves = creer("div", "ami-epreuves");
    Catalogue.epreuves().forEach(e => {
      const p = r.reussite && r.reussite[e.code];
      if (!p || !p[1]) return;
      const ligne = creer("div", "ami-epreuve");
      ligne.dataset.epreuve = e.code;
      const nomE = creer("span", "ami-epreuve-nom");
      nomE.append(creer("b", "", e.court || e.code), " " + Math.round(p[0] / p[1] * 100) + " % de réussite");
      const total = Math.max(Catalogue.ordinaires(e.code).length, p[1]);
      ligne.append(nomE, creerBarreProgression({ total, faites: p[1], reussies: p[0] }, { petite: true,
        detail: p[1] + " / " + total + (p[1] > 1 ? " faites · " : " faite · ") + motReussies(p[0]),
        aria: (e.court || e.nom) + " : " + p[1] + " questions faites sur " + total + ", " + p[0] + " réussies" }));
      epreuves.appendChild(ligne);
    });
    if (epreuves.children.length) detail.appendChild(epreuves);
    const vitrine = vitrineDe(r);
    if (vitrine) {                       // déjà dans un volet : son contenu seul, sans second volet à ouvrir
      const div = creer("div", "vitrine-ami");
      vitrine.querySelector("summary").remove();
      div.append(...vitrine.childNodes);
      detail.appendChild(div);
      detail.addEventListener("toggle", () => { if (detail.open) vitrine.dessiner(); });      // ses montures se dessinent à l'ouverture
    }
    detail.appendChild(retirer);
    carte.appendChild(detail);
    return carte;
  }

  // ---------- Envoyer une série à un ami ----------
  // Dix questions d'un thème, rangées dans le lien (volet-amis.js) : rien n'est enregistré en ligne. L'ami la fait
  // quand il veut et peut renvoyer son score ; celui qui l'envoie peut faire la même.
  let serieEnCours = null;
  function ouvrirSerie(ami) {
    serieEnCours = { ami };
    $("serie-titre").textContent = "Une série pour " + nomDe(ami);
    const zone = $("serie-idees");
    zone.replaceChildren();
    idees(ami).forEach((c, i) => {
      const l = creer("label", "serie-idee"), radio = creer("input"), texte = creer("span");
      l.dataset.epreuve = c.t.epreuve;
      radio.type = "radio"; radio.name = "serie-theme"; radio.value = c.t.cle; radio.checked = !i;
      texte.append(creer("b", "", c.t.theme), creer("small", "", c.raison));
      l.append(radio, texte);
      zone.appendChild(l);
    });
    const autre = $("serie-autre");
    autre.replaceChildren(new Option("Un autre thème…", ""));
    Catalogue.epreuves().forEach(e => {
      const g = document.createElement("optgroup");
      g.label = e.nom;
      themesDuSite().forEach(t => { if (t.epreuve === e.code && t.n >= 5) g.appendChild(new Option(t.theme, t.cle)); });
      if (g.children.length) autre.appendChild(g);
    });
    $("serie-choix").hidden = false; $("serie-partie").hidden = true;
    dire("serie-etat", "");
    $("fenetre-serie").showModal();
  }
  $("serie-autre").addEventListener("change", () => {
    if ($("serie-autre").value) document.querySelectorAll("[name=serie-theme]").forEach(r => { r.checked = false; });
    else { const r = document.querySelector("[name=serie-theme]"); if (r) r.checked = true; }
  });
  $("serie-idees").addEventListener("change", () => { $("serie-autre").value = ""; });
  $("serie-envoyer").addEventListener("click", async () => {
    const coche = document.querySelector("[name=serie-theme]:checked");
    const t = themesDuSite().get($("serie-autre").value || (coche && coche.value));
    if (!t || !serieEnCours) return;
    // Le même thème touché deux fois (partage annulé puis repris) : la même série, pas une autre
    if (!serieEnCours.serie || serieEnCours.serie.titre !== t.theme) serieEnCours.serie = AmisVue.serieDuTheme(t);
    const lien = AmisVue.lienSerie(serieEnCours.serie);
    if (!(await envoyerMessage(AmisVue.texteSerie(serieEnCours.serie), lien, "serie-etat"))) return;
    window.compter?.("serie-creee", "Série envoyée à un ami");
    $("serie-meme").href = lien;
    $("serie-choix").hidden = true; $("serie-partie").hidden = false;
    $("serie-meme").focus();
  });
  // Montures à collectionner (montures-vitrine.js) : la monture portée sur la photo, la vitrine et les thèmes réussis
  function srcMonture(avatar, portee) { try { return window.MonturesVitrine ? MonturesVitrine.src(avatar, portee) : null; } catch (e) { return null; } }
  function vitrineDe(r) { try { return window.MonturesVitrine ? MonturesVitrine.ami(r) : null; } catch (e) { return null; } }

  // Tant qu'il n'y a personne : la carte d'un ami inventé, marquée « Exemple », montre à quoi sert la page
  function carteExemple() {
    const carte = carteAmi({ id: "exemple", exemple: true, resume: { pseudo: "Linouche", avatar: "renarde", annee: "2e année de BTS", questions: 180, serie: 5,
      jour: rythmeCle(rythmeMidi(0)), maj: { toDate: () => new Date() }, semaine: { lundi: lundiActuel(), questions: 42, jours: 3 },
      reussite: {}, themes: "U5/Vision binoculaire|U3/Prix et marges" } });
    carte.classList.add("ami-exemple");
    return carte;
  }

  function afficherAmis() {
    const zone = $("liste-amis");
    zone.innerHTML = "";
    if (!etat.amis.length) zone.appendChild(carteExemple());
    rangerAmis(etat.amis).forEach(a => zone.appendChild(carteAmi(a)));
    $("titre-amis").textContent = etat.amis.length ? "Tes amis (" + etat.amis.length + ")" : "Ce que tu verras d'un ami";
  }

  // ---------- Retirer un ami, tout arrêter ----------
  const fenetre = $("fenetre-retirer");
  function confirmer(titre, texte, bouton) {
    $("fenetre-retirer-titre").textContent = titre;
    $("fenetre-retirer-texte").textContent = texte;
    $("fenetre-retirer-oui").textContent = bouton;
    fenetre.returnValue = "";
    fenetre.showModal();
    return new Promise(fini => fenetre.addEventListener("close", () => fini(fenetre.returnValue === "oui"), { once: true }));
  }
  async function demanderRetrait(ami, carte) {
    const nom = (ami.resume && ami.resume.pseudo) || ami.pseudo || "cet ami";
    if (!(await confirmer("Retirer " + nom + " ?", "Vous ne verrez plus le résumé l'un de l'autre. Pour redevenir amis, il faudra une nouvelle demande.", "Retirer"))) return;
    agir(carte, () => Amis.retirer(ami.id));
  }
  $("case-volet").addEventListener("change", () => {
    AmisVue.choisir($("case-volet").checked ? "ouvert" : "");
    AmisVue.garder(etat.amis, window.compteUid);
  });
  $("case-discret").addEventListener("change", async () => {
    const c = $("case-discret"), voulu = c.checked;
    c.disabled = true;
    dire("discret-etat", "");
    try {
      await Amis.reglerDiscret(voulu);
      dire("discret-etat", voulu ? "C'est fait. Tes amis ne voient plus quand tu révises." : "Tes amis voient à nouveau quand tu révises.");
    } catch (e) { console.error(e); c.checked = !voulu; dire("discret-etat", message(e), true); }
    finally { c.disabled = false; }
  });
  $("bouton-arreter").addEventListener("click", async () => {
    if (!(await confirmer("Arrêter Mes amis ?", "Tous tes amis sont retirés, ton résumé et ton code ami sont supprimés. Personne ne voit plus rien de ta progression.", "Tout arrêter"))) return;
    $("bouton-arreter").disabled = true;
    try {
      await Amis.desactiver();
      monCode = null;
      await charger();
      dire("amis-etat", "Mes amis est arrêté. Ton résumé et ton code ont été supprimés.");
    } catch (e) {
      console.error(e);
      dire("amis-etat", message(e), true);
    } finally {
      $("bouton-arreter").disabled = false;
    }
  });

  // ---------- Connexion ----------
  window.addEventListener("compte-change", e => {
    if (e.detail.uid) { montrer("chargement"); charger(); }
    else if ($("amis-deconnecte").hidden) afficherDeconnecte();
  });
  // Personne n'est connecté dans ce navigateur : la page s'affiche tout de suite, sans attendre la réponse de la connexion
  // (une fois tous les scripts de la page passés : la carte d'exemple et le mot de l'étui en ont besoin)
  // Élève déjà connecté ici : l'étagère d'emblée, avec les amis gardés dans l'onglet (volet-amis.js) ; leurs cartes viennent du serveur
  document.addEventListener("DOMContentLoaded", () => {
    const uid = Coffre.lireTexte("compte-uid");
    if (window.compteUid) return;
    if (!uid) { afficherDeconnecte(); return; }
    const gardee = window.compteUid === undefined && AmisVue.gardee(uid);
    if (gardee && gardee.amis.length) { etat.amis = gardee.amis; afficherBande(); }
  });
  // Un lien d'invitation ouvert alors que la page est déjà affichée
  window.addEventListener("hashchange", () => {
    invitation = codeDuLien();
    if (window.compteUid) afficherInvitation(); else afficherDeconnecte();
  });
  // Sans connexion possible (hors ligne, Firebase bloqué) : on le dit au bout de 10 s
  setTimeout(() => {
    if (!$("amis-chargement").hidden && window.compteUid === undefined) {
      dire("amis-chargement-texte", "La connexion est indisponible pour le moment. Mes amis a besoin d'internet.");
      delete document.documentElement.dataset.connu;
    }
  }, 10000);
  // Retour sur la page (autre onglet, appli rouverte) : on recharge pour voir les nouvelles demandes
  let dernierRetour = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !window.compteUid || Date.now() - dernierRetour < 60000) return;
    dernierRetour = Date.now();
    charger();
  });
})();
