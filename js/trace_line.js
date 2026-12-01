/* ✒️ 선 그리기 트레이싱 = 선은 펜으로 그린 선처럼 (가운데 점 + 원본 굵기) · 면은 따로 · 레이어 둘 (말랑달콤 · 도련 11-29)
   도련 : '수정이 가능해야 해 → 선의 굵기를 재서 벡터로 그린 것처럼' · '선 · 면을 레이어로 → 선 따로 · 면 따로 고치기'
   window.TraceLine.run(imageData, opts, onProgress) → Promise<{ json, doc, lines, paints, shapes, w, h, ms }> · doc = { v, w, h, vb, lines: [{ d, c, w, z? }], paints: [{ x, y, c }], shapes: [{ d, c }] } (그리기 = paint_render.js)
   ① 색 정리 · 키우기 = trace1.js (Trace1.prep · vote · 1단계와 같아요)
   ② 선 색 = 가늘고 (가장 넓은 칠 굵기의 0.3 이하) 칠보다 진한 색 (2_선처리.py 와 같은 기준) · 동그란 덩어리 (눈 …) = 면
   ③ 선 = 뼈대 (Zhang-Suen) → 마디 사이 토막 · 짧은 잔가지 버리기 → 마디에서 곧게 이어지는 토막끼리 이어 사람이 그린 선처럼 (한 바퀴 = 닫힌 선) → 선마다 **원본 굵기** → 곡선
   ④ 색 = 페인트 통 (선 사이 빈 칸마다 점 하나 + 색) · 선이 안 둘러싼 색 = 모양 (shapes)
   ④ 면 = 선 자리를 옆 칠로 채워 (가장자리 = 선 가운데 · 선 밑에 숨어요) → 바탕 (그림 전체 모양) + 이어진 칠 조각마다 path 하나 (구멍 포함)
   한 path = 한 조각 · 한 선 → 따로 고르고 고칠 수 있어요 (trace_edit.js) */
