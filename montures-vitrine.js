// Montures à collectionner : les vitrines (profil, amis, classe). Dépend de montures.js, et d'etuis.js sur le profil.
// - MonturesVitrine.court(zone) : la carte courte du profil : le compagnon avec sa monture, « 37 sur 177 », celle qu'il porte,
//   les étuis qui attendent (carte jaune, un toucher les ouvre l'un après l'autre), les 3 dernières gagnées et « Voir ma
//   vitrine » (compte.html#vitrine).
// - MonturesVitrine.profil(zone) : la vitrine complète, sur son propre écran : un rayon par rang, les montures gagnées d'abord,
//   puis celles qui manquent, en silhouette. On touche une monture gagnée, le compagnon l'essaie ; « Équiper » la met partout
//   sur le site, « Enlever » lui rend ses lunettes d'origine.
// - MonturesVitrine.ami(r) : la vitrine d'un ami ou d'un camarade (montures gagnées seulement) et ses thèmes réussis,
//   sans aucun pourcentage. r = { montures: [n…], portee, themes: "U5/Worth|U3/Marge…" }. Rend un <details> ou null.
// - MonturesVitrine.src(avatar, portee) : l'adresse de la petite image d'un ami qui porte une monture (ou null).
// Les 115 montures des étuis se chargent à la demande : Montures.pour([n…]) avant src(), sinon null.
(function () {
  "use strict";
  if (!window.Montures) return;
  const Mo = window.Montures;
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const date = k => { try { return new Date(k + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); } catch (e) { return k; } };
  const moi = () => (typeof compagnon === "function" ? compagnon() : null);
  const SPECIALES = [Mo.OR, Mo.MIROIR];
  // Pendant qu'un étui s'ouvre, la page derrière ne bouge pas : elle se redessine quand la scène est refermée (etuis.js)
  const sceneOuverte = () => !!(window.EtuiScene && EtuiScene.ouverte());
  // Une monture pas encore chargée tient sa place
  const dessin = (n, gris) => Mo.seule(n, gris) || '<svg class="monture-seule" viewBox="38 52 224 104" aria-hidden="true"></svg>';
  const nom = n => { const m = Mo.parN(n); return m ? m.nom : ""; };

  // ---------------------------------------------------------------- les étuis qui attendent : la carte jaune
  function carteAttente() {
    const l = window.Etuis ? Etuis.attente() : [];
    if (!l.length) return "";
    return '<button type="button" class="etuis-attente"><span class="ea-icones">' + l.slice(-3).map(x => Etuis.icone(x.rang, "pret")).join("") +
      "</span><span><b>" + l.length + (l.length > 1 ? " étuis" : " étui") + "</b> à ouvrir</span></button>";
  }
  function ouvrirAttente(zone, sinon) {
    Etuis.toutOuvrir(zone.querySelector(".etuis-attente")).then(() => { const f = zone.querySelector(".etuis-attente") || zone.querySelector(sinon); if (f) f.focus({ preventScroll: true }); });
  }

  // ---------------------------------------------------------------- le profil : la carte courte
  function court(zone) {
    if (!zone) return;
    function dessiner() {
      if (sceneOuverte()) return;
      const e = Mo.lire(), portee = Mo.portee(), id = moi();
      // les dernières gagnées d'abord (même jour : la plus rare d'abord)
      const gagnees = Object.keys(e.g).map(Number).sort((a, b) => (e.g[a] < e.g[b] ? 1 : e.g[a] > e.g[b] ? -1 : valeur(b) - valeur(a)));
      const dernieres = gagnees.slice(0, 3), src = Mo.srcFixe(id, id ? "bouche-fermee" : "clin-doeil");
      zone.innerHTML = '<div class="montures-court"><div class="mc-figure">' + (src ? '<img alt="" src="' + src + '">' : "") + "</div>" +
        '<div class="mc-infos"><p class="mc-compte"><b>' + gagnees.length + "</b> sur " + Mo.TOTAL + "</p>" +
        '<p class="mc-portee">' + (portee && nom(portee) ? "Tu portes <b>" + echapper(nom(portee)) + "</b>." : "") + "</p></div></div>" + carteAttente() +
        (dernieres.length ? '<p class="mc-sous">' + (gagnees.length > 1 ? "Tes dernières" : "Ta première") + '</p><ul class="mc-dernieres">' +
          dernieres.map(n => '<li class="rang-' + Mo.rangDe(n).id + '">' + dessin(n) + "<small>" + (echapper(nom(n)) || "&nbsp;") + "</small></li>").join("") + "</ul>"
          : window.Etuis && !Etuis.attente().length ? '<p class="mc-sous">Ton premier étui</p><p class="mc-premier">' + Etuis.icone(0) + "<span>Finis une série de questions : il y a une monture dedans.</span></p>" : "") +
        '<a class="bouton montures-court-vitrine" href="#vitrine">Voir ma vitrine</a>';
      const manque = [...dernieres, portee].filter(n => n && !Mo.parN(n));
      if (manque.length) Mo.pour(manque).then(la => { if (la) dessiner(); });
    }
    zone.addEventListener("click", ev => { if (ev.target.closest(".etuis-attente")) ouvrirAttente(zone, ".montures-court-vitrine"); });
    // « profil-modifie » : un autre personnage choisi (« Modifier mon profil », compte.html)
    ["monture-changee", "montures-gagnees", "etuis-changes", "profil-modifie"].forEach(x => document.addEventListener(x, dessiner));
    dessiner();
  }
  // Du plus simple au plus rare, puis par numéro
  const valeur = n => Mo.RANGS.indexOf(Mo.rangDe(n)) * 1000 + n;

  // ---------------------------------------------------------------- le profil : la vitrine complète
  // Un rayon par rang, puis les deux spéciales tout en bas (11 déc. 2026)
  const RAYONS = ["Communes", "Rares", "Épiques", "Légendaires", "Mythiques"].map((titre, r) => ({ titre, r })).concat({ titre: "Les spéciales", r: 5 });
  const listeDuRayon = x => (x.r === 5 ? SPECIALES : Mo.RANGS[x.r].liste.filter(n => !SPECIALES.includes(n)));
  // Ce qui fait gagner un étui : la couleur, le titre, le détail
  const GAGNER = [
    [0, "Une série finie", "3 par jour au plus"], [0, "Une mission du jour", "5 réponses justes, ou 1 niveau de l'Atelier"],
    [1, "3 bonnes réponses d'affilée", "une fois par jour"], [2, "Un palier du mode histoire", ""],
    [3, "7 jours de suite", "puis tous les 7 jours"], [3, "Un gros thème du QCM", "ceux qui ont un étui dessiné dessus"], [3, "Un ami que tu invites", "quand il crée son compte ; lui aussi en reçoit un"],
    [4, "Le jour de l'épreuve", "ou l'un des deux jours d'avant : L'Or tombe tout seul"]
  ];
  const commentGagner = () => '<details class="gagner-etuis"><summary>Comment gagner des étuis</summary><ul>' +
    GAGNER.map(([r, t, d]) => "<li>" + Etuis.icone(r) + "<span><b>" + t + '</b><small><b class="rang-' + Mo.RANGS[r].id + '">Étui ' + Etuis.NOMS[r] + "</b>" + (d ? " · " + d : "") + "</small></span></li>").join("") + "</ul>" +
    '<p class="ge-chances">Dans un étui gris : ' + Mo.RANGS.slice(0, 5).map((r, i) => '<span class="rang-' + r.id + '">' + r.nom.toLowerCase() + " " + Etuis.CHANCES[i] + "&nbsp;%</span>").join(", ") + ".</p>" +
    '<p class="aide">Un étui de couleur donne au moins sa couleur. Après ' + (Etuis.GARANTIE - 1) + " étuis sans épique, le suivant en donne une. Tu ne reçois jamais deux fois la même monture.</p></details>";

  function profil(zone) {
    if (!zone) return;
    let touchee = Mo.portee() || Mo.gagnees().sort((a, b) => valeur(a) - valeur(b)).pop() || 0;
    const tout = {};                                       // les rayons dépliés (« +35 »)
    zone.innerHTML = '<div class="montures-essai"><div class="figure" aria-hidden="true"></div><div class="essai-texte" aria-live="polite"></div></div>' +
      '<div class="vitrine-cote"><div class="place-attente"></div>' + (window.Etuis ? commentGagner() : "") +
      '<div class="vitrine-montures"><p class="enseigne"><b>Ma vitrine</b><span></span></p><div class="fond-vitrine"></div></div></div>';
    const $ = s => zone.querySelector(s), hote = $(".figure"), texte = $(".essai-texte"), fond = $(".fond-vitrine");

    // Le personnage qui essaie : animé (il respire, cligne des yeux, remonte la monture qu'on vient de toucher) ;
    // animations coupées : il reste en pose classique. Sans moteur sur la page : son dessin fixe.
    let pantin = null, montree = null;
    function creerPantin() {
      const q = moi(), o = { monture: touchee };
      try {
        if (Mo.estDioSL(q)) return window.DioSL ? DioSL.creer(hote, o) : null;
        if (q === "renarde") return window.Linouche ? Linouche.creer(hote, o) : null;
        if (window.Compagnons && Compagnons.existe(q)) return Compagnons.creer(q, hote, o);
      } catch (e) {}
      return null;
    }
    function essayer() {
      const n = Mo.parN(touchee) ? touchee : 0;            // dessin pas encore arrivé : ses lunettes d'origine en attendant
      if (!pantin) {
        pantin = creerPantin();
        if (pantin && pantin.tic) pantin.tic(true);
        if (!pantin) hote.innerHTML = Mo.dessinFixe(moi(), "bouche-fermee", n) || "";
        montree = n;
        return;
      }
      if (montree === n) return;
      montree = n;
      Mo.habiller(pantin, Mo.estDioSL(moi()) ? null : moi(), n);
      try { (pantin.monTic || pantin.remonterLunettes || (() => {}))(); } catch (e) {}
    }
    function peindreEssai() {
      const e = Mo.lire(), portee = Mo.portee(), n = touchee && e.g[touchee] && Mo.parN(touchee) ? touchee : 0;
      texte.innerHTML = "<h3>" + echapper(n ? nom(n) : "Lunettes d'origine") + "</h3>" +
        '<p class="quand">' + (n ? '<b class="rang rang-' + Mo.rangDe(n).id + '">' + Mo.rangDe(n).nom + "</b> · gagnée le " + date(e.g[n]) : "Celles de ton personnage.") + "</p>" +
        (n ? '<div class="actions">' + (n === portee ? '<button type="button" class="bouton secondaire" data-action="origine">Enlever</button>'
          : '<button type="button" class="bouton" data-action="porter">Équiper</button>') + "</div>" : "");
      essayer();
    }

    function place(n, e) {
      const speciale = SPECIALES.includes(n);
      if (e.g[n]) {
        const portee = Mo.portee() === n;
        return '<li class="place-monture gagnee rang-' + Mo.rangDe(n).id + (n === touchee ? " touchee" : "") + (portee ? " portee" : "") + '"><button type="button" data-n="' + n + '" aria-pressed="' + (n === touchee) + '">' +
          '<span class="visuellement-cache">' + echapper(nom(n)) + ", " + Mo.rangDe(n).nom.toLowerCase() + '<span class="dit-portee">' + (portee ? ", équipée" : "") + "</span></span>" + dessin(n) +
          "</button>" + (speciale ? "<small>" + echapper(nom(n)) + "</small>" : "") + "</li>";
      }
      // pas encore gagnée : une silhouette ; la secrète ne montre qu'une forme ronde quelconque
      return '<li class="place-monture"><span class="visuellement-cache">Pas encore gagnée</span>' + dessin(n === Mo.MIROIR ? 1 : n, true) +
        (speciale ? "<small>" + (n === Mo.MIROIR ? "???" : "Le jour de l'épreuve") + "</small>" : "") + "</li>";
    }
    // Les gagnées d'abord, puis quelques-unes qui manquent (de quoi finir la tablette, 8 places) et « +35 » pour voir les autres
    function contenu(x, e) {
      const liste = listeDuRayon(x), eues = liste.filter(n => e.g[n]), manque = liste.filter(n => !e.g[n]);
      let places = Math.ceil((eues.length + Math.min(2, manque.length)) / 8) * 8;
      if (tout[x.r] || places >= liste.length) places = Infinity;
      const vues = places === Infinity ? manque : manque.slice(0, places - eues.length - 1), reste = manque.length - vues.length;
      return eues.concat(vues).map(n => place(n, e)).join("") +
        (reste ? '<li class="place-plus"><button type="button" data-tout="' + x.r + '" aria-label="Voir les ' + reste + ' autres à gagner">+' + reste + "</button></li>" : "");
    }
    // Un rayon ne se dessine qu'en approchant de l'écran (les 177 dessins d'un coup : trop lourd sur un vieux téléphone),
    // et ses montures animées s'arrêtent quand il est loin
    const veilleur = "IntersectionObserver" in window ? new IntersectionObserver(l => l.forEach(x => {
      if (x.isIntersecting && x.target.dessiner) { x.target.dessiner(); x.target.dessiner = null; }
      x.target.classList.toggle("mv-pause", !x.isIntersecting);
    }), { rootMargin: "300px 0px" }) : null;
    function peindreVitrine() {
      const e = Mo.lire();
      $(".place-attente").innerHTML = carteAttente();
      $(".enseigne span").textContent = Object.keys(e.g).length + " sur " + Mo.TOTAL;
      if (veilleur) veilleur.disconnect();
      fond.innerHTML = "";
      for (const x of RAYONS) {
        const liste = listeDuRayon(x), eues = liste.filter(n => e.g[n]).length, bloc = document.createElement("div"), ul = document.createElement("ul");
        bloc.className = "rayon rang-" + (Mo.RANGS[x.r] || {}).id;
        bloc.innerHTML = "<h3>" + x.titre + "<span>" + eues + " sur " + liste.length + "</span></h3>";
        ul.className = "etagere" + (x.r === 5 ? " deux" : "");
        ul.setAttribute("role", "list");
        const dessiner = () => { ul.innerHTML = contenu(x, Mo.lire()); };
        bloc.append(ul); fond.append(bloc);
        if (veilleur) { ul.dessiner = dessiner; veilleur.observe(ul); } else dessiner();
      }
    }
    // Une autre monture touchée ou portée : seules ses marques changent
    function marquer() {
      const portee = Mo.portee();
      fond.querySelectorAll("button[data-n]").forEach(b => {
        const n = Number(b.dataset.n), li = b.parentNode;
        li.classList.toggle("touchee", n === touchee); li.classList.toggle("portee", n === portee);
        b.setAttribute("aria-pressed", String(n === touchee));
        b.querySelector(".dit-portee").textContent = n === portee ? ", équipée" : "";
      });
    }
    function toutPeindre() { if (zone.isConnected && !sceneOuverte()) { peindreEssai(); peindreVitrine(); } }

    zone.addEventListener("click", ev => {
      const b = ev.target.closest("button");
      if (!b || !zone.contains(b)) return;
      if (b.classList.contains("etuis-attente")) { ouvrirAttente(zone, ".gagner-etuis summary"); return; }
      if (b.dataset.tout) {
        // Celles qui manquaient s'ajoutent rangée par rangée : 50 dessins d'un coup faisaient attendre un téléphone moyen
        const ul = b.closest("ul"), e = Mo.lire(), liste = listeDuRayon(RAYONS[b.dataset.tout]), i = ul.children.length - 1;
        const reste = liste.filter(n => e.g[n]).concat(liste.filter(n => !e.g[n])).slice(i);
        tout[b.dataset.tout] = true;
        b.parentNode.remove();
        (function ajouter() {
          if (!ul.isConnected) return;
          ul.insertAdjacentHTML("beforeend", reste.splice(0, 8).map(n => place(n, e)).join(""));
          if (reste.length) requestAnimationFrame(ajouter);
        })();
        const suite = ul.children[i]; if (suite) { suite.tabIndex = -1; suite.focus({ preventScroll: true }); }
        return;
      }
      if (b.dataset.n) { touchee = Number(b.dataset.n); peindreEssai(); marquer(); }
      if (b.dataset.action === "porter") Mo.porter(touchee);
      if (b.dataset.action === "origine") { Mo.porter(0); touchee = 0; peindreEssai(); marquer(); }
      if (b.dataset.action) { const f = texte.querySelector("button"); if (f) f.focus({ preventScroll: true }); }
    });
    document.addEventListener("monture-changee", e => { if (e.detail && e.detail.n) touchee = e.detail.n; if (zone.isConnected) { peindreEssai(); marquer(); } });
    ["montures-gagnees", "etuis-changes"].forEach(x => document.addEventListener(x, toutPeindre));
    document.addEventListener("profil-modifie", () => { hote.innerHTML = ""; pantin = null; peindreEssai(); });      // un autre personnage
    toutPeindre();
    Mo.charger().then(la => { if (la) toutPeindre(); });
  }

  // ---------------------------------------------------------------- les amis et la classe
  // L'adresse de la petite image d'un ami qui porte une monture (null : il garde l'image habituelle)
  function src(id, portee) {
    const n = Number(portee) || 0;
    if (!n || !Mo.parN(n)) return null;
    return Mo.srcFixe(Mo.estDioSL(id) ? null : id, Mo.estDioSL(id) ? id : "bouche-fermee", n);
  }

  function nomTheme(cle) {
    const i = cle.indexOf("/");
    return { epreuve: cle.slice(0, i), theme: cle.slice(i + 1) };
  }
  const ORDRE_EPREUVES = ["U5", "U3", "U42", "U43", "U41"];
  // o.prof (espace prof, fiche d'un élève) : les montures seules, sans les thèmes réussis, et celle qu'il porte
  function ami(r, o) {
    const prof = !!(o && o.prof);
    const montures = [...new Set((Array.isArray(r.montures) ? r.montures : []).filter(n => Number.isInteger(n) && n >= 1 && n <= 400 && !(n > 80 && n <= 100)))];
    const themes = !prof && typeof r.themes === "string" && r.themes ? r.themes.split("|").filter(k => /^U\d+\/./.test(k)) : [];
    if (!montures.length && !themes.length) return null;
    const d = document.createElement("details");
    d.className = "vitrine-ami";
    let h = "<summary>" + (prof ? "Sa vitrine de montures" : "Sa vitrine et ses thèmes réussis") + "</summary>";
    if (montures.length) h += '<p class="aide"><span class="va-compte">' + montures.length + (montures.length > 1 ? " montures" : " monture") + " sur " + Mo.TOTAL + '</span><span class="va-portee"></span></p>' +
      '<div class="fond-vitrine"><ul class="etagere petite" role="list"></ul></div>';
    // Dessinée quand on l'ouvre : les plus rares d'abord. Une page qui range son contenu ailleurs (amis.js, la carte d'un ami)
    // appelle dessiner() à ce moment-là
    let ul = null, dit = null;
    d.dessiner = () => {
      if (!ul || ul.childElementCount) return;
      Mo.pour(montures).then(() => {
        const portee = montures.includes(Number(r.portee)) ? nom(Number(r.portee)) : "";
        if (prof) dit.textContent = portee ? " · porte « " + portee + " »" : " · porte les lunettes d'origine";
        const l = montures.filter(n => Mo.parN(n)).sort((x, y) => valeur(y) - valeur(x));
        const remplir = n => { ul.innerHTML = l.slice(0, n).map(n => '<li class="place-monture gagnee rang-' + Mo.rangDe(n).id + '"><span class="visuellement-cache">' + echapper(nom(n)) + "</span>" + Mo.seule(n) + "</li>").join("") +
          (n < l.length ? '<li class="place-plus"><button type="button" aria-label="Voir ses ' + (l.length - n) + ' autres montures">+' + (l.length - n) + "</button></li>" : ""); };
        remplir(l.length > 24 ? 23 : l.length);
        ul.addEventListener("click", ev => { if (!ev.target.closest(".place-plus")) return; remplir(l.length); const suite = ul.children[23]; suite.tabIndex = -1; suite.focus({ preventScroll: true }); });
      });
    };
    d.addEventListener("toggle", () => { if (d.open) d.dessiner(); });
    const poser = () => { d.innerHTML = h; ul = d.querySelector(".etagere"); dit = d.querySelector(".va-portee"); return d; };
    if (prof) return poser();
    if (themes.length) {
      const parEpreuve = {};
      themes.forEach(k => { const t = nomTheme(k); (parEpreuve[t.epreuve] = parEpreuve[t.epreuve] || []).push(t.theme); });
      const epreuves = Object.keys(parEpreuve).sort((a, b) => (ORDRE_EPREUVES.indexOf(a) + 9) % 9 - (ORDRE_EPREUVES.indexOf(b) + 9) % 9);
      h += '<p class="aide">' + themes.length + (themes.length > 1 ? " thèmes réussis" : " thème réussi") + "</p>" +
        '<ul class="themes-reussis">' + epreuves.map(ep => "<li><b>" + echapper(ep) + "</b> : " + parEpreuve[ep].map(echapper).join(", ") + "</li>").join("") + "</ul>";
    } else h += '<p class="aide">Pas encore de thème réussi.</p>';
    return poser();
  }

  window.MonturesVitrine = { court, profil, ami, src };
})();
