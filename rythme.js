// =====================================================================
// Rythme : objectif du jour, série de jours, compte à rebours des écrits
// ---------------------------------------------------------------------
// Chargé après essentiel.js sur l'accueil, le profil et le QCM. Rien n'est envoyé en ligne :
// - localStorage « objectif » : 5, 10 ou 20 questions par jour, choisi par l'élève (cet appareil) ;
// - localStorage « jours » : { "AAAA-MM-JJ": { n, ok, j } } écrit par noterReponse (essentiel.js) :
//   n = réponses données ce jour-là sur cet appareil (les autres appareils du compte : « jours-autres », coffre.js), ok = objectif atteint ce jour-là,
//   j = réponses justes (depuis le 2026-11-14 ; avant, recalculé depuis « progression ») ;
// - localStorage « rappel » : heure du rappel quotidien mis dans l'agenda (fichier .ics fait sur l'appareil) ;
// - localStorage « invitation-compte », « decouverte », « invitation-jour », « accueil » : la proposition de compte,
//   les outils déjà présentés, la seule invitation du jour, l'écran de première ouverture passé (voir plus bas).
// Les jours se lisent aussi dans « progression-t » (heure de la dernière réponse à chaque question,
// synchronisée avec le compte) : un jour fait sur un autre appareil compte aussi.
// Un jour compte dans la série quand l'objectif est atteint. Un jour manqué par semaine
// (du lundi au dimanche) est pardonné tout seul. Jamais de reproche : une série tombée repart.
// =====================================================================

// Le côté Licence pro (html[data-cote="licence"] : licence.html et licence-qcm.html, 31 déc. 2026) a les mêmes écrans que le BTS.
// Ses séances sont dans licence-qcm.html, ce qui est à revoir vient de licence-suivi.js ; pas de jury, d'écrits en mai, d'Atelier,
// d'examen blanc ni de plan. La série de jours, l'objectif, les missions et les étuis sont les mêmes des deux côtés.
const COTE_LICENCE = document.documentElement.dataset.cote === "licence";
const PAGE_SEANCE = COTE_LICENCE ? "licence-qcm.html" : "qcm.html";

const OBJECTIFS = [5, 10, 20];
const TAILLE_CINQ_MINUTES = 5;               // une question prend environ une minute
// Les matières proposées avant une séance : [code, nom court, nom complet], dans l'ordre de ce qui rapporte le plus
// (comme les cartes d'épreuve). Le même ordre et les mêmes noms sur les 3 écrans (premiers pas, écran du jour, carte
// « Ta séance du jour ») ; le choix sans matière, « Toutes les matières » (SANS_MATIERE), toujours en premier.
// Adresses : qcm.html#seance/U42 (séance du jour en OGP), #premiers-pas/U42, #cinq-minutes/U42 ; sans code : le mélange
// (dès le 2e jour de révision, il suit le plan de la semaine).
const MATIERES_SEANCE = [["U5", "Vision", "Analyse de la vision"], ["U3", "Éco", "Économie et gestion"], ["U42", "OGP", "Optique géométrique et physique"],
  ["U43", "ETSO", "Étude technique des systèmes optiques"], ["U41", "Maths", "Mathématiques"]];
const SANS_MATIERE = "Toutes les matières";
// Le choix de la matière en une ligne compacte (liste déroulante) : nom court et nom complet, « Toutes les matières » d'abord
function remplirChoixMatiere(select, choisie) {
  select.innerHTML = "";
  [[null, SANS_MATIERE, ""], ...MATIERES_SEANCE].forEach(([code, court, complet]) => {
    const o = document.createElement("option");
    o.value = code || "";
    o.textContent = complet ? court + " · " + complet : court;
    o.selected = (code || "") === (choisie || "");
    select.appendChild(o);
  });
}
function matiereSeance(code) { return MATIERES_SEANCE.some(m => m[0] === code) ? code : null; }
function nomMatiereSeance(code) { const m = MATIERES_SEANCE.find(x => x[0] === code); return m ? m[1] : ""; }

// Début des écrits du BTS, par session. 2027 : Bulletin officiel n° 38 du 8 octobre 2026
// (épreuves communes à tous les BTS à partir du mardi 11 mai 2027). Les dates propres au BTS OL
// (U3, U42, U43, U5) sont publiées plus tard par le SIEC. Une session absente d'ici est estimée
// à la mi-mai et annoncée comme une estimation.
const ECRITS_BTS = { 2027: "2027-05-11" };
const DUREE_ECRITS = 30;                     // jours après le début : « période des écrits »

function lireObjectif() {
  try { const n = Number(localStorage.getItem("objectif")); return OBJECTIFS.includes(n) ? n : 0; } catch (e) { return 0; }
}
function choisirObjectif(n) {
  try { localStorage.setItem("objectif", String(n)); } catch (e) {}
  // L'heure du choix : entre deux appareils, l'objectif choisi le plus récemment gagne (coffre.js)
  try { localStorage.setItem("objectif-t", String(Date.now())); } catch (e) {}
}

// Dates du calendrier de l'appareil (midi : pas de surprise au changement d'heure)
function rythmeMidi(decalage) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + (decalage || 0));
  return d;
}
function rythmeCle(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function rythmeLundi(d) {
  const l = new Date(d);
  l.setDate(l.getDate() - (l.getDay() + 6) % 7);
  return l;
}

// Réponses de chaque jour : le plus grand des deux comptes (mémo de tous les appareils du compte, progression-t).
// justes : réponses justes ce jour-là (mémo « j », ou à défaut les questions dont la dernière réponse,
// donnée ce jour-là, est juste). Elles ne changent rien à la série : elles disent le résultat à côté.
function reponsesParJour() {
  const compte = {}, justesT = {};
  const t = typeof lireTempsReponses === "function" ? lireTempsReponses() : {};
  const p = typeof lireProgression === "function" ? lireProgression() : {};
  for (const [id, ms] of Object.entries(t)) {
    const n = Number(ms);
    if (!n) continue;
    const k = rythmeCle(new Date(n));
    compte[k] = (compte[k] || 0) + 1;
    if (p[id] === 1) justesT[k] = (justesT[k] || 0) + 1;
  }
  // Mémo des réponses par jour, tous appareils réunis (ce navigateur + les autres appareils du compte, coffre.js)
  let memo = {};
  try { memo = typeof Coffre !== "undefined" ? Coffre.lireJoursTous() : JSON.parse(localStorage.getItem("jours") || "{}") || {}; } catch (e) {}
  const jours = {};
  for (const k of new Set([...Object.keys(compte), ...Object.keys(memo)])) {
    const m = memo[k] || {};
    const n = Math.max(compte[k] || 0, Number(m.n) || 0);
    const justes = Math.min(n, Math.max(justesT[k] || 0, m.j === undefined ? 0 : Number(m.j) || 0));
    jours[k] = { n, ok: !!m.ok, justes };
  }
  return jours;
}

// Série de jours : remonte depuis aujourd'hui. Aujourd'hui pas encore validé ne casse rien.
// Renvoie { serie, aujourdhui: { n, justes, faux, objectif, atteint }, semaine: [{ k, nom, etat }], repart }
function calculerRythme() {
  const objectif = lireObjectif() || OBJECTIFS[1];
  const jours = reponsesParJour();
  const valide = k => { const e = jours[k]; return !!e && (e.ok || e.n >= objectif); };
  const auj = rythmeCle(rythmeMidi(0));
  const plusAncien = Object.keys(jours).sort()[0] || auj;

  const chaine = new Map();                   // jour -> "ok" ou "pause"
  const pausesPrises = new Set();             // semaines (clé du lundi) où la pause a servi
  if (valide(auj)) chaine.set(auj, "ok");
  for (let i = 1; i <= 800; i++) {
    const d = rythmeMidi(-i), k = rythmeCle(d);
    if (k < plusAncien) break;
    if (valide(k)) { chaine.set(k, "ok"); continue; }
    const semaine = rythmeCle(rythmeLundi(d));
    if (pausesPrises.has(semaine)) break;
    pausesPrises.add(semaine);
    chaine.set(k, "pause");
  }
  // Une pause ne commence pas une série : on retire celles qui sont avant le premier jour fait
  const ordre = [...chaine.keys()];
  for (let i = ordre.length - 1; i >= 0 && chaine.get(ordre[i]) === "pause"; i--) chaine.delete(ordre[i]);
  const serie = [...chaine.values()].filter(e => e === "ok").length;

  // La semaine en cours, du lundi au dimanche
  const NOMS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  const lundi = rythmeLundi(rythmeMidi(0));
  const semaine = NOMS.map((nom, i) => {
    const d = new Date(lundi);
    d.setDate(d.getDate() + i);
    const k = rythmeCle(d);
    const etat = k > auj ? "futur" : chaine.get(k) || (valide(k) ? "ok" : k === auj ? "aujourdhui" : "vide");
    return { k, nom, numero: d.getDate(), etat, estAujourdhui: k === auj, dansSerie: chaine.has(k) };
  });
  const cleLundi = rythmeCle(lundi);
  // L'écran de la flamme (demande de David, 10 déc. 2026) : 7 jours qui commencent au premier jour de la série (ou il y a
  // 6 jours si elle est plus longue), puis les jours à venir. Jamais de jour vide avant le début de la série.
  const debutSerie = [...chaine.keys()].sort()[0] || auj;
  const depart = rythmeMidi(0);
  depart.setDate(depart.getDate() - 6);
  if (rythmeCle(depart) < debutSerie) depart.setTime(new Date(debutSerie + "T12:00:00").getTime());
  const fenetre = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = new Date(depart);
    d.setDate(d.getDate() + i);
    const k = rythmeCle(d);
    const etat = k > auj ? "futur" : chaine.get(k) || (valide(k) ? "ok" : k === auj ? "aujourdhui" : "vide");
    return { k, nom: NOMS[(d.getDay() + 6) % 7], numero: d.getDate(), etat, estAujourdhui: k === auj, dansSerie: chaine.has(k) };
  });

  const n = jours[auj] ? jours[auj].n : 0, justes = jours[auj] ? jours[auj].justes : 0;
  noterSeriePourMenu(serie, auj);
  return {
    serie,
    aujourdhui: { n, justes, faux: Math.max(0, n - justes), aRevoir: aRevoirDuJour(), objectif, atteint: valide(auj) },
    semaine,
    fenetre,
    pauseHier: chaine.get(rythmeCle(rythmeMidi(-1))) === "pause",
    serieAvantLundi: [...chaine.keys()].some(k => k < cleLundi),
    repart: serie === 0 && Object.keys(jours).some(k => k < auj && valide(k)),
    // La série reprend aujourd'hui après s'être cassée : 1 jour, et un jour fait plus tôt qui n'est plus dans la série
    repartie: serie === 1 && Object.keys(jours).some(k => k < auj && valide(k) && !chaine.has(k))
  };
}

// Compte à rebours : à partir de l'année indiquée dans le profil.
// null si l'élève est déjà opticien, ou entre la fin des écrits et la rentrée.
function calculerExamen() {
  const annee = (typeof lireProfil === "function" ? lireProfil().annee : "") || "";
  if (annee.startsWith("Déjà opticien")) return null;
  const auj = rythmeMidi(0);
  const anneeScolaire = auj.getMonth() >= 8 ? auj.getFullYear() + 1 : auj.getFullYear();   // de septembre à août
  const session = anneeScolaire + (annee.startsWith("1re") ? 1 : 0);
  const officielle = ECRITS_BTS[session] || null;
  const debut = new Date((officielle || session + "-05-11") + "T12:00:00");
  const jours = Math.round((debut - auj) / 864e5);
  if (jours < -DUREE_ECRITS) return null;
  if (jours <= 0) return { etat: "pendant", session };

  // Rythme : les questions des épreuves écrites (pas les maths, en CCF) pas encore réussies,
  // réparties sur les jours qui restent, en gardant un jour de pause par semaine.
  const ecrites = (typeof EPREUVES === "undefined" ? [] : EPREUVES).filter(e => !/CCF/.test(e.detail || "")).map(e => e.code);
  const prog = typeof lireProgression === "function" ? lireProgression() : {};
  const qs = (typeof Catalogue === "undefined" ? [] : Catalogue.ordinaires()).filter(q => ecrites.includes(q.epreuve));      // hors cas, comme partout
  const reste = qs.filter(q => prog[idQuestion(q)] !== 1).length;
  const joursDeTravail = Math.max(1, jours - Math.floor(jours / 7));
  return {
    etat: "avant", session, debut, officielle: !!officielle, jours, reste,
    rythme: reste ? Math.ceil(reste / joursDeTravail) : 0,
    anneeIndiquee: !!annee
  };
}

function phraseExamen(ex) {
  if (!ex) return null;
  if (ex.etat === "pendant") return { fort: "", texte: "C'est la période des écrits. Bon courage pour tes épreuves." };
  let fort, texte;
  if (ex.officielle) {
    fort = "J−" + ex.jours;
    texte = " avant les écrits du BTS, à partir du " +
      ex.debut.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ".";
  } else {
    const mois = Math.max(1, Math.round(ex.jours / 30.4));
    fort = "Écrits vers la mi-mai " + ex.session;
    texte = ", dans " + (mois > 2 ? "environ " + mois + " mois" : ex.jours + " jours") + " (date à confirmer).";
  }
  texte += ex.reste === 0
    ? " Tu as réussi toutes les questions des écrits\u00a0: continue avec celles à revoir."
    : phraseRythmeObjectif(ex.rythme);
  return { fort, texte };
}

// Le rythme nécessaire, comparé à l'objectif du jour de l'élève (on ne dit jamais « 2 suffisent » à qui en vise 10)
function phraseRythmeObjectif(rythme) {
  const objectif = lireObjectif() || OBJECTIFS[1];
  return rythme <= objectif
    ? " Avec ton objectif de " + objectif + " par jour, tu auras fait toutes les questions des écrits avant le jour J."
    : " Pour faire toutes les questions des écrits à temps, il en faudrait " + rythme + " par jour, plus que ton objectif de " + objectif + " : tu peux l'augmenter dans ton profil.";
}

// Phrase de la série, sans reproche
function phraseSerie(r) {
  // Une série = les jours de suite où l'objectif est atteint (un jour de pause par semaine permis) : réviser sans
  // atteindre l'objectif ne la fait pas avancer, d'où « premier jour » même si l'élève a révisé la veille
  // Une série de 1 jour peut être celle d'hier (rien encore aujourd'hui) : ne pas dire « atteint aujourd'hui » à tort
  if (r.serie === 1 && !(r.aujourdhui && r.aujourdhui.atteint)) return "Ta série a commencé hier\u00a0: ton objectif d'aujourd'hui la fait passer à 2 jours";
  if (r.serie > 0) return (r.serie > 1 ? r.serie + " jours de suite à ton objectif" : "Premier jour de ta série\u00a0: objectif atteint aujourd'hui") + (r.pauseHier ? " (hier\u00a0: jour de pause)" : "");
  if (r.repart) return "On repart\u00a0? Ta série reprend dès que l'objectif du jour est atteint.";
  return "Ta série compte les jours de suite où tu atteins ton objectif.";
}

// Questions ratées aujourd'hui (chacune une fois, même refaite) : elles reviennent demain dans « À revoir ».
// Lu dans « revisions » (essentiel.js) : une erreur y écrit { n: 0, t: heure } ; l'entraînement n'y va pas.
function aRevoirDuJour() {
  if (COTE_LICENCE) return Object.values(Licence.lire().rev).filter(e => e[0] === 0 && e[1] === Licence.jour(1)).length;
  if (typeof lireRevisions !== "function") return 0;
  const auj = rythmeCle(rythmeMidi(0));
  return Object.values(lireRevisions()).filter(e => e && e.n === 0 && e.t && rythmeCle(new Date(e.t)) === auj).length;
}
// Le résultat du jour, à côté de l'effort : « 10 questions faites, 6 justes · 4 à revoir »
function phraseResultatJour(a) {
  return a.n + (a.n > 1 ? " questions faites, " : " question faite, ") + a.justes + (a.justes > 1 ? " justes" : " juste") +
    (a.aRevoir ? ", " + a.aRevoir + (a.aRevoir > 1 ? " erreurs" : " erreur") : "");      // « erreurs » : « à revoir » sert déjà aux révisions du jour
}
// Le jour est-il surtout fait d'erreurs ? (moins de la moitié de justes) : pas de ton de victoire
function journeeDifficile(a) { return a.n > 0 && a.justes * 2 < a.n; }

