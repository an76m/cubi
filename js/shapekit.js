/* 말랑달콤 다이어리 - js/shapekit.js
   💠 도형 엔진 (도련 12-20 '이미 조합된 것 말고 부품 단계로 조합 · 초등학교부터 대학교까지 수학을 최대한')
   - 도형 하나 = 쌓은 차례 (steps : [{ t = 부품 이름, on, v = 값 }]) → 거리장 하나 (안 = 음수) → 0 인 경계선 = 고리들 (마칭 스퀘어)
   - 부품 = 가장 작은 원리만 (완성 모양 부품 없음) : ● 놓기 (+ 합 · 빼기 · 겹친 곳 · 🫧 말랑함 = smooth min) · ✏️ 바꾸기 · 🔁 되풀이 · 📐 식 · 🧩 무늬
   - 좌표 = 도형 좌표 (종이 짧은 쪽 = 300 칸) · 그림판 (js/padpaint.js 💠 도형 모드) 이 종이 좌표로 옮겨 ✒️ 벡터 모양으로 굳혀요
   - 화면 · 저장 없음 (계산만) · 시안 = 작업_1220_도형부품시안/도형_시안2.html */
(function () {
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, len = Math.hypot;
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* 말랑 합치기 (거리장 smooth min · Inigo Quilez) */
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
const COMB = { '＋ 합': (a, b, k) => smin(a, b, k), '－ 빼기': (a, b, k) => smax(a, -b, k), '∩ 겹친 곳': (a, b, k) => smax(a, b, k) };
/* 노이즈 (값 노이즈 · 부드럽게 이어서) */
const hsh = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return mix(mix(hsh(xi, yi, s), hsh(xi + 1, yi, s), u), mix(hsh(xi, yi + 1, s), hsh(xi + 1, yi + 1, s), u), v); };
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return len(px - ax - dx * t, py - ay - dy * t); };
const polyD = (P, x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.abs(x - a[0]) > d + Math.abs(b[0] - a[0]) + 2 && Math.abs(x - b[0]) > d + 2) continue; d = Math.min(d, segD(x, y, a[0], a[1], b[0], b[1])); } return d; };
const rotIn = (x, y, a) => { const c = Math.cos(-a), s = Math.sin(-a); return [x * c - y * s, x * s + y * c]; };
const D2R = Math.PI / 180;

/* ───────── 🧰 부품 (cat = 서랍 · m = 수학 이름 · f = 막대 [키, 이름, 최소, 최대, 칸] · sel = [키, 이름, [고르기]] ) ─────────
   prim = 놓기 (앞에 쌓인 것과 합 · 빼기 · 겹친 곳 · 말랑함) / op = 지금까지 쌓인 것 전체를 바꿔요 */
