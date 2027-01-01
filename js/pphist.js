'use strict';
/* 말랑달콤 다이어리 - js/pphist.js
   ↩ 그림판 되돌리기
   쓰는 부품 : padpaint · pplayer · ppvec · ppbrush · ppview · ppui · ppprops */

    /* ================= 되돌리기 ================= */
    const H_MAX = 30;
    function ppPush(h) { ppP.hist.push(h); if (ppP.hist.length > H_MAX) ppP.hist.shift(); ppP.redo = []; }
    function histPx(L) { const c = mkCv(ppP.W, ppP.H); c.getContext('2d').drawImage(L.cv, 0, 0); ppPush({ t: 'px', L, c }); }
    function histVec(L) { if (ppP.cbSw) L = ppP.cbL; ppPush({ t: 'vec', L, s: JSON.stringify(L.shapes) }); }   // 〰 곡선 블록 = 진짜 모양 레이어를 기억
    const snapSt = () => ({ t: 'st', layers: ppP.layers.map(l => ({ l, p: { type: l.type, shapes: l.type === 'vec' ? JSON.parse(JSON.stringify(l.shapes)) : l.shapes, name: l.name, vis: l.vis, lock: l.lock, op: l.op, blend: l.blend, aLock: l.aLock, clip: !!l.clip, mk: l.mk && Object.assign({}, l.mk), blocks: l.blocks && JSON.parse(JSON.stringify(l.blocks)), pb: l.pb && JSON.parse(JSON.stringify(l.pb)), pa: l.pa && JSON.parse(JSON.stringify(l.pa)), els: l.els && JSON.parse(JSON.stringify(l.els)), box: l.box && Object.assign({}, l.box), text: l.text, env: l.env && Object.assign({}, l.env), gm: l.gm ? l.gm.slice() : null, grp: l.grp || 0, ov: l.ov, ok: l.ok, src: l.src } })), cur: ppP.cur, flds: ppP.flds.map(f => Object.assign({}, f)) });
    function histSt() { ppPush(snapSt()); }
    function restore(h) {
        if (h.t === 'multi') return { t: 'multi', items: h.items.slice().reverse().map(restore).reverse() };
        if (h.t === 'px') { const c = mkCv(ppP.W, ppP.H); c.getContext('2d').drawImage(h.L.cv, 0, 0); const x = h.L.cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(h.c, 0, 0); return { t: 'px', L: h.L, c }; }
        if (h.t === 'vec') { const now = JSON.stringify(h.L.shapes); h.L.shapes = JSON.parse(h.s); h.L.dirtyV = true; ppP.sel = null; ppP.pt = null; ppP.many = []; ppP.mpts = []; return { t: 'vec', L: h.L, s: now }; }
        const now = snapSt(); ppP.layers = h.layers.map(x => { Object.assign(x.l, x.p); if (x.l.type === 'vec') { if (!x.l.cache) x.l.cache = mkCv(ppP.W, ppP.H); x.l.shapes = JSON.parse(JSON.stringify(x.p.shapes)); x.l.dirtyV = true; } if (x.l.type === 'css') { x.l.blocks = JSON.parse(JSON.stringify(x.p.blocks || [])); x.l.pb = JSON.parse(JSON.stringify(x.p.pb || [])); x.l.pa = JSON.parse(JSON.stringify(x.p.pa || [])); x.l.box = Object.assign({}, x.p.box); x.l.dirtyV = true; } if (x.l.type === 'svg') { x.l.els = JSON.parse(JSON.stringify(x.p.els || [])); x.l.dirtyV = true; } if (x.l.type === 'paper' && x.p.mk) paperPaint(x.l); return x.l; }); ppP.cur = ppP.layers.includes(h.cur) ? h.cur : ppP.layers[ppP.layers.length - 1]; ppP.flds = h.flds.map(f => Object.assign({}, f, { open: (fldOf(f.id) || f).open })); ppP.gsel = null; ppP.gF = null; return now;
    }
    function ppUndo() { commitFloat(); penEnd(); const h = ppP.hist.pop(); if (!h) { ppSay('더 되돌릴 게 없어요', 900); return; } ppP.redo.push(restore(h)); ppAfter(); }
    function ppRedo() { const h = ppP.redo.pop(); if (!h) return; ppP.hist.push(restore(h)); ppAfter(); }
    function ppAfter() { if (ppP.sel && !(ppP.cur && (ppP.cur.shapes || []).includes(ppP.sel))) ppP.sel = null; ppP.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); }   // ↶ ↷ 뒤에도 왼쪽 목록 맞추기

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pphist'] = true;