// Les questions ratées aujourd'hui et pas encore réussies depuis (dernière réponse du jour fausse).
// Elles reviennent demain dans « À revoir » ; qcm.html#erreurs-du-jour permet de les refaire tout de suite.
// idsRatesDuJour : leurs identifiants (sans avoir besoin de la liste des questions, pour l'accueil et le profil).
function idsRatesDuJour() {
  const t = lireTempsReponses(), p = lireProgression(), auj = rythmeCle(rythmeMidi(0));
  return Object.keys(t).filter(id => { const ms = Number(t[id]); return ms && p[id] === 0 && rythmeCle(new Date(ms)) === auj; });
}
function questionsRateesDuJour() {
  if (typeof QUESTIONS === "undefined") return [];
  const ids = new Set(idsRatesDuJour());
  return QUESTIONS.filter(q => ids.has(idQuestion(q)));
}

// ---------- La flamme de la série (choisie par David le 10 déc. 2026 : « allumée au foyer ») ----------
// La lumière traverse une lentille convergente et la flamme s'allume au foyer image F'. Or jusqu'à 6 jours,
// cuivre à partir de 7. localStorage « flamme » : { vu: jour où l'écran de la série a été montré, n: série connue,
// le: jour où elle a été calculée }. n et le servent à la petite flamme du menu (compte.js, sur toutes les pages,
// même celles qui ne chargent pas rythme.js) ; le dessin de la flamme y est recopié (FLAMME_MENU).
const FLAMME_CUIVRE = 7;
const CHEMIN_FLAMME = "M50 120C27 120 15 104 17 86C19 68 33 59 37 42C39 32 37 23 33 14C50 21 61 35 63 51C67 45 69 38 69 31C80 44 84 61 82 81C80 104 68 120 50 120Z";
const CHEMIN_FLAMME_MILIEU = "M50 120C35 120 27 109 29 96C31 83 41 77 44 64C46 56 45 49 43 42C55 50 61 62 60 74C64 70 66 65 66 60C73 70 75 82 73 95C71 110 62 120 50 120Z";
const CHEMIN_FLAMME_COEUR = "M50 120C42 120 37 114 38 106C39 98 45 93 47 84C53 90 59 97 60 106C60 114 57 120 50 120Z";
// Les trois langues de feu (de l'extérieur au cœur), l'éclat des étincelles et le centre du halo
function couleursFlamme(n) {
  return n >= FLAMME_CUIVRE ? { langues: ["#d14f1c", "#ff8a3d", "#ffe08a"], etincelle: "#ffb26b", halo: ["#ff9a4d", "#e0662a"] }
    : { langues: ["#ee8a1d", "#ffbd3a", "#fff0b3"], etincelle: "#ffc94d", halo: ["#ffc34a", "#f0a030"] };
}
function lireFlamme() { return typeof Coffre !== "undefined" ? Coffre.lireJson("flamme") : {}; }
function ecrireFlamme(f) { if (typeof Coffre !== "undefined") Coffre.ecrireJson("flamme", f); }
function noterSeriePourMenu(n, auj) {
  const f = lireFlamme();
  if (f.n === n && f.le === auj) return;
  ecrireFlamme(Object.assign(f, { n, le: auj }));
  document.dispatchEvent(new CustomEvent("serie-jours-modifiee"));     // compte.js remet la petite flamme à jour
}
// La scène (version « la lumière », choisie par David le 10 déc. 2026) : axe optique, trois rayons parallèles qui
// s'éclairent en approchant du foyer, la lentille (avec son reflet), F', un halo chaud qui respire autour du foyer,
// la flamme faite de trois langues qui ondulent chacune à son rythme, et quelques étincelles. Pas de contour.
function svgSceneFlamme(n) {
  const c = couleursFlamme(n), chemins = [CHEMIN_FLAMME, CHEMIN_FLAMME_MILIEU, CHEMIN_FLAMME_COEUR];
  const rayon = d => '<path class="rayon" d="' + d + '"/>';
  return '<svg class="flamme-scene" viewBox="0 50 260 158" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="flamme-rayon" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="205" y2="0"><stop offset="0" stop-color="#ecd3a0" stop-opacity=".35"/><stop offset=".45" stop-color="#ecd3a0" stop-opacity=".75"/><stop offset="1" stop-color="#fff4dc"/></linearGradient>' +
      '<radialGradient id="flamme-halo"><stop offset="0" stop-color="' + c.halo[0] + '" stop-opacity=".55"/><stop offset=".45" stop-color="' + c.halo[1] + '" stop-opacity=".18"/><stop offset="1" stop-color="' + c.halo[1] + '" stop-opacity="0"/></radialGradient></defs>' +
    '<line x1="6" y1="150" x2="254" y2="150" stroke="#5b6375" stroke-width="1.4" stroke-dasharray="6 5"/>' +
    '<circle class="flamme-halo" cx="205" cy="132" r="58" fill="url(#flamme-halo)"/>' +
    '<g fill="none" stroke="url(#flamme-rayon)" stroke-width="2.2" stroke-linecap="round">' + rayon("M8 112H95L205 150") + rayon("M8 150H205") + rayon("M8 188H95L205 150") + '</g>' +
    '<path d="M95 102C108 126 108 174 95 198C82 174 82 126 95 102Z" fill="rgba(170,205,230,.14)" stroke="#c9dbe8" stroke-width="1.6"/>' +
    '<path d="M97 112C102 128 102 150 99 168" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>' +
    '<text x="200" y="176" fill="#b8b2a6" font-family="Bodoni Moda, Georgia, serif" font-style="italic" font-size="19">F\u2032</text>' +
    '<g class="flamme-feu"><g transform="translate(165 54) scale(.8)">' +
      chemins.map((d, i) => '<path class="flamme-langue l' + (i + 1) + '" d="' + d + '" fill="' + c.langues[i] + '"/>').join("") + '</g>' +
      [[200, 70, 1.6, -6], [210, 74, 1.3, 7], [205, 66, 1.1, -2]].map(([x, y, r, dx], i) =>
        '<circle class="flamme-etincelle e' + (i + 1) + '" style="--dx:' + dx + 'px" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c.etincelle + '"/>').join("") +
    '</g></svg>';
}
// L'écran de la série se montre une fois par jour, à la fin de la série qui fait atteindre l'objectif du jour
// (c'est ce jour-là que la série avance). Renvoie le rythme du jour, ou null.
function flammeDuJour() {
  const r = calculerRythme();
  if (!r.aujourdhui.atteint || r.serie < 1) return null;
  return lireFlamme().vu === rythmeCle(rythmeMidi(0)) ? null : r;
}
function noterFlammeVue() { ecrireFlamme(Object.assign(lireFlamme(), { vu: rythmeCle(rythmeMidi(0)) })); }
// Le petit mot sous la semaine : la pause qui a gardé la série, ou la règle de la pause pour les débutants
function phrasePauseFlamme(r) {
  const pause = (r.fenetre || r.semaine).filter(j => j.etat === "pause" && j.dansSerie).pop();   // le jour de pause visible dans la rangée
  if (pause) return (pause.k === rythmeCle(rythmeMidi(-1)) ? "Hier" : pause.nom.charAt(0).toUpperCase() + pause.nom.slice(1)) + ", ta pause de la semaine a gardé ta série.";
  if (r.serie <= 2) return "Un jour sans révision par semaine ne casse pas ta série.";
  return "";
}

// ---------------- Ce que dit le compagnon dans sa bulle (chantier des bulles, validé par David le 10 déc. 2026) ----------------
// TOUTES les phrases sont ici, à modifier librement (brouillon du coordinateur, pas encore relu par David :
// notes/coordination/phrases-diosl-bulles.md). Une version tirée au hasard, jamais la même deux fois de suite.
// Repères remplacés au moment de parler : {n} bonnes réponses, {total} questions, {theme} thème de la série,
// {faible} thème le plus raté de la série, {jours} jours d'affilée, {objectif} questions par jour.
// Une version dont un repère manque (pas de thème le plus raté, par exemple) n'est pas tirée.
// {, pseudo} : le pseudo du profil précédé d'une virgule (« 10 sur 10, Léa. »), ou rien s'il n'y en a pas : la phrase
// reste alors sans nom. Seulement dans quelques versions, pour que le compagnon ne dise pas le nom à chaque fois.
const PHRASES_DIOSL = {
  // Fin de série (qcm.html), au-dessus du score
  "fin-tres-bien": [                 // 80 % et plus
    "{n} sur {total}. {theme}, c'est réglé pour aujourd'hui.",
    "{n} sur {total}. Je n'ai rien à redire, et pourtant j'aime bien redire.",
    "{n} sur {total}. Garde ce rythme, le jury ne verra rien venir.",
    "{n} sur {total}{, pseudo}. Tes réponses sont plus nettes que mes verres."
  ],
  "fin-moyen": [                     // 50 à 79 %
    "{n} sur {total}. Il reste {faible} à revoir, le reste tient.",
    "{n} sur {total}. Les ratées reviendront dans À revoir, on les aura.",
    "{n} sur {total}. Une deuxième série et ça passe au-dessus de 8.",
    "{n} sur {total}. Pas mal{, pseudo}. {faible} mérite encore un tour."
  ],
  "fin-difficile": [                 // moins de 50 %
    "{n} sur {total}. {theme} est dur, c'est pour ça qu'il tombe au BTS.",
    "{n} sur {total}. Lis les corrections une fois, puis on recommence.",
    "{n} sur {total}. Mieux vaut rater ici qu'en mai.",
    "{n} sur {total}. Les ratées reviennent dans À revoir : rien n'est perdu."
  ],
  // Accueil : la première visite de la journée
  "accueil": [
    "Te revoilà{, pseudo}. On reprend où tu t'étais arrêté ?",
    "Une série de {objectif} et ta flamme tient un jour de plus.",
    "{?ratees}J'ai gardé tes questions ratées au chaud. On y va ?",
    "Dix minutes aujourd'hui, c'est déjà dix de plus que le jury."
  ],
  // Accueil : une seule fois, à la première visite après la sortie du 19 décembre (SORTIE_FLAMME)
  "annonce-flamme": ["Le site a changé : ta série a maintenant sa flamme."],
  // Écran de la flamme : les paliers
  "flamme-3": ["3 jours d'affilée{, pseudo}. C'est comme ça que ça rentre.", "3 jours. Ta flamme commence à chauffer."],
  "flamme-7": ["Une semaine sans rater un jour{, pseudo}. Note-le quelque part.", "7 jours d'affilée. Même mon cristallin est impressionné."],
  "flamme-30": ["30 jours{, pseudo}. Un mois entier, ça se voit dans tes résultats.", "Un mois d'affilée. Le BTS a du souci à se faire."],
  "flamme-100": ["100 jours d'affilée{, pseudo}. Je n'ai plus rien à t'apprendre, ou presque."],
  // La série s'est cassée (sans reproche) : sur l'accueil, et sur l'écran de la flamme quand elle repart à 1
  "serie-cassee": [
    "Ta série repart à 1. On s'y remet ?",
    "Hier, pas de révision. Aujourd'hui compte autant.",
    "Ta flamme est repartie de zéro. Les questions, elles, sont toujours là.",
    "Un jour de pause, ça arrive. On recommence ?"
  ]
};
const PALIERS_FLAMME = [3, 7, 30, 100];
const SORTIE_FLAMME = "2026-12-19";          // l'annonce de la flamme : seulement pour qui révisait avant, pendant un mois
// localStorage « bulles » : { der: { situation: dernière version dite }, accueil: jour de la dernière phrase d'accueil, annonce: 1 }
function lireBulles() { return typeof Coffre !== "undefined" ? Coffre.lireJson("bulles") : {}; }
function ecrireBulles(b) { if (typeof Coffre !== "undefined") Coffre.ecrireJson("bulles", b); }
// La phrase d'une situation, repères remplacés ; null si aucune version n'a tous ses repères
function phraseDioSL(situation, valeurs) {
  valeurs = valeurs || {};
  const versions = (PHRASES_DIOSL[situation] || []).map((t, i) => [t, i])
    .filter(([t]) => (t.match(/\{\w+\}/g) || []).every(r => { const v = valeurs[r.slice(1, -1)]; return v !== undefined && v !== null && v !== ""; }))
    // {?nom} : version dite seulement si nom est vrai (« questions ratées au chaud » : seulement s'il y en a)
    .filter(([t]) => (t.match(/\{\?\w+\}/g) || []).every(r => !!valeurs[r.slice(2, -1)]))
    // Licence pro : ni BTS, ni jury, ni mois de mai ; « au-dessus de 8 » seulement pour une série de 10
    .filter(([t]) => !COTE_LICENCE || (!/BTS|jury|en mai/.test(t) && (valeurs.total === 10 || !t.includes("au-dessus de 8"))));
  if (!versions.length) return null;
  const b = lireBulles(), der = (b.der || {})[situation];
  const possibles = versions.length > 1 ? versions.filter(([, i]) => i !== der) : versions;
  const [texte, i] = possibles[Math.floor(Math.random() * possibles.length)];
  ecrireBulles(Object.assign(b, { der: Object.assign({}, b.der, { [situation]: i }) }));
  const pseudo = pseudoBulle();
  return texte.replace(/\{\?\w+\}/g, "").replace(/\{, pseudo\}/g, pseudo ? ", " + pseudo : "").replace(/\{(\w+)\}/g, (m, k) => String(valeurs[k]));
}
// Le pseudo du profil pour les bulles ({, pseudo}) et les titres de l'accueil, ou "" (rangé par l'écran « Comment je
// t'appelle ? » de qcm.html, ou le profil). Affiché avec une majuscule au début (« david » → « David ») ; le pseudo
// enregistré ne change pas (David, 13 déc. 2026).
function pseudoBulle() {
  try {
    const p = typeof lireProfil === "function" ? String(lireProfil().pseudo || "").trim() : "";
    return p ? p.charAt(0).toLocaleUpperCase("fr") + p.slice(1) : "";
  } catch (e) { return ""; }
}
// La bulle de l'écran de la séance du jour : une phrase courte, qui dit ce que « Continuer » va faire
function phraseCourteSeance() {
  const r = calculerRythme(), a = r.aujourdhui, reste = Math.max(1, a.objectif - a.n);
  let dues = 0;
  try { dues = COTE_LICENCE ? Licence.aRevoir().length : typeof questionsARevoir === "function" ? questionsARevoir().length : 0; } catch (e) {}
  if (a.n > 0) return "Encore " + reste + (reste > 1 ? " questions" : " question") + " et ta séance est faite.";
  if (dues) return dues > reste ? "On commence par tes questions à revoir." : dues > 1 ? "J'ai glissé tes " + dues + " questions à revoir dedans." : "J'ai glissé ta question à revoir dedans.";
  return reste + " questions et ta flamme " + (r.serie > 0 ? "tient." : "s'allume.");
}
// La phrase de l'accueil : une seule fois par jour (null ensuite). L'annonce de la flamme passe d'abord, une seule fois ;
// une série cassée a sa phrase sans reproche.
// court = vrai (écran de la séance du jour) : une phrase est toujours dite, courte (phraseCourteSeance), sauf les deux
// annonces de la première visite du jour (la flamme du 19 décembre, la série qui repart).
function phraseAccueilDuJour(court) {
  const auj = rythmeCle(rythmeMidi(0)), b = lireBulles();
  if (b.accueil === auj) return court ? phraseCourteSeance() : null;
  ecrireBulles(Object.assign(b, { accueil: auj }));
  const r = calculerRythme(), jours = reponsesParJour();
  const fin = rythmeMidi(0); fin.setMonth(fin.getMonth() - 1);
  if (!b.annonce && auj >= SORTIE_FLAMME && rythmeCle(fin) < SORTIE_FLAMME && Object.keys(jours).some(k => k < SORTIE_FLAMME)) {
    ecrireBulles(Object.assign(lireBulles(), { annonce: 1 }));
    return phraseDioSL("annonce-flamme");
  }
  if (r.repart) return phraseDioSL("serie-cassee");
  if (court) return phraseCourteSeance();
  let ratees = 0;
  try { ratees = COTE_LICENCE ? Licence.aRevoir().length : typeof nombreARevoir === "function" ? nombreARevoir() : 0; } catch (e) {}
  return phraseDioSL("accueil", { objectif: lireObjectif() || OBJECTIFS[1], ratees });
}
// La phrase de l'écran de la flamme : un palier (3, 7, 30, 100 jours), ou la série qui repart ; sinon null
function phraseFlamme(r) {
  if (PALIERS_FLAMME.includes(r.serie)) return phraseDioSL("flamme-" + r.serie, { jours: r.serie });
  if (r.repartie) return phraseDioSL("serie-cassee");
  return null;
}
// La phrase de la fin de série, selon le score (80 % et plus, 50 à 79 %, moins de 50 %).
// faible : le thème le plus raté de la série (facultatif) ; theme : le thème de la série (facultatif).
function phraseFinSerie(n, total, theme, faible) {
  if (!(total > 0)) return null;
  const p = n / total, situation = p >= 0.8 ? "fin-tres-bien" : p >= 0.5 ? "fin-moyen" : "fin-difficile";
  return phraseDioSL(situation, { n, total, theme, faible });
}
// Le compagnon choisi qui parle dans sa bulle : son dessin animé s'il est chargé sur la page (DioSL, Linouche, personnages
// ronds), sinon son image ; la bulle s'écrit alors mot à mot sans bouche qui bouge (tout d'un coup si l'élève coupe les
// animations). Renvoie le dessin animé (ou null). place : où poser le personnage ; bulle : le <p class="bulle-diosl">.
function parlerCompagnon(place, bulle, texte, pose) {
  const qui = typeof compagnon === "function" ? compagnon() : null;
  let d = null;
  if (!qui && window.DioSL) d = DioSL.creer(place, { bulle });
  else if (qui === "renarde" && window.Linouche) d = Linouche.creer(place, { bulle });
  else if (qui && window.Compagnons && Compagnons.existe(qui)) d = Compagnons.creer(qui, place, { bulle });
  if (d) { d.dire(texte); d.tic(true); return d; }
  const img = Object.assign(document.createElement("img"), { alt: "", width: 120, height: 132 });
  montrerCompagnon(img, pose || "bouche-ouverte");
  place.appendChild(img);
  const phrase = Object.assign(document.createElement("span"), { className: "bulle-texte" });
  String(texte).split(" ").forEach((m, i) => { if (i) phrase.append(" "); phrase.appendChild(Object.assign(document.createElement("span"), { className: "mot", textContent: m })); });
  bulle.replaceChildren(phrase);
  const mots = [...phrase.children], calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    bulle.classList.add("vue");
    if (calme) { mots.forEach(m => m.classList.add("dit")); return; }
    let i = 0;
    const minuteur = setInterval(() => { if (i < mots.length) mots[i++].classList.add("dit"); else clearInterval(minuteur); }, 230);
  }, calme ? 0 : 300);
  return null;
}
// Un toucher sur une bulle qui s'écrit : toute la phrase d'un coup (la bouche finit sa phrase, sans la retarder)
document.addEventListener("click", e => {
  const bulle = e.target.closest && e.target.closest(".bulle-diosl");
  if (bulle) bulle.querySelectorAll(".mot:not(.dit)").forEach(m => m.classList.add("dit"));
});
// L'accueil (index.html) : la phrase du jour, en haut de l'écran de la séance du jour s'il est là, sinon du haut de page
function afficherBulleAccueil() {
  const ecranJour = document.documentElement.dataset.accueil === "jour" ? document.getElementById("ecran-jour") : null;
  // Dans la salle (index.html) : le compagnon est à gauche de la planche, sa bulle au-dessus de lui (à côté, au téléphone)
  const place = document.getElementById("salle-gauche"), bulle = document.getElementById("salle-bulle");
  // Pas pour le nouvel élève (le démarrage le présente) ni pour qui n'a encore jamais répondu
  if (!place || !bulle || !bulle.hidden || document.documentElement.dataset.accueil === "premier" || !(COTE_LICENCE ? Licence.commence() : Object.keys(reponsesParJour()).length)) return;
  const texte = phraseAccueilDuJour(!!ecranJour);
  if (!texte) return;
  bulle.hidden = false;
  document.getElementById("salle").classList.add("avec-bulle");
  place.replaceChildren();                                  // un seul personnage : celui qui parle
  parlerCompagnon(place, bulle, texte, "clin-doeil");
}

