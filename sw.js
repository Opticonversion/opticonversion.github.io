// =====================================================================
// Service worker : le site marche aussi sans internet (appli installée)
// ---------------------------------------------------------------------
// - Les pages : on demande toujours d'abord au réseau (le site en ligne est la vérité) ;
//   sans réseau, ou s'il ne répond pas en 1 s, on sert la copie gardée.
// - Les .js et .css portent leur empreinte (?v=…) : une adresse = un contenu. On garde
//   chaque version telle quelle ; une nouvelle publication appelle de nouvelles adresses.
// - Images, polices, sons : la copie gardée d'abord, le réseau sinon.
// - Rien d'un autre site n'est touché : Firebase (comptes, progression en ligne) et
//   GoatCounter passent directement par le réseau, jamais par ce cache.
// La liste ci-dessous et la VERSION sont écrites par .claude/scripts/versionner.py :
// une nouvelle VERSION = un nouveau cache, l'ancien est effacé dès que le nouveau est prêt.
// =====================================================================

// <versionner> (partie écrite par versionner.py, ne pas modifier à la main)
const VERSION = "3888ffb831";
const FICHIERS = [
  "accueil.css?v=2de53ba5",
  "accueil.js?v=542acf28",
  "amis.html",
  "amis.js?v=3023732f",
  "appli.js?v=d368e728",
  "atelier-calculatrice.js?v=e8bc793f",
  "banc.js?v=19fe7ae5",
  "calculateurs-2.js?v=7d95813a",
  "calculateurs.html",
  "calculateurs.js?v=bf2e2c5b",
  "calculette.js?v=481476d2",
  "catalogue.js?v=9842205d",
  "classe.html",
  "classe.js?v=34aa2bb2",
  "coffre.js?v=c58c15b0",
  "compagnon-vivant.js?v=453d08be",
  "compagnons-anime.js?v=3faac8ae",
  "compte.html",
  "compte.js?v=6391cf01",
  "compter.js?v=234d3f31",
  "conditions-de-vente.html",
  "confidentialite.html",
  "creer-trace.js?v=fbb47353",
  "decors.js?v=f103e14a",
  "definitions-U3.js?v=1072ce69",
  "definitions-U41.js?v=a1628476",
  "definitions-U42.js?v=74d00fc1",
  "definitions-U43.js?v=6ced2733",
  "definitions-U5.js?v=506e8c7d",
  "definitions-mots.js?v=37705742",
  "definitions-schemas-U3.js?v=6ab5981b",
  "definitions-schemas-U41.js?v=90c1c2d0",
  "definitions-schemas-U42.js?v=b9878f9b",
  "definitions-schemas-U43.js?v=67b0d578",
  "definitions-schemas-U5.js?v=11597961",
  "definitions-schemas.js?v=4941e989",
  "definitions.html",
  "definitions.js?v=0dad9de2",
  "demarrage.js?v=86edfe7c",
  "dessin-vivant.js?v=2730b3fa",
  "dessins-chapitres.js?v=50facbd3",
  "dessins-themes.js?v=bbf19907",
  "diosl-anime.js?v=dffd9af8",
  "entrainement-U3.js?v=ea65b0c6",
  "entrainement-U41.js?v=259af13d",
  "entrainement-U42.js?v=b5ce9a6c",
  "entrainement-U43.js?v=cd449690",
  "entrainement-U5.js?v=65688fc1",
  "epreuves.js?v=0ffb53e9",
  "essentiel.html",
  "essentiel.js?v=d2afa96a",
  "etui-scene.css?v=68e0ff2d",
  "etui-scene.js?v=d675cf43",
  "etuis.js?v=0f299b88",
  "examen-de-vue.css?v=9b0474af",
  "examen-de-vue.html",
  "examen.js?v=67905654",
  "fiche-lentilles.html",
  "fiche-prentice.html",
  "fiche-reglementation.html",
  "fiches.css?v=ef44f588",
  "fond.js?v=7ea13a7d",
  "gestion.html",
  "gestion.js?v=bc28ec8d",
  "histoire.css?v=d60cfe1d",
  "histoire.html",
  "histoire.js?v=4e34643c",
  "icones-matieres.js?v=22574918",
  "img/avatar-alpaga-bouche-ouverte.svg",
  "img/avatar-alpaga-choque.svg",
  "img/avatar-alpaga-clin-doeil.svg",
  "img/avatar-alpaga-pensif.svg",
  "img/avatar-alpaga.svg",
  "img/avatar-chat-bouche-ouverte.svg",
  "img/avatar-chat-choque.svg",
  "img/avatar-chat-clin-doeil.svg",
  "img/avatar-chat-pensif.svg",
  "img/avatar-chat.svg",
  "img/avatar-chien-bouche-ouverte.svg",
  "img/avatar-chien-choque.svg",
  "img/avatar-chien-clin-doeil.svg",
  "img/avatar-chien-pensif.svg",
  "img/avatar-chien.svg",
  "img/avatar-cochon-bouche-ouverte.svg",
  "img/avatar-cochon-choque.svg",
  "img/avatar-cochon-clin-doeil.svg",
  "img/avatar-cochon-pensif.svg",
  "img/avatar-cochon.svg",
  "img/avatar-dragon-bouche-ouverte.svg",
  "img/avatar-dragon-choque.svg",
  "img/avatar-dragon-clin-doeil.svg",
  "img/avatar-dragon-pensif.svg",
  "img/avatar-dragon.svg",
  "img/avatar-ecureuil-bouche-ouverte.svg",
  "img/avatar-ecureuil-choque.svg",
  "img/avatar-ecureuil-clin-doeil.svg",
  "img/avatar-ecureuil-pensif.svg",
  "img/avatar-ecureuil.svg",
  "img/avatar-elephant-bouche-ouverte.svg",
  "img/avatar-elephant-choque.svg",
  "img/avatar-elephant-clin-doeil.svg",
  "img/avatar-elephant-pensif.svg",
  "img/avatar-elephant.svg",
  "img/avatar-girafe-bouche-ouverte.svg",
  "img/avatar-girafe-choque.svg",
  "img/avatar-girafe-clin-doeil.svg",
  "img/avatar-girafe-pensif.svg",
  "img/avatar-girafe.svg",
  "img/avatar-grenouille-bouche-ouverte.svg",
  "img/avatar-grenouille-choque.svg",
  "img/avatar-grenouille-clin-doeil.svg",
  "img/avatar-grenouille-pensif.svg",
  "img/avatar-grenouille.svg",
  "img/avatar-herisson-bouche-ouverte.svg",
  "img/avatar-herisson-choque.svg",
  "img/avatar-herisson-clin-doeil.svg",
  "img/avatar-herisson-pensif.svg",
  "img/avatar-herisson.svg",
  "img/avatar-hibou-bouche-ouverte.svg",
  "img/avatar-hibou-choque.svg",
  "img/avatar-hibou-clin-doeil.svg",
  "img/avatar-hibou-pensif.svg",
  "img/avatar-hibou.svg",
  "img/avatar-koala-bouche-ouverte.svg",
  "img/avatar-koala-choque.svg",
  "img/avatar-koala-clin-doeil.svg",
  "img/avatar-koala-pensif.svg",
  "img/avatar-koala.svg",
  "img/avatar-lapin-bouche-ouverte.svg",
  "img/avatar-lapin-choque.svg",
  "img/avatar-lapin-clin-doeil.svg",
  "img/avatar-lapin-pensif.svg",
  "img/avatar-lapin.svg",
  "img/avatar-lion-bouche-ouverte.svg",
  "img/avatar-lion-choque.svg",
  "img/avatar-lion-clin-doeil.svg",
  "img/avatar-lion-pensif.svg",
  "img/avatar-lion.svg",
  "img/avatar-loup-bouche-ouverte.svg",
  "img/avatar-loup-choque.svg",
  "img/avatar-loup-clin-doeil.svg",
  "img/avatar-loup-pensif.svg",
  "img/avatar-loup.svg",
  "img/avatar-loutre-bouche-ouverte.svg",
  "img/avatar-loutre-choque.svg",
  "img/avatar-loutre-clin-doeil.svg",
  "img/avatar-loutre-pensif.svg",
  "img/avatar-loutre.svg",
  "img/avatar-mouton-bouche-ouverte.svg",
  "img/avatar-mouton-choque.svg",
  "img/avatar-mouton-clin-doeil.svg",
  "img/avatar-mouton-pensif.svg",
  "img/avatar-mouton.svg",
  "img/avatar-panda-bouche-ouverte.svg",
  "img/avatar-panda-choque.svg",
  "img/avatar-panda-clin-doeil.svg",
  "img/avatar-panda-pensif.svg",
  "img/avatar-panda.svg",
  "img/avatar-paresseux-bouche-ouverte.svg",
  "img/avatar-paresseux-choque.svg",
  "img/avatar-paresseux-clin-doeil.svg",
  "img/avatar-paresseux-pensif.svg",
  "img/avatar-paresseux.svg",
  "img/avatar-pingouin-bouche-ouverte.svg",
  "img/avatar-pingouin-choque.svg",
  "img/avatar-pingouin-clin-doeil.svg",
  "img/avatar-pingouin-pensif.svg",
  "img/avatar-pingouin.svg",
  "img/avatar-poussin-bouche-ouverte.svg",
  "img/avatar-poussin-choque.svg",
  "img/avatar-poussin-clin-doeil.svg",
  "img/avatar-poussin-pensif.svg",
  "img/avatar-poussin.svg",
  "img/avatar-raton-bouche-ouverte.svg",
  "img/avatar-raton-choque.svg",
  "img/avatar-raton-clin-doeil.svg",
  "img/avatar-raton-pensif.svg",
  "img/avatar-raton.svg",
  "img/avatar-renarde-bouche-ouverte.svg",
  "img/avatar-renarde-choque.svg",
  "img/avatar-renarde-clin-doeil.svg",
  "img/avatar-renarde-pensif.svg",
  "img/avatar-renarde.svg",
  "img/avatar-singe-bouche-ouverte.svg",
  "img/avatar-singe-choque.svg",
  "img/avatar-singe-clin-doeil.svg",
  "img/avatar-singe-pensif.svg",
  "img/avatar-singe.svg",
  "img/avatar-souris-bouche-ouverte.svg",
  "img/avatar-souris-choque.svg",
  "img/avatar-souris-clin-doeil.svg",
  "img/avatar-souris-pensif.svg",
  "img/avatar-souris.svg",
  "img/avatar-tigre-bouche-ouverte.svg",
  "img/avatar-tigre-choque.svg",
  "img/avatar-tigre-clin-doeil.svg",
  "img/avatar-tigre-pensif.svg",
  "img/avatar-tigre.svg",
  "img/avatar-vache-bouche-ouverte.svg",
  "img/avatar-vache-choque.svg",
  "img/avatar-vache-clin-doeil.svg",
  "img/avatar-vache-pensif.svg",
  "img/avatar-vache.svg",
  "img/debout-chat.svg",
  "img/debout-diosl-ravi.svg",
  "img/debout-diosl.svg",
  "img/debout-panda.svg",
  "img/debout-renarde.svg",
  "img/ecaille.png",
  "img/icone-192.png",
  "img/icone-512.png",
  "img/icone-apple-180.png",
  "img/icone-maskable-512.png",
  "img/icone-onglet-32.png",
  "img/icone-onglet.svg",
  "img/nounours-bouche-fermee.svg",
  "img/nounours-bouche-ouverte.svg",
  "img/nounours-choque.svg",
  "img/nounours-clin-doeil.svg",
  "img/nounours-pensif.svg",
  "img/partage.png",
  "img/pieges-vision-couverture.png",
  "img/salle-cadran.svg",
  "img/salle-diplome-licence.svg",
  "img/salle-diplome.svg",
  "img/salle-plante.svg",
  "img/schemas/U3/bail-3-6-9.svg",
  "img/schemas/U3/cascade-sig.svg",
  "img/schemas/U3/marche-idc-evasion.svg",
  "img/schemas/U3/prix-monture-60-180.svg",
  "img/schemas/U3/seuil-rentabilite-300k.svg",
  "img/schemas/U41/arbre-progressifs-antireflet.svg",
  "img/schemas/U41/courbe-faux-asymptote-0.svg",
  "img/schemas/U41/courbe-faux-croissante.svg",
  "img/schemas/U41/courbe-faux-depart-50.svg",
  "img/schemas/U41/courbe-juste.svg",
  "img/schemas/U41/division-harmonique-d-moins-6.svg",
  "img/schemas/U41/fonction-refroidissement-asymptote.svg",
  "img/schemas/U41/loi-normale-diametre-14.svg",
  "img/schemas/U41/nuage-changement-variable-ln.svg",
  "img/schemas/U41/suite-seuil-250-limite-300.svg",
  "img/schemas/U41/test-bilateral-region-rejet.svg",
  "img/schemas/U42/antireflet-couche-130-520nm.svg",
  "img/schemas/U42/brewster-lac-133.svg",
  "img/schemas/U42/capteur-18x24-cercle14.svg",
  "img/schemas/U42/cas-jumelles-champ.svg",
  "img/schemas/U42/champs-plan-entre-pupille-diaphragme.svg",
  "img/schemas/U42/champs-pleine-lumiere-6-4.svg",
  "img/schemas/U42/conjugaison-f50-objet75.svg",
  "img/schemas/U42/doublet-40-40-e30.svg",
  "img/schemas/U42/galilee-afocale-90-30.svg",
  "img/schemas/U42/kepler-afocale-120-20.svg",
  "img/schemas/U42/malus-deux-polariseurs-60.svg",
  "img/schemas/U42/reseau-500-traits-600nm.svg",
  "img/schemas/U42/sujet-macro-champ.svg",
  "img/schemas/U42/sujet-macro-montage.svg",
  "img/schemas/U42/trace-div-faux-centre-devie.svg",
  "img/schemas/U42/trace-div-faux-converge.svg",
  "img/schemas/U42/trace-div-faux-image-reelle.svg",
  "img/schemas/U42/trace-div-juste.svg",
  "img/schemas/U42/trace-faux-centre-devie.svg",
  "img/schemas/U42/trace-faux-divergent.svg",
  "img/schemas/U42/trace-faux-image-au-foyer.svg",
  "img/schemas/U42/trace-juste.svg",
  "img/schemas/U43/cas-microscope-diaphragmes-correction.svg",
  "img/schemas/U43/cas-microscope-diaphragmes.svg",
  "img/schemas/U43/champs-lucarne-trois-diaphragmes.svg",
  "img/schemas/U43/champs-pleine-lumiere-interactif.svg",
  "img/schemas/U43/champs-point-y-faisceau.svg",
  "img/schemas/U43/champs-pupille-plus-petit-angle.svg",
  "img/schemas/U43/champs-trois-diaphragmes.svg",
  "img/schemas/U43/champs-vue-de-gauche-contour.svg",
  "img/schemas/U43/lentille-image-lue-120mm-correction.svg",
  "img/schemas/U43/lentille-image-lue-120mm.svg",
  "img/schemas/U43/liaison-tube-clavette.svg",
  "img/schemas/U43/liaisons-mouvements-axe-x.svg",
  "img/schemas/U43/lunette-galilee-faisceau.svg",
  "img/schemas/U43/lunette-trace-faux-foyers-separes.svg",
  "img/schemas/U43/lunette-trace-faux-image-sur-axe.svg",
  "img/schemas/U43/lunette-trace-faux-parallele-axe.svg",
  "img/schemas/U43/lunette-trace-juste.svg",
  "img/schemas/U43/mecanisme-molette-tube.svg",
  "img/schemas/U43/microscope-chaine-emmetrope.svg",
  "img/schemas/U43/miroir-concave-objet-en-c-correction.svg",
  "img/schemas/U43/miroir-concave-objet-en-c.svg",
  "img/schemas/U43/monoculaire-8x40-coupe.svg",
  "img/schemas/U43/oculaire-reglage-myope-2-5-mm.svg",
  "img/schemas/U43/skiascopie-sens-du-reflet-50cm.svg",
  "img/schemas/U5/accommodation-myope-2.svg",
  "img/schemas/U5/aniseiconie-7-pourcent.svg",
  "img/schemas/U5/cadran-parent-3-9.svg",
  "img/schemas/U5/ccr-0-25-axe-90.svg",
  "img/schemas/U5/cover-choix-faux-og.svg",
  "img/schemas/U5/cover-choix-faux-sens.svg",
  "img/schemas/U5/cover-choix-faux-vertical.svg",
  "img/schemas/U5/cover-choix-juste.svg",
  "img/schemas/U5/cover-test-exophorie.svg",
  "img/schemas/U5/fluo-lrpg-plate.svg",
  "img/schemas/U5/fluo-lrpg-trois-images.svg",
  "img/schemas/U5/prentice-od1-og4.svg",
  "img/schemas/U5/prisme-choix-faux-base.svg",
  "img/schemas/U5/prisme-choix-faux-dessus.svg",
  "img/schemas/U5/prisme-choix-faux-mm.svg",
  "img/schemas/U5/prisme-choix-juste.svg",
  "img/schemas/U5/rouge-vert-ram.svg",
  "img/schemas/U5/worth-diplopie-homonyme.svg",
  "img/schemas/U5/worth-neutralisation-og.svg",
  "img/tete-diosl-bouche-fermee.svg",
  "img/tete-diosl-bouche-ouverte.svg",
  "img/tete-diosl-clin-doeil.svg",
  "img/tete-diosl-pensif.svg",
  "index.html",
  "lampe-a-fente.css?v=6ec6d713",
  "lampe-a-fente.html",
  "lampe-a-fente.js?v=6de7f937",
  "lettre.js?v=0e47ca55",
  "licence-accueil.css?v=7e192164",
  "licence-accueil.js?v=5721e891",
  "licence-onglets.css?v=6212bc1f",
  "licence-photos.js?v=47a72dfd",
  "licence-qcm.css?v=0bd9ef4f",
  "licence-qcm.html",
  "licence-qcm.js?v=3d973cbd",
  "licence-questions.js?v=18f51cc8",
  "licence-suivi.js?v=8ebaba2c",
  "licence-themes.html",
  "licence-vignettes.js?v=239ce6e5",
  "licence.css?v=fd2fa035",
  "licence.html",
  "licence.js?v=434e6e17",
  "liens.js?v=e075f852",
  "linouche-anime.js?v=fdc25189",
  "manifest.webmanifest",
  "mecanique.js?v=8254878a",
  "mentions-legales.html",
  "montures-2.css?v=996dc84a",
  "montures-2.js?v=d118fe7e",
  "montures-anime.js?v=3bedd3ff",
  "montures-vitrine.js?v=d91dda7e",
  "montures.js?v=88be0f37",
  "notions.html",
  "optique.js?v=968042ca",
  "pages.css?v=2f207474",
  "pdf-u3.html",
  "pdf-u41.html",
  "pdf-u42.html",
  "pdf-u43.html",
  "pdf-u5.html",
  "pieges-vision.html",
  "polices/atkinson-hyperlegible-next.woff2",
  "polices/bodoni-moda-italique.woff2",
  "polices/bodoni-moda.woff2",
  "polices/nunito.woff2",
  "polices/public-sans.woff2",
  "pour-les-profs.html",
  "prof-aide.js?v=9fb616d0",
  "prof.css?v=0e307ddb",
  "prof.html",
  "prof.js?v=47c25ac5",
  "qcm.css?v=35ac9523",
  "qcm.html",
  "qr.js?v=bc3e300c",
  "questions-U3.js?v=2901b49f",
  "questions-U41.js?v=fb4a450b",
  "questions-U42.js?v=d98e38a1",
  "questions-U43.js?v=dbbf0886",
  "questions-U5.js?v=06d6ba94",
  "recherche.js?v=9f0991c1",
  "refracteur.js?v=bfaf4890",
  "rythme.js?v=88c6af05",
  "schemas-objets.js?v=4fdd89bd",
  "schemas-questions-LIC.js?v=451607ff",
  "schemas-questions-U3.js?v=6f3cc630",
  "schemas-questions-U41.js?v=f4fab842",
  "schemas-questions-U42.js?v=dbd59803",
  "schemas-questions-U43.js?v=2695579e",
  "schemas-questions-U5.js?v=e8f4d35d",
  "schemas-questions.js?v=2d948073",
  "series.js?v=73a494cb",
  "simulateurs.css?v=2ff400a5",
  "skiascopie-calculs.js?v=4317e21c",
  "skiascopie.css?v=8c5cd4cc",
  "skiascopie.html",
  "skiascopie.js?v=eebd7e6c",
  "sons.js?v=7a0d711f",
  "sons/appui.mp3",
  "sons/carte.mp3",
  "sons/etoile.mp3",
  "sons/etui-danse-mythique.mp3",
  "sons/etui-danse-or.mp3",
  "sons/etui-devient-mythique.mp3",
  "sons/etui-devient-or.mp3",
  "sons/etui-eclat.mp3",
  "sons/etui-epique.mp3",
  "sons/etui-monte.mp3",
  "sons/etui-mythique.mp3",
  "sons/etui-or.mp3",
  "sons/etui-ouvre.mp3",
  "sons/etui-rare.mp3",
  "sons/etui-secoue.mp3",
  "sons/etui-simple.mp3",
  "sons/etui-tour-long.mp3",
  "sons/etui-tour.mp3",
  "sons/faux.mp3",
  "sons/fin-0.mp3",
  "sons/fin-100.mp3",
  "sons/fin-40.mp3",
  "sons/fin-60.mp3",
  "sons/fin-80.mp3",
  "sons/juste.mp3",
  "sons/monture-epreuves.mp3",
  "sons/monture-etoiles.mp3",
  "sons/monture-miroir.mp3",
  "sons/monture-normale.mp3",
  "sons/monture-or.mp3",
  "sons/monture-perles.mp3",
  "sons/monture-prisme.mp3",
  "sons/monture-yay.mp3",
  "sons/pas.mp3",
  "sons/poids.mp3",
  "sons/porte.mp3",
  "sons/pose.mp3",
  "sons/saut.mp3",
  "sons/tic.mp3",
  "sons/toucher-hmpf.mp3",
  "sons/toucher-pop.mp3",
  "sons/toucher-voix.mp3",
  "sons/trait.mp3",
  "specificites-U3.js?v=df9dbcdc",
  "specificites-U41.js?v=bd5cd703",
  "specificites-U42.js?v=33080df6",
  "specificites-U43.js?v=d64dab99",
  "specificites-U5.js?v=67020765",
  "style.css?v=ebd03c2d",
  "sujets-U3.js?v=64f36718",
  "sujets-U41.js?v=8ca3a67f",
  "sujets-U42.js?v=22ba3a1f",
  "sujets-U43.js?v=dfefbcf9",
  "sujets-U5.js?v=f53f9de4",
  "traces-U42.js?v=6b6df119",
  "traces-U43.js?v=5a77250b",
  "traces-U5.js?v=6c873d8a",
  "traces-controle.js?v=1abad619",
  "traces-reel.js?v=9b0604cc",
  "traces.html",
  "traces.js?v=45b8587e",
  "videos.js?v=3f2ec5a5",
  "vivant.js?v=f72c6e25",
  "volet-amis.js?v=af683100"
];
// </versionner>

