// =====================================================================
// Compte élève : connexion Google et sauvegarde de la progression en ligne
// ---------------------------------------------------------------------
// Sans connexion, le site marche comme avant : tout reste dans le navigateur.
// Connecté, la progression (réponses + records) est copiée dans Firestore,
// dans un document « eleves/<identifiant> » que seul l'élève peut lire.
// On ne stocke rien d'autre : ni nom, ni e-mail (Google les garde côté connexion). Seule exception : l'élève qui
// rejoint une classe (espace prof) donne « Prénom + initiale », lu par les profs de sa classe, effacé s'il la quitte.
// =====================================================================

// Réglages du projet Firebase (pas secrets : ils sont faits pour être publics).
// Tant que c'est null, le bouton de connexion n'apparaît pas.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAOb9c1U0q4jjlQY6gFWaEBMlVk-9Z7wTg",
  authDomain: "opticonversion.firebaseapp.com",
  projectId: "opticonversion",
  storageBucket: "opticonversion.firebasestorage.app",
  messagingSenderId: "323325413186",
  appId: "1:323325413186:web:a02d8dbf5046061424eadb"
};

const VERSION_SDK = "10.12.2";
const SDK = "https://www.gstatic.com/firebasejs/" + VERSION_SDK + "/";

// ---------- Petits outils pour le navigateur ----------
// Tout passe par le coffre (coffre.js, chargé avant) : jamais de plantage si le stockage est bloqué.
const lire = Coffre.lireJson, ecrire = Coffre.ecrireJson, lireTexte = Coffre.lireTexte, ecrireTexte = Coffre.ecrireTexte;

// ---------- Icône du compte dans le menu ----------
const ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 20.5c1.4-4 4.4-6 8-6s6.6 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// Le lien du profil est déjà dans le menu : fond.js y a posé, avant l'affichage, la copie gardée à la dernière visite
// (clé « entete »). Ici, il prend vie. Pas de copie, chez un élève déjà venu : il est créé.
function ajouterIcone() {
  const nav = document.querySelector(".entete nav");
  if (!nav) return null;
  let a = nav.querySelector(".lien-compte");
  if (!a) {
    a = document.createElement("a");
    a.href = "compte.html";
    a.className = "lien-compte";
    if (/(compte|amis)\.html$/.test(location.pathname)) a.classList.add("actif");
    nav.appendChild(a);
  }
  majIcone(a);
  document.addEventListener("serie-jours-modifiee", () => majIcone(a));
  document.addEventListener("etuis-changes", () => { if (a.dataset.etuis !== etuisAOuvrir().join("")) majIcone(a); });
  // Le petit étui qui brille sur le personnage : le toucher ouvre les étuis tout de suite, là où on est. Une page sans
  // etuis.js (Calculs, notions…) passe par le profil, qui les ouvre en arrivant (compte.html#etuis).
  a.addEventListener("click", ev => {
    const e = ev.target.closest && ev.target.closest(".etui-compte");
    if (!e || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    if (!window.Etuis) location.href = "compte.html#etuis";
    else Etuis.toutOuvrir(e).then(ouvert => { if (!ouvert) location.href = a.href; });      // la scène n'a pas pu se charger : le profil, comme avant
  });
  return a;
}

// ---------- Les avatars (une seule liste pour tout le site) ----------
const AVATARS = [
  { id: "clin-doeil", nom: "DioSL" },
  { id: "renarde", nom: "Linouche" },
  { id: "chat", nom: "Mamie Rosette" },
  { id: "hibou", nom: "Archibald" },
  { id: "panda", nom: "Bambou" },
  { id: "lapin", nom: "Pompon" },
  { id: "grenouille", nom: "Kiwi" },
  { id: "chien", nom: "Biscuit" },
  { id: "koala", nom: "Margot" },
  { id: "pingouin", nom: "Gaston" },
  { id: "tigre", nom: "Paprika" },
  { id: "lion", nom: "Léon" },
  { id: "elephant", nom: "Ella" },
  { id: "girafe", nom: "Zou" },
  { id: "singe", nom: "Coco" },
  { id: "souris", nom: "Mimi" },
  { id: "herisson", nom: "Piquant" },
  { id: "loup", nom: "Lou" },
  { id: "raton", nom: "Filou" },
  { id: "mouton", nom: "Flocon" },
  { id: "cochon", nom: "Rosie" },
  { id: "vache", nom: "Praline" },
  { id: "ecureuil", nom: "Noisette" },
  { id: "poussin", nom: "Piou" },
  { id: "alpaga", nom: "Pelote" },
  { id: "paresseux", nom: "Zen" },
  { id: "loutre", nom: "Ondine" },
  { id: "dragon", nom: "Pistache" }
];
// Les expressions de DioSL (choqué, pensif, ravi, sérieux) ne se choisissent plus comme personnage :
// elles servent aux réactions. Un ancien choix de l'une d'elles, ou d'un personnage retiré
// (le renard), redevient simplement DioSL.
const POSES_DIOSL = ["clin-doeil", "choque", "pensif", "bouche-ouverte", "bouche-fermee"];
function cheminAvatar(id) {
  return POSES_DIOSL.includes(id) ? "img/nounours-" + id + ".svg" : "img/avatar-" + id + ".svg";
}
window.AVATARS = AVATARS;
window.cheminAvatar = cheminAvatar;

// La série de jours pour le menu : Entete.serie (fond.js).
// FLAMME_MENU : les trois langues de la flamme de l'écran de série (rythme.js, CHEMIN_FLAMME…), sur toutes les pages.
const FLAMME_MENU = ["M50 120C27 120 15 104 17 86C19 68 33 59 37 42C39 32 37 23 33 14C50 21 61 35 63 51C67 45 69 38 69 31C80 44 84 61 82 81C80 104 68 120 50 120Z",
  "M50 120C35 120 27 109 29 96C31 83 41 77 44 64C46 56 45 49 43 42C55 50 61 62 60 74C64 70 66 65 66 60C73 70 75 82 73 95C71 110 62 120 50 120Z",
  "M50 120C42 120 37 114 38 106C39 98 45 93 47 84C53 90 59 97 60 106C60 114 57 120 50 120Z"];
// Les étuis surprise à ouvrir (etuis.js, rangés avec les montures) : la couleur de chacun, du plus simple au plus rare.
// Sur toutes les pages, même celles qui n'ont pas etuis.js.
const etuisAOuvrir = () => {
  const e = Coffre.lireMontures().e || {};
  return Object.keys(e).filter(id => e[id] === 0)
    .map(id => (/^or\//.test(id) ? 4 : /^(theme|ami)\/|\/flamme$/.test(id) ? 3 : /^palier\//.test(id) ? 2 : /\/affilee$/.test(id) ? 1 : 0)).sort();
};
const SOLEIL_MENU = Array.from({ length: 24 }, (_, i) => { const a = Math.PI * i / 12, q = i % 2 ? 54 : 68; return Math.round(60 + q * Math.sin(a)) + " " + Math.round(58 - q * Math.cos(a)); }).join("L");
const etuiMenu = rang => '<svg class="icone-etui rang-' + rang + '" viewBox="-14 -16 148 148"><path class="ie-soleil" d="M' + SOLEIL_MENU + 'Z"/><path class="ie-1" d="M12 60H108V74Q108 98 84 98H36Q12 98 12 74Z"/>' +
  '<path class="ie-2" d="M12 78Q20 88 38 88H82Q100 88 108 78Q106 98 84 98H36Q14 98 12 78Z"/><path class="ie-1" d="M10 54Q10 20 38 20H82Q110 20 110 54V60H10Z"/><rect class="ie-2" x="10" y="53" width="100" height="10" rx="5"/><rect class="ie-4" x="46" y="46" width="28" height="25" rx="7"/></svg>';
// L'icône montre l'avatar choisi dans le profil, sinon un petit bonhomme. Elle est dessinée à part, et ne remplace celle du
// menu que si quelque chose a changé : rien ne clignote à l'ouverture d'une page.
function majIcone(a) {
  const p = lire("profil"), neuf = document.createElement("a");
  const id = p.avatar && (POSES_DIOSL.includes(p.avatar) || !AVATARS.some(x => x.id === p.avatar)) ? "clin-doeil" : p.avatar;
  const avatar = AVATARS.some(x => x.id === id);
  let vetu = "";
  if (avatar) {
    // La monture portée (montures.js). L'image déjà dans le menu reste si c'est le même personnage avec la même monture
    // (data-vetu) : son dessin peut arriver plus tard, ou jamais (Outils, notions… ne chargent pas montures.js)
    const m = Coffre.lireMontures(), n = m.g && m.p && m.g[m.p] ? m.p : 0, image = a.querySelector("img");
    vetu = id + "/" + n;
    const garde = image && a.dataset.vetu === vetu ? image.getAttribute("src") : "", sansNumero = s => s.replace(/-m\d+/g, "");
    let src = n ? "" : cheminAvatar(id);
    try { if (n && window.Montures) src = Montures.srcFixe(id, Montures.estDioSL(id) ? id : "bouche-fermee") || ""; } catch (e) {}
    if (garde && (!src || sansNumero(src) === sansNumero(garde))) src = garde;
    if (!src) { src = cheminAvatar(id); vetu = ""; }
    neuf.innerHTML = '<img src="' + src + '" alt="">';
  } else neuf.innerHTML = ICONE;
  // La série de jours (rythme.js, localStorage « flamme ») : une petite flamme et le nombre de jours, sur le personnage
  const serie = Entete.serie();
  if (serie) {
    const f = document.createElement("span");
    f.className = "flamme-compte" + (serie >= 7 ? " cuivre" : "");
    f.setAttribute("aria-hidden", "true");
    const teintes = serie >= 7 ? ["#d14f1c", "#ff8a3d", "#ffe08a"] : ["#ee8a1d", "#ffbd3a", "#fff0b3"];
    f.innerHTML = '<svg viewBox="15 12 70 110">' + FLAMME_MENU.map((d, i) => '<path d="' + d + '" fill="' + teintes[i] + '"/>').join("") + '</svg>';
    f.appendChild(document.createTextNode(String(serie)));
    neuf.appendChild(f);
  }
  // Un étui surprise à ouvrir : il brille en haut du personnage, à la couleur du plus rare
  const etuis = etuisAOuvrir();
  if (etuis.length) {
    const e = document.createElement("span");
    e.className = "etui-compte";
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = etuiMenu(etuis[etuis.length - 1]);
    neuf.appendChild(e);
  }
  // Mes amis : une pastille quand une demande d'ami attend (nombre gardé dans data-demandes par Amis.apercu)
  const demandes = Number(a.dataset.demandes) || 0;
  if (demandes) {
    const pastille = document.createElement("span");
    pastille.className = "pastille-amis";
    pastille.setAttribute("aria-hidden", "true");
    neuf.appendChild(pastille);
  }
  // À côté de l'image, dans la barre du haut : « Créer ton compte », ou « Connecté : pseudo ».
  // Avant la réponse de la connexion, compte-uid dit si ce navigateur était connecté.
  const connecte = a.dataset.connecte ? a.dataset.connecte === "oui" : !!lireTexte("compte-uid");
  const texte = document.createElement("span");
  texte.className = "lien-compte-texte";
  texte.textContent = connecte ? (p.pseudo ? "Connecté\u00a0: " + p.pseudo : "Connecté") : "Créer ton compte";
  neuf.appendChild(texte);
  // L'image déjà affichée reste en place si c'est la même
  if (a.innerHTML !== neuf.innerHTML) {
    const image = a.querySelector("img"), autre = neuf.querySelector("img");
    if (image && autre && image.getAttribute("src") === autre.getAttribute("src")) autre.replaceWith(image);
    a.replaceChildren(...neuf.childNodes);
  }
  a.classList.toggle("avec-avatar", avatar);
  a.classList.add("avec-texte");
  a.classList.toggle("connecte", connecte);   // style.css : connecté, le personnage seul sur ordinateur
  a.title = p.pseudo ? "Profil de " + p.pseudo : "Mon profil";
  a.dataset.etuis = etuis.join("");
  if (vetu) a.dataset.vetu = vetu; else delete a.dataset.vetu;
  a.setAttribute("aria-label", (connecte ? "Mon profil, " + texte.textContent : "Mon profil : créer ton compte") +
    (serie ? ", série de " + serie + (serie > 1 ? " jours" : " jour") : "") +
    (etuis.length ? ", " + etuis.length + (etuis.length > 1 ? " étuis à ouvrir" : " étui à ouvrir") : "") +
    (demandes ? (demandes > 1 ? ", " + demandes + " demandes d'ami" : ", une demande d'ami") : ""));
  garderIcone(a);
}
// La copie que fond.js pose dans le menu à la page suivante, avant l'affichage : h le dessin, c les classes, l le texte lu,
// t celui du survol, d les données, n le nom du personnage (compte.html l'écrit sous « Salut … » dès la première image)
function garderIcone(a) {
  const classes = [...a.classList].filter(c => c !== "actif").join(" "), d = {};
  for (const k of ["etuis", "vetu", "demandes"]) if (a.dataset[k]) d[k] = a.dataset[k];
  const perso = AVATARS.find(x => x.id === lire("profil").avatar) || AVATARS[0];
  const copie = JSON.stringify({ h: a.innerHTML, c: classes, l: a.getAttribute("aria-label"), t: a.title, d, n: perso.nom });
  if (lireTexte("entete") !== copie) ecrireTexte("entete", copie);
}
// ---------- Ce que la page compte.html affiche ----------
// Les messages du compte (ui.etat) vont là où l'élève regarde : sans compte, sous la carte « Garde ta progression » ;
// connecté, dans la ligne sous les chiffres du profil (« Sauvegardé en ligne… ») ; pendant une suppression du compte,
// dans « Mon compte » (volet Réglages). Les autres pages (classe, prof) n'ont que « compte-etat ».
const SAUVEGARDE_DEFAUT = "Sauvegardé en ligne : tu retrouves tout sur tes autres appareils.";
const ui = {
  etat(texte) {
    const id = x => document.getElementById(x);
    const actif = document.activeElement, reglages = id("compte-etat-reglages"), ligne = id("profil-sauvegarde"), dehors = id("compte-deconnecte");
    let cible = id("compte-etat");
    if (reglages && actif && actif.closest && actif.closest("#compte-connecte") && reglages.offsetParent) cible = reglages;
    else if (ligne && dehors && dehors.hidden) cible = id("profil-sauvegarde-texte");
    [id("compte-etat"), reglages].forEach(e => { if (e && e !== cible) e.textContent = ""; });
    if (ligne && cible !== id("profil-sauvegarde-texte")) id("profil-sauvegarde-texte").textContent = SAUVEGARDE_DEFAUT;
    if (cible && cible.id === "profil-sauvegarde-texte") {
      cible.textContent = texte || SAUVEGARDE_DEFAUT;
      if (texte) ligne.hidden = false;
    } else if (cible) cible.textContent = texte;
  },
  montrer(connecte, utilisateur) {
    const dehors = document.getElementById("compte-deconnecte");
    const dedans = document.getElementById("compte-connecte");
    if (!dehors || !dedans) return;
    dehors.hidden = connecte;
    dedans.hidden = !connecte;
    const qui = document.getElementById("compte-qui");
    if (qui && utilisateur) qui.textContent = utilisateur.email || "ton compte";
    ui.sauvegarde(connecte);
  },
  // La ligne sous les chiffres du profil, seulement quand l'élève est connecté (sans compte : la carte du compte)
  sauvegarde(connecte) {
    const ligne = document.getElementById("profil-sauvegarde"), texte = document.getElementById("profil-sauvegarde-texte");
    if (!ligne || !texte) return;
    ligne.hidden = !connecte;
    if (connecte) texte.textContent = SAUVEGARDE_DEFAUT;
  }
};
// Avant que la connexion réponde : ce navigateur était-il synchronisé ? (évite d'afficher « sur cet appareil » à tort)
ui.sauvegarde(!!lireTexte("compte-uid"));

const icone = ajouterIcone();

// « Vous êtes prof ? » (ou « Espace prof ») et « Packs » sont posés par fond.js, avant l'affichage.
// Le lien suit le compte : Prof.estProf (une lecture par onglet, gardée dans sessionStorage « compte-prof »).
// Déconnecté : on oublie la réponse, pour que la page suivante ne parte pas sur « Espace prof ».
window.addEventListener("compte-change", async e => {
  const uid = e.detail && e.detail.uid;
  if (!uid) { try { sessionStorage.removeItem("compte-prof"); } catch (err) {} }
  const a = document.querySelector(".lien-prof");
  if (!a) return;
  let prof = false;
  if (uid && window.Prof) {
    try { prof = await Prof.estProf(); } catch (err) { console.error(err); return; }
    if (window.compteUid !== uid) return;     // déconnecté ou autre compte pendant la lecture
  }
  a.href = prof ? "prof.html" : "pour-les-profs.html";
  a.textContent = prof ? "Espace prof" : "Vous êtes prof ?";
  a.classList.toggle("espace-prof", prof);
});

// Petit compteur « à revoir aujourd'hui » sur le lien QCM du menu
function majCompteurRevision() {
  const lien = document.querySelector('.entete nav a[href="qcm.html"]');
  if (!lien) return;
  const d = new Date();
  const aujourdhui = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const n = typeof window.nombreARevoir === "function"
    ? window.nombreARevoir()
    : Object.values(lire("revisions")).filter(e => e && e.j && e.j <= aujourdhui).length;
  let pastille = lien.querySelector(".compte-revoir");
  if (n === 0) { if (pastille) pastille.remove(); return; }
  if (!pastille) {
    pastille = document.createElement("span");
    pastille.className = "compte-revoir";
    lien.appendChild(pastille);
  }
  pastille.textContent = n;
  pastille.title = n + " à revoir aujourd'hui";
  lien.setAttribute("aria-label", "QCM, " + n + " question" + (n > 1 ? "s" : "") + " à revoir aujourd'hui");
}
majCompteurRevision();
window.addEventListener("progression-modifiee", majCompteurRevision);
window.addEventListener("progression-modifiee", () => icone && majIcone(icone));

// ---------- Le formulaire par e-mail : ce qui marche sans attendre Firebase (compte.html, classe.html, prof.html) ----------
const formEmail = document.getElementById("form-email");
let inscription = false;           // « Créer un compte » ou « J'ai un compte »
if (formEmail) {
  const champMdp = document.getElementById("champ-mdp");
  const choisirOnglet = nouvelleInscription => {
    inscription = nouvelleInscription;
    document.getElementById("onglet-connexion").setAttribute("aria-selected", !inscription);
    document.getElementById("onglet-inscription").setAttribute("aria-selected", inscription);
    document.getElementById("valider-email").textContent = inscription ? "Créer mon compte" : "Se connecter";
    champMdp.autocomplete = inscription ? "new-password" : "current-password";
    document.getElementById("regle-mdp").hidden = !inscription;
    document.getElementById("mdp-oublie").hidden = inscription;
  };
  document.getElementById("onglet-connexion").onclick = () => { choisirOnglet(false); ui.etat(""); };
  document.getElementById("onglet-inscription").onclick = () => { choisirOnglet(true); ui.etat(""); };
  // « Créer un compte » d'abord : venu de « Créer mon compte » (accueil, bilan, carte du profil),
  // ou navigateur qui ne s'est jamais connecté. Sinon « J'ai un compte ».
  choisirOnglet(location.hash === "#creer-compte" || lireTexte("compte-connu") !== "1");
  document.getElementById("voir-mdp").onclick = () => {
    const visible = champMdp.type === "text";
    champMdp.type = visible ? "password" : "text";
    document.getElementById("voir-mdp").setAttribute("aria-label", visible ? "Afficher le mot de passe" : "Masquer le mot de passe");
  };
}
// Navigateur intégré d'une appli (Instagram, Facebook, TikTok ; html.dans-appli, fond.js) : Google y bloque sa connexion.
// À la place de « Continuer avec Google » (style.css), la page explique comment ouvrir le site dans Safari ou Chrome, et
// propose de copier le lien. L'e-mail reste possible ici ; le reste du site marche sans compte.
if (document.documentElement.classList.contains("dans-appli") && document.getElementById("navigateur-app")) {
  const bCopier = document.getElementById("copier-lien-compte"), etatCopie = document.getElementById("copier-lien-etat");
  // Sur la page d'une classe ou l'espace prof, on copie la page elle-même (avec le code de la classe)
  const lien = /\/(classe|prof)\.html$/.test(location.pathname) ? location.href : "https://opticonversion.fr/compte.html";
  bCopier.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(lien); etatCopie.textContent = "Lien copié. Colle-le dans Safari ou Chrome."; }
    catch (e) { etatCopie.textContent = "Copie impossible ici. Le lien : " + lien; }
  });
}
// Un doigt plus rapide que Firebase : le bouton touché avant qu'il soit là est retenu, et repart tout seul quand il arrive.
// Sauf « Continuer avec Google » : Safari refuse sa fenêtre si elle ne suit pas un vrai toucher (essayé le 25 déc. 2026). Le bouton
// dit donc « Un instant… », puis « C'est prêt, continuer » (sur le bouton : la ligne d'état peut être plus bas que l'écran).
const enAvance = {
  google(texte = "Continuer avec Google") {
    const b = document.getElementById("bouton-connexion"), t = b && [...b.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).pop();
    if (!t) return;
    b.style.minWidth = b.offsetWidth + "px";       // sa largeur ne change pas avec son texte
    t.textContent = texte;
  },
  gestes: [["bouton-connexion", "click"], ["form-email", "submit"], ["mdp-oublie", "click"]].map(([id, geste]) => {
    const el = document.getElementById(id), g = { el, geste, touche: false };
    g.retenir = e => {
      e.preventDefault();
      enAvance.gestes.forEach(x => { x.touche = x === g; });
      ui.etat("Un instant, la connexion arrive…");
      enAvance.google(id === "bouton-connexion" ? "Un instant…" : undefined);
      lancerCompte();
    };
    if (el && FIREBASE_CONFIG) el.addEventListener(geste, g.retenir);
    return g;
  }),
  // Firebase est là, ses boutons sont branchés : on rejoue le dernier geste (à faire juste après les avoir branchés)
  rejouer() {
    enAvance.gestes.forEach(g => { if (g.el) g.el.removeEventListener(g.geste, g.retenir); });
    const g = enAvance.gestes.find(x => x.touche);
    enAvance.oublier();
    if (!g) return;
    ui.etat("");
    if (g.el.id === "bouton-connexion") { enAvance.google("C'est prêt, continuer"); return; }
    (g.geste === "submit" ? document.getElementById("valider-email") : g.el).click();
  },
  oublier() { enAvance.gestes.forEach(g => { g.touche = false; }); enAvance.google(); }
};

