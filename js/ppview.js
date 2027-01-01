'use strict';
/* 말랑달콤 다이어리 - js/ppview.js
   🔍 그림판 보기 : 확대 · 합쳐 그리기 · 선명하게
   쓰는 부품 : pplayer · ppstack · padpaint · ppmemo · ppvec · ppfx · ppblock */

    /* ================= 보기 (확대 · 손바닥 · 맞춤) ================= */
    function ppFit() {
        const st = ppQ('ppStage'); if (!st || !st.clientWidth) return;
        PaperView.fit(ppP, st.clientWidth, st.clientHeight); ppView();   // 🧻 js/paperview.js
    }
    function ppView() {
        const d = ppQ('ppDoc'); if (!d) return; const k = ppP.base * ppP.z;
        Object.assign(d.style, { width: ppP.W + 'px', height: ppP.H + 'px', transform: PaperView.css(ppP) });   // 옮기기 · 확대 · 돌리기 = js/paperview.js
        const mw = ppMmW(), kr = mw ? MM_PX * mw / ppP.W : 0;                 // 📏 100% = 실제 크기 (도련 11-14 · 실제 mm 를 모르는 종이만 맞춤 기준)
        ppQ('ppZ').textContent = Math.round((kr ? k / kr : ppP.z) * 100) + '%'; ppQ('ppZ').title = kr ? '100% = 실제 크기' : '100% = 맞춤'; paintFloats(); hiSoon();
        { const st = ppQ('ppStage'); if (st) PaperView.share(ppP, ppP.W, ppP.W / 2, ppP.H / 2, st.clientWidth, st.clientHeight); }
    }
    function ppZoomAt(f, cx, cy) {
        const E = ppQ('ppStage'), st = E.getBoundingClientRect(); PaperView.zoomAt(ppP, f, cx == null ? null : cx - st.left - E.clientLeft, cy == null ? null : cy - st.top - E.clientTop, E.clientWidth, E.clientHeight); ppView();
    }
    function onView(v) {
        if (v === 'in') ppZoomAt(1.25); if (v === 'out') ppZoomAt(1 / 1.25); if (v === 'fit') ppFit(); if (v === 'real') realSize();
        if (v === 'hand') { ppP.hand = !ppP.hand; }
        if (v === 'wrap') { ppP.wrap = !ppP.wrap; ppSay(ppP.wrap ? '🔁 이어그리기 : 오른쪽 끝을 넘으면 왼쪽에서 이어져요' : '이어그리기 끔'); }
        if (v === 'guide') { ppP.gdOn = !ppP.gdOn; ppSay(ppP.gdOn ? '📏 종이 위 · 왼쪽 눈금에서 끌면 안내선 · 종이 밖으로 끌면 빼요' : '📏 안내선 숨김', 1800); }
        if (v === 'grid') ppP.grid = !ppP.grid; if (v === 'sym') { const S = [[false, 0], [true, 0], [false, 2], [false, 4], [false, 6], [false, 8]], i = S.findIndex(q => q[0] === !!ppP.sym && q[1] === (ppP.symN || 0)), n = S[(i + 1) % S.length]; ppP.sym = n[0]; ppP.symN = n[1];
            ppSay(ppP.sym ? '⇋ 대칭 : 왼쪽 · 오른쪽에 같이 그려져요' : ppP.symN ? `🌸 만화경 ${ppP.symN}조각 : 돌리고 뒤집어 같이 그려져요` : '대칭 끔'); const b = document.querySelector('.pp-view [data-v="sym"]'); if (b) b.textContent = ppP.symN ? `🌸 만화경 ${ppP.symN}` : '⇋ 대칭'; }
        viewFlags(true); drawOv();
    }
    const toDoc0 = e => { const E = ppQ('ppStage'), s = E.getBoundingClientRect(); return PaperView.inv(ppP, e.clientX - s.left - E.clientLeft, e.clientY - s.top - E.clientTop); };   // 돌려도 맞아요 (js/paperview.js)
    const toDoc = e => { const p = toDoc0(e); return !ppP.gsel && gmOn(ppP.cur) ? gmInv(ppP.cur.gm, p) : p; };   // 🔗 배치된 레이어를 고칠 때 = 그 레이어 자리로   // 돌려도 맞아요 (js/paperview.js)
    const ppScale = () => PaperView.K(ppP);   // 화면 px / 종이 px
    const toScr = p => PaperView.fwd(ppP, p.x, p.y);
    /* ================= 그리기 (합치기) ================= */
    let ppRaf = 0;
    function renderAll() { if (ppRaf) return; ppRaf = requestAnimationFrame(() => { ppRaf = 0; ppRender(); drawOv(); thumbsSoon(); if (ppP.cut && ppP.cut.on && !ppP.drag) cutSoon(); }); }
    let clipC = null, clipH = null;
    function clipTo(img, base, R) {                                            // 📎 클리핑 = 아래 레이어 그림 모양 안에만 (base 와 같은 공간 · R = 🔍 선명하게 보기)
        let c = R ? clipH : clipC; if (!c || c.width !== base.width || c.height !== base.height) { c = mkCv(base.width, base.height); if (R) { c._hi = 1; clipH = c; } else clipC = c; } const x = c.getContext('2d');
        x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); spDraw(x, img, 0, 0, R); x.globalCompositeOperation = 'destination-in'; x.drawImage(base, 0, 0); x.globalCompositeOperation = 'source-over'; return c;
    }
    /* 🔍 선명하게 보기 (도련 12-01 '곡선인데 확대하면 흐려요') : 화면 = 종이 크기 캔버스(ppCv)를 CSS 로 키워요 → 확대하면 흐려요
       → 보이는 곳만 화면 해상도(× 기기 배율)로 다시 그린 캔버스 ppHi 를 위에 · ✒️ 곡선 레이어 = 그 배율로 새로 그려 늘 선명 · 그림 레이어 = 원래 그림이라 키우기만
       · 겹 그림 ppOv (점 · 손잡이) 도 같은 칸 · ppCv 는 그대로 (좌표 · 미리보기 · 저장은 종이 크기) · R = { x, y 종이 px · w, h 캔버스 px · s 배율 } */
    function spDraw(cx, img, dx, dy, R) {                                      // 종이 좌표 그림 → 이 공간 (R 없으면 그대로 · R = 화면 배율로 · _hi = 이미 화면 공간)
        if (R && !img._hi) { cx.save(); cx.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); cx.drawImage(img, dx || 0, dy || 0); cx.restore(); }
        else cx.drawImage(img, (dx || 0) * (R ? R.s : 1), (dy || 0) * (R ? R.s : 1));
    }
    function hiBox(all) {                                                      // 🔍 보이는 종이 칸 (기기 픽셀에 맞춰) · 못 재면 null · all = 종이 밖까지 보이는 칸 다 (손잡이 · 틀 = 종이와 상관없이 · 도련 12-21)
        const st = ppQ('ppStage'), cv = ppQ('ppCv'); if (!st || !cv || !ppP.W || ppP.rot) return null;   // 돌린 종이 = 큰 칸 그림 안 써요
        const rs = st.getBoundingClientRect(), rd = cv.getBoundingClientRect(); if (rd.width < 1 || rs.width < 1) return null;
        const dpr = window.devicePixelRatio || 1, k = rd.width / ppP.W; let s = k * dpr;
        const x0 = Math.max(all ? -1e9 : 0, (rs.left - rd.left) / k), y0 = Math.max(all ? -1e9 : 0, (rs.top - rd.top) / k), x1 = Math.min(all ? 1e9 : ppP.W, (rs.right - rd.left) / k), y1 = Math.min(all ? 1e9 : ppP.H, (rs.bottom - rd.top) / k); if (x1 <= x0 || y1 <= y0) return null;
        const big = (x1 - x0) * (y1 - y0) * s * s; if (big > 12e6) s *= Math.sqrt(12e6 / big);   // 아주 큰 화면 = 가볍게
        const ox = rd.left * dpr, oy = rd.top * dpr, dl = Math.floor(ox + x0 * s), dt = Math.floor(oy + y0 * s), w = Math.max(1, Math.ceil(ox + x1 * s) - dl), h = Math.max(1, Math.ceil(oy + y1 * s) - dt);
        return { x: (dl - ox) / s, y: (dt - oy) / s, w, h, s };
    }
    function hiPlace(c, R) {                                                   // 캔버스를 보이는 칸에 (종이 좌표 · 부모가 확대해 줘요)
        if (c.width !== R.w) c.width = R.w; if (c.height !== R.h) c.height = R.h;
        Object.assign(c.style, { left: R.x + 'px', top: R.y + 'px', width: R.w / R.s + 'px', height: R.h / R.s + 'px', right: 'auto', bottom: 'auto' });
    }
    function layerHi(L, R) {                                                   // ✒️ 곡선 레이어 = 화면 배율로 새로 (바뀌었거나 칸이 바뀔 때만) · 그 밖 = 종이 크기 그림 그대로
        const img = layerImg(L); if (L.type !== 'vec') return img;
        const key = [L._ver, R.x, R.y, R.w, R.h, R.s, !!(ppP.drag && ppP.drag.anchor), L.gm ? L.gm.join(':') : ''].join(); if (L._hc && L._hk === key) return L._hc;
        const c = L._hc && L._hc.width === R.w && L._hc.height === R.h ? L._hc : mkCv(R.w, R.h), x = c.getContext('2d'); c._hi = 1;
        if (L.gsh) { if (gmOn(L)) return img; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.w, R.h); gsPaint(x, L, R); L._hc = c; L._hk = key; return c; }   // ⚡ 모양 = 화면 배율로 셰이더가 바로 (선명해요)
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.w, R.h); x.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); if (gmOn(L)) x.transform(...L.gm);
        L.shapes.forEach(s => drawShape(x, s)); L._hc = c; L._hk = key; return c;
    }
    function ppCompose(x, withStroke, R) {                                      // R = 🔍 화면 공간 (보이는 곳만 · 화면 배율) · 없으면 종이 크기
        const W = R ? R.w : ppP.W, H = R ? R.h : ppP.H, put = (img, dx, dy) => spDraw(x, img, dx, dy, R), vis = ppP.layers.filter(l => l.vis && l.type !== 'paper');
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); let base = null;
        const pp = ppP.layers.find(l => l.type === 'paper'); if ((!pp || !pp.vis) && ppP.cut && ppP.cut.on && ppP.cutImg) put(ppP.cutImg);   // ✂️ 종이를 꺼도 칼선은 그림 밑에 (도련 11-20 : 종이 끄고 흰 테두리가 안 보였어요)
        for (const L of ppP.layers) {
            if (!L.vis) continue;
            if (L.type === 'paper') { x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(layerImg(L)); if (ppP.cut && ppP.cut.on && ppP.cutImg) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; put(ppP.cutImg); } continue; }
            if (withStroke && L === ppP.liveL) continue;                     // 🎬 움직이는 블록 레이어 = 위 진짜 css 가 보여요
            const ev = envOn(L); let img = ev ? envImg(L) : R ? layerHi(L, R) : layerImg(L);
            if (withStroke && L === ppP.cur && ppP.drag && ppP.drag.stroke) img = gmImg(L, strokePreview(L));
            if (withStroke && L === ppP.cur && ppP.fl && gmOn(L)) { const t = mkCv(ppP.W, ppP.H), tx = t.getContext('2d'); tx.drawImage(layerImg0(L), 0, 0); tx.drawImage(ppP.fl.cv, ppP.fl.dx, ppP.fl.dy); img = gmImg(L, t); }
            else if (withStroke && L === ppP.cur && ppP.fl) { const t = R ? (tmpH = tmpH && tmpH.width === W && tmpH.height === H ? tmpH : Object.assign(mkCv(W, H), { _hi: 1 })) : ppTmp(); const tx = t.getContext('2d'); tx.clearRect(0, 0, W, H); spDraw(tx, img, 0, 0, R); spDraw(tx, ppP.fl.cv, ppP.fl.dx, ppP.fl.dy, R); img = t; }
            if (withStroke && L === ppP.cur && ppP.drag && ppP.drag.moveL) { x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(img, ppP.drag.dx, ppP.drag.dy); continue; }
            const nx = vis[vis.indexOf(L) + 1];                             // 바로 위 레이어가 📎 클리핑일 때만 모양을 남겨요
            if (L.clip && base) img = clipTo(img, base, R); else if (!L.clip) { base = null; if (nx && nx.clip) { const k = R ? '_bh' : '_bc'; if (!L[k] || L[k].width !== W || L[k].height !== H) L[k] = Object.assign(mkCv(W, H), R ? { _hi: 1 } : {}); const bx = L[k].getContext('2d'); bx.clearRect(0, 0, W, H); spDraw(bx, img, 0, 0, R); base = L[k]; } }
            x.globalAlpha = L.op; x.globalCompositeOperation = L.blend; put(img);
        }
        x.restore();
    }
    let tmpH = null;
    function renderHi() {                                                     // 🔍 선명하게 보기 : 곡선 레이어가 보이고 화면이 종이보다 촘촘할 때만 (그 밖 = ppCv 그대로)
        const h = ppQ('ppHi'), c = ppQ('ppCv'); if (!h || !c) return; clearTimeout(ppHiT);
        const R = hiBox(), on = !!R && R.s > 1.02 && ppP.layers.some(l => l.vis && l.type === 'vec' && l.shapes && l.shapes.length);
        if (!on) { if (!h.hidden) { h.hidden = true; h.width = h.height = 1; } c.style.visibility = ''; return; }
        hiPlace(h, R); ppCompose(h.getContext('2d'), true, R); h.hidden = false; c.style.visibility = 'hidden';
    }
    let ppHiT = 0;
    function hiSoon() { const h = ppQ('ppHi'), c = ppQ('ppCv'); if (h && c && !h.hidden) c.style.visibility = ''; clearTimeout(ppHiT); ppHiT = setTimeout(renderAll, 90); }   // 옮기거나 키우는 동안 = 밑 그림도 보여요 · 멈추면 다시 선명하게
    function ppRender() {
        const c = ppQ('ppCv'); if (!c) return; if (!ppP.envTk) { ppP.envV = (ppP.envV || 0) + 1; envLoop(); } ppCompose(c.getContext('2d'), true); renderHi();
        const dc = ppQ('ppDoc'), pp = ppP.layers.find(l => l.type === 'paper'); if (dc) dc.classList.toggle('pp-clear', !!pp && (!pp.vis || pp.op < 1));   /* 투명도를 낮춰도 바둑판이 비쳐요 (도련 11-20 : 하얀 바탕이라 안 바뀐 것 같았어요) */   // 👁 종이를 끄면 = 투명 바탕 (바둑판 · 도련 11-20)
        if (ppP.kind === 'tape') { ['ppGhL', 'ppGhR'].forEach(id => { const g = ppQ(id); if (g) { const x = g.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(c, 0, 0); } }); tapePvSoon(); }   // 🎀 양옆 = 이어지는 칸 (흐리게)
    }
    let tpvT = 0;
    function tapePvSoon() { clearTimeout(tpvT); tpvT = setTimeout(tapePv, 160); }
    function tapePv() {                                                        // 🎀 오른쪽 미리보기 = 진짜 테이프 모양 (지그재그 끝 · 반투명)
        const el = ppQ('ppTapePv'), cv = ppQ('ppCv'); if (!el || !cv || typeof tapeUrl !== 'function') return;
        const c = mkCv(Math.max(1, Math.round(64 * ppP.W / ppP.H)), 64); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
        el.style.backgroundImage = tapeBg(c.toDataURL('image/png'));
    }
    function tapeBg(u) { const h = 34, w = h * ppP.W / ppP.H; return `url("${tapeUrl({ id: 'pv', name: '', bg: 'none', w, h, p: (window.svgNest && svgNest(u, w, h, 'tv')) || `<image href="${u}" width="${w}" height="${h}" preserveAspectRatio="none"/>` })}")`; }   // 🎬 움직이는 한 칸이면 움직이는 그대로   // 🎀 진짜 테이프 모양 (지그재그 끝 · 반투명 · 한 칸이 쭉 이어져요)
    let tmpCv = null; const ppTmp = () => (tmpCv && tmpCv.width === ppP.W && tmpCv.height === ppP.H) ? tmpCv : (tmpCv = mkCv(ppP.W, ppP.H));
    let tmp2 = null; const tmpB = () => (tmp2 && tmp2.width === ppP.W && tmp2.height === ppP.H) ? tmp2 : (tmp2 = mkCv(ppP.W, ppP.H));
    let tmpGc = null; const tmpG = () => (tmpGc && tmpGc.width === ppP.W && tmpGc.height === ppP.H) ? tmpGc : (tmpGc = mkCv(ppP.W, ppP.H));
    let grainPat = null;
    function grain() {                                                         // ✏️ 연필 종이 결 (종이에 붙어 있어요 · 같은 자리는 같은 결 · 도련 12-16)
        if (grainPat) return grainPat; const N = 192, c = mkCv(N, N), x = c.getContext('2d'), id = x.createImageData(N, N), v = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) v[i] = Math.random();
        for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const i = y * N + X, a = (v[i] * 2 + v[y * N + (X + 1) % N] + v[((y + 1) % N) * N + X]) / 4, t = Math.max(0, Math.min(1, (a - .22) / .55)); id.data[i * 4 + 3] = Math.round(255 * (.18 + .82 * t)); }
        x.putImageData(id, 0, 0); return (grainPat = c);
    }
    function strokeImg(d) {                                                    // 붓 자국 그대로 · ✏️ 연필이면 종이 결을 입혀요
        if (!d.B.grain) return d.cv; const g = tmpG(), x = g.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(d.cv, 0, 0);
        x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, ppP.W, ppP.H); x.globalCompositeOperation = 'source-over'; return g;
    }
    function strokePreview(L) {
        const d = ppP.drag, t = tmpB(), x = t.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(L.cv, 0, 0);
        if (d.erase) { x.globalCompositeOperation = 'destination-out'; x.drawImage(d.cv, 0, 0); }
        else { x.globalAlpha = d.alpha; x.globalCompositeOperation = d.comp; x.drawImage(strokeImg(d), 0, 0); }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return t;
    }
    /* 겹 그림 (격자 · 대칭선 · 올가미 · 점 · 손잡이) */
    function drawOv() {
        fltKnobs();
        const c = ppQ('ppOv'); if (!c) return; const x = c.getContext('2d'), k = 1 / Math.max(.05, ppScale()), R = hiBox(true);   // 🔍 점 · 손잡이도 화면 배율로 (보이는 칸 · 종이 밖까지)
        if (R) { hiPlace(c, R); x.setTransform(R.s, 0, 0, R.s, -R.x * R.s, -R.y * R.s); } else { if (c.width !== ppP.W) c.width = ppP.W; if (c.height !== ppP.H) c.height = ppP.H; Object.assign(c.style, { left: '', top: '', width: '', height: '', right: '', bottom: '' }); x.setTransform(1, 0, 0, 1, 0, 0); } if (R) x.clearRect(R.x, R.y, R.w / R.s, R.h / R.s); else x.clearRect(0, 0, ppP.W, ppP.H);
        gdDraw(x, k);   // 📏 안내선 = 늘 종이 자리
        if (ppP.mode === 'flt') { sfPnDraw(x); sfPthDraw(x, k); sfEmDraw(x, k); sfWxDraw(x, k); }   // ✏️ 고치는 길 = 점선 + 점
        if (ppP.gsel) { grpOv(x, k); return; } if (gmOn(ppP.cur)) x.transform(...ppP.cur.gm);   // 🔗 묶음 틀만 · 배치된 레이어 = 점 · 손잡이도 그 자리에
        if (ppP.mode === 'px' && ppP.tool === 'dot' && dotS() >= 6) { const s = dotS(); x.save(); x.strokeStyle = 'rgba(224,120,154,.35)'; x.lineWidth = k; x.beginPath(); for (let i = s; i < ppP.W; i += s) { x.moveTo(i, 0); x.lineTo(i, ppP.H); } for (let j = s; j < ppP.H; j += s) { x.moveTo(0, j); x.lineTo(ppP.W, j); } x.stroke(); x.restore(); }   // 🟪 도트 칸 줄
        if (ppP.grid) { x.strokeStyle = 'rgba(107,68,56,.14)'; x.lineWidth = k; for (let i = 50; i < ppP.W; i += 50) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, ppP.H); x.stroke(); } for (let j = 50; j < ppP.H; j += 50) { x.beginPath(); x.moveTo(0, j); x.lineTo(ppP.W, j); x.stroke(); } }
        const dg = isShp() && !ppP.xsel && dtSt();   // 🟪 도트 = 기준선은 모눈 가운데에 (dtGrid)
        if (ppP.symN && !dg) { x.save(); x.strokeStyle = 'rgba(255,111,145,.55)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; const R = Math.hypot(ppP.W, ppP.H); for (let i = 0; i < ppP.symN * 2; i++) { const a = i * Math.PI / ppP.symN; x.beginPath(); x.moveTo(ppP.W / 2, ppP.H / 2); x.lineTo(ppP.W / 2 + Math.cos(a) * R, ppP.H / 2 + Math.sin(a) * R); x.stroke(); } x.restore(); }
        if (ppP.drag && ppP.drag.gradPv) { x.save(); x.strokeStyle = '#4aa8ff'; x.lineWidth = 2 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); x.moveTo(ppP.drag.a.x, ppP.drag.a.y); x.lineTo(ppP.drag.b.x, ppP.drag.b.y); x.stroke(); x.setLineDash([]); x.fillStyle = gradHex('a'); x.beginPath(); x.arc(ppP.drag.a.x, ppP.drag.a.y, 7 * k, 0, 7); x.fill(); x.stroke(); x.restore(); }
        if (ppP.sym && !dg) { x.strokeStyle = 'rgba(74,168,255,.6)'; x.setLineDash([8 * k, 6 * k]); x.lineWidth = 1.5 * k; x.beginPath(); x.moveTo(ppP.W / 2, 0); x.lineTo(ppP.W / 2, ppP.H); x.stroke(); x.setLineDash([]); }
        if (ppP.lasso && ppP.lasso.length > 1) { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; x.beginPath(); ppP.lasso.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); x.setLineDash([]); }
        if (ppP.fl) { if (window.XForm && (ppP.tool === 'lasso' || ppP.tool === 'move')) XForm.draw(x, flFrame(), k); else { x.setLineDash([6 * k, 5 * k]); x.strokeStyle = '#4aa8ff'; x.lineWidth = 1.6 * k; const b = ppP.fl.box; x.strokeRect(b.x + ppP.fl.dx, b.y + ppP.fl.dy, b.w, b.h); x.setLineDash([]); } }   // 🕹 조절 틀
        if (ppP.mode === 'vec') vecOv(x, k);
        if (isShp()) { if (cbSt()) cbDo(() => vecOv(x, k)); else shpOv(x, k); }   // 〰 곡선 블록이 펼쳐져 있으면 = 그 블록의 점 · 손잡이
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppview'] = true;
