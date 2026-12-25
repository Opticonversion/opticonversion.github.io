// ---------------- Mes amis à côté, pendant qu'on révise ----------------
// Deux choses :
// 1. AmisVue : ce que la page « Mes amis » (amis.js) et le volet disent de la même façon (« A révisé il y a 20 min »,
//    les idées de séries, le bravo, l'envoi d'un message).
// 2. Le volet (QCM, Définitions, Atelier, Essentiel, mode histoire) : fermé tant que l'élève ne l'a pas demandé dans
//    « Mes amis ». Sur un grand écran, une colonne à droite (la page se resserre, rien n'est caché). Ailleurs, une pastille
//    qui ouvre une feuille. Pendant une question, la pastille n'est plus posée sur la page : elle est rangée sous elle.
//    Jamais en examen ou sujet blanc, ni pendant une série du prof, ni quand on fabrique une série.
// Accès à Firestore : compte.js (window.Amis). Une lecture à l'ouverture, puis au plus toutes les 5 minutes, volet ouvert et
// page visible seulement ; la liste est gardée d'une page à l'autre (sessionStorage « volet-amis-liste »).
// Choix gardé dans le coffre, « volet-amis » : { etat: "ouvert" | "replie" (la pastille), visages } ; absent = pas demandé.
(() => {
  "use strict";
  const JOUR_CACHE = "2000-01-01";      // le résumé d'un élève qui a coché « Ne pas montrer quand je révise » (compte.js)
  const creer = (balise, classe, texte) => {
    const el = document.createElement(balise);
    if (classe) el.className = classe;
    if (texte !== undefined) el.textContent = texte;
    return el;
  };
  const cleJour = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const midi = cle => new Date(cle + "T12:00:00").getTime();
  const heureMaj = r => !r || !r.maj ? 0 : typeof r.maj === "number" ? r.maj : typeof r.maj.toDate === "function" ? r.maj.toDate().getTime() : 0;
  const discret = r => !!r && r.jour === JOUR_CACHE;

  // « A révisé il y a 20 min », « ce matin », « hier », « il y a 3 jours »… ou "" si on ne sait pas, ou si l'ami ne veut pas
  // le montrer. « Révisé » et pas « connecté » : c'est l'heure du dernier résumé envoyé (au plus toutes les 5 minutes).
  // Le résumé part aussi quand on change de personnage : l'heure ne compte que si elle tombe le dernier jour de réponses.
  function quand(r, maintenant) {
    if (!r || !r.jour || discret(r)) return "";
    const ici = new Date(maintenant || Date.now()), maj = heureMaj(r), memeJour = maj && cleJour(new Date(maj)) === r.jour;
    const minutes = memeJour ? Math.floor((ici.getTime() - maj) / 60000) : Infinity;
    if (minutes < 10) return "A révisé il y a quelques minutes";
    if (minutes < 60) return "A révisé il y a " + Math.floor(minutes / 5) * 5 + " min";
    const jours = Math.round((midi(cleJour(ici)) - midi(r.jour)) / 864e5);
    if (jours <= 0) {
      if (!memeJour) return "A révisé aujourd'hui";
      const h = new Date(maj).getHours();
      return "A révisé " + (h < 5 ? "cette nuit" : h < 12 ? "ce matin" : h < 18 ? "cet après-midi" : "ce soir");
    }
    return "A révisé " + (jours === 1 ? "hier" : jours < 7 ? "il y a " + jours + " jours" : "il y a plus d'une semaine");
  }

  const lundi = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return cleJour(d); };
  const semaineDe = r => (r && r.semaine && r.semaine.lundi === lundi() ? r.semaine : { questions: 0, jours: 0 });
  // La série n'est sûre que si le résumé date d'aujourd'hui ou d'hier
  function serieSure(r) {
    const t = heureMaj(r);
    return t && !discret(r) && r.serie >= 2 && Math.round((midi(cleJour(new Date())) - midi(cleJour(new Date(t)))) / 864e5) <= 1 ? r.serie : 0;
  }
  // Un mot d'encouragement, seulement quand il y a vraiment de quoi (jamais une relance)
  function bravo(r) {
    const serie = serieSure(r), s = semaineDe(r);
    return serie >= 3 ? serie + " jours d'affilée sur Opticonversion, bravo !" : s.questions >= 10 ? s.questions + " questions cette semaine sur Opticonversion, bravo !" : "";
  }
  const nom = ami => (ami.resume && ami.resume.pseudo) || ami.pseudo || "Sans pseudo";
  function visage(avatar, portee) {
    const id = (window.AVATARS || []).some(a => a.id === avatar) ? avatar : "clin-doeil";
    // Avec la monture qu'il porte (montures.js), comme sur la page « Mes amis »
    try { if (portee && window.Montures && Montures.parN(portee)) { const m = Montures.srcFixe(id === "clin-doeil" ? null : id, id === "clin-doeil" ? "clin-doeil" : "bouche-fermee", portee); if (m) return m; } } catch (e) {}
    return window.cheminAvatar ? window.cheminAvatar(id) : "img/nounours-clin-doeil.svg";
  }

  // ---------- Les séries à envoyer : dix questions d'un thème, rangées dans le lien (rien n'est enregistré en ligne) ----------
  const TAILLE_SERIE = 10;
  const aLesQuestions = () => typeof QUESTIONS !== "undefined" && QUESTIONS.length > 0 && typeof Catalogue !== "undefined";
  const themesDe = r => (r && typeof r.themes === "string" && r.themes ? r.themes.split("|") : []);
  let catalogueThemes = null;
  function themesDuSite() {             // « U5/Worth » → { cle, epreuve, theme, n }
    if (!catalogueThemes) {
      catalogueThemes = new Map();
      if (aLesQuestions()) Catalogue.epreuves().forEach(e => Catalogue.ordinaires(e.code).forEach(q => {
        const cle = q.epreuve + "/" + q.theme, t = catalogueThemes.get(cle);
        if (t) t.n++; else catalogueThemes.set(cle, { cle, epreuve: q.epreuve, theme: q.theme, n: 1 });
      }));
    }
    return catalogueThemes;
  }
  // Mes thèmes réussis : une série du thème finie à 80 % ou plus (comme vitrinePourAutres, rythme.js)
  function mesThemes() {
    const records = Coffre.lireJson("records");
    return new Set([...themesDuSite().keys()].filter(k => Number(records[k]) >= 80));
  }
  // Trois thèmes au plus : [{ t, raison }]
  function idees(ami) {
    const site = [...themesDuSite().values()].filter(t => t.n >= 5), miens = mesThemes(), siens = new Set(themesDe(ami.resume));
    const travaille = e => { const p = ami.resume && ami.resume.reussite && ami.resume.reussite[e]; return p ? p[1] : 0; };
    const choix = [];
    const prendre = (raison, garde, max) => site.filter(t => garde(t.cle) && !choix.some(c => c.t === t))
      .sort((a, b) => travaille(b.epreuve) - travaille(a.epreuve)).slice(0, max).forEach(t => choix.push({ t, raison }));
    prendre("Tu l'as réussi, pas encore " + nom(ami), k => miens.has(k) && !siens.has(k), 1);
    prendre("Réussi par " + nom(ami) + ", pas encore par toi", k => !miens.has(k) && siens.has(k), 1);
    prendre("Nouveau pour vous deux", k => !miens.has(k) && !siens.has(k), 3 - choix.length);
    return choix;
  }
  // Le même lien que Series.lien (series.js, version 1), pour les pages qui ne chargent pas series.js
  function serieDuTheme(t) {
    const ids = Catalogue.ordinaires(t.epreuve, t.theme).map(q => ({ id: q.id, h: Math.random() })).sort((a, b) => a.h - b.h).slice(0, TAILLE_SERIE).map(x => x.id);
    return { titre: t.theme, ids, epreuve: t.epreuve };
  }
  const adresse = page => new URL(page, location.href).href;
  const lienSerie = s => adresse("qcm.html") + "#serie/1/" + s.epreuve + "." + s.ids.map(id => Number(id.split("-")[1])).join(".") +
    "/t:" + encodeURIComponent(s.titre).replace(/%20/g, "+");
  const texteSerie = s => "Une série pour toi : " + s.ids.length + " questions, « " + s.titre + " ». On compare nos scores ?";

  // Un message pour un ami : la feuille de partage du téléphone, sinon le message est copié. dire(texte) l'affiche.
  async function envoyerMessage(texte, url, dire) {
    if (navigator.share) {
      try { await navigator.share(url ? { text: texte, url } : { text: texte }); return true; }
      catch (e) { if (e.name === "AbortError") return false; }
    }
    const tout = texte + (url ? " " + url : "");
    try { await navigator.clipboard.writeText(tout); dire("Message copié. Colle-le dans votre conversation."); return true; }
    catch (e) { dire("Copie ce message : " + tout); return false; }
  }

  // ---------- La liste gardée d'une page à l'autre ----------
  const DELAI = 5 * 60000, DELAI_LISTE = 30 * 60000, CLE_LISTE = "volet-amis-liste";
  const lireListe = uid => { try { const g = JSON.parse(sessionStorage.getItem(CLE_LISTE) || "null"); return g && g.uid === uid ? g : null; } catch (e) { return null; } };
  // t : dernière lecture des résumés ; tl : dernière lecture de la liste elle-même (un ami ajouté ou retiré)
  function garder(amis, uid, tl) {
    const g = { uid, t: Date.now(), tl: tl || Date.now(), amis: amis.map(a => ({ id: a.id, uid: a.uid, pseudo: a.pseudo, avatar: a.avatar,
      resume: a.resume ? Object.assign({}, a.resume, { maj: heureMaj(a.resume) }) : null })) };
    try { sessionStorage.setItem(CLE_LISTE, JSON.stringify(g)); } catch (e) {}
    const visages = ranger(g.amis).slice(0, 3).map(a => [a.resume ? a.resume.avatar : a.avatar, (a.resume && a.resume.portee) || 0]);
    if (choix() && JSON.stringify(lireChoix().visages) !== JSON.stringify(visages)) Coffre.ecrireTexte(CLE, JSON.stringify({ etat: choix(), visages }));
    return g;
  }
  // Le choix, et les trois personnages de la pastille (aucun nom) : la dessiner ne coûte aucune lecture
  const CLE = "volet-amis";
  const lireChoix = () => Coffre.lireJson(CLE);
  const choix = () => lireChoix().etat || "";
  const choisir = v => Coffre.ecrireTexte(CLE, v ? JSON.stringify(Object.assign({ visages: [] }, lireChoix(), { etat: v })) : null);
  // Le dernier qui a révisé d'abord, sans chiffre ni rang ; puis par ordre alphabétique
  function ranger(amis) {
    const j = a => (a.resume && a.resume.jour && !discret(a.resume) ? a.resume.jour : ""), t = a => (j(a) ? heureMaj(a.resume) : 0);
    return amis.slice().sort((a, b) => (j(b) > j(a)) - (j(b) < j(a)) || t(b) - t(a) || nom(a).localeCompare(nom(b), "fr"));
  }

  window.AmisVue = { quand, bravo, serieSure, semaineDe, nom, visage, discret, themesDe, themesDuSite, mesThemes, idees, serieDuTheme, lienSerie, texteSerie,
    envoyerMessage, garder, gardee: lireListe, choix, choisir };

  // ================================================================ le volet
  const main = document.querySelector("main");
  if (!main || window.top !== window || !/^(qcm|definitions|traces|essentiel|histoire)(\.html)?$/.test(location.pathname.split("/").pop())) return;
  const racine = document.documentElement, large = matchMedia("(min-width: 1180px)");
  const $ = id => document.getElementById(id);
  let colonne = null, pastille = null, feuille = null, liste = null, enCours = false, echec = false, pose = "";

  const montre = id => { const e = $(id); return !!e && !e.hidden; };
  // Pas de volet du tout : examen et sujet blancs, série du prof, écrans où l'on fabrique ou range ses séries
  function interdit() {
    if (racine.dataset.integre) return true;
    if (/^#(U\d+\/(examen|sujet)|devoir|creer|modifier|mes-series)/.test(location.hash)) return true;
    try { if (onglet === "examen" || (serieSpeciale && serieSpeciale.ami && (serieSpeciale.ami.devoir || serieSpeciale.ami.classe))) return true; } catch (e) {}   // variables de qcm.html
    return false;
  }
  // Une question, un tracé ou une carte à l'écran : la pastille se range sous la page au lieu d'être posée dessus
  const enTravail = () => document.body.classList.contains("en-niveau") || montre("ecran-revision") || montre("ecran-exercice") || montre("ecran-fin") ||
    (main.classList.contains("qcm") && !main.classList.contains("page-epreuve") && !montre("ecran-epreuves"));

  // ---------- Une ligne par ami ----------
  // Ce que l'élève a sous les yeux, à envoyer tel quel : le thème du QCM, le tracé ouvert, les définitions de la matière
  function sousLesYeux() {
    const page = location.pathname.split("/").pop(), h = decodeURIComponent(location.hash.slice(1));
    try {
      if (/^qcm/.test(page) && epreuveChoisie) { const t = themesDuSite().get(epreuveChoisie + "/" + themeChoisi); if (t && t.n >= 5) return { t, raison: "Le thème où tu es" }; }
    } catch (e) {}
    if (/^traces/.test(page) && typeof TRACES !== "undefined") {
      const n = TRACES.find(x => x.id === h);
      if (n && document.body.classList.contains("en-niveau")) return { nom: n.titre, raison: "Le tracé ouvert", texte: "Essaie ce tracé de l'Atelier : « " + n.titre + " ».", url: adresse("traces.html") + "#" + n.id };
    }
    if (/^definitions/.test(page)) {
      const e = typeof EPREUVES !== "undefined" && EPREUVES.find(x => x.code === h.split("/")[0]);
      if (e) return { nom: "Définitions, " + (e.court || e.nom), raison: "La matière où tu es", texte: "On révise les définitions de " + (e.court || e.nom) + " ?", url: adresse("definitions.html") + "#" + e.code };
    }
    return null;
  }
  function ligne(ami) {
    const r = ami.resume, n = nom(ami), li = creer("li", "va-ami");
    const img = creer("img", "va-visage");
    img.src = visage(r ? r.avatar : ami.avatar, r && r.portee); img.alt = ""; img.width = 48; img.height = 48;
    const qui = creer("div", "va-qui");
    qui.append(creer("b", "", n), creer("span", "va-quand", quand(r)));
    qui.lastChild.dataset.ami = ami.id;
    const boutons = creer("div", "va-boutons"), dit = creer("p", "va-dit");
    dit.setAttribute("role", "status");
    const dire = t => { dit.textContent = t; };
    const serie = creer("button", "va-bouton", "Une série");
    serie.type = "button";
    serie.setAttribute("aria-label", "Envoyer une série à " + n);
    serie.setAttribute("aria-expanded", "false");
    const zone = creer("div", "va-choix");
    zone.hidden = true;
    serie.onclick = () => {
      zone.hidden = !zone.hidden;
      serie.setAttribute("aria-expanded", String(!zone.hidden));
      dire("");
      if (!zone.hidden) remplirChoix(zone, ami, dire);
    };
    boutons.appendChild(serie);
    const mot = r && bravo(r);
    if (mot) {
      const b = creer("button", "va-bouton", "Bravo");
      b.type = "button";
      b.setAttribute("aria-label", "Dire bravo à " + n);
      b.onclick = () => envoyerMessage(mot, "", dire);
      boutons.appendChild(b);
    }
    li.append(img, qui, boutons, zone, dit);
    return li;
  }
  function remplirChoix(zone, ami, dire) {
    zone.replaceChildren();
    const ici = sousLesYeux(), autres = idees(ami).filter(c => !(ici && ici.t === c.t)).slice(0, ici ? 2 : 3);
    [ici, ...autres].filter(Boolean).forEach(c => {
      const b = creer("button", "va-idee");
      b.type = "button";
      if (c.t) b.dataset.epreuve = c.t.epreuve;
      b.append(creer("b", "", c.t ? c.t.theme : c.nom), creer("small", "", c.raison));
      let s = null;                      // touché deux fois (partage annulé puis repris) : la même série, pas une autre
      b.onclick = async () => {
        if (c.t && !s) s = serieDuTheme(c.t);
        const url = s ? lienSerie(s) : c.url;
        if (!(await envoyerMessage(s ? texteSerie(s) : c.texte, url, dire))) return;
        if (s) window.compter?.("serie-creee", "Série envoyée à un ami");
      };
      zone.appendChild(b);
    });
    const plus = creer("a", "va-plus", aLesQuestions() ? "Un autre thème" : "Une série de QCM");
    plus.href = "amis.html#serie=" + ami.uid;
    zone.appendChild(plus);
  }

  // ---------- Le contenu, le même dans la colonne et dans la feuille ----------
  function contenu(fermer) {
    const boite = creer("div", "va-dedans"), tete = creer("div", "va-tete"), titre = creer("h2", "", "Mes amis");
    titre.id = "va-titre";
    const x = creer("button", "va-fermer");
    x.type = "button";
    x.setAttribute("aria-label", "Fermer mes amis");
    x.onclick = fermer;
    tete.append(titre, x);
    const corps = creer("ul", "va-liste"), etat = creer("p", "va-etat");
    const pied = creer("div", "va-pied"), page = creer("a", "", "Ma page d'amis"), non = creer("button", "", "Ne plus l'afficher");
    page.href = "amis.html";
    non.type = "button";
    non.onclick = () => { choisir(""); if (feuille && feuille.open) feuille.close(); placer(); };
    pied.append(page, non);
    boite.append(tete, corps, etat, pied);
    return boite;
  }
  function remplir(boite) {
    if (!boite) return;
    const ul = boite.querySelector(".va-liste"), etat = boite.querySelector(".va-etat"), amis = liste ? ranger(liste.amis) : [];
    const signature = amis.map(a => a.id + nom(a) + (a.resume ? a.resume.avatar + a.resume.portee + bravo(a.resume) : "")).join("|") + !!window.AVATARS + manque();      // les personnages arrivent avec compte.js
    if (ul.dataset.signature === signature) amis.forEach(a => { const q = ul.querySelector('[data-ami="' + a.id + '"]'); if (q) q.textContent = quand(a.resume); });
    else if (!ul.querySelector('[aria-expanded="true"]')) { ul.dataset.signature = signature; ul.replaceChildren(...amis.map(ligne)); }   // un choix ouvert : on ne bouge rien
    etat.textContent = amis.length ? "" : echec ? "Tes amis ne répondent pas pour l'instant. Vérifie ta connexion." : liste ? "Personne pour l'instant. Invite quelqu'un depuis ta page d'amis." : "Chargement…";
    etat.hidden = !etat.textContent;
  }
  function remplirPastille() {
    if (!pastille) return;
    const src = (lireChoix().visages || []).slice(0, 3).map(v => visage(v[0], v[1]));
    const cle = src.join("|") || "vide";
    if (pastille.dataset.visages === cle) return;
    pastille.dataset.visages = cle;
    pastille.replaceChildren(...src.map(s => { const i = creer("img"); i.src = s; i.alt = ""; i.width = 34; i.height = 34; return i; }), ...(src.length ? [] : [creer("span", "", "Amis")]));
  }

  // Un ami porte une monture dont le dessin n'est pas encore là (montures-2.js) : il arrive, puis on redessine
  const manque = () => !!window.Montures && Montures.manque((liste ? liste.amis.map(a => a.resume && a.resume.portee) : []).concat((lireChoix().visages || []).map(v => v[1])));

  // ---------- Les lectures ----------
  const ouvert = () => (colonne && colonne.isConnected) || (feuille && feuille.open);
  async function lire() {
    if (enCours || !ouvert() || document.hidden || !window.Amis || !window.compteUid) return;
    const uid = window.compteUid;
    if (liste && Date.now() - liste.t < DELAI) return;
    enCours = true;
    try {
      const neuve = !liste || Date.now() - liste.tl > DELAI_LISTE;
      const amis = neuve ? (await Amis.liste()).amis : await Amis.resumes(liste.amis);
      if (uid !== window.compteUid) return;
      liste = garder(amis, uid, neuve ? 0 : liste.tl);
      echec = false;
    } catch (e) { console.error(e); echec = true; }
    finally { enCours = false; }
    afficher();
  }
  function afficher() {
    if (colonne) remplir(colonne.firstChild);
    if (feuille && feuille.open) remplir(feuille.firstChild);
    remplirPastille();
    if (manque()) Montures.charger().then(la => { if (la) afficher(); });
  }

  // ---------- La feuille du téléphone ----------
  function ouvrirFeuille() {
    if (!feuille) {
      feuille = creer("dialog", "volet-feuille");
      feuille.setAttribute("aria-labelledby", "va-titre");
      feuille.appendChild(contenu(() => feuille.close()));
      feuille.addEventListener("click", e => { if (e.target === feuille) feuille.close(); });
      feuille.addEventListener("close", () => { feuille.style.translate = ""; if (pastille && pastille.isConnected) pastille.focus({ preventScroll: true }); });
      // Se referme d'un geste : le haut de la feuille tiré vers le bas
      const tete = feuille.querySelector(".va-tete");
      let depart = null;
      tete.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; depart = e.clientY; tete.setPointerCapture(e.pointerId); });
      tete.addEventListener("pointermove", e => { if (depart !== null) feuille.style.translate = "0 " + Math.max(0, e.clientY - depart) + "px"; });
      const lacher = e => { if (depart === null) return; const d = e.clientY - depart; depart = null; if (d > 70) feuille.close(); else feuille.style.translate = ""; };
      tete.addEventListener("pointerup", lacher);
      tete.addEventListener("pointercancel", lacher);
      document.body.appendChild(feuille);
    }
    feuille.showModal();
    afficher();
    lire();
  }

  // ---------- Où le volet se met ----------
  function placer() {
    const uid = window.compteUid === undefined ? Coffre.lireTexte("compte-uid") : window.compteUid;      // avant la réponse de la connexion : la liste gardée
    if (!liste || liste.uid !== uid) liste = uid ? lireListe(uid) : null;
    if (window.compteUid === null) try { sessionStorage.removeItem(CLE_LISTE); } catch (e) {}     // déconnecté : rien ne reste
    const c = choix(), voulu = c && uid && (liste || window.compteUid) && !interdit();
    const mode = !voulu ? "" : large.matches && c === "ouvert" ? "colonne" : enTravail() ? "rangee" : "posee";
    if (mode !== pose) {
      pose = mode;
      racine.classList.toggle("volet-ouvert", mode === "colonne");
      if (mode === "colonne") {
        if (!colonne) {
          colonne = creer("aside", "volet-amis");
          colonne.setAttribute("aria-labelledby", "va-titre");
          colonne.appendChild(contenu(() => { choisir("replie"); placer(); if (pastille) pastille.focus({ preventScroll: true }); }));
        }
        if (feuille && feuille.open) feuille.close();
        main.after(colonne);
      } else if (colonne) colonne.remove();
      if (mode === "posee" || mode === "rangee") {
        if (!pastille) {
          pastille = creer("button", "volet-pastille");
          pastille.type = "button";
          pastille.setAttribute("aria-label", "Ouvrir mes amis");
          pastille.onclick = () => {
            if (!large.matches) return ouvrirFeuille();
            choisir("ouvert"); placer(); colonne.querySelector(".va-fermer").focus({ preventScroll: true });
          };
        }
        if (!pastille.isConnected) main.after(pastille);
        pastille.classList.toggle("posee", mode === "posee");
      } else if (pastille) pastille.remove();
      if (!mode && feuille && feuille.open) feuille.close();
      afficher();
    }
    if (mode === "posee") {              // au-dessus de ce qui est collé en bas (la carte du mode histoire)
      const carte = document.querySelector(".barre-case");
      const haut = carte && getComputedStyle(carte).position === "fixed" ? carte.getBoundingClientRect().top : 0;
      pastille.style.bottom = haut > 0 && haut < innerHeight ? innerHeight - haut + 10 + "px" : "";
    }
    if (mode === "colonne") {
      const t = document.querySelector(".entete");
      if (t) colonne.style.setProperty("--haut-volet", t.offsetHeight + "px");
    }
    lire();
  }
  let prevu = false;
  const bientot = () => { if (!prevu) { prevu = true; setTimeout(() => { prevu = false; placer(); }, 0); } };
  new MutationObserver(bientot).observe(main, { attributes: true, subtree: true, attributeFilter: ["class", "hidden"] });
  new MutationObserver(bientot).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  ["hashchange", "resize", "compte-change"].forEach(e => window.addEventListener(e, bientot));
  window.addEventListener("compte-change", afficher);        // compte.js est là : les personnages peuvent se dessiner
  large.addEventListener("change", bientot);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { afficher(); lire(); } });
  setInterval(() => { if (!document.hidden && ouvert()) { afficher(); lire(); } }, 60000);
  placer();
})();