// ---------------- Missions du jour ----------------
// Trois petites missions, les mêmes chaque jour, un étui surprise au bout de chacune (24 déc. 2026 ; « Récite
// 2 définitions » retirée le même jour). Combien il en faut et où en est l'élève : etuis.js (CIBLES, comptesDuJour).
const ICONES_MISSION = { juste: "qcm", atelier: COTE_LICENCE ? "photos" : "traces", affilee: "flamme", fait: "valide" };   // dessins : .d-… (style.css, licence-onglets.css)
function missionsDuJour() {
  if (typeof Etuis === "undefined") return [];
  const n = Etuis.comptesDuJour(), cible = Etuis.CIBLES;
  const toutes = [
    // lien : où mène la ligne (demandé par David le 11 déc. 2026) ; va : ce que le lecteur d'écran en dit
    { id: "juste", texte: "Réponds juste à " + cible.juste + " questions", lien: PAGE_SEANCE + "#seance", va: "lance une série de questions" },
    COTE_LICENCE ? { id: "atelier", texte: "Finis une série de photos", lien: PAGE_SEANCE + "#vimoc", va: "lance une série de photos" }
      : { id: "atelier", texte: "Réussis 1 niveau de l'Atelier", lien: "traces.html#suivant", va: "ouvre ton prochain niveau de l'Atelier" },
    { id: "affilee", texte: cible.affilee + " bonnes réponses d'affilée", lien: PAGE_SEANCE + "#seance", va: "lance une série de questions" }
  ];
  return toutes.map(x => Object.assign(x, { n: n[x.id], cible: cible[x.id], faite: n[x.id] >= cible[x.id] }));
}
// Le bloc « Missions du jour » (accueil et écran de la flamme). options.aide : la petite phrase sous le titre.
// Où en était chaque mission la dernière fois qu'elle a été montrée dans cet onglet, aujourd'hui (sessionStorage)
function missionsVues() {
  try { const v = JSON.parse(sessionStorage.getItem("missions-vues") || "{}"); return v && v.le === jourLocal() && v.n ? v.n : {}; } catch (e) { return {}; }
}
function creerMissions(options) {
  options = options || {};
  const liste = missionsDuJour(), toutesFaites = liste.every(x => x.faite);
  const sec = document.createElement("section");
  sec.className = "missions";
  if (!liste.length) { sec.hidden = true; return sec; }
  sec.setAttribute("aria-labelledby", "titre-missions");
  sec.innerHTML = '<h2 id="titre-missions"></h2><p class="missions-aide"></p><ol></ol>';
  sec.querySelector("h2").textContent = toutesFaites ? "Missions du jour : toutes faites" : "Missions du jour";
  const aide = toutesFaites ? "Reviens demain pour les suivantes." : options.aide || "";
  if (aide) sec.querySelector(".missions-aide").textContent = aide; else sec.querySelector(".missions-aide").remove();
  const vues = missionsVues();
  liste.forEach(x => {
    const li = document.createElement("li");
    if (x.faite) li.className = "faite";
    // La ligne est un lien, même la mission faite (discrète) ; au bout, l'étui qu'elle donne (Etuis.bouton) : à gagner, à ouvrir, déjà ouvert
    const corps = document.createElement(x.lien ? "a" : "div");
    corps.className = "mission";
    if (x.lien) corps.href = x.lien;
    const n = Math.min(x.n, x.cible);
    corps.innerHTML = '<span class="m-ico dessin d-' + ICONES_MISSION[x.faite ? "fait" : x.id] + '" aria-hidden="true"></span>' +
      '<span class="m-texte"></span><span class="m-compte" aria-hidden="true"></span>' +
      '<span class="m-barre" aria-hidden="true"><i></i></span>';
    corps.querySelector(".m-texte").textContent = x.texte;
    corps.querySelector(".m-texte").appendChild(Object.assign(document.createElement("span"), { className: "visuellement-cache",
      textContent: (x.faite ? " : faite" : " : " + n + " sur " + x.cible) + (x.va ? ". " + x.va.charAt(0).toUpperCase() + x.va.slice(1) + "." : "") }));
    corps.querySelector(".m-compte").textContent = n + "/" + x.cible;
    // De retour sur la page : la barre repart de ce que l'élève avait vu et se remplit sous ses yeux ; une mission finie
    // entre-temps s'allume (missionsVues, dans cet onglet seulement). À la première visite, rien ne bouge.
    const barre = corps.querySelector(".m-barre i"), avant = vues[x.id];
    barre.style.width = Math.round(n / x.cible * 100) + "%";
    if (avant < n) {
      barre.style.setProperty("--avant", Math.round(avant / x.cible * 100) + "%");
      li.classList.add("avance");
      if (x.faite) li.classList.add("vient-de-finir");
    }
    vues[x.id] = n;
    li.append(corps, Etuis.bouton(jourLocal() + "/" + x.id));
    sec.querySelector("ol").appendChild(li);
  });
  try { sessionStorage.setItem("missions-vues", JSON.stringify({ le: jourLocal(), n: vues })); } catch (e) {}
  return sec;
}

// ---------------- Objectif de série (7, 14 ou 30 jours d'affilée) ----------------
// Choisi sur l'écran de la flamme, gardé sur cet appareil (localStorage « objectif-serie » = { j, le }).
const OBJECTIFS_SERIE = [7, 14, 30];
function lireObjectifSerie() { const o = Coffre.lireJson("objectif-serie"); return OBJECTIFS_SERIE.includes(o.j) ? o.j : 0; }
function choisirObjectifSerie(j) { Coffre.ecrireJson("objectif-serie", { j, le: jourLocal() }); }
// Le bloc de l'écran de la flamme : le choix (rien de choisi, objectif atteint, ou « Changer »), sinon la barre
function creerObjectifSerie(n, changer) {
  const obj = lireObjectifSerie(), atteint = obj && n >= obj;
  const plusGrands = OBJECTIFS_SERIE.filter(j => j > (atteint ? obj : 0) && (changer || !obj || atteint || j !== obj));
  const bloc = document.createElement(obj && !atteint && !changer ? "div" : "fieldset");
  bloc.className = "objectif-serie";
  const refaire = (ch, focus) => {
    const nouveau = creerObjectifSerie(n, ch);
    bloc.replaceWith(nouveau);
    const cible = nouveau.querySelector(focus);
    if (cible) cible.focus({ preventScroll: true });
  };
  if (bloc.tagName === "DIV") {
    const reste = obj - n;
    bloc.innerHTML = '<div class="obj-ligne"><strong></strong><span></span></div><div class="obj-barre" aria-hidden="true"><i></i></div>' +
      '<button type="button" class="bouton-discret obj-changer">Changer d\'objectif</button>';
    bloc.querySelector("strong").textContent = "Objectif : " + obj + " jours";
    bloc.querySelector(".obj-ligne span").textContent = "encore " + reste + (reste > 1 ? " jours" : " jour");
    const barre = bloc.querySelector(".obj-barre");
    barre.querySelector("i").style.width = Math.round(n / obj * 100) + "%";
    if (obj <= 14) for (let k = 1; k < obj; k++) barre.insertAdjacentHTML("beforeend", '<b style="left:' + (k / obj * 100) + '%"></b>');
    bloc.querySelector(".obj-changer").addEventListener("click", () => refaire(true, "input"));
    return bloc;
  }
  if (atteint && !plusGrands.length) {
    bloc.innerHTML = '<legend></legend><p></p>';
    bloc.querySelector("legend").textContent = "Objectif atteint : " + obj + " jours";
    bloc.querySelector("p").textContent = "Tu as tenu " + n + " jours d'affilée. Garde ta flamme allumée.";
    return bloc;
  }
  bloc.innerHTML = '<legend></legend><p></p><div class="choix-obj"></div>';
  bloc.querySelector("legend").textContent = atteint ? "Objectif atteint : " + obj + " jours" : "Ton objectif de série";
  bloc.querySelector("p").textContent = atteint ? "Un nouvel objectif ?" : "Combien de jours d'affilée veux-tu tenir ?";
  (atteint ? plusGrands : OBJECTIFS_SERIE).forEach(j => {
    const l = document.createElement("label");
    l.innerHTML = '<input type="radio" name="objectif-serie" class="visuellement-cache"><span></span>';
    l.querySelector("input").value = j;
    l.querySelector("input").checked = j === obj && !atteint;
    l.querySelector("span").innerHTML = j + "<small>jours</small>";
    l.querySelector("input").addEventListener("change", () => { choisirObjectifSerie(j); refaire(false, ".obj-changer"); });
    bloc.querySelector(".choix-obj").appendChild(l);
  });
  return bloc;
}

// ---------------- Reprendre la dernière série du QCM ----------------
// qcm.html garde la série par thème, le cas ou l'entraînement laissé en cours (localStorage « reprise »,
// même contenu que la place gardée pour l'onglet, avec l'épreuve, le titre et l'heure). L'accueil le propose 7 jours.
function lireReprise() {
  const p = COTE_LICENCE ? Licence.lire().enCours || {} : Coffre.lireJson("reprise");
  if (!p.adresse || !Array.isArray(p.ids) || !(p.numero > 0) || p.numero >= p.ids.length) return null;
  if (!(Date.now() - (p.t || 0) < 7 * 86400000)) return null;
  return p;
}
function creerCarteReprise() {
  const p = lireReprise();
  if (!p) return null;
  const a = document.createElement("a");
  a.className = "reprise";
  a.href = PAGE_SEANCE + p.adresse;
  if (p.epreuve) a.dataset.epreuve = p.epreuve;
  const m = MATIERES_SEANCE.find(x => x[0] === p.epreuve);
  const le = new Date(p.t); le.setHours(12, 0, 0, 0);
  const ecart = Math.round((rythmeMidi(0) - le) / 86400000), ou = (p.photos ? "photo " : "question ") + (p.numero + 1) + " sur " + p.ids.length;
  const quand = ecart <= 0 ? "tout à l'heure" : ecart === 1 ? "hier" : "il y a " + ecart + " jours";
  a.innerHTML = '<span class="reprise-texte"><small></small><strong></strong><span class="reprise-ou"></span></span><span class="reprise-bouton" aria-hidden="true">Reprendre</span>' +
    '<span class="reprise-barre" aria-hidden="true"><i></i></span>';
  a.querySelector("small").textContent = "Tu t'étais arrêté ici, " + quand;
  a.querySelector("strong").textContent = p.titre || "Ta série";
  a.querySelector(".reprise-ou").textContent = (m ? m[1] + " · " : "") + ou;
  a.querySelector(".reprise-barre i").style.width = Math.round(p.numero / p.ids.length * 100) + "%";
  a.setAttribute("aria-label", "Reprendre " + (p.titre || "ta série") + (m ? ", " + m[2] : "") + ", " + ou);
  return a;
}

// Pour le bilan d'une série du QCM : où en est l'objectif du jour (null si aucun objectif choisi).
// La série reste fondée sur l'effort ; le nombre de justes est toujours écrit à côté.
function etatObjectifDuJour() {
  if (!lireObjectif()) return null;
  const r = calculerRythme(), a = r.aujourdhui;
  if (a.atteint) return { atteint: true, faux: a.faux, texte: "Objectif du jour atteint\u00a0: " + phraseResultatJour(a) + (r.serie > 1 ? ". " + r.serie + " jours de suite" : "") };
  return { atteint: false, faux: a.faux, texte: "Objectif du jour\u00a0: " + a.n + " / " + a.objectif + (a.n ? " (" + a.justes + (a.justes > 1 ? " justes)" : " juste)") : "") };
}

