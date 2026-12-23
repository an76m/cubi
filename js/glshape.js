/* 말랑달콤 다이어리 - js/glshape.js
   ⚡ 모양 셰이더 엔진 (도련 12-23 '셰이더로 바꾸면 효율적 · 지금 것은 건들지 말고 제2의 모양으로 만들어 비교')
   - 모양 하나 = 쌓은 차례 (js/shapekit.js 와 같은 레시피 · 같은 부품 표 P) → 셰이더 글 하나 (부품 글만 이어 붙여요 · 값은 U 칸으로)
   - 화면 = 픽셀마다 '모양 둘레까지 거리' 를 셈 → 칠 · 선 · 그라데이션 · 펄 · 그림자 · 광택 · 섞기까지 그래픽 카드가 한 번에
   - 점을 따라가야 하는 부품 (그래프 · 나선 · 리사주 · 베지어 · 푸리에 · 라메 · L-시스템 · 스파이로 · 랜덤 워크 · 글자 · 모서리 둥근 네모 · 부채꼴)
     = js/shapekit.js 의 같은 식으로 거리를 한 번 재서 재료 그림 (R16F) 으로 → 셰이더가 읽어요 (저장은 레시피뿐)
   - 🛡 셰이더 글 = 여기 정해진 부품 글만 · 받은 값은 숫자만 (U 칸) · 모르는 부품은 빼요
   - GlShape.paint(ctx, W, H, 모양들, u, 화면칸, 종이W, 종이H) = 레이어 그림 · GlShape.thumb(sh, n, 상자) = 작은 그림 · GlShape.onFine = 곱게 다시 그릴 때 · GlShape.ok() */
(function () {
'use strict';
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const BAKE = new Set(['graph', 'spiral', 'lissa', 'bezier', 'fourier', 'lame', 'lsys', 'spiro', 'walk', 'text']);
const PRIM = new Set(['circle', 'box', 'poly', 'star', 'arc', 'bar', 'polar', 'heart', 'tear', 'moon', 'cloud', 'bubble', ...BAKE]);
const OPS = new Set(['xf', 'skew', 'persp', 'bend', 'twist', 'cplx', 'morph', 'offset', 'outline', 'onion', 'wave', 'swave', 'polarRep', 'mirror', 'along', 'fractal', 'jitter']);
const MAXU = 208, MAXT = 6, SEGMAX = 1500;   // U = vec4 208 (WebGL2 가 늘 주는 224 안쪽)
const HEAD = `#version 300 es
precision highp float;
out vec4 o;uniform vec2 R;uniform vec4 Z;uniform vec4 U[${MAXU}];uniform sampler2D T0,T1,T2,T3,T4,T5;uniform vec4 TB[${MAXT}];
float smin(float a,float b,float k){if(k<=0.)return min(a,b);float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec2 rotIn(vec2 p,float a){float c=cos(-a),s=sin(-a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
float segD(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-9),0.,1.));}
float dot2(vec2 v){return dot(v,v);}
float sdHeart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-sqrt(2.)/4.;float m=.5*max(p.x+p.y,0.);return sqrt(min(dot2(p-vec2(0,1)),dot2(p-vec2(m))))*sign(p.x-p.y);}
float sdUCap(vec2 p,float r1,float r2,float h){p.x=abs(p.x);float b=(r1-r2)/h,a=sqrt(max(0.,1.-b*b)),k=-b*p.x+a*p.y;if(k<0.)return length(p)-r1;if(k>a*h)return length(p-vec2(0,h))-r2;return p.x*a+p.y*b-r1;}
float sdRBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float sdTri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;
 vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);
 float d=min(min(dot(q0,q0),dot(q1,q1)),dot(q2,q2));float s1=e0.x*v0.y-e0.y*v0.x,s2=e1.x*v1.y-e1.y*v1.x,s3=e2.x*v2.y-e2.y*v2.x;
 float s=(s1>=0.&&s2>=0.&&s3>=0.)||(s1<=0.&&s2<=0.&&s3<=0.)?-1.:1.;return s*sqrt(d);}
float sdStar(vec2 p,float n,float r,float ri){float d=1e9,s=1.;int N=int(n)*2;vec2 pv=vec2(0);
 for(int i=0;i<=32;i++){if(i>N)break;float t=float(i)*3.14159265/n,q=(i%2==1)?r*ri:r;vec2 v=vec2(q*sin(t),-q*cos(t));
  if(i>0){vec2 e=v-pv,w=p-pv;vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=pv.y,p.y<v.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}pv=v;}
 return s*sqrt(d);}
float sdNgon(vec2 p,float n,float R){float d=1e9,s=1.;int N=int(n);vec2 pv=vec2(0);
 for(int i=0;i<=16;i++){if(i>N)break;float t=float(i)*6.2831853/n;vec2 v=vec2(R*sin(t),-R*cos(t));
  if(i>0){vec2 e=v-pv,w=p-pv;vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=pv.y,p.y<v.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}pv=v;}
 return s*sqrt(d);}
float hsh(vec2 p,float s){p=fract(p*vec2(.1031,.1030)+s*.0973);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float prl(vec2 p,float s){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
 float a=hsh(i,s)*6.2831853,b=hsh(i+vec2(1,0),s)*6.2831853,c=hsh(i+vec2(0,1),s)*6.2831853,d=hsh(i+1.,s)*6.2831853;
 return mix(mix(dot(vec2(cos(a),sin(a)),f),dot(vec2(cos(b),sin(b)),f-vec2(1,0)),u.x),mix(dot(vec2(cos(c),sin(c)),f-vec2(0,1)),dot(vec2(cos(d),sin(d)),f-1.),u.x),u.y)*1.4;}
float fbm(vec2 p,float s,float oc){float a=0.,w=1.,f=1.,t=0.;for(int i=0;i<5;i++){if(float(i)>=oc)break;a+=w*prl(p*f,s+float(i)*13.);t+=w;w*=.5;f*=2.;}return a/t;}
float TX(sampler2D t,vec4 b,vec2 p){vec2 q=clamp(p,b.xy,b.zw);return texture(t,(q-b.xy)/(b.zw-b.xy)).r+length(p-q);}
`;
/* 🧵 선분 부품 = 어떻게 놓는지 (shapekit fn 과 같게) : [옮기기 rot 돌려서 · pos 옮기기만 · none 그대로, 빼는 두께] */
const SEGT = { graph: ['rot', v => v.t / 2], spiral: ['rot', 0], lissa: ['pos', v => v.t / 2], bezier: ['none', 0], fourier: ['rot', v => v.k === '선' ? v.t / 2 : 0], lame: ['rot', 0], lsys: ['rot', 0], spiro: ['pos', v => v.t / 2], walk: ['pos', 0], box: ['none', 0], arc: ['pos', 0] };
const SEGC = new Map();
function segData(st) { const K = window.ShapeKit, key = JSON.stringify([st.t, st.v]); if (SEGC.has(key)) return SEGC.get(key); let o = null;
  try { const L = K.segsOf ? K.segsOf(st.t, st.v) : []; if (L.length === 1) { const S = simp(L[0].S, L[0].closed), n = S.length;
      if (n && n <= SEGMAX) { const W = Math.min(4096, (n + 1) * 2), H = Math.ceil((n + 1) * 2 / W), D = new Float32Array(W * H * 4); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, rm = 0;
        S.forEach((q, i) => { D.set([q[0], q[1], q[2], q[3]], (i + 1) * 8); D[(i + 1) * 8 + 4] = q[4] || 0; x0 = Math.min(x0, q[0], q[2]); y0 = Math.min(y0, q[1], q[3]); x1 = Math.max(x1, q[0], q[2]); y1 = Math.max(y1, q[1], q[3]); rm = Math.max(rm, q[4] || 0); });
        D.set([x0, y0, x1, y1, rm], 0); o = { D, W, H, n, cl: L[0].closed ? 1 : 0, tex: null, gen: null }; } } } catch (e) { o = null; }   // 칸 0 = 상자 · 가장 큰 두께 (멀리 있는 픽셀은 상자까지 거리만)
  SEGC.set(key, o); if (SEGC.size > 80) SEGC.delete(SEGC.keys().next().value); return o; }
function simp(S, closed) {   // 이어진 선분이면 점으로 → 덜어 내기 (RDP · 0.05 칸 · 두께 차이도 봐요) → 다시 선분
  if (S.length < 8) return S; for (let i = 1; i < S.length; i++) if (Math.abs(S[i][0] - S[i - 1][2]) > 1e-6 || Math.abs(S[i][1] - S[i - 1][3]) > 1e-6) return S;
  const P = S.map(s => [s[0], s[1], s[4] || 0]); P.push([S[S.length - 1][2], S[S.length - 1][3], S[S.length - 1][4] || 0]); const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const T = .05, st = [[0, P.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = -1, md = T; const A = P[a], B = P[b], dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1e-9;
    for (let k = a + 1; k < b; k++) { const q = P[k], t = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / L2)), e = Math.hypot(q[0] - A[0] - dx * t, q[1] - A[1] - dy * t) + Math.abs(q[2] - (A[2] + (B[2] - A[2]) * t)); if (e > md) { md = e; m = k; } }
    if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); } }
  const Q = P.filter((_, i) => keep[i]), o = []; for (let i = 1; i < Q.length; i++) o.push([Q[i - 1][0], Q[i - 1][1], Q[i][0], Q[i][1], Q[i - 1][2]]); return o; }
