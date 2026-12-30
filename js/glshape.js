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
const BAKE = new Set(['graph', 'spiral', 'lissa', 'bezier', 'fourier', 'lame', 'lsys', 'spiro', 'walk', 'text', 'curve', 'nd']);
const PRIM = new Set(['circle', 'box', 'poly', 'star', 'arc', 'bar', 'polar', 'heart', 'tear', 'moon', 'cloud', 'bubble', 'dots', ...BAKE]);
const OPS = new Set(['xf', 'skew', 'persp', 'bend', 'cplx', 'morph', 'offset', 'onion', 'wave', 'polarRep', 'mirror', 'along', 'fractal', 'jitter', 'ndm']);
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
float CI,CJ,WS;vec3 WIN;vec2 SW;
float hu(float a,float b,float s){uvec3 v=uvec3(ivec3(int(floor(a)),int(floor(b)),int(floor(s*16.))));v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return float(v.x&0xffffffu)/16777216.;}
float vnS(vec2 p,float s){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hu(i.x,i.y,s),hu(i.x+1.,i.y,s),f.x),mix(hu(i.x,i.y+1.,s),hu(i.x+1.,i.y+1.,s),f.x),f.y);}
float fbS(vec2 p,float s,float o){float a=.5,t=0.,w=0.;for(int i=0;i<6;i++){if(float(i)>=o)break;t+=a*vnS(p,s);w+=a;p=p*2.03+7.1;a*=.5;}return t/w;}
float TX(sampler2D t,vec4 b,vec2 p){vec2 q=clamp(p,b.xy,b.zw);return texture(t,(q-b.xy)/(b.zw-b.xy)).r+length(p-q);}
`;
/* 🧵 선분 부품 = 어떻게 놓는지 (shapekit fn 과 같게) : [옮기기 rot 돌려서 · pos 옮기기만 · none 그대로, 빼는 두께] */
const SEGT = { graph: ['rot', v => v.t / 2], spiral: ['rot', 0], lissa: ['pos', v => v.t / 2], bezier: ['none', 0], curve: ['none', 0], fourier: ['rot', v => v.k === '선' ? v.t / 2 : 0], lame: ['rot', 0], lsys: ['rot', 0], spiro: ['pos', v => v.t / 2], walk: ['pos', 0], box: ['none', 0], arc: ['pos', 0], maze: ['none', v => v.t / 2] };
const SEGC = new Map();
function segData(st) { const K = window.ShapeKit, key = JSON.stringify([st.t, st.v, st.c || 0]); if (SEGC.has(key)) return SEGC.get(key); let o = null;
  try { if (st.c) setCtx(st.c); const L = K.segsOf ? K.segsOf(st.t, st.v) : [], one = L.length === 1, mg = !one && st.t === 'curve' && L.length && L.every(q => q.closed === L[0].closed); if (one || mg) { const S = one ? simp(L[0].S, L[0].closed) : [].concat(...L.map(q => simp(q.S, q.closed))), n = S.length;   // 〰 곡선 블록 = 길 여럿을 한 장에 (선끼리 · 면끼리 · 면 = 짝홀)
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
/* 🧩 내 무늬 · 내 부품 (js/nodefx.js glsl) = 노드로 짠 식을 그대로 끼워요 · F = 앞에 쌓은 모양 */
function ndG(g, st, F) { const v = st.v, u = g.u, S = u(2 * Math.max(1, v.r)), a = u((v.rot || 0) * D2R), C = `vec2(${u(v.x || 0)},${u(v.y || 0)})`, B = F ? g.fn(`return ${F}(rotIn(vec2(p.x-.5,.5-p.y)*${S},-${a})+${C})/${S};`) : '', e = window.NodeFx ? NodeFx.glsl(v, 'nd' + (g.nf++) + '_', u, B) : null; if (!e) return F || g.fn('return 1e3;'); g.src += e.src; return g.fn(`vec2 l=rotIn(p-${C},${a})/${S};return ${e.fn}(vec2(l.x+.5,.5-l.y))*${S};`); }
const KXY = new Set(['circle', 'poly', 'star', 'arc', 'heart', 'tear', 'moon', 'cloud', 'bubble']);   // ↔ ↕ 너비 · 높이 = shapekit 과 같은 식 (그 부품 기울기 쪽으로 늘여요 · 도련 12-24 '높이 넓이가 조절이 안돼')
function prim(g, st, sh) { const v = st.v, kx = (v.kx || 100) / 100, ky = (v.ky || 100) / 100; if (!KXY.has(st.t) || (kx === 1 && ky === 1)) return prim0(g, st, sh);
  const f = prim0(g, { t: st.t, v: Object.assign({}, v, { kx: 100, ky: 100 }) }, sh), u = g.u, a = (v.rot || 0) * D2R, C = `vec2(${u(v.x || 0)},${u(v.y || 0)})`;
  return g.fn(`vec2 l=rotIn(p-${C},${u(a)})/vec2(${u(kx)},${u(ky)});return ${f}(${C}+rotIn(l,-${u(a)}))*${u(Math.min(kx, ky))};`); }
function prim0(g, st, sh) { const t = st.t, v = st.v, u = g.u, K = window.ShapeKit;
  const C = () => `vec2(${u(v.x || 0)},${u(v.y || 0)})`;
  if (t === 'circle') return g.fn(`return length(p-${C()})-${u(v.r)};`);
  if (t === 'box' && !(v.c1 || v.c2 || v.c3 || v.c4)) return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdRBox(l,vec2(${u(v.w / 2)},${u(v.h / 2)}),${u(Math.min(v.rr || 0, v.w / 2, v.h / 2))});`);
  if (t === 'poly') { const an = Math.PI / v.n; return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdNgon(l,${u(v.n)},${u(Math.max(1, v.r - (v.rr || 0) / Math.cos(an)))})-${u(v.rr || 0)};`); }
  if (t === 'star') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdStar(l,${u(v.n)},${u(v.r)},${u(v.ri)})-${u(v.rr || 0)};`);
  if (t === 'arc' && v.span >= 359.5) { const ri = Math.min(v.ri, v.r - 1); return ri > 0 ? g.fn(`return abs(length(p-${C()})-${u((v.r + ri) / 2)})-${u((v.r - ri) / 2)};`) : g.fn(`return length(p-${C()})-${u(v.r)};`); }
  if (t === 'bar') { const c = Math.cos(v.a * D2R) * v.l / 2, s = Math.sin(v.a * D2R) * v.l / 2; return g.fn(`return segD(p,vec2(${u(v.x - c)},${u(v.y - s)}),vec2(${u(v.x + c)},${u(v.y + s)}))-${u(v.t / 2)};`); }
  if (t === 'polar') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});float th=atan(l.x,-l.y),r=${u(v.R)}*(1.+${u(v.A)}*cos(${u(v.k)}*th))+${u(v.B)}*sin(${u(v.m)}*th);return (length(l)-max(0.,r))*.7;`);
  if (t === 'heart') { const k = .55 / v.r, sq = 1.3 - .6 * v.b; return g.fn(`vec2 q=rotIn(p-vec2(${u(v.x)},${u(v.y)}),${u((v.rot || 0) * D2R)});float k=${u(k)},Y=.52-q.y*k;if(Y>.45)Y=.45+(Y-.45)*${u(sq)};return sdHeart(vec2(q.x*k,Y))/k;`); }
  if (t === 'tear') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return sdUCap(vec2(l.x,-l.y),${u(v.r)},${u(v.r * .04)},${u(v.r * v.t)});`);
  if (t === 'moon') return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return max(length(l)-${u(v.r)},-(length(l-vec2(${u(v.r * v.th)},0.))-${u(v.r * .9)}));`);
  if (t === 'cloud') { const R = v.r, n = Math.round(v.n), rb = R * (n > 3 ? .36 : .44); let b = `vec2 l=p-${C()};float d=segD(l,vec2(${u(-R * .62)},${u(R * .18)}),vec2(${u(R * .62)},${u(R * .18)}))-${u(R * .3)};`;
    for (let i = 0; i < n; i++) { const tt = n === 1 ? .5 : i / (n - 1); b += `d=smin(d,length(l-vec2(${u((tt - .5) * R * 1.25)},${u(-R * .08 - Math.sin(tt * Math.PI) * R * .3)}))-${u(rb)},${u(R * .1)});`; }
    return g.fn(b + 'return d;'); }
  if (t === 'bubble') { const R = v.r, h = R * .62, X = v.tx * R; return g.fn(`vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)});return smin(sdRBox(l,vec2(${u(R)},${u(h)}),${u(R * .3)}),sdTri(l,vec2(${u(X - R * .14)},${u(h - R * .05)}),vec2(${u(X + R * .14)},${u(h - R * .05)}),vec2(${u(X - R * .22)},${u(h + R * .45)})),${u(R * .06)});`); }
  if (t === 'nd') { if (!window.NodeFx || g.tex.length >= MAXT || !NodeFx.shape(v)) return g.fn('return 1e3;'); const k = g.tex.length; g.tex.push({ st, nd: 1 });   // 🧩 내 모양 = 거리 그림 (js/nodefx.js) · 자리 · 돌리기 · 크기는 여기서 (그림을 다시 재지 않아요)
    return g.fn(`float S=${u(2 * Math.max(1, v.r))};vec2 l=rotIn(p-${C()},${u((v.rot || 0) * D2R)})/S,b=abs(l)-.5;return max(texture(T${k},vec2(l.x+.5,.5-l.y)).r,min(max(b.x,b.y),0.)+length(max(b,0.)))*S;`); }
  /* 🧵 점을 따라가는 부품 · 모서리 둥근 네모 · 부채꼴 = shapekit 이 만든 선분을 그대로 셰이더에 (거리 셈은 셰이더 · 미리 재는 재료 그림 없이 · 시험 3 '재료 그림이 가장 커요') · 글자 · 너무 긴 선 = 재료 그림 */
  if (!K || !K.P[t] || g.tex.length >= MAXT) return g.fn('return 1e3;');
  const sp = SEGT[t], sg = sp && segData(st); if (sg) { const k = g.tex.length; g.tex.push({ st, seg: 1 });
    segFn(g, k);

    const tr = sp[0] === 'rot' ? `rotIn(p-${C()},${u((v.rot || 0) * D2R)})` : sp[0] === 'pos' ? `p-${C()}` : 'p', sub = typeof sp[1] === 'function' ? sp[1](v) : 0;
    return g.fn(`return SG${k}(${tr})-${u(sub)};`); }
  const k = g.tex.length; g.tex.push({ st, sh }); return g.fn(`return TX(T${k},TB[${k}],p);`); }
/* ═════════ ⚡ 패턴 (도련 12-24 '셰이더 패턴 · 모션까지 끝까지') : js/shapekit.js 🔲 패턴 부품과 같은 식 · 같은 차례 ═════════
   - 칸 = 후보 칸들 중 가장 가까운 조각 (지금 칸 = CI CJ · 칸 번호 고르게 = hu) → 🎲 다르게 · 🎨 색이 칸마다
   - 색 = 색 부품이 칸 (WIN) · 자리로 번호 → sh.cols 에서 하나 · 조각 색 (v.pc) = 색마다 따로 그려 차례로
   - 미리 재는 자료 (고르게 뿌리기 점 · 보로노이 씨앗 · 반응확산 · 이슬람 별 선) = js/shapekit.js patData 가 같은 씨앗으로 → 자료 그림 (값만 · 코드 아님)
   - 종이 칸 CX = 모양 좌표 (종이 가득 · 테두리 · 틀 · 이음새 없이) */
const PATP = new Set(['ndp', 'fill', 'moire', 'herring', 'basket', 'penrose', 'girih', 'turing', 'maze', 'wstripe', 'tartan', 'scale', 'cloud', 'gridl', 'ripple', 'spokes', 'swirl']);
const PATT = new Set(['tsq', 'thex', 'ttri', 'tdia', 'tring', 'poisson', 'wallpaper', 'gridRep']);
const PATO = new Set(['voronoi', 'delaunay', 'stripes', 'truchet', 'jscale', 'drop', 'gscale', 'border', 'clip', 'stitch']);
const PATC = new Set(['calt']);
const PCTX = { W: 900, H: 1269, u: 3, src: null };   // 종이 px · 모양 칸 · 💠 조각 모양 찾기 (그림판 · 스티커가 넣어요)
const ALTS = ['그대로', '번갈아 뒤집기', '번갈아 돌리기', '무늬 돌리기 4'];
/* 자료 그림 = 숫자만 (RGBA32F 줄 · R32F 반응확산) */
const DATC = new Map();
function dat(key, mk) { if (DATC.has(key)) return DATC.get(key); let o = null; try { o = mk(); } catch (e) { o = null; } DATC.set(key, o); if (DATC.size > 40) DATC.delete(DATC.keys().next().value); return o; }
function ptsDat(Q) { const n = Q.length, W = Math.max(1, Math.min(4096, n)), H = Math.max(1, Math.ceil(n / W)), D = new Float32Array(W * H * 4); Q.forEach((q, i) => D.set([q[0], q[1], i, 1], i * 4)); return { D, W, H, f: 'rgba', tb: [n, W, 0, 0] }; }
function gridDat(Q, r, zf, cap) { const X0 = Math.min(...Q.map(q => q[0])) - r, Y0 = Math.min(...Q.map(q => q[1])) - r, gw = Math.ceil((Math.max(...Q.map(q => q[0])) - X0) / r) + 2, gh = Math.ceil((Math.max(...Q.map(q => q[1])) - Y0) / r) + 2, G = new Map();
  Q.forEach((q, n) => { const k = Math.floor((q[1] - Y0) / r) * gw + Math.floor((q[0] - X0) / r); if (!G.has(k)) G.set(k, []); G.get(k).push(n); });
  const S = Math.min(cap || 4, Math.max(1, ...[...G.values()].map(a => a.length))), W = gw * S, D = new Float32Array(W * gh * 4);
  G.forEach((a, k) => { const gy = Math.floor(k / gw), gx = k % gw; a.slice(0, S).forEach((n, s) => D.set([Q[n][0], Q[n][1], zf ? zf(n) : n, 1], (gy * W + gx * S + s) * 4)); });
  return { D, W, H: gh, f: 'rgba', tb: [X0, Y0, r, gw], S }; }
function datTex(c) { const g0 = gl0(), gl = g0.gl; if (c.tex && c.gen === g0) return c.tex; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (c.f === 'r') { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, c.W, c.H, 0, gl.RED, gl.FLOAT, c.D); }
  else { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, c.W, c.H, 0, gl.RGBA, gl.FLOAT, c.D); }
  c.tex = t; c.gen = g0; return t; }
const ctxKey = () => [PCTX.W, PCTX.H, PCTX.u].join('|');
function ctxOf(sh) { const u = PCTX.u, sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1; return { x0: (-PCTX.W / 2 / u - (sh.ox || 0)) / sx, y0: (-PCTX.H / 2 / u - (sh.oy || 0)) / sy, x1: (PCTX.W / 2 / u - (sh.ox || 0)) / sx, y1: (PCTX.H / 2 / u - (sh.oy || 0)) / sy }; }
const setCtx = c => { const K = window.ShapeKit; if (K && c) Object.assign(K.CTX, { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1 }); };
/* 칸 후보 → 가장 가까운 조각 (tileEval 과 같게) */
function tileFn(g, F, cand, v, alt) { const u = g.u, A = alt ? (v.alt || '그대로') : '그대로';
  const one = `CI=ci;CJ=cj;vec2 l=p-c;float rr=ro${A === '번갈아 돌리기' ? `+(mod(ci+cj,2.)>.5?${u((v.altA == null ? 90 : v.altA) * D2R)}:0.)` : ''}${A === '무늬 돌리기 4' ? '+(mod(ci,2.)+2.*mod(cj,2.))*1.5707963' : ''};if(rr!=0.)l=rotIn(l,rr);${A === '번갈아 뒤집기' ? 'if(mod(ci+cj,2.)>.5)l.x=-l.x;' : ''}float q=${F}(l);if(q<d){d=q;w=vec3(hu(ci,cj,7.),ci,cj);}`;
  return g.fn(`float d=1e9,pci=CI,pcj=CJ;vec3 w=vec3(0);${cand(one)}CI=pci;CJ=pcj;WIN=w;WS=1.;return d;`); }
function patTile(g, st, F, sh) { const t = st.t, v = st.v, u = g.u, c = PCTX.c;
  if (t === 'tsq') { const fit = (gp, span) => v.fit === '종이에 딱 맞게' ? span / Math.max(1, Math.round(span / gp)) : gp, dx = fit(v.dx, c.x1 - c.x0), dy = fit(v.dy, c.y1 - c.y0);
    return tileFn(g, F, one => `float DX=${u(dx)},DY=${u(dy)},SK=${u(v.sk || 0)},j0=floor(p.y/DY+.5);for(int b=-1;b<=1;b++){float cj=j0+float(b),sh=cj*SK*DX,i0=floor((p.x-sh)/DX+.5);for(int a=-1;a<=1;a++){float ci=i0+float(a),ro=0.;vec2 c=vec2(ci*DX+sh,cj*DY);${one}}}`, v, 1); }
  if (t === 'thex') return tileFn(g, F, one => `float A=${u(v.a)},Hh=A*.8660254,j0=floor(p.y/Hh+.5);for(int b=-1;b<=1;b++){float cj=j0+float(b),i0=floor((p.x-cj*A/2.)/A+.5);for(int a=-1;a<=1;a++){float ci=i0+float(a),ro=0.;vec2 c=vec2(ci*A+cj*A/2.,cj*Hh);${one}}}`, v, 1);
  if (t === 'ttri') return tileFn(g, F, one => `float A=${u(v.a)},Hh=A*.8660254,j0=floor(p.y/Hh+.5),i0=floor(p.x/(A/2.)+.5);for(int b=-1;b<=1;b++){float cj=j0+float(b);for(int a=-2;a<=2;a++){float ci=i0+float(a);bool up=mod(ci+cj,2.)<.5;float ro=up?0.:3.14159265;vec2 c=vec2(ci*A/2.,cj*Hh+(up?Hh/6.:-Hh/6.));${one}}}`, v, 0);
  if (t === 'tdia') return tileFn(g, F, one => `float Wd=${u(v.w)},Hd=${u(v.h)},j0=floor(p.y/(Hd/2.)+.5);for(int b=-1;b<=1;b++){float cj=j0+float(b),pr=mod(cj,2.),sh=pr*Wd/2.,i0=floor((p.x-sh)/Wd+.5);for(int a=-1;a<=1;a++){float ii=i0+float(a),ci=ii*2.+pr,ro=0.;vec2 c=vec2(ii*Wd+sh,cj*Hd/2.);${one}}}`, v, 1);
  if (t === 'tring') return tileFn(g, F, one => `float DR=${u(v.dr)},DS=${u(v.ds)},k0=floor(length(p)/DR+.5),An=atan(p.y,p.x);for(int b=-1;b<=1;b++){float kk=k0+float(b);if(kk<0.)continue;float Rr=kk*DR,n=kk>0.?max(1.,floor(6.2831853*Rr/DS+.5)):1.,stp=6.2831853/n,sh=mod(kk,2.)>.5?stp/2.:0.,j0=floor((An-sh)/stp+.5);for(int a=-1;a<=1;a++){float jj=j0+float(a),an=jj*stp+sh,ci=mod(jj,n),cj=kk,ro=${v.k === '그대로' ? '0.' : '(kk>0.?an+1.5707963:0.)'};vec2 c=Rr*vec2(cos(an),sin(an));${one}}}`, v, 0);
  if (t === 'poisson') { const key = 'po' + JSON.stringify(v) + ctxKey() + JSON.stringify(c), D = dat(key, () => { setCtx(c); const Q = window.ShapeKit.patData.poisson(v); return Q.length ? gridDat(Q, v.r) : null; }); if (!D || g.tex.length >= MAXT) return F;
    const k = g.tex.length; g.tex.push({ dat: D });
    return tileFn(g, F, one => `vec4 tb=TB[${k}];vec2 gq=floor((p-tb.xy)/tb.z);for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){int gx=int(gq.x)+a,gy=int(gq.y)+b;if(gx<0||gy<0||gx>=int(tb.w))continue;for(int s=0;s<${D.S};s++){vec4 e=texelFetch(T${k},ivec2(gx*${D.S}+s,gy),0);if(e.w<.5)continue;float ci=e.z,cj=0.,ro=0.;vec2 c=e.xy;${one}}}`, v, 0); }
  if (t === 'gridRep') return g.fn(`float DX=${u(v.dx)},DY=${u(v.dy)},iy=clamp(floor(p.y/DY+.5),-${u(v.ny)},${u(v.ny)}),xs=p.x-iy*${u(v.sk || 0)}*DX,ix=clamp(floor(xs/DX+.5),-${u(v.nx)},${u(v.nx)});return ${F}(vec2(xs-ix*DX,p.y-iy*DY));`);
  if (t === 'wallpaper') { const HX = { p3: [0, 120, 240], p6: [0, 60, 120, 180, 240, 300] }, RF = { p3m1: [30, 90, 150], p31m: [0, 60, 120], p6m: [0, 30, 60, 90, 120, 150] }, gg = v.g;
    const rot = a => [Math.cos(a * D2R), -Math.sin(a * D2R), Math.sin(a * D2R), Math.cos(a * D2R)], ref = f => [Math.cos(2 * f * D2R), Math.sin(2 * f * D2R), Math.sin(2 * f * D2R), -Math.cos(2 * f * D2R)];
    const hx = HX[gg] ? HX[gg].map(rot) : gg === 'p3m1' || gg === 'p31m' ? HX.p3.map(rot).concat(RF[gg].map(ref)) : gg === 'p6m' ? HX.p6.map(rot).concat(RF.p6m.map(ref)) : null;
    if (hx) { let b = `float A=${u(v.a)},Hh=A*.8660254,j0=floor(p.y/Hh),i0=floor((p.x-j0*A/2.)/A),d=1e9;for(int dj=-1;dj<=1;dj++)for(int di=-1;di<=1;di++){float j=j0+float(dj),i=i0+float(di);vec2 r=p-vec2(i*A+j*A/2.,j*Hh);`;
      hx.forEach(m => { b += `d=min(d,${F}(vec2(${u(m[0])}*r.x+${u(m[2])}*r.y,${u(m[1])}*r.x+${u(m[3])}*r.y)));`; }); return g.fn(b + '}return d;'); }
    const I4 = [1, 0, 0, 1, 0, 0], R2 = [-1, 0, 0, -1, 0, 0], MX = [-1, 0, 0, 1, 0, 0], MY = [1, 0, 0, -1, 0, 0], R4 = [0, -1, 1, 0, 0, 0], R4b = [0, 1, -1, 0, 0, 0], sh2 = (m, x, y) => [m[0], m[1], m[2], m[3], m[4] + x, m[5] + y], P4 = [I4, R4, R2, R4b], DIA = [[0, 1, 1, 0, 0, 0], [0, -1, -1, 0, 0, 0]];
    const WSQ = { p1: [I4], p2: [I4, R2], pm: [I4, MX], pg: [I4, sh2(MX, 0, .5)], cm: [I4, MX, sh2(I4, .5, .5), sh2(MX, .5, .5)], pmm: [I4, MX, MY, R2], pmg: [I4, R2, sh2(MX, .5, 0), sh2(MY, .5, 0)], pgg: [I4, R2, sh2(MX, .5, .5), sh2(MY, .5, .5)], cmm: [I4, MX, MY, R2].flatMap(m => [m, sh2(m, .5, .5)]), p4: P4, p4m: P4.concat([MX, MY, ...DIA]), p4g: P4.concat([MX, MY, ...DIA].map(m => sh2(m, .5, .5))) };
    let b = `float A=${u(v.a)};vec2 f=p/A,ii=floor(f);float d=1e9;for(int ny=-1;ny<=1;ny++)for(int nx=-1;nx<=1;nx++){vec2 r=f-ii-vec2(float(nx),float(ny)),w;`;
    const fl = x => Number.isInteger(x) ? x + '.' : String(x); (WSQ[gg] || WSQ.p1).forEach(m => { b += `w=r-vec2(${fl(m[4])},${fl(m[5])});d=min(d,${F}(vec2(${fl(m[0])}*w.x+${fl(m[2])}*w.y,${fl(m[1])}*w.x+${fl(m[3])}*w.y)*A));`; }); return g.fn(b + '}return d;'); }
  return F; }
function patPrim(g, st) { const t = st.t, v = st.v, u = g.u, c = PCTX.c, CX = `vec4(${u(c.x0)},${u(c.y0)},${u(c.x1)},${u(c.y1)})`;
  if (t === 'fill') return g.fn(`vec4 X=${CX};float m=${u(v.m || 0)};return max(max(X.x+m-p.x,p.x-X.z+m),max(X.y+m-p.y,p.y-X.w+m));`);
  if (t === 'moire') { const two = v.k === '곧은 줄 둘'; return g.fn(`float w=${u(v.w)},th=${u(v.t)};vec2 l=rotIn(p-vec2(${u(v.d)},0.),${u(v.a * D2R)});float a0=${two ? 'p.y' : 'length(p)'},b0=${two ? 'l.y' : 'length(l)'},a=abs(mod(a0,w)-w/2.)-th/2.,b=abs(mod(b0,w)-w/2.)-th/2.;return max(min(a,b),-max(a,b));`); }
  if (t === 'herring') return g.fn(`float L=${u(v.L)},Wb=${u(v.W)},gp=${u(v.gap)},cw=L*.70710678,cc=floor(p.x/cw),s=mod(cc,2.)>.5?1.:-1.,ux=p.x-cc*cw;vec2 l=rotIn(vec2(ux,p.y),s*.78539816);float row=floor(l.y/Wb+.5),off=mod(row,2.)*L/2.,col=floor((l.x-off)/L+.5),bx=abs(l.x-off-col*L)-(L-gp)/2.,by=abs(l.y-row*Wb)-(Wb-gp)/2.;WIN=vec3(hu(cc,row*31.+col,0.),cc,row);WS=1.;return max(max(bx,by),max(-ux,ux-cw));`);
  if (t === 'basket') return g.fn(`float S=${u(v.s)},gp=${u(v.gap)},n=${u(v.n)},i=floor(p.x/S),j=floor(p.y/S),uu=p.x-i*S,ww=p.y-j*S;bool hz=mod(i+j,2.)<.5;float k=S/n,a=hz?ww:uu,b=hz?uu:ww,t=abs(mod(a,k)-k/2.)-(k-gp)/2.;WIN=vec3(hu(i,j,0.),i,j);WS=1.;return max(t,max(gp/2.-b,b-S+gp/2.));`);
  if (t === 'wstripe') return g.fn(`vec2 l=rotIn(p,${u(v.a * D2R)});float P=${u(v.p)},f=l.x/${u(v.L)},A=${u(v.A)},off=${v.k === '지그재그' ? 'A*(4.*abs(f-floor(f)-.5)-1.)' : 'A*sin(6.2831853*f)'},m=mod(l.y-off,P);return abs(m-P/2.)-${u(v.w)}/2.;`);
  if (t === 'tartan') return g.fn(`vec4 X=${CX};return max(max(X.x-p.x,p.x-X.z),max(X.y-p.y,p.y-X.w));`);
  if (t === 'cloud') { const kx = (v.kx || 100) / 100, ky = (v.ky || 100) / 100; return g.fn(`float S=${u(v.s)};return (${u(v.t)}-fbS(rotIn(p,${u((v.rot || 0) * D2R)})/vec2(${u(kx)},${u(ky)})/S,${u(v.sd)},${u(Math.round(v.o))}))*S*.6*${u(Math.min(kx, ky))};`); }   // ☁️ shapekit fbJ 와 같은 식
  if (t === 'gridl') return g.fn(`vec2 l=rotIn(p,${u(v.a * D2R)});float P=${u(v.p)};vec2 m=abs(mod(l+P/2.,P)-P/2.);return min(m.x,m.y)-${u(v.w)}/2.;`);
  if (t === 'ripple') return g.fn(`float P=${u(v.p)},m=mod(length(p),P);return abs(m-P/2.)-${u(v.w)}/2.;`);
  if (t === 'spokes') return g.fn(`float st=6.2831853/${u(Math.round(v.n))},a=atan(p.y,p.x)-${u(v.a * D2R)},m=mod(a+st/2.,st)-st/2.;return abs(sin(m))*length(p)-${u(v.w)}/2.;`);
  if (t === 'swirl') return g.fn(`float P=${u(v.p)},q=length(p)-P*(atan(p.y,p.x)+3.14159265)/6.2831853,m=mod(q,P);return abs(m-P/2.)-${u(v.w)}/2.;`);
  if (t === 'scale') return g.fn(`float r=${u(v.r)},j0=floor(p.y/r);for(int b=-1;b<=2;b++){float j=j0+float(b),cy=j*r,sh=mod(j,2.)>.5?r:0.,i0=floor((p.x-sh)/(2.*r)+.5),bd=1e9,bi=0.;for(int a=-1;a<=1;a++){float i=i0+float(a),d=length(p-vec2(i*2.*r+sh,cy));if(d<=r&&d<bd){bd=d;bi=i;}}if(bd<1e8){SW=vec2(bi,j);return ${u(v.g)}/2.-(r-bd);}}return 1.;`);
  if (t === 'turing') { const key = 'tu' + v.k + '|' + v.seed, D = dat(key, () => { const A = window.ShapeKit.patData.turing(v); return { D: A, W: 96, H: 96, f: 'r', tb: [96, 0, 0, 0] }; }); if (!D || g.tex.length >= MAXT) return g.fn('return 1e3;');
    const k = g.tex.length; g.tex.push({ dat: D }); return g.fn(`float S=${u(v.S)},val=texture(T${k},(p*96./S+.5)/96.).r;return (${u(v.th)}-val)*S/96.*6.;`); }
  if (t === 'girih') { const S = window.ShapeKit.patData.girih(v).slice(0, 24), hex = v.k === '육각 칸'; let b = `float A=${u(v.s)},d=1e9;`;
    b += hex ? 'float Hh=A*.8660254,j0=floor(p.y/Hh+.5);for(int bb=-1;bb<=1;bb++){float j=j0+float(bb),i0=floor((p.x-j*A/2.)/A+.5);for(int aa=-1;aa<=1;aa++){float i=i0+float(aa);vec2 l=p-vec2(i*A+j*A/2.,j*Hh);'
      : 'float i0=floor(p.x/A+.5),j0=floor(p.y/A+.5);for(int bb=-1;bb<=1;bb++)for(int aa=-1;aa<=1;aa++){float i=i0+float(aa),j=j0+float(bb);vec2 l=p-vec2(i,j)*A;{';
    S.forEach(s => { b += `{float q=segD(l,vec2(${u(s[0])},${u(s[1])}),vec2(${u(s[2])},${u(s[3])}));if(q<d){d=q;WIN=vec3(hu(i,j,0.),i,j);WS=1.;}}`; });
    return g.fn(b + `}}return d-${u(v.t)}/2.;`); }
  if (t === 'penrose') { const q = prim(g, { t, v, on: true, c }), key = 'pr' + JSON.stringify(v) + JSON.stringify(c), D = dat(key, () => { setCtx(c); const C = window.ShapeKit.patData.penrose(v); return C.length ? gridDat(C, v.a, n => n * 2 + C[n][2], 10) : null; });   // 🔷 펜로즈 = 선은 재료 그림 · 칸마다 색 = 가장 가까운 마름모 가운데 (shapekit CG 와 같게)
    if (!D || g.tex.length >= MAXT) return q; const k = g.tex.length; g.tex.push({ dat: D });
    return g.fn(`float d=${q}(p);vec4 tb=TB[${k}];vec2 gq=floor((p-tb.xy)/tb.z);float bd=1e9,bz=-1.;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){int gx=int(gq.x)+a,gy=int(gq.y)+b;if(gx<0||gy<0||gx>=int(tb.w))continue;for(int s=0;s<${D.S};s++){vec4 e=texelFetch(T${k},ivec2(gx*${D.S}+s,gy),0);if(e.w<.5)continue;float l=length(p-e.xy);if(l<bd){bd=l;bz=e.z;}}}if(bz>=0.){float bi=floor(bz/2.);WIN=vec3(hu(bi,3.,0.),mod(bz,2.),bi);WS=1.;}return d;`); }
  return null; }   // 미로 = 선분 (prim 아래)
function patOp(g, st, F, steps, idx) { const t = st.t, v = st.v, u = g.u, c = PCTX.c, CX = `vec4(${u(c.x0)},${u(c.y0)},${u(c.x1)},${u(c.y1)})`;
  if (t === 'stripes') return g.fn(`float lx=rotIn(p,${u(v.a * D2R)}).x,P=${u(v.p)},uu=mod(lx+${u(v.ph || 0)},P);return max(${F}(p),abs(uu-P/2.)-${u(v.w)}/2.);`);
  if (t === 'truchet') return g.fn(`float Wt=${u(v.w)},i=floor(p.x/Wt),j=floor(p.y/Wt),fx=p.x/Wt-i,fy=p.y/Wt-j,h=Wt/2.;bool f=hu(i,j,${u(v.seed)})<.5;float d=f?min(abs(length(vec2(fx,fy))*Wt-h),abs(length(vec2(fx-1.,fy-1.))*Wt-h)):min(abs(length(vec2(fx-1.,fy))*Wt-h),abs(length(vec2(fx,fy-1.))*Wt-h));return max(${F}(p),d-${u(v.t)}/2.);`);
  if (t === 'voronoi') { const Q = window.ShapeKit.patData.vpts(Object.assign({}, v, { n: Math.max(2, Math.min(80, Math.round(v.n))) })), D = dat('vo' + JSON.stringify(v), () => ptsDat(Q)); if (!D || g.tex.length >= MAXT) return F;
    const k = g.tex.length; g.tex.push({ dat: D });
    return g.fn(`int n=int(TB[${k}].x);float d1=1e9,d2=1e9,bi=0.;vec2 a=vec2(0),b=vec2(0);bool hb=false;for(int i=0;i<80;i++){if(i>=n)break;vec4 e=texelFetch(T${k},ivec2(i,0),0);float d=length(p-e.xy);if(d<d1){d2=d1;b=a;hb=d1<1e8;d1=d;a=e.xy;bi=e.z;}else if(d<d2){d2=d;b=e.xy;hb=true;}}
