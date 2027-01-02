/* 말랑달콤 다이어리 - js/roomexit.js
   🚪 내 방 나가기 = 🌙 잠들기 (도련 11-23 · 12-04 = 왼쪽 아래 ⏻ 전원 버튼 rxPower · 앱 어디서나 늘 보여요)
   쓰는 부품 : roomwin · doll-base-edit · doll-room · ownuse · pend · phonepaint · pref
   ① 로그인 때 보던 문 화면 (그림만 · 로그인 창 · 글씨 없이 · css/roomexit.css 가 같은 그림을 써요 · #driveGate 는 건드리지 않아요)
   ② 저장 못 한 것을 드라이브에 모두 올리며 게이지 (설정 · 책상 · 목록 = drvsave.js flushUpload · 모음 = coll.js collPump
      · 스티커 목록 = ownlist.js ownSerial · 못 쓴 칸 ownReplay · 실물 목록 = mine.js mineFlush) · 기다리던 것만 올려요 (새 요청을 만들지 않아요)
      · ✅ 완료 전 다이어리 임시보관은 규칙대로 이 기기에만 (도련 11-15) · 🎨 그림판 임시보관 = 바뀌었으면 드라이브에 한 번 (도련 12-27)
      · 못 올렸으면 묻기 [다시 저장] [그대로 나가기 = 이 기기에 보관 → 다음에 켜면 올려요 (pend.js savePending · recoverPendingBackup)]
   ② 게이지 양옆 = 로그인 화면 요정 둘 (#gateLoginBtn · #gateGuestBtn 의 .gf-fy 를 그대로 복사 · 파랑은 거울로 마주 봐요 · 1416)
   ③ 인사 글씨 = 처음부터 게이지 위에 같이 (도련 11-23 · 1438 '한꺼번에 · 글씨 밑에 게이지') · 다 되면 요정 = 웃는 눈 · 요술봉 흔들기 → 문 화면 페이드아웃 → 🌙 어두운 화면 '불 꺼진 문' (팻말 살랑 · 하트 수면등 · 별 깜빡 · 글씨 없음 · 1416 도련 11-23 시안 C)
      → 2초 뒤 앱 끄기 (window.close) · 💻 설치한 앱 창 = 닫혀요 · 🌐 브라우저 탭은 못 닫아서 그 그림 + 가운데 '이제 창을 닫아도 돼요' (rxBye · 도련 12-06) · 톡 = 다시 들어오기 (새로 열기)
      · 시안 = 인수인계 작업_1123_방나가기시안/ (예전 1413 카메라 아웃은 없앴어요)
   💗 버튼 없이 끈 다음 = ⏻ 전원 버튼을 가리키는 화살표 (도련 11-23 · 1414) : 💻 📲 책상이 보이면 이 기기에 '켜 둠' 표시 (localStorage malang_rx_open)
      · 내 방 나가기 = 표시 지움 · 다음에 켤 때 표시가 남아 있으면 = 지난번엔 버튼 없이 껐어요 → 화살표 + 한 줄 (이동 ▾ 를 누르거나 · 화살표 톡 · 20초 = 사라져요)
      · 드라이브 요청 0 (이 기기 한 칸) · 새로고침 · 업데이트로 다시 열어도 버튼 없이 나간 것으로 봐요 · 📱 폰도 같아요 (전원 버튼이 늘 있어서) */