// Les séances courtes du QCM : les questions à revoir d'abord, puis des questions jamais faites des
// notions les plus rentables (ordre de l'Essentiel, les plus faciles d'abord), puis les ratées.
// Ni entraînement, ni cas. « 5 minutes » = 5 questions ; « séance du jour » = ce qui manque pour l'objectif.
// matiere (facultatif, "U42"…) : la séance ne prend que des questions de cette matière, dans le même ordre.
const RANG_DIFFICULTE = { facile: 0, moyen: 1, difficile: 2 };
function rangDifficulte(q) { return q.difficulte in RANG_DIFFICULTE ? RANG_DIFFICULTE[q.difficulte] : 1; }
function melangerListe(liste) {
  const c = liste.slice();
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
function questionsSeance(taille, matiere) {
  if (typeof QUESTIONS === "undefined") return [];
  const prog = lireProgression();
  const choisies = [], deja = new Set();
  const prendre = liste => {
    for (const q of liste) {
      if (choisies.length >= taille) return;
      const id = idQuestion(q);
      if (!deja.has(id)) { deja.add(id); choisies.push(q); }
    }
  };
  const parDifficulte = liste => melangerListe(liste).sort((a, b) => rangDifficulte(a) - rangDifficulte(b));
  const deLaMatiere = q => !matiere || q.epreuve === matiere;
  const base = Catalogue.ordinaires(matiere || undefined);
  prendre(melangerListe(questionsARevoir().filter(deLaMatiere)));
  const jamais = base.filter(q => prog[idQuestion(q)] === undefined);
  // « Mon plan » (pas de matière choisie) : les thèmes de la semaine, celui du jour d'abord (voir planDeLaSemaine).
  // Loin des écrits, les questions jamais faites d'abord ; près des écrits, les ratées d'abord.
  if (!matiere && planVisible()) {
    const plan = planDeLaSemaine();
    if (plan && plan.themes.length) {
      // Le thème du jour prend au plus 60 % de la séance, puis les deux autres, puis encore le thème du jour s'il en faut
      const faiblesDabord = plan.phase === "faibles" || plan.phase === "fin";
      const ordre = themesDansLOrdreDuJour(plan);
      const duTheme = t => {
        const qs = base.filter(q => q.epreuve === t.e && q.theme === t.t);
        const neuves = parDifficulte(qs.filter(q => prog[idQuestion(q)] === undefined));
        const ratees = melangerListe(qs.filter(q => prog[idQuestion(q)] === 0));
        return faiblesDabord ? ratees.concat(neuves) : neuves.concat(ratees);
      };
      const part = Math.max(choisies.length + 1, choisies.length + Math.ceil(taille * 0.6));
      prendre(duTheme(ordre[0]).slice(0, Math.max(0, Math.min(taille, part) - choisies.length)));
      ordre.slice(1).concat(ordre[0]).forEach(t => prendre(duTheme(t)));
    }
  }
  if (typeof ESSENTIEL !== "undefined") ESSENTIEL.forEach(n => prendre(parDifficulte(jamais.filter(q => q.epreuve === n.epreuve && q.theme === n.theme))));
  prendre(parDifficulte(jamais));
  prendre(melangerListe(base.filter(q => prog[idQuestion(q)] === 0)));
  prendre(melangerListe(base));
  return choisies;
}
function questionsCinqMinutes(matiere) { return questionsSeance(TAILLE_CINQ_MINUTES, matiere); }

// La séance du jour : ce qui manque pour atteindre l'objectif (0 s'il est atteint : on propose alors 5 minutes de plus)
function tailleSeanceDuJour() {
  const a = calculerRythme().aujourdhui;
  return a.atteint ? 0 : Math.max(1, a.objectif - a.n);
}
function questionsSeanceDuJour(matiere) {
  return questionsSeance(tailleSeanceDuJour() || TAILLE_CINQ_MINUTES, matiere);
}
// « Passer pour aujourd'hui » : localStorage « seance-passee » = "AAAA-MM-JJ" (le jour passé ; sans effet dès le lendemain).
// Rien d'autre ne change : le jour compte comme un jour sans révision (un par semaine est pardonné).
function seancePassee() {
  try { return localStorage.getItem("seance-passee") === rythmeCle(rythmeMidi(0)); } catch (e) { return false; }
}
function passerSeance(oui) {
  try { if (oui) localStorage.setItem("seance-passee", rythmeCle(rythmeMidi(0))); else localStorage.removeItem("seance-passee"); } catch (e) {}
  if (oui) window.compter?.("seance-passee", "Séance du jour passée");   // stats anonymes (compter.js)
}

// Ce qu'il y a dans une séance, pour l'annoncer
function compositionSeance(liste) {
  const prog = lireProgression(), dues = questionsARevoir();
  const aRevoir = liste.filter(q => dues.includes(q)).length;
  const nouvelles = liste.filter(q => !dues.includes(q) && prog[idQuestion(q)] === undefined);
  const ratees = liste.filter(q => !dues.includes(q) && prog[idQuestion(q)] === 0).length;
  return { aRevoir, nouvelles: nouvelles.length, ratees, autres: liste.length - aRevoir - nouvelles.length - ratees, themes: [...new Set(nouvelles.map(q => q.theme))] };
}
// « 2 à revoir aujourd'hui, 3 jamais faites »
function phraseComposition(c) {
  const parts = [];
  if (c.aRevoir) parts.push(c.aRevoir + " à revoir aujourd'hui");
  if (c.nouvelles) parts.push(c.nouvelles + (c.nouvelles > 1 ? " jamais faites" : " jamais faite"));
  if (c.ratees) parts.push(c.ratees + " à retravailler");
  if (c.autres) parts.push(c.autres + (c.autres > 1 ? " déjà réussies" : " déjà réussie"));
  return parts.join(", ");
}
// Les cinq questions de la première ouverture : faciles (champ difficulte), à choix (pas de calcul à taper),
// d'abord une notion de l'Essentiel par épreuve (l'élève voit tout le BTS), puis les notions suivantes.
// matiere (facultatif) : cinq questions faciles de cette matière seulement, une par notion de l'Essentiel d'abord.
function questionsPremiersPas(matiere) {
  if (typeof QUESTIONS === "undefined" || typeof ESSENTIEL === "undefined") return [];
  const prog = lireProgression();
  const faciles = Catalogue.ordinaires(matiere || undefined).filter(q => !q.type && q.difficulte === "facile" && prog[idQuestion(q)] === undefined);
  const choisies = [], epreuves = new Set(), notions = new Set();
  const prendre = n => {
    const q = melangerListe(faciles.filter(x => x.epreuve === n.epreuve && x.theme === n.theme))[0];
    if (!q) return;
    choisies.push(q);
    epreuves.add(n.epreuve);
    notions.add(n.epreuve + "/" + n.theme);
  };
  // Toutes les matières : on commence par l'épreuve qui pèse le plus (U5, U3, U42, U43, puis U41)
  const rang = n => { const i = MATIERES_SEANCE.findIndex(m => m[0] === n.epreuve); return i < 0 ? 99 : i; };
  const notionsDansLOrdre = ESSENTIEL.map((n, i) => [n, i]).sort((x, y) => rang(x[0]) - rang(y[0]) || x[1] - y[1]).map(x => x[0]);
  notionsDansLOrdre.forEach(n => { if (choisies.length < TAILLE_CINQ_MINUTES && !epreuves.has(n.epreuve)) prendre(n); });
  notionsDansLOrdre.forEach(n => { if (choisies.length < TAILLE_CINQ_MINUTES && !notions.has(n.epreuve + "/" + n.theme)) prendre(n); });
  if (matiere) {
    // Pas assez de notions essentielles dans la matière : d'autres questions faciles, puis la séance ordinaire de la matière
    const completer = liste => liste.forEach(q => { if (choisies.length < TAILLE_CINQ_MINUTES && !choisies.includes(q)) choisies.push(q); });
    completer(melangerListe(faciles));
    completer(questionsCinqMinutes(matiere));
    return choisies;
  }
  return choisies.length ? choisies : questionsCinqMinutes();
}

// ---------------- Ce que dit le compagnon : le travail fait, sans « Bravo ! » ----------------
// Dernier jour de révision avant aujourd'hui, et l'effort des 7 derniers jours (aujourd'hui compris).
// « Rattrapée » = une question ratée, réussie le jour où elle revenait dans « À revoir » (revisions.t).
function bilanRecent() {
  const jours = reponsesParJour();
  const auj = rythmeCle(rythmeMidi(0)), debut7 = rythmeCle(rythmeMidi(-6));
  const avant = Object.keys(jours).filter(k => k < auj && jours[k].n > 0).sort();
  const dernier = avant.length ? avant[avant.length - 1] : null;
  const jours7 = Object.keys(jours).filter(k => k >= debut7 && k <= auj && jours[k].n > 0);
  const depuis = rythmeMidi(-6);
  depuis.setHours(0, 0, 0, 0);
  const revisions = typeof lireRevisions === "function" ? lireRevisions() : {};
  let rattrapees = 0;
  (typeof QUESTIONS === "undefined" ? [] : QUESTIONS).forEach(q => {
    const e = revisions[idQuestion(q)];
    if (e && Number(e.t) >= depuis.getTime() && (e.j === "" || e.n >= 1)) rattrapees++;
  });
  return {
    dernier, nDernier: dernier ? jours[dernier].n : 0,
    total7: jours7.reduce((s, k) => s + jours[k].n, 0), joursActifs7: jours7.length, rattrapees
  };
}

// Une ou deux phrases et la pose du compagnon (null : rien à dire, la carte n'affiche pas de message)
function messageCompagnon(r) {
  const b = bilanRecent(), phrases = [];
  if (b.dernier) {
    const d = new Date(b.dernier + "T12:00:00");
    const ecart = Math.round((rythmeMidi(0) - d) / 864e5);
    const quand = ecart === 1 ? "Hier"
      : ecart < 7 ? "Dernière séance " + d.toLocaleDateString("fr-FR", { weekday: "long" })
      : "Dernière séance le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    phrases.push(quand + "\u00a0: " + b.nDernier + (b.nDernier > 1 ? " questions." : " question."));
  }
  if (b.rattrapees > 0) {
    phrases.push("En 7 jours, tu as rattrapé " + b.rattrapees + (b.rattrapees > 1 ? " questions que tu avais ratées." : " question que tu avais ratée."));
  } else if (b.joursActifs7 >= 2) {
    phrases.push("En 7 jours\u00a0: " + b.total7 + " questions sur " + b.joursActifs7 + " jours de révision.");
  }
  if (!phrases.length) return null;
  // Objectif atteint : il est content (pensif si la plupart des réponses du jour sont fausses) ; des questions attendent et rien n'est fait : il réfléchit ; sinon il accueille.
  // Jamais de pose « choqué » ici : le compagnon ne boude pas et ne fait pas de reproche.
  const pose = r.aujourdhui.atteint && !journeeDifficile(r.aujourdhui) ? "bouche-ouverte"
    : r.aujourdhui.atteint ? "pensif"
    : r.aujourdhui.n === 0 && typeof nombreARevoir === "function" && nombreARevoir() > 0 ? "pensif"
    : "clin-doeil";
  return { pose, phrases };
}

// ---------------- Rappel dans l'agenda : un fichier .ics fabriqué sur l'appareil ----------------
// Aucun serveur, rien n'est envoyé : l'agenda de l'élève garde le rappel, et il le supprime quand il veut.
// localStorage « rappel » = "18:00" : seulement pour préremplir l'heure et ne plus le proposer sur l'accueil.
const ADRESSE_CINQ_MINUTES = "https://opticonversion.fr/qcm.html#cinq-minutes";

function lireRappel() {
  try { const h = localStorage.getItem("rappel") || ""; return /^\d{2}:\d{2}$/.test(h) ? h : ""; } catch (e) { return ""; }
}
function heureLisible(h) {                   // "18:00" -> "18 h", "18:30" -> "18 h 30"
  const [hh, mm] = h.split(":");
  return Number(hh) + " h" + (mm === "00" ? "" : " " + mm);
}

// Un événement chaque jour à l'heure choisie (heure de l'appareil), avec une alerte à l'heure pile
function texteRappelIcs(heure, maintenant) {
  const [hh, mm] = heure.split(":").map(Number);
  const debut = new Date(maintenant);
  debut.setHours(hh, mm, 0, 0);
  if (debut <= maintenant) debut.setDate(debut.getDate() + 1);    // la prochaine fois que cette heure arrive
  const fin = new Date(debut.getTime() + 10 * 60000);
  const deux = n => String(n).padStart(2, "0");
  const local = x => "" + x.getFullYear() + deux(x.getMonth() + 1) + deux(x.getDate()) + "T" + deux(x.getHours()) + deux(x.getMinutes()) + "00";
  const utc = x => "" + x.getUTCFullYear() + deux(x.getUTCMonth() + 1) + deux(x.getUTCDate()) + "T" + deux(x.getUTCHours()) + deux(x.getUTCMinutes()) + deux(x.getUTCSeconds()) + "Z";
  const texte = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const titre = "Révision BTS OL\u00a0: 5 minutes";
  const lignes = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Opticonversion//Rappel de revision//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:rappel-" + maintenant.getTime().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + "@opticonversion.fr",
    "DTSTAMP:" + utc(maintenant),
    "DTSTART:" + local(debut),
    "DTEND:" + local(fin),
    "RRULE:FREQ=DAILY",
    "SUMMARY:" + texte(titre),
    "DESCRIPTION:" + texte("5 questions sur Opticonversion, celles à revoir d'abord\u00a0: " + ADRESSE_CINQ_MINUTES),
    "URL:" + ADRESSE_CINQ_MINUTES,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + texte(titre), "TRIGGER:PT0S", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ];
  return lignes.map(plierLigneIcs).join("\r\n") + "\r\n";
}
// Une ligne d'un fichier .ics fait au plus 75 octets : au-delà, elle continue sur la suivante après une espace
function plierLigneIcs(ligne) {
  const octets = c => (typeof TextEncoder !== "undefined" ? new TextEncoder().encode(c).length : unescape(encodeURIComponent(c)).length);
  let resultat = "", courant = "", taille = 0;
  for (const c of ligne) {
    const t = octets(c);
    if (taille + t > 75) { resultat += courant + "\r\n "; courant = ""; taille = 1; }
    courant += c;
    taille += t;
  }
  return resultat + courant;
}
function telechargerRappel(heure) {
  const blob = new Blob([texteRappelIcs(heure, new Date())], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "rappel-revision-opticonversion.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  try { localStorage.setItem("rappel", heure); } catch (e) {}
}

// Le bloc du profil : choisir l'heure, puis télécharger le rappel
function afficherRappel(el) {
  if (!el) return;
  const deja = lireRappel();
  el.innerHTML =
    '<h3 class="rappel-titre">Un rappel chaque jour</h3>' +
    "<p class=\"aide\">Ton agenda te prévient chaque jour à l'heure choisie, avec le lien vers 5 minutes de révision. " +
    "Le fichier est fabriqué sur ton appareil\u00a0: rien n'est envoyé, et tu supprimes le rappel quand tu veux dans ton agenda.</p>" +
    '<div class="rappel-ligne">' +
      '<label for="rappel-heure">Heure du rappel<input type="time" id="rappel-heure" step="300"></label>' +
      '<button type="button" class="bouton secondaire" id="rappel-bouton"><span class="ico i-calendrier" aria-hidden="true"></span>Ajouter à mon agenda</button>' +
    "</div>" +
    '<p class="aide rappel-etat" id="rappel-etat" role="status"></p>';
  const champ = el.querySelector("#rappel-heure"), etat = el.querySelector("#rappel-etat");
  champ.value = deja || "18:00";
  if (deja) etat.textContent = "Tu as déjà créé un rappel à " + heureLisible(deja) + ". Pour changer d'heure, crée-en un nouveau, puis supprime l'ancien dans ton agenda.";
  el.querySelector("#rappel-bouton").addEventListener("click", () => {
    const h = (champ.value || "").slice(0, 5);          // certains navigateurs ajoutent les secondes
    if (!/^\d{2}:\d{2}$/.test(h)) { etat.textContent = "Choisis d'abord une heure."; champ.focus(); return; }
    telechargerRappel(h);
    etat.textContent = "Fichier créé\u00a0: ouvre-le pour ajouter le rappel de " + heureLisible(h) + " à ton agenda.";
  });
}

// ---------------- Invitation à créer un compte (jamais obligatoire) ----------------
// L'élève essaie d'abord librement : rien avant sa première série terminée (bilan du QCM) ou avant
// un deuxième jour de révision. Ensuite, une proposition aux moments où il aurait quelque chose à
// perdre : « premiere » (premier contact), « serie3 » (3 jours de suite), « objectif » (objectif du
// jour atteint), « appli » (site ouvert depuis l'appli installée). Chaque moment au plus une fois,
// au plus une proposition par jour, jamais pendant une question (accueil et bilan seulement), plus
// rien une fois connecté (localStorage « compte-uid », écrit par compte.js) ni après 3 « Plus tard ».
// localStorage « invitation-compte » = { serieFinie, vus: { moment: "AAAA-MM-JJ" }, dernier, plusTard }
const CLE_INVITATION = "invitation-compte";
const PLUS_TARD_MAX = 3;

function lireInvitation() {
  try { return JSON.parse(localStorage.getItem(CLE_INVITATION) || "{}") || {}; } catch (e) { return {}; }
}
function ecrireInvitation(etat) {
  try { localStorage.setItem(CLE_INVITATION, JSON.stringify(etat)); } catch (e) {}
}
function noterSerieFinie() {                 // appelé au bilan de chaque série du QCM
  const etat = lireInvitation();
  if (!etat.serieFinie) { etat.serieFinie = true; ecrireInvitation(etat); }
}
function compteConnecte() {
  try { return !!localStorage.getItem("compte-uid"); } catch (e) { return false; }
}
function appliInstallee() {
  return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
}

// Le moment à saisir maintenant (null : rien à proposer). lieu : "accueil" ou "bilan"
function invitationDuMoment(lieu) {
  if (compteConnecte() || !invitationLibre("compte")) return null;
  const etat = lireInvitation(), vus = etat.vus || {};
  if ((etat.plusTard || 0) >= PLUS_TARD_MAX) return null;
  const auj = rythmeCle(rythmeMidi(0));
  if (etat.dernier === auj) return null;
  const jours = reponsesParJour();
  const jourAvant = Object.keys(jours).some(k => k < auj && jours[k].n > 0);
  if (!etat.serieFinie && !jourAvant && lieu !== "bilan") return null;
  const r = calculerRythme();
  const moments = [
    ["serie3", r.serie >= 3],
    ["objectif", lireObjectif() > 0 && r.aujourdhui.atteint],
    ["appli", appliInstallee()],
    ["premiere", !Object.keys(vus).length]
  ];
  const trouve = moments.find(([nom, vrai]) => vrai && !vus[nom]);
  return trouve ? { moment: trouve[0], serie: r.serie } : null;
}

// Le bloc de la proposition. avecCompagnon : sur l'accueil, le compagnon la dit (comme le récap) ;
// au bilan, le compagnon est déjà au-dessus. apresPlusTard : ce que la page fait une fois le bloc retiré.
function creerInvitationCompte(inv, avecCompagnon, apresPlusTard) {
  const creer = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  };
  const bloc = creer("div", avecCompagnon ? "jour-mot invitation-compte" : "invitation-compte invitation-bilan");
  bloc.id = "invitation-compte";
  bloc.setAttribute("role", "region");
  bloc.setAttribute("aria-label", "Créer ton compte");
  if (avecCompagnon) {
    const img = creer("img", "jour-compagnon");
    img.alt = "";
    img.width = 52;
    img.height = 52;
    const difficile = inv.moment === "objectif" && journeeDifficile(calculerRythme().aujourdhui);
    montrerCompagnon(img, (inv.moment === "serie3" || inv.moment === "objectif") && !difficile ? "bouche-ouverte" : "clin-doeil");
    bloc.appendChild(img);
  }
  const corps = creer("div", "invitation-texte");
  const message = creer("p", "jour-message");
  // L'objectif atteint et la série sont déjà écrits juste à côté (carte, médailles du bilan) : pas de redite
  if (inv.moment === "appli") message.appendChild(creer("span", "invitation-fait", "L'appli est installée."));
  message.appendChild(creer("span", "invitation-raison", "Garde ta série " + (inv.moment === "serie3" ? "de " + inv.serie + " jours" : "de jours") +
    " et ta progression, même si tu changes de téléphone."));
  const detail = creer("p", "invitation-detail");
  detail.append("Un compte gratuit, avec Google ou ton ", creer("span", "insecable", "e-mail"), ". Tu peux le supprimer en un clic.");
  const actions = creer("div", "invitation-actions");
  const creerCompte = creer("a", "bouton secondaire", "Créer mon compte");
  creerCompte.href = "compte.html#creer-compte";
  const plusTard = creer("button", "bouton-discret", "Plus tard");
  plusTard.type = "button";
  plusTard.addEventListener("click", () => {
    noterPlusTard();
    bloc.remove();
    if (apresPlusTard) apresPlusTard();
  });
  actions.append(creerCompte, plusTard);
  corps.append(message, detail, actions);
  bloc.appendChild(corps);

  noterInvitationMontree(inv.moment);
  return bloc;
}
// Montrée = ce moment est passé, et c'est la proposition du jour (aussi « Garde ta série », fin de la première série du QCM)
function noterInvitationMontree(moment) {
  const etat = lireInvitation(), auj = rythmeCle(rythmeMidi(0));
  etat.vus = etat.vus || {};
  etat.vus[moment] = auj;
  if (!etat.vus.premiere) etat.vus.premiere = auj;   // le premier contact est fait, quel que soit le moment
  etat.dernier = auj;
  ecrireInvitation(etat);
  reserverInvitation("compte");
}
function noterPlusTard() {
  const etat = lireInvitation();
  etat.plusTard = (etat.plusTard || 0) + 1;
  ecrireInvitation(etat);
}

