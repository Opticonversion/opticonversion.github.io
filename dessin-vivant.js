// =====================================================================
// DESSIN VIVANT : un schéma se construit sous les yeux de l'élève
// ---------------------------------------------------------------------
// Pour tous les schémas faits avec les objets de schemas-objets.js (correction du QCM, erreurs du bilan, dos des
// définitions). Les objets arrivent, la lumière avance de gauche à droite le long du dessin et traverse les verres quand
// elle les atteint, les flèches se tracent, puis la conclusion (la pastille) se pose. Environ une seconde et demie.
//   animerDessin(cadre, attente)  cadre : l'élément qui contient (ou va contenir) le <svg class="so"> ; attente en ms
// Un appui sur le dessin le rejoue. Rien n'est changé dans le dessin : à la fin, il est exactement comme il a été dessiné.
// Animations coupées dans l'appareil, ou navigateur trop ancien : le dessin est là tout de suite, en entier.
// Les familles sont reconnues à leurs classes « so-… » (style.css) : aucun fichier de schémas n'est à modifier.
// =====================================================================
(function () {
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const SORTIE = "cubic-bezier(.2,.8,.3,1)", REBOND = "cubic-bezier(.3,1.5,.5,1)";
  const TRAVERSEE = 720;            // le temps que met la lumière à traverser tout le dessin
  const enCours = new WeakMap();    // svg : les animations en cours, pour pouvoir tout remettre en place

  const est = (el, nom) => el.classList.contains(nom);
  const famille = el => {
    if (est(el, "so-pastille") || est(el, "so-dans")) return "conclusion";
    if (est(el, "so-lum") || est(el, "so-rayon")) return "lumiere";
    if (/(^| )so-b-/.test(el.getAttribute("class") || "")) return "bloc";
    if (est(el, "so-l")) return el.hasAttribute("stroke-dasharray") ? "objet" : "trait";
    return el.tagName === "text" ? "texte" : "objet";
  };

  function arreter(svg) {
    (enCours.get(svg) || []).forEach(a => a.cancel());
    enCours.delete(svg);
    svg.querySelectorAll("[data-trace]").forEach(el => { el.removeAttribute("pathLength"); el.removeAttribute("data-trace"); });
  }

  function construire(svg, attente) {
    arreter(svg);
    const pieces = [...svg.children].filter(el => !/^(defs|clipPath|title|desc)$/.test(el.tagName));
    if (!pieces.length || !pieces[0].animate) return;
    const faites = [], largeur = 320;
    const jouer = (el, etapes, duree, delai, courbe) => faites.push(el.animate(etapes, { duration: duree, delay: attente + delai, easing: courbe || SORTIE, fill: "backwards" }));
    // Les mesures d'abord, toutes ensemble : aucune ne doit forcer un recalcul au milieu des animations
    const mesures = pieces.map(el => { let b = null; try { b = el.getBBox(); } catch (e) {} return { el, f: famille(el), x: b ? b.x : 0, l: b ? b.width : 0 }; });
    const objets = mesures.filter(m => m.f === "objet"), pas = Math.min(55, 420 / Math.max(1, objets.length));
    const eclaire = mesures.some(m => m.f === "lumiere"), blocs = mesures.some(m => m.f === "bloc");
    const debut = Math.min(objets.length, 6) * pas * 0.7 + 120;                 // la lumière part quand le décor est posé
    const fin = debut + (eclaire || blocs ? TRAVERSEE : 260);
    // L'endroit du dessin décide de l'heure : ce qui est à gauche d'abord
    const heure = x => debut + Math.max(0, Math.min(1, x / largeur)) * TRAVERSEE;
    let n = 0;
    mesures.forEach(({ el, f, x, l }) => {
      if (f === "objet") jouer(el, [{ opacity: 0, translate: "0 7px" }, { opacity: 1, translate: "0 0" }], 380, Math.min(420, n++ * pas));
      else if (f === "lumiere" || f === "bloc") {
        const cache = "inset(-12px 101% -12px 0)", vu = "inset(-12px -12px -12px -12px)";
        jouer(el, [{ clipPath: cache }, { clipPath: vu }], Math.max(160, l / largeur * TRAVERSEE), heure(x), f === "bloc" ? SORTIE : "linear");
      } else if (f === "trait") {
        // Le trait se dessine d'un bout à l'autre, sa pointe en dernier
        el.setAttribute("pathLength", "1"); el.setAttribute("data-trace", "");
        const depart = eclaire || blocs ? heure(x) + 90 : debut;
        jouer(el, [{ strokeDasharray: "1 1", strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: 0.15 }, { strokeDasharray: "1 1", strokeDashoffset: 0, opacity: 1 }], 340, depart);
      } else if (f === "texte") jouer(el, [{ opacity: 0 }, { opacity: 1 }], 260, eclaire || blocs ? heure(x + l / 2) + 60 : Math.min(420, n * pas) + 80);
      else jouer(el, [{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], 420, fin + 40, est(el, "so-dans") ? SORTIE : REBOND);
    });
    enCours.set(svg, faites);
    Promise.all(faites.map(a => a.finished)).then(() => { if (enCours.get(svg) === faites) arreter(svg); }).catch(() => {});
  }

  window.animerDessin = (cadre, attente = 0) => {
    if (!cadre) return;
    const partir = () => {
      const svg = cadre.matches("svg") ? cadre : cadre.querySelector("svg.so");
      if (!svg) return false;
      if (!svg.dataset.vivant) {
        svg.dataset.vivant = "";
        svg.addEventListener("click", () => { if (!calme.matches) construire(svg, 0); });
      }
      if (!calme.matches) construire(svg, attente);
      return true;
    };
    // Le dessin peut arriver un peu après son cadre (schemas-questions.js le charge à la demande)
    if (partir()) return;
    const guetteur = new MutationObserver(() => { if (partir()) guetteur.disconnect(); });
    guetteur.observe(cadre, { childList: true });
  };
})();
