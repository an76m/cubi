/* 말랑달콤 다이어리 - js/login.js
   🚪 로그인 · 로그아웃 · 구경만 : 앱이 켜지는 순서
   쓰는 부품 : drvname · drive · gate · prod · drvload · savebadge · devsave */

        async function postLoginTasks() {
            await recoverPendingBackup();
            if (window.dzSetPush) setTimeout(() => dzSetPush(), 9000);   // ⚙ 지난번에 못 올린 도안앱 설정 (바뀐 게 없으면 요청 0)
            if (window.dwSync) setTimeout(() => dwSync(), 3000);              // 📍 이 기기 임시보관 = 설정 칸과 맞추기 (다를 때만 · js/tempsave.js)
            if (window.schedKick) schedKick();                               // 🗓 되살린 것 (처음 선물 남은 일 …) 이어 하기 (js/sched.js)
            openMark();                                                      // 🔌 이 기기가 열었어요 (먼저 켜 둔 기기는 멈춰요)
            if (window.dkFix) dkFix();                                       // 📕 마지막으로 꾸민 펼침면으로 (js/dypage.js)
            if (window.deskLoginShow) deskLoginShow();                       // 📔 로그인하면 늘 다이어리 겉표지 (js/desk.js)
            if (window.noticeLogin) noticeLogin();                           // 📢 새 공지가 있을 때만 (js/service.js)
            if (drive.newbie && window.welcomeSoon) welcomeSoon();           // 👋 처음 온 사람 도움말 = 바로 (js/welcome.js)
        }

        /* ---------- 시작 / 로그인 / 로그아웃 ---------- */
        function waitForGoogle(ms) {
            return new Promise(resolve => {
                const t0 = Date.now();
                (function poll() {
                    if (window.google && google.accounts && google.accounts.oauth2) return resolve(true);
                    if (Date.now() - t0 > ms) return resolve(false);
                    setTimeout(poll, 100);
                })();
            });
        }
        function driveClientMake() {
            if (drive.client || !(window.google && google.accounts && google.accounts.oauth2)) return !!drive.client;
            drive.client = google.accounts.oauth2.initTokenClient({
                client_id: GOOGLE_CLIENT_ID,
                scope: DRIVE_SCOPE,
                callback: (r) => { if (pendingToken) (r && r.error) ? pendingToken.err(r) : pendingToken.ok(r); },
                error_callback: (e) => { if (pendingToken) pendingToken.err(e); }
            });
            return true;
        }
        /* 🛑 켤 때 못 받으면 멈춤 (도련 11-25 · 1 → 2 : 몇 번 다시 해 본 뒤 · 예전 것으로 열지 않아요) : 어디가 안 되는지 + [🔄 다시 시도] (새로고침 = 깃허브 · 상품 · 구글 모두 다시 확인)
           이미 연 앱이 쓰는 동안 못 올린 것은 멈추지 않아요 (이 기기에 보관 + 다시 올리기 · flushUpload) */
        function bootStop(where) {
            showGate('stop', `⚠ <b>${where}</b>에 연결하지 못했어요.<br>인터넷 연결을 확인해 주세요.<br><span style="font-size:12px;color:#777;">다이어리가 잘못 저장되지 않도록 멈춰 두었어요.</span>`);
            const e = new Error('stop'); e.type = 'stop'; return e;
        }
        async function initDrive() {
            /* 🚪 첫 화면 (도련 11-09) : ☁ 구글로 로그인했던 기기 = 창 없이 바로 · 🏠 로그인 없이 쓰는 사람 = 열 때마다 첫 화면 (구글 로그인을 늘 권해요 · 이어 쓰기는 '로그인 없이 다꾸하기') */
            if (typeof LOCAL_TEST !== 'undefined' && LOCAL_TEST && typeof localTestStart === 'function') { await localTestStart(); return; }   // 💻 내 컴퓨터(localhost) : 로그인 없이 · 이 브라우저에 저장 (js/localtest.js)
            if (GOOGLE_CLIENT_ID.startsWith('YOUR_CLIENT_ID')) {
                showGate('config', '⚙ 코드 맨 위의 <b>GOOGLE_CLIENT_ID</b>에<br>발급받은 OAuth 클라이언트 ID를 넣어 주세요.');
                return;
            }
            showGate('wait', '☁ 구글 드라이브에 연결하는 중…');
            if (window.PROD_READY && !window.PROD_LIST) await PROD_READY;      // 🚪 처음 기기는 로그인 화면 먼저 (읽기 · 로그인 없이 는 목록을 기다려요 · 도련 12-31)   // 🧁 상품 서버부터 (도련 11-25 · 모두 확인한 뒤에 첫 화면 · 못 받으면 PROD_OFF = 가진 것만 · 12-07)
            const fileHint = location.protocol === 'file:'
                ? '<br><br><span style="font-size:12px;color:#d6487f;">이 파일이 <b>file://</b>로 열려 있어요. 구글 로그인은 https 주소(GitHub Pages 등)나 localhost에서만 동작해요.</span>' : '';
            if (!(await waitForGoogle(10000))) {
                if (fileHint) showGate('login', '구글 로그인 스크립트를 불러오지 못했어요.' + fileHint); else bootStop('구글 로그인');
                return;
            }
            driveClientMake();
            /* 이전에 로그인한 적이 있으면 창 없이 자동 로그인 시도 */
            let authed = false;
            try { authed = localStorage.getItem(AUTH_FLAG_KEY) === '1'; } catch (e) {}
            if (authed) {
                let tok = false;
                try { await requestToken('none'); tok = true; await loadFromDrive(); hideGate(); postLoginTasks(); return; }
                catch (e) { if (e && e.type === 'corrupt') { showGate('login', driveErrorText(e)); return; } if (tok) { if (e && e.type !== 'stop') bootStop('구글 드라이브'); return; } }   // 🛑 로그인은 됐는데 읽기를 못 했어요 = 로그인 화면 말고 멈춤 (도련 11-25)
            }
            showGate('login', fileHint.replace(/^<br><br>/, ''));               // 설명은 두 버튼 안에 있어요
        }
        async function driveLogin() {
            if (drive.local && window.dvLogin) return dvLogin();                   // 🏠 이 브라우저로 쓰다가 구글로 (js/devsave.js)
            if (!drive.client && !driveClientMake() && await waitForGoogle(10000)) driveClientMake();   // 이 브라우저로 열었으면 구글 준비가 아직이에요
            showGate('wait', '☁ 구글 로그인 중이에요…<br>잠시만 기다려 주세요');      // 계정을 고른 뒤에도 보이는 글이라 '고르세요' 대신 (도련 10-21)
            let tok = false;
            try { await requestToken('select_account'); tok = true; showGate('wait', '☁ 다이어리를 불러오는 중이에요…<br>잠시만 기다려 주세요'); await loadFromDrive(); hideGate(); await postLoginTasks(); }
            catch (e) { if (tok && !(e && e.type === 'corrupt')) { if (!(e && e.type === 'stop')) bootStop('구글 드라이브'); } else showGate('login', driveErrorText(e)); return; }
            if (window.dvAfterLogin) dvAfterLogin();                              // 🏠 로그인 없이 쓰던 기기도 이제 드라이브로 열려요
        }
        function enterGuestMode() {
            drive.guest = true; drive.ready = false;
            if (typeof collGuestStart === 'function') collGuestStart();    // 게스트 모음은 이 기기에 (js/coll.js)
            applyLoadedData();                                              // 이 기기에 저장한 게스트 설정으로 다시 그려요 (고르기 전엔 처음 값이라 · 📔 다이어리 · 🌈 배경지 · 🧱 벽지도 여기서)
            hideGate(); updateBadge();
        }
        async function driveLogout() {                                          // 🚪 로그아웃 = 계정 바꾸기 (도련 12-02 : 이 기기 기록 지우기 체크는 없앴어요 · 기기 사본은 계정마다 따로라 섞이지 않아요 · 자세한 지우기 = 📊 상황판)
            const yes = await showMsg('로그아웃할까요?', true);
            if (!yes) return;
            try { if (!turn) saveData(false); } catch (e) {}                   // 쓰던 글도 메모리에
            while (drive.ready && !drive.guest && !drive.wiped && !drive.stopped && (drive.dirty || drive.uploading)) {   // ☁ 다 올린 뒤에만 로그아웃 (못 올리면 다시 시도 · 취소)
                if (window.bcProg) bcProg('☁ 저장하는 중', '드라이브에 올리고 있어요');
                let ok = false; try { ok = await flushUpload(); } catch (e) {}
                if (window.bcProgOff) bcProgOff();
                if (ok && !drive.dirty) break;
                if (!(await showAsk('☁ 아직 저장하지 못한 게 있어요.<br><span style="font-size:12px;color:#777;">인터넷 연결을 확인해 주세요.</span>', '다시 시도', '취소'))) return;
            }
            try { localStorage.removeItem(AUTH_FLAG_KEY); } catch (e) {}
            location.reload();
        }

        /* 로그인 토큰이 곧 만료되면 화면이 켜져 있을 때 미리 갱신 (꺼진 상태에서는 갱신이 안 될 수 있음) */
        async function refreshTokenIfNeeded() {
            if (!drive.ready || drive.guest || drive.uploading || document.hidden || !drive.client) return;
            if (drive.token && Date.now() < drive.expiresAt - 10 * 60 * 1000) return;
            try { await requestToken('none'); updateBadge(); } catch (e) {}
        }
        setInterval(refreshTokenIfNeeded, 5 * 60 * 1000);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['login'] = true;
