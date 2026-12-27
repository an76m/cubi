/* 말랑달콤 다이어리 - js/shapekit.js
   💠 모양 엔진 (도련 12-20 '이미 조합된 것 말고 부품 단계로 조합 · 초등학교부터 대학교까지 수학을 최대한 · 모양 · 패턴에 관련된 건 다')
   - 모양 하나 = 쌓은 차례 (steps : [{ t = 부품 이름, on, v = 값 }]) → 거리장 하나 (안 = 음수) → 0 인 경계선 = 고리들 (마칭 스퀘어)
   - 부품 = 가장 작은 원리만 (완성 모양 부품 없음) · 서랍 다섯 = ● 놓기 · 〰 곡선 · 🔧 바꾸기 · 🔁 되풀이 · 🧩 무늬
     놓기 · 곡선 = 앞에 쌓인 것과 ＋ 합 · － 빼기 · ∩ 겹친 곳 + 🫧 말랑함 (smooth min) / 바꾸기 · 되풀이 · 무늬 = 지금까지 쌓인 것 전체
   - 손잡이 hd(v) = 종이 위에서 끄는 점 (부품 자기 좌표) : { id, p, o = 선 시작, c = 색 y 노랑 자리 · g 초록 크기 · b 파랑 각도 · p 분홍 그 밖, lab, set(v, q) }
     + 안내선 gd(v) = 점 목록들 · 바꾸기 부품 fw / bw = 점을 앞으로 · 뒤로 (뒤 단계 손잡이를 제자리에 그리려고)
   - 예시 REC = 💡 예시 보기 (js/padtour.js 가 클릭 순서로 · js/padtourview.js 가 미리보기 그림으로) · 같은 자료 하나
   - 좌표 = 모양 좌표 (종이 짧은 쪽 = 300 칸) · 그림판 (js/padpaint.js 💠 모양 모드) 이 종이 좌표로 옮겨 ✒️ 곡선 모양으로 굳혀요
   - 화면 · 저장 없음 (계산만) */
(function () {
'use strict';
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, len = Math.hypot;
/* ☁️ 구름 무늬 잡음 = js/glshape.js hu · vnS · fbS 와 같은 식 (점마다 같은 값) */
const huJ = (a, b, s) => { let x = Math.floor(a) >>> 0, y = Math.floor(b) >>> 0, z = Math.floor(s * 16) >>> 0; x = (Math.imul(x, 1664525) + 1013904223) >>> 0; y = (Math.imul(y, 1664525) + 1013904223) >>> 0; z = (Math.imul(z, 1664525) + 1013904223) >>> 0;
  x = (x + Math.imul(y, z)) >>> 0; y = (y + Math.imul(z, x)) >>> 0; z = (z + Math.imul(x, y)) >>> 0; x = (x ^ x >>> 16) >>> 0; y = (y ^ y >>> 16) >>> 0; z = (z ^ z >>> 16) >>> 0; x = (x + Math.imul(y, z)) >>> 0; return (x & 0xffffff) / 16777216; };
const vnJ = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return mix(mix(huJ(i, j, s), huJ(i + 1, j, s), fx), mix(huJ(i, j + 1, s), huJ(i + 1, j + 1, s), fx), fy); };
const fbJ = (x, y, s, o) => { let a = .5, t = 0, w = 0; for (let i = 0; i < o; i++) { t += a * vnJ(x, y, s); w += a; x = x * 2.03 + 7.1; y = y * 2.03 + 7.1; a *= .5; } return t / w; };
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* 말랑 합치기 (거리장 smooth min) */
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
const COMB = { '＋ 합': (a, b, k) => smin(a, b, k), '－ 빼기': (a, b, k) => smax(a, -b, k), '∩ 겹친 곳': (a, b, k) => smax(a, b, k) };
/* 펄린 노이즈 (기울기 노이즈) + 겹쳐 쌓기 (fbm) */
const hsh = (x, y, s) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const grd = (ix, iy, s, x, y) => { const a = hsh(ix, iy, s) * TAU; return Math.cos(a) * x + Math.sin(a) * y; };
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
const perlin = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = fade(xf), v = fade(yf);
  return mix(mix(grd(xi, yi, s, xf, yf), grd(xi + 1, yi, s, xf - 1, yf), u), mix(grd(xi, yi + 1, s, xf, yf - 1), grd(xi + 1, yi + 1, s, xf - 1, yf - 1), u), v) * 1.4; };
const fbm = (x, y, s, o) => { let a = 0, w = 1, f = 1, t = 0; for (let i = 0; i < o; i++) { a += w * perlin(x * f, y * f, s + i * 13); t += w; w *= .5; f *= 2; } return a / t; };
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return len(px - ax - dx * t, py - ay - dy * t); };
const rotIn = (x, y, a) => { const c = Math.cos(-a), s = Math.sin(-a); return [x * c - y * s, x * s + y * c]; };
const rotP = (x, y, a) => rotIn(x, y, -a);
/* 점 목록 → 거리 (선 = 열린 길 · 면 = 닫힌 다각형 · 안 = 음수 · 홀짝 규칙) */
const toSegs = (Q, closed) => { const S = []; for (let i = 1; i < Q.length; i++) S.push([Q[i - 1][0], Q[i - 1][1], Q[i][0], Q[i][1], Q[i - 1][2] || 0]); if (closed && Q.length > 2) { const a = Q[Q.length - 1], b = Q[0]; S.push([a[0], a[1], b[0], b[1], 0]); } return S; };
const lineD = Q => segGrid(toSegs(Q), 40);
const polyS = V => { const S = toSegs(V, true), G = segGrid(S, 40); if (CAP) CAP[CAP.length - 1].closed = true; let y0 = 1e9, y1 = -1e9; S.forEach(s => { y0 = Math.min(y0, s[1], s[3]); y1 = Math.max(y1, s[1], s[3]); });   // 안 · 밖 = 가로줄 칸마다 걸친 변만 세요
  const NB = 64, H = (y1 - y0) / NB || 1, B = Array.from({ length: NB }, () => []); S.forEach(s => { const a = Math.max(0, Math.floor((Math.min(s[1], s[3]) - y0) / H)), b = Math.min(NB - 1, Math.floor((Math.max(s[1], s[3]) - y0) / H)); for (let j = a; j <= b; j++) B[j].push(s); });
  return (x, y) => { const d = G(x, y), j = Math.floor((y - y0) / H); if (j < 0 || j >= NB) return d; let ins = false; for (const s of B[j]) if ((s[3] > y) !== (s[1] > y) && x < (s[0] - s[2]) * (y - s[3]) / (s[1] - s[3]) + s[2]) ins = !ins; return ins ? -d : d; }; };
/* ◉ 네모 모서리마다 둥글게 = 꼭짓점 넷 → 둘레 점 (모서리 = 두 변을 c% 만큼 이은 2차 곡선 · 100% = 변 가운데까지 → 마름모가 꽃잎) */
function boxPin(v, c) { const geo = v => { const sx = c === 1 || c === 2 ? 1 : -1, sy = c >= 2 ? 1 : -1, m = Math.min(v.w, v.h) / 2; return { A: [sx * v.w / 2, sy * v.h / 2], u: [sx * Math.SQRT1_2, sy * Math.SQRT1_2], m }; };   // ◉ 네모 모서리 핀 = 모서리 바깥 대각선 위 · 안쪽으로 당기면 그 모서리만 둥글게 (c1 ~ c4 % · 서로 안 겹쳐요 · 도련 12-21)
  const { A, u, m } = geo(v), d = 30 - (v['c' + (c + 1)] || 0) / 100 * 22, [X, Y] = rotP(A[0] + u[0] * d, A[1] + u[1] * d, (v.rot || 0) * D2R);
  return { id: 'c' + (c + 1), k: ['c' + (c + 1)], p: [v.x + X, v.y + Y], c: 'p', lab: ['왼위', '오른위', '오른아래', '왼아래'][c], set: (v, q) => { if (v.rr > 0) { const m0 = Math.min(v.w, v.h) / 2 || 1, pc = Math.min(100, Math.round(v.rr / m0 * 100)); ['c1', 'c2', 'c3', 'c4'].forEach(k => { v[k] = Math.max(v[k] || 0, pc); }); v.rr = 0; }   // 핀을 잡으면 모두 둥글게 → 모서리마다 값으로 옮기고 0 (모양은 그대로 · 도련 12-21)
    const G = geo(v), [lx, ly] = rotIn(q[0] - v.x, q[1] - v.y, (v.rot || 0) * D2R), t = 30 - ((lx - G.A[0]) * G.u[0] + (ly - G.A[1]) * G.u[1]); v['c' + (c + 1)] = clamp(Math.round(t / 22 * 100), 0, 100); } }; }
function boxCorners(v) { const V = [[-v.w / 2, -v.h / 2], [v.w / 2, -v.h / 2], [v.w / 2, v.h / 2], [-v.w / 2, v.h / 2]], R = [v.c1, v.c2, v.c3, v.c4].map(c => (c || 0) / 100), rr = v.rr || 0, out = [];
  for (let i = 0; i < 4; i++) { const P0 = V[(i + 3) % 4], P1 = V[i], P2 = V[(i + 1) % 4], l0 = len(P0[0] - P1[0], P0[1] - P1[1]), l1 = len(P2[0] - P1[0], P2[1] - P1[1]), d = Math.max(R[i] * Math.min(l0, l1) / 2, Math.min(rr, Math.min(l0, l1) / 2));   // 모서리 = 모두 둥글게 (rr) 와 그 모서리 핀 중 큰 쪽 (핀을 밖으로 빼도 갑자기 다 둥글어지지 않게 · 도련 12-21)
    if (d < .01) { out.push(P1); continue; } const A = [P1[0] + (P0[0] - P1[0]) / l0 * d, P1[1] + (P0[1] - P1[1]) / l0 * d], B = [P1[0] + (P2[0] - P1[0]) / l1 * d, P1[1] + (P2[1] - P1[1]) / l1 * d];
    const C = [A[0] + B[0] - P1[0], A[1] + B[1] - P1[1]], a0 = Math.atan2(A[1] - C[1], A[0] - C[0]); let a1 = Math.atan2(B[1] - C[1], B[0] - C[0]); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;   // 네모 모서리 = 참 원호 (모두 둥글게 막대와 똑같은 모양)
    for (let k = 0; k <= 20; k++) { const t = a0 + (a1 - a0) * k / 20; out.push([C[0] + d * Math.cos(t), C[1] + d * Math.sin(t)]); } }
  return out; }
/* 🧮 선분이 많을 때 (L-시스템 · 들로네) = 칸마다 가까운 선분만 (멀면 칸 크기만큼 = 바깥) */
let CAP = null;   // ⚡ 모양 (js/glshape.js) = 점 부품의 선분을 그대로 받아 가요 (segsOf · 거리 셈은 셰이더가)
function segGrid(S, pad) {
  if (CAP) CAP.push({ S, closed: false });
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; S.forEach(s => { x0 = Math.min(x0, s[0], s[2]); y0 = Math.min(y0, s[1], s[3]); x1 = Math.max(x1, s[0], s[2]); y1 = Math.max(y1, s[1], s[3]); });
  if (!S.length) return () => 1e3;
  const C = Math.max(4, Math.max(x1 - x0, y1 - y0) / 40); x0 -= C + pad; y0 -= C + pad; x1 += C + pad; y1 += C + pad;
  const NX = Math.ceil((x1 - x0) / C), NY = Math.ceil((y1 - y0) / C), G = Array.from({ length: NX * NY }, () => []), r = C + pad;
  S.forEach((s, n) => { const a = Math.max(0, Math.floor((Math.min(s[0], s[2]) - r - x0) / C)), b = Math.min(NX - 1, Math.floor((Math.max(s[0], s[2]) + r - x0) / C)), c = Math.max(0, Math.floor((Math.min(s[1], s[3]) - r - y0) / C)), d = Math.min(NY - 1, Math.floor((Math.max(s[1], s[3]) + r - y0) / C));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) G[j * NX + i].push(n); });
  return (x, y) => { const i = Math.floor((x - x0) / C), j = Math.floor((y - y0) / C); if (i < 0 || j < 0 || i >= NX || j >= NY) return Math.max(x0 - x, x - x1, y0 - y, y - y1, 0) + r;
    const L = G[j * NX + i]; if (!L.length) return r; let d = 1e9; for (const n of L) { const s = S[n], dd = segD(x, y, s[0], s[1], s[2], s[3]) - (s[4] || 0); if (dd < d) d = dd; } return Math.min(d, r); };
}
/* 🟪 칸 도트 (벡터 도트 · 도련 12-26) : 자료 = pal 색 목록 · px = [왼쪽 칸, 위 칸, 가로 칸 수, 글자 줄] (글자 하나 = 칸 하나 · . = 빈칸 · 1 ~ z = pal 차례) · 칸 자리 = 종이 가운데가 0 · -16 ~ 15
   붙은 칸 = 한 덩어리 둘레 · 테두리 = 둘레를 따라 w 칸 굵기 (모서리 = 각지게) */
const DOT_M = 35, DOT_H = 16, isHex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
function dotDec(v) { const M = new Map(), pal = Array.isArray(v && v.pal) ? v.pal : [], q = v && v.px; if (!Array.isArray(q) || typeof q[3] !== 'string') return M; const x0 = Math.round(+q[0]) || 0, y0 = Math.round(+q[1]) || 0, w = clamp(Math.round(+q[2]) || 1, 1, DOT_H * 2);
  for (let i = 0; i < q[3].length && i < 1024; i++) { const n = parseInt(q[3][i], 36), c = pal[n - 1], x = x0 + i % w, y = y0 + Math.floor(i / w); if (n > 0 && isHex(c) && x >= -DOT_H && y >= -DOT_H && x < DOT_H && y < DOT_H) M.set(x + ',' + y, c.toLowerCase()); } return M; }
function dotEnc(M) { if (!M.size) return { pal: [], px: null }; let x0 = 99, y0 = 99, x1 = -99, y1 = -99; const n = {}; M.forEach((c, k) => { const [x, y] = k.split(',').map(Number); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); n[c] = (n[c] || 0) + 1; });
  const pal = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, DOT_M); let t = ''; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = pal.indexOf(M.get(x + ',' + y)); t += j < 0 ? '.' : (j + 1).toString(36); } return { pal, px: [x0, y0, x1 - x0 + 1, t] }; }
function dotLoops(has, keys) { const E = new Map(), add = (x, y, bx, by, d) => { const k = x + ',' + y; if (!E.has(k)) E.set(k, []); E.get(k).push({ x: bx, y: by, d }); };   // 칸들 → 바깥 둘레 길 (안쪽 변은 없어요 · 모서리만 닿은 칸 = 따로)
  keys.forEach(([x, y]) => { if (!has(x, y - 1)) add(x, y, x + 1, y, 0); if (!has(x + 1, y)) add(x + 1, y, x + 1, y + 1, 1); if (!has(x, y + 1)) add(x + 1, y + 1, x, y + 1, 2); if (!has(x - 1, y)) add(x, y + 1, x, y, 3); });
  const out = []; for (const [k0, L0] of E) while (L0.length) { let e = L0.pop(); const s = k0.split(',').map(Number), d0 = e.d, P0 = [s]; let d = d0;
    for (;;) { const k = e.x + ',' + e.y, L = E.get(k); let i = L.findIndex(q => q.d === (d + 1) % 4); if (i < 0) { if (k === k0) break; i = L.findIndex(q => q.d === d); if (i < 0) i = L.findIndex(q => q.d === (d + 3) % 4); if (i < 0) break; } const n = L.splice(i, 1)[0]; if (n.d !== d) P0.push([e.x, e.y]); e = n; d = n.d; }
    if (d === d0) P0.shift(); out.push(P0); }
  return out; }
const DOTG = new Map();
function dotGeo(v) { const w = clamp(+v.w || 0, 0, .98), key = JSON.stringify([v.px, (v.pal || []).length, w]); if (DOTG.has(key)) return DOTG.get(key);   // A = 테두리까지 바깥 둘레 (칸 1 = 1) · 변 [x0, y0, x1, y1]
  const M = dotDec(v), f = (x, y) => M.has(x + ',' + y), cells = [...M.keys()].map(k => k.split(',').map(Number)), segs = (Ls, m) => { const S = []; Ls.forEach(Q => Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; S.push([m(a[0]), m(a[1]), m(b[0]), m(b[1])]); })); return S; }; let o;
  if (!(w > 0)) { const S = segs(dotLoops(f, cells), a => a); o = { M, w, A: S }; }
  else { const all = new Map(), put = (x, y) => all.set(x + ',' + y, [x, y]);   // 줄 하나 = 두 칸 (짝수 = 테두리 자리 · 홀수 = 칸 속)
    cells.forEach(([i, j]) => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) put(2 * i + a, 2 * j + b); });
    const m = a => a % 2 ? (a - 1) / 2 + w / 2 : a / 2 - w / 2, L = Q => segs(dotLoops((x, y) => Q.has(x + ',' + y), [...Q.values()]), m); o = { M, w, A: L(all) }; }
  DOTG.set(key, o); if (DOTG.size > 40) DOTG.delete(DOTG.keys().next().value); return o; }
const ringPts = (cx, cy, r, n = 48) => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(i / n * TAU), cy + r * Math.sin(i / n * TAU)]);

/* ───────── 🧰 손잡이 만들기 ───────── */
const hC = v => ({ id: 'c', p: [v.x, v.y], c: 'y', lab: '자리', set: (v, q) => { v.x = q[0]; v.y = q[1]; } });
const hR = (v, k, lab, a = 0, mul = 1) => { const c = Math.cos(a), s = Math.sin(a); return { id: k, p: [v.x + c * v[k] / mul, v.y + s * v[k] / mul], o: [v.x, v.y], c: 'g', lab, set: (v, q) => { v[k] = len(q[0] - v.x, q[1] - v.y) * mul; } }; };
const hA = (v, k, R, lab = '돌리기', base = 0) => { const a = (v[k] + base) * D2R; return { id: k, p: [v.x + R * Math.cos(a), v.y + R * Math.sin(a)], o: [v.x, v.y], c: 'b', lab, set: (v, q) => { v[k] = Math.round(Math.atan2(q[1] - v.y, q[0] - v.x) / D2R - base); while (v[k] > 180) v[k] -= 360; while (v[k] < -180) v[k] += 360; } }; };

/* ───────── 🧰 부품 (cat = 서랍 · lv = 배우는 때 · n = 짧은 이름 · m = 수학 · f = 막대 [키, 이름, 최소, 최대, 칸, 단위] · sel = [키, 이름, [고르기]] · ic = 아이콘 선) ─────────
   prim = 놓기 (앞에 쌓인 것과 합 · 빼기 · 겹친 곳 · 말랑함) / op = 지금까지 쌓인 것 전체를 바꿔요 */
