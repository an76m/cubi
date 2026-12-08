/* 말랑달콤 다이어리 - js/heart.js
   💗 하트 (도련 12-08 '앱 안의 돈 = 하트 하나 · 코인 → 하트 · 기본상품점은 하트로 사요 · 한 자리 값 · 출석에만 지급')
   - 💗 어디에 = 로그인 : 랜덤박스 서버 (앱스크립트/랜덤박스_앱스크립트.gs '하트' 탭 · 말 이름 coins = 하트 수) · 🏠 로그인 없이 : 이 기기에만 (malang_heart_guest)
   - 💗 받기 = 📅 출석 도장 하루 한 번 3개 · 숨은 날 (한 달에 3번 · 서버만 알아요) 10개 · 처음 (이미 쓰던 사람도 한 번) 50개 · 🏠 로그인 없이 = 숨은 날 없이 3개
   - 💗 쓰기 = 🏪 기본상품점 사기 (값 = heartPrice · 1~9) · 🎁 문방구 캡슐기계 한 번 2개 (서버 PLAY_COST)
       사기 순서 = heartSpend (먼저 빼요) → 받기 → 안 되면 heartRefund (영수증 30분) · 사용자 데이터를 지우지 않으려고 '먼저 빼고 · 실패면 돌려주기'
   - 💗 보이기 = 왼쪽 아래 ⏻ 전원 버튼 옆 알약 (#heartPill · 늘 보여요 · 톡 = 하트 안내) · 늘면 +n 이 톡 떠올라요
   - 💗 사기 전 = 하트 계산기 heartAsk (도련 12-08 '실수가 아닌지 확인 버튼을 하트 정보와 붙였어요') : 가진 하트 − 쓸 하트 = 남을 하트 · ❤확인 / 취소 · 살 때마다 늘 떠요
       ❤확인 = 숫자가 남을 하트로 바뀌고 1초 안에 사라져요 (받기를 기다리지 않아요 · 다 못 받았으면 게이지) · 모자라면 확인이 흐려지고 '하트가 n개 모자라요'
       계산기가 떠 있는 동안 상품을 미리 받아 둬요 (pre · 메모리에만 · 취소 = 버려요 · js/basket.js shPre)
   - 💗 처음부터 = 맨 위 말랑달콤 폴더를 새로 만들 때 (첫 사용자 · 폴더를 지웠을 때 · js/drive.js getFolder) heartFresh = 랜덤박스 시트의 내 줄을 지우고 다시 50개
   - 🧩 틀 하나 : 값표 HEART_PRICE (여기 한 곳) · 지갑 heartStatus · heartStamp · heartSpend · heartRefund · heartFresh · 보이기 heartSet · 계산기 heartAsk · 놀이 heartUse (값 HEART_PRICE.play) */