let lancerCompte = () => {};       // démarre Firebase s'il ne l'est pas encore (plus bas)
if (!FIREBASE_CONFIG) {
  // Pas encore branché : la page compte l'explique, le reste du site ne change pas.
  const dehors = document.getElementById("compte-deconnecte");
  if (dehors) dehors.hidden = true;
  ui.etat("La connexion arrive bientôt. En attendant, ta progression est gardée dans ce navigateur.");
} else {
  // Sans internet (appli hors ligne), Firebase ne se charge pas : on réessaie au retour du réseau.
  // La progression attend dans ce navigateur (« attente ») et part à ce moment-là.
  // compte.html, ce navigateur était connecté : pas de « Crée ton compte gratuit » pendant que la connexion répond
  // (sur téléphone, Firebase met parfois plusieurs secondes ; l'élève croyait devoir se reconnecter, 4 déc. 2026).
  // Sans réponse au bout de 15 s, le formulaire revient avec une phrase qui l'explique.
  const dehorsEnAttente = lireTexte("compte-uid") ? document.getElementById("compte-deconnecte") : null;
  if (dehorsEnAttente) {
    dehorsEnAttente.hidden = true;
    ui.etat("Connexion à ton compte…");
    setTimeout(() => {
      if (window.compteUid !== undefined || !dehorsEnAttente.hidden) return;
      dehorsEnAttente.hidden = false;
      ui.etat("Ton compte ne répond pas pour le moment (réseau ?). Recharge la page ; si ça continue, reconnecte-toi.");
    }, 15000);
  }
  let lancee = false;
  lancerCompte = () => {
    if (lancee) return;
    lancee = true;
    demarrer().catch(err => {
      console.error(err);
      lancee = false;                  // on réessaie au retour du réseau, ou quand l'élève touche un bouton du compte
      enAvance.oublier();
      ui.etat("La connexion est indisponible pour le moment. Ta progression reste gardée dans ce navigateur.");
      window.addEventListener("online", lancerCompte, { once: true });
    });
  };
  // Tout de suite : un élève connecté, les pages du compte, des amis et des classes, une série envoyée par un lien
  // (qcm.html#serie/…, #devoir/…, #creer…). Pour les autres (sans compte), Firebase pèse autant que la page et ne leur
  // sert pas encore : il attend que tout soit affiché et le téléphone tranquille (3 secondes au plus).
  const presse = () => !!lireTexte("compte-uid") || /(compte|amis|classe|prof|gestion)\.html$/.test(location.pathname) ||
    /^#(serie|devoir|creer|modifier)\b/.test(location.hash);
  if (presse()) lancerCompte();
  else {
    const tranquille = () => (window.requestIdleCallback || (f => setTimeout(f, 700)))(lancerCompte, { timeout: 3000 });
    if (document.readyState === "complete") tranquille(); else window.addEventListener("load", tranquille, { once: true });
    window.addEventListener("hashchange", () => { if (presse()) lancerCompte(); });
  }
}

// Lettre des nouveautés (lettre.js) : inscription d'une adresse e-mail, sans compte.
// Un document par inscription (les doublons sont retirés au moment d'envoyer) : un refus est toujours une vraie erreur.
// Garde-fou : 3 inscriptions par jour au plus depuis ce navigateur (protège le quota gratuit de Firebase).
let firebasePret;
const firebase = new Promise(ok => { firebasePret = ok; });
window.inscrireLettre = async (email, source) => {
  const adresse = String(email || "").trim().toLowerCase();
  if (!/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(adresse) || adresse.length > 254) throw Object.assign(new Error("adresse"), { code: "adresse" });
  const maintenant = Date.now();
  let envois = [];
  try { envois = JSON.parse(localStorage.getItem("lettre-envois") || "[]").filter(t => maintenant - t < 864e5); } catch (e) {}
  if (envois.length >= 3) throw Object.assign(new Error("limite"), { code: "limite-jour" });
  const attente = new Promise((_, non) => setTimeout(() => non(Object.assign(new Error("reseau"), { code: "reseau" })), 12000));
  lancerCompte();
  const { F, db } = await Promise.race([firebase, attente]);
  await Promise.race([F.addDoc(F.collection(db, "lettre"), { email: adresse, source: String(source || "").slice(0, 40), date: F.serverTimestamp() }), attente]);
  envois.push(maintenant);
  window.compter?.("lettre-inscription", "Inscription à la lettre des nouveautés");     // statistiques anonymes (compter.js) : jamais l'adresse
  try { localStorage.setItem("lettre-envois", JSON.stringify(envois)); } catch (e) {}
};