/* ---------- 셰이더 글 만들기 : 레시피 → 함수들 (값은 U 칸 · 같은 모양 짜임 = 같은 글 → 다시 안 만들어요) ---------- */
function Gen() { const g = { src: '', vals: [], nf: 0, tex: [] };
  g.u = v => { const k = g.vals.length; g.vals.push(+v || 0); return `U[${k >> 2}].${'xyzw'[k & 3]}`; };
  g.fn = body => { const n = 'f' + (g.nf++); g.src += `float ${n}(vec2 p){${body}}\n`; return n; };
  return g; }
function prim(g, st, sh) { const t = st.t, v = st.v, u = g.u, K = window.ShapeKit;
  const C = () => `vec2(${u(v.x || 0)},${u(v.y || 0)})`;
  if (t === 'circle') return g.fn(`return length(p-${C()})-${u(v.r)};`);
  if (t === 'box' && !(v.c1 || v.c2 || v.c3 || v.c4)) return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdRBox(l,vec2(${u(v.w / 2)},${u(v.h / 2)}),${u(Math.min(v.rr || 0, v.w / 2, v.h / 2))});`);
  if (t === 'poly') { const an = Math.PI / v.n; return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdNgon(l,${u(v.n)},${u(Math.max(1, v.r - (v.rr || 0) / Math.cos(an)))})-${u(v.rr || 0)};`); }
  if (t === 'star') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdStar(l,${u(v.n)},${u(v.r)},${u(v.ri)})-${u(v.rr || 0)};`);
  if (t === 'arc' && v.span >= 359.5) { const ri = Math.min(v.ri, v.r - 1); return ri > 0 ? g.fn(`return abs(length(p-${C()})-${u((v.r + ri) / 2)})-${u((v.r - ri) / 2)};`) : g.fn(`return length(p-${C()})-${u(v.r)};`); }
  if (t === 'bar') { const c = Math.cos(v.a * D2R) * v.l / 2, s = Math.sin(v.a * D2R) * v.l / 2; return g.fn(`return segD(p,vec2(${u(v.x - c)},${u(v.y - s)}),vec2(${u(v.x + c)},${u(v.y + s)}))-${u(v.t / 2)};`); }
  if (t === 'polar') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});float th=atan(l.x,-l.y),r=${u(v.R)}*(1.+${u(v.A)}*cos(${u(v.k)}*th))+${u(v.B)}*sin(${u(v.m)}*th);return (length(l)-max(0.,r))*.7;`);
  if (t === 'heart') { const k = .55 / v.r, sq = 1.3 - .6 * v.b; return g.fn(`float k=${u(k)},Y=.52-(p.y-${u(v.y)})*k;if(Y>.45)Y=.45+(Y-.45)*${u(sq)};return sdHeart(vec2((p.x-${u(v.x)})*k,Y))/k;`); }
  if (t === 'tear') return g.fn(`vec2 l=p-${C()};return sdUCap(vec2(l.x,-l.y),${u(v.r)},${u(v.r * .04)},${u(v.r * v.t)});`);
  if (t === 'moon') return g.fn(`vec2 l=p-${C()};return max(length(l)-${u(v.r)},-(length(l-vec2(${u(v.r * v.th)},0.))-${u(v.r * .9)}));`);
  if (t === 'cloud') { const R = v.r, n = Math.round(v.n), rb = R * (n > 3 ? .36 : .44); let b = `vec2 l=p-${C()};float d=segD(l,vec2(${u(-R * .62)},${u(R * .18)}),vec2(${u(R * .62)},${u(R * .18)}))-${u(R * .3)};`;
    for (let i = 0; i < n; i++) { const tt = n === 1 ? .5 : i / (n - 1); b += `d=smin(d,length(l-vec2(${u((tt - .5) * R * 1.25)},${u(-R * .08 - Math.sin(tt * Math.PI) * R * .3)}))-${u(rb)},${u(R * .1)});`; }
    return g.fn(b + 'return d;'); }
  if (t === 'bubble') { const R = v.r, h = R * .62, X = v.tx * R; return g.fn(`vec2 l=p-${C()};return smin(sdRBox(l,vec2(${u(R)},${u(h)}),${u(R * .3)}),sdTri(l,vec2(${u(X - R * .14)},${u(h - R * .05)}),vec2(${u(X + R * .14)},${u(h - R * .05)}),vec2(${u(X - R * .22)},${u(h + R * .45)})),${u(R * .06)});`); }
  /* 🧵 점을 따라가는 부품 · 모서리 둥근 네모 · 부채꼴 = shapekit 이 만든 선분을 그대로 셰이더에 (거리 셈은 셰이더 · 미리 재는 재료 그림 없이 · 시험 3 '재료 그림이 가장 커요') · 글자 · 너무 긴 선 = 재료 그림 */
  if (!K || !K.P[t] || g.tex.length >= MAXT) return g.fn('return 1e3;');
  const sp = OPT.seg && SEGT[t], sg = sp && segData(st); if (sg) { const k = g.tex.length; g.tex.push({ st, seg: 1 });
    g.src += `float SG${k}(vec2 p){int n=int(TB[${k}].x),W=int(TB[${k}].z);bool cl=TB[${k}].y>.5,ins=false;vec4 bb=texelFetch(T${k},ivec2(0,0),0);float rm=texelFetch(T${k},ivec2(1,0),0).x;vec2 bq=max(max(bb.xy-p,p-bb.zw),0.);float db=length(bq)-rm;if(db>40.)return db;float d=1e9;for(int j=1;j<=${SEGMAX};j++){if(j>n)break;int i=j;vec4 a=texelFetch(T${k},ivec2((2*i)%W,(2*i)/W),0);float r=texelFetch(T${k},ivec2((2*i+1)%W,(2*i+1)/W),0).x;vec2 A=a.xy,B=a.zw;d=min(d,segD(p,A,B)-r);if(cl&&((B.y>p.y)!=(A.y>p.y))&&p.x<(A.x-B.x)*(p.y-B.y)/(A.y-B.y)+B.x)ins=!ins;}return ins?-d:d;}\n`;
    const tr = sp[0] === 'rot' ? `rotIn(p-${C()},${u((v.rot || 0) * D2R)})` : sp[0] === 'pos' ? `p-${C()}` : 'p', sub = typeof sp[1] === 'function' ? sp[1](v) : 0;
    return g.fn(`return SG${k}(${tr})-${u(sub)};`); }
  const k = g.tex.length; g.tex.push({ st, sh }); return g.fn(`return TX(T${k},TB[${k}],p);`); }
