// =====================================================================
// ACCUEIL DE LA LICENCE PRO (licence.html), jumeau bleu de l'accueil du BTS (index.html).
// Les cases des thèmes sont déjà écrites dans la page (notes/licence-vimoc/cases/cases.js) : ce fichier y ajoute seulement
// où l'élève en est (clé « licence » du navigateur, remplie par licence-themes.html) et anime les personnages.
// =====================================================================
{
  const cases = document.querySelectorAll("#themes .l-case[data-n]");
  cases.forEach(c => { c.dataset.mot = c.querySelector("small").textContent; });
  const s = n => n > 1 ? "s" : "";
  const majCases = () => {
    const memo = Coffre.lireJson("licence"), qcm = memo.qcm || {}, rate = memo.rate || {};
    cases.forEach(c => {
      const n = +c.dataset.n, mot = c.querySelector("small"), jauge = c.querySelector(".l-jauge");
      let texte = c.dataset.mot, part = 0;
      if (c.dataset.photos) { const r = (rate[c.dataset.photos] || []).length; if (r) texte += `, ${r} à revoir`; }
      else {
        const faites = Object.keys(qcm).filter(id => id.startsWith(c.dataset.ids)), justes = faites.filter(id => qcm[id]).length;
        if (faites.length) { texte = `${justes} juste${s(justes)} sur ${faites.length} faite${s(faites.length)}`; part = faites.length / n * 100; }
      }
      mot.textContent = texte;
      if (jauge) { jauge.hidden = !part; jauge.firstChild.style.width = part + "%"; }
    });
  };
  majCases();
  addEventListener("pageshow", e => { if (e.persisted) majCases(); });      // revenu d'un thème par « Retour »
  poserSalle(Object.keys(Coffre.lireJson("licence").qcm || {}).length ? "ravi" : "");
}