// ---------------- Une seule invitation par jour ----------------
// Proposition de compte, découverte d'un outil, lien vers le rappel, bandeau « installer l'appli » (appli.js) :
// au plus une par jour, et aucune le premier jour de révision (l'élève découvre sa séance, rien d'autre).
// localStorage « invitation-jour » = { jour: "AAAA-MM-JJ", type } : la place du jour, déjà prise ou non.
function premierJourDeRevision() {
  const jours = reponsesParJour();
  const actifs = Object.keys(jours).filter(k => jours[k].n > 0).sort();
  return !actifs.length || actifs[0] >= rythmeCle(rythmeMidi(0));
}
function invitationLibre(type) {
  if (premierJourDeRevision()) return false;
  try {
    const e = JSON.parse(localStorage.getItem("invitation-jour") || "{}") || {};
    return e.jour !== rythmeCle(rythmeMidi(0)) || e.type === type;
  } catch (e) { return true; }
}
function reserverInvitation(type) {
  try { localStorage.setItem("invitation-jour", JSON.stringify({ jour: rythmeCle(rythmeMidi(0)), type })); } catch (e) {}
}

// ---------------- Les outils se présentent un par un ----------------
// Une petite carte du compagnon, dans l'ordre, chacune un seul jour (elle reste ce jour-là jusqu'à ce qu'on la
// ferme ou qu'on l'ouvre), puis plus jamais. localStorage « decouverte » = { vus: { id: "AAAA-MM-JJ" }, fermes: { id: true } }
// Le rythme voulu par David : 3e jour de révision, l'Atelier des tracés ; 4e jour, les définitions ; ensuite la séance
// de QCM comme d'habitude (les calculateurs passent une fois, plus tard). « jour » = le combientième jour où l'élève
// révise (les jours sans réponse ne comptent pas), aujourd'hui compris. Ce jour-là, l'outil passe avant la proposition
// de compte (afficherCarteJour).
const DECOUVERTES = [
  { id: "atelier", quand: s => s.jour >= 3, titre: "L'Atelier des tracés", lien: "traces.html", bouton: "Ouvrir l'Atelier",
    invite: "Aujourd'hui, essaie l'Atelier des tracés", dessin: true,
    texte: "Tu construis l'image d'une lentille rayon par rayon, comme sur ta copie, et chaque tracé est vérifié." },
  { id: "definitions", quand: s => s.jour >= 4, titre: "Les définitions à réciter", lien: "definitions.html", bouton: "Réciter",
    invite: "Aujourd'hui, essaie les définitions à réciter", icone: "i-cartes",
    texte: "Celles des sujets officiels, en cartes à retourner. Les définitions à savoir par cœur viennent en premier." },
  { id: "calculs", quand: s => s.joursActifs >= 6, titre: "Les outils de calcul", lien: "calculateurs.html", bouton: "Ouvrir les outils",
    invite: "Aujourd'hui, essaie les outils de calcul", icone: "i-calcul",
    texte: "Transposition, verre-œil, Prentice : le calcul est détaillé, pour vérifier le tien." }
];
function lireDecouverte() {
  try { const e = JSON.parse(localStorage.getItem("decouverte") || "{}") || {}; e.vus = e.vus || {}; e.fermes = e.fermes || {}; return e; }
  catch (e) { return { vus: {}, fermes: {} }; }
}
function fermerDecouverte(id) {
  const e = lireDecouverte();
  e.fermes[id] = true;
  try { localStorage.setItem("decouverte", JSON.stringify(e)); } catch (err) {}
}
// L'outil à présenter aujourd'hui (null : aucun)
function decouverteDuJour() {
  const e = lireDecouverte(), auj = rythmeCle(rythmeMidi(0));
  const enCours = DECOUVERTES.find(d => e.vus[d.id] === auj && !e.fermes[d.id]);
  if (enCours) return enCours;
  if (!invitationLibre("decouverte")) return null;
  const jours = reponsesParJour(), objectif = lireObjectif() || OBJECTIFS[1];
  const actifs = Object.keys(jours).filter(k => jours[k].n > 0);
  const s = {
    jour: actifs.filter(k => k < auj).length + 1,      // 3 = troisième jour de révision, déjà commencé ou non
    joursActifs: actifs.length,
    joursValides: Object.keys(jours).filter(k => jours[k].ok || jours[k].n >= objectif).length
  };
  const d = DECOUVERTES.find(x => !e.vus[x.id]);       // dans l'ordre : la suivante seulement
  if (!d || !d.quand(s)) return null;
  e.vus[d.id] = auj;
  try { localStorage.setItem("decouverte", JSON.stringify(e)); } catch (err) {}
  reserverInvitation("decouverte");
  return d;
}
// La carte du compagnon qui présente l'outil, fermable
function creerDecouverte(d, apresFermeture) {
  const creer = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  };
  const bloc = creer("div", "jour-mot decouverte");
  bloc.id = "decouverte";
  bloc.setAttribute("role", "region");
  bloc.setAttribute("aria-label", "À découvrir : " + d.titre);
  const img = creer("img", "jour-compagnon");
  img.alt = "";
  img.width = 52;
  img.height = 52;
  montrerCompagnon(img, "clin-doeil");
  const corps = creer("div", "invitation-texte");
  const message = creer("p", "jour-message");
  message.append(creer("span", "invitation-raison", d.titre), creer("span", "", d.texte));
  const actions = creer("div", "invitation-actions");
  const lien = creer("a", "bouton secondaire", d.bouton);
  lien.href = d.lien;
  lien.addEventListener("click", () => fermerDecouverte(d.id));
  actions.appendChild(lien);
  corps.append(message, actions);
  const fermer = creer("button", "decouverte-fermer");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  fermer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  fermer.addEventListener("click", () => {
    fermerDecouverte(d.id);
    bloc.remove();
    if (apresFermeture) apresFermeture();
  });
  bloc.append(img, corps, fermer);
  return bloc;
}

// La grande carte de l'outil du jour, en tête de l'écran de la séance du jour : titre, dessin ou icône, bouton or.
// L'Atelier a son petit tracé : l'objet AB, la lentille, les trois rayons qui forment l'image A'B'.
const DESSIN_TRACE = '<svg class="outil-jour-dessin" viewBox="0 0 280 96" aria-hidden="true">' +
  '<path class="axe" d="M8 48H272"/><path class="repere" d="M95 44v8M185 44v8"/>' +
  '<path class="verre" d="M140 8Q153 48 140 88Q127 48 140 8Z"/>' +
  '<path class="rayon" d="M50 22H140L230 74M50 22L230 74M50 22L140 74H230"/>' +
  '<path class="fleche" d="M50 48V22M46 28L50 22L54 28M230 48V74M226 68L230 74L234 68"/>' +
  '<text x="42" y="18">B</text><text x="236" y="86">B\u2032</text><text x="91" y="64">F</text><text x="189" y="42">F\u2032</text></svg>';
function creerOutilDuJour(d, apresFermeture) {
  const creer = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  };
  const bloc = creer("div", "outil-jour");
  bloc.setAttribute("role", "region");
  bloc.setAttribute("aria-label", "À découvrir : " + d.titre);
  if (d.dessin) bloc.insertAdjacentHTML("beforeend", DESSIN_TRACE);
  else if (d.icone) { const ico = creer("span", "ico outil-jour-ico " + d.icone); ico.setAttribute("aria-hidden", "true"); bloc.appendChild(ico); }
  // d.fermer (facultatif) : ce que fait la croix à la place de « outil déjà présenté » (ex. l'examen blanc du plan)
  const marquer = () => (d.fermer ? d.fermer() : fermerDecouverte(d.id));
  const lien = creer("a", "bouton bouton-grand", d.bouton);
  lien.href = d.lien;
  if (!d.fermer) lien.addEventListener("click", marquer);
  const fermer = creer("button", "decouverte-fermer");
  fermer.type = "button";
  fermer.setAttribute("aria-label", "Fermer");
  fermer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  fermer.addEventListener("click", () => {
    marquer();
    bloc.remove();
    if (apresFermeture) apresFermeture();
  });
  bloc.append(creer("h2", "outil-jour-titre", d.invite), creer("p", "", d.texte), lien, fermer);
  return bloc;
}

// ---------------- Les jours suivants : l'écran de la séance du jour (index.html) ----------------
// À partir du deuxième jour de révision, tant que la séance du jour n'est ni faite ni passée, l'accueil ne montre que
// cela (html[data-accueil="jour"], posé dans le <head> avant l'affichage, confirmé ou corrigé ici). Depuis le style B
// (22 déc. 2026), il est sur la planche de la salle et TOUT le reste de l'accueil est en dessous. Un seul bouton,
// comme Duolingo (David, 13 déc. 2026) : la bulle courte du personnage, la flamme et l'objectif en petit, « Continuer »
// (la séance du jour : l'objectif choisi, toutes les matières, les questions à revoir d'abord). Le nombre et la matière
// se règlent dans l'onglet QCM (lien « Changer la séance »). « Passer pour aujourd'hui » rend l'accueil habituel.
// Le menu reste : l'élève peut toujours aller ailleurs.
// Le jour où un outil se présente (Atelier au 3e jour, définitions au 4e), sa grande carte est en tête d'écran et
// porte le bouton or ; les jours où c'est le tour du compte, sa proposition est sous les boutons, discrète.
function ecranDuJourVoulu() {
  if (document.documentElement.dataset.accueil === "premier" || typeof QUESTIONS === "undefined") return false;
  if (!(COTE_LICENCE ? Licence.commence() : bilanQuestions(QUESTIONS).faites) || premierJourDeRevision()) return false;
  return !calculerRythme().aujourdhui.atteint && !seancePassee();
}
// Le salut de l'accueil, sur deux lignes si l'élève a un pseudo (« On continue, » / « Léa ? »), pseudo long plus petit
function ecrireTitreSalut(h1, texte, pseudo, fin) {
  const ligne = (classe, t) => Object.assign(document.createElement("span"), { className: classe, textContent: t });
  if (pseudo) h1.replaceChildren(ligne("r1", texte + ","), " ", ligne("r2" + (pseudo.length > 11 ? " tres-long" : ""), pseudo + fin));
  else h1.replaceChildren(ligne("r1", texte + fin));
}
// La flamme et la semaine de l'accueil : un rond par jour, coché si l'objectif a été atteint (mêmes états que la carte du jour)
function dessinerSemaineAccueil(zone, r) {
  if (!zone) return;
  const c = couleursFlamme(r.serie), chemins = [CHEMIN_FLAMME, CHEMIN_FLAMME_MILIEU, CHEMIN_FLAMME_COEUR];
  const ETATS = { ok: "objectif atteint", pause: "jour de pause", vide: "pas de révision", aujourdhui: "aujourd'hui, en cours", futur: "à venir" };
  const parEtat = {};
  r.semaine.forEach(j => { (parEtat[j.etat] = parEtat[j.etat] || []).push(j.nom); });
  zone.innerHTML = '<div class="planche-flamme"><svg viewBox="15 12 70 110" aria-hidden="true">' +
      chemins.map((d, i) => '<path d="' + d + '" fill="' + c.langues[i] + '"/>').join("") + "</svg><b></b><small></small></div>" +
    '<ol class="planche-jours" aria-hidden="true"></ol><p class="visuellement-cache"></p>';
  zone.querySelector("b").textContent = r.serie || "";
  zone.querySelector("small").textContent = r.serie > 1 ? "jours de suite" : r.serie ? "jour de suite" : "Nouvelle série";
  r.semaine.forEach((j, i) => {
    const li = document.createElement("li");
    li.className = j.etat + (j.estAujourdhui ? " est-aujourdhui" : "");
    li.style.setProperty("--i", i);
    li.title = j.nom.charAt(0).toUpperCase() + j.nom.slice(1) + "\u00a0: " + ETATS[j.etat];
    li.textContent = j.nom.charAt(0).toUpperCase();
    zone.querySelector("ol").appendChild(li);
  });
  zone.lastChild.textContent = "Cette semaine\u00a0: " + Object.keys(parEtat).map(e => ETATS[e] + " " + parEtat[e].join(", ")).join(" ; ") + ".";
  animerSemaineAccueil(zone, r);
}
// La semaine s'anime deux fois par jour au plus (accueil.css) : la première fois que l'élève arrive (« arrivee » : la flamme
// monte, les jours réussis se posent un par un), et la première fois qu'il revient avec sa séance faite (« gagnee » : le jour
// se coche, la flamme saute et son nombre passe à un de plus). sessionStorage « semaine-vue » = "2026-12-23:arrivee".
// Animations coupées : tout est en place d'emblée.
function animerSemaineAccueil(zone, r) {
  const fait = r.aujourdhui.atteint, moment = jourLocal() + (fait ? ":gagnee" : ":arrivee");
  zone.classList.remove("arrivee", "gagnee");
  try { if (sessionStorage.getItem("semaine-vue") === moment) return; sessionStorage.setItem("semaine-vue", moment); } catch (e) { return; }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  zone.classList.add(fait ? "gagnee" : "arrivee");
  if (!fait || r.serie < 2) return;
  const nombre = zone.querySelector(".planche-flamme b");
  nombre.textContent = r.serie - 1;
  setTimeout(() => { nombre.textContent = r.serie; }, 1000);
}
function preparerEcranDuJour(el) {
  const html = document.documentElement;
  if (!el || !ecranDuJourVoulu()) {
    if (html.dataset.accueil === "jour") delete html.dataset.accueil;
    return false;
  }
  html.dataset.accueil = "jour";
  const r = calculerRythme(), a = r.aujourdhui, form = el.querySelector("form");
  // Le titre, la flamme avec la semaine, et sous le bouton ce que contient la séance. Le personnage parle dans sa bulle
  // (afficherBulleAccueil).
  ecrireTitreSalut(el.querySelector("h1"), "On continue", pseudoBulle(), "\u00a0?");
  dessinerSemaineAccueil(document.getElementById("ecran-jour-semaine"), r);
  const reste = Math.max(1, a.objectif - a.n), sous = el.querySelector(".sous-titre");
  const dues = COTE_LICENCE ? Math.min(Licence.aRevoir().length, reste) : typeof nombreARevoir === "function" ? Math.min(nombreARevoir(), reste) : 0;
  sous.innerHTML = "<b></b><span></span>";
  sous.firstChild.textContent = (a.n > 0 ? "Encore " : "") + reste + (reste > 1 ? " questions" : " question");
  sous.lastChild.textContent = (dues ? ", dont " + dues + " à revoir" : "") + (a.n > 0 ? " pour ton objectif." : " aujourd'hui.");
  const lancer = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", e => {
    e.preventDefault();
    location.href = PAGE_SEANCE + "#seance";
  });
  el.querySelector("#ecran-jour-passer").addEventListener("click", () => {
    passerSeance(true);
    delete html.dataset.accueil;
    afficherCarteJour(document.getElementById("jour"));
    if (typeof window.majHautAccueil === "function") window.majHautAccueil();   // « À demain », plus « On continue ? »
    window.dispatchEvent(new Event("resize"));        // le banc d'optique était caché : il se recalcule
    window.scrollTo(0, 0);
    const titre = document.querySelector(".hero h1");
    if (titre) { titre.tabIndex = -1; titre.focus({ preventScroll: true }); }
  });
  if (COTE_LICENCE) return true;                      // les propositions ci-dessous parlent du BTS et de son compte
  // « Continuer » reste TOUJOURS le seul bouton or, en premier. Dessous, la proposition du jour : l'examen blanc du plan
  // (près des écrits, une carte à bouton contour), sinon un outil à découvrir ou le compte, en ligne discrète.
  // (ces deux zones sont sous la planche, avec les missions ; elles partent avec l'écran du jour, accueil.css)
  const zoneOutil = document.getElementById("ecran-jour-outil"), zoneCompte = document.getElementById("ecran-jour-compte");
  const exam = examenBlancDuJour();
  const dec = exam ? null : decouverteDuJour();
  if (exam) {
    zoneOutil.hidden = false;
    const carte = creerOutilDuJour(carteExamenBlanc(exam), () => {
      zoneOutil.hidden = true;
      lancer.focus({ preventScroll: true });
    });
    carte.querySelector(".bouton").classList.add("secondaire");      // un seul bouton or : la séance
    zoneOutil.appendChild(carte);
  } else if (dec) {
    zoneCompte.hidden = false;
    zoneCompte.appendChild(creerDecouverte(dec, () => { zoneCompte.hidden = true; }));
    window.decouverteDejaMontree = true;            // après « Passer », la carte du jour ne la remontre pas
  } else {
    const inv = invitationDuMoment("accueil");
    if (inv) {
      zoneCompte.hidden = false;
      zoneCompte.appendChild(creerInvitationCompte(inv, true, () => { zoneCompte.hidden = true; }));
    }
  }
  return true;
}

