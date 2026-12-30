/* 말랑달콤 다이어리 - js/heart.js
   💗 하트 (도련 12-08 '앱 안의 돈 = 하트 하나 · 코인 → 하트 · 기본상품점은 하트로 사요 · 한 자리 값 · 출석에만 지급')
   - 💗 어디에 = 사용자 설정 (도련 12-08 '하트는 무료 · 설정 파일에') : 로그인 = 드라이브 설정 파일 · 🏠 로그인 없이 = 이 기기 (같은 이름) · 🔐 금고 칸 HEART_KEY (이름 뜻 없음 · 내용 뒤섞음 + 확인 표시 · 고치면 버려져요 · js/drive.js vaultGet · vaultPut)
       지갑 = { n: 하트 수, last: 마지막 도장 날, hit: 그날 숨은 날, s: 숨은 날 씨앗 } · 처음 (없으면) 100개 (도련 12-17 · 예전 50) · 말랑달콤 폴더를 지우면 설정도 지워져 저절로 처음부터 · 개발자 서버에 묻지 않아요 (바로 · 요청 0)
   - 💗 받기 = 📅 출석 도장 하루 한 번 10개 · 숨은 날 50개 (한 달에 2번 · 도련 12-11 · 값 = 아래 DAY · HIDDEN · HIDDEN_PER_MONTH 한 곳 · 글 = window.HEART_DAY · 그 사람 씨앗 + 그 달로 계산 · 날짜는 저장 안 해요 · 사용자 글엔 안 적어요 · 도련 12-08 '몰라야 재밌지') · 💝 주인 선물 heartAdd (js/arrival.js)
   - 💗 쓰기 = 🏪 기본상품점 (heartPrice · 1~9) · 🎮 놀이 heartUse (HEART_PRICE.play · 🎁 캡슐 · 🕹 인형뽑기 · 📸 포토부스 · 🔮 타로카페)
       사기 순서 = heartSpend (먼저 빼요) → 받기 → 안 되면 heartRefund (영수증 · 이 창에서 한 번만) · 사용자 데이터를 지우지 않으려고 '먼저 빼고 · 실패면 돌려주기'
   - 💗 보이기 = 왼쪽 아래 ⏻ 전원 버튼 옆 👛 손지갑 (#heartPill · 덮개 이름표에 💗 n · 늘 보여요 · 톡 = 👛 지갑 열기 · 도련 12-11) · 늘면 +n 이 톡 떠올라요
   - 💗 사기 전 = 하트 계산기 heartAsk (도련 12-08 '실수가 아닌지 확인 버튼을 하트 정보와 붙였어요') : 가진 하트 − 쓸 하트 = 남을 하트 · ❤확인 / 취소 · 살 때마다 늘 떠요
       ❤확인 = 숫자가 남을 하트로 바뀌고 1초 안에 사라져요 (받기를 기다리지 않아요 · 다 못 받았으면 게이지) · 모자라면 확인이 흐려지고 '하트가 n개 모자라요'
       계산기가 떠 있는 동안 상품을 미리 받아 둬요 (pre · 메모리에만 · 취소 = 버려요 · js/basket.js shPre)
   - 📒 하트 기록 (도련 12-11 👛 지갑) : 지갑 g = [[시각, ±n, 이름] …] 최근 40줄 · heartLog() → js/wallet.js · 💗 알약 톡 = 👛 지갑 열기
   - 🧩 틀 하나 : 값표 HEART_PRICE (여기 한 곳) · 지갑 heartStatus · heartStamp · heartSpend · heartRefund · heartAdd · 보이기 heartSet · 계산기 heartAsk · 놀이 heartUse (값 HEART_PRICE.play) */
