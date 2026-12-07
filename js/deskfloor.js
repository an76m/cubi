/* 말랑달콤 다이어리 - js/deskfloor.js
   🪵 서랍을 열면 바닥 · 닫으면 책상 위에 누워요 (도련 12-07 '서랍에서 꺼내서 책상 위에 놓은 느낌' · 💻 📲 책상 · 📱 은 그대로)
   - 서랍이 열려 있는 동안 (js/deskdrawer.js DKD.cur) = 다이어리를 펼쳤을 때처럼 책상이 걷히고 바탕(책상판 · 장패드 · 배경지)이 깔려요 (html.dk-floor · css/style.css)
     → 서랍에서 꺼낸 🏷️ 스티커 종이 (.dsk · js/basket.js) · ✏️ 문구 (.dkw-fl · js/deskgd.js) = 바닥에 놓여요 (위에서 본 모습 그대로)
   - 책상이 보이면 (서랍 · 다이어리 모두 닫힘 = html.dk-lay) = 꺼낸 것들이 책상 위에 누워요 (다이어리처럼 MK.DESK_TILT 로 눕히고 작게 · 떠 있는 흔들림 없음)
     · 벽 쪽(책상판보다 위)에 있으면 책상판 위로 스르르 내려와요 (dkLaySettle) · 집어 들면(끌기 · 마우스에 붙음) = 잠깐 일어나요
   - 🎀 마테 정리함은 빼요 (꽂혀 있는 게 자연스러워요 · 도련 12-07) · 📔 📒 책은 원래 책상 위에 누워요 (js/deskvol.js)
   - 바닥 빈 곳 톡 = 서랍이 닫혀요 · 바닥일 때는 오른쪽 위 메뉴가 안 보여요 (도련 12-07)
   - 저장하지 않아요 (메모리에만 · 도련 12-07 '저장할 필요 없어') · 마음에 안 들면 이 파일과 css 'dk-floor · dk-lay' 만 빼면 예전 그대로 */
(function () {
    const H = document.documentElement;
    const BAND = [800, 1040];                                                  // 🪵 책상판 위 (방 그림 px · 1920 × 1080 · 책상 위 다이어리 자리 976 · 세운 책 870)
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
        H.classList.toggle('dk-lay', on);
        if (on && !was) setTimeout(dkLaySettle, 60);
    }
    /* 🪵 책상판 띠 (화면 px) */
    function band() {
        const st = document.getElementById('deskStage'), r = st && st.getBoundingClientRect(); if (!r || !r.height) return null;
        const k = r.height / 1080; return [r.top + BAND[0] * k, Math.min(innerHeight - 30, r.top + BAND[1] * k)];
    }
    /* 벽 쪽 · 화면 아래로 나간 것 = 책상판 위로 (가로 자리는 그대로 · 차례대로 조금씩 비켜서) */
    function dkLaySettle() {
        if (!H.classList.contains('dk-lay')) return;
        const b = band(); if (!b) return;
        let n = 0;
        const fit = y => y < b[0] ? b[0] + 14 * (n++ % 6) : y > b[1] ? b[1] - 14 * (n++ % 6) : null;
        document.querySelectorAll('#dskLayer .dsk:not(.lift):not(.act)').forEach(el => {
            const r = el.getBoundingClientRect(), y = fit(r.top + r.height / 2); if (y == null || !window.dsMoveId) return;
            el.classList.add('dk-settle'); dsMoveId(el.dataset.id, r.left + r.width / 2, y); setTimeout(() => el.classList.remove('dk-settle'), 420);
        });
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
    addEventListener('pointerup', () => { if (H.classList.contains('dk-lay')) setTimeout(dkLaySettle, 80); }, true);   // 책상에서 옮겨 놓으면 (벽에 놓으면 책상판으로)
    addEventListener('resize', () => setTimeout(dkLaySettle, 120));
})();
