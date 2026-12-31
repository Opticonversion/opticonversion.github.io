/* ==============================================================
   LES DEUX CÔTÉS DU SITE : BTS OL (jaune, index.html) et Licence pro (bleu, licence.html). Depuis le 31 déc. 2026.
   Le site rouvre du côté où l'élève était : la clé « cote » vaut "licence", ou n'existe pas (le BTS, pour presque tous).
   - Une page de la licence la pose ; une page qui n'est que du BTS l'enlève ; les pages communes (outils, simulateurs,
     profil…) n'y touchent pas.
   - L'accueil du BTS envoie vers celui de la licence si la clé est là. Sauf : le bouton « BTS OL » (index.html#bts), un lien
     qui choisit une matière du BTS (?matiere=), et le « Retour » du navigateur, qui doit toujours ramener à la page d'avant.
   ============================================================== */
{
  const racine = document.documentElement, page = location.pathname.split("/").pop() || "index.html";
  const accueil = page === "index.html", licence = "cote" in racine.dataset, bts = accueil || /^(essentiel|histoire|qcm|definitions|traces|notions|notion-.*|pdf-.*)\.html$/.test(page);
  const noter = () => { try { if (licence) localStorage.setItem("cote", "licence"); else if (bts) localStorage.removeItem("cote"); } catch (e) {} };
  let ailleurs = false;
  if (accueil) {
    const arrivee = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type || "navigate";
    try { ailleurs = localStorage.getItem("cote") === "licence" && arrivee === "navigate" && location.hash !== "#bts" && !/[?&]matiere=/.test(location.search); } catch (e) {}
    if (location.hash === "#bts") history.replaceState(null, "", location.pathname + location.search);
  }
  if (ailleurs) { racine.style.visibility = "hidden"; location.replace("licence.html"); }
  else { noter(); addEventListener("pageshow", e => { if (e.persisted) noter(); }); }
}

/* ==============================================================
   FOND CLAIR OU SOMBRE · Opticonversion
   Chargé dans le <head>, avant l'affichage : une page sombre ne montre
   jamais d'éclair crème. Le site est clair pour tout le monde ; le
   bouton lune / soleil de l'en-tête (et le réglage du profil) change.
   Le choix est gardé dans la clé « fond » : "nuit" ou "jour". Les
   anciennes valeurs ("sombre", "clair") d'avant décembre 2026 valent "jour".
   Les couleurs sombres sont dans style.css (partie 17) et à la fin des autres .css.
   Plus bas, Entete : le menu du haut complet dès la première image ; les espaces insécables ; Suite : les scripts d'une page,
   après sa mise en page.
   ============================================================== */
