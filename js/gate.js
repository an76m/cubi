/* 말랑달콤 다이어리 - js/gate.js
   🚪 로그인 화면 : 보이기 · 책상으로 넘어가기 · 그림에 카드 맞추기
   쓰는 부품 : abfloat · deskfly · deskgd · deskhit · desktry · deskvol · stktray */

        /* ---------- 화면(UI) ---------- */
        function showGate(state, msg) {
            const g = document.getElementById('driveGate'), c = g.querySelector('.gate-card'), m = document.getElementById('gateMsg');
            if (!m) return;
            g.style.display = 'flex'; g.classList.remove('leave');
            if (state === 'login') gateOpened = false;                              // 🚪 로그인 화면을 봤으면 닫힐 때 문이 열려요
            msg = String(msg || '').replace(/^\s*☁\s*/, '');                    // 🎀 구름 글자 대신 하트 세 개가 기다려 줘요
            if (g.dataset.state !== state || m.innerHTML !== msg) { rePop(c, 'gate-swap'); }   // 같은 카드 안에서 스르륵 바뀌어요
            g.dataset.state = state;
            m.innerHTML = msg;
            const login = state === 'login';
            document.getElementById('gateLoginBtn').style.display = login ? 'flex' : 'none';
            document.getElementById('gateGuestBtn').style.display = login ? 'flex' : 'none';
            const rb = document.getElementById('gateRetryBtn'); if (rb) rb.style.display = state === 'stop' ? '' : 'none';
            requestAnimationFrame(gateFit);
        }
        /* 🚪 → 🪑 (도련 10-26) : 💻 PC · 아이패드 = 로그인하면 문 쪽으로 다가가며 빛 → 빈 책상 위에 다이어리 (📱 폰은 지금 그대로)
           - 앱을 켜고 처음 한 번만 (백업 · 불러오기 진행 표시로 덮개를 다시 쓸 때는 그냥 닫혀요)
           - 폰 / 넓은 화면 = 화면의 짧은 쪽 600px (폰은 가로로 돌려도 폰) */
        let gateOpened = false;                                                  // showGate 보다 먼저 (처음 켤 때 'wait' → 자동 로그인도 문이 열려요)
        const deskWide = UI.wide;                                       // 🪑 책상을 펼 수 있는 화면 (js/uimode.js)
        /* 🪑 화면 = 기기로만 (도련 11-12 · 고르기 영구 삭제) : 💻 PC · 📲 패드 = 늘 책상 · 📱 폰 = 늘 하단 메뉴 (js/uimode.js UI.wide) */
        const deskUse = deskWide;
        function deskSync() {
            const H = document.documentElement, on = deskUse() || (window.deskTryOn && deskTryOn());
            H.classList.toggle('desk-wide', deskWide());
            H.classList.toggle('desk-on', on);
            if (window.dtrHome) dtrHome();                                     // 🍽 오늘 쓸 스티커 버튼 자리도 모드를 따라가요 (js/stktray.js)
        }
        function hideGate() {
            const g = document.getElementById('driveGate');
            if (gateOpened || !deskUse() || g.style.display === 'none' || calmMotion()) { gateOpened = true; g.classList.remove('leave'); g.style.display = 'none'; return; }
            gateOpened = true;
            g.classList.add('leave');
            setTimeout(() => { if (!g.classList.contains('leave')) return; g.classList.remove('leave'); g.style.display = 'none'; }, 2200);
        }
        window.addEventListener('resize', deskSync); deskSync();
        /* 🪑 다이어리를 펴 둔 동안 책상 빈 곳을 톡 = 다이어리를 책상에 다시 내려놓아요 (js/deskfly.js deskCloseDiary · 펴기는 책상 위 다이어리를 톡) */
        let deskDownXY = null;
        document.addEventListener('pointerdown', ev => { deskDownXY = [ev.clientX, ev.clientY]; }, true);
        document.addEventListener('pointerup', ev => {
            const H = document.documentElement, abUp = H.classList.contains('ab-up');   // 📒 🤍 책상에서 띄운 스티커첩도 다이어리와 같아요 (js/abfloat.js abUpLand · 도련 11-22)
            if (UI.menu() || !(H.classList.contains('desk-show') || abUp) || !deskDownXY) return;
            if (Math.hypot(ev.clientX - deskDownXY[0], ev.clientY - deskDownXY[1]) > 8) return;   // 끌기는 아니에요
            const t = ev.target;
            if (t.closest && t.closest('.diary-book, .toolbar, .modal, .drive-gate, #dskLayer, #abUpHost, button, input, textarea, select, a, [contenteditable]')) return;
            if (t !== document.body && t !== H && !(t.classList && (t.classList.contains('diary-wrapper') || t.classList.contains('desk-bg') || t.classList.contains('desk-stage')))) return;
            if (window.dkwAteAt && Date.now() - dkwAteAt < 450) return;           // ✋ 이 톡은 손에 든(마우스에 붙은) 문구 내려놓기였어요 (js/deskgd.js · 도련 11-12)
            if (!H.classList.contains('dk-bgon') && window.dkVolTapAt && dkVolTapAt(ev.clientX, ev.clientY)) return;   // 📔 떠 있는 동안 책상의 다른 다이어리 톡 = 그 다이어리로 (js/deskvol.js)
            if (!H.classList.contains('dk-bgon') && window.deskTapAt && deskTapAt(ev.clientX, ev.clientY)) return;   // 접힌 채 떠 있어 책상이 보이면 = 옆 소품 톡 = 그 소품의 기능 (js/desk.js)
            if (H.classList.contains('dk-bgon')) return;                         // 📔 다이어리모드 = 밖 톡으로는 안 나가요 · 오른쪽 위 ✕ 로만 (도련 11-15 · 묻고 닫기 js/deskmenu.js dkModeExit)
            if (abUp && window.abUpAll) abUpAll();                               // 📒 🤍 책상이 보이면 = 띄운 스티커첩 모두 제자리로 (펼친 책도 덮고 · 도련 11-23) · 📔 다이어리를 펴 바탕이 깔렸으면 위에서 이미 그대로 (✕ 로만)
            if (H.classList.contains('desk-show') && window.deskCloseDiary) deskCloseDiary();
        });
        /* 🚪 로그인 화면 그림 속 레이스 알림판에 카드를 붙여요 (도련 10-26 · css .gate-art)
           그림은 화면을 꽉 채우고(cover) · 알림판 자리(그림 픽셀)를 화면 자리로 바꿔 카드 가운데를 맞추고 · 카드가 타원 안에 들어가게 줄여요 */
        const GATE_ART = {                                                      // ob : 레이스까지 포함한 알림판 바깥 (그림 픽셀) · 화면에 다 보이는 만큼 그림을 키워요 (커튼은 반쯤 잘려도 돼요 · 도련 10-26)
            wide: { w: 1672, h: 941, cx: 835, cy: 516, ow: 895, oh: 488, obw: 1150, bot: 850, z: .92 },   // z : 💻 가로는 조금 줌아웃 (커튼 묶은 리본까지 · 도련 10-26)
            tall: { w: 941, h: 1672, cx: 471, cy: 809, ow: 498, oh: 838, obw: 630, bot: 1310, z: 1 }
        };
        function gateFit() {
            const g = document.getElementById('driveGate'), c = g && g.querySelector('.gate-card');
            if (!c || g.style.display === 'none') return;
            g.classList.add('gate-art');
            const W = innerWidth, H = innerHeight, A = W / H < 1 ? GATE_ART.tall : GATE_ART.wide;
            const s = Math.max(W / A.w, H / A.h, Math.min(W / A.obw, H / A.bot) * A.z);   // 위 커튼부터 알림판 아래 레이스까지 화면에 (도련 10-26) · 꽉 채우기(cover)보다 작아지지는 않게
            const bx = Math.min(0, Math.max(W - A.w * s, W / 2 - A.cx * s)), by = Math.min(0, Math.max(H - A.h * s, H - A.bot * s));   // ↔ 알림판은 가로 가운데 · ↕ 그림 위(커튼)부터 · 알림판 아래가 잘리면 그만큼만 올려요
            g.style.backgroundSize = `${A.w * s}px ${A.h * s}px`; g.style.backgroundPosition = `${bx}px ${by}px`;
            const ow = A.ow * s, oh = A.oh * s;
            c.style.left = (bx + A.cx * s) + 'px'; c.style.top = (by + A.cy * s) + 'px'; g.style.transformOrigin = `${bx + A.cx * s}px ${by + (A.cy + 40) * s}px`;   // 🚪 문 열 때 다가가는 곳 (알림판 조금 아래 = 문 가운데)
            c.style.setProperty('--gs', 1);
            const cw = c.offsetWidth, ch = c.offsetHeight; if (!cw || !ch) return;
            const k = Math.min(1.8, Math.sqrt(1.25 / ((cw / ow) ** 2 + (ch / oh) ** 2)));   // 알림판 끝에 닿을 만큼 크게 (네모 카드의 모서리 = 타원 둘레)
            c.style.setProperty('--gs', k.toFixed(3));
        }
        window.addEventListener('resize', () => requestAnimationFrame(gateFit)); requestAnimationFrame(gateFit);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['gate'] = true;
