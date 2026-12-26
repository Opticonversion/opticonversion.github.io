// =====================================================================
// SKIASCOPIE : l'affichage et les gestes (skiascopie.html). Les calculs sont dans skiascopie-calculs.js, chargé avant.
// 1. Lumiere     : la carte graphique mélange les couches de l'œil et y fait passer la lumière
// 2. Secours     : la même image, sans carte graphique
// 3. L'œil       : ses images, la monture et ses verres, la lueur dans la pupille, les petits mouvements
// 4. Le skiascope : la réglette, le point neutre, les gestes, le cas guidé
// 5. Les cas     : ce qui reste sur l'appareil, régler, essayer, corriger, envoyer un lien, lire une réponse
// 6. Les adresses : un écran, une adresse
// Tout est dans une seule fonction : aucun nom d'ici ne gêne les autres scripts du site.
// Réglages essayés et validés en maquette (25 et 26 déc. 2026) ; histoire et réglages : notes/coordination/etat-skiascopie.md
// =====================================================================
(() => {
  "use strict";

  // ---------------- 1. La carte graphique ----------------
  // Le moteur d'image : la carte graphique mélange les couches de l'œil (peau, blanc, iris, pupille, monture) et y fait passer la lumière du skiascope.
  // Tout se calcule en vraie lumière, puis se ramène à l'écran comme dans un appareil photo (1 − e^−x). Sans carte graphique : secours.js.
  const Lumiere = (() => {
    const TETE = "#version 300 es\nprecision highp float;precision highp sampler2D;out vec4 S;\n";
    const SOMMET = "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";
    const FLOU = TETE +
      "uniform sampler2D t;uniform vec2 pas;void main(){vec2 u=gl_FragCoord.xy/vec2(textureSize(t,0));vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/13.);vec3 v=texture(t,u+pas*float(i)).rgb;s+=v*v*g;w+=g;}S=vec4(sqrt(s/w),1.);}";
    const SCENE = TETE + `
uniform vec2 T,P,N,G;                                    // taille de l'image, lumière, sens du balayage, petits mouvements de l'œil
uniform float k,cote,pn,tache,A,clin,passe,seul,verre,loupe,hasard,jour,pose;
uniform mat2 V;uniform vec3 C[4];
uniform sampler2D tPeau,tFerme,tOmbre,tBlanc,tIris,tPup,tMont,tL1,tL2,tChif;
const float PI=3.14159265,DEMI=2.7,ROND=4.1;
const vec3 LAMPE=vec3(1.,.82,.57)*1.32,NUIT=vec3(.060,.070,.090);
// les bords des paupières, comme dans oeil/rendu.cpp
float u01(float x){return clamp((x+14.4)/28.3,0.,1.);}
float base(float x){return .5-1.9*(x+14.4)/28.3;}
float coin(float u){return 1.-exp(-min(u,1.-u)/.034);}
float haut(float x){float u=u01(x);return base(x)+coin(u)*(5.75*pow(max(0.,sin(PI*pow(u,.94))),.7)*(1.-.55*smoothstep(.86,.99,u))+.034*sin(1.9*x+.6)+.020*sin(4.3*x+2.));}
float bas(float x){float u=u01(x);return base(x)-coin(u)*(5.15*pow(max(0.,sin(PI*pow(u,1.06))),.78)*(1.-.5*smoothstep(.86,.99,u))+.030*sin(2.3*x+1.1)+.020*sin(5.1*x+.4));}
vec3 th(vec3 x){return tanh(clamp(x,-9.,9.));}                  // au-delà, certaines cartes graphiques rendent « pas un nombre », donc du noir
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// La bande (ou la tache) de lumière au point p. e : flou de ses bords pour le rouge, le vert et le bleu ; r : ce que la matière diffuse à côté.
vec3 lampe(vec2 p,vec3 e,vec3 r){
  float d;vec3 v;
  if(tache>.5){float u=length(p-P);v=(.5-.5*th((u-ROND)/e*1.2))*(1.-.16*u*u/(ROND*ROND));d=u-ROND;}
  else{float u=dot(p,N)-pn,w=abs(dot(p,vec2(-N.y,N.x)));v=.5*(th((u+DEMI)/e*1.2)-th((u-DEMI)/e*1.2))*(1.+.10*exp(-u*u/1.5))*mix(1.,.74,smoothstep(6.,16.,w));d=abs(u)-DEMI;}
  d=max(0.,d);return v+r*exp(-d/1.5)+.022*exp(-d/3.6);
}
float trait(vec2 o,float l,float w){float a=dot(o,N),b=dot(o,vec2(-N.y,N.x));return tache>.5?exp(-dot(o,o)/(l*l*.12)):exp(-a*a/(w*w))*smoothstep(l,l*.55,abs(b));}
float voilage(vec2 o,float l,float w){float a=dot(o,N),b=dot(o,vec2(-N.y,N.x));if(tache>.5){a*=.8;b*=1.6;}return exp(-a*a/(w*w)-b*b/(l*l));}
vec2 uv(vec2 m){return vec2(.5+m.x/33.6,.5-m.y/25.8);}
void main(){
  vec2 p=(gl_FragCoord.xy-T*.5)/k,q=p;float rr=length(p);
  if(verre>.5&&rr<loupe)q=V*p;                            // vu à travers le verre d'essai : plus grand ou plus petit
  vec2 m=vec2(q.x*cote,q.y),gv=q-G,g=vec2(gv.x*cote,gv.y),u=uv(m);
  float r=length(g),un=max(1.1/k,.042),an=atan(g.y,g.x)/(2.*PI);
  // ---- le blanc de l'œil et l'iris
  vec3 blanc=texture(tBlanc,vec2(.5+g.x/30.,.5-g.y/15.)).rgb*(.20+.80*sqrt(max(0.,1.-r*r/225.)))*mix(vec3(.70,.74,.80),vec3(1.),smoothstep(5.8,7.4,r));
  float r1=r<4.9?4.9-(4.9-r)*1.5/(4.9-A):r,t=(r1-3.4)/2.55;vec2 ui=vec2(an,clamp(t,0.,1.)*.985+.0075),dx=dFdx(ui),dy=dFdy(ui);dx.x-=round(dx.x);dy.x-=round(dy.x);
  vec3 h=textureGrad(tIris,ui,dx,dy).rgb;
  vec3 iris=mix(mix(C[0],C[1],smoothstep(.02,.40,h.r)),C[2],.92*smoothstep(.40,.98,h.r));
  iris=mix(iris,C[3]*(.45+1.1*h.r),.80*smoothstep(.12,.98,h.g));
  iris*=(1.-.60*h.b)*(1.-.62*smoothstep(.70,1.02,t+.06*(h.r-.4)))*(.80+.20*smoothstep(-.02,.16,t));
  float sa=g.y/max(r,.01),lg=.5*sa*sa,lim=smoothstep(5.62-.42*lg,6.14+.10*lg,r+.07*(h.r-.35)),oc=seul>.5?1.:texture(tOmbre,u).g;
  vec3 fl=mix(vec3(.30,.27,.255),vec3(.56,.42,.35),lim),L=lampe(p,fl,mix(vec3(.016,.006,.003),vec3(.05,.018,.010),lim));if(seul>.5)L=vec3(.62)+.4*L;
  vec3 col=mix(iris*1.12,blanc,lim)*(L*LAMPE*mix(1.,oc,.58)+NUIT*oc*mix(1.25,.86,lim));
  // ---- la pupille
  float aa=an*2.*PI,bp=A*(1.+.007*sin(aa*2.+.7)+.0025*sin(aa*3.+2.1)+.0012*sin(aa*17.)+.0016*sin(aa*41.+1.)*sin(aa*7.)),ip=smoothstep(bp+un,bp-un,r);
  col=mix(col,texture(tPup,gv/(2.*A)+.5).rgb+L*LAMPE*.0035+NUIT*.024,ip);
  // ---- l'éclat de la cornée : l'image de la lampe dans un miroir bombé, un peu du côté du nez
  vec2 c=tache>.5?P:N*pn,pc=G+vec2(.36*cote,.14)+c*.07;float v0=lampe(pc,vec3(.35),vec3(0.)).g;
  if(clin<.5){vec2 o=q-pc;col+=vec3(1.,.93,.80)*v0*(trait(o,.27,.050)*17.+.55*exp(-length(o)/.10)+.045*exp(-length(o)/.42));}
  // ---- la peau, les cils
  if(seul<.5){
    vec4 e=texture(tPeau,u);vec3 F=lampe(p,vec3(.70,.44,.34),vec3(.034,.007,.003));float am=texture(tOmbre,u).r;
    col=mix(col,e.rgb*(F*LAMPE+NUIT*am*1.75*jour),e.a);
    if(clin>.001){float a=haut(m.x),f=bas(m.x)+.42,b=mix(a,f-.62,pow(clin,1.+.95*max(0.,1.-m.x*m.x/190.)));col*=1.-.50*smoothstep(0.,.3,clin)*exp(-max(0.,b-m.y)/.55);float w=1.-smoothstep(0.,1.,(m.y-b)/max(1.,12.-b));vec4 z=texture(tFerme,uv(vec2(m.x,m.y-(b-f)*w)));z.a*=smoothstep(0.,.12,clin);col=mix(col,z.rgb*(F*LAMPE+NUIT*jour*(.75+.05*m.y)),z.a);}
    // ---- les reflets du verre, puis la monture
    if(verre>.5&&rr<loupe){float dv=1.-.5*(V[0][0]+V[1][1]),q1=cos(pose),q2=sin(pose);mat2 R=mat2(q1,q2,-q2,q1);   // les deux reflets du verre : leur place dépend de sa puissance et de la façon dont la monture est posée
      col+=vec3(.84,.90,1.)*v0*(voilage(p-R*vec2(-4.3,3.5)*(1.+1.3*dv)-c*.35,.56,.17)*.30+voilage(p-R*vec2(3.7,-3.8)*(1.+.9*abs(dv))+c*.22,.34,.13)*.17);col+=lampe(p,vec3(.4),vec3(0.)).g*vec3(.010,.0095,.012);}
    vec2 w2=vec2(gl_FragCoord.x,T.y-gl_FragCoord.y)/T;vec4 o=texture(tMont,w2);float ch=texture(tChif,w2).a;vec3 Lm=lampe(p,vec3(.30,.27,.255),vec3(0.))*LAMPE;
    // le métal ne brille que là où la lumière passe ; dans le noir, un reste de reflet en haut des cercles
    if(o.a>.002){vec3 z=pow(o.rgb/o.a,vec3(2.2));float sp=smoothstep(.22,.75,min(z.g,z.b)),ha=max(0.,p.y/max(rr,.01));col=col*(1.-o.a)+z*o.a*(Lm*(.72+2.85*sp)+NUIT*2.*mix(1.,.10+.75*ha*ha,sp));}
    col=mix(col,vec3(1.,.97,.90)*(Lm+.40),ch);
    col*=1.-.50*smoothstep(10.5,18.5,length(p*vec2(1.,1.12)));
  }
  if(passe>.5){S=vec4(sqrt(clamp(max(col-.55,0.)/14.,0.,1.)),1.);return;}
  if(seul<.5){vec2 l=gl_FragCoord.xy/T;vec3 a=texture(tL1,l).rgb,b=texture(tL2,l).rgb;col+=a*a*14.*.032+b*b*14.*.034;}   // l'éblouissement, autour de ce qui est très clair
  col=1.-exp(-col);col=mix(12.92*col,1.055*pow(max(col,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),col));
  col+=(hs(gl_FragCoord.xy+hasard)+hs(gl_FragCoord.yx+hasard+71.)-1.)*.020*(1.-.6*col.g);
  float al=seul>.5?smoothstep(6.15,6.0,r):1.;S=vec4(clamp(col,0.,1.)*al,al);
}`;
    function creer(vite = true) {
      const toile = document.createElement("canvas"),
        gl = toile.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: vite });
      if (!gl) return null;
      const programme = (f) => {
        const p = gl.createProgram();
        for (const [t, s] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, f]]) {
          const n = gl.createShader(t);
          gl.shaderSource(n, s);
          gl.compileShader(n);
          gl.attachShader(p, n);
          if (!gl.getShaderParameter(n, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(n));
        }
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
        const l = {};
        return { p, u: (n) => n in l ? l[n] : l[n] = gl.getUniformLocation(p, n) };
      };
      const scene = programme(SCENE), flou = programme(FLOU);
      if (!scene || !flou) return null;
      gl.bindVertexArray(gl.createVertexArray());
      const X = gl.TEXTURE_2D, finesse = gl.getExtension("EXT_texture_filter_anisotropic");
      const texture = (rep = gl.CLAMP_TO_EDGE, mip = false) => {
        const t = gl.createTexture();
        gl.bindTexture(X, t);
        gl.texParameteri(X, gl.TEXTURE_WRAP_S, rep);
        gl.texParameteri(X, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(X, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(X, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        return t;
      };
      const noir = texture();
      gl.texImage2D(X, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      const pup = texture(), mont = texture(), chif = texture(), couches = {}, petites = [0, 1, 2].map(() => ({ t: texture(), f: gl.createFramebuffer() }));
      let pl = 0, ph = 0, np = 0;
      const m = {
        toile,
        perdu: false,
        a: (n) => !!couches[n],
        // nom de la couche, image, type : « couleur » (peau, blanc) ou « mesure » (ombres, fibres de l'iris)
        charger(n, i, type, tour) {
          if (couches[n]) return;
          const t = texture(tour ? gl.REPEAT : gl.CLAMP_TO_EDGE, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(X, 0, type === "couleur" ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i);
          gl.generateMipmap(X);
          if (finesse) gl.texParameteri(X, finesse.TEXTURE_MAX_ANISOTROPY_EXT, 4);
          couches[n] = t;
        },
        monture(i, c) {
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          for (const [t, q] of [[mont, i], [chif, c]]) {
            gl.bindTexture(X, t);
            gl.texImage2D(X, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, q);
          }
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        },
        pupille(d, n) {
          gl.bindTexture(X, pup);
          if (np === n) gl.texSubImage2D(X, 0, 0, 0, n, n, gl.RGBA, gl.FLOAT, d);
          else {
            np = n;
            gl.texImage2D(X, 0, gl.RGBA16F, n, n, 0, gl.RGBA, gl.FLOAT, d);
          }
        },
        // o : l, h (taille), k, cote, P, N, pn, tache, A, G, clin, verre (matrice ou rien), loupe, pose (inclinaison de la monture), iris (4 couleurs), visage, fibres, hasard, seul
        rendre(o) {
          const { l, h } = o, seul = !!o.seul;
          if (!seul && (toile.width !== l || toile.height !== h)) {
            toile.width = l;
            toile.height = h;
          }
          const brancher = (nom, i, t) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(X, t || noir);
            gl.uniform1i(scene.u(nom), i);
          };
          const peindre = (passe, w, v, k) => {
            gl.viewport(0, 0, w, v);
            gl.uniform2f(scene.u("T"), w, v);
            gl.uniform1f(scene.u("k"), k);
            gl.uniform1f(scene.u("passe"), passe);
            const c = passe || seul ? [null, null] : [petites[2].t, petites[0].t];
            brancher("tL1", 7, c[0]);
            brancher("tL2", 8, c[1]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          };
          const poser = () => {
            gl.useProgram(scene.p);
            const u = (n, ...v) => gl["uniform" + v.length + "f"](scene.u(n), ...v);
            u("P", ...o.P);
            u("N", ...o.N);
            u("G", ...(o.G || [0, 0]));
            u("cote", o.cote);
            u("pn", o.pn);
            u("tache", o.tache ? 1 : 0);
            u("A", o.A);
            u("clin", o.clin || 0);
            u("seul", seul ? 1 : 0);
            u("hasard", o.hasard || 0);
            u("verre", o.verre ? 1 : 0);
            u("loupe", o.loupe || 0);
            u("pose", o.pose || 0);
            u("jour", o.jour || 1);
            gl.uniformMatrix2fv(scene.u("V"), false, o.verre || [1, 0, 0, 1]);
            gl.uniform3fv(scene.u("C"), o.iris);
            brancher("tPeau", 0, couches[o.visage + "o"]);
            brancher("tFerme", 1, couches[o.visage + "f"]);
            brancher("tOmbre", 2, couches[o.visage + "m"]);
            brancher("tBlanc", 3, couches.blanc);
            brancher("tIris", 4, couches["iris" + o.fibres]);
            brancher("tPup", 5, pup);
            brancher("tMont", 6, seul ? null : mont);
            brancher("tChif", 9, seul ? null : chif);
          };
          gl.disable(gl.BLEND);
          if (!seul) { // d'abord en petit, pour l'éblouissement
            const w = Math.ceil(l / 4), v = Math.ceil(h / 4);
            if (pl !== w || ph !== v) {
              pl = w;
              ph = v;
              for (const q of petites) {
                gl.bindTexture(X, q.t);
                gl.texImage2D(X, 0, gl.RGBA8, w, v, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
                gl.bindFramebuffer(gl.FRAMEBUFFER, q.f);
                gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, X, q.t, 0);
              }
            }
            poser();
            gl.bindFramebuffer(gl.FRAMEBUFFER, petites[0].f);
            peindre(1, w, v, o.k / 4);
            gl.useProgram(flou.p);
            gl.activeTexture(gl.TEXTURE0);
            gl.uniform1i(flou.u("t"), 0);
            const z = o.k / 42;
            for (const [de, vers, x, y] of [[0, 1, z, 0], [1, 2, 0, z], [2, 1, 4 * z, 0], [1, 0, 0, 4 * z]]) {
              gl.bindFramebuffer(gl.FRAMEBUFFER, petites[vers].f);
              gl.bindTexture(X, petites[de].t);
              gl.uniform2f(flou.u("pas"), x / w, y / v);
              gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
          }
          poser();
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          peindre(0, l, h, o.k);
        },
        erreur: () => gl.getError(),
      };
      toile.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        m.perdu = true;
        m.quandPerdu?.();
      });
      toile.addEventListener("webglcontextrestored", () => m.quandRevenu?.());
      return m;
    }
    return { creer };
  })();

  // ---------------- 2. Sans carte graphique ----------------
  // Plan B, sans carte graphique : les mêmes couches, mélangées avec le dessin ordinaire du navigateur.
  const Secours = {
    creer() {
      const im = {},
        calque = (l, h) => {
          const t = document.createElement("canvas");
          t.width = l;
          t.height = h;
          return t;
        },
        TOUR = 2 * Math.PI,
        borne = (v, a, b) => Math.max(a, Math.min(b, v)),
        pas = (a, b, x) => {
          const t = borne((x - a) / (b - a), 0, 1);
          return t * t * (3 - 2 * t);
        };
      const ecran = (v) => {
        v = 1 - Math.exp(-v);
        return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
      };
      let mont, chif, scene, sombre, bande, pastille, pix;
      const memo = {};
      const u01 = (x) => borne((x + 14.4) / 28.3, 0, 1),
        coin = (u) => 1 - Math.exp(-Math.min(u, 1 - u) / .034),
        base = (x) => .5 - 1.9 * (x + 14.4) / 28.3,
        sin = Math.sin;
      const haut = (x) =>
          base(x) +
          coin(u01(x)) *
            (5.75 * Math.pow(Math.max(0, sin(Math.PI * Math.pow(u01(x), .94))), .7) * (1 - .55 * pas(.86, .99, u01(x))) + .034 * sin(1.9 * x + .6) +
              .020 * sin(4.3 * x + 2)),
        bas = (x) =>
          base(x) -
          coin(u01(x)) *
            (5.15 * Math.pow(Math.max(0, sin(Math.PI * Math.pow(u01(x), 1.06))), .78) * (1 - .5 * pas(.86, .99, u01(x))) + .030 * sin(2.3 * x + 1.1) +
              .020 * sin(5.1 * x + .4));
      const bord = (x, q) => haut(x) + (bas(x) + .42 - haut(x)) * Math.pow(q, 1 + .95 * Math.max(0, 1 - x * x / 190));
      const mesures = {};
      const pixels = (n) => {
        if (!mesures[n]) {
          const i = im[n], t = calque(i.width, i.height), x = t.getContext("2d");
          x.drawImage(i, 0, 0);
          mesures[n] = x.getImageData(0, 0, i.width, i.height);
        }
        return mesures[n];
      };
      function irisDe(o, k, lumiere) { // l'iris, déroulé dans son image, remis en rond et en couleur
        const cle = [o.fibres, ...o.iris, Math.round(o.A * 20), ...lumiere].join();
        if (memo[k]?.cle === cle) return memo[k].t; // le même iris ne se recalcule pas
        const D = pixels("iris" + o.fibres),
          R = Math.ceil(6.4 * k),
          t = calque(2 * R, 2 * R),
          x = t.getContext("2d"),
          m = x.createImageData(2 * R, 2 * R),
          d = m.data,
          C = o.iris;
        for (let j = 0; j < 2 * R; j++) {
          for (let i = 0; i < 2 * R; i++) {
            const X = (i + .5 - R) / k, Y = (R - j - .5) / k, r = Math.hypot(X, Y), q = (j * 2 * R + i) * 4;
            if (r > 6.36) continue;
            if (r < o.A) {
              d[q + 3] = 255;
              continue;
            }
            const r1 = r < 4.9 ? 4.9 - (4.9 - r) * 1.5 / (4.9 - o.A) : r,
              v = borne((r1 - 3.4) / 2.55, 0, 1),
              p = (Math.min(D.height - 1, v * D.height | 0) * D.width + (Math.atan2(Y, X) / TOUR + 1) % 1 * D.width | 0) * 4,
              h = D.data[p] / 255,
              g = D.data[p + 1] / 255,
              b = D.data[p + 2] / 255;
            const z = .80 * pas(.12, .98, g), e = (1 - .60 * b) * (1 - .62 * pas(.7, 1.02, v));
            for (let c = 0; c < 3; c++) {
              let w = C[c] + (C[3 + c] - C[c]) * pas(.02, .4, h);
              w += (C[6 + c] - w) * .92 * pas(.40, .98, h);
              w += (C[9 + c] * (.45 + 1.1 * h) - w) * z;
              d[q + c] = ecran(w * e * lumiere[c]);
            }
            d[q + 3] = 255 * (1 - pas(5.4, 6.3, r));
          }
        }
        x.putImageData(m, 0, 0);
        memo[k] = { cle, t };
        return t;
      }
      function pupille(LUM, n) {
        if (!pastille) {
          pastille = calque(n, n);
          pix = pastille.getContext("2d").createImageData(n, n);
        }
        const d = pix.data;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) {
            const a = ((n - 1 - j) * n + i) * 4, b = (j * n + i) * 4;
            for (let c = 0; c < 3; c++) d[b + c] = ecran(LUM[a + c]);
            d[b + 3] = 255;
          }
        }
        pastille.getContext("2d").putImageData(pix, 0, 0);
        return pastille;
      }
      const LAMPE = [1.32, 1.08, .75],
        poserImage = (x, i, o, k, dy = 0) => {
          x.save();
          x.translate(o.l / 2, o.h / 2 + dy);
          if (o.cote < 0) x.scale(-1, 1);
          x.imageSmoothingQuality = "high";
          x.drawImage(i, -16.8 * k, -12.9 * k, 33.6 * k, 25.8 * k);
          x.restore();
        };
      const moi = {
        charger(n, i) {
          im[n] = i;
        },
        monture(t, c) {
          mont = t;
          chif = c;
        },
        composer(o) {
          if (!im[o.visage + "o"] || !im.blanc) return;
          const { l, h, k } = o, f = o.cote;
          if (!scene || scene.width !== l || scene.height !== h) [scene, sombre, bande] = [0, 1, 2].map(() => calque(l, h));
          const x = scene.getContext("2d");
          x.globalCompositeOperation = "source-over";
          x.fillStyle = "#4a3026";
          x.fillRect(0, 0, l, h);
          x.save();
          x.translate(l / 2, h / 2);
          if (f < 0) x.scale(-1, 1);
          x.drawImage(im.blanc, -15 * k, -7.5 * k, 30 * k, 15 * k);
          const g = x.createRadialGradient(0, 0, 4 * k, 0, 0, 15 * k);
          g.addColorStop(0, "rgba(40,16,10,.1)");
          g.addColorStop(1, "rgba(40,16,10,.7)");
          x.fillStyle = g;
          x.fillRect(-16 * k, -8 * k, 32 * k, 16 * k);
          const i = irisDe(o, k, LAMPE);
          x.drawImage(i, -i.width / 2, -i.height / 2);
          x.restore();
          poserImage(x, im[o.visage + "o"], o, k);
          if (o.clin > .02 && im[o.visage + "f"]) {
            x.save();
            x.beginPath();
            x.moveTo(-l, -h);
            for (let m = -17; m <= 17; m += .5) x.lineTo(l / 2 + m * k, h / 2 - (bord(m * f, o.clin) - 4 * o.clin) * k);
            x.lineTo(2 * l, -h);
            x.clip();
            poserImage(x, im[o.visage + "f"], o, k, -(bord(0, o.clin) - bord(0, 1)) * k);
            x.restore();
          }
          if (mont) x.drawImage(mont, 0, 0);
          const y = sombre.getContext("2d");
          y.drawImage(scene, 0, 0);
          y.fillStyle = "rgba(5,7,13,.78)";
          y.fillRect(0, 0, l, h);
          if (chif) {
            x.drawImage(chif, 0, 0);
            y.globalAlpha = .6;
            y.drawImage(chif, 0, 0);
            y.globalAlpha = 1;
          }
        },
        rendre(c, o, LUM, n) {
          if (!scene) return;
          const { l, h, k, N, pn, tache, P } = o, X = l / 2, Y = h / 2, cx = X + (tache ? P[0] : pn * N[0]) * k, cy = Y - (tache ? P[1] : pn * N[1]) * k;
          c.globalCompositeOperation = "source-over";
          c.drawImage(sombre, 0, 0);
          const b = bande.getContext("2d");
          b.globalCompositeOperation = "copy";
          b.drawImage(scene, 0, 0);
          b.globalCompositeOperation = "destination-in";
          const R = tache ? 8 : 6.6,
            g = tache
              ? b.createRadialGradient(cx, cy, 0, cx, cy, R * k)
              : b.createLinearGradient(cx - R * N[0] * k, cy + R * N[1] * k, cx + R * N[0] * k, cy - R * N[1] * k);
          (tache ? [[0, 1], [.4, .93], [.55, .1], [1, 0]] : [[0, 0], [.24, .07], [.32, .7], [.4, .96], [.5, 1], [.6, .96], [.68, .7], [.76, .07], [1, 0]])
            .forEach(([t, a]) => g.addColorStop(t, `rgba(0,0,0,${a})`));
          b.fillStyle = g;
          b.fillRect(0, 0, l, h);
          b.globalCompositeOperation = "source-atop";
          b.fillStyle = "rgba(255,196,104,.12)";
          b.fillRect(0, 0, l, h);
          c.drawImage(bande, 0, 0);
          if (o.clin < .5) {
            c.save();
            c.beginPath();
            c.arc(X, Y, (o.A - .03) * k, 0, TOUR);
            c.clip();
            c.imageSmoothingQuality = "high";
            c.drawImage(pupille(LUM, n), X - o.A * k, Y - o.A * k, 2 * o.A * k, 2 * o.A * k);
            c.restore();
            const v = borne(3.2 - (tache ? Math.hypot(...P) : Math.abs(pn)), 0, 1),
              gx = X + (.36 * o.cote + (tache ? P[0] : pn * N[0]) * .07) * k,
              gy = Y - (.14 + (tache ? P[1] : pn * N[1]) * .07) * k,
              e = c.createRadialGradient(gx, gy, 0, gx, gy, .7 * k);
            e.addColorStop(0, `rgba(255,252,245,${v})`);
            e.addColorStop(.2, `rgba(255,250,240,${.85 * v})`);
            e.addColorStop(.35, `rgba(255,240,215,${.2 * v})`);
            e.addColorStop(1, "rgba(255,240,215,0)");
            c.fillStyle = e;
            c.fillRect(gx - k, gy - k, 2 * k, 2 * k);
          }
        },
        vignette(x, o, LUM, n) {
          x.drawImage(irisDe(o, o.k, [.8, .8, .8]), o.l / 2 - Math.ceil(6.4 * o.k), o.h / 2 - Math.ceil(6.4 * o.k));
          x.save();
          x.beginPath();
          x.arc(o.l / 2, o.h / 2, o.A * o.k, 0, TOUR);
          x.clip();
          x.drawImage(pupille(LUM, n), o.l / 2 - o.A * o.k, o.h / 2 - o.A * o.k, 2 * o.A * o.k, 2 * o.A * o.k);
          x.restore();
        },
      };
      return moi;
    },
  };

  // ---------------- 3. L'œil ----------------
  // Les iPhone d'avant iOS 16 et les vieux navigateurs ne connaissent pas roundRect.
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
    };
  }
  const $ = (i) => document.getElementById(i), vue = $("vue"), c = vue.getContext("2d"), nb = Examen.nb, calme = matchMedia("(prefers-reduced-motion: reduce)");
  const TOUR = 2 * Math.PI,
    vide = () => ({ s: 0, c: 0, a: 180 }),
    borne = (v, a, b) => Math.max(a, Math.min(b, v)),
    lisse = (a, b, x) => {
      const t = borne((x - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  // L'écran affiché (page, plus bas), et tout l'état du skiascope : l'œil, le verre devant, la réponse, la distance, la lumière (l : fente ou tache, b : angle de la fente), les axes notés.
  let ecran = "",
    s = {
      n: 0,
      mode: "serie",
      niveau: "facile",
      oeil: { ...Examen.PREMIERS[0] },
      verre: vide(),
      rep: vide(),
      champ: { oeil: "s", verre: "s", rep: "s" },
      d: 67,
      dx: 0,
      loin: false,
      l: "fente",
      b: 90,
      notes: {},
      balaye: false,
      aide: false,
      aideVue: false,
      etape: "cherche",
      vu: null,
      mot: "",
      ton: "",
      debut: 0,
      tete: "",
      titre: "",
      contexte: "",
    };
  const enVue = () => ecran === "simu" || VITRINES.includes(ecran);
  let px = -2.2, py = 0; // la lumière, en mm
  let acc = 0, A = Skia.A; // accommodation du moment (dioptries), rayon de la pupille du moment (mm)
  const oeilVu = () => acc ? { ...s.oeil, s: s.oeil.s - acc } : s.oeil,
    ecartVu = () => Skia.ecart(oeilVu(), s.verre, s.d + s.dx),
    rayon = () => Skia.RAYONS[s.oeil.pupille || 7] - .42 * acc;

  // ---------- Les couches de l'œil (mm, centre de la pupille en 0,0) ----------
  let L, H, k, k0, ouvert, ferme, monture, chiffres, images = {}, moteur = Lumiere.creer(), dernier = 0;
  // La carte graphique peut lâcher la page (un iPhone resté longtemps à l'arrière-plan) : on passe au plan B, et on revient dès qu'elle est là.
  function surveiller() {
    if (!moteur) return;
    const m = moteur;
    m.quandPerdu = () => {
      if (moteur !== m) return;
      moteur = null;
      L = H = 0;
      taille();
    };
    m.quandRevenu = () => {
      moteur = Lumiere.creer();
      surveiller();
      L = H = 0;
      taille();
    };
  }
  surveiller();
  const secours = () => secours.m || (secours.m = Secours.creer()), peintre = () => moteur || secours();
  const calque = (l = L, h = H) => {
    const t = document.createElement("canvas");
    t.width = l;
    t.height = h;
    return t;
  };
  const PARTIES = { o: "ouvert", f: "ferme", m: "ombre" },
    fichier = (n) => "img/skiascopie/" + n.replace(/^(\d)([ofm])$/, (_, i, p) => i + "-" + PARTIES[p]).replace(/^iris(\d)$/, "iris-$1") + ".webp";
  let panne = false; // une image n'arrive pas : on le dit, et on redemande de plus en plus tard
  const image = (n) =>
    images[n] || (images[n] = new Promise((r) => {
      const demander = (attente) => {
        const i = new Image();
        i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => r(i));
        i.onerror = () => {
          if (!ouvert && ecran === "simu") {
            panne = true;
            dire("L'image de l'œil n'arrive pas. Vérifie ta connexion : je réessaie.", "non");
            afficher();
          }
          setTimeout(demander, attente, Math.min(2 * attente, 16000));
        };
        i.src = fichier(n);
      };
      demander(2000);
    }));
  const TYPES = { o: "couleur", f: "couleur", m: "mesure" },
    poserCouche = async (n) => {
      const i = await image(n);
      peintre().charger(n, i, n === "blanc" ? "couleur" : TYPES[n[1]] || "mesure", n.startsWith("iris"));
    };
  // Couleurs d'iris : sombre, moyen, clair, et autour de la pupille. f : le dessin des fibres (0 très marqué, 2 velouté).
  const IRIS = {
    bleu: { nom: "Bleu", f: 0, t: [[27, 46, 76], [84, 123, 162], [174, 197, 213], [156, 138, 104]] },
    vert: { nom: "Vert", f: 0, t: [[38, 48, 30], [104, 122, 76], [190, 196, 134], [160, 106, 52]] },
    gris: { nom: "Gris", f: 0, t: [[42, 48, 55], [120, 130, 139], [212, 217, 220], [146, 138, 120]] },
    noisette: { nom: "Noisette", f: 1, t: [[46, 40, 22], [120, 104, 58], [190, 166, 102], [130, 70, 28]] },
    ambre: { nom: "Ambre", f: 1, t: [[78, 40, 12], [176, 104, 34], [238, 180, 88], [150, 74, 20]] },
    marron: { nom: "Marron", f: 1, t: [[44, 22, 12], [118, 68, 34], [192, 128, 74], [96, 50, 24]] },
    brun: { nom: "Brun foncé", f: 2, t: [[26, 14, 9], [72, 40, 22], [130, 82, 48], [54, 28, 15]] },
    violet: { nom: "Violet", f: 0, t: [[42, 28, 74], [112, 86, 160], [202, 184, 232], [158, 118, 158]] },
  };
  const lineaire = (v) => {
      v /= 255;
      return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    },
    teintes = {},
    iris = (q) => teintes[q] || (teintes[q] = new Float32Array((IRIS[q] || IRIS.marron).t.flat().map(lineaire))),
    fibres = (q) => (IRIS[q] || IRIS.marron).f;
  const JOUR = [1, .95, 1.5, 1.15]; // la pièce sombre : une peau foncée se photographie en laissant entrer plus de lumière
  const FONDS = [[1, 1, 1], [1.04, 1.06, 1.06], [.8, .62, .5], [.95, .9, .86]]; // le fond de l'œil est plus sombre et plus brun sur une peau foncée

  // ---------- La monture d'essai et ses verres ----------
  function anneau(x, r1, r2, tons) {
    const g = x.createRadialGradient(0, 0, r1, 0, 0, r2);
    tons.forEach((t) => g.addColorStop(...t));
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, r2, 0, TOUR);
    x.arc(0, 0, r1, 0, TOUR, true);
    x.fill();
  }
  const ROUGE = [[0, "#3a0a07"], [.12, "#6d150f"], [.34, "#b3271c"], [.47, "#e4604f"], [.52, "#ffe2da"], [.57, "#e0503f"], [.72, "#a02118"], [.9, "#4d0e0a"], [
      1,
      "#240504",
    ]],
    NOIR = [[0, "#050506"], [.12, "#15161a"], [.34, "#2b2d33"], [.47, "#777c87"], [.52, "#f4f6fa"], [.57, "#6b707b"], [.72, "#26282e"], [.9, "#0f1013"], [
      1,
      "#040405",
    ]];
  const METAL = [
    [0, "#0a0b0d"],
    [.035, "#6e747f"],
    [.06, "#e8ebf0"],
    [.085, "#585d67"],
    [.13, "#1d1f24"],
    [.6, "#24262c"],
    [.88, "#17181c"],
    [.925, "#5d626c"],
    [.95, "#c9cdd5"],
    [.975, "#3c4048"],
    [1, "#070809"],
  ];
  // Les petites rayures et l'usure du métal, toujours les mêmes.
  function usure(x, r1, r2, n, force) {
    let g = 7;
    const al = () => (g = (g * 16807) % 2147483647) / 2147483647;
    x.save();
    x.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const r = r1 + (r2 - r1) * al(), a = al() * TOUR, clair = al() < .6;
      x.strokeStyle = clair ? `rgba(255,250,240,${force * al()})` : `rgba(0,0,0,${force * 1.6 * al()})`;
      x.lineWidth = .012 + .03 * al();
      x.beginPath();
      x.arc(0, 0, r, a, a + .03 + .3 * al() * al());
      x.stroke();
    }
    x.restore();
  }
  // La puissance gravée sur la patte : entre l'anneau et le bord de l'image. Le corps rétrécit un peu si la place manque (patte à l'horizontale).
  const police = (c) => `700 ${c}px "Public Sans",Arial,sans-serif`;
  function gravure(deg, mot) {
    const c = Math.abs(Math.cos(deg * Math.PI / 180)), n = Math.abs(Math.sin(deg * Math.PI / 180)), l = L / 2 / k, h = H / 2 / k, x = chiffres.getContext("2d");
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.font = police(40);
    const large = x.measureText(mot).width / 40 * 1.35;
    x.restore();
    const bout = Math.min((l - .5 * n) / Math.max(c, 1e-6), (h - .5 * c) / Math.max(n, 1e-6)) - .14,
      place = bout - 10.76,
      f = Math.max(.4, Math.min(1, place / large, 4.3 / large));
    return { corps: 1.35 * f, large: large * f, r: 10.76 + large * f / 2 + Math.max(0, Math.min(.3, (place - large * f) / 2)), f };
  }
  function languette(x, deg, tons, mot) { // la patte du verre, avec sa puissance gravée
    const t = -deg * Math.PI / 180, v = gravure(deg, mot), fin = Math.max(14.3, v.r + v.large / 2 + .55);
    x.save();
    x.rotate(t);
    const g = x.createLinearGradient(0, -1.35, 0, 1.35);
    [[0, tons[2]], [.05, tons[4]], [.10, tons[3]], [.3, tons[2]], [.8, tons[6]], [.95, tons[1]], [1, tons[0]]].forEach(([p, a]) => g.addColorStop(p, a[1]));
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(8.9, -1.35, fin - 8.9, 2.7, .55);
    x.fill();
    x.restore();
    for (const [z, ton, p, q] of [[x, "rgba(0,0,0,.6)", .03, .13], [chiffres.getContext("2d"), "#fff", 0, .08]]) {
      z.save();
      z.rotate(t);
      z.translate(v.r, 0);
      if (Math.cos(t) < -.01) z.rotate(Math.PI);
      z.font = police(v.corps);
      z.textAlign = "center";
      z.textBaseline = "middle";
      z.fillStyle = ton;
      z.fillText(mot, p, q);
      z.restore();
    }
  }
  // Où poser les pattes : la puissance ne doit être ni coupée par le bord, ni cachée par un bouton, ni l'une sur l'autre.
  // La patte du cylindre est dans son axe ou en travers (à 12° près si le nom du patient est là) ; celle de la sphère va où elle veut, en bas à gauche si elle peut.
  function pattes(v = s.verre) {
    const R = vue.getBoundingClientRect(),
      e = R.width / (L / k),
      boites = [["auto", 2], ["quart", 2], ["qui", 1]].map(([i, p]) => [$(i), p]).filter(([b]) => b && b.offsetParent).map(([b, p]) => {
        const r = b.getBoundingClientRect();
        return [
          (r.left - R.left - R.width / 2) / e - .2,
          (R.top + R.height / 2 - r.bottom) / e - .2,
          (r.right - R.left - R.width / 2) / e + .2,
          (R.top + R.height / 2 - r.top) / e + .2,
          p,
        ];
      });
    const vu = new Map(),
      gene = (t, mot) => {
        t = ((t % 360) + 360) % 360;
        const cle = t + mot;
        if (vu.has(cle)) return vu.get(cle);
        const c = Math.cos(t * Math.PI / 180), n = Math.sin(t * Math.PI / 180), q = gravure(t, mot);
        let g = 9 * Math.max(0, .84 - q.f) + 1.2 * (1 - q.f);
        for (let i = -4; i <= 4; i++) {
          for (const w of [-.5, 0, .5]) {
            const a = q.r + i / 8 * q.large, x = a * c - w * q.corps * n, y = a * n + w * q.corps * c;
            for (const b of boites) if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) g += b[4] * .11;
          }
        }
        vu.set(cle, g);
        return g;
      };
    let bon = [222, v.a, 1e9];
    for (const [i, a] of (v.s ? [222, 202, 238, 180, 160, 145, 0, 340, 20, 318, 40] : [222]).entries()) {
      for (const [j, o] of (v.c ? [180, 0, 90, 270] : [0]).entries()) {
        for (const d of v.c ? [0, 6, -6, 12, -12] : [0]) {
          const b = v.a + o + d,
            g = (v.s ? gene(a, nb(v.s)) + .06 * i : 0) + (v.c ? gene(b, nb(v.c)) + (j > 1 ? .3 : 0) + (d ? .15 + Math.abs(d) / 100 : 0) : 0) +
              (v.s && v.c ? 2 * Math.max(0, 22 - Math.abs(((b - a + 900) % 360) - 180)) : 0);
          if (g < bon[2] - 1e-6) {
            bon = [a, b, g];
          }
        }
      }
    }
    return bon;
  }
  function dessinerMonture() {
    if (!monture) return;
    const x = monture.getContext("2d"), y = chiffres.getContext("2d"), v = s.verre;
    for (const z of [x, y]) {
      z.clearRect(0, 0, L, H);
      z.save();
      z.translate(L / 2, H / 2);
      z.scale(k, k);
    }
    x.save();
    x.shadowColor = "rgba(0,0,0,.6)";
    x.shadowBlur = 1.3 * k;
    x.shadowOffsetY = .5 * k;
    x.fillStyle = "#17191e";
    x.beginPath();
    x.arc(0, 0, 10.5, 0, TOUR);
    x.arc(0, 0, 9.3, 0, TOUR, true);
    x.fill();
    x.restore();
    const ou = pattes();
    if (v.s) languette(x, ou[0], v.s < 0 ? ROUGE : NOIR, nb(v.s));
    if (v.c) languette(x, ou[1], ROUGE, nb(v.c));
    anneau(x, 9.3, 10.5, METAL);
    usure(x, 9.42, 10.4, 170, .16);
    {
      const x = y;
      x.strokeStyle = x.fillStyle = "#fff";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = police(.98); // la graduation, à part : elle reste lisible dans le noir
      for (let a = 0; a <= 180; a += 5) {
        const t = -a * Math.PI / 180, gros = a % 30 === 0;
        x.save();
        x.rotate(t);
        x.lineWidth = gros ? .13 : .07;
        x.beginPath();
        x.moveTo(9.40, 0);
        x.lineTo(gros ? 9.62 : a % 10 ? 9.60 : 9.78, 0);
        x.stroke();
        if (gros) {
          x.translate(10.05, 0);
          x.rotate(Math.PI / 2);
          x.fillText(a, 0, .03);
        }
        x.restore();
      }
    }
    for (const a of [270, 325, 215]) {
      x.save();
      x.rotate(-a * Math.PI / 180);
      x.translate(9.9, 0);
      const g = x.createRadialGradient(-.07, -.08, .02, 0, 0, .31);
      g.addColorStop(0, "#f2f4f8");
      g.addColorStop(.45, "#9298a4");
      g.addColorStop(.85, "#545963");
      g.addColorStop(1, "#0c0d10");
      x.fillStyle = g;
      x.beginPath();
      x.arc(0, 0, .31, 0, TOUR);
      x.fill();
      x.strokeStyle = "#0e0f12";
      x.lineWidth = .09;
      x.beginPath();
      x.moveTo(-.2, -.13);
      x.lineTo(.2, .13);
      x.stroke();
      x.restore();
    }
    const ombre = (r) => {
      const g = x.createRadialGradient(0, 0, r - .55, 0, 0, r);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,.5)");
      x.fillStyle = g;
      x.beginPath();
      x.arc(0, 0, r, 0, TOUR);
      x.arc(0, 0, r - .55, 0, TOUR, true);
      x.fill();
    };
    if (v.s) {
      anneau(x, 8.45, 9.28, v.s < 0 ? ROUGE : NOIR);
      usure(x, 8.5, 9.2, 110, .20);
    }
    if (v.c) {
      anneau(x, 7.7, 8.42, ROUGE);
      usure(x, 7.76, 8.36, 100, .20);
      for (const [z, ton, e, m] of [[x, "#c22a1e", .3, "source-over"], [y, "#fff", .3, "source-over"], [y, "#000", .14, "destination-out"]]) {
        z.save();
        z.rotate(-v.a * Math.PI / 180);
        z.globalCompositeOperation = m;
        z.strokeStyle = ton;
        z.lineWidth = e;
        for (const q of [1, -1]) {
          z.beginPath();
          z.moveTo(q * 7, 0);
          z.lineTo(q * 8.35, 0);
          z.stroke();
        }
        z.restore();
      }
    }
    ombre(v.c ? 7.7 : v.s ? 8.45 : 9.3);
    x.restore();
    y.restore();
    peintre().monture(monture, chiffres);
  }
  let Avu = 0;
  const composer = (q) => {
      Avu = A;
      if (!moteur) secours().composer(etat2D(q));
    },
    etirer = () => !moteur && !!ouvert; // le plan B doit recomposer l'œil quand la pupille change
  const etat2D = (q) => ({
    l: L,
    h: H,
    k,
    k0,
    cote: s.oeil.cote === "G" ? -1 : 1,
    visage: s.oeil.peau,
    fibres: fibres(s.oeil.iris),
    iris: iris(s.oeil.iris),
    A,
    clin: q || 0,
  });
  let charge = 0;
  async function preparer() { // les images de ce patient, à la bonne taille
    if (!L) return;
    const no = ++charge, i = s.oeil.peau;
    await Promise.all([i + "o", i + "m", "blanc", "iris" + fibres(s.oeil.iris)].map(poserCouche));
    if (no !== charge) return;
    ouvert = true;
    A = rayon();
    filtrer();
    dessinerMonture();
    composer(clin);
    if (panne) {
      panne = false;
      dire();
      afficher();
    }
    dessiner();
    await poserCouche(i + "f");
    if (no !== charge) return;
    ferme = true;
  }
  function taille() {
    const l = $("cadre").clientWidth, r = Math.min(moteur ? finesse : 2, devicePixelRatio || 1), vitrine = VITRINES.includes(ecran);
    if (!l) return; // l'anneau reste toujours entier : si la hauteur manque, l'image rétrécit au milieu
    const h = vitrine
        ? $("cadre").clientHeight
        : Math.min(l / 1.3, Math.max(210, innerWidth < 820 ? innerHeight * (innerWidth < 600 ? .46 : .58) : innerHeight - 220), 620),
      w = Math.min(l, Math.round(h * (vitrine ? 1.49 : 1.3)));
    if (L === Math.round(w * r) && H === Math.round(h * r)) return;
    L = vue.width = Math.round(w * r);
    H = vue.height = Math.round(h * r);
    vue.style.width = w + "px";
    vue.style.height = h + "px";
    k0 = vitrine ? Math.max(L / 33.4, H / 22.4) : Math.max(L / 27.86, H / 21.43);
    k = k0 * s.d / (s.d + s.dx);
    monture = calque();
    chiffres = calque();
    ouvert = ferme = null;
    preparer();
  }

  // ---------- La lumière dans la pupille, calculée point par point ----------
  const N = 116, LUM = new Float32Array(N * N * 4), case_ = (i) => (i + .5) / N * 2 - 1;
  const fond = new Float32Array(N * N);
  {
    let g = 5;
    const al = () => (g = (g * 16807) % 2147483647) / 2147483647,
      o = [...Array(34)].map(() => [al() * 2 - 1, al() * 2 - 1, .10 + al() * .42, (al() - .5) * .34]);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = case_(i), y = case_(j), r = Math.hypot(x, y);
        let v = 1;
        for (const [a, b, e, f] of o) v += f * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (e * e));
        fond[j * N + i] = v * (1 - .40 * Math.min(1, r) ** 5);
      }
    }
  }
  const filtre = new Float32Array(N * N), voile = new Float32Array(N * N); // le fond de l'œil, vu à travers un cristallin clair ou trouble
  function filtrer(cas = s.oeil.cas, R = A) {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const q = j * N + i, t = Skia.trouble(cas, case_(i) * R, case_(j) * R);
        filtre[q] = fond[q] * t;
        voile[q] = 1 - t;
      }
    }
  }
  function eclairer(f, R, recu) { // remplit LUM ; recu(x, y) : la lampe à cet endroit, pour le voile d'un cristallin trouble
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = case_(i) * R, y = case_(j) * R, q = j * N + i;
        if (x * x + y * y > R * R * 1.12) continue;
        f(x, y, LUM, q * 4);
        const t = filtre[q];
        LUM[q * 4] *= t;
        LUM[q * 4 + 1] *= t;
        LUM[q * 4 + 2] *= t;
        if (voile[q] > .1) {
          const w = recu(x, y) * voile[q];
          LUM[q * 4] += .034 * w;
          LUM[q * 4 + 1] += .026 * w;
          LUM[q * 4 + 2] += .021 * w;
        }
      }
    }
  }

  // ---------- Un œil vivant : la pupille respire et se resserre à la lumière, le regard tremble à peine ----------
  const vie = { a: 0, x: 0, y: 0, l: 0, t: 0, saut: 0, cx: 0, cy: 0 };
  let vivant = true, visible = true;
  function vivre(t, recu) {
    if (calme.matches || !vivant || !moteur) {
      vie.a = vie.x = vie.y = 0;
      vie.t = t;
      return;
    }
    const dt = borne((t - vie.t) / 1000, 0, .1), q = t / 1000;
    vie.t = t;
    vie.l += (recu - vie.l) * Math.min(1, dt / .24);
    const but = (A / Skia.A) * (-.19 * vie.l + .045 * Math.sin(q * 1.1) + .03 * Math.sin(q * 2.7 + 1) + .02 * Math.sin(q * .43));
    vie.a += (but - vie.a) * Math.min(1, dt * (but < vie.a ? 5 : 1.4));
    if (t > vie.saut) {
      vie.saut = t + 450 + Math.random() * 1500;
      vie.cx = (Math.random() - .5) * .13;
      vie.cy = (Math.random() - .5) * .09;
    }
    vie.x += (vie.cx + .02 * Math.sin(q * .8) - vie.x) * Math.min(1, dt / .025);
    vie.y += (vie.cy + .015 * Math.sin(q * .6 + 2) - vie.y) * Math.min(1, dt / .025);
  }
  // Au repos : 30 images par seconde au plus, et plus rien au bout de 45 secondes sans geste (batterie).
  let geste = performance.now();
  for (const e of ["pointerdown", "pointermove", "keydown", "scroll"]) addEventListener(e, () => geste = performance.now(), { passive: true, capture: true });
  function veiller() {
    requestAnimationFrame(veiller);
    const t = performance.now();
    if (moteur && ouvert && visible && vivant && !calme.matches && !document.hidden && enVue() && t - dernier > 30 && t - geste < 45000) {
      if (ecran !== "simu") vitrer(t);
      dessiner();
    }
  }
  // Un téléphone trop lent (moins de 22 images par seconde) : on dessine un peu moins fin.
  let finesse = 3, mt = 0, mn = 0, ms = 0;
  function vitesse(t) {
    const d = t - mt;
    mt = t;
    if (d > 250 || !moteur || !vivant) {
      mn = ms = 0;
      return;
    }
    ms += d;
    if (++mn < 40) return;
    const m = ms / mn;
    mn = ms = 0;
    if (m > 45 && finesse > 1.5) {
      finesse = Math.min(finesse, devicePixelRatio || 1) - .5;
      setTimeout(taille);
    }
  }
  new IntersectionObserver((e) => visible = e[e.length - 1].isIntersecting).observe(vue);

  let clin = 0; // 0 ouvert … 1 fermé
  function dessiner() {
    if (!ouvert) return;
    const t = dernier = performance.now(),
      E = ecartVu(),
      tache = s.l === "tache",
      sens = Skia.sens(s.b),
      pn = px * sens[0] + py * sens[1],
      v = s.verre,
      loin = tache ? Math.hypot(px, py) : Math.abs(pn);
    vitesse(t);
    vivre(t, borne((A + 3 - loin) / 4, 0, 1));
    const R = A + vie.a;
    eclairer(
      Skia.lueur(E, s.d + s.dx, s.l, s.b, px, py, { A: R, ciseaux: s.oeil.cas === "cis" ? 90 : null, fond: FONDS[s.oeil.peau] }),
      R,
      (x, y) => borne((tache ? 4.6 : Skia.BANDE + .5) - Math.abs(tache ? Math.hypot(x - px, y - py) : x * sens[0] + y * sens[1] - pn), 0, 1),
    );
    const g = Skia.matrice(v),
      o = {
        ...etat2D(clin),
        P: [px, py],
        N: sens,
        pn,
        tache,
        A: R,
        G: [vie.x, vie.y],
        hasard: calme.matches || !vivant ? 0 : t % 997,
        jour: JOUR[s.oeil.peau] || 1,
        verre: v.s || v.c ? [1 - .014 * g[0], -.014 * g[1], -.014 * g[1], 1 - .014 * g[2]] : null,
        loupe: v.c ? 8 : 8.9,
        pose: .52 * Math.sin(3.1 * s.oeil.s + .07 * s.oeil.a + 1.9 * s.oeil.peau + (s.oeil.cote === "G" ? 2.4 : 0)),
      };
    if (moteur) {
      moteur.pupille(LUM, N);
      moteur.rendre(o);
      c.drawImage(moteur.toile, 0, 0);
    } else secours().rendre(c, o, LUM, N);
    if (!tache && ecran === "simu") {
      for (const q of [0, Math.PI]) {
        c.save();
        c.translate(L / 2, H / 2);
        c.rotate(-s.b * Math.PI / 180 + q);
        c.translate(POIGNEE * k, 0);
        c.fillStyle = "#edc063";
        c.strokeStyle = "#fff";
        c.lineWidth = .13 * k;
        c.shadowColor = "rgba(0,0,0,.8)";
        c.shadowBlur = .5 * k;
        c.beginPath();
        c.moveTo(.5 * k, -.34 * k);
        c.lineTo(.92 * k, 0);
        c.lineTo(.5 * k, .34 * k);
        c.closePath();
        c.fill();
        c.beginPath();
        c.roundRect(-.54 * k, -1.18 * k, 1.08 * k, 2.36 * k, .52 * k);
        c.fill();
        c.shadowBlur = 0;
        c.stroke();
        c.strokeStyle = "#1b2233";
        c.lineWidth = .12 * k;
        for (const e of [-.42, 0, .42]) {
          c.beginPath();
          c.moveTo(-.25 * k, e * k);
          c.lineTo(.25 * k, e * k);
          c.stroke();
        }
        c.restore();
      }
    }
  }
  const POIGNEE = 8.72; // rayon des deux poignées, en mm : en dedans de la graduation, pour qu'on lise l'angle en face
  // Petite image d'un œil pour les cartes : iris et reflet, sans la peau.
  async function vignette(t, o) {
    const n = 132, f = fibres(o.iris);
    t.width = t.height = n;
    await Promise.all(["blanc", "iris" + f].map(poserCouche));
    const R = Skia.RAYONS[o.pupille || 7];
    filtrer(o.cas, R);
    eclairer(
      Skia.lueur(Skia.ecart(o, vide(), 67), 67, "fente", 90, 1, 0, { A: R, ciseaux: o.cas === "cis" ? 90 : null, fond: FONDS[o.peau || 0] }),
      R,
      () => .5,
    );
    filtrer();
    const e = {
        l: n,
        h: n,
        seul: true,
        k: n / 12.4,
        k0: n / 12.4,
        cote: o.cote === "G" ? -1 : 1,
        P: [1, 0],
        N: [1, 0],
        pn: 1,
        tache: false,
        A: R,
        iris: iris(o.iris),
        fibres: f,
        visage: 0,
      },
      x = t.getContext("2d");
    if (moteur) {
      moteur.pupille(LUM, N);
      moteur.rendre(e);
      x.drawImage(moteur.toile, 0, moteur.toile.height - n, n, n, 0, 0, n, n);
    } else secours().vignette(x, e, LUM, N);
  }

  // ---------------- 4. Le skiascope ----------------
  // s.mode : serie (s'entraîner), creer (régler un cas), cas (un essai : rien n'est dit avant la fin), montrer (revoir un œil avec le verre d'une réponse).

  // ---- Un patient qui accommode : le reflet et la pupille bougent tout seuls, jusqu'à ce qu'il fixe au loin
  const LOIN = 25000;
  let boucle = 0, retourLoin = 0, fige = null;
  function suivreAcc() {
    if (boucle) return;
    let avant = performance.now();
    const debut = avant;
    const f = (t) => {
      const veut = fige != null ? fige : s.oeil.cas === "acc" && !s.loin ? Skia.accommode(t - debut) : 0;
      acc += (veut - acc) * Math.min(1, (t - avant) / 160);
      avant = t;
      if (!veut && acc < .02) acc = 0;
      A = rayon();
      if (etirer()) {
        filtrer();
        if (Math.abs(A - Avu) > .05) composer(clin);
      }
      dessiner();
      boucle = acc || veut ? requestAnimationFrame(f) : 0;
    };
    boucle = requestAnimationFrame(f);
  }
  function fixer(oui) {
    clearTimeout(retourLoin);
    s.loin = oui;
    if (oui) {
      retourLoin = setTimeout(() => {
        s.loin = false;
        if (s.oeil.cas === "acc" && s.etape === "cherche" && s.mode !== "creer") {
          dire("Il ne fixe plus au loin : le reflet recommence à bouger tout seul.");
          afficher();
        }
        suivreAcc();
      }, LOIN);
    }
    suivreAcc();
  }

  // ---- La réglette : on la fait glisser, le verre du milieu est devant l'œil
  const NOMS = { s: "Sphère", c: "Cylindre", a: "Axe" },
    CASE = 64,
    suite = (a, b, p) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => a + i * p);
  const VALEURS = { s: suite(-16, 16, .25), c: suite(-6, 0, .25), a: suite(5, 180, 5) }, dit = (z, v) => z === "a" ? v + "°" : nb(v);
  const regles = {};
  document.querySelectorAll("[data-reglage]").forEach((z) => {
    const q = z.dataset.reglage, champs = q === "oeil" ? ["s", "c", "a"] : ["s", "c"];
    z.innerHTML = `<div class="rang puces">${
      champs.map((i) => `<button type="button" class="puce" id="${q}-${i}" data-champ="${i}"><small>${NOMS[i]}</small><span></span></button>`).join("")
    }</div>` +
      `<div class="barre"><button type="button" id="${q}-moins">−</button><div class="rail" id="${q}-rail" tabindex="-1"><div></div></div><button type="button" id="${q}-plus">+</button></div>`;
    const rail = $(q + "-rail"), g = regles[q] = { rail, champ: "", vals: [] };
    let glisse = null, bouge = false;
    z.querySelector(".puces").onclick = (ev) => {
      const b = ev.target.closest("button");
      if (b) {
        s.champ[q] = b.dataset.champ;
        afficher();
      }
    };
    rail.addEventListener("scroll", () => {
      if (!g.champ || !rail.clientWidth || g.cale) {
        return;
      }
      const v = g.vals[borne(Math.round(rail.scrollLeft / CASE), 0, g.vals.length - 1)];
      if (v !== valeur(q)) changer(q, v);
    });
    rail.addEventListener("click", (ev) => {
      const v = ev.target.closest(".v");
      if (v && !bouge) {
        changer(q, g.vals[+v.dataset.i]);
        caler(q);
      }
    });
    // à la souris, on tire la réglette comme au doigt
    const arreter = () => {
      if (!glisse) return;
      glisse = null;
      rail.classList.remove("tire");
      if (bouge) caler(q);
    };
    rail.addEventListener("pointerdown", (ev) => {
      bouge = false;
      if (ev.pointerType === "mouse" && !ev.button) glisse = { x: ev.clientX, d: rail.scrollLeft };
    });
    addEventListener("pointermove", (ev) => {
      if (!glisse) return;
      if (!(ev.buttons & 1)) return arreter();
      if (Math.abs(ev.clientX - glisse.x) > 5) {
        bouge = true;
        rail.classList.add("tire");
      }
      if (bouge) rail.scrollLeft = glisse.d - (ev.clientX - glisse.x);
    });
    addEventListener("pointerup", arreter);
    addEventListener("blur", arreter);
    // − et + : un appui, un cran ; on garde le doigt, ça défile de plus en plus vite
    for (const [nom, sens] of [["moins", -1], ["plus", 1]]) {
      const b = $(q + "-" + nom);
      let t = 0, n = 0;
      const cran = (k) => {
        const i = g.vals.indexOf(valeur(q)) + sens * k;
        changer(q, g.vals[g.champ === "a" ? (i + g.vals.length) % g.vals.length : borne(i, 0, g.vals.length - 1)]);
        caler(q);
      };
      const fin = () => {
        clearTimeout(t);
        t = 0;
      };
      b.onclick = () => {
        if (n) {
          n = 0;
          return;
        }
        cran(1);
      };
      b.onpointerdown = () => {
        n = 0;
        const f = () => {
          n++;
          cran(n > 10 && g.champ !== "a" ? 4 : 1);
          t = setTimeout(f, 95);
        };
        t = setTimeout(f, 450);
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = fin;
      b.oncontextmenu = (ev) => ev.preventDefault();
    }
  });
  const valeur = (q) => s[q][s.champ[q]];
  function changer(q, v) {
    const i = s.champ[q], o = s[q];
    if (o[i] === v) return;
    if (q === "verre" && i === "c") {
      if (!o.c) o.a = s.b;
      else if (!v) o.a = 180;
    } // l'axe du cylindre se pose comme la fente
    o[i] = v;
    if (q === "oeil" && i === "c" && !v) o.a = 180;
    dire();
    if (q === "verre") {
      dessinerMonture();
      composer(clin);
    }
    afficher();
  }
  function caler(q) { // met la bonne valeur au milieu de la réglette
    const g = regles[q], i = s.champ[q], bornes = q === "oeil" ? 14 : 16;
    if (g.champ !== i) {
      g.champ = i;
      g.vals = i === "s" ? VALEURS.s.filter((v) => Math.abs(v) <= bornes) : VALEURS[i];
      g.rail.firstElementChild.innerHTML = g.vals.map((v, n) =>
        `<span class="v${i === "a" || !v ? "" : v < 0 ? " moins" : " plus"}" data-i="${n}"><i>${dit(i, v)}</i></span>`
      ).join("");
      g.rail.parentElement.classList.toggle("axes", i === "a");
      g.ici = null;
      $(q + "-moins").setAttribute("aria-label", `${NOMS[i]}, moins`);
      $(q + "-plus").setAttribute("aria-label", `${NOMS[i]}, plus`);
    }
    const n = g.vals.indexOf(s[q][i]), e = g.rail.firstElementChild.children[n];
    if (g.ici !== e) {
      g.ici?.classList.remove("ici");
      e?.classList.add("ici");
      g.ici = e;
    }
    if (g.rail.clientWidth && Math.round(g.rail.scrollLeft / CASE) !== n) {
      g.cale = true;
      g.rail.scrollLeft = n * CASE;
      requestAnimationFrame(() => requestAnimationFrame(() => g.cale = false));
    }
  }

  // ---- Tout remettre à jour
  const dire = (mot = "", ton = "") => {
      s.mot = mot;
      s.ton = ton;
    },
    presse = (sel, f) => document.querySelectorAll(sel).forEach((b) => b.setAttribute("aria-pressed", !!f(b.dataset)));
  function afficher() {
    const { mode, etape, verre } = s, serie = mode === "serie", creer = mode === "creer", essai = mode === "cas", montre = mode === "montrer";
    const guide = serie && s.niveau === "guide", cherche = etape === "cherche", fente = s.l === "fente", depart = !carnet.d && cherche && (serie || essai);
    const visibles = {
      depart,
      recherche: cherche && !creer && !depart,
      calcul: etape === "calcul",
      fin: etape === "fini",
      "zone-creer": creer,
      "zone-montrer": montre,
      contexte: !!s.contexte,
      neutre: !montre && !fente,
      neutres: !montre && fente,
      quart: fente,
      remarques: essai,
      secours: !depart && (serie || essai && cherche && partie.cas.aide),
      aide: cherche && !guide,
      reponse: serie && cherche,
      suivant: serie,
    };
    for (const i in visibles) $(i).hidden = !visibles[i];
    afficherAxes();
    $("suivant").className = etape === "fini" ? "fort" : "";
    $("titre").textContent = s.tete;
    $("contexte").textContent = s.contexte;
    $("qui").textContent = s.titre || (serie ? `Patient ${s.n + 1}, œil ${s.oeil.cote === "D" ? "droit" : "gauche"}` : Cas.NOMS[s.oeil.cote]);
    for (const q of ["oeil", "verre", "rep"]) {
      for (const i of ["s", "c", "a"]) {
        const b = $(q + "-" + i);
        if (!b) continue;
        b.lastElementChild.textContent = dit(i, s[q][i]) + (i === "c" && q !== "oeil" && s[q].c ? ` à ${s[q].a}°` : "");
        b.setAttribute("aria-pressed", s.champ[q] === i);
      }
      caler(q);
    }
    presse("[data-d]", (d) => +d.d === s.d);
    presse("[data-l]", (d) => d.l === s.l);
    presse("[data-x]", (d) => +d.x === s.dx);
    presse("[data-pupille]", (d) => +d.pupille === (s.oeil.pupille || 7));
    presse("[data-cas]", (d) => d.cas === (s.oeil.cas || ""));
    presse("[data-iris]", (d) => d.iris === s.oeil.iris);
    presse("[data-vu]", (d) => d.vu === s.vu);
    presse("[data-verre]", (d) => montre && d.verre === partie.verre);
    presse("[data-cote]", (d) => d.cote === s.oeil.cote);
    $("aide").setAttribute("aria-pressed", s.aide);
    $("auto").setAttribute("aria-pressed", !!auto);
    $("titre-place").textContent = `Pour contrôler : tu es à ${s.d + s.dx} cm`;
    $("titre-iris").textContent = `Couleur de l'iris : ${IRIS[s.oeil.iris].nom.toLowerCase()}`;
    const tourne = cherche && verre.c && s.champ.verre === "c" && verre.a !== s.b && fente;
    $("axe-fente").hidden = !tourne;
    if (tourne) $("axe-fente").textContent = `Mettre l'axe à ${s.b}°, comme ta fente`;
    const particulier = Examen.vu(s.oeil);
    for (const i of ["detail", "vu"]) {
      $(i).textContent = particulier;
      $(i).hidden = !particulier;
    }
    $("enonce").textContent = `Point neutre : ${Examen.formule(verre)}, à ${s.d} cm. Retire ton verre de travail : quelle est la valeur du skia ?`;
    if (creer) {
      const fait = essaye(cas),
        bouton = (i, mot, fort) => {
          $(i).textContent = mot;
          $(i).className = fort ? "bouton fort" : "bouton";
        };
      bouton("essayer", fait ? "Essayer encore" : "Essayer ce cas", !fait);
      bouton("envoyer", fait ? "Envoyer ce cas" : "Envoyer sans essayer", fait);
      for (const q of ["D", "G"]) {
        document.querySelector(`[data-cote="${q}"] span`).textContent = Cas.liste(cas).includes(q)
          ? Examen.formule(cas.yeux[q])
          : "pas examiné";
      }
      aGarder();
    }
    document.querySelectorAll(".cible").forEach((e) => e.classList.remove("cible"));
    const pas = guide && !depart ? guider() : null;
    if (pas) {
      pas.cible?.classList.add("cible");
      if (etape === "calcul") $("enonce").textContent = pas.mot;
    }
    const conseil = pas && cherche ? pas : s.aide && cherche && !creer && !montre ? Examen.conseil(s) : null;
    if (conseil?.geste && ("loin" in conseil.geste || "dx" in conseil.geste)) $("plus").open = true;
    const nature = Skia.nature(s.oeil),
      aRegler = () =>
        `${nature[0].toUpperCase() + nature.slice(1)}. Verre du point neutre à ${s.d} cm : ${Examen.formule({ ...s.oeil, s: s.oeil.s + Skia.W[s.d] })}.`;
    $("mot").textContent = s.mot ||
      (creer ? aRegler() : conseil ? conseil.mot : cherche ? `Balaie l'œil avec ton doigt${fente ? ", tourne la fente par ses poignées dorées" : ""}.` : "");
    $("mot").className = s.ton;
    vue.setAttribute("aria-valuetext", `Lumière à ${balai.toFixed(0)} millimètres, fente à ${s.b} degrés`);
    dessiner();
  }

  // ---- Ouvrir un œil dans le skiascope. o : ce qui change par rapport au départ (titre, consigne, message… ou tout un essai repris)
  function ouvrir(mode, oeil, o = {}) {
    stop();
    Object.assign(s, {
      mode,
      etape: "cherche",
      verre: vide(),
      rep: vide(),
      champ: { oeil: mode === "creer" ? s.champ.oeil : "s", verre: "s", rep: "s" },
      d: carnet.d || 67,
      dx: 0,
      b: 90,
      l: mode === "serie" ? s.l : "fente",
      notes: {},
      aide: mode === "serie" && s.aide,
      aideVue: false,
      balaye: false,
      vu: null,
      tete: "",
      titre: "",
      contexte: "",
      mot: "",
      ton: "",
      debut: Date.now(),
    }, o);
    s.oeil = oeil;
    acc = 0;
    k = k0 * s.d / (s.d + s.dx) || k;
    balai = -2.2;
    placer();
    fixer(false);
    $("sortir").lastElementChild.textContent = mode === "cas" ? "Arrêter" : "Retour";
    page("simu");
    ouvert = null;
    preparer();
    afficher();
  }
  // Un écran, et un seul (skiascopie.css, partie 1). Le même œil sert de vitrine à la page de choix.
  const VITRINES = ["choix", "recu", "abime"], VITRINE = { s: .5, c: 0, a: 180, cote: "D", peau: 1, iris: "bleu", pupille: 7, cas: "" };
  function page(nom) {
    const vitrine = VITRINES.includes(nom), cadre = $("cadre"), hote = $(vitrine ? "vitrine" : "scene");
    ecran = nom;
    document.documentElement.dataset.vue = nom;
    cadre.inert = vitrine; // en vitrine, l'œil est une image : ni clavier, ni lecteur d'écran
    const onglet = nom === "choix" ? "serie" : ici?.startsWith("cas=") ? "" : "cas"; // un cas reçu n'est ni dans l'un ni dans l'autre
    for (const l of $("modes").children) l.dataset.mode === onglet ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current");
    if (cadre.parentElement !== hote) {
      vitrine ? hote.append(cadre) : hote.prepend(cadre);
      ouvert = null;
      L = 0;
    }
    if (nom !== "simu") {
      stop();
      lacher();
      clearTimeout(retourLoin);
      s.oeil = vitrine ? { ...VITRINE } : { ...s.oeil, cas: "" };
      if (vitrine) {
        Object.assign(s, { verre: vide(), l: "fente", d: 67, dx: 0, b: 90 });
        fige = null;
        acc = 0;
        balai = 1.5;
        debutVitrine = 0;
        placer();
      }
    }
    taille();
  }
  let debutVitrine = 0; // la lumière part de l'endroit où elle est sur l'image fixe de la page
  const vitrer = (t) => {
    debutVitrine = debutVitrine || t - 950 * Math.asin(1.5 / 6.2);
    balai = 6.2 * Math.sin((t - debutVitrine) / 950);
    placer();
  };

  // ---- S'entraîner : un patient après l'autre, et le cas guidé en cinq étapes
  const NIVEAUX = {
    guide: "Cas guidé",
    facile: "Cas facile",
    moyen: "Cas moyen",
    difficile: "Cas difficile",
    hasard: "Cas aléatoire",
    cis: "Ciseaux",
    centre: "Cataracte au centre",
    bord: "Cataracte au bord",
    patho: "Cas pathologique",
  };
  function entrainer(niveau) {
    Object.assign(s, { niveau, n: -1, aide: false });
    nouveau();
  }
  function nouveau() {
    s.n++;
    oublier();
    const o = Examen.tirer(s.niveau, s.oeil.peau, Math.random, s.n);
    ouvrir("serie", o, { tete: NIVEAUX[s.niveau] });
    if (s.niveau === "guide") {
      s.l = "fente";
      s.b = Examen.axe(o.a + 90);
      placer();
      afficher();
    }
    scrollTo(0, 0);
    if (!s.n && !calme.matches) montrerGeste(performance.now() + 500);
  }
  function guider() {
    const etape = (n, mot, cible) => ({ mot: `Étape ${n} sur 5. ${mot}`, cible, geste: null }),
      case_ = (ici) => document.querySelector(`[data-axe][aria-current=${ici}]`),
      w = Skia.W[s.d],
      W = w.toFixed(2).replace(".", ",");
    if (s.etape === "calcul") {
      const fait = Math.abs(s.rep.s - (s.verre.s - w)) < .01;
      return etape(
        5,
        `Point neutre : ${Examen.formule(s.verre)}. Tu es à ${s.d} cm, ton verre de travail vaut ${W} : retire-le de la sphère. Valeur du skia = PN − VT.` +
          (fait ? " C'est fait, valide." : ""),
        $(fait ? "valider" : s.champ.rep === "s" ? "rep-moins" : "rep-s"),
      );
    }
    if (s.etape !== "cherche") return null;
    if (!s.balaye) return etape(1, "Balaie l'œil avec ton doigt, d'un côté à l'autre. Regarde si le reflet part dans le même sens que ta lumière.", null);
    if (s.l !== "fente") return etape(2, "Reprends la fente : il faut un axe à la fois.", document.querySelector('[data-l="fente"]'));
    const c = Examen.conseil(s),
      g = c.geste || {},
      autre = Examen.axe(s.b + 90),
      n = Object.keys(s.notes).length ? 4 : 2,
      lu = Skia.lire(Skia.ecart(s.oeil, s.verre, s.d), s.b);
    if ("dx" in g) return etape(n, c.mot, null);
    if (s.notes[s.b] && !s.notes[autre]) {
      return etape(3, `Oui, l'axe ${s.b}° est neutre avec ${nb(s.notes[s.b].v)}. Passe à l'autre axe, à ${autre}°.`, case_(false));
    }
    if (Math.abs(lu.e) < .13 && Math.sqrt(Math.max(0, lu.n * lu.n - lu.e * lu.e)) < .13) {
      return etape(n, "La pupille s'allume d'un coup, le reflet ne part plus d'un côté : c'est neutre. Touche « Point neutre ».", case_(true));
    }
    const q = g.verre && (g.verre.c !== s.verre.c ? "c" : "s");
    return etape(
      n,
      c.mot,
      q ? $(s.champ.verre !== q ? "verre-" + q : g.verre[q] > s.verre[q] ? "verre-plus" : "verre-moins") : g.b === autre ? case_(false) : null,
    );
  }
  const balaye = () => {
    if (!s.balaye) {
      s.balaye = true;
      afficher();
    }
  };

  // ---- Les boutons du skiascope
  const touche = (sel, f) => document.querySelectorAll(sel).forEach((b) => b.onclick = () => f(b.dataset));
  function placerBras(x) {
    s.dx = x;
    dire();
    afficher();
    if (!k0) return;
    k = k0 * s.d / (s.d + s.dx);
    preparer();
  }
  function prendre(d) {
    if (s.d !== d) s.notes = {};
    s.d = d;
    ecrire((o) => o.d = d);
    placerBras(0);
  } // la distance habituelle, demandée une fois, puis gardée
  touche("[data-d]", (d) => prendre(+d.d));
  touche("[data-depart]", (d) => {
    prendre(+d.depart);
    $("verre-plus").focus({ preventScroll: true });
  });
  touche("[data-l]", (d) => {
    s.l = d.l;
    placer();
    dire();
    afficher();
  });
  touche("[data-x]", (d) => placerBras(+d.x === s.dx ? 0 : +d.x));
  $("loin").onclick = () => {
    const bougeait = s.oeil.cas === "acc" && !s.loin;
    fixer(true);
    dire(bougeait ? "Il fixe au loin : l'accommodation se relâche. Règle-toi maintenant." : "Il fixait déjà au loin : rien ne change.");
    afficher();
  };
  $("aide").onclick = () => {
    s.aide = !s.aide;
    s.aideVue = true;
    dire();
    afficher();
  };
  $("axe-fente").onclick = () => {
    s.verre.a = s.b;
    dire();
    dessinerMonture();
    composer(clin);
    afficher();
  };
  // Le point neutre se dit axe par axe (fente), ou d'un coup (tache). Deux axes notés : on réunit les deux verres.
  function direNeutre() {
    if (s.dx) {
      dire(`Tu es à ${s.d + s.dx} cm. Reprends d'abord ta place, à ${s.d} cm.`, "non");
      $("plus").open = true;
      return afficher();
    }
    const E = Skia.ecart(s.oeil, s.verre, s.d), r = Skia.reste(E), libre = s.mode === "cas", fente = s.l === "fente"; // libre : un essai, on ne dit rien avant la fin
    const non = (mot) => {
      dire(mot, "non");
      afficher();
    };
    const calculer = (mot) => {
      s.etape = "calcul";
      s.rep = { ...s.verre };
      s.champ.rep = "s";
      dire(libre ? "C'est noté. Donne maintenant la valeur du skia." : mot, libre ? "" : "oui");
      afficher();
    };
    const lu = Skia.lire(E, s.b), biais = Math.sqrt(Math.max(0, lu.n * lu.n - lu.e * lu.e));
    if (!libre) {
      if (Examen.noir(E)) return non("Une pupille noire n'est pas un point neutre : là, il n'y a pas de reflet. Fais glisser la réglette de 3 en 3 dioptries.");
      if (fente ? Math.abs(lu.e) >= .27 : r >= .27) {
        if (s.oeil.cas === "acc" && !s.loin) {
          $("plus").open = true;
          return non("Pas encore. Le reflet change tout seul : ce patient accommode. Fais-le fixer au loin.");
        }
        const p = Skia.propres(E);
        return non(
          fente
            ? `Pas encore neutre à ${s.b}° : le reflet se déplace toujours dans la pupille.`
            : Math.min(Math.abs(p.l1), Math.abs(p.l2)) < .13
            ? "Neutre dans une direction, pas dans l'autre. Passe à la fente et règle chaque axe."
            : "Pas encore : le reflet se déplace toujours dans la pupille.",
        );
      }
      if (fente && biais >= .2) return non("Le reflet est de travers par rapport à ta fente. Tourne-la jusqu'à les aligner, puis cherche le neutre.");
    }
    if (!fente) return calculer(r < .01 ? "Oui, c'est le point neutre." : "Oui, à un quart de dioptrie près.");
    const [p, q] = Examen.paire(s.b),
      autre = s.b === p ? q : p,
      efface = Object.keys(s.notes).some((b) => +b !== p && +b !== q),
      releve = Examen.relever(s.verre, s.b);
    s.notes = { ...(s.notes[autre] ? { [autre]: s.notes[autre] } : {}), [s.b]: releve };
    if (!s.notes[autre]) {
      if (s.mode === "serie" && s.niveau === "guide") dire();
      else {
        dire(
          `${libre ? "Noté" : Math.abs(lu.e) < .01 ? "Oui" : "Oui, à un quart près"} : neutre à ${s.b}° avec ${
            nb(releve.v)
          }. Règle maintenant l'axe ${autre}°.` + (efface ? " Les axes d'avant sont effacés : il en faut deux à 90° l'un de l'autre." : ""),
          libre ? "" : "oui",
        );
      }
      return afficher();
    }
    const n = s.notes;
    const v = Examen.assembler(n[p], n[q], p, releve);
    s.verre = { ...v, s: borne(v.s, -16, 16), c: borne(v.c, -6, 0) }; // pas plus fort que ce qu'il y a dans la boîte d'essai
    dessinerMonture();
    composer(clin);
    calculer(
      `Neutre à ${p}° avec ${nb(n[p].v)}, à ${q}° avec ${nb(n[q].v)}. ` + (s.verre.c ? `Ensemble : ${Examen.formule(s.verre)}.` : "Pas d'astigmatisme."),
    );
  }
  $("neutre").onclick = direNeutre;
  document.querySelectorAll("[data-axe]").forEach((b) => b.onclick = () => +b.dataset.axe === s.b ? direNeutre() : (stop(), tourner(+b.dataset.axe)));
  function afficherAxes() {
    const l = Examen.paire(s.b), n = s.notes;
    document.querySelectorAll("[data-axe]").forEach((e, i) => {
      const b = l[i], ici = b === s.b, note = n[b];
      e.dataset.axe = b;
      e.setAttribute("aria-current", ici);
      e.classList.toggle("note", !!note);
      e.classList.toggle("fort", ici ? !note || !!n[l[1 - i]] : !note && !!n[s.b]);
      e.firstElementChild.textContent = note ? `Neutre à ${b}°` : ici ? `Fente à ${b}°` : "Autre axe";
      e.lastElementChild.textContent = note ? nb(note.v) : ici ? "Point neutre" : `Passer à ${b}°`;
    });
  }
  $("retour").onclick = () => {
    s.etape = "cherche";
    dire();
    afficher();
  };
  $("valider").onclick = () => {
    if (s.mode === "cas") return noter();
    const v = Examen.corriger(s.rep, s.verre, s.d);
    if (!v.juste) {
      dire(v.mot, "non");
      return afficher();
    }
    const exact = Skia.reste(Skia.ecart(s.oeil, s.verre, s.d)) < .01, w = Skia.W[s.d].toFixed(2).replace(".", ",");
    s.etape = "fini";
    window.compter?.("skia-cas-fini", "Skiascopie : un cas trouvé");
    dire(
      `Oui : ${nb(s.verre.s)} − ${w} = ${nb(s.rep.s)}. ` + (exact
        ? `Valeur du skia : ${Examen.formule(s.oeil)}, ${Skia.nature(s.oeil)}.`
        : `Tu trouves ${Examen.formule(s.rep)}. L'œil fait exactement ${Examen.formule(s.oeil)}, ${Skia.nature(s.oeil)}.`),
      "oui",
    );
    afficher();
  };
  $("reponse").onclick = () => {
    s.verre = { s: s.oeil.s + Skia.W[s.d], c: s.oeil.c, a: s.oeil.a };
    s.etape = "fini";
    fixer(true);
    if (s.dx) placerBras(0);
    dessinerMonture();
    composer(clin);
    dire(`L'œil : ${Examen.formule(s.oeil)}, ${Skia.nature(s.oeil)}. Verre du point neutre, posé devant : ${Examen.formule(s.verre)}. Balaie pour le voir.`);
    afficher();
  };
  $("suivant").onclick = () => nouveau();
  $("modifier").onclick = () => {
    const c = Cas.neuf(), o = s.oeil;
    c.yeux = { D: { ...o, cote: "D" }, G: { ...o, cote: "G" } };
    c.seul = o.cote;
    c.deux = false;
    garder(c);
    aller("mes-cas/" + c.num);
  };
  $("sortir").onclick = () => {
    if (s.mode === "cas") arrete = true;
    retour(mere(ici));
  };

  // ---- Balayer et tourner : le doigt sur l'œil, les poignées dorées, deux doigts, ou le clavier
  let auto = 0, demo = 0, balai = -2.2;
  function placer() {
    const [x, y] = Skia.sens(s.b);
    px = balai * x;
    py = balai * y;
  }
  const tourner = (b) => {
    b = Examen.axe(b);
    if (b === s.b) return;
    s.b = b;
    placer();
    if (s.mot && s.mode !== "creer" && s.etape === "cherche") dire();
    afficher();
  };
  const stop = () => {
    cancelAnimationFrame(demo);
    demo = 0;
    if (auto) {
      cancelAnimationFrame(auto);
      auto = 0;
      $("auto").setAttribute("aria-pressed", false);
    }
  };
  $("quart").onclick = () => tourner(s.b + 90);
  function balayer() {
    if (auto) return;
    stop();
    const v0 = borne(balai / 6, -1, 1),
      t0 = performance.now(),
      f = (t) => {
        balai = 6 * Math.sin(Math.asin(v0) + (t - t0) / 460);
        placer();
        dessiner();
        auto = requestAnimationFrame(f);
      };
    auto = requestAnimationFrame(f);
    $("auto").setAttribute("aria-pressed", true);
  }
  $("auto").onclick = () => {
    auto ? stop() : balayer();
    balaye();
  };
  function montrerGeste(t0) { // un aller-retour au premier patient, pour montrer le geste
    const f = (t) => {
      const u = (t - t0) / 3400;
      if (u >= 1) {
        demo = 0;
        return;
      }
      balai = -2.2 + 5.6 * Math.sin(Math.PI * u) ** 2;
      placer();
      dessiner();
      demo = requestAnimationFrame(f);
    };
    demo = requestAnimationFrame(f);
  }
  // Un geste compte tant qu'il donne signe de vie. Sa fin peut se perdre (souris lâchée hors de la page, menu du clic droit, doigt interrompu par le téléphone) :
  // sans bouton enfoncé, ou resté immobile quand un autre doigt arrive, il est fini. Sinon la fente continue de suivre la souris et on ne peut plus balayer (26 déc.).
  const doigts = new Map(), TENU = 500; // un doigt : où il est, d'où il a bougé pour la dernière fois (X, Y, t), quand il s'est posé
  let angle0 = 0, b0 = 90, poignee = false;
  const lacher = () => {
      doigts.clear();
      poignee = false;
    },
    finir = (ev) => {
      if (doigts.delete(ev.pointerId)) poignee = false;
    };
  const pister = (ev) => {
    const x = ev.clientX, y = ev.clientY, t = performance.now(), a = doigts.get(ev.pointerId);
    if (a && Math.hypot(x - a.X, y - a.Y) < 4) Object.assign(a, { x, y });
    else doigts.set(ev.pointerId, { x, y, X: x, Y: y, t, pose: a ? a.pose : t });
  };
  const lieu = (ev) => {
    const r = vue.getBoundingClientRect(), z = k * r.width / L;
    return [(ev.clientX - r.left - r.width / 2) / z, -(ev.clientY - r.top - r.height / 2) / z];
  };
  const angle = () => {
    const [a, b] = [...doigts.values()];
    return -Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  };
  const suivreDoigt = (ev) => {
    const [x, y] = lieu(ev), [nx, ny] = Skia.sens(s.b);
    px = borne(x, -9, 9);
    py = borne(y, -8, 8);
    balai = borne(px * nx + py * ny, -7, 7);
    if (s.l === "fente") placer();
    dessiner();
    balaye();
  };
  const surPoignee = (ev) => {
    if (s.l !== "fente") return false;
    const [x, y] = lieu(ev), t = s.b * Math.PI / 180, u = Math.cos(t) * POIGNEE, v = Math.sin(t) * POIGNEE, m = 25 / (k * vue.clientWidth / L);
    return Math.min(Math.hypot(x - u, y - v), Math.hypot(x + u, y + v)) < m;
  };
  vue.onpointerdown = (ev) => {
    if (ev.button) return;
    stop();
    const t = performance.now();
    if (ev.isPrimary) lacher();
    for (const [id, a] of doigts) if (t - a.t > TENU) doigts.delete(id); // un geste fini sans le dire, ou un pouce posé sur le bord de l'image
    if (doigts.size > 1 || [...doigts.values()].some((a) => t - a.pose > TENU)) return; // un doigt travaille déjà : celui-ci ne compte pas
    pister(ev);
    try {
      vue.setPointerCapture(ev.pointerId);
    } catch {}
    if (doigts.size === 2) {
      poignee = false;
      angle0 = angle();
      b0 = s.b;
      return;
    } // deux doigts posés ensemble : on tourne
    poignee = surPoignee(ev);
    if (poignee) {
      const [x, y] = lieu(ev);
      angle0 = Math.atan2(y, x) * 180 / Math.PI;
      b0 = s.b;
    } else suivreDoigt(ev);
  };
  vue.onpointermove = (ev) => {
    if (ev.pointerType !== "touch" && !(ev.buttons & 1)) finir(ev);
    if (!doigts.has(ev.pointerId)) {
      if (ev.pointerType === "mouse") vue.style.cursor = surPoignee(ev) ? "move" : "";
      return;
    }
    pister(ev);
    if (doigts.size === 2) tourner(b0 + angle() - angle0);
    else if (poignee) {
      const [x, y] = lieu(ev);
      tourner(b0 + Math.atan2(y, x) * 180 / Math.PI - angle0);
    } else suivreDoigt(ev);
  };
  vue.onpointerup = vue.onpointercancel = vue.onlostpointercapture = finir;
  vue.oncontextmenu = (ev) => ev.preventDefault();
  addEventListener("blur", lacher);
  vue.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false }); // iPhone : un balayage parti du bord de l'écran ne ramène pas à la page d'avant
  vue.onkeydown = (ev) => {
    const g = { ArrowLeft: -.5, ArrowRight: .5 }[ev.key], h = { ArrowUp: 5, ArrowDown: -5 }[ev.key];
    if (!g && !h) return;
    ev.preventDefault();
    stop();
    if (h) return tourner(s.b + h);
    s.balaye = true;
    balai = borne(balai + g, -7, 7);
    placer();
    vue.setAttribute("aria-valuenow", balai.toFixed(1));
    afficher();
  };

  // ---- Le patient cligne des yeux, de temps en temps
  let cligne = true;
  function cligner() {
    setTimeout(cligner, 4500 + Math.random() * 6000);
    if (!cligne || calme.matches || document.hidden || !enVue() || !ferme || !ouvert || doigts.size) return;
    const t0 = performance.now(),
      f = (t) => {
        const u = t - t0, q = u < 95 ? u / 95 : u < 135 ? 1 : u < 330 ? 1 - (u - 135) / 195 : 0;
        if (!ouvert) {
          clin = 0;
          return;
        }
        clin = lisse(0, 1, q);
        composer(clin);
        dessiner();
        if (u < 330) requestAnimationFrame(f);
      };
    requestAnimationFrame(f);
  }

  // ---------------- 5. Les cas ----------------
  // Le parcours : régler un œil, l'essayer, l'envoyer par un lien. Celui qui le reçoit cherche, voit la correction, renvoie sa réponse par un lien.
  // Le contenu des liens : Lien, skiascopie-calculs.js. Rien ne passe par un serveur.

  // ---- Ce qui reste sur l'appareil : la clé « skiascopie » (coffre.js)
  // { d : distance habituelle, qui : prénom mis dans la dernière réponse, cas : ceux qu'on a créés, essais : [numéro d'un cas reçu, nombre d'essais, dernière réponse] }
  const CLE = "skiascopie";
  let memoire = true, carnet = relire(); // memoire : faux si ce navigateur ne garde rien
  function relire() {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(CLE));
    } catch (e) {
      memoire = !(e.name === "SecurityError");
    }
    const liste = (l) => Array.isArray(l) ? l : [];
    o = o || {};
    return {
      d: Skia.W[o.d] ? +o.d : 0,
      qui: Lien.couper(typeof o.qui === "string" ? o.qui : "", 20),
      cas: liste(o.cas).map(Cas.propre).filter(Boolean),
      essais: liste(o.essais).filter((e) => Array.isArray(e) && Cas.lue(e[2])),
    };
  }
  function ecrire(f) { // on relit avant d'écrire : un autre onglet a pu ranger une réponse entre-temps
    const o = memoire ? relire() : carnet;
    f(o);
    carnet = o;
    try {
      localStorage.setItem(CLE, JSON.stringify(o));
      memoire = true;
    } catch {
      memoire = false;
    }
  }
  const trouver = (num) => carnet.cas.find((c) => c.num === num), essaye = (c) => c.essaye === Cas.empreinte(c);
  function garder(c) {
    ecrire((o) => {
      const i = o.cas.findIndex((e) => e.num === c.num);
      if (i < 0) return o.cas.unshift(c);
      c.reponses = [...new Set([...o.cas[i].reponses, ...c.reponses])];
      o.cas[i] = c;
    });
  }
  // Pendant le réglage, on garde un peu après chaque changement, et tout de suite si on quitte l'écran.
  let attente = 0;
  const aGarder = () => {
      clearTimeout(attente);
      attente = setTimeout(verser, 400);
    },
    verser = () => {
      if (!attente) return;
      clearTimeout(attente);
      attente = 0;
      if (cas) garder(cas);
    };

  // ---- Un essai quitté en route (le « Retour » du téléphone, une autre appli qui fait oublier la page) reprend où il en était
  const CLE_PAUSE = "skiascopie-pause";
  let pause = null, arrete = false; // arrete : « Arrêter » a été touché, l'essai est abandonné
  try {
    pause = JSON.parse(sessionStorage.getItem(CLE_PAUSE));
  } catch {}
  const oublier = () => {
    pause = null;
    try {
      sessionStorage.removeItem(CLE_PAUSE);
    } catch {}
  };
  function mettreEnPause() {
    if (ecran !== "simu" || s.mode !== "serie" && s.mode !== "cas") return;
    if (arrete || s.etape === "fini") return oublier();
    pause = { a: ici, s: { ...s }, t: Date.now(), cas: s.mode === "cas" ? Cas.empreinte(partie.cas) : "", rendu: s.mode === "cas" ? partie.rendu : null };
    try {
      sessionStorage.setItem(CLE_PAUSE, JSON.stringify(pause));
    } catch {}
  }
  const enPause = (a, c) => !!pause && pause.a === a && pause.cas === (c ? Cas.empreinte(c) : "");
  function reprendre(c) {
    const p = pause;
    oublier();
    if (c) partie = { cas: c, file: Cas.liste(c), rendu: p.rendu || {} };
    ouvrir(p.s.mode, p.s.oeil, { ...p.s, debut: p.s.debut + Date.now() - p.t });
  }
  addEventListener("pagehide", () => {
    verser();
    mettreEnPause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      verser();
      mettreEnPause();
    }
  });

  // ---- De quoi écrire les pages
  let cas = null, partie = null; // le cas qu'on règle ; l'essai en cours { cas, file, rendu }, ou la réponse qu'on regarde { r, verre }
  const ech = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const quand = (n) => n === Lien.jour() ? "aujourd'hui" : "le " + Lien.date(n).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const figures = (z, c) => z.querySelectorAll("canvas[data-oeil]").forEach((t) => vignette(t, c.yeux[t.dataset.oeil]));
  const yeux = (c) =>
    `<div class="oeils">${
      Cas.liste(c).map((q) => `<figure><canvas data-oeil="${q}" aria-hidden="true"></canvas><b>${Cas.NOMS[q]}</b>${ech(Cas.decrire(c.yeux[q]))}</figure>`).join(
        "",
      )
    }</div>`;
  const carte = (c, etat, actions) =>
    `<article class="bloc"><h3>${ech(Cas.titre(c))}</h3>${yeux(c)}<p class="doux">${etat}</p><div class="actions">${actions}</div></article>`;
  const lien = (a, mot, fort) => `<a class="bouton${fort ? " fort" : ""}" href="#${a}">${mot}</a>`;

  // ---- Mes cas
  let vierge = null; // un cas tout juste créé : s'il n'est pas touché, il ne reste pas dans la liste
  function creer() {
    const c = Cas.neuf();
    vierge = { num: c.num, etat: JSON.stringify(c) };
    garder(c);
    aller("mes-cas/" + c.num);
  }
  $("creer").onclick = creer;
  function liste() {
    if (memoire) carnet = relire();
    if (vierge) {
      const c = trouver(vierge.num);
      if (c && JSON.stringify(c) === vierge.etat) {
        ecrire((o) => {
          o.cas = o.cas.filter((e) => e.num !== c.num);
        });
      }
      vierge = null;
    }
    const mes = carnet.cas, z = $("mes-cartes"), x = $("exemples"), n = (c) => c.reponses.length;
    z.innerHTML = mes.map((c) =>
      carte(
        c,
        n(c)
          ? `${n(c)} réponse${n(c) > 1 ? "s" : ""} reçue${n(c) > 1 ? "s" : ""}`
          : c.envoye
          ? `Envoyé ${quand(c.envoye)}, pas encore de réponse`
          : essaye(c)
          ? "Essayé, pas encore envoyé"
          : "Pas encore essayé",
        lien(`mes-cas/${c.num}`, "Modifier") + (n(c)
          ? lien(`mes-cas/${c.num}/reponses`, "Réponses", 1)
          : c.envoye || essaye(c)
          ? lien(`mes-cas/${c.num}/envoyer`, "Envoyer", 1)
          : lien(`mes-cas/${c.num}/essayer`, "Essayer", 1)),
      )
    ).join("");
    [...z.children].forEach((a, i) => figures(a, mes[i]));
    $("exemples-titre").hidden = x.hidden = !!mes.length;
    if (!mes.length && !x.children.length) {
      const l = Cas.exemples();
      x.innerHTML = l.map((c, i) =>
        carte(c, ech(c.consigne || "Deux yeux, sans cylindre."), `<button type="button" data-exemple="${i}">Prendre cet exemple</button>`)
      ).join("");
      [...x.children].forEach((a, i) => figures(a, l[i]));
      x.onclick = (ev) => {
        const b = ev.target.closest("[data-exemple]");
        if (b) {
          const c = { ...Cas.exemples()[b.dataset.exemple], num: Lien.numero() };
          garder(c);
          aller("mes-cas/" + c.num);
        }
      };
    }
    $("ou-garde").textContent = memoire
      ? "Tes cas sont gardés sur cet appareil, dans ce navigateur."
      : "Ce navigateur ne garde rien ici : envoie ton cas avant de fermer la page.";
    page("liste");
  }

  // ---- Régler un cas
  let doute = 0;
  const calmer = () => {
    clearTimeout(doute);
    $("supprimer").dataset.sur = "";
    $("supprimer").textContent = "Supprimer";
  };
  function regler(c, q = c.deux ? "D" : c.seul) {
    cas = c;
    calmer();
    $("nom").value = c.nom;
    $("consigne").value = c.consigne;
    $("deux").checked = c.deux;
    $("permise").checked = c.aide;
    $("essayer").href = `#mes-cas/${c.num}/essayer`;
    $("envoyer").href = `#mes-cas/${c.num}/envoyer`;
    dessinerIris();
    oeilRegle(q);
  }
  const nomme = (c) => c.nom.trim() || "Ton cas",
    oeilRegle = (q) => {
      ouvrir("creer", cas.yeux[q], { tete: nomme(cas) });
      if (!calme.matches) balayer();
    };
  function refaire() {
    A = rayon();
    etirer();
    filtrer();
    composer(clin);
    dire();
    afficher();
  }
  touche("[data-cote]", (d) => {
    if (!cas.deux) cas.seul = d.cote;
    oeilRegle(d.cote);
  });
  touche("[data-pupille]", (d) => {
    s.oeil.pupille = +d.pupille;
    refaire();
  });
  touche("[data-cas]", (d) => {
    s.oeil.cas = d.cas;
    fixer(false);
    refaire();
  });
  $("iris").innerHTML = Object.entries(IRIS).map(([q, i]) => `<button type="button" data-iris="${q}" aria-label="${i.nom}"><canvas></canvas></button>`).join(
    "",
  );
  touche("[data-iris]", (d) => {
    cas.yeux.D.iris = cas.yeux.G.iris = d.iris;
    ouvert = null;
    preparer();
    afficher();
  });
  let irisPrets = false;
  function dessinerIris() {
    if (irisPrets) return;
    irisPrets = true;
    document.querySelectorAll("[data-iris] canvas").forEach((t) =>
      vignette(t, { ...Examen.PREMIERS[0], iris: t.parentElement.dataset.iris, s: -1.5, pupille: 5 })
    );
  }
  $("nom").oninput = () => {
    cas.nom = $("nom").value;
    $("titre").textContent = s.tete = nomme(cas);
    aGarder();
  };
  $("consigne").oninput = () => {
    cas.consigne = $("consigne").value;
    aGarder();
  };
  $("permise").onchange = () => {
    cas.aide = $("permise").checked;
    aGarder();
  };
  $("deux").onchange = () => {
    cas.deux = $("deux").checked;
    cas.seul = s.oeil.cote;
    afficher();
  };
  $("hasard").onclick = () => {
    cas.yeux = Cas.paire(s.oeil.peau);
    oeilRegle(s.oeil.cote);
  };
  $("supprimer").onclick = () => {
    const b = $("supprimer"), n = cas.reponses.length, num = cas.num;
    if (b.dataset.sur !== String(num)) {
      b.dataset.sur = num;
      b.textContent = "Oui, supprimer";
      if (n) {
        dire(n > 1 ? `Ses ${n} réponses seront effacées aussi.` : "Sa réponse sera effacée aussi.", "non");
        afficher();
      }
      clearTimeout(doute);
      doute = setTimeout(calmer, 4000);
      return;
    }
    clearTimeout(attente);
    attente = 0;
    cas = null;
    ecrire((o) => {
      o.cas = o.cas.filter((c) => c.num !== num);
    });
    retour("mes-cas");
  };

  // ---- Un essai : un œil puis l'autre, sans rien dire avant la fin. Le même écran pour celui qui a créé le cas et pour celui qui le reçoit
  $("vus").innerHTML = Object.entries(Cas.REMARQUES).map(([q, t]) => `<button type="button" data-vu="${q}">${t}</button>`).join("");
  touche("[data-vu]", (d) => {
    s.vu = d.vu;
    afficher();
  });
  function jouer(c) {
    oublier();
    partie = { cas: c, file: Cas.liste(c), rendu: {} };
    tour();
  }
  function tour() {
    const { cas: c, file, rendu } = partie, n = Object.keys(rendu).length, q = file[n], deux = file.length > 1;
    $("plus").open = false;
    ouvrir("cas", { ...c.yeux[q] }, {
      vu: "rien",
      tete: ici.startsWith("cas=") ? "Cas reçu" : "Essai de ton cas",
      titre: Cas.NOMS[q] + (deux ? `, ${n + 1} sur 2` : ""),
      contexte: c.consigne.trim() || (deux ? "Trouve la réfraction des deux yeux." : "Trouve la réfraction de cet œil."),
      mot: n ? `${Cas.NOMS[file[n - 1]]} noté. Au tour de l'${Cas.NOMS[q].toLowerCase()}.` : "",
    });
    scrollTo(0, 0);
  }
  function noter() {
    partie.rendu[s.oeil.cote] = {
      verre: { ...s.verre },
      rep: { ...s.rep },
      d: s.d,
      vu: s.vu,
      aide: s.aideVue,
      temps: Math.max(1, Math.round((Date.now() - s.debut) / 1000)),
    };
    Object.keys(partie.rendu).length < partie.file.length ? tour() : terminer();
  }
  let fait = null; // le dernier essai de celui qui a créé le cas { num, rendu }
  function terminer() {
    const { cas: c, rendu } = partie, a = ici.split("/")[0];
    s.etape = "fini";
    if (a === "mes-cas") {
      c.essaye = Cas.empreinte(c);
      garder(c);
      fait = { num: c.num, rendu };
      return aller(`mes-cas/${c.num}/bilan`, true);
    }
    const n = (reponseA(c)?.reponse.essai || 0) + 1, code = Lien.reponse(c, { qui: "", essai: n, jour: Lien.jour(), yeux: rendu });
    ecrire((o) => {
      o.essais = [[c.num, n, code], ...o.essais.filter((e) => e[0] !== c.num)].slice(0, 40);
    });
    aller(a + "/fini", true);
  }
  // Sa dernière réponse à un cas reçu, tant que le cas n'a pas été modifié par celui qui l'envoie.
  const reponseA = (c) => {
    const e = carnet.essais.find((e) => e[0] === c.num), x = e && Cas.lue(e[2]);
    return x && Cas.empreinte(x.cas) === Cas.empreinte(c) ? x : null;
  };

  // Un œil après l'essai : sa correction, ce qu'on a trouvé, ce qui s'est passé.
  const juste = (c, r) => Cas.liste(c).filter((q) => Cas.diagnostic(c.yeux[q], r[q]).type === "juste").length;
  function resultat(c, q, r, [vrai, trouve], bouton) {
    const o = c.yeux[q],
      x = Cas.diagnostic(o, r),
      v = Cas.remarque(o, r.vu),
      p = (bon, mot) => `<p class="${bon ? "bon" : "faux"}">${mot}</p>`,
      plus = Examen.vu(o);
    return `<div class="bloc"><canvas data-oeil="${q}" aria-hidden="true"></canvas><div><h3>${Cas.NOMS[q]}</h3><dl><dt>${vrai}</dt><dd>${
      ech(Cas.decrire(o))
    }</dd><dt>${trouve}</dt><dd>${Examen.formule(r.rep)}</dd></dl>${p(x.type === "juste", x.mot)}${v ? p(v.bon, v.mot) : ""}${
      plus ? `<p class="doux">${plus}</p>` : ""
    }</div>${bouton || ""}</div>`;
  }
  // Fin de l'essai pour celui qui a créé le cas : il peut l'envoyer.
  function bilan(c, r) {
    const z = $("p-bilan"), bon = juste(c, r) === Cas.liste(c).length;
    z.innerHTML =
      `<h2 tabindex="-1">Essai terminé</h2><p>${
        bon
          ? "Tu retrouves la correction que tu as réglée. Ton cas est prêt."
          : "Tu n'as pas retrouvé la correction que tu as réglée. Refais l'essai, modifie le cas, ou envoie-le comme ça."
      }</p>` +
      `<div class="essais">${Cas.liste(c).map((q) => resultat(c, q, r[q], ["Réglé", "Trouvé"])).join("")}</div>${
        lien(`mes-cas/${c.num}/envoyer`, "Envoyer ce cas", 1)
      }` +
      `<div class="actions">${
        lien(`mes-cas/${c.num}`, "Modifier le cas")
      }<a class="bouton" data-remplace href="#mes-cas/${c.num}/essayer">Refaire l'essai</a></div>`;
    figures(z, c);
    page("bilan");
  }

  // ---- Donner un lien : la feuille de partage du téléphone, ou une copie. « etat » dit ce qui s'est passé ; vrai si c'est parti
  const SITE = "https://opticonversion.fr/skiascopie.html#", auDoigt = matchMedia("(pointer: coarse)").matches && !!navigator.share;
  const boutonsLien = (mot) =>
    auDoigt
      ? `<button type="button" data-f="partager" class="fort">${mot}</button><button type="button" data-f="copier">Copier le lien</button>`
      : `<button type="button" data-f="copier" class="fort">Copier le lien</button>`;
  async function donner(comment, texte, code, etat) {
    const url = SITE + code;
    if (comment === "partager") {
      try {
        await navigator.share({ title: "Skiascopie", text: texte, url });
        etat.textContent = "C'est parti.";
        return true;
      } catch (e) {
        if (e.name === "AbortError") return false;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      etat.textContent = "Lien copié : colle-le dans WhatsApp, Insta ou un SMS.";
      return true;
    } catch {}
    etat.innerHTML = `<label class="champ">Copie ce lien, puis colle-le dans ton message<input type="text" readonly value="${url}"></label>`;
    etat.querySelector("input").select();
    return true;
  }
  function envoi(c) {
    verser();
    const z = $("p-envoi"), code = "cas=" + Lien.cas(c);
    z.innerHTML = `<h2 tabindex="-1">Envoyer ce cas</h2><div class="bloc"><h3>${ech(Cas.titre(c))}</h3>${yeux(c)}</div>` +
      "<p>La personne ouvre ton lien et cherche tout de suite, sans compte. À la fin, elle voit la correction et peut te renvoyer sa réponse.</p>" +
      `${boutonsLien("Envoyer le lien")}<p class="etat" role="status"></p><p class="doux" id="apres-envoi"${
        c.envoye ? "" : " hidden"
      }>Quand sa réponse arrive, ouvre son lien sur cet appareil : elle se range dans « Mes cas ».</p>` +
      `<div class="actions">${lien(code, "Voir ce qu'elle reçoit")}${lien(`mes-cas/${c.num}`, "Modifier le cas")}</div>`;
    figures(z, c);
    z.onclick = async (ev) => {
      const f = ev.target.closest("[data-f]")?.dataset.f;
      if (!f || !await donner(f, "Je t'envoie un cas de skiascopie : à toi de trouver la réfraction.", code, z.querySelector(".etat"))) return;
      c.envoye = Lien.jour();
      garder(c);
      z.querySelector("#apres-envoi")?.removeAttribute("hidden");
      window.compter?.("skia-cas-envoye", "Skiascopie : un cas envoyé");
    };
    page("envoi");
  }

  // ---- Un cas reçu : l'arrivée, puis la correction et l'envoi de sa réponse
  let compte = "";
  function recevoir(code, c) {
    const l = Cas.liste(c), d = reponseA(c), a = "cas=" + code;
    $("recu-yeux").textContent = l.length > 1 ? "Deux yeux à examiner" : `${Cas.NOMS[l[0]]} à examiner`;
    $("recu-consigne").textContent = c.consigne;
    $("recu-consigne").hidden = !c.consigne;
    $("recu-suite").textContent = (c.aide ? "L'aide est permise. " : "Sans aide. ") +
      (d
        ? `Tu l'as déjà fait : ta prochaine réponse dira que c'est ton ${d.reponse.essai + 1}e essai.`
        : "À la fin, tu vois la correction et tu peux renvoyer ta réponse.");
    $("recu-commencer").href = `#${a}/essai`;
    $("recu-commencer").textContent = enPause(a + "/essai", c) ? "Reprendre" : d ? "Refaire le cas" : "Commencer";
    $("recu-autre").innerHTML = d
      ? `<a href="#${a}/fini">Revoir ma correction</a>`
      : 'Jamais fait de skiascopie ? <a href="#guide">Commence par le cas guidé</a>';
    if (compte !== code) {
      compte = code;
      window.compter?.("skia-cas-recu", "Skiascopie : un cas reçu ouvert");
    }
    page("recu");
  }
  const pseudo = () => {
    try {
      return Lien.couper(JSON.parse(localStorage.getItem("profil"))?.pseudo, 20);
    } catch {
      return "";
    }
  };
  function corriger(code, c, r) {
    const z = $("p-bilan"), n = Cas.liste(c).length, bons = juste(c, r.yeux), a = "cas=" + code;
    z.innerHTML =
      `<h2 tabindex="-1">Ta correction</h2><p>${
        bons === n
          ? n > 1 ? "Les deux yeux sont justes." : "C'est juste."
          : bons
          ? "Un œil juste sur deux. Regarde l'autre avec ton verre : tu verras ce qui restait."
          : "Pas cette fois. Regarde l'œil avec ton verre : tu verras ce qui restait."
      }</p>` +
      `<div class="essais">${
        Cas.liste(c).map((q) => resultat(c, q, r.yeux[q], ["Réfraction", "Ta réponse"], lien(`${a}/${q}`, "Voir l'œil avec ton verre"))).join("")
      }</div>` +
      `<div class="bloc"><h3>Envoie ta réponse à la personne qui t'a donné ce cas</h3><label class="champ">Ton prénom ou ton pseudo, si tu veux<input type="text" id="prenom" maxlength="20" autocomplete="given-name"></label>${
        boutonsLien("Envoyer ma réponse")
      }<p class="etat" role="status"></p></div>` +
      `<div class="actions"><a class="bouton" data-remplace href="#${a}/essai">Refaire le cas</a>${lien("mes-cas", "Créer mon cas")}</div>`;
    figures(z, c);
    z.querySelector("#prenom").value = carnet.qui || pseudo();
    z.onclick = async (ev) => {
      const f = ev.target.closest("[data-f]")?.dataset.f;
      if (!f) return;
      const qui = Lien.couper(z.querySelector("#prenom").value, 20);
      if (await donner(f, "J'ai fait ton cas de skiascopie, voilà ma réponse.", "reponse=" + Lien.reponse(c, { ...r, qui }), z.querySelector(".etat"))) {
        ecrire((o) => o.qui = qui);
        window.compter?.("skia-reponse-envoyee", "Skiascopie : une réponse envoyée");
      }
    };
    page("bilan");
  }
  function abimer(recent) {
    $("abime-titre").textContent = recent ? "Cette page est trop ancienne pour ce lien" : "Ce lien est incomplet";
    $("abime-mot").textContent = recent
      ? "Recharge-la : la nouvelle version saura l'ouvrir."
      : "Il a sûrement été coupé en route. Demande à la personne de te le renvoyer.";
    const b = $("abime-suite");
    b.textContent = recent ? "Recharger la page" : "S'entraîner sur un autre cas";
    b.onclick = recent
      ? (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        location.reload();
      }
      : null;
    page("abime");
  }

  // ---- Les réponses reçues. Chacune est comparée à l'œil qu'elle a examiné, même si le cas a été modifié depuis
  function ligne(c, q, r, qui, a) {
    const o = c.yeux[q], x = Cas.diagnostic(o, r), v = Cas.remarque(o, r.vu), oeil = Cas.NOMS[q];
    return `<div class="ligne"><p><b>${oeil}</b><br><span class="doux">À trouver : ${ech(Cas.decrire(o))}</span></p><p>Son verre : ${
      Examen.formule(r.verre)
    } à ${r.d} cm<br>Sa réponse : ${Examen.formule(r.rep)}</p>` +
      `<p><span class="${x.type === "juste" ? "bon" : "faux"}">${x.mot}</span>${
        v ? `<br><span class="${v.bon ? "bon" : "faux"}">${v.mot}</span>` : ""
      }<br><span class="doux">${Cas.duree(r.temps)}${r.aide ? ", avec l'aide" : ""}</span></p>` +
      `<a class="bouton" href="#${a}${q}" aria-label="Voir l'${oeil.toLowerCase()} avec le verre de ${ech(qui || "cette personne")}">Voir l'œil</a></div>`;
  }
  const uneReponse = ({ cas: c, reponse: r }, a) =>
    `<article class="bloc eleve"><div class="nom"><h3>${ech(r.qui || "Sans prénom")}</h3><span class="doux">Fait ${quand(r.jour)}${
      r.essai > 1 ? `, ${r.essai}e essai` : ""
    }</span></div>${Cas.liste(c).map((q) => ligne(c, q, r.yeux[q], r.qui, a)).join("")}</article>`;
  function reponses(c) {
    const l = c.reponses.map((m, i) => ({ ...Cas.lue(m), i })).reverse(), b = Cas.bilan(l), z = $("p-reponses"), a = `mes-cas/${c.num}`;
    z.innerHTML =
      `<h2 tabindex="-1">${ech(Cas.titre(c))}</h2><p class="doux">${
        l.length > 1 ? `${l.length} réponses, la dernière arrivée en premier.` : "Une réponse."
      }</p>` +
      (l.length > 2
        ? `<div class="bloc"><h3>Sur ${b.n} ${b.n > l.length ? "yeux examinés" : "réponses"}</h3>${
          b.types.map(([t, n]) =>
            `<div class="sorte ${t}"><span>${Cas.TYPES[t]}</span><div class="jauge"><span style="width:${100 * n / b.n}%"></span></div><b>${n}</b></div>`
          ).join("")
        }</div>`
        : "") +
      l.map((e) => uneReponse(e, `${a}/reponses/${e.i + 1}`)).join("") +
      `<div class="actions">${lien(a, "Modifier le cas")}${lien(a + "/envoyer", "L'envoyer encore")}</div>`;
    z.onclick = null;
    page("reponses");
  }
  // Une réponse à un cas qui n'est pas sur cet appareil : elle se lit, et on peut ranger le cas avec elle.
  function seule(code, x) {
    const z = $("p-reponses");
    z.innerHTML = `<h2 tabindex="-1">Une réponse est arrivée</h2>${
      uneReponse(x, `reponse=${code}/`)
    }<p class="doux">Ce cas n'est pas dans « Mes cas » sur cet appareil. Range-le ici, et les prochaines réponses viendront avec lui.</p><button type="button" id="ranger" class="fort">Ranger dans « Mes cas »</button>`;
    z.querySelector("#ranger").onclick = () => {
      const { num, aide, deux, seul, yeux: o } = x.cas, q = Cas.liste(x.cas)[0];
      garder(
        Cas.cree({ D: { ...(o.D || o[q]), cote: "D" }, G: { ...(o.G || o[q]), cote: "G" } }, {
          num,
          aide,
          deux,
          seul,
          envoye: x.reponse.jour,
          reponses: [code],
        }),
      );
      aller(`mes-cas/${num}/reponses`, true);
    };
    page("reponses");
  }
  // Revoir l'œil avec le verre posé dans la réponse : on balaie et on voit l'erreur. qui : null pour sa propre réponse.
  function voir(c, q, r, qui) {
    const o = c.yeux[q], x = Cas.diagnostic(o, r), tien = qui === null;
    $("plus").open = false;
    $("verre-sien").textContent = tien ? "Ton verre" : "Son verre";
    partie = { r, verre: "sien" };
    ouvrir("montrer", { ...o }, {
      d: r.d,
      tete: tien ? "Ta réponse" : qui ? "Réponse de " + qui : "Une réponse",
      titre: Cas.NOMS[q],
      contexte: `${x.mot}. L'œil fait ${Examen.formule(o)}, ${tien ? "ta réponse est" : "la réponse donnée est"} ${Examen.formule(r.rep)}.`,
    });
    poserVerre("sien");
  }
  function poserVerre(v) {
    partie.verre = v;
    const o = s.oeil;
    s.verre = v === "sien" ? { ...partie.r.verre } : { s: o.s + Skia.W[s.d], c: o.c, a: o.a };
    if (s.verre.c) s.b = s.verre.a;
    placer();
    dessinerMonture();
    composer(clin);
    dire(v === "sien" ? "Balaie : voilà ce que donnait ce verre." : "Balaie : voilà le point neutre.");
    afficher();
    if (!calme.matches) balayer();
  }
  touche("[data-verre]", (d) => poserVerre(d.verre));

  // ---------------- 6. Les adresses ----------------
  // Un écran, une adresse : le « Retour » du téléphone, une page rechargée et un lien mènent toujours au bon endroit.
  //   (rien) : choisir un cas          #facile, #guide… : s'entraîner           #mes-cas, #mes-cas/<numéro>, puis /essayer, /bilan, /envoyer, /reponses, /reponses/2D
  //   #cas=… : un cas reçu, puis /essai, /fini, /D (revoir l'œil droit)         #reponse=…, puis /D
  // La même règle, en court, est dans l'en-tête de skiascopie.html : elle choisit l'écran avant la première image.
  let ici = null;
  const ancre = () => { // des messageries écrivent « cas%3D… » au lieu de « cas=… »
      try {
        return decodeURIComponent(location.hash.slice(1));
      } catch {
        return location.hash.slice(1);
      }
    },
    hauts = {},
    venuDe = () => {
      try {
        return history.state?.de ?? null;
      } catch {
        return null;
      }
    };
  function aller(a, remplace) {
    if (a === ici) return scrollTo(0, 0);
    try {
      history[remplace ? "replaceState" : "pushState"]({ de: remplace ? venuDe() : ici }, "", a ? "#" + a : location.pathname + location.search);
    } catch {}
    suivre(a);
  }
  const retour = (a) => {
    if (venuDe() === a) history.back();
    else aller(a, true);
  }; // un vrai retour en arrière quand l'écran d'avant est le bon
  function mere(a) { // l'écran où mène le bouton « Retour »
    const [t, num, quoi, lequel] = a.split("/"), avant = venuDe();
    if (NIVEAUX[t]) return /^cas=[^/]+$/.test(avant || "") ? avant : "";
    if (t === "mes-cas") {
      return !quoi || quoi === "reponses" && !lequel || avant === "mes-cas"
        ? "mes-cas"
        : quoi === "reponses"
        ? `mes-cas/${num}/reponses`
        : `mes-cas/${num}`;
    }
    return t.startsWith("cas=") && num.length === 1 ? t + "/fini" : t;
  }
  function suivre(a, arriere) {
    if (a === ici) return;
    const premier = ici === null;
    if (!premier) {
      hauts[ici] = scrollY;
      verser();
      mettreEnPause();
    }
    arrete = false;
    ici = a;
    const [t, ...suite] = a.split("/"), x = Lien.lire("#" + t);
    if (NIVEAUX[t]) (premier || arriere) && enPause(a) ? reprendre() : entrainer(t);
    else if (t === "mes-cas") mesCas(a, ...suite);
    else if (!x) page("choix");
    else if (x.faux) abimer(x.faux === "recent");
    else (x.genre === "cas" ? casRecu : reponseRecue)(a, t.match(/=([a-z0-9]+)/i)[1].toLowerCase(), x, suite[0]);
    if (a !== ici) return; // on a été renvoyé vers un autre écran
    if (arriere) scrollTo(0, hauts[a] || 0);
    else if (!premier) scrollTo(0, 0);
    if (!premier) [...document.querySelectorAll('main [tabindex="-1"]')].find((e) => e.offsetParent)?.focus({ preventScroll: true });
    lienChrome();
  }
  function mesCas(a, num, quoi, lequel) {
    if (!num) return liste();
    const c = trouver(+num), m = /^(\d+)([DG])$/.exec(lequel || ""), x = m && c && Cas.lue(c.reponses[m[1] - 1]);
    if (!c) return aller("mes-cas", true);
    if (!quoi) return regler(c);
    if (quoi === "essayer") return enPause(a, c) ? reprendre(c) : jouer(c);
    if (quoi === "envoyer") return envoi(c);
    if (quoi === "bilan" && fait?.num === c.num) return bilan(c, fait.rendu);
    if (x && x.reponse.yeux[m[2]]) return voir(x.cas, m[2], x.reponse.yeux[m[2]], x.reponse.qui);
    if (quoi === "reponses" && !lequel && c.reponses.length) return reponses(c);
    aller(`mes-cas/${num}`, true);
  }
  function casRecu(a, code, { cas: c }, quoi) {
    const d = reponseA(c);
    if (quoi === "essai") return enPause(a, c) ? reprendre(c) : jouer(c);
    if (d && quoi === "fini") return corriger(code, c, d.reponse);
    if (d && d.reponse.yeux[quoi]) return voir(c, quoi, d.reponse.yeux[quoi], null);
    if (quoi) return aller("cas=" + code, true);
    recevoir(code, c);
  }
  function reponseRecue(a, code, x, quoi) {
    const c = trouver(x.cas.num);
    if (x.reponse.yeux[quoi]) return voir(x.cas, quoi, x.reponse.yeux[quoi], x.reponse.qui);
    if (!c) return seule(code, x);
    if (!c.reponses.includes(code)) {
      c.reponses.push(code);
      garder(c);
    }
    aller(`mes-cas/${c.num}/reponses`, true);
  }
  // Android, dans Instagram ou TikTok : « Ouvrir dans Chrome » (fond.js) perd ce qui suit le « # ». Le cas passe après un « ? », et l'en-tête de la page le remet à sa place.
  function lienChrome() {
    const l = document.querySelector('.bandeau-safari a[href^="intent:"]'), m = ici.match(/^(?:cas|reponse)=[a-z0-9]+/i);
    if (l) l.setAttribute("href", l.getAttribute("href").replace(/(\?[^#]*)?#Intent/, (m ? "?" + m[0] : "") + "#Intent"));
  }
  document.addEventListener("click", (ev) => {
    const l = ev.target.closest?.('a[href^="#"]');
    if (!l || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    aller(l.getAttribute("href").slice(1), "remplace" in l.dataset);
  });
  for (const e of ["popstate", "hashchange"]) addEventListener(e, () => suivre(ancre(), true));
  addEventListener("storage", (e) => {
    if (e.key !== CLE && e.key !== null) return;
    carnet = relire();
    const c = ecran === "reponses" && trouver(+ici.split("/")[1]);
    if (ecran === "liste") liste();
    else if (c && c.reponses.length) reponses(c);
  }); // une réponse rangée dans un autre onglet

  // ---- C'est parti
  try {
    history.scrollRestoration = "manual";
  } catch {}
  document.documentElement.dataset.pret = "";
  suivre(ancre());
  new ResizeObserver(() => {
    taille();
    for (const q of ["oeil", "verre", "rep"]) caler(q);
  }).observe($("cote"));
  new ResizeObserver(taille).observe($("cadre"));
  addEventListener("resize", taille);
  document.fonts?.ready.then(() => {
    if (ouvert) {
      dessinerMonture();
      composer(clin);
      dessiner();
    }
  });
  setTimeout(cligner, 5000);
  veiller();
  /* fin : les essais automatiques posent ici leur porte d'entrée (notes/tests/skiascopie/site.mjs) */
})();