const CACHE = "opticonversion-" + VERSION;
const DELAI_PAGE = 1000;

// Remplit le nouveau cache. Un .js ou .css dont l'adresse (?v=empreinte) n'a pas changé est repris de l'ancien cache,
// sans rien télécharger, après avoir vérifié que son contenu a bien cette empreinte. Les autres fichiers sont
// redemandés au serveur, qui répond « pas changé » quand c'est le cas (no-cache). Quatre à la fois seulement : avant le
// 24 déc. 2026, chaque mise à jour retéléchargeait les 394 fichiers d'un coup, pendant que l'élève naviguait.
const A_LA_FOIS = 4;
// Dans quel ordre : les scripts (questions, définitions…) et les pages d'abord, les sons en dernier. L'élève qui arrive sur
// l'accueil et touche un onglet quelques secondes plus tard le trouve déjà sur son téléphone.
const rang = f => /\.(js|css)\?/.test(f) ? 0 : /^img\//.test(f) ? 2 : /^sons\//.test(f) ? 3 : 1;
async function empreinteJuste(rep, v) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", await rep.clone().arrayBuffer()));
  return [...h.slice(0, 4)].map(o => o.toString(16).padStart(2, "0")).join("") === v;      // comme versionner.py
}
async function garnir(cache) {
  const noms = (await caches.keys()).filter(n => n.startsWith("opticonversion-") && n !== CACHE);
  const anciens = await Promise.all(noms.map(n => caches.open(n)));
  const reste = FICHIERS.slice().sort((a, b) => rang(a) - rang(b));
  const suivant = async () => {
    for (let f; (f = reste.shift());) {
      const v = (f.match(/\?v=(\w+)$/) || [])[1];
      let rep = null;
      if (v) for (const a of [cache, ...anciens]) {
        const garde = await a.match(f);
        if (garde && await empreinteJuste(garde, v).catch(() => false)) { rep = garde; break; }
      }
      if (!rep) rep = await fetch(new Request(f, { cache: "no-cache" }));
      if (!rep.ok) throw new Error(f + " : " + rep.status);
      await cache.put(f, rep);
    }
  };
  await Promise.all(Array.from({ length: A_LA_FOIS }, suivant));
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    await garnir(await caches.open(CACHE));
    // La nouvelle version prend la main tout de suite : les pages déjà ouvertes affichent
    // un bandeau « Nouvelle version » (appli.js) et l'élève recharge quand il veut.
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const nom of await caches.keys()) {
      if (nom.startsWith("opticonversion-") && nom !== CACHE) await caches.delete(nom);
    }
    await self.clients.claim();
  })());
});