(function () {
    let busy = false;
    const wait = waitMs;
    const calm = () => typeof calmMotion === 'function' && calmMotion();
    const D = () => (typeof drive !== 'undefined' ? drive : null);

    function build() {
        const el = document.createElement('div');
        el.id = 'roomExit'; el.className = 'rx';
        const fy = sel => { const g = document.querySelector(sel + ' .gf-fy'); return g ? g.outerHTML : ''; };   // 🧚 로그인 화면 요정 그대로 (index.html)
        el.innerHTML = '<div class="rx-scene"><div class="rx-mid">'
            + '<div class="rx-fy l"><svg viewBox="-1 -3 26 25" data-an="1" aria-hidden="true">' + fy('#gateLoginBtn') + '</svg></div>'
            + '<div class="rx-fy r"><svg viewBox="-1 -3 26 25" data-an="1" aria-hidden="true"><g transform="translate(24 0) scale(-1 1)"><g transform="translate(-51 0)">' + fy('#gateGuestBtn') + '</g></g></svg></div>'
            + '<div class="rx-gauge">' + gaugeBar() + '</div><div class="rx-gt">저장 중...</div>'   // 📊 막대 = 하나 (js/util.js · 1421) · 밑에 무슨 게이지인지 (도련 11-23)
            + '<div class="rx-hi"><b>오늘도 다꾸해 줘서 고마워요</b><small>푹 쉬고 또 만나요 <span>💗</span></small></div>'
            + '</div></div><div class="rx-night"></div>';
        document.body.appendChild(el);
        return el;
    }
    const setP = (el, p) => gaugeSet(el.querySelector('.rx-gauge'), p);

    /* 💾 기다리던 것 모두 올리기 → 다 올렸으면 true */
    async function saveAll(el) {
        const d = D(), t0 = Date.now();
        setP(el, 6);
        try { if (typeof saveOnScreenOff === 'function') saveOnScreenOff(); } catch (e) { console.warn('🚪 정리', e); }   // 편집 중인 것 → 메모리 · ⏸ 미뤄 둔 것 · 이 기기 보관 · 올리기 시작
        await wait(250); setP(el, 12);
        if (!d || d.guest || !d.ready || d.wiped) { await wait(700); setP(el, 100); return true; }   // 👀 구경 · 로그인 전 = 올릴 곳이 없어요
        try { if (window.dzSetPush) await Promise.race([dzSetPush(), wait(30000)]); } catch (e) { console.warn('🚪 도안앱 설정', e); }   // ⚙ 도안앱 설정 (바뀐 게 있을 때만 · 임시보관은 이 기기에만)
        /* ☁ 설정 · 책상 · 목록 (dirtyKeys 가 줄어드는 만큼 게이지) */
        const n0 = Math.max(1, d.dirtyKeys.size);
        const tick = setInterval(() => setP(el, 12 + 58 * (1 - d.dirtyKeys.size / n0)), 200);
        try { if (typeof flushUpload === 'function') await flushUpload(); } catch (e) { console.warn('🚪 올리기', e); }
        clearInterval(tick); setP(el, 70);
        /* 📚 모음 (내 도안 · 배경지 …) */
        try { if (window.collPump) await Promise.race([collPump(), wait(30000)]); } catch (e) { console.warn('🚪 모음', e); }
        setP(el, 80);
        /* 🎀 스티커 목록 · 스티커첩 · 다 못 쓴 칸 */
        try {
            if (typeof ownPendGet === 'function' && typeof ownReplay === 'function' && ownPendGet().some(p => !p.h)) await Promise.race([ownReplay(), wait(30000)]);
            if (typeof ownSerial === 'function') await Promise.race([ownSerial(() => {}), wait(30000)]);
        } catch (e) { console.warn('🚪 스티커', e); }
        setP(el, 90);
        /* 📦 받은 상품 실물 목록 */
        try { if (window.mineFlush) await Promise.race([mineFlush(), wait(30000)]); } catch (e) { console.warn('🚪 실물', e); }
        /* 그 사이 또 바뀐 것 (스티커 · 실물이 목록을 고쳤으면) */
        if (d.dirty) { try { await flushUpload(); } catch (e) {} }
        const left = 1200 - (Date.now() - t0); if (left > 0) { setP(el, 94); await wait(left); }   // 너무 빨리 끝나도 게이지가 차오르는 게 보이게 (1.2초쯤)
        setP(el, 100);
        return !d.dirty;
    }

    /* 🌙 어두운 화면 '불 꺼진 문' (셀 애니 · 단색 + 진한 선 · 글씨 없음 · 도련 11-23 시안 C) */
    const NIGHT = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" data-an="1" aria-hidden="true">'
        + '<rect width="1600" height="900" fill="#1d1724"/>'
        + '<g transform="translate(1110 470)"><circle class="rx-glow" r="150" fill="#5a3550"/><circle class="rx-glow g2" r="100" fill="#7a4467"/>'
        + '<path d="M0 40 C-50 5 -62 -18 -45 -36 -30 -50 -10 -44 0 -28 10 -44 30 -50 45 -36 62 -18 50 5 0 40Z" fill="#ffb3cd" stroke="#c8457a" stroke-width="7" stroke-linejoin="round"/>'
        + '<rect x="-14" y="38" width="28" height="22" rx="6" fill="#e8d4ee" stroke="#8a6aa8" stroke-width="5"/></g>'
        + '<path d="M560 860 V260 Q560 170 650 170 H890 Q980 170 980 260 V860" fill="#3b2d47" stroke="#5f4b72" stroke-width="10"/>'
        + '<rect x="610" y="250" width="320" height="250" rx="18" fill="none" stroke="#54426a" stroke-width="8"/><rect x="610" y="540" width="320" height="270" rx="18" fill="none" stroke="#54426a" stroke-width="8"/>'
        + '<g transform="translate(770 172)"><path d="M0 0 C-40 -36 -70 -10 -50 14 Z M0 0 C40 -36 70 -10 50 14 Z" fill="#e996b6" stroke="#b9577f" stroke-width="6" stroke-linejoin="round"/><circle r="12" fill="#f7b6cd" stroke="#b9577f" stroke-width="6"/></g>'
        + '<rect x="890" y="540" width="70" height="16" rx="8" fill="#d9b45e" stroke="#8f7232" stroke-width="5"/><circle cx="900" cy="548" r="16" fill="#e9c874" stroke="#8f7232" stroke-width="5"/>'
        + '<g class="rx-sway"><path d="M900 548 L862 610 M900 548 L938 610" stroke="#c9a3d6" stroke-width="4"/><rect x="826" y="606" width="148" height="104" rx="20" fill="#fff4e0" stroke="#9a6eaa" stroke-width="6"/>'
        + '<path d="M916 632 a28 28 0 1 0 20 46 a22 22 0 1 1 -20 -46z" fill="#ffe6a3" stroke="#d9b45e" stroke-width="4"/><path d="M866 648 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z" fill="#ffb3cd" stroke="#c8457a" stroke-width="2.5"/></g>'
        + '<rect x="0" y="860" width="1600" height="40" fill="#2a2236"/>'
        + '<g fill="#ffe9a8" stroke="#c9a85a" stroke-width="3"><path class="rx-tw" d="M300 220 l9 20 20 9 -20 9 -9 20 -9 -20 -20 -9 20 -9z"/><path class="rx-tw d1" d="M1350 180 l7 16 16 7 -16 7 -7 16 -7 -16 -16 -7 16 -7z"/><path class="rx-tw d2" d="M380 560 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z"/></g>'
        + '</svg>';
    /* 💗 인사 → 페이드아웃 → 🌙 불 꺼진 문 → 앱 끄기 */
    async function leave(el, how) {
        el.classList.add('hi');                                                 // 요정 웃는 눈 · 요술봉 (인사 글씨는 처음부터 게이지 위에 · 1438)
        await wait(calm() ? 800 : 1600);
        el.querySelector('.rx-night').innerHTML = NIGHT;
        el.classList.add('fade');                                               // 문 화면 페이드아웃
        await wait(calm() ? 400 : 1400);
        el.classList.add('night');                                              // 🌙 불 꺼진 문 (계속)
        el.addEventListener('pointerup', () => location.reload(), { once: true });   // 톡 = 다시 들어오기
        await wait(2000);                                                       // 🌙 밤 화면 2초 보여 주고 (도련 12-04 · 예전 4초)
        try { window.close(); } catch (e) {}                                      // 💻 설치한 앱 창 = 닫혀요 · 🌐 탭은 그림 그대로
        await wait(600);                                                        // 여기까지 왔으면 = 창이 안 닫히는 곳 (브라우저 탭 · 사파리 …)
        rxBye(el, how);
    }
    /* 🌐 창이 안 닫히는 곳만 = 가운데 '창을 닫아도 돼요' (도련 12-06) · how = 어떻게 저장했나 (drive ☁ · here 이 기기 보관 · none 올릴 곳 없음 = 👀 구경 · 로그인 전) */
    const RX_BYE = { drive: '안전하게 저장했어요', here: '이 기기에 보관했어요 · 다음에 켜면 저장해요', none: '오늘 다꾸는 여기까지예요' };
    function rxBye(el, how) {
        if (!el.isConnected || el.querySelector('.rx-bye')) return;
        const b = document.createElement('div'); b.className = 'rx-bye'; b.setAttribute('role', 'status');
        b.innerHTML = '<b>' + (RX_BYE[how] || RX_BYE.drive) + '</b><small>이제 창을 닫아도 돼요</small>';
        el.appendChild(b); requestAnimationFrame(() => b.classList.add('on'));
    }

    async function roomExit() {
        if (busy || document.getElementById('roomExit')) return;
        deskTrialEnd(); busy = true;
        try {
            if (document.documentElement.classList.contains('dk-bgon') && window.pgCloseAsk && !(await pgCloseAsk())) return;   // 📔 다이어리모드 = ✕ 와 같은 알림 먼저 '이 기기에서만 이어서' [확인] (도련 12-18 '전원 버튼을 눌러도 화면 중앙에 메세지')
            if (window.phonePaintOn && phonePaintOn()) { await closePhonePaint(); if (phonePaintOn()) return; }   // 🎨 그림판 = 홈 · ✕ 와 같은 [닫기] 창 먼저 (이 기기에 저장 · 도련 12-18)
            if (window.tabletOn && tabletOn()) { await closeTablet(); if (tabletOn()) return; }
            if (window.dollBaseEditOn && dollBaseEditOn() && !(await dollBaseEditClose())) return;   // 🧸 기본몸 편집기 = ✕ 닫기와 같은 물음 [적용하고 닫기] [적용 안 하고 닫기] · 창 밖 = 전원 멈춤 (도련 12-18)
            if (window.dollRoomOn && dollRoomOn() && !(await closeDollRoom(true))) return;   // 🧸 인형돌 공방 = ✕ 와 같이 이 기기에 임시보관하고 닫기 (묻지 않아요 · 도련 12-18)
            if (window.deskReset) { try { deskReset(); } catch (e) {} }         // 🧹 떠 있던 창 · 꺼낸 것 제자리 (다른 곳에 갈 때와 같아요)
            const el = build();
            await wait(30); el.classList.add('on');                             // 🚪 문 화면이 스르르
            await wait(calm() ? 100 : 700);
            const d0 = D(); let how = !d0 || d0.guest || !d0.ready || d0.wiped ? 'none' : 'drive';   // 🌐 '창을 닫아도 돼요' 글 (rxBye)
            for (;;) {
                if (await saveAll(el)) break;
                el.classList.add('wait');
                const again = await showAsk('☁ 아직 저장하지 못한 게 있어요.<br><span style="font-size:12px;color:#777;">그대로 잠들면 이 기기에 보관했다가 다음에 켤 때 저장해요.</span>', '다시 저장', '그대로 잠들기');
                el.classList.remove('wait');
                if (!again) { try { if (typeof savePending === 'function') savePending(); } catch (e) {} how = 'here'; break; }
                setP(el, 0);
            }
            try { localStorage.removeItem(RX_OPEN); } catch (e) {}              // 💗 잘 나갔어요 (다음에 켤 때 화살표 없음)
            if (window.openOff) openOff();                                     // 🔌 드라이브에 이 기기 '꺼짐' (다른 기기에서 '꺼 주세요'가 안 떠요 · js/drive.js)
            await wait(450);
            el.classList.add('done'); el.querySelector('.rx-gt').textContent = '저장했어요';   // 다 올렸어요 (게이지 · 글씨는 그대로 · 도련 11-23)
            await leave(el, how);
        } finally { busy = false; }
    }
    window.roomExit = roomExit;

    /* ⏻ 전원 버튼 (도련 12-04 · 예전 오른쪽 위 '외출 ▾ → 잠들기') : 왼쪽 아래 · 앱 어디서나 늘 보여요 (책상 · 다이어리 · 장소 · 창 위에도 · 📱 = 하단 메뉴 위)
       톡 = 작은 창 [💡 방 불 끄기 / 켜기] [커튼 · 창문] [⏻ 전원 끄기] (도련 01-01 · 01-02 · js/roomdark.js · js/roomwin.js) · 방도 다이어리도 안 보이면 (📱 · 장소 · 창) 바로 전원 끄기 · 잠드는 동안은 숨어요 */
    const RX_LAMP = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2v6" stroke="#7b5a63" stroke-width="2.4" stroke-linecap="round"/><path d="M6 19a10 11 0 0 1 20 0z" fill="#ffd9e4" stroke="#7b5a63" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 20a4 4.500 0 0 0 8 0z" fill="#ffe28a" stroke="#7b5a63" stroke-width="2"/></svg>';
    const RX_CUR = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 5h26" stroke="#7b5a63" stroke-width="2.6" stroke-linecap="round"/><path d="M5 6h9c0 9-3 14-8 17l-1 4zM27 6h-9c0 9 3 14 8 17l1 4z" fill="#ffd9e4" stroke="#7b5a63" stroke-width="2.1" stroke-linejoin="round"/></svg>';
    const RX_WIN = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="23" rx="2.5" fill="#dff1ff" stroke="#7b5a63" stroke-width="2.2"/><path d="M16 4v23M5 15.500h22" stroke="#7b5a63" stroke-width="2"/><path d="M3 28.500h26" stroke="#7b5a63" stroke-width="2.4" stroke-linecap="round"/></svg>';
    /* 🪟 커튼을 걷어야 창문을 열고 · 창문을 닫아야 커튼을 쳐요 (도련 01-02) → 지금 할 수 있는 것만 보여요 [그림, 이름, 바꿀 상태] */
    const RX_NEXT = [[[RX_CUR, '커튼 걷기', 1]], [[RX_CUR, '커튼 치기', 0], [RX_WIN, '창문 열기', 2]], [[RX_WIN, '창문 닫기', 1]]];
    const RX_OFF = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10.500 9.500a9 9 0 1 0 11 0M16 4v11" fill="none" stroke="#e0567f" stroke-width="3" stroke-linecap="round"/></svg>';
    /* 🌙 방 불 = 기억해요 (도련 2027-01-02 '외출 · 앱을 꺼도 · 다시 로그인해도 꺼져 있게') : 책상설정.json 'diary_room_dark' 1 | 0 · 버튼을 눌렀을 때만 적어요 (1분 모아 올리기 · 전원 끄기 · 화면 내리기 때 바로 = 다른 설정과 같은 길)
       불을 못 끄는 기기 = 밝은 방 · 적어 둔 값은 그대로 */
    const RD_KEY = 'diary_room_dark', RD_LOCAL = 'malang_room_dark';
    window.rdLoad = () => { const v = prefGet(RD_KEY, RD_LOCAL) === 1; if (rwState()) RW.pre(v); else rdSet(v, true); };         // js/drvload.js applyLoadedData
    function rxPop() {
        const old = document.getElementById('rxPop'); if (old) { old.remove(); return; }
        if (!window.rdCan || !rdCan()) { roomExit(); return; }
        const p = document.createElement('div'); p.id = 'rxPop'; p.className = 'rx-pop'; p.setAttribute('role', 'menu');
        p.innerHTML = `<button type="button" role="menuitem" data-k="light">${RX_LAMP}${rwDark() ? '방 불 켜기' : '방 불 끄기'}</button>${RX_NEXT[rwState()].map(([i, t, v]) => `<button type="button" role="menuitem" data-w="${v}">${i}${t}</button>`).join('')}<button type="button" role="menuitem" data-k="off">${RX_OFF}전원 끄기</button>`;
        const off = e => { if (e && (p.contains(e.target) || e.target.closest('#rxPower'))) return; p.remove(); removeEventListener('pointerdown', off, true); };
        p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; p.remove(); off(); if (b.dataset.w) { rwGo(+b.dataset.w); if (!rwDark() && !rwState() && prefGet(RD_KEY, RD_LOCAL) === 1) prefSet(RD_KEY, RD_LOCAL, 0); return; } if (b.dataset.k !== 'light') { roomExit(); return; } const v = !rwDark(); if (rwLight(v)) return; if (!RW.live()) rdSet(v); if (rwDark() === v) prefSet(RD_KEY, RD_LOCAL, v ? 1 : 0); });   // 🪟 커튼을 걷어 둔 동안 = rwLight
        document.body.appendChild(p); addEventListener('pointerdown', off, true);
    }
    function rxPower() {
        if (document.getElementById('rxPower')) return;
        const b = document.createElement('button'); b.type = 'button'; b.id = 'rxPower'; b.className = 'rx-pw'; b.title = '전원'; b.setAttribute('aria-label', '전원 (방 불 · 전원 끄기)');
        b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#ffe3ec" stroke="#7b5a63" stroke-width="2.4"/><circle cx="17" cy="15" r="3.2" fill="#fff" opacity=".8"/><path d="M16.6,16.8 A10.4,10.4 0 1 0 31.4,16.8" fill="none" stroke="#e0567f" stroke-width="3.6" stroke-linecap="round"/><path d="M24,11.5 V23.5" stroke="#e0567f" stroke-width="3.6" stroke-linecap="round"/></svg>';
        b.addEventListener('click', () => rxPop());
        document.body.appendChild(b);
    }
    if (document.body) rxPower(); else document.addEventListener('DOMContentLoaded', rxPower);
    window.rxPower = rxPower;

    /* 💗 지난번에 버튼 없이 껐으면 = ⏻ 전원 버튼을 가리키는 화살표 + 한 줄 (버튼 바로 위 · 도련 12-04) */
    const RX_OPEN = 'malang_rx_open';
    function rxHint() {
        rxPower(); if (document.querySelector('.rx-hint')) return;
        const m = document.body;
        const h = document.createElement('div'); h.className = 'rx-hint'; h.setAttribute('role', 'note');
        h.innerHTML = '<svg class="rx-arw" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3 L35 21 L26 21 L26 42 Q26 45 23 45 L17 45 Q14 45 14 42 L14 21 L5 21 Z" fill="#ffb3cd" stroke="#c8457a" stroke-width="2.6" stroke-linejoin="round"/><path d="M17.5 25 L17.5 39" stroke="#ffe3ee" stroke-width="3" stroke-linecap="round"/></svg>'
            + '<span class="rx-tip">그냥 끄면 저장되지 않을 수 있어요.<br>다음엔 꼭 아래 <b>⏻ 전원 버튼</b>으로 꺼 주세요</span>';   // 도련 11-23 : 불이익이 느껴지게 · 하트 빼고 · 12-04 = 전원 버튼
        m.appendChild(h);
        const off = () => { if (!h.isConnected) return; h.classList.add('bye'); setTimeout(() => h.remove(), 350); };
        h.addEventListener('click', off);
        const b = document.getElementById('rxPower'); if (b) b.addEventListener('click', off, { once: true });
        setTimeout(off, 20000);
    }
    async function rxBoot() {
        for (let i = 0; i < 600; i++) {                                         // 로그인해서 책상이 보일 때까지 (5분까지)
            await wait(500);
            const d = D(), g = document.getElementById('driveGate'), b = document.getElementById('rxPower');
            if (!d || !(d.ready || d.local) || d.guest) continue;               // 👀 구경은 빼요
            if (g && g.style.display !== 'none') continue;                     // 로그인 화면이 걷히면 (💻 📲 📱 모두 · 전원 버튼은 어디서나)
            if (!b || !b.getBoundingClientRect().width) continue;
            let was = false; try { was = localStorage.getItem(RX_OPEN) === '1'; localStorage.setItem(RX_OPEN, '1'); } catch (e) { return; }
            if (was) setTimeout(rxHint, 900);                                   // 문이 열리고 책상이 자리 잡은 뒤
            return;
        }
    }
    window.rxHint = rxHint;                                                    // 🔎 시험 · 점검
    rxBoot();
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['roomexit'] = true;
