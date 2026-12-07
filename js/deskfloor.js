/* 말랑달콤 다이어리 - js/deskfloor.js
   🪵 서랍을 열면 바닥 · 닫으면 꺼낸 것이 책상 위에 놓여 있어요 (도련 12-07 '서랍에서 꺼내서 책상 위에 놓은 느낌' · 💻 📲 책상 · 📱 은 그대로)
   - 서랍이 열려 있는 동안 (js/deskdrawer.js DKD.cur) = 다이어리를 펼쳤을 때처럼 책상이 걷히고 바탕(책상판 · 장패드 · 배경지)이 깔려요 (html.dk-floor · css/style.css)
     → 서랍에서 꺼낸 🏷️ 스티커 종이 (.dsk · js/basket.js) = 바닥에 놓여요 (위에서 본 모습 그대로)
   - 🪄 꺼낸 순간 책상 위(바닥 뒤 · 안 보여요)에도 같은 종이를 미리 눕혀 놓아요 (.dk-ly · #deskStage 안 · 도련 12-07 '서랍이 닫힐 때 작아지는 연출은 별로')
     · 크기 = 진짜 mm (다이어리처럼 책상 1mm = MK.MMPX × MK.DESK_K · 씰 · 조각 · 모조지 · 속지 = A6 폭 105mm · 떡메 · 메모지 = 상품 크기 · 마테 롤 40mm)
     · ✏️ 문구 (.dkw-fl · js/deskgd.js) 도 같아요 (문구 그림 px = 페이지 크기 · 1mm = MK.STK_MM)
     · 자리 = 바닥 자리를 책상 가운데 앞 띠에 그대로 줄여서 (LY_X · LY_Y · 방 그림 px · 도련 12-07 '가운데로 내려와야 안정감')
     · 서랍이 닫히면 = 바닥 것은 스르르 사라지고 (책상이 돌아오는 것과 같은 .45초) 책상 위에 미리 놓인 것이 보여요
     · 책상 위 것 = 책상에 붙어서 그 띠 안에서만 끌어 옮겨요 (다이어리가 뜨지 않아요 · 도련 12-07) · 놓으면 바닥 자리도 같이
   - 바닥 빈 곳 톡 = 서랍이 닫혀요 · 바닥일 때는 오른쪽 위 메뉴가 안 보여요 (도련 12-07) · 🎀 마테 정리함은 빼요 · 📔 📒 책은 원래 책상 위에 누워요 (js/deskvol.js)
   - 저장하지 않아요 (메모리에만 · 도련 12-07) · 마음에 안 들면 이 파일과 css 'dk-floor · dk-lay · dk-ly' 만 빼면 예전 그대로 */
