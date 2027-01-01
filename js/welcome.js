/* 말랑달콤 다이어리 - js/welcome.js
   👋 처음 안내 (도련 12-08 '첫 사용자 · 말랑달콤 폴더를 지우고 들어온 사람의 첫 화면에 앱에서 할 수 있는 것을 번호로 간단히')
   쓰는 부품 : news · drive · deskmenu
   - 언제 = 로그인 : 말랑달콤 폴더가 아직 없는 사람 = 로그인하자마자 (js/login.js postLoginTasks · 도련 12-30 '빨리뜨게') · 쓰다가 폴더를 새로 만들었을 때 (getFolder) · 🏠 로그인 없이 : 이 기기에서 처음 (malang_welcome_guest)
   - 어디서 = 내 방 책상이 보이고 다른 창이 없으면 바로 한 번 (📱 폰은 첫 화면) · 새 공지가 있으면 공지 다음 · 🎁 선물 봉투는 이 창 뒤에서 기다려요
   - 보여 주는 것 = ❓ 도움말 창의 '💗 할 수 있는 것' 칸 (도련 12-08 '도움말과 같이 관리 · 💻 📲 넓게 · 폰과 따로') · 글은 js/news.js HELP_CAN (💻 📲 · 📱 따로) · ⌨️ F2 로 다시 */
(function () {
    const GUEST_K = 'malang_welcome_guest';
    function welcomeShow() { if (window.openNews) openNews('help', 'can'); }   // 💗 도움말 '할 수 있는 것' 칸 (글 = js/news.js HELP_CAN)

    /* 보여도 될 때까지 기다려요 (책상 · 다른 창 없음 · 3분까지) · 한 번 들어온 동안 한 번만 */
    let wait = null, told = null;
    function ready() {
        const d = typeof drive !== 'undefined' ? drive : null;
        if (!d || !d.ready) return false;
        const a = document.getElementById('customAlertModal'); if (a && a.style.display === 'flex') return false;
        if (document.querySelector('.modal[style*="display: flex"], .ht-calc-dim, .note-dim:not(.modal), .nt-pop')) return false;
        if (document.documentElement.classList.contains('desk-on') && window.deskHere && deskHere() !== 'room') return false;
        return true;
    }
    function welcomeSoon() {
        const gen = typeof drive !== 'undefined' ? drive.gen : 0;
        if (wait || told === gen) return;
        let n = 0;
        const go = () => {
            if (++n > 1800) { clearInterval(wait); wait = null; return; }
            if (ready()) { clearInterval(wait); wait = null; told = gen; welcomeShow(); }
        };
        wait = setInterval(go, 100);
    }
    /* 🏠 로그인 없이 = 이 기기에서 처음 */
    (function guest() {
        const d = typeof drive !== 'undefined' ? drive : null;
        if (!d || !d.ready) return setTimeout(guest, 300);
        if (!d.guest || !window.lsGet || lsGet(GUEST_K, null)) return;
        lsSet(GUEST_K, 1); welcomeSoon();
    })();

    Object.assign(window, { welcomeSoon, welcomeShow });
})();