(function () {
    /* ---------- 💗 값표 (한 자리 · 도련 12-08 · 종류 = 기본상품점 칸 SH_KINDS · 안쪽 = 소품 종류 · 문구 종류 · 다이어리 종류) ---------- */
    const HEART_PRICE = {
        seal: 1, piece: 1, paper: 1, tape: 2, tk: 1, leaf: 1, memo: 1, bg: 1, season: 2,
        gd: { pen: 1, clip: 1, tweez: 2, tape: 2, ruler: 2, knife: 2, scissors: 3, punch: 3, _: 2 },                  // ✏️ 문구 (필기구 · 집게 · 핀셋 · 양면테이프 · 자 · 칼 · 가위 · 펀칭기)
        desk: { basket: 3, pencup: 3, doll: 3, 인형: 3, clock: 3, peg: 3, lights: 4, lamp: 4, board: 4, riser: 4, taperack: 4, bookshelf: 4, wallshelf: 5, drawer: 6, tablet: 8,
            wallpaper: 5, desktop: 5, _: 4 },                                                                         // 🪑 책상 소품 · 🧱 벽지 · 🪵 책상판
        tool: { dyb: 7, dyn: 5, pgb: 7, pgn: 5, dyr: 2, pgr: 2, bd: 4, rl: 3, _: 4 },                                  // 📔 날짜형 바인더 · 노트 · 페이지 바인더 · 노트 · 내지 · 📒 스티커 바인더 · 🤍 이형지북
        play: { claw: 2, booth: 1, dream: 1, fortune: 1, tojeong: 3, psy: 2, name: 1 }                                 // 🎮 놀이 (도련 12-08) : 🕹 인형뽑기 한 판 · 📸 포토부스 스티커 · 🔮 타로카페 꿈해몽 · 포춘카드 · 토정비결 · 심리테스트 · 이름 궁합 (heartUse)
    };
    function heartPrice(kind, x) {
        const T = HEART_PRICE[kind]; if (T == null) return 0;
        if (typeof T === 'number') return T;
        const k = kind === 'gd' ? x.g : kind === 'desk' ? x.sec : kind === 'tool' ? (x.cat || x.tool) : '';
        const v = T[k] != null ? T[k] : T._;
        return Math.max(1, Math.min(9, v | 0));
    }

    /* ---------- 💗 지갑 ---------- */
    const HT = { n: null };
    const GUEST_K = 'malang_heart_guest', START = 50, DAY = 3;
    const dv = () => (typeof drive !== 'undefined' ? drive : null);
    const isLogin = () => { const d = dv(); return !!(d && d.ready && !d.guest); };
    const isGuest = () => { const d = dv(); return !!(d && d.ready && d.guest); };
    const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    function gLoad() { const g = lsGet(GUEST_K, null); return g && typeof g === 'object' ? g : { n: START, last: '' }; }   // 🏠 처음 = 50개
    function gSave(g) { lsSet(GUEST_K, g); }
    const api = (a, x) => (typeof gcApi === 'function' ? gcApi(a, x) : Promise.resolve({ ok: false, error: 'setup' }));

    async function heartStatus() {
        if (isGuest()) { const g = gLoad(); gSave(g); heartSet(g.n); return { ok: true, coins: g.n }; }
        if (!isLogin()) { heartSet(null); return { ok: false, error: 'login' }; }
        const r = await api('status'); if (r && r.ok) heartSet(+r.coins || 0); return r;
    }
    async function heartStamp() {                                                // 📅 출석 도장 (js/attend.js) → { ok, hit, add, coins, again }
        if (isGuest()) {
            const g = gLoad(), t = today();
            if (g.last === t) return { ok: true, hit: false, add: DAY, coins: g.n, again: true };
            g.last = t; g.n += DAY; gSave(g); heartSet(g.n, DAY); return { ok: true, hit: false, add: DAY, coins: g.n };
        }
        const r = await api('stamp');
        if (r && r.ok) heartSet(+r.coins || 0, r.again ? 0 : +r.add || 0);
        return r;
    }
    async function heartSpend(n, what) {                                         // → { ok, tid } · { ok: false, error: 'noheart' | 'login' | 'network' … , coins }
        n = Math.floor(+n || 0); if (n < 1) return { ok: true, tid: '' };
        if (window.shopTryOn && shopTryOn()) return { ok: false, error: 'try' };
        if (isGuest()) { const g = gLoad(); if (g.n < n) return { ok: false, error: 'noheart', coins: g.n }; g.n -= n; gSave(g); heartSet(g.n); return { ok: true, tid: 'g' + n }; }
        if (!isLogin()) return { ok: false, error: 'login' };
        const r = await api('spend', { n, what: String(what || '').slice(0, 60) });
        if (r && r.coins != null) heartSet(+r.coins || 0);
        return r && r.ok ? { ok: true, tid: r.tid } : (r || { ok: false, error: 'network' });
    }
    async function heartRefund(tid) {                                            // 받기가 안 됐어요 → 돌려줘요 (영수증 한 번만)
        if (!tid) return;
        if (/^g\d$/.test(tid)) { const g = gLoad(); g.n += +tid.slice(1); gSave(g); heartSet(g.n); return; }
        for (let i = 0; i < 3; i++) { const r = await api('refund', { tid }); if (r && r.ok) { heartSet(+r.coins || 0); return; } if (r && (r.error === 'gone' || r.error === 'bad')) return; await waitMs(1500); }
    }
    const HEART_ERR = {
        noheart: c => `💗 하트가 모자라요${c != null ? ` (지금 ${c}개)` : ''}<br><small>📅 출석 도장을 찍으면 매일 하트 3개</small>`,
        login: () => '🔐 구글 계정으로 로그인하거나<br>🏠 로그인 없이 다꾸할 때 하트를 쓸 수 있어요.',
        try: () => '🏪 상품점 시연 중에는 살 수 없어요.',
        network: () => '📶 하트 서버에 연결하지 못했어요.<br>잠시 후 다시 해 주세요.'
    };
    const heartErrText = r => (HEART_ERR[r && r.error] || HEART_ERR.network)(r && r.coins);

    /* ---------- 💗 보이기 : ⏻ 옆 알약 ---------- */
    function pill() {
        let b = document.getElementById('heartPill');
        if (!b && document.body) {
            b = document.createElement('button'); b.type = 'button'; b.id = 'heartPill'; b.className = 'ht-pill'; b.hidden = true;
            b.setAttribute('aria-label', '내 하트');
            b.innerHTML = '<i class="ht-h"></i><b class="ht-n">0</b>';
            b.onclick = () => { if (window.showMsg) showMsg(`💗 하트 <b>${HT.n || 0}개</b><br><small>📅 출석 도장 = 매일 3개<br>🏪 기본상품점 · 🎁 문방구 캡슐기계에서 써요</small>`); };
            document.body.appendChild(b);
        }
        return b;
    }
    function heartSet(n, add) {
        HT.n = n; const b = pill(); if (!b) return;
        b.hidden = n == null; if (n == null) return;
        b.querySelector('.ht-n').textContent = n;
        if (add > 0) {
            const f = document.createElement('span'); f.className = 'ht-plus'; f.textContent = '+' + add; b.appendChild(f);
            b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');   // 하트 그림 = css/heart.css .ht-h setTimeout(() => f.remove(), 1400);
        }
    }
    /* 💗 하트 계산기 (사기 전 확인 · 도련 12-08) : n = 쓸 하트 · what = 상품 이름 · pre = 미리 받는 중 (Promise · 없으면 줄 안 보여요) → true = ❤확인 · false = 취소 */
    function heartAsk(n, what, pre) {
        n = Math.floor(+n || 0); if (n < 1) return Promise.resolve(true);
        const old = document.getElementById('heartCalc'); if (old) old.remove();
        const el = document.createElement('div'); el.id = 'heartCalc'; el.className = 'ht-calc-dim';
        const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
        el.innerHTML = `<div class="ht-calc" role="dialog" aria-label="하트 계산기"><div class="ht-calc-top"><span>하트 계산기</span><i class="ht-calc-sun"></i></div>`
            + `<div class="ht-calc-scr"><div class="ht-calc-row"><span>가진 하트</span><b class="ht-have"><i class="ht-h"></i><em>…</em></b></div>`
            + `<div class="ht-calc-row ht-calc-minus"><span>쓸 하트</span><b>− ${n}</b></div><hr>`
            + `<div class="ht-calc-row ht-calc-eq"><span>남을 하트</span><b class="ht-left">…</b></div></div>`
            + (what ? `<div class="ht-calc-what">${esc(String(what).slice(0, 30))}</div>` : '')
            + `<div class="ht-calc-lack" hidden></div>`
            + `<div class="ht-calc-btns"><button type="button" class="ht-calc-no">취소</button><button type="button" class="ht-calc-ok" disabled><i class="ht-h"></i>확인</button></div>`
            + (pre ? '<div class="ht-calc-dl">미리 받는 중…</div>' : '') + '</div>';
        document.body.appendChild(el);
        const q = s => el.querySelector(s), ok = q('.ht-calc-ok');
        let have = null, done = false;
        const draw = () => {
            if (have == null) return;
            const left = have - n, short = left < 0;
            q('.ht-have em').textContent = have;
            q('.ht-left').innerHTML = short ? '모자라요' : `<i class="ht-h"></i>${left}`;
            q('.ht-left').classList.toggle('short', short);
            const L = q('.ht-calc-lack'); L.hidden = !short; if (short) L.textContent = `하트가 ${-left}개 모자라요`;
            ok.disabled = short || done;
        };
        if (HT.n != null) { have = HT.n; draw(); }
        else heartStatus().then(r => { if (r && r.ok) { have = +r.coins || 0; draw(); } else if (!done) { q('.ht-calc-lack').hidden = false; q('.ht-calc-lack').textContent = '하트를 확인하지 못했어요'; } });
        if (pre) pre.then(() => { const d = q('.ht-calc-dl'); if (d) d.textContent = '미리 받기 끝 ✓'; }, () => { const d = q('.ht-calc-dl'); if (d) d.textContent = ''; });
        return new Promise(res => {
            const end = (v, wait) => {
                if (done) return; done = true; ok.disabled = true;
                setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); res(v); }, wait);
            };
            q('.ht-calc-no').onclick = () => end(false, 0);
            el.onclick = e => { if (e.target === el) end(false, 0); };
            ok.onclick = () => { if (ok.disabled) return; q('.ht-have em').textContent = have - n; q('.ht-have').classList.add('pop'); end(true, 550); };   // 가진 하트 → 남을 하트 · 1초 안에 사라져요
        });
    }
    /* 🎮 놀이에 하트 쓰기 (도련 12-08 · 틀 하나) : key = HEART_PRICE.play · 계산기 → ❤확인 → 빼기 → { tid } (안 되면 null · 안내는 여기서)
       once = 이미 본 결과 (같은 날 · span 'year' = 같은 해) 는 다시 볼 때 공짜 · 이 기기 기억 (malang_heart_seen) · tid 로 못 했을 때 heartRefund */
    const SEEN_K = 'malang_heart_seen';
    const seenTag = span => span === 'year' ? today().slice(0, 4) : today();
    async function heartUse(key, what, once, span) {
        const n = HEART_PRICE.play[key] || 0; if (!n) return { tid: '' };
        const seen = (window.lsGet && lsGet(SEEN_K, null)) || {};
        if (once && seen[once] === seenTag(span)) return { tid: '' };
        if (!await heartAsk(n, what)) return null;
        const r = await heartSpend(n, `${key}:${what || ''}`);
        if (!r || !r.ok) { if (window.showMsg) showMsg(heartErrText(r)); return null; }
        if (once && window.lsSet) {
            const t = today(), y = t.slice(0, 4), o = {};
            Object.keys(seen).forEach(k => { if (seen[k] === t || seen[k] === y) o[k] = seen[k]; });   // 지난 것은 버려요
            o[once] = seenTag(span); lsSet(SEEN_K, o);
        }
        return r;
    }
    /* 💗 처음부터 (맨 위 말랑달콤 폴더를 새로 만들었어요 · js/drive.js) : 랜덤박스 시트의 내 줄을 지우고 → 다시 읽으면 50개 */
    async function heartFresh() {
        if (!isLogin() || typeof gcForget !== 'function') return;
        try { await gcForget(); } catch (e) { console.warn('💗 처음부터', e); }
        heartStatus();
    }
    /* 처음 = 로그인 · 🏠 로그인 없이가 정해지면 한 번 (드라이브 요청 0 · 서버 한 번) · 다시 보이면 (다른 기기에서 썼을 수 있어요 · 10분에 한 번까지) */
    let lastAsk = 0;
    function heartWake() { const d = dv(); if (!d || !d.ready) return false; lastAsk = Date.now(); heartStatus(); return true; }
    (function wait() { if (!heartWake()) setTimeout(wait, 1500); })();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastAsk > 600000) heartWake(); });

    Object.assign(window, { heartAsk, heartUse, heartFresh, heartPrice, heartStatus, heartStamp, heartSpend, heartRefund, heartSet, heartErrText, heartNow: () => HT.n });
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['heart'] = true;