// ---------------- Affichage : carte de l'accueil et bloc du profil ----------------
// options.profil : le choix de l'objectif est toujours visible (pastilles), avec les explications
function afficherCarteJour(el, options) {
  if (!el) return;
  options = options || {};
  const objectif = lireObjectif();
  el.hidden = false;
  el.innerHTML = "";
  const creer = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  };

  // Le choix de l'objectif : à la première visite sur l'accueil, et toujours dans le profil
  const choix = () => {
    const groupe = creer("div", "objectif-choix");
    groupe.setAttribute("role", "radiogroup");
    groupe.setAttribute("aria-label", "Objectif du jour");
    OBJECTIFS.forEach(n => {
      const b = creer("button", "", String(n));
      b.type = "button";
      b.setAttribute("aria-label", n + " questions par jour");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(n === objectif));
      b.addEventListener("click", () => {
        choisirObjectif(n);
        afficherCarteJour(el, options);
        // Le focus reste sur le choix (profil) ou passe au titre de la carte (accueil)
        const cible = el.querySelector('.objectif-choix [aria-checked="true"]') || el.querySelector(".jour-titre");
        if (cible) {
          if (!cible.matches("button")) cible.tabIndex = -1;
          cible.focus({ preventScroll: true });
        }
      });
      groupe.appendChild(b);
    });
    // Flèches du clavier dans le groupe, comme des boutons radio
    groupe.addEventListener("keydown", e => {
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      const bs = [...groupe.querySelectorAll("button")];
      const i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      bs[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : bs.length - 1)) % bs.length].click();
    });
    return groupe;
  };

  if (!objectif && !options.profil) {
    el.classList.add("jour-premiere");
    el.append(
      creer("h2", "jour-titre", "Ton objectif du jour"),
      creer("p", "jour-aide", "Combien de questions par jour\u00a0? Compte environ une minute par question."),
      choix()
    );
    return;
  }
  el.classList.remove("jour-premiere");

  if (options.profil) {
    el.append(
      creer("p", "aide", "Combien de questions par jour. Chaque jour où tu l'atteins compte dans ta série ; un jour sans révision par semaine ne la casse pas."),
      choix()
    );
    if (!objectif) return;
  }

  const r = calculerRythme(), a = r.aujourdhui;

  // Accueil : le compagnon dit ce qui a été fait (dernière séance, effort des 7 derniers jours) ;
  // le jour d'un moment clé, il propose de créer un compte, ou il présente un outil (une seule invitation par jour)
  let inv = null, dec = null, apresBilan = null;
  if (!options.profil) {
    const ligneRecap = () => {
      const mot = messageCompagnon(r);
      if (!mot) return null;
      const ligneMot = creer("div", "jour-mot");
      const img = creer("img", "jour-compagnon");
      img.alt = "";
      img.width = 52;
      img.height = 52;
      montrerCompagnon(img, mot.pose);            // essentiel.js : DioSL, ou le personnage choisi dans le profil
      const p = creer("p", "jour-message");
      mot.phrases.forEach(t => p.appendChild(creer("span", "", t)));
      ligneMot.append(img, p);
      return ligneMot;
    };
    // Une fois la carte fermée (« Plus tard », croix), le récap reprend sa place et le focus va au titre
    const apresFermeture = () => {
      const recap = ligneRecap();
      if (recap) el.prepend(recap);
      const titre = el.querySelector(".jour-titre");
      if (titre) { titre.tabIndex = -1; titre.focus({ preventScroll: true }); }
    };
    // L'outil du jour (Atelier au 3e jour, définitions au 4e) passe avant la proposition de compte
    dec = window.decouverteDejaMontree || COTE_LICENCE ? null : decouverteDuJour();
    if (!dec && !COTE_LICENCE) inv = invitationDuMoment("accueil");
    const enTete = inv ? creerInvitationCompte(inv, true, apresFermeture) : dec ? creerDecouverte(dec, apresFermeture) : ligneRecap();
    // Séance faite : le bilan du jour d'abord, l'outil à découvrir ensuite
    if (enTete && a.atteint && dec) apresBilan = enTete;
    else if (enTete) el.appendChild(enTete);
  }

  // L'anneau : les questions du jour sur l'objectif
  const ligne = creer("div", "jour-ligne");
  const boite = creer("div", "jour-anneau-boite");
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("class", "jour-anneau");
  svg.setAttribute("aria-hidden", "true");
  const rayon = 27, tour = 2 * Math.PI * rayon;
  ["jour-piste", "jour-plein"].forEach(c => {
    const cercle = document.createElementNS(svgNS, "circle");
    cercle.setAttribute("cx", "32"); cercle.setAttribute("cy", "32"); cercle.setAttribute("r", String(rayon));
    cercle.setAttribute("class", c);
    svg.appendChild(cercle);
  });
  const plein = svg.querySelector(".jour-plein");
  plein.style.strokeDasharray = tour.toFixed(2);
  plein.style.strokeDashoffset = tour.toFixed(2);
  boite.appendChild(svg);
  const nombre = creer("span", "jour-nombre");
  nombre.setAttribute("aria-hidden", "true");
  if (a.atteint) {
    nombre.classList.add("atteint");
    nombre.appendChild(creer("span", "ico i-valide"));
  } else {
    const chiffres = creer("span");
    chiffres.append(creer("b", "", String(a.n)), creer("small", "", "/" + a.objectif));
    nombre.appendChild(chiffres);
  }
  boite.appendChild(nombre);

  const texte = creer("div", "jour-texte");
  const passee = !a.atteint && seancePassee();       // « Passer pour aujourd'hui » a été choisi
  const titre = creer(options.profil ? "h3" : "h2", "jour-titre", a.atteint ? "Séance du jour faite" : passee ? "Séance du jour passée" : "Ta séance du jour");
  const resume = creer("span", "visuellement-cache", " (" + a.n + (a.n > 1 ? " questions faites" : " question faite") + " aujourd'hui sur " + a.objectif + ")");
  titre.appendChild(resume);
  // Objectif atteint : l'effort compte pour la série, et le résultat est écrit à côté (justes, à revoir)
  const detail = creer("p", "jour-detail", a.atteint ? "Objectif atteint\u00a0: " + phraseResultatJour(a) + "."
    : passee ? (a.n > 0 ? "Séance arrêtée à " + a.n + (a.n > 1 ? " questions" : " question") + " sur " + a.objectif + "." : "Pas de séance aujourd'hui.") + " Un jour manqué par semaine ne casse pas ta série."
    : a.n > 0 ? "Encore " + (a.objectif - a.n) + (a.objectif - a.n > 1 ? " questions" : " question") + " pour ton objectif. Pour l'instant\u00a0: " +
      a.justes + (a.justes > 1 ? " justes" : " juste") + " sur " + a.n + "."
    : "");                                   // séance pas commencée : le nombre de questions se choisit juste en dessous
  // Des réponses fausses aujourd'hui : un lien pour les refaire tout de suite (elles reviennent aussi demain)
  if (!COTE_LICENCE && a.faux && idsRatesDuJour().length) {
    detail.append(" ");
    const lien = creer("a", "jour-erreurs", "Revoir mes erreurs");
    lien.href = "qcm.html#erreurs-du-jour";
    detail.appendChild(lien);
  }
  texte.append(titre, ...(detail.textContent ? [detail] : []), creer("p", "jour-serie", phraseSerie(r)));

  // La semaine, du lundi au dimanche, en petit banc d'optique : chaque jour est une lentille sur l'axe optique
  // (trait mixte). Objectif atteint : la lentille s'éclaire. Le rayon traverse les jours de la série en cours,
  // pause comprise, et s'arrête là où elle s'arrête ; il entre par la gauche si la série a commencé avant lundi.
  const ETATS = { ok: "objectif atteint", pause: "jour de pause", vide: "pas de révision", aujourdhui: "aujourd'hui, en cours", futur: "à venir" };
  const LENTILLE = '<svg class="lentille" viewBox="0 0 12 24" aria-hidden="true">' +
    '<path class="lentille-verre" d="M6 1.2Q11.4 12 6 22.8Q0.6 12 6 1.2Z"/><path class="lentille-reflet" d="M4.5 6.8Q3.6 12 4.5 17.2"/></svg>';
  const semaine = creer("ol", "semaine");
  semaine.setAttribute("aria-hidden", "true");      // lue en une seule phrase (juste après), pas jour par jour
  r.semaine.forEach((j, i) => {
    const li = creer("li", j.etat + (j.estAujourdhui ? " est-aujourdhui" : ""));
    li.style.setProperty("--i", i);
    li.title = j.nom.charAt(0).toUpperCase() + j.nom.slice(1) + " " + j.numero + "\u00a0: " + ETATS[j.etat];
    li.insertAdjacentHTML("beforeend", LENTILLE);
    const lettre = creer("span", "semaine-lettre", j.nom.charAt(0).toUpperCase());
    lettre.setAttribute("aria-hidden", "true");
    li.appendChild(lettre);
    semaine.appendChild(li);
  });
  const dansSerie = r.semaine.map((j, i) => (j.dansSerie ? i : -1)).filter(i => i >= 0);
  if (dansSerie.length && (dansSerie.length > 1 || r.serieAvantLundi)) {
    semaine.classList.add("avec-rayon");
    semaine.style.setProperty("--debut", r.serieAvantLundi ? -0.5 : dansSerie[0]);
    semaine.style.setProperty("--fin", dansSerie[dansSerie.length - 1]);
  }
  texte.appendChild(semaine);
  // Pour les lecteurs d'écran : la semaine en une phrase, les jours regroupés par état
  const parEtat = {};
  r.semaine.forEach(j => { (parEtat[j.etat] = parEtat[j.etat] || []).push(j.nom); });
  texte.appendChild(creer("p", "visuellement-cache", "Cette semaine\u00a0: " +
    Object.keys(parEtat).map(e => ETATS[e] + " " + parEtat[e].join(", ")).join(" ; ") + "."));
  // Accueil : les amis qui ont révisé aujourd'hui (Mes amis), sous la semaine
  if (!options.profil) texte.appendChild(ligneAmisRevises());

  // L'action du jour. Objectif atteint : 5 minutes de plus si l'élève en veut encore. Sinon, chaque jour, les mêmes
  // questions qu'à la première visite : combien de questions (5, 10 ou 20 : c'est l'objectif, le dernier choix reste coché),
  // sur quelle matière (ses questions seulement) ou « Aléatoire » (le mélange : à revoir, puis l'Essentiel), puis « Commencer ».
  // « Passer pour aujourd'hui » replie le tout jusqu'au lendemain ; l'élève peut revenir dessus.
  ligne.append(boite, texte);
  // Accueil, séance faite : la même flamme et la même semaine qu'avant la séance, en grand, avec le jour coché
  if (a.atteint && !options.profil && el.closest(".planche")) {
    texte.querySelectorAll(".jour-serie, .semaine, .semaine + .visuellement-cache").forEach(x => x.remove());
    const grande = creer("div", "planche-semaine");
    el.appendChild(grande);
    dessinerSemaineAccueil(grande, r);
  }
  const rafraichir = cible => {
    afficherCarteJour(el, options);
    const n = el.querySelector(cible) || el.querySelector(".jour-titre");
    if (n) { if (!n.matches("a, button")) n.tabIndex = -1; n.focus({ preventScroll: true }); }
  };
  const discret = (texte, action) => {
    const b = creer("button", "bouton-discret jour-passer", texte);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  };
  let suite = null;
  if (a.atteint) {
    const action = creer("a", "bouton secondaire jour-action");
    action.href = PAGE_SEANCE + "#cinq-minutes";
    const ico = creer("span", "ico i-chrono");
    ico.setAttribute("aria-hidden", "true");
    action.append(ico, "5 minutes de plus");
    ligne.appendChild(action);
  } else if (passee) {
    suite = discret("Faire ma séance quand même", () => {
      passerSeance(false);
      // Sur l'accueil, la séance du jour a son écran plein (preparerEcranDuJour) : on y retourne
      if (!options.profil && document.getElementById("ecran-jour") && ecranDuJourVoulu()) location.reload();
      else rafraichir("#jour-matiere, #jour-matiere-profil");
    });
  } else {
    suite = creer("div", "jour-matieres");
    // Combien de questions : le profil a déjà ce choix juste au-dessus
    // (sauf si l'objectif vient d'être choisi aujourd'hui, au bilan des premières questions)
    let choisiAujourdhui = false;
    try { choisiAujourdhui = localStorage.getItem("objectif-choisi-le") === rythmeCle(rythmeMidi(0)); } catch (e) {}
    if (!options.profil && !choisiAujourdhui) suite.append(creer("p", "jour-matieres-titre", "Combien de questions aujourd'hui\u00a0?"), choix());
    // Sur quelle matière : la matière cochée est gardée sur la carte (data-matiere) tant que la page reste ouverte
    // Sur quelle matière : la même liste que l'écran du jour et les premiers pas (remplirChoixMatiere) ;
    // la matière choisie est gardée sur la carte (data-matiere) tant que la page reste ouverte
    const question = creer("p", "reglage-ligne");
    const etiquette = creer("label", "", "Sur quelle matière\u00a0?");
    const choixMatiere = creer("select");
    choixMatiere.id = etiquette.htmlFor = options.profil ? "jour-matiere-profil" : "jour-matiere";
    remplirChoixMatiere(choixMatiere, matiereSeance(el.dataset.matiere));
    question.append(etiquette, choixMatiere);
    const action = creer("a", (options.profil ? "bouton secondaire" : "bouton") + " jour-action", a.n > 0 ? "Reprendre ma séance" : "Commencer ma séance");
    const majMatiere = () => {
      const code = matiereSeance(el.dataset.matiere);
      action.href = PAGE_SEANCE + "#seance" + (code ? "/" + code : "");
    };
    choixMatiere.addEventListener("change", () => { el.dataset.matiere = choixMatiere.value; majMatiere(); });
    majMatiere();
    const actions = creer("div", "jour-actions");
    actions.append(action, discret("Passer pour aujourd'hui", () => {
      passerSeance(true);
      rafraichir(".jour-passer");
      if (!options.profil && typeof window.majHautAccueil === "function") window.majHautAccueil();
    }));
    suite.append(...(COTE_LICENCE ? [] : [question]), actions);      // la licence mélange toujours ses matières
  }
  el.appendChild(ligne);
  if (apresBilan) el.appendChild(apresBilan);
  // Le plan de la semaine (dès le 2e jour de révision), avant les choix de la séance
  const blocPlan = COTE_LICENCE ? null : creerLignePlan(options.profil);
  if (blocPlan) el.appendChild(blocPlan);
  if (suite) el.appendChild(suite);

  if (options.profil) el.appendChild(creer("p", "jour-legende", "Lentille éclairée\u00a0: objectif atteint. En pointillé\u00a0: jour de pause, pris tout seul une fois par semaine. Le rayon traverse les jours de ta série."));

  // Compte à rebours et rythme conseillé
  const ex = COTE_LICENCE ? null : calculerExamen(), phrase = ex && phraseExamen(ex);
  if (phrase) {
    const p = creer("p", "jour-examen");
    if (phrase.fort) p.appendChild(creer("b", "", phrase.fort));
    p.append(phrase.texte);
    el.appendChild(p);
    if (options.profil && ex && ex.etat === "avant" && !ex.anneeIndiquee) {
      el.appendChild(creer("p", "jour-legende", "En 1re année\u00a0? Indique-le dans «\u00a0Où tu en es\u00a0»\u00a0: le compte à rebours visera la bonne session."));
    }
  }

  // Objectif atteint et pas encore de rappel : une ligne qui mène au rappel du profil
  if (!COTE_LICENCE && !options.profil && a.atteint && !lireRappel() && !inv && !dec && invitationLibre("rappel")) {
    const p = creer("p", "jour-legende jour-rappel");
    const lien = creer("a", "", "Mettre un rappel chaque jour dans ton agenda");
    lien.href = "compte.html#rappel";
    p.appendChild(lien);
    el.appendChild(p);
    reserverInvitation("rappel");
  }

  // L'anneau se remplit (la transition est coupée si l'élève a désactivé les animations)
  const part = a.atteint ? 1 : Math.min(1, a.n / a.objectif);
  requestAnimationFrame(() => requestAnimationFrame(() => { plein.style.strokeDashoffset = (tour * (1 - part)).toFixed(2); }));
}