float e=1e9;if(hb){vec2 m=(a+b)/2.,nn=b-a;e=dot(m-p,nn)/max(length(nn),1e-6);}WIN=vec3(hu(bi,9.,0.),bi,0.);WS=1.;float f=${F}(p);return ${v.k === '선만' ? `max(f,e-${u(v.gap)}/2.-.5)` : `max(f,${u(v.gap)}/2.-e)`};`); }
  if (t === 'delaunay') { const s0 = { t, v }; if (g.tex.length >= MAXT || !segData(s0)) return F; const k = g.tex.length; g.tex.push({ st: s0, seg: 1 }); segFn(g, k);
    return g.fn(`float e=SG${k}(p),f=${F}(p);return ${v.k === '선만' ? `max(f,e-${u(v.gap)}/2.-.5)` : `max(f,${u(v.gap)}/2.-e)`};`); }
  if (t === 'jscale') return g.fn(`float s=max(.05,1.+(hu(CI,CJ,${u(v.seed * 16 + 1)})*2.-1.)*${u(v.s)}),a=(hu(CI,CJ,${u(v.seed * 16 + 2)})*2.-1.)*${u(v.r)}*.017453293;vec2 q=rotIn(p-(vec2(hu(CI,CJ,${u(v.seed * 16 + 3)}),hu(CI,CJ,${u(v.seed * 16 + 4)}))*2.-1.)*${u(v.m)},a);return ${F}(q/s)*s;`);   /* 🎲 다르게 = 크기 · 돌기 · 자리 */
  if (t === 'drop') return g.fn(`return hu(CI,CJ,${u(v.seed * 16 + 5)})<${u(v.p)}?60.:${F}(p);`);
  if (t === 'gscale') { const T = steps.slice(idx + 1).find(q => q.on && PATT.has(q.t)), px = T ? (T.t === 'tsq' ? T.v.dx : T.v.a || T.v.w || T.v.dr || T.v.r || 50) : 50, py = T ? (T.t === 'tsq' ? T.v.dy : T.v.a || (T.v.h ? T.v.h / 2 : 0) || T.v.dr || T.v.r || 50) : 50;
    return g.fn(`vec4 X=${CX};float span=max(X.z-X.x,X.w-X.y),t=clamp((CI*${u(px)}*${u(Math.cos(v.ang * D2R))}+CJ*${u(py)}*${u(Math.sin(v.ang * D2R))})/span+.5,0.,1.),s=max(.03,mix(${u(v.s0)},${u(v.s1)},t));return ${F}(p/s)*s;`); }
  if (t === 'border') return g.fn(`vec4 X=${CX};float m=${u(v.m)},w=${u(v.w)},o=max(max(X.x+m-p.x,p.x-X.z+m),max(X.y+m-p.y,p.y-X.w+m)),ix=${v.k === '위아래' ? '-1e3' : 'max(X.x+m+w-p.x,p.x-X.z+m+w)'},iy=${v.k === '양옆' ? '-1e3' : 'max(X.y+m+w-p.y,p.y-X.w+m+w)'},inn=${v.k === '네 변' ? 'max(ix,iy)' : v.k === '위아래' ? 'iy' : 'ix'};return max(max(${F}(p),o),-inn);`);
  if (t === 'clip') { const m = v.m, hw = (c.x1 - c.x0) / 2 - m, hh = (c.y1 - c.y0) / 2 - m, cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
    const G = v.k === '원' ? `length(p-vec2(${u(cx)},${u(cy)}))-${u(Math.min(hw, hh))}` : v.k === '마름모' ? `(abs(p.x-${u(cx)})/${u(hw)}+abs(p.y-${u(cy)})/${u(hh)}-1.)*${u(Math.min(hw, hh) * .7)}` : `sdRBox(p-vec2(${u(cx)},${u(cy)}),vec2(${u(hw)},${u(hh)}),${u(v.k === '네모' ? 0 : Math.min(v.rr, hw, hh))})`;
    return g.fn(`return max(${F}(p),${G});`); }
  if (t === 'stitch') return g.fn(`float f=${F}(p),G=${u(v.g)},Tt=${u(v.t)},s=abs(f-G)-Tt/2.,a=(atan(p.y,p.x)/6.2831853+.5)*${u(v.k)},dash=abs(fract(a)-.5)-.25;return min(f<G-Tt?f:max(f,-(G-Tt)),max(s,dash*10.));`);
  return F; }
function patCol(g, st) { const t = st.t, v = st.v, u = g.u, N = 'cf' + (g.nf++), I = 'float i=WS>.5?WIN.y:floor(p.x/30.),j=WS>.5?WIN.z:floor(p.y/30.);';
  if (t === 'calt' && v.k === '무작위') return [N, `float ${N}(vec2 p,float n){float i=WS>.5?WIN.y:floor(p.x/20.),j=WS>.5?WIN.z:floor(p.y/20.);return min(n-1.,floor(hu(i*131.+j,7.,${u(v.seed)})*n));}`];
  if (t === 'calt' && v.k === '방향 띠') return [N, `float ${N}(vec2 p,float n){float t=(p.x*${u(Math.cos(v.ang * D2R))}+p.y*${u(Math.sin(v.ang * D2R))})/${u(v.span)}+.5;return mod(floor(t*n),n);}`];
  if (t === 'calt' && v.k === '동심원') return [N, `float ${N}(vec2 p,float n){return mod(floor(length(p)/${u(v.w)}),n);}`];
  if (t === 'calt') { const m = v.k === '가로 줄' ? 'j' : v.k === '세로 줄' ? 'i' : v.k === '대각선' ? 'i-j' : v.k === '차례대로' ? 'i+j*3.' : 'i+j'; return [N, `float ${N}(vec2 p,float n){${I}return mod(${m},n);}`]; }
  if (t === 'tartan') { const B = [[6, 0], [2, 1], [3, 0], [1, 2], [5, 0], [1, 3], [2, 1]], T = B.reduce((a, b) => a + b[0], 0); let at = ''; let acc = 0; B.forEach(([w, c2]) => { acc += w; at += `if(f<${acc}.)return ${c2}.;`; });
    return [N, `float ${N}t(float x){float f=fract(x/${u(v.s)})*${T}.;${at}return 0.;}float ${N}(vec2 p,float n){bool tw=mod(floor((p.x+p.y)/${u(v.t)}),2.)<.5;return mod(tw?${N}t(p.x):${N}t(p.y),n);}`]; }
  if (t === 'scale') return [N, `float ${N}(vec2 p,float n){return mod(SW.x+SW.y*2.,n);}`];
  return null; }
function segFn(g, k) { g.src += `float SG${k}(vec2 p){int n=int(TB[${k}].x),W=int(TB[${k}].z);bool cl=TB[${k}].y>.5,ins=false;vec4 bb=texelFetch(T${k},ivec2(0,0),0);float rm=texelFetch(T${k},ivec2(1,0),0).x;vec2 bq=max(max(bb.xy-p,p-bb.zw),0.);float db=length(bq)-rm;if(db>40.)return db;float d=1e9;for(int j=1;j<=${SEGMAX};j++){if(j>n)break;int i=j;vec4 a=texelFetch(T${k},ivec2((2*i)%W,(2*i)/W),0);float r=texelFetch(T${k},ivec2((2*i+1)%W,(2*i+1)/W),0).x;vec2 A=a.xy,B=a.zw;d=min(d,segD(p,A,B)-r);if(cl&&((B.y>p.y)!=(A.y>p.y))&&p.x<(A.x-B.x)*(p.y-B.y)/(A.y-B.y)+B.x)ins=!ins;}return ins?-d:d;}\n`; }
function chain(g, steps, o) {   // compile 과 같은 차례 (o.pc = 조각 색 그 번호만 · o.one = 🔍 한 칸만)
  let F = null, col = null; o = o || {}; steps = steps || [];
  for (let idx = 0; idx < steps.length; idx++) { let st = steps[idx]; if (!st.on) continue; const t = st.t, v = st.v, u = g.u;
    if (t === '_F') { F = F ? g.fn(`return min(${F}(p),${st.fn}(p));`) : st.fn; continue; }   // 🧩 이미 만든 재료 (섞기 결과 · 바꾸기 앞)
    if (PATC.has(t)) { if (!o.one && o.pc == null) { const c = patCol(g, st); if (c) { g.src += c[1]; col = c[0]; } } continue; }
    if (PRIM.has(t) || PATP.has(t)) { if (o.pc != null && (v.pc || 0) !== o.pc) continue;
      if ((t === 'tartan' || t === 'scale') && !o.one && o.pc == null) { const c = patCol(g, st); if (c) { g.src += c[1]; col = c[0]; } }
      let q = t === 'ndp' ? ndG(g, st, '') : PATP.has(t) ? patPrim(g, st) : null; if (!q) q = prim(g, PATP.has(t) ? { t, v, on: true, c: PCTX.c } : st); if (!F) { F = q; continue; }
      const k = u(v.sk || 0), m = v.mode; F = g.fn(`float a=${F}(p),b=${q}(p);` + (m === '－ 빼기' ? `return smax(a,-b,${k});` : m === '∩ 겹친 곳' ? `return smax(a,b,${k});` : `return smin(a,b,${k});`)); continue; }
    if (!F) continue;
    if (PATT.has(t)) { if (!o.one) F = patTile(g, st, F); continue; }
    if (PATO.has(t)) { F = patOp(g, st, F, steps, idx); continue; }
    if (!OPS.has(t)) continue;
    if (t === 'ndm') F = ndG(g, st, F);
    else if (t === 'xf') F = g.fn(`vec2 l=rotIn(p-vec2(${u(v.dx)},${u(v.dy)}),${u(v.a * D2R)});return ${F}(l/vec2(${u(v.sx)},${u(v.sy)}))*${u(Math.min(v.sx, v.sy))};`);
    else if (t === 'skew') F = g.fn(`float y1=p.y-${u(v.ky)}*p.x,x1=p.x-${u(v.kx)}*y1;return ${F}(vec2(x1,y1))/${u(1 + Math.abs(v.kx) + Math.abs(v.ky))};`);
    else if (t === 'persp') F = g.fn(`float den=1.-(${u(v.a)}*p.x+${u(v.b)}*p.y)/150.;if(den<=.05)return 40.;return ${F}(p/den)*den;`);
    else if (t === 'bend') { if (v.how === '비틀기') F = g.fn(`return ${F}(rotIn(p,${u(v.tw)}*length(p)/100.));`); else if (v.how && v.how !== '아치') { const k = TAU / v.w, a = v.A * k, n = Math.sqrt(1 + a * a) * (v.how === '물결 둘 다' ? 1.4 : 1);   /* 〰 휘기 = 아치 · 비틀기 · 물결 */
      F = g.fn(`float A=${u(v.A)},k=${u(k)},ph=${u((v.ph || 0) * D2R)},X=${v.how !== '물결 가로' ? 'p.x-A*sin(p.y*k+ph)' : 'p.x'},Y=${v.how !== '물결 세로' ? 'p.y-A*sin(p.x*k+ph)' : 'p.y'};return ${F}(vec2(X,Y))/${u(n)};`); } else F = g.fn(`return ${F}(vec2(p.x,p.y+${u(v.k)}*p.x*p.x/100.));`); }
    else if (t === 'cplx') F = g.fn(`float r=length(p),t=atan(p.y,p.x)*${u(v.n)},S=${u(v.S)},n=${u(v.n)},Rr=pow(r/S,n)*S,gg=max(.2,n*pow(max(r,1.)/S,n-1.));return ${F}(vec2(Rr*cos(t),Rr*sin(t)))/gg;`);
    else if (t === 'morph') { const R = u(v.R), G = v.to === '네모' ? `sdRBox(p,vec2(${R}),0.)` : v.to === '별' ? `sdStar(p,5.,${R},.45)` : v.to === '마름모' ? `(abs(p.x)+abs(p.y)-${R})*.7071` : `length(p)-${R}`; F = g.fn(`return mix(${F}(p),${G},${u(v.t)});`); }
    else if (t === 'offset') F = g.fn(`return ${F}(p)-${u(v.d)};`);
    else if (t === 'onion') F = g.fn(`float d=${F}(p),w=${u(v.w)},k=clamp(floor(d/w+.5),-(${u(v.n)}-1.),0.);return abs(d-k*w)-${u(v.t)}/2.;`);
    else if (t === 'wave') F = v.how === '가로세로' ? g.fn(`float f=${F}(p),gx=${F}(p+vec2(.5,0))-${F}(p-vec2(.5,0)),gy=${F}(p+vec2(0,.5))-${F}(p-vec2(0,.5)),q=abs(gy)>abs(gx)?p.x:p.y;return f+${u(v.A)}*sin(q/${u(v.w)}*6.2831853+${u((v.ph || 0) * D2R)});`)
      : g.fn(`return ${F}(p)+${u(v.A)}*sin(${u(v.k)}*atan(p.x,-p.y)+${u((v.ph || 0) * D2R)});`);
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
  g.colf = col;
  return F; }
/* 🎨 꾸밈 = 모양 단위 (sh) : 칠 / 선 / 그라데이션 (선형 · 원형 · 자유 점) / 펄 / 그림자 / 광택 / 진하기 */
/* 🧩 모양 = 재료 (💠 모양 · 🔲 무늬 블록) 하나하나가 따로 놓여요 (뒤에 쌓은 것이 위) · 바꾸기 · 칸 · 색 = 그때까지 놓인 재료 모두에
   🔗 섞기 블록 (도련 12-25 시안) = A ↔ B · 어디를 남길까 (전부 · 안에만 · 밖에만) · 👁 상대도 보이기 · 🫧 말랑 · 🎨 색이 만나는 곳 (또렷 · 부드럽게) → A 자리에 새 재료 (맨 위) · 상대 안 보이기 = B 가 빠져요 */
const isMu = st => { const K = window.ShapeKit, p = K && K.P[st.t]; return !!(st.on && p && p.cat === '무늬' && st.v.c); };
/* 🎲 조각마다 다르게 = 칸 안에서 (도련 12-25 · 다르게를 누르면 네모 칸이 먼저 생겨 밑에 놓여도 · 칸 번호를 아는 곳 = 칸 안쪽) : 칸 밑의 다르게 블록 = 그 칸 바로 위로 옮겨 셈 */
function ordSteps(S) { const K = window.ShapeKit, o = []; S.forEach(st => { const p = K && K.P[st.t]; if (st.on && p && p.cat === '다르게') { let j = -1; for (let k = o.length - 1; k >= 0; k--) { const q = K.P[o[k].t]; if (o[k].on && q && q.tile) { j = k; break; } } if (j >= 0) { o.splice(j, 0, st); return; } } o.push(st); }); return o; }
/* 〰 곡선 블록 → 재료들 : 같은 색 · 같은 투명도 길 = 한 장 (면 · 선 따로) · 그룹 (합치기 · 빼기 · 겹친 곳) = 재료마다 한 장 · 셰이더 그림 5장까지 (넘치면 같은 종류끼리 모아요) */
function crvItems(g, st, sh, i, FF) { const K = window.ShapeKit, v = st.v, W = Math.max(.5, +v.w || 0), ok = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c), cl01 = x => Math.max(.05, Math.min(1, x)), B = [];
  const bk = (kind, col, a) => { let b = B.find(x => x.kind === kind && x.col === col && x.a === a && !x.gr); if (!b) { b = { kind, col, a, pl: [] }; B.push(b); } return b; };
  const len = (A, k) => Math.hypot(A[k + 2] - A[k], A[k + 3] - A[k + 1]);
  const dashes = (A, w) => { const on = w * 2, off = w * 1.6, out = []; let cur = [A[0], A[1]], d = 0, draw = true; for (let k = 0; k + 3 < A.length; k += 2) { let x0 = A[k], y0 = A[k + 1]; const x1 = A[k + 2], y1 = A[k + 3]; let L = Math.hypot(x1 - x0, y1 - y0);
      while (L > 0) { const lim = (draw ? on : off) - d, st2 = Math.min(L, lim), t = st2 / L, xm = x0 + (x1 - x0) * t, ym = y0 + (y1 - y0) * t; if (draw) cur.push(xm, ym); d += st2; L -= st2; x0 = xm; y0 = ym; if (d >= (draw ? on : off) - 1e-6) { if (draw && cur.length >= 4) out.push(cur); draw = !draw; d = 0; cur = draw ? [x0, y0] : []; } } }
    if (draw && cur.length >= 4) out.push(cur); return out; };
  const trimE = (A, r) => { const cut = (P, r2) => { let k = 0, rem = r2; while (k + 3 < P.length) { const l = len(P, k); if (l > rem) { const t = rem / l; P[k] += (P[k + 2] - P[k]) * t; P[k + 1] += (P[k + 3] - P[k + 1]) * t; return P.slice(k); } rem -= l; k += 2; } return []; };
    let P = cut(A.slice(), r); if (P.length < 4) return []; const R = []; for (let k = P.length - 2; k >= 0; k -= 2) R.push(P[k], P[k + 1]); P = cut(R, r); const o = []; for (let k = P.length - 2; k >= 0; k -= 2) o.push(P[k], P[k + 1]); return o; };
  const grBox = (A, gr) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = 0; k + 1 < A.length; k += 2) { x0 = Math.min(x0, A[k]); x1 = Math.max(x1, A[k]); y0 = Math.min(y0, A[k + 1]); y1 = Math.max(y1, A[k + 1]); }
    const an = (+gr.a || 90) * D2R, d = [Math.cos(an), Math.sin(an)], L = (Math.abs((x1 - x0) * d[0]) + Math.abs((y1 - y0) * d[1])) / 2, c = [(x0 + x1) / 2, (y0 + y1) / 2]; return { c2: gr.c2.toLowerCase(), p0: [c[0] - d[0] * L, c[1] - d[1] * L], p1: [c[0] + d[0] * L, c[1] + d[1] * L] }; };
  const one = (q, om) => { if (!q || typeof q !== 'object') return; const a = cl01(om * (q.o == null ? 1 : +q.o || 1));
    if (q.g) { const it = Array.isArray(q.it) ? q.it.slice(0, 20) : []; if (q.g === 'none') { it.forEach(x => one(x, a)); return; } const M = it.map(x => !x.g && x.cl ? K.crvFlat(x).slice(0, 2400) : null).filter(A => A && A.length >= 6); if (!M.length) return;
      const c0 = ok(q.fc) ? q.fc : (it.find(x => ok(x.fc)) || {}).fc; B.push({ kind: 'g', bop: q.g, col: (ok(c0) ? c0 : v.col || sh.c).toLowerCase(), a, M }); return; }
    const A = K.crvFlat(q).slice(0, 2400); if (A.length < 4) return; const w = q.w != null ? Math.max(.5, +q.w || .5) : W;
    if (q.cl && ok(q.fc)) { if (q.gr && ok(q.gr.c2)) B.push({ kind: 'f', col: q.fc.toLowerCase(), a, gr: grBox(A, q.gr), pl: [A] }); else bk('f', q.fc.toLowerCase(), a).pl.push(A); }
    if (ok(q.sc)) { let P2 = q.d ? dashes(A, w) : [A]; if (q.bt && !q.cl) P2 = P2.map(x => trimE(x, w / 2)); const b = bk('s', q.sc.toLowerCase(), a); P2.forEach(x => { if (x.length >= 4) b.pl.push({ A: x, r: w / 2 }); }); } };
  const base = cl01(v.op == null ? 1 : +v.op || 1); v.ps.slice(0, 60).forEach(q => one(q, base));
  const need = () => B.reduce((n, b) => n + (b.kind === 'g' ? b.M.length : 1), 0);
  while (need() > 5) { const k = ['s', 'f'].find(kd => B.filter(b => b.kind === kd && !b.gr).length > 1); if (!k) { const gi = B.findIndex(b => b.kind === 'g'); if (gi < 0) break; const G = B[gi]; B.splice(gi, 1, { kind: 'f', col: G.col, a: G.a, pl: G.M }); continue; } const S = B.filter(b => b.kind === k && !b.gr), keep = S[0], x = S[S.length - 1]; keep.pl.push(...x.pl); B.splice(B.indexOf(x), 1); }
  B.sort((x, y) => (x.kind === 's') - (y.kind === 's')); const out = [];
  B.forEach(b => { let F = null;
    if (b.kind === 'g') { const Fs = b.M.map(A => FF({ steps: [{ t: 'curve', on: true, v: { k: '면', pl: [A] } }] })).filter(Boolean); if (!Fs.length) return; F = Fs[0]; Fs.slice(1).forEach(f => { F = g.fn(b.bop === 'union' ? `return min(${F}(p),${f}(p));` : b.bop === 'int' ? `return max(${F}(p),${f}(p));` : `return max(${F}(p),-${f}(p));`); }); }
    else F = FF({ steps: [{ t: 'curve', on: true, v: b.kind === 'f' ? { k: '면', pl: b.pl } : { k: '선', pl: b.pl, w: W } }] });
    if (F) out.push({ id: out.length ? st.id + '_' + out.length : st.id || 'i' + i, steps: [], F, col: b.col, a: b.a, gr: b.gr }); });
  return out; }
/* 🟪 칸 도트 → 재료 : 자료 그림 한 장 (왼쪽 위 32 × 32 = 칸 색 · 그 밑 = 둘레 변) · 거리 = 둘레 5 × 5 칸만 보고 (빠르게) · 멀면 변으로 · 뒤에 모양을 바꾸는 부품이 없으면 = 재료 하나 (cp = 자리마다 색 · 색 수 상관없이) · 있으면 (거울 · 칸 · 휘기 …) = 색마다 재료 하나 (모양째 같이 바뀌게 · 많이 쓴 색 10 · 나머지는 가까운 색으로) */
function dotDat(v, near) { const K = window.ShapeKit, key = 'dt' + JSON.stringify([v.px, v.pal, v.w, near ? 1 : 0]); return dat(key, () => { const G = K.dotGeo(v); if (!G.A.length) return null; const nA = G.A.length, W = 64, H = 32 + Math.ceil(nA / W), D = new Float32Array(W * H * 4);
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }, cnt = new Map(); G.M.forEach(c => cnt.set(c, (cnt.get(c) || 0) + 1)); let cs = [...cnt.keys()].sort((a, b) => cnt.get(b) - cnt.get(a)); const all = cs; if (near) cs = cs.slice(0, 10);
  const ix = new Map(all.map(c => { let j = cs.indexOf(c); if (j < 0) { const a = rgb(c); let m = 9; cs.forEach((q, i) => { const b = rgb(q), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < m) { m = d; j = i; } }); } return [c, j]; }));
  G.M.forEach((c, k) => { const [x, y] = k.split(',').map(Number), j = ix.get(c); D.set([...rgb(cs[j]), j + 1], ((y + 16) * W + x + 16) * 4); }); G.A.forEach((q, i) => D.set(q, (32 * W + i) * 4));
  return { D, W, H, f: 'rgba', tb: [nA, G.w / 2, 0, 0], cs }; }); }
function dotItems(g, st, sh, i, split) { const v = st.v, u = g.u, d = dotDat(v, split); if (!d || g.tex.length >= MAXT) return []; const k = g.tex.length, T = `T${k}`, id = st.id || 'i' + i, S = u(Math.max(.1, +v.s || 10)), w = +v.w > 0, ec = /^#[0-9a-f]{6}$/i.test(v.ec) ? v.ec : '#8e3a5e'; g.tex.push({ dat: d });
  g.src += `vec2 DL${k}(vec2 p){return rotIn(p-vec2(${u(v.x || 0)},${u(v.y || 0)}),${u((v.rot || 0) * D2R)})/${S};}
