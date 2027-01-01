'use strict';
/* 말랑달콤 다이어리 - js/ppvec.js
   ✒ 곡선 도구 : 모양 길 · 점 고치기 · 자르기 · 붙이기
   쓰는 부품 : ppshape · padpaint · ppview · ppbrush · pphandle · ppblock · xform */

    /* ================= ✒️ 곡선 ================= */
    const ppV0 = () => ({ id: ppUid++, fill: null, stroke: ppP.color, sw: ppP.vsw, cap: 'round', dash: false, op: ppP.op });
    function shapePath(s) {
        const p = new Path2D();
        if (s.k === 'path') {
            const a = s.pts; if (!a.length) return p; p.moveTo(a[0].x, a[0].y);
            const seg = (u, v) => p.bezierCurveTo(u.ho ? u.ho.x : u.x, u.ho ? u.ho.y : u.y, v.hi ? v.hi.x : v.x, v.hi ? v.hi.y : v.y, v.x, v.y);
            for (let i = 1; i < a.length; i++) seg(a[i - 1], a[i]); if (s.closed && a.length > 1) { seg(a[a.length - 1], a[0]); p.closePath(); }
            return p;
        }
        return p;
    }
    function ppFillOf(x, s) {                                                     // 🌈 그라데이션 칠 (모양 크기에 맞춰 · 방향 ga)
        if (!s.grad || !s.fill) return s.fill; if (s.grad.k) return grCanvas(x, s); const b = ppBbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = (s.grad.ang == null ? 90 : s.grad.ang) * Math.PI / 180, L = (Math.abs(b.w * Math.cos(a)) + Math.abs(b.h * Math.sin(a))) / 2;
        const g = x.createLinearGradient(cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.addColorStop(0, s.fill); g.addColorStop(1, s.grad.c2 || '#ffffff'); return g;
    }
    function maskShape(x, s) {                                                 // 모양 실루엣 (검정) · 합치기 · 빼기 · 겹친 곳 계산용
        x.fillStyle = '#000'; x.strokeStyle = '#000';
        if (s.k === 'group') { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(groupMask(s, x), 0, 0); x.restore(); return; }
        const p = shapePath(s); if (s.closed || s.k !== 'path') x.fill(p); else { x.lineWidth = s.sw || 4; x.lineCap = 'round'; x.stroke(p); }
    }
    function groupMask(g, x0) {                                                // x0 = 그릴 곳 (크기 · 변환을 따라요 · 🔍 화면 배율에서도 선명) · 없으면 종이 크기
        const W = x0 ? x0.canvas.width : ppP.W, H = x0 ? x0.canvas.height : ppP.H, tf = x0 ? x0.getTransform() : null, c = mkCv(W, H), x = c.getContext('2d'); if (tf) x.setTransform(tf);
        g.items.forEach((it, i) => { x.globalCompositeOperation = !i || g.bop === 'union' || g.bop === 'none' ? 'source-over' : g.bop === 'sub' ? 'destination-out' : 'destination-in'; if (g.bop === 'int' && i) { const t = mkCv(W, H), tx = t.getContext('2d'); if (tf) tx.setTransform(tf); maskShape(tx, it); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0); x.restore(); } else maskShape(x, it); });
        return c;
    }
    function drawShape(x, s) {
        if (s.k === 'gsh') return;   // ⚡ 모양 = 레이어째 셰이더 (gsPaint)
        if (s.k === 'group') {                                                 // 📦 그룹 · ⊕ 합치기 · ⊖ 빼기 · ⊗ 겹친 곳
            if (s.bop === 'none') { x.save(); x.globalAlpha = s.op == null ? 1 : s.op; s.items.forEach(it => drawShape(x, it)); x.restore(); return; }
            const m = groupMask(s, x), mx = m.getContext('2d'); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = ppFillOf(mx, s) || ppP.color; mx.fillRect(-1e6, -1e6, 2e6, 2e6);   /* 그라데이션 = 모양 좌표 그대로 */
            x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = s.op == null ? 1 : s.op; x.drawImage(m, 0, 0); x.restore(); return;
        }
        x.save(); x.globalAlpha = s.op == null ? 1 : s.op;
        const p = shapePath(s); x.lineCap = s.cap; x.lineJoin = s.cap === 'round' ? 'round' : 'miter';
        if (s.fill) { x.fillStyle = ppFillOf(x, s); x.fill(p); }
        if (s.stroke && s.sw > 0) { x.lineWidth = s.sw; x.strokeStyle = s.stroke; if (s.dash) x.setLineDash([s.sw * 2, s.sw * 1.6]); x.stroke(p); }
        x.restore();
    }
    const hitCtx = mkCv(4, 4).getContext('2d');
    function hitShape(s, p) {
        if (s.k === 'gsh') return gsHit(s.sh, p);
        const k = 1 / Math.max(.05, ppScale());
        if (s.k === 'group') { const H = s.items.map(it => hitShape(it, p)); return s.bop === 'sub' ? H[0] && !H.slice(1).some(Boolean) : s.bop === 'int' ? H.every(Boolean) : H.some(Boolean); }
        const path = shapePath(s); hitCtx.lineWidth = Math.max(s.sw || 0, 12 * k);
        return (s.fill || s.closed || s.k !== 'path') && hitCtx.isPointInPath(path, p.x, p.y) || hitCtx.isPointInStroke(path, p.x, p.y);
    }
    function topShape(p) { const L = ppP.cur; if (!L || L.type !== 'vec') return null; for (let i = L.shapes.length - 1; i >= 0; i--) if (hitShape(L.shapes[i], p)) return L.shapes[i]; return null; }
    function ppBbox(s) {
        if (s.k === 'group') { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.items.forEach(it => { const b = ppBbox(it); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }); return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }; }
        if (s.k !== 'path') return { x: Math.min(s.x, s.x + s.w), y: Math.min(s.y, s.y + s.h), w: Math.abs(s.w), h: Math.abs(s.h) };
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; s.pts.forEach(a => [a, a.hi, a.ho].forEach(q => { if (!q) return; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }));
        return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
    }
    function vecOv(x, k) {
        const s = ppP.sel;
        if (simpOn() && ppP.cur && ppP.cur.type === 'vec') {                // 🖌 단순화 = 모든 점 (작게) · 브러시 동그라미
            x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#e0457b'; x.lineWidth = k; ppP.cur.shapes.forEach(q => { if (q.k === 'path') q.pts.forEach(a => { x.beginPath(); x.arc(a.x, a.y, 2.4 * k, 0, 7); x.fill(); x.stroke(); }); });
            if (ppP.hoverS) { x.strokeStyle = 'rgba(80,180,80,.8)'; x.lineWidth = 1.5 * k; x.beginPath(); x.arc(ppP.hoverS.x, ppP.hoverS.y, (ppP.simpR || 20) * k, 0, 7); x.stroke(); } x.restore();
        }
        if (ppP.pen && ppP.pen.s) { const a = ppP.pen.s.pts, last = a[a.length - 1]; if (last && ppP.pen.hover) { x.strokeStyle = 'rgba(74,168,255,.8)'; x.setLineDash([5 * k, 4 * k]); x.lineWidth = 1.2 * k; x.beginPath(); x.moveTo(last.x, last.y); x.lineTo(ppP.pen.hover.x, ppP.pen.hover.y); x.stroke(); x.setLineDash([]); } anchors(x, ppP.pen.s, k, true); }
        if ((ppP.sym || ppP.symN) && (ppP.pen || (ppP.drag && (ppP.drag.curve || ppP.drag.newS)))) symShps(ppP.pen ? ppP.pen.s : ppP.drag.newS || Object.assign(ppV0(), { k: 'path', pts: ppP.drag.curve, closed: false })).forEach(q => { if (q.pts.length > 1) drawShape(x, q); });   // ⇋ 🌸 그리는 동안 = 같이 그려질 길 미리 보기
        if (ppP.drag && ppP.drag.curve) { x.strokeStyle = ppP.color; x.lineWidth = ppP.vsw; x.lineCap = x.lineJoin = 'round'; x.beginPath(); ppP.drag.curve.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); }
        if (ppP.drag && ppP.drag.newS) { drawShape(x, ppP.drag.newS); }
        if (pickOn() && ppP.hoverS && !(ppP.drag && (ppP.drag.anchor || ppP.drag.mgroup))) { x.save(); x.fillStyle = 'rgba(255,107,154,.12)'; x.strokeStyle = '#ff6b9a'; x.lineWidth = k; x.beginPath(); x.arc(ppP.hoverS.x, ppP.hoverS.y, (ppP.pickR || 14) * k, 0, 7); x.fill(); x.stroke(); x.restore(); }   // 🎯 범위
        if (ppP.drag && ppP.drag.msw && ppP.drag.go && ppP.drag.path.length > 1) { x.save(); x.strokeStyle = 'rgba(255,107,154,.18)'; x.lineWidth = 2 * (ppP.pickR || 14) * k; x.lineCap = x.lineJoin = 'round'; x.beginPath(); ppP.drag.path.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); x.restore(); }   // ✋ 지나간 자리
        if (ppP.tool === 'direct' && (ppP.mpts || []).length) { const seen = new Set(); ppP.mpts.forEach(q => { if (q.s !== ppP.sel && !seen.has(q.s)) { seen.add(q.s); anchors(x, q.s, k, false); } }); }   // 고른 점이 있는 다른 모양도 점 보이기
        if (ppP.tool === 'direct' && ppP.pm === 'join' && ppP.cur && ppP.cur.type === 'vec') {   // 🔗 붙일 수 있는 끝 점 = 점선 동그라미 · 고른 첫 끝 = 분홍 (도련 12-01)
            x.save(); x.lineWidth = 1.6 * k; x.setLineDash([3 * k, 3 * k]); x.strokeStyle = '#7a5cff';
            ppP.cur.shapes.forEach(q => { if (q.k !== 'path' || q.h || q.closed || q.pts.length < 2) return; for (const a of [q.pts[0], q.pts[q.pts.length - 1]]) { x.beginPath(); x.arc(a.x, a.y, 8 * k, 0, 7); x.stroke(); } });
            const A = ppP.joinA; if (A) { const a = A.s.pts[A.i]; x.setLineDash([]); x.fillStyle = 'rgba(255,111,145,.35)'; x.strokeStyle = '#e0457b'; x.lineWidth = 2.4 * k; x.beginPath(); x.arc(a.x, a.y, 10 * k, 0, 7); x.fill(); x.stroke(); }
            x.restore();
        }
        if (ppP.tool === 'direct' && ppP.allPts && !simpOn() && ppP.cur && ppP.cur.type === 'vec') {   // 👁 점 모두 보기 (도련 12-01) = 고르지 않은 모양도 점 · 선 (보이지 않는 경계선 = 회색)
            x.save(); x.lineWidth = 1.1 * k;
            ppP.cur.shapes.forEach(q => { if (q === s || q.k !== 'path' || !q.pts.length) return; const c = q.h ? '#a9a1a6' : '#e0457b';
                x.save(); x.globalAlpha = .55; x.strokeStyle = q.h ? '#a9a1a6' : '#4aa8ff'; x.stroke(shapePath(q)); x.restore();
                x.fillStyle = '#fff'; x.strokeStyle = c; q.pts.forEach(a => { x.beginPath(); x.arc(a.x, a.y, 3.4 * k, 0, 7); x.fill(); x.stroke(); }); });
            x.restore();
        }
        if (!s) return;
        if (ppP.many.length > 1) { x.save(); x.strokeStyle = '#ff6f91'; x.lineWidth = 1.6 * k; x.setLineDash([5 * k, 4 * k]); let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9; ppP.many.forEach(q => { const b = ppBbox(q); x.strokeRect(b.x - 3 * k, b.y - 3 * k, b.w + 6 * k, b.h + 6 * k); X0 = Math.min(X0, b.x); Y0 = Math.min(Y0, b.y); X1 = Math.max(X1, b.x + b.w); Y1 = Math.max(Y1, b.y + b.h); }); x.strokeStyle = '#4aa8ff'; x.strokeRect(X0 - 8 * k, Y0 - 8 * k, X1 - X0 + 16 * k, Y1 - Y0 + 16 * k); x.restore(); return; }
        if (ppP.tool === 'select' && s.k === 'path' && ppP.many.length < 2) anchors(x, s, k, false);   // ↖️ 고르기 = 점도 보여요 (바로 끌어 옮겨요)
        if (ppP.tool === 'direct') { if (simpOn()) return; anchors(x, s, k, false); if (ppP.tool === 'direct' && ppP.pm === 'add' && ppP.addHover) { const q = ppP.addHover; x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#7a5cff'; x.lineWidth = 1.6 * k; x.beginPath(); x.arc(q.x, q.y, 5 * k, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(q.x - 3 * k, q.y); x.lineTo(q.x + 3 * k, q.y); x.moveTo(q.x, q.y - 3 * k); x.lineTo(q.x, q.y + 3 * k); x.stroke(); x.restore(); } return; }
        const d = ppP.drag, F = d && d.handle === 'rot' && d.s === s && (s.k === 'path' || s.k === 'group') ? { cx: d.c.x, cy: d.c.y, w: d.b0.w, h: d.b0.h, r: (d.ang || 0) * 180 / Math.PI } : vecFrame(s);   // 🕹 조절 틀 하나 (js/xform.js · 도련 12-20)
        if (window.XForm) XForm.draw(x, F, k);
    }
    function anchors(x, s, k, pen) {
        if (s.k !== 'path') return; const hs = 4.5 * k;
        x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.2 * k;
        x.save(); x.globalAlpha = .9; const p = shapePath(s); x.lineWidth = 1.2 * k; x.stroke(p); x.restore();
        s.pts.forEach((a, i) => {
            const on = (ppP.pt && ppP.pt.s === s && ppP.pt.i === i) || mpHas(s, i);
            [a.hi, a.ho].forEach(h => { if (!h || (Math.abs(h.x - a.x) < .5 && Math.abs(h.y - a.y) < .5)) return; if (!on && !pen) return; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(h.x, h.y); x.stroke(); x.beginPath(); x.arc(h.x, h.y, hs * .8, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); });
            x.save(); x.beginPath(); x.arc(a.x, a.y, 3.2 * k, 0, 7); x.fillStyle = on ? '#e0457b' : '#fff'; x.fill(); x.strokeStyle = '#e0457b'; x.lineWidth = 1.6 * k; x.stroke(); x.restore();   // ⚪ 점 = 작은 흰 동그라미 + 분홍 테 · 고른 점 = 분홍으로 채움 (도련 11-29 · 예전 파란 네모)
        });
    }
    function localP(s, p) { if (s.k === 'path' || !s.rot) return p; const b = ppBbox(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = -s.rot * Math.PI / 180, dx = p.x - cx, dy = p.y - cy; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; }
    /* 🕹 지금 모드의 조절 틀 (js/xform.js · 도련 12-20 '6개 툴 다 똑같이') : 그림 ➰ 떼어 낸 그림 · ✒️ 고른 모양 · 💠 고른 모양 · 🧩 CSS 상자 · 🌀 고른 SVG 모양 */
    function xfNow() {
        if (!window.XForm || !selOn()) return null;   // ✋ 선택을 고른 때만 (도련 12-20)
        if (ppP.mode === 'px' && ppP.fl && (ppP.tool === 'lasso' || ppP.tool === 'move')) return flFrame();
        if (ppP.mode === 'vec' && ppP.sel && ppP.tool === 'select' && ppP.cur && ppP.cur.shapes && ppP.cur.shapes.includes(ppP.sel) && ppP.many.length < 2) return vecFrame(ppP.sel);
        if (isShp() && shpCur()) return shpFrame(shpCur());
        return null;
    }
    const ppXfK = () => 1 / Math.max(.05, ppScale());
    function xfDown(p) {                                                        // 🕹 틀을 잡았으면 = 끌기 시작 (모서리 · 변 · 🔗) · 안쪽은 원래대로 옮기기
        const F = xfNow(); if (!F) return false; const H = XForm.hit(F, p, ppXfK()); if (!H || H.k === 'move') return false;
        if (H.k === 'chain') { xfChain(); return true; }
        xfBegin(F, p, H); return true;
    }
    function xfBegin(F, p, H) {
        const d = { xf: 1, m: ppP.mode, D: XForm.start(F, p, H) };
        if (ppP.mode === 'px') d.T0 = Object.assign({}, ppP.fl.T);
        else if (isShp()) { const sh = shpCur().sh; histVec(ppP.cur); d.sh0 = { sx: shpSX(sh), sy: shpSY(sh), r: sh.r || 0, ox: sh.ox, oy: sh.oy }; d.o = F._o; d.c = F._c; }
        ppP.drag = d; ppSay(XForm.say(H), 1200); drawOv(); return true;
    }
    function xfDrag(p, e) {
        const d = ppP.drag, F0 = d.D.F0; d.moved = true; d.last = p;
        const F = XForm.move(d.D, p, { shift: e && e.shiftKey });
        const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1;
        if (d.m === 'px' && ppP.fl) { const T = ppP.fl.T; T.r = F.r; T.sx = d.T0.sx * kx; T.sy = d.T0.sy * ky; flApply(); drawOv(); return; }
        if (shpM(d.m)) { const s = shpCur(); if (!s) return; const sh = s.sh, u = shpU(), s0 = d.sh0, a0 = s0.r * Math.PI / 180;
            if (d.D.H.k === 'rot') { const dl = (F.r - F0.r) * Math.PI / 180, ox = d.o[0] - F0.cx, oy = d.o[1] - F0.cy; sh.r = Math.round((s0.r + F.r - F0.r) * 10) / 10; const nx = F0.cx + ox * Math.cos(dl) - oy * Math.sin(dl), ny = F0.cy + ox * Math.sin(dl) + oy * Math.cos(dl); sh.ox = (nx - ppP.W / 2) / u; sh.oy = (ny - ppP.H / 2) / u; }
            else { sh.sx = Math.round(s0.sx * kx * 1000) / 1000; sh.sy = Math.round(s0.sy * ky * 1000) / 1000; const lx = d.c[0] * (1 - kx), ly = d.c[1] * (1 - ky), nx = d.o[0] + lx * Math.cos(a0) - ly * Math.sin(a0), ny = d.o[1] + lx * Math.sin(a0) + ly * Math.cos(a0); sh.ox = (nx - ppP.W / 2) / u; sh.oy = (ny - ppP.H / 2) / u; }
            shpRegen(true); }
    }
    function xfUp(d) { if (shpM(d.m)) { shpRegen(false); paintProps(); return; } drawOv(); }
    function xfHover(p) { const st = ppQ('ppStage'); if (!st || ppP.drag) return; const F = xfNow(), H = F && XForm.hit(F, p, ppXfK()); const c = H && H.k !== 'move' ? XForm.cursor(F, H) : ''; if (st.style.cursor !== c) st.style.cursor = c; }
    function xfChain() { XForm.toggle(); ppSay(XForm.lock ? '🔗 쇠사슬 켜짐 = 가로 · 세로 같은 비율로' : '🔗 쇠사슬 꺼짐 = 잡은 방향만 (가운데 기준 양쪽 똑같이)', 1700); drawOv(); }
    const vecFrame = s => { const b = ppBbox(s); return { cx: b.x + b.w / 2, cy: b.y + b.h / 2, w: b.w, h: b.h, r: s.k !== 'path' && s.k !== 'group' ? (s.rot || 0) : 0 }; };   // 🕹 곡선 조절 틀 (모양 그대로 · 모양 · 글씨는 제 돌기)
    function hitHandle(s, p) {                                                  // 🔴 모서리 = 'rot' · 🔵 변 = 'ex' / 'ey' · 🔗 = 'chain' (js/xform.js · 도련 12-20)
        if (!window.XForm) return null; const H = XForm.hit(vecFrame(s), p, 1 / Math.max(.05, ppScale())); if (!H || H.k === 'move') return null;
        return H.k === 'edge' ? 'e' + H.ax : H.k;
    }
    function hitAnchor(s, p) {
        if (!s || s.k !== 'path') return null; const r = 9 / Math.max(.05, ppScale()), ra = pickOn() ? pickR() : r;
        for (let i = 0; i < s.pts.length; i++) { const a = s.pts[i]; if (ppP.pt && ppP.pt.s === s && ppP.pt.i === i) { if (a.hi && ppDist(a.hi, p) < r) return { i, h: 'hi' }; if (a.ho && ppDist(a.ho, p) < r) return { i, h: 'ho' }; } }
        let best = null; s.pts.forEach((a, i) => { const d = ppDist(a, p); if (d < ra && (!best || d < best.d)) best = { i, h: null, d }; });   // 🎯 범위 안 가장 가까운 점
        return best;
    }
    function mates(L, s, i) {                                                   // 닿은 점 = 같은 자리 (반 px) 다른 모양의 점 · ✂️ 로 뗀 자리는 빼요
        const a = s.pts[i], k = `${Math.round(a.x * 2)},${Math.round(a.y * 2)}`; if ((L.loose || []).includes(k)) return [];
        const o = []; L.shapes.forEach(q => { if (q.k !== 'path') return; q.pts.forEach((b, j) => { if ((q !== s || j !== i) && Math.abs(b.x - a.x) < .6 && Math.abs(b.y - a.y) < .6) o.push(b); }); }); return o;
    }
    function moveShape(s, dx, dy) { if (s.k === 'group') { s.items.forEach(it => moveShape(it, dx, dy)); return; } if (s.k === 'path') s.pts.forEach(a => [a, a.hi, a.ho].forEach(q => { if (q) { q.x += dx; q.y += dy; } })); else { s.x += dx; s.y += dy; } }
    function scaleShape(s, b0, b1, orig) {                                     // orig = 그때 모양 (복사본)
        const fx = b1.w / b0.w, fy = b1.h / b0.h, T = q => ({ x: b1.x + (q.x - b0.x) * fx, y: b1.y + (q.y - b0.y) * fy });
        if (s.k === 'group') { s.items.forEach((it, i) => { const o = orig.items[i], ib = ppBbox(o); scaleShape(it, ib, { x: b1.x + (ib.x - b0.x) * fx, y: b1.y + (ib.y - b0.y) * fy, w: ib.w * fx, h: ib.h * fy }, o); }); return; }
        if (s.k === 'path') s.pts = orig.pts.map(a => ({ x: T(a).x, y: T(a).y, hi: a.hi ? T(a.hi) : null, ho: a.ho ? T(a.ho) : null, sm: a.sm }));
        else { s.x = b1.x; s.y = b1.y; s.w = b1.w; s.h = b1.h; }
    }
    function rotShape(s, orig, ang, c, around) {
        if (s.k === 'group') { s.items.forEach((it, i) => rotShape(it, orig.items[i], ang, c, true)); return; }
        if (around && s.k !== 'path') { const b = ppBbox(orig), ox = b.x + b.w / 2, oy = b.y + b.h / 2, co = Math.cos(ang), si = Math.sin(ang), nx = c.x + (ox - c.x) * co - (oy - c.y) * si, ny = c.y + (ox - c.x) * si + (oy - c.y) * co; s.x = orig.x + nx - ox; s.y = orig.y + ny - oy; s.rot = ((orig.rot || 0) + ang * 180 / Math.PI) % 360; return; }
        if (s.k === 'path') { const co = Math.cos(ang), si = Math.sin(ang), R = q => ({ x: c.x + (q.x - c.x) * co - (q.y - c.y) * si, y: c.y + (q.x - c.x) * si + (q.y - c.y) * co }); s.pts = orig.pts.map(a => ({ x: R(a).x, y: R(a).y, hi: a.hi ? R(a.hi) : null, ho: a.ho ? R(a.ho) : null, sm: a.sm })); }
        else s.rot = ((orig.rot || 0) + ang * 180 / Math.PI) % 360;
    }
    const ppClone = s => JSON.parse(JSON.stringify(s));
    function needVec() {
        const L = ppP.cur;
        if (!L || L.type !== 'vec') { ppSay('✒️ 곡선은 곡선 레이어에 그려요 (곡선 레이어를 골라요)', 2600); return null; }
        if (L.lock) { ppSay('🔒 잠긴 레이어예요'); return null; } if (!ppSeen(L)) { ppSay('👁 숨긴 레이어예요'); return null; }
        return L;
    }
    /* 점 찍기 */
    function ppPenDown(p) {
        const L = needVec(); if (!L) return;
        if (!ppP.pen) { histVec(L); const s = Object.assign(ppV0(), { k: 'path', pts: [], closed: false }); L.shapes.push(s); ppP.pen = { s }; ppP.sel = s; }
        const s = ppP.pen.s, a = s.pts;
        if (a.length > 2 && ppDist(a[0], p) < 10 / ppScale()) { s.closed = true; if (ppP.shapeFillDef) s.fill = ppP.color; penEnd(); ppSay('✒️ 닫았어요 · 🪣 칠하기로 색을 채워요'); return; }
        const pt = { x: p.x, y: p.y, hi: null, ho: null, sm: false }; a.push(pt); ppP.drag = { penPt: pt }; L.dirtyV = true; ppP.dirty = true; renderAll();
    }
    function penEnd() {
        if (ppP.pen && !ppP.cbSw && isShp() && cbSt()) cbDo(penEnd, 2); const pen = ppP.pen; if (!pen) return; ppP.pen = null;   // 〰 곡선 블록 = 블록 안에서 마무리
        if (pen.s.pts.length < 2) { const L = ppP.cur; if (L && L.shapes) L.shapes = L.shapes.filter(x => x !== pen.s); ppP.sel = null; } else symAdd(ppP.cur, pen.s);
        if (ppP.cur) ppP.cur.dirtyV = true; renderAll(); paintFloats();
    }
    /* 곡선 = 손으로 그은 선 → 점 몇 개 (둥근 점) */
    function ppSimplify(pts, eps) {
        if (pts.length < 3) return pts.slice();
        const A0 = pts[0], Z0 = pts[pts.length - 1];
        if (Math.hypot(Z0.x - A0.x, Z0.y - A0.y) < 1e-6) { let fi = 1, fd = 0; pts.forEach((q, i) => { const v = Math.hypot(q.x - A0.x, q.y - A0.y); if (v > fd) { fd = v; fi = i; } }); if (fi > 0 && fi < pts.length - 1) { const A = ppSimplify(pts.slice(0, fi + 1), eps), B = ppSimplify(pts.slice(fi), eps); return A.slice(0, -1).concat(B); } }   // 끝이 처음 점과 딱 같으면 (닫힌 곡선) = 가장 먼 점에서 나눠요 (도련 11-19 · 안 나누면 점 2개로 줄었어요)
        const d = (p, a, b) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / l; };
        let mi = 0, mx = 0; for (let i = 1; i < pts.length - 1; i++) { const v = d(pts[i], pts[0], pts[pts.length - 1]); if (v > mx) { mx = v; mi = i; } }
        if (mx > eps) { const A = ppSimplify(pts.slice(0, mi + 1), eps), B = ppSimplify(pts.slice(mi), eps); return A.slice(0, -1).concat(B); }
        return [pts[0], pts[pts.length - 1]];
    }
    function smoothPts(a, closed) {                                           // 둥근 점 : 이웃 점 방향으로 손잡이
        const n = a.length;
        a.forEach((p, i) => {
            const pr = a[i - 1] || (closed ? a[n - 1] : null), nx = a[i + 1] || (closed ? a[0] : null);
            if (!pr || !nx) { p.hi = p.ho = null; p.sm = false; return; }
            const tx = (nx.x - pr.x) / 6, ty = (nx.y - pr.y) / 6; p.hi = { x: p.x - tx, y: p.y - ty }; p.ho = { x: p.x + tx, y: p.y + ty }; p.sm = true;
        });
    }
    function curveEnd() {
        const raw = ppP.drag.curve; ppP.drag = null; const L = needVec(); if (!L || raw.length < 3) { renderAll(); return; }
        const closed = raw.length > 8 && ppDist(raw[0], raw[raw.length - 1]) < 14 / ppScale();
        let a = ppSimplify(raw, 3 / ppScale()).map(p => ({ x: p.x, y: p.y })); if (closed && a.length > 3) a.pop();
        smoothPts(a, closed); histVec(L);
        const s = Object.assign(ppV0(), { k: 'path', pts: a, closed, }); L.shapes.push(s); symAdd(L, s); L.dirtyV = true; ppP.sel = s; ppP.dirty = true; renderAll(); paintFloats(); paintProps();   // raw = 그은 점 그대로 (🎬 모션 '선 그대로' 가 써요 · 점을 고치면 안 써요) · 주석 뒤에 숨어 있던 '다시 그리기' 를 앞으로 (도련 12-21 '곡선이 사라져요')
    }
    /* 떠 있는 막대 : 모양 (칠 · 선 · 앞으로 · 복사 · 삭제) · 점 (둥근 · 꺾인 · 더하기 · 빼기) */
    /* ✋ 떠 있는 막대 옮기기 (도련 11-20 : 메뉴가 그리는 곳을 가려요) : ⠿ 손잡이 · 빈 곳을 끌면 옮겨요 · 모양을 따라가되 옮긴 만큼 떨어져서 · ⠿ 두 번 누르면 제자리 */
    const FLGRIP = '<b class="pp-grip" title="끌어서 메뉴를 옮겨요 · 두 번 누르면 제자리">⠿</b>';
    function flPlace(el, x, y) { const o = (ppP.flo && ppP.flo[el.id]) || { x: 0, y: 0 }; el.dataset.bx = x; el.dataset.by = y; el.style.left = (x + o.x) + 'px'; el.style.top = (y + o.y) + 'px'; }
    function flWire(el) {
        if (!el || el._flw) return; el._flw = 1;
        el.addEventListener('pointerdown', e => {
            if (e.target.closest('button, input, select')) return; e.preventDefault(); e.stopPropagation();
            ppP.flo = ppP.flo || {}; const now = Date.now();
            if (e.target.closest('.pp-grip') && now - (el._flT || 0) < 380) { el._flT = 0; delete ppP.flo[el.id]; flPlace(el, +el.dataset.bx || 0, +el.dataset.by || 0); return; }   // ⠿ 두 번 = 제자리 (터치도)
            el._flT = e.target.closest('.pp-grip') ? now : 0;
            const o0 = ppP.flo[el.id] || { x: 0, y: 0 }, x0 = e.clientX, y0 = e.clientY, k = el.offsetWidth / (el.getBoundingClientRect().width || el.offsetWidth || 1);   // 화면 px → 막대 자리 px (그림판이 줄어 있으면)
            try { el.setPointerCapture(e.pointerId); } catch (er) {} el.classList.add('moving');
            const mv = ev => { ppP.flo[el.id] = { x: o0.x + (ev.clientX - x0) * k, y: o0.y + (ev.clientY - y0) * k }; flPlace(el, +el.dataset.bx || 0, +el.dataset.by || 0); };
            const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.classList.remove('moving'); };
            el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        });
    }
    function paintFloats() { if (ppP.cbSw && !ppP.cbFl) return; if (!ppP.cbSw && isShp() && cbSt()) { ppP.cbFl = 1; try { cbDo(paintFloats); } finally { ppP.cbFl = 0; } return; }   // 〰 곡선 블록 = 고른 선 막대
        const fs = ppQ('ppFlS'); if (!fs) return; flWire(fs);
        if (ppP.mode === 'px' && ppP.fl) { const b = ppP.fl.box, q = toScr({ x: b.x + ppP.fl.dx + b.w / 2, y: b.y + ppP.fl.dy }); fs.hidden = false;
            fs.innerHTML = FLGRIP + `<button data-fx="small">－ 작게</button><button data-fx="big">＋ 크게</button><button data-fx="rl">⟲</button><button data-fx="rr">⟳</button><button data-fx="fx">↔ 뒤집기</button><button data-fx="fy">↕ 뒤집기</button><button data-fx="kl">◁ 기울이기</button><button data-fx="kr">기울이기 ▷</button><button data-fx="ok">✔ 붙이기</button>`;
            { const qb = toScr({ x: 0, y: b.y + ppP.fl.dy + b.h }), host = fs.offsetParent, hh = host ? host.clientHeight : innerHeight, fh = fs.offsetHeight || 80, below = qb.y + 22; flPlace(fs, q.x, below + fh <= hh - 4 ? below : Math.max(4, q.y - fh - 52)); } return; }   // ⬇ 그림 아래에 (위는 🕹 조절 틀 모서리 · 쇠사슬 · 12-20)
        fs.hidden = true;   /* ✒️ 고른 선 팝업 = 지움 (도련 12-26 '오른쪽 메뉴와 겹치고 가려요') */
    }
    function shapeAct(a) {   // 🗑 Delete 키 · 🌈 그라데이션 켜기 (고른 선 팝업은 지웠어요)
        const L = ppP.cur, s = ppP.sel; if (!s || !L) return;
        histVec(L);
        if (a === 'grad') { if (s.grad) s.grad = null; else { if (!s.fill) s.fill = ppP.color; s.grad = { c2: HEX6.test(ppP.gradB || '') && ppP.gradB !== s.fill ? ppP.gradB : '#ffffff', ang: 90 }; ppSay('🌈 오른쪽 칸에서 끝 색 · 방향을 바꿔요'); } }
        if (a === 'del') { const D = ppP.many.length > 1 ? ppP.many : [s]; L.shapes = L.shapes.filter(x => !D.includes(x)); ppP.sel = null; ppP.many = []; }
        L.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats(); paintProps();
    }
    /* ◦ 점 고치기 할 일 (도련 11-29 · 고르고 → 누르기 · 다른 걸 고를 때까지 그대로) : 옮기기 · 점 더하기 (선 위 누른 자리) · 점 빼기 · 둥근 점 · 꺾인 점 */
    const ppPM = [['move', '✋ 옮기기'], ['add', '➕ 점 더하기'], ['rm', '➖ 점 빼기'], ['sm', '⌒ 둥근 점'], ['cn', '∠ 꺾인 점'], ['cut', '✂️ 분리'], ['join', '🔗 붙이기'], ['simp', '🖌 단순화']];
    const simpOn = () => ppP.tool === 'direct' && ppP.pm === 'simp';            // 🖌 단순화 = 점 고치기 방법 하나 (예전 따로 도구)
    const pickOn = () => ppP.tool === 'direct' && ['move', 'rm', 'sm', 'cn', 'cut', 'join'].includes(ppP.pm || 'move');   // 🎯 범위 동그라미로 점 고르기 (도련 12-13 · 상품공방 기본몸 편집기와 같게)
    const pickR = () => (ppP.pickR || 14) / Math.max(.05, ppScale());
    const mpHas = (s, i) => (ppP.mpts || []).some(q => q.s === s && q.i === i);   // ✋ 여러 점 고르기 { s, i }
    const PM_SAY = { move: '✋ 점 · 손잡이를 끌어 옮겨요', add: '➕ 선 위 원하는 곳을 누르면 그 자리에 점이 생겨요', rm: '➖ 지울 점을 눌러요', sm: '⌒ 둥글게 할 점을 눌러요', cn: '∠ 꺾을 점을 눌러요', cut: '✂️ 끊을 점을 눌러요 (닫힌 선 = 열려요 · 가운데 점 = 둘로 · 붙은 선은 떨어져요)', join: '🔗 선 끝 점 둘을 차례로 눌러요 (다른 선 = 한 선으로 · 같은 선 양 끝 = 닫혀요)', simp: '🖌 점이 많은 곳을 문지르면 더 적은 점으로 맞춰요' };
    function pmSet(k) { ppP.pm = k; ppP.addHover = null; ppP.joinA = null; ppQ('ppStage').dataset.pm = k; ppSay(PM_SAY[k] + (ppP.sel || k === 'simp' || k === 'join' ? '' : ' · 먼저 모양을 한 번 눌러 점을 보여 줘요'), 1800); paintTools(); drawOv(); }
    function sweepHit(p) {                                                     // ✋ 🎯 범위 안 점 = 고르기 (이 레이어 모양 모두)
        const r = pickR(), M = ppP.mpts = ppP.mpts || [];
        ppP.cur.shapes.forEach(s => { if (s.k !== 'path' || s.h) return; s.pts.forEach((a, i) => { if (ppDist(a, p) <= r && !mpHas(s, i)) M.push({ s, i }); }); });
    }
    function mptsDel() {                                                       // ✋ 고른 점 여러 개 빼기 (점 2개 아래로는 안 줄여요)
        const L = ppP.cur; histVec(L); let n = 0; const by = new Map(); ppP.mpts.forEach(q => { if (!by.has(q.s)) by.set(q.s, []); by.get(q.s).push(q.i); });
        by.forEach((is, s) => { is.sort((a, b) => b - a).forEach(i => { if (s.pts.length > 2) { s.pts.splice(i, 1); n++; } }); });
        ppP.mpts = []; ppP.pt = null; L.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats(); ppSay(`➖ 점 ${n}개를 뺐어요`, 1400);
    }
    function pointOp(s, i, a) {                                                // 그 점에 할 일 (Delete 키 · 할 일 누르기 같이)
        const L = ppP.cur; if (!s || s.k !== 'path' || !s.pts[i]) return; histVec(L); const A = s.pts;
        if (a === 'sm') { const B = A.map(p => ({ ...p })); smoothPts(B, s.closed); A[i].hi = B[i].hi; A[i].ho = B[i].ho; A[i].sm = true; if (!A[i].hi) { const n = A[i + 1] || A[0]; A[i].ho = { x: A[i].x + (n.x - A[i].x) / 3, y: A[i].y + (n.y - A[i].y) / 3 }; } ppP.pt = { s, i }; }
        if (a === 'cn') { A[i].hi = A[i].ho = null; A[i].sm = false; ppP.pt = { s, i }; }
        if (a === 'rm') { if (A.length <= 2) { L.shapes = L.shapes.filter(x => x !== s); ppP.sel = null; ppP.pt = null; } else { A.splice(i, 1); ppP.pt = null; } }
        L.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats();
    }
    const ppBzAt = (u, v, t) => { const p1 = u.ho || u, p2 = v.hi || v, m = 1 - t; return { x: m * m * m * u.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * v.x, y: m * m * m * u.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * v.y }; };
    function segHit(s, p) {                                                    // 선 위 가장 가까운 자리 { i, t, q } (손가락 · 마우스로 닿는 거리 안)
        if (!s || s.k !== 'path' || s.pts.length < 2) return null; const A = s.pts, n = s.closed ? A.length : A.length - 1, r = Math.max(10, (s.sw || 4) / 2 + 4) / Math.max(.05, ppScale()); let best = null;
        for (let i = 0; i < n; i++) { const u = A[i], v = A[(i + 1) % A.length]; for (let k = 0; k <= 40; k++) { const t = k / 40, q = ppBzAt(u, v, t), d = ppDist(q, p); if (d < r && (!best || d < best.d)) best = { i, t, q, d }; } }
        if (!best) return null; const u = A[best.i], v = A[(best.i + 1) % A.length]; let lo = Math.max(0, best.t - .025), hi = Math.min(1, best.t + .025);   // 조금 더 정확하게
        for (let k = 0; k < 20; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (ppDist(ppBzAt(u, v, a), p) < ppDist(ppBzAt(u, v, b), p)) hi = b; else lo = a; }
        best.t = (lo + hi) / 2; best.q = ppBzAt(u, v, best.t); return best.t < .01 || best.t > .99 ? null : best;   // 점 바로 위 = 새 점 없이
    }
    function splitAt(s, i, t) {                                                // 그 곡선을 t 에서 둘로 (모양 그대로 · 드카스텔조)
        const L = ppP.cur, A = s.pts, j = (i + 1) % A.length; histVec(L);
        const p0 = A[i], p3 = A[j], p1 = p0.ho || p0, p2 = p3.hi || p3, m = (u, v) => ({ x: u.x + (v.x - u.x) * t, y: u.y + (v.y - u.y) * t });
        const a1 = m(p0, p1), a2 = m(p1, p2), a3 = m(p2, p3), b1 = m(a1, a2), b2 = m(a2, a3), c = m(b1, b2), cv = !!(p0.ho || p3.hi);
        if (p0.ho) p0.ho = a1; if (p3.hi) p3.hi = a3;
        A.splice(i + 1, 0, { x: c.x, y: c.y, hi: cv ? b1 : null, ho: cv ? b2 : null, sm: cv }); ppP.pt = { s, i: i + 1 };
        L.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats(); ppSay('➕ 점을 더했어요', 900);
    }
    function ppCutAt(s, i) {                                                      // ✂️ 점 자르기 (닿은 점이면 = 같이 움직이던 것도 떼요)
        const L = ppP.cur; histVec(L); { const a = s.pts[i]; (L.loose = L.loose || []).push(`${Math.round(a.x * 2)},${Math.round(a.y * 2)}`); }
        if (s.closed) { const A = s.pts; s.pts = A.slice(i).concat(A.slice(0, i + 1).map((p, j) => j === i ? { ...p, hi: p.hi, ho: null } : p)); s.pts[0] = { ...s.pts[0], hi: null }; s.closed = false; ppSay('✂️ 열었어요'); }
        else if (i > 0 && i < s.pts.length - 1) { const B = Object.assign(ppClone(s), { id: ppUid++, pts: s.pts.slice(i).map(p => ({ ...p })) }); s.pts = s.pts.slice(0, i + 1); s.pts[i] = { ...s.pts[i], ho: null }; B.pts[0].hi = null; L.shapes.splice(L.shapes.indexOf(s) + 1, 0, B); ppSay('✂️ 둘로 나눴어요'); }
        L.dirtyV = true; ppP.dirty = true; renderAll();
    }
    /* 🔗 붙이기 (도련 12-01 '분리가 있으면 붙이기도') = ✂️ 분리의 반대 : 열린 선의 끝 점 둘 → 다른 선 = 두 번째 끝을 첫 끝 자리로 옮겨 한 선 (첫 선 모양 그대로) · 같은 선 양 끝 = 닫힌 선 */
    function endHit(p, skip) {                                                  // 누른 자리의 열린 선 끝 점 (보이지 않는 경계선 빼고 · 위 모양 먼저 · skip = 이미 고른 끝은 건너뛰어요 (✂️ 뗀 자리처럼 끝 둘이 겹칠 때))
        const L = ppP.cur; if (!L || L.type !== 'vec') return null; const r = 12 / Math.max(.05, ppScale()); let best = null, bd = r;
        for (let k = L.shapes.length - 1; k >= 0; k--) { const s = L.shapes[k]; if (s.k !== 'path' || s.h || s.closed || s.pts.length < 2) continue; for (const i of [0, s.pts.length - 1]) { if (skip && skip.s === s && skip.i === i) continue; const d = ppDist(s.pts[i], p); if (d < bd) { bd = d; best = { s, i }; } } }
        return best;
    }
    function joinDown(p) {
        const A = ppP.joinA, h = (A && endHit(p, A)) || endHit(p);
        if (!h) { ppSay(A ? '🔗 이어 붙일 선 끝 점을 눌러요 (점선 동그라미)' : '🔗 선 끝 점만 붙일 수 있어요 (점선 동그라미)', 1600); return; }
        if (!A || (A.s === h.s && A.i === h.i)) { ppP.joinA = A ? null : h; ppP.sel = h.s; ppP.pt = null; if (ppP.joinA) ppSay('🔗 이어 붙일 다른 끝 점을 눌러요', 1400); renderAll(); paintFloats(); return; }
        joinAt(A, h); ppP.joinA = null;
    }
    function joinAt(A, B) {
        const L = ppP.cur; histVec(L); const key = a => `${Math.round(a.x * 2)},${Math.round(a.y * 2)}`, rev = s => s.pts.reverse().forEach(a => { const t = a.hi; a.hi = a.ho; a.ho = t; });
        const unloose = (...q) => { if (L.loose) L.loose = L.loose.filter(k => !q.some(a => key(a) === k)); };   // ✂️ 로 뗀 표시도 지워요 (다시 같이 움직여요)
        if (A.s === B.s) {                                                      // 같은 선 양 끝 = 닫아요 (같은 자리면 점 하나로)
            const s = A.s, a = s.pts[0], z = s.pts[s.pts.length - 1]; unloose(a, z);
            if (ppDist(a, z) < 1 && s.pts.length > 2) { a.hi = z.hi ? { x: z.hi.x + a.x - z.x, y: z.hi.y + a.y - z.y } : null; s.pts.pop(); }
            s.closed = true; ppP.sel = s; ppSay('🔗 닫았어요', 1200);
        } else {                                                                // 두 선 = 첫 선 끝 → 두 번째 선 (두 번째 끝을 첫 끝 자리로 옮겨 점 하나)
            const s = A.s, t = B.s; if (A.i === 0) rev(s); if (B.i !== 0) rev(t);
            const e = s.pts[s.pts.length - 1], f = t.pts[0], dx = e.x - f.x, dy = e.y - f.y; unloose(e, f);
            e.ho = f.ho ? { x: f.ho.x + dx, y: f.ho.y + dy } : null; e.sm = false;
            s.pts = s.pts.concat(t.pts.slice(1)); L.shapes.splice(L.shapes.indexOf(t), 1); ppP.many = [s]; ppP.sel = s; ppSay('🔗 한 선으로 붙였어요', 1200);
        }
        ppP.pt = null; L.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats(); paintProps();
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppvec'] = true;
