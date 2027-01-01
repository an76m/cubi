'use strict';
/* 말랑달콤 다이어리 - js/pphandle.js
   🕹 모양 손잡이 · 고르기 · 쉬운 만지기
   쓰는 부품 : ppshape · ppblock · ppvec · padpaint · ppview · pplayer · padtour */

    /* 🕹 손잡이 (모션 알갱이처럼 종이에서 끌어요) : 펼친 단계 점 + 모양 전체 (↘ 크기 · ⟳ 돌리기) · 자리 = 종이 px */
    const SHP_HC = { y: '#ffd23f', g: '#5fcfa8', b: '#6fb8f2', p: '#ff8fb8' };
    function shpHandles() {
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return []; const sh = s.sh, out = [], i = ppP.shpSt, st = sh.steps[i], p = st && K.P[st.t];
        if (ppP.grEd && sh.gr) return shpGrHandles(sh);   // 🌈 손잡이 보기 = 그라데이션 손잡이만
        if (sh.sd > 0 && !ppP.xsel && !sh.cols) { const d = shpSdGeo(s); out.push({ k: 'sd', id: 'sd', p: [d.C[0] + Math.cos(d.a) * (d.R0 + d.L), d.C[1] + Math.sin(d.a) * (d.R0 + d.L)], o: d.C, c: shpDark(sh.c), lab: '그림자' }); }   // 🌑 그림자 점 = 끌면 방향 · 거리 (그림자를 켜면 · 틀을 켜면 숨겨요 · 도련 12-21 시안)
        if (!stHd()) return out;   // 💠 단계 손잡이 = 단계 카드를 눌러 고를 때만 (처음엔 안 보여요 · 도련 12-20)
        const map = q => shpToPx(sh, K.fwd(sh.steps, i, q));
        if (p && st.on && p.hd) { const Bz = shpBz(s, i), A = p.hd(st.v, Bz);   // 묶음 단추 없이 점은 다 (도련 12-21 · 겹치지 않게 배치)
            A.forEach(h => { const tr = h.tr || hPaths(p, st.v, Bz, h); out.push({ k: 'st', i, h, p: map(h.p), o: h.o && map(h.o), c: SHP_HC[h.c] || SHP_HC.p, lab: h.lab, val: h.val, tr: tr && tr.length ? tr.map(L => L.map(map)) : null }); }); }
        return out;
    }
    function shpB(s, i) {                                                        // 🕹 이 단계 좌표로 잰 모양 상자 (손잡이를 모양 위에 · B.pre = 이 단계 앞)
        const K = window.ShapeKit, sh = s && s.sh; if (!K || !sh) return null; let b = null; try { b = ppBbox(s); } catch (e) { b = null; } if (!b || !isFinite(b.x) || !isFinite(b.w)) return null;
        const C = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h], [b.x + b.w / 2, b.y], [b.x + b.w, b.y + b.h / 2], [b.x + b.w / 2, b.y + b.h], [b.x, b.y + b.h / 2]].map(q => K.back(sh.steps, i, shpFromPx(sh, q)));
        const box = Q => { const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
        const B = box(C), st = sh.steps[i], p = st && K.P[st.t]; if (p && p.bw && st.on) { try { B.pre = box(C.map(p.bw(st.v))); } catch (e) { /* 그대로 */ } } if (st) B.v0 = JSON.parse(JSON.stringify(st.v)); return B; }
    function shpBz(s, i) { const d = ppP.drag, z = d && d.bz; if (z && z.sh === s.sh && z.i === i) return z.B; return shpB(s, i); }   // 끄는 동안 = 잡을 때 잰 상자 그대로 (점이 들쑥날쑥하지 않게 · 도련 12-20)
    function hPaths(p, v, B, h, full) { const o = []; (h.k || []).forEach(key => { const f = (p.f || []).find(q => q[0] === key); if (!f) return; let L = []; const seg = [];   // 🕹 점이 다니는 길 = 값을 바꿔 보며 점 자리를 이어요 (점선 · 지금 값 둘레만 · 짧으면 끝까지)
            const sp = (f[3] - f[2]) * (f[5] === '°' ? .5 : .3), lo = full ? f[2] : Math.max(f[2], v[key] - sp), hi = full ? f[3] : Math.min(f[3], v[key] + sp);
            for (let j = 0; j <= 24; j++) { const t = JSON.parse(JSON.stringify(v)); t[key] = lo + (hi - lo) * j / 24; let H = null; try { H = p.hd(t, B).find(q => q.id === h.id); } catch (e) { H = null; } if (H && H.p && isFinite(H.p[0]) && isFinite(H.p[1])) L.push(H.p); }
            const st = []; for (let j = 1; j < L.length; j++) st.push(Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1])); const md = st.slice().sort((a, b) => a - b)[st.length >> 1] || 0; let cur = L.length ? [L[0]] : [];
            for (let j = 1; j < L.length; j++) { if (st[j - 1] > md * 4 + 2) { if (cur.length > 1) seg.push(cur); cur = []; } cur.push(L[j]); } if (cur.length > 1) seg.push(cur);
            seg.forEach(S => { const T = S.reduce((a, q, j) => j ? a + Math.hypot(q[0] - S[j - 1][0], q[1] - S[j - 1][1]) : 0, 0); if (T > 6) o.push(S); }); });
        return o.length || full ? o : hPaths(p, v, B, h, true); }
    const ppOvK = () => 1 / Math.max(.05, ppScale());
    function shpSdGeo(s) { const sh = s.sh, u = shpU(), b = ppGrBox((s.items || [s]).filter(q => !q.fx)), C = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; return { C, R0: Math.max(b[2] - b[0], b[3] - b[1]) / 2 + 18, L: (sh.sd || 0) * u * 2.5, a: (sh.sa == null ? 45 : sh.sa) * Math.PI / 180, u }; }
    function shpHit(p) { const k = ppOvK(); let best = null, bd = 16 * k; shpHandles().forEach(h => { const d = Math.hypot(h.p[0] - p.x, h.p[1] - p.y); if (d < bd) { bd = d; best = h; } }); return best; }
    /* ✋ 선택 = 도안앱 공용 (도련 12-20 '고른 메뉴만 테두리 · GUI 메뉴를 고르면 그 GUI 만 · 관련 있는 것끼리 묶기 · 카테고리로 생각하지 말기')
       그림 ✋ 선택 (레이어 그림 전체를 떼어 틀) · ➰ 올가미 · 곡선 ↖ 선택 · 모양 · 패턴 · CSS · SVG = 도구 칸 맨 위 ✋ 선택 · 고르기 전엔 조절 틀이 안 보여요
       💠 단계 손잡이 = 단계 카드를 눌러 고를 때만 (P.shpHd) · 따라 보기 중엔 늘 보여요 */
    const tourOn = () => !!(window.padTour && padTour.state.on);
    const selOn = () => tourOn() || (ppP.mode === 'px' ? ppP.tool === 'lasso' || ppP.tool === 'move' : ppP.mode === 'vec' ? ppP.tool === 'select' : ppP.mode === 'css' || ppP.mode === 'svg' ? true : !!ppP.xsel);   // CSS · SVG = 상자 · 고른 모양에 틀 (✋ 선택 칸은 뺐어요 · 12-21)
    const stHd = () => tourOn() || (ppP.shpHd != null && ppP.shpHd === ppP.shpSt && ppP.shpSt >= 0);
    function xselTog(on) { ppP.xsel = on == null ? !ppP.xsel : !!on; if (ppP.xsel) { ppP.shpHd = -1; ppP.grEd = false; } ppSay(ppP.xsel ? '✋ 선택 · 모서리 = 돌리기 · 변 = 늘이기 · 안 = 옮기기' : '✋ 선택 껐어요', 1500); paintTools(); paintProps(); drawOv(); }
    function lbDraw(x, t, tx, ty, w, k) { x.save(); x.shadowColor = 'rgba(120,60,90,.22)'; x.shadowBlur = 4 * k; x.shadowOffsetY = 1 * k; x.fillStyle = '#fff'; const h = 18 * k, r = 6 * k, X = tx - 5 * k, Y = ty - h / 2, W = w + 10 * k;   // 🏷 이름표 = 흰 알약 + 진한 글씨 (또렷하게 · 12-21)
        x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + h, r); x.arcTo(X + W, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#3d1f30'; x.textBaseline = 'middle'; x.fillText(t, tx, ty); }
    function shpDown(p) {                                                       // ✋ 종이 = 손잡이 끌기 · 모양 고르기 · 끌어 옮기기
        const H = shpCur() && !ppP.cur.lock ? shpHit(p) : null;
        if (H) { if (ppP.rTab === 'ly') { ppP.rTab = 'bk'; paintProps(); } histVec(ppP.cur); ppP.drag = { shp: 1, h: H, p0: p, last: p, moved: false, bz: H.k === 'st' ? { sh: shpCur().sh, i: H.i, B: shpB(shpCur(), H.i) } : null }; if (H.k === 'gr' && H.id[0] === 'p') { ppP.grPt = +H.id.slice(1); paintProps(); } drawOv(); return; }
        if (dtDown(p)) return;   // 🟪 칸 도트 = 모눈 안을 찍어요
        if (shpCur() && !ppP.cur.lock && xfDown(p)) return;   // 🕹 모양 전체 틀 (모서리 = 돌리기 · 변 = 크기 · 🔗)
        const L = ppP.cur && ppP.cur.type === 'vec' ? ppP.cur : null, s = L && L.vis ? [...L.shapes].reverse().find(q => q.sh && hitShape(q, p)) : null;
        if (s && s === ppP.sel && ppP.xsel && !L.lock) { histVec(L); ppP.drag = { shp: 1, whole: 1, p0: p, last: p, moved: false, ox0: s.sh.ox, oy0: s.sh.oy, ex: 0, ey: 0 }; drawOv(); return; }   // 🕹 틀을 켠 채 모양 안 = 모양 전체 옮기기
        const pi = s ? shpPartAt(s, p) : -1;   // 🧩 누른 자리의 놓기 부품 = 그 단계 GUI · 끌면 그 부품만 (도련 12-21 '같은 모양 안에서 메뉴처럼 각자')
        if (s && pi >= 0) { if (s !== ppP.sel) { ppP.sel = s; paintTools(); } ppP.xsel = false; ppP.shpSt = pi; ppP.shpHd = pi; ppP.rTab = 'bk'; paintProps();   // 종이에서 고르면 = 만들기 탭 (💠 모양 · 🔲 패턴 옵션 · 도련 12-24)
            if (!L.lock) { const K = window.ShapeKit; histVec(L); ppP.drag = { shp: 1, part: pi, q0: K.back(s.sh.steps, pi, shpFromPx(s.sh, [p.x, p.y])), v0: JSON.parse(JSON.stringify(s.sh.steps[pi].v)), p0: p, last: p, moved: false }; }
            drawOv(); return; }
        if (s) ppP.rTab = 'bk';   // 종이에서 고르면 = 만들기 탭
        if (s !== ppP.sel) { ppP.sel = s || null; ppP.shpSt = s ? s.sh.steps.length - 1 : -1; ppP.shpHd = ppP.shpSt; ppP.xsel = false; paintProps(); paintTools(); }   // 👆 모양을 누르면 = 그 모양 GUI 바로 (도련 12-21 '모양을 터치하면 그 UI')
        else if (s) { if (ppP.shpSt < 0) ppP.shpSt = s.sh.steps.length - 1; ppP.shpHd = ppP.shpSt; paintProps(); }
        if (s && !L.lock) { histVec(L); ppP.drag = { shp: 1, whole: 1, p0: p, last: p, moved: false, ox0: s.sh.ox, oy0: s.sh.oy, ex: 0, ey: 0 }; }
        drawOv();
    }
    function shpPartAt(s, p) {                                                 // 🧩 이 자리에 있는 놓기 부품 번호 (그 부품만 켜고 계산 · 위에 쌓인 것부터 · 없으면 -1)
        const K = window.ShapeKit, sh = s.sh; if (!K) return -1; const q = shpFromPx(sh, [p.x, p.y]), tol = 3 / Math.max(.05, shpU() * ppScale()); let near = -1, nd = 6 / Math.max(.05, shpU() * ppScale());
        for (let i = sh.steps.length - 1; i >= 0; i--) { const st = sh.steps[i], pp = K.P[st.t]; if (!st.on || !pp || !pp.prim) continue;
            const F = K.compile(sh.steps.map((t, j) => j !== i && K.P[t.t] && K.P[t.t].prim ? Object.assign({}, t, { on: false }) : t), { one: sh.one }); if (!F) continue; const d = F(q[0], q[1]);
            if (d <= tol) return i; if (d < nd) { nd = d; near = i; } }
        return near; }
    const PART_K = /^[xy][0-3]?$/;
    function patTileSave(s) {                                                  // 🧩 패턴 한 칸 = 이음새 없이 반복되는 그림 (네모 · 육각 · 삼각 · 마름모 · 벽지 · 칸마다 같은 것만 · 도련 12-21 시안)
        const K = window.ShapeKit, sh = s.sh, L = ppP.cur, T = sh.steps.find(t => t.on && K.P[t.t] && (K.P[t.t].tile || t.t === 'wallpaper') && t.t !== 'tring');
        if (!T) { ppSay(sh.steps.some(t => t.on && ['tring', 'poisson', 'gridRep'].includes(t.t)) ? '🧩 동그랗게 · 고르게 뿌리기 · 몇 개만 은 되풀이 칸이 없어 한 칸이 없어요' : '🧩 칸 부품 (네모 · 육각 · 삼각 · 마름모 · 벽지) 이 있어야 한 칸이 생겨요', 2400); return; }
        if (sh.steps.some(t => t.on && K.P[t.t] && (K.P[t.t].cat === '다르게' || (t.t === 'calt' && ['무작위', '방향 띠', '동심원'].includes(t.v.k)) || (K.P[t.t].cat === '무늬' && K.P[t.t].prim)))) { ppSay('🧩 칸마다 달라지는 부품 (다르게 · 무작위 색 · 무늬 원리) 이 있으면 이음새가 생겨요', 2600); return; }
        if (sh.r) { ppSay('🧩 돌린 모양은 한 칸으로 못 잘라요 (돌리기 0°)', 2200); return; }
        const u = shpU(), v = T.v, R3 = Math.sqrt(3); let pw, ph;
        if (T.t === 'tsq') { const sk = v.sk || 0, nY = !sk ? 1 : Math.abs(1 / sk - Math.round(1 / sk)) < .01 ? Math.round(1 / sk) : 0; if (!nY) { ppSay('🧩 줄마다 밀기는 0 · 0.5 · 0.25 … 일 때만 한 칸이 돼요', 2400); return; }
            const fit = (g, span) => v.fit === '종이에 딱 맞게' ? span / Math.max(1, Math.round(span / g)) : g; pw = fit(v.dx, ppP.W / u / shpSX(sh)); ph = fit(v.dy, ppP.H / u / shpSY(sh)) * nY; }
        else if (T.t === 'thex' || T.t === 'ttri') { pw = v.a; ph = v.a * R3; }
        else if (T.t === 'tdia') { pw = v.w; ph = v.h; }
        else { if (/^p(3|6)/.test(v.g)) { pw = v.a; ph = v.a * R3; } else { pw = ph = v.a; } pw *= 2; ph *= 2; }
        const rep = (v.alt && v.alt !== '그대로' ? 2 : 1) * (sh.steps.some(t => t.on && t.t === 'calt') ? (sh.cols || [1]).length : 1), w = pw * u * shpSX(sh) * rep, h = ph * u * shpSY(sh) * rep;
        if (sh.dot && [w, h].some(q => Math.abs(q / u / sh.dot - Math.round(q / u / sh.dot)) > .02)) { ppSay('🧩 도트 칸이 딱 나누어떨어지지 않아 이음새가 생겨요 · 도트 칸 크기를 바꿔 보세요', 2600); return; }
        if (w > ppP.W || h > ppP.H || w < 2 || h < 2) { ppSay('🧩 한 칸이 종이보다 커요 · 칸을 줄여 보세요', 2000); return; }
        const x0 = (ppP.W - w) / 2, y0 = (ppP.H - h) / 2, img = layerImg(L), c = mkCv(Math.round(w), Math.round(h)); c.getContext('2d').drawImage(img, x0, y0, w, h, 0, 0, c.width, c.height);   // 되풀이 한 벌 크기면 어디를 잘라도 이음새 없이 이어져요
        c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (L.name || '모양') + ' 한 칸.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); ppSay(`🧩 한 칸 저장 (${c.width} × ${c.height})`, 1800); }, 'image/png'); }
    function shpSnap(s, i) {                                                   // 🧲 자석 = 부품 가운데가 종이 가운데 · 다른 부품 가운데에 가까우면 톡 (도련 12-21 시안)
        ppP.snapG = null; const K = window.ShapeKit, sh = s.sh, st = sh.steps[i]; if (typeof st.v.x !== 'number' || typeof st.v.y !== 'number') return;
        const C = j => { const v = sh.steps[j].v; return shpToPx(sh, K.fwd(sh.steps, j, [v.x, v.y])); }, c = C(i), tol = 7 / Math.max(.05, ppScale()), TX = [ppP.W / 2, ...(ppP.gdOn ? gdOk().x : [])], TY = [ppP.H / 2, ...(ppP.gdOn ? gdOk().y : [])];
        sh.steps.forEach((t, j) => { if (j !== i && t.on && K.P[t.t] && K.P[t.t].prim && typeof t.v.x === 'number' && typeof t.v.y === 'number') { const q = C(j); TX.push(q[0]); TY.push(q[1]); } });
        const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
        const mv = (px, py) => { const a = K.back(sh.steps, i, shpFromPx(sh, c)), b = K.back(sh.steps, i, shpFromPx(sh, [px, py])); return [b[0] - a[0], b[1] - a[1]]; };
        if (Math.abs(bx - c[0]) < tol) { const [ux, uy] = mv(bx, c[1]); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.x = bx; }
        if (Math.abs(by - c[1]) < tol) { const c2 = C(i), [ux, uy] = mv(c2[0], by); Object.keys(st.v).forEach(k => { if (PART_K.test(k) && typeof st.v[k] === 'number') st.v[k] = Math.round((st.v[k] + (k[0] === 'x' ? ux : uy)) * 10) / 10; }); G.y = by; }
        if (G.x != null || G.y != null) ppP.snapG = G; }   // 🧩 부품 자리 키 (x · y · 베지어 x0 ~ y3)
    function shpMove(p) { const d = ppP.drag, s = shpCur(); if (!s) return; d.moved = true;
        if (d.part != null) { const K = window.ShapeKit, st = s.sh.steps[d.part], q = K.back(s.sh.steps, d.part, shpFromPx(s.sh, [p.x, p.y])), dx = q[0] - d.q0[0], dy = q[1] - d.q0[1];
            Object.keys(d.v0).forEach(k => { if (PART_K.test(k) && typeof d.v0[k] === 'number') st.v[k] = Math.round((d.v0[k] + (k[0] === 'x' ? dx : dy)) * 10) / 10; }); shpSnap(s, d.part); shpFix(st); shpSyncSl(d.part); d.last = p; shpRegen(true); return; }
        if (d.h) { const K = window.ShapeKit, sh = s.sh, H = d.h;
            if (H.k === 'st') { const st = sh.steps[H.i], q = K.back(sh.steps, H.i, shpFromPx(sh, [p.x, p.y])); H.h.set(st.v, q); shpFix(st); shpSyncSl(H.i); if (K.P[st.t].tile) delete st.v.af; else if (sh.steps.some(q2 => q2.v.af)) tileFit(sh); }
            if (H.k === 'gr' && sh.gr) { shpGrSet(sh, H.id, shpFromPx(sh, [p.x, p.y])); }
            if (H.k === 'sd') { const g = d.sdg || (d.sdg = shpSdGeo(s)), vx = p.x - g.C[0], vy = p.y - g.C[1]; const Sd = sh.steps.find(q => q.t === 'kshadow'); if (Sd) { Sd.v.a = (Math.round(Math.atan2(vy, vx) * 180 / Math.PI / 5) * 5 + 360) % 360; Sd.v.d = Math.max(0, Math.min(30, Math.round((Math.hypot(vx, vy) - g.R0) / (g.u * 2.5)))); lookSync(sh); const j = sh.steps.indexOf(Sd); if (j === ppP.shpSt) shpSyncSl(j); } }   // 🌑 그림자 점 = 그림자 블록 값
            d.last = p; shpRegen(true); return; }
        let ex = p.x - d.p0.x, ey = p.y - d.p0.y; { ppP.snapG = null; const box = q => { const b = ppGrBox((q.items || [q]).filter(z => !z.fx)); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }; if (!d.c0) d.c0 = box(s); const c = [d.c0[0] + ex, d.c0[1] + ey], tol = 7 / Math.max(.05, ppScale()), TX = [ppP.W / 2, ...(ppP.gdOn ? gdOk().x : [])], TY = [ppP.H / 2, ...(ppP.gdOn ? gdOk().y : [])];   // 🧲 모양 전체 = 종이 가운데 · 다른 모양 가운데에 톡
            ppP.cur.shapes.forEach(q => { if (q !== s && q.sh) { const m = box(q); TX.push(m[0]); TY.push(m[1]); } }); const bx = TX.reduce((b, t) => Math.abs(t - c[0]) < Math.abs(b - c[0]) ? t : b, 1e9), by = TY.reduce((b, t) => Math.abs(t - c[1]) < Math.abs(b - c[1]) ? t : b, 1e9), G = {};
            if (Math.abs(bx - c[0]) < tol) { ex += bx - c[0]; G.x = bx; } if (Math.abs(by - c[1]) < tol) { ey += by - c[1]; G.y = by; } if (G.x != null || G.y != null) ppP.snapG = G; }
        moveShape(s, ex - (d.ex || 0), ey - (d.ey || 0)); d.ex = ex; d.ey = ey; d.last = p; const u = shpU(); s.sh.ox = d.ox0 + ex / u; s.sh.oy = d.oy0 + ey / u; ppP.cur.dirtyV = true; renderAll(); drawOv(); }   // 🔗 모양 · GUI = 같은 자리 (끄는 동안에도 손잡이가 같이 · 도련 12-21)
    function shpUp() { const d = ppP.drag, s = shpCur(); ppP.drag = null; ppP.snapG = null; if (!s || !d.moved) return; if (d.h || d.part != null) { shpRegen(false); paintProps(); return; } s.sh.ox = Math.round(s.sh.ox * 10) / 10; s.sh.oy = Math.round(s.sh.oy * 10) / 10; shpRegen(false); paintProps(); }
    function shpOv(x, k) {                                                      // 🕹 손잡이 · 안내선 그리기
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; if (s.items && !s.items.length && !s.pts) return; const sh = s.sh;
        if (ppP.snapG && ppP.drag && (ppP.drag.part != null || ppP.drag.whole)) { x.save(); x.strokeStyle = '#ff6fa5'; x.lineWidth = 1.5 * k; x.setLineDash([5 * k, 4 * k]); if (ppP.snapG.x != null) { x.beginPath(); x.moveTo(ppP.snapG.x, 0); x.lineTo(ppP.snapG.x, ppP.H); x.stroke(); } if (ppP.snapG.y != null) { x.beginPath(); x.moveTo(0, ppP.snapG.y); x.lineTo(ppP.W, ppP.snapG.y); x.stroke(); } x.restore(); }   // 🧲 자석 선
        if (window.XForm && !ppP.cur.lock && selOn()) { const F = shpFrame(s); if (F) XForm.draw(x, F, k); }   // 🕹 모양 전체 틀
        dtGrid(x, k); x.save();
        const st = sh.steps[ppP.shpSt], p = st && K.P[st.t];
        if (p && st.on && p.gd && stHd()) { x.strokeStyle = 'rgba(155,124,242,.55)'; x.lineWidth = 1.3 * k; x.setLineDash([4 * k, 4 * k]); p.gd(st.v).forEach(G => { if (!G || G.length < 2) return; x.beginPath(); G.forEach((q, n) => { const w = shpToPx(sh, K.fwd(sh.steps, ppP.shpSt, q)); n ? x.lineTo(w[0], w[1]) : x.moveTo(w[0], w[1]); }); x.stroke(); }); }
        if (ppP.grEd && sh.gr) { const g = sh.gr, X = q => shpToPx(sh, q), uu = shpU() * (shpSX(sh) + shpSY(sh)) / 2; x.lineWidth = 1.4 * k; x.strokeStyle = '#5b8def';   // 🌈 손잡이 선 · 원
            if (g.k === 'lin') { const A = X(g.a), B = X(g.b); x.strokeStyle = '#fff'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke(); x.strokeStyle = '#8a4b66'; x.lineWidth = 1.5 * k; x.stroke(); }
            if (g.k === 'rad') { const C = X(g.c), F = X(g.f); x.beginPath(); x.arc(C[0], C[1], g.r * uu, 0, 7); x.stroke(); x.setLineDash([4 * k, 3 * k]); x.beginPath(); x.arc(F[0], F[1], Math.max(2 * k, g.fr * uu), 0, 7); x.stroke(); x.setLineDash([]); } }
        const Hs = shpHandles(); x.setLineDash([4 * k, 4 * k]); x.lineWidth = 1.5 * k;
        Hs.forEach(h => { if (!h.tr) return; x.save(); x.globalAlpha = .55; x.strokeStyle = h.c; x.lineWidth = 2 * k; x.setLineDash([3 * k, 5 * k]); h.tr.forEach((L, n) => { if (n) x.setLineDash([]); x.beginPath(); L.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); }); x.restore(); });   // 🕹 점이 다니는 길 (고리 · 눈금 · 점선 길)
        Hs.forEach(h => { if (!h.o) return; x.strokeStyle = h.c; x.beginPath(); x.moveTo(h.o[0], h.o[1]); x.lineTo(h.p[0], h.p[1]); x.stroke(); });
        x.setLineDash([]); x.font = `700 ${12 * k}px 'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`; x.textBaseline = 'middle';   // 또렷한 글꼴 (도련 12-21 '글씨가 잘 안 보여')
        const LB = [];
        Hs.forEach(h => { const dr = ppP.drag && ppP.drag.h && ppP.drag.h.lab === h.lab && ppP.drag.h.k === h.k, r = (h.k === 'st' ? 7 : 6) * k * (dr ? 1.3 : 1);
            x.fillStyle = h.c; x.strokeStyle = '#fff'; x.lineWidth = 2.4 * k; x.beginPath(); if (h.k === 'gs' || h.sq) x.rect(h.p[0] - r, h.p[1] - r, r * 2, r * 2); else x.arc(h.p[0], h.p[1], r, 0, Math.PI * 2); x.fill(); x.stroke();
            if (h.lab) { const t = h.lab + (dr && h.val ? ' ' + h.val : ''),   /* 값은 끄는 동안만 (글자끼리 덜 겹치게 · 12-21) */ tx = h.p[0] + r + 4 * k, w = x.measureText(t).width; let ty = h.p[1]; for (let n = 0; n < 8 && LB.some(b => tx < b[0] + b[2] && b[0] < tx + w && Math.abs(ty - b[1]) < 15 * k); n++) ty += 15 * k; LB.push([tx, ty, w]);   // 이름표끼리 겹치면 아래로
                lbDraw(x, t, tx, ty, w, k); } });
        x.restore();
    }
    /* 💡 예시 보기가 쓰는 손잡이 자리 (js/padtour.js · 종이 비율 0 ~ 1) : id = 펼친 단계 손잡이 · vals = 이 값이면 어디 (끌 곳) */
    function shpFrame(s) {                                                      // 🕹 모양 전체 틀 = 모양 제 돌기 축으로 잰 상자
        const sh = s.sh, O = shpToPx(sh, [0, 0]), a = -(sh.r || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { const dx = p.x - O[0], dy = p.y - O[1], X = dx * c - dy * n, Y = dx * n + dy * c; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }); (q.items || []).forEach(walk); })(s);
        if (x0 > x1) return null; const lc = [(x0 + x1) / 2, (y0 + y1) / 2], r = (sh.r || 0) * Math.PI / 180, wc = [O[0] + lc[0] * Math.cos(r) - lc[1] * Math.sin(r), O[1] + lc[0] * Math.sin(r) + lc[1] * Math.cos(r)];
        return { cx: wc[0], cy: wc[1], w: x1 - x0, h: y1 - y0, r: sh.r || 0, _o: O, _c: lc };
    }
    window.ppShpTour = { at(q) { const s = shpCur(); if (!s) return [.5, .5]; const w = shpToPx(s.sh, q); return [w[0] / ppP.W, w[1] / ppP.H]; }, gh(id) { const s = shpCur(); if (!s) return [.5, .5]; const h = shpGrHandles(s.sh).find(q => q.id === id); return h ? [h.p[0] / ppP.W, h.p[1] / ppP.H] : [.5, .5]; }, h(id, vals) { const K = window.ShapeKit, s = shpCur(); if (!s || !K) return [.5, .5]; const sh = s.sh, i = ppP.shpSt, st = sh.steps[i]; if (!st) return [.5, .5]; const v = Object.assign(JSON.parse(JSON.stringify(st.v)), vals || {}), h = (K.P[st.t].hd ? K.P[st.t].hd(v, shpBz(s, i)) : []).find(q => q.id === id); if (!h) return [.5, .5]; const w = shpToPx(sh, K.fwd(sh.steps, i, h.p)); return [w[0] / ppP.W, w[1] / ppP.H]; },
        get st() { const s = shpCur(); return s ? { i: ppP.shpSt, steps: s.sh.steps } : null; } };
    function simpHit(p) {                                                       // 🖌 단순화 브러시에 닿은 점
        const L = ppP.cur, d = ppP.drag, r = d.r; L.shapes.forEach(s => { if (s.k !== 'path') return; s.pts.forEach((a, i) => { if (Math.hypot(a.x - p.x, a.y - p.y) <= r) { if (!d.hit.has(s)) d.hit.set(s, new Set()); d.hit.get(s).add(i); } }); });
    }
    async function simpApply(d) {                                               // 🖌 문지른 곳의 이어진 점 3개 이상 = 더 적은 점으로 다시 맞춰요 (js/trace1.js fit) · 끝 점은 그대로
        if (!d.hit.size) { renderAll(); return; }
        const L = ppP.cur, cb = !!ppP.cbSw;   // 〰 곡선 블록 = 빌린 레이어 (기다리는 동안 바뀌어도)
        try { await trNeed(); } catch (e) { ppSay('⚠ 단순화 엔진을 불러오지 못했어요'); return; }
        const err = (ppP.simpE || 3) / 1, U = v => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; }; let n0 = 0, n1c = 0;
        d.hit.forEach((H, s) => {
            const A = s.pts, idx = [...H].sort((a, b) => a - b), runs = []; let st = null, pv = null;
            idx.forEach(i => { if (st == null) { st = pv = i; return; } if (i === pv + 1) { pv = i; return; } if (pv - st >= 2) runs.push([st, pv]); st = pv = i; }); if (st != null && pv - st >= 2) runs.push([st, pv]);
            for (const [a, b] of runs.reverse()) {
                const pts = []; for (let j = a; j < b; j++) { const u = A[j], v = A[j + 1], c1 = u.ho || u, c2 = v.hi || v; for (let q = 0; q < 8; q++) { const t = q / 8, m = 1 - t; pts.push([m * m * m * u.x + 3 * m * m * t * c1.x + 3 * m * t * t * c2.x + t * t * t * v.x, m * m * m * u.y + 3 * m * m * t * c1.y + 3 * m * t * t * c2.y + t * t * t * v.y]); } }
                pts.push([A[b].x, A[b].y]);
                const t1 = U(A[a].ho ? [A[a].ho.x - A[a].x, A[a].ho.y - A[a].y] : [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]]), t2 = U(A[b].hi ? [A[b].hi.x - A[b].x, A[b].hi.y - A[b].y] : [pts[pts.length - 2][0] - A[b].x, pts[pts.length - 2][1] - A[b].y]);
                const segs = Trace1.fit(pts, t1, t2, err); if (!segs.length) continue;
                const mid = []; A[a].ho = { x: segs[0][1][0], y: segs[0][1][1] };
                for (let q = 0; q < segs.length - 1; q++) mid.push({ x: segs[q][3][0], y: segs[q][3][1], hi: { x: segs[q][2][0], y: segs[q][2][1] }, ho: { x: segs[q + 1][1][0], y: segs[q + 1][1][1] }, sm: true });
                A[b].hi = { x: segs[segs.length - 1][2][0], y: segs[segs.length - 1][2][1] };
                n0 += b - a - 1; n1c += mid.length; A.splice(a + 1, b - a - 1, ...mid);
            }
        });
        L.dirtyV = true; ppP.dirty = true; if (cb && ppP.cbF === L) cbPut(L, true); renderAll(); ppSay(n0 > n1c ? `🖌 점 ${n0} → ${n1c}개로 줄였어요` : '🖌 더 줄일 점이 없어요', 1600);
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pphandle'] = true;
