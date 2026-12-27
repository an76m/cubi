/* 말랑달콤 다이어리 - js/stackmo.js
   🎬 필터 모션 부품 엮기 (도련 12-26 '필터 부품이 예전 모션 기능과 다르면 기능부터 같게 · 격리 된 모션 코드를 그대로 가져다 써서') : 쌓은 차례 (js/stackfx.js · mo: 1 부품) → 예전 모션 층 (js/mocore.js 계산 · js/glmotion.js 셰이더 그대로) → 그 순간 그림
   - 층 하나 = 새 층 부품 (내 그림 · 알갱이 · 도트 · 그라데이션 판 · 모양 레이어 …) + 그 밑 다듬기 부품들 · 모션의 층 차례 그대로 = 움직임 → 겉에 입히기 (리본 · 무늬 · 빛 · 휘기) → 테두리 → 그림자 · 빛남 → 도트 칸 → 색 다듬기 → 섞기
   - 셰이더 하나로 엮는 예전 부품 (js/stackfx.js c) 이 사이에 있으면 = 그 토막만 EnvFx 로 한 장 그려 다음 토막에 넘겨요
   - 무대 = 종이 폭 512 px · 종이 가운데 = (256, 256) · 시간 = 초 */
(function () {
'use strict';
const dOf = s => window.StackFx.dOf(s), N48 = 48, MIXK = ['source-atop', 'overlay', 'screen', 'lighter', 'multiply', 'soft-light'], BMK = { 0: 'source-over', 1: 'destination-over', 3: 'multiply', 6: 'max', 7: 'overlay', 8: 'destination-out' };
const on = st => st.L.filter((s, i) => s.on !== false && dOf(s) && !(st.upto != null && i > st.upto)), isNew = s => window.StackFx.isNew(dOf(s), s.t);
/* 🎞 타임라인은 양쪽 다 돼요 : 끝없는 모양 무늬 (가져오기) 를 흘려보내고 예전 부품으로 다듬을 때 = 셰이더 하나로 (불꽃) · 그 밖 = 모션 */
function isMo(s, i, A) { const d = dOf(s); if (!d.mo || s.t === 'my') return false; if (s.t !== 'tl') return true; const p = A[i - 1], q = A[i + 1]; return !(p && p.t === 'lay' && q && !isNew(q) && !dOf(q).mo); }
const use = st => { const A = st && st.L ? on(st) : []; return A.some((s, i) => s.t === 'my' || isMo(s, i, A)); };
const bad = st => on(st).some(s => dOf(s).rs) ? '🔗 다른 층 쓰기 부품은 모션 부품 · 내 부품과 같이 못 써요' : on(st).filter(s => s.t === 'my').map(s => window.NodeFx.bad(s.nd)).find(Boolean) || '';
const flat = a => !Array.isArray(a) || a.every(v => v === a[0]);
function moves(st) { return on(st).some(s => { const v = s.v, d = dOf(s); if (Object.keys(s.at || {}).length) return true; if (!d.mo) return !!d.tm; if (s.t === 'my') return window.NodeFx.moves(s.nd);
  if (s.t === 'tl') return ['dx', 'dy', 'rot', 'sc', 'sq', 'fp'].some(k => v[k] && !flat(v[k])); if (s.t === 'rib') return +v.n !== 0 || !flat(v.op) || !!v.wv; if (s.t === 'sprk') return +v.f !== 0 || !flat(v.op); if (s.t === 'wob') return !!v.pr && (+v.n !== 0 || +v.st > 0); if (s.t === 'gbox') return +v.n !== 0 && +v.k === 0; return ['swarm', 'ein', 'drawon'].includes(s.t); }); }
const weight = st => Math.min(1, on(st).reduce((n, s) => n + ({ swarm: .1, glw: .07, shad: .05, scat: .05, rib: .04, sprk: .04, spot: .03, outl: .05, my: .05 }[s.t] || .02), .03));
/* ---- 값 · 줄 ---- */
const du = (s, sec) => Math.min(sec, s.du != null ? +s.du : 2), lp = (a, u) => { const f = Math.max(0, Math.min(.99999, u)) * N48, i = Math.floor(f); return a[i] + (a[(i + 1) % N48] - a[i]) * (f - i); };
const val = (s, k, t, sec) => { const a = s.at && s.at[k]; if (!a || !Array.isArray(a.v)) return +s.v[k]; const T = du(s, sec) || 1e-6; return lp(a.v, t / T); };
const row = (s, k, z, sec) => { const a = s.v[k]; if (!a) return Array(N48).fill(z); const T = du(s, sec); if (Math.abs(T - sec) < .011) return a; if (T < .02) return Array(N48).fill(a[0]); return Array.from({ length: N48 }, (_, i) => { const u = i / N48 * sec / T; return u < 1 ? lp(a, u) : a[N48 - 1]; }); };   // ⏱ 이 부품 시간이 한 바퀴보다 짧으면 = 끝 모습으로 기다려요
const cols = s => (s.gc || [[0, '#ffffff'], [1, '#ffffff']]).map(c => ({ p: c[0], c: c[1] }));
const tileOf = w => { const S = window.StackFx.SPR, F = (S[+w] || S[0])[1]; return F.map(([W, pal, t]) => ({ w: W, h: t.length / W, d: [...t].map(c => { const k = 'abcdefghijklmnop'.indexOf(c); return k < 0 ? '' : pal[k]; }) })); };
const TILE = new Map(), tiles = w => TILE.get(+w) || (TILE.set(+w, tileOf(w)), TILE.get(+w));
/* ✏️ 종이에 그은 길 (필터 칸 s) → 무대 px · 점이 적으면 부드럽게 (js/padpaint.js ppSmooth 와 같은 줄) */
function pathOf(s, F) { let P = Array.isArray(s.pp) && s.pp.length > 1 ? s.pp : null; if (!P) return null;
  if (P.length <= 30) { const K = P.length, at = i => P[Math.max(0, Math.min(K - 1, i))], o = []; for (let i = 0; i < K - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 12; j++) { const t = j / 12, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(m => .5 * (2 * b[m] + (-a[m] + c[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (-a[m] + 3 * b[m] - 3 * c[m] + d[m]) * t3))); } } o.push(P[K - 1]); P = o; }
  const p = []; P.forEach(q => { const a = F.s2w(q); p.push(a[0], a[1]); }); return p; }
const DR = { lin: 'lin', soft: 'inOut' };
/* ---- 층 만들기 ---- */
function base(sec) { return { t0: 0, t1: sec, vis: true, x: 256, y: 256, s: 100, r: 0, o: 100, keys: {}, my: null, move: { ein: null, eout: null }, clip: false, flt: {}, scat: null, look: { blend: 'source-over', outline: { on: false }, shadow: { on: false }, glow: { on: false }, fx: [] } }; }
function fxLayer(s, sec, F, own, shp) {   // own() = 내 그림 칸 · shp() = 가져온 💠 모양 층
    // 🎆 알갱이 무리 = 모션 알갱이 층 그대로
  const v = s.v, e = +v.e, L = base(sec), C = window.MoCore; L.type = 'fx'; L.x = +v.x; L.y = +v.y; L.t0 = Math.min(+v.t0, sec); L.t1 = Math.min(+v.t1, sec); const pa = e >= 6 && e < 9 ? pathOf(s, F) : null;
  L.fx = { shape: +v.w === 14 ? 'layer' : +v.w > 8 ? 'soft' : 'spr', soft: +v.w - 9, srcL: +v.w === 14 ? shp() : null, fr: +v.fr, fm: +v.fm, src: '', frames: tiles(+v.w > 8 ? 0 : v.w), fcyc: +v.fc, tint: !!+v.ti, emit: ['point', 'line', 'circle', 'ring', 'box', 'heart', 'point', 'box', 'paint', 'paint'][e] || 'point', esz: +v.z, out: !!+v.ot, paint: [], fly: null, flyW: +v.fw, flat: +v.fl, trail: +v.tl, trailK: +v.tk ? 'line' : 'dot', rate: +v.n, burst: +v.b, life: +v.l, spd: +v.v, dir: +v.a, spread: +v.p, gx: +v.gx, gy: +v.gy, drag: +v.dg, swirl: +v.sw, wob: +v.j, wobf: +v.jf, spin: +v.sp, align: !!+v.al, att: +v.at, ax: +v.ax, ay: +v.ay, sz: +v.r, rand: +v.q, tw: +v.tw, world: true, seed: +v.sd || 7, cs: v.cs, ca: v.ca, cd: v.cd, cols: cols(s) };
  if (pa && e === 6) { const o = { pts: pa }, dx = [], dy = [], T = Math.max(1e-3, L.t1 - L.t0); for (let i = 0; i < N48; i++) { const u = Math.max(0, Math.min(1, (i / N48 * sec - L.t0) / T)), q = C.pathAt(o, +v.pe ? C.EASE.inOut(u) : u); dx.push(q.x - L.x); dy.push(q.y - L.y); } const z = c => Array(N48).fill(c); L.my = { dx, dy, rot: z(0), sc: z(100), sq: z(0), fp: z(100) }; }
  if (pa && (e === 7 || e === 8)) L.fx.fly = pa.map((q, i) => q - (i % 2 ? L.y : L.x));
  if (e === 8) { const K = new Set(); (s.pn || []).forEach(p => K.add(Math.floor((p[0] - L.x) / 8) + ',' + Math.floor((p[1] - L.y) / 8))); [...K].forEach(k => { const [a, b] = k.split(',').map(Number); L.fx.paint.push(a, b); }); if (!L.fx.paint.length) L.fx.emit = 'point'; }
  if (e === 9) { L.x = L.y = 256; L.fx.paint = own(); if (!L.fx.paint.length) L.fx.emit = 'point'; }   // 내 그림 안 = 그려진 칸 아무 데서나
  return L; }
function mods(L, A, t, sec, F) {   // 다듬기 부품들 → 층 값 (모션 이름 그대로)
  const C = window.MoCore, z = c => Array(N48).fill(c), lk = L.look; let ox = 0, oy = 0; const add = (a, b) => a.map((q, i) => q + b[i]), mult = (a, b) => a.map((q, i) => q * b[i] / 100);
  A.forEach(s => { const v = s.v, V = k => val(s, k, t, sec); switch (s.t) {
    case 'tl': { const m = { dx: row(s, 'dx', 0, sec), dy: row(s, 'dy', 0, sec), rot: row(s, 'rot', 0, sec), sc: row(s, 'sc', 100, sec), sq: row(s, 'sq', 0, sec), fp: row(s, 'fp', 100, sec) }; L.my = L.my ? { dx: add(L.my.dx, m.dx), dy: add(L.my.dy, m.dy), rot: add(L.my.rot, m.rot), sc: mult(L.my.sc, m.sc), sq: add(L.my.sq, m.sq), fp: mult(L.my.fp, m.fp) } : m; if (+v.ox || +v.oy) { ox = +v.ox; oy = +v.oy; } break; }
    case 'ein': { const q = { d: +v.d, s: v.s.map(a => a * 160), o: v.o.map(a => a * 100), dr: v.dr.map(a => a * 100), x: v.x.map(a => (a - .5) * 400), y: v.y.map(a => (a - .5) * 400), r: v.r.map(a => (a - .5) * 720) }; L.move[+v.k ? 'eout' : 'ein'] = q; break; }
    case 'scat': L.scat = { n: +v.n, w: +v.w, h: +v.h, s0: +v.s0, s1: +v.s1, rot: +v.ro, seed: +v.sd, ph: +v.ph }; if (L.scat.n < 2) L.scat = null; break;
    case 'drawon': { const T = du(s, sec) || .01, e = +v.e ? 'lin' : 'inOut'; L.keys.draw = [{ t: 0, v: 0, e }, { t: T, v: 100, e }]; const pa = pathOf(s, F), rel = p => p.map((q, i) => q - (i % 2 ? L.y : L.x)); if (pa) { const k = { p: rel(pa), w: +v.w, c: v.c, f: '', z: false, ln: true }; if (+v.k) L.pen = [k]; else { L.mask = [Object.assign({}, k, { c: '#ffffff' })]; } } break; }
    case 'outl': if (V('w') > 0) lk.outline = { on: true, w: V('w'), c: v.c }; break;
    case 'shad': lk.shadow = { on: true, x: V('x'), y: V('y'), b: V('b'), c: v.c, a: V('k') }; break;
    case 'glw': lk.glow = { on: true, b: V('b'), c: v.c, a: V('k'), add: !!+v.ad }; break;
    case 'rib': lk.fx.push({ k: 'my', a: V('al'), mode: MIXK[+v.m] || MIXK[0], tile: null, lay: 'grid', ts: 20, cnt: 24, seed: 3, cm: 'rib', cols: cols(s), bw: V('w'), hard: !!+v.hd, one: !!+v.k, pos: V('p'), ang: V('a'), n: Math.round(+v.n), op: v.op, edge: V('eg'), bl: V('bl'), wv: v.wv ? { k: 'warp', dir: 'y', prof: v.wv.map(q => q / 100), amp: V('wa'), rep: +v.wr, n: 1, steps: 0, jit: false, on: true } : null, lt: null }); break;
    case 'sprk': lk.fx.push({ k: 'my', a: V('al'), mode: MIXK[+v.m] || MIXK[0], tile: tiles(v.w)[0], lay: +v.k ? 'grid' : 'scatter', ts: V('z'), cnt: +v.n, seed: +v.sd, cm: 'own', cols: [{ p: 0, c: '#ffffff' }], bw: 120, hard: false, one: false, pos: .5, ang: +v.a, n: Math.round(+v.f), op: v.op, edge: 0, bl: 0, wv: null, lt: null }); break;
    case 'spot': lk.fx.push({ k: 'my', a: V('al'), mode: 'source-atop', tile: null, lay: 'grid', ts: 20, cnt: 24, seed: 3, cm: 'off', cols: [{ p: 0, c: '#ffffff' }], bw: 120, hard: false, one: false, pos: .5, ang: 0, n: 0, op: [1, 1], edge: 0, bl: 0, wv: null, lt: { on: true, x: V('x'), y: V('y'), r: V('r'), soft: V('sf'), c: v.c, sx: V('sx'), rot: V('ro'), pth: null } }); break;
    case 'wob': if (v.pr) lk.fx.push({ k: 'warp', dir: +v.w ? 'y' : 'x', prof: v.pr.map(q => q / 100), amp: V('a'), rep: +v.r, n: Math.round(+v.n), steps: +v.st, jit: !!+v.j }); break;
    case 'clipm': L.clip = true; break;
    case 'tune': L.flt = { br: V('br'), sa: V('sa'), hu: V('hu'), bl: V('bf'), px: V('px') }; break; } });
  if ((ox || oy) && L.type !== 'fx') { L.x += ox; L.y += oy; const m = p => p.map((q, i) => q - (i % 2 ? oy : ox)); if (L.cv) { const b = q => ({ x0: q.x0 - ox, y0: q.y0 - oy, x1: q.x1 - ox, y1: q.y1 - oy }); L.cv = Object.assign({}, L.cv, { b: b(L.cv.b), q: b(L.cv.q) }); } if (L.vec) L.vec = { seq: true, strokes: L.vec.strokes.map(q => Object.assign({}, q, { p: m(q.p) })) }; ['mask', 'pen'].forEach(k => { if (L[k]) L[k] = L[k].map(q => Object.assign({}, q, { p: m(q.p) })); }); }
}
/* ---- 그림 (캔버스) 층 ---- */
const BB = new WeakMap();
function inkBox(cv, key) { const o = BB.get(cv); if (o && key != null && o.key === key) return o.b; const k = Math.min(1, 400 / Math.max(cv.width, cv.height)), w = Math.max(1, Math.round(cv.width * k)), h = Math.max(1, Math.round(cv.height * k)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > e) e = i; if (y < b) b = y; if (y > f) f = y; } const B = e < 0 ? null : [a / w, b / h, (e + 1) / w, (f + 1) / h]; BB.set(cv, { key, b: B }); return B; }   // 그려진 곳 (0 ~ 1)
const CL = new WeakMap();
function cellsOf(cv, tr, F, same) { const o = CL.get(cv); if (o && same) return o; const a = F.p2w([tr[0], tr[1]]), k = tr[2] / cv.width * F.k / 8, w = Math.max(1, Math.round(cv.width * k)), h = Math.max(1, Math.round(cv.height * k)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 127) L.push(Math.round((a[0] - 256) / 8) + i, Math.round((a[1] - 256) / 8) + j); CL.set(cv, L); return L; }   // 내 그림이 그려진 8 px 칸
/* tr = 그림이 놓인 종이 자리 [x, y, w, h] · ink = 그려진 곳 (종이 px) */
function cvLayer(cv, tr, ink, sec, F, same) { const L = base(sec), a = F.p2w([tr[0], tr[1]]), b = F.p2w([tr[0] + tr[2], tr[1] + tr[3]]), i0 = ink ? F.p2w([ink[0], ink[1]]) : a, i1 = ink ? F.p2w([ink[2], ink[3]]) : b, x = (i0[0] + i1[0]) / 2, y = (i0[1] + i1[1]) / 2;
  L.type = 'cv'; L.x = x; L.y = y; L.cv = { cv, same: !!same, b: { x0: i0[0] - x, y0: i0[1] - y, x1: i1[0] - x, y1: i1[1] - y }, q: { x0: a[0] - x, y0: a[1] - y, x1: b[0] - x, y1: b[1] - y } }; return L; }
function vecLayer(ln, sec, F) { const L = base(sec); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const S = ln.map(q => { const p = []; for (let i = 0; i + 1 < q.p.length; i += 2) { const w = F.p2w([q.p[i], q.p[i + 1]]), m = q.w * F.k / 2; p.push(w[0], w[1]); a = Math.min(a, w[0] - m); b = Math.min(b, w[1] - m); c = Math.max(c, w[0] + m); d = Math.max(d, w[1] + m); } return { p, w: q.w * F.k, c: q.c, f: q.f, z: q.z, o: q.o, ln: true }; });
  const x = (a + c) / 2, y = (b + d) / 2; L.type = 'vector'; L.x = x; L.y = y; L.vec = { seq: true, strokes: S.map(q => { q.p = q.p.map((v, i) => v - (i % 2 ? y : x)); return q; }) }; return L; }
let SG = null; const PO = [];
const pool = (i, w, h) => { const c = PO[i] || (PO[i] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else c.getContext('2d').clearRect(0, 0, w, h); return c; };
/* ---- 그 순간 그림 : src 내 그림 · o = EnvFx.run 값 (tr 그림 자리 · vr 보일 곳 · W · H · box · page · t 0 ~ 1 · st · g2 …) → 캔버스 (W × H) ---- */
function run(src, o, W, H) {
  const G = window.GlMotion; if (!G || !G.ok()) return null; const st = window.StackFx.clean(o.st), sec = window.StackFx.secOf(st), t = Math.min((o.t || 0) % 1.00001, .99999) * sec, pg = o.pg || (o.page && o.page[2] > 0 ? o.page : o.tr);
  const pk = 512 / pg[2], cx = pg[0] + pg[2] / 2, cy = pg[1] + pg[3] / 2, bx = o.box, bw = bx.w || o.tr[2], q = Math.max(bx.h, bw, 1) / 400;
  const F = { k: pk, p2w: p => [(p[0] - cx) * pk + 256, (p[1] - cy) * pk + 256] }; F.s2w = a => F.p2w([bx.x + (a[0] - .5) / .0015 * q, bx.y - bx.h / 2 + (a[1] - .42) / .0015 * q]);
  const kv = W / o.vr[2] / pk, view = [kv, (cx - o.vr[0]) * W / o.vr[2] - 256 * kv, (cy - o.vr[1]) * H / o.vr[3] - 256 * kv];
  const A = on(st), GR = [{ s: null, m: [] }]; A.forEach((s, i) => { if (isNew(s)) GR.push({ s, m: [] }); else GR[GR.length - 1].m.push([s, isMo(s, i, A)]); });
  const srcInk = [bx.x - bw / 2, bx.y - bx.h, bx.x + bw / 2, bx.y], pm = Math.max(pg[2], pg[3]), pz = Math.max(Math.min(1, 1000 / pm), A.some(s => s.t === 'my') ? Math.min(2048 / pm, W / o.vr[2]) : 0), pw = Math.max(1, Math.round(pg[2] * pz)), ph = Math.max(1, Math.round(pg[3] * pz)), P = { dur: sec, loop: true, layers: [] }; let pi = 0, up = !(o.same || o.keep);
  const snap = LL => { const c = pool(pi++, pw, ph), k = pw / pg[2] / pk, r = G.scene({ dur: sec, loop: true, layers: LL }, t, pw, ph, k, pw / 2 - 256 * k, ph / 2 - 256 * k); c.getContext('2d').drawImage(r, 0, 0); return c; };   // 여기까지 = 종이 크기 한 장
  const inkOf = c => { const b = inkBox(c); return b ? [pg[0] + b[0] * pg[2], pg[1] + b[1] * pg[3], pg[0] + b[2] * pg[2], pg[1] + b[3] * pg[3]] : null; };
  const shader = (cv, tr, parts) => { if (!SG) SG = EnvFx.make(); if (!SG) return null; const s2 = { v: 1, L: parts.map(x => Object.assign({}, x)) }; if (st.ly) s2.ly = st.ly; const k = window.StackFx.reg(s2); if (!k) return null; const r = EnvFx.run(cv, Object.assign({}, o, { k, st: s2, tr, vr: pg, W: pw, H: ph, at0: null, keep: false, same: false }), SG); if (!r) return null; const c = pool(pi++, pw, ph); c.getContext('2d').drawImage(r, 0, 0); return c; };   // 예전 부품 토막 = 셰이더 하나로 한 장
  /* 🧩 내 부품 토막 (이어진 것끼리 한 번에) = 노드로 만든 셰이더 (js/nodefx.js) · 아래 층 = 이 필터에서 위에 쌓은 층들 */
  const node = (cv, tr, parts) => { const un = parts.some(s => window.NodeFx.uses(s.nd, 'under')) && P.layers.length ? snap(P.layers) : null, r = window.NodeFx.run(cv, tr, parts.map(s => ({ nd: s.nd, v: Object.fromEntries(Object.keys(s.v).map(k => [k, val(s, k, t, sec)])) })), { pg, W: pw, H: ph, box: bx, t, un, same: cv === src && !!(o.same || o.keep) }); if (!r) return null; const c = pool(pi++, pw, ph); c.getContext('2d').drawImage(r, 0, 0, pw, ph); return c; };
  const single = (cv, tr, parts) => { let c = null; for (let i = 0; i < parts.length;) { const my = parts[i].t === 'my'; let j = i + 1; while (j < parts.length && (parts[j].t === 'my') === my) j++; c = (my ? node : shader)(c || cv, c ? pg : tr, parts.slice(i, j)); if (!c) return null; i = j; } return c; };
  GR.forEach((g, gi) => {
    const s = g.s, needLn = st.ln && st.ln.length && g.m.some(([m]) => (m.t === 'drawon' && !+m.v.k && !m.pp) || (m.t === 'ein' && !flat(m.v.dr))) && !g.m.some(([m, mo]) => !mo); let L = null, runs = [];
    g.m.forEach(([m, mo]) => { const e = runs[runs.length - 1]; if (e && e.mo === mo) e.a.push(m); else runs.push({ mo, a: [m] }); });
    if (!s || s.t === 'orig') { L = needLn ? vecLayer(st.ln, sec, F) : cvLayer(src, o.tr, srcInk, sec, F, !up); up = false; }
    else if (s.t === 'swarm') L = fxLayer(s, sec, F, () => cellsOf(src, o.tr, F, !!(o.same || o.keep)), () => { if (!o.g2) return null; const b = inkBox(o.g2, o.g2k || ''), T = o.g2tr; return b ? cvLayer(o.g2, T, [T[0] + b[0] * T[2], T[1] + b[1] * T[3], T[0] + b[2] * T[2], T[1] + b[3] * T[3]], sec, F, true) : null; });
    else if (s.t === 'dot') { L = base(sec); L.type = 'pixel'; L.px = tiles(s.v.w)[0]; L.s = +s.v.s; L.x = +s.v.x; L.y = +s.v.y; }
    else if (s.t === 'gbox') { L = base(sec); L.type = 'grad'; L.x = +s.v.x; L.y = +s.v.y; L.gr = { kind: +s.v.k ? 'radial' : 'linear', cols: cols(s), ang: +s.v.a, n: Math.round(+s.v.n), w: +s.v.w, h: +s.v.h, r: +s.v.r }; }
    else if (s.t === 'lay' && o.g2 && (!runs.length || runs[0].mo)) { const b = inkBox(o.g2, o.g2k || ''), T = o.g2tr; L = cvLayer(o.g2, T, b ? [T[0] + b[0] * T[2], T[1] + b[1] * T[3], T[0] + b[2] * T[2], T[1] + b[3] * T[3]] : null, sec, F, false); }
    else { const first = runs.length && !runs[0].mo ? runs.shift().a : [], c = single(src, o.tr, [Object.assign({}, s, { op: null, bm: 0 }), ...first]); if (!c) return;   /* 진하기 · 섞는 법은 아래에서 한 번만 */ L = cvLayer(c, pg, inkOf(c), sec, F, false); }
    runs.forEach((r, ri) => { if (r.mo) { mods(L, r.a, t, sec, F); if (ri < runs.length - 1) { const c = snap([L]); L = cvLayer(c, pg, inkOf(c), sec, F, false); } }
      else { let c = null; if (L.type === 'cv' && !L._d) c = single(L.cv.cv, L.cv.cv === src ? o.tr : L.cv.cv === o.g2 ? o.g2tr : pg, r.a); else { const e = snap([L]); c = single(e, pg, r.a); } if (c) L = cvLayer(c, pg, inkOf(c), sec, F, false); } });
    L.o = 100 * (s && s.op != null ? s.op : 1); if (s && s.bm) L.look.blend = BMK[s.bm] || 'source-over'; P.layers.push(L); });
  return G.scene(P, t, W, H, ...view);
}
window.StackMo = { use, bad, moves, weight, run, isMo };
})();
