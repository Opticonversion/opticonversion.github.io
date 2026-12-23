// =====================================================================
// L'écran « Nouvelle monture » (montures.js) : 7 animations validées par David le 11 déc. 2026
// (maquette : notes/maquettes/montures/animations.html), chacune avec son fond de couleur et son son (sons.js).
//   normale (n°1 à 27) : floue, nette avec éclats, le compagnon l'essaie et saute de joie (le saut part juste à la fin du son)
//   perles (n°28), prisme (n°29), or (n°30), etoiles (n°31), epreuves (n°32), miroir (n°33, la secrète)
//   EcranMonture.montrer() : montre les montures gagnées pas encore vues (Montures.aMontrer), un écran chacune, l'une
//   après l'autre, la moins belle d'abord et la plus belle en dernier (décision de David, 11 déc. 2026). Rend une promesse,
//   tenue quand le dernier écran est fermé (rien à montrer : tout de suite).
// Animations coupées (prefers-reduced-motion) : l'écran arrive d'un coup, le compagnon porte déjà la monture.
// Dépend de montures.js et des moteurs des personnages (diosl-anime.js, linouche-anime.js, compagnons-anime.js).
// =====================================================================
(function () {
  if (typeof Montures === "undefined") return;
  const NS = "http://www.w3.org/2000/svg";
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let jeton = 0;                                           // pour tout arrêter quand l'écran se ferme
  const pause = ms => new Promise((ok, non) => { const j = jeton; setTimeout(() => (j === jeton ? ok() : non("stop")), ms); });
  const sortie = t => 1 - Math.pow(1 - t, 3);
  const rebond = t => { const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  function tween(ms, f, e) {
    const j = jeton; e = e || sortie;
    return new Promise((ok, non) => {
      const t0 = performance.now();
      const pas = now => { if (j !== jeton) return non("stop"); const t = Math.min(1, (now - t0) / ms); f(e(t), t); t < 1 ? requestAnimationFrame(pas) : ok(); };
      requestAnimationFrame(pas);
    });
  }
  const entre = (a, b, t) => a + (b - a) * t;
  // attend un geste du compagnon (qui ne connaît pas le jeton), puis s'arrête si l'écran a été fermé entre-temps
  const garde = async p => { const j = jeton; await p; if (j !== jeton) throw "stop"; };
  const el = (nom, attrs, parent) => { const e = document.createElementNS(NS, nom); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const ETINC = "M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z";
  const ETOILE5 = (() => { let d = ""; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = Math.PI * i / 5 - Math.PI / 2; d += (i ? "L" : "M") + (r * Math.cos(a)).toFixed(3) + " " + (r * Math.sin(a)).toFixed(3); } return d + "Z"; })();
  const jouer = nom => { if (window.Sons && Sons.monture) Sons.monture(nom); };
  const couperSon = () => { if (window.Sons && Sons.couper) Sons.couper(); };

  // Un fond de couleur unie par animation (Trois étoiles garde la feuille de l'Atelier)
  const FONDS = { normale: "#24407a", perles: "#5b2a4a", prisme: "#2d2468", or: "#5a1a2e", etoiles: "#13171f", epreuves: "#17484a", miroir: "#2a1650" };
  const qui = () => (typeof compagnon === "function" ? compagnon() : null);
  function creerPantin(hote) {
    const q = qui(), o = { monture: false };
    if (Montures.estDioSL(q)) return window.DioSL ? DioSL.creer(hote, o) : null;
    if (q === "renarde") return window.Linouche ? Linouche.creer(hote, o) : null;
    if (window.Compagnons && Compagnons.existe(q)) return Compagnons.creer(q, hote, o);
    return window.DioSL ? DioSL.creer(hote, o) : null;
  }

  // ---------------- La scène ----------------
  let S = null, k = 1, fin = null;
  function echelle() { return Math.min(innerWidth / 375, innerHeight / 640, 1.3); }
  function preparer(m, anim) {
    const ecran = document.createElement("div");
    ecran.className = "ecran-monture";
    ecran.setAttribute("role", "dialog");
    ecran.setAttribute("aria-modal", "true");
    ecran.setAttribute("aria-labelledby", "titre-monture");
    ecran.style.background = FONDS[anim];
    ecran.innerHTML =
      '<div class="em-scene"><svg class="em-fx" viewBox="0 0 375 640" aria-hidden="true"></svg>' +
      '<div class="em-haut"><p class="em-petit"></p><h1 id="titre-monture" class="em-titre' +
        (m.n === 30 || m.n === 33 || !Montures.rangDe ? "" : " rang-" + Montures.rangDe(m.n).id) + '"></h1><p class="em-nom"></p></div>' +
      '<div class="em-perso" aria-hidden="true"></div><div class="em-flotte" aria-hidden="true">' + Montures.seule(m.n) + '</div>' +
      '<svg class="em-fx2" viewBox="0 0 375 640" aria-hidden="true"></svg>' +
      '<div class="em-bas"><p class="em-phrase" aria-live="polite"></p>' +
        '<button type="button" class="bouton em-porter">La porter</button>' +
        '<a class="bouton secondaire em-vitrine" href="compte.html#montures">Voir ma vitrine</a></div></div>' +
      '<button type="button" class="em-fermer" aria-label="Fermer"><span aria-hidden="true">×</span></button>';
    document.body.appendChild(ecran);
    document.documentElement.classList.add("ecran-monture-ouvert");
    const q = s => ecran.querySelector(s);
    S = { ecran, scene: q(".em-scene"), fx: q(".em-fx"), fx2: q(".em-fx2"), petit: q(".em-petit"), h1: q(".em-titre"), nom: q(".em-nom"),
      perso: q(".em-perso"), flotte: q(".em-flotte"), bas: q(".em-bas"), phrase: q(".em-phrase"), m };
    S.svgM = S.flotte.querySelector("svg");
    k = echelle();
    S.scene.style.transform = "translate(-50%, -50%) scale(" + k + ")";
    S.d = creerPantin(S.perso);
    S.lun = S.d ? S.d.svg.querySelector('[data-p="lunettes"]') : null;
    if (S.lun) S.lun.innerHTML = "";                        // il attend sa nouvelle monture, sans lunettes
    return S;
  }
  const montrer = (e, ms, o) => tween(ms || 500, t => { e.style.opacity = entre(0, o == null ? 1 : o, t); });
  const cacher = (e, ms) => { const o0 = +getComputedStyle(e).opacity; return tween(ms || 400, t => { e.style.opacity = entre(o0, 0, t); }); };
  // un point de la monture (repère de DioSL) → point de la scène (375 × 640)
  function surScene(svg, x, y) {
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const a = p.matrixTransform(svg.getScreenCTM()), r = S.scene.getBoundingClientRect();
    return [(a.x - r.left) / k, (a.y - r.top) / k];
  }
  // des éclats qui surgissent puis s'éteignent
  async function eclats(points, couleurs, ms, calque) {
    const g = el("g", {}, calque || S.fx2);
    const ps = points.map(([x, y], i) => el("path", { d: ETINC, fill: couleurs[i % couleurs.length], transform: "translate(" + x + " " + y + ") scale(0)" }, g));
    // souvent lancés sans être attendus : écran fermé entre-temps, ils s'arrêtent sans erreur
    await tween(ms || 900, (t, lin) => ps.forEach((p, i) => { const u = Math.max(0, Math.min(1, lin * 1.6 - i * 0.08)); const s = Math.sin(u * Math.PI) * (points[i][2] || 1); p.setAttribute("transform", "translate(" + points[i][0] + " " + points[i][1] + ") rotate(" + (u * 90) + ") scale(" + s.toFixed(3) + ")"); }), t => t).catch(() => {});
    g.remove();
  }
  // la mise au point : flou → net
  async function miseAuPoint(e, ms) {
    e.style.opacity = 0;
    await tween(ms || 1100, t => { e.style.opacity = Math.min(1, t * 1.6); e.style.filter = "blur(" + (14 * (1 - t)).toFixed(2) + "px)"; e.style.transform = "scale(" + entre(0.72, 1, t).toFixed(3) + ")"; });
    e.style.filter = "";
  }
  const porterMaintenant = () => { if (S.lun) S.lun.innerHTML = Montures.svg(S.m.n, qui()); };
  // la monture qui vole se pose sur les yeux du compagnon, puis il la porte
  async function poserSurLeNez(ms) {
    const dr = S.perso.getBoundingClientRect(), sr = S.scene.getBoundingClientRect(), s = dr.width / k / 260, dy = Montures.decalage(qui());
    const cible = { x: (dr.left - sr.left) / k + (38 - 20) * s, y: (dr.top - sr.top) / k + (52 + dy - 20) * s, w: 224 * s };
    const fr = S.flotte.getBoundingClientRect();
    const de = { x: (fr.left - sr.left) / k, y: (fr.top - sr.top) / k, w: fr.width / k };
    S.flotte.style.transform = ""; S.flotte.style.transformOrigin = "0 0";
    await tween(ms || 650, t => {
      S.flotte.style.left = entre(de.x, cible.x, t) + "px"; S.flotte.style.top = entre(de.y, cible.y, t) - Math.sin(t * Math.PI) * 40 + "px";
      S.flotte.style.width = entre(de.w, cible.w, t) + "px";
    }, t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
    porterMaintenant();
    S.flotte.style.opacity = 0;
  }
  // Ravi de sa nouvelle monture (David, 11 déc. 2026) : plus de tic, un saut de joie (le même qu'à 100 % en fin de série :
  // bras en l'air, verres qui s'allument), puis il retombe, l'air fier (choix de David), jusqu'à la fermeture de l'écran
  // « Yay ! » pour toutes les montures (David, 11 déc. 2026), au même instant que la fête du rang et le saut (sons.js)
  async function joie() {
    if (window.Sons && Sons.yay) Sons.yay();
    if (!S.d) return;
    feter(S.m);
    await garde(S.d.sauteOr());
    await garde(S.d.expression("fier", 300));
  }

  // ================================================================= la fête du rang, pendant le saut de joie
  // (David, 11 déc. 2026) Commune : rien ; Rare : quelques confettis ; Épique : 2 à 3 fois plus ; Légendaire : des étoiles
  // dorées qui jaillissent puis scintillent en retombant ; Mythique : plus d'étoiles, plus grandes ; Miroir (la secrète) :
  // éclair, reflets qui balaient l'écran, ondes, éclats de miroir, étoiles et confettis ensemble. Un canevas sous le titre et
  // les boutons (style.css : .em-fete), effacé seul en 2 à 3 s ; rien si les animations sont coupées. Couleurs unies.
  const FETE = {
    rare: { confettis: 26, etoiles: 0, duree: 2200, couleurs: ["#5ea6ff", "#a9cfff", "#d9b26f"] },
    epique: { confettis: 72, etoiles: 0, duree: 2800, couleurs: ["#b98cf5", "#d6bcff", "#d9b26f", "#ecd3a0"] },
    legendaire: { confettis: 0, etoiles: 38, taille: [4, 8], duree: 2600, couleurs: ["#f2c14e", "#f7d57a", "#d9b26f", "#fff1c4"] },
    mythique: { confettis: 0, etoiles: 84, taille: [6, 13], duree: 3000, couleurs: ["#ff6b70", "#ffa3a6", "#f2c14e", "#fff1c4"] },
    secrete: { confettis: 120, etoiles: 60, eclats: 40, taille: [5, 11], duree: 3000, miroir: true,
      couleurs: ["#f6bfd6", "#c24a9a", "#6a46c9", "#2f4fc9", "#ec7a45", "#f2be45", "#ffffff"] }
  };
  const hasard = (a, b) => a + Math.random() * (b - a);
  const choisir = l => l[Math.floor(Math.random() * l.length)];
  function feter(m) {
    if (calme() || !S || !m || !Montures.rangDe) return;
    const f = FETE[Montures.rangDe(m.n).id];
    if (!f) return;                                              // commune : rien de plus
    const W = 375, H = 640, ox = 187, oy = 250;                  // le personnage (em-perso : 72, 150, 231 de large)
    const c = document.createElement("canvas");
    c.className = "em-fete";
    c.setAttribute("aria-hidden", "true");
    S.scene.insertBefore(c, S.bas);
    const ctx = c.getContext("2d");
    if (!ctx) { c.remove(); return; }
    const taille = () => { const r = Math.min(2, window.devicePixelRatio || 1) * k; c.width = Math.round(W * r); c.height = Math.round(H * r); ctx.setTransform(r, 0, 0, r, 0, 0); };
    taille();
    const parts = [];
    // confettis : tirés vers le haut de derrière le personnage, puis ils retombent en virevoltant
    const confettis = (n, retard) => { for (let i = 0; i < n; i++) parts.push({ t: "c", nait: retard || 0, x: ox + hasard(-70, 70), y: oy + hasard(-10, 40),
      vx: hasard(-260, 260), vy: hasard(-720, -380), g: 900, frein: 1.6, l: hasard(7, 12), h: hasard(4, 6), a: hasard(0, 6.3), va: hasard(-9, 9),
      flip: hasard(0, 6.3), vf: hasard(6, 14), coul: choisir(f.couleurs) }); };
    // étoiles : elles jaillissent de la tête, puis retombent doucement en scintillant
    const etoiles = (n, retard, t0) => { for (let i = 0; i < n; i++) { const ang = -Math.PI / 2 + hasard(-1.35, 1.35), v = hasard(220, 520);
      parts.push({ t: "e", nait: retard || 0, x: ox + hasard(-30, 30), y: oy - 40 + hasard(-20, 20), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 330, frein: 2.2,
        r: hasard(t0[0], t0[1]), a: hasard(0, 6.3), va: hasard(-3, 3), ph: hasard(0, 6.3), coul: choisir(f.couleurs) }); } };
    if (f.confettis) { confettis(Math.round(f.confettis * 0.6), 0); confettis(f.confettis - Math.round(f.confettis * 0.6), 350); }
    if (f.etoiles) { etoiles(Math.round(f.etoiles * 0.6), 0, f.taille); etoiles(f.etoiles - Math.round(f.etoiles * 0.6), 420, f.taille); }
    if (f.eclats) for (let i = 0; i < f.eclats; i++) { const ang = hasard(0, 6.3), v = hasard(260, 620), r = hasard(6, 14);
      parts.push({ t: "m", nait: hasard(0, 160), x: ox, y: oy - 20, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 420, frein: 1.4, a: hasard(0, 6.3), va: hasard(-12, 12),
        p: [[0, -r], [r * hasard(0.5, 1), r * hasard(0.2, 0.8)], [-r * hasard(0.5, 1), r * hasard(0.3, 0.9)]], coul: choisir(f.couleurs) }); }
    const etoile = (r, rr) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = Math.PI * i / 5 - Math.PI / 2; i ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
    const debut = performance.now();
    let avant = debut;
    function image(maint) {
      if (!c.isConnected || !S) return;
      const dt = Math.min(0.05, (maint - avant) / 1000), ecoule = maint - debut;
      avant = maint;
      if (ecoule > f.duree) { c.remove(); return; }
      const fondu = Math.min(1, (f.duree - ecoule) / 600);            // tout s'efface pendant la dernière demi-seconde
      ctx.clearRect(0, 0, W, H);
      if (f.miroir) {
        // un éclair blanc très court, puis trois reflets qui balaient l'écran en biais, et deux ondes qui partent du personnage
        if (ecoule < 260) { ctx.globalAlpha = 0.32 * (1 - ecoule / 260); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H); }
        [0, 450, 900].forEach((d, i) => { const u = (ecoule - d) / 900; if (u < 0 || u > 1) return;
          const x = -200 + u * (W + 400); ctx.save(); ctx.globalAlpha = 0.22 * Math.sin(u * Math.PI) * fondu; ctx.fillStyle = i === 1 ? "#f6bfd6" : "#ffffff";
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x - 130, H); ctx.lineTo(x - 200, H); ctx.closePath(); ctx.fill(); ctx.restore(); });
        [0, 300].forEach((d, i) => { const u = (ecoule - d) / 1100; if (u < 0 || u > 1) return;
          ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); ctx.strokeStyle = i ? "#f2be45" : "#f6bfd6"; ctx.lineWidth = 4 * (1 - u) + 1;
          ctx.beginPath(); ctx.arc(ox, oy - 20, 20 + u * 320, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
      }
      for (const p of parts) {
        const age = ecoule - p.nait;
        if (age < 0) continue;
        p.vx -= p.vx * p.frein * dt; p.vy += p.g * dt - p.vy * p.frein * 0.35 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (p.y > H + 30) continue;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.coul;
        if (p.t === "c") {                                           // un rectangle de papier qui tourne sur lui-même
          p.flip += p.vf * dt; p.x += Math.sin(p.flip) * 14 * dt;
          ctx.globalAlpha = fondu; ctx.scale(1, Math.cos(p.flip)); ctx.fillRect(-p.l / 2, -p.h / 2, p.l, p.h);
        } else if (p.t === "e") {                                    // une étoile qui scintille
          ctx.globalAlpha = fondu * (0.55 + 0.45 * Math.sin(age / 70 + p.ph)); etoile(p.r * (0.85 + 0.15 * Math.sin(age / 90 + p.ph)));
        } else {                                                     // un éclat de miroir, avec son arête claire
          ctx.globalAlpha = fondu; ctx.beginPath(); ctx.moveTo(...p.p[0]); ctx.lineTo(...p.p[1]); ctx.lineTo(...p.p[2]); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = fondu * 0.9; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...p.p[0]); ctx.lineTo(...p.p[1]); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(image);
    }
    requestAnimationFrame(image);
  }
  // des gestes lancés ensemble, attendus plus loin (écran fermé avant : pas d'erreur « stop » dans la console)
  const ensemble = l => { const p = Promise.all(l); p.catch(() => {}); return p; };
  // le compagnon apparaît (sans lunettes) ; chaque animation l'appelle en même temps que ses titres
  const arrivee = () => {
    if (!S.d || +getComputedStyle(S.perso).opacity >= 0.5) return Promise.resolve();
    S.d.expression("attendri", 10);
    return montrer(S.perso, 400);
  };
  // la fin commune : il l'essaie, saute de joie, les boutons arrivent. Le saut et la fête du rang partent juste à la fin
  // du son de l'écran (David, 11 déc. 2026) : la pose est courte, et chaque animation fait arriver le compagnon et les
  // titres pendant sa propre fin ; attente = petite pause réglée pour tomber sur la fin du son de cette animation
  async function finir(expr, attente) {
    await arrivee();
    if (attente) await pause(attente);
    await poserSurLeNez(500);
    if (S.d) {
      S.d.expression(expr || "ravi", 200);
      await pause(120);
      await joie();
    }
    await montrer(S.bas, 500);
  }
  function titres(h1, nom) { S.h1.textContent = h1; S.nom.textContent = nom; return Promise.all([montrer(S.h1, 450), montrer(S.nom, 450)]); }
  // montre un morceau de la monture en gardant sa transparence d'origine (verres teintés, reflets)
  const voir = (e, t) => { e.style.opacity = t * parseFloat(e.getAttribute("opacity") || 1); };
  const dansLaMonture = filtre => [...S.svgM.querySelectorAll("*")].filter(filtre);
  const TITRES = { or: "La monture en or" };
  // Les paliers (n°34 à 42) : gagnés par le travail, pas par la flamme ; ni « rare » ni flamme dans le texte
  const estPalier = m => m.famille === "palier";
  const PHRASE_PALIER = { themes: p => p + " thèmes réussis à 80 % ou plus.", atelier: p => p + " niveaux de l'Atelier réussis.", definitions: p => p + " définitions sues." };
  // Le titre dit le rang (« Une monture épique »), écrit à sa couleur ; L'Or et Miroir gardent le leur
  const titreDe = m => {
    if (m.n === 30) return TITRES.or;
    const r = Montures.rangDe ? Montures.rangDe(m.n) : null;
    return !r || r.id === "commune" ? "Nouvelle monture" : "Une monture " + r.nom.toLowerCase();
  };
  const PETITS = {
    normale: m => estPalier(m) ? (PHRASE_PALIER[m.activite] || (() => ""))(m.palier) : (m.n >= 25 ? (m.quand || "").replace(/^flamme de (\d+) jours$/, "$1 jours de flamme.") : "Les 3 missions du jour sont faites."),
    perles: () => "50 jours de flamme.", prisme: () => "100 jours de flamme.", or: () => "Le jour de l'examen.",
    etoiles: () => "Tous les tracés de l'Atelier, en 3 étoiles.", epreuves: () => "Tous les thèmes du QCM réussis.", miroir: () => ""
  };

  // ================================================================= 1. la normale
  async function normale(m) {
    S.petit.textContent = PETITS.normale(m);
    await montrer(S.petit, 500);
    await pause(300);
    const mp = miseAuPoint(S.flotte, 900);                 // le son est court : tout va un peu plus vite
    jouer("normale");
    await pause(550);
    const c = [187, 300];
    eclats([[c[0] - 130, c[1] - 50, 1], [c[0] + 125, c[1] - 70, 0.8], [c[0] + 110, c[1] + 55, 1], [c[0] - 100, c[1] + 60, 0.6], [c[0] - 5, c[1] - 95, 0.55]], ["#d9b26f", "#ecd3a0"]);
    const suite = ensemble([cacher(S.petit, 300), titres(titreDe(m), m.nom), arrivee()]);   // pendant que la monture devient nette
    await mp;
    await suite;
    await finir();
  }

  // ================================================================= 2. Perles (50 jours)
  async function perles(m) {
    const perlesM = dansLaMonture(e => /fffaf5|#ffffff/.test(e.getAttribute("stroke") + e.getAttribute("fill")) && e.tagName !== "path");
    perlesM.forEach(e => { e.style.opacity = 0; });
    const autres = dansLaMonture(e => e.tagName === "path" && /fffaf5|f6c9d4/.test(e.getAttribute("fill"))); autres.forEach(e => { e.style.opacity = 0; });
    S.petit.textContent = PETITS.perles();
    await montrer(S.petit, 500);
    await miseAuPoint(S.flotte, 900);
    const places = [];
    const tour = [[99, 92], [113, 92], [127, 92], [140, 97], [145, 110], [145, 124], [140, 137], [127, 142], [113, 142], [99, 142], [86, 137], [81, 124], [81, 110], [86, 97]];
    tour.forEach(([x, y]) => { places.push(surScene(S.svgM, x, y)); places.push(surScene(S.svgM, 300 - x, y)); });
    const g = el("g", {}, S.fx2);
    jouer("perles");
    const tombe = places.map(([x, y], i) => ({ x, y, d: i * 55, c: el("circle", { r: 6, fill: "#fffaf5", cy: -20, cx: x }, g), h: el("circle", { r: 2, fill: "#ffffff", cy: -20, cx: x - 2 }, g) }));
    await tween(places.length * 55 + 700, (t, lin) => {
      const ms = lin * (places.length * 55 + 700);
      tombe.forEach(p => { const u = Math.max(0, Math.min(1, (ms - p.d) / 650)); const y = entre(-20, p.y, rebond(u)); p.c.setAttribute("cy", y); p.h.setAttribute("cy", y - 2); });
    }, t => t);
    g.remove();
    perlesM.forEach(e => voir(e, 1));
    const vague = el("g", {}, S.fx2);
    const lueurs = places.map(([x, y]) => el("circle", { cx: x, cy: y, r: 0, fill: "#ffffff", opacity: 0.9 }, vague));
    const suite = ensemble([cacher(S.petit, 300), titres(titreDe(m), m.nom), arrivee()]);   // pendant la vague de lumière
    await tween(850, (t, lin) => lueurs.forEach((l, i) => { const u = lin * 1.8 - (i / lueurs.length); l.setAttribute("r", Math.max(0, Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 5).toFixed(2)); }), t => t);
    vague.remove(); autres.forEach(e => voir(e, 1));
    await suite;
    await finir();
  }

  // ================================================================= 3. Prisme (100 jours)
  async function prisme(m) {
    const COUL = ["#f2a6c4", "#f4d27a", "#a6e3c8", "#9cc3ea"];
    const cercles = COUL.map(c => dansLaMonture(e => e.getAttribute("stroke") === c));
    const reste = dansLaMonture(e => !COUL.includes(e.getAttribute("stroke")) && e.tagName !== "g" && e.tagName !== "svg");
    cercles.flat().forEach(e => { e.style.opacity = 0; }); reste.forEach(e => { e.style.opacity = 0; });
    S.flotte.style.opacity = 1;
    S.petit.textContent = PETITS.prisme();
    await montrer(S.petit, 500);
    const g = el("g", {}, S.fx);
    const prismeF = el("path", { d: "M70 150 L104 210 L36 210 Z", fill: "#cfe6ff", opacity: 0 }, g);
    el("path", { d: "M70 150 L104 210 L70 210 Z", fill: "#ffffff", opacity: 0.25 }, g);
    jouer("prisme");
    await tween(400, t => prismeF.setAttribute("opacity", (0.35 * t).toFixed(2)));
    const blanc = el("path", { d: "M-10 160 L62 188", stroke: "#ffffff", "stroke-width": 5, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "0 100" }, g);
    await tween(500, t => blanc.setAttribute("stroke-dasharray", (100 * t) + " 100"));
    const [mx, my] = surScene(S.svgM, 113, 117), [mx2] = surScene(S.svgM, 187, 117);
    const RAYONS = [33, 30, 27, 24.2];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = surScene(S.svgM, 113 - RAYONS[i] * 0.72, 117 - RAYONS[i] * 0.69);
      const r = el("path", { d: "M84 " + (190 + i * 4) + " L" + bx.toFixed(1) + " " + by.toFixed(1), stroke: COUL[i], "stroke-width": 4, fill: "none", "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "0 100", opacity: 0.9 }, g);
      await tween(380, t => r.setAttribute("stroke-dasharray", (100 * t) + " 100"));
      await tween(260, t => cercles[i].forEach(e => voir(e, t)));
    }
    await tween(500, t => reste.forEach(e => voir(e, t)));
    eclats([[mx - 70, my - 40, 1], [mx2 + 70, my - 40, 1], [187, my + 70, 0.7], [mx - 40, my + 60, 0.5]], ["#f3f8ff", "#f2a6c4", "#9cc3ea"]);
    await Promise.all([tween(600, t => g.setAttribute("opacity", 1 - t)), cacher(S.petit, 300), titres(titreDe(m), m.nom), arrivee()]);
    g.remove();
    await finir("emerveille", 300);
  }

  // ================================================================= 4. L'Or (jour de l'examen)
  async function or(m) {
    S.petit.textContent = PETITS.or();
    await Promise.all([tween(800, t => { S.ecran.style.background = "rgb(" + [[90, 72], [26, 18], [46, 36]].map(([a, b]) => Math.round(entre(a, b, t))).join(",") + ")"; }), montrer(S.petit, 600)]);
    const traits = dansLaMonture(e => /b08130|e6bf5c/.test(e.getAttribute("stroke") || ""));
    const pleins = dansLaMonture(e => /b08130|e6bf5c/.test(e.getAttribute("fill") || ""));
    const gravure = dansLaMonture(e => e.getAttribute("stroke") === "#fff1bf");
    const pierres = dansLaMonture(e => /eef7ff|bfdcf5|d6eafc/.test(e.getAttribute("fill") || ""));
    const autres = dansLaMonture(e => e.tagName === "path" && /f4d27a|fff1bf/.test(e.getAttribute("fill") || ""));
    traits.forEach(e => { e.setAttribute("pathLength", 100); e.setAttribute("stroke-dasharray", "0 100"); });
    [...pleins, ...gravure, ...pierres, ...autres].forEach(e => { e.style.opacity = 0; });
    S.flotte.style.opacity = 1;
    const pluie = el("g", {}, S.fx);
    const grains = Array.from({ length: 70 }, () => ({ x: Math.random() * 375, v: 0.5 + Math.random(), d: Math.random(), r: 1 + Math.random() * 2.2, e: null }));
    grains.forEach(gr => { gr.e = el("circle", { r: gr.r, fill: Math.random() < 0.6 ? "#d9b26f" : "#fff1bf", cx: gr.x }, pluie); });
    const pleut = tween(4200, (t, lin) => grains.forEach(gr => { gr.e.setAttribute("cy", ((lin * 900 * gr.v + gr.d * 640) % 700) - 30); gr.e.setAttribute("opacity", Math.min(1, 4 * Math.min(lin, 1 - lin)).toFixed(2)); }), t => t);
    pleut.catch(() => {});                                 // écran fermé pendant la pluie : pas d'erreur
    jouer("or");
    await tween(1300, t => traits.forEach(e => e.setAttribute("stroke-dasharray", (100 * t).toFixed(1) + " 100")), t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
    traits.forEach(e => { e.removeAttribute("stroke-dasharray"); e.removeAttribute("pathLength"); });
    await tween(300, t => pleins.forEach(e => voir(e, t)));
    const suite = ensemble([cacher(S.petit, 300), titres(TITRES.or, "Bonne chance pour ton examen"), arrivee()]);   // pendant la gravure
    await tween(400, t => gravure.forEach(e => voir(e, t)));
    for (const p of [pierres.slice(0, 3), pierres.slice(3)]) await tween(200, t => p.forEach(e => voir(e, t)));
    pierres.forEach(e => voir(e, 1));
    const [gx, gy] = surScene(S.svgM, 84, 98), [dx] = surScene(S.svgM, 216, 98), [px, py] = surScene(S.svgM, 150, 101);
    eclats([[gx, gy, 1.3], [dx, gy, 1.3], [px, py, 1]], ["#ffffff"], 700);
    autres.forEach(e => voir(e, 1));
    await suite;
    pleut.then(() => pluie.remove(), () => {});            // la pluie d'or s'éteint seule pendant le saut
    await finir("fier", 250);
  }

  // ================================================================= 5. Trois étoiles
  async function etoiles(m) {
    const grille = el("g", { opacity: 0 }, S.fx);
    el("rect", { x: -400, y: -400, width: 1175, height: 1440, fill: "#f6f1e6" }, grille);
    for (let x = 7.5 - 400; x < 775; x += 25) el("path", { d: "M" + x + " -400 V1040", stroke: "#d8d0bf", "stroke-width": 1 }, grille);
    for (let y = -400; y < 1040; y += 25) el("path", { d: "M-400 " + y + " H775", stroke: "#d8d0bf", "stroke-width": 1 }, grille);
    S.petit.textContent = PETITS.etoiles();
    await Promise.all([tween(700, t => { grille.setAttribute("opacity", t); if (t > 0.5) S.ecran.style.background = "#f6f1e6"; }), montrer(S.petit, 600)]);
    S.ecran.classList.add("feuille"); S.flotte.style.filter = "drop-shadow(0 2px 0 #b9ad94) drop-shadow(0 0 1px #8d8370)";
    const bleus = dansLaMonture(e => e.getAttribute("stroke") === "#5b8fd0");
    const fleches = dansLaMonture(e => e.getAttribute("fill") === "#5b8fd0");
    const etoilesM = dansLaMonture(e => e.getAttribute("fill") === "#f4c64a");
    const reste = dansLaMonture(e => !bleus.includes(e) && !fleches.includes(e) && !etoilesM.includes(e) && e.tagName !== "g");
    [...reste, ...fleches, ...etoilesM].forEach(e => { e.style.opacity = 0; });
    bleus.forEach(e => { e.setAttribute("pathLength", 100); e.setAttribute("stroke-dasharray", "0 100"); });
    S.flotte.style.opacity = 1;
    const [cx, cy] = surScene(S.svgM, 150, 117);
    const rayons = el("g", {}, S.fx);
    const R = [[0, 180], [0, 300], [0, 420]].map(([x, y]) => el("path", { d: "M" + x + " " + y + " L" + cx + " " + cy + " L375 " + (2 * cy - y), stroke: "#5b8fd0", "stroke-width": 2.2, fill: "none", pathLength: 100, "stroke-dasharray": "0 100" }, rayons));
    for (const r of R) await tween(420, t => r.setAttribute("stroke-dasharray", (100 * t) + " 100"));
    await tween(1000, t => bleus.forEach(e => e.setAttribute("stroke-dasharray", (100 * t).toFixed(1) + " 100")), t => t);
    bleus.forEach(e => { e.removeAttribute("stroke-dasharray"); e.removeAttribute("pathLength"); });
    await tween(500, t => { reste.forEach(e => voir(e, t)); fleches.forEach(e => voir(e, t)); rayons.setAttribute("opacity", 1 - t); });
    rayons.remove();
    const places = [[84, 95], [150, 104], [216, 95]].map(([x, y]) => surScene(S.svgM, x, y));
    jouer("etoiles");
    const ordre = [etoilesM.filter((e, i) => i === 0), etoilesM.filter((e, i) => i === 2), etoilesM.filter((e, i) => i === 1)];
    for (let i = 0; i < 3; i++) {
      const [x, y] = places[i];
      const grande = el("path", { d: ETOILE5, fill: "#f4c64a" }, S.fx2);
      await tween(520, t => grande.setAttribute("transform", "translate(" + x + " " + entre(-40, y, rebond(t)) + ") rotate(" + (1 - t) * 180 + ") scale(" + entre(34, 9, t) + ")"));
      grande.remove();
      ordre[i].forEach(e => voir(e, 1));
      eclats([[x - 18, y - 14, 0.5], [x + 18, y - 12, 0.45], [x, y + 18, 0.4]], ["#f4c64a"], 420);
      await pause(160);
    }
    etoilesM.forEach(e => voir(e, 1));
    await Promise.all([cacher(S.petit, 300), titres(titreDe(m), m.nom)]);
    await pause(880);
    S.ecran.classList.remove("feuille"); S.flotte.style.filter = "";
    await Promise.all([tween(600, t => { grille.setAttribute("opacity", 1 - t); if (t > 0.5) S.ecran.style.background = FONDS.etoiles; }), arrivee()]);
    await finir("fier");
  }

  // ================================================================= 6. Cinq épreuves
  async function epreuves(m) {
    const E = [["U5", "#d9b26f"], ["U3", "#f09678"], ["U42", "#7aaae6"], ["U43", "#8fc098"], ["U41", "#b2a0e8"]];
    const segs = E.map(([, c]) => dansLaMonture(e => e.getAttribute("stroke") === c && e.tagName === "circle"));
    const medaille = dansLaMonture(e => /b2a0e8|f4c64a|d9a520/.test(e.getAttribute("fill") || ""));
    const reste = dansLaMonture(e => !segs.flat().includes(e) && !medaille.includes(e) && e.tagName !== "g");
    [...segs.flat(), ...medaille, ...reste].forEach(e => { e.style.opacity = 0; });
    S.flotte.style.opacity = 1;
    S.petit.textContent = PETITS.epreuves();
    await montrer(S.petit, 500);
    const [cx, cy] = surScene(S.svgM, 150, 117);
    const g = el("g", {}, S.fx2);
    const departs = [[-30, -30], [405, -30], [405, 670], [-30, 670], [187, 690]];
    const P = E.map(([t, c]) => { const gg = el("g", {}, g); el("circle", { r: 19, fill: c }, gg); const tx = el("text", { "text-anchor": "middle", y: 5, "font-size": 13, "font-weight": 700, fill: "#1a1408", "font-family": "Atkinson Hyperlegible Next, system-ui" }, gg); tx.textContent = t; return gg; });
    const orbite = (i, a) => [cx + 120 * Math.cos(a + i * 2 * Math.PI / 5), cy + 105 * Math.sin(a + i * 2 * Math.PI / 5)];
    jouer("epreuves");
    await tween(800, t => P.forEach((p, i) => { const [ox, oy] = orbite(i, 0); p.setAttribute("transform", "translate(" + entre(departs[i][0], ox, t) + " " + entre(departs[i][1], oy, t) + ")"); }));
    await tween(1700, t => P.forEach((p, i) => { const [ox, oy] = orbite(i, t * t * Math.PI * 3); p.setAttribute("transform", "translate(" + ox + " " + oy + ")"); }), t => t);
    for (let i = 0; i < 5; i++) {
      const a = (-90 + i * 72 + 36) * Math.PI / 180;
      const [sx, sy] = surScene(S.svgM, 113 + 29 * Math.cos(a), 117 + 29 * Math.sin(a));
      const [ox, oy] = orbite(i, 3 * Math.PI);
      await tween(300, t => P[i].setAttribute("transform", "translate(" + entre(ox, sx, t) + " " + entre(oy, sy, t) + ") scale(" + entre(1, 0.3, t) + ")"));
      P[i].remove();
      segs[i].forEach(e => voir(e, 1));
    }
    await tween(400, t => reste.forEach(e => voir(e, t)));
    const [mx, my] = surScene(S.svgM, 150, 101);
    const chute = el("g", {}, S.fx2);
    el("circle", { r: 13, fill: "#f4c64a" }, chute); el("circle", { r: 7, fill: "#d9a520" }, chute);
    const suite = ensemble([cacher(S.petit, 300), titres(titreDe(m), m.nom), arrivee()]);   // pendant la chute de la médaille
    await tween(650, t => chute.setAttribute("transform", "translate(" + mx + " " + entre(-30, my, rebond(t)) + ") scale(" + entre(2, 0.5, t) + ")"));
    chute.remove(); medaille.forEach(e => voir(e, 1));
    eclats([[mx - 30, my - 20, 0.6], [mx + 30, my - 20, 0.6], [mx, my - 38, 0.5]], ["#f4c64a", "#ecd3a0"], 500);
    await suite;
    await finir("fier", 200);
  }

  // ================================================================= 7. Miroir, la secrète
  async function miroir(m) {
    S.flotte.style.display = "none";
    const g = el("g", {}, S.fx);
    el("path", { d: "M10 300 H365", stroke: "#8d96a8", "stroke-width": 1.5 }, g);
    el("ellipse", { cx: 187, cy: 300, rx: 10, ry: 110, fill: "#cfe6ff", opacity: 0.18 }, g);
    el("ellipse", { cx: 187, cy: 300, rx: 10, ry: 110, fill: "none", stroke: "#ecd3a0", "stroke-width": 1.2, opacity: 0.6 }, g);
    [[118.5, "F"], [256.5, "F'"], [50, "2F"], [325, "2F'"]].forEach(([x, t]) => { el("circle", { cx: x, cy: 300, r: 3, fill: "#ecd3a0" }, g); const tx = el("text", { x, y: 322, "text-anchor": "middle", fill: "#ecd3a0", "font-size": 13, "font-family": "Atkinson Hyperlegible Next, system-ui" }, g); tx.textContent = t; });
    const gam = el("text", { x: 187, y: 560, "text-anchor": "middle", fill: "#ecd3a0", "font-size": 22, "font-weight": 700, "font-family": "Atkinson Hyperlegible Next, system-ui", opacity: 0 }, g); gam.textContent = "γ = −1,00";
    // l'objet (le compagnon) et son image, en dessins fixes ; l'image porte déjà la Miroir
    const vb = s => (s || "").replace(/viewBox="[^"]*"/, 'viewBox="20 20 260 315"');
    const objet = document.createElement("div"); objet.className = "em-banc"; objet.innerHTML = vb(Montures.dessinFixe(qui(), "bouche-fermee", 0));
    const image = document.createElement("div"); image.className = "em-banc"; image.innerHTML = vb(Montures.dessinFixe(qui(), "bouche-fermee", m.n));
    S.scene.insertBefore(objet, S.fx2); S.scene.insertBefore(image, S.fx2);
    const H = 84 * 315 / 260;
    Object.assign(objet.style, { left: 50 - 42 + "px", top: 300 - H + "px", opacity: 0 });
    Object.assign(image.style, { left: 325 - 42 + "px", top: 300 + "px", opacity: 0, transform: "rotate(180deg)" });
    jouer("miroir");
    await montrer(objet, 500);
    const r = el("path", { d: "M50 " + (300 - H + 25) + " L325 " + (300 + H - 25), stroke: "#d9b26f", "stroke-width": 2, pathLength: 100, "stroke-dasharray": "0 100" }, g);
    await tween(700, t => r.setAttribute("stroke-dasharray", (100 * t) + " 100"));
    await montrer(image, 600, 0.85);
    await montrer(gam, 400);
    S.h1.textContent = "???"; await montrer(S.h1, 400);
    await pause(350);
    const P0 = { x: 325 - 42, y: 300, w: 84, rot: 180 }, P1 = { x: 72, y: 150, w: 231, rot: 0 };
    const objetDisparait = cacher(objet, 600);
    await tween(1400, t => {
      image.style.left = entre(P0.x, P1.x, t) + "px"; image.style.top = entre(P0.y, P1.y, t) - Math.sin(t * Math.PI) * 60 + "px";
      image.style.width = entre(P0.w, P1.w, t) + "px"; image.style.transform = "rotate(" + entre(P0.rot, P1.rot, t) + "deg)"; image.style.opacity = entre(0.85, 1, t);
    }, t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));
    await Promise.all([objetDisparait, tween(500, t => g.setAttribute("opacity", 1 - t))]);
    porterMaintenant(); S.perso.style.opacity = 1; image.remove();   // le vrai compagnon prend la place de l'image
    const [ax, ay] = [72 + 40, 150 + 40];
    const reflet = el("path", { d: "M0 0 L26 0 L-14 90 L-40 90 Z", fill: "#ffffff", opacity: 0.55 }, S.fx2);
    const clip = el("clipPath", { id: "clip-verres-miroir" }, S.fx2);
    el("rect", { x: 72 + 231 * (60 / 260), y: 150 + 231 * (68 / 260), width: 231 * (180 / 260), height: 231 * (85 / 260), rx: 30 }, clip);
    reflet.setAttribute("clip-path", "url(#clip-verres-miroir)");
    // le reflet balaie les verres pendant que le nom se découvre
    const lettres = m.nom, hasard = "?#*§¤%&";
    await Promise.all([
      tween(700, t => reflet.setAttribute("transform", "translate(" + entre(ax + 10, ax + 230, t) + " " + (ay + 10) + ")")),
      tween(700, (t, lin) => { const n = Math.floor(lin * lettres.length); S.h1.textContent = lettres.slice(0, n) + (n < lettres.length ? hasard[Math.floor(Math.random() * hasard.length)] : ""); }, t => t)
    ]);
    reflet.remove();
    S.h1.textContent = lettres;
    S.nom.textContent = "La monture secrète";
    if (S.d) S.d.expression("clinDoeil", 300);
    await Promise.all([montrer(S.nom, 400), pause(400)]);
    if (S.d) await joie();
    await montrer(S.bas, 500);
  }

  // ---------------- L'écran, du début à la fin ----------------
  const ANIMS = { normale, perles, prisme, or, etoiles, epreuves, miroir };
  // apres = écrans qui suivent celui-ci : ces montures ne sont pas encore comptées dans la vitrine.
  // « La prochaine dans N jours » est dite une fois, sur le dernier écran (dire : une des missions était dans la série).
  function phrase(m, apres, dire) {
    const n = Montures.gagnees().length - (apres || 0), p = Montures.prochaine();
    let t = m.n === 33 ? "Tu as trouvé la monture secrète. Garde le secret." :
      m.n === 30 ? "La dernière monture de la flamme. Tu l'as tenue jusqu'à l'examen." :
      "Elle rejoint ta vitrine : " + n + (n > 1 ? " montures" : " monture") + " sur " + Montures.TOTAL + ".";
    if (!apres && (m.n <= 24 || dire) && p) t += " La prochaine dans " + p.restants + (p.restants > 1 ? " jours" : " jour") + " de missions.";
    if (estPalier(m) && Montures.ACTIVITES) {
      const suivante = (Montures.ACTIVITES[m.activite] || []).map(Montures.parN).find(x => x && x.palier > m.palier && !Montures.lire().g[x.n]);
      const mots = { themes: "thèmes réussis", atelier: "niveaux de l'Atelier", definitions: "définitions sues" }[m.activite];
      if (suivante && mots) t += " La prochaine à " + suivante.palier + " " + mots + ".";
    }
    if (apres) t += " " + (apres === 1 ? "Une autre t'attend." : apres + " autres t'attendent.");
    return t;
  }
  function fermer() {
    if (!S) return;
    jeton++;
    couperSon();
    if (S.d && S.d.arreter) S.d.arreter();
    S.ecran.remove();
    document.documentElement.classList.remove("ecran-monture-ouvert");
    document.removeEventListener("keydown", touche, true);
    const f = fin; S = null; fin = null;
    if (f) f();
  }
  function touche(e) {
    if (!S) return;
    if (e.key === "Escape") { e.preventDefault(); fermer(); return; }
    if (e.key === "Tab") {                                 // le clavier reste dans l'écran
      const b = [...S.ecran.querySelectorAll("button, a[href]")].filter(x => x.offsetParent && getComputedStyle(x.closest(".em-bas") || x).opacity > 0);
      if (!b.length) return;
      const i = b.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); b[b.length - 1].focus(); }
      else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); }
    }
  }
  // L'état final tout de suite (animations coupées, ou animation interrompue par une erreur)
  function etatFinal(m, anim) {
    S.ecran.style.background = FONDS[anim]; S.ecran.classList.remove("feuille");
    S.petit.style.opacity = 0; S.flotte.style.display = "none";
    S.scene.querySelectorAll(".em-banc").forEach(x => x.remove());
    S.fx.innerHTML = ""; S.fx2.innerHTML = "";
    S.h1.textContent = anim === "miroir" ? m.nom : titreDe(m);
    S.nom.textContent = anim === "or" ? "Bonne chance pour ton examen" : anim === "miroir" ? "La monture secrète" : m.nom;
    [S.h1, S.nom, S.perso, S.bas].forEach(x => { x.style.opacity = 1; });
    porterMaintenant();
    if (S.d) { try { S.d.expression("fier", 0); } catch (e) {} }   // animations coupées : pas de saut, l'air fier tout de suite
  }
  function montrer1(m, apres, dire) {
    return new Promise(ok => {
      fin = ok;
      const anim = Montures.animationDe(m.n);
      preparer(m, anim);
      S.phrase.textContent = phrase(m, apres, dire);
      S.ecran.querySelector(".em-porter").addEventListener("click", () => { Montures.porter(m.n); fermer(); });
      // Sur le profil, le lien change seulement l'adresse (compte.html#montures ouvre la vitrine) : l'écran se ferme
      S.ecran.querySelector(".em-vitrine").addEventListener("click", () => { jeton++; couperSon(); if (document.getElementById("mes-montures")) setTimeout(fermer, 0); });
      S.ecran.querySelector(".em-fermer").addEventListener("click", fermer);
      document.addEventListener("keydown", touche, true);
      S.ecran.querySelector(".em-fermer").focus({ preventScroll: true });
      if (calme()) {
        jouer(anim);
        etatFinal(m, anim);
        S.ecran.querySelector(".em-porter").focus({ preventScroll: true });
        return;
      }
      // Animation finie : le toucher lui fait faire son tic, puis il reprend l'air fier (diosl-anime.js, data-toucher) ;
      // rien pendant l'animation (saut, effets, tête « fier »)
      ANIMS[anim](m).then(() => { if (S) { S.perso.dataset.toucher = "fier"; S.ecran.querySelector(".em-porter").focus({ preventScroll: true }); } })
        .catch(e => { if (e !== "stop") { console.error(e); if (S) etatFinal(m, anim); } });
    });
  }
  // De la moins belle à la plus belle : les 24 des missions dans l'ordre, puis les 9 paliers (du plus facile au plus dur),
  // puis les 6 rares de la flamme, puis les 3 spéciales (la secrète en tout dernier)
  const beaute = n => (n > 33 ? 24 + (Montures.parN(n) && Montures.parN(n).palier ? (n - 33) / 10 : 0.5) : n);
  // Montre les nouvelles montures, un écran chacune, la plus belle en dernier. Chacune est notée « vue » quand son écran
  // s'ouvre : si l'élève part vers sa vitrine au milieu, les suivantes l'attendent à la page d'après.
  let enCours = false;
  async function montrerNouvelles() {
    if (S || enCours) return;
    enCours = true;
    try {
      const liste = Montures.aMontrer().sort((a, b) => beaute(a) - beaute(b));
      if (window.Sons && Sons.prechargerMonture) [...new Set(liste.map(Montures.animationDe))].forEach(a => Sons.prechargerMonture(a));
      for (let i = 0; i < liste.length; i++) {
        if (i && document.hidden) break;                 // page quittée (« Voir ma vitrine ») : la suite attend
        Montures.vues([liste[i]]);
        await montrer1(Montures.parN(liste[i]), liste.length - 1 - i, liste.some(n => n <= 24));
      }
    } finally { enCours = false; }
  }
  // Compte ce qui a été gagné, puis montre l'écran après un petit délai (le temps que la page ou le bilan s'affiche)
  // peut (facultatif) : au moment d'ouvrir, l'écran attend si ce n'est pas le moment (une carte ou une question est à l'écran) ;
  // la monture reste gagnée, elle se montre à l'occasion suivante
  function verifierEtMontrer(delai, peut) {
    try { Montures.verifier(); } catch (e) { console.error(e); }
    if (!Montures.aMontrer().length) return;
    setTimeout(() => { if (!document.hidden && (!peut || peut())) montrerNouvelles(); }, delai == null ? 900 : delai);
  }
  // À l'ouverture de l'accueil, des Définitions, de l'Atelier (liste des niveaux) et du profil. Le QCM le fait au bilan
  // d'une série, l'Atelier à la fin d'un niveau (traces.js), le banc d'optique pour la secrète (banc.js).
  document.addEventListener("DOMContentLoaded", () => {
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (!["index.html", "definitions.html", "traces.html", "compte.html"].includes(page)) return;
    if (page === "index.html" && document.documentElement.dataset.accueil === "premier") return;   // tout premier écran
    if (page === "traces.html" && /^#U\d+-\d+/.test(location.hash)) return;                        // un niveau ouvert
    // Définitions : pas par-dessus une carte si l'élève a déjà touché « Réviser »
    const liste = page === "definitions.html" && document.getElementById("ecran-liste");
    verifierEtMontrer(page === "index.html" ? 1200 : 700, liste ? () => !liste.hidden : null);
  });
  window.addEventListener("resize", () => { if (S) { k = echelle(); S.scene.style.transform = "translate(-50%, -50%) scale(" + k + ")"; } });

  window.EcranMonture = { montrer: montrerNouvelles, verifierEtMontrer, ouvert: () => !!S || enCours, essai: n => montrer1(Montures.parN(n), 0), fermer };
})();
