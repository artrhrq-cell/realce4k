{
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x,a,b) => Math.min(b, Math.max(a, x));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtT = s => { s = Math.max(0, s||0); const m = Math.floor(s/60), x = Math.floor(s - m*60); return String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'); };
let uid = 1; const nid = p => p + (uid++) + Math.random().toString(36).slice(2,6);
const hash = n => { const x = Math.sin(n*127.1+311.7)*43758.5453; return x - Math.floor(x); };
function toast(msg){ const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('toasts').append(t); setTimeout(() => t.remove(), 2600); }
const EASE = {
  linear: x => x,
  suave: x => x<.5 ? 4*x*x*x : 1-Math.pow(-2*x+2,3)/2,
  forte: x => x>=1 ? 1 : 1-Math.pow(2,-10*x),
  elastico: x => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); }
};
const I = {
  cut:'<path d="M12 3v18"/><path d="M8 7 5 4M16 7l3-3M8 17l-3 3M16 17l3 3"/>',
  vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  filt:'<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>',
  adj:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  left:'<path d="M11 6 5 12l6 6M19 12H5"/>', right:'<path d="m13 6 6 6-6 6M5 12h14"/>',
  del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  mus:'<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  txt:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  cap:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15h4M13 15h4M7 11h10"/>',
  star:'<path d="m4 20 10-10M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.6 1.4L21 13l-1.4.6L19 15l-.6-1.4L17 13l1.4-.6z"/>',
  fx:'<path d="M12 3l2.2 5.5L20 9l-4.5 3.8L17 19l-5-3.2L7 19l1.5-6.2L4 9l5.8-.5z"/>',
  ratio:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6"/>',
  cmp:'<path d="M12 3v18M8 6H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3M16 6h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-3"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  tr:'<path d="M4 5l7 7-7 7M20 5l-7 7 7 7"/>',
  ext:'<path d="M12 4v10M8 10l4 4 4-4M5 20h14"/>',
  sfx:'<path d="M3 12h2l2-6 3 12 3-9 2 6 2-3h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'
};
const ico = k => `<svg viewBox="0 0 24 24">${I[k]}</svg>`;
const EDIT_BTNS = ['play','topExp','cmpB','splitB'];

/* ============ estado ============ */
const ADJ0 = {bri:0,con:0,sat:0,exp:0,temp:0,sh:0};
const FX0 = {mov:'none', amt:.5, ease:'suave', glow:0, blur:0, bin:0, glitch:0};
const PRE = {
  leve:{clar:.5,sharp:.8,fine:.4,contr:.6,sat:1.1,grain:0},
  padrao:{clar:.8,sharp:1.2,fine:.6,contr:1,sat:1.2,grain:0},
  forte:{clar:1.2,sharp:1.7,fine:.9,contr:1.3,sat:1.3,grain:.15}
};
let RE = {on:true, ...PRE.padrao};
try{ const s = JSON.parse(localStorage.getItem('realce4k')||'null'); if(s) RE = {...RE, ...s}; }catch(e){}
const saveRE = () => { try{ localStorage.setItem('realce4k', JSON.stringify(RE)); }catch(e){} };
const MOBILE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
let LITE = MOBILE; try{ const l = localStorage.getItem('realce4k_lite'); if(l!==null) LITE = l==='1'; }catch(e){}
let RES = '4k'; try{ RES = localStorage.getItem('realce4k_res') || '4k'; }catch(e){}
let st = {ratio:'auto', fit:'cover', clips:[], texts:[], music:[], capScript:'', cap:{preset:'viral', n:3, y:.72, size:.065}};
const media = {};
let total = 0, curT = 0, sel = null;
const BIG_FILE = 250*1048576; /* acima disso não decodificamos o áudio na memória */

function layout(){
  let t = 0; const C = st.clips;
  C.forEach((c,i) => { c._s = t; const d = c.out - c.in, n = C[i+1];
    c._td = n && c.tr.type!=='none' ? Math.min(c.tr.dur, d/2, (n.out-n.in)/2) : 0; t += d - c._td; });
  total = C.length ? C[C.length-1]._s + (C[C.length-1].out - C[C.length-1].in) : 0;
}
const snap = () => JSON.stringify(st, (k,v) => k[0]==='_' ? undefined : v);
let hist = [], fut = [], saved = snap();
function commit(){ const s = snap(); if(s===saved) return; hist.push(saved); if(hist.length>60) hist.shift(); fut = []; saved = s; updUndo(); }
function restore(s){ st = JSON.parse(s); saved = s; if(sel && !findSel()) sel = null; refreshAll(); }
$('undo').onclick = () => { if(!hist.length) return; fut.push(snap()); restore(hist.pop()); updUndo(); toast('Desfeito'); };
$('redo').onclick = () => { if(!fut.length) return; hist.push(snap()); restore(fut.pop()); updUndo(); toast('Refeito'); };
function updUndo(){ $('undo').disabled = !hist.length; $('redo').disabled = !fut.length; }