function chain(g, steps, o) {   // compile 과 같은 차례 (o.col = 부품 색 하나만)
  let F = null;
  for (const st of steps || []) { if (!st.on) continue; const t = st.t, v = st.v, u = g.u;
    if (PRIM.has(t)) { if (o.col !== undefined && (v.col || null) !== o.col) continue;
      const q = prim(g, st); if (!F) { F = q; continue; }
      const k = u(v.sk || 0), m = v.mode; F = g.fn(m === '－ 빼기' ? `return smax(${F}(p),-${q}(p),${k});` : m === '∩ 겹친 곳' ? `return smax(${F}(p),${q}(p),${k});` : `return smin(${F}(p),${q}(p),${k});`); continue; }
    if (!F || !OPS.has(t)) continue;
    if (t === 'xf') F = g.fn(`vec2 l=rotIn(p-vec2(${u(v.dx)},${u(v.dy)}),${u(v.a * D2R)});return ${F}(l/vec2(${u(v.sx)},${u(v.sy)}))*${u(Math.min(v.sx, v.sy))};`);
    else if (t === 'skew') F = g.fn(`float y1=p.y-${u(v.ky)}*p.x,x1=p.x-${u(v.kx)}*y1;return ${F}(vec2(x1,y1))/${u(1 + Math.abs(v.kx) + Math.abs(v.ky))};`);
    else if (t === 'persp') F = g.fn(`float den=1.-(${u(v.a)}*p.x+${u(v.b)}*p.y)/150.;if(den<=.05)return 40.;return ${F}(p/den)*den;`);
    else if (t === 'bend') F = g.fn(`return ${F}(vec2(p.x,p.y+${u(v.k)}*p.x*p.x/100.));`);
    else if (t === 'twist') F = g.fn(`return ${F}(rotIn(p,${u(v.k)}*length(p)/100.));`);
    else if (t === 'cplx') F = g.fn(`float r=length(p),t=atan(p.y,p.x)*${u(v.n)},S=${u(v.S)},n=${u(v.n)},Rr=pow(r/S,n)*S,gg=max(.2,n*pow(max(r,1.)/S,n-1.));return ${F}(vec2(Rr*cos(t),Rr*sin(t)))/gg;`);
    else if (t === 'morph') { const R = u(v.R), G = v.to === '네모' ? `sdRBox(p,vec2(${R}),0.)` : v.to === '별' ? `sdStar(p,5.,${R},.45)` : v.to === '마름모' ? `(abs(p.x)+abs(p.y)-${R})*.7071` : `length(p)-${R}`; F = g.fn(`return mix(${F}(p),${G},${u(v.t)});`); }
    else if (t === 'offset') F = g.fn(`return ${F}(p)-${u(v.d)};`);
    else if (t === 'outline') F = g.fn(`return abs(${F}(p))-${u(v.t)};`);
    else if (t === 'onion') F = g.fn(`float d=${F}(p),w=${u(v.w)},k=clamp(floor(d/w+.5),-(${u(v.n)}-1.),0.);return abs(d-k*w)-${u(v.t)}/2.;`);
    else if (t === 'wave') F = v.how === '가로세로' ? g.fn(`float f=${F}(p),gx=${F}(p+vec2(.5,0))-${F}(p-vec2(.5,0)),gy=${F}(p+vec2(0,.5))-${F}(p-vec2(0,.5)),q=abs(gy)>abs(gx)?p.x:p.y;return f+${u(v.A)}*sin(q/${u(v.w)}*6.2831853+${u((v.ph || 0) * D2R)});`)
      : g.fn(`return ${F}(p)+${u(v.A)}*sin(${u(v.k)}*atan(p.x,-p.y)+${u((v.ph || 0) * D2R)});`);
    else if (t === 'swave') { const k = TAU / v.w, a = v.A * k, n = Math.sqrt(1 + a * a) * (v.k === '둘 다' ? 1.4 : 1);
      F = g.fn(`float A=${u(v.A)},k=${u(k)},ph=${u((v.ph || 0) * D2R)},X=${v.k !== '가로 줄을' ? 'p.x-A*sin(p.y*k+ph)' : 'p.x'},Y=${v.k !== '세로 줄을' ? 'p.y-A*sin(p.x*k+ph)' : 'p.y'};return ${F}(vec2(X,Y))/${u(n)};`); }
    else if (t === 'polarRep') { const cx = v.cx || 0, cy = v.cy || 0, dd = v.d || 0, b = cx || cy ? Math.atan2(-cx, cy) : 0, ub = [Math.sin(b), -Math.cos(b)], at = `vec2(${u(cx - dd * ub[0])}+r*sin(ff),${u(cy - dd * ub[1])}-r*cos(ff))`;
      const pre = `vec2 q=p-vec2(${u(cx)},${u(cy)});float r=length(q),a=atan(q.x,-q.y)-${u((v.a0 || 0) * D2R + b)},b=${u(b)},ff;`;
      if (v.span != null && v.span < 359.5 && v.n > 1) { const stp = v.span * D2R / (v.n - 1), h = (v.n - 1) / 2;
        F = g.fn(pre + `float st=${u(stp)},h=${u(h)},n=${u(v.n)};a=mod(a+3.14159265,6.2831853)-3.14159265;float i=clamp(floor(a/st+h+.5),0.,n-1.),m=1e9;for(int j=-1;j<=1;j++){float J=i+float(j);if(J<0.||J>n-1.)continue;ff=b+a-(J-h)*st;m=min(m,${F}(${at}));}return m;`); }
      else F = g.fn(pre + `float s=6.2831853/${u(v.n)};a=mod(a+s/2.,s)-s/2.;ff=b+a;return ${F}(${at});`); }
    else if (t === 'mirror') F = g.fn(`float o=${u(v.o)};return ${F}(vec2(${v.ax !== '위아래' ? 'o+abs(p.x-o)' : 'p.x'},${v.ax !== '좌우' ? 'o+abs(p.y-o)' : 'p.y'}));`);
    else if (t === 'jitter') F = g.fn(`return ${F}(p)+${u(v.A)}*fbm(p*${u(v.fr / 100)},${u(v.seed)},${u(v.oc || 1)});`);
    else if (t === 'along') { const K = window.ShapeKit, Q = K && K.pathPts ? K.pathPts(v) : [[0, 0], [1, 0]], C2 = [0]; for (let i = 1; i < Q.length; i++) C2.push(C2[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
      const Tt = C2[C2.length - 1], closed = v.p === '원', n = Math.max(1, Math.min(60, Math.round(v.n))); let b = 'float d=1e9;vec2 l;';
      for (let k2 = 0; k2 < n; k2++) { const f = closed ? ((k2 + v.ph) / n) % 1 : (n > 1 ? k2 / (n - 1) : .5) * (1 - v.ph * .5) + v.ph * .5 * (n > 1 ? 1 : 0), s = f * Tt; let i = 1; while (i < C2.length - 1 && C2[i] < s) i++; const tt = (s - C2[i - 1]) / ((C2[i] - C2[i - 1]) || 1), A = Q[i - 1], B = Q[i];
        const px = A[0] + (B[0] - A[0]) * tt, py = A[1] + (B[1] - A[1]) * tt, a = v.dir === '그대로' ? 0 : Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2, sc = v.s0 + (v.s1 - v.s0) * (n > 1 ? k2 / (n - 1) : 0);
        b += `l=rotIn(p-vec2(${u(px)},${u(py)}),${u(a)});d=min(d,${F}(l/${u(sc)})*${u(sc)});`; }
      F = g.fn(b + 'return d;'); }
    else if (t === 'fractal') { let sub = F; const n = Math.max(1, Math.min(8, Math.round(v.n))), depth = Math.max(1, Math.min(3, Math.round(v.depth)));
      const T = []; for (let j = 0; j < n; j++) { const tt = v.a * D2R + j * TAU / n; T.push([v.D * Math.sin(tt), -v.D * Math.cos(tt), tt]); }
      for (let d2 = 0; d2 < depth; d2++) { let b = `float d=${F}(p);vec2 l;`; T.forEach(([cx, cy, tt]) => { b += `l=rotIn(p-vec2(${u(cx)},${u(cy)}),${u(tt)});d=min(d,${sub}(l/${u(v.s)})*${u(v.s)});`; }); sub = g.fn(b + 'return d;'); }
      F = sub; } }
  return F; }
/* 🎨 꾸밈 = 모양 단위 (sh) : 칠 / 선 / 그라데이션 (선형 · 원형 · 자유 점) / 펄 / 그림자 / 광택 / 진하기 */
function shapeProg(g, sh, pre, out) {   // → main 본문 한 덩어리 (색칠 차례대로) · out 을 주면 { pre 거리 셈 · ds 거리 이름들 · draw 칠 } 로 나눠요 (스티커 한 장 = 셰이더 하나)
  const u = g.u, K = window.ShapeKit, pcol = K && K.pcols ? K.pcols(sh.steps) : null, sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, r = (sh.r || 0) * D2R;
  const Q = `vec2 x${pre}=px/K-vec2(${u(sh.ox || 0)},${u(sh.oy || 0)});vec2 q${pre}=vec2(x${pre}.x*${u(Math.cos(r))}+x${pre}.y*${u(Math.sin(r))},-x${pre}.x*${u(Math.sin(r))}+x${pre}.y*${u(Math.cos(r))})/vec2(${u(sx)},${u(sy)});float m${pre}=${u(Math.min(sx, sy))}*K;`;
  const hex = c => { const n = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return `vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)})`; };
  const toPx = q => [q[0] * sx, q[1] * sy];   // 모양 좌표 → (돌리기 전) 화면 단위 · 그라데이션 손잡이 = 모양 좌표
  let b = Q; const op = sh.op != null && sh.op < 1 ? u(sh.op) : '1.';
  if (pcol) { let dr = ''; const ds = []; pcol.forEach((cl, i) => { const F = chain(g, sh.steps, { col: cl }); if (!F) return; const d = `d${pre}_${i}`; b += `float ${d}=${F}(q${pre})*m${pre};`; ds.push(d); dr += `put(${d},${hex(cl || sh.c)},${op});`; });
    if (out) { out.pre = b; out.ds = ds; out.draw = dr; } return b + dr; }
  const F = chain(g, sh.steps, {}); if (!F) return '';
  let dr = '';
  if (sh.sd) { const a = (sh.sa == null ? 45 : sh.sa) * D2R; dr += `put(${F}(q${pre}-vec2(${u(Math.cos(a) * sh.sd)},${u(Math.sin(a) * sh.sd)}))*m${pre},${hex(dark(sh.c))},.45);`; }
  const fl = sh.fl || 'fill', gr = sh.gr; let col = hex(sh.c);
  if (gr && gr.k === 'lin') { const A = gr.a, B = gr.b; col = `gl(q${pre},vec2(${u(A[0])},${u(A[1])}),vec2(${u(B[0])},${u(B[1])}),${u(gr.mid == null ? .5 : gr.mid)},${hex(sh.c)},${hex(gr.c2)})`; }
  else if (gr && gr.k === 'rad') { const Rr = Math.max(gr.r, (gr.fr || 0) + 1); col = `gr(q${pre},vec2(${u(gr.c[0])},${u(gr.c[1])}),${u(Rr)},vec2(${u(gr.f[0])},${u(gr.f[1])}),${u(Math.min(gr.fr || 0, gr.r * .9))},${u(gr.mid == null ? .5 : gr.mid)},${hex(sh.c)},${hex(gr.c2)})`; }
  else if (gr && gr.k === 'free') { const pts = gr.pts.slice(0, 8); const W = pts.map(o => `iw((q${pre}-vec2(${u(o.p[0])},${u(o.p[1])}))*m${pre})`); col = `(${pts.map((o, i) => `${hex(o.c)}*${W[i]}`).join('+')})/(${W.join('+')})`; }
  if (sh.pg || sh.ps) {   // ✨ 펄 = 칠을 알갱이로 (그림판 grPearlCv 와 같은 셈 · 픽셀마다 조금 비껴 집고 두 색 중 하나를 확률로 · 흰 반짝이)
    const bx = boxOf(sh), J = u((sh.pg || 0) * .22 * Math.min(bx.w, bx.h)), pg = u(sh.pg || 0), hp = `floor(px)`;
    b += `vec2 pj${pre}=q${pre}+(vec2(hsh(${hp},1.),hsh(${hp},2.))-.5)*${J};vec3 pc${pre};`;
    if (!gr) b += `pc${pre}=${hex(sh.c)};{float v=(hsh(${hp},1.)-.5)*${pg}*.5;pc${pre}=v>0.?pc${pre}+(1.-pc${pre})*v:pc${pre}*(1.+v);}`;
    else if (gr.k === 'free') b += `pc${pre}=${col.split(`q${pre}`).join(`pj${pre}`)};`;
    else { const M = u(gr.mid == null ? .5 : gr.mid), c1 = hex(sh.c), c2 = hex(gr.c2 || '#ffffff');
      b += gr.k === 'lin' ? `vec2 gv${pre}=vec2(${u(gr.b[0] - gr.a[0])},${u(gr.b[1] - gr.a[1])});float t${pre}=clamp(dot(pj${pre}-vec2(${u(gr.a[0])},${u(gr.a[1])}),gv${pre})/max(dot(gv${pre},gv${pre}),1e-6),0.,1.);`
        : `float t${pre}=clamp(length(pj${pre}-vec2(${u(gr.f[0])},${u(gr.f[1])}))/max(1.,${u(gr.r)}),0.,1.);`;
      b += `{float M=${M},t=t${pre};vec3 A=${c1},B=${c2},sm=g3(t,M,A,B);float w=clamp(((t<M?t/M*.5:.5+(t-M)/(1.-M)*.5)-.2)/.65,0.,1.);w=w*w*(3.-2.*w);vec3 d=hsh(${hp}*vec2(3.1,1.7),4.)<w?B:A;pc${pre}=sm+(d-sm)*${pg};}`; }
    if (sh.ps) b += `if(hsh(${hp},3.)>1.-${u(sh.ps)}*.1)pc${pre}=vec3(1);`;
    col = `pc${pre}`; }
  const d = `d${pre}`; b += `float ${d}=${F}(q${pre})*m${pre};`;
  if (fl !== 'line') dr += `put(${d},${col},${op});`;
  if (fl !== 'fill') dr += `put(abs(${d})-max(.5,${u(sh.lw || 2)}*K)/2.,${hex(sh.lc || dark(sh.c))},${op});`;
  if (sh.gl) dr += `put((max(${F}(q${pre}),-${F}(q${pre}-vec2(0.,${u(sh.gl)})))+${u(sh.gl * .12)})*m${pre},vec3(1),.55);`;
  if (out) { out.pre = b; out.ds = [d]; out.draw = dr; } return b + dr; }
const BOX = new Map();
function boxOf(sh) { const K = window.ShapeKit, key = JSON.stringify(sh.steps); if (BOX.has(key)) return BOX.get(key); const F = K && K.compile(JSON.parse(key)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  if (F) for (let y = -320; y <= 320; y += 4) for (let x = -320; x <= 320; x += 4) if (F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const b = x0 < x1 ? { w: x1 - x0, h: y1 - y0 } : { w: 100, h: 100 }; BOX.set(key, b); if (BOX.size > 60) BOX.delete(BOX.keys().next().value); return b; }
const dark = h => { const n = parseInt(String(h || '#888888').slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };
const STYLE = `vec4 C;
void put(float d,vec3 c,float al){float a=clamp(.5-d,0.,1.)*al;C=vec4(c*a,a)+C*(1.-a);}
vec3 g3(float t,float mid,vec3 a,vec3 b){vec3 h=mix(a,b,.5);return t<mid?mix(a,h,t/max(mid,.001)):mix(h,b,(t-mid)/max(1.-mid,.001));}
vec3 gl(vec2 q,vec2 a,vec2 b,float mid,vec3 c1,vec3 c2){vec2 v=b-a;return g3(clamp(dot(q-a,v)/max(dot(v,v),1e-6),0.,1.),mid,c1,c2);}
vec3 gr(vec2 q,vec2 c,float r,vec2 f,float fr,float mid,vec3 c1,vec3 c2){vec2 d=q-f,e=c-f;float dr=r-fr,A=dot(e,e)-dr*dr,B=dot(d,e)+fr*dr,Cc=dot(d,d)-fr*fr,t;
 if(abs(A)<1e-4)t=Cc/max(2.*B,1e-6);else{float D=sqrt(max(B*B-A*Cc,0.));t=(B+D)/A;if(fr+t*dr<0.)t=(B-D)/A;}return g3(clamp(t,0.,1.),mid,c1,c2);}
float iw(vec2 d){return 1./pow(dot(d,d)+1.,1.15);}
`;
/* ---------- WebGL (화면 밖 하나 · 종이 크기) ---------- */
let G = null, bad = false; const PROG = new Map(), TEXC = new Map();
function gl0() { if (G && !G.gl.isContextLost()) return G; if (bad) return null;
  try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) { bad = true; return null; } const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    G = { cv, gl }; PROG.clear(); TEXC.clear(); return G; } catch (e) { bad = true; return null; } }
function prog(src) { const g0 = gl0(); if (!g0) return null; if (PROG.has(src)) return PROG.get(src); const gl = g0.gl;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('⚡ 모양 셰이더', gl.getShaderInfoLog(x)); return null; } return x; };
  const v = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'), f = sh(gl.FRAGMENT_SHADER, src); if (!v || !f) { PROG.set(src, null); return null; }
  const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { PROG.set(src, null); return null; }
  const o = { p, U: gl.getUniformLocation(p, 'U'), R: gl.getUniformLocation(p, 'R'), Z: gl.getUniformLocation(p, 'Z'), TB: gl.getUniformLocation(p, 'TB'), T: [0, 1, 2, 3, 4, 5].map(i => gl.getUniformLocation(p, 'T' + i)) }; PROG.set(src, o); if (PROG.size > 60) PROG.delete(PROG.keys().next().value); return o; }
/* 재료 그림 (점 부품) = js/shapekit.js 의 같은 거리 식 · 모양 좌표 · 칸 h (성기게 = 끄는 동안) */
let fineQ = new Map(), fineT = 0;
function bake(st, fine) { const key = JSON.stringify([st.t, st.v]); if (TEXC.has(key + '|1')) return TEXC.get(key + '|1');
  if (fine) { const c = bake1(st, false); TEXC.set(key + '|1', c); return c; }   // 📔 다이어리 = 처음부터 곱게
  if (!TEXC.has(key + '|0')) { TEXC.set(key + '|0', bake1(st, true)); if (TEXC.size > 60) TEXC.delete(TEXC.keys().next().value); }
  fineQ.set(key, st); clearTimeout(fineT); fineT = setTimeout(() => { fineQ.forEach((s2, k) => { TEXC.set(k + '|1', bake1(s2, false)); }); fineQ.clear(); if (window.GlShape.onFine) GlShape.onFine(); }, 220);   // 끄는 동안 = 성기게 · 멈추면 곱게
  return TEXC.get(key + '|0'); }
const TM = { on: false, gen: 0, comp: 0, bake: 0, draw: 0, n: 0 }, OPT = { fine: true, seg: true };   // 🧪 시험용 시간 재기 · 고르기 (시험이 아니면 꺼져 있어요)
function bake1(st, rough) { const t0 = TM.on ? performance.now() : 0; const r = bake2(st, rough); if (TM.on) TM.bake += performance.now() - t0; return r; }
function bake2(st, rough) { const K = window.ShapeKit, F = K.P[st.t].fn(st.v); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = 4;
  for (let y = -320; y <= 320; y += S) for (let x = -320; x <= 320; x += S) if (F(x, y) < S * 1.5) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x0 > x1) { x0 = y0 = -1; x1 = y1 = 1; } x0 -= 8; y0 -= 8; x1 += 8; y1 += 8;
  let h = rough ? 1.6 : .6; const MX = 600; h = Math.max(h, (x1 - x0) / MX, (y1 - y0) / MX);
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, D = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = F(x0 + i * h, y0 + j * h);
  return { D, nx, ny, b: [x0, y0, x0 + (nx - 1) * h, y0 + (ny - 1) * h], tex: null, gen: null }; }
