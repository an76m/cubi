/* 말랑달콤 다이어리 - js/savebadge.js
   ☁ 저장 경고 알림 : 만료 · 공간 꽉 참 · 실패일 때만
   쓰는 부품 : drive · app · devsave · gate · drvnet · drvsave */

        /* ☁ 경고 알림 : 평소 저장은 알리지 않아요 · 게스트 · 로그인 만료 · 공간 꽉 참 · 저장 실패처럼 눌러야 하는 것만 떠요
           (로그인 만료 · 공간 · 실패 경고는 해결될 때까지 떠 있음) */
        let badgeLast = null, badgeTimer = null;
        function updateBadge() {
            const el = document.getElementById('driveBadge');
            if (!el) return;
            let text = '', warn = false, stay = false;
            if (drive.guest && typeof LOCAL_TEST !== 'undefined' && LOCAL_TEST) { text = ''; }   // 💻 로컬 테스트 : 이 브라우저에 저장 중이라 알림 없음 (녹화에도 안 찍혀요)
            else if (drive.guest) { text = '☁ 저장 안 됨 · 눌러서 로그인'; warn = true; }
            else if (!drive.ready) { return; }
            else if (drive.needAuth) { text = '⚠ 로그인이 만료됐어요 · 눌러서 다시 연결'; warn = true; stay = true; }
            else if (drive.full) { text = '⚠ 드라이브 공간이 꽉 찼어요 · 이 기기에 보관 중'; warn = true; stay = true; }
            else if (drive.error) { text = '⚠ 저장 실패 · 눌러서 다시 시도'; warn = true; stay = true; }
            /* 평소 저장(저장 중 · 대기 · 저장됨)은 알리지 않아요 : 몇 초마다 저장해서 자꾸 떠요 → 손이 필요한 문제만 보여요 */
            if (!text) { badgeLast = ''; clearTimeout(badgeTimer); el.classList.remove('show'); return; }
            if (text === badgeLast) return;                       // 바뀐 게 없으면 가만히
            badgeLast = text;
            el.textContent = text;
            el.classList.toggle('warn', warn);
            el.classList.add('show');
            clearTimeout(badgeTimer);
            if (!stay) badgeTimer = setTimeout(() => el.classList.remove('show'), warn ? 4000 : 2600);
        }
        async function onBadgeClick() {
            if (drive.guest) {
                const yes = await showMsg('구글 계정으로 로그인할까요?<br><span style="font-size:12px;color:#777;">' + (window.dvOn && dvOn() ? '이 브라우저에 쓴 일기는' : '게스트로 쓴 일기는') + ' 로그인한 뒤 내 드라이브로 옮길지 물어볼게요.</span>', true);
                if (yes) showGate('login', '☁ 구글 계정으로 로그인해 주세요.');
            } else if (drive.needAuth) {
                try { await requestToken('select_account'); await flushUpload({ force: true }); }
                catch (e) { showMsg('⚠ ' + driveErrorText(e)); }
            } else if (drive.error || drive.dirty) {
                flushUpload({ force: true });
            }
        }
        function driveErrorText(e) {
            const t = (e && (e.type || e.error || e.message)) || '';
            if (t === 'popup_closed') return '로그인 창이 닫혔어요. 다시 시도해 주세요.';
            if (t === 'popup_failed_to_open') return '팝업이 차단됐어요. 팝업을 허용한 뒤 다시 눌러 주세요.';
            if (t === 'scope') return '구글 허용 화면의 <b>드라이브 권한 두 칸을 모두</b> 체크해야 일기를 저장할 수 있어요. 다시 시도해 주세요.';
            if (t === 'access_denied') return '권한이 거부됐어요. 다시 시도해 주세요.';
            if (t === 'timeout') return '응답이 없어요. 다시 시도해 주세요.';
            if (t === 'corrupt') return '저장된 파일을 읽을 수 없어요. 데이터 보호를 위해 덮어쓰지 않았어요. 구글 드라이브 폴더를 확인해 주세요.';
            return '연결에 실패했어요. (' + t + ')';
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['savebadge'] = true;
