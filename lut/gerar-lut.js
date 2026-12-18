// Gera os LUTs .cube do Realce 4K (3D, 33x33x33, Rec.709 -> Rec.709).
// A matemática é a mesma do app (app.js): curva de contraste + saturação.
// Uso: node gerar-lut.js
const fs = require('fs'), path = require('path');
const clamp = (x,a,b) => Math.min(b, Math.max(a, x));
const W = [.2126, .7152, .0722];

// Curva de contraste (idêntica a curveData() do app, mas em ponto flutuante)
function curve(k){
  const P = [[0,0],[.12,.07],[.5,.5],[.85,.9],[1,1]].map(([x,y]) => [x, x + k*(y-x)]);
  const n = P.length, m = [], t = [];
  for(let i=0;i<n-1;i++) m.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  t[0] = m[0]; t[n-1] = m[n-2];
  for(let i=1;i<n-1;i++) t[i] = m[i-1]*m[i] <= 0 ? 0 : (m[i-1]+m[i])/2;
  for(let i=0;i<n-1;i++){ if(m[i]===0){ t[i]=t[i+1]=0; continue; }
    const a=t[i]/m[i], b=t[i+1]/m[i], s=a*a+b*b; if(s>9){ const q=3/Math.sqrt(s); t[i]=q*a*m[i]; t[i+1]=q*b*m[i]; } }
  return x => { x = clamp(x,0,1); let i=0; while(i<n-2 && x>P[i+1][0]) i++;
    const h=P[i+1][0]-P[i][0], u=(x-P[i][0])/h, u2=u*u, u3=u2*u;
    return clamp((2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*t[i]+(-2*u3+3*u2)*P[i+1][1]+(u3-u2)*h*t[i+1],0,1); };
}

// Pixel: curva por canal -> saturação (mistura com a luma Rec.709) -> limita 0..1
function realce(contr, sat){
  const f = curve(contr);
  return (r,g,b) => { const x = [f(r),f(g),f(b)], l = W[0]*x[0]+W[1]*x[1]+W[2]*x[2];
    return x.map(v => clamp(l + (v-l)*sat, 0, 1)); };
}

// Mesmos três níveis do painel "Realce 4K" do app
const NIVEIS = {
  Leve:   {contr:.6, sat:1.1, desc:'leve'},
  Padrao: {contr:1,  sat:1.2, desc:'padrao'},
  Forte:  {contr:1.3, sat:1.3, desc:'forte'}
};

function cube(nome, fn, N=33){
  let s = `# Realce 4K - ${nome}\n# Rec.709 para Rec.709 (video normal, nao-log)\nTITLE "Realce 4K ${nome}"\nLUT_3D_SIZE ${N}\nDOMAIN_MIN 0.0 0.0 0.0\nDOMAIN_MAX 1.0 1.0 1.0\n`;
  for(let b=0;b<N;b++) for(let g=0;g<N;g++) for(let r=0;r<N;r++){
    const o = fn(r/(N-1), g/(N-1), b/(N-1)); s += o.map(v => v.toFixed(6)).join(' ') + '\n'; }
  return s;
}

module.exports = {realce, curve, NIVEIS};
if(require.main === module){
  for(const [k,v] of Object.entries(NIVEIS)){
    const file = path.join(__dirname, `Realce4K_${k}.cube`);
    fs.writeFileSync(file, cube(k, realce(v.contr, v.sat)));
    console.log('gerado', file);
  }
}