const POS = [['x', '가로 자리', -150, 150, 1], ['y', '세로 자리', -150, 150, 1]];
const P = {
  /* ● 놓기 */
  circle: { cat: '놓기', lv: '초', n: '원', ic: 'M12 4a8 8 0 110 16 8 8 0 010-16z', m: '가운데에서 같은 거리 = 원 · √(x² + y²) − r (피타고라스)', prim: 1, f: [...POS, ['r', '반지름', 1, 150, 1]], d: { x: 0, y: 0, r: 40 },
    fn: v => (x, y) => len(x - v.x, y - v.y) - v.r, hd: v => [hC(v), hR(v, 'r', '반지름')] },
  box: { cat: '놓기', lv: '초', n: '네모', ic: 'M5 6h14v12H5z', m: '직사각형 · 가로 × 세로 · 모서리를 둥글게 · ◉ 모서리마다 따로 둥글게 (마름모 → 꽃잎)', prim: 1, f: [...POS, ['w', '가로', 2, 300, 1], ['h', '세로', 2, 300, 1], ['rr', '모서리 둥글게', 0, 80, 1], ['rot', '기울기', -180, 180, 1, '°'], ['c1', '왼위 둥글게', 0, 100, 1, '%'], ['c2', '오른위 둥글게', 0, 100, 1, '%'], ['c3', '오른아래 둥글게', 0, 100, 1, '%'], ['c4', '왼아래 둥글게', 0, 100, 1, '%']], d: { x: 0, y: 0, w: 80, h: 80, rr: 0, rot: 0, c1: 0, c2: 0, c3: 0, c4: 0 },
    fn: v => { if (v.c1 || v.c2 || v.c3 || v.c4) { const Q = boxCorners(v), a = v.rot * D2R; return polyS(Q.map(([x, y]) => { const [X, Y] = rotP(x, y, a); return [v.x + X, v.y + Y]; })); }   // ◉ 모서리마다 따로 = 둘레를 점으로 (도련 12-20 '마름모 모서리를 끌어 꽃잎')
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R), r = Math.min(v.rr, v.w / 2, v.h / 2), qx = Math.abs(lx) - v.w / 2 + r, qy = Math.abs(ly) - v.h / 2 + r; return len(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }; },
    hd: v => { const [cx, cy] = rotP(v.w / 2, v.h / 2, v.rot * D2R), a = v.rot * D2R; return [hC(v), { id: 'wh', p: [v.x + cx, v.y + cy], o: [v.x, v.y], c: 'g', lab: '크기', set: (v, q) => { const [lx, ly] = rotIn(q[0] - v.x, q[1] - v.y, v.rot * D2R); v.w = Math.abs(lx) * 2; v.h = Math.abs(ly) * 2; } }, hA(v, 'rot', len(v.w, v.h) / 2 + 22, '돌리기', -90), ...[0, 1, 2, 3].map(c => boxPin(v, c))]; } },   // ◉ 모서리 핀 = 변 위 · 변 따라 끌면 그 모서리만 둥글게 (모양 안을 가리지 않게 · 도련 12-20)
  poly: { cat: '놓기', lv: '초', n: '다각형', ic: 'M12 4l8 15H4z', m: '꼭짓점 n 개 · 한 바퀴 360° ÷ n 씩', prim: 1, f: [...POS, ['n', '꼭짓점 수', 3, 12, 1], ['r', '크기', 2, 150, 1], ['rr', '모서리 둥글게', 0, 40, 1], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, n: 3, r: 50, rr: 0, rot: 0 },
    fn: v => { const an = Math.PI / v.n, R = Math.max(1, v.r - v.rr / Math.cos(an)), V = []; for (let i = 0; i < v.n; i++) { const t = i * 2 * an; V.push([R * Math.sin(t), -R * Math.cos(t)]); } const S = polyS(V);
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly) - v.rr; }; },
    hd: v => [hC(v), hR(v, 'r', '크기', (v.rot - 90) * D2R), hA(v, 'rot', v.r + 24, '돌리기', -90 + 180 / v.n)] },
  star: { cat: '놓기', lv: '초', n: '별', ic: 'M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.4l6.4-.6z', m: '바깥 점 · 안쪽 점을 번갈아 · 한 칸 = 180° ÷ n', prim: 1, f: [...POS, ['n', '뿔 수', 3, 16, 1], ['r', '크기', 4, 150, 1], ['ri', '안쪽 비율', .15, 1, .01], ['rr', '모서리 둥글게', 0, 20, .5], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, n: 5, r: 55, ri: .45, rr: 0, rot: 0 },
    fn: v => { const V = []; for (let i = 0; i < v.n * 2; i++) { const t = i * Math.PI / v.n, q = i % 2 ? v.r * v.ri : v.r; V.push([q * Math.sin(t), -q * Math.cos(t)]); } const S = polyS(V);
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly) - v.rr; }; },
    hd: v => { const a = (v.rot - 90 + 180 / v.n) * D2R, ri = v.r * v.ri; return [hC(v), hR(v, 'r', '크기', (v.rot - 90) * D2R), { id: 'ri', p: [v.x + ri * Math.cos(a), v.y + ri * Math.sin(a)], o: [v.x, v.y], c: 'g', lab: '안쪽', set: (v, q) => { v.ri = len(q[0] - v.x, q[1] - v.y) / v.r; } }]; } },
  arc: { cat: '놓기', lv: '초', n: '부채꼴', ic: 'M12 12V4a8 8 0 017.6 10.5z', m: '각도만큼 자른 원 · 호의 길이 = 2πr × 각 ÷ 360', prim: 1, f: [...POS, ['r', '반지름', 4, 150, 1], ['ri', '안쪽 구멍', 0, 140, 1], ['span', '벌린 각', 5, 360, 1, '°'], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, r: 60, ri: 0, span: 90, rot: 0 },
    fn: v => { const ri = Math.min(v.ri, v.r - 1);
      if (v.span >= 359.5) return ri > 0 ? (x, y) => Math.abs(len(x - v.x, y - v.y) - (v.r + ri) / 2) - (v.r - ri) / 2 : (x, y) => len(x - v.x, y - v.y) - v.r;
      const V = [], n = Math.max(8, Math.round(v.span / 4)), a0 = (v.rot - 90 - v.span / 2) * D2R, a1 = (v.rot - 90 + v.span / 2) * D2R;
      for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); V.push([v.r * Math.cos(a), v.r * Math.sin(a)]); }
      if (ri > 0) for (let i = n; i >= 0; i--) { const a = mix(a0, a1, i / n); V.push([ri * Math.cos(a), ri * Math.sin(a)]); } else V.push([0, 0]);
      const S = polyS(V); return (x, y) => S(x - v.x, y - v.y); },
    hd: v => { const a1 = (v.rot - 90 + v.span / 2) * D2R; return [hC(v), hR(v, 'r', '반지름', (v.rot - 90) * D2R), { id: 'span', p: [v.x + v.r * Math.cos(a1), v.y + v.r * Math.sin(a1)], o: [v.x, v.y], c: 'b', lab: '벌리기', set: (v, q) => { let d = Math.atan2(q[1] - v.y, q[0] - v.x) / D2R - (v.rot - 90); d = ((d % 360) + 360) % 360; v.span = Math.max(5, Math.round(d * 2 > 360 ? 360 : d * 2)); } }]; } },
  bar: { cat: '놓기', lv: '초', n: '막대', ic: 'M5 18L19 6', m: '선분 + 두께 = 선분까지 거리 ≤ 두께 ÷ 2', prim: 1, f: [...POS, ['l', '길이', 0, 300, 1], ['t', '두께', 1, 60, 1], ['a', '각도', -180, 180, 1, '°']], d: { x: 0, y: 0, l: 120, t: 10, a: 0 },
    fn: v => { const c = Math.cos(v.a * D2R) * v.l / 2, s = Math.sin(v.a * D2R) * v.l / 2; return (x, y) => segD(x, y, v.x - c, v.y - s, v.x + c, v.y + s) - v.t / 2; },
    hd: v => { const a = v.a * D2R; return [hC(v), { id: 'end', p: [v.x + Math.cos(a) * v.l / 2, v.y + Math.sin(a) * v.l / 2], o: [v.x, v.y], c: 'g', lab: '길이', set: (v, q) => { v.l = len(q[0] - v.x, q[1] - v.y) * 2; v.a = Math.round(Math.atan2(q[1] - v.y, q[0] - v.x) / D2R); } }]; } },
  /* 〰 곡선 = 식으로 그리기 */
  graph: { cat: '곡선', lv: '중', n: '그래프', ic: 'M3 12c3-7 6-7 9 0s6 7 9 0', m: 'y = A·sin(fx + φ) + B·x² (함수 그래프 · 삼각함수 · 이차함수)', prim: 1, f: [...POS, ['w', '폭', 10, 300, 1], ['A', '물결 높이 A', 0, 80, 1], ['f', '물결 수 f', 0, 8, .1], ['ph', '밀기 φ', 0, 360, 1, '°'], ['B', '휘기 B', -60, 60, 1], ['t', '두께', 1, 50, 1], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, w: 220, A: 20, f: 2, ph: 0, B: 0, t: 10, rot: 0 },
    fn: v => { const N = 160, Q = []; for (let i = 0; i <= N; i++) { const u = i / N - .5, X = u * v.w; Q.push([X, -(v.A * Math.sin(u * v.f * TAU + v.ph * D2R) + v.B * u * u * 4)]); } const S = lineD(Q); return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly) - v.t / 2; }; },
    hd: v => { const [ex, ey] = rotP(v.w / 2, 0, v.rot * D2R), [ax, ay] = rotP(0, -v.A, v.rot * D2R); return [hC(v), { id: 'w', p: [v.x + ex, v.y + ey], o: [v.x, v.y], c: 'g', lab: '폭', set: (v, q) => { const [lx] = rotIn(q[0] - v.x, q[1] - v.y, v.rot * D2R); v.w = Math.abs(lx) * 2; } }, { id: 'A', p: [v.x + ax, v.y + ay], c: 'p', lab: '물결 높이', set: (v, q) => { const [, ly] = rotIn(q[0] - v.x, q[1] - v.y, v.rot * D2R); v.A = Math.abs(ly); } }]; } },
  spiral: { cat: '곡선', lv: '고', n: '나선', ic: 'M12 12a1.5 1.5 0 102-1.5 3.5 3.5 0 10-3.5 4.5 6 6 0 107-8', m: '로그 나선 r = a·e^(bθ) (지수 · 로그) · 앵무조개 · 소용돌이', prim: 1, f: [...POS, ['a', '시작 반지름 a', 1, 40, 1], ['b', '벌어짐 b', .02, .4, .01], ['turns', '바퀴 수', .5, 6, .1], ['t', '두께', 1, 30, 1], ['tt', '끝으로 갈수록 두껍게', 0, 3, .1], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, a: 4, b: .18, turns: 3, t: 6, tt: 1, rot: 0 },
    fn: v => { const N = 260, Q = []; for (let i = 0; i <= N; i++) { const th = i / N * v.turns * TAU, r = v.a * Math.exp(v.b * th); Q.push([r * Math.cos(th), r * Math.sin(th), v.t / 2 * (1 + v.tt * i / N)]); } const S = lineD(Q);
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly); }; },
    hd: v => { const th = v.turns * TAU, r = v.a * Math.exp(v.b * th), [ex, ey] = rotP(r * Math.cos(th), r * Math.sin(th), v.rot * D2R); return [hC(v), { id: 'turns', p: [v.x + ex, v.y + ey], o: [v.x, v.y], c: 'g', lab: '바퀴', set: (v, q) => { const [lx, ly] = rotIn(q[0] - v.x, q[1] - v.y, v.rot * D2R), rr = len(lx, ly), base = Math.atan2(ly, lx); let best = v.turns, bd = 1e9; for (let k = 0; k < 7; k++) { const t = (base + k * TAU) / TAU; if (t < .5 || t > 6) continue; const e = Math.abs(v.a * Math.exp(v.b * t * TAU) - rr); if (e < bd) { bd = e; best = t; } } v.turns = best; } }]; } },
  polar: { cat: '곡선', lv: '고', n: '장미', ic: 'M12 12c-4-8 4-8 0 0 8-4 8 4 0 0 4 8-4 8 0 0-8 4-8-4 0 0', m: '극좌표 r(θ) = R·(1 + A·cos kθ) + B·sin mθ · 장미꽃 곡선 · 레이스', prim: 1, f: [...POS, ['R', '기본 반지름 R', 5, 140, 1], ['A', 'cos 세기 A', 0, 1, .01], ['k', '꽃잎 k', 0, 16, 1], ['B', 'sin 세기 B', 0, 40, 1], ['m', '잔물결 m', 0, 24, 1], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, R: 60, A: .3, k: 5, B: 0, m: 0, rot: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R), th = Math.atan2(lx, -ly), r = v.R * (1 + v.A * Math.cos(v.k * th)) + v.B * Math.sin(v.m * th); return (len(lx, ly) - Math.max(0, r)) * .7; },
    hd: v => [hC(v), hR(v, 'R', '반지름', (v.rot - 90) * D2R + Math.PI / Math.max(1, v.k)), hA(v, 'rot', v.R * (1 + v.A) + 18, '돌리기', -90)] },
  lissa: { cat: '곡선', lv: '고', n: '리사주', ic: 'M4 12c0-9 16 9 16 0S4 21 4 12', m: 'x = A·sin(at + δ) · y = B·sin(bt) (매개변수 곡선 · 진동 두 개)', prim: 1, f: [...POS, ['A', '가로 크기', 5, 150, 1], ['B', '세로 크기', 5, 150, 1], ['a', '가로 빠르기 a', 1, 9, 1], ['b', '세로 빠르기 b', 1, 9, 1], ['dl', '어긋남 δ', 0, 180, 1, '°'], ['t', '두께', 1, 30, .5]], d: { x: 0, y: 0, A: 80, B: 70, a: 3, b: 2, dl: 90, t: 5 },
    fn: v => { const Q = []; for (let i = 0; i <= 480; i++) { const t = i / 480 * TAU; Q.push([v.A * Math.sin(v.a * t + v.dl * D2R), v.B * Math.sin(v.b * t)]); } const S = lineD(Q); return (x, y) => S(x - v.x, y - v.y) - v.t / 2; },
    hd: v => [hC(v), { id: 'AB', p: [v.x + v.A, v.y + v.B], o: [v.x, v.y], c: 'g', lab: '크기', set: (v, q) => { v.A = Math.abs(q[0] - v.x); v.B = Math.abs(q[1] - v.y); } }], gd: v => [[[v.x - v.A, v.y - v.B], [v.x + v.A, v.y - v.B], [v.x + v.A, v.y + v.B], [v.x - v.A, v.y + v.B], [v.x - v.A, v.y - v.B]]] },
  bezier: { cat: '곡선', lv: '대', n: '베지어', ic: 'M4 18C7 5 17 19 20 6 M4 18L7 5 M20 6l-3 13', m: '3차 베지어 B(t) = (1−t)³P₀ + 3(1−t)²tP₁ + 3(1−t)t²P₂ + t³P₃ · 굵기는 법선(미분) 쪽으로', prim: 1, sel: [['k', '모양', ['선', '면']]], f: [['t0', '시작 굵기', 0, 60, .5], ['t1', '끝 굵기', 0, 60, .5]], d: { k: '선', x0: -100, y0: 40, x1: -50, y1: -90, x2: 50, y2: 90, x3: 100, y3: -40, t0: 14, t1: 4 },
    fn: v => { const Q = []; for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; Q.push([a * v.x0 + b * v.x1 + c * v.x2 + d * v.x3, a * v.y0 + b * v.y1 + c * v.y2 + d * v.y3, mix(v.t0, v.t1, t) / 2]); }
      return v.k === '면' ? polyS(Q) : lineD(Q); },
    hd: v => [0, 1, 2, 3].map(i => ({ id: 'p' + i, p: [v['x' + i], v['y' + i]], o: i === 1 ? [v.x0, v.y0] : i === 2 ? [v.x3, v.y3] : null, c: i === 0 || i === 3 ? 'y' : 'p', lab: i === 0 ? '시작' : i === 3 ? '끝' : '당기기', set: (v, q) => { v['x' + i] = q[0]; v['y' + i] = q[1]; } })) },
  fourier: { cat: '곡선', lv: '대', n: '푸리에', ic: 'M12 12a6 6 0 110 .1 M12 12l6-1 M18 11a2.5 2.5 0 110 .1', m: '도는 원 여러 개를 이어 붙이기 z(t) = Σ rₖ·e^(i·fₖ·t) (푸리에 급수 · 복소수)', prim: 1, sel: [['k', '모양', ['면', '선']]], f: [...POS, ['N', '원 개수', 1, 8, 1], ['R', '첫 원 반지름', 5, 120, 1], ['q', '줄어드는 비율', .1, 1, .01], ['s', '도는 배수', -8, 8, 1], ['t', '선 두께', 1, 30, .5], ['rot', '돌리기', -180, 180, 1, '°']], d: { k: '면', x: 0, y: 0, N: 3, R: 60, q: .35, s: -4, t: 5, rot: 0 },
    fn: v => { const Q = []; for (let i = 0; i <= 600; i++) { const t = i / 600 * TAU; let X = 0, Y = 0; for (let k = 0; k < v.N; k++) { const r = v.R * Math.pow(v.q, k), f = 1 + k * v.s; X += r * Math.cos(f * t - Math.PI / 2); Y += r * Math.sin(f * t - Math.PI / 2); } Q.push([X, Y]); }
      const S = v.k === '선' ? lineD(Q) : polyS(Q), w = v.k === '선' ? v.t / 2 : 0; return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly) - w; }; },
    hd: v => [hC(v), hR(v, 'R', '첫 원', (v.rot - 90) * D2R)],
    gd: v => { const o = []; let X = 0, Y = 0; for (let k = 0; k < v.N; k++) { const r = v.R * Math.pow(v.q, k), [cx, cy] = rotP(X, Y, v.rot * D2R); o.push(ringPts(v.x + cx, v.y + cy, r, 36)); const f = 1 + k * v.s; X += r * Math.cos(f * .6 - Math.PI / 2); Y += r * Math.sin(f * .6 - Math.PI / 2); } return o; } },
  lame: { cat: '곡선', lv: '대', n: '라메', ic: 'M12 4c7 0 8 1 8 8s-1 8-8 8-8-1-8-8 1-8 8-8z', m: '|x/a|ⁿ + |y/b|ⁿ = 1 (라메 곡선) · n 이 2 면 타원 · 클수록 네모 · 작을수록 별', prim: 1, f: [...POS, ['a', '가로 a', 5, 150, 1], ['b', '세로 b', 5, 150, 1], ['n', '지수 n', .3, 8, .05], ['rot', '기울기', -180, 180, 1, '°']], d: { x: 0, y: 0, a: 60, b: 60, n: 4, rot: 0 },
    fn: v => { const V = [], e = 2 / v.n; for (let i = 0; i < 240; i++) { const t = i / 240 * TAU, c = Math.cos(t), s = Math.sin(t); V.push([v.a * Math.sign(c) * Math.pow(Math.abs(c), e), v.b * Math.sign(s) * Math.pow(Math.abs(s), e)]); } const S = polyS(V);
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return S(lx, ly); }; },
    hd: v => { const [cx, cy] = rotP(v.a, v.b, v.rot * D2R); return [hC(v), { id: 'ab', p: [v.x + cx, v.y + cy], o: [v.x, v.y], c: 'g', lab: '크기', set: (v, q) => { const [lx, ly] = rotIn(q[0] - v.x, q[1] - v.y, v.rot * D2R); v.a = Math.abs(lx); v.b = Math.abs(ly); } }]; } },
  lsys: { cat: '곡선', lv: '대', n: 'L-시스템', ic: 'M12 21V11 M12 15l-5-5 M12 13l5-5 M7 10L5 6 M7 10l1-4 M17 8l-1-4 M17 8l3-2', m: '글자 바꿔 쓰기 규칙을 되풀이 (F → F+F−−F+F …) · 거북이가 따라 그려요 · 나무 · 코흐 눈송이 · 용 곡선', prim: 1, sel: [['k', '규칙', ['나무', '풀', '코흐', '용', '시어핀스키']]], f: [...POS, ['it', '되풀이 횟수', 1, 6, 1], ['S', '크기', 20, 300, 1], ['ang', '꺾는 각 (+ 더하기)', -30, 30, .5, '°'], ['t', '선 두께', .5, 12, .5], ['rot', '돌리기', -180, 180, 1, '°']], d: { k: '나무', x: 0, y: 0, it: 3, S: 200, ang: 0, t: 2.5, rot: 0 },
    fn: v => { const R = LSYS[v.k] || LSYS['나무'], it = Math.min(v.it, R.max); let s = R.ax; for (let i = 0; i < it; i++) { let o = ''; for (const ch of s) o += R.r[ch] != null ? R.r[ch] : ch; s = o; if (s.length > 60000) break; }
      const A = (R.a + v.ang) * D2R, st = []; let x = 0, y = 0, a = R.a0 * D2R; const S = [];
      for (const ch of s) { if (ch === 'F' || ch === 'G') { const nx = x + Math.cos(a), ny = y + Math.sin(a); S.push([x, y, nx, ny]); x = nx; y = ny; if (S.length > 6000) break; } else if (ch === '+') a += A; else if (ch === '-') a -= A; else if (ch === '[') st.push([x, y, a]); else if (ch === ']') [x, y, a] = st.pop(); }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; S.forEach(q => { x0 = Math.min(x0, q[0], q[2]); x1 = Math.max(x1, q[0], q[2]); y0 = Math.min(y0, q[1], q[3]); y1 = Math.max(y1, q[1], q[3]); });
      const k = v.S / Math.max(x1 - x0, y1 - y0, 1e-6), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, T = S.map(q => [(q[0] - mx) * k, (q[1] - my) * k, (q[2] - mx) * k, (q[3] - my) * k, v.t / 2]), G = segGrid(T, v.t);
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, v.rot * D2R); return G(lx, ly); }; },
    hd: v => [hC(v), hR(v, 'S', '크기', (v.rot + 45) * D2R, 2)] },
  /* 🔧 바꾸기 = 지금까지 쌓인 것 전체 */
  xf: { cat: '바꾸기', lv: '초', n: '선택', ic: 'M5 5h14v14H5z M12 2v4 M9 12h6 M12 9v6 M19 19l3 3', m: '옮기기 + 돌리기 + 늘이기 한 번에 · (x, y) → 늘이고 (sx·x, sy·y) → 회전 행렬 → 평행이동 (+ a, + b) · 노랑 = 옮기기 · 파랑 = 돌리기 · 초록 = 늘이기 (도련 12-20 \'관련 있는 것끼리 묶기\')', f: [['dx', '가로', -150, 150, 1], ['dy', '세로', -150, 150, 1], ['a', '각도', -180, 180, 1, '°'], ['sx', '가로 배', .1, 4, .05], ['sy', '세로 배', .1, 4, .05]], d: { dx: 0, dy: 0, a: 0, sx: 1, sy: 1 },   // ✋ 선택 = 옮기기 · 돌리기 · 늘이기 셋을 하나로
    op: (F, v) => (x, y) => { const [lx, ly] = rotIn(x - v.dx, y - v.dy, v.a * D2R); return F(lx / v.sx, ly / v.sy) * Math.min(v.sx, v.sy); },
    fw: v => q => { const [a, b] = rotP(q[0] * v.sx, q[1] * v.sy, v.a * D2R); return [a + v.dx, b + v.dy]; }, bw: v => q => { const [a, b] = rotIn(q[0] - v.dx, q[1] - v.dy, v.a * D2R); return [a / v.sx, b / v.sy]; },
    hd: v => { const R = 40, T = (x, y) => { const [X, Y] = rotP(x, y, v.a * D2R); return [v.dx + X, v.dy + Y]; }, rr = R * v.sy + 26;
      return [{ id: 'd', p: [v.dx, v.dy], c: 'y', lab: '옮기기', set: (v, q) => { v.dx = Math.round(q[0]); v.dy = Math.round(q[1]); } },
        { id: 'a', p: T(0, -rr), o: [v.dx, v.dy], c: 'b', lab: '돌리기', set: (v, q) => { v.a = Math.round(Math.atan2(q[1] - v.dy, q[0] - v.dx) / D2R + 90); if (v.a > 180) v.a -= 360; } },
        { id: 's', p: T(R * v.sx, R * v.sy), o: [v.dx, v.dy], c: 'g', lab: '늘이기', set: (v, q) => { const [lx, ly] = rotIn(q[0] - v.dx, q[1] - v.dy, v.a * D2R); v.sx = Math.round(Math.min(4, Math.max(.1, Math.abs(lx) / R)) * 20) / 20; v.sy = Math.round(Math.min(4, Math.max(.1, Math.abs(ly) / R)) * 20) / 20; } }]; },
    gd: v => { const R = 40, T = (x, y) => { const [X, Y] = rotP(x, y, v.a * D2R); return [v.dx + X, v.dy + Y]; }; return [[T(-R * v.sx, -R * v.sy), T(R * v.sx, -R * v.sy), T(R * v.sx, R * v.sy), T(-R * v.sx, R * v.sy), T(-R * v.sx, -R * v.sy)]]; } },
  skew: { cat: '바꾸기', lv: '고', n: '기울이기', ic: 'M9 5h11l-5 14H4z', m: '전단 · 행렬 [1 k; 0 1] · 네모가 평행사변형으로', f: [['kx', '옆으로 기울기', -2, 2, .02], ['ky', '위아래 기울기', -2, 2, .02]], d: { kx: .4, ky: 0 },
    op: (F, v) => { const n = 1 + Math.abs(v.kx) + Math.abs(v.ky); return (x, y) => { const y1 = y - v.ky * x, x1 = x - v.kx * y1; return F(x1, y1) / n; }; },
    fw: v => q => { const x = q[0] + v.kx * q[1]; return [x, q[1] + v.ky * x]; }, bw: v => q => { const y1 = q[1] - v.ky * q[0]; return [q[0] - v.kx * y1, y1]; },
    hd: v => [{ id: 'k', p: [v.kx * -60, -60], o: [0, 0], c: 'b', lab: '기울기', set: (v, q) => { v.kx = clamp(q[0] / -60, -2, 2); } }] },
  persp: { cat: '바꾸기', lv: '대', n: '원근', ic: 'M8 6h8l4 13H4z', m: '사영 변환 (x, y) → (x ÷ w, y ÷ w) · w = 1 + ax + by · 멀수록 작게 (원근법)', f: [['b', '아래위 원근', -1.5, 1.5, .02], ['a', '옆 원근', -1.5, 1.5, .02]], d: { b: .6, a: 0 },
    op: (F, v) => (x, y) => { const den = 1 - (v.a * x + v.b * y) / 150; if (den <= .05) return 40; return F(x / den, y / den) * den; },
    fw: v => q => { const w = 1 + (v.a * q[0] + v.b * q[1]) / 150; return w <= .05 ? q : [q[0] / w, q[1] / w]; }, bw: v => q => { const den = 1 - (v.a * q[0] + v.b * q[1]) / 150; return den <= .05 ? q : [q[0] / den, q[1] / den]; } },
  bend: { cat: '바꾸기', lv: '중', n: '휘기', ic: 'M4 16c5-10 11-10 16 0', m: '아치 = 이차함수 y → y − k·x² · 비틀기 = 극좌표 θ → θ + k·r · 물결 = 사인 x → x + A·sin(2πy ÷ 길이)', sel: [['how', '어떻게', ['아치', '비틀기', '물결 세로', '물결 가로', '물결 둘 다']]], f: [['k', '휘는 정도', -3, 3, .05], ['tw', '비트는 정도', -6, 6, .1], ['A', '물결 높이', 0, 40, .5], ['w', '물결 길이', 10, 300, 1], ['ph', '밀기', 0, 360, 1, '°']], d: { how: '아치', k: .8, tw: 1.5, A: 6, w: 80, ph: 0 },
    fv: v => P.bend.f.filter(f => v.how === '아치' ? f[0] === 'k' : v.how === '비틀기' ? f[0] === 'tw' : ['A', 'w', 'ph'].includes(f[0])),
    op: (F, v) => { if (v.how === '비틀기') return (x, y) => { const [lx, ly] = rotIn(x, y, v.tw * len(x, y) / 100); return F(lx, ly); }; if (v.how !== '아치') { const k = TAU / v.w, a = v.A * k, n = Math.sqrt(1 + a * a) * (v.how === '물결 둘 다' ? 1.4 : 1), ph = v.ph * D2R; return (x, y) => { const X = v.how !== '물결 가로' ? x - v.A * Math.sin(y * k + ph) : x, Y = v.how !== '물결 세로' ? y - v.A * Math.sin(x * k + ph) : y; return F(X, Y) / n; }; } return (x, y) => F(x, y + v.k * x * x / 100); },
    fw: v => v.how === '비틀기' ? q => rotP(q[0], q[1], v.tw * len(q[0], q[1]) / 100) : v.how !== '아치' ? q => { const k = TAU / v.w, ph = v.ph * D2R; let [x, y] = q; if (v.how !== '물결 세로') y = y + v.A * Math.sin(x * k + ph); if (v.how !== '물결 가로') x = x + v.A * Math.sin(y * k + ph); return [x, y]; } : q => [q[0], q[1] - v.k * q[0] * q[0] / 100],
    bw: v => v.how === '비틀기' ? q => rotIn(q[0], q[1], v.tw * len(q[0], q[1]) / 100) : v.how !== '아치' ? null : q => [q[0], q[1] + v.k * q[0] * q[0] / 100],
    hd: v => v.how === '아치' ? [{ id: 'k', p: [70, -v.k * 49], o: [0, 0], c: 'b', lab: '휘기', set: (v, q) => { v.k = clamp(-q[1] / 49, -3, 3); } }] : [] },
  cplx: { cat: '바꾸기', lv: '대', n: '복소수', ic: 'M4 12h16 M12 4v16 M12 12l5-5 M17 7h.1', m: '복소수 거듭제곱 z → zⁿ · 각도는 n 배 · 거리는 n 제곱 (등각 사상)', f: [['n', '거듭제곱 n', .5, 6, .5], ['S', '기준 크기', 20, 200, 1]], d: { n: 2, S: 80 },
    op: (F, v) => (x, y) => { const r = len(x, y), t = Math.atan2(y, x) * v.n, R = Math.pow(r / v.S, v.n) * v.S, g = Math.max(.2, v.n * Math.pow(Math.max(r, 1) / v.S, v.n - 1)); return F(R * Math.cos(t), R * Math.sin(t)) / g; } },
  morph: { cat: '바꾸기', lv: '대', n: '모핑', ic: 'M3 12a4 4 0 108 0 4 4 0 10-8 0 M14 8h7v8h-7z M11 12h3', m: '보간 = 두 모양 사이 (1 − t)·A + t·B · 모션으로 이으면 바뀌는 모습', sel: [['to', '바꿀 모양', ['원', '네모', '별', '마름모']]], f: [['t', '얼마나 (t)', 0, 1, .01], ['R', '크기', 5, 150, 1]], d: { to: '원', t: .5, R: 60 },
    op: (F, v) => { const G = v.to === '네모' ? P.box.fn({ x: 0, y: 0, w: v.R * 2, h: v.R * 2, rr: 0, rot: 0 }) : v.to === '별' ? P.star.fn({ x: 0, y: 0, n: 5, r: v.R, ri: .45, rr: 0, rot: 0 }) : v.to === '마름모' ? (x, y) => (Math.abs(x) + Math.abs(y) - v.R) * .7071 : (x, y) => len(x, y) - v.R; return (x, y) => mix(F(x, y), G(x, y), v.t); },
    hd: v => [{ id: 'R', p: [v.R, 0], o: [0, 0], c: 'g', lab: '크기', set: (v, q) => { v.R = len(q[0], q[1]); } }] },
  offset: { cat: '바꾸기', lv: '대', n: '두껍게', ic: 'M12 5a7 7 0 110 14 7 7 0 010-14z M12 9a3 3 0 110 6 3 3 0 010-6z', m: '거리장 등고선 · 둘레에서 같은 거리만큼 부풀리기 · 줄이기', f: [['d', '두께 (− 얇게 · + 두껍게)', -40, 40, 1]], d: { d: 6 }, op: (F, v) => (x, y) => F(x, y) - v.d },
  onion: { cat: '바꾸기', lv: '중', n: '겹테두리', ic: 'M12 3a9 9 0 110 18 9 9 0 010-18z M12 7a5 5 0 110 10 5 5 0 010-10z M12 11a1 1 0 110 2 1 1 0 010-2z', m: '같은 거리마다 띠 (피타고라스 거리 + 나머지 mod) · 겹 동그라미 · 과녁', f: [['n', '겹 수', 1, 12, 1], ['w', '간격', 3, 60, .5], ['t', '띠 굵기', .5, 30, .5]], d: { n: 4, w: 14, t: 4 },
    op: (F, v) => (x, y) => { const d = F(x, y), k = clamp(Math.round(d / v.w), -(v.n - 1), 0); return Math.abs(d - k * v.w) - v.t / 2; } },
  wave: { cat: '바꾸기', lv: '고', n: '물결둘레', ic: 'M12 4l2 2.5 3-1v3l3 2-2 2.5 1 3h-3l-2 3-2-2.5-3 1v-3l-3-2 2-2.5-1-3h3z', m: '둘레에 삼각함수 더하기 거리 + A·sin(…) · 동그랗게 = 각도로 k 번 · 가로세로 = 변을 따라 같은 폭으로 (네모 틀 · 우표)', sel: [['how', '물결 방향', ['동그랗게', '가로세로']]], f: [['A', '물결 높이', 0, 30, .5], ['k', '물결 수 (동그랗게)', 1, 60, 1], ['w', '물결 폭 (가로세로)', 4, 80, 1], ['ph', '밀기', 0, 360, 1, '°']], d: { how: '동그랗게', A: 6, k: 12, w: 24, ph: 0 },
    op: (F, v) => v.how === '가로세로' ? (x, y) => { const f = F(x, y), gx = F(x + .5, y) - F(x - .5, y), gy = F(x, y + .5) - F(x, y - .5), u = Math.abs(gy) > Math.abs(gx) ? x : y; return f + v.A * Math.sin(u / v.w * TAU + v.ph * D2R); }   // 🔲 둘레가 가로 변이면 x · 세로 변이면 y 를 따라 (기울기 ∇F 로 어느 변인지)
      : (x, y) => F(x, y) + v.A * Math.sin(v.k * Math.atan2(x, -y) + v.ph * D2R) },
  /* 🔁 되풀이 */
  polarRep: { cat: '되풀이', lv: '초', n: '돌려찍기', ic: 'M12 12V4 M12 12l7 4 M12 12l-7 4 M12 4h.1 M19 16h.1 M5 16h.1', m: '회전 대칭 · 360° ÷ N 마다 같은 모양 · 꽃 · 바람개비', f: [['n', '몇 개', 2, 36, 1], ['a0', '시작 각도', -180, 180, 1, '°'], ['span', '펼치는 각도', 20, 360, 1, '°'], ['d', '거리', 0, 150, 1], ['cx', '중심 가로', -150, 150, 1], ['cy', '중심 세로', -150, 150, 1]], d: { n: 5, a0: 0, span: 360, d: 0, cx: 0, cy: 0 },
    op: (F0, v) => { const s = TAU / v.n, cx = v.cx || 0, cy = v.cy || 0, dd = v.d || 0, b = cx || cy ? Math.atan2(-cx, cy) : 0, ub = [Math.sin(b), -Math.cos(b)];   // ⊙ 중심 (cx cy) 을 축으로 · 첫 장 = 모양이 있는 쪽 · 거리 d = 그쪽으로 떼어 놓고 돌려요 (도련 12-21 '어떤 건 펼쳐지고 어떤 건 겹쳐요')
      const at = (r, f) => F0(cx + r * Math.sin(f) - dd * ub[0], cy - r * Math.cos(f) - dd * ub[1]), pol = (x0, y0) => { const x = x0 - cx, y = y0 - cy; return [len(x, y), Math.atan2(x, -y) - v.a0 * D2R - b]; };
      if (v.span != null && v.span < 359.5 && v.n > 1) { const st = v.span * D2R / (v.n - 1), h = (v.n - 1) / 2;   // 🪭 펼치는 각도 = 부채처럼 그 범위에만 고르게 (술 · 부채꽃 · 12-20)
        return (x0, y0) => { let [r, a] = pol(x0, y0); a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; const i = clamp(Math.round(a / st + h), 0, v.n - 1); let m = 1e9; for (const j of [i - 1, i, i + 1]) if (j >= 0 && j < v.n) m = Math.min(m, at(r, b + a - (j - h) * st)); return m; }; }
      return (x0, y0) => { let [r, a] = pol(x0, y0); a = ((a + s / 2) % s + s) % s - s / 2; return at(r, b + a); }; },
    hd: v => { const a = (v.a0 - 90 + 360 / v.n) * D2R; return [{ id: 'n', k: ['n'], p: [80 * Math.cos(a), 80 * Math.sin(a)], o: [0, 0], c: 'g', lab: '360° ÷ ' + v.n, set: (v, q) => { let d = Math.atan2(q[1], q[0]) / D2R + 90 - v.a0; d = ((d % 360) + 360) % 360; v.n = clamp(Math.round(360 / Math.max(d, 10)), 2, 36); } }]; },
    gd: v => { const o = [], fan = v.span != null && v.span < 359.5 && v.n > 1; for (let i = 0; i < v.n; i++) { const a = (v.a0 - 90 + (fan ? (i - (v.n - 1) / 2) * v.span / (v.n - 1) : i * 360 / v.n)) * D2R; o.push([[0, 0], [100 * Math.cos(a), 100 * Math.sin(a)]]); } return o; } },
  mirror: { cat: '되풀이', lv: '초', n: '거울', ic: 'M12 3v18 M9 7L4 17h5z M15 7l5 10h-5z', m: '선대칭 · x → |x| · 반쪽만 만들면 반대쪽이 따라와요', sel: [['ax', '거울 방향', ['좌우', '위아래', '둘 다']]], f: [['o', '거울 자리', -100, 100, 1]], d: { ax: '좌우', o: 0 },
    op: (F, v) => (x, y) => F(v.ax !== '위아래' ? v.o + Math.abs(x - v.o) : x, v.ax !== '좌우' ? v.o + Math.abs(y - v.o) : y),
    gd: v => [v.ax !== '위아래' ? [[v.o, -140], [v.o, 140]] : [], v.ax !== '좌우' ? [[-140, v.o], [140, v.o]] : []] },
  gridRep: { cat: '되풀이', lv: '초', n: '줄찍기', ic: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z', m: '쪽매맞춤 · 같은 간격으로 가로 · 세로 (줄마다 밀면 벽돌)', f: [['dx', '가로 간격', 4, 200, 1], ['dy', '세로 간격', 4, 200, 1], ['nx', '가로 개수 (양쪽)', 0, 10, 1], ['ny', '세로 개수 (양쪽)', 0, 10, 1], ['sk', '줄마다 밀기', 0, 1, .05]], d: { dx: 60, dy: 60, nx: 2, ny: 2, sk: 0 },
    op: (F, v) => (x, y) => { const iy = clamp(Math.round(y / v.dy), -v.ny, v.ny), xs = x - iy * v.sk * v.dx, ix = clamp(Math.round(xs / v.dx), -v.nx, v.nx); return F(xs - ix * v.dx, y - iy * v.dy); },
    hd: v => [{ id: 'd', p: [v.dx, v.dy], o: [0, 0], c: 'g', lab: '간격', set: (v, q) => { v.dx = Math.max(4, Math.abs(q[0])); v.dy = Math.max(4, Math.abs(q[1])); } }] },
  wallpaper: { cat: '되풀이', lv: '대', n: '벽지 17', ic: 'M3 3h18v18H3z M3 12h18 M12 3v18 M6 6l3 3 M15 15l3 3 M18 6l-3 3 M6 18l3-3', m: '벽지 대칭군 17가지 · 옮기기 · 돌리기 · 거울 · 미끄럼 거울을 섞은 규칙 (군론) · 포장지 무늬', sel: [['g', '대칭군', ['p1', 'p2', 'pm', 'pg', 'cm', 'pmm', 'pmg', 'pgg', 'cmm', 'p4', 'p4m', 'p4g', 'p3', 'p3m1', 'p31m', 'p6', 'p6m']]], f: [['a', '칸 크기', 20, 200, 1]], d: { g: 'p4m', a: 90 },
    op: (F, v) => wallOp(F, v), hd: v => [{ id: 'a', p: [v.a, 0], o: [0, 0], c: 'g', lab: '칸', set: (v, q) => { v.a = Math.max(20, len(q[0], q[1])); } }] },
  along: { cat: '되풀이', lv: '고', n: '길따라', ic: 'M3 17c4-10 14-10 18 0 M6 11.5h.1 M12 7.5h.1 M18 11.5h.1', m: '길 따라 같은 간격 = 길이 쌓기 (적분) · 방향 맞추기 = 접선 (미분) · 구슬 목걸이 · 점선', sel: [['p', '길', ['원', '물결', '나선', '직선']], ['dir', '방향', ['길 따라', '그대로']]], f: [['n', '몇 개', 1, 60, 1], ['R', '길 크기', 10, 150, 1], ['s0', '처음 크기', .1, 2, .05], ['s1', '끝 크기', .1, 2, .05], ['ph', '밀기', 0, 1, .01]], d: { p: '원', dir: '길 따라', n: 10, R: 90, s0: .3, s1: .3, ph: 0 },
    op: (F, v) => { const Q = pathPts(v), C = [0]; for (let i = 1; i < Q.length; i++) C.push(C[i - 1] + len(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = C[C.length - 1], closed = v.p === '원', K = [];
      for (let k = 0; k < v.n; k++) { const f = closed ? ((k + v.ph) / v.n) % 1 : (v.n > 1 ? k / (v.n - 1) : .5) * (1 - v.ph * .5) + v.ph * .5 * (v.n > 1 ? 1 : 0), s = f * T; let i = 1; while (i < C.length - 1 && C[i] < s) i++; const t = (s - C[i - 1]) / ((C[i] - C[i - 1]) || 1), a = Q[i - 1], b = Q[i];
        K.push([mix(a[0], b[0], t), mix(a[1], b[1], t), v.dir === '그대로' ? 0 : Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, mix(v.s0, v.s1, v.n > 1 ? k / (v.n - 1) : 0)]); }
      return (x, y) => { let d = 1e9; for (const [px, py, a, s] of K) { const [lx, ly] = rotIn(x - px, y - py, a); d = Math.min(d, F(lx / s, ly / s) * s); } return d; }; },
    hd: v => [{ id: 'R', p: v.p === '원' ? [0, -v.R] : [v.R, 0], o: [0, 0], c: 'g', lab: '길 크기', set: (v, q) => { v.R = clamp(len(q[0], q[1]), 10, 150); } }], gd: v => [pathPts(v)] },
  fractal: { cat: '되풀이', lv: '대', n: '자기닮음', ic: 'M12 4v16 M4 12h16 M8 4v4 M16 4v4 M8 16v4 M16 16v4', m: '프랙탈 · 닮은 꼴을 작게 또 붙이기를 되풀이 · 코흐 눈송이 · 고사리', f: [['n', '가지 수', 1, 8, 1], ['D', '가지 거리', 0, 150, 1], ['s', '작아지는 비율', .1, .9, .01], ['a', '가지 돌리기', -180, 180, 1, '°'], ['depth', '깊이 (무거워요)', 1, 3, 1]], d: { n: 4, D: 60, s: .45, a: 0, depth: 2 },
    op: (F, v) => { const T = []; for (let j = 0; j < v.n; j++) { const t = v.a * D2R + j * TAU / v.n; T.push([v.D * Math.sin(t), -v.D * Math.cos(t), t]); }
      const build = k => { if (!k) return F; const sub = build(k - 1); return (x, y) => { let d = F(x, y); for (const [cx, cy, t] of T) { const [lx, ly] = rotIn(x - cx, y - cy, t); d = Math.min(d, sub(lx / v.s, ly / v.s) * v.s); } return d; }; };
      return build(v.depth); },
    hd: v => { const t = v.a * D2R; return [{ id: 'D', p: [v.D * Math.sin(t), -v.D * Math.cos(t)], o: [0, 0], c: 'g', lab: '가지', set: (v, q) => { v.D = clamp(len(q[0], q[1]), 0, 150); v.a = Math.round(Math.atan2(q[0], -q[1]) / D2R); } }]; } },
  /* 🧩 무늬 = 자르기 · 흔들기 */
  voronoi: { cat: '무늬', lv: '대', n: '보로노이', ic: 'M4 4l6 5 6-5 M10 9v6 M4 20l6-5 6 5 M16 4v16', m: '보로노이 · 가장 가까운 씨앗끼리 한 칸 · 기린 무늬 · 깨진 유리', sel: [['k', '남기기', ['조각', '선만']]], f: [['n', '조각 수', 2, 80, 1], ['gap', '틈', 0, 20, .5], ['R', '씨앗 퍼짐', 20, 200, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { k: '조각', n: 18, gap: 4, R: 140, seed: 5 },
    op: (F, v) => { const rr = rand(v.seed * 7919), Q = []; for (let i = 0; i < v.n; i++) Q.push([(rr() * 2 - 1) * v.R, (rr() * 2 - 1) * v.R]);
      return (x, y) => { let d1 = 1e9, d2 = 1e9, a = null, b = null; for (const q of Q) { const d = len(x - q[0], y - q[1]); if (d < d1) { d2 = d1; b = a; d1 = d; a = q; } else if (d < d2) { d2 = d; b = q; } }
        let e = 1e9; if (a && b) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], nl = len(nx, ny) || 1; e = ((mx - x) * nx + (my - y) * ny) / nl; }
        return v.k === '선만' ? Math.max(F(x, y), e - v.gap / 2 - .5) : Math.max(F(x, y), v.gap / 2 - e); }; },
    hd: v => [{ id: 'R', p: [v.R, v.R], o: [0, 0], c: 'g', lab: '퍼짐', set: (v, q) => { v.R = clamp(Math.max(Math.abs(q[0]), Math.abs(q[1])), 20, 200); } }] },
  delaunay: { cat: '무늬', lv: '대', n: '들로네', ic: 'M4 18L12 4l8 14z M12 4l-2 9 10 5 M4 18l6-5', m: '들로네 삼각분할 · 씨앗을 삼각형으로 잇기 (보로노이의 짝) · 모자이크 · 로우폴리', sel: [['k', '남기기', ['조각', '선만']]], f: [['n', '씨앗 수', 3, 60, 1], ['gap', '틈', 0, 20, .5], ['R', '씨앗 퍼짐', 20, 200, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { k: '조각', n: 22, gap: 3, R: 150, seed: 2 },
    op: (F, v) => { const rr = rand(v.seed * 4241), Q = []; for (let i = 0; i < v.n; i++) Q.push([(rr() * 2 - 1) * v.R, (rr() * 2 - 1) * v.R]); const G = segGrid(delaunayEdges(Q), v.gap);
      return (x, y) => { const e = G(x, y); return v.k === '선만' ? Math.max(F(x, y), e - v.gap / 2 - .5) : Math.max(F(x, y), v.gap / 2 - e); }; },
    hd: v => [{ id: 'R', p: [v.R, v.R], o: [0, 0], c: 'g', lab: '퍼짐', set: (v, q) => { v.R = clamp(Math.max(Math.abs(q[0]), Math.abs(q[1])), 20, 200); } }] },
  stripes: { cat: '무늬', lv: '초', n: '줄무늬', ic: 'M4 8l4-4 M4 14L14 4 M4 20L20 4 M10 20l10-10 M16 20l4-4', m: '같은 간격 띠 = 나머지 연산 (x mod p)', f: [['p', '간격', 4, 100, 1], ['w', '띠 굵기', 1, 100, 1], ['a', '각도', -90, 90, 1, '°'], ['ph', '밀기', 0, 100, 1]], d: { p: 20, w: 10, a: 45, ph: 0 },
    op: (F, v) => (x, y) => { const [lx] = rotIn(x, y, v.a * D2R), u = (((lx + v.ph) % v.p) + v.p) % v.p; return Math.max(F(x, y), Math.abs(u - v.p / 2) - v.w / 2); },
    hd: v => { const a = v.a * D2R; return [{ id: 'p', p: [v.p * 2 * Math.cos(a), v.p * 2 * Math.sin(a)], o: [0, 0], c: 'b', lab: '간격 · 각도', set: (v, q) => { v.p = clamp(len(q[0], q[1]) / 2, 4, 100); v.a = clamp(Math.round(Math.atan2(q[1], q[0]) / D2R), -90, 90); } }]; } },
  truchet: { cat: '무늬', lv: '고', n: '트루셰', ic: 'M4 4h16v16H4z M4 12a8 8 0 008-8 M12 20a8 8 0 018-8', m: '트루셰 타일 · 칸마다 두 방향 중 하나를 동전 던지기 (확률) → 구불구불 길', f: [['w', '칸 크기', 6, 100, 1], ['t', '선 굵기', 1, 40, .5], ['seed', '씨앗 번호', 1, 99, 1]], d: { w: 30, t: 6, seed: 4 },
    op: (F, v) => (x, y) => { const i = Math.floor(x / v.w), j = Math.floor(y / v.w), fx = x / v.w - i, fy = y / v.w - j, f = hsh(i, j, v.seed) < .5, h = v.w / 2;
      const d = f ? Math.min(Math.abs(len(fx, fy) * v.w - h), Math.abs(len(fx - 1, fy - 1) * v.w - h)) : Math.min(Math.abs(len(fx - 1, fy) * v.w - h), Math.abs(len(fx, fy - 1) * v.w - h)); return Math.max(F(x, y), d - v.t / 2); },
    hd: v => [{ id: 'w', p: [v.w, v.w], o: [0, 0], c: 'g', lab: '칸', set: (v, q) => { v.w = clamp(Math.max(Math.abs(q[0]), Math.abs(q[1])), 6, 100); } }] },
  jitter: { cat: '무늬', lv: '대', n: '흔들흔들', ic: 'M3 12c2-3 3 3 5 0s3-3 5 0 3 3 5 0 2-2 3 0', m: '펄린 노이즈 · 겹을 쌓으면 프랙탈 노이즈 (손그림처럼 삐뚤 · 구름 · 얼룩)', f: [['A', '흔들림', 0, 20, .5], ['fr', '촘촘함', .5, 20, .5], ['oc', '겹 (자잘함)', 1, 5, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { A: 4, fr: 4, oc: 1, seed: 7 },
    op: (F, v) => (x, y) => F(x, y) + v.A * fbm(x * v.fr / 100, y * v.fr / 100, v.seed, v.oc || 1) }
};
/* L-시스템 규칙 (a = 꺾는 각 · a0 = 처음 방향 · max = 되풀이 한계 = 무겁지 않게) */
const LSYS = {
  '나무': { ax: 'F', r: { F: 'FF+[+F-F-F]-[-F+F+F]' }, a: 22.5, a0: -90, max: 4 },
  '풀': { ax: 'X', r: { X: 'F+[[X]-X]-F[-FX]+X', F: 'FF' }, a: 25, a0: -70, max: 5 },
  '코흐': { ax: 'F--F--F', r: { F: 'F+F--F+F' }, a: 60, a0: 0, max: 4 },
  '용': { ax: 'FX', r: { X: 'X+YF+', Y: '-FX-Y' }, a: 90, a0: 0, max: 11 },
  '시어핀스키': { ax: 'F-G-G', r: { F: 'F-G+F+G-F', G: 'GG' }, a: 120, a0: 0, max: 5 }
};
/* 길 따라 = 길 점들 */
function pathPts(v) { const Q = []; for (let i = 0; i <= 240; i++) { const t = i / 240;
  if (v.p === '물결') Q.push([(t - .5) * 2 * v.R, v.R * .3 * Math.sin(t * TAU * 2)]);
  else if (v.p === '나선') { const a = t * TAU * 2.5 - Math.PI / 2, r = v.R * (.15 + .85 * t); Q.push([r * Math.cos(a), r * Math.sin(a)]); }
  else if (v.p === '직선') Q.push([(t - .5) * 2 * v.R, 0]);
  else { const a = t * TAU - Math.PI / 2; Q.push([v.R * Math.cos(a), v.R * Math.sin(a)]); } } return Q; }
/* 들로네 삼각분할 (보이어 · 왓슨) → 변 목록 */
function delaunayEdges(Q) {
  const B = 1e4, pts = Q.concat([[-B, -B], [B, -B], [0, B]]), n = Q.length; let T = [[n, n + 1, n + 2]];
  const cc = t => { const [a, b, c] = t.map(i => pts[i]), d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) || 1e-9, ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d, uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d; return [ux, uy, len(a[0] - ux, a[1] - uy)]; };
  for (let i = 0; i < n; i++) { const p = pts[i], bad = [], keep = []; T.forEach(t => { const c = cc(t); (len(p[0] - c[0], p[1] - c[1]) < c[2] ? bad : keep).push(t); });
    const E = new Map(); bad.forEach(t => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(([a, b]) => { const k = Math.min(a, b) + ',' + Math.max(a, b); E.set(k, E.has(k) ? null : [a, b]); }));
    T = keep; E.forEach(e => { if (e) T.push([e[0], e[1], i]); }); }
  const S = new Set(), out = []; T.forEach(t => { if (t.some(i => i >= n)) return; [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(([a, b]) => { const k = Math.min(a, b) + ',' + Math.max(a, b); if (S.has(k)) return; S.add(k); out.push([pts[a][0], pts[a][1], pts[b][0], pts[b][1]]); }); });
  return out;
}
/* 벽지 대칭군 17 (네모 칸 = 칸 좌표 [a b c d tx ty] · 육각 칸 = 회전 · 거울만) */
const I4 = [1, 0, 0, 1, 0, 0], R2 = [-1, 0, 0, -1, 0, 0], MX = [-1, 0, 0, 1, 0, 0], MY = [1, 0, 0, -1, 0, 0], R4 = [0, -1, 1, 0, 0, 0], R4b = [0, 1, -1, 0, 0, 0], sh = (m, x, y) => [m[0], m[1], m[2], m[3], m[4] + x, m[5] + y];
const P4 = [I4, R4, R2, R4b], DIA = [[0, 1, 1, 0, 0, 0], [0, -1, -1, 0, 0, 0]];
const WSQ = { p1: [I4], p2: [I4, R2], pm: [I4, MX], pg: [I4, sh(MX, 0, .5)], cm: [I4, MX, sh(I4, .5, .5), sh(MX, .5, .5)], pmm: [I4, MX, MY, R2], pmg: [I4, R2, sh(MX, .5, 0), sh(MY, .5, 0)], pgg: [I4, R2, sh(MX, .5, .5), sh(MY, .5, .5)],
  cmm: [I4, MX, MY, R2].flatMap(m => [m, sh(m, .5, .5)]), p4: P4, p4m: P4.concat([MX, MY, ...DIA]), p4g: P4.concat([MX, MY, ...DIA].map(m => sh(m, .5, .5))) };
const rotM = a => [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)], refM = f => [Math.cos(2 * f), Math.sin(2 * f), Math.sin(2 * f), -Math.cos(2 * f)];
const WHX = { p3: [0, 120, 240].map(a => rotM(a * D2R)), p6: [0, 60, 120, 180, 240, 300].map(a => rotM(a * D2R)) };
WHX.p3m1 = WHX.p3.concat([30, 90, 150].map(f => refM(f * D2R))); WHX.p31m = WHX.p3.concat([0, 60, 120].map(f => refM(f * D2R))); WHX.p6m = WHX.p6.concat([0, 30, 60, 90, 120, 150].map(f => refM(f * D2R)));
function wallOp(F, v) {
  const a = v.a;
  if (WHX[v.g]) { const G = WHX[v.g], h = a * Math.sqrt(3) / 2;
    return (x, y) => { const j0 = Math.floor(y / h), i0 = Math.floor((x - j0 * a / 2) / a); let d = 1e9;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const j = j0 + dj, i = i0 + di, rx = x - (i * a + j * a / 2), ry = y - j * h; for (const m of G) { const q = F(m[0] * rx + m[2] * ry, m[1] * rx + m[3] * ry); if (q < d) d = q; } } return d; }; }
  const G = WSQ[v.g] || WSQ.p1;
  return (x, y) => { const fx = x / a, fy = y / a, ix = Math.floor(fx), iy = Math.floor(fy); let d = 1e9;
    for (let ny = -1; ny <= 1; ny++) for (let nx = -1; nx <= 1; nx++) { const rx = fx - ix - nx, ry = fy - iy - ny; for (const m of G) { const ux = rx - m[4], uy = ry - m[5], q = F((m[0] * ux + m[2] * uy) * a, (m[1] * ux + m[3] * uy) * a); if (q < d) d = q; } } return d; };
}
/* ═════════ 🔲 패턴 (도련 12-20 '패턴을 따로 · 기능을 많이') : 칸 · 조각마다 다르게 · 색 · 무늬 원리 · 마무리 ═════════
   - 칸 (tile) = 조각 하나를 끝없이 깔아요 · 깔면서 지금 칸 (CELL) 을 알려 줘요 → 🎲 다르게 (칸보다 앞에 쌓아요) 가 칸마다 다르게 · 🎨 색이 칸마다 다른 색
   - 여러 색 = 색 부품이 정한 번호 (0 ~ n−1) 로 나눠 그려요 (loopsMulti) · 패턴 색 = sh.cols
   - CTX = 종이 칸 (모양 좌표 · 그림판이 넣어요) = 종이 가득 · 테두리 · 틀 · 이음새 없이 */
let CELL = 0, CI = 0, CJ = 0, WIN = null;
const CTX = { x0: -150, y0: -210, x1: 150, y1: 210 };
const hh = (i, j, s = 0) => hsh(i * 1.37 + .5, j * 2.11 + .3, s);
const memo = new Map(), MEMO = (k, f) => { if (memo.has(k)) return memo.get(k); const v = f(); memo.set(k, v); if (memo.size > 24) memo.delete(memo.keys().next().value); return v; };
/* 칸 하나 = 후보 칸들 중 가장 가까운 조각 (조각 = F 를 그 칸 자리로) · alt = 번갈아 뒤집기 · 돌리기 */
const ALT = ['그대로', '번갈아 뒤집기', '번갈아 돌리기', '무늬 돌리기 4'];
function tileEval(F, cands, v) {
  return (x, y) => { let d = 1e9, w = null; const pc = CELL, pi = CI, pj = CJ;
    for (const [i, j, cx, cy, rot] of cands(x, y)) { CELL = hh(i, j, 7); CI = i; CJ = j; let lx = x - cx, ly = y - cy;
      const par = ((i + j) % 2 + 2) % 2, k4 = ((i % 2 + 2) % 2) + 2 * ((j % 2 + 2) % 2), a = (rot || 0) + (v.alt === '번갈아 돌리기' && par ? (v.altA || 90) * D2R : 0) + (v.alt === '무늬 돌리기 4' ? k4 * Math.PI / 2 : 0);
      if (a) [lx, ly] = rotIn(lx, ly, a); if (v.alt === '번갈아 뒤집기' && par) lx = -lx;
      const q = F(lx, ly); if (q < d) { d = q; w = [CELL, i, j]; } }
    CELL = pc; CI = pi; CJ = pj; WIN = w; return d; };
}
const fitGap = (g, span, on) => on === '종이에 딱 맞게' ? span / Math.max(1, Math.round(span / g)) : g;   // 🧻 이음새 없이 = 종이 폭에 딱 맞는 간격
const TSEL = [['alt', '번갈아', ALT], ['fit', '간격', ['자유', '종이에 딱 맞게']]];
Object.assign(P, {
  fill: { cat: '조각', kit: 'pat', menu: 0, lv: '초', n: '종이 가득', ic: 'M4 4h16v16H4z M4 9h16 M4 14h16 M9 4v16 M14 4v16', m: '종이 전체 = 바탕 한 장 · 그 위에 무늬로 자르기 (줄무늬 · 체크 · 보로노이 …)', prim: 1, f: [['m', '가장자리 띄우기', 0, 60, 1]], d: { m: 0 },
    fn: v => (x, y) => Math.max(CTX.x0 + v.m - x, x - CTX.x1 + v.m, CTX.y0 + v.m - y, y - CTX.y1 + v.m) },
  /* 🔲 칸 */
  tsq: { cat: '칸', kit: 'pat', tile: 1, lv: '초', n: '네모 칸', ic: 'M4 4h16v16H4z M12 4v16 M4 12h16', m: '바둑판 칸 (x mod 가로, y mod 세로) · 줄마다 밀면 벽돌', sel: TSEL, f: [['dx', '가로 간격', 6, 200, 1], ['dy', '세로 간격', 6, 200, 1], ['sk', '줄마다 밀기', 0, 1, .05], ['altA', '돌리는 각', -180, 180, 15, '°']], d: { alt: '그대로', fit: '자유', dx: 50, dy: 50, sk: 0, altA: 90 },
    op: (F, v) => { const dx = fitGap(v.dx, CTX.x1 - CTX.x0, v.fit), dy = fitGap(v.dy, CTX.y1 - CTX.y0, v.fit); return tileEval(F, (x, y) => { const o = [], j0 = Math.round(y / dy); for (let j = j0 - 1; j <= j0 + 1; j++) { const sh = j * v.sk * dx, i0 = Math.round((x - sh) / dx); for (let i = i0 - 1; i <= i0 + 1; i++) o.push([i, j, i * dx + sh, j * dy]); } return o; }, v); },
    hd: v => [{ id: 'd', p: [v.dx, v.dy], o: [0, 0], c: 'g', lab: '간격', set: (v, q) => { v.dx = Math.max(6, Math.abs(q[0])); v.dy = Math.max(6, Math.abs(q[1])); } }], gd: v => [[[-v.dx / 2, -v.dy / 2], [v.dx / 2, -v.dy / 2], [v.dx / 2, v.dy / 2], [-v.dx / 2, v.dy / 2], [-v.dx / 2, -v.dy / 2]]] },
  thex: { cat: '칸', kit: 'pat', tile: 1, lv: '중', n: '육각 칸', ic: 'M8 4h8l4 8-4 8H8l-4-8z', m: '벌집 칸 · 칸 사이 = a · 세로 = a·√3/2 (정삼각형 높이)', sel: [TSEL[0]], f: [['a', '칸 사이', 8, 200, 1], ['altA', '돌리는 각', -180, 180, 15, '°']], d: { alt: '그대로', a: 50, altA: 60 },
    op: (F, v) => { const a = v.a, h = a * Math.sqrt(3) / 2; return tileEval(F, (x, y) => { const o = [], j0 = Math.round(y / h); for (let j = j0 - 1; j <= j0 + 1; j++) { const i0 = Math.round((x - j * a / 2) / a); for (let i = i0 - 1; i <= i0 + 1; i++) o.push([i, j, i * a + j * a / 2, j * h]); } return o; }, v); },
    hd: v => [{ id: 'a', p: [v.a, 0], o: [0, 0], c: 'g', lab: '칸 사이', set: (v, q) => { v.a = Math.max(8, len(q[0], q[1])); } }] },
  ttri: { cat: '칸', kit: 'pat', tile: 1, lv: '중', n: '삼각 칸', ic: 'M12 4l8 14H4z M8 11h8 M12 18l-4-7 M12 18l4-7', m: '정삼각형 칸 · 위 · 아래를 번갈아 (180° 돌리기)', f: [['a', '한 변', 10, 200, 1]], d: { a: 60 },
    op: (F, v) => { const a = v.a, h = a * Math.sqrt(3) / 2; return tileEval(F, (x, y) => { const o = [], j0 = Math.round(y / h); for (let j = j0 - 1; j <= j0 + 1; j++) { const i0 = Math.round(x / (a / 2)); for (let i = i0 - 2; i <= i0 + 2; i++) { const up = ((i + j) % 2 + 2) % 2 === 0; o.push([i, j, i * a / 2, j * h + (up ? h / 6 : -h / 6), up ? 0 : Math.PI]); } } return o; }, { alt: '그대로' }); },
    hd: v => [{ id: 'a', p: [v.a / 2, 0], o: [0, 0], c: 'g', lab: '한 변', set: (v, q) => { v.a = Math.max(10, Math.abs(q[0]) * 2); } }] },
  tdia: { cat: '칸', kit: 'pat', tile: 1, lv: '초', n: '마름모 칸', ic: 'M12 3l8 9-8 9-8-9z M8 7.5l8 9 M16 7.5l-8 9', m: '마름모 칸 = 줄마다 반 칸 비낀 칸 (아가일 · 다이아)', sel: [TSEL[0]], f: [['w', '가로', 8, 200, 1], ['h', '세로', 8, 200, 1], ['altA', '돌리는 각', -180, 180, 15, '°']], d: { alt: '그대로', w: 50, h: 70, altA: 180 },
    op: (F, v) => tileEval(F, (x, y) => { const o = [], j0 = Math.round(y / (v.h / 2)); for (let j = j0 - 1; j <= j0 + 1; j++) { const sh = (((j % 2) + 2) % 2) * v.w / 2, i0 = Math.round((x - sh) / v.w); for (let i = i0 - 1; i <= i0 + 1; i++) o.push([i * 2 + (((j % 2) + 2) % 2), j, i * v.w + sh, j * v.h / 2]); } return o; }, v),
    hd: v => [{ id: 'wh', p: [v.w / 2, v.h / 2], o: [0, 0], c: 'g', lab: '크기', set: (v, q) => { v.w = Math.max(8, Math.abs(q[0]) * 2); v.h = Math.max(8, Math.abs(q[1]) * 2); } }] },
  poisson: { cat: '칸', kit: 'pat', tile: 1, lv: '대', n: '고르게 뿌리기', ic: 'M6 6h.1 M12 5h.1 M18 7h.1 M8 12h.1 M15 12h.1 M5 18h.1 M11 18h.1 M18 17h.1', m: '푸아송 원반 · 서로 r 보다 가깝지 않게 무작위로 = 고른 흩뿌리기 (브리드슨)', f: [['r', '최소 거리', 8, 120, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { r: 40, seed: 3 },
    op: (F, v) => { const Q = MEMO(`pd${v.r}|${v.seed}|${CTX.x0}|${CTX.y0}|${CTX.x1}|${CTX.y1}`, () => poissonPts(v.r, v.seed)), C = v.r, G = new Map(); Q.forEach((q, n) => { const k = Math.floor(q[0] / C) + ',' + Math.floor(q[1] / C); if (!G.has(k)) G.set(k, []); G.get(k).push(n); });
      return tileEval(F, (x, y) => { const o = [], gx = Math.floor(x / C), gy = Math.floor(y / C); for (let b = gy - 1; b <= gy + 1; b++) for (let a = gx - 1; a <= gx + 1; a++) (G.get(a + ',' + b) || []).forEach(n => o.push([n, 0, Q[n][0], Q[n][1]])); return o; }, { alt: '그대로' }); },
    hd: v => [{ id: 'r', p: [v.r, 0], o: [0, 0], c: 'g', lab: '거리', set: (v, q) => { v.r = clamp(len(q[0], q[1]), 8, 120); } }], gd: v => [ringPts(0, 0, v.r)] },
  /* 🎲 조각마다 다르게 (칸보다 앞에 쌓아요 = 칸마다 다르게) */
  jscale: { cat: '다르게', kit: 'pat', lv: '고', n: '다르게', ic: 'M5 15a3 3 0 106 0 3 3 0 10-6 0 M13 9a5 5 0 1010 0 5 5 0 10-10 0', m: '칸마다 무작위로 크기 · 돌기 · 자리를 조금씩 (확률 · 씨앗 = 칸 번호 · 손으로 붙인 듯)', f: [['s', '크기', 0, 1, .01], ['r', '돌기', 0, 180, 1, '°'], ['m', '자리', 0, 60, 1], ['seed', '씨앗 번호', 1, 99, 1]], d: { s: .3, r: 30, m: 6, seed: 1 },
    op: (F, v) => (x, y) => { const s = Math.max(.05, 1 + (hsh(CELL * 97, 1, v.seed) * 2 - 1) * v.s), a = (hsh(CELL * 53, 2, v.seed) * 2 - 1) * v.r * D2R, [lx, ly] = rotIn(x - (hsh(CELL * 31, 3, v.seed) * 2 - 1) * v.m, y - (hsh(CELL * 17, 4, v.seed) * 2 - 1) * v.m, a); return F(lx / s, ly / s) * s; } },
  drop: { cat: '다르게', kit: 'pat', lv: '고', n: '듬성듬성', ic: 'M6 6h.1 M12 6h.1 M18 6h.1 M6 12h.1 M18 12h.1 M12 18h.1', m: '확률 p 로 칸을 비워요 (빈 칸이 생기는 무늬)', f: [['p', '비울 확률', 0, .95, .01], ['seed', '씨앗 번호', 1, 99, 1]], d: { p: .3, seed: 4 },
    op: (F, v) => (x, y) => hsh(CELL * 71, 5, v.seed) < v.p ? 60 : F(x, y) },
  gscale: { cat: '다르게', kit: 'pat', lv: '중', n: '점점 크게', ic: 'M4 16a1 1 0 102 0 1 1 0 10-2 0 M9 15a2 2 0 104 0 2 2 0 10-4 0 M15 13a4 4 0 108 0 4 4 0 10-8 0', m: '칸 자리에 따라 크기가 서서히 (일차함수 · 하프톤 원리)', f: [['s0', '처음 크기', .05, 2, .05], ['s1', '끝 크기', .05, 2, .05], ['ang', '방향', -180, 180, 5, '°']], d: { s0: .3, s1: 1.2, ang: 90 },
    op: (F, v) => (x, y) => { const span = Math.max(CTX.x1 - CTX.x0, CTX.y1 - CTX.y0), c = Math.cos(v.ang * D2R), n = Math.sin(v.ang * D2R), t = clamp(((CI * PITCH.x) * c + (CJ * PITCH.y) * n) / span + .5, 0, 1), s = Math.max(.03, mix(v.s0, v.s1, t)); return F(x / s, y / s) * s; } },
  /* 🎨 색 (여러 색 = 오른쪽 '패턴 색') */
  calt: { cat: '색', kit: 'pat', col: 1, lv: '초', n: '칸 색', ic: 'M4 4h8v8H4z M12 12h8v8h-8z', m: '칸마다 색 차례 · 번갈아 (i + j) mod n · 무작위 (확률) · 방향 띠 (단계 그라데이션) · 동심원 (√(x² + y²))', sel: [['k', '어떻게', ['체크', '가로 줄', '세로 줄', '대각선', '차례대로', '무작위', '방향 띠', '동심원']]], f: [['seed', '씨앗 번호', 1, 99, 1], ['ang', '방향', -180, 180, 5, '°'], ['span', '한 바퀴 길이', 20, 600, 5], ['w', '띠 너비', 5, 200, 1]], d: { k: '체크', seed: 5, ang: 90, span: 300, w: 40 },
    fv: v => P.calt.f.filter(f => (f[0] === 'seed' && v.k === '무작위') || ((f[0] === 'ang' || f[0] === 'span') && v.k === '방향 띠') || (f[0] === 'w' && v.k === '동심원')),
    cf: v => (w, x, y, n) => { if (v.k === '무작위') return Math.min(n - 1, Math.floor(hsh(w ? w[0] * 131 : Math.floor(x / 20), w ? 7 : Math.floor(y / 20), v.seed) * n));
      if (v.k === '방향 띠') { const t = (x * Math.cos(v.ang * D2R) + y * Math.sin(v.ang * D2R)) / v.span + .5; return ((Math.floor(t * n) % n) + n) % n; } if (v.k === '동심원') return Math.floor(len(x, y) / v.w) % n;
      const i = w ? w[1] : Math.floor(x / 30), j = w ? w[2] : Math.floor(y / 30), m = v.k === '가로 줄' ? j : v.k === '세로 줄' ? i : v.k === '대각선' ? i - j : v.k === '차례대로' ? i + j * 3 : i + j; return ((m % n) + n) % n; } },
  /* ✳️ 무늬 원리 */
  moire: { cat: '무늬', kit: 'pat', prim: 1, lv: '고', n: '모아레', ic: 'M12 12m-8 0a8 8 0 1016 0 8 8 0 10-16 0 M14 12m-6 0a6 6 0 1012 0 6 6 0 10-12 0', m: '같은 줄 두 벌을 겹치면 생기는 간섭 무늬 · 둘 중 하나만 = XOR', sel: [['k', '줄', ['동심원 둘', '곧은 줄 둘']]], f: [['w', '간격', 3, 60, .5], ['t', '줄 굵기', .5, 30, .5], ['d', '두 번째 비끼기', 0, 120, 1], ['a', '두 번째 돌리기', -45, 45, .5, '°']], d: { k: '동심원 둘', w: 12, t: 5, d: 30, a: 6 },
    fn: v => { const band = u => Math.abs(((u % v.w) + v.w) % v.w - v.w / 2) - v.t / 2;
      return (x, y) => { let a, b; if (v.k === '곧은 줄 둘') { a = band(y); const [, ly] = rotIn(x - v.d, y, v.a * D2R); b = band(ly); } else { a = band(len(x, y)); const [lx, ly] = rotIn(x - v.d, y, v.a * D2R); b = band(len(lx, ly)); } return Math.max(Math.min(a, b), -Math.max(a, b)); }; } },
  herring: { cat: '무늬', kit: 'pat', prim: 1, lv: '중', n: '헤링본', ic: 'M4 8l4 4-4 4 M10 8l4 4-4 4 M16 8l4 4-4 4', m: '벽돌을 ±45° 로 번갈아 세운 줄 (V 자 · 마룻바닥) · 회전 + 벽돌 칸', f: [['L', '벽돌 길이', 10, 160, 1], ['W', '벽돌 폭', 4, 80, 1], ['gap', '틈', 0, 12, .5]], d: { L: 60, W: 18, gap: 2 },
    fn: v => { const cw = v.L * Math.SQRT1_2; return (x, y) => { const c = Math.floor(x / cw), s = ((c % 2) + 2) % 2 ? 1 : -1, ux = x - c * cw, [lx, ly] = rotIn(ux, y, s * Math.PI / 4), row = Math.round(ly / v.W), off = ((row % 2) + 2) % 2 * v.L / 2, col = Math.round((lx - off) / v.L), bx = Math.abs(lx - off - col * v.L) - (v.L - v.gap) / 2, by = Math.abs(ly - row * v.W) - (v.W - v.gap) / 2;
      WIN = [hh(c, row * 31 + col), c, row]; return Math.max(Math.max(bx, by), Math.max(-ux, ux - cw)); }; } },
  basket: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '바구니', ic: 'M4 4h8v3H4z M4 9h8v3H4z M14 4h3v8h-3z M18 4h2v8h-2z', m: '띠 몇 줄을 칸마다 가로 · 세로로 번갈아 = 바구니 짜기 (체크 원리)', f: [['s', '칸 크기', 10, 160, 1], ['n', '띠 수', 1, 5, 1], ['gap', '틈', 0, 12, .5]], d: { s: 40, n: 3, gap: 2 },
    fn: v => (x, y) => { const i = Math.floor(x / v.s), j = Math.floor(y / v.s), u = x - i * v.s, w = y - j * v.s, hz = ((i + j) % 2 + 2) % 2 === 0, k = v.s / v.n, a = hz ? w : u, b = hz ? u : w, t = Math.abs(((a % k) + k) % k - k / 2) - (k - v.gap) / 2, e = Math.max(-b, b - v.s) + v.gap / 2 * 0; WIN = [hh(i, j), i, j]; return Math.max(t, Math.max(v.gap / 2 - b, b - v.s + v.gap / 2)); } },
  penrose: { cat: '무늬', kit: 'pat', prim: 1, lv: '대', n: '펜로즈', ic: 'M12 3l3 5h-6z M9 8l-5 3 5 3z M15 8l5 3-5 3z M9 14l3 6 3-6z', m: '되풀이 없는 쪽매맞춤 · 다섯 방향 줄 격자 (드 브루인 펜타그리드) 로 두 마름모', sel: [['k', '남기기', ['조각', '선만']]], f: [['a', '마름모 크기', 8, 80, 1], ['gap', '틈 · 선 굵기', .5, 12, .5], ['seed', '어긋남 번호', 1, 30, 1]], d: { k: '조각', a: 30, gap: 2, seed: 2 },
    fn: v => { const R = Math.max(CTX.x1 - CTX.x0, CTX.y1 - CTX.y0) * .8, T = MEMO(`pr${v.a}|${v.seed}|${Math.round(R)}`, () => penroseTiles(v.a, R, v.seed)), G = segGrid(T.E, v.gap), CG = T.CG;
      return (x, y) => { const e = G(x, y), c = CG(x, y); if (c) WIN = c; return v.k === '선만' ? e - v.gap / 2 : v.gap / 2 - e; }; } },
  girih: { cat: '무늬', kit: 'pat', prim: 1, lv: '대', n: '이슬람 별', ic: 'M12 3l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z', m: '한킨의 방법 · 칸 변 가운데에서 같은 각 θ 로 두 줄을 그어 만나게 = 별 격자', sel: [['k', '칸', ['네모 칸', '육각 칸']]], f: [['s', '칸 크기', 20, 200, 1], ['th', '줄 각도 θ', 10, 80, 1, '°'], ['t', '선 굵기', .5, 14, .5]], d: { k: '네모 칸', s: 70, th: 67, t: 3 },
    fn: v => { const S = girihCell(v), hex = v.k === '육각 칸', a = v.s, h = a * Math.sqrt(3) / 2;
      return (x, y) => { let d = 1e9; const cand = []; if (hex) { const j0 = Math.round(y / h); for (let j = j0 - 1; j <= j0 + 1; j++) { const i0 = Math.round((x - j * a / 2) / a); for (let i = i0 - 1; i <= i0 + 1; i++) cand.push([i, j, i * a + j * a / 2, j * h]); } } else { const i0 = Math.round(x / a), j0 = Math.round(y / a); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) cand.push([i, j, i * a, j * a]); }
        for (const [i, j, cx, cy] of cand) { const lx = x - cx, ly = y - cy; for (const s of S) { const q = segD(lx, ly, s[0], s[1], s[2], s[3]); if (q < d) { d = q; WIN = [hh(i, j), i, j]; } } } return d - v.t / 2; }; } },
  spiro: { cat: '무늬', kit: 'pat', prim: 1, lv: '고', n: '스파이로', ic: 'M12 4c6 0 6 8 0 8s-6 8 0 8 M5 12c0-6 14-6 14 0', m: '원 안에서 굴러가는 원 위의 점 = 하이포트로코이드 (스파이로그래프)', f: [...POS, ['R', '큰 원 R', 20, 150, 1], ['r', '작은 원 r', 3, 140, 1], ['dd', '펜 거리 d', 0, 140, 1], ['t', '선 두께', .5, 12, .5]], d: { x: 0, y: 0, R: 100, r: 37, dd: 60, t: 2.5 },
    fn: v => { const g = (a, b) => b ? g(b, a % b) : a, turns = Math.min(40, Math.round(v.r) / g(Math.round(v.R), Math.round(v.r))), N = Math.min(2400, Math.round(120 * turns)), Q = []; for (let i = 0; i <= N; i++) { const t = i / N * TAU * turns, k = (v.R - v.r) / v.r; Q.push([(v.R - v.r) * Math.cos(t) + v.dd * Math.cos(k * t), (v.R - v.r) * Math.sin(t) - v.dd * Math.sin(k * t)]); } const S = lineD(Q); return (x, y) => S(x - v.x, y - v.y) - v.t / 2; },
    hd: v => [hC(v), hR(v, 'R', '큰 원')], gd: v => [ringPts(v.x, v.y, v.R)] },
  turing: { cat: '무늬', kit: 'pat', prim: 1, lv: '대', n: '반응확산', ic: 'M4 8c3-3 5 3 8 0s5 3 8 0 M4 14c3-3 5 3 8 0s5 3 8 0 M4 20c3-3 5 3 8 0', m: '튜링 무늬 · 두 물질이 퍼지고 반응 (그레이 · 스콧 방정식) → 얼룩말 · 표범 · 미로 (이어 붙여도 이음새 없음)', sel: [['k', '무늬', ['줄 (얼룩말)', '점 (표범)', '미로', '구멍']]], f: [['S', '한 칸 크기', 60, 400, 5], ['th', '경계 높이', .1, .5, .01], ['seed', '씨앗 번호', 1, 99, 1]], d: { k: '줄 (얼룩말)', S: 200, th: .25, seed: 3 },
    fn: v => { const N = 96, A = MEMO(`tu${v.k}|${v.seed}`, () => grayScott(N, v.k, v.seed)), u = N / v.S;
      return (x, y) => { const gx = x * u, gy = y * u, i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, at = (a, b) => A[(((b % N) + N) % N) * N + (((a % N) + N) % N)], val = mix(mix(at(i, j), at(i + 1, j), fx), mix(at(i, j + 1), at(i + 1, j + 1), fx), fy);
        return (v.th - val) * v.S / N * 6; }; } },
  maze: { cat: '무늬', kit: 'pat', prim: 1, lv: '고', n: '미로', ic: 'M4 4h16v16H4z M8 4v8 M12 8v12 M16 4v10 M4 16h4', m: '깊이 우선 탐색으로 길을 파요 (그래프 · 신장 트리) = 입구에서 출구까지 길이 꼭 하나', f: [['s', '칸 크기', 6, 60, 1], ['t', '벽 두께', .5, 20, .5], ['seed', '씨앗 번호', 1, 99, 1]], d: { s: 20, t: 3, seed: 6 },
    fn: v => { const W = Math.ceil((CTX.x1 - CTX.x0) / v.s), H = Math.ceil((CTX.y1 - CTX.y0) / v.s), S = MEMO(`mz${W}x${H}|${v.s}|${v.seed}|${CTX.x0}|${CTX.y0}`, () => mazeSegs(W, H, v.s, v.seed)), G = segGrid(S, v.t); return (x, y) => G(x, y) - v.t / 2; } },
  walk: { cat: '무늬', kit: 'pat', prim: 1, lv: '고', n: '랜덤 워크', ic: 'M4 18l4-4 3 3 4-6 2 2 3-5', m: '한 걸음마다 무작위 방향 (확률 · 브라운 운동) · 격자 = 90° 씩만', sel: [['k', '방향', ['아무 방향', '90° 씩', '60° 씩']]], f: [...POS, ['n', '걸음 수', 10, 2000, 10], ['L', '한 걸음', 2, 40, 1], ['t', '선 두께', .5, 12, .5], ['seed', '씨앗 번호', 1, 99, 1]], d: { k: '90° 씩', x: 0, y: 0, n: 600, L: 8, t: 2.5, seed: 8 },
    fn: v => { const rr = rand(v.seed * 4999), S = []; let x = 0, y = 0, a = 0; for (let i = 0; i < v.n; i++) { a = v.k === '90° 씩' ? Math.floor(rr() * 4) * Math.PI / 2 : v.k === '60° 씩' ? Math.floor(rr() * 6) * Math.PI / 3 : a + (rr() - .5) * 1.6; const nx = x + Math.cos(a) * v.L, ny = y + Math.sin(a) * v.L; S.push([x, y, nx, ny, v.t / 2]); x = nx; y = ny; } const G = segGrid(S, v.t); return (px, py) => G(px - v.x, py - v.y); },
    hd: v => [hC(v)] },
  /* 🧵 마무리 */
  border: { cat: '마무리', kit: 'pat', lv: '초', n: '테두리 띠', ic: 'M3 3h18v18H3z M7 7h10v10H7z', m: '종이 가장자리 띠에만 남기기 (안쪽 네모 빼기 = 차집합)', sel: [['k', '어디', ['네 변', '위아래', '양옆']]], f: [['w', '띠 너비', 4, 120, 1], ['m', '가장자리 띄우기', 0, 60, 1]], d: { k: '네 변', w: 80, m: 0 },
    op: (F, v) => (x, y) => { const o = Math.max(CTX.x0 + v.m - x, x - CTX.x1 + v.m, CTX.y0 + v.m - y, y - CTX.y1 + v.m), ix = v.k === '위아래' ? -1e3 : Math.max(CTX.x0 + v.m + v.w - x, x - CTX.x1 + v.m + v.w), iy = v.k === '양옆' ? -1e3 : Math.max(CTX.y0 + v.m + v.w - y, y - CTX.y1 + v.m + v.w), inner = v.k === '네 변' ? Math.max(ix, iy) : v.k === '위아래' ? iy : ix; return Math.max(F(x, y), o, -inner); } },
  clip: { cat: '마무리', kit: 'pat', lv: '초', n: '틀 안에만', ic: 'M12 4a8 8 0 110 16 8 8 0 010-16z M8 12h8', m: '무늬를 틀 모양 안에만 (겹친 곳 = 교집합)', sel: [['k', '틀', ['네모', '둥근 네모', '원', '마름모']]], f: [['m', '가장자리 띄우기', 0, 120, 1], ['rr', '모서리 둥글게', 0, 80, 1]], d: { k: '원', m: 30, rr: 24 },
    op: (F, v) => { const cx = (CTX.x0 + CTX.x1) / 2, cy = (CTX.y0 + CTX.y1) / 2, hw = (CTX.x1 - CTX.x0) / 2 - v.m, hh2 = (CTX.y1 - CTX.y0) / 2 - v.m;
      const G = v.k === '원' ? (x, y) => len(x - cx, y - cy) - Math.min(hw, hh2) : v.k === '마름모' ? (x, y) => (Math.abs(x - cx) / hw + Math.abs(y - cy) / hh2 - 1) * Math.min(hw, hh2) * .7 : P.box.fn({ x: cx, y: cy, w: hw * 2, h: hh2 * 2, rr: v.k === '네모' ? 0 : v.rr, rot: 0 }); return (x, y) => Math.max(F(x, y), G(x, y)); } },
  stitch: { cat: '마무리', kit: 'pat', lv: '초', n: '바느질 선', ic: 'M4 12h3 M9 12h3 M14 12h3 M19 12h1 M12 4a8 8 0 010 16', m: '둘레를 따라 점선 (칸보다 앞에 = 조각마다) · 점선 = 각도 나머지 (θ mod)', f: [['g', '둘레에서 거리', -20, 20, .5], ['t', '실 굵기', .5, 8, .5], ['k', '땀 수', 4, 80, 1]], d: { g: 3, t: 2.5, k: 16 },
    op: (F, v) => (x, y) => { const f = F(x, y), s = Math.abs(f - v.g) - v.t / 2, a = (Math.atan2(y, x) / TAU + .5) * v.k, dash = Math.abs((a % 1) - .5) - .25; return Math.min(f < v.g - v.t ? f : Math.max(f, -(v.g - v.t)), Math.max(s, dash * 10)); } }
});
const PITCH = { x: 50, y: 50 };
function poissonPts(r, seed) {                                     // 브리드슨 : 종이 칸 안 고른 점
  const rr = rand(seed * 7717), cs = r / Math.SQRT2, X0 = CTX.x0 - r, Y0 = CTX.y0 - r, W = CTX.x1 - CTX.x0 + 2 * r, H = CTX.y1 - CTX.y0 + 2 * r, gw = Math.ceil(W / cs), gh = Math.ceil(H / cs), G = new Int32Array(gw * gh).fill(-1), Q = [], A = [];
  const put = p => { Q.push(p); A.push(Q.length - 1); G[Math.floor((p[1] - Y0) / cs) * gw + Math.floor((p[0] - X0) / cs)] = Q.length - 1; };
  put([X0 + rr() * W, Y0 + rr() * H]);
  while (A.length && Q.length < 4000) { const ai = Math.floor(rr() * A.length), p = Q[A[ai]]; let ok = false;
    for (let k = 0; k < 24; k++) { const a = rr() * TAU, d = r * (1 + rr()), q = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d]; if (q[0] < X0 || q[1] < Y0 || q[0] >= X0 + W || q[1] >= Y0 + H) continue;
      const gx = Math.floor((q[0] - X0) / cs), gy = Math.floor((q[1] - Y0) / cs); let near = false; for (let b = Math.max(0, gy - 2); b <= Math.min(gh - 1, gy + 2) && !near; b++) for (let c = Math.max(0, gx - 2); c <= Math.min(gw - 1, gx + 2); c++) { const n = G[b * gw + c]; if (n >= 0 && len(Q[n][0] - q[0], Q[n][1] - q[1]) < r) { near = true; break; } }
      if (!near) { put(q); ok = true; break; } }
    if (!ok) A.splice(ai, 1); }
  return Q;
}
function penroseTiles(a, R, seed) {                                // 드 브루인 펜타그리드 → 마름모 (변 · 가운데 + 종류)
  const rr = rand(seed * 131), g = [0, 0, 0, 0].map(() => rr() - .5); g.push(-g.reduce((s, x) => s + x, 0));
  const e = [0, 1, 2, 3, 4].map(k => [Math.cos(k * TAU / 5), Math.sin(k * TAU / 5)]), K = Math.ceil(R / a) + 2, E = new Map(), C = [];
  for (let r = 0; r < 5; r++) for (let s = r + 1; s < 5; s++) for (let kr = -K; kr <= K; kr++) for (let ks = -K; ks <= K; ks++) {
    const det = e[r][0] * e[s][1] - e[r][1] * e[s][0], br = kr + g[r], bs = ks + g[s], px = (br * e[s][1] - bs * e[r][1]) / det, py = (bs * e[r][0] - br * e[s][0]) / det;
    const Kj = [0, 1, 2, 3, 4].map(j => j === r ? kr : j === s ? ks : Math.ceil(px * e[j][0] + py * e[j][1] - g[j]));
    const V = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, w]) => { const k = Kj.slice(); k[r] += u; k[s] += w; return [k.reduce((t, kk, j) => t + kk * e[j][0], 0) * a, k.reduce((t, kk, j) => t + kk * e[j][1], 0) * a]; });
    const cx = (V[0][0] + V[2][0]) / 2, cy = (V[0][1] + V[2][1]) / 2; if (len(cx, cy) > R) continue;
    C.push([cx, cy, (s - r) % 5 === 1 || (s - r) % 5 === 4 ? 0 : 1]);
    for (let i = 0; i < 4; i++) { const A = V[i], B = V[(i + 1) % 4], k = [Math.round(A[0] * 10 + B[0] * 10), Math.round(A[1] * 10 + B[1] * 10)].join(','); if (!E.has(k)) E.set(k, [A[0], A[1], B[0], B[1]]); } }
  const cs = a, M = new Map(); C.forEach((c, n) => { const k = Math.floor(c[0] / cs) + ',' + Math.floor(c[1] / cs); if (!M.has(k)) M.set(k, []); M.get(k).push(n); });
  const CG = (x, y) => { const gx = Math.floor(x / cs), gy = Math.floor(y / cs); let b = null, bd = 1e9; for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) (M.get(i + ',' + j) || []).forEach(n => { const d = len(C[n][0] - x, C[n][1] - y); if (d < bd) { bd = d; b = n; } }); return b == null ? null : [hh(b, 3), C[b][2], b]; };
  return { E: [...E.values()], CG, C };
}
function girihCell(v) {                                            // 한킨 : 칸 하나 안의 선분들 (칸 가운데 = 0,0) · 변 가운데에서 변과 θ 로 두 줄 → 꼭짓점 쪽 가운데 줄에서 만나요
  const hex = v.k === '육각 칸', n = hex ? 6 : 4, R = hex ? v.s / Math.sqrt(3) : v.s / Math.SQRT2, off = hex ? Math.PI / 6 : Math.PI / 4, V = [], S = [], th = v.th * D2R;
  const rot = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)], cr = (a, b) => a[0] * b[1] - a[1] * b[0];
  for (let i = 0; i < n; i++) { const t = off + i * TAU / n; V.push([R * Math.cos(t), R * Math.sin(t)]); }
  for (let i = 0; i < n; i++) { const A = V[i], B = V[(i + 1) % n], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = len(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    for (const [d, Pv] of [[rot(e, th), B], [rot([-e[0], -e[1]], -th), A]]) { const den = cr(d, Pv); if (Math.abs(den) < 1e-9) continue; const t = -cr(M, Pv) / den; if (t > 0 && t < R * 2) S.push([M[0], M[1], M[0] + d[0] * t, M[1] + d[1] * t]); } }
  return S;
}
function grayScott(N, k, seed) {                                   // 그레이 · 스콧 반응확산 (둘레 이어짐 = 이음새 없음)
  const pr = { '줄 (얼룩말)': [.022, .051], '점 (표범)': [.035, .065], '미로': [.029, .057], '구멍': [.039, .058] }[k] || [.022, .051], [f, kk] = pr, rr = rand(seed * 911);
  let U = new Float32Array(N * N).fill(1), V = new Float32Array(N * N), U2 = new Float32Array(N * N), V2 = new Float32Array(N * N);
  for (let s = 0; s < 14; s++) { const cx = Math.floor(rr() * N), cy = Math.floor(rr() * N); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const n = ((cy + j + N) % N) * N + ((cx + i + N) % N); U[n] = .5; V[n] = .25 + rr() * .05; } }
  for (let it = 0; it < 2600; it++) { for (let y = 0; y < N; y++) { const ym = ((y - 1 + N) % N) * N, yp = ((y + 1) % N) * N, y0 = y * N; for (let x = 0; x < N; x++) { const xm = (x - 1 + N) % N, xp = (x + 1) % N, n = y0 + x, u = U[n], w = V[n],
        lu = U[ym + x] + U[yp + x] + U[y0 + xm] + U[y0 + xp] - 4 * u, lv = V[ym + x] + V[yp + x] + V[y0 + xm] + V[y0 + xp] - 4 * w, uvv = u * w * w;
      U2[n] = u + (.2097 * lu - uvv + f * (1 - u)); V2[n] = w + (.105 * lv + uvv - (f + kk) * w); } } [U, U2] = [U2, U]; [V, V2] = [V2, V]; }
  return V;
}
function mazeSegs(W, H, s, seed) {                                 // 깊이 우선 탐색 미로 → 남은 벽
  const rr = rand(seed * 3331), seen = new Uint8Array(W * H), wallR = new Uint8Array(W * H).fill(1), wallB = new Uint8Array(W * H).fill(1), st = [0]; seen[0] = 1;
  while (st.length) { const c = st[st.length - 1], x = c % W, y = Math.floor(c / W), nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !seen[b * W + a]);
    if (!nb.length) { st.pop(); continue; } const [a, b] = nb[Math.floor(rr() * nb.length)], n = b * W + a; if (a > x) wallR[c] = 0; else if (a < x) wallR[n] = 0; else if (b > y) wallB[c] = 0; else wallB[n] = 0; seen[n] = 1; st.push(n); }
  const S = [], X = i => CTX.x0 + i * s, Y = j => CTX.y0 + j * s;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y * W + x; if (wallR[c] && x < W - 1) S.push([X(x + 1), Y(y), X(x + 1), Y(y + 1)]); if (wallB[c] && y < H - 1) S.push([X(x), Y(y + 1), X(x + 1), Y(y + 1)]); }
  S.push([X(0), Y(0), X(W), Y(0)], [X(W), Y(0), X(W), Y(H)], [X(W), Y(H), X(0), Y(H)], [X(0), Y(H), X(0), Y(0)]);
  return S;
}
/* ───────── 🆕 12-21 (도련 '시안 → 작업해줘') : 💠 놓기 다섯 + 글자 · 🔲 물결 줄무늬 · 동그랗게 깔기 · 타탄 · 비늘 ───────── */
const dot2 = (x, y) => x * x + y * y;
function sdHeart(x, y) { x = Math.abs(x); if (y + x > 1) return Math.sqrt(dot2(x - .25, y - .75)) - Math.SQRT2 / 4; const m = .5 * Math.max(x + y, 0); return Math.sqrt(Math.min(dot2(x, y - 1), dot2(x - m, y - m))) * Math.sign(x - y); }
function sdUCap(x, y, r1, r2, h) { x = Math.abs(x); const b = (r1 - r2) / h, a = Math.sqrt(Math.max(0, 1 - b * b)), k = -b * x + a * y; if (k < 0) return len(x, y) - r1; if (k > a * h) return len(x, y - h) - r2; return x * a + y * b - r1; }
function sdTri(px, py, A, B, C) { const e = [[B[0] - A[0], B[1] - A[1]], [C[0] - B[0], C[1] - B[1]], [A[0] - C[0], A[1] - C[1]]], V = [A, B, C]; let d = 1e9, s = 0;
  for (let i = 0; i < 3; i++) { const w = [px - V[i][0], py - V[i][1]], E = e[i], t = clamp((w[0] * E[0] + w[1] * E[1]) / dot2(E[0], E[1]), 0, 1); d = Math.min(d, dot2(w[0] - E[0] * t, w[1] - E[1] * t)); }
  const c = (P0, P1) => (P1[0] - P0[0]) * (py - P0[1]) - (P1[1] - P0[1]) * (px - P0[0]); const s1 = c(A, B), s2 = c(B, C), s3 = c(C, A); s = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0) ? -1 : 1; return s * Math.sqrt(d); }
