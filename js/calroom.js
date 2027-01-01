/* 말랑달콤 다이어리 - js/calroom.js
   📅 달력 (도련 10-31) : 💻 PC · 📲 아이패드에서 '달력' 칸을 누르면 (📱 폰 = 보라 카드 안에 버튼 셋 · crmBuild)
   쓰는 부품 : cycle · dday · pref · attend · postroom · uimode
   - 📅 보라 탁상 달력 그림(img/cal-room.svg · 도련 12-04 = 책상 탁상 달력과 같은 그림체 · 위 = 그림 띠 · 가운데 = 제목) 아래 빈 곳에 한 달 칸을 그려요 : 출석 도장 · 🩸 생리 · 예정 · 가임기 · 배란 · 📌 D-day
   - 기능은 원래 창 그대로 (새로 만들지 않아요) : 열 때 원래 창의 부분을 이 화면으로 옮겨 오고 · 닫을 때 제자리로
       📅 출석 도장판 (js/attend.js) = 오늘 도장 꾹 · 연속 · 가장 긴 연속 · 모은 도장 · 💗 하트 뒤집기 연출
       🩷 생리 달력 (js/cycle.js) = 지금 상태 · 고른 날(생리 중 · 양 · 몸 상태) · 평균 주기 · 기간 · 안내
       ⏳ D-day (js/dday.js) = 목록 (📌 페이지에 보이기 · 📔 일기에 붙이기 · ✏️ 고치기 · 🗑️ 지우기) · ＋ 만들기
   - 달력 칸을 누르면 = 그날 고르기 (생리 기록할 날 · 만들던 D-day 날짜)
   - 위 버튼 줄 = 오른쪽 메뉴(📅 출석 · ⏳ D-day · 🩷 생리 · 생리는 처음엔 꺼 둠) 보이기 · 숨기기 (도련 10-31 · 달력 칸 표시는 늘 다 보여요) · 설정 'diary_cal_menu'
   - 달력은 왼쪽으로 · 메뉴는 오른쪽 한 줄에 · 그림 1672 × 941 을 화면에 맞게 줄여요 (책상처럼) */

        const CR_W = 1672, CR_H = 941, CR_DX = -220, CR_GRID = [366 + CR_DX, 446, 1305 + CR_DX, 876];   // 그림 아래 빈 곳 [왼 · 위 · 오른 · 아래] · 달력 = 왼쪽으로 220 (CR_DX · 오른쪽 메뉴 자리)
        const CR_MENU = 'diary_cal_menu', CR_MENU_L = 'malang_cal_menu';
        const CR_ITEMS = [['at', '📅', '출석 도장', 'crAt'], ['dd', '⏳', 'D-day', 'crDd'], ['cy', '🩷', '생리', 'crCy']];   // [키 · 아이콘 · 이름 · 오른쪽 메뉴 칸]
        const CR_WD = ['일', '월', '화', '수', '목', '금', '토'];
        const cr = { y: 0, m: 0, moved: [], t: 0 };
        const crq = id => document.getElementById(id);
        const crKey = (y, m, d) => y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const crMenu = () => Object.assign({ at: 1, dd: 1, cy: 0 }, prefGet(CR_MENU, CR_MENU_L) || {});
        const crOn = () => !!crq('calRoom') && crq('calRoom').classList.contains('show');
        const crDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

        function crBuild() {
            let el = crq('calRoom'); if (el) return el;
            el = document.createElement('div'); el.id = 'calRoom'; el.className = 'cr-room';
            el.innerHTML = `<div class="cr-stage" id="crStage"><img class="cr-bg" src="img/cal-room.svg" alt="" draggable="false">
                <div class="cr-ttl"><button type="button" class="cr-nav" onclick="crMove(-1)" aria-label="지난달">‹</button><span id="crTitle"></span><button type="button" class="cr-nav" onclick="crMove(1)" aria-label="다음 달">›</button></div>
                <div class="cr-grid" id="crGrid"></div>
                <div class="cr-tabs" id="crTabs"></div>   <!-- 위 버튼 줄 = 오른쪽 메뉴 보이기 · 숨기기 -->
                <div class="cr-side cr-r">
                    <div class="cr-box" id="crAt"><div class="cr-h">📅 출석 도장</div></div>
                    <div class="cr-box" id="crDd"><div class="cr-h">⏳ D-day</div></div>
                    <div class="cr-box" id="crCy"><div class="cr-h">🩷 생리</div></div>
                    <div class="cr-none" id="crNone">위 버튼을 눌러 메뉴를 열어 보세요</div>
                </div>
                <button type="button" class="shop-x cr-x" onclick="closeCalRoom()" aria-label="닫기">✕</button>   <!-- ✕ 닫기 = 책상으로 (도련 12-04 : 💻 📲 달력은 책상의 📅 탁상 달력으로 열어요 · 모양 = 가게 ✕ .shop-x 같이 씀) -->
            </div>`;
            document.body.appendChild(el);
            el.addEventListener('click', e => { if (e.target.closest('.cr-side')) { clearTimeout(cr.t); cr.t = setTimeout(crRender, 60); } });   // 옮겨 온 원래 창에서 고치면 달력 칸도 다시
            el.addEventListener('input', e => { if (e.target.id === 'ddDate') crRender(); });
            return el;
        }
        /* 원래 창의 부분을 이리로 (닫을 때 제자리로 · 📱 하단 메뉴 화면에서는 원래 창 그대로 써요) */
        function crBorrow(host, room, sels) {
            sels.forEach(s => { const n = room && room.querySelector(s); if (!n) return; cr.moved.push([n, n.parentNode, n.nextSibling]); host.appendChild(n); });
        }
        function crGiveBack() { cr.moved.reverse().forEach(([n, p, nx]) => { if (p) p.insertBefore(n, nx && nx.parentNode === p ? nx : null); }); cr.moved = []; }
        function crFit() {
            const st = crq('crStage'); if (!st) return;
            const s = Math.min(innerWidth / CR_W, innerHeight / CR_H);
            st.style.transform = `translate(${(innerWidth - CR_W * s) / 2}px, ${(innerHeight - CR_H * s) / 2}px) scale(${s})`;
        }
        function crRender() {
            if (!crOn()) return;
            const y = cr.y, m = cr.m, T = new Date(), tk = crKey(T.getFullYear(), T.getMonth(), T.getDate()), first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
            const at = attendInfo(y, m), C = cycleInfo(), dds = ddayList(), dd = {};
            dds.forEach((x, i) => {                                              // 그 달 어느 날에 깃발 (🎂 매년 = 해마다 그날)
                const t = crDate(x.d), k = x.k === 'yearly' ? crKey(y, t.getMonth(), t.getDate()) : x.d;
                (dd[k] = dd[k] || []).push(x);
            });
            crq('crTitle').innerHTML = `<small>${y}</small>${m + 1}월`;
            const rows = Math.ceil((first + n) / 7), [gl, gt, gr, gb] = CR_GRID, cw = (gr - gl) / 7, hh = 26, rh = (gb - gt - hh) / rows;
            let h = CR_WD.map((w, i) => `<span class="cr-wd${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}" style="left:${i * cw}px;width:${cw}px">${w}</span>`).join('');
            for (let i = 0; i < rows * 7; i++) {
                const d = i - first + 1, c = i % 7, r = Math.floor(i / 7), box = `left:${c * cw}px;top:${hh + r * rh}px;width:${cw}px;height:${rh}px`;
                if (d < 1 || d > n) { h += `<div class="cr-c cr-empty" style="${box}"></div>`; continue; }
                const k = crKey(y, m, d), mk = C.mark[k], p = mk === 'p', pp = mk === 'pp', fe = mk === 'fe' || mk === 'ov';
                const run = t => [crKey(y, m, d - 1), crKey(y, m, d + 1)].map(q => C.mark[q] === t);
                let bar = '';
                if (p || pp) { const [a, b] = run(mk); bar = `<i class="cr-per${pp ? ' pre' : ''}${!a || c === 0 ? ' s' : ''}${!b || c === 6 ? ' e' : ''}"></i>`; }
                else if (fe) bar = `<i class="cr-fe${mk === 'ov' ? ' ov' : ''}" title="${mk === 'ov' ? '배란 예정일' : '가임기 예상'}"></i>`;
                const flag = dd[k] ? `<span class="cr-flag">${dd[k][0].e || '⭐'} ${htmlEsc(dd[k][0].n)}${dd[k].length > 1 ? ' +' + (dd[k].length - 1) : ''}</span>` : '';
                const st = at.days.includes(d) ? `<em class="cr-stamp">${at.stamp(d)}</em>` : '';   // 💗 하트 도장 (js/attend.js · heart.js heartStampHtml)
                h += `<button type="button" class="cr-c${c === 0 ? ' sun' : c === 6 ? ' sat' : ''}${k === tk ? ' today' : ''}${k === C.sel ? ' sel' : ''}${k > tk ? ' fut' : ''}" style="${box}" onclick="crPick('${k}')"><span class="cr-n">${d}</span>${C.sym(k) ? '<i class="cr-sym"></i>' : ''}${bar}${flag}${st}</button>`;
            }
            crq('crGrid').innerHTML = h;
            crMenuShow();
        }
        function crMenuShow() {                                                  // 위 버튼 줄 + 오른쪽 메뉴 보이기 · 숨기기
            const M = crMenu();
            crq('crTabs').innerHTML = CR_ITEMS.map(([k, ic, nm]) => `<button type="button" class="cr-tab${M[k] ? ' on' : ''}" onclick="crToggle('${k}')" aria-pressed="${!!M[k]}"><span>${ic}</span>${nm}</button>`).join('');
            CR_ITEMS.forEach(([k, , , id]) => { crq(id).hidden = !M[k]; });
            crq('crNone').hidden = CR_ITEMS.some(([k]) => M[k]);
        }
        function crToggle(k) { const M = crMenu(); M[k] = M[k] ? 0 : 1; prefSet(CR_MENU, CR_MENU_L, M); crMenuShow(); }
        window.calRoomRefresh = () => { if (crq('crGrid')) crRender(); };   // 💗 출석 도장이 칸에 찍힐 때 (js/attend.js · 하트 받은 연출과 같이 · 도련 12-12)
        function crMove(d) { let m = cr.m + d, y = cr.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } cr.y = y; cr.m = m; crRender(); }
        function crPick(k) {                                                     // 그날 고르기 = 🩷 생리 기록할 날 · ⏳ 만들던 D-day 날짜
            if (window.cyPick) cyPick(k);
            if (window.ddayFormDate) ddayFormDate(k);
            crRender();
        }
        /* 📱 폰 달력 (도련 11-09 · 12-04 그림 없이) : 보라 카드 하나에 예전 폰 버튼 셋 (📅 출석 도장판 · 🩷 생리 달력 · ⏳ D-day = 원래 창을 그대로 열어요) · 닫기 = 오른쪽 위 ✕ */
        function crmBuild() {
            let el = crq('calRoomM'); if (el) return el;
            el = document.createElement('div'); el.id = 'calRoomM'; el.className = 'cr-room crm';
            el.innerHTML = `<div class="crm-box" id="crmBox"><h3 class="crm-t">📅 달력</h3>
                    <div class="crm-btns">
                        <button type="button" class="crm-b" onclick="window.openAttend ? openAttend() : comingSoon('📅 출석 도장판')"><span>📅</span><b>출석 도장판</b><small>도장 찍고 하트 받기</small></button>
                        <button type="button" class="crm-b" onclick="window.openCycle ? openCycle() : comingSoon('🩷 생리 달력')"><span>🩷</span><b>생리 달력</b><small>예정일 · 가임기</small></button>
                        <button type="button" class="crm-b" onclick="window.openDday ? openDday() : comingSoon('⏳ D-day')"><span>⏳</span><b>D-day</b><small>기다리는 날 세기</small></button>
                    </div>
                    <p class="crm-tip">💡 📅 출석 도장을 찍으면 <b>💗 하트</b>를 받아요. 하트로 🎁 문방구 캡슐기계에서 <b>움직이는 캡슐 스티커</b>를 뽑아요.</p>
                </div>
                <button type="button" class="shop-x cr-x crm-x" onclick="closeCalRoom()">✕</button>`;
            document.body.appendChild(el);
            return el;
        }
        async function openCalRoom() {
            if (window.closePostRoom) closePostRoom();
            if (UI.tall()) { const el = crmBuild(); el.classList.add('show'); placeIn('cal-on'); return; }   // 📱 바로 보라 카드
            // 💻 📲 = 바로 달력 (도련 12-04 · 책상 📅 탁상 달력 톡 → 스르르 · css .cr-room crIn)
            const el = crBuild(), T = new Date(); cr.y = T.getFullYear(); cr.m = T.getMonth();
            if (!cr.moved.length) {
                crBorrow(crq('crAt'), attendPrep(), ['#atGo', '.at-stats', '.at-tip']);
                crBorrow(el, crq('attendRoom'), ['#atFlipWrap']);                // 💗 하트 뒤집기 = 화면 전체 (그림처럼 줄지 않게)
                crBorrow(crq('crCy'), cyclePrep(), ['#cyNow', '#cyDay', '#cyStats', '.cy-note']);
                crBorrow(crq('crDd'), ddayPrep(), ['#ddList', '#ddAddBtn', '#ddFormBox', '.dd-note']);
            }
            crFit(); el.classList.add('show'); placeIn('cal-on'); crRender();
            el.querySelectorAll('.cr-side').forEach(x => { x.scrollTop = 0; });
        }
        function closeCalRoom() {
            const m = crq('calRoomM'); if (m && m.classList.contains('show')) { m.classList.remove('show'); placeOut('cal-on'); }   // 📱
            const el = crq('calRoom'); if (!el || !el.classList.contains('show')) return;
            const fw = crq('atFlipWrap'); if (fw) fw.hidden = true;
            el.classList.remove('show'); placeOut('cal-on');
            crGiveBack();
        }
        const crmOn = () => !!crq('calRoomM') && crq('calRoomM').classList.contains('show');   // 📱
        placeAdd({ on: () => crOn() || crmOn(), fit: () => { if (crOn()) crFit(); }, close: closeCalRoom,
            esc: () => !!(crq('atFlipWrap') && !crq('atFlipWrap').hidden) });   // 💗 하트 뒤집기 중엔 Esc 안 받아요 (js/util.js 장소 틀)
        window.openCalRoom = openCalRoom; window.closeCalRoom = closeCalRoom; window.crMove = crMove; window.crToggle = crToggle; window.crPick = crPick;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['calroom'] = true;
