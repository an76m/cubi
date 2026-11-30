/* 🎨 페인트 통 그리기 엔진 (말랑달콤 · 도련 11-29 '사람은 선을 그리고 면은 색을 입혔을 뿐 · 앱 안 스티커 · 밖으로는 json')
   그림 json = { v: 1, w, h (원본 px), vb: [가로, 세로] (단위), lines: [{ d, c, w, z? }], paints: [{ x, y, c }], shapes: [{ d, c }] }
     lines  = 선 (path d · 색 · 굵기) · z = 끝과 끝 사이에 안 보이는 막 (색이 새지 않게 · 그리진 않아요)
              h = 보이지 않는 경계선 (색이 다른 두 칸 사이 · 페인트 막으로만 · c · w 없음)
     paints = 페인트 통 표시 : 그 자리가 든 빈 칸 (선으로 막힌 곳) 을 그 색으로 · 그림 가장자리에 닿은 칸 = 바깥이라 안 칠해요
     shapes = 선이 안 둘러싼 색 (볼터치 · 하이라이트 · 눈 …) · 칠 위 · 선 아래
   그리는 차례 = 페인트 칠 (선 밑으로 조금 넓혀 틈 없게) → 모양 → 선
   window.PaintRender = { render(doc, canvas, scale), fills(doc, W, H, scale) → ImageData, fillsAA(… , k) = k 배로 칠해 줄이기, strokeMask(ctx, lines, scale), svg(doc) → svg 글 }
   svg(doc) = 그림 json → svg 파일 하나 (도련 11-30 '상품공방도 그림판처럼 깔끔한 선') : 칠 = 페인트 칸을 면으로 (가장자리는 선 밑에 숨어서 느슨하게 · js/trace1.js 테두리 · 곡선) → 모양 → 선 (굵기 있는 선 하나 · 둥근 끝) · 전부 벡터 (그림 안 넣어요)
   쓰는 곳 = trace_line.js (칸 찾기) · trace_edit.js (편집 미리보기) · 앱 스티커 (나중) — 한 벌 */