vec4 DC${k}(ivec2 t){t+=16;return t.x<0||t.y<0||t.x>31||t.y>31?vec4(0):texelFetch(${T},t,0);}
vec2 DS${k}(vec2 p){float h=TB[${k}].y,a=9.,ca=9.,b=9.,cb=9.;ivec2 c=ivec2(floor(p));bool in0=DC${k}(c).a>.5;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 t=c+ivec2(x,y);vec2 q=max(max(vec2(t)-p,p-vec2(t)-1.),0.);if(DC${k}(t).a>.5){a=min(a,length(max(q-h,0.)));ca=min(ca,max(q.x,q.y));}else{b=min(b,length(q));cb=min(cb,max(q.x,q.y));}}
return vec2(in0?-h-b:a>0.?a:ca-h,in0?h-cb:h+ca);}
float DA${k}(vec2 p){float r=DS${k}(p).x;if(abs(r)<1.4)return r;float d=1e9;bool s=false;int n=int(TB[${k}].x);for(int j=0;j<4200;j++){if(j>=n)break;vec4 a=texelFetch(${T},ivec2(j%64,32+j/64),0);vec2 q=p-clamp(p,min(a.xy,a.zw),max(a.xy,a.zw));d=min(d,dot(q,q));if((a.w>p.y)!=(a.y>p.y)&&p.x<a.x)s=!s;}d=sqrt(d);return s?-d:d;}\n`;
  const A = g.fn(`return DA${k}(DL${k}(p))*${S};`), hex = c => { const n = parseInt(c.slice(1), 16); return `vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)})`; };
  if (!split) return [{ id, steps: [], F: A, col: d.cs[0], cp: (e, c, q) => `if(${e}*m${q.slice(1)}<1.){vec2 l=DL${k}(${q}),gg=l-.5,ii=floor(gg);float pc=${S}*m${q.slice(1)};vec2 ff=clamp((gg-ii-.5)*pc+.5,0.,1.);vec4 s=vec4(0);for(int b=0;b<2;b++)for(int a=0;a<2;a++){vec4 e4=DC${k}(ivec2(ii)+ivec2(a,b));if(e4.a>.5)s+=vec4(e4.rgb,1.)*max(.0001,(a==1?ff.x:1.-ff.x)*(b==1?ff.y:1.-ff.y));}if(s.a>0.)${c}=s.rgb/s.a;${w ? `${c}=mix(${c},${hex(ec)},clamp(.5+DS${k}(l).y*pc,0.,1.));` : ''}}` }];
  const L = [{ id, steps: [], F: A, col: (w ? ec : d.cs[0]).toLowerCase() }];
  d.cs.forEach((c, j) => { if (!j && !w) return; L.push({ id: id + '_' + (j + 1), steps: [], col: c, F: g.fn(`vec2 l=DL${k}(p);ivec2 c=ivec2(floor(l));float a=9.,b=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 t=c+ivec2(x,y);vec2 q=max(max(vec2(t)-l,l-vec2(t)-1.),0.);float d=length(q);if(int(DC${k}(t).a+.5)==${j + 1})a=min(a,d);else b=min(b,d);}float r=a>0.?min(a,2.):-b;return ${w ? `max(r,DS${k}(l).y)` : 'r'}*${S};`) }); });
  return L; }
function items(g, sh0) { const K = window.ShapeKit, L = [], used = new Set(), sh = Object.assign({}, sh0, { steps: ordSteps(sh0.steps) }); PCTX.c = ctxOf(sh0);
  const FF = it => { if (!it.F) { it.F = chain(g, it.steps, { one: sh.one }); it.colf = g.colf; } return it.F; }, U = A => A.map(FF).filter(Boolean).reduce((a, b) => a ? g.fn(`return min(${a}(p),${b}(p));`) : b, null);
  sh.steps.forEach((st, i) => { if (!st.on) return; const p = K && K.P[st.t]; if (!p) return;
    const SM = (a, b, k) => g.fn(`float a=${a}(p),b=${b}(p),h=max(${k}-abs(a-b),0.)/max(${k},1e-4);return min(a,b)-h*h*${k}*.25;`), PT = it => it.parts || [{ F: it.F, col: it.col }];   // 🫧 말랑 합 · 조각 색 (뒤 것이 위)
    const blobOf = (A, list, k, mc, id) => ({ id, steps: [], F: list.reduce((a, it) => a ? SM(a, FF(it), k) : FF(it), null), col: A.col, colf: A.colf, parts: list.flatMap(PT), mc, W: Math.max(4, (+k || 0) * .5) });
    if (st.t === 'mix') { const v = st.v, A = L.find(it => it.id === v.a); if (!A) return; const Bs = v.b === 'all' ? L.filter(it => it !== A && !it.mu) : L.filter(it => it.id === v.b && it !== A); if (!Bs.length) return;
      const nx = sh.steps.slice(i + 1).find(q => q.on), so = nx && nx.t === 'soft' ? nx.v : { k: 0 }; if (nx && nx.t === 'soft') used.add(nx);   // 🫧 바로 밑 말랑 블록 = 이 섞기에
      const fa = FF(A), fb = U(Bs); if (!fa || !fb) return; const k = g.u(Math.max(0, so.k || 0)), keep = v.keep || 'all', vis = v.vis !== 0, sm = so.k > 0, solid = !A.mu && !Bs.some(b => b.mu); let N;
      if (vis && sm && solid) {   // 👁 켬 + 말랑 = 보이는 둘이 한 덩어리 (도련 12-25 '스샷 3 → 4 는 안 돼') · 남길 곳 = 어느 색이 위
        if (keep === 'in') { const I = g.fn(`float a=${fa}(p),b=${fb}(p),h=max(${k}-abs(a-b),0.)/max(${k},1e-4);return max(a,b)+h*h*${k}*.25;`); N = { id: A.id, steps: [], F: fb, col: A.col, parts: [...Bs.flatMap(PT), { F: I, col: A.col }], mc: so.mc, W: Math.max(4, so.k * .5) }; }
        else N = blobOf(A, keep === 'out' ? [A, ...Bs] : [...Bs, A], k, so.mc, A.id);
        [A, ...Bs].forEach(it => L.splice(L.indexOf(it), 1)); L.push(N); return; }
      const F = keep === 'all' ? fa : g.fn(`float a=${fa}(p),b=${keep === 'in' ? '' : '-'}${fb}(p),h=max(${k}-abs(a-b),0.)/max(${k},1e-4);return max(a,b)+h*h*${k}*.25;`);   // 👁 끔 = 자른 가장자리가 말랑
      N = { id: A.id, steps: [{ t: '_F', fn: F, on: true }], F, colf: A.colf, col: A.col, mu: A.mu, cp: A.cp };
      [A, ...(!vis ? Bs : [])].forEach(it => L.splice(L.indexOf(it), 1)); L.push(N); return; }
    if (st.t === 'blend') { const A = L.find(it => it.id === st.v.a), B = L.find(it => it.id === st.v.b); if (!A || !B || A.mu || B.mu) return; const fa = FF(A), fb = FF(B); if (!fa || !fb) return;   // 🔀 색 섞기 = A → B 사이 장 (모양 · 색이 조금씩)
      const n = Math.max(1, Math.min(20, Math.round(+st.v.n || 1))), rgb = c => { const x = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return [x >> 16 & 255, x >> 8 & 255, x & 255]; }, ca = rgb(A.col), cb = rgb(B.col), at = Math.max(L.indexOf(A), L.indexOf(B)), M = [], va = (sh.steps.find(q => q.id === st.v.a) || { v: {} }).v, vb = (sh.steps.find(q => q.id === st.v.b) || { v: {} }).v, dx = (vb.x || 0) - (va.x || 0), dy = (vb.y || 0) - (va.y || 0);   // 가운데도 A → B 로 옮겨 가며 (떨어진 모양도 이어져요)
      /* 🔁 사이 장 = 반복문 하나 (도련 12-26 '예시보기 때 버벅') · 장 수 · 자리 · 색은 값 (U) 이라 바꿔도 셰이더를 다시 안 만들어요 · 그리는 차례 = 아래 모양에 가까운 장부터 */
      const rv = L.indexOf(A) > L.indexOf(B), N = g.u(n), D = `vec2(${g.u(dx)},${g.u(dy)})`, T = rv ? `float(N+1-k)/float(N+1)` : `float(k)/float(N+1)`;
      const F = g.fn(`int N=int(${N});float m=1e9;for(int k=1;k<=20;k++){if(k>N)break;float t=float(k)/float(N+1);m=min(m,mix(${fa}(p-${D}*t),${fb}(p+${D}*(1.-t)),t));}return m;`);
      const C = (e, c, q) => `float ${e}=1e9;vec3 ${c}=vec3(0);{int N=int(${N});for(int k=1;k<=20;k++){if(k>N)break;float t=${T};float ek=mix(${fa}(${q}-${D}*t),${fb}(${q}+${D}*(1.-t)),t);if(ek<=0.||(${e}>0.&&ek<${e})){${e}=ek;${c}=mix(vec3(${g.u(ca[0] / 255)},${g.u(ca[1] / 255)},${g.u(ca[2] / 255)}),vec3(${g.u(cb[0] / 255)},${g.u(cb[1] / 255)},${g.u(cb[2] / 255)}),t);}}}`;
      const mid = '#' + ca.map((v, j) => Math.round(v + (cb[j] - v) * .5).toString(16).padStart(2, '0')).join('');
      L.splice(at, 0, { id: 'bl' + i, steps: [], F, col: mid, bl: { F, C } }); return; }
    if (st.t === 'soft') { if (used.has(st)) return; const S = L.filter(it => !it.mu); if (S.length < 2) return;   // 🫧 섞기 없이 말랑 = 위 모양 모두 한 덩어리 (도련 12-25 '사용자는 그냥 쓸 뿐')
      const N = blobOf(S[S.length - 1], S, g.u(Math.max(0, st.v.k || 0)), st.v.mc, S[0].id); S.forEach(it => L.splice(L.indexOf(it), 1)); L.push(N); return; }
    if (p.meta) return;
    if (st.t === 'curve' && Array.isArray(st.v.ps)) { L.push(...crvItems(g, st, sh, i, FF)); return; }   // 〰 곡선 블록 (길마다 면 · 선 · 굵기 · 투명도 · 점선 · 선 끝 · 그라데이션 · 그룹 합치기 · 빼기 · 겹친 곳)
    if (st.t === 'dots') { L.push(...dotItems(g, st, sh, i, sh.steps.slice(i + 1).some(q => { const w = q.on && K.P[q.t]; return w && !w.meta && !w.prim && w.cat !== '무늬' && q.t !== 'mix'; }))); return; }   // 🟪 칸 도트
    if (PRIM.has(st.t) || PATP.has(st.t)) { if (p.cat === '무늬' && st.v.c) L.push({ id: st.id || 'i' + i, steps: [{ t: 'fill', on: true, v: { m: 0 } }, Object.assign({}, st, { v: Object.assign({}, st.v, { mode: '∩ 겹친 곳' }) })], col: st.v.c, mu: 1 }); else L.push({ id: st.id || 'i' + i, steps: [st], col: st.v.col || sh.c }); return; }
    if (isMu(st)) { L.push({ id: st.id || 'i' + i, steps: [{ t: 'fill', on: true, v: { m: 0 } }, st], col: st.v.c, mu: 1 }); return; }   // 🔲 무늬 = 종이 가득부터
    L.forEach(it => { if (!it.F) it.steps.push(st); else { it.steps = [{ t: '_F', fn: it.F, on: true }, st]; it.F = null; it.cp = null; } }); });   // 바꾸기 · 칸 · 색 = 놓인 재료 모두에
  L.forEach(FF); return L.filter(it => it.F); }
function shapeProg(g, sh, pre, out) { sh = dotW(sh); const L = items(g, sh); if (!L.length) return '';
  if (L.length === 1 && !L[0].parts && !(L[0].a < 1) && !L[0].gr && !L[0].cp) { g.colf = L[0].colf; return shapeProg0(g, Object.assign({}, sh, { _F: L[0].F, c: L[0].col }), pre, out); }   // 재료 하나 = 예전 그대로 (그라데이션 · 펄 · 색 차례)
  const u = g.u, hex = c => { const n = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return `vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)})`; };
  const all = L.map(it => it.F).reduce((a, b) => a ? g.fn(`return min(${a}(p),${b}(p));`) : b, null);
  const C = q => { let b = ''; L.forEach((it, i) => { const e = `e${q}_${i}`, c = `k${q}_${i}`; if (it.bl && it.bl.F === it.F) { b += it.bl.C(e, c, `q${q}`); return; } b += `float ${e}=${it.F}(q${q});vec3 ${c};`; if (it.cp) { b += `${c}=${hex(it.col)};` + it.cp(e, c, `q${q}`); return; }   // 🔁 색 섞기 = 장마다 거리 · 색을 한 번에
      if (it.parts) { const W = u(it.W || 6); b += `{float m=1e9;${it.parts.map((pt, j) => `float p${j}=${pt.F}(q${q});m=min(m,p${j});`).join('')}` + (it.mc === 'soft' ? `vec3 s=vec3(0);float ws=0.;${it.parts.map((pt, j) => `{float w=exp(-(p${j}-m)/${W});s+=${hex(pt.col)}*w;ws+=w;}`).join('')}${c}=s/ws;}`   // 부드럽게 = 가까운 색끼리 섞여요
        : `${c}=${hex(it.parts[0].col)};float pb=p0;${it.parts.slice(1).map((pt, j) => `if(p${j + 1}<=0.||(pb>0.&&p${j + 1}<pb)){pb=p${j + 1};${c}=${hex(pt.col)};}`).join('')}}`); }   // 또렷하게 = 뒤 것이 위 · 틈 = 가까운 색
      else if (it.colf && sh.cols && sh.cols.length > 1 && it.col === sh.c) b += `{float ci=${it.colf}(q${q},${u(sh.cols.length)});${c}=${sh.cols.map((cc, j) => j < sh.cols.length - 1 ? `ci<${j}.5?${hex(cc)}:` : hex(cc)).join('')};}`;   // 🎨 칸마다 색 = 모양 색 부품에 (부품 색은 그대로 · 12-25)
      else if (it.gr) { const G = it.gr, dx = G.p1[0] - G.p0[0], dy = G.p1[1] - G.p0[1], dd = Math.max(1e-4, dx * dx + dy * dy); b += `${c}=mix(${hex(it.col)},${hex(G.c2)},clamp(dot(q${q}-vec2(${u(G.p0[0])},${u(G.p0[1])}),vec2(${u(dx)},${u(dy)}))/${u(dd)},0.,1.));`; }   // 🌈 곡선 블록 길 그라데이션
      else b += `${c}=${hex(it.col)};`; });
    const gm = (it, c) => it.cp ? `(distance(${c},${hex(sh.c)})<.004?1.:0.)` : (it.parts ? it.parts.every(pt => pt.col === sh.c) : (!it.gr && !it.bl && it.col === sh.c)) ? '1.' : '0.';   /* 🌈 그라데이션 = 모양 색 재료에만 (흰 글자처럼 따로 색 준 재료는 그 색 그대로 · 도련 12-26) */
    b += `vec3 c${q}=k${q}_0;float eb${q}=e${q}_0,a${q}=${u(L[0].a == null ? 1 : L[0].a)},gm${q}=${gm(L[0], `k${q}_0`)};` + L.slice(1).map((it, i) => `if(e${q}_${i + 1}<=0.||(eb${q}>0.&&e${q}_${i + 1}<eb${q})){eb${q}=e${q}_${i + 1};c${q}=k${q}_${i + 1};a${q}=${u(it.a == null ? 1 : it.a)};gm${q}=${gm(it, `k${q}_${i + 1}`)};}`).join(''); return b; };   // a = 투명도 (〰 곡선 블록)   // 뒤에 놓인 것이 위 · 밖 = 가까운 것
  return shapeProg0(g, Object.assign({}, sh, { _F: all, _C: C }), pre, out); }
/* 🟪 도트 (도련 12-30 '모양을 픽셀아트처럼 · 다른 기능과도 다 호환') : sh.dot = 한 칸 크기 (모양 칸) = 다 쌓은 결과를 종이 모눈의 칸 가운데에서만 재요 → 말랑 · 무늬 · 글자 · 그라데이션 · 그림자 … 무엇이든 그대로 각지게
   - 모눈 = 종이에 고정 (모양을 돌려도 칸은 똑바로 · 레이어끼리 칸이 맞아요) · 모양 자리 = 가까운 모눈 줄로 · 칠 = 안 · 밖만 (puth) · 선 = 안쪽으로 온칸 */
const dotOf = sh => +sh.dot >= 1 ? Math.min(60, +sh.dot) : 0;
const dotW = sh => { const D = dotOf(sh), K = window.ShapeKit; if (!D || !K) return sh; return Object.assign({}, sh, { steps: (sh.steps || []).map(st => { const v = {}; (K.P[st.t] ? K.fOf(st) : []).forEach(([k, n]) => { if (/굵기|두께/.test(n) && +st.v[k] > 0 && +st.v[k] < D) v[k] = D; }); return Object.keys(v).length ? Object.assign({}, st, { v: Object.assign({}, st.v, v) }) : st; }) }); };   // 〰 가는 선 = 적어도 한 칸 (칸 사이에서 사라지지 않게)
/* ✂ 도트의 흰 테두리 = 다 그린 그림 둘레에 둥글게 (그림판 씰 칼선과 같은 셈) */
const dotCut = x => !!(x.E && x.L.some(A => A.some(sh => dotOf(sh))));
function cutPut(c, r, col) { const W = c.width, H = c.height, sil = document.createElement('canvas'); sil.width = W; sil.height = H; let x = sil.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H);
  const o = document.createElement('canvas'); o.width = W; o.height = H; x = o.getContext('2d'); const n = Math.min(120, Math.max(32, Math.ceil(r * 2))); for (let a = 0; a < n; a++) { const g = a / n * TAU; for (const q of [r, r * .6]) x.drawImage(sil, Math.cos(g) * q, Math.sin(g) * q); } x.drawImage(c, 0, 0); return o; }
function shapeProg0(g, sh, pre, out) {   // → main 본문 한 덩어리 (색칠 차례대로) · out 을 주면 { pre 거리 셈 · ds 거리 이름들 · draw 칠 } 로 나눠요 (스티커 한 장 = 셰이더 하나)
  PCTX.c = ctxOf(sh); const u = g.u, K = window.ShapeKit, pcs = !sh._F && K && K.pcs ? K.pcs(sh.steps) : null, sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, r = (sh.r || 0) * D2R;
  const D = dotOf(sh), DS = D ? u(D) : '', snap = v => D ? Math.round((v || 0) / D) * D : v || 0;   // 🟪 도트
  const Q = `vec2 x${pre}=${D ? `(floor(px/K/${DS})+.504)*${DS}` : 'px/K'}-vec2(${u(snap(sh.ox))},${u(snap(sh.oy))});vec2 q${pre}=vec2(x${pre}.x*${u(Math.cos(r))}+x${pre}.y*${u(Math.sin(r))},-x${pre}.x*${u(Math.sin(r))}+x${pre}.y*${u(Math.cos(r))})/vec2(${u(sx)},${u(sy)});float m${pre}=${u(Math.min(sx, sy))}*K;`;
  const hex = c => { const n = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return `vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)})`; };
  const toPx = q => [q[0] * sx, q[1] * sy];   // 모양 좌표 → (돌리기 전) 화면 단위 · 그라데이션 손잡이 = 모양 좌표
  let b = Q; const op = sh.op != null && sh.op < 1 ? u(sh.op) : '1.';
  let dr = ''; const fin = ds => { if (D) { dr = dr.replace(/put\(/g, 'puth('); } if (out) { out.pre = b; out.ds = ds; out.draw = dr; } return b + dr; };
  if (pcs) { const ds = [], CL = sh.cols && sh.cols.length ? sh.cols : [sh.c]; pcs.forEach((pc, i) => { const F = chain(g, sh.steps, { pc, one: sh.one }); if (!F) return; const d = `d${pre}_${i}`; b += `float ${d}=${F}(q${pre})*m${pre};`; ds.push(d); dr += `put(${d},${hex(CL[Math.min(pc, CL.length - 1)])},${op});`; });   // 🎨 조각 색 = 색마다 따로 차례로 (⚡ 패턴 · shapekit pcs)
    return fin(ds); }
  const F = sh._F || chain(g, sh.steps, { one: sh.one }); if (!F) return ''; const cf = !sh._C && sh.cols && sh.cols.length > 1 ? g.colf : null;
  if (sh.sd) { const a = (sh.sa == null ? 45 : sh.sa) * D2R; dr += `put(${F}(q${pre}-vec2(${u(Math.cos(a) * sh.sd)},${u(Math.sin(a) * sh.sd)}))*m${pre},${hex(dark(sh.c))},.45);`; }
  const fl = sh.fl || 'fill', gr = cf ? null : sh.gr;   /* 🌈 그라데이션 = 재료 여럿 · 🫧 말랑 덩어리에도 (도련 12-26 '점 그라데이션이 안 먹혀') */ let col = hex(sh.c); if (sh._C) { b += sh._C(pre); col = `c${pre}`; }   // 🧩 재료 여럿 = 자리마다 그 재료 색
  if (gr && gr.k === 'lin') { const A = gr.a, B = gr.b; col = `gl(q${pre},vec2(${u(A[0])},${u(A[1])}),vec2(${u(B[0])},${u(B[1])}),${u(gr.mid == null ? .5 : gr.mid)},${hex(sh.c)},${hex(gr.c2)})`; }
  else if (gr && gr.k === 'rad') { const Rr = Math.max(gr.r, (gr.fr || 0) + 1); col = `gr(q${pre},vec2(${u(gr.c[0])},${u(gr.c[1])}),${u(Rr)},vec2(${u(gr.f[0])},${u(gr.f[1])}),${u(Math.min(gr.fr || 0, gr.r * .9))},${u(gr.mid == null ? .5 : gr.mid)},${hex(sh.c)},${hex(gr.c2)})`; }
  else if (gr && gr.k === 'free') { const pts = gr.pts.slice(0, 8); const W = pts.map(o => `iw((q${pre}-vec2(${u(o.p[0])},${u(o.p[1])}))*m${pre})`); col = `(${pts.map((o, i) => `${hex(o.c)}*${W[i]}`).join('+')})/(${W.join('+')})`; }
  if (gr && sh._C) col = `mix(c${pre},${col},gm${pre})`;
  if (cf) { b += `WS=0.;float d${pre}=${F}(q${pre})*m${pre};float ci${pre}=${cf}(q${pre},${sh.cols.length}.);`;   // 🎨 칸마다 색 (패턴 색 차례)
    col = sh.cols.map((c2, i) => [c2, i]).reduceRight((e, [c2, i]) => e ? `(ci${pre}<${i}.5?${hex(c2)}:${e})` : hex(c2), ''); }
  else if (!sh._C && (sh.pg || sh.ps)) {   // ✨ 펄 = 칠을 알갱이로 (그림판 grPearlCv 와 같은 셈 · 픽셀마다 조금 비껴 집고 두 색 중 하나를 확률로 · 흰 반짝이)
    const bx = boxOf(sh), J = u((sh.pg || 0) * .22 * Math.min(bx.w, bx.h)), pg = u(sh.pg || 0), hp = D ? `(floor(px/K/${DS})+900.)` : `floor(px)`;
    b += `vec2 pj${pre}=q${pre}+(vec2(hsh(${hp},1.),hsh(${hp},2.))-.5)*${J};vec3 pc${pre};`;
    if (!gr) b += `pc${pre}=${hex(sh.c)};{float v=(hsh(${hp},1.)-.5)*${pg}*.5;pc${pre}=v>0.?pc${pre}+(1.-pc${pre})*v:pc${pre}*(1.+v);}`;
    else if (gr.k === 'free') b += `pc${pre}=${col.split(`q${pre}`).join(`pj${pre}`)};`;
    else { const M = u(gr.mid == null ? .5 : gr.mid), c1 = hex(sh.c), c2 = hex(gr.c2 || '#ffffff');
      b += gr.k === 'lin' ? `vec2 gv${pre}=vec2(${u(gr.b[0] - gr.a[0])},${u(gr.b[1] - gr.a[1])});float t${pre}=clamp(dot(pj${pre}-vec2(${u(gr.a[0])},${u(gr.a[1])}),gv${pre})/max(dot(gv${pre},gv${pre}),1e-6),0.,1.);`
        : `float t${pre}=clamp(length(pj${pre}-vec2(${u(gr.f[0])},${u(gr.f[1])}))/max(1.,${u(gr.r)}),0.,1.);`;
      b += `{float M=${M},t=t${pre};vec3 A=${c1},B=${c2},sm=g3(t,M,A,B);float w=clamp(((t<M?t/M*.5:.5+(t-M)/(1.-M)*.5)-.2)/.65,0.,1.);w=w*w*(3.-2.*w);vec3 d=hsh(${hp}*vec2(3.1,1.7),4.)<w?B:A;pc${pre}=sm+(d-sm)*${pg};}`; }
    if (sh.ps) b += `if(hsh(${hp},3.)>1.-${u(sh.ps)}*.1)pc${pre}=vec3(1);`;
    col = `pc${pre}`; }
  const d = `d${pre}`; if (!cf) b += `float ${d}=${F}(q${pre})*m${pre};`;
  if (fl !== 'line') dr += `put(${d},${col},${op}${sh._C ? `*a${pre}` : ''});`;
  if (fl !== 'fill' && D) { const W = `${u(Math.max(1, Math.round((sh.lw || 2) / D)) * D / 2)}*K`; dr += `put(abs(${d}+${W}-.05)-${W},${hex(sh.lc || dark(sh.c))},${op});`; }   // 🟪 도트 선 = 안쪽으로 온칸
  else if (fl !== 'fill') dr += `put(abs(${d})-max(.5,${u(sh.lw || 2)}*K)/2.,${hex(sh.lc || dark(sh.c))},${op});`;
  if (sh.gl) dr += `put((max(${F}(q${pre}),-${F}(q${pre}-vec2(0.,${u(sh.gl)})))+${u(sh.gl * .12)})*m${pre},vec3(1),.55);`;
  return fin([d]); }
const BOX = new Map();
function boxOf(sh) { const K = window.ShapeKit, key = JSON.stringify(sh.steps); if (BOX.has(key)) return BOX.get(key); const F = K && K.compile(JSON.parse(key)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  if (F) for (let y = -320; y <= 320; y += 4) for (let x = -320; x <= 320; x += 4) if (F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const b = x0 < x1 ? { w: x1 - x0, h: y1 - y0 } : { w: 100, h: 100 }; BOX.set(key, b); if (BOX.size > 60) BOX.delete(BOX.keys().next().value); return b; }
const dark = h => { const n = parseInt(String(h || '#888888').slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };
const STYLE = `vec4 C;
void put(float d,vec3 c,float al){float a=clamp(.5-d,0.,1.)*al;C=vec4(c*a,a)+C*(1.-a);}
void puth(float d,vec3 c,float al){if(d<=.02)C=vec4(c*al,al)+C*(1.-al);}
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
function prog(src) { if (PROG.has(src)) return PROG.get(src); const t0 = performance.now(), r = prog0(src); ST.comp++; ST.compMs += performance.now() - t0; return r; }   // 🌡 셰이더 준비 = 횟수 · 시간 (버벅 기록)
function prog0(src) { const g0 = gl0(); if (!g0) return null; const gl = g0.gl;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('⚡ 모양 셰이더', gl.getShaderInfoLog(x)); return null; } return x; };
  const v = sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'), f = sh(gl.FRAGMENT_SHADER, src); if (!v || !f) { PROG.set(src, null); return null; }
  const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { PROG.set(src, null); return null; }
  const o = { p, U: gl.getUniformLocation(p, 'U'), R: gl.getUniformLocation(p, 'R'), Z: gl.getUniformLocation(p, 'Z'), TB: gl.getUniformLocation(p, 'TB'), T: [0, 1, 2, 3, 4, 5].map(i => gl.getUniformLocation(p, 'T' + i)) }; PROG.set(src, o); if (PROG.size > 60) PROG.delete(PROG.keys().next().value); return o; }
