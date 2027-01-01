'use strict';
/* 말랑달콤 다이어리 - js/ppmemo.js
   🧻 떡메 · 테이프 : 실제 크기 · 풀칠 · 붙여 보기
   쓰는 부품 : padpaint · ppsize · ppview · ppseal · ppdraft · ppbake · ppvec */

    /* ================= 🧻 떡메 (도련 11-14) : 📏 실제 크기(mm) 정하기 · 💗 풀칠 띠 · 📔 다이어리에 붙여 보기 (실제 크기 비율) ================= */
    const PXMM = 8, TK_MM0 = [50, 50], PXMM_T = 16, TAPE_MM0 = [30, 15];   // 🎀 테이프 = 1mm 16px (가늘어서 더 촘촘히) · 처음 한 칸 30mm · 폭 15mm
    const TAPE_W = [10, 15, 20, 30, 50];                                      // 🎀 흔한 테이프 폭 (mm)
    async function tapeOut() {                                                      // 🎀 서랍에 넣을 한 롤 : 한 칸 그림(작게) → 늘어나는 테이프 그림 (js/tape.js tapeSvg) · 실제 mm 를 적어 둬요
        const big = mkCv(ppP.W, ppP.H); ppCompose(big.getContext('2d'), false);
        const th = 96, tw = Math.max(8, Math.round(th * ppP.W / ppP.H)), c = mkCv(tw, th); c.getContext('2d').drawImage(big, 0, 0, tw, th);
        const d = window.imgBake ? imgBake(c) : c.toDataURL('image/png');   // 🗜 js/imgsmall.js
        const h = 30, w = Math.round(h * ppP.W / ppP.H * 100) / 100;              // 예전 테이프처럼 높이 30 기준 (붙일 때 실제 폭으로 맞춰요)
        let b = null; try { b = await artSvg({ paper: true, vb: [0, 0, ppP.W, ppP.H], out: [ppP.W, ppP.H] }); } catch (e) { }   // 🎬 움직이는 한 칸 (도련 12-17) = 한 칸 그림 글을 그대로 테이프 무늬 안에 (사진으로 굳히면 멈춰요)
        const au = b && b.anim ? svgData(b.svg) : '', nest = au && window.svgNest ? svgNest(au, w, h, 'tp') : '';
        const u = tapeUrl({ id: 'm-' + Date.now().toString(36), name: '', bg: 'none', w, h, mm: [ppP.tkmm[0], ppP.tkmm[1]], p: nest || `<image href="${d}" width="${w}" height="${h}" preserveAspectRatio="none"/>` });
        return { k: 'tape', from: 'mine', imgs: [u], th: u, x: { mm: ppP.tkmm.slice() }, anim: nest ? au : '' };
    }                                        // 종이 1mm = 8px (50mm = 400px) · 처음 크기
    const TK_SIZES = [[[50, 50], '작은 정사각'], [[75, 75], '정사각'], [[100, 100], '큰 정사각'], [[76, 51], '가로 긴'], [[51, 76], '세로 긴'], [[76, 127], '긴 메모']];
    const GLUES = [['', '다이어리 색'], ['#ffb3c6', '분홍'], ['#ffcf9e', '살구'], ['#ffe98a', '노랑'], ['#b9ebcf', '민트'], ['#b7dcff', '하늘'], ['#d6c6ff', '보라'], ['#d9bf94', '크라프트']];   // js/leafmaker.js 와 같아요
    const glueCol = () => ppP.glue || 'color-mix(in srgb, var(--primary-accent, #ff8fb1) 62%, #fff)';
    function glueShow() {
        const g = ppQ('ppGlueBar'); if (g) g.style.background = `linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0) 45%, rgba(0,0,0,.06)), ${glueCol()}`;
        document.querySelectorAll('#ppGlue [data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === ppP.glue));
    }
    const ppMmW = () => ppP.kind === 'seal' ? sealPh() * ppP.W / ppP.H : ppP.kind === 'piece' ? sealPh() * ppP.W * PIECE_K / 644 : ppP.kind === 'paper' ? sealPh() * ppP.W * PAPER_K / 644 : ppP.kind === 'tk' || ppP.kind === 'tape' ? ppP.tkmm[0] : (ppP.spec && +String(ppP.spec.mm || '').split(/[×x*]/)[0]) * (ppP.two ? 2 : 1) || 0;   // 종이 가로 = 몇 mm (📃 속지 한 쪽 = 규격 가로 · 📖 양쪽 디자인만 두 배 · 도련 11-19 1313 : 늘 두 배라 실제 크기가 2배로 컸어요)
    function viewFlags(put) {                                                  // ✋ ▦ ⇋ = 모션과 같은 켜짐 하나 (PaperView.SH) · put = 그림판에서 바꿨어요 · 아니면 받아 와요
        const H = PaperView.SH; if (put) { H.hand = !!ppP.hand; H.grid = !!ppP.grid; H.sym = !!ppP.sym; } else { ppP.hand = H.hand; ppP.grid = H.grid; if (!ppP.symN) ppP.sym = H.sym; }
        document.querySelectorAll('.pp-view [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'hand' && ppP.hand) || (b.dataset.v === 'grid' && ppP.grid) || (b.dataset.v === 'guide' && ppP.gdOn) || (b.dataset.v === 'sym' && (ppP.sym || ppP.symN)) || (b.dataset.v === 'wrap' && ppP.wrap)));
    }
    function realSize(auto) {                                                  // 📏 화면에 실제 크기 (1mm = MM_PX · js/dytypes.js 한 곳)
        const st = ppQ('ppStage'), mw = ppMmW(); if (!st || !mw) { if (!auto) ppSay('📏 이 종이는 실제 크기를 몰라요'); return; }
        const r = st.getBoundingClientRect(), k = MM_PX * mw / ppP.W;
        if (ppP.W * k > r.width - 20 || ppP.H * k > r.height - 20) { if (auto) return; ppSay('📏 실제 크기는 화면보다 커요 · 손바닥으로 옮겨 보세요', 2000); }
        PaperView.setK(ppP, k, st.clientWidth, st.clientHeight); ppView();
        if (!auto) ppSay(`📏 실제 크기 (${mw}mm${ppP.kind === 'tk' || ppP.kind === 'tape' ? ' × ' + ppP.tkmm[1] + 'mm' : ''})`, 1400);
    }
    function sizePop() {
        let pop = ppQ('ppSizePop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        pop = document.createElement('div'); pop.id = 'ppSizePop'; pop.className = 'pp-pop pp-sizepop';
        const TP = ppP.kind === 'tape', LIM = TP ? [[10, 100], [5, 60]] : [[20, 150], [20, 150]], SZ = TP ? TAPE_W.map(w => [[ppP.tkmm[0], w], w + 'mm 폭']) : TK_SIZES;   // 🎀 = 폭 고르기 + 한 칸 길이
        pop.innerHTML = `<div class="pp-pop-h"><b>📏 ${TP ? '마스킹테이프' : '떡메모지'} 크기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sz-b"><div class="pp-sz-l${TP ? ' tp' : ''}">${SZ.map(([m, n]) => `<button type="button" data-w="${m[0]}" data-h="${m[1]}"><i style="aspect-ratio:${TP ? '60 / ' + m[1] : m[0] + ' / ' + m[1]}"></i><b>${TP ? m[1] + 'mm' : m[0] + ' × ' + m[1]}</b><small>${TP ? ['아주 가는', '가는', '보통', '넓은', '아주 넓은'][TAPE_W.indexOf(m[1])] : n}</small></button>`).join('')}</div>
            <div class="pp-sz-c"><b>직접 정하기</b><label>${TP ? '한 칸 길이' : '가로'} <input type="number" id="ppSzW" min="${LIM[0][0]}" max="${LIM[0][1]}" value="${ppP.tkmm[0]}"> mm</label><label>${TP ? '폭' : '세로'} <input type="number" id="ppSzH" min="${LIM[1][0]}" max="${LIM[1][1]}" value="${ppP.tkmm[1]}"> mm</label><small>${TP ? '한 칸 = 되풀이되는 무늬 길이 (10~100mm) · 폭 5~60mm' : '20 ~ 150mm'}</small></div>
            <button type="button" class="pp-sp-go" id="ppSzGo">📏 이 크기로</button></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const mark = () => { const w = +ppQ('ppSzW').value, h = +ppQ('ppSzH').value; pop.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', (TP || +b.dataset.w === w) && +b.dataset.h === h)); };
        pop.querySelector('.pp-sz-l').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; if (!TP) ppQ('ppSzW').value = b.dataset.w; ppQ('ppSzH').value = b.dataset.h; mark(); };
        pop.querySelector('.pp-sz-c').oninput = mark; mark();
        ppQ('ppSzGo').onclick = async () => {
            const cl = (v, L) => Math.max(L[0], Math.min(L[1], Math.round(+v || 0))), w = cl(ppQ('ppSzW').value, LIM[0]), h = cl(ppQ('ppSzH').value, LIM[1]);
            if (w === ppP.tkmm[0] && h === ppP.tkmm[1]) { pop.remove(); return; }
            const PX = TP ? PXMM_T : PXMM, W2 = Math.round(w * PX), H2 = Math.round(h * PX), has = ppP.dirty;
            if (has && window.showAsk && !(await showAsk(`📏 ${TP ? '테이프를 <b>폭 ' + h + 'mm · 한 칸 ' + w + 'mm</b>' : '떡메를 <b>' + w + ' × ' + h + 'mm</b>'} 로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 왼쪽 위 기준 그대로 남아요 · ${W2 < ppP.W || H2 < ppP.H ? '작아지는 쪽은 <b>잘려요</b>' : '늘어난 곳은 빈 종이예요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) return;
            ppP.tkmm = [w, h]; resizePaper(W2, H2, null); pop.remove(); ppSay(TP ? `📏 폭 ${h}mm · 한 칸 ${w}mm 테이프예요` : `📏 ${w} × ${h}mm 떡메예요`, 1800);
        };
    }
    function tkPastePop() {                                                    // 📔 다이어리에 붙여 보기 : 고른 다이어리 펼친 모습 위에 실제 크기 비율로
        let pop = ppQ('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { ppSay('📔 붙여 볼 다이어리가 아직 없어요'); return; }
        const cur = { id: curId() }, all = L.flatMap(g => g.items), TP = ppP.kind === 'tape';
        let pick = (ppP.spec && all.find(i => i.id === ppP.spec.id)) || all.find(i => i.id === cur.id) || all[0];
        const shot = specShot();
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📔 다이어리에 붙여 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${specListHtml(L, cur.id)}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">${TP ? `🎀 폭 <b>${ppP.tkmm[1]}mm</b> 테이프를 <b>실제 크기 비율</b>로 붙여 봤어요` : `🧻 <b>${ppP.tkmm[0]} × ${ppP.tkmm[1]}mm</b> 떡메 한 장을 <b>실제 크기 비율</b>로 붙여 봤어요`}</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const show = () => {
            const g = L.find(x => x.items.includes(pick)), ph = +String(g.mm).split(/[×x*]/)[1] || 148, pw = +String(g.mm).split(/[×x*]/)[0] || 105;
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 260, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            const k = H / ph, tw = ppP.tkmm[0] * k, th = ppP.tkmm[1] * k;   // 1mm = k px (쪽 높이 기준)
            if (TP) {                                                          // 🎀 오른쪽 쪽에 70mm 쯤 비스듬히 + 왼쪽 쪽 위 모서리에 짧게
                const tu = typeof tapeUrl === 'function' ? tapeUrl({ id: 'pv', name: '', bg: 'none', w: tw, h: th, p: `<image href="${shot}" width="${tw}" height="${th}" preserveAspectRatio="none"/>` }) : '';
                ppQ('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${ppEsc(pick.bd)};--pg:${ppEsc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                    <i class="pp-tpon" style="width:${(70 * k).toFixed(1)}px;height:${th.toFixed(1)}px;left:calc(75% - ${(35 * k).toFixed(1)}px);top:calc(40% - ${(th / 2).toFixed(1)}px);transform:rotate(-8deg);background-image:url(&quot;${tu}&quot;)"></i>
                    <i class="pp-tpon" style="width:${(36 * k).toFixed(1)}px;height:${th.toFixed(1)}px;left:${(12 * k).toFixed(1)}px;top:${(14 * k).toFixed(1)}px;transform:rotate(-38deg);background-image:url(&quot;${tu}&quot;)"></i></div>`;
                ppQ('ppSpT').innerHTML = `<b>${ppEsc(pick.name)}</b> · 한 페이지 ${ppEsc(g.mm)}mm<br>테이프 폭이 한 페이지 세로의 ${Math.round(ppP.tkmm[1] / ph * 100)}% 쯤이에요`;
                return;
            }
            ppQ('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${ppEsc(pick.bd)};--pg:${ppEsc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                <div class="pp-tkon" style="width:${tw.toFixed(1)}px;height:${th.toFixed(1)}px;left:calc(75% - ${(tw / 2).toFixed(1)}px);top:calc(50% - ${(th / 2).toFixed(1)}px)"><img src="${shot}" alt=""><i class="pp-tktape"></i></div></div>`;   /* 뜯어 붙인 한 장 = 테이프로 (풀칠 띠는 묶음에 남아요) */
            const big = ppP.tkmm[0] > pw || ppP.tkmm[1] > ph;
            ppQ('ppSpT').innerHTML = `<b>${ppEsc(pick.name)}</b> · 한 페이지 ${ppEsc(g.mm)}mm<br>` + (big ? '⚠ 떡메가 다이어리 한 페이지보다 커요' : `떡메가 한 페이지의 가로 ${Math.round(ppP.tkmm[0] / pw * 100)}% · 세로 ${Math.round(ppP.tkmm[1] / ph * 100)}% 쯤이에요`);
        };
        ppQ('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = all.find(i => i.id === b.dataset.sp) || pick; show(); };
        show();
    }
    window.ppOpen = o => { if (window.dzSetPull) dzSetPull(); return ppOpenNow(o); }; window.ppClose = ppClose; window.ppDirty = ppDirty; window.ppDiscard = ppDiscard; window.ppEmpty = ppEmpty; window.ppSaveDraft = saveDraft; window.ppSpecList = specList;
    window.ppTourHook = {                                                     // 💡 예시 보기 (js/padtour.js) : 지금 그림은 보관 · 빈 연습 종이 · 끝나면 가져가기 / 그냥 닫기
        get kind() { return ppP.kind; },                                                                        // 💡 지금 종류 (js/padtour.js 전용 예시)
        get mode() { return ppP.mode; },                                                                        // 💠 모양 모드 = 모양 예시만 (js/padtour.js · 모션처럼 따로 · 12-20)
        get on() { return !!ppP.on; }, get busy() { return !!ppP.tour; },
        begin() { if (!ppP.on || ppP.tour) return false; commitFloat(); penEnd(); ppP.tour = { s0: snapshot(), dirty: ppP.dirty }; ppP.sym = false; ppP.symN = 0; ppP.dd = null; ppP.shpSt = -1;
            const pp = ppP.layers.filter(l => l.type === 'paper'); ppP.layers = pp; ppP.flds = []; ppP.gsel = null; ppP.fdel = null; ppP.cur = pp[0] || null; ppP.hist = []; ppP.redo = []; ppP.sel = null; ppP.many = []; ppP.pt = null; ppP.cbOpen = null; ppP.sbSel = null; ppP.sbOpen = null; ppP.cbPart = 'blocks'; ppP.cbNode = 'root'; ppP.cbBox = false; ppP.cbCode = false; ppP.sbCode = false;
            ppP.mode = ''; setMode('px'); renderAll(); paintLayers(); paintProps(); return true; },   // ✏️ 늘 새 그림 레이어부터 (이미 그림 모드였으면 종이에 그려졌어요 · 1444)
        end() { const T = ppP.tour; if (!T) return; commitFloat(); penEnd(); ppP.tour = null;   // 💡 예시 보기 결과는 버리고 원래 그림으로 (가져가기 없음 · 도련 11-19)
            restoreDraft(T.s0, true); ppP.hist = []; ppP.redo = []; ppP.dirty = T.dirty; },
        layerOf: t => { const l = [...ppP.layers].reverse().find(q => q.type === t || q[t]); return l ? l.id : null; }
    };
    window.ppTest = () => ppP; window.ppTest.draft = () => restoreDraft(snapshot(), true); window.ppTest.all = () => { renderAll(); paintLayers(); }; window.ppTest.pic = L => layerPic(L); window.ppTest.gs = (vb, wh) => gsSvg(vb, wh); window.ppTest.sb = (sh, r) => shpBuild(sh, r); window.ppTest.img = L => layerImg(L); window.ppTest.xf = () => xfNow(); window.ppTest.hd = () => shpHandles().map(h => h.h ? h.h.id : h.id); window.ppTest.grH = () => { const C = document.getElementById('ppCv').getBoundingClientRect(); return shpHandles().map(h => [h.id || (h.h && h.h.id), [C.left + h.p[0] / ppP.W * C.width, C.top + h.p[1] / ppP.H * C.height]]); }; window.ppTest.hdTr = () => shpHandles().map(h => [h.h ? h.h.id : h.id, !!(h.tr && h.tr.length) || !!h.o]);   // 🕹 지금 조절 틀 (tests/t_xform.py)               // 🧪 시험용 (tests/t_padpaint.py · .pic = 레이어 → 저장 그림 주소 · t_padtrace)

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppmemo'] = true;