// "/" et "/qcm.html?x" sont rangées sous "index.html" et "qcm.html"
function clePage(url) {
  let chemin = url.pathname.replace(/^\/+/, "");
  if (chemin === "" || chemin.endsWith("/")) chemin += "index.html";
  return new URL(chemin, self.registration.scope).href;
}

async function page(event) {
  const cache = await caches.open(CACHE);
  const cle = clePage(new URL(event.request.url));
  const reseau = fetch(event.request).then(rep => {
    if (rep.ok && rep.type === "basic") event.waitUntil(cache.put(cle, rep.clone()));
    return rep;
  });
  const garde = await cache.match(cle);
  if (!garde) {
    try { return await reseau; }
    catch (e) { return horsLigne(); }
  }
  // Une copie existe : le réseau a 1 s pour répondre, sinon on sert la copie
  // (le réseau continue en arrière-plan et met la copie à jour pour la prochaine fois).
  reseau.catch(() => {});
  event.waitUntil(reseau.catch(() => {}));
  const attente = new Promise(ok => setTimeout(() => ok(null), DELAI_PAGE));
  try {
    const rep = await Promise.race([reseau, attente]);
    return rep || garde;
  } catch (e) {
    return garde;
  }
}

async function fichier(event, versionne) {
  const cache = await caches.open(CACHE);
  const req = event.request;
  // Un .js/.css versionné doit être EXACTEMENT celui demandé ; le reste ignore « ?… »
  const garde = await cache.match(req, { ignoreSearch: !versionne });
  if (garde) return garde;
  try {
    const rep = await fetch(req);
    if (rep.ok && rep.type === "basic") event.waitUntil(cache.put(req, rep.clone()));
    return rep;
  } catch (e) {
    // Sans réseau et sans cette version exacte : une autre version vaut mieux que rien
    const autre = await caches.match(req, { ignoreSearch: true });
    if (autre) return autre;
    throw e;
  }
}

function horsLigne() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Hors ligne</title><body style="background:#fff8ea;color:#1b2233;font-family:system-ui,sans-serif;padding:32px 20px;line-height:1.5">' +
    '<h1 style="font-size:1.4rem">Pas de connexion</h1>' +
    "<p>Cette page n'a pas encore été gardée sur ton appareil. Reviens quand internet est revenu.</p>" +
    '<p><a href="./" style="color:#8a5f10">Retour à l\'accueil</a></p>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // Firebase, GoatCounter… : jamais par ici
  if (url.pathname.endsWith("/sw.js")) return;
  if (req.mode === "navigate") { event.respondWith(page(event)); return; }
  const versionne = /\.(js|css)$/.test(url.pathname) && url.searchParams.has("v");
  event.respondWith(fichier(event, versionne));
});