function segTex(c) { const g0 = gl0(), gl = g0.gl; if (c.tex && c.gen === g0) return c.tex; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, c.W, c.H, 0, gl.RGBA, gl.FLOAT, c.D); c.tex = t; c.gen = g0; return t; }
function texOf(c) { const g0 = gl0(), gl = g0.gl; if (c.tex && c.gen === g0) return c.tex; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, c.nx, c.ny, 0, gl.RED, gl.FLOAT, c.D); c.tex = t; c.gen = g0; return t; }
/* 한 번 그리기 = 모양 하나 (+ 🔀 섞기 = 앞 모양 → 이 모양 사이 장들 먼저) */
function build(sh, prev, edge) { const g = Gen(); let body = '';
  if (edge) { const F = chain(g, sh.steps, {}); if (!F) return null; const sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, r = (sh.r || 0) * D2R, u = g.u, n = parseInt(String(edge.c || '#ffffff').slice(1), 16) || 0;   // ✂ 흰 테두리 (칼선) = 모양 둘레를 r 만큼 넓혀 한 색
    body = `vec2 xe=px/K-vec2(${u(sh.ox || 0)},${u(sh.oy || 0)});vec2 qe=vec2(xe.x*${u(Math.cos(r))}+xe.y*${u(Math.sin(r))},-xe.x*${u(Math.sin(r))}+xe.y*${u(Math.cos(r))})/vec2(${u(sx)},${u(sy)});put(${F}(qe)*${u(Math.min(sx, sy))}*K-${u(edge.r)}*Z.z,vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)}),1.);`;
    return { src: HEAD + g.src + STYLE + `void main(){vec2 pp=Z.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Z.z;float K=Z.w*Z.z;vec2 px=pp*Z.z;C=vec4(0);${body}o=C;}`, vals: g.vals, tex: g.tex }; }
  if (prev && sh.bln) { const A = chain(g, prev.steps, {}), B = chain(g, sh.steps, {});
    if (A && B) { const tr = (s, n) => { const sx = s.sx != null ? s.sx : 1, sy = s.sy != null ? s.sy : 1, r = (s.r || 0) * D2R, u = g.u; return `vec2 xa${n}=px/K-vec2(${u(s.ox || 0)},${u(s.oy || 0)});vec2 qa${n}=vec2(xa${n}.x*${u(Math.cos(r))}+xa${n}.y*${u(Math.sin(r))},-xa${n}.x*${u(Math.sin(r))}+xa${n}.y*${u(Math.cos(r))})/vec2(${u(sx)},${u(sy)});float ma${n}=${u(Math.min(sx, sy))}*K;`; };
      const hx = c => { const n = parseInt(String(c).slice(1), 16) || 0; return `vec3(${g.u((n >> 16 & 255) / 255)},${g.u((n >> 8 & 255) / 255)},${g.u((n & 255) / 255)})`; };
      body += tr(prev, 0) + tr(sh, 1) + `float dA=${A}(qa0)*ma0,dB=${B}(qa1)*ma1;vec3 cA=${hx(prev.c)},cB=${hx(sh.c)};float N=${g.u(Math.min(30, sh.bln))};for(int i=1;i<=30;i++){if(float(i)>N)break;float t=float(i)/(N+1.);put(mix(dA,dB,t),mix(cA,cB,t),1.);}`; } }
  body += shapeProg(g, sh, 's');
  if (!body) return null;
  const src = HEAD + g.src + STYLE + `void main(){vec2 pp=Z.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Z.z;float K=Z.w*Z.z;vec2 px=pp*Z.z;C=vec4(0);${body}o=C;}`;
  return { src, vals: g.vals, tex: g.tex }; }