const Fond = (() => {
  "use strict";
  const racine = document.documentElement;
  const LUNE = '<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4 8.2 8.2 0 1 0 20 14.6z"/>';
  const SOLEIL = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M5.500 18.500l1.400-1.400M17.100 6.900l1.400-1.400"/>';
  let sombre = false, bouton = null;

  const lire = () => { try { return localStorage.getItem("fond") === "nuit"; } catch (e) { return false; } };

  function poser() {
    if (sombre) racine.dataset.fond = "nuit"; else delete racine.dataset.fond;
    const barre = document.querySelector('meta[name="theme-color"]'), genre = document.querySelector('meta[name="color-scheme"]');
    const bleu = racine.dataset.cote === "licence";      // le haut du navigateur suit l'en-tête : or, ou bleu pour la licence
    if (barre) barre.content = bleu ? (sombre ? "#1a3b72" : "#8ec6f8") : sombre ? "#202a40" : "#edc063";
    if (genre) genre.content = sombre ? "dark" : "light";
    if (bouton) {
      bouton.setAttribute("aria-pressed", String(sombre));
      bouton.title = sombre ? "Revenir au fond clair" : "Passer en fond sombre";
      bouton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (sombre ? SOLEIL : LUNE) + "</svg>";
    }
    document.dispatchEvent(new CustomEvent("fond", { detail: { sombre } }));
  }

  function changer(vers) {
    sombre = typeof vers === "boolean" ? vers : !sombre;
    try { localStorage.setItem("fond", sombre ? "nuit" : "jour"); } catch (e) {}
    poser();
  }
  const relire = () => { if (lire() !== sombre) { sombre = !sombre; poser(); } };

  // Le bouton, posé dans l'en-tête par Entete (plus bas)
  function creerBouton() {
    if (bouton) return bouton;
    bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "fond-bouton";
    bouton.setAttribute("aria-label", "Fond sombre");
    bouton.addEventListener("click", () => changer());
    poser();
    return bouton;
  }

  // data-attente (pages remplies par JavaScript) : ce qui n'est pas encore rempli reste caché le temps que le script de la
  // page passe (style.css), au lieu de s'afficher vide puis de sauter vers le bas. La page appelle Fond.pret() juste après
  // son script ; au pire, c'est fait à la fin du chargement.
  function pret() {
    if (!("attente" in racine.dataset)) return;
    if (document.body) void document.body.offsetHeight;      // l'état de départ se pose sans transition (style.css)
    delete racine.dataset.attente;
  }
  // data-attente="liste" (QCM) : sans rien après l'adresse, c'est la liste des épreuves, dont le haut ne changera pas : il
  // se montre tout de suite (qcm.css). Avec une épreuve ou une série dans l'adresse, le titre reste à écrire : caché.
  if (document.currentScript && "attente" in document.currentScript.dataset) {
    racine.dataset.attente = location.hash.length > 1 ? "" : document.currentScript.dataset.attente;
    document.addEventListener("DOMContentLoaded", pret);
  }

  sombre = lire();
  poser();
  addEventListener("storage", e => { if (e.key === "fond" || e.key === null) relire(); });   // changé dans un autre onglet
  addEventListener("pageshow", e => { if (e.persisted) relire(); });                          // page rendue par « Retour »
  return { sombre: () => sombre, changer, pret, creerBouton };
})();

/* ==============================================================
   L'EN-TÊTE, COMPLET DÈS LA PREMIÈRE IMAGE
   La loupe (recherche.js), la lune, le profil (compte.js), « Vous êtes prof ? » et « Packs » arrivaient un par un, chacun avec
   son script : le menu s'élargissait et la page descendait d'un cran sous les yeux. Ils sont tous posés ici, avant
   l'affichage ; recherche.js et compte.js les retrouvent et leur donnent vie.
   Le profil est celui de la dernière visite, gardé par compte.js dans la clé « entete » (majIcone).
   ============================================================== */