function sdRBox(x, y, w, h, r) { const qx = Math.abs(x) - w + r, qy = Math.abs(y) - h + r; return len(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }
const TXT = new Map();   // 🔤 글자 = 캔버스에 그려 진하기로 (같은 글자는 기억)
/* 🔤 글자 그림 (도련 12-22 '글자 · 묶기만 되면') : 글꼴 · 자간 · 줄 바꿈 (줄 간격) · 세로쓰기 · 아직 안 받은 글꼴 = 받으면 다시 그려요 (ShapeKit.onFont) */
const FONTS = { '기본': '', '둥근': 'Jua', '손글씨': 'Nanum Pen Script', '귀여운': 'Cute Font', '붓글씨': 'East Sea Dokdo', '명조': 'Nanum Myeongjo', '굵은': 'Black Han Sans', '고딕': 'Noto Sans KR' };
function txtField(t, bold, o) { o = o || {}; const key = [t, bold, o.font, o.ls, o.lh, o.vert].join('|'); if (TXT.has(key)) return TXT.get(key); if (typeof document === 'undefined') return null;
  const fam = FONTS[o.font] ? `'${FONTS[o.font]}', ` : '', F = `${bold ? '800' : '500'} 100px ${fam}${getComputedStyle(document.body).fontFamily || 'sans-serif'}`, ls = +o.ls || 0, lh = +o.lh || 1.2;
  let ok = true; if (fam && document.fonts && !document.fonts.check(F, t || ' ')) { ok = false; document.fonts.load(F, t || ' ').then(() => { memo.clear(); if (window.ShapeKit && ShapeKit.onFont) ShapeKit.onFont(); }).catch(() => {}); }
  const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = F; const L = String(t || ' ').split('\n').map(l => [...l]), cw = ch => x.measureText(ch).width;
  let W, H; if (o.vert) { W = Math.ceil(L.length * 100 * lh) + 40; H = Math.ceil(Math.max(1, ...L.map(l => l.length)) * (100 + ls)) + 40; } else { W = Math.ceil(Math.max(1, ...L.map(l => l.reduce((a, ch) => a + cw(ch), 0) + ls * Math.max(0, l.length - 1)))) + 40; H = Math.ceil(L.length * 100 * lh) + 50; }
  c.width = Math.max(8, W); c.height = Math.max(8, H); x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000';
  L.forEach((l, i) => { if (o.vert) { const cx = c.width / 2 + ((L.length - 1) / 2 - i) * 100 * lh, n = l.length; l.forEach((ch, j) => x.fillText(ch, cx, c.height / 2 + (j - (n - 1) / 2) * (100 + ls) + 4)); }
    else { const cy = c.height / 2 + (i - (L.length - 1) / 2) * 100 * lh + 4, tw = l.reduce((a, ch) => a + cw(ch), 0) + ls * Math.max(0, l.length - 1); let px = c.width / 2 - tw / 2; l.forEach(ch => { const w = cw(ch); x.fillText(ch, px + w / 2, cy); px += w + ls; }); } });
  const A = x.getImageData(0, 0, c.width, c.height).data, r = { W: c.width, H: c.height, a: new Float32Array(c.width * c.height) }; for (let i = 0; i < r.W * r.H; i++) r.a[i] = A[i * 4 + 3] / 255;
  if (ok) { TXT.set(key, r); if (TXT.size > 40) TXT.delete(TXT.keys().next().value); } return r; }
let SCW = [0, 0];
Object.assign(P, {
  heart: { cat: '놓기', lv: '초', n: '하트', ic: 'M12 20C5 14 3 10 5 7c2-3 5-2 7 1 2-3 5-4 7-1 2 3 0 7-7 13z', m: '두 원 + 아래로 모이는 선 = 하트 (거리장 · 이니고 퀼레즈 하트) · 볼록 = 위 둥근 곳 높이', prim: 1, f: [...POS, ['r', '크기', 4, 150, 1], ['b', '볼록', 0, 1, .05], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, r: 50, b: .5, rot: 0 },
    fn: v => { const k = .55 / v.r, sq = 1.3 - .6 * v.b, a = (v.rot || 0) * D2R; return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, a); let Y = .52 - ly * k; if (Y > .45) Y = .45 + (Y - .45) * sq; return sdHeart(lx * k, Y) / k; }; },   // 볼록 = 위 둥근 곳만 세로로 늘였다 줄였다
    hd: v => [hC(v), hR(v, 'r', '크기', (v.rot || 0) * D2R), hA(v, 'rot', v.r + 24, '돌리기', -90), { id: 'b', p: LW(v, 0, -v.r * (.35 + .5 * v.b)), o: LW(v, 0, -v.r * .35), c: 'p', lab: '볼록', set: (v, q) => { v.b = clamp(Math.round((-LI(v, q)[1] / Math.max(1, v.r) - .35) / .5 * 20) / 20, 0, 1); } }] },   // 🔄 돌리기 = 하트째 돌아요 (별과 같게 · 도련 12-26)
  tear: { cat: '놓기', lv: '초', n: '물방울', ic: 'M12 3c4 6 6 9 6 12a6 6 0 01-12 0c0-3 2-6 6-12z', m: '아래 큰 원 + 위 아주 작은 원을 잇는 접선 = 물방울 (원뿔 + 원)', prim: 1, f: [...POS, ['r', '크기', 4, 150, 1], ['t', '뾰족', .8, 3, .05], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, r: 40, t: 1.7, rot: 0 },
    fn: v => { const a = (v.rot || 0) * D2R; return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, a); return sdUCap(lx, -ly, v.r, v.r * .04, v.r * v.t); }; },
    hd: v => [hC(v), hR(v, 'r', '크기', (v.rot || 0) * D2R), hA(v, 'rot', v.r * Math.max(1, v.t) + 24, '돌리기', -90), { id: 't', p: LW(v, 16, -v.r * v.t), o: LW(v, 16, 0), c: 'p', lab: '뾰족', set: (v, q) => { v.t = clamp(Math.round(-LI(v, q)[1] / Math.max(1, v.r) * 20) / 20, .8, 3); } }] },
  moon: { cat: '놓기', lv: '초', n: '초승달', ic: 'M15 3a9 9 0 100 18 7 7 0 110-18z', m: '큰 원에서 옆으로 비낀 원을 빼요 = 초승달 (원 − 원)', prim: 1, f: [...POS, ['r', '크기', 4, 150, 1], ['th', '두께', .1, 1, .01], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, r: 45, th: .45, rot: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, (v.rot || 0) * D2R); return Math.max(len(lx, ly) - v.r, -(len(lx - v.r * v.th, ly) - v.r * .9)); },
    hd: v => [hC(v), hR(v, 'r', '크기', Math.PI + (v.rot || 0) * D2R), hA(v, 'rot', v.r + 24, '돌리기', -90), { id: 'th', p: LW(v, v.r * v.th, 0), o: [v.x, v.y], c: 'p', lab: '두께', set: (v, q) => { v.th = clamp(Math.round(LI(v, q)[0] / Math.max(1, v.r) * 100) / 100, .1, 1); } }] },
  bubble: { cat: '놓기', lv: '초', n: '말풍선', ic: 'M4 5h16v10H10l-4 4v-4H4z', m: '둥근 네모 + 세모 꼬리 = 말풍선 (부드러운 합)', prim: 1, f: [...POS, ['r', '크기', 6, 150, 1], ['tx', '꼬리', -.8, .8, .05], ['rot', '돌리기', -180, 180, 1, '°']], d: { x: 0, y: 0, r: 60, tx: -.35, rot: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, (v.rot || 0) * D2R), R = v.r, h = R * .62, b = sdRBox(lx, ly, R, h, R * .3), X = v.tx * R; return smin(b, sdTri(lx, ly, [X - R * .14, h - R * .05], [X + R * .14, h - R * .05], [X - R * .22, h + R * .45]), R * .06); },
    hd: v => [hC(v), hR(v, 'r', '크기', (v.rot || 0) * D2R), hA(v, 'rot', v.r + 24, '돌리기', -90), { id: 'tx', p: LW(v, v.tx * v.r - v.r * .22, v.r * 1.07), o: LW(v, 0, v.r * 1.07), c: 'p', lab: '꼬리', set: (v, q) => { v.tx = clamp(Math.round((LI(v, q)[0] / Math.max(1, v.r) + .22) * 20) / 20, -.8, .8); } }] },
  text: { cat: '놓기', lv: '초', n: '글자', ic: 'M5 5h14 M12 5v14 M9 19h6', m: '글자를 그림으로 그려 진하기의 반 = 둘레 · 〰 곡선 따라 = 베지어 길 위 가장 가까운 점까지 길이 (호의 길이) + 옆 거리 (법선) 로 글자 칸을 펴요', prim: 1, txt: 1, sel: [['font', '글꼴', Object.keys(FONTS)], ['k', '굵기', ['굵게', '보통']], ['dir', '쓰기', ['가로', '세로']], ['path', '줄', ['곧게', '곡선 따라', '원 따라', '원 아래쪽']]], f: [...POS.map(q => [...q.slice(0, 4), .1, ...q.slice(5)]), ['r', '크기', 6, 150, .1], ['rot', '기울기', -180, 180, 1, '°'], ['ls', '자간', -30, 80, 1], ['lh', '줄 간격', .7, 2.5, .05], ['R', '원 반지름', 20, 220, 1], ['a0', '원 가운데 각도', -180, 180, 1, '°']],
    fv: v => { const F = P.text.f, rnd = v.path === '원 따라' || v.path === '원 아래쪽'; return F.filter(q => (q[0] !== 'R' && q[0] !== 'a0' || rnd) && (q[0] !== 'rot' || v.path === '곧게') && (q[0] !== 'lh' || String(v.txt || '').includes('\n'))); },
    d: { x: 0, y: 0, r: 30, rot: 0, k: '굵게', font: '기본', dir: '가로', ls: 0, lh: 1.2, R: 80, a0: -90, path: '곧게', txt: '말랑', x0: -110, y0: 30, x1: -50, y1: -70, x2: 50, y2: 70, x3: 110, y3: -30 },
    fn: v => { const T = txtField(String(v.txt || ''), v.k !== '보통', { font: v.font, ls: v.ls, lh: v.lh, vert: v.dir === '세로' && v.path === '곧게' }); if (!T) return () => 1e3; const k = 50 / v.r, a = (v.rot || 0) * D2R;
      const S = (u, w) => { if (u < 1 || w < 1 || u > T.W - 2 || w > T.H - 2) return 4 / k + 1; const i = u | 0, j = w | 0, fu = u - i, fw = w - j, A = T.a, W = T.W; const al = (A[j * W + i] * (1 - fu) + A[j * W + i + 1] * fu) * (1 - fw) + (A[(j + 1) * W + i] * (1 - fu) + A[(j + 1) * W + i + 1] * fu) * fw; return (.5 - al) * 3 / k; };
      if (v.path === '원 따라' || v.path === '원 아래쪽') { const R = Math.max(5, v.R || 80), c0 = (v.a0 == null ? -90 : v.a0) * D2R, dn = v.path === '원 아래쪽', wr = q => { q %= TAU; return q > Math.PI ? q - TAU : q < -Math.PI ? q + TAU : q; };   // ⭕ 원 한 바퀴 = 각도 × 반지름 (호의 길이) + 반지름 차 (바깥 = 글자 위)
        return (x, y) => { const dx = x - v.x, dy = y - v.y, rho = len(dx, dy), d = wr(Math.atan2(dy, dx) - c0), sArc = (dn ? -d : d) * R, n = dn ? rho - R : R - rho; return S(sArc * k + T.W / 2, n * k + T.H / 2); }; }
      if (v.path === '곡선 따라') { const N = 80, Q = [], Ls = [0]; for (let n = 0; n <= N; n++) { const t = n / N, m = 1 - t; Q.push([m * m * m * v.x0 + 3 * m * m * t * v.x1 + 3 * m * t * t * v.x2 + t * t * t * v.x3, m * m * m * v.y0 + 3 * m * m * t * v.y1 + 3 * m * t * t * v.y2 + t * t * t * v.y3]); if (n) Ls.push(Ls[n - 1] + len(Q[n][0] - Q[n - 1][0], Q[n][1] - Q[n - 1][1])); }
        const TL = Ls[N], half = (T.W / 2) / k;   // 글자 가운데 = 길 가운데
        return (x, y) => { let bd = 1e9, bs = 0, bn = 0; for (let n = 0; n < N; n++) { const A = Q[n], B = Q[n + 1], ex = B[0] - A[0], ey = B[1] - A[1], l2 = ex * ex + ey * ey || 1, t0 = ((x - A[0]) * ex + (y - A[1]) * ey) / l2, t = (n === 0 && t0 < 0) || (n === N - 1 && t0 > 1) ? t0 : clamp(t0, 0, 1), px = A[0] + ex * t, py = A[1] + ey * t, d = dot2(x - px, y - py);
            if (d < bd) { bd = d; const l = Math.sqrt(l2); bs = Ls[n] + l * t; bn = ((x - A[0]) * -ey + (y - A[1]) * ex) / l; } } return S((bs - TL / 2) * k + T.W / 2, bn * k + T.H / 2); }; }
      return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, a); return S(lx * k + T.W / 2, ly * k + T.H / 2); }; },
    hd: v => v.path === '원 따라' || v.path === '원 아래쪽' ? [hC(v), hR(v, 'R', '원 크기', ((v.a0 == null ? -90 : v.a0) + 40) * D2R), hR(v, 'r', '글자 크기', ((v.a0 == null ? -90 : v.a0) + 140) * D2R)] : v.path === '곡선 따라' ? [0, 1, 2, 3].map(n => ({ id: 'p' + n, k: ['x' + n, 'y' + n], p: [v['x' + n], v['y' + n]], o: n === 1 ? [v.x0, v.y0] : n === 2 ? [v.x3, v.y3] : null, c: n === 0 || n === 3 ? 'y' : 'b', lab: ['시작', '휘기', '휘기', '끝'][n], set: (v, q) => { v['x' + n] = Math.round(q[0]); v['y' + n] = Math.round(q[1]); } })) : [hC(v), hR(v, 'r', '크기', Math.PI / 2)] },
  /* 🔲 패턴 */
  dots: { cat: '놓기', menu: 0, lv: '초', n: '도트', ic: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z M9 9h6v6H9z', m: '칸에 찍어요 · 붙은 칸 = 한 덩어리 · 크게 해도 또렷 (js/glshape.js dotItems)', prim: 1,
    f: [...POS, ['s', '칸 크기', 2, 40, .5], ['rot', '돌리기', -180, 180, 1, '°'], ['w', '테두리 굵기', 0, 1, .05]], d: { x: 0, y: 0, s: 10, n: 16, rot: 0, w: .2, ec: '#8e3a5e', pal: [], px: null }, noGui: () => ['w'],
    fn: v => { const G = dotGeo(v), s = Math.max(.1, +v.s || 10), a = (v.rot || 0) * D2R; if (!G.A.length) return () => 1e9; const S = G.A.map(q => q.map(z => z * s)), D = segGrid(S, 40);
      return (x, y) => { const [lx, ly] = rotIn(x - (v.x || 0), y - (v.y || 0), a), d = D(lx, ly); let ins = false; for (const q of S) if ((q[3] > ly) !== (q[1] > ly) && lx < q[0]) ins = !ins; return ins ? -d : d; }; },   // 세로 변만 세요 (변 = 가로 · 세로뿐)
    hd: v => { const h = v.n / 2 * v.s; return [{ id: 'c', p: LW(v, 0, h + 20), o: LW(v, 0, h), c: 'y', lab: '자리', set: (v, q) => { const [ox, oy] = rotP(0, v.n / 2 * v.s + 20, (v.rot || 0) * D2R); v.x = q[0] - ox; v.y = q[1] - oy; } },
      { id: 's', p: LW(v, h + 14, h + 14), o: LW(v, h, h), c: 'g', lab: '칸 크기', set: (v, q) => { const [lx, ly] = LI(v, q); v.s = clamp(Math.round((Math.max(lx, ly) - 14) / (v.n / 2) * 2) / 2, 2, 40); } }, Object.assign(hA(v, 'rot', h + 20, '돌리기', -90), { o: LW(v, 0, -h) })]; } },   // 점 = 모눈 밖 (찍는 데 걸리지 않게)
  curve: { cat: '놓기', menu: 0, lv: '초', n: '곡선', ic: 'M4 17c3-9 6-11 8-6s5 4 8-6', m: '블록 안 도구로 그려요 (점 찍기 · 곡선 · 선 · 점 다듬기) · 🪣 칠하기 = 닫힌 선 안을 칠해요', prim: 1, f: [['w', '선 굵기', 0, 60, .5], ['op', '투명도', .05, 1, .05]],
    d: { ps: [], w: 6, op: 1 },   /* 〰 곡선 블록 (도련 12-26 '곡선을 누르면 블록 · 블록에 곡선 도구') : ps = [{ p: [{ x, y, hi, ho, sm }], cl 닫힘, fc 면 색, sc 선 색 (없으면 안 그려요) }] 모양 칸 좌표 · pl = 셰이더 조각 (선 · 면 하나씩 · js/glshape.js) */
    fn: v => { const W = Math.max(0, +v.w || 0), S = [], Fl = []; if (Array.isArray(v.pl)) { if (v.k === '면') Fl.push(...v.pl.filter(Array.isArray)); else S.push(...v.pl.filter(x => Array.isArray(x) || (x && Array.isArray(x.A)))); }
      else { const one = q => { if (!q || typeof q !== 'object') return; if (q.g) { (Array.isArray(q.it) ? q.it.slice(0, 20) : []).forEach(x => q.g === 'none' ? one(x) : x.cl && Fl.push(crvFlat(x))); return; } const A = crvFlat(q); if (A.length < 4) return; if (q.cl && q.fc) Fl.push(A); if (q.sc) S.push({ A, r: Math.max(.5, q.w != null ? +q.w || .5 : W) / 2 }); };   // 그룹 · 점선은 모양 잡기만 (그림 = js/glshape.js crvItems)
        (Array.isArray(v.ps) ? v.ps : []).slice(0, 60).forEach(one); }
      const F = [], toQ = (A, r) => { const Q = []; for (let i = 0; i + 1 < A.length; i += 2) Q.push([+A[i] || 0, +A[i + 1] || 0, r]); return Q; };
      S.forEach(x => F.push(Array.isArray(x) ? lineD(toQ(x, Math.max(W, .5) / 2)) : lineD(toQ(x.A, x.r)))); Fl.forEach(A => { if (A.length >= 6) F.push(polyS(toQ(A, 0))); });
      return F.length ? (x, y) => { let m = 1e9; for (const g of F) { const d = g(x, y); if (d < m) m = d; } return m; } : () => 1e9; } },
  cloud: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '구름', ic: 'M7 17h10a4 4 0 000-8 5 5 0 00-9.5-1.5A3.5 3.5 0 007 17z', m: '잡음을 겹겹이 (fbm) · 진한 곳만 남겨요 · 🧱 필터 불꽃 · 탄 자국의 밑재료 (모양 레이어 가져오기)', f: [['s', '크기', 10, 400, 1], ['t', '남기기', .05, .95, .01], ['o', '겹', 1, 6, 1], ['sd', '씨앗', 0, 99, 1], ['rot', '돌리기', -180, 180, 1, '°']], d: { s: 90, t: .5, o: 4, sd: 1, rot: 0 },
    fn: v => (x0, y0) => { const [x, y] = rotIn(x0, y0, (v.rot || 0) * D2R); return (v.t - fbJ(x / v.s, y / v.s, v.sd, Math.round(v.o))) * v.s * .6; } },
  gridl: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '모눈', ic: 'M4 4h16v16H4z M4 10h16 M4 15h16 M10 4v16 M15 4v16', m: '가로 · 세로 같은 간격 선 (x mod p · y mod p)', f: [['p', '간격', 4, 150, 1], ['w', '굵기', .5, 40, .5], ['a', '각도', -90, 90, 1, '°']], d: { p: 30, w: 3, a: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x, y, v.a * D2R), m = q => Math.abs((((q + v.p / 2) % v.p) + v.p) % v.p - v.p / 2); return Math.min(m(lx), m(ly)) - v.w / 2; } },
  ripple: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '동심원', ic: 'M12 12h.1 M12 8a4 4 0 110 8 4 4 0 010-8 M12 4a8 8 0 110 16 8 8 0 010-16', m: '가운데에서 같은 간격 고리 (거리 mod p)', f: [['p', '간격', 4, 150, 1], ['w', '굵기', 1, 100, 1]], d: { p: 30, w: 10 },
    fn: v => (x, y) => { const r = len(x, y), m = ((r % v.p) + v.p) % v.p; return Math.abs(m - v.p / 2) - v.w / 2; } },
  spokes: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '방사 줄', ic: 'M12 12L12 3 M12 12l6.4-6.4 M12 12h9 M12 12l6.4 6.4 M12 12v9 M12 12l-6.4 6.4 M12 12H3 M12 12L5.6 5.6', m: '한 점에서 사방으로 퍼지는 줄 (각도 mod 360/n)', f: [['n', '줄 수', 2, 72, 1], ['w', '굵기', 1, 100, 1], ['a', '돌리기', -180, 180, 1, '°']], d: { n: 12, w: 14, a: 0 },
    fn: v => (x, y) => { const st = TAU / Math.round(v.n), a = Math.atan2(y, x) - v.a * D2R, m = (((a + st / 2) % st) + st) % st - st / 2; return Math.abs(Math.sin(m)) * len(x, y) - v.w / 2; } },
  swirl: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '소용돌이', ic: 'M12 12c0-1 2-1 2 0s-1 3-3 3-4-2-4-4 2-6 5-6 7 3 7 6', m: '돌수록 멀어지는 줄 (아르키메데스 나선 r = p·θ/2π)', f: [['p', '간격', 6, 150, 1], ['w', '굵기', 1, 100, 1]], d: { p: 30, w: 12 },
    fn: v => (x, y) => { const q = len(x, y) - v.p * (Math.atan2(y, x) + Math.PI) / TAU, m = ((q % v.p) + v.p) % v.p; return Math.abs(m - v.p / 2) - v.w / 2; } },
  wstripe: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '물결 줄무늬', ic: 'M3 8c3-3 6 3 9 0s6 3 9 0 M3 15c3-3 6 3 9 0s6 3 9 0', m: '줄무늬 + 사인 (물결) · 삼각파 (지그재그 = 쉐브론)', sel: [['k', '모양', ['물결', '지그재그']]], f: [['p', '간격', 6, 150, 1], ['w', '굵기', 1, 100, 1], ['A', '높이', 0, 50, .5], ['L', '물결 길이', 10, 300, 1], ['a', '각도', -90, 90, 1, '°']], d: { k: '물결', p: 30, w: 12, A: 6, L: 60, a: 0 },
    fn: v => (x, y) => { const [lx, ly] = rotIn(x, y, v.a * D2R), f = lx / v.L, off = v.k === '지그재그' ? v.A * (4 * Math.abs(f - Math.floor(f) - .5) - 1) : v.A * Math.sin(TAU * f), u = ly - off, m = ((u % v.p) + v.p) % v.p; return Math.abs(m - v.p / 2) - v.w / 2; } },
  tring: { cat: '칸', kit: 'pat', tile: 1, lv: '중', n: '동그랗게 깔기', ic: 'M12 12h.1 M12 7a5 5 0 110 10 5 5 0 010-10 M12 3a9 9 0 110 18 9 9 0 010-18', m: '가운데에서 링으로 · 링마다 칸 수 = 둘레 ÷ 칸 간격 (2πR ÷ s) · 만다라 · 과녁', sel: [['k', '방향', ['바깥 보기', '그대로']]], f: [['dr', '링 간격', 10, 200, 1], ['ds', '칸 간격', 10, 200, 1]], d: { k: '바깥 보기', dr: 50, ds: 50 },
    op: (F, v) => tileEval(F, (x, y) => { const o = [], k0 = Math.round(len(x, y) / v.dr), A = Math.atan2(y, x); for (let k = Math.max(0, k0 - 1); k <= k0 + 1; k++) { const R = k * v.dr, n = k ? Math.max(1, Math.round(TAU * R / v.ds)) : 1, st = TAU / n, sh = k % 2 ? st / 2 : 0, j0 = Math.round((A - sh) / st);
      for (let j = j0 - 1; j <= j0 + 1; j++) { const a = j * st + sh; o.push([((j % n) + n) % n, k, R * Math.cos(a), R * Math.sin(a), v.k === '그대로' || !k ? 0 : a + Math.PI / 2]); } } return o; }, v) },
  tartan: { cat: '무늬', kit: 'pat', prim: 1, lv: '중', n: '타탄', ic: 'M4 4h16v16H4z M9 4v16 M4 9h16 M15 4v16 M4 15h16', m: '굵기 · 색이 다른 줄을 가로 세로로 · 겹친 곳 = 능직 (사선 칸마다 가로 실 · 세로 실 번갈아) · 🎨 무늬 색 차례', f: [['s', '한 벌', 20, 300, 1], ['t', '실 굵기', 1, 12, .5]], d: { s: 110, t: 2 },
    fn: v => (x, y) => Math.max(CTX.x0 - x, x - CTX.x1, CTX.y0 - y, y - CTX.y1),
    cf: v => { const B = [[6, 0], [2, 1], [3, 0], [1, 2], [5, 0], [1, 3], [2, 1]], T = B.reduce((a, b) => a + b[0], 0), at = u => { let f = ((u / v.s) % 1 + 1) % 1 * T; for (const [w, c] of B) { if (f < w) return c; f -= w; } return 0; };
      return (w, x, y, n) => { const tw = Math.floor((x + y) / v.t) % 2 === 0; return (tw ? at(x) : at(y)) % n; }; } },
  scale: { cat: '무늬', kit: 'pat', prim: 1, lv: '초', n: '비늘', ic: 'M4 12a4 4 0 008 0 4 4 0 008 0 M8 18a4 4 0 008 0', m: '원을 줄마다 반 칸 비껴 겹겹이 (위 줄이 앞) = 물고기 비늘 · 구름 무늬 · 🎨 무늬 색 차례', f: [['r', '크기', 6, 100, 1], ['g', '틈', 0, 10, .5]], d: { r: 20, g: 2 },
    fn: v => (x, y) => { const r = v.r, j0 = Math.floor(y / r); for (let j = j0 - 1; j <= j0 + 2; j++) { const cy = j * r, sh = ((j % 2) + 2) % 2 ? r : 0, i0 = Math.round((x - sh) / (2 * r)); let best = null;
        for (let i = i0 - 1; i <= i0 + 1; i++) { const d = len(x - (i * 2 * r + sh), y - cy); if (d <= r && (!best || d < best[0])) best = [d, i]; } if (best) { SCW = [best[1], j]; return v.g / 2 - (r - best[0]); } } return 1; },
    cf: v => (w, x, y, n) => { const i = SCW[0], j = SCW[1]; return (((i + j * 2) % n) + n) % n; } },
});
/* 🔗 합치기 서랍 = 겹치기 (mix) · 말랑 (soft) (이름 = 도련 12-25 추천대로) · 겹치기 (도련 12-25 시안) = 그리지 않는 블록 · 그림 = js/glshape.js items · a · b = 블록 id (b 'all' = 모양 전체) · keep 전부 · 안에만 · 밖에만 · vis 상대도 보이기 · 🫧 말랑 블록 (soft) = 바로 위 섞기의 k 말랑 · mc 색이 만나는 곳 */
/* 🧩 내 모양 (도련 12-27 · 노드로 직접 만든 모양) = 거리 그림 (js/nodefx.js shape · 부품 좌표 0 ~ 1 네모) 을 크기 r (네모 반쪽) 만큼 · 막대 = 꺼낸 값 (fv) · 그림은 js/glshape.js 가 같은 거리 그림으로 */
P.nd = { cat: '놓기', menu: 0, prim: 1, lv: '중', n: '내 부품', ic: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', m: '노드로 직접 만든 모양', f: [...POS, ['r', '크기', 10, 400, 1], ['rot', '돌리기', -180, 180, 1, '°']], fv: v => P.nd.f.concat(v.nd && window.NodeFx ? ((NodeFx.def(v.nd) || {}).ps || []).map(q => [q[0], q[1], q[3], q[4], q[5]]) : []), d: { x: 0, y: 0, r: 100, rot: 0, nd: null },
  hd: v => [hC(v), hR(v, 'r', '크기', (v.rot || 0) * D2R), hA(v, 'rot', v.r + 24, '돌리기', -90)],
  fn: v => { const o = window.NodeFx && NodeFx.shape(v), S = 2 * Math.max(1, v.r), a = (v.rot || 0) * D2R; if (!o) return () => 1e3; const { D, z } = o, at = (i, j) => D[Math.max(0, Math.min(z - 1, j)) * z + Math.max(0, Math.min(z - 1, i))];
    return (x, y) => { const [lx, ly] = rotIn(x - v.x, y - v.y, a), X = lx / S, Y = ly / S, fx = clamp((X + .5) * z - .5, 0, z - 1), fy = clamp((.5 - Y) * z - .5, 0, z - 1), i = Math.floor(fx), j = Math.floor(fy), d = mix(mix(at(i, j), at(i + 1, j), fx - i), mix(at(i, j + 1), at(i + 1, j + 1), fx - i), fy - j), bx = Math.abs(X) - .5, by = Math.abs(Y) - .5; return Math.max(d, Math.min(Math.max(bx, by), 0) + len(Math.max(bx, 0), Math.max(by, 0))) * S; }; } };
