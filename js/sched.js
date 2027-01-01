/* 말랑달콤 다이어리 - js/sched.js
   🗓 스케줄 (도련 12-02 · 구멍 없는 사용자 데이터 · 시스템이 바뀌어도 꼬이지 않게)
   쓰는 부품 : prod · diag
   - 스케줄 = 코드에 적힌 할 일 (파일로 따로 저장하지 않아요) · 판단은 늘 실제 데이터를 보고 (드라이브가 원본 · 기기가 여럿이어도 한 줄)
   - 할 일 하나 = schedTask(이름, fn) · fn() → true = 끝 (또는 할 것 없음) · false = 아직 못 해요 (다음에 다시) · 두 번 해도 안전하게 만들어요 (이미 한 것은 건너뛰기)
   - 종류 : 🛟 사용자 데이터 지키기 (처음 선물 이어 하기 · 저장 이어 하기는 js/pend.js recoverPendingBackup) · 🔧 시스템 맞추기 = 점검표 (지금 규칙대로 맞는지 보고 어긋난 것만 채워요 · 사용자 기록은 지우지 않아요)
   - 언제 : 책상 · 가진 것 목록이 준비된 뒤 (js/deskgift.js giftEnsure 끝) · 상품 목록이 바뀌면 (js/prod.js prodHook) · 못 한 일은 쉬었다가 다시 (2 · 4 · 8 · 16초 … 최대 5분)
   - 한 번에 하나씩 차례대로 · 🧾 diag('sched') 기록
   - ✍ 새 기능을 만들면 점검 할 일도 한 줄 더해요 (01 인수인계서 '🗓 스케줄') */
(function () {
    const S = { list: [], busy: false, again: false, wait: 0, t: 0 };
    window.schedTask = (name, fn) => { if (typeof fn === 'function' && !S.list.some(x => x.name === name)) S.list.push({ name, fn }); };
    async function run() {
        if (S.busy) { S.again = true; return; }
        if (window.PROD_OFF) return;                                         // 🛟 상품 서버가 없으면 스케줄은 쉬어요 (빈 상품 목록으로 점검하면 가진 것을 잘못 고쳐요 · 다음에 켤 때 · 도련 12-07)
        S.busy = true; S.again = false; clearTimeout(S.t);
        let left = [];
        try {
            for (const x of S.list) {
                let ok = false;
                try { ok = await x.fn(); } catch (e) { console.warn('🗓 스케줄', x.name, e); }
                if (ok === false) left.push(x.name);
            }
        } finally { S.busy = false; }
        if (left.length && window.diag) diag('sched', { left: left.join(',') });
        if (S.again) { run(); return; }
        if (left.length) { S.wait = Math.min(300000, S.wait ? S.wait * 2 : 2000); S.t = setTimeout(run, S.wait); }   // 못 한 일 = 쉬었다가 다시
        else S.wait = 0;
    }
    window.schedKick = () => { clearTimeout(S.t); S.wait = 0; setTimeout(run, 0); };
    if (window.prodHook) prodHook(() => window.schedKick());               // 🧁 상품 목록이 바뀌면 = 다시 점검
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['sched'] = true;
