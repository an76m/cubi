'use strict';
/* 말랑달콤 다이어리 - js/ppui.js
   🖥 그림판 화면 : 세 칸 · 모드 · 도구 줄 · 칸 폭
   쓰는 부품 : padpaint · ppcolor · ppbrush · ppstack · ppmemo · ppview · ppsize */

    /* ================= 화면 (작업대 세 칸) ================= */
    /* 🎨 화면 꾸미기 (도련 12-26 '보기 편한 창으로 · 색도') = 창 배치 4 · 색 4 · 도안 / 설정.json 에 기억 (js/drive.js dzSet) · 예시 보기는 이름표로 메뉴를 찾아서 배치가 바뀌어도 그대로 */
    const UI_LY = [['', '기본', '18px 1fr 22px'], ['l', '왼손잡이', '22px 1fr 18px'], ['w', '종이 크게', '1fr 18px 22px'], ['a', '모두 왼쪽', '18px 22px 1fr']];
    const UI_TH = [['', '딸기', '#ffd6e5', '#ee86ac'], ['cream', '크림', '#f6ecdc', '#c9a87c'], ['lav', '라벤더', '#e6dcff', '#9d86ee'], ['night', '밤', '#7a6d86', '#463d50']];
    function uiGet() { if (ppP.ui) return ppP.ui; let u = {}; try { u = JSON.parse(localStorage.getItem('ppUi') || '{}') || {}; } catch (e) { u = {}; } ppP.ui = { ly: UI_LY.some(q => q[0] === u.ly) ? u.ly : '', th: UI_TH.some(q => q[0] === u.th) ? u.th : '' }; return ppP.ui; }
    function uiApply() { const W = ppQ('tbWs'), u = uiGet(); if (!W) return; UI_LY.forEach(q => q[0] && W.classList.toggle('ly-' + q[0], u.ly === q[0])); UI_TH.forEach(q => q[0] && W.classList.toggle('th-' + q[0], u.th === q[0]));
        if (u.th && !document.getElementById('ppThemeCss')) { const t = document.getElementById('keepFiles'), l0 = t && t.content.querySelector('link[href^="css/pptheme.css"]'), l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'ppThemeCss'; l.href = l0 ? l0.getAttribute('href') : 'css/pptheme.css'; document.head.appendChild(l); } }   /* 색 css = 고를 때만 읽어요 */
    function uiPop() { const u = uiGet(); return `<div class="pp-uipop"><b>🧩 창 배치</b><div class="pp-uily">${UI_LY.map(([k, n, g]) => `<button type="button" data-uily="${k}" class="${u.ly === k ? 'on' : ''}"><i style="grid-template-columns:${g}">${g.split(' ').map(c => `<s class="${c === '1fr' ? 'p' : ''}"></s>`).join('')}</i>${n}</button>`).join('')}</div>
        <b>🎨 색</b><div class="pp-uith">${UI_TH.map(([k, n, a, c]) => `<button type="button" data-uith="${k}" class="${u.th === k ? 'on' : ''}"><i style="background:linear-gradient(135deg,${a},${c})"></i>${n}</button>`).join('')}</div></div>`; }
    function uiClick(e) { const b = e.target.closest('[data-ui], [data-uily], [data-uith]'); if (!b) return false; const bar = ppQ('ppBarX'), old = bar.querySelector('.pp-uipop'), u = uiGet();
        if (b.dataset.ui) { if (old) old.remove(); else { b.insertAdjacentHTML('afterend', uiPop()); uiAt(); setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (ev.target.closest('.pp-uipop, [data-ui]')) return; document.removeEventListener('pointerdown', off); const p = ppQ('ppBarX') && ppQ('ppBarX').querySelector('.pp-uipop'); if (p) p.remove(); }), 0); } return true; }
        if (b.dataset.uily != null) u.ly = b.dataset.uily; else u.th = b.dataset.uith; try { localStorage.setItem('ppUi', JSON.stringify(u)); if (window.dzSetTouch) dzSetTouch(); } catch (e2) { } uiApply(); if (old) { old.outerHTML = uiPop(); uiAt(); } return true; }
    function uiAt() { const p = ppQ('ppBarX').querySelector('.pp-uipop'), r = ppQ('ppBarX').querySelector('[data-ui]').getBoundingClientRect(); if (p) { p.style.left = Math.max(8, Math.min(innerWidth - 470, r.left + r.width / 2 - 230)) + 'px'; p.style.top = (r.bottom + 8) + 'px'; } }   /* 단추 밑 (막대 칸을 밀지 않게 fixed) */
    function buildUI() {
        const o = ppP.o;
        document.querySelectorAll('#ppBarX, #ppSpecPop, #ppSizePop').forEach(e => e.remove());   // 예전 막대 · 창은 지우고
        const bar = o.bar, x = document.createElement('div'); x.id = 'ppBarX'; x.className = 'pp-barx';
        const kind = ppP.kind, qb = (q, t, c) => `<button type="button" class="pp-specb${c || ''}" data-q="${q}" title="${t}"></button>`;
        const SZ = { leaf: ['seal', '속지 규격 (다이어리 규격 중에서)'], paper: ['seal', '모조지 크기 (mm)'], seal: ['seal', '씰 시트 크기 (mm)'], piece: ['seal', '조각 판 크기 (mm)'], tk: ['size', '떡메모지 실제 크기 (mm)'], tape: ['size', '테이프 실제 크기 (mm)'] }[kind];
        const TRY = { leaf: '만든 속지를 다이어리에 끼워 보고 · 그 다이어리 크기로 맞춰요', paper: '만든 모조지를 다이어리 옆에 실제 크기 비율로 놓아 봐요', seal: '만든 씰 스티커를 다이어리에 실제 크기 비율로 붙여 봐요', piece: '만든 조각을 다이어리에 실제 크기 비율로 붙여 봐요', tk: '만든 떡메를 다이어리에 실제 크기로 붙여 봐요', tape: '만든 테이프를 다이어리에 실제 크기로 붙여 봐요' }[kind];
        /* 위 막대 차례 (도련 12-28) : 크기 → 그림 · 모양 · 필터 → ↶ ↷ → 다이어리에 붙여 보기 → 예시 보기 → 화면 꾸미기 */
        x.innerHTML = `${SZ ? qb(...SZ) : ''}${kind === 'leaf' ? qb('two', '📄 한 페이지 디자인 (양쪽에 같이도) · 📖 양쪽 디자인 (왼쪽 · 오른쪽 따로)', ' pp-two') : ''}<div class="pp-mode">${SLOT.map(([m, n, t]) => (m === 'flt' ? '<i class="pp-msep" title="왼쪽 = 만들기 · 오른쪽 = 가져와서 바꾸기"></i>' : '') + `<button type="button" data-m="${m}">${n}<small>${t}</small></button>`).join('')}</div><div class="pp-qa"><button type="button" data-q="undo" title="되돌리기 (Ctrl+Z)">↶</button><button type="button" data-q="redo" title="다시 (Ctrl+Y)">↷</button></div>${TRY ? qb('spec', TRY) : ''}<button type="button" class="pp-tourb" data-tour="1" title="예시를 고르면 마우스가 움직이며 만드는 과정을 보여 줘요">💡 예시 보기</button><button type="button" class="pp-specb pp-uib" data-ui="1" title="창 배치 · 색을 골라요">🎨 화면 꾸미기</button>`;
        bar.appendChild(x); uiApply();
        x.addEventListener('click', e => { if (e.target.closest('[data-tour]')) { if (window.padTour) padTour.open(); return; } if (uiClick(e)) return; const m = e.target.closest('[data-m]'), qq = e.target.closest('[data-q]'); if (m) setMode(m.dataset.m); if (qq && qq.dataset.q === 'seal') { paperPop(); return; } if (qq && qq.dataset.q === 'two') { twoFlip(); return; } if (qq) qq.dataset.q === 'spec' ? (ppP.kind === 'tk' || ppP.kind === 'tape' ? tkPastePop() : ppP.kind === 'seal' || ppP.kind === 'piece' || ppP.kind === 'paper' ? sealPastePop() : specPop()) : qq.dataset.q === 'size' ? sizePop() : (qq.dataset.q === 'undo' ? ppUndo : ppRedo)(); });
        o.L.innerHTML = `<section class="pp-card pp-c-tool"><h4 id="ppToolT"></h4><div class="pp-tools" id="ppTools"></div></section><section class="pp-card pp-c-opt"><div id="ppOpt"></div></section>
            <section class="pp-card pp-c-col"><div class="pp-top"><span id="ppNow" aria-label="지금 색"></span><div class="mys"><span id="ppMy"></span><button type="button" class="pp-myadd" data-myadd="now" title="지금 색을 내 색에 넣어요">＋</button></div></div>
            <div class="pp-pick" id="ppPick" aria-label="색 고르기"><div class="hu" style="background:linear-gradient(90deg,#ff5c5c,#ffff5c,#5cff5c,#5cffff,#5c5cff,#ff5cff,#ff5c5c)"><i></i></div><div class="sv"><i></i></div></div>
            <div class="pp-cass"><div class="shd" id="ppShd"></div></div></section>`;
        o.C.innerHTML = `<div class="pp-stage" id="ppStage"><div class="pp-doc${ppP.kind === 'tk' ? ' pp-tkdoc' : ''}${ppP.kind === 'tape' ? ' pp-tpdoc' : ''}" id="ppDoc">${ppP.kind === 'tk' ? '<i class="pp-gluebar" id="ppGlueBar"></i>' : ''}${ppP.kind === 'tape' ? `<canvas class="pp-ghost l" id="ppGhL" width="${ppP.W}" height="${ppP.H}"></canvas><canvas class="pp-ghost r" id="ppGhR" width="${ppP.W}" height="${ppP.H}"></canvas>` : ''}<canvas id="ppCv" width="${ppP.W}" height="${ppP.H}"></canvas><canvas id="ppHi" width="1" height="1" hidden></canvas><canvas id="ppOv" width="${ppP.W}" height="${ppP.H}"></canvas></div>
                <i class="pp-brush" id="ppBr"></i><div class="pp-fl" id="ppFlS" hidden></div><div class="pp-say" id="ppSay"></div></div>
            <div class="pp-view">${PaperView.viewBar('ppZ')}<button type="button" data-v="guide" title="종이 위 · 왼쪽 눈금에서 끌어 안내선 · 종이 밖으로 끌면 빼요 · 🧲 모양이 붙어요">📏 안내선</button>${ppP.kind === 'tape' ? '<button type="button" data-v="wrap" class="on" title="왼쪽 끝 · 오른쪽 끝이 이어져요">🔁 이어그리기</button>' : ''}</div>`;
        o.R.innerHTML = (ppP.kind === 'piece' ? `<h4>🧩 담은 조각<em id="ppPcN">0 / 4</em></h4><div class="ipd-pcs" id="ppPcs"></div><button type="button" class="pp-pcadd" id="ppPcAdd">➕ 이 조각 담기</button>` : '') + (ppP.kind === 'tape' ? `<h4>🎀 테이프 미리보기</h4><div class="pp-tapepv" id="ppTapePv"></div>` : '') + (ppP.kind === 'tk' ? `<h4>💗 풀칠 띠 색</h4><div class="pp-glue" id="ppGlue">${GLUES.map(([v, n]) => `<button type="button" data-g="${v}"><i style="background:${v || 'var(--dy-accent, #ff8fb1)'}"></i>${n}</button>`).join('')}</div>` : '') + `<div class="pp-rtab" id="ppRTab" role="tablist"><button type="button" data-rt="ly" role="tab">레이어</button><button type="button" data-rt="pr" role="tab">고른 레이어</button><button type="button" data-rt="cut" role="tab">칼선 · 완성</button><button type="button" data-rt="bk" role="tab">🧩 기능</button></div><div class="pp-rbox"><div class="pp-lysec pp-rcard"><h4>🗂️ 레이어</h4><div class="pp-layers" id="ppLy"></div>
            <div class="pp-lyb"><button type="button" class="add" data-l="px">＋ 그림</button><button type="button" class="add sh" data-l="shp">＋ 모양</button><button type="button" class="add gp" data-l="fold" title="여러 레이어를 폴더에 담아요">＋ 폴더</button></div></div>
            <div class="pp-rcard" id="ppPropC"><h4 id="ppPropT"></h4><div id="ppProp" class="pp-prop"></div></div><div class="pp-rcard" id="ppProp2C" hidden><h4 id="ppPropT2"></h4><div id="ppProp2" class="pp-prop"></div></div><div class="pp-rcard" id="ppCutC"><div id="ppCut" class="pp-prop pp-cutsec"></div></div></div>
            <div class="pp-end pp-end1"><button type="button" class="shm-go pp-go" id="ppGo">✅ 도안완성</button></div>
            <p class="pp-tmpt" id="ppTmpT">💾 임시보관 (자동으로도 저장돼요)</p>
            `;   // 💾 임시보관 버튼 · 설명 줄 없앴어요 (도련 12-18 · 닫을 때 이 기기에 저장해요)   // 도련 11-15 : 버튼 밑 두 줄
        if (ppP.kind === 'piece') { ppQ('ppPcAdd').onclick = ppPcAdd; ppQ('ppPcs').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; ppP.pcs.splice(+b.dataset.i, 1); ppP.dirty = true; ppPcPaint(); }; ppPcPaint(); }
        ppQ('ppTools').onclick = e => { if (ndTool(e)) return; if (ppP.mode === 'flt' && stkTool(e)) return; const sr = e.target.closest('[data-src]'); if (sr) { srcAdd(sr.dataset.src); return; } const sp = e.target.closest('[data-shp]'); if (sp) { shpAdd(sp.dataset.shp); return; } const b = e.target.closest('[data-t]'); if (b) setTool(b.dataset.t); };
        ppQ('ppToolT').onclick = e => { if (ppP.mode === 'flt') stkTool(e); };   // 🪄 필터 모드 탭 (부품 · 내 필터)
        ppQ('ppOpt').oninput = ppQ('ppOpt').onclick = e => ppP.mode === 'flt' ? stkTool(e) : isShp() ? null : onOpt(e);
        o.C.querySelector('.pp-view').onclick = e => { const b = e.target.closest('[data-v]'); if (b) onView(b.dataset.v); };
        o.R.querySelector('.pp-lyb').parentElement.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) layerAct(b.dataset.l); });
        ppQ('ppRTab').onclick = e => { const b = e.target.closest('[data-rt]'); if (!b) return; ppP.rTab = b.dataset.rt; paintProps(); };   // 오른쪽 탭 (🗂️ 레이어 | 💠 모양 · 🔲 패턴 · 🪄 필터)
        rszWire();
           // 🎬 모션 칸에서도 이 단추 그대로 · 고치던 모션을 레이어에 담고 (1823)
        ppQ('ppGo').onclick = () => ppSave(); 
        { const W = ppQ('ppMy') && ppQ('ppMy').closest('.pp-c-col'); if (W) { W.addEventListener('click', e => myAct(e)); W.addEventListener('dblclick', e => myAct(e)); } myPaint(); }
        ['ppProp', 'ppProp2'].forEach(id => { const b = ppQ(id); if (b) b.addEventListener('click', e => { if (myAct(e)) e.stopImmediatePropagation(); }, true); });   // ⭐ 내 색 넣기 = 블록 색 줄에서도
        ppQ('ppProp').addEventListener('pointerdown', e => { if (ppP.mode === 'flt' && !grdDown(e)) cvDown(e); });   // ✏️ 줄 그리기
        if (!window.ppLaneOn) { window.ppLaneOn = 1; requestAnimationFrame(laneTick); }   // 🎞 작은 줄 빨간 선
        ppQ('ppProp').oninput = ppQ('ppProp').onclick = ppQ('ppProp').onchange = e => ppP.mode === 'flt' ? stkProp(e) : e.type === 'change' ? (ppP.shpPanel && dtCol(e), 0) : ppP.shpPanel ? shpProp(e) : onProp(e); ppQ('ppProp2').oninput = ppQ('ppProp2').onclick = ppQ('ppCut').oninput = ppQ('ppCut').onclick = onProp;
        colorWire(); paintTools(); modeBtns(); specBtn(); glueShow();
        if (ppQ('ppGlue')) ppQ('ppGlue').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; ppP.glue = b.dataset.g; ppP.dirty = true; glueShow(); };
        const st = ppQ('ppStage');
        st.addEventListener('pointerdown', ppDown); st.addEventListener('pointermove', ppMove); st.addEventListener('pointerup', ppUp); st.addEventListener('pointercancel', ppUp);
        st.addEventListener('pointerleave', () => { ppQ('ppBr').hidden = true; });
        PaperView.attach(st, { V: () => ppP, apply: ppView, skip: '.pp-fl', hand: () => ppP.hand, space: () => ppP.space, cancel: dragCancel });   // 🖱 휠 · 가운데 단추 · ✋ · 👆👆 = js/paperview.js (모션과 한 벌 · 도련 12-14)
        if (ppP.ro) ppP.ro.disconnect(); ppP.ro = PaperView.watch(st, { V: () => ppP, apply: ppView, first: () => { ppFit(); requestAnimationFrame(() => realSize(true)); } });   // 칸 · 창 크기가 바뀌어도 종이 크기 그대로 · 가운데 기준
        st.addEventListener('dblclick', e => { if (ppP.tool === 'pen' && ppP.pen) penEnd(); });
        if (!window._ppPopDrag) { window._ppPopDrag = 1; document.addEventListener('pointerdown', e => {   // ✋ 그림판 창 (📐 크기 · 📔 끼워 보기 …) = 머리줄을 끌면 옮겨요 (도련 11-20)
            const h = e.target.closest && e.target.closest('.pp-pop .pp-pop-h'); if (!h || e.target.closest('button, input, select')) return;
            const w = h.closest('.pp-pop'), r = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; e.preventDefault();
            Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', transform: 'none', margin: '0' }); w.classList.add('moving');
            const mv = ev => { w.style.left = Math.max(-r.width + 60, Math.min(innerWidth - 60, r.left + ev.clientX - x0)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + ev.clientY - y0)) + 'px'; };
            const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); w.classList.remove('moving'); };
            document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        }, true); }
        ppQ('ppFlS').onclick = e => { const f = e.target.closest('[data-fx]'); if (f) flAct(f.dataset.fx); };   // 📋 붙인 그림 조절만 (고른 선 팝업 = 지움 · 도련 12-26)
    }
    /* 🗂 자리표 (도련 12-24 '모양 · 패턴 · 모션 칸을 ⚡ 로 · 옛 것은 격리') = 위 막대에 보이는 칸은 이 표뿐이에요
       [모드, 이름, 설명] · 격리한 기능 (💠 모양 · 🔲 패턴 · 🧩 CSS · 🌀 SVG = 자바스크립트로 그리던 것) 은 ../격리/ 폴더 · 되살리기 = 폴더에서 꺼내고 여기 한 줄 (격리 폴더 메모) */
    const SLOT = [
        ['px', '🖌️ 그림', '손으로 쓱쓱 · 펜 있으면 좋아요'],
        ['gshp', '💠 모양', '원리 부품을 쌓아 모양을 만들어요'],
        ['flt', '🪄 필터', '부품을 쌓아 나만의 필터를'],
    ];
    window.ppSlots = SLOT.map(q => q[0]);
    function modeBtns() { document.querySelectorAll('#ppBarX [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === ppP.mode)); }
    function setMode(m) {
        if (ppP.mode === m) return; commitFloat(); penEnd(); if (ppP.cur && ppP.cur.shp && ppP.sel && ppP.cur.shapes.includes(ppP.sel)) HSEL.set(ppP.cur, ppP.sel); ppP.mode = m; ppP.sel = null; ppP.pt = null; ppP.many = []; ppP.mpts = []; ppP.addSel = false; paintFloats();
        const want = shpM(m) ? 'vec' : m;   // 💠 모양 = 그 레이어 (곡선 + shp)
        if (shpM(m)) { /* 안 맞으면 부품을 누를 때 새로 (lyAuto) */ }
        else if (m === 'flt') { if (!fltL()) ppSay(stkNo(), 2600); }
        else if (!ppP.cur || ppP.cur.type !== want) { /* 안 맞으면 그릴 때 새로 (lyAuto) */ }
        ppP.tool = m === 'flt' ? 'flt' : m === 'px' ? 'brush' : shpM(m) ? 'shp' : 'pen'; ppP.shpSt = -1; ppP.shpHd = -1; ppP.xsel = false;
        modeBtns(); paintTools(); renderAll(); paintLayers(); paintProps(); fltKnobs();
    }
    const lyName = t => t === 'gshp' ? '💠모양 ' + (ppP.layers.filter(l => l.gsh && l.shp).length + 1) : t === 'fx' ? '필터 ' + (ppP.layers.filter(l => l.type === 'fx').length + 1) : t === 'shp' ? '모양 ' + (ppP.layers.filter(l => l.shp && !l.gsh).length + 1) : t === 'svg' ? 'SVG ' + (ppP.layers.filter(l => l.type === 'svg').length + 1) : t === 'px' ? '그림 ' + (ppP.layers.filter(l => l.type === 'px').length + 1) : t === 'css' ? 'CSS ' + (ppP.layers.filter(l => l.type === 'css').length + 1) : '곡선 ' + (ppP.layers.filter(l => l.type === 'vec' && !l.shp && !l.shp).length + 1);
    function setTool(t) {
        if (t === ppP.tool) return; ppP.flStamp = t === 'stamp' && ppP.fl ? ppP.fl.cv : null; commitFloat(); penEnd(); ppP.tool = t; if (t === 'move' && ppP.mode === 'px') liftAll();   // ✋ 선택 = 레이어 그림 전체를 틀로 (12-20)   // 🖼 떼어 낸 그림을 들고 ⭐ 스탬프로 오면 = 그 그림으로 스탬프를 만들 수 있어요
        ppP.joinA = null; ppP.mpts = []; if (t === 'direct') { ppP.pm = 'move'; ppP.addHover = null; ppQ('ppStage').dataset.pm = 'move'; } if (!['select', 'direct'].includes(t)) { ppP.pt = null; } if (!['select', 'direct', 'paint'].includes(t)) ppP.sel = null;   // ◦ 점 고치기 = 처음엔 ✋ 옮기기 · 주석 뒤에 숨어 있던 줄을 앞으로 (12-21)
        paintTools(); drawOv(); paintFloats(); paintProps();
        ppQ('ppStage').dataset.tool = t;
    }
    const ppSl = (k, n, v, min, max, step, unit) => `<label class="pp-sl">${n}<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step || 1}" value="${v}"><b>${unit === '%' ? Math.round(v * 100) + '%' : v + (unit || '')}</b></label>`;
    function vecSelH(s) {   // ✒️ 고른 선 칸 (곡선 블록 · 곡선 같이)
        return `<div class="r"><span>칠하기</span><div>${ppChip('vf', 'cur', `<i style="background:${s.fill || 'transparent'}"></i>${s.fill ? '바꾸기' : '지금 색'}`, !!s.fill)}${ppChip('vf', 'none', '없음', !s.fill)}</div></div>
                <div class="r"><span>선</span><div>${ppChip('vs', 'cur', `<i style="background:${s.stroke || 'transparent'}"></i>${s.stroke ? '바꾸기' : '지금 색'}`, !!s.stroke)}${ppChip('vs', 'none', '없음', !s.stroke)}${ppChip('vd', 1, '점선', s.dash)}</div></div>
                <div class="r"><span>선 끝</span><div>${ppChip('vc', 'round', '둥글게', s.cap === 'round')}${ppChip('vc', 'butt', '각지게', s.cap !== 'round')}</div></div>
                <label class="pp-sl">선 굵기<input type="range" data-pk="sw" min="0" max="40" value="${s.sw || 0}"><b>${s.sw || 0}px</b></label>
                <label class="pp-sl">투명도<input type="range" data-pk="op" min=".05" max="1" step=".05" value="${s.op == null ? 1 : s.op}"><b>${Math.round((s.op == null ? 1 : s.op) * 100)}%</b></label>
                <div class="r"><span>그라데이션</span><div>${ppChip('vg', 'on', s.grad ? '🌈 켜짐' : '꺼짐', !!s.grad)}${s.grad ? ppChip('vg', 'c2', `<i style="background:${s.grad.c2}"></i>끝 색 = 지금 색`, false) : ''}</div></div>
                ${s.grad ? `<label class="pp-sl">방향<input type="range" data-pk="ga" min="0" max="360" value="${s.grad.ang}"><b>${s.grad.ang}°</b></label>` : ''}${s.k === 'group' ? `<p class="pp-hint">${s.bop === 'none' ? '📦 그룹' : s.bop === 'union' ? '⊕ 합친 모양' : s.bop === 'sub' ? '⊖ 뺀 모양' : '⊗ 겹친 곳'}</p>` : ''}`; }
    function vecOptH(t, mid) {                                                // ✒️ 곡선 도구 칸 (곡선 카테고리 · 💠 〰 곡선 블록 같이 · 도련 12-26 '똑같이') · mid = 선 굵기 · 투명도 자리
        const dir = t === 'direct', pm = ppP.pm || 'move';
        return (dir ? `<h4>점 고치기 방법</h4><div class="pp-chips pick pp-pm">${ppPM.map(([k, n]) => `<button type="button" data-pm="${k}" class="${k === pm ? 'on' : ''}">${n}</button>`).join('')}</div><label class="pp-allpt" title="고르지 않아도 모든 점이 보여요 · 보이는 점은 바로 눌러 고쳐요"><input type="checkbox" data-allpt${ppP.allPts ? ' checked' : ''}> 점 모두 보기</label><label class="pp-allpt" title="손잡이 (파란 선) 기울기를 왼쪽 · 오른쪽 따로 (끈 점은 꺾인 점이 돼요)"><input type="checkbox" data-hsep${ppP.hSep ? ' checked' : ''}> 손잡이 따로 (기울기)</label>` : '')
            + (mid || '')
            + (dir && pm === 'simp' ? ppSl('simpE', '🖌 단순화 세기', ppP.simpE || 3, 1, 10, 1, '') + ppSl('simpR', '🖌 브러시 크기', ppP.simpR || 20, 6, 60, 1, 'px') : '')
            + (dir && ['move', 'rm', 'sm', 'cn', 'cut', 'join'].includes(pm) ? ppSl('pickR', '🎯 범위', ppP.pickR || 14, 6, 40, 1, 'px') : ''); }
    function paintTools() { if (ppP.cbSw) return;
        ppP.o.L.classList.toggle('pp-cssm', ppP.mode === 'css' || ppP.mode === 'svg' || ppP.mode === 'flt' || isShp()); ppP.o.L.classList.toggle('pp-sfm', ppP.mode === 'flt');
        ppP.o.L.classList.toggle('pp-shpm', isShp());
        if (ppP.mode === 'flt') { stkTools(); return; }
        if (isShp()) { shpTools(); return; }
        const V = ppP.mode === 'vec', T = V ? T_VC : T_PX;
        ppQ('ppToolT').innerHTML = V ? '✒️ 곡선 도구' : '🖌️ 그림 도구';
        ppQ('ppTools').innerHTML = T.map(([k, i, n]) => `<button type="button" data-t="${k}" data-e="${i}" class="${k === ppP.tool ? 'on' : ''}">${icTile(k, i)}<small>${n}</small></button>`).join('');
        let h = '';
        if (V) h = vecOptH(ppP.tool, ppSl('vsw', '선 굵기', ppP.vsw, 0, 40, 1, 'px') + ppSl('op', '투명도', ppP.op, .05, 1, .05, '%'));
        else {
            if (ppP.tool === 'brush') h += `<h4>붓 모양</h4><div class="pp-brushes">${BRUSH.map(([k, n]) => `<button type="button" data-b="${k}" class="${k === ppP.brush ? 'on' : ''}"><canvas width="160" height="52" data-pv="${k}"></canvas><span>${n}</span></button>`).join('')}</div>`;
            if (ppP.tool === 'stamp') h += `<h4>스탬프 모양</h4><div class="pp-chips pick">${STAMPS.map(([k, n]) => `<button type="button" data-stk="${k}" class="${k === (ppP.stampK || 'heart') ? 'on' : ''}">${n}</button>`).join('')}<button type="button" data-stj="1" class="${ppP.stampJ !== false ? 'on' : ''}">🎲 흩뿌리기</button></div>` + myStampUI();
            if (ppP.tool === 'grad') { const [a, z] = gradCols(), dot = (k, c) => `<button type="button" class="pp-gdot${gradK() === k ? ' on' : ''}" data-gp="${k}" style="${gradDot(c)}" aria-label="${k === 'a' ? '시작 색' : '끝 색'}"></button>`;   // 🌈 색 두 개 = 동그라미를 누르고 색을 골라요 (도련 12-28 '색 2개 고르면 끝')
                h += `<h4>그라데이션</h4><div class="pp-gbig">${dot('a', a)}<span class="pp-gband"><i style="background:linear-gradient(90deg,${a},${z})"></i></span>${dot('b', z)}</div><div class="pp-gshp"><button type="button" data-gs="linear" class="${ppP.gradS === 'radial' ? '' : 'on'}" title="직선" aria-label="직선"><i></i></button><button type="button" data-gs="radial" class="${ppP.gradS === 'radial' ? 'on' : ''}" title="원형" aria-label="원형"><i class="r"></i></button></div>`; }
            if (['brush', 'pencil', 'marker'].includes(ppP.tool)) h += `<div class="pp-chips pick"><button type="button" data-qs="1" class="${ppP.qshape !== false ? 'on' : ''}">✨ 선 정리 (그리다 멈추면 반듯하게)</button></div>`;
            if (ppP.tool === 'dot') h += `<div class="pp-chips pick"><button type="button" data-dter="0" class="${!ppP.dotEr ? 'on' : ''}">🟪 칠하기</button><button type="button" data-dter="1" class="${ppP.dotEr ? 'on' : ''}">🧽 칸 지우기</button></div>`;
            h += (ppP.tool === 'grad' ? '' : ppSl('size', ppP.tool === 'dot' ? '칸 크기' : '크기', ppP.size, 1, 120, 1, 'px')) + (ppP.tool === 'grad' ? (k => ppSl(k, k === 'gradOB' ? '끝 색 투명도' : '시작 색 투명도', gradO(k), 0, 1, .05, '%'))(gradK() === 'b' ? 'gradOB' : 'gradOA') : ppSl('op', '투명도', ppP.op, .05, 1, .05, '%'));   // 🌈 = 고른 쪽만 (도련 12-28 '한쪽 투명')
            if (!['fill', 'drop', 'lasso', 'move', 'grad', 'smudge'].includes(ppP.tool)) { const B = brushOf(), softOK = !B.hard && !B.pix && !B.tex && !B.stamp && B.soft == null;   // 쓰는 붓에 먹는 것만 보여요 (도련 11-29 · 연필 · 그림 · 크레용 · 수채 · 스탬프 = 가장자리가 정해진 붓)
                h += (softOK ? ppSl('soft', '번짐', ppP.soft, 0, 1, .05, '%') : '') + (ppP.tool === 'air' ? ppSl('flow', '뿌리는 양', ppP.flow == null ? .12 : ppP.flow, .02, .5, .02, '%') : '') + ppSl('stab', '떨림 보정', ppP.stab, 0, .95, .05, '%');
                if (ppP.qshape !== false && ['brush', 'pencil', 'marker'].includes(ppP.tool)) h += ppSl('qsK', '✨ 정리 세기', ppP.qsK || 5, 1, 10, 1, ''); }
            if (ppP.tool === 'smudge') h += ppSl('smk', '문지르는 힘', ppP.smk == null ? .6 : ppP.smk, .1, 1, .05, '%');
        }
        ppQ('ppOpt').innerHTML = h; ppColPaint();
        ppQ('ppOpt').querySelectorAll('canvas[data-pv]').forEach(c => brushPreview(c, c.dataset.pv));
    }
    function onOpt(e) {
        const r = e.target.closest('input[type=range]');
        if (r && e.type === 'input') {
            const k = r.dataset.k, v = +r.value; ppP[k] = v; r.nextElementSibling.textContent = k === 'gradOA' || k === 'gradOB' || k === 'op' || k === 'soft' || k === 'stab' || k === 'smk' || k === 'flow' ? Math.round(v * 100) + '%' : v + (k === 'size' || k === 'vsw' || k === 'simpR' ? 'px' : '');
            if (k === 'gradOA' || k === 'gradOB') { ppColPaint(); const [a, z] = gradCols(), O = ppQ('ppOpt'), B = O.querySelector('.pp-gband i'); if (B) B.style.background = `linear-gradient(90deg,${a},${z})`; O.querySelectorAll('.pp-gdot').forEach(d => { d.style.cssText = gradDot(d.dataset.gp === 'b' ? z : a); }); ppP.dirty = true; return; }
            if (k === 'size' && ppP.tool === 'dot') drawOv();   // 🟪 칸 줄 다시
            if (ppP.mode === 'vec' && ppP.sel) { histVec(ppP.cur); if (k === 'vsw') ppP.sel.sw = v; if (k === 'op') ppP.sel.op = v; ppP.cur.dirtyV = true; renderAll(); }
            return;
        }
        if (e.type !== 'click') return;
        const b = e.target.closest('[data-b]'); if (b) { ppP.brush = b.dataset.b; paintTools(); }
        const stk = e.target.closest('[data-stk]'); if (stk) { ppP.stampK = stk.dataset.stk; paintTools(); }
        if (e.target.closest('[data-stj]')) { ppP.stampJ = ppP.stampJ === false; paintTools(); }
        const sdel = e.target.closest('[data-stdel]'); if (sdel) { myStampDel(+sdel.dataset.stdel); return; }
        if (e.target.closest('[data-stmk]')) { myStampMake(); return; }
        if (e.target.closest('[data-sttint]')) { ppP.stampTint = !ppP.stampTint; paintTools(); }
        const gs = e.target.closest('[data-gs]'); if (gs) { ppP.gradS = gs.dataset.gs; paintTools(); }
        const gp = e.target.closest('[data-gp]'); if (gp) { ppP.gradP = gp.dataset.gp; paintTools(); }
        if (e.target.closest('[data-qs]')) { ppP.qshape = ppP.qshape === false; paintTools(); }
        { const d = e.target.closest('[data-dter]'); if (d) { ppP.dotEr = d.dataset.dter === '1'; paintTools(); } }
        const pmb = e.target.closest('[data-pm]'); if (pmb) pmSet(pmb.dataset.pm);
        if (e.target.matches && e.target.matches('[data-allpt]')) { ppP.allPts = e.target.checked; paintTools(); drawOv(); }   // 👁 점 모두 보기
        if (e.target.matches && e.target.matches('[data-hsep]')) { ppP.hSep = e.target.checked; paintTools(); }   // ✂️ 손잡이 따로 (기울기)
    }

    /* ================= ↔ 양쪽 칸 폭 (도련 11-18) : 칸 사이 손잡이를 끌어 넓히고 줄여요 · 두 번 누르면 처음 폭 · 이 기기에 기억 (태블릿 작업대 세 칸만) ================= */
    const RSZ_K = 'mld_pp_cols', RSZ0 = { l: 262, r: 290 };
    function rszWire() {
        const o = ppP.o, host = o.L && o.L.parentElement; document.querySelectorAll('.pp-rsz').forEach(x => x.remove());
        if (!host || host !== o.R.parentElement || !host.classList.contains('shm-body') || !host.closest('#tbWs')) return;
        let W = lsGet(RSZ_K, {}) || {};   // 🧰 js/util.js
        const apply = () => { host.style.setProperty('--pp-lw', (W.l || RSZ0.l) + 'px'); host.style.setProperty('--pp-rw', (W.r || RSZ0.r) + 'px'); };
        const place = () => { if (!host.isConnected) return; [[hl, o.L, o.C], [hr, o.C, o.R]].forEach(([h, a, b]) => { const x = (a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2; h.style.left = (x - 7) + 'px'; h.style.top = a.offsetTop + 'px'; h.style.height = Math.max(a.offsetHeight, b.offsetHeight) + 'px'; }); };
        const mk = side => { const h = document.createElement('div'); h.className = 'pp-rsz'; h.title = '끌어서 칸 넓이 바꾸기 · 두 번 누르면 처음대로'; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical'); host.appendChild(h);
            h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add('on'); const x0 = e.clientX, v0 = W[side] || RSZ0[side], k = host.getBoundingClientRect().width / host.offsetWidth || 1;
                const mv = ev => { const other = side === 'l' ? (W.r || RSZ0.r) : (W.l || RSZ0.l), mx = Math.max(200, host.offsetWidth - other - 380); W[side] = Math.round(Math.max(200, Math.min(mx, 560, v0 + (side === 'l' ? 1 : -1) * (ev.clientX - x0) / k))); apply(); place(); };
                const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); h.classList.remove('on'); lsSet(RSZ_K, W); place(); };   // 종이는 P.ro 가 크기 그대로 · 가운데 기준 (도련 12-14 '놓으면 종이가 커져' 고침)
                h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); });
            h.addEventListener('dblclick', () => { delete W[side]; lsSet(RSZ_K, W); apply(); place(); });
            return h; };
        host.classList.add('pp-rszhost'); const hl = mk('l'), hr = mk('r'); apply(); requestAnimationFrame(place); setTimeout(place, 300);
        ppP.rszPlace = place;
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppui'] = true;
