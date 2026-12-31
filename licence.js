/* Les pages de la Licence pro (licence-themes.html) : une par matière et une par thème, avec où l'élève en est. L'accueil bleu est
   licence.html ; les séries se jouent dans licence-qcm.html (licence-qcm.js, qui dit quelle adresse ouvre quoi).
   Données : licence-questions.js, licence-photos.js, licence-vignettes.js, fabriquées par notes/licence-vimoc/cases/site.py.
   Ce que l'élève a fait : licence-suivi.js. */
{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const lien=(t,href,c='')=>el('a',{className:'t-bouton '+c,href,textContent:t});
// les deux séries photo (licence-suivi.js), avec leur page
const PHOTO={
  urgences:{...Licence.SERIES.urgences,texte:"L'avant et le fond de l'œil. Tu trouves le nom, puis tu dis quand envoyer la personne.",vue:'gafa'},
  vimoc:{...Licence.SERIES.vimoc,texte:"L'avant de l'œil, comme à la lampe à fente. Une photo, quatre noms.",vue:'ctrauma'}
};
const IMG='img/licence/',Z=LICENCE_PHOTOS.zones,L=LICENCE_PHOTOS.maladies,Q=LICENCE_QCM,M=Object.fromEntries(L.map(m=>[m.id,m])),T=[];
Q.forEach(q=>{if(!T.some(t=>t.nom===q.theme))T.push({nom:q.theme,matiere:q.matiere})});
const slug=Licence.slug;
let memo,fait;      // relus à chaque page (route) : une série a pu être jouée entre-temps
history.scrollRestoration='manual';
const montre=i=>{for(const x of['theme','auteurs'])$(x).hidden=x!==i;scrollTo(0,0)};
// le bouton d'une série ; s'il y en a une laissée au milieu à cette adresse, licence-qcm.html la reprend où elle en était
const serie=(t,adresse,c)=>{const e=memo.enCours,r=e&&e.adresse==='#'+adresse&&e.numero<e.ids.length&&Date.now()-e.t<7*864e5;
  return lien(r?`Reprendre : ${e.photos?'photo':'question'} ${e.numero+1} sur ${e.ids.length}`:t,'licence-qcm.html#'+adresse,c)};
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
const dessin=k=>el('span',{className:'t-vue',innerHTML:Vignettes.svg(k)}),photoDe=(id,n=0)=>{const i=el('img',{alt:'',src:IMG+M[id].photos[n].f});return el('span',{className:'t-vue'},i)};
function caseTheme(nom){
  if(LAMPE[nom]){const[t,s,k]=LAMPE[nom];return el('a',{className:'case',href:'lampe-a-fente.html#'+k},el('span',{className:'t-vue',innerHTML:`<img src="img/lampe/partie-${k}.webp" alt="" loading="lazy">`}),el('span',{className:'mots'},t,el('small',{textContent:s})))}
  if(PHOTO[nom]){const k=PHOTO[nom],r=memo.rate[nom].filter(i=>M[i]).length;
    return el('a',{className:'case',href:'licence-qcm.html#'+slug(k.nom)},photoDe(k.vue),el('span',{className:'mots'},k.nom,el('small',{textContent:`${dans(nom).length} maladies en photo`+(r?`, ${r} à revoir`:'')})))}
  const q=du(nom),f=q.filter(x=>x.id in fait),j=f.filter(x=>fait[x.id]).length,m=el('span',{className:'mots'},nom);
  m.append(el('small',{textContent:f.length?`${j} juste${j>1?'s':''} sur ${f.length} faite${f.length>1?'s':''}`:`${q.length} questions`}));
  return el('a',{className:'case',href:'licence-qcm.html#'+slug(nom)},dessin(slug(nom)),...(f.length?[el('span',{className:'t-jauge'},el('i',{style:`width:${f.length/q.length*100}%`}))]:[]),m)
}
// toucher un thème lance ses questions tout de suite, comme au BTS ; sa page reste là derrière le bouton « Thèmes » de la série
const nomDe=x=>PHOTO[x]?PHOTO[x].nom:x,aCoffre=x=>Licence.COFFRES.includes(nomDe(x));
const cases=(l,k='')=>el('ul',{className:'cases'+k},...l.map(x=>el('li',{},caseTheme(x),...(aCoffre(x)?[el('span',{className:'t-coin'},coffre(nomDe(x)))]:[]))));
// l'étui légendaire d'un gros thème (etuis.js, qui arrive après cette page : la place est gardée, puis remplie)
function coffre(nom){const p=el('span',{className:'t-coffre'});p.dataset.nom=nom;if(window.Etuis)p.append(Etuis.bouton(Licence.etuiDe(nom)));return p}
const poserCoffres=()=>{if(window.Etuis)for(const p of document.querySelectorAll('.t-coffre:empty'))p.append(Etuis.bouton(Licence.etuiDe(p.dataset.nom)))};
addEventListener('DOMContentLoaded',poserCoffres);
// sous les boutons d'un gros thème : son étui, et ce qu'il reste à faire
function ligneCoffre(nom){
  const[f,j,n]=Licence.avancement(nom),reste=n-f,photo=nom!=='Basse vision'&&Object.values(PHOTO).some(p=>p.nom===nom),mot=photo?'photo':'question';
  return el('div',{className:'t-gain'},coffre(nom),el('p',{},el('b',{textContent:'Étui légendaire'}),Licence.fini(nom)?'Thème fini, il est à toi.':reste?`Encore ${reste} ${mot}${reste>1?'s':''} à faire, avec 8 justes sur 10.`:`Tout est fait. Il faut 8 justes sur 10 : refais tes ratées (${n-j}).`))
}
const vueDe=m=>m.id in PHOTO?photoDe(PHOTO[m.id].vue):dessin({opto:'vision-binoculaire-fusion-relief-suppression'}[m.id]||m.id);
const caseMatiere=m=>el('a',{className:'case',href:'#'+m.ici},vueDe(m),el('span',{className:'mots'},m.nom,el('small',{textContent:m.quoi})));
// ce qu'on affiche : l'onglet de la matière, et où mène « Retour » (la page de la matière si elle en a une, sinon l'accueil bleu)
function situer(m,theme){
  for(const a of document.querySelectorAll('.entete nav a')){const oui=!!m&&a.classList.contains('o-'+m.id);a.classList.toggle('actif',oui);oui?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  const haut=theme&&m&&m.l.length>1&&m.ici!==theme;
  for(const a of document.querySelectorAll('.t-retour')){a.href=haut?'#'+m.ici:'licence.html#themes';a.lastChild.data=haut?m.nom:'Toutes les matières'}
}
// la page d'une matière à plusieurs thèmes : Opto, Contacto
function pageMatiere(m){
  document.title=m.nom+' · Licence pro · Opticonversion';situer(m);$('tvue').replaceChildren(m.id==='contacto'?el('img',{alt:'',src:'img/lampe/partie-souple.webp'}):vueDe(m));
  if(m.id==='opto'){
    const q=m.l.flatMap(du),r=q.filter(x=>fait[x.id]===0),b=[serie('20 questions au hasard','opto','t-plein')];
    if(r.length)b.push(serie(`Refaire mes ratées (${r.length})`,'opto/ratees'));
    b.push(serie('Examen surprise','examen-surprise'));
    tete(m.nom,`${m.quoi}. ${m.l.length}\u00a0thèmes, ${q.length}\u00a0questions corrigées.`,[],b)
  }else tete(m.nom,"L'œil et la lentille, à la lampe à fente. C'est toi qui règles, et chaque leçon te corrige.",[],[lien('Ouvrir la lampe à fente','lampe-a-fente.html','t-plein')]);
  $('fichetheme').replaceChildren(el('div',{className:'partie'},el('h2',{textContent:m.id==='opto'?'Choisis ton thème':'Choisis ta partie'}),cases(m.l,m.id==='contacto'?' trois':'')),autres(m),fin());montre('theme')
}
const autres=m=>el('div',{className:'partie'},el('h2',{textContent:'Les autres matières'}),el('ul',{className:'cases quatre'},...MATIERES.filter(x=>x!==m).map(x=>el('li',{},caseMatiere(x)))));
// « Examen surprise » : deux questions par thème
function pageExamen(){
  document.title='Examen surprise · Licence pro · Opticonversion';situer(null);
  $('tvue').replaceChildren(el('img',{alt:'',src:IMG+'heros-opto.webp'}));
  tete('Examen surprise',`Deux questions par thème, ${2*T.length} en tout : opto, urgences et basse vision.`,[],[serie('Commencer','examen-surprise','t-plein')]);
  $('fichetheme').replaceChildren(autres(null),fin());montre('theme')
}
// les auteurs des photos : une ligne par source
function pageAuteurs(){
  document.title='Auteurs des photos · Licence pro · Opticonversion';situer(null);montre('auteurs');
  const u=$('listecredits');if(u.children.length)return;const vus=new Map();
  for(const m of L)for(const p of m.photos)vus.set(p.url,(vus.get(p.url)||{cr:p.cr,n:0})).get(p.url).n++;
  u.append(...[...vus].map(([url,{cr,n}])=>{const[,auteur,sorte,num]=cr.match(/^(.*), (?:CC (BY(?:-SA)?) (\d\.\d)|domaine public)$/);
    return el('li',{},el('a',{href:url,target:'_blank',rel:'noopener',textContent:auteur}),', ',sorte?el('a',{href:`https://creativecommons.org/licenses/${sorte.toLowerCase()}/${num}/`,target:'_blank',rel:'noopener license',textContent:`CC ${sorte} ${num}`}):'domaine public',n>1?`, ${n} photos`:'')}))
}

/* la page d'un thème : son image en grand, quoi faire, où j'en suis, puis les thèmes voisins */
function suiteTheme(n){
  const m=matiereDe(n),l=m.l.filter(x=>x!==n);
  return[l.length?el('div',{className:'partie'},el('h2',{textContent:m.id!=='urgences'?'Les autres thèmes':PHOTO[n]?'Et sans photo':'Et en photo'}),cases(l)):autres(m)]
}
function tete(titre,texte,plus,boutons){$('ttete').replaceChildren(el('h1',{textContent:titre,tabIndex:-1}),el('p',{textContent:texte}),...plus,el('div',{className:'agir'},...boutons))}
// le bas de chaque thème
const fin=()=>el('p',{className:'note'},"Un opticien repère et oriente, il ne pose pas de diagnostic : ces pages servent à s'entraîner, pas à juger l'œil d'une vraie personne. ",el('a',{href:'#auteurs-des-photos',textContent:'Auteurs des photos'}));
function pagePhoto(c){
  document.title=PHOTO[c].nom+' · Licence pro · Opticonversion';situer(matiereDe(c));
  const k=PHOTO[c],t=dans(c),r=memo.rate[c].filter(i=>M[i]),a=slug(k.nom),b=[serie('10 photos au hasard',a,'t-plein')];
  if(r.length)b.push(serie(`Refaire mes ratées (${r.length})`,a+'/ratees'));
  const im=el('img',{alt:'',src:IMG+M[k.vue].photos[0].f});$('tvue').replaceChildren(im);
  tete(k.nom,`${k.texte} ${t.length} maladies.`,[],b);$('ttete').append(ligneCoffre(k.nom));$('ttete').append(el('p',{className:'auteur',textContent:'Photo : '+M[k.vue].photos[0].cr}));
  $('fichetheme').replaceChildren(el('div',{className:'partie'},el('h2',{textContent:'Une seule partie'}),el('ul',{className:'cases'},...[...k.zones].map(z=>el('li',{},el('a',{className:'case',href:'licence-qcm.html#'+a+'/'+z},dessin('zone-'+z),el('span',{className:'mots'},Z[z],el('small',{textContent:t.filter(m=>m.zone===z).length+' maladies'}))))))),...suiteTheme(c),fin());
  montre('theme')
}
const NIVEAUX=[['facile','faciles','#8fe3b4'],['moyen','moyennes','#ffd27a'],['difficile','difficiles','#ff9d8c']];
function pageQcm(t){
  document.title=t.nom+' · Licence pro · Opticonversion';situer(matiereDe(t.nom),slug(t.nom));
  const q=du(t.nom),n=d=>q.filter(x=>x.difficulte===d).length,r=q.filter(x=>fait[x.id]===0),f=q.filter(x=>x.id in fait);
  const a=slug(t.nom),b=[serie(`S'entraîner : ${q.length} questions`,a,'t-plein')];
  if(r.length)b.push(serie(`Refaire mes ratées (${r.length})`,a+'/ratees'));
  const z=el('div',{className:'relire'}),v=el('button',{type:'button',className:'t-bouton',textContent:'Relire avec les réponses',onclick(){v.remove();z.append(el('h3',{textContent:'Les questions et leurs réponses'}),...q.map(x=>el('article',{},el('h4',{textContent:x.question}),el('ul',{},...x.choix.map((c,i)=>el('li',{className:i===x.bonne?'r':'',textContent:c+(i===x.bonne?' (juste)':'')}))),el('p',{textContent:x.explication}))));z.firstChild.tabIndex=-1;z.firstChild.focus({preventScroll:true});z.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});b.push(v);
  $('tvue').innerHTML=Vignettes.svg(slug(t.nom));
  const g=el('div',{className:'niveaux'},el('i',{},...NIVEAUX.filter(x=>n(x[0])).map(x=>el('b',{style:`flex:${n(x[0])};background:${x[2]}`}))),el('span',{},...NIVEAUX.filter(x=>n(x[0])).map(x=>el('em',{style:`--c:${x[2]}`,textContent:`${n(x[0])} ${x[1]}`}))));
  tete(t.nom,q.length+' questions corrigées.',[g],b);if(aCoffre(t.nom))$('ttete').append(ligneCoffre(t.nom));
  const j=f.filter(x=>fait[x.id]).length;
  $('fichetheme').replaceChildren(el('div',{className:'t-point'},el('h3',{textContent:'Où tu en es'}),el('div',{className:'traces',ariaHidden:'true'},...q.map(x=>el('i',{className:x.id in fait?fait[x.id]?'j':'f':''}))),el('p',{textContent:f.length?[`${j} juste${j>1?'s':''}`,f.length-j&&`${f.length-j} à refaire`,q.length-f.length&&`${q.length-f.length} pas encore vue${q.length-f.length>1?'s':''}`].filter(Boolean).join(', ')+'.':'Pas encore commencé. Chaque case est une question.'})),z,...suiteTheme(t.nom),fin());
  montre('theme')
}

/* adresses : #opto, #contacto, #vimoc, #urgences, #basse-vision, #examen-surprise, ou un thème. Sans rien, ou inconnue : l'accueil de la licence */
let ici=null;
function route(){
  memo=Licence.lire();fait=memo.qcm;ici=location.hash;const h=ici.slice(1)==='urgences'?slug(PHOTO.urgences.nom):ici.slice(1),m=MATIERES.find(m=>m.ici===h&&m.l.length>1&&m.id===h),c=Object.keys(PHOTO).find(c=>slug(PHOTO[c].nom)===h),t=T.find(t=>slug(t.nom)===h);
  m?pageMatiere(m):c?pagePhoto(c):t?pageQcm(t):h==='examen-surprise'?pageExamen():h==='auteurs-des-photos'?pageAuteurs():location.replace('licence.html')
}
const aller=()=>{route();const h=$('auteurs').hidden?$('ttete').querySelector('h1'):$('atitre');if(h)h.focus({preventScroll:true})};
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