(function () {
    const H = document.documentElement;
    const LY_X = [330, 1590], LY_Y = [890, 1000];                              // 🪄 책상 위 띠 = 놓이는 곳 · 옮길 수 있는 곳 (방 그림 px · 1920 × 1080 · 가운데 · 바닥 끝 · 다이어리 처음 자리 976)
    const desk = () => typeof UI !== 'undefined' && UI.desk() && H.classList.contains('desk-on');
    function dkFloorSync() {
        const on = desk() && !!(window.dkDrawerCur && dkDrawerCur()) && !H.classList.contains('desk-show');
        if (on && !H.classList.contains('dk-floor') && window.dsUnderPaint) dsUnderPaint();   // 바탕 = 다이어리 바탕과 같은 것 (js/deskskin.js)
        H.classList.toggle('dk-floor', on);
        layNow();
    }
    window.dkFloorSync = dkFloorSync;
    const layOk = () => desk() && !['dk-bgon', 'dk-floor', 'dk-bgrev', 'desk-edit'].some(c => H.classList.contains(c));
    function layNow() {
        const on = layOk(), was = H.classList.contains('dk-lay');
        if (on && !was) lySync();                                               // 🪄 닫히는 순간 책상 위 종이가 이미 그 자리에
        H.classList.toggle('dk-lay', on);
        if (on && !was) setTimeout(dkLaySettle, 60);
    }
    /* 🪄 책상 위 물건 (바닥 것 하나마다 하나 · 🏷️ 스티커 종이 .dsk · ✏️ 문구 .dkw-fl) */
    const mmW = e => { const m = e && e.x && Array.isArray(e.x.mm) ? +e.x.mm[0] : 0; return e && (e.k === 'tk' || e.k === 'memo') && m > 0 ? m : e && e.k === 'tape' ? 40 : 105; };
    const FM = [.12, .22];                                                      // 바닥 쪽 여백 (화면 끝은 책상 띠 끝 · 바닥에 다시 펼치면 화면 안에 보여요)
    const cl = t => Math.max(0, Math.min(1, t));
    const toDesk = (sx, sy) => [LY_X[0] + (LY_X[1] - LY_X[0]) * cl((sx / innerWidth - FM[0]) / (1 - 2 * FM[0])), LY_Y[0] + (LY_Y[1] - LY_Y[0]) * cl((sy / innerHeight - FM[1]) / (1 - 2 * FM[1]))];   // 바닥(화면) → 책상 (방 그림 px · 바닥 끝)
    const toFloor = (x, y) => [(FM[0] + cl((x - LY_X[0]) / (LY_X[1] - LY_X[0])) * (1 - 2 * FM[0])) * innerWidth, (FM[1] + cl((y - LY_Y[0]) / (LY_Y[1] - LY_Y[0])) * (1 - 2 * FM[1])) * innerHeight];   // 책상 → 바닥 (책상에서 옮기면 바닥 자리도 같이)
    function floorAll() {                                                      // [열쇠, 바닥 것, 그림, 진짜 크기 폭 (책상 px), 바닥 가운데]
        const f = MK.MMPX * MK.DESK_K, out = [];
        document.querySelectorAll('#dskLayer .dsk').forEach(d => {
            const card = d.querySelector('.bk-sh'); if (!card) return;
            const r = d.getBoundingClientRect();
            out.push(['s:' + d.dataset.id, d, card, mmW(window.dsEntryOf && dsEntryOf(d.dataset.id)) * f, d.style.left ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 2]]);
        });
        document.querySelectorAll('.dkw-fl').forEach(el => {                     // ✏️ 문구 그림 px = 페이지 크기 (스티커 그림과 같은 1mm = MK.STK_MM)
            const i = el.querySelector(':scope > i'); if (!i) return;
            out.push(['g:' + el.dataset.id, el, i, (parseFloat(i.style.width) || 40) / MK.STK_MM * f, [parseFloat(el.style.left) || innerWidth / 2, parseFloat(el.style.top) || innerHeight / 2]]);
        });
        return out;
    }
    function lySync() {
        const st = document.getElementById('deskStage'); if (!st) return;
        const L = desk() ? floorAll() : [], keys = new Set(L.map(x => x[0]));
        st.querySelectorAll(':scope > .dk-ly').forEach(c => { if (!keys.has(c.dataset.k)) c.remove(); });
        const lk = MK.deskLk();
        L.forEach(([key, el, art, w, at], i) => {
            let c = st.querySelector(`:scope > .dk-ly[data-k="${CSS.escape(key)}"]`);
            const sig = art.outerHTML.length + ':' + art.className;
            if (!c) { c = document.createElement('div'); c.className = 'dk-ly' + (key[0] === 'g' ? ' gd' : ''); c.dataset.k = key; c.innerHTML = '<i></i>'; c.style.zIndex = 8800 + i; st.appendChild(c); }
            if (c.dataset.sig !== sig) { const k = art.cloneNode(true); if (key[0] === 's') k.removeAttribute('style'); else Object.assign(k.style, { translate: 'none', animation: 'none', position: 'absolute', left: '0', top: '0' }); c.firstChild.replaceChildren(k); c.dataset.sig = sig; }
            if (c.classList.contains('drag')) return;                             // 옮기는 중 = 손가락 따라
            const cw = art.offsetWidth || parseFloat(art.style.width) || 200, ch = art.offsetHeight || parseFloat(art.style.height) || 280, h = w * ch / cw, [x, y] = toDesk(at[0], at[1]);
            Object.assign(c.style, { left: Math.round(x - w / 2) + 'px', top: Math.round(y - h) + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px' });
            c.firstChild.style.cssText = `width:${cw}px;height:${ch}px;transform:perspective(${Math.round(900 * lk)}px) rotateX(var(--dk-tilt, 55deg)) scale(${(w / cw).toFixed(4)})`;
        });
    }
    setInterval(() => { if (desk() && (document.querySelector('#dskLayer .dsk, .dkw-fl') || document.querySelector('#deskStage > .dk-ly'))) lySync(); }, 400);
    /* ✋ 책상 위 물건 = 책상에 붙어서 책상 띠 안에서만 옮겨요 (도련 12-07 '다이어리가 뜨지 않게') · 놓으면 바닥 자리도 같이 (서랍을 다시 열면 그 자리) */
    let LZ = 9000;
    document.addEventListener('pointerdown', e => {
        const c = e.target.closest && e.target.closest('#deskStage > .dk-ly'); if (!c || e.button > 0 || !H.classList.contains('dk-lay')) return;
        e.preventDefault(); e.stopPropagation();
        const st = document.getElementById('deskStage'), k = st.getBoundingClientRect().height / 1080 || 1, l0 = parseFloat(c.style.left), t0 = parseFloat(c.style.top), w = parseFloat(c.style.width), h = parseFloat(c.style.height), x0 = e.clientX, y0 = e.clientY;
        c.classList.add('drag'); c.style.zIndex = ++LZ;
        const pos = ev => [Math.max(LY_X[0], Math.min(LY_X[1], l0 + w / 2 + (ev.clientX - x0) / k)), Math.max(LY_Y[0], Math.min(LY_Y[1], t0 + h + (ev.clientY - y0) / k))];
        const mv = ev => { if (ev.pointerId !== e.pointerId) return; const [cx, by] = pos(ev); c.style.left = Math.round(cx - w / 2) + 'px'; c.style.top = Math.round(by - h) + 'px'; };
        const up = ev => {
            if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
            const [cx, by] = pos(ev), [sx, sy] = toFloor(cx, by), key = c.dataset.k, id = key.slice(2);
            if (key[0] === 's') { if (window.dsMoveId) dsMoveId(id, sx, sy); }
            else { const el = [...document.querySelectorAll('.dkw-fl')].find(x => x.dataset.id === id); if (el) { el.style.left = sx + 'px'; el.style.top = sy + 'px'; } }
            c.classList.remove('drag');
        };
        addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
    function dkLaySettle() { lySync(); }
    window.dkLaySettle = dkLaySettle;
    /* 👆 바닥 빈 곳 톡 = 서랍이 닫혀요 (도련 12-07 '서랍을 닫을 수가 없어') · 창 · 꺼낸 것 · 떼는 화면 · 손에 든 문구가 있으면 그대로 */
    const FLOOR_KEEP = '.modal, .dsk, .dkw-fl, .dkw-strip, .dkw-room, #dkwTray, #dkwCup, #dbkTray, #customAlertModal, .desk-top-r, .dk-bag, button, input, a';
    const flAway = () => document.body.classList.contains('dkw-follow') || !!document.querySelector('#pelRoom.show, #pcbRoom.show, #pmRoom.show, #tkRoom.show, #spkRoom.show') || (() => { try { return !!(window.stkAway && stkAway()); } catch (e) { return false; } })();
    let fd = null;
    addEventListener('pointerdown', e => { fd = H.classList.contains('dk-floor') && e.button <= 0 && !(e.target.closest && e.target.closest(FLOOR_KEEP)) && !flAway() ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; }, true);
    addEventListener('pointerup', e => {
        const d = fd; fd = null; if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
        if (H.classList.contains('dk-floor') && !flAway() && window.dkDrawerShut) dkDrawerShut(true);
    }, true);
    new MutationObserver(layNow).observe(H, { attributes: true, attributeFilter: ['class'] });   // 다이어리 뜨고 앉기 · 꾸미기 · 화면 모드
    addEventListener('resize', () => setTimeout(dkLaySettle, 120));
})();
