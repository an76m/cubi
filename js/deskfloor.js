/* 말랑달콤 다이어리 - js/deskfloor.js
   🪵 서랍을 열면 바닥 · 닫으면 꺼낸 것이 책상 위에 놓여 있어요 (도련 12-07 '서랍에서 꺼내서 책상 위에 놓은 느낌' · 💻 📲 책상 · 📱 은 그대로)
   - 서랍이 열려 있는 동안 (js/deskdrawer.js DKD.cur) = 다이어리를 펼쳤을 때처럼 책상이 걷히고 바탕(책상판 · 장패드 · 배경지)이 깔려요 (html.dk-floor · css/style.css)
     → 서랍에서 꺼낸 🏷️ 스티커 종이 (.dsk · js/basket.js) = 바닥에 놓여요 (위에서 본 모습 그대로)
   - 🪄 꺼낸 순간 책상 위(바닥 뒤 · 안 보여요)에도 같은 종이를 미리 눕혀 놓아요 (.dk-ly · #deskStage 안 · 도련 12-07 '서랍이 닫힐 때 작아지는 연출은 별로')
     · 크기 = 진짜 mm (다이어리처럼 책상 1mm = MK.MMPX × MK.DESK_K · 씰 · 조각 · 모조지 · 속지 = A6 폭 105mm · 떡메 · 메모지 = 상품 크기 · 마테 롤 40mm)
     · 자리 = 바닥 자리를 책상 가운데 앞 띠에 그대로 줄여서 (가로 460 ~ 1460 · 바닥 끝 905 ~ 1005 · 방 그림 px · 도련 12-07 '가운데로 내려와야 안정감')
     · 서랍이 닫히면 = 바닥 종이는 스르르 사라지고 (책상이 돌아오는 것과 같은 .45초) 책상 위에 미리 놓인 종이가 보여요 · 책상 위 종이 톡 = 다이어리가 떠올라요 (바닥 종이로 다시 써요)
   - ✏️ 문구 (.dkw-fl · js/deskgd.js) = 책상이 보이면 눕혀요 (mm 정보가 없어서 예전 방식 · 벽 쪽이면 책상 띠로 내려와요)
   - 바닥 빈 곳 톡 = 서랍이 닫혀요 · 바닥일 때는 오른쪽 위 메뉴가 안 보여요 (도련 12-07) · 🎀 마테 정리함은 빼요 · 📔 📒 책은 원래 책상 위에 누워요 (js/deskvol.js)
   - 저장하지 않아요 (메모리에만 · 도련 12-07) · 마음에 안 들면 이 파일과 css 'dk-floor · dk-lay · dk-ly' 만 빼면 예전 그대로 */
(function () {
    const H = document.documentElement;
    const LY_X = [460, 1460], LY_Y = [905, 1005];                              // 🪄 책상 위에 눕는 띠 (방 그림 px · 1920 × 1080 · 다이어리 처음 자리 976)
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
    /* 🪄 책상 위 종이 (바닥 종이 하나마다 하나) */
    const mmW = e => { const m = e && e.x && Array.isArray(e.x.mm) ? +e.x.mm[0] : 0; return e && (e.k === 'tk' || e.k === 'memo') && m > 0 ? m : e && e.k === 'tape' ? 40 : 105; };
    function lySync() {
        const st = document.getElementById('deskStage'); if (!st) return;
        const L = desk() ? [...document.querySelectorAll('#dskLayer .dsk')] : [], ids = new Set(L.map(d => d.dataset.id));
        st.querySelectorAll(':scope > .dk-ly').forEach(c => { if (!ids.has(c.dataset.id)) c.remove(); });
        if (!L.length) return;
        const f = MK.MMPX * MK.DESK_K, lk = MK.deskLk();
        L.forEach((d, i) => {
            const card = d.querySelector('.bk-sh'); if (!card) return;
            let c = st.querySelector(`:scope > .dk-ly[data-id="${CSS.escape(d.dataset.id)}"]`);
            const sig = card.outerHTML.length + ':' + card.className;
            if (!c) { c = document.createElement('div'); c.className = 'dk-ly'; c.dataset.id = d.dataset.id; c.innerHTML = '<i></i>'; st.appendChild(c); }
            if (c.dataset.sig !== sig) { const k = card.cloneNode(true); k.removeAttribute('style'); c.firstChild.replaceChildren(k); c.dataset.sig = sig; }
            const cw = card.offsetWidth || 200, ch = card.offsetHeight || 280, w = mmW(window.dsEntryOf && dsEntryOf(d.dataset.id)) * f, h = w * ch / cw;
            const r = d.getBoundingClientRect(), cx = d.style.left ? r.left + r.width / 2 : innerWidth / 2, cy = d.style.top ? r.top + r.height / 2 : innerHeight / 2;
            const x = LY_X[0] + (LY_X[1] - LY_X[0]) * Math.max(0, Math.min(1, cx / innerWidth)), y = LY_Y[0] + (LY_Y[1] - LY_Y[0]) * Math.max(0, Math.min(1, cy / innerHeight));
            Object.assign(c.style, { left: Math.round(x - w / 2) + 'px', top: Math.round(y - h) + 'px', width: Math.round(w) + 'px', height: Math.round(h) + 'px', zIndex: 8800 + i });
            c.firstChild.style.cssText = `width:${cw}px;height:${ch}px;transform:perspective(${Math.round(900 * lk)}px) rotateX(var(--dk-tilt, 55deg)) scale(${(w / cw).toFixed(4)})`;
        });
    }
    setInterval(() => { if (desk() && (document.querySelector('#dskLayer .dsk') || document.querySelector('#deskStage > .dk-ly'))) lySync(); }, 400);
    document.addEventListener('pointerdown', e => {                             // 책상 위 종이 톡 = 다이어리가 떠올라요 (바닥에 놓인 종이로 다시 써요)
        const c = e.target.closest && e.target.closest('#deskStage > .dk-ly'); if (!c || e.button > 0 || !H.classList.contains('dk-lay')) return;
        e.preventDefault(); e.stopPropagation(); if (window.deskOpenDiary) deskOpenDiary();
    }, true);
    /* 🪵 책상 띠 (화면 px) · 문구가 벽 쪽 · 화면 아래로 나가 있으면 책상 띠로 (가로 자리는 그대로) */
    function band() {
        const st = document.getElementById('deskStage'), r = st && st.getBoundingClientRect(); if (!r || !r.height) return null;
        const k = r.height / 1080; return [r.top + (LY_Y[0] - 40) * k, Math.min(innerHeight - 30, r.top + LY_Y[1] * k)];
    }
    function dkLaySettle() {
        lySync();
        if (!H.classList.contains('dk-lay')) return;
        const b = band(); if (!b) return;
        let n = 0;
        const fit = y => y < b[0] ? b[0] + 14 * (n++ % 6) : y > b[1] ? b[1] - 14 * (n++ % 6) : null;
        document.querySelectorAll('.dkw-fl:not(.lift):not(.sel)').forEach(el => {
            const y = fit(parseFloat(el.style.top) || 0); if (y == null) return;
            el.classList.add('dk-settle'); el.style.top = y + 'px'; setTimeout(() => el.classList.remove('dk-settle'), 420);
        });
    }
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
    addEventListener('pointerup', () => { if (H.classList.contains('dk-lay')) setTimeout(dkLaySettle, 80); }, true);   // 책상에서 옮겨 놓으면 (벽에 놓으면 책상 띠로)
    addEventListener('resize', () => setTimeout(dkLaySettle, 120));
})();
