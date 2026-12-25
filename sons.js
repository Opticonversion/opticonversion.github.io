// =====================================================================
// SONS · les petits sons du site (QCM, Définitions, Atelier des tracés)
// ---------------------------------------------------------------------
// Sept vrais sons, rangés dans le dossier sons/ (fichiers mp3 choisis par
// David sur Pixabay, licence libre Pixabay ; sources et auteurs dans
// notes/coordination/site-dev-sons.md et dans les mentions légales).
//   Sons.juste()                 bonne réponse ; plusieurs de suite : le même son monte d'une note à chaque fois
//                                (cinq notes au plus), une erreur le ramène à la première ;
//   Sons.faux()                  erreur ; Sons.rompre() : la suite s'arrête sans bruit (« Je ne sais pas ») ;
//   Sons.fin(pourcent, attendre) fin d'une série, un son par palier de note
//                                (100, 80 et plus, 60 et plus, 50 et plus ;
//                                rien sous 50 % : pas de son joyeux sur une série ratée).
//                                « attendre » = vrai : il passe après le son
//                                en cours au lieu de le couper.
//   (au toucher du personnage)   un petit bruit par famille, tout seul : sons.js écoute les clics
//                                sur le personnage (voir « Le toucher » plus bas) ;
//   Sons.monture(nom)            une nouvelle monture (normale, perles, prisme,
//                                or, etoiles, epreuves, miroir) ; Sons.yay() son « Yay ! »
//                                au saut de joie de la fin ; Sons.couper().
//   Sons.appui(), Sons.tic(i, n), Sons.etoile(i), Sons.carte(), Sons.trait(), Sons.pas(), Sons.porte()
//                                les bruits d'objets du geste (voir « Les bruits du geste » plus bas) ;
//   Sons.vibrer(juste)           une vibration légère dans le QCM (voir « La vibration » plus bas).
// Le bouton « Son » est ajouté dans la barre du haut d'une série (QCM,
// Atelier, révision des définitions). Le choix est gardé dans localStorage
// « son » ("non" = coupé ; actif par défaut).
// Chargé en « defer » : rien d'autre n'en dépend. Les pages l'appellent
// toujours par « if (window.Sons) … ». Rien n'est téléchargé si le son est
// coupé, et rien ne joue avant un premier geste de l'élève.
// =====================================================================

