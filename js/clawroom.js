/* 말랑달콤 다이어리 - js/clawroom.js
   🕹 장소 '인형뽑기' (도련 12-08 '장소에 인형뽑기 · 뽑은 인형은 책상에 돌아오면 봉투에서 꺼내 책상 위에 장식')
   - 기계 = js/clawgame.html (작은 창 · 3D + 물리 · 앱과 말만 주고받아요) · 들어갈 때마다 새로 켜고 나가면 창을 없애요 (화면 · 메모리 정리)
   - 뽑을 수 있는 인형 = 책상 소품 상품 가운데 가게 '인형' (상품 폴더 맨 위 '인형' · 상품공방이 숨김 + 가게 = 인형으로 올려요 · 수족관과 같은 길)
       아직 '인형' 가게 상품이 하나도 없으면 = 기본상품점 책상 소품의 인형 종류 (옮기기 전에도 놀 수 있게) · js/desk.js deskDollList
   - 🎉 뽑으면 (창 → cl-win { id }) = 진짜 받기 : desk.js deskGive (📦 새 하나) → 🛍️ 이번에 들어온 봉투에 (deskbag.js deskBagAdd(L, key) = 같은 봉투에 모아요)
       봉투에서 꺼내기 전에는 보관함에 안 보여요 (기본상품점 봉투와 같아요) · 책상에 돌아오면 봉투 톡 → 끌어서 책상 위에
   - 로그인했거나 🏠 로그인 없이 다꾸할 때만 받아요 (기본상품점 받기와 같은 조건) · 🏪 상품점 시연 중에는 받지 않아요 */
(function () {
    const CL = { key: '', got: 0 };
    const cl$ = id => document.getElementById(id);
    const clOn = () => !!cl$('clawRoom') && cl$('clawRoom').classList.contains('show');
    const say = m => { const f = cl$('clawFrame'); try { if (f && f.contentWindow) f.contentWindow.postMessage({ t: 'cl-say', m }, '*'); } catch (e) {} };
    const prizes = () => (window.deskDollList ? deskDollList() : []);

    async function clWin(id) {
        if (!window.deskGive) return;
        if (!window.ownMode || !ownMode()) { say('🔐 로그인하면 뽑은 인형을 받을 수 있어요'); return; }
        if (window.shopTryOn && shopTryOn()) { say('🏪 상품점 시연 중에는 받지 않아요'); return; }
        const d = prizes().find(x => x.id === id); if (!d) return;
        let r = 'fail';
        try { r = await deskGive(id, true); } catch (e) { console.warn('🕹 인형 받기', e); }
        if (r !== 'ok') { say('⚠ 인형을 받지 못했어요 · 인터넷 연결을 확인해 주세요'); return; }
        const L = window.deskLastGiven, it = { k: 'desk', n: String(d.name || '인형').slice(0, 30), id };
        if (L && L.u && Date.now() - L.t < 8000) it.u = L.u;
        if (d.src && !String(d.src).startsWith('data:')) it.src = d.src;
        if (window.deskBagAdd) deskBagAdd([it], CL.key);                       // 🛍️ 이번에 들어온 봉투 하나에 모아요
        CL.got++;
    }
    function onMsg(e) {
        const f = cl$('clawFrame'); if (!f || e.source !== f.contentWindow || !e.data) return;
        const d = e.data;
        if (d.t === 'cl-ready') f.contentWindow.postMessage({ t: 'cl-prizes', L: prizes() }, '*');
        else if (d.t === 'cl-win' && d.id) clWin(String(d.id));
        else if (d.t === 'cl-pay') {                                              // 💗 한 판 = 하트 2 (도련 12-08 · ⬇ 버튼을 누를 때 · 못 뽑아도 돌려주지 않아요 · js/heart.js heartUse)
            const reply = ok => { try { f.contentWindow.postMessage({ t: 'cl-paid', ok }, '*'); } catch (x) {} };
            if (!window.heartUse) { reply(true); return; }
            heartUse('claw', '인형뽑기 한 판').then(r => reply(!!r), () => reply(false));
        }
    }
    addEventListener('message', onMsg);

    function openClawRoom() {
        if (window.deskLeave) deskLeave();
        if (!prizes().length) { if (window.showMsg) showMsg('🕹 인형뽑기는 준비 중이에요<br><small>뽑을 인형이 아직 없어요</small>'); return; }
        let el = cl$('clawRoom');
        if (!el) {
            el = document.createElement('div'); el.id = 'clawRoom'; el.className = 'claw-room';
            el.innerHTML = `<button type="button" class="claw-go desk-shop-go" onclick="deskMoveOpen()">${TXT.out}</button>`;
            document.body.appendChild(el);
        }
        const q = ((document.querySelector('meta[name="app-version"]') || {}).content || '').replace(/\W/g, '');   // 🔢 앱 버전 = 새 기계 (작은 창은 sw 보관함을 안 거쳐요)
        const fr = document.createElement('iframe'); fr.id = 'clawFrame'; fr.className = 'claw-frame'; fr.title = '인형뽑기'; fr.allow = 'autoplay';
        fr.src = 'js/clawgame.html' + (q ? '?v=' + q : '');                    // 🧹 들어갈 때마다 새 기계 (나가면 창째 없애요)
        el.prepend(fr);
        CL.key = 'claw-' + Date.now(); CL.got = 0;                             // 🛍️ 이번 방문 = 봉투 하나
        el.classList.add('show'); placeIn('cal-on', 'claw-on');
        setTimeout(() => { try { fr.focus(); } catch (e) {} }, 300);         // ⌨ 방향키 · 스페이스 = 기계로
    }
    function closeClawRoom() {
        const el = cl$('clawRoom'); if (!el || !el.classList.contains('show')) return;
        const f = cl$('clawFrame'); if (f) { try { f.src = 'about:blank'; } catch (e) {} f.remove(); }   // 🧹 3D · 물리 정리
        el.classList.remove('show'); placeOut('cal-on', 'claw-on');
        const n = CL.got; if (n && window.showMsg) setTimeout(() => showMsg(`🧸 뽑은 인형 ${n}개를 봉투에 담았어요<br><small>책상 위 봉투를 톡 → 끌어서 책상 위에 놓아요</small>`), 400);
        CL.got = 0;
    }
    placeAdd({ on: clOn, fit: () => {}, close: closeClawRoom });
    window.openClawRoom = openClawRoom; window.closeClawRoom = closeClawRoom;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['clawroom'] = true;