// ---------- Séries d'un pote, version 2 (series.js) ----------
// Une série qui contient des questions écrites par l'élève est rangée en ligne : series/{id} (règles : firestore.rules).
// Accès Firestore seul ; l'affichage et le format des questions sont dans series.js. Lire une série ne demande
// aucun compte ; l'écrire, la modifier ou la supprimer demande d'être connecté (propriétaire = uid, rien d'autre).
// Photos : series/{id}/photos/{pid}, une par question, déjà réduites par series.js.
window.SeriesEnLigne = (() => {
  const MAX_SERIES = 20, JOURS = 183;
  const LETTRES = "abcdefghijkmnpqrstuvwxyz23456789";
  const erreur = code => Object.assign(new Error(code), { code });
  const tirer = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => LETTRES[x % LETTRES.length]).join("");
  const pret = () => { lancerCompte(); return Promise.race([firebase, new Promise((_, non) => setTimeout(() => non(erreur("reseau")), 12000))]); };
  const moi = () => { if (!window.compteUid) throw erreur("compte"); return window.compteUid; };
  // Les identifiants de photo cités par les questions (contenu = { v: 2, elements: [{ site } | { eleve: { …, photo } }] })
  const photosDe = contenu => (contenu && Array.isArray(contenu.elements) ? contenu.elements : [])
    .map(e => e && e.eleve && e.eleve.photo).filter(p => typeof p === "string" && /^[a-z0-9]{6}$/.test(p));
  const lireContenu = texte => { try { return JSON.parse(texte); } catch (e) { return null; } };

  async function mesSeries() {
    const uid = moi();
    const { F, db } = await pret();
    const s = await F.getDocs(F.query(F.collection(db, "series"), F.where("proprietaire", "==", uid)));
    return s.docs.map(d => {
      const c = lireContenu(d.data().questions);
      return { id: d.id, titre: d.data().titre, nb: c && Array.isArray(c.elements) ? c.elements.length : 0,
        expire: d.data().expire && d.data().expire.toMillis ? d.data().expire.toMillis() : 0 };
    });
  }
  // Renvoie { id, titre, contenu, photos: { pid: "data:image/jpeg;base64,…" }, aMoi } ou null (inconnue ou expirée)
  async function lire(id) {
    if (!/^[a-z0-9]{8}$/.test(String(id))) return null;
    const { F, db } = await pret();
    let s;
    try { s = await F.getDoc(F.doc(db, "series", id)); } catch (e) { if (e && e.code === "permission-denied") return null; throw e; }
    if (!s.exists()) return null;
    const d = s.data(), contenu = lireContenu(d.questions);
    if (!contenu) return null;
    const photos = {};
    await Promise.all(photosDe(contenu).map(async p => {
      try { const ps = await F.getDoc(F.doc(db, "series", id, "photos", p)); if (ps.exists()) photos[p] = ps.data().image; } catch (e) {}
    }));
    return { id, titre: d.titre, contenu, photos, aMoi: !!window.compteUid && d.proprietaire === window.compteUid };
  }
  // Crée (sans id) ou met à jour (avec id) ; photos = toutes les photos citées par le contenu. Renvoie l'id.
  async function enregistrer({ id, titre, contenu, photos }) {
    const uid = moi();
    const { F, db } = await pret();
    const texte = JSON.stringify(contenu);
    if (texte.length > 60000) throw erreur("trop-long");
    const voulues = photosDe(contenu);
    let anciennes = [], expire;
    if (id) {
      const s = await F.getDoc(F.doc(db, "series", id));
      if (!s.exists() || s.data().proprietaire !== uid) throw erreur("introuvable");
      anciennes = photosDe(lireContenu(s.data().questions));
      expire = s.data().expire;
      await F.updateDoc(F.doc(db, "series", id), { titre, questions: texte });
    } else {
      if ((await mesSeries()).length >= MAX_SERIES) throw erreur("trop-de-series");
      id = tirer(8);
      expire = F.Timestamp.fromMillis(Date.now() + JOURS * 864e5);
      await F.setDoc(F.doc(db, "series", id), { proprietaire: uid, titre, questions: texte, cree: F.serverTimestamp(), expire });
    }
    // Les photos nouvelles partent, celles qui ne servent plus sont effacées (une photo changée a un nouvel identifiant)
    await Promise.all(voulues.filter(p => !anciennes.includes(p)).map(p => {
      if (!photos || !photos[p]) return null;
      return F.setDoc(F.doc(db, "series", id, "photos", p), { image: photos[p], proprietaire: uid, expire });
    }));
    await Promise.all(anciennes.filter(p => !voulues.includes(p)).map(p => F.deleteDoc(F.doc(db, "series", id, "photos", p)).catch(e => console.error(e))));
    return id;
  }
  // Le propriétaire, ou David depuis gestion.html (les règles le vérifient)
  async function supprimer(id) {
    const { F, db } = await pret();
    let pids = [];
    try { const s = await F.getDoc(F.doc(db, "series", id)); if (s.exists()) pids = photosDe(lireContenu(s.data().questions)); } catch (e) {}
    await Promise.all(pids.map(p => F.deleteDoc(F.doc(db, "series", id, "photos", p)).catch(e => console.error(e))));
    await F.deleteDoc(F.doc(db, "series", id));
  }
  // Suppression du compte : toutes ses séries partent avec lui
  async function toutSupprimer() {
    if (!window.compteUid) return;
    for (const s of await mesSeries()) await supprimer(s.id);
  }
  // Signaler une série (sans compte) : même chemin et mêmes limites que les signalements d'erreur
  async function signaler(id, type, question) {
    if (typeof window.envoyerSignalement !== "function") { await pret(); }
    await window.envoyerSignalement({ epreuve: "serie", theme: String(id).slice(0, 80), question: String(question || "").slice(0, 600), type, message: "" });
  }
  return { MAX_SERIES, lire, enregistrer, supprimer, toutSupprimer, mesSeries, signaler };
})();

// ---------- « Mes séries » (series.js, 4 déc. 2026, demande de David) ----------
// Les séries qu'un prof (pour = "classe") ou un élève (pour = "pote") a préparées, envoyées ou pas, gardées sur son
// compte : mesSeries/{id} (règles : firestore.rules ; lues par leur propriétaire seul). Pas d'expiration.
// Champs : titre, questions (texte JSON { v: 2, elements }), envois (texte JSON { l: [envoi], enLigne }), cree, maj.
//   envoi d'un prof = { c: code de la classe, n: nom de la classe, d: id de la série dans la classe, le: ms } ;
//   envoi d'un élève = { le: ms } ; enLigne = l'id de la série rangée pour le lien (series/{id}), s'il y en a une.
// Photos : mesSeries/{id}/photos/{pid}, déjà réduites par series.js.
window.MesSeries = (() => {
  const MAX = 50;
  const LETTRES = "abcdefghijkmnpqrstuvwxyz23456789";
  const erreur = code => Object.assign(new Error(code), { code });
  const tirer = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => LETTRES[x % LETTRES.length]).join("");
  const pret = () => { lancerCompte(); return Promise.race([firebase, new Promise((_, non) => setTimeout(() => non(erreur("reseau")), 12000))]); };
  const moi = () => { if (!window.compteUid) throw erreur("compte"); return window.compteUid; };
  const lireJSON = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const millis = t => (t && typeof t.toMillis === "function" ? t.toMillis() : 0);
  const photosDe = contenu => (contenu && Array.isArray(contenu.elements) ? contenu.elements : [])
    .map(e => e && e.eleve && e.eleve.photo).filter(p => typeof p === "string" && /^[a-z0-9]{6}$/.test(p));
  const propresEnvois = e => {
    const l = (e && Array.isArray(e.l) ? e.l : []).filter(x => x && typeof x.le === "number").slice(-40);
    const r = { l };
    if (e && typeof e.enLigne === "string" && /^[a-z0-9]{8}$/.test(e.enLigne)) r.enLigne = e.enLigne;
    return r;
  };
  const versSerie = d => {
    const x = d.data(), contenu = lireJSON(x.questions);
    return { id: d.id, pour: x.pour, titre: x.titre || "", contenu: contenu && Array.isArray(contenu.elements) ? contenu : { v: 2, elements: [] },
      envois: propresEnvois(lireJSON(x.envois)), cree: millis(x.cree), maj: millis(x.maj) };
  };

  // Ses séries (prof : "classe", élève : "pote"), les plus récemment changées d'abord
  async function liste(pour) {
    const uid = moi();
    const { F, db } = await pret();
    const s = await F.getDocs(F.query(F.collection(db, "mesSeries"), F.where("proprietaire", "==", uid)));
    return s.docs.map(versSerie).filter(x => !pour || x.pour === pour).sort((a, b) => b.maj - a.maj);
  }
  // Une série avec ses photos ({ pid: image }), ou null
  async function lire(id) {
    moi();
    const { F, db } = await pret();
    const s = await F.getDoc(F.doc(db, "mesSeries", id)).catch(e => { if (e && e.code === "permission-denied") return null; throw e; });
    if (!s || !s.exists()) return null;
    const x = versSerie(s);
    x.photos = {};
    await Promise.all(photosDe(x.contenu).map(async p => {
      try { const ps = await F.getDoc(F.doc(db, "mesSeries", id, "photos", p)); if (ps.exists()) x.photos[p] = ps.data().image; } catch (e) {}
    }));
    return x;
  }
  // Crée (id null) ou met à jour. photos : celles que cite le contenu (les nouvelles partent, les inutiles s'effacent).
  // envois : laissé tel quel s'il est absent (mise à jour). Renvoie l'id.
  async function enregistrer({ id, pour, titre, contenu, photos, envois }) {
    const uid = moi();
    const { F, db } = await pret();
    const texte = JSON.stringify(contenu);
    if (texte.length > 60000) throw erreur("trop-long");
    const voulues = photosDe(contenu);
    let anciennes = [];
    const champs = { titre: String(titre || "").slice(0, 60), questions: texte, maj: F.serverTimestamp() };
    if (envois) champs.envois = JSON.stringify(propresEnvois(envois));
    if (id) {
      const s = await F.getDoc(F.doc(db, "mesSeries", id)).catch(() => null);
      if (!s || !s.exists()) throw erreur("introuvable");
      anciennes = photosDe(lireJSON(s.data().questions));
      await F.updateDoc(F.doc(db, "mesSeries", id), champs);
    } else {
      if ((await liste()).length >= MAX) throw erreur("plein");
      id = tirer(8);
      await F.setDoc(F.doc(db, "mesSeries", id), Object.assign({ proprietaire: uid, pour, envois: JSON.stringify(propresEnvois(envois)), cree: F.serverTimestamp() }, champs));
    }
    await Promise.all(voulues.filter(p => !anciennes.includes(p)).map(p => (photos && photos[p]
      ? F.setDoc(F.doc(db, "mesSeries", id, "photos", p), { image: photos[p], proprietaire: uid }) : null)));
    await Promise.all(anciennes.filter(p => !voulues.includes(p)).map(p => F.deleteDoc(F.doc(db, "mesSeries", id, "photos", p)).catch(e => console.error(e))));
    return id;
  }
  // Ajoute un envoi (et l'id de la série en ligne d'un élève) sans toucher aux questions. Renvoie les envois.
  async function noterEnvoi(id, envoi, enLigne) {
    moi();
    const { F, db } = await pret();
    const ref = F.doc(db, "mesSeries", id);
    const s = await F.getDoc(ref);
    if (!s.exists()) throw erreur("introuvable");
    const e = propresEnvois(lireJSON(s.data().envois));
    e.l.push(Object.assign({ le: Date.now() }, envoi || {}));
    if (enLigne) e.enLigne = enLigne;
    const r = propresEnvois(e);
    await F.updateDoc(ref, { envois: JSON.stringify(r), maj: F.serverTimestamp() });
    return r;
  }
  async function supprimer(id) {
    moi();
    const { F, db } = await pret();
    let pids = [];
    try { const s = await F.getDoc(F.doc(db, "mesSeries", id)); if (s.exists()) pids = photosDe(lireJSON(s.data().questions)); } catch (e) {}
    await Promise.all(pids.map(p => F.deleteDoc(F.doc(db, "mesSeries", id, "photos", p)).catch(e => console.error(e))));
    await F.deleteDoc(F.doc(db, "mesSeries", id));
  }
  // Suppression du compte : toutes ses séries partent avec lui
  async function toutSupprimer() {
    if (!window.compteUid) return;
    for (const s of await liste()) await supprimer(s.id);
  }
  // Une fois (series.js garde la trace) : les séries qu'un prof a déjà envoyées à ses classes avant « Mes séries »
  // entrent dans Mes séries. Même titre et mêmes questions envoyés à plusieurs classes = une seule série, plusieurs envois.
  // deja = les ids des séries de classe déjà rangées (pour ne pas les ranger deux fois). Renvoie le nombre ajouté.
  async function rangerDevoirs(deja) {
    const uid = moi();
    const { F, db } = await pret();
    const classes = await F.getDocs(F.query(F.collection(db, "classes"), F.where("profs", "array-contains", uid)));
    const groupes = new Map();
    for (const c of classes.docs) {
      const dv = await F.getDocs(F.collection(db, "classes", c.id, "devoirs")).catch(() => ({ docs: [] }));
      for (const d of dv.docs) {
        const x = d.data();
        if (x.auteur !== uid || deja.has(d.id) || !lireJSON(x.questions)) continue;
        const cle = (x.titre || "") + "\n" + x.questions;
        if (!groupes.has(cle)) groupes.set(cle, { titre: x.titre || "", questions: x.questions, envois: [], source: [c.id, d.id] });
        groupes.get(cle).envois.push({ c: c.id, n: String(c.data().nom || "").slice(0, 40), d: d.id, le: millis(x.cree) || Date.now() });
      }
    }
    let n = 0;
    const deja50 = (await liste()).length;
    for (const g of groupes.values()) {
      if (deja50 + n >= MAX) break;
      const contenu = lireJSON(g.questions), photos = {};
      await Promise.all(photosDe(contenu).map(async p => {
        try { const ps = await F.getDoc(F.doc(db, "classes", g.source[0], "devoirs", g.source[1], "photos", p)); if (ps.exists()) photos[p] = ps.data().image; } catch (e) {}
      }));
      g.envois.sort((a, b) => a.le - b.le);
      await enregistrer({ id: null, pour: "classe", titre: g.titre, contenu, photos, envois: { l: g.envois } });
      n++;
    }
    return n;
  }
  return { MAX, liste, lire, enregistrer, noterEnvoi, supprimer, toutSupprimer, rangerDevoirs };
})();