const Entete = (() => {
  "use strict";
  const texte = cle => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const objet = cle => { try { return JSON.parse(texte(cle) || "{}") || {}; } catch (e) { return {}; } };
  const petit = matchMedia("(max-width: 720px)"), moyen = matchMedia("(max-width: 1300px)");
  const LOUPE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
  const BONHOMME = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 20.5c1.4-4 4.4-6 8-6s6.6 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  let entete = null, nav = null, loupe = null, prevu = 0;

  // La série de jours, notée par rythme.js (calculerRythme) dans « flamme » { n, le }. Elle tient jusqu'à la fin du jour suivant ;
  // plus vieille, on ne sait plus : 0
  function serie() {
    const f = objet("flamme"), n = Number(f.n) || 0, hier = new Date();
    hier.setHours(12, 0, 0, 0);
    hier.setDate(hier.getDate() - 1);
    const cle = hier.getFullYear() + "-" + String(hier.getMonth() + 1).padStart(2, "0") + "-" + String(hier.getDate()).padStart(2, "0");
    return n > 0 && typeof f.le === "string" && f.le >= cle ? n : 0;
  }

  function lien(href, classe, mot) {
    const a = document.createElement("a");
    a.href = href;
    a.className = classe;
    a.textContent = mot;
    return a;
  }

  // La loupe : touchée avant que recherche.js soit là, elle s'en souvient (data-attend) et le panneau s'ouvre dès qu'il peut
  function creerLoupe() {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "recherche-bouton";
    b.setAttribute("aria-label", "Rechercher sur le site");
    b.setAttribute("aria-haspopup", "dialog");
    b.setAttribute("aria-keyshortcuts", "/");
    b.innerHTML = LOUPE + '<span class="recherche-bouton-texte">Rechercher</span><kbd aria-hidden="true">/</kbd>';
    b.addEventListener("click", () => { b.dataset.attend = ""; }, { once: true });
    return b;
  }

  // Le profil : la copie gardée à la dernière visite, sinon « Créer ton compte ». Un élève déjà venu, mais sans copie : compte.js
  // le dessinera (sinon il lirait un instant « Créer ton compte » alors qu'il en a un).
  function creerProfil() {
    const g = objet("entete"), garde = typeof g.h === "string";
    if (!garde && (texte("compte-uid") || texte("profil"))) return null;
    const a = lien("compte.html", garde ? g.c : "lien-compte avec-texte", "");
    a.innerHTML = garde ? g.h : BONHOMME + '<span class="lien-compte-texte">Créer ton compte</span>';
    a.setAttribute("aria-label", garde ? g.l : "Mon profil : créer ton compte");
    a.title = garde ? g.t : "Mon profil";
    if (garde) {
      for (const [k, v] of Object.entries(g.d || {})) a.dataset[k] = v;
      const flamme = a.querySelector(".flamme-compte");
      if (flamme && !serie()) flamme.remove();
    }
    if (/(compte|amis)\.html$/.test(location.pathname)) a.classList.add("actif");
    return a;
  }

  // « Pratique » : écrit ici, une seule fois pour toutes les pages, entre « Tracés » et « Outils ». Il ouvre la liste des trois
  // simulateurs (qui, eux, ont leur propre barre). La liste n'est fabriquée qu'au premier appui. Rien n'est gardé dans le
  // navigateur : la pastille « Nouveau » s'enlève seule après le 15 janvier 2027.
  const SIMULATEURS = [
    ["examen-de-vue.html", "d-refracteur", "Examen de vue", "Trouve la correction d'un patient."],
    ["skiascopie.html", "d-skiascope", "Skiascope", "Lis le reflet dans la pupille."],
    ["lampe-a-fente.html", "d-lampe", "Lampe à fente", "Grossis l'œil jusqu'à 40 fois."]
  ];
  function creerPratique() {
    const a = lien(SIMULATEURS[0][0], "onglet-pratique", "Pratique");
    a.setAttribute("role", "button");
    a.setAttribute("aria-expanded", "false");
    if (new Date() < new Date(2027, 0, 16)) a.insertAdjacentHTML("beforeend", ' <span class="onglet-nouveau">Nouveau</span>');
    let liste = null, veille = null;
    const ouvert = () => !!liste && !liste.hidden;
    // Sous l'onglet sur ordinateur, au-dessus de la barre au téléphone (style.css) ; la pointe vise le milieu de l'onglet
    function placer() {
      const r = a.getBoundingClientRect(), milieu = r.left + r.width / 2, l = liste.offsetWidth, L = document.documentElement.clientWidth;
      const g = Math.max(12, Math.min(L - l - 12, milieu - l / 2));
      liste.style.left = g + "px";
      liste.style.setProperty("--pointe", Math.max(26, Math.min(l - 26, milieu - g)) + "px");
    }
    function fermer(rendre) {
      if (!ouvert()) return;
      liste.hidden = true;
      a.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", dehors, true);
      removeEventListener("resize", placer);
      const v = veille;
      veille = null;
      if (v) v.destroy();
      if (rendre) a.focus();
    }
    const dehors = e => { if (!liste.contains(e.target) && !a.contains(e.target)) fermer(); };
    function ouvrir(clavier) {
      if (!liste) {
        liste = document.createElement("div");
        liste.id = "liste-pratique";
        liste.className = "liste-pratique";
        liste.setAttribute("role", "group");
        liste.setAttribute("aria-label", "Pratique");
        liste.innerHTML = SIMULATEURS.map(([href, dessin, nom, mot]) => `<a href="${href}"><span class="dessin ${dessin}" aria-hidden="true"></span><span><b>${nom}</b><small>${mot}</small></span></a>`).join("");
        entete.append(liste);
        a.setAttribute("aria-controls", liste.id);
        liste.addEventListener("focusout", e => { if (e.relatedTarget && !liste.contains(e.relatedTarget) && e.relatedTarget !== a) fermer(); });
        liste.addEventListener("keydown", e => {
          const choix = [...liste.children], n = choix.indexOf(document.activeElement), pas = { ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!pas) return;
          e.preventDefault();
          choix[(n + pas + choix.length) % choix.length].focus();
        });
      }
      liste.hidden = false;
      a.setAttribute("aria-expanded", "true");
      placer();
      document.addEventListener("pointerdown", dehors, true);
      addEventListener("resize", placer);
      // Le bouton « Retour » d'Android ferme la liste au lieu de quitter la page (Chrome ; ailleurs, on n'a que l'appui dehors)
      if (window.CloseWatcher) { veille = new CloseWatcher(); veille.onclose = () => { veille = null; fermer(true); }; }
      if (clavier) liste.firstChild.focus();
    }
    a.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (ouvert()) fermer(); else ouvrir(e.detail === 0);
    });
    a.addEventListener("keydown", e => {
      if (e.key === " ") { e.preventDefault(); a.click(); }
      if (e.key === "ArrowDown") { e.preventDefault(); if (ouvert()) liste.firstChild.focus(); else ouvrir(true); }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && ouvert()) { e.preventDefault(); fermer(true); } });
    addEventListener("pagehide", () => fermer());      // revenu par « Retour » depuis un simulateur : la liste est refermée
    return a;
  }

  // « Vous êtes prof ? » : mène à pour-les-profs.html, sur une ligne juste sous la barre (le menu prend toute la largeur).
  // « Espace prof », plus court, entre dans la barre à gauche du menu au-dessus de 1300 px. Absent des pages des profs et chez un
  // élève qui a rejoint une classe. Un compte prof, reconnu dans cet onglet (Prof.estProf, compte.js) ou déjà passé par sa classe
  // sur cet appareil (« prof-visites ») : « Espace prof » d'emblée. compte.js le suit ensuite.
  function creerLienProf() {
    if (/(pour-les-profs|prof|gestion)\.html$/.test(location.pathname) || objet("classe").code) return null;
    let prof = !!(texte("compte-uid") && texte("prof-visites"));
    try { prof = prof || /:1$/.test(sessionStorage.getItem("compte-prof") || ""); } catch (e) {}
    return prof ? lien("prof.html", "lien-prof espace-prof", "Espace prof") : lien("pour-les-profs.html", "lien-prof", "Vous êtes prof ?");
  }

  function remplir() {
    loupe = creerLoupe();
    nav.before(loupe, Fond.creerBouton());
    const outils = nav.querySelector('a[href="calculateurs.html"]');
    if (outils) outils.before(creerPratique());
    else if (nav.querySelector(".o-opto")) nav.append(creerPratique());      // le menu de la licence n'a pas « Outils »
    const profil = creerProfil();
    if (profil) nav.append(profil);
    // « Packs » (page de vente des PDF) : au téléphone seulement (style.css), sous l'en-tête ; sur ordinateur, il est dans le menu.
    if (!/pdf-u5\.html$/.test(location.pathname)) entete.after(lien("pdf-u5.html", "lien-pack", "Packs"));
    // Le lien prof reste collé à l'en-tête (.entete + .lien-prof), avant « Packs »
    const prof = creerLienProf();
    if (prof) {
      const placer = () => {
        const barre = !moyen.matches && prof.classList.contains("espace-prof");
        if (barre !== (prof.parentNode === entete)) { if (barre) nav.before(prof); else entete.after(prof); }
      };
      entete.after(prof);
      placer();
      moyen.addEventListener("change", placer);
      new MutationObserver(placer).observe(prof, { attributes: true, attributeFilter: ["class"] });      // compte.js : compte prof reconnu, ou déconnecté
    }
    // La place des boutons : mesurée juste avant la première image, puis à chaque changement de l'en-tête. Toujours par bientot(),
    // jamais tout de suite : mesurer pendant la lecture de la page fait calculer deux fois toute la mise en page (0,1 s au téléphone)
    new MutationObserver(bientot).observe(entete, { childList: true, subtree: true, characterData: true });
    petit.addEventListener("change", bientot);
    addEventListener("resize", bientot);
    addEventListener("load", bientot);
    // Au téléphone, le haut du site s'efface pendant une série et revient au bilan : il n'y avait alors rien à mesurer
    if (window.ResizeObserver) new ResizeObserver(bientot).observe(entete);
    if (document.fonts) document.fonts.addEventListener("loadingdone", bientot);   // pas fonts.ready : le lire suffit à tout mesurer
    bientot();
  }

  // Sur ordinateur, le texte « Rechercher / » s'efface si l'en-tête déborde (le menu prend presque toute la place). Si ça ne suffit
  // pas (texte agrandi dans les réglages du navigateur), .serree passe aux noms courts (style.css).
  // Au téléphone, la loupe se range juste à gauche du profil (fixé en haut à droite, largeur variable).
  function placerBoutons() {
    loupe.classList.remove("compacte");
    entete.classList.remove("serree");
    const profil = nav.querySelector("a.lien-compte");
    if (!petit.matches) {
      const bord = entete.getBoundingClientRect().right - parseFloat(getComputedStyle(entete).paddingRight);
      const deborde = () => nav.getBoundingClientRect().right > bord + 1;
      if (deborde()) {
        loupe.classList.add("compacte");
        if (deborde()) entete.classList.add("serree");
      }
    }
    if (!petit.matches || !profil) { entete.style.removeProperty("--recherche-droite"); return; }
    const r = profil.getBoundingClientRect();
    if (r.width) entete.style.setProperty("--recherche-droite", Math.round(innerWidth - r.left + 6) + "px");
  }
  const bientot = () => { if (!prevu) prevu = requestAnimationFrame(() => { prevu = 0; placerBoutons(); }); };

  // Un autre personnage que DioSL, ou une monture portée : html[data-perso] cache l'image fixe de DioSL (pages.css, accueil.css)
  // le temps que le bon personnage soit dessiné. Enlevé après les scripts de la page.
  {
    const perso = objet("profil").avatar, m = objet("montures"), autre = perso && !/^(clin-doeil|choque|pensif|bouche-ouverte|bouche-fermee|renard)$/.test(perso);
    if (autre || (m.p && m.g && m.g[m.p])) document.documentElement.dataset.perso = autre ? perso : "monture";
    document.addEventListener("DOMContentLoaded", () => { delete document.documentElement.dataset.perso; });
  }

  // Dès que la page a fini de lire son en-tête (quelque chose le suit), et de toute façon à la fin
  const guet = new MutationObserver(essayer);
  function essayer() {
    entete = document.querySelector(".entete");
    nav = entete && entete.querySelector("nav");
    const fini = document.readyState !== "loading";
    if (!(nav && (entete.nextSibling || fini))) { if (fini) guet.disconnect(); return; }
    guet.disconnect();
    document.removeEventListener("DOMContentLoaded", essayer);
    remplir();
  }
  if (document.readyState === "loading") {
    guet.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", essayer);
  } else essayer();
  return { serie };
})();