/* 🧩 내 무늬 (ndp · 종이 가득) · 내 부품 (ndm · 앞에 쌓은 모양 F 를 바꿔요) (도련 12-27 '모양 · 무늬 · 부품') : 그리기 = js/glshape.js ndG (노드 → 셰이더 글) · 여기 = 누르기 · 상자용으로 넓은 판에 한 번 재서 읽어요 */
const NDZ = 256, NDH = 400, isNd = t => t === 'nd' || t === 'ndp' || t === 'ndm';
function ndF(v, F) { let D = null; const S = 2 * Math.max(1, v.r), H = NDH / S, a = (v.rot || 0) * D2R, z = NDZ, get = () => { let base = null; if (F) { base = new Float32Array(z * z); for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const [x, y] = rotP(((i + .5) / z - .5) * 2 * NDH, (.5 - (j + .5) / z) * 2 * NDH, a); base[j * z + i] = F(x + v.x, y + v.y) / S; } } D = window.NodeFx && NodeFx.wide(v, H, z, base) || 0; };
  return (x, y) => { if (D === null) get(); if (!D) return F ? F(x, y) : 1e3; const [lx, ly] = rotIn(x - v.x, y - v.y, a), X = (lx / (2 * NDH) + .5) * z - .5, Y = (.5 - ly / (2 * NDH)) * z - .5, fx = clamp(X, 0, z - 1.001), fy = clamp(Y, 0, z - 1.001), i = Math.floor(fx), j = Math.floor(fy), k = j * z + i; return mix(mix(D[k], D[k + 1], fx - i), mix(D[k + z], D[k + z + 1], fx - i), fy - j) * S + len(X - fx, Y - fy) * 2 * NDH / z; }; }