/* 재료 그림 (점 부품) = js/shapekit.js 의 같은 거리 식 · 모양 좌표 · 칸 h (성기게 = 끄는 동안) */
let fineQ = new Map(), fineT = 0;
function bake(st, fine) { const key = JSON.stringify([st.t, st.v, st.c || 0]); if (TEXC.has(key + '|1')) return TEXC.get(key + '|1');
  if (fine) { const c = bake1(st, false); TEXC.set(key + '|1', c); return c; }   // 📔 다이어리 = 처음부터 곱게
  if (!TEXC.has(key + '|0')) { TEXC.set(key + '|0', bake1(st, true)); if (TEXC.size > 60) TEXC.delete(TEXC.keys().next().value); }
  fineQ.set(key, st); clearTimeout(fineT); fineT = setTimeout(() => { fineQ.forEach((s2, k) => { TEXC.set(k + '|1', bake1(s2, false)); }); fineQ.clear(); if (window.GlShape.onFine) GlShape.onFine(); }, 220);   // 끄는 동안 = 성기게 · 멈추면 곱게
  return TEXC.get(key + '|0'); }
const ST = { comp: 0, compMs: 0, bake: 0, bakeMs: 0 };   // 🌡 버벅 기록이 읽는 셈 (셰이더 준비 · 재료 그림 횟수와 시간 · js/padpaint.js gsLag)
function bake1(st, rough) { const t0 = performance.now(), r = bake2(st, rough); ST.bake++; ST.bakeMs += performance.now() - t0; return r; }
function bake2(st, rough) { const K = window.ShapeKit; if (st.c) setCtx(st.c); const F = K.P[st.t].fn(st.v); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = 4;
  for (let y = -320; y <= 320; y += S) for (let x = -320; x <= 320; x += S) if (F(x, y) < S * 1.5) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x0 > x1) { x0 = y0 = -1; x1 = y1 = 1; } x0 -= 8; y0 -= 8; x1 += 8; y1 += 8;
  let h = rough ? 1.6 : .6; const MX = 600; h = Math.max(h, (x1 - x0) / MX, (y1 - y0) / MX);
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, D = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = F(x0 + i * h, y0 + j * h);
  return { D, nx, ny, b: [x0, y0, x0 + (nx - 1) * h, y0 + (ny - 1) * h], tex: null, gen: null }; }
