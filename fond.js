/* ==============================================================
   FOND CLAIR OU SOMBRE · Opticonversion
   Chargé dans le <head>, avant l'affichage : une page sombre ne montre
   jamais d'éclair crème. Le site est clair pour tout le monde ; le
   bouton lune / soleil de l'en-tête (et le réglage du profil) change.
   Le choix est gardé dans la clé « fond » : "nuit" ou "jour". Les
   anciennes valeurs ("sombre", "clair") d'avant décembre 2026 valent "jour".
   Les couleurs sombres sont dans style.css (partie 17) et à la fin des autres .css.
   ============================================================== */
const Fond = (() => {
  "use strict";
  const racine = document.documentElement;
  const LUNE = '<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4 8.2 8.2 0 1 0 20 14.6z"/>';
  const SOLEIL = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M5.500 18.500l1.400-1.400M17.100 6.900l1.400-1.400"/>';
  let sombre = false, bouton = null;

  const lire = () => { try { return localStorage.getItem("fond") === "nuit"; } catch (e) { return false; } };

  function poser() {
    if (sombre) racine.dataset.fond = "nuit"; else delete racine.dataset.fond;
    const barre = document.querySelector('meta[name="theme-color"]'), genre = document.querySelector('meta[name="color-scheme"]');
    if (barre) barre.content = sombre ? "#202a40" : "#edc063";
    if (genre) genre.content = sombre ? "dark" : "light";
    if (bouton) {
      bouton.setAttribute("aria-pressed", String(sombre));
      bouton.title = sombre ? "Revenir au fond clair" : "Passer en fond sombre";
      bouton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (sombre ? SOLEIL : LUNE) + "</svg>";
    }
    document.dispatchEvent(new CustomEvent("fond", { detail: { sombre } }));
  }

  function changer(vers) {
    sombre = typeof vers === "boolean" ? vers : !sombre;
    try { localStorage.setItem("fond", sombre ? "nuit" : "jour"); } catch (e) {}
    poser();
  }
  const relire = () => { if (lire() !== sombre) { sombre = !sombre; poser(); } };

  // Le bouton, juste après la loupe
  function ajouterBouton() {
    const entete = document.querySelector(".entete"), nav = entete && entete.querySelector("nav");
    if (!nav || bouton) return;
    bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "fond-bouton";
    bouton.setAttribute("aria-label", "Fond sombre");
    bouton.addEventListener("click", () => changer());
    const loupe = entete.querySelector(".recherche-bouton");
    if (loupe) loupe.after(bouton); else entete.insertBefore(bouton, nav);
    poser();
  }

  // data-attente (pages remplies par JavaScript) : ce qui n'est pas encore rempli reste caché le temps que le script de la
  // page passe (style.css), au lieu de s'afficher vide puis de sauter vers le bas. La page appelle Fond.pret() juste après
  // son script ; au pire, c'est fait à la fin du chargement.
  function pret() {
    if (!("attente" in racine.dataset)) return;
    if (document.body) void document.body.offsetHeight;      // l'état de départ se pose sans transition (style.css)
    delete racine.dataset.attente;
  }
  if (document.currentScript && "attente" in document.currentScript.dataset) {
    racine.dataset.attente = "";
    document.addEventListener("DOMContentLoaded", pret);
  }

  sombre = lire();
  poser();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ajouterBouton); else ajouterBouton();
  addEventListener("storage", e => { if (e.key === "fond" || e.key === null) relire(); });   // changé dans un autre onglet
  addEventListener("pageshow", e => { if (e.persisted) relire(); });                          // page rendue par « Retour »
  return { sombre: () => sombre, changer, pret };
})();
