/* Les pages de la Licence pro (licence-themes.html) : une par matière et une par thème, avec où l'élève en est. L'accueil bleu est
   licence.html ; les séries se jouent dans licence-qcm.html (licence-qcm.js, qui dit quelle adresse ouvre quoi).
   Données : licence-questions.js, licence-photos.js, licence-vignettes.js, fabriquées par notes/licence-vimoc/cases/site.py.
   Ce que l'élève a fait : licence-suivi.js. */
{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
// les deux séries photo (licence-suivi.js), avec leur page. vue : la photo de leur case et de leur planche (la maladie, puis le numéro de sa photo)
const PHOTO={
  urgences:{...Licence.SERIES.urgences,texte:"L'avant et le fond de l'œil.",jeu:"Le nom, puis quand envoyer la personne",vue:['hsc',2]},
  vimoc:{...Licence.SERIES.vimoc,texte:"L'avant de l'œil, comme à la lampe à fente.",jeu:'Une photo, quatre noms',vue:['ctrauma',0]}
};
// une photo par partie de l'œil : une maladie de cette partie, et le numéro de sa photo
const PARTIES={P:['orgelet',0],J:['episclerite',2],K:['kps',0],I:['miris',1],L:['cnucl',0],F:['drusen',1]};
const IMG='img/licence/',Z=LICENCE_PHOTOS.zones,L=LICENCE_PHOTOS.maladies,Q=LICENCE_QCM,M=Object.fromEntries(L.map(m=>[m.id,m])),T=[];
Q.forEach(q=>{if(!T.some(t=>t.nom===q.theme))T.push({nom:q.theme,matiere:q.matiere})});
const slug=Licence.slug;
let memo,fait;      // relus à chaque page (route) : une série a pu être jouée entre-temps
history.scrollRestoration='manual';
const montre=i=>{for(const x of['theme','auteurs'])$(x).hidden=x!==i;scrollTo(0,0)};
// une série laissée au milieu à cette adresse : licence-qcm.html la reprend où elle en était
const enPlan=a=>{const e=memo.enCours;return e&&e.adresse==='#'+a&&e.numero<e.ids.length&&Date.now()-e.t<7*864e5?`${e.photos?'photo':'question'} ${e.numero+1} sur ${e.ids.length}`:''};
// le gros bouton de la planche (ce qu'on lance, et dessous une ligne) ; les autres, blancs, sous le titre
const gros=(t,s,href)=>el('a',{className:'bouton t-plein',href},el('b',{textContent:t}),el('small',{textContent:s}));
const lancer=(t,s,a)=>{const r=enPlan(a);return gros(r?'Reprendre':t,r?r[0].toUpperCase()+r.slice(1):s,'licence-qcm.html#'+a)};
const petit=(t,a)=>{const r=enPlan(a);return el('a',{className:'bouton secondaire',href:'licence-qcm.html#'+a,textContent:r?'Reprendre : '+r:t})};
const dans=c=>L.filter(m=>PHOTO[c].zones.includes(m.zone)),du=t=>Q.filter(q=>q.theme===t);

/* Les cinq matières (31 déc. 2026), dans l'ordre du menu et de l'accueil. licence.html en reprend la liste
   (notes/licence-vimoc/cases/cases.js) ; les onglets sont écrits dans licence.html, licence-themes.html et licence-qcm.html.
   ici : l'adresse de la matière. Une matière à plusieurs thèmes (opto, contacto) a sa page ; les autres ouvrent celle de leur thème. */
const MATIERES=[
  {id:'opto',nom:'Opto',quoi:"Optométrie : la vision, l'œil et le cadre légal",ici:'opto',l:Licence.THEMES_OPTO},
  {id:'contacto',nom:'Contacto',quoi:'Biomicroscopie, lentille souple, lentille rigide',ici:'contacto',l:['lampe-bio','lampe-souple','lampe-rigide']},
  {id:'vimoc',nom:'Vimoc',quoi:"L'avant de l'œil, à reconnaître sur photo",ici:'vimoc',l:['vimoc']},
  {id:'urgences',nom:'Urgences',quoi:"Trouver la maladie, dire quand l'envoyer",ici:'urgences-et-maladies-de-l-oeil',l:['urgences','Urgences et pathologies : reconnaître et orienter']},
  {id:'basse-vision',nom:'Basse vision',quoi:'Malvoyance, loupes et aides',ici:'basse-vision',l:['Basse vision']}
];
// contacto : les trois parties de la lampe à fente, niveau licence
const LAMPE={
  'lampe-bio':['Biomicroscopie','13 leçons et une épreuve','bio'],
  'lampe-souple':['Lentille souple','7 leçons à la lampe à fente','souple'],
  'lampe-rigide':['Lentille rigide','11 leçons à la lampe à fente','rigide']
};
const matiereDe=n=>MATIERES.find(m=>m.l.includes(n));
const cadre=(...k)=>el('span',{className:'t-vue'},...k),dessin=k=>el('span',{className:'t-vue',innerHTML:Vignettes.svg(k)});
const image=(src,k={loading:'lazy'})=>el('img',{alt:'',...k,src}),photo=(id,n,k)=>image(IMG+'c-'+M[id].photos[n].f.replace('.jpg','.webp'),k),VITE={fetchPriority:'high'};      // c-… : les versions légères (site.py)
const vues=l=>l.filter(m=>memo.vus[m.id]).length,barre=(f,n)=>el('span',{className:'t-barre'},el('i',{style:`width:${f/n*100}%`}));
// où tu en es, comme sur les cases du BTS : la barre, puis « 5 sur 20 » ou « 20 questions »
const avance=(f,n,mot,fini)=>el('span',{className:'t-avance'},barre(f,n),el('small',{textContent:fini?`${n}\u00a0${mot}, toutes\u00a0faites`:f?`${f} sur ${n}`:`${n} ${mot}`}));
// une case : toucher un thème lance ses questions tout de suite, comme au BTS ; sa page reste là derrière le bouton « Thèmes » de la série.
// gros : un gros thème a son étui légendaire dans le coin, au bout de la barre
const joli=t=>t.replace('fusion, relief','fusion,\u00a0relief').replace('personne âgée','personne\u00a0âgée');      // au téléphone, pas « fusion, » tout seul sur sa ligne
function uneCase(href,vue,titre,bas,nom){
  return el('li',{},el('a',{className:'case'+(nom&&Licence.fini(nom)?' fini':''),href},vue,el('span',{className:'mots'},el('b',{textContent:joli(titre)}),bas)),...(Licence.COFFRES.includes(nom)?[el('span',{className:'t-coin'},coffre(nom))]:[]))
}
function caseTheme(nom){
  if(LAMPE[nom]){const[t,s,k]=LAMPE[nom];return uneCase('lampe-a-fente.html#'+k,cadre(image(`img/lampe/partie-${k}.webp`)),t,el('small',{textContent:s}))}
  if(PHOTO[nom]){const k=PHOTO[nom],l=dans(nom);return uneCase('licence-qcm.html#'+slug(k.nom),cadre(photo(...k.vue)),k.nom,avance(vues(l),l.length,'maladies en photo'),k.nom)}
  const q=du(nom);return uneCase('licence-qcm.html#'+slug(nom),dessin(slug(nom)),nom,avance(q.filter(x=>x.id in fait).length,q.length,'questions',Licence.fini(nom)),nom)
}
const partie=(titre,...li)=>el('div',{className:'partie'},el('h2',{textContent:titre}),el('ul',{className:'cases'},...li));
// l'étui légendaire d'un gros thème (etuis.js, qui arrive après cette page : la place est gardée, puis remplie)
function coffre(nom){const p=el('span',{className:'t-coffre'});p.dataset.nom=nom;if(window.Etuis)p.append(Etuis.bouton(Licence.etuiDe(nom)));return p}
const poserCoffres=()=>{if(window.Etuis)for(const p of document.querySelectorAll('.t-coffre:empty'))p.append(Etuis.bouton(Licence.etuiDe(p.dataset.nom)))};
addEventListener('DOMContentLoaded',poserCoffres);
// ce qu'on affiche : l'onglet de la matière, et où mène « Retour » (la page de la matière si elle en a une, sinon l'accueil bleu)
function situer(m,theme){
  for(const a of document.querySelectorAll('.entete nav a')){const oui=!!m&&a.classList.contains('o-'+m.id);a.classList.toggle('actif',oui);oui?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  const haut=theme&&m&&m.l.length>1&&m.ici!==theme;
  for(const a of document.querySelectorAll('.t-retour')){a.href=haut?'#'+m.ici:'licence.html#themes';a.lastElementChild.textContent=haut?m.nom:'Toutes les matières'}
}

/* Le haut de la page : le titre et sa phrase, la planche, puis les boutons blancs.
   planche : { vue, titre, faites, sur, carres (une classe par question), nom (l'étui à gagner), dit, bouton } */
function haut(titre,phrase,p,plus=[]){
  document.title=titre+' · Licence pro · Opticonversion';
  $('ttete').replaceChildren(el('h1',{textContent:titre,tabIndex:-1,className:titre.length>34?'tres-long':titre.length>14?'long':''}),el('p',{textContent:phrase}));
  $('tvue').replaceChildren(...(typeof p.vue==='string'?dessin(p.vue).childNodes:[p.vue]));
  const c=Licence.COFFRES.includes(p.nom)?[coffre(p.nom)]:[],pc=p.sur?p.faites===p.sur?100:Math.min(99,Math.ceil(p.faites/p.sur*100)):0;
  const jauge=p.carres?el('span',{className:'t-carres'},...p.carres.map(x=>el('i',{className:x}))):p.sur?barre(p.faites,p.sur):null;
  if(jauge){for(const[k,v]of Object.entries({role:'progressbar','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':pc,'aria-label':`${p.titre} : ${pc} % ${p.mot||'faites'}`}))jauge.setAttribute(k,v)}
  $('tfaire').replaceChildren(el('div',{className:'t-rang'},el('b',{textContent:p.titre}),...(p.sur?[el('strong',{textContent:pc+'\u00a0%'})]:[])),...(jauge?[el('div',{className:'t-ligne'},jauge,...c)]:[]),el('p',{className:'t-dit',textContent:p.dit}),p.bouton);
  $('tplus').replaceChildren(...plus);
}
// « 8 justes, 1 à refaire, 11 pas encore vues. »
const ouEnEst=nom=>{
  const[f,j,n]=Licence.avancement(nom);if(!f)return'Pas encore commencé.';
  return[[j,'juste','justes'],[f-j,'à refaire','à refaire'],[n-f,'pas encore vue','pas encore vues']].filter(x=>x[0]).map(([k,un,des])=>`${k}\u00a0${k>1?des:un}`).join(', ')+'.'
};
// sous la barre d'un gros thème : ce qu'il reste à faire pour son étui (tout fait, et 8 justes sur 10)
function resteCoffre(nom){
  const[f,,n]=Licence.avancement(nom),il=Math.ceil(n*.8);
  return Licence.fini(nom)?"L'étui légendaire est à toi.":f===n?`Il en faut ${il} pour l'étui légendaire : refais tes ratées.`:`Avec ${il} justes à la fin, l'étui légendaire est\u00a0à\u00a0toi.`
}
// la lampe à fente garde ses leçons dans « lampe » et son épreuve dans « lampe-epreuve »
const lampeOuverte=()=>{try{const l=JSON.parse(localStorage.getItem('lampe'))||{};return Object.keys(l.faits||{}).length+Object.keys(l.cas||{}).length>0||!!localStorage.getItem('lampe-epreuve')}catch{return false}};
// la page d'une matière à plusieurs thèmes : Opto, Contacto
function pageMatiere(m){
  situer(m);
  if(m.id==='opto'){
    const q=m.l.flatMap(du),f=q.filter(x=>x.id in fait).length,r=q.filter(x=>fait[x.id]===0),plus=[petit('Examen surprise','examen-surprise')];
    if(r.length)plus.unshift(petit(`Refaire mes ratées (${r.length})`,'opto/ratees'));
    haut(m.nom,`${m.quoi}. ${m.l.length}\u00a0thèmes, ${q.length}\u00a0questions corrigées.`,{vue:'vision-binoculaire-fusion-relief-suppression',titre:"Toute l'opto",faites:f,sur:q.length,dit:f?`${f} question${f>1?'s faites':' faite'} sur ${q.length}`:'Pas encore commencé',bouton:lancer('Tous les thèmes','20 questions au hasard','opto')},plus)
  }else haut(m.nom,"L'œil et la lentille, à la lampe à fente. C'est toi qui règles, et chaque leçon te corrige.",{vue:image('img/lampe/partie-souple.webp',VITE),titre:'La lampe à fente',dit:'31 leçons, puis une épreuve notée sur 20.',bouton:gros('Ouvrir la lampe',lampeOuverte()?'Tu reprends où tu en étais':'Commence par la première leçon','lampe-a-fente.html')});
  $('fichetheme').replaceChildren(partie(m.id==='opto'?'Choisis un thème':'Choisis une partie',...m.l.map(caseTheme)),fin());montre('theme')
}
// « Examen surprise » : deux questions par thème
function pageExamen(){
  situer(null);
  haut('Examen surprise',`Deux questions par thème, ${2*T.length} en tout : opto, urgences et basse vision.`,{vue:image(IMG+'heros-opto.webp',VITE),titre:`${2*T.length} questions`,dit:"Tirées au sort, jamais les mêmes d'une fois à l'autre.",bouton:lancer('Commencer','Deux questions par thème','examen-surprise')});
  const v=m=>m.id in PHOTO?cadre(photo(...PHOTO[m.id].vue)):dessin({opto:'vision-binoculaire-fusion-relief-suppression'}[m.id]||m.id);
  $('fichetheme').replaceChildren(partie('Ou choisis ta matière',...MATIERES.map(m=>uneCase('#'+m.ici,v(m),m.nom,el('small',{textContent:m.quoi})))),fin());montre('theme')
}
// les auteurs des photos : une ligne par source
function pageAuteurs(){
  document.title='Auteurs des photos · Licence pro · Opticonversion';situer(null);montre('auteurs');
  const u=$('listecredits');if(u.children.length)return;const vus=new Map();
  for(const m of L)for(const p of m.photos)vus.set(p.url,(vus.get(p.url)||{cr:p.cr,n:0})).get(p.url).n++;
  u.append(...[...vus].map(([url,{cr,n}])=>{const[,auteur,sorte,num]=cr.match(/^(.*), (?:CC (BY(?:-SA)?) (\d\.\d)|domaine public)$/);
    return el('li',{},el('a',{href:url,target:'_blank',rel:'noopener',textContent:auteur}),', ',sorte?el('a',{href:`https://creativecommons.org/licenses/${sorte.toLowerCase()}/${num}/`,target:'_blank',rel:'noopener license',textContent:`CC ${sorte} ${num}`}):'domaine public',n>1?`, ${n} photos`:'')}))
}

/* la page d'un thème : la planche avec son image, puis les thèmes voisins */
function voisins(n){
  const m=matiereDe(n),l=m.l.filter(x=>x!==n);
  return l.length?[partie(m.id!=='urgences'?'Les autres thèmes':PHOTO[n]?'Sans photo':'En photo',...l.map(caseTheme))]:[]
}
// le bas de chaque page ; f : la photo montrée sur la planche
const fin=f=>el('div',{className:'note'},el('p',{textContent:"Un opticien repère et oriente, il ne pose pas de diagnostic : ces pages servent à s'entraîner, pas à juger l'œil d'une vraie personne."+(f?` Photo du haut : ${f.cr}.`:'')}),el('a',{href:'#auteurs-des-photos',textContent:'Auteurs des photos'}));
function pagePhoto(c){
  situer(matiereDe(c));
  const k=PHOTO[c],t=dans(c),r=memo.rate[c].filter(i=>M[i]),a=slug(k.nom),f=M[k.vue[0]].photos[k.vue[1]];
  haut(k.nom,`${k.texte} ${t.length}\u00a0maladies à reconnaître.`,{vue:photo(...k.vue,VITE),titre:'Toutes les photos',faites:vues(t),sur:t.length,nom:k.nom,dit:ouEnEst(k.nom)+' '+resteCoffre(k.nom),bouton:lancer('10 photos au hasard',k.jeu,a)},r.length?[petit(`Refaire mes ratées (${r.length})`,a+'/ratees')]:[]);
  $('fichetheme').replaceChildren(partie("Choisis une partie de l'œil",...[...k.zones].map(z=>{const l=t.filter(m=>m.zone===z);return uneCase('licence-qcm.html#'+a+'/'+z,cadre(photo(...PARTIES[z])),Z[z],avance(vues(l),l.length,'maladies'))})),...voisins(c),fin(f));
  montre('theme')
}
const NIVEAUX=[['facile','facile'],['moyen','moyenne'],['difficile','difficile']];
function pageQcm(t){
  situer(matiereDe(t.nom),slug(t.nom));
  const q=du(t.nom),f=q.filter(x=>x.id in fait),j=f.filter(x=>fait[x.id]).length,r=f.length-j,a=slug(t.nom),gain=Licence.COFFRES.includes(t.nom);
  const relire=el('div',{className:'relire'}),v=el('button',{type:'button',className:'bouton secondaire',textContent:'Relire avec les réponses',onclick(){
    v.remove();relire.append(el('h2',{textContent:'Les réponses',tabIndex:-1}),...q.map(x=>el('article',{},el('h3',{textContent:x.question}),el('ul',{},...x.choix.map((c,i)=>el('li',{className:i===x.bonne?'r':'',textContent:c+(i===x.bonne?' (juste)':'')}))),el('p',{textContent:x.explication}))));
    relire.firstChild.focus({preventScroll:true});relire.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
  const niveaux=NIVEAUX.map(([d,mot])=>[q.filter(x=>x.difficulte===d).length,mot]).filter(x=>x[0]).map(([n,mot])=>`${n}\u00a0${mot}${n>1?'s':''}`).join(', ');
  haut(t.nom,`${q.length}\u00a0questions corrigées : ${niveaux}.`,{vue:slug(t.nom),titre:'Où tu en es',faites:f.length,sur:q.length,mot:'fait',carres:q.map(x=>x.id in fait?fait[x.id]?'j':'f':''),nom:t.nom,dit:ouEnEst(t.nom)+(f.length?'':' Une case par question.')+(gain?' '+resteCoffre(t.nom):''),bouton:lancer("S'entraîner",`${q.length} questions`,a)},[...(r?[petit(`Refaire mes ratées (${r})`,a+'/ratees')]:[]),v]);
  $('fichetheme').replaceChildren(relire,...voisins(t.nom),fin());
  montre('theme')
}

/* adresses : #opto, #contacto, #vimoc, #urgences, #basse-vision, #examen-surprise, ou un thème. Sans rien, ou inconnue : l'accueil de la licence */
let ici=null;
function route(){
  memo=Licence.lire();fait=memo.qcm;ici=location.hash;const h=ici.slice(1)==='urgences'?slug(PHOTO.urgences.nom):ici.slice(1),m=MATIERES.find(m=>m.ici===h&&m.l.length>1&&m.id===h),c=Object.keys(PHOTO).find(c=>slug(PHOTO[c].nom)===h),t=T.find(t=>slug(t.nom)===h);
  m?pageMatiere(m):c?pagePhoto(c):t?pageQcm(t):h==='examen-surprise'?pageExamen():h==='auteurs-des-photos'?pageAuteurs():location.replace('licence.html')
}
const aller=()=>{route();const h=$('auteurs').hidden?$('ttete').firstChild:$('atitre');if(h)h.focus({preventScroll:true})};
addEventListener('hashchange',()=>{if(location.hash!==ici)aller()});
// ses réponses sur un autre appareil viennent d'arriver (compte.js)
addEventListener('progression-synchronisee',e=>{if(e.detail&&e.detail.change){const y=scrollY;route();scrollTo(0,y)}});
addEventListener('pageshow',e=>{if(e.persisted){const y=scrollY;route();scrollTo(0,y)}});      // revenu d'une série par « Retour » : les comptes ont changé
// un lien vers la page où l'on est déjà (l'onglet de la matière) : on revient en haut
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(a&&a.pathname===location.pathname&&a.hash===location.hash&&!e.metaKey&&!e.ctrlKey){e.preventDefault();aller()}});
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true" style="position:absolute">'+Vignettes.DEFS+'</svg>');
route();
window.__licence={L,Q,T,PHOTO,MATIERES,slug};   // pour les tests
}
