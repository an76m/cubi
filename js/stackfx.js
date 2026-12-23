/* 말랑달콤 다이어리 - js/stackfx.js
   🧱 쌓아서 필터 만들기 엔진 (도련 12-23 '노드는 너무 밑바닥 · 시안 방식으로 가되 좀 더 어렵게 · 엔진은 한 곳에서 깔끔히') = 이 파일 하나
   - 부품 = 한 가지 원리만 (무늬 · 자리 · 휘기 · 색 · 빛 · 섞기) · 완성된 모습을 내는 부품은 없어요 (불길 · 얼음판 · 금박 부품 없음)
   - 쌓은 차례 st = { v: 1, L: [{ t 부품, on, v: { 값 }, at: { 값 이름: 달기 } }], upto? } · 작업 층을 만들고 다듬다가 섞기 로 그림에 섞어요 (섞은 뒤 새 층을 또 시작해요)
   - 달기 = { k: 'mv' 움직임 (w 0 출렁 · 1 흐르기 · 2 깜박 · n 한 바퀴에 몇 번), lo, hi } · { k: 'pt' 무늬 (w 0 구름 · 1 세로 · 2 가로 · 3 동그라미 · z 크기), lo, hi }
   - 엮기 = 쌓은 차례 → GLSL (js/envfxmore.js 의 HD 위 · fx 몸통) → EnvFx.addKind · 값은 유니폼 NP (모양이 같으면 다시 엮지 않아요 · 막대를 끌어도 바로)
   - 그리기 = js/envfx.js (레이어 · 움직임 · 씰 완료 그대로) · 레이어 값 env = { k, st, a, mv } · EnvFx.kind 가 처음 볼 때 StackFx.reg 로 엮어요
   - 🛡 받은 값은 clean 으로 (아는 부품 · 숫자 범위 · 색 글 #rrggbb 만) · 셰이더 글은 정해진 부품 글만 이어 붙여요 · 무게 = 읽는 횟수 곱 (HEAVY 넘으면 안 엮어요) */