const POS = [['x', '가로 자리', -150, 150, 1], ['y', '세로 자리', -150, 150, 1]];
const P = {
  circle: { cat: '놓기', e: '●', n: '원', m: '초등 · 원 = 가운데에서 같은 거리', prim: 1, f: [...POS, ['r', '반지름', 1, 150, 1]], d: { x: 0, y: 0, r: 40 },
    fn: v => (x, y) => len(x - v.x, y - v.y) - v.r },
  box: { cat: '놓기', e: '■', n: '네모', m: '초등 · 직사각형 (+ 모서리 둥글게)', prim: 1, f: [...POS, ['w', '가로', 2, 300, 1], ['h', '세로', 2, 300, 1], ['rr', '모서리 둥글게', 0, 80, 1], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, w: 80, h: 80, rr: 0, rot: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R), r = Math.min(v.rr, v.w / 2, v.h / 2), qx = Math.abs(lx) - v.w / 2 + r, qy = Math.abs(ly) - v.h / 2 + r; return len(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; } },
  poly: { cat: '놓기', e: '▲', n: '다각형', m: '초등 · 꼭짓점 n 개 · 각 = 360° ÷ n', prim: 1, f: [...POS, ['n', '꼭짓점 수', 3, 12, 1], ['r', '크기', 2, 150, 1], ['rr', '모서리 둥글게', 0, 40, 1], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, n: 3, r: 50, rr: 0, rot: 0 },
    fn: v => { const an = Math.PI / v.n, R = Math.max(1, v.r - v.rr / Math.cos(an)), V = []; for (let i = 0; i < v.n; i++) { const t = i * 2 * an; V.push([R * Math.sin(t), -R * Math.cos(t)]); }
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); let d = 1e9, ins = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const A = V[j], B = V[i]; d = Math.min(d, segD(lx, ly, A[0], A[1], B[0], B[1])); if ((B[1] > ly) !== (A[1] > ly) && lx < (A[0] - B[0]) * (ly - B[1]) / (A[1] - B[1]) + B[0]) ins = !ins; } return (ins ? -d : d) - v.rr; }; } },
  bar: { cat: '놓기', e: '━', n: '막대', m: '초등 · 선분 + 두께', prim: 1, f: [...POS, ['l', '길이', 0, 300, 1], ['t', '두께', 1, 60, 1], ['a', '각도', -180, 180, 1, '°']], d: { x: 0, y: 0, l: 120, t: 10, a: 0 },
    fn: v => { const c = Math.cos(v.a * D2R) * v.l / 2, s = Math.sin(v.a * D2R) * v.l / 2; return (x, y) => segD(x, y, v.x - c, v.y - s, v.x + c, v.y + s) - v.t / 2; } },
  /* 📐 식 = 함수 · 곡선 */
  graph: { cat: '식', e: '📈', n: '그래프 선', m: '중 · 고 · y = A·sin(fx + φ) + B·x² (삼각함수 · 이차함수)', prim: 1, f: [...POS, ['w', '폭', 10, 300, 1], ['A', '물결 높이 A', 0, 80, 1], ['f', '물결 수', 0, 8, .1], ['ph', '밀기 φ', 0, 360, 1, '°'], ['B', '휘기 B (x²)', -60, 60, 1], ['t', '두께', 1, 50, 1], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, w: 220, A: 20, f: 2, ph: 0, B: 0, t: 10, rot: 0 },
    fn: v => { const N = 160, Q = []; for (let i = 0; i <= N; i++) { const u = i / N - .5, X = u * v.w; Q.push([X, -(v.A * Math.sin(u * v.f * TAU + v.ph * D2R) + v.B * u * u * 4)]); } return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return polyD(Q, lx, ly) - v.t / 2; }; } },
  spiral: { cat: '식', e: '🐚', n: '나선 선', m: '고 · 로그 나선 r = a·e^(bθ) (지수 · 로그)', prim: 1, f: [...POS, ['a', '시작 반지름 a', 1, 40, 1], ['b', '벌어짐 b', .02, .4, .01], ['turns', '바퀴 수', .5, 6, .1], ['t', '두께', 1, 30, 1], ['tt', '끝으로 갈수록 두껍게', 0, 3, .1], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, a: 4, b: .18, turns: 3, t: 6, tt: 1, rot: 0 },
    fn: v => { const N = 260, Q = []; for (let i = 0; i <= N; i++) { const th = i / N * v.turns * TAU, r = v.a * Math.exp(v.b * th); Q.push([r * Math.cos(th), r * Math.sin(th), i / N]); }
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); let d = 1e9; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], dd = segD(lx, ly, a[0], a[1], b[0], b[1]) - v.t / 2 * (1 + v.tt * a[2]); if (dd < d) d = dd; } return d; }; } },
  polar: { cat: '식', e: '🌹', n: '극좌표 둘레', m: '고 · r(θ) = R·(1 + A·cos(kθ)) + B·sin(mθ) (극좌표 · 삼각함수)', prim: 1, f: [...POS, ['R', '기본 반지름 R', 5, 140, 1], ['A', 'cos 세기 A', 0, 1, .01], ['k', 'cos 되풀이 k', 0, 16, 1], ['B', 'sin 세기 B', 0, 40, 1], ['m', 'sin 되풀이 m', 0, 24, 1], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, R: 60, A: .3, k: 5, B: 0, m: 0, rot: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R), th = Math.atan2(lx, -ly), r = v.R * (1 + v.A * Math.cos(v.k * th)) + v.B * Math.sin(v.m * th); return (len(lx, ly) - Math.max(0, r)) * .7; } },
  /* ✏️ 바꾸기 = 지금까지 쌓인 것 전체 */
  move: { cat: '바꾸기', e: '↔', n: '옮기기', m: '초 · 중 · 평행이동 (x − a, y − b)', f: [['dx', '가로', -150, 150, 1], ['dy', '세로', -150, 150, 1]], d: { dx: 0, dy: -30 }, op: (F, v) => (x, y) => F(x - v.dx, y - v.dy) },
  rotate: { cat: '바꾸기', e: '⟳', n: '돌리기', m: '중 · 고 · 회전 (회전 행렬 cos · sin)', f: [['a', '각도', -180, 180, 1, '°'], ['cx', '축 가로', -150, 150, 1], ['cy', '축 세로', -150, 150, 1]], d: { a: 30, cx: 0, cy: 0 },
    op: (F, v) => (x, y) => { const [lx, ly] = rotIn(x - v.cx, y - v.cy, v.a * D2R); return F(lx + v.cx, ly + v.cy); } },
  scale: { cat: '바꾸기', e: '⤢', n: '늘이기', m: '초 · 중 · 닮음 · 비율 (가로 · 세로 따로)', f: [['sx', '가로 배', .1, 4, .05], ['sy', '세로 배', .1, 4, .05]], d: { sx: 1, sy: 2 },
    op: (F, v) => (x, y) => F(x / v.sx, y / v.sy) * Math.min(v.sx, v.sy) },
  offset: { cat: '바꾸기', e: '◎', n: '두껍게 · 얇게', m: '대학 · 거리장 등고선 (둘레에서 같은 거리)', f: [['d', '두께 (− 얇게 · + 두껍게)', -40, 40, 1]], d: { d: 6 }, op: (F, v) => (x, y) => F(x, y) - v.d },
  outline: { cat: '바꾸기', e: '◯', n: '테두리만', m: '대학 · |거리장| − 두께 (속을 비워요)', f: [['t', '테두리 두께', .5, 30, .5]], d: { t: 4 }, op: (F, v) => (x, y) => Math.abs(F(x, y)) - v.t },
  bend: { cat: '바꾸기', e: '⌒', n: '휘기', m: '중 · 이차함수 y + k·x²', f: [['k', '휘는 정도', -3, 3, .05]], d: { k: .8 }, op: (F, v) => (x, y) => F(x, y + v.k * x * x / 100) },
  twist: { cat: '바꾸기', e: '🌀', n: '비틀기', m: '고 · 극좌표 · 거리만큼 더 돌리기', f: [['k', '비트는 정도', -6, 6, .1]], d: { k: 1.5 },
    op: (F, v) => (x, y) => { const [lx, ly] = rotIn(x, y, v.k * len(x, y) / 100); return F(lx, ly); } },
  wave: { cat: '식', e: '〰', n: '둘레 물결', m: '고 · 거리장 + A·sin(kθ + φ) (삼각함수)', f: [['A', '물결 높이', 0, 30, .5], ['k', '물결 수', 1, 40, 1], ['ph', '밀기', 0, 360, 1, '°']], d: { A: 6, k: 12, ph: 0 },
    op: (F, v) => (x, y) => F(x, y) + v.A * Math.sin(v.k * Math.atan2(x, -y) + v.ph * D2R) },
  jitter: { cat: '무늬', e: '✎', n: '흔들흔들', m: '대학 · 노이즈 (손그림처럼 삐뚤삐뚤)', f: [['A', '흔들림', 0, 20, .5], ['fr', '촘촘함', .5, 20, .5], ['seed', '씨앗 번호', 1, 99, 1]], d: { A: 4, fr: 4, seed: 7 },
    op: (F, v) => (x, y) => F(x, y) + v.A * (noise(x * v.fr / 100, y * v.fr / 100, v.seed) * 2 - 1) },
  /* 🔁 되풀이 */
  polarRep: { cat: '되풀이', e: '✿', n: '돌려 되풀이', m: '초 · 중 · 회전 대칭 (360° ÷ N)', f: [['n', '몇 개', 2, 36, 1], ['a0', '시작 각도', -180, 180, 1, '°']], d: { n: 5, a0: 0 },
    op: (F, v) => { const s = TAU / v.n; return (x, y) => { let a = Math.atan2(x, -y) - v.a0 * D2R; a = ((a + s / 2) % s + s) % s - s / 2; const r = len(x, y); return F(r * Math.sin(a), -r * Math.cos(a)); }; } },
  mirror: { cat: '되풀이', e: '⇋', n: '거울', m: '초 · 선대칭 |x|', sel: [['ax', '거울 방향', ['좌우', '위아래', '둘 다']]], f: [['o', '거울 자리', -100, 100, 1]], d: { ax: '좌우', o: 0 },
    op: (F, v) => (x, y) => F(v.ax !== '위아래' ? v.o + Math.abs(x - v.o) : x, v.ax !== '좌우' ? v.o + Math.abs(y - v.o) : y) },
  gridRep: { cat: '되풀이', e: '▦', n: '줄 되풀이', m: '초 · 쪽매맞춤 · 같은 간격', f: [['dx', '가로 간격', 4, 200, 1], ['dy', '세로 간격', 4, 200, 1], ['nx', '가로 개수 (양쪽)', 0, 10, 1], ['ny', '세로 개수 (양쪽)', 0, 10, 1], ['sk', '줄마다 밀기', 0, 1, .05]], d: { dx: 60, dy: 60, nx: 2, ny: 2, sk: 0 },
    op: (F, v) => (x, y) => { const iy = clamp(Math.round(y / v.dy), -v.ny, v.ny), xs = x - iy * v.sk * v.dx, ix = clamp(Math.round(xs / v.dx), -v.nx, v.nx); return F(xs - ix * v.dx, y - iy * v.dy); } },
  golden: { cat: '되풀이', e: '🌻', n: '황금각 씨앗', m: '고 · 피보나치 · 황금각 137.5° · r = c·√i', f: [['n', '몇 개', 1, 300, 1], ['c', '벌어짐 c', 1, 20, .5], ['s0', '가운데 크기', .1, 2, .05], ['s1', '바깥 크기', .1, 2, .05], ['ga', '돌리는 각 (137.5 = 황금각)', 100, 180, .1, '°']], d: { n: 120, c: 9, s0: .5, s1: 1, ga: 137.5 },
    op: (F, v) => { const Q = []; for (let i = 0; i < v.n; i++) { const r = v.c * Math.sqrt(i + .5), t = i * v.ga * D2R; Q.push([r * Math.sin(t), -r * Math.cos(t), mix(v.s0, v.s1, v.n > 1 ? i / (v.n - 1) : 0)]); }
      return (x, y) => { let d = 1e9; for (const [px, py, s] of Q) { if (Math.abs(x - px) > d + 60 * s || Math.abs(y - py) > d + 60 * s) continue; d = Math.min(d, F((x - px) / s, (y - py) / s) * s); } return d; }; } },
  scatter: { cat: '되풀이', e: '🎲', n: '흩뿌리기', m: '고 · 확률 · 씨앗 번호로 매번 같은 무작위', f: [['n', '몇 개', 1, 120, 1], ['R', '퍼지는 넓이', 10, 160, 1], ['s0', '작은 크기', .1, 2, .05], ['s1', '큰 크기', .1, 2, .05], ['ra', '돌리기 (무작위)', 0, 180, 1, '°'], ['seed', '씨앗 번호', 1, 99, 1]], d: { n: 30, R: 120, s0: .2, s1: .5, ra: 180, seed: 3 },
    op: (F, v) => { const rr = rand(v.seed * 9973), Q = []; for (let i = 0; i < v.n; i++) { const a = rr() * TAU, r = v.R * Math.sqrt(rr()); Q.push([r * Math.cos(a), r * Math.sin(a), mix(v.s0, v.s1, rr()), (rr() * 2 - 1) * v.ra * D2R]); }
      return (x, y) => { let d = 1e9; for (const [px, py, s, a] of Q) { const [lx, ly] = rotIn(x - px, y - py, a); d = Math.min(d, F(lx / s, ly / s) * s); } return d; }; } },
  fractal: { cat: '되풀이', e: '❄', n: '자기 닮음', m: '대학 · 프랙탈 · 닮은 꼴을 작게 또 붙이기', f: [['n', '가지 수', 1, 8, 1], ['D', '가지 거리', 0, 150, 1], ['s', '작아지는 비율', .1, .9, .01], ['a', '가지 돌리기', -180, 180, 1, '°'], ['depth', '깊이 (무거워요)', 1, 3, 1]], d: { n: 4, D: 60, s: .45, a: 0, depth: 2 },
    op: (F, v) => { const T = []; for (let j = 0; j < v.n; j++) { const t = v.a * D2R + j * TAU / v.n; T.push([v.D * Math.sin(t), -v.D * Math.cos(t), t]); }
      const build = k => { if (!k) return F; const sub = build(k - 1); return (x, y) => { let d = F(x, y); for (const [cx, cy, t] of T) { const [lx, ly] = rotIn(x - cx, y - cy, t); d = Math.min(d, sub(lx / v.s, ly / v.s) * v.s); } return d; }; };
      return build(v.depth); } },
  /* 🧩 무늬 = 자르기 */
  voronoi: { cat: '무늬', e: '🦒', n: '조각 나누기', m: '대학 · 보로노이 (가장 가까운 씨앗끼리 칸)', f: [['n', '조각 수', 2, 80, 1], ['gap', '틈', 0, 20, .5], ['R', '씨앗 퍼짐', 20, 200, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { n: 18, gap: 4, R: 140, seed: 5 },
    op: (F, v) => { const rr = rand(v.seed * 7919), Q = []; for (let i = 0; i < v.n; i++) Q.push([(rr() * 2 - 1) * v.R, (rr() * 2 - 1) * v.R]);
      return (x, y) => { let d1 = 1e9, d2 = 1e9, a = null, b = null; for (const q of Q) { const d = len(x - q[0], y - q[1]); if (d < d1) { d2 = d1; b = a; d1 = d; a = q; } else if (d < d2) { d2 = d; b = q; } }
        let e = 1e9; if (a && b) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], nl = len(nx, ny) || 1; e = ((mx - x) * nx + (my - y) * ny) / nl; }
        return Math.max(F(x, y), v.gap / 2 - e); }; } },
  stripes: { cat: '무늬', e: '▤', n: '줄무늬로 자르기', m: '초 · 중 · 같은 간격 띠 (나머지 연산 mod)', f: [['p', '간격', 4, 100, 1], ['w', '띠 굵기', 1, 100, 1], ['a', '각도', -90, 90, 1, '°'], ['ph', '밀기', 0, 100, 1]], d: { p: 20, w: 10, a: 45, ph: 0 },
    op: (F, v) => (x, y) => { const [lx] = rotIn(x, y, v.a * D2R), u = (((lx + v.ph) % v.p) + v.p) % v.p; return Math.max(F(x, y), Math.abs(u - v.p / 2) - v.w / 2); } },
  dots: { cat: '무늬', e: '⁘', n: '땡땡이로 자르기', m: '초 · 중 · 줄 되풀이 원과 겹친 곳', f: [['p', '간격', 4, 80, 1], ['r', '점 크기', 1, 40, .5], ['sk', '줄마다 밀기', 0, 1, .05]], d: { p: 18, r: 6, sk: .5 },
    op: (F, v) => (x, y) => { const iy = Math.round(y / v.p), xs = x - iy * v.sk * v.p, ix = Math.round(xs / v.p); return Math.max(F(x, y), len(xs - ix * v.p, y - iy * v.p) - v.r); } }
};
const CATS = [['놓기', '● 놓기', '가장 작은 모양 하나 · 두 번째부터는 앞에 쌓인 것과 ＋ 합 · － 빼기 · ∩ 겹친 곳 + 🫧 말랑함'], ['바꾸기', '✏️ 바꾸기', '지금까지 쌓인 것 전체를 옮기고 · 돌리고 · 늘이고 · 휘어요'], ['되풀이', '🔁 되풀이', '지금까지 쌓인 것을 여러 개로 · 돌려 · 줄로 · 황금각 · 흩뿌리기 · 프랙탈'], ['식', '📐 식', '함수 · 곡선 · 삼각함수 · 극좌표 · 로그 나선'], ['무늬', '🧩 무늬', '지금까지 쌓인 것을 조각 · 줄 · 땡땡이로 자르고 흔들어요']];


