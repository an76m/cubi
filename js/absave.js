/* 말랑달콤 다이어리 - js/absave.js
   💾 스티커 정리 화면 바꾸기 · 모았다가 저장 · 되돌리기
   쓰는 부품 : abbook · basket · abfloat · ownalb · abdesk · abspace · outsheet */

    function abSplit() {
        const a = bkB.album || { bd: [], rl: [] }, placed = bkPlaced(a);
        const bo = abBackOps(); bo.forEach(o => placed.add(o.id));                // ↩ 돌려놓은 이형지북 줄은 바구니에 안 보여요 (✔ 완료 때 없어져요)
        const all = bkB.all.concat([...bkAB.backSrc.values()].filter(e => bo.some(o => o.s === e.id) && !bkB.all.some(x => x.id === e.id)));   // 바구니에 안 보이던 시트 = 돌려놓은 동안 보여요
        bkB.byId = new Map(all.map(e => [e.id, e]));
        (bkAB.relFly || []).concat(bkAB.rel).forEach(o => { if (o.tmp && o.img) bkB.byId.set(o.tmp, { id: o.tmp, th: o.img }); });   // 🤍 완료 전에 붙인 스티커 그림은 남겨요 (라벨을 바꾸면 쪽을 넘겼다 오면 안 보이던 것 · 도련 11-22)
        const H = bkHold(), bag = e => !!H && H.s.has(e.id);
        bkB.bagN = bkB.all.filter(e => bkKindOf(e) === bkB.kind && bag(e)).length;   // 🛍️ 봉투에 아직 있는 것
        bkB.list = all.filter(e => bkKindOf(e) === bkB.kind && !placed.has(e.id) && !bkOut.m.has(e.id) && !bag(e));   // 🗂️ 페이지에 꺼내 둔 종이는 바구니에 없어요 (✕ 로 치우면 돌아와요)
    }
    /* 화면 바꾸기 : bin (바구니) · album (스티커첩) · bd (바인더 펼침) · rl (이형지 펼침) · desk (정리 책상) */
    function bkView(v) {
        if (!v && bkB.sortGo && bkB.view === 'bin' && bkB.list) { bkB.sortGo = false; if (abSortOk(bkB.kind)) { abDesk(); return; } }   // 📒 스티커 정리로 왔으면 바로 정리 책상 (서랍이 비어도 · 도련 11-11)
        if (v && bkB.view === 'desk' && v !== 'desk') { if (bkAB.peelOn && window.closeStickerPeel) closeStickerPeel(); abHold(false); }   // ☁ 정리 공간을 나가면 = 한 번에 드라이브로   // 정리 책상을 나가면 띄운 종이를 닫아요 · 저장은 ✔ 완료 때만 (도련 11-15 · 그 전엔 이 기기에)
        if (v) { bkB.view = v; if (v === 'bin' || v === 'album') bkB.desk = null; if (v !== 'bd' && v !== 'rl') { bkB.free = null; abBookOff(); } }
        const wrap = bkBq('bkWrap'); if (!wrap || !bkB.album) return;
        if (bkB.view === 'album' && !abHasAlbum()) bkB.view = 'bin';               // 정리한 게 없으면 스티커첩 탭도 없어요
        const V = bkB.view || 'bin', sc = wrap.closest('.modal-content'), keep = sc ? sc.scrollTop : 0;
        { const m = bkBq('basketKindModal'); if (m) { m.classList.toggle('bk-drw', V === 'bin'); m.classList.toggle('ab-flt', V === 'bd' || V === 'rl'); } }   // 🗄️ 서랍 = 창 없이 서랍만 (도련 11-05) · 📒 🤍 펼친 책 = 창 없이 떠 있는 책 (도련 11-15)
        { const m = bkBq('basketKindModal'); if (m) { const dm = V === 'desk' && abSpace() && !abPh() && document.documentElement.classList.contains('desk-on');   // 📒 스티커정리모드 = 책상 위 (도련 11-14)
            m.classList.toggle('abs-dkmode', dm); if (dm) { if (window.dkUnderVars) dkUnderVars(); if (window.dtmShow) dtmShow('스티커 정리'); absWatch(m); } else if (window.dtmShow) dtmShow(null);
            m.classList.toggle('ab-space', V === 'desk' && abSpace()); m.classList.toggle('ab-ph', V === 'desk' && abPh()); m.classList.toggle('abs-rl', V === 'desk' && abSpace() && !!bkB.desk && bkB.desk.mode === 'rl'); } }   // abs-rl : 🪡 핀셋이 저절로 (js/elements.js pinForce)   // 🪑 💻 📲 정리하기 = 화면 전체 정리 공간 (📱 폰은 창 그대로 · 도련 10-29)
        wrap.innerHTML = '<div class="ab-body" id="abBody"></div>';             // 🗄️ 서랍 위 [서랍 · 스티커첩] 줄은 없앴어요 (도련 11-21 '스티커첩을 만드니까 서랍 위에 메뉴가 생겨요 · 안 생기게')
        if (V === 'bin') bkDraw(); else if (V === 'album') abAlbum(); else if (V === 'bd') abBinder(); else if (V === 'rl') abRel(); else if (V === 'desk') abDeskDraw();
        if (sc && !v) sc.scrollTop = keep;                                     // 고친 뒤 다시 그릴 때는 보던 자리 그대로
    }
    /* 📒 정리한 스티커가 하나라도 있나 (스티커첩 보기) */
    const abHasAlbum = () => !!bkB.album && (abMine(bkB.album.bd).some(b => Object.keys(b.p || {}).length) || abMine(bkB.album.rl).some(r => (r.it || []).length));
    const abErr = e => { console.warn(e); showMsg('⚠ 정리하지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : '')); };
    /* ✔ 이 책 완료 = abFlush (도련 11-22) : 꽂기 · 빼기 · 라벨 · 자리 옮기기 · 🤍 붙이기 = 화면에만 (AB.pend · AB.rel) → 이 책 완료 = 스티커첩 · 목록에 담아요
       · 드라이브는 정리 공간을 나갈 때 한 번에 (abHold · own.js ⏸) · ✕ = 담지 않은 것은 물어보고 버려요 (abCancel · abDiscard) */
    bkAB.pend = []; bkAB.fly = null; bkAB.flushT = 0; bkAB.rel = []; bkAB.relFly = null;   // hi : 이형지북 스티커 큰 그림 (id → 그림 · 작은 미리보기 대신 · abRelHi)
    bkAB.hi = new Map(); bkAB.hiBusy = new Set();   // rel : 🤍 이형지북에 붙인 것 (모아서 ownRelBatch)
    bkAB.back = []; bkAB.backFly = null; bkAB.backSrc = new Map();                   // back : ↩ 시트 제자리로 돌려놓은 이형지북 스티커 { id, rl, s 시트, c 칸, img } · backSrc = 칸이 모두 이형지북에 가 있어 바구니에 안 보이던 시트 (돌려놓는 동안만 보여요)
    function abQueue(fn) {
        try { fn(bkB.album); } catch (e) {}
        bkAB.pend.push(fn); bkB.sig = bkSig();
        abOkSync();
    }
    async function abFlush() {
        clearTimeout(bkAB.flushT);
        if (bkAB.fly || bkAB.relFly || bkAB.backFly || (!bkAB.pend.length && !bkAB.rel.length && !bkAB.back.length && !bkAB.loads.length) || !window.ownAlbum) return;
        abToast('담는 중', 'on');
        if (bkAB.pend.length || bkAB.loads.length) {
            const fns = bkAB.pend, lds = bkAB.loads.slice(); bkAB.pend = []; bkAB.fly = fns;
            const addLoads = a => lds.forEach(l => { const L = l.t === 'bd' ? a.bd : a.rl; if (!L.some(b => b.id === l.x.id)) L.push(abLoadBook(l.t, l.k, l.x)); });   // 📥 불러온 책 먼저 (그 책에 꽂은 것이 들어갈 자리)
            try { await ownAlbum(a => { addLoads(a); fns.forEach(fn => { try { fn(a); } catch (e) {} }); }); bkAB.fly = null; await abLoadsCommit(); }   // 불러온 책의 종류는 열려 있지 않아도 그 종류 스티커첩에 더해져요 (js/ownalb.js ownAlbum touched)
            catch (e) { bkAB.fly = null; bkAB.pend = fns.concat(bkAB.pend); abToast('', 'off'); abErr(e); bkB.sig = ''; bkRender(true); return; }   // 못 올렸으면 버리지 않고 다시 (✔ 완료를 또 누르면)
        }
        if (bkAB.back.length && window.ownRelBack) {                             // ↩ 시트 제자리로 먼저 (그 칸을 다시 떼어 붙였으면 아래에서 새로 옮겨요)
            const ops = bkAB.back; bkAB.back = []; bkAB.backFly = ops;
            try {
                const ok = await ownRelBack(ops.map(o => o.id));
                bkAB.backFly = null;
                if (ok.some(x => !x)) { showMsg('제자리로 돌려놓지 못한 스티커가 있어요.'); bkB.sig = ''; bkRender(true); }
            } catch (e) { bkAB.backFly = null; bkAB.back = ops.concat(bkAB.back); abToast('', 'off'); abErr(e); bkB.sig = ''; bkRender(true); return; }
        }
        if (bkAB.rel.length && window.ownRelBatch) {                               // 🤍 이형지북 : 여러 장을 한 번에 (목록 · 스티커첩 한 번씩)
            const ops = bkAB.rel; bkAB.rel = []; bkAB.relFly = ops;
            try {
                const ids = await ownRelBatch(ops.map(o => ({ s: o.src, k: o.k, rl: o.rl, pos: o.pos })));
                bkAB.relFly = null;
                ops.forEach(o => (bkB.album.rl || []).forEach(r => { r.it = r.it.filter(t => t.s !== o.tmp); }));   // 화면에 먼저 붙여 둔 그림은 빼요 (담긴 진짜 줄이 그 자리에 · 새로 읽는 동안 둘로 보이던 것)
                if (ids.some(x => !x)) { showMsg('이미 썼거나 자리가 없는 스티커는 붙이지 못했어요.'); bkB.sig = ''; bkRender(true); }
            } catch (e) { bkAB.relFly = null; bkAB.rel = ops.concat(bkAB.rel); abToast('', 'off'); abErr(e); bkB.sig = ''; bkRender(true); return; }
        }
        if (!bkAB.pend.length && !bkAB.rel.length && !bkAB.back.length && !bkAB.loads.length) { abToast('이 책 정리완성', 'ok'); if (window.dkDeskBooks) dkDeskBooks(true); }   // 🪑 책상 위 권 표지도 바로 (라벨 · 색 · 도련 11-22)
        else bkAB.flushT = setTimeout(abFlush, 300);
    }
    const abDirty = () => !!(bkAB.pend.length || bkAB.rel.length || bkAB.back.length || bkAB.fly || bkAB.relFly || bkAB.backFly);
    function abOkSync() { const b = document.querySelector('.abs-bar .ab-done'); if (b) b.disabled = !(abDirty() || bkAB.loads.length); }   // ✔ 이 책 완료 = 담을 게 있을 때만
    bkAB.held = false;
    function abHold(on) { if (!!on === bkAB.held || !window.driveHold) return; bkAB.held = !!on; driveHold(bkAB.held); }   // ⏸ 정리 공간에 있는 동안 드라이브 쓰기를 모아요 (js/drive.js)
    function abDiscard() {                                                    // ✕ 정리 안 하고 나가기 = 담지 않은 것 버리기 (스티커첩은 담은 모습 그대로)
        bkAB.pend = []; bkAB.rel = []; bkAB.back = []; bkAB.backSrc.clear(); abLoadsDrop();
        if (bkAB.peelOn && window.closeStickerPeel) closeStickerPeel();
        bkB.sig = ''; const pk = window.ownPeek && bkB.kind ? ownPeek(bkB.kind) : null;
        if (pk) bkB.album = bkUnbag(JSON.parse(JSON.stringify(pk.album)));
        abSplit();
        if (bkB.desk) { bkB.desk.pick = ''; bkB.desk.sheet = null; }
    }
    const abRelShow = o => {                                                  // 🤍 아직 저장 안 된 붙인 스티커를 화면에 얹어요
        const r = (bkB.album.rl || []).find(x => x.id === o.rl); if (!r || r.it.some(t => t.s === o.tmp)) return;
        bkB.byId.set(o.tmp, { id: o.tmp, th: o.img }); bkAB.hi.set(o.tmp, o.img); r.it.push(Object.assign({ s: o.tmp, pg: o.pos.pg, x: o.pos.x, y: o.pos.y, r: o.pos.r }, o.pos.w ? { w: Math.round(o.pos.w), h: Math.round(o.pos.h) } : {}));
    };
    function abReapply() {
        abLoadsShow();                                                          // 📥 완료 전에 불러온 책 먼저
        (bkAB.fly || []).concat(bkAB.pend).forEach(fn => { try { fn(bkB.album); } catch (e) {} });
        (bkAB.relFly || []).concat(bkAB.rel).forEach(abRelShow);                     // 아직 저장 안 된 이형지북 스티커도 다시 얹어요
        abBackOps().forEach(abBackHide);                                         // ↩ 제자리로 돌려놓은 것은 이형지북에서 빼요
    }
    const abBackHide = o => (bkB.album.rl || []).forEach(r => { r.it = r.it.filter(t => t.s !== o.id); });
    function abToast(t, kind) {
        let el = bkBq('abToast');
        if (!el) { el = document.createElement('div'); el.id = 'abToast'; el.className = 'ab-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
        clearTimeout(bkAB.toastT);
        if (kind === 'off') { el.classList.remove('show'); return; }
        el.innerHTML = (kind === 'on' ? '<i class="ab-spin" aria-hidden="true"></i>' : '☁ ') + bkEsc(t);   // ☁ 작은 표시 (페이지 저장처럼 조용히 · 도련 10-25)
        el.classList.toggle('ok', kind === 'ok'); el.classList.add('show');
        if (kind === 'ok') bkAB.toastT = setTimeout(() => el.classList.remove('show'), 900);
    }
    /* 화면은 바로 바꾸고(기다리지 않게) 저장은 뒤에서 · 실패하면 드라이브 모습으로 되돌아가요 */
    function abOpen(v, id) { bkB.cur = id; bkB.pg = 0; bkB.fltBack = 'album'; bkView(v); }

        window.bkView = bkView; window.abOpen = abOpen;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['absave'] = true;