P.ndp = Object.assign({}, P.nd, { cat: '무늬', kit: 'pat', fn: v => ndF(v, null) });
P.ndm = Object.assign({}, P.nd, { cat: '바꾸기', prim: 0, op: (F, v) => ndF(v, F) }); delete P.ndm.fn;
const fOf = st => { const p = P[st.t]; return p.fv && isNd(st.t) ? p.fv(st.v) : p.f; }, ndMv = st => isNd(st.t) && !!st.v.nd && !!window.NodeFx && NodeFx.moves(st.v.nd);
P.mix = { cat: '합치기', meta: 1, lv: '초', n: '겹치기', ic: 'M8 12a4 4 0 108 0 4 4 0 10-8 0 M3 12a5 5 0 1010 0 5 5 0 10-10 0 M11 12a5 5 0 1010 0 5 5 0 10-10 0', m: 'A ↔ B · 어디를 남길까 · 상대도 보이기', f: [], d: { a: '', b: '', keep: 'all', vis: 1 } };
P.blend = { cat: '합치기', meta: 1, lv: '초', n: '색 섞기', ic: 'M4 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M12 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M8 12h8', m: '두 블록 사이를 모양 · 색이 조금씩 바뀌는 장으로 채워요', f: [['n', '장 수', 1, 20, 1]], d: { a: '', b: '', n: 10 } };   // 🔀 색 섞기 (도련 12-25 '섞기도 블록 추가로') · a · b = 블록 id
P.soft = { cat: '합치기', meta: 1, lv: '초', n: '말랑', ic: 'M5 14c0-5 4-8 7-8s7 3 7 8-3 5-7 5-7 0-7-5z', m: '바로 위 겹치기의 경계를 말랑하게 · 색이 만나는 곳', f: [['k', '🫧 말랑', 0, 40, .5]], d: { k: 12, mc: '' } };   // 🫧 말랑 = 섞기와 따로 (도련 12-25)
/* ✨ 꾸미기 (도련 12-25 '기능을 하나씩 · 짝끼리 붙여서') = 그리지 않는 블록 (meta) · 값은 블록에 · 그림판 lookSync 가 모양 칠 (sh.fl · gr · pg …) 로 옮겨요 · 늘 쌓은 차례 맨 밑 */
Object.assign(P, {
  kline: { cat: '꾸미기', meta: 1, lv: '초', n: '면 · 선', ic: 'M4 20l4-1 11-11-3-3L5 16z M14 6l3 3', m: '모양 둘레를 따라 선 (선만 · 면 + 선) · 두께 · 색', sel: [['fl', '어떻게', ['선', '면 + 선']]], f: [['lw', '선 두께', .5, 20, .5]], d: { fl: '면 + 선', lw: 2, lc: '' } },
  kgrad: { cat: '꾸미기', meta: 1, lv: '초', n: '그라데이션', ic: 'M4 4h16v16H4z M4 20L20 4', m: '모양 색 → 끝 색 (선형 · 원형 · 자유 점) · 종이 위 손잡이', f: [], d: { g: null } },
  kgrain: { cat: '꾸미기', meta: 1, lv: '초', n: '알갱이', ic: 'M6 6h.1 M12 8h.1 M17 6h.1 M8 13h.1 M15 12h.1 M6 18h.1 M12 17h.1 M18 18h.1', m: '칠을 모래처럼', f: [['a', '알갱이', 0, 1, .05]], d: { a: .5 } },
  kspark: { cat: '꾸미기', meta: 1, lv: '초', n: '반짝이', ic: 'M12 3v6 M12 15v6 M3 12h6 M15 12h6', m: '흰 반짝이 점', f: [['a', '반짝이', 0, 1, .05]], d: { a: .5 } },
  kop: { cat: '꾸미기', meta: 1, lv: '초', n: '투명도', ic: 'M12 4a8 8 0 110 16 8 8 0 010-16z M12 4v16', m: '비치게', f: [['a', '투명도', .1, 1, .05]], d: { a: .7 } },
  kgloss: { cat: '꾸미기', meta: 1, lv: '초', n: '광택', ic: 'M8 7a6 6 0 016-2', m: '위쪽 흰 빛', f: [['a', '광택', 0, 30, 1]], d: { a: 10 } },
  kshadow: { cat: '꾸미기', meta: 1, lv: '초', n: '그림자', ic: 'M10 4a6 6 0 110 12 6 6 0 010-12z M14 20a6 6 0 006-6', m: '모양 그림자 · 거리 · 방향 (종이 위 점을 끌어도 돼요)', f: [['d', '거리', 0, 30, 1], ['a', '방향', 0, 360, 5, '°']], d: { d: 10, a: 45 } },
});
/* 서랍 · 모양 / 패턴 어디에 (kit = 'shp' 모양 · 'pat' 패턴 · 겹치는 부품 없음 · 도련 12-21) */
['voronoi', 'delaunay', 'truchet'].forEach(k => { P[k].kit = 'pat'; }); P.stripes.kit = 'pat';   // ║ 줄무늬 = 패턴만 (도련 12-21 '모양은 모양만 · 패턴은 패턴만')
P.spiro.kit = P.walk.kit = 'shp'; P.spiro.cat = P.walk.cat = '놓기';   // 🌀 스파이로 · 랜덤 워크 = 모양 하나라 💠 모양으로 (12-21)
P.wallpaper.kit = 'pat'; P.wallpaper.cat = '칸'; P.wallpaper.tile = 1; P.gridRep.kit = 'pat'; P.gridRep.cat = '칸'; P.gridRep.n = '몇 개만'; P.jitter.cat = '바꾸기';
P.voronoi.op0 = P.voronoi.op; P.voronoi.op = (F, v) => { const g = P.voronoi.op0(F, v), rr = rand(v.seed * 7919), Q = []; for (let i = 0; i < v.n; i++) Q.push([(rr() * 2 - 1) * v.R, (rr() * 2 - 1) * v.R]); return (x, y) => { const d = g(x, y); let b = 0, bd = 1e9; Q.forEach((q, n) => { const e = len(x - q[0], y - q[1]); if (e < bd) { bd = e; b = n; } }); WIN = [hh(b, 9), b, 0]; return d; }; };   // 🎨 보로노이 칸마다 색
const kitOf = (p, kit) => (p.kit || 'shp') === kit;
const catOf = p => p.cat;
const KITS = {
  shp: [['놓기', '놓기', 'M12 4a8 8 0 110 16 8 8 0 010-16z', '모양 하나 · 식으로 그리는 선 (그래프 · 나선 · 장미 · 베지어 …)'],
    ['합치기', '합치기', 'M8 12a4 4 0 108 0 4 4 0 10-8 0', '두 재료를 어떻게 겹칠지 · 어디를 남길까 · 상대도 보이기 · 🫧 말랑 = 닿은 곳을 말랑하게'],
    ['바꾸기', '바꾸기', 'M19 12a7 7 0 11-3-5.7 M16 3v4h4', '지금까지 쌓인 것 전체를 옮기고 · 돌리고 · 늘이고 · 휘고 · 기울이고 · 원근 · 복소수 · 흔들흔들'],
    ['되풀이', '되풀이', 'M12 12V4 M12 12l7 4 M12 12l-7 4', '지금까지 쌓인 것을 여러 개로 · 돌려 · 거울 · 길 따라 · 프랙탈']],
  pat: [['조각', '조각', 'M12 4a8 8 0 110 16 8 8 0 010-16z', '💠 모양에서 만든 모양을 가져와요 · 종이 가득 = 바탕 한 장'],
    ['칸', '칸', 'M4 4h16v16H4z M12 4v16 M4 12h16', '위에 쌓인 모양을 그린 크기 그대로 끝없이 깔아요 · 네모 · 육각 · 삼각 · 마름모 · 벽지 17 · 고르게 뿌리기'],
    ['다르게', '칸마다 다르게', 'M5 15a3 3 0 106 0 3 3 0 10-6 0 M13 9a5 5 0 1010 0 5 5 0 10-10 0', '칸보다 앞에 쌓으면 칸마다 크기 · 돌기 · 자리를 다르게 · 듬성듬성'],
    ['색', '칸마다 색', 'M4 4h8v8H4z M12 12h8v8h-8z', '칸마다 다른 색 · 블록 안 🎨 색 차례 (2 ~ 6 가지) 대로 · 무작위 · 띠 · 동심원'],
    ['무늬', '무늬 원리', 'M4 8l4-4 M4 14L14 4 M4 20L20 4 M10 20l10-10', '모양 안을 무늬로 채워요 · 줄무늬 · 하프톤 · 모아레 · 헤링본 · 펜로즈 · 이슬람 별 · 반응확산 · 미로 · 보로노이 …'],
    ['마무리', '테두리 · 틀', 'M3 3h18v18H3z M7 7h10v10H7z', '테두리 띠 · 틀 안에만 · 바느질 선'],
    ['꾸미기', '꾸미기', 'M12 3l2 5 5 1-4 4 1 5-4-3-4 3 1-5-4-4 5-1z', '다 만든 모양에 칠해요 · 늘 맨 밑에 쌓여요']]
};
Object.values(P).forEach(p => { if (p.cat === '곡선') p.cat = '놓기'; });   // 놓기 + 곡선 = 한 서랍 (도련 12-20)
const CATS = KITS.shp.concat(KITS.pat.filter(c => c[0] !== '조각'));   // 💠 모양 + 🔲 패턴 = 한 메뉴 (도련 12-25 '처음부터 하나') · 조각 = 예시가 쓰는 속 부품만
const CTONE = { 놓기: 'pk', 곡선: 'sk', 바꾸기: 'lv', 되풀이: 'yl', 무늬: 'pc', 조각: 'pk', 칸: 'yl', 다르게: 'lv', 색: 'pc', 마무리: 'sk', 꾸미기: 'pk', 합치기: 'lv' };

/* 쌓은 차례 → 거리장 하나 (안 = 음수) · 꺼 둔 단계는 건너뛰어요 · 놓기가 하나도 없으면 null */
function compile(steps, o) {   // o.one = 🔍 한 칸만 (칸 부품 건너뛰기) · 돌려주는 F.col = 🎨 색 번호 (x, y, n) (F 를 부른 뒤에) · o.pc = 🎨 조각 색 그 번호 부품만 (12-20)
  let F = null, col = null; o = o || {}; const PC = o.pc;
  for (const st of steps || []) { if (!st.on) continue; const p = P[st.t]; if (!p || p.meta) continue;   // ✨ 꾸미기 = 그리지 않는 블록
    if (p.tile) { if (st.v.dx != null && st.t === 'tsq') { PITCH.x = st.v.dx; PITCH.y = st.v.dy; } else if (st.v.a) { PITCH.x = PITCH.y = st.v.a; } else if (st.v.w) { PITCH.x = st.v.w; PITCH.y = st.v.h / 2; } }
    if (o.one && p.tile) continue;
    if (p.col) { if (!o.one && PC == null) col = p.cf(st.v); continue; }   // 🔍 한 칸만 = 한 색 · 조각 색이 있으면 칸 색은 쉬어요
    if (p.prim && PC != null && (st.v.pc || 0) !== PC) continue;   // 🎨 다른 조각 색 부품은 건너뛰어요 (색마다 따로 그려 겹쳐요)
    if (p.prim && p.cf && !o.one && PC == null) col = p.cf(st.v);   // 🧶 타탄 · 비늘 = 스스로 색 번호
    if (p.prim) { const g = p.fn(st.v); F = F ? ((A, B, f, k) => (x, y) => f(A(x, y), B(x, y), k))(F, g, COMB[st.v.mode] || COMB['＋ 합'], st.v.sk || 0) : g; }
    else if (F) F = p.op(F, st.v); }
  if (F && col) { const G = F, c = col; F = (x, y) => { WIN = null; return G(x, y); }; F.col = (x, y, n) => c(WIN, x, y, n); }
  return F;
}
/* 🎨 조각 색 = 놓기 부품마다 패턴 색 번호 (v.pc) · 2 가지 이상이면 색마다 따로 그려 차례로 겹쳐요 (딸기 = 몸통 · 잎 · 씨 · 도련 12-20) */
function pcs(steps) { const S = new Set(); (steps || []).forEach(st => { const p = P[st.t]; if (st.on && p && p.prim) S.add(st.v.pc || 0); }); return S.size > 1 ? [...S].sort((a, b) => a - b) : null; }
/* i 번째 단계 좌표 → 모양 좌표 (뒤에 쌓인 바꾸기를 차례로) · back = 거꾸로 */
function fwd(steps, i, q) { for (let j = i + 1; j < steps.length; j++) { const s = steps[j], p = P[s.t]; if (s.on && p && p.fw) q = p.fw(s.v)(q); } return q; }
function back(steps, i, q) { for (let j = steps.length - 1; j > i; j--) { const s = steps[j], p = P[s.t]; if (s.on && p && p.bw) q = p.bw(s.v)(q); } return q; }
/* 거리장 → 고리들 (0 인 경계 · 마칭 스퀘어 → 고리 잇기 → 점 줄이기 (RDP) → 매끈하게) · 좌표 = 모양 좌표 · 칸 밖 = 밖이라 늘 닫혀요 */
function loops(F, x0, y0, x1, y1, S0, FR) {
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
    if (L.length < 4) continue; out.push(L.slice(0, -1)); }
  const Fr = FR === undefined ? F : FR, nPt = out.reduce((a, L) => a + L.length, 0) * S0 / 1.6;   // 🔺 모서리 살리기 = 둘레 위로 끌어 붙이고 꺾인 곳은 두 접선이 만나는 점 (성기게 · 곱게 똑같이 각지게 · 도련 12-20 '모서리가 둥글었다 괜찮았다')
  return out.map(L => Fr && nPt < 24000 ? simplify(sharpen(Fr, L, S0), S0 * .04) : simplify(chaikin(simplify(L, S0 * .12), 2), S0 * .06));
}
function sharpen(F, L, S0) {
  const h = S0 * .2, P = [], N = [], cs = Math.cos(28 * D2R), tx = (a, na, b, nb) => { const det = na[0] * nb[1] - na[1] * nb[0]; if (Math.abs(det) < .15) return null; const ca = na[0] * a[0] + na[1] * a[1], cb = nb[0] * b[0] + nb[1] * b[1]; return [(ca * nb[1] - cb * na[1]) / det, (na[0] * cb - nb[0] * ca) / det]; };
  for (const q of L) { let x = q[0], y = q[1], gx = 0, gy = 0;
    for (let it = 0; it < 2; it++) { const f = F(x, y); gx = (F(x + h, y) - F(x - h, y)) / (2 * h); gy = (F(x, y + h) - F(x, y - h)) / (2 * h); const g2 = gx * gx + gy * gy; if (!(g2 > 1e-6) || !isFinite(f)) break; const dx = f * gx / g2, dy = f * gy / g2; if (Math.hypot(dx, dy) > S0) break; x -= dx; y -= dy; }
    const g = Math.hypot(gx, gy) || 1; P.push([x, y]); N.push([gx / g, gy / g]); }
  const o = [], fx = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[i], j = (i + 1) % n, b = P[j], na = N[i], nb = N[j], pa = P[(i - 1 + n) % n], npa = N[(i - 1 + n) % n];
    const Xc = npa[0] * nb[0] + npa[1] * nb[1] < Math.cos(50 * D2R) ? tx(pa, npa, b, nb) : null; o.push(a); fx.push(!!(Xc && Math.hypot(Xc[0] - a[0], Xc[1] - a[1]) < S0 * .15));   // 이미 꼭짓점에 붙은 점 = 그대로
    if (na[0] * nb[0] + na[1] * nb[1] > cs) continue; const X = tx(a, na, b, nb); if (!X) continue;
    if (Math.hypot(X[0] - a[0], X[1] - a[1]) < 1.8 * S0 && Math.hypot(X[0] - b[0], X[1] - b[1]) < 1.8 * S0 && Math.abs(F(X[0], X[1])) < S0 * .06) { o.push(X); fx.push(true); } }
  const q = [o[0]], qf = [fx[0]]; for (let i = 1; i < o.length; i++) { const p = q[q.length - 1]; if (Math.hypot(o[i][0] - p[0], o[i][1] - p[1]) > S0 * .12) { q.push(o[i]); qf.push(fx[i]); } else if (fx[i]) { q[q.length - 1] = o[i]; qf[qf.length - 1] = true; } }
  while (q.length > 3 && Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) <= S0 * .12) { qf[0] = qf[0] || qf[qf.length - 1]; if (qf[qf.length - 1]) q[0] = q[q.length - 1]; q.pop(); qf.pop(); }   // 끝 점 = 첫 점이면 하나로
  if (q.length < 3) return L; let A = q, Fx = qf;
  for (let r = 0; r < 2; r++) { const B = [], Bf = []; for (let i = 0; i < A.length; i++) { const a = A[i], b = A[(i + 1) % A.length], fa = Fx[i], fb = Fx[(i + 1) % A.length];   // 🫧 꺾인 점은 그대로 · 나머지만 부드럽게 (모서리 지키는 차이킨)
      if (fa) { B.push(a); Bf.push(true); } else { B.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]]); Bf.push(false); }
      if (!fb) { B.push([.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); Bf.push(false); } }
    A = B; Fx = Bf; }
  return A; }
