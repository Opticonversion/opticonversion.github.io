/* Les icônes des matières (19 déc. 2026, demande de David : « les icônes partout dans le site »).
   Chaque matière a un picto de ses cases du mode histoire (dessins d’origine dans decors.js, ICONES_HISTOIRE.themes) :
   U5 l’échelle d’acuité (Examen préliminaire), U3 l’étiquette de prix (Prix et marges), U42 la lentille (Conjugaison),
   U43 la lunette (Lunettes afocales), U41 la courbe (Fonctions). Couleurs : currentColor = le dessin, var(--i2) = sa teinte claire,
   var(--plat) = le fond du rond (style.css, .ico-matiere).
   Dans une page : un rond .ico-matiere est posé tout seul sur les cartes et onglets des épreuves, même ceux dessinés plus tard
   par la page (cartes du QCM et de l’accueil, onglets de Définitions et des Tracés, Mon profil, fiches des notions).
   Dans Node (generer-notions.js) : require("./icones-matieres.js").iconeMatiere("U5"). */
(function () {
  const ICONES = {
    U5: "<svg class=\"ico-matiere-svg\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><rect x=\"6\" y=\"3\" width=\"28\" height=\"34\" rx=\"7\" fill=\"var(--i2)\"/><path d=\"M15 8.500 H25.500 V12 H18.600 V14 H24 V17.300 H18.600 V19.500 H25.500 V23 H15 Z\" fill=\"currentColor\"/><circle cx=\"13.500\" cy=\"28\" r=\"2\" fill=\"currentColor\"/><circle cx=\"20\" cy=\"28\" r=\"2\" fill=\"currentColor\"/><circle cx=\"26.500\" cy=\"28\" r=\"2\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"33\" r=\"1.200\" fill=\"currentColor\"/><circle cx=\"17.300\" cy=\"33\" r=\"1.200\" fill=\"currentColor\"/><circle cx=\"22.700\" cy=\"33\" r=\"1.200\" fill=\"currentColor\"/><circle cx=\"28\" cy=\"33\" r=\"1.200\" fill=\"currentColor\"/></svg>",
    U3: "<svg class=\"ico-matiere-svg\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><path d=\"M22 3 H34 Q37 3 37 6 V18 L19.500 35.500 Q18 37 16.500 35.500 L4.500 23.500 Q3 22 4.500 20.500 Z\" fill=\"currentColor\"/><circle cx=\"30.500\" cy=\"9.500\" r=\"3\" fill=\"var(--plat)\"/><text x=\"19\" y=\"27\" text-anchor=\"middle\" font-family=\"Nunito, sans-serif\" font-weight=\"1000\" font-size=\"17\" fill=\"var(--plat)\" transform=\"rotate(-45 19 21)\">€</text></svg>",
    U42: "<svg class=\"ico-matiere-svg\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><path d=\"M2 21 H38\" fill=\"none\" stroke=\"var(--i2)\" stroke-width=\"2.400\" stroke-linecap=\"round\"/><path d=\"M20 3 Q25.500 21 20 39 Q14.500 21 20 3 Z\" fill=\"var(--i2)\"/><path d=\"M7 21 V8.500 M3.500 12 L7 7.500 L10.500 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M33 21 V33.500 M29.500 30 L33 34.500 L36.500 30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    U43: "<svg class=\"ico-matiere-svg\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><g transform=\"rotate(-24 20 15)\"><rect x=\"5\" y=\"10.500\" width=\"24\" height=\"9\" rx=\"3\" fill=\"currentColor\"/><rect x=\"27\" y=\"8.500\" width=\"9\" height=\"13\" rx=\"3\" fill=\"currentColor\"/><rect x=\"1.500\" y=\"12\" width=\"5\" height=\"6\" rx=\"2\" fill=\"var(--i2)\"/></g><path d=\"M20 21 L12 37 M20 21 L28 37 M20 21 V37\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    U41: "<svg class=\"ico-matiere-svg\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><path d=\"M6 3 V35 H38\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8 30 C18 29 24 22 27 15 S33 5 37 4\" fill=\"none\" stroke=\"var(--i2)\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M8 30 C18 29 24 22 27 15 S33 5 37 4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
  };
  const iconeMatiere = code => ICONES[code] || "";
  const rond = code => '<span class="ico-matiere" aria-hidden="true">' + iconeMatiere(code) + "</span>";
  if (typeof module !== "undefined" && module.exports) module.exports = { ICONES, iconeMatiere, rond };
  if (typeof document === "undefined") return;
  window.iconeMatiere = iconeMatiere;
  window.rondMatiere = rond;

  // Où poser le rond : l’élément qui porte la matière (data-epreuve) et, s’il le faut, l’endroit où l’insérer
  const CIBLES = [
    [".epreuves > .epreuve[data-epreuve]", el => el],                        // cartes des épreuves (accueil, QCM)
    [".def-epreuve[data-epreuve]", el => el],                                // onglets de Définitions
    [".atelier[data-epreuve]", el => el],                                    // onglets de l’Atelier des tracés
    [".profil-epreuve[data-epreuve] .profil-epreuve-nom", el => el],         // Mon profil
    [".fiches-epreuve[data-epreuve] > h2", el => el]                         // page des notions
  ];
  function poser() {
    for (const [sel, ou] of CIBLES) document.querySelectorAll(sel).forEach(el => {
      const cible = ou(el);
      const code = (el.closest("[data-epreuve]") || {}).dataset.epreuve;
      if (!code || !ICONES[code]) return;
      const deja = cible.querySelector(":scope > .ico-matiere");
      if (deja && deja.dataset.code === code) return;
      if (deja) deja.remove();
      cible.insertAdjacentHTML("afterbegin", rond(code));
      cible.firstElementChild.dataset.code = code;
    });
  }
  // Les pages redessinent leurs listes (progression, filtres) : on repasse après chaque changement, une fois par image
  let prevu = false;
  const plusTard = () => { if (prevu) return; prevu = true; requestAnimationFrame(() => { prevu = false; poser(); }); };
  const lancer = () => { poser(); new MutationObserver(plusTard).observe(document.body, { childList: true, subtree: true }); };
  // Tout de suite : les ronds sont là dans la même image que les cartes, au lieu d'arriver après les derniers scripts
  if (document.body) lancer(); else document.addEventListener("DOMContentLoaded", lancer);
})();
