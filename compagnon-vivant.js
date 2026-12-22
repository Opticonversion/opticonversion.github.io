// Le compagnon vivant hors du QCM (voulu par David le 10 déc. 2026) :
//  1. En haut d'Essentiel, Définitions, Tracés et Calculs, l'image <img class="tete-compagnon" data-pose="…"> devient le
//     personnage animé (il cligne des yeux, remue les oreilles) ; un clic dessus lui fait faire son tic.
//  2. Dans le profil (compte.html), quand l'élève touche un personnage, celui-ci se présente en grand et fait son tic.
// Jamais de tic tout seul ici. Rien si l'élève a demandé moins d'animations (les images restent).
// Dépend de diosl-anime.js, linouche-anime.js et compagnons-anime.js (chargés avant, en defer) et de compagnon() (essentiel.js).
(() => {
  const calme = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Le dessin animé d'un personnage (id du profil ; null ou « clin-doeil » = DioSL)
  function creerPantin(qui, hote, opt) {
    if (!qui || qui === "clin-doeil") return window.DioSL ? DioSL.creer(hote, opt) : null;
    if (qui === "renarde") return window.Linouche ? Linouche.creer(hote, opt) : null;
    if (window.Compagnons && Compagnons.existe(qui)) return Compagnons.creer(qui, hote, opt);
    return null;
  }
  // Le buste, cadré comme les images fixes du personnage
  const cadre = qui => window.Compagnons && Compagnons.existe(qui) ? Compagnons.cadre(qui) : "20 2 260 286";
  const jouerTic = p => (p.monTic || p.remonterLunettes)();
  const EXPRESSION = { "clin-doeil": "clinDoeil", pensif: "pensif", "bouche-ouverte": "ravi", "bouche-fermee": "neutre", choque: "choque" };

  const style = document.createElement("style");
  style.textContent =
    ".tete-pantin { cursor: pointer; } .tete-pantin svg.diosl, .presentation-perso svg.diosl { overflow: hidden; }" +
    ".presentation-perso { display: flex; align-items: center; gap: 18px; margin: 2px 0 14px; min-height: 121px; }" +
    ".presentation-perso .figure { width: 110px; flex: none; cursor: pointer; }" +
    ".presentation-perso .nom-perso { font-family: var(--marque); font-size: 1.7rem; color: var(--or-clair); }";
  document.head.appendChild(style);

  // 1. En haut des pages. data-debout (en-têtes dorés) : le personnage en pied, dessiné même si l'élève a coupé les
  //    animations (il est alors immobile, avec sa monture) ; sinon le buste, et l'image reste en place sans animation.
  document.querySelectorAll("img.tete-compagnon[data-pose]").forEach(img => {
    const debout = "debout" in img.dataset;
    if (calme() && !debout) return;
    let qui = typeof compagnon === "function" ? compagnon() : null;
    const hote = document.createElement("span");
    hote.className = img.className + " tete-pantin";
    if (img.getAttribute("style")) hote.setAttribute("style", img.getAttribute("style"));
    hote.setAttribute("aria-hidden", "true");
    img.replaceWith(hote);
    let p = creerPantin(qui, hote, {});
    if (!p) { hote.replaceWith(img); return; }
    if (!debout) p.svg.setAttribute("viewBox", cadre(qui));
    p.expression(EXPRESSION[img.dataset.pose] || "neutre", debout ? 0 : undefined);
    // le clic : son tic (et pas le petit saut de vivant.js, qui écoute la page)
    if (!calme()) hote.addEventListener("click", e => { e.stopPropagation(); jouerTic(p); });
    // Mon profil : un autre personnage enregistré, l'en-tête le montre tout de suite
    document.addEventListener("profil-modifie", () => {
      const autre = compagnon();
      if (autre === qui) return;
      qui = autre;
      p.arreter();
      hote.innerHTML = "";
      p = creerPantin(qui, hote, {});
      if (p) p.expression(EXPRESSION[img.dataset.pose] || "neutre", debout ? 0 : undefined);
    });
  });
  if (calme()) return;

  // 2. Dans le profil : le personnage choisi se présente
  const choix = document.getElementById("choix-avatar");
  if (!choix) return;
  let zone = null, actuel = null;
  function presenter(qui, enScene) {
    if (!zone) {
      zone = document.createElement("div");
      zone.className = "presentation-perso";
      zone.setAttribute("aria-hidden", "true");
      zone.innerHTML = '<div class="figure"></div><span class="nom-perso"></span>';
      choix.before(zone);
      // le toucher : son tic (et son petit bruit, sons.js)
      zone.querySelector(".figure").addEventListener("click", () => { if (actuel) jouerTic(actuel); });
    }
    if (actuel) actuel.arreter();
    const figure = zone.querySelector(".figure");
    figure.innerHTML = "";
    actuel = creerPantin(qui, figure, {});
    if (!actuel) return;
    actuel.svg.setAttribute("viewBox", cadre(qui));
    const perso = (window.AVATARS || []).find(a => a.id === qui);
    zone.querySelector(".nom-perso").textContent = perso ? perso.nom : "DioSL";
    if (enScene) { const p = actuel; p.arrive().then(() => { if (p === actuel) jouerTic(p); }); }
  }
  choix.addEventListener("click", e => {
    const b = e.target.closest("button[data-avatar]");
    if (b) presenter(b.dataset.avatar, true);
  });
  // À l'ouverture : le personnage déjà choisi, immobile (la place est prise d'avance : rien ne saute sous le doigt)
  document.addEventListener("DOMContentLoaded", () => {
    const coche = choix.querySelector('button[aria-checked="true"]');
    presenter(coche ? coche.dataset.avatar : (typeof compagnon === "function" ? compagnon() : null), false);
  });
})();
