/* Les factures de l'ouverture, en trois dimensions (WebGL 2, sans bibliothèque).
   Cinq feuilles A4 de papier, éclairées par trois lumières dont une à contre-jour ;
   l'encre ordinaire s'efface, ce qu'il faut retenir reste et s'allume.
   Rendu en lumière linéaire haute dynamique, halo, puis étalonnage.
   creer() renvoie null si l'appareil ne sait pas faire : la page garde alors l'image fixe. */

const N = 72, M = 30;             // segments en longueur et en largeur
const LARG = 3, LONG = 4.243;     // A4
const TX = 1024, TY = 1448;

const V_RUBAN = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 a; uniform sampler2D axe; uniform mat4 pv;
out vec3 P; out vec3 Nn; out vec2 uv; out vec3 T;
void main(){
  int i=int(a.y*${(N - 1).toFixed(1)}+.5);
  vec3 c=texelFetch(axe,ivec2(i,0),0).xyz, t=texelFetch(axe,ivec2(i,1),0).xyz; vec4 b4=texelFetch(axe,ivec2(i,2),0);
  vec3 b=b4.xyz, n=cross(t,b); float x=a.x*${(LARG / 2).toFixed(3)}, k=b4.w;
  P=c+b*x+n*k*x*x; Nn=normalize(n-b*2.*k*x); T=t; uv=vec2(a.x*.5+.5,a.y);
  gl_Position=pv*vec4(P,1.);
}`;
const F_RUBAN = `#version 300 es
precision highp float;
in vec3 P; in vec3 Nn; in vec2 uv; in vec3 T; out vec4 o;
uniform sampler2D encre; uniform vec3 oeil; uniform float front, lueur, temps, foyer, jour; uniform vec2 spot;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
  vec3 V=normalize(oeil-P); bool dos=!gl_FrontFacing; vec3 n=normalize(Nn)*(dos?-1.:1.);
  float fibre=b(uv*vec2(640.,905.))*.6+b(uv*vec2(130.,184.))*.4;
  n=normalize(n+(fibre-.5)*.035*vec3(1,.6,.2));
  /* pli de la lettre, en trois volets */
  float p1=(uv.y-.335)*70., p2=(uv.y-.668)*70.;
  n=normalize(n+T*(exp(-p1*p1)*p1-exp(-p2*p2)*p2)*.42);
  float d=length(oeil-P), flou=clamp(abs(d-foyer)*.3-.35,0.,3.);
  vec4 tx=textureLod(encre,vec2(uv.x,uv.y),flou+max(0.,log2(length(fwidth(uv)*vec2(${TX}.,${TY}.)))-.4));
  float seuil=uv.y*.9+b(uv*vec2(9.,13.))*.16;
  float reste=smoothstep(front-.1,front+.12,seuil);
  float ink=tx.r*mix(.36,.95,reste), or_=tx.g;
  if(dos){ink*=.1;or_*=.12;}
  vec3 papier=vec3(.90,.89,.865)*(.965+.05*fibre);
  papier*=mix(vec3(1.,.975,.93),vec3(1.),reste);
  vec3 alb=mix(papier,vec3(.045,.045,.10),ink);
  alb=mix(alb,vec3(.30,.19,.04),or_*.9);
  vec3 L1=normalize(vec3(-5.2,4.4,1.6)-P), L2=normalize(vec3(5.2,2.2,-3.2)-P), L3=normalize(vec3(-4.,-3.,2.)-P);
  vec2 pc=P.xy-vec2(spot.x,spot.y); float cone=exp(-dot(pc,pc)*.16);
  float d1=max(0.,(dot(n,L1)+.12)/1.12), d2=max(0.,dot(n,L2)), tr=max(0.,dot(-n,L2)), tr1=max(0.,dot(-n,L1));
  vec3 c=alb*(vec3(1.,.95,.87)*d1*.74*cone+vec3(1.,.62,.24)*d2*1.1+vec3(.42,.44,1.)*max(0.,dot(n,L3))*.05+vec3(.016,.015,.021));
  c+=alb*vec3(1.,.55,.18)*(tr*.3+tr1*.10*cone)*(1.-ink*.75);
  vec3 H=normalize(L1+V); float s=pow(max(0.,dot(n,H)),46.); vec3 H2=normalize(L2+V);
  c+=vec3(1.,.96,.9)*s*.10*cone+vec3(1.,.72,.34)*pow(max(0.,dot(n,H2)),26.)*.55;
  float fr=pow(1.-max(0.,dot(n,V)),4.); c+=vec3(1.,.74,.38)*fr*.5*(d2+tr*.6+.06);
  /* tranche et creux de l'enroulement */
  c*=mix(.55,1.,smoothstep(0.,.02,min(uv.x,1.-uv.x)+.012));
  c*=dos?.72:1.;
  float flot=.82+.18*sin(temps*1.3-uv.y*14.);
  c+=vec3(1.,.52,.10)*or_*lueur*flot*(dos?.3:2.2);
  c*=jour*smoothstep(19.,8.,d);
  o=vec4(c,1.);
}`;
const V_PLEIN = `#version 300 es
out vec2 q; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const F_FOND = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec2 centre; uniform float ratio,temps;
void main(){vec2 p=(q-centre)*vec2(ratio,1.);float r=length(p*vec2(.8,1.));
 vec3 c=vec3(.0016,.0014,.0020)+vec3(.020,.0105,.0032)*exp(-r*r*4.2)+vec3(.0022,.0023,.0075)*exp(-dot(p-vec2(-.7,-.3),p-vec2(-.7,-.3))*3.);
 o=vec4(c,1.);}`;
const V_POUSS = `#version 300 es
layout(location=0) in vec4 a; uniform mat4 pv; uniform float temps,px; uniform vec3 oeil; out float f;
void main(){vec3 p=a.xyz;p.y=mod(p.y+temps*.06*(.4+a.w)+4.,8.)-4.;p.x+=sin(temps*.2+a.w*40.)*.25;
 float d=length(oeil-p),flou=abs(d-7.)*.55;gl_Position=pv*vec4(p,1.);gl_PointSize=min((.018+flou*.035)*px/d,px*.05);f=.5/(1.+flou*flou*9.)*(.3+.7*fract(a.w*7.));}`;
const F_POUSS = `#version 300 es
precision mediump float; in float f; out vec4 o; void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vec3(1.,.74,.42)*f*smoothstep(1.,.75,r),1.);}`;
const F_CLAIR = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; uniform vec2 d; uniform float s;
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)-.5;c+=min(texture(t,q+k*d*2.).rgb,vec3(8.));}c*=.25;
 float l=max(c.r,max(c.g,c.b));o=vec4(c*max(0.,l-s)/max(l,1e-4),1.);}`;
