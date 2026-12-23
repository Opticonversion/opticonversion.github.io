// Schémas dessinés par le code dans la correction d'une question (QCM et bilan d'examen blanc). Sept d'entre eux se manipulent.
// Les dessins sont dans schemas-questions-<épreuve>.js, leurs outils dans schemas-objets.js : ces fichiers ne sont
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
    charger("schemas-objets").then(() => charger("schemas-questions-" + epreuve)).catch(() => {});

  // =====================================================================
  // GESTES : quelques schémas se manipulent (l'objet devant la lentille, les charges fixes, le livre du myope…)
  // ---------------------------------------------------------------------
  // Un dessin : [texte lu, dessin(etat), hauteur, geste]. dessin() sans rien = le dessin de la question.
  //   geste à poignée : { depart, min, max, pas, lire(x, y) → valeur, poignee(valeur) → [x, y], sens: "v" si elle monte et descend,
  //                       nom, aide, valeur(v) → texte lu, defis: [{ texte, cible, ok(v), bravo }] }
  //   geste à scènes  : { depart, duree, aide, scenes: [[valeur, bouton]], devine, dire(valeur) } : dessin({ v, t }) est joué dans le temps
  // dessin.erreurs : { numéro du choix : [la réponse, pourquoi c'est faux] }, montrées sous le dessin à qui l'a choisie.
  // =====================================================================
  const calme = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg";
  const creer = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte) e.textContent = texte; return e; };
  const bouton = (texte, agir, classe) => { const b = creer("button", classe, texte); b.type = "button"; b.addEventListener("click", agir); return b; };

  function geste(cadre, svg, s, faux) {
    const g = s[3], pied = creer("div", "schema-geste"), aide = creer("p", "schema-consigne", g.aide + "."), boutons = creer("div", "schema-boutons"), dit = creer("p", "schema-dit");
    dit.setAttribute("role", "status");
    pied.append(aide, boutons, dit);
    cadre.appendChild(pied);
    // Les flèches et les lettres sont des raccourcis du QCM : ici, elles servent au schéma
    pied.addEventListener("keydown", e => { if (e.key !== "Tab" && e.key !== "Escape") e.stopPropagation(); });
    const tracer = etat => { svg.innerHTML = s[1](etat); };
    (g.scenes ? scenes : poignee)(cadre, svg, s, g, { tracer, boutons, dit, aide, faux });
  }

  // Une poignée qu'on fait glisser (doigt, souris ou flèches du clavier)
  function poignee(cadre, svg, s, g, { tracer, boutons, dit, faux }) {
    const zone = creer("div", "schema-zone"), dessus = document.createElementNS(NS, "svg");
    svg.before(zone);
    zone.append(svg, dessus);
    dessus.setAttribute("viewBox", svg.getAttribute("viewBox"));
    dessus.setAttribute("class", "schema-poignee");
    const v = g.sens === "v";
    dessus.innerHTML = `<g role="slider" tabindex="0" aria-orientation="${v ? "vertical" : "horizontal"}"><circle r="23" fill="transparent"/><circle r="11.5" class="rond"/><path d="${v ? "M-3.4 -3.2L0 -6.8L3.4 -3.2M-3.4 3.2L0 6.8L3.4 3.2" : "M-3.2 -3.4L-6.8 0L-3.2 3.4M3.2 -3.4L6.8 0L3.2 3.4"}" class="fleches"/></g>`;
    const p = dessus.firstChild;
    p.setAttribute("aria-label", g.nom);
    p.setAttribute("aria-valuemin", g.min);
    p.setAttribute("aria-valuemax", g.max);
    let val = g.depart, defi = -1, essais = 0, prevu = 0, decalage = [0, 0];
    const placer = () => {
      const [x, y] = g.poignee(val);
      p.setAttribute("transform", `translate(${x} ${y})`);
      p.setAttribute("aria-valuenow", Math.round(val * 100) / 100);
      p.setAttribute("aria-valuetext", g.valeur(val));
    };
    const montrer = () => { prevu = 0; tracer({ v: val }); };
    const aller = n => {
      val = Math.min(g.max, Math.max(g.min, n));
      placer();
      retour.hidden = false;
      prevu = prevu || requestAnimationFrame(montrer);          // un seul dessin par image, même si le doigt va vite
    };
    // Le défi est jugé quand l'élève lâche, jamais au passage
    const juger = montre => {
      if (defi < 0 || relever.dataset.fait) return;
      const d = g.defis[defi];
      if (d.ok(val)) {
        const dernier = defi === g.defis.length - 1;
        dit.textContent = (montre ? "Voilà. " : "C'est ça. ") + d.bravo + (dernier ? " Les défis sont faits." : "");
        dit.className = "schema-dit juste";
        relever.dataset.fait = "1";
        relever.textContent = dernier ? "Refaire les défis" : "Défi suivant";
        relever.hidden = false;
        voir.hidden = true;
      } else if (++essais >= 3) voir.hidden = false;
    };
    const relever = bouton("Relever un défi", () => {
      defi = (defi + 1) % g.defis.length;
      essais = 0;
      delete relever.dataset.fait;
      relever.hidden = voir.hidden = true;
      dit.className = "schema-dit";
      const t = g.defis[defi].texte;
      dit.textContent = `Défi ${defi + 1} sur ${g.defis.length} : ${t}.`;
      p.focus({ preventScroll: true });
    });
    const voir = bouton("Montrer", () => { aller(g.defis[defi].cible); juger(true); relever.focus({ preventScroll: true }); }, "discret");
    const retour = bouton("Remettre", () => {
      cancelAnimationFrame(prevu);
      prevu = 0;
      val = g.depart;
      defi = -1;
      placer();
      tracer({ faux });
      dit.textContent = "";
      delete relever.dataset.fait;
      relever.textContent = "Relever un défi";
      relever.hidden = false;
      voir.hidden = retour.hidden = true;
      relever.focus({ preventScroll: true });
    }, "discret");
    voir.hidden = retour.hidden = true;
    boutons.append(relever, voir, retour);
    placer();

    const lieu = e => { const m = dessus.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
    // Sans cela la page défile sous le doigt et coupe le geste (« touch-action » n'est pas suivi à l'intérieur d'un dessin)
    p.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
    p.addEventListener("pointerdown", e => {
      if (e.button) return;
      p.setPointerCapture(e.pointerId);
      const [x, y] = lieu(e), [a, b] = g.poignee(val);
      decalage = [a - x, b - y];                               // la poignée ne saute pas sous le doigt
      p.classList.add("tenue");
    });
    p.addEventListener("pointermove", e => { if (p.hasPointerCapture(e.pointerId)) { const [x, y] = lieu(e); aller(g.lire(x + decalage[0], y + decalage[1])); } });
    p.addEventListener("lostpointercapture", () => { p.classList.remove("tenue"); juger(false); });
    p.addEventListener("keydown", e => {
      const sens = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
      if (e.key === "Home" || e.key === "End") aller(e.key === "Home" ? g.min : g.max);
      else if (sens) aller(Math.round((val + sens * g.pas) / g.pas) * g.pas);
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    p.addEventListener("keyup", e => { if (/^(Arrow|Page|Home|End)/.test(e.key)) { e.stopPropagation(); juger(false); } });
  }

  // Des scènes jouées dans le temps, puis un jeu : reconnaître la scène (masquage unilatéral)
  function scenes(cadre, svg, s, g, { tracer, boutons, dit, aide, faux }) {
    let image = 0, tour = 0;
    // Animations coupées : quelques étapes fixes, montrées l'une après l'autre
    const jouer = (etat, apres) => {
      cancelAnimationFrame(image);
      const n = ++tour, debut = performance.now();
      let avant = -1;
      const pas = () => {
        if (n !== tour || !svg.isConnected) return;
        const t = Math.min(g.duree, (performance.now() - debut) / 1000), rang = calme.matches ? Math.floor(t / 1.2) * 1.2 : Math.floor(t * 30) / 30;
        if (rang !== avant) { avant = rang; tracer({ ...etat, t: rang }); }
        if (t < g.duree) image = requestAnimationFrame(pas); else apres && apres();
      };
      pas();
    };
    const arreter = () => { tour++; cancelAnimationFrame(image); };
    let juste = 0, rang = 0, cherche = null;
    const TOURS = 3;
    const choix = g.scenes.map(([v, nom]) => bouton(nom, () => {
      if (!cherche) {
        choix.forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
        dit.className = "schema-dit";
        dit.textContent = "";
        jouer({ v }, () => { dit.textContent = "Au démasquage, " + g.dire(v) + "."; });
        return;
      }
      if (cherche.repondu) return;
      cherche.repondu = true;
      const ok = v === cherche.v;
      juste += ok ? 1 : 0;
      arreter();
      tracer({ v: cherche.v });
      dit.className = "schema-dit" + (ok ? " juste" : "");
      dit.textContent = (ok ? "C'est ça. " : "Non : ") + g.dire(cherche.v) + "." + (rang === TOURS ? ` ${juste} sur ${TOURS}.` : "");
      suite.textContent = rang === TOURS ? "Finir" : "Suivant";
      suite.hidden = false;
      revoir.hidden = true;
    }));
    choix.forEach((b, i) => { b.dataset.v = g.scenes[i][0]; b.setAttribute("aria-pressed", "false"); });
    const lancer = () => {
      rang++;
      const l = g.scenes.map(c => c[0]).filter(v => !cherche || v !== cherche.v);
      cherche = { v: l[Math.floor(Math.random() * l.length)] };
      choix.forEach(b => b.setAttribute("aria-pressed", "false"));
      suite.hidden = true;
      revoir.hidden = retour.hidden = false;
      dit.className = "schema-dit";
      dit.textContent = `${rang} sur ${TOURS}. ${g.devine}`;
      jouer({ v: cherche.v, muet: 1 });
    };
    const revoir = bouton("Revoir", () => jouer({ v: cherche.v, muet: 1 }), "discret");
    const suite = bouton("Deviner", () => { if (cherche && rang === TOURS) retour.click(); else lancer(); }, "defi");
    const retour = bouton("Remettre", () => {
      arreter();
      cherche = null;
      rang = juste = 0;
      choix.forEach(b => b.setAttribute("aria-pressed", "false"));
      tracer({ faux });
      dit.textContent = "";
      suite.textContent = "Deviner";
      suite.hidden = false;
      revoir.hidden = retour.hidden = true;
      suite.focus({ preventScroll: true });
    }, "discret");
    choix.forEach(b => b.addEventListener("click", () => { retour.hidden = false; }));
    revoir.hidden = retour.hidden = true;
    const rangee = creer("div", "schema-boutons");
    rangee.append(...choix);
    boutons.before(rangee);
    boutons.append(suite, revoir, retour);
  }

  // Le cadre du schéma d'une question, ou null si elle n'en a pas. Caché tant que son dessin n'est pas chargé.
  //   faux : le numéro du choix faux de l'élève (certains dessins montrent pourquoi) ; secours() : l'ancienne image, si le dessin manque
  window.creerSchemaDessine = (q, faux, secours) => {
    const ancienne = () => (secours && q && q.schema ? secours() : null);
    if (!q || !q.id || (dessins(q.epreuve) && !dessins(q.epreuve)[q.id])) return ancienne();
    const cadre = document.createElement("figure");
    cadre.className = "schema-dessine";
    cadre.dataset.epreuve = q.epreuve;
    cadre.dataset.id = q.id;
    cadre.hidden = true;
    const manque = () => { const f = ancienne(); if (f) cadre.replaceWith(f); else if (dessins(q.epreuve)) cadre.remove(); };
    const remplir = () => {
      const s = (dessins(q.epreuve) || {})[q.id];
      if (!s) return manque();                                        // pas de dessin pour cette question, ou réseau coupé
      try {
        const erreur = s.erreurs && faux !== null && faux !== undefined && s.erreurs[faux], trace = s[1](erreur ? { faux } : undefined);
        // « so » : dessin fait avec les objets (schemas-objets.js) ; « sd » : ancien tracé au trait
        cadre.innerHTML = '<svg class="' + (/class="so-/.test(trace) ? "so" : "sd") + '" role="img" viewBox="0 0 320 ' + (s[2] || 130) + '">' + trace + "</svg>";
        const svg = cadre.firstChild;
        svg.setAttribute("aria-label", s[0]);
        if (erreur) {
          const p = creer("p", "schema-faux"), b = creer("strong", "", "✕ " + erreur[0] + ". ");
          p.append(b, erreur[1]);
          cadre.appendChild(p);
        }
        if (s[3]) geste(cadre, svg, s, erreur ? faux : undefined);
        cadre.hidden = false;
      } catch (e) { manque(); }          // un dessin raté ne casse jamais la correction
    };
    if (dessins(q.epreuve)) remplir(); else window.preparerSchemas(q.epreuve).then(remplir);
    return cadre;
  };

  // L'image à lire AVANT de répondre (champ schemaQuestion). Un dessin peut avoir la sienne, sans la réponse :
  // dessin.enonce = [texte lu, dessin(), hauteur]. Sinon, ou si le réseau coupe, l'image du fichier : secours().
  window.creerSchemaEnonce = (q, secours) => {
    const cadre = creer("figure", "schema-dessine schema-enonce");
    const remplir = () => {
      const e = ((dessins(q.epreuve) || {})[q.id] || {}).enonce;
      try {
        if (!e) throw 0;
        cadre.innerHTML = `<svg class="so" role="img" viewBox="0 0 320 ${e[2]}">${e[1]()}</svg>`;
        cadre.firstChild.setAttribute("aria-label", e[0]);
        cadre.hidden = false;
        return cadre;
      } catch (x) { const f = secours(); cadre.replaceWith(f); return f; }
    };
    if (dessins(q.epreuve)) return remplir();
    cadre.hidden = true;
    window.preparerSchemas(q.epreuve).then(remplir);
    return cadre;
  };
})();