(function () {
  'use strict';
  function strokeMask(ctx, lines, s) {                                 // 선 + 막 (z) 을 검정으로 (칸 나누기용)
    ctx.save(); ctx.setTransform(s, 0, 0, s, 0, 0); ctx.strokeStyle = '#000'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const l of lines) {
      ctx.lineWidth = l.h ? 2.4 / s : Math.max(l.w, 1.5 / s); ctx.stroke(new Path2D(l.d));
      if (l.z) { const e = ends(l.d); if (e) { ctx.lineWidth = Math.max(l.w * .5, 2 / s); ctx.beginPath(); ctx.moveTo(e[0][0], e[0][1]); ctx.lineTo(e[1][0], e[1][1]); ctx.stroke(); } }
    }
    ctx.restore();
  }
  function ends(d) {                                                   // path 맨 첫 점 · 맨 끝 점 (절대 좌표 · ✂️ 로 나뉘어도 처음 선의 두 끝)
    const t = d.match(/[MmLlHhVvCcSsQqZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, first = true, st = null;
    const n = () => +t[i++], num = () => i < t.length && !/[a-z]/i.test(t[i]);
    while (i < t.length) {
      if (/[a-z]/i.test(t[i])) { cmd = t[i++]; if (/z/i.test(cmd)) { x = sx; y = sy; } continue; }
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), k = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4 }[C]; if (!k) { i++; continue; }
      const v = []; for (let j = 0; j < k && num(); j++) v.push(n());
      if (C === 'M') { x = (rel ? x : 0) + v[0]; y = (rel ? y : 0) + v[1]; sx = x; sy = y; if (first) st = [x, y]; first = false; cmd = rel ? 'l' : 'L'; continue; }
      if (C === 'H') x = (rel ? x : 0) + v[0]; else if (C === 'V') y = (rel ? y : 0) + v[0];
      else { x = (rel ? x : 0) + v[k - 2]; y = (rel ? y : 0) + v[k - 1]; }
    }
    return st ? [st, [x, y]] : null;
  }
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function fills(doc, W, H, s) {                                       // 페인트 칠만 (W × H · 단위 × s = px)
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
    strokeMask(cx, doc.lines, s);
    const a = cx.getImageData(0, 0, W, H).data, N = W * H, free = new Uint8Array(N); for (let i = 0; i < N; i++) free[i] = a[i * 4 + 3] < 80 ? 1 : 0;   // 막 = 조금이라도 진하면 (대각선 얇은 막 틈으로 새지 않게)
    const lab = new Int32Array(N), out = new ImageData(W, H), px = out.data, col = new Int32Array(N).fill(-1), cols = [];
    let k = 0;
    for (const p of doc.paints) {
      let X = Math.round(p.x * s), Y = Math.round(p.y * s), at = -1;
      for (let r = 0; r <= 8 && at < 0; r++) for (let dy = -r; dy <= r && at < 0; dy++) for (let dx = -r; dx <= r; dx++) {   // 표시가 선 밑이면 가까운 빈 칸
        const x = X + dx, y = Y + dy; if (x >= 0 && y >= 0 && x < W && y < H && free[y * W + x]) { at = y * W + x; break; }
      }
      if (at < 0 || lab[at]) continue;                                 // 이미 칠한 칸 = 먼저 표시가 이겨요
      k++; const st = [at], got = []; lab[at] = k; let edge = false;
      while (st.length) {
        const i = st.pop(), x = i % W; got.push(i); if (x === 0 || x === W - 1 || i < W || i >= N - W) edge = true;
        if (x > 0 && free[i - 1] && !lab[i - 1]) { lab[i - 1] = k; st.push(i - 1); }
        if (x < W - 1 && free[i + 1] && !lab[i + 1]) { lab[i + 1] = k; st.push(i + 1); }
        if (i >= W && free[i - W] && !lab[i - W]) { lab[i - W] = k; st.push(i - W); }
        if (i < N - W && free[i + W] && !lab[i + W]) { lab[i + W] = k; st.push(i + W); }
      }
      if (edge) continue;                                              // 바깥 (그림 가장자리까지 샘) = 안 칠해요
      const ci = cols.push(rgb(p.c)) - 1; for (const i of got) col[i] = ci;
    }
    const grow = Math.ceil(Math.max(1, ...doc.lines.map((l) => l.w || 0)) * s / 2) + 1;   // 선 밑으로 넓히기 (선이 덮어요 · 틈 없게)
    for (let g = 0; g < grow; g++) {
      const prev = Int32Array.from(col); let any = false;
      for (let i = 0; i < N; i++) { if (prev[i] >= 0 || free[i]) continue; const x = i % W; const c = x > 0 && prev[i - 1] >= 0 ? prev[i - 1] : x < W - 1 && prev[i + 1] >= 0 ? prev[i + 1] : i >= W && prev[i - W] >= 0 ? prev[i - W] : i < N - W && prev[i + W] >= 0 ? prev[i + W] : -1; if (c >= 0) { col[i] = c; any = true; } }
      if (!any) break;
    }
    for (let i = 0; i < N; i++) { const c = col[i]; if (c < 0) continue; const v = cols[c]; px[i * 4] = v[0]; px[i * 4 + 1] = v[1]; px[i * 4 + 2] = v[2]; px[i * 4 + 3] = 255; }
    return out;
  }
  function fillsAA(doc, W, H, s, k) {                                 // k 배로 칠하고 줄여요 (보이지 않는 경계선 = 선이 안 덮으니 계단이 안 보이게)
    k = k || 2; if (k === 1) return fills(doc, W, H, s);
    const big = fills(doc, W * k, H * k, s * k), b = big.data, out = new ImageData(W, H), o = out.data, BW = W * k, kk = k * k;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let r = 0, g = 0, bl = 0, a = 0;
      for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) { const j = ((y * k + dy) * BW + x * k + dx) * 4, al = b[j + 3]; r += b[j] * al; g += b[j + 1] * al; bl += b[j + 2] * al; a += al; }
      const i = (y * W + x) * 4; if (a) { o[i] = r / a; o[i + 1] = g / a; o[i + 2] = bl / a; } o[i + 3] = a / kk;
    }
    return out;
  }
  function render(doc, canvas, scale) {                                // 다 그리기 (앱 스티커) · scale = 원본 px 배율 (1 = 원본 크기)
    const s = (doc.w / doc.vb[0]) * (scale || 1), W = Math.round(doc.vb[0] * s), H = Math.round(doc.vb[1] * s);
    canvas.width = W; canvas.height = H; const cx = canvas.getContext('2d');
    cx.putImageData(fillsAA(doc, W, H, s, 2), 0, 0);
    cx.save(); cx.setTransform(s, 0, 0, s, 0, 0);
    for (const sh of doc.shapes) { cx.fillStyle = sh.c; cx.fill(new Path2D(sh.d)); }
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const l of doc.lines) { if (l.h) continue; cx.strokeStyle = l.c; cx.lineWidth = l.w; cx.stroke(new Path2D(l.d)); }
    cx.restore();
  }
  function svg(doc) {                                                  // 그림 json → svg 글 (칠도 벡터 · Trace1 이 있어야 해요)
    const T = window.Trace1, s = Math.max(1, doc.w / doc.vb[0]), W = Math.round(doc.vb[0] * s), H = Math.round(doc.vb[1] * s), f = fills(doc, W, H, s).data, N = W * H;
    const n2 = v => +(+v).toFixed(2), G = { S: 1, ERR: 1.5, U: 1, SPK: 6 }, by = new Map();
    for (let i = 0; i < N; i++) { if (f[i * 4 + 3] < 128) continue; const k = (f[i * 4] << 16) | (f[i * 4 + 1] << 8) | f[i * 4 + 2]; let m = by.get(k); if (!m) by.set(k, m = new Uint8Array(N)); m[i] = 1; }
    let fill = '';
    for (const [k, m] of by) {
      let d = ''; for (const c of T.contours(m, W, H)) { if (Math.abs(c.A) < G.SPK) continue; const sg = T.fitClosed(c.P, G); if (sg && sg.length) d += T.segsD(sg, 1); }
      if (d) fill += `<path fill="#${k.toString(16).padStart(6, '0')}" d="${d}"/>`;
    }
    const sh = doc.shapes.map(x => `<path fill="${x.c}" d="${x.d}"/>`).join('');
    const ln = doc.lines.filter(l => !l.h).map(l => `<path stroke="${l.c}" stroke-width="${n2(l.w)}" d="${l.d}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${doc.w}" height="${doc.h}" viewBox="0 0 ${n2(doc.vb[0])} ${n2(doc.vb[1])}">` + (fill ? `<g transform="scale(${n2(1 / s * 1e4) / 1e4})">${fill}</g>` : '') + sh + (ln ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${ln}</g>` : '') + '</svg>';
  }
  window.PaintRender = { render, fills, fillsAA, strokeMask, svg };
})();
