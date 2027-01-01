'use strict';
/* 말랑달콤 다이어리 - js/ppdraft.js
   💾 그림판 임시보관 : 찍어 두기 · 되살리기
   쓰는 부품 : padpaint · pplayer · ppseal · draft · ppcolor · pptouch · ppbrush */

    /* ================= 💾 임시보관 (이 기기에만 · 드라이브는 ✅ 도안완성 때 한 번 · 도련 11-14 · 12-30) ================= */
    const DRAFT_K = window.PP_DRAFT_K;   // 💾 임시보관 이름 = js/tablet.js (그림판을 읽기 전에도 써요 · 도련 12-05)
    const isBlank = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; };
    function snapshot() {
        return { v: 1, kind: ppP.kind, sz: ppP.kind === 'seal' || ppP.kind === 'paper' ? ppP.sz : undefined, shm: ppP.kind === 'seal' ? sealPh() : undefined, pcs: ppP.kind === 'piece' ? ppP.pcs : undefined, W: ppP.W, H: ppP.H, spec: ppP.spec || null, two: ppP.kind === 'leaf' ? !!ppP.two : undefined, tkmm: ppP.kind === 'tk' || ppP.kind === 'tape' ? ppP.tkmm : undefined, glue: ppP.glue || '', at: Date.now(), cur: ppP.layers.indexOf(ppP.cur),
            set: { mode: ppP.mode, tool: ppP.tool, brush: ppP.brush, size: ppP.size, op: ppP.op, soft: ppP.soft, stab: ppP.stab, vsw: ppP.vsw, color: ppP.color, gradB: ppP.gradB, gradOA: gradO('gradOA'), gradOB: gradO('gradOB'), gradS: ppP.gradS, gd: gdOk(), gdOn: !!ppP.gdOn, grid: ppP.grid, sym: ppP.sym, symN: ppP.symN || 0, cut: ppP.cut || null, stampK: ppP.stampK, qshape: ppP.qshape, qsK: ppP.qsK, flow: ppP.flow },
            flds: ppP.flds.map(f => ({ id: f.id, name: f.name, vis: f.vis, lock: f.lock, open: f.open, at: ppP.layers.findIndex(l => l.id === f.at) })),
            layers: ppP.layers.map(L => {
                const o = { type: L.type, name: L.name, vis: L.vis, lock: L.lock, op: L.op, blend: L.blend, aLock: L.aLock, clip: !!L.clip }; if (L.ov != null) o.vis = L.ov; if (L.ok != null) o.lock = L.ok;   // 📁 폴더에 가려진 레이어 = 제 눈 · 잠금으로
                if (gmOn(L)) o.gm = L.gm.map(v => Math.round(v * 1e5) / 1e5); if (L.grp) o.grp = L.grp;   // 📁 폴더
                if (L.type === 'paper') o.mk = L.mk;
                if (L.env) o.env = L.env;                                       // 🪞 필터 (js/envfx.js)
                
                if (L.type === 'px') { o.png = isBlank(L.cv) ? '' : L.cv.toDataURL('image/png'); }
                if (L.type === 'vec') { o.shapes = L.shapes; if (L.shp) o.shp = 1; if (L.gsh) o.gsh = 1; }   // 🎨 트레이싱 페인트 칸 · 뗀 점
                return o;
            }) };
    }
    /* 📱 이 기기에만 (js/drive.js draftWrite · 드라이브에는 안 올려요 · 도련 12-30) : 💾 버튼 = 지금 저장하고 알려 줘요 · 그리는 동안 자동으로도 (auto = 그리던 것을 끊지 않아요) */
    function tmpShow() { const t = ppQ('ppTmpT'); if (t) t.textContent = '💾 임시보관' + (ppP.savedAt ? ' · ' + hmText(ppP.savedAt) : ' (자동으로도 저장돼요)'); }
    async function saveDraft(quietly, auto) {
        if (ppP.saving) return false;
        if (ppP.tour) { if (!auto) ppSay('💡 예시 보기 중에는 저장하지 않아요 · 끝내고 저장해요'); return false; }
        if (!auto) { commitFloat(); penEnd(); }
        if (window.dkTrialNoSave && dkTrialNoSave()) return false;
        if (!window.draftWrite) { if (window.comingSoon) comingSoon('💾 임시보관'); return false; }
        if (ppEmpty()) { ppP.dirty = false; if (window.draftDrop) { try { await draftDrop(DRAFT_K[ppP.kind] || ppP.kind); } catch (e) { console.warn('🫙 빈 도안 임시보관 지우기', e); } } return true; }   // 🫙 빈 도안 = 저장하지 않고 예전 임시보관도 지워요 (도련 12-18)
        const b = auto ? null : ppQ('ppTmp'); ppP.saving = true; if (b) { b.disabled = true; b.textContent = '💾 저장 중…'; }
        const g = auto ? null : gaugeWait('💾 임시보관하고 있어요');   // ⏳ 누른 저장만 (자동 저장은 조용히 · js/util.js)
        try {
            ppP.dirty = false;                                                  // 저장하는 사이에 그린 것은 다음 자동 저장으로
            await draftWrite(DRAFT_K[ppP.kind] || ppP.kind, snapshot()); ppP.savedAt = Date.now(); tmpShow();
            if (!quietly) ppSay(`💾 임시보관했어요 (${hmText(ppP.savedAt)}) · 이 기기에서 이어서 할 수 있어요 · ${ppP.kind === 'tk' ? '떡메' : ppP.kind === 'tape' ? '테이프' : ppP.kind === 'seal' ? '씰' : ppP.kind === 'piece' ? '조각' : ppP.kind === 'paper' ? '모조지' : '속지'}마다 하나`, 3200);
            return true;
        }
        catch (e) { ppP.dirty = true; console.warn('💾 임시보관', e); if (!auto && window.showMsg) showMsg('⚠ 임시보관하지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '잠시 뒤 다시 해 주세요.')); return false; }
        finally { ppP.saving = false; if (g) g.close(); if (b && b.isConnected) { b.disabled = false; b.textContent = '💾 임시보관'; } }
    }
    tsAuto({ dirty: () => ppP.on && !ppP.tour && ppP.dirty && !ppP.saving && !ppP.drag && !ppP.fl && !ppP.pen, save: () => saveDraft(true, true) });   // 📱 자동 임시보관 = 공통 (js/tempsave.js TS.ms · 앱을 내릴 때도 · 바뀐 게 있을 때만 · 이 기기에 · 도련 11-15)
    function restoreDraft(d, keep) {                                          // keep = 📐 규격 바꾸기 (조용히 · 그린 것은 그대로)
        const loadImg = loadImgOk;   // 🖼 js/util.js (12-02)
        ppP.layers = []; ppP.cur = null; ppP.flds = []; ppP.gsel = null; ppP.fdel = null; ppP.fnm = null;
        Object.assign(ppP, d.set || {});
        const D0 = Array.isArray(d.layers) ? d.layers : [], LS = D0.filter(o => o && ppTAG[o.type]), at0 = i => ppP.layers[LS.indexOf(D0[i])];   // 🛟 모르는 종류의 레이어는 빼고 열어요 (하나 때문에 레이어 목록이 통째로 비던 것 · 도련 12-30)
        LS.forEach(o => {
            const L = addLayer(o.type, o.name, { vis: o.vis !== false, lock: !!o.lock, op: o.op == null ? 1 : o.op, blend: o.blend || 'source-over', aLock: !!o.aLock, clip: !!o.clip, gm: o.gm || null, grp: o.grp || 0 }, ppP.layers.length);
            if (o.type === 'paper') { L.mk = o.mk || { bg: '#ffffff' }; paperPaint(L); }
            if (o.env && window.EnvFx && EnvFx.kind(o.env)) L.env = o.env;
            if (o.type === 'vec') { L.shapes = o.shapes || []; if (o.shp) L.shp = 1; if (o.gsh) L.gsh = 1; L.dirtyV = true; }
            if (o.type === 'px' && o.png) loadImg(o.png).then(im => { if (im) { L.cv.getContext('2d').drawImage(im, 0, 0); renderAll(); thumbsSoon(); } });
        });
        if (!ppP.layers.some(l => l.type === 'paper')) { const pp = addLayer('paper', '종이', { lock: true, mk: paperMk('diary') }, 0); paperPaint(pp); }
        { const seenF = new Set(); ppP.flds = (Array.isArray(d.flds) ? d.flds : []).filter(f => f && +f.id > 0 && !seenF.has(+f.id) && seenF.add(+f.id)).slice(0, 99).map(f => ({ id: +f.id, name: String(f.name || '폴더').slice(0, 20), vis: f.vis !== false, lock: !!f.lock, open: f.open !== false, at: at0(f.at) ? at0(f.at).id : 0 })); fldSync(); }   // 📁 폴더
        ppP.cur = at0(d.cur) || ppP.layers[ppP.layers.length - 1];
        uiPaintAll('이어서');   // 🛟 하나가 실패해도 나머지 칸은 그려요 (도련 12-20 '도안앱에 들어갔을 때 메뉴가 안 보여요')
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'grid' && ppP.grid) || (b.dataset.v === 'guide' && ppP.gdOn) || (b.dataset.v === 'sym' && (ppP.sym || ppP.symN)) || (b.dataset.v === 'wrap' && ppP.wrap)));
        { const sb = document.querySelector('.pp-view [data-v="sym"]'); if (sb) sb.textContent = ppP.symN ? `🌸 만화경 ${ppP.symN}` : '⇋ 대칭'; } cutSoon();
        if (!keep) { ppP.dirty = false; ppSay('✏️ 이어서 그려요', 1500); }
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppdraft'] = true;