async function demarrer() {
  // Les trois morceaux du SDK en même temps (avant le 4 déc. : l'un après l'autre, sensible sur un téléphone).
  // prof.html et classe.html les annoncent aussi dans leur <head> (modulepreload, même VERSION_SDK).
  const [{ initializeApp }, A, F] = await Promise.all([
    import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")]);

  const app = initializeApp(FIREBASE_CONFIG);
  const auth = A.getAuth(app);
  auth.languageCode = "fr";
  const db = F.getFirestore(app);
  // Tests en local seulement : sessionStorage « emulateur » = 1 sur localhost branche le site sur l'émulateur Firebase
  // (notes/tests/amis/) au lieu du vrai projet. Sans effet sur opticonversion.fr.
  let emulateur = false;
  try { emulateur = location.hostname === "localhost" && sessionStorage.getItem("emulateur") === "1"; } catch (e) {}
  if (emulateur) {
    A.connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    F.connectFirestoreEmulator(db, "localhost", 8085);
  }

  // Signalement d'erreur sur une question (sans compte, sans donnée personnelle)
  // Garde-fou : 1 signalement toutes les 30 secondes et 10 par jour au plus depuis ce navigateur
  // (évite les envois en double et protège le quota gratuit de Firebase).
  window.envoyerSignalement = async donnees => {
    const maintenant = Date.now();
    let envois = [];
    try { envois = JSON.parse(localStorage.getItem("signalements-envoyes") || "[]").filter(t => maintenant - t < 864e5); } catch (e) {}
    if (envois.length >= 10) throw Object.assign(new Error("limite"), { code: "limite-jour" });
    if (envois.length && maintenant - envois[envois.length - 1] < 30000) throw Object.assign(new Error("limite"), { code: "limite-delai" });
    await F.addDoc(F.collection(db, "signalements"), Object.assign({}, donnees, { date: F.serverTimestamp() }));
    envois.push(maintenant);
    try { localStorage.setItem("signalements-envoyes", JSON.stringify(envois)); } catch (e) {}
  };
  firebasePret({ F, db });

  // ---------- Mes amis (amis.html) ----------
  // Accès Firestore seul ; l'affichage est dans amis.html, le calcul du résumé dans rythme.js (calculerResumeAmi).
  // Règles : firestore.rules (codes, resumes, amities). Personne n'est visible tant qu'il n'a pas accepté un ami.
  const LETTRES_CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // sans 0, O, 1, I (faciles à confondre)
  const AMIS_MAX = 50, DEMANDES_PAR_JOUR = 20, DELAI_RESUME = 5 * 60000;
  const paire = (a, b) => (a < b ? a + "_" + b : b + "_" + a);
  const erreurAmis = code => Object.assign(new Error(code), { code });
  let minuterieResume = null;
  // Aperçu pour la pastille du profil, le bilan du QCM et l'accueil : gardé 5 minutes pour cet onglet
  // (sessionStorage « amis-apercu »), pour ne pas relire Firestore à chaque page.
  const DUREE_APERCU = 5 * 60000;
  const lireApercu = () => { try { return JSON.parse(sessionStorage.getItem("amis-apercu") || "null"); } catch (e) { return null; } };
  const garderApercu = a => { try { sessionStorage.setItem("amis-apercu", JSON.stringify(a)); } catch (e) {} };
  const oublierApercu = () => { try { sessionStorage.removeItem("amis-apercu"); sessionStorage.removeItem("volet-amis-liste"); } catch (e) {} };
  // « Ne pas montrer quand je révise » (23 déc. 2026) : les règles obligent à écrire l'heure de l'envoi (maj), et seul « jour »
  // peut changer. Ce jour-là veut dire « ne rien montrer » : le site n'affiche alors ni jour, ni heure, ni série de jours.
  // Le résumé en ligne fait foi : il est relu avant chaque envoi, un autre appareil a pu changer le réglage.
  const JOUR_CACHE = "2000-01-01";
  const masquer = d => { d.jour = JOUR_CACHE; d.serie = 0; d.semaine = Object.assign({}, d.semaine, { jours: 0 }); return d; };
  const jourLocalAmis = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function majPastille(demandes) {
    if (!icone) return;
    const n = String(demandes || 0);
    if (icone.dataset.demandes === n) return;
    icone.dataset.demandes = n;
    majIcone(icone);
  }
  const Amis = {
    uid: () => utilisateur ? utilisateur.uid : null,
    normaliserCode: c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""),
    codeValide: c => /^[A-HJ-NP-Z2-9]{6}$/.test(c),
    // Le résumé de l'élève connecté (null s'il n'a pas activé « Mes amis ») ; garde le code dans ce navigateur
    async monResume() {
      if (!utilisateur) return null;
      const snap = await F.getDoc(F.doc(db, "resumes", utilisateur.uid));
      const d = snap.exists() ? snap.data() : null;
      const local = lire("amis");
      if (d) {
        const cache = d.jour === JOUR_CACHE;
        if (local.code !== d.code) ecrire("amis", cache ? { code: d.code, discret: true } : { code: d.code });
        else if (!!local.discret !== cache) ecrire("amis", Object.assign({}, local, { discret: cache }));
      }
      if (!d && local.code) ecrire("amis", {});
      return d;
    },
    // Active « Mes amis » : tire un code libre, puis publie le résumé (lisible par les seuls amis acceptés)
    async activer() {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const deja = await Amis.monResume();
      if (deja) return deja.code;
      for (let essai = 0; essai < 6; essai++) {
        const tirage = crypto.getRandomValues(new Uint32Array(6));
        const code = Array.from(tirage, n => LETTRES_CODE[n % LETTRES_CODE.length]).join("");
        try {
          await F.setDoc(F.doc(db, "codes", code), { uid: utilisateur.uid });
        } catch (e) {
          if (e.code === "permission-denied") continue;      // code déjà pris par quelqu'un : on en tire un autre
          throw e;
        }
        ecrire("amis", { code });
        await Amis.envoyerResume({ force: true });
        window.compter?.("amis-active", "Mes amis activé");
        return code;
      }
      throw erreurAmis("code");
    },
    // Envoie le résumé s'il a changé, au plus toutes les 5 minutes (le dernier changement part à la fin du délai)
    async envoyerResume(options) {
      const force = options && options.force;
      clearTimeout(minuterieResume);
      const local = lire("amis");
      if (!utilisateur || !local.code || typeof window.calculerResumeAmi !== "function") return false;
      const discret = options && typeof options.discret === "boolean" ? options.discret : !!local.discret;
      const p = lire("profil");
      const donnees = Object.assign({ code: local.code, pseudo: String(p.pseudo || "").slice(0, 20), avatar: String(p.avatar || "").slice(0, 20),
        annee: String(p.annee || "").slice(0, 40) }, window.calculerResumeAmi());
      // Page sans les questions (Définitions, Atelier) : le nombre de questions et les thèmes viennent du dernier résumé envoyé
      if (donnees.sansQuestions) {
        delete donnees.sansQuestions;
        let avant = {};
        try { avant = JSON.parse(local.empreinte || "{}"); } catch (e) {}
        if (!avant.questions && Object.keys(lire("progression")).length) return false;
        Object.assign(donnees, { questions: avant.questions || 0, reussite: avant.reussite || {}, themes: avant.themes || "" });
      }
      if (discret) masquer(donnees);
      const empreinte = JSON.stringify(donnees);
      if (!force && empreinte === local.empreinte) return false;
      const attendre = (local.t || 0) + DELAI_RESUME - Date.now();
      if (!force && attendre > 0) { minuterieResume = setTimeout(() => Amis.envoyerResume().catch(e => console.error(e)), attendre); return false; }
      if (!force) {
        const enLigne = await Amis.monResume(), apres = lire("amis");
        if (!enLigne) return false;                                   // « Mes amis » arrêté depuis un autre appareil
        if (!!apres.discret !== discret) return Amis.envoyerResume(); // réglage changé depuis un autre appareil
      }
      await F.setDoc(F.doc(db, "resumes", utilisateur.uid), Object.assign({}, donnees, { maj: F.serverTimestamp() }));
      ecrire("amis", Object.assign({ code: local.code, empreinte, t: Date.now() }, discret ? { discret: true } : {}));
      return true;
    },
    estDiscret: () => !!lire("amis").discret,
    // Le réglage n'est gardé que si l'envoi a marché : la case ne ment jamais sur ce que les amis voient
    reglerDiscret: oui => Amis.envoyerResume({ force: true, discret: !!oui }),
    // Les résumés seuls, pour le volet (volet-amis.js) : une lecture par ami. Un ami qui t'a retiré disparaît de la liste.
    async resumes(amis) {
      const lus = await Promise.all(amis.map(async a => {
        try { const r = await F.getDoc(F.doc(db, "resumes", a.uid)); return Object.assign({}, a, { resume: r.exists() ? r.data() : null }); }
        catch (e) { if (e && e.code === "permission-denied") return null; throw e; }
      }));
      return lus.filter(Boolean);
    },
    // { demandes, amis, revises } : demandes reçues, nombre d'amis, et (avec { revises: true }) pseudos des amis
    // qui ont révisé aujourd'hui. Lit le cache s'il a moins de 5 minutes ; met la pastille du profil à jour.
    async apercu(options) {
      if (!utilisateur) return { demandes: 0, amis: 0, revises: [] };
      const veutRevises = !!(options && options.revises);
      const c = lireApercu();
      if (c && c.uid === utilisateur.uid && Date.now() - c.t < DUREE_APERCU && c.jour === jourLocalAmis() && (!veutRevises || c.revises)) {
        majPastille(c.demandes);
        return c;
      }
      const l = await (veutRevises ? Amis.liste() : Amis.liste({ sansResumes: true }));
      return Amis.retenirApercu(l, veutRevises);
    },
    retenirApercu(l, avecRevises) {
      const a = { uid: utilisateur.uid, t: Date.now(), jour: jourLocalAmis(), demandes: l.recues.length, amis: l.amis.length };
      const actifs = !avecRevises ? [] : l.amis.filter(x => x.resume && x.resume.jour === a.jour)
        .sort((x, y) => (y.resume.semaine && y.resume.semaine.questions || 0) - (x.resume.semaine && x.resume.semaine.questions || 0))
        .slice();
      if (avecRevises) {
        a.revises = actifs.map(x => x.resume.pseudo || x.pseudo || "Un ami");
        a.visages = actifs.slice(0, 3).map(x => ({ avatar: AVATARS.some(y => y.id === x.resume.avatar) ? x.resume.avatar : "", portee: x.resume.portee || 0 }));   // accueil.js, carteAmis
      }
      garderApercu(a);
      majPastille(a.demandes);
      return a;
    },
    // Amis acceptés (avec leur résumé), demandes reçues, demandes envoyées
    async liste(options) {
      if (!utilisateur) return { amis: [], recues: [], envoyees: [] };
      const moi = utilisateur.uid;
      const snap = await F.getDocs(F.query(F.collection(db, "amities"), F.where("membres", "array-contains", moi)));
      const amis = [], recues = [], envoyees = [];
      snap.forEach(d => {
        const a = d.data(), autre = a.membres.find(u => u !== moi);
        const item = { id: d.id, uid: autre, code: a.code, pseudo: a.pseudo, avatar: a.avatar, neuf: a.neuf === true && a.de !== moi };
        // Il a créé son compte avec mon lien : un étui légendaire, une seule fois par ami (etuis.js)
        if (item.neuf && window.Etuis) Etuis.ami(autre);
        if (a.accepte) amis.push(item);
        else (a.de === moi ? envoyees : recues).push(item);
      });
      if (options && options.sansResumes) return { amis, recues, envoyees };
      await Promise.all(amis.map(async ami => {
        try {
          const r = await F.getDoc(F.doc(db, "resumes", ami.uid));
          ami.resume = r.exists() ? r.data() : null;
        } catch (e) { console.error(e); ami.resume = null; }
      }));
      Amis.retenirApercu({ amis, recues }, true);      // la liste complète tient l'aperçu à jour (page Mes amis)
      return { amis, recues, envoyees };
    },
    // Demande d'ami avec le code de l'autre. Si l'autre nous avait déjà demandé, on accepte sa demande.
    async demander(texte, deja) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const code = Amis.normaliserCode(texte);
      if (!Amis.codeValide(code)) throw erreurAmis("format");
      const moi = utilisateur.uid;
      const c = await F.getDoc(F.doc(db, "codes", code));
      if (!c.exists()) throw erreurAmis("inconnu");
      const autre = c.data().uid;
      if (autre === moi) throw erreurAmis("soi");
      const etat = deja || await Amis.liste();
      const id = paire(moi, autre);
      if (etat.amis.some(a => a.id === id)) throw erreurAmis("deja-ami");
      if (etat.envoyees.some(a => a.id === id)) throw erreurAmis("deja-demande");
      if (etat.recues.some(a => a.id === id)) { await Amis.accepter(id); return "accepte"; }
      if (etat.amis.length + etat.envoyees.length >= AMIS_MAX) throw erreurAmis("max");
      const maintenant = Date.now();
      let envois = lire("amis-demandes");
      envois = (Array.isArray(envois) ? envois : []).filter(t => maintenant - t < 864e5);
      if (envois.length >= DEMANDES_PAR_JOUR) throw erreurAmis("limite");
      await Amis.activer();             // demander un ami, c'est aussi accepter qu'il voie ton résumé une fois la demande acceptée
      const p = lire("profil"), neuf = lireTexte("amis-neuf") === code;     // compte créé avec ce lien (synchroniser)
      await F.setDoc(F.doc(db, "amities", id), Object.assign({ membres: [moi, autre], de: moi, code, pseudo: String(p.pseudo || "").slice(0, 20),
        avatar: String(p.avatar || "").slice(0, 20), accepte: false, date: F.serverTimestamp() }, neuf ? { neuf: true } : {}));
      if (neuf) { ecrireTexte("amis-neuf", null); if (window.Etuis) Etuis.gagner("ami/bienvenue"); }
      envois.push(maintenant);
      ecrire("amis-demandes", envois);
      oublierApercu();
      window.compter?.("ami-demande", "Demande d'ami envoyée");
      return "demande";
    },
    async accepter(id) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      await Amis.activer();             // accepter, c'est montrer son résumé à cet ami
      await F.updateDoc(F.doc(db, "amities", id), { accepte: true });
      oublierApercu();
      window.compter?.("ami-accepte", "Demande d'ami acceptée");
    },
    // Refuser une demande, annuler la sienne, ou retirer un ami : il ne voit plus rien, et toi non plus
    async retirer(id) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      await F.deleteDoc(F.doc(db, "amities", id));
      oublierApercu();
    },
    // Tout arrêter : amitiés, résumé et code disparaissent
    async desactiver() {
      if (!utilisateur) return;
      const moi = utilisateur.uid;
      const snap = await F.getDocs(F.query(F.collection(db, "amities"), F.where("membres", "array-contains", moi)));
      await Promise.all(snap.docs.map(d => F.deleteDoc(d.ref)));
      // Sans code ami, plus rien à montrer à sa classe (liste de la classe)
      const classe = lire("classe").code;
      if (classe) await F.deleteDoc(F.doc(db, "classes", classe, "visibles", moi)).catch(e => console.error(e));
      const r = await F.getDoc(F.doc(db, "resumes", moi));
      if (r.exists()) {
        const code = r.data().code;
        await F.deleteDoc(r.ref);
        const c = await F.getDoc(F.doc(db, "codes", code));
        if (c.exists() && c.data().uid === moi) await F.deleteDoc(c.ref);
      }
      ecrire("amis", {});
      oublierApercu();
      majPastille(0);
    }
  };
  window.Amis = Amis;

  // ---------- Espace prof : la classe de l'élève, les classes du prof, les codes prof de David ----------
  // Accès Firestore seul ; l'affichage est dans classe.js (élève), prof.js (prof), gestion.js (David), le calcul du
  // résumé dans rythme.js (calculerResumeClasse, etatsQuestionsClasse). Règles : firestore.rules (Espace prof).
  // Un élève est dans une seule classe : appartenances/{uid} (lisible par lui seul) dit laquelle et garde dans
  // « compte » sa part déjà comptée dans les questions ratées de la classe (classes/{CODE}/stats/{épreuve}, des totaux
  // sans nom). Sa fiche classes/{CODE}/eleves/{uid} porte son prénom et son résumé, lus par les profs de la classe.
  // Détail : notes/coordination/espace-prof-technique.md.
  const ADMIN = "opticonversion.bts@gmail.com";
  const EPREUVES_CLASSE = ["U41", "U42", "U43", "U5", "U3"];
  const DELAI_CLASSE = 5 * 60000, ELEVES_MAX = 200;
  const tirerCode = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => LETTRES_CODE[x % LETTRES_CODE.length]).join("");
  const normaliserCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const nettoyerTexte = (t, max) => String(t || "").replace(/\s+/g, " ").trim().slice(0, max);
  // Empreinte courte d'un texte (pour ne renvoyer le résumé que s'il a changé, sans garder tout le texte)
  const empreinteTexte = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + "." + s.length; };
  const lireCompte = t => { try { const o = JSON.parse(t || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } };
  let minuterieClasse = null;

  // Ce qui change dans les totaux de la classe entre la part déjà comptée (avant) et l'état actuel (apres),
  // tous deux { "U5-012": 1 juste | 0 fausse } : { U5: { n: { id: ±1 }, f: { id: ±1 } } }
  function ecartsTotaux(avant, apres) {
    const ecarts = {};
    for (const id of new Set([...Object.keys(avant), ...Object.keys(apres)])) {
      const a = avant[id], b = apres[id];
      const dn = (b === 0 || b === 1 ? 1 : 0) - (a === 0 || a === 1 ? 1 : 0);
      const df = (b === 0 ? 1 : 0) - (a === 0 ? 1 : 0);
      const ep = id.split("-")[0];
      if ((!dn && !df) || !EPREUVES_CLASSE.includes(ep)) continue;
      const e = ecarts[ep] || (ecarts[ep] = {});
      if (dn) (e.n || (e.n = {}))[id] = F.increment(dn);
      if (df) (e.f || (e.f = {}))[id] = F.increment(df);
    }
    return ecarts;
  }
  // Écrit ces écarts dans la transaction (jamais de carte vide : avec merge, elle effacerait les totaux)
  function poserEcarts(t, code, ecarts) {
    for (const [ep, e] of Object.entries(ecarts)) t.set(F.doc(db, "classes", code, "stats", ep), e, { merge: true });
  }

  // Séries du prof : une série lue depuis Firestore (classes/{code}/devoirs/{id}) ; c = la classe (noms des profs)
  const lireJSON = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  const millis = t => (t && typeof t.toMillis === "function" ? t.toMillis() : 0);
  const photosDevoir = contenu => (contenu && Array.isArray(contenu.elements) ? contenu.elements : [])
    .map(e => e && e.eleve && e.eleve.photo).filter(p => typeof p === "string" && /^[a-z0-9]{6}$/.test(p));
  // La note d'un élève à une série (reponses : le détail, texte « | », absent pour une note envoyée avant le 4 déc. 2026)
  const noteDevoir = d => ({ score: d.data().score, total: d.data().total, date: millis(d.data().date),
    reponses: typeof d.data().reponses === "string" ? d.data().reponses.split("|") : null });
  const totauxDevoir = t => (t.exists() ? { n: t.data().n || 0, f: t.data().f || {} } : { n: 0, f: {} });
  function devoirDe(code, s, c) {
    const d = s.data(), contenu = lireJSON(d.questions);
    const fiche = (c && c.equipe && c.equipe[d.auteur]) || {};
    return { code, id: s.id, titre: d.titre || "", auteur: d.auteur, contenu,
      // nb : les questions notées ; traces : les tracés (« Créer un tracé »), hors de la note
      nb: contenu && Array.isArray(contenu.elements) ? contenu.elements.filter(e => !(e && e.trace)).length : 0,
      traces: contenu && Array.isArray(contenu.elements) ? contenu.elements.filter(e => e && e.trace).length : 0,
      cree: millis(d.cree), limite: d.limite ? millis(d.limite) : null, modifie: d.modifie ? millis(d.modifie) : null,
      profNom: fiche.nom || "", matiere: fiche.matiere || "" };
  }
  // Les montures que voient les profs de la classe dans la fiche de l'élève : numéros gagnés (400 au plus) et celle qu'il porte
  // (0 = lunettes d'origine). Rien d'autre de la vitrine (pas les thèmes réussis). Règles : membreValide.
  function monturesPourProfs(v) {
    if (v === undefined) v = typeof window.vitrinePourAutres === "function" ? window.vitrinePourAutres() : null;
    if (!v) return {};
    const montures = (Array.isArray(v.montures) ? v.montures : []).filter(n => Number.isInteger(n) && n >= 1 && n <= 400).slice(0, 400);
    const portee = montures.includes(v.portee) ? v.portee : 0;
    return { montures, portee };
  }
  const classesLues = new Map();      // Classe.lire : code → { t, p } (8 secondes)
  const tirerMinuscules = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join("");

  const Classe = {
    normaliserCode,
    codeValide: c => /^[A-HJ-NP-Z2-9]{6}$/.test(c),
    // La classe d'un code (nom, école, profs) : lisible même sans compte ; null si le code ne correspond à rien, ou si
    // David est en train de la supprimer (fermee, Gestion.supprimerClasse).
    // Gardée 8 secondes (une page lit souvent la même classe deux ou trois fois de suite en s'ouvrant) ;
    // { frais: true } relit toujours (avant de modifier la classe).
    async lire(code, options) {
      const deja = classesLues.get(code);
      if (!(options && options.frais) && deja && Date.now() - deja.t < 8000) return deja.p.then(c => c && Object.assign({}, c));
      const p = F.getDoc(F.doc(db, "classes", code)).then(s => (s.exists() && !s.data().fermee ? Object.assign({ code }, s.data()) : null));
      classesLues.set(code, { t: Date.now(), p });
      p.catch(() => classesLues.delete(code));
      return p.then(c => c && Object.assign({}, c));
    },
    // La classe de l'élève connecté : { classe, prenom } ; null s'il n'en a pas ; { retire: classe } s'il en a été
    // retiré ou si elle a été supprimée (sa part est alors enlevée des totaux et son appartenance effacée).
    // codeAttendu (classe.html#CODE) : sa fiche et la classe sont lues EN MÊME TEMPS que l'appartenance (un seul
    // aller-retour avec Firebase quand l'élève est bien dans cette classe).
    async maClasse(codeAttendu) {
      if (!utilisateur) return null;
      const moi = utilisateur.uid;
      const ficheDe = code => F.getDoc(F.doc(db, "classes", code, "eleves", moi));
      let ficheAttendue = null;
      if (codeAttendu) { ficheAttendue = ficheDe(codeAttendu); ficheAttendue.catch(() => {}); Classe.lire(codeAttendu).catch(() => {}); }
      const a = await F.getDoc(F.doc(db, "appartenances", moi));
      if (!a.exists()) { if (lire("classe").code) ecrire("classe", {}); return null; }
      const code = a.data().classe;
      const [c, m] = await Promise.all([Classe.lire(code), code === codeAttendu ? ficheAttendue : ficheDe(code)]);
      if (c && m.exists()) {
        if (lire("classe").code !== code) ecrire("classe", { code });
        return { classe: c, prenom: m.data().prenom };
      }
      await Classe.quitter();
      ecrire("classe", { retire: (c && c.nom) || "" });      // le profil le dira une fois à l'élève
      return { retire: c || { code, nom: "" } };
    },
    // Rejoindre une classe avec « Prénom + initiale » : quitte d'abord l'ancienne s'il y en a une
    async rejoindre(texteCode, prenom) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const code = normaliserCode(texteCode), p = nettoyerTexte(prenom, 30);
      if (!Classe.codeValide(code)) throw erreurAmis("format");
      if (!p) throw erreurAmis("prenom");
      const c = await Classe.lire(code);
      if (!c) throw erreurAmis("inconnu");
      if ((c.profs || []).includes(utilisateur.uid)) throw erreurAmis("prof");
      const etat = await Classe.maClasse();
      if (etat && etat.classe) {
        if (etat.classe.code === code) throw erreurAmis("deja");
        await Classe.quitter();
      }
      const profil = lire("profil"), moi = utilisateur.uid;
      const resume = typeof window.calculerResumeClasse === "function" ? window.calculerResumeClasse() : {};
      const b = F.writeBatch(db);
      b.set(F.doc(db, "classes", code, "eleves", moi), Object.assign({ prenom: p, pseudo: String(profil.pseudo || "").slice(0, 20),
        avatar: String(profil.avatar || "").slice(0, 20), rejoint: F.serverTimestamp() }, resume, monturesPourProfs(), { maj: F.serverTimestamp() }));
      b.set(F.doc(db, "appartenances", moi), { classe: code, compte: "{}" });
      await b.commit();
      ecrire("classe", { code });
      window.compter?.("classe-rejointe", "Classe rejointe");
      // Sa part dans les questions ratées de la classe : envoyée sans faire attendre l'élève (si la page se ferme avant,
      // elle part à la prochaine réponse, l'empreinte n'étant pas encore gardée)
      Classe.envoyer({ force: true }).catch(e => console.error(e));
      return c;
    },
    async changerPrenom(prenom) {
      const p = nettoyerTexte(prenom, 30), code = lire("classe").code;
      if (!utilisateur || !code) throw erreurAmis("deconnecte");
      if (!p) throw erreurAmis("prenom");
      await F.updateDoc(F.doc(db, "classes", code, "eleves", utilisateur.uid), { prenom: p, maj: F.serverTimestamp() });
    },
    // ---------- Séries du prof (3 déc. 2026) ----------
    // Les séries envoyées à sa classe, avec sa note du premier essai : [{ id, titre, nb, limite (ms|null), cree (ms),
    // profNom, matiere, note: { score, total } | null }], les plus récentes d'abord. [] sans classe.
    async devoirs() {
      const code = lire("classe").code;
      if (!utilisateur || !code) return [];
      const [c, s] = await Promise.all([Classe.lire(code), F.getDocs(F.collection(db, "classes", code, "devoirs"))]);
      const liste = s.docs.map(d => devoirDe(code, d, c));
      await Promise.all(liste.map(async x => {
        const n = await F.getDoc(F.doc(db, "classes", code, "devoirs", x.id, "notes", utilisateur.uid));
        x.note = n.exists() ? { score: n.data().score, total: n.data().total } : null;
      }));
      return liste.sort((a, b) => b.cree - a.cree);
    },
    // Une série du prof à faire (élève de la classe) ou à revoir (prof de la classe) : la même chose que devoirs()
    // pour une série, plus { code, contenu, photos, estProf }. null si elle n'existe plus ou n'est pas lisible.
    async lireDevoir(code, id) {
      if (!utilisateur || !Classe.codeValide(code) || !/^[a-z0-9]{8}$/.test(id)) return null;
      // La série, la classe et sa note éventuelle en même temps (un aller-retour), puis les photos s'il y en a
      let s, c, n;
      try {
        [s, c, n] = await Promise.all([F.getDoc(F.doc(db, "classes", code, "devoirs", id)), Classe.lire(code),
          F.getDoc(F.doc(db, "classes", code, "devoirs", id, "notes", utilisateur.uid)).catch(() => null)]);
      } catch (e) { if (e && e.code === "permission-denied") return null; throw e; }
      if (!s.exists()) return null;
      const x = devoirDe(code, s, c);
      if (!x.contenu) return null;
      x.estProf = !!(c && (c.profs || []).includes(utilisateur.uid));
      x.photos = {};
      await Promise.all(photosDevoir(x.contenu).map(async p => {
        try { const ps = await F.getDoc(F.doc(db, "classes", code, "devoirs", id, "photos", p)); if (ps.exists()) x.photos[p] = ps.data().image; } catch (e) {}
      }));
      x.note = !x.estProf && n && n.exists() ? { score: n.data().score, total: n.data().total } : null;
      return x;
    },
    // Où en est l'élève pendant son premier essai (4 déc. 2026, choix de David) : le nombre de questions faites sur le
    // total, jamais juste ou faux. Le prof le voit en direct (Prof.suivreDevoir) ; effacé quand la note part.
    // Rien à attendre : un envoi raté (réseau, plus dans la classe) ne gêne ni la série ni la note.
    envoyerAvancement(code, id, fait, total) {
      if (!utilisateur || !Classe.codeValide(code) || !/^[a-z0-9]{8}$/.test(id)) return;
      if (!Number.isInteger(total) || total < 1 || total > 30 || !Number.isInteger(fait) || fait < 0 || fait > total) return;
      F.setDoc(F.doc(db, "classes", code, "devoirs", id, "encours", utilisateur.uid), { fait, total, maj: F.serverTimestamp() })
        .catch(() => {});
    },
    // La note du premier essai, et sa part sans nom dans les questions ratées (ratees = positions, à partir de 0).
    // reponses : le détail, un texte par question dans l'ordre du prof, séparés par « | » (series.js, texteReponses).
    // Renvoie "envoyee", ou "deja" si une note existait (le premier essai compte seul).
    async envoyerNote(code, id, { score, total, ratees, reponses }) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const refN = F.doc(db, "classes", code, "devoirs", id, "notes", utilisateur.uid);
      const f = {};
      (ratees || []).filter(k => Number.isInteger(k) && k >= 0 && k < 30).forEach(k => { f[k] = F.increment(1); });
      // Le détail des réponses (depuis le 4 déc. 2026, choix de David : le prof voit la lettre choisie à SES séries)
      const note = { score, total, date: F.serverTimestamp() };
      if (typeof reponses === "string" && reponses.length <= 600) note.reponses = reponses;
      const b = F.writeBatch(db);
      b.set(refN, note);
      b.set(F.doc(db, "classes", code, "devoirs", id, "totaux", "total"), Object.keys(f).length ? { n: F.increment(1), f } : { n: F.increment(1) }, { merge: true });
      // Pas de lecture avant : une note existe déjà = création refusée par les règles (la note ne se modifie jamais)
      // La note est là : « en cours » (envoyerAvancement) n'a plus lieu d'être. À part, pour qu'un échec ne gêne pas la note.
      // Aussi quand la note existait déjà : la même série ouverte dans un 2e onglet a pu réécrire « en cours » après la
      // première note (vu par le banc d'essai du 4 déc. 2026).
      const sansEnCours = () => F.deleteDoc(F.doc(db, "classes", code, "devoirs", id, "encours", utilisateur.uid)).catch(() => {});
      try { await b.commit(); }
      catch (e) {
        if (e && e.code === "permission-denied" && (await F.getDoc(refN).catch(() => null))?.exists()) { sansEnCours(); return "deja"; }
        throw e;
      }
      sansEnCours();
      return "envoyee";
    },
    // Quitter : sa part est enlevée des totaux, sa fiche (prénom, résumé) et son appartenance sont effacées
    async quitter() {
      if (!utilisateur) return;
      const moi = utilisateur.uid, refA = F.doc(db, "appartenances", moi);
      clearTimeout(minuterieClasse);
      // Ses notes des séries du prof partent aussi : la liste des séries se lit AVANT de partir (seuls les élèves de la
      // classe la lisent), puis les notes s'effacent EN MÊME TEMPS que le départ (sur un téléphone, chaque aller-retour
      // avec Firebase compte : avant le 4 déc., « Quitter » restait plusieurs secondes sans rien montrer)
      const codeLocal = lire("classe").code;
      let notes = Promise.resolve();
      if (codeLocal) {
        try {
          const s = await F.getDocs(F.collection(db, "classes", codeLocal, "devoirs"));
          notes = Promise.all(s.docs.flatMap(d => ["notes", "encours"].map(n =>
            F.deleteDoc(F.doc(db, "classes", codeLocal, "devoirs", d.id, n, moi)).catch(() => {}))));
        } catch (e) {}
      }
      const depart = F.runTransaction(db, async t => {
        const a = await t.get(refA);
        if (!a.exists()) return;
        const code = a.data().classe;
        const c = await t.get(F.doc(db, "classes", code));
        if (c.exists()) {
          if (!c.data().fermee) poserEcarts(t, code, ecartsTotaux(lireCompte(a.data().compte), {}));
          t.delete(F.doc(db, "classes", code, "eleves", moi));
          t.delete(F.doc(db, "classes", code, "visibles", moi));
        }
        t.delete(refA);
      });
      await Promise.all([depart, notes]);
      ecrire("classe", {});
    },
    // Envoie le résumé et la part dans les questions ratées s'ils ont changé, au plus toutes les 5 minutes
    async envoyer(options) {
      const force = options && options.force;
      clearTimeout(minuterieClasse);
      const local = lire("classe");
      if (!utilisateur || !local.code || typeof window.calculerResumeClasse !== "function") return false;
      const p = lire("profil"), totaux = window.calculerResumeClasse();
      if (!totaux) return false;        // page sans les questions (Définitions, Atelier) : rien à compter ici
      const resume = Object.assign({ pseudo: String(p.pseudo || "").slice(0, 20), avatar: String(p.avatar || "").slice(0, 20) }, totaux);
      const etats = window.etatsQuestionsClasse();
      // La vitrine (montures et thèmes réussis) part dans la liste de la classe ; les profs, eux, voient seulement les
      // montures (gagnées et portée), dans la fiche de l'élève (10 déc. 2026, choix de David) : jamais les thèmes réussis
      const vitrine = typeof window.vitrinePourAutres === "function" ? window.vitrinePourAutres() : null;
      const empreinte = empreinteTexte(JSON.stringify(resume) + JSON.stringify(etats) + JSON.stringify(vitrine));
      if (!force && empreinte === local.empreinte) return false;
      const attendre = (local.t || 0) + DELAI_CLASSE - Date.now();
      if (!force && attendre > 0) { minuterieClasse = setTimeout(() => Classe.envoyer().catch(e => console.error(e)), attendre); return false; }
      const moi = utilisateur.uid, code = local.code;
      const refA = F.doc(db, "appartenances", moi), refM = F.doc(db, "classes", code, "eleves", moi);
      const refV = F.doc(db, "classes", code, "visibles", moi);
      const r = await F.runTransaction(db, async t => {
        const a = await t.get(refA);
        if (!a.exists() || a.data().classe !== code) return "ailleurs";
        const m = await t.get(refM);
        if (!m.exists()) return "retire";
        const v = await t.get(refV);
        poserEcarts(t, code, ecartsTotaux(lireCompte(a.data().compte), etats));
        t.update(refA, { compte: JSON.stringify(etats) });
        t.set(refM, Object.assign({ prenom: m.data().prenom, rejoint: m.data().rejoint }, resume, monturesPourProfs(vitrine), { maj: F.serverTimestamp() }));
        // Visible de sa classe : son pseudo et son personnage suivent ceux du profil (jamais un pseudo vide : profil
        // pas encore arrivé sur cet appareil, ou effacé ; la liste garderait sinon un élève sans nom)
        const memeVitrine = !vitrine || JSON.stringify([v.exists() && v.data().montures, v.exists() && v.data().portee, v.exists() && v.data().themes]) === JSON.stringify([vitrine.montures, vitrine.portee, vitrine.themes]);
        if (v.exists() && resume.pseudo && (v.data().pseudo !== resume.pseudo || v.data().avatar !== resume.avatar || !memeVitrine)) {
          t.set(refV, Object.assign({ pseudo: resume.pseudo, avatar: resume.avatar, code: v.data().code }, vitrine || {}, { maj: F.serverTimestamp() }));
        }
        return "ok";
      });
      if (r === "ok") { ecrire("classe", Object.assign(lire("classe"), { code, empreinte, t: Date.now() })); return true; }
      await Classe.maClasse();      // retiré par le prof, classe supprimée ou changée sur un autre appareil : on range
      return false;
    },
    // ---------- La liste de la classe pour les élèves (3 déc. 2026, choix de David) ----------
    // « Me montrer à ma classe » (décoché au départ) : son pseudo, son personnage et son code ami sont lus par les élèves
    // de la classe qui se montrent aussi, pour se demander en ami. Jamais le prénom (réservé aux profs). Se montrer
    // ouvre « Mes amis » s'il ne l'était pas (le code ami est créé). Appeler Classe.maClasse() avant.
    async estVisible() {
      const code = lire("classe").code;
      if (!utilisateur || !code) return false;
      return (await F.getDoc(F.doc(db, "classes", code, "visibles", utilisateur.uid))).exists();
    },
    async montrer() {
      const code = lire("classe").code;
      if (!utilisateur) throw erreurAmis("deconnecte");
      if (!code) throw erreurAmis("sans-classe");
      const p = lire("profil");
      if (!String(p.pseudo || "").trim()) throw erreurAmis("sans-pseudo");      // sans pseudo, personne ne le reconnaîtrait
      const codeAmi = await Amis.activer();
      const vitrine = typeof window.vitrinePourAutres === "function" ? window.vitrinePourAutres() : {};
      await F.setDoc(F.doc(db, "classes", code, "visibles", utilisateur.uid), Object.assign({ pseudo: String(p.pseudo || "").slice(0, 20),
        avatar: String(p.avatar || "").slice(0, 20), code: codeAmi }, vitrine, { maj: F.serverTimestamp() }));
      window.compter?.("classe-visible", "Visible de sa classe");
    },
    async cacher() {
      const code = lire("classe").code;
      if (!utilisateur || !code) return;
      await F.deleteDoc(F.doc(db, "classes", code, "visibles", utilisateur.uid));
    },
    // Les camarades qui se montrent (sans soi) : [{ uid, pseudo, avatar, code, montures?, portee?, themes? }], par pseudo ; null si on est caché
    async camarades() {
      const code = lire("classe").code;
      if (!utilisateur || !code || !(await Classe.estVisible())) return null;
      const s = await F.getDocs(F.collection(db, "classes", code, "visibles"));
      return s.docs.filter(d => d.id !== utilisateur.uid).map(d => Object.assign({ uid: d.id }, d.data()))
        .sort((a, b) => (a.pseudo || "~").localeCompare(b.pseudo || "~", "fr"));
    }
  };
  window.Classe = Classe;

  // Efface une liste de documents par paquets (un envoi Firestore prend 500 écritures au plus), dans l'ordre donné
  async function effacerTout(refs) {
    for (let i = 0; i < refs.length; i += 400) {
      const b = F.writeBatch(db);
      refs.slice(i, i + 400).forEach(ref => b.delete(ref));
      await b.commit();
    }
  }

  // Espace prof. Depuis le 23 déc. 2026 (choix de David), plus de code prof : tout compte crée sa classe.
  const Prof = {
    normaliserCode,
    ELEVES_MAX,
    CLASSES_MAX: 10,
    DEMANDES_MAX: 10,
    // La fiche prof du compte connecté ({ cree, demandes }), null s'il n'a jamais créé ni demandé de classe
    async moi() {
      if (!utilisateur) return null;
      const s = await F.getDoc(F.doc(db, "profs", utilisateur.uid));
      return s.exists() ? s.data() : null;
    },
    // Ce compte est-il prof ? Une seule lecture Firestore par onglet : la réponse est gardée dans sessionStorage
    // « compte-prof » ("uid:1" ou "uid:0", liée au compte : un autre compte redemande ; onglet seulement, donc hors
    // Coffre.CLES). Même clé, même format que le guide à 9 € de qcm.html. Mise à "uid:1" par marquerProf.
    async estProf() {
      if (!utilisateur) return false;
      const uid = utilisateur.uid;
      try { const v = sessionStorage.getItem("compte-prof"); if (v === uid + ":1" || v === uid + ":0") return v === uid + ":1"; } catch (e) {}
      const prof = !!(await Prof.moi());
      try { if (utilisateur && utilisateur.uid === uid) sessionStorage.setItem("compte-prof", uid + ":" + (prof ? "1" : "0")); } catch (e) {}
      return prof;
    },
    marquerProf() { try { sessionStorage.setItem("compte-prof", utilisateur.uid + ":1"); } catch (e) {} },
    async classes() {
      if (!utilisateur) return [];
      const s = await F.getDocs(F.query(F.collection(db, "classes"), F.where("profs", "array-contains", utilisateur.uid)));
      const temps = c => (c.cree && typeof c.cree.toMillis === "function" ? c.cree.toMillis() : 0);
      return s.docs.map(d => Object.assign({ code: d.id }, d.data())).filter(c => !c.fermee).sort((a, b) => temps(a) - temps(b));
    },
    // Nouvelle classe : nom, école, nom du prof vu par les élèves, matière ("" = autre). Renvoie son code (celui du
    // QR code). La fiche prof du compte s'écrit avec sa première classe.
    async creerClasse(champs) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const nom = nettoyerTexte(champs.nom, 40), ecole = nettoyerTexte(champs.ecole, 80), nomProf = nettoyerTexte(champs.nomProf, 40);
      if (!nom || !ecole || !nomProf) throw erreurAmis("champs");
      const [moi, siennes] = await Promise.all([Prof.moi(), Prof.classes()]);
      if (siennes.length >= Prof.CLASSES_MAX) throw erreurAmis("trop-de-classes");
      for (let essai = 0; essai < 6; essai++) {
        const code = tirerCode(6);
        if ((await F.getDoc(F.doc(db, "classes", code))).exists()) continue;     // code déjà pris : on en tire un autre
        const b = F.writeBatch(db);
        if (!moi) b.set(F.doc(db, "profs", utilisateur.uid), { cree: F.serverTimestamp() });
        b.set(F.doc(db, "classes", code), { nom, ecole, profs: [utilisateur.uid],
          equipe: { [utilisateur.uid]: { nom: nomProf, matiere: champs.matiere || "" } }, cree: F.serverTimestamp() });
        await b.commit();
        Prof.marquerProf();
        window.compter?.("classe-creee", "Classe créée");
        return code;
      }
      throw erreurAmis("code");
    },
    async modifierClasse(code, champs) {
      const nom = nettoyerTexte(champs.nom, 40), ecole = nettoyerTexte(champs.ecole, 80), nomProf = nettoyerTexte(champs.nomProf, 40);
      if (!nom || !ecole || !nomProf) throw erreurAmis("champs");
      await F.updateDoc(F.doc(db, "classes", code), { nom, ecole, ["equipe." + utilisateur.uid]: { nom: nomProf, matiere: champs.matiere || "" } });
    },
    // Les élèves de la classe (prénom, pseudo et résumé), et les totaux sans nom des questions ratées
    async eleves(code) {
      const s = await F.getDocs(F.collection(db, "classes", code, "eleves"));
      return s.docs.map(d => Object.assign({ uid: d.id }, d.data()));
    },
    async totaux(code) {
      const s = await F.getDocs(F.collection(db, "classes", code, "stats"));
      const r = {};
      s.forEach(d => { r[d.id] = d.data(); });
      return r;
    },
    async retirer(code, uid) {
      const dv = await F.getDocs(F.collection(db, "classes", code, "devoirs")).catch(() => ({ docs: [] }));
      const b = F.writeBatch(db);
      b.delete(F.doc(db, "classes", code, "eleves", uid));
      b.delete(F.doc(db, "classes", code, "visibles", uid));      // la liste de la classe pour les élèves
      dv.docs.forEach(d => {      // ses notes des séries, et où il en est d'une série commencée
        b.delete(F.doc(db, "classes", code, "devoirs", d.id, "notes", uid));
        b.delete(F.doc(db, "classes", code, "devoirs", d.id, "encours", uid));
      });
      await b.commit();
    },
    // ---------- Séries du prof (3 déc. 2026) ----------
    DEVOIRS_MAX: 50,
    // Envoyer une série à la classe : contenu = { v: 2, elements } (series.js), photos = { pid: image }, limite = ms|null
    async envoyerSerie(code, { titre, contenu, photos, limite }) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const texte = JSON.stringify(contenu);
      if (texte.length > 60000) throw erreurAmis("trop-long");
      const deja = await F.getDocs(F.collection(db, "classes", code, "devoirs"));
      if (deja.size >= Prof.DEVOIRS_MAX) throw erreurAmis("trop-de-series");
      const id = tirerMinuscules(8);
      const b = F.writeBatch(db);
      b.set(F.doc(db, "classes", code, "devoirs", id), { auteur: utilisateur.uid, titre: String(titre || "").slice(0, 60), questions: texte,
        cree: F.serverTimestamp(), limite: limite ? F.Timestamp.fromMillis(limite) : null });
      photosDevoir(contenu).forEach(p => { if (photos && photos[p]) b.set(F.doc(db, "classes", code, "devoirs", id, "photos", p), { image: photos[p] }); });
      await b.commit();
      window.compter?.("serie-classe-envoyee", "Série envoyée à une classe");
      return id;
    },
    // Modifier sa série après l'envoi (4 déc. 2026, choix de David). avant = le contenu de départ, au format enregistré
    // (pour savoir si les questions changent) ; enLigne = le contenu lu (Classe.lireDevoir), pour ses photos.
    // Titre et date : changés seuls. Questions changées : « modifie » prend l'heure du serveur (les notes reçues avant
    // gardent leur note, sans leur détail), les photos nouvelles partent, les photos plus utilisées s'effacent, et les
    // totaux sans nom repartent de zéro (« questions les plus ratées »). Un seul envoi.
    async modifierSerie(code, id, { titre, contenu, photos, limite, avant, enLigne }) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const texte = JSON.stringify(contenu);
      if (texte.length > 60000) throw erreurAmis("trop-long");
      const base = ["classes", code, "devoirs", id];
      const change = texte !== JSON.stringify(avant);
      const maj = { titre: String(titre || "").slice(0, 60), limite: limite ? F.Timestamp.fromMillis(limite) : null };
      if (change) { maj.questions = texte; maj.modifie = F.serverTimestamp(); }
      const b = F.writeBatch(db);
      b.update(F.doc(db, ...base), maj);
      if (change) {
        const anciennes = photosDevoir(enLigne || avant), nouvelles = photosDevoir(contenu);
        nouvelles.forEach(p => { if (!anciennes.includes(p) && photos && photos[p]) b.set(F.doc(db, ...base, "photos", p), { image: photos[p] }); });
        anciennes.forEach(p => { if (!nouvelles.includes(p)) b.delete(F.doc(db, ...base, "photos", p)); });
        b.delete(F.doc(db, ...base, "totaux", "total"));
      }
      await b.commit();
      window.compter?.("serie-classe-modifiee", "Série de classe modifiée");
      return change;
    },
    // Les séries de la classe (tous ses profs), les plus récentes d'abord, comme Classe.devoirs (sans note)
    // classe : celle que la page a déjà (prof.js), pour ne pas la relire
    async devoirs(code, classe) {
      const [c, s] = await Promise.all([classe || Classe.lire(code), F.getDocs(F.collection(db, "classes", code, "devoirs"))]);
      return s.docs.map(d => devoirDe(code, d, c)).sort((a, b) => b.cree - a.cree);
    },
    // Les résultats d'une série : notes par élève ({ uid: { score, total, date (ms) } }) et totaux sans nom ({ n, f })
    async resultatsDevoir(code, id) {
      const [ns, t] = await Promise.all([F.getDocs(F.collection(db, "classes", code, "devoirs", id, "notes")),
        F.getDoc(F.doc(db, "classes", code, "devoirs", id, "totaux", "total"))]);
      const notes = {};
      ns.forEach(d => { notes[d.id] = noteDevoir(d); });
      return { notes, totaux: totauxDevoir(t) };
    },
    // Suivre une série en direct (4 déc. 2026, choix de David), tant que le prof regarde ses notes : notes, totaux, et
    // où en sont les élèves qui la font ({ uid: { fait, total, maj (ms) } }). rappel({ notes, totaux, encours, change })
    // à chaque changement (change : "notes", "totaux" ou "encours"), une fois les trois lus. Renvoie la fonction qui arrête.
    // Firebase ne fait relire que ce qui change : une réponse d'élève = une lecture.
    suivreDevoir(code, id, rappel, erreur) {
      const base = ["classes", code, "devoirs", id], etat = { notes: null, totaux: null, encours: null };
      const pret = change => { if (etat.notes && etat.totaux && etat.encours) rappel({ ...etat, change }); };
      const rate = e => { console.error(e); if (erreur) erreur(e); };
      const arrets = [
        F.onSnapshot(F.collection(db, ...base, "notes"), s => {
          const notes = {};
          s.forEach(d => { notes[d.id] = noteDevoir(d); });
          etat.notes = notes; pret("notes");
        }, rate),
        F.onSnapshot(F.doc(db, ...base, "totaux", "total"), t => { etat.totaux = totauxDevoir(t); pret("totaux"); }, rate),
        F.onSnapshot(F.collection(db, ...base, "encours"), s => {
          const encours = {};
          s.forEach(d => {
            const x = d.data();
            if (Number.isInteger(x.fait) && Number.isInteger(x.total)) encours[d.id] = { fait: x.fait, total: x.total, maj: millis(x.maj) };
          });
          etat.encours = encours; pret("encours");
        }, rate)
      ];
      return () => arrets.forEach(a => a());
    },
    // Supprimer une série (son auteur, le responsable, ou David dans une classe fermée) : photos, notes et totaux d'abord
    async supprimerDevoir(code, id) {
      const base = ["classes", code, "devoirs", id];
      const s = await F.getDoc(F.doc(db, ...base));
      const pids = s.exists() ? photosDevoir(lireJSON(s.data().questions)) : [];
      const [ns, ec] = await Promise.all(["notes", "encours"].map(n => F.getDocs(F.collection(db, ...base, n))));
      await effacerTout([...pids.map(p => F.doc(db, ...base, "photos", p)), ...ns.docs.map(d => d.ref), ...ec.docs.map(d => d.ref),
        F.doc(db, ...base, "totaux", "total"), F.doc(db, ...base)]);
    },
    // Supprimer une classe (le responsable, ou David une fois la classe fermée) : les fiches des élèves, les totaux et les demandes d'abord, puis la classe
    async supprimerClasse(code) {
      // Les séries du prof (photos, notes, totaux) d'abord, une par une (un envoi pourrait dépasser 500 écritures)
      for (const d of (await F.getDocs(F.collection(db, "classes", code, "devoirs"))).docs) await Prof.supprimerDevoir(code, d.id);
      const [el, st, de] = await Promise.all(["eleves", "stats", "demandes"].map(n => F.getDocs(F.collection(db, "classes", code, n))));
      await effacerTout([...el.docs.flatMap(d => [d.ref, F.doc(db, "classes", code, "visibles", d.id)]),
        ...st.docs.map(d => d.ref), ...de.docs.map(d => d.ref), F.doc(db, "classes", code)]);
      classesLues.delete(code);
    },
    // ---------- Plusieurs profs dans une classe (3 déc. 2026) ----------
    // Le responsable est le premier de « profs » : celui qui a créé la classe, ou le plus ancien s'il est parti.
    PROFS_MAX: 8,
    estResponsable: c => !!(c && utilisateur && (c.profs || [])[0] === utilisateur.uid),
    // Ses demandes pour rejoindre la classe d'un collègue : [{ code, classe, demande }], les plus anciennes d'abord ;
    // refusee: true si la demande n'y est plus sans qu'il soit entré (dit une fois, puis oubliée). Une demande acceptée
    // ou une classe supprimée s'oublie sans rien dire.
    async mesDemandes() {
      const moi = await Prof.moi(), codes = (moi && moi.demandes) || [];
      const liste = (await Promise.all(codes.map(async code => {
        const [classe, d] = await Promise.all([Classe.lire(code, { frais: true }), F.getDoc(F.doc(db, "classes", code, "demandes", utilisateur.uid))]);
        if (classe && d.exists()) return { code, classe, demande: d.data() };
        return { code, classe, refusee: !!classe && !(classe.profs || []).includes(utilisateur.uid), finie: true };
      })));
      const finies = liste.filter(x => x.finie).map(x => x.code);
      if (finies.length) F.updateDoc(F.doc(db, "profs", utilisateur.uid), { demandes: F.arrayRemove(...finies) }).catch(e => console.error(e));
      return liste.filter(x => !x.finie || x.refusee);
    },
    // Demander à rejoindre la classe d'un collègue, avec son code : le responsable, ou David, accepte
    async demander(texteCode, champs) {
      if (!utilisateur) throw erreurAmis("deconnecte");
      const code = normaliserCode(texteCode), nomProf = nettoyerTexte(champs.nomProf, 40);
      if (!Classe.codeValide(code)) throw erreurAmis("format");
      if (!nomProf) throw erreurAmis("nom-prof");
      const [moi, c, m, deja] = await Promise.all([Prof.moi(), Classe.lire(code, { frais: true }),
        F.getDoc(F.doc(db, "classes", code, "eleves", utilisateur.uid)), F.getDoc(F.doc(db, "classes", code, "demandes", utilisateur.uid))]);
      if (!c) throw erreurAmis("classe-inconnue");
      if ((c.profs || []).includes(utilisateur.uid)) throw erreurAmis("deja-prof");
      if (m.exists()) throw erreurAmis("eleve");
      if (deja.exists()) throw erreurAmis("deja-demande");
      if ((c.retires || []).includes(utilisateur.uid)) throw erreurAmis("retire");
      if ((c.profs || []).length >= Prof.PROFS_MAX) throw erreurAmis("pleine");
      if (((moi && moi.demandes) || []).length >= Prof.DEMANDES_MAX) throw erreurAmis("trop-de-demandes");
      const b = F.writeBatch(db), fiche = F.doc(db, "profs", utilisateur.uid);
      if (moi) b.update(fiche, { demandes: F.arrayUnion(code) }); else b.set(fiche, { cree: F.serverTimestamp(), demandes: [code] });
      b.set(F.doc(db, "classes", code, "demandes", utilisateur.uid), { nom: nomProf, matiere: champs.matiere || "", cree: F.serverTimestamp() });
      await b.commit();
      Prof.marquerProf();
      return c;
    },
    async annulerDemande(code) {
      const b = F.writeBatch(db);
      b.delete(F.doc(db, "classes", code, "demandes", utilisateur.uid));
      b.update(F.doc(db, "profs", utilisateur.uid), { demandes: F.arrayRemove(code) });
      await b.commit();
    },
    // Les demandes en attente d'une classe (lues par son responsable et par David), les plus anciennes d'abord
    async demandes(code) {
      const s = await F.getDocs(F.collection(db, "classes", code, "demandes"));
      const temps = d => (d.cree && typeof d.cree.toMillis === "function" ? d.cree.toMillis() : 0);
      return s.docs.map(d => Object.assign({ uid: d.id }, d.data())).sort((a, b) => temps(a) - temps(b));
    },
    // Accepter (le responsable, ou David à sa place) : le collègue entre avec le nom et la matière de sa demande
    async accepter(code, uid) {
      const d = await F.getDoc(F.doc(db, "classes", code, "demandes", uid));
      if (!d.exists()) throw erreurAmis("demande-partie");
      const b = F.writeBatch(db);
      b.update(F.doc(db, "classes", code), { profs: F.arrayUnion(uid), ["equipe." + uid]: { nom: d.data().nom, matiere: d.data().matiere || "" } });
      b.delete(d.ref);
      await b.commit();
    },
    async refuser(code, uid) { await F.deleteDoc(F.doc(db, "classes", code, "demandes", uid)); },
    // Quitter une classe où il reste un autre prof (le dernier supprime la classe)
    async quitterClasse(code) {
      await F.updateDoc(F.doc(db, "classes", code), { profs: F.arrayRemove(utilisateur.uid), ["equipe." + utilisateur.uid]: F.deleteField() });
    },
    // Le responsable retire un collègue (ou David n'importe quel prof, jamais le dernier) : il ne pourra plus rejoindre
    // cette classe, sauf si David le débloque. Si David retire le responsable, le suivant le devient.
    async retirerCollegue(code, uid) {
      await F.updateDoc(F.doc(db, "classes", code), { profs: F.arrayRemove(uid), ["equipe." + uid]: F.deleteField(), retires: F.arrayUnion(uid) });
    },
    // Passer la main : le prof choisi devient responsable (en tête de la liste), l'ancien reste dans la classe.
    // Le responsable le fait lui-même, ou David à sa place (Gestion.nommerResponsable).
    async nommerResponsable(code, uid) {
      const c = await Classe.lire(code, { frais: true });
      if (!c) throw erreurAmis("classe-inconnue");
      const profs = c.profs || [];
      if (!profs.includes(uid)) throw erreurAmis("plus-prof");
      if (profs[0] === uid) return;
      await F.updateDoc(F.doc(db, "classes", code), { profs: [uid].concat(profs.filter(p => p !== uid)) });
    },
    // Suppression du compte : ses demandes en attente, puis il quitte les classes partagées avec un collègue,
    // supprime les autres (élèves et totaux compris), puis sa fiche prof
    async arreter() {
      if (!utilisateur || !(await Prof.moi())) return;
      for (const x of await Prof.mesDemandes()) if (x.demande) await Prof.annulerDemande(x.code);
      for (const c of await Prof.classes()) {
        if ((c.profs || []).length > 1) await Prof.quitterClasse(c.code);
        else await Prof.supprimerClasse(c.code);
      }
      await F.deleteDoc(F.doc(db, "profs", utilisateur.uid));
    }
  };
  window.Prof = Prof;

  // Page de gestion de David (gestion.html) : seulement le compte Opticonversion (vérifié aussi par les règles)
  const Gestion = {
    estAdmin: () => !!(utilisateur && utilisateur.email === ADMIN && utilisateur.emailVerified),
    // Toutes les classes, les plus récentes d'abord (nom, école, profs ; jamais les élèves) avec leurs demandes en
    // attente, pour accepter ou refuser à la place d'un responsable absent (mêmes écritures que le responsable :
    // Prof.accepter, Prof.refuser). fermee : une suppression commencée et pas finie (réseau coupé), à relancer.
    async classes() {
      if (!Gestion.estAdmin()) throw erreurAmis("admin");
      const s = await F.getDocs(F.collection(db, "classes"));
      const liste = s.docs.map(d => Object.assign({ code: d.id }, d.data(), { cree: millis(d.data().cree) })).sort((a, b) => b.cree - a.cree);
      await Promise.all(liste.map(async c => { c.demandes = await Prof.demandes(c.code); }));
      return liste;
    },
    // Supprimer n'importe quelle classe (23 déc. 2026, demande de David) : elle est d'abord fermée (plus personne n'y
    // entre, elle disparaît de l'espace des profs), puis tout ce qu'elle contient s'efface, la classe en dernier.
    // Rien de ce qu'elle contient n'est affiché. Interrompue, elle se relance : la classe reste dans la liste, fermée.
    async supprimerClasse(code) {
      if (!Gestion.estAdmin()) throw erreurAmis("admin");
      const s = await F.getDoc(F.doc(db, "classes", code));
      if (!s.exists()) return;
      if (!s.data().fermee) await F.updateDoc(s.ref, { fermee: true });
      await Prof.supprimerClasse(code);
    },
    accepter: (code, uid) => Prof.accepter(code, uid),
    refuser: (code, uid) => Prof.refuser(code, uid),
    // Questionnaire du 3 déc. 2026 : David nomme un autre responsable, retire un prof (jamais le dernier ; le
    // suivant devient responsable) et débloque un prof retiré (il peut de nouveau demander).
    nommerResponsable: (code, uid) => Prof.nommerResponsable(code, uid),
    async retirerProf(code, uid) {
      const c = await Classe.lire(code, { frais: true });
      if (!c || !(c.profs || []).includes(uid)) throw erreurAmis("plus-prof");
      if (c.profs.length < 2) throw erreurAmis("dernier-prof");
      await Prof.retirerCollegue(code, uid);
    },
    async debloquer(code, uid) { await F.updateDoc(F.doc(db, "classes", code), { retires: F.arrayRemove(uid) }); }
  };
  window.Gestion = Gestion;

  const fournisseur = new A.GoogleAuthProvider();
  fournisseur.setCustomParameters({ prompt: "select_account" });

  let utilisateur = null;
  let minuterie = null;
  let derniereSynchro = 0;

  // Fusionne la progression en ligne et les changements de ce navigateur : tout le calcul est dans
  // Coffre.synchroniser (coffre.js, testé par notes/tests/tester-coffre.js). Ici, seulement l'accès à Firestore :
  // une transaction qui lit eleves/<uid>, demande au coffre les champs à écrire, et les écrit avec l'heure (maj).
  async function synchroniser() {
    if (!utilisateur) return;
    const ref = F.doc(db, "eleves", utilisateur.uid);
    const transaction = miseAJour => F.runTransaction(db, async t => {
      const snap = await t.get(ref);
      t.set(ref, Object.assign(miseAJour(snap.exists() ? snap.data() : null), { maj: F.serverTimestamp() }));
      return { nouveau: !snap.exists() };
    });
    const uid = utilisateur.uid;
    const r = await Coffre.synchroniser(uid, transaction, window.migrerAnciennesCles);
    // Déconnecté pendant l'envoi : la synchronisation vient de noter ce navigateur comme connecté, on le défait
    if (!utilisateur) { Coffre.quitterCompte(uid); return; }
    Amis.envoyerResume().catch(e => console.error(e));
    Classe.envoyer().catch(e => console.error(e));      // espace prof : résumé envoyé à la classe de l'élève, s'il en a une
    if (r.nouveau) window.compter?.("compte-cree", "Compte créé");     // statistiques anonymes (compter.js)
    // Compte créé en venant du lien d'un ami : un étui légendaire chacun quand la demande part (Amis.demander)
    if (r.nouveau && lireTexte("amis-invitation")) ecrireTexte("amis-neuf", lireTexte("amis-invitation"));
    majCompteurRevision();
    if (icone) majIcone(icone);
    // Si un autre appareil a apporté du nouveau, on rafraîchit les pages qui l'affichent
    if (r.change && document.body.dataset.rafraichir === "oui") rafraichirPage();
    // Les autres pages redessinent elles-mêmes ce qui a changé (definitions.js : la liste des cartes)
    derniereSynchro = Date.now();
    window.dispatchEvent(new CustomEvent("progression-synchronisee", { detail: { change: !!r.change } }));
  }

  // Recharge la page pour montrer la progression à jour, sauf si l'élève est en train d'écrire :
  // dans ce cas, un bandeau lui propose d'actualiser quand il veut. Jamais deux fois en 30 s.
  function rafraichirPage() {
    const el = document.activeElement;
    const occupe = el && el.matches && el.matches("input, textarea, select, [contenteditable]");
    let recent = false;
    try { recent = Date.now() - Number(sessionStorage.getItem("recharge-synchro") || 0) < 30000; } catch (e) {}
    if (!occupe && !recent) {
      try { sessionStorage.setItem("recharge-synchro", String(Date.now())); } catch (e) {}
      location.reload();
      return;
    }
    if (document.getElementById("bandeau-maj")) return;
    const b = document.createElement("div");
    b.id = "bandeau-maj";
    b.className = "bandeau-maj";
    b.setAttribute("role", "status");
    b.innerHTML = '<span>Ta progression a été mise à jour depuis un autre appareil.</span>' +
      '<button type="button" class="bouton">Actualiser</button>' +
      '<button type="button" class="bandeau-fermer" aria-label="Fermer">×</button>';
    b.querySelector(".bouton").onclick = () => location.reload();
    b.querySelector(".bandeau-fermer").onclick = () => b.remove();
    document.body.appendChild(b);
  }

  function planifier() {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => synchroniser().catch(e => console.error(e)), 1500);
  }
  window.addEventListener("progression-modifiee", planifier);
  window.addEventListener("online", planifier);   // retour du réseau : on envoie ce qui attendait
  // Retour sur un onglet ou une appli restés ouverts : on reprend ce que les autres appareils ont fait entre-temps
  // (au plus une fois par minute, pour ne pas multiplier les lectures)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && utilisateur && Date.now() - derniereSynchro > 60000) planifier();
  });

  A.onAuthStateChanged(auth, async u => {
    // Appareil prêté ou partagé : le travail resté ici d'un AUTRE compte est effacé avant tout (Coffre.preparerCompte),
    // il ne part jamais dans ce compte-ci ; la page est rechargée une fois ce compte-ci arrivé
    const autreCompteEfface = u ? Coffre.preparerCompte(u.uid) : false;
    utilisateur = u;
    window.compteUid = u ? u.uid : null;
    // Les classes gardées par l'espace prof dans cet onglet (prof.js, sessionStorage « prof-garde ») sont à ce compte seulement
    try { const g = sessionStorage.getItem("prof-garde"); if (g && (!u || JSON.parse(g).uid !== u.uid)) sessionStorage.removeItem("prof-garde"); } catch (e) {}
    if (!u) try { sessionStorage.removeItem("a-faire"); } catch (e) {}      // les séries de sa classe (series.js)
    window.dispatchEvent(new CustomEvent("compte-change", { detail: { uid: window.compteUid } }));
    // Mes amis : la pastille du profil (demande d'ami en attente), d'après l'aperçu gardé 5 minutes
    if (u) Amis.apercu().catch(e => console.error(e));
    else majPastille(0);
    // « Mes amis » activé sur un autre appareil : une lecture par session suffit pour le savoir ici
    if (u && !lire("amis").code) {
      let vu = false;
      try { vu = sessionStorage.getItem("amis-verifie") === u.uid; sessionStorage.setItem("amis-verifie", u.uid); } catch (e) {}
      if (!vu) Amis.monResume().catch(e => console.error(e));
    }
    // Espace prof : la classe de l'élève (rejointe sur un autre appareil, ou dont il a été retiré), une fois par session
    if (u) {
      let vu = false;
      try { vu = sessionStorage.getItem("classe-verifiee") === u.uid; sessionStorage.setItem("classe-verifiee", u.uid); } catch (e) {}
      if (!vu) Classe.maClasse().catch(e => console.error(e));
    }
    if (icone) { icone.classList.toggle("connecte", !!u); icone.dataset.connecte = u ? "oui" : "non"; majIcone(icone); }
    ui.montrer(!!u, u);
    if (u) {
      ecrireTexte("compte-connu", "1");      // ce navigateur s'est déjà connecté : le formulaire s'ouvrira sur « J'ai un compte »
      ui.etat("Synchronisation…");
      try {
        await synchroniser();
        ui.etat("Ta progression est sauvegardée en ligne.");
      } catch (e) {
        console.error(e);
        ui.etat("La sauvegarde en ligne n'a pas marché. Ta progression reste gardée dans ce navigateur.");
      }
      if (autreCompteEfface) location.reload();
    } else {
      ui.etat("");
    }
  });

  // ---------- Boutons de la page compte.html ----------
  const bConnexion = document.getElementById("bouton-connexion");
  if (bConnexion) bConnexion.addEventListener("click", async () => {
    enAvance.google();
    try { await A.signInWithPopup(auth, fournisseur); }
    catch (e) {
      if (e.code === "auth/popup-blocked") await A.signInWithRedirect(auth, fournisseur);
      else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
        console.error(e); ui.etat("La connexion n'a pas marché. Réessaie dans un instant.");
      }
    }
  });

  const bDeconnexion = document.getElementById("bouton-deconnexion");
  if (bDeconnexion) bDeconnexion.addEventListener("click", async () => {
    const uid = utilisateur ? utilisateur.uid : null;
    try { sessionStorage.removeItem("prof-garde"); } catch (e) {}
    await A.signOut(auth);
    Coffre.quitterCompte(uid);           // le travail resté ici reste à ce compte : il n'ira jamais dans un autre (coffre.js)
    ui.sauvegarde(false);
    ui.etat("Tu es déconnecté. Ta progression reste gardée dans ce navigateur.");
  });

  // ---------- Connexion par e-mail et mot de passe ----------
  const MESSAGES = {
    "auth/email-already-in-use": "Un compte existe déjà avec cet e-mail. Connecte-toi, ou utilise « Mot de passe oublié ? ».",
    "auth/invalid-email": "Cette adresse e-mail n'est pas valide.",
    "auth/missing-email": "Indique ton adresse e-mail.",
    "auth/weak-password": "Mot de passe trop faible : 8 caractères minimum.",
    "auth/missing-password": "Indique ton mot de passe.",
    "auth/invalid-credential": "E-mail ou mot de passe incorrect.",
    "auth/wrong-password": "E-mail ou mot de passe incorrect.",
    "auth/user-not-found": "E-mail ou mot de passe incorrect.",
    "auth/too-many-requests": "Trop d'essais d'un coup. Patiente quelques minutes et réessaie.",
    "auth/network-request-failed": "Pas de connexion internet. Vérifie ton réseau.",
    "auth/user-disabled": "Ce compte a été désactivé."
  };
  const message = e => MESSAGES[e && e.code] || "Ça n'a pas marché. Réessaie dans un instant.";

  if (formEmail) {
    const champEmail = document.getElementById("champ-email");
    const champMdp = document.getElementById("champ-mdp");
    const valider = document.getElementById("valider-email");
    formEmail.addEventListener("submit", async e => {
      e.preventDefault();
      const email = champEmail.value.trim(), mdp = champMdp.value;
      if (!email) { ui.etat(MESSAGES["auth/missing-email"]); champEmail.focus(); return; }
      // « a@b » : refusé ici (le vrai Firebase le refuserait avec un message moins clair)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) { ui.etat("Cette adresse e-mail n'est pas valide. Vérifie-la (exemple : lea@gmail.com)."); champEmail.focus(); return; }
      if (inscription && mdp.length < 8) { ui.etat(MESSAGES["auth/weak-password"]); champMdp.focus(); return; }
      valider.disabled = true;
      ui.etat(inscription ? "Création du compte…" : "Connexion…");
      try {
        if (inscription) {
          const res = await A.createUserWithEmailAndPassword(auth, email, mdp);
          try { await A.sendEmailVerification(res.user); } catch (err) { console.error(err); }
        } else {
          await A.signInWithEmailAndPassword(auth, email, mdp);
        }
        champMdp.value = "";
      } catch (err) {
        console.error(err);
        ui.etat(message(err));
      } finally {
        valider.disabled = false;
      }
    });

    document.getElementById("mdp-oublie").onclick = async () => {
      const email = champEmail.value.trim();
      if (!email) { ui.etat("Écris d'abord ton adresse e-mail, puis clique sur « Mot de passe oublié ? »."); champEmail.focus(); return; }
      try {
        await A.sendPasswordResetEmail(auth, email);
      } catch (err) {
        if (err.code === "auth/invalid-email" || err.code === "auth/network-request-failed" || err.code === "auth/too-many-requests") { ui.etat(message(err)); return; }
      }
      // Même message dans tous les cas, pour ne pas révéler si un compte existe
      ui.etat("Si un compte existe avec cette adresse, tu vas recevoir un e-mail pour choisir un nouveau mot de passe (pense à regarder les spams).");
    };
  }

  // Le compte est-il un compte e-mail (et l'adresse est-elle vérifiée) ?
  const estCompteEmail = u => u && u.providerData.some(p => p.providerId === "password");
  A.onAuthStateChanged(auth, u => {
    const verif = document.getElementById("compte-verif");
    if (!verif) return;
    verif.hidden = !(estCompteEmail(u) && !u.emailVerified);
    verif.textContent = "Pense à valider ton adresse : on t'a envoyé un e-mail (regarde aussi les spams).";
  });

  // ---------- Supprimer son compte ----------
  // On confirme d'abord l'identité (Google ou mot de passe), PUIS on efface les données et le compte.
  const formReauth = document.getElementById("reauth");
  async function supprimerTout(effacerNavigateur) {
    await Amis.desactiver();             // amitiés, résumé et code ami
    await Classe.quitter();              // espace prof : sa fiche dans sa classe (prénom, résumé) et sa part des totaux
    await Prof.arreter();                // un prof : ses classes et sa fiche prof
    await window.SeriesEnLigne.toutSupprimer();   // ses séries écrites pour un pote (series.js) et leurs photos
    await window.MesSeries.toutSupprimer();       // « Mes séries » : ses séries gardées (prof ou élève) et leurs photos
    const uid = auth.currentUser.uid;
    await F.deleteDoc(F.doc(db, "eleves", uid));
    await A.deleteUser(auth.currentUser);
    // Navigateur pas effacé : le travail resté ici appartient au compte supprimé. Comme après une déconnexion
    // (téléphone prêté, coffre.js), il ne passera jamais dans un autre compte ouvert ensuite ici : il en sera effacé.
    Coffre.quitterCompte(uid);
    ecrire("attente", {});
    if (effacerNavigateur) {
      Coffre.effacerTravail();     // tout le travail de l'élève (liste dans coffre.js), ses réglages restent
      window.dispatchEvent(new Event("travail-efface"));      // compte.html redessine le profil, vide
      if (icone) majIcone(icone);
    }
    if (formReauth) formReauth.hidden = true;
    ui.etat("Ton compte et ta progression en ligne ont été supprimés.");
  }
  let effacerNavigateurDemande = false;

  const bSupprimer = document.getElementById("bouton-supprimer");
  // La question « Supprimer ton compte ? » : une fenêtre aux couleurs du site (compte.html), « Garder mon compte » en premier
  const fenetreSupprimer = document.getElementById("fenetre-supprimer");
  if (fenetreSupprimer && !("closedBy" in HTMLDialogElement.prototype)) {
    // Safari ne connaît pas closedby="any" : un toucher à côté de la fenêtre la ferme quand même (= garder le compte)
    const dehors = e => { const r = fenetreSupprimer.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    let appuiDehors = false;
    fenetreSupprimer.addEventListener("pointerdown", e => { appuiDehors = dehors(e); });
    fenetreSupprimer.addEventListener("pointerup", e => { if (appuiDehors && dehors(e)) fenetreSupprimer.close(); });
  }
  function demanderSuppression() {
    if (!fenetreSupprimer) return Promise.resolve(null);
    fenetreSupprimer.returnValue = "";
    document.getElementById("supprimer-navigateur").checked = false;
    fenetreSupprimer.showModal();
    return new Promise(fini => fenetreSupprimer.addEventListener("close", () => {
      fini(fenetreSupprimer.returnValue === "supprimer" ? { navigateur: document.getElementById("supprimer-navigateur").checked } : null);
    }, { once: true }));
  }
  if (bSupprimer) bSupprimer.addEventListener("click", async () => {
    if (!utilisateur) return;
    const choix = await demanderSuppression();
    if (!choix) return;
    effacerNavigateurDemande = choix.navigateur;
    if (estCompteEmail(utilisateur)) {
      formReauth.hidden = false;
      document.getElementById("champ-mdp-confirmer").focus();
      return;
    }
    try {
      await A.reauthenticateWithPopup(utilisateur, fournisseur);
      await supprimerTout(effacerNavigateurDemande);
    } catch (e) {
      console.error(e);
      ui.etat(e.code === "auth/popup-closed-by-user" ? "Suppression annulée." : "La suppression n'a pas marché. Réessaie, ou écris-nous à l'adresse de la page confidentialité.");
    }
  });
  if (formReauth) {
    document.getElementById("reauth-annuler").onclick = () => { formReauth.hidden = true; ui.etat("Suppression annulée."); };
    formReauth.addEventListener("submit", async e => {
      e.preventDefault();
      const champ = document.getElementById("champ-mdp-confirmer");
      try {
        const cred = A.EmailAuthProvider.credential(auth.currentUser.email, champ.value);
        await A.reauthenticateWithCredential(auth.currentUser, cred);
        champ.value = "";
        await supprimerTout(effacerNavigateurDemande);
      } catch (err) {
        console.error(err);
        ui.etat(message(err));
      }
    });
  }
  enAvance.rejouer();
}