// ---------------- Première ouverture : « Cinq questions pour commencer » (index.html) ----------------
// Montrée quand l'élève n'a encore répondu à rien : html[data-accueil="premier"], posé dans le <head> de l'accueil
// avant l'affichage (rien ne change sans JavaScript). UNE action, « Commencer », sous la phrase d'accueil, et une seule
// question facultative dessous : la matière (« Aléatoire » par défaut : une par matière). 5 questions faciles
// (qcm.html#premiers-pas, ou #premiers-pas/U42). Le personnage, l'année et l'objectif du jour se choisissent au bilan
// de ces 5 questions (qcm.html, creerReglagesPremiersPas), avec les mêmes valeurs par défaut (DioSL, 10 par jour).
// « Passer : je connais déjà le site » : localStorage « accueil » = "passe".
// Le personnage : proposé le premier jour, au bilan des 5 premières questions, et plus jamais ensuite ; il reste
// modifiable dans le profil. Sept ronds sur une ligne, DioSL coché au départ. Un toucher l'enregistre dans le profil (comme la page du
// profil) : il remplace DioSL partout, dès la première question. La liste est celle de compte.js (window.AVATARS), un
// module chargé après ce fichier : les ronds sont donc posés quand la page a fini de charger.
function preparerChoixPersonnage(zone, apresChoix) {
  const persos = window.AVATARS || [];
  if (!zone || !persos.length || typeof window.cheminAvatar !== "function") return;
  const rangee = zone.querySelector(".perso-rangee"), nom = zone.querySelector("#premiers-perso-nom");
  const actuel = (typeof compagnon === "function" && compagnon()) || persos[0].id;
  rangee.innerHTML = "";
  persos.forEach(a => {
    const etiquette = document.createElement("label"), bouton = document.createElement("input");
    bouton.type = "radio";
    bouton.name = "personnage";
    bouton.value = a.id;
    bouton.checked = a.id === actuel;
    const rond = document.createElement("span"), img = document.createElement("img"), texte = document.createElement("span");
    rond.className = "rond";
    img.src = window.cheminAvatar(a.id);
    img.alt = "";
    img.width = 56;
    img.height = 56;
    rond.appendChild(img);
    texte.className = "visuellement-cache";
    texte.textContent = a.nom;
    etiquette.append(bouton, rond, texte);
    bouton.addEventListener("change", () => {
      enregistrerProfil(Object.assign(lireProfil(), { avatar: a.id }));
      nom.textContent = a.nom;
      window.dispatchEvent(new Event("progression-modifiee"));      // l'icône du profil suit le choix (compte.js)
      if (apresChoix) apresChoix();
    });
    if (bouton.checked) nom.textContent = a.nom;
    rangee.appendChild(etiquette);
  });
  zone.hidden = false;
}
function preparerPremiersPas(el) {
  if (!el) return;
  const form = el.querySelector("form");
  // Un lien venu d'un Short peut choisir la matière d'avance : index.html?matiere=U5
  let demandee = "";
  try { demandee = (new URLSearchParams(location.search).get("matiere") || "").toUpperCase(); } catch (e) {}
  remplirChoixMatiere(form.querySelector('select[name="matiere"]'), matiereSeance(demandee));
  // Une seule question : la matière. Personnage, année et objectif viennent après les 5 questions (bilan, qcm.html).
  form.addEventListener("submit", e => {
    e.preventDefault();
    const matiere = matiereSeance(form.querySelector('select[name="matiere"]').value);
    location.href = "qcm.html#premiers-pas" + (matiere ? "/" + matiere : "");
  });
  el.querySelector("#premiers-passer").addEventListener("click", () => {
    try { localStorage.setItem("accueil", "passe"); } catch (e) {}
    // Une matière choisie (ou venue d'un Short, ?matiere=U5) : le bouton principal de l'accueil mène à ses QCM
    const code = matiereSeance(form.querySelector('select[name="matiere"]').value), principale = document.getElementById("action-principale");
    if (code && principale) { principale.textContent = "Les QCM " + deNomPlan(nomMatiereSeance(code)); principale.href = "qcm.html#" + code + "/tous"; }
    delete document.documentElement.dataset.accueil;
    window.dispatchEvent(new Event("resize"));        // le banc d'optique était caché : il se recalcule
    window.scrollTo(0, 0);
    const titre = document.querySelector(".hero h1");
    if (titre) { titre.tabIndex = -1; titre.focus({ preventScroll: true }); }
  });
}

// =====================================================================
// Plan de révision : les thèmes de la semaine (validé par David le 13 nov. 2026)
// ---------------------------------------------------------------------
// Chaque lundi, 3 thèmes sont choisis, puis gardés toute la semaine (localStorage « plan », cet appareil) ;
// un thème maîtrisé en cours de semaine (80 % réussies, etatNotion) laisse sa place au suivant.
// Choix d'un thème = sa place au BTS × le besoin de l'élève :
//   - place au BTS : (tombe / sur) × coef de l'Essentiel ; un thème hors Essentiel vaut 0,3 × coef de l'épreuve ;
//   - besoin : la part de questions jamais faites (« neuf ») et la faiblesse (« faible » : 1 − taux de réussite,
//     plus les questions à revoir aujourd'hui, plus les erreurs du dernier examen blanc de moins de 45 jours),
//     dosés selon le temps qui reste avant les écrits (PHASES_PLAN) ; un thème maîtrisé ne garde que 15 % de son besoin.
// Au plus 2 thèmes par épreuve (1 seul loin des écrits ou pour un élève qui a fait moins de 30 questions : il voit
// tout le BTS). La séance « Mon plan » (questionsSeance sans matière) : à revoir, puis le thème du jour, puis les autres.
// Examen blanc proposé en grande carte sur l'écran du jour, à un rythme qui augmente quand les écrits approchent.
// Le plan apparaît à partir du 2e jour de révision (le premier jour, l'élève découvre le site).
// =====================================================================
const PLAN_THEMES = 3;
const PLAN_POIDS_HORS_ESSENTIEL = 0.3;
const PLAN_COEF = { U41: 2, U42: 3, U43: 3, U5: 6, U3: 5 };
// neuf / faible : dosage du besoin ; examen : un examen blanc tous les N jours (0 : pas proposé) ; parEpreuve : thèmes au plus
const PHASES_PLAN = {
  decouverte: { neuf: 1,    faible: 0.8, examen: 0,  parEpreuve: 1,
    texte: "Les écrits sont encore loin : le plan te fait d'abord voir tout le programme, en commençant par ce qui tombe le plus." },
  melange:    { neuf: 0.7,  faible: 1,   examen: 14, parEpreuve: 2,
    texte: "Moins de 3 mois avant les écrits : des thèmes nouveaux et tes points faibles, et un examen blanc toutes les deux semaines." },
  faibles:    { neuf: 0.25, faible: 1,   examen: 7,  parEpreuve: 2,
    texte: "Moins de 6 semaines avant les écrits : tes points faibles d'abord, et un examen blanc chaque semaine." },
  fin:        { neuf: 0,    faible: 1,   examen: 3,  parEpreuve: 2,
    texte: "Dernière ligne droite : plus de thème nouveau, tes points faibles et un examen blanc tous les 3 jours." },
  libre:      { neuf: 0.5,  faible: 1,   examen: 0,  parEpreuve: 2,
    texte: "Tes points faibles d'abord, puis ce qui tombe le plus au BTS." }
};
// Mêmes chiffres que FORMATS_EXAMEN.blanc (examen.js, chargé par qcm.html seulement) : pour l'annonce sur l'accueil
const PLAN_EXAMEN_SECOURS = { U42: [20, 40], U43: [20, 40], U5: [25, 50], U3: [25, 50] };
const NOMS_COURTS_PLAN = { U41: "Maths", U42: "OGP", U43: "ETSO", U5: "Vision", U3: "Éco" };
const deNomPlan = n => (/^[AEIOUÉ]/.test(n) ? "d'" : "de ") + n;      // « de Vision », « d'Éco », « d'OGP »

function lirePlanStocke() {
  try { return JSON.parse(localStorage.getItem("plan") || "null"); } catch (e) { return null; }
}
function ecrirePlan(plan) {
  try { localStorage.setItem("plan", JSON.stringify(plan)); } catch (e) {}
}
function joursEntre(a, b) { return Math.round((b - a) / 864e5); }

// La période : selon les jours avant les écrits (calculerExamen) ; « libre » si l'élève est déjà opticien ou pendant les écrits
function phasePlan(ex) {
  if (ex === undefined) ex = calculerExamen();
  if (!ex || ex.etat !== "avant") return "libre";
  return ex.jours > 90 ? "decouverte" : ex.jours > 42 ? "melange" : ex.jours > 14 ? "faibles" : "fin";
}

// Les erreurs du dernier examen blanc (moins de 45 jours), par thème : questions de la copie encore ratées aujourd'hui
function erreursExamenRecentes(prog) {
  let copies = {};
  try { copies = JSON.parse(localStorage.getItem("examen-dernier") || "{}") || {}; } catch (e) {}
  const erreurs = {}, limite = Date.now() - 45 * 864e5;
  Object.values(copies).forEach(c => {
    if (!c || !Array.isArray(c.ids) || !(Number(c.date) >= limite)) return;
    c.ids.forEach(id => {
      if (prog[id] !== 0) return;
      const q = QUESTIONS.find(x => x.id === id);
      if (q) erreurs[q.epreuve + "/" + q.theme] = (erreurs[q.epreuve + "/" + q.theme] || 0) + 1;
    });
  });
  return erreurs;
}

// Un bilan par thème (questions ordinaires : hors entraînement et hors cas, comme etatNotion)
function statsThemesPlan() {
  const prog = lireProgression(), dues = new Set(questionsARevoir().map(idQuestion));
  const erreurs = erreursExamenRecentes(prog), themes = new Map();
  Catalogue.ordinaires().forEach(q => {
    const k = q.epreuve + "/" + q.theme;
    let s = themes.get(k);
    if (!s) {
      const ess = ESSENTIEL.find(n => n.epreuve === q.epreuve && n.theme === q.theme);
      s = { k, e: q.epreuve, t: q.theme, total: 0, tentees: 0, reussies: 0, aRevoir: 0, erreursExamen: erreurs[k] || 0, ess,
        rang: ess ? ESSENTIEL.indexOf(ess) : 999,
        poids: ess ? ess.tombe / ess.sur * ess.coef : (PLAN_COEF[q.epreuve] || 1) * PLAN_POIDS_HORS_ESSENTIEL };
      themes.set(k, s);
    }
    const id = idQuestion(q);
    s.total++;
    if (id in prog) { s.tentees++; if (prog[id] === 1) s.reussies++; }
    if (dues.has(id)) s.aRevoir++;
  });
  themes.forEach(s => { s.maitrise = s.total > 0 && s.reussies / s.total >= 0.8; });
  return [...themes.values()];
}

function scoreThemePlan(s, phase) {
  const p = PHASES_PLAN[phase];
  const neuf = s.total ? 1 - s.tentees / s.total : 0;
  const faible = s.tentees ? Math.min(1.5, (1 - s.reussies / s.tentees) + 0.15 * Math.min(3, s.aRevoir) + 0.2 * Math.min(3, s.erreursExamen)) : 0;
  return s.poids * (p.neuf * neuf + p.faible * faible) * (s.maitrise ? 0.15 : 1);
}

// n thèmes de plus, en dehors de ceux déjà pris (cles) et de ceux maîtrisés cette semaine (exclus)
function choisirThemesPlan(n, phase, stats, cles, exclus) {
  const total = stats.reduce((x, s) => x + s.tentees, 0);
  const parEpreuve = total < 30 ? 1 : PHASES_PLAN[phase].parEpreuve;
  const compte = {};
  stats.filter(s => cles.includes(s.k)).forEach(s => { compte[s.e] = (compte[s.e] || 0) + 1; });
  const libres = stats.filter(s => !cles.includes(s.k) && !exclus.includes(s.k));
  const ordre = (a, b) => b.score - a.score || a.rang - b.rang || b.poids - a.poids;
  let candidats = libres.map(s => Object.assign({ score: scoreThemePlan(s, phase) }, s)).filter(s => s.score > 0).sort(ordre);
  // Rien ne ressort (tout est maîtrisé, ou dernière ligne droite pour un élève qui n'a rien fait) : ce qui tombe le plus
  if (!candidats.length) candidats = libres.filter(s => !s.maitrise).map(s => Object.assign({ score: s.poids }, s)).sort(ordre);
  const pris = [];
  for (const s of candidats) {
    if (pris.length >= n) break;
    if ((compte[s.e] || 0) >= parEpreuve) continue;
    compte[s.e] = (compte[s.e] || 0) + 1;
    pris.push({ e: s.e, t: s.t });
  }
  return pris;
}

// Le plan de la semaine : { semaine (lundi), phase, themes: [{ e, t }], faits: ["U5/Worth"], examenFerme }
// null sans questions chargées. Écrit dans localStorage « plan » quand il change.
function planDeLaSemaine() {
  if (typeof QUESTIONS === "undefined" || typeof ESSENTIEL === "undefined" || !QUESTIONS.length) return null;
  const lundi = rythmeCle(rythmeLundi(rythmeMidi(0)));
  const phase = phasePlan();
  let plan = lirePlanStocke();
  const avant = JSON.stringify(plan);
  if (!plan || plan.semaine !== lundi || !Array.isArray(plan.themes)) plan = { semaine: lundi, themes: [], faits: [] };
  plan.phase = phase;
  plan.faits = Array.isArray(plan.faits) ? plan.faits : [];
  const stats = statsThemesPlan(), parCle = new Map(stats.map(s => [s.k, s]));
  // Un thème qui n'existe plus disparaît ; un thème maîtrisé cette semaine laisse sa place
  plan.themes = plan.themes.filter(t => {
    const s = t && parCle.get(t.e + "/" + t.t);
    if (s && s.maitrise && stats.some(x => !x.maitrise && !plan.themes.some(y => y.e === x.e && y.t === x.t))) {
      if (!plan.faits.includes(s.k)) plan.faits.push(s.k);
      return false;
    }
    return !!s;
  });
  if (plan.themes.length < PLAN_THEMES) {
    const cles = plan.themes.map(t => t.e + "/" + t.t);
    plan.themes = plan.themes.concat(choisirThemesPlan(PLAN_THEMES - plan.themes.length, phase, stats, cles, plan.faits));
  }
  if (JSON.stringify(plan) !== avant) ecrirePlan(plan);
  return plan;
}