function draw(o, Z, fine) { const g0 = gl0(), gl = g0.gl, P = prog(o.src); if (!P) return false; gl.useProgram(P.p); if (o.vals.length > MAXU * 4) console.warn('⚡ 모양 값이 너무 많아요', o.vals.length);
  const U = new Float32Array(MAXU * 4); U.set(o.vals.slice(0, MAXU * 4)); gl.uniform4fv(P.U, U); gl.uniform2f(P.R, g0.cv.width, g0.cv.height); gl.uniform4f(P.Z, Z[0], Z[1], Z[2], Z[3]);
  const TB = new Float32Array(MAXT * 4); o.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); if (t.seg) { const c = segData(t.st); gl.bindTexture(gl.TEXTURE_2D, segTex(c)); TB.set([c.n, c.cl, c.W, 0], i * 4); } else { const c = bake(t.st, fine); gl.bindTexture(gl.TEXTURE_2D, texOf(c)); TB.set(c.b, i * 4); } gl.uniform1i(P.T[i], i); });
  for (let i = o.tex.length; i < MAXT; i++) gl.uniform1i(P.T[i], i); gl.uniform4fv(P.TB, TB);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; }
function ready(W, H) { const g0 = gl0(); if (!g0) return null; const gl = g0.gl; if (g0.cv.width !== W || g0.cv.height !== H) { g0.cv.width = W; g0.cv.height = H; }
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (!g0.vb) { g0.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g0.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, g0.vb);
  return g0; }
