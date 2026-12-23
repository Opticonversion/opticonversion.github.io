// Schémas dessinés par le code dans la correction d'une question (QCM et bilan d'examen blanc).
// Les dessins sont dans schemas-questions-<épreuve>.js, leurs outils dans definitions-schemas.js et schemas-objets.js : ces fichiers ne sont
// chargés que si l'élève ouvre une question de l'épreuve. Leurs adresses (avec ?v=) sont dans <template id="schemas-a-charger">.
// Contrôle des dessins : node notes/tests/tester-schemas-questions.js U5
(function () {
  const chargements = {};
  function charger(nom) {
    if (chargements[nom]) return chargements[nom];
    const modele = document.getElementById("schemas-a-charger");
    const ligne = modele && [...modele.content.querySelectorAll("script")].find(s => s.getAttribute("src").startsWith(nom + ".js"));
    if (!ligne) return Promise.reject(new Error("pas de fichier " + nom));
    return chargements[nom] = new Promise((ok, rate) => {
      const s = document.createElement("script");
      s.src = ligne.getAttribute("src");
      s.onload = ok;
      s.onerror = () => { delete chargements[nom]; s.remove(); rate(new Error(nom)); };   // réseau coupé : on réessaiera
      document.head.appendChild(s);
    });
  }
  const dessins = epreuve => (window.SCHEMAS_QUESTIONS || {})[epreuve];

  // Dès que la question est affichée : les dessins sont prêts quand l'élève répond
  window.preparerSchemas = epreuve => dessins(epreuve) ? Promise.resolve() :
    Promise.all([charger("definitions-schemas"), charger("schemas-objets")]).then(() => charger("schemas-questions-" + epreuve)).catch(() => {});

  // Le cadre du schéma d'une question, ou null si elle n'en a pas. Caché tant que son dessin n'est pas chargé.
  window.creerSchemaDessine = q => {
    if (!q || !q.id || q.schema || (dessins(q.epreuve) && !dessins(q.epreuve)[q.id])) return null;
    const cadre = document.createElement("figure");
    cadre.className = "schema-dessine";
    cadre.dataset.epreuve = q.epreuve;
    cadre.dataset.id = q.id;
    cadre.hidden = true;
    const remplir = () => {
      const s = (dessins(q.epreuve) || {})[q.id];
      if (!s) { if (dessins(q.epreuve)) cadre.remove(); return; }      // pas de dessin pour cette question
      try {
        const trace = s[1]();
        // « so » : dessin fait avec les objets (schemas-objets.js) ; « sd » : dessin au trait (definitions-schemas.js)
        cadre.innerHTML = '<svg class="' + (/class="so-/.test(trace) ? "so" : "sd") + '" role="img" viewBox="0 0 320 ' + (s[2] || 130) + '">' + trace + "</svg>";
        cadre.firstChild.setAttribute("aria-label", s[0]);
        cadre.hidden = false;
      } catch (e) {}          // un dessin raté ne casse jamais la correction
    };
    if (dessins(q.epreuve)) remplir(); else window.preparerSchemas(q.epreuve).then(remplir);
    return cadre;
  };
})();