/* 여러 색 = 색 번호마다 따로 고리 (다른 색 칸 = 살짝 밖) · 돌려주는 것 = [색 0 고리들, 색 1 고리들, …] */
function loopsMulti(F, n, x0, y0, x1, y1, S0) {
  const NX = Math.ceil((x1 - x0) / S0), NY = Math.ceil((y1 - y0) / S0), W = NX + 1, V = new Float32Array(W * (NY + 1)), C = new Uint8Array(W * (NY + 1));
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = x0 + i * S0, y = y0 + j * S0, v = F(x, y), k = j * W + i; V[k] = v; C[k] = v < S0 * 2 ? Math.min(n - 1, Math.max(0, F.col(x, y, n) | 0)) : 0; }
  const out = []; for (let c = 0; c < n; c++) { const cache = (x, y) => { const i = Math.round((x - x0) / S0), j = Math.round((y - y0) / S0), k = j * W + i; return C[k] === c ? V[k] : Math.max(V[k], S0 * .5); }, real = (x, y) => { const v = F(x, y); return v < S0 * 2 && Math.min(n - 1, Math.max(0, F.col(x, y, n) | 0)) !== c ? Math.max(v, S0 * .5) : v; }; out.push(loops(cache, x0, y0, x1, y1, S0, real)); }
  return out;
}
function simplify(L, tol) { if (L.length < 6) return L; const keep = new Uint8Array(L.length); keep[0] = keep[L.length - 1] = 1; const st = [[0, L.length - 1]];   // RDP (더글러스 · 퍼커)
  while (st.length) { const [i, j] = st.pop(); let m = -1, md = tol; for (let k = i + 1; k < j; k++) { const d = segD(L[k][0], L[k][1], L[i][0], L[i][1], L[j][0], L[j][1]); if (d > md) { md = d; m = k; } } if (m > 0) { keep[m] = 1; st.push([i, m], [m, j]); } }
  return L.filter((_, i) => keep[i]); }
function chaikin(p, n) { for (let r = 0; r < n; r++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]], [.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); } p = o; } return p; }
const newStep = (t, has) => ({ t, on: true, v: Object.assign(JSON.parse(JSON.stringify(P[t].d)), P[t].prim && has ? { mode: '＋ 합', sk: 0 } : {}) });
/* 첫 놓기 = 합치기 없음 · 그다음 놓기 = 합치기 칸 (순서를 바꿔도 맞춰요) */
function fixModes(steps) { let first = true; for (const st of steps) if (P[st.t] && P[st.t].prim) { if (first) { delete st.v.mode; delete st.v.sk; first = false; } else if (!st.v.mode) { st.v.mode = '＋ 합'; st.v.sk = 0; } } }
/* 🎲 아무렇게나 = 막대 범위 안에서 (씨앗 번호도) */
function dice(st) { const p = P[st.t]; if (!p) return; p.f.forEach(([k, , mn, mx, sp]) => { if (/^(x|y)$/.test(k)) return; const r = mn + Math.random() * (mx - mn); st.v[k] = Math.round(r / sp) * sp; st.v[k] = Math.round(st.v[k] * 1000) / 1000; }); (p.sel || []).forEach(([k, , o]) => { if (Math.random() < .4) st.v[k] = o[Math.floor(Math.random() * o.length)]; }); }

/* dots = 다 놓은 뒤 🖌️ 그림 · 도트로 칠하는 그림 { n 종이 가로 칸 수, S: [{ x · y 가운데 (종이 0 ~ 1), p 글자 → 색, d 줄마다 글자 (. = 빈칸) }] } */
/* swirl = 다 놓은 뒤 🖌️ 그림 붓으로 긋는 소용돌이 [색, 가운데 가로 · 세로 (종이 0 ~ 1), 반지름 (종이 폭 = 1)] */
/* 💡 예시 = 빈 종이에서 부품을 하나씩 (js/padtour.js 가 클릭 · 손잡이 끌기 순서로 · js/padtourview.js 가 미리보기로)
   [부품, 값, 말풍선, 손잡이로 바꿀 키들] · ['new', 색] = 새 모양 · 값의 mode = 합치기 · sel 값 = 고르기 · 나머지 = 막대 (손잡이 키는 종이에서 끌기) */
