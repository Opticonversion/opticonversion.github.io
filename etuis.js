// =====================================================================
// Les étuis surprise (24 déc. 2026) : l'élève gagne un étui, le lance, il peut changer de couleur, il s'ouvre et donne
// une monture qu'il n'a pas encore. Ici : ce qui fait gagner un étui, ceux qui attendent, le tirage, l'icône en trois états.
// La scène (l'étui qui tombe, tourne et s'ouvre) est dans etui-scene.js, chargée seulement quand il y a un étui à ouvrir.
//
// Ce qui donne un étui, et la couleur où il commence (il peut toujours monter) :
//   normal      une série finie (3 par jour), une mission du jour faite
//   rare        3 bonnes réponses d'affilée, une fois par jour
//   épique      un palier du mode histoire
//   légendaire  7 jours de suite (tous les 7 jours), un gros thème fini (GROS_THEMES, et Licence.COFFRES), un ami invité, et l'ami qui arrive
//   L'Or        l'avant-veille, la veille ou le jour de l'épreuve : l'étui tombe et s'ouvre tout seul
//
// Rangé avec les montures (montures.js, champ e : { étui: 0 il attend | n la monture qu'il a donnée }). Un étui a un nom qui
// ne sert qu'une fois : « 2027-01-12/s1 » (1re série du jour), « 2027-01-12/juste », « theme/U5/Lentilles »… : le même étui
// gagné sur deux appareils n'en fait qu'un. Un étui pas ouvert attend dans le profil, il ne se perd pas.
//   Etuis.verifier() · Etuis.finDeSerie() · Etuis.ami(uid) · Etuis.attente() · Etuis.etat(id) · Etuis.bouton(id, classe)
//   Etuis.debutDeSerie() · Etuis.duBilan(compte, titre) · Etuis.tomber(ids, délai, peut) · Etuis.ouvrir(ids, options) · Etuis.bouger(où, geste) · Etuis.preparer() · événement « etuis-changes » sur document quand quelque chose a bougé
// Chargé après montures.js.
// =====================================================================
(function () {
  if (typeof Montures === "undefined" || typeof Coffre === "undefined") return;
  const NOMS = ["normal", "rare", "épique", "légendaire", "mythique"];
  const SORTES = {
    serie: { rang: 0, titre: "Série finie" },
    juste: { rang: 0, titre: "Mission faite" },
    atelier: { rang: 0, titre: "Mission faite" },
    affilee: { rang: 1, titre: "3 justes d'affilée" },
    palier: { rang: 2, titre: "Palier fini" },
    flamme: { rang: 3, titre: "7 jours de suite" },
    theme: { rang: 3, titre: "Gros thème fini" },
    ami: { rang: 3, titre: "Ton ami est arrivé" },
    bienvenue: { rang: 3, titre: "Bienvenue" },
    or: { rang: 4, titre: "Épreuve du BTS", direct: Montures.OR }
  };
  // Les missions du jour (rythme.js les affiche) : combien il en faut
  const CIBLES = { juste: 5, atelier: 1, affilee: 3 };
  // Les deux plus gros thèmes de chaque épreuve : finis = toutes les questions faites et au moins 80 % de justes (la tuile verte)
  const GROS_THEMES = {
    U5: ["Lentilles", "Examen préliminaire"], U3: ["Mercatique et communication", "Analyse financière"],
    U42: ["Conjugaison", "Champs et diaphragmes"], U43: ["Chaîne des conjugués", "Étude des champs"],
    U41: ["Lois de probabilité", "Fonctions"]
  };
  const SERIES_PAR_JOUR = 3, AMIS_MAX = 5;

  const auj = () => (typeof jourLocal === "function" ? jourLocal() : new Date().toISOString().slice(0, 10));
  function sorteDe(id) {
    let m = /^\d{4}-\d{2}-\d{2}\/(s\d|juste|atelier|affilee|flamme)$/.exec(id);
    if (m) return /^s\d/.test(m[1]) ? "serie" : m[1];
    if (id === "ami/bienvenue") return "bienvenue";
    m = /^(theme|palier|ami|or)\/./.exec(id);
    return m ? m[1] : null;
  }
  const titres = {};                                       // un titre à lui pour cet étui (examen blanc)
  const infos = id => Object.assign({ id, sorte: sorteDe(id) }, SORTES[sorteDe(id)], titres[id] ? { titre: titres[id] } : null);

  // ---------------------------------------------------------------- ce qui attend
  // Vitrine complète : il ne reste que l'étui de L'Or à attendre
  const complete = e => gagneesTirables(e) >= TIRABLES;
  const enAttente = e => Object.keys(e.e).filter(id => e.e[id] === 0 && sorteDe(id) && (infos(id).direct || !complete(e)));
  // Du plus simple au plus rare : le plus beau s'ouvre en dernier
  const attente = () => enAttente(Montures.lire()).map(infos).sort((a, b) => a.rang - b.rang || (a.id < b.id ? -1 : 1));
  const etat = id => { const e = Montures.lire(), n = e.e[id]; return n || (complete(e) && !infos(id).direct) ? "eu" : n === 0 ? "pret" : "a-gagner"; };
  // Les montures qui se tirent, par couleur : toutes, sauf L'Or et Miroir. Les 115 de montures-2.js y entrent quand elles sont chargées.
  const TIRABLES = Montures.TOTAL - 2;
  const listeDe = r => Montures.RANGS[r].liste.filter(n => n !== Montures.OR && n !== Montures.MIROIR);
  const gagneesTirables = e => Object.keys(e.g).map(Number).filter(n => n !== Montures.OR && n !== Montures.MIROIR).length;

  function annoncer(nouveaux) {
    try { document.dispatchEvent(new CustomEvent("etuis-changes", { detail: { nouveaux: nouveaux || [] } })); } catch (x) {}
  }
  // Ajoute des étuis à ouvrir dans l'état e (pas encore écrit). Rend ceux qui sont vraiment nouveaux. Jamais plus d'étuis en
  // attente que de montures à gagner : chaque étui en donne une nouvelle.
  function ajouter(e, ids) {
    const nouveaux = [];
    for (const id of ids) {
      if (!sorteDe(id) || e.e[id] !== undefined) continue;
      if (!infos(id).direct && enAttente(e).length >= TIRABLES - gagneesTirables(e)) continue;
      e.e[id] = 0;
      nouveaux.push(id);
    }
    return nouveaux;
  }
  function gagner(...ids) {
    const e = Montures.lire(), nouveaux = ajouter(e, ids);
    if (nouveaux.length) { Montures.ecrire(e); annoncer(nouveaux); }
    return nouveaux;
  }

  // ---------------------------------------------------------------- ce qui a été gagné
  // Les missions, comptées sur cet appareil pour aujourd'hui : « jours » (bonnes réponses), « missions » (Atelier, suite de justes)
  function comptesDuJour() {
    const k = auj(), m = Coffre.lireJson("missions"), n = m.le === k ? m : {}, j = Coffre.lireJson("jours")[k] || {};
    return { juste: Number(j.j) || 0, atelier: Number(n.atelier) || 0, affilee: Number(n.affilee) || 0 };
  }
  const missionsFaites = () => { const c = comptesDuJour(); return Object.keys(CIBLES).filter(m => c[m] >= CIBLES[m]).map(m => auj() + "/" + m); };
  // La flamme : le jour où la série est passée par 7, 14, 21… (aujourd'hui ou les 6 jours d'avant : une page sans rythme.js peut
  // avoir fini le 7e jour). Rien pour les jours d'avant les étuis, et jamais deux en moins de 7 jours.
  function flammes(e) {
    if (typeof calculerRythme !== "function") return [];
    const r = calculerRythme(), dus = [];
    let n = r.serie;
    for (const j of (r.fenetre || []).slice().reverse()) {
      if (j.etat !== "ok" || !j.dansSerie) continue;
      if (n > 0 && n % 7 === 0 && Number(j.k.replace(/-/g, "")) >= (e.e.debut || 0)) dus.push(j.k);
      n--;
    }
    const jour = k => Math.round(new Date(k + "T12:00:00").getTime() / 864e5);
    const eus = Object.keys(e.e).filter(id => sorteDe(id) === "flamme").map(id => jour(id.slice(0, 10)));
    return dus.filter(k => !eus.some(x => Math.abs(x - jour(k)) < 7)).slice(0, 1).map(k => k + "/flamme");
  }
  // Les gros thèmes : sur les pages qui ont les questions
  function themesFinis(e) {
    if (typeof Catalogue === "undefined" || typeof lireProgression !== "function") return [];
    const p = lireProgression(), dus = [];
    for (const [ep, themes] of Object.entries(GROS_THEMES)) for (const t of themes) {
      const id = "theme/" + ep + "/" + t;
      if (e.e[id] !== undefined) continue;
      const qs = Catalogue.ordinaires(ep).filter(q => q.theme === t);
      if (qs.length < 10) continue;                        // questions absentes de cette page
      const v = qs.map(q => p[idQuestion(q)]);
      if (v.every(x => x !== undefined) && v.filter(x => x === 1).length / v.length >= 0.8) dus.push(id);
    }
    return dus;
  }
  // Ceux de la Licence pro (licence-suivi.js)
  const themesLicence = e => (typeof Licence === "undefined" ? [] : Licence.COFFRES.filter(t => e.e[Licence.etuiDe(t)] === undefined && Licence.fini(t)).map(Licence.etuiDe));
  // Les paliers du mode histoire : la case « Fin du palier » réussie (3 sur 5, SEUIL d'histoire.js)
  const PALIERS = Montures.liste.filter(m => m.famille === "histoire").map(m => ({ id: "palier/" + m.ep + "-" + m.palier, cle: m.cle, n: m.n }));
  function paliersFinis() {
    const s = Coffre.lireJson("histoire").scores || {};
    return PALIERS.filter(p => Number(s[p.cle]) >= 3).map(p => p.id);
  }
  // L'Or : trois jours, l'avant-veille, la veille et le jour du début des écrits. Venir un seul de ces jours suffit.
  // Pas en 1re année (l'épreuve est l'année d'après).
  function jourDuBTS(e) {
    if (typeof ECRITS_BTS === "undefined" || e.g[Montures.OR]) return [];
    if (/^(1re|Déjà)/.test((typeof lireProfil === "function" ? lireProfil().annee : "") || "")) return [];
    const midi = new Date(auj() + "T12:00:00").getTime();
    return Object.keys(ECRITS_BTS).filter(s => { const j = Math.round((new Date(ECRITS_BTS[s] + "T12:00:00").getTime() - midi) / 864e5); return j >= 0 && j <= 2; }).map(s => "or/" + s);
  }
  // Compte tout ce qui a été gagné depuis la dernière fois. Rend les nouveaux étuis.
  function verifier() {
    const e = Montures.lire(), premier = !e.e.debut;
    if (premier) {
      // La toute première fois : un palier déjà récompensé par sa monture, avant les étuis, ne l'est pas une deuxième fois
      e.e.debut = Number(auj().replace(/-/g, ""));
      PALIERS.forEach(p => { if (e.g[p.n]) e.e[p.id] = p.n; });
    }
    const dus = [];
    for (const f of [missionsFaites, flammes, themesFinis, themesLicence, paliersFinis, jourDuBTS]) { try { dus.push(...f(e)); } catch (x) { console.error(x); } }
    const nouveaux = ajouter(e, dus);
    // Vitrine complète : un étui gagné en double sur deux appareils n'a plus rien à donner, il n'attend plus
    const vides = complete(e) ? Object.keys(e.e).filter(id => e.e[id] === 0 && sorteDe(id) && !infos(id).direct) : [];
    vides.forEach(id => { e.e[id] = 1; });
    if (premier || nouveaux.length || vides.length) Montures.ecrire(e);
    if (nouveaux.length) annoncer(nouveaux);
    return nouveaux;
  }
  // Une série vient d'être finie : un étui normal, 3 par jour au plus. Rend son nom, ou null.
  function finDeSerie() {
    const k = auj(), e = Montures.lire().e;
    for (let i = 1; i <= SERIES_PAR_JOUR; i++) if (e[k + "/s" + i] === undefined) return gagner(k + "/s" + i)[0] || null;
    return null;
  }
  // Un ami invité vient de créer son compte et de se relier (amis.js) : 5 étuis au plus
  function ami(uid) {
    const id = idAmi(uid);
    return id === "ami/" || !resteAmis() ? null : gagner(id)[0] || null;
  }
  const idAmi = uid => "ami/" + String(uid || "").slice(0, 8);
  const resteAmis = () => Math.max(0, AMIS_MAX - Object.keys(Montures.lire().e).filter(x => sorteDe(x) === "ami").length);

  // ---------------------------------------------------------------- le tirage
  // La couleur d'arrivée est tirée d'un coup (ces chances-là, ramenées à celles qu'il reste au-dessus de la couleur de départ),
  // puis on écrit la suite de lancers qui y mène : 3 lancers, un de plus à chaque couleur gagnée.
  const CHANCES = [50, 30, 14, 5, 1], LANCERS = 3, GARANTIE = 10, HAUT = 4;
  const auHasard = l => l[Math.floor(Math.random() * l.length)];
  const melange = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function tirer(id, e) {
    e = e || Montures.lire();
    const s = infos(id), d = s.rang;
    if (s.direct) return { id, depart: d, rang: d, suite: [], n: s.direct, direct: true, titre: s.titre };
    const manque = [0, 1, 2, 3, 4].map(r => listeDe(r).filter(n => !e.g[n]));
    const total = CHANCES.slice(d).reduce((a, x) => a + x, 0);
    let x = Math.random() * total, r = CHANCES.findIndex((c, i) => i >= d && (x -= c) < 0);
    if (r < 0) r = d;
    if (e.c[0] >= GARANTIE - 1) r = Math.max(r, 2);        // 9 étuis de suite sans épique ni mieux : celui-ci l'est
    // une couleur déjà complète : il monte à la suivante où il en reste, et redescend s'il n'y a plus rien au-dessus
    const libres = [0, 1, 2, 3, 4].filter(k => k >= d && manque[k].length);
    if (libres.length) r = libres.find(k => k >= r) ?? libres.pop();
    // sous la mythique, on finit par 3 lancers perdus, le dernier compris ; à la mythique, on s'arrête sur la dernière couleur gagnée
    const k = r - d, oui = n => Array(n).fill(true), non = n => Array(n).fill(false);
    const suite = d === HAUT ? [false] : r === HAUT ? [...melange([...oui(k - 1), ...non(Math.floor(Math.random() * LANCERS))]), true]
      : [...melange([...oui(k), ...non(LANCERS - 1)]), false];
    // toujours une monture pas encore gagnée ; s'il n'en reste pas dans sa couleur, la plus belle qui manque
    const l = [r, 4, 3, 2, 1, 0].map(c => manque[c]).find(c => c.length);
    return { id, depart: d, rang: r, suite, n: l ? auHasard(l) : 0, titre: s.titre };
  }
  // Au premier lancer, le résultat est gardé : fermer ou recharger la page ne fait pas retirer. La monture est à l'élève,
  // et l'écran « Nouvelle monture » la lui montrera s'il est parti avant la fin.
  function engager(t) {
    const e = Montures.lire();
    if (e.e[t.id]) return false;
    e.e[t.id] = t.n;
    if (!e.g[t.n]) e.g[t.n] = auj();
    if (!t.direct) e.c = [t.rang >= 2 ? 0 : e.c[0] + 1, Date.now()];
    Montures.ecrire(e);
    annoncer();
    return true;
  }

  // ---------------------------------------------------------------- l'icône, en trois états (style.css, « icone-etui »)
  //   "a-gagner"  l'étui fermé, dans sa couleur : on peut le gagner
  //   "pret"      entrouvert, il brille : on peut le récupérer
  //   "eu"        éteint, avec une coche : déjà eu (jusqu'au lendemain pour les missions du jour)
  const eclat = (x, y, s) => '<path class="ie-eclat" transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z"/>';
  // Le soleil derrière l'étui prêt : une étoile à 14 pointes arrondies, et un rond plus clair
  const SOLEIL = Array.from({ length: 28 }, (_, i) => { const a = Math.PI * i / 14, q = i % 2 ? 53 : 67; return (60 + q * Math.sin(a)).toFixed(1) + " " + (55 - q * Math.cos(a)).toFixed(1); }).join("L");
  function icone(rang, quel) {
    const pret = quel === "pret", eu = quel === "eu";
    return '<svg class="icone-etui rang-' + (rang || 0) + " " + (quel || "a-gagner") + '" viewBox="-12 -14 144 126" aria-hidden="true" focusable="false">' +
      (pret ? '<g class="ie-rayons"><path class="ie-soleil" d="M' + SOLEIL + 'Z"/><circle class="ie-rond" cx="60" cy="55" r="47"/></g>' : "") +
      '<ellipse class="ie-ombre" cx="60" cy="94" rx="46" ry="4.5"/><g class="ie-boite">' +
      (pret ? '<path class="ie-lumiere" d="M15 60 Q15 38 34 38 H86 Q105 38 105 60 V68 H15Z"/>' : "") +
      '<path class="ie-1" d="M14 58 H106 V68 Q106 92 82 92 H38 Q14 92 14 68Z"/><path class="ie-2" d="M14 70 Q20 82 40 82 H80 Q100 82 106 70 Q105 92 82 92 H38 Q15 92 14 70Z"/>' +
      '<g class="ie-couvercle"><path class="ie-1" d="M12 52 Q10 22 40 20 H80 Q110 22 108 52 V55 Q108 60 103 60 H17 Q12 60 12 55Z"/><rect class="ie-2" x="12" y="52.5" width="96" height="7.5" rx="3.7"/>' +
      '<path class="ie-reflet" d="M21 42 Q23 29 41 28 H54"/>' +
      '<g class="ie-trait"><circle cx="48.5" cy="40" r="8"/><circle cx="71.5" cy="40" r="8"/><path d="M56.5 39 Q60 35.5 63.5 39M40.5 38.5 L35 36M79.5 38.5 L85 36"/></g>' +
      '<g class="ie-serrure"><rect class="ie-4" x="50.5" y="50" width="19" height="16" rx="5.5"/><circle class="ie-2" cx="60" cy="58.5" r="2.8"/></g></g></g>' +
      (pret ? eclat(2, 10, 0.85) + eclat(119, 6, 1.05) + eclat(124, 88, 0.75) : "") +
      (eu ? '<g class="ie-coche"><circle cx="100" cy="86" r="17"/><path d="M92 86.5 L98 92.5 L108.5 80.5"/></g>' : "") + "</svg>";
  }
  const DIT = { "a-gagner": "à gagner", pret: "à ouvrir", eu: "déjà ouvert" };
  const nomDe = (id, quel) => (infos(id).direct ? "L'étui de l'épreuve" : "Étui " + NOMS[infos(id).rang]) + (/^theme\//.test(id) ? ", thème " + id.split("/").slice(2).join("/") : "") + ", " + DIT[quel || etat(id)];
  // Au toucher (24 déc. 2026) : « saute », il est prêt, il bondit et s'entrouvre (la scène en sort aussitôt) ; « secoue », il
  // n'est pas encore gagné, il se secoue et sa serrure reste fermée. ou = ce qui contient l'icône (style.css, « etui-saute »)
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function bouger(ou, geste) {
    if (!ou || calme()) return;
    ou.classList.remove("etui-saute", "etui-secoue", "etui-attend");
    void ou.offsetWidth;                                  // un deuxième toucher recommence l'animation
    ou.classList.add("etui-" + geste);
  }
  // Le bouton d'un étui, à poser où on veut : il change d'état tout seul, et s'ouvre au toucher quand il est prêt
  function peindreBouton(b) {
    const quel = etat(b.dataset.etui);
    if (b.dataset.etat === quel) return;
    const avant = b.dataset.etat;
    b.dataset.etat = quel;
    b.innerHTML = icone(infos(b.dataset.etui).rang, quel);
    if (quel === "pret") b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true");      // pas « disabled » : le clavier perdrait sa place au retour de la scène
    b.setAttribute("aria-label", nomDe(b.dataset.etui, quel));
    b.classList.toggle("vient-de-briller", quel === "pret" && avant === "a-gagner");
  }
  function bouton(id, classe) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "etui-bouton" + (classe ? " " + classe : "");
    b.dataset.etui = id;
    b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); const quel = etat(id); if (quel === "pret") ouvrir([id], { depuis: b }); else if (quel === "a-gagner") bouger(b, "secoue"); });
    peindreBouton(b);
    return b;
  }
  document.addEventListener("etuis-changes", () => {
    document.querySelectorAll(".etui-bouton[data-etui]").forEach(peindreBouton);
    if (attente().length) preparerBientot();
  });

  // ---------------------------------------------------------------- la scène, chargée à la demande
  // Rend true quand tout est là : la scène, son style et les 115 dessins. false sans réseau : l'étui attend.
  function preparer() {
    return Promise.all([Montures.chargerStyle("etui-scene.css"), Montures.chargerFichier("etui-scene.js"), Montures.charger()]).then(([css, , dessins]) => {
      const la = !!(css && dessins && window.EtuiScene);
      if (la) EtuiScene.preparer();
      return la;
    }).catch(() => false);
  }
  // Un étui attend : tout se charge quand la page est tranquille, il s'ouvrira sans délai
  let prevu = false;
  function preparerBientot() {
    if (prevu) return;
    prevu = true;
    const f = () => preparer().then(la => { if (!la) prevu = false; });
    if ("requestIdleCallback" in window) requestIdleCallback(f, { timeout: 4000 }); else setTimeout(f, 1500);
  }
  // Ouvre ces étuis, l'un après l'autre. Rend une promesse tenue quand la scène est refermée (true si elle s'est ouverte).
  // options : depuis (l'icône touchée : la scène en sort, sans attendre), patience (ms, puis tant pis), peut (toujours le bon moment ?)
  let enRoute = false;
  async function ouvrir(ids, options) {
    if (enRoute || (window.EtuiScene && EtuiScene.ouverte())) return false;
    enRoute = true;
    const o = options || {}, depuis = o.depuis, prete = preparer();
    let sautille = 0;
    try {
      if (depuis && !calme()) { bouger(depuis, "saute"); sautille = setTimeout(() => depuis.classList.add("etui-attend"), 320); }      // réseau lent : il sautille jusqu'à ce que la scène soit là
      const la = await (o.patience ? Promise.race([prete, new Promise(ok => setTimeout(() => ok(false), o.patience))]) : prete);
      clearTimeout(sautille);
      const liste = ids.filter(id => etat(id) === "pret");
      if (!la || !liste.length || (o.peut && !o.peut())) return false;
      await EtuiScene.ouvrir(liste, { depuis });
      return true;
    } finally {
      enRoute = false; clearTimeout(sautille);
      if (depuis) depuis.classList.remove("etui-saute", "etui-attend");
      if (window.EtuiScene) annoncer();
    }
  }
  const toutOuvrir = depuis => ouvrir(attente().map(x => x.id), { depuis });
  // Les étuis qui tombent tout seuls (fin de série, jour de l'épreuve) : après l'écran « Nouvelle monture » s'il y en a un,
  // et seulement si l'élève est toujours au même endroit (peut). Sinon, ils attendent dans le profil.
  function tomber(ids, delai, peut) {
    const la = () => !document.hidden && (!peut || peut());
    if (ids.length) preparer();
    setTimeout(async () => {
      if (!la()) return;
      if (window.EcranMonture) await EcranMonture.montrer();
      if (ids.length && la()) ouvrir(ids, { patience: 6000, peut });
    }, delai);
  }
  // Une série (qcm.html) ou un examen blanc (examen.js). Au bilan : son étui (compte : assez de réponses), et ceux des gros
  // thèmes finis pendant qu'elle se jouait. Rend leurs noms : la page les fait tomber quand le score a fini de monter.
  let avant = null;
  const debutDeSerie = () => { verifier(); avant = new Set(attente().map(x => x.id)); };
  function duBilan(compte, titre) {
    verifier();
    const s = compte ? finDeSerie() : null;
    if (s && titre) titres[s] = titre;
    return [...(s ? [s] : []), ...attente().filter(x => x.sorte === "theme" && avant && !avant.has(x.id)).map(x => x.id)];
  }
  // Plus que deux questions : la scène se charge en avance
  const finApproche = () => { if (Montures.lire().e[auj() + "/s" + SERIES_PAR_JOUR] === undefined) preparerBientot(); };

  // ---------------------------------------------------------------- sur la page
  // Après chaque réponse, chaque niveau, chaque case (compte.js, essentiel.js : « progression-modifiee ») : une mission finie à
  // 23 h 50 compte, même si l'élève ne revient pas sur l'accueil ce jour-là
  let bientot = 0;
  const verifierBientot = () => { clearTimeout(bientot); bientot = setTimeout(() => { bientot = 0; verifier(); }, 200); };
  window.addEventListener("progression-modifiee", verifierBientot);
  window.addEventListener("pagehide", () => { if (bientot) { clearTimeout(bientot); bientot = 0; verifier(); } });
  window.addEventListener("storage", ev => { if (ev.key === "montures" || ev.key === null) annoncer(); });      // ouvert dans un autre onglet
  // Des étuis ou des montures arrivés d'un autre appareil (compte.js)
  window.addEventListener("progression-synchronisee", ev => { if (ev.detail && ev.detail.change) { verifier(); annoncer(); } });
  function commencer() {
    verifier();
    if (!avant) debutDeSerie();
    if (attente().length) preparerBientot();
    annoncer();
    // Le jour de l'épreuve : sur l'accueil et le profil, l'étui de L'Or tombe et s'ouvre tout seul
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase(), or = attente().filter(x => x.direct).map(x => x.id);
    if (or.length && ["index.html", "licence.html", "compte.html"].includes(page) && document.documentElement.dataset.accueil !== "premier") tomber(or, 1200);
  }
  if (document.readyState === "loading" || document.readyState === "interactive") document.addEventListener("DOMContentLoaded", commencer, { once: true });
  else commencer();

  window.Etuis = {
    NOMS, SORTES, CIBLES, GROS_THEMES, CHANCES, GARANTIE, TIRABLES,
    verifier, verifierBientot, finDeSerie, ami, idAmi, resteAmis, gagner, comptesDuJour, attente, etat, infos, tirer, engager, listeDe,
    icone, bouton, bouger, nomDe, preparer, ouvrir, toutOuvrir, tomber, debutDeSerie, duBilan, finApproche
  };
})();