const NDT = new Map(); function ndTex(v) { const g0 = gl0(), gl = g0.gl, o = NodeFx.shape(v); if (!o) return null; let c = NDT.get(o.key); if (c && c.gen === g0) { NDT.delete(o.key); NDT.set(o.key, c); return c.tex; } c = { tex: texOf({ D: o.D, nx: o.z, ny: o.z }), gen: g0 }; NDT.set(o.key, c); if (NDT.size > 70) { const k = NDT.keys().next().value, q = NDT.get(k); if (q.gen === g0) gl.deleteTexture(q.tex); NDT.delete(k); } return c.tex; }
function segTex(c) { const g0 = gl0(), gl = g0.gl; if (c.tex && c.gen === g0) return c.tex; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, c.W, c.H, 0, gl.RGBA, gl.FLOAT, c.D); c.tex = t; c.gen = g0; return t; }
function texOf(c) { const g0 = gl0(), gl = g0.gl; if (c.tex && c.gen === g0) return c.tex; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, c.nx, c.ny, 0, gl.RED, gl.FLOAT, c.D); c.tex = t; c.gen = g0; return t; }
/* 한 번 그리기 = 모양 하나 (+ 🔀 섞기 = 앞 모양 → 이 모양 사이 장들 먼저) */
function build(sh, prev, edge) { const g = Gen(); let body = ''; PCTX.c = ctxOf(sh);
  if (edge) { const L = items(g, sh).filter(it => !it.mu), F = L.map(it => it.F).reduce((a, b) => a ? g.fn(`return min(${a}(p),${b}(p));`) : b, null); if (!F) return null; const sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, r = (sh.r || 0) * D2R, u = g.u, n = parseInt(String(edge.c || '#ffffff').slice(1), 16) || 0;   // ✂ 흰 테두리 (칼선) = 모양 둘레를 r 만큼 넓혀 한 색
    body = `vec2 xe=px/K-vec2(${u(sh.ox || 0)},${u(sh.oy || 0)});vec2 qe=vec2(xe.x*${u(Math.cos(r))}+xe.y*${u(Math.sin(r))},-xe.x*${u(Math.sin(r))}+xe.y*${u(Math.cos(r))})/vec2(${u(sx)},${u(sy)});put(${F}(qe)*${u(Math.min(sx, sy))}*K-${u(edge.r)}*Z.z,vec3(${u((n >> 16 & 255) / 255)},${u((n >> 8 & 255) / 255)},${u((n & 255) / 255)}),1.);`;
    return { src: HEAD + g.src + STYLE + `void main(){vec2 pp=Z.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Z.z;float K=Z.w*Z.z;vec2 px=pp*Z.z;C=vec4(0);${body}o=C;}`, vals: g.vals, tex: g.tex }; }
  body += shapeProg(g, sh, 's');
  if (!body) return null;
  const src = HEAD + g.src + STYLE + `void main(){vec2 pp=Z.xy+vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/Z.z;float K=Z.w*Z.z;vec2 px=pp*Z.z;C=vec4(0);${body}o=C;}`;
  return { src, vals: g.vals, tex: g.tex }; }