/* ==============================================================
   OUVERT DEPUIS INSTAGRAM, TIKTOK OU FACEBOOK
   Le navigateur intégré de ces applis est pénible (la page entraîne la fenêtre quand on glisse, pas de connexion Google). On
   bloque le rebond de la page (html.dans-appli, style.css) et on propose, en haut de chaque page, d'ouvrir le site dans Safari
   (lien « x-safari- », iOS 17 et plus) ou dans Chrome sur Android (lien « intent: »). Si l'appli refuse le lien, le bandeau dit
   comment faire à la main. Fermé, il ne revient pas avant la fermeture de l'onglet (sessionStorage).
   Posé ici, avec le début de la page : venu après coup (appli.js), il poussait tout de 90 px sous les yeux.
   ============================================================== */
(() => {
  "use strict";
  const ua = navigator.userAgent;
  if (!/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview/i.test(ua)) return;
  document.documentElement.classList.add("dans-appli");
  try { if (sessionStorage.getItem("bandeau-safari") === "ferme") return; } catch (e) {}
  const page = location.href.split("#")[0], adresse = page + location.hash;
  let lien = null, nom = "ton navigateur";
  if (/iPhone|iPad|iPod/.test(ua)) { lien = "x-safari-" + adresse; nom = "Safari"; }
  else if (/Android/i.test(ua)) {
    // (le « # » d'une adresse comme qcm.html#U5/Worth couperait le lien « intent: » : Chrome reçoit la page sans lui)
    lien = "intent://" + page.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(adresse) + ";end";
    nom = "Chrome";
  }
  const b = document.createElement("div");
  b.className = "bandeau-safari";
  b.setAttribute("role", "region");
  b.setAttribute("aria-label", "Ouvrir le site dans " + nom);
  b.innerHTML =
    '<p class="bandeau-safari-texte">Le site est plus agréable dans ' + nom + '.</p>' +
    (lien ? '<a class="bouton" href="' + lien.replace(/"/g, "&quot;") + '">Ouvrir dans ' + nom + '</a>' : "") +
    '<button type="button" class="bandeau-fermer" aria-label="Fermer">×</button>' +
    '<p class="bandeau-safari-aide">Si rien ne se passe, touche <b>⋯</b> en haut à droite, puis <b>Ouvrir dans le navigateur</b>.</p>';
  b.querySelector(".bandeau-fermer").onclick = () => {
    b.remove();
    try { sessionStorage.setItem("bandeau-safari", "ferme"); } catch (e) {}
  };
  // Tout en haut de la page, dès que sa première balise est lue
  const guet = new MutationObserver(poser);
  function poser() {
    const page = document.querySelector("main") || (document.readyState !== "loading" && document.body);
    if (!page) return;
    guet.disconnect();
    page.prepend(b);
  }
  guet.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", poser, { once: true });
})();

/* ==============================================================
   LA PONCTUATION FRANÇAISE NE PASSE PAS SEULE À LA LIGNE
   Les textes (questions, définitions, pages) sont écrits avec des espaces ordinaires : à l'affichage, celle qui précède un signe
   double, un point médian ou une unité devient insécable. Seulement ce qui est affiché : ni les données, ni les champs.
   Ici, et plus dans vivant.js, qui arrive en dernier : la ligne est coupée au bon endroit dès la première image.
   ============================================================== */
(() => {
  "use strict";
  if (!("MutationObserver" in window)) return;
  const AVANT = / (?=[:;?!»·%€])/g, APRES = /« /g, UNITE = /(\d) (?=(?:mm|cm|dm|nm|µm|m|δ|Δ|h)(?![A-Za-zÀ-ÿœ\d]))/g;
  const coller = n => {
    const t = n.nodeValue;
    if (t.indexOf(" ") < 0 || !n.parentElement || n.parentElement.closest("script, style, title, textarea, [contenteditable]")) return;
    const u = t.replace(AVANT, "\u00a0").replace(APRES, "«\u00a0").replace(UNITE, "$1\u00a0");
    if (u !== t) n.nodeValue = u;
  };
  // Avant l'affichage de l'image suivante : on ne voit jamais le texte bouger
  new MutationObserver(l => {
    let vu = null;      // un élément est lu avec tout son contenu : ses enfants, annoncés ensuite un par un, ne le sont pas deux fois
    l.forEach(m => {
      if (m.type === "characterData") { coller(m.target); return; }
      m.addedNodes.forEach(e => {
        if (vu && vu.contains(e)) return;
        vu = e;
        if (e.nodeType === 3) { coller(e); return; }
        if (e.nodeType !== 1) return;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) coller(w.currentNode);
      });
    });
  }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
})();

/* ==============================================================
   SUITE : LES SCRIPTS D'UNE PAGE, APRÈS SA MISE EN PAGE
   Dans une page lourde, ils sont rangés dans <template id="suite">, dans l'en-tête, puis écrits en bas de page (document.write) :
   même ordre et même moment que des balises posées là-bas. Posées là-bas pour de bon, un iPhone les demandait en même temps que
   la mise en page, qui arrivait derrière 1 Mo de scripts : première image à 0,9 s en 4G, au lieu de 0,45 s (25 déc. 2026).
   demander() les fait venir dès que ce fichier-ci est arrivé : la mise en page, demandée avant, garde son avance.
   Deux vagues à la toute première visite : d'abord les scripts dont la page a besoin pour s'écrire, puis (il n'en reste que quatre
   en route) ceux marqués « defer » : personnages animés, montures, sons, compte. Tous ensemble, ils se partageaient le débit, et la
   liste des définitions attendait 0,2 s de plus. Copie du site déjà sur l'appareil (service worker) : tout d'un coup.
   ecrire(), en bas de page, avant les scripts de la page elle-même (avec les gabarits rangés là) ; ecrire(true), tout à la fin :
   les balises « defer ».
   ============================================================== */
const Suite = {
  apres: e => e.localName === "script" && (e.defer || e.type === "module"),
  demander() {
    const tous = [...document.getElementById("suite").content.querySelectorAll("script")], dabord = tous.filter(s => !Suite.apres(s));
    const demande = s => {
      const l = document.createElement("link");
      if (s.type) l.rel = "modulepreload"; else { l.rel = "preload"; l.as = "script"; }
      l.setAttribute("fetchpriority", "low");
      l.href = s.getAttribute("src");
      document.head.append(l);
      return l;
    };
    if (!dabord.length || (navigator.serviceWorker && navigator.serviceWorker.controller)) return tous.forEach(demande);
    let reste = dabord.length, derniers = tous.filter(Suite.apres);
    dabord.forEach(s => { demande(s).onload = () => { if (--reste < 5) { derniers.forEach(demande); derniers = []; } }; });
  },
  ecrire(fin) {
    document.write([...document.getElementById("suite").content.children].filter(e => Suite.apres(e) === !!fin).map(e => e.outerHTML).join("\n"));
  }
};

/* ==============================================================
   DES RÉPONSES COURTES, DEUX PAR LIGNE (qcm.html et licence-qcm.js, une fois les réponses dans la page), sauf si un mot serait
   coupé en deux dans sa case (« Hélicoïdale » au téléphone) : alors l'une sous l'autre. Ici, car la première question du QCM
   se dessine avant tous les autres scripts (Apercu).
   ============================================================== */
function deuxParLigne(bloc) {
  const textes = [...bloc.querySelectorAll(".choix-texte")], mots = document.createRange();
  bloc.classList.add("choix-courts");
  bloc.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";      // deux cases égales, et un mot trop long dépasse au lieu d'être coupé
  textes.forEach(e => { e.style.overflowWrap = "normal"; });
  const trop = textes.some(e => { mots.selectNodeContents(e); return mots.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.001; });
  textes.forEach(e => { e.style.overflowWrap = ""; });
  bloc.style.gridTemplateColumns = "";
  bloc.classList.toggle("choix-courts", !trop);
}
