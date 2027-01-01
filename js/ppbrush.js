'use strict';
/* 말랑달콤 다이어리 - js/ppbrush.js
   🖌 그림 붓 · 도장 · 채우기 · 올가미
   쓰는 부품 : padpaint · ppview · pplayer · ppui · ppcolor · pphist · ppvec */

    /* ================= 🖌️ 그림 붓 ================= */
    function brushOf() {                                                       // 지금 도구 → 붓 설정
        const t = ppP.tool, b = t === 'brush' ? ppP.brush : t === 'pencil' ? 'pencil' : t === 'dot' ? 'pixel' : t === 'marker' ? 'hi' : t === 'air' ? 'air' : t === 'erase' ? 'erase' : t === 'stamp' ? 'stamp' : 'round';
        const R = { pencil: { hard: 1, sp: .15, min: .6, grain: 1 }, round: { sp: .1, taper: 1 }, water: { a: .1, sp: .08, soft: 1 }, crayon: { tex: 1, sp: .2 }, hi: { flat: 1, comp: 'multiply', a: .55, sp: .08, pool: 1 }, glit: { sp: .12, glit: 1 }, air: { air: 1 }, erase: { sp: .1 }, stamp: { stamp: 1, sp: 1.5 }, pixel: { pix: 1, sp: .3 } }[b] || {};
        return Object.assign({ k: b }, R);
    }
    /* 🖼 내 그림 스탬프 (도련 12-16 '자신이 그린걸 스템프로 찍을 수 있었으면') : ➰ 올가미로 떼어 낸 그림 · 없으면 고른 레이어 그림 → 스탬프 · 도안 / 설정.json 에 기억 (js/drive.js dzSet · 8개까지) */
    const MYST_K = 'malang_pp_mystamps';
    function myStamps() { if (ppP.myStamps) return ppP.myStamps; ppP.myStamps = []; try { (JSON.parse(localStorage.getItem(MYST_K) || '[]')).forEach(q => { const m = { id: q.id, u: q.u, c: null }; const im = new Image(); im.onload = () => { const c = mkCv(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); m.c = c; if (ppP.tool === 'stamp') paintTools(); }; im.src = q.u; ppP.myStamps.push(m); }); } catch (e) { } return ppP.myStamps; }
    window.addEventListener('dzset', () => { ppP.ui = null; ppP.myStamps = null; if (ppP.on) { uiApply(); myPaint(); if (ppP.tool === 'stamp') paintTools(); } });   // ⚙ 다른 기기에서 고친 설정을 받았어요 (js/drive.js dzSetPull)
    function myStampKeep() { try { localStorage.setItem(MYST_K, JSON.stringify(myStamps().map(m => ({ id: m.id, u: m.u })))); if (window.dzSetTouch) dzSetTouch(); } catch (e) { ppSay('🖼 이 기기에 기억할 자리가 모자라요 · 지금만 쓸 수 있어요'); } }
    function myStampUI() {
        const M = myStamps();
        return `<h4>🖼 내 그림 스탬프</h4><div class="pp-chips pick pp-myst">${M.map(m => `<button type="button" data-stk="my${m.id}" class="${ppP.stampK === 'my' + m.id ? 'on' : ''}" title="내 그림 스탬프">${m.u ? `<img src="${m.u}" alt="">` : '…'}<i data-stdel="${m.id}" title="지우기">✕</i></button>`).join('')}<button type="button" data-stmk="1" class="pp-mystmk">＋ 내 그림으로 만들기</button>${M.length ? `<button type="button" data-sttint="1" class="${ppP.stampTint ? 'on' : ''}">🎨 고른 색으로 찍기</button>` : ''}</div>`;
    }
    function myStampMake() {
        const f = ppP.fl, src = f ? f.cv : ppP.flStamp ? ppP.flStamp : (ppP.cur && ppP.cur.type !== 'paper' ? layerImg(ppP.cur) : null); if (!src) { ppSay('🖼 그림을 그린 레이어를 고르거나 ➰ 올가미로 떼어 내요'); return; }
        const W = src.width, H = src.height, dt = src.getContext ? src.getContext('2d').getImageData(0, 0, W, H).data : null; if (!dt) return;
        let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dt[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) { ppSay('🖼 그린 그림이 없어요'); return; }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 256 / Math.max(w, h)), c = mkCv(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); c.getContext('2d').drawImage(src, x0, y0, w, h, 0, 0, c.width, c.height);
        const M = myStamps(), id = Date.now() % 1e9; M.unshift({ id, c, u: c.toDataURL('image/png') }); M.splice(8); myStampKeep();
        if (f) commitFloat(); ppP.flStamp = null; ppP.stampK = 'my' + id; if (ppP.tool !== 'stamp') setTool('stamp'); paintTools(); ppSay('🖼 내 그림 스탬프를 만들었어요 · 종이를 눌러 찍어요');
    }
    function myStampDel(id) { const M = myStamps(), i = M.findIndex(m => m.id === id); if (i < 0) return; M.splice(i, 1); myStampKeep(); if (ppP.stampK === 'my' + id) ppP.stampK = 'heart'; paintTools(); }
    function myTint(m, col) { if (m.tc && m.tcol === col) return m.tc; const c = mkCv(m.c.width, m.c.height), x = c.getContext('2d'); x.drawImage(m.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); m.tc = c; m.tcol = col; return c; }
    function stampPath(k) {                                                    // ⭐ 스탬프 모양 (반지름 1)
        const q = new Path2D();
        if (k === 'heart') { q.moveTo(0, .9); q.bezierCurveTo(-1.3, -.05, -.9, -1.15, 0, -.45); q.bezierCurveTo(.9, -1.15, 1.3, -.05, 0, .9); }
        else if (k === 'star') for (let i = 0; i < 10; i++) { const rr = i % 2 ? .45 : 1, a = -Math.PI / 2 + i * Math.PI / 5; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        else if (k === 'spark') for (let i = 0; i < 8; i++) { const rr = i % 2 ? .22 : 1, a = -Math.PI / 2 + i * Math.PI / 4; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        else if (k === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; q.moveTo(Math.cos(a) * .55 + .42, Math.sin(a) * .55); q.arc(Math.cos(a) * .55, Math.sin(a) * .55, .42, 0, 7); } }
        else if (k === 'drop') { q.moveTo(0, -1); q.bezierCurveTo(.4, -.4, .75, 0, .75, .3); q.arc(0, .3, .75, 0, Math.PI); q.bezierCurveTo(-.75, 0, -.4, -.4, 0, -1); }
        else q.arc(0, 0, 1, 0, 7);
        q.closePath(); return q;
    }
    const dotS = () => Math.max(2, Math.round(ppP.size / 2) * 2);   // 🟪 도트 한 칸 크기
    function ppDab(x, px, py, r, B, col) {
        if (B.pix) { const s = dotS(), X = Math.floor(px / s) * s, Y = Math.floor(py / s) * s; x.globalAlpha = 1; x.fillStyle = col; x.fillRect(X, Y, s, s); return; }   // 👾 픽셀 아트 = 칸에 딱 · 번짐 없이
        if (B.stamp && /^my/.test(ppP.stampK || '')) { const m = (ppP.myStamps || []).find(q => 'my' + q.id === ppP.stampK); if (m && m.c) { const j = ppP.stampJ !== false, k = j ? .7 + Math.random() * .5 : 1, c = m.c, f = 2 * r * k / Math.max(c.width, c.height); x.save(); x.translate(px + (j ? (Math.random() - .5) * r : 0), py + (j ? (Math.random() - .5) * r : 0)); x.rotate(j ? (Math.random() - .5) * 1.2 : 0); x.scale(f, f); x.drawImage(ppP.stampTint ? myTint(m, col) : c, -c.width / 2, -c.height / 2); x.restore(); return; } }   // 🖼 내 그림 스탬프 (도련 12-16 '자신이 그린걸 스템프로') · 🎨 고른 색으로 = 모양만 따서 지금 색
        if (B.stamp) { const j = ppP.stampJ !== false, k = j ? .6 + Math.random() * .7 : 1; x.save(); x.translate(px + (j ? (Math.random() - .5) * r : 0), py + (j ? (Math.random() - .5) * r : 0)); x.rotate(j ? (Math.random() - .5) * 1.4 : 0); x.scale(r * k, r * k); x.fillStyle = col; x.fill(stampPath(ppP.stampK || 'heart')); x.restore(); return; }
        if (B.air) { const sf = .35 + .65 * ppP.soft, fl = ppP.flow == null ? .12 : ppP.flow, [R, G, Bc] = ppHexRgb(col), g = x.createRadialGradient(px, py, r * (1 - sf) * .95, px, py, r);   // 💨 에어 = 포토샵 에어브러시처럼 부드러운 둥근 점을 연하게 · 누르고 있으면 쌓여요 (도련 11-29 · 예전 = 아주 작은 점이 거의 안 보였어요)
            g.addColorStop(0, `rgba(${R},${G},${Bc},${fl})`); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
            x.fillStyle = `rgba(${R},${G},${Bc},${Math.min(.9, fl * 3)})`; for (let i = 0, n = 3 + r * .18; i < n; i++) { const a = Math.random() * 6.283, dd = r * (.35 + Math.pow(Math.random(), .6) * .95), s2 = .5 + Math.random() * Math.max(.6, r * .025); x.fillRect(px + Math.cos(a) * dd, py + Math.sin(a) * dd, s2, s2); } return; }   // 💨 가장자리에 고운 입자가 흩날려요 (진짜 에어브러시처럼 · 도련 12-16 '도구 차이')
        if (B.tex) { for (let i = 0; i < Math.max(6, r * 2); i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; x.globalAlpha = .5 + Math.random() * .5; x.fillStyle = col; x.fillRect(px + Math.cos(a) * d, py + Math.sin(a) * d, 1.4 + Math.random(), 1.4 + Math.random()); } x.globalAlpha = 1; return; }
        if (B.flat) { const sf = ppP.soft; if (sf > .02) { const [R, G, Bc] = ppHexRgb(col); const rr = r * (1 + sf * .5); x.save(); x.translate(px, py); x.rotate(-.6); x.scale(.38, 1); const g = x.createRadialGradient(0, 0, rr * (1 - sf) * .95, 0, 0, rr); g.addColorStop(0, col); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, 6.283); x.fill(); x.restore(); } else { x.save(); x.translate(px, py); x.rotate(-.6); x.fillStyle = col; x.fillRect(-r * .2, -r, r * .4, r * 2); x.restore(); } return; }   // 🖍 비스듬한 납작 촉 (도련 12-16 · 가로로 그으면 굵고 · 세로로 그으면 가늘어요)   // 🖍 형광펜 끝 · 가장자리 부드럽게 (도련 11-29)
        const soft = B.hard ? 0 : B.soft != null ? B.soft : ppP.soft;
        if (soft > .02) { const g = x.createRadialGradient(px, py, r * (1 - soft) * .95, px, py, r); const [R, G, Bc] = ppHexRgb(col); g.addColorStop(0, `rgba(${R},${G},${Bc},${B.a || 1})`); g.addColorStop(1, `rgba(${R},${G},${Bc},0)`); x.fillStyle = g; }
        else { x.globalAlpha = B.a && !B.flat ? B.a : 1; x.fillStyle = col; }
        x.beginPath(); x.arc(px, py, Math.max(.4, r), 0, 6.283); x.fill(); x.globalAlpha = 1;
        if (B.glit && Math.random() < .25) { x.fillStyle = '#fff'; const a = Math.random() * 6.283, d = Math.random() * r * 1.2; ppStar(x, px + Math.cos(a) * d, py + Math.sin(a) * d, 1.5 + Math.random() * 2.5); }
    }
    function ppStar(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * .35 : r, a = i * Math.PI / 4; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    function brushPreview(c, k) {
        const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); const save = ppP.brush; ppP.brush = k; const t = ppP.tool; ppP.tool = 'brush'; const B = brushOf(); ppP.tool = t; ppP.brush = save;
        const s = mkCv(c.width, c.height), sx = s.getContext('2d'), col = { pencil: '#5b3f4a', round: '#ff5d8f', water: '#4aa8ff', crayon: '#ff9a3c', hi: '#ffd23f', glit: '#9b7bff' }[k];
        let last = null; for (let i = 0; i <= 60; i++) { const tt = i / 60, px = 12 + tt * 136, py = 26 + Math.sin(tt * 6.283) * 12, r = k === 'pencil' ? 1.4 : k === 'hi' ? 7 : 5;
            if (last) { const d = Math.hypot(px - last[0], py - last[1]), n = Math.max(1, Math.ceil(d / Math.max(.6, r * (B.sp || .12)))); for (let j = 1; j <= n; j++) ppDab(sx, last[0] + (px - last[0]) * j / n, last[1] + (py - last[1]) * j / n, r, B, col); } last = [px, py]; }
        x.globalAlpha = B.a && B.comp ? B.a : 1; x.drawImage(s, 0, 0);
    }
    function strokeStart(e, p) {
        pxAuto(); const L = ppP.cur; if (!canPaint(L)) return false;
        if (ppP.tool === 'smudge') { histPx(L); ppP.drag = { smudge: 1, last: p, pen: e.pointerType === 'pen' }; smudgeTo(p, e.pressure); return true; }   // 👆 문지르기 = 레이어 위 색을 끌고 가요
        const B = brushOf(), cv = ppTmp(); const x = cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H);
        histPx(L);
        ppP.drag = { stroke: 1, B, cv, last: p, sm: { x: p.x, y: p.y }, erase: B.k === 'erase' || (!!B.pix && !!ppP.dotEr), alpha: ppP.op * (B.comp ? (B.a || 1) : 1), comp: L.aLock ? 'source-atop' : (B.comp || 'source-over'), pen: e.pointerType === 'pen', p0: { x: p.x, y: p.y }, pts: ppP.qshape !== false && ['brush', 'pencil', 'marker'].includes(ppP.tool) && !B.pix ? [{ x: p.x, y: p.y }] : null };
        ppStroke(p, e.pressure);
        if (B.air) ppP.drag.airT = setInterval(() => { if (ppP.drag && ppP.drag.stroke) { airDab(ppP.drag.sm); renderAll(); } }, 40);
        return true;
    }
    function symPts(px, py, cx = ppP.W / 2, cy = ppP.H / 2) {                        // ⇋ 좌우 · 🌸 만화경 (돌리고 뒤집기) = 같이 그릴 자리
        const o = []; if (ppP.sym) o.push([2 * cx - px, py]);
        if (ppP.symN) { const n = ppP.symN; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, co = Math.cos(a), si = Math.sin(a); [[px, py], [2 * cx - px, py]].forEach(([u, v], m) => { if (!i && !m) return; const dx = u - cx, dy = v - cy; o.push([cx + dx * co - dy * si, cy + dx * si + dy * co]); }); } }
        return o;
    }
    function symShps(s) {                                                      // ⇋ 🌸 곡선 길 → 같이 그릴 길 (점 · 손잡이 같이)
        if (!s || s.k !== 'path') return []; return symPts(0, 0).map((_, j) => { const T = q => { if (!q) return null; const a = symPts(q.x, q.y)[j]; return { x: a[0], y: a[1] }; }, c = ppClone(s); c.id = ppUid++; c.pts = s.pts.map(a => Object.assign(T(a), { hi: T(a.hi), ho: T(a.ho), sm: a.sm })); return c; });
    }
    function symAdd(L, s) { if (L && L.shapes && L.shapes.includes(s)) L.shapes.push(...symShps(s)); }
    function airDab(p) { const d = ppP.drag, x = d.cv.getContext('2d'), r = Math.max(1, ppP.size * .6); wdab(x, p.x, p.y, r, d.B, ppP.color); symPts(p.x, p.y).forEach(([u, v]) => wdab(x, u, v, r, d.B, ppP.color)); }
    function wdab(x, px, py, r, B, col) {                                      // 🔁 이어그리기 (🎀 테이프) = 끝을 넘은 붓 자국은 반대쪽에도 · 칸이 이어져 보여요
        ppDab(x, px, py, r, B, col);
        if (!ppP.wrap) return; const m = r * 1.4 + 2;
        if (px < m) ppDab(x, px + ppP.W, py, r, B, col); if (px > ppP.W - m) ppDab(x, px - ppP.W, py, r, B, col);
    }
    function smudgeTo(p, pressure) {                                           // 👆 문지르기 (도련 12-16 '문지른다는 느낌') : 포토샵 손가락 도구처럼 = 손끝에 묻은 색 (투명도 같이) 을 끌고 가며 · 지나가는 자리의 원래 색이 손끝에 섞여서 점점 옅어져요
        const d = ppP.drag, L = ppP.cur, lx = L.cv.getContext('2d'), r = Math.max(3, ppP.size / 2), D = Math.ceil(r * 2) + 1, a = d.last, dd = Math.hypot(p.x - a.x, p.y - a.y), sp = Math.max(.7, r * .08), T0 = [];   // 늘 같은 간격으로 (이벤트마다 간격이 달라지면 줄무늬가 생겨요)
        if (!d.carry) T0.push(0); else { let u = sp - (d.rem || 0); for (; u <= dd; u += sp) T0.push(u / Math.max(dd, 1e-6)); d.rem = dd - (u - sp); }
        const k0 = ppP.smk == null ? .6 : ppP.smk, k = Math.min(.97, (.45 + .5 * k0) * (d.pen ? .5 + .5 * Math.max(.1, pressure || .5) : 1)), lock = L.aLock;
        if (!d.fall || d.fall.D !== D) { const f = new Float32Array(D * D); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const q = Math.hypot(x - r, y - r) / r; const t = Math.max(0, (q - .45) / .55); f[y * D + x] = q >= 1 ? 0 : 1 - t * t * (3 - 2 * t); } f.D = D; d.fall = f; d.carry = null; }
        const F = d.fall;
        for (const f of T0) { const cx = Math.round(a.x + (p.x - a.x) * f - r), cy = Math.round(a.y + (p.y - a.y) * f - r);
            const img = lx.getImageData(cx, cy, D, D), q = img.data;
            if (!d.carry) { const c = new Float32Array(D * D * 4); for (let j = 0; j < D * D; j++) { const al = q[j * 4 + 3] / 255; c[j * 4] = q[j * 4] * al; c[j * 4 + 1] = q[j * 4 + 1] * al; c[j * 4 + 2] = q[j * 4 + 2] * al; c[j * 4 + 3] = al; } d.carry = c; d.orig = lx.getImageData(0, 0, ppP.W, ppP.H).data; continue; }   // 처음 = 누른 자리 색을 손끝에 묻혀요
            const c = d.carry, O = d.orig, W = ppP.W, H = ppP.H;
            for (let j = 0; j < D * D; j++) { const w = F[j]; if (!w) continue; const o = j * 4, al = q[o + 3] / 255, pr = q[o] * al, pg = q[o + 1] * al, pb = q[o + 2] * al, t = k * w;
                const nr = pr + (c[o] - pr) * t, ng = pg + (c[o + 1] - pg) * t, nb = pb + (c[o + 2] - pb) * t, na = lock ? al : al + (c[o + 3] - al) * t * (c[o + 3] < .06 && al > .06 ? .3 : 1);   // 손끝 색 → 종이 (세기만큼) · 빈 손끝으로 밀어도 그림이 덜 지워져요
                const X = cx + j % D, Y = cy + ((j / D) | 0), oi = (X >= 0 && Y >= 0 && X < W && Y < H) ? (Y * W + X) * 4 : -1, oa = oi < 0 ? 0 : O[oi + 3] / 255, u = (1 - k) * .16;
                c[o] += ((oi < 0 ? 0 : O[oi] * oa) - c[o]) * u; c[o + 1] += ((oi < 0 ? 0 : O[oi + 1] * oa) - c[o + 1]) * u; c[o + 2] += ((oi < 0 ? 0 : O[oi + 2] * oa) - c[o + 2]) * u; c[o + 3] += ((lock ? al : oa) - c[o + 3]) * u;   // 처음 그림 (문지르기 전) 색이 손끝에 조금씩 묻어요 → 빈 곳으로 갈수록 옅어져요
                const A = lock ? al : na, Z = Math.max(A, .002), dz = Math.random(); if (A > .002) { q[o] = nr / Z + dz - .5; q[o + 1] = ng / Z + dz - .5; q[o + 2] = nb / Z + dz - .5; } q[o + 3] = Math.floor(A * 255 + dz); }   // 🎲 반올림을 흩뜨려서 줄무늬 없이 부드럽게
            lx.putImageData(img, cx, cy); }
        d.last = p; renderAll();
    }
    function qsArm() {                                                         // ✨ 선 정리 : 그리다가 멈추면 (0.6초) 곧은 선 · 부드러운 곡선 · 동그라미로
        const d = ppP.drag; clearTimeout(d.qsT); if (d.qsDone) return;
        if (!window.Trace1 && !d.qsLoad) { d.qsLoad = 1; trNeed().catch(() => {}); }   // 〰 곡선 맞춤 = js/trace1.js Trace1.fit (트레이싱과 한 벌 · 처음 그릴 때 미리 불러요)
        d.qsT = setTimeout(() => { if (ppP.drag !== d || !d.pts || d.pts.length < 6) return; const A = d.pts, f = A[0], l = A[A.length - 1];
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; A.forEach(q => { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); });
            const diag = Math.hypot(x1 - x0, y1 - y0) || 1, closed = Math.hypot(l.x - f.x, l.y - f.y) < diag * .2, P2 = [];
            const len = Math.hypot(l.x - f.x, l.y - f.y) || 1, sd = A.map(q => ((q.x - f.x) * (l.y - f.y) - (q.y - f.y) * (l.x - f.x)) / len), dev = Math.max(...sd.map(Math.abs));   // 곧은 선에서 얼마나 벗어났나 (± = 어느 쪽)
            let bend = 0, dir = 0, ext = 0; const hy = dev * .25; sd.forEach(v => { if (!dir) { if (Math.abs(v - ext) > hy) { dir = Math.sign(v - ext); ext = v; } return; } if ((v - ext) * dir > 0) ext = v; else if (Math.abs(v - ext) > hy) { bend++; dir = -dir; ext = v; } });   // 굽은 곳 수 (작은 떨림은 빼고)
            const curve = !closed && dev > Math.max(6, len * .04) && bend <= 2;       // 크게 휘었고 굽은 곳이 1 (활) · 2 (S) 개면 = 부드러운 곡선 · 더 많이 왔다 갔다 = 떨린 곧은 선 (도련 11-29)
            if (curve && !window.Trace1) return;                                       // 엔진을 아직 못 받았으면 그대로 둬요
            if (curve) {
                const QK = ppP.qsK || 5, S = A.map((q, i) => { const k = Math.min(Math.max(1, Math.round(QK * .6)), i, A.length - 1 - i); let x = 0, y = 0; for (let j = -k; j <= k; j++) { x += A[i + j].x; y += A[i + j].y; } return [x / (2 * k + 1), y / (2 * k + 1)]; });   // 떨림 고르기 (끝은 그대로)
                const at = i => S[Math.max(0, Math.min(S.length - 1, i))], m = Math.min(6, S.length >> 2) || 1, U = Trace1.unit;
                const segs = Trace1.fit(S, U([at(m)[0] - S[0][0], at(m)[1] - S[0][1]]), U([at(S.length - 1 - m)[0] - S[S.length - 1][0], at(S.length - 1 - m)[1] - S[S.length - 1][1]]), Math.max(2, diag * .04 * Math.pow(2, (QK - 5) / 2.5)));   // ✨ 정리 세기 1 = 그린 대로 · 10 = 아주 매끈하게 (도련 11-29)
                segs.forEach(c => { for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; P2.push({ x: u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], y: u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1] }); } });
            } else if (closed) { let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2; if (Math.abs(rx - ry) < Math.max(rx, ry) * .18) rx = ry = (rx + ry) / 2; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2; P2.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry }); } }
            else for (let i = 0; i <= 60; i++) P2.push({ x: f.x + (l.x - f.x) * i / 60, y: f.y + (l.y - f.y) * i / 60 });
            const x = d.cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); const r = d.r || ppP.size / 2;
            for (let i = 1; i < P2.length; i++) { const a = P2[i - 1], b = P2[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(.5, r * (d.B.sp || .12)))); for (let j = 1; j <= n; j++) { const xx = a.x + (b.x - a.x) * j / n, yy = a.y + (b.y - a.y) * j / n; wdab(x, xx, yy, r, d.B, d.erase ? '#000' : ppP.color); symPts(xx, yy).forEach(([u, v]) => wdab(x, u, v, r, d.B, d.erase ? '#000' : ppP.color)); } }
            d.qsDone = true; ppSay(closed ? '✨ 동그라미로 정리했어요' : curve ? '✨ 부드러운 곡선으로 정리했어요' : '✨ 곧은 선으로 정리했어요', 1000); renderAll(); }, 600);
    }
    function gradApply(a, b) {                                                 // 🌈 그라데이션 채우기
        pxAuto(); const L = ppP.cur; if (!canPaint(L)) return; histPx(L); const x = L.cv.getContext('2d'), A = [...ppHexRgb(gradHex('a')), gradO('gradOA')], Z = [...ppHexRgb(gradHex('b')), gradO('gradOB')];
        const g = (ppP.gradS || 'linear') === 'radial' ? x.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.max(2, Math.hypot(b.x - a.x, b.y - a.y))) : x.createLinearGradient(a.x, a.y, b.x, b.y); for (let i = 0; i <= 16; i++) { const t = i / 16, o = A[3] + (Z[3] - A[3]) * t, m = n => o ? Math.round((A[n] * A[3] * (1 - t) + Z[n] * Z[3] * t) / o) : 0; g.addColorStop(t, `rgba(${m(0)},${m(1)},${m(2)},${o})`); }   // 투명한 쪽 색이 번져 보이지 않게 (미리보기 띠와 같게)
        x.save(); if (L.aLock) x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, ppP.W, ppP.H); x.restore(); ppP.dirty = true; renderAll();
    }
    function ppStroke(p, pressure) {
        const d = ppP.drag, x = d.cv.getContext('2d'), B = d.B;
        if (d.qsDone) return;
        const s = d.sm, k = 1 - ppP.stab * .92; s.x += (p.x - s.x) * k; s.y += (p.y - s.y) * k;   // 〰 떨림 보정
        const pr = d.pen && !B.flat ? Math.max(.1, pressure || .5) : 1; let r = Math.max(.5, (B.k === 'pencil' ? Math.max(1, ppP.size * .35) : ppP.size / 2) * (d.pen && !B.flat ? .35 + .65 * pr : 1));
        if (B.taper) { const v = Math.hypot(s.x - d.last.x, s.y - d.last.y), R0 = ppP.size / 2; d.dist = (d.dist || 0) + v; const st = Math.min(1, .15 + .85 * d.dist / Math.max(6, R0 * 4)); if (!d.pen) { const want = Math.max(.4, Math.min(1, 1.15 - v / Math.max(4, R0 * 5))); d.spd = d.spd == null ? want : d.spd + (want - d.spd) * .35; } r = Math.max(.5, r * st * (d.pen ? 1 : d.spd)); }   // 🖌️ 펜처럼 : 시작은 가늘게 들어가고 · 빠르게 그으면 가늘어져요 (클립스튜디오 G펜 입출 · 도련 12-16)
        if (B.air) { const a = d.last, n = Math.max(1, Math.ceil(Math.hypot(s.x - a.x, s.y - a.y) / Math.max(1, ppP.size * .15))); for (let i = 1; i <= n; i++) airDab({ x: a.x + (s.x - a.x) * i / n, y: a.y + (s.y - a.y) * i / n }); d.last = { x: s.x, y: s.y }; return; }   // 빨리 움직여도 끊기지 않게
        const a = d.last, dd = Math.hypot(s.x - a.x, s.y - a.y), sp = Math.max(.5, r * (B.sp || .12)), n = Math.max(1, Math.ceil(dd / sp));
        for (let i = 1; i <= n; i++) { const xx = a.x + (s.x - a.x) * i / n, yy = a.y + (s.y - a.y) * i / n; wdab(x, xx, yy, r, B, d.erase ? '#000' : ppP.color); symPts(xx, yy).forEach(([u, v]) => wdab(x, u, v, r, B, d.erase ? '#000' : ppP.color)); }
        d.last = { x: s.x, y: s.y }; d.r = r; if (d.pts) { d.pts.push({ x: s.x, y: s.y }); qsArm(); }
    }
    function strokeEnd() {
        const d = ppP.drag, L = ppP.cur; if (d.airT) clearInterval(d.airT); clearTimeout(d.qsT);
        const x = L.cv.getContext('2d'); x.save();
        if (d.erase) { x.globalCompositeOperation = 'destination-out'; x.drawImage(d.cv, 0, 0); }
        else { x.globalAlpha = d.alpha; x.globalCompositeOperation = d.comp; x.drawImage(strokeImg(d), 0, 0); if (d.B.pool && d.p0) { x.globalAlpha = d.alpha * .45; const pc = tmpG(), px2 = pc.getContext('2d'); px2.clearRect(0, 0, ppP.W, ppP.H); const r = d.r || ppP.size / 2; [d.p0, d.last].forEach(q => ppDab(px2, q.x, q.y, r * 1.02, d.B, ppP.color)); x.drawImage(pc, 0, 0); } }   // 🖍 마커 = 시작 · 끝에 잉크가 고여요 (진하게)
        x.restore(); ppP.drag = null; ppP.dirty = true; renderAll();
    }
    function pxAuto() {                                                        // 🖌️ 그림 칸에서 처음 그릴 때 = 그림 레이어가 그때 생겨요 (종이 · 그림 레이어 없음)
        if (ppP.mode !== 'px' || !ppP.cur || ppP.cur.type === 'px') return;
        lyAuto('px', {}, '🖌️ 그림 레이어를 만들었어요');
    }
    function lyAuto(t, o, msg) {                                                // 🧭 카테고리에 맞는 레이어가 아니면 = 고른 레이어 바로 위에 새로 (도련 12-24 '카테고리로 어디 있는지 앱이 알아요') · 붙은 효과 위로
        histSt(); ppP.cur = addLayer(t, lyName(o.lyk || t), Object.assign({}, o, { lyk: undefined })); delete ppP.cur.lyk; ppP.dirty = true; paintLayers(); paintProps(); ppSay(msg, 1600); return ppP.cur;
    }
    function canPaint(L) {
        if (!L) return false;
        if (L.type === 'paper') { ppSay('🧵 종이예요 · 붓은 그림 레이어에 그려요 (그림 레이어를 고르거나 아래 ＋ 그림)', 2600); return false; }
        if (!ppSeen(L)) { ppSay('👁 숨긴 레이어예요 · 눈을 켜 주세요'); return false; }
        if (L.lock) { ppSay('🔒 잠긴 레이어예요'); return false; }
        if (L.type !== 'px') { ppSay((L.type === 'vec' ? (L.shp ? '💠 모양 레이어' : '✒️ 곡선 레이어') : L.type === 'fx' ? '🪄 필터' : '🧵 종이') + '예요 · 붓은 그림 레이어에 그려요 (그림 레이어를 고르거나 아래 ＋ 그림)', 2600); return false; }
        return true;
    }
    /* 🪣 채우기 : 보이는 그림 전체를 경계로 (선 따로 · 색 따로 레이어도 돼요) */
    function ppFlood(p) {
        pxAuto(); const L = ppP.cur; if (!canPaint(L)) return;
        const c = mkCv(ppP.W, ppP.H), cx = c.getContext('2d'); ppCompose(cx, false);
        const W = ppP.W, H = ppP.H, src = cx.getImageData(0, 0, W, H).data, sx = Math.floor(p.x), sy = Math.floor(p.y); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
        const i0 = (sy * W + sx) * 4, r0 = src[i0], g0 = src[i0 + 1], b0 = src[i0 + 2], a0 = src[i0 + 3], tol = 40;
        const same = i => Math.abs(src[i] - r0) + Math.abs(src[i + 1] - g0) + Math.abs(src[i + 2] - b0) + Math.abs(src[i + 3] - a0) <= tol * 2;
        const m = new Uint8Array(W * H), st = [sx, sy];
        while (st.length) { const y = st.pop(), x0 = st.pop(); let x = x0; while (x >= 0 && !m[y * W + x] && same((y * W + x) * 4)) x--; x++; let up = false, dn = false;
            while (x < W && !m[y * W + x] && same((y * W + x) * 4)) { m[y * W + x] = 1;
                if (y > 0) { const q = ((y - 1) * W + x); if (!m[q] && same(q * 4)) { if (!up) { st.push(x, y - 1); up = true; } } else up = false; }
                if (y < H - 1) { const q = ((y + 1) * W + x); if (!m[q] && same(q * 4)) { if (!dn) { st.push(x, y + 1); dn = true; } } else dn = false; }
                x++; } }
        const o = mkCv(W, H), ox = o.getContext('2d'), id = ox.createImageData(W, H), [R, G, B] = ppHexRgb(ppP.color);
        for (let j = 0; j < W * H; j++) if (m[j] || (m[j - 1] || m[j + 1] || m[j - W] || m[j + W])) { const k = j * 4; id.data[k] = R; id.data[k + 1] = G; id.data[k + 2] = B; id.data[k + 3] = 255; }   // 1px 넓혀서 선 둘레 틈 없이
        ox.putImageData(id, 0, 0); histPx(L);
        const x = L.cv.getContext('2d'); x.save(); x.globalAlpha = ppP.op; if (L.aLock) x.globalCompositeOperation = 'source-atop'; x.drawImage(o, 0, 0); x.restore(); ppP.dirty = true; renderAll();
    }
    function ppPick(p) { const c = mkCv(ppP.W, ppP.H), x = c.getContext('2d'); ppCompose(x, false); const d = x.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; if (d[3] < 10) return; setColor(ppRgbHex(d[0], d[1], d[2])); ppSay('💧 이 색을 골랐어요', 900); }
    /* ⬛ 모양 (그림) */
    /* ➰ 올가미 : 둘러싼 곳을 떼어 옮겨요 (✂ 잘라 붙이기 = 새 레이어로) */
    function lassoClose() {
        const L = ppP.cur, pts = ppP.lasso; ppP.lasso = null; if (!pts || pts.length < 4 || !canPaint(L)) { drawOv(); return; }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
        histPx(L);
        const fc = mkCv(ppP.W, ppP.H), fx = fc.getContext('2d'); fx.beginPath(); pts.forEach((p, i) => i ? fx.lineTo(p.x, p.y) : fx.moveTo(p.x, p.y)); fx.closePath(); fx.save(); fx.clip(); fx.drawImage(L.cv, 0, 0); fx.restore();
        const lx = L.cv.getContext('2d'); lx.save(); lx.globalCompositeOperation = 'destination-out'; lx.beginPath(); pts.forEach((p, i) => i ? lx.lineTo(p.x, p.y) : lx.moveTo(p.x, p.y)); lx.closePath(); lx.fill(); lx.restore();
        ppP.fl = { cv: fc, src: fc, dx: 0, dy: 0, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, box0: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, T: { s: 1, sx: 1, sy: 1, r: 0, fx: 1, fy: 1, k: 0 }, L }; ppSay('➰ 떼어 냈어요 · 끌어서 옮기기 · 위 막대로 크기 · 돌리기 · 뒤집기 · 기울이기 · 다른 도구를 고르면 붙어요', 2800); renderAll(); paintFloats();
    }
    function liftAll() {                                                        // ✋ 선택 (그림) = 그려진 곳 둘레로 떼어 조절 틀 (올가미 조각과 같은 길 · 도련 12-20)
        const L = ppP.cur; if (ppP.fl || !L || L.type !== 'px' || L.lock || !L.cv) return false; const W = L.cv.width, H = L.cv.height, d = L.cv.getContext('2d').getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return false; histPx(L); const fc = mkCv(ppP.W, ppP.H); fc.getContext('2d').drawImage(L.cv, 0, 0); L.cv.getContext('2d').clearRect(0, 0, W, H);
        ppP.fl = { cv: fc, src: fc, dx: 0, dy: 0, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, box0: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, T: { s: 1, sx: 1, sy: 1, r: 0, fx: 1, fy: 1, k: 0 }, L }; renderAll(); paintFloats(); drawOv(); return true; }
    function commitFloat() { const f = ppP.fl; if (!f) return; ppP.fl = null; const x = f.L.cv.getContext('2d'); x.drawImage(f.cv, f.dx, f.dy); ppP.dirty = true; renderAll(); paintFloats(); }
    function flAct(a) {                                                        // ➰ 고른 부분 바꾸기 (원래 그림에서 다시 그려서 흐려지지 않게)
        const f = ppP.fl; if (!f) return; const T = f.T;
        if (a === 'big') T.s = Math.min(4, T.s * 1.1); if (a === 'small') T.s = Math.max(.1, T.s / 1.1); if (a === 'rl') T.r -= 15; if (a === 'rr') T.r += 15;
        if (a === 'fx') T.fx *= -1; if (a === 'fy') T.fy *= -1; if (a === 'kl') T.k -= 10; if (a === 'kr') T.k += 10; if (a === 'ok') { commitFloat(); return; }
        flApply();
    }
    function flApply() {                                                       // ➰ T (크기 · 가로 세로 배 · 돌기 · 뒤집기 · 기울이기) 대로 원래 그림에서 다시
        const f = ppP.fl; if (!f) return; const T = f.T, b = f.box0, cx = b.x + b.w / 2, cy = b.y + b.h / 2, M = new DOMMatrix().translate(cx, cy).rotate(T.r).skewX(T.k).scale(T.s * (T.sx || 1) * T.fx, T.s * (T.sy || 1) * T.fy).translate(-cx, -cy);
        const c = mkCv(ppP.W, ppP.H), x = c.getContext('2d'); x.setTransform(M); x.drawImage(f.src, 0, 0); f.cv = c;
        const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([u, v]) => M.transformPoint(new DOMPoint(u, v)));
        const xs = pts.map(q => q.x), ys = pts.map(q => q.y); f.box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
        renderAll(); paintFloats();
    }
    const flFrame = () => { const f = ppP.fl, b = f.box0, T = f.T; return { cx: b.x + b.w / 2 + f.dx, cy: b.y + b.h / 2 + f.dy, w: b.w * T.s * (T.sx || 1), h: b.h * T.s * (T.sy || 1), r: T.r }; };   // 🕹 ➰ 떼어 낸 그림 틀 (돌린 대로)
    const inFloat = p => { const f = ppP.fl; if (!f) return false; const b = f.box; return p.x >= b.x + f.dx && p.x <= b.x + b.w + f.dx && p.y >= b.y + f.dy && p.y <= b.y + b.h + f.dy; };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppbrush'] = true;