// Le thème du jour en premier : un thème différent chaque jour, à tour de rôle
function themesDansLOrdreDuJour(plan) {
  const n = plan.themes.length;
  if (!n) return [];
  const i = rythmeMidi(0).getDay() % n;
  return plan.themes.slice(i).concat(plan.themes.slice(0, i));
}

// Le plan se montre à partir du 2e jour de révision
function planVisible() {
  return typeof QUESTIONS !== "undefined" && !premierJourDeRevision();
}

// Pourquoi ce thème : la raison principale, puis sa place dans les sujets
function raisonThemePlan(s) {
  const parts = [];
  if (!s.tentees) parts.push("jamais travaillé");
  else {
    if (s.erreursExamen) parts.push(s.erreursExamen + (s.erreursExamen > 1 ? " erreurs" : " erreur") + " au dernier examen blanc");
    parts.push(Math.round(s.reussies / s.tentees * 100) + " % de réussite");
    if (s.aRevoir) parts.push(s.aRevoir + (s.aRevoir > 1 ? " questions à revoir" : " question à revoir"));
    const neuves = s.total - s.tentees;
    if (neuves > 0) parts.push(neuves + (neuves > 1 ? " questions jamais faites" : " question jamais faite"));
  }
  if (s.ess) parts.push("tombé dans " + s.ess.tombe + " sujets sur " + s.ess.sur);
  else parts.push("tombe moins souvent");
  const t = parts.join(", ");
  return t.charAt(0).toUpperCase() + t.slice(1) + ".";
}

// ---------------- L'examen blanc du plan ----------------
function derniereCopieExamen() {
  let copies = {};
  try { copies = JSON.parse(localStorage.getItem("examen-dernier") || "{}") || {}; } catch (e) {}
  return Object.values(copies).filter(c => c && Number(c.date)).sort((a, b) => b.date - a.date)[0] || null;
}
// L'épreuve de l'examen : un examen commencé d'abord ; sinon les épreuves écrites jamais passées en examen blanc
// (la plus forte au coef d'abord), puis la plus faible note ; pas deux fois de suite la même.
function epreuveExamenPlan() {
  try {
    const enCours = JSON.parse(localStorage.getItem("examen-en-cours") || "{}") || {};
    const code = Object.keys(enCours).find(c => PLAN_EXAMEN_SECOURS[c]);
    if (code) return { code, enCours: true };
  } catch (e) {}
  let records = {};
  records = Coffre.lireJson("records");
  const derniere = derniereCopieExamen();
  let codes = Object.keys(PLAN_EXAMEN_SECOURS);
  if (derniere && codes.length > 1) codes = codes.filter(c => c !== derniere.epreuve);
  const note = c => (typeof records[c + "/examen"] === "number" ? records[c + "/examen"] : -1);
  codes.sort((a, b) => note(a) - note(b) || (PLAN_COEF[b] || 0) - (PLAN_COEF[a] || 0));
  return { code: codes[0], enCours: false };
}
// { code, nom, questions, minutes, enCours, dansJours } : dansJours = 0 si c'est aujourd'hui. null : pas d'examen dans le plan.
function prochainExamenPlan(phase) {
  const intervalle = PHASES_PLAN[phase || phasePlan()].examen;
  if (!intervalle) return null;
  const choix = epreuveExamenPlan(), derniere = derniereCopieExamen();
  const format = typeof FORMATS_EXAMEN !== "undefined" && FORMATS_EXAMEN.blanc[choix.code];
  const [questions, minutes] = format ? [format.questions, format.minutes] : PLAN_EXAMEN_SECOURS[choix.code];
  const depuis = derniere ? joursEntre(new Date(derniere.date), new Date()) : Infinity;
  return { code: choix.code, nom: NOMS_COURTS_PLAN[choix.code], questions, minutes, enCours: choix.enCours,
    dansJours: choix.enCours ? 0 : Math.max(0, intervalle - depuis) };
}
// L'examen blanc à proposer aujourd'hui sur l'écran du jour (null : rien, ou fermé aujourd'hui)
function examenBlancDuJour() {
  if (!planVisible()) return null;
  const ex = prochainExamenPlan();
  if (!ex || ex.dansJours > 0) return null;
  const plan = lirePlanStocke();
  if (plan && plan.examenFerme === rythmeCle(rythmeMidi(0))) return null;
  return ex;
}
// La grande carte (creerOutilDuJour) : la croix la range jusqu'à demain
function carteExamenBlanc(ex) {
  reserverInvitation("examen");                          // la seule proposition du jour
  return {
    id: "examen-plan", titre: "examen blanc " + deNomPlan(ex.nom), icone: "i-chrono", lien: "qcm.html#" + ex.code + "/examen",
    invite: ex.enCours ? "Termine ton examen blanc " + deNomPlan(ex.nom) : "Aujourd'hui : examen blanc " + deNomPlan(ex.nom),
    texte: ex.enCours ? "Il t'attend avec le temps qui restait. Ta note sur 20 et tes points faibles à la fin."
      : ex.questions + " questions en " + ex.minutes + " minutes, sans correction avant la fin, comme le jour de l'examen. Tes erreurs passent dans ton plan.",
    bouton: ex.enCours ? "Reprendre l'examen" : "Commencer l'examen blanc",
    fermer: () => {
      const plan = lirePlanStocke() || {};
      plan.examenFerme = rythmeCle(rythmeMidi(0));
      ecrirePlan(plan);
    }
  };
}

// ---------------- Affichage : la ligne du plan, et « Pourquoi ces thèmes ? » ----------------
// Une ligne « Cette semaine : … Aujourd'hui : … », et un détail replié : la raison de chaque thème, la période, l'examen blanc.
function creerLignePlan(profil) {
  if (!planVisible()) return null;
  const plan = planDeLaSemaine();
  if (!plan || !plan.themes.length) return null;
  const creer = (balise, classe, texte) => {
    const n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  };
  const stats = new Map(statsThemesPlan().map(s => [s.k, s]));
  const nomTheme = t => t.t + " (" + NOMS_COURTS_PLAN[t.e] + ")";
  const bloc = creer("div", "plan-semaine");
  const ligne = creer("p", "plan-ligne");
  ligne.append(creer("b", "", "Cette semaine : "), plan.themes.map(nomTheme).join(", ") + ".");
  if (plan.themes.length > 1) {
    // Le thème du jour mène tout droit à ses questions
    const t = themesDansLOrdreDuJour(plan)[0], jour = creer("span", "plan-jour", "Aujourd'hui\u00a0: "), lien = creer("a", "", t.t);
    lien.href = "qcm.html#" + t.e + "/" + encodeURIComponent(t.t);
    jour.append(lien, ".");
    ligne.append(" ", jour);
  }
  const details = creer("details", "plan-pourquoi");
  const resume = creer("summary", "", "Pourquoi ces thèmes ?");
  const liste = creer("ul", "plan-raisons");
  plan.themes.forEach(t => {
    const s = stats.get(t.e + "/" + t.t);
    const li = creer("li");
    li.dataset.epreuve = t.e;
    li.append(creer("b", "", nomTheme(t)), " ", s ? raisonThemePlan(s) : "");
    liste.appendChild(li);
  });
  details.append(resume, liste, creer("p", "plan-regle", PHASES_PLAN[plan.phase].texte + " Le plan change chaque lundi, et un thème maîtrisé laisse sa place au suivant."));
  const ex = prochainExamenPlan(plan.phase);
  if (ex) details.appendChild(creer("p", "plan-regle", ex.enCours ? "Ton examen blanc " + deNomPlan(ex.nom) + " t'attend."
    : "Prochain examen blanc : " + ex.nom + ", " + (ex.dansJours === 0 ? "aujourd'hui." : ex.dansJours === 1 ? "demain." : "dans " + ex.dansJours + " jours.")));
  let compte = false;
  details.addEventListener("toggle", () => {
    if (details.open && !compte) { compte = true; window.compter?.("plan-pourquoi", "Plan de révision : « Pourquoi ces thèmes ? » ouvert"); }
  });
  bloc.append(ligne, details);
  if (profil) bloc.classList.add("plan-profil");
  return bloc;
}

// Pour le sous-titre de la séance « Mon plan » (qcm.html) : « Ton plan de la semaine : Worth, Conjugaison, Prix et marges. »
function phrasePlanSeance() {
  if (!planVisible()) return "";
  const plan = planDeLaSemaine();
  return plan && plan.themes.length ? " Ton plan de la semaine : " + themesDansLOrdreDuJour(plan).map(t => t.t).join(", ") + "." : "";
}

// ---------- Mes amis : le résumé que voient les amis acceptés (compte.js l'envoie, amis.html l'affiche) ----------
// Jamais le détail question par question : des totaux seulement.
// questions = questions faites (hors cas, comme le profil) ; reussite = { U5: [réussies, faites], … } ;
// serie = jours de révision d'affilée ; semaine = effort de la semaine en cours (questions répondues, jours de révision) ;
// jour = date (AAAA-MM-JJ) du dernier jour où l'élève a répondu à une question (« Lina a révisé aujourd'hui » sur l'accueil).
// Définitions et Atelier ne chargent pas les questions : ce qui en dépend manque alors au résumé (sansQuestions), et
// compte.js garde le dernier compte connu. Avant le 23 déc. 2026, ces pages envoyaient « 0 question » aux amis et aux profs.
const sansQuestions = () => typeof QUESTIONS === "undefined" || !QUESTIONS.length;
function calculerResumeAmi() {
  const reussite = {};
  let questions = 0;
  EPREUVES.forEach(e => {
    const b = bilanQuestions(Catalogue.ordinaires(e.code));
    if (b.faites) reussite[e.code] = [b.reussies, b.faites];
    questions += b.faites;
  });
  const jours = reponsesParJour();
  const lundi = rythmeLundi(rythmeMidi(0));
  let q = 0, j = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(lundi);
    d.setDate(d.getDate() + i);
    const e = jours[rythmeCle(d)];
    if (e && e.n) { q += e.n; j++; }
  }
  const jour = Object.keys(jours).filter(k => jours[k].n > 0).sort().pop() || "";
  const vitrine = vitrinePourAutres();
  if (sansQuestions()) delete vitrine.themes;
  return Object.assign(sansQuestions() ? { sansQuestions: true } : { questions, reussite },
    { serie: calculerRythme().serie, semaine: { lundi: rythmeCle(lundi), questions: q, jours: j } }, jour ? { jour } : {}, vitrine);
}
// Ce que voient les amis (resumes) et la classe (liste des élèves qui se montrent) : les montures gagnées, celle que
// le compagnon porte, et les thèmes réussis (une série du thème finie à 80 % ou plus), sans aucun pourcentage
// (décisions de David, 10 déc. 2026). Lu directement dans le coffre : montures.js n'a pas besoin d'être chargé.
function vitrinePourAutres() {
  const m = Coffre.lireMontures(), g = m.g && typeof m.g === "object" ? m.g : {};
  const montures = Object.keys(g).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 400).sort((a, b) => a - b);
  const portee = montures.includes(Number(m.p)) ? Number(m.p) : 0;
  const records = Coffre.lireJson("records");
  const themes = [...new Set(Catalogue.ordinaires().map(x => x.epreuve + "/" + x.theme))].filter(k => Number(records[k]) >= 80).sort();
  let texte = themes.join("|");
  while (texte.length > 8000) { themes.pop(); texte = themes.join("|"); }
  return { montures, portee, themes: texte };
}
window.vitrinePourAutres = vitrinePourAutres;

// Espace prof : résumé envoyé aux profs de la classe de l'élève (compte.js : Classe.envoyer). Des totaux, jamais
// le détail des réponses : réussite par épreuve et par thème [réussies, faites], réponses des 28 derniers jours
// (nombre par jour), meilleures notes d'examen blanc et de sujet blanc (en %, comme records).
function calculerResumeClasse() {
  if (sansQuestions()) return null;        // il partira de la prochaine page qui les charge (accueil, QCM, profil)
  const p = lireProgression();
  const reussite = {}, themes = {};
  let questions = 0;
  EPREUVES.forEach(e => {
    const parTheme = {};
    let r = 0, f = 0;
    Catalogue.ordinaires(e.code).forEach(q => {
      const v = p[idQuestion(q)];
      if (v !== 0 && v !== 1) return;
      const t = parTheme[q.theme] || (parTheme[q.theme] = [0, 0]);
      t[1]++; f++;
      if (v === 1) { t[0]++; r++; }
    });
    if (f) { reussite[e.code] = [r, f]; themes[e.code] = parTheme; }
    questions += f;
  });
  const tous = reponsesParJour(), jours = {};
  for (let i = 0; i < 28; i++) {
    const k = rythmeCle(rythmeMidi(-i));
    if (tous[k] && tous[k].n) jours[k] = tous[k].n;
  }
  const records = Coffre.lireJson("records"), notes = {};
  Object.keys(records).forEach(k => {
    if (/^U\d+\/(examen|SUJET-[A-Z0-9-]+)$/.test(k) && typeof records[k] === "number") notes[k] = Math.max(0, Math.min(100, Math.round(records[k])));
  });
  // Cas pratiques (5 déc. 2026, choix de David) : le meilleur score de chaque cas fait, en %, jamais les réponses.
  // Seulement les cas qui existent encore sur le site (CAS), au plus 60 (règles).
  const cas = {};
  if (typeof CAS !== "undefined") CAS.forEach(c => {
    const k = c.epreuve + "/" + c.id;
    if (typeof records[k] === "number" && Object.keys(cas).length < 60) cas[k] = Math.max(0, Math.min(100, Math.round(records[k])));
  });
  return { questions, reussite, themes, jours, notes, cas };
}
// Dernière réponse à chaque question ordinaire faite (1 juste, 0 fausse) : sert à compter, sans nom, les questions
// les plus ratées de la classe (compte.js : la part de l'élève dans les totaux, corrigée à chaque envoi).
function etatsQuestionsClasse() {
  const p = lireProgression(), etats = {};
  Catalogue.ordinaires().forEach(q => {
    const id = idQuestion(q), v = p[id];
    if (v === 0 || v === 1) etats[id] = v;
  });
  return etats;
}

// Accueil, carte « Aujourd'hui » : les amis qui ont révisé aujourd'hui (pseudos), rangés par compte.js (Amis.apercu).
// Rien à dire : pas de ligne. Jamais de chiffre ni de rang.
function phraseAmisRevises(noms) {
  if (!noms || !noms.length) return "";
  if (noms.length === 1) return noms[0] + " a révisé aujourd'hui.";
  if (noms.length === 2) return noms[0] + " et " + noms[1] + " ont révisé aujourd'hui.";
  const autres = noms.length - 2;
  return noms[0] + ", " + noms[1] + " et " + autres + (autres > 1 ? " autres amis ont" : " autre ami a") + " révisé aujourd'hui.";
}
function ligneAmisRevises() {
  const p = document.createElement("p");
  p.className = "jour-amis";
  // Une demande reçue passe avant : quelqu'un attend une réponse
  const d = window.amisDemandes || 0;
  const phrase = d ? (d > 1 ? d + " demandes d'ami t'attendent." : "Une demande d'ami t'attend.") : phraseAmisRevises(window.amisRevises);
  p.hidden = !phrase;
  if (phrase) {
    const a = document.createElement("a");
    a.href = "amis.html";
    a.textContent = phrase;
    p.appendChild(a);
  }
  return p;
}
// Ce qu'on sait déjà des amis sans attendre la connexion (accueil, profil) : { demandes, amis, revises, visages }, l'aperçu gardé
// dans l'onglet (compte.js, « amis-apercu »), sinon le nombre de demandes gardé avec le dessin du menu. {} sans compte.
function amisConnus() {
  const uid = Coffre.lireTexte("compte-uid");
  if (!uid) return {};
  let a = null;
  try { a = JSON.parse(sessionStorage.getItem("amis-apercu") || "null"); } catch (e) {}
  return a && a.uid === uid && a.jour === jourLocal() ? a : { demandes: Number((Coffre.lireJson("entete").d || {}).demandes) || 0 };
}
// Appelée quand compte.js connaît la réponse : met la ligne à jour dans la carte déjà affichée
function majAmisRevises(noms, demandes) {
  window.amisRevises = noms || [];
  window.amisDemandes = demandes || 0;
  document.querySelectorAll(".jour-amis").forEach(ancienne => ancienne.replaceWith(ligneAmisRevises()));
}
