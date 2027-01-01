'use strict';
/* 말랑달콤 다이어리 - js/ppsize.js
   📐 종이 크기 · 다이어리 규격 맞추기
   쓰는 부품 : padpaint · ppview · ppseal · dytypes · ppdraft · ppbrush · ppvec */

    /* ================= 📐 종이 크기 한 창 (도련 11-19 : 떡메 창처럼 · 칸 고르기 + 직접 정하기 mm + 이 크기로)
       🏷️ 씰 시트 · 📄 모조지 · 🧩 조각 판 = mm 칸 + 직접 정하기 · 📃 속지 = 다이어리 규격 칸만 (끼울 다이어리와 같은 규격이어야 해서 직접 정하기 없음) · 🧻 떡메 · 🎀 테이프 = sizePop ================= */
    const SEAL_PXMM = 1000 / 148, PAPER_PXMM = 644 / 148 / PAPER_K, PIECE_PXMM = 644 / 148 / .5;   // 종이 1mm = 몇 px (페이지 644px = 148mm · 모조지 PAPER_K · 조각 PIECE_K = .5 · 씰 = 세로를 늘 1000px)
    const PP_SZ = {
        seal: { nm: '씰 시트', px: SEAL_PXMM, lim: [40, 200], L: [[105, 148, '세로 · A6'], [148, 105, '가로 · A6'], [120, 120, '정사각'], [74, 105, '작은 세로 · A7'], [100, 100, '작은 정사각'], [128, 182, '큰 세로 · B6']] },
        paper: { nm: '모조지', px: PAPER_PXMM, lim: [30, 150], L: [[83, 110, '세로'], [83, 83, '정사각'], [83, 138, '길쭉'], [110, 83, '가로'], [60, 60, '작은 정사각'], [105, 148, '큰 세로 · A6']] },
        piece: { nm: '조각 판', px: PIECE_PXMM, lim: [30, 150], L: [[92, 92, '보통 정사각'], [60, 60, '작은 정사각'], [120, 120, '큰 정사각'], [120, 80, '가로'], [80, 120, '세로'], [150, 100, '넓은']] }
    };
    function paperMm() {                                                      // 지금 종이 [가로, 세로] mm
        if (ppP.kind === 'seal') return [Math.round(sealPh() * ppP.W / ppP.H), sealPh()];
        const c = PP_SZ[ppP.kind]; if (c) return [Math.round(ppP.W / c.px), Math.round(ppP.H / c.px)];
        const m = ppP.spec && String(ppP.spec.mm || '').split(/[×x*]/).map(Number); return m && m[0] > 0 ? m : [0, 0];
    }
    function paperPop() {
        let pop = ppQ('ppSizePop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const LF = ppP.kind === 'leaf', C = PP_SZ[ppP.kind], now = paperMm();
        const L = LF ? specList() : C.L; if (LF && !L.length) { ppSay('📐 고를 수 있는 다이어리 규격이 아직 없어요'); return; }
        pop = document.createElement('div'); pop.id = 'ppSizePop'; pop.className = 'pp-pop pp-sizepop';
        const card = LF ? (g, i) => { const m = String(g.mm).split(/[×x*]/).map(Number); return `<button type="button" data-i="${i}" data-w="${m[0]}" data-h="${m[1]}"><i style="aspect-ratio:${m[0] * (ppP.two ? 2 : 1)} / ${m[1]}"></i><b>${ppEsc(g.n)}</b><small>${ppEsc(g.mm)}mm${ppP.two ? ' · 펼침면' : ''}</small></button>`; }
            : (v, i) => `<button type="button" data-i="${i}" data-w="${v[0]}" data-h="${v[1]}"><i style="aspect-ratio:${v[0]} / ${v[1]}"></i><b>${v[0]} × ${v[1]}</b><small>${v[2]}</small></button>`;
        pop.innerHTML = `<div class="pp-pop-h"><b>📐 ${LF ? '속지 규격' : C.nm + ' 크기'}</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sz-b"><div class="pp-sz-l">${L.map(card).join('')}</div>
            ${LF ? `<div class="pp-sz-c"><small>📃 속지는 <b>다이어리 규격</b>으로만 만들어요 · 같은 규격 다이어리에 끼워요${ppP.two ? ' · 📖 양쪽 디자인 = 펼침면' : ''}</small></div>`
                : `<div class="pp-sz-c"><b>직접 정하기</b><label>가로 <input type="number" id="ppSzW" min="${C.lim[0]}" max="${C.lim[1]}" value="${now[0]}"> mm</label><label>세로 <input type="number" id="ppSzH" min="${C.lim[0]}" max="${C.lim[1]}" value="${now[1]}"> mm</label><small>${C.lim[0]} ~ ${C.lim[1]}mm</small></div>`}
            <button type="button" class="pp-sp-go" id="ppSzGo">📐 이 ${LF ? '규격' : '크기'}로</button></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        let pick = LF ? Math.max(0, L.findIndex(g => ppP.spec && g.n === ppP.spec.n && g.mm === ppP.spec.mm)) : -1;
        const wh = () => LF ? [+pop.querySelector(`[data-i="${pick}"]`).dataset.w, +pop.querySelector(`[data-i="${pick}"]`).dataset.h] : [+ppQ('ppSzW').value, +ppQ('ppSzH').value];
        const mark = () => { const [w, h] = wh(); pop.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', LF ? +b.dataset.i === pick : Math.abs(+b.dataset.w - w) <= 1 && Math.abs(+b.dataset.h - h) <= 1)); };
        pop.querySelector('.pp-sz-l').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; if (LF) pick = +b.dataset.i; else { ppQ('ppSzW').value = b.dataset.w; ppQ('ppSzH').value = b.dataset.h; } mark(); };
        if (!LF) pop.querySelector('.pp-sz-c').oninput = mark; mark();
        ppQ('ppSzGo').onclick = async () => {
            let W2, H2, spec = null, what;
            if (LF) {
                const g = L[pick], cur = curId(), it = g.items.find(i => i.id === cur) || g.items[0];
                spec = { n: g.n, mm: g.mm, r: it.r, id: it.id }; W2 = ppP.W; H2 = Math.round(ppP.W * leafR(it.r)); what = `${g.n} (${g.mm}mm)`;
                if (H2 === ppP.H) { ppP.spec = spec; specBtn(); pop.remove(); ppSay(`📐 ${g.n} 규격이에요`); return; }
            } else {
                const cl = v => Math.max(C.lim[0], Math.min(C.lim[1], Math.round(+v || 0))), w = cl(ppQ('ppSzW').value), h = cl(ppQ('ppSzH').value);
                if (w === now[0] && h === now[1]) { pop.remove(); return; }
                const k = ppP.kind === 'seal' ? Math.min(1000 / h, 1400 / w) : C.px;   // 🏷️ 씰 = 1000px 쯤 (선명함 그대로 · 실제 세로 mm = shm · 길쭉해도 1400px 까지)
                W2 = Math.round(w * k); H2 = Math.round(h * k); what = `${w} × ${h}mm`;
                if (ppP.kind === 'seal') { ppP.shm = h; ppP.sz = null; }
            }
            const has = ppP.dirty;
            if (has && window.showAsk && !(await showAsk(`📐 ${LF ? '속지' : C.nm}를 <b>${ppEsc(what)}</b>${LF ? ' 규격' : ''}으로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 왼쪽 위 기준 그대로 남아요 · ${W2 < ppP.W || H2 < ppP.H ? '작아지는 쪽은 <b>잘려요</b>' : '늘어난 곳은 빈 종이예요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) { if (ppP.kind === 'seal') ppP.shm = now[1]; return; }
            resizePaper(W2, H2, spec); pop.remove(); ppSay(`📐 ${what} ${LF ? '속지' : C.nm}예요`, 1800);
        };
    }

    /* ================= 📐 다이어리 규격 (도련 11-14) : 앱의 모든 바인더 · 노트 크기 중에서 골라 끼워 보기 · 그 크기로 종이 맞추기
       - 상품 그대로 (🗂️ 바인더 · 📓 노트 js/dytypes.js DY_TYPES · 숨김 상품은 빼요) · 같은 규격(이름 + mm)끼리 묶어요
       - 📏 속지 = 종이 한 쪽 (규격 mm · js/dyview.js dyLeafR) · 📖 양쪽 디자인 = 펼침면 (가로 × 2) · 다이어리에는 쪽마다 그 mm 그대로 (늘이지 않아요 · js/leafpad.js) · 같은 규격 다이어리에만 (도련 11-16)
       - 종이 맞추기 = 가로 900 그대로 · 세로 = 900 × 그 다이어리 속지 비율 · 그린 것은 위 기준 그대로 (작아지면 아래가 잘려요) ================= */
    const SPEC_B = { ring: '링 바인더', tn: '고무줄 노트', spread: '쫙 펼침', hard: '하드커버', thin: '얇은 노트' };
    function specList() {
        const out = [];
        const lr = mm => dyLeafR({ mm });                                    // 📃 한 쪽 종이 mm 비율 (규격만 · js/dyview.js)
        const add = (n, mm, r, it) => { if (!(r > 0) || !n) return; let g = out.find(x => x.n === n && x.mm === mm); if (!g) out.push(g = { n, mm, items: [] }); it.r = lr(mm); g.items.push(it); };
        (typeof DY_TYPES !== 'undefined' ? DY_TYPES : []).forEach(t => { if (t.off) return;
            add(t.n, t.mm, t.r, { id: t.id, name: `${t.k === '바인더' ? '바인더' : '노트'} · ${t.g}`, b: t.b, bd: (t.cols && t.cols.테두리색) || t.c, pg: (t.cols && t.cols.속지색) || '#fffdfb' }); });
        return out;
    }
    const curId = () => { const t = window.dyLook ? dyLook() : null; return t && t.id !== 'basic' ? t.id : ''; };   // 지금 펼친 다이어리 ('basic' = 없음)
    /* 왼쪽 목록 (규격마다 묶음) · on = 지금 펼친 다이어리 · fit = '지금 종이' 표시를 붙일 것 */
    const specListHtml = (L, on, fit) => L.map(g => `<div class="pp-sg"><div class="pp-sg-h"><b>${ppEsc(g.n)}</b><small>${ppEsc(g.mm)}mm</small>${fit && g.items.some(fit) ? '<em>지금 종이</em>' : ''}</div>
                <div class="pp-sg-i">${g.items.map(i => `<button type="button" data-sp="${ppEsc(i.id)}"><i style="background:${ppEsc(i.bd)}"></i>${ppEsc(i.name)}${i.id === on ? '<u>펼친 다이어리</u>' : ''}</button>`).join('')}</div></div>`).join('');
    function specNow() {                                                       // 지금 펼친 다이어리의 규격
        const t = window.dyLook ? dyLook() : null; if (!t) return null; const id = curId();
        const L = specList(), all = L.flatMap(g => g.items.map(i => [g, i])), m = all.find(([, i]) => i.id === id) || all.find(([g, i]) => g.n === t.n && g.mm === t.mm && i.b === t.b);
        if (m) return { n: m[0].n, mm: m[0].mm, r: m[1].r, id: m[1].id };
        return { n: t.n || '', mm: t.mm || '', r: dyLeafR(t), id };
    }
    function specBtn() {
        if (ppP.kind === 'paper') {
            const a = document.querySelector('#ppBarX [data-q="seal"]'), b = document.querySelector('#ppBarX [data-q="spec"]');
            if (a) { const m = paperMm(); a.innerHTML = `<b>📐 모조지 크기</b><small>${m[0]} × ${m[1]}mm</small>`; }
            if (b) b.innerHTML = `<b>📔 다이어리에 놓아 보기</b><small>${ppP.spec ? '지금 다이어리 · ' + ppEsc(ppP.spec.n) : '다이어리 고르기'}</small>`;
            return;
        }
        if (ppP.kind === 'piece') { const a = document.querySelector('#ppBarX [data-q="seal"]'), m = paperMm(); if (a) a.innerHTML = `<b>📐 조각 판 크기</b><small>${m[0]} × ${m[1]}mm</small>`; const b = document.querySelector('#ppBarX [data-q="spec"]'); if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${ppP.spec ? '지금 다이어리 · ' + ppEsc(ppP.spec.n) : '다이어리 고르기'}</small>`; return; }
        if (ppP.kind === 'seal') {
            const a = document.querySelector('#ppBarX [data-q="seal"]'), b = document.querySelector('#ppBarX [data-q="spec"]'), s = ppP.spec;
            if (a) { const m = paperMm(); a.innerHTML = `<b>📐 씰 시트 크기</b><small>${m[0]} × ${m[1]}mm</small>`; }
            if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${s ? '지금 다이어리 · ' + ppEsc(s.n) : '다이어리 고르기'}</small>`;
            return;
        }
        if (ppP.kind === 'tk' || ppP.kind === 'tape') {
            const a = document.querySelector('#ppBarX [data-q="size"]'), b = document.querySelector('#ppBarX [data-q="spec"]'), s = ppP.spec;
            if (a) a.innerHTML = ppP.kind === 'tape' ? `<b>📏 테이프 크기</b><small>폭 ${ppP.tkmm[1]}mm · 한 칸 ${ppP.tkmm[0]}mm</small>` : `<b>📏 떡메 크기</b><small>${ppP.tkmm[0]} × ${ppP.tkmm[1]} mm</small>`;
            if (b) b.innerHTML = `<b>📔 다이어리에 붙여 보기</b><small>${s ? '지금 다이어리 · ' + ppEsc(s.n) : '다이어리 고르기'}</small>`;
            return;
        }
        const a = document.querySelector('#ppBarX [data-q="seal"]'); if (a) a.innerHTML = `<b>📐 속지 규격</b><small>${ppP.spec ? ppEsc(ppP.spec.n) + ' · ' + ppEsc(ppP.spec.mm) + 'mm' : '규격 고르기'}</small>`;
        const b = document.querySelector('#ppBarX [data-q="spec"]'); if (!b) return;
        const s = ppP.spec; b.innerHTML = `<b>📔 다이어리에 끼워 보기</b><small>${s ? '지금 다이어리 · ' + ppEsc(s.n) : '다이어리 고르기'}</small>`;   // 누르기 전에 무엇인지 알게 (도련 11-14)
        const t = document.querySelector('#ppBarX .pp-two'); if (t) t.innerHTML = ppP.two ? '<b>📖 양쪽 디자인</b>' : '<b>📄 한 페이지 디자인</b>';
        const ov = ppQ('ppStage'); if (ov) ov.classList.toggle('pp-two-on', !!ppP.two);
    }
    const leafR = r => ppP.two ? r / 2 : r;                                     // 📃 종이 비율 (세로 ÷ 가로) : 한 쪽 = 규격 · 📖 양쪽 = 펼친 두 쪽 (가로 × 2)
    const ratioOk = r => Math.abs(leafR(r) - ppP.H / ppP.W) < .015;
    function twoFlip() {                                                      // 📄 한 쪽 ↔ 📖 양쪽 디자인 (도련 11-16 · 가로 900 그대로 · 세로를 그 비율로)
        ppP.two = !ppP.two; const r = ppP.spec && ppP.spec.r > 0 ? ppP.spec.r : ppP.H / ppP.W * (ppP.two ? 1 : .5);
        resizePaper(ppP.W, Math.round(ppP.W * leafR(r)), ppP.spec); ppSay(ppP.two ? '📖 양쪽 디자인 · 가운데 점선 왼쪽 = 왼쪽 페이지 · 오른쪽 = 오른쪽 페이지' : '📄 한 페이지 디자인 · 끼울 때 양쪽 페이지에 같이 · 한 페이지에만 골라요', 2600);
    }
    function specShot() {                                                      // 미리보기용 작은 그림
        const w = 320, h = Math.round(w * ppP.H / ppP.W), c = mkCv(w, h), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        const big = mkCv(ppP.W, ppP.H); ppCompose(big.getContext('2d'), false); x.drawImage(big, 0, 0, w, h); return c.toDataURL('image/jpeg', .85);
    }
    function specPop() {
        let pop = ppQ('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { ppSay('📐 고를 수 있는 다이어리가 아직 없어요'); return; }
        const cur = { id: curId() };
        let pick = (ppP.spec && L.flatMap(g => g.items).find(i => i.id === ppP.spec.id)) || L.flatMap(g => g.items).find(i => i.id === cur.id) || L[0].items[0];
        const shot = specShot();
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📐 다이어리 규격 · 끼워 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${specListHtml(L, cur.id, i => ratioOk(i.r))}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">📃 속지 한 장 = <b>${ppP.two ? '펼침면 (양쪽 디자인)' : '한 페이지'}</b> 크기예요</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p><button type="button" class="pp-sp-go" id="ppSpGo"></button></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const groupOf = it => L.find(g => g.items.includes(it));
        const show = () => {
            const g = groupOf(pick), same = ratioOk(pick.r);
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 250, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            ppQ('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${ppEsc(pick.bd)};--pg:${ppEsc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd" style="background-image:url('${shot}')"></div><i class="pp-bind"></i></div>`;
            ppQ('ppSpT').innerHTML = `<b>${ppEsc(pick.name)}</b> · ${ppEsc(g.n)} ${ppEsc(g.mm)}mm · ${SPEC_B[pick.b] || ''}<br>` + (same ? '✅ 지금 종이와 같은 비율이라 그대로 꼭 맞아요' : `⚠ 지금 종이와 비율이 달라서 <b>${pick.r > ppP.H / ppP.W ? '세로로 늘어나' : '납작하게 눌려'}</b> 보여요`);
            const go = ppQ('ppSpGo'); go.disabled = same && !!ppP.spec && ppP.spec.id === pick.id; go.textContent = same ? (go.disabled ? '📐 지금 이 다이어리에 맞춰 그리고 있어요' : '📐 이 다이어리로 정하기') : `📐 이 다이어리 크기로 종이 맞추기`;
        };
        ppQ('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = L.flatMap(g => g.items).find(i => i.id === b.dataset.sp) || pick; show(); };
        ppQ('ppSpGo').onclick = async () => {
            const g = groupOf(pick), spec = { n: g.n, mm: g.mm, r: pick.r, id: pick.id };
            if (ratioOk(pick.r)) { ppP.spec = spec; specBtn(); pop.remove(); ppSay(`📐 ${g.n} 규격이에요`); return; }
            const H2 = Math.round(ppP.W * leafR(pick.r)), has = ppP.dirty;
            if (has && window.showAsk && !(await showAsk(`📐 종이를 <b>${ppEsc(g.n)} (${ppEsc(g.mm)}mm)</b> 크기로 바꿀까요?<br><span style="font-size:12px;color:#777;">그린 것은 위쪽 기준 그대로 남아요 · ${H2 < ppP.H ? '종이가 짧아져서 <b>아래쪽이 잘려요</b>' : '아래쪽에 빈 종이가 늘어나요'}<br>되돌리기 기록은 비워져요</span>`, '바꾸기', '그대로'))) return;
            resizePaper(ppP.W, H2, spec); pop.remove(); ppSay(`📐 ${g.n} 크기 종이로 바꿨어요`, 2000);
        };
        show();
    }
    function resizePaper(W2, H2, spec) {
        commitFloat(); penEnd();
        const d = snapshot(); ppP.W = W2; ppP.H = H2; if (spec) ppP.spec = spec;
        ['ppCv', 'ppOv'].forEach(id => { const c = ppQ(id); if (c) { c.width = ppP.W; c.height = ppP.H; } });
        ppP.hist = []; ppP.redo = []; ppP.sel = null; ppP.pt = null;
        restoreDraft(d, true); ppP.dirty = true; ppFit(); requestAnimationFrame(() => realSize(true)); specBtn();   // 📏 종이 모양을 바꿔도 실제 크기로 (화면에 들어가면 · 도련 11-19 1313)
        if (ppP.kind === 'tk' || ppP.kind === 'tape') requestAnimationFrame(() => realSize(true));
        if (ppP.kind === 'tape') { ['ppGhL', 'ppGhR'].forEach(id => { const g = ppQ(id); if (g) { g.width = ppP.W; g.height = ppP.H; } }); renderAll(); }
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppsize'] = true;
