// ==============================================================
//  L'ESSENTIEL DU BTS OL · les notions les plus rentables
//
//  Pour chaque thème de QCM :
//    frequence : nombre de sessions où il est tombé / sessions analysées
//                (voir les analyses dans notes/analyse-XX.md)
//    coef      : coefficient de l'épreuve au BTS
//  Priorité = (tombé ÷ analysées) × coef. Plus c'est haut, plus ça rapporte.
//  On garde les notions dont la priorité est d'au moins 2.
//
//  Pour ajouter ou corriger une notion : modifie la liste ci-dessous.
//  Le "theme" doit être écrit EXACTEMENT comme dans le fichier de questions.
// ==============================================================

const ESSENTIEL_SOURCE = [
  // Analyse de la vision (coef 6, sujets 2017-2024)
  { epreuve: "U5",  theme: "Worth",                         tombe: 4, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Anisométropie",                 tombe: 4, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Lentilles",                     tombe: 4, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Réfraction",                    tombe: 4, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Examen préliminaire",           tombe: 3, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Masquage et phories",           tombe: 3, sur: 4, coef: 6 },
  { epreuve: "U5",  theme: "Pathologie",                    tombe: 3, sur: 4, coef: 6 },

  // Économie et gestion (coef 5, sujets 2017-2024)
  { epreuve: "U3",  theme: "Marché et zone de chalandise",  tombe: 4, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Mercatique et communication",   tombe: 4, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Prix et marges",                tombe: 4, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Analyse financière",            tombe: 3, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Seuil de rentabilité",          tombe: 3, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Droit du travail",              tombe: 2, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Investissement et financement", tombe: 2, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Droit des entreprises",         tombe: 2, sur: 5, coef: 5 },
  { epreuve: "U3",  theme: "Réglementation de l'opticien",  tombe: 2, sur: 5, coef: 5 },

  // Optique géométrique et physique (coef 3, sujets 2018-2026)
  { epreuve: "U42", theme: "Conjugaison",                   tombe: 7, sur: 7, coef: 3 },
  { epreuve: "U42", theme: "Champs et diaphragmes",         tombe: 7, sur: 7, coef: 3 },
  { epreuve: "U42", theme: "Ouverture et résolution",       tombe: 6, sur: 7, coef: 3 },
  { epreuve: "U42", theme: "Doublets et achromatisme",      tombe: 6, sur: 7, coef: 3 },
  { epreuve: "U42", theme: "Lunettes afocales",             tombe: 5, sur: 7, coef: 3 },
  { epreuve: "U42", theme: "Transmission et antireflet",    tombe: 5, sur: 7, coef: 3 },

  // Étude technique des systèmes optiques (coef 3, sujets 2017-2024)
  { epreuve: "U43", theme: "Chaîne des conjugués",          tombe: 8, sur: 8, coef: 3 },
  { epreuve: "U43", theme: "Étude des champs",              tombe: 8, sur: 8, coef: 3 },
  { epreuve: "U43", theme: "Liaisons mécaniques",           tombe: 8, sur: 8, coef: 3 },
  { epreuve: "U43", theme: "Œil et instrument",             tombe: 6, sur: 8, coef: 3 },

  // Mathématiques (coef 2, sujets 2016-2023)
  { epreuve: "U41", theme: "Statistique",                   tombe: 5, sur: 5, coef: 2 },
  { epreuve: "U41", theme: "Fonctions",                     tombe: 5, sur: 5, coef: 2 }
];

// Calcul de la priorité et classement, de la plus rentable à la moins rentable
const ESSENTIEL = ESSENTIEL_SOURCE
  .map(n => ({ ...n, priorite: Math.round((n.tombe / n.sur) * n.coef * 100) / 100 }))
  .sort((a, b) => b.priorite - a.priorite || b.tombe / b.sur - a.tombe / a.sur);

const estEssentiel = (epreuve, theme) => ESSENTIEL.some(n => n.epreuve === epreuve && n.theme === theme);

// Questions « d'entraînement » (entrainement: true, fichiers entrainement-<épreuve>.js chargés par qcm.html seulement) :
// les mêmes notions avec d'autres chiffres, pour s'entraîner plus. Elles ne comptent NI dans l'Essentiel, NI dans
// « Tous les QCM », NI dans la révision espacée : seulement dans leur propre compteur, sur la page de l'épreuve.
// Les questions des cas pratiques sont comptées à part (en cas), jamais dans un total de questions ni dans la
// maîtrise d'une notion (décision de David, 2026-11-22). La règle vit dans catalogue.js ; calculateurs.html
// charge ce fichier sans les questions, d'où la garde.
const questionsOrdinaires = (epreuve, theme) => (typeof Catalogue === "undefined" ? [] : Catalogue.ordinaires(epreuve, theme));

// ---------------- La progression de l'élève ----------------
// Elle est gardée dans le navigateur de l'élève. S'il se connecte (compte.js),
// elle est aussi sauvegardée en ligne pour la retrouver sur ses autres appareils.
// Pour chaque question : 1 = bien répondu la dernière fois, 0 = raté.
// Repère d'une question : son identifiant stable (champ id, ex. « U5-012 ») s'il existe.
// Avec un id, on peut corriger l'énoncé sans faire perdre la progression aux élèves.
// Sans id, on garde l'ancien repère (épreuve + énoncé).
function ancienIdQuestion(q) { return q.epreuve + "|" + q.question; }
function idQuestion(q) { return q.id || ancienIdQuestion(q); }

// Range sous l'identifiant stable ce qui avait été noté sous l'ancien repère.
// prog = { repère: 1|0 }, temps = { repère: horodatage }, revs = { repère: {n, j, t} }.
// En cas de doublon, on garde le plus récent. Renvoie true si quelque chose a changé.
function migrerAnciennesCles(prog, temps, revs) {
  if (typeof QUESTIONS === "undefined") return false;
  let change = false;
  for (const q of QUESTIONS) {
    if (!q.id) continue;
    const a = ancienIdQuestion(q), n = q.id;
    if (prog && a in prog) {
      if (!(n in prog) || (temps[a] || 0) > (temps[n] || 0)) {
        prog[n] = prog[a];
        if (temps[a]) temps[n] = temps[a];
      }
      delete prog[a];
      change = true;
    }
    if (temps && a in temps) { delete temps[a]; change = true; }
    if (revs && a in revs) {
      const va = revs[a], vn = revs[n];
      if (!vn || ((va && va.t) || 0) > (vn.t || 0)) revs[n] = va;
      delete revs[a];
      change = true;
    }
  }
  return change;
}

// Les données copiées dans le compte en ligne passent toutes par le coffre (coffre.js, chargé avant) :
// lecture sans plantage, liste des clés, fusion entre appareils.
// Note un changement pas encore envoyé en ligne, puis prévient compte.js
function marquerEnAttente(type, cle, valeur) { Coffre.marquerEnAttente(type, cle, valeur); }

function lireProgression() { return Coffre.lireJson("progression"); }
// Heure de la dernière réponse à chaque question : sert à garder la plus récente
// quand deux appareils ont répondu à la même question.
function lireTempsReponses() { return Coffre.lireJson("progression-t"); }
// detail (facultatif) = { calcul: résultat de corrigerCalcul } ou { choix: numéro dans q.choix } :
// sert à ranger l'erreur par type dans « À revoir » (typeErreur, plus bas).
function noterReponse(q, juste, detail) {
  const id = idQuestion(q), maintenant = Date.now();
  const p = lireProgression(), t = lireTempsReponses();
  p[id] = juste ? 1 : 0;
  t[id] = maintenant;
  Coffre.ecrireJson("progression", p);
  Coffre.ecrireJson("progression-t", t);
  noterTypeErreur(q, juste, detail);
  marquerEnAttente("progression-t", id, maintenant);
  marquerEnAttente("progression", id, juste ? 1 : 0);
  compterJour(juste);
  return planifierRevision(q, juste);
}

// Nombre de réponses données chaque jour, sur cet appareil seulement (localStorage « jours »,
// 70 jours au plus) : sert à la série de jours (rythme.js). progression-t ne suffit pas : il ne garde
// que la dernière réponse à chaque question, et refaire aujourd'hui une question d'hier l'enlèverait
// du compte d'hier. ok = l'objectif du jour (localStorage « objectif ») a été atteint ce jour-là.
// j = réponses justes ce jour-là (ajouté le 2026-11-14 : un jour plus ancien n'a pas de j, rythme.js le recalcule).
// La série reste fondée sur l'effort (n) ; j sert seulement à dire le résultat à côté.
function compterJour(juste) {
  try {
    const jours = JSON.parse(localStorage.getItem("jours") || "{}") || {};
    const k = jourLocal(), objectif = Number(localStorage.getItem("objectif")) || 0;
    const e = jours[k] || { n: 0 };
    e.n = (Number(e.n) || 0) + 1;
    e.j = (Number(e.j) || 0) + (juste ? 1 : 0);
    if (objectif && e.n >= objectif) e.ok = true;
    jours[k] = e;
    const garde = {};
    Object.keys(jours).sort().slice(-70).forEach(j => { garde[j] = jours[j]; });
    localStorage.setItem("jours", JSON.stringify(garde));
  } catch (e) {}
}

// Missions du jour (rythme.js, missionsDuJour) : ce que les autres données ne disent pas, compté pour aujourd'hui
// seulement (localStorage « missions » = { le: "AAAA-MM-JJ", atelier: niveaux réussis, affilee: la plus longue suite
// de bonnes réponses }). Les bonnes réponses viennent de « jours ». Chaque mission faite donne un étui (etuis.js).
function compterMission(type, suite) {
  try {
    const k = jourLocal();
    let m = Coffre.lireJson("missions");
    if (m.le !== k) m = { le: k };
    m[type] = suite === undefined ? (Number(m[type]) || 0) + 1 : Math.max(Number(m[type]) || 0, suite);
    Coffre.ecrireJson("missions", m);
    if (typeof Etuis !== "undefined") Etuis.verifierBientot();
  } catch (e) {}
}

// Au chargement : on passe les anciennes données (repérées par l'énoncé) sous les identifiants stables,
// dans ce navigateur et dans ce qui attend d'être envoyé en ligne.
(function () {
  try {
    const p = lireProgression(), t = lireTempsReponses(), r = lireRevisions();
    if (migrerAnciennesCles(p, t, r)) {
      Coffre.ecrireJson("progression", p);
      Coffre.ecrireJson("progression-t", t);
      Coffre.ecrireJson("revisions", r);
    }
    const at = Coffre.lireJson("attente");
    const ap = at.progression || {}, att = at["progression-t"] || {}, ar = at.revisions || {};
    if (migrerAnciennesCles(ap, att, ar)) {
      at.progression = ap; at["progression-t"] = att; at.revisions = ar;
      Coffre.ecrireJson("attente", at);
    }
  } catch (e) {}
})();

// ---------------- Révision espacée ----------------
// Une question ratée revient le lendemain. Réussie le jour où elle revient, elle revient
// de plus en plus tard : 1, 3, 7, 14 puis 30 jours. Réussie à 30 jours : elle est acquise.
// Ratée à n'importe quel moment : elle repart à 1 jour.
// Stockage : localStorage « revisions » = { id: { n: étape, j: "AAAA-MM-JJ" ou "" si acquise, t: horodatage } }
const INTERVALLES = [1, 3, 7, 14, 30];

function jourLocal(decalage) {
  const d = new Date();
  d.setDate(d.getDate() + (decalage || 0));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function lireRevisions() { return Coffre.lireJson("revisions"); }
function ecrireRevision(id, entree) {
  const r = lireRevisions();
  r[id] = entree;
  Coffre.ecrireJson("revisions", r);
  marquerEnAttente("revisions", id, entree);
}

// Renvoie ce qui se passe pour cette question : { jours: n } (prochain retour), { acquise: true }, ou null.
function planifierRevision(q, juste) {
  if (q.entrainement) return null;          // une question d'entraînement ne revient pas dans « À revoir »
  const id = idQuestion(q);
  const r = lireRevisions()[id];
  const aujourdhui = jourLocal();
  if (!juste) {
    ecrireRevision(id, { n: 0, j: jourLocal(INTERVALLES[0]), t: Date.now() });
    return { jours: INTERVALLES[0] };
  }
  if (!r || !r.j) return null;              // jamais ratée, ou déjà acquise
  if (r.j > aujourdhui) return null;        // pas encore le jour : on ne compte pas
  const etape = r.n + 1;
  if (etape >= INTERVALLES.length) {
    ecrireRevision(id, { n: etape, j: "", t: Date.now() });
    return { acquise: true };
  }
  ecrireRevision(id, { n: etape, j: jourLocal(INTERVALLES[etape]), t: Date.now() });
  return { jours: INTERVALLES[etape] };
}

// Les questions à revoir aujourd'hui (retard compris), toutes épreuves confondues
// ---------------- Le type de chaque erreur (pour trier « À revoir ») ----------------
// localStorage « erreurs-types » = { id: type } : le type de la DERNIÈRE erreur à chaque question ratée
// (effacé dès que la question est réussie). Sur cet appareil seulement, jamais envoyé.
// Types : signe, unite (repérés par corrigerCalcul), les erreurs-types d'éco (marque-marge, ht-ttc, mois),
// et notion (tout le reste : formule ou notion, et tout QCM raté sans type précisé).
// Une question peut préciser ses pièges avec le champ facultatif « erreurs » :
//   QCM : erreurs: { 2: "marque-marge" }  (numéro du choix dans q.choix → type)
//         ou erreurs: { 2: { type: "brut-net", message: "C'est le salaire net…" } }
//   calcul : erreurs: [{ valeur: 25, type: "marque-marge", message: "…" }]  (valeur obtenue avec cette erreur)
//   calcul posé : le même tableau dans une étape (etapes[k].erreurs)
// « message » (facultatif, 200 caractères au plus) : la phrase qui explique le piège, affichée sous le verdict
// (titre « Faux · piège connu »). Format : notes/coordination/erreurs-et-calcul-pose.md.
const TYPES_ERREUR = {
  signe: { nom: "Signe", aide: "Tu te trompes surtout de signe. Relis les conventions : sens de la lumière, mesures algébriques, objet ou image réel ou virtuel.", lien: ["qcm.html#U42", "Les conventions de signes (OGP)"] },
  unite: { nom: "Unité", aide: "Ta valeur est souvent juste à une puissance de 10 près. Convertis tout dans l'unité demandée avant de calculer (mm et m, dioptries, pourcentages).", lien: null },
  "marque-marge": { nom: "Marque ou marge", aide: "Taux de marque et taux de marge se confondent. Le taux de marque se calcule sur le prix de vente HT, le taux de marge sur le coût d'achat.", lien: ["qcm.html#U3", "Les formules de gestion (Éco)"] },
  "brut-net": { nom: "Brut ou net", aide: "Tu confonds brut, net et coût employeur. Le net = brut − cotisations salariales ; le coût pour l'employeur = brut + cotisations patronales.", lien: ["qcm.html#U3", "Le droit du travail (Éco)"] },
  "ht-ttc": { nom: "HT ou TTC", aide: "Tu mélanges HT et TTC. Les marges et les coefficients se calculent en HT ; on passe au TTC à la fin, avec le bon taux de TVA.", lien: ["qcm.html#U3", "Les formules de gestion (Éco)"] },
  mois: { nom: "Mois ou année", aide: "Ton résultat est 12 fois trop grand ou trop petit : vérifie si on te demande un montant par mois ou par an.", lien: null },
  notion: { nom: "Formule ou notion", aide: "Ici, c'est la formule ou la notion qui manque. Relis la définition du thème avant de refaire la question.", lien: ["definitions.html", "Les définitions"] }
};
const TYPES_ERREUR_ECO = ["marque-marge", "ht-ttc", "brut-net", "mois"];
function lireTypesErreurs() {
  try { return JSON.parse(localStorage.getItem("erreurs-types") || "{}") || {}; } catch (e) { return {}; }
}
// La valeur tapée tombe-t-elle sur « cible » ? Tolérance de la bonne réponse, ou 1 % de la cible si c'est plus large
// (l'élève a pu arrondir en route).
function valeurTombeSur(reponse, valeur, cible) {
  const dec = reponse.decimales === undefined ? 2 : reponse.decimales;
  const tol = reponse.tolerance !== undefined ? reponse.tolerance
    : reponse.toleranceRelative !== undefined ? Math.abs(cible) * reponse.toleranceRelative : 0.5 * 10 ** -dec;
  return Math.abs(valeur - cible) <= Math.max(tol, Math.abs(cible) * 0.01) + 1e-9;
}
// Le piège prévu par la question (champ « erreurs ») dans lequel l'élève est tombé : { type, message? } ou null.
// detail : { choix } (QCM), { calcul } (calcul), { calcul, reponse, erreurs } (étape d'un calcul posé).
function piegeDe(q, detail) {
  detail = detail || {};
  const c = detail.calcul, rep = detail.reponse || q.reponse, liste = detail.erreurs || q.erreurs;
  if (c && rep) {
    if (!Array.isArray(liste) || typeof c.valeur !== "number") return null;
    const e = liste.find(e => e && typeof e.valeur === "number" && valeurTombeSur(rep, c.valeur, e.valeur));
    return e && TYPES_ERREUR[e.type] ? { type: e.type, message: e.message || "" } : null;
  }
  if (detail.choix !== undefined && detail.choix !== null && q.erreurs && !Array.isArray(q.erreurs)) {
    const e = q.erreurs[detail.choix];
    if (typeof e === "string") return TYPES_ERREUR[e] ? { type: e, message: "" } : null;
    if (e && TYPES_ERREUR[e.type]) return { type: e.type, message: e.message || "" };
  }
  return null;
}
function typeErreur(q, detail) {
  detail = detail || {};
  const c = detail.calcul, rep = detail.reponse || q.reponse;   // calcul posé : la réponse de l'étape ratée
  if (c && rep) {
    if (c.etat === "signe") return "signe";
    if (c.etat === "unite") return "unite";
    const p = piegeDe(q, detail);
    if (p) return p.type;
    // Erreurs-types d'éco reconnues toutes seules : × 12 (mois / an) et HT / TTC (TVA 20 %, 10 %, 5,5 %)
    // Seulement pour un montant en euros (un pourcentage ou un nombre de jours × 1,2 ne serait pas une erreur de TVA)
    if (q.epreuve === "U3" && typeof c.valeur === "number" && rep.valeur && /€/.test(rep.unite || "")) {
      const V = rep.valeur;
      if (valeurTombeSur(rep, c.valeur, V * 12) || valeurTombeSur(rep, c.valeur, V / 12)) return "mois";
      if ([1.2, 1.1, 1.055].some(k => valeurTombeSur(rep, c.valeur, V * k) || valeurTombeSur(rep, c.valeur, V / k))) return "ht-ttc";
    }
    return "notion";
  }
  const p = piegeDe(q, detail);
  return p ? p.type : "notion";
}
function noterTypeErreur(q, juste, detail) {
  try {
    const types = lireTypesErreurs(), id = idQuestion(q);
    if (juste) delete types[id];
    else types[id] = typeErreur(q, detail);
    localStorage.setItem("erreurs-types", JSON.stringify(types));
  } catch (e) {}
}
// Type d'erreur d'une question à revoir (notion si on ne sait pas : erreur notée avant ce tri, ou sur un autre appareil)
function typeErreurDe(q) {
  const t = lireTypesErreurs()[idQuestion(q)];
  return TYPES_ERREUR[t] ? t : "notion";
}

function questionsARevoir() {
  const r = lireRevisions(), aujourdhui = jourLocal();
  return QUESTIONS.filter(q => { const e = r[idQuestion(q)]; return e && e.j && e.j <= aujourdhui; });
}
// Révisions des questions qui existent encore (une question supprimée ou réécrite sans id
// ne doit plus compter). Sans la liste des questions, on compte tout.
function revisionsValides() {
  const r = lireRevisions();
  if (typeof QUESTIONS === "undefined" || !QUESTIONS.length) return Object.values(r);
  return QUESTIONS.map(q => r[idQuestion(q)]).filter(Boolean);
}
// Nombre de questions à revoir aujourd'hui
function nombreARevoir() {
  const aujourdhui = jourLocal();
  return revisionsValides().filter(e => e && e.j && e.j <= aujourdhui).length;
}
// Prochaine date de révision après aujourd'hui, et combien de questions ce jour-là
function prochaineRevision() {
  const aujourdhui = jourLocal();
  const dates = revisionsValides().map(e => e && e.j).filter(j => j && j > aujourdhui).sort();
  if (!dates.length) return null;
  return { j: dates[0], nombre: dates.filter(d => d === dates[0]).length };
}

// Profil de l'élève (pseudo, année, avatar) : visible par lui seul
function lireProfil() { return Coffre.lireJson("profil"); }
function enregistrerProfil(p) {
  Coffre.ecrireJson("profil", p);
  for (const [cle, val] of Object.entries(p)) marquerEnAttente("profil", cle, val);
}

// Une notion est « maîtrisée » quand au moins 80 % de ses questions
// ont été réussies à la dernière tentative.
function etatNotion(epreuve, theme) {
  const p = lireProgression();
  const qs = questionsOrdinaires(epreuve, theme);
  const reussies = qs.filter(q => p[idQuestion(q)] === 1).length;
  const tentees = qs.filter(q => idQuestion(q) in p).length;
  return {
    total: qs.length,
    reussies,
    tentees,
    maitrisee: qs.length > 0 && reussies / qs.length >= 0.8
  };
}

// ---------------- Barres de progression ----------------
// Pour une liste de questions : combien ont déjà été faites, et combien réussies (dernière tentative).
function bilanQuestions(qs) {
  const p = lireProgression();
  let faites = 0, reussies = 0;
  qs.forEach(q => {
    const v = p[idQuestion(q)];
    if (v !== undefined) { faites++; if (v === 1) reussies++; }
  });
  return { total: qs.length, faites, reussies };
}
const questionsEssentielles = () => questionsOrdinaires().filter(q => estEssentiel(q.epreuve, q.theme));

// Les trois grandes mesures : l'essentiel et tous les QCM (questions FAITES),
// et le niveau de maîtrise (questions RÉUSSIES à la dernière tentative, sur tout le site).
function bilansGeneraux() {
  const essentiel = bilanQuestions(questionsEssentielles());
  const qcm = bilanQuestions(questionsOrdinaires());
  // Pour la maîtrise, la barre ne montre que les réussies : « faites » = « réussies »
  const maitrise = { total: qcm.total, faites: qcm.reussies, reussies: qcm.reussies };
  return { essentiel, qcm, maitrise };
}

// « Bien réussi » : au moins 80 % de réussies (comme le palier « Très bien » d'une série, et la notion maîtrisée).
// Sous ce seuil, une liste toute faite n'a ni coche ni vert : faite ne veut pas dire acquise.
const SEUIL_BIEN_REUSSI = 0.8;
const estBienReussi = bilan => !!bilan.total && bilan.reussies / bilan.total >= SEUIL_BIEN_REUSSI;
const motReussies = n => n + (n > 1 ? " réussies" : " réussie");

// Crée une barre : partie pleine = réussies, partie claire = faites mais ratées, vide = à découvrir.
// options : { motPct (mot après le pourcentage, ex. « faites »), titre, petite, detail (texte qui remplace le détail automatique), extra (texte ajouté), aria (texte lu par les lecteurs d'écran) }
function creerBarreProgression(bilan, options) {
  options = options || {};
  const largeur = n => (bilan.total ? Math.min(100, (n / bilan.total) * 100) : 0);
  const pFaites = Math.round(largeur(bilan.faites));
  const bloc = document.createElement("div");
  bloc.className = "progression-bloc" + (options.petite ? " petite" : "") + (bilan.total && bilan.faites >= bilan.total && estBienReussi(bilan) ? " fini" : "");
  bloc.innerHTML =
    (options.titre ? '<div class="progression-tete"><span class="progression-titre"></span><span class="progression-pct"></span></div>' : "") +
    '<div class="progression-barre" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span class="part-reussies"></span><span class="part-ratees"></span></div>' +
    '<small class="progression-detail"></small>';
  if (options.titre) {
    bloc.querySelector(".progression-titre").textContent = options.titre;
    bloc.querySelector(".progression-pct").textContent = pFaites + " %" + (options.motPct ? " " + options.motPct : "");
  }
  let detail = options.detail;
  if (!detail) {
    if (bilan.faites === 0) detail = options.petite ? "Pas encore commencé" : bilan.total + " questions · pas encore commencé";
    else if (bilan.faites >= bilan.total) detail = (estBienReussi(bilan) ? "✓ Tout fait · " + motReussies(bilan.reussies) + " sur " + bilan.total
      : bilan.faites + " / " + bilan.total + " faites · " + motReussies(bilan.reussies));
    else detail = bilan.faites + " / " + bilan.total + (bilan.faites > 1 ? " faites · " : " faite · ") + motReussies(bilan.reussies) + " · " + (bilan.total - bilan.faites) + " à découvrir";
  }
  bloc.querySelector(".progression-detail").textContent = detail + (options.extra ? " · " + options.extra : "");
  const barre = bloc.querySelector(".progression-barre");
  barre.setAttribute("aria-valuenow", pFaites);
  barre.setAttribute("aria-label", options.aria ||
    (options.titre || "Progression") + " : " + pFaites + " % fait, " + bilan.reussies + (bilan.reussies > 1 ? " questions réussies sur " : " question réussie sur ") + bilan.total);
  // Les barres partent de zéro puis se remplissent (l'animation est coupée si l'élève l'a désactivée)
  const r = bloc.querySelector(".part-reussies"), m = bloc.querySelector(".part-ratees");
  const remplir = () => {
    r.style.width = largeur(bilan.reussies) + "%";
    m.style.width = Math.max(0, largeur(bilan.faites) - largeur(bilan.reussies)) + "%";
  };
  requestAnimationFrame(() => requestAnimationFrame(remplir));
  return bloc;
}

// Ordre d'une série : d'abord les questions jamais faites, puis les ratées, puis les réussies
// (chaque groupe mélangé). Ainsi l'élève ne retombe pas sans cesse sur les mêmes questions.
function ordonnerParProgression(qs, melanger) {
  const p = lireProgression();
  const groupe = v => (v === undefined ? 0 : v === 0 ? 1 : 2);
  const groupes = [[], [], []];
  qs.forEach(q => groupes[groupe(p[idQuestion(q)])].push(q));
  return groupes.flatMap(g => melanger(g));
}

// ---------------- Thèmes pas encore vus en cours, thèmes de 2e année ----------------
// L'élève coche dans le QCM les thèmes pas encore vus en cours (clé « pas-vu » : { "U41/Suites": { v: 1, t } },
// v = 1 coché, 0 décoché, t = heure du choix : le plus récent gagne entre appareils, coffre.js).
// Un élève de 1re année voit aussi passer en fin de liste les thèmes de 2e année (ANNEES_THEMES, epreuves.js).
// Rien n'est jamais caché : ces thèmes changent seulement de place.
function lirePasVu() { return Coffre.lireJson("pas-vu"); }
function estPasVu(epreuve, theme) { const e = lirePasVu()[epreuve + "/" + theme]; return !!(e && e.v); }
function marquerPasVu(epreuve, theme, oui) {
  const p = lirePasVu();
  p[epreuve + "/" + theme] = { v: oui ? 1 : 0, t: Date.now() };
  Coffre.ecrireJson("pas-vu", p);
  try { window.dispatchEvent(new Event("progression-modifiee")); } catch (e) {}   // compte.js envoie le choix en ligne
}
function enPremiereAnnee() { return String(lireProfil().annee || "").startsWith("1re"); }
function estDeDeuxiemeAnnee(epreuve, theme) {
  const annees = (typeof ANNEES_THEMES !== "undefined" && ANNEES_THEMES[epreuve]) || {};
  return enPremiereAnnee() && annees[theme] === 2;
}
// 0 = à travailler maintenant, 1 = pas encore vu en cours (coché), 2 = vu en 2e année (élève de 1re année)
function rangTheme(epreuve, theme) { return estDeDeuxiemeAnnee(epreuve, theme) ? 2 : estPasVu(epreuve, theme) ? 1 : 0; }
// Le rang d'une question : son année propre (ANNEES_QUESTIONS, epreuves.js) passe avant celle de son thème.
// Une question de 1re année dans un thème de 2e année vient donc avec celles à travailler maintenant.
// Vrai seulement pour un élève de 1re année (sinon aucune question n'est « de 2e année »)
function estQuestionDeDeuxiemeAnnee(q) {
  if (!enPremiereAnnee()) return false;
  const propre = typeof ANNEES_QUESTIONS !== "undefined" && ANNEES_QUESTIONS[q.id];
  return propre ? propre === 2 : estDeDeuxiemeAnnee(q.epreuve, q.theme);
}
function rangQuestion(q) { return estQuestionDeDeuxiemeAnnee(q) ? 2 : estPasVu(q.epreuve, q.theme) ? 1 : 0; }
// Une liste de questions, rang par rang ; ordonner(liste) range chaque groupe (ex. ordonnerParProgression)
function ordonnerParRangTheme(qs, ordonner) {
  const groupes = [[], [], []];
  qs.forEach(q => groupes[rangQuestion(q)].push(q));
  return groupes.flatMap(g => (g.length ? ordonner(g) : []));
}

// ---------------- En septembre : « Tu passes en 2e année ? » ----------------
// Du 1er septembre au 31 octobre, un élève dont le profil dit « 1re année » voit un bandeau (accueil, liste des
// épreuves du QCM). Une réponse, ou une année choisie dans le profil, vaut pour toute l'année scolaire
// (clé « passage-demande » = année de la rentrée, 2026 pour 2026-2027).
function anneeScolaire(d) { d = d || new Date(); return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; }
function noterAnneeRepondue() { Coffre.ecrireTexte("passage-demande", String(anneeScolaire())); }
function proposerPassage(lieu) {
  const auj = new Date();
  if (!lieu || auj.getMonth() < 8 || auj.getMonth() > 9 || !enPremiereAnnee()) return;
  if (Coffre.lireTexte("passage-demande") === String(anneeScolaire(auj)) || document.querySelector(".bandeau-passage")) return;
  const b = document.createElement("section");
  b.className = "bandeau-passage";
  b.setAttribute("aria-label", "Passage en 2e année");
  b.innerHTML = '<p class="bandeau-passage-texte">C\'est la rentrée. Tu passes en 2e année\u00a0?</p>' +
    '<button type="button" class="bouton" data-r="oui">Oui</button>' +
    '<button type="button" class="bouton secondaire" data-r="non">Non, je suis en 1re année</button>';
  b.querySelector('[data-r="oui"]').onclick = () => {
    enregistrerProfil(Object.assign(lireProfil(), { annee: "2e année de BTS" }));
    noterAnneeRepondue();
    b.innerHTML = '<p class="bandeau-passage-texte" role="status" tabindex="-1">C\'est noté. Ton profil dit maintenant 2e année.</p>';
    b.querySelector("p").focus();
  };
  b.querySelector('[data-r="non"]').onclick = () => { noterAnneeRepondue(); b.remove(); };
  lieu.insertBefore(b, lieu.firstChild);
}

// « Tu es en quelle année ? » (décision de David, 3 déc. 2026) : en haut de la liste des épreuves du QCM, à un
// élève dont le profil ne dit pas son année. Bandeau discret, jamais de fenêtre qui bloque. Montré pendant
// 3 visites au plus (une visite = un onglet ouvert, compté dans « annee-demandee »), puis plus jamais.
// « Plus tard » le cache jusqu'à la visite suivante. La réponse va dans le profil (champ annee, modifiable).
function demanderAnnee(lieu) {
  if (!lieu || lireProfil().annee || document.querySelector(".bandeau-annee")) return;
  let vue = false, plusTard = false;
  try { vue = sessionStorage.getItem("annee-vue") === "1"; plusTard = sessionStorage.getItem("annee-plus-tard") === "1"; } catch (e) {}
  if (plusTard) return;
  if (!vue) {
    const n = parseInt(Coffre.lireTexte("annee-demandee"), 10) || 0;
    if (n >= 3) return;
    Coffre.ecrireTexte("annee-demandee", String(n + 1));
    try { sessionStorage.setItem("annee-vue", "1"); } catch (e) {}
  }
  const b = document.createElement("section");
  b.className = "bandeau-passage bandeau-annee";
  b.setAttribute("aria-label", "Ton année de BTS");
  b.innerHTML = '<p class="bandeau-passage-texte">Tu es en quelle année ? Le QCM range les thèmes selon ce que tu as déjà vu en cours.</p>' +
    '<button type="button" class="bouton" data-a="1re année de BTS">1re année</button>' +
    '<button type="button" class="bouton" data-a="2e année de BTS">2e année</button>' +
    '<button type="button" class="bouton secondaire" data-a="Déjà opticien, je révise">Déjà opticien</button>' +
    '<button type="button" class="lien-plus-tard">Plus tard</button>';
  b.querySelectorAll("[data-a]").forEach(bouton => {
    bouton.onclick = () => {
      enregistrerProfil(Object.assign(lireProfil(), { annee: bouton.dataset.a }));
      if (bouton.dataset.a !== "Déjà opticien, je révise") noterAnneeRepondue();
      window.compter?.("annee-choisie", "Année choisie depuis le bandeau du QCM");
      b.innerHTML = '<p class="bandeau-passage-texte" role="status" tabindex="-1">C\'est noté. Tu pourras le changer dans ton profil.</p>';
      b.querySelector("p").focus();
      setTimeout(() => b.remove(), 4000);
    };
  });
  b.querySelector(".lien-plus-tard").onclick = () => {
    try { sessionStorage.setItem("annee-plus-tard", "1"); } catch (e) {}
    b.remove();
  };
  lieu.insertBefore(b, lieu.firstChild);
}

// ---------------- Le compagnon de révision ----------------
// DioSL par défaut. Si l'élève choisit un autre personnage dans son profil, c'est lui qui
// l'accompagne partout (accueil, corrections, écran de score), avec ses propres expressions :
// clin-doeil, bouche-ouverte (ravi), pensif, choque, bouche-fermee (sérieux).
// Dessins : img/nounours-<pose>.svg pour DioSL, img/avatar-<animal>-<pose>.svg pour les autres
// (fabriqués par .claude/scripts/generer-poses-avatars.py ; « bouche-fermee » = img/avatar-<animal>.svg).
const POSES_DIOSL_IDS = ["clin-doeil", "choque", "pensif", "bouche-ouverte", "bouche-fermee"];
const PERSONNAGES_RETIRES = ["renard"];       // un élève qui l'avait choisi retrouve DioSL
function compagnon() {                       // null = DioSL
  const id = lireProfil().avatar;
  if (!id || POSES_DIOSL_IDS.includes(id) || PERSONNAGES_RETIRES.includes(id)) return null;
  // Un personnage inconnu (liste de compte.js chargée) : retour à DioSL plutôt qu'une image cassée
  if (Array.isArray(window.AVATARS) && window.AVATARS.length && !window.AVATARS.some(a => a.id === id)) return null;
  return id;
}
function imageCompagnon(pose) {
  const animal = compagnon();
  if (!animal) return "img/nounours-" + pose + ".svg";
  return pose === "bouche-fermee" ? "img/avatar-" + animal + ".svg" : "img/avatar-" + animal + "-" + pose + ".svg";
}
function nomCompagnon() {
  const animal = compagnon();
  if (!animal) return "DioSL";
  const perso = (window.AVATARS || []).find(a => a.id === animal);
  return perso ? perso.nom : "ton compagnon";
}
// Affiche le compagnon dans une image ; si une expression n'existe pas encore, on garde son dessin de base
function montrerCompagnon(img, pose) {
  // Image introuvable : le dessin de base du personnage, et s'il manque aussi, DioSL
  img.onerror = () => {
    const animal = compagnon();
    img.onerror = animal ? () => { img.onerror = null; img.src = "img/nounours-" + pose + ".svg"; } : null;
    img.src = animal ? "img/avatar-" + animal + ".svg" : "img/nounours-clin-doeil.svg";
  };
  img.src = imageCompagnon(pose);
}
// Le compagnon en haut d'une page : <img data-pose="pensif"> montre DioSL par défaut,
// et le personnage choisi par l'élève s'il en a pris un autre dans son profil.
// <img data-debout data-pose="…"> (en-têtes dorés) : le personnage en pied, animé ensuite par compagnon-vivant.js.
document.querySelectorAll("img[data-pose]").forEach(img => {
  if ("debout" in img.dataset) {
    const qui = compagnon();
    if (!qui || qui === "clin-doeil") return;                               // DioSL : déjà dans la page
    if (img.getAttribute("src").includes("tete-diosl")) return;             // page qui l'anime : l'image garde sa place, cachée, jusqu'au dessin vivant
    if (["renarde", "chat", "panda"].includes(qui)) img.src = "img/debout-" + qui + ".svg";
    else montrerCompagnon(img, img.dataset.pose);
    return;
  }
  if (img.getAttribute("src") !== imageCompagnon(img.dataset.pose)) montrerCompagnon(img, img.dataset.pose);
});

// ---------------- Valeurs tapées (questions « calcul » et étapes de l'Atelier) ----------------
// Lit un nombre écrit à la française : virgule ou point, − ou -, espaces, 2,5e-3. Sinon null.
function lireNombre(texte) {
  if (typeof texte !== "string") return null;
  let s = texte.trim().replace(/[\s  ]/g, "").replace(/[−–—]/g, "-").replace(",", ".");
  // Une unité écrite après le nombre, comme sur une copie (« 25 mm », « −20 δ », « 733,93 € », « 27° ») : ignorée.
  // Elle commence par une lettre ou un symbole d'unité (jamais un chiffre, un signe ou « x » : « 12x3 » reste refusé).
  const avecUnite = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)((?![x×]|e[+-]?\d)[a-zµμ°%‰€$£δΔ'’"][a-zµμ°%‰€$£δΔ'’"\/²³⁻¹·.\-\d]*)$/i);
  if (avecUnite) s = avecUnite[1];
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const v = parseFloat(s);
  return isFinite(v) ? v : null;
}
// Écrit un nombre à la française : 150 → « +150 » (avec signe si demandé), −0,5…
function ecrireNombre(v, decimales, avecSigne) {
  const d = decimales === undefined ? 2 : decimales;
  let t = (Math.round(Math.abs(v) * 10 ** d) / 10 ** d).toFixed(d).replace(".", ",");
  // Espace fine des milliers dans la partie entière seulement (« 0,9996 » et non « 0,9 996 »)
  const virgule = t.indexOf(",");
  const entier = virgule < 0 ? t : t.slice(0, virgule), reste = virgule < 0 ? "" : t.slice(virgule);
  t = entier.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + reste;
  if (v < 0 && Number(t.replace(",", ".").replace(/ /g, "")) !== 0) return "−" + t;
  return (avecSigne && v > 0 ? "+" : "") + t;
}
// Corrige une valeur tapée. reponse = { valeur, unite, decimales, tolerance | toleranceRelative, signe, signeLibre }.
// Le signe est toujours contrôlé (−0,185 pour 0,185 : « juste au signe près », compté faux) ; « + » affiché seulement si signe: true.
// signeLibre: true (Atelier, grandeur « sans le signe ») : seule la valeur absolue compte.
// Renvoie { etat: "vide" | "juste" | "signe" | "unite" | "faux", arrondi (juste mais pas à l'arrondi demandé), valeur }
function corrigerCalcul(reponse, texte) {
  const v = lireNombre(texte);
  if (v === null) return { etat: "vide" };
  const resultat = corrigerValeur(reponse, v, texte);
  resultat.plus = /^\s*\+/.test(String(texte));        // « + » tapé par l'élève (redit tel quel dans « Tu as tapé »)
  return resultat;
}
function corrigerValeur(reponse, v, texte) {
  const V = reponse.valeur, avecSigne = !reponse.signeLibre;
  const dec = reponse.decimales === undefined ? 2 : reponse.decimales;
  const tol = (reponse.tolerance !== undefined ? reponse.tolerance
    : reponse.toleranceRelative !== undefined ? Math.abs(V) * reponse.toleranceRelative
    : 0.5 * 10 ** -dec) + 1e-9;
  const proche = x => avecSigne ? Math.abs(x - V) <= tol : Math.abs(Math.abs(x) - Math.abs(V)) <= tol;
  if (proche(v)) {
    const partie = String(texte).trim().replace(/[eE][+-−]?\d.*$/, "").split(/[.,]/)[1] || "";
    const decTapees = partie.replace(/\D/g, "").length;
    return { etat: "juste", valeur: v, arrondi: reponse.decimales !== undefined && decTapees !== reponse.decimales };
  }
  if (avecSigne && Math.abs(-v - V) <= tol && V !== 0) return { etat: "signe", valeur: v };
  // « Bonne valeur, mauvaise unité » : seulement si, ramenée à la bonne puissance de 10, la valeur est vraiment la
  // bonne (à 5 % près en plus de la tolérance). Sinon 15 passait pour « 2 m à un facteur 10 près » (1,5 ≈ 2 ± 0,5).
  for (const k of [1, 2, 3, 6, 9, -1, -2, -3, -6, -9]) {
    const x = v / 10 ** k;
    if (V !== 0 && proche(x) && Math.abs(Math.abs(x) - Math.abs(V)) <= 0.05 * Math.abs(V) + 1e-9) return { etat: "unite", valeur: v };
  }
  return { etat: "faux", valeur: v };
}
// Texte de correction commun (HTML échappé par l'appelant pour les parties libres)
// Le message, avec l'espace insécable de la typographie française (« près : » ne commence jamais une ligne par « : »)
function messageCalcul(reponse, resultat) {
  return messageCalculBrut(reponse, resultat).replace(/ ([:;?!%])/g, "\u00a0$1");
}
function messageCalculBrut(reponse, resultat) {
  const unite = reponse.unite ? " " + reponse.unite : "";
  const dec = reponse.decimales === undefined ? 2 : reponse.decimales;
  const attendu = ecrireNombre(reponse.valeur, dec, reponse.signe === true) + unite;
  const arrondi = dec === 0 ? "à l'unité" : "à " + ecrireNombre(10 ** -dec, dec) + " près";
  if (resultat.etat === "juste") return resultat.arrondi ? "Juste. Pense à arrondir " + arrondi + " comme demandé : " + attendu + "." : "Juste : " + attendu + ".";
  // Sans « signe: true », la grandeur est positive (probabilité, durée, montant…) : pas de « mesure algébrique »
  if (resultat.etat === "signe" && reponse.signe !== true && reponse.valeur > 0) return "Cette grandeur ne peut pas être négative. La réponse est " + attendu + ".";
  if (resultat.etat === "signe") return "Ta valeur est juste au signe près : attention au sens (mesure algébrique). La réponse est " + attendu + ".";
  if (resultat.etat === "unite") return reponse.unite
    ? "Ta valeur est juste mais pas dans la bonne unité : la réponse est attendue en " + reponse.unite + " : " + attendu + "."
    : "Ta valeur est juste à une puissance de 10 près : vérifie la virgule (ou un pourcentage écrit en décimal). La réponse est " + attendu + ".";
  return "La bonne valeur est " + attendu + ".";
}

// ---------------- Écriture des calculs : vraies fractions et calculs posés ----------------
// Dans les textes (énoncé, choix, indice, explication, définitions, spécificités, Atelier) :
//   [[haut|bas]]  -> une fraction : le haut au-dessus d'une barre horizontale, le bas en dessous.
//                    Imbrication possible : [[1|[[1|f']] + 2]]. Valeur absolue dans une fraction : ∣γ∣ (pas « | »).
//   un retour à la ligne (\n dans la chaîne) -> une nouvelle ligne : on pose le calcul, une étape par ligne.
// Rendu en HTML/CSS (style.css : .frac, .ligne-calcul) ; un lecteur d'écran lit « 1 sur OA' ».
// Format pour les sessions qui écrivent : notes/coordination/format-fractions.md. Le vérificateur refuse une fraction mal fermée.
function analyserMath(texte) {
  let i = 0;
  function suite(arret) {                     // arret : null (texte), "haut" (jusqu'à |) ou "bas" (jusqu'à ]])
    const noeuds = [];
    let morceau = "";
    while (i < texte.length) {
      if (texte.startsWith("[[", i)) {
        if (morceau) { noeuds.push(morceau); morceau = ""; }
        i += 2;
        const haut = suite("haut");
        if (texte[i] !== "|") throw new Error("fraction sans « | » entre le haut et le bas");
        i += 1;
        const bas = suite("bas");
        if (!texte.startsWith("]]", i)) throw new Error("fraction mal fermée (il manque « ]] »)");
        i += 2;
        if (!haut.length || !bas.length) throw new Error("fraction vide en haut ou en bas");
        noeuds.push({ haut, bas });
        continue;
      }
      if (arret === "haut" && texte[i] === "|") break;
      if (arret === "bas" && texte.startsWith("]]", i)) break;
      if (arret === "bas" && texte[i] === "|") throw new Error("deux « | » dans la même fraction");
      if (arret === null && texte.startsWith("]]", i)) throw new Error("« ]] » sans « [[ »");
      morceau += texte[i];
      i++;
    }
    if (morceau) noeuds.push(morceau);
    return noeuds;
  }
  return suite(null);
}
// Ce qu'entend un lecteur d'écran : « 1 sur OA' », et des parenthèses quand le haut ou le bas est une expression
function lireMath(noeuds) {
  const partie = n => {
    const t = lireMath(n).trim();
    return /[\s+−×÷=-]/.test(t) && !/^\(.*\)$/.test(t) ? "(" + t + ")" : t;
  };
  return noeuds.map(n => typeof n === "string" ? n : partie(n.haut) + " sur " + partie(n.bas)).join("");
}
function creerMath(noeuds, lu) {
  const frag = document.createDocumentFragment();
  let signe = "";                             // le signe (=, +, −, ×) qui précède une fraction reste collé à elle
  noeuds.forEach((n, k) => {
    if (typeof n === "string") {
      let t = n;
      if (noeuds[k + 1] && typeof noeuds[k + 1] !== "string") {
        const m = t.match(/(?:[=+−×·-] ?)+$/);              // « = », « + », « = − »…
        if (m) { signe = m[0].replace(/ /g, "\u00a0"); t = t.slice(0, -m[0].length); }
      }
      if (t) frag.appendChild(document.createTextNode(t));
      return;
    }
    const cible = signe ? document.createElement("span") : frag;
    if (signe) { cible.className = "frac-groupe"; cible.appendChild(document.createTextNode(signe)); frag.appendChild(cible); signe = ""; }
    const frac = document.createElement("span");
    frac.className = "frac";
    const haut = document.createElement("span"), bas = document.createElement("span");
    haut.className = "frac-haut";
    bas.className = "frac-bas";
    haut.appendChild(creerMath(n.haut, false));
    bas.appendChild(creerMath(n.bas, false));
    frac.append(haut, bas);
    if (!lu) { cible.appendChild(frac); return; }
    // La fraction dessinée est cachée aux lecteurs d'écran, qui lisent le texte à côté
    frac.setAttribute("aria-hidden", "true");
    const texteLu = document.createElement("span");
    texteLu.className = "visuellement-cache";
    texteLu.textContent = lireMath([n]);
    cible.append(frac, texteLu);
  });
  return frag;
}
// Écrit un texte dans un élément, avec ses fractions et ses lignes (sans écriture spéciale : comme textContent)
function ecrireTexteMath(el, texte) {
  texte = texte === undefined || texte === null ? "" : String(texte);
  // Typographie française : espace insécable avant « : ; ? ! » et à l'intérieur des guillemets (la ligne ne se coupe pas là)
  texte = texte.replace(/ ([:;?!»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  if (texte.indexOf("[[") < 0 && texte.indexOf("\n") < 0) { el.textContent = texte; return el; }
  el.textContent = "";
  const lignes = texte.split("\n");
  lignes.forEach(ligne => {
    // Une ligne vide : un petit blanc entre deux paragraphes
    if (lignes.length > 1 && !ligne.trim()) { const v = document.createElement("span"); v.className = "ligne-vide"; el.appendChild(v); return; }
    let noeuds;
    try { noeuds = analyserMath(ligne); } catch (e) { noeuds = [ligne]; }   // mal écrit : affiché tel quel
    if (lignes.length === 1) { el.appendChild(creerMath(noeuds, true)); return; }
    const span = document.createElement("span");
    span.className = "ligne-calcul" + (noeuds.some(n => typeof n !== "string") ? " avec-fraction" : "");
    span.appendChild(creerMath(noeuds, true));
    el.appendChild(span);
  });
  return el;
}
// Le même texte en HTML (pour les pages qui assemblent du HTML), et en texte simple lisible (annonces, recherche)
function texteMathHTML(texte) {
  const s = document.createElement("span");
  ecrireTexteMath(s, texte);
  return s.innerHTML;
}
function texteMathLu(texte) {
  return String(texte === undefined || texte === null ? "" : texte).split("\n").map(ligne => {
    try { return lireMath(analyserMath(ligne)); } catch (e) { return ligne; }
  }).reduce((tout, ligne) => !tout ? ligne : tout + (/[.:;!?]$/.test(tout.trim()) ? " " : ". ") + ligne, "");
}

// ---------------- Quelle unité ? (valeurs à taper : Atelier) ----------------
// Pour l'unité attendue, la règle à appliquer en une ou deux phrases, avec un exemple (écriture des calculs :
// fractions [[haut|bas]]). Avec des dioptries dans l'énoncé, la règle des mm et des cm parle de la conversion
// depuis les mètres. Montrée par le bouton « Quelle unité ? » sous la case, et dans la correction si l'unité est fausse.
const AIDE_UNITES = {
  "m": "C'est l'unité des dioptries : [[1|V]] donne directement des mètres. Pour convertir : 1 m = 100 cm = 1 000 mm.",
  "µm": "1 µm = 0,001 mm (10⁻⁶ m). Calcule en mm, puis multiplie par 1 000 pour avoir des µm.",
  "nm": "Une longueur d'onde se donne en nanomètres : 1 nm = 10⁻⁹ m = 0,001 µm. La lumière visible va d'environ 380 à 780 nm.",
  "°": "Un angle en degrés : calculatrice en mode degrés (DEG). Seule exception : pour un petit angle, tan θ ≈ θ en radians (1 rad ≈ 57,3°).",
  "lx": "Un éclairement en lux, face à la source : E = [[I|d²]], avec l'intensité I en candelas et la distance d en mètres.",
  "%": "Un pourcentage : [[partie|total]] × 100. Un taux de 0,25 s'écrit 25 %. Une évolution : [[arrivée − départ|départ]] × 100.",
  "€": "Garde les euros et arrondis au centime.",
  "€ HT": "Un montant hors taxes, sans la TVA. Si tu pars d'un prix TTC : HT = [[TTC|1 + taux de TVA]] (avec une TVA à 20 % : [[120|1,20]] = 100 € HT).",
  "€ TTC": "Un montant toutes taxes comprises, TVA incluse : TTC = HT × (1 + taux de TVA) (avec une TVA à 20 % : 100 × 1,20 = 120 € TTC).",
  "€ brut": "Le salaire brut se compte avant les cotisations salariales : le net est plus petit que le brut.",
  "k€": "En milliers d'euros : 1 k€ = 1 000 €, donc 45 000 € = 45 k€.",
  "min": "Une durée en minutes : 1 h = 60 min, donc 0,5 h = 30 min.",
  "jours": "Une durée en jours. En gestion, l'année compte parfois 360 jours au lieu de 365 : l'énoncé le précise.",
  "jours ouvrables": "Les jours ouvrables vont du lundi au samedi, sans les dimanches ni les jours fériés.",
  "": "Un rapport (grandissement, grossissement, coefficient…) n'a pas d'unité."
};
function aideUnite(reponse, texteEnonce, seulementRegle) {   // seulementRegle : sans « Réponse attendue en … » (la correction le dit déjà)
  const u = reponse && reponse.unite ? String(reponse.unite) : "";
  // Des dioptries dans l'énoncé : le mot, le symbole, une amétropie, ou une puissance écrite « −4,00 »
  const dioptries = /δ|dioptri|vergence|myop|hypermétrop|presbyt|amétrop|remotum|punctum|[+−-]\s?\d+,\d\d\b/i.test(texteEnonce || "");
  // L'exemple ne doit jamais tomber sur la réponse attendue : on prend le premier dont le résultat diffère
  const attendu = reponse && typeof reponse.valeur === "number" ? Math.abs(reponse.valeur) : NaN;
  const choisir = liste => liste.find(e => !(Math.abs(e.r - attendu) < 1e-9)) || liste[0];
  const fr = x => String(x).replace(".", ",");
  let regle = AIDE_UNITES[u];
  if (u === "δ") {
    const e = choisir([{ mm: 200, r: 5 }, { mm: 125, r: 8 }, { mm: 400, r: 2.5 }]);
    regle = "Une vergence en dioptries, c'est 1 divisé par une distance en mètres (1 δ = 1 m⁻¹). Passe d'abord les distances en mètres : " +
      e.mm + " mm = " + fr(e.mm / 1000) + " m, donc [[1|" + fr(e.mm / 1000) + "]] = " + fr(e.r) + " δ.";
  }
  if (u === "Δ") {
    const e = choisir([{ c: 3, d: 0.5, r: 6 }, { c: 1, d: 0.25, r: 4 }, { c: 2, d: 0.4, r: 5 }]);
    regle = "Une dioptrie prismatique (Δ), c'est un décalage de 1 cm vu à 1 m : " + e.c + " cm vus à " + fr(e.d * 100) + " cm donnent [[" + e.c + "|" + fr(e.d) + "]] = " + e.r + " Δ. " +
      "Formule de Prentice : P = c × D, avec le décentrement c en cm et la puissance D en dioptries.";
  }
  if (u === "mm") {
    const e = choisir([{ v: 5, r: 200 }, { v: 8, r: 125 }, { v: 4, r: 250 }]);
    regle = dioptries
      ? "Avec des dioptries, [[1|V]] donne des mètres : multiplie par 1 000 pour avoir des mm. Exemple : [[1|" + e.v + "]] = " + fr(e.r / 1000) + " m = " + e.r + " mm."
      : "Mets toutes les distances en mm avant de calculer (1 cm = 10 mm ; 1 m = 1 000 mm) et garde les mm jusqu'au bout.";
  }
  if (u === "cm") {
    const e = choisir([{ v: 2, r: 50 }, { v: 5, r: 20 }, { v: 4, r: 25 }]);
    regle = dioptries
      ? "Avec des dioptries, [[1|V]] donne des mètres : multiplie par 100 pour avoir des cm. Exemple : [[1|" + e.v + "]] = " + fr(e.r / 100) + " m = " + e.r + " cm."
      : "Mets toutes les distances en cm avant de calculer (10 mm = 1 cm ; 1 m = 100 cm).";
  }
  regle = regle || "Convertis tes données dans cette unité avant de calculer ; dans la case, écris seulement le nombre.";
  if (seulementRegle) return regle;
  return (u ? "Réponse attendue en " + u + "." : "Réponse sans unité : écris seulement le nombre.") + " " + regle;
}
// Le bouton « Quelle unité ? » sous la case d'un calcul : il s'ouvre en un petit encadré, comme l'indice
// L'unité est-elle vraiment la difficulté ? Oui s'il faut convertir (données dans une autre unité, dioptries ↔ distances,
// HT ↔ TTC, heures ↔ minutes…) ou s'il y a un réglage à connaître (degrés, lux). Non si l'unité de l'énoncé est déjà
// celle de la case (ex. une focale en mm et un diamètre en mm) : le bouton serait du bruit.
function uniteDifficile(reponse, texteEnonce) {
  const u = reponse && reponse.unite ? String(reponse.unite) : "";
  const t = String(texteEnonce || "");
  const longueurs = new Set((t.match(/\d\s?(mm|cm|µm|nm|m)(?![a-zA-Zéèàù²³⁻])/g) || []).map(x => x.replace(/^\d\s?/, "")));
  const dioptries = /δ|dioptri|vergence|myop|hypermétrop|presbyt|amétrop|remotum|punctum/i.test(t);
  if (["mm", "cm", "m", "µm", "nm"].includes(u)) return dioptries || [...longueurs].some(x => x !== u);
  if (u === "δ") return longueurs.size > 0;
  if (u === "Δ") return longueurs.has("mm") || longueurs.has("m");
  if (u === "€ HT") return /TTC|TVA/.test(t);
  if (u === "€ TTC") return /\bHT\b|hors taxe|TVA/i.test(t);
  if (u === "€ brut") return /\bnet/i.test(t);
  if (u === "k€") return /\d\s?€/.test(t);
  if (u === "min") return /\d\s?h\b|heure/i.test(t);
  return u === "°" || u === "lx" || u === "jours ouvrables";
}
// options.seulementSiUtile : pas de bouton quand l'unité ne pose pas de difficulté (uniteDifficile)
function ajouterAideUnite(form, reponse, texteEnonce, options) {
  if (options && options.seulementSiUtile && !uniteDifficile(reponse, texteEnonce)) return null;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton-unite";
  bouton.textContent = "Quelle unité ?";
  bouton.addEventListener("click", () => {
    const boite = document.createElement("p");
    boite.className = "aide-unite";
    boite.setAttribute("role", "status");
    const titre = document.createElement("strong");
    titre.textContent = "Quelle unité ?";
    const texte = document.createElement("span");
    ecrireTexteMath(texte, aideUnite(reponse, texteEnonce));
    boite.append(titre, texte);
    bouton.replaceWith(boite);
  });
  form.appendChild(bouton);
  return bouton;
}

// Les deux personnages de la salle (index.html, licence.html) : le compagnon de l'élève à gauche, Linouche à droite ; pour qui
// a choisi Linouche, DioSL est à droite. Sans les dessins animés, les images de la page restent.
function poserSalle(visage) {
  const poser = (place, qui, visage) => {
    if (!place || place.querySelector("svg")) return;
    const moteur = !qui ? window.DioSL : qui === "renarde" ? window.Linouche : window.Compagnons && Compagnons.existe(qui) ? { creer: (h, o) => Compagnons.creer(qui, h, o) } : null;
    if (!moteur) return;
    place.replaceChildren();
    const d = moteur.creer(place);
    if (d) { if (visage) d.expression(visage, 0); d.tic(true); }
  };
  const mien = compagnon();
  poser(document.getElementById("salle-gauche"), mien, visage);
  poser(document.getElementById("salle-droite"), mien === "renarde" ? null : "renarde");
}
