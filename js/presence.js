/* 말랑달콤 다이어리 - js/presence.js
   👥 접속 신호 : 로그인한 사람이 다이어리를 쓰는지 말랑달콤 서버 회원 목록에 🟢 on / ⚪ off 를 남겨요 (🎛 관리센터 👥 회원 탭)
   쓰는 부품 : fbase · stickershare · arrival · dash · drive · drvnet · wall
   - 서버 = 말랑달콤 서버 /member (도구/말랑달콤서버/member.js · 도련 12-09 '회원목록도 옮겨줘' · 예전 '말랑달콤 사람들' 앱스크립트와 같은 모양) · 주소 MEMBER_API_URL (비어 있으면 아무것도 안 보내요)
   - 신호는 딱 세 가지 (사람이 많아도 서버가 바쁘지 않게)
       ① 로그인해서 다이어리가 열리면 '들어왔어요' → on
       ② '나가요' 는 따로 안 보내요 (도련 12-30 요청 줄이기) = 켜져 있는 동안 이어 둔 연결 (js/onedev.js liveOn) 이 끊긴 걸로 관리센터가 알아요
       ③ 열어 둔 동안 3시간마다 '아직 있어요' (3시간이 넘도록 신호가 없으면 서버가 off 로 봐요)
     다른 탭 · 앱으로 잠깐 다녀오는 건 신호를 보내지 않아요
   - 보내는 건 구글 로그인 확인용 정보와 기기 종류(PC · 휴대폰 · 태블릿)뿐 (이메일 · 일기 내용은 보내지 않아요)
   - '들어왔어요' · '아직 있어요' 의 답으로 내 저금 코드를 받아요 → prCode (js/piggy.js) · 🐷 저금 선물은 없어요 (도련 12-13 영구삭제 · 저금 = 후원만)
   - 🖼️ 배경화면 : 로그인 신호의 답 walls 로 '내가 받은 배경화면'을 맞추고(wlSetMine) · 도착 신호 w 는 링크 창(wlGift)으로 보여 줘요 (js/wall.js)
   - 🎁 선물 도착 : 주인이 🎁 아이템 주기(이벤트 선물)를 하면 서버에 도착 신호가 남아요 → 💗 · 🎁 · 🖼️ 를 알림 창 하나로 보여 줘요 (js/arrival.js 의 arPush)
       신호는 다이어리가 '받아서 저장했어요' 하고 알릴 때까지 서버에 남아 있어요 → 다이어리를 안 쓰는 동안 받은 선물도, 접속하면 바로 떠요
       🔔 선물 벨 (js/fbase.js) : 주인이 선물을 주는 순간 파이어스토어가 벨을 울려 줘요 → 그때 한 번만 물어봐요 (로그인 확인 없이 회원번호로 · 아주 가벼워요)
       벨이 안 될 때(연결 안 됨 · 하루 무료량) = 다이어리로 돌아오는 순간 · 켤 때 · 3시간마다 here 의 답으로 (10분마다는 없앴어요 · 도련 11-13)
   - 🎁 캡슐 스티커 첫 선물은 여기서 받지 않아요 (도련 11-06 · 상품공방 '처음받기' · js/deskgift.js giftEnsure)
   - 게스트는 보내지 않아요
   ※ 이 파일이 없어도 다이어리는 정상 동작 */

        const MEMBER_API_URL = MALANG_SERVER + '/member';   // ← 말랑달콤 서버 회원 목록 (🖼️ 배경화면은 안 써요 = 빈 목록)
        const PR_EVERY = 3 * 60 * 60 * 1000;            // 3시간
        const pr = { last: 0, me: '', code: '', gLast: 0, gBusy: false };
        window.memberMe = () => pr.me;   // 🧪 상황판 테스트 (내 주민증 지우기 · js/dash.js)
        /* 🧨 새 사용자로 처음부터 (📊 상황판 · js/settings.js wipeAsNew · 도련 12-07) : 말랑달콤 서버 회원 목록에서 내 기록만 지워요 (회원 줄 · 선물 신호 · 저금 · 지급 기록 · 서버가 구글 로그인으로 누구인지 확인 · 남의 것은 못 지워요) · 그 뒤로 이 창은 더 안 보내요 */
        window.prForget = async () => {
            pr.stop = true; if (!MEMBER_API_URL) return { ok: true };
            await ensureToken();
            const r = await fetch(MEMBER_API_URL, { method: 'POST', body: JSON.stringify({ action: 'forget', token: drive.token }) });
            return await r.json();
        };
        /* 🚪 가입은 우리나라에서만 (도련 2027-01-02) : 처음 온 사람만 서버에 한 번 물어봐요 (js/drvload.js · js/devsave.js) · 말랑달콤 폴더가 있는 사람 (이미 회원) = 안 물어봐요 → 여행 가서도 그대로
           외국 + 회원 아님 = 아무것도 없는 흰 화면 (blank.html) · 그 사람 드라이브 · 회원 목록에는 아무것도 안 남아요 · 서버가 답이 없으면 (5초) = 그냥 열려요 */
        window.joinGate = async token => {
            try {
                const c = new AbortController(), t = setTimeout(() => c.abort(), 5000), r = await fetch(MEMBER_API_URL, { method: 'POST', body: JSON.stringify({ action: 'gate', token: token || '' }), signal: c.signal }), j = await r.json(); clearTimeout(t);
                if (!j || j.ok || j.error !== 'abroad') return;
            } catch (e) { return; }
            location.replace('blank.html'); await new Promise(() => {});     // 여기서 끝 (뒤의 일은 아무것도 안 해요)
        };
        const prOk = () => MEMBER_API_URL && !pr.stop && typeof drive !== 'undefined' && drive.ready && !drive.guest;
        function prDevice() {
            const ua = navigator.userAgent;
            if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return '태블릿';
            return /Mobi|iPhone|Android/i.test(ua) ? '휴대폰' : 'PC';
        }
        const prHereSoon = () => !pr.last && prOk();                         // 첫 'here' 를 아직 안 보냈어요 (🔥 fbase.js 가 기다렸다가 같이 받아요)
        window.prHereSoon = prHereSoon;
        async function prHere() {
            if (!prOk()) return;
            pr.last = Date.now();
            try { await ensureToken(); } catch (e) { pr.last = Date.now() - PR_EVERY + 30000; return; }          // 못 닿으면 30초 뒤 다시 (3시간을 기다리면 선물을 늦게 받아요)
            const fb = !!(window.fbHereBegin && fbHereBegin());                // 🔥 파이어스토어 출입증도 같이 받기 (도련 11-25 · 앱스크립트 요청 2번 → 1번 · js/fbase.js fbFromHere)
            try {
                const res = await srvFetch(MEMBER_API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'here', token: drive.token, dev: prDevice() }, drive.newbie ? {} : { old: 1 }, fb ? { fb: 1 } : {}, window.sgbUpOnce && sgbUpOnce() ? { sh: 1 } : {})) });
                const j = await res.json();
                if (fb) fbFromHere(j);
                if (!(j && j.ok) && !(j && j.error === 'abroad')) pr.last = Date.now() - PR_EVERY + 30000;
                if (j && j.ok && typeof wlSetMine === 'function') wlSetMine(j.walls);          // 🖼️ 내가 받은 배경화면 (js/wall.js)
                if (j && j.ok && j.me) pr.me = String(j.me);
                if (j && j.ok && j.earn && window.sgbEarnIn) sgbEarnIn(j.earn);                 // 💗 스티커 공유로 받은 하트 (js/stickershare.js)
                if (j && j.ok && j.code) { pr.code = String(j.code); try { localStorage.setItem('malang_code', pr.code); } catch (e) {} }   // 🛍️ 문구점 주문에 저금 코드를 같이 적으려고 (shop/shop.js)
                if (j && j.ok && j.gift) prGift(j.gift);
            } catch (e) { pr.last = Date.now() - PR_EVERY + 30000; if (fb) fbFromHere(null); }
        }

        /* 🎁 선물 도착 신호 물어보기 (가벼운 GET · 답 : { gift: { s · c · w … } | '' }) */
        async function prGiftAsk(bell) {
            if (!pr.me || pr.gBusy || (!bell && document.hidden) || !prOk()) { if (bell) pr.gAgain = true; return; }
            pr.gBusy = true; pr.gLast = Date.now();
            try {
                const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);         // 응답이 안 오면 포기하고 다음에 다시 (영원히 기다리지 않아요)
                const res = await fetch(MEMBER_API_URL + '?action=gift&u=' + encodeURIComponent(pr.me), { credentials: 'omit', signal: ctl.signal });
                clearTimeout(tm);
                const j = await res.json();
                if (j && j.ok && j.gift) prGift(j.gift);
            } catch (e) {}
            pr.gBusy = false;
            if (pr.gAgain) { pr.gAgain = false; setTimeout(() => prGiftAsk(true), 1500); }   // 묻는 사이 벨이 또 울렸으면
        }
        const prBell = () => typeof fbBellOn === 'function' && fbBellOn();
        function prGift(g) {                                  // g : { s : { all | 이름: [끝나는 날, 늘어남, 더한 일수] }, c: [더한 하트, 지금 하트], w: { 배경화면 번호: [이름, 링크] }, n: 신호 번호 } (받은 것만 들어 있어요)
            if (typeof arPush === 'function') arPush(g);                           // 저장 → 서버에 '받았어요' → 도착 창 하나 (js/arrival.js)
        }
        /* ⏱ 벨이 안 될 때 10분마다 묻던 것은 없앴어요 (도련 11-13 · 앱스크립트 부담 줄이기) : 선물 표시는 받아 갈 때까지 남아 있어서 못 받는 일은 없어요
           → 🔔 벨 · 앱 켤 때(here 의 답) · 돌아올 때(visibilitychange · focus) · 인터넷 다시 연결 · 3시간마다 here 의 답으로 받아요 */
        document.addEventListener('visibilitychange', () => { if (!prBell() && !document.hidden && Date.now() - pr.gLast >= 10000) prGiftAsk(); });   // 다이어리로 돌아오면 바로
        window.addEventListener('focus', () => { if (!prBell() && Date.now() - pr.gLast >= 10000) prGiftAsk(); });
        window.addEventListener('online', () => { if (!pr.me) prHere(); else prGiftAsk(); });                                       // 인터넷이 다시 연결되면 바로
        const prFirst = setInterval(() => {                                                 // ① 로그인되면 곧바로
            if (typeof drive !== 'undefined' && drive.ready && drive.guest) { clearInterval(prFirst); if (typeof wlSetMine === 'function') wlSetMine([]); return; }   // 게스트는 선물 없음
            if (prOk()) { clearInterval(prFirst); if (!pr.last) prHere(); }
        }, 1000);
        setInterval(() => { if (Date.now() - pr.last >= PR_EVERY) prHere(); }, 15000);      // ③ 그 뒤로 3시간마다