(function () {
  let actif = true;
  try { actif = localStorage.getItem("son") !== "non"; } catch (e) {}

  // ---------------- Les réglages ----------------
  const VOLUME = 1;            // volume général : 0.7 = plus doux, 1.3 = plus fort
  const DOSSIER = "sons/";
  const VERSION = "1";         // à augmenter si un fichier du dossier sons/ est remplacé (sinon le navigateur garde l'ancien)
  // Pour chaque son : le fichier, où commence vraiment le son (le petit silence du début est sauté, pour qu'il
  // parte dès qu'on appuie), où il finit, et son volume. Les fichiers n'ont pas du tout le même niveau d'origine
  // (mesuré : de −8 à −25 LUFS) : ces volumes les ramènent tous au même niveau, l'erreur un peu en dessous.
  const SONS = {
    juste:  { fichier: "juste.mp3",   debut: 0.015, fin: 1.02, volume: 0.32 },
    faux:   { fichier: "faux.mp3",    debut: 0.014, fin: 1.11, volume: 0.54 },
    fin100: { fichier: "fin-100.mp3", debut: 0.04,  fin: 3.53, volume: 1.16 },
    fin80:  { fichier: "fin-80.mp3",  debut: 0.064, fin: 1.1,  volume: 0.82 },
    fin60:  { fichier: "fin-60.mp3",  debut: 0.02,  fin: 1.52, volume: 0.62 },
    fin40:  { fichier: "fin-40.mp3",  debut: 0.124, fin: 0.95, volume: 0.52 },
    fin0:   { fichier: "fin-0.mp3",   debut: 0.119, fin: 1.75, volume: 2.1 },
    // Les montures à collectionner (montures-anime.js) : coupés et mis à −16 LUFS, joués à 0,8 (le niveau des autres)
    "monture-normale":  { fichier: "monture-normale.mp3",  debut: 0, fin: 2.06, volume: 0.8 },
    "monture-perles":   { fichier: "monture-perles.mp3",   debut: 0, fin: 4,    volume: 0.8 },
    "monture-prisme":   { fichier: "monture-prisme.mp3",   debut: 0, fin: 6,    volume: 0.8 },
    "monture-or":       { fichier: "monture-or.mp3",       debut: 0, fin: 3.81, volume: 0.8 },
    "monture-etoiles":  { fichier: "monture-etoiles.mp3",  debut: 0, fin: 5.2,  volume: 0.8 },
    "monture-epreuves": { fichier: "monture-epreuves.mp3", debut: 0, fin: 6.48, volume: 0.8 },
    "monture-miroir":   { fichier: "monture-miroir.mp3",   debut: 0, fin: 6.1,  volume: 0.8 },
    // Le « Yay ! » de toutes les nouvelles montures, au saut de joie de la fin, par-dessus le son de l'écran (choisi par
    // David le 11 déc. 2026, « yay » de freesound_community sur Pixabay) : coupé à 1,3 s, fondu de fin, mis à −16 LUFS
    "monture-yay":      { fichier: "monture-yay.mp3",      debut: 0, fin: 1.3,  volume: 0.8 },
    // Quand on touche le personnage (son tic) : un vrai bruit court par famille (Pixabay, 10 déc. 2026), déjà coupé
    // (0,3 s, fondu de fin) et mis à −20 LUFS : un peu plus doux que les sons d'une réponse
    "toucher-pop":      { fichier: "toucher-pop.mp3",      debut: 0, fin: 0.28, volume: 1 },     // un « pop » fait avec la bouche
    "toucher-voix":     { fichier: "toucher-voix.mp3",     debut: 0, fin: 0.26, volume: 1 },     // un petit « hm ! » bouche fermée (choisi par David le 11 déc. 2026, à la place du clic de lunettes)
    "toucher-hmpf":     { fichier: "toucher-hmpf.mp3",     debut: 0, fin: 0.4,  volume: 1 },     // un « hmpf », souffle avec un peu de voix grave (choisi par David le 11 déc. 2026, à la place du coussin)
    // Quand on clique sur le personnage et qu'il saute (vivant.js) : il retombe dans l'herbe (Pixabay, choisi par David le
    // 11 déc. 2026). Coupé (0,4 s), mis à −24 LUFS : plus doux que le toucher. Joué au moment où il retombe (voir bruit()).
    saut:               { fichier: "saut.mp3",             debut: 0, fin: 0.4,  volume: 1 },
    // Les bruits du geste (22 déc. 2026) : de petits objets, pas des notes. Coupés dans les bruitages ElevenLabs des Shorts
    // (notes/shorts/sons/elevenlabs), mis au niveau tel qu'un haut-parleur de téléphone le rend : 8 à 10 dB sous « juste »
    appui:  { fichier: "appui.mp3",  debut: 0, fin: 0.16, volume: 0.5 },    // un verre posé : le point qu'on a glissé puis lâché (Atelier). et le bord ou l'étiquette qu'on y choisit. Plus aucun bruit quand on touche une réponse du QCM (David, 23 déc. 2026)
    tic:    { fichier: "tic.mp3",    debut: 0, fin: 0.09, volume: 0.5 },    // un cran de molette : le score qui monte
    etoile: { fichier: "etoile.mp3", debut: 0, fin: 0.52, volume: 1 },    // deux verres qui tintent : une étoile gagnée
    trait:  { fichier: "trait.mp3",  debut: 0, fin: 0.3,  volume: 0.5 },    // un coup de crayon : un rayon tiré ou prolongé (Atelier)
    carte:  { fichier: "carte.mp3",  debut: 0, fin: 0.52, volume: 0.5 },    // une page : la carte de définition retournée
    pas:    { fichier: "pas.mp3",    debut: 0, fin: 0.13, volume: 1 },    // un pas sur la plateforme (mode histoire)
    porte:  { fichier: "porte.mp3",  debut: 0, fin: 0.58, volume: 1 }     // la porte d'un palier qui s'ouvre
  };
  // La famille de chaque personnage (les autres, DioSL compris : « voix »)
  const FAMILLE = {
    souris: "pop", poussin: "pop", hibou: "pop", grenouille: "pop", ecureuil: "pop", herisson: "pop",
    lapin: "pop", pingouin: "pop", chat: "pop", loutre: "pop", raton: "pop", renarde: "pop",
    elephant: "hmpf", panda: "hmpf", vache: "hmpf", lion: "hmpf", tigre: "hmpf", girafe: "hmpf",
    paresseux: "hmpf", mouton: "hmpf", alpaga: "hmpf", dragon: "hmpf", koala: "hmpf"
  };
  const sonDe = qui => "toucher-" + (FAMILLE[qui] || "voix");
  // Sur les pages sans série (Essentiel, Calculs, profil), sons.js ne sert qu'au toucher : pas de sons de réponse téléchargés
  const toucherSeul = !!(document.currentScript && document.currentScript.hasAttribute("data-toucher-seul"));
  const FINS = ["fin100", "fin80", "fin60", "fin40"];       // fin0 n'est plus joué (rien sous 50 %)

  // ---------------- Téléchargement et lecture ----------------
  const octets = {}, tampons = {};      // promesses : le fichier téléchargé, puis le son prêt à être joué
  let ctx = null, enCours = [], finDuDernier = 0, bruitEnCours = null;

  function telecharger(nom) {
    if (!octets[nom]) {
      octets[nom] = fetch(DOSSIER + SONS[nom].fichier + "?v=" + VERSION).then(r => { if (!r.ok) throw new Error("son introuvable"); return r.arrayBuffer(); });
      octets[nom].catch(() => {});
    }
    return octets[nom];
  }
  // Ouvrir le moteur du son bloque la page un moment (0,2 s sur un téléphone moyen, au premier toucher de chaque page) :
  // on l'ouvre donc juste après l'image qui répond au toucher. Attente courte, et comptée depuis le toucher : au-delà
  // d'une seconde, ou depuis une autre attente, l'iPhone ne le reconnaît plus comme un geste et refuse le son.
  const APRES_IMAGE = 50;
  function contexte() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      // « suspended », ou « interrupted » sur iPhone et Safari (appel, écran verrouillé, autre appli)
      if (ctx.state !== "running") { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { return null; }
    return ctx;
  }
  // Le son interrompu repart au toucher suivant. S'il refuse deux fois de suite (cela arrive sur iPhone), on en ouvre un neuf :
  // sans cela, la page restait muette jusqu'à ce qu'on la recharge.
  let refus = 0;
  function reveiller() {
    if (!actif || !ctx) return;
    if (ctx.state === "running") { refus = 0; return; }
    if (++refus > 2) {
      try { const p = ctx.close(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      ctx = null; enCours = []; bruitEnCours = null; finDuDernier = 0; refus = 0;
    }
    contexte();
  }
  ["pointerup", "keydown"].forEach(t => document.addEventListener(t, reveiller, true));
  function tampon(nom) {
    if (!tampons[nom]) {
      tampons[nom] = telecharger(nom).then(b => new Promise((ok, rate) => ctx.decodeAudioData(b, ok, rate)));
      tampons[nom].catch(() => {});
    }
    return tampons[nom];
  }
  // Le son en cours est coupé en douceur (pas de « clac ») quand un autre doit partir tout de suite
  function couper() {
    const t = ctx.currentTime;
    enCours.forEach(({ source, gain }) => {
      try { gain.gain.setTargetAtTime(0, t, 0.02); source.stop(t + 0.12); } catch (e) {}
    });
    enCours = [];
  }
  // ton : la note, en demi-tons au-dessus du son d'origine ; apres : dans combien de secondes
  function jouer(nom, attendre, pardessus, ton = 0, apres = 0) {
    if (!actif) return;
    // Tout premier son de la page : le moteur s'ouvre après l'image qui répond au toucher (voir premierGeste), puis le son part
    if (!ctx) { setTimeout(() => { if (contexte()) jouer(nom, attendre, pardessus, ton, apres); }, APRES_IMAGE); return; }
    if (!contexte()) return;
    const demande = ctx.currentTime;
    tampon(nom).then(son => {
      if (!actif) return;
      const maintenant = ctx.currentTime;
      if (maintenant - demande > 1.5) return;        // fichier arrivé trop tard (connexion lente) : un son en retard gêne plus qu'il n'aide
      const r = SONS[nom], vitesse = Math.pow(2, ton / 12), duree = (r.fin - r.debut) / vitesse;
      // plus la note est haute, plus le son est doux : sans cela, elle paraîtrait plus forte
      const force = r.volume * VOLUME * Math.pow(10, -ton / 80);
      let quand = maintenant + Math.max(0, apres - (maintenant - demande));
      if (attendre) quand = Math.max(maintenant, finDuDernier + 0.1);
      else if (!pardessus) couper();
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = son;
      source.playbackRate.value = vitesse;
      gain.gain.value = force;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(quand, r.debut);
      const piste = { source, gain };
      if (!pardessus) finDuDernier = quand + duree;
      else {                                          // un son par-dessus (le toucher) : coupé à sa « fin », en fondu, sans « clac »
        const t1 = quand + duree;
        gain.gain.setValueAtTime(force, quand);
        gain.gain.setTargetAtTime(0, Math.max(quand, t1 - 0.08), 0.025);
        source.stop(t1 + 0.06);
        // on retouche le personnage : le bruit précédent s'efface très vite (pas de vacarme), le nouveau part.
        // Le « Yay ! » d'une monture (pardessus = "fete") n'entre pas dans ce jeu : un toucher ne le coupe pas.
        if (pardessus === true && bruitEnCours) {
          const { source: s0, gain: g0 } = bruitEnCours;
          try { g0.gain.cancelScheduledValues(maintenant); g0.gain.setTargetAtTime(0, maintenant, 0.012); s0.stop(maintenant + 0.06); } catch (e) {}
        }
        if (pardessus === true) {
          bruitEnCours = piste;
          source.addEventListener("ended", () => { if (bruitEnCours === piste) bruitEnCours = null; });
        }
      }
      enCours.push(piste);
      source.onended = () => { enCours = enCours.filter(p => p !== piste); };
    }).catch(() => {});
    // Une fois la série commencée, les sons de fin sont téléchargés d'avance : ils partiront sans attendre
    if (nom === "juste" || nom === "faux") FINS.forEach(telecharger);
  }

  // Une suite de bonnes réponses monte la gamme (do, ré, mi, fa, sol) puis reste en haut ; une erreur la ramène en bas
  const GAMME = [0, 2, 4, 5, 7];
  let suite = 0;
  const juste = () => { jouer("juste", false, false, GAMME[Math.min(suite, GAMME.length - 1)]); suite++; };
  const rompre = () => { suite = 0; };
  // ---- Les bruits du geste ---- (par-dessus le son en cours, sans jamais le couper)
  const geste = (nom, ton, apres) => jouer(nom, false, "fete", ton, apres);
  const appui = () => geste("appui");
  const tic = (i = 0, n = 1) => geste("tic", n > 1 ? (i / (n - 1)) * 7 : 0);       // le cran monte un peu jusqu'au dernier
  const etoile = (i = 0, apres = 0) => geste("etoile", [0, 2, 4][i] || 0, apres);
  const carte = () => geste("carte");
  const trait = () => geste("trait");
  // Le chemin du mode histoire s'anime tout seul quand on y revient : ces bruits attendent que l'élève ait touché la page
  // (rien ne sonne à l'arrivée sur une page)
  let pageTouchee = false;
  ["pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => { pageTouchee = true; }, { capture: true, once: true }));
  const pas = () => { if (pageTouchee) geste("pas"); }, porte = () => { if (pageTouchee) geste("porte"); };
  const gagnee = () => { if (pageTouchee) geste("etoile"); };
  // Un bruit dont la page aura besoin : téléchargé d'avance, il part avec le geste
  const prevoir = (...noms) => { if (actif) noms.forEach(n => { if (SONS[n]) telecharger(n); }); };
  // L'écran « Nouvelle monture » : son fichier est téléchargé d'avance (prechargerMonture), il part avec l'animation
  const monture = nom => { if (SONS["monture-" + nom]) jouer("monture-" + nom); };
  const prechargerMonture = nom => {
    if (!actif || !SONS["monture-" + nom]) return;
    ["monture-" + nom, "monture-yay"].forEach(n => { telecharger(n); if (contexte()) tampon(n); });   // le « Yay ! » de la fin avec
  };
  // Le « Yay ! » au saut de joie de la fin (montures-anime.js, joie) : par-dessus le son de l'écran, sans le couper
  const yay = () => jouer("monture-yay", false, "fete");
  const arreter = () => { if (ctx) couper(); };
  const faux = () => { suite = 0; jouer("faux"); };

  // ---- La vibration (David, 12 déc. 2026 : « faut que ça soit léger », comme Duolingo) ----
  // Dans le QCM seulement (qcm.html, à chaque réponse). Elle suit le bouton « Son » : son coupé, pas de vibration ; aucun
  // réglage à elle. Bonne réponse : 20 ms ; erreur : 35 ms (choix de David, 12 déc.) ; rien d'autre (fin de série, record…).
  // Android : navigator.vibrate. iPhone (Safari n'a pas navigator.vibrate) : depuis iOS 18, un interrupteur
  // <input type="checkbox" switch> qui bascule donne un petit « tac » : on en bascule un, caché, puis on le retire.
  // Ailleurs (ordinateur, iPhone plus ancien) : rien, sans erreur. Elle double seulement la couleur et le son.
  const IOS = (() => { try { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); } catch (e) { return false; } })();
  function tacIos() {
    try {
      const l = document.createElement("label"), i = document.createElement("input");
      l.setAttribute("aria-hidden", "true");
      l.style.display = "none";
      i.type = "checkbox";
      i.setAttribute("switch", "");
      i.tabIndex = -1;
      l.appendChild(i);
      document.head.appendChild(l);
      l.click();
      l.remove();
    } catch (e) {}
  }
  function vibrer(juste) {
    if (!actif) return;
    try {
      if (typeof navigator.vibrate === "function") navigator.vibrate(juste ? 20 : 35);
      else if (IOS) { tacIos(); if (!juste) setTimeout(tacIos, 90); }
    } catch (e) {}
  }
  // Le toucher : un petit bruit quand on touche le personnage et qu'il fait son tic. Par-dessus le son en cours
  // (il ne coupe pas celui d'une réponse), jamais si les animations sont coupées (pas de tic, donc pas de bruit).
  // L'élève peut toucher le personnage autant qu'il veut (David, 11 déc. 2026) : chaque toucher a son bruit, qui coupe
  // le précédent, et le geste en cours file vers sa fin pour laisser partir le nouveau (diosl-anime.js, animateur).
  // Sauf dans une classe de l'espace prof (clé « classe ») : « ça peut être pénible pour la classe », donc un toucher
  // (bruit et geste) toutes les 0,8 s au plus, comme avant.
  let dernierToucher = 0;
  const calme = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const enClasse = () => { try { return !!JSON.parse(localStorage.getItem("classe") || "{}").code; } catch (e) { return false; } };
  // Vrai si ce toucher passe ; dans une classe, un seul toutes les 0,8 s
  function permis() {
    if (!enClasse()) return true;
    const t = Date.now();
    if (t - dernierToucher < 800) return false;
    dernierToucher = t;
    return true;
  }
  function bruit(nom, apres) {
    if (!actif) return;
    if (apres) setTimeout(() => jouer(nom, false, true), apres); else jouer(nom, false, true);
  }
  const quiEstLa = () => { try { return typeof compagnon === "function" ? compagnon() : null; } catch (e) { return null; } };
  // Les endroits où le personnage fait son tic quand on le touche : haut des pages et profil (compagnon-vivant.js),
  // écran « Choisis qui t'accompagne » et correction du QCM (qcm.html). Écouté à la capture : ces endroits arrêtent le clic.
  // Dans une classe, un toucher trop rapproché est arrêté ici, avant le personnage : ni bruit, ni tic, ni saut.
  document.addEventListener("click", e => {
    const el = e.target && e.target.closest ? e.target : null;
    if (!el || calme()) return;
    const vignette = el.closest(".perso-rangee input, #choix-avatar button[data-avatar]");
    // une vignette sert à choisir : le clic passe toujours, seul le bruit peut sauter
    if (vignette) { if (!vignette.disabled && permis()) bruit(sonDe(vignette.value || vignette.dataset.avatar)); return; }
    // + les endroits du toucher commun de diosl-anime.js (démarrage, bulle de l'accueil, interlude, bilan, monture une fois l'animation finie)
    const tic = el.closest(".tete-pantin, .presentation-perso .figure, .premiers-grand, .expl-pantin, " +
      ".dm-ourson, .bulle-accueil-perso, .interlude-ourson, .bilan-dit-perso, [data-toucher]");
    // Ailleurs, le personnage saute au clic (vivant.js, même liste) : le bruit du saut.
    // Jamais les deux : là où il fait son tic, il ne saute pas (son clic s'arrête avant vivant.js).
    const saut = !tic && el.closest(".expl-diosl, .bilan-nounours, .jeu-compagnon, .def-fin-compagnon, .profil-avatar, .tete-compagnon, .jour-compagnon");
    if (!tic && !saut) return;
    if (!permis()) { e.stopImmediatePropagation(); return; }
    if (tic) bruit(sonDe(quiEstLa()));
    else bruit("saut", 290);   // il retombe à 60 % des 620 ms du saut (style.css, saut-perso)
  }, true);
  function fin(pourcent, attendre) {
    const p = Number(pourcent) || 0;
    suite = 0;                      // la série d'après repart de la première note
    // Moins de la moitié : pas de son de fin (les sons de fin sont joyeux) ; le son de la dernière réponse suffit
    if (p < 50) return;
    jouer(p >= 100 ? "fin100" : p >= 80 ? "fin80" : p >= 60 ? "fin60" : "fin40", attendre);
  }

  // Les deux sons d'une réponse sont téléchargés dès que la page est tranquille, puis préparés au premier geste
  // de l'élève : la toute première réponse a déjà son son.
  function preparer() {
    if (!actif) return;
    if (!calme()) { telecharger(sonDe(quiEstLa())); telecharger("saut"); }     // le toucher du personnage choisi et le saut (quelques Ko)
    if (toucherSeul) return;
    telecharger("juste"); telecharger("faux");
  }
  function premierGeste() {
    document.removeEventListener("pointerup", premierGeste, true);
    document.removeEventListener("keydown", premierGeste, true);
    setTimeout(() => {
      if (!actif || !contexte()) return;
      if (!calme()) { tampon(sonDe(quiEstLa())); tampon("saut"); }    // prêts avant le premier toucher ou le premier saut
      if (toucherSeul) return;
      tampon("juste"); tampon("faux");
    }, APRES_IMAGE);
  }
  if ("requestIdleCallback" in window) requestIdleCallback(preparer, { timeout: 3000 }); else setTimeout(preparer, 1200);
  document.addEventListener("pointerup", premierGeste, true);     // le doigt levé, pas posé : faire défiler la page n'ouvre rien
  document.addEventListener("keydown", premierGeste, true);
  // Un étui prêt qu'on touche : son ouverture est animée et sonne dès la première image. Là, le moteur s'ouvre dès que le doigt
  // se pose, avant l'animation, pour qu'elle ne s'arrête pas en route.
  document.addEventListener("pointerdown", e => {
    if (!actif || ctx || !window.Etuis || !e.target.closest) return;
    const b = e.target.closest("[data-etui], [data-etui-palier]");
    if (b && Etuis.etat(b.dataset.etui || b.dataset.etuiPalier) === "pret") contexte();
  }, true);

  // ---------------- Le bouton « Son » ----------------
  function mettreAJour() {
    document.querySelectorAll(".bouton-son").forEach(b => {
      b.setAttribute("aria-pressed", actif ? "true" : "false");
      b.title = actif ? "Couper le son" : "Remettre le son";
      b.querySelector(".ico").className = "ico " + (actif ? "i-son" : "i-son-coupe");
    });
  }
  function basculer() {
    actif = !actif;
    try { localStorage.setItem("son", actif ? "oui" : "non"); } catch (e) {}
    mettreAJour();
    if (actif) jouer("juste");                   // on entend tout de suite que le son est revenu
    else if (ctx) couper();
  }
  // Une barre par série : celle du QCM, celle d'un niveau de l'Atelier, celle de la révision des définitions
  document.querySelectorAll(".barre-outils, .jeu-tete").forEach(barre => {
    if (barre.querySelector(".bouton-son")) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bouton-son";
    b.setAttribute("aria-label", "Son");
    b.innerHTML = '<span class="ico" aria-hidden="true"></span><span class="bouton-son-mot">Son</span>';
    b.addEventListener("click", basculer);
    barre.appendChild(b);
  });
  mettreAJour();
  // Le réglage changé dans un autre onglet du site est repris ici
  window.addEventListener("storage", e => {
    if (e.key !== "son") return;
    actif = e.newValue !== "non";
    mettreAJour();
  });

  window.Sons = { juste, faux, fin, monture, yay, prechargerMonture, rompre, appui, tic, etoile, carte, trait, pas, porte, gagnee, prevoir, couper: arreter, actif: () => actif, basculer, vibrer, contexte };   // contexte : la sortie du son, partagée avec la scène des étuis
})();
