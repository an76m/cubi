/* 말랑달콤 다이어리 - js/abdesk.js
   📒 정리 책상 : 종류 바꾸기 · 그리기
   쓰는 부품 : abtouch · abbook · basket · abspace · abfloat · absave · stickerpeel */

    /* 📒 정리 책상 */
    function abDesk() {
        bkAB.rise = true;                                                       // 📱 서랍 시트가 아래에서 올라와요 (처음 한 번)
        const w = bkB.wantBook, wb = w && abMine(bkB.album[w.t]).some(x => x.id === w.id) ? w : null; bkB.wantBook = null;   // 📒 책상에서 톡 한 그 책 (js/absort.js)
        bkB.desk = { mode: wb ? wb.t : bkB.wantMode || 'bd', bd: (abMine(bkB.album.bd)[0] || {}).id || '', rl: (abMine(bkB.album.rl)[0] || {}).id || '', pick: '', sheet: null, sel: -1 };
        if (wb) bkB.desk[wb.t] = wb.id;
        bkB.wantMode = ''; bkB.pg = 0; bkView('desk');
    }
    /* 🔁 정리할 스티커 바꾸기 (도련 11-11) : 정리 책상 위 줄 버튼 ▾ → 종류 목록 → 고르면 그 종류 정리 책상 (보던 📒 / 🤍 그대로) */
    const AB_KIC = { seal: 'seal', piece: 'piece', paper: 'paper', tape: 'tape', tk: 'tteok', leaf: 'leaf', memo: 'memo' };   // js/dakku.js 아이콘 (스티커 창과 같은 그림)
    const abKic = k => window.dkIcon && AB_KIC[k] ? dkIcon(AB_KIC[k]) : '';
    function abKindMenu(btn) {
        const old = bkBq('abKMenu'); if (old) { old.remove(); return; }
        const m = document.createElement('div'); m.id = 'abKMenu'; m.className = 'ab-kmenu'; m.setAttribute('role', 'menu');
        m.innerHTML = `<div class="abm-kinds">${Object.entries(BK_KINDS).filter(([k]) => abSortOk(k)).map(([k, n]) => `<button type="button" role="menuitem" class="${k === bkB.kind ? 'on' : ''}" onclick="abKindGo('${k}')"><i>${abKic(k)}</i>${bkEsc(n)}</button>`).join('')}</div>${bkB.desk ? abBookGrid(bkB.desk.mode) : ''}`;   // 📚 종류 + 이 종류 책 (도련 11-23)
        btn.after(m); m.style.left = btn.offsetLeft + 'px';
        setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (ev.target.closest('#abKMenu, .ab-kind')) return; document.removeEventListener('pointerdown', off, true); const x = bkBq('abKMenu'); if (x) x.remove(); }, true), 0);
    }
    function abKindGo(k) {
        const x = bkBq('abKMenu'); if (x) x.remove();
        if (!BK_KINDS[k] || k === bkB.kind) return;
        const mode = bkB.desk ? bkB.desk.mode : '';
        if (bkB.view === 'desk') { if (bkAB.peelOn && window.closeStickerPeel) closeStickerPeel(); }   // 띄운 종이는 닫아요 · 담지 않은 정리는 그대로 (✔ 이 책 완료 때 같이) · (띄운 종이 닫기 · 정리한 건 ✔ 완료 때 같이 저장)
        const l = mode && bkAB.loads.find(v => v.t === mode && v.x.id === bkB.desk[mode]), o = l && (mode === 'bd' ? abBdOf : abRlOf)(l.x.id);   // 📥 아직 빈 새 책 = 고른 종류로 같이 가요 (도련 01-02)
        if (o && (mode === 'bd' ? BD_KINDS : REL_KINDS).has(k) && !(mode === 'bd' ? Object.keys(o.p || {}).length : (o.it || []).length)) { l.k = k; bkB.wantBook = { t: mode, id: l.x.id }; }
        bkB.wantSort = true; bkB.wantMode = mode; bkOpenKind(k);
    }
    function abMode(m) { const D = bkB.desk; if (!D) return; D.mode = m; D.sel = -1; if (bkAB.peelOn && m !== 'rl' && window.closeStickerPeel) closeStickerPeel(); bkView(); }   // 🟩 매트에 펼친 종이(D.pick)는 그대로 (도련 11-23 · 1424 : 📒 바인더에 꽂기로 갔다 와도 뗀 모습 그대로 그 자리 · 바인더에 꽂으면 매트에서도 빠져요) · 떼는 종이 그림만 잠깐 닫아요
    function abDeskDraw() {
        abHold(true);                                                         // ⏸ 정리 공간 = 드라이브 쓰기는 나갈 때 한 번에 (도련 11-22)
        const body = bkBq('abBody'), D = bkB.desk; if (!D) { bkView('bin'); return; }
        const relOk = REL_KINDS.has(bkB.kind), bdOk = BD_KINDS.has(bkB.kind); if (!relOk) D.mode = 'bd'; else if (!bdOk) D.mode = 'rl';
        if (D.pick && !bkB.list.some(e => e.id === D.pick)) { D.pick = ''; D.sheet = null; D.sel = -1; }
        const inBin = bkB.list.filter(e => !(abSpace() && D.mode === 'rl' && e.id === D.pick));   // 🟩 매트에 펼친 종이는 바구니에서 빠져 보여요 (도련 10-29)
        const strip = inBin.length ? inBin.slice().sort((a, b) => b.at - a.at).map(e => `<div class="ab-sc${D.pick === e.id ? ' on' : ''}${bkB.up === e.id ? ' up' : ''}" data-id="${bkEsc(e.id)}">${bkCard(e)}</div>`).join('') : '<span class="ab-stripempty">서랍이 비었어요</span>';
        const tabsH = relOk ? `<div class="ab-tabs sm"><button type="button" class="${D.mode === 'bd' ? 'on' : ''}" onclick="abMode('bd')">📒 바인더에 꽂기</button><button type="button" class="${D.mode === 'rl' ? 'on' : ''}" onclick="abMode('rl')">🤍 이형지북에 붙이기</button></div>` : '';
        body.innerHTML = abSpaceHtml(D, strip, tabsH);                       // 🪑 정리 공간 : 진짜 같은 바구니 · 바인더 · 이형지북 (모든 기기 · 예전 창 모양은 지웠어요)
        abSpacePlace();
        body.onpointerdown = ev => {
            if (ev.button > 0) return;
            const ri = ev.target.closest('.ab-rel.srt .ab-it'); if (ri) { abItGrab(ri, ev); return; }   // ✋ 이형지에 놓은 스티커 = 자리 옮기기 · 매트의 그 종이로 돌려놓기
            const pf = D.mode === 'bd' && ev.target.closest('.ab-pk.full');     // ✋ 포켓에 꽂은 종이 = 끌어서 바구니로 · 빈 포켓으로 (현실처럼 · 도련 11-23) · 톡 = 빼기 그대로
            if (pf) { bkAB.drag = { kind: 'pk', src: pf, pk: +pf.dataset.pk, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false, ghost: null }; return; }
            const sc = ev.target.closest('.ab-sc'), st = ev.target.closest('.ab-st:not(.hole)'), src = sc || st; if (!src) return;
            bkAB.drag = { kind: sc ? 'sheet' : 'st', src, id: sc ? sc.dataset.id : D.pick, slot: st ? +st.dataset.slot : -1, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false, ghost: null };
        };
        body.onclick = ev => {
            if (performance.now() - (bkAB.dragAt || 0) < 350) return;              // 끌어 놓은 뒤 따라오는 톡은 빼요
            const pk = ev.target.closest('.ab-pk');
            if (pk) { if (pk.classList.contains('full')) abTakeOut(+pk.dataset.pk); else if (D.pick) abPutSheet(D.pick, +pk.dataset.pk); else abSay(pk, '⬆ 위에서 종이를 먼저 골라요'); return; }
            const rel = ev.target.closest('.ab-rel.srt[data-pg]');
            if (rel && D.mode === 'rl' && D.sel >= 0) abPutSt(D.sel, ev.clientX, ev.clientY, rel);
        };
        if (D.mode === 'rl' && D.pick && !D.sheet) abLoadSheet(D.pick);
        if (D.mode === 'rl' && D.sheet) { if (bkAB.peelOn !== D.sheet.id) abPeelOpen(); else if (window.pelRelayout) pelRelayout(); }
        else if (bkAB.peelOn && window.closeStickerPeel) closeStickerPeel();
    }

        window.abDesk = abDesk; window.abKindMenu = abKindMenu; window.abKindGo = abKindGo; window.abMode = abMode;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['abdesk'] = true;