const REC = [
  { k: 'sewfelt', e: '🧵', n: '바느질 펠트 조각', lv: 1, d: '💠 꽃 · 구름 · 하트 · 별 · 물결 · 달 · 도넛을 원색으로 놓고 → 〰 곡선 · ✒️ 점 찍기로 가장자리 안쪽을 따라 그리고 점선 = 바느질', s: [
    ['new', '#ffffff', '💠 흰 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#3fa968', '＋ 새 모양 = 펠트 조각'], ['circle', { x: -86, y: -153, r: 19 }, '', null, '#3fa968'],
      ['circle', { x: -62, y: -136, r: 19 }, '', null, '#3fa968'],
      ['circle', { x: -71, y: -108, r: 19 }, '', null, '#3fa968'],
      ['circle', { x: -101, y: -108, r: 19 }, '', null, '#3fa968'],
      ['circle', { x: -110, y: -136, r: 19 }, '', null, '#3fa968'],
      ['circle', { x: -86, y: -128, r: 18 }, '', null, '#3fa968'],
      ['circle', { x: 42, y: -118, r: 22 }, '', null, '#3d8bd9'],
      ['circle', { x: 70, y: -138, r: 30 }, '', null, '#3d8bd9'],
      ['circle', { x: 104, y: -120, r: 24 }, '', null, '#3d8bd9'],
      ['box', { x: 73, y: -110, w: 62, h: 28 }, '', null, '#3d8bd9'],
      ['heart', { x: -82, y: -24, r: 46, rot: -12 }, '', null, '#f684b4'],
      ['star', { x: 82, y: -32, r: 47, ri: 0.52, rr: 9, rot: 12 }, '', null, '#f4732c'],
      ['graph', { x: 0, y: 64, w: 236, A: 15, f: 2.5, t: 30 }, '', null, '#fbc736'],
      ['moon', { x: -78, y: 148, r: 46, th: 0.62, rot: -20 }, '', null, '#a45fcf'],
      ['circle', { x: 78, y: 148, r: 46 }, '', null, '#8bd3f5'],
      ['circle', { x: 78, y: 148, r: 11 }, '흰 동그라미 = 구멍', null, '#ffffff'],
    ['new', '#fbc736', '＋ 새 모양 = 색종이 조각'], ['tear', { x: -20, y: -150, r: 7, rot: 30 }, '💧 물방울 = 색종이 조각', null, '#fbc736'], ['tear', { x: -28, y: -84, r: 7, rot: -40 }, '', null, '#f684b4'], ['tear', { x: 138, y: -72, r: 7, rot: 25 }, '', null, '#3fa968'], ['tear', { x: -140, y: -76, r: 7, rot: -30 }, '', null, '#3d8bd9'], ['tear', { x: 0, y: -28, r: 7, rot: 40 }, '', null, '#3fa968'], ['tear', { x: 2, y: 18, r: 6, rot: -60 }, '', null, '#a45fcf'], ['tear', { x: -138, y: 24, r: 7, rot: 20 }, '', null, '#f4732c'], ['tear', { x: 138, y: 22, r: 7, rot: -25 }, '', null, '#f684b4'], ['tear', { x: 0, y: 112, r: 7, rot: 30 }, '', null, '#f4732c'], ['tear', { x: 2, y: 150, r: 7, rot: -50 }, '', null, '#3d8bd9'],
    /* pen 길 = [닫힘, 점 …] · 점 = [x, y] 꺾인 점 (누르기) · [x, y, 손잡이 x, y] 둥근 점 (끌기) */
    ['new', '#1d1a1c', '＋ 새 모양 = 바느질'], ['pen', { c: '#1d1a1c', w: 3, L: [
      [1, [-86, -162, 10, 0], [-72, -147], [-52, -138, 3, 9], [-63, -122], [-65, -100, -8, 6], [-86, -105], [-107, -100, -7, -6], [-108, -122], [-119, -138, 3, -9], [-100, -147]],
      [1, [45, -131], [70, -158, 16, 0], [95, -134], [118, -120, 0, 10], [104, -106, -9, 1], [42, -106, -8, -1], [30, -118, 0, -8]],
      [1, [-87, -53], [-66, -65, 11, -1], [-47, -44, -3, 14], [-76, 3], [-121, -28, -10, -14], [-106, -56, 8, 0]],
      [1, [89, -65], [94, -43], [116, -36], [96, -24], [96, -1], [79, -16], [57, -9], [66, -30], [53, -49], [75, -47]],
      [0, [-110, 77], [-71, 49, 17, 0], [-24, 79, 17, 0], [24, 49, 17, 0], [71, 79, 17, 0], [110, 51]],
      [1, [-94, 114], [-116, 150, 1, 19], [-72, 184], [-100, 146, -2, -14]],
      [1, [78, 112, 20, 0], [114, 148, 0, 20], [78, 184, -20, 0], [42, 148, 0, -20]],
      [1, [78, 128, 11, 0], [98, 148, 0, 11], [78, 168, -11, 0], [58, 148, 0, -11]]] }, '〰 곡선 = 점을 찍어 선을 그려요']] },
  { k: 'flower3', e: '🌸', n: '살구 꽃 세 송이', lv: 2, d: '네모 양옆 모서리만 둥글게 = 잎 → 〰 베지어 = 줄기 · 잎맥 → 꽃잎 한 장을 ⟳ 돌려찍기 = 다섯 장 → 선택으로 옮겨 세 송이', s: [
    ['new', '#adc9b1', '💠 왼쪽 잎'], ['box', { w: 53, h: 53, rot: 45, c2: 100, c4: 100 }, '■ 네모 45° · 양옆 모서리만 둥글게 = 잎'], ['xf', { dx: -48, dy: 53, a: -57, sx: .6 }, '✋ 선택 = 홀쭉하게 · 비스듬히 · 제자리로'],
    ['new', '#adc9b1', '＋ 새 모양 = 오른쪽 잎'], ['box', { w: 55, h: 55, rot: 45, c2: 100, c4: 100 }, ''], ['xf', { dx: 31, dy: 69, a: 40, sx: .6 }, '✋ 선택 = 홀쭉하게 · 비스듬히 · 제자리로'],
    ['new', '#adc9b1', '＋ 새 모양 = 작은 잎'], ['box', { w: 37, h: 37, rot: 45, c2: 100, c4: 100 }, ''], ['xf', { dx: -9, dy: 1, a: -26, sx: .6 }, '✋ 선택 = 홀쭉하게 · 비스듬히 · 제자리로'],
    ['new', '#748f7b', '＋ 새 모양 = 줄기와 잎맥'], ['bezier', { k: '선', x0: 7, y0: -73, x1: 15, y1: 5, x2: -12, y2: 59, x3: 6, y3: 135, t0: 4, t1: 6 }, '〰 베지어 선 = 줄기 · 점 넷을 끌어요', ['p0', 'p3', 'p1', 'p2'], '#748f7b'], ['bezier', { k: '선', x0: -46, y0: -5, x1: -16, y1: 38, x2: -19, y2: 81, x3: 1, y3: 113, t0: 4, t1: 5 }, '', ['p0', 'p3', 'p1', 'p2'], '#748f7b'], ['bezier', { k: '선', x0: 43, y0: -11, x1: 24, y1: 5, x2: 8, y2: 32, x3: 1, y3: 54, t0: 4, t1: 5 }, '', ['p0', 'p3', 'p1', 'p2'], '#748f7b'],
    ['bezier', { k: '선', x0: -43, y0: 53, x1: -30, y1: 54, x2: -22, y2: 62, x3: -15, y3: 74, t0: 4, t1: 4 }, '잎맥', ['p0', 'p3', 'p1', 'p2'], '#748f7b'], ['bezier', { k: '선', x0: 30, y0: 70, x1: 16, y1: 76, x2: 8, y2: 92, x3: 4, y3: 105, t0: 4, t1: 4 }, '', ['p0', 'p3', 'p1', 'p2'], '#748f7b'], ['bezier', { k: '선', x0: -9, y0: 0, x1: -4, y1: 5, x2: 0, y2: 14, x3: 3, y3: 24, t0: 3.5, t1: 4 }, '', ['p0', 'p3', 'p1', 'p2'], '#748f7b'],
    ['new', '#ff9585', '＋ 새 모양 = 왼쪽 꽃'], ['box', { w: 28, h: 40, rr: 14 }, '■ 둥근 네모 = 꽃잎 한 장'], ['polarRep', { n: 5, d: 22 }, '⟳ 돌려찍기 = 다섯 장'], ['xf', { dx: -66, dy: -32 }, '✋ 선택 = 제자리로'],
    ['new', '#ff9585', '＋ 새 모양 = 가운데 꽃'], ['box', { w: 28, h: 40, rr: 14 }, ''], ['polarRep', { n: 5, d: 22 }, ''], ['xf', { dx: 5, dy: -90 }, '✋ 선택 = 제자리로'],
    ['new', '#ff9585', '＋ 새 모양 = 오른쪽 꽃 · 작게 · 거꾸로'], ['box', { w: 28, h: 40, rr: 14 }, ''], ['polarRep', { n: 5, d: 22 }, ''], ['xf', { dx: 58, dy: -22, a: 180, sx: 0.85, sy: 0.85 }, '✋ 선택 = 제자리로'],
    ['new', '#fdf6ec', '＋ 새 모양 = 꽃 가운데'], ['circle', { x: -66, y: -32, r: 9 }, '● 동그라미 셋'], ['circle', { x: 5, y: -90, r: 9 }, ''], ['circle', { x: 58, y: -22, r: 8 }, '']] },
  { k: 'holoheart', e: '💖', n: '홀로그램 하트', lv: 2, d: '❤ 하트 블록 · ✦ 자유 점 파스텔 다섯 · 흰 선 두껍게 · 같은 하트 ∩ 비스듬한 막대 = 하트 안 빛 띠 (투명하게) · 별 뿔 4 = 반짝', s: [
    ['new', '#ffe39a', '💠 하트'], ['heart', { r: 72, y: 4 }, '❤ 하트 블록'], ['grad', { k: 'free', pts: [[-55, -45, '#ffe39a'], [55, -45, '#cbb6ff'], [-45, 15, '#ffc3da'], [45, 15, '#bfeedd'], [0, 60, '#b4d4ff']] }], ['look', { fl: 'both', lw: 8, lc: '#ffffff' }],
    ['new', '#ffffff', '＋ 새 모양 = 빛 띠'], ['heart', { r: 72, y: 4 }, '❤ 같은 하트'], ['bar', { x: -8, y: -6, l: 260, t: 34, a: -50, mode: '∩ 겹친 곳' }, '━ 막대 ∩ 겹친 곳 = 하트 안만'], ['look', { op: .4 }],
    ['new', '#ffffff', '＋ 새 모양 = 반짝'], ['star', { x: 28, y: 8, n: 4, r: 15, ri: .22 }, '✦ 별 뿔 4 · 안쪽 작게'], ['star', { x: -32, y: 32, n: 4, r: 10, ri: .22 }, ''], ['circle', { x: -38, y: -32, r: 3.5 }, '● 작은 점'], ['circle', { x: 42, y: -40, r: 2.5 }, ''], ['circle', { x: 6, y: 46, r: 3 }, '']] },
  /* 🔲 패턴 예시 = ['src', 색] 💠 모양에서 모양 먼저 (모양 레이어) → ['new', 색] 🔲 패턴 → ['use', { ref: 몇 번째 모양 }] 가져와 깔기 (도련 12-21 '패턴에서 모양을 만들 필요는 없어') */
  { k: 'berry', kit: 'pat', e: '🍓', n: '딸기 + 민트 줄무늬', lv: 2, d: '💠 모양에서 딸기 몸통 · 꼭지 · 씨 → 🔲 바탕 줄무늬 한 장 · 딸기 = 세 모양을 🎨 조각 색으로 한 조각에 → 돌기 다르게 → 고르게 뿌리기', s: [
    ['src', '#f7a8cc', '💠 모양부터 = 딸기 몸통'], ['circle', { y: 5, r: 15 }, '● 아래 = 동그랗게'], ['box', { y: -5, w: 36, h: 20, rr: 10, sk: 8 }, '■ 위는 넓게 · 🫧 말랑하게 붙여요'],
    ['src', '#7fdcc0', '＋ 새 모양 = 꼭지'], ['star', { y: -16, r: 10, ri: .45 }, '★ 별 = 꼭지'],
    ['src', '#ffffff', '＋ 새 모양 = 씨'], ['circle', { x: -7, y: -3, r: 1.8 }, '● 씨 여섯 개'], ['circle', { x: 5, y: -5, r: 1.8 }, ''], ['circle', { x: -2, y: 5, r: 1.8 }, ''], ['circle', { x: 8, y: 4, r: 1.8 }, ''], ['circle', { x: -9, y: 8, r: 1.8 }, ''], ['circle', { x: 2, y: 13, r: 1.8 }, ''],
    ['new', '#d4f0e2', '🔲 이제 패턴 = 바탕'], ['fill', {}, '▦ 종이 가득 한 장'], ['stripes', { p: 46, w: 18, a: 0 }, '║ 세로 줄무늬 = 민트 띠'],
    ['new', '#f7a8cc', '＋ 새 패턴 = 딸기'], ['use', { ref: '*' }, '💠 딸기 통째로 (몸통 · 꼭지 · 씨 · 색 그대로)'],
    ['jscale', { s: 0, r: 25, m: 0 }, '🎲 칸마다 살짝 기울게 (칸보다 앞에!)'], ['poisson', { r: 82, seed: 4 }, '🔲 고르게 뿌리기 = 서로 너무 가깝지 않게']] },
  { k: 'plaid', e: '🎀', n: '파스텔 체크', lv: 2, d: '💠 네모로 세로 띠 · 가로 띠를 굵기 다르게 → ⬜ 네모 칸으로 종이 끝까지 → 투명도 반 = 겹친 곳이 저절로 진해져요', s: [
    ['new', '#fff9f8', '🟪 바탕 = 우윳빛'], ['box', {  }, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#c8d9ea', '＋ 하늘색 세로 띠'], ['box', { x: -44, w: 26 }, '■ 네모 = 세로 띠 · 자리와 굵기만 바꿔요'], ['box', { x: 63, w: 14 }, ''], ['box', { x: 13, w: 7 }, ''], ['box', { x: -88, w: 3 }, ''], ['tsq', { dx: 200, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'], ['look', { op: 0.5 }, ''],
    ['new', '#ffb7cd', '＋ 분홍 세로 띠'], ['box', { x: 36, w: 31 }, '■ 네모 = 세로 띠'], ['box', { x: -95, w: 9 }, ''], ['box', { x: -21, w: 8 }, ''], ['box', { x: -77, w: 3 }, ''], ['box', { x: 85, w: 3 }, ''], ['tsq', { dx: 200, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'], ['look', { op: 0.5 }, ''],
    ['new', '#d9dbd6', '＋ 회색 가로 띠'], ['box', { y: -62, h: 26 }, '■ 네모 = 가로 띠'], ['box', { y: 46, h: 13 }, ''], ['box', { y: -3, h: 5 }, ''], ['tsq', { dx: 78, dy: 155 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'], ['look', { op: 0.5 }, ''],
    ['new', '#ffb8c2', '＋ 분홍 가로 띠'], ['box', { y: 18, h: 31 }, '■ 네모 = 가로 띠'], ['box', { y: -39, h: 10 }, ''], ['box', { y: 59, h: 5 }, ''], ['tsq', { dx: 78, dy: 155 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'], ['look', { op: 0.5 }, '']] },
  { k: 'argyle', e: '🧦', n: '아가일 체크', lv: 2, d: '💠 다각형 꼭짓점 4 = 마름모 → ⬜ 네모 칸 · 줄마다 밀기로 엇갈리게 → 막대 둘 + ⟳ 돌려찍기 = 바느질 ✕ → ✋ 선택으로 반 칸 옮겨 사이사이에', s: [
    ['new', '#f4eef1', '🟪 바탕 = 우윳빛'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#ff9fb5', '＋ 새 모양 = 분홍 마름모'], ['poly', { n: 4, r: 40 }, '△ 다각형 · 꼭짓점 4 = 마름모'], ['tsq', { dx: 160, dy: 80, sk: .5 }, '⬜ 네모 칸 · 줄마다 밀기 0.5 = 엇갈리게'],
    ['new', '#b4cb3a', '＋ 새 모양 = 연두 마름모'], ['poly', { n: 4, r: 40 }, '△ 똑같은 마름모'], ['tsq', { dx: 160, dy: 80, sk: .5 }, '⬜ 똑같이 엇갈리게'], ['xf', { dx: 80 }, '✋ 선택 = 옆으로 한 칸 = 빈자리에 쏙'],
    ['new', '#f4eef1', '＋ 새 모양 = 마름모 위 바느질 선'], ['bar', { x: 0, y: -3, l: 7, t: 2, a: 90 }, '━ 짧은 막대'], ['bar', { x: 0, y: -19, l: 14, t: 2, a: 90 }, '━ 조금 떨어진 긴 막대'], ['polarRep', { n: 4, a0: 45 }, '⟳ 돌려찍기 4 = ✕ 모양 점선'], ['tsq', { dx: 80, dy: 80 }, '⬜ 네모 칸 = 마름모마다 하나씩'],
    ['new', '#b4cb3a', '＋ 새 모양 = 바탕 위 연두 선'], ['bar', { x: 0, y: -3, l: 7, t: 2, a: 90 }, '━ 똑같은 막대 둘'], ['bar', { x: 0, y: -19, l: 14, t: 2, a: 90 }, ''], ['polarRep', { n: 4, a0: 45 }, '⟳ 돌려찍기 4'], ['tsq', { dx: 80, dy: 80 }, '⬜ 네모 칸'], ['xf', { dx: 40, dy: 40 }, '✋ 선택 = 반 칸 옮기면 마름모 사이로']] },
  { k: 'starswirl', e: '🌀', n: '별 + 소용돌이', lv: 2, d: '💠 동그라미 + 네모 칸 = 엇갈린 분홍 점 → 별을 색 · 크기 · 기울기만 바꿔 놓기 → 🖌️ 그림 · 크레용으로 빙글빙글 소용돌이', s: [
    ['new', '#ffffff', '💠 흰 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#fad9e4', '＋ 새 모양 = 분홍 점'], ['circle', { r: 3 }, '● 작은 동그라미'], ['tsq', { dx: 38, dy: 18, sk: .5 }, '⬜ 네모 칸 · 줄마다 밀기 0.5 = 엇갈린 점'],
    ['new', '#cefba4', '＋ 새 모양 = 별'], ['star', { x: -43, y: -147, r: 28, ri: .42, rot: -9 }, '★ 별 · 크기와 기울기만 바꿔요', null, '#cefba4'], ['star', { x: 103, y: -149, r: 20, ri: .42 }, '', null, '#c7e4fc'], ['star', { x: -47, y: -7, r: 18, ri: .42, rot: 17 }, '', null, '#fcd2eb'], ['star', { x: 74, y: -12, r: 14, ri: .42, rot: -6 }, '', null, '#feefa4'], ['star', { x: -82, y: 115, r: 15, ri: .42 }, '', null, '#d2f9ae'], ['star', { x: 150, y: -88, r: 17, ri: .42, rot: -5 }, '', null, '#fcd2eb'],
    ['new', '#feefa4', '＋ 새 모양 = 맨 아래 별'], ['star', { x: 6, y: 148, r: 27, ri: .42, rot: -13 }, ''], ['xf', { dy: 42 }, '✋ 선택 = 더 아래로']],
    swirl: { b: 'crayon', size: 13, L: [['#fad4e2', 0.158, 0.083, 0.061], ['#d2faae', 0.802, 0.011, 0.061], ['#c8e5f9', 0.608, 0.342, 0.070], ['#efdefb', 0.922, 0.593, 0.055], ['#fdefb2', -0.004, 0.647, 0.059], ['#d2f9ae', 0.612, 0.680, 0.063], ['#fad3e2', 0.869, 0.851, 0.091], ['#c8e6f9', 0.162, 0.956, 0.068]] } },
  { k: 'dotfour', e: '👾', n: '도트 스티커 네 개', lv: 2, d: '💠 흰 바탕 → ✦ 뿔 네 개 별 = 반짝이 → 🖌️ 그림 · 도트로 리본 · 딸기 · 하트 · 토끼를 한 칸씩', s: [
    ['new', '#ffffff', '💠 흰 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#ffdc7e', '＋ 새 모양 = 반짝이'], ['star', { x: 8, y: -126, n: 4, r: 15, ri: .2 }, '✦ 별 · 뿔 4 = 반짝이 · 자리와 크기만 바꿔요', null, '#ffdc7e'], ['star', { x: -138, y: -36, n: 4, r: 10, ri: .2 }, '', null, '#a9d8f5'], ['star', { x: 137, y: -34, n: 4, r: 11, ri: .2 }, '', null, '#ffdc7e'], ['star', { x: -10, y: -40, n: 4, r: 7, ri: .2 }, '', null, '#ffdc7e'], ['star', { x: 4, y: 14, n: 4, r: 9, ri: .2 }, '', null, '#a9d8f5'], ['star', { x: -138, y: 42, n: 4, r: 12, ri: .2 }, '', null, '#ffdc7e'], ['star', { x: 141, y: 34, n: 4, r: 9, ri: .2 }, '', null, '#a9d8f5'], ['star', { x: -14, y: 126, n: 4, r: 11, ri: .2 }, '', null, '#a9d8f5'], ['star', { x: 140, y: 138, n: 4, r: 8, ri: .2 }, '', null, '#ffdc7e']],
    dots: { n: 50, S: [
      { x: 0.25, y: 0.3, say: '🎀 리본 = 색 하나씩, 이어진 칸은 한 번에', p: { o: '#f58fb4', p: '#ffd8e6', d: '#fbb4ce' },
        d: ['..oooo.........oooo..', '.oppppoo.....ooppppo.', 'opppppppo...opppppppo', 'oppppppdooooodppppppo', 'opppppddopppoddpppppo', 'oppppdddop.podddppppo', 'opppppddopppoddpppppo', 'oppppppdooooodppppppo', 'opppppppoopoopppppppo', '.oppppoopp.ppooppppo.', '..oooooppo.oppooooo..', '....opppo...opppo....', '...oppppo...oppppo...', '...opppo.....opppo...', '..oppppo.....oppppo..', '..oppppo.....oppppo..', '.oppoppo.....oppoppo.', '.oo..oo.......oo..oo.'] },
      { x: 0.75, y: 0.3, say: '🍓 딸기', p: { r: '#ff6485', d: '#e23f6b', s: '#fff0bd', g: '#6bb583', h: '#a3dcae' },
        d: ['........g........', '........g........', '.......gg........', '....gghhhhhgg....', '..ghhhhhhhhhhhg..', '.ghhghhhghhhghhg.', 'dggrghgrgrghgrggd', 'drrrgrrrgrrrgrrrd', 'drrsrrrrsrrrrsrrd', 'drrsrrrrsrrrrsrrd', 'drrrrrrrrrrrrrrrd', '.drrrsrrrrrsrrrd.', '.drrrsrrrrrsrrrd.', '..dsrrrrrrrrrsd..', '...srrrrsrrrrs...', '....drrrsrrrd....', '.....ddrrrdd.....', '.......ddd.......'] },
      { x: 0.25, y: 0.7, say: '💗 두 겹 하트', p: { a: '#ff8fb3', b: '#ffd3e2', c: '#ff5f8d' },
        d: ['...aaaaa...aaaaa...', '..abbbbba.abbbbba..', '.ab..bbbbabbbbbbba.', 'ab..ccccbbbcccccbba', 'abbccccccbccccccbba', 'abbcc..cccccccccbba', 'abbcc.ccccccccccbba', '.abbcccccccccccbba.', '..abbcccccccccbba..', '...abbcccccccbba...', '....abbcccccbba....', '.....abbcccbba.....', '......abbcbba......', '.......abbba.......', '........aba........', '.........a.........'] },
      { x: 0.75, y: 0.7, say: '🐰 토끼', p: { o: '#e59fc0', k: '#ffc4d8', e: '#7a4a68', c: '#ffb6cb', n: '#f27da4', m: '#c9769a', s: '#fbe6ef', y: '#ffd46b', f: '#a9cdf5' },
        d: ['..ooo.........ooo..', '.o...o.......o...o.', '.o.k.o.......o.k.o.', '.o.k.o.......o.k.o.', '.o.k.o.......o.k.o.', '.o.k.o.......f.k.o.', '.o.k..oooooofyfk.o.', '.o...........f...o.', 'o.................o', 'o.................o', 'o.................o', 'o....e.......e....o', 'o....e.......e....o', 'o.ccc....n....ccc.o', 'o.ccc...mnm...ccc.o', 'o.................o', '.o...............o.', '..ossssssssssssso..', '...ooooooooooooo...'] }] } },
  { k: 'iconfour', e: '📷', n: '몽글 아이콘 네 개', lv: 2, d: '💠 네모 · 원 · 하트 · 별 · 초승달을 파스텔로 놓고 → ✒️ 면 · 선 = 갈색 테두리 → 맨 위에 눈 · 입 · 볼', s: [
    ['new', '#ffeef2', '💠 연분홍 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#ffc4d3', '＋ 새 모양 = 맨 뒤 (카메라 단추 · 컵 손잡이 · 달 · 별)'], ['box', { x: -98, y: -112, w: 32, h: 20, rr: 6 }, '', null, '#ffc4d3'], ['circle', { x: 114, y: -72, r: 18 }, '', null, '#fff4d6'], ['heart', { x: 70, y: -136, r: 8 }, '', null, '#ffc4d3'], ['star', { x: -104, y: 128, r: 10, rr: 6, ri: 0.55 }, '', null, '#ffefad'], ['heart', { x: -73, y: 136, r: 8 }, '', null, '#ffc4d3'], ['star', { x: -42, y: 128, r: 10, rr: 6, ri: 0.55 }, '', null, '#c3e6f8'], ['moon', { x: 68, y: 84, r: 46, th: 0.62, rot: -25 }, '', null, '#ffefad'], ['star', { x: 108, y: 60, r: 15, rot: 12, rr: 6, ri: 0.55 }, '', null, '#ffc4d3'], ['star', { x: 127, y: 102, r: 9, rr: 6, ri: 0.55 }, '', null, '#c3e6f8'], ['look', { fl: 'both', lw: 3.5, lc: '#8a6458' }],
    ['new', '#d9cdf8', '＋ 새 모양 = 몸통 (카메라 · 곰 컵 · 구름)'], ['box', { x: -72, y: -76, w: 104, h: 70, rr: 17 }, '', null, '#d9cdf8'], ['box', { x: 68, y: -74, w: 78, h: 68, rr: 22 }, '', null, '#fff4d6'], ['circle', { x: 45, y: -108, r: 10 }, '', null, '#fff4d6'], ['circle', { x: 91, y: -108, r: 10 }, '', null, '#fff4d6'], ['circle', { x: -102, y: 82, r: 23 }, '', null, '#ffffff'], ['circle', { x: -76, y: 62, r: 32 }, '', null, '#ffffff'], ['circle', { x: -42, y: 80, r: 25 }, '', null, '#ffffff'], ['box', { x: -72, y: 92, w: 60, h: 26 }, '', null, '#ffffff'], ['look', { fl: 'both', lw: 3.5, lc: '#8a6458' }],
    ['new', '#ffffff', '＋ 새 모양 = 앞 (렌즈 · 손잡이 구멍)'], ['circle', { x: -74, y: -73, r: 23 }, '', null, '#ffffff'], ['box', { x: -38, y: -97, w: 16, h: 9, rr: 4 }, '', null, '#ffefad'], ['circle', { x: 117, y: -72, r: 7 }, '', null, '#ffeef2'], ['look', { fl: 'both', lw: 3.5, lc: '#8a6458' }],
    ['new', '#c3e6f8', '＋ 새 모양 = 맨 위 (눈 · 입 · 볼)'], ['circle', { x: -74, y: -73, r: 15 }, '', null, '#c3e6f8'], ['circle', { x: -80, y: -79, r: 4.5 }, '', null, '#ffffff'], ['circle', { x: -69, y: -68, r: 2.5 }, '', null, '#ffffff'], ['circle', { x: 52, y: -80, r: 3.2 }, '', null, '#8a6458'], ['circle', { x: 84, y: -80, r: 3.2 }, '', null, '#8a6458'], ['arc', { x: 64, y: -74, r: 5, ri: 3, span: 180, rot: 180 }, '', null, '#8a6458'], ['arc', { x: 72, y: -74, r: 5, ri: 3, span: 180, rot: 180 }, '', null, '#8a6458'], ['circle', { x: -90, y: 74, r: 3.2 }, '', null, '#8a6458'], ['circle', { x: -56, y: 74, r: 3.2 }, '', null, '#8a6458'], ['arc', { x: -73, y: 77, r: 7, ri: 5, span: 170, rot: 180 }, '', null, '#8a6458'], ['arc', { x: 40, y: 76, r: 7, ri: 5, span: 160, rot: 180 }, '', null, '#8a6458'], ['circle', { x: 36, y: 93, r: 5 }, '', null, '#ffc4d3'], ['arc', { x: 52, y: 93, r: 5, ri: 3, span: 160, rot: 165 }, '', null, '#8a6458'], ['bar', { x: -104, y: 110, l: 6, t: 2.5, a: 90 }, '', null, '#8a6458'], ['bar', { x: -73, y: 117, l: 18, t: 2.5, a: 90 }, '', null, '#8a6458'], ['bar', { x: -42, y: 110, l: 6, t: 2.5, a: 90 }, '', null, '#8a6458'], ['circle', { x: 42, y: -70, r: 5 }, '', null, '#ffc4d3'], ['circle', { x: 94, y: -70, r: 5 }, '', null, '#ffc4d3'], ['circle', { x: -101, y: 83, r: 5 }, '', null, '#ffc4d3'], ['circle', { x: -45, y: 83, r: 5 }, '', null, '#ffc4d3']] },
  { k: 'glowsix', e: '🌈', n: '그라데이션 스티커 여섯 개', lv: 2, d: '💠 꽃 · 스플래시 · 반짝이 · 물결 고리 · 말랑 덩어리 · 하트 → 🌈 그라데이션 원형 (가운데 → 바깥) · 자유 점 (색 점마다) · 🔀 색 섞기', s: [
    ['new', '#ffffff', '💠 흰 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#ffab63', '🌼 데이지 꽃잎'], ['box', { w: 26, h: 48, rr: 13 }, '■ 둥근 네모 = 꽃잎 한 장'], ['polarRep', { n: 8, d: 35 }, '⟳ 돌려찍기 = 여덟 장'], ['xf', { dx: -74, dy: -132 }, '✋ 제자리로'], ['grad', { k: 'rad', c2: '#ff7ec6', c: [-74, -132], f: [-74, -132], r: 56 }],
    ['new', '#fff27a', '＋ 새 모양 = 꽃 가운데'], ['circle', { x: -74, y: -132, r: 17 }, ''], ['grad', { k: 'rad', c2: '#ffa93f', c: [-74, -132], f: [-74, -132], r: 18 }],
    ['new', '#f0f98c', '💧 스플래시'], ['polar', { x: 74, y: -132, R: 42, A: .36, k: 6, rot: 14 }, '✿ 장미 = 물결치는 원'], ['grad', { k: 'rad', c2: '#5aa9ff', c: [74, -132], f: [74, -132], r: 48 }],
    ['new', '#fff6d2', '✦ 반짝이'], ['lame', { x: -74, y: 2, a: 60, b: 62, n: .5 }, '✦ 라메 = 숫자를 작게 하면 오목한 별'], ['grad', { k: 'rad', c2: '#6f86ff', c: [-74, 2], f: [-74, 2], r: 38 }],
    ['new', '#ff6fb5', '🌀 물결 고리'], ['polar', { x: 74, y: 2, R: 48, A: .16, k: 6 }, '✿ 장미'], ['grad', { k: 'free', pts: [[40, -30, '#ffd84d'], [108, -30, '#ff6fb5'], [30, 20, '#ff6fb5'], [118, 24, '#ffc93f'], [74, 54, '#ff8a5c']] }],
    ['new', '#ffffff', '＋ 새 모양 = 고리 구멍'], ['polar', { x: 74, y: 2, R: 30, A: .16, k: 6 }, '작게 · 흰색 = 구멍'],
    ['new', '#ffb36b', '🫧 말랑 덩어리'], ['circle', { x: -92, y: 116, r: 27 }, '● 원 넷'], ['circle', { x: -52, y: 122, r: 25, sk: 20 }, ''], ['circle', { x: -44, y: 154, r: 20, sk: 20 }, ''], ['circle', { x: -100, y: 158, r: 21, sk: 20 }, ''], ['grad', { k: 'free', pts: [[-96, 112, '#ffe07a'], [-54, 116, '#ff6fc0'], [-40, 150, '#ffd27a'], [-104, 162, '#d48bff'], [-74, 140, '#ff9a6b']] }],
    ['new', '#ff9fdc', '💗 겹겹 하트 = 바깥'], ['heart', { x: 74, y: 138, r: 54 }, '❤ 큰 하트'], ['heart', { x: 74, y: 140, r: 30 }, '작은 하트 · 다른 색', null, '#ffdf5a'], ['blend', { n: 20 }, '🔀 색 섞기 = 하트 사이가 조금씩 바뀌어요'],
    ['new', '#ffdf5a', '＋ 새 모양 = 안쪽'], ['heart', { x: 74, y: 140, r: 30 }, ''], ['heart', { x: 74, y: 141, r: 13 }, '', null, '#ff4fa3'], ['blend', { n: 20 }, '🔀 한 번 더']] },
  { k: 'softpals', e: '🐸', n: '말랑 친구들', lv: 1, d: '💠 원 · 별 · 다각형을 겹쳐 놓고 🫧 말랑 하나 = 붙은 곳이 물렁하게 이어져 몸이 돼요 → 새 모양으로 눈 · 코 · 입', s: [
    ['new', '#ffffff', '💠 흰 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지 되풀이'],
    ['new', '#52b45c', '＋ 새 모양 = 몸'], ['circle', { x: -76, y: -108, r: 40, kx: 114, ky: 84 }, '● 개구리 = 큰 원 하나 + 작은 원 둘', null, '#52b45c'], ['circle', { x: -104, y: -142, r: 15, sk: 9 }, '', null, '#52b45c'], ['circle', { x: -49, y: -144, r: 14, sk: 9 }, '', null, '#52b45c'],
      ['circle', { x: 78, y: -145, r: 18, sk: 9 }, '● 꽃 = 원 일곱 개', null, '#ee74a6'], ['circle', { x: 105, y: -129, r: 16, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 110, y: -100, r: 18, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 88, y: -78, r: 17, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 56, y: -79, r: 19, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 37, y: -104, r: 16, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 46, y: -133, r: 18, sk: 9 }, '', null, '#ee74a6'], ['circle', { x: 74, y: -110, r: 30, sk: 9 }, '', null, '#ee74a6'],
      ['circle', { x: -76, y: 14, r: 40, kx: 112, ky: 90, sk: 9 }, '● 곰', null, '#b98255'], ['circle', { x: -109, y: -20, r: 13, sk: 9 }, '', null, '#b98255'], ['circle', { x: -45, y: -22, r: 14, sk: 9 }, '', null, '#b98255'],
      ['star', { x: 76, y: 12, n: 9, r: 50, ri: 0.55, rr: 8, rot: 8, sk: 9 }, '★ 해 = 뿔 아홉 별', null, '#ffd34d'],
      ['circle', { x: -74, y: 134, r: 38, kx: 118, ky: 88, sk: 9 }, '● 돼지 = 원 + 세모 귀', null, '#ffb3b8'], ['poly', { x: -107, y: 103, n: 3, r: 13, rr: 3, rot: -28, sk: 9 }, '', null, '#ffb3b8'], ['poly', { x: -44, y: 100, n: 3, r: 14, rr: 3, rot: 20, sk: 9 }, '', null, '#ffb3b8'],
      ['circle', { x: 76, y: 146, r: 33, kx: 110, ky: 95, sk: 9 }, '● 서양배 = 큰 원 + 작은 원', null, '#c6da58'], ['circle', { x: 73, y: 106, r: 17, sk: 9 }, '', null, '#c6da58'],
    ['new', '#1d1a1c', '＋ 새 모양 = 얼굴 (말랑 없이 또렷하게)'], ['circle', { x: 74, y: -110, r: 25 }, '● 동그라미로 눈 · 볼 · 부채꼴로 입', null, '#ffc93c'], ['circle', { x: -76, y: 26, r: 16, kx: 130, ky: 82 }, '', null, '#f7dfbd'], ['circle', { x: -74, y: 142, r: 13, kx: 132, ky: 88 }, '', null, '#ff8d99'], ['circle', { x: -104, y: -143, r: 8 }, '', null, '#ffffff'], ['circle', { x: -49, y: -145, r: 8 }, '', null, '#ffffff'], ['circle', { x: -101, y: -145, r: 4.6 }, '', null, '#1d1a1c'], ['circle', { x: -46, y: -147, r: 4.6 }, '', null, '#1d1a1c'], ['circle', { x: 65, y: -115, r: 2.8 }, '', null, '#1d1a1c'], ['circle', { x: 83, y: -116, r: 2.8 }, '', null, '#1d1a1c'], ['circle', { x: -94, y: 6, r: 3.6 }, '', null, '#1d1a1c'], ['circle', { x: -58, y: 5, r: 3.6 }, '', null, '#1d1a1c'], ['circle', { x: 64, y: 6, r: 7.5 }, '', null, '#ffffff'], ['circle', { x: 87, y: 4, r: 7.5 }, '', null, '#ffffff'], ['circle', { x: 66, y: 3, r: 4.4 }, '', null, '#1d1a1c'], ['circle', { x: 89, y: 1, r: 4.4 }, '', null, '#1d1a1c'], ['circle', { x: -95, y: 130, r: 3.6 }, '', null, '#4d4549'], ['circle', { x: -54, y: 128, r: 3.6 }, '', null, '#4d4549'], ['circle', { x: 63, y: 138, r: 3 }, '', null, '#1d1a1c'], ['circle', { x: 88, y: 138, r: 3 }, '', null, '#1d1a1c'], ['circle', { x: -111, y: -100, r: 8 }, '', null, '#f7bcd8'], ['circle', { x: -42, y: -101, r: 8 }, '', null, '#f7bcd8'], ['circle', { x: 58, y: -105, r: 5 }, '', null, '#f5a23a'], ['circle', { x: 90, y: -105, r: 5 }, '', null, '#f5a23a'], ['circle', { x: -110, y: 18, r: 7 }, '', null, '#f2a08e'], ['circle', { x: -42, y: 17, r: 7 }, '', null, '#f2a08e'], ['circle', { x: 54, y: 147, r: 6 }, '', null, '#f2b04e'], ['circle', { x: 97, y: 147, r: 6 }, '', null, '#f2b04e'], ['circle', { x: -76, y: 18, r: 5, kx: 130, ky: 85 }, '', null, '#1d1a1c'], ['arc', { x: -80, y: 24, r: 5, ri: 3, span: 170, rot: 180 }, '', null, '#1d1a1c'], ['arc', { x: -72, y: 24, r: 5, ri: 3, span: 170, rot: 180 }, '', null, '#1d1a1c'], ['circle', { x: -80, y: 142, r: 2.5 }, '', null, '#ffd6da'], ['circle', { x: -69, y: 142, r: 2.5 }, '', null, '#ffd6da'], ['arc', { x: -76, y: -108, r: 18, ri: 14.6, span: 150, rot: 180 }, '', null, '#1d1a1c'], ['arc', { x: 74, y: -111, r: 8, ri: 5.4, span: 180, rot: 180 }, '', null, '#1d1a1c'], ['arc', { x: 77, y: 13, r: 5, ri: 2.8, span: 170, rot: 180 }, '', null, '#1d1a1c'], ['arc', { x: 75, y: 142, r: 6, ri: 3.6, span: 170, rot: 180 }, '', null, '#1d1a1c'], ['bar', { x: 74, y: 84, l: 13, t: 5, a: -80 }, '', null, '#8a5a3a'], ['tear', { x: 86, y: 82, r: 6, rot: 65 }, '', null, '#4fae5a']] },
  { k: 'twintail', e: '👧', n: '양갈래 소녀', lv: 3, d: '💠 여러 기능 섞기 = 그라데이션 하늘 · 뿌린 별 · 말랑 얼굴 · 거울 두 눈 · 겹치기 눈빛 · 부채꼴 속눈썹 · 점 찍기 앞머리 · 돌려찍기 꽃 핀', s: [
    ['new', '#ffd9a8', '🌇 노을 바탕'], ['box', {}, '■ 네모 하나'], ['tsq', { dx: 78, dy: 78 }, '⬜ 네모 칸 = 종이 끝까지'], ['grad', { k: 'lin', c2: '#ff9fbf', a: [0, -190], b: [0, 150] }],
    ['new', '#fff4dd', '＋ 새 모양 = 뒤에 뿌린 별'], ['star', { r: 5, n: 4, ri: .3 }, '✦ 작은 별 하나'], ['poisson', { r: 52, seed: 7 }, '🔲 고르게 뿌리기'], ['look', { op: .8 }],
    ['new', '#b7a2ee', '＋ 새 모양 = 뒷머리와 양갈래'], ['circle', { x: 0, y: -28, r: 93 }, '● 원을 겹쳐 놓고'], ['circle', { x: 114, y: 18, r: 27, kx: 88, ky: 150, rot: -14, sk: 14 }, ''], ['circle', { x: 121, y: 68, r: 17, kx: 80, ky: 150, rot: 10, sk: 14 }, ''], ['mirror', { ax: '좌우' }, '⇋ 거울 = 오른쪽을 왼쪽에도'], ['grad', { k: 'lin', c2: '#7cc5ee', a: [0, 10], b: [0, 88] }],
    ['new', '#fff1ea', '＋ 새 모양 = 얼굴'], ['circle', { x: 0, y: 24, r: 76, kx: 104, ky: 98 }, '● 얼굴'], ['circle', { x: 0, y: 60, r: 42, sk: 10 }, '● 턱'], ['circle', { x: 81, y: 28, r: 12, sk: 4 }, '● 귀'], ['circle', { x: -81, y: 28, r: 12, sk: 4 }, ''],
    ['new', '#ff92a8', '＋ 새 모양 = 볼'], ['circle', { x: 49, y: 66, r: 11, kx: 115, ky: 85 }, '● 볼'], ['circle', { x: -49, y: 66, r: 11, kx: 115, ky: 85 }, ''], ['look', { op: .45 }],
    ['new', '#5648b8', '＋ 새 모양 = 눈동자'], ['circle', { x: 33, y: 38, r: 17, kx: 92, ky: 126 }, '● 눈 하나'], ['mirror', { ax: '좌우' }, '⇋ 거울 = 두 눈'], ['grad', { k: 'lin', c2: '#5fa8ea', a: [33, 28], b: [33, 56] }],
    ['new', '#ffc2d4', '＋ 새 모양 = 눈 아래 빛'], ['circle', { x: 33, y: 38, r: 17, kx: 92, ky: 126 }, '● 같은 눈'], ['circle', { x: 33, y: 62, r: 14, mode: '∩ 겹친 곳' }, '∩ 겹친 곳 = 눈 안에만'], ['mirror', { ax: '좌우' }, ''],
    ['new', '#3f3494', '＋ 새 모양 = 속눈썹 · 눈썹'], ['arc', { x: 33, y: 36, r: 21, ri: 16, span: 150, rot: 4, kx: 92, ky: 118 }, '◔ 부채꼴 = 속눈썹'], ['bar', { x: 54, y: 24, l: 9, t: 5, a: -28 }, '━ 막대 = 끝 속눈썹'], ['arc', { x: 36, y: 14, r: 22, ri: 18, span: 60, rot: 6 }, '눈썹', null, '#8f7ce0'], ['mirror', { ax: '좌우' }, ''],
    ['new', '#ffffff', '＋ 새 모양 = 눈빛 · 코 · 입'], ['circle', { x: 27, y: 28, r: 5.5 }, '● 반짝'], ['circle', { x: -39, y: 28, r: 5.5 }, ''], ['circle', { x: 39, y: 42, r: 2.5 }, ''], ['circle', { x: -27, y: 42, r: 2.5 }, ''], ['circle', { x: 0, y: 60, r: 2 }, '코', null, '#f58a94'], ['arc', { x: 0, y: 66, r: 12, ri: 9, span: 130, rot: 180 }, '입', null, '#f0637c'],
    ['new', '#b7a2ee', '＋ 새 모양 = 앞머리'], ['pen', { c: '#b7a2ee', w: 1, fill: 1, L: [[1, [-86, 18], [-94, -32, 0, -34], [0, -122, 46, 0], [94, -32, 0, 34], [86, 18], [66, -20, -10, -18], [24, -56], [12, -18, -3, 20], [4, 10], [-32, 13, -14, 0], [-68, 8]]] }, '〰 곡선 · 점을 찍어 앞머리 모양'], ['grad', { k: 'lin', c2: '#7cc5ee', a: [0, -26], b: [0, 18] }],
    ['new', '#e6dcff', '＋ 새 모양 = 머리카락 결'], ['pen', { c: '#e6dcff', w: 2, line: 1, L: [[0, [-24, -22, -4, 14], [-27, 8]], [0, [-48, -20, -3, 13], [-49, 6]]] }, '〰 곡선 = 가는 선'], ['arc', { x: 0, y: -34, r: 68, ri: 61, span: 52, rot: -34 }, '◔ 부채꼴 = 머리 윤기'], ['arc', { x: 0, y: -34, r: 68, ri: 61, span: 8, rot: 6 }, ''],
    ['new', '#ff8fb2', '＋ 새 모양 = 리본'], ['circle', { x: 88, y: -26, r: 12, kx: 125, rot: 40 }, '● 원 둘'], ['circle', { x: 108, y: -8, r: 12, kx: 125, rot: 60 }, ''], ['circle', { x: 97, y: -17, r: 6, sk: 3 }, ''], ['mirror', { ax: '좌우' }, '⇋ 거울'],
    ['new', '#ffffff', '＋ 새 모양 = 꽃 핀'], ['circle', { r: 8, ky: 125 }, '● 꽃잎 한 장'], ['polarRep', { n: 5, d: 9 }, '⟳ 돌려찍기 = 다섯 장'], ['xf', { dx: 48, dy: -58, a: 14 }, '✋ 선택 = 머리 위로'], ['kshadow', { d: 4, a: 60 }, '◐ 그림자 = 살짝 떠 보이게'],
    ['new', '#ffc940', '＋ 새 모양 = 꽃 가운데'], ['circle', { x: 48, y: -58, r: 5 }, '']] }
];

/* ───────── 🕹 모든 막대 = 종이 위 GUI (도련 12-20 '슬라이드가 있으면 GUI 도 · 한글 이름표 · 알갱이처럼 재미있게') ─────────
   부품 hd 가 잡지 않은 막대 값은 저절로 : 각도 = 둘레 고리 (점을 돌려요) · 개수 = 눈금 고리 (톡톡 걸려요) · 나머지 = 모양 아래 점선 길 · 끄는 동안 이름표에 값
   손잡이가 넷보다 많으면 묶음 (g) → 카드 안 단추로 하나씩 · 색 = 노랑 자리 · 파랑 방향 · 돌리기 · 초록 크기 · 분홍 모양 */
const GUI_SKIP = new Set(['x', 'y']), GUI_SZ = /크기|반지름|두께|굵기|길이|폭|넓이|간격|거리|작게|크게|가운데|바깥|처음|끝|시작/, GUI_CNT = /수|개|횟수|겹|씨앗|속도|배수|깊이|되풀이|가지|꼭짓점|뿔/;
const guiFmt = (f, v) => { const st = f[4] || 1, d = st < 1 ? Math.min(2, String(st).split('.')[1].length) : 0; return (+v).toFixed(d).replace(/\.0+$/, '') + (f[5] || ''); };
function guiExt(v) { return Math.min(170, Math.max(40, v.r || 0, v.R || 0, (v.h || 0) / 2, (v.w || 0) / 2 > 150 ? 0 : 0, v.B || 0, v.b || 0, v.A > 4 ? v.A : 0, (v.l || 0) / 2, v.S ? v.S / 2 : 0)); }
function guiAuto(key, p, v, base) {
  const out = base.map(h => Object.assign({}, h)), F = p.f || [], cov = new Set();
  out.forEach(h => { if (h.k) { h.k.forEach(k => cov.add(k)); return; } if (!h.set) return; const ks = new Set(); [[7, 5], [-13, 9], [25, -17]].forEach(([a, b]) => { const t = JSON.parse(JSON.stringify(v)); try { h.set(t, [h.p[0] + a, h.p[1] + b]); } catch (e) { return; } Object.keys(t).forEach(k => { if (t[k] !== v[k]) ks.add(k); }); });   // 손잡이가 바꾸는 값 = 살짝 끌어 보고 알아요
    ks.forEach(k => cov.add(k)); h.k = [...ks].filter(k => !GUI_SKIP.has(k)); });
  const prim = !!p.prim, C = prim ? [v.x || 0, v.y || 0] : [0, 0], ext = prim ? guiExt(v) : 100; let nr = 0, nl = 0;
  const no = p.noGui ? p.noGui(v) : []; F.forEach(f => { const [k, n, mn, mx, stp] = f; if (cov.has(k) || no.includes(k) || GUI_SKIP.has(k) || typeof v[k] !== 'number') return; const ang = f[5] === '°' || !!(p.ring && p.ring.includes(k)), cnt = !ang && stp >= 1 && mx - mn <= 60 && GUI_CNT.test(n);
    const g = (p.gg && p.gg[k]) || '세부', cl = ang ? 'b' : GUI_SZ.test(n) ? 'g' : 'p';
    if (ang || cnt) { const R = ext + 34 + 22 * nr++, full = ang && mx - mn >= 359, sp = full ? 360 : 300, a0 = full ? (mn + mx) / 2 - 180 : 0, val2a = x => full ? x : (x - mn) / (mx - mn) * sp, a2val = a => full ? a : mn + a / sp * (mx - mn);
      const A = val2a(v[k]) * D2R, P0 = [C[0] + R * Math.sin(A), C[1] - R * Math.cos(A)], tr = [ringPts(0, 0, R, 72).slice(0, Math.round(72 * sp / 360) + 1).map(([x, y]) => { const a = Math.atan2(y, x) + Math.PI / 2; return [C[0] + R * Math.sin(a), C[1] - R * Math.cos(a)]; })];
      if (cnt) for (let i = 0; i <= (mx - mn) / stp; i++) { const a = val2a(mn + i * stp) * D2R, L = i % 5 ? 4 : 7; tr.push([[C[0] + (R - L) * Math.sin(a), C[1] - (R - L) * Math.cos(a)], [C[0] + (R + L) * Math.sin(a), C[1] - (R + L) * Math.cos(a)]]); }
      out.push({ id: 'g_' + k, k: [k], g, p: P0, c: cl, lab: n, tr, set: (v, q) => { let a = Math.atan2(q[0] - C[0], -(q[1] - C[1])) / D2R; a = ((a % 360) + 360) % 360; if (full) { if (mn < 0 && a > 180) a -= 360; } else if (a > sp) a = a - sp > (360 - sp) / 2 ? 0 : sp; const x = a2val(a); v[k] = Math.min(mx, Math.max(mn, Math.round(x / stp) * stp)); } });
    } else { const y = C[1] + ext + 30 + 26 * nl++, xa = C[0] - 70, xb = C[0] + 70, t = (v[k] - mn) / (mx - mn);
      out.push({ id: 'g_' + k, k: [k], g, p: [xa + (xb - xa) * t, y], c: cl, lab: n, tr: [[[xa, y], [xb, y]], [[xa, y - 4], [xa, y + 4]], [[xb, y - 4], [xb, y + 4]]], set: (v, q) => { const t = Math.min(1, Math.max(0, (q[0] - xa) / (xb - xa))); v[k] = Math.min(mx, Math.max(mn, Math.round((mn + t * (mx - mn)) / stp) * stp)); } }); } });
  out.forEach(h => { if (h.k && h.k.length) h.val = h.k.map(k => { const f = F.find(q => q[0] === k); return f ? guiFmt(f, v[k]) : ''; }).filter(Boolean).join(' × '); });
  if (out.length > 4) out.forEach(h => { if (!h.g) h.g = '기본'; }); else out.forEach(h => { delete h.g; });
  return out; }
/* 🕹 그 자리에서 · 그 방향으로 (도련 12-20 '방향과 변화가 맞아떨어질 때 재미있어') : 점은 바뀌는 그 부분 위에 · 끄는 방향 = 모양이 바뀌는 방향
   B = 이 단계 뒤 모양 상자 (이 단계 좌표 · padpaint shpB) · B.pre = 이 단계 앞 상자 (bw 가 있으면) · 없으면 B_D */
const B_D = { x0: -60, y0: -60, x1: 60, y1: 60, cx: 0, cy: 0, w: 120, h: 120 };
const LW = (v, lx, ly) => { const [X, Y] = rotP(lx, ly, (v.rot || 0) * D2R); return [v.x + X, v.y + Y]; }, LI = (v, q) => rotIn(q[0] - v.x, q[1] - v.y, (v.rot || 0) * D2R);
const mk = (id, k, p, c, lab, set, g, o) => ({ id, k, p, c, lab, set, g, o }), r2 = (x, s = 1) => Math.round(x / s) * s;
const angN = (a, ref) => { while (a - ref > Math.PI) a -= TAU; while (a - ref < -Math.PI) a += TAU; return a; }, deg360 = a => ((a / D2R) % 360 + 360) % 360;
const ellR = (B, th) => { const a = Math.max(4, B.w / 2), b = Math.max(4, B.h / 2), s = Math.sin(th), c = Math.cos(th); return 1 / Math.sqrt(s * s / (a * a) + c * c / (b * b)); };   // 상자 안 타원 둘레까지 (θ = 위에서 시계 방향)
const nearK = (base, per, ref) => base + Math.round((ref - base) / per) * per;
const GHD_polar = (v, B, h0) => GHD.polar0(v, B, h0);
const GHD = {
  box: (v, B, h0) => h0.concat(mk('rr', ['rr'], LW(v, 0, -v.h / 2 + Math.min(v.rr, v.h / 2) * .8), 'p', '모두 둥글게', (v, q) => { const [, ly] = LI(v, q); v.rr = clamp(r2((ly + v.h / 2) / .8), 0, 80); v.c1 = v.c2 = v.c3 = v.c4 = 0; })),   // 모두 둥글게를 잡으면 = 모서리마다 값은 0 으로   // 위 변 가운데를 아래로 당기면 네 모서리 다
  poly: (v, B, h0) => { const a1 = (v.rot - 90 + 360 / v.n) * D2R, d = Math.max(4, v.r - v.rr * 1.5); return h0.concat(mk('rr', ['rr'], [v.x + d * Math.cos(a1), v.y + d * Math.sin(a1)], 'p', '둥글게', (v, q) => { v.rr = clamp(r2((v.r - len(q[0] - v.x, q[1] - v.y)) / 1.5), 0, 40); }, '모양')); },
  star: (v, B, h0) => { const a1 = (v.rot - 90 + 360 / v.n) * D2R, d = v.r - v.rr * v.r * .03; h0.forEach(h => { if (h.id === 'ri') h.g = '모양'; }); return h0.concat(hA(v, 'rot', v.r + 22, '돌리기', -90), mk('rr', ['rr'], [v.x + d * Math.cos(a1), v.y + d * Math.sin(a1)], 'p', '둥글게', (v, q) => { v.rr = clamp(r2((v.r - len(q[0] - v.x, q[1] - v.y)) / (v.r * .03), .5), 0, 20); }, '모양')); },
  arc: (v, B, h0) => { const a = (v.rot - 90) * D2R; const dr = Math.max(v.ri, 16); return h0.concat(mk('ri', ['ri'], [v.x + dr * Math.cos(a), v.y + dr * Math.sin(a)], 'p', '구멍', (v, q) => { const d = len(q[0] - v.x, q[1] - v.y); v.ri = d < 18 ? 0 : clamp(r2(d), 0, Math.min(140, v.r - 2)); }), hA(v, 'rot', v.r + 22, '돌리기', -90)); },
  bar: (v, B, h0) => { const a = v.a * D2R, n = [-Math.sin(a), Math.cos(a)], o = [v.x - Math.cos(a) * v.l / 4, v.y - Math.sin(a) * v.l / 4]; return h0.concat(mk('t', ['t'], [o[0] + n[0] * v.t / 2, o[1] + n[1] * v.t / 2], 'g', '두께', (v, q) => { v.t = clamp(r2(2 * Math.abs((q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1])), 1, 60); })); },
  graph: v => { const Y = u => -(v.A * Math.sin(u * v.f * TAU + v.ph * D2R) + v.B * u * u * 4), f = Math.max(.01, v.f), uc = v.f > 0 ? nearK((Math.PI / 2 - v.ph * D2R) / (TAU * f), 1 / f, 0) : 0, u2 = uc + 1 / f <= .5 ? uc + 1 / f : uc - 1 / f, ut = -.32;
    return [hC(v), mk('w', ['w'], LW(v, v.w / 2, Y(.5)), 'g', '폭', (v, q) => { v.w = clamp(r2(Math.abs(LI(v, q)[0]) * 2), 10, 300); }, '기본'), hA(v, 'rot', v.A + v.t + 40, '돌리기', -90),
      mk('t', ['t'], LW(v, ut * v.w, Y(ut) + v.t / 2), 'g', '두께', (v, q) => { const [, ly] = LI(v, q); v.t = clamp(r2(2 * (ly - Y(ut))), 1, 50); }, '기본'),
      mk('A', ['A', 'ph'], LW(v, uc * v.w, Y(uc)), 'p', '물결', (v, q) => { const [lx, ly] = LI(v, q), u = clamp(lx / v.w, -.5, .5); v.A = clamp(r2(-ly - v.B * u * u * 4), 0, 80); if (v.f > 0) v.ph = Math.round(deg360(Math.PI / 2 - u * v.f * TAU)); }, '물결'),
      ...(v.f > 0 && Math.abs(u2) <= .5 ? [mk('f', ['f'], LW(v, u2 * v.w, Y(u2)), 'p', '개수', (v, q) => { const du = Math.abs(LI(v, q)[0] / v.w - uc); v.f = clamp(r2(1 / Math.max(du, .1), .1), .1, 8); }, '물결')] : []),
      mk('B', ['B'], LW(v, -v.w / 2, Y(-.5)), 'b', '휘기', (v, q) => { const [, ly] = LI(v, q); v.B = clamp(r2(-ly - v.A * Math.sin(-.5 * v.f * TAU + v.ph * D2R)), -60, 60); }, '물결')]; },
  spiral: (v, B, h0) => { const R = th => v.a * Math.exp(v.b * th), the = v.turns * TAU, thb = v.turns >= 1.5 ? (Math.floor(v.turns - .25) - .75) * TAU : the * .5, rb = R(thb), thm = the / 2, rm = R(thm), re = R(the), at = th => [Math.cos(th), Math.sin(th)], m = at(thm), e = at(the);
    return [h0.find(h => h.id === 'c'), h0.find(h => h.id === 'turns'), hA(v, 'rot', re + 26, '돌리기', 180),
      mk('a', ['a'], LW(v, R(1.5 * Math.PI) * Math.cos(1.5 * Math.PI), R(1.5 * Math.PI) * Math.sin(1.5 * Math.PI)), 'g', '시작', (v, q) => { v.a = clamp(r2(len(...LI(v, q)) / Math.exp(v.b * 1.5 * Math.PI)), 1, 40); }, '모양'),
      mk('b', ['b'], LW(v, rb * Math.cos(thb), rb * Math.sin(thb)), 'g', '벌어짐', (v, q) => { v.b = clamp(r2(Math.log(Math.max(len(...LI(v, q)), v.a * 1.02) / v.a) / thb, .01), .02, .4); }, '모양'),
      mk('t', ['t'], LW(v, m[0] * (rm + v.t * (1 + v.tt / 2) / 2), m[1] * (rm + v.t * (1 + v.tt / 2) / 2)), 'g', '두께', (v, q) => { v.t = clamp(r2(2 * (len(...LI(v, q)) - rm) / (1 + v.tt / 2)), 1, 30); }, '모양'),
      mk('tt', ['tt'], LW(v, e[0] * (re + v.t * (1 + v.tt) / 2 + 4), e[1] * (re + v.t * (1 + v.tt) / 2 + 4)), 'g', '끝 두께', (v, q) => { v.tt = clamp(r2(2 * (len(...LI(v, q)) - re - 4) / v.t - 1, .1), 0, 3); }, '모양')]; },
  polar: (v, B, h0) => GHD_polar(v, B, h0).filter(h => v.m > 0 || h.id !== 'B'),
  polar0: (v, B, h0) => { const tb = v.m > 0 ? Math.PI / (2 * v.m) : .35, rb = v.R * (1 + v.A * Math.cos(v.k * tb)) + v.B * Math.sin(v.m * tb), rt = v.R * (1 + v.A);
    return h0.concat(mk('A', ['A'], LW(v, 0, -rt), 'p', '꽃잎', (v, q) => { v.A = clamp(r2(len(...LI(v, q)) / v.R - 1, .01), 0, 1); }),
      mk('B', ['B'], LW(v, rb * Math.sin(tb), -rb * Math.cos(tb)), 'p', '잔물결', (v, q) => { v.B = clamp(r2(len(...LI(v, q)) - v.R * (1 + v.A * Math.cos(v.k * tb))), 0, 40); }, '모양')); },
  lissa: (v, B, h0) => h0.concat(mk('t', ['t'], [v.x + v.A * Math.sin(v.dl * D2R), v.y - v.t / 2], 'g', '두께', (v, q) => { v.t = clamp(r2(2 * Math.abs(q[1] - v.y), .5), 1, 30); })),
  bezier: (v, B, h0) => { const nrm = (a, b) => { const d = len(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, P0 = [v.x0, v.y0], P3 = [v.x3, v.y3], n0 = nrm(P0, [v.x1, v.y1]), n3 = nrm([v.x2, v.y2], P3);
    return h0.map(h => Object.assign(h, { g: '점' })).concat(mk('t0', ['t0'], [P0[0] + n0[0] * (v.t0 / 2 + 10), P0[1] + n0[1] * (v.t0 / 2 + 10)], 'g', '굵기', (v, q) => { v.t0 = clamp(r2(2 * Math.max(0, (q[0] - v.x0) * n0[0] + (q[1] - v.y0) * n0[1] - 10), .5), 0, 60); }, '굵기'),
      mk('t1', ['t1'], [P3[0] + n3[0] * (v.t1 / 2 + 10), P3[1] + n3[1] * (v.t1 / 2 + 10)], 'g', '굵기', (v, q) => { v.t1 = clamp(r2(2 * Math.max(0, (q[0] - v.x3) * n3[0] + (q[1] - v.y3) * n3[1] - 10), .5), 0, 60); }, '굵기')); },
  fourier: (v, B, h0) => { let sr = 0; for (let k = 0; k < v.N; k++) sr += v.R * Math.pow(v.q, k);
    return h0.concat(hA(v, 'rot', sr + 24, '돌리기', -90), mk('q', ['q'], LW(v, v.R * v.q, 0), 'g', '줄어듦', (v, q) => { v.q = clamp(r2(len(...LI(v, q)) / v.R, .01), .1, 1); }, '모양'),
      ...(v.k === '선' ? [mk('t', ['t'], LW(v, 0, -sr - v.t / 2), 'g', '두께', (v, q) => { v.t = clamp(r2(2 * (-LI(v, q)[1] - sr), .5), 1, 30); }, '모양')] : [])); },
  lame: (v, B, h0) => { const fr = Math.pow(Math.SQRT1_2, 2 / v.n); return h0.concat(hA(v, 'rot', Math.max(v.a, v.b) + 24, '돌리기', -90), mk('n', ['n'], LW(v, v.a * fr, -v.b * fr), 'p', '각지게', (v, q) => { const f = clamp(Math.abs(LI(v, q)[0]) / v.a, .05, .99); v.n = clamp(r2(-Math.LN2 / Math.log(f), .05), .3, 8); })); },
  lsys: (v, B, h0) => { const R = v.S / 2 + 24; return h0.concat(hA(v, 'rot', R + 24, '돌리기', -90), mk('ang', ['ang'], LW(v, R * Math.sin(v.ang * D2R), -R * Math.cos(v.ang * D2R)), 'b', '꺾기', (v, q) => { const [lx, ly] = LI(v, q); v.ang = clamp(r2(Math.atan2(lx, -ly) / D2R, .5), -30, 30); }, '모양')); },
  skew: (v, B, h0) => h0.concat(mk('ky', ['ky'], [60, v.ky * 60], 'b', '위아래', (v, q) => { v.ky = clamp(r2(q[1] / 60, .02), -2, 2); })).map(h => h.id === 'k' ? Object.assign(h, { lab: '옆' }) : h),
  persp: (v, B) => { const b0 = B.pre || B, F = P.persp.fw(v), X = Math.max(20, b0.x1), Y = Math.max(20, b0.y1);
    return [mk('a', ['a'], F([X, b0.cy]), 'b', '옆 원근', (v, q) => { if (Math.abs(q[0]) < 4) return; v.a = clamp(r2((150 * (X / q[0] - 1) - v.b * b0.cy) / X, .02), -1.5, 1.5); }),
      mk('b', ['b'], F([b0.cx, Y]), 'b', '위아래 원근', (v, q) => { if (Math.abs(q[1]) < 4) return; v.b = clamp(r2((150 * (Y / q[1] - 1) - v.a * b0.cx) / Y, .02), -1.5, 1.5); })]; },
  cplx: v => { const a = v.n * 20 * D2R - Math.PI / 2; return [mk('n', ['n', 'S'], [v.S * Math.cos(a), v.S * Math.sin(a)], 'b', '거듭제곱', (v, q) => { v.S = clamp(r2(len(q[0], q[1])), 20, 200); v.n = clamp(r2(deg360(Math.atan2(q[1], q[0]) + Math.PI / 2) / 20, .5), .5, 6); }, null, [0, 0])]; },
  offset: (v, B) => { const base = B.x1 - (B.v0 || v).d; return [mk('d', ['d'], [base + v.d, B.cy], 'g', '두께', (v, q) => { v.d = clamp(r2(q[0] - base), -40, 40); }, null, [base, B.cy])]; },
  onion: (v, B) => { const t0 = (B.v0 || v).t, E = B.x1 - t0 / 2, T = B.y0 + t0 / 2, Bt = B.y1 - t0 / 2;
    return [mk('w', ['w'], [E - v.w, B.cy], 'g', '간격', (v, q) => { v.w = clamp(r2(E - q[0], .5), 3, 60); }, null, [E, B.cy]),
      mk('n', ['n'], [B.cx, T + (v.n - 1) * v.w], 'p', '겹', (v, q) => { v.n = clamp(Math.round((q[1] - T) / v.w) + 1, 1, 12); }, null, [B.cx, T]),
      mk('t', ['t'], [B.cx, Bt + v.t / 2], 'g', '굵기', (v, q) => { v.t = clamp(r2(2 * (q[1] - Bt), .5), .5, 30); })]; },
  wave: (v, B) => { const A0 = (B.v0 || v).A;
    if (v.how === '가로세로') { const xc = nearK((-Math.PI / 2 - v.ph * D2R) / TAU * v.w, v.w, B.cx), yb = B.y0 + A0, x2 = xc + v.w <= B.x1 ? xc + v.w : xc - v.w, y0 = yb - v.A;
      return [mk('A', ['A', 'ph'], [xc, y0], 'p', '물결', (v, q) => { v.A = clamp(r2(yb - q[1], .5), 0, 30); v.ph = Math.round(deg360(-Math.PI / 2 - TAU * q[0] / v.w)); }),
        mk('w', ['w'], [x2, y0], 'g', '폭', (v, q) => { v.w = clamp(r2(Math.abs(q[0] - xc)), 4, 80); }, null, [xc, y0])]; }
    const C = [B.cx, B.cy], tc = nearK((-Math.PI / 2 - v.ph * D2R) / v.k, TAU / v.k, 0), mm = Math.max(1, Math.round(v.k / 4)), t2 = tc + mm * TAU / v.k, at = (th, r) => [C[0] + r * Math.sin(th), C[1] - r * Math.cos(th)], Rb = th => Math.max(4, ellR(B, th) - A0);   // Rb = 물결 없는 둘레 (잴 때 값 B.v0 로 · 끄는 동안 흔들리지 않게)
    return [mk('A', ['A', 'ph'], at(tc, Rb(tc) + v.A), 'p', '물결', (v, q) => { const th = Math.atan2(q[0] - C[0], -(q[1] - C[1])); v.A = clamp(r2(len(q[0] - C[0], q[1] - C[1]) - Rb(th), .5), 0, 30); v.ph = Math.round(deg360(-Math.PI / 2 - v.k * th)); }, null, C),
      mk('k', ['k'], at(t2, Rb(t2) + v.A), 'p', '개수', (v, q) => { const th = angN(Math.atan2(q[0] - C[0], -(q[1] - C[1])), tc); v.k = clamp(Math.round(mm * TAU / Math.max(Math.abs(th - tc), .08)), 1, 60); })]; },   // 물결 몇 개 건너 꼭대기를 당겨 오므리면 = 촘촘하게
  stripes: (v, B, h0) => { const a = v.a * D2R, c0 = nearK(v.p / 2 - v.ph, v.p, 0), W = (x, y) => rotP(x, y, a);
    return h0.map(h => Object.assign(h, { lab: '간격' })).concat(mk('w', ['w'], W(c0 + v.w / 2, -34), 'g', '굵기', (v, q) => { const [lx] = rotIn(q[0], q[1], a); v.w = clamp(r2(2 * Math.abs(lx - c0)), 1, 100); }),
      mk('ph', ['ph'], W(c0, 34), 'p', '밀기', (v, q) => { const [lx] = rotIn(q[0], q[1], a); v.ph = clamp(Math.round(((v.p / 2 - lx) % v.p + v.p) % v.p), 0, 100); })); },
  polarRep: (v, B, h0) => { const bOf = v => (v.cx || v.cy) ? Math.atan2(-(v.cx || 0), v.cy || 0) : 0, bb = bOf(v), a0 = (v.a0 - 90) * D2R + bb, as = a0 + Math.min(v.span, 359) / 2 * D2R, cx = v.cx || 0, cy = v.cy || 0, dd = v.d || 0, R1 = Math.max(60, dd + 52), R2 = Math.max(112, dd + 88), C = [cx, cy];   // ⊙ 중심 · ↕ 거리 = 첫 장 쪽으로 (12-21)
    const dirOf = v => (v.a0 - 90) * D2R + bOf(v);
    return h0.map(h => Object.assign(h, { lab: '개수' })).concat(mk('c', ['cx', 'cy'], C, 'y', '중심', (v, q) => { v.cx = clamp(Math.round(q[0]), -600, 600); v.cy = clamp(Math.round(q[1]), -600, 600); }),
      mk('d', ['d'], [cx + (dd + 18) * Math.cos(a0), cy + (dd + 18) * Math.sin(a0)], 'g', '거리', (v, q) => { const u = dirOf(v); v.d = clamp(Math.round((q[0] - (v.cx || 0)) * Math.cos(u) + (q[1] - (v.cy || 0)) * Math.sin(u) - 18), 0, 150); }, null, C),
      mk('a0', ['a0'], [cx + R1 * Math.cos(a0), cy + R1 * Math.sin(a0)], 'b', '돌리기', (v, q) => { let a = Math.round((Math.atan2(q[1] - (v.cy || 0), q[0] - (v.cx || 0)) - bOf(v)) / D2R + 90); while (a > 180) a -= 360; while (a < -180) a += 360; v.a0 = a; }, null, C),
      mk('span', ['span'], [cx + R2 * Math.cos(as), cy + R2 * Math.sin(as)], 'b', '펼치기', (v, q) => { const u = dirOf(v), d = angN(Math.atan2(q[1] - (v.cy || 0), q[0] - (v.cx || 0)), u + Math.PI / 2) - u; v.span = clamp(Math.round(2 * Math.abs(d) / D2R), 20, 360); }, null, C)); },
  fractal: (v, B, h0) => { const a = v.a * D2R, d = [Math.sin(a), -Math.cos(a)], R = v.D + 8 + 30 * v.s;
    return h0.map(h => Object.assign(h, { lab: '가지' })).concat(mk('s', ['s'], [d[0] * R, d[1] * R], 'g', '작아짐', (v, q) => { v.s = clamp(r2((len(q[0], q[1]) - v.D - 8) / 30, .01), .1, .9); }, null, [d[0] * v.D, d[1] * v.D])); },
  along: (v, B, h0) => h0.map(h => Object.assign(h, { g: '길' }))
};
P.curve.noGui = v => v.k === '선' ? [] : ['w']; P.text.noGui = v => { const on = P.text.fv(v).map(q => q[0]); return P.text.f.map(q => q[0]).filter(k => !on.includes(k)); }; P.polar.noGui = v => v.m > 0 ? [] : ['B']; P.wave.noGui = v => v.how === '가로세로' ? ['k'] : ['w']; P.fourier.noGui = v => v.k === '선' ? [] : ['t'];   // 지금 방식에 안 쓰는 값은 숨겨요
Object.assign(P.poly, { gg: { n: '모양' } }); Object.assign(P.star, { gg: { n: '모양' } }); Object.assign(P.graph, { gg: {} }); Object.assign(P.polar, { gg: { k: '모양', m: '모양' } }); Object.assign(P.lissa, { gg: { a: '모양', b: '모양', dl: '모양' } });
Object.assign(P.fourier, { gg: { N: '모양', s: '모양' } }); Object.assign(P.lsys, { gg: { it: '모양', t: '모양' } }); Object.assign(P.jitter, { ring: ['A'] }); Object.assign(P.along, { gg: { n: '길', ph: '길', s0: '크기', s1: '크기' } }); Object.assign(P.fractal, { gg: { n: '모양', depth: '모양' } });
Object.entries(GHD).forEach(([k, fn]) => { if (!P[k]) return; const h0 = P[k].hd; P[k].hd = (v, B) => fn(v, B || B_D, h0 ? h0(v) : []); });
/* 🔲 패턴 GUI = 그 자리에서 · 그 방향으로 (도련 12-21 '이제 패턴') : 칸 · 무늬 한 개 (가운데 칸) 위에서 바로 끌어요 */
const ang2 = (v, k) => (v[k] || 0) * D2R, along = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
const GHP = {
  gridRep: (v, B, h0) => h0.concat(mk('nx', ['nx'], [Math.max(1, v.nx) * v.dx + v.dx * .5, -v.dy * .5], 'p', '가로 개수', (v, q) => { v.nx = clamp(Math.round((q[0] - v.dx * .5) / v.dx), 0, 10); }),
    mk('ny', ['ny'], [-v.dx * .5, Math.max(1, v.ny) * v.dy + v.dy * .5], 'p', '세로 개수', (v, q) => { v.ny = clamp(Math.round((q[1] - v.dy * .5) / v.dy), 0, 10); }),
    mk('sk', ['sk'], [v.sk * v.dx, -v.dy], 'b', '줄 밀기', (v, q) => { v.sk = clamp(r2(q[0] / v.dx, .05), 0, 1); }, null, [0, -v.dy])),
  tsq: (v, B, h0) => h0.concat(mk('sk', ['sk'], [v.sk * v.dx, -v.dy], 'b', '줄 밀기', (v, q) => { v.sk = clamp(r2(q[0] / v.dx, .05), 0, 1); }, null, [0, -v.dy])),
  jscale: () => [], drop: () => [],
  gscale: (v, B) => { const a = ang2(v, 'ang'), L = 110, n = [-Math.sin(a), Math.cos(a)], S = along(a, -L), E = along(a, L);
    return [mk('s0', ['s0'], [S[0] + n[0] * 14 * v.s0, S[1] + n[1] * 14 * v.s0], 'g', '처음', (v, q) => { v.s0 = clamp(r2(((q[0] - S[0]) * n[0] + (q[1] - S[1]) * n[1]) / 14, .05), .05, 2); }, null, S),
      mk('s1', ['s1'], [E[0] + n[0] * 14 * v.s1, E[1] + n[1] * 14 * v.s1], 'g', '끝', (v, q) => { v.s1 = clamp(r2(((q[0] - E[0]) * n[0] + (q[1] - E[1]) * n[1]) / 14, .05), .05, 2); }, null, E),
      mk('ang', ['ang'], along(a, L + 26), 'b', '방향', (v, q) => { let d = Math.round(Math.atan2(q[1], q[0]) / D2R); v.ang = d; }, null, [0, 0])]; },
  moire: v => { const A = ang2(v, 'a');
    return [mk('w', ['w'], [0, -v.w * 2], 'g', '간격', (v, q) => { v.w = clamp(r2(Math.abs(q[1]) / 2, .5), 3, 60); }, null, [0, 0]),
      mk('t', ['t'], [-v.w * 1.5, v.t / 2 + v.w * 2], 'g', '줄 굵기', (v, q) => { v.t = clamp(r2(2 * (q[1] - v.w * 2), .5), .5, 30); }, null, [-v.w * 1.5, v.w * 2]),
      mk('d', ['d'], [v.d, v.w * 3.4], 'p', '비끼기', (v, q) => { v.d = clamp(Math.round(q[0]), 0, 120); }, null, [0, v.w * 3.4]),
      mk('a', ['a'], [v.d + 80 * Math.cos(A), 80 * Math.sin(A)], 'b', '돌리기', (v, q) => { v.a = clamp(Math.round(Math.atan2(q[1], q[0] - v.d) / D2R), -45, 45); }, null, [v.d, 0])]; },
  herring: v => [mk('L', ['L'], [v.L, -14], 'g', '벽돌 길이', (v, q) => { v.L = clamp(Math.round(Math.abs(q[0])), 10, 160); }, null, [0, -14]),
    mk('W', ['W'], [-14, v.W], 'g', '벽돌 폭', (v, q) => { v.W = clamp(Math.round(Math.abs(q[1])), 4, 80); }, null, [-14, 0])],
  basket: v => [mk('s', ['s'], [v.s, v.s], 'g', '칸', (v, q) => { v.s = clamp(Math.round(Math.max(Math.abs(q[0]), Math.abs(q[1]))), 10, 160); }, null, [0, 0])],
  penrose: v => [mk('a', ['a'], [v.a * 2, 0], 'g', '마름모', (v, q) => { v.a = clamp(Math.round(len(q[0], q[1]) / 2), 8, 80); }, null, [0, 0])],
  girih: v => { const t = ang2(v, 'th'); return [mk('s', ['s'], [v.s, 0], 'g', '칸', (v, q) => { v.s = clamp(Math.round(len(q[0], q[1])), 20, 200); }, null, [0, 0]),
      mk('th', ['th'], along(-t, v.s * .55), 'b', '줄 각도', (v, q) => { v.th = clamp(Math.round(-Math.atan2(q[1], q[0]) / D2R), 10, 80); }, null, [0, 0])]; },
  spiro: (v, B, h0) => { const rc = v.R - v.r; return h0.concat(mk('r', ['r'], [v.x + rc, v.y], 'p', '작은 원', (v, q) => { v.r = clamp(Math.round(v.R - (q[0] - v.x)), 3, 140); }, null, [v.x, v.y]),
      mk('dd', ['dd'], [v.x + rc + v.dd, v.y - 14], 'p', '펜', (v, q) => { v.dd = clamp(Math.round(q[0] - v.x - (v.R - v.r)), 0, 140); }, null, [v.x + rc, v.y - 14])); },
  turing: v => [mk('S', ['S'], [v.S / 2, v.S / 2], 'g', '한 칸', (v, q) => { v.S = clamp(Math.round(2 * Math.max(Math.abs(q[0]), Math.abs(q[1]))), 60, 400); }, null, [0, 0])],
  maze: v => [mk('s', ['s'], [v.s * 2, v.s * 2], 'g', '칸', (v, q) => { v.s = clamp(Math.round(Math.max(Math.abs(q[0]), Math.abs(q[1])) / 2), 6, 60); }, null, [0, 0])],
  walk: (v, B, h0) => h0.concat(mk('L', ['L'], [v.x + v.L * 3, v.y], 'g', '한 걸음', (v, q) => { v.L = clamp(Math.round((q[0] - v.x) / 3), 2, 40); }, null, [v.x, v.y])),
  voronoi: (v, B, h0) => h0, delaunay: (v, B, h0) => h0
};
['gridRep', 'tsq', 'jscale', 'drop', 'gscale', 'moire', 'herring', 'basket', 'penrose', 'girih', 'spiro', 'turing', 'maze', 'walk'].forEach(k => { const fn = GHP[k], h0 = P[k].hd; P[k].hd = (v, B) => fn(v, B || B_D, h0 ? h0(v) : []); });
P.drop.ring = ['p']; P.jscale.ring = ['s'];
/* 🏷 막대 이름 = 짧은 한 단어 (도련 12-20 '메뉴는 간단한 단어로') */
const SHORT = { '가로 자리': '가로', '세로 자리': '세로', '모서리 둥글게': '둥글게', '왼위 둥글게': '왼위', '오른위 둥글게': '오른위', '오른아래 둥글게': '오른아래', '왼아래 둥글게': '왼아래', '꼭짓점 수': '꼭짓점', '뿔 수': '뿔', '안쪽 비율': '안쪽', '안쪽 구멍': '구멍', '벌린 각': '벌리기', '물결 높이': '높이', '물결 수': '개수', '물결 폭': '폭', '물결 길이': '길이',
  '시작 반지름': '시작', '벌어짐': '벌어짐', '바퀴 수': '바퀴', '끝으로 갈수록 두껍게': '끝 두께', '기본 반지름': '반지름', 'cos 세기': '꽃잎', '꽃잎': '꽃잎 수', 'sin 세기': '잔물결', '잔물결': '잔물결 수', '가로 크기': '가로', '세로 크기': '세로', '가로 빠르기': '가로 속도', '세로 빠르기': '세로 속도',
  '시작 굵기': '시작', '끝 굵기': '끝', '원 개수': '원 수', '첫 원 반지름': '첫 원', '줄어드는 비율': '줄어듦', '도는 배수': '배수', '선 두께': '두께', '지수': '각지게', '가로 a': '가로', '세로 b': '세로', '되풀이 횟수': '되풀이', '꺾는 각': '꺾기', '옆으로 기울기': '옆', '위아래 기울기': '위아래', '아래위 원근': '위아래 원근', '옆 원근': '옆 원근',
  '비트는 정도': '비틀기', '휘는 정도': '휘기', '거듭제곱': '거듭제곱', '기준 크기': '크기', '얼마나': '얼마나', '테두리 두께': '두께', '겹 수': '겹', '띠 굵기': '굵기', '몇 개': '개수', '시작 각도': '돌리기', '펼치는 각도': '펼치기', '거울 자리': '자리', '가운데 크기': '가운데', '바깥 크기': '바깥', '돌리는 각': '각',
  '퍼지는 넓이': '넓이', '작은 크기': '작게', '큰 크기': '크게', '돌리기': '돌리기', '씨앗 번호': '씨앗', '처음 크기': '처음', '끝 크기': '끝', '가지 수': '가지', '가지 거리': '거리', '작아지는 비율': '작아짐', '가지 돌리기': '돌리기', '깊이': '깊이', '흔들림': '흔들림', '촘촘함': '촘촘함', '겹': '겹', '첫 원': '첫 원', '가장자리 띄우기': '띄우기', '두 번째 비끼기': '비끼기', '두 번째 돌리기': '돌리기 2', '둘레에서 거리': '거리' };
Object.values(P).forEach(p => (p.f || []).forEach(f => { const s = f[1].replace(/ \(.*\)$/, '').replace(/ [a-zA-Zφδθ]$/, ''); f[1] = SHORT[s] || s; }));
P.mirror.hd = v => [v.ax === '위아래' ? { id: 'o', k: ['o'], p: [-120, v.o], o: [120, v.o], c: 'y', lab: '거울 선', set: (v, q) => { v.o = clamp(Math.round(q[1]), -100, 100); } } : { id: 'o', k: ['o'], p: [v.o, -120], o: [v.o, 120], c: 'y', lab: '거울 선', set: (v, q) => { v.o = clamp(Math.round(q[0]), -100, 100); } }];   // 🪞 거울 선을 잡아 옮겨요
/* ↔ ↕ 너비 · 높이 = 원 · 다각형 · 별 · 부채꼴을 따로 늘여요 (그 부품 기울기 쪽으로 · 원은 기울기도 새로 · 도련 12-21 '꽃잎 = 긴 동그라미') */
['circle', 'poly', 'star', 'arc', 'heart', 'tear', 'moon', 'cloud', 'bubble'].forEach(k => { const p = P[k], fn0 = p.fn, hd0 = p.hd;
  if (!p.f.some(f => f[0] === 'rot')) { p.f.push(['rot', '기울기', -180, 180, 1, '°']); p.d.rot = 0; }
  p.f.push(['kx', '너비', 10, 400, 1, '%'], ['ky', '높이', 10, 400, 1, '%']); p.d.kx = 100; p.d.ky = 100;
  const X0 = v => v.x || 0, Y0 = v => v.y || 0, R0 = v => v.r || 45;   // ☁️ 구름 (무늬) = 자리 · 크기 칸이 없어 종이 가운데 · 45
  p.fn = v => { const g = fn0(v), kx = (v.kx || 100) / 100, ky = (v.ky || 100) / 100; if (kx === 1 && ky === 1) return g; const a = (v.rot || 0) * D2R, m = Math.min(kx, ky);
    return (x, y) => { const [lx, ly] = rotIn(x - X0(v), y - Y0(v), a), [wx, wy] = rotP(lx / kx, ly / ky, a); return g(X0(v) + wx, Y0(v) + wy) * m; }; };
  p.hd = (v, B) => { const a = (v.rot || 0) * D2R, kx = (v.kx || 100) / 100, ky = (v.ky || 100) / 100, W = (lx, ly) => { const [wx, wy] = rotP(lx, ly, a); return [X0(v) + wx, Y0(v) + wy]; };
    return (hd0 ? hd0(v, B) : []).concat(mk('kx', ['kx'], W(-(R0(v) * kx + 16), 0), 'g', '너비', (v, q) => { const [lx] = rotIn(q[0] - X0(v), q[1] - Y0(v), (v.rot || 0) * D2R); v.kx = clamp(Math.round((-lx - 16) / Math.max(1, R0(v)) * 100), 10, 400); }, null, [X0(v), Y0(v)]),
      mk('ky', ['ky'], W(0, R0(v) * ky + 16), 'g', '높이', (v, q) => { const [, ly] = rotIn(q[0] - X0(v), q[1] - Y0(v), (v.rot || 0) * D2R); v.ky = clamp(Math.round((ly - 16) / Math.max(1, R0(v)) * 100), 10, 400); }, null, [X0(v), Y0(v)])); }; });
Object.entries(P).forEach(([key, p]) => { if (!p.f) return; const hd0 = p.hd; p.hd = (v, B) => guiAuto(key, p, v, hd0 ? hd0(v, B) : []); });
P.box.gg = { rr: '둥글게' }; P.jitter.ring = ['A'];
['bend', 'calt'].forEach(k => { P[k].noGui = v => { const on = P[k].fv(v).map(q => q[0]); return P[k].f.map(q => q[0]).filter(x => !on.includes(x)); }; });   /* 고른 방법에 쓰는 값만 손잡이 */   // 🌀 비틀기 · 흔들림 = 고리를 돌려요
/* ⚡ 패턴 (js/glshape.js) 이 미리 받아 가는 자료 (거리 셈은 셰이더 · 같은 식 · 같은 씨앗) */
const patData = {
  poisson: v => poissonPts(v.r, v.seed),
  vpts: v => { const rr = rand(v.seed * 7919), Q = []; for (let i = 0; i < v.n; i++) Q.push([(rr() * 2 - 1) * v.R, (rr() * 2 - 1) * v.R]); return Q; },
  girih: v => girihCell(v),
  turing: v => grayScott(96, v.k, v.seed),
  penrose: v => penroseTiles(v.a, Math.max(CTX.x1 - CTX.x0, CTX.y1 - CTX.y0) * .8, v.seed).C   // 마름모 가운데 [x, y, 종류] (칸마다 색)
};
/* 🎞 모양 막대 값 움직이기 (도련 12-25 '꽃 피기' · 12-26 예전 모션 커브 창 그대로) : 블록 st.ak = { 값 이름: { v: 한 바퀴 48칸 값 } } · 모양 sh.ts = 한 바퀴 (초 · 처음 2) · 그릴 때 atT (sh, t) = 그 때 값으로 바꾼 모양 · 칸 사이 = 곧게 · 끝 → 처음 이어서 (필터 줄 js/stackfx.js CVL 과 같은 셈) */
const AKN = 48, akNum = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
function akClean(t, a, v) { const p = P[t]; if (!p || !Array.isArray(p.f) || !a || typeof a !== 'object') return null; const o = {};
  fOf({ t, v: v || {} }).forEach(q => { const k = q[0], x = a[k]; if (!x || !Array.isArray(x.v) || x.v.length !== AKN || typeof q[2] !== 'number') return; const v = x.v.map(z => akNum(z, -1e4, 1e4, 0)); if (v.some(z => z !== v[0])) o[k] = { v }; });
  return Object.keys(o).length ? o : null; }
function akAt(a, t) { const A = a.v, f = ((t - .5 / AKN) % 1 + 1) % 1 * AKN, j = Math.floor(f) % AKN; return A[j] + (A[(j + 1) % AKN] - A[j]) * (f - Math.floor(f)); }
const anim = sh => !!sh && Array.isArray(sh.steps) && sh.steps.some(st => st.on !== false && (st.ak || ndMv(st)));   // 🧩 내 모양 속 시간 카드도
const tsOf = sh => akNum(sh && sh.ts, .2, typeof ANIM_MAX === 'number' ? ANIM_MAX : 2, 2);
function atT(sh, t) { if (!anim(sh)) return sh; return Object.assign({}, sh, { steps: sh.steps.map(st => { const m = ndMv(st); if (!st.ak && !m) return st; const v = Object.assign({}, st.v); if (m) v._t = Math.round(t * 60) / 30; Object.keys(st.ak || {}).forEach(k => { v[k] = akAt(st.ak[k], t); }); return Object.assign({}, st, { v }); }) }); }
/* 〰 곡선 블록 길 하나 → 점 목록 [x, y, …] (베지어 = 촘촘히 · 닫힌 길 = 처음으로 돌아와요 · 숫자만) */
function crvFlat(q) { const A = Array.isArray(q && q.p) ? q.p.slice(0, 400) : [], o = [], N = v => +v || 0, bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }; if (!A.length) return o;
  const seg = (a, b) => { const ax = N(a.x), ay = N(a.y), bx = N(b.x), by = N(b.y), ox = a.ho ? N(a.ho.x) : ax, oy = a.ho ? N(a.ho.y) : ay, ix = b.hi ? N(b.hi.x) : bx, iy = b.hi ? N(b.hi.y) : by, k = ox !== ax || oy !== ay || ix !== bx || iy !== by ? Math.max(4, Math.min(24, Math.ceil(Math.hypot(bx - ax, by - ay) / 4))) : 1;
    for (let i = 1; i <= k; i++) { const t = i / k; o.push(bz(ax, ox, ix, bx, t), bz(ay, oy, iy, by, t)); } };
  o.push(N(A[0].x), N(A[0].y)); for (let i = 1; i < A.length; i++) seg(A[i - 1], A[i]); if (q.cl && A.length > 2) seg(A[A.length - 1], A[0]); return o; }
window.ShapeKit = { fOf, isNd, dotDec, dotEnc, dotGeo, DOT_M, crvFlat, AKN, akClean, akAt, anim, tsOf, atT, segsOf: (t, v) => { CAP = []; try { if (P[t].fn) P[t].fn(v); else P[t].op(() => 0, v); return CAP; } finally { CAP = null; } }, patData, pathPts, pitch: () => ({ x: PITCH.x, y: PITCH.y }), pcs, P, CATS, KITS, CTONE, CTX, kitOf, catOf, loopsMulti, memo, COMB, LSYS, REC, compile, loops, newStep, fixModes, fwd, back, dice, ring: ringPts };
})();
