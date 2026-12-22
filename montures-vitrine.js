// Montures à collectionner : les vitrines (profil, amis, classe). Dépend de montures.js.
// - MonturesVitrine.court(zone) : la carte courte du profil (11 déc. 2026) : le compagnon avec sa monture, « 7 sur 62 »,
//   la portée, la prochaine, les 3 dernières gagnées (ou la première en silhouette) et « Voir ma vitrine » (compte.html#vitrine).
// - MonturesVitrine.profil(zone) : la vitrine complète, sur son propre écran. On touche une monture gagnée, le compagnon
//   l'essaie en haut ; « La porter » la met partout sur le site, « Lunettes d'origine » rend les siennes au compagnon.
// - MonturesVitrine.ami(r) : la vitrine d'un ami ou d'un camarade (montures gagnées seulement) et ses thèmes réussis,
//   sans aucun pourcentage. r = { montures: [n…], portee, themes: "U5/Worth|U3/Marge…" }. Rend un <details> ou null.
// - MonturesVitrine.src(avatar, portee) : l'adresse de la petite image d'un ami qui porte une monture (ou null).
(function () {
  "use strict";
  if (!window.Montures) return;
  const Mo = window.Montures;
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const date = k => { try { return new Date(k + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); } catch (e) { return k; } };
  const moi = () => (typeof compagnon === "function" ? compagnon() : null);
  const RARES = [25, 26, 27, 28, 29, 30], SPECIALES = [31, 32, 33];
  const ATTENTE = { 25: "flamme 7 jours", 26: "flamme 14 jours", 27: "flamme 30 jours", 28: "flamme 50 jours", 29: "flamme 100 jours",
    30: "le jour de l'examen", 31: "3 étoiles sur tous les tracés", 32: "tous les thèmes du QCM", 33: "???" };
  // Les paliers (n°34 à 42) : une étagère par activité, ce qu'il reste à faire sous la prochaine
  const PALIERS = [
    { a: "themes", titre: "Le QCM", mots: ["thème", "thèmes"], quoi: ["thème réussi", "thèmes réussis"] },
    { a: "atelier", titre: "L'Atelier", mots: ["niveau", "niveaux"], quoi: ["niveau de l'Atelier réussi", "niveaux de l'Atelier réussis"] },
    { a: "definitions", titre: "Les définitions", mots: ["définition", "définitions"], quoi: ["définition sue", "définitions sues"] }
  ];
  const nb = (x, mots) => x + " " + mots[x > 1 ? 1 : 0];
  // Le mode histoire (n°43 à 62, 20 déc. 2026) : une étagère de 4 par épreuve, dans l'ordre du site
  const HISTOIRE = [["U5", "Vision"], ["U3", "Économie-gestion"], ["U42", "OGP"], ["U43", "ETSO"], ["U41", "Maths"]];

  // ---------------------------------------------------------------- le profil : la carte courte
  function court(zone) {
    if (!zone) return;
    function dessiner() {
      const e = Mo.lire(), p = Mo.prochaine(), portee = Mo.portee(), id = moi();
      // les dernières gagnées d'abord (même jour : la plus belle d'abord)
      const gagnees = Object.keys(e.g).map(Number).filter(n => Mo.parN(n))
        .sort((a, b) => (e.g[a] < e.g[b] ? 1 : e.g[a] > e.g[b] ? -1 : b - a));
      const src = Mo.srcFixe(id, id ? "bouche-fermee" : "clin-doeil");
      let h = '<div class="montures-court"><div class="mc-figure">' + (src ? '<img alt="" src="' + src + '">' : "") + "</div>" +
        '<div class="mc-infos"><p class="mc-compte"><b>' + gagnees.length + "</b> sur " + Mo.TOTAL + "</p>" +
        '<p class="mc-portee">' + (portee ? "Tu portes <b>" + echapper(Mo.parN(portee).nom) + "</b>." : "Ton personnage porte ses lunettes d'origine.") +
        (p && p.restants > 0 && gagnees.length ? " La prochaine dans " + p.restants + (p.restants > 1 ? " jours" : " jour") + " de missions." : "") + "</p></div></div>";
      if (gagnees.length) {
        h += '<p class="mc-sous">' + (gagnees.length > 1 ? "Tes dernières" : "Ta première") + '</p><ul class="mc-dernieres">' +
          gagnees.slice(0, 3).map(n => '<li class="rang-' + Mo.rangDe(n).id + '">' + Mo.seule(n) + "<small>" + echapper(Mo.parN(n).nom) + "</small></li>").join("") + "</ul>";
      } else if (p) {
        h += '<p class="mc-sous">Ta première</p><ul class="mc-dernieres"><li class="mc-prochaine">' + Mo.seule(p.n, true) +
          "<small>Finis les 3 missions du jour</small></li></ul>";
      }
      zone.innerHTML = h + '<a class="bouton montures-court-vitrine" href="#vitrine">Voir ma vitrine</a>';
    }
    document.addEventListener("monture-changee", dessiner);
    document.addEventListener("montures-gagnees", dessiner);
    document.addEventListener("profil-modifie", dessiner);       // un autre personnage choisi (« Modifier mon profil », compte.html)
    dessiner();
  }

  // ---------------------------------------------------------------- le profil : la vitrine complète
  function profil(zone) {
    if (!zone) return;
    let touchee = Mo.portee() || Mo.gagnees().filter(n => n <= Mo.ORDINAIRES).pop() || Mo.gagnees().pop() || 0;

    let compteurs = {};       // où en est l'élève pour les paliers (Mo.compterPaliers), relu à chaque dessin
    function place(n, e, prochaine) {
      const m = Mo.parN(n), date_ = e.g[n], gagnee = !!date_, portee = Mo.portee() === n;
      let cl = "place-monture" + (gagnee ? " gagnee rang-" + Mo.rangDe(n).id : "") + (gagnee && n === touchee ? " touchee" : "") + (portee ? " portee" : "");
      let etiquette = "", cache = "";
      const pal = m.famille === "palier" ? PALIERS.find(x => x.a === m.activite) : null;
      if (portee) etiquette = "Portée";
      else if (m.famille === "histoire") {
        etiquette = gagnee ? m.nom : "Palier " + m.palier;
        cache = "Pas encore gagnée : finis le palier " + m.palier + " du mode histoire, " + m.piece;
      }
      else if (pal) {
        if (gagnee) etiquette = m.nom;
        else {
          // la prochaine de l'activité dit où l'élève en est (« 7 thèmes sur 15 »), les suivantes leur seul palier
          const premiere = (Mo.ACTIVITES[m.activite] || []).find(k => !e.g[k]) === n, fait = compteurs[m.activite] || 0;
          if (premiere) { cl += " prochaine"; etiquette = nb(fait, pal.mots) + " sur " + m.palier; }
          else etiquette = nb(m.palier, pal.mots);
          cache = "Pas encore gagnée : " + nb(m.palier, pal.quoi) + (premiere ? ", tu en as " + fait : "");
        }
      }
      else if (n > Mo.ORDINAIRES) etiquette = gagnee ? m.nom : ATTENTE[n];
      else if (prochaine && prochaine.n === n && prochaine.restants > 0) {
        cl += " prochaine";
        etiquette = "dans " + prochaine.restants + (prochaine.restants > 1 ? " jours" : " jour");
      }
      if (gagnee) {
        return '<li class="' + cl + '"><button type="button" data-n="' + n + '" aria-pressed="' + (n === touchee) + '" aria-label="' +
          echapper(m.nom + (portee ? ", portée" : "") + ", gagnée le " + date(date_)) + '">' + Mo.seule(n) + '<span class="ombre"></span></button><small aria-hidden="true">' +
          echapper(etiquette) + "</small></li>";
      }
      // pas encore gagnée : une silhouette grise ; la secrète ne montre qu'une forme ronde quelconque
      cache = cache || (n === 33 ? "La secrète, pas encore trouvée" :
        n > Mo.ORDINAIRES ? "Pas encore gagnée : " + ATTENTE[n] : "N°" + n + ", pas encore gagnée" + (etiquette ? " : " + etiquette + " de missions" : ""));
      return '<li class="' + cl + '"><span class="visuellement-cache">' + echapper(cache) + "</span>" + Mo.seule(n === 33 ? 1 : n, true) +
        '<span class="ombre" aria-hidden="true"></span><small aria-hidden="true">' + echapper(etiquette) + "</small></li>";
    }
    function etagere(liste, e, prochaine) { return '<ul class="etagere">' + liste.map(n => place(n, e, prochaine)).join("") + "</ul>"; }

    function essai(e) {
      const portee = Mo.portee(), m = touchee ? Mo.parN(touchee) : null, aucune = !Object.keys(e.g).length;
      let quand;
      const rang = m ? '<p class="rang rang-' + Mo.rangDe(m.n).id + '">' + Mo.rangDe(m.n).nom + "</p>" : "";
      if (m) quand = "n°" + m.n + " · gagnée le " + date(e.g[m.n]);
      else quand = aucune ? "Finis les 3 missions du jour pour gagner ta première monture." : "Celles de ton personnage, sans monture de la vitrine.";
      const boutons = [];
      if (m && touchee !== portee) boutons.push('<button type="button" class="bouton" data-action="porter">La porter</button>');
      if (portee) boutons.push('<button type="button" class="bouton secondaire" data-action="origine">Lunettes d\'origine</button>');
      const porte = portee ? "Tu portes " + Mo.parN(portee).nom + "." : "Tu portes les lunettes d'origine.";
      return '<div class="montures-essai"><div class="figure" aria-hidden="true"></div><div>' +
        "<h3>" + echapper(m ? m.nom : "Lunettes d'origine") + "</h3>" + rang + '<p class="quand">' + echapper(quand) + "</p>" +
        (boutons.length ? '<div class="actions">' + boutons.join("") + "</div>" : "") +
        '<p class="porte" role="status">' + echapper(porte) + "</p></div></div>";
    }

    // Le personnage qui essaie : animé (il respire, cligne des yeux, remonte la monture qu'on vient de toucher) ;
    // animations coupées : il reste en pose classique. Sans moteur sur la page : son dessin fixe.
    const hote = document.createElement("div");
    hote.className = "figure";
    hote.setAttribute("aria-hidden", "true");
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
      if (!pantin) {
        pantin = creerPantin();
        if (pantin && pantin.tic) pantin.tic(true);
        if (!pantin) hote.innerHTML = Mo.dessinFixe(moi(), "bouche-fermee", touchee) || "";
        montree = touchee;
        return;
      }
      if (montree === touchee) return;
      montree = touchee;
      Mo.habiller(pantin, Mo.estDioSL(moi()) ? null : moi(), touchee);
      try { (pantin.monTic || pantin.remonterLunettes || (() => {}))(); } catch (e) {}
    }

    function dessiner(focus) {
      const e = Mo.lire(), p = Mo.prochaine(), nb = Object.keys(e.g).length;
      const compte = liste => liste.filter(n => e.g[n]).length;
      let h = essai(e) + '<div class="vitrine-montures"><p class="enseigne"><b>Ma vitrine</b><span>' + nb + " sur " + Mo.TOTAL + "</span></p>" +
        '<div class="fond-vitrine">';
      // un bloc par rayon (.rayon) : sur grand écran, les petits se rangent deux par deux
      const rayon = (titre, etageres, large) => '<div class="rayon' + (large ? " large" : "") + '">' + titre + '<div class="etageres">' + etageres + "</div></div>";
      let missions = "";
      for (let r = 0; r < Mo.ORDINAIRES / 3; r++) missions += etagere([1, 2, 3].map(k => r * 3 + k), e, p);
      h += rayon("", missions, true) +
        rayon('<p class="titre-rares">La flamme<span>' + compte(RARES) + " sur 6</span></p>", etagere(RARES.slice(0, 3), e) + etagere(RARES.slice(3), e), true);
      compteurs = Mo.compterPaliers ? Mo.compterPaliers() : {};
      PALIERS.forEach(x => {
        const liste = (Mo.ACTIVITES && Mo.ACTIVITES[x.a]) || [];
        if (liste.length) h += rayon('<p class="titre-rares">' + x.titre + "<span>" + compte(liste) + " sur " + liste.length + "</span></p>", etagere(liste, e));
      });
      // le mode histoire : une étagère par épreuve
      if (Mo.histoireDe) HISTOIRE.forEach(([ep, nom]) => {
        const liste = Mo.histoireDe(ep).map(m => m.n);
        if (liste.length) h += rayon('<p class="titre-rares">Mode histoire · ' + nom + "<span>" + compte(liste) + " sur " + liste.length + "</span></p>",
          etagere(liste, e).replace('class="etagere"', 'class="etagere quatre"'));
      });
      // les spéciales tout en bas, sous les définitions (demande de David, 11 déc. 2026)
      h += rayon('<p class="titre-rares">Les spéciales<span>' + compte(SPECIALES) + " sur 3</span></p>", etagere(SPECIALES, e));
      zone.innerHTML = h + "</div></div>";
      zone.querySelector(".montures-essai .figure").replaceWith(hote);
      essayer();
      if (focus) { const b = zone.querySelector(focus); if (b) b.focus(); }
    }

    zone.addEventListener("click", ev => {
      const b = ev.target.closest("button");
      if (!b || !zone.contains(b)) return;
      if (b.dataset.n) { touchee = Number(b.dataset.n); dessiner('[data-n="' + touchee + '"]'); return; }
      if (b.dataset.action === "porter") { Mo.porter(touchee); dessiner(".montures-essai .bouton"); }
      if (b.dataset.action === "origine") { Mo.porter(0); touchee = 0; dessiner('.montures-essai .porte'); }
    });
    // une monture gagnée pendant qu'on est sur la page (écran « Nouvelle monture ») ou portée ailleurs
    document.addEventListener("monture-changee", e => { if (e.detail && e.detail.n) touchee = e.detail.n; dessiner(); });
    document.addEventListener("montures-gagnees", () => { if (zone.isConnected) dessiner(); });
    document.addEventListener("profil-modifie", () => { if (zone.isConnected) dessiner(); });
    dessiner();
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
  // même ordre que la vitrine du profil : missions, rares, paliers (QCM, Atelier, définitions), spéciales en dernier
  const rang = n => (SPECIALES.includes(n) ? 100 + n : n);
  // o.prof (espace prof, fiche d'un élève) : les montures seules, sans les thèmes réussis, et celle qu'il porte
  function ami(r, o) {
    const prof = !!(o && o.prof);
    const montures = (Array.isArray(r.montures) ? r.montures : []).filter(n => Mo.parN(n)).sort((a, b) => rang(a) - rang(b));
    const themes = !prof && typeof r.themes === "string" && r.themes ? r.themes.split("|").filter(k => /^U\d+\/./.test(k)) : [];
    if (!montures.length && !themes.length) return null;
    const d = document.createElement("details");
    d.className = "vitrine-ami";
    let h = "<summary>" + (prof ? "Sa vitrine de montures" : "Sa vitrine et ses thèmes réussis") + "</summary>";
    if (montures.length) {
      const portee = prof && montures.includes(Number(r.portee)) ? Mo.parN(Number(r.portee)).nom : "";
      h += '<p class="aide">' + montures.length + (montures.length > 1 ? " montures" : " monture") + " sur " + Mo.TOTAL +
        (prof ? (portee ? " · porte « " + echapper(portee) + " »" : " · porte les lunettes d'origine") : "") + "</p>" +
        '<div class="fond-vitrine">';
      for (let i = 0; i < montures.length; i += 6) {
        h += '<ul class="etagere">' + montures.slice(i, i + 6).map(n => '<li class="place-monture gagnee rang-' + Mo.rangDe(n).id + '"><span class="visuellement-cache">' +
          echapper(Mo.parN(n).nom) + "</span>" + Mo.seule(n) + '<span class="ombre" aria-hidden="true"></span></li>').join("") + "</ul>";
      }
      h += "</div>";
    }
    if (prof) { d.innerHTML = h; return d; }
    if (themes.length) {
      const parEpreuve = {};
      themes.forEach(k => { const t = nomTheme(k); (parEpreuve[t.epreuve] = parEpreuve[t.epreuve] || []).push(t.theme); });
      const epreuves = Object.keys(parEpreuve).sort((a, b) => (ORDRE_EPREUVES.indexOf(a) + 9) % 9 - (ORDRE_EPREUVES.indexOf(b) + 9) % 9);
      h += '<p class="aide">' + themes.length + (themes.length > 1 ? " thèmes réussis" : " thème réussi") + "</p>" +
        '<ul class="themes-reussis">' + epreuves.map(ep => "<li><b>" + echapper(ep) + "</b> : " + parEpreuve[ep].map(echapper).join(", ") + "</li>").join("") + "</ul>";
    } else h += '<p class="aide">Pas encore de thème réussi.</p>';
    d.innerHTML = h;
    return d;
  }

  window.MonturesVitrine = { court, profil, ami, src };
})();