(function () {
'use strict';
const G = [['🖼 새 층', '#ff8fb8', '작업 층을 새로 시작해요'], ['🎯 자리', '#8fc7ff', '남길 곳을 골라요'], ['🌀 휘기', '#b89cff', '층을 옮기고 휘어요'], ['🎨 색', '#ffb36b', '층의 색을 바꿔요'], ['✨ 빛 · 결', '#ffd84d', '빛 · 흐림 · 새김'], ['🧷 섞기', '#7fd8b0', '작업 층을 그림에 섞어요']];
/* 부품 : g 무리 · t (src 새 층 · mod 다듬기 · mix 섞기) · ps = [키, 이름, 처음, 최소, 최대, 간격] · [키, 이름, '#색'] · [키, 이름, 처음, [고를 것]] · c = 몸통 (V(키) = 값 · W(q) = 앞 층) · r = 앞 층을 읽는 횟수 (무게) */
const D = {
  img: { g: 0, n: '내 그림', ic: '🧸', t: 'src', d: '그림을 작업 층으로 가져와요', c: () => 'return Sim(s);' },
  solid: { g: 0, n: '단색', ic: '🟪', t: 'src', d: '온통 한 색', ps: [['c', '색', '#ff8fb8']], c: V => `return vec4(${V('c')},1.);` },
  cloud: { g: 0, n: '구름 무늬', ic: '☁️', t: 'src', d: '뭉게뭉게 (진한 곳 = 1)', ps: [['s', '크기', 2, .5, 8, .1], ['x', '가로 자리', 0, -4, 4, .01], ['y', '세로 자리', 0, -8, 8, .01]], c: V => `float v=fb(s*${V('s')}*3.+vec2(${V('x')},${V('y')}));return vec4(clamp(v,0.,1.));` },
  crack: { g: 0, n: '금 간 무늬', ic: '🕸', t: 'src', d: '조각 사이 금 (선 = 1)', ps: [['z', '조각 수', 4, 1, 12, .1], ['w', '금 굵기', .04, .005, .2, .005]], c: V => `float v=1.-smoothstep(0.,${V('w')},vor(s*${V('z')}).x);return vec4(v);` },
  stripe: { g: 0, n: '줄무늬', ic: '🦓', t: 'src', d: '물결치는 줄', ps: [['f', '줄 수', 10, 1, 40, .5], ['a', '각도', 45, 0, 180, 1], ['o', '밀기', 0, 0, 1, .01]], c: V => `float a=radians(${V('a')});float v=.5+.5*sin((dot(s,vec2(cos(a),sin(a)))*${V('f')}+${V('o')})*P2);return vec4(v);` },
  spark: { g: 0, n: '반짝이 점', ic: '✦', t: 'src', d: '여기저기 반짝 (시간에 따라 깜박)', ps: [['z', '촘촘', 24, 5, 60, 1], ['n', '많이', .2, 0, 1, .01]], c: V => `vec2 g=floor(s*${V('z')}),f=fract(s*${V('z')})-.5;float h=h1(g);float on=step(1.-${V('n')},h)*(.5+.5*sin(ph*2.+h*40.));float st=max(smoothstep(.07,0.,abs(f.x))*smoothstep(.45,0.,abs(f.y)),smoothstep(.07,0.,abs(f.y))*smoothstep(.45,0.,abs(f.x)));return vec4(on*max(st,smoothstep(.18,0.,length(f))));` },
  ring: { g: 1, n: '둘레 거리로', ic: '◌', t: 'mod', d: '그림 테두리에서 이만큼 떨어진 곳만 (− 안쪽 · + 바깥)', ps: [['a', '시작', 0, -.2, .3, .005], ['b', '끝', .08, -.2, .4, .005], ['s', '부드럽게', .03, .002, .15, .002]], c: V => `float d=Sd(s);return W(s)*smoothstep(${V('a')}-${V('s')},${V('a')},d)*(1.-smoothstep(${V('b')},${V('b')}+${V('s')},d));` },
  inside: { g: 1, n: '그림 안만', ic: '◉', t: 'mod', d: '그림이 있는 곳만 남겨요', c: () => 'return W(s)*Sim(s).a;' },
  outside: { g: 1, n: '그림 밖만', ic: '◎', t: 'mod', d: '그림 바깥만 남겨요', c: () => 'return W(s)*(1.-Sim(s).a);' },
  side: { g: 1, n: '한쪽만', ic: '◐', t: 'mod', d: '그쪽으로만 남기고 부드럽게 사라져요', ps: [['w', '쪽', 0, ['위쪽', '아래쪽', '왼쪽', '오른쪽']], ['c', '자리', .5, 0, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => { const w = +V('w'), q = w < 2 ? 's.y' : 's.x', k = `smoothstep(${V('c')}-${V('s')},${V('c')}+${V('s')},${q})`; return `return W(s)*${w % 2 ? k : '(1.-' + k + ')'};`; } },
  oval: { g: 1, n: '타원 안만', ic: '⬭', t: 'mod', d: '동그라미 · 타원 안만', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .5, 0, 1, .005], ['rx', '가로 반지름', .3, .02, .8, .005], ['ry', '세로 반지름', .3, .02, .8, .005], ['s', '부드럽게', .2, .01, 1, .01]], c: V => `float e=length((s-vec2(${V('x')},${V('y')}))/vec2(${V('rx')},${V('ry')}));return W(s)*(1.-smoothstep(1.-${V('s')},1.,e));` },
  thr: { g: 1, n: '문턱', ic: '⊿', t: 'mod', d: '기준보다 진한 곳만 남기고 나머지는 지워요 (경계를 또렷하게)', ps: [['t', '기준', .5, 0, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => `vec4 w=W(s);float a=smoothstep(${V('t')}-${V('s')},${V('t')}+${V('s')},w.a*Slu(w));return vec4(w.rgb/max(w.a,1e-4)*a,a);` },
  smear: { g: 2, n: '한쪽으로 번지기', ic: '💨', t: 'mod', r: 10, d: '한 방향으로 길게 끌려요 (270° = 위)', ps: [['a', '방향 (도)', 270, 0, 360, 1], ['l', '길이', .15, 0, .5, .005]], c: V => `vec2 d=vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')};vec4 m=vec4(0.);for(int i=0;i<10;i++){float f=float(i)/9.;m=max(m,W(s-d*f)*(1.-f*.7));}return m;` },
  wave: { g: 2, n: '물결 휘기', ic: '〰️', t: 'mod', d: '가로로 출렁출렁 밀어요', ps: [['a', '세기', .01, 0, .06, .001], ['f', '촘촘', 12, 1, 60, .5], ['o', '물결 밀기', 0, 0, 1, .01]], c: V => `return W(s+vec2(sin((s.y*${V('f')}+${V('o')})*P2)*${V('a')},0.));` },
  flip: { g: 2, n: '위아래 뒤집기', ic: '🔃', t: 'mod', d: '가로줄 하나를 거울삼아 위아래를 뒤집어요', ps: [['h', '거울 높이', .5, 0, 1, .005]], c: V => `return W(vec2(s.x,2.*${V('h')}-s.y));` },
  shift: { g: 2, n: '옮기기', ic: '↔️', t: 'mod', d: '층을 옮겨요', ps: [['x', '가로', 0, -.5, .5, .005], ['y', '세로', 0, -.5, .5, .005]], c: V => `return W(s-vec2(${V('x')},${V('y')}));` },
  grow: { g: 2, n: '키우기', ic: '🔍', t: 'mod', d: '그림 가운데를 기준으로', ps: [['k', '크기', 1, .3, 3, .01]], c: V => `return W(SC+(s-SC)/${V('k')});` },
  gray: { g: 3, n: '흑백', ic: '⚫', t: 'mod', d: '색을 빼고 밝기만', c: () => 'vec4 w=W(s);return vec4(vec3(Slu(w))*w.a,w.a);' },
  grad: { g: 3, n: '색 띠', ic: '🌈', t: 'mod', d: '진하기를 세 가지 색 띠로 (옅은 곳 → 진한 곳)', ps: [['a', '옅은 곳 색', '#c81400'], ['b', '가운데 색', '#ff7a00'], ['c', '진한 곳 색', '#ffe680'], ['o', '밝은 쪽으로', 0, -.5, .5, .01]], c: V => `vec4 w=W(s);float t=clamp(w.a*Slu(w)+${V('o')},0.,1.);vec3 c=t<.5?mix(${V('a')},${V('b')},t*2.):mix(${V('b')},${V('c')},t*2.-1.);return vec4(c*w.a,w.a);` },
  tint: { g: 3, n: '색 입히기', ic: '🖍', t: 'mod', d: '밝기는 두고 한 색으로 물들여요', ps: [['c', '색', '#9fd4ff'], ['k', '세기', .6, 0, 1, .01]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);c=mix(c,${V('c')}*(.35+.9*Slu(w)),${V('k')});return vec4(c*w.a,w.a);` },
  bright: { g: 3, n: '밝기 · 대비', ic: '☀️', t: 'mod', d: '밝게 · 어둡게 · 또렷하게', ps: [['b', '밝기', 0, -1, 1, .01], ['c', '대비', 0, -1, 1, .01]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);c=clamp((c-.5)*(1.+${V('c')})+.5+${V('b')},0.,1.);return vec4(c*w.a,w.a);` },
  opac: { g: 3, n: '진하기', ic: '🌫', t: 'mod', d: '층을 옅게', ps: [['k', '진하기', .7, 0, 1, .01]], c: V => `return W(s)*${V('k')};` },
  blur: { g: 4, n: '흐림', ic: '💧', t: 'mod', r: 9, d: '둘레를 같이 읽어 뿌옇게', ps: [['r', '세기', .01, 0, .05, .001]], c: V => `vec4 m=vec4(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)m+=W(s+vec2(float(i),float(j))*${V('r')});return m/9.;` },
  glow: { g: 4, n: '빛 번짐', ic: '🔆', t: 'mod', r: 25, d: '층 둘레로 빛이 번져요', ps: [['k', '세기', 1, 0, 3, .01], ['r', '넓이', .05, .005, .15, .001], ['c', '빛 색', '#ffcf4d']], c: V => `vec4 w=W(s);float g=0.;for(int i=0;i<12;i++){vec2 u=vec2(cos(float(i)*.5236),sin(float(i)*.5236))*${V('r')};g+=W(s+u*.5).a+W(s+u).a;}g=clamp(g/24.*${V('k')},0.,1.);return w+vec4(${V('c')},1.)*g*(1.-w.a);` },
  emboss: { g: 4, n: '볼록 새김', ic: '🪨', t: 'mod', r: 3, d: '왼쪽 위에서 빛을 비춘 듯 볼록하게', ps: [['k', '세기', .6, 0, 2, .01]], c: V => `vec4 a=W(s-vec2(.004)),b=W(s+vec2(.004)),w=W(s);float e=(Slu(a)*a.a-Slu(b)*b.a)*${V('k')}*2.;return vec4(clamp(w.rgb+e*w.a,0.,1.),w.a);` },
  sweep: { g: 4, n: '빛 한 줄', ic: '⚡', t: 'mod', d: '층 위에 비스듬한 빛 한 줄 (자리에 움직임을 달면 지나가요)', ps: [['x', '자리', .5, -.6, 1.6, .005], ['w', '폭', .08, .01, .4, .005], ['a', '각도', 35, 0, 180, 1], ['k', '세기', 1, 0, 2, .01]], c: V => `vec4 w=W(s);float a=radians(${V('a')});float b=smoothstep(${V('w')},0.,abs(dot(s-vec2(${V('x')},.5),vec2(cos(a),sin(a)))))*${V('k')};return vec4(w.rgb+vec3(b)*w.a,w.a);` },
  mix: { g: 5, n: '섞기', ic: '🧷', t: 'mix', d: '지금 작업 층을 그림에 섞어요', ps: [['m', '섞는 법', 0, ['위에 덮기', '뒤에 깔기', '빛 더하기', '곱하기', '그림 안에만']], ['a', '섞는 양', 1, 0, 1, .01]] }
};
const MODE = ['Sov', 'Sun', 'Sad', 'Smu', 'Sat'], MVN = ['출렁이기', '흐르기', '깜박이기'], PTN = ['구름', '세로', '가로', '동그라미'], MAXL = 40, HEAVY = 6000;
const isCol = q => typeof q[2] === 'string', isSel = q => Array.isArray(q[3]);
/* 그림 가운데 = (0.5, 0.42) · 긴 쪽 = 0.6 인 칸 (s) ↔ envfx 세상 (p · 긴 쪽 400) */
const PRE = `const vec2 SC=vec2(.5,.42);const float SK=.0015;
vec4 Sim(vec2 s){return ob((s-SC)/SK,0.);}float Sd(vec2 s){return sd((s-SC)/SK)*SK;}float Slu(vec4 w){return dot(w.rgb/max(w.a,1e-4),vec3(.3,.59,.11));}
vec4 Sov(vec4 R,vec4 W,float a){W*=a;return W+R*(1.-W.a);}vec4 Sun(vec4 R,vec4 W,float a){W*=a;return R+W*(1.-R.a);}
vec4 Sad(vec4 R,vec4 W,float a){W*=a;return vec4(min(R.rgb+W.rgb,1.),max(R.a,W.a));}vec4 Smu(vec4 R,vec4 W,float a){vec3 c=W.rgb/max(W.a,1e-4);return vec4(R.rgb*mix(vec3(1.),c,W.a*a),R.a);}
vec4 Sat(vec4 R,vec4 W,float a){W*=a*R.a;return W+R*(1.-W.a);}
`;
/* ---- 새 단계 · 받은 값 고치기 ---- */
function mk(t) { const d = D[t]; if (!d) return null; const s = { t, on: true, v: {}, at: {} }; (d.ps || []).forEach(q => { s.v[q[0]] = q[2]; }); return s; }
const num = (v, a, b, dv) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : dv; };
function clean(st) {
  const L = Array.isArray(st && st.L) ? st.L : []; const out = { v: 1, L: [] };
  L.slice(0, MAXL).forEach(x => { const d = x && D[x.t]; if (!d) return; const s = mk(x.t); s.on = x.on !== false; const v = x.v || {}, at = x.at || {};
    (d.ps || []).forEach(q => { const k = q[0];
      if (isCol(q)) { s.v[k] = /^#[0-9a-f]{6}$/i.test(v[k]) ? v[k].toLowerCase() : q[2]; return; }
      if (isSel(q)) { s.v[k] = Math.round(num(v[k], 0, q[3].length - 1, q[2])); return; }
      s.v[k] = num(v[k], q[3], q[4], q[2]); const a = at[k]; if (!a || typeof a !== 'object') return;
      if (a.k === 'mv') s.at[k] = { k: 'mv', w: Math.round(num(a.w, 0, 2, 0)), n: Math.round(num(a.n, 1, 4, 1)), lo: num(a.lo, q[3], q[4], q[3]), hi: num(a.hi, q[3], q[4], q[4]) };
      else if (a.k === 'pt') s.at[k] = { k: 'pt', w: Math.round(num(a.w, 0, 3, 0)), z: num(a.z, .5, 8, 2), lo: num(a.lo, q[3], q[4], q[3]), hi: num(a.hi, q[3], q[4], q[4]) }; });
    out.L.push(s); });
  if (st && st.upto != null) { const u = Math.round(+st.upto); if (u >= 0 && u < out.L.length) out.upto = u; }
  return out;
}
/* ---- 엮기 : 모양 (sig) 이 같으면 한 번만 · 값 = NP 칸 (차례대로) ---- */
function slots(st, cb) { let n = 0; const take = k => { const i = n; n += k; return i; };
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; (D[s.t].ps || []).forEach(q => { const k = q[0]; if (isSel(q)) return; if (isCol(q)) { cb(take(3), s, q, 'c'); return; } const a = s.at[k]; if (!a) { cb(take(1), s, q, 'v'); return; } cb(take(3), s, q, a.k); }); });
  return n; }
const NP = i => `NP[${i >> 2}].${'xyzw'[i & 3]}`;
function build(st) {
  const ref = new Map(); const n = slots(st, (i, s, q, k) => { if (!ref.has(s)) ref.set(s, {}); ref.get(s)[q[0]] = [i, k]; });
  if (n > 256) throw new Error('값이 너무 많아요 (부품을 줄여 주세요)');
  let pre = PRE + 'vec4 W0(vec2 s){return Sim(s);}\n', prev = 'W0', w = 0, mv = false, cost = 1, total = 0; const mixes = []; let last = null;
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; const d = D[s.t], R = ref.get(s) || {};
    const V = k => { const q = d.ps.find(x => x[0] === k); if (isSel(q)) return String(s.v[k]); const [i, kk] = R[k]; if (kk === 'c') return `vec3(${NP(i)},${NP(i + 1)},${NP(i + 2)})`; if (kk === 'v') return NP(i);
      const lo = NP(i), hi = NP(i + 1), z = NP(i + 2), a = s.at[k];
      if (kk === 'mv') { mv = true; const t = `(${z}*T)`; return `(${lo}+(${hi}-${lo})*${a.w === 0 ? `(.5+.5*sin(P2*${t}))` : a.w === 1 ? `fract(${t})` : `step(.5,fract(${t}))`})`; }
      return `(${lo}+(${hi}-${lo})*${['clamp(fb(s*' + z + '*3.),0.,1.)', 's.y', 's.x', 'clamp(length(s-SC)*2.,0.,1.)'][a.w]})`; };
    if (d.t === 'mix') { mixes.push(`R=${MODE[s.v.m]}(R,${prev}(s),${V('a')});`); total += cost; last = null; return; }
    if (s.t === 'spark') mv = true; if (d.t === 'src') cost = 1; cost *= d.r || 1; w++; const nm = 'W' + w; pre += `vec4 ${nm}(vec2 s){${d.c(V).replace(/\bW\(/g, prev + '(')}}\n`; prev = nm; last = nm; });
  if (last) total += cost; if (total > HEAVY) throw new Error('너무 무거워요 (번지기 · 빛 번짐 · 흐림을 줄여 주세요)');
  return { pre, gl: `vec2 s=SC+p*SK;vec4 R=Sim(s);${mixes.join('')}${last ? `R=Sov(R,${last}(s),1.);` : ''}return R;`, mv, n, total };
}
const sig = st => JSON.stringify(st.L.map((s, i) => !s.on || (st.upto != null && i > st.upto) ? 0 : [s.t, (D[s.t].ps || []).filter(isSel).map(q => s.v[q[0]]), Object.keys(s.at).sort().map(k => [k, s.at[k].k, s.at[k].w])]));
const npv = st => { const a = new Float32Array(256), c = clean(st); slots(c, (i, s, q, k) => { const v = s.v[q[0]];
  if (k === 'c') { const n = parseInt(v.slice(1), 16); a[i] = (n >> 16 & 255) / 255; a[i + 1] = (n >> 8 & 255) / 255; a[i + 2] = (n & 255) / 255; return; }
  if (k === 'v') { a[i] = v; return; } const at = s.at[q[0]]; a[i] = at.lo; a[i + 1] = at.hi; a[i + 2] = k === 'mv' ? at.n : at.z; }); return a; };