const hasPrim = sh => sh && (sh.steps || []).some(s => s.on && PRIM.has(s.t));
/* 🖼 레이어 그림 : list = [sh, …] (차례대로 겹쳐요) · u = 종이 px / 모양 칸 · R = { x, y, s } 화면 칸 (종이 px 자리 · 배율 · 없으면 종이 그대로) · PW · PH = 종이 */
function paint(ctx, W, H, list, u, R, PW, PH) { const g0 = ready(W, H); if (!g0) return false; R = R || { x: 0, y: 0, s: 1 }; PW = PW || W; PH = PH || H;
  const Z = [R.x - PW / 2, R.y - PH / 2, R.s, u]; let prev = null, ok = true;
  for (const sh of list) { if (!hasPrim(sh)) continue; const o = build(sh, prev); if (o && !draw(o, Z)) ok = false; prev = sh; }
  ctx.drawImage(g0.cv, 0, 0); return ok; }
/* 🗂 작은 그림 (목록 · 💠 어떤 모양) = 레시피 좌표 상자 box 에 맞춰 */
function thumb(sh, n, b) { if (!hasPrim(sh)) return ''; b = b || { cx: 0, cy: 0, w: 100, h: 100 }; const S = n / Math.max(b.w, b.h, 1) * .84;
  const c = Object.assign({}, sh, { ox: 0, oy: 0, r: 0, sx: 1, sy: 1, bln: 0 }), g0 = ready(n, n); if (!g0) return ''; const o = build(c, null); if (!o || !draw(o, [b.cx - n / 2 / S, b.cy - n / 2 / S, S, 1])) return '';
  return g0.cv.toDataURL('image/png'); }