function draw(o, Z, fine) { const g0 = gl0(), gl = g0.gl, P = prog(o.src); if (!P) return false; gl.useProgram(P.p); if (o.vals.length > MAXU * 4) console.warn('⚡ 모양 값이 너무 많아요', o.vals.length);
  const U = new Float32Array(MAXU * 4); U.set(o.vals.slice(0, MAXU * 4)); gl.uniform4fv(P.U, U); gl.uniform2f(P.R, g0.cv.width, g0.cv.height); gl.uniform4f(P.Z, Z[0], Z[1], Z[2], Z[3]);
  const TB = new Float32Array(MAXT * 4); o.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); if (t.dat) { gl.bindTexture(gl.TEXTURE_2D, datTex(t.dat)); TB.set(t.dat.tb, i * 4); } else if (t.seg) { const c = segData(t.st); gl.bindTexture(gl.TEXTURE_2D, segTex(c)); TB.set([c.n, c.cl, c.W, 0], i * 4); } else if (t.nd) gl.bindTexture(gl.TEXTURE_2D, ndTex(t.st.v)); else { const c = bake(t.st, fine); gl.bindTexture(gl.TEXTURE_2D, texOf(c)); TB.set(c.b, i * 4); } gl.uniform1i(P.T[i], i); });
  for (let i = o.tex.length; i < MAXT; i++) gl.uniform1i(P.T[i], i); gl.uniform4fv(P.TB, TB);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; }
