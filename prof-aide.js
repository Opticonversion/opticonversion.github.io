// ---------- L'aide de l'espace prof (prof.html) : où cliquer pour créer une classe ----------
// La page s'assombrit, la case où agir reste éclairée, ce qu'il faut toucher passe en or, et le personnage dit quoi faire
// (25 déc. 2026). Deux étapes : le compte, la classe. Puis le QR code à montrer. Elle suit ce que fait le prof : pas de bouton
// « Suivant », c'est son geste qui fait avancer.
// Elle s'ouvre seule chez un prof qui n'a pas encore de classe, jusqu'à ce qu'il la ferme (sessionStorage « aide-prof » :
// une fois par onglet), et chez tout le monde par le bouton « Aide » de l'en-tête.
// Elle lit l'étape dans la page (ce qui est affiché, les cases encore vides) : prof.js n'a rien à lui dire, et rien ici ne
// touche à la classe ni au formulaire. Styles : prof.css, partie 12.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const bouton = $("bouton-aide"), page = document.querySelector("main");
  if (!bouton || !page) return;
  const calme = matchMedia("(prefers-reduced-motion: reduce)"), telephone = matchMedia("(max-width: 720px)");
  const visible = e => !!(e && e.getClientRects().length);
  // Les cases à remplir : vides, ou pas encore bonnes (e-mail incomplet, mot de passe trop court quand on crée son compte)
  const bonne = c => c.value.trim() && (c.validity.valid || (c.validity.tooShort && $("regle-mdp").hidden));
  const vides = zone => [...zone.querySelectorAll("input")].filter(c => visible(c) && !bonne(c));
  const remplir = reste => (reste.length > 1 ? "Remplissez les cases jaunes." : "Remplissez la case jaune.");

  let ouverte = false, seule = false;      // seule : ouverte par la page, pas par le bouton
  let passee = "";                         // la dernière étape montrée
  let voile = null, trou, bulle, texte, numero, zone = null, enOr = [], prevu = 0, retrait = 0;

  // ---------- L'étape où en est le prof ----------
  // { nom, no : 1 ou 2, zone : la case éclairée, ici : ce qu'il faut toucher, texte }, ou null : rien à montrer pour l'instant.
  // La classe créée n'a plus de numéro : sa page a déjà les siens (« 1 Montrez ce QR code », « 2 », « 3 »).
  function etape() {
    if (visible($("prof-deconnecte"))) {
      const form = $("form-email"), google = $("bouton-connexion");
      const mail = !visible(google) || form.contains(document.activeElement) || [...form.querySelectorAll("input")].some(c => c.value);
      const reste = vides(form);
      return { nom: "compte", no: 1, zone: $("prof-deconnecte"),
        ici: !mail ? [google] : reste.length ? reste : [$("valider-email")],
        texte: !mail ? "Commencez ici, avec Google. Ou avec votre e-\u2060mail, juste en dessous." : reste.length ? remplir(reste) : "Maintenant, appuyez ici." };
    }
    if (visible($("prof-nouvelle"))) {
      if (!visible($("champs-creer"))) {      // il rejoint un collègue : l'aide s'efface, et le bouton « Aide » ramène à la création
        return passee && passee !== "mode" ? null : { nom: "mode", no: 2, zone: $("prof-nouvelle"), ici: [$("mode-creer")], texte: "Pour créer votre classe, commencez ici." };
      }
      const reste = vides($("form-classe"));
      return { nom: "classe", no: 2, zone: $("prof-nouvelle"),
        ici: reste.length ? reste : [$("bouton-creer")],
        texte: reste.length ? remplir(reste) : "Maintenant, créez votre classe ici." };
    }
    if (passee === "compte" && visible($("prof-classe"))) { fermer(); return null; }      // il avait déjà une classe
    if (visible($("prof-etapes")) && passee !== "plus") {
      return { nom: "qr", no: 0, zone: $("prof-etapes").firstElementChild, ici: [$("bouton-grand")],
        texte: "Votre classe est créée. Affichez ce QR code en grand : vos élèves le scannent." };
    }
    const plus = page.querySelector(".prof-onglet-plus");
    if (visible(plus) && (!passee || passee === "plus")) {
      return { nom: "plus", no: 1, zone: plus, ici: [plus], texte: "Pour créer une autre classe, commencez ici." };
    }
    return null;
  }

  // ---------- L'affichage ----------
  function creer() {
    voile = document.createElement("div");
    voile.className = "aide-prof";
    voile.hidden = true;
    voile.innerHTML = '<div class="aide-trou"></div><div class="aide-bulle" role="group" aria-label="Aide">' +
      '<img alt="" width="84" height="84"><div class="aide-dit" role="status"><p class="aide-texte" id="aide-prof-texte"></p>' +
      '<p class="aide-etape"><span class="aide-points" aria-hidden="true"><i></i><i></i></span><span></span></p></div>' +
      '<button type="button" class="aide-fermer" aria-label="Fermer l\'aide">×</button></div>';
    [trou, bulle] = voile.children;
    texte = voile.querySelector(".aide-texte");
    numero = voile.querySelector(".aide-etape").lastChild;
    voile.querySelector("img").src = typeof imageCompagnon === "function" ? imageCompagnon("bouche-ouverte") : "img/nounours-bouche-ouverte.svg";
    voile.querySelector(".aide-fermer").addEventListener("click", () => { fermer(); bouton.focus({ preventScroll: true }); });
    document.body.append(voile);
  }

  function montrer(oui) {
    clearTimeout(retrait);
    if (oui && voile.hidden) { voile.hidden = false; void voile.offsetWidth; }
    // Éteinte, elle sort de la page : la place qu'elle avait l'élargirait sur un écran devenu plus étroit (téléphone tourné)
    if (!oui) retrait = setTimeout(() => { voile.hidden = true; }, 260);
    voile.classList.toggle("vue", oui);
    document.documentElement.classList.toggle("aide-ouverte", oui);      // l'en-tête et la barre du téléphone s'assombrissent aussi
  }

  function dorer(liste) {
    enOr.filter(e => !liste.includes(e)).forEach(e => { e.classList.remove("aide-ici"); if (e.getAttribute("aria-describedby") === "aide-prof-texte") e.removeAttribute("aria-describedby"); });
    liste.forEach(e => { if (!enOr.includes(e)) { e.classList.add("aide-ici"); if (!e.hasAttribute("aria-describedby")) e.setAttribute("aria-describedby", "aide-prof-texte"); } });
    enOr = liste;
  }

  function placer() {
    prevu = 0;
    if (!ouverte) return;
    if (seule && visible($("mes-demandes"))) { fermer(); return; }      // il attend la réponse d'un collègue
    const e = etape();
    if (!ouverte) return;
    montrer(!!e);
    if (!e) { dorer([]); return; }
    const change = e.nom !== passee, cible = e.ici[0];
    passee = e.nom;
    zone = e.zone;
    if (texte.textContent !== e.texte) texte.textContent = e.texte;
    if (change) {
      numero.textContent = e.no ? `Étape ${e.no} sur 2` : "";
      numero.parentNode.hidden = !e.no;
      voile.querySelectorAll(".aide-points i").forEach((i, n) => i.classList.toggle("plein", n < e.no));
      if (e.nom === "plus") cible.scrollIntoView({ block: "nearest", inline: "nearest" });      // petit téléphone : les classes défilent
    }
    dorer(e.ici);

    // Tout est compté depuis le coin de la page : la page défile, l'aide défile avec elle
    if (!voile.offsetParent) return;      // page en cours d'impression : l'aide n'y est pas
    const o = voile.offsetParent.getBoundingClientRect(), r = e.zone.getBoundingClientRect(), c = cible.getBoundingClientRect();
    const petit = e.zone === cible, jeu = petit ? 7 : 0;      // un bouton seul : un peu d'air autour
    const large = o.width, g = Math.max(0, r.left - o.left - jeu), h = r.top - o.top - jeu;
    const l = Math.min(large, r.right - o.left + jeu) - g, b = r.height + 2 * jeu;
    Object.assign(trou.style, { left: g + "px", top: h + "px", width: l + "px", height: b + "px", borderRadius: petit ? "20px" : getComputedStyle(e.zone).borderRadius });
    // La bulle : à droite de la case s'il y a la place (elle descend d'un champ à l'autre), sinon au-dessus ; sous la case si ce
    // qu'il faut toucher est un bouton du bas, ou un champ loin du haut (navigateur d'Instagram : l'explication passe avant)
    const cx = c.left - o.left + c.width / 2, cy = c.top - o.top + c.height / 2, dispo = large - (g + l) - 24 - 22;
    const cote = dispo >= 300 && !petit ? "droite" : petit || (cy > h + b / 2 && (!cible.matches("input") || cy > h + 450)) ? "dessous" : "dessus";
    bulle.dataset.cote = cote;
    bulle.style.width = Math.min(cote === "droite" ? dispo : large - 32, 400) + "px";
    const lb = bulle.offsetWidth, hb = bulle.offsetHeight;
    const x = cote === "droite" ? g + l + 22 : Math.max(16, Math.min(cx - lb / 2, large - lb - 16));
    const y = cote === "droite" ? Math.max(h, cy - hb / 2) : cote === "dessous" ? h + b + 18 : h - hb - 18;
    bulle.style.left = x + "px";
    bulle.style.top = y + "px";
    bulle.style.setProperty("--pointe", (cote === "droite" ? Math.max(26, Math.min(cy - y, hb - 26)) : Math.max(30, Math.min(cx - x, lb - 30))) + "px");
    if (change || (e.nom === "classe" && cible.id === "bouton-creer")) amener(cible);
  }
  const bientot = () => { if (!prevu) prevu = requestAnimationFrame(placer); };

  // La case à toucher et la bulle dans l'écran, sans rien bouger pendant qu'on écrit
  function amener(cible) {
    const a = document.activeElement;
    if (a && a.matches("input, select") && page.contains(a)) return;
    const c = cible.getBoundingClientRect(), b = bulle.getBoundingClientRect();
    const debut = telephone.matches ? 72 : 90, fin = innerHeight - (telephone.matches ? 84 : 16);
    const haut = Math.min(c.top, b.top), bas = Math.max(c.bottom, b.bottom);
    if (haut >= debut && bas <= fin) return;
    const milieu = bas - haut <= fin - debut ? (haut + bas) / 2 : (c.top + c.bottom) / 2;
    scrollBy({ top: milieu - (debut + fin) / 2, behavior: calme.matches ? "auto" : "smooth" });
  }

  // ---------- Ouvrir, fermer ----------
  const gestes = ["input", "change", "focusin", "focusout", "scroll"];      // scroll : la rangée des classes, au téléphone
  const guet = new MutationObserver(bientot), taille = new ResizeObserver(bientot);
  function ouvrir(parLaPage) {
    if (!voile) creer();
    ouverte = true;
    seule = !!parLaPage;
    passee = "";
    bouton.setAttribute("aria-expanded", "true");
    guet.observe(page, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "aria-selected"] });
    taille.observe(document.body);
    gestes.forEach(t => page.addEventListener(t, bientot, true));
    placer();
  }
  function fermer() {
    ouverte = false;
    guet.disconnect();
    taille.disconnect();
    gestes.forEach(t => page.removeEventListener(t, bientot, true));
    bouton.setAttribute("aria-expanded", "false");
    dorer([]);
    montrer(false);
    try { sessionStorage.setItem("aide-prof", "vue"); } catch (e) {}
  }
  bouton.addEventListener("click", ev => {
    if (ouverte && voile.classList.contains("vue")) { fermer(); return; }
    ouvrir();
    // Au clavier ou au lecteur d'écran : la main va droit sur ce qu'il faut toucher
    if (!ev.detail && enOr[0]) enOr[0].focus({ preventScroll: true });
  });
  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && ouverte && !document.querySelector("dialog[open]")) fermer();
  });
  // Toucher ailleurs, dans le sombre : le prof veut faire autre chose. L'aide s'efface, et son geste compte.
  document.addEventListener("click", ev => {
    if (ouverte && voile.classList.contains("vue") && ![voile, bouton, zone].some(x => x.contains(ev.target))) fermer();
  }, true);
  // Le QR code affiché en grand : l'aide a fini son travail
  $("bouton-grand").addEventListener("click", () => { if (ouverte && passee === "qr") fermer(); });

  // ---------- Toute seule, chez un prof sans classe ----------
  let dejaVue = false;
  try { dejaVue = sessionStorage.getItem("aide-prof") === "vue"; } catch (e) {}
  if (dejaVue || /^#rejoindre-/i.test(location.hash)) return;
  const attendre = new MutationObserver(essayer);
  function essayer() {
    const compte = visible($("prof-deconnecte")), nouvelle = visible($("prof-nouvelle")), classe = visible($("prof-classe"));
    if (!compte && !nouvelle && !classe) return;
    attendre.disconnect();
    if (classe || ouverte || !$("prof-onglets").hidden) return;
    // La page d'abord, l'aide ensuite. Entre-temps, le compte a pu répondre : il a déjà une classe
    setTimeout(() => { if (!ouverte && !visible($("prof-classe"))) ouvrir(true); }, 450);
  }
  attendre.observe(page, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  essayer();
})();