/* 쌓은 차례 → 거리장 하나 (안 = 음수) · 꺼 둔 단계는 건너뛰어요 · 놓기가 하나도 없으면 null */
function compile(steps) {
  let F = null;
  for (const st of steps || []) { if (!st.on) continue; const p = P[st.t]; if (!p) continue;
    if (p.prim) { const g = p.fn(st.v); F = F ? ((A, B, f, k) => (x, y) => f(A(x, y), B(x, y), k))(F, g, COMB[st.v.mode] || COMB['＋ 합'], st.v.sk || 0) : g; }
    else if (F) F = p.op(F, st.v); }
  return F;
}
/* 거리장 → 고리들 (0 인 경계 · 마칭 스퀘어 → 고리 잇기 → 점 줄이기 (RDP) → 매끈하게) · 좌표 = 도형 좌표 · 칸 밖 = 밖이라 늘 닫혀요 */
function loops(F, x0, y0, x1, y1, S0) {
  const NX = Math.ceil((x1 - x0) / S0), NY = Math.ceil((y1 - y0) / S0), W = NX + 1, G = new Float32Array(W * (NY + 1));
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const v = F(x0 + i * S0, y0 + j * S0); G[j * W + i] = (i && j && i < NX && j < NY) ? v : Math.max(v, .01); }
  const g = (i, j) => G[j * W + i], segs = [], lp = (A, B, a, b) => { const t = a / (a - b); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; };
  const T = { 1: 'lt', 2: 'tr', 3: 'lr', 4: 'rb', 6: 'tb', 7: 'lb', 8: 'bl', 9: 'bt', 11: 'br', 12: 'rl', 13: 'rt', 14: 'tl' };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = g(i, j), b = g(i + 1, j), c = g(i + 1, j + 1), d = g(i, j + 1), k = (a < 0) | (b < 0) << 1 | (c < 0) << 2 | (d < 0) << 3; if (!k || k === 15) continue;
    const A = [x0 + i * S0, y0 + j * S0], B = [A[0] + S0, A[1]], C = [A[0] + S0, A[1] + S0], D = [A[0], A[1] + S0];
    const e = { t: lp(A, B, a, b), r: lp(B, C, b, c), b: lp(D, C, d, c), l: lp(A, D, a, d) };
    if (k === 5) { segs.push([e.l, e.t], [e.r, e.b]); continue; } if (k === 10) { segs.push([e.t, e.r], [e.b, e.l]); continue; }
    segs.push([e[T[k][0]], e[T[k][1]]]);
  }
  const key = p => Math.round(p[0] * 64) + ',' + Math.round(p[1] * 64), M = new Map();
  segs.forEach((s, n) => { const k = key(s[0]); if (!M.has(k)) M.set(k, []); M.get(k).push(n); });
  const used = new Uint8Array(segs.length), out = [];
  for (let n = 0; n < segs.length; n++) { if (used[n]) continue; const L = [segs[n][0]]; let c = n;
    while (c != null && !used[c]) { used[c] = 1; const e2 = segs[c][1]; L.push(e2); c = (M.get(key(e2)) || []).find(m => !used[m]); }
    if (L.length < 4) continue; out.push(simplify(chaikin(simplify(L.slice(0, -1), S0 * .12), 2), S0 * .06)); }
  return out;
}
function simplify(L, tol) { if (L.length < 6) return L; const keep = new Uint8Array(L.length); keep[0] = keep[L.length - 1] = 1; const st = [[0, L.length - 1]];   // RDP (더글러스 · 퍼커)
  while (st.length) { const [i, j] = st.pop(); let m = -1, md = tol; for (let k = i + 1; k < j; k++) { const d = segD(L[k][0], L[k][1], L[i][0], L[i][1], L[j][0], L[j][1]); if (d > md) { md = d; m = k; } } if (m > 0) { keep[m] = 1; st.push([i, m], [m, j]); } }
  return L.filter((_, i) => keep[i]); }
function chaikin(p, n) { for (let r = 0; r < n; r++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]], [.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); } p = o; } return p; }
const newStep = (t, has) => ({ t, on: true, v: Object.assign(JSON.parse(JSON.stringify(P[t].d)), P[t].prim && has ? { mode: '＋ 합', sk: 0 } : {}) });
/* 첫 놓기 = 합치기 없음 · 그다음 놓기 = 합치기 칸 (순서를 바꿔도 맞춰요) */
function fixModes(steps) { let first = true; for (const st of steps) if (P[st.t] && P[st.t].prim) { if (first) { delete st.v.mode; delete st.v.sk; first = false; } else if (!st.v.mode) { st.v.mode = '＋ 합'; st.v.sk = 0; } } }

window.ShapeKit = { P, CATS, COMB, compile, loops, newStep, fixModes };
})();
