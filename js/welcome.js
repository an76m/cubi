/* 말랑달콤 다이어리 - js/welcome.js
   👋 처음 안내 (도련 12-08 '첫 사용자 · 말랑달콤 폴더를 지우고 들어온 사람의 첫 화면에 앱에서 할 수 있는 것을 번호로 간단히')
   - 언제 = 로그인 : 맨 위 말랑달콤 폴더를 새로 만들었을 때 (js/drive.js getFolder → welcomeSoon) · 🏠 로그인 없이 : 이 기기에서 처음 (malang_welcome_guest)
   - 어디서 = 내 방 책상이 보이고 다른 창이 없을 때 한 번 (📱 폰은 첫 화면)
   - ⚠ 기능이 바뀌면 아래 WELCOME 목록도 같이 고쳐요 (도련 '시스템이 바뀔 때마다 이 메세지창도') · 숨긴 기능 · 준비중은 적지 않아요 · ft = 그 기능 스위치가 꺼지면 빠져요 (js/features.js)
   - 맨 앞 두 줄은 늘 💗 하트 (하트란 · 하트로 할 수 있는 것 · 도련 12-08) · 값 · 받는 수가 바뀌면 같이 고쳐요 (js/heart.js)
   - 맨 끝 줄은 늘 ⏻ 전원 버튼으로 끄기 (도련 12-08 '그래야 완벽하게 저장') */
(function () {
    const WELCOME = [
        { t: '💗 <b>하트</b>는 말랑달콤의 돈이에요. 처음에 50개를 드리고, 매일 출석 도장을 찍으면 3개씩 모여요 (가끔 숨은 날엔 10개). 가진 하트는 왼쪽 아래 전원 버튼 옆에 보여요' },
        { t: '💗 하트로 기본상품점의 다이어리 · 스티커 · 문구 · 소품을 사고, 문방구 캡슐기계에서 스티커를 뽑아요' },
        { t: '🏪 기본상품점에서 산 다이어리 · 스티커 · 문구로 다꾸해요' },
        { t: '🪑 소품 · 벽지 · 책상을 사서 내 방을 꾸며요' },
        { t: '🧩 바인더 조립에서 표지와 내지를 끼워 나만의 다이어리를 만들어요' },
        { t: '📒 스티커 정리에서 스티커를 바인더 · 이형지북에 모아요' },
        { t: '📱 태블릿 · 디카 · 라벨기 · 스티커 프린터 소품으로 스티커를 직접 만들어요' },
        { t: '🖌️ 배경지를 그리거나 사진으로 만들어요', ft: 'patmake' },
        { t: '📸 포토부스에서 사진 스티커를 만들어요' },
        { t: '🌈 스티커 공유에서 만든 스티커를 나누고 받아요' },
        { t: '📅 벽걸이 달력에서 출석 도장을 찍어요' },
        { t: '🎁 문방구 캡슐기계에서 스티커를 뽑아요' },
        { t: '🕹 인형뽑기에서 인형을 뽑아 책상에 진열해요' },
        { t: '🐠 수족관에서 어항과 물고기를 받아 책상에서 키워요' },
        { t: '🧸 인형방에서 인형 옷을 입혀요' },
        { t: '🔮 타로카페에서 재미로 운세를 봐요' },
        { t: '💌 우체통으로 편지와 건의를 보내요' },
        { t: '👭 다꾸러 모임방에서 다른 다꾸러들과 광장을 산책해요', ft: 'world' }
    ];
    const LAST = '⏻ 앱을 끌 때는 꼭 왼쪽 아래 <b>전원 버튼</b>을 눌러 꺼 주세요. 그래야 완벽하게 저장돼요.';
    const GUEST_K = 'malang_welcome_guest';
    const on = x => !x.ft || !window.ftOn || ftOn(x.ft);

    function welcomeHtml() {
        return '<div class="wc-box"><b class="wc-title">말랑달콤에 오신 걸 환영해요 💗</b><small class="wc-sub">여기서 이런 걸 할 수 있어요</small><ol class="wc-list">'
            + WELCOME.filter(on).map(x => `<li>${x.t}</li>`).join('') + `</ol><p class="wc-last">${LAST}</p></div>`;
    }
    function welcomeShow() { if (window.showMsg) showMsg(welcomeHtml()); }

    /* 보여도 될 때까지 기다려요 (책상 · 다른 창 없음 · 3분까지) */
    let wait = null;
    function ready() {
        const d = typeof drive !== 'undefined' ? drive : null;
        if (!d || !d.ready) return false;
        const a = document.getElementById('customAlertModal'); if (a && a.style.display === 'flex') return false;
        if (document.querySelector('.modal[style*="display: flex"], .ht-calc-dim')) return false;
        if (window.bagBusy && bagBusy()) return false;
        if (document.documentElement.classList.contains('desk-on') && window.deskHere && deskHere() !== 'room') return false;
        return true;
    }
    function welcomeSoon() {
        if (wait) return;
        let n = 0, ok = 0;
        wait = setInterval(() => {
            if (++n > 180) { clearInterval(wait); wait = null; return; }
            ok = ready() ? ok + 1 : 0;
            if (ok >= 2) { clearInterval(wait); wait = null; welcomeShow(); }   // 2초 동안 조용하면
        }, 1000);
    }
    /* 🏠 로그인 없이 = 이 기기에서 처음 */
    (function guest() {
        const d = typeof drive !== 'undefined' ? drive : null;
        if (!d || !d.ready) return setTimeout(guest, 1500);
        if (!d.guest || !window.lsGet || lsGet(GUEST_K, null)) return;
        lsSet(GUEST_K, 1); welcomeSoon();
    })();

    Object.assign(window, { welcomeSoon, welcomeShow });
})();