const F_FLOU = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){vec3 c=texture(t,q).rgb*.1964;c+=(texture(t,q+d*1.411).rgb+texture(t,q-d*1.411).rgb)*.2969;c+=(texture(t,q+d*3.294).rgb+texture(t,q-d*3.294).rgb)*.0945;c+=(texture(t,q+d*5.176).rgb+texture(t,q-d*5.176).rgb)*.0104;o=vec4(c,1.);}`;
const F_FIN = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D t,b1,b2,b3; uniform float temps,voile; uniform vec2 taille;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
void main(){vec2 v=q-.5;vec3 c=texture(t,q).rgb;
 c+=texture(b1,q).rgb*.30+texture(b2,q).rgb*.34+texture(b3,q).rgb*.42;
 c*=1.-dot(v,v)*.55; c=pow(aces(c*1.02),vec3(1./2.2));
 c+=(h(q*taille+fract(temps)*61.)-.5)*.022;
 vec3 nuit=vec3(8.,7.,9.)/255.; c=mix(c,nuit,voile); c=mix(nuit,c,smoothstep(0.,.16,q.y));
 o=vec4(c,1.);}`;

/* ── Impression : rouge = encre ordinaire, vert = ce qu'il faut retenir ── */
const ENCRE = '#f00', PALE = '#700', OR = '#0f0', MG = 84;
const FACTURES = [
  { nom: 'Équipement de la maison', num: 'F-20418', date: '24 octobre 2025', lignes: [['Machine à café', '189,90'], ['Filtres, lot de 100', '6,40'], ['Livraison', '4,90']], total: '201,20 €' },
  { nom: 'Électricité', cote: 1, num: '2026-11-0087', date: '12 novembre 2026', barres: [4, 5, 7, 9, 8, 6, 4, 3, 3, 4, 6, 8], lignes: [['Abonnement', '16,40'], ['Consommation, 312 kWh', '61,18'], ['Taxes', '9,72']], total: '87,30 €', retenir: ['À garder', '5 ans'] },
  { nom: 'Téléphone et internet', num: 'T-118 204', date: '5 décembre 2026', lignes: [['Forfait mobile', '12,99'], ['Box internet', '31,99'], ['Hors forfait', '0,00']], total: '44,98 €', retenir: ['Prochain prélèvement', '5 janvier'] },
  { nom: 'Garage', cote: 1, num: 'G-3391', date: '3 septembre 2026', lignes: [['Révision', '148,00'], ['Plaquettes de frein', '96,50'], ['Main-d’œuvre, 1 h 30', '112,50']], total: '357,00 €', retenir: ['À garder', 'avec le véhicule'] },
  { nom: 'Travaux de toiture', num: '2026-064', date: '18 juin 2026', lignes: [['Dépose de l’existant', '1 850,00'], ['Couverture, 62 m²', '5 940,00'], ['Zinguerie', '1 120,00']], total: '8 910,00 €', retenir: ['À garder', '10 ans'] },
];
export function imprimer(toile, f, droits, titre = 'Vos droits') {
  toile.width = TX; toile.height = TY;
  const g = toile.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, TX, TY);
  g.globalCompositeOperation = 'lighter';
  const ecrire = (t, x, y, c, k = 30, gras = 400, fin = 'left') => { g.font = `${gras} ${k}px "DM Sans",sans-serif`; g.fillStyle = c; g.textAlign = fin; g.fillText(t, x, y); };
  const trait = (y, c = PALE, h = 2) => { g.fillStyle = c; g.fillRect(MG, y, TX - 2 * MG, h); };
  /* titre du côté qui dépasse derrière la première feuille */
  const X = f.cote ? TX - MG : MG, S = f.cote ? 'right' : 'left', X2 = TX - X, S2 = f.cote ? 'left' : 'right';
  ecrire('Facture', X, 128, ENCRE, 40, 600, S);
  ecrire(`N° ${f.num}`, X2, 110, ENCRE, 27, 400, S2); ecrire(f.date, X2, 148, ENCRE, 27, 400, S2);
  g.font = '400 84px "DM Sans"'; ecrire(f.nom, X, 254, ENCRE, Math.min(92, 84 * (TX - 2 * MG) / g.measureText(f.nom).width), 400, S);
  let y = 330;
  if (f.barres) { f.barres.forEach((h, i) => { g.fillStyle = i === 3 ? ENCRE : PALE; g.fillRect(MG + i * 72, y + 150 - h * 15, 50, h * 15); }); y += 195; }
  else { ['Client', '12 rue du Commerce', '75000 Paris'].forEach((t, i) => ecrire(t, MG, y + 26 + i * 36, i ? PALE : ENCRE, 26)); y += 150; }
  trait(y, ENCRE, 3); y += 48;
  f.lignes.forEach(([a, b]) => { ecrire(a, MG, y, ENCRE, 31); ecrire(b, TX - MG, y, ENCRE, 31, 400, 'right'); trait(y + 22); y += 66; });
  y += 14; ecrire('Total', MG, y + 20, ENCRE, 42, 600); ecrire(f.total, TX - MG, y + 20, ENCRE, 50, 600, 'right'); y += 78;
  if (droits) {
    trait(y, OR, 4); y += 78; ecrire(titre, MG, y, OR, 66, 500); y += 62;
    droits.forEach(([a, b]) => { ecrire(a, MG, y, OR, 32); y += 56; ecrire(b, MG, y, OR, 56, 600); y += 66; });
  } else if (f.retenir) { trait(y, OR, 4); y += 74; ecrire(f.retenir[0], X, y, OR, 44, 400, S); ecrire(f.retenir[1], X, y + 96, OR, 96, 500, S); y += 150; }
  if (y < TY - 210) for (let i = 0; i < 4; i++) { g.fillStyle = PALE; g.fillRect(MG, TY - 178 + i * 24, (TX - 2 * MG) * [1, .94, .98, .52][i], 7); }
  return toile;
}

