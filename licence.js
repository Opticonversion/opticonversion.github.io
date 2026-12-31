/* Les thèmes de la Licence pro (licence-themes.html) : QCM par thème et photos de maladies de l'œil à reconnaître.
   L'accueil bleu, avec toutes les cases, est licence.html.
   Tout est à part du BTS : ni totaux, ni « À revoir », ni examen blanc. Données : licence-questions.js, licence-photos.js,
   licence-vignettes.js, fabriquées par notes/licence-vimoc/cases/site.py. Réponses gardées dans la clé « licence » du navigateur. */
{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const bouton=(t,f,c='')=>el('button',{type:'button',className:c,textContent:t,onclick:f});
// les deux séries photo sont des thèmes comme les autres, chacune dans sa matière
const PHOTO={
  urgences:{nom:"Urgences et maladies de l'œil",texte:"L'avant et le fond de l'œil. Tu trouves le nom, puis tu dis quand envoyer la personne.",zones:'PJKILF',deux:true,vue:'gafa'},
  vimoc:{nom:'Vimoc',texte:"L'avant de l'œil, comme à la lampe à fente. Une photo, quatre noms.",zones:'PJKIL',deux:false,vue:'ctrauma'}
};
const QUAND={A:"Aujourd'hui, en urgence",B:'Dans les jours qui viennent',C:'Rendez-vous normal'};
const IMG='img/licence/',Z=LICENCE_PHOTOS.zones,L=LICENCE_PHOTOS.maladies,Q=LICENCE_QCM,M=Object.fromEntries(L.map(m=>[m.id,m])),T=[];
Q.forEach(q=>{if(!T.some(t=>t.nom===q.theme))T.push({nom:q.theme,matiere:q.matiere})});
let S=null;
// une seule clé du navigateur, « licence » (voir coffre.js) : vus (photos), rate (photos ratées), qcm (id : 1 juste, 0 faux)
const memo={vus:{},rate:{},qcm:{}};
try{Object.assign(memo,JSON.parse(localStorage.getItem('licence')||'{}'))}catch{}
memo.rate=Object.assign({urgences:[],vimoc:[]},memo.rate);
const garder=()=>{try{localStorage.setItem('licence',JSON.stringify(memo))}catch{}},fait=memo.qcm;
const melange=t=>{t=[...t];for(let i=t.length;i>1;){const j=Math.random()*i--|0;[t[i],t[j]]=[t[j],t[i]]}return t};
history.scrollRestoration='manual';
const montre=i=>{if(i!=='question')S=i==='bilan'?S:null;for(const x of['theme','question','bilan','auteurs'])$(x).hidden=x!==i;scrollTo(0,0)};
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const dans=c=>L.filter(m=>PHOTO[c].zones.includes(m.zone)),du=t=>Q.filter(q=>q.theme===t);
const mettre=(im,p)=>{im.src=IMG+p.f};

/* les deux matières, une image par case. licence.html en reprend la liste, dans cet ordre (notes/licence-vimoc/cases/cases.js) */
const PARTIES=[
  ['Optométrie','opto',['urgences','Urgences et pathologies : reconnaître et orienter',"Anatomie de l'œil et voies visuelles","Microbes et médicaments de l'œil",'Vision binoculaire : fusion, relief, suppression','Troubles binoculaires et accommodatifs : prise en charge','Basse vision','Enfant, personne âgée et ergonomie visuelle',"Cadre légal et espace d'examen de vue"]],
  ['Contactologie','contacto',['vimoc','lampe']]
];
const dessin=k=>el('span',{className:'vue',innerHTML:Vignettes.svg(k)}),photoDe=(id,n=0)=>{const i=el('img',{alt:'',src:IMG+M[id].photos[n].f});return el('span',{className:'vue'},i)};
function caseTheme(nom){
  if(nom==='lampe')return el('a',{className:'case',href:'lampe-a-fente.html'},el('span',{className:'vue',innerHTML:'<img src="img/licence/heros-contacto.webp" alt="" loading="lazy">'}),el('span',{className:'mots'},'Lampe à fente',el('small',{textContent:'Le simulateur, avec ses leçons'})));
  if(PHOTO[nom]){const k=PHOTO[nom],r=memo.rate[nom].filter(i=>M[i]).length;
    return el('a',{className:'case',href:'#'+slug(k.nom)},photoDe(k.vue),el('span',{className:'mots'},k.nom,el('small',{textContent:`${dans(nom).length} maladies en photo`+(r?`, ${r} à revoir`:'')})))}
  const q=du(nom),f=q.filter(x=>x.id in fait),j=f.filter(x=>fait[x.id]).length,m=el('span',{className:'mots'},nom);
  m.append(el('small',{textContent:f.length?`${j} juste${j>1?'s':''} sur ${f.length} faite${f.length>1?'s':''}`:`${q.length} questions`}));
  return el('a',{className:'case',href:'#'+slug(nom)},dessin(slug(nom)),...(f.length?[el('span',{className:'jauge'},el('i',{style:`width:${f.length/q.length*100}%`}))]:[]),m)
}
const cases=l=>el('ul',{className:'cases'},...l.map(x=>el('li',{},caseTheme(x))));
// « Examen surprise » : deux questions par thème
function pageExamen(){
  document.title='Examen surprise · Licence pro · Opticonversion';
  $('tvue').replaceChildren(el('img',{alt:'',src:IMG+'heros-opto.webp'}));
  tete('Examen surprise',`Deux questions par thème, ${2*T.length} en tout.`,[],[bouton('Commencer',()=>lancerQcm('Examen surprise',()=>T.flatMap(x=>melange(du(x.nom)).slice(0,2))),'plein')]);
  $('fichetheme').replaceChildren(...suiteTheme(''),fin());montre('theme')
}
// les auteurs des photos : une ligne par source
function pageAuteurs(){
  document.title='Auteurs des photos · Licence pro · Opticonversion';montre('auteurs');
  const u=$('listecredits');if(u.children.length)return;const vus=new Map();
  for(const m of L)for(const p of m.photos)vus.set(p.url,(vus.get(p.url)||{cr:p.cr,n:0})).get(p.url).n++;
  u.append(...[...vus].map(([url,{cr,n}])=>{const[,auteur,sorte,num]=cr.match(/^(.*), (?:CC (BY(?:-SA)?) (\d\.\d)|domaine public)$/);
    return el('li',{},el('a',{href:url,target:'_blank',rel:'noopener',textContent:auteur}),', ',sorte?el('a',{href:`https://creativecommons.org/licenses/${sorte.toLowerCase()}/${num}/`,target:'_blank',rel:'noopener license',textContent:`CC ${sorte} ${num}`}):'domaine public',n>1?`, ${n} photos`:'')}))
}

/* la page d'un thème : son image en grand, quoi faire, où j'en suis, puis les thèmes voisins */
function suiteTheme(n){
  const[titre,,l]=PARTIES.find(p=>p[2].includes(n))||PARTIES[0];
  return[el('section',{className:'partie'},el('h2',{textContent:titre==='Contactologie'?'Pour continuer':'Les autres thèmes'}),cases((titre==='Contactologie'?[...l,'urgences']:l).filter(x=>x!==n)))]
}
function tete(titre,texte,plus,boutons){$('ttete').replaceChildren(el('h1',{textContent:titre,tabIndex:-1}),el('p',{textContent:texte}),...plus,el('div',{className:'agir'},...boutons))}
// le bas de chaque thème
const fin=()=>el('p',{className:'note'},"Un opticien repère et oriente, il ne pose pas de diagnostic : ces pages servent à s'entraîner, pas à juger l'œil d'une vraie personne. ",el('a',{href:'#auteurs-des-photos',textContent:'Auteurs des photos'}));
function pagePhoto(c){
  document.title=PHOTO[c].nom+' · Licence pro · Opticonversion';
  const k=PHOTO[c],t=dans(c),r=memo.rate[c].filter(i=>M[i]),b=[bouton('10 photos au hasard',()=>lancer(c,t),'plein')];
  if(r.length)b.push(bouton(`Refaire mes ratées (${r.length})`,()=>lancer(c,r.map(i=>M[i]))));
  const im=el('img',{alt:'',src:IMG+M[k.vue].photos[0].f});$('tvue').replaceChildren(im);
  tete(k.nom,`${k.texte} ${t.length} maladies.`,[],b);$('ttete').append(el('p',{className:'auteur',textContent:'Photo : '+M[k.vue].photos[0].cr}));
  $('fichetheme').replaceChildren(el('section',{className:'partie'},el('h2',{textContent:'Une seule partie'}),el('ul',{className:'cases'},...[...k.zones].map(z=>{const l=t.filter(m=>m.zone===z);
    return el('li',{},el('button',{type:'button',className:'case',onclick:()=>lancer(c,l)},dessin('zone-'+z),el('span',{className:'mots'},Z[z],el('small',{textContent:l.length+' maladies'}))))}))),...suiteTheme(c),fin());
  montre('theme')
}
const NIVEAUX=[['facile','faciles','#8fe3b4'],['moyen','moyennes','#ffd27a'],['difficile','difficiles','#ff9d8c']];
function pageQcm(t){
  document.title=t.nom+' · Licence pro · Opticonversion';
  const q=du(t.nom),n=d=>q.filter(x=>x.difficulte===d).length,r=q.filter(x=>fait[x.id]===0),f=q.filter(x=>x.id in fait);
  const b=[bouton(`S'entraîner : ${q.length} questions`,()=>lancerQcm(t.nom,()=>melange(q)),'plein')];
  if(r.length)b.push(bouton(`Refaire mes ratées (${r.length})`,()=>lancerQcm(t.nom,()=>melange(r))));
  const z=el('div',{className:'relire'}),v=bouton('Relire avec les réponses',()=>{v.remove();z.append(el('h3',{textContent:'Les questions et leurs réponses'}),...q.map(x=>el('article',{},el('h4',{textContent:x.question}),el('ul',{},...x.choix.map((c,i)=>el('li',{className:i===x.bonne?'r':'',textContent:c+(i===x.bonne?' (juste)':'')}))),el('p',{textContent:x.explication}))));z.firstChild.tabIndex=-1;z.firstChild.focus({preventScroll:true});z.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});b.push(v);
  $('tvue').innerHTML=Vignettes.svg(slug(t.nom));
  const g=el('div',{className:'niveaux'},el('i',{},...NIVEAUX.filter(x=>n(x[0])).map(x=>el('b',{style:`flex:${n(x[0])};background:${x[2]}`}))),el('span',{},...NIVEAUX.filter(x=>n(x[0])).map(x=>el('em',{style:`--c:${x[2]}`,textContent:`${n(x[0])} ${x[1]}`}))));
  tete(t.nom,t.matiere+', '+q.length+' questions.',[g],b);
  const j=f.filter(x=>fait[x.id]).length;
  $('fichetheme').replaceChildren(el('section',{className:'point'},el('h3',{textContent:'Où tu en es'}),el('div',{className:'traces',ariaHidden:'true'},...q.map(x=>el('i',{className:x.id in fait?fait[x.id]?'j':'f':''}))),el('p',{textContent:f.length?[`${j} juste${j>1?'s':''}`,f.length-j&&`${f.length-j} à refaire`,q.length-f.length&&`${q.length-f.length} pas encore vue${q.length-f.length>1?'s':''}`].filter(Boolean).join(', ')+'.':'Pas encore commencé. Chaque case est une question.'})),z,...suiteTheme(t.nom),fin());
  montre('theme')
}

/* une série de photos */
// les maladies jamais vues d'abord, puis les moins vues ; la place de la bonne réponse suit un paquet mélangé, jamais la même habitude
function lancer(c,liste){
  const t=melange(liste).sort((a,b)=>(memo.vus[a.id]||0)-(memo.vus[b.id]||0)).slice(0,10);
  let places=[];while(places.length<t.length)places.push(...melange([0,1,2,3]));
  S={c,liste,n:0,l:melange(t).map((m,i)=>{
    const f=melange(m.faux).slice(0,3).map(x=>M[x]);f.splice(places[i],0,m);
    return{m,p:m.photos[Math.random()*m.photos.length|0],choix:f}
  })};
  ouvrirSerie(PHOTO[c].nom,true)
}
function lancerQcm(nom,tirer){S={nom,tirer,n:0,l:tirer().map(x=>({x}))};ouvrirSerie(nom,false)}
// une série est une étape de plus dans l'historique : le « Retour » du téléphone ramène au thème
function ouvrirSerie(nom,photo){if(!history.state?.serie)history.pushState({serie:1},'');$('nomcase').textContent=nom;$('gauche').hidden=!photo;$('jeu').classList.toggle('seul',!photo);$('jeu').classList.toggle('photo',photo);$('avance').replaceChildren(...S.l.map(()=>el('i')));montre('question');poser()}
const bon=q=>q.nom&&(q.quand??true),ruban=()=>[...$('avance').children].forEach((i,n)=>{const q=S.l[n];i.className=q.fini?bon(q)?'j':'f':n===S.n?'ici':''});
// une réponse : sa lettre, son texte
const reponse=(t,n,f)=>{const b=bouton('',f);b.append(el('span',{className:'l',textContent:'ABCD'[n]}),el('span',{textContent:t}));return b};
function poser(){
  const q=S.l[S.n],cote=$('cote');scrollTo(0,0);
  $('ou').textContent=`${S.n+1} / ${S.l.length}`;ruban();
  cote.replaceChildren();
  const titre=el('h2',{className:'q',tabIndex:-1}),ch=el('div',{className:'choix'});
  if(S.c){
    const{m,p}=q,im=$('photo');mettre(im,p);im.alt='Photo à reconnaître';im.style.maxWidth=p.w*2+'px';
    $('credit').textContent='Photo : '+p.cr;
    const s=S.l[S.n+1];if(s)new Image().src=IMG+s.p.f;
    if(m.avant)cote.append(dit(m));titre.textContent="C'est quoi ?";
    q.choix.forEach((x,i)=>ch.append(reponse(x.nom,i,e=>repondre(q,x,ch,e.currentTarget))))
  }else{titre.textContent=q.x.question;q.x.choix.forEach((c,i)=>ch.append(reponse(c,i,e=>repondreQcm(q,i,ch,e.currentTarget))))}
  cote.append(S.c?el('section',{},titre,ch):el('section',{},el('div',{className:'bleu question'},titre),ch));titre.focus({preventScroll:true})
}
const dit=m=>el('p',{className:'dit'},el('b',{textContent:'La personne te dit'}),`«\u00a0${m.dit}\u00a0»`);
// photo : il reste la bonne réponse, et celle qu'on a choisie si elle est fausse. QCM : les quatre restent.
function corriger(ch,b0,bon,tout){
  [...ch.children].forEach(b=>{b.disabled=true;if(b===bon){b.classList.add('bon');b.append(el('em',{textContent:b===b0?'Juste':'La bonne'}))}else if(b===b0){b.classList.add('mal');b.append(el('em',{textContent:'Faux'}))}else if(!tout)b.remove()})
}
function repondreQcm(q,i,ch,b){
  q.nom=i===q.x.bonne;q.pris=i;corriger(ch,b,ch.children[q.x.bonne],true);fait[q.x.id]=q.nom?1:0;garder();
  const f=el('div',{className:'fiche '+(q.nom?'oui':'non'),tabIndex:-1,role:'group'},el('h3',{textContent:q.nom?'Juste':'Faux, c\'était '+'ABCD'[q.x.bonne]}),el('p',{textContent:q.x.explication}));$('cote').append(f);suite(q,f)
}
function repondre(q,x,ch,b){
  q.nom=x===q.m;q.pris=x;corriger(ch,b,ch.children[q.choix.indexOf(q.m)]);
  memo.vus[q.m.id]=(memo.vus[q.m.id]||0)+1;garder();
  $('photo').alt=q.m.nom+'. '+q.m.voir;
  $('credit').replaceChildren('Photo : '+q.p.cr+'. ',el('a',{href:q.p.url,target:'_blank',rel:'noopener',textContent:'Voir la source'}));
  const f=el('div',{className:'fiche',tabIndex:-1,role:'group'},el('h3',{textContent:q.m.nom}),el('p',{},el('b',{textContent:"Ce qu'on voit : "}),q.m.voir));
  $('cote').append(f);
  if(!PHOTO[S.c].deux){f.append(faire(q.m));return finir(q,f)}
  const h=el('h2',{className:'q',textContent:"Tu l'envoies quand chez l'ophtalmo ?"}),c2=el('div',{className:'choix'});
  for(const u in QUAND)c2.append(reponse(QUAND[u],'ABC'.indexOf(u),e=>{
    q.quand=u===q.m.urg;corriger(c2,e.currentTarget,c2.children['ABC'.indexOf(q.m.urg)]);
    const g=el('div',{className:'fiche',tabIndex:-1,role:'group'},faire(q.m));$('cote').append(g);finir(q,g)}));
  if(!q.m.avant)f.append(dit(q.m));$('cote').append(el('section',{},h,c2));vers(f)
}
const faire=m=>el('p',{},el('b',{textContent:'Quoi faire : '}),m.faire);
function vers(e){e.focus({preventScroll:true});const r=$('cote').lastElementChild.getBoundingClientRect();if(r.bottom>innerHeight)scrollBy({top:Math.min(r.bottom-innerHeight+16,$('cote').getBoundingClientRect().top-8),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function finir(q,f){
  const juste=bon(q),r=memo.rate[S.c],i=r.indexOf(q.m.id);
  if(juste&&i>=0)r.splice(i,1);if(!juste&&i<0)r.push(q.m.id);garder();suite(q,f)
}
function suite(q,f){
  const der=S.n===S.l.length-1,s=bouton(der?'Voir le bilan':S.c?'Photo suivante':'Question suivante',()=>{if(der)bilan();else{S.n++;poser()}},'plein');
  $('cote').append(el('div',{className:'pied'},s,souci(q)));q.fini=true;ruban();vers(f)
}
// signaler une erreur : un e-mail tout prêt. La photo y est désignée par son fichier.
const souci=q=>el('a',{className:'souci',textContent:'Signaler une erreur',href:'mailto:opticonversion.bts@gmail.com?subject='+encodeURIComponent('Licence pro, '+(q.x?'question '+q.x.id:'photo '+q.p.f.slice(0,-4)))+'&body='+encodeURIComponent('Ce qui ne va pas : ')});
function bilan(){
  const n=S.l.length,a=S.l.filter(q=>q.nom).length,photo=!!S.c,deux=photo&&PHOTO[S.c].deux;
  $('btitre').textContent=photo?PHOTO[S.c].nom:S.nom;
  const note=(x,y)=>el('b',{},String(x),el('i',{textContent:' / '+y}));
  $('scores').replaceChildren(el('span',{},note(a,n),deux?'noms trouvés':photo?'photos reconnues':'réponses justes'));
  if(deux)$('scores').append(el('span',{},note(S.l.filter(q=>q.quand).length,n),'délais justes'));
  const rates=S.l.filter(q=>!q.nom||q.quand===false),s=S;
  $('suites').replaceChildren(photo?bouton(s.liste.length>n?'10 autres photos':'Recommencer',()=>lancer(s.c,s.liste),'plein'):bouton('Refaire une série',()=>lancerQcm(s.nom,s.tirer),'plein'));
  if(rates.length)$('suites').append(bouton(`Refaire les ratées (${rates.length})`,()=>photo?lancer(s.c,rates.map(q=>q.m)):lancerQcm(s.nom,()=>melange(rates.map(q=>q.x)))));
  $('bandes').replaceChildren(...S.l.map(q=>el('i',{className:bon(q)?'j':'f'})));$('titrevues').textContent=photo?'Tes photos':rates.length?'Tes erreurs':'Aucune erreur dans cette série';
  $('vues').replaceChildren(...(photo?S.l:rates).map(q=>{
    if(q.x)return el('li',{},el('div',{},el('b',{textContent:q.x.question}),el('span',{className:'ko',textContent:'Ta réponse : '+q.x.choix[q.pris]}),el('span',{className:'ok',textContent:'La bonne : '+q.x.choix[q.x.bonne]})));
    const d=el('div',{},el('b',{textContent:q.m.nom}),el('span',{className:q.nom?'ok':'ko',textContent:q.nom?'Reconnue':'Ta réponse : '+q.pris.nom}));
    if(deux)d.append(el('span',{className:q.quand?'ok':'ko',textContent:(q.quand?'Bon délai : ':'Il fallait : ')+QUAND[q.m.urg].toLowerCase()}));
    const im=el('img',{alt:''});mettre(im,q.p);return el('li',{},im,d)
  }));
  window.compter?.(photo?'licence-photos':'licence-qcm',photo?'Licence : série de photos terminée':'Licence : série de QCM terminée');
  montre('bilan');$('btitre').focus({preventScroll:true})
}

/* adresses : #vimoc, #basse-vision, #examen-surprise… Sans rien, ou inconnue : l'accueil de la licence */
let ici=null;
function route(){
  ici=location.hash;const h=ici.slice(1),c=Object.keys(PHOTO).find(c=>slug(PHOTO[c].nom)===h),t=T.find(t=>slug(t.nom)===h);
  c?pagePhoto(c):t?pageQcm(t):h==='examen-surprise'?pageExamen():h==='auteurs-des-photos'?pageAuteurs():location.replace('licence.html')
}
const aller=()=>{route();const h=$('auteurs').hidden?$('ttete').querySelector('h1'):$('atitre');if(h)h.focus({preventScroll:true})};
addEventListener('popstate',aller);
addEventListener('hashchange',()=>{if(location.hash!==ici)aller()});
$('retour').onclick=()=>history.state?.serie?history.back():aller();
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true" style="position:absolute">'+Vignettes.DEFS+'</svg>');
$('cadre').onclick=()=>{$('gphoto').src=$('photo').src;$('gphoto').alt=$('photo').alt;$('grand').showModal()};
$('ferme').onclick=()=>$('grand').close();$('gphoto').onclick=()=>$('grand').close();
addEventListener('keydown',e=>{
  if($('question').hidden||$('grand').open||e.target.tagName==='TEXTAREA'||e.metaKey||e.ctrlKey||e.altKey)return;
  const b=[...document.querySelectorAll('#cote .choix button:not(:disabled)')][+e.key-1];if(b)b.click()
});
route();
window.__licence={S:()=>S,L,Q,T,lancer,lancerQcm,PHOTO,slug};   // pour les tests
}
