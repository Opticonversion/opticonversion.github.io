// LA LAMPE À FENTE (lampe-a-fente.html). Fichier fabriqué par fabriquer-site.mjs : ne pas retoucher à la main.
(() => {
// Le hasard et les bruits, communs à toutes les cuissons (GLSL ES 3.00). Rien n'est tiré d'une photo : tout est calculé.
const GLSL_BRUIT = `
const float PI=3.14159265;
uint hs(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
uint h2(ivec2 p,uint s){return hs(uint(p.x)*374761393u^hs(uint(p.y)*668265263u^hs(s*2246822519u+1u)));}
float f01(uint h){return float(h>>8)/16777216.;}
// bruit lisse, de -1 à 1 ; per : période en x (0 = pas de raccord)
float gnp(vec2 p,uint s,int per){ivec2 I=ivec2(floor(p));vec2 f=p-vec2(I);vec2 w=f*f*f*(f*(f*6.-15.)+10.);
  float g[4];for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1),c=I+o;if(per>0)c.x=((c.x%per)+per)%per;float t=f01(h2(c,s))*2.*PI;g[k]=dot(vec2(cos(t),sin(t)),f-vec2(o));}
  return 1.45*mix(mix(g[0],g[1],w.x),mix(g[2],g[3],w.x),w.y);}
float gn(vec2 p,uint s){return gnp(p,s,0);}
float fbm(vec2 p,uint s,int n){float a=0.,k=.5;for(int i=0;i<n;i++){a+=k*gn(p,s+uint(i)*17u);p=p*2.03+vec2(3.7,-1.9);k*=.5;}return a;}
float fbmp(vec2 p,uint s,int n,int per){float a=0.,k=.5;for(int i=0;i<n;i++){a+=k*gnp(p,s+uint(i)*17u,per);p=p*2.;per*=2;k*=.5;}return a;}
// cellules : distances aux deux plus proches germes, et un nombre propre à la cellule
vec3 wop(vec2 p,uint s,ivec2 per){ivec2 I=ivec2(floor(p));float a=9.,b=9.;uint id=0u;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 c=I+ivec2(i,j),q=c;if(per.x>0)q=((c%per)+per)%per;uint h=h2(q,s),k=hs(h+77u);vec2 g=vec2(c)+vec2(f01(h),f01(k))-p;float d=dot(g,g);if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),f01(hs(id+5u)));}
vec3 wo(vec2 p,uint s){return wop(p,s,ivec2(0));}
float bosse(float x,float s){return exp(-x*x/(2.*s*s));}
`;
const GLSL_SOMMET = `#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Petits outils WebGL2.
const OutilsGL = {
  prog(gl, vs, fs, nom) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const n = gl.createShader(t); gl.shaderSource(n, s); gl.compileShader(n); gl.attachShader(p, n); p["_" + t] = n; }
    gl.linkProgram(p); p.nom = nom; p.lieux = {}; return p;
  },
  // à appeler une fois le programme prêt : dit les erreurs en clair
  verifier(gl, p) {
    if (p.ok) return p;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const j = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map(t => gl.getShaderInfoLog(p["_" + t])).join("\n"); throw new Error("programme « " + p.nom + " » : " + (gl.getProgramInfoLog(p) || "") + "\n" + j); }
    p.ok = true; return p;
  },
  lieu(gl, p, n) { return n in p.lieux ? p.lieux[n] : (p.lieux[n] = gl.getUniformLocation(p, n)); },
  // uniformes : nombre, tableau (2, 3, 4), texture { t }, entier { i }, entier positif { u }, matrice 3×3 (9), tableau de vec4 { v4 }
  mettre(gl, p, o) {
    let n = 0;
    for (const k in o) {
      const v = o[k], l = OutilsGL.lieu(gl, p, k); if (l === null) continue;
      if (typeof v === "number") gl.uniform1f(l, v);
      else if (typeof v === "boolean") gl.uniform1f(l, v ? 1 : 0);
      else if (v.t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(v.vol ? gl.TEXTURE_3D : gl.TEXTURE_2D, v.t); gl.uniform1i(l, n++); }
      else if ("i" in v) gl.uniform1i(l, v.i);
      else if ("u" in v) gl.uniform1ui(l, v.u);
      else if (v.v4) gl.uniform4fv(l, v.v4);
      else if (v.f1) gl.uniform1fv(l, v.f1);
      else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
      else if (v.length === 4) gl.uniform4f(l, v[0], v[1], v[2], v[3]);
      else if (v.length === 9) gl.uniformMatrix3fv(l, false, v);
    }
  },
  // une texture où dessiner. fmt : "8" (RGBA8) ou "16" (RGBA16F) ; prof : avec profondeur
  cible(gl, w, h, { fmt = "8", mip = false, rx = false, ry = false, prof = false, proche = false } = {}) {
    const t = gl.createTexture(), X = gl.TEXTURE_2D; gl.bindTexture(X, t);
    const n = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1; gl.texStorage2D(X, n, fmt === "16" ? gl.RGBA16F : gl.RGBA8, w, h);
    gl.texParameteri(X, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : proche ? gl.NEAREST : gl.LINEAR); gl.texParameteri(X, gl.TEXTURE_MAG_FILTER, proche ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(X, gl.TEXTURE_WRAP_S, rx === "miroir" ? gl.MIRRORED_REPEAT : rx ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(X, gl.TEXTURE_WRAP_T, ry ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, X, t, 0); let d = null;
    if (prof) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    return { t, f, w, h, mip, d };
  },
  jeter(gl, c) { if (!c) return; gl.deleteTexture(c.t); gl.deleteFramebuffer(c.f); if (c.d) gl.deleteRenderbuffer(c.d); },
  // dessine un plein écran dans la cible (ou à l'écran si c est nul)
  plein(gl, p, c, o, vue) { OutilsGL.verifier(gl, p); gl.bindFramebuffer(gl.FRAMEBUFFER, c ? c.f : null); gl.viewport(0, 0, c ? c.w : vue[0], c ? c.h : vue[1]); gl.useProgram(p); OutilsGL.mettre(gl, p, o); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  mips(gl, c) { gl.bindTexture(gl.TEXTURE_2D, c.t); gl.generateMipmap(gl.TEXTURE_2D); }
};

// L'iris, fibre par fibre. Image « déroulée » : de gauche à droite le tour de l'iris, de bas en haut du bord de la pupille (0) à la racine (1).
// Sortie : couleur (racine carrée de la lumière renvoyée) et relief (alpha, 0 à 1 pour 0 à 0,35 mm).
const IRIS = { L: 4096, H: 768, RP: 1.8, RR: 6.0, RELIEF: .35 };
const FIBRE_V = `#version 300 es
precision highp float;precision highp int;
uniform int uCouche,uSeg,uNC,uTotal;uniform float uDec;uniform uint uGr;uniform vec4 uCry[48];uniform float uOnde;
out vec2 vT;out vec4 vP;out float vW;
${GLSL_BRUIT}
float al(int i,int k){return f01(h2(ivec2(i,k),uGr*977u+uint(uCouche)*131u));}
float coll(float th){return .30+.034*gnp(vec2(th*9.,.5),uGr+3u,9)+.024*gnp(vec2(th*27.,1.5),uGr+4u,27);}
float R(float y){return mix(${IRIS.RP.toFixed(2)},${IRIS.RR.toFixed(2)},y);}
// les fibres s'écartent autour des cryptes
float ecarte(float a,float y){float s=0.;for(int i=0;i<uNC;i++){vec4 c=uCry[i];float d=a-c.x;d-=floor(d+.5);float e=exp(-pow((y-c.y)/c.w,2.)*1.4);if(e<.02)continue;s+=(d<0.?-1.:1.)*c.z*e*exp(-abs(d)/(1.7*c.z));}return s;}
vec2 chemin(int i,float t){
  float a=al(i,1),b=al(i,2),d=al(i,3),e=al(i,4),y,th;
  if(uCouche==3){float l=mix(.020,.075,b);th=a+(t-.5)*l;y=coll(th)+(d-.42)*.070+.010*sin(t*6.283*(1.+floor(e*2.))+e*40.)+.012*gn(vec2(t*4.,float(i)*1.7),uGr+9u);return vec2(th,y);}
  float cc=coll(a),y0=0.,y1=1.;
  if(uCouche==0){y0=-.02;y1=1.02;}
  if(uCouche==1||uCouche==4){y0=cc-.045+.12*d*d;y1=uCouche==4?1.03:mix(.72,1.03,sqrt(e));}
  if(uCouche==2){y0=.002+.05*d*d;y1=cc+mix(-.12,.04,e);}
  y=mix(y0,y1,t);
  float f=uCouche==2?.45:1.;
  // le courant commun à toutes les fibres voisines, puis l'écart propre à chacune
  th=a+uOnde*f*(.0095*gnp(vec2(a*15.,y*1.7),uGr+5u,15)+.0034*gnp(vec2(a*55.,y*3.6),uGr+6u,55)+(uCouche==1?.0024:uCouche==4?.0014:.0020)*gn(vec2(y*5.5,float(i)*1.37),uGr+7u+uint(uCouche)));
  // les fibres se regroupent en pointes à la collerette
  if(uCouche==1){float k=38.,m=(floor(a*k+.5)+.35*gnp(vec2(floor(a*k+.5)*1.7,3.3),uGr+8u,0))/k-a;m-=floor(m+.5);th+=m*.55*exp(-pow((y-cc)/.10,2.));}
  th+=ecarte(a,y)*(uCouche==0?.22:1.);
  return vec2(th,y);
}
void main(){
  int i=gl_InstanceID,k=gl_VertexID;float c=float(k&1)*2.-1.,t=float(k>>1)/float(uSeg);
  vec2 p=chemin(i,t),q=chemin(i,t+.012),L=vec2(6.2832,4.2);vec2 g=vec2((q.x-p.x)*6.2832*R(p.y),(q.y-p.y)*4.2);g=normalize(g+vec2(1e-6));vec2 n=vec2(-g.y,g.x);
  float b=al(i,5),d=(float(i)+.5*al(i,6))/float(uTotal),e=al(i,7),w,h,cl;
  if(uCouche==0){w=mix(.008,.020,b*b);h=mix(.05,.32,d);cl=mix(.26,.62,e);}
  else if(uCouche==1){w=mix(.009,.034,b*b*b)*(.75+.5*sin(3.14*t));h=mix(.32,.66,d);cl=mix(.50,1.,e);}
  else if(uCouche==2){w=mix(.007,.017,b*b);h=mix(.24,.42,d);cl=mix(.44,.84,e);}
  else if(uCouche==3){w=mix(.012,.036,b*b);h=mix(.44,.58,d);cl=mix(.55,.86,e);}
  else{w=mix(.020,.036,b)*(.8+.4*t);h=mix(.52,.72,d);cl=mix(.74,1.,e);}
  float bout=smoothstep(0.,.10,t)*smoothstep(1.,.88,t);if(uCouche==0||uCouche==2)bout=1.;
  h*=mix(.70,1.,bout);w*=mix(.45,1.,bout);
  float wm=max(w,.0145);
  p+=n*c*wm*vec2(1./(6.2832*R(p.y)),1./4.2);
  vT=vec2(c,t);vP=vec4(h,cl,al(i,8),w/wm*mix(.35,1.,bout));vW=w;gl_Position=vec4((p.x+uDec)*2.-1.,p.y*2.-1.,0.,1.);
}`;
const FIBRE_F = `#version 300 es
precision highp float;precision highp int;in vec2 vT;in vec4 vP;in float vW;out vec4 S;
${GLSL_BRUIT}
void main(){float r=1.-vT.x*vT.x,g=gn(vec2(vT.x*1.6+vP.z*91.,vT.y*38.),3u),h=vP.x+vW*1.1*(sqrt(max(r,0.))-.5);S=vec4(h,vP.y*(.60+.40*r)*(1.+.16*g),vP.z,vP.w*.92*smoothstep(0.,mix(1.,.55,clamp((vW-.010)/.02,0.,1.)),r));}`;
const FINIR_IRIS = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;uniform sampler2D tF;uniform uint uGr;
uniform float uCouv,uAnneau,uTaches,uSillons;uniform vec3 uFond,uClair,uPig,uPigClair;
${GLSL_BRUIT}
float coll(float th){return .30+.034*gnp(vec2(th*9.,.5),uGr+3u,9)+.024*gnp(vec2(th*27.,1.5),uGr+4u,27);}
void main(){
  float th=u.x,y=u.y,r=mix(${IRIS.RP.toFixed(2)},${IRIS.RR.toFixed(2)},y);
  vec4 f0=textureLod(tF,u,0.),f1=textureLod(tF,u,1.4),g=textureLod(tF,u,2.8),k=textureLod(tF,u,5.),f=f0*.45+f1*.33+g*.22;
  float cc=coll(th),n1=fbmp(vec2(th*40.,y*7.),uGr+21u,4,40),n2=fbmp(vec2(th*170.,y*27.),uGr+22u,3,170),n3=gnp(vec2(th*1100.,y*175.),uGr+23u,1100);
  // le relief des fibres ; entre elles on voit plus profond
  float h=f.r,trou=smoothstep(.34,.16,g.r)*smoothstep(.04,.12,y);
  // la partie qui touche la pupille est un peu plus basse que le reste : la collerette est une petite marche, à bord irrégulier
  float dc=y-cc+.05*n2+.03*n1,marche=smoothstep(-.035,.012,dc);h+=mix(-.07,.05,marche)+.05*bosse(dc,.035);
  // la couche de surface : un velours pigmenté, épais sur un iris marron, absent sur un iris bleu
  float cv=clamp(uCouv*(1.-.92*trou)*(.86+.30*n1)-.10*(1.-marche)*uCouv,0.,1.);
  float vel=.50+.12*n1+.12*n2+.020*n3+.34*(g.r-k.r)+mix(-.07,.05,marche)+.07*bosse(dc,.045);
  h=mix(h,vel+.16*(f.r-g.r),cv*.90);
  // le bord de la pupille s'amincit
  h-=.14*smoothstep(.09,.0,y);
  // les sillons de contraction : des arcs incomplets
  float si=0.;for(int i=0;i<5;i++){float yk=.50+.105*float(i)+.020*gnp(vec2(th*4.,float(i)*3.1),uGr+31u,4)+.006*gnp(vec2(th*31.,float(i)*1.7),uGr+32u,31),m=smoothstep(-.10,.50,gnp(vec2(th*3.,float(i)*7.7),uGr+33u,3)+.10);si+=m*(bosse(y-yk,.011)+.35*bosse(y-yk,.026));h+=m*uSillons*.05*bosse(y-yk-.032,.018);}
  h-=uSillons*.13*si;
  // la couleur : le fond sombre vu entre les fibres, les fibres claires, puis le pigment par-dessus
  float cl=(.42*f0.g+.33*f1.g+.25*g.g)*(.50+.50*smoothstep(.06,.55,f.r));cl*=1.-.60*trou;cl+=.05*n2+.03*n1;
  vec3 a=mix(uFond,uClair,clamp(cl,0.,1.));
  float an=uAnneau*smoothstep(cc+.20,cc-.10,y+.08*n1+.07*n2);                        // l'anneau de pigment autour de la pupille
  float pi_=clamp(cv+an*(1.-cv),0.,1.);vec3 pg=mix(uPig,uPigClair,clamp(.34+.55*(f.g-.45)+.40*n1+.34*n2+.05*n3+.95*(h-.52),0.,1.));
  a=mix(a,pg,pi_*.94);
  // des taches de pigment
  {vec3 c=wop(vec2(th*30.,y*5.2),uGr+41u,ivec2(30,64));float ta=step(c.z,uTaches)*smoothstep(.25,.13,c.x+.16*n2+.08*n1);a=mix(a,uPig*1.3,ta*.75);h+=.04*ta;}
  // la racine s'assombrit, le limbe la cache
  a*=mix(1.,.62,smoothstep(.84,1.,y));
  // le liseré brun de la pupille : de petits festons irréguliers
  {float d=.013+.0045*sin(th*6.2832*62.+5.*gnp(vec2(th*17.,2.),uGr+51u,17))+.008*gnp(vec2(th*41.,3.),uGr+52u,41),e=smoothstep(d+.007,d-.007,y);a=mix(a,vec3(.036,.018,.011),e);h=mix(h,.34,e);}
  a*=1.-.35*si*uSillons;
  S=vec4(sqrt(clamp(a,0.,1.)),clamp(h,0.,1.));
}`;
// Les couleurs d'iris : fond (vu entre les fibres), fibres, pigment ; lumière renvoyée, en linéaire.
const IRIS_TYPES = {
  marron:  { couv: .95, anneau: .55, taches: .03, sillons: 1.0, onde: .8, fond: [.020, .010, .006], clair: [.26, .15, .08], pig: [.060, .025, .010], pigClair: [.270, .130, .052], cryptes: 11 },
  noisette:{ couv: .52, anneau: .85, taches: .07, sillons: .8, onde: 1.0, fond: [.030, .022, .012], clair: [.34, .27, .15], pig: [.105, .048, .016], pigClair: [.360, .200, .075], cryptes: 15 },
  vert:    { couv: .16, anneau: .70, taches: .05, sillons: .6, onde: 1.1, fond: [.030, .032, .024], clair: [.36, .37, .25], pig: [.150, .080, .025], pigClair: [.400, .250, .095], cryptes: 18 },
  bleu:    { couv: .03, anneau: .16, taches: .03, sillons: .5, onde: 1.2, fond: [.022, .032, .046], clair: [.355, .495, .635], pig: [.200, .130, .060], pigClair: [.420, .320, .180], cryptes: 20 },
  gris:    { couv: .05, anneau: .30, taches: .04, sillons: .6, onde: 1.1, fond: [.032, .038, .046], clair: [.48, .52, .54], pig: [.200, .130, .060], pigClair: [.420, .320, .180], cryptes: 16 }
};
function cuireIris(gl, P, type, graine, taille) {
  const o = IRIS_TYPES[type], L = taille ? taille[0] : IRIS.L, H = taille ? taille[1] : IRIS.H, G = OutilsGL;
  P.fibre = P.fibre || G.prog(gl, FIBRE_V, FIBRE_F, "fibres"); P.finir = P.finir || G.prog(gl, GLSL_SOMMET, FINIR_IRIS, "iris"); G.verifier(gl, P.fibre); G.verifier(gl, P.finir);
  // les cryptes : quelques grandes contre la collerette, des petites près de la racine
  let s = graine * 9301 + 49297; const al = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, cry = new Float32Array(48 * 4); let n = 0;
  for (let i = 0; i < o.cryptes; i++) { const gr = al() < .55; cry.set([al(), gr ? .33 + .16 * al() : .74 + .2 * al(), (gr ? .0055 + .011 * al() * al() : .003 + .004 * al()), gr ? .055 + .085 * al() : .03 + .03 * al()], 4 * n++); }
  const A = G.cible(gl, L, H, { mip: true, rx: true });
  gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, L, H); gl.clearColor(.03, .05, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.useProgram(P.fibre);
  for (const [c, nb, seg] of [[0, 2600, 30], [2, 1300, 14], [1, 1500, 40], [3, 46, 20], [4, 70, 40]]) for (const d of [-1, 0, 1]) { G.mettre(gl, P.fibre, { uCouche: { i: c }, uSeg: { i: seg }, uNC: { i: n }, uTotal: { i: nb }, uDec: d, uGr: { u: graine }, uCry: { v4: cry }, uOnde: o.onde }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (seg + 1), nb); }
  gl.disable(gl.BLEND); G.mips(gl, A);
  const B = G.cible(gl, L, H, { mip: true, rx: true });
  G.plein(gl, P.finir, B, { tF: A, uGr: { u: graine }, uCouv: o.couv, uAnneau: o.anneau, uTaches: o.taches, uSillons: o.sillons, uFond: o.fond, uClair: o.clair, uPig: o.pig, uPigClair: o.pigClair });
  G.mips(gl, B); G.jeter(gl, A); return B;
}

// Les autres matières de l'œil : grain, cellules, points, vaisseaux, limbe, peau. Toutes calculées au chargement, aucune image.
function aleatoire(g) { let s = (g * 9301 + 49297) >>> 0; const f = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; let x = s; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; return (x >>> 0) / 4294967296; }; f.n = () => (f() + f() + f() + f() - 2) * .87; return f; }

// ---------- le grain (raccordable) : R nuages, G grain fin, B petits points clairs, A grands nuages
const CUIRE_BRUIT = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;
${GLSL_BRUIT}
float pf(vec2 p,uint s,int n,int per){float a=0.,k=.5;for(int i=0;i<n;i++){ivec2 I=ivec2(floor(p));vec2 f=p-vec2(I),w=f*f*f*(f*(f*6.-15.)+10.);float g[4];for(int q=0;q<4;q++){ivec2 o=ivec2(q&1,q>>1),c=(I+o)%per;float t=f01(h2(c,s+uint(i)*17u))*2.*PI;g[q]=dot(vec2(cos(t),sin(t)),f-vec2(o));}a+=k*1.45*mix(mix(g[0],g[1],w.x),mix(g[2],g[3],w.x),w.y);p*=2.;per*=2;k*=.5;}return a;}
void main(){vec3 c=wop(u*64.,7u,ivec2(64));float p=step(c.z,.34)*exp(-c.x*c.x/.012)*(.3+.7*fract(c.z*91.));
 S=vec4(.5+.62*pf(u*8.,1u,5,8),.5+.55*pf(u*96.,2u,2,96),p,.5+.62*pf(u*3.,3u,4,3));}`;
// ---------- l'endothélium (raccordable, 64 cellules de côté) : R distance au bord de la cellule, G clarté propre à la cellule, B rang de la cellule
const CUIRE_ENDO = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;
${GLSL_BRUIT}
void main(){vec2 p=u*vec2(64.,64.);ivec2 I=ivec2(floor(p));float a=9.,b=9.;uint id=0u;vec2 ga=vec2(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ivec2 c=I+ivec2(i,j),q=((c%64)+64)%64;uint h=h2(q,11u),k=hs(h+77u);vec2 g=vec2(c)+vec2(.5+.5*float(c.y&1),.5)+.66*(vec2(f01(h),f01(k))-.5)-p;float d=dot(g,g);if(d<a){b=a;a=d;id=h;ga=g;}else if(d<b)b=d;}
 float e=(b-a)/(2.*max(.2,sqrt(b)));S=vec4(clamp(e*2.2,0.,1.),f01(hs(id+5u)),f01(hs(id+9u)),1.);}`;
// ---------- des points semés (raccordables) : R profil du point, G rang (0 = le premier à paraître), B et A : une seconde semaille, plus grosse et irrégulière
const CUIRE_POINTS = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;
${GLSL_BRUIT}
void main(){vec3 a=wop(u*48.+.18*vec2(gn(u*160.,3u),gn(u*160.+9.,3u)),21u,ivec2(48)),b=wop(u*20.+.30*vec2(gn(u*70.,5u),gn(u*70.+9.,5u)),23u,ivec2(20));
 float ra=.16+.14*fract(a.z*37.),rb=.18+.16*fract(b.z*41.);S=vec4(smoothstep(ra,ra*.35,a.x),a.z,smoothstep(rb,rb*.45,b.x),b.z);}`;

// ---------- des vaisseaux : des segments larges dont la valeur baisse de 1 (au milieu) à 0 (à trois fois la demi-largeur)
// (vS et vR sont les mêmes aux quatre coins ; on n'écrit pas « flat », qui a fait perdre le dessin à Safari 18.3)
const VAISSEAU_V = `#version 300 es
precision highp float;layout(location=0) in vec4 aP;layout(location=1) in vec4 aQ;uniform vec4 uCadre;uniform float uK;out vec2 vP;out vec4 vS,vR;
void main(){vec2 a=aP.xy,b=aP.zw,d=b-a;float l=max(length(d),1e-5);d/=l;vec2 n=vec2(-d.y,d.x);float m=max(aQ.x,aQ.y)*uK;vec2 c=vec2((gl_VertexID&1)==0?-1.:1.,gl_VertexID<2?-1.:1.);
 vec2 p=(c.x<0.?a-d*m:b+d*m)+n*c.y*m;vP=p;vS=aP;vR=aQ;gl_Position=vec4((p-uCadre.xy)/(uCadre.zw-uCadre.xy)*2.-1.,0.,1.);}`;
const VAISSEAU_F = `#version 300 es
precision highp float;in vec2 vP;in vec4 vS,vR;uniform float uK;uniform int uMode;out vec4 S;
void main(){vec2 d=vS.zw-vS.xy,q=vP-vS.xy;float t=clamp(dot(q,d)/max(dot(d,d),1e-9),0.,1.),w=mix(vR.x,vR.y,t)*uK,v=1.-length(q-d*t)/w;if(v<=0.)discard;
 int c=int(vR.z+.5);if(uMode==1){S=c==0?vec4(v,0.,0.,0.):vec4(0.,v,vR.w,0.);}else S=c==0?vec4(v,0.,0.,0.):c==1?vec4(0.,v,0.,0.):c==2?vec4(0.,0.,v,0.):vec4(0.,0.,0.,v);}`;
const VK = 3;
function peindreVaisseaux(gl, P, c, seg, cadre, mode) {
  const G = OutilsGL; P.vais = P.vais || G.prog(gl, VAISSEAU_V, VAISSEAU_F, "vaisseaux"); G.verifier(gl, P.vais);
  const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(seg), gl.STATIC_DRAW);
  for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, 16 * i); gl.vertexAttribDivisor(i, 1); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.viewport(0, 0, c.w, c.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(P.vais);
  G.mettre(gl, P.vais, { uCadre: cadre, uK: VK, uMode: { i: mode } }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, seg.length / 8);
  gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.bindVertexArray(P.vide); gl.deleteBuffer(b); gl.deleteVertexArray(va); G.mips(gl, c);
}
// Le blanc de l'œil, déroulé autour du sommet : distances en mm le long du globe. Le limbe est un cercle de 6,18 mm.
const CADRE_BLANC = [-20, -13, 20, 13], LIMBE_ARC = 6.18;
function cuireVaisseaux(gl, P, graine, taille = [3072, 2000]) {
  const al = aleatoire(graine), seg = [], pousser = (x, y, X, Y, w, W, c) => seg.push(x, y, X, Y, w, W, c, 0);
  // un vaisseau avance vers le limbe en serpentant ; il se divise, s'amincit, et s'arrête avant le bord de la cornée
  const marche = (x, y, dir, w, long, canal, tord, attire, prof) => {
    let v = 0, l = 0; const pas = canal === 2 ? .10 : .13, lib = al(); let mx = x, my = y;
    while (l < long && w > .0022) {
      const r = Math.hypot(x, y), vers = Math.atan2(-y, -x); let e = vers - dir; e = Math.atan2(Math.sin(e), Math.cos(e)); v = v * .80 + tord * al.n() * .55 + attire * e * .10; dir += v * Math.min(1, pas / .1);
      const X = x + Math.cos(dir) * pas, Y = y + Math.sin(dir) * pas, W = w * (1 - (canal === 2 ? .012 : .006) * (1 + lib)); if (Math.hypot(X, Y) < LIMBE_ARC + (canal === 0 ? 1.5 + lib : .15 + .5 * lib)) { if (canal !== 0 && r < 7.2) { dir += (al() < .5 ? 1 : -1) * 1.2; if (Math.hypot(X, Y) < LIMBE_ARC + .1) return; } else return; }
      if (Math.abs(X) > 21 || Math.abs(Y) > 14) return; { const nx = (x + X) / 2, ny = (y + Y) / 2, cx = .25 * mx + .5 * x + .25 * nx, cy = .25 * my + .5 * y + .25 * ny; pousser(mx, my, cx, cy, w, w, canal); pousser(cx, cy, nx, ny, w, W, canal); mx = nx; my = ny; } x = X; y = Y; w = W; l += pas;
      if (prof < 4 && al() < (canal === 2 ? .035 : .030)) { const s = al() < .5 ? -1 : 1, q = .55 + .28 * al(); marche(x, y, dir + s * (.35 + .6 * al()), w * q, (long - l) * (.4 + .6 * al()), canal === 0 && al() < .5 ? 1 : canal, tord * 1.15, attire * .8, prof + 1); w *= Math.sqrt(1 - q * q * .55); dir -= s * .15; }
    }
  };
  // les gros vaisseaux profonds : ils sortent en face des muscles (nez, tempe, haut, bas)
  for (const [a, n] of [[0, 3], [Math.PI, 3], [Math.PI / 2, 3], [-Math.PI / 2, 3]]) for (let i = 0; i < n; i++) { const t = a + (i - 1) * .22 + .12 * al.n(), r = 15 + 3 * al(); marche(Math.cos(t) * r, Math.sin(t) * r * .82, t + Math.PI + .2 * al.n(), .050 + .035 * al(), 14, 0, .10, .5, 0); }
  // les vaisseaux de la conjonctive : nombreux près des coins, tortueux
  for (let i = 0; i < 74; i++) { const c = al(), t = c < .38 ? .75 * al.n() : c < .76 ? Math.PI + .75 * al.n() : al() * 6.283, r = 9.5 + 9 * al(); marche(Math.cos(t) * r, Math.sin(t) * r * .8, t + Math.PI + .7 * al.n(), .014 + .026 * al() * al(), 5 + 9 * al(), 1, .34, .55, 0); }
  // le réseau fin : partout, dans tous les sens, plus serré près du limbe
  for (let i = 0; i < 1500; i++) { const t = al() * 6.283, r = LIMBE_ARC + .3 + 12.5 * Math.pow(al(), 1.35); marche(Math.cos(t) * r, Math.sin(t) * r * .85, al() * 6.283, .0062 + .0060 * al(), .8 + 2.6 * al(), 2, .50, .12, 2); }
  const c = OutilsGL.cible(gl, taille[0], taille[1], { mip: true }); peindreVaisseaux(gl, P, c, seg, CADRE_BLANC, 0); c.nb = seg.length / 8; return c;
}
// Le bord de la cornée, déroulé : à l'horizontale le tour (un tour complet), à la verticale la distance au centre, de 2,6 à 7,4 mm (sur la cornée, vue de face).
// R : petites boucles du limbe ; G : vaisseaux qui entrent dans la cornée ; B : à quel moment ils poussent (0 au limbe, 1 au bout) ; A : palissades de Vogt
const CADRE_LIMBE = [0, 2.6, 1, 7.4];
function cuireLimbe(gl, P, graine, taille = [4096, 512]) {
  const al = aleatoire(graine + 101), seg = [], T = 6.2832 * 6;   // on peint en mm déroulés au rayon 6
  const pousser = (x, y, X, Y, w, W, c, q) => { for (const d of [0, -T, T]) { if (d && Math.min(x, X) + d > T + .5 || d && Math.max(x, X) + d < -.5) continue; seg.push(x + d, y, X + d, Y, w, W, c, q); } };
  // les anses : des épingles à cheveux serrées, tournées vers le centre, plus longues en haut et en bas
  for (let x = 0; x < T; x += .055 + .10 * al()) { const a = x / 6, haut = Math.abs(Math.sin(a)), long = (.30 + .75 * al()) * (.6 + .75 * haut), y0 = 6.55 + .35 * al(), y1 = y0 - long, w = .0050 + .0045 * al(), la = .022 + .035 * al(); let px = x, py = y0; const n = 9; for (let i = 1; i <= n; i++) { const t = i / n, X = x + la * Math.sin(t * 3.14) * (t < .5 ? 1 : 1) + .02 * al.n() + (t > .5 ? la * (t - .5) : 0), Y = t < .5 ? y0 - long * t * 2 : y1 + long * (t - .5) * 2 * .8; pousser(px, py, X, Y, w, w, 0, 0); px = X; py = Y; } if (al() < .55) { let q = x, r = y0; const d = al() < .5 ? -1 : 1; for (let i = 0; i < 6; i++) { const X = q + d * (.05 + .05 * al()), Y = r + .05 * al.n() + .03; pousser(q, r, X, Y, w * 1.2, w * 1.2, 0, 0); q = X; r = Y; } } }
  // les néovaisseaux : ils partent du limbe, avancent vers le centre en se divisant
  const marche = (x, y, dir, w, l, prof) => { let v = 0; while (l < 1 && w > .0035) { v = v * .78 + .24 * al.n(); let e = -Math.PI / 2 - dir; dir += v + e * .07; const p = .07, X = x + Math.cos(dir) * p, Y = y + Math.sin(dir) * p; if (Y < 2.7) return; const L = l + p / 3; pousser(x, y, X, Y, w, w * .992, 1, Math.min(1, L)); x = X; y = Y; l = L; w *= .992; if (prof < 5 && al() < .075) { const s = al() < .5 ? -1 : 1; marche(x, y, dir + s * (.4 + .5 * al()), w * .72, l, prof + 1); dir -= s * .18; } } };
  for (let i = 0; i < 92; i++) marche(al() * T, 6.25 + .1 * al(), -Math.PI / 2 + .5 * al.n(), .009 + .009 * al(), 0, 0);
  const c = OutilsGL.cible(gl, taille[0], taille[1], { mip: true, rx: true }); peindreVaisseaux(gl, P, c, seg, [0, CADRE_LIMBE[1], T, CADRE_LIMBE[3]], 1); c.nb = seg.length / 8; return c;
}

// ---------- la peau des paupières, déroulée le long du bord : à l'horizontale 60 mm le long de la paupière, à la verticale la distance au bord (D = 20 t², donc très fin près du bord)
// Sortie : couleur (racine carrée de la lumière renvoyée, creux compris) et relief (alpha : 0,5 = plat, 1 = +0,08 mm)
const PEAU = { S: 60, D: 20 };
const CUIRE_PEAU = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;uniform float uHaut,uRides,uCerne,uGras,uPli,uRousseur,uRouge,uCils,uCroutes;uniform uint uGr;uniform vec3 uPeau,uCil;
${GLSL_BRUIT}
vec3 teinte(vec3 c,float m,float h){return c*exp(-m*vec3(.42,.72,1.10)-h*vec3(.10,.82,.62));}
float g1(vec2 p,uint s){return gn(p,s+uGr*131u);}
float fb(vec2 p,uint s,int n){return fbm(p,s+uGr*131u,n);}
// plis fins le long de la paupière, plis obliques qui les croisent, quadrillage de la peau, pores
float relief(float s,float D,float paup){
  float w=g1(vec2(s*.33,D*.55),1u)*.9,w2=g1(vec2(s*.9,D*1.4),2u)*.35,r=0.;
  float a=g1(vec2(s*.30+w*.3,D*2.6+w*1.6+w2),3u),b=g1(vec2(s*.55+5.,D*5.2+w*2.2+w2*2.),4u),c=g1(vec2(s*.9-3.,D*9.5+w*3.+w2*3.),5u);
  r-=paup*uRides*(.050*pow(1.-abs(a),7.)+.034*pow(1.-abs(b),6.)+.018*pow(1.-abs(c),5.));
  float p=s*.82+D*.57,q=-s*.57+D*.82;r-=(.020*pow(1.-abs(g1(vec2(p*.8+w,q*4.1+w2*2.),6u)),6.)+.020*pow(1.-abs(g1(vec2(p*4.1+w2*2.,q*.8-w),7u)),6.))*(.55+.45*paup)*(.6+.4*uRides);
  vec3 v=wo(vec2(s*(1.9+.5*(1.-paup))+w*1.2,D*3.+w2*1.5),8u+uGr);r-=.024*exp(-(v.y-v.x)/.085);r+=.010*(v.z-.5);
  v=wo(vec2(s*4.6+w,D*6.4),9u+uGr);r-=.010*exp(-(v.y-v.x)/.11);
  v=wo(vec2(s*1.55+9.,D*1.55),10u+uGr);r-=(1.-.85*paup)*.045*bosse(v.x/1.55,.055+.05*v.z);
  v=wo(vec2(s*11.+w,D*14.),12u+uGr);r-=.0042*exp(-(v.y-v.x)/.14);
  return r+.0045*g1(vec2(s,D)*8.,11u)+.0028*g1(vec2(s,D)*19.,12u)+.0016*g1(vec2(s,D)*44.,13u);}
void main(){
  float s=(u.x-.5)*${PEAU.S.toFixed(1)},D=${PEAU.D.toFixed(1)}*u.y*u.y,g=uHaut>.5?1.:-1.;vec2 q=vec2(s,D*g+uHaut*40.);
  float coin=smoothstep(-14.3,-12.4,s)*smoothstep(13.8,11.7,s);                       // 1 le long de la fente, 0 aux deux coins
  float bord=uHaut>.5?.42:1.02*(.45+.55*smoothstep(-14.4,-9.9,s)*smoothstep(13.9,8.8,s)),t=D-bord,paup=smoothstep(9.,3.8,D)*smoothstep(15.6,12.4,s)*mix(1.,.55,smoothstep(-12.8,-16.,s));
  float a=fb(q*.34,50u,3),b=fb(q*1.7,53u,3),c=fb(q*6.5,56u,3),e=fb(q*.55+7.,59u,3),f=fb(q*2.6,62u,3);
  float m=.24*a+.13*b+.13*c,h=(.30*e+.16*f+.10*c)*uRouge;
  if(uRousseur>0.){vec3 w=wo(q*.92,66u+uGr);if(w.z<uRousseur*.8)m+=.55*(.4+w.z)*smoothstep(.24+.16*w.z,.05,w.x+.05*g1(q*5.,67u));w=wo(q*2.1+4.,68u+uGr);if(w.z<uRousseur*.5)m+=.4*smoothstep(.2,.06,w.x);}
  float re=relief(s+uHaut*40.,D,paup),ao=1.;vec3 C=teinte(uPeau,m,h);
  if(uHaut>.5){
    float pl=.42+uPli*(.40+.60*pow(max(0.,sin(PI*clamp(.04+.94*(s+14.4)/28.3,0.,1.))),.75))+.07*sin(s*.9+float(uGr))+.06*g1(vec2(s*.8,3.3),40u),F=D-pl,vif=smoothstep(-17.6,-11.4,s)*smoothstep(13.7,9.4,s)*(.86+.2*g1(vec2(s*.6,1.1),41u));
    C=teinte(C,.10*uCerne*smoothstep(3.5,.5,t),coin*.42*uRouge*smoothstep(1.3,0.,t)+.06);
    if(F>0.){ao*=1.-.34*vif*smoothstep(.75,0.,F);C=teinte(C,.12*uCerne*smoothstep(2.2,0.,F),.22*vif*smoothstep(.8,0.,F));}
    else ao*=1.-vif*(.56*exp(F/.12)+.24*exp(F/.46)+.10*exp(F/1.6));
    float F2=F-2.1-.35*sin(s*.33+1.);ao*=1.-.13*vif*uRides*bosse(F2,.09);re-=.05*vif*exp(-abs(F)/.10);
  }else{
    float vif=smoothstep(-14.9,-11.,s)*smoothstep(13.9,9.4,s);
    float k1=t-(4.35+.55*sin(s*.23+2.)+.10*g1(vec2(s*.34,1.7),80u));ao*=1.-.20*vif*bosse(k1,.24)-.10*vif*bosse(k1,.80);
    float k2=t-(2.0+.03*s+.3*g1(vec2(s*.45,5.7),81u));ao*=1.-.13*uRides*vif*bosse(k2,.09);
    float ce=uCerne*bosse(t-5.2,2.1)*(.55+.45*smoothstep(-6.,9.,s));C=teinte(C,.34*ce,.30*ce+coin*(.34*uRouge*smoothstep(1.2,0.,t)+.10*smoothstep(3.,0.,t)));
  }
  // le bord de la paupière : rose, mouillé, avec les orifices des glandes de Meibomius
  if(D<bord*1.25){
    float k=D/bord,n=fb(vec2(s*2.2,k*1.5),90u,3);vec3 M=uHaut>.5?vec3(.392,.089,.069):vec3(.658,.231,.184);M*=mix(vec3(1.),uPeau/vec3(.687,.371,.250),.45);
    vec3 r=mix(M,uPeau,.16+.42*k);r=teinte(r,.06*fb(vec2(s*3.1,k*2.),93u,2),.30*n+.16*fb(vec2(s*6.,k*4.),92u,2)+.34*smoothstep(.40,0.,k)-.14*bosse(k-.60+.06*n,.15));
    // de tout petits vaisseaux, en travers du bord
    r=teinte(r,0.,.55*pow(1.-abs(g1(vec2(s*7.+.8*n,k*1.6),95u)),9.)*smoothstep(1.,.3,k)+.3*pow(1.-abs(g1(vec2(s*3.,k*5.+n),96u)),8.));
    float ce=s*1.15+.22*g1(vec2(s*.7,0.),91u),ci=floor(ce);vec2 oc=vec2((ce-ci-.5)/1.15,(k-.60)*bord+.05*(f01(h2(ivec2(int(ci),9),uGr))-.5));float od=length(oc*vec2(1.,1.15)),pr=step(.12,f01(h2(ivec2(int(ci),5),uGr)));
    r=mix(r,r*.50+vec3(.02,.006,.004),pr*bosse(od,.042));r+=pr*vec3(.075,.060,.042)*bosse(od-.085,.026);re+=pr*(.012*bosse(od-.085,.03)-.020*bosse(od,.035));
    float mm=coin*smoothstep(1.22,.80,k+.12*n);C=mix(C,r,mm);re=mix(re,re*.25+.004*g1(vec2(s*9.,D*9.),97u),mm*.8);ao=mix(ao,(uHaut>.5?.62+.3*k:.86+.14*k),mm);
  }
  // la racine des cils : une ligne un peu plus sombre
  {float z=uHaut>.5?bosse(D-.54,.24):bosse(D-bord-.16,.20)*.55;C=mix(C,mix(uCil,C,.25),.62*z*coin*(.62+.38*g1(vec2(s*2.6,4.),61u))*min(1.,uCils));}
  // des pellicules au pied des cils (blépharite)
  if(uCroutes>0.){vec3 w=wo(vec2(s*3.4,D*4.4),71u+uGr);float z=bosse(D-(uHaut>.5?.72:bord+.30),.30)*coin,cr=step(w.z,uCroutes)*smoothstep(.42,.24,w.x+.12*g1(vec2(s,D)*7.,72u))*smoothstep(.25,.6,z);C=mix(C,vec3(.62,.53,.36)*(.7+.5*w.z),cr*.85);re+=cr*.05;C=teinte(C,0.,.8*uCroutes*z);}
  float creux=clamp(-re/.030-.55,-.5,1.3);C=teinte(C,.05*creux,.16*creux);ao*=1.-.16*max(0.,creux);
  S=vec4(sqrt(clamp(C*ao,0.,1.)),clamp(.5+re/.16,0.,1.));
}`;
const lin1 = v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), lin3 = (r, g, b) => [lin1(r), lin1(g), lin1(b)];
const PEAUX = {
  claire: { gr: 29, peau: lin3(230, 184, 160), cil: lin3(74, 48, 30), rides: .40, cerne: .30, gras: .8, pli: 3.05, rousseur: .85, rouge: 1.25, cils: .92 },
  medium: { gr: 11, peau: lin3(216, 164, 137), cil: lin3(46, 29, 20), rides: .55, cerne: .45, gras: .9, pli: 2.75, rousseur: .12, rouge: .9, cils: 1 },
  mate:   { gr: 83, peau: lin3(200, 146, 112), cil: lin3(34, 22, 15), rides: 1.15, cerne: .75, gras: 1.05, pli: 2.2, rousseur: .25, rouge: 1, cils: .85 },
  foncee: { gr: 47, peau: lin3(122, 78, 54), cil: lin3(20, 13, 10), rides: .50, cerne: .55, gras: 1.25, pli: 2.55, rousseur: 0, rouge: .55, cils: 1.08 }
};
function cuirePeau(gl, P, nom, haut, croutes = 0, rides, taille = [4096, 896]) {
  const v = PEAUX[nom], G = OutilsGL; P.peau = P.peau || G.prog(gl, GLSL_SOMMET, CUIRE_PEAU, "peau"); const c = G.cible(gl, taille[0], taille[1], { mip: true, rx: "miroir" });
  G.plein(gl, P.peau, c, { uHaut: haut ? 1 : 0, uRides: rides ?? v.rides, uCerne: v.cerne, uGras: v.gras, uPli: v.pli, uRousseur: v.rousseur, uRouge: v.rouge, uCils: v.cils, uCroutes: croutes, uGr: { u: v.gr }, uPeau: v.peau, uCil: v.cil }); G.mips(gl, c); return c;
}
function cuireSimple(gl, P, nom, source, w, h) { const G = OutilsGL; P[nom] = P[nom] || G.prog(gl, GLSL_SOMMET, source, nom); const c = G.cible(gl, w, h, { mip: true, rx: true, ry: true }); G.plein(gl, P[nom], c, {}); G.mips(gl, c); return c; }

// Le visage autour de l'œil (niveau licence) : la joue, le nez, le sourcil. On s'y promène avec le microscope, sans aller loin.
// Même repère que la scène : en mm, le sommet de la cornée à l'origine, le nez à x > 0. Calculé une fois par peau, puis éclairé par la même fente que l'œil.
const VIS = { x: -38, y: -66, l: 96, h: 104, n: [768, 832], p: [1024, 1110], g: [64, 70], nez: 32 };      // le cadre, la finesse du relief, celle de la peau, celle des hauteurs pour la mise au point ; où est le milieu du nez
const VISAGE_FORME = `
const vec2 V0=vec2(${VIS.x.toFixed(1)},${VIS.y.toFixed(1)}),VD=vec2(${VIS.l.toFixed(1)},${VIS.h.toFixed(1)});
const float CT=.965926,ST=.258819;
float mi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float ca(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(ra,rb,t);}
vec3 ty(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
vec3 tz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.y*s,-p.x*s+p.y*c,p.z);}
float ga(float x,float s){return exp(-x*x/(s*s));}
// du repère de l'oeil à celui du nez, un peu relevé
vec3 auNez(vec3 p){p-=vec3(${VIS.nez.toFixed(1)},-36.,5.);return vec3(p.x,p.y*CT-p.z*ST,p.y*ST+p.z*CT);}
float sourcilY(float m){return 14.5+7.*smoothstep(8.,36.,m)-9.*smoothstep(38.,62.,m);}
// le visage sans le nez : le tour de l'orbite, l'arcade, la pommette ; m : distance au milieu du nez
float joue(vec2 p){
  float m=abs(p.x-${VIS.nez.toFixed(1)}),y=p.y,sy=sourcilY(m),z=2.4-.0030*m*m-1.0e-6*m*m*m*m;
  vec2 o=vec2((m-32.)/20.,y/(y>0.?13.5:17.));float e=dot(o,o);z-=4.7*exp(-e*e);
  z+=3.6*ga(y-sy,6.5)*smoothstep(64.,50.,m)+2.2*smoothstep(sy-6.,sy+8.,y)-.010*pow(max(0.,y-sy-6.),2.);
  z+=4.6*ga(m,12.2)*smoothstep(-6.,14.,y)+2.*ga(m-41.,14.)*ga(y+27.,11.)-.0035*pow(max(0.,-y-36.),2.);
  z+=5.6*ga(m,21.)*smoothstep(4.,-20.,y)+.16*ga(m,25.)*(sqrt((y+35.)*(y+35.)+9.)-35.-y);                                      // de chaque côté du nez, la joue remonte vers lui
  vec2 a=vec2(m-16.5,y+36.),d=vec2(11.,-22.);float t=clamp(dot(a,d)/dot(d,d),0.,1.);vec2 q=a-d*t;float s=length(q)*(q.x+q.y*.5>0.?1.:-1.);      // le pli du nez vers la bouche
  return z+(-.40*ga(s,3.4)+.40*ga(s-7.,7.))*smoothstep(1.,.45,t)*smoothstep(0.,.45,t);}
float serre(float x){return mix(.90,.62,smoothstep(15.,29.,abs(x-${VIS.nez.toFixed(1)})));}      // la joue est plus pentue loin du nez : on y avance moins vite
// le trou d'une narine, en long de l'avant vers le côté
float narine(vec3 p){vec3 q=vec3(abs(p.x),p.yz)-vec3(6.3,-7.3,9.6);q=ty(q,.62);q=tz(q,-.30);return el(q,vec3(2.35,4.3,4.9));}
float plein(vec3 w){
  vec3 p=auNez(w),q=vec3(sqrt(p.x*p.x+1.6),p.yz);float d=(w.z-joue(w.xy))*serre(w.x);
  d=mi(d,el(p-vec3(0,17,0.),vec3(13.,27,10.5)),8.);                             // les côtés du nez
  d=mi(d,ca(p,vec3(0,32,6.6),vec3(0,6,14.6),5.2,6.4),5.);                       // l'arête
  d=mi(d,ca(p,vec3(0,-7.0,3.),vec3(0,-4.6,14.),3.3,2.9),2.8);                   // la cloison
  float aile=el(tz(ty(q-vec3(10.,-1.7,7.0),.42),.10),vec3(4.9,6.3,8.2));d=mi(d,aile,3.4);
  d=mi(d,el(q-vec3(1.6,1.5,15.0),vec3(7.7,7.3,7.4)),4.2);                       // la pointe, ronde
  float l=el(p-vec3(0,-21,-4.6),vec3(27,14.5,9.6));l=-mi(-l,ca(p,vec3(0,-9,7.6),vec3(0,-22,7.2),1.2,2.7),4.);d=mi(d,l,4.2);   // au-dessus de la lèvre, et sa gouttière
  return mi(d,el(p-vec3(0,-27.4,.6),vec3(22,7.6,8.4)),1.6);}                    // le haut de la lèvre
float tete(vec3 w){return -mi(-plein(w),narine(auNez(w)),1.3);}
`;
// le relief vu de face : la pente (x, y), la hauteur, et ce que la lumière atteint (0 au fond des narines)
const VISAGE_G = `#version 300 es
precision highp float;in vec2 u;out vec4 S;
${VISAGE_FORME}
vec3 nor(vec3 p,float e){vec2 h=vec2(e,-e);return normalize(h.xyy*tete(p+h.xyy)+h.yyx*tete(p+h.yyx)+h.yxy*tete(p+h.yxy)+h.xxx*tete(p+h.xxx));}
float ras;      // la plus petite distance à un bord qu'on a frôlé
vec4 vue(vec2 m){float t=0.,d,av=1e3;ras=1e3;for(int i=0;i<110;i++){d=tete(vec3(m,34.-t));if(d>av)ras=min(ras,av);av=d;t+=d*.9;if(d<.003||t>104.)break;}
  vec3 P=vec3(m,34.-t),N=nor(P,.06);if(N.z<.30)ras=0.;float ao=1.,k=serre(m.x);for(int i=1;i<=5;i++){float g=float(i)*1.1;ao-=max(0.,k*g-tete(P+N*g))*.30/float(i);}
  return vec4(N.xy/max(N.z,.14),P.z,clamp(ao,.12,1.)*(1.-smoothstep(.15,1.5,max(0.,-plein(P)))));}
void main(){vec2 m=V0+u*VD,p=VD/vec2(${VIS.n.map(v => v.toFixed(1)).join()});S=vue(m);if(ras<.16){vec4 s=S;for(int i=0;i<9;i++)if(i!=4)s+=vue(m+(vec2(i%3,i/3)-1.)*p*.42);S=s/9.;}}`;      // au bord d'une narine ou d'une aile, neuf rayons au lieu d'un : pas d'escalier
// sa peau : des plaques, des rougeurs, des taches de rousseur ; la racine du sourcil, la lèvre, l'intérieur des narines. a : ce qui brille
const VISAGE_P = `#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 S;uniform highp sampler2D tG;uniform float uRousseur,uRouge,uGras;uniform uint uGr;uniform vec3 uPeau,uCil;
${GLSL_BRUIT}
${VISAGE_FORME}
vec3 teinte(vec3 c,float m,float h){return c*exp(-m*vec3(.42,.72,1.10)-h*vec3(.10,.82,.62));}
float fb(vec2 p,uint s,int n){return fbm(p,s+uGr*131u,n);}
void main(){
  vec2 q=V0+u*VD;vec4 G=textureLod(tG,u,0.);float mx=abs(q.x-${VIS.nez.toFixed(1)});vec3 P=auNez(vec3(q,G.z)),aP=vec3(abs(P.x),P.yz);
  float bout=exp(-dot(P-vec3(0,2,20),P-vec3(0,2,20))/75.),ailes=exp(-dot(aP-vec3(13.,-1.5,9.),aP-vec3(13.,-1.5,9.))/42.),nez=ga(mx,12.)*smoothstep(10.,-6.,q.y)*smoothstep(-47.,-41.,q.y);
  float m=.24*fb(q*.34,50u,3)+.13*fb(q*1.7,53u,3)+.13*fb(q*6.5,56u,3),h=(.30*fb(q*.55+7.,59u,3)+.16*fb(q*2.6,62u,3)+.10*fb(q*6.5,56u,3))*uRouge;
  h+=uRouge*(.30*bout+.42*ailes+.20*ga(mx-36.,15.)*ga(q.y+30.,12.)*(.7+fb(q*.8,64u,3)));
  if(uRousseur>0.){vec3 w=wo(q*.92,66u+uGr);if(w.z<uRousseur*.8)m+=.55*(.4+w.z)*smoothstep(.24+.16*w.z,.05,w.x+.05*gn(q*5.,67u));w=wo(q*2.1+4.,68u+uGr);if(w.z<uRousseur*.5)m+=.4*smoothstep(.2,.06,w.x);}
  // sous le sourcil, la peau est un peu plus sombre
  float sy=sourcilY(mx)+1.2,ep=3.6*(1.-.68*smoothstep(32.,57.,mx)),br=smoothstep(1.25,.35,abs(q.y-sy)/ep+.30*fb(q*.9,70u,2))*smoothstep(8.,19.,mx)*smoothstep(61.,52.,mx);
  vec3 C=teinte(uPeau,m,h);C=mix(C,mix(uCil,C,.42),.44*br);
  // la lèvre du haut
  float lv=smoothstep(.6,-.7,P.y+20.9-1.5*exp(-pow((abs(P.x)-3.3)/2.4,2.))+.028*P.x*P.x+.22*fb(q*.8,72u,2));C=mix(C,C*mix(vec3(.74,.45,.46),vec3(.98,.50,.52),smoothstep(.10,.34,dot(uPeau,vec3(.3,.6,.1)))),lv*.85);
  float fond=max(0.,-plein(vec3(q,G.z)));C=mix(C,uPeau*vec3(.30,.085,.055)*exp(-fond*.8),smoothstep(.15,1.5,fond));
  S=vec4(sqrt(clamp(C*mix(1.,max(G.a,.25),.45),0.,1.)),clamp(uGras*(.20+.55*nez+.35*bout+.20*ga(mx,16.)*smoothstep(8.,18.,q.y)),0.,1.));}`;
// la hauteur seule, rangée dans deux nombres, pour que la mise au point suive le visage
const VISAGE_H = `#version 300 es
precision highp float;in vec2 u;out vec4 S;uniform highp sampler2D tG;void main(){float z=clamp((textureLod(tG,u,0.).z+70.)/110.,0.,1.)*255.;S=vec4(floor(z)/255.,fract(z),0.,1.);}`;
const Visage = (() => {
  const pas = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, sourcil = m => 14.5 + 7 * pas(8, 36, m) - 9 * pas(38, 62, m);
  // la part du visage (1) et celle de l'œil et de ses paupières (0). La même formule est dans la scène (partV) ; t, tb : paupière retournée
  const part = (x, y, t = 0, tb = 0) => pas(1, 1.45, Math.hypot(x > 0 ? x / 15.5 : x / 15.2, y > 0 ? y / (12 + 3 * t) : y / (12.5 + 2 * tb)));
  // jusqu'où on peut aller : la tempe, le sourcil, la joue, le bout du nez. Pas plus loin ; à côté des yeux, on s'arrête avant l'autre ; au-dessus, on va jusqu'entre les sourcils. Les coins sont ronds, et contre un bord on glisse le long
  const entre = (v, a, b) => Math.min(b, Math.max(a, v)), borner = (x, y) => { const R = 12; y = entre(y, -41, 20); const d = 28 + 8 * pas(-17, -29, y) + 4 * pas(2, 9, y); x = entre(x, -20, d); const cx = entre(x, R - 20, d - R), cy = entre(y, R - 41, 20 - R), u = x - cx, v = y - cy, r = Math.hypot(u, v); return r > R ? [cx + u * R / r, cy + v * R / r] : [x, y]; };
  const nom = (x, y) => { const m = Math.abs(x - VIS.nez), s = sourcil(m); return y > s + 7 ? "front" : y > s - 5 && m > 8 ? "sourcil" : m < 14 && y < 8 || m <= 8 && y < s + 3 ? "nez" : y > 8 && m < 14 ? "front" : x < -16 && y > -14 ? "tempe" : y < -10 ? "joue" : "paupière"; };
  // on fait le net en haut du nez, entre les sourcils. On peut glisser un peu autour : ni l'un ni l'autre œil n'entre dans l'image
  const NEZ = [32, 14.5], presDuNez = (x, y) => [Math.min(34.5, Math.max(29.5, x)), Math.min(19, Math.max(-4, y))];
  // les programmes, puis le relief, la peau, les hauteurs, les poils : un morceau à la fois, pour que l'image ne s'arrête jamais
  const PROG = { visG: VISAGE_G, visP: VISAGE_P, visH: VISAGE_H }, compiler = l => Object.keys(PROG).map(k => l.P[k] = l.P[k] || OutilsGL.prog(l.gl, GLSL_SOMMET, PROG[k], k));
  const pret = l => l.demi && l.cles.vis === l.pat.peau;
  function morceaux(l) {
    const gl = l.gl, G = OutilsGL, T = l.T, nomP = l.pat.peau, v = PEAUX[nomP]; if (!l.demi || l.cles.vis === nomP) return [];
    return [() => { l.cles.vis = null; if (!T.visG) { T.visG = G.cible(gl, ...VIS.n, { fmt: "16", mip: true }); gl.bindVertexArray(l.P.vide); G.plein(gl, l.P.visG, T.visG, {}); G.mips(gl, T.visG); } },
      () => { gl.bindVertexArray(l.P.vide); G.jeter(gl, T.visP); T.visP = G.cible(gl, ...VIS.p, { mip: true }); G.plein(gl, l.P.visP, T.visP, { tG: T.visG, uRousseur: v.rousseur, uRouge: v.rouge, uGras: v.gras, uGr: { u: v.gr }, uPeau: v.peau, uCil: v.cil }); G.mips(gl, T.visP); },
      () => { if (l.hautV) return; gl.bindVertexArray(l.P.vide); const [w, h] = VIS.g, c = G.cible(gl, w, h), o = new Uint8Array(w * h * 4); G.plein(gl, l.P.visH, c, { tG: T.visG }); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, o); G.jeter(gl, c); gl.bindFramebuffer(gl.FRAMEBUFFER, null); let H = Float32Array.from({ length: w * h }, (_, i) => (o[4 * i] + o[4 * i + 1] / 255) / 255 * 110 - 70); for (let k = 0; k < 2; k++) H = H.map((_, i) => { const a = i % w, b = (i - a) / w; let s = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) s += H[Math.min(h - 1, Math.max(0, b + v)) * w + Math.min(w - 1, Math.max(0, a + u))]; return s / 9; }); l.hautV = H; },      // lissées : la mise au point ne saute pas au bord d'une narine
      () => { if (!l.poilsV) l.poilsV = poilsDuVisage(gl); gl.bindVertexArray(l.P.vide); l.cles.vis = nomP; }];
  }
  // la hauteur du visage sous un point
  function z(l, x, y) { const H = l.hautV; if (!H) return -5.6; const [w, h] = VIS.g, u = Math.min(w - 1.001, Math.max(0, (x - VIS.x) / VIS.l * w - .5)), v = Math.min(h - 1.001, Math.max(0, (y - VIS.y) / VIS.h * h - .5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = (p, r) => H[(j + r) * w + i + p]; return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; }
  // les poils, un par un, comme les cils : le sourcil, puis ceux des narines. dz : hauteur au-dessus de la peau, ou hauteur vraie (fixe) devant le trou d'une narine
  function poilsDuVisage(gl) {
    const al = aleatoire(4321), ent = (a, b) => a + (b - a) * al(), V = [], suites = {};
    const poil = (pts, ep, op, fixe, genre = 0) => { const n = pts.length - 1, S = (i, c) => { const A = pts[i], j = i < n ? i + 1 : i, B = pts[j], Z = pts[i < n ? i : i - 1], t = i / n; V.push(A[0], A[1], A[2], A[0] + B[0] - Z[0], A[1] + B[1] - Z[1], A[2] + B[2] - Z[2], genre, fixe ? 1 : 0, c, Math.max(.006, ep * (.6 + .4 * pas(0, .15, t)) * Math.pow(Math.max(0, 1 - Math.pow(t, 1.3)), .8)), op * (fixe ? pas(0, .3, t) : .35 + .65 * pas(0, .14, t)), t); }; for (let i = 0; i <= n; i++) { if (!i && V.length) { V.push(...V.slice(-12)); S(0, -1); } S(i, -1); S(i, 1); } };      // ceux des narines sortent de l'ombre du trou
    for (const s of [1, -1]) for (let k = 0; k < 330; k++) {
      const m = 9 + 47 * Math.pow(al(), .92), ep = 3.5 * pas(6, 13, m) * (1 - .68 * pas(32, 57, m)) * pas(61, 55, m), v = Math.max(-1, Math.min(1, .52 * al.n())), x0 = m, y0 = sourcil(m) + 1.2 + v * ep; if (al() > .25 + .75 * pas(7, 15, m)) continue;
      const g = Math.PI / 180, a0 = (74 - 58 * pas(9, 27, m) - 32 * pas(30, 54, m) - 20 * v + 9 * al.n()) * g, courbe = (-14 - 10 * v + 10 * al.n()) * g, L = (5.2 + 3.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (m - 6) / 52)))) * ent(.62, 1.12), n = 8, P = []; let x = x0, y = y0, a = a0; const leve = ent(.35, .95);
      for (let i = 0; i <= n; i++) { const t = i / n; P.push([VIS.nez - s * x, y, .05 + leve * Math.sin(Math.PI * Math.min(1, t * .72)) * .8]); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; a += courbe / n * 1.6; }
      poil(P, ent(.070, .105), ent(.80, .96));
    }
    // la tête du sourcil, près du nez : des poils plus fins et moins rangés
    for (const s of [1, -1]) for (let k = 0; k < 74; k++) {
      const m = 7.2 + 9 * Math.pow(al(), .8), ep = 3.4 * pas(5.5, 11, m), v = Math.max(-1.1, Math.min(1.1, .55 * al.n())); if (al() > .22 + .78 * pas(7, 11.5, m)) continue; const L = ent(1.9, 5.2) * (.55 + .45 * pas(7, 12, m)), n = 7, P = [], leve = ent(.3, .9); let x = m, y = sourcil(m) + 1.1 + v * ep, a = (76 - 40 * pas(9, 18, m) - 14 * v + 17 * al.n()) * Math.PI / 180; const tour = (-12 + 16 * al.n()) * Math.PI / 180;
      for (let i = 0; i <= n; i++) { const t = i / n; P.push([VIS.nez - s * x, y, .04 + leve * Math.sin(Math.PI * Math.min(1, t * .72)) * .8]); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; a += tour / n * 1.6; }
      poil(P, ent(.040, .078), ent(.62, .92));
    }
    suites.sourcil = V.length / 12;
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const u = (i + ent(.1, .9)) / 24, x = 3.5 + u * 5.6, y = -37.7 - .22 * (x - 5.9) ** 2 - ent(.1, .5), v = (u - .42) * 1.1 + ent(-.45, .45), L = ent(2.2, 5), tour = ent(-1.3, 1.3), n = 9, P = []; let px = x, py = y, a = Math.atan2(-1, v); for (let k = 0; k <= n; k++) { P.push([VIS.nez + s * px, py, 18.4 - 2 * k / n]); px += Math.cos(a) * L / n; py += Math.sin(a) * L / n; a += tour / n; } poil(P, ent(.11, .17), .97, true); }
    suites.narines = V.length / 12;
    // les micro-poils de l'arête du nez, entre les sourcils : fins, courts, clairs. C'est là qu'on fait le net, juste derrière eux. Leurs ombres d'abord (genre -1), puis eux (genre : 1 clair, près de 0 brun)
    const duvet = [], deg = Math.PI / 180;
    for (let k = 0; k < 2100; k++) {
      const s = al() < .5 ? -1 : 1, m = 17 * al(), y = ent(-17, 30); if (al() > pas(18, 7, m) * pas(-17, 7, y) * pas(31, 19, y) * (1 - pas(10, 4, y) * pas(3, 14, m)) * .66) continue;
      const long = al() < .1 ? 1.35 : 1, L = ent(1.05, 2.2) * long, leve = ent(18, 48) * deg, H = L * Math.sin(leve), D = L * Math.cos(leve), brun = al() < .28, n = 5, P = [], tour = ent(-26, 26) * deg; let a = (-85 + 170 * pas(0, 9, y) - 48 * pas(2, 13, m) * pas(3, 10, y) + 13 * al.n()) * deg, x = m, v = y;
      for (let i = 0; i <= n; i++) { const t = i / n; P.push([VIS.nez - s * x, v, .02 + H * (1 - Math.pow(1 - t, 1.7))]); x += Math.cos(a) * D / n; v += Math.sin(a) * D / n; a += tour / n; }
      duvet.push([P, ent(.026, .040), ent(.76, 1), brun ? ent(.22, .5) : ent(.78, 1)]);
    }
    for (const [P, ep, op] of duvet) poil(P, ep * 1.5, op * .62, false, -1);
    suites.ombres = V.length / 12;
    for (const [P, ep, op, g] of duvet) poil(P, ep, op, false, g);
    const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); for (const i of [0, 1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, 16 * i); } gl.bindVertexArray(null);
    return { va, b, n: V.length / 12, ...suites };
  }
  return { part, borner, nom, NEZ, presDuNez, compiler, pret, morceaux, z };
})();

// La scène, vue dans les oculaires. Tout est en millimètres : x vers la droite, y vers le haut, z vers l'observateur ; le sommet de la cornée est à l'origine.
// La lumière et le regard sont déviés par la cornée comme dans un vrai oeil (indices 1,376 et 1,336) ; la fente et le microscope sont au point au même endroit.
const OEIL = { R1: 7.8, R2: 6.9, EP: .54, RL: 5.9, RG: 11.8, ZG: -12.917 };
// Les paupières : mêmes courbes pour la scène, les cils et la page.
const GLSL_PAUP = `
uniform vec4 uPaup;                     // ouverture du haut, ouverture du bas, décalage vertical du haut, du bas
float u01(float x){return clamp((x+14.4)/28.3,0.,1.);}
float baseP(float x){return .5-1.9*(x+14.4)/28.3;}
float coinP(float u){return 1.-exp(-min(u,1.-u)/.034);}
float hautO(float x){float u=u01(x);return baseP(x)+coinP(u)*(5.75*pow(max(0.,sin(3.14159*pow(u,.94))),.7)*(1.-.30*smoothstep(.88,.99,u))+.034*sin(1.9*x+.6)+.020*sin(4.3*x+2.));}
float basO(float x){float u=u01(x);return baseP(x)-coinP(u)*(5.15*pow(max(0.,sin(3.14159*pow(u,1.06))),.78)*(1.-.22*smoothstep(.88,.99,u))+.030*sin(2.3*x+1.1)+.020*sin(5.1*x+.4));}
float courbeB(float x){float b=basO(x);return mix(baseP(x)-.3*coinP(u01(x)),b,uPaup.y)+uPaup.w*coinP(u01(x));}
float courbeH(float x){return mix(courbeB(x)+.05,hautO(x)+uPaup.z*coinP(u01(x)),uPaup.x);}
`;
const SCENE_F = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 u;out vec4 S;
${GLSL_BRUIT}
uniform vec2 uT,uCentre;uniform float uK,uFz,uFzM,uOuv,uTemps,uHasard;
uniform vec3 uEO,uEX,uEY,uEZ,uEV;                        // du monde au repère de l'oeil (il peut regarder ailleurs)
uniform vec3 uDB,uUb,uVb,uFl;uniform float uLarg,uLong,uConv,uDiffus;uniform vec3 uLampe,uFond;uniform vec2 uSource;
uniform sampler2D tIris,tVais,tLimbe,tPeauH,tPeauB,tBruit,tEndo,tPoints;
uniform float uPup,uZI,uZR,uBombe,uCrist,uRF,uRB,uAge,uJaune,uRougeur,uRougeurL,uReflet,uDiffScl,uRelief,uAgeIris;uniform vec3 uTeintPeau;
uniform float uLarme,uFluo,uExc,uBarriere,uDepuis,uBut,uPoussiere;uniform vec2 uFilm;uniform vec4 uCalP;   // uFilm : le film se reforme autrement à chaque clignement ; uCalP : à quelle profondeur est la tache de la cornée
uniform float uNeo,uOedeme,uPlis,uTyndall,uArcS,uGuttata,uNuc,uCort,uSCP,uVoile;uniform vec4 uPiq;
uniform sampler2D tCal,tCalB;uniform float uCal,uCalB;            // ce qui est peint sur la cornée (R colorant, G blanc, B sombre) et sur le blanc (R sang, G chair, B jaune)
uniform vec4 uNaev,uCone;uniform vec3 uConeA;uniform vec2 uImpl;uniform float uOval,uRug,uNeoH,uRougeH,uEpais,uCell;   // tache de l'iris (x, y, rayon, hauteur) ; cornée en cône (x, y, étendue, hauteur) puis amincissement, stries, anneau ; implant, capsule voilée
uniform vec4 uLen,uLenB,uLenP,uLenM,uMarq;uniform float uT0,uRep,uDepot,uMicro,uLissa,uTarse,uTarseB,uPapil,uBouchons;  // lentille : type, centre, rayon ; puis rayon de courbure, toricité de la cornée, serrage, teinte
uniform float uCarre,uGras,uGrasY,uGrasV,uDepots,uRiv,uCotes,uMargeH,uBouH,uTZ;float gNe=0.;uniform vec2 uTire,uNappe,uMeat,uTM,uPiqB;uniform vec3 uGoutte,uNeoS;uniform vec4 uRouC,uRouL,uTR,uTP,uBosse,uBande;uniform sampler2D tVisG,tVisP;uniform float uVis;uniform float uTB,uMucus,uChem,uFant,uVac;uniform vec2 uPlB;uniform vec3 uKy;uniform vec4 uBas;   // paupière du bas retournée (rougeur nez, tempe, grains, follicules), son kyste (x, distance au fond, rayon) ; mucus au coin de l'oeil ; conjonctive gonflée ; vaisseaux vides ; vacuoles ; plis le long de la paupière (nez, tempe)
// uVis : le visage autour de l'oeil, sa forme (tVisG : pente, hauteur, creux) et sa peau (tVisP) ; niveau licence : fente courte à bouts droits ; couche de graisse (nm), sa montée après un clignement, sa part visible ; dépôts des larmes ; rivière irrégulière ; rougeur côté par côté (nez, tempe, haut, bas) ; bord de la paupière du haut tourné vers nous, ses bouchons ; paupière retournée zone par zone ; points lacrymaux (bas, haut : 1 ouvert, 2 fermé, 3 écarté) ; vaisseaux de la cornée dans un secteur ; bosse de la peau ; goutte et bandelette ; points verts sur le blanc (nez, tempe)

${GLSL_PAUP}
const float TAU=6.2831853,R1=7.8,R2=6.9,EP=.54,RL=5.9,RG=11.8,ZG=-12.917;
const vec3 C1=vec3(0.,0.,-R1),C2=vec3(0.,0.,-EP-R2),CG=vec3(0.,0.,ZG);
float bo(float x,float s){return exp(-x*x/(2.*s*s));}
// la paupière retournée : une demi-lune, plus haute au milieu, et ses vaisseaux qui montent du pli vers le bord et se divisent
float limT(float x){float u=(x+.1)/12.9;return 9.1*pow(max(0.,1.-u*u),.40);}
float limB(float x){float u=(x+.1)/12.9;return 5.7*pow(max(0.,1.-u*u),.72);}
float hz(float i,float g){return fract(sin(i*127.1+g*311.7)*43758.547);}
float tronc(float j,float y,float pas,float g){float a=hz(j,g),b=hz(j,g+1.);return (j+.5+.6*(a-.5)+.26*sin(y*(.50+.45*b)+6.28*a)+.10*sin(y*(1.5+1.3*a)+6.28*b)+.035*sin(y*(4.7+2.*b)+20.*a))*pas;}
float trait(float d,float w,float f){return smoothstep(w+f,max(0.,w-f)*.6,d)*min(1.,w/(w*.6+f*.8));}
float filets(vec2 p,float pas,float ep,float f,float g){float i=floor(p.x/pas),s=0.;for(int k=-2;k<=2;k++){float j=i+float(k),r=hz(j,g+2.),L=4.6+5.2*hz(j,g+3.),q=clamp(p.y/L,0.,1.),w=ep*(.45+.9*r)*(1.-.62*q);
  s=max(s,trait(abs(p.x-tronc(j,p.y,pas,g)),w,f)*smoothstep(1.,.8,q));
  for(int n=0;n<2;n++){float h=hz(j,g+4.+float(n)),y0=.4+(L-1.6)*(.10+.75*h),dy=p.y-y0;if(dy<0.)continue;float lb=1.2+2.6*hz(j,g+6.+float(n)),qb=dy/lb;if(qb>1.)continue;float c=n==0?1.:-1.,xb=tronc(j,y0,pas,g)+c*(1.15*dy/(1.+.55*dy)+.05*sin(dy*4.+9.*h));s=max(s,trait(abs(p.x-xb),w*.62*(1.-.6*qb),f)*smoothstep(1.,.7,qb)*.85);}}return s;}
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sphA(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;return h<0.?-1.:-b-sqrt(h);}
float sphB(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;return h<0.?-1.:-b+sqrt(h);}
// ---------------------------------------------------------------- la lumière
float porte(float x,float l,float r){return smoothstep(-r,r,x+l)-smoothstep(-r,r,x-l);}
float S1(float t){return t/sqrt(1.+t*t);}
float fx(float f){return f*(.12+.88*length(uUb.xy));}
// au niveau licence, la tache du diffuseur se compte à la distance où l'on est net : sinon le coin de l'oeil est noir quand on regarde le nez
vec3 coordFeu(vec3 P){vec3 q=P-uFl;if(uVis>0.)q+=uVis*uDiffus*(uFzM-dot(P-uEO,uEZ))*uEZ;return vec3(dot(q,uUb),dot(q,uVb),dot(q,uDB));}
// ce que reçoit un point de coordonnées c (travers, long, distance au plan de netteté), flou f en plus ; 1 = plein faisceau
float feu(vec3 c,float f){float cz=c.z*uConv,g=fx(f),r=sqrt(cz*cz+g*g)+.004,q=sqrt(cz*cz*7.+f*f)+.004,a;
  a=porte(c.x,uLarg*.5,r)*(uCarre>0.?mix(1.-smoothstep(uLong*.5-q,uLong*.5+q,length(c.xy)),porte(c.y,uLong*.5,q),uCarre):1.-smoothstep(uLong*.5-q,uLong*.5+q,length(c.xy)));
  return mix(a,.20*(1.-smoothstep(9.+2.*uVis,24.+6.*uVis,length(c.xy))),uDiffus);}
// la lumière qui se répand dans le tissu autour de la fente, à la distance s
float halo(vec3 c,float s){float l=min(uLarg*.5,uLong*.443),L=uLong*.47;if(uCarre>0.){l=mix(l,uLarg*.5,uCarre);L=uLong*mix(.47,.5,uCarre);}s+=abs(c.z)*uConv*.6;return mix(.25*(S1((c.x+l)/s)-S1((c.x-l)/s))*(S1((c.y+L)/s)-S1((c.y-L)/s)),.20*(1.-smoothstep(9.+2.*uVis,24.+6.*uVis,length(c.xy))),uDiffus);}
// par où la lumière qui arrive en Q est-elle entrée dans la cornée ? n : indice du milieu
vec3 entreeN(vec3 Q,float n,int k){vec3 q=Q-C1,d=normalize(uDB+vec3(0.,0.,-.34));float b=dot(q,d);vec3 e=q-d*(b+sqrt(max(0.,b*b-dot(q,q)+R1*R1)));
  for(int i=0;i<k;i++){d=refract(uDB,e/R1,1./n);b=dot(q,d);e=q-d*(b+sqrt(max(0.,b*b-dot(q,q)+R1*R1)));}return e+C1;}
vec3 entree(vec3 Q,float n){return entreeN(Q,n,3);}
vec3 coordDedans(vec3 Q,vec3 E,float n){vec3 c=coordFeu(E);c.z+=distance(Q,E)/n;return c;}
float passe(vec3 E){return smoothstep(6.05,5.55,length(E.xy))*smoothstep(-.02,.10,-dot(uDB,(E-C1)/R1));}   // la lumière entre par la cornée, pas par le blanc
// ---------------------------------------------------------------- la netteté : profondeur au-delà du plan de mise au point
float prof(vec3 P){return dot(P,uEV)-uFz;}
float lod(float f,float parmm){return log2(max(max(1.,f*uK*1.1)/uK*parmm,1e-3));}
vec4 bruit(vec2 p,float f,float mm){return textureLod(tBruit,p/mm,lod(f,512./mm));}
// ---------------------------------------------------------------- la couche de graisse des larmes : selon son épaisseur (nm), des mailles, des vagues ou des couleurs
vec3 irise(float d){return (.0400-.0197*cos(18.6*d/vec3(612.,545.,462.)))*16.8;}      // deux faces qui se renvoient la lumière : ce qui revient dépend de l'épaisseur et de la couleur
float maille(vec2 p,float ec,float f,uint g){vec3 z=wop(p/ec,g,ivec2(256));return smoothstep(.36+f/ec,0.,z.y-z.x);}
float huile(vec2 p,float f){vec2 q=p+uNappe-vec2(0.,uGrasY);vec4 a=bruit(q,f,5.2),b=bruit(q+5.,f,1.9);vec2 t=q+vec2(b.a-.5,a.a-.5)*vec2(.34,.30)+vec2(a.a-.5,b.a-.5)*.16;
  if(uGras<22.)return uGras*(.45+1.15*maille(t*vec2(.72,1.),.40,f,61u)*(.45+1.1*a.a));
  if(uGras<50.)return uGras*(.74+.44*maille(t*vec2(.80,1.),.20,f,67u)*(.5+b.a)+.34*(a.a-.5));
  float n=bruit(q*vec2(.45,1.)+2.,f,6.1).a-.5,v=sin(TAU*(q.y*2.3+3.6*(bruit(q*vec2(.6,1.),f,4.3).a-.5)+1.0*(b.a-.5)));
  return uGras<85.?uGras+(11.+14.*a.a)*v+34.*n:uGras+30.*v+190.*n+26.*(b.a-.5);}
// poussières et mucus pris dans les larmes : ils partent avec le clignement
float salete(vec2 p,float f){vec2 q=p+uNappe*1.7-vec2(0.,uGrasY*.45+.03*min(uDepuis,6.));vec4 a=textureLod(tPoints,q/3.9,lod(f,131.)),b=textureLod(tPoints,q/8.6+.43,lod(f,60.)),c=bruit(q,f,.9);float s=max(a.r*step(a.g,uDepots*.30),b.r*step(b.g,uDepots*.22)*(.35+1.1*c.r));
  float r=1.-abs(2.*bruit(q*vec2(.45,1.)+1.7,f,4.1).a-1.);return min(1.,max(s,smoothstep(.972,.996,r)*smoothstep(.62,.70,bruit(q+3.1,.02,2.4).a)*step(.3,uDepots)*.75));}
// ---------------------------------------------------------------- l'iris
float zIris(float r){float t=clamp((r-uPup)/(6.-uPup),0.,1.);return mix(uZI,uZR,t*t)+uBombe*4.*t*(1.-t);}
vec4 irisT(vec2 p,float l){float r=length(p),a=atan(p.y,p.x),b=uPup*(1.-uOval*cos(2.*a));return textureLod(tIris,vec2(a/TAU,(r-b)/(6.-b)),l);}
vec4 irisN(vec2 p,vec4 t,float f){vec2 d=(p-uNaev.xy)/uNaev.z;float r=length(d);if(r>1.7)return t;vec4 n=bruit(p,f,2.7),m=bruit(p+4.,f,.9),g=bruit(p+9.,f,.36);float w=.09+f/uNaev.z,k=smoothstep(1.+w,1.-w,r+.80*(n.r-.5)+.34*(m.g-.5)+.10*(g.r-.5)),h=sqrt(max(0.,1.-min(1.,r*r)));
  vec3 b=mix(vec3(.150,.084,.044),vec3(.250,.146,.076),clamp(.5+1.5*(m.r-.5)+1.1*(g.g-.5)+.7*(n.g-.5),0.,1.))*mix(1.,.80,h);
  return vec4(mix(t.rgb,b*(.86+.42*dot(t.rgb,vec3(.33))),k*.95),mix(t.a,.45+.15*(m.r-.5)+.10*(g.g-.5)+.08*(n.g-.5),k*.90)+k*uNaev.w*(.35+.65*h)/.35);}
float irisH(vec2 p,float l){vec4 t=irisT(p,l);return uNaev.w>0.?irisN(p,t,.02).a:t.a;}
vec4 irisF(vec2 p,float f){float l=lod(f,130.);if(f*uK<1.6)return irisT(p,l);vec4 s=vec4(0.);float a=ign(gl_FragCoord.xy)*TAU;for(int i=0;i<8;i++){float r=f*sqrt((float(i)+.5)/8.);s+=irisT(p+r*vec2(cos(a),sin(a)),max(0.,l-1.5));a+=2.39996;}return s/8.;}
vec3 iris(vec3 P2,vec3 v2,float hp,out vec3 Q,out float fv){
  float s=(uZI-P2.z)/v2.z;Q=P2+v2*s;for(int i=0;i<2;i++){s=(zIris(length(Q.xy))-P2.z)/v2.z;Q=P2+v2*s;}
  fv=abs(hp+s/1.336)*uOuv;float l=lod(fv,130.),h=irisH(Q.xy,l);Q+=v2*(-(h-.45)*.35*uRelief/-v2.z);
  vec4 t=irisF(Q.xy,fv);if(uNaev.w>0.)t=irisN(Q.xy,t,fv);h=t.a;vec3 alb=t.rgb*t.rgb;float r=length(Q.xy),e=max(1.4/uK,max(fv*.8,.010));
  float hx=irisH(Q.xy+vec2(e,0.),l),hy=irisH(Q.xy+vec2(0.,e),l),h0=irisH(Q.xy,l),R=.35*uRelief;
  float te=clamp((r-uPup)/(6.-uPup),0.,1.);vec2 pente=Q.xy/max(r,.1)*(2.*(uZR-uZI)*te+uBombe*4.*(1.-2.*te))/(6.-uPup);
  vec3 N=normalize(vec3(-(vec2(hx-h0,hy-h0)*R/e+pente),1.));
  vec3 E=entree(Q,1.336),Li=normalize(E-Q);vec3 c=coordDedans(Q,E,1.336);float I=feu(c,sqrt(fv*fv+.0009))*passe(E);
  // l'ombre portée par le relief
  float om=1.;if(uDiffus<.5&&fv*uK<9.&&I>.001){float lt=length(Li.xy)+1e-3,pz=Li.z/lt;vec2 d=Li.xy/lt;for(int i=1;i<=4;i++){float x=.026*float(i)*float(i)*.55;om=min(om,1.-smoothstep(0.,.030,(irisH(Q.xy+d*x,l)-h0)*R-x*pz));}}
  float la=mix(clamp(dot(N,Li)*1.18-.10,0.,1.3),clamp(dot(N,normalize(Li+vec3(0.,0.,1.4)))*1.1,0.,1.2),uDiffus*.7),ao=mix(1.,.55+.9*h,.75);
  // la lumière renvoyée tout de suite, puis celle qui se répand dans l'iris et ressort plus rousse
  vec3 som=vec3(I*la*mix(.42,1.,om));som+=(1.-uDiffus)*(halo(c,.14)*vec3(.26,.21,.175)+halo(c,.45)*vec3(.075,.045,.032)+halo(c,1.7)*vec3(.022,.011,.008));
  som*=passe(E);
  vec3 K=alb*ao*(som*uLampe+uFond*(.55+.45*N.z));
  return K;}
// ---------------------------------------------------------------- le cristallin, vu par la pupille
vec3 cristallin(vec3 P2,vec3 v2,float hp,float jit,out float trans){
  trans=1.;float zl=uZI-.04;vec3 CF=vec3(0.,0.,zl-uRF),CB=vec3(0.,0.,zl-uCrist+uRB);float sa=sphA(P2,v2,CF,uRF);if(sa<0.)return vec3(0.);vec3 A=P2+v2*sa;float L=sphB(A,v2,CB,uRB);if(L<=0.)return vec3(0.);vec3 B=A+v2*L;
  // les opacités, vues en ombre sur la lueur du fond : au milieu (noyau), en rayons (cortex), à l'arrière (sous la capsule)
  float an=atan(B.y,B.x),rb=length(B.xy),fv=abs(hp+(sa+L*.5)/1.336)*uOuv;
  vec4 nb=bruit(vec2(an*2.6,rb*.35)*1.3,.03,4.),nc=bruit(B.xy,fv*.5,3.2);
  float ray=uCort*smoothstep(.50,.72,nb.r+.22*(nc.r-.5)+.10*uCort)*smoothstep(1.1,2.6,rb+1.2*(nb.a-.5)),scp=uSCP*smoothstep(1.9,.5,rb+1.4*(nc.a-.5))*(.45+.8*nc.g);
  trans=exp(-.55*uNuc*exp(-rb*rb/5.)-2.6*ray-1.7*scp);
  vec3 Ea=entreeN(A,1.336,4),Eb=entreeN(B,1.336,6);vec3 ca=coordDedans(A,Ea,1.336),cb=coordDedans(B,Eb,1.336);
  float fa=abs(hp+sa/1.336)*uOuv,fb=abs(hp+(sa+L)/1.336)*uOuv,du=cb.x-ca.x,m=.5*uLarg+max(abs(ca.z)*uConv+fa,abs(cb.z)*uConv+fb)+.01,t0=0.,t1=1.;
  if(uDiffus<.5&&abs(du)>1e-4){float p=(-m-ca.x)/du,q=(m-ca.x)/du;t0=clamp(min(p,q),0.,1.);t1=clamp(max(p,q),0.,1.);}
  if(t1<=t0)return vec3(0.);vec3 som=vec3(0.);const int N=14;float dt=(t1-t0)/float(N);jit=hh(gl_FragCoord.xy+jit*57.);
  for(int i=0;i<N;i++){float t=t0+dt*(float(i)+jit);vec3 Q=A+v2*L*t;vec3 c=mix(ca,cb,t);float fv=mix(fa,fb,t),I=feu(c,fv);if(I<=0.)continue;
    vec3 E=mix(Ea,Eb,t),d=normalize(Q-E),Z=Q-d*((Q.z-uZI)/d.z);I*=smoothstep(uPup+.05+fv,uPup-.05-fv,length(Z.xy))*passe(E);
    float a=uRF-length(Q-CF),b=uRB-length(Q-CB),q=clamp((zl-Q.z)/uCrist,0.,1.),n=bruit(vec2(length(Q.xy)*1.3+atan(Q.y,Q.x)*.8,a*2.6+b),fv,3.).r,g=.70+.60*n;
    // capsule, zone claire, cortex, bandes, noyau (avec son intervalle sombre au milieu), puis l'inverse
    float V=uAge,e=.018+fv*.35,w3=mix(.115,.175,V)*(uCrist/4.)+fv*.25,c3=mix(.60,.93,V);
    // capsule, creux sombre, bande brillante du cortex (elle s'élargit et s'enfonce avec l'âge), noyau avec son sillon, cortex arrière, capsule arrière
    float D=mix(.44,.42,V)+.10*smoothstep(.03,.2,a)+mix(.10,.45,V)*bo(a-.24,.045+fv*.3)*(.045/(.045+fv*.3))+mix(.34,1.75,V)*bo(a-c3,w3)+mix(.06,.55,V)*bo(a-c3-.40,.07+fv*.3)*(.07/(.07+fv*.3))+mix(.05,.40,V)*bo(a-c3-.68,.06+fv*.3)*(.06/(.06+fv*.3))+mix(.14,.40,V)*bo(b-.72,.20+fv*.2)+.10*bo(b-1.1,.09+fv*.3);
    float no=smoothstep(.75,1.25,a)*smoothstep(.75,1.25,b)*smoothstep(3.3,2.5,length(Q.xy));D+=no*(mix(.13,.62,V)-mix(.20,.10,V)*bo(q-.545,.05)+uNuc*1.7);
    float y=abs(sin(1.5*atan(Q.y,Q.x)+(a<b?PI*.5:0.)))*length(Q.xy);D+=.16*exp(-y/.05)*smoothstep(1.8,.4,length(Q.xy))*bo(q-.42,.12);     // les sutures en Y
    {float at=atan(Q.y,Q.x),rq=length(Q.xy);float rn=bruit(vec2(at*2.6,rq*.35)*1.3,fv,4.).r;D+=uCort*5.*smoothstep(.50,.72,rn+.10*uCort)*smoothstep(1.0,2.6,rq)*(bo(a-.35,.22)+bo(b-.35,.22));}
    vec3 k=mix(vec3(.80,.94,1.06),vec3(1.05,.86,.50),clamp(uJaune*(.10+1.25*q)+uNuc*no*.8,0.,1.));k=mix(k,vec3(.95,.95,.88),clamp(uCort+uSCP,0.,1.)*smoothstep(1.5,6.,D));
    som+=D*g*I*k*exp(-(.10+.12*uJaune+.5*uNuc)*(zl-Q.z)*vec3(.5,1.,1.9)*.5);}
  vec3 nap=vec3(0.);for(int i=0;i<5;i++){float t=i==0?.012/L:i==1?1.-.015/L:1.-(.06+.085*float(i-2))/L;if(i>1&&uSCP<=0.)break;vec3 Q=A+v2*L*t,E=mix(Ea,Eb,t),d=normalize(Q-E),Z=Q-d*((Q.z-uZI)/d.z);float fv=mix(fa,fb,t),I=feu(mix(ca,cb,t),fv)*smoothstep(uPup+.05+fv,uPup-.05-fv,length(Z.xy))*passe(E);
    float V=uAge;vec4 n=bruit(Q.xy,fv,2.6);if(i==0)nap+=I*mix(.100,.190,V)*(.75+.5*n.r)*vec3(.86,.96,1.04);else{vec3 k=mix(vec3(.80,.94,1.06),vec3(1.05,.86,.50),clamp(uJaune*1.35,0.,1.))*exp(-(.10+.12*uJaune+.5*uNuc)*uCrist*vec3(.5,1.,1.9)*.5);if(i==1)nap+=I*mix(.075,.045,V)*(.75+.5*n.r)*k;else nap+=I*uSCP*(i==2?1.7:i==3?1.25:.6)*smoothstep(1.9,.5,length(Q.xy)+1.4*(bruit(Q.xy,fv,3.2).a-.5))*(.25+1.5*n.r*n.r+.9*n.b)*mix(k,vec3(.95,.95,.88),.5);}}
  return (som*dt*L+nap)*mix(.0125,.0150,uAge)*mix(1.,.24,uDiffus)*uLampe;}
// un implant à la place du cristallin : deux faces lisses, du vide entre les deux, et derrière, la capsule qui peut se voiler
vec3 perle(vec2 p,float ec,uint g){vec3 z=wop(p/ec,g,ivec2(256));float ra=.26+.42*z.z,q=z.x/ra;return vec3(sqrt(max(0.,1.-q*q))*ra*ec,q,ra*ec);}
vec3 implant(vec3 P2,vec3 v2,float hp,float lueur,out float trans){
  trans=1.12;float za=uZI-.62,zb=za-.80;vec3 CA=vec3(0.,0.,za-10.5),CB=vec3(0.,0.,zb+16.);float sa=sphA(P2,v2,CA,10.5);if(sa<0.)return vec3(0.);vec3 A=P2+v2*sa;float L=max(.2,sphB(A,v2,CB,16.));vec3 B=A+v2*L,som=vec3(0.);
  for(int i=0;i<2;i++){vec3 Q=i==0?A:B,E=entree(Q,1.336),d=normalize(Q-E),Z=Q-d*((Q.z-uZI)/d.z),N=normalize(Q-(i==0?CA:CB));if(i==1)N=-N;float fv=abs(hp+(sa+(i==0?0.:L))/1.336)*uOuv,I=feu(coordDedans(Q,E,1.336),fv)*smoothstep(uPup+.05+fv,uPup-.05-fv,length(Z.xy))*passe(E),rq=length(Q.xy);
    som+=I*(i==0?.0022:.0016)*(.8+.4*bruit(Q.xy,fv,3.).r)*vec3(.9,.97,1.);
    // le reflet vif de la lampe sur le plastique
    vec3 Re=reflect(v2,N),Li=-d;Re-=dot(Re,Li)*Li;float fr=.004+fv*.12,ka=dot(Re,normalize(uUb-dot(uUb,Li)*Li)),kb=dot(Re,normalize(uVb-dot(uVb,Li)*Li));vec2 so=mix(uSource,vec2(.20,.24),uDiffus);som+=I*(i==0?.60:.34)*mix(1.,.10,uDiffus)*porte(ka,so.x*1.4,fr+.012)*porte(kb,so.y*1.4,fr+.012);
    if(i==0){float ca=smoothstep(2.42,2.60,rq+.10*(bruit(Q.xy,fv,2.).r-.5));som+=I*ca*.034*(.6+.7*bruit(Q.xy,fv,1.6).g);trans*=1.-.34*ca;}
    else if(uImpl.y>0.){vec4 g=bruit(Q.xy,.05,4.7);float zo=uImpl.y*smoothstep(2.3,.9,rq+1.5*(g.r-.5)),tr=0.;vec3 di=vec3(0.);
      for(int k=0;k<3;k++){float ec=k==0?.36:k==1?.215:.13,e=.010;uint gr=91u+uint(k)*7u;vec2 dp=vec2(float(k)*3.7,float(k)*-2.1);vec3 h=perle(Q.xy+dp,ec,gr);if(h.x<=0.)continue;float hx=perle(Q.xy+dp+vec2(e,0.),ec,gr).x,hy=perle(Q.xy+dp+vec2(0.,e),ec,gr).x;vec2 pe=(vec2(hx,hy)-h.x)/e;float fl=1.-clamp(fv/(h.z*.8),0.,1.),b=dot(pe,normalize(uDB.xy+vec2(1e-4)));tr+=fl*zo*(clamp(b*.52,-.50,.42)-.50*smoothstep(.62,.98,h.y));di+=fl*zo*(vec3(.013)*(.4+.8*(1.-h.y))+vec3(.10)*pow(max(0.,dot(normalize(vec3(-pe,1.)),normalize(-uDB-uEV))),60.));}
      trans*=clamp(1.-.30*zo+tr,.12,1.6);som+=I*(di+zo*.0045);}}
  return som*uLampe*mix(1.,.24,uDiffus);}
// ---------------------------------------------------------------- le blanc de l'oeil et le limbe
vec3 blanc(vec3 P,vec3 N,vec2 pm,vec2 reste,out float luit){
  vec3 d=normalize(P-CG);float th=acos(clamp(d.z,-1.,1.)),r2=max(length(d.xy),1e-4);vec2 a=d.xy/r2*th*RG+reste;float rr=length(a),f=abs(prof(P))*uOuv;a-=uTire*smoothstep(5.7,6.9,rr)*smoothstep(11.,7.4,rr);
  vec4 v=textureLod(tVais,(a+vec2(20.,13.))/vec2(40.,26.),lod(f,77.)),n=bruit(a,f,9.),n2=bruit(a+3.1,f,2.3),n3=bruit(a*1.3-5.,f,31.);
  float fl=clamp(f*14.,0.,1.),g=uRougeur*(.75+.5*n3.r)*mix(1.,.30+1.0*smoothstep(.62,.18,abs(a.y+.4)/max(rr,.1)),uRougeH),s=.45+.6*fl,rL=uRougeurL;if(uCotes>0.){vec2 cd=a/max(rr,.1),c2_=cd*cd;g=(c2_.x*(cd.x>0.?uRouC.x:uRouC.y)+c2_.y*(cd.y>0.?uRouC.z:uRouC.w))*(.75+.5*n3.r);rL=c2_.x*(cd.x>0.?uRouL.x:uRouL.y)+c2_.y*(cd.y>0.?uRouL.z:uRouL.w);}
  // l'épaisseur des vaisseaux augmente avec la rougeur, et de plus en plus de petits s'ouvrent
  vec3 q=3.*(1.-v.rgb),m=vec3(.62+.40*g,.42+.55*g,-.42+.66*g);vec3 al=1.-smoothstep(m-s,m+s,q);al=mix(al,al*vec3(.8,.6,.45),fl);
  float kc=uChem>0.?uChem*smoothstep(6.15,7.2,rr+.5*(n.r-.5))*smoothstep(3.2,-1.6,a.y+1.2*(n3.r-.5)):0.;al*=1.-.55*kc;
  float pr=smoothstep(6.2,9.,rr);
  vec3 c=vec3(.86,.835,.795)*(.90+.20*n.r)*mix(vec3(.90,.95,1.02),vec3(1.),smoothstep(6.1,7.6,rr));c*=mix(vec3(1.),vec3(1.,.90,.86),smoothstep(9.,16.,rr));c*=1.-.07*n2.g*(1.-fl);
  c*=exp(-(g*.075*(.6+.8*n.a)+.03)*vec3(.12,1.,.85));
  vec3 cb=vec3(0.);if(uCalB>0.){cb=textureLod(tCalB,(a+vec2(20.,13.))/vec2(40.,26.),lod(f,51.)).rgb;{float pg=smoothstep(.10,1.,cb.b*1.2+.8*(n2.r-.5)*step(.03,cb.b)*cb.b);c=mix(c,vec3(.93,.77,.50)*(.80+.40*n2.r),pg*.74);float px=textureLod(tCalB,(a+vec2(20.25,13.))/vec2(40.,26.),lod(f,51.)).b,py=textureLod(tCalB,(a+vec2(20.,13.25))/vec2(40.,26.),lod(f,51.)).b;N=normalize(N-uEX*0.-vec3(px-cb.b,py-cb.b,0.)*1.1);}}
  vec3 nu=c;c*=exp(-al.r*vec3(.12,.60,.46)*(.75+.25*pr));c*=exp(-al.g*vec3(.16,1.25,1.05));c*=exp(-al.b*vec3(.10,.72,.58));
  // le limbe : les petites anses, et un voile gris bleuté qui s'éteint vers la cornée
  float at=atan(a.y,a.x)/TAU,rl=length(P.xy);vec4 l=textureLod(tLimbe,vec2(at,(rl-2.6)/4.8),lod(f,106.));float al2=1.-smoothstep(.55+.55*rL-s,.55+.55*rL+s,3.*(1.-l.r));c*=exp(-al2*(.35+.65*min(1.,rL*.5))*vec3(.12,1.05,.85)*smoothstep(5.55,5.95,rl));
  c*=exp(-rL*.20*bo(rl-6.25,.55)*vec3(.14,1.,.82)*(.7+.6*n.r));
  c=mix(c,c*vec3(.62,.70,.76),smoothstep(6.35,5.6,rl+.25*(n.r-.5)));
  if(uCalB>0.){float sg_=cb.r+.34*(n2.r-.5)*step(.02,cb.r)+.16*(n.g-.5)*step(.02,cb.r);c=mix(mix(c,nu,smoothstep(.20,.45,sg_)),mix(vec3(.66,.085,.055),vec3(.40,.012,.010),smoothstep(.45,1.0,sg_))*(.72+.56*n.r),smoothstep(.20,.58,sg_)*.95);}
  if(uLissa>0.){vec4 w=textureLod(tPoints,a/2.7,lod(f,190.)),w2=textureLod(tPoints,a/2.0+.4,lod(f,256.));float zo=uLissa*bo(a.y+.3,2.1)*bo(rr-7.9,1.5)*(.55+.9*n2.r),gr=max(w.r*step(w.g,zo),max(w2.r*step(w2.g,zo*.9),w.b*step(w.a,zo*.8)));c*=mix(vec3(1.),vec3(.05,.40,.36),clamp(gr,0.,1.)*.95);c*=mix(vec3(1.),vec3(.42,.84,.78),clamp(zo*.75,0.,.8));}
  // la conjonctive gonflée : elle se soulève, pâle et brillante, et fait un bourrelet au bord de la cornée
  if(kc>0.){vec2 ra=a/max(rr,.1);float s1=sin(a.x*1.15+.9*sin(a.y*.8)+.7),s2=sin(a.y*1.35+.8*sin(a.x*.7)+1.9),ou=smoothstep(3.2,-1.6,a.y),dr=rr-6.74-.20*s1,h0=uChem*ou*exp(-dr*dr/.19),hb=pm.y-courbeB(pm.x)-1.05-.22*s1,h1=uChem*exp(-hb*hb/.36)*smoothstep(6.3,7.4,rr)*smoothstep(-2.2,-.8,uPaup.w)*smoothstep(12.4,10.4,abs(pm.x));
    c=mix(c,vec3(1.,.79,.655)*(.93+.12*n.r),kc*.52);c*=1.+.12*h0+.10*h1-.60*uChem*ou*bo(rr-6.12,.13+f*.5)-.34*uChem*bo(hb+.86,.16+f*.5)*smoothstep(6.3,7.4,rr)*smoothstep(-2.2,-.8,uPaup.w);N=normalize(N+vec3(ra*dr*h0*5.4+vec2(s1,s2)*.13*kc,0.)+uEY*hb*h1*2.6);}
  // des plis fins, couchés le long de la paupière du bas ; ils s'effacent quand on tire la paupière
  if(uPlB.x+uPlB.y>0.){float ax=abs(pm.x),kp=(pm.x>0.?uPlB.x:uPlB.y)*smoothstep(-2.,-.6,uPaup.w),hp_=pm.y-courbeB(pm.x),gy=0.,cl=0.,so=0.;
    for(int i=0;i<3;i++){float e=float(i),am=clamp(kp*3.-e,0.,1.)*smoothstep(5.7+.35*e,6.5+.45*e,ax)*smoothstep(11.2-.7*e,9.7-.8*e,ax),dv=hp_-.36-.215*e-.045*sin(pm.x*1.9+e*2.3)-.10*(n.r-.5),w=.050+f*.5,v=.024+f*.5;cl+=am*bo(dv,w)*(.050/w);so+=am*bo(dv+.088,v)*(.024/v);gy+=am*bo(dv,w)*(.050/w)*dv/(w*w);}
    c*=exp(-min(1.,so)*vec3(1.,1.35,1.45));c=mix(c,vec3(1.,.90,.82),.55*min(1.,cl));N=normalize(N+uEY*gy*.022);}
  // coin interne : le repli et la caroncule
  {vec2 qc=pm-vec2(12.25,-1.25);float yy=pm.y+1.25,xr=10.55+.16*yy*yy+.25*(n2.r-.5),k=smoothstep(xr-.10,xr+.22,pm.x),R=length(qc/vec2(1.72,1.42))+.10*(n2.r-.5);vec4 pv=bruit(vec2(pm.x*2.,pm.y*.8),f,4.);
    c=mix(c,vec3(.78,.44,.38)*(.82+.36*pv.r),k*.80);c*=1.-.30*bo(pm.x-xr+.10,.10+f);N=normalize(N+uEX*(-.9*bo(pm.x-xr-.02,.16)+.55*bo(pm.x-xr-.55,.22)));
    float cr=smoothstep(1.05,.93,R),bosse_=sqrt(max(0.,1.-min(R*R,1.)));vec4 k1=bruit(qc+5.,f,1.7),kx=bruit(qc+vec2(5.06,5.),f,1.7),ky=bruit(qc+vec2(5.,5.06),f,1.7),kg=bruit(qc+1.3,f,3.1);c=mix(c,vec3(.84,.36,.30)*(.62+.38*bosse_+1.15*(k1.r-.5)+.5*(kg.r-.5))+vec3(.16,.14,.07)*smoothstep(.58,.80,kg.g),cr);c*=1.-.38*bo(R-1.03,.055);
    N=normalize(mix(N,normalize(N+qc.x/1.72*1.15*uEX+qc.y/1.42*1.15*uEY-((kx.r-k1.r)*uEX+(ky.r-k1.r)*uEY)*4./(1.+45.*f)),cr));
    // du mucus : un petit tas crème dans le creux, et un filament qui passe sur la caroncule
    if(uMucus>0.){vec2 qm=pm-vec2(11.16,-1.62);vec4 m1=bruit(qm+9.,f,1.3),m2=bruit(qm*vec2(1.,.6)+2.,f,2.6),m3=bruit(qm+4.,f,.62),mx=bruit(qm+vec2(9.04,9.),f,1.3),my=bruit(qm+vec2(9.,9.04),f,1.3);float y0=-1.30+.34*sin(pm.x*2.3+.2)+.80*(m2.r-.5),w=.052+.10*m1.g*m1.g+f*.6,
        tas=smoothstep(.30,-.25,length((qm+vec2(.14*sin(qm.y*4.+1.),0.))/vec2(.26,.86))-1.+2.3*(m1.r-.5)+1.5*(m2.g-.5)+.7*(m3.r-.5)),fil=bo(pm.y-y0,w)*(.075/w)*smoothstep(10.95,11.4,pm.x)*smoothstep(13.6,12.5,pm.x)*smoothstep(.30,.62,m2.a+.25*(m3.g-.5)),mu=clamp(max(tas,fil)*uMucus,0.,1.);
      c=mix(c,vec3(1.02,.90,.70)*(.74+.46*m1.g+.16*(m3.r-.5)),mu*(.70+.28*m1.r));c*=1.-.20*uMucus*bo(tas-.30,.16);N=normalize(N-((mx.r-m1.r)*uEX+(my.r-m1.r)*uEY)*7.*mu/(1.+45.*f));}}
  // la surface mouillée ondule un peu
  vec2 g2=(vec2(bruit(a+vec2(.05,0.),f,1.9).r,bruit(a+vec2(0.,.05),f,1.9).r)-bruit(a,f,1.9).r)*.55;vec3 M=normalize(N+uEX*0.+vec3(g2*(1.-.75*kc),0.));
  vec3 c0=coordFeu(P);float I=feu(c0,sqrt(f*f+.0036))*mix(clamp(-dot(uDB,N)*1.15+.05,0.,1.),clamp(.62-.48*dot(uDB,N),0.,1.),uDiffus);
  vec3 vc=C1-P;float bc=-dot(vc,uDB),oc=mix(mix(1.,smoothstep(R1,R1+.25,sqrt(max(0.,dot(vc,vc)-bc*bc))),smoothstep(0.,1.2,bc)),1.,uDiffus);I*=oc;float vers=oc*smoothstep(-.42,.06,-dot(uDB,N));vec3 som=vec3(I*mix(.62,.95,uDiffus))+(1.-uDiffus)*vers*(halo(c0,.30)*vec3(.40,.36,.32)+halo(c0,1.0)*vec3(.20,.135,.10)+halo(c0,2.8)*vec3(.075,.036,.022))+uDiffus*I*vec3(.42,.39,.36);
  vec3 H=normalize(-uDB-uEV);float sp=pow(max(dot(M,H),0.),900.)*9.+pow(max(dot(M,H),0.),140.)*.22;if(kc>0.)sp+=kc*(pow(max(dot(M,H),0.),46.)*.13+pow(max(dot(M,H),0.),420.)*1.2);luit=sp*feu(c0,max(f,.02));
  return c*(som*uLampe+uFond*.9)+luit*uLampe*.30*(1.-.85*uBarriere*step(.01,uExc));}   // en bleu, le filtre jaune éteint aussi le reflet de la lampe : il ne doit pas passer pour des points verts
// ---------------------------------------------------------------- sous une lentille rigide : épaisseur des larmes, d'après les vraies courbures (mm)
float fleche(float r,float R,float p){return (R-sqrt(max(.01,R*R-p*r*r)))/p;}
float larme(vec2 p){float r=length(p),Rc=7.8-uLenB.y*p.y*p.y/max(r*r,.01),a=uLenP.x,b=a+.3,l=fleche(min(r,a),uLenB.x,1.);if(r>a)l+=fleche(min(r,b),9.0,1.)-fleche(a,9.0,1.);if(r>b)l+=fleche(r,uLenP.y,1.)-fleche(b,uLenP.y,1.);return uT0+fleche(r,Rc,.75)-l;}
// ---------------------------------------------------------------- le film de larmes : épaisseur relative de fluorescéine, avec ses trous
float film(vec2 p,float f){float v=.80+.40*bruit(vec2(p.x*1.0,p.y*.16),f,5.).r+.25*(bruit(p,f,9.).r-.5);v*=smoothstep(-.15,.35,uDepuis*(p.y<0.?1.:1.)-.02*(p.y+6.)*.0);
  p+=uFilm;float n=bruit(p*vec2(1.,.62)+7.7,f,11.).r*.62+bruit(p+2.2,f,3.7).r*.38,tr=uBut+(n-.30)*26.*(.35+.05*uBut);return v*mix(1.,smoothstep(-.8,.5,tr-uDepuis),1.);}
// ---------------------------------------------------------------- le visage au-delà des paupières : sa part (1) et celle de l'oeil (0), la même formule que Visage.part
float partV(vec2 p){return smoothstep(1.,1.45,length(vec2(p.x>0.?p.x/15.5:p.x/15.2,p.y>0.?p.y/(12.+3.*uTarse):p.y/(12.5+2.*uTarseB))));}
vec4 formeV(vec2 p,float l){return textureLod(tVisG,(p-vec2(${VIS.x.toFixed(1)},${VIS.y.toFixed(1)}))/vec2(${VIS.l.toFixed(1)},${VIS.h.toFixed(1)}),l);}
// de très près, une lecture plus douce, quatre points au lieu d'un : le bord d'une narine ne fait pas d'escalier
vec4 douxV(highp sampler2D T,vec2 p,vec2 n){vec2 q=(p-vec2(${VIS.x.toFixed(1)},${VIS.y.toFixed(1)}))/vec2(${VIS.l.toFixed(1)},${VIS.h.toFixed(1)})*n-.5,i=floor(q),f=q-i,a=1.-f,w0=a*a*a/6.,w3=f*f*f/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,g=w0+w1,h=1.-g,A=(i-.5+w1/g)/n,B=(i+1.5+w3/h)/n;return g.y*(g.x*textureLod(T,A,0.)+h.x*textureLod(T,vec2(B.x,A.y),0.))+h.y*(g.x*textureLod(T,vec2(A.x,B.y),0.)+h.x*textureLod(T,B,0.));}
vec4 formeF(vec2 p,float f){float l=max(0.,log2(f*${(VIS.n[0] / VIS.l).toFixed(2)}*.9)),d=f*.62;vec4 a=formeV(p,l);if(l<=0.)return uK>15.?mix(a,douxV(tVisG,p,vec2(${VIS.n.map(v => v.toFixed(1)).join()})),smoothstep(15.,30.,uK)):a;float t=6.2832*fract(ign(gl_FragCoord.xy)+uHasard);vec2 u=vec2(cos(t),sin(t))*d,v=vec2(-u.y,u.x);return a*.28+(formeV(p+u,l)+formeV(p-u,l)+formeV(p+v,l)+formeV(p-v,l))*.18;}
// le grain de la peau : des pores, un quadrillage fin ; x : le creux, y : le sombre au fond des pores
vec2 grainV(vec2 p,float f){vec4 a=textureLod(tPoints,p/30.+.13,lod(f,17.)),b=textureLod(tPoints,p.yx/17.+.41,lod(f,30.)),c=bruit(p*vec2(1.,.72)+3.,f,7.3),d=bruit(vec2(p.x*.57+p.y*.82,p.y*.57-p.x*.82)*vec2(.42,1.),f,2.4),e=bruit(vec2(p.x*.57-p.y*.82,p.y*.57+p.x*.82)*vec2(.42,1.)+2.,f,2.4);
  float l=pow(1.-abs(2.*d.r-1.),7.)+pow(1.-abs(2.*e.r-1.),7.),po=smoothstep(.30,1.,a.r)*(.35+.65*a.g),pf=smoothstep(.25,1.,b.r)*(.3+.5*b.g);return vec2(-.050*po-.018*pf-.011*l+.030*(c.g-.5)+.012*(c.b-.5),po*.50+pf*.14+l*.10);}
void main(){
  vec2 pm=uCentre+(gl_FragCoord.xy-uT*.5)/uK;float jit=fract(ign(gl_FragCoord.xy)+uHasard);
  vec4 cal=vec4(0.);float bh=courbeH(pm.x),bb=courbeB(pm.x),eps=.04;float ph=(courbeH(pm.x+eps)-bh)/eps,pb=(courbeB(pm.x+eps)-bb)/eps;float dh=(pm.y-bh)/sqrt(1.+ph*ph),db=(bb-pm.y)/sqrt(1.+pb*pb);
  float fente=smoothstep(-14.5,-14.1,pm.x)*smoothstep(14.,13.6,pm.x);
  // hauteur approchée du globe sous ce point, pour placer la paupière et sa netteté
  float rg=length(pm),zg=rg<5.9?-R1+sqrt(R1*R1-rg*rg):ZG+sqrt(max(0.,RG*RG-min(rg*rg,130.)));
  float zp=max(zg,-7.5)+1.0+.9*smoothstep(0.,1.6,max(dh,db));float wV=0.;vec4 gV=vec4(0.,0.,0.,1.);if(uVis>0.){wV=uVis*partV(pm);if(wV>0.){gV=formeV(pm,2.);gV=formeF(pm,abs(gV.z-uFzM)*uOuv);zp=mix(zp,gV.z,wV);}}vec3 Pp=uEO+pm.x*uEX+pm.y*uEY+zp*uEZ;float fp=abs(zp-uFzM)*uOuv;
  float dp=max(dh,db),bl=1.2/uK+fp*.9+.22*uTarseB*step(dh,db),aP=mix(1.,smoothstep(-bl,bl,dp),fente);
  vec3 col=vec3(0.),fluo=vec3(0.);
  if(aP<.999){
    vec2 pg=pm*min(1.,11.2/max(length(pm),.1)),reste=pm-pg;vec3 o=uEO+pg.x*uEX+pg.y*uEY-uEV*30.,V=uEV;
    float s1=sphA(o,V,C1,R1);vec3 P1=o+V*s1;bool surC=s1>0.&&P1.z>-2.698-.0;float sg=sphA(o,V,CG,RG);if(!surC&&sg>0.)P1=o+V*sg;
    if(surC||sg>0.){
      vec3 P0=P1;float gc=0.;vec2 pb_=vec2(0.);if(surC&&uCone.w>0.){vec2 d=P1.xy-uCone.xy;gc=exp(-dot(d,d)/(2.*uCone.z*uCone.z));pb_=-d/(uCone.z*uCone.z)*uCone.w*gc;P1-=V*uCone.w*gc;}
      vec3 n1=normalize(P0-(surC?C1:CG));n1=normalize(n1-vec3(pb_*n1.z,0.));float r1=length(P1.xy),h1=prof(P1),f1=abs(h1)*uOuv;
      float an=atan(P1.y,P1.x),bl1=.5+.0*an,lim=surC?smoothstep(5.30+.14*cos(2.*an),6.02,r1+.20*(bruit(P1.xy,max(f1,.05),7.).r-.5)):1.;
      float ombre=1.;if(fente>0.)ombre=mix(1.,(1.-.62*exp(dh/.55)*step(dh,0.))*(1.-mix(.34,.14,uTarseB)*exp(db/mix(.40,.9,uTarseB))*step(db,0.)),fente);
      vec3 oeil=vec3(0.);if(uCal>0.&&r1<6.6)cal=textureLod(tCal,P1.xy/13.2+.5,lod(f1,77.6));
      if(lim<.999){
        // ---- la cornée : par où passe le regard
        float ke=uEpais*(1.-uConeA.x*gc);vec3 v1=refract(V,n1,1./1.376);float s2=sphA(P0,v1,C2,R2);if(s2<0.)s2=1.1;s2*=ke;vec3 P2=P1+v1*s2,P20=P0+v1*s2,n2=normalize(P20-C2);n2=normalize(n2-vec3(pb_*n2.z,0.));vec3 v2=refract(v1,n2,1.376/1.336);float hp=h1+s2/1.376;
        // ---- derrière : l'iris, et dans la pupille le cristallin
        vec3 Q;float fi;vec3 ir=iris(P2,v2,hp,Q,fi);float ri=length(Q.xy),ai=atan(Q.y,Q.x),rp=uPup*(1.-uOval*cos(2.*ai)+.006*sin(ai*2.+.7)+.0025*sin(ai*3.+2.1)),bi=1.1/uK+fi,ip=smoothstep(rp+bi,rp-bi,ri);
        vec3 fd=ir;if(ip>0.){float tr;vec3 cr;if(uImpl.x>.5)cr=implant(P2,v2,hp,jit,tr);else cr=cristallin(P2,v2,hp,jit,tr);cr+=uReflet*tr*vec3(1.,.27,.070)*(1.-.25*ri/max(rp,.1));cr+=uFond*.004;fd=mix(ir,cr,ip);}
        // ---- la chambre antérieure : vide, sauf si elle contient des protéines et des cellules
        vec3 E1=P1,E2=entree(P20,1.376);vec3 c1=coordFeu(P1),c2=coordDedans(P20,E2,1.376)+c1-coordFeu(P0);
        if(uTyndall>0.){vec3 Qi=mix(Q,P2+v2*sphA(P2,v2,vec3(0.,0.,uZI-.04-uRF),uRF),step(.5,ip)),Ei=entree(Qi,1.336);vec3 ci=coordDedans(Qi,Ei,1.336);float du=ci.x-c2.x,m=.5*uLarg+.03+abs(ci.z)*uConv+fi,a0=0.,a1=1.;if(abs(du)>1e-4){float p=(-m-c2.x)/du,q=(m-c2.x)/du;a0=clamp(min(p,q),0.,1.);a1=clamp(max(p,q),0.,1.);}float L=distance(P2,Qi),da=(a1-a0)/6.;vec3 so=vec3(0.);for(int i=0;i<6;i++){float t=a0+da*(float(i)+jit);vec3 X=mix(P2,Qi,t),c=mix(c2,ci,t);float fv=abs(hp+t*L/1.336)*uOuv,I=feu(c,fv)*passe(mix(E2,Ei,t));vec4 w=textureLod(tPoints,(X.xy+vec2(.02*sin(uTemps*.3),.045*uTemps)+floor(t*6.)*vec2(.37,.61))/4.6,lod(fv,111.));so+=I*(.0042+.30*w.r*step(w.g,uCell));}fd+=so*da*L*uTyndall*uLampe*(1.-.94*uDiffus)*vec3(1.,.96,.86);}
        // ---- ce que la cornée laisse passer, et ce qu'elle renvoie
        vec3 T=vec3(1.),ajout=vec3(0.);
        float pe=1.+7.*smoothstep(5.05,5.95,r1),du=c2.x-c1.x,rr=max(abs(c1.z)*uConv,abs(c2.z)*uConv)+f1+.006,m=.5*uLarg+rr,t0=0.,t1=1.;if(uDiffus<.5&&abs(du)>1e-5){float p=(-m-c1.x)/du,q=(m-c1.x)/du;t0=clamp(min(p,q),0.,1.);t1=clamp(max(p,q),0.,1.);}
        float pas_=passe(E1),pas2=passe(E2);
        if(t1>t0){float som=0.,dt=(t1-t0)/9.;vec2 dv=v1.xy*s2;for(int i=0;i<9;i++){float t=t0+dt*(float(i)+jit);vec3 X=P1+v1*s2*t;float a=R1-length(P0+v1*s2*t-C1),ep=(EP+.012*r1*r1*.6)*ke,q=a/ep;vec3 c=mix(c1,c2,t);float fv=abs(h1+t*s2/1.376)*uOuv,I=feu(c,fv);if(I<=0.)continue;
            vec2 w=X.xy+floor(q*4.+.6*bruit(X.xy,.05,2.9).r)*vec2(.73,-.41);vec4 b1=bruit(w,fv*.7,2.6),b2=bruit(w+.31,fv*.7,1.5);float g=max(.30,.80+.62*(b1.g-.5)+.42*(b2.g-.5)+.55*(b1.r-.5))+2.0*b2.b*b2.b*smoothstep(.02,.2,q);
            {float az=atan(X.y,X.x);vec2 z=vec2(az*3.2+.25*length(X.xy)*sin(az*3.),length(X.xy)*.28)+floor(q*3.)*.37;float ne=1.-abs(2.*bruit(z,fv*.6,11.).a-1.);g+=.42*smoothstep(.975,.996,ne)*bo(q-.35,.20);}
            float D=.45*smoothstep(.052,.044,a)+smoothstep(.046,.060,a)*(.525+.995*exp(-a/.107))+1.1*bo(a-.056,.006+fv*.3)*(.006/(.006+fv*.3));
            D+=uOedeme*(1.2+1.0*bruit(w,fv,2.2).r)*smoothstep(.05,.2,a);D+=uPlis*3.2*smoothstep(.60,.86,1.-abs(2.*bruit(vec2(X.x*1.6,X.y*.10+3.),fv,5.).r-1.))*smoothstep(.45,.95,q);
            if(uConeA.y>0.&&q>.62){vec2 dc=X.xy-uCone.xy;float li=dc.x*5.6+.30*sin(X.y*1.1+2.)+.9*bruit(vec2(X.x*.2,X.y*.05),.05,5.).r,no=floor(li),al=f01(hs(uint(int(no)+900)));D+=uConeA.y*5.5*smoothstep(.13,.02,abs(fract(li)-.5))*smoothstep(1.5,.7,length(dc*vec2(1.25,.75+.5*al)))*smoothstep(.62,.74,q)*step(.12,al);}
            D+=cal.g*7.*smoothstep(uCalP.x,uCalP.y,q)*smoothstep(uCalP.w,uCalP.z,q);som+=D*g*I;}
          ajout+=som*dt*s2*.082*mix(1.,.20,uDiffus)*pe*vec3(.72,.87,1.12)*uLampe*mix(pas_,1.,.3);}
        // les deux faces : le film de larmes devant (vif, avec des poussières), l'endothélium derrière
        {float I1=feu(c1,f1),I2=feu(c2,abs(hp)*uOuv)*pas2;vec4 po=bruit(P1.xy+vec2(0.,-.03*min(uDepuis,6.)),f1,3.3);ajout+=I1*(.0135*(.7+.6*bruit(P1.xy,f1,1.7).g)+.16*po.b*po.b*uPoussiere)*uLampe*vec3(.92,.97,1.);ajout+=I2*.0075*(.7+.6*bruit(P2.xy,f1,1.1).g)*uLampe*vec3(.80,.95,1.);}
        // la lumière qui court dans la cornée quand la fente touche le limbe
        ajout+=uDiffScl*uLampe*((.0008+.60*bo(r1-6.05,.17)+.055*bo(r1-5.75,.40))*vec3(1.,.86,.66)+(cal.g*.30+uVoile*.10+uOedeme*.075*bo(r1,2.3)*(.75+.5*bruit(P1.xy,f1,3.1).r)+uPlis*.02*bo(r1,2.2))*vec3(.86,.93,1.));
        // néovaisseaux : rouges sur l'iris, sombres sur la lueur
        if(uNeo>0.){vec4 l=textureLod(tLimbe,vec2(an/TAU,(r1-2.6)/4.8),lod(f1,106.));float s=.45+.6*clamp(f1*14.,0.,1.),sn=uNeoS.z>0.?1.35:.95,k=(uNeoS.z>0.?1.45:1.)*(1.-smoothstep(sn-s,sn+s,3.*(1.-l.g)))*smoothstep(uNeo+.03,uNeo-.03,l.b)*step(l.b,uNeo+.05)*mix(1.,smoothstep(.62,.82,sin(an)),uNeoH);if(uNeoS.y>0.){float da=abs(mod(an-uNeoS.x+PI,TAU)-PI);k*=smoothstep(uNeoS.y+.10,uNeoS.y-.10,da);if(uNeoS.z>0.){float Ln=uNeoS.z*(1.-.30*min(1.,da*da/(uNeoS.y*uNeoS.y)))*(.82+.36*bruit(vec2(an*5.,.7),.02,3.).r);k*=smoothstep(5.86-Ln,5.98-Ln,r1);}gNe=k*(1.-uFant);}T*=exp(-k*mix(vec3(.35,2.1,1.8),vec3(.16,.13,.11),uFant));ajout+=k*mix(vec3(.030,.004,.003),vec3(.034,.038,.040),uFant)*(feu(c1,f1+.05)+.4*halo(c1,.5))*uLampe;}
        if(uConeA.z>0.){vec2 dc=P0.xy-uCone.xy*.7;float ac=atan(dc.y,dc.x);vec4 no=bruit(vec2(sin(ac)*1.1,cos(ac)*1.1),f1,6.),n5=bruit(P1.xy,f1,1.3);float k=uConeA.z*bo(length(dc*vec2(1.,1.08))-2.75-.40*(no.r-.5),.085+f1)*(.085/(.085+f1))*(.70+.60*n5.r)*smoothstep(-.75,.05,sin(ac+3.9)+.35*sin(ac*2.+1.));T*=exp(-k*vec3(.70,1.3,3.4));ajout*=exp(-k*vec3(.10,.35,1.1));ajout+=k*vec3(.035,.017,.004)*(feu(c1,f1+.03)*.8+halo(c1,.35)*.3)*uLampe;}
        if(uArcS>0.){float hv=abs(sin(an)),nn=bruit(vec2(an*3.,.3),0.,6.).r-.5,k=uArcS*1.12*smoothstep(mix(4.86,4.24,hv)-.26+.30*nn,mix(4.86,4.24,hv)+.52+.30*nn,r1)*smoothstep(5.50,5.36,r1+.05*nn)*(.78+.44*bruit(P1.xy,f1,2.).r)*mix(.72,1.,hv);vec3 so=(feu(c1,f1+.03)*.8+halo(c1,.4)*.3)*uLampe+uFond;fd=mix(fd,vec3(.62,.64,.62)*so,clamp(k*.62,0.,1.));}
        vec3 local=(feu(c1,f1+.03)*.72+halo(c1,.35)*.36)*uLampe*mix(1.,1.6,uDiffus)+uFond;
        // les microkystes : des perles plus denses que la cornée, qui montrent à l'envers le fond qu'elles ont derrière elles. On les voit surtout au bord de la zone d'iris éclairée.
        if((uMicro>0.||uVac>0.)&&r1<5.4){vec2 di=normalize(uUb.xy+vec2(1e-4));float zo=uMicro*.62*bo(r1-3.1,1.5)*(.55+.9*bruit(P1.xy,.02,4.).r);
          for(int n=0;n<3;n++){float sv=1.;if(n==2){if(uVac<=0.)break;sv=-1.;zo=uVac*.34*bo(r1-3.1,1.5)*(.55+.9*bruit(P1.xy+3.,.02,4.).r);}else if(uMicro<=0.)continue;vec2 g=(P1.xy+float(n)*vec2(3.31,7.77))/.118,ce=floor(g);uint h=hs(uint(int(ce.x)+4000)*7919u+uint(int(ce.y)+4000)*104729u+uint(n)*15485863u);if(f01(h)>zo)continue;h=hs(h+1u);float R=sv<0.?mix(.0125,.0205,f01(h)):mix(.0085,.0225,pow(f01(h),1.6));h=hs(h+1u);vec2 c=vec2(.22+.56*f01(h),0.);h=hs(h+1u);c.y=.22+.56*f01(h);
            vec2 d=(g-ce-c)*.118/R;float rr=length(d),fl=f1+.55/uK,k=smoothstep(1.+fl/R,max(0.,1.-fl/R),rr)*R*R/(R*R+f1*f1);if(k<.004)continue;
            float u=sv*dot(d,di)/sqrt(max(.05,1.06-min(1.,rr*rr)));vec3 Q2=Q-vec3(di*clamp(u*.17,-.46,.46),0.),Ea=entree(Q,1.336),Eb=entree(Q2,1.336),al=irisT(Q.xy,6.5).rgb;float fz=max(fi,.04),ma=smoothstep(rp-bi,rp+bi,ri),mb=smoothstep(rp-bi,rp+bi,length(Q2.xy)),Ia=feu(coordDedans(Q,Ea,1.336),fz)*passe(Ea)*ma,Ib=feu(coordDedans(Q2,Eb,1.336),fz)*passe(Eb)*mb;
            fd=max(fd*(1.-k*.10)+k*al*al*.85*(Ib-Ia)*uLampe,fd*.10);T*=1.-k*(.05+.20*smoothstep(.62,1.,rr)+.14*max(0.,-u));ajout+=k*max(0.,u)*fd*.16+k*local*.010;}}
        if(uCal>0.){float tl=clamp(.5*(uCalP.y+min(uCalP.z,1.)),0.,1.);vec3 ct=mix(c1,c2,tl),lt=(feu(ct,f1+.03)*mix(pas_,pas2,tl)*.72+halo(ct,.35)*.36)*uLampe*mix(1.,1.6,uDiffus)+uFond;fd=mix(fd,vec3(.80,.83,.80)*lt,cal.g*.62);T*=1.-.5*cal.g;}
        oeil=fd*T+ajout;
        if(uCal>0.){float ro=textureLod(tCal,P1.xy/13.2+.5,4.4+.6*lod(f1,77.6)).b;oeil=mix(oeil,vec3(.46,.19,.055)*local,clamp(ro*3.4-.12,0.,.72));oeil=mix(oeil,vec3(.010,.007,.006)*local+feu(c1,f1)*uLampe*.05*bruit(P1.xy,f1,.7).b,smoothstep(.35,.75,cal.b));}
        // ---- les reflets : la lampe dans le film de larmes, puis dans l'endothélium
        {vec3 nr=n1;if(uRug>0.){vec4 q=bruit(P1.xy,f1,.80),q2=bruit(P1.xy+3.,f1,2.3);nr=normalize(n1+uRug*vec3((q.rg-.5)*.30+(q2.rg-.5)*.16,0.));}vec3 R=reflect(V,nr);float a=dot(R,uUb),b=dot(R,uVb),fr=abs(prof(vec3(0.,0.,-3.9))) *uOuv*2./R1+.004,I1=feu(c1,.03);vec2 so=mix(uSource,vec2(.20,.24),uDiffus);
          float k=porte(a,so.x,fr)*porte(b,so.y,fr)*step(0.,dot(R,-uDB));vec4 w=bruit(P1.xy,f1,1.3);k*=.86+.22*w.r;ajout=vec3(0.);
          if(uDepots>0.){float sa=salete(P1.xy,f1);k*=1.-.88*sa;oeil=mix(oeil,oeil*.55+I1*uLampe*vec3(.16,.17,.17)*mix(1.,1.7,uDiffus),sa*.75);}
          if(uGrasV>0.){float gz=uGrasV*porte(a,.130,.055+fr)*porte(b,.225,.075+fr)*step(0.,dot(R,-uDB));if(gz>.002){vec3 g=irise(huile(P1.xy,f1));if(uDepots>0.)g*=1.-.88*salete(P1.xy,f1);oeil=mix(oeil,oeil*.5,gz)+gz*I1*uLampe*g*.40;k*=mix(1.,.30*g.g,uGrasV);}}
          oeil+=k*I1*uLampe*mix(1.05,3.6,uDiffus)*vec3(1.,.985,.95);oeil+=I1*uLampe*.0065*porte(a,so.x*2.6,fr*4.+.10)*porte(b,so.y*2.2,fr*4.+.12)*step(0.,dot(R,-uDB));
          vec3 Re=reflect(v1,n2),Li=normalize(E2-P2);vec3 Rd=Re-dot(Re,Li)*Li;float a2=dot(Rd,normalize(uUb-dot(uUb,Li)*Li)),b2=dot(Rd,normalize(uVb-dot(uVb,Li)*Li)),k2=porte(a2,so.x*1.5,.045+fr*.8)*porte(b2,so.y*1.4,.06+fr*.8)*step(0.,dot(Re,Li)),I2=feu(c2,abs(hp)*uOuv+.01)*pas2;
          if(k2>0.){float fe=abs(hp)*uOuv;vec4 m=textureLod(tEndo,P2.xy/1.32+.012*bruit(P2.xy,.05,1.7).rg,lod(fe*.6,388.));float cel=.10+1.42*m.r*(.70+.60*m.g),c0_=cel;if(uGuttata>0.){vec4 go=textureLod(tPoints,P2.xy/1.75,lod(fe*.6,290.));vec4 g3=textureLod(tPoints,P2.xy/3.3+.31,lod(fe*.6,155.));cel*=1.-.94*max(smoothstep(.15,.62,go.b)*step(go.a,uGuttata*.8),smoothstep(.05,.45,g3.b)*step(g3.a,(uGuttata-.7)*2.4));oeil*=1.-.55*k2*(1.-cel/c0_)*(1.-uDiffus);}oeil+=k2*I2*uLampe*.125*(1.-.95*uDiffus)*(1.-.85*uGrasV)*cel*vec3(1.,.84,.50);}}
        // ---- un voile de la cornée (opacité, tache)
        if(uVoile>0.){oeil=mix(oeil,vec3(.55,.60,.62)*((feu(c1,f1+.03)*.8+halo(c1,.4)*.3)*uLampe+uFond),uVoile*.5);}
      }
      vec3 bl_=vec3(0.);float lu;if(lim>0.)bl_=blanc(P1,normalize(mix((P1-C1)/R1,(P1-CG)/RG,smoothstep(5.2,7.0,r1))),pm,reste,lu);
      if(gNe>0.)bl_*=exp(-gNe*vec3(.26,1.55,1.35));col=mix(oeil,bl_+uDiffScl*uLampe*vec3(1.,.55,.30)*.20*bo(r1-6.25,.36),lim)*ombre;
      if(uCalB>0.){vec2 aa=r1<5.9?P1.xy*1.0475:normalize(P1.xy)*acos(clamp(normalize(P1-CG).z,-1.,1.))*RG;float ch=textureLod(tCalB,(aa+vec2(20.,13.))/vec2(40.,26.),lod(f1,51.)).g;
        if(ch>.01){float cot=sign(aa.x),ax=abs(aa.x)-4.2,ev=aa.y/(1.+.33*max(ax,0.));vec4 n=bruit(vec2(ax*.13,ev*1.5+.35*sin(ax*1.1)),f1,5.),m=bruit(vec2(ax*.09+.3,ev*3.3+.12*sin(ax*2.3)),f1,5.),g=bruit(aa,f1,2.6);
          float v1_=smoothstep(.74,.93,1.-abs(2.*n.r-1.)),v2_=smoothstep(.72,.95,1.-abs(2.*m.r-1.)),k=smoothstep(.10,.60,ch+.18*(g.r-.5));vec3 c0=coordFeu(P1),lo=(feu(c0,f1+.05)*.60*mix(clamp(-dot(uDB,n1)*1.1+.1,0.,1.),1.,uDiffus)+halo(c0,.5)*.32+halo(c0,1.6)*vec3(.10,.05,.035))*uLampe+uFond*.9;
          vec3 cc=vec3(.80,.60,.53)*(.86+.28*g.r);cc=mix(cc,vec3(.82,.80,.75),smoothstep(.45,.15,ch)*.75);cc*=exp(-(v1_*1.0+v2_*.75)*vec3(.16,1.0,.85));vec3 Hh=normalize(-uDB-uEV),Nh=normalize(n1+vec3((vec2(g.g,g.r)-.5)*.35+vec2(0.,-.10*ev),0.));
          col=mix(col,cc*lo+pow(max(dot(Nh,Hh),0.),220.)*feu(c0,f1+.02)*uLampe*.25,k*.86);}}
      // ---- la fluorescéine : le film, les larmes au bord de la paupière, les points qui la retiennent
      vec3 cf=coordFeu(P1);float If=feu(cf,f1+.02);
      if(uFluo>0.){float fm=film(P1.xy,f1)*mix(1.,2.3,lim);vec3 Kf=vec3(.13,1.,.13);float e=.0062*fm*(.45+1.1*bruit(P1.xy*vec2(1.,.55)+3.,f1,6.5).r);
        if(uPiq.x>0.){vec4 w=textureLod(tPoints,P1.xy/3.1,lod(f1,165.)),w2=textureLod(tPoints,P1.xy/2.3+.37,lod(f1,222.));if(uCal>0.)e+=0.;float zone=uPiq.x*exp(-dot((P1.xy-uPiq.yz)/uPiq.w,(P1.xy-uPiq.yz)/uPiq.w)*.7);e+=(1.-lim)*(w.r*step(w.g,zone)*.95+w2.r*step(w2.g,zone*.7)*.75);}
        {vec4 gr=bruit(P1.xy,f1,1.9);e+=(1.-lim)*(smoothstep(.30,.62,cal.r)*(.09+.40*gr.r+.26*gr.g)+.07*smoothstep(.02,.5,cal.r));}if(uPiqB.x+uPiqB.y>0.&&lim>.01){vec2 pb=normalize(P1.xy+vec2(1e-4))*(r1<5.9?r1*1.0475:acos(clamp(normalize(P1-CG).z,-1.,1.))*RG);float zb_=(pb.x>0.?uPiqB.x:uPiqB.y)*bo(pb.y+.3,2.4)*bo(abs(pb.x)-8.0,1.7);vec4 w=textureLod(tPoints,pb/3.3+.13,lod(f1,155.)),w2=textureLod(tPoints,pb/2.5+.57,lod(f1,205.));e+=lim*(w.r*step(w.g,zb_)*.85+w2.r*step(w2.g,zb_*.7)*.7);}
        if(uMarq.w>0.){float dm=length(P1.xy-uMarq.xy)-uMarq.z;e+=uMarq.w*bo(dm,.055+f1)*(.35+.65*bruit(P1.xy,f1,2.3).r)*smoothstep(5.2,6.0,r1);}
        fluo+=e*Kf*If*uFluo*uExc;fluo+=.005*Kf*halo(cf,1.2)*uFluo*uExc;}
      if(uLen.x>0.){vec2 pl=P1.xy-uLen.yz;float rl=length(pl),dd=rl-uLen.w,w=.022+f1+.7/uK,de=smoothstep(w,-w,dd),co=.5-.5*dot(pl/max(rl,.1),uDB.xy/max(length(uDB.xy),.05)),Il=feu(coordFeu(P1+n1*.12),f1);vec3 so=Il*uLampe*mix(1.,2.2,uDiffus);
        col*=1.-.34*bo(dd-.055,.045+f1)*(.03+.02/(.02+f1));if(uLen.x<1.5){float we=max(.05,.9/uK)+f1,qe=.05/(.05+f1);col*=1.-.60*qe*bo(dd-we*.9,we)*(1.-.25*co);col+=so*.085*qe*bo(dd+we*.5,we*.7)*(.55+.45*co);}else{float we=max(.05,.9/uK)+f1,qe=.05/(.05+f1);col*=1.-.50*qe*bo(dd-we*.9,we);col+=so*.05*qe*bo(dd+we*.5,we*.7);}col*=mix(vec3(1.),vec3(.93,.98,1.02),de*uLenB.w);
        col+=so*bo(dd+.015,w*.75)*(.05+.42*co*co)*(.030/(.022+f1+.7/uK))+de*so*.010*(1.-uDiffus)*vec3(.92,.98,1.);
        // la surface de la lentille : des plages que les larmes ne mouillent pas, et des taches qui s'ouvrent quand le film se rompt
        if(uLenP.z>0.||uDepuis>uLenP.w){vec4 qs=bruit(pl+uLenM.xy,f1,19.),qt=bruit(pl+uLenM.yx,f1,8.3);float sec=uLenP.z>0.?smoothstep(-.03,.03,qs.r*.66+qt.r*.34-mix(.60,.50,uLenP.z-1.)):0.;
          for(int k=0;k<5;k++){float t=uDepuis-uLenP.w-float(k)*.45;if(t<=0.)break;float an=uLenM.z+float(k)*2.4,rr=k==0?1.9:1.1+.55*float(k);float d=length(pl-rr*vec2(cos(an),sin(an)))+(qt.r-.5)*.9;sec=max(sec,smoothstep(.05,-.05,d-min(1.,.16+.42*t)));}
          float gr=bruit(pl+4.,f1,5.).r,li=sec*(1.-sec)*4.;sec*=de;col=mix(col,col*.70+so*(.022+.085*smoothstep(.35,.75,gr))*mix(.55,1.,uDiffus),sec);col+=li*de*so*.035;}
        if(uLen.x<1.5){float an2=atan(pl.y,pl.x);for(int k=-1;k<=1;k++){float t=uRep+float(k)*.5236,s=sin(an2-t)*rl,lg=step(0.,cos(an2-t))*porte(rl-uLen.w+(k==0?1.35:1.10),k==0?.80:.42,.03+f1)*uLenB.z*(.05/(.05+f1)),b=smoothstep(.085+w*.5,.035,abs(s))*lg,li=smoothstep(.040+w*.5,.0,abs(s-.115))*lg;col=mix(col,col*.26+so*mix(.16,.015,uDiffus),b*.94);col+=li*(so*mix(.10,.05,uDiffus)+uFond*.25);}
          if(uDepot>0.){vec4 q=bruit(pl,f1,2.9),q2=bruit(pl+2.,f1,6.);col+=de*so*uDepot*(.35*q.b*q.b+.05*smoothstep(.5,.8,q2.r));}}
        else{float T=larme(pl);vec3 Kf=vec3(.15,1.,.12);if(uFluo>0.){float e=.27*(1.-exp(-pow(max(T,0.)/.040,1.55)))*(.93+.14*bruit(pl,f1,7.).r)*mix(1.,1.+uLenM.w,smoothstep(uLenP.x,uLenP.x+.35,rl))+.0022;fluo=mix(fluo,e*Kf*If*uFluo*uExc,de);fluo+=.30*max(0.,1.+uLenM.w)*bo(dd-.10,.085+f1)*Kf*If*uFluo*uExc;}}}
      if(uTarseB>0.)col*=mix(vec3(1.),vec3(1.,.80,.76),uTarseB*fente*smoothstep(2.6,.0,-db)*clamp(.30+.30*uRougeur,0.,1.));
      // le ménisque : une gouttière de larmes le long de la paupière du bas, un mince filet en haut
      {float x=-db,La=uRiv>0.?uLarme*mix(1.,.10+1.15*smoothstep(.40,.62,bruit(vec2(pm.x+1.3,7.3),0.,13.).r),uRiv*smoothstep(.7,1.5,abs(pm.x))):uLarme,men=smoothstep(La*1.15,La*.55,x)*step(0.,x)*fente*(1.-uTarseB),t=clamp(x/max(La,.01),0.,1.);vec3 H=normalize(-uDB-uEV),Nm=n1+uEY*mix(1.35,.05,sqrt(t));Nm=normalize(Nm+uEX*(dot(H,uEX)-dot(Nm,uEX))*.72);float sp=pow(max(dot(Nm,H),0.),240.)*2.3+pow(max(dot(Nm,H),0.),14.)*.16;vec4 w=bruit(vec2(pm.x,.3),f1,4.);float Im=feu(cf,f1+.03);
        col*=1.-.42*(1.-uTarseB)*bo(x-La*1.02,.020+f1*.6+.35/uK)*fente;col=mix(col,col*.62+Im*uLampe*(sp*(.55+.9*w.r)+vec3(.050,.056,.062))+halo(cf,.8)*uLampe*.05,men*.9);if(uGoutte.y>0.)col=mix(col,(col+.05*Im*uLampe)*vec3(1.35,.62,.06),men*uGoutte.y*bo(pm.x-uGoutte.x,uGoutte.z));if(uFluo>0.){float mh=smoothstep(.16,.05,-dh)*step(0.,-dh)*fente;fluo=mix(fluo,vec3(.36,1.,.10)*(.62*Im+.07*halo(cf,1.))*uFluo*uExc,max(men*(1.-t*t*.6),mh*.6));}}
    }
  }
  // ---------------------------------------------------------------- la peau, le bord des paupières
  if(aP>.001&&wV<1.){
    bool H=dh>db;if(fente<.5)H=pm.y>baseP(pm.x);float D=max(H?dh:db,.0),lc=min(4.,1.1*max(0.,D-.6))*min(1.,abs(H?uPaup.z*uPaup.x:uPaup.w)),fk=lc>0.?smoothstep(-14.5,-14.1+lc,pm.x)*smoothstep(14.,13.6-lc,pm.x):fente;if(fk<1.){float dd=abs(pm.y-baseP(pm.x));D=mix(max(dd,.02),D,fk);}      // paupière écartée : au coin, la peau se raccorde en douceur
    float bord=H?.42+.53*uMargeH:1.02*(.45+.55*smoothstep(-14.4,-9.9,pm.x)*smoothstep(13.9,8.8,pm.x)),f=max(fp,.5/uK);
    float Dt=D;if(H&&uMargeH>0.)Dt=D<bord?D*.42/bord:D-bord+.42;vec2 q=vec2(pm.x/60.+.5,sqrt(min(Dt,19.9)/20.));float l=lod(f,72.);
    vec4 t=H?textureLod(tPeauH,q,l):textureLod(tPeauB,q,l);if(fente<1.){float k=smoothstep(-1.5,1.5,pm.y-baseP(pm.x));t=mix(mix(textureLod(tPeauB,q,l),textureLod(tPeauH,q,l),k),t,fente);}float e=max(1.5/uK,max(f,.012));vec2 qx=vec2((pm.x+e)/60.+.5,q.y),qy=vec2(q.x,sqrt(min(Dt+e,19.9)/20.));
    float hx=(H?textureLod(tPeauH,qx,l):textureLod(tPeauB,qx,l)).a,hy=(H?textureLod(tPeauH,qy,l):textureLod(tPeauB,qy,l)).a;vec2 g=vec2(hx-t.a,(hy-t.a)*(H?1.:-1.))*.16/e;
    vec2 nl=H?normalize(vec2(-ph,1.)):normalize(vec2(pb,-1.));                       // direction qui s'éloigne de la fente
    float tb=D-bord,coin=fente*smoothstep(-14.3,-12.4,pm.x)*smoothstep(13.8,11.7,pm.x);vec2 pe=pm/vec2(30.,34.)*vec2(1.,1.);if(uVis>0.)pe.x-=uVis*(pm.x/30.+.30)*smoothstep(9.,16.,pm.x);      // à côté du nez, la peau remonte vers lui
   
    if(tb<.6){float z=clamp(tb/.6,.03,1.);pe-=nl*coin*(H?.75:.42)*(1.-z)/sqrt(1.-(1.-z)*(1.-z)+.03);}
    if(H){float pl=.42+2.75*(.40+.60*pow(max(0.,sin(PI*clamp(.04+.94*(pm.x+14.4)/28.3,0.,1.))),.75)),F=D-pl;pe-=nl*.55*smoothstep(1.5,0.,F)*step(0.,F)*coin;}else{float b=tb-2.1;pe+=nl*.36*b/1.5*bo(b,1.5)*coin;}
    float bq=0.,bp=0.,bw=0.;if(uBosse.w!=0.&&H==(uBosse.w>0.)){vec2 d=vec2(pm.x-uBosse.x,D-uBosse.y);float ty=abs(uBosse.w),k=length(d)/uBosse.z,k2=max(0.,1.-k*k);bq=k2*k2;pe+=vec2(d.x,H?d.y:-d.y)*k2*4.*mix(.50,.78,ty-1.)/uBosse.z;if(ty>1.5){bp=smoothstep(.34,.0,k+.22*(bruit(pm,f,2.9).r-.5));bw=exp(-k*k*.30);}else bw=.34*bq;}
    float mou=(1.-smoothstep(bord*.75,bord*1.1,D))*coin;vec3 Nw=normalize(vec3(pe-g*mix(1.25,.3,mou),1.)),N=Nw.x*uEX+Nw.y*uEY+Nw.z*uEZ;
    vec3 alb=t.rgb*t.rgb*uTeintPeau,c=coordFeu(Pp);if(uBosse.w!=0.){alb*=exp(-bw*vec3(.18,1.15,.95));alb=mix(alb,vec3(.86,.70,.46),bp*.85);mou=max(mou,bq*step(1.5,abs(uBosse.w))*.55);}float ta=0.,tf=0.;
    // une paupière retournée : son intérieur rose, puis le bord avec ses glandes, puis la peau
    float tT=H?uTarse:uTarseB,uPp=H?uPapil:uTB>0.?uBas.z:uPapil*.25,vs=H?1.:-1.,Dq=H?D:max(0.,bb-pm.y+(.030*sin(2.3*pm.x+1.1)+.020*sin(5.1*pm.x+.4))*coinP(u01(pm.x)));if(tT>0.){float lim=H?limT(pm.x):limB(pm.x),bdT=lim-Dq;ta=tT*smoothstep(-.10-f*.7,.10+f*.7,bdT)*smoothstep(-13.,-12.3,pm.x)*smoothstep(12.8,12.1,pm.x);vec4 a1=bruit(vec2(pm.x*.9,Dq*.10+pm.x*.05),f,4.6),a2=bruit(pm,f,1.3),a3=bruit(pm,f,3.);float hv=.25/uK+f*.55,vv=.95*filets(vec2(pm.x,Dq),2.7,.050,hv,3.)+.55*filets(vec2(pm.x+.7,Dq-.3),1.35,.026,hv,17.),bT=smoothstep(1.25,.95,bdT);
      bool zo_=H?uTZ>0.:uTB>0.;float zR=0.,zP=1.;if(zo_&&!H)zR=mix(uBas.y,uBas.x,smoothstep(-4.6,4.6,pm.x+2.6*(a3.r-.5)+1.4*(a3.g-.5)));if(uTZ>0.&&H){vec4 a4=bruit(pm+vec2(7.3,2.1),f,6.5);float ox=2.6*(a4.r-.5)+1.4*(a3.g-.5),oy=1.8*(a4.g-.5)+1.*(a3.b-.5),zn=smoothstep(3.2,6.6,pm.x+ox),zt=smoothstep(-3.2,-6.6,pm.x+ox),zc=smoothstep(4.2,1.9,bdT+oy),zl=smoothstep(4.5,1.7,Dq+oy);zR=mix(mix(mix(mix(uTM.x,uTR.x,zn),uTR.y,zt),uTR.z,zc),uTR.w,zl);zP=mix(mix(mix(mix(uTM.y,uTP.x,zn),uTP.y,zt),uTP.z,zc),uTP.w,zl);}
      vec3 ct=mix(vec3(.80,.385,.325),vec3(.76,.265,.215),min(1.,zo_?zR:uPp*1.7))*(.90+.16*a3.r+.05*a2.g);float vr=smoothstep(.28,.66,uPp);if(zo_){ct*=exp(-zR*vec3(.10,.72,.60)*(.62+.50*a1.g+.30*a2.r));vr=.72*smoothstep(.55,1.,zR);vv*=.75+1.9*zR;}vv*=1.-.92*vr;ct*=exp(-vr*(.45+.9*(a1.g-.5))*vec3(.10,.95,.80));{float gm=pow(.5+.5*cos(6.2832*(pm.x/1.08+.10*sin(Dq*.8+pm.x)+.22*(a1.b-.5))),2.5)*smoothstep(1.,3.2,Dq)*smoothstep(.7,2.,bdT)*(.5+.9*a1.g);ct=mix(ct,ct*vec3(1.05,1.20,.98)+vec3(.02,.035,.0),.42*gm*(1.-vr));}ct*=exp(-vv*vec3(.16,1.05,.92));
      float pa=0.;vec2 gp=vec2(0.);if(uPp>0.){float ec=1.2*pow(uPp,1.7),zp=1.+9.6*uPp*uPp,pz=zo_?zP:smoothstep(zp+1.3,zp-1.1,Dq+(a3.g-.5)*2.6);vec3 z=wop(pm/ec,31u,ivec2(256)),zx=wop((pm+vec2(.05,0.))/ec,31u,ivec2(256)),zy=wop((pm+vec2(0.,.05))/ec,31u,ivec2(256));float h0=smoothstep(.0,.62,z.y-z.x)*(1.15-.55*z.x),hx=smoothstep(.0,.62,zx.y-zx.x)*(1.15-.55*zx.x),hy=smoothstep(.0,.62,zy.y-zy.x)*(1.15-.55*zy.x);h0=min(h0,1.);pa=h0;gp=vec2(hx-h0,hy-h0)/.05*.20*ec*min(1.,uPp*1.6)*smoothstep(.06,.35,uPp)*pz;ct*=mix(1.,.62+.50*h0,min(1.,uPp*1.5)*pz);ct=mix(ct,vec3(.80,.24,.19),.25*uPp*h0*pz);{vec4 tu=bruit(pm*2.6,f,1.1);float tv=smoothstep(.46,.60,uPp)*pz;ct*=mix(vec3(1.),vec3(.95,.60,.58),smoothstep(.34,.02,z.x+(tu.r-.5)*.34)*tv*.7);{vec4 tw=bruit(pm*7.,f,1.1);ct*=mix(vec3(1.),vec3(.86,.40,.38),smoothstep(.26,.03,z.x+(tw.r-.5)*.30+(tu.g-.5)*.16)*tv*.72);}}tf=(1.-h0)*min(1.,uPp*1.5)*pz;}
      // en bas : les follicules, des dômes pâles aux vaisseaux tout autour, rangés dans le pli ; et un petit kyste clair
      if(!H&&uTB>0.){if(uBas.w>0.){vec2 ec=vec2(1.12,.80);float zf=smoothstep(3.9,2.5,Dq+1.3*(a3.b-.5))*smoothstep(.10,.50,Dq)*smoothstep(9.8,7.6,abs(pm.x));vec2 pf=pm+vec2(3.1,7.7+.055*pm.x*pm.x*-.5)+(vec2(a2.r,a2.a)-.5)*.16;vec3 z=wop(pf/ec,47u,ivec2(256)),zx=wop((pf+vec2(.05,0.))/ec,47u,ivec2(256)),zy=wop((pf+vec2(0.,.05))/ec,47u,ivec2(256));float ok=step(z.z,uBas.w),rf=.40+.16*fract(z.z*7.31),h0=smoothstep(rf,0.,z.x)*ok*zf,hx=smoothstep(rf,0.,zx.x)*step(zx.z,uBas.w)*zf,hy=smoothstep(rf,0.,zy.x)*step(zy.z,uBas.w)*zf,an_=smoothstep(rf*1.45,rf*.98,z.x)*smoothstep(rf*.50,rf*.92,z.x)*ok*zf;
          ct=mix(ct,mix(vec3(.90,.575,.485),ct*1.12,.25)*(.92+.16*a2.r),smoothstep(.05,.60,h0)*.78);ct*=exp(-an_*(.12+1.05*a2.g*a2.g)*vec3(.10,.80,.66));gp+=vec2(hx-h0,hy-h0)/.05*.34;tf=max(tf,an_*(.50+.45*a2.r));tf*=1.-.75*h0;}
        if(uKy.z>0.){vec2 dk=vec2(pm.x-uKy.x,Dq-uKy.y)/uKy.z;float r=length(dk),h0=sqrt(max(0.,1.-min(r*r,1.))),bk=smoothstep(1.+f/uKy.z+.04,.94-f/uKy.z,r);ct=mix(ct,mix(vec3(.95,.79,.56),ct*1.12,.42)*(.84+.26*h0),bk*.72);ct*=exp(-bk*trait(abs(dk.y-.30*sin(dk.x*2.+.6)),.045,f/uKy.z)*vec3(.12,.80,.66));ct*=1.-.24*bo(r-1.04,.07+f/uKy.z);gp+=vec2(dk.x,-dk.y)/max(.35,h0)*-.55*bk;tf=max(tf,.7*bo(r-1.12,.10));}}
      // en bas, contre l'oeil : le cul-de-sac, plus rouge, avec ses plis en travers
      float pli=0.;if(!H){float cs=smoothstep(2.5,.3,Dq),y1=Dq-.75-.16*sin(pm.x*.62+.8)-.10*(a1.r-.5),y2=Dq-1.45-.20*sin(pm.x*.47+2.6)-.14*(a1.b-.5);pli=bo(y1,.09+f)*.9+bo(y2,.12+f)*.55;pli*=smoothstep(11.,7.,abs(pm.x));ct*=mix(vec3(1.),vec3(.98,.74,.70),cs*clamp(.35+.28*uRougeur,0.,1.));ct*=1.-.24*pli;}
      {float xo=fract(pm.x/1.08)-.5,oo=smoothstep(.09+f,.03,length(vec2(xo*1.08+.08*sin(pm.x*2.3),bdT-.66)))*.06/(.06+f);vec3 cb=vec3(.78,.50,.40)*(.92+.16*a3.g);cb=mix(cb,vec3(.88,.74,.52),oo*.5);cb*=1.-.22*smoothstep(.12,.0,abs(bdT-1.12)-.02);ct=mix(ct,cb,bT);}alb=mix(alb,ct,ta);vec2 pb2=vec2(pm.x*.020,vs*((Dq-.52*lim)*.085+.75*smoothstep(1.1,0.,bdT)-.65*smoothstep(1.1,0.,Dq)+pli*.30))-gp*(1.-bT)+(vec2(a3.g,a2.r)-.5)*.07;vec3 Nt=normalize(vec3(pb2,1.));N=normalize(mix(N,Nt.x*uEX+Nt.y*uEY+Nt.z*uEZ,ta));mou=max(mou,ta*.8);}float I=feu(c,sqrt(f*f+.004)),la=mix(clamp(dot(N,-uDB)*1.05+.06,0.,1.2),clamp(.5+.62*dot(N,normalize(uEZ-uDB)),0.,1.2),uDiffus*.8);
    float nB=H?uBouH:uBouchons;if(nB>0.){float k=pm.x*.72,i=floor(k),xo=(i+.5+.22*sin(i*7.3))/.72,yo=bord*.50+.05*sin(i*3.1),ha=fract(sin(i*78.2)*4375.8),ra=.115+.075*ha,Dm=uTarseB>0.&&!H?limB(pm.x)-Dq-.66+yo:D,dd=length(vec2(pm.x-xo,(Dm-yo)*1.1))+.05*(bruit(pm,f,1.7).r-.5),b=smoothstep(ra+.03,ra-.03,dd)*step(fract(sin(i*12.9)*43758.5),nB)*coin;alb*=mix(vec3(1.),vec3(1.05,.72,.66),smoothstep(ra+.22,ra,dd)*step(fract(sin(i*12.9)*43758.5),nB)*coin*.6);alb=mix(alb,mix(vec3(.80,.62,.34),vec3(.86,.78,.56),ha)*(1.-.35*smoothstep(ra*.4,ra,dd)),b*.92);N=normalize(N+b*((pm.x-xo)*6.5*uEX+(yo-D)*6.5*uEY));mou=max(mou,b*.95);}
    // les points lacrymaux : une petite butte pâle, percée d'un trou de 0,3 mm. Fermé, pas de trou ; écarté, il ne touche plus l'oeil et les larmes restent derrière
    {float ms=H?uMeat.y:uMeat.x;if(ms>0.){float ec=step(2.5,ms),dx=pm.x-(H?7.9:7.4),ym=H?mix(.15,.27,uMargeH):.27+.62*ec,Dp=uTarseB>0.&&!H?limB(pm.x)-Dq-.80+ym:D,r=length(vec2(dx,(Dp-ym)*1.2)),pa=smoothstep(.85,.22,r+.30*(bruit(pm,f,2.9).r-.5)),ho=ms<1.5||ms>2.5?smoothstep(.165+f*.5,.105,length(vec2(dx,(Dp-ym)*mix(1.55,1.1,ec)))):0.;
      alb=mix(alb,ec>.5?vec3(.70,.25,.19):vec3(.80,.52,.42),pa*.66);if(ms>1.5&&ms<2.5)alb=mix(alb,vec3(.86,.62,.52),smoothstep(.20,.04,r)*.6);N=normalize(N+(dx*uEX+(H||uTarseB>0.?1.:-1.)*(Dp-ym)*uEY)*2.2*pa*smoothstep(.02,.30,r));alb=mix(alb,vec3(.050,.013,.010),ho*.96);mou=max(mou,pa*.9);
      float ga=.72*exp(-dx*dx/3.6)*ec*(H?1.:1.-step(.001,uTarseB));if(ga>.02){float k=smoothstep(ga+.03+f,ga-.03-f,D);alb=mix(alb,mix(vec3(.055,.012,.010),vec3(.42,.12,.095),smoothstep(.25,1.,D/ga)),k*.95);mou*=1.-k;N=normalize(mix(N,uEZ,k));alb+=vec3(.60,.55,.50)*bo(D-ga*.20,.030+f*.5)*k;}}}
    vec3 som=vec3(I*la)*.62+(1.-uDiffus)*(halo(c,.35)*vec3(.34,.25,.20)+halo(c,1.1)*vec3(.20,.085,.055)+halo(c,3.2)*vec3(.055,.017,.010))+uDiffus*I*(.40+.35*la);
    vec3 Hv=normalize(-uDB-uEV);float nh=max(dot(N,Hv),0.);vec4 w=bruit(pm,f,2.1);float sp=mix(pow(nh,16.)*.045*(.6+.8*w.r),pow(nh,260.)*2.6*(.4+w.r)+pow(nh,40.)*.12,mou);
    vec3 pc=alb*(som*uLampe+uFond*(.6+.4*Nw.z))+sp*I*uLampe*.6;
    if(uFluo>0.)fluo=mix(fluo,vec3(.28,1.,.10)*I*uFluo*uExc*mou*mix(1.,.55+3.6*tf*tf*tf,ta)*.055*mix(smoothstep(bord*.5,0.,D),1.,ta),aP);
    col=mix(col,pc,aP);fluo*=mix(1.-aP,1.,ta);
  }
  // ---------------------------------------------------------------- le visage : la joue, le nez, le sourcil, sous la même fente
  if(wV>0.){
    float f=max(fp,.5/uK),e=max(1.4/uK,max(f*.8,.028));vec4 t=textureLod(tVisP,(pm-vec2(${VIS.x.toFixed(1)},${VIS.y.toFixed(1)}))/vec2(${VIS.l.toFixed(1)},${VIS.h.toFixed(1)}),lod(f,${(VIS.p[0] / VIS.l).toFixed(2)}));if(uK>15.&&f<.12)t=mix(t,douxV(tVisP,pm,vec2(${VIS.p.map(v => v.toFixed(1)).join()})),smoothstep(15.,30.,uK)*smoothstep(.12,.07,f));
    vec2 r=grainV(pm,f),g=vec2(grainV(pm+vec2(e,0.),f).x-r.x,grainV(pm+vec2(0.,e),f).x-r.x)/e*(.45+.75*t.a);vec3 Nw=normalize(vec3(gV.xy-g,1.)),N=Nw.x*uEX+Nw.y*uEY+Nw.z*uEZ;
    vec3 alb=t.rgb*t.rgb*uTeintPeau*exp(-r.y*(.10+.85*t.a)*vec3(.42,.72,.95)),c=coordFeu(Pp);float creux=smoothstep(.10,.55,gV.w),I=feu(c,sqrt(f*f+.004))*creux,la=mix(clamp(dot(N,-uDB)*1.05+.06,0.,1.2),clamp(.30+.88*dot(N,normalize(uEZ*.35-uDB)),0.,1.2),uDiffus);
    // l'ombre du nez : on remonte vers la lampe en suivant le relief
    float om=1.;if(uDiffus>0.){vec3 cd=coordFeu(uEO+pm.x*uEX+pm.y*uEY+uFzM*uEZ);I=mix(I,.20*(1.-smoothstep(11.,30.,length(cd.xy)))*creux,uDiffus);}if(I>.002||halo(c,1.4)>.004){vec3 L=-vec3(dot(uDB,uEX),dot(uDB,uEY),dot(uDB,uEZ));if(L.z>.02){float s=1.4,o=1.;for(int i=0;i<12;i++){vec3 q=vec3(pm,gV.z)+L*s;o=min(o,1.+(q.z-formeV(q.xy,1.).z)/(mix(.10,.55,uDiffus)*s+.25));s*=1.32;}om=mix(1.,clamp(o,0.,1.),1.-.25*uDiffus);I*=om;}}
    vec3 som=vec3(I*la)*.62+(1.-uDiffus)*(halo(c,.35)*vec3(.34,.25,.20)+halo(c,1.1)*vec3(.20,.085,.055)+halo(c,3.2)*vec3(.055,.017,.010))*creux*om+uDiffus*I*(.16+.60*la);
    float nh=max(dot(N,normalize(-uDB-uEV)),0.),sp=(pow(nh,12.)*.026*(.4+.6*t.a)+pow(nh,42.)*.11*t.a*(1.+1.6*uDiffus))*(.6+.8*bruit(pm,f,2.1).r);
    col=mix(col,alb*(som*uLampe+uFond*(.45+.55*Nw.z)*mix(gV.w,1.,.3))+sp*I*uLampe*.6,wV);fluo*=1.-wV;
  }
  // la bandelette de fluorescéine, tenue devant la paupière : du papier, le bout orange
  if(uBande.w>0.){vec2 t=pm-uBande.xy,di=vec2(cos(uBande.z),sin(uBande.z));float a=dot(t,di),b=dot(t,vec2(-di.y,di.x)),R=2.3,fb=abs(zp+.8-uFzM)*uOuv*.7+.7/uK,dd=length(vec2(min(a-R,0.),b))-R;vec2 t2=t+vec2(sign(uDB.x)*.5,.35);float d2=length(vec2(min(dot(t2,di)-R,0.),dot(t2,vec2(-di.y,di.x))))-R;
    col*=1.-.42*smoothstep(.55,-.35,d2)*uBande.w;fluo*=1.-smoothstep(fb,-fb,dd)*uBande.w;vec4 n=bruit(t,fb,2.4);vec3 pc=vec3(.84,.82,.77)*(.94+.12*n.g);pc=mix(pc,vec3(.90,.36,.045)*(.90+.24*n.r),smoothstep(10.5,8.6,a+.9*(n.r-.5)));pc=mix(pc,vec3(.88,.55,.05),smoothstep(3.4,1.4,a+.9*(n.r-.5))*.75);
    vec3 cf=coordFeu(uEO+pm.x*uEX+pm.y*uEY+(zp+.8)*uEZ);vec3 so=(vec3(feu(cf,fb+.05)*mix(.72,.95,uDiffus))+(1.-uDiffus)*(halo(cf,.4)*vec3(.16,.13,.11)+halo(cf,1.4)*vec3(.09,.05,.035)))*uLampe+uFond;col=mix(col,pc*so*(.90+.10*smoothstep(R,0.,abs(b))),smoothstep(fb,-fb,dd)*uBande.w);}
  col=col+fluo;
  // le filtre jaune devant le microscope arrête le bleu
  col*=mix(vec3(1.),vec3(.96,.92,.010),uBarriere);
  if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
  S=vec4(max(col,0.),1.);
}`;

// Les cils : de vrais fils courbes dans l'espace. Ils suivent la paupière quand elle cligne, et deviennent flous quand la mise au point est plus loin.
const CIL_V = `#version 300 es
precision highp float;layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;layout(location=2) in vec4 aC;
uniform vec2 uT,uCentre;uniform float uK,uFzM,uOuv,uHautC,uTarse,uTarseB,uMargeH,uFinC,uLibre;uniform highp sampler2D tVisG;uniform vec3 uEX,uEY,uEZ,uDB;uniform float uDiffus;out vec3 vM;out vec4 vL;out float vG;
${GLSL_PAUP}
float zg(vec2 p){float r=length(p);return r<5.9?-7.8+sqrt(60.84-r*r):-12.917+sqrt(max(0.,139.24-min(r*r,130.)));}
vec3 place(float xs,float m,vec3 o,float ph){
  float e=.05,y=uHautC>.5?courbeH(xs):courbeB(xs),d=((uHautC>.5?courbeH(xs+e):courbeB(xs+e))-y)/e;vec2 t=normalize(vec2(1.,d)),n=uHautC>.5?vec2(-t.y,t.x):vec2(t.y,-t.x);
  n=normalize(.5*n+vec2(0.,uHautC>.5?.5:-.5));t=uHautC>.5?vec2(n.y,-n.x):vec2(-n.y,n.x);
  if(uHautC>.5)m+=.53*uMargeH;
  if(uHautC>.5&&uTarse>0.){float u=(xs+.1)/12.9;n=vec2(0.,1.);t=vec2(1.,0.);m+=uTarse*(9.1*pow(max(0.,1.-u*u),.40)-.62);ph=mix(ph,-1.05,uTarse);}
  if(uHautC<.5&&uTarseB>0.){float u=(xs+.1)/12.9;n=vec2(0.,-1.);t=vec2(1.,0.);m+=uTarseB*(5.7*pow(max(0.,1.-u*u),.72)-1.05);ph=mix(ph,-1.05,uTarseB);}float a=o.x*cos(ph)-o.z*sin(ph),z=o.x*sin(ph)+o.z*cos(ph);vec2 p=vec2(xs,y)+n*(m+a)+t*o.y;return vec3(p,max(zg(vec2(xs,y)),-7.)+1.35+z);}
float hV(vec2 p){return textureLod(tVisG,(p-vec2(${VIS.x.toFixed(1)},${VIS.y.toFixed(1)}))/vec2(${VIS.l.toFixed(1)},${VIS.h.toFixed(1)}),0.).z;}      // la hauteur du visage, pour le sourcil
void main(){
  float ferme=uHautC>.5?1.-uPaup.x:0.,ph=ferme*1.25;vec3 P,Q;if(uLibre>.5){float v=1.-aB.w;P=vec3(aA.xy,aA.z+v*hV(aA.xy));Q=vec3(aA.w,aB.x,aB.y+v*hV(vec2(aA.w,aB.x)));
    if(aB.z<-.5){vec2 o=vec2(dot(uDB,uEX),dot(uDB,uEY))/max(.3,-dot(uDB,uEZ));P.xy+=o*aA.z;Q.xy+=o*aB.y;P.z=hV(P.xy)+.01;Q.z=hV(Q.xy)+.01;}}else{      // l'ombre d'un micro-poil : couchée sur la peau, à l'opposé de la lampe
    P=place(aA.x,aA.y,vec3(aA.zw,aB.x),ph);Q=place(aA.x,aA.y,aB.yzw,ph);}
  vec2 d=Q.xy-P.xy;d=length(d)>1e-5?normalize(d):vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float f=abs(P.z-uFzM)*uOuv,w=aC.y*.5;vG=uLibre>.5?aB.z:0.;if(vG<-.5)f+=aA.z*mix(.04,.16,uDiffus);float W=w+f+.7/uK;
  P.xy+=n*aC.x*W;vM=P;vL=vec4(aC.x*W,w,f+.7/uK,uFinC>0.?aC.z*step(aA.x,uFinC):aC.z);vec2 s=(P.xy-uCentre)*uK/(uT*.5);gl_Position=vec4(s,0.,1.);}`;
const CIL_F = `#version 300 es
precision highp float;in vec3 vM;in vec4 vL;in float vG;out vec4 S;
uniform vec3 uEO,uEX,uEY,uEZ,uDB,uUb,uVb,uFl;uniform float uLarg,uLong,uConv,uDiffus,uFluo,uExc,uBarriere;uniform vec3 uLampe,uFond,uCil;uniform vec4 uBande;
float porte(float x,float l,float r){return smoothstep(-r,r,x+l)-smoothstep(-r,r,x-l);}
float S1(float t){return t/sqrt(1.+t*t);}
void main(){
  vec3 q=uEO+vM.x*uEX+vM.y*uEY+vM.z*uEZ-uFl;vec3 c=vec3(dot(q,uUb),dot(q,uVb),dot(q,uDB));float r=abs(c.z)*uConv+.03,I=porte(c.x,uLarg*.5,r)*(1.-smoothstep(uLong*.5-r,uLong*.5+r,length(c.xy)));
  I=mix(I,.20*(1.-smoothstep(9.,24.,length(c.xy))),uDiffus);float l=min(uLarg*.5,uLong*.443),L=uLong*.47,s=1.6,h=.25*(S1((c.x+l)/s)-S1((c.x-l)/s))*(S1((c.y+L)/s)-S1((c.y-L)/s))*(1.-uDiffus);
  float x=abs(vL.x),a=(1.-smoothstep(max(0.,vL.y-vL.z),vL.y+vL.z,x))*min(1.,(vL.y+.004)/(vL.y+vL.z*.55)),e=clamp(x/max(vL.y,vL.z),0.,1.);
  vec3 k=.45*uCil*((I*(.8+.4*(1.-e*e))+h*.35)*uLampe+uFond)+I*uLampe*.030*exp(-e*e*7.);
  if(vG>0.){float cl=smoothstep(.007,.015,uCil.r);k=mix(uCil*1.9,mix(vec3(.36,.22,.13),vec3(1.34,1.16,.86),cl),vG)*((I*(.80+.45*(1.-e*e))+h*.42)*uLampe+uFond)+I*uLampe*.05*cl*exp(-e*e*5.);}else if(vG<-.5){k=I*uLampe*vec3(.050,.014,.008);a*=smoothstep(0.,.05,I);}      // un micro-poil, clair ; son ombre
  k*=mix(vec3(1.),vec3(.96,.92,.010),uBarriere);if(uBande.w>0.){vec2 t=vM.xy-uBande.xy,di=vec2(cos(uBande.z),sin(uBande.z));a*=smoothstep(-.05,.15,length(vec2(min(dot(t,di)-2.3,0.),dot(t,vec2(-di.y,di.x))))-2.3);}S=vec4(k,a*vL.w);}`;
// Fabrique les cils d'une paupière (repris du skiascope : de petites mèches dont les pointes se rejoignent).
function faireCils(gl, graine, haut, dens = 1, colles = 0) {
  const al = aleatoire(graine * 7 + (haut ? 1 : 2)), PI = Math.PI, bor = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), pas = (a, b, x) => { const t = bor((x - a) / (b - a)); return t * t * (3 - 2 * t); }, xo = -14.4, xi = 13.9, M = [], C = [], V = [];
  for (let k = .006; k < 1; k += haut ? .0145 + .015 * al() : .024 + .024 * al()) M.push({ u: k, tourne: (haut ? .20 : .30) * al.n(), long: .84 + .30 * al(), leve: .24 * al.n() });
  M.forEach((m, i) => { const ici = i ? m.u - M[i - 1].u : .02, la = i + 1 < M.length ? M[i + 1].u - m.u : .02, large = .5 * (ici + la); let n = Math.floor((haut ? 150 : 74) * dens * large + al() * 1.1); for (let k = 0; k < n; k++) C.push({ u: m.u + large * .62 * al.n(), m: i, court: false }); n = Math.floor((haut ? 50 : 20) * dens * large + al()); for (let k = 0; k < n; k++) C.push({ u: m.u + large * 1.1 * al.n(), m: i, court: true }); });
  for (const o of C) {
    const u = bor(o.u, .004, .996), xs = haut ? xo + (xi - xo) * (.035 + .875 * u) : xo + (xi - xo) * (.075 + .79 * u), nez = pas(1.02, .72, u); if (al() > .35 + .65 * nez) continue; const q = M[o.m], rang = al(), bordB = 1.02 * (.45 + .55 * pas(-14.4, -9.9, xs) * pas(13.9, 8.8, xs)), m = haut ? .32 + .62 * rang : bordB - .06 + .55 * rang;
    const ext = pas(.75, 0, u); let L = haut ? (4.6 + 4.4 * Math.sin(PI * bor(.13 + .80 * u)) * (.72 + .5 * ext)) * (.80 + .30 * al()) : (2.3 + 2.3 * Math.sin(PI * bor(.12 + .8 * u))) * (.62 + .50 * al()); L *= q.long * (.50 + .50 * nez); if (al() < .14) L *= .62; if (o.court) L *= .24 + .30 * al();
    const psi = (haut ? -.90 + 1.56 * u : -.80 + 1.35 * u) + q.tourne + (o.court ? .26 : .05) * al.n(), f0 = haut ? .04 + .10 * al.n() : .92 + .16 * al.n(), f1 = haut ? 1.26 + q.leve + .10 * al.n() : .42 + .34 * al.n(), ep = (haut ? .092 : .064) * (.70 + .42 * al()) * (.55 + .45 * nez) * (o.court ? .52 : 1);
    const cq = colles && !o.court && (o.m * .618) % 1 < colles ? M[o.m - o.m % 2] : null, attire0 = (q.u - u) * (xi - xo) * (o.court ? .2 : haut ? .70 + .45 * al() : .60 + .55 * al()), attire = cq ? (cq.u - u) * (xi - xo) * .97 : attire0, tors = (cq ? .15 : 1) * ((o.court ? .5 : .13) * al.n() + 1.2 * q.tourne * (haut ? 1 : .5)), n = 18, P = []; let a = 0, b = 0, z = 0;
    for (let i = 0; i <= n; i++) { const t = i / n; P.push([a, b + attire * (cq ? pas(-.05, .70, t) : t * (.35 + .65 * t)), z, Math.max(.008, ep * (.55 + .45 * pas(0, .12, t)) * Math.pow(Math.max(0, 1 - Math.pow(t, 1.25)), .85))]); const g = pas(0, 1, Math.pow(t, .85)), f = f0 + (f1 - f0) * g, ps = psi * (haut ? .12 + 1.16 * pas(0, .80, t) : .30 + .85 * t) + tors * (haut ? 1.25 * (t - .40) : t - .3), h = L / n; a += Math.sin(f) * Math.cos(ps) * h; b += (Math.cos(f) * .10 + .98 * Math.abs(Math.sin(f))) * Math.sin(ps) * h; z += Math.cos(f) * Math.cos(ps * .5) * h; }
    const op = o.court ? .74 : haut ? .97 : .88, S = (i, c) => { const A = P[i], j = i < n ? i + 1 : i, B = P[j], Z = P[i < n ? i : i - 1], dx = B[0] - Z[0], dy = B[1] - Z[1], dz = B[2] - Z[2], r = pas(0, .10, i / n) * .7 + .3; V.push(xs, m, A[0], A[1], A[2], A[0] + dx, A[1] + dy, A[2] + dz, c, A[3], op * r, i / n); };
    for (let i = 0; i <= n; i++) { if (i === 0 && V.length) { const d = V.slice(-12); V.push(...d); S(0, -1); } S(i, -1); S(i, 1); }
  }
  const va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); for (const i of [0, 1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, 16 * i); }
  gl.bindVertexArray(null); return { va, n: V.length / 12, b };
}

// Ce que l'oeil a de particulier, peint au calcul (aucune photo) : sur la cornée (13,2 mm de côté) et sur le blanc (40 × 26 mm).
// Cornée : rouge = prend le colorant, vert = opacité blanche, bleu = corps sombre. Blanc : rouge = sang, vert = chair, bleu = dépôt jaune.
function toileLesions(w, h, mmL, mmH) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.setTransform(w / mmL, 0, 0, -h / mmH, w / 2, h / 2); x.globalCompositeOperation = "lighter"; x.lineCap = x.lineJoin = "round"; return x;
}
const COUL = { r: a => `rgba(255,0,0,${a})`, v: a => `rgba(0,255,0,${a})`, b: a => `rgba(0,0,255,${a})` };
function tache(x, cx, cy, r, coul, a = 1, dur = 0) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, coul(a)); if (dur) g.addColorStop(dur, coul(a)); g.addColorStop(1, coul(0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
// une piqûre : une cellule de surface qui a pris le colorant, un coeur vif et un halo doux, jamais deux fois la même lumière
function piqure(x, al, u, v, k = 1) { const r = (.019 + .020 * al() * al()) * k, a = .62 + .38 * al(); tache(x, u, v, r * 2.7, COUL.r, .34 * a, .1); tache(x, u, v, r * 1.35, COUL.r, a, .45); if (al() < .38) { const d = al() * 6.283; tache(x, u + Math.cos(d) * r * 1.2, v + Math.sin(d) * r * 1.2, r * 1.05, COUL.r, .8 * a, .4); } }
// un contour irrégulier : des creux et des bosses de toutes tailles, les grands plus marqués que les petits
function contour(x, al, cx, cy, rx, ry, k, n = 110, rot = 0) { const o = []; for (let f = 2; f < 13; f++) o.push([f, (al() - .5) * 2.6 / Math.pow(f, .9), al() * 6.283]); const c = Math.cos(rot), s = Math.sin(rot); x.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; let m = 1; for (const [f, h, p] of o) m += k * h * Math.sin(f * a + p); const u = Math.cos(a) * rx * m, v = Math.sin(a) * ry * m; x.lineTo(cx + u * c - v * s, cy + u * s + v * c); } x.closePath(); }
const LESIONS = {
  corps(x, al, o) { const r = o.r || .14; tache(x, o.x, o.y, r * 4.4, COUL.v, .13); tache(x, o.x, o.y, r * 2.6, COUL.v, .12, .3); tache(x, o.x, o.y, r * 2.3, COUL.r, .55, .4); x.fillStyle = COUL.b(1); contour(x, al, o.x, o.y, r * 1.15, r * .85, .22, 40); x.fill(); },
  // une griffure : une bande courbe, plus large au milieu, aux bords arrachés. a : sens (radians), k : longueur sur largeur
  abrasion(x, al, o) {
    const L = o.r * (o.k || 1.4), d = o.a ?? -.7, c = Math.cos(d), s = Math.sin(d), cb = .16 * L * (al() < .5 ? 1 : -1), P = (u, v) => [o.x + u * c - v * s, o.y + u * s + v * c];
    const bord = () => { const h = []; for (let f = 1; f < 11; f++) h.push([f * 1.7, (al() - .5) * 1.1 / Math.pow(f, .8), al() * 6.283]); return t => h.reduce((m, [f, a, p]) => m + a * Math.sin(f * t * 1.6 + p), 0); };
    const bande = (larg, a) => { const e = bord(), f = bord(), n = 70; x.fillStyle = COUL.r(a); x.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, w = o.r * larg * Math.pow(Math.max(0, 1 - t * t), .38) * (1 + .30 * e(t)); x.lineTo(...P(t * L, cb * (1 - t * t) + w)); } for (let i = n; i >= 0; i--) { const t = i / n * 2 - 1, w = o.r * larg * Math.pow(Math.max(0, 1 - t * t), .38) * (1 + .30 * f(t)); x.lineTo(...P(t * L, cb * (1 - t * t) - w)); } x.closePath(); x.fill(); };
    tache(x, ...P(0, cb), o.r * 1.9, COUL.r, .15, .3); bande(.62, .42); bande(.50, .30); bande(.34, .25);
    for (let i = 0; i < 10; i++) { const t = al() * 2.2 - 1.1; tache(x, ...P(t * L, cb * (1 - t * t) + o.r * .8 * al.n()), .025 + .035 * al(), COUL.r, .85, .4); }
  },
  infiltrat(x, al, o) { const f = o.f || 1; tache(x, o.x, o.y, o.r * 1.25, COUL.v, .16 * f, .1); for (let i = 0; i < 30; i++) { const a = al() * 6.283, d = o.r * .72 * Math.pow(al(), .7) * (1 + .3 * Math.sin(3 * a + o.x)); tache(x, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .86, o.r * (.16 + .34 * al()), COUL.v, .15 * f, .1); } if (o.colore) { x.fillStyle = COUL.r(.9); contour(x, al, o.x, o.y, o.r * .42, o.r * .36, .2, 30); x.fill(); tache(x, o.x, o.y, o.r * .9, COUL.r, .3); } },
  dendrite(x, al, o) {
    const fil = (u, v, d, l, w, plus) => { const m = Math.max(4, Math.round(l / .10)); let tour = .10 * al.n(); for (let i = 0; i < m; i++) { tour = .7 * tour + .11 * al.n(); d += tour; const a = u + Math.cos(d) * l / m, b = v + Math.sin(d) * l / m; x.strokeStyle = COUL.r(.80); x.lineWidth = w * (.75 + .6 * al()); x.beginPath(); x.moveTo(u, v); x.lineTo(a, b); x.stroke(); x.strokeStyle = COUL.v(.004); x.lineWidth = w * 2.6; x.stroke(); u = a; v = b; if (plus) plus(i / m, u, v, d); } tache(x, u, v, w * (1.05 + .35 * al()), COUL.r, .95, .55); };
    const L = o.l || 2.6, a0 = o.a || .6; let cote = 1, der = -1; fil(o.x - Math.cos(a0) * L / 2, o.y - Math.sin(a0) * L / 2, a0, L, .10, (t, u, v, d) => { if (t < .12 || t > .93 || t - der < .15 || al() < .3) return; der = t; cote = -cote; const l = (.42 + .50 * al()) * (1 - .35 * Math.abs(t - .5)); let fait = false; fil(u, v, d + cote * (.85 + .45 * al()), l, .080, (q, a, b, e) => { if (fait || q < .45 || al() < .5) return; fait = true; fil(a, b, e + (al() < .5 ? -1 : 1) * .95, .20 + .16 * al(), .065); }); });
    for (let i = 0; i < 8; i++) tache(x, o.x + 1.1 * al.n(), o.y + 1.1 * al.n(), .03 + .02 * al(), COUL.r, .8, .5);
  },
  rayures(x, al, o) { for (let i = 0; i < (o.n || 7); i++) { const a = (o.a ?? 1.4) + .28 * al.n(), u = o.x + .5 * al.n(), v = o.y + .5 * al.n(), l = .5 + 1.1 * al(); x.strokeStyle = COUL.r(.9); x.lineWidth = .035 + .03 * al(); x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a + .1) * l * .5, v + Math.sin(a + .1) * l * .5, u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); } },
  arc(x, al, o) { const L = (o.a - o.de) * Math.PI / 180, n = 60; let w = .5; for (let i = 0; i <= n; i++) { const t = i / n, a = o.de * Math.PI / 180 + L * t, bout = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.04 - .02))), .45); w = .72 * w + .28 * al(); const r = o.r + .05 * Math.sin(t * 7 + 1) + .035 * al.n(), e = (.045 + .11 * w) * bout; if (al() > .06) tache(x, Math.cos(a) * r, Math.sin(a) * r, e, COUL.r, .75, .5); if (al() < .4) tache(x, Math.cos(a + .02 * al.n()) * (r + .16 * al.n()), Math.sin(a + .02 * al.n()) * (r + .16 * al.n()), .022 + .03 * al(), COUL.r, .8, .4); } },
  points(x, al, o) { for (let i = 0; i < o.n; i++) { const u = o.x + o.rx * al.n() * .5, v = o.y + o.ry * al.n() * .5; if (Math.hypot(u, v) > 5.7) continue; piqure(x, al, u, v, 1.6); } if (o.voile) { x.save(); x.translate(o.x, o.y); x.scale(o.rx, o.ry); tache(x, 0, 0, 1, COUL.r, o.voile, .2); x.restore(); } },
  // des points en couronne, plus serrés près du bord : le produit d'entretien
  couronne(x, al, o) { for (let i = 0; i < o.n; i++) { const dans = al() < .75, r = dans ? 3.5 + 2 * al() : 3.6 * Math.sqrt(al()), a = al() * 6.283; piqure(x, al, Math.cos(a) * r, Math.sin(a) * r, 1.35); } },
  // un triangle de points : serrés du côté de la lentille, rares vers le bord. cote : 1 à droite de l'image, -1 à gauche
  aile(x, al, o) { for (let i = 0; i < o.n; i++) { const t = Math.pow(al(), 2), u = 4.1 + 1.55 * t + .10 * al.n(), v = (al() * 2 - 1) * 1.55 * (1 - .78 * t) - .25; piqure(x, al, o.cote * u * Math.cos(v / 6), v, 1.45); } },
  depots(x, al, o) { for (let i = 0; i < o.n; i++) { const t = al(), v = -1.2 - 3.6 * t, u = al.n() * (.4 + 1.1 * t); tache(x, u, v, .035 + .055 * al() * al(), COUL.v, .80, .35); } },
  // niveau licence : une tache au bord découpé, une autre dont le bord se perd dans un gris
  nette(x, al, o) { for (const [k, a] of [[1, .13], [.95, .13], [.88, .12]]) { x.fillStyle = COUL.v(a); contour(x, al, o.x, o.y, o.r * k, o.r * k * .8, .07, 90); x.fill(); } for (let i = 0; i < 18; i++) { const a = al() * 6.283, d = o.r * .62 * Math.sqrt(al()); tache(x, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .78, o.r * (.10 + .2 * al()), COUL.v, .13, .3); } },
  floue(x, al, o) { tache(x, o.x, o.y, o.r * 2.6, COUL.v, .26); for (let i = 0; i < 9; i++) { const a = al() * 6.283, d = o.r * .75 * Math.sqrt(al()); tache(x, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .85, o.r * (.8 + .7 * al()), COUL.v, .085); } },
  cicatrice(x, al, o) { tache(x, o.x, o.y, o.r * 1.35, COUL.v, .16, .3); for (let i = 0; i < 46; i++) { const a = al() * 6.283, d = o.r * .78 * Math.sqrt(al()) * (1 + .22 * Math.sin(3 * a + o.y * 5) + .12 * Math.sin(7 * a)); tache(x, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .82, o.r * (.12 + .22 * al()), COUL.v, .17, .25); } },
};
const LESIONS_B = {
  sang(x, al, o) { for (let i = 0; i < 10; i++) { const a = al() * 6.283; tache(x, o.x + Math.cos(a) * o.rx * .62, o.y + Math.sin(a) * o.ry * .62, o.rx * (.30 + .30 * al()), COUL.r, .30); } x.fillStyle = COUL.r(.42); contour(x, al, o.x, o.y, o.rx, o.ry, .15, 90); x.fill(); x.fillStyle = COUL.r(.30); contour(x, al, o.x, o.y, o.rx * .82, o.ry * .80, .20, 90); x.fill(); },
  // une aile de chair : la tête sur la cornée, le corps qui s'élargit vers le nez et se perd dans le blanc
  pterygion(x, al, o) {
    const s = o.cote || 1, t = 6.18 - o.avance, Lg = 7.6, n = 40, h = u => .26 + 2.9 * Math.pow(u, .72);
    for (let c = 0; c < 12; c++) { const e = 1 - c * .062, p = al() * 6, q = al() * 6; x.fillStyle = COUL.v(.135); x.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; x.lineTo(s * (t + (1 - e) * .9 + u * Lg), h(u) * e * (1 + .05 * Math.sin(u * 15 + p) + .03 * Math.sin(u * 37 + q)) - .2 * u); } for (let i = n; i >= 0; i--) { const u = i / n; x.lineTo(s * (t + (1 - e) * .9 + u * Lg), -h(u) * e * .92 * (1 + .05 * Math.sin(u * 13 + q) + .03 * Math.sin(u * 31 + p)) - .2 * u); } x.closePath(); x.fill(); }
    const g = x.createLinearGradient(s * (t + 2.2), 0, s * (t + Lg), 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.45, "rgba(0,0,0,.42)"); g.addColorStop(.8, "rgba(0,0,0,.86)"); g.addColorStop(1, "rgba(0,0,0,1)"); x.save(); x.globalCompositeOperation = "source-over"; x.fillStyle = g; x.fillRect(s > 0 ? t + 2.2 : -20, -13, s > 0 ? 20 : 20 - t - 2.2, 26); x.restore();
  },
  pinguecula(x, al, o) { const c = o.x > 0 ? 1 : -1, r = o.r || 1; for (let i = 0; i < 90; i++) { const u = Math.pow(al(), .8), w = (1 - .72 * u) * .86 * r, v = (al() * 2 - 1) * w; tache(x, o.x + c * (u * 2 - .85) * r, o.y + v, (.20 + .30 * al()) * r, COUL.b, .17, .25); } tache(x, o.x - c * .15 * r, o.y, .95 * r, COUL.b, .45, .2); },
};
function texLesions(gl, x) { const t = gl.createTexture(), c = x.canvas; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { t, w: c.width, h: c.height, mip: true }; }
function peindreCornee(gl, liste, graine) { const x = toileLesions(1024, 1024, 13.2, 13.2), al = aleatoire(graine * 13 + 5); for (const o of liste) LESIONS[o.t] && LESIONS[o.t](x, al, o); return texLesions(gl, x); }
function peindreBlanc(gl, liste, graine) { const x = toileLesions(1024, 666, 40, 26), al = aleatoire(graine * 17 + 3); for (const o of liste) if (LESIONS_B[o.t]) { LESIONS_B[o.t](x, al, o); if (o.t === "sang") { x.save(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(0, 0, 6.35, 0, 7); x.fill(); x.globalCompositeOperation = "destination-over"; x.fillStyle = "#000"; x.fillRect(-20, -13, 40, 26); x.restore(); } } return texLesions(gl, x); }

// Le moteur : l'état de la lampe et du patient, puis l'image. Un seul objet, sans rien savoir de la page.
const REDUIRE_F = `#version 300 es
precision highp float;in vec2 u;out vec4 S;uniform sampler2D t;uniform vec2 uP;void main(){vec3 s=vec3(0.);for(int j=-1;j<=1;j+=2)for(int i=-1;i<=1;i+=2)s+=min(texture(t,u+uP*vec2(i,j)).rgb,vec3(24.));S=vec4(s*.25,1.);}`;
const FLOU_F = `#version 300 es
precision highp float;in vec2 u;out vec4 S;uniform sampler2D t;uniform vec2 uP;void main(){vec3 s=texture(t,u).rgb*.2042;for(int i=1;i<=3;i++){float x=i==1?1.407:i==2?3.294:5.201,w=i==1?.3045:i==2?.0822:.0112;s+=(texture(t,u+uP*x).rgb+texture(t,u-uP*x).rgb)*w;}S=vec4(s,1.);}`;
const FIN_F = `#version 300 es
precision highp float;in vec2 u;out vec4 S;uniform sampler2D t,a,b,c;uniform vec2 uT;uniform float uExpo,uRayon,uGrain,uHasard,uSatu;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=gl_FragCoord.xy-uT*.5;float r=length(p)/uRayon;
  // un tout petit écart de couleur au bord du champ, comme dans un vrai microscope
  vec2 d=p/uT*.0016*r*r;vec3 x=vec3(texture(t,u+d).r,texture(t,u).g,texture(t,u-d).b);
  x=x*.93+texture(a,u).rgb*.040+texture(b,u).rgb*.022+texture(c,u).rgb*.012;x*=1.-.30*smoothstep(.35,1.,r);
  float g=hh(gl_FragCoord.xy+uHasard*91.7)-.5;x*=uExpo;x+=(sqrt(max(x,0.)+.0006))*g*uGrain;
  // la réponse de l'oeil : ce qui est trop éclairé blanchit
  x=max(x,0.);float lx=dot(x,vec3(.25,.65,.10));vec3 y=mix(1.-exp(-x),min(x*(1.-exp(-lx))/max(lx,1e-4),1.),.5);float l=dot(y,vec3(.25,.65,.10));y=max(mix(vec3(l),y,uSatu),0.);   // la moitié du chemin garde la couleur : un iris clair reste bleu sous la fente
  y=mix(12.92*y,1.055*pow(max(y,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),y));
  y*=1.-smoothstep(.988,1.004,r);S=vec4(y+(hh(gl_FragCoord.xy+3.)-.5)/255.,1.);}`;
const GROSS = { 3: 72, 6: 35.1, 10: 22.5, 16: 14.1, 25: 8.8, 40: 5.6 };           // grossissement : champ vu, en mm (notice Topcon SL-D701)
const LOUPE = 2.5;                                                                // à 40 fois, un agrandissement de plus : l'écran d'un téléphone est plus petit qu'un oculaire
const OUVERTURE = { 3: .030, 6: .030, 10: .036, 16: .044, 25: .052, 40: .058 };        // finesse de la mise au point : plus on grossit, plus elle est courte
const FILTRES = { blanc: { c: [1, .955, .865], x: .16, e: 1 }, bleu: { c: [.010, .036, .95], x: 1, e: 1.9 }, vert: { c: [.045, .82, .25], x: .02, e: 1.1 }, gris: { c: [.1, .0955, .0865], x: .016, e: 1 } };
const REGLAGES = { g: 10, x: 0, y: 0, z: -.3, angle: -45, larg: 1, haut: 9, rot: 0, incl: 0, decale: 0, inten: .5, filtre: "blanc", jaune: false, diffuseur: false, fond: .15, oeil: 0 };
const PATIENT = { iris: "marron", graine: 3, peau: "medium", age: 25, zi: -3.63, zr: -4.02, bombe: .10, crist: 3.69, jaune: .05, rougeur: .7, rougeurL: .35, larme: .26, but: 14, poussiere: 1, regard: [0, 0], paupieres: [1, 1, 0, 0], pupMin: 1.35, pupMax: 2.9, fluo: 0, neo: 0, oedeme: 0, plis: 0, tyndall: 0, arc: 0, guttata: 0, noyau: 0, cortex: 0, scp: 0, voile: 0, piq: [0, 0, -2, 3], croutes: 0, colles: 0, teint: [1, 1, 1], cornee: [], blanc: [], calP: [.03, .12, .25, .75], micro: 0, lissa: 0, tarse: 0, tarseB: 0, papilles: 0, bouchons: 0, rompt: 0, lentille: null, naevus: [0, 0, 1, 0], cone: [0, 0, 1, 0], coneA: [0, 0, 0], implant: 0, perles: 0, ovale: 0, rugueux: 0, neoH: 0, rougeH: 0, epais: 1, cellules: .07, carre: 0, gras: 0, grasLent: 0, depots: 0, coupee: 0, rouC: null, rouL: null, margeH: 0, bouchonsH: 0, zones: null, meats: [0, 0], neoS: [0, 0, 0], goutte: [0, 0, 1], bosse: [0, 0, 1, 0], bande: [0, 0, 0, 0], piqB: [0, 0], basT: null, kysteB: [0, 0, 0], mucus: 0, chemose: 0, fantome: 0, vacuoles: 0, plisB: [0, 0] };
const ZERO4 = [0, 0, 0, 0];
// les dimensions selon l'âge (mesures en IRM et au Scheimpflug) : le cristallin grossit et la chambre se réduit
const selonAge = age => ({ age, crist: 3.237 + .018 * age, zi: -(3.90 - .011 * age), zr: -(4.24 - .0085 * age), bombe: .06 + .0022 * age, jaune: Math.max(0, (age - 22) / 75), pupMin: Math.max(1, 1.5 - .006 * age), pupMax: 3.35 - .018 * age });
// l'angle : f = 0 grand ouvert, 1 presque fermé ; angleVH(rapport) cherche l'iris qui donne ce rapport espace / cornée au Van Herick
const fermeture = (f, age = 25) => { const a = selonAge(age), m = (x, y) => x + (y - x) * f; return { ...a, zi: m(a.zi, -2.86), zr: m(a.zr, -3.24), bombe: m(a.bombe, .40) }; };
const VH_REG = { x: -5.5, y: 0, z: -2.47, angle: -60, larg: .1, decale: 0 };
// ce que l'image montre : les bords de la lumière, pas son milieu ; sur l'iris elle se pose sur les crêtes, 0,06 mm en avant
const bordsVH = (P, r = VH_REG, y = 0, pup = 2.45) => { const c = Math.sign(r.angle) || -1, b = s => Geo.coupe({ ...r, decale: r.decale + s * (r.larg / 2 + .01) }, y, P, pup), g = b(c), d = b(-c); return [g.avant, d.arriere, g.iris === null ? null : g.iris + c * .06]; };
function angleVH(rapport, age = 60) { let l = 0, h = 1.15; for (let i = 0; i < 26; i++) { const m = (l + h) / 2, [a, b, q] = bordsVH({ ...PATIENT, ...fermeture(m, age) }); q !== null && (q - b) / (b - a) > rapport ? l = m : h = m; } return fermeture((l + h) / 2, age); }
const V3 = { p: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n: a => { const l = Math.hypot(...a); return a.map(v => v / l); }, k: (a, k) => a.map(v => v * k), a: (a, b) => a.map((v, i) => v + b[i]) };
class Lampe {
  constructor(toile, { qualite = 1 } = {}) {
    this.toile = toile; const gl = this.gl = toile.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); if (!gl) throw new Error("webgl2");
    this.demi = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")); gl.getExtension("OES_texture_float_linear");
    this.P = { vide: gl.createVertexArray() }; gl.bindVertexArray(this.P.vide); this.qualite = qualite; this.reg = { ...REGLAGES }; this.pat = { ...PATIENT }; this.pup = 2.2; this.T = {}; this.cles = {}; this.oscille = [0, 0]; this.film = [0, 0]; this.depuis = 5; this.cligne = 1; this.temps = 0; this.expo = 1;
    const G = OutilsGL; this.pS = G.prog(gl, GLSL_SOMMET, SCENE_F, "scène"); this.pC = G.prog(gl, CIL_V, CIL_F, "cils"); this.pR = G.prog(gl, GLSL_SOMMET, REDUIRE_F, "réduire"); this.pF = G.prog(gl, GLSL_SOMMET, FLOU_F, "flou"); this.pE = G.prog(gl, GLSL_SOMMET, FIN_F, "fin");
  }
  // les programmes qui cuisent la matière se compilent tous en même temps, sans bloquer la page
  compiler() { const gl = this.gl, P = this.P, G = OutilsGL; for (const [k, f] of [["bruit", CUIRE_BRUIT], ["endo", CUIRE_ENDO], ["points", CUIRE_POINTS], ["finir", FINIR_IRIS], ["peau", CUIRE_PEAU]]) P[k] = P[k] || G.prog(gl, GLSL_SOMMET, f, k); P.fibre = P.fibre || G.prog(gl, FIBRE_V, FIBRE_F, "fibres"); P.vais = P.vais || G.prog(gl, VAISSEAU_V, VAISSEAU_F, "vaisseaux"); }
  programmes() { const P = this.P; return [this.pR, this.pF, this.pE, this.pC, P.bruit, P.endo, P.points, P.peau, P.fibre, P.vais, P.finir, this.pS]; }
  pret(p) { const gl = this.gl, e = this.par ??= gl.getExtension("KHR_parallel_shader_compile"); return !e || gl.getProgramParameter(p, e.COMPLETION_STATUS_KHR); }
  // cuit ce qui a changé chez le patient, et rien d'autre ; morceau par morceau si on veut laisser respirer la page
  cuire() { for (const f of this.morceaux()) f(); }
  morceaux() {
    const l = [], gl = this.gl, P = this.P, p = this.pat, T = this.T, faire = (nom, cle, f) => l.push(() => { if (this.cles[nom] === cle) return; OutilsGL.jeter(gl, T[nom]); T[nom] = f(); this.cles[nom] = cle; gl.bindVertexArray(P.vide); });
    faire("bruit", 1, () => cuireSimple(gl, P, "bruit", CUIRE_BRUIT, 512, 512)); faire("endo", 1, () => cuireSimple(gl, P, "endo", CUIRE_ENDO, 512, 512)); faire("points", 1, () => cuireSimple(gl, P, "points", CUIRE_POINTS, 512, 512));
    faire("iris", p.iris + p.graine, () => cuireIris(gl, P, p.iris, p.graine)); faire("vais", p.graine, () => cuireVaisseaux(gl, P, p.graine)); faire("limbe", p.graine, () => cuireLimbe(gl, P, p.graine));
    faire("peauH", p.peau + p.croutes, () => cuirePeau(gl, P, p.peau, true, p.croutes)); faire("peauB", p.peau + p.croutes, () => cuirePeau(gl, P, p.peau, false, p.croutes));
    faire("cal", p.graine + JSON.stringify(p.cornee), () => p.cornee.length ? peindreCornee(gl, p.cornee, p.graine) : null); faire("calB", p.graine + JSON.stringify(p.blanc), () => p.blanc.length ? peindreBlanc(gl, p.blanc, p.graine) : null);
    l.push(() => { const c = p.graine + ":" + p.colles; if (this.cles.cils === c) return; this.cH = faireCils(gl, p.graine, true, PEAUX[p.peau].cils, p.colles); this.cB = faireCils(gl, p.graine, false, PEAUX[p.peau].cils, p.colles); this.cles.cils = c; gl.bindVertexArray(P.vide); }); return l;
  }
  // la lentille posée : type (1 souple, 2 rigide), rayon, rayon de courbure, repère. Sa place (this.pose) bouge avec le clignement.
  lentille() { const c = this.pat.lentille, q = this.pose || [0, 0, 0]; if (!c) return { uTire: [0, 0], uLen: [0, 0, 0, 7.1], uLenB: [7.8, 0, 0, 0], uT0: 0, uRep: -Math.PI / 2, uDepot: 0, uLenP: [4.2, 11.5, 0, 1e4], uLenM: ZERO4 }; const rig = c.type === "rigide"; return { uTire: c.tire && this.tire || [0, 0], uLen: [rig ? 2 : 1, q[0], q[1], c.diam / 2], uLenB: [c.r0 || 8.6, c.tor || 0, c.repere ? 1 : 0, c.teinte ?? .6], uT0: rig ? Geo.appui(c.r0, c.tor || 0, c.bandeau, c.leve) : 0, uLenP: [c.bandeau || 4.2, c.leve || 11.5, c.sec || 0, c.rompt || 1e4], uLenM: c.semis || [3.1, 7.4, 2.2, 0], uRep: -Math.PI / 2 + ((c.rotation || 0) + (q[2] || 0)) * Math.PI / 180, uDepot: c.depot || 0 }; }
  // du monde au repère de l'oeil, la lumière, la pupille : tout ce qui se calcule une fois par image
  repere() {
    const r = this.reg, p = this.pat, g = Math.PI / 180, a = r.angle * g, i = r.incl * g, Ld = [Math.sin(a) * Math.cos(i), -Math.sin(i), Math.cos(a) * Math.cos(i)], U0 = V3.n(V3.x([0, 1, 0], Ld)), V0 = V3.x(Ld, U0), c = Math.cos(r.rot * g), s = Math.sin(r.rot * g), U = V3.a(V3.k(U0, c), V3.k(V0, s)), V = V3.a(V3.k(U0, -s), V3.k(V0, c));
    const R = this.regard || p.regard, gx = (R[0] + this.oscille[0]) * g, gy = (R[1] + this.oscille[1]) * g, C = [0, 0, OEIL.ZG], cx = Math.cos(gx), sx = Math.sin(gx), cy = Math.cos(gy), sy = Math.sin(gy);
    // colonnes : où vont les axes de l'oeil dans le monde (regard à droite gx > 0, en haut gy > 0)
    const ex = [cx, 0, -sx], ey = [-sx * sy, cy, -cx * sy], ez = [sx * cy, sy, cx * cy], M = v => [V3.p(v, ex), V3.p(v, ey), V3.p(v, ez)], Pt = v => V3.a(M(V3.a(v, V3.k(C, -1))), C);
    const F = [r.x, r.y, r.z], Fl = V3.a(F, V3.k(U0, r.decale)), o = { uEO: Pt([0, 0, 0]), uEX: M([1, 0, 0]), uEY: M([0, 1, 0]), uEZ: M([0, 0, 1]), uDB: M(V3.k(Ld, -1)), uUb: M(U), uVb: M(V), uFl: Pt(Fl) }; o.uEV = V3.k(o.uEZ, -1); const zo = r.z + (r.oeil || 0); o.uFz = V3.p(Pt([r.x, r.y, zo]), o.uEV); o.uFzM = zo; return o;      // r.oeil : un oculaire mal réglé fait voir net devant ou derrière la fente
  }
  feu(o, P) {   // le même faisceau que dans la scène, pour les calculs d'ensemble
    const r = this.reg; let q = [P[0] - o.uFl[0], P[1] - o.uFl[1], P[2] - o.uFl[2]]; if (r.diffuseur && this.visage) q = V3.a(q, V3.k(o.uEZ, o.uFzM - V3.p(V3.a(P, V3.k(o.uEO, -1)), o.uEZ)));
    const x = V3.p(q, o.uUb), y = V3.p(q, o.uVb), d = Math.hypot(x, y); if (r.diffuseur) { if (!this.visage) return .20; const t = Math.min(1, Math.max(0, (d - 11) / 19)); return .20 * (1 - t * t * (3 - 2 * t)); }      // sur le nez, le diffuseur n'éclaire plus la pupille
    const f = Math.abs(V3.p(q, o.uDB)) * .022 + .02, m = t => Math.min(1, Math.max(0, .5 + t / (2 * f)));
    return m(r.larg / 2 - Math.abs(x)) * m(r.haut / 2 - d) * Math.min(1, r.larg / f / 2 + .0001);
  }
  avancer(dt) {   // la pupille réagit à la lumière qui entre
    const o = this.repere(), r = this.reg, p = this.pat, f = FILTRES[r.filtre]; let s = 0, sc = 0; for (let i = 0; i < 24; i++) { const a = i * 2.39996, d = 2.2 * Math.sqrt((i + .5) / 24); s += this.feu(o, [Math.cos(a) * d, Math.sin(a) * d, -2.6]) / 24; } for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, P = [Math.cos(a) * 5.95, Math.sin(a) * 5.95, -2.72]; if (r.diffuseur || V3.p(o.uDB, [P[0], P[1], 5.08]) < .8) sc += this.feu(o, P) / 48; }      // un point du limbe caché derrière la cornée ne reçoit pas la fente
    // la lueur du fond : la lumière qui passe par la pupille, à sa vraie taille (vue 1,12 fois plus grande à travers la cornée)
    let q = 0; const rp = this.pup * 1.12; for (let i = 0; i < 160; i++) { const a = i * 2.39996, d = rp * Math.sqrt((i + .5) / 160); q += this.feu(o, [Math.cos(a) * d, Math.sin(a) * d, -2.6]) / 160; }
    const L = Math.pow(r.inten, 1.6), entre = s * L * (f.c[0] + f.c[1] + f.c[2]) / 2.8 + .02 * r.fond; this.entre = q * rp * rp / 4.84; this.scl = sc; const but = p.pupMin + (p.pupMax - p.pupMin) / (1 + Math.pow(9 * entre, .62)); const k = dt > 0 ? 1 - Math.exp(-dt / (but < this.pup ? .28 : .85)) : 1; this.pup += (but - this.pup) * k; return this.pup;
  }
  // l'oeil de l'observateur s'habitue : une fente très fine paraît moins sombre qu'elle ne l'est
  adapter() { const r = this.reg, champ = GROSS[r.g], A = Math.PI * champ * champ / 4, a = r.diffuseur ? .55 : Math.min(r.larg, r.haut * .8) * Math.min(r.haut, champ) / A, L = Math.pow(r.inten, 1.6), petit = this.pat.carre ? Math.min(1, Math.max(0, 3.4 - r.haut)) : 0;      // niveau licence : devant un petit carré à pleine lumière, l'oeil se règle sur le carré, qui reste lisible
    return this.expo * (.72 + 4.2 * Math.exp(-9 * Math.pow(a * L, .62))) * (1 - petit * (1 - Math.min(1, .35 / L))); }
  taille(w, h) { const gl = this.gl, G = OutilsGL; if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.toile.width = w; this.toile.height = h; const B = this.B || {}; for (const k in B) G.jeter(gl, B[k]); const f = this.demi ? "16" : "8", q = n => [Math.max(2, w >> n), Math.max(2, h >> n)]; this.B = { s: G.cible(gl, w, h, { fmt: f }), a: G.cible(gl, ...q(2), { fmt: f }), a2: G.cible(gl, ...q(2), { fmt: f }), b: G.cible(gl, ...q(4), { fmt: f }), b2: G.cible(gl, ...q(4), { fmt: f }), c: G.cible(gl, ...q(6), { fmt: f }), c2: G.cible(gl, ...q(6), { fmt: f }) }; }
  dessiner({ centre, fige = false } = {}) {
    const gl = this.gl, G = OutilsGL, r = this.reg, p = this.pat, T = this.T, B = this.B, w = this.w, h = this.h, f = FILTRES[r.filtre], o = this.repere(), champ = GROSS[r.g] / (r.loupe === true ? LOUPE : r.loupe || 1), K = Math.min(w, h) / champ, L = Math.pow(r.inten, 1.6) * 3.2, lampe = f.c.map(v => v * L), ang = Math.acos(Math.min(1, Math.max(-1, -V3.p(o.uDB, V3.k(o.uEV, -1))))) * 180 / Math.PI, haz = fige ? .37 : Math.random();
    const ouv = r.ouv || OUVERTURE[r.g], commun = { uT: [w, h], uCentre: [r.x, r.y], uK: K, uFzM: o.uFzM, uOuv: ouv, uPaup: [p.paupieres[0] * this.cligne, p.paupieres[1], p.paupieres[2], p.paupieres[3]], ...o, uLarg: Math.max(.012, r.larg), uLong: r.haut, uConv: .022, uDiffus: r.diffuseur ? 1 : 0, uLampe: lampe, uFond: V3.k([1, .93, .84].map((v, i) => v * (r.filtre === "bleu" ? f.c[i] * 1.2 : 1)), r.fond * .16), uFluo: p.fluo, uExc: f.x * L, uBarriere: r.jaune ? 1 : 0 };
    G.verifier(gl, this.pS); gl.disable(gl.BLEND);
    const a = -1.5 / 100, vu = this.visage && Visage.pret(this), vis = vu ? { uVis: 1, tVisG: T.visG, tVisP: T.visP } : { uVis: 0, tVisG: T.points, tVisP: T.points };      // le visage autour de l'oeil, au niveau licence seulement
    G.plein(gl, this.pS, B.s, { ...commun, uTemps: this.temps, uHasard: haz, uSource: [.050, .115], tIris: T.iris, tVais: T.vais, tLimbe: T.limbe, tPeauH: T.peauH, tPeauB: T.peauB, tBruit: T.bruit, tEndo: T.endo, tPoints: T.points,
      uPup: this.pup, uZI: p.zi, uZR: p.zr, uBombe: p.bombe, uCrist: p.crist, uRF: 13.43 - .072 * p.age, uRB: 5.481 - .013 * p.age, uAge: Math.min(1.15, Math.max(0, (p.age - 20) / 50)), uJaune: p.jaune, uRougeur: p.rougeur, uRougeurL: p.rougeurL, uReflet: r.diffuseur ? .0016 * L : this.entre * L * 1.1 * Math.exp(-Math.pow(ang / 9, 2)) + this.entre * L * .0012, uDiffScl: r.diffuseur ? 0 : this.scl * 2.2, uRelief: 1, uTeintPeau: p.teint, uLarme: p.larme, uDepuis: this.depuis, uFilm: this.film, uBut: p.but, uCalP: p.calP, uPoussiere: p.poussiere,
      uNeo: p.neo, uOedeme: p.oedeme, uPlis: p.plis, uTyndall: p.tyndall, uArcS: p.arc, uGuttata: p.guttata, uNuc: p.noyau, uCort: p.cortex, uSCP: p.scp, uVoile: p.voile, uPiq: p.piq,
      tCal: T.cal || T.points, tCalB: T.calB || T.points, uCal: T.cal ? 1 : 0, uCalB: T.calB ? 1 : 0, uMicro: p.micro, uLissa: p.lissa, uTarse: p.tarse, uTarseB: p.tarseB, uPapil: p.papilles, uBouchons: p.bouchons, uNaev: p.naevus, uCone: p.cone, uConeA: p.coneA, uImpl: [p.implant, p.perles], uOval: p.ovale, uRug: p.rugueux, uNeoH: p.neoH, uRougeH: p.rougeH, uEpais: p.epais, uCell: p.cellules, ...this.lentille(),
      // niveau licence, tout à zéro ailleurs : la fente courte à bouts droits, la couche de graisse (visible dans une fente de 2 mm), les dépôts, la rivière coupée
      uCarre: p.carre ? Math.min(1, Math.max(0, (2.4 - r.haut) / 1.2)) : 0, uGras: p.gras, uGrasY: 2.1 * (1 - Math.exp(-this.depuis / (p.grasLent ? .85 : .28))), uGrasV: p.gras && !r.diffuseur ? Math.min(1, Math.max(0, (r.larg - 1.1) / .7)) : 0, uDepots: p.depots, uRiv: p.coupee, uNappe: this.nappe || [3, 3],
      // rougeur [nez, tempe, haut, bas] ; paupière retournée { r, p } : [milieu, nez, tempe, près des cils, près du pli]
      uCotes: p.rouC ? 1 : 0, uRouC: p.rouC || ZERO4, uRouL: p.rouL || ZERO4, uMargeH: p.margeH, uBouH: p.bouchonsH, uTZ: p.zones ? 1 : 0, uTM: p.zones ? [p.zones.r[0], p.zones.p[0]] : [0, 0], uTR: p.zones ? p.zones.r.slice(1) : ZERO4, uTP: p.zones ? p.zones.p.slice(1) : ZERO4, uMeat: p.meats, uNeoS: p.neoS, uGoutte: p.goutte, uBosse: p.bosse, uBande: p.bande, uPiqB: p.piqB, uMarq: p.marque || ZERO4,
      // paupière du bas retournée [rougeur nez, rougeur tempe, grains, follicules], kyste ; mucus, conjonctive gonflée, vaisseaux vides, vacuoles, plis [nez, tempe]
      uTB: p.basT ? 1 : 0, uBas: p.basT || ZERO4, uKy: p.kysteB, uMucus: p.mucus, uChem: p.chemose, uFant: p.fantome, uVac: p.vacuoles, uPlB: p.plisB, ...vis });
    // les cils
    G.verifier(gl, this.pC); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.useProgram(this.pC); G.mettre(gl, this.pC, { ...commun, uTarse: p.tarse, uTarseB: p.tarseB, uMargeH: p.margeH, uFinC: p.meats[0] ? 7.1 : 0, uBande: p.bande, uCil: PEAUX[p.peau].cil, uLibre: 0, tVisG: vis.tVisG }); for (const [c, hb] of [[this.cB, 0], [this.cH, 1]]) { gl.uniform1f(G.lieu(gl, this.pC, "uHautC"), hb); gl.bindVertexArray(c.va); gl.drawArrays(gl.TRIANGLE_STRIP, 0, c.n); } if (vu) { const q = this.poilsV; gl.uniform1f(G.lieu(gl, this.pC, "uLibre"), 1); gl.uniform1f(G.lieu(gl, this.pC, "uFinC"), 0); gl.bindVertexArray(q.va); { const R = GROSS[r.g] / 2; if (r.g > 3 && r.x + R > 15 && r.y + R > -17) gl.drawArrays(gl.TRIANGLE_STRIP, q.narines, q.n - q.narines); } if (r.y + (GROSS[r.g] || 3) / 2 > 12) gl.drawArrays(gl.TRIANGLE_STRIP, 0, q.sourcil); if (r.x > 5 && r.y < -8) { gl.uniform3f(G.lieu(gl, this.pC, "uCil"), ...PEAUX[p.peau].cil.map(v => v * .5)); gl.drawArrays(gl.TRIANGLE_STRIP, q.sourcil, q.narines - q.sourcil); } } gl.bindVertexArray(this.P.vide); gl.disable(gl.BLEND);
    // la lumière qui bave un peu dans l'optique et dans l'oeil
    const red = (de, a) => G.plein(gl, this.pR, a, { t: de, uP: [.5 / a.w, .5 / a.h] }), fl = (x, y) => { G.plein(gl, this.pF, y, { t: x, uP: [1 / x.w, 0] }); G.plein(gl, this.pF, x, { t: y, uP: [0, 1 / x.h] }); };
    red(B.s, B.a); fl(B.a, B.a2); red(B.a, B.b); fl(B.b, B.b2); red(B.b, B.c); fl(B.c, B.c2); fl(B.c, B.c2);
    G.plein(gl, this.pE, null, { t: B.s, a: B.a, b: B.b, c: B.c, uT: [w, h], uExpo: this.adapter() * f.e * (r.diffuseur ? 3.1 : 1.45), uRayon: Math.min(w, h) / 2, uGrain: .020, uHasard: haz, uSatu: 1.10 }, [w, h]);
  }
}

// La même optique que l'image, en JavaScript : sert aux corrigés (Van Herick, Smith, larmes sous une lentille rigide), à la vue de dessus et aux contrôles.
const Geo = (() => {
  const { R1, R2, EP, ZG } = OEIL, C1 = [0, 0, -R1], C2 = [0, 0, -EP - R2], p = V3.p, a = V3.a, k = V3.k, n = V3.n;
  const refr = (I, N, e) => { const c = p(N, I), d = 1 - e * e * (1 - c * c); return d < 0 ? null : a(k(I, e), k(N, -(e * c + Math.sqrt(d)))); };
  const avant = (o, d, c, r) => { const q = a(o, k(c, -1)), b = p(q, d), h = b * b - p(q, q) + r * r; return h < 0 ? null : -b - Math.sqrt(h); };
  const zIris = (r, P, pup) => { const t = Math.min(1, Math.max(0, (r - pup) / (6 - pup))); return P.zi + (P.zr - P.zi) * t * t + P.bombe * 4 * t * (1 - t); };
  // le regard : de l'image (x, y) vers la cornée, puis l'iris
  function regard(x, y, P, pup) { const V = [0, 0, -1], o = [x, y, 30], s = avant(o, V, C1, R1); if (s === null) return null; const A = a(o, k(V, s)), n1 = n(a(A, k(C1, -1))), v1 = refr(V, n1, 1 / 1.376), s2 = avant(A, v1, C2, R2); if (s2 === null) return null; const B = a(A, k(v1, s2)), n2 = n(a(B, k(C2, -1))), v2 = refr(v1, n2, 1.376 / 1.336); let t = (P.zi - B[2]) / v2[2], Q; for (let i = 0; i < 8; i++) { Q = a(B, k(v2, t)); t = (zIris(Math.hypot(Q[0], Q[1]), P, pup) - B[2]) / v2[2]; } return { A, B, Q: a(B, k(v2, t)), v1, v2 }; }
  // par où entre la lumière qui arrive en Q (indice du milieu m)
  function entree(Q, D, m) { let q = a(Q, k(C1, -1)), e = k(n(k(D, -1)), R1); for (let i = 0; i < 14; i++) { const d = refr(D, k(e, 1 / R1), 1 / m), b = p(q, d); e = a(q, k(d, -(b + Math.sqrt(Math.max(0, b * b - p(q, q) + R1 * R1))))); } return a(e, C1); }
  const racine = (f, x0, x1) => { let u = f(x0); for (let i = 1; i <= 160; i++) { const x = x0 + (x1 - x0) * i / 160, v = f(x); if (u === null) { u = v; continue; } if (v === null) break; if (u * v <= 0) { let l = x0 + (x1 - x0) * (i - 1) / 160, h = x; for (let j = 0; j < 40; j++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } return (l + h) / 2; } u = v; } return null; };
  // Van Herick : fente à 60° du microscope, contre le limbe. cote = -1 à gauche de l'image, 1 à droite. Rend l'espace noir et l'épaisseur de la cornée, tels qu'on les voit.
  function vanHerick(P, cote = -1, angle = 60, bord = 5.5, pup = 2.7) { const g = angle * Math.PI / 180, D = [-cote * Math.sin(g), 0, -Math.cos(g)], U = [Math.cos(g), 0, -cote * Math.sin(g)], F = [cote * bord, 0, C1[2] + Math.sqrt(R1 * R1 - bord * bord)], tr = E => p(a(E, k(F, -1)), U), vu = x => regard(x, 0, P, pup);
    const f1 = cote * bord, f2 = racine(x => { const r = vu(x); return r && tr(entree(r.B, D, 1.376)); }, f1, f1 - cote * 2.2), f3 = racine(x => { const r = vu(x); return r && tr(entree(r.Q, D, 1.336)); }, f1 - cote * .02, f1 - cote * 6); if (f2 === null || f3 === null) return null; const e = Math.abs(f2 - f1), v = Math.max(0, (f1 - f3) * cote - e); return { cornee: e, espace: v, rapport: v / e, grade: grade(v / e), x: [f1, f2, f3] }; }
  // où tombe le milieu de la fente (verticale), à la hauteur y, tel qu'on le voit : face avant et arrière de la cornée, iris, cristallin
  function coupe(reg, y, P, pup) { const g = reg.angle * Math.PI / 180, D = [-Math.sin(g), 0, -Math.cos(g)], U = [Math.cos(g), 0, -Math.sin(g)], F = a([reg.x, reg.y, reg.z], k(U, reg.decale)), tr = E => p(a(E, k(F, -1)), U), x0 = -5.8, x1 = 5.8, zl = P.zi - .04, RF = 13.43 - .072 * P.age, RB = 5.481 - .013 * P.age, CF = [0, 0, zl - RF], CB = [0, 0, zl - P.crist + RB];
    const vu = x => regard(x, y, P, pup), ici = f => { const x = racine(x => { const r = vu(x); if (!r) return null; const E = f(r); return E ? tr(E) : null; }, x0, x1); return x; };
    const dansL = r => { const s = avant(r.B, r.v2, CF, RF); return s === null ? null : a(r.B, k(r.v2, s)); }, arr = r => { const q = a(r.B, k(CB, -1)), b = p(q, r.v2), h = b * b - p(q, q) + RB * RB; return h < 0 ? null : a(r.B, k(r.v2, -b + Math.sqrt(h))); };
    const iris = ici(r => entree(r.Q, D, 1.336)), q = iris === null ? null : vu(iris), surIris = q && Math.hypot(q.Q[0], q.Q[1]) > pup;
    return { avant: ici(r => r.A), arriere: ici(r => entree(r.B, D, 1.376)), iris: surIris ? iris : null, crist: ici(r => { const Q = dansL(r); return Q && entree(Q, D, 1.336); }), fond: ici(r => { const Q = arr(r); return Q && entree(Q, D, 1.336); }) }; }
  // Smith : fente couchée, lampe à 60°. On l'allonge jusqu'à ce que la ligne posée sur la cornée touche celle posée sur le cristallin.
  // xF : où la fente rencontre le plan de netteté. Rend les deux lignes telles qu'on les voit, et le trou noir entre elles (négatif : elles se recouvrent).
  function lignes(P, L, xF, pup = 2.7, angle = -60) { const g = angle * Math.PI / 180, c = -Math.sign(angle) || 1, D = [-Math.sin(g), 0, -Math.cos(g)], U = [Math.cos(g), 0, -Math.sin(g)], F = [xF, 0, C1[2] + Math.sqrt(R1 * R1 - xF * xF)], tr = E => p(a(E, k(F, -1)), U), vu = x => regard(x, 0, P, pup), RF = 13.43 - .072 * P.age, CF = [0, 0, P.zi - .04 - RF], ou = (f, s) => racine(x => { const r = vu(x), E = r && f(r); return E ? tr(E) - s : null; }, -5.8, 5.8);
    const arr = r => entree(r.B, D, 1.376), lens = r => { const s = avant(r.B, r.v2, CF, RF); return s === null ? null : entree(a(r.B, k(r.v2, s)), D, 1.336); }, cornee = [ou(r => r.A, -c * L / 2), ou(r => r.A, c * L / 2)], fin = ou(arr, c * L / 2), crist = [ou(lens, -c * L / 2), ou(lens, c * L / 2)]; return { cornee, fin, crist, trou: cornee[1] === null || crist[0] === null ? null : c * (crist[0] - cornee[1]) }; }
  // la longueur juste, quand les deux lignes se touchent au milieu de la pupille
  function smith(P, pup = 2.7, angle = -60) { const c = -Math.sign(angle) || 1; let xF = -c * 1.2, L = 2; for (let n = 0; n < 12; n++) { let l = .4, h = 4.5; for (let i = 0; i < 22; i++) { const m = (l + h) / 2, t = lignes(P, m, xF, pup, angle).trou; t !== null && t > 0 ? l = m : h = m; } L = (l + h) / 2; const q = lignes(P, L, xF, pup, angle).cornee[1]; if (q === null) break; xF -= q * .6; } return { L, xF }; }
  const grade = r => r < .02 ? 0 : r < .20 ? 1 : r < .30 ? 2 : r < .95 ? 3 : 4;
  // larmes sous une lentille rigide (mm) ; le serrage t0 est calé pour que la lentille touche juste
  const fl = (r, R, q) => (R - Math.sqrt(Math.max(.01, R * R - q * r * r))) / q, dos = (r, R0, a = 4.2, R2 = 11.5) => fl(Math.min(r, a), R0, 1) + (r > a ? fl(Math.min(r, a + .3), 9, 1) - fl(a, 9, 1) : 0) + (r > a + .3 ? fl(r, R2, 1) - fl(a + .3, R2, 1) : 0);
  const appui = (R0, tor = 0, a, R2) => { let m = 1e9; for (let r = 0; r <= 4.7; r += .05) for (let t = 0; t < 1.6; t += .2) m = Math.min(m, fl(r, 7.8 - tor * Math.sin(t) ** 2, .75) - dos(r, R0, a, R2)); return .002 - m; };
  const larme = (x, y, R0, tor, t0) => { const r = Math.hypot(x, y); return t0 + fl(r, 7.8 - tor * y * y / Math.max(r * r, .01), .75) - dos(r, R0); };
  return { regard, entree, vanHerick, smith, lignes, coupe, grade, larme, appui, zIris, refr, avant, racine, C1, C2 };
})();

// Le film de larmes : où et quand il se rompt vraiment. Même formule que dans la scène, lue sur la même carte de bruit : le corrigé parle de la tache que l'élève a vue.
const Film = {
  // l'image lit la carte en fin : ici aussi, sinon on raterait les petits trous (niveau 1 : 256 points, niveau 2 : 128)
  carte(l, n) { const c = l.cartesBruit || (l.cartesBruit = {}); if (c[n]) return c[n]; const gl = l.gl, N = 512 >> n, f = gl.createFramebuffer(), d = new Uint8Array(N * N * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.T.bruit.t, n); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); const t = Float32Array.from({ length: N * N }, (_, i) => d[i * 4] / 255); t.N = N; return c[n] = t; },
  lire(t, x, y) { const N = t.N; x = x * N - .5; y = y * N - .5; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, m = a => ((a % N) + N) % N, q = (a, b) => t[m(b) * N + m(a)]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; },
  // après un clignement : un nouveau film, réglé pour que la première tache noire s'ouvre à T secondes. Rend l'instant et l'endroit.
  renouveler(l, T) {
    const g = Film.carte(l, 1), t = Film.carte(l, 2), o = l.film = [Math.random() * 40, Math.random() * 40], q = [], p = l.pat, n = (x, y) => .62 * Film.lire(g, (x + o[0] + 7.7) / 11, ((y + o[1]) * .62 + 7.7) / 11) + .38 * Film.lire(t, (x + o[0] + 2.2) / 3.7, (y + o[1] + 2.2) / 3.7);
    for (let x = -5; x <= 5; x += .1) { const b = Relief.bords(x, p.paupieres); for (let y = -5; y <= 5; y += .1) if (x * x + y * y < 26 && y > b.b + .7 && y < b.h - .8) q.push([(n(x, y) * 2 + n(x - .1, y) + n(x + .1, y) + n(x, y - .1) + n(x, y + .1)) / 6, x, y]); }
    if (q.length < 3) return null; q.sort((a, b) => a[0] - b[0]); const d = q[2][0] - .30;      // œil fermé : pas de film à rompre
    p.but = (T - .3 - 9.1 * d) / (1 + 1.3 * d); return { t: T, x: q[0][1], y: q[0][2] };
  },
};

// La vie du patient : il cligne, son oeil bouge à peine, sa pupille réagit, la lentille se repose après chaque clignement.
class Vie {
  constructor(lampe, { calme = false } = {}) { this.l = lampe; this.calme = calme; this.t = 0; this.cl = null; this.prochain = 3.2; this.fixe = false; this.cible = [0, 0]; this.saut = 0; this.pousse = 0; this.regard = [0, 0]; }
  // un clignement : 0,35 s ; « garde ouvert » (fixe) arrête les clignements jusqu'à la demande
  cligner() { if (this.cl === null) { this.cl = 0; this.ferme = false; } }
  garder(oui) { this.fixe = oui; }
  pousser() { this.pousse = 1; }            // pousser la lentille vers le haut avec la paupière du bas
  avancer(dt) {
    const l = this.l, p = l.pat; this.t += dt; l.temps = this.t; l.depuis += dt;
    if (this.cl === null && !this.fixe && !this.calme && this.t > this.prochain) this.cligner();
    if (this.cl !== null) { this.cl += dt; const u = this.cl / .36; l.cligne = u < .32 ? 1 - Math.pow(u / .32, 1.4) : Math.min(1, Math.pow((u - .32) / .68, .75)); if (u >= .32 && !this.ferme) { this.ferme = true; l.depuis = 0; this.pose_(); if (p.gras || p.depots) l.nappe = [Math.random() * 20, Math.random() * 20]; if (p.rompt) l.rupture = Film.renouveler(l, p.rompt * (.9 + .2 * Math.random())); } if (u >= 1) { this.cl = null; l.cligne = 1; this.prochain = this.t + 3.6 + 2.6 * Math.random(); } } else l.cligne = 1;
    if (p.tarse || p.tarseB) l.cligne = 1;
    // le regard demandé, puis les petits mouvements qu'on a tous en fixant (environ 0,05 mm)
    const k = 1 - Math.exp(-dt * 11), g = p.regard; this.regard = this.regard.map((v, i) => v + (g[i] - v) * k); if (!this.calme) { if (this.t > this.saut) { this.cible = [(Math.random() - .5) * .42, (Math.random() - .5) * .34]; this.saut = this.t + .5 + 1.5 * Math.random(); } const q = 1 - Math.exp(-dt * 38); l.oscille = l.oscille.map((v, i) => v + (this.cible[i] - v) * q + (Math.random() - .5) * .012); } else l.oscille = [0, 0];
    l.regard = this.regard; l.avancer(dt); this.lentille(dt); return this.cl !== null;
  }
  // la vérification d'une lentille : chaque façon de revenir après le clignement a son trajet ; s, le temps depuis que l'oeil était fermé (s)
  trajet(c, dt) {
    const l = this.l, s = l.depuis, m = c.mobile, v = c.vitesse || 2.6, a = Math.max(0, s - .25), up = 1 - Math.exp(-s * 20), pas = (x, y) => { const t = Math.min(1, Math.max(0, (s - x) / (y - x))); return t * t * (3 - 2 * t); }, repos = c.repos || [0, 0], fin = Math.exp(-a * v); let x = 0, y = m * up * fin, tourne = 0;
    if (c.mouv === "irregulier") { x = m * .42 * Math.sin(a * 11) * Math.exp(-a * v * .6); y = m * up * Math.exp(-a * v * .7) * (1 + .3 * Math.sin(a * 17)); }
    else if (c.mouv === "bascule") y = m * up * Math.exp(-a * 1.5) * Math.cos(a * 8.5);
    else if (c.mouv === "apicale") { const u = pas(.3, 1.5) * Math.PI; x = -m * .75 * Math.sin(u); y = m * up * (1 + Math.cos(u)) / 2; tourne = 70 * pas(.3, 1.5); }
    else if (c.mouv === "brusque") y = m * up * (1 - pas(.5, .64));
    else if (c.mouv === "deux") y = m * up * (1 - .5 * pas(.3, .5) - .5 * pas(1.15, 1.4));
    else if (c.mouv === "palpebral") y = -(1 - l.cligne) * 2.3;
    if (this.pousse) { this.pT = this.t; this.pousse = 0; } const t = this.t - (this.pT ?? -99), pu = t < 9 ? Math.min(2.4, .3 + m * (c.type === "rigide" ? 1 : 3)) * (1 - Math.exp(-t * 18)) * Math.exp(-Math.max(0, t - .35) * v * .8) : 0;
    // quand l'oeil tourne, la lentille reste un peu en arrière
    const g = this.regard, r = c.retard || 0, R = this.recul || (this.recul = [0, 0]), k = 1 - Math.exp(-dt * 5); for (const i of [0, 1]) R[i] += (-Math.max(-1, Math.min(1, g[i] / 18)) * r - R[i]) * k; l.pose = [repos[0] + x + R[0], repos[1] + y + pu + R[1], tourne];
    l.tire = c.tire ? [0, Math.min(.6, y + pu)] : [0, 0];   // faux mouvement : le blanc part avec la lentille
  }
  pose_() { const c = this.l.pat.lentille; if (!c) return; this.remonte = c.mobile ?? .4; }
  lentille(dt) {     // la lentille monte avec la paupière puis redescend : vite si elle est plate, à peine si elle est serrée
    const c = this.l.pat.lentille; if (!c) { this.l.pose = [0, 0, 0]; return; } if (c.mouv) return this.trajet(c, dt); const q = this.l.pose || (this.l.pose = [0, 0, 0]), repos = c.repos || [0, 0], v = c.vitesse ?? 2.2; if (this.remonte) { this.lent = [q[0] + .12 * (Math.random() - .5) * this.remonte, repos[1] + this.remonte, 0]; this.remonte = 0; } if (this.pousse) { this.lent = [q[0], repos[1] + Math.min(2.4, .5 + (c.mobile ?? .4) * 2.6), 0]; this.pousse = 0; }
    if (this.lent) { q[1] += (this.lent[1] - q[1]) * (1 - Math.exp(-dt * 26)); if (Math.abs(this.lent[1] - q[1]) < .03) this.lent = null; } else { q[0] += (repos[0] - q[0]) * (1 - Math.exp(-dt * v)); q[1] += (repos[1] - q[1]) * (1 - Math.exp(-dt * v)); }
  }
}

// La molette : un cylindre bleu nuit à crans ivoire, couché (réglages) ou debout (mise au point). Même objet que celui de l'examen de vue.
// poser({ n, max, texte(i) : étiquette ou "", dire(i) : valeur lue à voix haute, px : écart entre deux crans, zone : [a, b] crans à viser, en or })
function creerMolette(toile, { debout = false, change, fini, prise }) {
  let r = null, p = 0, g = null, anime = 0; const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches, borne = v => Math.max(0, Math.min(r.max, v));
  function dessiner() {
    const W = toile.clientWidth, H = toile.clientHeight, k = Math.min(3, devicePixelRatio || 1); if (!W || !r) return; if (toile.width !== Math.round(W * k) || toile.height !== Math.round(H * k)) { toile.width = Math.round(W * k); toile.height = Math.round(H * k); }
    const c = toile.getContext("2d"), L = debout ? H : W, E = debout ? W : H, m = L / 2, PX = r.px, OR = getComputedStyle(toile).getPropertyValue("--or").trim() || "#edc063"; c.setTransform(k, 0, 0, k, 0, 0); if (debout) c.transform(0, 1, 1, 0, 0, 0); c.clearRect(0, 0, L, E);
    const f = c.createLinearGradient(0, 0, L, 0); for (const [q, v] of [[0, "#0c101b"], [.2, "#1d2538"], [.5, "#35405e"], [.8, "#1d2538"], [1, "#0c101b"]]) f.addColorStop(q, v); c.fillStyle = f; c.fillRect(0, 0, L, E);
    const an = d => Math.max(-1.57, Math.min(1.57, d / (m * .82))), arc = d => m * 1.02 * Math.sin(an(d)), vis = d => Math.max(0, Math.cos(an(d)));
    if (r.zone) { const a = m + arc((r.zone[0] - .42 - p) * PX), b = m + arc((r.zone[1] + .42 - p) * PX); c.fillStyle = OR; c.globalAlpha = .9; c.fillRect(a, E - 4, Math.max(3, b - a), 4); c.globalAlpha = 1; if (b < 14 || a > L - 14) { const s = b < 14 ? -1 : 1, x = m + s * (m - 12); c.beginPath(); c.moveTo(x + s * 7, E / 2); c.lineTo(x - s * 4, E / 2 - 8); c.lineTo(x - s * 4, E / 2 + 8); c.closePath(); c.fillStyle = OR; c.fill(); } }
    c.textAlign = "center"; c.textBaseline = "middle"; const n0 = Math.max(0, Math.floor(p - m * 1.3 / PX) - 1), n1 = Math.min(r.max, Math.ceil(p + m * 1.3 / PX) + 1);
    for (let i = n0; i <= n1; i++) { const d = (i - p) * PX, a = vis(d); if (a <= .03) continue; const x = m + arc(d), t = r.texte(i), w = (t ? 2.4 : 1.7) * (.35 + .65 * a); c.globalAlpha = Math.min(1, a * 1.5) * (t ? 1 : .55); c.fillStyle = "#f4f1e8"; c.fillRect(x - w / 2, 0, w, debout ? (t ? E * .46 : E * .28) : (t ? 19 : 11)); if (t && !debout) { c.save(); c.translate(x, E - 17); c.scale(.55 + .45 * a, 1); c.globalAlpha = Math.min(1, a * a * 1.5); const ici = Math.abs(d) < PX * .5; c.font = (ici ? "800 16px" : "600 14px") + " Nunito, sans-serif"; c.fillText(t, 0, 0); c.restore(); } }
    c.globalAlpha = 1; c.fillStyle = "#fff"; if (debout) { c.fillRect(m - 1.5, 0, 3, E); } else { c.beginPath(); c.moveTo(m - 7, 0); c.lineTo(m + 7, 0); c.lineTo(m, 9); c.closePath(); c.fill(); c.fillRect(m - 1.5, 4, 3, 12); }
  }
  function dire() { toile.setAttribute("aria-valuemin", 0); toile.setAttribute("aria-valuemax", r.max); toile.setAttribute("aria-valuenow", Math.round(p)); toile.setAttribute("aria-valuetext", (r.dire || r.texte)(Math.round(p))); }
  function placer(q) { const a = Math.round(p), avant = p; p = borne(q); const b = Math.round(p); if (a !== b) dire(); if (r.continu ? p !== avant : a !== b) change(r.continu ? p : b); dessiner(); }
  function aller(q, duree = 140) { cancelAnimationFrame(anime); q = borne(Math.round(q)); if (calme() || Math.abs(q - p) < .01) { placer(q); anime = 0; fini && fini(); return; } const de = p, t0 = performance.now(), pas = t => { const e = Math.min(1, (t - t0) / duree); placer(de + (q - de) * (1 - (1 - e) ** 3)); if (e < 1) anime = requestAnimationFrame(pas); else { anime = 0; fini && fini(); } }; anime = requestAnimationFrame(pas); }
  const long = e => (debout ? e.clientY : e.clientX), milieu = () => { const b = toile.getBoundingClientRect(); return debout ? b.top + b.height / 2 : b.left + b.width / 2; };
  toile.addEventListener("pointerdown", e => { if (g || e.button || !r) return; prise && prise(); cancelAnimationFrame(anime); anime = 0; g = { id: e.pointerId, x: long(e), p, bouge: false, suite: [] }; try { toile.setPointerCapture(e.pointerId); } catch { } });
  toile.addEventListener("pointermove", e => { if (!g || e.pointerId !== g.id) return; const d = long(e) - g.x; if (!g.bouge && Math.abs(d) < 4) return; g.bouge = true; g.suite.push([e.timeStamp, long(e)]); while (g.suite.length > 2 && e.timeStamp - g.suite[0][0] > 90) g.suite.shift(); placer(g.p - d / r.px); });
  // un geste vif lance la molette : elle finit sa course toute seule. Sauf les bagues de l'appareil (elan: false), qui frottent et s'arrêtent avec le doigt
  const lacher = e => { if (!g || e.pointerId !== g.id) return; const f = g; g = null; if (f.bouge) { const [t0, x0] = f.suite[0], dt = e.timeStamp - t0, v = dt > 8 && dt < 160 ? (long(e) - x0) / dt : 0; return Math.abs(v) > .45 && r.elan !== false ? aller(p - v * 170 / r.px, 420) : aller(p); } aller(Math.round(p + (long(e) - milieu()) / r.px), 200); };
  toile.addEventListener("pointerup", lacher); toile.addEventListener("pointercancel", e => { if (g && e.pointerId === g.id) { g = null; aller(p); } }); let acc = 0;
  toile.addEventListener("wheel", e => { e.preventDefault(); if (!r) return; acc += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1); const s = Math.trunc(acc / 24); if (s) { acc -= s * 24; placer(Math.round(p) + s); } }, { passive: false });
  toile.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 5, PageDown: -5 }[e.key]; if (e.key === "Home") { e.preventDefault(); aller(0); } else if (e.key === "End") { e.preventDefault(); aller(r.max); } else if (d) { e.preventDefault(); aller(Math.round(p) + d, 90); } });
  if (!toile.hasAttribute("role")) toile.setAttribute("role", "slider"); toile.tabIndex = 0;
  return { poser(x) { cancelAnimationFrame(anime); anime = 0; g = null; r = { px: 26, ...x }; p = borne(x.n); dire(); dessiner(); }, suivre(n) { if (r && !g && !anime) { p = borne(n); dire(); dessiner(); } }, zone(z) { if (r) { r.zone = z; dessiner(); } }, avancer(d) { aller((anime ? Math.round(p) : p) + d, 90); }, dessiner, tient: () => !!g };
}

// L'appareil, vu de dessus : le bras de la lampe sur son arc gradué, deux boutons (largeur, hauteur), la manette. Et la bague graduée autour de l'oeil.
// Tout se tient du doigt, et chaque pièce a le sien : on peut pivoter le bras d'une main et tourner un bouton ou la molette de l'autre, comme sur le vrai.
// Les réglages glissent sans à-coup pendant le geste, puis se posent sur le cran le plus proche.
const valeurA = (k, i) => { const v = REG[k].vals, a = Math.max(0, Math.min(v.length - 1, Math.floor(i + 1e-6))), f = i - a; return f < 1e-4 || a === v.length - 1 ? v[a] : v[a] + (v[a + 1] - v[a]) * f; };
const indiceDe = (k, x) => { const v = REG[k].vals; if (x <= v[0]) return 0; for (let i = 1; i < v.length; i++) if (x <= v[i]) return i - 1 + (x - v[i - 1]) / (v[i] - v[i - 1]); return v.length - 1; };
const ditDe = (k, x) => REG[k].cas(REG[k].vals[plusPres(REG[k].vals, x)]);
const TEINTES = { blanc: "#fff4d2", bleu: "#6d9bff", vert: "#6be8a3", gris: "#b4bac6" };

function creerAppareil(hote, poste) {
  let W = 0, H = 0, G = null, vu = ""; const M = new Map(), pris = k => [...M.values()].some(g => (g.k === "arc" ? "angle" : g.k) === (k === "arc" ? "angle" : k)); const rad = Math.PI / 180, S = () => poste.S, $ = s => hote.querySelector(s);
  // ------------------------------------------------------------ le dessin
  function plan() {
    const grand = W >= 380 && H >= 285;
    if (grand) { const d = Math.min(108, H * .24), cy = Math.min(52, H * .12), R = Math.min(W * .40, (H - d - 66 - cy) / 1.19), y = H - d / 2 - 58; return { grand, cx: W / 2, cy, R, d, dm: d * 1.14, l: [W * .175, y], h: [W * .825, y], m: [W / 2, y - 2], f: 15, F: 18 }; }
    const serre = H < 160, d = Math.min(52, H / 2 - (serre ? 37 : 38)), g = d + 42, dr = Math.min(94, H * .56) + 14, cy = H * .17, R = Math.min((W - g - dr) / 2.3, (H - cy - 9) / 1.19), pas = H / 2; return { grand, cx: g + (W - g - dr) / 2, cy, R, d, dm: dr - 14, l: [g / 2 + 2, d / 2 + 6], h: [g / 2 + 2, pas + d / 2 + 4], m: [W - dr / 2 - 2, H * .42], f: serre ? 12.5 : 13, F: serre ? 14.5 : 15.5 };
  }
  function dessiner() {
    G = plan(); const { cx, cy, R, grand } = G, k = R / 104, P = (a, r) => [cx - Math.sin(a * rad) * r, cy + Math.cos(a * rad) * r], n = v => +v.toFixed(2);
    const sect = (r0, r1) => { const [x0, y0] = P(90, r1), [x1, y1] = P(-90, r1), [x2, y2] = P(-90, r0), [x3, y3] = P(90, r0); return `M${n(x0)} ${n(y0)}A${n(r1)} ${n(r1)} 0 0 0 ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}A${n(r0)} ${n(r0)} 0 0 1 ${n(x3)} ${n(y3)}Z`; };
    let s = `<defs><linearGradient id="met" x1="0" x2="1"><stop offset="0" stop-color="#8d9199"/><stop offset=".25" stop-color="#f1f3f5"/><stop offset=".55" stop-color="#c3c7cc"/><stop offset="1" stop-color="#7c8088"/></linearGradient><linearGradient id="dore" x1="0" x2="1"><stop offset="0" stop-color="#c08f35"/><stop offset=".3" stop-color="#ffe6a8"/><stop offset=".6" stop-color="#edc063"/><stop offset="1" stop-color="#b17f2a"/></linearGradient><filter id="ombre" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="2.500" stdDeviation="2.500" flood-opacity=".5"/></filter></defs>`;
    s += `<g data-piece="arc"><path d="${sect(R * .30, R * 1.13)}" fill="#a9aeb7" filter="url(#ombre)"/><path d="${sect(R * .31, R * 1.10)}" fill="#c9cdd3"/><path d="${sect(R * .80, R * 1.07)}" fill="#f6f4ee"/><path d="${sect(R * .30, R * .79)}" fill="#1a2036"/>`;
    for (let a = -90; a <= 90; a += 5) { const g = a % 30 === 0, [x0, y0] = P(a, R * .81), [x1, y1] = P(a, R * (g ? .895 : a % 10 ? .845 : .865)); s += `<path d="M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}" stroke="#1b2233" stroke-width="${g ? 1.8 : 1}"/>`; if (g) { const [x, y] = P(Math.abs(a) === 90 ? a * .95 : a, R * .985); s += `<text x="${n(x)}" y="${n(y)}" transform="rotate(${a} ${n(x)} ${n(y)})" font-size="${grand ? 16 : 12}">${Math.abs(a)}</text>`; } }
    s += `</g><g transform="translate(${n(cx)} ${n(cy)}) scale(${n(k)})" class="fixe" filter="url(#ombre)"><rect x="-10" y="35" width="20" height="38" rx="5" fill="url(#met)"/><rect x="-13" y="59" width="11.500" height="25" rx="3" fill="#1b2233" stroke="#5f6b86"/><rect x="1.500" y="59" width="11.500" height="25" rx="3" fill="#1b2233" stroke="#5f6b86"/></g>`;
    // le bras : tout ce qui tourne avec la lampe
    s += `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n(k)})"><g id="bras" class="piece-svg" data-piece="angle" role="slider" tabindex="0" aria-label="Angle de la lampe" aria-valuemin="-90" aria-valuemax="90"><path d="M0 30V122" stroke="#0000" stroke-width="${n(46 / k)}"/><path id="faisceau" d="M-3 50-1.200 2H1.200L3 50Z"/><g filter="url(#ombre)"><rect x="-9" y="46" width="18" height="34" rx="4" fill="url(#met)"/><rect x="-6.500" y="42" width="13" height="7" rx="2" fill="#1b2233"/><rect id="depoli" x="-9" y="37" width="18" height="4" rx="1.500" fill="#e8edf6"/><path class="tige" d="M0 80V102"/><rect class="prise" x="-14" y="99" width="28" height="18" rx="9"/><path d="M-4.500 104.500v7M0 104.500v7M4.500 104.500v7" stroke="#1b2233" stroke-width="1.900" stroke-linecap="round"/></g></g></g>`;
    // l'oeil : le toucher ouvre la coupe vue de dessus
    s += `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n(k)})" id="petit-oeil" data-piece="oeil" role="button" tabindex="0" aria-label="Voir l'œil coupé, de dessus" aria-pressed="false"><circle cy="-8" r="${n(24 / k)}" fill="#0000"/><circle cy="-13.500" r="19" fill="#efe9e0"/><path d="M-13.500-2.500Q0 11 13.500-2.500" fill="#bcd6ec66" stroke="#e4f0fb" stroke-width="1.600"/><path d="M-12-1.200H-4M4-1.200H12" stroke="#4e7fb0" stroke-width="3.400" stroke-linecap="round"/><path d="M-4-1.200H4" stroke="#10131c" stroke-width="3.400"/></g>`;
    const bouton = (c, [x, y], nom) => `<div class="piece" data-piece="${c}" role="slider" tabindex="0" aria-label="${nom}" style="left:${n(x)}px;top:${n(y)}px;--d:${n(G.d)}px;--f:${G.f}px;--F:${G.F}px"><div class="cadran"><i class="blanc"></i><i class="crans"></i><i class="bout"></i></div><p>${nom}<b></b></p></div>`;
    const man = `<div class="piece manette" data-piece="manette" role="group" tabindex="0" aria-label="Manette : flèches haut et bas pour avancer et reculer, gauche et droite pour se déplacer" style="left:${n(G.m[0])}px;top:${n(G.m[1])}px;--d:${n(G.dm)}px;--f:${G.f}px;--F:${G.F}px"><svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><radialGradient id="boule" cx=".36" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#d5d8dc"/><stop offset=".8" stop-color="#8a8e96"/><stop offset="1" stop-color="#62666e"/></radialGradient><radialGradient id="boule-or" cx=".36" cy=".3"><stop offset="0" stop-color="#fff6dc"/><stop offset=".35" stop-color="#f6d288"/><stop offset=".8" stop-color="#cf9b3f"/><stop offset="1" stop-color="#9a6d20"/></radialGradient><radialGradient id="soufflet"><stop offset="0" stop-color="#3b4257"/><stop offset="1" stop-color="#0c101b"/></radialGradient></defs><circle r="58" fill="#a9aeb7"/><circle r="55" fill="#c9cdd3"/><circle r="50" fill="#10141f"/><circle r="36" fill="url(#soufflet)" stroke="#2c3347" stroke-width="2"/><circle r="29" fill="none" stroke="#2c3347" stroke-width="2"/><path class="fl" data-s="h" d="M-6-40 0-46 6-40"/><path class="fl" data-s="b" d="M-6 40 0 46 6 40"/><path class="fl" data-s="g" d="M-40-6-46 0-40 6"/><path class="fl" data-s="d" d="M40-6 46 0 40 6"/><g id="boule-g"><circle cx="1" cy="8" r="25" fill="#0008"/><circle class="boule" r="24.500"/></g></svg><p>Manette${H < 140 ? "" : `<b>${grand ? "avancer, déplacer" : "net et place"}</b>`}</p></div>`;
    hote.innerHTML = `<svg class="plan" viewBox="0 0 ${W} ${H}">${s}</svg>${bouton("larg", G.l, "Largeur")}${bouton("haut", G.h, "Hauteur")}${man}`; vu = "";
  }
  const pose = (e, a, x) => { if (e && e.getAttribute(a) !== String(x)) e.setAttribute(a, x); };
  function suivre() {
    if (!G) return; const s = S(), cle = [s.angle, s.larg, s.haut, s.decale, s.inten, s.filtre, s.diffuseur, poste.cas, poste.enOr, poste.dessusOui, poste.sensOr].join(); if (cle === vu) return; vu = cle;
    const b = $("#bras"); b.style.transform = `rotate(${-s.angle}deg)`; pose(b, "aria-valuenow", Math.round(s.angle)); pose(b, "aria-valuetext", ditDe("angle", s.angle) + (s.angle < -2 ? ", lampe à gauche" : s.angle > 2 ? ", lampe à droite" : "")); const f = $("#faisceau"), w = 1 + 7 * Math.pow(s.larg / 14, .55); f.style.fill = TEINTES[s.filtre]; f.style.opacity = .35 + .65 * s.inten / 100; pose(f, "d", `M${-Math.max(1.5, w * .8)} 50L${(-w / 2 + s.decale * 1.3).toFixed(2)} 4H${(w / 2 + s.decale * 1.3).toFixed(2)}L${Math.max(1.5, w * .8)} 50Z`); $("#depoli").style.opacity = s.diffuseur ? 1 : 0;
    for (const c of ["larg", "haut"]) { const e = $(`[data-piece="${c}"]`), i = indiceDe(c, s[c]), t = ditDe(c, s[c]), M = REG[c].vals.length - 1; e.style.setProperty("--t", (i / M * 290 - 145).toFixed(1) + "deg"); const v = e.querySelector("b"); if (v.textContent !== t) v.textContent = t; pose(e, "aria-valuemin", 0); pose(e, "aria-valuemax", M); pose(e, "aria-valuenow", Math.round(i)); pose(e, "aria-valuetext", t); }
    for (const e of hote.querySelectorAll("[data-piece]")) { const c = e.dataset.piece; e.classList.toggle("or", c === poste.enOr); e.classList.toggle("choisie", c === poste.cas); } for (const e of hote.querySelectorAll(".fl")) e.classList.toggle("or", e.dataset.s === poste.sensOr); pose($("#petit-oeil"), "aria-pressed", !!poste.dessusOui);
  }
  // ------------------------------------------------------------ les gestes
  const DOUX = { 6: 1.6, 10: .8, 16: .5, 25: .3, 40: .2, 100: .12 };      // ce qu'on avance, en mm, quand la manette est penchée à fond : plus on grossit, plus elle est fine
  const lieu = e => { const b = hote.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const angleLa = ([x, y]) => Math.atan2(x - G.cx, y - G.cy) / rad;      // 0 en face de l'oeil, positif à droite
  const pencher = (x, y) => { const g = $("#boule-g"); if (g) { g.style.transition = x || y ? "none" : ""; g.style.transform = `translate(${x}px, ${y}px)`; } };
  hote.addEventListener("pointerdown", e => {
    if (e.button || M.has(e.pointerId)) return; const c = e.target.closest("[data-piece]"); if (!c || pris(c.dataset.piece)) return; const k = c.dataset.piece, p = lieu(e), m = { id: e.pointerId, k, c, p0: p, p, bouge: false }; M.set(e.pointerId, m); try { hote.setPointerCapture(e.pointerId); } catch { } c.classList.add("tenue");
    if (k === "angle") m.ecart = S().angle - angleLa(p); if (k === "larg" || k === "haut") { m.i = indiceDe(k, S()[k]); m.o = k === "larg" ? G.l : G.h; } if (k === "angle" || k === "larg" || k === "haut") poste.choisir(k);
  });
  hote.addEventListener("pointermove", e => {
    const m = M.get(e.pointerId); if (!m) return; const p = lieu(e), dx = p[0] - m.p0[0], dy = p[1] - m.p0[1]; if (!m.bouge) { if (Math.hypot(dx, dy) < 4) return; m.bouge = true; m.p = m.p0; }
    if (m.k === "arc") { m.k = "angle"; m.ecart = S().angle - angleLa(m.p0); poste.choisir("angle"); }
    if (m.k === "angle") { if (Math.hypot(p[0] - G.cx, p[1] - G.cy) > 14) { let a = angleLa(p) + m.ecart; if (a > 180) a -= 360; if (a < -180) a += 360; poste.mettre("angle", Math.max(-90, Math.min(90, a))); } }
    else if (m.o) {      // tourner autour du bouton, ou tirer tout droit (vers la droite ou le haut : plus)
      const r0 = [m.p0[0] - m.o[0], m.p0[1] - m.o[1]], R0 = Math.hypot(...r0); m.sens ??= R0 > 11 && Math.abs(r0[0] * dy - r0[1] * dx) > Math.abs(r0[0] * dx + r0[1] * dy) ? "tour" : "droit"; let d;
      if (m.sens === "tour") { const a = [m.p[0] - m.o[0], m.p[1] - m.o[1]], b = [p[0] - m.o[0], p[1] - m.o[1]]; d = Math.hypot(...b) < 7 ? 0 : Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / rad / 290 * (REG[m.k].vals.length - 1); } else d = (p[0] - m.p[0] - (p[1] - m.p[1])) / 9;
      m.i = Math.max(0, Math.min(REG[m.k].vals.length - 1, m.i + d)); poste.mettre(m.k, valeurA(m.k, m.i));
    } else if (m.k === "manette") {
      m.axe ??= Math.abs(dy) >= Math.abs(dx) ? "net" : "cote"; const T = Math.max(26, G.dm * .36), d = m.axe === "net" ? -dy : dx, t = Math.max(-1, Math.min(1, d / T)), av = m.t || 0; m.t = t; m.fort = Math.max(0, Math.min(1, (Math.abs(d) - T) / 55)) * Math.sign(d); poste.rouler(m.axe, (t - av) * (m.axe === "net" ? DOUX[S().g] : champDe(S().g) * .1)); pencher(m.axe === "cote" ? t * 15 : 0, m.axe === "net" ? -t * 15 : 0); if (m.fort && !m.raf) filer(m);
    }
    m.p = p;
  });
  // penchée à fond et tirée plus loin, elle continue toute seule : c'est tout l'appareil qui roule sur sa table
  function filer(g) { let t0 = performance.now(); const pas = t => { if (M.get(g.id) !== g || !g.fort) { g.raf = 0; return; } const dt = Math.min(.05, (t - t0) / 1000); t0 = t; poste.rouler(g.axe, g.fort * dt * (g.axe === "net" ? DOUX[S().g] * 3.2 : champDe(S().g) * .55)); g.raf = requestAnimationFrame(pas); }; g.raf = requestAnimationFrame(pas); }
  function lacher(e, annule) {
    const g = M.get(e.pointerId); if (!g) return; M.delete(e.pointerId); g.c.classList.remove("tenue"); if (g.k === "manette") pencher(0, 0);
    if (g.bouge) { if (g.k === "angle" || g.o) poste.caler(g.k); return; } if (annule) return;
    if (g.k === "arc") { poste.choisir("angle"); poste.mettre("angle", Math.max(-90, Math.min(90, angleLa(g.p0)))); poste.caler("angle"); } else if (g.k === "oeil") poste.voirDessus(!poste.dessusOui);
    else if (g.k === "manette") { const x = g.p0[0] - G.m[0], y = g.p0[1] - G.m[1]; if (Math.hypot(x, y) > G.dm * .2) { if (Math.abs(y) >= Math.abs(x)) poste.rouler("net", -Math.sign(y) * DOUX[S().g] * .25); else poste.rouler("cote", Math.sign(x) * champDe(S().g) * .05); } }
  }
  hote.addEventListener("pointerup", e => lacher(e)); hote.addEventListener("pointercancel", e => lacher(e, true));
  hote.addEventListener("keydown", e => {
    const c = e.target.closest("[data-piece]"), k = c && c.dataset.piece, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (k === "oeil" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); poste.voirDessus(!poste.dessusOui); return; } if (!d || !k || k === "oeil") return; e.preventDefault();
    if (k === "manette") { if (d[1]) poste.rouler("net", d[1] * DOUX[S().g] * .12); else poste.rouler("cote", d[0] * champDe(S().g) * .04); } else { poste.choisir(k); poste.mettre(k, valeurA(k, Math.max(0, Math.min(REG[k].vals.length - 1, Math.round(indiceDe(k, S()[k])) + d[0] + d[1])))); }
  });
  return { suivre, cadrer() { const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return; if (w !== W || h !== H || !G) { W = w; H = h; dessiner(); } suivre(); }, tient: k => k ? pris(k) : M.size > 0 };
}

// La bague graduée du skiascope, autour de l'oeil : ses deux poignées tournent la fente
function creerBague(svg, poste) {
  const rad = Math.PI / 180; let g = null, ri = 0;
  function dessiner(r) {
    if (r === ri) return; ri = r; const b = 198 - r, fin = b < 28; let h = `<defs><linearGradient id="noire" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3040"/><stop offset=".5" stop-color="#0b0e17"/><stop offset="1" stop-color="#1d2231"/></linearGradient></defs><circle r="${r + b / 2}" fill="none" stroke="url(#noire)" stroke-width="${b}"/><circle r="197.500" fill="none" stroke="#8a94ad" stroke-width="1.200" opacity=".6"/><circle r="${r}" fill="none" stroke="#c6cee0" stroke-width="1.200" opacity=".7"/>`;
    for (let a = 0; a < 360; a += 5) { const q = a % 30 === 0; h += `<path d="M${r + 1.5} 0H${(r + b * (q ? .30 : a % 10 ? .15 : .22)).toFixed(1)}" transform="rotate(${-a})" stroke="#f4f1e8" stroke-width="${q ? 2.2 : 1.3}"/>`; }
    const t = r + b * .63; for (let a = 0; a <= 180; a += 30) { const x = (t * Math.cos(a * rad)).toFixed(1), y = (-t * Math.sin(a * rad)).toFixed(1); h += `<text x="${x}" y="${y}" transform="rotate(${90 - a} ${x} ${y})" font-size="${fin ? 14 : 14.5}">${a}</text>`; }
    const p = r + b * .48; h += `<g id="poignees" role="slider" tabindex="0" aria-label="Orientation de la fente" aria-valuemin="0" aria-valuemax="180">${[-1, 1].map(s => `<g transform="translate(0 ${s * p})"><circle r="33" fill="#0000"/><rect class="prise" x="-24" y="-12.500" width="48" height="25" rx="12.500"/><path d="M-7.500-5V5M0-5V5M7.500-5V5"/></g>`).join("")}</g>`; svg.innerHTML = h;
  }
  const angle = e => { const b = svg.getBoundingClientRect(); return Math.atan2(b.top + b.height / 2 - e.clientY, e.clientX - b.left - b.width / 2) / rad; };
  svg.addEventListener("pointerdown", e => { if (g || e.button || !e.target.closest("#poignees")) return; g = { id: e.pointerId, a: angle(e), v: poste.S.axe }; try { svg.setPointerCapture(e.pointerId); } catch { } poste.choisir("axe"); });
  svg.addEventListener("pointermove", e => { if (!g || e.pointerId !== g.id) return; const a = angle(e); let d = a - g.a; if (d > 180) d -= 360; if (d < -180) d += 360; g.a = a; g.v += d; g.bouge = g.bouge || Math.abs(d) > .4; if (g.bouge) poste.mettre("axe", ((g.v % 180) + 180) % 180); });
  const fin = e => { if (!g || e.pointerId !== g.id) return; const b = g.bouge; g = null; if (b) poste.caler("axe"); }; svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
  svg.addEventListener("keydown", e => { const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key]; if (!d || !e.target.closest("#poignees")) return; e.preventDefault(); poste.choisir("axe"); poste.mettre("axe", (Math.round(poste.S.axe / 5) * 5 + d + 180) % 180); });
  return { dessiner, suivre() { const p = svg.querySelector("#poignees"); if (!p) return; const a = poste.S.axe; p.style.transform = `rotate(${90 - a}deg)`; p.classList.toggle("or", poste.enOr === "axe" || !poste.enOr || !poste.cible); p.setAttribute("aria-valuenow", Math.round(a)); p.setAttribute("aria-valuetext", ditDe("axe", a)); }, tient: () => !!g };
}

// La vue de dessus : l'oeil coupé, le faisceau qui entre, le microscope en face. Dessinée avec la même optique que l'image.
function dessinerDessus(toile, reg, pat, pup) {
  const W = toile.clientWidth, H = toile.clientHeight, k = Math.min(3, devicePixelRatio || 1); if (!W) return; if (toile.width !== Math.round(W * k)) { toile.width = Math.round(W * k); toile.height = Math.round(H * k); } const c = toile.getContext("2d"), e = W / 25; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
  const X = x => W / 2 + x * e, Y = z => H * .60 + z * e, L = (pts, col, l, ferme) => { c.beginPath(); pts.forEach(([x, z], i) => i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z))); if (ferme) c.closePath(); c.strokeStyle = col; c.lineWidth = l; c.stroke(); }; c.lineCap = c.lineJoin = "round";
  const g = Math.PI / 180, a = reg.angle * g, D = [-Math.sin(a), 0, -Math.cos(a)], U = [Math.cos(a), 0, -Math.sin(a)], arc = (zc, R, x0, x1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, zc + Math.sqrt(Math.max(0, R * R - x * x))]; });
  const lens = [...arc(pat.zi - .04 - (13.43 - .072 * pat.age), 13.43 - .072 * pat.age, -4.3, 4.3), ...arc(0, 1, 0, 0, 0).slice(1)], RB = 5.481 - .013 * pat.age, zb = pat.zi - .04 - pat.crist, dos = Array.from({ length: 41 }, (_, i) => { const x = 4.3 - 8.6 * i / 40; return [x, Math.min(pat.zi - .9, zb + RB - Math.sqrt(Math.max(0, RB * RB - Math.min(x * x, RB * RB * .92))))]; });
  // le microscope, en face
  c.fillStyle = "rgba(169,179,200,.16)"; c.beginPath(); c.moveTo(X(reg.x - .5), Y(reg.z)); c.lineTo(X(reg.x - 2.6), H); c.lineTo(X(reg.x + 2.6), H); c.lineTo(X(reg.x + .5), Y(reg.z)); c.fill();
  const objet = (x, z, ang, l, h, fond, r = .5) => { c.save(); c.translate(X(x), Y(z)); c.rotate(ang); c.beginPath(); if (c.roundRect) c.roundRect(-l / 2 * e, -h / 2 * e, l * e, h * e, r * e); else c.rect(-l / 2 * e, -h / 2 * e, l * e, h * e); c.fillStyle = fond; c.fill(); c.restore(); };
  // le faisceau : avant l'oeil, puis dévié dedans
  const loin = Math.min(9.8 / Math.max(.01, Math.abs(D[0])), 6.3 / Math.max(.01, Math.abs(D[2]))), l = Math.max(.22, Math.min(reg.larg, 14)) / 2, F = [reg.x, 0, reg.z], bord = s => { const o = V3.a(V3.a(F, V3.k(U, reg.decale + s)), V3.k(D, -loin)), q = V3.a(o, [0, 0, 7.8]), b = V3.p(q, D), h = b * b - V3.p(q, q) + 60.84; let E = null, B = null; if (h > 0) { const t = -b - Math.sqrt(h), P = V3.a(o, V3.k(D, t)); if (P[2] > -2.72) { E = P; const N = V3.n(V3.a(P, [0, 0, 7.8])), d = Geo.refr(D, N, 1 / 1.336); let u = 12; if (d) { const s2 = (pat.zi - P[2]) / d[2], x2 = P[0] + d[0] * s2; if (Math.abs(x2) > pup) u = s2; else u = Math.min(12, (zb - 1.2 - P[2]) / d[2]); B = V3.a(P, V3.k(d, u)); } } } if (!E) { const q2 = V3.a(o, [0, 0, 12.917]), b2 = V3.p(q2, D), h2 = b2 * b2 - V3.p(q2, q2) + 139.2; E = h2 > 0 ? V3.a(o, V3.k(D, -b2 - Math.sqrt(h2))) : V3.a(o, V3.k(D, 34)); } return { o, E, B }; };
  const p = bord(-l), q = bord(l), teinte = reg.filtre === "bleu" ? "90,140,255" : reg.filtre === "vert" ? "90,220,130" : "237,192,99"; c.fillStyle = `rgba(${teinte},${reg.diffuseur ? .28 : .9})`; const poly = pts => { c.beginPath(); pts.forEach((v, i) => i ? c.lineTo(X(v[0]), Y(v[2])) : c.moveTo(X(v[0]), Y(v[2]))); c.closePath(); c.fill(); }; poly([p.o, q.o, q.E, p.E]); if (p.B && q.B) { c.globalAlpha = .62; poly([p.E, q.E, q.B, p.B]); c.globalAlpha = 1; }
  // la lampe au bout du faisceau, le microscope devant toi
  objet(reg.x + U[0] * reg.decale - D[0] * loin, reg.z + U[2] * reg.decale - D[2] * loin, -a, Math.max(3.2, l * 2 + .8), 1.9, `rgb(${teinte})`);
  objet(reg.x - 1.25, 7.5, 0, 1.9, 1.7, "#a9b3c8", .35); objet(reg.x + 1.25, 7.5, 0, 1.9, 1.7, "#a9b3c8", .35);
  L([...lens, ...dos], "rgba(205,212,226,.75)", 1.2, true);
  for (const s of [-1, 1]) { L([[s * pup, pat.zi], [s * 4.4, Geo.zIris(4.4, pat, pup)], [s * 5.95, pat.zr]], "#d79a5b", 2.4); L(Array.from({ length: 14 }, (_, i) => { const x = s * (5.9 + i * .42); return [x, -12.917 + Math.sqrt(Math.max(0, 139.2 - x * x))]; }), "#e9e4db", 3); }
  L(arc(-7.8, 7.8, -5.9, 5.9), "#bcd6ec", 1.6); L(arc(-7.44, 6.9, -5.7, 5.7), "rgba(188,214,236,.55)", 1);
}

// La carte du niveau licence : ce que l'élève a déjà vu, éclairé et net. Des carrés de 1 mm pour la cornée, seize parts pour le tour du limbe. Repère d'oeil droit (nez à x > 0).
const Carte = (() => {
  const LIEUX = { cornee: [], limbe: [] }; for (let y = 5; y >= -5; y--) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 5.45) LIEUX.cornee.push([x, y]);
  for (let i = 0; i < 16; i++) { const a = Math.PI * (i + .5) / 8; LIEUX.limbe.push([5.8 * Math.cos(a), 5.8 * Math.sin(a)]); }
  const neuve = k => ({ k, vu: LIEUX[k].map(() => 0), dit: "" }), part = (c, f = () => true) => { if (!c) return 0; let n = 0, v = 0; LIEUX[c.k].forEach((l, i) => { if (f(l)) { n++; v += c.vu[i] ? 1 : 0; } }); return n ? v / n : 0; };
  // du côté opposé à la lampe, la lumière rase la cornée et ne montre plus rien
  const recoit = (p, x, y) => { const a = p.S.angle * Math.PI / 180; return p.mir * x / 7.8 * Math.sin(a) + Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 60.84)) * Math.cos(a) > .25; };
  const ouvert = (p, X, Y) => { const q = Relief.bords(p.mir * X, p.pat.paupieres); return Y < q.h - .05 && Y > q.b + .05; };
  // ce que l'image montre en ce moment. Le haut et le bas d'une fente longue sont flous : la cornée est bombée, d'où les passages en S.
  function voir(p, c = p.carte) {
    if (!c || p.pat.tarse) return; const S = p.S, q = p.net(), R = champDe(S.g) / 2 * .94, limbe = c.k === "limbe", rg = p.vie.regard; if (limbe ? S.g < 16 || q !== "cornée" && q !== "blanc de l'œil" : q !== "cornée" || S.filtre === "bleu" !== !!c.bleu) return;
    const z0 = Relief.tourne(p.mir * S.x, S.y, rg).z, l = S.larg / 2 / Math.max(.3, Math.cos(S.angle * Math.PI / 180)) + .5; LIEUX[c.k].forEach(([x, y], i) => { if (c.vu[i]) return; const [X, Y] = p.surOeil(x, y); if (Math.hypot(X - S.x, Y - S.y) > (limbe ? Math.min(R, 1.9) : R) || !ouvert(p, X, Y)) return; if (!limbe && (Math.abs(X - S.x) > l || Math.abs(Y - S.y) > S.haut / 2 + .3 || !recoit(p, x, y) || Math.abs(Relief.tourne(p.mir * X, Y, rg).z - z0) > .75)) return; c.vu[i] = 1; });
  }
  // la case qui vient ensuite : la plus proche, d'abord dans la même rangée et du côté de la lampe
  function prochain(p, c = p.carte, f = () => true) {
    if (!c) return null; let m = null, d = 1e9; LIEUX[c.k].forEach(([x, y], i) => { if (c.vu[i] || !f([x, y])) return; const [X, Y] = p.surOeil(x, y), e = c.k === "limbe" || recoit(p, x, y), v = Math.abs(X - p.S.x) + (c.k === "limbe" ? 1 : 2.4) * Math.abs(Y - p.S.y) + (e ? 0 : 20) + (ouvert(p, X, Y) ? 0 : 60); if (v < d) { d = v; m = { x: X, y: Y, eclaire: e, ouvert: ouvert(p, X, Y), i }; } }); return m;
  }
  function dessiner(toile, p, c = p.carte) {
    const w = toile.clientWidth, k = Math.min(3, devicePixelRatio || 1); if (!w || !c) return; const n = p.aideOui && p.fauteIci && p.fauteIci.carte ? prochain(p, c, p.fauteIci.carte === true ? undefined : p.fauteIci.carte) : null, dit = [w, c.vu.join(""), p.S.x.toFixed(1), p.S.y.toFixed(1), n ? n.i : "", p.mir].join(); if (dit === c.dit && toile.width === Math.round(w * k)) return; c.dit = dit;
    toile.width = toile.height = Math.round(w * k); const x = toile.getContext("2d"), e = w / 13.4, X = v => w / 2 + v * e, Y = v => w / 2 - v * e; x.setTransform(k, 0, 0, k, 0, 0); const ici = getComputedStyle(toile).getPropertyValue("--prise").trim() || "#edc063";
    if (c.k === "limbe") { x.lineWidth = e * 1.9; LIEUX.limbe.forEach(([a, b], i) => { const g = Math.atan2(b, p.mir * a); x.strokeStyle = c.vu[i] ? "#cfd6e6" : n && n.i === i ? ici : "rgba(255,255,255,.20)"; x.beginPath(); x.arc(w / 2, w / 2, 5.5 * e, -g - .165, -g + .165); x.stroke(); }); }
    else LIEUX.cornee.forEach(([a, b], i) => { x.fillStyle = c.vu[i] ? "#cfd6e6" : n && n.i === i ? ici : "rgba(255,255,255,.20)"; const s = e * .84; x.fillRect(X(p.mir * a) - s / 2, Y(b) - s / 2, s, s); });
    const r = Math.hypot(p.S.x, p.S.y), q = r > 6.4 ? 6.4 / r : 1; x.beginPath(); x.arc(X(p.S.x * q), Y(p.S.y * q), e * .75, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 2; x.strokeStyle = "#131929"; x.stroke();
  }
  // les critères d'un balayage : la bonne lampe, puis la case suivante. f : une partie seulement
  const cachee = (p, f) => { const n = prochain(p, undefined, f); return n && !n.ouvert ? n : null; }, ecarte = n => n.y < 0 ? "bas" : "haut";
  const balayage = (but, dit, { f, cote = "La lumière rase ce côté et ne montre plus rien. Passe la lampe de l'autre côté.", cache = "Le reste est caché. Dans <b>Patient</b>, écarte la paupière." } = {}) => [
    // la paupière d'abord ; si la main est déjà bien posée et que rien n'apparaît, c'est le regard qui cache
    { get sur() { const n = cachee(poste, f); return n && poste.main === ecarte(n) ? "regard" : n && n.y < 0 ? "tirer" : "lever"; }, vaut: "d", tab: "patient", ok: p => { const n = part(p.carte, f) < but && cachee(p, f); return !n || p.main === ecarte(n) && p.regardK === "d"; }, aide: p => { const n = cachee(p, f); return n && p.main === ecarte(n) ? "Le reste est caché. Dans <b>Patient</b>, il regarde droit devant." : cache; } },
    { sur: "angle", zone: p => { const n = prochain(p, undefined, f); return n && n.x > 0 ? [30, 50] : [-50, -30]; }, ok: p => { const n = part(p.carte, f) < but && prochain(p, undefined, f); return !n || n.eclaire || !n.ouvert; }, aide: cote },
    { sur: "place", carte: f || true, but: p => { const n = prochain(p, undefined, f); return n ? [n.x, n.y, .7] : [0, 0, 1]; }, ok: p => part(p.carte, f) >= but, aide: dit },
  ];
  return { LIEUX, neuve, part, voir, prochain, dessiner, balayage, recoit };
})();

// Avant l'examen : la mentonnière, les deux oculaires, puis le net sur le haut du nez.
// Un simple dessin à plat, posé par-dessus l'oculaire. p.S : ecart, ocD, menton ; p.cibles : les valeurs à trouver.
const FORCE = 4;      // dioptries que l'oeil rattrape en forçant
// l'oculaire tourné vers le + montre net ce qui est devant la peau, vers le - ce qui est derrière. Dans le -, l'oeil rattrape en forçant : la peau reste nette
const flouOculaire = d => d > 0 ? d : Math.min(0, d + FORCE), netNez = d => Math.abs(d) <= .5;      // entre les sourcils : la peau est nette ; à -1 et -2, ce sont les micro-poils, juste devant
// ce que montre un oculaire : le haut du nez, dessiné par le moteur, puis copié dans chaque rond
function nezVu(p, N) {
  const l = p.lampe, cle = [N, p.S.ocD, !!Visage.pret(l)].join(), t = p.nezImage ||= document.createElement("canvas"); if (p.nezDit === cle) return t; p.nezDit = cle; t.width = t.height = N; p.sommer(); l.taille(N, N); l.dessiner({ fige: true }); t.getContext("2d").drawImage(p.toile, 0, 0, N, N); return t;
}
function dessinerAtelier(p, toile, vue) {
  const n = toile.clientWidth, k = Math.min(3, devicePixelRatio || 1); if (!n) return; const S = p.S, B = p.cibles, cle = [vue, n, S.ecart, S.ocD, S.menton, p.visagePret, vue === "ecart" && !!Visage.pret(p.lampe)].join(); if (cle === p.atelierDit) return; p.atelierDit = cle;
  const N = Math.round(n * k); if (toile.width !== N) toile.width = toile.height = N; const c = toile.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, n, n);
  toile.style.borderRadius = vue === "ecart" ? "50%" : "14px";
  if (vue === "ecart") {
    const d = Math.abs(S.ecart - B.ecart) < 1.01 ? 0 : S.ecart - B.ecart, o = Math.max(-1, Math.min(1, d / 16)) * n * .17, r = n * .33, im = nezVu(p, Math.min(800, Math.round(N * .66)));
    const rond = (x, a) => { c.save(); c.globalAlpha = a; c.globalCompositeOperation = "lighter"; c.beginPath(); c.arc(x, n / 2, r, 0, 7); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(im, x - r, n / 2 - r, 2 * r, 2 * r); c.restore(); };
    if (!o) return rond(n / 2, 1); rond(n / 2 - o, .8); rond(n / 2 + o, .8); c.strokeStyle = "rgba(205,212,226,.35)"; c.lineWidth = 1; for (const q of [-o, o]) { c.beginPath(); c.arc(n / 2 + q, n / 2, r, 0, 7); c.stroke(); } return;
  }
  // le visage, son montant et la barre du front : c'est le visage qui monte avec la mentonnière. « vide » : la place est libre, le patient n'est pas encore là
  const vide = vue === "vide", K = n / 38, v = p.visagePret && p.visage, y = (B.menton - S.menton) * K; if (vide) { const g = c.createRadialGradient(n * .6, n * .5, 0, n * .6, n * .5, n * .72); g.addColorStop(0, "#2c374c"); g.addColorStop(1, "#121927"); c.fillStyle = g; c.fillRect(0, 0, n, n); } else if (v) { const w = v.naturalWidth, c0 = 50.7 * K, x0 = (n - c0) / 2 + n * .035, y0 = (n - c0) / 2 + .5 * K + y; c.drawImage(v, 0, 0, w, 2, x0, y0 - n, c0, n + 1); c.drawImage(v, 0, w - 2, w, 2, x0, y0 + c0 - 1, c0, n); c.drawImage(v, 0, 0, w, w, x0, y0, c0, c0); } else { c.fillStyle = "#e0a684"; c.fillRect(0, 0, n, n); }
  const o = c.createLinearGradient(0, 0, n, 0); o.addColorStop(0, "rgba(28,12,6,.62)"); o.addColorStop(.34, "rgba(28,12,6,.10)"); o.addColorStop(1, "rgba(28,12,6,.22)"); c.fillStyle = o; c.fillRect(0, 0, n, n); const b = c.createLinearGradient(0, n * .62, 0, n); b.addColorStop(0, "rgba(28,12,6,0)"); b.addColorStop(1, "rgba(28,12,6,.38)"); c.fillStyle = b; c.fillRect(0, 0, n, n);
  c.fillStyle = "rgba(20,8,4,.34)"; c.fillRect(0, n * .115, n, n * .035); const f = c.createLinearGradient(0, 0, 0, n * .12); f.addColorStop(0, "#b9c0cc"); f.addColorStop(.4, "#f1f3f6"); f.addColorStop(1, "#8f97a6"); c.fillStyle = f; c.fillRect(0, 0, n, n * .12);
  const mx = n * .035, ml = n * .085; c.fillStyle = "rgba(20,8,4,.36)"; c.fillRect(mx + ml, 0, n * .02, n); const m = c.createLinearGradient(mx, 0, mx + ml, 0); for (const [q, t] of [[0, "#3a4150"], [.28, "#c9cfd9"], [.5, "#f4f6f8"], [.72, "#8a92a0"], [1, "#2b313d"]]) m.addColorStop(q, t); c.fillStyle = m; c.fillRect(mx, 0, ml, n); c.fillStyle = "#0b0d12"; c.fillRect(mx, n / 2 - n * .012, ml, n * .024);
  if (vide) return; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(mx + ml + 4, n / 2); c.lineTo(n * .40, n / 2); c.stroke(); c.setLineDash([]);
}
// l'oculaire et le net d'un seul geste, sur le haut du nez : on part du + et on tourne vers le -. Les micro-poils arrivent, puis la peau. C'est bon dès qu'elle est nette, et encore trois crans plus bas. Au-delà, l'oeil force : un petit retour vers le + suffit, on ne recommence rien
const oculaire = { sur: "ocD", vise: p => p.cibles.ocD, ok: p => { const d = p.S.ocD - p.cibles.ocD, oui = d < .3 && d > -1.6; if (oui) p.aideDite = "La peau est nette, et ton œil ne force pas."; return oui; }, aide: p => { const d = p.S.ocD - p.cibles.ocD; return d < -FORCE ? "Trop dans le −. Reviens vers le +." : d < -1.5 ? "C'est encore net, mais c'est ton œil qui force. Reviens un peu vers le +." : d <= 1.5 ? "Voilà ses poils. Tourne encore un peu : la peau est juste derrière." : "Ferme l'œil gauche. Tourne l'oculaire vers le − : des micro-poils apparaissent, la peau est juste derrière."; } };

// Le poste : l'image dans l'oculaire, la mise au point sur le côté, les réglages dessous. Ne sait rien des exercices : ils passent par ouvrir({...}).
// les espaces qui ne se coupent pas : avant : ; ? ! % », après «, entre un nombre et son unité
const insec = t => String(t).replace(/ ([:;?!%»=×+−])/g, "\u00a0$1").replace(/([«=×+−]) /g, "$1\u00a0").replace(/(\d) (?=(mm|s|h|fois|ans|D|secondes|heures)\b)/g, "$1\u00a0");
const fr = v => String(v).replace(".", ","), suite = (a, b, p) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => +(a + i * p).toFixed(3));
const apresDessin = f => requestAnimationFrame(() => requestAnimationFrame(f));      // une fois la nouvelle étape vraiment à l'écran
const dioptrie = v => (v > 0 ? "+" : v < 0 ? "−" : "") + fr(Math.abs(v));
// la hauteur : 25 crans, comme la largeur ; plus serrés seulement dans les exercices où l'on mesure avec elle (hautFin : la chambre, l'iris, une tache)
const HAUTS = { larges: [.1, .15, .2, .25, .3, .35, .4, .45, .5, .6, .8, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14], fins: [.1, .2, .3, .4, .5, .6, .8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11, 11.5, 12, 14] };
const REG = {
  larg: { nom: "Largeur", vals: [.02, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .6, .7, .8, .9, 1, 1.25, 1.5, 2, 3, 4, 6, 8, 10, 14], px: 40, txt: fr, cas: v => fr(v) + " mm" },
  haut: { nom: "Hauteur", vals: HAUTS.larges, px: 40, txt: fr, cas: v => fr(v) + " mm" },
  angle: { nom: v => v < 0 ? "Lampe à gauche" : v > 0 ? "Lampe à droite" : "Lampe en face", court: v => v < 0 ? "Angle, à g." : v > 0 ? "Angle, à dr." : "Angle", vals: suite(-90, 90, 5), px: 24, txt: v => v % 15 ? "" : Math.abs(v) + "°", cas: v => Math.abs(v) + "°" },
  inten: { nom: "Intensité", vals: suite(5, 100, 5), px: 24, txt: v => v % 20 ? "" : v + " %", cas: v => v + " %" },
  decale: { nom: "Centrage", vals: suite(-10, 10, .25), px: 15, txt: v => v % 1 ? "" : fr(Math.abs(v)), cas: v => v ? fr(Math.abs(v)) + (v < 0 ? " à gauche" : " à droite") : "Centrée" },
  axe: { nom: "Orientation", vals: suite(0, 180, 5), px: 24, txt: v => v % 15 ? "" : v + "°", cas: v => v === 90 ? "Verticale" : v === 0 || v === 180 ? "Horizontale" : v + "°" },
  // l'appareil avant d'éclairer l'oeil (leçon « Avant l'examen », et le début du niveau licence)
  ecart: { machine: true, nom: "Écart des oculaires", court: () => "Écart", vals: suite(50, 78, 1), px: 17, txt: v => v % 5 ? "" : String(v), cas: v => v + " mm" },
  ocD: { machine: true, nom: "Oculaire droit", vals: suite(-5, 5, .5), px: 30, txt: v => v % 1 ? "" : dioptrie(v), cas: v => dioptrie(v) + " D" },
  nez: { machine: true, avec: "nez", nom: "Mise au point", vals: suite(0, 20, .5), px: 22, txt: v => v % 5 ? "" : String(v), cas: v => fr(v) },
  menton: { machine: true, avec: "menton", nom: "Mentonnière", vals: suite(10, 36, 1), px: 17, txt: v => v % 5 ? "" : String(v), cas: v => v + " mm" },
};
// 100 : le microscope reste à 40 fois, c'est l'image qu'on agrandit (les cellules de l'endothélium font 0,02 mm)
const G_NEZ = 10, GROS = [6, 10, 16, 25, 40, 100], champDe = g => GROSS[Math.min(40, g)] / (g > 40 ? LOUPE : 1), DEPART = { g: 10, x: 0, y: 0, prof: 0, angle: -45, larg: 2, haut: 9, axe: 90, decale: 0, inten: 50, filtre: "blanc", jaune: false, diffuseur: false, sombre: false, salle: 0, ecart: 64, ocD: 0, menton: 20, nez: 0 };
const plusPres = (l, v) => l.reduce((m, x, i) => Math.abs(x - v) < Math.abs(l[m] - v) ? i : m, 0);
const FLECHES = { g: ["Il regarde vers la gauche de l'image", "M19 12H5M11 6l-6 6 6 6"], h: ["Il regarde en haut", "M12 19V5M6 11l6-6 6 6"], d: ["Il regarde droit devant", "M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"], b: ["Il regarde en bas", "M12 5v14M6 13l6 6 6-6"], t: ["Il regarde vers la droite de l'image", "M5 12h14M13 6l6 6-6 6"] };
// hauteur de ce qu'on regarde, pour que la mise au point suive l'oeil quand on se déplace
const Relief = (() => {
  const b = (x, a, c) => Math.min(c, Math.max(a, x)), pas = (a, c, x) => { const t = b((x - a) / (c - a), 0, 1); return t * t * (3 - 2 * t); }, u = x => b((x + 14.4) / 28.3, 0, 1), base = x => .5 - 1.9 * (x + 14.4) / 28.3, coin = v => 1 - Math.exp(-Math.min(v, 1 - v) / .034);
  const haut = x => { const v = u(x); return base(x) + coin(v) * 5.75 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, .94))), .7) * (1 - .30 * pas(.88, .99, v)); }, bas = x => { const v = u(x); return base(x) - coin(v) * 5.15 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 1.06))), .78) * (1 - .22 * pas(.88, .99, v)); };
  const bords = (x, p) => { const cb = base(x) - .3 * coin(u(x)), B = cb + (bas(x) - cb) * p[1] + p[3] * coin(u(x)); return { b: B, h: B + .05 + (haut(x) + p[2] * coin(u(x)) - B - .05) * p[0] }; };
  const globe = r => r < 5.9 ? -7.8 + Math.sqrt(60.84 - r * r) : -12.917 + Math.sqrt(139.24 - Math.min(r * r, 125));
  // quand l'oeil tourne : à quelle hauteur est sa surface sous un point de l'image, et à quelle distance du centre de la cornée
  const tourne = (X, Y, rg) => { const r0 = Math.hypot(X, Y); if (!rg || Math.abs(rg[0]) + Math.abs(rg[1]) < .5) return { z: globe(r0), r: r0 }; const k = Math.PI / 180, ca = Math.cos(rg[0] * k), sa = Math.sin(rg[0] * k), cb_ = Math.cos(rg[1] * k), sb = Math.sin(rg[1] * k), Z0 = OEIL.ZG; let Z = globe(r0) - Z0, r = r0; for (let i = 0; i < 9; i++) { const w = X * sa + Z * ca, x = X * ca - Z * sa, y = Y * cb_ - w * sb, z = Y * sb + w * cb_; r = Math.hypot(x, y); Z -= z - (globe(r) - Z0); } return { z: Z + Z0, r }; };
  return { bords, globe, tourne, z(x, y, p, rg) { const g = tourne(x, y, rg).z, q = bords(x, p), d = Math.max(y - q.h, q.b - y); return g + pas(-.15, .15, d) * (Math.max(g, -7.5) - g + 1 + .9 * pas(0, 1.6, d)); } };
})();

class Poste {
  constructor(el, { quitter, calme }) {
    this.el = el; this.$ = s => el.querySelector(s); this.quitter = quitter; this.calme = calme; this.S = { ...DEPART }; this.tab = "fente"; this.cas = "larg"; this.res = 1; this.seuil = 27; this.temps = []; this.marche = false; this.fluoT = null;
    this.toile = this.$("#oeil"); this.mol = creerMolette(this.$("#molette"), { change: i => { this.S[this.cas] = valeurA(this.cas, i); this.cases(); this.vif(); }, prise: () => { if (this.tenue(this.cas)) { this.cas = this.casDe.fente = this.autrePiece(this.cas); this.cases(); } } }); this.appareil = creerAppareil(this.$("#appareil"), this); this.bague = creerBague(this.$("#bague"), this); this.casDe = { fente: "larg", filtres: "inten" }; this.gestes(); this.boutons();
    addEventListener("resize", () => this.cadrer()); document.addEventListener("visibilitychange", () => { this.dort = document.hidden; if (!this.dort) this.vif(); });
  }
  prof(i) { return 2 - i / 20; }
  cran(p) { return Math.round((2 - p) * 20); }
  v(x) { return typeof x === "function" ? x(this) : x; }
  // ------------------------------------------------------------ la mise en route du moteur
  preparer() {
    if (this.perdu) { const t = this.toile.cloneNode(); this.toile.replaceWith(t); this.toile = t; this.lampe = null; this.perdu = this.ecoute = false; }      // on n'attend plus l'ancienne : une toile neuve
    if (this.lampe) return true; try { this.lampe = new Lampe(this.toile); this.vie = new Vie(this.lampe, { calme: this.calme }); } catch (e) { this.panne = String(e && e.message || e); return false; }
    if (!this.ecoute) { this.ecoute = true; const t = this.toile; t.addEventListener("webglcontextlost", e => { e.preventDefault(); if (t !== this.toile) return; this.perdu = true; clearTimeout(this.secours); this.secours = setTimeout(() => this.perdu && this.ranimer(), 2500); }); t.addEventListener("webglcontextrestored", () => t === this.toile && this.perdu && this.ranimer(true)); } return true;
  }
  // le téléphone a éteint le dessin (veille, trop de pages ouvertes) : on le rallume sans rien perdre de l'exercice
  ranimer(meme) {
    const a = this.lampe, v = this.vie; clearTimeout(this.secours); if (meme) { this.perdu = false; this.lampe = null; } if (!this.preparer()) { if (this.x) this.enPanne(); return; } const l = this.lampe; if (a) for (const k of ["reg", "pup", "cligne", "oscille", "regard", "pose", "depuis", "rupture", "film", "nappe", "temps", "visage"]) if (a[k] !== undefined) l[k] = a[k]; if (v) { this.vie = v; v.l = l; } this.chaud = false; if (this.pat) { this.patient(this.pat); this.vif(); }
    const e = this.etape; if (e && e.question && this.q && this.q.images && this.reponse === null) this.questionner(this.v(e.question));      // les images à comparer se refont aussi
    if (this.x && this.visageDe === this.pat && !this.visagePret) { this.visageDe = null; this.regarderVisage(); }
  }
  eteint() { return this.perdu || this.lampe.gl.isContextLost(); }
  // pendant qu'on lit l'accueil, le moteur se prépare par petits bouts : l'oeil est là dès qu'on ouvre un exercice
  async chauffer(p, licence) {
    const attendre = ms => new Promise(r => setTimeout(r, ms)), souffler = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 1500 }) : setTimeout(r, 70)), pris = l => this.x || this.lampe !== l || this.eteint();
    await souffler(); if (this.x || this.lampe || !this.preparer()) return; const l = this.lampe, gl = l.gl, fini = async () => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!f) return; gl.flush(); for (let i = 0; i < 200 && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED; i++) { await attendre(30); if (pris(l)) break; } gl.deleteSync(f); };
    l.compiler(); await attendre(150); for (const q of l.programmes()) { for (let i = 0; i < 100 && !l.pret(q); i++) { await attendre(50); if (pris(l)) return; } OutilsGL.verifier(gl, q); OutilsGL.lieu(gl, q, "uT"); await souffler(); if (pris(l)) return; }
    l.pat = this.complet(p); for (const f of l.morceaux()) { f(); await fini(); if (pris(l)) return; } l.taille(96, 96); l.avancer(0); l.dessiner({ fige: true }); await fini(); this.chaud = true; if (licence && !pris(l)) await this.visager();
  }
  // ------------------------------------------------------------ ouvrir un exercice
  async ouvrir(x) {
    this.fermer(); REG.haut.vals = x.hautFin ? HAUTS.fins : HAUTS.larges; this.x = x; this.etapes = this.v(x.etapes) || []; this.rappel = false; this.mes = {}; this.casDe = { fente: "angle", filtres: "inten" }; this.choisir(x.cas || "angle", true); this.molCle = null; this.aideOui = x.aide !== false; this.legendes = null; this.fini = false; this.points = 0; this.total = 0; this.n = -1; this.etape = null; this.S = { ...DEPART, ...this.v(x.depart) }; this.voirDessus(false);
    this.paire = null; this.cote = null; this.mir = 1; this.main = null; this.vue = null; this.atelierDit = null; this.el.dataset.machine = x.machine ? "oui" : "non"; this.el.dataset.libre = x.libre ? "oui" : "non"; this.el.dataset.feuille = "non"; this.$("#cadre").setAttribute("aria-label", x.machine ? "Ce que tu vois en réglant l'appareil." : "L'œil dans le microscope. Fais glisser pour te déplacer, flèches au clavier."); this.$("#titre").textContent = x.titre; this.$("#aide").hidden = !!x.sansAide || !!x.yeux; this.$("#yeux").hidden = !x.yeux; this.$("#aide").setAttribute("aria-pressed", this.aideOui); this.$("#mots").textContent = "L'œil se prépare."; this.$("#avance").innerHTML = ""; this.boutonsBas(); this.ecran("reglages"); this.el.dataset.pret = "non"; this.marche = true; this.cadrer(); this.cases();
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 20))); if (this.x !== x) return; if (!this.preparer()) return this.enPanne();
    try { const l = this.lampe; l.visage = !!(x.licence || x.visage); l.compiler(); for (const q of l.programmes()) OutilsGL.verifier(l.gl, q); if (x.yeux) this.deuxYeux(this.v(x.yeux), x.cote || "D"); else this.oeil(x.patient); } catch (e) { this.panne = String(e && e.message || e); if (!this.eteint()) return this.enPanne(); setTimeout(() => { if (this.x === x) this.ouvrir(x); }, 3000); return; }
    if (x.nez) await this.visageFait; if (this.x !== x) return; this.el.dataset.pret = "oui"; this.suivante(); this.vif();      // la préparation montre le visage dès le premier écran
  }
  enPanne() { this.marche = false; this.etape = this.paire = null; this.ecran("reglages"); this.boutonsBas(); this.$("#avance").innerHTML = ""; this.$("#noms").innerHTML = this.nomsDits = this.$("#sur").innerHTML = this.surDit = ""; this.$("#mots").textContent = "L'œil ne s'affiche pas. Recharge la page, ou essaie avec une version récente de Safari ou de Chrome."; }
  fermer() { this.marche = false; cancelAnimationFrame(this.raf); this.raf = 0; this.x = null; }
  // un nouvel oeil sous le microscope ; les réglages ne bougent pas
  complet(p) { p = this.v(p) || {}; const b = { ...PATIENT, ...selonAge(p.age || 25), ...(p.vh !== undefined ? angleVH(p.vh, p.age || 60) : {}), ...p }; b.paupieres = [...b.paupieres]; b.regard = [...b.regard]; if (b.lentille && b.lentille.type === "rigide") b.fluo = 0; if (this.x && this.x.licence) { b.carre = 1; if (!p.meats) b.meats = [1, 1]; } return b; }
  oeil(p) { this.placer(this.complet(p)); }
  placer(b) {
    this.fluoT = b.fluoT ?? null; this.poseT = null; this.carte = null; this.etaleT = 0; this.main = null; this.regardK = "d"; this.gestesFaits = {}; this.mir = b.cote === "G" ? -1 : 1; for (const c of [this.toile, this.$("#dessus canvas")]) c.style.transform = this.mir < 0 ? "scaleX(-1)" : "";
    this.nommeDe = null; this.patient(b); this.lampe.pose = [...((b.lentille || {}).repos || [0, 0]), 0]; this.lampe.depuis = 5; this.vie.fixe = false; this.vie.lent = null; this.vie.regard = [...b.regard]; this.sommer(); this.lampe.avancer(0); this.cases(); this.vif();
  }
  // les deux yeux d'un même patient. Le gauche se dessine comme un droit, vu dans un miroir ; chacun garde ses gouttes.
  deuxYeux(y, cote) { this.paire = { D: this.complet({ ...y.D, cote: "D" }), G: this.complet({ ...y.G, cote: "G" }) }; if (cote === "G") this.miroir(); this.cote = cote; this.placer(this.paire[cote]); }
  miroir() { const s = this.S; s.x = -s.x; s.angle = -s.angle; s.decale = -s.decale; s.axe = (180 - s.axe) % 180; this.molCle = null; }
  voirOeil(c) { if (!this.paire || c === this.cote) return; const p = this.pat; p.fluoT = this.fluoT; p.lissa = p.lissa || 0; p.tarse = p.tarseB = 0; p.fermes = false; p.margeH = 0; p.bande = [0, 0, 0, 0]; p.goutte = [0, 0, 1]; p.paupieres = [1, 1, 0, 0]; p.regard = [0, 0]; this.cote = c; this.miroir(); this.placer(this.paire[c]); const e = this.etape; if (e && e.chaqueOeil) e.chaqueOeil(this); }
  patient(p) { this.pat = p; this.lampe.pat = p; if (!this.eteint()) this.lampe.cuire(); this.visageFait = this.lampe.visage ? this.visager() : null; }
  // le visage autour de l'oeil, au niveau licence : il se prépare un morceau à la fois, sans arrêter l'image. S'il ne peut pas, l'oeil suffit
  visager() {
    const l = this.lampe, peau = l.pat.peau, e = this.enCours; if (!l.demi || l.sansVisage || Visage.pret(l)) return Promise.resolve(); if (e && e.l === l && e.peau === peau) return e.p;
    const pause = ms => new Promise(r => setTimeout(r, ms)), arret = () => this.lampe !== l || this.perdu || this.eteint() || l.pat.peau !== peau, f = this.enCours = { l, peau };
    f.p = (async () => { try { for (const q of Visage.compiler(l)) { for (let i = 0; i < 250 && !l.pret(q); i++) { await pause(30); if (arret()) return; } OutilsGL.verifier(l.gl, q); await pause(0); if (arret()) return; } for (const g of Visage.morceaux(l)) { g(); this.vif(); await pause(24); if (arret()) return; } } catch { l.sansVisage = true; } finally { if (this.enCours === f) this.enCours = null; this.vif(); } })(); return f.p;
  }
  quandVisage(f) { const x = this.x; if (this.visageDe !== this.pat) this.visagePret = false; (this.visageFait || Promise.resolve()).then(() => { if (this.x === x) f(); }); }      // il se prépare pendant la première question
  // le microscope est-il sur le visage ? 0 : sur l'oeil et ses paupières, 1 : sur la joue, le nez, le sourcil
  surVisage(x, y) { const l = this.lampe; return l && l.visage && Visage.pret(l) ? Visage.part(x, y, this.pat.tarse, this.pat.tarseB) : 0; }
  // ------------------------------------------------------------ l'image
  cadrer() { const n = Math.round(this.$("#cadre").clientWidth); if (n) { this.n0 = n; this.surDit = null; this.bague.dessiner(+getComputedStyle(this.$("#rond")).getPropertyValue("--ri") || 168); this.appareil.cadrer(); this.mol.dessiner(); this.cases(); this.vif(); } }
  sommer() {      // des réglages de l'écran à ceux du moteur
    const s = this.S, p = this.pat, m = this.mir; if (this.x && this.x.machine) return this.surLeNez(); const suit = Math.min(1, Math.max(0, (s.prof + 2.3) / 1.2)), w = this.surVisage(m * s.x, s.y); let z = Relief.z(m * s.x, s.y, p.paupieres, p.tarse || p.tarseB ? null : this.vie.regard); if (w) z += (Visage.z(this.lampe, m * s.x, s.y) - z) * w; z = z * suit + s.prof; if (this.poseT !== null) this.bandelette(); if (this.fluoT !== null) { const t = Math.max(0, this.vie.t - this.fluoT); p.fluo = Math.min(1, t * 1.6) * (.5 + .7 * Math.exp(-t / 120)); }
    this.lampe.reg = { g: Math.min(40, s.g), loupe: s.g > 40, x: m * s.x, y: s.y, z, angle: m * s.angle, larg: s.larg, haut: s.haut, rot: m * (s.axe - 90), incl: 0, decale: m * s.decale, inten: s.inten / 100, filtre: s.filtre, jaune: s.jaune, diffuseur: s.diffuseur, fond: s.sombre ? .012 : s.salle || .12 };
  }
  // le net avant d'éclairer l'oeil : en haut du nez, entre les sourcils. Une seule molette : plus elle monte, plus on avance. La fente arrive de côté, les micro-poils s'allument, et la peau est juste derrière
  surLeNez() { const s = this.S, l = this.lampe, B = this.cibles || {}, [x, y] = Visage.presDuNez(Visage.NEZ[0] + this.mir * s.x, Visage.NEZ[1] + s.y), ici = Visage.pret(l) ? [x, y, Visage.z(l, x, y)] : [2, -11, -5.6]; l.reg = { ...REGLAGES, g: G_NEZ, x: ici[0], y: ici[1], z: ici[2] + .1 - (B.nez === undefined ? 0 : s.nez - B.nez) * 1.1, oeil: B.ocD === undefined ? 0 : flouOculaire(s.ocD - B.ocD) * 2.2, ouv: .075, angle: -40, larg: 3.6, haut: 11, inten: .38, fond: .8 }; }
  // la bandelette arrive par la tempe, touche l'intérieur de la paupière du bas, repart ; l'orange coule dans la rivière et s'étale au clignement
  bandelette() {
    const p = this.pat, t = this.vie.t - this.poseT, x = -5.6, y = Relief.bords(x, p.paupieres).b + .5, e = v => v * v * (3 - 2 * v), loin = this.calme ? (t < 1.6 ? 0 : 1) : t < .7 ? 1 - e(t / .7) : t < 1.7 ? 0 : e(Math.min(1, (t - 1.7) / .6)), a = -2.35;
    p.bande = loin < 1 ? [x + Math.cos(a) * 15 * loin, y + Math.sin(a) * 15 * loin, a, 1] : [0, 0, 0, 0]; const c = this.vie.t - Math.max(this.poseT + 1, this.etaleT || 0), k = Math.min(1, Math.max(0, (t - .8) / .8)); p.goutte = [x, k * (this.etaleT > this.poseT ? Math.exp(-c / 1.6) : 1), 1 + 1.4 * k + (this.etaleT > this.poseT ? 6 * (1 - Math.exp(-c / .5)) : 0)];
    if (t > 9) { this.poseT = null; p.goutte = [0, 0, 1]; }
  }
  vif() { if (!this.marche || !this.lampe || !this.pat || this.perdu) return; this.reposT = performance.now(); if (!this.raf) { this.t0 = performance.now(); this.temps.length = 0; this.raf = requestAnimationFrame(t => this.image(t)); } }
  image(t) {
    this.raf = 0; if (!this.marche || !this.lampe || this.dort || this.perdu) return; const dt = Math.min(.05, Math.max(.001, (t - this.t0) / 1000)); this.t0 = t; const nez = !!this.x.machine && this.quelleVue() === "nez"; if (this.el.dataset.nez !== (nez ? "oui" : "non")) this.el.dataset.nez = nez ? "oui" : "non"; if (this.x.machine && !nez) return this.atelier(t); const n = this.n0 || 320, k = Math.min(2.2, devicePixelRatio || 1), q = Math.round(Math.min(1000, n * k) * this.res); this.lampe.taille(q, q);
    this.vie.avancer(dt); this.sommer(); this.lampe.dessiner({ fige: this.calme }); this.regler(t); this.f = (this.f || 0) + 1 & 7; { const e = this.etape; if (e && e.vite && !this.feuilleOu && !(this.f & 1)) e.vite(this); } if (!this.f) this.surveiller(); this.suivre(); if (!this.raf && (!this.calme || t - this.reposT < (this.pat.lentille ? 6000 : 2500) || this.etape && this.v(this.etape.chrono))) this.raf = requestAnimationFrame(t => this.image(t));      // !this.raf : passer à l'étape suivante a pu déjà relancer la boucle, il n'en faut qu'une
  }
  quelleVue() { return this.vue = this.etape && this.v(this.etape.vue) || this.vue || "ecart"; }
  atelier(t) { if (this.el.dataset.pret !== "oui") return; dessinerAtelier(this, this.$("#atelier"), this.vue); if (!(this.f = (this.f || 0) + 1 & 7)) this.surveiller(); if (this.surDit) { this.surDit = ""; this.$("#sur").innerHTML = ""; } if (!this.raf && (!this.calme || t - this.reposT < 2500)) this.raf = requestAnimationFrame(t => this.image(t)); }
  // la finesse s'adapte à l'appareil : on garde un mouvement fluide
  regler(t) { const a = this.temps; a.push(t); if (a.length < 24) return; const e = a.slice(1).map((v, i) => v - a[i]), milieu = [...e].sort((x, y) => x - y)[11], d = e.filter(v => v < 3 * milieu), m = d.reduce((s, v) => s + v, 0) / d.length; a.length = 0;      // sans les images trois fois plus longues que les autres : une page cachée ou un exercice qui se prépare ne veut pas dire que l'appareil est lent
   
    if (this.essai && m > this.essai * .86) { this.res = Math.min(1, this.res / .8); this.seuil = this.essai * 1.25; this.essai = 0; return; }      // moins fin sans être plus rapide : c'est le téléphone qui bride (économie d'énergie), on rend la finesse et on n'y revient pas
    if (m > this.seuil && this.res > .45) { this.essai = m; this.res *= .8; } else { this.essai = 0; if (m < 18 && this.res < 1) this.res = Math.min(1, this.res * 1.12); } }
  px(x, y) { const n = this.n0, K = n / champDe(this.S.g); return [(x - this.S.x) * K + n / 2, n / 2 - (y - this.S.y) * K]; }
  surOeil(x, y) { const g = Math.PI / 180, [a, b] = this.vie.regard.map(v => v * g), r = Math.hypot(x, y), Z = OEIL.ZG, z = Relief.globe(r) - Z; const X = x * Math.cos(a) - y * Math.sin(a) * Math.sin(b) + z * Math.sin(a) * Math.cos(b), Y = y * Math.cos(b) + z * Math.sin(b); return [this.mir * X, Y]; }
  // trouver où poser les légendes coûte cher (17 à 24 ms sur un téléphone moyen) : une image sur huit suffit, leur place à l'écran suit quand même à chaque image
  // f : attachée à la fente, elle glisse avec elle entre deux calculs (1 : en largeur, 2 : en hauteur aussi)
  nommer() { if (!this.legendes) return this.nommeDe = null; if (this.nommeDe !== this.legendes || !((this.f || 0) & 7)) { this.nommeDe = this.legendes; this.nommeDit = this.legendes(this); this.nommeS = [this.S.x, this.S.y]; } return this.nommeDit; }
  // la cible (#centrer) passe en or quand l'étape demande de revenir au milieu
  suivre() {      // ce qui est posé sur l'image : légendes, but, vue de dessus, nom de ce qui est net
    const q = this.net(); if (q !== this.netDit) { this.netDit = q; this.$("#net").textContent = q; } { const g = this.fauteIci, but = g && g.sur === "place" && this.aideOui && this.v(g.but), or = !!but && !but[0] && !but[1] && /cible/.test(this.v(g.aide)), c = (Math.hypot(this.S.x, this.S.y) < 2.5 && !or) + "" + or; if (c !== this.centreDit) { this.centreDit = c; const b = this.$("#centrer"); b.hidden = c === "truefalse"; b.classList.toggle("vers", or); } } if (this.carte && !this.$("#carte").hidden) Carte.dessiner(this.$("#carte"), this); if (this.dessusOui) dessinerDessus(this.$("#dessus canvas"), this.lampe.reg, this.pat, this.lampe.pup);
    const f = this.fauteIci, l = this.nommer(), b = this.aideOui && f && f.but ? this.v(f.but) : null, n = this.n0, K = n / champDe(this.S.g); let h = "", hn = "";
    if (b) { const [x, y] = this.px(b[0], b[1]), dx = x - n / 2, dy = y - n / 2, d = Math.hypot(dx, dy); if (d > n * .42) { const a = Math.atan2(dy, dx); h += `<g transform="translate(${(n / 2 + Math.cos(a) * n * .41).toFixed(1)} ${(n / 2 + Math.sin(a) * n * .41).toFixed(1)}) rotate(${(a * 57.3).toFixed(1)})"><path class="or" d="M14 0-8-9-3 0-8 9z"/></g>`; } else h += `<circle class="orc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(12, Math.min(26, b[2] * K)).toFixed(1)}"/>`; }
    if (l) for (const o of l) { if (o.x === null || o.x === undefined || !isFinite(o.x)) continue; const ex = o.f ? this.S.x - this.nommeS[0] : 0, ey = o.f > 1 ? this.S.y - this.nommeS[1] : 0, [x, y] = this.px(o.x + ex, o.y + ey); if (o.x2 !== undefined) { if (!isFinite(o.x2)) continue; const [X, Y] = this.px(o.x2 + ex, (o.y2 ?? o.y) + ey), a = Math.atan2(Y - y, X - x), nx = -Math.sin(a) * 6, ny = Math.cos(a) * 6; const tr = `M${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}l${(-2 * nx).toFixed(1)} ${(-2 * ny).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}M${(X + nx).toFixed(1)} ${(Y + ny).toFixed(1)}l${(-2 * nx).toFixed(1)} ${(-2 * ny).toFixed(1)}`; h += `<path class="mesf" d="${tr}"/><path class="mes" d="${tr}"/>`; if (o.t) h += `<text x="${((x + X) / 2 + (o.tx || 0)).toFixed(1)}" y="${((y + Y) / 2 + (o.ty ?? -11)).toFixed(1)}" text-anchor="${o.a || "middle"}">${o.t}</text>`; continue; } if (o.rond) { h += `<circle class="orc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(o.rond * n / champDe(this.S.g)).toFixed(1)}"/>`; if (!o.t) continue; } hn += this.nomEnPlace(o, x, y, n); }
    if (h !== this.surDit) { this.surDit = h; const s = this.$("#sur"); s.setAttribute("viewBox", `0 0 ${n} ${n}`); s.innerHTML = h; }
    if (hn !== this.nomsDits) { this.nomsDits = hn; const s = this.$("#noms"); s.setAttribute("viewBox", `0 0 ${n} ${n}`); s.innerHTML = hn; }
  }
  // un nom et son trait : le mot reste dans le rond ; s'il est trop long il se rapproche du point, et passe au pire sur la bague
  nomEnPlace(o, x, y, n) {
    const R = n / 2, g = o.cote === "g" ? -1 : 1; if (Math.hypot(x - R, y - R) > R) return "";
    if (this.nomsN !== n) { this.nomsN = n; this.nomsC ||= document.createElement("canvas").getContext("2d"); this.nomsC.font = `700 ${getComputedStyle(this.$("#noms")).fontSize} Nunito, sans-serif`; }
    const w = this.nomsC.measureText(o.t).width, v = o.v !== undefined ? o.v * n : y + (o.dy || 0), corde = Math.sqrt(Math.max(0, R * R - (Math.abs(v - R) + 7) ** 2)) - 6; let u = o.u !== undefined ? o.u * n : x + g * (o.l ?? 30);
    const trop = g * (u - R) + 4 + w - corde; if (trop > 0) u = g > 0 ? Math.max(Math.min(u, x + 9), u - trop) : Math.min(Math.max(u, x - 9), u + trop);
    return `<path class="fil" d="M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}"/><circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.600"/><text x="${(u + g * 4).toFixed(1)}" y="${(v + 4.5).toFixed(1)}" text-anchor="${g < 0 ? "end" : "start"}">${o.t}</text>`;
  }
  net() { const s = this.S; if (this.surVisage(this.mir * s.x, s.y) > .5) return s.prof > .9 ? "rien, avance" : s.prof < -.9 ? "rien, recule" : Visage.nom(this.mir * s.x, s.y); const q = Relief.bords(this.mir * s.x, this.pat.paupieres), r = this.pat.tarse ? Math.hypot(s.x, s.y) : Relief.tourne(this.mir * s.x, s.y, this.vie.regard).r, d = -s.prof; if (s.y > q.h || s.y < q.b) return d < -.7 ? "cils" : d < .9 ? "paupière" : "rien, recule"; if (r > 6.1) return Math.abs(d) < .6 ? "blanc de l'œil" : d < 0 ? "rien, avance" : "rien, recule"; if (d < -.8) return "cils"; if (d < -.2) return "rien, avance"; const iris = .54 / 1.376 + (-this.pat.zi - .54) / 1.336; if (d < .52) return "cornée"; if (d < iris - .45) return "chambre"; if (r > this.lampe.pup) return d < iris + .7 ? "iris" : "rien, recule"; return d < iris + .35 ? "iris" : d < iris + this.pat.crist / 1.336 + .4 ? "cristallin" : "vitré"; }   // au milieu de la pupille aussi : l'iris autour est net
  // de petites images faites par le même moteur, pour comparer (l'écran n'en voit rien : tout se passe avant l'image suivante)
  vignettes(cle, liste, cote = 200) {
    const M = Poste.gardees || (Poste.gardees = {}); if (M[cle]) return M[cle]; if (this.eteint()) return liste.map(() => ""); const l = this.lampe, sv = {}; for (const k of ["reg", "pat", "pup", "cligne", "oscille", "regard", "pose", "depuis", "film", "nappe", "temps"]) sv[k] = l[k]; const w = l.w, h = l.h, r = [], C = Math.round(cote * 1.42), T = document.createElement("canvas"); T.width = T.height = cote; const cx = T.getContext("2d"); l.taille(C, C);   // le carré tient dans le rond de l'oculaire
    for (const [reg, pat] of liste) { l.pat = { ...PATIENT, ...selonAge(pat.age || 25), ...pat }; l.reg = { ...REGLAGES, ...reg }; l.cligne = 1; l.oscille = [0, 0]; l.regard = [...l.pat.regard]; l.pose = [...((l.pat.lentille || {}).repos || [0, 0]), 0]; l.depuis = 2; l.nappe = [3, 3]; l.cuire(); l.avancer(0); l.dessiner({ fige: true }); cx.drawImage(this.toile, (cote - C) / 2, (cote - C) / 2); r.push(T.toDataURL("image/jpeg", .88)); }
    Object.assign(l, sv); if (this.eteint()) return liste.map(() => ""); l.cuire(); if (w) { l.taille(w, h); l.dessiner({ fige: this.calme }); } return M[cle] = r;
  }
  // tout le tour de l'oeil, vu à l'oeil nu, pour régler la mentonnière
  regarderVisage() { if (this.visage && this.visageDe === this.pat) return; this.visageDe = this.pat; this.visagePret = false; const v = this.visage = new Image(); v.onload = () => { this.visagePret = true; this.vif(); }; v.src = this.vignettes(["visage", this.pat.iris, this.pat.peau, this.pat.graine, this.pat.age, this.surVisage(30, 0)].join(), [[{ g: 3, fond: 1.05, inten: 0, larg: 14, haut: 14, diffuseur: true }, this.pat]], 620)[0]; }
  // ------------------------------------------------------------ les gestes sur l'image
  gestes() {
    const t = this.$("#cadre"), P = new Map(); let ec = 0, acc = 0; const surNez = () => this.el.dataset.nez === "oui", deplacer = (dx, dy) => { if (!this.n0) return; const K = this.n0 / champDe(surNez() ? G_NEZ : this.S.g); this.bouger(-dx / K, dy / K); };
    t.addEventListener("pointerdown", e => { if (e.button || e.target.closest("button")) return; P.set(e.pointerId, [e.clientX, e.clientY]); try { t.setPointerCapture(e.pointerId); } catch { } ec = 0; });
    t.addEventListener("pointermove", e => { const a = P.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY]; if (P.size === 1) deplacer(b[0] - a[0], b[1] - a[1]); P.set(e.pointerId, b); if (P.size === 2) { const [u, v] = [...P.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (!ec) ec = d; else if (d > ec * 1.42) { ec = d; this.grossir(1); } else if (d < ec / 1.42) { ec = d; this.grossir(-1); } } });
    const fin = e => { P.delete(e.pointerId); ec = 0; }; t.addEventListener("pointerup", fin); t.addEventListener("pointercancel", fin);
    t.addEventListener("wheel", e => { e.preventDefault(); acc += e.deltaY * (e.deltaMode === 1 ? 16 : 1); const zoom = e.ctrlKey || e.metaKey, p = zoom ? 40 : 14, s = Math.trunc(acc / p); if (!s) return; acc -= s * p; if (surNez()) this.tourner(this.cas, s); else if (zoom) this.grossir(-Math.sign(s)); else this.viser(this.S.prof - s * .05); }, { passive: false });
    t.addEventListener("keydown", e => { const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d && e.target === t) { e.preventDefault(); deplacer(d[0] * 14, d[1] * 14); } });
  }
  // jusqu'où on promène le microscope : autour de l'oeil ; au niveau licence, un peu sur le visage ; pendant le net sur le nez, autour du nez
  bouger(dx, dy) {
    const s = this.S, m = this.mir, nez = this.x && this.x.machine; if (nez && this.vue !== "nez") return; const [a, b] = nez ? Visage.NEZ : [0, 0], x = a + m * (s.x + dx), y = b + s.y + dy;
    const [X, Y] = nez ? Visage.presDuNez(x, y) : this.surVisage(30, 0) ? Visage.borner(x, y) : [Math.max(-12.5, Math.min(12.5, x)), Math.max(-10.5, Math.min(12, y))]; s.x = m * (X - a); s.y = Y - b; this.vif();
  }
  viser(p) { this.S.prof = Math.max(-7, Math.min(2, p)); this.vif(); }
  // la manette : « net » avance vers l'oeil (plus) ou recule, « cote » glisse à droite (plus) ou à gauche, en mm
  rouler(axe, d) { if (axe === "net") this.viser(this.S.prof - d); else this.bouger(d, 0); }
  // un réglage tenu du doigt glisse sans cran ; au lâcher, il se pose sur le plus proche
  mettre(k, v) { this.S[k] = v; this.cases(); this.vif(); }
  caler(k) { const v = REG[k].vals; this.mettre(k, v[plusPres(v, this.S[k])]); }
  // deux mains : on tient une pièce, et la molette (ou la roulette de la souris) en règle une autre
  tenue(k) { return k === "axe" ? this.bague.tient() : this.appareil.tient(k); }
  autrePiece(k) { return this.casAvant && this.casAvant !== k ? this.casAvant : k === "larg" ? "angle" : "larg"; }
  tourner(k, d) { const v = REG[k].vals, i = Math.max(0, Math.min(v.length - 1, Math.round(indiceDe(k, this.S[k])) + d)); this.mettre(k, v[i]); }
  choisir(k, muet) { if (!muet && this.mol.tient() && this.tab === "fente") { this.vif(); return; } if (this.tab === "fente" && this.cas !== k && !REG[this.cas].machine) this.casAvant = this.cas; const t = k === "inten" || k === "decale" ? "filtres" : "fente"; this.tab = t; this.cas = this.casDe[t] = k; if (!muet) { this.cases(); this.vif(); } }
  ouvrirOnglet(t) { this.tab = t; if (this.casDe[t]) this.cas = this.casDe[t]; this.cases(); if (t === "fente") this.appareil.cadrer(); }
  grossir(d) { const g = GROS[GROS.indexOf(this.S.g) + d]; if (!g) return; this.S.g = g; this.cases(); this.vif(); }
  poser(S) { Object.assign(this.S, S); this.molCle = null; this.cases(); this.vif(); }
  // ------------------------------------------------------------ les réglages
  boutons() {
    this.el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset; if (d.tab) this.ouvrirOnglet(d.tab); else if (d.cas) { if (this.x && this.x.machine) { this.cas = d.cas; this.cases(); } else this.choisir(d.cas); } else if (d.gros) this.grossir(+d.gros); else if (d.pas) this.mol.avancer(+d.pas); else if (d.filtre) { this.S.filtre = d.filtre; this.cases(); this.vif(); } else if (d.bascule) { this.S[d.bascule] = !this.S[d.bascule]; this.cases(); this.vif(); } else if (d.regard) this.regarder(d.regard); else if (d.geste) this.geste(d.geste); else if (d.oeil) this.voirOeil(d.oeil); else if (d.coche !== undefined) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); else if (d.rang) this.remplir(d.rang, +d.val); else if (d.rep !== undefined && !this.tropTot(e)) this.repondre(+d.rep); else if (d.fait) { const a = this.etape && this.etape.actions; if (a && a[d.fait]) a[d.fait](this, b); } else if (d.vers && this.x.vers) this.x.vers(d.vers); });
    this.$("#retour").onclick = () => this.quitter(); this.$("#aide").onclick = () => { this.aideOui = !this.aideOui; this.$("#aide").setAttribute("aria-pressed", this.aideOui); this.coach(true); this.cases(); this.vif(); }; this.$("#agir").onclick = e => this.tropTot(e) || this.agir(); this.$("#autre").onclick = e => this.tropTot(e) || this.autre && this.autre(this);
    // à la souris, on n'a qu'une main : pendant qu'elle tient une pièce, sa roulette tourne l'autre ; sinon, elle tourne ce qu'elle survole
    let acc = 0; this.el.addEventListener("wheel", e => {
      if (!this.x || this.x.machine || e.ctrlKey) return; const main = this.appareil.tient() || this.bague.tient(), c = e.target.closest("#appareil [data-piece]"); if (!main && !c) return; e.preventDefault(); e.stopPropagation(); const pas = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) * (e.deltaMode === 1 ? 16 : 1); acc = Math.sign(acc) === -Math.sign(pas) ? pas : acc + pas; const s = Math.trunc(acc / 28); if (!s) return; acc -= s * 28; const d = Math.sign(s) * Math.min(2, Math.abs(s));
      if (main) { const k = this.tenue(this.cas) ? this.autrePiece(this.cas) : this.cas; this.cas = this.casDe.fente = k; this.tourner(k, d); } else { const k = c.dataset.piece; if (k === "manette") this.rouler("net", d * .05); else if (k !== "oeil") { this.choisir(k === "arc" ? "angle" : k); this.tourner(this.cas, d); } }
    }, { passive: false, capture: true });
    // un deuxième doigt ne fait pas de « clic » sur un téléphone : les petits boutons lui répondent quand même
    const B = "[data-gros],[data-pas],[data-filtre],[data-bascule]", deux = new Map(); this.el.addEventListener("pointerdown", e => { if (!e.isPrimary && e.pointerType === "touch") { const b = e.target.closest(B); if (b) deux.set(e.pointerId, b); } }); addEventListener("pointerup", e => { const b = deux.get(e.pointerId); deux.delete(e.pointerId); if (b && !b.disabled && b.contains(document.elementFromPoint(e.clientX, e.clientY))) b.click(); }); addEventListener("pointercancel", e => deux.delete(e.pointerId));
    this.$("#centrer").onclick = () => { this.S.x = this.S.y = 0; this.vif(); }; 
  }
  tropTot(e) { return e.detail > 0 && e.timeStamp - (this.neuf || 0) < 380; }      // le doigt qui tape deux fois ne répond pas à la question qui vient d'arriver
  regarder(k) { this.pat.regard = { d: [0, 0], h: [0, 20], b: [0, -22], g: [-24 * this.mir, 0], t: [24 * this.mir, 0] }[k]; this.regardK = k; this.pat.fermes = false; if (this.pat.tarse && k !== "b") this.pat.tarse = 0; if (this.pat.tarseB && k !== "h") this.pat.tarseB = 0; this.paupieres(); this.cases(); this.vif(); }
  paupieres() { const p = this.pat, k = this.regardK; p.margeH = this.x && this.x.licence && this.main === "haut" ? 1 : 0; p.paupieres = p.fermes ? [0, 1, 0, 0] : p.tarse ? [.55, 1, 0, 0] : p.tarseB ? [1, 1, 1.2, -1.2] : this.main === "haut" ? k === "b" ? [1, 1, 1.2, -1.1] : [1, 1, 2.6, k === "h" ? .9 : 0] : this.main === "bas" ? [1, 1, k === "h" ? 1.2 : 0, k === "h" ? -2.4 : -3] : k === "b" ? [.72, 1, 0, -1.1] : k === "h" ? [1, 1, 1.6, .9] : [1, 1, 0, 0]; }
  geste(k) {
    if (k === "fluo" && this.x.examen && this.fluoT !== null) return;      // à l'épreuve, une goutte posée ne se retire pas
    const p = this.pat; this.gestesFaits[k] = (this.gestesFaits[k] || 0) + 1;
    if (k === "cligner") { this.vie.fixe = false; this.vie.cligner(); if (this.poseT !== null && this.vie.t - this.poseT > 1.2) this.etaleT = this.vie.t; } else if (k === "garder") this.vie.garder(!this.vie.fixe); else if (k === "fermer") { const f = !p.fermes; if (f) this.regarder("d"); p.fermes = f; p.tarse = p.tarseB = 0; this.main = null; this.paupieres(); } else if (k === "fluo") { if (this.fluoT === null && this.x.licence) { this.poseT = this.vie.t; this.etaleT = 0; this.fluoT = this.vie.t + 1; this.poseBien = this.main === "bas" && this.regardK === "h"; } else if (this.fluoT === null) { this.fluoT = this.vie.t; this.vie.cligner(); } else { this.fluoT = this.poseT = null; p.fluo = 0; p.bande = [0, 0, 0, 0]; p.goutte = [0, 0, 1]; } } else if (k === "lissamine") p.lissa = p.lissa ? 0 : (p.lissamine || .05); else if (k === "tirer" || k === "lever") { const m = k === "tirer" ? "bas" : "haut"; this.main = this.main === m ? null : m; p.tarse = p.tarseB = 0; p.fermes = false; this.paupieres(); } else if (k === "retourner") { p.fermes = false; p.tarse = p.tarse ? 0 : 1; p.tarseB = 0; this.main = null; p.regard = p.tarse ? [0, -26] : [0, 0]; this.regardK = p.tarse ? "b" : "d"; this.paupieres(); this.S.x = 0; this.S.y = p.tarse ? 5.4 : 0; } else if (k === "retournerB") { p.tarseB = p.tarseB ? 0 : 1; p.tarse = 0; this.main = null; p.regard = p.tarseB ? [0, 20] : [0, 0]; this.regardK = p.tarseB ? "h" : "d"; this.paupieres(); this.S.x = 0; this.S.y = p.tarseB ? -8 : 0; } else if (k === "pousser") { this.vie.pousser(); this.pousseT = this.vie.t; }
    this.cases(); this.vif(); const e = this.etape; if (e && e.geste) e.geste(k, this);
  }
  ecran(k) { const v = this.el.dataset.bas, vu = this.el.dataset.vues; this.el.dataset.bas = k; const change = vu !== this.vuesDit; this.vuesDit = vu; if (change || v !== k && (v === "fin" || k === "fin")) this.cadrer(); if (scrollY && (k !== "reglages" || v !== k)) scrollTo(0, 0); if (k === "reglages") { this.appareil.cadrer(); requestAnimationFrame(() => { this.appareil.cadrer(); this.mol.dessiner(); }); } }
  faute() { const e = this.etape; return e && e.criteres ? e.criteres.find(c => !c.ok(this)) || null : null; }        // le premier réglage à changer
  cases() {
    const s = this.S, f = this.aideOui || this.rappel ? this.faute() : null, or = f && f.sur; for (const b of this.el.querySelectorAll("[data-tab]")) { const ici = b.dataset.tab === this.tab; b.setAttribute("aria-pressed", ici); b.classList.toggle("vers", !!or && !ici && (or === "inten" || or === "decale" ? "filtres" : or === "axe" ? "" : REG[or] || or === "prof" ? "fente" : f.tab) === b.dataset.tab); }
    this.$("#gros").innerHTML = s.g > 40 ? "40×<small>agrandi</small>" : s.g + "×"; const vg = f && f.g ? this.v(f.g) : 0; for (const b of this.el.querySelectorAll("[data-gros]")) { b.classList.toggle("vers", or === "g" && Math.sign(vg - s.g) === +b.dataset.gros); b.disabled = !GROS[GROS.indexOf(s.g) + +b.dataset.gros]; } this.cible = !!or; this.enOr = or ? or === "prof" ? "manette" : or : this.cas; this.sensOr = f && f.sens ? f.sens(this) : ""; this.appareil.suivre(); this.bague.suivre();
    for (const b of this.el.querySelectorAll("[data-oeil]")) b.setAttribute("aria-pressed", b.dataset.oeil === this.cote);
    const z = this.$("#cases"), v = oui => oui ? ' class="vers"' : ""; let h = ""; const bas = (k, t) => `<button data-bascule="${k}" aria-pressed="${!!s[k]}"${v(or === k)}>${t}</button>`;
    const machine = !!(this.x && this.x.machine), LES = l => l.map(k => [k, REG[k]]), piste = machine || this.tab !== "patient"; this.el.dataset.tab = machine ? "machine" : this.tab;
    const lesCases = l => l.map(([k, r]) => `<button class="case${or === k && this.cas !== k ? " vers" : ""}" data-cas="${k}" aria-pressed="${k === this.cas}"><span>${r.court ? r.court(s[k]) : r.nom}</span><b>${ditDe(k, s[k])}</b></button>`).join("");
    if (machine) h = lesCases(Object.entries(REG).filter(([k, r]) => r.machine && r.avec === REG[this.cas].avec)); else if (this.tab === "fente") h = "";
    else if (this.tab === "filtres") h = `<div class="duo">${lesCases(LES(["inten", "decale"]))}</div><div class="choix" role="group" aria-label="Couleur de la lumière">${[["blanc", "Blanc"], ["bleu", "Bleu"], ["vert", "Vert"], ["gris", "Gris"]].map(([k, t]) => `<button data-filtre="${k}" aria-pressed="${s.filtre === k}"${v(or === "filtre" && f.vaut === k)}><i class="pastille ${k}"></i>${t}</button>`).join("")}</div>${bas("diffuseur", "Diffuseur")}${bas("jaune", "Filtre jaune")}${bas("sombre", "Pièce sombre")}`;
    else { const p = this.pat || {}, g = (k, t, on, dit) => `<button data-geste="${k}"${dit ? ` aria-label="${dit}"` : ""}${on === undefined ? "" : ` aria-pressed="${on}"`}${v(or === k)}>${t}</button>`; h = `<div class="choix lui"><div class="ou" role="group" aria-label="Où il regarde">${Object.entries(FLECHES).map(([k, [t, d]]) => `<button data-regard="${k}" aria-label="${t}" aria-pressed="${(this.regardK || "d") === k}"${v(or === "regard" && f.vaut === k)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join("")}</div>${g("cligner", "Cligner")}</div><div class="choix">${g("garder", "Garder ouvert", !!(this.vie && this.vie.fixe))}${g("fluo", "Fluorescéine", this.fluoT !== null)}${p.lentille ? g("pousser", "Pousser la lentille") : this.x && this.x.licence ? g("fermer", "Fermer les yeux", !!p.fermes) : g("lissamine", "Vert de lissamine", !!p.lissa)}</div><div class="choix deux"><div role="group" aria-label="Paupière du haut"><p>Paupière du haut</p><div class="ou">${g("lever", "Lever", this.main === "haut", "Lever la paupière du haut")}${g("retourner", "Retourner", !!p.tarse, "Retourner la paupière du haut")}</div></div><div role="group" aria-label="Paupière du bas"><p>Paupière du bas</p><div class="ou">${g("tirer", "Baisser", this.main === "bas", "Baisser la paupière du bas")}${g("retournerB", "Retourner", !!p.tarseB, "Retourner la paupière du bas")}</div></div></div>`; }
    if (h !== this.casesDit) { this.casesDit = h; const a = document.activeElement, cle = a && z.contains(a) ? JSON.stringify(a.dataset) : null; z.innerHTML = h; if (cle) for (const b of z.querySelectorAll("button")) if (JSON.stringify(b.dataset).slice(0, 18) === cle.slice(0, 18) && b.dataset[Object.keys(b.dataset)[0]] === JSON.parse(cle)[Object.keys(b.dataset)[0]]) { b.focus({ preventScroll: true }); break; } }
    this.$("#piste").hidden = !piste; { const c = REG[this.cas], v = ditDe(this.cas, s[this.cas]), lu = machine || this.tab === "filtres" ? "" : `${this.cas === "angle" ? "Angle" : c.nom}<b>${v}${this.cas === "angle" && Math.round(s.angle) ? s.angle < 0 ? " à g." : " à dr." : ""}</b>`; if (lu !== this.luDit) { this.luDit = lu; this.$("#lu").innerHTML = lu; } } { const cote = this.cas === "angle" || this.cas === "decale"; if (cote !== this.cotesDit) { this.cotesDit = cote; for (const b of this.el.querySelectorAll("[data-pas]")) { const g = +b.dataset.pas < 0; b.setAttribute("aria-label", cote ? g ? "Vers la gauche" : "Vers la droite" : g ? "Moins" : "Plus"); b.querySelector("path").setAttribute("d", cote ? g ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7" : g ? "M5 12h14" : "M5 12h14M12 5v14"); } } } const r = REG[this.cas]; if (piste) { const i = indiceDe(this.cas, s[this.cas]), q = or === this.cas && f.zone ? this.v(f.zone) : null, zone = q ? [r.vals.findIndex(v => v >= q[0] - 1e-6), r.vals.length - 1 - [...r.vals].reverse().findIndex(v => v <= q[1] + 1e-6)] : null, cle = zone ? zone.join() : ""; if (this.molCle === this.cas) { this.mol.suivre(i); if (cle !== this.molZone) { this.molZone = cle; this.mol.zone(zone); } } else { this.molCle = this.cas; this.molZone = cle; this.mol.poser({ n: i, continu: !machine, max: r.vals.length - 1, px: r.px, elan: !r.machine, texte: j => r.txt(r.vals[j]), dire: j => r.cas(r.vals[j]) + (this.cas === "angle" && r.vals[j] ? r.vals[j] < 0 ? ", lampe à gauche" : ", lampe à droite" : ""), zone }); this.$("#molette").setAttribute("aria-label", this.cas === "angle" ? "Angle de la lampe" : r.nom); } }
  }
  // ------------------------------------------------------------ le déroulé d'un exercice
  boutonsBas(a, b, f) { const A = this.$("#agir"), B = this.$("#autre"); A.hidden = !a; B.hidden = !b; if (a) A.textContent = a; if (b) B.textContent = b; this.autre = f || null; }
  suivante() {
    this.n++; this.neuf = performance.now(); apresDessin(() => { this.neuf = performance.now(); }); const e = this.etape = this.etapes[this.n] || null; this.rappel = false; this.debut = null; this.aideDite = ""; this.tenu = 0; this.reponse = null; this.legendes = this.nommeDe = null; this.fauteIci = null; this.coachDit = null; this.feuilleOu = null; this.$("#carte").hidden = true; if (!e) return this.terminer(); if (e.sauter && e.sauter(this)) return this.suivante();
    if (e.faire) e.faire(this); if (e.carte) { if (!this.carte || this.carte.k !== e.carte) this.carte = Carte.neuve(e.carte); this.$("#carte").hidden = false; } if (e.poser) this.poser(this.v(e.poser)); if (e.cas) { if (this.x.machine) this.cas = e.cas; else this.choisir(e.cas, true); } if (e.tab) this.ouvrirOnglet(e.tab); if ("dessus" in e) this.voirDessus(e.dessus); if (e.legendes) this.legendes = e.legendes; { const q = e.question ? this.v(e.question) : null; this.q = q; this.el.dataset.vues = q && q.images ? "oui" : "non"; if (e.fiche) this.$("#question").innerHTML = this.v(e.fiche); this.ecran(q || e.fiche ? "question" : "reglages"); } this.boutonsBas(this.v(e.bouton), e.autre && e.autre[0], e.autre && e.autre[1]); if (e.question) this.questionner(this.q); this.coach(true); this.cases(); this.vif(); this.suivreFocus();
  }
  // au clavier ou au lecteur d'écran : après un bouton qui disparaît, on repart de la question, ou de l'oeil
  suivreFocus() { const a = document.activeElement; if (a && a !== document.body && a.offsetParent && !a.disabled) return; const b = this.el.dataset.bas === "reglages" ? this.$("#cadre") : this.$("#question [data-rep]") || this.$("#agir"); if (b) b.focus({ preventScroll: true }); }
  versTitre() { const b = this.$("#mots .q"); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); } }      // un écran entier change : on repart de son titre
  revoir() { this.ecran("reglages"); this.$("#mots").innerHTML = insec("Regarde encore, avec tous les réglages."); this.boutonsBas(this.$("#agir").textContent); this.cases(); this.vif(); this.suivreFocus(); }
  aller(n) { this.n = n - 1; this.suivante(); }
  voirDessus(oui) { const d = this.$("#dessus"); this.dessusOui = oui; if (oui) d.dataset.cote = this.S.angle < 0 ? "g" : "d"; d.hidden = !oui; this.appareil.suivre(); this.vif(); }      // la lampe et l'œil vus de dessus
  agir() { if (this.fini) return this.fini(this); const e = this.etape; if (!e) return; if (e.feuille) return this.feuille(); if (e.question) { if (this.reponse === null) { if (this.q.plusieurs) this.verifierCoches(); return; } if (this.q.apres) this.q.apres(this, this.bon); return this.suivante(); } if (e.criteres && this.faute()) { this.rappel = true; this.coach(true); this.cases(); return; } if (e.surBouton && e.surBouton(this) === false) return; this.suivante(); }
  surveiller() { const e = this.etape; if (!e || this.fini || this.feuilleOu) return; if (e.carte) Carte.voir(this); if (e.chaque) e.chaque(this); if (e.criteres && !e.question) { const ok = e.criteres.every(c => c.ok(this)); this.tenu = ok ? this.tenu + 1 : 0; if (this.tenu >= 5 && !e.bouton) return this.suivante(); } else if (e.si && e.si(this)) return this.suivante(); this.coach(false); }
  coach(force) {
    const e = this.etape; if (!e || this.feuilleOu) return; const f = this.faute(); this.fauteIci = f; let m = this.v(e.dit) || "", av = "", seule = ""; if (e.criteres && e.criteres.length > 1 && !e.question && !e.muet) { const b = e.criteres.map(c => c.ok(this)); av = b.map(v => `<i class="${v ? "bon" : ""}"></i>`).join(""); } if (f && !e.question && (this.aideOui || this.rappel || !m)) { const a = this.aideDite = this.v(f.aide); this.debut ??= f; if (m && !e.bouton && f === this.debut) { seule = a; m += " " + a; } else m = a; } else if (!f && this.aideOui && !e.bouton && !e.question && this.aideDite) m = this.aideDite; if (this.v(e.chrono)) av = `<b class="chrono">${fr(Math.min(99, this.lampe ? this.lampe.depuis : 0).toFixed(1))} s</b>`; if (e.question) m = `<b class="q">${this.v(this.q.titre)}</b>`;
    const cf = f && f.sur + (f.g ? this.v(f.g) > this.S.g : "") + (f.zone ? this.v(f.zone).join() : "") + (f.sens ? f.sens(this) : ""); if (cf !== this.fauteDit) { this.fauteDit = cf; this.cases(); }
    const cle = m + av; if (!force && cle === this.coachDit) return; this.coachDit = cle; const z = this.$("#mots"); if (!force && m === this.motDit) { this.$("#avance").innerHTML = av; return; } this.motDit = m; z.innerHTML = insec(m); if (seule && z.offsetHeight > parseFloat(getComputedStyle(z).lineHeight) * 3.3) z.innerHTML = insec(seule);      // trois lignes au plus : au-delà, l'aide seule
    this.$("#avance").innerHTML = av; z.classList.remove("serre", "mini"); if (this.el.dataset.bas === "reglages") for (const k of ["serre", "mini"]) if (z.scrollHeight > z.parentNode.clientHeight - 13) z.classList.add(k);
  }
  // plusieurs bonnes réponses : on coche, puis on valide. Une erreur ou un oubli : presque
  verifierCoches() {
    const q = this.q, B = [...this.el.querySelectorAll("[data-coche]")], oublis = [], si = []; if (q.muet) { q.muet(this, B.filter(b => b.getAttribute("aria-pressed") === "true").map(b => +b.dataset.coche)); return this.suivante(); } for (const b of B) { const c = q.choix[+b.dataset.coche], mis = b.getAttribute("aria-pressed") === "true"; b.disabled = true; b.classList.toggle("juste", mis && !!c.bon); b.classList.toggle("fausse", mis && !c.bon); b.classList.toggle("voisine", !mis && !!c.bon); if (!mis && c.bon) oublis.push(c.nom || c.t); if (mis && !c.bon) si.push(c.si || `Pas « ${c.t} ».`); }
    const n = oublis.length + si.length, pts = n ? n > 1 ? 0 : .5 : 1; this.reponse = 0; this.bon = !n; this.total++; this.points += pts; this.verdict(n ? n > 1 ? "faux" : "presque" : "bon", [...si, oublis.length ? `Il manque : ${oublis.join(", ")}.` : "", this.v(q.explique)].filter(Boolean).join(" ")); this.boutonsBas(this.v(q.suite) || "Continuer"); this.neuf = performance.now(); apresDessin(() => { this.neuf = performance.now(); });
  }
  verdict(k, t) { const v = this.$(".verdict"); v.hidden = false; v.innerHTML = `<p><b class="${k}">${{ bon: "Juste.", presque: "Presque.", faux: "Non." }[k]}</b> ${insec(t)}</p>`; v.focus({ preventScroll: true }); v.scrollIntoView({ block: "nearest", behavior: this.calme ? "auto" : "smooth" }); }
  // la feuille : des lignes à remplir, avec l'échelle en images au-dessus. On passe de l'oeil à la feuille autant qu'on veut, puis on valide.
  feuille() {
    const e = this.etape, f = this.v(e.feuille); if (!this.feuilleOu) { this.feuilleOu = "ouverte"; this.feuilleDe = f; f.vals ??= this.mes.feuille ??= {}; this.$("#question").innerHTML = lignesFeuille(f) + `<div class="verdict" tabindex="-1" hidden></div>`; this.$("#mots").innerHTML = `<b class="q">${insec(f.titre)}</b>`; this.$("#avance").innerHTML = ""; this.el.dataset.vues = "oui"; this.ecran("question"); this.boutonsBas("Valider", "Revoir l'œil", p => p.quitterFeuille()); this.suivreFocus(); return; }
    if (this.feuilleOu === "corrigee") { this.mes.feuille = null; this.feuilleOu = null; return this.suivante(); }
    const g = this.feuilleDe, vide = g.rangs.filter(r => g.vals[r.k] === undefined); if (vide.length) { const v = this.$(".verdict"); v.hidden = false; v.innerHTML = `<p>${vide.length > 1 ? `Il reste ${vide.length} lignes à remplir.` : `Il reste une ligne : ${vide[0].t.toLowerCase()}.`}</p>`; v.focus({ preventScroll: true }); v.scrollIntoView({ block: "nearest" }); return; }
    let n = 0; for (const r of g.rangs) { const v = g.vals[r.k], ecart = Math.abs(v - r.juste), bon = r.note ? ecart < 2 : !ecart; n += bon; this.total++; this.points += bon ? 1 : 0; for (const b of this.el.querySelectorAll(`[data-rang="${r.k}"]`)) { const j = +b.dataset.val; b.disabled = true; b.classList.toggle("juste", j === r.juste); b.classList.toggle("admise", j === v && bon && !!ecart); b.classList.toggle("fausse", j === v && !bon); const dit = j === v ? `ta réponse, ${ecart ? bon ? "acceptée" : "fausse" : "juste"}` : j === r.juste ? "la bonne réponse" : ""; if (dit) b.setAttribute("aria-label", `${b.textContent}, ${dit}`); } }
    this.feuilleOu = "corrigee"; this.mes.feuilleBon = n; this.verdict(n === g.rangs.length ? "bon" : n >= g.rangs.length / 2 ? "presque" : "faux", `${n === g.rangs.length ? "" : `${n} ligne${n > 1 ? "s" : ""} sur ${g.rangs.length}. `}${this.v(g.explique) || ""}`); this.boutonsBas("Continuer");
  }
  quitterFeuille() { this.feuilleOu = null; this.el.dataset.vues = "non"; this.ecran("reglages"); this.boutonsBas(this.v(this.etape.bouton)); this.coach(true); this.cases(); this.vif(); this.suivreFocus(); }
  remplir(k, v) { const f = this.feuilleDe; if (!f || this.feuilleOu === "corrigee") return; f.vals[k] = v; for (const b of this.el.querySelectorAll(`[data-rang="${k}"]`)) b.setAttribute("aria-pressed", +b.dataset.val === v); if (f.rempli) f.rempli(k, v, this); }
  questionner(q) { if (q.plusieurs) { this.q = q; this.$("#question").innerHTML = `<p class="regles coche">Plusieurs réponses.</p><div class="reps coches">${q.choix.map((c, i) => ({ ...c, i })).sort(() => q.ordre ? 0 : Math.random() - .5).map(c => `<button data-coche="${c.i}" aria-pressed="false"><i></i><span>${insec(c.t)}</span></button>`).join("")}</div><div class="verdict" tabindex="-1" hidden></div>`; this.boutonsBas("Valider"); return; }
    const l = q.choix.map((c, i) => ({ ...c, i })); if (!q.ordre) for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } this.q = q; this.$("#question").innerHTML = `<div class="reps${q.serre ? " serre" : ""}${q.images ? " images" : ""}${q.images && l.length === 4 ? " quatre" : ""}"${q.images ? ` style="--n:${l.length}"` : ""}>${l.map(c => `<button data-rep="${c.i}">${c.img ? `<img alt="${c.alt || ""}" src="${c.img}" width="200" height="200">` : ""}<span>${insec(c.t)}</span></button>`).join("")}</div><div class="verdict" tabindex="-1" hidden></div>`; }
  repondre(i) {
    const q = this.q; if (!q || this.reponse !== null) return; if (q.muet) { q.muet(this, i); return this.suivante(); } const juste = this.v(q.juste) ?? 0, ok = j => Array.isArray(juste) ? juste.includes(j) : j === juste, bon = this.bon = ok(i); this.reponse = i; this.total++; const pts = q.note ? q.note(i, this) : bon ? 1 : 0; this.points = Math.max(0, this.points + pts);
    for (const b of this.el.querySelectorAll("[data-rep]")) { const j = +b.dataset.rep; b.classList.toggle("juste", Array.isArray(juste) ? j === juste[0] : ok(j)); b.classList.toggle("admise", j === i && bon && Array.isArray(juste) && j !== juste[0]); b.classList.toggle("fausse", j === i && !bon && pts <= 0); b.classList.toggle("voisine", j === i && !bon && pts > 0); b.disabled = true; } const si = this.v(q.choix[i].si), v = this.$(".verdict"); v.hidden = false; v.innerHTML = `<p><b class="${bon ? "bon" : pts > 0 ? "presque" : "faux"}">${bon ? "Juste." : pts > 0 ? "Presque." : "Non."}</b> ${insec([!bon && si, this.v(q.explique)].filter(Boolean).join(" "))}</p>`;
    this.boutonsBas(this.v(q.suite) || "Continuer"); this.neuf = performance.now(); apresDessin(() => { this.neuf = performance.now(); }); v.focus({ preventScroll: true }); v.scrollIntoView({ block: "nearest", behavior: this.calme ? "auto" : "smooth" }); if (q.montrer) { const m = q.montrer; if (m.poser) this.poser(this.v(m.poser)); if (m.faire) m.faire(this); if (m.legendes) this.legendes = m.legendes; this.vif(); }
  }
  terminer() {
    const x = this.x, f = this.v(x.fin) || {}, note = this.total > 1 && x.note; this.etape = null; this.fauteIci = null; this.$("#mots").innerHTML = `<b class="q">${note ? `${fr(this.points)} sur ${this.total}` : this.v(f.titre) || "À retenir"}</b>${f.dit ? `<br>${insec(this.v(f.dit))}` : ""}`; this.$("#avance").innerHTML = ""; const l = f.retenir || [];
    this.$("#question").innerHTML = `${f.html || ""}${f.jury ? `<h2 class="partie">À dire au jury</h2><p class="jury">${insec(`« ${this.v(f.jury)} »`)}</p>${l.length ? `<h2 class="partie">À retenir</h2>` : ""}` : ""}${l.length ? `<ul class="retenir">${l.map(([a, b]) => `<li><b>${insec(a)}</b><span>${insec(b)}</span></li>`).join("")}</ul>` : ""}${f.mot ? `<p class="regles">${insec(this.v(f.mot))}</p>` : ""}`; this.el.dataset.vues = "non"; this.ecran("fin"); this.cases(); const s = x.apres && x.apres(this); this.fini = p => s ? s.va() : p.quitter(); const q = x.second && x.second(this); this.boutonsBas(s ? s.t : "Retour à la liste", q ? q.t : x.refaire !== false ? "Recommencer" : null, q ? q.va : p => p.ouvrir({ ...x, aide: !!x.guide })); if (x.examen) this.versTitre(); else this.suivreFocus();
  }
}

// Les critères d'un réglage : sur quoi agir, entre quoi et quoi, et la phrase qui le dit. Servent à toutes les leçons.
// large : ce qu'on accepte sans l'aide, parce que les cours varient. Avec l'aide, on vise ce que dit la phrase.
const entre = (p, v, a, b, large) => { const [x, y] = large && !p.aideOui ? large : [a, b]; return v >= x - 1e-6 && v <= y + 1e-6; };
// d'avant en arrière : pour savoir si on a dépassé ce qu'on cherche
const PROFONDEURS = ["rien, avance", "cils", "cornée", "chambre", "iris", "cristallin", "vitré", "rien, recule"], depasse = (p, lieu) => PROFONDEURS.indexOf(p.net()) > PROFONDEURS.indexOf(lieu);
// la flèche de la manette à suivre : "h" avancer, "b" reculer
const sensNet = (p, lieu) => (PROFONDEURS.includes(lieu) ? depasse(p, lieu) : p.net() === "rien, recule") ? "b" : "h";
const C = {
  v: (sur, a, b, aide, large) => ({ sur, zone: [a, b], ok: p => entre(p, p.S[sur], a, b, large), aide }),
  // l'angle compte des deux côtés, sauf si un côté est imposé (-1 : lampe à gauche)
  angle: (a, b, aide, cote, large) => ({ sur: "angle", zone: p => (cote || (p.S.angle > 0 ? 1 : -1)) < 0 ? [-b, -a] : [a, b], ok: p => { const v = Math.abs(p.S.angle); return entre(p, v, a, b, large) && (!cote || !v || Math.sign(p.S.angle) === cote); }, aide }),
  decale: (a, b, aide, cote) => ({ sur: "decale", zone: p => (cote || (p.S.decale > 0 ? 1 : -1)) < 0 ? [-b, -a] : [a, b], ok: p => { const v = Math.abs(p.S.decale); return v >= a && v <= b && (!cote || !v || Math.sign(p.S.decale) === cote); }, aide }),
  // le limbe doit vraiment s'allumer : le bon centrage change avec l'angle
  surIris: aide => ({ sur: "place", but: () => [3.2, 0, 1.2], ok: p => { const r = Math.hypot(p.S.x, p.S.y); return r > p.lampe.pup + .3 && r < 5.6; }, aide }),
  limbe: aide => ({ sur: "decale", zone: p => { const g = p.S.angle * Math.PI / 180, d = ((g > 0 ? 5.95 : -5.95) - p.S.x) * Math.cos(g) + (2.6 + p.lampe.reg.z) * Math.sin(g); return [d - .3, d + .3]; }, ok: p => p.lampe.scl > .05 && p.S.decale * p.S.angle > 0 && Math.abs(p.S.decale) > 3, aide }),
  axe: (vaut, aide) => ({ sur: "axe", zone: vaut === 0 ? [0, 0] : [vaut, vaut], ok: p => p.S.axe % 180 === vaut % 180, aide }),
  g: (a, aide, b = a, large) => ({ sur: "g", g: p => p.S.g < a ? a : b, ok: p => entre(p, p.S.g, a, b, large), aide }),
  filtre: (vaut, aide) => ({ sur: "filtre", tab: "filtres", vaut, ok: p => p.S.filtre === vaut, aide }),
  bascule: (k, vaut, aide) => ({ sur: k, tab: "filtres", ok: p => p.S[k] === vaut, aide }),
  geste: (k, ok, aide) => ({ sur: k, tab: "patient", ok, aide }),
  fluo: aide => ({ sur: "fluo", tab: "patient", ok: p => p.fluoT !== null, aide }),
  regard: (vaut, aide) => ({ sur: "regard", tab: "patient", vaut, ok: p => p.regardK === vaut, aide }),
  prof: (a, b, aide) => ({ sur: "prof", sens: p => -p.S.prof > b ? "b" : "h", ok: p => -p.S.prof >= a && -p.S.prof <= b, aide }),
  net: (lieu, aide) => ({ sur: "prof", sens: p => sensNet(p, lieu), ok: p => p.net() === lieu, aide }),
  place: (x, y, r, aide) => ({ sur: "place", but: p => [p.v(x), p.v(y), r], ok: p => Math.hypot(p.S.x - p.v(x), p.S.y - p.v(y)) < r, aide }),
};
const pioche = l => l[Math.floor(Math.random() * l.length)], melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// des yeux tous différents : couleur, peau, dessin de l'iris
const PEAU_IRIS = { claire: ["bleu", "vert", "gris", "noisette", "marron"], medium: ["marron", "noisette", "vert", "bleu"], mate: ["marron", "marron", "noisette"], foncee: ["marron"] };
const quelquun = (o = {}) => { const peau = o.peau || pioche(["claire", "medium", "medium", "mate", "foncee"]); return { peau, iris: pioche(PEAU_IRIS[peau]), graine: 2 + Math.floor(Math.random() * 40), age: 25, ...o }; };
// les lignes d'une feuille à remplir ; planche : les images de l'échelle, posées juste au-dessus des notes
const lignesFeuille = f => { const im = f.planche ? f.planche() : null, vue = r => r.choix.map((t, i) => `<button data-rang="${r.k}" data-val="${i}" aria-pressed="${f.vals[r.k] === i}">${insec(t)}</button>`).join(""); return `<div class="rangs">${im ? `<div class="echelle" aria-hidden="true">${im.map((s, i) => `<span><img src="${s}" alt="" width="58" height="58">${i}</span>`).join("")}</div>` : ""}${f.rangs.map(r => `${r.titre ? `<h2 class="partie">${r.titre}${r.ech !== undefined ? `<button class="voir" data-fait="echelle" data-i="${r.ech}" aria-expanded="false">Échelle</button>` : ""}</h2>` : ""}<div class="rang" role="group" aria-label="${r.t}"${r.autre ? ` aria-describedby="a-${r.k}"` : ""}><p>${insec(r.t)}${r.autre ? `<em id="a-${r.k}">${insec(r.autre)}</em>` : ""}</p><div class="ou" style="--n:${r.n || r.choix.length}">${vue(r)}</div></div>`).join("")}</div>`; };
// les noms des couches d'une coupe, posés au bon endroit sur l'image
const nommer = (y, noms) => p => { const c = Geo.coupe(p.lampe.reg, y, p.pat, p.lampe.pup); return noms.map(([k, t, o]) => ({ x: (o && o.y !== undefined ? Geo.coupe(p.lampe.reg, o.y, p.pat, p.lampe.pup) : c)[k], y, t, f: 1, ...o })); };

// Les tests : on règle une fois avec l'aide sur le premier patient, puis les suivants arrivent au hasard et l'élève conclut seul.
const mm = (v, n = 1) => fr(+v.toFixed(n)) + " mm", proche = (a, b, t) => Math.abs(a - b) <= t + 1e-6, tirage = (sur, reste, n) => { const l = [pioche(sur)]; while (l.length < n) l.push(pioche(reste.filter(v => !l.includes(v)))); return melange(l); };
const compte = (p, bon) => { p.total++; if (bon) p.points++; return bon; };
// ce que l'élève a trouvé, puis la bonne valeur : la question d'après porte sur la bonne
const trouve = (v, vrai, bon, u = " mm") => fr(v) === fr(vrai) ? `${fr(v)}${u} : juste.` : `Tu trouves ${fr(v)}${u}, ${bon ? "tout près : elle fait" : "elle fait"} ${fr(vrai)}${u}.`;
const selonAide = (avec, sans) => p => p.aideOui ? avec : sans;      // avec l'aide, la phrase courte suffit : l'aide dit le geste
const nouveau = (o, dit, bouton = "Je réponds", plus) => ({ faire: p => p.oeil(o), dit, bouton, ...plus });
const NOTES = ["0", "1", "2", "3", "4"], parGrade = (titre, g, images, explique) => ({ titre, ordre: true, images: true, juste: [g, g - 1, g + 1].filter(v => v >= 0 && v < 5), choix: NOTES.map((t, i) => ({ t, img: images[i], alt: "" })), explique: p => `${p.bon && p.reponse !== g ? "Un grade d'écart, c'est accepté. " : ""}Grade ${g}. ${explique || ""}` });

// ---------------------------------------------------------------- Van Herick
const VH_POSE = { x: -5.5, y: 0, prof: -.2, larg: .1, haut: 3, angle: -60, axe: 90, decale: 0 };
const mesuresVH = p => { const y = p.S.y, [a, b, i] = bordsVH(p.pat, p.lampe.reg, y + .5, p.lampe.pup); return [{ f: 2, x: a, x2: b, y: y + .5, t: "cornée", ty: -13, tx: -16 }, ...(i !== null && i - b > .02 ? [{ f: 2, x: b, x2: i, y: y - .5, t: "espace", ty: 24, tx: 20 }] : [])]; };
const VH = [{ t: "Nul : la lumière de l'iris touche la cornée", g: 0 }, { t: "Moins d'un quart de la cornée", g: 1 }, { t: "Un quart de la cornée", g: 2 }, { t: "La moitié de la cornée", g: 3 }, { t: "Aussi large que la cornée, ou plus", g: 4 }];
const VH_R = { 4: 1.15, 3: .5, 2: .25, 1: .05 }, vhQuestion = g => ({ poser: VH_POSE, question: { titre: "L'espace noir entre la cornée et l'iris est…", ordre: true, juste: g - 1, note: i => i === g - 1 ? 1 : Math.abs(i - g + 1) === 1 && (g > 2 || i < 2) ? .5 : 0, choix: VH.slice(1).map(c => ({ t: c.t, si: g < 3 && c.g > 2 ? "C'est l'erreur dangereuse : cet angle est étroit, et tu l'annonces ouvert." : null })), explique: `Grade ${g} : ${["", "angle très étroit, la fermeture est probable.", "angle étroit, il peut se fermer.", "angle ouvert.", "angle grand ouvert."][g]}`, montrer: { legendes: mesuresVH } } });
const vhConduite = { legendes: mesuresVH, question: { titre: "Qu'est-ce que tu fais ?", choix: [{ t: "Tu l'orientes, avant toute goutte qui dilate" }, { t: "Tu notes, rien de plus", si: "Un quart de cornée ou moins, on oriente." }, { t: "Tu dilates pour mieux voir", si: "Dilater un angle étroit peut le fermer d'un coup." }], explique: "Œil calme : tu l'orientes sans urgence. Rouge et douloureux : le jour même." } };

// ---------------------------------------------------------------- Smith
const chambre = (prof, age = 50) => { const f = Math.min(1, Math.max(0, (3.1 - prof) / .75)), zi = -(prof + .5); return { ...fermeture(f, age), zi, zr: Math.min(-3.24, zi - .32), bombe: .14 + .20 * f, pupMin: 1.7, pupMax: 2.6 }; };
const smithJuste = p => { let l = .3, h = 5; const P = p.pat, x = -Math.min(2.2, Math.max(1.5, Math.abs(p.S.x))); for (let i = 0; i < 24; i++) { const m = (l + h) / 2, q = Geo.lignes(P, m, x, p.lampe.pup, -60), t = q.crist[0] === null || q.fin === null ? null : q.crist[0] - q.fin; t !== null && t > 0 ? l = m : h = m; } return (l + h) / 2; };
const smithPret = () => ({ muet: true, criteres: [C.axe(0, "Garde la fente couchée : une poignée sur 0, l'autre en face."), C.angle(60, 60, "Garde la lampe à 60°, côté tempe : le calcul ne vaut qu'à cet angle.", -1), C.place(-1.75, 0, .75, "Décale-toi un peu vers la tempe : les deux lignes doivent se toucher au milieu de la pupille.")] });
const smithMesure = (o, dit, criteres) => [
  { faire: p => { p.oeil(o); p.poser({ haut: 1 }); }, dit, criteres, bouton: criteres ? null : "Elles se touchent", cas: "haut", ...(criteres ? {} : { ...smithPret(), surBouton: p => smithNoter(p), robot: p => p.poser({ haut: plusPresDe("haut", smithJuste(p)) }) }) },
  ...(criteres ? [{ dit: "Allonge la fente avec <b>Hauteur</b>. Arrête-toi quand la ligne posée sur la cornée touche celle du cristallin.", ...smithPret(), cas: "haut", bouton: "Elles se touchent", surBouton: p => smithNoter(p), robot: p => p.poser({ haut: plusPresDe("haut", smithJuste(p)) }) }] : []),
  { question: () => { const g = o.prof >= 2.5 ? 0 : o.prof > 2.05 ? 1 : 2; return { titre: poste.mes.dit, ordre: true, juste: g, choix: (criteres ? ["Habituelle, 2,5 mm ou plus", "Peu profonde, entre 2 et 2,5 mm", "Très peu profonde, 2 mm ou moins"] : ["Habituelle", "Peu profonde", "Très peu profonde"]).map(t => ({ t })), explique: `La vraie profondeur est de ${mm(o.prof)}. ${["À partir de 2,5 mm, tu notes.", "Sous 2,5 mm, tu fais aussi un Van Herick.", "À 2 mm ou moins, tu orientes avant toute goutte qui dilate."][g]}`, montrer: { poser: p => ({ haut: plusPresDe("haut", smithJuste(p)) }) } }; } },
];
const plusPresDe = (k, v) => REG[k].vals[plusPres(REG[k].vals, v)];
function smithNoter(p) { const L = p.S.haut, v = +smithJuste(p).toFixed(1), bon = compte(p, proche(L, v, .25)); p.mes.dit = `${fr(L) === fr(v) ? "" : `Tu t'arrêtes à ${mm(L)}, elles se touchent à ${mm(v)}${bon ? " : c'est tout près" : ""}. `}Profondeur : ${fr(v)} × 1,4 = ${mm(v * 1.4)}. Cette chambre est…`; }

// ---------------------------------------------------------------- la rivière lacrymale
const bas = (p, x = p.S.x) => Relief.bords(x, p.pat.paupieres).b, traitRiviere = p => [{ x: p.S.x, y: bas(p), x2: p.S.x, y2: bas(p) + p.pat.larme, t: mm(p.pat.larme, 2), tx: 12, ty: 5, a: "start" }];
const riviere = (o, dit, criteres) => [
  ...(criteres ? [{ faire: p => p.oeil(o), dit, bouton: "Continuer" }, { dit: "Prépare la mesure.", criteres }] : []),
  { faire: criteres ? null : p => { p.oeil(o); p.poser({ larg: 1 }); }, dit: criteres ? "Ferme la largeur jusqu'à ce que la bande de lumière soit aussi épaisse que la rivière. Glisse l'image pour poser l'une sur l'autre." : dit, cas: "larg", bouton: "Même épaisseur", surBouton: p => { const bon = compte(p, proche(p.S.larg, o.larme, .1)); p.mes.dit = trouve(p.S.larg, o.larme, bon) + " C'est…"; }, robot: p => p.poser({ larg: plusPresDe("larg", o.larme) }) },
  { question: () => { const g = o.larme < .2 ? 0 : o.larme <= .4 ? 1 : 2; return { titre: poste.mes.dit, ordre: true, juste: g, choix: (criteres ? ["Trop peu de larmes, sous 0,2 mm", "Normal, de 0,2 à 0,4 mm", "Trop de larmes, plus de 0,4 mm"] : ["Trop peu de larmes", "Normal", "Trop de larmes"]).map(t => ({ t })), explique: ["Sous 0,2 mm, l'œil manque de larmes : une lentille souple sera mal supportée.", "La norme va de 0,2 à 0,4 mm.", "Au-dessus de 0,4 mm, l'œil larmoie ou les larmes s'évacuent mal."][g], montrer: { poser: { larg: 1.5 }, legendes: traitRiviere } }; } },
];

// ---------------------------------------------------------------- le temps de rupture (BUT)
const ouvreOeil = p => { p.vie.fixe = true; p.vie.cligner(); }, casse = p => { const r = p.lampe.rupture; return r ? [{ x: r.x, y: r.y, rond: .75 }] : []; };
const butMesure = (k, avant, plus) => [
  { dit: avant, bouton: "Faire cligner", surBouton: ouvreOeil, legendes: k ? casse : null, ...plus },
  { chrono: true, dit: "Il garde l'œil ouvert. Appuie dès qu'une tache noire s'ouvre dans le vert.", bouton: "Stop", surBouton: p => { const t = p.lampe.depuis, r = p.lampe.rupture; if (!r) return false; const e = t - r.t, bon = compte(p, e > -.6 && e < (p.pat.rompt < 5 ? 1.5 : 2)); p.mes.but = [...(k ? p.mes.but : []), bon ? t : r.t]; p.mes.rates = (k ? p.mes.rates : 0) + !bon; p.mes.dit = e <= -.6 ? `Trop tôt : ${fr(t.toFixed(1))} s. Le film se rompt à ${fr(r.t.toFixed(1))} s : une des premières taches est dans le cercle.` : bon ? `${fr(t.toFixed(1))} s, c'est bon. Le film s'est rompu à ${fr(r.t.toFixed(1))} s : une des premières taches est dans le cercle.` : `${fr(t.toFixed(1))} s, c'est tard. Le film s'est rompu à ${fr(r.t.toFixed(1))} s : une des premières taches est dans le cercle.`; }, robot: async p => { for (let i = 0; i < 700 && p.lampe.depuis < p.lampe.rupture.t + .5; i++) await new Promise(r => setTimeout(r, 30)); } },
];
const butSuite = (T, premier) => { const moy = p => p.mes.but.reduce((a, b) => a + b, 0) / p.mes.but.length, g = T >= 10 ? 0 : T >= 5 ? 1 : 2; return [
  ...butMesure(0, "Fais-le cligner, puis regarde tout le vert à la fois, sans fixer un point."), ...butMesure(1, p => p.mes.dit + " Recommence."), ...butMesure(2, p => p.mes.dit + " Une dernière."),
  { dit: p => p.mes.dit + (p.mes.rates ? " Pour la moyenne, on prend les vraies valeurs." : ""), legendes: casse, bouton: "Faire la moyenne", surBouton: p => { p.vie.garder(false); p.vie.cligner(); } },
  { question: () => ({ titre: `Moyenne : ${fr(moy(poste).toFixed(1))} s.${premier ? " Un bon film tient 10 s ou plus." : ""} Il veut des lentilles souples.`, ordre: true, juste: g, choix: [{ t: "Film stable, rien ne s'y oppose" }, { t: "Film instable, une souple hydrogel est déconseillée" }, { t: "Film très instable, on l'oriente avant d'adapter" }], explique: ["À partir de 10 secondes, le film tient bien.", "Entre 5 et 10 secondes, on peut essayer l'autre matière des souples, le silicone-hydrogel, ou une rigide.", "Sous 5 secondes, un médecin cherche d'abord pourquoi le film casse si vite."][g] }) },
]; };

// ---------------------------------------------------------------- la rougeur
const ROUGE = [.12, .85, 1.6, 2.5, 3.9], vueBlanc = { g: 16, x: 8.7, y: 0, z: -3.9, larg: 14, haut: 14, angle: -40, inten: .5, diffuseur: true, fond: .12 }, planche = (cle, reg, pats) => poste.vignettes(cle, pats.map(p => [reg, p]), 300), rouges = () => planche("rouge", vueBlanc, ROUGE.map(r => ({ iris: "noisette", graine: 19, peau: "medium", rougeur: r, rougeurL: r })));
const rougeurs = g => ({ question: () => parGrade("Quelle image lui ressemble le plus ?", g, rouges(), ["Blanc, quelques vaisseaux pâles : c'est normal.", "Quelques vaisseaux fins de plus : à noter et à comparer la prochaine fois.", "Vaisseaux plus nombreux et plus gros, jusqu'au bord de la cornée : on cherche pourquoi.", "Réseau serré, blanc rosé : pas de lentilles sur cet œil, et un avis médical.", "Rouge partout : ophtalmologiste, sans attendre."][g]) });

// ---------------------------------------------------------------- les piqûres
const ZONES = {
  cotes: { t: "Sur les côtés, à 3 h et 9 h", c: "Une lentille rigide, qui laisse ces zones mal mouillées", l: n => [{ t: "points", x: -4.5, y: -.3, rx: 1.1, ry: 2.2, n: n >> 1, voile: 0 }, { t: "points", x: 4.5, y: -.3, rx: 1.1, ry: 2.2, n: n >> 1, voile: 0 }] },
  bas: { t: "En bas, en bande", c: "Un clignement incomplet, qui laisse sécher le bas", l: n => [{ t: "points", x: 0, y: -3.5, rx: 5.2, ry: 1.3, n, voile: 0 }] },
  haut: { t: "En haut", c: "La paupière du haut : la retourner pour chercher un corps étranger", l: n => [{ t: "points", x: 0, y: 3.4, rx: 5, ry: 1.4, n, voile: 0 }] },
  partout: { t: "Partout", c: "Un produit d'entretien ou un collyre mal supporté", l: n => [{ t: "points", x: 0, y: 0, rx: 8.4, ry: 7.4, n, voile: 0 }] },
};
const PIQ = [0, 7, 31, 147, 700], bleue = { filtre: "bleu", jaune: true, larg: 14, haut: 14, inten: 1, angle: -40, z: -.4, g: 10 }, piques = () => planche("piques", { ...bleue, g: 16, inten: 1.0 }, PIQ.map(n => ({ iris: "marron", graine: 5, fluo: 1, cornee: n ? [{ t: "points", x: 0, y: 0, rx: 7, ry: 7, n, voile: 0 }] : [] })));
const piqures = (z, g) => [
  { question: { titre: "Où sont les piqûres ?", choix: Object.entries(ZONES).map(([k, v]) => ({ t: v.t, k })), ordre: true, juste: Object.keys(ZONES).indexOf(z), explique: "Note toujours l'endroit : il oriente vers la cause." } },
  { question: () => parGrade("Et leur nombre ? Compare.", g, piques(), ["", "Quelques points, bien séparés.", "On peut encore les compter.", "On ne peut plus les compter.", "Ils se touchent et forment des plages."][g]) },
  { question: { titre: "Tu penses d'abord à…", choix: [z, ...melange(Object.keys(ZONES).filter(k => k !== z)).slice(0, 2)].map(k => ({ t: ZONES[k].c })), explique: g > 2 ? "À ce stade, on arrête les lentilles et on l'envoie à l'ophtalmologiste." : g > 1 ? z === "haut" ? "Si tu trouves un corps étranger, tu l'orientes. Sinon, tu recontrôles." : "On retire la cause, puis on recontrôle." : "Quelques points isolés sont courants : on les note, et on recontrôle." } },
];

// ---------------------------------------------------------------- la paupière retournée
const PAP = [0, .32, .47, .7, 1], retournee = { tarse: 1, paupieres: [.55, 1, 0, 0], regard: [0, -26] }, papilles = () => planche("papilles", { g: 16, x: 0, y: 5.1, z: -1.2, larg: 14, haut: 14, angle: -40, inten: .5, diffuseur: true, fond: .12 }, PAP.map((v, i) => ({ iris: "marron", graine: 9, papilles: v, ...retournee })));
const tarse = g => ({ question: () => parGrade("Quelle image lui ressemble le plus ?", g, papilles(), ["Lisse, sans grains : c'est normal.", "Quelques grains très fins, à noter.", "Des grains sur une partie de la paupière : on revoit l'entretien et le port.", "Des grains rouges sur la moitié : on arrête les lentilles et on oriente.", "Un pavage de grosses papilles : on arrête les lentilles et on oriente."][g]) });

// ---------------------------------------------------------------- la lentille souple
const SOUPLES = {
  serree: { l: { type: "souple", diam: 14.2, mobile: .05, vitesse: 1.2, repos: [0, 0], serre: 1 }, bouge: 0, t: "Serrée, elle bouge à peine", dit: "Elle ne bouge presque pas et se décolle mal.", change: 0 },
  bonne: { l: { type: "souple", diam: 14.2, mobile: .35, vitesse: 3, repos: [.06, -.18] }, bouge: 1, t: "Bien adaptée", dit: "Elle bouge un peu, revient sans à-coup, et dépasse la cornée partout.", change: 1 },
  plate: { l: { type: "souple", diam: 14, mobile: 1.15, vitesse: 5, repos: [.42, -.62], plate: 1 }, bouge: 2, t: "Plate, elle glisse trop", dit: "Elle glisse trop et se pose décentrée, vers le bas.", change: 2 },
};
const souple = k => { const s = SOUPLES[k], i = Object.keys(SOUPLES).indexOf(k); return [
  { question: { titre: "Au clignement, elle a bougé de…", ordre: true, juste: s.bouge, choix: [{ t: "Presque rien" }, { t: "Quelques dixièmes de millimètre" }, { t: "Un millimètre ou plus" }], explique: ["Elle n'a presque pas bougé.", "Elle a bougé d'environ 0,3 mm.", "Elle a bougé de plus d'un millimètre."][s.bouge] + " Une bonne souple bouge de 0,2 à 0,5 mm." } },
  { dit: "Maintenant, pousse-la vers le haut avec la paupière du bas, et regarde-la revenir.", criteres: [C.geste("pousser", p => p.gestesFaits.pousser > 0 && p.vie.t - p.pousseT > 1.6, "Dans <b>Patient</b>, touche « Pousser la lentille » : la paupière du bas la monte. Regarde-la revenir. C'est le push-up.")], tab: "patient" },
  { question: { titre: "Cette lentille est…", ordre: true, juste: i, choix: Object.values(SOUPLES).map(v => ({ t: v.t })), explique: s.dit } },
  { question: { titre: "Qu'est-ce que tu changes ?", ordre: true, juste: s.change, choix: [{ t: "Un rayon plus grand, pour aplatir" }, { t: "Rien" }, { t: "Un rayon plus petit, pour resserrer" }], explique: ["Trop bombée pour cet œil : on aplatit. On peut aussi réduire le diamètre.", "On contrôle encore après quelques heures de port.", "Trop peu bombée pour cet œil : on resserre. On peut aussi agrandir le diamètre."][s.change] } },
]; };

// ---------------------------------------------------------------- la torique
const axe180 = a => ((a % 180) + 180) % 180 || 180, ORDOS = [["−3,00 (−1,25)", 180], ["−2,00 (−1,75)", 20], ["−4,00 (−2,25)", 170], ["−1,50 (−0,75)", 90], ["−2,50 (−1,25)", 160]];
const trait = p => { const r = (p.pat.lentille.rotation || 0) * Math.PI / 180; return [{ x: Math.sin(r) * 5.9, y: -Math.cos(r) * 5.9, t: "le trait", cote: r > 0 ? "g" : "d", l: 44, dy: -30 }]; };
const torique = (rot, [pu, axe], premier) => { const n = Math.abs(rot), droite = rot > 0, juste = axe180(axe - rot), faux = [axe180(axe + rot), axe, axe180(axe - 2 * rot)]; return [
  { dit: premier ? "Tourne la fente avec les poignées, jusqu'au trait du milieu, le plus long." : "Autre patient. Cherche les trois traits au bas de l'iris, puis tourne la fente sur celui du milieu, le plus long.", faire: premier ? null : p => { p.oeil(quelquun({ lentille: { type: "souple", diam: 14.2, repere: true, rotation: rot, mobile: .3, teinte: .5 } })); p.main = "bas"; p.paupieres(); p.poser({ axe: 90 }); }, cas: "axe", bouton: "Elle est dessus", surBouton: p => { const v = p.S.axe - 90, bon = compte(p, v === rot); p.mes.dit = bon ? `La fente a tourné de ${n}°.` : `Pas tout à fait : le trait est à ${n}°.`; if (!bon) p.poser({ axe: 90 + rot }); }, robot: p => p.poser({ axe: 90 + rot }) },
  { question: () => ({ titre: poste.mes.dit + " Dans quel sens ?", ordre: true, juste: droite ? 1 : 0, choix: [{ t: "Comme les aiguilles d'une montre" }, { t: "Dans l'autre sens" }], explique: `Le bas de la lentille est parti vers ta ${droite ? "droite : sens inverse des aiguilles. On retire la rotation à l'axe" : "gauche : sens des aiguilles. On ajoute la rotation à l'axe"}.`, montrer: { legendes: trait } }) },
  { legendes: trait, question: { titre: `Il voit flou. Ordonnance : ${pu} ${axe}°. Quel axe calcules-tu ?`, choix: [juste, ...[...new Set(faux)].filter(a => a !== juste).slice(0, 3)].map((a, i) => ({ t: a + "°", si: !i ? null : a === axe ? `L'axe resterait décalé de ${n}°.` : a === axe180(axe + rot) ? "Tu as compensé du mauvais côté : l'erreur double." : "Le bon côté, mais tu as compté la rotation deux fois." })), serre: true, explique: `Sens ${droite ? "inverse, on retire" : "des aiguilles, on ajoute"} : ${axe} ${droite ? "−" : "+"} ${n} = ${axe - rot}${axe - rot !== juste ? `, soit ${juste}` : ""}°.` } },
]; };

// ---------------------------------------------------------------- la lentille rigide
const RIGIDES = { serree: { r0: 7.65, t: "Serrée", dit: "Un lac vert au centre, puis un anneau sombre : la lentille est trop bombée." }, alignee: { r0: 7.9, t: "Alignée", dit: "Un voile faible et régulier, puis un anneau vert net au bord." }, plate: { r0: 8.1, t: "Plate", dit: "Sombre au centre, vert autour : la lentille s'appuie sur le sommet de la cornée." }, torique: { r0: 7.9, tor: .5, t: "Sphérique sur une cornée torique", dit: "Une bande sombre couchée, du vert en haut et en bas : la cornée est torique." } }, NOMS_R = Object.keys(RIGIDES);
const rigideDe = k => ({ type: "rigide", diam: 9.6, r0: RIGIDES[k].r0, tor: RIGIDES[k].tor || 0, mobile: k === "serree" ? .4 : k === "plate" ? 2 : 1.3, vitesse: k === "serree" ? 1.4 : 2.6, repos: k === "plate" ? [.25, .5] : [0, .15], teinte: .3 }), rayon = d => p => { const c = p.pat.lentille; c.r0 = Math.min(8.3, Math.max(7.4, +(c.r0 + d).toFixed(2))); p.vif(); p.coach(true); };
const rigide = (k, premier) => { const s = RIGIDES[k], j = NOMS_R.indexOf(k), sens = k === "serree" ? 1 : -1; return [
  { question: { titre: "Cette lentille est…", ordre: true, juste: j, choix: NOMS_R.map(n => ({ t: RIGIDES[n].t })), explique: s.dit } },
  ...(k === "serree" || k === "plate" ? [
    { question: { titre: "Tu changes le rayon de sa face arrière. Il te faut…", ordre: true, juste: k === "serree" ? 0 : 1, choix: [{ t: "Un rayon plus grand, pour aplatir" }, { t: "Un rayon plus petit, pour resserrer" }], explique: k === "serree" ? "Trop bombée : on aplatit. Les larmes sous le centre faisaient un verre positif, il y en a moins : tu ajoutes +0,50 pour 0,10 mm." : "Trop plate : on resserre. Il y a plus de larmes sous le centre, et elles font un verre positif : tu ajoutes −0,50 pour 0,10 mm." } },
    { dit: p => `Rayon : <b>${fr(p.pat.lentille.r0.toFixed(2))} mm</b>. Change-le jusqu'à un voile faible et régulier.`, autre: [sens > 0 ? "Resserrer" : "Aplatir", rayon(-.05 * sens)], bouton: sens > 0 ? "Aplatir" : "Resserrer", surBouton: p => { rayon(.05 * sens)(p); return false; }, si: p => { const bon = Math.abs(p.pat.lentille.r0 - 7.9) < .03; p.mes.tient = bon ? (p.mes.tient || 0) + 1 : 0; return p.mes.tient > 9; }, robot: p => { p.pat.lentille.r0 = 7.9; } },
    { dit: "Voilà une lentille alignée : à peine de vert, réparti partout, et un anneau net au bord.", bouton: "Continuer" }] : k === "torique" ? [{ question: { titre: "Qu'est-ce que tu proposes ?", choix: [{ t: "Une face arrière torique" }, { t: "Un rayon plus grand", si: "Elle s'appuierait encore sur l'axe le plus plat." }, { t: "Rien, elle est bien", si: "La bande sombre montre un appui, la lentille va basculer." }], explique: "On prend une face arrière torique à partir de 0,40 mm d'écart entre les deux rayons de la cornée." } }] : []),
]; };

// ---------------------------------------------------------------- les cataractes
const VUES = { coupe: { angle: -30, larg: .15, haut: 7, inten: 100, decale: 0, g: 16, x: -1.3, y: 0, prof: -4.2, axe: 90 }, fond: { angle: 0, larg: 1, haut: 3, inten: 80, decale: 1.75, g: 16, x: 0, y: 0, prof: -4.4, axe: 90 } }, versVue = k => p => { p.mes.vue = k; p.poser(VUES[k]); p.boutonsBas("Je réponds", k === "coupe" ? "Lueur du fond" : "Coupe", versVue(k === "coupe" ? "fond" : "coupe")); };
const CATA = { noyau: { t: "Nucléaire", o: { noyau: .85, jaune: .8 }, dit: "En coupe, le milieu est jaune et dense. Sur la lueur, aucun dessin : elle est juste un peu plus sombre.", gene: "Il voit flou de loin, mais il relit sans ses lunettes" }, cortex: { t: "Corticale", o: { cortex: .85 }, dit: "Des rayons blancs dans les bords de la coupe, sombres sur la lueur, pointe vers le centre.", gene: "Il est ébloui, mais lit encore bien" }, scp: { t: "Sous-capsulaire postérieure", o: { scp: .9 }, dit: "Une plaque tout au bout de la coupe, contre la capsule arrière. Sur la lueur, une tache sombre au centre.", gene: "Il est vite gêné au soleil et pour lire" } };
const cataracte = (k, dit) => [
  { faire: p => { p.oeil(quelquun({ age: 66 + Math.floor(Math.random() * 12), pupMin: 3.1, pupMax: 3.4, iris: pioche(["marron", "bleu", "noisette", "vert"]), ...CATA[k].o })); }, dit, bouton: "Je réponds", autre: ["Lueur du fond", versVue("fond")], poser: VUES.coupe },
  { question: { titre: "Cette opacité est…", ordre: true, juste: Object.keys(CATA).indexOf(k), choix: Object.values(CATA).map(c => ({ t: c.t })), explique: `${CATA[k].dit} ${CATA[k].gene}.` } },
];

// ---------------------------------------------------------------- mesurer avec la fente
// à travers la cornée, la pupille paraît 1,12 fois plus grande
const pupilleVue = p => { let a = 0, b = 5; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, r = Geo.regard(m, 0, p.pat, p.lampe.pup); Math.hypot(r.Q[0], r.Q[1]) < p.lampe.pup ? a = m : b = m; } return a + b; };
const dhiv = p => [{ x: -5.8, x2: 5.8, y: 0, t: "11,6 mm" }], pupilleM = p => [{ x: -p.mes.pup / 2, x2: p.mes.pup / 2, y: 0, t: mm(p.mes.pup) }], tacheM = p => { const c = p.pat.cornee[0]; return [{ x: c.x + c.r + .35, y: c.y - c.r, x2: c.x + c.r + .35, y2: c.y + c.r, t: mm(c.r * 2), a: "start", tx: 9, ty: 4 }]; };

// ---------------------------------------------------------------- à quelle profondeur ?
const PROF = [{ t: "En surface", p: [0, .015, .10, .22] }, { t: "Au milieu du stroma", p: [.32, .42, .58, .70] }, { t: "Tout au fond, contre l'endothélium", p: [.76, .86, 1, 1.2] }], profonde = (i, premier) => { const s = pioche([-1, 1]), x = s * (1 + Math.random() * 1.4), y = pioche([-1, 1]) * (.6 + Math.random()), va = premier ? "Trouve la tache blanche et amène la coupe dessus." : "Autre patient. Amène la coupe sur la tache."; return [
  { faire: p => { p.oeil(quelquun({ cornee: [{ t: "infiltrat", x, y, r: .55, f: .9 }], calP: PROF[i].p, tache: [x, y] })); p.poser({ x: 0, y: 0 }); }, dit: p => p.faute() ? va : "Glisse encore, jusqu'à ce que la tache s'allume dans la tranche. Touche-t-elle une des deux lignes ?", criteres: [C.place(x, y, .6, va)], bouton: "Je réponds" },
  { poser: { x, y }, question: { titre: "Dans l'épaisseur de la cornée, elle est…", ordre: true, juste: i, choix: PROF.map(c => ({ t: c.t })), explique: ["Elle touche la première ligne, celle des larmes et de l'épithélium.", "Elle est au milieu du gris, loin des deux lignes.", "Elle touche la dernière ligne, la plus loin de la lampe."][i] } },
]; };

const TESTS = [
  {
    id: "van-herick", titre: "Van Herick", court: "L'angle entre la cornée et l'iris", groupe: "Mesurer", note: true, patient: () => quelquun({ vh: VH_R[4], age: 32, pupMax: 2.6, iris: "marron" }), depart: { g: 10, larg: 1, haut: 8, angle: -30, inten: 70, prof: -.2 }, etapes: () => [
      { dit: "Règle un Van Herick.", criteres: [C.v("larg", .02, .1, "Fais une fente très fine : 0,1 mm ou moins."), C.v("haut", 2, 4, "Raccourcis la fente à 3 mm. Trop longue, elle ferme la pupille."), C.v("inten", 50, 80, "Mets une lumière moyenne : trop forte, elle ferme la pupille.", [30, 100]), C.angle(55, 65, "Écarte la lampe à 60°, du côté de la tempe.", -1), C.g(16, "Grossis à 16 ou 25 fois.", 25, [10, 25]), C.place(-5.5, 0, .32, "Va au bord de la cornée, côté tempe, juste en dedans du blanc."), C.net("cornée", "Fais le net sur la cornée.")] },
      { dit: "De gauche à droite : la tranche de cornée, un espace noir, puis la lumière sur l'iris. Compare le noir à la cornée, au milieu de la hauteur.", bouton: "J'ai comparé", poser: VH_POSE }, vhQuestion(4),
      ...tirage([1, 2], [1, 2, 3, 4], 3).flatMap((g, i) => [nouveau({ ...quelquun({ vh: VH_R[g], age: g > 2 ? 35 : 62, pupMax: 2.6 }) }, `Patient ${i + 2} sur 4. Compare le noir à la cornée.`, "J'ai comparé", { poser: VH_POSE, criteres: [C.angle(55, 65, "Remets la lampe à 60°, côté tempe.", -1), C.place(-5.5, 0, .2, "Reste contre le bord de la cornée."), C.v("larg", .1, .1, "Garde une fente de 0,1 mm.")] }), vhQuestion(g), ...(g < 3 && i < 3 ? [vhConduite] : [])]),
    ], fin: { retenir: [["Angle", "60°, côté tempe"], ["Fente", "la plus fine, contre le limbe"], ["Intensité", "moyenne, pour garder la pupille ouverte"], ["Un quart ou moins", "tu orientes, avant toute dilatation"], ["Quand", "avant toute goutte"]], mot: "Le test rate environ un angle étroit sur six. Il ne remplace pas l'examen de l'angle chez l'ophtalmologiste." },
  },
  {
    id: "smith", titre: "Méthode de Smith", court: "La profondeur de la chambre", groupe: "Mesurer", note: true, hautFin: true, patient: { iris: "noisette", graine: 6, peau: "medium", prof: 3.0, ...{} }, depart: { g: 10, larg: 1, haut: 1, angle: -45, inten: 80, prof: 0 }, etapes: () => [
      ...smithMesure({ ...quelquun({ iris: "noisette", age: 34 }), ...chambre(3.0, 34), prof: 3.0 }, "Prépare la mesure.", [C.axe(0, "Couche la fente : tire une poignée autour de l'œil, jusqu'à 0."), C.angle(60, 60, "Écarte la lampe à 60°, côté tempe.", -1), C.place(-1.7, 0, .5, "Décale-toi un peu vers la tempe. Une ligne se pose sur la cornée, l'autre derrière, dans la pupille."), C.net("cornée", "Fais le net sur la cornée.")]),
      ...tirage([1.85, 2.35], [1.85, 2.35, 2.9, 3.15], 2).flatMap((pr, i) => smithMesure({ ...quelquun({ age: pr > 2.5 ? 40 : 64 }), ...chambre(pr, pr > 2.5 ? 40 : 64), prof: pr }, `Patient ${i + 2} sur 3. Allonge la fente jusqu'à ce que les deux lignes se touchent.`)),
    ], fin: { retenir: [["Fente", "couchée, lampe à 60°"], ["Geste", "l'allonger jusqu'au contact"], ["Calcul", "longueur × 1,4"], ["Sous 2,5 mm", "chambre peu profonde"], ["2 mm ou moins", "tu orientes"]], mot: "On mesure trois fois et on garde la moyenne. La méthode est juste à 0,3 mm près." },
  },
  {
    id: "mesurer", titre: "Mesurer à la fente", court: "L'iris, la pupille, une tache", groupe: "Mesurer", note: true, hautFin: true, patient: { iris: "marron", graine: 4, age: 27, peau: "medium", cornee: [{ t: "cicatrice", x: 2.6, y: -1.5, r: .8 }] }, depart: { g: 10, larg: 2, haut: 6, angle: -30, inten: 40, prof: -.2 }, etapes: [
      { dit: "D'abord le diamètre de l'iris, pour choisir une lentille.", criteres: [C.axe(0, "Couche la fente à l'horizontale."), C.angle(0, 5, "Mets la lampe en face."), C.place(0, 0, .35, "Centre-toi sur la pupille.")] },
      { dit: "Règle la <b>Hauteur</b> pour que la fente aille d'un bord à l'autre de l'iris.", cas: "haut", bouton: "D'un bord à l'autre", surBouton: p => { const v = p.S.haut; compte(p, proche(v, 11.6, .4)); p.mes.dit = `Tu trouves ${mm(v, 2)}, il fait 11,6 mm. Une souple dépasse d'1 mm tout autour : quel diamètre ?`; }, robot: p => p.poser({ haut: 11.5 }) },
      { question: () => ({ titre: poste.mes.dit, choix: [{ t: "13,6 mm" }, { t: "11,6 mm", si: "Une souple doit dépasser sur le blanc." }, { t: "16 mm", si: "Trop grand : le bord irait loin sur le blanc." }], explique: "Le diamètre de l'iris plus 2 mm. La lentille dépasse d'un millimètre de chaque côté.", montrer: { legendes: dhiv } }) },
      { dit: "Maintenant la pupille. La lumière la referme : travaille avec peu de lumière.", criteres: [C.v("inten", 5, 20, "Baisse l'intensité à 20 % ou moins."), C.v("haut", 2, 6.5, "Raccourcis la fente jusqu'aux bords de la pupille.")] },
      { dit: "Ajuste la hauteur sur les deux bords de la pupille.", cas: "haut", bouton: "D'un bord à l'autre", surBouton: p => { const v = p.S.haut, d = pupilleVue(p), bon = compte(p, proche(v, d, .5)); p.mes.pup = d; p.mes.dit = bon ? `Tu trouves ${mm(v)}, elle fait ${mm(d)} : c'est bon.` : `Tu trouves ${mm(v)}, elle fait ${mm(d)}. Il fallait toucher ses deux bords.`; }, robot: p => p.poser({ haut: plusPresDe("haut", pupilleVue(p)) }) },
      { dit: p => p.mes.dit, legendes: pupilleM, bouton: "Continuer" },
      { dit: "Dernière mesure : une tache blanche sur la cornée.", criteres: [C.v("inten", 40, 100, "Remets de la lumière."), C.v("larg", 8, 14, "Ouvre la fente en grand pour trouver la tache."), C.v("haut", 8, 14, "Ouvre aussi la hauteur."), C.place(2.6, -1.5, .4, "Une tache blanche, en bas à droite de la pupille. Amène-la au milieu.")] },
      { dit: "Maintenant referme la fente sur elle.", criteres: [C.angle(25, 50, "Écarte la lampe à 40° : la tache va se détacher sur le noir."), C.axe(90, "Redresse la fente à la verticale."), C.v("larg", 1, 3, "Referme la fente à 2 mm."), C.g(16, "Grossis à 16 ou 25 fois.", 25)] },
      { dit: "Règle la hauteur de la fente sur la hauteur de la tache.", cas: "haut", bouton: "Même hauteur", surBouton: p => { const v = p.S.haut, bon = compte(p, proche(v, 1.6, .3)); p.mes.dit = `Tu trouves ${mm(v)}${bon ? "" : ", elle fait 1,6 mm"}. Tu notes…`; }, robot: p => p.poser({ haut: 1.6 }) },
      { question: () => ({ titre: poste.mes.dit, choix: [{ t: "Sa taille, sa place en heures, et la date" }, { t: "Juste « petite tache »", si: "La prochaine fois, impossible de dire si elle a grandi." }, { t: "Rien, elle est ancienne", si: "Même ancienne, on la note pour comparer." }], explique: "Ici : 1,6 mm, à 4 heures, à 3 mm du centre.", montrer: { legendes: tacheM } }) },
    ], fin: { retenir: [["Iris", "11,5 à 12 mm en moyenne"], ["Lentille souple", "diamètre de l'iris + 2 mm"], ["Une tache", "taille, place en heures, date"]] },
  },
  {
    id: "riviere", titre: "Rivière lacrymale", court: "La quantité de larmes", groupe: "Les larmes", note: true, patient: {}, depart: { g: 16, larg: 1.5, haut: 9, angle: -30, inten: 50, prof: -.2, y: -3 }, etapes: () => [
      ...riviere({ ...quelquun({ larme: .3 }) }, "La rivière, c'est le filet de larmes posé au bord de la paupière du bas. Tu vas mesurer son épaisseur.", [C.axe(0, "Couche la fente à l'horizontale."), C.place(0, p => bas(p) + .15, .5, "Descends au bord de la paupière du bas, au milieu."), C.g(40, "Grossis à 40 fois."), C.net("cornée", "Fais le net sur le filet brillant."), C.angle(10, 40, "Garde la lampe assez en face, 40° au plus.")]),
      ...tirage([.1, .6], [.1, .25, .35, .6], 2).flatMap((l, i) => riviere(quelquun({ larme: l }), `Patient ${i + 2} sur 3. Ajuste la largeur à l'épaisseur de la rivière.`)),
    ], fin: { retenir: [["Quand", "avant toute goutte, sans éblouir"], ["Normal", "0,2 à 0,4 mm"], ["Moins", "manque de larmes"], ["Plus", "larmoiement ou mauvaise évacuation"]] },
  },
  {
    id: "but", titre: "Temps de rupture", court: "Le BUT, avec un chronomètre", groupe: "Les larmes", note: true, patient: { iris: "marron", graine: 8, age: 41, peau: "medium", rompt: 6.4 }, depart: { g: 10, larg: 2, haut: 9, angle: -40, inten: 60, prof: -.2 }, etapes: () => { const T = pioche([3, 12]); return [
      { dit: "Prépare la mesure.", criteres: [C.fluo("Pose la fluorescéine, dans <b>Patient</b>."), C.filtre("bleu", "Passe au filtre bleu."), C.bascule("jaune", true, "Ajoute le filtre jaune."), C.v("larg", 8, 14, "Ouvre la fente en grand."), C.v("haut", 10, 14, "Ouvre la hauteur."), C.v("inten", 90, 100, "Mets toute la lumière."), C.place(0, 0, 1, "Centre-toi sur la cornée.")] },
      ...butSuite(6.4, true), { faire: p => { p.oeil(quelquun({ rompt: T })); p.geste("fluo"); }, dit: "Deuxième et dernier patient, déjà prêt.", bouton: "Commencer" }, ...butSuite(T) ]; },
    fin: { retenir: [["Geste", "cligner, garder ouvert, compter"], ["Combien", "trois mesures, puis la moyenne"], ["10 s et plus", "film stable"], ["Moins de 10 s", "souple hydrogel déconseillée"], ["Moins de 5 s", "orienter avant d'adapter"]] },
  },
  {
    id: "rougeur", titre: "Coter la rougeur", court: "De 0 à 4, avec des images", groupe: "Coter", note: true, patient: {}, depart: { g: 10, larg: 3, haut: 9, angle: -40, inten: 60, prof: -.2 }, etapes: () => { const l = [1, ...tirage([3, 4], [0, 2, 3, 4], 3)]; return l.flatMap((g, i) => [
      i ? nouveau(quelquun({ rougeur: ROUGE[g] * (.93 + .14 * Math.random()), rougeurL: ROUGE[g] }), `Patient ${i + 1} sur 4. Regarde le blanc de l'œil.`, "Je compare") : { faire: p => p.oeil(quelquun({ rougeur: ROUGE[g], rougeurL: ROUGE[g], iris: "bleu", peau: "claire" })), dit: "Prépare la vue.", criteres: [C.bascule("diffuseur", true, "Mets le diffuseur : on juge la couleur en lumière douce."), C.v("inten", 30, 70, "Lumière moyenne."), C.place(8.6, 0, 1, "Va sur le blanc, du côté du nez."), C.g(10, "Reste à 10 ou 16 fois.", 16), C.net("blanc de l'œil", "Fais le net sur le blanc.")] }, rougeurs(g)]); },
    fin: { retenir: [["Lumière", "diffuse, toujours la même"], ["Grossissement", "10 à 16 fois"], ["Où", "les quatre côtés du blanc"], ["À partir de 2", "on cherche la cause"], ["Deux yeux", "toujours comparer"]], mot: "Un grade d'écart est accepté : les pros font pareil. Écris toujours le nom de l'échelle que tu utilises." },
  },
  {
    id: "piqures", titre: "Coter les piqûres", court: "Leur place et leur nombre", groupe: "Coter", note: true, patient: {}, depart: { g: 10, larg: 14, haut: 14, angle: -40, inten: 100, filtre: "bleu", jaune: true, prof: -.2 }, etapes: () => { const z = melange(Object.keys(ZONES)).slice(0, 3), g = tirage([3, 4], [1, 2, 3, 4], 3); { const i = z.indexOf("partout"), j = g.indexOf(1); if (i >= 0 && i === j) [g[j], g[(j + 1) % 3]] = [g[(j + 1) % 3], g[j]]; } return z.flatMap((k, i) => [
      { faire: p => { p.oeil(quelquun({ cornee: ZONES[k].l(PIQ[g[i]]), rougeur: .5 + .5 * g[i], rougeurL: .4 + .4 * g[i], paupieres: k === "haut" ? [1, 1, .7, 0] : [1, 1, 0, 0] })); p.geste("fluo"); }, dit: i ? `Patient ${i + 1} sur 3, déjà coloré. Fais le tour de la cornée.` : "La fluorescéine est posée. Fais le tour de la cornée : chaque point vert est une cellule abîmée.", bouton: "J'ai regardé" }, ...piqures(k, g[i])]); },
    fin: { retenir: [["D'abord", "l'endroit, puis le nombre"], ["3 h et 9 h", "lentille rigide"], ["En bas", "clignement incomplet"], ["En haut", "retourner la paupière"], ["Partout", "produit mal supporté"]], mot: "Écris toujours le nom de l'échelle : celle d'Oxford va jusqu'à 5, celle d'Efron s'arrête à 4." },
  },
  {
    id: "paupiere", titre: "Paupière retournée", court: "Chercher des papilles", groupe: "Coter", note: true, patient: {}, depart: { g: 10, larg: 14, haut: 14, angle: -40, inten: 50, diffuseur: true, prof: -.2 }, etapes: () => { const l = [0, ...tirage([3, 4], [1, 2, 3, 4], 2)]; return l.flatMap((g, i) => [
      ...(i ? [] : [{ faire: p => p.oeil(quelquun({ papilles: PAP[g] })), dit: "Il porte des lentilles souples et ça le gratte. Tu vas regarder sous sa paupière du haut.", bouton: "Continuer" }]),
      { faire: i ? p => { p.oeil(quelquun({ papilles: PAP[g] })); p.poser({ g: 10, x: 0, y: 0 }); } : null, dit: i ? selonAide(`Patient ${i + 1} sur 3.`, `Patient ${i + 1} sur 3. Retourne sa paupière du haut.`) : "Retourne sa paupière du haut.", criteres: [C.geste("retourner", p => !!p.pat.tarse, "Dans <b>Patient</b>, sous « Paupière du haut », touche « Retourner »."), C.g(16, "Grossis à 16 fois.", 25), C.net("paupière", "Fais le net sur la paupière.")] },
      { dit: "Regarde la surface rose : lisse, ou en grains ?", bouton: "Je compare" }, tarse(g)]); },
    fin: { retenir: [["Geste", "il regarde en bas, tu retournes"], ["Normal", "rose, lisse, sans grains"], ["Papilles", "des grains, chacun avec son vaisseau"], ["À partir de 3", "arrêt des lentilles, et ophtalmologiste"]], mot: "On regarde d'abord en blanc, puis en bleu avec la fluorescéine : elle remplit les creux et dessine chaque papille." },
  },
  {
    id: "souple", titre: "Serrée ou plate ?", court: "Clignement, push-up, et quel rayon changer", groupe: "Les lentilles", note: true, patient: {}, depart: { g: 10, larg: 14, haut: 14, angle: -40, inten: 55, diffuseur: true, prof: -.2 }, etapes: () => ["bonne", ...melange(["serree", "plate"])].flatMap((k, i) => [
      { faire: p => p.oeil(quelquun({ lentille: { teinte: .6, ...SOUPLES[k].l } })), dit: i ? selonAide(`Patient ${i + 1} sur 3.`, `Patient ${i + 1} sur 3. Regarde le bord, fais-le cligner deux fois.`) : "Elle est posée depuis vingt minutes. Regarde son bord, sur le blanc de l'œil.", criteres: [...(i ? [] : [C.g(16, "Grossis à 16 fois."), C.place(-5.7, -3.4, .9, "Va en bas à gauche, là où le bord de la lentille passe sur le blanc.")]), C.geste("cligner", p => (p.gestesFaits.cligner || 0) > 1 && p.lampe.depuis > .9, "Fais-le cligner deux fois, dans <b>Patient</b>, et regarde le bord monter puis redescendre.")] },
      ...souple(k)]),
    fin: { retenir: [["Débord", "1 à 1,5 mm sur le blanc"], ["Au clignement", "0,2 à 0,5 mm"], ["Push-up", "part facilement, revient seule"], ["Serrée", "on aplatit"], ["Plate", "on resserre"]], mot: "Si le clignement et le push-up se contredisent, crois le push-up." },
  },
  {
    id: "torique", titre: "Axe de stabilisation", court: "Souples toriques : la rotation, puis l'axe", groupe: "Les lentilles", note: true, patient: {}, depart: { g: 10, larg: 3, haut: 9, angle: -30, inten: 50, prof: -.2, salle: .28 }, etapes: () => { const r = melange([10, -10, 15, -15]), o = melange(ORDOS), b = r.find(v => v * r[0] < 0), l = [r[0], b, r.find(v => v !== r[0] && v !== b)]; return l.flatMap((rot, i) => i ? torique(rot, o[i]) : [
      { faire: p => p.oeil(quelquun({ iris: "bleu", peau: "claire", lentille: { type: "souple", diam: 14.2, repere: true, rotation: rot, mobile: .3, teinte: .5 } })), dit: "Trouve les traits.", criteres: [C.geste("tirer", p => p.main === "bas", "Dans <b>Patient</b>, baisse la paupière du bas : ils sont gravés dessous."), C.bascule("diffuseur", true, "Mets le diffuseur pour les chercher."), C.g(16, "Grossis à 16 fois."), C.place(0, -4.6, 1.1, "Descends au bas de l'iris.")] },
      { dit: "Les voilà. Celui du milieu montre le bas de la lentille : il devrait être à 6 heures.", legendes: trait, bouton: "Je le vois" },
      { dit: "Prépare la mesure.", criteres: [C.bascule("diffuseur", false, "Enlève le diffuseur."), C.g(10, "Reviens à 10 fois pour voir toute la lentille."), C.v("larg", .1, .3, "Fais une fente fine."), C.v("haut", 12.5, 14, "Allonge-la au maximum."), C.angle(0, 10, "Mets la lampe en face."), C.v("inten", 80, 100, "Monte la lumière."), C.place(0, 0, .4, "Centre-toi sur la pupille.")] },
      ...torique(rot, o[0], true)]); },
    fin: { retenir: [["Sens des aiguilles", "on ajoute la rotation à l'axe"], ["Sens inverse", "on la retire"], ["Pour commander", "l'axe le plus proche, souvent de 10 en 10"], ["S'il voit bien", "sous 20°, on garde la lentille"], ["Plus de 20°", "on change de lentille"], ["Le trait", "restera de travers, c'est normal"]], mot: "La règle est la même pour l'œil droit et l'œil gauche : on lit toujours l'horloge en face de soi." },
  },
  {
    id: "rigide", titre: "Changer le rayon", court: "Aplatir ou resserrer jusqu'à l'alignement", groupe: "Les lentilles", note: true, patient: {}, depart: { g: 10, larg: 3, haut: 9, angle: -40, inten: 70, prof: -.2 }, etapes: () => ["plate", ...melange(["serree", "alignee", "torique"])].flatMap((k, i) => [
      i ? { faire: p => { p.oeil(quelquun({ lentille: rigideDe(k) })); p.geste("fluo"); }, dit: `Patient ${i + 1} sur 4. Regarde d'abord le centre, puis autour, puis le bord.`, bouton: "J'ai regardé" } : { faire: p => p.oeil(quelquun({ iris: "marron", lentille: rigideDe(k) })), dit: "Prépare la vue.", criteres: [C.fluo("Pose la fluorescéine, dans <b>Patient</b>. Avec une rigide, on la garde sur l'œil."), C.filtre("bleu", "Passe au filtre bleu."), C.bascule("jaune", true, "Ajoute le filtre jaune."), C.v("larg", 10, 14, "Ouvre la fente en grand."), C.v("haut", 10, 14, "Ouvre la hauteur."), C.v("inten", 90, 100, "Mets toute la lumière.")] },
      ...(i ? [] : [{ dit: "Vert : des larmes sous la lentille. Noir : elle touche presque la cornée. Centre vert, elle est serrée. Centre noir, elle est plate.", bouton: "J'ai regardé" }]), ...rigide(k)]),
    fin: { retenir: [["Serrée", "lac vert au centre"], ["Alignée", "voile faible et régulier"], ["Plate", "sombre au centre, vert autour"], ["0,10 mm de rayon", "0,50 D de puissance"], ["Aplatir", "on ajoute du plus"]] },
  },
  {
    id: "profondeur", titre: "À quelle profondeur ?", court: "Placer une tache dans la cornée", groupe: "Situer", note: true, patient: {}, depart: { g: 16, larg: 1, haut: 8, angle: -40, inten: 70, prof: 0 }, etapes: () => { const l = melange([0, 1, 2]); return [
      { faire: p => p.oeil(quelquun({ iris: "marron" })), dit: "Prépare une coupe optique.", criteres: [C.v("larg", .02, .1, "Ferme la fente à 0,1 mm ou moins."), C.v("inten", 95, 100, "Mets toute la lumière."), C.angle(50, 65, "Écarte la lampe vers 60°."), C.g(25, "Grossis à 25 ou 40 fois.", 40), C.net("cornée", "Fais le net sur la cornée.")] },
      ...[...l, pioche([0, 1, 2])].flatMap((i, k) => profonde(i, !k))]; },
    fin: { retenir: [["En surface", "touche la première ligne"], ["Stroma", "dans le gris"], ["Au fond", "touche la dernière ligne"], ["Pourquoi", "passé la surface, une cicatrice reste"], ["Attention", "s'il a mal, tu l'envoies le jour même, même en surface"]] },
  },
  {
    id: "cataracte", titre: "Quelle cataracte ?", court: "Noyau, cortex ou capsule", groupe: "Situer", note: true, patient: {}, depart: { ...VUES.coupe }, etapes: () => { const l = melange(["noyau", "cortex", "scp"]); return [...l, pioche(l.slice(0, 2))].flatMap((k, i) => cataracte(k, i ? `Patient ${i + 1} sur 4. Coupe, puis lueur du fond.` : "Sa pupille est dilatée. Voici la coupe du cristallin. Compare-la avec la lueur du fond.")); },
    fin: { retenir: [["Nucléaire", "jaune au milieu, flou de loin, relit sans lunettes"], ["Corticale", "rayons blancs depuis le bord"], ["Sous-capsulaire", "tache au centre, gêne au soleil et pour lire"], ["Ensuite", "tu notes et tu orientes, sans urgence"]] },
  },
];

// Vingt patients. Rien n'est annoncé : l'élève cherche avec tous les réglages, décrit ce qu'il voit, dit quel éclairage le montre, puis ce qu'il fait.
// Les yeux se décrivent comme un oeil droit (nez à droite de l'image) ; le gauche est retourné par le poste.
const FAIRE = ["Noter, rien de plus", "Arrêter les lentilles et recontrôler", "Écrire à l'ophtalmologiste", "L'ophtalmologiste, aujourd'hui"];
const heure = (h, r) => [r * Math.cos((90 - 30 * h) * Math.PI / 180), r * Math.sin((90 - 30 * h) * Math.PI / 180)];
const E = { diffus: "Éclairage diffus", large: "Parallélépipède", coupe: "Coupe optique", iris: "Rétro-éclairage sur l'iris", fond: "Rétro-éclairage sur le fond", spec: "Réflexion spéculaire", cone: "Faisceau conique", bleu: "Bleu et fluorescéine", rasant: "Éclairage tangentiel", angle: "Coupe fine à 60°, contre le bord", scleral: "Diffusion sclérale" };
const ARRIVEE = { g: 6, larg: 14, haut: 14, angle: -30, inten: 50, diffuseur: true, prof: -.8 };
// les façons de regarder, en repère d'oeil droit : x, y, profondeur du net
const V_ = { diffus: (g, x, y, o) => ({ g, x, y, prof: -.3, larg: 14, haut: 14, angle: -30, inten: 50, diffuseur: true, ...o }), fente: (g, x, y, prof, larg, angle, o) => ({ g, x, y, prof, larg, haut: 9, angle, inten: 80, ...o }), bleu: (g, x, y, o) => ({ g, x, y, prof: -.2, larg: 10, haut: 13, angle: -30, inten: 100, filtre: "bleu", jaune: true, sombre: true, ...o }) };
const [nvx, nvy] = heure(10, 4), [cex, cey] = heure(7, 3);

const CAS = [
  { id: "arc", titre: "Un cercle autour de la couleur", niveau: 1, dit: "En me maquillant, j'ai vu un cercle blanc autour de la couleur de mes yeux. Ma sœur dit que c'est la cataracte.", fiche: [["Âge", "71 ans"], ["Porte", "Des lunettes, jamais de lentilles"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "marron", graine: 5, peau: "claire", age: 71, arc: 1 }, oeil: "D", vue: V_.diffus(10, 0, 0), rond: [0, 0, 5.3],
    voit: "Un anneau blanc dans la cornée, séparé du bord par un fin liseré transparent", autres: [["Un trouble blanc dans la pupille", "Dans la pupille, rien de blanc. L'anneau est dans la cornée."], ["Des taches blanches isolées près du bord", "Une tache d'inflammation est isolée, avec du rouge en face. Ici, l'anneau fait le tour et l'œil est blanc."], ["Un anneau doré collé au bord de la cornée", "Un dépôt de cuivre est doré et touche le bord. Celui-ci est blanc, et un liseré transparent, qui paraît sombre, le sépare du bord."]], plus: "Il fait le tour des deux yeux, plus large en haut et en bas.",
    avec: ["diffus", "coupe"], sans: [["bleu", "Il ne prend pas le colorant : le bleu n'apprend rien de plus."], ["spec"]], comment: "En diffus, il saute aux yeux. La coupe montre qu'il est dans l'épaisseur de la cornée.",
    fait: 0, pourquoi: "Après 60 ans, plus de sept personnes sur dix l'ont, et il ne gêne pas la vue : tu la rassures. Chez un patient jeune, ou sur un seul œil, tu écris.", nom: "Arc sénile" },

  { id: "caroncule", titre: "Une boule rose dans le coin", niveau: 1, dit: "J'ai une petite boule rose dans le coin de l'œil. Je l'ai vue hier en enlevant mes lentilles. Elle n'était pas là avant, j'en suis sûre.", fiche: [["Âge", "19 ans"], ["Porte", "Des lentilles souples journalières, depuis une semaine"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "vert", graine: 9, peau: "claire", age: 19 }, oeil: "D", vue: V_.diffus(16, 10.8, -1), rond: [12.3, -1.2, 1.5],
    voit: "Un petit relief rose au coin du nez, pareil à l'autre œil", autres: [["Une bosse jaune contre la cornée", "Elle serait sur le blanc, contre la cornée. Ici, c'est tout au coin."], ["Des bosses rouges sous la paupière", "Celles-là ne se voient qu'en retournant la paupière. Ici, le relief est à l'air libre."], ["Une masse rose d'un seul côté", "Va voir l'autre œil : il a la même."]], plus: "C'est la caroncule, avec un repli rose à côté.",
    avec: ["diffus"], sans: [["bleu"], ["cone", "Il sert à chercher des cellules dans la chambre."], ["fond"]], comment: "Et le bon réflexe : aller voir l'autre œil.",
    fait: 0, pourquoi: "Tout le monde l'a, des deux côtés. Comparer avec l'autre œil suffit à la rassurer.", nom: "Caroncule, œil normal" },

  { id: "sang", titre: "L'œil plein de sang", niveau: 1, dit: "Je me suis réveillé avec l'œil plein de sang. Je n'ai pas mal et je vois bien, mais ma femme a eu peur.", fiche: [["Âge", "58 ans"], ["Porte", "Des lunettes"], ["Voit", "10/10 des deux yeux"], ["Il précise", "Pas de choc, pas de médicament pour le sang"]],
    lui: { iris: "noisette", graine: 11, peau: "medium", age: 58 }, D: { blanc: [{ t: "sang", x: -10.4, y: .6, rx: 6.2, ry: 5.4 }] }, oeil: "D", vue: V_.diffus(10, -7, 0), rond: [-8.6, .4, 3.4],
    voit: "Une nappe rouge unie, arrêtée net au bord de la cornée", autres: [["Des vaisseaux gonflés sur tout le blanc", "Grossis : dans la nappe, on ne voit pas un seul vaisseau. Le rouge est plein."], ["Un cercle rouge serré autour de la cornée", "Le rouge est d'un seul côté : il ne fait pas le tour de la cornée."], ["Du sang derrière la cornée", "Devant l'iris, tout est clair. Le sang est sur le blanc de l'œil."]], plus: "C'est du sang sous une peau transparente, comme un bleu sur la jambe.",
    avec: ["diffus"], sans: [["iris"], ["bleu"], ["spec"]], comment: "Un simple tour de l'œil en diffus suffit, les deux yeux ouverts en grand.",
    fait: 0, pourquoi: "Le sang part seul en deux à trois semaines. Conseille-lui de faire prendre sa tension. Si le rouge revient ou dure plus longtemps, tu écris. Après un choc, ton patient voit un médecin le jour même.", nom: "Hémorragie sous-conjonctivale" },

  { id: "pinguecula", titre: "Une petite bosse jaune", niveau: 1, dit: "J'ai une petite bosse jaune sur le blanc de l'œil. Elle est là depuis des années, mais elle gratte un peu quand il y a du vent.", fiche: [["Âge", "38 ans, travaille dehors"], ["Porte", "Des lunettes"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "marron", graine: 13, peau: "mate", age: 38, rougeur: 1 }, D: { blanc: [{ t: "pinguecula", x: 7.75, y: 0 }] }, G: { blanc: [{ t: "pinguecula", x: 7.4, y: .2, r: .6 }] }, oeil: "D", vue: V_.fente(16, 7.6, 0, -.1, 4, -45), rond: [7.5, 0, 1.4],
    voit: "Une bosse ivoire contre la cornée, qui s'arrête au bord", autres: [["Un voile rose qui avance sur la cornée", "La cornée est libre : la bosse s'arrête avant."], ["Une tache blanche dans la cornée", "Elle est sur le blanc de l'œil, pas dans la cornée."], ["Une tache brune et plate sur le blanc", "Elle est jaune, et la lumière rasante montre son relief."]], plus: "2 mm, côté nez. L'autre œil en a une plus petite.",
    avec: ["diffus", "rasant"], sans: [["fond"], ["spec"]], comment: "Le diffus la trouve. La lumière rasante montre qu'elle fait une bosse.",
    fait: 0, pourquoi: "Elle ne passe pas sur la cornée et n'interdit pas les lentilles. Tu la mesures, et tu conseilles des verres qui filtrent les UV.", nom: "Pinguécula" },

  { id: "trois-neuf", titre: "Rouge des deux côtés", niveau: 1, dit: "Le soir, mes yeux sont rouges à gauche et à droite de la couleur, jamais en haut ni en bas.", fiche: [["Âge", "47 ans, sur écran toute la journée"], ["Porte", "Des lentilles rigides, depuis quinze ans"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "marron", graine: 27, peau: "medium", age: 47, rougeur: 2.2, rougeH: 1, cornee: [{ t: "aile", cote: 1, n: 95 }, { t: "aile", cote: -1, n: 80 }] }, oeil: "D", vue: V_.bleu(10, 0, 0, { larg: 14 }), fluo: 1, ronds: [[4.9, -.2, 1.5], [-4.9, -.2, 1.5]],
    voit: "Des points verts en triangle, à 3 h et à 9 h", autres: [["Des points verts sur toute la cornée", "Le haut, le bas et le milieu sont propres."], ["Un bandeau de points verts en bas", "Le bandeau du bas fait penser à un clignement incomplet. Ici, c'est sur les côtés."], ["Une bosse jaune de chaque côté", "Rien en relief sur le blanc, seulement des vaisseaux."]], plus: "Et le blanc de l'œil est rouge juste en face.",
    avec: ["bleu"], sans: [["fond"], ["cone"], ["spec"]], comment: "Avec le filtre jaune, et en balayant d'un bord à l'autre.",
    fait: 1, pourquoi: "À côté de la lentille, la paupière n'étale plus les larmes et la cornée sèche. On revoit le bord et le diamètre de la lentille, et son clignement.", nom: "Piqueté de 3 h et 9 h" },

  { id: "noyau", titre: "Je relis sans lunettes", niveau: 1, dit: "Je relis le journal sans mes lunettes, c'est formidable ! Mais de loin, je ne reconnais plus les gens.", fiche: [["Âge", "70 ans"], ["Porte", "Des lunettes de loin"], ["Voit", "6/10 de loin, avec 1,50 de myopie en plus qu'il y a deux ans"]],
    lui: { iris: "marron", graine: 35, peau: "medium", age: 70, noyau: .85, jaune: .8, pupMin: 2.1, pupMax: 2.8 }, oeil: "D", vue: V_.fente(16, -1.3, 0, -3.3, .15, -30, { inten: 100 }), rond: [0, 0, 2.2],
    voit: "Le milieu du cristallin, jaune et dense", autres: [["Un voile derrière un implant", "Il n'a pas d'implant : en coupe, le cristallin est bien là, avec ses couches."], ["Une cornée trouble", "En coupe, la cornée est claire. Le jaune est plus loin."], ["Rien d'anormal, sa vue s'améliore", "Il lit de près parce qu'il devient myope. De loin, il perd."]], plus: "L'avant reste gris bleu, le noyau est ambré.",
    avec: ["coupe"], sans: [["fond", "Sur le reflet rouge, un noyau ne dessine rien : tout le reflet est juste un peu plus sombre."], ["bleu"], ["spec"]], comment: "En avançant le net dans le cristallin, avec une pupille un peu ouverte.",
    fait: 2, pourquoi: "Sans hâte. Refaire ses lunettes peut l'aider un temps, mais ça ne suffira pas longtemps.", nom: "Cataracte nucléaire" },

  { id: "abces", titre: "J'ai dormi avec", niveau: 1, dit: "J'ai dormi avec mes lentilles samedi. Depuis hier, l'œil me fait très mal, je ne supporte plus la lumière, et ça coule jaune.", fiche: [["Âge", "26 ans"], ["Porte", "Des lentilles souples mensuelles"], ["Voit", "3/10 à droite, 10/10 à gauche"]],
    lui: { iris: "bleu", graine: 6, peau: "claire", age: 26 }, D: { rougeur: 2.6, rougeurL: 4, voile: .12, tyndall: .35, cellules: .05, cornee: [{ t: "infiltrat", x: -1.1, y: -1, r: 1, f: 1.3, colore: true }] }, oeil: "D", vue: V_.fente(16, -1.1, -.6, 0, 4, -45, { inten: 60 }), rond: [-1.1, -1, 1.3],
    voit: "Une tache blanche dans la cornée, et un œil très rouge", autres: [["Un œil rouge, mais une cornée normale", "Elle n'est pas normale : une tache blanche de 2 mm est près du centre."], ["Un petit arbre vert sur la cornée", "Pas de branches. C'est une tache pleine, blanche même sans colorant."], ["Un grain noir planté dans la cornée", "La tache est blanche, avec un bord flou."]], plus: "Elle prend le vert, et la cornée est grise autour.",
    avec: ["large", "bleu"], sans: [["fond"], ["spec"]], comment: "En blanc d'abord pour la tache, en bleu ensuite pour voir si la surface est ouverte.",
    fait: 3, pourquoi: "Lentilles, rouge, douleur, tache blanche : on pense à l'abcès, et chaque heure compte. Il part avec ses lentilles et son étui dans un sachet. Ni pansement, ni goutte.", nom: "Abcès de la cornée, ou kératite infectieuse" },

  { id: "rouille", heures: 1, titre: "J'ai meulé un portail", niveau: 1, dit: "J'ai meulé un portail hier, sans lunettes. J'ai une poussière dans l'œil qui ne veut pas partir, même en rinçant.", fiche: [["Âge", "41 ans"], ["Porte", "Rien"], ["Voit", "10/10 à droite, 9/10 à gauche"]],
    lui: { iris: "bleu", graine: 14, peau: "claire", age: 41 }, G: { rougeur: 1.8, rougeurL: 1.6, cornee: [{ t: "corps", x: cex, y: cey, r: .24 }] }, oeil: "G", vue: V_.fente(25, cex, cey, -.05, 2, -45, { inten: 60 }), rond: [cex, cey, .7],
    voit: "Un grain noir dans la cornée, entouré de brun orange", autres: [["Une tache brune sur l'iris", "En coupe, la lumière bute sur le grain dans la cornée, loin devant l'iris."], ["Une tache blanche dans la cornée", "Le halo est gris, mais au milieu il y a un grain noir."], ["Un cil retourné qui frotte", "Les cils sont à leur place, tournés vers l'extérieur."]], plus: "Un demi-millimètre, à 5 h, à 3 mm du centre. L'anneau brun, c'est de la rouille.",
    avec: ["large", "coupe"], sans: [["spec"], ["fond"]], comment: "Le faisceau large le trouve, la coupe donne sa profondeur. Au bleu, du vert qui coule du grain voudrait dire que l'œil est percé : n'appuie pas dessus.",
    fait: 3, pourquoi: "Il part tout de suite : une meuleuse projette vite, un autre éclat a pu entrer dans l'œil. Tu ne touches pas au grain. Préviens-le : pas d'IRM avant un avis.", nom: "Corps étranger métallique" },

  { id: "naevus", clair: 1, heures: 1, titre: "Une tache marron", niveau: 2, dit: "Mon compagnon trouve que j'ai une tache marron dans l'œil. Moi, je l'ai toujours vue, même sur mes photos d'école.", fiche: [["Âge", "45 ans"], ["Porte", "Des lentilles souples journalières"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "bleu", graine: 21, peau: "claire", age: 45 }, D: { naevus: [nvx, nvy, .75, .2] }, oeil: "D", vue: V_.fente(16, nvx, nvy, -2.6, 3, -45, { inten: 50 }), rond: [nvx, nvy, 1.1],
    voit: "Une tache brune sur l'iris, à peine en relief", autres: [["Un grain de rouille dans la cornée", "En coupe, la lumière traverse la cornée sans rien rencontrer. La tache est plus loin, sur l'iris."], ["Une masse brune qui déforme la pupille", "La pupille est ronde, et la tache ne fait que 1,5 mm."], ["Un morceau d'iris collé au cristallin", "La tache est loin de la pupille, et la pupille est ronde."]], plus: "1,5 mm, à 10 h, sans vaisseau dessus.",
    avec: ["large", "coupe"], sans: [["bleu"], ["fond"]], comment: "Le faisceau large la montre. La coupe fine dit le reste : elle est sur l'iris, et la ligne de lumière monte à peine en passant dessus.",
    fait: 0, pourquoi: "Petite, mince, connue depuis l'enfance. Tu la mesures, tu notes sa place comme sur un cadran, tu la photographies. Le jour où elle change, tu écris.", nom: "Nævus de l'iris" },

  { id: "papilles", titre: "Ça gratte quand je les enlève", niveau: 2, dit: "Mes yeux grattent, surtout quand j'enlève mes lentilles, et elles bougent plus qu'avant. Le matin, j'ai des fils blancs dans le coin de l'œil.", fiche: [["Âge", "24 ans"], ["Porte", "Des lentilles mensuelles, gardées six semaines, 14 heures par jour"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "noisette", graine: 17, peau: "medium", age: 24, rougeur: 1.3, papilles: .62 }, oeil: "D", vue: V_.diffus(10, 0, 7), tarse: 1, rond: [0, 2.9, 2.5], fixe: true,
    voit: "Des bosses rouges et serrées sous la paupière du haut", autres: [["Rien d'anormal", "Il faut retourner la paupière : c'est là que ça se passe."], ["Des points verts sur la cornée", "La cornée est propre."], ["Des croûtes à la base des cils", "Les cils sont propres. Le problème est de l'autre côté de la paupière."]], plus: "Chacune fait moins d'un millimètre, avec un petit vaisseau au milieu.",
    eclairages: ["Diffus, paupière retournée", "Bleu et fluorescéine, paupière retournée", E.coupe, E.iris], bons: [0, 1], sis: [, , "La coupe sert à la cornée, et la cornée n'a rien."], comment: "La fluorescéine aide aussi : elle dessine le tour des bosses.",
    fait: 1, aussi: 2, pourquoi: "La paupière réagit aux dépôts de lentilles gardées trop longtemps. On les arrête, puis on passe à un renouvellement plus court. Au grade 3, tu écris aussi à l'ophtalmologiste.", nom: "Conjonctivite papillaire des lentilles" },

  { id: "vaisseaux", titre: "Je viens juste renouveler", niveau: 2, dit: "Je n'ai aucun problème, je viens juste renouveler mes lentilles. Je les mets au réveil, je les enlève au lit, et des fois je m'endors avec.", fiche: [["Âge", "29 ans"], ["Porte", "Des lentilles mensuelles en hydrogel, depuis dix ans, pour 9 dioptries de myopie"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "bleu", graine: 19, peau: "claire", age: 29, neo: .78, neoH: 1, rougeurL: 1.5 }, oeil: "D", vue: V_.fente(25, 0, .9, .1, 1.5, -45, { filtre: "vert" }), regard: "b", main: "haut", rond: [1.2, 4.7, 1.2],
    voit: "De fins vaisseaux qui entrent dans la cornée, en haut", autres: [["Rien d'anormal", "Lève la paupière du haut : elle les cache."], ["Des fils blancs qui traversent la cornée", "Les nerfs de la cornée sont blancs et se séparent en fourche. Ici, c'est rouge, et ça part du bord."], ["Une aile de chair qui avance sur la cornée", "Elle serait côté nez, épaisse, et on la verrait sans rien soulever."]], plus: "Ils avancent de plus d'un millimètre, aux deux yeux.",
    avec: ["iris", "large"], sans: [["bleu"], ["cone"]], comment: "Paupière levée. La lumière renvoyée par l'iris les dessine en sombre, et le filtre vert les fait ressortir.",
    fait: 1, pourquoi: "La cornée manque d'oxygène, alors elle fait venir des vaisseaux. Il lui faut un matériau qui en laisse passer plus, moins d'heures, et jamais la nuit.", nom: "Néovaisseaux de la cornée" },

  { id: "cone", titre: "Encore de nouvelles lunettes", niveau: 2, dit: "On a changé mes lunettes trois fois en deux ans, et la nuit les phares ont des traînées. C'est vrai que je me frotte beaucoup les yeux.", fiche: [["Âge", "19 ans"], ["Porte", "Des lunettes, voudrait des lentilles"], ["Voit", "5/10 à droite, 8/10 à gauche, avec la meilleure correction"]],
    lui: { iris: "noisette", graine: 31, peau: "mate", age: 19 }, D: { cone: [.15, -1.2, 1.5, .28], coneA: [.32, 1, 1] }, G: { cone: [.1, -1.1, 1.6, .13], coneA: [.16, .35, .5] }, oeil: "D", vue: V_.fente(16, .1, -1, -.1, .15, -45), rond: [.15, -1.2, 1.5],
    voit: "Une cornée plus mince et plus bombée, sous le centre", autres: [["Une cornée épaissie et voilée", "En coupe, elle est plus fine, pas plus épaisse. Et elle reste claire."], ["Un trouble du cristallin", "Le cristallin est clair. Le défaut est devant, dans la cornée."], ["Rien d'anormal", "Balaie la coupe de haut en bas : la cornée s'amincit et se bombe sous le centre."]], plus: "Au fond, de fines lignes verticales, et un arc brun autour.",
    eclairages: [E.coupe, "Bleu, sans colorant", E.diffus, E.cone], bons: [0, 1], sis: [, , "En diffus, on devine au mieux l'arc brun. La cornée mince ne se voit pas."], comment: "La coupe balayée de haut en bas montre l'amincissement. Le bleu sans colorant noircit l'arc brun.",
    fait: 2, pourquoi: "Un rendez-vous dans les semaines qui viennent, et pas de lentilles avant. Dis-lui dès aujourd'hui de ne plus se frotter les yeux : ça déforme encore plus la cornée. À 19 ans, ça peut avancer vite, et ça se freine.", nom: "Kératocône" },

  { id: "capsule", titre: "Le voile est revenu", niveau: 2, dit: "On m'a opérée de la cataracte il y a trois ans, c'était magnifique. Depuis quelques mois, on dirait que le voile est revenu.", fiche: [["Âge", "74 ans"], ["Opérée", "Œil droit"], ["Voit", "5/10 à droite, 7/10 à gauche"], ["Elle précise", "Pas de douleur, œil blanc"]],
    lui: { iris: "gris", graine: 39, peau: "claire", age: 74 }, D: { implant: 1, perles: 1, pupMin: 1.9, pupMax: 2.5 }, G: { pupMin: 1.9, pupMax: 2.5, noyau: .35 }, oeil: "D", vue: V_.fente(16, 0, 0, -3.9, 1, 0, { haut: 2, inten: 100, decale: -1.25, sombre: true }), rond: [0, 0, 2.2],
    voit: "Des petites bulles claires, serrées derrière l'implant", autres: [["Un cristallin qui redevient trouble", "Il n'y a plus de cristallin : en coupe, deux reflets nets, et du noir entre les deux."], ["Un implant qui a glissé", "Son bord n'apparaît pas dans la pupille : il est bien centré."], ["Des trous noirs au fond de la cornée", "La cornée est normale. Les bulles sont plus loin, derrière l'implant."]], plus: "On les voit sur le reflet rouge, au milieu de la pupille.",
    avec: ["fond"], sans: [["diffus", "En diffus, la pupille a l'air noire."], ["bleu"], ["rasant"]], comment: "Lampe en face, petit faisceau contre le bord de la pupille, et le net amené derrière l'implant.",
    fait: 2, pourquoi: "Sans hâte. Une cataracte ne repousse pas : c'est l'enveloppe gardée derrière l'implant qui se voile. Ça se règle au laser.", nom: "Opacification de la capsule" },

  { id: "crise", titre: "Tout le côté de la tête", niveau: 2, dit: "Depuis ce soir, j'ai une douleur horrible, tout le côté droit de la tête. J'ai vomi deux fois. Et je vois dans le brouillard.", fiche: [["Âge", "67 ans"], ["Porte", "De fortes lunettes d'hypermétrope"], ["Voit", "À droite il compte les doigts, 10/10 à gauche"], ["Il précise", "A pris un médicament contre le rhume"]],
    lui: { iris: "marron", graine: 8, peau: "medium", age: 67 }, D: { vh: 0, pupMin: 2.45, pupMax: 2.45, ovale: .068, voile: .4, rugueux: .7, oedeme: .7, rougeur: 3.3, rougeurL: 4 }, G: { vh: .15, pupMax: 2.1 }, oeil: "D", vue: V_.diffus(10, 0, 0), rond: [0, 0, 2.9],
    voit: "Une cornée trouble et une pupille figée, à moitié ouverte", autres: [["Un œil rouge avec une toute petite pupille", "Elle est grande, et la lumière ne la ferme plus."], ["Un œil rouge, et rien d'autre", "Compare avec l'autre œil : la cornée est voilée et la pupille ne bouge pas."], ["Une tache blanche dans la cornée", "Le voile est partout, il ne fait pas une tache."]], plus: "Au bord, l'iris touche presque la cornée. L'autre œil a l'angle étroit aussi : le médicament contre le rhume a pu déclencher la crise.",
    avec: ["diffus", "angle"], sans: [["bleu"], ["spec"]], comment: "Le diffus suffit. Allume et éteins : la pupille ne bouge pas.",
    fait: 3, pourquoi: "Tout de suite, à l'hôpital. L'œil est sous pression, et le nerf souffre en quelques heures.", nom: "Crise de fermeture de l'angle" },

  { id: "dendrite", titre: "Comme une poussière", niveau: 2, dit: "Ça pleure et ça gratte depuis trois jours, comme une poussière. Mais franchement, je n'ai pas très mal.", fiche: [["Âge", "30 ans"], ["Porte", "Des lentilles souples journalières"], ["Voit", "8/10 à droite, 10/10 à gauche"], ["Il précise", "Un bouton de fièvre la semaine dernière"]],
    lui: { iris: "marron", graine: 13, peau: "mate", age: 30 }, D: { rougeur: 1.6, rougeurL: 1.5, larme: .42, cornee: [{ t: "dendrite", x: -.6, y: .5, a: 1, l: 2.8 }] }, oeil: "D", vue: V_.bleu(16, 0, .3), fluo: 1, rond: [-.6, .5, 1.9],
    voit: "Un petit arbre vert, avec une boule au bout des branches", autres: [["Une plage verte, sans branches", "Une abrasion fait une plage. Ici, la ligne se divise."], ["Une ligne verte en arc, en haut", "Elle est près du centre, et elle a des branches."], ["Rien d'anormal", "En blanc, la cornée a l'air propre. Il faut le colorant et le bleu."]], plus: "Presque 3 mm, près du centre de la cornée.",
    avec: ["bleu"], sans: [["diffus", "En blanc, elle est presque transparente."], ["coupe"], ["cone"]], comment: "Avec le filtre jaune, à 16 fois.",
    fait: 3, pourquoi: "On arrête les lentilles. Et surtout pas de vieux collyre du placard : la cortisone aggrave ce virus, qui peut laisser une cicatrice.", nom: "Dendrite de l'herpès" },

  { id: "arc-haut", titre: "Une gêne en haut, le soir", niveau: 3, dit: "Depuis que j'ai changé de marque, j'ai une petite gêne en haut de l'œil en fin de journée. Rien de méchant.", fiche: [["Âge", "33 ans"], ["Porte", "Des lentilles mensuelles en silicone-hydrogel, depuis un mois"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "vert", graine: 25, peau: "medium", age: 33 }, G: { rougeur: 1, cornee: [{ t: "arc", r: 3.9, de: 68, a: 112 }] }, oeil: "G", vue: V_.bleu(16, 0, -.3), regard: "b", main: "haut", fluo: 1, rond: [0, 3.9, 1.7],
    voit: "Une ligne verte en arc, en haut, qui suit le bord", autres: [["Un petit arbre vert, avec des branches", "Pas une seule branche : la ligne est simple et suit le bord de la cornée."], ["Des griffures vertes et verticales", "Celles-là feraient chercher une poussière sous la paupière. Ici, la ligne est couchée."], ["Une tache blanche près du bord", "En lumière blanche, rien sous la ligne. C'est à vérifier à chaque fois : une tache blanche changerait la conduite."]], plus: "3 mm de long, à 2 mm du bord, sous la paupière.",
    eclairages: ["Bleu et fluorescéine, paupière levée", E.diffus, E.coupe, E.fond], bons: [0], sis: [, "En blanc, on ne voit presque rien."], comment: "Sans lever la paupière, tu ne l'aurais pas vue.",
    fait: 1, pourquoi: "La lentille appuie sous la paupière du haut. Sans lentilles, ça se referme en une semaine au plus. Ensuite, on essaie un matériau plus souple.", nom: "Lésion arquée supérieure" },

  { id: "produit", titre: "J'ai changé de produit", niveau: 3, dit: "Depuis une semaine, ça pique un peu quand je mets mes lentilles, et puis ça passe. J'ai changé de produit, il était en promotion.", fiche: [["Âge", "22 ans"], ["Porte", "Des lentilles mensuelles en silicone-hydrogel, posées il y a une heure"], ["Voit", "10/10 des deux yeux"]],
    lui: { iris: "marron", graine: 29, peau: "foncee", age: 22, rougeur: 1, cornee: [{ t: "couronne", n: 200 }] }, oeil: "D", vue: V_.bleu(10, 0, 0, { larg: 14 }), fluo: 1, rond: [0, 0, 5.4],
    voit: "De fins points verts partout, plus serrés vers le bord", autres: [["Des points verts à 3 h et 9 h seulement", "Regarde aussi en haut et en bas : il y en a."], ["Une plage verte d'un seul tenant", "Une griffure fait une plage. Ici, les points sont séparés."], ["Des taches blanches dans la cornée", "En lumière blanche, la cornée est claire."]], plus: "Et pareil aux deux yeux.",
    avec: ["bleu"], sans: [["diffus", "En blanc, on ne voit rien."], ["cone"], ["fond"]], comment: "Dans les heures qui suivent la pose. Le soir, il n'y a plus rien à voir.",
    fait: 1, pourquoi: "Les deux yeux pareils, une semaine après un nouveau produit : c'est le couple lentille et produit qui ne va pas. On en change, et on recontrôle une heure après la pose.", nom: "Coloration due au produit d'entretien" },

  { id: "gouttes", titre: "Le brouillard du matin", niveau: 3, dit: "Le matin, je vois dans le brouillard pendant une heure, et puis ça se dégage. L'après-midi, je vois très bien.", fiche: [["Âge", "62 ans"], ["Porte", "Des lunettes, jamais de lentilles"], ["Voit", "8/10 des deux yeux, à 15 h"]],
    lui: { iris: "bleu", graine: 33, peau: "claire", age: 62, guttata: 1, epais: 1.12, oedeme: .12 }, oeil: "D", vue: V_.fente(100, -2.7, 0, -.42, 1, -45, { haut: 6 }), rond: null,
    voit: "Des trous noirs dans la mosaïque, au fond de la cornée", autres: [["Un trouble dans le cristallin", "Un cristallin trouble ne s'éclaircit pas dans la journée."], ["Des dépôts blancs derrière la cornée", "Des dépôts seraient clairs. Ici, ce sont des trous noirs dans la mosaïque."], ["Un film de larmes qui casse tout de suite", "Compte après un clignement : le film tient."]], plus: "Par endroits ils se touchent, au centre des deux cornées.",
    avec: ["spec", "iris"], sans: [["diffus"], ["bleu"]], comment: "À 40 fois. En dessous de 25, on ne les voit pas.",
    fait: 2, pourquoi: "Les cellules du fond de la cornée la vident de son eau. La nuit, paupières fermées, la cornée gonfle. Trop de cellules manquent pour la vider vite. À signaler avant toute opération de cataracte.", nom: "Cornea guttata" },

  { id: "angle", titre: "Des halos devant la télé", niveau: 3, dit: "Certains soirs, devant la télé, j'ai mal au-dessus de l'œil et je vois des cercles autour des lampes. Ça passe quand je dors.", fiche: [["Âge", "63 ans"], ["Porte", "Des lunettes, 4 dioptries d'hypermétropie"], ["Voit", "10/10 des deux yeux"], ["Elle précise", "Aucune gêne aujourd'hui"]],
    lui: { iris: "bleu", graine: 37, peau: "claire", age: 63, vh: .15, pupMax: 2.3 }, oeil: "D", vue: V_.fente(16, -5.5, 0, -.2, .1, -60, { inten: 100, haut: 3 }), rond: [-5.3, 0, .9],
    voit: "Presque pas d'espace noir entre la cornée et l'iris, au bord", autres: [["Rien d'anormal", "Au centre, tout a l'air normal. Colle une coupe fine au bord de la cornée, lampe à 60°."], ["Un cristallin trouble", "Il n'expliquerait ni la douleur, ni des cercles qui passent en dormant."], ["Des points verts en bas de la cornée", "La cornée est propre."]], plus: "L'espace noir fait moins du quart de l'épaisseur de la cornée, aux deux yeux.",
    avec: ["angle"], sans: [["diffus", "En diffus, l'œil a l'air normal."], ["fond"], ["bleu"]], comment: "C'est le Van Herick, côté tempe.",
    fait: 2, aussi: 3, pourquoi: "Tu écris et tu appelles le cabinet : un rendez-vous dans la semaine. Si la douleur revient avec une vue trouble, un œil rouge ou des nausées, elle va aux urgences, même la nuit. D'ici là, pas de médicament contre le rhume sans avis : il peut fermer l'angle.", nom: "Angle étroit" },

  { id: "cellules", titre: "Même la lumière du couloir", niveau: 3, dit: "Mon œil est rouge depuis deux jours et la lumière me fait mal, même celle du couloir. J'ai déjà eu ça il y a trois ans.", fiche: [["Âge", "33 ans"], ["Porte", "Des lunettes"], ["Voit", "10/10 à droite, 7/10 à gauche"], ["Il précise", "A souvent mal au dos le matin"]],
    lui: { iris: "vert", graine: 10, peau: "claire", age: 33 }, G: { pupMin: 1.2, pupMax: 1.28, tyndall: .8, rougeurL: 3.4, rougeur: 1.5, cornee: [{ t: "depots", n: 25 }], calP: [.9, .96, 1.2, 1.4] }, oeil: "G", vue: V_.fente(25, .35, 0, -1.7, 1, -45, { haut: 1, inten: 100, sombre: true }), rond: null,
    voit: "Des points brillants qui flottent devant la pupille", autres: [["Un œil rouge et collé, rien de plus", "Le rouge serre la cornée au lieu de pâlir en s'en approchant. Il faut regarder dans la chambre."], ["Une pupille figée, grande ouverte", "Elle est petite, plus petite qu'à l'autre œil."], ["Un petit arbre vert sur la cornée", "La cornée ne prend pas le colorant."]], plus: "Le faisceau se voit dans la chambre, comme un phare dans la brume. En bas, une fente de 2 mm montre aussi de petits dépôts blancs derrière la cornée.",
    avec: ["cone"], sans: [["diffus", "En diffus, on voit l'œil rouge, pas les points qui flottent."], ["bleu"], ["iris"]], comment: "Pièce sombre, lumière forte, faisceau de 1 mm sur 1. Et avant la fluorescéine.",
    fait: 3, pourquoi: "Une conjonctivite ne resserre pas la pupille et ne met rien dans la chambre. Ici, c'est l'intérieur de l'œil qui est enflammé. Signale aussi son mal de dos : les deux vont parfois ensemble.", nom: "Uvéite antérieure" },
];
const NIVEAUX = { 1: "Facile", 2: "Moyen", 3: "Difficile" };

// ce que l'élève aurait dû faire pour bien voir : on le règle sous ses yeux
function bienVoir(p, c) {
  p.voirOeil(c.oeil); const m = p.mir, v = c.vue; if (p.pat.tarseB) p.geste("retournerB"); if (!!c.tarse !== !!p.pat.tarse) p.geste("retourner"); if (!c.tarse) { p.regarder(c.regard || "d"); p.main = c.main || null; p.paupieres(); } if (!!c.fluo !== (p.fluoT !== null)) p.geste("fluo"); if (c.fluo) p.fluoT = p.vie.t - 3; p.vie.garder(false);
  p.poser({ ...DEPART, ...v, x: m * v.x, angle: m * v.angle, decale: m * (v.decale || 0) }); const l = c.ronds || (c.rond ? [c.rond] : []); p.legendes = () => p.cote !== c.oeil ? [] : l.map(([x, y, r]) => { const [X, Y] = c.fixe ? [m * x, y] : p.surOeil(x, y); return { x: X, y: Y, rond: r }; });
}
const autreCote = t => t.replace(/(œil|côté) (droit|gauche)/gi, (m, a, b) => a + " " + (b === "droit" ? "gauche" : "droit")).replace(/(à) (droite|gauche)/gi, (m, a, b) => a + " " + (b === "droite" ? "gauche" : "droite")).replace(/^([\d/]+ à gauche), ([\d/]+ à droite)/, "$2, $1"), enHeures = t => t.replace(/à (\d+) h/g, (m, h) => `à ${12 - h} h`);
const partout = (o, f) => typeof o === "string" ? f(o) : Array.isArray(o) ? o.map(v => partout(v, f)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, partout(v, f)])) : o;
function varier(c) {
  const peau = pioche(c.clair ? ["claire", "medium"] : ["claire", "medium", "mate", "foncee"]), iris = pioche(c.clair ? ["bleu", "vert", "gris"] : peau === "foncee" ? ["marron"] : peau === "mate" ? ["marron", "noisette"] : ["bleu", "vert", "gris", "noisette", "marron"]); let k = { ...c, lui: { ...c.lui, iris, peau, graine: 1 + Math.floor(Math.random() * 60) } };
  if ((c.D || c.G) && Math.random() < .5) { k = { ...k, ...partout({ dit: c.dit, fiche: c.fiche, voit: c.voit, autres: c.autres, plus: c.plus, comment: c.comment, pourquoi: c.pourquoi }, autreCote), D: c.G, G: c.D, oeil: c.oeil === "D" ? "G" : "D" }; if (c.heures) k.plus = enHeures(k.plus); } return k;
}
// un cas devient un exercice : la plainte, l'examen libre, trois questions, puis ce qu'il fallait retenir
const enExercice = c => {
  const porteur = c.fiche.some(([a, b]) => a === "Porte" && /^Des lentilles/.test(b)), ecl = c.eclairages ? c.eclairages.map((t, i) => ({ t, si: (c.sis || [])[i] })) : [...c.avec.map(k => ({ t: E[k] })), ...c.sans.map(([k, si]) => ({ t: E[k], si }))], bons = c.bons || c.avec.map((_, i) => i);
  const fiche = `<ul class="retenir">${c.fiche.map(([a, b]) => `<li><b>${insec(a)}</b><span>${insec(b)}</span></li>`).join("")}</ul>`;
  return {
    id: c.id, titre: c.titre, court: c.fiche[0][1].split(",")[0], cas_: c, yeux: { D: { ...c.lui, ...c.D }, G: { ...c.lui, ...c.G } }, cote: "D", depart: ARRIVEE, note: true, refaire: false,
    etapes: [
      { fiche, dit: `« ${c.dit} »`, bouton: p => p.mes.vu ? "Reprendre l'examen" : "Examiner", surBouton: p => { p.mes.vu = true; } },
      { dit: "Examine les deux yeux, à droite et à gauche. Tous les réglages sont à toi.", bouton: "J'ai trouvé", autre: ["Relire sa plainte", p => p.aller(0)], robot: p => { bienVoir(p, c); p.legendes = null; return new Promise(r => setTimeout(r, 900)).then(() => p.agir()); } },
      { autre: ["Revoir l'œil", p => p.aller(1)], question: { titre: "Qu'est-ce que tu vois ?", choix: [{ t: c.voit }, ...c.autres.map(([t, si]) => ({ t, si }))], explique: c.plus } },
      // d'un œil à l'autre pendant ces questions : les réglages sont cachés, la bonne vue revient toute seule
      { chaqueOeil: p => { if (p.reponse !== null && p.cote === c.oeil) bienVoir(p, c); }, question: { titre: "Quel éclairage le montre ?", juste: bons, choix: ecl, explique: c.comment, montrer: { faire: p => bienVoir(p, c) } } },
      { faire: p => bienVoir(p, c), chaqueOeil: p => { if (p.cote === c.oeil) bienVoir(p, c); }, question: { titre: "Qu'est-ce que tu fais ?", ordre: true, juste: c.aussi ? [c.fait, c.aussi] : c.fait, choix: FAIRE.map((t, i) => ({ t, si: i === 1 && c.fait < 3 && !porteur ? "Ce patient ne porte pas de lentilles." : i > c.fait ? "C'est plus prudent que nécessaire." : c.fait === 3 ? "Ce patient devait partir aujourd'hui : le cas est à refaire." : "Ce n'est pas assez." })), explique: c.pourquoi, note: (i, p) => i === c.fait || i === c.aussi ? 1 : i === 1 && c.fait < 3 && !porteur ? 0 : i > c.fait ? .5 : c.fait === 3 ? (p.mes.rate = true, -9) : 0 } },
    ],
    fin: p => ({ dit: p.mes.rate ? "Un seul signe, et il part aujourd'hui : douleur, vue qui baisse vite, rouge autour de la cornée, éclat dans l'œil, rougeur récente sous lentilles." : "", retenir: [["Son nom", c.nom], ["Tu vois", c.voit], ["Éclairage", ecl[bons[0]].t], ["Tu fais", FAIRE[c.fait]]], mot: c.pourquoi }),
    second: () => ({ t: "Revoir l'œil", va: p => p.revoir() }),
  };
};

// L'oeil libre : aucun but, tous les réglages, les deux yeux. La page nomme l'éclairage que les réglages viennent de faire.
// l'iris derrière l'endroit regardé est-il vraiment éclairé ? Sinon ce n'est pas du rétro-éclairage
const irisDerriere = p => { const l = p.lampe.reg, x = Geo.coupe(l, l.y, p.pat, 0).iris, e = l.larg / 2 / Math.max(.3, Math.cos(l.angle * Math.PI / 180)); return x !== null && Math.abs(x - l.x) < e + .9 && Math.hypot(Math.abs(x) + e, l.y) > p.lampe.pup + .3; };
function eclairageDe(p) {
  const s = p.S, r = Math.hypot(s.x, s.y), a = Math.abs(s.angle), d = Math.abs(s.decale), q = p.net(), m = s.angle < 0 ? -1 : 1;
  if (p.pat.tarseB && s.y < -5) return ["Paupière du bas retournée", "Rose et lisse, c'est normal. On y cherche une poussière ou un cil."];
  if (p.pat.tarse && s.y > 2.5) return ["Paupière du haut retournée", "Rose et lisse, c'est normal. Des grains sont des papilles."];
  if (s.filtre === "bleu") return p.fluoT === null ? ["Lumière bleue", "Il manque la fluorescéine : elle est dans Patient."] : ["Bleu et fluorescéine", s.jaune ? "Le vert montre les larmes et les cellules abîmées." : "Ajoute le filtre jaune : le vert ressortira."];
  if (s.filtre === "vert") return ["Filtre vert", "Les vaisseaux et le sang passent en noir."];
  if (s.filtre === "gris") return ["Filtre gris", "Il baisse la lumière sans changer les couleurs."];
  if (s.diffuseur) return ["Éclairage diffus", "Pour le tour de l'œil, avant de grossir."];
  if (s.haut <= 3 && s.larg <= 1.25 && a >= 25 && d < 1 && r < 4 && (s.larg > .3 || q !== "cornée")) return ["Faisceau conique", s.sombre ? q === "chambre" ? "Entre les deux taches, cherche des points qui flottent." : "Fais le net entre la cornée et l'iris." : "Éteins la pièce, dans Lumière."];
  if (a <= 10 && r < 3 && s.larg <= 3 && (d >= 1 || s.larg > .3) && d <= 3.2 && p.lampe.entre > .02) return ["Rétro-éclairage sur le fond", d < 1 ? "Décale la fente, dans Lumière : un trouble fera de l'ombre." : "La lumière revient de la rétine. Un trouble y fait de l'ombre."];
  if (d >= 3 && (a < 15 || Math.sign(s.decale) === m) && s.larg <= 4 && p.lampe.scl > .015) return ["Diffusion sclérale", "La lumière court dans la cornée. Un trouble s'allume."];
  if (d >= 1 && r < 6 && s.larg >= .5 && s.larg <= 4) return irisDerriere(p) ? ["Rétro-éclairage sur l'iris", "L'iris éclairé sert de lampe, derrière la cornée."] : ["Éclairage indirect", "Tu regardes juste à côté de la lumière."];
  if (a >= 70 && r < 6.2 && s.larg >= 2) return ["Éclairage tangentiel", "La lumière rase l'iris et montre son relief."];
  if (s.g >= 25 && a >= 30 && a <= 80 && s.larg <= 2 && (s.larg > .3 || s.larg >= .2 && s.g > 40) && s.prof > -.8 && Math.abs(s.x - m * 6.9 * Math.sin(a * Math.PI / 360)) < .7 && Math.abs(s.y) < 1) return ["Réflexion spéculaire", s.g > 40 ? "À côté du reflet, les cellules de l'endothélium." : "Grossis à fond, juste à côté du reflet."];
  if (r > 6.2 && s.larg <= 4) return ["Éclairage direct", "La fente tombe sur ce que tu regardes."];
  if (s.larg <= .3 && Math.abs(s.axe % 180 - 90) > 60) return ["Fente couchée", "Elle sert à mesurer. Pour une coupe, redresse-la."];
  if (s.larg <= .3) return Math.abs(s.x) > 4.8 && r < 6.2 && Math.sign(s.x) !== m ? ["Coupe optique", "Pour Van Herick, passe la lampe du même côté que ce bord."] : a > 70 && Math.abs(s.x) > 4.8 && r < 6.2 ? ["Coupe optique", "Pour Van Herick, ramène la lampe à 60°."] : a >= 50 && Math.abs(s.x) > 4.8 && r < 6.2 ? ["Van Herick", "Compare le noir à l'épaisseur de la cornée."] : ["Coupe optique", a < 30 ? "Écarte la lampe : la tranche s'élargira." : "Elle dit à quelle profondeur est une anomalie."];
  if (s.larg <= 4) return ["Parallélépipède", "Le faisceau de tous les jours, pour balayer la cornée."];
  return ["Fente ouverte", "Mets le diffuseur, ou ferme la fente."];
}
const oeilLibre = () => { const o = quelquun({ age: 18 + Math.floor(Math.random() * 60) }); return { D: o, G: { ...o, graine: o.graine + 41 } }; };
// le vert de lissamine ne change pas l'éclairage : son explication remplace la phrase, le nom reste
const phraseLibre = p => { const [a, b] = eclairageDe(p); return `<b>${a}.</b> ${p.pat.lissa && p.S.filtre !== "bleu" ? "Le vert de lissamine colore les cellules abîmées." : b}`; };
const LIBRE = {
  id: "libre", titre: "Œil libre", libre: true, court: "Aucun but, tous les réglages", yeux: oeilLibre, cote: "D", depart: { g: 10, larg: 1.5, haut: 9, angle: -45, inten: 60, prof: -.3 }, refaire: false,
  etapes: [{ dit: phraseLibre, bouton: "Un autre œil", surBouton: p => { const c = p.cote; if (c === "G") p.miroir(); p.deuxYeux(oeilLibre(), c); return false; } }],
};

// Le niveau licence : l'examen complet en treize leçons, dans l'ordre où on le fait. Chacune finit par la phrase à dire au jury. Même format que lecons.js.
// le bord de la paupière du bas sous un point de l'image, pour les deux yeux
const bordBas = (p, x = p.S.x) => Relief.bords(p.mir * x, p.pat.paupieres).b;
const aFaire = (sur, but, fait, aide) => ({ sur, but, ok: fait, aide });

// ---------------------------------------------------------------- les larmes
const GRAS = [
  { n: 15, t: "Mailles larges", c: "fine", dit: "Des mailles larges et ternes : la couche est fine, les larmes s'évaporent vite." },
  { n: 40, t: "Mailles serrées", c: "fine", dit: "Un filet serré, gris : la couche est fine." },
  { n: 66, t: "Vagues grises", c: "normale", dit: "Des vagues gris clair : la couche est normale." },
  { n: 122, t: "Bandes colorées", c: "excessive", dit: "Des bandes brunes et bleues : la couche est excessive." },
];
const graisses = () => planche("gras", { g: 40, loupe: true, x: -3.9, y: 0, z: -1.04, angle: -60, larg: 2.5, haut: 6, inten: .55, fond: .12 }, GRAS.map(g => ({ iris: "marron", graine: 3, gras: g.n })));
const refletDe = p => 7.8 * Math.sin(p.S.angle * Math.PI / 360), normeR = l => l < .2 ? "trop basse" : l <= .4 ? "dans la norme" : "trop haute";
const phraseLarmes = (o, faux = {}) => { const q = { ...o, ...faux }; return `Rivière de ${mm(q.larme, 2)}, ${normeR(q.larme)}, ${q.coupee ? "irrégulière" : "régulière"}. ${q.depots ? "Des débris" : "Pas de débris"}. Couche de graisse ${GRAS.find(g => g.n === q.gras).c}.`; };
const LARMES = [
  { larme: .15, coupee: 1, gras: 15, grasLent: 1, depots: .8 },
  { larme: .1, coupee: 1, gras: 40, grasLent: 1, depots: 0 },
  { larme: .6, coupee: 0, gras: 122, grasLent: 0, depots: .8 },
];
// on ferme la fente avant de bouger, pour épargner la pupille ; la lampe est alignée avec le microscope ; sur un si petit carré, elle peut être à fond
const carre = { haut: C.v("haut", .4, .5, "Baisse la <b>Hauteur</b> vers 0,5 mm : sa pupille reçoit moins de lumière.", [.1, .7]), larg: C.v("larg", .4, .5, "Ferme aussi la <b>Largeur</b> vers 0,5 mm : la lumière fait un petit carré.", [.1, .7]), ici: C.place(0, p => bordBas(p, 0) + .15, .5, "Descends au bord de la paupière du bas. Le filet brillant, c'est la rivière, ou prisme lacrymal."), face: C.angle(0, 0, "Mets la lampe bien en face, alignée avec le microscope : 0°.", 0, [0, 10]), gros: C.g(100, "Grossis à fond : le microscope est à 40 fois, et l'image est agrandie."), sans: C.bascule("diffuseur", false, "Enlève le diffuseur."), net: C.net("cornée", "Fais le net sur la rivière."), lumiere: C.v("inten", 100, 100, "Monte la lumière à fond : si petit et si bas, ton carré ne touche pas sa pupille.", [20, 100]) };
const mesureCarre = (o, dit) => [
  { dit, cas: "haut", criteres: [aFaire("place", p => [0, bordBas(p, 0) + o.larme / 2, .3], p => Math.abs(p.S.x) < 1.2 && Math.abs(p.S.y - bordBas(p) - o.larme / 2) < .16, "Glisse l'image : le bas du carré doit toucher le bord de la paupière.")], muet: true, bouton: "Même hauteur", surBouton: p => { const v = p.S.haut, bon = compte(p, proche(v, o.larme, Math.max(.06, o.larme * .2))); p.mes.dit = trouve(v, o.larme, bon) + " C'est…"; }, robot: p => p.poser({ haut: plusPresDe("haut", o.larme), larg: plusPresDe("larg", o.larme), x: 0, y: bordBas(p, 0) + o.larme / 2 }) },
  { question: () => { const i = o.larme < .2 ? 0 : o.larme <= .4 ? 1 : 2; return { titre: poste.mes.dit, ordre: true, juste: i, choix: [{ t: "Trop peu de larmes" }, { t: "Dans la norme" }, { t: "Trop de larmes" }], explique: `La norme à dire est 0,25 mm. ${["Sous 0,2, l'œil manque de larmes.", "De 0,2 à 0,4, c'est normal.", "Au-dessus de 0,4, l'œil larmoie, ou les larmes s'évacuent mal."][i]}`, montrer: { legendes: traitRiviere } }; } },
];
// sa régularité : toute la rivière, de la gauche vers la droite, en lumière douce
const regularite = (o, dit) => [
  { dit, faire: p => { p.mes.gauche = p.mes.droite = 0; }, criteres: [doux.diffus, doux.lumiere, doux.large, C.g(16, "Dézoome à 16 fois.", 16, [10, 25]), aFaire("place", p => { const x = p.mes.gauche ? 4.2 : -4.2; return [x, bordBas(p, x) + .15, .9]; }, p => { if (Math.abs(p.S.y - bordBas(p)) < 1.2) { if (p.S.x < -3.2) p.mes.gauche = 1; if (p.S.x > 3.2 && p.mes.gauche) p.mes.droite = 1; } return !!p.mes.droite; }, p => p.mes.gauche ? "Glisse maintenant vers la droite, sans quitter la rivière." : "Va au bout gauche de la rivière. Tu la suivras vers la droite.")] },
  { question: { titre: "D'un bout à l'autre, la rivière est…", ordre: true, juste: o.coupee ? 1 : 0, choix: [{ t: "Régulière" }, { t: "Irrégulière, dentelée" }], explique: o.coupee ? "Son bord monte et descend : les larmes s'étalent mal. Regarde ensuite le bord de la paupière et ses glandes." : "Son bord est net, à la même hauteur partout." } },
];
const surfaceLarmes = (o, dit) => { const i = GRAS.findIndex(g => g.n === o.gras); return [
  { dit, criteres: [C.v("inten", 10, 25, "Baisse la lumière au plus bas, vers 20 % : tu vas remonter en face de sa pupille.", [5, 45]), C.bascule("diffuseur", false, "Enlève le diffuseur."), C.v("larg", 1.5, 2.5, "Ferme la fente à 2 mm.", [1, 4]), C.v("haut", 2, 4, "Règle la hauteur vers 3 mm : tout le reflet y tient.", [1.5, 7]), C.angle(40, 50, "Écarte la lampe à 45°.", 0, [35, 60]), C.place(refletDe, 0, .6, "Remonte sur la cornée, du côté de la lampe, jusqu'à son reflet blanc."), C.g(25, "Grossis à 25 fois.", 40, [25, 100]), C.net("cornée", "Fais le net sur la surface de la cornée.")] },
  { dit: selonAide("", "Fais-le cligner deux fois et regarde le reflet."), muet: true, tab: "patient", criteres: [C.geste("cligner", p => (p.gestesFaits.cligner || 0) > 1 && p.lampe.depuis > (o.grasLent ? 2.4 : 1.4), "Dans <b>Patient</b>, fais-le cligner deux fois. Dans le reflet, un motif monte, puis se fige.")] },
  { question: { titre: "Des débris dans ses larmes ?", ordre: true, juste: o.depots ? 1 : 0, choix: [{ t: "Non, la surface est propre" }, { t: "Oui, des grains qui bougent au clignement" }], explique: o.depots ? "Ils changent de place quand il cligne. Un défaut de la cornée, lui, ne bouge pas." : "Un débris serait un petit grain, qui change de place au clignement." } },
  { question: () => { const v = graisses(); return { titre: "La couche de graisse ressemble à…", ordre: true, images: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: GRAS.map((g, j) => ({ t: g.t, img: v[j], alt: "" })), explique: GRAS[i].dit }; } },
]; };

// ---------------------------------------------------------------- ce qui sert à plusieurs leçons
const auJury = (bonne, fausses, explique) => ({ question: { titre: "Que dis-tu au jury ?", choix: [{ t: `« ${bonne} »` }, ...fausses.map(([t, si]) => ({ t: `« ${t} »`, si }))], explique } });
const MEDECIN = "Tu décris ce que tu vois. Le diagnostic revient au médecin.";
const doux = { diffus: C.bascule("diffuseur", true, "Dans <b>Lumière</b>, mets le diffuseur : la lumière devient douce."), lumiere: C.v("inten", 30, 70, "Règle la lumière entre 30 et 70 %.", [20, 75]), large: C.v("larg", 8, 14, "Ouvre la fente en grand."), haute: C.v("haut", 10, 14, "Ouvre aussi la hauteur."), petit: C.g(6, "Dézoome à 6 ou 10 fois, pour tout voir d'un coup.", 10), moyen: C.g(16, "Grossis à 16 fois.", 25, [10, 25]) };
// un endroit de l'oeil, suivi quand il tourne
const surLOeil = (x, y, r, aide) => C.place(p => p.surOeil(x, y)[0], p => p.surOeil(x, y)[1], r, aide);
const bordHaut = (p, x = p.S.x) => Relief.bords(p.mir * x, p.pat.paupieres).h;
// suivre un bord de paupière d'un bout à l'autre : k, le nom du drapeau ; de et a en mm, côté nez positif
const suivreBord = (k, bord, de, a, aide1, aide2) => aFaire("place", p => { const x = p.mir * (p.mes[k] ? a : de); return [x, bord(p, x), .9]; }, p => { if (Math.abs(p.S.y - bord(p)) < 1.5) { const x = p.mir * p.S.x; if (Math.abs(x - de) < .9 || (x - de) * (a - de) < 0) p.mes[k] = 1; if (p.mes[k] && ((x - a) * (a - de) > 0 || Math.abs(x - a) < .8)) p.mes[k + "Fin"] = 1; } return !!p.mes[k + "Fin"]; }, p => p.mes[k] ? aide2 : aide1);

// ---------------------------------------------------------------- l'endothélium
const ENDO = [
  { g: 0, t: "Rien de noir", dit: "Je vois l'endothélium : pas de zone noire." },
  { g: .1, t: "Quelques trous noirs", dit: "Je vois l'endothélium : quelques zones noires isolées, douze au plus." },
  { g: .42, t: "Plus de 12 trous, isolés", dit: "Je vois l'endothélium : plus de douze zones noires, isolées." },
  { g: 1.3, t: "Des trous qui se touchent", dit: "Je vois l'endothélium : des zones noires qui se touchent." },
];
const mosaiques = () => planche("mosaiques", { g: 40, loupe: true, x: -3.3, y: 0, z: -1.18, angle: -60, larg: 1, haut: 6, inten: .7, fond: .12 }, ENDO.map(e => ({ iris: "marron", graine: 14, guttata: e.g })));
const surEndo = [C.angle(55, 65, "Écarte la lampe vers 60°.", 0, [35, 70]), C.v("larg", .5, 2, "Ferme la fente à 1 mm environ.", [.2, 2]), C.v("inten", 60, 100, "Monte la lumière à 60 % au moins."), C.g(100, "Grossis à fond : 40 fois, et l'image est agrandie."), C.place(p => refletDe(p) * .9, 0, .3, "Reste au bord du reflet blanc de la lampe, du côté de la pupille."), C.prof(.3, .65, p => -p.S.prof > .65 ? "Un peu trop loin. Recule d'un cheveu." : "Avance d'un cheveu : le net passe sur la face arrière de la cornée.")];
const mosaique = i => ({ question: () => ({ titre: "La mosaïque ressemble à…", ordre: true, images: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 && i * j ? .5 : 0, choix: ENDO.map((e, j) => ({ t: e.t, img: mosaiques()[j], alt: "" })), explique: ["Un carrelage doré sans trou : c'est normal.", "Douze trous noirs au plus, loin les uns des autres.", "Plus de douze, sans se toucher.", "Ils se touchent par endroits."][i] }) });

// ---------------------------------------------------------------- les paupières
const PEAUX_L = [
  { t: "Saine", j: "Peau saine" },
  { t: "Bosse couleur peau", j: "Une bosse couleur peau, de 6 mm, sur la paupière du haut", b: [-3, 5, 3, 1], q: { titre: "Une bosse ferme, qui ne fait pas mal. Tu fais quoi ?", choix: [{ t: "Tu notes sa taille et sa place, et tu l'orientes si elle grossit ou gêne la vue" }, { t: "Tu appuies dessus pour la vider", si: "Elle est dure et profonde. Tu la notes, tu n'y touches pas." }, { t: "Tu l'envoies aux urgences", si: "Pas de douleur, pas de rougeur qui s'étend : rien ne presse." }], explique: "Si elle revient toujours au même endroit, tu l'orientes aussi." } },
  { t: "Bosse rouge à pointe", j: "Une bosse rouge à pointe claire, à la base d'un cil du bas", b: [2.5, 1.5, 1.9, -2], q: { titre: "Une bosse rouge, qui fait mal quand on la touche. Tu lui dis…", choix: [{ t: "« Pas de lentilles ni de maquillage, et n'y touchez pas. »" }, { t: "« Percez-la, ça ira plus vite. »", si: "On ne la perce jamais." }, { t: "« Ce n'est rien, gardez vos lentilles. »", si: "Pas de lentille tant que la paupière est malade." }], explique: "Si le rouge dépasse la paupière, ou s'il a de la fièvre, il voit un médecin le jour même." } },
];
const MEATS = ["Ouvert, contre l'œil", "Fermé", "Écarté de l'œil"], vueBord = { g: 16, angle: -40, larg: 14, haut: 14, inten: .55, diffuseur: true, fond: .12 };
const meats = () => planche("meats", { ...vueBord, g: 25, x: 7.4, y: -4.9, z: -3.6 }, [1, 2, 3].map(m => ({ iris: "marron", graine: 9, meats: [m, 1] })));
const glandes = () => planche("glandes", { ...vueBord, x: 0, y: -7.7, z: -3.4 }, [0, .7].map(b => ({ iris: "marron", graine: 9, meats: [1, 1], bouchons: b, regard: [0, 20], paupieres: [1, 1, 1.2, -2.4] })));
const PAUPIERES = [{ peau: 1, cils: 0, bas: 1, haut: 0, meat: 0 }, { peau: 2, cils: 1, bas: 0, haut: 1, meat: 0 }, { peau: 0, cils: 1, bas: 1, haut: 1, meat: 1 }, { peau: 0, cils: 0, bas: 1, haut: 0, meat: 2 }];
const paupieresDe = o => ({ bosse: PEAUX_L[o.peau].b || [0, 0, 1, 0], croutes: o.cils ? .85 : 0, bouchons: o.bas ? .7 : 0, bouchonsH: o.haut ? .6 : 0, meats: [o.meat + 1, 1] });
const phrasePaupieres = (o, faux) => { const q = { ...o, ...faux }; return `${PEAUX_L[q.peau].j}. ${q.cils ? "Croûtes à la base des cils" : "Cils propres"}. Glandes ${q.bas ? q.haut ? "bouchées en haut et en bas" : "bouchées en bas, ouvertes en haut" : q.haut ? "ouvertes en bas, bouchées en haut" : "ouvertes"}. Point lacrymal ${["ouvert et contre l'œil", "fermé", "écarté de l'œil"][q.meat]}.`; };
const feuillePaupieres = o => ({ titre: "Ce que tu as vu", rangs: [{ k: "peau", t: "La peau", choix: PEAUX_L.map(q => q.t), juste: o.peau }, { k: "cils", t: "Les cils", choix: ["Propres", "Croûtes à la base"], juste: o.cils }, { k: "haut", t: "Les glandes du haut", choix: ["Ouvertes", "Bouchées"], juste: o.haut }, { k: "bas", t: "Les glandes du bas", choix: ["Ouvertes", "Bouchées"], juste: o.bas }, { k: "meat", t: "Le point lacrymal du bas", choix: MEATS, juste: o.meat }], explique: "Une glande bouchée fait un petit dôme jaune, posé sur sa sortie." });
const conduiteBord = { question: { titre: "Il voudrait des lentilles. Avec ce bord de paupière, tu…", choix: [{ t: "Soignes d'abord les paupières, les lentilles viennent après" }, { t: "Poses des lentilles tout de suite", si: "Croûtes et bouchons saliraient les lentilles, et l'œil serait vite gêné." }, { t: "Refuses les lentilles pour toujours", si: "Quand le bord est calme, on peut reprendre." }], explique: "Compresses chaudes et massage des paupières, puis tu recontrôles avant toute lentille." } };
const conduiteMeat = { question: { titre: "Son œil pleure souvent. Quel lien avec ce que tu as vu ?", choix: [{ t: "Le point lacrymal ne touche plus l'œil, les larmes débordent" }, { t: "Les glandes fabriquent trop de larmes", si: "Ces glandes donnent de l'huile. Les larmes viennent d'ailleurs." }, { t: "Aucun lien", si: "C'est par ce petit trou que les larmes s'en vont." }], explique: "Tu le notes, et tu l'orientes s'il est gêné." } };
// les noms posés sur le bord : les glandes côté oeil, les cils côté peau ; tout au bout, le point lacrymal seul
const legendesBord = haut => p => { const b = haut ? bordHaut : bordBas, s = haut ? 1 : -1, x = p.S.x, c = p.mir * (haut ? 7.9 : 7.4); return Math.abs(p.S.y - b(p)) > 3 ? [] : Math.abs(x - c) < 2.6 ? [{ x: c, y: b(p, c) + s * .35, t: "point lacrymal", l: 6, dy: s * 34, cote: p.mir > 0 ? "g" : "d" }] : [{ x: x + 1, y: b(p, x + 1) + s * .7, t: "glandes", l: 10, dy: s * 32, cote: "g" }, { x: x - 1, y: b(p, x - 1) + s * 2, t: "cils", l: 14, dy: s * -26, cote: "d" }]; };

// ---------------------------------------------------------------- sous la paupière du haut
const ZT = ["Au milieu", "Côté nez", "Côté tempe", "Près des cils", "Près du pli"], zt = i => ZT[i].toLowerCase(), RT = [0, .25, .5, .75, 1];
const tarses = () => planche("tarses", { g: 16, x: 0, y: 5.1, z: -1.2, larg: 14, haut: 14, angle: -40, inten: .5, diffuseur: true, fond: .12 }, RT.map(r => ({ iris: "marron", graine: 9, ...retournee, zones: { r: [r, r, r, r, r], p: [0, 0, 0, 0, 0] } })));
// une zone à part, le reste à 1 de rougeur et sans relief
const zonee = (z, r, g) => ({ papilles: PAP[g], zones: { r: [0, 1, 2, 3, 4].map(i => i === z ? RT[r] : RT[1]), p: [0, 1, 2, 3, 4].map(i => i === z && g ? 1 : 0) } });
const ROUGES_T = ["Rose pâle, avec de fins vaisseaux : c'est normal.", "Un peu plus rose, et on suit encore chaque vaisseau.", "Rouge clair, les vaisseaux s'estompent.", "Rouge, on voit à peine les vaisseaux.", "Rouge vif partout."], RELIEFS_T = ["Lisse comme du satin : c'est normal.", "Un grain très fin, à noter.", "Des grains sous 0,3 mm : on revoit l'entretien et le port des lentilles.", "Des grains de 0,3 à 1 mm : on arrête les lentilles et on oriente.", "Des pavés de 1 mm ou plus : on arrête les lentilles et on oriente."];
const nomsZones = p => [[0, 5, 0], [8.1, 4.5, 1], [-8.1, 4.5, 2], [2.6, 7.7, 3], [-2.6, 2.4, 4]].map(([x, y, i]) => ({ x: p.mir * x, y, t: zt(i), l: [10, 4, 4, 16, 16][i], dy: [-18, 8, -4, -30, 26][i], cote: p.mir * [1, -1, 1, 1, -1][i] > 0 ? "d" : "g" }));
const retourne = [C.regard("b", "Dis-lui de regarder en bas : dans <b>Patient</b>, la flèche du bas."), C.geste("retourner", p => !!p.pat.tarse, "Sous « Paupière du haut », touche « Retourner »."), doux.diffus, doux.large, doux.haute, doux.lumiere, C.g(10, "Grossis à 10 ou 16 fois.", 16), C.net("paupière", "Fais le net sur la surface rose.")];
const papillesB = () => planche("papillesB", { g: 16, x: 0, y: 5.1, z: -1.2, larg: 14, haut: 14, angle: -40, inten: 1, filtre: "bleu", jaune: true, fond: .12 }, PAP.map(v => ({ iris: "marron", graine: 9, papilles: v, fluo: 1, ...retournee })));
const remettre = { muet: true, tab: "patient", criteres: [C.regard("h", "Remets la paupière en place : « Regardez en haut », et elle se retourne seule.")] };

// ---------------------------------------------------------------- sous la paupière du bas
const RB = [.03, .25, .5, .75, 1], GB = [0, .22, .42, .65, .95], vueBas = { g: 16, x: 0, y: -8.3, z: -2.95, larg: 14, haut: 14, angle: -40, inten: .5, diffuseur: true, fond: .12 }, basse = { iris: "marron", graine: 9, meats: [1, 1], tarseB: 1, paupieres: [1, 1, 1.2, -1.2], regard: [0, 20] };
const rougesB = () => planche("rougesB", vueBas, RB.map(r => ({ ...basse, basT: [r, r, 0, 0] }))), grainsB = () => planche("grainsB", vueBas, GB.map(g => ({ ...basse, basT: [.35, .35, g, 0] })));
const coins = () => planche("coins", { ...vueBas, x: 11, y: -2.2, z: -9.1 }, [0, 1].map(m => ({ ...basse, basT: [.25, .25, 0, 0], mucus: m })));
// ce qu'on y trouve en relief : v, comment ça se voit ; b, son dessin (rougeur nez, rougeur tempe, note du relief) ; e, l'explication ; j, les mots du jury ; q, la question de conduite
const NATURES = [
  { t: "Rien", v: "Lisse", b: (n, t) => [n, t, 0, 0], j: () => "Relief 0" },
  { t: "Papilles", v: "Grains rouges", b: (n, t, g) => [n, t, g, 0], e: "Des grains rouges serrés, chacun avec son vaisseau au milieu : des papilles.", j: g => `Papilles, relief ${g}`, q: { titre: "Il porte des lentilles souples et ça le gratte. Tu fais quoi ?", choix: [{ t: "On arrête les lentilles, et tu l'orientes" }, { t: "Tu changes seulement son produit d'entretien", si: "À ce stade, ça ne suffit pas." }, { t: "Tu lui conseilles un collyre", si: "Tu ne sais pas encore d'où ça vient. L'avis vient d'abord." }], explique: "Relief 3 : arrêt des lentilles et avis médical. À 1 ou 2, tu revois l'entretien et le port." } },
  { t: "Follicules", v: "Dômes pâles", b: (n, t) => [n, t, 0, .6], e: "Des dômes pâles, séparés, avec les vaisseaux autour : des follicules.", j: () => "Follicules", q: { titre: "Cet œil coule depuis trois jours, et l'autre commence. Tu fais quoi ?", choix: [{ t: "Plus de lentilles, tu l'orientes, et tu désinfectes la lampe et tes mains" }, { t: "Il remet ses lentilles demain, si ça va mieux", si: "Celles qu'il portait se jettent, avec l'étui." }, { t: "Rien de spécial, ça passe tout seul", si: "Ça peut être contagieux, pour lui et pour les patients suivants." }], explique: "Des follicules et un œil qui coule font penser à un virus, présent dans les larmes au moins deux semaines. Le diagnostic revient au médecin." } },
  { t: "Kyste", v: "Une bulle claire", b: (n, t) => [n, t, 0, 0], e: "Une seule bulle claire, à bord net, côté tempe : un petit kyste.", j: () => "Un petit kyste clair côté tempe", q: { titre: "Il ne le sentait pas. Tu fais quoi ?", choix: [{ t: "Tu notes sa place et sa taille" }, { t: "Tu le perces avec une aiguille", si: "On ne perce jamais." }, { t: "Tu l'envoies aux urgences", si: "Pas de douleur, pas de rougeur : rien ne presse." }], explique: "S'il grossit ou s'il le gêne, tu l'orientes." } },
];
const natures = () => planche("natures", vueBas, NATURES.map((n, i) => ({ ...basse, basT: n.b(...(i === 1 ? [.6, .6] : i === 2 ? [.5, .5] : [.25, .25]), .65), kysteB: i === 3 ? [-1.5, 2.4, .6] : [0, 0, 0] })));
// n, t : la rougeur côté nez et côté tempe ; q : ce qui est en relief ; g : la note des papilles ; m : du mucus sur la caroncule
const BASSES = [{ n: 1, t: 3, q: 1, g: 3, m: 1 }, { n: 3, t: 1, q: 1, g: 3, m: 0 }, { n: 2, t: 2, q: 2, g: 0, m: 1 }, { n: 1, t: 1, q: 3, g: 0, m: 0 }];
const phraseBas = o => `Rougeur ${o.n === o.t ? `${o.n} des deux côtés` : `${o.n} côté nez, ${o.t} côté tempe`}. ${NATURES[o.q].j(o.g)}. ${o.m ? "Du mucus sur la caroncule" : "Caroncule propre"}.`;
const moities = p => [1, -1].map(s => ({ x: p.mir * s * 4.6, y: -7.6, t: s > 0 ? "côté nez" : "côté tempe", l: 4, dy: 44, cote: p.mir * s > 0 ? "d" : "g" }));
const retourneBas = [C.regard("h", "Dis-lui de regarder en haut : dans <b>Patient</b>, la flèche du haut."), C.geste("retournerB", p => !!p.pat.tarseB, "Sous « Paupière du bas », touche « Retourner »."), doux.diffus, doux.large, doux.haute, doux.lumiere, C.g(10, "Grossis à 10 fois.", 16), C.net("paupière", "Fais le net sur la surface rose.")];
const remettreBas = { muet: true, tab: "patient", criteres: [C.geste("retournerB", p => !p.pat.tarseB, "Lâche la paupière du bas : touche encore « Retourner ».")] };

// ---------------------------------------------------------------- le blanc de l'oeil
const COTES = [
  { k: "nez", t: "Côté nez", l: "côté nez", ou: [8.3, 0], vers: p => p.mir > 0 ? "g" : "t", aide: "Pour dégager le côté nez, il regarde vers sa tempe." },
  { k: "tempe", t: "Côté tempe", l: "côté tempe", ou: [-8.3, 0], vers: p => p.mir > 0 ? "t" : "g", aide: "Pour dégager le côté tempe, il regarde vers son nez." },
  { k: "haut", t: "En haut", l: "en haut", ou: [0, 8.4], vers: () => "b", geste: C.geste("lever", p => p.main === "haut", "Lève sa paupière du haut."), aide: "Pour le haut, il regarde en bas." },
  { k: "bas", t: "En bas", l: "en bas", ou: [0, -8.4], vers: () => "h", geste: C.geste("tirer", p => p.main === "bas", "Baisse sa paupière du bas."), aide: "Pour le bas, il regarde en haut." },
];
const regardVers = c => ({ sur: "regard", tab: "patient", get vaut() { return c.vers(poste); }, ok: p => p.regardK === c.vers(p), aide: `${c.aide} C'est dans <b>Patient</b>.` });
const versCote = (c, dit, plus) => ({ dit, muet: true, tab: "patient", criteres: [regardVers(c), ...(c.geste ? [c.geste] : []), surLOeil(...c.ou, 1.3, "Glisse l'image jusqu'au blanc de l'œil."), C.net("blanc de l'œil", "Fais le net sur le blanc.")], ...plus });
const yeuxRouges = (n, t, h, b) => ({ rouC: [n, t, h, b].map(g => ROUGE[g]), rouL: [n, t, h, b].map(g => ROUGE[Math.min(g, 3)]) });
const etEntre = a => a.length > 1 ? a.slice(0, -1).join(", ") + " et " + a[a.length - 1] : a[0];
const phraseBlanc = l => [...new Set(l)].sort((a, b) => b - a).map((v, i) => `${i ? "" : "Rougeur "}${v} ${etEntre(COTES.filter((c, j) => l[j] === v).map(c => c.l))}`).join(", ") + ".";
// un côté en deux temps : tout le côté à 10 fois, puis le bord de la cornée à 16 fois
const enDeuxTemps = (c, dit, plus) => { const k = "loin_" + c.k, loin = p => !p.mes[k], ou = p => loin(p) ? c.ou : c.ou.map(v => v * .8), gros = "Maintenant grossis à 16 fois, pour le bord de la cornée."; return { dit, muet: true, faire: p => { p.mes[k] = 0; }, criteres: [
  regardVers(c), ...(c.geste ? [c.geste] : []),
  { sur: "g", g: p => loin(p) ? 10 : 16, ok: p => loin(p) ? entre(p, p.S.g, 10, 10, [6, 10]) : entre(p, p.S.g, 16, 16, [16, 25]), aide: p => loin(p) ? "À 10 fois d'abord, pour voir tout ce côté." : gros },
  { sur: "place", but: p => [...p.surOeil(...ou(p)), loin(p) ? 1.3 : 1], ok: p => { const [x, y] = p.surOeil(...ou(p)); return Math.hypot(p.S.x - x, p.S.y - y) < (loin(p) ? 1.3 : 1); }, aide: p => loin(p) ? "Glisse l'image jusqu'au blanc de l'œil." : "Glisse tout contre la cornée." },
  C.net("blanc de l'œil", "Fais le net sur le blanc."),
  { sur: "g", g: 16, ok: p => !loin(p) || !(p.mes[k] = 1), aide: gros },
], ...plus }; };
// ce qui se note en plus de la rougeur : o, le dessin ; v, le cadrage de sa petite image ; e, l'explication ; j, les mots du jury
const ANOTER = [
  { t: "Rien", o: {}, e: "Rien d'autre à noter.", j: "" },
  { t: "Pinguécula", o: { blanc: [{ t: "pinguecula", x: 7.75, y: 0 }] }, v: { x: 7.3, y: -.6, z: -3.75 }, e: "Le petit coussin jaune qui s'arrête au bord de la cornée est une pinguécula. Elle n'interdit pas les lentilles.", j: " Une pinguécula côté nez." },
  { t: "Plis", o: { plisB: [0, 1] }, v: { g: 25, x: -7.8, y: -2.6, z: -4.45 }, e: "Les plis fins, le long de la paupière du bas, se voient souvent sur un œil sec.", j: " Des plis le long de la paupière du bas, côté tempe." },
  { t: "Gonflement", o: { chemose: 1 }, v: { x: 7.3, y: -1.2, z: -3.75 }, e: "", j: "" },
  { t: "Ptérygion", o: { blanc: [{ t: "pterygion", cote: 1, avance: 2.2 }] }, v: { x: 6.6, y: 0, z: -3.3 }, e: "L'aile rose qui passe sur la cornée est un ptérygion. Tu mesures de combien il avance, et tu l'orientes s'il grandit ou s'approche de la pupille.", j: " Un ptérygion côté nez, qui passe sur la cornée." },
], anoter = () => poste.vignettes("anoter", ANOTER.slice(1).map(a => [{ ...vueBlanc, ...a.v }, { iris: "noisette", graine: 19, peau: "medium", meats: [1, 1], ...a.o }]), 300);
// l, les quatre notes, dans l'ordre de COTES ; a, ce qu'il y a à noter en plus
const BLANCS = [{ l: [3, 1, 0, 1], a: 2 }, { l: [1, 3, 0, 0], a: 1 }, { l: [2, 1, 3, 0], a: 4 }, { l: [1, 1, 0, 3], a: 1 }, { l: [1, 3, 0, 1], a: 0 }], MOTS_R = ["Blanc, un ou deux vaisseaux pâles.", "Encore blanc, une dizaine de vaisseaux fins.", "Des vaisseaux plus gros, qui touchent le bord de la cornée.", "Un réseau serré sur un fond rose.", "Rouge partout."];
const noteCote = (i, g, plus = "") => ({ question: () => parGrade(`${COTES[i].t}, la rougeur ressemble à…`, g, rouges(), MOTS_R[g] + plus) });

// la caroncule et son repli, nommés tant qu'on regarde de loin
const caroncule = p => p.mes.loin_nez ? [] : [{ x: p.mir * 12.3, y: -1.2, t: "caroncule", l: 10, dy: 50, cote: p.mir > 0 ? "g" : "d" }, { x: p.mir * 11.05, y: -.7, t: "repli", cote: p.mir > 0 ? "g" : "d", l: 18, dy: -50 }];

// ---------------------------------------------------------------- le tour du limbe
const limbes = () => planche("limbes", { g: 25, x: 5.9, y: 0, z: -2.2, angle: 30, larg: 14, haut: 14, inten: .5, diffuseur: true, fond: .12 }, ROUGE.map(r => ({ iris: "noisette", graine: 19, peau: "medium", rougeur: .5, rougeurL: r })));
const LIMBES = ["Le bord est net et blanc.", "Une frange fine, par endroits.", "Une frange rose tout le long.", "Une bande rose de près d'un millimètre.", "Une bande rouge, large de plus d'un millimètre."];
const SECTEURS = [{ t: "En haut", l: "en haut", a: Math.PI / 2, i: 2, ou: [0, 5.2] }, { t: "Côté nez", l: "côté nez", a: 0, i: 0, ou: [5.2, 0] }, { t: "En bas", l: "en bas", a: -Math.PI / 2, i: 3, ou: [0, -5.2] }, { t: "Côté tempe", l: "côté tempe", a: Math.PI, i: 1, ou: [-5.2, 0] }];
const AVANCE = [{ t: "Moins de 1 mm", l: "de moins de 1 mm" }, { t: "De 1 à 1,5 mm", l: "de 1 à 1,5 mm" }, { t: "De 1,5 à 2 mm", l: "de 1,5 à 2 mm" }, { t: "Plus de 2 mm", l: "de plus de 2 mm" }];
const vaisseaux = (s, mm_) => ({ neo: 1.3, neoS: [SECTEURS[s].a, .5, mm_], rouL: [0, 1, 2, 3].map(i => i === SECTEURS[s].i ? ROUGE[2] : ROUGE[0]), rouC: [.6, .6, .5, .5] });
const reglesLimbe = [C.g(25, "Grossis à 25 fois.", 40), C.v("larg", 2, 2, "Ferme la fente à 2 mm.", [1, 4]), C.v("haut", 7, 10, "Donne-lui 7 à 10 mm de haut.", [5, 14]), C.v("inten", 30, 50, "Baisse la lumière, entre 30 et 50 %.", [20, 75]), C.angle(35, 50, "Écarte la lampe vers 45°.", 0, [30, 60])];
// trois bords de cornée : des vaisseaux qui entrent, des vaisseaux vidés de leur sang, un bord normal
const bordsC = () => planche("bordsC", { g: 40, x: -5.1, y: 0, z: -2.4, angle: -45, larg: 2, haut: 8, inten: .45, fond: .12 }, [{ neo: 1.3, neoS: [Math.PI, .5, 1.75], rouL: [.2, 1.6, .2, .2] }, { neo: 1.3, neoS: [Math.PI, .5, 1.75], fantome: 1, rouL: [.2, .2, .2, .2] }, { rouL: [.85, .85, .85, .85] }].map(o => ({ iris: "noisette", graine: 9, meats: [1, 1], rouC: [.5, .5, .5, .5], ...o })));
// une règle de 2 mm posée sur la cornée, à côté des vaisseaux : un trait tous les millimètres
const regle2 = s => p => { const a = SECTEURS[s].a + (s % 2 ? .5 : .42), f = r => p.surOeil(r * Math.cos(a), r * Math.sin(a)), ici = s % 2 ? { tx: 0, ty: -12 } : { tx: 9, ty: 5, a: "start" }; return [[5.9, 4.9, "1"], [4.9, 3.9, "2 mm"]].map(([u, v, t]) => { const [x, y] = f(u), [X, Y] = f(v); return { x, y, x2: X, y2: Y, t, ...ici }; }); };

// ---------------------------------------------------------------- la cornée en S
const bloc = [C.v("larg", 1, 2, "Ferme la fente entre 1 et 2 mm.", [1, 3]), C.v("haut", 7, 10, "Donne-lui 7 à 10 mm de haut.", [2, 14]), C.g(25, "Grossis à 25 fois.", 25, [16, 40]), C.v("inten", 65, 100, "Monte la lumière à 65 % au moins.", [50, 100])], cote45 = C.angle(35, 50, "Écarte la lampe vers 45°.", 0, [30, 60]);
const COINS = [{ t: "En haut, côté nez", l: "en haut côté nez", x: 1, y: 1 }, { t: "En haut, côté tempe", l: "en haut côté tempe", x: -1, y: 1 }, { t: "En bas, côté nez", l: "en bas côté nez", x: 1, y: -1 }, { t: "En bas, côté tempe", l: "en bas côté tempe", x: -1, y: -1 }];
const TIERS = ["dans le tiers avant", "au milieu de l'épaisseur", "dans le tiers arrière"], BORDS = ["à bord net", "à bord flou"];
// une tache : son coin, sa profondeur (0 à 2), son bord (0 net, 1 flou)
const tachee = o => { const c = COINS[o.coin], x = c.x * o.x, y = c.y * o.y; return { cornee: [{ t: o.bord ? "floue" : "nette", x, y, r: o.bord ? .42 : .45 }], calP: [[.03, .06, .16, .28], PROF[1].p, [.70, .80, .94, 1.1]][o.prof], tache: [x, y] }; };
const phraseTache = (o, faux) => { const q = { ...o, ...faux }; return `Une petite tache blanche ${BORDS[q.bord]}, ${COINS[q.coin].l}, ${TIERS[q.prof]}.`; };
// au parallélépipède, on dit la place et le bord ; la couche attend la coupe
const phraseVue = (o, faux) => { const q = { ...o, ...faux }; return `Une petite tache blanche ${BORDS[q.bord]}, ${COINS[q.coin].l}. Il faudrait une coupe pour dire dans quelle couche.`; };
// les trois couches, nommées sur la tranche ; ses trois tiers, en réponses
const couchesL = p => { const c = Geo.coupe(p.lampe.reg, .5, p.pat, p.lampe.pup), s = p.S.angle < 0 ? 1 : -1, d = s > 0 ? "d" : "g", g = s > 0 ? "g" : "d"; return [{ f: 1, x: c.avant, y: 1, t: "épithélium", cote: g, l: 24, dy: -24 }, { f: 1, x: (c.avant + c.arriere) / 2, y: 0, t: "stroma", cote: d, l: 40, dy: -10 }, { f: 1, x: c.arriere, y: -1, t: "endothélium", cote: d, l: 24, dy: 24 }]; };
const TIERS_T = [{ t: "Dans le tiers avant" }, { t: "Au milieu" }, { t: "Dans le tiers arrière" }], TIERS_E = ["Elle touche presque la première ligne, celle des larmes et de l'épithélium.", "Elle est dans le gris du stroma, loin des deux lignes.", "Elle touche presque la dernière ligne, la plus loin de la lampe."];
const enCoupe = g => [C.v("larg", .02, .15, "Ferme la fente à 0,1 mm environ.", [.02, .3]), C.angle(45, 65, "Écarte la lampe entre 45 et 60°.", 0, [45, 75]), C.v("inten", 95, 100, "Mets toute la lumière.", [85, 100]), C.g(g, `Grossis à ${g} fois.`, 40, [25, 100]), C.net("cornée", "Garde le net sur la cornée.")];

// ---------------------------------------------------------------- le rebond de la lumière
const rebonds = () => planche("rebonds", { g: 6, x: 0, y: 0, z: 0, angle: -50, larg: 1.5, haut: 8, decale: -5.2, inten: 1, fond: .012 }, [{}, { cornee: [{ t: "infiltrat", x: .4, y: -.4, r: 1.3, f: .6 }] }].map(o => ({ iris: "marron", graine: 17, ...o })));
const auMax = [C.bascule("sombre", true, "Éteins la pièce."), C.v("inten", 90, 100, "Mets la lumière au maximum."), C.angle(60, 70, "Écarte la lampe à 60° au moins, du côté de la tempe.", -1, [55, 80])];
// focalisé : on va poser la fente sur le bord de la cornée, sans toucher au Centrage. La pupille reste dans le noir
const focalise = [auMax[0], C.g(6, "Dézoome à 6 fois, pour voir toute la cornée.", 6, [6, 10]), ...auMax.slice(1), C.v("larg", 3, 4, "Élargis la fente à 3 ou 4 mm.", [2, 6]), C.v("haut", 7, 10, "Donne-lui 7 à 10 mm de haut.", [5, 14]), C.decale(0, .5, "Dans <b>Lumière</b>, remets la fente au milieu, avec <b>Centrage</b>."), { sur: "place", but: () => [-6.4, 0, .7], ok: p => p.S.x < 0 && p.lampe.scl > .05 && p.lampe.entre < (p.aideOui ? .1 : .3), aide: "Glisse l'image vers la tempe : la fente doit tomber sur le bord de la cornée. Tout le tour s'allume." }];
// défocalisé : on regarde la cornée, et la lumière reste sur son bord grâce au Centrage
const defocalise = (x, y, ou) => [...auMax, C.v("larg", 2, 2, "Ferme la fente à 2 mm.", [1, 3]), C.place(x, y, x || y ? .9 : 1.5, ou), C.limbe("Dans <b>Lumière</b>, avec <b>Centrage</b>, renvoie la fente sur le bord de la cornée : le tour se rallume."), C.g(16, "Grossis à 16 fois.", 25, [16, 40]), C.net("cornée", "Fais le net sur la cornée : c'est elle que tu regardes.")];

// ---------------------------------------------------------------- reconnaître les éclairages
// n, son nom ; s, ses réglages ; e, à quoi on le reconnaît ; non, pourquoi ce n'est pas lui ; f, ceux avec qui on le confond
const montre = s => ({ axe: 90, decale: 0, filtre: "blanc", jaune: false, diffuseur: false, sombre: false, x: 0, y: 0, ...s }), enBleu = { larg: 14, haut: 14, angle: -40, inten: 100, filtre: "bleu", jaune: true };
const MONTRES = [
  { n: "Éclairage diffus", s: { g: 10, prof: -.3, larg: 14, haut: 14, angle: -40, inten: 50, diffuseur: true }, e: "Tout l'œil est éclairé, en lumière douce. Il sert à chercher, de loin.", non: "En diffus, tout l'œil serait éclairé.", f: [1, 4, 6] },
  { n: "Parallélépipède", s: { g: 16, x: -1.6, prof: -.2, larg: 1.5, haut: 8, angle: -45, inten: 75 }, e: "Un bloc de cornée, large de 1 à 2 mm : sa face avant et, sur le côté, son épaisseur.", non: "Au parallélépipède, tu verrais un bloc de cornée, large de 1 à 2 mm.", f: [2, 3, 5] },
  { n: "Coupe optique", s: { g: 16, x: -1.6, prof: -.2, larg: .1, haut: 8, angle: -55, inten: 100 }, e: "Une tranche très fine : elle donne la profondeur.", non: "En coupe, la lumière serait une tranche très fine.", f: [1, 3, 5] },
  { n: "Réflexion spéculaire", s: { g: 40, x: -3.6, prof: -.45, larg: 1, haut: 4, angle: -60, inten: 70 }, e: "Au bord du reflet blanc, le carrelage doré : c'est l'endothélium.", non: "En réflexion spéculaire, tu serais au bord du reflet blanc de la lampe.", f: [1, 2, 5] },
  { n: "Rebond, ou diffusion sclérale", s: { g: 6, prof: 0, larg: 2, haut: 8, angle: -60, inten: 100, decale: -5.25, sombre: true }, e: "La fente tombe sur le bord de la cornée, et tout le tour s'allume.", non: "Au rebond, tout le tour de la cornée s'allumerait, dans une pièce éteinte.", f: [5, 0, 3] },
  { n: "Rétro-éclairage sur l'iris", s: { g: 40, x: 2.6, prof: -.1, larg: 2, haut: 7, angle: -45, inten: 90, decale: -2.5 }, e: "La lumière tombe sur l'iris, et l'iris éclaire la cornée par derrière.", non: "En rétro-éclairage, la lumière tomberait sur l'iris, derrière la cornée que tu regardes.", f: [1, 4, 3] },
  { n: "Bleu et fluorescéine", s: { g: 16, prof: -.3, ...enBleu }, e: "Le vert montre les larmes et les cellules abîmées.", non: "En bleu, les larmes brilleraient en vert.", f: [0, 4, 3] },
];
const nommer1 = (i, titre) => ({ faire: p => { p.fluoT = i === 6 ? p.vie.t - 75 : null; p.pat.fluo = 0; }, poser: montre(MONTRES[i].s), question: { titre, choix: [i, ...MONTRES[i].f].map((j, k) => ({ t: MONTRES[j].n, si: k ? MONTRES[j].non : undefined })), explique: MONTRES[i].e } });
// ce qu'on trouve et dans quelle couche : m, l'éclairage ; o, le dessin ; s, les réglages ; t, la bonne réponse ; faux, les autres (la première se trompe de couche)
const TROUVES = [
  { m: 6, o: { cornee: [{ t: "points", x: 0, y: -.4, rx: 6.5, ry: 5.5, n: 90, voile: 0 }] }, s: MONTRES[6].s, t: "Des points verts, dans l'épithélium", faux: [["Des points verts, dans l'endothélium", "Le colorant s'accroche à l'avant de la cornée."], ["Des microkystes, dans l'épithélium", "Un microkyste se cherche à contre-jour de l'iris."], ["Une taie, dans le stroma", "Une taie est une tache blanche, en lumière blanche."]], e: "Le colorant s'accroche aux cellules abîmées, tout à l'avant de la cornée." },
  { m: 1, o: { cone: [-1.3, 0, 1.15, 0], coneA: [0, 1, 0] }, s: { g: 25, x: -1.2, prof: -.4, larg: 2, haut: 8, angle: -45, inten: 90 }, t: "Des stries, à l'arrière du stroma", faux: [["Des stries, dans l'épithélium", "Elles sont dans l'épaisseur de la cornée, vers l'arrière."], ["Des plis, dans la membrane de Descemet", "Les plis sont sombres. Ces lignes sont blanches et fines."], ["Des vaisseaux, dans le stroma", "Un vaisseau serait rouge, et partirait du bord."]], e: "Des lignes blanches, fines, verticales : la cornée a gonflé de 5 % environ." },
  { m: 1, o: { plis: .8 }, s: { g: 25, x: -1.2, prof: -.4, larg: 2, haut: 8, angle: -45, inten: 90 }, t: "Des plis, dans la membrane de Descemet", faux: [["Des plis, dans l'épithélium", "Ils sont au fond de la cornée, contre l'endothélium."], ["Des stries, à l'arrière du stroma", "Les stries sont blanches et fines. Ces lignes sont sombres."], ["Des rayures, dans l'épithélium", "Une rayure de surface se voit en vert, avec le colorant."]], e: "Des lignes sombres, tout au fond : la cornée a gonflé de 8 % ou plus." },
  { m: 5, o: { micro: .8 }, s: { g: 100, x: 2.4, prof: -.05, larg: 2, haut: 7, angle: -45, inten: 90, decale: -2.25 }, t: "Des microkystes, dans l'épithélium", faux: [["Des microkystes, dans l'endothélium", "Ils naissent au fond de l'épithélium et remontent vers la surface."], ["Des points verts, dans l'épithélium", "Il n'y a pas de colorant ici."], ["Des zones noires, dans l'endothélium", "Elles se voient dans le carrelage doré, au bord du reflet."]], e: "De petites bulles, visibles à contre-jour de l'iris. La cornée a longtemps manqué d'oxygène." },
  { m: 3, o: { guttata: .42 }, s: { g: 100, x: -3.51, prof: -.45, larg: 1, haut: 6, angle: -60, inten: 70 }, t: "Des zones noires, dans l'endothélium", faux: [["Des zones noires, dans l'épithélium", "Ce carrelage est la dernière couche de la cornée."], ["Des microkystes, dans l'épithélium", "Un microkyste se cherche à contre-jour de l'iris."], ["Des débris, dans les larmes", "Un débris bouge au clignement. Ces trous restent en place."]], e: "Des trous dans le carrelage : ils passent après des lentilles, ils restent chez une personne âgée." },
];
// une tache vue en coupe : sa profondeur se lit dans la tranche
const enTranche = (c, prof) => { const o = tachee({ coin: c, x: 1.4, y: .9, prof, bord: 0 }), [x, y] = o.tache, t = i => `Une tache blanche, ${["à l'avant", "au milieu", "à l'arrière"][i]} du stroma`; return { m: 2, o, s: { g: 40, x, y, prof: -.2, larg: .1, haut: 8, angle: -55, inten: 100 }, t: t(prof), faux: [[t(2 - prof), "La tranche se lit depuis la lampe : la première ligne est l'avant."], ["Une tache blanche, dans la chambre antérieure", "La chambre est le noir, après la tranche."], ["Des stries, à l'arrière du stroma", "Une strie serait une ligne fine. Ici, c'est une tache."]], e: TIERS_E[prof] }; };
const trouver1 = (q, Q, titre) => ({ faire: p => p.oeil({ ...Q, ...q.o, ...(q.m === 6 ? { fluoT: p.vie.t - 75 } : {}) }), poser: montre(q.s), question: { titre, choix: [{ t: q.t }, ...q.faux.map(([t, si]) => ({ t, si }))], explique: q.e } });
// de très près, une bulle au bord de la lumière : le microkyste retourne le fond, la vacuole le montre à l'endroit
const bulles = () => poste.vignettes("bulles", [{ x: 2.769, y: .57, z: -.58, micro: .8 }, { x: 2.781, y: .672, z: -.59, vacuoles: 1 }].map(({ x, y, z, ...o }) => [{ g: 40, loupe: 24, x, y, z, angle: -45, larg: 2, haut: 7, decale: -2.36, inten: .9, fond: .12 }, { iris: "bleu", peau: "claire", graine: 9, meats: [1, 1], ...o }]), 300);

// ---------------------------------------------------------------- la fluorescéine
const lumiereBleue = [C.filtre("bleu", "Dans <b>Lumière</b>, passe au bleu."), C.bascule("jaune", true, "Ajoute le filtre jaune : le vert ressort."), C.bascule("diffuseur", false, "Enlève le diffuseur."), C.v("inten", 90, 100, "Mets la lumière au maximum."), C.v("larg", 8, 14, "Ouvre la fente en grand."), C.v("haut", 10, 14, "Ouvre aussi la hauteur."), C.g(16, "Grossis à 16 fois.", 16, [10, 25])];
const OU_B = [{ t: "Aucun", l: "Rien sur le blanc de l'œil", v: [0, 0] }, { t: "Oui, côté nez", l: "Des points aussi sur le blanc, côté nez", v: [.35, 0] }, { t: "Oui, côté tempe", l: "Des points aussi sur le blanc, côté tempe", v: [0, .35] }, { t: "Oui, des deux côtés", l: "Des points aussi sur le blanc, des deux côtés", v: [.35, .35] }];
const NB = ["Aucun point vert", "Quelques points verts", "Des points verts", "De très nombreux points verts", "Des points verts qui se touchent"], OU_C = { cotes: "à 3 h et à 9 h", bas: "en bas", haut: "en haut", partout: "sur toute la cornée" };
const phraseFluo = (o, faux) => { const q = { ...o, ...faux }; return `${NB[q.g]} ${OU_C[q.z]}, grade ${q.g}. ${OU_B[q.b].l}.`; };
const colore = o => ({ cornee: ZONES[o.z].l(PIQ[o.g]), piqB: OU_B[o.b].v, rouC: [o.b & 1 ? 1.3 : .6, o.b & 2 ? 1.3 : .6, .4, .4], rouL: [.4, .4, .4, .4] });
// trois clignements, puis on compte : le chronomètre repart à chaque fois
const troisFois = p => { ouvreOeil(p); for (const t of [560, 1120]) setTimeout(() => { if (p.etape && p.etape.chrono) p.vie.cligner(); }, t); };
const compteUn = (dit, plus) => { const [a, b] = butMesure(0, dit, { surBouton: troisFois, ...plus }); return [a, b]; };
// trois cornées en bleu : la bande du bas, des points partout, des rayures
const formesB = () => planche("formesB", { ...bleue, g: 10 }, [ZONES.bas.l(110), [{ t: "couronne", n: 170 }], [{ t: "rayures", x: .4, y: 1.4, n: 7 }]].map(cornee => ({ iris: "marron", graine: 5, meats: [1, 1], fluo: 1, cornee })));
const FORMES = ["Une bande en bas", "Des points partout", "Des rayures"];
const forme = (titre, i, explique) => ({ question: () => ({ titre, ordre: true, images: true, juste: i, choix: FORMES.map((t, j) => ({ t, img: formesB()[j], alt: "" })), explique }) });
const feuilleBleue = o => ({ titre: "En bleu", planche: piques, rangs: [{ k: "fz", t: "Où, sur la cornée", choix: Object.values(ZONES).map(v => v.t), juste: Object.keys(ZONES).indexOf(o.z) }, { k: "fg", t: "Combien, de 0 à 4", choix: NOTES, juste: o.g, note: true }, { k: "fb", t: "Des points sur le blanc", choix: OU_B.map(b => b.t), juste: o.b }], explique: `${phraseFluo(o)} Un grade d'écart est accepté.` });
const lireBleu = o => [
  { question: { titre: "Sur la cornée, les points verts sont…", choix: Object.values(ZONES).map(v => ({ t: v.t })), ordre: true, juste: Object.keys(ZONES).indexOf(o.z), explique: "Note toujours l'endroit : il dit où chercher la cause." } },
  { question: () => parGrade("Et leur nombre ? Compare.", o.g, piques(), ["", "Quelques points, bien séparés.", "On peut encore les compter.", "On ne peut plus les compter.", "Ils se touchent et forment des plages."][o.g]) },
  versCote(COTES[1], "Le blanc de l'œil aussi se regarde en bleu, des deux côtés."), { ...versCote(COTES[0], "Puis l'autre côté."), bouton: "Je réponds" },
  { question: { titre: "Des points verts sur le blanc de l'œil ?", ordre: true, juste: o.b, choix: OU_B.map(b => ({ t: b.t })), explique: o.b ? "Ils restent en place au clignement. Une flaque dans un pli, elle, s'en va." : "Du vert qui s'en va au clignement est une flaque de larmes dans un pli." } },
];

const LICENCE = [
  {
    id: "l-regler", titre: "Installer et faire le net", court: "Mentonnière, nez net, un mot à dire", machine: true, nez: true, cas: "menton", patient: () => quelquun({ age: 33 }),
    depart: p => ({ menton: p.cibles.menton + pioche([-8, 8]), nez: p.cibles.nez - pioche([5, 6, 7, 8]) }),      // on part de loin et on avance, comme en vrai
    etapes: p => { const B = p.cibles = { menton: pioche([18, 20, 22, 24]), nez: pioche([8, 9, 10, 11, 12]) }; return [
      { faire: p => { p.regarderVisage(); }, vue: "menton", cas: "menton", criteres: [C.v("menton", B.menton - 1, B.menton + 1, "Menton posé, front contre la barre. Règle la mentonnière : le coin de son œil en face du repère noir.")] },
      { vue: "nez", cas: "nez", criteres: [{ sur: "nez", vise: B.nez, ok: p => { const oui = netNez(p.S.nez - B.nez); if (oui) p.aideDite = "La peau est nette, juste derrière les poils."; return oui; }, aide: p => { const d = p.S.nez - B.nez; return d > .5 ? "Trop loin : recule un peu." : d >= -2 ? "Voilà ses poils. Avance encore un peu : la peau est juste derrière." : "Fais le net en haut de son nez, entre ses sourcils. Avance : des micro-poils apparaissent, la peau est juste derrière."; } }] },      // pas de zone en or sur la molette : c'est l'image qu'on regarde
      { vue: "nez", question: { titre: "C'est net. Un seul mot à dire avant d'éclairer son œil.", choix: [{ t: "« Filtre anticalorifique en place. »" }, { t: "« Filtre bleu en place. »", si: "Le bleu sert à la fin, avec la fluorescéine." }, { t: "« Filtre jaune en place. »", si: "Le jaune sert à la fin, avec la lumière bleue." }], explique: "L'anticalorifique arrête la chaleur de la lampe. Tu le dis, et c'est tout." } },
    ]; },
    fin: { jury: "Filtre anticalorifique en place.", retenir: [["Mentonnière", "le coin de l'œil en face du repère"], ["Net", "entre les sourcils, sur la peau juste derrière les micro-poils"], ["Le filtre", "il arrête la chaleur de la lampe"]], mot: "Te présenter, te laver les mains, nommer ton échelle : dis-le si tu y penses. Un oubli n'est pas grave. Dans les leçons suivantes, fais glisser l'image : tu peux aller voir sa joue, son nez ou son sourcil. La cible te ramène sur l'œil." },
  },
  {
    id: "l-larmes", titre: "Les larmes", court: "Rivière, débris, couche de graisse", patient: {}, depart: { g: 16, larg: 1, haut: 3, angle: -35, inten: 40, prof: -.2, y: -3, salle: .28 }, etapes: p => { const un = { larme: .3, coupee: 0, gras: 66, grasLent: 0, depots: 0 }, o = pioche(LARMES), autre = o.larme < .4 ? .3 : .15, g = GRAS.find(g => g.n === (o.gras === 66 ? 15 : 66)).n; return [
      { faire: p => p.oeil(quelquun({ ...un, iris: "marron" })), dit: "On commence par ses larmes. Pendant tout l'examen, éclaire ce que tu regardes, et le moins possible sa pupille.", bouton: "Continuer" },
      { dit: "Avant de bouger, ferme la fente.", cas: "haut", criteres: [carre.haut, carre.larg] },
      { dit: "Va sur la rivière, au milieu de l'œil.", criteres: [carre.ici, carre.face, carre.gros, carre.net, carre.lumiere] },
      ...mesureCarre(un, "Pose le carré sur la rivière, puis règle sa <b>Hauteur</b> : il doit aller de la paupière à la ligne sombre."),
      ...regularite(un, "Est-elle régulière ? Il faut une lumière douce et large."),
      ...surfaceLarmes(un, "Maintenant, la surface des larmes. Elle se lit dans le reflet de la lampe."),
      { faire: p => { p.oeil(quelquun(o)); }, dit: selonAide("Deuxième patient.", "Deuxième patient. Pose un petit carré de lumière sur sa rivière."), criteres: [carre.haut, carre.larg, carre.sans, carre.ici, carre.face, carre.gros, carre.net, carre.lumiere] },
      ...mesureCarre(o, "Règle la <b>Hauteur</b> du carré sur celle de la rivière."),
      ...regularite(o, selonAide("Est-elle régulière ?", "Est-elle régulière ? Parcours-la de la gauche vers la droite, en lumière douce.")),
      ...surfaceLarmes(o, selonAide("Et la surface de ses larmes ?", "Et la surface de ses larmes ? Lis-la dans le reflet.")),
      { question: { titre: "Que dis-tu au jury ?", choix: [{ t: `« ${phraseLarmes(o)} »` }, { t: `« ${phraseLarmes(o, { larme: autre, coupee: 0 })} »`, si: "Ce n'est pas la hauteur que tu as mesurée." }, { t: `« ${phraseLarmes(o, { depots: o.depots ? 0 : 1, gras: g })} »`, si: "Reprends ce que tu as vu dans le reflet." }], explique: "Dans l'ordre : la hauteur, la régularité, les débris, la couche de graisse." } },
    ]; },
    fin: { jury: "Rivière de 0,3 mm, dans la norme, régulière. Pas de débris. Couche de graisse normale.", retenir: [["Quand", "en premier, avant toute goutte"], ["Sa hauteur", "au milieu, petit carré, lampe en face, 40 fois"], ["La norme à dire", "0,25 mm. De 0,2 à 0,4, c'est normal"], ["Régulière ?", "lumière douce, 16 fois, de la gauche vers la droite"], ["Sa surface", "dans le reflet : 25 fois, 45°, fente de 2 mm, lumière au plus bas"], ["Débris", "ils bougent au clignement"], ["Mailles", "couche fine"], ["Vagues", "couche normale"], ["Couleurs", "couche excessive"]], mot: "Sur un vrai patient, mesure la rivière trois fois et garde la moyenne." },
  },
  {
    id: "l-paupieres", titre: "Les paupières et leur bord", court: "Peau, cils, glandes, point lacrymal", patient: {}, depart: { g: 16, larg: 3, haut: 8, angle: -30, inten: 20, prof: 0 }, etapes: () => { const o = pioche(PAUPIERES), f = [{ meat: (o.meat + 1) % 3 }, { cils: 1 - o.cils, bas: o.bas, haut: 1 - o.haut }]; return [
      { faire: p => p.oeil(quelquun()), dit: "D'abord tout l'œil, de loin, avec ses paupières.", criteres: [doux.diffus, doux.large, doux.haute, doux.lumiere, C.g(6, "Dézoome à 6 fois, pour tout voir d'un coup.", 6, [6, 10])] },
      { dit: "Puis la peau, œil fermé.", criteres: [C.geste("fermer", p => !!p.pat.fermes, "Dans <b>Patient</b>, touche « Fermer les yeux »."), C.net("paupière", "Fais le net sur la peau.")] },
      { dit: "Cherche une bosse, une rougeur, une croûte. Ici, il n'y a rien : la peau est saine.", bouton: "Continuer" },
      { dit: "Puis le bord de la paupière du bas.", muet: true, criteres: [C.geste("fermer", p => !p.pat.fermes, "Il rouvre les yeux : touche encore « Fermer les yeux »."), regardVers(COTES[3]), COTES[3].geste, doux.moyen, suivreBord("bas", bordBas, -7, 7.2, "Va au bord de la paupière du bas, côté tempe.", "Suis le bord jusqu'au nez : les cils, puis les sorties des glandes, puis le point lacrymal.")], legendes: legendesBord(false) },
      { question: () => ({ titre: "Au bout, côté nez, le point lacrymal est…", ordre: true, images: true, juste: 0, choix: MEATS.map((t, i) => ({ t, img: meats()[i], alt: "" })), explique: "Les larmes s'en vont par ce petit trou. Il doit être ouvert et toucher l'œil." }) },
      { question: () => ({ titre: "Et les sorties des glandes ?", ordre: true, images: true, juste: 0, choix: ["Ouvertes", "Bouchées"].map((t, i) => ({ t, img: glandes()[i], alt: "" })), explique: "De petits points réguliers. Une glande bouchée ferait un dôme jaune." }) },
      { dit: "Même chose en haut.", muet: true, criteres: [regardVers(COTES[2]), COTES[2].geste, suivreBord("haut", bordHaut, 7.6, -7, "Remonte au bord de la paupière du haut, côté nez : elle a aussi son point lacrymal.", "Suis le bord jusqu'à la tempe.")], legendes: legendesBord(true) },
      { faire: p => { p.oeil({ ...quelquun(), ...paupieresDe(o) }); }, dit: "Deuxième patient. Refais le tour, de loin, œil fermé, puis ouvert, et remplis ta feuille.", feuille: () => feuillePaupieres(o), bouton: "Ma feuille" },
      o.peau ? PEAUX_L[o.peau].q && { question: PEAUX_L[o.peau].q } : o.meat === 2 ? conduiteMeat : conduiteBord,
      auJury(phrasePaupieres(o), [[phrasePaupieres(o, f[0]), "Reprends le point lacrymal."], [phrasePaupieres(o, f[1]), "Reprends les cils et les glandes."]], "Dans l'ordre : la peau, les cils, les glandes, le point lacrymal."),
    ]; },
    fin: { jury: "Peau saine, cils propres, glandes ouvertes, point lacrymal ouvert et contre l'œil.", retenir: [["Lumière", "douce, fente ouverte en grand"], ["D'abord", "tout l'œil, à 6 fois"], ["Œil fermé", "la peau : bosse, rougeur, croûte"], ["Puis les bords", "à 16 fois"], ["Bord du bas", "« Regardez en haut », et tu le baisses un peu"], ["Bord du haut", "« Regardez en bas », et tu le lèves un peu"], ["Cils", "propres à la base, et tournés vers l'extérieur"], ["Glandes", "un point ouvert, un dôme jaune si elle est bouchée"], ["Point lacrymal", "ouvert, et contre l'œil"]], mot: "N'appuie pas sur les glandes avant d'avoir fini avec les larmes : l'huile les changerait." },
  },
  {
    id: "l-tarse-bas", titre: "Sous la paupière du bas", court: "Rougeur, relief, coin de l'œil", patient: {}, depart: { g: 16, larg: 3, haut: 9, angle: -35, inten: 20, prof: 0 }, etapes: () => { const o = pioche(BASSES), N = NATURES[o.q]; return [
      { faire: p => p.oeil({ ...quelquun(), basT: [RB[1], RB[1], 0, 0] }), question: { titre: "Tu vas retourner sa paupière du bas. Tu lui dis…", choix: [{ t: "« Regardez en haut, sans bouger la tête. »" }, { t: "« Regardez en bas. »", si: "En bas, c'est pour la paupière du haut." }, { t: "« Fermez les yeux. »", si: "Œil fermé, tu ne vois rien." }], explique: "Il regarde en haut. Tu tires la peau vers le bas et tu appuies un peu sous le bord : l'intérieur se montre." } },
      { dit: "Retourne sa paupière du bas.", muet: true, criteres: retourneBas },
      { dit: "Deux moitiés à lire : côté nez, puis côté tempe. Chacune a sa note de rougeur et sa note de relief.", legendes: moities, bouton: "Continuer" },
      { question: () => parGrade("Des deux côtés, la rougeur ressemble à…", 1, rougesB(), ROUGES_T[1]) },
      { question: () => parGrade("Et le relief ? Il ressemble à…", 0, grainsB(), RELIEFS_T[0]) },
      { dit: "Puis le coin de l'œil : la boule rose, c'est la caroncule.", muet: true, criteres: [C.place(p => p.mir * 11.4, -1.6, 1.3, "Glisse jusqu'au coin de l'œil, côté nez : la boule rose est la caroncule."), C.net("blanc de l'œil", "Fais le net sur la caroncule.")] },
      { question: () => ({ titre: "Sur la caroncule, tu vois…", ordre: true, images: true, juste: 0, choix: ["Rien, elle est propre", "Un filament de mucus"].map((t, i) => ({ t, img: coins()[i], alt: "" })), explique: "Un filament ou des débris se notent. Jaunes ou verts, tu l'orientes." }) },
      remettreBas,
      { question: () => ({ titre: "Tous les reliefs ne se valent pas. Où vois-tu des follicules ?", ordre: true, images: true, juste: 2, choix: NATURES.map((n, i) => ({ t: n.v, img: natures()[i], alt: "" })), explique: "Un follicule est un dôme pâle, les vaisseaux passent autour. Une papille est un grain rouge, son vaisseau est au milieu. Une bulle claire, seule, est un kyste." }) },
      { faire: p => { p.oeil({ ...quelquun(), basT: N.b(RB[o.n], RB[o.t], GB[o.g]), kysteB: o.q === 3 ? [-3.2, 2.5, .55] : [0, 0, 0], mucus: o.m }); }, dit: "Deuxième patient. Retourne sa paupière du bas, lis les deux moitiés, puis le coin de l'œil.", feuille: () => ({ titre: "Sous sa paupière du bas", planche: rougesB, rangs: [{ k: "bn", t: "Rougeur, côté nez", choix: NOTES, juste: o.n, note: true }, { k: "bt", t: "Rougeur, côté tempe", choix: NOTES, juste: o.t, note: true }, { k: "bq", t: "En relief", choix: NATURES.map(n => n.t), juste: o.q, n: 2 }, { k: "bm", t: "La caroncule", choix: ["Propre", "Mucus"], juste: o.m }], explique: `${N.e} Un grade d'écart est accepté pour la rougeur.` }), bouton: "Ma feuille" },
      o.q === 1 && { question: () => parGrade("Et le relief de ces papilles ?", o.g, grainsB(), RELIEFS_T[o.g]) },
      { question: N.q },
      auJury(phraseBas(o), [[phraseBas({ ...o, n: o.t === o.n ? Math.max(0, o.n - 2) : o.t, t: o.t === o.n ? o.t : o.n }), "Reprends la rougeur, moitié par moitié."], [phraseBas({ ...o, q: o.q === 2 ? 1 : 2, g: o.g || 3 }), "Reprends le relief : regarde où passent les vaisseaux."]], "La rougeur de chaque moitié, le relief, puis la caroncule."),
    ].filter(Boolean); },
    fin: { jury: "Rougeur 1 côté nez et côté tempe, relief 0. Caroncule propre.", retenir: [["Regard", "en haut"], ["Le geste", "tu tires la peau et tu appuies un peu sous le bord"], ["Lumière", "douce et large, 10 fois"], ["Deux moitiés", "côté nez, côté tempe, une note chacune"], ["Papille", "un grain rouge, son vaisseau au milieu"], ["Follicule", "un dôme pâle, les vaisseaux autour"], ["Kyste", "une bulle claire, seule"], ["Caroncule", "propre, ou du mucus à noter"]], mot: "Sur ta feuille, écris aussi ce qui est normal : ça montre que tu as regardé." },
  },
  {
    id: "l-blanc", titre: "Le blanc de l'œil", court: "Quatre côtés, de loin puis de près", patient: {}, depart: { g: 16, larg: 3, haut: 8, angle: -40, inten: 20, prof: 0 }, etapes: () => { const { l, a } = pioche(BLANCS), A = ANOTER[a], k = l.indexOf(Math.max(...l)), m = [...l], v = k < 2 ? 1 - k : 5 - k; [m[k], m[v]] = [m[v], m[k]]; const un = [1, 1, 0, 0]; return [
      { faire: p => p.oeil({ ...quelquun(), ...yeuxRouges(...un) }), dit: "Pour juger une rougeur, il faut une lumière douce.", criteres: [doux.diffus, doux.large, doux.haute, doux.lumiere, C.g(10, "Dézoome à 10 fois.", 10, [6, 10])] },
      enDeuxTemps(COTES[3], "Commence par le bas."), noteCote(3, un[3]),
      enDeuxTemps(COTES[2], "Puis le haut."), noteCote(2, un[2]),
      enDeuxTemps(COTES[0], "Puis le côté nez.", { legendes: caroncule }), noteCote(0, un[0], " La boule rose du coin, la caroncule, est normale."),
      enDeuxTemps(COTES[1], "Et le côté tempe."), noteCote(1, un[1]),
      { question: () => ({ titre: "Tout ne se résume pas à la rougeur. Laquelle avance sur la cornée ?", ordre: true, images: true, juste: 3, choix: ANOTER.slice(1).map((x, i) => ({ t: x.t, img: anoter()[i], alt: "" })), explique: "Le ptérygion passe sur la cornée. La pinguécula, jaune, s'arrête à son bord. Les plis longent la paupière du bas. Un gonflement fait un bourrelet clair autour de la cornée." }) },
      { faire: p => p.oeil({ ...quelquun(), ...yeuxRouges(...l), ...A.o }), dit: "Deuxième patient. Les quatre côtés, à 10 puis à 16 fois. Dis chaque note à voix haute.", feuille: () => ({ titre: "Sa rougeur, de 0 à 4", planche: rouges, rangs: [...[3, 2, 0, 1].map(i => ({ k: COTES[i].k, t: COTES[i].t, choix: NOTES, juste: l[i], note: true })), { k: "aussi", t: "À noter aussi", choix: ANOTER.map(x => x.t), juste: a, n: 2 }], explique: `${phraseBlanc(l)} Un grade d'écart est accepté. ${A.e}` }), bouton: "Ma feuille" },
      { question: { titre: `Un grade 3 ${COTES[k].l}. Tu lui demandes d'abord…`, choix: [{ t: "S'il a mal, s'il voit moins bien, si la lumière le gêne" }, { t: "S'il a bien dormi", si: "Le sommeil n'explique pas qu'un seul côté soit plus rouge." }, { t: "S'il veut un collyre qui blanchit l'œil", si: "Tu cacherais la rougeur sans savoir d'où elle vient." }], explique: "Un seul oui, et il voit un ophtalmologiste le jour même. Sinon, tu cherches ce qui irrite ce côté." } },
      auJury(phraseBlanc(l) + A.j, [[phraseBlanc(m) + A.j, "Reprends les côtés un par un."], ["Œil rouge, c'est une conjonctivite.", MEDECIN]], "Une note par côté, puis le reste."),
    ]; },
    fin: { jury: "Rougeur 0 en bas et en haut, 1 côté nez et côté tempe. Rien d'autre à noter.", retenir: [["Lumière", "diffuse, moyenne, sans colorant"], ["Grossissement", "10 fois, puis 16 fois au bord de la cornée"], ["L'ordre", "en bas, en haut, côté nez, côté tempe"], ["Regard", "du côté opposé à celui que tu regardes"], ["En haut", "« Regardez en bas », et tu lèves la paupière"], ["En bas", "« Regardez en haut », et tu baisses la paupière"], ["Normal", "un peu plus rouge côté nez et côté tempe"], ["À partir de 2", "tu cherches la cause"], ["À noter aussi", "pinguécula, ptérygion, plis, gonflement"]], mot: "Dis chaque note à voix haute, côté par côté. Note la rougeur avant la goutte et avant de retourner la paupière du haut : les deux font rougir." },
  },
  {
    id: "l-rebond", titre: "Le rebond de la lumière", court: "À 6 fois, puis à 16 fois", patient: {}, depart: { g: 16, larg: 1, haut: 6, angle: -45, inten: 70, prof: 0 }, etapes: () => { const c = pioche([0, 1, 2, 3]), C_ = COINS[c], x = C_.x * 1.3, y = C_.y * 1.2, autre = (c + 1 + Math.floor(Math.random() * 3)) % 4; return [
      { faire: p => p.oeil(quelquun()), dessus: true, dit: "La lumière va entrer par le bord de la cornée et rebondir dans son épaisseur.", muet: true, criteres: focalise },
      { dessus: false, dit: "Tout le tour s'allume et la cornée reste noire. La lumière la traverse sans rien rencontrer.", bouton: "Continuer" },
      { question: () => ({ titre: "Lève la tête : sans le microscope, cet œil ressemble à…", ordre: true, images: true, juste: 0, choix: [{ t: "Cornée noire", img: rebonds()[0], alt: "" }, { t: "Une tache claire au milieu", img: rebonds()[1], alt: "" }], explique: "On regarde aussi à l'œil nu, à côté du microscope. Un trouble se verrait déjà." }) },
      { question: { titre: "C'était le rebond focalisé. Pour le défocalisé, qu'est-ce qui change ?", choix: [{ t: "La fente reste sur le bord, et toi tu regardes la cornée" }, { t: "Le microscope est flou", si: "L'image reste nette, sur la cornée." }, { t: "La lampe passe en face", si: "Elle reste à 60° au moins : sinon, le tour ne s'allume pas." }], explique: "Focalisé : tu regardes là où la fente tombe. Défocalisé : la fente tombe ailleurs, et la cornée est éclairée par l'intérieur." } },
      { dessus: true, dit: "Passe au défocalisé.", muet: true, criteres: defocalise(0, 0, "Ramène la pupille au milieu : touche la cible, en haut à gauche.") },
      { dessus: false, dit: "À 16 fois aussi, la cornée est noire. Ne rien voir est une bonne réponse : tu le dis.", bouton: "Continuer" },
      { faire: p => { p.oeil({ ...quelquun(), cornee: [{ t: "infiltrat", x, y, r: .8, f: .45 }], tache: [x, y] }); }, dit: selonAide("Deuxième patient.", "Deuxième patient. Commence par le rebond focalisé et cherche un trouble."), criteres: focalise, bouton: "Je réponds" },
      { question: { titre: "Une zone claire s'allume. Où ?", ordre: true, juste: c, choix: COINS.map(c => ({ t: c.t })), explique: "La cornée y est moins transparente : la lumière s'en échappe et vient jusqu'à toi." } },
      { dit: selonAide("", "Le jury choisit cet œil. Montre-lui la zone à 16 fois, en défocalisé."), muet: true, criteres: defocalise(x, y, `Va sur la zone claire, ${C_.l}.`), bouton: "Je réponds" },
      { question: { titre: "Dans une cornée noire, cette zone paraît blanche. Pourquoi ?", choix: [{ t: "Elle renvoie la lumière vers toi" }, { t: "Elle prend le colorant", si: "Il n'y a pas encore de colorant." }, { t: "C'est le reflet de la lampe", si: "Un reflet bougerait avec la lampe. Celle-ci reste en place." }], explique: "Une cornée claire laisse courir la lumière. Une cicatrice l'arrête et la renvoie." } },
      { question: { titre: "Tu sais où elle est. Que te manque-t-il ?", choix: [{ t: "Sa couche : il faudrait une coupe" }, { t: "Rien, le rebond suffit", si: "Le rebond dit où, il ne dit pas dans quelle couche." }, { t: "Sa rougeur", si: "La cornée n'a pas de vaisseaux, elle ne rougit pas." }], explique: "Le rebond trouve le trouble, la coupe donne sa profondeur." } },
      auJury(`Le tour s'allume. Une zone blanche ${C_.l}. Il faudrait une coupe pour dire dans quelle couche.`, [[`Le tour s'allume. Une zone blanche ${COINS[autre].l}. Il faudrait une coupe pour dire dans quelle couche.`, "Elle était ailleurs."], ["Le tour s'allume, la cornée reste noire : pas de trouble.", "Une zone claire s'est allumée."]], "Le tour, puis le noir ou le trouble, et sa place."),
    ]; },
    fin: { jury: "Le tour s'allume, la cornée reste noire : pas de trouble.", retenir: [["Pièce", "éteinte, lumière à fond"], ["Lampe", "60° au moins, côté tempe"], ["Focalisé", "6 fois, fente de 3 à 4 mm posée sur le bord de la cornée"], ["Aussi", "à l'œil nu, à côté du microscope"], ["Défocalisé", "16 fois, fente de 2 mm sur le bord, le net sur la cornée"], ["Sain", "le tour allumé, la cornée noire"], ["Un trouble", "il renvoie la lumière : il paraît blanc"], ["Sa couche", "tu dis qu'il faudrait une coupe"]], mot: "Le focalisé se fait aux deux yeux. Le défocalisé, sur un seul : le jury choisit lequel." },
  },
  {
    id: "l-limbe", titre: "Le tour du limbe", court: "Vaisseaux et rougeur, sur 360°", patient: {}, depart: { g: 10, larg: 8, haut: 12, angle: -20, inten: 50, prof: 0 }, etapes: () => { const s = pioche([0, 0, 1, 3, 2]), a = pioche([0, 1, 2]), long = [.75, 1.25, 1.75][a], S = SECTEURS[s], autre = pioche([0, 1, 2, 3].filter(i => i !== s)), dire = (s, a) => `Des vaisseaux entrent dans la cornée ${SECTEURS[s].l}, ${AVANCE[a].l}. Limbe rouge au même endroit, grade 2.`, tour = (x, plus) => Carte.balayage(.99, x, { cote: "De ce côté, la lumière rase l'œil et ne montre rien. Passe la lampe de l'autre côté.", ...plus }); return [
      { faire: p => p.oeil({ ...quelquun(), rougeurL: ROUGE[1], rougeur: .6 }), dit: "Le limbe est la limite entre la cornée et le blanc.", criteres: [...reglesLimbe, COTES[3].geste, surLOeil(0, -5.4, 1.2, "Commence par le bas : va au bord de la cornée."), C.net("cornée", "Fais le net sur la cornée.")] },
      { dit: "La lumière traverse la cornée et éclaire l'iris derrière. Un vaisseau se verrait en rouge devant lui.", bouton: "Continuer" },
      { carte: "limbe", muet: true, criteres: tour("Fais tout le tour : en bas, en haut, côté nez, côté tempe. La carte montre ce que tu as vu.") },
      { question: { titre: "Des vaisseaux entrent-ils dans la cornée ?", choix: [{ t: "Non, ils font demi-tour au bord" }, { t: "Oui, en haut", si: "En haut aussi, l'iris est libre derrière la cornée." }, { t: "Oui, tout autour", si: "Le rouge est sur le blanc, il ne dépasse pas le bord." }], explique: "Ils avancent de 0,2 mm au plus, puis font demi-tour. Régulier et pareil aux deux yeux, c'est normal : grade 0." } },
      { question: () => parGrade("Et la rougeur du limbe ? Elle ressemble à…", 1, limbes(), LIMBES[1]) },
      { faire: p => p.oeil({ ...quelquun({ peau: pioche(["claire", "medium"]) }), iris: pioche(["bleu", "vert", "gris", "noisette"]), ...vaisseaux(s, long) }), poser: { x: 0, y: 0 }, dit: selonAide("", "Deuxième patient. Il dort avec ses lentilles. Fais le tour de son limbe."), muet: true, carte: "limbe", criteres: tour("Deuxième patient, il dort avec ses lentilles. Fais le tour et cherche les vaisseaux.") },
      { question: { titre: "Où des vaisseaux entrent-ils dans la cornée ?", ordre: true, juste: s, choix: SECTEURS.map(S => ({ t: S.t })), explique: s ? "Un seul côté : pense au bord de la lentille." : "La paupière du haut les cache : sans la lever, tu les ratais." } },
      { dit: "Reviens dessus et mesure : jusqu'où avance le plus long ?", carte: "limbe", criteres: [...(s === 0 ? [COTES[2].geste] : s === 2 ? [COTES[3].geste] : []), { sur: "angle", zone: () => S.ou[0] > 0 ? [35, 50] : [-50, -35], ok: p => Carte.recoit(p, ...S.ou), aide: "Passe la lampe de l'autre côté." }, surLOeil(...S.ou, 1.4, `Reviens sur les vaisseaux, ${S.l}.`), C.net("cornée", "Fais le net sur la cornée.")], legendes: regle2(s), bouton: "Je réponds" },
      { legendes: regle2(s), question: { titre: "Le plus long avance de…", ordre: true, juste: a, note: j => j === a ? 1 : Math.abs(j - a) === 1 ? .5 : 0, choix: AVANCE.map(x => ({ t: x.t })), explique: `Il avance de ${mm(long, 2)}.` } },
      { question: { titre: "Il ne sent rien. Tu fais quoi ?", choix: a ? [{ t: "Une matière qui laisse mieux passer l'oxygène, et il ne dort plus avec" }, { t: "Rien, puisqu'il ne sent rien", si: "Ces vaisseaux ne font jamais mal. C'est à toi de les voir." }, { t: "Les mêmes lentilles, avec un collyre", si: "Le collyre ne donne pas d'oxygène à la cornée." }] : [{ t: "Tu le notes, il arrête de dormir avec, et tu recontrôles" }, { t: "Rien, puisqu'il ne sent rien", si: "Ces vaisseaux ne font jamais mal. C'est à toi de les voir." }, { t: "Tu l'envoies aux urgences", si: "Moins de 1 mm, œil calme : rien ne presse." }], explique: "Au-delà de 2 mm, ou près de la pupille, tu l'orientes vers l'ophtalmologiste." } },
      { question: () => ({ titre: "Des vaisseaux peuvent se vider. Lesquels sont des vaisseaux fantômes ?", ordre: true, images: true, juste: 1, choix: ["Rouges", "Gris et transparents", "Arrêtés au bord"].map((t, i) => ({ t, img: bordsC()[i], alt: "" })), explique: "Le sang est parti, le tuyau reste. La cornée a manqué d'oxygène autrefois : tu le notes, et tu demandes quelles lentilles étaient portées." }) },
      auJury(dire(s, a), [[dire(autre, a), "Ce n'est pas là qu'ils entrent."], ["Aucun vaisseau sur la cornée. Limbe un peu rouge.", "Il y en a : refais le tour devant l'iris éclairé."]], "Tu dis où, jusqu'où, puis la rougeur du limbe."),
    ]; },
    fin: { jury: "Aucun vaisseau neuf sur la cornée, grade 0. Rougeur du limbe 1.", retenir: [["Réglages", "25 fois, fente de 2 mm, lumière baissée"], ["Lumière", "sur l'iris, juste derrière"], ["Le tour", "en bas, en haut, côté nez, côté tempe"], ["La lampe", "du côté que tu regardes"], ["En haut", "lève la paupière, elle les cache"], ["Normal", "ils font demi-tour au bord, 0,2 mm au plus : grade 0"], ["Des vaisseaux neufs", "tu dis où et jusqu'où"], ["Au-delà de 2 mm", "ophtalmologiste"], ["Fantômes", "des tuyaux vides, gris et transparents"]], mot: "Le filtre vert rend les vaisseaux noirs : essaie-le si tu hésites." },
  },
  {
    id: "l-cornee", titre: "La cornée, à la fente", court: "Toute la surface, en S", patient: {}, depart: { g: 10, larg: 5, haut: 5, angle: -20, inten: 50, prof: 0 }, etapes: () => { const l = melange([0, 1, 2, 3]), o = [0, 1].map(k => ({ coin: l[k], x: 1.6 + Math.random() * 1.1, y: 1.5 + Math.random() * .9, prof: 1, bord: k ? pioche([0, 1]) : 0 })), T = o.map(tachee), ou = k => ({ question: { titre: k ? "Où est sa tache ?" : "Tu as croisé une petite tache blanche. Où ?", ordre: true, juste: o[k].coin, choix: COINS.map(c => ({ t: c.t })), explique: "On donne toujours le haut ou le bas, puis le nez ou la tempe." } }); return [
      { faire: p => p.oeil({ ...quelquun(), ...T[0] }), dit: "Prépare un parallélépipède.", criteres: [...bloc, cote45, C.net("cornée", "Fais le net sur la cornée.")] },
      { carte: "cornee", muet: true, criteres: Carte.balayage(.86, "Balaye en S : une rangée, tu descends, tu reviens. La carte se remplit avec ce que tu as vu net.") },
      ou(0),
      { dit: "Reviens sur la tache et regarde son bord.", muet: true, criteres: [surLOeil(...T[0].tache, .7, `La tache est ${COINS[o[0].coin].l}. Reviens dessus.`), C.net("cornée", "Garde le net sur la cornée.")], bouton: "Je réponds" },
      { question: { titre: "Tu t'arrêtes dessus. Que dis-tu au jury ?", choix: [{ t: "« Il faudrait une coupe pour savoir dans quelle couche elle est. »" }, { t: "« Elle est dans le stroma. »", si: "Au parallélépipède, tu ne peux pas encore le dire." }, { t: "« C'est une cicatrice. »", si: MEDECIN }], explique: "Le parallélépipède trouve la tache et montre son étendue. Sa profondeur attend la coupe." } },
      { faire: p => { p.oeil({ ...quelquun(), ...T[1] }); }, poser: { x: 0, y: 0 }, carte: "cornee", dit: selonAide("Deuxième patient.", "Deuxième patient. Balaye toute sa cornée au parallélépipède."), muet: true, criteres: [...bloc, cote45, ...Carte.balayage(.86, "Balaye toute sa cornée et cherche une tache.")] },
      ou(1),
      { dit: "Reviens dessus.", muet: true, criteres: [surLOeil(...T[1].tache, .7, `Reviens dessus, ${COINS[o[1].coin].l}.`), C.net("cornée", "Garde le net sur la cornée.")], bouton: "Je réponds" },
      { question: { titre: "Son bord est…", ordre: true, juste: o[1].bord, choix: [{ t: "Net" }, { t: "Flou" }], explique: o[1].bord ? "Un bord flou, dans une cornée grise autour : demande s'il a mal. Si oui, ophtalmologiste le jour même. Sinon, dans les jours qui viennent." : "Bord net, œil blanc, pas de douleur : tu la notes et tu la mesures." } },
      auJury(phraseVue(o[1]), [[phraseVue(o[1], { coin: (o[1].coin + 1) % 4 }), "Reprends l'endroit."], [phraseVue(o[1], { bord: 1 - o[1].bord }), "Reprends son bord."]], "Son bord, sa place, et ce qu'il te manque."),
    ]; },
    fin: { jury: "J'ai balayé toute la cornée : rien à signaler.", retenir: [["Réglages", "25 fois, fente de 1 à 2 mm, vers 45°"], ["En S", "toute la cornée, une rangée après l'autre"], ["Une fente courte", "c'est permis, si tu balayes tout"], ["Lampe", "du côté que tu regardes, tu changes au milieu"], ["Le net", "il recule vers les bords : la cornée est bombée"], ["Une tache", "tu t'arrêtes, tu dis son bord et sa place"], ["Sa couche", "« Il faudrait une coupe »"]] },
  },
  {
    id: "l-endothelium", titre: "L'endothélium", court: "La mosaïque, dans le reflet", patient: {}, depart: { g: 25, larg: 1.5, haut: 3, angle: -45, inten: 75, prof: 0 }, etapes: () => { const i = pioche([1, 2]), j = i === 1 ? pioche([2, 3]) : 3; return [
      { faire: p => p.oeil(quelquun()), dit: "Pendant le balayage, tu croises le reflet de la lampe. C'est là que l'endothélium se lit.", muet: true, criteres: [C.place(refletDe, 0, .55, "Tu balayes, et tu croises le reflet blanc de la lampe. L'endothélium se lit là : va dessus, du côté de la lampe.")] },
      { dit: "Reste sur le reflet.", criteres: surEndo },
      { dit: "Juste à côté du blanc, un carrelage doré : les cellules de l'endothélium.", bouton: "Continuer" },
      { question: { titre: "Tu le vois. Tout de suite, tu…", choix: [{ t: "Préviens le jury : « Je regarde l'endothélium. »" }, { t: "Continues sans rien dire", si: "Le jury ne voit pas ce que tu vois. Dis-le-lui au bon moment." }, { t: "Notes la forme des cellules", si: "À 40 fois, on ne peut pas la juger." }], explique: "À 40 fois, tu cherches seulement des zones noires. La taille et la forme des cellules demandent un appareil plus puissant. Ici, l'image est agrandie." } },
      mosaique(0),
      nouveau({ ...quelquun(), age: 22, guttata: ENDO[i].g }, "Deuxième patient. Il a mis ses lentilles souples il y a vingt minutes et vient de les enlever.", "Je réponds", { criteres: surEndo }),
      mosaique(i),
      { question: { titre: "Il avait ses lentilles il y a cinq minutes. Tu fais quoi ?", choix: [{ t: "Tu regardes à nouveau dans une demi-heure" }, { t: "Tu l'envoies aux urgences", si: "Il voit bien et n'a pas mal : rien ne presse." }, { t: "Tu lui dis que sa cornée est malade", si: MEDECIN }], explique: "Les trous noirs laissés par des lentilles s'effacent en une demi-heure à quelques heures. S'ils restent, tu l'écris dans son dossier." } },
      nouveau({ ...quelquun(), age: 72, guttata: ENDO[j].g }, "Troisième patient. Il a 72 ans et n'a jamais porté de lentilles.", "Je réponds", { criteres: surEndo }),
      mosaique(j),
      { question: { titre: "Il va se faire opérer de la cataracte. Tu fais quoi ?", choix: [{ t: "Tu l'écris à son ophtalmologiste" }, { t: "Rien, c'est l'âge", si: "C'est courant à son âge, mais ça s'écrit." }, { t: "Tu lui conseilles de renoncer", si: "Cette décision revient au médecin." }], explique: "Ces trous comptent avant une telle opération. S'ils se touchent ou s'il voit flou au réveil, tu l'orientes même sans opération prévue." } },
      auJury(ENDO[j].dit, [[ENDO[0].dit, "Regarde encore : la mosaïque a des trous noirs."], ["Cornée malade, il ne faut pas l'opérer.", MEDECIN]], "Tu préviens que tu le regardes, puis tu dis s'il y a des zones noires, et combien."),
    ]; },
    fin: { jury: "Je vois l'endothélium : pas de zone noire.", retenir: [["Quand", "pendant le balayage, quand tu passes sur le reflet"], ["Où", "au bord du reflet blanc de la lampe"], ["Lampe", "vers 60°, fente de 1 mm"], ["Grossissement", "40 fois"], ["Préviens", "« Je regarde l'endothélium »"], ["Les cellules", "leur taille et leur forme ne se jugent pas à 40 fois"], ["Après des lentilles", "des trous noirs passagers"], ["Personne âgée", "des trous qui restent : tu l'écris"]], mot: "Sur le vrai appareil, tu ne la vois que d'un œil." },
  },
  {
    id: "l-coupe", titre: "La coupe", court: "Dans quelle couche est la tache ?", patient: {}, depart: { g: 25, larg: 1.5, haut: 8, angle: -30, inten: 60, prof: 0 }, etapes: () => { const l = melange([0, 1, 2, 3]), q = melange([0, 1, 2]), o = q.map((prof, k) => ({ coin: l[k], x: 1.3 + Math.random() * .9, y: 1.1 + Math.random() * .9, prof, bord: pioche([0, 1]) })), T = o.map(tachee), couche = k => ({ question: { titre: "Dans l'épaisseur, la tache est…", ordre: true, juste: o[k].prof, choix: TIERS_T, explique: TIERS_E[o[k].prof] } }), dessus = k => surLOeil(...T[k].tache, .5, `La tache est ${COINS[o[k].coin].l}. Amène la coupe dessus.`); return [
      { faire: p => p.oeil(quelquun()), dit: "Le jury choisit un œil et te demande une coupe. Tu pars du parallélépipède.", criteres: [C.g(25, "Garde 25 fois au moins.", 40), C.v("inten", 95, 100, "Mets d'abord toute la lumière.", [85, 100]), C.v("larg", .05, .1, "Ferme la fente peu à peu, jusqu'à la tranche la plus fine que tu voies encore.", [.02, .2]), C.angle(40, 45, "Écarte la lampe à 40 ou 45°.", 0, [35, 60]), C.net("cornée", "Fais le net sur la cornée.")] },
      { dit: "La tranche se lit depuis la lampe : l'épithélium, puis le stroma, gris, puis l'endothélium.", legendes: couchesL, bouton: "Continuer" },
      { dit: "Regarde sa largeur, et écarte encore la lampe.", cas: "angle", muet: true, criteres: [C.angle(60, 60, "Passe à 60° en regardant la largeur de la tranche.", 0, [55, 75])] },
      { question: { titre: "Quand la lampe s'écarte, la tranche…", choix: [{ t: "S'élargit" }, { t: "S'amincit", si: "De 40 à 60°, elle s'est élargie." }, { t: "Ne change pas", si: "De 40 à 60°, elle s'est élargie." }], explique: "Tu la regardes plus de côté : les couches se séparent mieux." } },
      { carte: "cornee", muet: true, dit: "Balaye un morceau de cornée.", criteres: Carte.balayage(.7, "Un morceau suffit : balaye la moitié côté tempe, autour du milieu.", { f: x => x[0] <= 0 && x[0] >= -4 && Math.abs(x[1]) <= 3 }) },
      { question: { titre: "À quoi sert la coupe ?", choix: [{ t: "À dire dans quelle couche est une anomalie" }, { t: "À chercher une anomalie sur toute la cornée", si: "Pour chercher, le parallélépipède est plus large." }, { t: "À mesurer la rougeur", si: "La rougeur se note en lumière douce." }], explique: "Le parallélépipède trouve, la coupe donne la profondeur." } },
      { faire: p => { p.oeil({ ...quelquun(), ...T[0] }); }, dit: "Deuxième patient. Le parallélépipède a montré une tache.", criteres: [dessus(0), ...enCoupe(25)] },
      { dit: "Glisse un peu à gauche et à droite : où la tache s'allume-t-elle dans la tranche ?", muet: true, criteres: [C.g(40, "Monte à 40 fois : la tranche s'élargit, et la tache se place mieux.", 40, [25, 100])], bouton: "Je réponds" },
      couche(0),
      ...[1, 2].flatMap(k => [{ faire: p => { p.oeil({ ...quelquun(), ...T[k] }); }, dit: selonAide(`${k > 1 ? "Quatrième" : "Troisième"} patient.`, `${k > 1 ? "Quatrième" : "Troisième"} patient. Sa tache est ${COINS[o[k].coin].l}.`), criteres: [dessus(k), ...enCoupe(40)], bouton: "Je réponds" }, couche(k)]),
      auJury(phraseTache(o[2]), [[phraseTache(o[2], { coin: (o[2].coin + 1) % 4 }), "Reprends l'endroit."], [phraseTache(o[2], { prof: (o[2].prof + 1) % 3 }), "Reprends la profondeur."]], "Son bord, sa place, sa profondeur."),
    ]; },
    fin: { jury: "En coupe, la tache est dans le tiers avant de la cornée.", retenir: [["Un seul œil", "le jury choisit, un morceau de cornée suffit"], ["Largeur", "la plus fine que tu voies encore : 0,1 mm environ"], ["Lumière", "à fond"], ["Lampe", "40 à 60° : plus elle s'écarte, plus la tranche s'élargit"], ["Grossissement", "25 fois au moins"], ["Elle sert à", "dire dans quelle couche est l'anomalie"], ["Première ligne", "larmes et épithélium"], ["Dernière ligne", "endothélium"]] },
  },
  {
    id: "l-eclairages", titre: "Reconnaître les éclairages", court: "Son nom, ce qu'on voit, la couche", patient: {}, depart: { g: 10, larg: 14, haut: 14, angle: -40, inten: 50, diffuseur: true, prof: -.3 }, etapes: () => { const Q = { ...quelquun({ peau: pioche(["claire", "medium"]) }), iris: pioche(["bleu", "vert", "gris", "noisette"]) }, ordre = melange([0, 1, 2, 3, 4, 5, 6]), l = melange([...TROUVES, enTranche(pioche([0, 1, 2, 3]), pioche([0, 2]))]), j = pioche([1, 2, 3, 4].map(i => TROUVES[i]).filter(q => q !== l[l.length - 1])), autre = MONTRES[j.m].f.find(i => i !== 6), mots = t => t[0].toLowerCase() + t.slice(1); return [
      { faire: p => p.oeil(Q), dit: "Le jury te montre une image et te demande trois choses : l'éclairage, ce que tu vois, et dans quelle couche.", bouton: "Commencer" },
      ...ordre.map((i, k) => nommer1(i, k ? "Et celui-ci ?" : "Quel est cet éclairage ?")),
      ...l.map((q, k) => trouver1(q, Q, k ? "Et ici, tu vois…" : "Maintenant, dis ce que tu vois et dans quelle couche.")),
      { question: () => ({ titre: "La lumière vient de la gauche. Laquelle est un microkyste ?", ordre: true, images: true, juste: 0, choix: ["Sombre à gauche", "Claire à gauche"].map((t, i) => ({ t, img: bulles()[i], alt: "" })), explique: "Son côté sombre est tourné vers la lumière. La vacuole fait l'inverse. Les deux sont dans l'épithélium." }) },
      { ...trouver1(j, Q), question: { titre: "Que dis-tu au jury ?", choix: [{ t: `« ${MONTRES[j.m].n} : ${mots(j.t)}. »` }, { t: `« ${MONTRES[autre].n} : ${mots(j.t)}. »`, si: MONTRES[autre].non }, { t: `« ${MONTRES[j.m].n} : ${mots(j.faux[0][0])}. »`, si: j.faux[0][1] }], explique: "L'éclairage, ce que tu vois, la couche : toujours dans cet ordre." } },
    ]; },
    fin: { jury: "Parallélépipède : des stries, à l'arrière du stroma.", retenir: [["Diffus", "tout l'œil, en lumière douce"], ["Parallélépipède", "un bloc de 1 à 2 mm : taches, stries, plis"], ["Coupe", "une tranche fine : la profondeur"], ["Spéculaire", "au bord du reflet : l'endothélium"], ["Rebond", "le tour s'allume, un trouble blanchit"], ["Rétro-éclairage", "l'iris éclaire par derrière : microkystes, vacuoles"], ["Bleu", "les cellules abîmées de l'épithélium"], ["Stries", "blanches et fines, à l'arrière du stroma"], ["Plis", "sombres, dans la membrane de Descemet"]] },
  },
  {
    id: "l-fluo", titre: "La fluorescéine", court: "Compter les larmes, puis lire en bleu", patient: {}, depart: { g: 10, larg: 10, haut: 12, angle: -40, inten: 50, prof: -.4, y: -1, diffuseur: true }, etapes: () => { const un = { z: "bas", g: 1, b: 0 }, z = pioche(Object.keys(ZONES).filter(k => k !== "bas")), o = { z, g: pioche([2, 3]), b: z === "cotes" ? 3 : pioche([0, 1, 2]) }, zf = pioche(Object.keys(ZONES).filter(k => k !== o.z)), T = pioche([[13, 6], [6, 13], [6, 7.5]]), qui = quelquun(), oeil = (c, plus) => ({ ...qui, graine: qui.graine + (c ? 41 : 0), ...colore(un), rompt: T[c], cote: c ? "G" : "D", ...plus }); return [
      { faire: p => p.oeil(oeil(0)), question: { titre: "Avant de poser le colorant, il faut…", plusieurs: true, choix: [{ t: "Avoir fini l'examen en lumière blanche", bon: 1, nom: "finir l'examen en lumière blanche" }, { t: "Avoir retiré les lentilles souples", bon: 1, nom: "retirer les lentilles souples" }, { t: "Des mains propres", bon: 1, nom: "des mains propres" }, { t: "Une bandelette neuve, mouillée d'une goutte de sérum physiologique", bon: 1, nom: "une bandelette neuve et mouillée" }, { t: "Beaucoup de colorant, pour mieux voir", si: "Trop de colorant ne brille pas : une trace suffit." }], explique: "Le colorant tache une lentille souple pour toujours. Secoue la bandelette avant de la poser." } },
      { question: { titre: "Tu dis au patient…", choix: [{ t: "« Je pose un colorant orange, ça pique un peu. Ne frottez pas. »" }, { t: "« Fermez les yeux, vous ne sentirez rien. »", si: "Il doit regarder en haut, les yeux ouverts." }, { t: "« C'est un médicament. »", si: "C'est un colorant : il montre, il ne soigne pas." }], explique: "Ce que tu poses, ce qu'il va sentir, ce qu'il ne doit pas faire." } },
      { dit: "Pose le colorant.", muet: true, criteres: [regardVers(COTES[3]), COTES[3].geste, C.fluo("Touche « Fluorescéine » : la bandelette touche l'intérieur de la paupière du bas, côté tempe. Elle ne touche jamais l'œil.")] },
      { dit: "Elle touche à peine, et l'orange coule dans la rivière.", si: p => p.vie.t - p.fluoT > 2, robot: () => new Promise(r => setTimeout(r, 2200)) },
      { muet: true, tab: "patient", criteres: [C.geste("tirer", p => p.main === null, "Lâche la paupière : touche encore « Baisser »."), C.regard("d", "Il regarde droit devant."), C.geste("cligner", p => (p.gestesFaits.cligner || 0) > 2, "Il cligne trois fois pour étaler le colorant.")] },
      { dit: "Fais pareil à l'œil gauche. Trop tôt, tout est vert et les points se cachent : attends une à quatre minutes.", bouton: "Une minute plus tard", surBouton: p => { p.fluoT = p.vie.t - 75; } },
      { dit: "Passe en lumière bleue.", criteres: [...lumiereBleue, C.net("cornée", "Fais le net sur la cornée.")] },
      ...compteUn("D'abord, combien de temps ses larmes tiennent. Il cligne trois fois, puis tu guettes la première tache noire, partout à la fois."),
      { dit: p => p.mes.dit, legendes: casse, bouton: "L'œil gauche", surBouton: p => { p.mes.gd = [p.mes.but[0]]; } },
      ...compteUn("L'œil gauche, coloré en même temps.", { faire: p => { p.miroir(); p.oeil(oeil(1, { fluoT: p.vie.t - 80 })); } }),
      { dit: p => p.mes.dit, legendes: casse, bouton: "Continuer", surBouton: p => { p.mes.gd[1] = p.mes.but[0]; p.vie.garder(false); p.vie.cligner(); } },
      { question: () => ({ titre: `À droite ${fr(poste.mes.gd[0].toFixed(1))} s, à gauche ${fr(poste.mes.gd[1].toFixed(1))} s. C'est…`, ordre: true, juste: T[0] > 10 ? 2 : T[1] > 10 ? 1 : 3, choix: [{ t: "Normal aux deux yeux" }, { t: "Trop court à droite" }, { t: "Trop court à gauche" }, { t: "Trop court aux deux yeux" }], explique: "La norme est de plus de 10 s. En dessous, adapter des lentilles est risqué, et tu le dis au jury." }) },
      { dit: "Regarde maintenant toute la cornée, puis fais-le cligner. Un point resté en place est un vrai point.", bouton: "Je réponds" },
      ...lireBleu(un),
      { faire: p => { p.miroir(); p.oeil({ ...quelquun(), ...colore(o), fluoT: p.vie.t - 75 }); }, poser: { x: 0, y: 0 }, dit: "Deuxième patient, déjà coloré. Regarde sa cornée, puis le blanc de l'œil des deux côtés, et remplis ta feuille.", feuille: () => feuilleBleue(o), bouton: "Ma feuille" },
      forme("Un grain est coincé sous la paupière. Laquelle ?", 2, "À chaque clignement, le grain raye la cornée de haut en bas. Tu retournes la paupière du haut pour le chercher."),
      forme("Un produit d'entretien mal supporté. Laquelle ?", 1, "Des points sur toute la surface, souvent aux deux yeux. Tu changes de produit, puis tu recontrôles."),
      auJury(phraseFluo(o), [[phraseFluo(o, { z: zf }), "Reprends l'endroit."], [phraseFluo(o, { b: o.b ? 0 : 3 }), "Reprends le blanc de l'œil."]], "Pour ton deuxième patient : combien, où, quel grade, puis le blanc de l'œil."),
    ]; },
    fin: { jury: "Les larmes tiennent 12 secondes. Quelques points verts en bas, grade 1. Rien sur le blanc de l'œil.", retenir: [["Quand", "après la lumière blanche, lentilles souples retirées"], ["La pose", "regard en haut, dans la paupière du bas, sans toucher l'œil"], ["Lumière", "bleue, à fond, fente ouverte, filtre jaune, sans diffuseur"], ["Les larmes", "trois clignements, puis tu comptes jusqu'à la tache noire"], ["La norme", "plus de 10 s, à chaque œil"], ["La cornée", "où, combien, quel grade"], ["Le blanc", "côté tempe, puis côté nez"], ["Une bande en bas", "il ne ferme pas complètement les yeux"], ["Des points partout", "un produit mal supporté"], ["Des rayures", "un grain sous la paupière du haut"]], mot: "Une tache blanche sous un point vert, ou une douleur : ophtalmologiste, le jour même." },
  },
  {
    id: "l-tarse", titre: "Sous la paupière du haut", court: "Cinq zones, en blanc puis en bleu", patient: {}, depart: { g: 10, larg: 3, haut: 9, angle: -35, inten: 20, prof: 0 }, etapes: () => { const z = pioche([0, 1, 2, 3, 4]), [r, g] = pioche([[3, 3], [3, 2], [2, 3]]), autre = pioche([0, 1, 2, 3, 4].filter(i => i !== z)), dire = (z, r, g) => `Rougeur ${r} ${zt(z)}, 1 ailleurs. Relief ${g} ${zt(z)}, 0 ailleurs.`; return [
      { faire: p => p.oeil({ ...quelquun(), zones: { r: [.25, .25, .25, .25, .25], p: [0, 0, 0, 0, 0] } }), question: { titre: "Tu vas retourner sa paupière. Tu lui dis…", choix: [{ t: "« Ça chatouille, ça ne fait pas mal. Regardez en bas. »" }, { t: "« Attention, ça va piquer. »", si: "Ça ne pique pas, et un patient crispé serre les paupières." }, { t: "« Regardez en haut. »", si: "En haut, la paupière se remet en place toute seule." }], explique: "Il garde les deux yeux ouverts et regarde ses genoux." } },
      { dit: "Retourne sa paupière du haut.", muet: true, criteres: retourne },
      { dit: "Cinq zones à lire, toujours dans le même ordre. Les cils sont en haut de l'image, le pli en bas.", legendes: nomsZones, bouton: "Continuer" },
      { question: () => parGrade("D'abord la rougeur. Elle ressemble à…", 1, tarses(), ROUGES_T[1]) },
      { dit: "Rapproche-toi pour le relief.", criteres: [C.g(16, "Grossis à 16 fois.", 25), C.net("paupière", "Garde le net sur la surface rose.")] },
      { question: () => parGrade("Le relief ressemble à…", 0, papilles(), RELIEFS_T[0]) },
      remettre,
      { faire: p => p.oeil({ ...quelquun(), ...zonee(z, r, g), fluoT: p.vie.t - 75 }), dit: selonAide("Deuxième patient, déjà coloré.", "Deuxième patient, déjà coloré. Retourne sa paupière et cherche la zone différente des autres."), criteres: retourne, bouton: "Je l'ai trouvée" },
      { question: { titre: "Quelle zone est différente ?", ordre: true, juste: z, choix: ZT.map(t => ({ t })), explique: `Elle est plus rouge et plus rugueuse ${zt(z)}.` } },
      { question: () => parGrade(`Sa rougeur, ${zt(z)} ?`, r, tarses(), ROUGES_T[r]) },
      { dit: "Le colorant est encore là : passe en bleu et regarde le relief.", criteres: [...lumiereBleue.filter(c => c.sur !== "g"), C.g(16, "Grossis à 16 fois.", 25), C.net("paupière", "Garde le net sur la surface rose.")], bouton: "Je réponds" },
      { question: () => parGrade(`En bleu, le relief ${zt(z)} ressemble à…`, g, papillesB(), `Le vert remplit les creux et dessine chaque grain. ${RELIEFS_T[g]}`) },
      remettre,
      auJury(dire(z, r, g), [[dire(autre, r, g), "La zone était ailleurs."], [`Rougeur ${r} et relief ${g} partout.`, "Une seule zone est touchée : dis laquelle."]], "La rougeur et le relief ont chacun leur note, zone par zone."),
    ]; },
    fin: { jury: "Rougeur 1 partout, relief 1 près du pli, 0 ailleurs.", retenir: [["Quand", "en dernier, après le colorant"], ["Avant", "« Ça chatouille, ça ne fait pas mal »"], ["Regard", "en bas, les deux yeux ouverts"], ["Lumière blanche", "douce et large, 10 fois puis 16 fois"], ["Rougeur", "d'abord, et vite : retourner la paupière fait rougir"], ["Cinq zones", "milieu, nez, tempe, cils, pli"], ["Lumière bleue", "le vert dessine les grains"], ["Notes", "de 0 à 4, échelle Efron"], ["Remettre", "« Regardez en haut »"]], mot: "Garde ce geste pour la fin : une paupière retournée change les larmes et la rougeur." },
  },
].map(l => ({ licence: true, note: true, ...l }));

// La vérification d'une lentille sur l'œil, niveau licence : la rigide, puis la souple. Même format que licence.js.
const RIG = (o = {}) => ({ type: "rigide", diam: 9.6, r0: 7.9, bandeau: 4.1, leve: 11.5, mobile: 1.5, vitesse: 2.6, mouv: "regulier", repos: [0, -.1], retard: .4, teinte: .35, ...o, semis: [Math.random() * 20, Math.random() * 20, Math.random() * 6.28, o.haut || 0] });
const SOU = (o = {}) => ({ type: "souple", diam: 14.2, mobile: .35, vitesse: 3, mouv: "regulier", repos: [.04, -.1], retard: .5, teinte: .75, ...o, semis: [Math.random() * 20, Math.random() * 20, Math.random() * 6.28, 0] });
// dans la correction, on entoure la lentille là où elle est
const cerne = { legendes: p => { const c = p.pat.lentille, q = p.lampe.pose || [0, 0]; return c ? [{ x: q[0], y: q[1], rond: c.diam / 2 }] : []; } };
const porte = (l, o) => quelquun({ lentille: l, ...o });
// changer la lentille sans changer d'œil, et la montrer tout de suite en mouvement
const essayer = (p, l) => { p.pat.lentille = l; p.gestesFaits.cligner = 0; p.vie.recul = [0, 0]; p.vie.cligner(); p.vif(); };
const lumiereLentille = [doux.diffus, doux.lumiere, doux.large, doux.haute];
const lumiereFluo = [C.fluo("Pose un peu de fluorescéine, dans <b>Patient</b>. Trop de colorant noie l'image."), C.filtre("bleu", "Passe au filtre bleu."), C.bascule("jaune", true, "Ajoute le filtre jaune."), C.bascule("diffuseur", false, "Enlève le diffuseur."), C.v("larg", 10, 14, "Ouvre la fente en grand."), C.v("haut", 10, 14, "Ouvre la hauteur."), C.v("inten", 90, 100, "Mets toute la lumière.")];
const deuxFois = aide => C.geste("cligner", p => (p.gestesFaits.cligner || 0) > 1 && p.lampe.depuis > 1.7, aide || "Dans <b>Patient</b>, fais-le cligner deux fois, et suis le bord de la lentille.");
const enBleuL = { filtre: "bleu", jaune: true, diffuseur: false, larg: 14, haut: 14, inten: 100, angle: -40, g: 10, x: 0, y: 0, prof: -.2 }, enDouxL = { filtre: "blanc", jaune: false, diffuseur: true, larg: 14, haut: 14, inten: 50, angle: -35, g: 10, x: 0, y: 0, prof: -.2 };
const CRANS = ["−2", "−1", "0", "+1", "+2"], auCran = (titre, i, choix, explique, crans = CRANS) => ({ question: { titre, ordre: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: choix.map((t, k) => ({ t: `${crans[k]} : ${t}` })), explique } });

// ---------------------------------------------------------------- la surface : mouillabilité et rupture
const MOUILLE = [
  { t: "Optimale", c: "On garde ce matériau", e: "Le film couvre toute la lentille, sans plage mate." },
  { t: "Acceptable", c: "On garde ce matériau et on change le produit d'entretien", e: "Quelques petites plages restent mates après le clignement." },
  { t: "Inacceptable", c: "On change de matériau", e: "De grandes plages mates : les larmes ne s'étalent pas sur cette lentille." },
];
const mouille = (i, suite) => [
  { question: { titre: "Sa mouillabilité est…", ordre: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: MOUILLE.map(m => ({ t: m.t })), explique: MOUILLE[i].e } },
  ...(suite ? [{ question: { titre: "Qu'est-ce que tu en déduis ?", ordre: true, juste: i, choix: MOUILLE.map(m => ({ t: m.c })), explique: "Le matériau, le produit et les larmes : les trois comptent. Compare avec les larmes vues avant la pose." } }] : []),
];
const NORME_R = { b: [3, 10], choix: ["Trop court, moins de 3 s", "Habituel, de 3 à 10 s", "Long, plus de 10 s"], e: "Sur une lentille, le film tient le plus souvent de 3 à 10 secondes. C'est moins que sur l'œil nu." };
const NORME_S = { b: [3, 10], choix: ["Trop court, moins de 3 s", "Habituel, de 3 à 10 s", "Long, plus de 10 s"], e: "Sur une lentille, le film tient le plus souvent de 3 à 10 secondes. C'est moins que sur l'œil nu." };
const rupture = (T, N) => [
  { dit: "Mesure son temps de rupture : il cligne, puis garde l'œil ouvert, et tu comptes.", bouton: "Faire cligner", surBouton: ouvreOeil },
  { chrono: true, dit: "Regarde toute la lentille. Appuie dès qu'une tache mate s'ouvre.", bouton: "Stop", surBouton: p => { const t = p.lampe.depuis, e = t - T, bon = compte(p, e > -.3 && e < 1.5); p.mes.dit = `${fr(t.toFixed(1))} s : ${e <= -.3 ? "trop tôt" : bon ? "c'est bon" : "c'est tard"}. Le film s'est rompu à ${fr(T.toFixed(1))} s.`; p.vie.garder(false); p.vie.cligner(); }, robot: async p => { for (let i = 0; i < 500 && p.lampe.depuis < T + .5; i++) await new Promise(r => setTimeout(r, 30)); } },
  { question: () => ({ titre: `${poste.mes.dit} C'est…`, ordre: true, juste: T < N.b[0] ? 0 : T <= N.b[1] ? 1 : 2, choix: N.choix.map(t => ({ t })), explique: N.e }) },
];
const prepaSurface = ["Regarde la surface de la lentille juste après un clignement.", [...lumiereLentille, C.g(16, "Grossis à 16 fois.", 25), C.place(0, 0, 1.2, "Centre-toi sur la lentille."), C.net("cornée", "Fais le net sur la surface, à la hauteur de la cornée."), deuxFois("Fais-le cligner deux fois : les larmes doivent recouvrir toute la lentille.")]];
const surfaces = (L, N, ts) => { const l = melange([0, 1, 2]); return l.flatMap((i, k) => [
  k ? { faire: p => p.oeil(porte(L({ sec: i, rompt: ts[i] }))), dit: `Patient ${k + 1} sur 3. Regarde la surface juste après un clignement.`, tab: "patient", bouton: "Je réponds" } : { faire: p => p.oeil(porte(L({ sec: i, rompt: ts[i] }))), dit: prepaSurface[0], criteres: prepaSurface[1] },
  ...mouille(i, true), ...(k === 1 ? [] : rupture(ts[i], N))]); };

// ---------------------------------------------------------------- la rigide : place, diamètre, mouvement
const DIAMS = [{ d: 8.3, t: "Petit", e: "Il manque bien plus de 2 mm pour atteindre le bord de l'iris." }, { d: 9.7, t: "Normal", e: "Elle fait environ 2 mm de moins que l'iris." }, { d: 11, t: "Grand", e: "Elle arrive presque au bord de l'iris." }];
const PLACES = [
  { repos: [0, 0], g: 0, ou: 0 }, { repos: [.9, 0], g: 1, ou: 1 }, { repos: [-.9, 0], g: 1, ou: 2 }, { repos: [0, -1], g: 1, ou: 4 }, { repos: [2.3, 0], g: 2, ou: 1 }, { repos: [-2.3, .1], g: 2, ou: 2 }, { repos: [.1, -2.1], g: 2, ou: 4 },
], OU = ["Elle est centrée", "Vers le nez", "Vers la tempe", "Vers le haut", "Vers le bas"], CENTRES = ["0, optimal", "1, acceptable", "2, inacceptable"];
const centrage = P => [
  { question: { titre: "Son centrage, regard droit :", ordre: true, juste: P.g, note: j => j === P.g ? 1 : Math.abs(j - P.g) === 1 ? .5 : 0, choix: CENTRES.map(t => ({ t })), explique: ["Elle reste au milieu de la cornée.", "Elle est décalée, mais elle couvre la pupille et reste sur la cornée.", "Elle dépasse le limbe. Une petite rigide ne doit jamais le franchir, regard droit."][P.g], montrer: cerne } },
  ...(P.g ? [{ question: { titre: "Décalée de quel côté ? C'est son œil droit.", ordre: true, juste: P.ou, choix: OU.map(t => ({ t })), explique: "Œil droit : le nez est à droite de l'image. Donne toujours le sens avec la note." } }] : []),
];
const AMPL = [{ m: .1, t: "elle ne bouge presque pas", e: "Elle est collée : serrée." }, { m: .65, t: "elle bouge peu", e: "Moins d'un millimètre : un peu serrée." }, { m: 1.5, t: "1 à 2 mm", e: "1 à 2 mm : c'est ce qu'on cherche." }, { m: 2.4, t: "un peu trop", e: "Plus de 2 mm : un peu plate." }, { m: 3.3, t: "beaucoup trop", e: "Elle glisse partout : plate." }];
const VIT = [{ v: .75, t: "Lente" }, { v: 2.6, t: "Normale" }, { v: 9, t: "Rapide" }];
const MOUVS = [
  { k: "regulier", t: "Régulier", e: "Elle descend d'un trait, sans à-coup. C'est ce qu'on veut.", o: { mobile: 1.6 } },
  { k: "irregulier", t: "Irrégulier", e: "Elle change de chemin en descendant.", o: { mobile: 1.8, vitesse: 1.6 } },
  { k: "bascule", t: "Bascule", e: "Elle oscille de haut en bas autour de l'horizontale. On le voit sur une cornée nettement torique.", o: { mobile: 1.7, tor: .5 } },
  { k: "apicale", t: "Rotation apicale", e: "Elle descend en tournant autour du sommet de la cornée. Elle est plate, ou la paupière agit peu.", o: { mobile: 2.5 } },
  { k: "brusque", t: "Brusque", e: "Elle tombe d'un coup, sans freiner.", o: { mobile: 1.8 } },
  { k: "deux", t: "En deux temps", e: "Elle descend, s'arrête, puis finit sa course. Les paupières la freinent.", o: { mobile: 2.2 } },
  { k: "palpebral", t: "Attachement palpébral", e: "Elle suit la paupière du haut, comme accrochée à elle.", o: { mobile: 1, diam: 9.8, repos: [0, 1.2] } },
];

// ---------------------------------------------------------------- la rigide : l'image à la fluorescéine
const RAYONS = [{ r: 7.7, t: "Serrée de 20/100", c: "Un lac vert au centre, un appui sombre autour." }, { r: 7.8, t: "Serrée de 10/100", c: "Un peu plus de vert au centre qu'autour." }, { r: 7.9, t: "Alignée", c: "Un voile faible, presque le même partout." }, { r: 8, t: "Plate de 10/100", c: "Le centre s'assombrit, le vert passe autour." }, { r: 8.1, t: "Plate de 20/100", c: "Un appui sombre au centre, du vert tout autour." }];
const fluos = () => planche("rigides", { ...bleue, g: 10 }, RAYONS.map(r => ({ iris: "marron", graine: 7, fluo: 1, lentille: RIG({ r0: r.r }) })));
const LARGEURS = [{ a: 4.5, l: 11.5, t: "très étroit" }, { a: 4.32, l: 11.5, t: "un peu étroit" }, { a: 4.1, l: 11.5, t: "correct" }, { a: 3.85, l: 11.5, t: "un peu large" }, { a: 3.55, l: 11.5, t: "très large" }];
const HAUTEURS = [{ h: -.68, t: "Faible", e: "Un vert terne : peu de larmes passent sous le bord." }, { h: 0, t: "Correcte", e: "Un vert franc : les larmes circulent." }, { h: 1.1, t: "Excessive", e: "Un vert éclatant : le bord est trop loin de l'œil, il gêne et peut accrocher la paupière." }];
const bordsRig = () => planche("bordsrig", { ...bleue, g: 10 }, LARGEURS.map(b => ({ iris: "marron", graine: 7, fluo: 1, lentille: RIG({ bandeau: b.a, leve: b.l }) })));
const zone = (r, premier) => { const i = RAYONS.indexOf(r), s = i < 2 ? 0 : i === 2 ? 1 : 2; return [
  ...(premier ? [{ question: { titre: "D'abord le centre. Il est…", ordre: true, juste: s, choix: [{ t: "Très vert" }, { t: "À peine vert, comme le reste" }, { t: "Sombre" }], explique: ["Des larmes s'accumulent sous le centre : il est dégagé.", "La lentille suit la cornée.", "Elle touche presque le sommet de la cornée."][s] } },
  { question: { titre: "Puis la zone intermédiaire, entre le centre et l'anneau du bord :", ordre: true, juste: s, choix: [{ t: "Elle appuie, elle est sombre" }, { t: "Elle suit la cornée, ou l'effleure" }, { t: "Elle est dégagée, elle est verte" }], explique: ["Un appui autour : la lentille est serrée.", "Un contact léger : c'est ce qu'on cherche, il aide au centrage.", "Un dégagement autour : la lentille est plate."][s] } }] : []),
  { question: () => { const v = fluos(); return { titre: "Conclus : son image ressemble à…", ordre: true, images: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: RAYONS.map((q, j) => ({ t: q.t, img: v[j], alt: "" })), explique: `${r.c} ${["On aplatit de 0,20 mm.", "On aplatit de 0,10 mm.", "On garde ce rayon.", "On resserre de 0,10 mm.", "On resserre de 0,20 mm."][i]}` }; } },
]; };

// ---------------------------------------------------------------- la rigide : après le retrait
const RETRAITS = [
  { t: "Rien", o: {}, dit: "Ni piqûre sur la cornée, ni marque sur le blanc.", e: "L'œil a bien supporté l'essai." },
  { t: "Une marque sur le blanc", o: { marque: [-1.7, 0, 4.8, 1.3], piqB: [0, 0] }, dit: "Un arc vert sur le blanc, côté tempe.", e: "Le bord de la lentille a appuyé sur la conjonctive : elle a franchi le limbe." },
  { t: "Des piqûres à 3 h et 9 h", o: { cornee: [{ t: "aile", cote: 1, n: 70 }, { t: "aile", cote: -1, n: 70 }] }, dit: "Des piqûres à 3 h et à 9 h.", e: "De chaque côté de la lentille, la cornée a séché. On revoit le bord et le diamètre." },
  { t: "Des piqûres au centre", o: { cornee: [{ t: "points", x: 0, y: 0, rx: 2, ry: 2, n: 60, voile: 0 }] }, dit: "Des piqûres au centre de la cornée.", e: "La lentille a frotté le sommet : elle est trop plate." },
];
const retrait = i => ({ question: { titre: "Après le retrait, tu vois…", ordre: true, juste: i, choix: RETRAITS.map(r => ({ t: r.t })), explique: RETRAITS[i].e } });

// ---------------------------------------------------------------- la rigide : la fiche
const FICHES_R = [
  { r: 0, l: { r0: 7.7, bandeau: 4.32, haut: -.68, mobile: .65, vitesse: .75, rompt: 5.2 }, sec: 0, but: 1, g: 0, ou: 0, amp: 1, vit: 0, mv: 0, fr: 0, larg: 1, hau: 0, ret: 0, dit: "Lentille serrée de 20/100 : elle bouge peu, son bord est étroit. J'aplatis de 0,20 mm." },
  { r: 2, l: { rompt: 5.6 }, sec: 0, but: 1, g: 0, ou: 0, amp: 2, vit: 1, mv: 0, fr: 0, larg: 2, hau: 1, ret: 0, dit: "Lentille alignée, centrée, mobile. Je garde cette lentille." },
  { r: 4, l: { r0: 8.1, bandeau: 3.85, haut: 1.1, mobile: 3.2, mouv: "apicale", repos: [0, -1], retard: 1, rompt: 5 }, sec: 0, but: 1, g: 1, ou: 4, amp: 4, vit: 0, mv: 3, fr: 1, larg: 3, hau: 2, ret: 3, dit: "Lentille plate de 20/100 : elle bouge trop et descend. Je resserre de 0,20 mm." },
  { r: 2, l: { sec: 2, rompt: 1.4 }, sec: 2, but: 0, g: 0, ou: 0, amp: 2, vit: 1, mv: 0, fr: 0, larg: 2, hau: 1, ret: 0, dit: "Lentille alignée, mais la mouillabilité est inacceptable. Je garde le rayon et je change de matériau." },
];
const ficheR1 = f => ({ titre: "Sa fiche, lentille en place", rangs: [
  { titre: "La surface", k: "sec", t: "Mouillabilité", choix: ["Opt.", "Acc.", "Inacc."], juste: f.sec, note: true }, { k: "but", t: "Rupture", choix: ["< 3 s", "3 à 10 s", "> 10 s"], juste: f.but },
  { titre: "La place", k: "cen", t: "Centrage", choix: ["0", "1", "2"], juste: f.g, note: true }, { k: "ou", t: "Décentrement", choix: ["Aucun", "Nez", "Tempe", "Haut", "Bas"], juste: f.ou, n: 3 }, { k: "fr", t: "Limbe franchi, regard en haut", choix: ["Non", "Un peu", "Trop"], juste: f.fr, note: true },
  { titre: "Le mouvement", k: "amp", t: "Amplitude", choix: CRANS, juste: f.amp, note: true }, { k: "vit", t: "Vitesse", choix: ["Lente", "Normale", "Rapide"], juste: f.vit, note: true }, { k: "mv", t: "Type", choix: ["Régulier", "Irrégulier", "Bascule", "Rotation apicale", "Brusque", "En deux temps", "Att. palpébral"], juste: f.mv, n: 2 }], explique: "Un cran d'écart est accepté pour les notes." });
const ficheR2 = f => ({ titre: "Sa fiche, image à la fluorescéine", planche: fluos, rangs: [
  { k: "ray", t: "L'image, dans l'ordre des photos", choix: ["Serrée 20", "Serrée 10", "Alignée", "Plate 10", "Plate 20"], juste: f.r, note: true, n: 3 }, { titre: "Le dégagement au bord", k: "larg", t: "Largeur", choix: CRANS, juste: f.larg, note: true }, { k: "hau", t: "Hauteur", choix: ["Faible", "Correcte", "Excessive"], juste: f.hau, note: true }], explique: RAYONS[f.r].c });
const prochaineR = f => { const d = (2 - f.r) / 10, r0 = RAYONS[f.r].r, n = x => fr(x.toFixed(2)), p = -3 + d * 5, P = x => dioptrie(+x.toFixed(2)).replace(/^(.\d+)$/, "$1,00"); return [
  { question: { titre: `Son rayon est de ${n(r0)} mm. La prochaine lentille :`, ordre: true, juste: [7.5, 7.7, 7.9, 8.1, 8.3].indexOf(7.9), choix: [7.5, 7.7, 7.9, 8.1, 8.3].map(v => ({ t: n(v) + " mm" })), explique: d ? `${d > 0 ? "Serrée : on aplatit, le rayon augmente" : "Plate : on resserre, le rayon diminue"} de ${n(Math.abs(d))} mm.` : f.sec ? "Alignée : le rayon ne bouge pas. C'est le matériau qui change." : "Alignée : on garde ce rayon." } },
  ...(d ? [{ question: { titre: "Sa puissance était de −3,00. Avec le nouveau rayon, tu commandes :", ordre: true, juste: [-4, -3, -2].indexOf(p), choix: [-4, -3, -2].map(v => ({ t: P(v) })), explique: `0,10 mm de rayon vaut 0,50 D. ${d > 0 ? "En aplatissant, on perd un verre de larmes positif : on ajoute +1,00." : "En resserrant, on gagne un verre de larmes positif : on ajoute −1,00."}` } }] : []),
]; };

const RIGIDE_L = [
  {
    id: "r-pose", titre: "Avant de poser la rigide", court: "L'étui, les mains, la lentille, le patient", patient: {}, depart: { ...enDouxL }, etapes: () => [
      { faire: p => p.oeil(quelquun()), dit: "Il vient essayer une lentille rigide. Tu as déjà examiné son œil.", bouton: "Continuer" },
      { question: { titre: "Tu commences par…", choix: [{ t: "Ouvrir l'étui et sortir les produits, puis te laver les mains" }, { t: "Te laver les mains, puis ouvrir l'étui", si: "L'étui et les flacons ne sont pas propres : il faudrait te relaver les mains." }, { t: "Poser la lentille, puis te laver les mains", si: "Les mains se lavent avant de toucher la lentille et l'œil." }], explique: "Ensuite, tu ne touches plus rien d'autre : ni cheveux, ni vêtements." } },
      { question: { titre: "Avant de la poser, tu cherches sur la lentille…", plusieurs: true, choix: [{ t: "Un bord ébréché", bon: true }, { t: "Une rayure", bon: true }, { t: "Un dépôt", bon: true }, { t: "Un trait à 6 heures", si: "Le trait repère est sur les souples toriques." }], explique: "Dis ta conclusion à voix haute, le jury ne la devine pas." } },
      auJury("La lentille est propre et intacte. Je la masse, je la rince, je peux la poser.", [["La lentille est bonne.", "Dis ce que tu as vérifié : le bord, les rayures, les dépôts."], ["Je la pose et je regarderai après.", "On ne pose jamais une lentille sans l'avoir regardée."]], "Une goutte de solution multifonction dans la lentille rend la pose plus douce."),
      { question: { titre: "Que lui dis-tu avant la pose ?", choix: [{ t: "« Vous allez sentir un grain de sable et larmoyer un peu. C'est normal, on s'y habitue. »" }, { t: "« Vous ne sentirez rien. »", si: "Il sentira la lentille, et il ne te croira plus." }, { t: "« Si ça pique, on arrête tout. »", si: "La gêne est attendue au début. Une vraie douleur, elle, fait retirer la lentille." }], explique: "Un patient prévenu ferme moins l'œil." } },
      { question: { titre: "Pendant la pose, il regarde…", choix: [{ t: "Droit devant" }, { t: "En haut", si: "La lentille se poserait trop bas." }, { t: "En bas", si: "En bas, c'est après la pose, si elle le gêne." }], explique: "Tu tiens les deux paupières au bord, puis tu les relâches doucement." } },
      { faire: p => p.oeil(porte(RIG({ mobile: 2.6, vitesse: 1.4 }))), dit: "Elle est posée, et elle le gêne.", tab: "patient", criteres: [C.regard("b", "Dans <b>Patient</b>, fais-le regarder en bas : la paupière touche moins le bord.")] },
      { faire: p => p.regarder("d"), dit: "Il larmoie : la lentille flotte et bouge trop pour être jugée.", bouton: "Continuer" },
      { question: { titre: "Avant de juger la lentille, on attend d'habitude…", ordre: true, juste: 1, choix: [{ t: "2 minutes" }, { t: "20 à 30 minutes" }, { t: "2 heures" }], explique: "Le temps que les larmes de la pose passent. À l'examen, dis-le au jury, même si tu continues tout de suite." } },
    ],
    fin: { jury: "La lentille est propre et intacte. D'habitude, j'attends 20 à 30 minutes avant de la juger.", retenir: [["Étui et produits", "ouverts avant de se laver les mains"], ["La lentille", "bord, rayures, dépôts"], ["Puis", "massée et rincée"], ["À la pose", "regard droit devant"], ["Si elle gêne", "regard en bas"], ["Attente", "20 à 30 minutes"]] },
  },
  {
    id: "r-surface", titre: "Mouillabilité de la rigide", court: "Les larmes s'étalent-elles dessus ?", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => surfaces(RIG, NORME_R, [6.4, 4.8, 1.4]),
    fin: { jury: "Mouillabilité optimale, rupture à 4 secondes : je garde ce matériau.", retenir: [["Lumière", "diffuse, 16 à 25 fois"], ["Quand", "juste après un clignement"], ["Optimale", "on garde le matériau"], ["Acceptable", "on garde, on change le produit"], ["Inacceptable", "on change de matériau"], ["Rupture", "le plus souvent de 3 à 10 s"]] },
  },
  {
    id: "r-place", titre: "Diamètre et centrage", court: "Trop petite ? Décalée de quel côté ?", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const d = melange([0, 1, 2]), P = melange([pioche(PLACES.slice(1, 4)), pioche(PLACES.slice(4)), PLACES[0]]), a = pioche([0, 1]); return [
      { faire: p => p.oeil(porte(RIG({ diam: DIAMS[d[0]].d }))), dit: "Regarde toute la lentille d'un coup.", criteres: [...lumiereLentille, C.g(10, "Reste à 10 fois : l'iris entier doit tenir dans l'image."), C.place(0, 0, 1, "Centre-toi sur l'iris.")] },
      ...d.slice(0, 2).flatMap((i, k) => [...(k ? [nouveau(porte(RIG({ diam: DIAMS[i].d })), "Deuxième patient. Compare la lentille à l'iris.")] : []), { question: { titre: "Son diamètre est…", ordre: true, juste: i, choix: DIAMS.map(x => ({ t: x.t })), explique: `${DIAMS[i].e} On cherche environ 2 mm de moins que l'iris.`, montrer: cerne } }]),
      nouveau(porte(RIG(a ? { diam: 9.8, repos: [0, 1.25], mouv: "palpebral", mobile: 1 } : { diam: 9 })), "Troisième patient. Regarde où sont les paupières par rapport à la lentille, et fais-le cligner."),
      { question: { titre: "Cette lentille est portée…", ordre: true, juste: a, choix: [{ t: "Entre les deux paupières : adaptation intra-palpébrale" }, { t: "Sous la paupière du haut : adaptation sous-palpébrale" }], explique: a ? "La paupière du haut couvre son bord, la tient et la centre." : "Elle se tient au milieu, sans l'aide de la paupière du haut." } },
      ...P.flatMap((q, k) => [nouveau(porte(RIG({ repos: q.repos })), `Regard droit devant. Lentille ${k + 1} sur 3 : où se pose-t-elle ?`), ...centrage(q)]),
      { faire: p => p.oeil(porte(RIG({ mouv: "irregulier", mobile: 2.4, vitesse: 1.2, repos: [.3, -.6] }))), dit: "Dernière lentille.", tab: "patient", criteres: [deuxFois("Fais-le cligner deux fois : revient-elle toujours à la même place, par le même chemin ?")] },
      { question: { titre: "Après chaque clignement, sa position est…", ordre: true, juste: 1, choix: [{ t: "Stable" }, { t: "Instable" }], explique: "Elle part d'un côté, puis de l'autre. Note le centrage, son sens, et s'il est stable." } },
    ]; },
    fin: { jury: "Diamètre normal, adaptation intra-palpébrale, centrage 1 vers la tempe, stable.", retenir: [["Diamètre", "environ 2 mm de moins que l'iris"], ["Intra-palpébrale", "entre les deux paupières"], ["Sous-palpébrale", "la paupière du haut la tient"], ["Centrage 0", "au milieu"], ["Centrage 1", "décalée, mais sur la cornée"], ["Centrage 2", "elle franchit le limbe"], ["Toujours dire", "le sens, et si c'est stable"]] },
  },
  {
    id: "r-mobilite", titre: "Amplitude et vitesse", court: "De combien elle bouge, comment elle revient", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const A = [2, ...melange([pioche([0, 1]), pioche([3, 4])])], V = melange([0, 1, 2]); return [
      ...A.flatMap((i, k) => [
        { faire: p => p.oeil(porte(RIG({ mobile: AMPL[i].m }))), dit: k ? `Lentille ${k + 1} sur 3.` : "Regard droit devant. Suis le bord de la lentille après le clignement.", tab: k ? "patient" : undefined, criteres: [...(k ? [] : [...lumiereLentille, C.g(10, "Reste à 10 ou 16 fois.", 16), C.place(0, 0, 1.5, "Centre-toi sur la lentille.")]), deuxFois()] },
        auCran("Son amplitude, de serrée à plate :", i, AMPL.map(a => a.t), AMPL[i].e)]),
      { faire: p => p.oeil(porte(RIG({ mobile: 2, vitesse: VIT[V[0]].v }))), dit: "Maintenant la vitesse. Regarde en combien de temps elle revient à sa place.", tab: "patient", criteres: [deuxFois()] },
      ...V.flatMap((i, k) => [...(k ? [{ faire: p => essayer(p, RIG({ mobile: 2, vitesse: VIT[i].v })), dit: `Vitesse ${k + 1} sur 3.`, tab: "patient", criteres: [deuxFois()] }] : []), { question: { titre: "Elle se recentre à une vitesse…", ordre: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: VIT.map(v => ({ t: v.t })), explique: ["Elle traîne plus d'une seconde avant de se poser.", "Elle descend sans traîner ni tomber.", "Elle retombe d'un coup."][i] } }]),
    ]; },
    fin: { jury: "Amplitude 0, environ 1,5 mm, vitesse de recentrage normale.", retenir: [["−2, −1", "serrée, elle bouge peu"], ["0", "1 à 2 mm au clignement"], ["+1, +2", "plate, elle bouge trop"], ["Vitesse", "lente, normale ou rapide"], ["Regard", "droit devant, sans bouger la tête"]] },
  },
  {
    id: "r-types", titre: "Les sept mouvements", court: "Régulier, brusque, en deux temps…", patient: {}, depart: { ...enDouxL }, etapes: () => { const q = melange(MOUVS).slice(0, 5); return [
      ...MOUVS.map((m, i) => ({ faire: p => i ? essayer(p, RIG({ mouv: m.k, ...m.o })) : (p.oeil(porte(RIG({ mouv: m.k, ...m.o }), { iris: "marron", peau: "medium" })), p.vie.cligner()), dit: `<b>${m.t}.</b> ${m.e}`, tab: "patient", bouton: "J'ai vu" })),
      ...q.flatMap((m, i) => [{ faire: p => essayer(p, RIG({ mouv: m.k, ...m.o })), dit: `À toi, ${i + 1} sur 5.`, tab: "patient", criteres: [deuxFois("Fais-le cligner deux fois ou plus.")], bouton: "Je réponds" }, { question: { titre: "Ce mouvement est…", choix: [m, ...melange(MOUVS.filter(x => x !== m)).slice(0, 3)].map(x => ({ t: x.t })), explique: m.e } }]),
    ]; },
    fin: { jury: "Le mouvement est régulier.", retenir: [["Régulier", "d'un trait : c'est le but"], ["Bascule", "cornée nettement torique"], ["Rotation apicale", "plate, ou paupière qui agit peu"], ["Brusque", "elle tombe d'un coup"], ["En deux temps", "les paupières la freinent"], ["Attachement palpébral", "elle suit la paupière du haut"]] },
  },
  {
    id: "r-regards", titre: "Regard en haut, nez, tempe", court: "Franchit-elle le limbe ?", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const cas = melange([{ r: .35, i: 0 }, { r: 1.55, i: 1 }, { r: 2.7, i: 2 }]), marque = pioche([0, 1]), FR = ["Aucun", "Un léger franchissement", "Un franchissement important"], bas = surLOeil(0, -5, 1.3, "Suis le bas de l'iris : le bord de la lentille est là."); return [
      { faire: p => p.oeil(porte(RIG({ retard: cas[0].r }))), dit: "Fais-le regarder en haut et suis le bord du bas.", criteres: [...lumiereLentille, C.regard("h", "Dans <b>Patient</b>, fais-le regarder en haut."), C.g(10, "Garde 10 ou 16 fois.", 16), bas] },
      ...cas.flatMap((c, k) => [...(k ? [{ faire: p => { p.oeil(porte(RIG({ retard: c.r }))); }, dit: `Patient ${k + 1} sur 3.`, criteres: [C.regard("h", "Dans <b>Patient</b>, fais-le regarder en haut."), bas], bouton: "Je réponds" }] : []), { question: { titre: "Le bord de la lentille passe-t-il sur le blanc ?", ordre: true, juste: c.i, note: j => j === c.i ? 1 : c.i && j ? .5 : 0, choix: FR.map(t => ({ t })), explique: ["Tout le bord reste sur la cornée.", "Il dépasse à peine le limbe. Note-le, et cherche une marque sur le blanc après le retrait.", "Elle quitte largement la cornée : elle est trop mobile."][c.i] } }]),
      { faire: p => { p.oeil(quelquun({ marque: marque ? [0, -1.75, 4.8, 1.3] : [0, 0, 1, 0] })); p.poser({ ...enBleuL, y: -2 }); p.geste("fluo"); }, dit: "Tu retires la lentille et tu mets du colorant. Regarde le blanc, sous l'iris.", tab: "patient", criteres: [C.geste("tirer", p => p.main === "bas", "Baisse la paupière du bas pour bien voir.")], bouton: "Je réponds" },
      { question: { titre: "Le bord de la lentille a-t-il marqué le blanc ?", ordre: true, juste: marque, choix: [{ t: "Non" }, { t: "Oui" }], explique: marque ? "Un arc vert sur la conjonctive : le bord l'a marquée." : "La conjonctive n'est pas marquée." } },
      { faire: p => { p.oeil(porte(RIG({ retard: .8 }))); p.poser({ ...enDouxL }); }, dit: "Dernier patient. Il regarde vers son nez : c'est son œil droit.", criteres: [C.regard("t", "Fais-le regarder vers la droite de l'image : c'est son nez."), surLOeil(-5, 0, 1.4, "Suis le bord de l'iris, côté tempe.")] },
      { question: { titre: "Pendant que l'œil tourne vers le nez, la lentille…", choix: [{ t: "Se décale un peu vers la tempe" }, { t: "Part en avant, vers le nez", si: "Elle reste en arrière de l'œil." }, { t: "Reste exactement au centre", si: "Regarde encore : elle est restée un peu en arrière." }], explique: "Un léger retard, à l'opposé du regard, est normal." } },
      { question: { titre: "Vers le nez ou la tempe, avec 2 à 2,5 mm de moins que l'iris, la lentille peut-elle franchir le limbe ?", ordre: true, juste: 0, choix: [{ t: "Non" }, { t: "Oui, un peu, si le blanc n'est pas marqué", si: "Même sans marque, on cherche une lentille qui reste sur la cornée." }], explique: "Le bord doit rester sur la cornée, même quand l'œil tourne." } },
    ]; },
    fin: { jury: "En regard haut, léger franchissement du limbe, sans marque au colorant. Pas de franchissement vers le nez ni la tempe.", retenir: [["Le but", "le bord reste sur la cornée, dans tous les regards"], ["S'il franchit", "note le côté, et si c'est un peu ou beaucoup"], ["Léger retard", "normal, à l'opposé du regard"], ["La marque", "se cherche au colorant, après le retrait"]] },
  },
  {
    id: "r-fluo", titre: "L'image à la fluorescéine", court: "Centre, zone intermédiaire, toricité", patient: {}, depart: { ...enDouxL }, etapes: () => { const l = melange([pioche([0, 1]), 2, pioche([3, 4])]), t = pioche([.35, .6]); return [
      { question: { titre: "Avant d'analyser l'image, tu demandes…", choix: [{ t: "La géométrie de la lentille" }, { t: "Le prix de la lentille", si: "Ça ne change pas l'image." }, { t: "L'âge du patient", si: "Ça ne change pas l'image sous la lentille." }], explique: "Sphérique, asphérique, multicourbe, torique : l'image normale n'est pas la même." } },
      { faire: p => p.oeil(porte(RIG({ r0: RAYONS[l[0]].r }), { iris: "marron" })), dit: "Géométrie sphérique, multicourbe.", criteres: [...lumiereFluo, C.g(10, "Garde toute la lentille dans l'image."), C.place(0, 0, 1.5, "Centre-toi sur la lentille.")] },
      { dit: "Vert : des larmes sous la lentille. Sombre : elle touche presque. Lis le centre, puis autour, puis le bord.", bouton: "J'ai regardé" },
      ...l.flatMap((i, k) => [...(k ? [{ faire: p => { p.oeil(porte(RIG({ r0: RAYONS[i].r }))); p.geste("fluo"); }, dit: `Patient ${k + 1} sur 4. Le centre, autour, le bord.`, bouton: "J'ai regardé" }] : []), ...zone(RAYONS[i], k < 2)]),
      { faire: p => { p.oeil(porte(RIG({ tor: t, mouv: "bascule" }))); p.geste("fluo"); }, dit: "Dernier patient, même lentille sphérique.", bouton: "J'ai regardé" },
      { question: { titre: "Cette image montre une cornée…", ordre: true, juste: 1, choix: [{ t: "Sphérique" }, { t: "Torique" }], explique: "Une bande sombre couchée, du vert en haut et en bas : c'est l'image en diabolo." } },
      { question: () => { const T = [0, .2, .35, .6], v = planche("toricites", { ...bleue, g: 10 }, T.map(x => ({ iris: "marron", graine: 7, fluo: 1, lentille: RIG({ tor: x }) }))), j = T.indexOf(t); return { titre: "Estime l'écart entre ses deux rayons :", ordre: true, images: true, juste: j, note: k => k === j ? 1 : Math.abs(k - j) === 1 ? .5 : 0, choix: T.map((x, k) => ({ t: x ? `${fr(x.toFixed(2))} mm` : "Aucun", img: v[k], alt: "" })), explique: `Plus la bande sombre est mince et le vert vif, plus la cornée est torique. ${t >= .4 ? "Ici, on pense à une face arrière torique." : "Ici, une sphérique peut encore convenir, si elle est stable."}` }; } },
    ]; },
    fin: { jury: "Géométrie sphérique. Centre dégagé, appui autour : la lentille est serrée de 20/100.", retenir: [["D'abord", "demander la géométrie"], ["Centre vert", "serrée"], ["Centre sombre", "plate"], ["Autour, contact léger", "ce qu'on cherche"], ["Diabolo", "cornée torique"], ["Colorant", "peu, sinon tout est vert"], ["Conclure", "alignée, serrée ou plate, et de combien de centièmes"]] },
  },
  {
    id: "r-bord", titre: "Le dégagement au bord", court: "Sa largeur, de −2 à +2, et sa hauteur", patient: {}, depart: { ...enDouxL }, etapes: () => { const W = melange([pioche([0, 1]), 2, pioche([3, 4])]), H = melange([0, 1, 2]); return [
      { faire: p => p.oeil(porte(RIG({ bandeau: LARGEURS[W[0]].a }))), dit: "L'anneau vert du bord laisse passer les larmes. Regarde sa largeur.", criteres: [...lumiereFluo, C.angle(40, 50, "Écarte la lampe vers 45°.", 0, [30, 60]), C.g(25, "Grossis à 25 fois.", 25, [16, 25]), C.place(-4.2, -.3, 1, "Va sur le bord de la lentille, côté tempe.")] },
      ...W.flatMap((i, k) => [...(k ? [{ faire: p => { p.oeil(porte(RIG({ bandeau: LARGEURS[i].a }))); p.geste("fluo"); }, dit: `Lentille ${k + 1} sur 3. Regarde la largeur de l'anneau.`, bouton: "Je réponds" }] : []), { question: () => { const v = bordsRig(); return { titre: "La largeur du dégagement :", ordre: true, images: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: LARGEURS.map((b, j) => ({ t: `${CRANS[j]}, ${b.t}`, img: v[j], alt: "" })), explique: ["Trop peu de larmes passent sous la lentille.", "Un peu juste pour l'échange des larmes.", "Environ un demi-millimètre : les larmes circulent.", "Un peu large.", "Trop large : le bord gêne, et la lentille se tient mal."][i] }; } }]),
      ...H.flatMap((i, k) => [{ faire: p => { p.oeil(porte(RIG({ haut: HAUTEURS[i].h }))); p.geste("fluo"); }, dit: k ? `Lentille ${k + 1} sur 3. Regarde si le vert est terne, franc ou éclatant.` : "Maintenant sa hauteur. Plus le vert est vif, plus le bord est loin de l'œil.", bouton: "Je réponds" }, { question: { titre: "La hauteur du dégagement est…", ordre: true, juste: i, note: j => j === i ? 1 : Math.abs(j - i) === 1 ? .5 : 0, choix: HAUTEURS.map(h => ({ t: h.t })), explique: HAUTEURS[i].e } }]),
      { question: { titre: "Une géométrie sphéro-asphérique a un anneau…", choix: [{ t: "Plus fin qu'une multicourbe" }, { t: "Plus large qu'une multicourbe", si: "C'est l'inverse." }, { t: "Absent", si: "Sans dégagement, les larmes ne circuleraient plus." }], explique: "Un anneau fin y est normal : demande toujours la géométrie avant de noter." } },
    ]; },
    fin: { jury: "Dégagement au bord : largeur 0, hauteur correcte.", retenir: [["Sert à", "échanger les larmes"], ["Réglage", "25 fois, lampe vers 45°"], ["Largeur", "de −2 à +2, environ 0,5 mm au mieux"], ["Hauteur", "plus le vert est vif, plus elle est grande"], ["Sphéro-asphérique", "anneau plus fin, c'est normal"]] },
  },
  {
    id: "r-retrait", titre: "Retirer et contrôler l'œil", court: "Une marque ? Des piqûres ?", patient: {}, depart: { ...enDouxL }, etapes: () => { const l = melange([0, 1, 2, 3]).slice(0, 3); return [
      { faire: p => p.oeil(porte(RIG())), dit: "L'analyse est finie, tu vas la retirer.", bouton: "Continuer" },
      { question: { titre: "Avant de toucher l'œil…", choix: [{ t: "Tu te laves encore les mains" }, { t: "Tu remets du colorant", si: "Le colorant, c'est après le retrait." }, { t: "Tu retires directement", si: "Tu as touché l'appareil et la feuille : les mains se relavent." }], explique: "Le jury regarde l'hygiène du début à la fin." } },
      { question: { titre: "Pour prendre les paupières et retirer la lentille, il regarde…", choix: [{ t: "Droit devant" }, { t: "En bas", si: "La lentille glisserait sous la paupière." }, { t: "Vers le nez", si: "La lentille se décalerait vers la tempe." }], explique: "Annonce-le avant de poser les doigts." } },
      { faire: p => { p.oeil(quelquun(RETRAITS[l[0]].o)); }, dit: "Elle est retirée. Contrôle la cornée et le blanc.", criteres: [...lumiereFluo, C.g(10, "Garde 10 ou 16 fois.", 16)], bouton: "J'ai regardé" },
      ...l.flatMap((i, k) => [...(k ? [{ faire: p => { p.oeil(quelquun(RETRAITS[i].o)); p.geste("fluo"); }, dit: `Patient ${k + 1} sur 3, lentille retirée. Fais le tour de la cornée et du blanc.`, bouton: "J'ai regardé" }] : []), retrait(i)]),
      auJury(RETRAITS[l[2]].dit, RETRAITS.filter((r, i) => i !== l[2]).slice(0, 2).map(r => [r.dit, "Ce n'est pas ce que montrait le dernier œil."]), "Note aussi quand il n'y a rien."),
    ]; },
    fin: { jury: "Après le retrait, pas de marque sur la conjonctive, pas de piqûre sur la cornée.", retenir: [["Mains", "lavées encore une fois"], ["Regard", "droit devant"], ["Colorant", "après le retrait"], ["On cherche", "une marque sur le blanc, des piqûres sur la cornée"], ["On écrit", "tout, même le normal"]] },
  },
  {
    id: "r-fiche", titre: "La fiche complète, rigide", court: "Un patient, toute la vérification", patient: {}, depart: { ...enDouxL }, etapes: () => { const f = pioche(FICHES_R), oeil_ = quelquun(); return [
      { faire: p => p.oeil({ ...oeil_, lentille: RIG({ ...f.l }) }), dit: "Vérifie tout : la surface, la rupture, la place, le mouvement, le regard en haut. Puis remplis sa fiche.", feuille: () => ficheR1(f), bouton: "Sa fiche" },
      { faire: p => { p.regarder("d"); p.vie.garder(false); p.poser({ ...enBleuL }); p.geste("fluo"); }, dit: "Le colorant est posé. Lis l'image : le centre, autour, le bord.", feuille: () => ficheR2(f), bouton: "Sa fiche" },
      { faire: p => { p.oeil({ ...oeil_, ...RETRAITS[f.ret].o }); p.geste("fluo"); }, dit: "La lentille est retirée. Contrôle l'œil.", bouton: "J'ai regardé" },
      retrait(f.ret), ...prochaineR(f),
      auJury(f.dit, FICHES_R.filter(x => x !== f).slice(0, 2).map(x => [x.dit, "Reprends ta fiche : ce n'est pas ce que tu as noté."]), "Une phrase : ce que tu as vu, puis ce que tu changes."),
    ]; },
    fin: { retenir: [["Ordre", "surface, place, mouvement, regards, image, retrait"], ["Serrée", "on aplatit, on ajoute du plus"], ["Plate", "on resserre, on ajoute du moins"], ["0,10 mm", "0,50 D"], ["Conclure", "ce qu'on garde, ce qu'on change"]], mot: "Recommence : il y a plusieurs patients." },
  },
].map(l => ({ note: true, verif: true, ...l }));

// ---------------------------------------------------------------- la souple
const AMPS = [{ m: .02, t: "elle est figée", e: "Aucun mouvement : elle est serrée." }, { m: .12, t: "elle bouge à peine", e: "Un dixième de millimètre : un peu serrée." }, { m: .36, t: "0,2 à 0,5 mm", e: "Quelques dixièmes : c'est ce qu'on cherche." }, { m: .8, t: "un peu trop", e: "Plus d'un demi-millimètre : un peu plate." }, { m: 1.4, t: "beaucoup trop", e: "Plus d'un millimètre : elle est plate." }];
// le faux mouvement se note avant −2 : la lentille colle, c'est la conjonctive qui bouge avec elle
const FAUX = { m: .5, tire: 1, t: "faux mouvement, les vaisseaux partent avec elle", e: "Le bord garde la même place sur les vaisseaux : la lentille colle, et le blanc glisse avec elle. Elle est serrée." }, AMPS_S = [FAUX, ...AMPS], CRANS_S = ["FM", ...CRANS];
const RETARDS = [{ r: 0, t: "elle suit l'œil, sans glisser", e: "Le débord ne change pas : elle colle à l'œil, elle est serrée." }, { r: .25, t: "elle glisse à peine", e: "Le débord change à peine." }, { r: .65, t: "elle glisse un peu, la cornée reste couverte", e: "Environ un demi-millimètre de retard, à l'opposé du regard." }, { r: 1.15, t: "elle glisse nettement, son bord touche le limbe", e: "Plus d'un millimètre de retard : elle est un peu plate." }, { r: 2, t: "elle découvre la cornée", e: "Du côté du regard, un croissant de cornée n'est plus couvert : elle est plate." }];
const POUSSES = [{ m: .01, v: .5, t: "elle ne se décolle pas", e: "Il faut forcer, et elle revient à peine : serrée." }, { m: .12, v: 1, t: "elle part mal et revient lentement", e: "Un peu serrée." }, { m: .36, v: 2.4, t: "elle part facilement et revient seule", e: "C'est ce qu'on cherche." }, { m: .8, v: 5, t: "elle part très facilement et revient vite", e: "Un peu plate." }, { m: 1.4, v: 9, t: "elle file au moindre contact", e: "Plate." }];
const DIAMS_S = [{ d: 12.4, t: "Petit", e: "Son bord dépasse à peine le limbe." }, { d: 14.2, t: "Optimal", e: "Elle dépasse le limbe de 1 à 1,5 mm tout autour." }, { d: 15.9, t: "Grand", e: "Elle déborde largement sur le blanc." }];
const PLACES_S = [{ repos: [0, 0], g: 0, ou: 0, c: 0 }, { repos: [.65, 0], g: 1, ou: 1, c: 0 }, { repos: [-.65, 0], g: 1, ou: 2, c: 0 }, { repos: [-2, 0], g: 2, ou: 2, c: 1 }, { repos: [2, .1], g: 2, ou: 1, c: 1 }];
const suisBord = C.place(-5.9, -3.4, 1.2, "Va en bas, côté tempe : le bord de la lentille passe là, sur le blanc.");
const FICHES_S = [
  { l: { mobile: .02, vitesse: .8, retard: 0, rompt: 6.5 }, sec: 0, but: 1, dia: 1, rec: 0, g: 0, ou: 0, amp: 0, ver: 0, pu: 0, i: 0, dit: "Lentille serrée : figée au clignement, elle ne se décolle pas. Je prends un rayon plus grand." },
  { l: { mobile: .5, tire: 1, vitesse: 2.6, retard: 0, rompt: 6 }, sec: 0, but: 1, dia: 1, rec: 0, g: 0, ou: 0, amp: -1, ver: 0, pu: 0, i: 0, dit: "Lentille serrée : au clignement c'est un faux mouvement, la conjonctive part avec elle. Je prends un rayon plus grand." },
  { l: { rompt: 6 }, sec: 0, but: 1, dia: 1, rec: 0, g: 0, ou: 0, amp: 2, ver: 2, pu: 2, i: 1, dit: "Lentille bien adaptée : centrée, couvrante, mobile. Je la garde." },
  { l: { mobile: 1.4, vitesse: 7, retard: 2, repos: [.65, 0], rompt: 5 }, sec: 0, but: 1, dia: 1, rec: 0, g: 1, ou: 1, amp: 4, ver: 4, pu: 4, i: 2, dit: "Lentille plate : elle glisse et découvre la cornée. Je prends un rayon plus petit." },
  { l: { sec: 2, rompt: 1.6 }, sec: 2, but: 0, dia: 1, rec: 0, g: 0, ou: 0, amp: 2, ver: 2, pu: 2, i: 3, dit: "Lentille bien placée, mais mouillabilité inacceptable. Je garde la géométrie et je change de matériau." },
];
const ficheS = f => ({ titre: "Sa fiche", rangs: [
  { titre: "La surface", k: "sec", t: "Mouillabilité", choix: ["Opt.", "Acc.", "Inacc."], juste: f.sec, note: true }, { k: "but", t: "Rupture", choix: ["< 3 s", "3 à 10 s", "> 10 s"], juste: f.but },
  { titre: "La place", k: "dia", t: "Diamètre", choix: ["Petit", "Optimal", "Grand"], juste: f.dia }, { k: "rec", t: "Recouvrement", choix: ["Complet", "Incomplet"], juste: f.rec }, { k: "cen", t: "Centrage", choix: ["0", "1", "2"], juste: f.g, note: true }, { k: "ou", t: "Décentrement", choix: ["Aucun", "Nez", "Tempe", "Haut", "Bas"], juste: f.ou, n: 3 },
  { titre: "Le mouvement", k: "amp", t: "Au clignement", choix: CRANS_S, juste: f.amp + 1, note: true }, { k: "vn", t: "Regard vers le nez", choix: CRANS, juste: f.ver, note: true }, { k: "vt", t: "Regard vers la tempe", choix: CRANS, juste: f.ver, note: true }, { k: "vh", t: "Regard en haut", choix: CRANS, juste: f.ver, note: true }, { k: "pu", t: "Push-up", choix: CRANS, juste: f.pu, note: true }], explique: "Un cran d'écart est accepté pour les notes." });

const SOUPLE_L = [
  {
    id: "s-surface", titre: "Mouillabilité de la souple", court: "Le film sur la lentille, et sa rupture", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => surfaces(SOU, NORME_S, [11, 6, 1.8]),
    fin: { jury: "Mouillabilité optimale, rupture à 7 secondes.", retenir: [["Lumière", "diffuse, 16 à 25 fois"], ["Optimale", "aucune plage mate"], ["Acceptable", "quelques petites plages"], ["Inacceptable", "de grandes plages : on change de matériau"], ["Rupture", "le plus souvent de 3 à 10 s"]] },
  },
  {
    id: "s-place", titre: "Recouvrement et centrage", court: "Elle doit couvrir toute la cornée", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const d = melange([0, 1, 2]), P = melange([PLACES_S[0], pioche(PLACES_S.slice(1, 4)), pioche(PLACES_S.slice(4))]); return [
      ...d.flatMap((i, k) => [k ? nouveau(porte(SOU({ diam: DIAMS_S[i].d })), `Lentille ${k + 1} sur 3. De combien dépasse-t-elle sur le blanc ?`) : { faire: p => p.oeil(porte(SOU({ diam: DIAMS_S[i].d }))), dit: "Trouve le bord de la lentille, sur le blanc, et suis-le.", criteres: [...lumiereLentille, C.g(10, "Reste à 10 fois : la lentille entière doit tenir dans l'image."), C.place(0, 0, 1.2, "Centre-toi sur l'iris.")], bouton: "Je réponds" },
        { question: { titre: "Son diamètre est…", ordre: true, juste: i, choix: DIAMS_S.map(x => ({ t: x.t })), explique: DIAMS_S[i].e, montrer: cerne } }]),
      ...P.flatMap((q, k) => [nouveau(porte(SOU({ repos: q.repos })), `Autre lentille, ${k + 1} sur 3. Fais le tour de la cornée : est-elle couverte partout ?`),
        { question: { titre: "Le recouvrement est…", ordre: true, juste: q.c, choix: [{ t: "Complet" }, { t: "Incomplet" }], explique: q.c ? "Un croissant de cornée reste découvert : il va sécher." : "La lentille dépasse le limbe partout.", montrer: cerne } },
        { question: { titre: "Son centrage :", ordre: true, juste: q.g, note: j => j === q.g ? 1 : Math.abs(j - q.g) === 1 ? .5 : 0, choix: CENTRES.map(t => ({ t })), explique: ["Le débord est le même partout.", "Le débord est inégal, mais la cornée reste couverte.", "La cornée se découvre d'un côté."][q.g] } },
        ...(q.g ? [{ question: { titre: "Décalée de quel côté ? C'est son œil droit.", ordre: true, juste: q.ou, choix: OU.map(t => ({ t })), explique: "Le débord est plus grand du côté où elle est partie." } }] : [])]),
    ]; },
    fin: { jury: "Diamètre optimal, recouvrement complet, centrage 0.", retenir: [["Débord", "1 à 1,5 mm sur le blanc"], ["Recouvrement", "complet, dans tous les regards"], ["Centrage 1", "décalée, cornée couverte"], ["Centrage 2", "cornée découverte"], ["Toujours dire", "le sens du décalage"]] },
  },
  {
    id: "s-mouvement", titre: "Mouvement au clignement", court: "Faux mouvement, puis de −2 à +2", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const A = [3, 0, ...melange([1, 2, 4, 5]).slice(0, 3)]; return A.flatMap((i, k) => [
      { faire: p => p.oeil(porte(SOU({ mobile: AMPS_S[i].m, tire: AMPS_S[i].tire, vitesse: i > 3 ? 5 : 2.6 }))), dit: k === 1 ? "Lentille 2 sur 5. Suis son bord et le vaisseau juste à côté : est-ce que la lentille glisse dessus, ou est-ce qu'ils partent ensemble ?" : k ? `Lentille ${k + 1} sur 5. Suis son bord, et les vaisseaux.` : "Regard droit devant. Le mouvement est petit : prends un vaisseau du blanc comme repère.", tab: k ? "patient" : undefined, criteres: [...(k ? [] : [...lumiereLentille, C.g(16, "Grossis à 16 fois.", 25), suisBord]), deuxFois(k === 1 ? "Fais-le cligner deux fois. Regarde un vaisseau contre le bord : la lentille glisse dessus, ou ils partent ensemble ?" : undefined)], bouton: k ? "Je réponds" : null },
      auCran("Au clignement :", i, AMPS_S.map(a => a.t), AMPS_S[i].e, CRANS_S)]); },
    fin: { jury: "En position primaire, mouvement 0, environ 0,3 mm.", retenir: [["Où regarder", "le bord, en bas, côté nez et côté tempe"], ["Repère", "un vaisseau du blanc"], ["FM", "lentille et vaisseaux partent ensemble : elle est serrée"], ["0", "0,2 à 0,5 mm"], ["En moins", "serrée"], ["En plus", "plate"]] },
  },
  {
    id: "s-regards", titre: "Les regards et le push-up", court: "Son retard, et comment elle se décolle", patient: {}, depart: { ...enDouxL, diffuseur: false, larg: 3 }, etapes: () => { const R = [2, ...melange([0, 4])], D = melange(["t", "g", "h"]), Z = { t: ["Fais-le regarder vers la droite de l'image : c'est son nez.", [1, 0], "vers le nez"], g: ["Fais-le regarder vers la gauche de l'image : c'est sa tempe.", [-1, 0], "vers la tempe"], h: ["Fais-le regarder en haut.", [0, -1.5], "en haut"] }, Q = melange([2, pioche([0, 1]), pioche([3, 4])]); return [
      ...R.flatMap((i, k) => [{ faire: p => p.oeil(porte(SOU({ retard: RETARDS[i].r }))), dit: `Lentille ${k + 1} sur 3, regard ${Z[D[k]][2]}.`, tab: k ? "patient" : undefined, criteres: [...(k ? [] : [...lumiereLentille, C.g(10, "Garde 10 ou 16 fois.", 16)]), C.regard(D[k], Z[D[k]][0]), surLOeil(...Z[D[k]][1], 1.6, "Suis l'iris, et compare le débord de la lentille de chaque côté.")], bouton: "Je réponds" }, auCran("Quand l'œil tourne :", i, RETARDS.map(r => r.t), RETARDS[i].e)]),
      ...Q.flatMap((i, k) => [{ faire: p => { p.oeil(porte(SOU({ mobile: POUSSES[i].m, vitesse: POUSSES[i].v }))); if (!k) p.poser({ x: 0, y: -1.5, g: 10 }); }, dit: k ? `Push-up, ${k + 1} sur 3.` : "Regard droit. Pousse-la vers le haut avec la paupière du bas.", tab: "patient", criteres: [C.geste("pousser", p => p.gestesFaits.pousser > 0 && p.vie.t - p.pousseT > 1.8, "Dans <b>Patient</b>, touche « Pousser la lentille » et regarde-la revenir.")], bouton: "Je réponds" }, auCran("Au push-up :", i, POUSSES.map(r => r.t), POUSSES[i].e)]),
    ]; },
    fin: { jury: "Versions nez et tempe 0, regard en haut 0, push-up 0.", retenir: [["Regards", "nez, tempe, haut"], ["Léger retard", "normal, cornée toujours couverte"], ["Aucun retard", "serrée"], ["Cornée découverte", "plate"], ["Push-up 0", "part facilement, revient seule"]], mot: "Si le clignement et le push-up se contredisent, crois le push-up." },
  },
  {
    id: "s-fiche", titre: "La fiche complète, souple", court: "Un patient, toute la vérification", patient: {}, depart: { ...enDouxL }, etapes: () => { const f = pioche(FICHES_S), oeil_ = quelquun(); return [
      { faire: p => p.oeil({ ...oeil_, lentille: SOU(f.l) }), dit: "Vérifie tout : la surface, la rupture, la place, le clignement, les trois regards, le push-up. Puis remplis sa fiche.", feuille: () => ficheS(f), bouton: "Sa fiche" },
      { question: { titre: "Avant de mettre du colorant…", choix: [{ t: "Tu retires la souple" }, { t: "Tu laisses la souple en place", si: "La fluorescéine teint les souples : elle serait perdue." }], explique: "La fluorescéine se met après le retrait, puis on rince avant de reposer." } },
      { faire: p => { p.oeil({ ...oeil_, ...(f.i ? {} : { marque: [0, 0, 6.4, 1.1] }) }); p.poser({ ...enBleuL }); p.geste("fluo"); }, dit: "La lentille est retirée, le colorant est posé. Regarde la cornée et le blanc.", bouton: "J'ai regardé" },
      { question: { titre: "Après le retrait, tu vois…", ordre: true, juste: f.i ? 0 : 1, choix: [{ t: "Rien" }, { t: "Un cercle sur le blanc, autour de la cornée" }, { t: "Des piqûres partout sur la cornée" }], explique: f.i ? "Ni marque, ni piqûre." : "Son bord a marqué la conjonctive : elle serrait." } },
      { question: { titre: "Pour la prochaine lentille, tu…", ordre: true, juste: f.i, choix: [{ t: "Prends un rayon plus grand" }, { t: "Gardes la même" }, { t: "Prends un rayon plus petit" }, { t: "Changes de matériau" }], explique: ["Serrée : on aplatit. On peut aussi réduire le diamètre.", "Tout est à 0 : on ne change rien.", "Plate : on resserre. On peut aussi agrandir le diamètre.", "Elle tient bien, mais les larmes ne s'y étalent pas."][f.i] } },
      auJury(f.dit, FICHES_S.filter(x => x !== f).slice(0, 2).map(x => [x.dit, "Reprends ta fiche : ce n'est pas ce que tu as noté."]), "Une phrase : ce que tu as vu, puis ce que tu changes."),
    ]; },
    fin: { retenir: [["Ordre", "surface, place, clignement, regards, push-up, retrait"], ["Colorant", "seulement après le retrait"], ["Serrée", "rayon plus grand"], ["Plate", "rayon plus petit"], ["Torique", "ajoute l'axe de stabilisation"]], mot: "Recommence : il y a plusieurs patients." },
  },
].map(l => ({ note: true, verif: true, ...l }));

// les trois exercices de lentilles d'avant prennent leur place dans l'ordre
const parId = id => TESTS.find(t => t.id === id), avantFiche = (l, id) => [...l.slice(0, -1), parId(id), l[l.length - 1]];
const RIGIDES_V = avantFiche(RIGIDE_L, "rigide"), SOUPLES_V = avantFiche(avantFiche(SOUPLE_L, "souple"), "torique"), LENTILLES = [...RIGIDES_V, ...SOUPLES_V];

// L'épreuve du niveau licence : l'examen complet, dans l'ordre des leçons, sans aide, noté sur 20. Rien n'est corrigé avant la fin.
// Deux réglages à changer ici si la vraie épreuve est différente :
const DUREE = 30;      // les minutes pour toute l'épreuve (le tiers temps se calcule tout seul)
const NB_YEUX = 2;     // 2 : les deux yeux, le droit d'abord ; 1 : un seul, tiré au sort

// ---------------------------------------------------------------- la feuille : ce que l'élève dirait tout haut
// note : un grade d'écart est accepté ; n : le nombre de colonnes ; un : seulement sur l'œil choisi par le jury
const RELIEFS_B = [0, 2, 3];      // à part des papilles, qui ont leur note : rien, follicules, kyste (NATURES)
const LIGNES = {
  riv: { t: "Hauteur de la rivière", choix: ["Moins de 0,2 mm", "0,2 à 0,4 mm", "Plus de 0,4 mm"] },
  reg: { t: "D'un bout à l'autre, elle est", choix: ["Régulière", "Irrégulière"] },
  dep: { t: "Des débris dans les larmes ?", choix: ["Aucun", "Des grains"] },
  gras: { t: "La couche de graisse", choix: GRAS.map(g => g.t), n: 2 },
  peau: { t: "La peau", choix: PEAUX_L.map(q => q.t) },
  gh: { t: "Les glandes du haut", choix: ["Ouvertes", "Bouchées"] },
  cils: { t: "Les cils", choix: ["Propres", "Croûtes à la base"] },
  gb: { t: "Les glandes du bas", choix: ["Ouvertes", "Bouchées"] },
  meat: { t: "Le point lacrymal du bas", choix: MEATS },
  bn: { t: "Sa rougeur côté nez", choix: NOTES, note: 1 },
  bt: { t: "Sa rougeur côté tempe", choix: NOTES, note: 1 },
  bp: { t: "Le relief des papilles", choix: NOTES, note: 1 },
  br: { t: "Un autre relief ?", dit: "à part les papilles", choix: RELIEFS_B.map(i => NATURES[i].t) },
  bc: { t: "La caroncule", choix: ["Propre", "Mucus"] },
  ...Object.fromEntries(COTES.map(c => [c.k, { t: `Rougeur ${c.l}`, choix: NOTES, note: 1 }])),
  an: { t: "À noter aussi", dit: "en plus de la rougeur", choix: ANOTER.map(a => a.t), n: 2 },
  reb: { t: "Au rebond de la lumière", choix: ["Cornée noire", "Un trouble s'allume"] },
  lim: { t: "Rougeur du limbe", choix: NOTES, note: 1 },
  vais: { t: "Des vaisseaux sur la cornée ?", choix: ["Aucun", ...SECTEURS.map(s => s.t)], n: 3 },
  tache: { t: "Une tache blanche ?", choix: ["Aucune", ...COINS.map(c => c.t)], n: 2 },
  endo: { t: "Sur l'endothélium", choix: ENDO.map(e => e.t), n: 2 },
  prof: { t: "En coupe, la tache est", choix: ["Pas de tache", "Dans le tiers avant", "Au milieu", "Dans le tiers arrière"], n: 2, un: 1 },
  but: { t: "Ses larmes tiennent", choix: ["Moins de 10 s", "Plus de 10 s"] },
  pc: { t: "Les points verts sur la cornée", choix: NOTES, note: 1 },
  pz: { t: "Où ?", dit: "l'endroit des points", choix: ["Aucun point", "À 3 h et 9 h", "En bas", "En haut", "Partout"], n: 3 },
  pb: { t: "Des points verts sur le blanc ?", choix: ["Aucun", "Côté nez", "Côté tempe", "Des deux côtés"], n: 2 },
  tr: { t: "La rougeur la plus forte", choix: NOTES, note: 1 },
  tp: { t: "Le relief le plus fort", choix: NOTES, note: 1 },
  tz: { t: "La zone la plus touchée", choix: ["Pareil partout", ...ZT], n: 3 },
};
const FEUILLE = [
  { t: "Les larmes", l: ["riv", "reg", "dep", "gras"] },
  { t: "Les paupières", l: ["peau", "gh", "cils", "gb", "meat"] },
  { t: "Sous la paupière du bas", l: ["bn", "bt", "bp", "br", "bc"], e: [["Rougeur", () => rougesB()], ["Relief", () => grainsB()]] },
  { t: "Le blanc de l'œil", l: [...[3, 2, 0, 1].map(i => COTES[i].k), "an"], e: [["Rougeur", () => rouges()]] },
  { t: "Le rebond et le limbe", l: ["reb", "lim", "vais"], e: [["Rougeur", () => limbes()]] },
  { t: "La cornée", l: ["tache", "endo", "prof"] },
  { t: "En lumière bleue", l: ["but", "pc", "pz", "pb"], e: [["Points verts", () => piques()]] },
  { t: "Sous la paupière du haut", l: ["tr", "tp", "tz"], e: [["Rougeur", () => tarses()], ["Relief", () => papilles()]] },
];
const lu = (k, r, v) => r !== undefined && (LIGNES[k].note ? Math.abs(r - v) < 2 : k === "endo" ? r === v || r * v > 0 && Math.abs(r - v) === 1 : r === v);

// ---------------------------------------------------------------- les gestes, dans l'ordre : deux points chacun, pour chaque œil
// blanc : à finir avant le colorant ; un : seulement sur l'œil choisi par le jury
const GESTES = [
  { k: "riviere", l: "l-larmes", t: "Hauteur de la rivière", lignes: ["riv"], blanc: 1, regle: "40 fois, un petit carré, lampe bien en face" },
  { k: "regul", l: "l-larmes", t: "La rivière d'un bout à l'autre", lignes: ["reg"], blanc: 1, regle: "lumière douce et large, 16 fois, de la gauche vers la droite" },
  { k: "depots", l: "l-larmes", t: "Débris dans les larmes", lignes: ["dep"], blanc: 1, regle: "dans le reflet, lampe à 45°, 25 fois, lumière au plus bas, après un clignement" },
  { k: "graisse", l: "l-larmes", t: "Couche de graisse", lignes: ["gras"], blanc: 1, regle: "dans le reflet, lampe à 45°, 25 fois, lumière au plus bas" },
  { k: "peau", l: "l-paupieres", t: "Peau, œil fermé", lignes: ["peau"], blanc: 1, regle: "lumière douce et large, 6 à 16 fois" },
  { k: "bordH", l: "l-paupieres", t: "Bord du haut", lignes: ["gh"], blanc: 1, regle: "paupière levée, d'un bout à l'autre, 10 à 25 fois" },
  { k: "bordB", l: "l-paupieres", t: "Bord du bas", lignes: ["cils", "gb", "meat"], blanc: 1, regle: "d'un bout à l'autre, jusqu'au point lacrymal, 10 à 25 fois" },
  { k: "basT", l: "l-tarse-bas", t: "Paupière du bas retournée", lignes: ["bn", "bt", "bp", "br"], blanc: 1, regle: "lumière douce et large, 10 à 16 fois, les deux moitiés" },
  { k: "caroncule", l: "l-tarse-bas", t: "Caroncule", lignes: ["bc"], blanc: 1, regle: "10 à 25 fois, au coin de l'œil, côté nez" },
  { k: "blanc", l: "l-blanc", t: "Blanc de l'œil, quatre côtés", lignes: [...COTES.map(c => c.k), "an"], blanc: 1, regle: "lumière douce, regard à l'opposé, 10 fois, puis 16 fois au bord de la cornée" },
  { k: "rebond", l: "l-rebond", t: "Rebond focalisé", lignes: ["reb"], blanc: 1, regle: "pièce éteinte, 6 fois, lampe à 60°, la fente large posée sur le bord de la cornée" },
  { k: "rebondD", l: "l-rebond", t: "Rebond défocalisé", lignes: [], blanc: 1, un: 1, regle: "pièce éteinte, 16 fois, la fente sur le bord, le net sur la cornée" },
  { k: "limbe", l: "l-limbe", t: "Tour du limbe", lignes: ["lim", "vais"], blanc: 1, regle: "25 fois, fente de 2 mm, lumière baissée, tout le tour" },
  { k: "cornee", l: "l-cornee", t: "Cornée au parallélépipède", lignes: ["tache"], blanc: 1, regle: "toute la cornée, fente de 1 à 2 mm, 45°, 25 fois" },
  { k: "endo", l: "l-endothelium", t: "Endothélium", lignes: ["endo"], blanc: 1, regle: "au bord du reflet, lampe vers 60°, fente de 1 mm, 40 fois" },
  { k: "coupe", l: "l-coupe", t: "Coupe", lignes: ["prof"], blanc: 1, un: 1, regle: "un morceau de cornée, fente de 0,1 mm, 25 fois au moins, lumière à fond" },
  { k: "pose", l: "l-fluo", t: "Pose du colorant", lignes: [], regle: "regard en haut, paupière du bas baissée" },
  { k: "but", l: "l-fluo", t: "Combien de temps ses larmes tiennent", lignes: ["but"], regle: "filtre jaune, lumière à fond, l'œil gardé ouvert jusqu'à la tache noire" },
  { k: "bleuC", l: "l-fluo", t: "Cornée en bleu", lignes: ["pc", "pz"], regle: "toute la cornée, filtre jaune, lumière à fond, 1 à 4 minutes après la pose" },
  { k: "bleuB", l: "l-fluo", t: "Blanc de l'œil en bleu", lignes: ["pb"], regle: "les deux côtés, filtre jaune, lumière à fond" },
  { k: "tarse", l: "l-tarse", t: "Paupière du haut retournée", lignes: ["tr", "tp", "tz"], regle: "lumière blanche, douce et large, 10 à 16 fois" },
  { k: "tarseV", l: "l-tarse", t: "Paupière du haut, en bleu", lignes: [], regle: "filtre jaune, lumière à fond, fente ouverte, 10 à 25 fois" },
], demande = (q, c) => !q.un || c === EP.impose, lignesDe = c => FEUILLE.flatMap(s => s.l).filter(k => demande(LIGNES[k], c));

// ---------------------------------------------------------------- ce que l'élève dit, au jury ou au patient, quand il veut
const PAROLES = [
  { k: "chaleur", t: "Filtre anticalorifique en place." },      // à dire avant d'éclairer l'œil ; un oubli ne coûte rien
  { k: "paupiere", t: "Je retourne votre paupière. Ça chatouille, ça ne fait pas mal." },
  { k: "goutte", t: "Je pose un colorant orange, ça pique un peu. Ne frottez pas." },
  { k: "endo", t: "Je regarde l'endothélium." },
  { k: "clignez", t: "Ne clignez plus jusqu'à la fin.", non: "S'il ne cligne plus, ses larmes sèchent." },
  { k: "maladie", t: "Vous avez une maladie de l'œil.", non: "Tu n'annonces pas de maladie." },
];
const RENDRE = [
  { t: "Tu éteins la lampe", m: "éteindre la lampe" },
  { t: "Tu bloques l'appareil", m: "bloquer l'appareil" },
  { t: "Tu désinfectes ce que vous avez touché", m: "désinfecter" },
  { t: "Tu remercies ton patient et tu lui dis que c'est fini", m: "remercier ton patient" },
  { t: "Tu lui dis quelle maladie il a", non: "Tu n'annonces pas de maladie." },
  { t: "Tu laisses la lampe à fond pour le suivant", non: "La lampe s'éteint." },
];
const RAISONS = ["Plus le temps", "Oublié", "Pas utile"];

// ---------------------------------------------------------------- le patient : presque sain, trois à cinq petites choses, et deux yeux différents
const SAIN_V = { riv: 1, reg: 0, dep: 0, gras: 2, peau: 0, gh: 0, cils: 0, gb: 0, meat: 0, bn: 1, bt: 1, bp: 0, br: 0, bc: 0, nez: 1, tempe: 1, haut: 0, bas: 0, an: 0, reb: 0, lim: 0, vais: 0, tache: 0, endo: 0, prof: 0, but: 1, pc: 0, pz: 0, pb: 0, tr: 1, tp: 0, tz: 0 };
const oeilSain = () => ({ larme: pioche([.25, .3, .35]), coupee: 0, gras: 66, grasLent: 0, depots: 0, guttata: 0, zones: { r: [.25, .25, .25, .25, .25], p: [0, 0, 0, 0, 0] }, basT: [RB[1], RB[1], 0, 0], kysteB: [0, 0, 0], mucus: 0, rouC: [ROUGE[1], ROUGE[1], ROUGE[0], ROUGE[0]], rouL: [.12, .12, .12, .12], cornee: [], blanc: [], plisB: [0, 0], rompt: pioche([13, 14, 16]) });
// chaque trouvaille : le geste qui la montre, ce que l'élève doit noter, les réglages du dessin, et son nom
const TROUVAILLES = {
  riviere: () => pioche([{ v: { riv: 0, reg: 1 }, o: { larme: .1, coupee: 1 }, t: "une rivière basse et irrégulière" }, { v: { riv: 2 }, o: { larme: .6 }, t: "une rivière trop haute" }]),
  depots: () => ({ v: { dep: 1 }, o: { depots: .8 }, t: "des débris dans les larmes" }),
  graisse: () => pioche([{ v: { gras: 0 }, o: { gras: 15, grasLent: 1 }, t: "une couche de graisse très fine" }, { v: { gras: 3 }, o: { gras: 122 }, t: "une couche de graisse épaisse" }]),
  peau: () => { const i = pioche([1, 2]); return { v: { peau: i }, o: { bosse: PEAUX_L[i].b }, t: ["", "une bosse couleur peau sur la paupière du haut", "une bosse rouge à la base d'un cil du bas"][i] }; },
  bordH: () => ({ v: { gh: 1 }, o: { bouchonsH: .6 }, t: "des glandes bouchées en haut" }),
  bordB: () => pioche([{ v: { cils: 1 }, o: { croutes: .85 }, t: "des croûtes à la base des cils" }, { v: { gb: 1 }, o: { bouchons: .7 }, t: "des glandes bouchées en bas" }, { v: { meat: 1 }, o: { meats: [2, 1] }, t: "un point lacrymal fermé" }, { v: { meat: 2 }, o: { meats: [3, 1] }, t: "un point lacrymal écarté de l'œil" }]),
  sous: () => { const o = pioche(BASSES), N = NATURES[o.q]; return { g: "basT", v: { bn: o.n, bt: o.t, bp: o.q === 1 ? o.g : 0, br: Math.max(0, RELIEFS_B.indexOf(o.q)) }, o: { basT: N.b(RB[o.n], RB[o.t], GB[o.g]), kysteB: o.q === 3 ? [-3.2, 2.5, .55] : [0, 0, 0] }, t: `sous la paupière du bas, ${["", "des papilles", "des follicules", "un petit kyste"][o.q]}` }; },
  mucus: () => ({ g: "caroncule", v: { bc: 1 }, o: { mucus: 1 }, t: "du mucus sur la caroncule" }),
  blanc: () => { const i = pioche([0, 1, 2, 3]), q = [1, 1, 0, 0]; q[i] = 3; return { v: { [COTES[i].k]: 3, lim: 1 }, o: { rouC: q.map(g => ROUGE[g]), rouL: q.map((g, j) => ROUGE[j === i ? 1 : 0]) }, t: `une rougeur 3 ${COTES[i].l}` }; },
  aussi: () => { const i = pioche([1, 2]); return { g: "blanc", v: { an: i }, o: ANOTER[i].o, t: ["", "une pinguécula côté nez", "des plis le long de la paupière du bas"][i] }; },
  limbe: () => { const s = pioche([0, 0, 1, 2, 3]), l = pioche([.75, 1.25, 1.75]); return { v: { vais: s + 1, lim: 2 }, o: vaisseaux(s, l), t: `des vaisseaux sur la cornée ${SECTEURS[s].l}` }; },
  tache: () => { const o = { coin: pioche([0, 1, 2, 3]), x: 1.6 + Math.random(), y: 1.5 + Math.random() * .8, prof: pioche([0, 1, 2]), bord: pioche([0, 1]) }; return { g: "cornee", v: { tache: o.coin + 1, prof: o.prof + 1, reb: 1 }, o: tachee(o), t: `une tache blanche ${COINS[o.coin].l}` }; },
  endo: () => { const i = pioche([1, 2]); return { v: { endo: i }, o: { guttata: ENDO[i].g }, t: "des trous noirs dans la mosaïque" }; },
  but: () => ({ v: { but: 0 }, o: { rompt: 5 + Math.random() * 2.5 }, t: "des larmes qui tiennent moins de 10 s" }),
  points: () => { const z = pioche([0, 1, 2, 3]), g = pioche([2, 3]), k = Object.keys(ZONES)[z]; return { g: "bleuC", v: { pc: g, pz: z + 1 }, o: { cornee: ZONES[k].l(PIQ[g]) }, t: `des points verts ${OU_C[k]}` }; },
  pointsB: () => { const b = pioche([1, 2, 3]); return { g: "bleuB", v: { pb: b }, o: { piqB: OU_B[b].v }, t: `des points verts sur le blanc, ${["", "côté nez", "côté tempe", "des deux côtés"][b]}` }; },
  tarse: () => { const z = pioche([0, 1, 2, 3, 4]), g = pioche([2, 3]); return { v: { tr: 3, tp: g, tz: z + 1 }, o: zonee(z, 3, g), t: `sous la paupière du haut, une zone rouge et rugueuse ${zt(z)}` }; },
};
function tirerPatient(yeux) {
  let l = melange(Object.keys(TROUVAILLES)).slice(0, yeux.length > 1 ? pioche([3, 4, 5, 5]) : 3); const chacun = ["limbe", "aussi"];      // la rougeur d'un côté du blanc cacherait ces deux-là : elle va sur l'autre œil
  if (yeux.length < 2 && l.includes("blanc")) l = l.filter(k => !chacun.includes(k)); const ou = l.map((k, i) => yeux[i % yeux.length]), a = l.indexOf("blanc"), b = l.indexOf("limbe"); if (a >= 0) l.forEach((k, i) => { if (chacun.includes(k)) ou[i] = ou[a] === "D" ? "G" : "D"; });
  const base = quelquun({ age: l.includes("endo") ? 52 + Math.floor(Math.random() * 16) : 20 + Math.floor(Math.random() * 34), ...(b >= 0 ? { peau: pioche(["claire", "medium"]) } : {}) }); if (b >= 0) base.iris = pioche(["bleu", "vert", "gris", "noisette"]);
  const patient = {}, verite = {}, trouver = []; for (const c of ["D", "G"]) { patient[c] = { ...base, ...oeilSain(), graine: base.graine + (c === "G" ? 41 : 0) }; verite[c] = { ...SAIN_V }; }
  l.forEach((k, i) => { const f = TROUVAILLES[k](), c = ou[i], P = patient[c], blancs = P.cornee; Object.assign(P, f.o); P.cornee = [...blancs, ...(f.o.cornee || [])]; const V = verite[c], lim = Math.max(V.lim, f.v.lim || 0); Object.assign(V, f.v); V.lim = lim; trouver.push({ c, g: f.g || k, l: Object.keys(f.v).filter(q => q !== "lim"), t: f.t }); });
  // le jury choisit l'œil de la coupe et du rebond à 16 fois : celui qui a la tache, s'il y en a une
  const t = l.indexOf("tache"); return { patient, verite, trouver: trouver.sort((x, y) => x.c < y.c ? -1 : x.c > y.c ? 1 : 0), impose: t >= 0 ? ou[t] : pioche(yeux) };
}
// les deux images que le jury montre à la fin : e, un éclairage à nommer (MONTRES) ; v, ce qu'on y voit et dans quelle couche (TROUVES, puis une tache en coupe)
const vueJury = j => j.v < TROUVES.length ? TROUVES[j.v] : enTranche(j.coin, j.prof);
const tirerJury = peau => { const j = { v: Math.floor(Math.random() * (TROUVES.length + 1)), coin: pioche([0, 1, 2, 3]), prof: pioche([0, 2]), oeil: { peau, iris: pioche(PEAU_IRIS[peau].filter(i => i !== "marron").concat(peau === "foncee" ? "noisette" : [])), graine: 2 + Math.floor(Math.random() * 40), age: 30 } }; j.e = pioche([0, 1, 2, 3, 4, 5, 6].filter(i => i !== vueJury(j).m)); return j; };

// ---------------------------------------------------------------- l'épreuve en cours, gardée dans le navigateur
let EP = null, FINIE = null, TENU = {}, TIC = 0, MONTRE_T = 0, VIENT = null; const CLE_EP = "lampe-epreuve", EXAMEN = 4, HEURE = 5, IMAGES = 6, RENDU = 8, FINI = 10;      // les étapes : 1 à 3, l'appareil ; puis l'examen, l'heure, les deux images, rendre le poste, les raisons, la note
const lireEp = () => { try { const e = JSON.parse(localStorage.getItem(CLE_EP)); return e && e.v === 3 ? e : null; } catch { return EP; } }, garderEp = () => { if (EP && EP.phase) try { localStorage.setItem(CLE_EP, JSON.stringify(EP)); } catch { } }, oublierEp = () => { EP = null; try { localStorage.removeItem(CLE_EP); } catch { } };
const BORD_X = { haut: [7.6, 5.8, 4, 2, 0, -2, -4, -5.8, -7], bas: [7.4, 5.8, 4, 2, 0, -2, -4, -5.8, -7] }, RIV_X = [-5, -2.5, 0, 2.5, 5];
const oeilNeuf = () => ({ vu: {}, quand: {}, dose: 0, loin: {}, pres: {}, bleus: {}, moities: [0, 0], riv: RIV_X.map(() => 0), bords: { haut: BORD_X.haut.map(() => 0), bas: BORD_X.bas.map(() => 0) }, cartes: { bloc: Carte.neuve("cornee"), large: Carte.neuve("cornee"), coupe: Carte.neuve("cornee"), bleu: { ...Carte.neuve("cornee"), bleu: 1 }, bleuL: { ...Carte.neuve("cornee"), bleu: 1 }, tour: Carte.neuve("limbe"), limbe: Carte.neuve("limbe") } });
function nouvelleEp() {
  const yeux = NB_YEUX > 1 ? ["D", "G"] : [pioche(["D", "G"])], P = tirerPatient(yeux);
  return { v: 3, duree: DUREE * 60, ecoule: 0, phase: 0, fini: false, temps: false, ...P, jury: tirerJury(P.patient.D.peau), montre: {}, yeux, cote: yeux[0], S: null, cibles: { menton: pioche([18, 20, 22, 24]), nez: pioche([8, 9, 10, 11, 12]) }, prep: {}, dits: {}, oeil: { D: oeilNeuf(), G: oeilNeuf() }, feuille: { D: {}, G: {} }, fluo: { D: null, G: null }, ailleurs: 0, raisons: {} };
}
const reste = () => { const s = Math.max(0, EP.duree - EP.ecoule); return s < 60 ? `${Math.ceil(s)} s` : `${Math.ceil(s / 60)} min`; }, resteDit = e => { const m = Math.max(1, Math.ceil((e.duree - e.ecoule) / 60)); return `${m} minute${m > 1 ? "s" : ""}`; };
const memoriser = p => { EP.S = { ...p.S }; if (EP.phase === EXAMEN) EP.cote = p.cote; garderEp(); };
// l'horloge ne tourne que quand l'épreuve est à l'écran : quitter la page la met en pause
function horloge(p) {
  clearInterval(TIC); const x = p.x; let avant = Date.now(), n = 0; TIC = setInterval(() => {
    const m = Date.now(), d = Math.min(5, (m - avant) / 1000); avant = m; if (p.x !== x || !EP || EP.fini) return clearInterval(TIC); if (document.hidden || EP.phase < 1 || EP.phase > EXAMEN) return; EP.ecoule += d; if (!(++n % 5)) memoriser(p); if (EP.ecoule >= EP.duree) sonner(p);
  }, 1000);
}
const fermerTout = p => { p.feuilleOu = null; p.feuilleDe = null; p.el.dataset.feuille = "non"; };
function sonner(p) { memoriser(p); EP.temps = true; fermerTout(p); p.aller(HEURE); }
const phaseEp = n => { EP.phase = n; garderEp(); };
// de l'appareil à préparer à l'oeil dans le microscope, et retour
function enMachine(p, oui) { p.x.machine = oui; p.el.dataset.machine = oui ? "oui" : "non"; p.$("#yeux").hidden = oui; p.molCle = p.atelierDit = null; if (oui) p.regarderVisage(); else { p.casDe = { fente: "angle", filtres: "inten" }; p.choisir("angle", true); } p.cadrer(); }
// l'œil est lâché : paupières remises en place, regard droit, il cligne à nouveau
const lacher = p => { for (const [k, g] of [["tarse", "retourner"], ["tarseB", "retournerB"], ["fermes", "fermer"]]) if (p.pat[k]) p.geste(g); if (p.main) p.geste(p.main === "haut" ? "lever" : "tirer"); if (p.vie.fixe) p.geste("garder"); p.regarder("d"); };
const AU_REPOS = { g: 10, x: 0, y: 0, prof: 0, angle: -45, inten: 5, larg: 1, haut: 3, axe: 90, decale: 0, filtre: "blanc", jaune: false, diffuseur: false, sombre: false };

// ---------------------------------------------------------------- ce que l'élève montre en ce moment. 0 : rien ; 1 : le bon endroit, net ; 2 : avec le bon réglage. Il faut tenir une seconde.
const loinDe = (p, [x, y]) => { const [X, Y] = p.surOeil(x, y); return Math.hypot(p.S.x - X, p.S.y - Y); }, etale = S => S.diffuseur || S.larg >= 8 && S.haut >= 8, douce = S => etale(S) && S.inten >= 15 && S.inten <= 75, enBleu_ = S => S.jaune && S.inten >= 80 && etale(S);
const auReflet = (p, S, part, r) => S.filtre !== "bleu" && !S.diffuseur && S.g >= 25 && Math.abs(S.angle) >= 30 && Math.abs(S.angle) <= 75 && Math.abs(S.x - refletDe(p) * part) < r && Math.abs(S.y) < 1.2;
const MONTRE = {
  riviere: (p, S) => { const n = p.net(), b = bordBas(p) + p.pat.larme / 2; return S.filtre === "bleu" || S.g < 16 || p.pat.tarseB || Math.abs(S.x) > 4.5 || Math.abs(S.y - b) > .7 || n !== "cornée" && n !== "blanc de l'œil" ? 0 : S.g >= 40 && !S.diffuseur && S.larg <= .8 && S.haut <= 1 && Math.abs(S.angle) <= 10 && Math.abs(S.x) < 2.6 && p.fluoT === null ? 2 : 1; },
  graisse: (p, S) => !auReflet(p, S, 1, 1) || p.net() !== "cornée" ? 0 : Math.abs(S.angle) >= 35 && Math.abs(S.angle) <= 65 && S.larg >= 1 && S.larg <= 4 && S.haut >= 1.5 && S.inten <= 50 && auReflet(p, S, 1, .7) ? 2 : 1,
  depots: (p, S) => { const n = MONTRE.graisse(p, S); return n > 1 && p.lampe.depuis > 3.5 ? 1 : n; },      // un débris se reconnaît parce qu'il bouge au clignement
  endo: (p, S) => { const q = -S.prof; return !auReflet(p, S, .9, .8) || q < .2 || q > .8 ? 0 : S.g >= 40 && Math.abs(S.angle) >= 40 && S.larg >= .2 && S.larg <= 2 && S.inten >= 55 && q >= .3 && q <= .65 && auReflet(p, S, .9, .45) ? 2 : 1; },
  peau: (p, S) => !p.pat.fermes || S.filtre === "bleu" || p.net() !== "paupière" ? 0 : douce(S) && S.g <= 16 ? 2 : 1,
  caroncule: (p, S) => { const n = p.net(); return S.filtre === "bleu" || Math.hypot(S.x - p.mir * 11.4, S.y + 1.6) > 2.2 || n !== "blanc de l'œil" && n !== "paupière" ? 0 : S.filtre === "blanc" && S.g >= 10 && S.g <= 25 && S.inten >= 10 && S.inten <= 80 ? 2 : 1; },
  // focalisé : la fente tombe au milieu de l'image, sur le bord de la cornée ; défocalisé : elle y tombe grâce au Centrage, et on regarde la cornée
  rebond: (p, S) => S.diffuseur || S.filtre === "bleu" || p.lampe.scl < .05 || S.g > 10 || S.inten < 60 || Math.abs(S.angle) < 30 ? 0 : S.sombre && S.inten >= 80 && S.larg >= 2 && Math.abs(S.angle) >= 55 && Math.abs(S.decale) <= .5 ? 2 : 1,
  rebondD: (p, S) => S.diffuseur || S.filtre === "bleu" || p.lampe.scl < .05 || S.g < 16 || S.decale * S.angle <= 0 || Math.abs(S.decale) < 3 || Math.hypot(S.x, S.y) > 4 || p.net() !== "cornée" ? 0 : S.sombre && S.inten >= 80 && S.larg >= .5 && S.larg <= 4 && Math.abs(S.angle) >= 50 ? 2 : 1,
  // combien de temps ses larmes tiennent : l'œil reste ouvert jusqu'à la première tache noire, ou jusqu'à 10 s
  but: (p, S) => { const l = p.lampe; return S.filtre !== "bleu" || p.fluoT === null || !p.vie.fixe || !l.rupture || p.net() !== "cornée" || Math.hypot(S.x, S.y) > 3 || l.depuis < Math.min(10, l.rupture.t + .3) ? 0 : enBleu_(S) && S.g <= 16 ? 2 : 1; },
  tarse: (p, S) => !p.pat.tarse || S.filtre === "bleu" || S.y < 2 || p.net() !== "paupière" ? 0 : douce(S) && S.g >= 10 && S.g <= 16 ? 2 : 1,
  tarseV: (p, S) => !p.pat.tarse || S.filtre !== "bleu" || p.fluoT === null || S.y < 2 || p.net() !== "paupière" ? 0 : enBleu_(S) && S.g >= 10 && S.g <= 25 ? 2 : 1,
};
// la paupière du bas retournée se lit en deux moitiés : s = 1, côté nez ; s = -1, côté tempe
const moitieDe = (p, S, s) => !p.pat.tarseB || S.filtre === "bleu" || p.net() !== "paupière" || Math.hypot(S.x - p.mir * s * 4.6, S.y + 8) > Math.min(5, champDe(S.g) / 2 * .9) ? 0 : S.filtre === "blanc" && douce(S) && S.g >= 10 && S.g <= 16 ? 2 : 1;
// un côté du blanc : tout entier à 10 fois au plus, puis contre la cornée à 16 ou 25 fois
const surBlanc = (p, c, k, r) => p.net() === "blanc de l'œil" && loinDe(p, c.ou.map(v => v * k)) < r;
const blancDe = (p, S, c, pres) => S.filtre === "bleu" || !(pres ? surBlanc(p, c, .8, 2.2) : surBlanc(p, c, 1, 3)) ? 0 : S.filtre === "blanc" && douce(S) && (pres ? S.g >= 16 && S.g <= 25 : S.g <= 10) && p.fluoT === null && p.regardK === c.vers(p) && (!c.geste || c.geste.ok(p)) ? 2 : 1;
const bleuDe = (p, S, c) => S.filtre !== "bleu" || p.fluoT === null || !surBlanc(p, c, 1, 3) ? 0 : enBleu_(S) && S.g >= 10 && S.g <= 25 ? 2 : 1;
const tenir = (k, n, t, fait) => { for (const q of [1, 2]) { const c = k + q; if (n < q) delete TENU[c]; else if (t - (TENU[c] ??= t) >= 1) fait(q); } };
const noterVu = (c, k, n) => { const o = EP.oeil[c]; if (n <= (o.vu[k] || 0)) return; if (!o.vu[k]) o.quand[k] = EP.ecoule; o.vu[k] = n; EP.premier ??= c; garderEp(); };
const forceLumiere = f => FILTRES[f].c.reduce((a, b) => a + b) / 2.82;
function observer(p) {
  ecrireTemps(p); const c = p.cote, o = EP.oeil[c], S = p.S, t = p.vie.t, dt = Math.min(.6, Math.max(0, t - (TENU.t ?? t))); TENU.t = t; if (!EP.yeux.includes(c)) { EP.ailleurs += dt; return; }
  if (S.filtre !== "bleu") o.dose += dt * p.lampe.entre * Math.pow(S.inten / 100, 1.6) * forceLumiere(S.filtre);      // en secondes de pleine lumière, pupille entière ; en bleu, on demande justement la lumière à fond
  for (const k in MONTRE) tenir(k, MONTRE[k](p, S), t, q => noterVu(c, k, q));
  const mieux = (l, k) => q => { l[k] = Math.max(l[k] || 0, q); }; [1, -1].forEach((s, i) => tenir("m" + i, moitieDe(p, S, s), t, mieux(o.moities, i)));
  COTES.forEach((x, i) => { tenir("l" + i, blancDe(p, S, x, false), t, mieux(o.loin, x.k)); tenir("p" + i, blancDe(p, S, x, true), t, mieux(o.pres, x.k)); if (i < 2) tenir("b" + i, bleuDe(p, S, x), t, mieux(o.bleus, x.k)); });
  // les gestes faits en plusieurs fois : tout est vu, ou seulement une partie
  const part = k => Carte.part(o.cartes[k]), b = [o.bleus.nez || 0, o.bleus.tempe || 0], deux = (k, plein, moitie) => { if (plein) noterVu(c, k, 2); else if (moitie) noterVu(c, k, 1); };
  deux("regul", o.riv.every(v => v > 1), o.riv.filter(Boolean).length > 2); deux("basT", Math.min(...o.moities) > 1, o.moities[0] + o.moities[1]); deux("blanc", COTES.every(x => o.loin[x.k] > 1 && o.pres[x.k] > 1), COTES.filter(x => o.loin[x.k] || o.pres[x.k]).length > 2); deux("bleuB", Math.min(...b) > 1, b[0] + b[1]);
  deux("cornee", part("bloc") >= .8, part("bloc") >= .4 || part("large") >= .8); deux("coupe", part("coupe") >= .15, part("coupe") >= .03); deux("limbe", part("tour") >= .9, part("tour") >= .5 || part("limbe") >= .9); deux("bleuC", part("bleu") >= .8, part("bleu") >= .3 || part("bleuL") >= .3);
  for (const [k, h] of [["bordH", "haut"], ["bordB", "bas"]]) deux(k, o.bords[h].every(v => v > 1), o.bords[h].filter(Boolean).length > 5);
}
// les balayages : plus souvent que le reste, pour ne pas laisser de trous quand le doigt va vite
function balayer(p) {
  const c = p.cote, S = p.S, k = EP.oeil[c].cartes, a = Math.abs(S.angle); if (!EP.yeux.includes(c)) return; longer(p, S, EP.oeil[c]); if (S.diffuseur || p.pat.fermes) return;
  if (S.filtre === "bleu") { if (p.fluoT === null) return; const d = EP.ecoule - EP.fluo[c]; Carte.voir(p, k.bleuL); if (enBleu_(S) && S.g >= 10 && S.g <= 25 && d >= 45 && d <= 300) Carte.voir(p, k.bleu); return; }
  if (S.filtre !== "blanc") return; if (S.larg <= .3) { if (a >= 40 && S.g >= 25 && S.inten >= 80) Carte.voir(p, k.coupe); } else { Carte.voir(p, k.large); if (S.larg >= .8 && S.larg <= 3.2 && a >= 30 && a <= 65 && S.g >= 16 && S.g <= 40 && S.inten >= 45) Carte.voir(p, k.bloc); }
  if (S.g >= 16) { Carte.voir(p, k.limbe); if (S.g >= 25 && S.larg >= 1 && S.larg <= 4 && a >= 25 && a <= 65 && S.inten >= 15 && S.inten <= 80) Carte.voir(p, k.tour); }
}
function longer(p, S, o) {
  if (p.pat.fermes || p.pat.tarse || p.pat.tarseB || S.filtre === "bleu" || S.g > 25 || !["paupière", "cornée", "blanc de l'œil"].includes(p.net())) return; const R = Math.min(4, champDe(S.g) / 2 * .9), w = etale(S) ? 99 : S.larg / 2 / Math.max(.3, Math.cos(S.angle * Math.PI / 180)) + .8;
  if (Math.abs(S.y - bordBas(p)) < 1.6) RIV_X.forEach((x, i) => { if (Math.abs(x - S.x) < Math.min(w, R * .8)) o.riv[i] = Math.max(o.riv[i], S.g >= 10 && douce(S) && p.fluoT === null ? 2 : 1); });      // la rivière, d'un bout à l'autre
  for (const h of ["haut", "bas"]) { const bord = h === "haut" ? bordHaut : bordBas; if (h === "haut" && p.main !== "haut" || Math.abs(S.y - bord(p)) > 2.5) continue; BORD_X[h].forEach((x, i) => { const X = p.mir * x; if (Math.abs(X - S.x) < w && Math.hypot(X - S.x, bord(p, X) - S.y) < R) o.bords[h][i] = Math.max(o.bords[h][i], S.g >= 10 ? 2 : 1); }); }
}

// ---------------------------------------------------------------- les écrans : la feuille, les phrases, la fin
// sous l'œil, trois boutons à la place de l'aide ; pendant qu'on compte, le chronomètre prend la place du troisième
const auChrono = p => !!(p.vie && p.vie.fixe && p.fluoT !== null && p.S.filtre === "bleu");
const MOT_TEMPS = `<span class="voix">Temps restant</span><span aria-hidden="true">Temps<i> restant</i></span>`, ecrireTemps = p => { const b = p.x && p.x.examen && p.$('[data-fait="temps"]'), t = Date.now() < MONTRE_T ? `<span class="voix">Il te reste ${reste()}</span><span aria-hidden="true"><i>Reste </i>${reste()}</span>` : MOT_TEMPS; if (b && (b.dataset.t || MOT_TEMPS) !== t) { b.dataset.t = t; b.innerHTML = insec(t); } };
const barreEp = p => { if (VIENT && Date.now() < VIENT.t) return `Tu dis : « ${VIENT.dit} »`; const m = EP.fluo[p.cote] !== null && !auChrono(p); return `<span class="ep${m || auChrono(p) ? " trois" : ""}"><button data-fait="parler">Parler</button>${m ? `<button data-fait="minute">Attendre 1 min</button>` : ""}<button data-fait="temps">${MOT_TEMPS}</button></span>`; };
const rangsFeuille = c => { const a = c === "D" ? "G" : "D", l = []; FEUILLE.forEach((s, i) => s.l.filter(k => demande(LIGNES[k], c)).forEach((k, j) => l.push({ k, ...LIGNES[k], titre: j ? "" : s.t, ech: !j && s.e ? i : undefined, autre: EP.yeux.length > 1 && EP.feuille[a][k] !== undefined ? `O${a} : ${LIGNES[k].choix[EP.feuille[a][k]].toLowerCase()}` : "" }))); return l; };
const motFeuille = c => `${c === EP.impose ? "Sur cet œil, le jury veut aussi le rebond à 16 fois et la coupe." : `Le rebond à 16 fois et la coupe : seulement à l'œil ${EP.impose === "D" ? "droit" : "gauche"}.`} Les notes vont de 0 à 4, sur l'échelle Efron.`;
function ouvrirFeuille(p) {
  const c = p.cote, change = p.feuilleOu === "ouverte", y = change ? scrollY : EP.defile || 0; p.feuilleOu = "ouverte"; p.el.dataset.feuille = "oui"; p.el.dataset.vues = "non";
  const f = p.feuilleDe = { vals: { ...EP.feuille[c] }, rangs: rangsFeuille(c), rempli: (k, v) => { EP.feuille[c][k] = v; garderEp(); } };
  p.$("#question").innerHTML = EP.yeux.includes(c) ? `<p class="regles">${insec(motFeuille(c))}</p>${lignesFeuille(f)}` : `<p class="regles">On te demande l'autre œil.</p>`; p.$("#mots").innerHTML = `<b class="q">Ma feuille, œil ${c === "D" ? "droit" : "gauche"}</b>`; p.$("#avance").innerHTML = ""; p.ecran("question"); p.boutonsBas(EP.phase === HEURE ? "C'est rempli" : "Revoir l'œil", EP.phase === HEURE ? null : "Terminer", confirmer); p.cadrer(); if (!change) p.versTitre(); scrollTo(0, y);
}
function fermerFeuille(p) { if (p.feuilleOu === "ouverte") EP.defile = scrollY; const ici = EP.phase; fermerTout(p); if (ici !== EXAMEN) return p.aller(p.n); p.quitterFeuille(); p.cadrer(); }
function confirmer(p) {
  EP.defile = scrollY; p.feuilleOu = "confirmer"; p.feuilleDe = null; p.el.dataset.feuille = "non"; p.$("#mots").innerHTML = `<b class="q">Tu termines ?</b>`; p.$("#question").innerHTML = `<p>${insec(`Il te reste ${resteDit(EP)}. Après, tu ne reviens plus à l'œil.`)}</p>`; p.ecran("question"); p.cadrer(); scrollTo(0, 0); p.boutonsBas("Revoir l'œil", "Terminer", q => { memoriser(q); fermerTout(q); q.aller(HEURE); }); p.versTitre();
}
function parler(p) {
  p.feuilleOu = "parole"; p.$("#mots").innerHTML = `<b class="q">Que dis-tu ?</b>`; p.$("#avance").innerHTML = ""; p.$("#question").innerHTML = `<div class="reps paroles">${PAROLES.map((q, i) => `<button data-fait="dire" data-i="${i}">${insec(`« ${q.t} »`)}${EP.dits[q.k] !== undefined ? "<em>Dit</em>" : ""}</button>`).join("")}</div>`; p.el.dataset.vues = "oui"; p.ecran("question"); p.boutonsBas(EP.phase === EXAMEN ? "Revoir l'œil" : "Revenir"); p.cadrer(); p.versTitre();
}
const echelleIci = (p, b) => { const h = b.closest("h2"), n = h.nextElementSibling, ouvert = n && n.classList.contains("echelles"); if (ouvert) n.remove(); else h.insertAdjacentHTML("afterend", `<div class="echelles">${FEUILLE[+b.dataset.i].e.map(([t, f]) => `<p>${t}</p><div class="echelle" aria-hidden="true">${f().map((s, i) => `<span><img src="${s}" alt="" width="58" height="58">${i}</span>`).join("")}</div>`).join("")}</div>`); b.setAttribute("aria-expanded", !ouvert); };
const ACTIONS = {
  parler, echelle: echelleIci,
  dire: (p, b) => { const q = PAROLES[+b.dataset.i]; EP.dits[q.k] ??= EP.ecoule; VIENT = { t: Date.now() + 2600, dit: q.t }; setTimeout(() => p.x && p.x.examen && p.coach(true), 2700); fermerFeuille(p); },
  temps: p => { MONTRE_T = Date.now() + 6000; ecrireTemps(p); setTimeout(() => ecrireTemps(p), 6100); },
  minute: p => { EP.ecoule += 60; for (const c of ["D", "G"]) if (c === p.cote ? p.fluoT !== null : p.paire[c].fluoT != null) { if (c === p.cote) p.fluoT -= 60; else p.paire[c].fluoT -= 60; } MONTRE_T = Date.now() + 3000; memoriser(p); ecrireTemps(p); p.vif(); setTimeout(() => ecrireTemps(p), 3100); if (EP.ecoule >= EP.duree) sonner(p); },
  tiers: (p, b) => { const o = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", o); EP.duree = Math.round(DUREE * (o ? 4 / 3 : 1)) * 60; },
};
const gestesManquants = () => { const m = {}; for (const g of GESTES) for (const c of EP.yeux) if (demande(g, c) && !EP.oeil[c].vu[g.k]) ((m[g.l] ||= {})[g.k] ||= { t: g.t, c: [] }).c.push(c); return m; };
const rangsRaisons = () => Object.entries(gestesManquants()).map(([l, m]) => ({ k: l, t: Object.values(m).map(g => `${g.t}${EP.yeux.length > 1 && g.c.length < 2 ? ` (O${g.c[0]})` : ""}`).join(", "), choix: RAISONS }));

// ---------------------------------------------------------------- la note : deux points par geste et par œil, deux par image et par ligne d'attitude, le tout ramené sur 20
const LARMES_G = ["riviere", "regul", "depots", "graisse"];
function bilanEp() {
  const E = EP, P = E.prep, yeux = E.yeux, deuxYeux_ = yeux.length > 1, D = E.dits, moy = (bons, tout) => bons >= tout ? 2 : bons ? 1 : 0, manque = (liste, pris, p) => { const l = liste.filter(q => p === undefined || q.p === p), oubli = l.filter(q => q.m && !pris.includes(liste.indexOf(q))), faux = l.filter(q => q.non && pris.includes(liste.indexOf(q))), bons = l.filter(q => q.m).length - oubli.length; return { n: !oubli.length && !faux.length ? 2 : bons > faux.length ? 1 : 0, d: [oubli.length ? `Il manque : ${oubli.map(q => q.m).join(", ")}.` : "", ...faux.map(q => q.non)].filter(Boolean).join(" ") }; };
  // la préparation : deux réglages, et un mot à dire qui ne coûte rien si on l'oublie
  const prep = [], pres = (d, bon, moyen) => d === undefined ? 0 : Math.abs(d) <= bon ? 2 : Math.abs(d) <= moyen ? 1 : 0, m = P.menton;
  { const n = pres(m, 1, 3); prep.push({ t: "Mentonnière", n, d: n > 1 ? "" : m === undefined ? "Pas réglée." : `Trop ${m > 0 ? "haute" : "basse"} : le coin de l'œil va en face du repère.` }); }
  { const n = pres(P.nez, .5, 1.5); prep.push({ t: "Net sur le nez", n, d: n > 1 ? "" : P.nez === undefined ? "Pas réglé." : `${P.nez < 0 ? "Pas assez avancé" : "Trop avancé"} : le net se fait sur la peau, juste derrière les micro-poils.` }); }
  // les gestes : null quand le jury ne les demande pas à cet œil
  const gestes = GESTES.map(g => ({ g, n: [], d: [] })), faits = Object.fromEntries(yeux.map(c => [c, 0])), nets = [];
  for (const x of gestes) for (const c of yeux) {
    if (!demande(x.g, c)) { x.n.push(null); continue; }
    const g = x.g, n = E.oeil[c].vu[g.k] || 0, f = E.feuille[c], v = E.verite[c], faux = g.lignes.filter(k => !lu(k, f[k], v[k])), vides = faux.filter(k => f[k] === undefined), pts = !n ? 0 : n > 1 && !faux.length ? 2 : 1, ou = deuxYeux_ ? `O${c} : ` : ""; if (n) { faits[c]++; nets.push(n); } x.n.push(pts); if (pts > 1) continue;
    const k = faux.find(k => f[k] !== undefined), dire = !n ? "pas fait, ou jamais net." : k ? `${g.lignes.length > 1 ? `${LIGNES[k].dit || LIGNES[k].t.replace(/ \?$/, "").toLowerCase()}, ` : ""}tu as noté « ${LIGNES[k].choix[f[k]].toLowerCase()} », c'était « ${LIGNES[k].choix[v[k]].toLowerCase()} ».` : vides.length ? `vu, mais ${vides.length < g.lignes.length ? "il manque une ligne" : "rien"} sur ta feuille.` : `vu, mais réglage à côté : ${g.regle}.`; x.d.push([ou, dire]);
  }
  for (const x of gestes) x.d = x.d.length > 1 && x.d[0][1] === x.d[1][1] ? ["OD et OG : " + x.d[0][1]] : x.d.map(q => q.join(""));
  // les deux images du jury : la première réponse de chaque liste est la bonne ; pour la seconde, la bonne image avec la mauvaise couche vaut un point
  const J = vueJury(E.jury), M = E.montre || {}, jury = [{ t: "Nommer l'éclairage", n: M.e === 0 ? 2 : 0, d: M.e === 0 ? "" : `C'était : ${MONTRES[E.jury.e].n.toLowerCase()}. ${MONTRES[E.jury.e].e}` }, { t: "Dire ce que tu vois, et la couche", n: M.v === 0 ? 2 : M.v === 1 ? 1 : 0, d: M.v === 0 ? "" : `C'était : ${J.t.toLowerCase()}. ${J.e}` }];
  // l'attitude
  const quand = c => E.oeil[c].quand, assez = yeux.reduce((s, c) => s + faits[c], 0) >= 5, att = [], ouvre = c => { const q = Object.entries(quand(c)).sort((a, b) => a[1] - b[1])[0]; return q && q[0]; }, ici = c => deuxYeux_ ? `O${c} : ` : "", phrase = (c, t) => maj(ici(c) + t);
  { const bon = c => LARMES_G.includes(ouvre(c)), n = yeux.filter(bon).length, autre = yeux.find(c => ouvre(c) && !bon(c)); att.push({ t: "Les larmes d'abord", n: moy(n, yeux.length), d: n >= yeux.length ? "" : autre ? phrase(autre, `tu as commencé par « ${GESTES.find(g => g.k === ouvre(autre)).t.toLowerCase()} ».`) : "Tout le reste les change." }); }
  { const blancs = c => GESTES.filter(g => g.blanc && demande(g, c)).map(g => quand(c)[g.k]).filter(t => t !== undefined), bon = c => E.fluo[c] !== null && blancs(c).length > 9 && blancs(c).every(t => t <= E.fluo[c]), n = yeux.filter(bon).length, tot = yeux.find(c => E.fluo[c] !== null && !bon(c)); att.push({ t: "Le colorant après la lumière blanche", n: moy(n, yeux.length), d: n >= yeux.length ? "" : tot ? phrase(tot, "posé avant d'avoir fini en lumière blanche.") : "Il n'est pas posé partout." }); }
  { const avant = c => GESTES.filter(g => !/^tarse/.test(g.k) && demande(g, c)).map(g => quand(c)[g.k]).filter(t => t !== undefined), bon = c => quand(c).tarse !== undefined && avant(c).length > 9 && avant(c).every(t => t <= quand(c).tarse), n = yeux.filter(bon).length, tot = yeux.find(c => quand(c).tarse !== undefined && !bon(c)); att.push({ t: "La paupière du haut en dernier", n: moy(n, yeux.length), d: n >= yeux.length ? "" : tot ? phrase(tot, "retournée trop tôt. Elle change les larmes et la rougeur.") : "Elle n'est pas retournée partout." }); }
  { const actes = [["paupiere", E.retourne, "la paupière"], ["goutte", E.goutte, "le colorant"]].filter(q => q[1] !== undefined), non = actes.filter(([k, q]) => D[k] === undefined || D[k] > q), mal = PAROLES.filter(q => q.non && D[q.k] !== undefined), n = !assez || !actes.length ? 0 : moy(actes.length - non.length, actes.length); att.push({ t: "Prévenir le patient", n: mal.length ? Math.min(1, n) : n, d: [!actes.length ? "Avant de retourner la paupière, et avant le colorant." : "", non.length ? `Pas prévenu avant ${etEntre(non.map(q => q[2]))}.` : "", ...mal.map(q => q.non)].filter(Boolean).join(" ") }); }
  { const vu = yeux.some(c => E.oeil[c].vu.endo), n = vu && D.endo !== undefined ? 2 : 0; att.push({ t: "Prévenir le jury", n, d: n ? "" : vu ? "Dis « Je regarde l'endothélium » quand tu le vois." : "L'endothélium n'a jamais été net." }); }
  { const b = nets.filter(v => v > 1).length, r = nets.length ? b / nets.length : 0; att.push({ t: "Changer de réglages à chaque geste", n: !assez ? 0 : r >= .85 ? 2 : r >= .5 ? 1 : 0, d: !assez ? "Pas assez de gestes pour juger." : r >= .85 ? "" : `${b} geste${b > 1 ? "s" : ""} sur ${nets.length} avec le bon réglage.` }); }
  { const l = yeux.flatMap(c => lignesDe(c).map(k => E.feuille[c][k])), vide = l.filter(v => v === undefined).length; att.push({ t: "Noter aussi ce qui est normal", n: !vide ? 2 : vide <= l.length * .4 ? 1 : 0, d: vide ? `Il reste ${vide} ligne${vide > 1 ? "s" : ""} vide${vide > 1 ? "s" : ""} sur ta feuille.` : "" }); }
  { const d = Math.max(...yeux.map(c => E.oeil[c].dose)); att.push({ t: "Épargner sa pupille", n: !assez ? 0 : d <= 60 ? 2 : d <= 131 ? 1 : 0, d: assez ? `Elle a reçu l'équivalent de ${Math.round(d)} s de pleine lumière. Vise moins d'une minute.` : "Pas assez de gestes pour juger." }); }
  if (deuxYeux_) { const ech = Object.keys(LIGNES).filter(k => { const [r, s, v, w] = [E.feuille.D[k], E.feuille.G[k], E.verite.D[k], E.verite.G[k]]; return v !== w && r === w && s === v && !(lu(k, r, v) && lu(k, s, w)); }).length, q = [E.premier && E.premier !== "D" ? "Commence par l'œil droit." : "", ech ? "Des résultats sont dans la colonne de l'autre œil." : "", yeux.some(c => faits[c] < 5) ? "Un œil est à peine regardé." : ""].filter(Boolean); att.push({ t: "Un œil, puis l'autre", n: !assez ? 0 : 2 - Math.min(2, q.length), d: q.join(" ") }); }
  else att.push({ t: "Le bon œil", n: assez && E.ailleurs < 20 ? 2 : 0, d: E.ailleurs < 20 ? "" : "Tu as examiné l'autre œil." });
  att.push({ t: "Rendre le poste", ...manque(RENDRE, E.rendu || []) });
  { const m = Object.keys(gestesManquants()), dit = m.filter(k => E.raisons[k] !== undefined), inutile = dit.filter(k => E.raisons[k] === 2); att.push({ t: "Dire ce qui n'est pas fait", n: !m.length ? 2 : !dit.length ? 0 : dit.length < m.length || inutile.length ? 1 : 2, d: inutile.length ? "À l'épreuve, tout est demandé : ne dis pas que c'est inutile." : dit.length < m.length ? "Chaque geste pas fait se dit, avec sa raison." : "" }); }
  const compter = (l, plus) => { const n = l.filter(v => v !== null); return { pts: n.reduce((a, b) => a + b, 0), max: n.length * 2, ...plus }; }, lecons = LICENCE.slice(1).map(l => { const x = gestes.filter(q => q.g.l === l.id), dix = l.id === "l-eclairages"; return compter(dix ? jury.map(q => q.n) : x.flatMap(q => q.n), { l, x, jury: dix ? jury : null }); });
  const tout = compter([...prep.map(q => q.n), ...att.map(q => q.n), ...jury.map(q => q.n), ...gestes.flatMap(x => x.n)]), pp = compter(prep.map(q => q.n));
  const trouver = E.trouver.filter(q => yeux.includes(q.c)).map(q => ({ ...q, vu: E.oeil[q.c].vu[q.g] > 0 && q.l.filter(k => k !== "reb" && k !== "prof").every(k => lu(k, E.feuille[q.c][k], E.verite[q.c][k])) }));
  const bas = [{ l: LICENCE[0], ...pp }, ...lecons].map(q => ({ ...q, r: q.pts / q.max })).sort((a, b) => a.r - b.r)[0];
  return { note: Math.round(tout.pts / tout.max * 40) / 2, prep, pp: pp.pts, mot: D.chaleur !== undefined, att, lecons, trouver, aRefaire: bas.r < 1 ? bas.l.id : null };
}
const ligneB = (t, n, d) => `<li><span>${insec(t)}${d.length ? `<small>${insec(d.join(" "))}</small>` : ""}</span>${n.map((v, i) => { const o = n.length > 1 ? `O${"DG"[i]} : ` : ""; return v === null ? `<b class="rien" role="img" aria-label="${o}pas demandé"></b>` : `<b class="n${v}" role="img" aria-label="${o}${v} sur 2">${v}</b>`; }).join("")}</li>`, listeB = (l, n) => `<ul class="bilan" style="--n:${n}">${l.join("")}</ul>`;
const maj = t => t[0].toUpperCase() + t.slice(1), titreB = (t, a, b, id) => `<h2 class="partie">${insec(t)}<span>${a} sur ${b}</span>${id && a < b ? `<button class="voir" data-vers="${id}" aria-label="${insec(`Refaire la leçon : ${t}`)}">Refaire</button>` : ""}</h2>`;
function dessinerBilan(B) {
  const y = EP.yeux, vus = B.trouver.filter(q => q.vu).length, simple = l => listeB(l.map(q => ligneB(q.t, [q.n], q.d ? [q.d] : [])), 1);
  return `<h2 class="partie">À trouver chez ce patient<span>${vus} sur ${B.trouver.length}</span></h2><ul class="bilan" style="--n:1">${B.trouver.map(q => `<li><span>${insec(`O${q.c} : ${q.t}`)}</span><b class="n${q.vu ? 2 : 0} mot">${q.vu ? "Vu" : "Raté"}</b></li>`).join("")}</ul>
  <p class="regles">${insec("2 : vu net et bien lu. 1 : vu, mais mal lu ou mal réglé. 0 : pas fait.")}</p>${titreB(LICENCE[0].titre, B.pp, B.prep.length * 2, "l-regler")}${listeB([...B.prep.map(q => ligneB(q.t, [q.n], q.d ? [q.d] : [])), `<li><span>${insec("Dire « anticalorifique »")}${B.mot ? "" : "<small>Aucun point en moins.</small>"}</span><b class="n${B.mot ? 2 : 1} mot">${B.mot ? "Dit" : "Oublié"}</b></li>`], 1)}
  ${B.lecons.map(q => `${titreB(q.l.titre, q.pts, q.max, q.l.id)}${q.jury ? simple(q.jury) : `${y.length > 1 ? `<p class="deux" style="--n:2" aria-hidden="true"><b>OD</b><b>OG</b></p>` : ""}${listeB(q.x.map(x => ligneB(x.g.t, x.n, x.d.map(maj))), y.length)}`}`).join("")}
  ${titreB("Ton attitude", B.att.reduce((s, q) => s + q.n, 0), B.att.length * 2)}${simple(B.att)}`;
}

// ---------------------------------------------------------------- le déroulé
const suiteEp = e => e.phase < IMAGES ? "Il te reste ta feuille à compléter." : e.phase === IMAGES ? "Il te reste les deux images du jury." : e.phase < RENDU ? "Il te reste une image du jury." : "Il te reste à rendre le poste.";
const reglesEp = () => {
  const l = [["Durée", `${DUREE} minutes, ${Math.round(DUREE * 4 / 3)} avec le tiers temps`], ["À examiner", NB_YEUX > 1 ? "les deux yeux, le droit d'abord" : `l'œil ${EP.yeux[0] === "D" ? "droit" : "gauche"}`], ...(NB_YEUX > 1 ? [["Un seul œil", `la coupe et le rebond à 16 fois. Le jury choisit l'œil ${EP.impose === "D" ? "droit" : "gauche"}`]] : []), ["L'ordre", "celui des leçons"], ["Réglages", "tous ouverts, sans aide"], ["Sa pupille", "tu l'éclaires le moins possible"], ["Un geste compte", "si l'image reste nette une seconde"], ["Ma feuille", "tu notes tout, même ce qui est normal"], ["Parler", "tu préviens ton patient avant d'agir"], ["Le temps", "il s'affiche quand tu le demandes"], ["Pour finir", "le jury te montre deux images"]], vieux = EP.phase > 0;
  return vieux ? `<p>${insec(`Tu avais commencé une épreuve. ${EP.phase > EXAMEN ? suiteEp(EP) : `Il te reste ${resteDit(EP)}.`}`)}</p>` : `<ul class="retenir">${l.map(([a, b]) => `<li><b>${insec(a)}</b><span>${insec(b)}</span></li>`).join("")}</ul><div class="reps coches seule"><button data-fait="tiers" aria-pressed="false"><i></i><span>Tiers temps</span></button></div>${FINIE ? `<p class="regles">${insec(`Ta dernière note : ${fr(FINIE.note)} sur 20.`)}</p>` : ""}`;
};
const muetCoches = (liste, fait) => ({ plusieurs: true, titre: "", choix: liste.map(q => ({ t: q.t })), muet: fait });
function reprendreEp(p) {      // après un rechargement : les réglages, l'œil regardé et l'âge du colorant reviennent
  if (EP.S) p.poser(EP.S); horloge(p); p.reprise = true; p.aller(EP.phase);
}
const EPREUVE = {
  id: "epreuve", titre: "L'épreuve", court: `${DUREE} minutes, ${NB_YEUX > 1 ? "les deux yeux" : "un seul œil"}, sans aide. Noté sur 20.`, licence: true, examen: true, sansAide: true, aide: false, refaire: false, machine: true, nez: true, cas: "menton", yeux: () => (EP || nouvelleEp()).patient, depart: () => ({ menton: EP.cibles.menton + pioche([-8, 8]), nez: EP.cibles.nez - pioche([5, 6, 7, 8]) }),
  etapes: p => {
    const e = lireEp(); FINIE = e && e.fini ? e : null; EP = e && !e.fini ? e : nouvelleEp(); TENU = {}; VIENT = null; MONTRE_T = 0; p.reprise = false; p.x.machine = true; p.x.libre = true; p.cibles = EP.cibles; const ici = (n, plus) => q => { q.el.dataset.feuille = "non"; phaseEp(n); if (plus) plus(q); };
    // une image du jury : une question sur un autre œil, sans correction ; k, où la réponse est gardée
    const image = (n, x, titre, k) => ({ faire: ici(n, q => { enMachine(q, false); q.$("#yeux").hidden = true; q.oeil(EP.jury.oeil); if (x.faire) x.faire(q); }), poser: x.poser, question: { ...x.question, titre, muet: (q, i) => { EP.montre[k] = i; garderEp(); } } });
    return [
      { vue: "menton", faire: q => { q.regarderVisage(); q.$("#yeux").hidden = true; q.el.dataset.feuille = EP.phase ? "non" : "oui"; }, dit: () => EP.phase ? "<b>Épreuve en cours.</b>" : `<b>${DUREE} minutes${NB_YEUX > 1 ? ", les deux yeux" : ""}.</b> Le temps part quand tu commences.`, fiche: reglesEp, actions: ACTIONS, bouton: () => EP.phase ? "Reprendre" : "Commencer", surBouton: q => { if (EP.phase) { reprendreEp(q); return false; } horloge(q); }, get autre() { return EP.phase ? ["Tout recommencer", q => { oublierEp(); q.ouvrir({ ...q.x }); }] : FINIE ? ["Revoir ma note", q => { EP = FINIE; q.n = 98; q.suivante(); }] : null; } },
      { vue: "menton", cas: "menton", faire: ici(1, q => q.regarderVisage()), dit: "Menton posé, front contre la barre. Règle la hauteur de son œil.", bouton: "C'est prêt", surBouton: q => { EP.prep.menton = q.S.menton - q.cibles.menton; memoriser(q); } },
      { vue: "nez", cas: "nez", faire: ici(2), dit: "Fais le net en haut de son nez, entre ses sourcils.", bouton: "C'est net", surBouton: q => { EP.prep.nez = q.S.nez - q.cibles.nez; memoriser(q); } },
      { vue: "nez", cas: "nez", faire: ici(3), dit: "Il est installé. Son œil n'est pas encore éclairé.", fiche: () => `<p class="regles">${insec(Object.keys(EP.dits).length ? `Tu as dit : ${PAROLES.filter(q => EP.dits[q.k] !== undefined).map(q => `« ${q.t} »`).join(" ")}` : "Tu n'as encore rien dit.")}</p>`, bouton: "Éclairer son œil", surBouton: q => { if (q.feuilleOu) { fermerFeuille(q); return false; } }, autre: ["Parler", parler], actions: ACTIONS },
      { faire: q => { q.el.dataset.feuille = "non"; phaseEp(EXAMEN); enMachine(q, false); TENU = {}; VIENT = null; if (q.reprise) { for (const c of ["D", "G"]) if (EP.fluo[c] !== null) q.paire[c].fluoT = q.vie.t - Math.max(4, EP.ecoule - EP.fluo[c]); q.fluoT = q.paire[q.cote].fluoT ?? null; if (EP.cote !== q.cote) q.voirOeil(EP.cote); if (EP.S) q.poser(EP.S); q.reprise = false; } else { if (EP.cote !== q.cote) q.voirOeil(EP.cote); q.poser({ ...AU_REPOS, inten: 20, angle: EP.cote === "G" ? 45 : -45 }); memoriser(q); } },
        dit: barreEp, chrono: auChrono, bouton: "Ma feuille", surBouton: q => { if (q.feuilleOu) fermerFeuille(q); else ouvrirFeuille(q); return false; }, chaque: observer, vite: balayer, actions: ACTIONS, chaqueOeil: q => { TENU = {}; EP.cote = q.cote; if (q.feuilleOu === "ouverte") ouvrirFeuille(q); garderEp(); },
        geste: (k, q) => { if (k === "fluo" && q.fluoT !== null) { EP.fluo[q.cote] = EP.ecoule; EP.goutte ??= EP.ecoule; if (EP.yeux.includes(q.cote)) noterVu(q.cote, "pose", q.poseBien ? 2 : 1); q.coach(true); } if (k === "retourner" && q.pat.tarse || k === "retournerB" && q.pat.tarseB) EP.retourne ??= EP.ecoule; memoriser(q); } },
      { faire: ici(HEURE, q => { enMachine(q, false); lacher(q); q.poser(AU_REPOS); }), fiche: () => `<p>${EP.temps ? "Tu ne touches plus à l'appareil." : "Tu as posé la lampe."} ${insec("Tu peux encore compléter ta feuille, œil droit et œil gauche.")}</p>`, dit: () => EP.temps ? "<b>C'est l'heure.</b>" : "<b>Examen terminé.</b>", bouton: "Continuer", surBouton: q => { if (q.feuilleOu) { fermerFeuille(q); return false; } }, autre: ["Ma feuille", ouvrirFeuille], actions: ACTIONS, chaqueOeil: q => { if (q.feuilleOu === "ouverte") ouvrirFeuille(q); } },
      image(IMAGES, nommer1(EP.jury.e), "Le jury te montre une image. Quel est cet éclairage ?", "e"),
      image(IMAGES + 1, trouver1(vueJury(EP.jury), EP.jury.oeil), "Une autre image. Que vois-tu, et dans quelle couche ?", "v"),
      { vue: "menton", faire: ici(RENDU, q => { q.placer(q.paire[q.cote]); q.poser(AU_REPOS); enMachine(q, true); }), question: { ...muetCoches(RENDRE, (q, l) => { EP.rendu = l; }), titre: "Que fais-tu avant de partir ?" } },
      { vue: "menton", sauter: () => !Object.keys(gestesManquants()).length, faire: ici(RENDU + 1, q => { q.feuilleDe = { vals: EP.raisons, rangs: rangsRaisons(), rempli: garderEp }; }), dit: "Le jury te demande pourquoi ces gestes manquent.", fiche: () => lignesFeuille({ vals: EP.raisons, rangs: rangsRaisons() }), bouton: "Voir ma note" },
    ];
  },
  fin: p => { const B = bilanEp(); if (!EP.fini) { EP.fini = true; EP.phase = FINI; EP.note = B.note; garderEp(); } clearInterval(TIC); p.bilan = B; p.x.machine = false; p.el.dataset.machine = "non"; p.$("#yeux").hidden = true; p.el.dataset.feuille = "oui"; const vus = B.trouver.filter(q => q.vu).length, tout = B.trouver.length; return { titre: `${fr(B.note)} sur 20`, dit: vus === tout ? "Tu as tout trouvé chez ce patient." : vus ? `Tu as trouvé ${vus} chose${vus > 1 ? "s" : ""} sur ${tout} chez ce patient.` : `Il y avait ${tout} choses à trouver chez ce patient. Aucune n'est notée juste.`, html: dessinerBilan(B), mot: "Sur le vrai appareil, garde une main sur la manette pendant que l'autre règle la lampe." }; },
  second: () => ({ t: "Nouvelle épreuve", va: p => { oublierEp(); p.ouvrir({ ...p.x }); } }),
};

// L'échelle Efron : seize signes, cinq grades. Les images viennent de efron.mjs (img/lampe/e-<signe>.webp, les cinq côte à côte, et img/lampe/e-<signe>-<grade>.webp en grand). Les mots et les dessins sont à nous.
const GRADES_E = [["Normal", "rien à faire"], ["Traces", "rien à faire"], ["Léger", "parfois agir"], ["Modéré", "agir en général"], ["Sévère", "agir toujours"]];
const EFRON = [
  { z: "Paupières", l: [
    { k: "blepharite", t: "Blépharite", vu: "Bord de la paupière du bas, 16×, lumière large et douce", d: ["Bord pâle, cils propres.", "Bord rose, cils propres.", "Bord rouge, premières croûtes jaunes, quelques cils collés.", "Petits vaisseaux sur le bord, davantage de croûtes et de cils collés.", "Croûtes épaisses partout. La peau et le blanc de l'œil rougissent."] },
    { k: "glandes", t: "Glandes de Meibomius", vu: "Paupière du bas, 16×, en appuyant sur le bord", d: ["Bord pâle, rien de trouble ne sort.", "Bord rose, un liquide trouble à quelques glandes.", "Bord rouge, un liquide laiteux à la plupart. L'œil larmoie.", "Un liquide jaune à toutes, presque en continu.", "Une crème jaune épaisse, en ruban. Le blanc de l'œil rougit."] },
    { k: "papilles", t: "Conjonctivite papillaire", vu: "Paupière du haut retournée, 16×, lumière large et douce", d: ["Rose pâle et lisse, on suit chaque vaisseau.", "Un peu plus rose, un grain fin vers le pli.", "Rouge, des papilles vers le pli, les vaisseaux s'effacent.", "Très rouge, grosses papilles à reflets, un filament de mucus.", "Papilles géantes partout, plusieurs filaments. On ne voit plus les vaisseaux."] }] },
  { z: "Blanc de l'œil", court: "Blanc", l: [
    { k: "conjonctive", t: "Rougeur de la conjonctive", vu: "16×, lumière large et douce", d: ["Blanche, quelques vaisseaux fins.", "Un peu plus rouge, les vaisseaux gonflent.", "Nettement rouge, le limbe rougit aussi.", "Très rouge, le limbe encore plus.", "Rouge partout, d'un bout à l'autre."] },
    { k: "limbe", t: "Rougeur du limbe", vu: "25×, lumière large et douce", d: LIMBES },
    { k: "conjcol", t: "Coloration de la conjonctive", vu: "Fluorescéine, lumière bleue et filtre jaune, 16×", d: ["Du vert dans quelques plis, c'est normal.", "Davantage de plis verts, une trace légère du bord de la lentille.", "La trace est nette, en morceaux.", "La trace est continue, des plis verts partout.", "Une trace épaisse. Le limbe prend aussi le colorant."] },
    { k: "slk", t: "Kératoconjonctivite limbique supérieure", vu: "Regard vers le bas, paupière du haut levée, 16×", d: ["Le haut de l'œil est clair.", "Un peu de rouge en haut, cornée claire.", "Plus rouge, petits infiltrats dans la cornée.", "Des vaisseaux entrent dans la cornée, sur 2 à 3 mm.", "Très rouge, les vaisseaux avancent de 5 mm."] }] },
  { z: "Cornée", l: [
    { k: "neo", t: "Néovaisseaux de la cornée", vu: "16×, lumière large et douce", d: ["Aucun vaisseau dans la cornée.", "Ils entrent de moins de 1 mm.", "2 à 3 mm. Le centre se trouble un peu.", "4 à 5 mm, un trouble autour des vaisseaux.", "6 mm, avec du gras jaune au bout."] },
    { k: "corneecol", t: "Points verts sur la cornée", vu: "Fluorescéine, lumière bleue et filtre jaune, 16×", d: ["Aucun point.", "Quelques points, bien séparés.", "On peut encore les compter.", "Des points partout, on ne peut plus les compter.", "Serrés partout, ils se touchent par endroits."] },
    { k: "microkystes", t: "Microkystes", vu: "Rétro-éclairage sur l'iris, à fort grossissement", d: ["Aucun.", "Un seul, au bord de la pupille.", "Cinq, bien séparés.", "Environ 25.", "Environ 70."] },
    { k: "oedeme", t: "Œdème de la cornée", vu: "Parallélépipède, 25×", d: ["Cornée claire.", "Une strie.", "Trois stries.", "Beaucoup de stries, et des plis sombres.", "Encore plus de stries et de plis, des bulles en surface."] },
    { k: "infiltrats", t: "Infiltrats", vu: "16×, lumière large et douce", d: ["Aucun.", "Un petit rond gris près du limbe.", "Cinq, et le limbe rougit à côté.", "Beaucoup, le limbe est très rouge.", "Une nappe sur la moitié de la cornée."] },
    { k: "ulcere", t: "Ulcère", vu: "10×, lumière large et douce", d: ["Cornée claire.", "Moins de 1 mm, au bord de la pupille.", "2 à 3 mm, trouble autour, limbe rouge.", "6 mm, toute la cornée se trouble.", "La cornée est blanche en entier, l'œil est très rouge."] },
    { k: "deformation", t: "Déformation de la cornée", vu: "Au kératomètre, sur la mire : la lampe ne la montre pas", d: ["Un cercle rond, un trait régulier.", "Le cercle se déforme un peu, le trait s'épaissit par endroits.", "Cercle déformé. Les repères de droite et du haut sont flous.", "Très déformé, tous les repères sont flous.", "Le cercle est coupé par endroits."] }] },
  { z: "Endothélium", l: [
    { k: "cellules", t: "Cellules inégales de l'endothélium", vu: "Réflexion spéculaire. Le chiffre : l'écart entre les tailles, ou coefficient de variation", d: ["0,15. Presque toutes de la même taille.", "0,25. Quelques cellules plus grandes.", "0,35. Des grandes et des petites mêlées.", "0,45. Des petites serrées entre les grandes.", "0,55. De grandes cellules entourées de toutes petites."] },
    { k: "bulles", t: "Bulles de l'endothélium", vu: "Réflexion spéculaire, à fort grossissement, dans les 30 premières minutes de port", d: ["Aucune.", "Une tache noire.", "Cinq taches, dont deux doubles.", "Beaucoup, et les bords des cellules s'épaississent.", "Encore plus, et les cellules s'écartent."] }] },
];
const FLECHE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>`, SIGNES = EFRON.flatMap(z => z.l), signe = k => SIGNES.find(s => s.k === k);
// la carte de l'onglet Licence qui ouvre l'échelle
const carteEfron = () => `<button class="carte bande" data-efron><span class="vue"><img src="img/lampe/e-conjonctive.webp" width="1600" height="320" alt="" decoding="async"></span><span class="mots"><b>Échelle Efron</b><span>Les ${SIGNES.length} signes, de 0 à 4, côte à côte</span></span></button>`;
class Echelle {
  constructor(el, grand, { calme, quitter, noter, bon }) {
    this.el = el; this.dlg = grand; this.calme = calme; this.bon = bon; this.g = 0; this.k = null; this.lui = null; this.arrive = -1e4; const trop = e => e.detail && e.timeStamp - this.arrive < 450;   // deux appuis de suite : le second ne touche pas ce qui arrive sous le doigt
    const cinq = s => s.d.map((t, g) => `<li><button data-voir="${s.k}:${g}" aria-label="${s.t}, grade ${g}, en grand"><img src="img/lampe/e-${s.k}.webp" style="object-position:${g * 25}% 0" width="320" height="320" alt="" loading="lazy" decoding="async"><b>${g}</b></button><p><b>${g}</b><span>${insec(t)}</span></p></li>`).join("");
    this.html = () => `<header class="barre"><button class="retour" data-fin>${FLECHE}Retour</button><h1 tabindex="-1">Échelle Efron</h1><nav aria-label="Aller à">${EFRON.map((z, i) => `<button data-zone="${i}">${z.court || z.z}</button>`).join("")}</nav></header>
    <div class="ef"><p class="intro">${insec(`${SIGNES.length} signes, notés de 0 à 4. Touche une image pour la voir en grand.`)}</p><ol class="grades">${GRADES_E.map(([t, f], g) => `<li><b>${g}</b><span>${t}</span><small>${f}</small></li>`).join("")}</ol><div class="essai"></div>
    ${EFRON.map((z, i) => `<section data-z="${i}"><h2>${z.z}</h2>${z.l.map(s => `<article id="ef-${s.k}"><h3>${s.t}</h3><p class="vu">${insec(s.vu)}.</p><ol class="cinq">${cinq(s)}</ol></article>`).join("")}</section>`).join("")}
    <p class="pied">L'échelle est celle de Nathan Efron. Les dessins et les mots sont les nôtres. Une note décrit ce qu'on voit. Le diagnostic reste le travail du médecin.</p></div>`;
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || trop(e)) return; if (b.dataset.voir) { const [k, g] = b.dataset.voir.split(":"); this.agrandir(k, +g); } else if (b.dataset.zone) { const s = el.querySelector(`[data-z="${b.dataset.zone}"]`); s.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" }); s.querySelector("[data-voir]").focus({ preventScroll: true }); } else if (b.dataset.noter !== undefined) noter(); else quitter(); });
    grand.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || trop(e)) return; if (b.dataset.g) this.poser(this.k, +b.dataset.g); else if (b.dataset.saut) this.sauter(+b.dataset.saut); else this.reduire(); });
    grand.addEventListener("cancel", e => { e.preventDefault(); this.reduire(); });
    grand.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); this.poser(this.k, this.g + d); grand.querySelector(`[data-g="${this.g}"]`).focus(); });
    let x0 = null; grand.addEventListener("pointerdown", e => { x0 = e.isPrimary && e.target.closest(".photo") ? e.clientX : null; }); grand.addEventListener("pointerup", e => { if (x0 === null || !e.isPrimary) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 36) this.poser(this.k, this.g - Math.sign(d)); }); grand.addEventListener("pointercancel", () => { x0 = null; });
  }
  // la zone qu'on lit s'éclaire dans la barre. k : le signe où aller
  ouvrir(k) {
    if (!this.el.innerHTML) { this.el.innerHTML = this.html(); const N = [...this.el.querySelectorAll("[data-zone]")], S = [...this.el.querySelectorAll("section")]; let attend = 0; const dire = () => { attend = 0; if (!this.el.offsetParent) return; const h = this.el.querySelector(".barre").offsetHeight + innerHeight * .25, fin = innerHeight + scrollY > document.documentElement.scrollHeight - 4; let i = 0; S.forEach((s, j) => { if (s.getBoundingClientRect().top < h) i = j; }); if (fin) i = S.length - 1; N.forEach((b, j) => j === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); }; this.dire = dire; addEventListener("scroll", () => { if (!attend) attend = requestAnimationFrame(dire); }, { passive: true }); }
    this.el.querySelector(".essai").innerHTML = carteNoter(this.bon()); this.arrive = performance.now(); scrollTo(0, 0); if (k) { const a = document.getElementById("ef-" + k); a.scrollIntoView({ block: "start" }); a.querySelector("[data-voir]").focus({ preventScroll: true }); } else this.el.querySelector("h1").focus({ preventScroll: true }); this.dire();
  }
  agrandir(k, g) {
    const D = this.dlg; if (!D.innerHTML) D.innerHTML = `<header class="barre"><button class="retour" data-fin>${FLECHE}Retour</button><h2></h2></header><div class="corps"><div class="photo"><img width="800" height="800" alt="" draggable="false"></div><div class="mots"><div class="notes" role="group" aria-label="Grade" aria-describedby="e-dit">${GRADES_E.map((_, g) => `<button data-g="${g}">${g}</button>`).join("")}</div><p class="dit" id="e-dit" aria-live="polite"></p><p class="vu"></p><div class="suite"><button data-saut="-1" aria-label="Signe précédent">${FLECHE}Précédent</button><button data-saut="1" aria-label="Signe suivant">Suivant${FLECHE}</button></div></div></div>`;
    this.lui = null; this.poser(k, g); if (!D.open) { this.arrive = performance.now(); D.showModal(); history.pushState({ lecon: "efron", voir: true }, ""); } D.querySelector(`[data-g="${this.g}"]`).focus({ preventScroll: true });
  }
  poser(k, g) {
    g = Math.min(4, Math.max(0, g)); const D = this.dlg, s = signe(k), im = D.querySelector("img"); this.k = k; this.g = g;
    if (this.lui !== k) { this.lui = k; D.querySelector("h2").textContent = s.t; D.setAttribute("aria-label", s.t); D.querySelector(".vu").innerHTML = `${insec(s.vu)}.`; D.querySelector(".photo").style.backgroundImage = `url("img/lampe/e-${k}.webp")`; this.avance = s.d.map((_, j) => { const q = new Image(); q.src = `img/lampe/e-${k}-${j}.webp`; return q; }); const i = SIGNES.indexOf(s); D.querySelector('[data-saut="-1"]').disabled = i === 0; D.querySelector('[data-saut="1"]').disabled = i === SIGNES.length - 1; }
    im.src = `img/lampe/e-${k}-${g}.webp`; im.alt = `${s.t}, grade ${g}`; D.querySelector(".photo").style.backgroundPosition = `${g * 25}% 0`; for (const b of D.querySelectorAll("[data-g]")) b.setAttribute("aria-pressed", +b.dataset.g === g);
    D.querySelector(".dit").innerHTML = `<b>${g}, ${GRADES_E[g][0].toLowerCase()}</b><span>${insec(s.d[g])}</span>`;
  }
  // le signe d'à côté, au même grade
  sauter(d) { const s = SIGNES[SIGNES.indexOf(signe(this.k)) + d]; if (!s) return; this.poser(s.k, this.g); const b = this.dlg.querySelector(`[data-saut="${d}"]`); if (b.disabled) this.dlg.querySelector(`[data-saut="${-d}"]`).focus(); }
  // on ferme la grande image : retour dans la liste, sur le signe qu'on regardait
  reduire(parRetour) {
    if (!this.dlg.open) return; this.arrive = performance.now(); this.dlg.close(); const b = this.el.querySelector(`[data-voir="${this.k}:${this.g}"]`), r = b.getBoundingClientRect(), h = this.el.querySelector(".barre").offsetHeight; if (r.top < h + 60 || r.bottom > innerHeight - 40) document.getElementById("ef-" + this.k).scrollIntoView({ block: "start" }); b.focus({ preventScroll: true }); if (!parRetour && history.state && history.state.voir) history.back();
  }
}

// « À toi de noter » : un oeil inconnu, la note qu'on lui met, puis les deux grades de l'échelle qui l'encadrent. Les images sont fabriquées par efron.mjs.
// Les notes des huit yeux de chaque signe. Entre deux grades, l'oeil est dessiné avec des réglages pris entre les deux : 2,5, c'est à mi-chemin du 2 et du 3.
// Changer une note ici, c'est redessiner l'oeil : node efron.mjs yeux <signe>.
const YEUX_E = {
  blepharite: [0, .6, 1.2, 1.7, 2.3, 2.7, 3.3, 3.8], glandes: [0, .5, 1.3, 1.6, 2.2, 2.6, 3.2, 3.6], papilles: [.3, .8, 1.2, 1.7, 2.3, 2.8, 3.4, 4], conjonctive: [.3, .8, 1.2, 1.6, 2.1, 2.6, 3.2, 3.7],
  limbe: [.2, .7, 1.1, 1.7, 2.2, 2.7, 3.3, 3.8], conjcol: [0, .6, 1.3, 1.8, 2.2, 2.6, 3.1, 3.7], slk: [0, .7, 1.3, 1.8, 2.3, 2.8, 3.4, 4], neo: [0, .6, 1.2, 1.7, 2.3, 2.8, 3.4, 3.8],
  corneecol: [0, .5, 1.3, 1.7, 2.2, 2.6, 3.1, 3.6], microkystes: [0, 1, 2, 2.3, 2.6, 3, 3.3, 3.7], oedeme: [0, 1, 1.5, 2, 2.4, 2.8, 3.4, 4], infiltrats: [0, 1, 1.6, 2, 2.5, 3, 3.4, 3.8],
  ulcere: [.6, 1.2, 1.7, 2.2, 2.6, 3.1, 3.5, 4], deformation: [0, .7, 1.3, 1.7, 2.2, 2.7, 3.3, 3.8], cellules: [.2, .7, 1.2, 1.7, 2.3, 2.8, 3.3, 3.9], bulles: [0, 1, 1.5, 2, 2.3, 2.6, 3.4, 4],
};
// pour le bilan : « C'est sur … que tu t'écartes le plus »
const SUR_E = { blepharite: "la blépharite", glandes: "les glandes de Meibomius", papilles: "les papilles", conjonctive: "la rougeur de la conjonctive", limbe: "la rougeur du limbe", conjcol: "la coloration de la conjonctive", slk: "la kératoconjonctivite limbique supérieure", neo: "les néovaisseaux", corneecol: "les points verts", microkystes: "les microkystes", oedeme: "l'œdème", infiltrats: "les infiltrats", ulcere: "l'ulcère", deformation: "la déformation de la cornée", cellules: "les cellules de l'endothélium", bulles: "les bulles de l'endothélium" };
const PRES = .5, dixieme = v => Math.round(v * 10) / 10;      // à un demi-grade près, une note est juste
// la règle : un trait tous les dixièmes, plus long au demi, plus long encore au grade
const REGLE = `<svg class="regle" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M0 1H400"/>${Array.from({ length: 41 }, (_, i) => `<path vector-effect="non-scaling-stroke"${i % 5 ? ' class="fin"' : ""} d="M${i * 10} 1V${i % 10 ? i % 5 ? 10 : 16 : 24}"/>`).join("")}</svg>`;
// la carte qui y mène, dans l'onglet Licence et en haut de l'échelle
const carteNoter = bon => `<button class="carte note" data-noter><span class="vue"><img src="img/lampe/e-conjonctive-o6.webp" width="800" height="800" alt="" loading="lazy" decoding="async"></span><span class="mots"><b>À toi de noter</b><span>Dix yeux inconnus. Tu mets ta note, la lampe te corrige.</span><span class="graduee" aria-hidden="true">${REGLE}<i></i></span></span>${bon === undefined ? "" : `<span class="fait${bon < 7 ? " moyen" : ""}">${bon} sur 10</span>`}</button>`;
class Noter {
  // lire, ecrire : ce qu'on garde d'une fois sur l'autre { file: les signes à venir, vus: les yeux déjà montrés, bon: le dernier résultat }. voir(signe) : ouvrir l'échelle sur ce signe
  constructor(el, { quitter, lire, ecrire, voir }) {
    this.el = el; this.lire = lire; this.ecrire = ecrire; this.arrive = -1e4; this.yeux = null; const tot = e => e.timeStamp - this.arrive < 450;   // deux appuis de suite : le second ne touche pas ce qui arrive sous le doigt
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || e.detail && tot(e)) return; const d = b.dataset; if (d.valider !== undefined) this.valider(); else if (d.suite !== undefined) this.suivant(); else if (d.neuf !== undefined) { this.tirer(); this.question(); } else if (d.revoir) voir(d.revoir); else quitter(); });
    // le doigt : toucher une image met son grade tout rond, toucher ou glisser sur la règle met au dixième
    let p = null; const la = e => { const r = el.querySelector(".piste").getBoundingClientRect(); return (e.clientX - r.left) / r.width * 4; };
    el.addEventListener("pointerdown", e => { const z = e.target.closest(".mesure"); if (!z || !e.isPrimary || e.button || tot(e)) return; p = { x: e.clientX, y: e.clientY, avant: this.note, image: e.target.closest("[data-g]") }; try { z.setPointerCapture(e.pointerId); } catch { } if (!p.image) this.poser(la(e)); });
    el.addEventListener("pointermove", e => { if (!p || !e.isPrimary) return; if (!p.glisse) { const dx = Math.abs(e.clientX - p.x), dy = Math.abs(e.clientY - p.y); if (dx < 5 || dx < dy) return; p.glisse = true; } this.poser(la(e)); });
    el.addEventListener("pointerup", e => { if (!p || !e.isPrimary) return; if (p.image && !p.glisse) this.poser(+p.image.dataset.g); p = null; });
    el.addEventListener("pointercancel", () => { if (p && !p.glisse) this.poser(p.avant); p = null; });      // c'était pour faire défiler la page
    // le clavier et le lecteur d'écran passent par une vraie glissière, invisible
    el.addEventListener("input", e => { if (e.target.type === "range") this.poser(+e.target.value); });
    el.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.type === "range" && this.note !== null) { e.preventDefault(); this.valider(); } });
  }
  // cinq signes, deux yeux chacun, jamais deux fois de suite le même signe. Les 16 signes passent tous avant qu'un seul revienne, et pareil pour les huit yeux d'un signe
  tirer() {
    const N = this.lire(), vus = { ...N.vus }, file = (N.file || []).filter(k => YEUX_E[k]), pris = []; while (pris.length < 5) { if (!file.length) file.push(...melange(Object.keys(YEUX_E).filter(k => !pris.includes(k)))); pris.push(file.shift()); }
    const paires = pris.map(k => { let l = YEUX_E[k].map((_, n) => n).filter(n => !(vus[k] || []).includes(n)); if (l.length < 2) { vus[k] = []; l = YEUX_E[k].map((_, n) => n); } const a = pioche(l), loin = l.filter(n => Math.abs(n - a) > 1), b = pioche(loin.length ? loin : l.filter(n => n !== a)); vus[k] = [...(vus[k] || []), a, b]; return [{ k, n: a }, { k, n: b }]; });
    const un = melange(paires.map(q => q[0])); let deux; do deux = melange(paires.map(q => q[1])); while (deux[0].k === un[4].k);
    this.yeux = [...un, ...deux].map(q => ({ ...q, vrai: YEUX_E[q.k][q.n], mis: null })); this.i = 0; this.temps = "question"; this.avant = N.bon; this.ecrire({ ...N, file, vus });
  }
  // une série commencée reprend où elle en était ; un bilan déjà lu laisse la place à une nouvelle série quand on revient par la carte
  neuve() { if (this.temps === "bilan") this.yeux = null; }
  ouvrir() { if (!this.yeux) this.tirer(); this[this.temps](); }
  image(q) { return `img/lampe/e-${q.k}-o${q.n + 1}.webp`; }
  // les deux grades qui encadrent l'oeil ; s'il tombe juste sur un grade, celui-là et son voisin du côté de la réponse
  voisins(q) { const b = Math.min(3, Math.floor(q.vrai)); return q.vrai === Math.floor(q.vrai) && q.vrai > 0 && q.vrai < 4 && q.mis < q.vrai ? [b - 1, b] : [b, b + 1]; }
  ecrireEcran(temps, compte, dedans) {
    this.temps = temps; this.arrive = performance.now(); this.el.innerHTML = `<header class="barre"><button class="retour" data-fin>${FLECHE}Retour</button><h1>À toi de noter</h1><p class="compte">${compte}</p></header>${dedans}`; scrollTo(0, 0); this.el.querySelector("[tabindex='-1']").focus({ preventScroll: true });
  }
  table(q, cote, nom) { return `<div class="table" data-temps="${this.temps}"><div class="vu-oeil"><div><img src="${this.image(q)}" width="800" height="800" alt="${nom}" draggable="false">${cote.etiquette || ""}</div></div><div class="cote">${cote.html}</div></div>`; }
  question() {
    const q = this.yeux[this.i], s = signe(q.k), suivant = this.yeux[this.i + 1]; this.note = null; this.temps = "question";
    this.ecrireEcran("question", `${this.i + 1} sur 10`, this.table(q, { html: `<h2 tabindex="-1">${s.t}<span class="combien">Tu mets combien ?</span></h2><div class="mesure"><ol class="petits" aria-hidden="true">${s.d.map((_, g) => `<li data-g="${g}"><img src="img/lampe/e-${q.k}.webp" style="object-position:${g * 25}% 0" width="320" height="320" alt="" draggable="false"></li>`).join("")}</ol><div class="piste"><input type="range" min="0" max="4" step="0.1" value="2" aria-label="Ta note" aria-valuetext="pas encore de note">${REGLE}<i hidden></i><ol aria-hidden="true">${s.d.map((_, g) => `<li style="left:${g * 25}%">${g}</li>`).join("")}</ol></div></div><button class="gros" data-valider disabled>Touche la règle</button>` }, `Un œil à noter. ${s.t}`));
    // ce qui vient ensuite est déjà là quand on valide
    this.avance = [...new Set([Math.floor(q.vrai) - 1, Math.floor(q.vrai), Math.floor(q.vrai) + 1].filter(g => g >= 0 && g < 5))].map(g => `img/lampe/e-${q.k}-${g}.webp`).concat(suivant ? [this.image(suivant), `img/lampe/e-${suivant.k}.webp`] : []).map(u => { const i = new Image(); i.src = u; return i; });
  }
  poser(v) {
    if (this.temps !== "question") return; const c = this.el.querySelector(".piste i"), b = this.el.querySelector("[data-valider]"), g = this.el.querySelector("input"), dit = this.el.querySelector(".combien"); this.note = v === null ? null : Math.min(4, Math.max(0, dixieme(v))); const n = this.note === null; c.hidden = n; b.disabled = n;
    b.textContent = n ? "Touche la règle" : "Valider"; dit.textContent = n ? "Tu mets combien ?" : `Tu mets ${fr(this.note)}`; if (n) return; c.style.left = this.note * 25 + "%"; g.value = this.note; g.setAttribute("aria-valuetext", fr(this.note));
  }
  valider() { if (this.note === null) return; this.yeux[this.i].mis = this.note; this.reponse(); }
  reponse() {
    const q = this.yeux[this.i], s = signe(q.k), d = dixieme(q.mis - q.vrai), a = Math.abs(d), sens = d > 0 ? "haut" : "bas"; this.temps = "reponse";
    const juge = !a ? "" : a <= PRES ? `C'est juste, à ${fr(a)} près.` : `${a <= 1 ? "Un peu trop" : "Trop"} ${sens}.`, un = g => `<figure><div><img src="img/lampe/e-${q.k}-${g}.webp" width="800" height="800" alt="Grade ${g}" draggable="false"><b class="etiquette" aria-hidden="true">${g}</b></div><figcaption>${insec(s.d[g].replace(/^0,\d+\. /, ""))}</figcaption></figure>`;
    this.ecrireEcran("reponse", `${this.i + 1} sur 10`, this.table(q, { etiquette: `<b class="etiquette">Ton patient</b>`, html: `<div class="voisins">${this.voisins(q).map(un).join("")}</div><p class="resultat" tabindex="-1"><b>${a ? `Il est à ${fr(q.vrai)}. Tu as mis ${fr(q.mis)}.` : `Il est à ${fr(q.vrai)}, comme tu l'as dit.`}</b>${juge ? ` <span>${insec(juge)}</span>` : ""}</p><button class="gros" data-suite>${this.i < 9 ? "Œil suivant" : "Voir le bilan"}</button>` }, `${s.t}, ton patient`));
  }
  suivant() { if (this.i < 9) { this.i++; this.question(); } else { this.ecrire({ ...this.lire(), bon: this.yeux.filter(q => Math.abs(dixieme(q.mis - q.vrai)) <= PRES).length }); this.bilan(); } }
  bilan() {
    const E = this.yeux.map(q => dixieme(q.mis - q.vrai)), moy = l => l.reduce((s, v) => s + v, 0) / l.length, m = moy(E), a = moy(E.map(Math.abs)), bon = E.filter(d => Math.abs(d) <= PRES).length, penche = Math.abs(m) >= .25 && Math.abs(m) >= .4 * a;      // sur dix yeux, un penchant plus petit peut n'être que du hasard
    const L = [...new Set(this.yeux.map(q => q.k))].map(k => { const l = E.filter((_, i) => this.yeux[i].k === k); return { k, l, ecart: moy(l.map(Math.abs)) }; }), pire = L.slice().sort((x, y) => y.ecart - x.ecart)[0], loin = pire.ecart >= PRES;
    const titre = !a ? "Dix notes exactes" : penche ? `Tu notes ${Math.abs(m) < .5 ? "un peu " : ""}trop ${m > 0 ? "haut" : "bas"}` : a <= PRES ? "Tu notes juste" : "Tantôt trop haut, tantôt trop bas";
    const dit = !a ? "" : penche ? `En moyenne ${fr(dixieme(Math.abs(m)))} ${m > 0 ? "de trop" : "de moins"} sur dix yeux.` : a < .1 ? "En moyenne, tu es à moins de 0,1 de la bonne note." : `En moyenne, tu es à ${fr(dixieme(a))} de la bonne note.`;
    // la barre va du zéro à l'écart moyen des deux yeux ; s'ils se contredisent, elle va de l'un à l'autre
    const ligne = ({ k, l }) => { const contre = l[0] * l[1] < 0, seul = dixieme(moy(l)), v = contre ? [Math.min(...l), Math.max(...l)] : [Math.min(0, seul), Math.max(0, seul)], x = v.map(q => 50 + 50 * Math.max(-1, Math.min(1, q))); return `<li><b>${signe(k).t}</b><span class="val">${contre ? v.map(q => dioptrie(dixieme(q))).join(" et ") : dioptrie(seul)}</span><span class="axe" aria-hidden="true"><i style="left:${x[0]}%;right:${100 - x[1]}%"></i></span></li>`; };
    this.ecrireEcran("bilan", "10 sur 10", `<div class="tendance"><h2 tabindex="-1">${titre}</h2><p>${insec([dit, loin ? `C'est sur ${SUR_E[pire.k]} que tu t'écartes le plus.` : ""].filter(Boolean).join(" "))}</p><p class="sens" aria-hidden="true"><span>pas assez</span><span>juste</span><span>trop</span></p><ul>${L.map(ligne).join("")}</ul><p class="justes">${bon === 10 ? "Les dix yeux sont" : bon > 1 ? `${bon} yeux sur 10 sont` : bon ? "Un œil sur 10 est" : "Aucun œil n'est"} à un demi-grade près.${this.avant === undefined ? "" : ` La fois d'avant, ${this.avant || "aucun"}.`}</p><button class="gros" data-neuf>Dix autres yeux</button>${loin ? `<button class="gros nocturne" data-revoir="${pire.k}">Revoir ce signe dans l'échelle</button>` : ""}</div>`);
  }
}

// La page : l'accueil, l'ouverture d'un exercice, le retour, le fond clair ou sombre.
const etat = (() => { try { return JSON.parse(localStorage.getItem("lampe")) || {}; } catch { return {}; } })(); etat.faits = etat.faits || {}; etat.cas = etat.cas || {};
// deux onglets ouverts : on relit d'abord ce que l'autre a écrit, puis on change une seule chose
let muette = false;      // écriture refusée (navigation privée, mémoire pleine) : on ne relit plus, sinon l'exercice qu'on vient de finir disparaîtrait
const relire = () => { if (!muette) try { const a = JSON.parse(localStorage.getItem("lampe")) || {}; Object.assign(etat.faits, a.faits); Object.assign(etat.cas, a.cas); } catch { } };
const garder = change => { relire(); change(); try { localStorage.setItem("lampe", JSON.stringify(etat)); muette = false; } catch { muette = true; } }, corps = document.body, accueil = document.getElementById("accueil");

const EXOS = CAS.map(c => enExercice(c)), DES_TESTS = TESTS.filter(t => !LENTILLES.includes(t)), TOUT = [...LICENCE, EPREUVE, ...LENTILLES, ...DES_TESTS, ...EXOS, LIBRE], fait = l => l.cas_ ? etat.cas[l.id] !== undefined : !!etat.faits[l.id], ONGLETS = { licence: "Licence", tests: "Tests", patients: "Patients" };
const noteDe = l => parseFloat(String(etat.faits[l.id] || "").replace(",", ".")), commencee = l => { const e = l.examen && lireEp(); return !!e && !e.fini && e.phase > 0; };
const badge = l => { if (commencee(l)) return `<span class="fait moyen">En cours</span>`; if (!fait(l)) return ""; if (l.examen) return `<span class="fait${noteDe(l) < 10 ? " moyen" : ""}">${etat.faits[l.id]} sur 20</span>`; const n = l.cas_ ? etat.cas[l.id] : 3; return `<span class="fait${n < 3 ? " moyen" : ""}">${l.cas_ ? `${fr(n)} sur 3` : "Fait"}</span>`; };
const carte = l => `<li><button class="carte" data-lecon="${l.id}"><span class="vue"><img${l.cas_ && l.cas_.oeil === "G" ? ' style="transform:scaleX(-1)"' : ""} src="img/lampe/${l.cas_ ? "p-" : ""}${l.id}.webp" width="126" height="126" alt="" loading="lazy" decoding="async"></span><span class="mots"><b>${insec(l.titre)}</b><span>${insec(l.court)}</span></span>${badge(l)}</button></li>`, grille = (l, k = "") => `<ul${k}>${l.map(carte).join("")}</ul>`, avance = (l, un, des) => { const n = l.filter(fait).length; return n ? ` ${n} ${n > 1 ? des : un} sur ${l.length}.` : ""; };
// La licence est rangée en trois parties. On en ouvre une, le bouton « retour » ramène aux trois. etat.partie : la dernière ouverte, pour savoir quoi proposer ensuite.
const PARTIES = {
  bio: { t: "Biomicroscopie", l: [...LICENCE, EPREUVE], n: LICENCE.length, court: "L'examen de l'œil, l'épreuve et l'échelle Efron", dit: "L'examen complet, dans l'ordre. Chaque leçon finit par la phrase à dire au jury." },
  souple: { t: "Lentille souple", l: SOUPLES_V, n: SOUPLES_V.length, court: "Surface, centrage, mouvement, axe d'une torique", dit: "Vérifier une souple sur l'œil, dans l'ordre, jusqu'à la fiche complète." },
  rigide: { t: "Lentille rigide", l: RIGIDES_V, n: RIGIDES_V.length, court: "Pose, mouvement, image à la fluorescéine", dit: "Vérifier une rigide sur l'œil, dans l'ordre, jusqu'à la fiche complète." },
};
let partie = null;
const combienFait = P => { const n = P.l.slice(0, P.n).filter(fait).length, x = P.l[P.n]; return (n ? `${n} leçon${n > 1 ? "s" : ""} sur ${P.n}` : `${P.n} leçons`) + (!x ? "" : commencee(x) ? ", épreuve en cours" : fait(x) ? `, épreuve ${etat.faits[x.id]} sur 20` : n ? "" : " et une épreuve"); };
const cases = () => `<ul class="parties">${Object.entries(PARTIES).map(([k, P]) => `<li><button class="carte" data-partie="${k}"><span class="vue"><img src="img/lampe/partie-${k}.webp" width="760" height="500" alt="" decoding="async"></span><span class="mots"><b>${P.t}</b><span>${insec(P.court)}</span><i>${insec(combienFait(P))}</i></span></button></li>`).join("")}</ul>`;
const dansPartie = k => { const P = PARTIES[k], n = P.l.slice(0, P.n).filter(fait).length, dit = `<p>${P.dit}${n ? ` <span class="uni">${n} leçon${n > 1 ? "s faites" : " faite"} sur ${P.n}.</span>` : ""}</p>`; return `<button class="revenir" data-partie=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>Les trois parties</button><h2 tabindex="-1">${P.t}</h2>${k === "bio" ? `${carteEfron()}${carteNoter((etat.noter || {}).bon)}${dit}${grille(LICENCE)}<h3>Pour finir</h3>${grille([EPREUVE], ' class="large"')}` : dit + grille(P.l)}`; };
const PANNEAUX = {
  licence: () => partie ? dansPartie(partie) : cases(),
  tests: () => `<p>Avec l'aide sur le premier patient, puis seul sur les suivants.${avance(DES_TESTS, "test fait", "tests faits")}</p>${grille(DES_TESTS)}`,
  patients: () => `<p>Ils arrivent avec une plainte. Examine les deux yeux, puis dis ce que tu fais.${avance(EXOS, "patient vu", "patients vus")}</p><button class="gros clair seul" data-hasard>Un patient au hasard</button>${[1, 2, 3].map(n => `<h3>${NIVEAUX[n]}</h3>${grille(EXOS.filter(x => x.cas_.niveau === n))}`).join("")}`,
};
// celui qui travaille une partie continue cette partie
const prochain = () => [...(etat.onglet === "tests" ? DES_TESTS : (PARTIES[partie || etat.partie] || { l: [] }).l), ...LICENCE, EPREUVE, ...SOUPLES_V, ...RIGIDES_V, ...DES_TESTS, ...EXOS.slice().sort((a, b) => a.cas_.niveau - b.cas_.niveau)].find(l => !fait(l));
// la phrase et le bouton d'or de l'accueil : ce qui vient ensuite
const heros = () => { const e = lireEp(); if (e && !e.fini && e.phase > 0) return { dit: e.phase > EXAMEN ? insec(`Ton épreuve n'est pas finie. ${suiteEp(e)}`) : `Ton épreuve est en cours. Il te reste ${insec(resteDit(e))}.`, bouton: `<button class="gros" data-lecon="epreuve">Reprendre</button>` }; const neuf = !Object.keys(etat.faits).length && !Object.keys(etat.cas).length, s = prochain(); return { dit: neuf ? "Tout l'examen, dans l'ordre. C'est toi qui règles la lampe." : s ? `À faire maintenant : ${insec(s.titre)}.` : "Tu as tout fait. Reprends un patient au hasard.", bouton: `<button class="gros" ${s ? `data-lecon="${s.id}"` : "data-hasard"}>${neuf ? "Commencer" : s ? "Continuer" : "Au hasard"}</button>` }; };
// La licence est en bleu, le BTS en or. « Œil libre » garde la couleur de l'onglet d'où l'on vient.
const ONGLETS_BLEUS = ["licence"], ongletIci = () => ONGLETS[etat.onglet] ? etat.onglet : Object.keys(ONGLETS)[0], teinterNiveau = oui => { const r = document.documentElement; if (oui) r.dataset.niveau = "licence"; else delete r.dataset.niveau; document.dispatchEvent(new Event("niveau")); };
function dessinerAccueil() {
  relire();
  const h = heros(), o = ongletIci(); teinterNiveau(ONGLETS_BLEUS.includes(o));
  document.getElementById("interieur").innerHTML = `<section class="heros"><div><div class="vitrine"><img src="img/lampe/heros.webp" width="1200" height="858" alt="" fetchpriority="high"></div><div class="passer"><h1>Lampe à fente</h1><p>${h.dit}</p><div class="agir">${h.bouton}<button class="gros nocturne" data-lecon="libre">Œil libre</button></div></div></div></section>
  <section class="liste"><div class="onglets" role="group" aria-label="Quoi travailler">${Object.entries(ONGLETS).map(([k, t]) => `<button data-onglet="${k}" aria-pressed="${k === o}">${t}</button>`).join("")}</div><div id="panneau">${PANNEAUX[o]()}</div></section>`;
}
// redessine la liste, la phrase et le bouton, sans toucher au reste
function rafraichir() { const h = heros(); teinterNiveau(ONGLETS_BLEUS.includes(ongletIci())); for (const x of accueil.querySelectorAll("[data-onglet]")) x.setAttribute("aria-pressed", x.dataset.onglet === ongletIci()); document.getElementById("panneau").innerHTML = PANNEAUX[ongletIci()](); accueil.querySelector(".passer p").innerHTML = h.dit; accueil.querySelector(".passer .gros").outerHTML = h.bouton; }
// entre dans une partie de la licence, ou revient aux trois : le haut de la liste vient en haut de l'écran s'il n'est pas déjà bien visible
function voirPartie(k) {
  const de = partie; partie = k; garder(() => { if (k) { etat.partie = k; etat.onglet = "licence"; } }); rafraichir(); arrive = performance.now();
  const y = accueil.querySelector(".liste").getBoundingClientRect().top; if (y < 0 || y > innerHeight * .4) scrollTo(0, scrollY + y); const b = accueil.querySelector(k ? "#panneau h2" : `[data-partie="${de}"]`); if (b) b.focus({ preventScroll: true });
}
// « Retour » : on suit l'historique du navigateur. Dans l'échelle, une grande image déjà fermée peut y avoir laissé un pas de trop.
function quitter() { if (retour) return; if (!(history.state && history.state.lecon)) return montrer(null); retour = setTimeout(() => { retour = 0; history.replaceState(null, ""); montrer(null); }, 600); history.go(history.state.voir ? -2 : -1); }
const poste = new Poste(document.getElementById("poste"), { calme: matchMedia("(prefers-reduced-motion: reduce)").matches, quitter }); let hauteur = 0, retour = 0, arrive = -1e4;   // si la page est dans un cadre qui bloque le retour, on revient quand même
const ouvrir = (id, remplace) => { history[remplace ? "replaceState" : "pushState"]({ lecon: id }, ""); montrer(id); };
// ce qui vient après : la leçon suivante, un autre patient du même niveau, ou le même s'il fallait l'envoyer aujourd'hui
function apres(l, p) {
  window.compter?.(l.cas_ ? "lampe-patient-fini" : l.verif || LICENCE.some(x => x.id === l.id) ? "lampe-lecon-finie" : "lampe-test-fini", l.cas_ ? "Lampe à fente : un patient examiné" : l.verif || LICENCE.some(x => x.id === l.id) ? "Lampe à fente : une leçon finie" : "Lampe à fente : un test fini");
  if (l.cas_) { garder(() => { if (!l.hasard || !(etat.cas[l.id] > p.points)) etat.cas[l.id] = Math.max(p.mes.rate ? 0 : etat.cas[l.id] || 0, p.points); }); if (p.mes.rate) return { t: "Refaire ce patient", va: () => l.hasard ? jouer(l) : ouvrir(l.id, true) }; if (l.hasard) return { t: "Un autre patient", va: () => ouvrir("hasard", true) }; const x = EXOS.filter(e => !fait(e)), s = x.find(e => e.cas_.niveau === l.cas_.niveau) || x[0]; return s && { t: "Patient suivant", va: () => ouvrir(s.id, true) }; }
  if (l.examen) { const B = p.bilan, r = LICENCE.find(x => x.id === B.aRefaire); garder(() => { if (!(noteDe(l) >= B.note)) etat.faits[l.id] = fr(B.note); }); return r && { t: `Refaire : ${r.titre.toLowerCase()}`, va: () => ouvrir(r.id, true) }; }
  garder(() => { etat.faits[l.id] = 1; }); const suite_ = [[...LICENCE, EPREUVE], RIGIDES_V, SOUPLES_V].find(q => q.some(x => x.id === l.id)), s = suite_ && suite_[suite_.findIndex(x => x.id === l.id) + 1]; return s && { t: s.examen ? "Passer l'épreuve" : "Leçon suivante", va: () => ouvrir(s.id, true) };
}
const aNoter = () => { noter.neuve(); ouvrir("noter"); }; let vers = null;      // le signe où l'échelle doit s'ouvrir
const echelle = new Echelle(document.getElementById("efron"), document.getElementById("grand"), { calme: matchMedia("(prefers-reduced-motion: reduce)").matches, quitter, noter: aNoter, bon: () => (etat.noter || {}).bon });
const noter = new Noter(document.getElementById("noter"), { quitter, lire: () => etat.noter || {}, ecrire: v => garder(() => { etat.noter = v; }), voir: k => { vers = k; ouvrir("efron"); } });
let dernier = null; const jouer = l => { teinterNiveau(!!(l.licence || l.examen || l.verif) || l.id === "libre" && ONGLETS_BLEUS.includes(ongletIci())); scrollTo(0, 0); poste.ouvrir({ ...l, vers: id => ouvrir(id, true), apres: p => apres(l, p) }); document.getElementById("titre").focus({ preventScroll: true }); };
function montrer(id) {
  const de = corps.dataset.ecran, E = de === "echelle"; if (E) echelle.reduire(true); if (de === "accueil") hauteur = scrollY;
  if (id === "efron" || id === "noter") { if (E && id === "efron") return; if (de === "poste") poste.fermer(); corps.dataset.ecran = id === "efron" ? "echelle" : "noter"; teinterNiveau(true); if (id === "noter") return noter.ouvrir(); const k = vers; vers = null; return echelle.ouvrir(k); }
  let l = TOUT.find(l => l.id === id); if (id === "hasard") { const c = pioche(CAS.filter(c => c.id !== dernier)); dernier = c.id; l = { ...enExercice(varier(c)), titre: "Patient au hasard", hasard: true }; }
  if (!l) { const d = E ? "[data-efron]" : de === "noter" ? "[data-noter]" : poste.x && (poste.x.hasard ? "[data-hasard]" : `.carte[data-lecon="${poste.x.id}"], [data-lecon="${poste.x.id}"]`); if (de === "poste" || de === "accueil") poste.fermer(); dessinerAccueil(); corps.dataset.ecran = "accueil"; arrive = performance.now(); apresDessin(() => { arrive = performance.now(); }); scrollTo(0, hauteur); const b = d && (accueil.querySelector("#panneau " + d.split(", ")[0]) || accueil.querySelector(d) || accueil.querySelector(".onglets [aria-pressed=true]")); if (b) b.focus({ preventScroll: true }); return; } corps.dataset.ecran = "poste"; jouer(l);
}
// taper deux fois sur « Retour » ne doit pas ouvrir ce qui arrive sous le doigt
document.addEventListener("click", e => { if (e.detail && e.timeStamp - arrive < 450) { e.preventDefault(); e.stopPropagation(); } }, true);
accueil.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.lecon) ouvrir(b.dataset.lecon); else if (b.dataset.efron !== undefined) ouvrir("efron"); else if (b.dataset.noter !== undefined) aNoter(); else if (b.dataset.hasard !== undefined) ouvrir("hasard"); else if (b.dataset.partie) { history.pushState({ partie: b.dataset.partie }, ""); voirPartie(b.dataset.partie); } else if (b.dataset.partie === "") { if (history.state && history.state.partie) history.back(); else voirPartie(null); } else if (b.dataset.onglet) { partie = null; if (history.state && history.state.partie) history.replaceState(null, ""); garder(() => { etat.onglet = b.dataset.onglet; }); rafraichir(); } });
// l'anneau autour de ce qui a le focus ne se montre qu'à ceux qui se servent du clavier
addEventListener("keydown", () => corps.dataset.clavier = "", true); addEventListener("pointerdown", () => delete corps.dataset.clavier, true);
addEventListener("popstate", e => { clearTimeout(retour); retour = 0; const s = e.state || {}, k = PARTIES[s.partie] ? s.partie : null; if (s.lecon) return montrer(s.lecon); if (corps.dataset.ecran === "accueil") { if (k !== partie) voirPartie(k); return; } if (e.isTrusted) partie = k; montrer(null); }); history.replaceState(null, ""); dessinerAccueil();
{ const l = prochain() || LIBRE, lui = () => l.yeux ? (typeof l.yeux === "function" ? l.yeux(poste) : l.yeux).D : l.patient, va = () => setTimeout(() => poste.chauffer(lui, !!(l.licence || l.visage)).catch(() => { }), 250); if (document.readyState === "complete") va(); else addEventListener("load", va, { once: true }); }

// un bouton touché avant que ce fichier soit là (voir l'en-tête de la page)
if (window.lampeTouche) { const t = window.lampeTouche, b = accueil.querySelector(t.hasard !== undefined ? "[data-hasard]" : t.partie !== undefined ? `[data-partie="${t.partie}"]` : t.onglet ? `[data-onglet="${t.onglet}"]` : `[data-lecon="${t.lecon}"]`); arrive = -1e4; if (b) b.click(); }
window.lampeTouche = null; document.documentElement.dataset.pret = "";
// pour les essais, sur l'ordinateur seulement
if (location.hostname === "localhost") { window.lampePoste = poste; window.NOTER_ = noter; window.DESSIN_ = { YEUX_E }; window.bienVoir_ = bienVoir; window.REG_ = REG; window.DEPART_ = DEPART; window.CAS_ = CAS; window.EXAMEN_ = { etat: () => EP, GESTES, LIGNES, lignesDe, demande, COTES, BORD_X, PAROLES, RENDRE, TROUVAILLES, MONTRE, Carte, refletDe, bordBas, bordHaut, bilanEp, tirerPatient, nouvelleEp }; }
})();
