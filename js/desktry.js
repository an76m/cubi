/* 말랑달콤 다이어리 - js/desktry.js
   🏪 적용해보기 = 상점에서 받기 전에, 빈 책상에 상품을 놓고 진짜 그대로 써 봐요 (도련 2027-01-02 '시스템은 하나')
   쓰는 부품 : deskitem · deskskin · app · desk · deskedit · deskfly · deskown
   - 이 파일이 하는 일 = 바꿔 끼우기뿐 : 내 책상을 잠깐 떼어 두고 빈 책상이 그 자리 · 이름(#deskStage) · 상태(DK) · 설정(prefGet)을 넘겨받아요 → 책상 코드는 어느 책상인지 모른 채 그대로 움직여요
   - 상품이 어떻게 움직이는지는 여기에 쓰지 않아요 (톡 · 끌기 · 걸기 · 열기 = 진짜 코드) → 진짜를 만들거나 고치면 여기는 저절로 같아요
   - 여기에 적는 것 = 아래 SET 표의 배치 (같이 놓을 것) · 안내 글뿐 · 없어도 돼요
   - 저장 없음 = shopTry (js/util.js) · 닫으면 빈 책상째 버리고 내 책상을 도로 끼워요 */
(function () {
    'use strict';
    const H = document.documentElement, ID = 'try-', BOOK = 'mytry', FOLD = 'dktry';   // 써 볼 다이어리 한 권 (js/drvload.js 가 이 이름은 드라이브에서 안 찾아요)
    let R = null;                                                              // 떼어 둔 내 책상 (null = 지금이 내 책상)

    /* 배치 · 안내 (종류마다) : tip 안내 한 줄 · by 같이 놓을 소품 종류 · book 같이 놓을 다이어리 (크게 떠 있는 채로 시작) · edit 처음부터 책상 꾸미기로 · open 처음에 한 번 톡 · own 미리 넣어 둘 것 */
    const SET = {
        peg: { tip: '📷 사진을 끌어 전구줄에 걸어 보세요', by: 'lights', edit: 1 },
        app: { tip: '💿 앱 카드를 컴퓨터에 끌어다 놓으면 설치돼요', by: 'computer' },
        computer: { tip: '💻 앱 카드를 설치하면 만들 수 있어요', open: 1 },
        labeler: { tip: '✨ 기계를 톡 해서 만들어 보세요 (저장은 안 돼요)', open: 1 },
        digicam: { tip: '✨ 기계를 톡 해서 만들어 보세요 (저장은 안 돼요)', open: 1 },
        printer: { tip: '✨ 기계를 톡 해서 써 보세요 (저장은 안 돼요)', open: 1 },
        phone: { tip: '📞 폰을 톡 해서 펼쳐 보세요' },
        deskcal: { tip: '📅 톡 하면 내 달력으로 가요' },
        lamp: { tip: '💡 톡 하면 켜고 꺼요 · 왼쪽 아래 전원 단추로 방 불도 꺼 보세요' },
        candle: { tip: '🕯️ 왼쪽 아래 전원 단추로 방 불을 끄면 더 잘 보여요' },
        lights: { tip: '💡 전구를 건드리거나 줄을 톡 해 보세요 · 방 불은 왼쪽 아래 전원 단추' },
        clock: { tip: '⏰ 알람을 맞추면 그 시각에 울려요' },
        어항: { tip: '🐠 톡 해서 밥을 주고 돌봐 보세요', own: o => { if (window.aqSample) aqSample(o); } },
        keyring: { tip: '🔑 키링을 잡고 깜박이는 동그라미 둘을 겹쳐서 놓아 보세요', book: '바인더' },
        pin: { tip: '📌 뱃지를 끌어다 바인더에 달아 보세요', book: '바인더' },
        patch: { tip: '🧵 와펜을 끌어다 바인더에 달아 보세요', book: '바인더' },
        band: { tip: '🎗️ 옆에 있는 밴드를 끌어 노트에 채워 보세요', book: '노트' }
    };
    const tipOf = c => (SET[c.kind] || {}).tip || (c.view ? '🧊 톡 해서 크게 보세요' : c.hold === 'tape' ? '🎀 꽂힌 테이프는 톡, 빈 칸도 톡 해 보세요' : (c.slots || []).length ? '🗄 서랍을 톡 하거나 끌어서 열어 보세요' : c.flat ? '🍭 책상 가운데 아래에 늘 깔려 있어요' : '');

    /* 써 볼 다이어리 = 상점에 있는 것 중 하나 (A6 먼저) · 바인더 = 천 · 가죽 커버 (뱃지 · 와펜도 달 수 있게) */
    function bookLine(k) {
        const L = DY_TYPES.filter(p => p.k === k && !p.off && (k === '노트' || (ckBnd(p.id) && !ckBnd(p.id).tr))), p = L.find(x => x.mm === '105×148') || L[0];
        return p ? dmkOf(p, BOOK) : null;
    }
    const q = id => document.getElementById(id), put = (k, v) => SHOP_TRY.mem.set('p:' + k, v), SHELF = ['shelfKindModal', 'shelfCornerModal'];
    const place = (c, x) => Object.assign({ u: ID + c.id, id: c.id, at: 'desk', g: 1, x: x == null ? c.x : x, y: c.y }, c.fl ? { fl: 1 } : {});
    function items(c, S) {                                                     // 놓을 소품들 (써 볼 것 + 같이 놓을 것)
        if (!c) return [];
        const b = S.by && DESK_ITEMS.find(o => o.kind === S.by && !o.off), me = place(c);
        if (S.book) Object.assign(me, { x: Math.round(DESK_W / 2 + 330), y: Math.round(Math.max(DESK_EDGE.back + 20, 976) - c.h) });   // 다이어리 옆
        else if (b && S.by === 'lights') Object.assign(me, { x: Math.max(40, b.x + 120), y: Math.min(520, b.y + 260) });   // 줄에서 조금 떨어진 곳
        else if (b) me.x = Math.round(b.x + b.w + 40 + c.w < DESK_W ? b.x + b.w + 40 : Math.max(20, b.x - c.w - 40));
        return (b ? [place(b)] : []).concat(me);
    }
    /* 바뀐 책상 · 다이어리를 화면에 다시 */
    function draw(book) {
        dsPaint(); deskItemsRender();
        if (book) { refreshLayout(); dkSync(true); dyPaint(); dkDeskBooks(); }
    }
    function bar(c, u) {                                                       // 안내 한 줄 + ✕ (단추 = 진짜 꾸미기 창 · 책상 꾸미기를 불러요)
        const t = c ? tipOf(c) : '', acc = c && window.accKind && accKind(c.id), b = document.createElement('div'); b.id = 'dkTry'; b.className = 'dk-try';
        const B = c && !acc ? (dcTabs(u).length ? `<button type="button" onclick="dcOpen('${u}')">🎨 꾸미기</button>` : '') + (c.flat ? '' : '<button type="button" onclick="deskEditOpen()">🛠 옮기기</button>') : '';
        if (t || B) b.innerHTML = `<div class="dk-try-tip">${t ? `<span>${t}</span>` : ''}${B ? `<div>${B}</div>` : ''}</div>`;
        const x = document.createElement('button'); x.type = 'button'; x.id = 'dkTryX'; x.className = 'try-x dk-try-x'; x.textContent = '✕'; x.setAttribute('aria-label', '닫기'); x.onclick = deskTrialEnd;
        document.body.append(b, x);
    }

    function start(c, skin, S, book) {
        const st = q('deskStage'); if (!st || R) return;
        /* 1) 내 책상 떼어 두기 */
        R = { st, DK: Object.assign({}, DK), ds: [DS.edit, DS.gone], edit: H.classList.contains('desk-edit'), date: spotCopy(currentDate), dark: !!(window.rdOn && rdOn()), on: H.classList.contains('desk-on'), win: SHELF.map(id => q(id)).filter(m => m && m.style.display && m.style.display !== 'none').map(m => [m, m.style.display]) };
        if (R.dark) rdSet(false);
        R.win.forEach(([m]) => { m.style.display = 'none'; });
        const ns = document.createElement('div'); ns.id = 'deskStage'; ns.className = 'desk-stage'; ns.innerHTML = deskStageIn(); st.replaceWith(ns);
        Object.keys(DK).forEach(k => delete DK[k]); Object.assign(DK, dkFresh(), { bare: 1 });   // bare = 넣을 것이 없는 책상 (js/deskdrawer.js)
        DS.edit = null; DS.gone = [];
        H.classList.remove('desk-edit'); H.classList.add('dk-trial', 'desk-on'); H.classList.toggle('dk-trial-up', !!book);
        /* 2) 빈 책상의 설정 (메모리에만) */
        shopTry('desk', true); SHOP_TRY.desk = true;
        put(DS_KEY, skin ? { [skin.k]: 'try' } : {}); put(DSO_KEY, skin ? [{ u: 'try', id: skin.id, start: 1 }] : []);
        put(DYO_KEY, book ? [book] : []); if (book) { put(DY_KEY, BOOK); put(DK_KEY, { [BOOK]: FOLD }); }
        const L = items(c, S); DK.items = L; dkItemsPut(L); dkLoad();
        if (S.own) { S.own(dkItem(ID + c.id)); dkSave(); }
        if (c && c.hold === 'tape') tapes(c);
        /* 3) 그리기 */
        if (book) curSet(dkAt(1));
        draw(book); if (c) bar(c, ID + c.id); else bar(null);
        if (book) { deskOpenDiary(); q('diaryWrapper').getAnimations().forEach(a => a.finish()); return; }   // 📔 떠오르는 연출 없이 처음부터 떠 있어요 (옆에 나오는 것 = js/dyacc.js · js/dykey.js)
        const me = R; setTimeout(() => {                                       // ✨ 처음 한 번 열어 둬요 (누르면 되는 것을 대신 눌러 줄 뿐이에요)
            if (R !== me || !c) return; const u = ID + c.id, el = dkElOf(u); if (!el) return;
            if (S.edit) { deskEditOpen(); return; }
            if (S.open && !c.p3) { const r = el.getBoundingClientRect(); dkItemTap(el, r.left + r.width / 2, r.top + r.height / 2); return; }
            if (dcTabs(u).length) { const r = el.getBoundingClientRect(); H.classList.toggle('dk-trial-l', r.left + r.width / 2 > innerWidth / 2); dcOpen(u); }   // 창은 소품 반대쪽에
        }, 350);
    }
    /* 🎀 마테 정리함 = 상점 테이프를 꽂아 둬요 (마지막 두 칸은 비워서 꽂아 볼 수 있게) */
    async function tapes(c) {
        const me = R, n = (c.slots || []).length || 10; let L = [];
        try { const C = window.sbShelf ? await sbShelf('tape') : []; L = await Promise.all(C.slice(0, n).map(x => x.take().catch(() => null))); } catch (e) { console.warn('🎀 적용해보기', e); }
        L = L.filter(x => x && x.th && x.q0); if (R !== me || !me || !L.length) return;
        SHOP_TRY.own = { tape: Array.from({ length: n }, (_, i) => Object.assign({}, L[i % L.length], { id: 'try-tape-' + i, q: L[i % L.length].q0, n: 1, u: [], x: {} })) };
        put('diary_desk_tape', { [ID + c.id]: SHOP_TRY.own.tape.map((e, i) => i < Math.max(1, n - 2) ? e.id : null) });
        dktApi.reload();
    }

    /* 🏪 여는 곳 = js/shopget.js shZoom · id = 소품 · 벽지 · 책상판 상품 → 열었으면 true (아니면 상점이 크게 보기로) */
    window.deskTrial = id => {
        const c = dkCat(id), skin = c ? null : dsCat(id), S = (c && SET[c.kind]) || {}, book = S.book ? bookLine(S.book) : null;
        if (!(c || skin) || !q('deskStage') || (S.book && !book) || (!UI.desk() && !book)) return false;   // 📱 책상이 없는 폰 = 악세사리만
        deskTrialEnd();
        const go = async () => { while (giftBusy) await waitMs(120); try { start(c, skin, S, book); } catch (e) { console.warn('🏪 적용해보기', e); deskTrialEnd(); } };   // 🎁 처음 선물을 정하는 중이면 끝난 뒤에
        if (H.classList.contains('desk-show') && UI.desk()) { deskTopGo(go); return true; }   // 떠 있는 다이어리 = 먼저 저장하고 내려놓아요
        if (isCoverOpen) { Promise.resolve(saveData(false)).catch(() => {}).then(() => { dkFoldShut(); go(); }); return true; }
        go(); return true;
    };
    window.deskTrialEnd = () => {
        if (!R) return; const B = R;
        /* 1) 빈 책상에서 열린 것 모두 닫기 */
        ['dkDrawerShut', 'dcRingStop', 'closeLabeler', 'closeDigicam', 'closeStickerPrinter', 'closeTablet', 'fpHide', 'dvClose', 'deskReset'].forEach(f => { try { if (window[f]) window[f](); } catch (e) { console.warn('🏪 ' + f, e); } });
        if (H.classList.contains('desk-show')) { const w = q('diaryWrapper'); if (window.dkCvOut) dkCvOut(); dkFoldShut(); w.getAnimations().forEach(a => { a.onfinish = a.oncancel = null; a.cancel(); }); w.style.transformOrigin = ''; deskAnim = false; H.classList.remove('desk-show', 'dk-bgon', 'dk-landing', 'dk-bgrev'); if (window.accSync) accSync(); }
        ['dkTry', 'dkTryX'].forEach(id => { const e = q(id); if (e) e.remove(); });
        /* 2) 내 책상 도로 끼우기 */
        R = null; const now = q('deskStage'); if (now) now.replaceWith(B.st);
        Object.keys(DK).forEach(k => delete DK[k]); Object.assign(DK, B.DK); [DS.edit, DS.gone] = B.ds;
        SHOP_TRY.desk = false; SHOP_TRY.own = null; shopTry('desk', false);
        H.classList.remove('dk-trial', 'dk-trial-l', 'dk-trial-up'); H.classList.toggle('desk-edit', B.edit); H.classList.toggle('desk-on', B.on);
        if (DK.filing) { DK.filing = false; if (!DK.edit) dkSave(); }            // 그사이 파일이 만들어진 소품 번호
        dkBuild(); curSet(B.date); if (window.dktApi) dktApi.reload();
        draw(true); deskModeRender(); if (DK.edit) { deskSelect(null); deskEditPaint(); }
        if (window.rdSet && rdOn() !== B.dark) rdSet(B.dark); if (window.fpSync) fpSync();
        B.win.forEach(([m, d]) => { m.style.display = d; });
    };
    window.deskTryOn = () => !!R;
    window.deskReal = () => R ? R.DK : DK;                                      // 늘 내 책상 (가진 것을 셀 때 · js/mine.js)
    window.dkTrialNoSave = () => { if (!R) return false; if (window.showMsg) showMsg('🏪 적용해보기에서는 저장되지 않아요'); return true; };   // 🏷️📷🖨️ 기계가 만든 것 = 만들어 보기만
    document.addEventListener('keydown', e => {                                 // Esc = 지금 하던 것부터 하나씩
        if (!R || e.key !== 'Escape' || [...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex' && m.id !== 'deskBoxModal')) return;
        if (document.querySelector('.dv') || document.body.classList.contains('cal-on')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (H.classList.contains('desk-show') && !H.classList.contains('dk-trial-up')) dkModeExit(); else if (DK.edit) deskEditEnd(false); else deskTrialEnd();
    }, true);
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['desktry'] = true;