(function () {
  'use strict';
  const T = () => window.Trace1, tick = () => new Promise(r => setTimeout(r, 0));
  const median = a => { if (!a.length) return 0; const b = Float64Array.from(a).sort(); return b[b.length >> 1]; };

  function thin(m, W, H) {                                             // Zhang-Suen 뼈대 (8방향 · 한 칸 굵기)
    const sk = Uint8Array.from(m); let cand = []; for (let i = 0; i < W * H; i++) if (sk[i]) cand.push(i);
    const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? sk[y * W + x] : 0);
    for (let changed = true; changed;) {
      changed = false;
      for (const step of [0, 1]) {
        const del = [];
        for (const i of cand) {
          if (!sk[i]) continue; const x = i % W, y = (i - x) / W;
          const p2 = at(x, y - 1), p3 = at(x + 1, y - 1), p4 = at(x + 1, y), p5 = at(x + 1, y + 1), p6 = at(x, y + 1), p7 = at(x - 1, y + 1), p8 = at(x - 1, y), p9 = at(x - 1, y - 1);
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
          const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2]; let A = 0; for (let k = 0; k < 8; k++) if (!seq[k] && seq[k + 1]) A++;
          if (A !== 1) continue;
          if (step === 0 ? (p2 * p4 * p6 || p4 * p6 * p8) : (p2 * p4 * p8 || p2 * p6 * p8)) continue;
          del.push(i);
        }
        for (const i of del) sk[i] = 0; if (del.length) changed = true;
      }
      cand = cand.filter(i => sk[i]);
    }
    return sk;
  }
  function traceSkel(sk, W, H) {                                       // 뼈대 → 선들 [{ P: [[x, y] …], e0, e1 (끝이 자유?), closed }]
    const on = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && sk[Y * W + X];
    const nb = i => {                                                // 이웃 = 가로 · 세로 + 대각선 (단 가로 · 세로로 이미 이어진 대각선은 빼요 · 계단이 갈림길로 세지지 않게)
      const x = i % W, y = (i - x) / W, o = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (on(x + dx, y + dy)) o.push((y + dy) * W + x + dx);
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (on(x + dx, y + dy) && !on(x + dx, y) && !on(x, y + dy)) o.push((y + dy) * W + x + dx);
      return o;
    };
    const pix = []; for (let i = 0; i < W * H; i++) if (sk[i]) pix.push(i);
    const deg = new Map(pix.map(i => [i, nb(i).length])), seen = new Set(), key = (a, b) => (a < b ? a + ',' + b : b + ',' + a), out = [];
    const walk = (a, b) => {
      const path = [a, b]; seen.add(key(a, b));
      while (deg.get(path[path.length - 1]) === 2) {
        const c = path[path.length - 1], nx = nb(c).filter(q => q !== path[path.length - 2] && !seen.has(key(c, q)));
        if (!nx.length) break; seen.add(key(c, nx[0])); path.push(nx[0]); if (nx[0] === path[0]) break;
      }
      return path;
    };
    for (const p of pix) if (deg.get(p) !== 2) for (const q of nb(p)) if (!seen.has(key(p, q))) { const L = walk(p, q); out.push({ L, e0: deg.get(L[0]) === 1, e1: deg.get(L[L.length - 1]) === 1 }); }
    for (const p of pix) if (deg.get(p) === 2) for (const q of nb(p)) if (!seen.has(key(p, q))) { const L = walk(p, q); out.push({ L, e0: false, e1: false, closed: L[0] === L[L.length - 1] }); }
    return out.map(o => ({ P: o.L.map(i => [i % W + .5, (i - i % W) / W + .5]), e0: o.e0, e1: o.e1, closed: !!o.closed, a: o.L[0], b: o.L[o.L.length - 1] }));   // a · b = 끝 칸 번호
  }
  const cutAt = (P, K) => { const ks = [...K].filter(k => k > 0 && k < P.length - 1).sort((a, b) => a - b), out = []; let a = 0; for (const k of ks) { out.push(P.slice(a, k + 1)); a = k; } out.push(P.slice(a)); return out; };   // K = 꼭짓점 번호 (이음매에서 꺾인 곳 · 도련 12-01)
  function smoothOpen(P, r, K) {                                       // K 꼭짓점은 그대로 · 그 양쪽을 따로 고르게
    if (K && K.size) { const ps = cutAt(P, K); return ps.reduce((q, p, j) => q.concat((j ? smoothOpen(p, r).slice(1) : smoothOpen(p, r))), []); }
    if (r < 1 || P.length < 3) return P;
    return P.map((p, i) => { if (i === 0 || i === P.length - 1) return p; const a = Math.max(0, i - r), b = Math.min(P.length, i + r + 1); let x = 0, y = 0; for (let k = a; k < b; k++) { x += P[k][0]; y += P[k][1]; } return [x / (b - a), y / (b - a)]; });
  }
  function fitOpen(P, G, K) {                                          // 열린 선 → 곡선 (끝은 그대로 · 뾰족한 곳에서 끊어요 · K 꼭짓점 = 꼭 끊어요)
    if (K && K.size) { let segs = []; for (const p of cutAt(P, K)) { if (p.length < 2) continue; const sg = fitOpen(p, G); if (sg) segs = segs.concat(sg); } return segs.length ? segs : null; }
    const t = T(), U = t.unit, st = Math.max(1, G.S >> 1);
    let Q = smoothOpen(P, Math.max(1, G.S >> 1)); Q = [Q[0]].concat(Q.slice(1, -1).filter((_, i) => i % st === 0), [Q[Q.length - 1]]);
    if (Q.length < 2) return null;
    const n = Q.length, k = Math.max(2, Math.floor(n / 60) + 2), cs = [];
    for (let i = k; i < n - k; i++) { const a = U([Q[i][0] - Q[i - k][0], Q[i][1] - Q[i - k][1]]), b = U([Q[i + k][0] - Q[i][0], Q[i + k][1] - Q[i][1]]); if (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180 / Math.PI > 65 && (!cs.length || i - cs[cs.length - 1] > k)) cs.push(i); }
    let segs = []; const idx = [0].concat(cs, [n - 1]);
    for (let j = 0; j < idx.length - 1; j++) {
      const sg = Q.slice(idx[j], idx[j + 1] + 1); if (sg.length < 2) continue;
      const t1 = U([sg[Math.min(2, sg.length - 1)][0] - sg[0][0], sg[Math.min(2, sg.length - 1)][1] - sg[0][1]]), t2 = U([sg[Math.max(0, sg.length - 3)][0] - sg[sg.length - 1][0], sg[Math.max(0, sg.length - 3)][1] - sg[sg.length - 1][1]]);
      segs = segs.concat(t.fit(sg, t1, t2, G.ERR));
    }
    return segs;
  }
  function openD(segs, U) { const d = T().segsD(segs, U); return d.replace(/z$/, ''); }
  const ellipseSegs = (P, tol, loose) => T().ellipseSegs(P, tol, loose);   // 동그라미 = 점 2개 (trace1.js 한 벌 · 그림 그대로 면도 같이 · 도련 12-01)

  async function run(img, o = {}, prog = () => {}) {
    const only = o.only === 'line', TK = +o.thick || 0, F0 = T().df(o.detail);   // F0 = 🎚 단순 ↔ 디테일 (곡선 오차 배수 · trace1.js df)               // only 'line' = ✒️ 선 (라인아트 · 칠 · 경계선 없이 · 꽉 찬 잉크 덩어리 = 선 색 면) · thick = 선 굵기 한계 (그림 px · 이보다 굵으면 면 · 0 = 자동) (도련 12-01 '선 · 선+면 · 면 세 가지')
    const t = T(), Q = await t.prep(img, Object.assign({ speckK: 3.5, liteMerge: 8 }, o), p => prog(p * .5, '색 정리 중…'))   /* 작은 점 (나사 가운데) 도 남겨요 · 비슷한 밝은 색 (화면 반짝이 흰색 · 크림) 도 따로 */, { w0, h0, S, UN, G, cent, t0 } = Q;
    const { W, H, lblB } = await t.vote(Q, (p, m) => prog(.3 + p * .2, m));
    const N = W * H, ids = Object.keys(cent).map(Number);
    prog(.55, '선 찾는 중…'); await tick();
    // ② 선 색 = 가늘고 진한 색
    const area = {}, thick = {};
    for (const c of ids) {
      const m = new Uint8Array(N); let n = 0; for (let i = 0; i < N; i++) if (lblB[i] === c) { m[i] = 1; n++; }
      area[c] = n; if (!n) continue; const inv = new Uint8Array(N); for (let i = 0; i < N; i++) inv[i] = m[i] ? 0 : 1;
      const d = t.edt2(inv, W, H), v = []; for (let i = 0; i < N; i++) if (m[i]) v.push(Math.sqrt(d[i])); thick[c] = median(v);
    }
    const present = ids.filter(c => area[c]), tot = present.reduce((s, c) => s + area[c], 0);
    const tmax = Math.max(...present.filter(c => area[c] >= tot * .02).map(c => thick[c]));   // 굵은 칠 기준 (선 색이 가장 넓을 때도 · 카세트 11-29)
    const TL = TK ? TK * S / 2 : Math.max(1.0 * S, .4 * tmax);        // 선 색 굵기 한계 (반 굵기 · 안쪽 px) = 슬라이더 또는 자동
    const fat = present.filter(c => thick[c] > TL), big = (fat.length ? fat : present).reduce((a, b) => (area[b] > area[a] ? b : a));
    const isThin = c => thick[c] <= TL, fl0 = present.filter(c => !isThin(c));
    const dark = Math.min(fl0.length ? Math.min(...fl0.map(c => t.lum(cent[c]))) - 15 : 999, t.lum(cent[big]) - 40);
    const LINES = present.filter(c => isThin(c) && t.lum(cent[c]) < dark);
    if (!LINES.length) { const dk = present.reduce((a, b) => (t.lum(cent[b]) < t.lum(cent[a]) ? b : a)); if (area[dk] / Math.max(1, thick[dk]) ** 2 > 40) LINES.push(dk); }   // 칠이 없는 그림 (픽셀에 펜으로 그린 선) = 길쭉하게 이어진 가장 진한 색이 선
    const linem = new Uint8Array(N); for (let i = 0; i < N; i++) if (LINES.includes(lblB[i])) linem[i] = 1;
    const notL = new Uint8Array(N); for (let i = 0; i < N; i++) notL[i] = linem[i] ? 0 : 1;
    const dl2 = t.edt2(notL, W, H), DT = new Float32Array(N); for (let i = 0; i < N; i++) DT[i] = Math.sqrt(dl2[i]);   // 선 칸 안쪽 거리
    const vv = []; for (let i = 0; i < N; i++) if (linem[i]) vv.push(DT[i]); const hw = Math.max(1, median(vv) * 2);   // 선 굵기 반 (대표)
    // 동그란 덩어리 (눈 · 코) = 면 : 굵기 반의 1.6배로 열어도 남고 · 둘레에 선이 안 붙은 것
    const R = TK ? TK * S / 2 : hw * 1.6, core = new Uint8Array(N); for (let i = 0; i < N; i++) core[i] = linem[i] && DT[i] > R ? 1 : 0;
    const dc = t.edt2(core, W, H), open = new Uint8Array(N); for (let i = 0; i < N; i++) open[i] = linem[i] && dc[i] <= R * R ? 1 : 0;
    const OL = t.label(open, W, H, true), solid = new Uint8Array(N);
    if (OL.n) {
      const dO = t.edt2(open, W, H), ring = new Int32Array(OL.n + 1), near = new Int32Array(N);
      for (let i = 0; i < N; i++) near[i] = 0;
      for (let i = 0; i < N; i++) if (open[i]) near[i] = OL.lab[i];
      for (let i = 0; i < N; i++) if (linem[i] && !open[i] && dO[i] <= (hw * 1.5) ** 2) { const x = i % W, y = (i - x) / W; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && near[Y * W + X]) { ring[near[Y * W + X]]++; dy = 9; break; } } }
      for (let i = 0; i < N; i++) { const k = OL.lab[i]; if (k && ring[k] < hw * hw * 2) solid[i] = 1; }
      const ds = t.edt2(solid, W, H); for (let i = 0; i < N; i++) if (linem[i] && !solid[i] && ds[i] <= 4) solid[i] = 1;   // 덩어리 둘레 한 칸
    }
    // ③ 선 = 뼈대 → 마디 (갈림길 · 끝) 사이 토막
    prog(.62, '선 뼈대 따는 중…'); await tick();
    const lm = new Uint8Array(N); for (let i = 0; i < N; i++) lm[i] = linem[i] && !solid[i] ? 1 : 0;
    const sk = thin(lm, W, H);
    const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
    let E = traceSkel(sk, W, H).map(o => {
      const ws = [], cc = {}; for (const [x, y] of o.P) { const i = (y | 0) * W + (x | 0); ws.push(DT[i]); const c = lblB[i]; cc[c] = (cc[c] || 0) + 1; }
      return Object.assign(o, { w: Math.max(1, median(ws) * 2), c: +Object.keys(cc).reduce((a, b) => (cc[b] > cc[a] ? b : a)) });
    });
    E = E.filter(o => !((o.e0 || o.e1) && !(o.e0 && o.e1) && (len(o.P) < o.w * .5 || (len(o.P) < 2 * hw * 1.2 && o.w < hw * 1.4))));   // 뼈대 잔가지 (한쪽만 자유끝 · 짧음 · 또는 가늘고 대표 굵기만큼 짧음 = 계단 둘레에서 돋은 가지 · 빗금 /// · 굵은 짧은 꼭지 (입 ω 가운데) 는 남겨요)
    // 잔가지를 뺀 자리 = 이제 갈림길이 아니에요 → 거기서 만나는 두 토막을 하나로 (창 모서리가 짧은 조각으로 쪼개져 사라지던 것)
    for (let again = true; again;) {
      again = false; const at = new Map();
      E.forEach((o, i) => { if (o.closed) return; if (!o.e0) { if (!at.has(o.a)) at.set(o.a, []); at.get(o.a).push([i, 0]); } if (!o.e1) { if (!at.has(o.b)) at.set(o.b, []); at.get(o.b).push([i, 1]); } });
      for (const [px, l] of at) {
        if (l.length !== 2) continue; const [[i, e], [j, f]] = l;
        if (i === j) { const o = E[i]; E[i] = Object.assign({}, o, { P: o.P.concat([o.P[0]]), closed: true, e0: false, e1: false }); again = true; break; }
        const A = E[i], B = E[j], PA = e === 1 ? A.P : A.P.slice().reverse(), PB = f === 0 ? B.P : B.P.slice().reverse(), la = len(A.P), lb = len(B.P);
        const n = { P: PA.concat(PB.slice(1)), e0: e === 1 ? A.e0 : A.e1, e1: f === 0 ? B.e1 : B.e0, a: e === 1 ? A.a : A.b, b: f === 0 ? B.b : B.a, closed: false, w: (A.w * la + B.w * lb) / Math.max(1e-9, la + lb), c: la >= lb ? A.c : B.c };
        E[i] = n; E.splice(j, 1); again = true; break;
      }
    }
    // 작은 덩어리인데 갈래가 있음 (별 · 꽉 찬 모양) = 선이 아니라 모양 (눈처럼)
    { const CL = t.label(lm, W, H, true), bb = new Map(), lim = 2 * hw * 4;
      for (let i = 0; i < N; i++) { const k = CL.lab[i]; if (!k) continue; const x = i % W, y = (i - x) / W; let b = bb.get(k); if (!b) bb.set(k, (b = [x, y, x, y])); if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
      const ofE = o => CL.lab[(o.P[0][1] | 0) * W + (o.P[0][0] | 0)], cnt = new Map(); for (const o of E) { const k = ofE(o); cnt.set(k, (cnt.get(k) || 0) + 1); }
      const blob = new Set(); for (const [k, n] of cnt) { const b = bb.get(k); if (b && n >= 3 && Math.max(b[2] - b[0], b[3] - b[1]) <= lim) blob.add(k); }
      if (blob.size) { for (let i = 0; i < N; i++) if (blob.has(CL.lab[i])) { lm[i] = 0; solid[i] = 1; } E = E.filter(o => !blob.has(ofE(o))); } }
    // 마디 = 붙어 있는 갈림길 칸을 하나로 (2칸 안)
    const node = new Map(), jx = [];
    for (const o of E) if (!o.closed) for (const [p, free] of [[o.a, o.e0], [o.b, o.e1]]) if (!free && !node.has(p)) { node.set(p, -1); jx.push(p); }
    const JR = Math.max(2, Math.ceil(hw)); let nn = 0; for (const p of jx) {
      if (node.get(p) >= 0) continue; const st = [p]; node.set(p, nn);
      while (st.length) { const q = st.pop(), qx = q % W, qy = (q - qx) / W; for (const r of jx) if (node.get(r) < 0 && Math.max(Math.abs(r % W - qx), Math.abs((r - r % W) / W - qy)) <= JR) { node.set(r, nn); st.push(r); } }
      nn++;
    }
    for (const o of E) { o.na = o.closed ? -1 : o.e0 ? nn++ : node.get(o.a); o.nb = o.closed ? -1 : o.e1 ? nn++ : node.get(o.b); }
    E = E.filter(o => o.closed || o.na !== o.nb || len(o.P) >= o.w * 1.5);       // 한 마디 안 아주 짧은 토막
    // ④ 칸 = 선 자리를 옆 칠로 채워 (가장자리 = 선 가운데) → 색 · 이어진 덩어리마다 칸 하나 · 바탕색 = 그림 전체 모양 (칸 0)
    prog(.7, '칸 나누는 중…'); await tick();
    const lblF = Int32Array.from(lblB), allowed = new Uint8Array(N), tgt = new Uint8Array(N);
    for (let i = 0; i < N; i++) { if (lm[i]) tgt[i] = 1; else if (lblB[i] >= 0) allowed[i] = 1; }
    t.nearestFill(lblF, tgt, allowed, W, H);
    const alpha = new Uint8Array(N); for (let i = 0; i < N; i++) alpha[i] = lblB[i] >= 0 ? 1 : 0;
    const full = t.fillholes(alpha, W, H), fa = {}; for (let i = 0; i < N; i++) if (lblF[i] >= 0) fa[lblF[i]] = (fa[lblF[i]] || 0) + 1;
    const base = +Object.keys(fa).reduce((a, b) => (fa[b] > fa[a] ? b : a));
    const room = new Int32Array(N).fill(-1), F = [{ c: base, mk: full, fh: full, a: 1e18, outer: true }];   // room = 칸 번호 (-1 = 바깥)
    for (let i = 0; i < N; i++) if (full[i]) room[i] = 0;
    for (const c of Object.keys(fa).map(Number)) {
      if (c === base) continue;
      const m = new Uint8Array(N); for (let i = 0; i < N; i++) if (lblF[i] === c) m[i] = 1;
      const Lb = t.label(m, W, H, true);
      for (let k = 1; k <= Lb.n; k++) {
        if (Lb.size[k] < G.SPK) continue;
        const mk = new Uint8Array(N); for (let i = 0; i < N; i++) if (Lb.lab[i] === k) { mk[i] = 1; room[i] = F.length; }
        const fh = t.fillholes(mk, W, H); let a = 0; for (let i = 0; i < N; i++) a += fh[i];   // 구멍까지 넣은 넓이 = 그리는 차례 (큰 것 아래)
        F.push({ c, mk, fh, a });
      }
      prog(.7 + .1 * F.length / (F.length + 8), `칸 ${F.length}개…`); await tick();
    }
    // 흐린 테 (그림 바깥 둘레의 얇은 밝은 띠 · 원본 안티에일리어싱) = 바깥으로 (조각도 안 만들어요)
    //   = 거의 모든 칸이 투명한 바깥에서 (선 굵기 반 + 조금) 안 · 선 안쪽의 얇은 색 (마우스 옆면 · 줄) 은 남아요
    const outM = new Uint8Array(N); for (let i = 0; i < N; i++) outM[i] = lblB[i] < 0 ? 1 : 0; const dOut = t.edt2(outM, W, H), rimD = (hw + 2 * S) ** 2;
    for (let fi = 1; fi < F.length; fi++) {
      const f = F[fi]; let n = 0, near = 0;
      for (let i = 0; i < N; i++) if (f.mk[i]) { n++; if (dOut[i] <= rimD) near++; }
      if (near >= n * .9) { f.rim = true; for (let i = 0; i < N; i++) if (f.mk[i]) room[i] = -1; }
    }
    // 토막 양옆 칸 (선 가운데에서 조금 떨어진 곳 · 여러 곳 다수결)
    for (const o of E) {
      const n = o.P.length, side = [{}, {}], st = Math.max(1, Math.floor(n / 15)), off = o.w / 2 + 1.5;
      for (let i = 0; i < n; i += st) {
        const p0 = o.P[Math.max(0, i - 2)], p1 = o.P[Math.min(n - 1, i + 2)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy); if (!l) continue;
        [1, -1].forEach((sg, k) => { const X = Math.floor(o.P[i][0] - sg * dy / l * off), Y = Math.floor(o.P[i][1] + sg * dx / l * off); const r = X >= 0 && Y >= 0 && X < W && Y < H ? room[Y * W + X] : -1; side[k][r] = (side[k][r] || 0) + 1; });
      }
      o.side = side.map(m => { const k = Object.keys(m); return k.length ? +k.reduce((a, b) => (m[b] > m[a] ? b : a)) : -1; });
    }
    // ⑤ 선 = 사람이 펜으로 그리듯 (도련 11-29 '빨간 선 하나하나가 덩어리') : 마디에서 곧게 이어지는 토막끼리 짝 → 따라가며 하나로
    //    T 자 = 곧은 두 쪽이 이어지고 줄기는 거기서 끝 · 한 바퀴 돌아오면 닫힌 선 (테두리 · 창 · 나사 …)
    prog(.82, '선 잇는 중…'); await tick();
    const U = t.unit, endDir = (o, e) => {                             // 끝에서 바깥으로 향하는 방향 (굵기 1.5배쯤 안쪽 점에서)
      const P = o.P, n = P.length, want = Math.max(3, o.w * .8); let k = 1, d = 0;
      if (e === 0) { while (k < n - 1 && d < want) { d += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); k++; } return U([P[0][0] - P[k][0], P[0][1] - P[k][1]]); }
      while (k < n - 1 && d < want) { d += Math.hypot(P[n - k][0] - P[n - k - 1][0], P[n - k][1] - P[n - k - 1][1]); k++; } return U([P[n - 1][0] - P[n - 1 - k][0], P[n - 1][1] - P[n - 1 - k][1]]);
    };
    // ⑤-1 이어진 선은 벡터로도 이어지게 · 갈림길 (교차선) 은 붙게 (도련 12-01 '발바닥 = 선 하나 · 핵심은 교차선은 붙어야')
    //   ① 두 갈림길 사이 아주 짧은 토막 (굵은 선이 만나 뼈대가 둘로 갈린 것 · 발톱 밑동) = 마디 하나로 합쳐요 → 발톱 = 그 마디의 고리
    //   ② 모서리 잔가지 (V 모서리 바깥 끝으로 돋은 짧은 가지 · 다른 두 선이 꺾이는 쪽) = 지우고 그 끝 = 모서리 꼭짓점
    //   ③ 한 마디에 닿는 선 끝 = 모두 같은 점 (마디 점) → 겹쳐 그려도 벌어지지 않아요
    { const par = new Map(), fd = v => { while (par.has(v)) v = par.get(v); return v; };
      const pk = o => (o.na < o.nb ? o.na + ',' + o.nb : o.nb + ',' + o.na), twin = new Map(); for (const o of E) if (!o.closed && !o.e0 && !o.e1 && o.na !== o.nb) twin.set(pk(o), (twin.get(pk(o)) || 0) + 1);   // 두 마디를 잇는 토막 수
      for (const o of E) if (!o.closed && !o.e0 && !o.e1 && o.na !== o.nb && twin.get(pk(o)) >= 2 && len(o.P) <= o.w * 3) { const a = fd(o.na), b = fd(o.nb); if (a !== b) { par.set(b, a); o.drop = true; } }   // 다른 토막으로도 이어진 두 마디 (작은 고리의 밑동) 만 · 맞닿은 동그라미 둘 사이 다리는 그대로 (합치면 동그라미가 찌그러져요)
      E = E.filter(o => !o.drop); for (const o of E) if (!o.closed) { if (!o.e0) o.na = fd(o.na); if (!o.e1) o.nb = fd(o.nb); }
      E = E.filter(o => o.closed || o.e0 || o.e1 || o.na !== o.nb || len(o.P) >= o.w * 3);   // 합친 마디 안에 남은 아주 짧은 고리
      const at = v => { const l = []; E.forEach((o, i) => { if (o.closed) return; if (!o.e0 && o.na === v) l.push([i, 0]); if (!o.e1 && o.nb === v) l.push([i, 1]); }); return l; };
      const NP = new Map(), nodes = new Set(); E.forEach(o => { if (o.closed) return; if (!o.e0) nodes.add(o.na); if (!o.e1) nodes.add(o.nb); });
      for (const v of nodes) {                                         // ② 모서리 잔가지
        const l = at(v); if (l.length !== 3) continue;
        const sp = l.find(([i, e]) => { const o = E[i]; return (e === 0 ? o.e1 : o.e0) && len(o.P) <= o.w * 3; }); if (!sp) continue;
        const rest = l.filter(q => q !== sp); if (rest.some(([i]) => i === sp[0])) continue;
        const so = E[sp[0]], tip = sp[1] === 0 ? so.P[so.P.length - 1] : so.P[0], bas = sp[1] === 0 ? so.P[0] : so.P[so.P.length - 1];
        const d1 = endDir(E[rest[0][0]], rest[0][1]), d2 = endDir(E[rest[1][0]], rest[1][1]), m = [d1[0] + d2[0], d1[1] + d2[1]], ml = Math.hypot(m[0], m[1]);
        if (ml < .6) continue; const sd = U([tip[0] - bas[0], tip[1] - bas[1]]); if ((m[0] * sd[0] + m[1] * sd[1]) / ml < .8) continue;
        so.drop = true; NP.set(v, tip);
      }
      E = E.filter(o => !o.drop);
      const acc = new Map(); E.forEach(o => { if (o.closed) return; [[o.na, o.P[0], o.e0], [o.nb, o.P[o.P.length - 1], o.e1]].forEach(([v, p, fr]) => { if (fr) return; const a = acc.get(v) || [0, 0, 0]; a[0] += p[0]; a[1] += p[1]; a[2]++; acc.set(v, a); }); });
      for (const [v, a] of acc) if (!NP.has(v)) NP.set(v, [a[0] / a[2], a[1] / a[2]]);
      for (const o of E) {                                             // ③ 끝을 마디 점에 (가까운 뼈대 점은 빼요 · 갈고리가 생기지 않게)
        if (o.closed) continue; const r = o.w * .6;
        if (!o.e0) { const q = NP.get(o.na); o.P = o.P.slice(); while (o.P.length > 2 && Math.hypot(o.P[1][0] - q[0], o.P[1][1] - q[1]) < r) o.P.shift(); o.P[0] = q.slice(); }
        if (!o.e1) { const q = NP.get(o.nb); o.P = o.P.slice(); while (o.P.length > 2 && Math.hypot(o.P[o.P.length - 2][0] - q[0], o.P[o.P.length - 2][1] - q[1]) < r) o.P.pop(); o.P[o.P.length - 1] = q.slice(); }
      } }
    const isRing = o => (o._ring == null ? (o._ring = o.P.length > 10 && !!ellipseSegs(o.P.slice(0, -1), Math.max(1.2 * S, o.w * .12))) : o._ring);   // 마디로 돌아오는 깔끔한 동그라미 (맞닿은 버튼 · 나사) = 늘 제 끝끼리 · 다른 선에 안 끼워요 (점 2개 원 그대로 · 닿은 자리는 같은 점 · 도련 12-01)
    const ends = new Map(), mate = new Map(), key = (i, e) => i * 2 + e;   // 마디 → [끝] · 끝 → 짝 끝
    E.forEach((o, i) => { if (o.closed) return; [[o.na, 0, o.e0], [o.nb, 1, o.e1]].forEach(([v, e, free]) => { if (free) return; if (!ends.has(v)) ends.set(v, []); ends.get(v).push([i, e]); }); });
    for (const list of ends.values()) {
      const pr = [];
      for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
        const [i, e] = list[a], [j, f] = list[b], A = E[i], Bq = E[j]; if (A.c !== Bq.c || Math.abs(A.w - Bq.w) > Math.max(A.w, Bq.w) * .4) continue;
        if (i === j && len(A.P) < A.w * 4) continue;
        const da = endDir(A, e), db = endDir(Bq, f), ang = Math.acos(Math.max(-1, Math.min(1, -(da[0] * db[0] + da[1] * db[1])))) * 180 / Math.PI;
        const oth = (o, x) => (x === 0 ? o.nb : o.na), loop = i === j || (oth(A, e) === oth(Bq, f) && oth(A, e) >= 0);   // 제 끝끼리 (한 토막이 마디로 돌아옴 = 동그라미) 도 고리   // 두 토막이 양쪽 마디를 같이 = 이으면 고리 (릴 · 나사 테두리) → 먼저
        if (i === j) { pr.push([-999, key(i, e), key(j, f)]); continue; }   // 마디로 돌아오는 고리 = 늘 제 끝끼리 (맞닿은 버튼이 8 자로 이어지지 않게 · 작은 고리는 아래 ⑤-2 가 지나가는 선에 끼워요)
        if (ang < (loop ? 90 : 55)) pr.push([ang - (i === j ? 120 : loop ? 60 : 0), key(i, e), key(j, f)]);   // 제 끝끼리 (동그라미 하나) > 두 토막 고리 > 곧은 짝 (닿은 동그라미 둘이 8 자로 이어지지 않게)
      }
      pr.sort((a, b) => a[0] - b[0]);
      for (const [, x, y] of pr) if (!mate.has(x) && !mate.has(y)) { mate.set(x, y); mate.set(y, x); }
      const left = list.filter(([i, e]) => !mate.has(key(i, e))), lp = [];   // 곧은 짝 · 고리를 짓고 남은 끝 = 꺾여도 덜 꺾인 쌍부터 이어요 (V 모서리 · Y · 발톱 마디 · 도련 12-01 '이어진 선은 이어지게') · 홀수면 하나만 거기서 끝 (끝 = 마디 점에 붙어요)
      for (let a = 0; a < left.length; a++) for (let b = a + 1; b < left.length; b++) { const [i, e] = left[a], [j, f] = left[b]; if (i === j || E[i].c !== E[j].c) continue; const da = endDir(E[i], e), db = endDir(E[j], f); lp.push([-(da[0] * db[0] + da[1] * db[1]), key(i, e), key(j, f)]); }
      lp.sort((a, b) => b[0] - a[0]); for (const [, x, y] of lp) if (!mate.has(x) && !mate.has(y)) { mate.set(x, y); mate.set(y, x); }
    }
    // ⑤-2 고리 끼워 넣기 (도련 12-01) : 닫힌 선 (발톱 고리) 이 다른 선과 한 마디를 지나면 그 선에 끼워 한 줄로 (그 마디에서 짝을 바꿔요 · 색 · 굵기가 같은 선끼리)
    const endNode = k => (k & 1 ? E[k >> 1].nb : E[k >> 1].na);
    for (let guard = 0; guard < 500; guard++) {
      const tid = new Int32Array(E.length).fill(-1), shut = [], tl = []; let nT = 0;
      for (let s0 = 0; s0 < E.length; s0++) {
        if (tid[s0] >= 0 || E[s0].closed) continue; const st = [s0]; tid[s0] = nT; let open = false;
        while (st.length) { const i = st.pop(); for (const e of [0, 1]) { const m = mate.get(key(i, e)); if (m == null) { open = true; continue; } const j = m >> 1; if (tid[j] < 0) { tid[j] = nT; st.push(j); } } }
        shut.push(!open); nT++;
      }
      for (let i = 0; i < E.length; i++) if (tid[i] >= 0) tl[tid[i]] = (tl[tid[i]] || 0) + len(E[i].P);   // 선마다 길이
      let did = false;
      for (const list of ends.values()) {
        const c = list.map(([i, e]) => key(i, e)).find(k => shut[tid[k >> 1]] && mate.has(k) && endNode(mate.get(k)) === endNode(k) && !isRing(E[k >> 1])); if (c == null) continue;
        const d = mate.get(c), T0 = tid[c >> 1], o = list.map(([i, e]) => key(i, e)).find(k => tid[k >> 1] !== T0 && E[k >> 1].c === E[c >> 1].c && Math.abs(E[k >> 1].w - E[c >> 1].w) <= Math.max(E[k >> 1].w, E[c >> 1].w) * .4 && tl[tid[k >> 1]] >= tl[T0] * 2); if (o == null) continue;   // 고리가 지나가는 선보다 훨씬 작을 때만 (발톱 · 고리 장식) · 비슷한 크기 (맞닿은 버튼 둘) 는 따로
        const b = mate.get(o); mate.set(o, c); mate.set(c, o);
        if (b != null) { mate.set(d, b); mate.set(b, d); } else mate.delete(d);
        did = true; break;
      }
      if (!did) break;
    }
    const seen = new Set(), ST = [];                                   // ST = 선 { P, closed, c, w }
    const follow = (i, ein) => {                                       // i 번 토막에 ein 끝으로 들어가 따라가요
      let P = [], wl = 0, ws = 0, closed = false, pv = null; const c = E[i].c, s0 = key(i, ein), K = new Set();   // K = 이음매에서 35도 넘게 꺾인 곳 = 꼭짓점 (V 모서리 · 발톱 끝 · 다듬어도 뾰족하게)
      for (;;) {
        seen.add(i); const o = E[i], Q = ein === 0 ? o.P : o.P.slice().reverse(), l = len(o.P);
        if (pv) { const a = endDir(pv[0], pv[1]), b = endDir(o, ein); if (Math.acos(Math.max(-1, Math.min(1, -(a[0] * b[0] + a[1] * b[1])))) * 180 / Math.PI > 35) K.add(P.length - 1); }
        P = P.length ? P.concat(Q.slice(1)) : Q.slice(); wl += l; ws += l * o.w; pv = [o, 1 - ein];
        const out = key(i, 1 - ein), nx = mate.get(out); if (nx == null) break;
        if (nx === s0) { closed = true; break; }
        const j = nx >> 1; if (seen.has(j)) break; i = j; ein = nx & 1;
      }
      if (closed) P.push(P[0]);
      return { P, closed, c, w: ws / Math.max(1e-9, wl), K: closed ? null : K };
    };
    E.forEach((o, i) => { if (o.closed) { seen.add(i); ST.push({ P: o.P, closed: true, c: o.c, w: o.w }); } });
    E.forEach((o, i) => { if (seen.has(i)) return; for (const e of [0, 1]) if (!mate.has(key(i, e))) { ST.push(follow(i, e)); return; } });   // 끝이 있는 선
    E.forEach((o, i) => { if (!seen.has(i)) ST.push(follow(i, 0)); });   // 남은 = 한 바퀴 (닫힌 선)
    for (const o of ST) if (!o.closed && o.P.length > 8 && len(o.P) > o.w * 8 && Math.hypot(o.P[0][0] - o.P[o.P.length - 1][0], o.P[0][1] - o.P[o.P.length - 1][1]) <= Math.max(o.w * 1.5, JR * 2)) { o.P.push(o.P[0]); o.closed = true; }   // 두 끝이 같은 마디 = 닫힌 선 (창)
    // ⑥ 선 곡선 · 페인트 통 막기 (거의 닫힌 열린 선 = 끝과 끝 사이에 안 보이는 막 z · 색이 새지 않게)
    prog(.85, '선 곡선 맞추는 중…'); await tick();
    const gap = o => Math.hypot(o.P[0][0] - o.P[o.P.length - 1][0], o.P[0][1] - o.P[o.P.length - 1][1]);
    for (const o of ST) o.z = !o.closed && gap(o) <= o.w * 6 && len(o.P) > gap(o) * 10;
    const RU = v => Math.round(v * G.U), lines = [], RC = [], add = g => { RC.push(g); const v = g(F0); if (v) lines.push(v); return v; };   // 🎚 선마다 맞추는 방법 (g(f) → 선 | null) 을 기억 = 단순 ↔ 디테일만 바꿔 다시 맞추기 (refit)
    for (const o of ST) {
      let d;
      const touch = q => ST.some(x => x !== o && x.P.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) <= Math.max(o.w, x.w) * .75));
      if (!o.closed && len(o.P) < o.w * 1.2 && (touch(o.P[0]) || touch(o.P[o.P.length - 1]))) { const a = o.P[0], b = o.P[o.P.length - 1]; d = `M${RU(a[0])} ${RU(a[1])}l${RU(b[0]) - RU(a[0])} ${RU(b[1]) - RU(a[1])}`; }   // 다른 선에 붙은 짧은 꼭지 (입 ω 가운데) = 곧은 짧은 선
      else if (!o.closed && len(o.P) < o.w * .6) {                     // 외톨이 아주 짧은 선 = 점 하나 (둥근 끝 = 동그라미) · 꽉 찬 덩어리 (눈) 옆 = 덩어리 가장자리 찌꺼기라 버려요
        const c = o.P[o.P.length >> 1], r = Math.ceil(o.w); let near = false;
        for (let y = Math.max(0, (c[1] | 0) - r); y < Math.min(H, (c[1] | 0) + r) && !near; y++) for (let x = Math.max(0, (c[0] | 0) - r); x < Math.min(W, (c[0] | 0) + r); x++) if (solid[y * W + x]) { near = true; break; }
        if (near) continue; d = `M${RU(c[0])} ${RU(c[1])}l0 0`;
      }   // 외톨이 아주 짧은 선 = 점 하나 (둥근 끝 = 동그라미)
      else {                                                           // 뼈대 지그재그 = 굵기 반의 반만큼 고르게 (짧은 선은 덜 · 입 ω 가 펴지지 않게) → 조금 넉넉한 오차로 (선이 흔들리지 않게)
        const r0 = Math.max(1, Math.min(Math.round(hw * .5), Math.floor(o.P.length / 14))), at = Object.assign({ c: t.hx(cent[o.c]), w: +(o.w * G.U).toFixed(1) }, o.z ? { z: 1 } : {});
        add(f => { const r = t.rS(r0, f), GLn = Object.assign({}, G, { ERR: Math.max(G.ERR * 1.5, o.w * .12) * f });   // 오차 = 선 굵기의 12% (굵은 선의 작은 흔들림은 따라가지 않아요 · 점 적게) × 🎚
          const el = o.closed ? ellipseSegs(o.P.slice(0, -1), Math.max(1.2 * S, o.w * .12) * Math.max(1, f)) : null;   // 동그라미 선 (나사 · 버튼 · 릴) = 점 2개
          const segs = el || (o.closed ? t.fitClosed(t.smooth(o.P.slice(0, -1), r), GLn) : fitOpen(smoothOpen(o.P, r, o.K), GLn, o.K)); if (!segs || !segs.length) return null;
          return Object.assign({ d: o.closed ? t.segsD(segs, G.U) : openD(segs, G.U) }, at); });
        continue;
      }
      const ln = Object.assign({ d, c: t.hx(cent[o.c]), w: +(o.w * G.U).toFixed(1) }, o.z ? { z: 1 } : {}); add(() => ln);   // 짧은 꼭지 · 점 = 디테일과 상관없어요
    }
    const f3 = v => +v.toFixed(3), lineW = +(median(ST.map(q => q.w)) / S).toFixed(1);   // lineW = 대표 선 굵기 (그림 px · 슬라이더 안내)
    const pack = (ls, paints, shapes) => { const doc = { v: 1, w: w0, h: h0, vb: [f3(w0 / UN), f3(h0 / UN)], lines: ls, paints, shapes }; return { json: JSON.stringify(doc), doc, lines: ls.length, paints: paints.length, shapes: shapes.length, w: w0, h: h0, lineW }; };
    const fin = (paints, SR) => {                                      // SR = 면 모양 맞추는 방법들 · refit(detail) = 🎚 곡선만 다시 맞추기 (선 뼈대 · 테두리 · 페인트 칸은 그대로 · 빨라요)
      const shp = F => SR.map(g => g(F)).filter(Boolean), r = pack(lines, paints, shp(F0)); prog(1, '다 됐어요');
      return Object.assign(r, { ms: Math.round(performance.now() - t0), refit: d => { const F = t.df(d); return pack(RC.map(g => g(F)).filter(Boolean), paints, shp(F)); } });
    };
    if (only) {                                                        // ✒️ 선만 = 꽉 찬 잉크 덩어리 (눈동자 · 까만 머리) 는 선 색 면으로 남겨요 (빼면 눈이 사라져요) · 칠 · 경계선은 없어요
      const SL = t.label(solid, W, H, true), SR = [];
      for (let k = 1; k <= SL.n; k++) {
        if (SL.size[k] < G.SPK) continue; const m = new Uint8Array(N), cc = {}; for (let i = 0; i < N; i++) if (SL.lab[i] === k) { m[i] = 1; cc[lblB[i]] = (cc[lblB[i]] || 0) + 1; }
        const c = t.hx(cent[+Object.keys(cc).reduce((a, b) => (cc[b] > cc[a] ? b : a))]), cs = t.contours(m, W, H).filter(q => Math.abs(q.A) >= G.SPK);
        SR.push(f => { let d = ''; for (const q of cs) { const sg = t.fitFace(q.P, G, f); if (sg && sg.length) d += t.segsD(sg, G.U); } return d ? { d, c } : null; });
      }
      return fin([], SR);
    }
    // ⑦ 칸 = 선을 그린 뒤 남은 빈 곳을 색이 같은 덩어리로 (도련 11-29 '면 처리 없이 · 점에 속한 공간 · 색이 다른 곳은 보이지 않는 선으로')
    //    아주 작은 덩어리 · 선에 바짝 붙은 얇은 띠 (원본 선 둘레 흐린 빛) = 옆 덩어리에 합쳐요
    prog(.88, '칸 나누는 중…'); await tick();
    const maskOf = ls => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true }); PaintRender.strokeMask(cx, ls, 1 / G.U); const al = cx.getImageData(0, 0, W, H).data, fr = new Uint8Array(N); for (let i = 0; i < N; i++) fr[i] = al[i * 4 + 3] < 80 ? 1 : 0; return fr; };   // paint_render.js 와 같은 기준
    const free = maskOf(lines), col = new Int32Array(N);                 // col = 색 번호 (cent) · -1 = 바깥 · -2 = 선 밑
    for (let i = 0; i < N; i++) col[i] = !free[i] ? -2 : room[i] >= 0 && !F[room[i]].rim ? F[room[i]].c : -1;
    const labelEq = () => {                                            // 같은 색 4방향 덩어리
      const lab = new Int32Array(N), sz = [0]; let n = 0;
      for (let s0 = 0; s0 < N; s0++) {
        if (lab[s0] || col[s0] < 0) continue; n++; const c = col[s0], st = [s0]; lab[s0] = n; let k = 0;
        while (st.length) { const i = st.pop(), x = i % W; k++; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !lab[j] && col[j] === c) { lab[j] = n; st.push(j); } }
        sz.push(k);
      }
      return { lab, n, sz };
    };
    const dLine = t.edt2(lm, W, H);
    for (let pass = 0; pass < 2; pass++) {
      const C = labelEq(), hug = new Int32Array(C.n + 1), bL = new Int32Array(C.n + 1), bO = new Int32Array(C.n + 1), nbC = new Map();
      for (let i = 0; i < N; i++) {
        const k = C.lab[i]; if (!k) continue; if (dLine[i] <= (hw + 2 * S) ** 2) hug[k]++;
        const x = i % W; let l = false, o = false; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < N - W ? i + W : -1]) { if (j < 0) { o = true; continue; } if (col[j] === -2) l = true; else if (col[j] !== col[i]) { o = true; if (C.sz[k] < 6 * G.SPK) { let st = nbC.get(k); if (!st) nbC.set(k, (st = new Set())); st.add(col[j]); } } }
        if (l) bL[k]++; else if (o) bO[k]++;
      }
      // 작은 조각이 서로 다른 두 색 사이 = 원본 가장자리 섞인 색 (눈 둘레) → 합쳐요 · 한 색 (또는 선) 에만 둘러싸인 작은 점 (나사 가운데 · 하이라이트) 은 남아요
      // 흐린 빛 = 거의 다 선에 바짝 붙고 · 둘레 30% 넘게가 다른 색 (한쪽 선 · 한쪽 칠) · 버튼 안 · 줄 안처럼 둘레가 거의 다 선이면 진짜 색이라 남겨요
      const RF = t.label(free, W, H, false), topC = new Map(), regOf = new Int32Array(C.n + 1);   // 선으로 막힌 공간마다 가장 큰 색 = 흐린 빛이 아니에요 (작은 버튼 안 분홍)
      for (let i = 0; i < N; i++) { const k = C.lab[i]; if (k && !regOf[k]) regOf[k] = RF.lab[i]; }
      const outer = new Uint8Array(RF.n + 1); for (let i = 0; i < N; i++) { const x = i % W; if (RF.lab[i] && (col[i] === -1 || x === 0 || x === W - 1 || i < W || i >= N - W)) outer[RF.lab[i]] = 1; }   // 바깥 (투명) 에 닿은 공간 = 보호 안 해요 (테두리 밖 흐린 빛)
      for (let k = 1; k <= C.n; k++) { const r = regOf[k]; if (outer[r]) continue; const b = topC.get(r); if (b == null || C.sz[k] > C.sz[b]) topC.set(r, k); }
      const bad = new Uint8Array(C.n + 1); let any = false; for (let k = 1; k <= C.n; k++) if (C.sz[k] < G.SPK || (C.sz[k] < 6 * G.SPK && nbC.has(k) && nbC.get(k).size >= 2) || (hug[k] >= C.sz[k] * .85 && bO[k] >= (bL[k] + bO[k]) * .3 && topC.get(regOf[k]) !== k)) { bad[k] = 1; any = true; }
      if (!any) break;
      const tg = new Uint8Array(N), ok = new Uint8Array(N); for (let i = 0; i < N; i++) { const k = C.lab[i]; if (k && bad[k]) tg[i] = 1; else if (k || col[i] === -1) ok[i] = 1; }
      t.nearestFill(col, tg, ok, W, H);
    }
    const CC = labelEq();
    // ⑧ 보이지 않는 경계선 = 색이 다른 두 칸 (또는 칸과 바깥) 이 맞닿은 픽셀 경계 (선 밑은 빼요) → 갈림점 사이 줄기마다 선 하나 (그리진 않고 페인트 막으로만 · h)
    prog(.91, '경계선 따는 중…'); await tick();
    // 동그란 색 덩어리 (눈 · 볼터치 · 하이라이트) = 덩어리 둘레가 타원에 맞으면 → 점 2개 경계선 하나 (그 둘레 픽셀 경계는 따로 안 따요)
    const GB = Object.assign({}, G, { ERR: G.ERR * 1.2 }), done = new Uint8Array(CC.n + 1);
    const kL = new Int32Array(CC.n + 1), kO = new Int32Array(CC.n + 1);   // 둘레 : 선에 닿음 · 다른 색 (바깥) 에 닿음
    for (let i = 0; i < N; i++) { const k = CC.lab[i]; if (!k) continue; const x = i % W; let l = false, o = false; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < N - W ? i + W : -1]) { if (j < 0) { o = true; continue; } if (col[j] === -2) l = true; else if (col[j] !== col[i]) o = true; } if (l) kL[k]++; else if (o) kO[k]++; }
    for (let k = 1; k <= CC.n; k++) {
      if (CC.sz[k] < G.SPK || CC.sz[k] > N * .04 || kO[k] < (kL[k] + kO[k]) * .5) continue;   // 선이 이미 둘러싼 칸 (버튼 안) = 경계선 필요 없어요
      const m = new Uint8Array(N); for (let i = 0; i < N; i++) if (CC.lab[i] === k) m[i] = 1;
      const cs = t.contours(t.fillholes(m, W, H), W, H); if (cs.length !== 1) continue;
      const P0 = cs[0].P, el = ellipseSegs(P0, Math.max(1.5 * S, 1.2), true); if (!el) continue;
      add(f => ({ d: t.segsD((f > 1 && ellipseSegs(P0, Math.max(1.5 * S, 1.2) * f, true)) || el, G.U), h: 1 })); done[k] = 1;
    }
    const V = W + 1, deg = new Uint8Array(V * (H + 1)), ed = new Uint8Array(V * (H + 1)); // ed 비트 : 1 = → (x,y)-(x+1,y) · 2 = ↓ (x,y)-(x,y+1)
    const cOf = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : col[y * W + x]);
    const kOf = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : CC.lab[y * W + x]);
    const need = (a, b) => a !== b && a !== -2 && b !== -2;
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      if (x < W && need(cOf(x, y - 1), cOf(x, y)) && !done[kOf(x, y - 1)] && !done[kOf(x, y)]) { ed[y * V + x] |= 1; deg[y * V + x]++; deg[y * V + x + 1]++; }
      if (y < H && need(cOf(x - 1, y), cOf(x, y)) && !done[kOf(x - 1, y)] && !done[kOf(x, y)]) { ed[y * V + x] |= 2; deg[y * V + x]++; deg[(y + 1) * V + x]++; }
    }
    const nbE = v => { const x = v % V, y = (v - x) / V, o = []; if (ed[v] & 1) o.push([v, 1, v + 1]); if (x > 0 && ed[v - 1] & 1) o.push([v - 1, 1, v - 1]); if (ed[v] & 2) o.push([v, 2, v + V]); if (y > 0 && ed[v - V] & 2) o.push([v - V, 2, v - V]); return o; };
    const usedE = new Set(), chains = [], ek = (a, b) => a * 4 + b;
    const walkC = (v0, first) => {
      const P = [v0]; let v = first[2]; usedE.add(ek(first[0], first[1]));
      for (;;) { P.push(v); if (deg[v] !== 2 || v === v0) break; const nx = nbE(v).find(e => !usedE.has(ek(e[0], e[1]))); if (!nx) break; usedE.add(ek(nx[0], nx[1])); v = nx[2]; }
      return P;
    };
    for (let v = 0; v < deg.length; v++) if (deg[v] && deg[v] !== 2) for (const e of nbE(v)) if (!usedE.has(ek(e[0], e[1]))) chains.push(walkC(v, e));
    for (let v = 0; v < deg.length; v++) if (deg[v] === 2) for (const e of nbE(v)) if (!usedE.has(ek(e[0], e[1]))) chains.push(walkC(v, e));
    for (const ch of chains) {
      let P = ch.map(v => [v % V, (v - v % V) / V]); if (P.length < 4) continue;
      const closed = ch[0] === ch[ch.length - 1] && P.length > 6;
      // 끝이 선에 닿으면 선 안으로 조금 더 (페인트가 새지 않게)
      if (!closed) for (const end of [0, 1]) {
        const a = end ? P[P.length - 1] : P[0], b = end ? P[Math.max(0, P.length - 4)] : P[Math.min(P.length - 1, 3)], X = Math.min(W - 1, Math.max(0, Math.round(a[0]))), Y = Math.min(H - 1, Math.max(0, Math.round(a[1])));
        if (dLine[Y * W + X] <= 9 || !free[Y * W + X]) { const u = U([a[0] - b[0], a[1] - b[1]]), q = [a[0] + u[0] * 3, a[1] + u[1] * 3]; if (end) P.push(q); else P.unshift(q); }
      }
      const r0 = Math.max(1, Math.min(3, Math.floor(P.length / 10)));
      add(f => { const segs = closed ? t.fitFace(P.slice(0, -1), G, f) : fitOpen(smoothOpen(P, t.rS(r0, f)), Object.assign({}, GB, { ERR: GB.ERR * f }));   // 닫힌 경계 = 면 테두리 맞추기 한 벌 (trace1.js fitFace · 그림 그대로와 같이)
        return segs && segs.length ? { d: closed ? t.segsD(segs, G.U) : openD(segs, G.U), h: 1 } : null; });
    }
    // ⑨ 페인트 표시 = 칸마다 하나 (경계에서 가장 먼 곳)
    prog(.95, '페인트 표시 찍는 중…'); await tick();
    const bd = new Uint8Array(N); for (let i = 0; i < N; i++) { const x = i % W, c = col[i]; bd[i] = c < 0 || (x > 0 && col[i - 1] !== c) || (x < W - 1 && col[i + 1] !== c) || (i >= W && col[i - W] !== c) || (i < N - W && col[i + W] !== c) ? 1 : 0; }
    const dB = t.edt2(bd, W, H), best = new Float64Array(CC.n + 1).fill(-1), at = new Int32Array(CC.n + 1);
    for (let i = 0; i < N; i++) { const k = CC.lab[i]; if (k && dB[i] > best[k]) { best[k] = dB[i]; at[k] = i; } }
    // 칸 색 = 그 칸 안쪽 (경계에서 2S 넘게) 원본 픽셀 평균 (묶은 색 대표값보다 원본에 가까워요 · 화면 반짝이 = 하얗게)
    const px = Q.px, sum = new Float64Array((CC.n + 1) * 4);
    for (let i = 0; i < N; i++) { const k = CC.lab[i]; if (!k || dB[i] < 4 * S * S) continue; const x = i % W, y = (i - x) / W, j = (Math.min(h0 - 1, (y / S) | 0) * w0 + Math.min(w0 - 1, (x / S) | 0)) * 4; if (px[j + 3] < 200) continue; sum[k * 4] += px[j]; sum[k * 4 + 1] += px[j + 1]; sum[k * 4 + 2] += px[j + 2]; sum[k * 4 + 3]++; }
    const cOfK = (k, i) => (sum[k * 4 + 3] >= 4 ? t.hx([sum[k * 4] / sum[k * 4 + 3], sum[k * 4 + 1] / sum[k * 4 + 3], sum[k * 4 + 2] / sum[k * 4 + 3]]) : t.hx(cent[col[i]]));
    const paints = []; for (let k = 1; k <= CC.n; k++) if (best[k] >= 0 && CC.sz[k] >= G.SPK) { const i = at[k], x = i % W, y = (i - x) / W; paints.push({ x: RU(x + .5), y: RU(y + .5), c: cOfK(k, i) }); }
    // ⑩ 스스로 칠해 보기 : 칸이 제 색으로 안 칠해지면 (막 틈으로 샘) = 그 칸 둘레를 닫힌 경계선으로 한 번 더
    prog(.97, '칠해 보며 확인 중…'); await tick();
    { const doc0 = { v: 1, w: w0, h: h0, vb: [w0 / UN, h0 / UN], lines, paints, shapes: [] }, im = PaintRender.fills(doc0, W, H, 1 / G.U).data, bad = new Int32Array(CC.n + 1);
      const hex = i => '#' + [im[i * 4], im[i * 4 + 1], im[i * 4 + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
      for (let i = 0; i < N; i++) { const k = CC.lab[i]; if (!k || CC.sz[k] < G.SPK) continue; if (!im[i * 4 + 3] || hex(i) !== cOfK(k, i)) bad[k]++; }
      let fixed = 0;
      for (let k = 1; k <= CC.n; k++) if (CC.sz[k] >= G.SPK && bad[k] > CC.sz[k] * .3) {
        const m = new Uint8Array(N); for (let i = 0; i < N; i++) if (CC.lab[i] === k) m[i] = 1;
        for (const c of t.contours(m, W, H)) { if (Math.abs(c.A) < G.SPK) continue; if (add(f => { const sg = t.fitClosed(c.P, Object.assign({}, GB, { ERR: GB.ERR * f })); return sg && sg.length ? { d: t.segsD(sg, G.U), h: 1 } : null; })) fixed++; }
      }
      if (fixed) prog(.98, `새는 칸 ${fixed}곳 막았어요`); }
    return fin(paints, []);
  }
  function kind(img) {                                                 // 🤖 그림 보고 추천 : 'line' 선 (칠한 색 거의 없음) · 'both' 선 + 면 · 'plain' 면 (진한 가는 선 없음) · 160px 로 줄여 어림 (빨라요)
    const k = Math.min(1, 160 / Math.max(img.width, img.height)), w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k)), a = img.data, n = w * h, dk = new Uint8Array(n);
    const Ls = new Float32Array(n).fill(-1); let op = 0, nd = 0, nc = 0;   // Ls = 밝기 (-1 = 투명 · 종이)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (Math.min(img.height - 1, Math.floor(y / k)) * img.width + Math.min(img.width - 1, Math.floor(x / k))) * 4; if (a[i + 3] < 128) continue; op++;
      const r = a[i], g = a[i + 1], b = a[i + 2], L = .299 * r + .587 * g + .114 * b, sat = Math.max(r, g, b) - Math.min(r, g, b); if (L >= 232 && sat <= 28) continue; Ls[y * w + x] = L; }
    const v = Ls.filter(q => q >= 0).sort(); if (v.length < op * .005) return 'plain';
    const lim = Math.min(v[Math.floor(v.length * .05)] + 45, 200);     // 선 색 = 그림에서 가장 어두운 쪽 (분홍 선 · 갈색 선도)
    for (let i = 0; i < n; i++) { if (Ls[i] < 0) continue; if (Ls[i] <= lim) { dk[i] = 1; nd++; } else nc++; }
    if (!op || nd < op * .005) return 'plain';
    let core = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (dk[i] && dk[i - 1] && dk[i + 1] && dk[i - w] && dk[i + w] && dk[i - w - 1] && dk[i - w + 1] && dk[i + w - 1] && dk[i + w + 1]) core++; }
    if (core > nd * .6) return 'plain';                                // 진한 색이 굵은 덩어리 = 선이 아니에요
    return nc < op * .03 ? 'line' : 'both';
  }
  window.TraceLine = { run, kind };
})();