function ready(W, H) { const g0 = gl0(); if (!g0) return null; const gl = g0.gl; if (g0.cv.width !== W || g0.cv.height !== H) { g0.cv.width = W; g0.cv.height = H; }
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (!g0.vb) { g0.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g0.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, g0.vb);
  return g0; }
const hasPrim = sh => sh && (sh.steps || []).some(s => s.on && (PRIM.has(s.t) || PATP.has(s.t) || isMu(s)));   // 🔲 무늬만 있어도 (종이 가득)
/* 🖼 레이어 그림 : list = [sh, …] (차례대로 겹쳐요) · u = 종이 px / 모양 칸 · R = { x, y, s } 화면 칸 (종이 px 자리 · 배율 · 없으면 종이 그대로) · PW · PH = 종이 */
function paint(ctx, W, H, list, u, R, PW, PH) { const g0 = ready(W, H); if (!g0) return false; R = R || { x: 0, y: 0, s: 1 }; PW = PW || W; PH = PH || H; Object.assign(PCTX, { W: PW, H: PH, u, src: window.GlShape.src || null });
  const Z = [R.x - PW / 2, R.y - PH / 2, R.s, u]; let prev = null, ok = true;
  for (const sh of list) { if (!hasPrim(sh)) continue; const o = build(sh, prev); if (o && !draw(o, Z)) ok = false; prev = sh; }
  ctx.drawImage(g0.cv, 0, 0); return ok; }