const KC = new Map(); let NK = 0;
function reg(st0) {
  if (!window.EnvFx) return null; const st = clean(st0); if (!st.L.some(s => s.on)) return null; const key = 'stk' + hash(sig(st)); if (KC.has(key)) return key;
  let b; try { b = build(st); } catch (e) { window.StackFx.err = String(e && e.message || e); return null; } window.StackFx.err = '';
  const K = { k: 5000 + (NK++), n: '내 필터', gr: '내 필터', mv: b.mv ? 1 : 0, sec: b.mv ? 2 : 1, gl: b.gl, pre: b.pre, np: npv, stack: 1, tip: b.mv ? '움직여요' : '멈춘 그림이에요' };
  EnvFx.addKind(key, K); KC.set(key, K); return key;
}
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); }
/* 무게 (0 ~ 1 쯤 · 화면 막대) */
const weight = st => { try { return build(clean(st)).total / HEAVY; } catch (e) { return 1.2; } };
/* ⭐ 내 필터 = 드라이브 도안 폴더 '필터-<id>.json' { st, nm } · 표 x = { f: 1, s: 1 쌓기, nm } (docs 03) · 🛍 사 보기 중엔 저장 안 돼요 */
const coll = () => window.collOf && typeof DIRS !== 'undefined' && typeof dirPath === 'function' ? collOf(dirPath(DIRS.design), '필터-') : null;
const tryOn = () => { if (window.shopTryOn && shopTryOn()) throw (window.shopTryErr ? shopTryErr() : new Error('try')); };
const store = {
  async list() { const C = coll(); if (!C) return []; return (await collAll(C)).filter(e => e && e.x && e.x.f).sort((a, b) => (+b.id || 0) - (+a.id || 0)); },
  async get(id) { const C = coll(); const it = C ? await collItem(C, id) : null; return it && it.st ? { st: clean(it.st), nm: String(it.nm || '').slice(0, 30) } : it; },
  async save(id, item, th) { tryOn(); const C = coll(); if (!C) throw new Error('ready'); const v = { st: clean(item.st), nm: String(item.nm || '').slice(0, 30) }, x = { f: 1, s: 1, nm: v.nm }; if (id) { await collSet(C, id, v, th, x); return id; } return collAdd(C, v, th, x); },
  async drop(id) { tryOn(); const C = coll(); if (C) await collRemove(C, id); }
};
window.StackFx = { G, D, MODE, MVN, PTN, mk, clean, reg, weight, isCol, isSel, store, err: '' };
})();