/* 🗂 스티커 한 장 = 셰이더 하나 (도련 12-23 '준비시간 줄이기' 1단계) : 모양마다 · 테두리마다 따로 준비하던 것을 한 번에 · 거리는 한 번만 재고 테두리 = 모든 거리의 min */
const COLV = (g, c) => { const n = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return `vec3(${g.u((n >> 16 & 255) / 255)},${g.u((n >> 8 & 255) / 255)},${g.u((n & 255) / 255)})`; };
function sticker(x) { const g = Gen(); let pre = '', dr = ''; const ds = [];
  x.L.forEach((A, li) => { let pv = null; A.forEach((sh, si) => { if (!hasPrim(sh)) return; const o = {}; shapeProg(g, sh, `s${li}_${si}`, o); if (!o.pre) return; pre += o.pre; ds.push(...o.ds);
    if (pv && sh.bln && pv.ds.length === 1 && o.ds.length === 1) dr += `{vec3 cA=${COLV(g, pv.c)},cB=${COLV(g, sh.c)};float N=${g.u(Math.min(30, sh.bln))};for(int i=1;i<=30;i++){if(float(i)>N)break;float t=float(i)/(N+1.);put(mix(${pv.ds[0]},${o.ds[0]},t),mix(cA,cB,t),1.);}}`;
    dr += o.draw; pv = { ds: o.ds, c: sh.c }; }); });
  if (!ds.length) return null; let ed = '';
  if (x.E) ed = `put(${ds.reduce((m, d) => m ? `min(${m},${d})` : d, '')}-${g.u(x.E.r)}*Z.z,${COLV(g, x.E.c)},1.);`;   // ✂ 흰 테두리 = 모든 모양 둘레를 한 번에
  if (g.vals.length > MAXU * 4 || g.tex.length > MAXT) return null;   // 너무 크면 예전처럼 모양마다
  return { src: HEAD + g.src + STYLE + `void main(){vec2 pp=Z.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Z.z;float K=Z.w*Z.z;vec2 px=pp*Z.z;C=vec4(0);${pre}${ed}${dr}o=C;}`, vals: g.vals, tex: g.tex }; }
/* ⏳ 준비를 기다리지 않고 맡겨 두기 (KHR_parallel_shader_compile 이 있으면 여러 장을 한꺼번에) */
const PEND = new Map();
function progA(src) { if (PROG.has(src)) return Promise.resolve(PROG.get(src)); if (PEND.has(src)) return PEND.get(src); const g0 = gl0(); if (!g0) return Promise.resolve(null);
  const gl = g0.gl, ext = g0.par === undefined ? (g0.par = gl.getExtension('KHR_parallel_shader_compile')) : g0.par;
  const mk = t => { const x = gl.createShader(t); gl.shaderSource(x, t === gl.VERTEX_SHADER ? '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}' : src); gl.compileShader(x); return x; };
  const v = mk(gl.VERTEX_SHADER), f = mk(gl.FRAGMENT_SHADER), p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  const fin = () => { PEND.delete(src); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('⚡ 모양 셰이더', gl.getShaderInfoLog(f)); PROG.set(src, null); return null; }
    const o = { p, U: gl.getUniformLocation(p, 'U'), R: gl.getUniformLocation(p, 'R'), Z: gl.getUniformLocation(p, 'Z'), TB: gl.getUniformLocation(p, 'TB'), T: [0, 1, 2, 3, 4, 5].map(i => gl.getUniformLocation(p, 'T' + i)) }; PROG.set(src, o); return o; };
  const w = !ext ? Promise.resolve().then(fin) : new Promise(ok => { const t = () => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR) ? ok(fin()) : setTimeout(t, 8); t(); });
  PEND.set(src, w); return w; }
