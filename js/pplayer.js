'use strict';
/* 말랑달콤 다이어리 - js/pplayer.js
   🗂 그림판 레이어 · 폴더 · 종이 종류
   쓰는 부품 : padpaint · ppui · ppvec · ppshape · ppfx · pphist · ppprops */

    /* ================= 레이어 ================= */
    function addLayer(type, name, extra, at) {
        const L = Object.assign({ id: ppUid++, type, name, vis: true, lock: false, op: 1, blend: 'source-over', aLock: false, cv: mkCv(ppP.W, ppP.H), shapes: [], dirtyV: true }, extra || {});
        if (type === 'vec') L.cache = mkCv(ppP.W, ppP.H);
        if (at == null) { const G = ppP.gsel && fldOf(ppP.gsel), g = G ? G.id : ppP.cur ? ppP.cur.grp || 0 : 0, m = G ? grpLs(g) : [], i = G ? (m.length ? ppP.layers.indexOf(m[m.length - 1]) + 1 : fldAt(G)) : ppP.cur ? ppP.layers.indexOf(ppP.cur) + 1 : ppP.layers.length;   // 📁 고른 폴더 · 고른 레이어의 폴더 안에
            if (L.grp == null) L.grp = g; ppP.layers.splice(i, 0, L); if (L.grp && fldOf(L.grp)) fldOf(L.grp).open = true; ppP.gsel = null; ppP.gF = null; fldSync(); } else ppP.layers.splice(at, 0, L);
        return L;
    }
    /* 🧵 종이 종류 (도련 12-14 '종이 종류를 여러 개 · 기본 = 다이어리 페이지') : mk = js/maker.js paperSvg 레시피 · 줄 간격(gap)은 비우면 종이 높이에 맞춰요 */
    const PAPERS = [['diary', '다이어리', { bg: '#fff8ee', g: 'line', lc: '#f3dcc8' }], ['white', '흰 종이', { bg: '#ffffff', g: 'plain' }], ['cream', '크림', { bg: '#fff8ee', g: 'plain' }],
        ['pinkline', '분홍 줄', { bg: '#fff3f6', g: 'line', lc: '#f6cfdc' }], ['grid', '모눈', { bg: '#ffffff', g: 'grid', lc: '#e3ecf5' }], ['dot', '점', { bg: '#fffdf8', g: 'dot', lc: '#e6d3c2' }],
        ['kraft', '크라프트', { bg: '#e8d2b2', g: 'plain' }], ['night', '밤', { bg: '#2f2a36', g: 'dot', lc: '#4d4658' }]];
    const paperMk = k => Object.assign({ pk: k }, (PAPERS.find(p => p[0] === k) || PAPERS[0])[2]);
    function paperPaint(L) {                                                    // 🧵 종이 (js/maker.js 속지 종이 그대로)
        if (L.mk && L.mk.pk) {                                                 // 🧵 고른 종이 (PAPERS) = 여기서 바로 그려요 · 줄 굵기 · 간격 = 종이 크기에 맞춰 (다이어리 페이지처럼 또렷하게)
            const m = L.mk, x = L.cv.getContext('2d'), g = Math.round(ppP.H / 15), lw = Math.max(1.5, ppP.W / 380); x.clearRect(0, 0, ppP.W, ppP.H); x.fillStyle = m.bg; x.fillRect(0, 0, ppP.W, ppP.H); x.strokeStyle = x.fillStyle = m.lc || '#f3dcc8'; x.lineWidth = lw;
            if (m.g === 'line') for (let y = g; y < ppP.H - 4; y += g) { x.beginPath(); x.moveTo(0, y); x.lineTo(ppP.W, y); x.stroke(); }
            if (m.g === 'grid') { const q = Math.round(g / 2); for (let y = q; y < ppP.H; y += q) { x.beginPath(); x.moveTo(0, y); x.lineTo(ppP.W, y); x.stroke(); } for (let X = q; X < ppP.W; X += q) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, ppP.H); x.stroke(); } }
            if (m.g === 'dot') { const q = Math.round(g / 2); for (let y = q; y < ppP.H; y += q) for (let X = q; X < ppP.W; X += q) { x.beginPath(); x.arc(X, y, lw * 1.3, 0, 7); x.fill(); } }
            return;
        }
        const x = L.cv.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.fillStyle = L.mk.bg || '#fff'; x.fillRect(0, 0, ppP.W, ppP.H);
        if (window.MK && MK.paperSvg && MK.url) {
            const im = new Image(); im.onload = () => { x.clearRect(0, 0, ppP.W, ppP.H); x.drawImage(im, 0, 0, ppP.W, ppP.H); renderAll(); paintLayers(); }; im.src = MK.url(MK.paperSvg(L.mk, ppP.W, ppP.H));
        } else { x.strokeStyle = L.mk.lc || '#f6d5df'; x.lineWidth = 2; for (let y = (L.mk.gap || 56); y < ppP.H; y += (L.mk.gap || 56)) { x.beginPath(); x.moveTo(0, y); x.lineTo(ppP.W, y); x.stroke(); } }
    }
    function vecPaint(L) {                                                      // ✒️ 곡선 레이어 → 그림 (바뀔 때만)
        const x = L.cache.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H);
        if (L.gsh) { gsPaint(x, L, null); L.dirtyV = false; L._ver = (L._ver || 0) + 1; return; }   // ⚡ 모양 = 셰이더
        L.shapes.forEach(s => drawShape(x, s)); L.dirtyV = false; L._ver = (L._ver || 0) + 1;   // 🔍 화면 공간 그림(layerHi)이 다시 그려요
    }
    const trNeed = () => jsNeed('trace');   // 🌀 엔진 한 벌 = 쓸 때만 (js/util.js JS_LAZY trace · 도구/AI도구/그림트레이싱 html 도 이 파일을 넣어요)

    /* 📁 폴더 (도련 12-28 '포토샵처럼 폴더' · 예전 🔗 묶기를 이걸로) : P.flds = [{ id, name, vis, lock, open, at 바로 아래 레이어 id }] · L.grp = 폴더 번호 · L.gm = 그 레이어 배치 [a, b, c, d, e, f] (캔버스 변환 · 원래 그림은 그대로)
       - 보일 때 · 저장 · 썸네일 = layerImg 가 배치를 입혀요 · 고칠 때 = 손 자리를 거꾸로 (toDoc) · 점 · 손잡이도 같이 (drawOv)
       - 종이만 빼고 다 담아요 · 같이 옮기기 = 그림 · 곡선 · 모양 · 사진 · 폴더를 없애도 배치는 그대로
       - 폴더 눈 · 잠금을 끄고 켜도 레이어 제 눈 · 잠금은 그대로 (L.ov · L.ok = 폴더에 가려진 동안의 제 값) */
    const GM_OK = L => L && (L.type === 'px' || L.type === 'vec');
    const gmOn = L => !!(L && L.gm && (L.gm[0] !== 1 || L.gm[1] || L.gm[2] || L.gm[3] !== 1 || L.gm[4] || L.gm[5]));
    const gmMul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
    const gmInv = (m, p) => { const d = m[0] * m[3] - m[1] * m[2] || 1, x = p.x - m[4], y = p.y - m[5]; return Object.assign({}, p, { x: (m[3] * x - m[2] * y) / d, y: (-m[1] * x + m[0] * y) / d }); };
    function gmImg(L, src) { if (!gmOn(L) || !src) return src; const c = L._gc && L._gc.width === ppP.W && L._gc.height === ppP.H ? L._gc : (L._gc = mkCv(ppP.W, ppP.H)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, ppP.W, ppP.H); x.setTransform(...L.gm); x.drawImage(src, 0, 0, ppP.W, ppP.H); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
    const layerImg = L => gmImg(L, layerImg0(L));
    const ppSeen = L => !!L && L.vis;   // 보이는 레이어
    function eyeAct(L) { L.vis = !L.vis; }                                     // 👁 = 그 줄만 (원본 · 효과 따로)
    const fxSrcOk = L => !!L && (L.type === 'px' || L.type === 'vec');   // 🪄 필터가 바로 붙는 곳 = 그림 · 곡선 · 모양 레이어
    const layerImg0 = L => { if (L.type === 'fx') return L._fe && L._fe.width === ppP.W && L._fe.height === ppP.H ? L._fe : (L._fe = mkCv(ppP.W, ppP.H));   /* 🪄 빈 필터 줄 (원본 없이 시작 · 눈 · 배경) = 빈 칸 */ if (L.type === 'vec') { if (L.dirtyV) vecPaint(L); return L.cache; } return L.cv; };

    /* ================= 🗂️ 레이어 칸 ================= */
    const ppLYI = {dup: ['복제 (똑같이 하나 더)', '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>'], merge: ['아래 레이어로 합치기', '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>'], lock: ['잠그기', '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'], cutl: ['잘라 붙이기 (➰ 올가미로 떼어 낸 것 → 새 레이어)', '<svg viewBox="0 0 24 24"><circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/></svg>'], del: ['지우기', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>']};   // 🗂️ 레이어 줄 안 아이콘 (도련 12-16 · 타임라인 층 줄처럼 · 복제 · 합치기 · 잠그기 · 잘라 붙이기 · 지우기)
    function lyIcons(L, i) {                                                   // 그 레이어에 쓸 수 있는 것만 보여요
        const B = ppP.layers[i - 1], pap = L.type === 'paper', ks = pap ? ['lock'] : ['dup', ...(B && B.type !== 'paper' && !envOn(L) && !envOn(B) ? ['merge'] : []), ...(L.type === 'px' ? ['cutl'] : []), 'del'];
        return (pap ? '' : `<button type="button" data-a="set" class="pp-gear${ppP.lyOpen === L.id && ppP.cur === L ? ' on' : ''}" title="⚙ 레이어 설정" aria-label="레이어 설정">⚙</button>`) + ks.map(k => `<button type="button" data-a="${k}" class="${k === 'lock' && L.lock ? 'on' : ''}" title="${k === 'lock' && L.lock ? '잠금 풀기' : ppLYI[k][0]}" aria-label="${ppLYI[k][0]}">${ppLYI[k][1]}</button>`).join('');
    }
    /* 📁 폴더 : 고른 폴더 (P.gsel = 번호) = 틀 하나로 같이 옮기기 · 돌리기 · 크기 · 새 레이어도 그 안에 */
    function grpLs(g) { return ppP.layers.filter(l => l.grp && l.grp === g); }
    function fldOf(g) { return ppP.flds.find(f => f.id === g) || null; }
    function fldAt(f) { const m = grpLs(f.id); if (m.length) return ppP.layers.indexOf(m[0]); const i = ppP.layers.findIndex(l => l.id === f.at); if (i < 0) return ppP.layers.length; const g = ppP.layers[i].grp, q = g ? grpLs(g) : null; return (q ? ppP.layers.indexOf(q[q.length - 1]) : i) + 1; }   // 이 폴더가 시작하는 자리 (빈 폴더 = 바로 아래 레이어 위)
    function fldSync() {                                                       // 한 폴더 = 한 덩어리 · 폴더 눈 · 잠금을 레이어에 입히기 · 빈 폴더 자리 기억
        let up = 0; const seenG = new Set(); for (let i = ppP.layers.length - 1; i >= 0; i--) { const l = ppP.layers[i], g = l.grp || 0; if (g && (l.type === 'paper' || !fldOf(g) || (g !== up && seenG.has(g)))) l.grp = 0; up = l.grp || 0; if (up) seenG.add(up); }
        ppP.layers.forEach(l => { const f = l.grp ? fldOf(l.grp) : null;
            if (f && !f.vis) { if (l.ov == null) l.ov = l.vis; l.vis = false; } else if (l.ov != null) { l.vis = l.ov; l.ov = null; }
            if (f && f.lock) { if (l.ok == null) l.ok = l.lock; l.lock = true; } else if (l.ok != null) { l.lock = l.ok; l.ok = null; } });
        ppP.flds.forEach(f => { const m = grpLs(f.id); if (m.length) { const b = ppP.layers[ppP.layers.indexOf(m[0]) - 1]; f.at = b ? b.id : 0; } });
    }
    function fldRows() {                                                       // 레이어 칸 줄 차례 (위 → 아래) : 폴더 줄 { f } · 레이어 줄 { L }
        const o = [], E = ppP.flds.filter(f => !grpLs(f.id).length), has = new Set(ppP.layers.map(l => l.id)), done = new Set(); E.filter(f => !has.has(f.at)).forEach(f => o.push({ f }));
        [...ppP.layers].reverse().forEach(L => { E.filter(f => f.at === L.id && !L.grp).forEach(f => o.push({ f })); if (L.grp && !done.has(L.grp)) { done.add(L.grp); const f = fldOf(L.grp); if (f) { E.filter(q => grpLs(L.grp).some(l => l.id === q.at)).forEach(q => o.push({ f: q })); o.push({ f }); } } const f = L.grp && fldOf(L.grp); if (!f || f.open) o.push({ L }); });
        return o;
    }
    function fldNew() { histSt(); const c = ppP.cur, G = c && c.grp ? grpLs(c.grp) : null, b = G ? G[G.length - 1] : c || ppP.layers[ppP.layers.length - 1], id = Math.max(0, ...ppP.flds.map(f => f.id)) + 1; let n = 1; while (ppP.flds.some(f => f.name === '폴더 ' + n)) n++;
        const f = { id, name: '폴더 ' + n, vis: true, lock: false, open: true, at: b ? b.id : 0 }; ppP.flds.push(f); ppP.gsel = id; ppP.gF = null; }   // 만든 폴더를 골라 둬요 = 다음 새 레이어가 그 안에
    function fldPut(Ls, g, i) {                                                // 레이어들을 i 자리로 · g 폴더로 (0 = 폴더 밖)
        const mark = ppP.layers[i] || null; let j = i; if (mark && Ls.includes(mark)) { while (j < ppP.layers.length && Ls.includes(ppP.layers[j])) j++; } const to = ppP.layers[j] || null; ppP.layers = ppP.layers.filter(l => !Ls.includes(l));
        ppP.layers.splice(to ? ppP.layers.indexOf(to) : ppP.layers.length, 0, ...Ls); Ls.forEach(l => { l.grp = g; }); fldSync(); ppP.gF = null; ppP.dirty = true; }
    function fldMove(L, g) { const f = g ? fldOf(g) : null; if (!L || L.type === 'paper' || (L.grp || 0) === (g || 0)) return; histSt();   // 폴더로 (맨 위) · 밖으로 (그 폴더 바로 위)
        if (f) { const m = grpLs(g); f.open = true; fldPut([L], g, m.length ? ppP.layers.indexOf(m[m.length - 1]) + 1 : fldAt(f)); } else { const m = grpLs(L.grp); fldPut([L], 0, ppP.layers.indexOf(m[m.length - 1]) + 1); } }
    function fldDel(f, all) { histSt(); const m = grpLs(f.id); if (all) { ppP.layers = ppP.layers.filter(l => !m.includes(l)); if (m.includes(ppP.cur)) { ppP.cur = ppP.layers[ppP.layers.length - 1]; ppP.sel = null; ppP.shpSt = -1; ppP.shpHd = -1; } } ppP.flds = ppP.flds.filter(q => q !== f); fldSync(); ppP.gsel = null; ppP.gF = null; ppP.fdel = null; ppP.dirty = true; }
    function fldDup(f) { histSt(); const m = grpLs(f.id), id = Math.max(0, ...ppP.flds.map(q => q.id)) + 1, at = m.length ? ppP.layers.indexOf(m[m.length - 1]) + 1 : fldAt(f), F = Object.assign({}, f, { id, name: f.name + ' 복사' }); ppP.flds.push(F);
        m.forEach((L, i) => { const N = dupLay(L, { name: L.name, grp: id, clip: !!L.clip, vis: L.vis, lock: L.lock, ov: L.ov, ok: L.ok }, at + i); ppP.cur = N; }); fldSync(); ppP.sel = null; ppP.gsel = null; ppP.gF = null; ppP.dirty = true; }
    function grpF() { if (!ppP.gsel) return null; if (ppP.gF) return ppP.gF; let b = null; grpLs(ppP.gsel).forEach(l => { if (!l.vis || !GM_OK(l)) return; const q = ppAlphaBox(layerImg(l)); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); });
        if (!b) return null; ppP.gF = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: Math.max(8, b[2] - b[0]), h: Math.max(8, b[3] - b[1]), r: 0 }; return ppP.gF; }
    function grpOv(x, k) { const F = (ppP.drag && ppP.drag.gF) || grpF(); if (F && window.XForm) XForm.draw(x, F, k); }
    function grpDown(p) {
        const F = grpF(); if (F && window.XForm) { const H = XForm.hit(F, p, ppXfK()), m0 = grpLs(ppP.gsel).filter(GM_OK).map(l => [l, (l.gm || [1, 0, 0, 1, 0, 0]).slice()]), inside = Math.abs(p.x - F.cx) <= F.w / 2 && Math.abs(p.y - F.cy) <= F.h / 2; if ((H || inside) && m0.some(q => q[0].lock)) { ppSay('🔒 잠긴 레이어가 있어요'); return; }
            if (H && H.k !== 'move') { histSt(); ppP.drag = { gxf: 1, D: XForm.start(F, p, H), m0 }; return; }
            if (H || inside) { histSt(); ppP.drag = { gmv: 1, p0: p, F0: Object.assign({}, F), m0 }; return; } }
        ppP.gsel = null; ppP.gF = null; paintLayers(); drawOv();
    }
    function grpDrag(p, e) {
        const d = ppP.drag; let M, F;
        if (d.gmv) { const dx = p.x - d.p0.x, dy = p.y - d.p0.y; M = [1, 0, 0, 1, dx, dy]; F = Object.assign({}, d.F0, { cx: d.F0.cx + dx, cy: d.F0.cy + dy }); }
        else { const F0 = d.D.F0; F = XForm.move(d.D, p, { shift: e && e.shiftKey }); const kx = F0.w ? F.w / F0.w : 1, ky = F0.h ? F.h / F0.h : 1, a = F.r * Math.PI / 180, b = -F0.r * Math.PI / 180, R = q => [Math.cos(q), Math.sin(q), -Math.sin(q), Math.cos(q), 0, 0];
            M = [1, 0, 0, 1, F.cx, F.cy]; M = gmMul(M, R(a)); M = gmMul(M, [kx, 0, 0, ky, 0, 0]); M = gmMul(M, R(b)); M = gmMul(M, [1, 0, 0, 1, -F0.cx, -F0.cy]); }
        d.gF = F; d.m0.forEach(([l, m]) => { l.gm = gmMul(M, m); }); renderAll(); drawOv();
    }
    function grpBar() {
        if (ppP.fdel) { const f = fldOf(ppP.fdel); if (f) return `<div class="pp-gbar"><b>📁 ${ppEsc(f.name)}</b><small>무엇을 지울까요?</small><span><button type="button" data-gk="x">그만</button><button type="button" data-gk="d1">폴더만</button><button type="button" data-gk="d2" class="go">안의 레이어까지</button></span></div>`; }
        return '';
    }
    function grpAct(k) {
        if (k === 'd1' || k === 'd2') { const f = fldOf(ppP.fdel); if (f) fldDel(f, k === 'd2'); }
        ppP.gsel = null; ppP.gF = null; ppP.fdel = null; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); drawOv();
    }
    function fldAct(f, k) {                                                    // 📁 폴더 줄 단추
        commitFloat(); penEnd(); if (k !== 'del') ppP.fdel = null;
        if (k === 'open') { f.open = !f.open; paintLayers(); return; }
        if (k === 'name') { ppP.fnm = ppP.fnm === f.id ? null : f.id; paintLayers(); const i = document.querySelector('#ppLy .pp-fnm'); if (i) { i.focus(); i.select(); } return; }
        if (k === 'vis' || k === 'lock') { histSt(); f[k] = !f[k]; fldSync(); ppP.gF = null; ppP.dirty = true; }
        if (k === 'dup') fldDup(f);
        if (k === 'del') { if (grpLs(f.id).length) { ppP.gsel = null; ppP.fdel = ppP.fdel === f.id ? null : f.id; } else fldDel(f); }
        if (k === 'sel') { ppP.gsel = ppP.gsel === f.id ? null : f.id; ppP.gF = null; }
        renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats(); drawOv();
    }
    function fldRow(f) { const n = grpLs(f.id).length, on = ppP.gsel === f.id, ib = (k, t, h, c) => `<button type="button" data-fa="${k}" class="${c || ''}" title="${t}" aria-label="${t}">${h}</button>`;
        return `<div class="pp-ly pp-fd${on ? ' on' : ''}${!on && !f.open && ppP.cur && ppP.cur.grp === f.id ? ' has' : ''}" data-fid="${f.id}" draggable="${ppP.fnm === f.id ? 'false' : 'true'}" title="${ppEsc(f.name)}"><button type="button" class="eye${f.vis ? '' : ' off'}" data-fa="vis">${f.vis ? '👁' : '◌'}</button><button type="button" class="pp-fop" data-fa="open" title="${f.open ? '접기' : '펼치기'}" aria-label="${f.open ? '접기' : '펼치기'}">${f.open ? '▾📂' : '▸📁'}</button><div class="nm">${ppP.fnm === f.id ? `<input class="pp-fnm" maxlength="20" value="${ppEsc(f.name)}" aria-label="폴더 이름">` : `<b>${ppEsc(f.name)}</b><em>${n}</em>`}</div><span class="pp-lyi">${ib('name', '이름 바꾸기', '<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>')}${ib('dup', '폴더 복제', ppLYI.dup[1])}${ib('lock', f.lock ? '잠금 풀기' : '폴더 잠그기', ppLYI.lock[1], f.lock ? 'on' : '')}${ib('del', '지우기', ppLYI.del[1])}</span></div>`; }
    function paintLayers() { if (ppP.cbSw) return;
        ppP.gF = null; fldSync();
        const box = ppQ('ppLy'); if (!box) return;
        setTimeout(fltKnobs, 0);
        const lySet = L => L.type !== 'paper' && ppP.lyOpen === L.id && ppP.cur === L ? `<div class="pp-lyset pp-prop">${lySetH(L)}</div>` : '';   // ⚙ 펼친 레이어 설정 = 그 줄 바로 밑 (한 줄만)
        box.innerHTML = fldRows().map(({ f, L }) => { if (f) return fldRow(f); const i = ppP.layers.indexOf(L), T = L.shp ? ['sh', '모양'] : ppTAG[L.type], bl = (BLEND.find(b => b[0] === L.blend) || BLEND[0])[1];
            const V = ppSeen(L); return `<div class="pp-ly${L === ppP.cur && !ppP.gsel ? ' on' : ''}${L.grp ? ' pp-in' : ''}${ppP.gsel && L.grp === ppP.gsel ? ' gsel' : ''}" data-id="${L.id}" draggable="true" title="${ppEsc(L.name)} · ${bl} · ${Math.round(L.op * 100)}%${L.clip ? ' · 📎 클리핑' : ''}${L.aLock ? ' · 🫧 그린 곳만 칠' : ''}"><button type="button" class="eye${V ? '' : ' off'}" data-e="vis">${V ? '👁' : '◌'}</button><canvas width="84" height="64" data-th="${L.id}"></canvas><div class="nm">${L.clip ? '<i>📎</i>' : ''}<b>${ppEsc(L.name)}</b>${String(L.name).includes(T[1]) ? '' : `<span class="tag ${T[0]}">${T[1]}</span>`}${L.op < 1 ? `<em>${Math.round(L.op * 100)}%</em>` : ''}${envOn(L) ? `<button type="button" class="pp-fxon${EnvFx.anim(L.env) ? ' mv' : ''}" data-a="fx" title="이 레이어의 필터를 봐요">🪄 필터보기</button>` : ''}</div><span class="pp-lyi">${lyIcons(L, i)}</span></div>` + lySet(L); }).join('');
        box.insertAdjacentHTML('afterbegin', grpBar());   // 🐞 앞 줄 주석 안에 들어가 묶기 막대가 안 나오던 것 (12-25) · 🗂️ 한 줄 (도련 12-16 '공간 낭비 · 타임라인처럼 한 줄로') · 섞기 · 투명도는 올려 두면 보여요
        ppThumbs();
        box.oninput = e => { if (e.target.closest('.pp-lyset')) onProp(e); };
        box.onclick = e => { if (e.target.closest('.pp-lyset')) { onProp(e); return; } const gk = e.target.closest('[data-gk]'); if (gk) { grpAct(gk.dataset.gk); return; } if (e.target.closest('.pp-fnm')) return; const fr = e.target.closest('.pp-fd'); if (fr) { const f = fldOf(+fr.dataset.fid), b = e.target.closest('[data-fa]'); if (f) fldAct(f, b ? b.dataset.fa : 'sel'); return; }   // 📁 폴더 줄
            const row = e.target.closest('.pp-ly'); if (!row) return;
            if (ppP.gsel) { ppP.gsel = null; ppP.gF = null; } const L = ppP.layers.find(l => l.id === +row.dataset.id); const b = e.target.closest('[data-e]'), lk = e.target.closest('[data-a="lock"]'), fo = L && L.grp ? fldOf(L.grp) : null; ppP.fdel = null; if (fo && ((b && !fo.vis) || (lk && fo.lock))) { ppSay(b ? '📁 폴더 눈이 꺼져 있어요 · 폴더 눈을 켜요' : '📁 폴더가 잠겨 있어요 · 폴더 잠금을 풀어요'); return; }
            if (b) { histSt(); if (b.dataset.e === 'vis') eyeAct(L); ppP.dirty = true; renderAll(); paintLayers(); paintProps(); return; }
            const ac = e.target.closest('[data-a]'); if (ac && ac.dataset.a === 'set') { ppP.lyOpen = ppP.lyOpen === L.id && ppP.cur === L ? null : L.id; if (ppP.cur === L) { paintLayers(); return; } }   /* ⚙ = 펼치기 · 접기 (다른 레이어면 고르면서 펼쳐요) */
            else if (ac) { const a = ac.dataset.a; if (a === 'lock') { histSt(); L.lock = !L.lock; renderAll(); paintLayers(); paintProps(); return; } if (a !== 'cutl' && ppP.cur !== L) { commitFloat(); penEnd(); ppP.cur = L; ppP.sel = null; } layerAct(a); return; }   // 줄 안 아이콘 = 그 레이어에
             commitFloat(); penEnd(); ppP.cur = L; ppP.sel = null; ppP.pt = null; ppP.many = []; ppP.mpts = []; ppP.addSel = false;
            if (L.type === 'vec' && L.shp && L.shapes.length) { const q = HSEL.get(L); ppP.sel = q && L.shapes.includes(q) ? q : L.shapes[L.shapes.length - 1]; }   // 💠 모양 레이어를 고르면 = 마지막에 고른 모양 (오른쪽 탭 🗂️ 레이어 | 💠 모양 그대로 · 도련 12-24)
            if (ppP.rTab === 'all') ppP.rTab = 'ly';   /* 🗂 레이어 칸에서 고르면 = 레이어 탭 그대로 (메뉴 탭은 종이 · GUI 를 누를 때만 · 도련 12-24) */
            if (L.type === 'px' && ppP.mode !== 'px') { ppP.mode = 'px'; ppP.tool = 'brush'; modeBtns(); paintTools(); } const km = L.type === 'vec' && (L.gsh ? 'gshp' : L.shp ? 'shp' : null); if (km && ppP.mode !== km) { ppP.mode = km; ppP.tool = 'shp'; ppP.shpSt = -1; modeBtns(); paintTools(); } if (L.type === 'css' && ppP.mode !== 'css') { ppP.mode = 'css'; ppP.tool = 'cbmove'; modeBtns(); paintTools(); } if (L.type === 'svg' && ppP.mode !== 'svg') { ppP.mode = 'svg'; ppP.tool = 'sbmove'; modeBtns(); paintTools(); }
            if (L.type === 'fx' && ppP.mode !== 'flt') { ppP.mode = 'flt'; ppP.tool = 'flt'; modeBtns(); paintTools(); fltKnobs(); }   // 🪄 필터 줄 = 필터 칸 (보던 탭 그대로 · 모양 · 패턴과 같게 · 2116)
            renderAll(); paintLayers(); paintProps(); paintFloats(); };
        box.onchange = e => { const i = e.target.closest('.pp-fnm'); if (!i) return; const f = fldOf(ppP.fnm), v = i.value.trim().slice(0, 20); if (f && v && v !== f.name) { histSt(); f.name = v; ppP.dirty = true; } };
        box.onkeydown = e => { if (!e.target.closest('.pp-fnm')) return; e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) e.target.blur(); };
        { const i = box.querySelector('.pp-fnm'); if (i) i.addEventListener('blur', () => { setTimeout(() => { if (ppP.fnm != null && !(document.activeElement && document.activeElement.classList.contains('pp-fnm'))) { ppP.fnm = null; paintLayers(); } }, 0); }); }
        /* ↕ 끌기 : 레이어 · 폴더 줄 · 놓을 자리 = 분홍 줄 · 폴더 안 = 폴더 줄이 진해져요 · 못 놓는 곳 = 흐리게 (도련 12-24 '끌 때 지금 위치를 보이게' · 12-28 폴더) */
        let drg = null; const MK = ['pp-dt', 'pp-db', 'pp-dno', 'pp-din'], dClr = x => box.querySelectorAll('.pp-ly').forEach(r => r.classList.remove(...MK, ...(x ? ['pp-dsrc'] : [])));
        const rowOf = r => r.dataset.fid ? { f: fldOf(+r.dataset.fid) } : { L: ppP.layers.find(l => l.id === +r.dataset.id) };
        const spot = (e, r) => { const T = rowOf(r), rb = r.getBoundingClientRect(), y = (e.clientY - rb.top) / rb.height, D = drg; if ((!T.L && !T.f) || (D.L && D.L === T.L) || (D.f && (D.f === T.f || (T.L && T.L.grp === D.f.id)))) return null; if ((T.L && T.L.type === 'paper') || (D.L && D.L.type === 'paper')) return { no: 1 };
            if (T.f) { const m = grpLs(T.f.id); if (D.L && y > .3) return { c: 'pp-din', g: T.f.id, i: m.length ? ppP.layers.indexOf(m[m.length - 1]) + 1 : fldAt(T.f) }; const up = y < .5; return { c: up ? 'pp-dt' : 'pp-db', g: 0, i: up && m.length ? ppP.layers.indexOf(m[m.length - 1]) + 1 : fldAt(T.f), of: up ? 0 : T.f }; }
            const up = y < .5, i = ppP.layers.indexOf(T.L); if (D.f && T.L.grp) { const m = grpLs(T.L.grp), mid = (m.length - 1) / 2, hi = m.indexOf(T.L) + (up ? .5 : -.5) >= mid; return { c: up ? 'pp-dt' : 'pp-db', g: 0, i: hi ? ppP.layers.indexOf(m[m.length - 1]) + 1 : ppP.layers.indexOf(m[0]) }; }
            return { c: up ? 'pp-dt' : 'pp-db', g: T.L.grp || 0, i: up ? i + 1 : i }; };
        box.ondragstart = e => { const r = e.target.closest('.pp-ly'); if (!r) return; drg = rowOf(r); e.dataTransfer.effectAllowed = 'move'; requestAnimationFrame(() => r.classList.add('pp-dsrc')); };
        box.ondragend = () => { dClr(1); drg = null; };
        box.ondragover = e => { e.preventDefault(); const r = e.target.closest('.pp-ly'); dClr(); if (!r || !drg) return; const q = spot(e, r); if (q) r.classList.add(q.no ? 'pp-dno' : q.c); };
        box.ondrop = e => { e.preventDefault(); dClr(1); const r = e.target.closest('.pp-ly'); if (!r || !drg) return; const q = spot(e, r); if (!q) return; if (q.no) { ppSay('🧵 종이는 늘 맨 아래예요'); return; }
            const D = drg; drg = null; histSt(); if (D.L) { fldPut([D.L], q.g, q.i); if (q.g && fldOf(q.g)) fldOf(q.g).open = true; }
            else { const m = grpLs(D.f.id), b = ppP.layers.slice(0, q.i).reverse().find(l => !m.includes(l)); if (m.length) { fldPut(m, D.f.id, q.i); if (q.of && !grpLs(q.of.id).length) q.of.at = m[m.length - 1].id; } else { D.f.at = b ? b.id : 0; ppP.flds = ppP.flds.filter(f => f !== D.f); const k = q.of ? ppP.flds.indexOf(q.of) + 1 : 0; ppP.flds.splice(k, 0, D.f); ppP.dirty = true; } }
            renderAll(); paintLayers(); drawOv(); };
    }
    let ppThT = 0; function thumbsSoon() { clearTimeout(ppThT); ppThT = setTimeout(ppThumbs, 250); }
    function ppThumbs() { document.querySelectorAll('#ppLy canvas[data-th]').forEach(c => { const L = ppP.layers.find(l => l.id === +c.dataset.th); if (!L) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); const k = Math.min(c.width / ppP.W, c.height / ppP.H), w = ppP.W * k, h = ppP.H * k; x.fillStyle = '#fff'; x.fillRect((c.width - w) / 2, (c.height - h) / 2, w, h); x.drawImage(layerImg(L), (c.width - w) / 2, (c.height - h) / 2, w, h); }); }
    function dupLay(L, x, at) { const N = addLayer(L.type, L.name + ' 복사', Object.assign({ shp: L.shp, gsh: L.gsh, op: L.op, blend: L.blend, aLock: L.aLock, blocks: L.blocks && JSON.parse(JSON.stringify(L.blocks)), pb: L.pb && JSON.parse(JSON.stringify(L.pb)), pa: L.pa && JSON.parse(JSON.stringify(L.pa)), els: L.els && JSON.parse(JSON.stringify(L.els)), box: L.box && Object.assign({}, L.box), text: L.text, env: L.env && Object.assign({}, L.env), gm: L.gm ? L.gm.slice() : null, grp: L.grp || 0 }, x), at); if (L.type === 'vec') { N.shapes = JSON.parse(JSON.stringify(L.shapes)); } else if (L.type !== 'css') N.cv.getContext('2d').drawImage(L.cv, 0, 0); return N; }
    function layerAct(a) {
        if (a === 'cutl') { if (!cutToLayer()) ppSay('✂ 올가미(➰)로 떼어 낸 뒤 눌러요'); return; }
        if (a === 'fold') { commitFloat(); penEnd(); ppP.fdel = null; fldNew(); ppP.dirty = true; paintLayers(); drawOv(); return; }   // 📁 새 빈 폴더
        commitFloat(); penEnd(); const L = ppP.cur;
        if (a === 'fx') { if (fxMake()) { ppP.rTab = 'bk'; if (ppP.mode !== 'flt') setMode('flt'); else { paintTools(); paintProps(); } } return; }   // 🪄 필터보기 = 필터 탭으로 (도련 12-26)   // 🪄 필터 레이어 = 고른 그림 · 곡선 · 모양 · 사진 레이어를 소스로
        if (a === 'shp') { histSt(); const g = ppIsG() || !SLOT.some(q => q[0] === a), m = g ? 'gshp' : a; ppP.cur = addLayer('vec', lyName(m), g ? { shp: 1, gsh: 1 } : { shp: 1 }); ppP.sel = null; ppP.shpSt = -1; if (ppP.mode !== m) { ppP.mode = m; ppP.tool = 'shp'; modeBtns(); } paintTools(); }   // ⚡ 모드면 = ⚡ 레이어   // 💠 모양 · 🔲 패턴 레이어 = 곡선 레이어 + shp · pat (도련 12-20)
        if (a === 'px') { histSt(); ppP.cur = addLayer(a, lyName(a)); if (ppP.mode !== a) { ppP.mode = a; ppP.tool = 'brush'; modeBtns(); paintTools(); } ppP.sel = null; }
        if (a === 'dup' && L) { if (L.type === 'paper') { ppSay('🧵 종이는 하나예요'); return; } histSt();
            const N = dupLay(L); N.vis = L.vis; ppP.cur = N; }
        if (a === 'del' && L) { if (L.type === 'paper') { ppSay('🧵 종이는 지울 수 없어요 · 꾸미려면 위에 레이어를 더해요'); return; } histSt(); const i = ppP.layers.indexOf(L); ppP.layers.splice(i, 1); ppP.cur = ppP.layers[Math.max(1, i - 1)] || ppP.layers[ppP.layers.length - 1]; ppP.sel = null; }
        /* 🔗 배치된 아래 레이어 = 합치기 전에 그 자리 그림으로 (gmOn) */
        if (a === 'merge' && L) { const i = ppP.layers.indexOf(L), B = ppP.layers[i - 1]; if (!B || B.type === 'paper' || L.type === 'paper') { ppSay('⤓ 아래에 합칠 레이어가 없어요 (종이에는 안 합쳐요)'); return; } if (envOn(L) || envOn(B)) { ppSay('🪄 필터가 붙은 레이어는 합치지 않아요'); return; } /* 필터 = 완성 때 따로 남아 움직여요 (도련 12-26) */ if (gmOn(B)) { const im = layerImg(B), c2 = mkCv(ppP.W, ppP.H); c2.getContext('2d').drawImage(im, 0, 0); histSt(); B.type = 'px'; B.cv = c2; delete B.cache; delete B.shp; B.shapes = []; B.gm = null; } const pc = mkCv(ppP.W, ppP.H); pc.getContext('2d').drawImage(B.cv, 0, 0); ppPush({ t: 'multi', items: [snapSt(), { t: 'px', L: B, c: pc }] }); const bx = B.cv.getContext('2d'), Be = envOn(B) ? envFull(B) : null, Le = envFull(L); if (Be || B.type === 'vec' || B.type === 'css' || B.type === 'svg') { const im = Be || layerImg(B); bx.clearRect(0, 0, ppP.W, ppP.H); bx.drawImage(im, 0, 0); B.type = 'px'; delete B.env; delete B.cache; B.shapes = []; delete B.blocks; delete B.box; delete B.els; } bx.save(); bx.globalAlpha = L.op; bx.globalCompositeOperation = L.blend; bx.drawImage(Le, 0, 0); bx.restore(); ppP.layers.splice(i, 1); ppP.cur = B; ppSay('⤓ 합쳤어요 (그림이 돼요)'); }
        if (a === 'lock' && L) { histSt(); L.lock = !L.lock; }
        if (a === 'del') { ppP.shpSt = -1; ppP.shpHd = -1; }
        ppP.dirty = true; renderAll(); paintLayers(); paintTools(); paintProps(); paintFloats();   // 🗂 왼쪽 '이 레이어의 모양' 도 같이 (도련 12-21 '레이어를 지웠는데 왼쪽에 남아 있어')
    }
    /* ✂ 잘라 붙이기 : 올가미로 떼어 낸 것 → 새 레이어 (P.fl 이 있을 때) */
    function cutToLayer() { const f = ppP.fl; if (!f) return false; ppP.fl = null; histSt(); const N = addLayer('px', '조각 ' + (ppP.layers.length)); N.cv.getContext('2d').drawImage(f.cv, f.dx, f.dy); ppP.cur = N; ppSay('✂ 새 레이어로 붙였어요'); ppP.dirty = true; renderAll(); paintLayers(); paintProps(); return true; }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pplayer'] = true;
