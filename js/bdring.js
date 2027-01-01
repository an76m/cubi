/* 말랑달콤 다이어리 - js/bdring.js
   🗂️ 바인더 링 : 링을 열고 닫기 · 속지 꺼내기 · 끼우기 (✋ 수동 · ⚡ 자동)
   쓰는 부품 : 권마다 상태 js/dystate.js · 꺼낸 종이 js/bdfree.js · 구멍 js/punch.js */

        /* 📤 바인더 꺼내서 꾸미기 (도련 10-18) : 6공 바인더로 다꾸하는 사람들처럼
           - 📤 꺼내기 (펼침면 가운데 링 위 작은 버튼) : 링이 열리고 두 쪽이 빠져나와 가운데 틈이 닫혀 맞붙고 · 바인더(표지 · 링)는 빠지고 · 가운데에 테이프가 가로로 붙어요
             → 책상 위 종이 두 장 · 스티커가 가운데를 넘나들며 마음대로
           - 📥 끼우기 : 펀치를 꼭 거쳐요 (기본펀치는 처음부터 · ✂️ 문구함 → 🕳️ 펀치) · 6공 자리에 구멍이 뚫리고 (구멍에 걸친 꾸밈에도 구멍) · 테이프를 떼고 링에 끼워 닫아요
           - 장마다 상태 : 설정 'diary_binder' { 권 id : { 쪽 번호 : 1 꺼냄 | 2 구멍 뚫음 } } · 뚫은 구멍은 늘 남아요 (다시 꺼내도) */
        const BD_KEY = 'diary_binder', BD_LOCAL = 'malang_diary_binder';
        const PUNCHES = [['basic', '기본펀치', '#9aa0aa']];                      // 🕳️ 펀치 (나중에 문구점 · 예쁜 펀치)
        const punchNow = () => PUNCHES[0];                                    // 🕳️ 고른 펀치 칸 (diary_punch) 은 지웠어요 (도련 12-18 · 펀치는 기본펀치 하나 · 고르는 곳 없음)

        const bdBook = () => (dkType() || {}).id || '';
        const bdPg = () => dkNo(currentDate);
        const bdLay = () => { const t = dyLook(); return !!t && t.b === 'ring' && isCoverOpen && !!bdBook() && dkNo(currentDate) > 0 && !(typeof dkCv === 'function' && dkCv()); };   // 6공 바인더 속지 (폰도)
        const bdOn = () => bdLay() && dvDev() !== 'phone';                     // 📱 폰에선 꺼내기를 못 해요 (도련 10-18 · 버튼도 안 생겨요)
        function bdGet() { if (!bdLay()) return 0; const m = bsGet(BD_KEY), b = m[bdBook()] || {}; return +b[bdPg()] || 0; }
        function bdPut(v) {
            const m = Object.assign({}, bsGet(BD_KEY)), id = bdBook(), b = Object.assign({}, m[id] || {});
            b[bdPg()] = v; m[id] = b; bsSet(BD_KEY, m);
        }
        let bdBusy = false;
        function bdSync() {
            const ip = document.getElementById('innerPage'); if (!ip || bdBusy) return;
            if (bdSt) { if (bdSt.at === bdAt()) return; bdStepEnd(); }        // ✋ 링을 연 채 : 같은 장이면 그대로 · 다른 장으로 가면 처음 모습으로
            const v = bdGet(), lay = bdLay(), on = bdOn();
            if (lay && !ip.classList.contains('dy-bdl')) { bdLayAt = Date.now(); bdArmed = false; }   // 표지를 막 펼쳤을 때 · 장을 막 넘겼을 때 (🖱 마우스가 그 자리를 한 번 벗어난 뒤부터 지나가기로 보여요)
            const cv = document.getElementById('canvasArea');
            if (lay && cv) {                                                   // 꺼낸 종이 바깥 끝도 처음 종이처럼 (둥근 모서리 · 테두리)
                const cs = getComputedStyle(cv), ring = cs.boxShadow.split(/,(?![^(]*\))/).map(x => x.trim()).filter(x => / 0px 0px 0px [\d.]+px$/.test(x));
                ip.style.setProperty('--bd-ring', ring.join(', ') || '0 0 0 4px #fff'); ip.style.setProperty('--bd-rad', cs.borderRadius);
            }
            ip.classList.toggle('dy-hand', bdMode() === 'hand');               // ✋ 수동 : 꺼내기 대신 🔓 링 열기 버튼
            ip.classList.toggle('dy-bdl', lay); ip.classList.toggle('dy-bd', on); ip.classList.toggle('dy-bo', on && bdMode() === 'auto' && (v & 1) > 0); ip.classList.toggle('dy-bh', lay);   // 🕳️ 6공 내지 = 처음부터 구멍 12개 (도련 11-28 '현실처럼' · 펀칭기는 구멍을 가린 스티커 · 구멍 없는 종이에)
            bdSides(); gdHoleSync();                                         // 🕳️ 하나씩 뚫은 구멍
            const fs = on && !bdSt && bdFreeGet();                             // ✋ 링을 연 채 그만둔 장이면 그 모습 그대로 (bdFreeSave)
            if (fs) { bdSt = { at: bdAt(), open: 1 }; ip.classList.add('dy-bo-go', 'dy-ring-open', 'dy-free-in'); bdFreeOn(fs); requestAnimationFrame(() => requestAnimationFrame(() => ip.classList.remove('dy-free-in'))); }
        }
        /* 📐 6공 바인더 속지 자리 (도련 10-18 · 꺼낼 때 종이가 늘어나지 않고 크기 그대로 미끄러져 와야 해서)
           - 저장된 자리 = 꺼내서 두 쪽을 맞대 놓은 자리 (양쪽 바깥 틈의 반 --gh 는 종이 밖 · 쪽 기준 mm 로 저장 js/page.js pgToMm)
           - 링에 끼운 동안은 두 쪽이 틈의 반(--gh)씩 바깥으로 벌어져 있어요 → 왼쪽 쪽에 있는 것은 왼쪽으로 · 오른쪽 쪽에 있는 것은 오른쪽으로 (가운데 = 그것의 가운데 기준)
           - 꺼내면 두 쪽이 크기 그대로 가운데로 미끄러져 와요 (붙은 그림 · 종이 바깥 끝 · 틈 · 구멍이 같이) */
        let bdObs = null;
        const bdGh = () => { const w = document.getElementById('diaryWrapper'); return w ? parseFloat(getComputedStyle(w).getPropertyValue('--gh')) || 0 : 0; };   // 📏 링에 끼운 동안 한 쪽이 비키는 만큼 px (틈의 반 · js/page.js --gh)
        function bdSides() {
            const cv = document.getElementById('canvasArea'), ip = document.getElementById('innerPage'); if (!cv || !ip) return;
            const on = ip.classList.contains('dy-bdl'), half = cv.offsetWidth / 2, bk = document.getElementById('diaryBook'), band = bdGh() * 1.6;
            let moved = false;
            cv.querySelectorAll(':scope > .element-box').forEach(el => {
                const px = parseFloat(el.dataset.posX), c = (isFinite(px) ? px : 0) + el.offsetLeft + el.offsetWidth / 2;   // 자리는 transform(posX) 에 있어요
                let pin = el.dataset.bs; if (pin && Math.abs(c - half) > band) { delete el.dataset.bs; pin = ''; }   // 📌 가운데 틈 근처에 놓인 꾸밈은 놓인 쪽을 기억해요 (bdPin) · 멀리 옮기면 잊어요
                const r = on && (pin ? pin === 'r' : c >= half);
                if (el.classList.contains('bd-r') !== r) moved = true;
                el.classList.toggle('bd-l', on && !r); el.classList.toggle('bd-r', r);
            });
            if (moved && bdFree && !bdFree.ap) { bdFree.ap = 1; requestAnimationFrame(() => { if (bdFree) { bdFree.ap = 0; bdFreeApply(); } }); }   // 📄 쪽이 바뀐 꾸밈은 그 쪽 자리로 다시 (✂️ 자른 조각 · 옮긴 것이 튀지 않게)
            if (!bdObs && window.MutationObserver) {                           // 새로 붙이거나 옮기면 다시 (어느 쪽인지)
                bdObs = new MutationObserver(ms => { const p = document.getElementById('innerPage'); if (p && p.classList.contains('dy-bdl')) { bdSides(); if (bdFree && !bdFree.ap && ms.some(m => m.type === 'childList')) { bdFree.ap = 1; requestAnimationFrame(() => { if (bdFree) { bdFree.ap = 0; bdFreeApply(); } }); } } });   // 📄 쪽을 따로 움직이는 중에 새로 붙인 것도 그 쪽과 같이
                bdObs.observe(cv, { childList: true, subtree: false });
                bdObs.observe(cv, { attributes: true, attributeFilter: ['style'], subtree: true });
            }
        }
        /* 버튼은 평소엔 안 보여요 (도련 10-18)
           - 버튼 자리 = 가운데 링 자리 전부 (위에서 아래까지 · 꺼낸 뒤엔 맞댄 틈 둘레) · 그 위에 붙은 꾸밈은 꾸밈이 먼저
           - 보이기 : 🖱 마우스가 그 자리를 지나가면 · 🖱 그 자리를 클릭하면 · 👆 그 자리를 터치하면
           - 실행 : 보이는 동안 그 자리를 다시 클릭 · 터치 (마우스는 지나가서 한 번 클릭 또는 클릭 두 번 / 터치는 두 번)
           - 사라지기 : 설정 '자동으로 사라지는 시간'(clearSec · js/tapmenu.js)이 지나면 · 다른 곳을 누르면
           - 누르는 순간(pointerdown)만 봐요 → 표지를 펼치거나 장을 넘긴 손짓이 꺼내기로 이어지지 않아요 (📱 패드 10-18) */
        let bdShowT = 0, bdShowAt = 0, bdLayAt = 0, bdArmed = false;
        const bdShown = () => { const ip = document.getElementById('innerPage'); return !!ip && ip.classList.contains('dy-bo-show'); };
        function bdShow(on) {
            const ip = document.getElementById('innerPage'); if (!ip) return;
            clearTimeout(bdShowT); ip.classList.toggle('dy-bo-show', !!on); bdShowAt = on ? Date.now() : 0;
            if (on) ip.style.setProperty('--bdb-y', bdGrp === 'b' ? 'calc(100% - 15cqw)' : '15cqw');   // ✋ 수동 🔓 링 열기 버튼은 그 링 자리에
            if (on) bdShowT = setTimeout(() => bdShow(false), (window.clearSec ? clearSec() : 5) * 1000);
        }
        function bdHit(e, any) {                                                // 그 자리를 눌렀나 · 지나가나 (any : 표지를 막 펼친 때도)
            const ip = document.getElementById('innerPage'), bk = document.getElementById('diaryBook');
            if (!ip || !bk || !isCoverOpen || !ip.classList.contains('dy-bd') || (!any && Date.now() - bdLayAt < 700)) return false;
            const g = ip.querySelector('.dy-gap'); if (!g) return false;
            const t = e.target; if (t && t.closest && t.closest('.element-box, .bd-tool, .page-header, .page-dday, .modal')) return false;
            if ([...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex')) return false;   // 🪟 창이 떠 있는 동안은 뒤의 링이 안 열려요 (도련 10-19 · 창을 옮기려다 링이 열림)
            const r = (window.dyRect ? dyRect(g) : g.getBoundingClientRect()), cx = r.left + r.width / 2, out = ip.classList.contains('dy-bo'), hw = out ? Math.max(bk.offsetWidth * .03, 28) : Math.max(r.width / 2, 28);
            const [ex, ey] = window.dyIn ? dyIn(e.clientX, e.clientY) : [e.clientX, e.clientY];   // 🔄 돌린 다이어리 = 안 돌린 자리로 봐요
            if (Math.abs(ex - cx) > hw || ey < r.top || ey > r.bottom) return false;
            if (out) return true;                                               // 📥 끼우기 = 가운데 틈 위아래 전부
            const cq = (window.dyRect ? dyRect(bk) : bk.getBoundingClientRect()).width / 100, top = ey <= r.top + 30 * cq, bot = ey >= r.bottom - 30 * cq;
            if (bdMode() === 'hand') { if (!top && !bot) return false; bdGrp = top ? 't' : 'b'; return true; }   // ✋ 수동 🔓 링 열기 = 위 · 아래 링 자리 (도련 10-18)
            return !top && !bot;                                                // ⚡ 자동 📤 꺼내기 = 위아래 링 사이 (도련 10-18)
        }
        let bdGrp = 't';                                                        // ✋ 수동 : 위 링 · 아래 링 중 어디서
        let bdEat = 0;                                                          // 그 자리를 누른 손짓은 다른 데(메뉴 · 넘기기)로 안 가요
        window.addEventListener('pointerdown', e => {                         // window 에서 먼저 받아요 (js/tapmenu.js 의 빈 곳 톡 메뉴보다 먼저)
            if (gdDown(e)) return;                                            // ✂️ 문구함을 들고 있거나 놓인 문구함을 누르면 (아래 gdDown)
            if (bdFree && e.target.closest && e.target.closest('.bd-back')) { e.preventDefault(); e.stopPropagation(); bdEat = Date.now(); bdBack(); return; }   // 📥 바인더에 다시 끼우기
            if (bdFree) { bdFreeDown(e); return; }                          // 📄 두 쪽을 스티커처럼 (아래 bdFree)
            if (!bdHit(e)) { bdShow(false); return; }
            e.preventDefault(); e.stopPropagation(); bdEat = Date.now();
            if (bdBusy || bdSt) return;                                       // 🔓 링이 열린 채면 그 자리는 아무 일 없음
            if (bdMode() === 'hand' && !document.getElementById('innerPage').classList.contains('dy-bo')) { bdRingStart(e); return; }   // ✋ 수동 : 🔓 링 열기는 누를 것 없이 그 자리에서 바로 옆으로 끌어요 (도련 10-18)
            if (!bdShown()) { bdShow(true); return; }
            if (Date.now() - bdShowAt < 250) return;
            const k = document.getElementById('innerPage').classList.contains('dy-bo') ? 'in' : 'out';
            bdShow(false);
            if (k === 'in') bdIn(); else bdOut();
        }, true);
        ['pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(k => window.addEventListener(k, e => { if (bdEat && (bdDg || (bdFree && bdFree.d) || gdG || bdBoxTap || Date.now() - bdEat < 900)) { e.stopPropagation(); if (k === 'click') bdEat = 0; } }, true));
        function bdGapAt(x, y) {                                                // 🗂️ 링에 끼운 두 쪽 사이 (종이가 아닌 곳 · 빈 곳 메뉴 없음 · 📱 폰도)
            const ip = document.getElementById('innerPage'); if (!ip || !isCoverOpen || !ip.classList.contains('dy-bdl') || ip.classList.contains('dy-bo') || ip.classList.contains('dy-free')) return false;
            const g = ip.querySelector('.dy-gap'), r = g && (window.dyRect ? dyRect(g) : g.getBoundingClientRect()); if (window.dyIn) [x, y] = dyIn(x, y); return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;   // 🔄
        }
        window.bdGapAt = bdGapAt;
        document.addEventListener('pointermove', e => {                        // 🖱 지나가면 보여요 · 겉표지를 밀어 펼친 손(마우스)이 그 자리에 머물러 있으면 안 보여요 (도련 10-18)
            if (e.pointerType !== 'mouse' || e.buttons || bdBusy || bdSt || (gdHeld && !gdIsTwz(gdHeld))) return;   // ✂️ 문구함을 든 채면 안 보여요
            if (!bdHit(e, true)) { bdArmed = true; return; }
            if (!bdArmed || !bdHit(e)) return;
            if (!bdShown()) bdShow(true);
            else document.getElementById('innerPage').style.setProperty('--bdb-y', bdGrp === 'b' ? 'calc(100% - 15cqw)' : '15cqw');   // 위 링 ↔ 아래 링으로 옮겨 가면 버튼도
        }, { passive: true });
        /* ✋ 수동 · ⚡ 자동 (설정 '바인더 속지 빼기 · 끼우기' · 기본 수동 · 도련 10-18)
           - ⚡ 자동 : 한 번 누르면 끝까지 (bdOut · bdIn)
           - ✋ 수동 : 가운데 링 자리에서 바로 옆으로 끌면 끄는 만큼 🔓 링이 열려요 (반 넘게 끌고 놓으면 열림 · 덜 끌면 제자리)
             링 열기 다음 단계는 도련이 하나씩 정해서 만들어요 (10-18 · 예전 속지 빼기 · 모으기 · 테이프 · 수동 끼우기는 지웠어요) · 끼우기는 지금 ⚡ 자동 그대로
           - 끄는 동안 = innerPage 의 data-dg="ring" + --bs(0 닫힘 ~ 1 열림) · css 가 그대로 그려요 */
        const BDM_KEY = 'diary_binder_mode', BDM_LOCAL = 'malang_diary_binder_mode';
        function bdMode() { return (!window.ftOn || ftOn('bdauto')) && prefGet('diary_binder_mode', 'malang_diary_binder_mode') === 'auto' ? 'auto' : 'hand'; }   // ⚡ 자동은 숨김 동안 늘 ✋ 수동 (js/features.js bdauto · 10-19)   // BDM_KEY · BDM_LOCAL (bdSync 가 먼저 불러도 되게)
        function bdModeSet(v) { prefSet(BDM_KEY, BDM_LOCAL, v === 'auto' ? 'auto' : 'hand'); bdModeRender(); bdSync(); }
        function bdModeRender() { const m = bdMode(); document.querySelectorAll('#bdModePick [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === m)); }
        const bdAt = () => bdBook() + '|' + bdPg();
        const BD_TMP = ['dy-bo-go', 'dy-bo-hold', 'dy-bo', 'dy-bo-back', 'dy-bo-tape', 'dy-bh-pop', 'dy-ring-open'];
        let bdSt = null, bdDg = null;                                          // bdSt { at : 그 장 · open : 링이 열렸음 } · bdDg = 끄는 중
        function bdStepEnd() {                                                  // 처음 모습으로 (다른 장으로 가면)
            bdFreeOff();
            const ip = document.getElementById('innerPage'); bdSt = null; bdDg = null;
            if (ip) { ip.classList.remove('dy-dg', ...BD_TMP); delete ip.dataset.dg; ip.style.removeProperty('--bs'); }
            bdShow(false);
        }
        function bdBsSet(s) { const ip = document.getElementById('innerPage'); if (ip) ip.style.setProperty('--bs', Math.max(0, Math.min(1, s)).toFixed(3)); }
        function bdRingStart(e) {                                               // 🔓 옆으로 끌기 시작
            const ip = document.getElementById('innerPage'), bk = document.getElementById('diaryBook'); if (!ip || !bk || bdBusy || !bdOn()) return;
            selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel();
            clearTimeout(bdShowT); ip.classList.add('dy-bo-show');
            bdSt = { at: bdAt(), open: 0 };
            bdDg = { x: e.clientX, y: e.clientY, D: Math.max(12 * bk.offsetWidth / 100, 60), p: 0, id: e.pointerId };
            ip.classList.add('dy-dg'); ip.dataset.dg = 'ring'; bdBsSet(0);
        }
        window.addEventListener('pointermove', e => {
            const d = bdDg; if (!d || d.id !== e.pointerId) return;
            d.p = Math.max(0, Math.min(1, Math.abs(window.dyVec ? dyVec(e.clientX - d.x, e.clientY - d.y)[0] : e.clientX - d.x) / d.D)); bdBsSet(d.p);   // 🔄 종이 가로로 끈 만큼
        }, true);
        window.addEventListener('pointerup', e => bdDgEnd(e), true);
        window.addEventListener('pointercancel', e => bdDgEnd(e, true), true);
        function bdDgEnd(e, cancel) {
            const d = bdDg, ip = document.getElementById('innerPage'); if (!d || d.id !== e.pointerId || !ip) return;
            bdDg = null;
            const go = !cancel && d.p >= .5, from = d.p, to = go ? 1 : 0, t0 = performance.now(); bdBusy = true;
            const step = now => {                                                // 놓으면 끝까지 · 덜 끌었으면 제자리로
                const k = Math.min(1, (now - t0) / 220), p = from + (to - from) * k;
                bdBsSet(p);
                if (k < 1) { requestAnimationFrame(step); return; }
                ip.classList.remove('dy-dg'); delete ip.dataset.dg; ip.style.removeProperty('--bs'); bdBusy = false;
                if (go && bdSt) { bdSt.open = 1; gdClipAway(); ip.classList.add('dy-bo-go', 'dy-ring-open'); bdShow(false); bdFreeOn(); bdFreeSave(); }   // 🔓 링이 열리면 표지 · 링은 스르륵 사라지고 두 쪽은 스티커처럼 (도련 10-18)
                else { bdSt = null; bdShow(true); }                              // 덜 끌었으면 버튼만 보여요
            };
            requestAnimationFrame(step);
        }

        function bdPunch() {                                                    // 🕳️ 펀치로 꾹 → 구멍
            const ip = document.getElementById('innerPage'), fr = document.getElementById('dyFront'); if (!ip || !fr) return;
            const pu = document.createElement('span'); pu.className = 'dy-punch'; pu.style.setProperty('--pc', punchNow()[2]);
            pu.innerHTML = '<i></i><i></i>'; fr.appendChild(pu);
            setTimeout(() => ip.classList.add('dy-bh', 'dy-bh-pop'), 620);
            setTimeout(() => pu.remove(), 1250);
        }

        function bdOut() {                                                      // 링 열림 → 두 쪽이 크기 그대로 가운데로 미끄러져 와서 아주 가까이 (붙어서 한 몸이 되지 않아요) → 반투명 테이프가 붙고 스윽 사라짐
            const ip = document.getElementById('innerPage'); if (!ip || bdBusy || !bdOn()) return;
            selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel();
            bdBusy = true; ip.classList.add('dy-bo-go'); gdClipAway();
            setTimeout(() => ip.classList.add('dy-bo'), 330);                  // 미끄러져 와요
            setTimeout(() => ip.classList.add('dy-bo-tape'), 1100);            // 테이프 (붙은 채 남아요 · 끼우기 때 떼어져요)
            setTimeout(() => { ip.classList.remove('dy-bo-go', 'dy-bo-tape'); bdBusy = false; bdPut((bdGet() & 2) | 1); bdSync(); }, 2700);
        }
        function bdIn() {                                                       // 펀치 → 구멍 → 테이프 떼기 → 링에 끼우기
            const ip = document.getElementById('innerPage'), fr = document.getElementById('dyFront'); if (!ip || !fr || bdBusy || !bdOn()) return;
            selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel();
            bdBusy = true; bdPunch();                                          // 꾹 누르는 순간 구멍
            setTimeout(() => { ip.classList.add('dy-bo-back'); ip.classList.remove('dy-bo'); }, 1250);   // 두 쪽이 크기 그대로 벌어져 링에 끼워져요
            setTimeout(() => { ip.classList.remove('dy-bo-back', 'dy-bh-pop'); bdBusy = false; bdPut(2); bdSync(); }, 2700);
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bdring'] = true;