/* 📔 다이어리 · 서랍 · 미리보기 = <svg data-gs="레시피"> 를 한 번 그림으로 (js/fxlive.js 길목에서 불러요) · 🛡 아는 부품만 · 개수 한도 · 값은 숫자로만 셰이더에 */
const DEFS = { ox: 0, oy: 0, sx: 1, sy: 1, r: 0 };
function grow(o) { const K = window.ShapeKit, sh = Object.assign({}, DEFS, o, { gpu: 1 }); delete sh.s;
  sh.steps = (Array.isArray(o.s) ? o.s : []).slice(0, 60).filter(q => q && K.P[q.t] && (PRIM.has(q.t) || OPS.has(q.t))).map(q => ({ t: q.t, on: q.o !== 0, v: Object.assign(JSON.parse(JSON.stringify(K.P[q.t].d)), q.v && typeof q.v === 'object' ? q.v : {}) }));
  if (typeof sh.c !== 'string' || !/^#[0-9a-f]{6}$/i.test(sh.c)) sh.c = '#ff8fc2'; return sh; }
function parse(u) { const t = decodeURIComponent(String(u).slice(String(u).indexOf(',') + 1)), root = t.slice(0, t.indexOf('>') + 1), A = k => (new RegExp(`\\s${k}="([^"]*)"`).exec(root) || [])[1];
  const vb = String(A('viewBox') || '').trim().split(/\s+/).map(Number), w = +A('width'), h = +A('height'); if (vb.length !== 4 || vb.some(v => !isFinite(v)) || !(w > 0 && h > 0)) return null;
  let J; try { J = JSON.parse(String(A('data-gs') || '').replace(/`/g, '"')); } catch (e) { return null; } if (!J || !Array.isArray(J.L)) return null;
  const L = J.L.slice(0, 12).map(A2 => (Array.isArray(A2) ? A2 : []).slice(0, 80).map(grow));
  const E = J.E && +J.E.r > 0 ? { r: Math.min(60, +J.E.r), c: /^#[0-9a-f]{6}$/i.test(J.E.c) ? J.E.c : '#ffffff' } : null;
  return { vb, w: Math.min(4096, Math.round(w)), h: Math.min(4096, Math.round(h)), u: +J.u || 3, W: +J.W || 900, H: +J.H || 1269, E, L }; }
async function picA(u) { let t = performance.now(); const x = parse(u); if (!x) return null; const S = x.w / x.vb[2], Z = [x.vb[0] - x.W / 2, x.vb[1] - x.H / 2, S, x.u];
  const one = sticker(x); if (TM.on) { TM.gen += performance.now() - t; t = performance.now(); } if (one) await progA(one.src);   // 준비는 맡겨 두고 (다른 스티커도 같이) · 다 되면 그려요
  if (TM.on) { TM.comp += performance.now() - t; t = performance.now(); TM.n++; } const b0 = TM.bake;
  const g0 = ready(x.w, x.h); if (!g0) return null;
  if (one) draw(one, Z, OPT.fine);
  else { if (x.E) x.L.forEach(A => A.forEach(sh => { if (!hasPrim(sh)) return; const o = build(sh, null, x.E); if (o) draw(o, Z, true); }));   // 큰 스티커 = 예전처럼 모양마다
    x.L.forEach(A => { let prev = null; A.forEach(sh => { if (!hasPrim(sh)) return; const o = build(sh, prev); if (o) draw(o, Z, true); prev = sh; }); }); }
  const c = document.createElement('canvas'); c.width = x.w; c.height = x.h; c.getContext('2d').drawImage(g0.cv, 0, 0); if (TM.on) TM.draw += performance.now() - t - (TM.bake - b0); return c; }
/* 📚 여러 장 한 번에 (도련 12-24 '속도 더 줄일 방법이 있으면 해야지') : 같은 때 들어온 스티커를 큰 판 하나에 자리 나눠 그리고 → 한 번에 나눠 담아요 (스티커마다 판을 비우고 옮기던 것) */
const BQ = []; let BT = 0; const AW = 2048, AH = 2048;
function picB(u) { return new Promise(ok => { BQ.push({ u, ok }); if (!BT) BT = setTimeout(flushB, 0); }); }
async function flushB() { BT = 0; const L = BQ.splice(0); if (!L.length) return; let t = performance.now();
  const W = L.map(q => { const x = parse(q.u), o = x && x.w <= AW && x.h <= AH ? sticker(x) : null; return { q, x, o }; });
  if (TM.on) { TM.gen += performance.now() - t; t = performance.now(); }
  await Promise.all(W.filter(w => w.o).map(w => progA(w.o.src)));   // 준비는 한꺼번에 맡겨 두고
  if (TM.on) { TM.comp += performance.now() - t; t = performance.now(); TM.n += L.length; }
  const one = W.filter(w => w.o), rest = W.filter(w => !w.o);
  for (let i = 0; i < one.length;) { const g0 = ready(AW, AH); if (!g0) { one.slice(i).forEach(w => w.q.ok(null)); break; } const gl = g0.gl, page = []; let x = 0, y = 0, row = 0;
    for (; i < one.length; i++) { const w = one[i], X = w.x; if (x + X.w > AW) { x = 0; y += row + 2; row = 0; } if (y + X.h > AH) break;
      const S = X.w / X.vb[2]; gl.viewport(x, AH - y - X.h, X.w, X.h); draw(w.o, [X.vb[0] - X.W / 2 - x / S, X.vb[1] - X.H / 2 - y / S, S, X.u], true); page.push([w, x, y]); x += X.w + 2; row = Math.max(row, X.h); }
    page.forEach(([w, ax, ay]) => { const c = document.createElement('canvas'); c.width = w.x.w; c.height = w.x.h; c.getContext('2d').drawImage(g0.cv, ax, ay, w.x.w, w.x.h, 0, 0, w.x.w, w.x.h); w.q.ok(c); }); }
  if (TM.on) TM.draw += performance.now() - t;
  for (const w of rest) w.q.ok(w.x ? await picA(w.q.u) : null); }   // 아주 큰 스티커 = 예전처럼 한 장씩
window.GlShape = { paint, thumb, picA, picB, parse, sticker, TM, OPT, prep: async u => { const x = parse(u), o = x && sticker(x); if (o) await progA(o.src); }, reset: () => { try { const x = G && G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { } G = null; PROG.clear(); PEND.clear(); TEXC.clear(); BOX.clear(); SEGC.clear(); }, ok: () => !!gl0(), PRIM, OPS, BAKE, build, HEAD };
})();
