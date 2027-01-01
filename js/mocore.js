/* 말랑달콤 다이어리 - js/mocore.js
   🎬 모션 계산 한 곳 (도련 12-24 '모션의 모든 것을 셰이더로') : 키프레임 · 길 · 내 움직임 · 나타날 때 · 사라질 때 → 한 순간 모습 (pose) · ✨ 알갱이 자리 · 🔀 모핑 마디 · 색 리본 · 곡선
   쓰는 부품 : shapekit
   - 모션 칸 (js/motion.js) 과 ⚡ 모션 재생기 (js/glmotion.js · 다이어리) 가 같은 셈을 써요 (두 벌 아님)
   - 지금 모션 = MoCore.cur (P = 모션 자료 · recLive · t = 모션 칸이 녹화 중일 때만) · 모션 칸 = 칸 상태 S · 재생기 = 그릴 때만 바꿨다가 되돌려요
   - 그리기 없음 (셈만) · 격리/모션_2177 그대로 (도련 12-26 필터 모션 부품 js/stackmo.js 가 써요) */
(function () {
'use strict';
const C = () => window.MoCore.cur;
const MPN = 16;   // 🔀 모핑 = 마디 사이 칸 수
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, RAD = Math.PI / 180;
const W = 512;                                   // 무대 = 512 × 512 (내보낼 때만 크기를 바꿔요)
function hash(a, b) { let t = (a * 374761393 + b * 668265263) | 0; t = Math.imul(t ^ (t >>> 13), 1274126177); t ^= t >>> 16; return (t >>> 0) / 4294967296; }
function hex2rgb(h) { h = (h || '#000').replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };
const rgba = (h, a) => { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
function rampAt(st, u) {
  if (!st || !st.length) return '#ffffff'; const s = st.slice().sort((a, b) => a.p - b.p);
  if (u <= s[0].p) return s[0].c;
  for (let i = 1; i < s.length; i++) if (u <= s[i].p) { const a = s[i - 1], b = s[i]; return mixHex(a.c, b.c, (u - a.p) / Math.max(1e-6, b.p - a.p)); }
  return s[s.length - 1].c;
}
function curveAt(a, u) { const n = a.length - 1, x = clamp(u, 0, 1) * n, i = Math.floor(x); return i >= n ? a[n] : lerp(a[i], a[i + 1], x - i); }
const EASE = {
  lin: t => t, inOut: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, out: t => 1 - (1 - t) ** 3, in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; },
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  step: t => t < 1 ? 0 : 1,
};
const KP = { x: '가로', y: '세로', s: '크기 %', r: '돌리기 °', o: '진하기 %', draw: '그려짐 %' };
const FKP = { gl: ['🌟 빛남 세기 %', 100, 0, 300], bl: ['🌫 흐림 px', 0, 0, 30], br: ['☀️ 밝기 %', 100, 0, 250], sa: ['🎨 채도 %', 100, 0, 300], hu: ['🌈 색 돌리기 °', 0, -180, 180], px: ['👾 칸 크기 px', 0, 0, 40] };   // 🎛 필터도 ◆ 키프레임 (모션레이어 '필터 & 글로우')
const SKP = { sn: ['개수', 1, 1, 60, 'n'], sw: ['퍼진 너비', 320, 0, 600, 'w'], sh: ['퍼진 높이', 220, 0, 600, 'h'], sp: ['박자 차이', 100, 0, 100, 'ph'] };   // 🎬 여러 개로 제각각 움직이기 (도련 12-25) = ◆ 키프레임도 · 처음 값은 L.scat
const FPS = typeof ANIM_FPS === 'number' ? ANIM_FPS : 15;   // 🎞 1초 = 15칸 고정 (도련 12-19 '모션 15장' · 예전 12 · 저장도 같은 장 수 · js/util.js ANIM_FPS · 빠르기 메뉴 없음)
const fr = () => 1 / FPS;
const MAXD = typeof ANIM_MAX === 'number' ? ANIM_MAX : 2, MIND = .2;   // ⏱ 모션 길이 = 2초까지 (도련 12-19 '움직이는 도안은 0초부터 2초까지만' · js/util.js ANIM_MAX)
const baseOf = (L, p) => p === 'draw' ? 100 : FKP[p] ? (L.flt && L.flt[p] != null ? L.flt[p] : FKP[p][1]) : SKP[p] ? (L.scat && L.scat[SKP[p][4]] != null ? L.scat[SKP[p][4]] : SKP[p][1]) : L[p];
const scMany = L => L.type !== 'fx' && !!L.scat && (L.scat.n > 1 || (L.keys.sn || []).some(k => k.v > 1));   // 여러 개인 때가 있나
function keyVal(L, p, t) {
  const K = L.keys[p]; if (!K || !K.length) return baseOf(L, p);
  if (t <= K[0].t) return K[0].v; const n = K.length; if (t >= K[n - 1].t) return K[n - 1].v;
  for (let i = 1; i < n; i++) if (t <= K[i].t) { const a = K[i - 1], c = K[i]; const u = (t - a.t) / Math.max(1e-6, c.t - a.t); return lerp(a.v, c.v, c.ec ? curveAt(c.ec, u) : (EASE[c.e] || EASE.inOut)(u)); }   // 🏃 오는 길 줄 (그린 대로)
  return baseOf(L, p);
}
function pathPrep(pa) { if (pa._c && pa._n === pa.pts.length && pa._x === pa.pts[0]) return; const p = pa.pts, c = [0]; for (let i = 2; i < p.length; i += 2) c.push(c[c.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); pa._c = c; pa._len = c[c.length - 1] || 1; pa._n = p.length; pa._x = p[0]; }
function pathAt(pa, q) {
  pathPrep(pa); const d = clamp(q, 0, 1) * pa._len, c = pa._c, p = pa.pts; let i = 1; while (i < c.length - 1 && c[i] < d) i++;
  const u = clamp((d - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]), 0, 1), x0 = p[i * 2 - 2], y0 = p[i * 2 - 1], x1 = p[i * 2], y1 = p[i * 2 + 1];
  return { x: lerp(x0, x1, u), y: lerp(y0, y1, u), a: Math.atan2(y1 - y0, x1 - x0) };
}
const MYN = 48, MYL = [['dx', '↔ 좌우', -200, 200, 0, '#8fd0ff'], ['dy', '↕ 위아래', -200, 200, 0, '#7fdcc0'], ['rot', '↻ 돌기', -360, 360, 0, '#ffe27a'], ['sc', '🔍 크기', 30, 200, 100, '#ff9bb9'], ['sq', '🍮 말랑', -40, 40, 0, '#c9a8ff'], ['fp', '🃏 뒤집기', -100, 100, 100, '#ffb36b']];
function myAt2(a, u) { const f = frac(u) * a.length, i = Math.floor(f) % a.length; return a[i] + (a[(i + 1) % a.length] - a[i]) * (f - Math.floor(f)); }   // 0~1 한 바퀴 줄 (끝 → 처음 이어서)
function myAt(a, t) { const D = C().P.dur, f = (((t % D) + D) % D) / D * MYN, i = Math.floor(f) % MYN, u = f - Math.floor(f); return a[i] + (a[(i + 1) % MYN] - a[i]) * u; }
const IOL = [['s', '🔍 크기 %', 0, 160, 100, '#ff9bb9'], ['o', '👻 진하기 %', 0, 100, 100, '#c9a8ff'], ['x', '↔ 좌우', -200, 200, 0, '#8fd0ff'], ['y', '↕ 위아래', -200, 200, 0, '#7fdcc0'], ['r', '↻ 돌기', -360, 360, 0, '#ffe27a'], ['dr', '✍️ 그려짐 %', 0, 100, 100, '#ffb36b']];
function pose(L, t) {
  const D = C().P.dur, P = { t, x: keyVal(L, 'x', t), y: keyVal(L, 'y', t), s: keyVal(L, 's', t) / 100, r: keyVal(L, 'r', t), o: keyVal(L, 'o', t) / 100, dr: keyVal(L, 'draw', t) / 100, sx: L.ax || 1, sy: L.ay || 1 };   // 🕹 ax · ay = 쇠사슬 끈 크기 (가로 · 세로 따로 · 조절 틀 · 12-20)
  for (const p in FKP) P[p] = keyVal(L, p, t);
  const my = L.my; if (my) { const lv = C().recLive && C().recLive.L === L && Math.abs(t - C().t) < 1.5 / FPS ? C().recLive.v : null, g = k => lv && k in lv ? lv[k] : myAt(my[k], t);   // 녹화 중 = 손 위치 그대로 (흔들림 없이 · 무대는 1초 FPS 장으로 끊은 t 로 그려서 지금 t 와 한 장 안이면 같은 순간으로 · 12-24)
    P.x += g('dx'); P.y += g('dy'); P.r += g('rot'); P.s *= g('sc') / 100; const q = g('sq') / 100; P.sx *= (1 + q) * g('fp') / 100; P.sy *= 1 - q; }   // 🎬 내 움직임
  const io = (q, u) => { const a = k => q[k] ? curveAt(q[k], u) : 0; P.s *= a('s') / 100; P.o *= a('o') / 100; P.x += a('x'); P.y += a('y'); P.r += a('r'); P.dr *= a('dr') / 100; };
  const ei = L.move.ein, eo = L.move.eout;
  if (ei) { const u = (t - L.t0) / Math.max(.01, ei.d); if (u < 1) io(ei, clamp(u, 0, 1)); }          // 나타날 때 줄 (처음 → 끝)
  if (eo) { const u = 1 - (L.t1 - t) / Math.max(.01, eo.d); if (u > 0) io(eo, clamp(u, 0, 1)); }      // 사라질 때 줄 (사라지기 시작 → 끝)
  return P;
}
function mpAt(L, t) {   // 그 순간 = 어느 마디 사이 몇 칸
  const M = L.mp, N = M.nodes, Q = M.back === 'loop' || N.length < 3 ? N : N.concat(N.slice(1, -1).reverse()), segs = Q.length, D = C().P.dur, f = frac(t / D) * segs, i = Math.floor(f) % segs, w = f - Math.floor(f), hd = clamp(M.hold || 0, 0, .9);
  let u = w < hd ? 0 : (w - hd) / (1 - hd); u = M.ease === 'lin' ? u : M.ease === 'pop' ? (u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 6) : 1) : (1 - Math.cos(Math.PI * u)) / 2;
  const k = clamp(Math.round(clamp(u, 0, 1.2) * MPN), 0, MPN); return [Q[i], Q[(i + 1) % segs], k];
}
const FLYC = new WeakMap();
function flyPa(F) { let p = FLYC.get(F.fly); if (!p) { p = { pts: F.fly }; FLYC.set(F.fly, p); } return p; }
function heartPt(t) { return [16 * Math.sin(t) ** 3 / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - .2]; }
function fxParticles(L, t, cap = 1800) {
  const F = L.fx, D = C().P.dur, loop = C().P.loop, out = [], a = L.t0, b = L.t1, rnd = F.rand / 100;
  const maxLife = F.life * (1 + rnd * .5) + .01, cyc = loop ? Math.ceil(maxLife / D) + 1 : 1, n = F.rate > 0 ? Math.floor((b - a) * F.rate + 1e-6) : 0;
  const Pnow = F.world ? null : pose(L, t), cells = F.emit === 'paint' && F.paint.length ? F.paint : null, fly = F.fly && F.fly.length >= 4 ? flyPa(F) : null;
  const add = (k, bk) => {
    const age = t - bk; if (age < 0 || age > maxLife || out.length >= cap) return;
    const sd = F.seed * 7919 + k * 131, r = i => hash(sd, i);
    const life = F.life * (1 + (r(1) - .5) * rnd); if (age > life) return; const u = age / life;
    let ox = 0, oy = 0; const e = F.esz, an = r(3) * TAU;
    if (cells) { const ci = Math.floor(r(2) * cells.length / 2) * 2; ox = (cells[ci] + r(3) - .5) * 8; oy = (cells[ci + 1] + r(10) - .5) * 8; }   // 🖌 칠한 칸 중 하나에서
    else switch (F.emit) { case 'line': ox = (r(2) * 2 - 1) * e; break; case 'circle': { const rr = e * Math.sqrt(r(2)); ox = Math.cos(an) * rr; oy = Math.sin(an) * rr; break; }
      case 'ring': ox = Math.cos(an) * e; oy = Math.sin(an) * e; break; case 'box': ox = (r(2) * 2 - 1) * e; oy = (r(3) * 2 - 1) * e; break;
      case 'heart': { const q = heartPt(an); ox = q[0] * e; oy = q[1] * e; break; } }
    let dir = F.dir * RAD; if (F.out) dir = (ox === 0 && oy === 0) ? r(9) * TAU : Math.atan2(oy, ox);
    dir += (r(4) - .5) * F.spread * RAD; const spd = F.spd * (1 + (r(5) - .5) * rnd), vx = Math.cos(dir) * spd, vy = Math.sin(dir) * spd, k2 = F.drag;
    const pos = ag => {   // 이 알갱이가 ag 초 살았을 때 자리 (🏃 얼마나 갔나 = 시간 대신 곡선)
      const uu = clamp(ag / life, 0, 1), ae = curveAt(F.cd, uu) * life; let px, py;
      if (fly) { const q = pathAt(fly, curveAt(F.cd, uu)), w = (r(4) - .5) * F.flyW; px = ox + q.x - F.fly[0] - Math.sin(q.a) * w; py = oy + q.y - F.fly[1] + Math.cos(q.a) * w; }   // 〰 날아갈 길
      else { const f = k2 > .001 ? (1 - Math.exp(-k2 * ae)) / k2 : ae, g = k2 > .001 ? (ae - f) / k2 : .5 * ae * ae; px = ox + vx * f + F.gx * g; py = oy + vy * f + F.gy * g; }
      if (F.swirl) { const q = F.swirl * ae * RAD, c = Math.cos(q), s2 = Math.sin(q); [px, py] = [px * c - py * s2, px * s2 + py * c]; }
      if (F.wob) { const w = F.wob * Math.sin(TAU * F.wobf * ag + r(6) * TAU); px += -Math.sin(dir) * w; py += Math.cos(dir) * w; }
      if (F.att) { const m = 1 - Math.exp(-F.att * ae); px = lerp(px, F.ax, m); py = lerp(py, F.ay, m); }
      return [px, py * F.flat];   // 눕히기 = 위아래를 납작하게
    };
    const [px, py] = pos(age), [qx, qy] = pos(Math.min(life, age + .02));
    let rot = F.spin * age * (r(6) < .5 ? -1 : 1) + (F.spin ? r(8) * 360 : 0);
    if (F.align) rot += Math.atan2(qy - py, qx - px) / RAD;
    let al = curveAt(F.ca, u); if (F.tw) al *= 1 - F.tw / 100 * (.5 + .5 * Math.sin(TAU * (age * 3 + r(8))));
    const P = Pnow || pose(L, loop ? ((bk % D) + D) % D : bk), cs = Math.cos(P.r * RAD), sn = Math.sin(P.r * RAD), W2 = (x, y) => [P.x + (x * cs - y * sn) * P.s, P.y + (x * sn + y * cs) * P.s];
    const [X, Y] = W2(px, py), o = { x: X, y: Y, z: F.sz * curveAt(F.cs, u) * (1 + (r(7) - .5) * rnd * .8) * P.s, r: rot + P.r, a: al, u, c: rampAt(F.cols, u), h: r(11) };
    if (F.trail > 0) { o.tr = []; for (let j = 1; j <= 6; j++) { const ag = age - F.trail * j / 6; if (ag < 0) break; o.tr.push(W2(...pos(ag))); } }   // ✴️ 지나온 꼬리
    out.push(o);
  };
  for (let c = 0; c < cyc; c++) { const off = c * D; for (let k = 0; k < n; k++) add(k, a + k / F.rate - off); for (let j = 0; j < F.burst; j++) add(100000 + j, a - off); }
  return out;
}
const frac = v => v - Math.floor(v);
// 🔀 모핑 마디 = 💠 모양 차례 → 거리 셈 (js/shapekit.js) · 색 섞기
const MPF = new Map();
function mpField(sh) { const key = JSON.stringify(sh); if (MPF.has(key)) return MPF.get(key); const K = window.ShapeKit; let F = K && K.compile(sh.steps); if (F) { const sx = sh.sx != null ? sh.sx : 1, sy = sh.sy != null ? sh.sy : 1, a = (sh.r || 0) * RAD, c = Math.cos(a), n = Math.sin(a), F0 = F; F = (x, y) => F0((x * c + y * n) / sx, (-x * n + y * c) / sy) * Math.min(sx, sy); } MPF.set(key, F || (() => 1e3)); if (MPF.size > 40) MPF.delete(MPF.keys().next().value); return MPF.get(key); }
const mpHex = h => { const n = parseInt((h || '#ff8fc2').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mpMix = (a, b, u) => { const A = mpHex(a), B = mpHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
const mpDark = h => { const n = parseInt(String(h || '#888888').slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };   // 💠 모양 '진하게' 와 같은 셈
window.MoCore = { cur: { P: null }, clamp, lerp, TAU, RAD, W, hash, hex2rgb, rgb2hex, mixHex, rgba, rampAt, curveAt, EASE, KP, FKP, SKP, scMany, FPS, fr, MAXD, MIND, baseOf, keyVal, pathPrep, pathAt, MYN, MYL, myAt2, myAt, IOL, pose, flyPa, heartPt, fxParticles, frac, mpAt, MPN, mpField, mpMix, mpDark };
})();
