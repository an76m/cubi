'use strict';
/* 말랑달콤 다이어리 - js/pptouch.js
   👆 그림판 손가락 · 마우스 · 키보드 · 안내선
   쓰는 부품 : ppvec · ppbrush · padpaint · ppview · pphandle · pphist · ppblock */

    /* ================= 손가락 · 마우스 ================= */
    function dragCancel() {                                                     // 👆👆 둘째 손가락이 닿으면 = 첫 손가락으로 그리던 것 버려요 (js/paperview.js)
        const d = ppP.drag; ppP.drag = null; ppP.down = null; ppP.lasso = null; if (!d) return;
        if (d.smudge) { const h = ppP.hist.pop(); if (h) restore(h); }
        if (d.stroke) { if (d.airT) clearInterval(d.airT); clearTimeout(d.qsT); if (d.cv) d.cv.getContext('2d').clearRect(0, 0, ppP.W, ppP.H); ppP.hist.pop(); }   // 붓 = 시작할 때 넣은 되돌리기 칸도 빼요
        renderAll(); drawOv();
    }
    /* 📏 안내선 (도련 12-25 '눈금 · 안내선') : P.gd = { x: [세로 줄 자리], y: [가로 줄 자리] } (종이 px · 도안마다 저장) · 📏 켜면 종이 위 · 왼쪽 눈금 띠 · 띠에서 끌면 새 줄 · 줄을 끌면 옮기기 · 종이 밖 = 빼기 · 🧲 모양 자석이 붙어요 */
    const gdOk = () => { const g = ppP.gd || {}, ok = a => (Array.isArray(a) ? a : []).map(Number).filter(Number.isFinite).slice(0, 40); return { x: ok(g.x), y: ok(g.y) }; };
    const gdBand = () => 16 / Math.max(.05, ppScale());
    function ppGdDown(p) { if (!ppP.gdOn) return false; const g = ppP.gd = gdOk(), b = gdBand(), tol = 6 / Math.max(.05, ppScale());
        const hx = g.x.findIndex(v => Math.abs(v - p.x) < tol), hy = g.y.findIndex(v => Math.abs(v - p.y) < tol);
        if (p.y >= 0 && p.y < b && p.x > b) { g.x.push(p.x); ppP.drag = { gd: 'x', i: g.x.length - 1 }; }
        else if (p.x >= 0 && p.x < b && p.y > b) { g.y.push(p.y); ppP.drag = { gd: 'y', i: g.y.length - 1 }; }
        else if (hx >= 0) ppP.drag = { gd: 'x', i: hx }; else if (hy >= 0) ppP.drag = { gd: 'y', i: hy }; else return false;
        drawOv(); return true; }
    function gdMove(p) { const d = ppP.drag, g = ppP.gd; g[d.gd][d.i] = Math.round(d.gd === 'x' ? p.x : p.y); d.out = d.gd === 'x' ? p.x < 0 || p.x > ppP.W : p.y < 0 || p.y > ppP.H; drawOv(); }
    function gdUp() { const d = ppP.drag, g = ppP.gd; ppP.drag = null; if (d.out) g[d.gd].splice(d.i, 1); ppP.dirty = true; drawOv(); }
    function gdDraw(x, k) { if (!ppP.gdOn) return; const g = gdOk(), b = gdBand(); x.save();
        x.fillStyle = 'rgba(255,255,255,.82)'; x.fillRect(0, 0, ppP.W, b); x.fillRect(0, 0, b, ppP.H); x.strokeStyle = 'rgba(107,68,56,.45)'; x.lineWidth = k; x.beginPath();
        for (let i = 0; i <= ppP.W; i += 10) { const L = i % 100 === 0 ? b : i % 50 === 0 ? b * .6 : b * .3; x.moveTo(i, 0); x.lineTo(i, L); }
        for (let j = 0; j <= ppP.H; j += 10) { const L = j % 100 === 0 ? b : j % 50 === 0 ? b * .6 : b * .3; x.moveTo(0, j); x.lineTo(L, j); } x.stroke();
        x.strokeStyle = '#3fb3e8'; x.lineWidth = 1.5 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); g.x.forEach(v => { x.moveTo(v, 0); x.lineTo(v, ppP.H); }); g.y.forEach(v => { x.moveTo(0, v); x.lineTo(ppP.W, v); }); x.stroke(); x.restore(); }
    function ppDown(e) {
        if (e.target.closest('.pp-fl')) return;
        if (!ppP.cbSw && isShp() && cbSt()) { cbDo(() => ppDown(e), 1); if (ppP.drag) ppP.drag.cb = 1; else { paintFloats(); paintProps(); } return; }   // 〰 곡선 블록 = 곡선 도구 그대로 (블록 안 점 목록)
        if (e.pointerType === 'mouse' && e.button > 0 && e.button !== 1) return;
        if (ppP.mode === 'flt' && ppP.sfPn != null && sfPnDown(e)) return;   // 🖌 나오는 곳 칠하기
        if (ppP.mode === 'flt' && ppP.sfPth != null && sfPthDown(e)) return;   // ✏️ 종이에서 길 고치기
        if (ppP.mode === 'flt' && (sfWxDown(e) || sfEmDown(e))) return;   // ✨ 알갱이 나오는 곳 끌기
        if (ppP.mode === 'flt') { if (fltL() && ppP.rTab === 'ly') { ppP.rTab = 'bk'; paintProps(); return; } ppSay('🪄 왼쪽 부품을 쌓아 필터를 만들어요 · 다른 레이어는 오른쪽 레이어 목록에서 골라요', 1800); return; }   // 종이를 누르면 = 필터 탭 (모양 · 패턴과 같게 · 2117)
        const st = ppQ('ppStage'); try { st.setPointerCapture(e.pointerId); } catch (er) {}
        const p = toDoc(e); ppP.down = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
        if (ppGdDown(p)) return;   // 📏 안내선 (어느 모드에서나 먼저)
        if (ppP.gsel && !grpF() && ppP.cur && ppP.cur.type !== 'paper') { ppP.gsel = null; paintLayers(); } if (ppP.gsel && grpF()) { grpDown(p); return; }   // 📁 폴더 틀 (빈 폴더 = 그대로 그려요)
        const t = ppP.tool;
        if (isShp()) { shpDown(p); return; }   // 💠 모양 = 고르기 · 끌어 옮기기
        if (ppP.mode === 'px') {
            if (t === 'drop') { ppPick(p); return; }
            if (t === 'fill') { ppFlood(p); return; }
            if (t === 'grad') { pxAuto(); if (!canPaint(ppP.cur)) return; ppP.drag = { gradPv: 1, a: p, b: p }; return; }
            if (t === 'smudge') { strokeStart(e, p); return; }
            if (t === 'lasso') { if (ppP.fl && xfDown(p)) return; if (ppP.fl && inFloat(p)) { ppP.drag = { flMove: 1, p0: p, dx: ppP.fl.dx, dy: ppP.fl.dy }; return; } commitFloat(); ppP.lasso = [p]; ppP.drag = { lasso: 1 }; return; }
            if (t === 'move') {
                const L = ppP.cur; if (!L || L.lock) { ppSay('🔒 잠긴 레이어예요'); return; }
                if (L.type === 'px') { if (!ppP.fl) liftAll(); if (ppP.fl && xfDown(p)) return; if (ppP.fl) { ppP.drag = { flMove: 1, p0: p, dx: ppP.fl.dx, dy: ppP.fl.dy }; return; } return; }   // ✋ 선택 = 틀 (모서리 돌리기 · 변 늘이기 · 어디든 끌면 옮기기)
                if (L.type === 'vec') { histVec(L); ppP.drag = { vmoveAll: 1, p0: p }; return; }
                ppSay('🧵 종이는 옮기지 않아요'); return;
            }
            strokeStart(e, p); renderAll(); return;
        }
        /* ✒️ 곡선 */
        if (t === 'pen') { ppPenDown(p); return; }
        if (t === 'curve') { if (!needVec()) return; ppP.drag = { curve: [p] }; return; }
        if (t === 'line') { const L = needVec(); if (!L) return; ppP.drag = { newS: Object.assign(ppV0(), { k: 'path', pts: [{ x: p.x, y: p.y, hi: null, ho: null, sm: false }, { x: p.x, y: p.y, hi: null, ho: null, sm: false }], closed: false, sw: Math.max(2, ppP.vsw) }), a: p, line: 1 }; return; }
        if (simpOn()) { const L = needVec(); if (!L) return; histVec(L); ppP.drag = { simp: 1, hit: new Map(), r: (ppP.simpR || 20) / Math.max(.05, ppScale()) }; simpHit(p); drawOv(); return; }
        if (t === 'paint') { const s = topShape(p); if (!s) { ppSay('🪣 칠할 모양을 눌러요'); return; } histVec(ppP.cur); s.fill = ppP.color; ppP.sel = s; ppP.cur.dirtyV = true; ppP.dirty = true; renderAll(); paintFloats(); return; }
        if (t === 'direct') {
            const pm = ppP.pm || 'move';
            if (pm === 'join') { joinDown(p); return; }   // 🔗 붙이기 = 고른 모양과 상관없이 선 끝 점 (도련 12-01)
            if (ppP.allPts && pm !== 'add' && !(ppP.sel && hitAnchor(ppP.sel, p))) { const L = ppP.cur, q = L && L.type === 'vec' ? [...L.shapes].reverse().find(z => z.k === 'path' && hitAnchor(z, p)) : null; if (q) { ppP.sel = q; ppP.many = [q]; ppP.pt = null; } }   // 👁 점 모두 보기 = 보이는 점을 바로 (그 모양이 저절로 골라져요)
            if (pm === 'add') { const s0 = ppP.sel && ppP.sel.k === 'path' ? ppP.sel : null, h0 = segHit(s0, p), s1 = h0 ? s0 : topShape(p), h = h0 || (s1 && s1.k === 'path' ? segHit(s1, p) : null); if (h) { ppP.sel = s1; ppP.many = [s1]; splitAt(s1, h.i, h.t); paintProps(); return; } }   // ➕ 누른 자리에 (고른 모양 먼저 · 아니면 누른 선)
            else if (pm === 'move' && (ppP.sel || (ppP.mpts || []).length)) {     // ✋ 옮기기 = 점 고르기 (도련 12-13 · Ctrl = 하나씩 · Shift = 사이 모두 · 고른 점 끌기 = 같이)
                const cand = [ppP.sel].concat((ppP.mpts || []).map(q => q.s)).filter((q, i, a) => q && a.indexOf(q) === i); let hs = null, h = null;
                for (const q of cand) { const t = hitAnchor(q, p); if (t && (!h || t.h || (!h.h && t.d < h.d))) { h = t; hs = q; } if (h && h.h) break; }
                if (h && h.h) { histVec(ppP.cur); ppP.mpts = []; ppP.pt = { s: hs, i: h.i }; ppP.drag = { anchor: h, s: hs, p0: p, mates: [] }; renderAll(); paintFloats(); return; }
                if (h) {
                    const M = ppP.mpts = ppP.mpts || [];
                    if (e.ctrlKey || e.metaKey) { if (!M.length && ppP.pt) M.push({ s: ppP.pt.s, i: ppP.pt.i }); const j = M.findIndex(q => q.s === hs && q.i === h.i); if (j >= 0) M.splice(j, 1); else M.push({ s: hs, i: h.i }); ppP.ptA = { s: hs, i: h.i }; ppP.pt = M.length === 1 ? { s: M[0].s, i: M[0].i } : null; ppP.sel = hs; renderAll(); return; }
                    if (e.shiftKey && ppP.ptA && ppP.ptA.s === hs) { const a = Math.min(ppP.ptA.i, h.i), b = Math.max(ppP.ptA.i, h.i); if (!M.length && ppP.pt) M.push({ s: ppP.pt.s, i: ppP.pt.i }); for (let j = a; j <= b; j++) if (!mpHas(hs, j)) M.push({ s: hs, i: j }); ppP.pt = null; ppP.sel = hs; renderAll(); return; }
                    ppP.ptA = { s: hs, i: h.i }; ppP.sel = hs;
                    if (M.length > 1 && mpHas(hs, h.i)) { histVec(ppP.cur); ppP.drag = { mgroup: 1, p0: p, orig: M.map(q => ({ a: q.s.pts[q.i], o: ppClone(q.s.pts[q.i]) })).filter(q => q.a) }; renderAll(); return; }
                    ppP.mpts = [{ s: hs, i: h.i }]; histVec(ppP.cur); ppP.pt = { s: hs, i: h.i }; ppP.drag = { anchor: h, s: hs, p0: p, mates: mates(ppP.cur, hs, h.i) }; renderAll(); paintFloats(); return;
                }
            }
            if (pm === 'move' && ppP.cur && ppP.cur.type === 'vec') { ppP.drag = { msw: 1, a: p, path: [p], go: false, add: e.ctrlKey || e.metaKey || e.shiftKey }; return; }   // ✋ 점이 아닌 곳을 누른 채 끌기 = 🎯 범위가 지나간 점 모두 (도련 12-13 : 상자 고르기는 뺐어요) · 그냥 누르기 = 그 자리 모양 고르기 (up)
            if (ppP.sel && pm !== 'move' && pm !== 'add') { const h = hitAnchor(ppP.sel, p);
                if (h && !h.h && pm === 'cut') { if (ppP.sel.k === 'path') ppCutAt(ppP.sel, h.i); paintFloats(); return; }   // ✂️ 분리 (붙은 점이면 같이 움직이던 것도 떼요)
                if (h && !h.h) { pointOp(ppP.sel, h.i, pm); return; } }               // ➖ ⌒ ∠ = 누른 점에 바로
            const s = topShape(p); ppP.sel = s; ppP.pt = null; ppP.mpts = []; if (s && s.k !== 'path') ppSay('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 고르기로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return;
        }
        if (t === 'select') {   /* ↖️ 고르기 하나 (도련 12-25 '선택 · 점 고치기 · 옮기기가 헷갈려') : 틀 손잡이 = 크기 · 돌리기 · 점 = 점 옮기기 · 모양 = 고르고 옮기기 · 빈 곳 = 레이어 전체 옮기기 */
            const ah0 = ppP.sel && ppP.sel.k === 'path' && ppP.many.length < 2 ? hitAnchor(ppP.sel, p) : null;   // ◦ 점이 틀 손잡이와 겹치면 = 점 먼저 (손잡이는 점에서 조금 떨어져서)
            if (ppP.sel) { const h = hitHandle(ppP.sel, p); if (h === 'chain') { xfChain(); return; } if (h && !ah0) { histVec(ppP.cur); const b = ppBbox(ppP.sel); ppP.drag = { handle: h, s: ppP.sel, b0: b, orig: ppClone(ppP.sel), p0: p, c: { x: b.x + b.w / 2, y: b.y + b.h / 2 } }; return; } }
            if (ah0) { const ah = ah0; { histVec(ppP.cur); ppP.mpts = [{ s: ppP.sel, i: ah.i }]; ppP.pt = { s: ppP.sel, i: ah.i }; ppP.drag = { anchor: ah, s: ppP.sel, p0: p, mates: ah.h ? [] : mates(ppP.cur, ppP.sel, ah.i) }; renderAll(); paintFloats(); return; } }   // ◦ 점 = 바로 옮겨요
            const s = topShape(p);
            if (!s && !(ppP.addSel || e.shiftKey)) { ppP.sel = null; ppP.pt = null; ppP.many = []; const L = ppP.cur; if (L && L.type === 'vec' && L.shapes.length) { histVec(L); ppP.drag = { vmoveAll: 1, p0: p }; } renderAll(); paintFloats(); paintProps(); return; }   // 빈 곳 = 모두 같이 옮기기
            if ((ppP.addSel || e.shiftKey) && ppP.sel && s) { const M = ppP.many.length ? ppP.many : [ppP.sel]; ppP.many = M.includes(s) ? M.filter(q => q !== s) : M.concat(s); if (!ppP.many.length) ppP.many = [ppP.sel]; ppP.sel = ppP.many[ppP.many.length - 1]; ppP.addSel = false; if (ppP.many.length > 1) ppSay(`➕ ${ppP.many.length}개 골랐어요 · 위 막대에서 합치기 · 정렬`); renderAll(); paintFloats(); paintProps(); return; }
            if (ppP.many.length > 1 && s && ppP.many.includes(s)) { histVec(ppP.cur); ppP.drag = { manyMove: 1, last: p }; return; }
            ppP.sel = s; ppP.pt = null; ppP.many = s ? [s] : []; ppP.addSel = false;
            if (s) { histVec(ppP.cur); ppP.drag = { smove: 1, s, last: p }; }
            renderAll(); paintFloats(); paintProps(); return;
        }
    }
    function ppMove(e) {
        if (!ppP.cbSw && ppP.drag && ppP.drag.cb) { cbDo(() => ppMove(e), 1); return; }
        if (!ppP.cbSw && !ppP.drag && isShp() && cbSt() && (ppP.cbT || 'pen') !== 'pen') { cbDo(() => ppMove(e)); return; }   // 〰 곡선 블록 = 단순화 · 범위 동그라미 · 점 더하기 자리 미리 보기
        const p = toDoc(e), br = ppQ('ppBr');
        { const st0 = ppQ('ppStage'); if (st0.dataset.mode !== ppP.mode) st0.dataset.mode = ppP.mode; }   // 🖱 곡선 · 모양 · 패턴 = 보통 화살표 (도련 12-22)
        if (ppP.drag && ppP.drag.gd) { gdMove(p); return; }
        if (ppP.drag && (ppP.drag.gxf || ppP.drag.gmv)) { grpDrag(p, e); return; }
        if (!ppP.drag && window.XForm) xfHover(p);   // 🕹 조절 틀 위 = 마우스 모양 (⟳ · ↔ · ↕)
        if (ppP.drag && ppP.drag.xf) { xfDrag(p, e); return; }
        if (ppP.drag && ppP.drag.shp) { shpMove(p); return; }
        if (ppP.mode === 'px' && ['brush', 'pencil', 'marker', 'dot', 'air', 'erase', 'stamp', 'smudge'].includes(ppP.tool) && !ppP.hand) { const s = ppQ('ppStage').getBoundingClientRect(), r = Math.max(4, (ppP.tool === 'pencil' ? Math.max(1, ppP.size * .35) : ppP.size / 2) * ppScale() * (ppP.tool === 'air' ? 3 : 1)); br.hidden = false; Object.assign(br.style, { left: (e.clientX - s.left - r) + 'px', top: (e.clientY - s.top - r) + 'px', width: r * 2 + 'px', height: r * 2 + 'px' }); } else br.hidden = true;
        if (ppP.pen && !ppP.drag) { ppP.pen.hover = p; drawOv(); }
        if (ppP.mode === 'vec' && (simpOn() || pickOn())) { ppP.hoverS = p; if (!ppP.drag) drawOv(); }
        if (ppP.mode === 'vec' && ppP.tool === 'direct' && ppP.pm === 'add' && !ppP.drag) { const h = segHit(ppP.sel && ppP.sel.k === 'path' ? ppP.sel : null, p); const q = h ? h.q : null; if ((q && !ppP.addHover) || (!q && ppP.addHover) || (q && ppP.addHover && ppDist(q, ppP.addHover) > .5)) { ppP.addHover = q; drawOv(); } }   // ➕ 찍힐 자리 미리 보기
        const d = ppP.drag; if (!d || !ppP.down || e.pointerId !== ppP.down.id) return;
        if (Math.hypot(e.clientX - ppP.down.sx, e.clientY - ppP.down.sy) > 3) ppP.down.moved = true;
        if (d.pan) { ppP.px = d.px + e.clientX - d.x; ppP.py = d.py + e.clientY - d.y; ppView(); return; }
        if (d.dts) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (ev.length ? ev : [e]).forEach(q => dtPut(toDoc(q))); return; }
        if (d.stroke) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => ppStroke(toDoc(q), q.pressure)); renderAll(); return; }
        if (d.lasso) { ppP.lasso.push(p); drawOv(); return; }
        if (d.smudge) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(q => smudgeTo(toDoc(q), q.pressure)); return; }
        if (d.gradPv) { d.b = p; drawOv(); return; }
        if (d.flMove) { ppP.fl.dx = d.dx + p.x - d.p0.x; ppP.fl.dy = d.dy + p.y - d.p0.y; renderAll(); return; }
        if (d.moveL) { d.dx = p.x - d.p0.x; d.dy = p.y - d.p0.y; renderAll(); return; }
        if (d.vmoveAll) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; d.p0 = p; ppP.cur.shapes.forEach(s => moveShape(s, dx, dy)); ppP.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.penPt) { const a = d.penPt; if (ppDist(a, p) > 3 / ppScale()) { a.ho = { x: p.x, y: p.y }; a.hi = { x: 2 * a.x - p.x, y: 2 * a.y - p.y }; a.sm = true; } ppP.cur.dirtyV = true; renderAll(); return; }
        if (d.curve) { d.curve.push(p); drawOv(); return; }
        if (d.simp) { simpHit(p); ppP.hoverS = p; drawOv(); return; }
        if (d.newS && d.line) { let b = p; if (e.shiftKey) { const an = Math.round(Math.atan2(p.y - d.a.y, p.x - d.a.x) / (Math.PI / 4)) * Math.PI / 4, L = ppDist(d.a, p); b = { x: d.a.x + Math.cos(an) * L, y: d.a.y + Math.sin(an) * L }; } d.newS.pts[1].x = b.x; d.newS.pts[1].y = b.y; drawOv(); return; }
        if (d.newS) { const b = e.shiftKey ? ppSq(d.a, p) : p; Object.assign(d.newS, { x: Math.min(d.a.x, b.x), y: Math.min(d.a.y, b.y), w: Math.abs(b.x - d.a.x), h: Math.abs(b.y - d.a.y) }); drawOv(); return; }
        if (d.manyMove) { ppP.many.forEach(q => moveShape(q, p.x - d.last.x, p.y - d.last.y)); d.last = p; ppP.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.smove) { moveShape(d.s, p.x - d.last.x, p.y - d.last.y); d.last = p; ppP.cur.dirtyV = true; renderAll(); paintFloats(); return; }
        if (d.msw) { if (!d.go) { if (ppDist(p, d.a) * ppScale() < 4) return; d.go = true; if (!d.add) ppP.mpts = []; ppP.pt = null; sweepHit(d.a); } d.path.push(p); sweepHit(p); ppP.hoverS = p; renderAll(); return; }
        if (d.mgroup) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; d.orig.forEach(({ a, o }) => { a.x = o.x + dx; a.y = o.y + dy; if (a.hi && o.hi) { a.hi.x = o.hi.x + dx; a.hi.y = o.hi.y + dy; } if (a.ho && o.ho) { a.ho.x = o.ho.x + dx; a.ho.y = o.ho.y + dy; } }); ppP.cur.dirtyV = true; renderAll(); return; }   // ✋ 고른 점 같이
        if (d.anchor) {
            const a = d.s.pts[d.anchor.i];
            if (!d.anchor.h) { const dx = p.x - a.x, dy = p.y - a.y; [a].concat(d.mates || []).forEach(q => { q.x += dx; q.y += dy; if (q.hi) { q.hi.x += dx; q.hi.y += dy; } if (q.ho) { q.ho.x += dx; q.ho.y += dy; } }); }   // 닿은 점 (다른 선 끝 · 경계선) 도 같이
            else { const h = d.anchor.h, o = h === 'hi' ? 'ho' : 'hi'; a[h] = { x: p.x, y: p.y }; if (ppP.hSep) a.sm = false; if (a.sm && a[o]) { const L0 = Math.hypot(a[o].x - a.x, a[o].y - a.y), L1 = Math.hypot(p.x - a.x, p.y - a.y) || 1; a[o] = { x: a.x - (p.x - a.x) * L0 / L1, y: a.y - (p.y - a.y) * L0 / L1 }; } }
            ppP.cur.dirtyV = true; renderAll(); paintFloats(); return;
        }
        if (d.handle) {
            const s = d.s;
            if (d.handle === 'rot') { const a0 = Math.atan2(d.p0.y - d.c.y, d.p0.x - d.c.x), a1 = Math.atan2(p.y - d.c.y, p.x - d.c.x); let ang = a1 - a0; if (e.shiftKey) ang = Math.round(ang / (Math.PI / 12)) * (Math.PI / 12); d.ang = ang; rotShape(s, d.orig, ang, d.c); }
            else { const b0 = d.b0, q = localP(d.orig, p), cx = b0.x + b0.w / 2, cy = b0.y + b0.h / 2, lk = XForm.lock !== !!e.shiftKey;   // 🔵 변 = 가운데 기준 양쪽 똑같이 · 🔗 = 같은 비율 (도련 12-20)
                let w = b0.w, h = b0.h; if (d.handle === 'ex') { w = Math.max(4, Math.abs(q.x - cx) * 2); if (lk && b0.w) h = Math.max(4, b0.h * w / b0.w); } else { h = Math.max(4, Math.abs(q.y - cy) * 2); if (lk && b0.h) w = Math.max(4, b0.w * h / b0.h); }
                const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
                scaleShape(s, b0, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, d.orig); }
            ppP.cur.dirtyV = true; renderAll(); paintFloats(); return;
        }
    }
    const ppSq = (a, p) => { const m = Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)); return { x: a.x + Math.sign(p.x - a.x || 1) * m, y: a.y + Math.sign(p.y - a.y || 1) * m }; };
    function ppUp(e) {
        if (!ppP.cbSw && ppP.drag && ppP.drag.cb) { cbDo(() => ppUp(e), 2); paintProps(); paintFloats(); return; }
        const d = ppP.drag; if (!ppP.down || e.pointerId !== ppP.down.id) return; ppP.down = null;
        if (!d) return;
        if (d.gd) { gdUp(); return; }
        if (d.dts) { ppP.drag = null; paintProps(); paintLayers(); drawOv(); return; }
        if (d.gxf || d.gmv) { ppP.drag = null; ppP.gF = null; ppP.dirty = true; renderAll(); paintLayers(); drawOv(); return; }
        if (d.stroke) { strokeEnd(); return; }
        if (d.xf) { ppP.drag = null; xfUp(d); return; }
        if (d.shp) { shpUp(); return; }
        ppP.drag = null;
        if (d.smudge) { ppP.dirty = true; renderAll(); return; }
        if (d.gradPv) { gradApply(d.a, d.b); drawOv(); return; }
        if (d.lasso) { lassoClose(); return; }
        if (d.moveL) { const L = ppP.cur, c = mkCv(ppP.W, ppP.H); c.getContext('2d').drawImage(L.cv, d.dx, d.dy); const x = L.cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(c, 0, 0); ppP.dirty = true; renderAll(); return; }
        if (d.curve) { ppP.drag = d; curveEnd(); return; }
        if (d.simp) { simpApply(d); return; }
        if (d.msw) {                                                              // ✋ 지나간 점 모두 (이 레이어 모양 모두)
            if (!d.go) { const s = topShape(d.a); ppP.sel = s; ppP.pt = null; ppP.mpts = []; if (s && s.k !== 'path') ppSay('◦ 점은 점 찍기 · 곡선으로 그린 모양에 있어요 · 이 모양은 ↖️ 고르기로 크기 · 돌리기'); renderAll(); paintFloats(); paintProps(); return; }   // 그냥 누르기 = 그 자리 모양 고르기
            const M = ppP.mpts || []; ppP.pt = M.length === 1 ? { s: M[0].s, i: M[0].i } : null; ppP.sel = M.length ? M[0].s : null; ppP.ptA = null;
            ppSay(M.length ? `✋ 점 ${M.length}개를 골랐어요 · 고른 점을 끌면 같이 움직여요` : '✋ 지나간 자리에 점이 없어요', 1600); renderAll(); paintFloats(); return;
        }
        if (d.newS && d.line && ppDist(d.newS.pts[0], d.newS.pts[1]) < 4) d.newS.pts[1].x += 120;
        if (d.newS) { const s = d.newS; if (!d.line && s.w < 4 && s.h < 4) { Object.assign(s, { x: d.a.x - 60, y: d.a.y - 60, w: 120, h: 120 }); } const L = ppP.cur; histVec(L); L.shapes.push(s); symAdd(L, s); L.dirtyV = true; ppP.sel = s; ppP.dirty = true; setTool('select'); renderAll(); paintFloats(); paintProps(); return; }
        if (d.penPt || d.smove || d.anchor || d.mgroup || d.handle || d.vmoveAll || d.flMove || d.manyMove) { ppP.dirty = true; renderAll(); paintFloats(); paintProps(); }   // 🎨 페인트 칸 = 끄는 동안 반 크기 → 놓으면 선명하게
    }
    function ppOnKey(e) {
        if (!ppP.on || !ppP.keyOn || e.target.closest && e.target.closest('input, textarea')) return;
        const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z', y = (e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'));
        if (y) { e.preventDefault(); ppRedo(); return; } if (z) { e.preventDefault(); ppUndo(); return; }
        if (!ppP.cbSw && isShp() && cbSt() && ['Enter', 'Escape', 'Delete', 'Backspace'].includes(e.key)) { e.preventDefault(); cbDo(() => ppOnKey(e), 2); return; }   // 〰 곡선 블록 = 곡선 단축키
        if (e.key === 'Enter' && ppP.pen) { penEnd(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && ppP.mode === 'vec' && ppP.tool === 'direct' && (ppP.mpts || []).length > 1) { e.preventDefault(); mptsDel(); return; }   // ✋ 고른 점 모두 빼기
        if ((e.key === 'Delete' || e.key === 'Backspace') && isShp() && shpCur()) { e.preventDefault(); shpDel(); return; }
        if ((e.key === 'Delete' || e.key === 'Backspace') && ppP.mode === 'vec' && ppP.sel) { e.preventDefault(); if (ppP.tool === 'direct' && ppP.pt) pointOp(ppP.pt.s, ppP.pt.i, 'rm'); else shapeAct('del'); return; }
        if (e.key === ' ' && !ppP.space) { ppP.space = true; document.addEventListener('keyup', function k(ev) { if (ev.key === ' ') { ppP.space = false; document.removeEventListener('keyup', k); } }); }
    }
    document.addEventListener('keydown', e => {                                // Esc = 그리던 것 먼저 끝내요 (태블릿 홈보다 · 잡는 단계에서)
        if (!ppP.on || !ppP.keyOn || e.key !== 'Escape' || !(ppP.pen || ppP.fl || ppP.sel)) return;
        if (isShp() && cbSt()) { e.stopImmediatePropagation(); cbDo(() => { if (ppP.pen) penEnd(); else { ppP.sel = null; ppP.pt = null; ppP.many = []; ppP.mpts = []; ppP.addSel = false; } }, 2); drawOv(); paintFloats(); paintProps(); return; }   // 〰 곡선 블록
        e.stopImmediatePropagation(); if (ppP.pen) penEnd(); else if (ppP.fl) commitFloat(); else { ppP.sel = null; ppP.pt = null; ppP.many = []; ppP.mpts = []; ppP.addSel = false; renderAll(); paintFloats(); paintProps(); }
    }, true);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pptouch'] = true;
