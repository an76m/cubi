/* 🖼 → 🌀 1단계 : 그림 그대로 트레이싱 · 자바스크립트판 (말랑달콤 · 도련 11-29 '앱에 넣기 전에 html 을 따로')
   1_그림그대로.py 를 그대로 옮겼어요 (같은 순서 · 같은 기준) → 파이썬 엔진 없이 브라우저에서 바로 (앱 · 태블릿도)
   window.Trace1.run(imageData, opts, onProgress) → Promise<{ svg, colors, w, h, ms }>
   opts : colors 16 · merge 16 (LAB) · err 0 (원본 px · 0 = 알아서) · speck 0 (원본 px² · 0 = 알아서) · speckK 6 (알아서 = speckK × KS²) · liteMerge 0 (아주 밝은 두 색 합치는 거리 · 0 = merge 와 같게) · unit 0 · bg 14 · scale 0
   ① 색 줄이기 (KMeans · LAB) → 가까운 색 합치기 → 두 색 사이 섞인 띠 나누기 → 작은 얼룩 정리 (+ 투명 없는 그림 = 가장자리 바탕 빼기)
   ② 키우기 = 색마다 흐린 투표 → 층 쌓기 (바탕 → 밝은 색 → 진한 선 · 가려질 곳은 아래 층도 채워 단순하게)
   ③ 테두리 (픽셀 경계를 따라 · 안 = 8방향 이어짐 · 구멍은 반대로 돌아요) → 베지어 곡선 맞춤 (Schneider) → 정수 상대 좌표 · 같은 명령 글자 생략
   다른 점 : KMeans 시작점 · 가장 가까운 칸 찾기 (거리 대신 8방향 퍼지기) 가 조금 달라 파이썬과 바이트까지 같지는 않아요 */
