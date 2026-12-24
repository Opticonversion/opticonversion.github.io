// =====================================================================
// La scène d'un étui surprise (etuis.js) : il tombe, l'élève le lance, il tourne et peut changer de couleur, puis il s'ouvre et
// la monture se pose sur le nez du compagnon. Mise au point sur une page d'essai (24 déc. 2026) :
//   - toucher l'étui suffit, aucun bouton ni texte dessous : les ronds disent combien de lancers il reste ;
//   - 3 lancers, un de plus à chaque couleur gagnée ; on peut toucher aussi vite qu'on veut, aucun lancer ne se perd ;
//   - plus la couleur est rare, plus l'étui est gros ; légendaire sur fond jaune, mythique sur fond rouge ;
//   - à la fin : Équiper ou Retour (« Étui suivant » s'il y en a d'autres). L'ouverture ne se retouche pas (« laisse le comme il est ») ;
//   - elle prend tout l'écran, téléphone et ordinateur : elle s'ouvre en rond depuis l'étui touché, et s'y referme.
// Chargé à la demande (Etuis.preparer), avec etui-scene.css. Le résultat est tiré avant (Etuis.tirer) et gardé au premier lancer.
//   EtuiScene.ouvrir(ids, { depuis: l'étui touché }) : promesse tenue à la fermeture · EtuiScene.fermer() · EtuiScene.ouverte() · EtuiScene.preparer()
// =====================================================================
(function () {
  if (typeof Montures === "undefined" || typeof Etuis === "undefined") return;
  const NOMS = ["Commune", "Rare", "Épique", "Légendaire", "Mythique"], HAUT = 4, VIES = 3;
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const auHasard = l => l[Math.floor(Math.random() * l.length)], nb = x => x.toFixed(2);
  const personnage = () => (typeof compagnon === "function" ? compagnon() : null);

  // ------------------------------------------------ les sons
  // Même sortie que les autres bruits du site (sons.js), déjà réveillée par les touchers de l'élève : l'étui qui tombe tout
  // seul s'entend. Le bouton « Son » est celui du site.
  const FICHIERS = ["toucher-pop", "tic", "etoile", "pose", "poids", "juste", "carte", "etui-ouvre", "etui-secoue", "etui-simple", "etui-rare", "etui-epique", "etui-or",
    "etui-mythique", "etui-eclat", "etui-tour", "etui-tour-long", "etui-monte", "etui-devient-or", "etui-devient-mythique", "etui-danse-or", "etui-danse-mythique"];
  const tampons = {}, enCours = new Set();
  let ctx = null, sortie = null, demandes = false;
  const sonActif = () => (window.Sons && Sons.actif ? Sons.actif() : Coffre.lireTexte("son") !== "non");
  function contexte() {
    let c = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      c = window.Sons && Sons.contexte ? Sons.contexte() : ctx && ctx.state !== "closed" ? ctx : AC ? new AC() : null;
      if (!c) return null;
      if (c !== ctx || !sortie) {
        ctx = c;
        // un limiteur : quand plusieurs bruits tombent ensemble, rien ne sature
        sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -6; sortie.knee.value = 5; sortie.ratio.value = 14; sortie.attack.value = 0.001; sortie.release.value = 0.12;
        const niveau = ctx.createGain(); niveau.gain.value = 0.82; sortie.connect(niveau); niveau.connect(ctx.destination);
      }
      if (ctx.state !== "running") { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { return null; }
    return c;
  }
  // Téléchargés et décodés d'avance, sans ouvrir la sortie (elle attend un geste de l'élève)
  function chargerSons() {
    if (demandes || !sonActif()) return;
    demandes = true;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return;
    const atelier = new OAC(1, 1, 44100);
    FICHIERS.forEach(f => fetch("sons/" + f + ".mp3?v=1").then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then(o => new Promise((ok, non) => atelier.decodeAudioData(o, ok, non))).then(b => { tampons[f] = b; }).catch(() => {}));
  }
  function jouer(nom, vitesse = 1, volume = 0.8, depuis = 0) {
    if (!R || !sonActif() || !tampons[nom] || !contexte()) return null;
    const s = ctx.createBufferSource(), v = ctx.createGain();
    s.buffer = tampons[nom]; s.playbackRate.value = vitesse; v.gain.value = volume;
    if (depuis) { v.gain.setValueAtTime(0, ctx.currentTime); v.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.03); }      // pris en route : pas de clac
    s.connect(v); v.connect(sortie); s.start(0, depuis);
    const h = { s, v }; enCours.add(h); s.onended = () => enCours.delete(h);
    return h;
  }
  const couper = h => { if (!h || h.coupe) return; h.coupe = true; try { h.v.gain.setTargetAtTime(0, ctx.currentTime, 0.015); h.s.stop(ctx.currentTime + 0.09); } catch (e) {} };
  const silence = () => enCours.forEach(couper);
  const vibrer = ms => { try { if (sonActif() && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) {} };

  // ------------------------------------------------ la page
  // Tout vit dans R, l'écran ouvert ; `tour` change à chaque ouverture ou fermeture : ce qui était en route s'arrête là
  let R = null, tour = 0, fin = null, retourFocus = null;
  let jeu, etui, svgEtui, perso, flotte, rangEl, titreEl, basEl, direEl, voile, rayons, toile, comptoir, vole, ombre, couv, dedans, creux, lueur, P, ourson, nez;
  const suivi = f => { const t = tour; return x => { if (t === tour && R) f(x); }; };
  const attendre = ms => new Promise(ok => setTimeout(suivi(ok), ms));
  const pause = ms => attendre(calme() ? Math.min(ms, 60) : ms);

  const ETUI = '<svg viewBox="0 0 300 184" aria-hidden="true">' +
    '<ellipse class="ombre" cx="150" cy="173" rx="122" ry="10" fill="#6b3f1a" opacity=".55"/><g class="vole">' +
    '<g class="dedans"><path class="e2" d="M28 100 Q24 6 88 2 H212 Q276 6 272 100 V105 H28Z"/><path class="v" d="M43 98 Q40 20 94 16 H206 Q260 20 257 98Z"/><path class="e3" d="M56 84 Q56 32 98 28 H202 Q244 32 244 84" stroke-width="2.5" stroke-dasharray="6 7" opacity=".5"/></g>' +
    '<g class="base"><path class="e1" data-t="base"/><path class="e2" data-t="fonce"/>' +
    '<g class="coins"><path class="e4" data-t="g" d="M28 132 Q30 172 74 172 H84 Q52 158 46 128 H28Z"/><path class="e4" data-t="d" d="M272 132 Q270 172 226 172 H216 Q248 158 254 128 H272Z"/></g>' +
    '<g class="clous" data-t="devant"><circle class="e4" cx="98" cy="144" r="5"/><circle class="e4" cx="124" cy="146" r="5"/><circle class="e4" cx="176" cy="146" r="5"/><circle class="e4" cx="202" cy="144" r="5"/></g></g>' +
    '<g class="creux"><path class="v" d="M34 114 Q30 90 58 88 H242 Q270 90 266 114Z"/><path d="M46 113 Q46 98 66 97 H234 Q254 98 254 113Z" fill="#000" opacity=".28"/></g>' +
    '<g class="lueur"><path d="M46 112 L-30 -330 H330 L254 112Z" opacity=".13"/><path d="M84 112 L44 -330 H256 L216 112Z" opacity=".17"/></g>' +
    '<g class="couv"><path class="e1" data-t="couv"/><path class="e3" data-t="g" d="M44 86 Q50 60 90 58 H142" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="coins"><path class="e4" data-t="g" d="M24 108 Q20 72 46 56 Q54 82 44 110Z"/><path class="e4" data-t="d" d="M276 108 Q280 72 254 56 Q246 82 256 110Z"/></g>' +
    '<g class="e4t" data-t="devant" stroke-width="5" stroke-linecap="round"><circle cx="133" cy="82" r="12"/><circle cx="167" cy="82" r="12"/><path d="M145 80 Q150 75 155 80M121 80 L112 76M179 80 L188 76"/></g>' +
    '<rect class="e2" data-t="bande" y="108" height="12" rx="6"/>' +
    '<g data-t="devant"><rect class="e4" x="134" y="102" width="32" height="28" rx="8"/><circle class="e2" cx="150" cy="117" r="4.5"/></g>' +
    '<g data-t="dos"><rect class="e4" x="78" y="100" width="30" height="24" rx="5"/><rect class="e4" x="192" y="100" width="30" height="24" rx="5"/><path class="e3" d="M84 112H102M198 112H216" stroke-width="3"/></g></g></g></svg>';

  function monterScene() {
    R = document.createElement("div");
    R.className = "etui-ecran";
    R.setAttribute("role", "dialog"); R.setAttribute("aria-modal", "true"); R.setAttribute("aria-label", "Étui surprise");
    R.innerHTML = '<section class="es-jeu"><svg class="es-rayons" viewBox="-300 -300 600 600" aria-hidden="true"></svg><div class="es-voile" aria-hidden="true"></div>' +
      '<div class="es-haut"><button type="button" class="es-fermer" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button><h2 class="es-titre"></h2>' +
      '<button type="button" class="es-son" aria-label="Son"><span class="ico" aria-hidden="true"></span></button></div>' +
      '<p class="es-rang" aria-live="polite"></p><div class="es-perso" aria-hidden="true"></div><div class="es-comptoir" aria-hidden="true"></div>' +
      '<button type="button" class="es-etui"></button><div class="es-flotte" aria-hidden="true"></div><canvas class="es-fete" aria-hidden="true"></canvas><div class="es-bas"></div><p class="es-dire visuellement-cache" aria-live="polite"></p></section>';
    document.body.appendChild(R);
    document.documentElement.classList.add("ecran-monture-ouvert");
    const q = s => R.querySelector(s);
    jeu = q(".es-jeu"); etui = q(".es-etui"); perso = q(".es-perso"); flotte = q(".es-flotte"); rangEl = q(".es-rang"); titreEl = q(".es-titre"); basEl = q(".es-bas"); direEl = q(".es-dire");
    voile = q(".es-voile"); rayons = q(".es-rayons"); toile = q(".es-fete"); comptoir = q(".es-comptoir");
    etui.innerHTML = ETUI; svgEtui = etui.firstElementChild;
    rayons.innerHTML = Array.from({ length: 12 }, (_, i) => `<path d="M0 0 L-38 -420 H38Z" transform="rotate(${i * 30})"/>`).join("");
    vole = q(".vole"); ombre = q(".ombre"); couv = q(".couv"); dedans = q(".dedans"); creux = q(".creux"); lueur = q(".lueur");
    P = Object.fromEntries(["base", "fonce", "g", "d", "devant", "couv", "bande", "dos"].map(n => [n, [...etui.querySelectorAll(`[data-t="${n}"]`)]]));
    poser(0);
    // un vieux navigateur (sans « dvh ») compterait la hauteur sous ses barres : on la mesure
    if (!(window.CSS && CSS.supports && CSS.supports("height", "100dvh"))) jeu.style.setProperty("--H", R.clientHeight + "px");
    // Le compagnon de l'élève, avec ses lunettes du moment
    const qui = personnage(), o = {};
    ourson = qui === "renarde" && window.Linouche ? Linouche.creer(perso, o) : qui && window.Compagnons && Compagnons.existe(qui) ? Compagnons.creer(qui, perso, o) : window.DioSL ? DioSL.creer(perso, o) : null;
    nez = ourson && ourson.svg.querySelector('[data-p="lunettes"]');
    R.style.setProperty("--ressort", RESSORT);
    grains = [];
    // On réagit dès que le doigt se pose, pas quand il se lève. Le côté touché donne le sens : lancé du doigt, l'étui suit le
    // geste. `click` ne sert qu'au clavier et au lecteur d'écran.
    let doigt = 0;
    etui.addEventListener("pointerdown", e => { if (e.button) return; doigt = Date.now(); const r = etui.getBoundingClientRect(); toucher(e.clientX > r.left + r.width / 2 ? -1 : 1); });
    R.addEventListener("pointerup", () => { if (doigt) doigt = Date.now(); });
    R.addEventListener("pointerdown", () => R.classList.remove("au-clavier"), true);
    etui.addEventListener("click", () => { if (Date.now() - doigt > 700) toucher(1); });
    jeu.addEventListener("pointerdown", () => { if (occupe || phase === "arrive") hate = 7; });
    q(".es-fermer").addEventListener("click", fermer);
    q(".es-son").addEventListener("click", () => {
      if (window.Sons && Sons.basculer) Sons.basculer(); else Coffre.ecrireTexte("son", sonActif() ? "non" : "oui");
      if (sonActif()) chargerSons(); else silence();
      peindreSon();
    });
    peindreSon();
    document.addEventListener("keydown", clavier, true);
  }
  function peindreSon() {
    const b = R.querySelector(".es-son"), a = sonActif();
    b.setAttribute("aria-pressed", a ? "true" : "false");
    b.firstElementChild.className = "ico " + (a ? "i-son" : "i-son-coupe");
  }
  function clavier(e) {
    if (!R) return;
    R.classList.add("au-clavier");
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); return; }
    if (e.key !== "Tab") return;                           // le clavier reste dans la scène
    const b = [...R.querySelectorAll("button:not(:disabled)")], i = b.indexOf(document.activeElement);
    if (!b.length) return;
    if (e.shiftKey ? i <= 0 : i < 0 || i === b.length - 1) { e.preventDefault(); b[e.shiftKey ? b.length - 1 : 0].focus(); }
  }
  // L'unité de la scène (--u, etui-scene.css), lue sur l'écriture du haut : sur un écran tout en longueur, la hauteur ne la donne plus
  const unite = () => parseFloat(getComputedStyle(rangEl).fontSize) / 37 || 1;
  const tete = nom => { try { if (ourson) ourson.expression(nom, 200); } catch (e) {} };

  // L'étui vu sous un angle a : une boîte arrondie, deux fois plus large que profonde. Sa silhouette rétrécit de profil ;
  // le fermoir et les lunettes dessinées glissent avec la face avant, les charnières avec la face arrière.
  function poser(a) {
    const c = Math.cos(a), s = Math.sin(a), h = Math.hypot(126 * c, 72 * s), k = h / 126, G = 150 - h, D = 150 + h, g = G + 4 * k, d = D - 4 * k, r = 60 * k, q = 46 * k;
    P.couv[0].setAttribute("d", `M${nb(G)} 106 Q${nb(G - 4)} 50 ${nb(G + r)} 46 H${nb(D - r)} Q${nb(D + 4)} 50 ${nb(D)} 106 V110 Q${nb(D)} 120 ${nb(D - 10)} 120 H${nb(G + 10)} Q${nb(G)} 120 ${nb(G)} 110Z`);
    P.base[0].setAttribute("d", `M${nb(g)} 100 H${nb(d)} V126 Q${nb(d)} 172 ${nb(d - q)} 172 H${nb(g + q)} Q${nb(g)} 172 ${nb(g)} 126Z`);
    P.fonce[0].setAttribute("d", `M${nb(g)} 128 Q${nb(g + 14 * k)} 154 ${nb(g + 56 * k)} 154 H${nb(d - 56 * k)} Q${nb(d - 14 * k)} 154 ${nb(d)} 128 Q${nb(d - 1)} 172 ${nb(d - q)} 172 H${nb(g + q)} Q${nb(g + 1)} 172 ${nb(g)} 128Z`);
    P.bande[0].setAttribute("x", nb(G)); P.bande[0].setAttribute("width", nb(2 * h));
    P.g.forEach(e => e.setAttribute("transform", `matrix(${nb(k)} 0 0 1 ${nb(G - 24 * k)} 0)`)); P.d.forEach(e => e.setAttribute("transform", `matrix(${nb(k)} 0 0 1 ${nb(D - 276 * k)} 0)`));
    const face = (liste, c, s) => liste.forEach(e => { e.style.visibility = c > 0.14 ? "" : "hidden"; if (c > 0.14) e.setAttribute("transform", `matrix(${nb(c)} 0 0 1 ${nb(150 + 60 * s - 150 * c)} 0)`); });
    face(P.devant, c, s); face(P.dos, -c, -s);
  }

  // ------------------------------------------------ petites animations
  // iOS : une animation finie peut se perdre si la page est cachée ; on n'attend jamais plus que sa durée
  function anim(el, images, ms, courbe = "ease-out", garde = false) {
    if (calme() || !el.animate) { if (garde) Object.assign(el.style, images[images.length - 1]); return Promise.resolve(); }
    const a = el.animate(images, { duration: ms, easing: courbe, fill: garde ? "forwards" : "none" });
    return new Promise(ok => setTimeout(suivi(() => { if (garde) { Object.assign(el.style, images[images.length - 1]); a.cancel(); } ok(); }), ms));
  }
  function secouer(force, ms) {
    const im = [{ transform: "none" }];
    for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1; im.push({ transform: `translate(${s * force * 0.7}px, ${-Math.abs(force) * 0.35}px) rotate(${s * force * 0.55}deg)` }); }
    im.push({ transform: "none" });
    return anim(svgEtui, im, ms, "linear");
  }
  // Le ressort : le même pour tout ce qui arrive (couvercle, monture, compagnon, boutons). x(0) = 0, dépasse un peu 1, s'y pose.
  const ressort = (t, z = 0.55) => { const w = 6 / z, d = w * Math.sqrt(1 - z * z); return t >= 1 ? 1 : 1 - Math.exp(-6 * t) * (Math.cos(d * t) + 6 / d * Math.sin(d * t)); };
  const enCss = z => { const l = `linear(${Array.from({ length: 41 }, (_, i) => ressort(i / 40, z).toFixed(3)).join(",")})`; return window.CSS && CSS.supports("transition-timing-function", l) ? l : "cubic-bezier(.2,1.35,.4,1)"; };
  const RESSORT = enCss(0.55), DOUX = enCss(0.75);
  const derouler = (ms, f, vitesse = () => 1) => (calme() ? (f(1), Promise.resolve()) : new Promise(ok => {
    let avant = performance.now(), t = 0;
    const pas = suivi(now => { t = Math.min(1, t + Math.max(0, now - avant) * vitesse() / ms); avant = now; f(t); if (t < 1) requestAnimationFrame(pas); else ok(); });
    requestAnimationFrame(pas);
  }));
  // La nouvelle couleur s'ouvre en rond depuis l'étui et recouvre l'ancienne
  let ondeFin = null;
  function onde(changer) {
    if (calme()) return changer();
    finEntree(); if (ondeFin) ondeFin();
    jeu.style.transition = "none"; jeu.style.background = getComputedStyle(jeu).backgroundColor; changer();
    const scene = jeu, d = document.createElement("div"), J = jeu.getBoundingClientRect(), E = etui.getBoundingClientRect(), y = E.top - J.top + E.height * 0.6, r = Math.hypot(J.width / 2, Math.max(y, J.height - y)) + 10;
    d.className = "es-onde"; jeu.prepend(d);
    const finie = ondeFin = () => { if (ondeFin === finie) ondeFin = null; if (!d.isConnected) return; scene.style.background = ""; d.remove(); void scene.offsetWidth; scene.style.transition = ""; };
    anim(d, [{ clipPath: `circle(0px at 50% ${y}px)` }, { clipPath: `circle(${r}px at 50% ${y}px)` }], 440, "cubic-bezier(.3,.05,.2,1)", true).then(finie);
  }

  // L'ouverture : la scène s'ouvre en rond depuis l'étui touché et recouvre la page, le compagnon surgit de derrière le comptoir, l'étui tombe
  let entree = null, dou = null;
  const finEntree = () => { if (entree) entree(); };
  const rond = d => { const r = Math.hypot(Math.max(d.x, d.l - d.x), Math.max(d.y, d.h - d.y)) + 10; return [0, r].map(q => ({ clipPath: `circle(${q}px at ${d.x}px ${d.y}px)` })); };
  function entrer(d) {
    const venir = (el, images, delay, duration, easing) => el.animate(images, { duration, delay, easing, fill: "backwards" });
    const a = [venir(R, rond(d), 0, 320, "cubic-bezier(.35,.05,.25,1)"), venir(perso, [{ translate: "0 88%" }, { translate: "0 0" }], 90, 380, DOUX)];
    const finie = entree = () => { if (entree === finie) entree = null; a.forEach(x => { try { x.finish(); } catch (e) {} }); };
    setTimeout(() => { if (entree === finie) entree = null; }, 480);
  }

  // Un lancer : un tour, vif. L'étui devient blanc au premier profil et ressort dans sa couleur au second.
  // Les couleurs ne défilent (deux tours, dans le noir) que pour le dernier lancer d'un étui déjà épique.
  // On peut taper aussi vite qu'on veut : `appuis` compte les lancers déjà demandés, aucun ne se perd. Tant qu'il en reste, l'étui
  // file (un tour en 180 ms, sans blanc : ça clignoterait) et se repose un instant entre deux tours (`battre`), pour qu'on les voie
  // un par un. Quand il n'y a plus de lancer, chaque appui de plus pousse un peu le dernier tour (`elan`).
  const etirer = (y, k) => `translate(150 ${nb(172 + y)}) scale(${(1 - k * 0.7).toFixed(3)} ${(1 + k).toFixed(3)}) translate(-150 -172)`;
  const VIF = { tours: 1, ms: 340, frein: 1.8, haut: 20 }, SUSPENSE = { tours: 2, ms: 1050, frein: 2.6, haut: 34, roule: true }, BONUS = { tours: 1, ms: 480, frein: 2, haut: 40 };
  const PLEIN = 2 * Math.PI / 180, battre = gagne => attendre(calme() ? 200 : gagne ? 140 : 45);
  let appuis = 0, elan = 0, blanc = 0, sonTour = null, sonMonte = null;
  function lancer(l, sens, vers) {
    if (calme()) { etui.dataset.c = vers; return Promise.resolve(); }
    const total = l.tours * 2 * Math.PI, demis = l.tours * 2; let t = 0, a = 0, vus = 0, couleur = rang, avant = performance.now(), pousse = false; elan = 0;
    etui.classList.add("tourne");
    return new Promise(ok => {
      const pas = suivi(now => {
        const dt = Math.max(0, now - avant), vite = appuis > 0; avant = now; elan = Math.min(elan, l.roule ? 2 : 0.8);
        if (vite) { couper(sonTour); a = Math.min(total, a + PLEIN * dt); t = 1 - Math.pow(1 - a / total, 1 / l.frein); }
        else {
          if (elan > 0.05) { pousse = true; if (sonTour) sonTour.s.playbackRate.value = Math.min(2.2, 1 + elan); }      // poussé, le bruit accélère avec lui
          t = Math.min(1, t + dt * (1 + elan) / l.ms); elan *= Math.exp(-dt / 180); a = total * (1 - Math.pow(1 - t, l.frein));
        }
        const n = Math.min(demis, Math.floor(a / Math.PI + 0.5));
        if (n > vus) {
          vus = n; const dernier = n === demis;
          if (dernier) couleur = vers; else if (l.roule) couleur = auHasard([0, 1, 2, 3, 4].filter(x => x !== couleur && (n !== demis - 1 || x !== vers))); else if (!vite && now - blanc > 400) { couleur = "blanc"; blanc = now; }
          etui.dataset.c = couleur; if (dernier || !vite) jouer("tic", 0.8 + 0.5 * (n / demis), 0.9);
          // il ressort légendaire (ou mythique) : un son monte jusqu'à la fin du tour, où tout éclate
          const reste = vite ? 0 : l.ms * (1 - t) / (1 + elan);
          if (dernier && vers > rang && vers > 2 && reste > 80) { sonMonte = jouer("etui-monte", 1, 0.85, Math.max(0, 0.48 - reste / 1000)); if (sonMonte) sonMonte.fin = now + reste; }
        }
        poser(a * sens);
        const haut = l.haut * Math.max(0, Math.sin(Math.PI * Math.min(1, t * 1.25))), file = t < 0.8 ? 0.003 * l.haut * Math.abs(Math.cos(Math.PI * t * 1.25)) : 0;      // il saute, et s'étire avec la vitesse
        vole.setAttribute("transform", etirer(-haut, file)); ombre.setAttribute("rx", nb(Math.hypot(122 * Math.cos(a), 70 * Math.sin(a)) * (1 - haut / 130)));
        if (t < 1) return requestAnimationFrame(pas);
        if (pousse) couper(sonTour);
        poser(0); vole.removeAttribute("transform"); ombre.setAttribute("rx", 122); etui.classList.remove("tourne"); ok();
      });
      requestAnimationFrame(pas);
    });
  }
  // Le souffle derrière l'étui : un anneau à chaque lancer ; des rayons blancs pour l'épique, de toutes les couleurs pour le légendaire
  const TEINTES = [[], [], ["#fff", "#e6d6ff", "#fff", "#d3b1ff"], ["#fff", "#ffd45e", "#ff8fc6", "#7fe3ff", "#8ff0b4", "#fff1bf"], ["#fff", "#ffc94d", "#ff8b93", "#fff1c4", "#ffa14d"]];
  function souffle(fort) {
    if (calme()) return;
    const b = document.createElement("div"); b.className = "es-souffle"; let d = "";
    for (let i = 0, n = fort > 1 ? 14 : 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.25, l = 0.05 + Math.random() * 0.09, p = x => `${nb(Math.cos(x) * 300)} ${nb(Math.sin(x) * 300)}`; d += `<path fill="${TEINTES[fort][i % TEINTES[fort].length]}" d="M0 0L${p(a - l)}L${p(a + l)}Z"/>`; }
    // les rayons partent de derrière le compagnon, l'anneau passe devant lui
    const devant = b.cloneNode(); if (fort > 1) b.classList.add("es-fond");
    devant.innerHTML = `<svg viewBox="-300 -300 600 600"><circle r="70" fill="none" stroke="#fff" stroke-width="${fort ? 16 : 9}"/></svg>`; b.innerHTML = `<svg viewBox="-300 -300 600 600"><g>${d}</g></svg>`;
    jeu.append(b, devant); const g = b.querySelector("g"), c = devant.querySelector("circle"), ms = [0, 0, 420, 800, 900][fort];
    if (fort > 1) anim(g, [{ transform: "scale(.15) rotate(0deg)", opacity: 1 }, { transform: "scale(1.5) rotate(14deg)", opacity: 1, offset: 0.45 }, { transform: "scale(2) rotate(24deg)", opacity: 0 }], ms, "ease-out", true);
    anim(c, [{ transform: "scale(.5)", opacity: 0.9 }, { transform: `scale(${fort > 1 ? 3 : 1.7})`, opacity: 0 }], fort > 1 ? 420 : 260, "ease-out", true); setTimeout(() => { b.remove(); devant.remove(); }, Math.max(ms, 420) + 40);
  }
  // L'arrivée : il tombe du haut en tournant, s'écrase et reprend sa forme en ressort ; traits d'impact, le compagnon sursaute
  function impact() {
    const b = document.createElement("div"), l = etui.getBoundingClientRect().width * 0.46; b.className = "es-impact"; b.innerHTML = "<i></i>".repeat(8); jeu.append(b);
    [...b.children].forEach((e, i) => { const g = i % 2, a = (g ? 0 : 180) + (g ? -1 : 1) * [4, 17, 32, 50][i >> 1], d = l * [1, 0.98, 0.9, 0.78][i >> 1]; anim(e, [{ transform: `rotate(${a}deg) translateX(${d}px) scaleX(.2)`, opacity: 1 }, { transform: `rotate(${a}deg) translateX(${d + 34}px) scaleX(1)`, opacity: 1, offset: 0.45 }, { transform: `rotate(${a}deg) translateX(${d + 62}px) scaleX(0)`, opacity: 1 }], 330, "cubic-bezier(.1,.7,.3,1)", true); });
    setTimeout(() => b.remove(), 360);
  }
  async function arriver() {
    if (calme()) return;
    const moi = ++venue, pris = () => moi !== venue || enTrain || coups > 0;
    occupe = true; etui.classList.remove("attend"); etui.classList.add("tourne"); tete("choque");
    const e = etui.getBoundingClientRect(), j = jeu.getBoundingClientRect(), haut = (e.bottom - j.top + 40) * 300 / e.width;
    const place = (y, a, k = 0) => { poser(a); vole.setAttribute("transform", etirer(-y, k)); ombre.setAttribute("rx", nb(Math.hypot(122 * Math.cos(a), 70 * Math.sin(a)) * Math.max(0.2, 1 - y / 420))); ombre.setAttribute("opacity", nb(0.55 * Math.max(0.15, 1 - y / 500))); };
    jeu.classList.add("tombe");      // son nom paraît quand il se pose
    hate = 1; place(haut, 0); if (entree) await derouler(110, () => {}, () => hate);
    const son = rang > 2 ? jouer("etui-tour", 1, 0.9) : null;
    await derouler(400, t => place(haut * (1 - t * t), (1 - t) * -2 * Math.PI, 0.16 * t), () => hate);      // un appui n'importe où dans la scène : il tombe d'un coup
    if (hate > 1) couper(son);
    jeu.classList.remove("tombe"); rejouer(rangEl, "monte");
    jouer("poids", 0.95, 0.9); impact(); if (rang) souffle(rang); tete(rang > 2 ? "emerveille" : "ravi"); vibrer(30);
    if (!entree) { anim(perso, [{ translate: "0 0" }, { translate: "0 -22px", easing: "ease-in", offset: 0.35 }, { translate: "0 0" }], 380); anim(comptoir, [{ translate: "0 10px" }, { translate: "0 0" }], 420, RESSORT); }
    place(0, 0); anim(svgEtui, [{ transform: "scale(1.15, .7)" }, { transform: "none" }], 520, RESSORT);
    if (garde) await pause(70);      // le temps de le voir se poser
    occupe = false; if (garde) return toucher(garde);
    await derouler(300, t => { if (!pris()) place(t < 0.25 ? 0 : 22 * 4 * (t - 0.25) / 0.75 * (1 - (t - 0.25) / 0.75), 0); }, () => hate); if (pris()) return;
    jouer("tic", 0.7, 0.9); place(0, 0); vole.removeAttribute("transform"); etui.classList.remove("tourne"); etui.classList.add("attend");
  }
  // confettis et étoiles, dans le canevas de la scène
  let grains = [], boucle = 0;
  function fete(rang) {
    if (calme() || rang < 2) return;
    const cv = toile, r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (r.width * r.height))), c = cv.getContext("2d");      // sur un très grand écran, moins fin mais fluide
    if (!c) return;
    cv.width = r.width * d; cv.height = r.height * d;
    const e = etui.getBoundingClientRect(), y0 = e.top - r.top + e.height * 0.28, f = Math.sqrt(Math.max(1, unite())), n = [0, 40, 90, 150, 200][rang], coul = [[], ["#9cc6ff", "#fff", "#edc063"], ["#d3b1ff", "#fff", "#edc063", "#ff8fc6"], ["#fff", "#ff7a2f", "#e2472b", "#fffbe0"], ["#ffc94d", "#fff", "#ffd9a8", "#3b0f1c"]][rang];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = (5 + Math.random() * 9) * f; grains.push({ x: r.width / 2, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.15, t: (5 + Math.random() * 7) * f, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, c: auHasard(coul), e: rang > 2 && i % 2, v: 1 }); }
    let avant = performance.now(); cancelAnimationFrame(boucle);
    const pas = suivi(t => {
      const k = Math.min(3, (t - avant) / 16.7); avant = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
      grains = grains.filter(g => g.y < r.height + 20 && g.v > 0);
      grains.forEach(g => { g.vy += 0.24 * k; g.vx *= 0.99; g.x += g.vx * k; g.y += g.vy * k; g.a += g.va * k; if (g.vy > 3) g.v -= 0.012 * k; c.save(); c.globalAlpha = Math.max(0, g.v); c.translate(g.x, g.y); c.rotate(g.a); c.fillStyle = g.c;
        if (g.e) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? g.t * 0.35 : g.t * 1.2, b = i * Math.PI / 4; c.lineTo(Math.cos(b) * q, Math.sin(b) * q); } c.fill(); } else c.fillRect(-g.t / 2, -g.t / 3, g.t, g.t * 0.66); c.restore(); });
      if (grains.length) boucle = requestAnimationFrame(pas); else c.clearRect(0, 0, r.width, r.height);
    });
    boucle = requestAnimationFrame(pas);
  }

  // ------------------------------------------------ la partie
  let file = [], T = null, engage = false, phase = "coups", rang = 0, coups = 0, vies = VIES, occupe = false, enTrain = false, venue = 0, hate = 1, gagne = 0;
  let garde = 0;      // un appui donné pendant la chute : il part à l'atterrissage
  const bas = html => { basEl.innerHTML = html; };
  // Le haut du navigateur prend la couleur de la scène (téléphones), et retrouve la sienne à la fermeture
  let barreAvant = null;
  function peindreBarre() {
    const m = document.querySelector('meta[name="theme-color"]');
    if (!m) return;
    if (barreAvant === null) barreAvant = m.content;
    m.content = getComputedStyle(R).getPropertyValue("--fond-e").trim() || m.content;
  }
  function peindre(monte) {
    const changer = () => { R.dataset.rang = rang; }; if (monte) onde(changer); else changer();
    peindreBarre(); etui.dataset.c = rang; rangEl.style.opacity = ""; rangEl.textContent = NOMS[rang];
    if (monte) rejouer(rangEl, "monte");
  }
  const rejouer = (el, classe) => { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); };
  const places = () => (T.depart === HAUT ? 1 : VIES);
  const ronds = plus => { const n = vies + appuis; return `<ul class="es-coups" aria-label="Lancers restants : ${n}">${Array.from({ length: places() }, (_, i) => `<li class="${i < n ? "reste" : ""}${plus && i === n - 1 ? " plus" : ""}"></li>`).join("")}</ul>`; };
  // Aucun texte sous l'étui : les ronds disent combien de lancers il reste, un rond doré revient à chaque couleur gagnée.
  // Le lecteur d'écran l'entend dans le nom du bouton.
  function invite(plus) {
    const reste = `${vies} ${vies > 1 ? "lancers restants" : "lancer restant"}`;
    bas(ronds(plus)); etui.setAttribute("aria-label", "Lancer l'étui, " + reste);
    direEl.textContent = coups ? `Étui ${Etuis.NOMS[rang]}, ${reste}` : "";
  }
  // Pas encore « disabled » : le clavier et le lecteur d'écran restent sur l'étui pendant qu'il tombe ou s'ouvre
  const inerte = dit => { etui.setAttribute("aria-disabled", "true"); etui.setAttribute("aria-label", dit); };
  function nouveau() {
    T = Etuis.tirer(file.shift()); engage = false;
    phase = T.direct ? "arrive" : "coups"; garde = 0; rang = T.depart; coups = 0; vies = places(); occupe = enTrain = false; appuis = 0; peindre();
    titreEl.textContent = T.titre; etui.disabled = false; etui.removeAttribute("aria-disabled"); etui.classList.add("attend"); etui.style.opacity = "";
    poser(0); perso.style.translate = ""; lueur.style.transform = ""; couv.style.transform = ""; dedans.style.transform = ""; creux.style.opacity = "";
    flotte.style.opacity = 0; rayons.classList.remove("la"); voile.classList.remove("la");
    if (ourson) Montures.habiller(ourson, personnage(), Montures.portee());      // après un premier étui : il remet ses lunettes du moment
    tete("neutre");
    if (T.direct) { bas(""); inerte("L'étui s'ouvre tout seul"); } else invite();
    etui.focus({ preventScroll: true });
    arriver().then(() => { if (T.direct && phase === "arrive") return pause(180).then(ouvrirEtui); });
  }
  // Rare : la couleur, un anneau, et on continue. L'explosion est gardée pour l'épique et le légendaire.
  async function monter(vers, sens = 1) {
    rang = vers; gagne = performance.now(); peindre(true);
    // Légendaire et mythique : un son à eux, calé sur le tour qui suit (une note par demi-tour, la dernière quand l'étui se pose)
    if (sonMonte && performance.now() < sonMonte.fin - 50) couper(sonMonte); sonMonte = null;
    if (rang > 2) jouer(rang === HAUT ? "etui-devient-mythique" : "etui-devient-or", 1, 0.85);
    else { jouer("etoile", 0.85 + rang * 0.18, 0.9); if (rang > 1) jouer("juste", 1.1, 0.45); }
    tete(rang > 2 ? "choque" : rang === 2 ? "emerveille" : "ravi"); souffle(rang);
    if (rang < 2) { anim(svgEtui, [{ transform: "scale(1.1, .88)" }, { transform: "none" }], 260, RESSORT); return; }
    if (rang > 2) { fete(rang); anim(perso, [0, -7, 7, -5, 4, 0].map(x => ({ translate: x + "px 0" })), 420); if (appuis) return; await lancer(BONUS, sens, rang); if (appuis) return; }
    anim(svgEtui, [{ transform: "scale(1.2, .78)" }, { transform: "none" }], 560, RESSORT); if (rang === HAUT) await pause(calme() ? 0 : 280);
  }
  // Un appui répond tout de suite : l'étui part, ou tressaute et accélère si le tour d'avant n'est pas fini. Son tour suit, avec son bruit.
  function toucher(sens = 1) {
    if (!R || phase !== "coups" || rang === HAUT) return;
    if (occupe) { garde = sens; hate = 7; return; }
    if (!vies) { elan += 1.2; return; }
    if (!engage) engage = Etuis.engager(T) || true;        // le résultat est gardé dès le premier lancer
    vies--; appuis++; garde = 0; vibrer(10);
    if (enTrain) anim(svgEtui, [{ transform: "scale(1.07, .94)" }, { transform: "none" }], 150); else partie(sens);
  }
  async function partie(sens) {
    let haut = false;
    enTrain = true; etui.classList.remove("attend"); ombre.setAttribute("opacity", 0.55);
    while (appuis) {
      appuis--; haut = T.suite[coups++]; const lent = !vies && !appuis && rang > 1;
      jouer("toucher-pop", 0.8 + rang * 0.16, 1); bas(ronds()); souffle(0);
      if (!appuis) { if (performance.now() - gagne > 500) rangEl.style.opacity = 0.25; tete(lent ? "alerte" : rang ? "choque" : "ravi"); }
      if (lent) { jeu.classList.add("retient"); voile.classList.add("la"); }
      sonTour = rang > 2 && !calme() && !appuis ? jouer(lent ? "etui-tour-long" : "etui-tour", 1, 0.9) : null;      // un légendaire, on l'entend tourner
      await lancer(lent ? SUSPENSE : rang > 2 ? BONUS : VIF, sens, haut ? rang + 1 : rang);
      if (lent) { jeu.classList.remove("retient"); voile.classList.remove("la"); }
      rangEl.style.opacity = "";
      if (haut) { vibrer(20 * (rang + 1)); vies++; if (rang + 1 === HAUT) appuis = 0; else bas(ronds(true)); await monter(rang + 1, sens); }
      else if (vies && !appuis) { jouer("carte", 0.8, 0.6); tete(rang === 2 ? "fier" : "pensif"); anim(svgEtui, [{ transform: "none" }, { transform: "scale(1.05, .94)" }, { transform: "none" }], 110); }
      if (appuis) await battre(haut);
    }
    enTrain = false; if (vies && rang < HAUT) invite(haut); else ouvrirEtui();      // plus de lancer, ou la mythique : il retombe et s'ouvre dans le même mouvement
  }
  // Légendaire et mythique : la monture sort dans le noir, en silhouette avec ses deux branches, et tourne si vite qu'on ne la reconnaît pas.
  // Tout s'allume quand elle s'arrête de face : ses couleurs, son nom, l'accord, les rayons, les confettis.
  // L'ombre et son halo sont dessinés dans l'image elle-même (un filtre SVG, calculé une fois), pas par un filtre CSS à chaque image.
  const HALO = () => (rang === HAUT ? "#ff8b93" : "#ffd45e");
  const trait3d = (x, classe, d) => `<svg class="${classe}" style="left:${x}px" viewBox="0 52 150 104" fill="none" stroke-linecap="round" aria-hidden="true">${[[20, 0.12], [15, 0.22]].map(([w, o]) => `<path d="${d}" stroke="${HALO()}" stroke-opacity="${o}" stroke-width="${w}"/>`).join("")}<path d="${d}" stroke="#000" stroke-width="10"/></svg>`;
  const enRelief = n => `<div class="es-relief sombre">${Montures.seule(n).replace(">", `><filter id="es-ombre" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="b"/><feFlood flood-color="${HALO()}"/><feComposite in2="b" operator="in" result="h"/><feFlood flood-color="#000"/><feComposite in2="SourceAlpha" operator="in" result="n"/><feMerge><feMergeNode in="h"/><feMergeNode in="n"/></feMerge></filter><g class="face" filter="url(#es-ombre)">`).replace(/<\/svg>$/, "</g></svg>")}${[22, 202].map(x => trait3d(x, "cote", "M6 101 H94 Q114 102 122 128") + trait3d(x, "cote tranche", "M5 89 Q13 117 5 145")).join("")}</div>`;
  // n tours, à toute vitesse, puis elle s'arrête net (a : ce qu'il lui reste à tourner). L'axe passe entre les verres et le bout des
  // branches ; l'épaisseur des verres ne se voit que de profil, et les branches se rangent quand elle arrive de face.
  const danser = (n, f) => Array.from({ length: 91 }, (_, i) => f(360 * n * (1 - i / 90) ** 1.5));
  function tourner(el, n, ms) {
    el.querySelectorAll(".cote").forEach(e => { const t = e.classList.contains("tranche"); anim(e, danser(n, a => ({ opacity: a > 14 && !(t && Math.abs(Math.cos(a * Math.PI / 180)) > 0.4) ? 1 : 0 })), ms, "linear", true); });
    return anim(el, danser(n, a => ({ transform: `perspective(700px) translateZ(-55px) rotateY(${nb(-a)}deg) translateZ(55px)` })), ms, "linear");
  }

  async function ouvrirEtui() {
    phase = "ouvre"; bas(""); inerte("L'étui s'ouvre"); direEl.textContent = ""; etui.classList.remove("attend");
    const n = T.n, qui = personnage(), dy = Montures.decalage(qui);
    if (!engage) { engage = true; Etuis.engager(T); }
    // Commune et rare : une seconde, sans détour. Épique et légendaire : il se débat, puis explose.
    const beau = rang > 1, D = [{ sort: 500, montre: 0, tours: 0.5 }, { sort: 520, montre: 40, tours: 0.5 }, { secoue: 240, sort: 640, montre: 340, tours: 1 }, { secoue: 380, sort: 760, montre: 800, tours: 6, danse: 1200 }, { secoue: 450, sort: 820, montre: 950, tours: 9, danse: 1700 }][rang], noir = D.danse && !calme();
    const fl = flotte, j = jeu.getBoundingClientRect(), e = etui.getBoundingClientRect(), u = unite(), plonge = Math.round(Math.max(290 * u, comptoir.offsetTop - perso.offsetTop + 40 * u));
    tete(beau ? "alerte" : "ravi"); if (rang > 2) voile.classList.add("la");
    if (noir) { fl.innerHTML = enRelief(n); fl.style.transform = `translate(${j.width / 2 - 112}px, ${e.top - j.top + e.height * 0.62 - 52}px)`; fl.style.opacity = 0.01; }
    if (beau) { jouer("etui-secoue", rang > 2 ? 0.95 : 1.1, 0.9); await secouer([0, 0, 9, 13, 16][rang], D.secoue); }
    jouer("etui-ouvre", [1.12, 1.06, 1, 0.94, 0.9][rang], 1);
    // le couvercle bascule d'un seul geste : l'avant se referme sur sa tranche, puis l'intérieur se dresse et vibre un peu
    const plat = [1, 1, 1, 0.93, 0.8][rang];      // plus l'étui est gros, moins le couvercle se dresse : on voit toujours le visage
    derouler(520, t => { const c = Math.cos(Math.PI * ressort(t, 0.5)); couv.style.transform = `scaleY(${Math.max(0, c).toFixed(3)})`; dedans.style.transform = `scaleY(${(Math.max(0, -c) * plat).toFixed(3)})`; if (c < 0.7) creux.style.opacity = 1; });
    // le compagnon plonge derrière le comptoir, la lumière sort de l'étui
    anim(perso, [{ translate: "0 0" }, { translate: `0 ${plonge}px` }], 170, "cubic-bezier(.5,-.3,.8,.6)", true).then(() => { if (phase === "ouvre") { if (nez) nez.innerHTML = ""; tete(beau ? "emerveille" : "ravi"); } });
    await pause(70);      // la monture sort
    const montrer = () => {
      Montures.vues([n]);
      jouer(["etui-simple", "etui-rare", "etui-epique", "etui-or", "etui-mythique"][rang], 1, 0.9);
      if (beau) { rayons.classList.add("la"); souffle(rang); } voile.classList.remove("la");
      peindre(); rangEl.textContent = Montures.parN(n).nom; titreEl.textContent = NOMS[rang]; rejouer(rangEl, "monte");
      setTimeout(suivi(() => fete(rang)), noir ? 0 : 150);
    };
    anim(lueur, [{ transform: "scale(.5, 0)" }, { transform: "scale(1, 1)" }], 420, DOUX, true); if (!noir) montrer();
    // la monture monte en tournant sur elle-même, floue puis nette, et laisse une traînée si elle est belle
    if (!noir) fl.innerHTML = Montures.seule(n); const x = j.width / 2, y0 = e.top - j.top + e.height * 0.62, y1 = Math.max(172 * u, e.top - j.top - 74 * u), w = 224;
    const a = (cx, cy, s) => `translate(${cx - w * s / 2}px, ${cy - 52 * s}px) scale(${s})`, s1 = Math.min(1.35 * u, (j.width - 60) / w), envol = [{ transform: a(x, y0, 0.25) }, { transform: a(x, y1, s1) }];
    if (beau && !calme()) [0.28, 0.14].forEach((o, i) => { const g = fl.cloneNode(true); jeu.append(g); setTimeout(suivi(() => { g.style.opacity = o; anim(g, envol, D.sort, RESSORT, true); }), 45 * (i + 1)); setTimeout(() => g.remove(), D.sort * 0.42); });
    fl.style.opacity = 1; const verre = fl.firstElementChild;
    if (noir) {
      jouer(rang === HAUT ? "etui-danse-mythique" : "etui-danse-or", 1, 0.9); anim(fl, envol, D.sort, RESSORT, true);
      await tourner(verre, D.tours, D.danse); verre.classList.remove("sombre"); verre.querySelector(".face").removeAttribute("filter"); montrer();
      anim(verre, [{ filter: "brightness(2.4)", scale: "1.3" }, { filter: "brightness(1)", scale: "1" }], 480, RESSORT);
    } else {
      anim(verre, [{ transform: `perspective(700px) rotateY(${-360 * D.tours}deg)`, filter: "blur(7px)" }, { filter: "blur(0px)", offset: 0.45 }, { transform: "perspective(700px) rotateY(0deg)", filter: "blur(0px)" }], D.sort, "cubic-bezier(.15,.75,.25,1)");
      await anim(fl, envol, D.sort, RESSORT, true);
    }
    if (D.montre) await anim(verre, [{ translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], D.montre, "ease-in-out");
    // le compagnon remonte d'un bond et la monture plonge en courbe sur son nez, où qu'il soit
    anim(perso, [{ translate: `0 ${plonge}px` }, { translate: "0 0" }], 460, DOUX, true); anim(lueur, [{ transform: "scale(1, 1)" }, { transform: "scale(0, 1)" }], 260, "ease-in", true);
    await pause(130); const X = x - w * s1 / 2, Y = y1 - 52 * s1; let px = X, py = Y, s2 = s1;
    if (nez) await derouler(270, t => { const m = nez.getScreenCTM(); if (!m) return; const k = t * t * (3 - 2 * t); px = m.a * 38 + m.c * (52 + dy) + m.e - j.left; py = m.b * 38 + m.d * (52 + dy) + m.f - j.top; s2 = Math.hypot(m.a, m.b); fl.style.transform = `translate(${X + (px - X) * k}px, ${Y + (py - Y) * k - 34 * u * Math.sin(Math.PI * k)}px) scale(${s1 + (s2 - s1) * k})`; });
    if (nez) nez.innerHTML = Montures.svg(n, qui);
    fl.style.opacity = 0; fl.innerHTML = "";
    // elle se cale : il rentre un peu la tête, un éclat au coin du verre
    anim(perso, [{ scale: "1.05 .94" }, { scale: "1 1" }], 420, RESSORT);
    const eclat = document.createElement("div"); eclat.className = "es-eclat"; eclat.style.cssText = `left:${px + 196 * s2}px;top:${py + 16 * s2}px`; eclat.innerHTML = '<svg viewBox="-20 -20 40 40"><path d="M0-19Q3-3 19 0Q3 3 0 19Q-3 3-19 0Q-3-3 0-19Z" fill="#fff"/></svg>'; jeu.append(eclat);
    anim(eclat, [{ transform: "scale(0) rotate(-60deg)" }, { transform: "scale(1.15) rotate(10deg)", offset: 0.4 }, { transform: "scale(0) rotate(70deg)" }], 460, "ease-in-out", true).then(() => eclat.remove());
    jouer("etui-eclat", [1.1, 1.05, 1, 0.95, 0.9][rang], 1); if (beau && ourson) { try { ourson.sauteOr().then(suivi(() => tete("fier"))); } catch (err) { tete("fier"); } } else tete("fier");
    phase = "fin";
    // Équiper : le compagnon la garde. Retour : il remet celle d'avant, et l'élève revient où il était (ou l'étui suivant tombe).
    bas(`<div class="es-duo"><button class="es-bouton es-equiper" type="button" aria-label="Équiper ${Montures.parN(n).nom}">Équiper</button><button class="es-bouton es-nuit" type="button">${file.length ? "Étui suivant" : "Retour"}</button></div>`);
    const [equiper, retour] = basEl.querySelectorAll("button"), suite = () => (file.length ? nouveau() : fermer());
    retour.onclick = suite;
    equiper.onclick = async () => {
      equiper.onclick = retour.onclick = null; Montures.porter(n); equiper.textContent = "Équipée"; equiper.setAttribute("aria-label", "Équipée"); equiper.classList.add("fait");
      jouer("pose", 1.15, 0.9); tete("ravi"); anim(perso, [{ translate: "0 0" }, { translate: "0 -22px" }, { translate: "0 0" }], 300);
      await Promise.race([pause(650), new Promise(ok => jeu.addEventListener("pointerdown", suivi(ok), { once: true }))]); suite();
    };
    equiper.focus({ preventScroll: true }); etui.disabled = true; etui.setAttribute("aria-label", "Étui ouvert");      // plus rien à y faire
  }

  // ------------------------------------------------ ouvrir, fermer
  function ouvrirScene(ids, o) {
    if (R || !ids.length) return Promise.resolve();
    retourFocus = document.activeElement;
    let auClavier = false;
    try { auClavier = retourFocus !== document.body && retourFocus.matches(":focus-visible"); } catch (e) {}
    chargerSons();
    tour++; file = ids.slice(); monterScene();
    R.classList.toggle("au-clavier", auClavier);
    R.classList.add("neuf"); setTimeout(suivi(() => R.classList.remove("neuf")), 600);
    if (!calme() && R.animate) {
      // l'étui touché ; s'il tombe tout seul (fin de série, jour de l'épreuve), le haut du milieu, d'où il arrive
      const de = o && o.depuis && o.depuis.isConnected ? (o.depuis.querySelector(".icone-etui") || o.depuis).getBoundingClientRect() : null, l = innerWidth, h = innerHeight;
      dou = de ? { x: de.left + de.width / 2, y: de.top + de.height / 2, l, h } : null;
      entrer(dou || { x: l / 2, y: h * 0.3, l, h });
    }
    nouveau();
    return new Promise(ok => { fin = ok; });
  }
  function fermer() {
    if (!R) return;
    silence(); cancelAnimationFrame(boucle); grains = []; ondeFin = entree = null;
    const barre = document.querySelector('meta[name="theme-color"]'); if (barre && barreAvant !== null) barre.content = barreAvant; barreAvant = null;
    try { if (ourson && ourson.arreter) ourson.arreter(); } catch (e) {}
    const r = R, f = fin; tour++; R = null; fin = null; file = [];
    document.removeEventListener("keydown", clavier, true);
    document.documentElement.classList.remove("ecran-monture-ouvert");
    // elle se referme sur l'étui d'où elle est sortie : on voit sa coche (téléphone tourné entre-temps, ou étui tombé tout seul : elle s'efface)
    if (!calme() && r.animate) {
      const retour = dou && dou.l === innerWidth && dou.h === innerHeight; r.style.pointerEvents = "none";
      r.animate(retour ? rond(dou).reverse() : [{ opacity: 1 }, { opacity: 0 }], { duration: retour ? 260 : 180, easing: retour ? "cubic-bezier(.5,0,.75,.4)" : "ease-out", fill: "forwards" }); setTimeout(() => r.remove(), retour ? 260 : 180);
    } else r.remove();
    dou = null;
    if (retourFocus && retourFocus.isConnected && retourFocus.focus) retourFocus.focus({ preventScroll: true });
    if (f) f();
  }

  window.EtuiScene = { ouvrir: ouvrirScene, fermer, ouverte: () => !!R, preparer: chargerSons,
    etat: () => ({ phase, rang, coups, vies, occupe: occupe || enTrain, tirage: T, file: file.slice() }) };      // pour les tests
})();