/* 🗂 작은 그림 (목록 · 💠 어떤 모양) = 레시피 좌표 상자 box 에 맞춰 */
function thumb(sh, n, b) { if (!hasPrim(sh)) return ''; b = b || { cx: 0, cy: 0, w: 100, h: 100 }; const S = n / Math.max(b.w, b.h, 1) * .84;
  const c = Object.assign({}, sh, { ox: 0, oy: 0, r: 0, sx: 1, sy: 1 }), g0 = ready(n, n); if (!g0) return ''; const o = build(c, null); if (!o || !draw(o, [b.cx - n / 2 / S, b.cy - n / 2 / S, S, 1])) return '';
  return g0.cv.toDataURL('image/png'); }
/* 🗂 스티커 한 장 = 셰이더 하나 (도련 12-23 '준비시간 줄이기' 1단계) : 모양마다 · 테두리마다 따로 준비하던 것을 한 번에 · 거리는 한 번만 재고 테두리 = 모든 거리의 min */
const COLV = (g, c) => { const n = parseInt(String(c || '#ffffff').slice(1), 16) || 0; return `vec3(${g.u((n >> 16 & 255) / 255)},${g.u((n >> 8 & 255) / 255)},${g.u((n & 255) / 255)})`; };
const xCtx = x => Object.assign(PCTX, { W: x.W, H: x.H, u: x.u });   // 📔 스티커 = 그 종이
function sticker(x) { xCtx(x); if (dotCut(x)) return null; const g = Gen(); let pre = '', dr = ''; const ds = [];
  x.L.forEach((A, li) => { A.forEach((sh, si) => { if (!hasPrim(sh)) return; const o = {}; shapeProg(g, sh, `s${li}_${si}`, o); if (!o.pre) return; pre += o.pre; ds.push(...o.ds);
    dr += o.draw; }); });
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
const MIXB = new Set(['mix', 'soft', 'blend']);   // 🔗 합치기 블록 (그리지 않지만 모양을 바꿔요)
const NDK = { nd: 'shp', ndp: 'pat', ndm: 'mod' };
function grow(o) { const K = window.ShapeKit, sh = Object.assign({}, DEFS, o, { gpu: 1 }); delete sh.s;
  sh.steps = (Array.isArray(o.s) ? o.s : []).slice(0, 60).filter(q => q && K.P[q.t] && (PRIM.has(q.t) || OPS.has(q.t) || PATP.has(q.t) || PATT.has(q.t) || PATO.has(q.t) || PATC.has(q.t) || MIXB.has(q.t))).map(q => { const st = { t: q.t, on: q.o !== 0, ...(/^[\w-]{1,24}$/.test(q.i || '') ? { id: q.i } : {}), v: Object.assign(JSON.parse(JSON.stringify(K.P[q.t].d)), q.v && typeof q.v === 'object' ? q.v : {}) }; if (NDK[q.t]) { delete st.v._t; st.v.nd = window.NodeFx ? NodeFx.clean(st.v.nd) : null; if (!st.v.nd || st.v.nd.kd !== NDK[q.t]) st.on = false; } const ak = q.k && K.akClean ? K.akClean(q.t, q.k, st.v) : null; if (ak) st.ak = ak; return st; });   // ◆ 값 움직이기 = 아는 값 · 숫자만
  if (sh.ts != null) sh.ts = K.tsOf(sh); if (sh.dot != null) { sh.dot = dotOf(sh); if (!sh.dot) delete sh.dot; }
  if (typeof sh.c !== 'string' || !/^#[0-9a-f]{6}$/i.test(sh.c)) sh.c = '#ff8fc2'; if (sh.cols != null) sh.cols = Array.isArray(sh.cols) ? sh.cols.filter(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8) : null; if (sh.cols && !sh.cols.length) sh.cols = null; delete sh.one; return sh; }
function parse(u) { const t = decodeURIComponent(String(u).slice(String(u).indexOf(',') + 1)), root = t.slice(0, t.indexOf('>') + 1), A = k => (new RegExp(`\\s${k}="([^"]*)"`).exec(root) || [])[1];
  const vb = String(A('viewBox') || '').trim().split(/\s+/).map(Number), w = +A('width'), h = +A('height'); if (vb.length !== 4 || vb.some(v => !isFinite(v)) || !(w > 0 && h > 0)) return null;
  let J; try { J = JSON.parse(String(A('data-gs') || '').replace(/`/g, '"')); } catch (e) { return null; } if (!J || !Array.isArray(J.L)) return null;
  const L = J.L.slice(0, 12).map(A2 => (Array.isArray(A2) ? A2 : []).slice(0, 80).map(grow));
  const E = J.E && +J.E.r > 0 ? { r: Math.min(60, +J.E.r), c: /^#[0-9a-f]{6}$/i.test(J.E.c) ? J.E.c : '#ffffff' } : null;
  const S = {}; if (J.S && typeof J.S === 'object') Object.keys(J.S).slice(0, 24).forEach(k => { const o = J.S[k]; if (o && typeof o === 'object' && /^[\w-]{1,24}$/.test(k)) { const q = grow(o); q.steps = q.steps.filter(st => PRIM.has(st.t) || OPS.has(st.t)); S[k] = q; } });   // 💠 조각 모양 (⚡ 패턴이 가져다 써요 · 모양 부품만)
  return { vb, w: Math.min(4096, Math.round(w)), h: Math.min(4096, Math.round(h)), u: +J.u || 3, W: +J.W || 900, H: +J.H || 1269, E, L, S }; }
async function picA(u) { const x = parse(u); if (!x) return null; const S = x.w / x.vb[2], Z = [x.vb[0] - x.W / 2, x.vb[1] - x.H / 2, S, x.u];
  const one = sticker(x); if (one) await progA(one.src);   // 준비는 맡겨 두고 (다른 스티커도 같이) · 다 되면 그려요
  const g0 = ready(x.w, x.h); if (!g0) return null;
  if (one) draw(one, Z, true);
  else { if (x.E && !dotCut(x)) x.L.forEach(A => A.forEach(sh => { if (!hasPrim(sh)) return; const o = build(sh, null, x.E); if (o) draw(o, Z, true); }));   // 큰 스티커 = 예전처럼 모양마다
    x.L.forEach(A => { let prev = null; A.forEach(sh => { if (!hasPrim(sh)) return; const o = build(sh, prev); if (o) draw(o, Z, true); prev = sh; }); }); }
  const c = document.createElement('canvas'); c.width = x.w; c.height = x.h; c.getContext('2d').drawImage(g0.cv, 0, 0); return dotCut(x) ? cutPut(c, x.E.r * S, x.E.c) : c; }
/* ◆ 움직이는 모양 스티커 : anim (u) = 한 바퀴 초 (안 움직이면 0) · frame (u, t, c) = 그 때 그림을 캔버스 c 에 (처음 한 번 준비 · 그다음은 값만) */
const FRX = new Map();
function frX(u) { if (FRX.has(u)) return FRX.get(u); const x = parse(u), K = window.ShapeKit; let o = null; if (x && K && K.atT) { const A = [].concat(...x.L).filter(sh => K.anim(sh)); if (A.length) o = { x, sec: Math.max(...A.map(K.tsOf)) }; } FRX.set(u, o); if (FRX.size > 30) FRX.delete(FRX.keys().next().value); return o; }
const anim = u => { const o = frX(u); return o ? o.sec : 0; };
async function frame(u, t, c) { const o = frX(u); if (!o) return null; const K = window.ShapeKit, x0 = o.x, sec = o.sec, x = Object.assign({}, x0, { L: x0.L.map(A => A.map(sh => K.atT(sh, (t * sec / K.tsOf(sh)) % 1))) }), S = x.w / x.vb[2], Z = [x.vb[0] - x.W / 2, x.vb[1] - x.H / 2, S, x.u];
  const one = sticker(x); if (one && !PROG.has(one.src)) await progA(one.src); const g0 = ready(x.w, x.h); if (!g0) return null;
  if (one) draw(one, Z, true); else { if (x.E && !dotCut(x)) x.L.forEach(A => A.forEach(sh => { if (!hasPrim(sh)) return; const b = build(sh, null, x.E); if (b) draw(b, Z, true); })); x.L.forEach(A => { let prev = null; A.forEach(sh => { if (!hasPrim(sh)) return; const b = build(sh, prev); if (b) draw(b, Z, true); prev = sh; }); }); }
  if (!c) c = document.createElement('canvas'); if (c.width !== x.w) c.width = x.w; if (c.height !== x.h) c.height = x.h; const cx = c.getContext('2d'); cx.clearRect(0, 0, x.w, x.h); cx.drawImage(g0.cv, 0, 0); if (dotCut(x)) { const q = cutPut(c, x.E.r * S, x.E.c); cx.clearRect(0, 0, x.w, x.h); cx.drawImage(q, 0, 0); } return c; }
/* 📚 여러 장 한 번에 (도련 12-24 '속도 더 줄일 방법이 있으면 해야지') : 같은 때 들어온 스티커를 큰 판 하나에 자리 나눠 그리고 → 한 번에 나눠 담아요 (스티커마다 판을 비우고 옮기던 것) */
const BQ = []; let BT = 0; const AW = 2048, AH = 2048;
function picB(u) { return new Promise(ok => { BQ.push({ u, ok }); if (!BT) BT = setTimeout(flushB, 0); }); }
async function flushB() { BT = 0; const L = BQ.splice(0); if (!L.length) return;
  const W = L.map(q => { const x = parse(q.u), o = x && x.w <= AW && x.h <= AH ? sticker(x) : null; return { q, x, o }; });
  await Promise.all(W.filter(w => w.o).map(w => progA(w.o.src)));   // 준비는 한꺼번에 맡겨 두고
  const one = W.filter(w => w.o), rest = W.filter(w => !w.o);
  for (let i = 0; i < one.length;) { const g0 = ready(AW, AH); if (!g0) { one.slice(i).forEach(w => w.q.ok(null)); break; } const gl = g0.gl, page = []; let x = 0, y = 0, row = 0;
    for (; i < one.length; i++) { const w = one[i], X = w.x; if (x + X.w > AW) { x = 0; y += row + 2; row = 0; } if (y + X.h > AH) break;
      const S = X.w / X.vb[2]; gl.viewport(x, AH - y - X.h, X.w, X.h); draw(w.o, [X.vb[0] - X.W / 2 - x / S, X.vb[1] - X.H / 2 - y / S, S, X.u], true); page.push([w, x, y]); x += X.w + 2; row = Math.max(row, X.h); }
    page.forEach(([w, ax, ay]) => { const c = document.createElement('canvas'); c.width = w.x.w; c.height = w.x.h; c.getContext('2d').drawImage(g0.cv, ax, ay, w.x.w, w.x.h, 0, 0, w.x.w, w.x.h); w.q.ok(c); }); }
  for (const w of rest) w.q.ok(w.x ? await picA(w.q.u) : null); }   // 아주 큰 스티커 = 예전처럼 한 장씩
window.GlShape = { anim, frame, paint, thumb, picB, parse, sticker, ST, src: null, reset: () => { try { const x = G && G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { } G = null; PROG.clear(); PEND.clear(); TEXC.clear(); BOX.clear(); SEGC.clear(); DATC.clear(); }, ok: () => !!gl0(), PRIM, OPS, BAKE, PATP, PATT, PATO, PATC, build, HEAD };
})();