(function () {
  'use strict';
  const tick = () => new Promise(r => setTimeout(r, 0));

  /* ---------- 색 ---------- */
  function rgb2lab(r, g, b) {                                          // OpenCV 8비트 LAB (L × 2.55 · a + 128 · b + 128)
    const f = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    const R = f(r), G = f(g), B = f(b);
    let X = (.412453 * R + .357580 * G + .180423 * B) / .950456, Y = .212671 * R + .715160 * G + .072169 * B, Z = (.019334 * R + .119193 * G + .950227 * B) / 1.088754;
    const h = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    const L = Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    return [L * 2.55, 500 * (h(X) - h(Y)) + 128, 200 * (h(Y) - h(Z)) + 128];
  }
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
  const hx = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

  /* ---------- 칸 지도 도구 ---------- */
  function dilateX(m, W, H) {                                          // 십자 3×3 (OpenCV 타원 3)
    const o = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i] || (x && m[i - 1]) || (x < W - 1 && m[i + 1]) || (y && m[i - W]) || (y < H - 1 && m[i + W])) o[i] = 1; }
    return o;
  }
  function erodeCount(m, W, H) {                                       // 십자 3×3 로 깎고 남은 칸 수
    let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i] && x && m[i - 1] && x < W - 1 && m[i + 1] && y && m[i - W] && y < H - 1 && m[i + W]) n++; }
    return n;
  }
  function label(m, W, H, eight) {                                     // 이어진 덩어리 번호 (eight = 8방향) → { lab: Int32Array, n, size: [] }
    const lab = new Int32Array(W * H), size = [0], st = new Int32Array(W * H); let n = 0;
    for (let s = 0; s < W * H; s++) {
      if (!m[s] || lab[s]) continue;
      n++; let top = 0, c = 0; st[top++] = s; lab[s] = n;
      while (top) {
        const i = st[--top], x = i % W, y = (i - x) / W; c++;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !dy) || (!eight && dx && dy)) continue;
          const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const j = Y * W + X; if (m[j] && !lab[j]) { lab[j] = n; st[top++] = j; }
        }
      }
      size.push(c);
    }
    return { lab, n, size };
  }
  function fillholes(m, W, H) {                                        // 바깥에서 (4방향) 못 닿는 빈칸 = 채움
    const out = new Uint8Array(W * H), q = new Int32Array(W * H); let h = 0, t = 0;
    const push = i => { if (!m[i] && !out[i]) { out[i] = 1; q[t++] = i; } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (h < t) { const i = q[h++], x = i % W; if (x) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < W * (H - 1)) push(i + W); }
    for (let i = 0; i < W * H; i++) out[i] = m[i] || !out[i] ? 1 : 0;
    return out;
  }
  function nearestFill(lbl, target, allowed, W, H) {                   // target 칸 = 가장 가까운 allowed 칸의 값 (8방향으로 퍼지기)
    const N = W * H, seen = new Uint8Array(N), q = new Int32Array(N); let h = 0, t = 0;
    for (let i = 0; i < N; i++) if (allowed[i]) { seen[i] = 1; q[t++] = i; }
    if (!t) return;
    while (h < t) {
      const i = q[h++], x = i % W, y = (i - x) / W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const j = Y * W + X; if (!seen[j]) { seen[j] = 1; if (target[j]) lbl[j] = lbl[i]; q[t++] = j; }
      }
    }
  }
  function edt2(m, W, H) {                                             // m 칸까지 거리² (Felzenszwalb) · m 이 없으면 큰 값
    const INF = 1e20, f = new Float64Array(Math.max(W, H)), d = new Float64Array(W * H), v = new Int32Array(Math.max(W, H)), z = new Float64Array(Math.max(W, H) + 1), o = new Float64Array(Math.max(W, H));
    const one = n => {
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) { let s; for (;;) { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s <= z[k] && k > 0) k--; else break; } k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; o[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    };
    for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = m[y * W + x] ? 0 : INF; one(H); for (let y = 0; y < H; y++) d[y * W + x] = o[y]; }
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = d[y * W + x]; one(W); for (let x = 0; x < W; x++) d[y * W + x] = o[x]; }
    return d;
  }

  /* ---------- KMeans (k-means++ · 3번 · 가장 좋은 것) ---------- */
  function kmeans(P, k, seed) {                                        // P = Float32Array (n × 3)
    const n = P.length / 3; let rnd = seed >>> 0;
    const rand = () => { rnd += 0x6D2B79F5; let t = rnd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let best = null;
    for (let run = 0; run < 3; run++) {
      const C = new Float64Array(k * 3), D = new Float64Array(n).fill(Infinity);
      let i0 = Math.floor(rand() * n); C.set([P[i0 * 3], P[i0 * 3 + 1], P[i0 * 3 + 2]], 0);
      for (let c = 1; c < k; c++) {
        let sum = 0;
        for (let i = 0; i < n; i++) { const a = P[i * 3] - C[(c - 1) * 3], b = P[i * 3 + 1] - C[(c - 1) * 3 + 1], e = P[i * 3 + 2] - C[(c - 1) * 3 + 2], dd = a * a + b * b + e * e; if (dd < D[i]) D[i] = dd; sum += D[i]; }
        let r = rand() * sum, pick = n - 1; for (let i = 0; i < n; i++) { r -= D[i]; if (r <= 0) { pick = i; break; } }
        C.set([P[pick * 3], P[pick * 3 + 1], P[pick * 3 + 2]], c * 3);
      }
      const A = new Int32Array(n); let inertia = 0;
      for (let it = 0; it < 100; it++) {
        inertia = 0;
        for (let i = 0; i < n; i++) { let bi = 0, bd = Infinity; for (let c = 0; c < k; c++) { const a = P[i * 3] - C[c * 3], b = P[i * 3 + 1] - C[c * 3 + 1], e = P[i * 3 + 2] - C[c * 3 + 2], dd = a * a + b * b + e * e; if (dd < bd) { bd = dd; bi = c; } } A[i] = bi; inertia += bd; }
        const S = new Float64Array(k * 3), N = new Float64Array(k);
        for (let i = 0; i < n; i++) { const c = A[i]; S[c * 3] += P[i * 3]; S[c * 3 + 1] += P[i * 3 + 1]; S[c * 3 + 2] += P[i * 3 + 2]; N[c]++; }
        let move = 0;
        for (let c = 0; c < k; c++) if (N[c]) for (let j = 0; j < 3; j++) { const v = S[c * 3 + j] / N[c]; move += (v - C[c * 3 + j]) ** 2; C[c * 3 + j] = v; }
        if (move < 1e-4) break;
      }
      if (!best || inertia < best.inertia) best = { C, inertia };
    }
    return best.C;
  }

  /* ---------- 베지어 곡선 맞춤 (trace_common.py 와 같아요) ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, s) => [a[0] * s, a[1] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const norm = a => Math.hypot(a[0], a[1]), unit = a => { const n = norm(a); return n > 1e-9 ? [a[0] / n, a[1] / n] : a; };
  const bez = (c, t) => { const m = 1 - t; return [m * m * m * c[0][0] + 3 * m * m * t * c[1][0] + 3 * m * t * t * c[2][0] + t * t * t * c[3][0], m * m * m * c[0][1] + 3 * m * m * t * c[1][1] + 3 * m * t * t * c[2][1] + t * t * t * c[3][1]]; };
  const bez1 = (c, t) => { const m = 1 - t; return add(add(mul(sub(c[1], c[0]), 3 * m * m), mul(sub(c[2], c[1]), 6 * m * t)), mul(sub(c[3], c[2]), 3 * t * t)); };
  const bez2 = (c, t) => add(mul(add(sub(c[2], mul(c[1], 2)), c[0]), 6 * (1 - t)), mul(add(sub(c[3], mul(c[2], 2)), c[1]), 6 * t));
  function gen(P, u, t1, t2) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0; const p0 = P[0], p3 = P[P.length - 1];
    for (let i = 0; i < P.length; i++) {
      const t = u[i], m = 1 - t, a1 = mul(t1, 3 * t * m * m), a2 = mul(t2, 3 * t * t * m);
      c00 += dot(a1, a1); c01 += dot(a1, a2); c11 += dot(a2, a2);
      const b = bez([p0, p0, p3, p3], t), tmp = sub(P[i], b); x0 += dot(a1, tmp); x1 += dot(a2, tmp);
    }
    const det = c00 * c11 - c01 * c01, seg = norm(sub(p3, p0)); let al, ar;
    if (Math.abs(det) > 1e-12) { al = (x0 * c11 - x1 * c01) / det; ar = (c00 * x1 - c01 * x0) / det; } else al = ar = seg / 3;
    if (al < 1e-6 * seg || ar < 1e-6 * seg) al = ar = seg / 3;
    return [p0, add(p0, mul(t1, al)), add(p3, mul(t2, ar)), p3];
  }
  function chord(P) { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + norm(sub(P[i], P[i - 1]))); const L = d[d.length - 1]; return L > 0 ? d.map(x => x / L) : d; }
  function maxerr(P, c, u) {
    if (P.length <= 2) return [0, P.length >> 1];
    let e = -1, k = 1; for (let i = 1; i < P.length - 1; i++) { const d = norm(sub(bez(c, u[i]), P[i])); if (d > e) { e = d; k = i; } }
    return [e, k];
  }
  function newton(P, c, u) {
    return u.map((t, i) => { const q = sub(bez(c, t), P[i]), q1 = bez1(c, t), q2 = bez2(c, t), num = dot(q, q1), den = dot(q1, q1) + dot(q, q2); const v = Math.abs(den) > 1e-12 ? t - num / den : t; return Math.max(0, Math.min(1, v)); });
  }
  function fit(P, t1, t2, err, depth = 0) {
    if (P.length === 2) { const d = norm(sub(P[1], P[0])) / 3; return [[P[0], add(P[0], mul(t1, d)), add(P[1], mul(t2, d)), P[1]]]; }
    let u = chord(P), c = gen(P, u, t1, t2), [e, i] = maxerr(P, c, u);
    if (e < err) return [c];
    if (e < err * 4) for (let r = 0; r < 12; r++) { u = newton(P, c, u); c = gen(P, u, t1, t2); [e, i] = maxerr(P, c, u); if (e < err) return [c]; }
    if (depth > 40 || P.length < 4) return [c];
    const tc = unit(sub(P[i - 1], P[i + 1]));
    return fit(P.slice(0, i + 1), t1, tc, err, depth + 1).concat(fit(P.slice(i), mul(tc, -1), t2, err, depth + 1));
  }
  function smooth(P, r) {                                              // 닫힌 선 · 이웃 평균
    if (r < 1 || P.length < 2 * r + 2) return P; const n = P.length;
    return P.map((_, i) => { let x = 0, y = 0; for (let k = -r; k <= r; k++) { const q = P[(i + k + n) % n]; x += q[0]; y += q[1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
  }
  function corners(P, ang) {
    const n = P.length, k = Math.max(2, Math.floor(n / 60) + 2), out = [], keep = [];
    for (let i = 0; i < n; i++) { const a = unit(sub(P[i], P[(i - k + n) % n])), b = unit(sub(P[(i + k) % n], P[i])); if (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI > ang) out.push(i); }
    for (const i of out) { if (keep.length && i - keep[keep.length - 1] <= k) continue; keep.push(i); }
    return keep;
  }
  function fitClosed(P0, G) {
    const st = Math.max(1, G.S >> 1); let P = smooth(P0, Math.max(1, G.S >> 1)).filter((_, i) => i % st === 0);
    if (P.length < 4) return null;
    let cs = corners(P, 55);
    if (!cs.length) {
      let s0 = 0; for (let i = 1; i < P.length; i++) if (P[i][1] < P[s0][1]) s0 = i;
      P = P.slice(s0).concat(P.slice(0, s0)); P.push(P[0]); const t = unit(sub(P[1], P[P.length - 2])); return fit(P, t, mul(t, -1), G.ERR);
    }
    const n = P.length; P = P.slice(cs[0]).concat(P.slice(0, cs[0])); cs = cs.map(x => (x - cs[0] + n) % n).concat([n]); const PP = P.concat([P[0]]); let segs = [];
    for (let j = 0; j < cs.length - 1; j++) {
      const seg = PP.slice(cs[j], cs[j + 1] + 1); if (seg.length < 2) continue;
      segs = segs.concat(fit(seg, unit(sub(seg[Math.min(2, seg.length - 1)], seg[0])), unit(sub(seg[Math.max(0, seg.length - 3)], seg[seg.length - 1])), G.ERR));
    }
    return segs;
  }
  function nums(v) { let s = ''; for (const x of v) { const t = String(x); s += (!s || t[0] === '-') ? t : ' ' + t; } return s; }
  function segsD(segs, U) {                                            // 정수 · 상대 좌표 · 같은 명령 글자 생략 (trace_common.segs_d)
    const R = p => [Math.round(p[0] * U), Math.round(p[1] * U)];
    const p0 = R(segs[0][0]); let cur = p0, body = '', last = '';
    const cr = (a, b) => Math.abs(a[0] * b[1] - a[1] * b[0]);
    for (const c of segs) {
      const pts = [R(c[1]), R(c[2]), R(c[3])];
      if (pts.every(p => p[0] === cur[0] && p[1] === cur[1])) continue;
      const e = sub(pts[2], cur), L2 = Math.max(1, norm(e)), straight = cr(e, sub(pts[0], cur)) / L2 <= .6 && cr(e, sub(pts[1], cur)) / L2 <= .6;
      const cmd = straight ? 'l' : 'c', v = straight ? nums(e) : nums(pts.flatMap(p => [p[0] - cur[0], p[1] - cur[1]]));
      body += (cmd === last ? (v[0] === '-' ? '' : ' ') : cmd) + v; last = cmd; cur = pts[2];
    }
    return body ? 'M' + nums(p0) + body + 'z' : '';
  }

  /* ---------- 테두리 (픽셀 경계 따라가기) ---------- */
  function contours(m, W, H) {                                         // → [[x, y] …] 닫힌 선들 · 바깥 = 시계 · 구멍 = 반시계 (안 = 오른쪽) · 넓이 (부호)
    const V = W + 1, E = new Uint8Array(V * (H + 1));                   // 꼭짓점마다 나가는 변 (비트 0 → · 1 ↓ · 2 ← · 3 ↑)
    const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!m[y * W + x]) continue;
      if (!at(x, y - 1)) E[y * V + x] |= 1;
      if (!at(x + 1, y)) E[y * V + x + 1] |= 2;
      if (!at(x, y + 1)) E[(y + 1) * V + x + 1] |= 4;
      if (!at(x - 1, y)) E[(y + 1) * V + x] |= 8;
    }
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], out = [];
    for (let s = 0; s < E.length; s++) {
      while (E[s]) {
        let d = 0; while (!(E[s] & (1 << d))) d++;
        let x = s % V, y = (s - x) / V; const sx = x, sy = y, P = []; let A = 0;
        for (;;) {
          const v = y * V + x; E[v] &= ~(1 << d); P.push([x, y]);
          const nx = x + DX[d], ny = y + DY[d]; A += x * ny - nx * y; x = nx; y = ny;
          const w = y * V + x; if (!E[w] || (x === sx && y === sy)) break;   // 처음 자리로 돌아오면 한 바퀴
          const L = (d + 3) & 3, R = (d + 1) & 3;                       // 왼쪽 먼저 = 안이 8방향으로 이어져요 (OpenCV 와 같아요)
          d = E[w] & (1 << L) ? L : E[w] & (1 << d) ? d : R;
          if (!(E[w] & (1 << d))) break;
        }
        out.push({ P, A: A / 2 });
      }
    }
    return out;
  }
  /* ---------- 🧼 단순하게 (도련 11-30 '뭉개진 건 무시하고 단순화시켜서 트레이싱') ----------
     테두리 하나마다 : ① 거의 원 · 타원 → 타원 ② 거의 (둥근) 사각형 → 둥근 사각형 ③ 나머지 = 꺾인 곳 찾기 → 곧은 곳은 직선 (거의 가로 · 세로면 딱 가로 · 세로) · 굽은 곳만 곡선 (느슨하게)
     AI 가 쓰는 svg 처럼 도형으로 → 점이 적어요 · 원본과 일부러 다르게 만들어서 '바뀐 점 %' 는 커요 */
  const KAP = .5523;
  const area2 = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const lineSeg = (a, b) => [a, add(a, mul(sub(b, a), 1 / 3)), add(a, mul(sub(b, a), 2 / 3)), b];
  const revSegs = S => S.slice().reverse().map(c => [c[3], c[2], c[1], c[0]]);
  const orient = (segs, A) => { const pts = segs.map(c => c[0]); return (area2(pts) > 0) === (A > 0) ? segs : revSegs(segs); };
  function ellOf(P, tol) {                                             // 넓이 · 무게중심 · 2차 모멘트 → 타원 (돌아간 것도)
    let A = 0, cx = 0, cy = 0, xx = 0, yy = 0, xy = 0; const n = P.length;
    for (let i = 0; i < n; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % n], c = x0 * y1 - x1 * y0; A += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c; xx += (x0 * x0 + x0 * x1 + x1 * x1) * c; yy += (y0 * y0 + y0 * y1 + y1 * y1) * c; xy += (x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * c; }
    A /= 2; if (Math.abs(A) < 1) return null; cx /= 6 * A; cy /= 6 * A;
    const sxx = xx / 12 / A - cx * cx, syy = yy / 12 / A - cy * cy, sxy = xy / 24 / A - cx * cy;
    const tr = sxx + syy, dt = Math.sqrt(Math.max(0, (sxx - syy) * (sxx - syy) / 4 + sxy * sxy)), l1 = tr / 2 + dt, l2 = tr / 2 - dt;
    if (l2 <= 0) return null;
    const a = 2 * Math.sqrt(l1), b = 2 * Math.sqrt(l2), th = Math.abs(sxy) < 1e-9 ? (sxx >= syy ? 0 : Math.PI / 2) : Math.atan2(l1 - sxx, sxy);
    const co = Math.cos(th), si = Math.sin(th); let dev = 0;
    for (const p of P) { const dx = p[0] - cx, dy = p[1] - cy, u = dx * co + dy * si, v = -dx * si + dy * co, r = Math.hypot(u / a, v / b); dev = Math.max(dev, Math.abs(r - 1) * Math.min(a, b)); if (dev > tol) return null; }
    const pt = (u, v) => [cx + u * co - v * si, cy + u * si + v * co], k = KAP;
    const segs = [[pt(a, 0), pt(a, k * b), pt(k * a, b), pt(0, b)], [pt(0, b), pt(-k * a, b), pt(-a, k * b), pt(-a, 0)], [pt(-a, 0), pt(-a, -k * b), pt(-k * a, -b), pt(0, -b)], [pt(0, -b), pt(k * a, -b), pt(a, -k * b), pt(a, 0)]];
    if (Math.abs(a - b) < tol) return { kind: 'circle', segs: ellOf.circ(cx, cy, (a + b) / 2) };
    return { kind: 'ellipse', segs };
  }
  ellOf.circ = (cx, cy, r) => { const k = KAP * r; return [[[cx + r, cy], [cx + r, cy + k], [cx + k, cy + r], [cx, cy + r]], [[cx, cy + r], [cx - k, cy + r], [cx - r, cy + k], [cx - r, cy]], [[cx - r, cy], [cx - r, cy - k], [cx - k, cy - r], [cx, cy - r]], [[cx, cy - r], [cx + k, cy - r], [cx + r, cy - k], [cx + r, cy]]]; };
  function rrOf(P, A, tol) {                                           // 가로 · 세로로 선 둥근 사각형 (r = 0 이면 사각형)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return null;
    const r = Math.max(0, Math.min(Math.min(w, h) / 2, Math.sqrt(Math.max(0, (w * h - Math.abs(A)) / (4 - Math.PI)))));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = w / 2 - r, hh = h / 2 - r;
    for (const p of P) { const qx = Math.abs(p[0] - cx) - hw, qy = Math.abs(p[1] - cy) - hh, d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; if (Math.abs(d) > tol) return null; }
    const k = KAP * r, S = [], L = (a, b) => { if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .01) S.push(lineSeg(a, b)); };
    if (r < .5) { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; for (let i = 0; i < 4; i++) S.push(lineSeg(c[i], c[(i + 1) % 4])); return { kind: 'rect', segs: S }; }
    L([x0 + r, y0], [x1 - r, y0]); S.push([[x1 - r, y0], [x1 - r + k, y0], [x1, y0 + r - k], [x1, y0 + r]]);
    L([x1, y0 + r], [x1, y1 - r]); S.push([[x1, y1 - r], [x1, y1 - r + k], [x1 - r + k, y1], [x1 - r, y1]]);
    L([x1 - r, y1], [x0 + r, y1]); S.push([[x0 + r, y1], [x0 + r - k, y1], [x0, y1 - r + k], [x0, y1 - r]]);
    L([x0, y1 - r], [x0, y0 + r]); S.push([[x0, y0 + r], [x0, y0 + r - k], [x0 + r - k, y0], [x0 + r, y0]]);
    return { kind: 'rrect', segs: S };
  }
  function rdp(P, eps) {                                               // 닫힌 선 → 남길 점 번호 (Ramer–Douglas–Peucker)
    const n = P.length; let far = 0, fd = -1; for (let i = 1; i < n; i++) { const d = norm(sub(P[i], P[0])); if (d > fd) { fd = d; far = i; } }
    const keep = new Uint8Array(n); keep[0] = keep[far] = 1;
    const go = (i, j) => { const a = P[i], b = P[j % n], ab = sub(b, a), L = norm(ab) || 1; let k = -1, e = eps; for (let m = i + 1; m < j; m++) { const d = Math.abs(ab[0] * (P[m % n][1] - a[1]) - ab[1] * (P[m % n][0] - a[0])) / L; if (d > e) { e = d; k = m; } } if (k > 0) { keep[k % n] = 1; go(i, k); go(k, j); } };
    go(0, far); go(far, n);
    const out = []; for (let i = 0; i < n; i++) if (keep[i]) out.push(i); return out;
  }
  function simpleFit(P0, A, G) {
    const S = G.S, tol = G.TOL;
    const e = ellOf(P0, tol); if (e) return orient(e.segs, A);
    const r = rrOf(P0, A, tol); if (r) return orient(r.segs, A);
    const st = Math.max(1, S >> 1), P = smooth(P0, S).filter((_, i) => i % st === 0), n = P.length; if (n < 4) return null;
    const V = rdp(P, tol), m = V.length; if (m < 3) return null;
    const turn = j => { const a = unit(sub(P[V[j]], P[V[(j - 1 + m) % m]])), b = unit(sub(P[V[(j + 1) % m]], P[V[j]])); return Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI; };
    const len = j => norm(sub(P[V[(j + 1) % m]], P[V[j]]));
    const isC = V.map((_, j) => turn(j) > 28 || (turn(j) > 12 && Math.min(len(j), len((j - 1 + m) % m)) > 6 * S));   // 꺾인 곳 (곧은 두 변이 만나면 덜 꺾여도)
    const C = []; for (let j = 0; j < m; j++) if (isC[j]) C.push(j);
    if (!C.length) { const PP = P.concat([P[0]]), t = unit(sub(P[1], P[n - 1])); return fit(PP, t, mul(t, -1), G.ERR * 2.5); }
    const K = C.map(j => P[V[j]].slice());                              // 꺾인 점 → 거의 가로 · 세로인 직선이면 딱 맞춰요
    const straight = C.map((j, q) => ((C[(q + 1) % C.length] - j + m) % m) === 1 || C.length === 1 && m === 1);
    for (let q = 0; q < C.length; q++) {
      if (!straight[q]) continue; const a = K[q], b = K[(q + 1) % K.length], d = sub(b, a), ang = Math.abs(Math.atan2(d[1], d[0]) * 180 / Math.PI);
      if (Math.min(ang, 180 - ang) < 7) { const y = (a[1] + b[1]) / 2; a[1] = b[1] = y; } else if (Math.abs(ang - 90) < 7) { const x = (a[0] + b[0]) / 2; a[0] = b[0] = x; }
    }
    const segs = [];
    for (let q = 0; q < C.length; q++) {
      const a = K[q], b = K[(q + 1) % K.length];
      if (straight[q]) { segs.push(lineSeg(a, b)); continue; }
      const i0 = V[C[q]], i1 = V[C[(q + 1) % C.length]], sl = []; for (let i = i0; ; i = (i + 1) % n) { sl.push(P[i]); if (i === i1) break; }
      if (sl.length < 3) { segs.push(lineSeg(a, b)); continue; }
      sl[0] = a; sl[sl.length - 1] = b;
      for (const c of fit(sl, unit(sub(sl[Math.min(2, sl.length - 1)], sl[0])), unit(sub(sl[Math.max(0, sl.length - 3)], sl[sl.length - 1])), G.ERR * 2.5)) segs.push(c);
    }
    return segs;
  }
  function fillD(m, W, H, G) {
    let s = '';
    for (const c of contours(m, W, H)) {
      if (Math.abs(c.A) < G.SPK) continue;
      const segs = G.simple ? simpleFit(c.P, c.A, G) : fitClosed(c.P, G); if (segs && segs.length) s += segsD(segs, G.U);
    }
    return s;
  }

  /* ---------- 층 쌓기 (trace_common.stack) ---------- */
  function stack(lblB, W, H, cent, S) {
    const N = W * H, alpha = new Uint8Array(N), area = {};
    for (let i = 0; i < N; i++) if (lblB[i] >= 0) { alpha[i] = 1; area[lblB[i]] = (area[lblB[i]] || 0) + 1; }
    const present = Object.keys(area).map(Number); if (!present.length) return [];
    const base = present.reduce((a, b) => (area[b] > area[a] ? b : a));
    const order = [base].concat(present.filter(i => i !== base).sort((a, b) => lum(cent[b]) - lum(cent[a])));
    const out = [], full = fillholes(alpha, W, H), r2 = S * S + S;
    for (let k = 0; k < order.length; k++) {
      const i = order[k];
      if (k === 0) { out.push([i, full]); continue; }
      const m = new Uint8Array(N), above = new Uint8Array(N), up = new Set(order.slice(k + 1));
      for (let p = 0; p < N; p++) { if (lblB[p] === i) m[p] = 1; else if (up.has(lblB[p])) above[p] = 1; }
      const d = edt2(m, W, H), m2 = new Uint8Array(N);
      for (let p = 0; p < N; p++) m2[p] = m[p] || (above[p] && d[p] <= r2) ? 1 : 0;
      const fh = fillholes(m2, W, H), holes = new Uint8Array(N); for (let p = 0; p < N; p++) holes[p] = fh[p] && !m2[p] ? 1 : 0;
      const L = label(holes, W, H, false);
      if (L.n) {
        const cov = new Int32Array(L.n + 1); for (let p = 0; p < N; p++) if (L.lab[p] && above[p]) cov[L.lab[p]]++;
        for (let p = 0; p < N; p++) { const h = L.lab[p]; if (h && cov[h] >= L.size[h] * .98) m2[p] = 1; }
      }
      for (let p = 0; p < N; p++) m2[p] &= full[p];
      out.push([i, m2]);
    }
    return out;
  }

  /* ---------- 1단계 ① 색 정리 (선 그리기 · trace_line.js 도 같이 써요) ---------- */
  async function prep(img, o = {}, prog = () => {}) {
    const t0 = performance.now(), w0 = img.width, h0 = img.height, N0 = w0 * h0, px = img.data;
    const O = Object.assign({ colors: 16, merge: 16, err: 0, speck: 0, unit: 0, bg: 14, scale: 0 }, o);
    const S = O.scale || Math.max(2, Math.min(8, Math.round(1000 / Math.max(w0, h0))));
    const UN = O.unit || (Math.max(w0, h0) <= 400 ? .5 : 1), KS = Math.max(1, Math.max(w0, h0) / 300);
    const err = O.err || Math.round(.7 * Math.pow(KS, .4) * 100) / 100, speck = O.speck || Math.round((O.speckK || 6) * KS * KS);   // speckK = 얼룩 크기 배율 (✒️ 선 그리기 = 2 · 나사 가운데 같은 작은 점을 남겨요)
    const G = { S, ERR: err * S, U: 1 / (UN * S), SPK: speck * S * S };
    prog(.02, '색 읽는 중…'); await tick();
    const lab = new Float32Array(N0 * 3), alpha = new Uint8Array(N0);
    const cache = new Map();
    for (let i = 0; i < N0; i++) {
      alpha[i] = px[i * 4 + 3] > 127 ? 1 : 0;
      const key = (px[i * 4] << 16) | (px[i * 4 + 1] << 8) | px[i * 4 + 2]; let L = cache.get(key);
      if (!L) { L = rgb2lab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); cache.set(key, L); }
      lab[i * 3] = L[0]; lab[i * 3 + 1] = L[1]; lab[i * 3 + 2] = L[2];
    }
    const LAB = i => [lab[i * 3], lab[i * 3 + 1], lab[i * 3 + 2]];
    if (alpha.every(v => v) && O.bg) {                                 // 투명 없는 그림 = 가장자리에 닿은 바탕을 빼요
      const cn = [0, w0 - 1, (h0 - 1) * w0, N0 - 1].map(LAB), c0 = [0, 1, 2].map(j => { const v = cn.map(c => c[j]).sort((a, b) => a - b); return (v[1] + v[2]) / 2; });
      if (Math.max(...cn.map(c => d3(c, c0))) < O.bg) {
        const near = new Uint8Array(N0); for (let i = 0; i < N0; i++) near[i] = d3(LAB(i), c0) < O.bg ? 1 : 0;
        const L = label(near, w0, h0, true), edge = new Set();
        for (let x = 0; x < w0; x++) { edge.add(L.lab[x]); edge.add(L.lab[N0 - w0 + x]); } for (let y = 0; y < h0; y++) { edge.add(L.lab[y * w0]); edge.add(L.lab[y * w0 + w0 - 1]); }
        edge.delete(0); for (let i = 0; i < N0; i++) if (edge.has(L.lab[i])) alpha[i] = 0;
      }
    }
    // ① 색 줄이기
    prog(.08, '색 줄이는 중…'); await tick();
    const on = []; for (let i = 0; i < N0; i++) if (alpha[i]) on.push(i);
    if (!on.length) throw new Error('그림이 비어 있어요');
    const step = Math.max(1, Math.floor(on.length / 60000)), smp = new Float32Array(Math.ceil(on.length / step) * 3);
    for (let j = 0, k = 0; j < on.length; j += step, k++) smp.set([lab[on[j] * 3], lab[on[j] * 3 + 1], lab[on[j] * 3 + 2]], k * 3);
    const C = kmeans(smp, Math.min(O.colors, on.length), 0), kk = C.length / 3;
    const lbl = new Int32Array(N0).fill(-1);
    for (const i of on) { let bi = 0, bd = Infinity; for (let c = 0; c < kk; c++) { const a = lab[i * 3] - C[c * 3], b = lab[i * 3 + 1] - C[c * 3 + 1], e = lab[i * 3 + 2] - C[c * 3 + 2], dd = a * a + b * b + e * e; if (dd < bd) { bd = dd; bi = c; } } lbl[i] = bi; }
    let cent, labc, cnt;
    const stats = () => {
      const s = {}; for (let i = 0; i < N0; i++) { const l = lbl[i]; if (l < 0) continue; const a = s[l] || (s[l] = [0, 0, 0, 0, 0, 0, 0]); a[0] += px[i * 4]; a[1] += px[i * 4 + 1]; a[2] += px[i * 4 + 2]; a[3] += lab[i * 3]; a[4] += lab[i * 3 + 1]; a[5] += lab[i * 3 + 2]; a[6]++; }
      cent = {}; labc = {}; cnt = {}; for (const l in s) { const a = s[l]; cent[l] = [a[0] / a[6], a[1] / a[6], a[2] / a[6]]; labc[l] = [a[3] / a[6], a[4] / a[6], a[5] / a[6]]; cnt[l] = a[6]; }
    };
    stats();
    for (;;) {                                                          // 가장 가까운 두 색부터 (작은 쪽이 큰 쪽으로)
      const ks = Object.keys(cent).map(Number); let best = null;
      for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) { const d = d3(labc[ks[a]], labc[ks[b]]), lite = O.liteMerge && labc[ks[a]][0] > 225 && labc[ks[b]][0] > 225; if (d < (lite ? O.liteMerge : O.merge) && (!best || d < best[0])) best = [d, ks[a], ks[b]]; }   // liteMerge = 아주 밝은 두 색은 이 거리보다 가까울 때만 합쳐요 (반짝이 흰색 · 크림)
      if (!best) break;
      const [, a, b] = best, keep = cnt[a] >= cnt[b] ? a : b, drop = keep === a ? b : a;
      for (let i = 0; i < N0; i++) if (lbl[i] === drop) lbl[i] = keep; stats();
    }
    prog(.2, '섞인 띠 나누는 중…'); await tick();
    const blends = () => {                                              // 두 색 사이 가는 띠 (안티에일리어싱) = 진짜 색이 아니에요
      const ks = Object.keys(cent).map(Number), dil = {}, res = [];
      const mOf = l => { const m = new Uint8Array(N0); for (let i = 0; i < N0; i++) if (lbl[i] === l) m[i] = 1; return m; };
      const D = l => dil[l] || (dil[l] = dilateX(mOf(l), w0, h0));
      for (const c of ks) {
        const m = mOf(c), n = cnt[c];
        if (erodeCount(m, w0, h0) > n * .4) continue;
        let hit = null;
        for (const a of ks) { for (const b of ks) {
          if (a === c || b === c || a === b || a > b) continue;
          const ab = sub3(labc[b], labc[a]), L = dot3(ab, ab); if (L < 1) continue;
          const t = dot3(sub3(labc[c], labc[a]), ab) / L; if (!(t > .12 && t < .88)) continue;
          if (d3([labc[a][0] + t * ab[0], labc[a][1] + t * ab[1], labc[a][2] + t * ab[2]], labc[c]) > 9) continue;
          const na = D(a), nb = D(b); let k2 = 0; for (let i = 0; i < N0; i++) if (m[i] && na[i] && nb[i]) k2++;
          if (k2 > n * .45) { hit = [c, a, b]; break; }
        } if (hit) break; }
        if (hit) res.push(hit);
      }
      return res;
    };
    for (let r = 0; r < 4; r++) {
      const bl = blends(); if (!bl.length) break;
      for (const [c, a, b] of bl) for (let i = 0; i < N0; i++) if (lbl[i] === c) lbl[i] = d3(LAB(i), labc[a]) <= d3(LAB(i), labc[b]) ? a : b;
      stats();
    }
    prog(.3, '작은 얼룩 정리 중…'); await tick();
    const tgt = new Uint8Array(N0);
    for (const l of Object.keys(cent).map(Number)) {
      const m = new Uint8Array(N0); for (let i = 0; i < N0; i++) if (lbl[i] === l) m[i] = 1;
      const L = label(m, w0, h0, true); for (let i = 0; i < N0; i++) if (L.lab[i] && L.size[L.lab[i]] < speck) tgt[i] = 1;
    }
    for (let i = 0; i < N0; i++) if (tgt[i]) lbl[i] = -2;
    const okc = new Uint8Array(N0); for (let i = 0; i < N0; i++) okc[i] = lbl[i] >= 0 ? 1 : 0;
    nearestFill(lbl, tgt, okc, w0, h0); for (let i = 0; i < N0; i++) if (!alpha[i]) lbl[i] = -1;
    stats();
    return { w0, h0, S, UN, KS, err, speck, G, lbl, cent, labc, alpha, px, t0 };
  }
  /* ---------- 1단계 ② 키우기 = 색마다 흐린 투표 → 키운 칸 지도 ---------- */
  async function vote(Q, prog = () => {}) {
    const { w0, h0, S, lbl, cent } = Q;
    const W = w0 * S, H = h0 * S, N = W * H, sg = .5 * S, rad = Math.ceil(sg * 3), ker = [];
    for (let k = -rad; k <= rad; k++) ker.push(Math.exp(-k * k / (2 * sg * sg))); const ks0 = ker.reduce((a, b) => a + b); for (let k = 0; k < ker.length; k++) ker[k] /= ks0;
    const labs = [-1].concat(Object.keys(cent).map(Number)), bestV = new Float32Array(N).fill(-1), lblB = new Int32Array(N).fill(-1);
    const tmp = new Float32Array(W * h0), vv = new Float32Array(N);
    for (let li = 0; li < labs.length; li++) {
      prog(.35 + .3 * li / labs.length, `키우는 중… ${li + 1} / ${labs.length}`); await tick();
      const l = labs[li];
      for (let y = 0; y < h0; y++) for (let X = 0; X < W; X++) {      // 가로 : 키우고 흐리기
        let s = 0; for (let k = -rad; k <= rad; k++) { const xx = Math.min(W - 1, Math.max(0, X + k)); if (lbl[y * w0 + ((xx / S) | 0)] === l) s += ker[k + rad]; } tmp[y * W + X] = s;
      }
      for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {       // 세로
        let s = 0; for (let k = -rad; k <= rad; k++) { const yy = Math.min(H - 1, Math.max(0, Y + k)); s += ker[k + rad] * tmp[((yy / S) | 0) * W + X]; } vv[Y * W + X] = s;
      }
      for (let i = 0; i < N; i++) if (vv[i] > bestV[i]) { bestV[i] = vv[i]; lblB[i] = l; }
    }
    return { W, H, lblB };
  }
  /* ---------- 1단계 (면 그대로) ---------- */
  async function run(img, o = {}, prog = () => {}) {
    if (o.simple) o = Object.assign({ speckK: 14 }, o);                     // 🧼 단순하게 = 작은 얼룩 더 지워요
    const Q = await prep(img, o, prog), { w0, h0, S, UN, G, cent, t0 } = Q, { W, H, lblB } = await vote(Q, prog);
    if (o.simple) Object.assign(G, { simple: true, TOL: (o.tol || 1.4) * S });
    // ③ 층 쌓기 → 곡선 → SVG
    prog(.7, '층 쌓는 중…'); await tick();
    const lay = stack(lblB, W, H, cent, S), parts = [];
    for (let k = 0; k < lay.length; k++) {
      prog(.75 + .24 * k / lay.length, `곡선 맞추는 중… ${k + 1} / ${lay.length}`); await tick();
      const d = fillD(lay[k][1], W, H, G); if (d) parts.push(`<path fill="${hx(cent[lay[k][0]])}" d="${d}"/>`);
    }
    const f = v => +v.toFixed(3);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w0}" height="${h0}" viewBox="0 0 ${f(w0 / UN)} ${f(h0 / UN)}">` + parts.join('') + '</svg>';
    prog(1, '다 됐어요');
    return { svg, colors: parts.length, w: w0, h: h0, ms: Math.round(performance.now() - t0) };
  }
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  window.Trace1 = { run, prep, vote, fit, segsD, contours, fitClosed, smooth, edt2, label, nearestFill, fillholes, hx, lum, unit };   // prep · vote · 도구 = 선 그리기 (trace_line.js) 도 같이                       // fit · segsD = 2단계 · 점 고치기도 같이 쓸 수 있게
})();