const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
const nor = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const doux = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function creer(toile, options = {}) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!options.capture });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) || /* Safari : souvent la seconde */ gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < TY) return null;
  gl.getExtension('OES_texture_float_linear');
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((x) => gl.getShaderInfoLog(x)).join());
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  };
  let P;
  try { P = { ruban: prog(V_RUBAN, F_RUBAN), fond: prog(V_PLEIN, F_FOND), pouss: prog(V_POUSS, F_POUSS), clair: prog(V_PLEIN, F_CLAIR), flou: prog(V_PLEIN, F_FLOU), fin: prog(V_PLEIN, F_FIN) }; }
  catch (e) { if (options.capture) throw e; return null; }

  /* maillage */
  const som = new Float32Array(N * (M + 1) * 2), ind = new Uint16Array((N - 1) * M * 6);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i <= M; i++) { som[k++] = i / M * 2 - 1; som[k++] = j / (N - 1); }
  for (let j = 0, k = 0; j < N - 1; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, b = a + M + 1; ind.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  const vao = (don, n, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, don, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; };
  const vRuban = vao(som, 2, ind), vVide = gl.createVertexArray();
  let g = 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const NP = 90, vPouss = vao(new Float32Array(Array.from({ length: NP }, () => [alea() * 11 - 5.5, alea() * 8 - 4, alea() * 9 - 5, alea()]).flat()), 4);

  /* textures */
  const tex = (min, mag = gl.LINEAR) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const tEncre = FACTURES.map(() => tex(gl.LINEAR_MIPMAP_LINEAR)), tAxe = tex(gl.NEAREST, gl.NEAREST);
  const papier = document.createElement('canvas');
  function poser(i, liste, facture, titre) {
    imprimer(papier, { ...FACTURES[i], ...facture }, liste, titre);
    gl.bindTexture(gl.TEXTURE_2D, tEncre[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, papier);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  for (let i = 1; i < FACTURES.length; i++) poser(i);
  const droits = (liste, facture, titre) => poser(0, liste, facture, titre);
  const axe = new Float32Array(N * 3 * 4);

  /* cibles de rendu */
  let W = 0, H = 0, cibles = null;
  const cible = (w, h) => { const t = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  function dimensionner(w, h) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    if (w === W && h === H) return true;
    W = toile.width = w; H = toile.height = h;
    if (cibles) { cibles.tout.forEach((c) => { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.f); }); gl.deleteFramebuffer(cibles.ms); cibles.rb.forEach((r) => gl.deleteRenderbuffer(r)); }
    const ms = gl.createFramebuffer(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer();
    const n = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA16F, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
    const sain = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    const net = cible(W, H), bl = [4, 8, 20].map((k) => [0, 1].map(() => cible(Math.max(2, W / k | 0), Math.max(2, H / k | 0))));
    cibles = { ms, rb: [rc, rd], net, bl, tout: [net, ...bl.flat()] };
    return sain;
  }

  /* Chaque feuille : place par rapport à la première, orientation, courbure, part de lumière. */
  const FEUILLES = [
    { x: 0, y: 0, z: 0, l: 0, r: 0, t: 0, c: .55, j: 1, d: 0 },
    { x: 2.05, y: 1.15, z: -2.6, l: -.1, r: -.26, t: .35, c: .9, j: .62, d: 1.7 },
    { x: -1.95, y: 1.95, z: -3.8, l: .3, r: .2, t: -.1, c: -.6, j: .5, d: 3.1 },
    { x: 2.35, y: -2.2, z: -1.9, l: -.2, r: .16, t: -.3, c: -.8, j: .6, d: 4.4 },
    { x: -2.05, y: -2.3, z: -2.4, l: .3, r: -.24, t: .3, c: .8, j: .5, d: 5.8 },
  ];
  /* Ligne médiane : l'angle varie le long de la feuille, on l'intègre pour obtenir la courbe. */
  function courber(t, e, q) {
    const pas = LONG / (N - 1), h = t * .5 + q.d; let y = 0, z = 0, x = 0; const pts = [], tg = [], bi = [];
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1);
      const f = q.c * (.5 - s) * 1.15 + .13 * Math.sin(s * 5.2 - h * 1.1) + (q.c > 0 ? 1.15 : -.9) * Math.pow(doux(.72, 1.06, s), 1.6);
      const vr = e.vrille * (s - .5) + .07 * Math.sin(s * 3 + h * .7);
      const T = nor([.05 * Math.sin(s * 4 + h * .5), -Math.cos(f), Math.sin(f)]);
      let B = nor([1, 0, 0].map((v, k) => v - T[k] * T[0])); const Nn = vec(T, B);
      B = B.map((v, k) => v * Math.cos(vr) + Nn[k] * Math.sin(vr));
      x += T[0] * pas; y += T[1] * pas; z += T[2] * pas;
      pts.push([x, y, z]); tg.push(T); bi.push(B);
    }
    const c = pts[N >> 1], la = e.lacet + q.l + .05 * Math.sin(h * .6), ro = e.roulis + q.r + .03 * Math.sin(h * .5 + 1), ta = q.t + .05 * Math.sin(h * .43 + 2);
    const cy = Math.cos(la), sy = Math.sin(la), cr = Math.cos(ro), sr = Math.sin(ro), ct = Math.cos(ta), st = Math.sin(ta);
    const tour = ([a, b0, d0]) => { const b = b0 * ct - d0 * st, d = b0 * st + d0 * ct, X = a * cy + d * sy, Z = -a * sy + d * cy; return [X * cr - b * sr, X * sr + b * cr, Z]; };
    const k0 = 1 + e.ecart, bas = .09 * Math.sin(h * .8);
    const px = e.x + q.x * k0, py = e.y + q.y * k0 + bas, pz = e.z + q.z * (1 + e.ecart * .5);
    for (let i = 0; i < N; i++) {
      const p = tour(pts[i].map((v, k) => v - c[k])), k = i * 4;
      axe.set([p[0] + px, p[1] + py, p[2] + pz, 0], k); axe.set([...tour(tg[i]), 0], N * 4 + k);
      axe.set([...tour(bi[i]), .035 + .05 * doux(.75, 1, i / N)], N * 8 + k);
    }
  }

  const plein = (p, dest, f) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dest ? dest.f : null); gl.viewport(0, 0, dest ? dest.w : W, dest ? dest.h : H); gl.useProgram(p.p); f(p.u); gl.bindVertexArray(vVide); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const lier = (u, n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };

  function rendre(t, e) {
    if (!cibles) return;
    const oeil = [e.ox, e.oy, e.recul], ratio = W / H, z = nor(oeil.map((v, i) => v - [e.ox * .3, e.oy * .3, 0][i])), xx = nor(vec([0, 1, 0], z)), yy = vec(z, xx);
    const vue = new Float32Array([xx[0], yy[0], z[0], 0, xx[1], yy[1], z[1], 0, xx[2], yy[2], z[2], 0, -sca(xx, oeil), -sca(yy, oeil), -sca(z, oeil), 1]);
    const f = 1 / Math.tan(.31), pr = new Float32Array([f / ratio, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.01, -1, 0, 0, -.2, 0]), pv = mul(pr, vue);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    plein(P.fond, { f: cibles.ms, w: W, h: H }, (u) => { gl.uniform2f(u.centre, .5 + e.x / (e.recul * .31 * 2 * ratio), .5 + e.y / (e.recul * .31 * 2)); gl.uniform1f(u.ratio, ratio); });
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P.ruban.p); const u = P.ruban.u;
    gl.uniformMatrix4fv(u.pv, false, pv); gl.uniform3fv(u.oeil, oeil); gl.uniform1f(u.front, e.front); gl.uniform1f(u.lueur, e.lueur); gl.uniform1f(u.temps, t); gl.uniform1f(u.foyer, e.recul - .2); gl.uniform2f(u.spot, e.x - .7, e.y + 1.7);
    gl.bindVertexArray(vRuban);
    FEUILLES.forEach((q, i) => {
      courber(t, e, q);
      lier(u.encre, 1, tEncre[i]); lier(u.axe, 0, tAxe);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 3, 0, gl.RGBA, gl.FLOAT, axe);
      gl.uniform1f(u.jour, (i ? q.j * (1 - .45 * e.retrait) : 1) * (e.clarte || 1));
      gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0);
    });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    gl.useProgram(P.pouss.p); gl.uniformMatrix4fv(P.pouss.u.pv, false, pv); gl.uniform1f(P.pouss.u.temps, t); gl.uniform1f(P.pouss.u.px, H * f / 2); gl.uniform3fv(P.pouss.u.oeil, oeil);
    gl.bindVertexArray(vPouss); gl.drawArrays(gl.POINTS, 0, NP);
    gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, cibles.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, cibles.net.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    let src = cibles.net;
    cibles.bl.forEach(([a, b], i) => {
      plein(P.clair, a, (v) => { lier(v.t, 0, src.t); gl.uniform2f(v.d, 1 / a.w / 2, 1 / a.h / 2); gl.uniform1f(v.s, i ? 0 : .82); });
      plein(P.flou, b, (v) => { lier(v.t, 0, a.t); gl.uniform2f(v.d, 1.3 / a.w, 0); });
      plein(P.flou, a, (v) => { lier(v.t, 0, b.t); gl.uniform2f(v.d, 0, 1.3 / a.h); });
      src = a;
    });
    plein(P.fin, null, (v) => { lier(v.t, 0, cibles.net.t); cibles.bl.forEach(([a], i) => lier(v[`b${i + 1}`], i + 1, a.t)); gl.uniform1f(v.temps, t); gl.uniform1f(v.voile, e.voile); gl.uniform2f(v.taille, W, H); });
  }
  return { droits, dimensionner, rendre, gl };
}