(function () {
    /* ---------- 💗 값표 (한 자리 · 도련 12-08 · 종류 = 기본상품점 칸 SH_KINDS · 안쪽 = 소품 종류 · 문구 종류 · 다이어리 종류) ---------- */
    const HEART_PRICE = {
        idcard: 10,                                                                                                   // 🪪 주민증 발급 · 재발급 수수료 (도련 12-11 · js/resident.js)
        seal: 1, piece: 1, paper: 1, tape: 2, tk: 1, leaf: 1, memo: 1, bg: 1,
        gd: { pen: 1, clip: 1, tweez: 2, tape: 2, ruler: 2, knife: 2, scissors: 3, punch: 3, _: 2 },                  // ✏️ 문구 (필기구 · 집게 · 핀셋 · 양면테이프 · 자 · 칼 · 가위 · 펀칭기)
        desk: { basket: 3, pencup: 3, doll: 3, 인형: 3, clock: 3, peg: 3, lights: 4, lamp: 4, board: 4, riser: 4, taperack: 4, bookshelf: 4, wallshelf: 5, drawer: 6, tablet: 8,
            wallpaper: 5, desktop: 5, _: 4 },                                                                         // 🪑 책상 소품 · 🧱 벽지 · 🪵 책상판
        tool: { dyb: 7, dyn: 5, pgb: 7, pgn: 5, dyr: 2, pgr: 2, bd: 4, rl: 3, _: 4 },                                  // 📔 날짜형 바인더 · 노트 · 페이지 바인더 · 노트 · 내지 · 📒 스티커 바인더 · 🤍 이형지북
        play: { gacha: 2, claw: 2, booth: 1, dream: 1, fortune: 1, tojeong: 3, psy: 2, name: 1 }                                 // 🎮 놀이 (도련 12-08) : 🎁 캡슐 한 번 · 🕹 인형뽑기 한 판 · 📸 포토부스 스티커 · 🔮 타로카페 꿈해몽 · 포춘카드 · 토정비결 · 심리테스트 · 이름 궁합 (heartUse)
    };
    function heartPrice(kind, x) {
        const T = HEART_PRICE[kind]; if (T == null) return 0;
        if (typeof T === 'number') return T;
        const k = kind === 'gd' ? x.g : kind === 'desk' ? x.sec : kind === 'tool' ? (x.cat || x.tool) : '';
        const v = T[k] != null ? T[k] : T._;
        return Math.max(1, Math.min(9, v | 0));
    }

    /* ---------- 💗 지갑 (사용자 설정 · 🔐 금고 칸) ---------- */
    const HT = { n: null };
    const HEART_KEY = 'hk5t2v', START = 100, DAY = 10, HIDDEN = 50, HIDDEN_PER_MONTH = 2;   // 🎁 처음 100 (도련 12-17) · 📅 도장 10 · 숨은 날 50 · 한 달 2번 (도련 12-11)
    window.HEART_DAY = DAY;                                                          // 글에 쓰는 '매일 하트 n개' (js/attend.js · js/gacha.js)   // HEART_KEY = js/drive.js VAULT_KEYS 에도 있어요
    const dv = () => (typeof drive !== 'undefined' ? drive : null);
    const ready = () => { const d = dv(); return !!(d && (d.ready || d.guest)); };   // 🏠 로그인 없이도 지갑 (이 기기 · 도련 12-11 '어디서든 보이게')
    const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    function wLoad() {                                                           // 없으면 (처음 · 말랑달콤 폴더를 지웠어요 · 누가 고쳤어요) = START (100개) · 새 씨앗
        if (!ready()) return null;
        const o = typeof vaultGet === 'function' ? vaultGet(HEART_KEY, !dv().guest) : null;
        if (o && typeof o === 'object' && typeof o.s === 'string' && Number.isFinite(+o.n)) return { n: Math.max(0, Math.floor(+o.n)), last: String(o.last || ''), hit: !!o.hit, s: o.s, g: Array.isArray(o.g) ? o.g.slice(-LOG_MAX) : [] };
        return { n: START, last: '', hit: false, s: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), g: [[Date.now(), START, '🎁 처음 하트']] };
    }
    const LOG_MAX = 40;
    const wLog = (w, d, name) => { w.g = (w.g || []).concat([[Date.now(), d, String(name || '').slice(0, 30)]]).slice(-LOG_MAX); };
    /* 📒 기록 이름 : 'idcard' · 'idcard:re' · 'seal:하트 스티커' · 'gacha:🎁 캡슐' → 보기 좋은 이름 */
    const KIND_NAME = { idcard: '🪪 주민증 발급', 'idcard:re': '🪪 주민증 재발급', gacha: '🎁 캡슐', claw: '🕹 인형뽑기', booth: '📸 포토부스', dream: '🔮 꿈해몽', fortune: '🔮 포춘카드', tojeong: '🔮 토정비결', psy: '🔮 심리테스트', name: '🔮 이름풀이' };
    const logName = what => { what = String(what || ''); if (KIND_NAME[what]) return KIND_NAME[what]; const i = what.indexOf(':'), k = i < 0 ? what : what.slice(0, i), x = i < 0 ? '' : what.slice(i + 1); return x ? (KIND_NAME[k] && !/^\p{Extended_Pictographic}/u.test(x) ? KIND_NAME[k].split(' ')[0] + ' ' + x : x) : (KIND_NAME[k] || '🏪 기본상품점'); };
    function heartLog() { const w = wLoad(); return w ? w.g.slice().reverse() : null; }
    function wSave(w) { if (typeof vaultPut === 'function') vaultPut(HEART_KEY, w, !dv().guest); }
    /* 🤫 그 달 숨은 날 (HIDDEN_PER_MONTH) = 씨앗 + 그 달 계산 (늘 같은 답 · 달마다 · 사람마다 달라요 · 저장 안 해요) */
    function hiddenDays(seed, ym) {
        const [y, m] = ym.split('-').map(Number), last = new Date(y, m, 0).getDate(), days = [];
        for (let i = 0; days.length < Math.min(HIDDEN_PER_MONTH, last) && i < 200; i++) { const v = (fnv32(seed + '|' + ym + '|' + i) >>> 0) % last + 1; if (!days.includes(v)) days.push(v); }
        return days;
    }

    async function heartStatus() {
        const w = wLoad(); if (!w) { heartSet(null); return { ok: false, error: 'login' }; }
        heartSet(w.n); return { ok: true, coins: w.n };
    }
    async function heartStamp() {                                                // 📅 출석 도장 (js/attend.js) → { ok, hit, add, coins, again }
        const w = wLoad(); if (!w) return { ok: false, error: 'login' };
        const t = today();
        if (w.last === t) return { ok: true, hit: w.hit, add: w.hit ? HIDDEN : DAY, coins: w.n, again: true };
        const hit = hiddenDays(w.s, t.slice(0, 7)).includes(+t.slice(8)), add = hit ? HIDDEN : DAY;
        w.last = t; w.hit = hit; w.n += add; wLog(w, add, '📅 출석 도장'); wSave(w); HT.n = w.n; HT.hold = w.n;   // 👛 지갑 숫자는 아직 그대로 = 💗 결과창이 뜰 때 바뀌어요 (heartGain · 도련 12-19 '도장 찍자마자 지갑에 반영돼요') · 8초 안에 결과창이 안 뜨면 그냥 바꿔요
        setTimeout(() => { if (HT.hold != null) { const v = HT.hold; HT.hold = null; heartSet(v); } }, 8000);
        return { ok: true, hit, add, coins: w.n };
    }
    function heartUnstamp() {                                                    // 🧪 오늘 도장 되돌리기 (js/attend.js attendUndoToday · 📊 상황판) → { ok, sub }
        const w = wLoad(); if (!w) return { ok: false, error: 'login' };
        if (w.last !== today()) return { ok: true, sub: 0 };
        const sub = Math.min(w.n, w.hit ? HIDDEN : DAY);
        w.n -= sub; w.last = ''; w.hit = false; wLog(w, -sub, '🧪 도장 되돌림'); wSave(w); heartSet(w.n);
        return { ok: true, sub };
    }
    const PAID = new Map();                                                      // 영수증 = 이 창에서만 (돌려주기 한 번)
    async function heartSpend(n, what) {                                         // → { ok, tid, coins } · { ok: false, error: 'noheart' | 'login' | 'try', coins }
        n = Math.floor(+n || 0); if (n < 1) return { ok: true, tid: '' };
        if (window.shopTryOn && shopTryOn()) return { ok: false, error: 'try' };
        const w = wLoad(); if (!w) return { ok: false, error: 'login' };
        if (w.n < n) return { ok: false, error: 'noheart', coins: w.n };
        w.n -= n; wLog(w, -n, logName(what)); wSave(w); heartSet(w.n);
        const tid = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); PAID.set(tid, n);
        return { ok: true, tid, coins: w.n };
    }
    async function heartRefund(tid) { const n = PAID.get(tid); if (!n) return; PAID.delete(tid); heartAdd(n, false, '↩ 돌려받았어요'); }   // 받기가 안 됐어요 → 돌려줘요 (한 번만)
    function heartAdd(n, pop, name) {                                            // 💝 주인 선물 · 돌려주기
        n = Math.floor(+n || 0); if (n < 1) return; const w = wLoad(); if (!w) return;
        w.n += n; wLog(w, n, name || '💝 선물'); wSave(w); heartSet(w.n, pop ? n : 0);
    }
    const HEART_ERR = {
        noheart: c => `💗 하트가 모자라요${c != null ? ` (지금 ${c}개)` : ''}<br><small>📅 출석 도장을 찍으면 매일 하트 ${DAY}개</small>`,
        login: () => '🔐 구글 계정으로 로그인하거나<br>🏠 로그인 없이 다꾸할 때 하트를 쓸 수 있어요.',
        try: () => '🏪 상품점 시연 중에는 살 수 없어요.',
        network: () => '⚠ 하트를 쓰지 못했어요.<br>잠시 후 다시 해 주세요.'
    };
    const heartErrText = r => (HEART_ERR[r && r.error] || HEART_ERR.network)(r && r.coins);

    /* 👛 지갑 그림 (도련 12-11 '이쁜 손지갑' 시안 H · 분홍 가죽 덮개 + 금색 돌림 단추 + 바느질 땀) */
    const WALLET_SVG = `<svg class="ht-wsvg" viewBox="0 0 100 80" aria-hidden="true"><defs>
        <linearGradient id="htwB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9fb9"/><stop offset="1" stop-color="#f07198"/></linearGradient>
        <linearGradient id="htwF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb8cb"/><stop offset="1" stop-color="#ff87a8"/></linearGradient>
        <linearGradient id="htwG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#e8b44f"/></linearGradient></defs>
        <rect x="6" y="10" width="88" height="62" rx="10" fill="url(#htwB)" stroke="#d9577e" stroke-width="1.5"/>
        <rect x="10.5" y="14.5" width="79" height="53" rx="7" fill="none" stroke="#fff" stroke-width="1.1" stroke-dasharray="2.6 2.2" opacity=".75"/>
        <path d="M6 22Q6 10 18 10H82Q94 10 94 22V38Q94 56 74 56H26Q6 56 6 38Z" fill="#000" opacity=".18" transform="translate(0 3)"/>
        <path d="M6 22Q6 10 18 10H82Q94 10 94 22V38Q94 56 74 56H26Q6 56 6 38Z" fill="url(#htwF)" stroke="#d9577e" stroke-width="1.5"/>
        <path d="M10.5 22Q10.5 14.5 18 14.5H82Q89.5 14.5 89.5 22V37Q89.5 51.5 73 51.5H27Q10.5 51.5 10.5 37Z" fill="none" stroke="#fff" stroke-width="1.1" stroke-dasharray="2.6 2.2" opacity=".8"/>
        <path d="M14 13H86" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".28"/>
        <ellipse cx="50" cy="55" rx="7.5" ry="6.5" fill="url(#htwG)" stroke="#a87524" stroke-width="1.2"/>
        <rect x="47.2" y="50" width="5.6" height="10" rx="2.8" fill="#f5d27a" stroke="#a87524" stroke-width="1"/>
        <circle cx="47.5" cy="52.5" r="1.4" fill="#fff" opacity=".8"/></svg>`;
    /* 💗 n 한 벌 = 하트 + 숫자 (👛 지갑 · 🏪 기본상품점 같이 · 모양 = css/heart.css .ht-num · 도련 12-12) */
    /* 📅 그날 출석 도장으로 받은 하트 수 = 숨은 날 HIDDEN · 아니면 DAY (도련 12-12 · 드라이브에 따로 안 적어요 · 지갑 씨앗 + 그 달로 계산 · 지갑이 없으면 DAY) */
    const HD_MEMO = new Map();
    function heartDayOf(y, m, d) {                                              // m = 0 ~ 11
        const w = wLoad(); if (!w) return DAY;
        const ym = y + '-' + String(m + 1).padStart(2, '0'), k = w.s + '|' + ym;
        if (!HD_MEMO.has(k)) HD_MEMO.set(k, hiddenDays(w.s, ym));
        return HD_MEMO.get(k).includes(d) ? HIDDEN : DAY;
    }
    /* 💗 출석 도장 = 하트 테두리 + 그날 받은 하트 수 (도련 12-12 시안 · 모양 = css/heart.css .ht-stamp · 📅 달력 · 출석 도장판 같이) · 크기 = 감싼 칸의 font-size */
    const heartStampHtml = n => `<span class="ht-stamp"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.4C5.6 15.7 2.2 12.4 2.2 8.2a4.9 4.9 0 0 1 9.8-1.4a4.9 4.9 0 0 1 9.8 1.4c0 4.2-3.4 7.5-9.8 12.2z"/></svg><b>${n}</b></span>`;
    const heartNum = n => `<span class="ht-num"><i class="ht-h"></i><b class="ht-n">${n}</b></span>`;
    /* ---------- 💗 보이기 : ⏻ 옆 알약 ---------- */
    function pill() {
        let b = document.getElementById('heartPill');
        if (!b && document.body) {
            b = document.createElement('button'); b.type = 'button'; b.id = 'heartPill'; b.className = 'ht-pill'; b.hidden = true;
            b.setAttribute('aria-label', '내 지갑');
            b.innerHTML = WALLET_SVG + `<span class="ht-tag">${heartNum(0)}</span>`;   // 👛 분홍 가죽 덮개 지갑 + 덮개 위 하얀 이름표 💗 n (도련 12-11 시안 H)
            b.onclick = () => { if (window.walletOpen) walletOpen(); };   // 👛 지갑 (js/wallet.js · 도련 12-11)
            document.body.appendChild(b);
        }
        return b;
    }
    function heartSet(n, add) {
        HT.n = n; HT.hold = null; const b = pill(); if (!b) return;
        b.hidden = n == null; if (n == null) return;
        b.querySelector('.ht-n').textContent = n;
        if (add > 0) {
            const f = document.createElement('span'); f.className = 'ht-plus'; f.textContent = '+' + add; b.appendChild(f);
            b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');   // 하트 그림 = css/heart.css .ht-h setTimeout(() => f.remove(), 1400);
        }
    }
    /* ✨ 하트가 생겼어요 (도련 12-11 '빠져나갈 때 계산기가 있듯이 · 생길 때도 화면 가운데에 잘 보이게') : 큰 하트 톡 + '+n' + 가진 하트 세기 (전 → 후) → 작은 하트들이 ⏻ 옆 지갑으로 쏙
         ⭐ 하나만 있어요 (도련 12-30 '1개를 만들어두고 필요할때 가지고 와서 하트값만') = heartGain(받은 하트, 어디서, 확인, 팡) → 팡 = 1 이면 +n 이 보일 때 축하 반짝이 (🎉 숨은 날) · 확인 = 1 이면 [확인] 을 누를 때까지 떠 있어요 (갑자기 뜨는 것) · 없으면 저절로 닫혀요 (직접 눌러 받은 것) · 하트를 지갑에 넣은 뒤 부르기만 하면 돼요 (📅 js/attend.js · 🌈 js/stickershare.js)
         로그인 · 잠금 · 알림 창 · 앞의 연출이 떠 있으면 기다렸다가 차례로 · 같은 곳에서 온 것은 합쳐서 · 톡 = 바로 닫기 · 서버에 안 물어요 */
    const GAIN = []; let gainT = 0;
    const gainBusy = () => document.hidden || [...document.querySelectorAll('#driveGate, #lockScreen, #oneBlock, .note-dim, .ht-calc-dim, #arPop, #heartGain, #atFlipWrap, .bc-prog, #roomExit')].some(e => getComputedStyle(e).display !== 'none');
    function heartGain(n, what, ok, pop) {
        n = Math.floor(+n || 0); if (n < 1) return;
        what = String(what || '💗 하트를 받았어요'); const g = GAIN.find(x => x.what === what); if (g) g.n += n; else GAIN.push({ n, what, ok, pop });
        gainNext();
    }
    function gainNext() {
        if (gainT || !GAIN.length) return;
        if (gainBusy()) { gainT = setTimeout(() => { gainT = 0; gainNext(); }, 400); return; }
        const g = GAIN.shift(); gainShow(g.n, g.what, g.ok, g.pop); gainNext();
    }
    /* 🎉 팡~ 축하 반짝이 (도련 12-30 '50개로 보이는순간') = 카드 뒤에서 사방으로 · 끝나면 스스로 지워요 · 그림 파일 없음 */
    const BOOM = ['M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0Z', 'M12 21C5 16 1.500 12.500 1.500 8A5.300 5.300 0 0 1 12 6.300A5.300 5.300 0 0 1 22.500 8C22.500 12.500 19 16 12 21Z', 'M12 4a8 8 0 1 0 .01 0Z'], BOOM_C = ['#ffc94d', '#ff7fa8', '#ffffff', '#b79cf2', '#7fd6c2', '#ffd9e5'];
    function gainBoom(el) {
        const box = el.querySelector('.hg-box'); if (!box || !el.isConnected || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const b = el.querySelector('.hg-big').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.min(560, Math.max(innerWidth, innerHeight) * .46);
        const ring = document.createElement('i'); ring.className = 'hg-ring'; ring.style.left = x + 'px'; ring.style.top = y + 'px'; el.insertBefore(ring, box);
        for (let i = 0; i < 96; i++) {
            const s = document.createElement('i'), k = i % 5 === 0 ? 1 : i % 4 === 3 ? 2 : 0, z = k === 2 ? 9 + Math.random() * 9 : 20 + Math.random() * 30, a = (i / 96 + Math.random() * .03) * 6.283 * 3, r = R * (.36 + Math.random() * .64), dx = Math.cos(a) * r, dy = Math.sin(a) * r * .8, w = i % 6 === 0 ? 90 : 0;
            s.className = 'hg-bit'; s.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;margin:${-z / 2}px;color:${BOOM_C[i % BOOM_C.length]}`;
            s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${BOOM[k]}" fill="currentColor" stroke="#e58aa8" stroke-width="${k === 2 ? 0 : 1}" stroke-linejoin="round"/></svg>`;
            if (i % 5 < 3) el.insertBefore(s, box); else el.appendChild(s);
            const spin = (Math.random() - .5) * 260;
            s.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1, easing: 'cubic-bezier(.08,.75,.25,1)' }, { transform: `translate(${dx}px,${dy}px) scale(1) rotate(${spin * .7}deg)`, opacity: 1, offset: .42, easing: 'ease-in' }, { transform: `translate(${dx * 1.04}px,${dy + 34}px) scale(.45) rotate(${spin * .85}deg)`, opacity: .55, offset: .62 }, { transform: `translate(${dx * 1.06}px,${dy + 70}px) scale(1) rotate(${spin}deg)`, opacity: 1, offset: .78 }, { transform: `translate(${dx * 1.08}px,${dy + 130}px) scale(0) rotate(${spin * 1.1}deg)`, opacity: 0 }], { duration: 1700 + Math.random() * 700, delay: w, fill: 'both' }).onfinish = () => s.remove();
        }
        setTimeout(() => ring.remove(), 800);
    }
    function gainShow(n, what, ok, pop) {
        const to = Math.max(0, (HT.n || 0) - GAIN.reduce((t, x) => t + x.n, 0)), from = Math.max(0, to - n);   // 뒤에 기다리는 것은 그 차례에 세요
        if (HT.hold != null) heartSet(HT.hold);                                  // 👛 📅 출석 도장 = 결과창이 뜰 때 지갑에도 (heartStamp · 도련 12-19)
        const el = document.createElement('div'); el.id = 'heartGain'; el.className = 'hg-dim';
        el.innerHTML = `<div class="hg-box" role="status" aria-live="polite"><div class="hg-rays"></div><i class="ht-h hg-big"></i>`
            + `<b class="hg-plus">+${n}</b><div class="hg-what">${htmlEsc(what)}</div>`
            + `<div class="hg-count"><span>가진 하트</span><i class="ht-h"></i><em>${from}</em></div>${ok ? '<button type="button" class="hg-ok">확인</button>' : ''}</div>`;
        document.body.appendChild(el); document.body.classList.add('hg-on');   // 지갑은 연출 위로 (하트가 들어가는 게 보여요)
        const em = el.querySelector('.hg-count em'), t0 = performance.now() + 700, dur = 900;
        const tick = now => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / dur)); em.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); else em.classList.add('hg-done'); };
        requestAnimationFrame(tick);
        let gone = false;
        const fly = () => {                                                      // 작은 하트들이 지갑으로
            const box = el.querySelector('.hg-big'), pill = document.getElementById('heartPill'); if (!box || !pill || pill.hidden) return;
            const a = box.getBoundingClientRect(), b = pill.getBoundingClientRect();
            for (let i = 0; i < 7; i++) {
                const h = document.createElement('i'); h.className = 'ht-h hg-fly';
                h.style.left = (a.left + a.width / 2) + 'px'; h.style.top = (a.top + a.height / 2) + 'px';
                h.style.setProperty('--dx', (b.left + b.width / 2 - a.left - a.width / 2) + 'px'); h.style.setProperty('--dy', (b.top + b.height / 3 - a.top - a.height / 2) + 'px');
                h.style.setProperty('--wx', ((i - 3) * 22) + 'px'); h.style.animationDelay = (i * 60) + 'ms';
                document.body.appendChild(h); setTimeout(() => h.remove(), 1100 + i * 60);
            }
            setTimeout(() => { pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop'); }, 800);
        };
        const close = () => { if (gone) return; gone = true; fly(); el.classList.add('hg-out'); setTimeout(() => el.remove(), 350); setTimeout(() => { if (!document.getElementById('heartGain')) document.body.classList.remove('hg-on'); }, 1600); };
        if (ok) el.querySelector('.hg-ok').onclick = close; else { el.onclick = close; setTimeout(close, pop ? 3600 : 2600); }
        if (pop) setTimeout(() => gainBoom(el), 330);   // +n 이 톡 커지는 순간
    }
    /* 💗 하트 계산기 (사기 전 확인 · 도련 12-08) : n = 쓸 하트 · what = 상품 이름 · pre = 미리 받는 중 (Promise · 없으면 줄 안 보여요) → true = ❤확인 · false = 취소 */
    function heartAsk(n, what, pre) {
        n = Math.floor(+n || 0); if (n < 1) return Promise.resolve(true);
        const old = document.getElementById('heartCalc'); if (old) old.remove();
        const el = document.createElement('div'); el.id = 'heartCalc'; el.className = 'ht-calc-dim';
        const esc = htmlEsc;   // 🧰 js/util.js 한 곳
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
    /* 알약 숫자 = 로그인 · 🏠 로그인 없이가 정해지면 · 다시 보이면 (설정을 다시 읽었을 수 있어요 · 요청 없음) */
    function heartWake() { const d = dv(); if (!d || !(d.ready || d.guest)) return false; heartStatus(); return true; }
    (function wait() { if (!heartWake()) setTimeout(wait, 1500); })();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') heartWake(); });

    Object.assign(window, { heartNum, heartDayOf, heartStampHtml, heartAsk, heartUse, heartAdd, heartPrice, heartStatus, heartStamp, heartSpend, heartRefund, heartSet, heartErrText, heartLog, heartUnstamp, heartGain, heartNow: () => HT.n });
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['heart'] = true;
