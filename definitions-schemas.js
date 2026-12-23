// =====================================================================
// SCHÉMAS DES DÉFINITIONS : le dessin au dos de la carte (definitions.js)
// ---------------------------------------------------------------------
// Les dessins sont dans definitions-schemas-<épreuve>.js, faits avec les objets de schemas-objets.js (chargé avant).
// SCHEMAS_DEF : id de la définition → [texte lu par les lecteurs d'écran, fonction qui dessine, hauteur (130 par défaut)].
// schemaDefinition("D-U5-003") rend un <svg>, ou null (pas de schéma, ou dessin raté : la carte s'affiche sans lui).
// Contrôle : node notes/tests/tester-schemas-questions.js D-U5
// =====================================================================
(function () {
  const S = window.SCHEMAS_DEF = window.SCHEMAS_DEF || {};
  window.schemaDefinition = id => {
    const s = S[id];
    if (!s) return null;
    try {
      const d = document.createElement("div");
      d.innerHTML = '<svg class="so" role="img" viewBox="0 0 320 ' + (s[2] || 130) + '">' + s[1]() + "</svg>";
      d.firstChild.setAttribute("aria-label", s[0]);
      return d.firstChild;
    } catch (e) { return null; }
  };
})();
