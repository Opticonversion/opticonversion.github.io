// =====================================================================
// ACCUEIL DE LA LICENCE PRO (licence.html), jumeau bleu de l'accueil du BTS (index.html).
// Les cases des thèmes sont déjà écrites dans la page (notes/licence-vimoc/cases/cases.js) : ce fichier y ajoute où l'élève en est
// (licence-suivi.js), puis, s'il a déjà commencé, la même chose qu'au BTS (accueil.js) avec les mêmes fonctions (rythme.js) :
// la séance du jour, la semaine et la flamme, la bulle du compagnon, la série à reprendre, les missions du jour et leurs étuis.
// =====================================================================
{
  const cases = document.querySelectorAll("#themes .l-case[data-n]");
  cases.forEach(c => { c.dataset.mot = c.querySelector("small").textContent; });
  const s = n => n > 1 ? "s" : "";
  // data-photos : la série de photos de la matière ; data-ids : les débuts d'id de ses QCM. Contacto n'a ni l'un ni l'autre.
  const majCases = () => {
    const { qcm, rate } = Licence.lire();
    cases.forEach(c => {
      const jauge = c.querySelector(".l-jauge"), debuts = (c.dataset.ids || "").split(" ").filter(Boolean);
      let texte = c.dataset.mot, part = 0;
      const r = (rate[c.dataset.photos] || []).length, faites = Object.keys(qcm).filter(id => debuts.some(d => id.startsWith(d))), justes = faites.filter(id => qcm[id]).length;
      if (c.dataset.photos) { if (r) texte = `${c.dataset.n} maladies en photo, ${r} à revoir`; }
      else if (faites.length) { texte = `${justes} juste${s(justes)} sur ${faites.length} faite${s(faites.length)}`; part = faites.length / c.dataset.n * 100; }
      c.querySelector("small").textContent = texte;
      if (jauge) { jauge.hidden = !part; jauge.firstChild.style.width = part + "%"; }
    });
  };
  majCases();
  addEventListener("pageshow", e => { if (e.persisted) majCases(); });      // revenu d'un thème par « Retour »

  // L'étui légendaire des matières qui en ont un, dans le coin de leur case
  const COINS = { "#vimoc": Licence.SERIES.vimoc.nom, "#urgences-et-maladies-de-l-oeil": Licence.SERIES.urgences.nom, "#basse-vision": "Basse vision" };
  if (window.Etuis) cases.forEach(c => { if (COINS[c.hash]) { const p = document.createElement("span"); p.className = "l-coin"; p.append(Etuis.bouton(Licence.etuiDe(COINS[c.hash]))); c.after(p); } });

  const commence = Licence.commence(), dues = Licence.aRevoir().length;
  const ecranDuJour = preparerEcranDuJour(document.getElementById("ecran-jour"));      // tant que la séance n'est ni faite ni passée
  afficherBulleAccueil();
  poserSalle(commence ? "ravi" : "");
  if (commence) {
    document.querySelector(".hero").classList.add("hero-retour");
    if (!ecranDuJour) afficherCarteJour(document.getElementById("jour"));
    // Le titre et la ligne sous le titre, selon le jour (rythme.js les redemande après « Passer pour aujourd'hui »)
    window.majHautAccueil = () => {
      const [mot, fin] = calculerRythme().aujourdhui.atteint ? ["Séance faite", "."] : seancePassee() ? ["À demain", "."] : ["On continue", "\u00a0?"], ligne = document.getElementById("ligne-action");
      ecrireTitreSalut(document.querySelector(".hero h1"), mot, pseudoBulle(), fin);
      ligne.innerHTML = '<a href="licence-qcm.html#a-revoir"><span class="ico i-calendrier" aria-hidden="true"></span><span></span></a>';
      ligne.querySelector("a").lastChild.textContent = dues + (dues > 1 ? " questions à revoir aujourd'hui" : " question à revoir aujourd'hui");
      ligne.hidden = !dues;
    };
    majHautAccueil();
    const reprise = creerCarteReprise();
    if (reprise) document.getElementById("suite-jour").append(reprise);
  }
  document.getElementById("suite-jour").append(creerMissions({}));      // dès la première visite : on voit tout de suite ce qu'il y a à gagner
  // La page est remplie : elle se montre (data-attente, licence.html). « Passer pour aujourd'hui » touché avant est joué maintenant.
  const passer = document.getElementById("ecran-jour-passer");
  if ("attend" in passer.dataset) passer.click();
  Fond.pret();
}
