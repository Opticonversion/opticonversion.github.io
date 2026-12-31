// =====================================================================
// CE QUE L'ÉLÈVE A FAIT À LA LICENCE PRO : l'accueil (licence.html), les thèmes (licence-themes.html) et les séries
// (licence-qcm.html) lisent et écrivent ici, nulle part ailleurs. Tout est à part du BTS : ni ses totaux, ni son « À revoir »,
// ni son examen blanc. Une seule clé du navigateur, « licence » (coffre.js) :
//   qcm  { id: 1 juste, 0 faux }                    la dernière réponse à chaque question
//   vus  { id de la maladie: nombre de fois }       les photos déjà jouées
//   rate { urgences: [ids], vimoc: [ids] }          les photos ratées la dernière fois
//   rev  { clé: [étape, "AAAA-MM-JJ" ou ""] }       quand une erreur revient dans « À revoir » ("" : acquise)
//   rec  { adresse: % }                             le meilleur score de chaque série
//   t    { clé de carte: secondes }                 l'heure de la dernière réponse : la plus récente gagne entre deux appareils
//   enCours                                         la série laissée au milieu (licence-qcm.js), sur cet appareil seulement
// Avec un compte, tout le reste est gardé en ligne et suit l'élève sur ses appareils (coffre.js, fusionnerLicence).
// Une clé de carte : l'id de la question (« LOPT-VB-01 »), ou « urgences:gafa » et « vimoc:gafa » pour une photo.
// Ce fichier ne dépend d'aucun autre.
// =====================================================================
const Licence = (() => {
  "use strict";
  // Les deux séries de photos. zones : P paupières, J conjonctive, K cornée, I iris, L cristallin, F fond de l'œil.
  // deux : après le nom, il faut dire quand envoyer la personne chez l'ophtalmo.
  const SERIES = {
    urgences: { nom: "Urgences et maladies de l'œil", court: "Urgences", zones: "PJKILF", deux: true },
    vimoc: { nom: "Vimoc", court: "Vimoc", zones: "PJKIL", deux: false }
  };
  // Les six thèmes de l'optométrie, dans l'ordre de la page Opto et de « Thème suivant »
  const THEMES_OPTO = ["Anatomie de l'œil et voies visuelles", "Microbes et médicaments de l'œil", "Vision binoculaire : fusion, relief, suppression",
    "Troubles binoculaires et accommodatifs : prise en charge", "Enfant, personne âgée et ergonomie visuelle", "Cadre légal et espace d'examen de vue"];
  const QUAND = { A: "Aujourd'hui, en urgence", B: "Dans les jours qui viennent", C: "Rendez-vous normal" };
  const PAS = [1, 3, 7, 14, 30];      // jours avant qu'une erreur revienne : les mêmes que « À revoir » au BTS (INTERVALLES, essentiel.js)

  // L'adresse d'un thème : « Anatomie de l'œil et voies visuelles » → « anatomie-de-l-oeil-et-voies-visuelles »
  const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
  const jour = (dans = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + dans);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  function lire() {
    const m = { qcm: {}, vus: {}, rate: {}, rev: {}, rec: {}, t: {} };
    try { Object.assign(m, JSON.parse(localStorage.getItem("licence") || "{}")); } catch (e) {}
    m.rate = Object.assign({ urgences: [], vimoc: [] }, m.rate);
    // Ce qui a été raté avant le suivi par dates (31 déc. 2026) : à revoir dès aujourd'hui
    for (const id in m.qcm) if (!m.qcm[id] && !m.rev[id]) m.rev[id] = [0, jour()];
    for (const c in SERIES) for (const id of m.rate[c]) if (!m.rev[c + ":" + id]) m.rev[c + ":" + id] = [0, jour()];
    return m;
  }
  // Lit, laisse f changer, range. Rend ce que f rend.
  function modifier(f) {
    const m = lire(), rendu = f(m);
    try { localStorage.setItem("licence", JSON.stringify(m)); } catch (e) {}
    return rendu;
  }

  // Une réponse. Rend ce que devient la carte dans « À revoir » : { jours: n }, { acquise: true }, ou null.
  function noter(cle, juste) {
    return modifier(m => {
      const [serie, id] = cle.includes(":") ? cle.split(":") : [null, cle];
      m.t[cle] = Math.floor(Date.now() / 1000);
      if (serie) {
        m.vus[id] = (m.vus[id] || 0) + 1;
        m.rate[serie] = m.rate[serie].filter(x => x !== id);
        if (!juste) m.rate[serie].push(id);
      } else m.qcm[id] = juste ? 1 : 0;
      const r = m.rev[cle];
      if (!juste) { m.rev[cle] = [0, jour(PAS[0])]; return { jours: PAS[0] }; }
      if (!r || !r[1] || r[1] > jour()) return null;      // jamais ratée, déjà acquise, ou pas encore le jour
      const etape = r[0] + 1;
      if (etape >= PAS.length) { m.rev[cle] = [etape, ""]; return { acquise: true }; }
      m.rev[cle] = [etape, jour(PAS[etape])];
      return { jours: PAS[etape] };
    });
  }
  // Les cartes à revoir aujourd'hui, retard compris
  function aRevoir() {
    const r = lire().rev, auj = jour();
    return Object.keys(r).filter(c => r[c][1] && r[c][1] <= auj);
  }
  const commence = () => { const m = lire(); return Object.keys(m.qcm).length + Object.keys(m.vus).length > 0; };

  // Les gros thèmes : un étui légendaire au bout (etuis.js). Même règle qu'au BTS : tout fait, et au moins 80 % de justes.
  // Un thème de questions, ou une série de photos (« Vimoc »). Rend [faites, justes, en tout], ou null sur une page sans les questions.
  const COFFRES = [THEMES_OPTO[0], THEMES_OPTO[2], SERIES.vimoc.nom, SERIES.urgences.nom, "Basse vision"];
  function avancement(nom) {
    const m = lire(), c = Object.keys(SERIES).find(k => SERIES[k].nom === nom);
    if (c) {
      if (typeof LICENCE_PHOTOS === "undefined") return null;
      const l = LICENCE_PHOTOS.maladies.filter(x => SERIES[c].zones.includes(x.zone)), vues = l.filter(x => m.vus[x.id]);
      return [vues.length, vues.filter(x => !m.rate[c].includes(x.id)).length, l.length];
    }
    if (typeof LICENCE_QCM === "undefined") return null;
    const l = LICENCE_QCM.filter(q => q.theme === nom), faites = l.filter(q => q.id in m.qcm);
    return [faites.length, faites.filter(q => m.qcm[q.id]).length, l.length];
  }
  const fini = nom => { const a = avancement(nom); return !!a && a[2] >= 10 && a[0] === a[2] && a[1] / a[2] >= 0.8; };
  const etuiDe = nom => "theme/licence/" + nom;

  return { SERIES, THEMES_OPTO, QUAND, COFFRES, slug, jour, lire, modifier, noter, aRevoir, commence, avancement, fini, etuiDe };
})();