/* ============ curva de contraste ============ */
function curveData(k){
  const P = [[0,0],[.12,.07],[.5,.5],[.85,.9],[1,1]].map(([x,y]) => [x, x + k*(y-x)]);
  const n = P.length, m = [], t = [];
  for(let i=0;i<n-1;i++) m.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  t[0] = m[0]; t[n-1] = m[n-2];
  for(let i=1;i<n-1;i++) t[i] = m[i-1]*m[i] <= 0 ? 0 : (m[i-1]+m[i])/2;
  for(let i=0;i<n-1;i++){ if(m[i]===0){ t[i]=t[i+1]=0; continue; }
    const a=t[i]/m[i], b=t[i+1]/m[i], s=a*a+b*b; if(s>9){ const q=3/Math.sqrt(s); t[i]=q*a*m[i]; t[i+1]=q*b*m[i]; } }
  const out = new Uint8Array(256*4);
  for(let j=0;j<256;j++){ const x=j/255; let i=0; while(i<n-2 && x>P[i+1][0]) i++;
    const h=P[i+1][0]-P[i][0], u=(x-P[i][0])/h, u2=u*u, u3=u2*u;
    const y=(2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*t[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*t[i+1];
    out[j*4] = Math.round(clamp(y,0,1)*255); out[j*4+3]=255; }
  return out;
}

/* ============ WebGL ============ */
const cv = $('gl'), ov = $('ov'), octx = ov.getContext('2d');
const gl = cv.getContext('webgl2', {preserveDrawingBuffer:true, antialias:false, premultipliedAlpha:false});
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler3D; in vec2 v; out vec4 o; const vec3 W=vec3(.2126,.7152,.0722);`;
const FS = {
  copy: HEAD+`uniform sampler2D t; uniform vec2 sc;
    void main(){ vec2 uv=(v-.5)*sc+.5; o = (uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) ? vec4(0,0,0,1) : vec4(texture(t,uv).rgb,1); }`,
  blur: HEAD+`uniform sampler2D t; uniform vec2 dir; uniform float sg;
    void main(){ vec3 s=vec3(0); float w=0.; float r=ceil(sg*3.);
      for(int i=-12;i<=12;i++){ float f=float(i); if(abs(f)>r) continue; float k=exp(-f*f/(2.*sg*sg)); s+=k*texture(t,v+dir*f).rgb; w+=k; }
      o=vec4(s/w,1); }`,
  comb: HEAD+`uniform sampler2D O,Bb,Bs,L; uniform sampler3D LU; uniform vec2 px;
    uniform float clar,sharp,fine,sat,lamt,lsz,bri,con,csat,expo,temp,csh;
    float lu(float x){ return texture(L,vec2(x*255./256.+.5/256.,.5)).r; }
    void main(){
      vec3 c=texture(O,v).rgb, bb=texture(Bb,v).rgb, bs=texture(Bs,v).rgb;
      vec3 n=(texture(O,v+vec2(px.x,0)).rgb+texture(O,v-vec2(px.x,0)).rgb+texture(O,v+vec2(0,px.y)).rgb+texture(O,v-vec2(0,px.y)).rgb)*.25;
      vec3 x=clamp(c+vec3(clar*dot(c-bb,W)),0.,1.);
      x=vec3(lu(x.r),lu(x.g),lu(x.b));
      float l=dot(x,W); x=mix(vec3(l),x,sat);
      if(lamt>0.){ vec3 q=clamp(x,0.,1.)*(lsz-1.)/lsz+.5/lsz; x=mix(x,texture(LU,q).rgb,lamt); }
      x*=exp2(expo); x+=bri; x=(x-.5)*con+.5; x+=vec3(temp*.07,temp*.01,-temp*.07);
      float l2=dot(x,W); x=mix(vec3(l2),x,csat);
      x+=vec3((sharp+csh)*dot(c-bs,W)+fine*dot(c-n,W));
      o=vec4(clamp(x,0.,1.),1); }`,
  fin: HEAD+`uniform sampler2D P0,P1,Q0,Q1,O0,MT; uniform vec2 opx,ores,ctr,mbd;
    uniform vec3 xA,xB,mcol; uniform float split,line,osh,grain,seed,zoom,blA,blB,glA,glB,prA,prB,mixm,pp,black,flash,glit,mbr,matte;
    float h1(float n){ return fract(sin(n)*43758.5453); }
    vec3 sp(sampler2D P, vec2 u, vec2 d){ vec3 c=texture(P,u).rgb;
      vec3 b=(texture(P,u+vec2(d.x,0)).rgb+texture(P,u-vec2(d.x,0)).rgb+texture(P,u+vec2(0,d.y)).rgb+texture(P,u-vec2(0,d.y)).rgb)*.25;
      return c+vec3(osh*dot(c-b,W)); }
    vec3 mb(sampler2D P, vec2 u, vec2 d){
      if(length(mbd)+mbr<.002) return sp(P,u,d);
      vec3 s=vec3(0); for(int i=0;i<12;i++){ float f=float(i)/11.-.5; s+=texture(P,clamp(u+mbd*f+(u-.5)*mbr*f,0.,1.)).rgb; } return s/12.; }
    vec3 clipC(sampler2D P, sampler2D Q, vec2 uv, vec3 X, float bl, float glo, float pr, vec2 d){
      vec3 c; vec2 u=(uv-.5)/X.x+.5-X.yz;
      if(pr>0.){ vec2 ub=(uv-.5)/(X.x*1.14)+.5-X.yz*.3; vec3 bg=texture(Q,clamp(ub,0.,1.)).rgb*.62;
        vec2 uf=(uv-.5)/(X.x*.84)+.5-X.yz*1.3;
        float e=step(0.,uf.x)*step(uf.x,1.)*step(0.,uf.y)*step(uf.y,1.);
        float sh=1.-.45*smoothstep(.06,0.,min(min(uf.x,1.-uf.x),min(uf.y,1.-uf.y))+.03)*(1.-e);
        c = e>.5 ? mb(P,uf,d) : bg*sh; }
      else c=mb(P,clamp(u,0.,1.),d);
      vec3 q=texture(Q,clamp(u,0.,1.)).rgb;
      c=mix(c,q,clamp(bl,0.,1.)); vec3 hi=max(q-.62,0.); c+=hi*glo*1.9*(1.-smoothstep(.7,1.,dot(c,W))*.6);
      return c; }
    void main(){
      vec2 uv=ctr+(v-.5)/zoom, d=opx/zoom; vec3 col;
      if(glit>0.){ float b=floor(uv.y*22.+seed*3.); if(h1(b+seed)>1.-glit*.55) uv.x+=(h1(b*7.+seed)-.5)*glit*.16; }
      if(v.x<split){
        vec3 a=clipC(P0,Q0,uv,xA,blA,glA,prA,d);
        if(mixm<.5) col=a;
        else { vec3 b=clipC(P1,Q1,uv,xB,blB,glB,prB,d);
          if(mixm<1.5) col=mix(a,b,pp);
          else if(mixm<2.5){ float e=smoothstep(pp-.035,pp+.035,v.x*.85+(1.-v.y)*.15); col=mix(b,a,e); }
          else if(mixm<3.5) col= pp<.5 ? a : b;
          else col= v.x<1.-pp ? a : b; }
        if(glit>0.){ float s=glit*.018; col.r=mix(col.r,texture(P0,clamp(uv+vec2(s,0),0.,1.)).r,glit*.7); col.b=mix(col.b,texture(P0,clamp(uv-vec2(s,0),0.,1.)).b,glit*.7);
          col+= (h1(floor(v.y*300.)+seed)-.5)*glit*.12; }
        col=mix(col,vec3(1),flash); col*=1.-black;
        float g=fract(sin(dot(floor(v*ores)+seed,vec2(12.9898,78.233)))*43758.5453)-.5; col+=g*grain*.09;
        if(matte>0.){ float m=texture(MT,v).r; col=mix(mcol,col,m); }
      } else col=texture(O0,uv).rgb;
      if(line>0. && abs(v.x-split)<line) col=vec3(1);
      o=vec4(clamp(col,0.,1.),1); }`
};
const prog = {};
let curveTex, curveK = -1, mtTex;
function mkTex(w,h){
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,a,b);
  if(w) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  return t;
}
function mkTarget(w,h){ const t=mkTex(w,h), f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); return {t,f,w,h}; }
if(gl){
  const sh = (t,s) => { const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const vs = sh(gl.VERTEX_SHADER, VS);
  for(const k in FS){
    const p = gl.createProgram(); gl.attachShader(p,vs); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS[k])); gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){ const a=gl.getActiveUniform(p,i); u[a.name]=gl.getUniformLocation(p,a.name); }
    prog[k] = {p,u};
  }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  curveTex = mkTex(); mtTex = mkTex(1,1);
}
function projAspect(){
  if(st.ratio!=='auto'){ const [a,b] = st.ratio.split(':').map(Number); return a/b; }
  const c = st.clips[0], m = c && media[c.mid]; return m ? m.w/m.h : 9/16;
}
/* dois tamanhos de trabalho: leve para reproduzir, completo para pausa e exportação */
const POOL = {lo:null, hi:null}; let poolA = 0;
function mkPool(short){
  const A = projAspect(); let w, h; if(A<1){ w = short; h = Math.round(short/A/2)*2; } else { h = short; w = Math.round(short*A/2)*2; }
  const qw = Math.max(2, Math.round(w/4)), qh = Math.max(2, Math.round(h/4));
  return {w, h, k:short/1080, TA:mkTarget(w,h), QT:mkTarget(qw,qh),
    S:[0,1].map(() => ({src:mkTex(), O:mkTarget(w,h), Bb:mkTarget(w,h), Bs:mkTarget(w,h), P:mkTarget(w,h), Q:mkTarget(qw,qh)}))};
}
function freePool(p){ if(!p) return; const del = x => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); };
  del(p.TA); del(p.QT); for(const s of p.S){ gl.deleteTexture(s.src); for(const k of ['O','Bb','Bs','P','Q']) del(s[k]); } }
function ensureWork(){
  const A = projAspect(); if(POOL.lo && Math.abs(A-poolA) < 1e-4) return;
  freePool(POOL.lo); freePool(POOL.hi); POOL.hi = null; POOL.lo = mkPool(540); poolA = A;
}
function hiPool(){ if(!POOL.hi) POOL.hi = mkPool(1080); return POOL.hi; }
function dropHi(){ if(POOL.hi){ freePool(POOL.hi); POOL.hi = null; } }
function pass(name, target, tex, uni){
  const {p,u} = prog[name]; gl.useProgram(p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.f : null);
  gl.viewport(0,0, target ? target.w : cv.width, target ? target.h : cv.height);
  let i = 0; for(const k in tex){ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(k==='LU' ? gl.TEXTURE_3D : gl.TEXTURE_2D, tex[k]); gl.uniform1i(u[k],i++); }
  for(const k in uni){ const v = uni[k]; if(!u[k]) continue;
    if(Array.isArray(v)) (v.length===3 ? gl.uniform3fv : gl.uniform2fv).call(gl, u[k], v); else gl.uniform1f(u[k],v); }
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ============ LUTs ============ */
const c8 = x => Math.round(clamp(x,0,1)*255);
const lum = (r,g,b) => .2126*r+.7152*g+.0722*b;
function genLut(f, n=17){
  const d = new Uint8Array(n*n*n*4); let i = 0;
  for(let b=0;b<n;b++) for(let g=0;g<n;g++) for(let r=0;r<n;r++){
    const o = f(r/(n-1),g/(n-1),b/(n-1)); d[i++]=c8(o[0]); d[i++]=c8(o[1]); d[i++]=c8(o[2]); d[i++]=255; }
  return {size:n, data:d};
}
const BUILT = [
  ['Nenhuma', null],
  ['Quente', (r,g,b) => [r*1.05+.02, g*1.01+.005, b*.88]],
  ['Frio', (r,g,b) => [r*.9, g*.99+.005, b*1.06+.03]],
  ['Cinema', (r,g,b) => { const l=lum(r,g,b), s=1-l; return [r-.07*s+.08*l, g+.02*s+.02*l, b+.08*s-.09*l]; }],
  ['Vibrante', (r,g,b) => { const l=lum(r,g,b); return [l+(r-l)*1.35, l+(g-l)*1.35, l+(b-l)*1.35]; }],
  ['Vintage', (r,g,b) => { const l=lum(r,g,b), w=[l*1.05,l*.97,l*.8]; return [r*.85+.08, g*.82+.08, b*.72+.1].map((v,i)=>v*.85+w[i]*.15); }],
  ['P&B contraste', (r,g,b) => { const l=lum(r,g,b), z=.3*l+.7*l*l*(3-2*l); return [z,z,z]; }]
];
let lutList = BUILT.map(([name,f]) => f ? {name, ...genLut(f)} : {name, size:0, data:null});
const lutTex = {};
function lutFor(name){
  const l = lutList.find(x => x.name===name); if(!l || !l.data) return null;
  if(!lutTex[name]){ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t);
    for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D,a,b);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,l.size,l.size,l.size,0,gl.RGBA,gl.UNSIGNED_BYTE,l.data);
    lutTex[name] = {tex:t, size:l.size}; }
  return lutTex[name];
}
let idLut = null;
function identityLut(){ if(!idLut){ const d = genLut((r,g,b)=>[r,g,b],2); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D,t);
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,2,2,2,0,gl.RGBA,gl.UNSIGNED_BYTE,d.data); idLut = {tex:t,size:2}; } return idLut; }
function parseCube(text){
  let n = 0; const v = [];
  for(const raw of text.split(/\r?\n/)){ const s = raw.trim(); if(!s || s[0]==='#') continue;
    const k = s.split(/\s+/), key = k[0].toUpperCase();
    if(key==='LUT_3D_SIZE'){ n = parseInt(k[1]); continue; }
    if(key==='LUT_1D_SIZE') throw new Error('é uma LUT 1D; use uma LUT 3D');
    if(/^[-+\d.]/.test(s) && k.length>=3) v.push(+k[0],+k[1],+k[2]); }
  if(!n || n<2 || n>129 || v.length < n*n*n*3) throw new Error('não parece um arquivo .cube válido');
  const d = new Uint8Array(n*n*n*4);
  for(let i=0,j=0;i<n*n*n;i++){ d[j++]=c8(v[i*3]); d[j++]=c8(v[i*3+1]); d[j++]=c8(v[i*3+2]); d[j++]=255; }
  return {size:n, data:d};
}
function swatch(l){
  const cols = [[.85,.45,.35],[.95,.8,.6],[.4,.6,.85],[.15,.15,.18]];
  const m = l.data ? cols.map(([r,g,b]) => { const n=l.size, q=x=>Math.round(x*(n-1)), i=((q(b)*n+q(g))*n+q(r))*4; return [l.data[i],l.data[i+1],l.data[i+2]]; }) : cols.map(c => c.map(c8));
  return `linear-gradient(90deg,${m.map(c=>`rgb(${c.join(',')})`).join(',')})`;
}
const idb = (() => { let p; return () => p || (p = new Promise((ok,no) => { try{ const r = indexedDB.open('realce4k',1);
  r.onupgradeneeded = () => r.result.createObjectStore('luts',{keyPath:'name'}); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }catch(e){ no(e); } })); })();
async function dbDo(mode, fn){ const db = await idb(); return new Promise((ok,no) => { const t = db.transaction('luts',mode), q = fn(t.objectStore('luts')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); }
(async () => { try{ const s = await dbDo('readonly', x => x.getAll()); for(const x of s || []) lutList.push({...x, user:true}); }catch(e){} })();

/* ============ mídia ============ */
const musEl = new Map();
function waitEv(el, ev, ms=6000){ return new Promise((ok,no) => { const t = setTimeout(() => { cl(); ok(); }, ms);
  const f = () => { cl(); ok(); }, e = () => { cl(); no(new Error('erro')); }; const cl = () => { clearTimeout(t); el.removeEventListener(ev,f); el.removeEventListener('error',e); };
  el.addEventListener(ev,f); el.addEventListener('error',e); }); }
function mkVideo(url){ const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.preload = 'auto'; v.src = url; $('media').append(v); return v; }
async function seekV(v, t, coarse){
  if(v.readyState < 1) await waitEv(v, 'loadedmetadata', 8000).catch(()=>{});
  if(coarse && v.fastSeek){ const p = waitEv(v, 'seeked', 250).catch(()=>{}); try{ v.fastSeek(t); }catch(e){ v.currentTime = t; } await p; return; }
  if(Math.abs(v.currentTime - t) < .004 && v.readyState>=2) return;
  const p = waitEv(v, 'seeked', 4000).catch(()=>{}); v.currentTime = t; await p;
  if(v.requestVideoFrameCallback) await Promise.race([new Promise(r => v.requestVideoFrameCallback(() => r())), sleep(50)]); else await sleep(12);
}
async function loadVideoMedia(f){
  const url = URL.createObjectURL(f), v = mkVideo(url);
  try{ if(v.readyState<1) await waitEv(v, 'loadedmetadata', 15000);
    await seekV(v, Math.min(.05, (v.duration||1)/2));
    if(!v.videoWidth || !isFinite(v.duration)) throw new Error('sem imagem');
  }catch(e){ v.remove(); URL.revokeObjectURL(url); return null; }
  const m = {mid:nid('m'), kind:'video', file:f, name:f.name, url, w:v.videoWidth, h:v.videoHeight, dur:v.duration, thumbs:[], tv:v};
  media[m.mid] = m; return m;
}
async function makeThumbs(m){
  const n = clamp(Math.ceil(m.dur*(LITE ? .7 : 1.2)), 4, LITE ? 14 : 30), h = 68, w = Math.round(h*m.w/m.h);
  for(let i=0;i<n;i++){ await seekV(m.tv, (i+.5)/n*m.dur);
    const c = document.createElement('canvas'); c.width = w; c.height = h; try{ c.getContext('2d').drawImage(m.tv,0,0,w,h); }catch(e){}
    m.thumbs[i] = c; if(i%5===4 || i===n-1) schedTL(); if(playing) await sleep(150); }
  try{ m.tv.pause(); m.tv.removeAttribute('src'); m.tv.load(); m.tv.remove(); }catch(e){} m.tv = null;
}
let dctx = null;
const decodeCtx = () => dctx || (dctx = new OfflineAudioContext(2, 1, 48000));
async function decodeAudio(f){ try{ const buf = await f.arrayBuffer(); return await new Promise((ok,no) => { const p = decodeCtx().decodeAudioData(buf, ok, no); if(p && p.then) p.then(ok, no); }); }catch(e){ return null; } }
let bigWarned = false;
async function mediaAudio(m){
  if(m.ab===undefined){
    if(m.file && m.file.size > BIG_FILE){ m.ab = null; if(!bigWarned){ bigWarned = true; toast('Vídeo muito grande: pulei a análise de som para não travar o iPhone'); } }
    else m.ab = await decodeAudio(m.file);
  }
  return m.ab; }
function peaks(ab, n){ const d = ab.getChannelData(0), out = new Float32Array(n), step = Math.max(1, Math.floor(d.length/n));
  for(let i=0;i<n;i++){ let mx = 0; for(let j=i*step, e=Math.min(d.length,(i+1)*step); j<e; j+=8) mx = Math.max(mx, Math.abs(d[j])); out[i] = mx; } return out; }
/* no máximo 3 elementos de vídeo: o iPhone trava com muitos decodificadores abertos */
const VP = [];
function vidOf(c){
  const now = performance.now(); let e = VP.find(x => x.cid===c.id);
  if(!e){ const free = VP.filter(x => now - x.used > 400);
    e = free.find(x => x.mid===c.mid) || (VP.length < 3 ? null : free.sort((a,b) => a.used-b.used)[0] || VP.slice().sort((a,b) => a.used-b.used)[0]);
    if(!e){ e = {v:mkVideo(media[c.mid].url), mid:c.mid}; VP.push(e); }
    else if(e.mid!==c.mid){ e.v.pause(); e.v.src = media[c.mid].url; e.mid = c.mid; e.v.load(); }
    e.cid = c.id; e.up = -1; }
  e.used = now; return e.v;
}
const hasVid = c => { const e = VP.find(x => x.cid===c.id); return e ? e.v : null; };
function musOf(m){ let a = musEl.get(m.id); if(!a){ a = document.createElement('audio'); a.preload = 'auto'; a.src = media[m.mid].url; $('media').append(a); musEl.set(m.id, a); } return a; }
const newClip = m => ({id:nid('c'), mid:m.mid, in:0, out:m.dur, vol:1, mute:false, lut:'Nenhuma', lamt:1, adj:{...ADJ0}, fx:{...FX0}, tr:{type:'none', dur:.5}});
const fxOf = c => c.fx || (c.fx = {...FX0});
const setEditEnabled = on => { for(const id of EDIT_BTNS) $(id).disabled = !on; };

async function addVideos(files){
  if(!files || !files.length) return;
  toast('Carregando vídeo…'); const added = [];
  for(const f of files){ const m = await loadVideoMedia(f); if(!m){ toast(`Não consegui abrir ${f.name}`); continue; } added.push(m); }
  if(!added.length) return;
  const wasEmpty = !st.clips.length;
  for(const m of added) st.clips.push(newClip(m));
  commit(); layout(); ensureWork();
  $('empty').hidden = true; $('cwrap').hidden = false; setEditEnabled(true);
  refreshAll(); if(wasEmpty) setT(0);
  toast(added.length>1 ? `${added.length} vídeos adicionados` : 'Vídeo adicionado');
  for(const m of added) await makeThumbs(m);
}
$('fileStart').addEventListener('change', e => { addVideos([...e.target.files]); e.target.value=''; });
$('fileAdd').addEventListener('change', e => { addVideos([...e.target.files]); e.target.value=''; });
function addAudioItem(m, start, kind){
  const it = {id:nid('a'), mid:m.mid, start, off:0, dur: kind==='sfx' ? m.dur : Math.min(m.dur, Math.max(1, total-start)), vol:1, kind};
  st.music.push(it); return it;
}
$('fileMus').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if(!f) return;
  if(f.size > BIG_FILE) return toast('Arquivo de áudio muito grande para o iPhone');
  toast('Lendo áudio…'); const ab = await decodeAudio(f);
  if(!ab){ toast('Não consegui ler esse áudio'); return; }
  const m = {mid:nid('m'), kind:'audio', file:f, name:f.name.replace(/\.[^.]+$/,''), url:URL.createObjectURL(f), dur:ab.duration, ab, pk:peaks(ab, 400)};
  media[m.mid] = m; const it = addAudioItem(m, curT >= total-.1 ? 0 : curT, 'mus');
  commit(); sel = {k:'music', id:it.id}; refreshAll(); toast('Áudio adicionado');
});

/* ============ efeitos sonoros sintetizados ============ */
function wavBlob(ab){
  const ch = ab.getChannelData(0), n = ch.length, buf = new ArrayBuffer(44 + n*2), dv = new DataView(buf);
  const w = (o,s) => { for(let i=0;i<s.length;i++) dv.setUint8(o+i, s.charCodeAt(i)); };
  w(0,'RIFF'); dv.setUint32(4, 36+n*2, true); w(8,'WAVE'); w(12,'fmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
  dv.setUint32(24, ab.sampleRate, true); dv.setUint32(28, ab.sampleRate*2, true); dv.setUint16(32,2,true); dv.setUint16(34,16,true); w(36,'data'); dv.setUint32(40, n*2, true);
  for(let i=0;i<n;i++) dv.setInt16(44+i*2, clamp(ch[i],-1,1)*32767, true);
  return new Blob([buf], {type:'audio/wav'});
}
function noiseBuf(ctx, dur){ const b = ctx.createBuffer(1, Math.ceil(dur*ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; return b; }
const SFX = {
  whoosh:['Whoosh', .75, (c) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c,.75); const f = c.createBiquadFilter(); f.type='bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(300,0); f.frequency.exponentialRampToValueAtTime(3200,.35); f.frequency.exponentialRampToValueAtTime(500,.75);
    const g = c.createGain(); g.gain.setValueAtTime(0,0); g.gain.linearRampToValueAtTime(.9,.32); g.gain.exponentialRampToValueAtTime(.001,.75); n.connect(f).connect(g).connect(c.destination); n.start(0); }],
  swipe:['Swipe', .35, (c) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c,.35); const f = c.createBiquadFilter(); f.type='highpass';
    f.frequency.setValueAtTime(800,0); f.frequency.exponentialRampToValueAtTime(6000,.3); const g = c.createGain(); g.gain.setValueAtTime(0,0); g.gain.linearRampToValueAtTime(.7,.12); g.gain.exponentialRampToValueAtTime(.001,.35);
    n.connect(f).connect(g).connect(c.destination); n.start(0); }],
  pop:['Pop', .2, (c) => { const o = c.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(900,0); o.frequency.exponentialRampToValueAtTime(180,.09);
    const g = c.createGain(); g.gain.setValueAtTime(.9,0); g.gain.exponentialRampToValueAtTime(.001,.18); o.connect(g).connect(c.destination); o.start(0); o.stop(.2); }],
  click:['Clique', .06, (c) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c,.06); const f = c.createBiquadFilter(); f.type='highpass'; f.frequency.value = 2500;
    const g = c.createGain(); g.gain.setValueAtTime(.9,0); g.gain.exponentialRampToValueAtTime(.001,.03); n.connect(f).connect(g).connect(c.destination); n.start(0); }],
  impact:['Impacto', 1.1, (c) => { const o = c.createOscillator(); o.frequency.setValueAtTime(110,0); o.frequency.exponentialRampToValueAtTime(38,.6);
    const g = c.createGain(); g.gain.setValueAtTime(1,0); g.gain.exponentialRampToValueAtTime(.001,1.05); o.connect(g).connect(c.destination); o.start(0); o.stop(1.1);
    const n = c.createBufferSource(); n.buffer = noiseBuf(c,.4); const f = c.createBiquadFilter(); f.type='lowpass'; f.frequency.value = 900;
    const g2 = c.createGain(); g2.gain.setValueAtTime(.7,0); g2.gain.exponentialRampToValueAtTime(.001,.35); n.connect(f).connect(g2).connect(c.destination); n.start(0); }],
  riser:['Riser', 1.6, (c) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c,1.6); const f = c.createBiquadFilter(); f.type='bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(400,0); f.frequency.exponentialRampToValueAtTime(7000,1.55); const g = c.createGain(); g.gain.setValueAtTime(.001,0); g.gain.exponentialRampToValueAtTime(.8,1.5); g.gain.linearRampToValueAtTime(0,1.6);
    n.connect(f).connect(g).connect(c.destination); n.start(0); }],
  glitch:['Glitch', .5, (c) => { for(let i=0;i<6;i++){ const t = i*.08 + Math.random()*.02, n = c.createBufferSource(); n.buffer = noiseBuf(c,.05);
      const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 400 + Math.random()*4000; f.Q.value = 6; const g = c.createGain(); g.gain.value = .8;
      n.connect(f).connect(g).connect(c.destination); n.start(t); }
    const o = c.createOscillator(); o.type='square'; o.frequency.value = 70; const g = c.createGain(); g.gain.setValueAtTime(.12,0); g.gain.linearRampToValueAtTime(0,.45); o.connect(g).connect(c.destination); o.start(0); o.stop(.5); }],
  ding:['Ding', 1.3, (c) => { for(const [f,a] of [[1320,.6],[2640,.2],[3960,.08]]){ const o = c.createOscillator(); o.frequency.value = f; const g = c.createGain();
      g.gain.setValueAtTime(a,0); g.gain.exponentialRampToValueAtTime(.001,1.25); o.connect(g).connect(c.destination); o.start(0); o.stop(1.3); } }],
  camera:['Câmera', .3, (c) => { for(const t of [0,.09]){ const n = c.createBufferSource(); n.buffer = noiseBuf(c,.08); const f = c.createBiquadFilter(); f.type='bandpass'; f.frequency.value = 3000; f.Q.value = 2;
      const g = c.createGain(); g.gain.setValueAtTime(.9,t); g.gain.exponentialRampToValueAtTime(.001,t+.06); n.connect(f).connect(g).connect(c.destination); n.start(t); } }]
};
const sfxCache = {};
async function sfxMedia(key){
  if(sfxCache[key]) return sfxCache[key];
  const [name, dur, fn] = SFX[key], c = new OfflineAudioContext(1, Math.ceil(dur*48000), 48000); fn(c);
  const ab = await c.startRendering(), m = {mid:nid('m'), kind:'sfx', name, url:URL.createObjectURL(wavBlob(ab)), dur, ab, pk:peaks(ab,120)};
  media[m.mid] = m; sfxCache[key] = m; return m;
}
async function addSfx(key, at){ const m = await sfxMedia(key); const it = addAudioItem(m, Math.max(0, at), 'sfx'); return it; }
let prevA = null;
async function previewSfx(key){ const m = await sfxMedia(key); try{ if(prevA) prevA.pause(); prevA = new Audio(m.url); await prevA.play(); }catch(e){} }

/* ============ efeitos por clipe ============ */
function movAt(c, lt){
  const f = fxOf(c), d = c.out - c.in, u = clamp(lt/d, 0, 1), E = EASE[f.ease] || EASE.suave, A = f.amt;
  let s = 1, ox = 0, oy = 0;
  switch(f.mov){
    case 'pull': s = 1 + A*2.5*(1 - E(clamp(lt/Math.max(.6, d*.75), 0, 1))); break;
    case 'push': s = 1 + A*.45*E(u); break;
    case 'punch': s = 1 + A*.55*(1 - E(clamp(lt/.45, 0, 1))); break;
    case 'shake': s = 1 + A*.05; ox = (Math.sin(lt*37)*.6 + Math.sin(lt*23.3)*.4)*A*.014; oy = (Math.sin(lt*29.1)*.6 + Math.sin(lt*41.7)*.4)*A*.014; break;
    case 'pan': s = 1.18; ox = A*.14*(E(u) - .5); break;
    case 'parallax': ox = A*.09*(E(u) - .5); break;
  }
  return [s, ox, oy];
}
function fxState(c, t){
  const f = fxOf(c), lt = t - c._s, m0 = movAt(c, lt), m1 = movAt(c, lt + 1/30);
  let bl = f.blur; if(f.bin > 0) bl += 1 - EASE.suave(clamp(lt/f.bin, 0, 1));
  let glit = 0; if(f.glitch > 0){ if(lt < .22 || hash(Math.floor(t*9) + c.in*13) < f.glitch*.3) glit = f.glitch*(.6 + .4*hash(Math.floor(t*30))); }
  return {X:m0, bl:clamp(bl,0,1), glo:f.glow, pr: f.mov==='parallax' ? 1 : 0, glit,
    mbr: clamp(Math.abs(m1[0]-m0[0])/m0[0]*5, 0, .35), mbx: clamp((m1[1]-m0[1])*6, -.2, .2), mby: clamp((m1[2]-m0[2])*6, -.2, .2)};
}

/* ============ composição de um quadro ============ */
function activeAt(t){
  const C = st.clips, out = [];
  for(const c of C){ const d = c.out-c.in; if(t >= c._s && t < c._s + d) out.push(c); }
  if(!out.length && C.length){ const L = C[C.length-1]; if(t >= L._s) out.push(L); }
  return out.slice(0,2);
}
const TRN = [['none','Nenhuma'],['dissolve','Dissolver'],['black','Preto'],['slide','Deslizar'],['wipe','Varrer (wipe)'],['whip','Whip (motion blur)'],['zoom','Zoom (match cut)'],['glitch','Glitch'],['flash','Flash'],['blur','Desfoque']];
function frameInfo(t){
  const act = activeAt(t), F = act.map(c => fxState(c, t));
  const U = {xA:[1,0,0], xB:[1,0,0], blA:0, blB:0, glA:0, glB:0, prA:0, prB:0, mixm:0, pp:0, black:0, flash:0, glit:0, mbr:0, mbd:[0,0]};
  if(F[0]){ U.xA = F[0].X.slice(); U.blA = F[0].bl; U.glA = F[0].glo; U.prA = F[0].pr; U.glit = F[0].glit; U.mbr = F[0].mbr; U.mbd = [F[0].mbx, F[0].mby]; }
  if(act.length===2){ const a = act[0], b = F[1], td = a._td || .001, p = clamp((t - act[1]._s)/td, 0, 1), e = EASE.suave(p);
    U.xB = b.X.slice(); U.blB = b.bl; U.glB = b.glo; U.prB = b.pr; U.glit = Math.max(U.glit, b.glit); U.mbr = Math.max(U.mbr, b.mbr);
    const peak = Math.max(0, 1 - Math.abs(p - .5)*2);
    switch(a.tr.type){
      case 'dissolve': U.mixm = 1; U.pp = p; break;
      case 'black': U.mixm = 3; U.pp = p; U.black = EASE.suave(peak); break;
      case 'slide': U.mixm = 4; U.pp = e; U.xA[1] -= e; U.xB[1] += 1 - e; break;
      case 'wipe': U.mixm = 2; U.pp = e*1.1 - .05; break;
      case 'whip': { const w = p<.5 ? 16*p**5 : 1-Math.pow(-2*p+2,5)/2; U.mixm = 4; U.pp = w; U.xA[1] -= w; U.xB[1] += 1 - w; U.mbd = [.28*Math.sin(Math.PI*p)**2, 0]; break; }
      case 'zoom': U.mixm = 3; U.pp = p; if(p < .5){ const k = p*2; U.xA[0] *= 1 + 1.6*k*k; U.mbr = .32*k; } else { const k = (p-.5)*2; U.xB[0] *= 1 + 1.6*(1-k)**2; U.mbr = .32*(1-k); } break;
      case 'glitch': U.mixm = 3; U.pp = p; U.glit = Math.max(U.glit, Math.min(1, peak*1.3)); break;
      case 'flash': U.mixm = 3; U.pp = p; U.flash = Math.pow(peak, 1.4); break;
      case 'blur': U.mixm = 1; U.pp = e; U.blA = Math.min(1, U.blA + Math.sin(Math.PI*p)); U.blB = Math.min(1, U.blB + Math.sin(Math.PI*p)); break;
      default: U.mixm = 1; U.pp = p;
    } }
  return {act, U};
}
const localT = (c, t) => clamp(c.in + (t - c._s), c.in, c.out - .001);
/* o desfoque "Q" (glow, blur, parallax) só é calculado quando algum efeito usa */
function needsQ(c){
  const f = fxOf(c), i = st.clips.indexOf(c), prev = st.clips[i-1];
  return f.glow>0 || f.blur>0 || f.bin>0 || f.mov==='parallax' || c.tr.type==='blur' || !!(prev && prev.tr.type==='blur');
}
function processClip(P, k, c, fast){
  const S = P.S[k], v = vidOf(c), m = media[c.mid], key = c.id + '@' + v.currentTime.toFixed(3);
  if(v.readyState >= 2 && (S.key !== key || !v.paused)){ gl.bindTexture(gl.TEXTURE_2D,S.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,v); S.key = key; }
  const as = m.w/m.h, at = P.w/P.h;
  const sc = st.fit==='cover' ? (as>at ? [at/as,1] : [1,as/at]) : (as>at ? [1,as/at] : [at/as,1]);
  const px = [1/P.w, 1/P.h], k1 = Math.max(.5, P.k);
  pass('copy',S.O,{t:S.src},{sc});
  const on = RE.on, sharpen = on && !fast;
  if(sharpen){
    pass('blur',P.TA,{t:S.O.t},{dir:[px[0],0],sg:3.5*k1}); pass('blur',S.Bb,{t:P.TA.t},{dir:[0,px[1]],sg:3.5*k1});
    pass('blur',P.TA,{t:S.O.t},{dir:[px[0],0],sg:1.4*k1}); pass('blur',S.Bs,{t:P.TA.t},{dir:[0,px[1]],sg:1.4*k1});
  }
  const L = lutFor(c.lut) || identityLut(), a = c.adj;
  pass('comb',S.P,{O:S.O.t,Bb:S.Bb.t,Bs:S.Bs.t,L:curveTex,LU:L.tex},{px,
    clar: sharpen?RE.clar:0, sharp: sharpen?RE.sharp*k1:0, fine: sharpen?RE.fine:0, sat: on?RE.sat:1,
    lamt: lutFor(c.lut) ? c.lamt : 0, lsz:L.size, bri:a.bri*.2, con:1+a.con*.5, csat:1+a.sat, expo:a.exp*.8, temp:a.temp, csh: fast ? 0 : a.sh*1.5});
  if(needsQ(c)){
    const qx = [1/S.Q.w, 1/S.Q.h];
    pass('copy',P.QT,{t:S.P.t},{sc:[1,1]});
    pass('blur',S.Q,{t:P.QT.t},{dir:[qx[0],0],sg:4}); pass('blur',P.QT,{t:S.Q.t},{dir:[0,qx[1]],sg:4}); pass('copy',S.Q,{t:P.QT.t},{sc:[1,1]});
  } else { pass('copy',S.Q,{t:S.P.t},{sc:[1,1]}); }
}
let matteOn = false;
function render(t, o){
  const k = RE.on ? RE.contr : 0;
  if(k!==curveK){ gl.bindTexture(gl.TEXTURE_2D,curveTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,curveData(k)); curveK = k; }
  const P = o.pool, f = o.fi || frameInfo(t); if(!f.act.length) return;
  f.act.forEach((c,i) => processClip(P, i, c, o.fast));
  const two = f.act.length===2, S0 = P.S[0], S1 = two ? P.S[1] : P.S[0];
  const mt = matteMask(t, cv.width, cv.height);
  const scale = cv.width*o.zoom/P.w, U = f.U;
  pass('fin',null,{P0:S0.P.t,P1:S1.P.t,Q0:S0.Q.t,Q1:S1.Q.t,O0:S0.O.t,MT:mtTex},{opx:[1/cv.width,1/cv.height],ores:[cv.width,cv.height],ctr:o.ctr,
    split:o.split,line:o.line,osh: RE.on && scale>1.4 ? .4 : 0, grain: RE.on?RE.grain:0, seed:o.seed||(Math.floor(t*30)%97), zoom:o.zoom,
    xA:U.xA, xB:U.xB, blA:U.blA, blB:U.blB, glA:U.glA, glB:U.glB, prA:U.prA, prB:U.prB, mixm: two ? U.mixm : 0, pp:U.pp, black:U.black, flash:U.flash,
    glit:U.glit, mbr:U.mbr, mbd:U.mbd, matte: mt ? 1 : 0, mcol: mt ? mt.col : [0,0,0]});
}

/* ============ textos, legendas e track matte ============ */
const FONTS = [['Poppins',700],['Anton',400],['Montserrat',800],['Playfair Display',700],['Bebas Neue',400],['Pacifico',400]];
const fw = f => (FONTS.find(x => x[0]===f) || [0,700])[1];
const ANIMS = [['none','Nenhuma'],['pop','Pop'],['mask','Máscara (mask reveal)'],['type','Digitando'],['words','Palavra a palavra (split text)'],['blur','Desfoque'],['glitch','Glitch'],['matte','Janela (track matte)']];
const CAPS = {
  viral:{name:'Viral amarelo', font:'Montserrat', w:900, upper:true, fill:'#ffffff', on:'#ffd23f', stroke:'#000000', sw:.2, box:null},
  caixa:{name:'Caixa laranja', font:'Poppins', w:800, upper:false, fill:'#ffffff', on:'#ffffff', stroke:'#000000', sw:.14, box:'#ff6a13'},
  karaoke:{name:'Karaokê', font:'Poppins', w:800, upper:true, fill:'#ffffff', on:'#ff6a13', stroke:'#000000', sw:.16, box:null, said:true},
  minimal:{name:'Minimal', font:'Poppins', w:600, upper:false, fill:'#ffffff', on:'#ffffff', stroke:null, sw:0, box:null, reveal:true, shadow:true},
  destaque:{name:'Uma palavra', font:'Anton', w:400, upper:true, fill:'#ffffff', on:'#ffffff', stroke:'#000000', sw:.12, box:null, single:true}
};
const hexRGB = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255);
let mkc = null, mkx = null;
function matteMask(t, W, H){
  const x = st.texts.find(z => z.kind!=='cap' && z.anim==='matte' && t >= z.start && t < z.start + z.dur);
  if(!x){ if(matteOn){ matteOn = false; } return null; }
  const mw = Math.max(64, Math.round(W/2)), mh = Math.max(64, Math.round(H/2));
  if(!mkc){ mkc = document.createElement('canvas'); mkx = mkc.getContext('2d'); }
  if(mkc.width!==mw || mkc.height!==mh){ mkc.width = mw; mkc.height = mh; }
  const u = clamp((t - x.start)/x.dur, 0, 1), E = EASE.suave, grow = u < .45 ? 1 : 1 + Math.pow(E((u-.45)/.55), 3)*60;
  mkx.fillStyle = '#000'; mkx.fillRect(0,0,mw,mh);
  const fs = x.size*mh*1.6*grow; mkx.save(); mkx.translate(x.x*mw, x.y*mh);
  mkx.font = `${fw(x.font)} ${fs}px '${x.font}', sans-serif`; mkx.textAlign = 'center'; mkx.textBaseline = 'middle'; mkx.fillStyle = '#fff';
  const lines = x.text.split('\n'), lh = fs*1.1; lines.forEach((ln,i) => mkx.fillText(ln, 0, (i - (lines.length-1)/2)*lh)); mkx.restore();
  if(u > .9){ mkx.fillStyle = `rgba(255,255,255,${(u-.9)/.1})`; mkx.fillRect(0,0,mw,mh); }
  gl.bindTexture(gl.TEXTURE_2D, mtTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,mkc);
  matteOn = true; return {col: hexRGB(x.bg || '#111111')};
}
let boxes = [];
function drawOverlay(cx, W, H, t, interactive){
  boxes = [];
  for(const x of st.texts){ if(!(t >= x.start && t < x.start + x.dur)) continue;
    if(x.kind==='cap') drawCap(cx, W, H, t, x); else if(x.anim!=='matte') drawText(cx, W, H, t, x); }
  if(interactive && sel && (sel.k==='text')){ const b = boxes.find(z => z.id===sel.id);
    if(b){ cx.save(); cx.setLineDash([6,5]); cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(1.5, W/400); cx.strokeRect(b.x0*W-6, b.y0*H-6, (b.x1-b.x0)*W+12, (b.y1-b.y0)*H+12); cx.restore(); } }
}
function drawText(cx, W, H, t, x){
  const a = t - x.start, ai = Math.min(.5, x.dur/3), p = clamp(a/ai, 0, 1), outA = clamp((x.start + x.dur - t)/.15, 0, 1);
  const fs = x.size*H, lh = fs*1.25, lines = x.text.split('\n'), cxp = x.x*W, y0 = x.y*H - (lines.length-1)*lh/2;
  cx.save(); cx.font = `${fw(x.font)} ${fs}px '${x.font}', sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  let alpha = outA, sc = 1, dy = 0, nChars = Infinity, blur = 0, jit = 0; const an = x.anim || 'none';
  if(an==='pop'){ sc = .4 + .6*EASE.elastico(p); alpha *= clamp(p*3,0,1); }
  else if(an==='blur'){ blur = (1-EASE.suave(p))*fs*.35; alpha *= p; }
  else if(an==='type'){ nChars = Math.floor(x.text.length * clamp(a/(ai*2.2),0,1)); }
  else if(an==='glitch'){ jit = a < .45 ? (1 - a/.45) : (hash(Math.floor(t*12)) < .06 ? .5 : 0); }
  else if(an==='mask'){ dy = 1 - EASE.forte(p); }
  let maxW = 0; lines.forEach(l => maxW = Math.max(maxW, cx.measureText(l).width));
  boxes.push({id:x.id, x0:(cxp - maxW/2 - fs*.3)/W, x1:(cxp + maxW/2 + fs*.3)/W, y0:(y0 - lh/2)/H, y1:(y0 + (lines.length-.5)*lh)/H});
  cx.globalAlpha = alpha; cx.translate(cxp, x.y*H); cx.scale(sc, sc); cx.translate(-cxp, -x.y*H);
  if(blur > .3){ try{ cx.filter = `blur(${blur.toFixed(1)}px)`; }catch(e){} }
  let used = 0; const words = an==='words';
  lines.forEach((ln0,i) => { const y = y0 + i*lh; let ln = ln0;
    if(nChars !== Infinity){ ln = ln0.slice(0, Math.max(0, nChars - used)); used += ln0.length + 1; }
    if(an==='mask'){ cx.save(); const tw = cx.measureText(ln0).width; cx.beginPath(); cx.rect(cxp - tw/2 - fs, y - lh/2, tw + fs*2, lh); cx.clip(); cx.translate(0, dy*lh*1.05); }
    if(words){ const ws = ln0.split(' '), tw = cx.measureText(ln0).width, sp = cx.measureText(' ').width; let xx = cxp - tw/2;
      ws.forEach((w,j) => { const idx = used + j, ta = ai*2.4*idx/Math.max(1, x.text.split(/\s+/).length), q = clamp((a - ta)/.18, 0, 1);
        if(q > 0){ const ww = cx.measureText(w).width; cx.save(); cx.globalAlpha = alpha*q; cx.translate(0, (1-EASE.forte(q))*fs*.4); txtPaint(cx, x, w, xx + ww/2, y, fs, lh); cx.restore(); }
        xx += cx.measureText(w).width + sp; });
      used += ws.length; }
    else if(jit > 0){ const o = jit*fs*.12*(hash(t*50+i)-.5)*2; cx.save(); cx.globalAlpha = alpha*.7; cx.fillStyle = '#ff2a6d'; cx.fillText(ln, cxp + o - fs*.05*jit, y);
      cx.fillStyle = '#00e5ff'; cx.fillText(ln, cxp - o + fs*.05*jit, y); cx.restore(); txtPaint(cx, x, ln, cxp + o*.5, y, fs, lh); }
    else txtPaint(cx, x, ln, cxp, y, fs, lh);
    if(an==='mask') cx.restore(); });
  cx.restore();
}
function txtPaint(cx, x, ln, xx, y, fs, lh){
  if(!ln) return;
  if(x.style==='box' && ln.trim()){ const tw = cx.measureText(ln).width, pw = tw + fs*.6;
    cx.fillStyle = x.bg; cx.beginPath(); cx.roundRect ? cx.roundRect(xx-pw/2, y-lh/2, pw, lh, fs*.2) : cx.rect(xx-pw/2, y-lh/2, pw, lh); cx.fill(); }
  if(x.style==='stroke'){ cx.strokeStyle = x.bg; cx.lineWidth = fs*.2; cx.strokeText(ln, xx, y); }
  cx.fillStyle = x.color; cx.fillText(ln, xx, y);
}
function drawCap(cx, W, H, t, x){
  const P = CAPS[x.preset] || CAPS.viral, fs = x.size*H, cxp = x.x*W, maxW = W*.86;
  const words = x.words; let cur = words.findIndex(w => t >= w.a && t < w.b); if(cur < 0) cur = t >= words[words.length-1].a ? words.length-1 : 0;
  const ga = t - x.start, gpop = .85 + .15*EASE.elastico(clamp(ga/.14, 0, 1));
  cx.save(); cx.font = `${P.w} ${fs}px '${P.font}', sans-serif`; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.lineJoin = 'round';
  const label = w => P.upper ? w.w.toUpperCase() : w.w;
  let list = words.map((w,i) => ({w, i, s:label(w)}));
  if(P.single) list = list.filter(z => z.i===cur);
  if(P.reveal) list = list.filter(z => t >= z.w.a - .02);
  const sp = cx.measureText(' ').width, lines = [[]]; let lw = 0;
  for(const z of list){ z.tw = cx.measureText(z.s).width; if(lw && lw + sp + z.tw > maxW){ lines.push([]); lw = 0; } lines[lines.length-1].push(z); lw += (lw ? sp : 0) + z.tw; }
  const lh = fs*1.22, y0 = x.y*H - (lines.length-1)*lh/2;
  let bx0 = W, bx1 = 0;
  cx.translate(cxp, x.y*H); cx.scale(gpop, gpop); cx.translate(-cxp, -x.y*H);
  lines.forEach((L,li) => { const tw = L.reduce((s,z,j) => s + z.tw + (j ? sp : 0), 0); let xx = cxp - tw/2; const y = y0 + li*lh;
    bx0 = Math.min(bx0, xx); bx1 = Math.max(bx1, xx + tw);
    for(const z of L){ const on = z.i===cur, said = z.i < cur, hl = z.w.hl;
      let col = hl ? '#ff6a13' : P.fill; if(on) col = hl ? '#ff6a13' : P.on; if(P.said && said) col = P.on;
      const wp = on ? clamp((t - z.w.a)/.12, 0, 1) : 1, scl = on && !P.reveal ? 1 + .12*(1 - EASE.suave(wp)) + (P.box ? 0 : .06) : 1;
      cx.save(); cx.translate(xx + z.tw/2, y); cx.scale(scl, scl);
      if(P.reveal){ const q = clamp((t - z.w.a)/.18, 0, 1); cx.globalAlpha = q; cx.translate(0, (1-EASE.forte(q))*fs*.35); }
      if(P.box && on){ cx.fillStyle = P.box; cx.beginPath(); const pw = z.tw + fs*.36, ph = fs*1.18; cx.roundRect ? cx.roundRect(-pw/2, -ph/2, pw, ph, fs*.18) : cx.rect(-pw/2, -ph/2, pw, ph); cx.fill(); }
      if(P.shadow){ cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = fs*.25; }
      if(P.stroke && P.sw){ cx.strokeStyle = P.stroke; cx.lineWidth = fs*P.sw; cx.strokeText(z.s, -z.tw/2, 0); }
      cx.fillStyle = col; cx.fillText(z.s, -z.tw/2, 0); cx.restore();
      xx += z.tw + sp; } });
  cx.restore();
  boxes.push({id:x.id, x0:(bx0 - fs*.3)/W, x1:(bx1 + fs*.3)/W, y0:(y0 - lh/2)/H, y1:(y0 + (lines.length-.5)*lh)/H});
}

/* ============ prévia ============ */
let zoom = 1, ctr = [.5,.5], split = 1, busy = false, ovDirty = false;
function fitCanvas(){
  if(!st.clips.length) return;
  const A = projAspect(), sw = $('stage').clientWidth - 16, sh = $('stage').clientHeight - 12;
  let w = sw, h = w/A; if(h > sh){ h = sh; w = h*A; }
  $('cwrap').style.width = w+'px'; $('cwrap').style.height = h+'px';
  if(!busy){ const d = Math.min(devicePixelRatio||1, LITE ? 1.25 : 2); cv.width = ov.width = Math.round(w*d); cv.height = ov.height = Math.round(h*d); }
  drawNow();
}
new ResizeObserver(fitCanvas).observe($('stage'));
function drawNow(){
  if(busy || !gl || !st.clips.length) return;
  ensureWork();
  render(curT, {fast: (playing || scrubbing) && LITE, pool: playing || (LITE && zoom===1 && split>=1) ? POOL.lo : hiPool(), zoom, ctr, split, line: split>0&&split<1 ? 1.5/cv.width : 0});
  const wantOv = st.texts.length && split>=1 && zoom===1;
  if(wantOv || ovDirty){ octx.clearRect(0,0,ov.width,ov.height); ovDirty = false; }
  if(wantOv){ drawOverlay(octx, ov.width, ov.height, curT, true); ovDirty = true; }
  $('tagL').hidden = !(split<1 && split>.12); $('tagR').hidden = !(split<.88);
}
let seekBusy = false, seekWant = null, seekCoarse = false, scrubbing = false, scrubTimer = 0;
function showAt(t, coarse){
  seekWant = t; seekCoarse = !!coarse; if(seekBusy) return; seekBusy = true;
  (async () => { while(seekWant !== null){ const tt = seekWant, co = seekCoarse; seekWant = null; const f = frameInfo(tt);
      await Promise.all(f.act.map(c => seekV(vidOf(c), localT(c, tt), co))); if(!playing && seekWant === null) drawNow(); }
    seekBusy = false; })();
}
$('cmpB').onclick = () => { split = split<1 ? 1 : .5; $('cmpB').setAttribute('aria-pressed', split<1); drawNow(); toast(split<1 ? 'Arraste sobre o vídeo para comparar' : 'Comparação desligada'); };
let cdrag = null;
ov.addEventListener('pointerdown', e => {
  if(!st.clips.length) return; e.preventDefault(); try{ ov.setPointerCapture(e.pointerId); }catch(_){}
  const r = ov.getBoundingClientRect(), nx = (e.clientX-r.left)/r.width, ny = (e.clientY-r.top)/r.height;
  const hit = split>=1 && zoom===1 ? [...boxes].reverse().find(b => nx>=b.x0 && nx<=b.x1 && ny>=b.y0 && ny<=b.y1) : null;
  if(hit){ const x = st.texts.find(z => z.id===hit.id);
    if(x){ if(x.kind==='cap'){ cdrag = {cap:true, sy:e.clientY, oy:st.cap.y, moved:false, id:x.id}; }
      else cdrag = {text:x, sx:e.clientX, sy:e.clientY, ox:x.x, oy:x.y, moved:false};
      if(!(sel && sel.id===x.id)){ sel = {k:'text', id:x.id}; refreshTools(); renderTL(); drawNow(); } return; } }
  if(sel && sel.k==='text'){ sel = null; refreshTools(); renderTL(); drawNow(); }
  cdrag = {x:e.clientX, y:e.clientY, pan: zoom>1 && split>=1}; if(!cdrag.pan && split<1) splitAt(e.clientX);
});
ov.addEventListener('pointermove', e => { if(!cdrag) return; const r = ov.getBoundingClientRect();
  if(cdrag.text){ cdrag.text.x = clamp(cdrag.ox + (e.clientX-cdrag.sx)/r.width, 0, 1); cdrag.text.y = clamp(cdrag.oy + (e.clientY-cdrag.sy)/r.height, 0, 1); cdrag.moved = true; drawNow(); return; }
  if(cdrag.cap){ st.cap.y = clamp(cdrag.oy + (e.clientY-cdrag.sy)/r.height, .05, .95); st.texts.forEach(z => { if(z.kind==='cap') z.y = st.cap.y; }); cdrag.moved = true; drawNow(); return; }
  if(!cdrag.pan){ if(split<1) splitAt(e.clientX); return; }
  const dx=e.clientX-cdrag.x, dy=e.clientY-cdrag.y; cdrag.x=e.clientX; cdrag.y=e.clientY;
  const m = .5/zoom; ctr = [clamp(ctr[0]-dx/(r.width*zoom),m,1-m), clamp(ctr[1]+dy/(r.height*zoom),m,1-m)]; drawNow(); });
const endC = () => { if(!cdrag) return; const d = cdrag; cdrag = null;
  if(d.text || d.cap){ if(d.moved) commit(); else openPanel(d.cap ? 'capedit' : 'text'); } };
ov.addEventListener('pointerup', endC); ov.addEventListener('pointercancel', endC);
ov.addEventListener('touchmove', e => e.preventDefault(), {passive:false});
function splitAt(x){ const r = ov.getBoundingClientRect(); split = clamp((x-r.left)/r.width, .001, .999); drawNow(); }

/* ============ reprodução ============ */
let playing = false, wall0 = 0, t0 = 0, lastDraw = 0;
const PLAY = '<path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.6A1 1 0 0 0 8 5.5z"/>', PAUSE = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
$('play').onclick = () => playing ? pause() : play();
function play(){
  if(!st.clips.length || busy) return;
  if(curT >= total - .05) setT(0);
  /* iOS só deixa tocar com som elementos que começaram num toque: "destrava" os primeiros agora */
  for(const c of st.clips.slice(0,3)){ try{ const v = vidOf(c); if(v.paused){ v.muted = true; const p = v.play(); if(p && p.catch) p.catch(()=>{}); } }catch(e){} }
  for(const m of st.music){ const a = musOf(m); if(a.paused){ a.muted = true; a.play().then(()=>{ if(!playing || !(curT >= m.start && curT < m.start+m.dur)) a.pause(); a.muted = false; }).catch(()=>{}); } }
  playing = true; wall0 = performance.now(); t0 = curT; $('playIco').innerHTML = PAUSE; requestAnimationFrame(tick);
}
function pause(){
  playing = false; $('playIco').innerHTML = PLAY;
  for(const e of VP) e.v.pause(); for(const a of musEl.values()) a.pause();
  showAt(curT);
}
function syncMedia(t){
  for(const c of st.clips){ const d = c.out-c.in, on = t >= c._s - .6 && t < c._s + d;
    const v = on ? vidOf(c) : hasVid(c); if(!v) continue;
    if(on){ const want = localT(c, Math.max(t, c._s)); v.muted = c.mute || t < c._s; v.volume = clamp(c.vol,0,1);
      if(v.paused){ v.currentTime = want; v.play().catch(()=>{}); } else if(t >= c._s && Math.abs(v.currentTime - want) > .3) v.currentTime = want; }
    else if(!v.paused) v.pause(); }
  for(const m of st.music){ const a = musOf(m), on = t >= m.start && t < m.start + m.dur;
    if(on){ const want = m.off + (t - m.start); a.volume = clamp(m.vol,0,1);
      if(a.paused){ a.currentTime = want; a.play().catch(()=>{}); } else if(Math.abs(a.currentTime - want) > .3) a.currentTime = want; }
    else if(!a.paused) a.pause(); }
}
function tick(now){
  if(!playing) return;
  const t = t0 + (performance.now() - wall0)/1000;
  if(t >= total){ curT = total; scrollToT(total); pause(); return; }
  curT = t; syncMedia(t);
  if(performance.now() - lastDraw > (LITE ? 40 : 30)){ lastDraw = performance.now(); drawNow(); scrollToT(t); updTime(); }
  requestAnimationFrame(tick);
}

/* ============ linha do tempo (estilo CapCut) ============ */
let pps = 60;
const scr = $('scr'), lane = $('lane'), phEl = document.querySelector('.ph');
let progScroll = -1;
const padL = () => scr.clientWidth/2;
function scrollToT(t){ const x = Math.round(t*pps); progScroll = x; scr.scrollLeft = x; }
scr.addEventListener('scroll', () => {
  if(Math.abs(scr.scrollLeft - progScroll) < 2) return;
  progScroll = -1; if(playing) pause();
  curT = clamp(scr.scrollLeft/pps, 0, total); updTime();
  scrubbing = true; showAt(curT, true);
  clearTimeout(scrubTimer); scrubTimer = setTimeout(() => { scrubbing = false; showAt(curT, false); }, 160);
});
function setT(t){ curT = clamp(t, 0, total); scrollToT(curT); updTime(); showAt(curT); }
function updTime(){ $('tcNow').textContent = fmtT(curT); $('tcDur').textContent = fmtT(total); }
let tlq = false; const schedTL = () => { if(tlq) return; tlq = true; requestAnimationFrame(() => { tlq = false; renderTL(); }); };
function renderTL(){
  layout(); const P = padL(), W = total*pps;
  lane.style.width = (W + P*2 + 60) + 'px';
  const steps = [.5,1,2,5,10,15,30,60], step = steps.find(s => s*pps >= 70) || 60; let r = '';
  for(let s=0; s<=total+.001; s+=step){ r += `<span style="left:${P+s*pps}px">${fmtT(s)}</span>`; if(s+step/2 <= total) r += `<i style="left:${P+(s+step/2)*pps}px"></i>`; }
  $('ruler').innerHTML = r;
  const isSel = (k,id) => sel && sel.k===k && sel.id===id, hds = '<div class="hd l" data-h="l"></div><div class="hd r" data-h="r"></div>';
  let h = '';
  st.clips.forEach((c,i) => { const s = isSel('clip', c.id), f = fxOf(c), hasFx = f.mov!=='none' || f.glow || f.blur || f.bin || f.glitch, d = c.out-c.in;
    h += `<div class="blk clip${s?' sel mov':''}" data-k="clip" data-id="${c.id}" style="left:${P+c._s*pps}px;width:${Math.max(4,d*pps-2)}px"><canvas></canvas>${hasFx?'<span class="fxd"></span>':''}${d*pps>46?`<span class="dur">${d.toFixed(1)}s</span>`:''}${s?hds:''}</div>`;
    if(i < st.clips.length-1 && !(s || isSel('clip', st.clips[i+1].id))){ const x = P + (st.clips[i+1]._s + c._td/2)*pps;
      h += `<button class="trb${c.tr.type!=='none'?' on':''}" data-tr="${c.id}" style="left:${x}px" title="Transição">${ico('tr')}</button>`; } });
  if(st.clips.length) h += `<button class="addend" data-add="vid" title="Adicionar vídeo" style="left:${P+total*pps+8}px">${ico('plus')}</button>`;
  $('tV').innerHTML = h;
  h = st.music.map(m => { const s = isSel('music', m.id), md = media[m.mid];
    return `<div class="blk ${m.kind==='sfx'?'sfx':'mus'}${s?' sel mov':''}" data-k="music" data-id="${m.id}" style="left:${P+m.start*pps}px;width:${Math.max(4,m.dur*pps-2)}px"><canvas></canvas><span class="lab">${m.kind==='sfx'?'⚡':'♪'} ${esc(md ? md.name : '')}</span>${s?hds:''}</div>`; }).join('');
  $('tA').innerHTML = h;
  const tx = st.texts.filter(x => x.kind!=='cap'), cp = st.texts.filter(x => x.kind==='cap');
  h = tx.map(x => { const s = isSel('text', x.id);
    return `<div class="blk txt${s?' sel mov':''}" data-k="text" data-id="${x.id}" style="left:${P+x.start*pps}px;width:${Math.max(4,x.dur*pps-2)}px"><span class="lab">${x.anim==='matte'?'◐ ':''}${esc(x.text.split('\n')[0])}</span>${s?hds:''}</div>`; }).join('');
  $('tT').innerHTML = h;
  h = cp.map(x => { const s = isSel('text', x.id);
    return `<div class="blk cap${s?' sel mov':''}" data-k="text" data-id="${x.id}" style="left:${P+x.start*pps}px;width:${Math.max(4,x.dur*pps-2)}px"><span class="lab">${esc(x.words.map(w=>w.w).join(' '))}</span>${s?hds:''}</div>`; }).join('');
  $('tC').innerHTML = h;
  /* faixas: o vídeo é grande; áudio, texto e legendas só aparecem quando existem */
  let y = 22; const place = (el, hh) => { el.style.top = y+'px'; el.style.height = hh+'px'; el.hidden = false; y += hh + 6; };
  place($('tV'), 68);
  for(const [id,n] of [['tA',st.music.length],['tT',tx.length],['tC',cp.length]]){ if(n) place($(id), 30); else $(id).hidden = true; }
  $('tlw').style.height = Math.max(120, y + 4) + 'px';
  drawClipCanvases(); drawWaves();
  progScroll = Math.round(curT*pps); scr.scrollLeft = progScroll;
}
function drawClipCanvases(){
  $('tV').querySelectorAll('.blk.clip').forEach(b => {
    const c = st.clips.find(x => x.id===b.dataset.id); if(!c) return; const m = media[c.mid], cvs = b.querySelector('canvas');
    const w = b.clientWidth, hh = 68, d = Math.min(devicePixelRatio||1, 2); cvs.width = Math.min(6000, Math.round(w*d)); cvs.height = hh*d;
    const g = cvs.getContext('2d'); g.scale(cvs.width/w, d); const tw = Math.round(hh*m.w/m.h);
    if(!m.thumbs.length) return;
    for(let x=0; x<w; x+=tw){ const t = c.in + (x+tw/2)/pps, i = clamp(Math.floor(t/m.dur*m.thumbs.length), 0, m.thumbs.length-1); const th = m.thumbs[i] || m.thumbs.find(Boolean); if(th) g.drawImage(th, x, 0, tw, hh); }
  });
}
function drawWaves(){
  $('tA').querySelectorAll('.blk').forEach(b => { const it = st.music.find(x => x.id===b.dataset.id); if(!it) return; const m = media[it.mid], cvs = b.querySelector('canvas'); if(!m || !m.pk) return;
    const w = b.clientWidth, hh = 30; cvs.width = Math.min(3000, w); cvs.height = hh; const g = cvs.getContext('2d'); g.fillStyle = '#fff';
    for(let x=0; x<cvs.width; x+=3){ const t = it.off + x/cvs.width*it.dur, i = Math.floor(t/m.dur*m.pk.length), a = m.pk[clamp(i,0,m.pk.length-1)]*hh*.9; g.fillRect(x, (hh-a)/2, 2, Math.max(1,a)); } });
}
function setPps(v){ pps = clamp(v, 8, 400); schedTL(); }
$('zIn').onclick = () => setPps(pps*1.5);
$('zOut').onclick = () => setPps(pps/1.5);
/* zoom com dois dedos */
let pinch = null; const tdist = t => Math.hypot(t[0].clientX-t[1].clientX, t[0].clientY-t[1].clientY);
$('tlw').addEventListener('touchstart', e => { if(e.touches.length===2) pinch = {d:tdist(e.touches), p:pps}; }, {passive:true});
$('tlw').addEventListener('touchmove', e => { if(pinch && e.touches.length===2){ e.preventDefault(); setPps(pinch.p * tdist(e.touches)/pinch.d); } }, {passive:false});
$('tlw').addEventListener('touchend', e => { if(e.touches.length<2) pinch = null; }, {passive:true});
/* ímã: pontos magnéticos (cursor, início, fim e bordas dos outros itens) */
function snapPts(exId){
  const p = [0, total, curT];
  st.clips.forEach(c => { if(c.id!==exId){ p.push(c._s, c._s + c.out - c.in); } });
  st.music.forEach(m => { if(m.id!==exId){ p.push(m.start, m.start + m.dur); } });
  st.texts.forEach(x => { if(x.id!==exId){ p.push(x.start, x.start + x.dur); } });
  return p;
}
function snapTo(t, pts){ const th = 10/pps; let best = t, bd = th; for(const q of pts){ const d = Math.abs(q-t); if(d < bd){ bd = d; best = q; } } return best; }
function snapMove(start, dur, pts){ const a = snapTo(start, pts), b = snapTo(start+dur, pts) - dur; const da = Math.abs(a-start), db = Math.abs(b-start);
  if(a===start && b===start) return start; return (a!==start && (b===start || da <= db)) ? a : b; }
lane.addEventListener('click', e => {
  if(hdrag && hdrag.used) return;
  const add = e.target.closest('[data-add]'); if(add){ const k = add.dataset.add; k==='vid' ? $('fileAdd').click() : k==='mus' ? $('fileMus').click() : k==='txt' ? addText() : openPanel('cap'); return; }
  const trb = e.target.closest('[data-tr]'); if(trb){ sel = {k:'tr', id:trb.dataset.tr}; refreshTools(); openPanel('tr'); return; }
  const b = e.target.closest('.blk'); if(!b){ if(sel){ sel = null; refreshAll(); } return; }
  sel = {k:b.dataset.k, id:b.dataset.id}; refreshAll();
});
let hdrag = null;
lane.addEventListener('pointerdown', e => {
  const hd = e.target.closest('.hd'), b = e.target.closest('.blk.sel');
  if(!b || (!hd && !b.classList.contains('mov'))) return;
  e.preventDefault(); e.stopPropagation(); try{ e.target.setPointerCapture(e.pointerId); }catch(_){}
  const it = findSel(); if(!it) return;
  hdrag = {k:sel.k, it, el:b, side: hd ? hd.dataset.h : 'move', sx:e.clientX, o:JSON.parse(JSON.stringify(it)), used:false, pts:snapPts(it.id), snapped:false, idx:-1};
});
lane.addEventListener('pointermove', e => {
  if(!hdrag) return; const dx = e.clientX - hdrag.sx;
  if(!hdrag.used && Math.abs(dx) < 4) return;
  hdrag.used = true; const dt = dx/pps, o = hdrag.o, it = hdrag.it; let snapped = false;
  if(hdrag.k==='clip'){
    if(hdrag.side==='move'){ /* arrastar o clipe para reordenar */
      hdrag.el.classList.add('drag'); hdrag.el.style.transform = `translateX(${dx}px)`;
      const mid = (o._s + (o.out-o.in)/2)*pps + dx, others = st.clips.filter(c => c.id!==it.id);
      hdrag.idx = others.filter(c => (c._s + (c.out-c.in)/2)*pps < mid).length; return; }
    const m = media[it.mid];
    if(hdrag.side==='l') it.in = clamp(o.in + dt, 0, o.out - .3);
    else { let out = clamp(o.out + dt, o.in + .3, m.dur); const edge = it._s + out - it.in, sn = snapTo(edge, hdrag.pts);
      if(sn!==edge){ const no = out + (sn-edge); if(no > o.in+.3 && no <= m.dur){ out = no; snapped = true; } } it.out = out; } }
  else if(hdrag.k==='music'){ const m = media[it.mid];
    if(hdrag.side==='move'){ const s = Math.max(0, o.start + dt), sn = snapMove(s, o.dur, hdrag.pts); snapped = sn!==s; it.start = Math.max(0, sn); }
    else if(hdrag.side==='l'){ const d = clamp(dt, -o.off, o.dur - .1); it.start = Math.max(0, o.start + d); it.off = o.off + d; it.dur = o.dur - d; }
    else { const e2 = snapTo(o.start + o.dur + dt, hdrag.pts); snapped = e2!==o.start+o.dur+dt; it.dur = clamp(e2 - o.start, .1, m.dur - o.off); } }
  else if(hdrag.k==='text'){
    if(hdrag.side==='move'){ const s = Math.max(0, o.start + dt), sn = snapMove(s, o.dur, hdrag.pts); snapped = sn!==s; it.start = Math.max(0, sn); if(it.kind==='cap') it.words.forEach((w,i) => { w.a = o.words[i].a + (it.start - o.start); w.b = o.words[i].b + (it.start - o.start); }); }
    else if(hdrag.side==='l'){ const d = Math.min(dt, o.dur - .2); it.start = Math.max(0, o.start + d); it.dur = o.dur - (it.start - o.start); }
    else { const e2 = snapTo(o.start + o.dur + dt, hdrag.pts); snapped = e2!==o.start+o.dur+dt; it.dur = Math.max(.2, e2 - o.start); }
    if(it.kind==='cap' && hdrag.side!=='move') retimeCap(it); }
  phEl.classList.toggle('snap', snapped);
  { const tip = $('tip'), dd = hdrag.k==='clip' ? it.out-it.in : it.dur; if(dd!==undefined && !(hdrag.k==='clip' && hdrag.side==='move')){ tip.textContent = dd.toFixed(1)+' s'; tip.hidden = false; } }
  schedTL();
  if(hdrag.k==='clip'){ const c = hdrag.it; layout(); showAt(clamp(c._s + (hdrag.side==='l' ? 0 : c.out-c.in-.01), 0, total)); } else drawNow();
});
const endH = () => { if(!hdrag) return; const h = hdrag; phEl.classList.remove('snap'); $('tip').hidden = true; setTimeout(() => { hdrag = null; }, 0);
  if(!h.used) return;
  if(h.k==='clip' && h.side==='move'){
    const from = st.clips.indexOf(h.it); if(h.idx>=0 && h.idx!==from){ st.clips.splice(from,1); st.clips.splice(h.idx,0,h.it); commit(); refreshAll(); setT(h.it._s + .01); toast('Clipe movido'); }
    else refreshAll();
    return; }
  commit(); refreshAll(); };
lane.addEventListener('pointerup', endH); lane.addEventListener('pointercancel', endH);

/* ============ seleção e ferramentas ============ */
function findSel(){ if(!sel) return null; const L = sel.k==='clip'||sel.k==='tr' ? st.clips : sel.k==='music' ? st.music : st.texts; return L.find(x => x.id===sel.id) || null; }
const MAIN = [['cap','Legendas',()=>openPanel('cap'),'hot'],['fx','Efeitos',()=>openPanel('fx')],['txt','Texto',()=>addText()],['sfx','Sons',()=>openPanel('sfx')],['mus','Áudio',()=>$('fileMus').click()],
  ['filt','Filtros',()=>openPanel('filt')],['adj','Ajustar',()=>openPanel('adj')],['star','Realce 4K',()=>openPanel('re')],['ratio','Formato',()=>openPanel('ratio')],['cmp','Comparar',()=>openPanel('cmp')],['ext','Exportar',()=>openPanel('exp')]];
const CLIPT = [['cut','Dividir',splitSel],['fx','Efeitos',()=>openPanel('fx')],['vol','Volume',()=>openPanel('vol')],['filt','Filtros',()=>openPanel('filt')],['adj','Ajustar',()=>openPanel('adj')],
  ['dup','Duplicar',dupSel],['left','Mover',()=>moveClip(-1)],['right','Mover',()=>moveClip(1)],['del','Excluir',delSel,'danger']];
const MUST = [['vol','Volume',()=>openPanel('vol')],['cut','Dividir',splitSel],['dup','Duplicar',dupSel],['del','Excluir',delSel,'danger']];
const TXTT = [['edit','Editar',()=>openPanel('text')],['cut','Dividir',splitSel],['dup','Duplicar',dupSel],['del','Excluir',delSel,'danger']];
const CAPT = [['edit','Editar',()=>openPanel('capedit')],['cap','Estilo',()=>openPanel('cap')],['del','Excluir',delSel,'danger']];
let TB = MAIN;
function refreshTools(){
  const it = findSel();
  TB = !sel || sel.k==='tr' ? MAIN : sel.k==='clip' ? CLIPT : sel.k==='music' ? MUST : (it && it.kind==='cap' ? CAPT : TXTT);
  $('backB').hidden = TB===MAIN;
  $('tbar').innerHTML = TB.map(([i,l,,c],n) => `<button data-n="${n}" class="${c||''}" ${!st.clips.length && TB===MAIN && !['cap','txt'].includes(i) ? 'disabled' : ''}>${ico(i)}${l}</button>`).join('');
}
$('tbar').addEventListener('click', e => { const b = e.target.closest('button'); if(b) TB[+b.dataset.n][2](); });
$('backB').onclick = () => { sel = null; refreshAll(); };
function refreshAll(){ layout(); if(gl && st.clips.length) ensureWork(); renderTL(); refreshTools(); updTime(); updUndo(); fitCanvas();
  $('ratioB').textContent = st.ratio==='auto' ? 'Original' : st.ratio; }

/* botão de tesoura: divide o clipe que está sob a linha branca, sem precisar selecionar */
$('splitB').onclick = () => {
  const t = curT, c = st.clips.find(x => t >= x._s && t < x._s + x.out - x.in);
  if(!c) return toast('Posicione a linha branca sobre um clipe');
  sel = {k:'clip', id:c.id}; splitSel();
};
function splitSel(){
  const it = findSel(); if(!it) return; const t = curT;
  if(sel.k==='clip'){ const lt = it.in + (t - it._s);
    if(t < it._s || lt - it.in < .15 || it.out - lt < .15) return toast('Posicione a linha branca dentro do clipe para dividir');
    const n = {...JSON.parse(JSON.stringify(it)), id:nid('c'), in:lt}; it.out = lt; n.tr = it.tr; it.tr = {type:'none', dur:.5};
    st.clips.splice(st.clips.indexOf(it)+1, 0, n); }
  else { const L = sel.k==='music' ? st.music : st.texts; const a = t - it.start;
    if(a < .15 || it.dur - a < .15) return toast('Posicione a linha branca dentro do item para dividir');
    const n = {...JSON.parse(JSON.stringify(it)), id:nid('x'), start:t, dur:it.dur - a}; if(sel.k==='music') n.off = it.off + a; it.dur = a; L.push(n); }
  commit(); refreshAll(); toast('Dividido');
}
function dupSel(){
  const it = findSel(); if(!it) return; const n = {...JSON.parse(JSON.stringify(it)), id:nid('d')};
  if(sel.k==='clip') st.clips.splice(st.clips.indexOf(it)+1, 0, n);
  else { n.start = it.start + it.dur; (sel.k==='music' ? st.music : st.texts).push(n); }
  sel = {k:sel.k, id:n.id}; commit(); refreshAll(); toast('Duplicado');
}
function delSel(){
  const it = findSel(); if(!it) return; const L = sel.k==='clip' ? st.clips : sel.k==='music' ? st.music : st.texts;
  L.splice(L.indexOf(it), 1); sel = null; commit();
  if(!st.clips.length){ $('cwrap').hidden = true; $('empty').hidden = false; setEditEnabled(false); }
  refreshAll(); setT(Math.min(curT, total)); toast('Excluído');
}
function moveClip(dir){
  const it = findSel(); const i = st.clips.indexOf(it), j = i + dir; if(i<0 || j<0 || j>=st.clips.length) return;
  st.clips.splice(i,1); st.clips.splice(j,0,it); commit(); refreshAll(); setT(it._s + .01);
}
function addText(){
  if(!st.clips.length) return toast('Adicione um vídeo primeiro');
  const start = curT >= total - .2 ? 0 : curT;
  const x = {id:nid('t'), kind:'txt', text:'Seu texto', start, dur:Math.min(3, Math.max(.5, total-start)), x:.5, y:.5, size:.07, font:'Montserrat', color:'#ffffff', style:'none', bg:'#000000', anim:'pop'};
  st.texts.push(x); sel = {k:'text', id:x.id}; commit(); refreshAll(); openPanel('text');
}

/* ============ legendas dinâmicas (formato viral) ============ */
function parseScript(s){ return s.replace(/\s+/g,' ').trim().split(' ').filter(Boolean).map(tok => ({w:tok.replace(/\*/g,''), hl:/\*/.test(tok)})).filter(z => z.w); }
async function voiceSegs(){
  const step = .02, n = Math.ceil(total/step), env = new Float32Array(n); let any = false;
  for(const c of st.clips){ if(c.mute) continue; const ab = await mediaAudio(media[c.mid]); if(!ab) continue; any = true;
    const d = ab.getChannelData(0), sr = ab.sampleRate, d2 = ab.numberOfChannels>1 ? ab.getChannelData(1) : d;
    for(let i=Math.floor(c._s/step); i<n && i*step < c._s + (c.out-c.in); i++){ const lt = c.in + (i*step - c._s), a = Math.floor(lt*sr), b = Math.min(d.length, a + Math.floor(step*sr));
      let s = 0, k = 0; for(let j=Math.max(0,a); j<b; j+=4){ const v = (d[j]+d2[j])*.5; s += v*v; k++; } env[i] = Math.max(env[i], k ? Math.sqrt(s/k) : 0); } }
  if(!any) return null;
  const sorted = Array.from(env).sort((a,b) => a-b), p90 = sorted[Math.floor(sorted.length*.9)] || 0, thr = Math.max(.006, p90*.22);
  const segs = []; let s0 = -1, gap = 0;
  for(let i=0;i<n;i++){ const on = env[i] > thr;
    if(on){ if(s0 < 0) s0 = i; gap = 0; } else if(s0 >= 0){ gap++; if(gap*step > .28){ segs.push([s0*step, (i-gap+1)*step]); s0 = -1; gap = 0; } } }
  if(s0 >= 0) segs.push([s0*step, n*step]);
  return segs.filter(([a,b]) => b - a > .15);
}
async function genCaps(script, sync){
  const words = parseScript(script); if(!words.length){ toast('Escreva ou cole o texto falado no vídeo'); return; }
  let segs = sync ? await voiceSegs() : null;
  if(!segs || !segs.length){ segs = [[0, total]]; if(sync) toast('Não detectei voz; distribuí as palavras pelo vídeo todo'); }
  const wt = words.map(z => z.w.length + 2), W = wt.reduce((a,b)=>a+b,0), T = segs.reduce((a,[s,e])=>a+e-s,0);
  const at = f => { let r = f*T; for(const [s,e] of segs){ if(r <= e - s) return s + r; r -= e - s; } return segs[segs.length-1][1]; };
  let cum = 0; words.forEach((z,i) => { z.a = at(cum/W); cum += wt[i]; z.b = at(cum/W); });
  st.texts = st.texts.filter(x => x.kind!=='cap'); const n = st.cap.n;
  for(let i=0;i<words.length;i+=n){ const g = words.slice(i,i+n), nx = words[i+n];
    let end = g[g.length-1].b; if(nx && nx.a - end < .35) end = nx.a;
    g[g.length-1].b = end;
    st.texts.push({id:nid('p'), kind:'cap', start:g[0].a, dur:Math.max(.15, end - g[0].a), x:.5, y:st.cap.y, size:st.cap.size, preset:st.cap.preset, words:g.map(z => ({w:z.w, hl:z.hl, a:z.a, b:z.b}))}); }
  st.capScript = script; commit(); refreshAll(); setT(words[0].a + .05);
  toast(`${Math.ceil(words.length/n)} legendas criadas`);
}
function retimeCap(x){ const n = x.words.length, wt = x.words.map(w => w.w.length + 2), W = wt.reduce((a,b)=>a+b,0); let c = 0;
  x.words.forEach((w,i) => { w.a = x.start + x.dur*c/W; c += wt[i]; w.b = x.start + x.dur*c/W; }); }

/* ============ painéis ============ */
let panel = null;
$('shOk').onclick = closePanel;
function closePanel(){ $('sheet').hidden = true; panel = null; commit(); refreshAll(); }
const slider = (id,label,min,max,step,val,fmt) => `<label class="row"><div><span>${label}</span><output id="o_${id}">${fmt(val)}</output></div><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
function bindSlider(id, fmt, set){ const el = $(id); el.addEventListener('input', () => { set(+el.value); $('o_'+id).textContent = fmt(+el.value); drawNow(); }); el.addEventListener('change', commit); }
const pct = v => Math.round(v*100)+'%', sgn = v => (v>0?'+':'')+Math.round(v*100), f2 = v => (+v).toFixed(2), sec = v => (+v).toFixed(1)+' s';
function targets(){ const it = findSel(); if(sel && sel.k==='clip' && it) return [it]; return st.clips; }
const pills = (id, opts, cur) => `<div class="pills" id="${id}">${opts.map(([k,l]) => `<button data-v="${k}" aria-pressed="${cur===k}">${l}</button>`).join('')}</div>`;
function bindPills(id, set){ $(id).onclick = e => { const b = e.target.closest('button'); if(!b) return; $(id).querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z===b)); set(b.dataset.v); drawNow(); commit(); }; }
function openPanel(name){
  panel = name; const B = $('shB'); let T = '';
  if(name==='re'){ T = 'Realce 4K';
    const D = [['clar','Clareza (microcontraste)',0,2,.05],['sharp','Nitidez',0,2.5,.05],['fine','Detalhe fino',0,1.5,.05],['contr','Contraste (pretos)',0,1.6,.05],['sat','Cor (saturação)',.8,1.6,.01],['grain','Grão',0,1,.05]];
    const pre = Object.keys(PRE).find(k => D.every(([d]) => Math.abs(PRE[k][d]-RE[d])<1e-6));
    B.innerHTML = `<label class="tog">Realce ligado<input type="checkbox" id="reOn" ${RE.on?'checked':''}></label>
      ${pills('rePre', [['leve','Leve'],['padrao','Padrão'],['forte','Forte']], pre)}
      ${D.map(([k,l,a,b,s]) => slider('re_'+k,l,a,b,s,RE[k],f2)).join('')}
      <label class="tog">Modo leve (para celular)<input type="checkbox" id="lite" ${LITE?'checked':''}></label>
      <p class="hint">Vale para o projeto inteiro. No modo leve a prévia usa uma imagem menor para não travar; o arquivo exportado sai sempre na qualidade total. Para conferir a nitidez de perto, use Comparar com zoom.</p>`;
    $('lite').onchange = e => { LITE = e.target.checked; try{ localStorage.setItem('realce4k_lite', LITE?'1':'0'); }catch(_){} if(LITE) dropHi(); fitCanvas(); };
    $('reOn').onchange = e => { RE.on = e.target.checked; saveRE(); drawNow(); };
    $('rePre').onclick = e => { const p = e.target.dataset.v; if(!p) return; Object.assign(RE, PRE[p]); saveRE(); openPanel('re'); drawNow(); };
    D.forEach(([k]) => bindSlider('re_'+k, f2, v => { RE[k] = v; saveRE(); }));
  }
  else if(name==='fx'){ const tg = targets(), c = tg[0]; if(!c) return; const f = fxOf(c); T = tg.length>1 ? 'Efeitos · todos os clipes' : 'Efeitos · clipe';
    const MOV = [['none','Nenhum','sem movimento'],['pull','Pull back','começa no detalhe e se afasta'],['push','Push in','aproxima devagar'],['punch','Zoom punch','entra com impacto'],['parallax','Parallax','camadas em ritmos diferentes'],['pan','Pan','câmera desliza'],['shake','Tremor','câmera na mão']];
    B.innerHTML = `<span class="lbl">Movimento</span><div class="grid3" id="fxM">${MOV.map(([k,l,s]) => `<button class="card" data-v="${k}" aria-pressed="${f.mov===k}">${l}<small>${s}</small></button>`).join('')}</div>
      ${slider('fxA','Intensidade do movimento',0,1,.05,f.amt,pct)}
      <span class="lbl">Easing (aceleração)</span>${pills('fxE', [['linear','Linear'],['suave','Suave'],['forte','Forte'],['elastico','Elástico']], f.ease)}
      ${slider('fxG','Glow (brilho que vaza)',0,1,.05,f.glow,pct)}
      ${slider('fxB','Blur (desfoque)',0,1,.05,f.blur,pct)}
      ${slider('fxI','Blur de entrada',0,1.5,.1,f.bin,v => +v ? sec(v) : 'desligado')}
      ${slider('fxH','Glitch',0,1,.05,f.glitch,pct)}
      <p class="hint">O motion blur entra sozinho quando a câmera se move rápido (pull back, zoom punch, transições whip e zoom). ${tg.length>1 ? 'Sem clipe selecionado, vale para todos.' : ''}</p>`;
    $('fxM').onclick = e => { const b = e.target.closest('button'); if(!b) return; tg.forEach(x => fxOf(x).mov = b.dataset.v); $('fxM').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z===b)); commit(); schedTL(); showAt(tg[0]._s + .02); };
    bindPills('fxE', v => tg.forEach(x => fxOf(x).ease = v));
    bindSlider('fxA', pct, v => tg.forEach(x => fxOf(x).amt = v));
    bindSlider('fxG', pct, v => tg.forEach(x => fxOf(x).glow = v));
    bindSlider('fxB', pct, v => tg.forEach(x => fxOf(x).blur = v));
    bindSlider('fxI', v => +v ? sec(v) : 'desligado', v => tg.forEach(x => fxOf(x).bin = v));
    bindSlider('fxH', pct, v => tg.forEach(x => fxOf(x).glitch = v));
  }
  else if(name==='sfx'){ T = 'Efeitos sonoros';
    B.innerHTML = `<div class="grid3" id="sfxG">${Object.entries(SFX).map(([k,[n,d]]) => `<button class="card" data-v="${k}">${ico('sfx')}${n}<small>${d.toFixed(1)} s</small></button>`).join('')}</div>
      <div class="pills"><button id="sfxTr">Whoosh em todas as transições</button></div>
      <p class="hint">Toque num som para ouvir e colocar na posição da linha branca. Som em cada corte deixa o vídeo mais dinâmico.</p>`;
    $('sfxG').onclick = async e => { const b = e.target.closest('button'); if(!b) return; const k = b.dataset.v; previewSfx(k);
      const it = await addSfx(k, curT); commit(); schedTL(); toast(`${SFX[k][0]} em ${fmtT(it.start)}`); };
    $('sfxTr').onclick = async () => { let n = 0; for(let i=0;i<st.clips.length-1;i++){ const c = st.clips[i], at = st.clips[i+1]._s + c._td/2 - .35; await addSfx(c.tr.type==='glitch' ? 'glitch' : c.tr.type==='flash' ? 'camera' : 'whoosh', at); n++; }
      if(!n) return toast('Adicione pelo menos dois clipes'); commit(); refreshAll(); toast(`${n} sons adicionados`); };
  }
  else if(name==='cap'){ T = 'Legendas dinâmicas';
    const C = st.cap;
    B.innerHTML = `<textarea id="capS" placeholder="Cole aqui o que é falado no vídeo. Use *asteriscos* para destacar palavras-chave.">${esc(st.capScript||'')}</textarea>
      <span class="lbl">Estilo</span><div class="grid3" id="capP">${Object.entries(CAPS).map(([k,P]) => `<button class="card" data-v="${k}" aria-pressed="${C.preset===k}"><span class="capprev" style="font-family:'${P.font}';font-weight:${P.w};color:${P.fill};${P.stroke?`-webkit-text-stroke:1px ${P.stroke};`:''}">${P.single ? (P.upper?'PALAVRA':'palavra') : P.box ? `eu <b style="background:${P.box};padding:0 4px;border-radius:4px">vi</b> isso` : `${P.upper?'EU':'eu'} <b style="color:${P.on}">${P.upper?'VI':'vi'}</b>`}</span>${P.name}</button>`).join('')}</div>
      <span class="lbl">Palavras por vez</span>${pills('capN', [['1','1'],['2','2'],['3','3'],['4','4']], String(C.n))}
      <span class="lbl">Posição</span>${pills('capY', [['.2','Em cima'],['.5','Centro'],['.72','Embaixo']], String(C.y))}
      ${slider('capZ','Tamanho',.035,.12,.005,C.size,v => Math.round(v*1000)/10+'%')}
      <label class="tog">Sincronizar com a voz do vídeo<input type="checkbox" id="capSync" checked></label>
      <button class="btn full go" id="capGo">Gerar legendas</button>
      ${st.texts.some(x => x.kind==='cap') ? '<button class="btn" id="capDel">Remover legendas</button>' : ''}
      <p class="hint">O app não transcreve a fala sozinho: cole o texto (do roteiro ou de um transcritor). Ele detecta quando há voz e distribui as palavras no ritmo da fala. Depois, toque numa legenda para corrigir, e arraste as pontas do bloco laranja para ajustar o tempo.</p>`;
    $('capP').onclick = e => { const b = e.target.closest('button'); if(!b) return; C.preset = b.dataset.v; st.texts.forEach(x => { if(x.kind==='cap') x.preset = C.preset; });
      $('capP').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z===b)); drawNow(); commit(); };
    bindPills('capN', v => { C.n = +v; });
    bindPills('capY', v => { C.y = +v; st.texts.forEach(x => { if(x.kind==='cap') x.y = C.y; }); });
    bindSlider('capZ', v => Math.round(v*1000)/10+'%', v => { C.size = v; st.texts.forEach(x => { if(x.kind==='cap') x.size = v; }); });
    $('capS').onchange = e => { st.capScript = e.target.value; };
    $('capGo').onclick = async () => { $('capGo').disabled = true; $('capGo').textContent = 'Analisando a voz…'; await genCaps($('capS').value, $('capSync').checked); closePanel(); };
    if($('capDel')) $('capDel').onclick = () => { st.texts = st.texts.filter(x => x.kind!=='cap'); sel = null; commit(); closePanel(); toast('Legendas removidas'); };
  }
  else if(name==='capedit'){ const x = findSel(); if(!x || x.kind!=='cap') return; T = 'Editar legenda';
    B.innerHTML = `<textarea id="ceT">${esc(x.words.map(w => (w.hl?'*':'')+w.w+(w.hl?'*':'')).join(' '))}</textarea>
      <p class="hint">Corrija as palavras deste trecho. Use *asteriscos* para destacar. O tempo do bloco é mantido.</p>`;
    $('ceT').oninput = e => { const w = parseScript(e.target.value); if(!w.length) return; x.words = w.map(z => ({w:z.w, hl:z.hl, a:0, b:0})); retimeCap(x); drawNow(); schedTL(); };
    $('ceT').onchange = commit;
  }
  else if(name==='filt'){ const tg = targets(), c = tg[0]; if(!c) return; T = tg.length>1 ? 'Filtros · todos os clipes' : 'Filtros · clipe';
    const drawL = () => { $('lutG').innerHTML = lutList.map((l,i) => `<button class="card" data-i="${i}" aria-pressed="${c.lut===l.name}"><i style="background:${swatch(l)}"></i>${esc(l.name)}</button>`).join(''); };
    B.innerHTML = `<div class="grid3" id="lutG"></div>${slider('lamt','Intensidade',0,1,.05,c.lamt,pct)}
      <label class="imp">${ico('ext')}Importar LUT (.cube)<input class="hid" id="lutfile" type="file" multiple></label>
      <p class="hint" id="lutmsg">${tg.length>1 ? 'Sem clipe selecionado, o filtro vale para todos.' : 'Filtro só deste clipe.'}</p>`;
    drawL();
    $('lutG').onclick = e => { const b = e.target.closest('button'); if(!b) return; const n = lutList[+b.dataset.i].name; tg.forEach(x => x.lut = n); drawL(); drawNow(); commit(); };
    bindSlider('lamt', pct, v => tg.forEach(x => x.lamt = v));
    $('lutfile').onchange = async e => { const msgs = [];
      for(const f of e.target.files){ try{ const l = parseCube(await f.text()); let nm = f.name.replace(/\.[^.]+$/,'').slice(0,40) || 'LUT', k = 2;
          while(lutList.some(x => x.name===nm)) nm = nm.replace(/ \d+$/,'') + ' ' + k++;
          lutList.push({name:nm, size:l.size, data:l.data, user:true}); tg.forEach(x => x.lut = nm);
          try{ await dbDo('readwrite', s => s.put({name:nm, size:l.size, data:l.data})); }catch(err){}
          msgs.push(`“${nm}” importada.`); }catch(err){ msgs.push(`${f.name}: ${err.message}.`); } }
      e.target.value = ''; $('lutmsg').textContent = msgs.join(' '); drawL(); drawNow(); commit(); };
  }
  else if(name==='adj'){ const tg = targets(), c = tg[0]; if(!c) return; T = tg.length>1 ? 'Ajustar · todos os clipes' : 'Ajustar · clipe';
    const D = [['bri','Brilho'],['con','Contraste'],['sat','Saturação'],['exp','Exposição'],['temp','Temperatura']];
    B.innerHTML = D.map(([k,l]) => slider('aj_'+k,l,-1,1,.02,c.adj[k],sgn)).join('') + slider('aj_sh','Nitidez extra',0,1,.02,c.adj.sh,sgn)
      + `<div class="pills"><button id="ajReset">Redefinir</button>${tg.length===1 && st.clips.length>1 ? '<button id="ajAll">Aplicar a todos</button>' : ''}</div>`;
    [...D.map(d=>d[0]),'sh'].forEach(k => bindSlider('aj_'+k, sgn, v => tg.forEach(x => x.adj[k] = v)));
    $('ajReset').onclick = () => { tg.forEach(x => x.adj = {...ADJ0}); commit(); openPanel('adj'); drawNow(); };
    if($('ajAll')) $('ajAll').onclick = () => { st.clips.forEach(x => { x.adj = {...c.adj}; x.lut = c.lut; x.lamt = c.lamt; x.fx = {...fxOf(c)}; }); commit(); drawNow(); toast('Ajustes, filtro e efeitos aplicados a todos'); };
  }
  else if(name==='vol'){ const it = findSel(); if(!it) return; T = sel.k==='clip' ? 'Volume do clipe' : 'Volume do áudio';
    B.innerHTML = slider('vol','Volume',0,2,.05,it.vol,pct) + (sel.k==='clip' ? `<label class="tog">Silenciar áudio do clipe<input type="checkbox" id="mute" ${it.mute?'checked':''}></label>` : '')
      + `<p class="hint">Acima de 100% aumenta o volume no arquivo exportado; na prévia o máximo é 100%.</p>`;
    bindSlider('vol', pct, v => { it.vol = v; });
    if($('mute')) $('mute').onchange = e => { it.mute = e.target.checked; commit(); };
  }
  else if(name==='tr'){ const c = findSel(); if(!c) return; T = 'Transição';
    B.innerHTML = `<div class="grid3" id="trG">${TRN.map(([k,l]) => `<button class="card" data-t="${k}" aria-pressed="${c.tr.type===k}">${ico('tr')}${l}</button>`).join('')}</div>`
      + slider('trd','Duração',.2,1.5,.1,c.tr.dur,sec) + `<div class="pills"><button id="trAll">Aplicar a todas</button></div>
      <p class="hint">Match cut: corte onde as formas das duas cenas se encaixam e use “Zoom” para a passagem ficar invisível.</p>`;
    $('trG').onclick = e => { const b = e.target.closest('button'); if(!b) return; c.tr.type = b.dataset.t; $('trG').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x===b)); commit(); refreshAll(); setT(c._s + (c.out-c.in) - c._td*.5); };
    bindSlider('trd', sec, v => { c.tr.dur = v; layout(); });
    $('trAll').onclick = () => { st.clips.forEach((x,i) => { if(i < st.clips.length-1) x.tr = {...c.tr}; }); commit(); refreshAll(); toast('Transição aplicada a todas'); };
  }
  else if(name==='text'){ const x = findSel(); if(!x || sel.k!=='text' || x.kind==='cap') return; T = 'Texto';
    const COL = ['#ffffff','#111111','#ff6a13','#ffd23f','#3ddc84','#3fa7ff','#ff4d8d','#b9d9d6'];
    B.innerHTML = `<textarea id="txT">${esc(x.text)}</textarea>
      <span class="lbl">Animação</span><div class="pills" id="txA">${ANIMS.map(([k,l]) => `<button data-v="${k}" aria-pressed="${(x.anim||'none')===k}">${l}</button>`).join('')}</div>
      <div class="pills" id="txF">${FONTS.map(([f,w]) => `<button data-v="${f}" aria-pressed="${x.font===f}" style="font-family:'${f}';font-weight:${w}">${f.split(' ')[0]}</button>`).join('')}</div>
      <span class="lbl">Cor do texto</span><div class="sw" id="txC">${COL.map(c => `<button data-v="${c}" style="background:${c}" aria-pressed="${x.color===c}" title="${c}"></button>`).join('')}</div>
      ${pills('txS', [['none','Sem fundo'],['box','Caixa'],['stroke','Contorno']], x.style)}
      <span class="lbl" id="txBl">${x.anim==='matte' ? 'Cor fora da janela' : 'Cor da caixa ou contorno'}</span><div class="sw" id="txB">${COL.map(c => `<button data-v="${c}" style="background:${c}" aria-pressed="${x.bg===c}" title="${c}"></button>`).join('')}</div>
      ${slider('txZ','Tamanho',.02,.2,.005,x.size,v=>Math.round(v*1000)/10+'%')}
      ${pills('txY', [['.15','Em cima'],['.5','Centro'],['.82','Embaixo']], '')}
      <p class="hint">Arraste o texto no vídeo para posicionar. “Janela (track matte)” mostra o vídeo por dentro das letras, que crescem até virar a cena inteira.</p>`;
    const up = () => { drawNow(); schedTL(); };
    $('txT').oninput = e => { x.text = e.target.value || ' '; up(); }; $('txT').onchange = commit;
    bindPills('txA', v => { x.anim = v; $('txBl').textContent = v==='matte' ? 'Cor fora da janela' : 'Cor da caixa ou contorno'; if(v==='matte' && x.bg==='#000000') x.bg = '#111111'; schedTL(); showAt(x.start + .05); curT = x.start + .05; scrollToT(curT); });
    bindPills('txF', v => { x.font = v; document.fonts.load(`${fw(v)} 40px '${v}'`).then(drawNow).catch(()=>{}); });
    for(const [id,k] of [['txC','color'],['txB','bg']]) $(id).onclick = e => { const b = e.target.closest('button'); if(!b) return; x[k] = b.dataset.v; $(id).querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z===b)); up(); commit(); };
    bindPills('txS', v => { x.style = v; });
    bindPills('txY', v => { x.y = +v; x.x = .5; });
    bindSlider('txZ', v=>Math.round(v*1000)/10+'%', v => { x.size = v; });
  }
  else if(name==='ratio'){ T = 'Formato';
    B.innerHTML = `${pills('raG', ['auto','9:16','4:5','1:1','16:9'].map(r => [r, r==='auto'?'Original':r]), st.ratio)}
      ${pills('fiG', [['cover','Preencher a tela'],['fit','Mostrar inteiro']], st.fit)}
      <p class="hint">Instagram Reels e Stories: 9:16. Feed: 4:5. “Preencher” corta as bordas; “Mostrar inteiro” põe faixas pretas.</p>`;
    bindPills('raG', v => { st.ratio = v; ensureWork(); refreshAll(); });
    bindPills('fiG', v => { st.fit = v; });
  }
  else if(name==='cmp'){ T = 'Comparar';
    if(split>=1){ split = .5; $('cmpB').setAttribute('aria-pressed', true); }
    B.innerHTML = slider('cs','Divisão (esquerda tratado, direita original)',0,1,.01,split,pct)
      + `${pills('zG', [['1','1x'],['2','2x'],['3','3x']], String(zoom))}
      <p class="hint">Arraste o dedo sobre o vídeo para mover a linha. Compare com zoom 2x, porque a tela reduz a imagem e esconde a nitidez. Para mover a área com zoom, desligue a comparação e arraste o vídeo.</p>`;
    bindSlider('cs', pct, v => { split = clamp(v,.001,1); $('cmpB').setAttribute('aria-pressed', split<1); });
    $('zG').onclick = e => { const z = +e.target.dataset.v; if(!z) return; zoom = z; ctr = [.5,.5]; $('zG').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v===z)); drawNow(); };
    drawNow();
  }
  else if(name==='exp'){ T = 'Exportar';
    B.innerHTML = `<label class="row"><span class="hint">Arquivo</span><select id="fmt"><option value="v">Vídeo final para postar</option><option value="c">Antes e depois (linha passando)</option></select></label>
      <label class="row"><span class="hint">Resolução</span><select id="res"><option value="4k" ${RES==='4k'?'selected':''}>4K UHD (recomendado para postar)</option><option value="hd" ${RES==='hd'?'selected':''}>1080p (arquivo menor, mais rápido)</option></select></label>
      <button class="btn full go" id="go" ${st.clips.length?'':'disabled'}>Exportar MP4 · ${fmtT(total)}</button>
      <div class="prog"><i id="bar"></i></div><p class="hint" id="status">${st.clips.length ? 'Deixe a tela aberta até terminar.' : 'Adicione um vídeo primeiro.'}</p>
      <button class="btn full go" id="saveBtn" hidden>Salvar no iPhone</button>
      <video id="result" controls playsinline hidden></video>
      <p class="hint">No Instagram, ative “Enviar na qualidade mais alta” e poste pelo Wi-Fi, sem editar nada dentro do app.</p>
      <button class="btn" id="diag">Verificar este aparelho</button><p class="hint" id="diagT"></p>`;
    $('diag').onclick = diagnose;
    $('res').onchange = e => { RES = e.target.value; try{ localStorage.setItem('realce4k_res', RES); }catch(_){} updRes(); };
    $('go').onclick = exportVideo;
  }
  $('shT').textContent = T; $('sheet').hidden = false;
}
$('topExp').onclick = () => openPanel('exp');
$('ratioB').onclick = () => openPanel('ratio');
function updRes(){ $('resB').firstChild.textContent = RES==='4k' ? '4K ' : '1080p '; }
$('resB').onclick = () => { RES = RES==='4k' ? 'hd' : '4k'; try{ localStorage.setItem('realce4k_res', RES); }catch(_){} updRes(); toast(RES==='4k' ? 'Exportar em 4K' : 'Exportar em 1080p'); };
updRes();

async function diagnose(){
  const out = [], ok = b => b ? 'sim' : 'não';
  let gpu = '?'; try{ const e = gl.getExtension('WEBGL_debug_renderer_info'); gpu = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); }catch(e){}
  out.push(`Aparelho: ${MOBILE ? 'celular/tablet' : 'computador'} · modo leve: ${ok(LITE)}`);
  out.push(`Placa de vídeo: ${gpu}`);
  let v4 = false, v1 = false, aac = false;
  try{ v4 = !!(window.VideoEncoder && await pickCodec(2160,3840,60e6)); v1 = !!(window.VideoEncoder && await pickCodec(1080,1920,20e6)); }catch(e){}
  try{ aac = !!(window.AudioEncoder && (await AudioEncoder.isConfigSupported({codec:'mp4a.40.2', sampleRate:48000, numberOfChannels:2, bitrate:192000})).supported); }catch(e){}
  out.push(`Exportar 4K: ${ok(v4)} · 1080p: ${ok(v1)} · música/volume no arquivo: ${ok(aac)}`);
  out.push(`Offline pronto: ${ok(!!navigator.serviceWorker && !!navigator.serviceWorker.controller)}`);
  const vs = Object.values(media).filter(m => m.kind==='video');
  if(vs.length) out.push('Vídeos: ' + vs.map(m => `${m.w}×${m.h} ${m.dur.toFixed(0)} s`).join(', '));
  if(st.clips.length){ const t0 = performance.now(); for(let i=0;i<5;i++){ render(curT, {pool:POOL.lo, zoom:1, ctr:[.5,.5], split:1, line:0}); } gl.finish();
    out.push(`Tempo por quadro na prévia: ${((performance.now()-t0)/5).toFixed(0)} ms (até 40 ms fica fluido)`); }
  $('diagT').textContent = out.join('\n'); $('diagT').style.whiteSpace = 'pre-line'; drawNow();
}

/* ============ áudio da exportação ============ */
async function buildMix(dur){
  const sr = 48000, ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(dur*sr)), sr); let any = false;
  for(let i=0;i<st.clips.length;i++){ const c = st.clips[i]; if(c.mute || c.vol<=0) continue;
    const ab = await mediaAudio(media[c.mid]); if(!ab) continue;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ab; s.connect(g).connect(ctx.destination);
    const d = c.out-c.in, prev = st.clips[i-1]; g.gain.setValueAtTime(prev && prev._td ? 0 : c.vol, c._s);
    if(prev && prev._td) g.gain.linearRampToValueAtTime(c.vol, c._s + prev._td);
    if(c._td){ g.gain.setValueAtTime(c.vol, c._s + d - c._td); g.gain.linearRampToValueAtTime(0, c._s + d); }
    s.start(c._s, c.in, d); any = true; }
  for(const m of st.music){ if(m.vol<=0 || m.start >= dur) continue; const md = media[m.mid], ab = md && md.ab; if(!ab) continue;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ab; g.gain.value = m.vol; s.connect(g).connect(ctx.destination);
    s.start(m.start, m.off, Math.min(m.dur, dur - m.start)); any = true; }
  return any ? await ctx.startRendering() : null;
}
function asc(rate, ch){ const R=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350]; let i = R.indexOf(rate); if(i<0) i = 4; return new Uint8Array([(2<<3)|(i>>1), ((i&1)<<7)|(ch<<3)]); }
async function rawAudio(m){
  if(m.raw!==undefined) return m.raw; m.raw = null; if(!window.MP4Box || !m.file || m.file.size > BIG_FILE*1.6) return null;
  const buf = await m.file.arrayBuffer(); buf.fileStart = 0;
  m.raw = await new Promise(res => { const mp4 = MP4Box.createFile(); let tr = null; const out = [];
    mp4.onError = () => res(null);
    mp4.onReady = info => { tr = info.audioTracks && info.audioTracks[0]; if(!tr || !/^mp4a/.test(tr.codec)) return res(null); mp4.setExtractionOptions(tr.id, null, {nbSamples:1e9}); mp4.start(); };
    mp4.onSamples = (id,u,s) => { for(const x of s) out.push(x); };
    try{ mp4.appendBuffer(buf); mp4.flush(); }catch(e){ return res(null); }
    setTimeout(() => { if(!tr || !out.length) return res(null); res({sr:tr.audio.sample_rate, ch:tr.audio.channel_count, samples:out}); }, 0); });
  return m.raw;
}

/* ============ exportação ============ */
async function pickCodec(w,h,br){
  const list = w*h > 2e6 ? ['avc1.640034','avc1.640033','avc1.4d0034','avc1.640028'] : ['avc1.640028','avc1.640032','avc1.4d0028','avc1.42e028'];
  for(const codec of list){ const cfg = {codec, width:w, height:h, bitrate:br, framerate:30, avc:{format:'avc'}};
    try{ const r = await VideoEncoder.isConfigSupported(cfg); if(r.supported) return cfg; }catch(e){} }
  return null;
}
let downloads = null;
(async () => { try{ if(window.claude && claude.use) downloads = await claude.use('downloads'); }catch(e){} })();
let lastBlob = null, lastName = '';
/* salvar: no iPhone, abre a folha de compartilhamento (Salvar vídeo / Arquivos). Precisa ser um toque do usuário. */
async function shareFile(){
  if(!lastBlob) return; const file = new File([lastBlob], lastName, {type:'video/mp4'});
  try{
    if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:lastName}); toast('Escolha “Salvar vídeo” para ir à galeria'); return; }
  }catch(e){ if(e && e.name==='AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = lastName; document.body.append(a); a.click(); a.remove();
}
async function exportVideo(){
  if(!st.clips.length || busy) return;
  const stat = $('status'), comp = $('fmt').value === 'c', hd = comp || RES === 'hd';
  if(!window.VideoEncoder || !window.VideoFrame){ stat.textContent = 'Este navegador não exporta vídeo. No iPhone, atualize para o iOS 17 ou mais novo; no computador, use o Chrome.'; return; }
  if(!window.Mp4Muxer){ stat.textContent = 'Não carreguei o componente de exportação. Recarregue a página.'; return; }
  if(playing) pause();
  layout(); ensureWork(); const A = projAspect(), short = hd ? 1080 : 2160;
  let W, H; if(A < 1){ W = short; H = Math.round(short/A/2)*2; } else { H = short; W = Math.round(short*A/2)*2; }
  busy = true; $('go').disabled = true; $('topExp').disabled = true; $('result').hidden = true; $('saveBtn').hidden = true;
  const keep = [cv.width, cv.height];
  try{
    stat.textContent = 'Preparando…';
    let cfg = await pickCodec(W, H, hd ? 20e6 : 60e6);
    if(!cfg && !hd){ W = Math.round(W/4)*2; H = Math.round(H/4)*2; cfg = await pickCodec(W,H,20e6); if(cfg) toast('Este aparelho não gera 4K; exportando em 1080p'); }
    if(!cfg) throw new Error('Este aparelho não consegue codificar o vídeo nesse tamanho.');
    const fl = new Set(); st.texts.forEach(x => fl.add(x.kind==='cap' ? `${(CAPS[x.preset]||CAPS.viral).w} 40px '${(CAPS[x.preset]||CAPS.viral).font}'` : `${fw(x.font)} 40px '${x.font}'`));
    await Promise.all([...fl].map(f => document.fonts.load(f).catch(()=>{})));
    let aMode = null, mix = null, aCfg = null, raw = null; const dur = total;
    if(!comp){
      stat.textContent = 'Preparando o áudio…';
      if(window.AudioEncoder){ aCfg = {codec:'mp4a.40.2', sampleRate:48000, numberOfChannels:2, bitrate:192000};
        try{ const r = await AudioEncoder.isConfigSupported(aCfg); if(r.supported){ mix = await buildMix(dur); if(mix) aMode = 'enc'; } }catch(e){} }
      if(!aMode && !st.music.length){ const m0 = await rawAudio(media[st.clips[0].mid]); if(m0){ raw = m0; aMode = 'raw'; } }
      if(!aMode && (st.music.length || st.clips.some(c => !c.mute))) toast(st.music.length ? 'Este navegador não mistura áudio; o vídeo sai sem som' : 'Vídeo sem som');
    }
    const target = new Mp4Muxer.ArrayBufferTarget();
    const mux = new Mp4Muxer.Muxer({target, fastStart:'in-memory', firstTimestampBehavior:'offset',
      video:{codec:'avc', width:W, height:H, frameRate:30},
      audio: aMode==='enc' ? {codec:'aac', numberOfChannels:2, sampleRate:48000} : aMode==='raw' ? {codec:'aac', numberOfChannels:raw.ch, sampleRate:raw.sr} : undefined});
    let encErr = null;
    const enc = new VideoEncoder({output:(c,m) => mux.addVideoChunk(c,m), error:e => encErr = e});
    enc.configure(cfg);
    cv.width = W; cv.height = H;
    const cc = document.createElement('canvas'); cc.width = W; cc.height = H; const cx = cc.getContext('2d');
    const N = Math.max(1, Math.floor(dur*30)), per = Math.min(4.7, Math.max(3, dur/2)), t0w = performance.now();
    for(let i=0;i<N;i++){
      if(encErr) throw encErr;
      const t = Math.min(dur - .001, i/30 + .001), fi = frameInfo(t);
      await Promise.all(fi.act.map(c => seekV(vidOf(c), localT(c, t))));
      const sp = comp ? .5 - .42*Math.cos(2*Math.PI*(i/30)/per) : 1;
      render(t, {pool:hiPool(), fi, zoom:1, ctr:[.5,.5], split:sp, line: comp ? 3/W : 0, seed:i%97});
      let src = cv; const hasTx = st.texts.some(x => x.anim!=='matte' && t >= x.start && t < x.start + x.dur);
      if(comp || hasTx){ cx.drawImage(cv,0,0); src = cc;
        if(hasTx && !comp) drawOverlay(cx, W, H, t, false);
        if(comp){ const x = sp*W, fs = Math.round(W*.037), y = H*.93; cx.font = `600 ${fs}px Poppins, system-ui, sans-serif`; cx.textBaseline = 'middle'; cx.textAlign = 'left';
          for(const [txt,left] of [['TRATADO',true],['ORIGINAL',false]]){ const tw = cx.measureText(txt).width, pad = fs*.45, bx = left ? x-tw-pad*2-fs*.6 : x+fs*.6;
            cx.fillStyle = 'rgba(0,0,0,.6)'; cx.beginPath(); cx.roundRect ? cx.roundRect(bx, y-fs*.8, tw+pad*2, fs*1.6, fs*.8) : cx.rect(bx, y-fs*.8, tw+pad*2, fs*1.6); cx.fill();
            cx.fillStyle = '#fff'; cx.fillText(txt, bx+pad, y); } } }
      const fr = new VideoFrame(src, {timestamp: Math.round(i*1e6/30), duration: Math.round(1e6/30)});
      enc.encode(fr, {keyFrame: i%60===0}); fr.close();
      while(enc.encodeQueueSize > 3) await sleep(4);
      const p = (i+1)/N, el = (performance.now()-t0w)/1000;
      $('bar').style.width = (p*100)+'%'; stat.textContent = `Processando ${Math.round(p*100)}% · faltam ~${Math.max(0, Math.round(el/p - el))} s`;
    }
    await enc.flush(); enc.close();
    if(aMode==='enc'){
      stat.textContent = 'Codificando o áudio…'; let aErr = null;
      const ae = new AudioEncoder({output:(c,m) => mux.addAudioChunk(c,m), error:e => aErr = e}); ae.configure(aCfg);
      const L = mix.getChannelData(0), R = mix.numberOfChannels>1 ? mix.getChannelData(1) : L, n = mix.length;
      for(let i=0;i<n;i+=1024){ const k = Math.min(1024, n-i), d = new Float32Array(k*2); d.set(L.subarray(i,i+k),0); d.set(R.subarray(i,i+k),k);
        const ad = new AudioData({format:'f32-planar', sampleRate:48000, numberOfFrames:k, numberOfChannels:2, timestamp:Math.round(i/48000*1e6), data:d});
        ae.encode(ad); ad.close(); if(ae.encodeQueueSize > 20) await sleep(1); if(aErr) throw aErr; }
      await ae.flush(); ae.close();
    } else if(aMode==='raw'){
      let first = true, lastEnd = 0;
      for(const c of st.clips){ const r = await rawAudio(media[c.mid]); if(!r || r.sr!==raw.sr || r.ch!==raw.ch || c.mute) continue;
        const f0 = r.samples[0].cts;
        for(const s of r.samples){ const lt = (s.cts-f0)/s.timescale; if(lt < c.in) continue; if(lt >= c.out) break;
          const ts = c._s + (lt - c.in), du = s.duration/s.timescale; if(ts < lastEnd - 1e-4 || ts >= dur) continue;
          mux.addAudioChunkRaw(s.data, 'key', ts*1e6, du*1e6, first ? {decoderConfig:{codec:'mp4a.40.2', numberOfChannels:raw.ch, sampleRate:raw.sr, description:asc(raw.sr, raw.ch)}} : undefined);
          first = false; lastEnd = ts + du; } }
    }
    mux.finalize();
    lastBlob = new Blob([target.buffer], {type:'video/mp4'});
    const base = (media[st.clips[0].mid].name.replace(/\.[^.]+$/,'').replace(/[^\w\- ]+/g,'') || 'video').slice(0,50);
    const name = `${base} ${comp ? 'antes e depois' : (W*H>3e6 ? 'realce 4K' : 'realce 1080p')}.mp4`, mb = (lastBlob.size/1048576).toFixed(0);
    lastName = name;
    $('result').src = URL.createObjectURL(lastBlob); $('result').hidden = false;
    const note = aMode==='raw' && (st.clips.some(c => c.vol!==1) || st.clips.length>1) ? ' (som copiado dos clipes, sem ajuste de volume)' : '';
    if(downloads){
      stat.textContent = `Pronto: ${W}×${H}, ${mb} MB${note}. Confirme para salvar.`;
      try{ await downloads.save({filename:name, data:lastBlob}); stat.textContent = `Salvo: ${name} (${mb} MB)${note}.`; toast('Vídeo salvo'); }
      catch(err){ stat.textContent = err && err.code === 'declined' ? 'Você cancelou o salvamento. Toque em Exportar para gerar de novo.' : `Não consegui salvar (${err && err.code || 'erro'}).`; $('saveBtn').hidden = false; }
    } else { stat.textContent = `Pronto: ${W}×${H}, ${mb} MB${note}. Toque em Salvar.`; $('saveBtn').hidden = false; }
    $('saveBtn').onclick = shareFile;
  }catch(err){ console.error(err); stat.textContent = 'Falhou: ' + (err && err.message || err); }
  finally{ busy = false; if(LITE) dropHi(); cv.width = keep[0]; cv.height = keep[1]; $('go').disabled = false; $('topExp').disabled = false; $('bar').style.width = '0'; fitCanvas(); showAt(curT); }
}

refreshAll();
if(!gl) toast('Este navegador não tem WebGL2. Atualize o sistema.');
if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
window.__ed = { get blob(){ return lastBlob; }, get st(){ return st; }, setT, get total(){ return total; }, openPanel, genCaps, addSfx, commit, refreshAll, sel:(k,id)=>{ sel = k ? {k,id} : null; refreshAll(); }, addVideos };
}
