/* 말랑달콤 다이어리 - js/deskmenu.js
   🔽 책상 오른쪽 위 메뉴 : 이동 · 꾸미기 · 외출 · 책상으로 돌아가기
   쓰는 부품 : binderroom · basket · deskgd · settings · shopscene · deskfly · desklabel */

        /* 🚪 이동 창 (도련 10-31) : 🏪 기본상품점 (가게 안에서는 🚪 내 방) + ☕ 칸 전부 (#moveCafe · 새 칸 = index.html 에 한 줄)
           칸 톡 = 이동 창 닫고 → 카페 칸이면 카페 창의 그 칸 · 준비중 · 따로 여는 것(인형 · 펫 …)은 그것만 */
        /* 📍 지금 있는 장소 = 이동 창 칸의 data-place 이름표와 같은 이름 (새 장소 = 여기 한 줄 + 칸에 이름표) */
        function deskHere() {
            if (window.shopSceneOn && shopSceneOn()) return 'shop';
            if (document.body.classList.contains('craft-on')) return 'craft';   // 🎨 다꾸 작업실 (js/craft.js)
            if (document.body.classList.contains('post-on')) return 'post';
            if (document.body.classList.contains('world-on')) return 'world';   // 🌳 말랑 광장 (js/world.js)
            if (document.body.classList.contains('tarot-on')) return 'tarot';
            if (document.body.classList.contains('arc-on')) return 'game';
            if (document.body.classList.contains('gacha-on')) return 'gacha';
            if (document.body.classList.contains('aqua-on')) return 'aqua';   // 🐠 수족관 (js/aquarium.js)
            if (document.body.classList.contains('claw-on')) return 'claw';   // 🕹 인형뽑기 (js/clawroom.js)
            if (document.body.classList.contains('stop-on')) return 'stop';   // ⏱️ 10초 맞추기 (js/stopgame.js)
            if (document.body.classList.contains('cal-on')) return 'cal';
            if (document.body.classList.contains('bth-on')) return 'booth';   // 📸 포토부스 거리 (js/boothroom.js)
            if (document.body.classList.contains('sgb-on')) return 'share';   // 🌈 스티커 공유 (js/stickershare.js)
            return 'room';
        }
        function deskMoveOpen() {
            if (window.evLiveCheck) evLiveCheck();                               // 🎉 지금 열린 이벤트 광장이 있나 (js/service.js · 1분에 한 번까지 · 칸을 저절로 보여요)
            const box = document.getElementById('moveCafe'), here = deskHere();
            const rm = document.getElementById('moveRoom'), ph = UI.menu();   // 💻 📲 하단 메뉴 화면도 책상이 없어요 (도련 11-10)   // 📱 폰은 내 방(책상)이 없어요 → '다이어리' = 하단 메뉴 넷이 있는 다이어리 화면으로 (도련 11-09)
            if (rm) { const ic = k => `<span class="svc-cat-icon dk-die" style="--r:-5deg">${window.dkIcon ? dkIcon(k) : k === 'room' ? '🚪' : '📔'}</span>`;   // 🎨 손그림 아이콘 (js/dakku.js · 도련 12-08)
                rm.innerHTML = ph ? ic('dybook') + '<b>다이어리</b><small>다이어리로 돌아가기</small>' : ic('room') + '<b>내 방</b><small>책상으로 돌아가기</small>'; }
            document.querySelectorAll('#moveModal > .modal-content > .svc-cats > [data-place]').forEach(b => { b.hidden = b.dataset.place === here; });   // 📍 지금 있는 곳은 목록에서 빼요 (도련 10-31 · 규칙 하나 · 칸마다 data-place 이름표)
            if (box) box.querySelectorAll('.svc-cat').forEach(b => b.classList.toggle('mv-here', !!b.dataset.place && b.dataset.place === here));   // 📍 지금 있는 곳은 빼요
            if (typeof svcDailyBadges === 'function') svcDailyBadges();
            if (window.wdOptsPaint) wdOptsPaint();                               // 👭 광장 옵션 (닉네임 · 캐릭터 · 차단 표시 · js/world.js · 도련 12-10)
            openModal('moveModal');
        }
        window.deskMoveOpen = deskMoveOpen;
        /* ☕ 이동 칸 톡 (#moveCafe = 칸 원본 · 예전엔 카페 목록 창 #svcCats 를 베꼈어요 · 도련 11-10) : 이동 창 닫고 지금 장소를 떠난 뒤 그 칸 · 🚧 (준비중) · 👭 모임터(data-keep) = 이동 창 · 지금 장소 그대로 */
        document.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('#moveCafe .svc-cat'); if (!b) return;
            if (/준비중/.test(b.textContent) || b.hasAttribute('data-keep')) return;
            closeModal('moveModal'); deskReset(); if (window.shopSceneOn && shopSceneOn()) shopSceneClose(true);
        }, true);
        /* 🔽 오른쪽 위 메뉴 셋 (도련 11-01) : 🛠 책상 꾸미기 · ✂️ 스티커 만들기(→ 🎨 다꾸 작업실) · 📒 스티커 정리 · 한 개만 보이고 ▾ 를 누르면 나머지 둘
           다른 곳에 갔다 내 방으로 돌아올 때마다(deskGoRoom) 보이는 메뉴가 다음 것으로 돌아가요 (이 창이 열려 있는 동안만 기억 · 처음 = 책상 꾸미기) */
        const DTM_ITEMS = [['책상 꾸미기', () => deskRun('edit')], ['스티커 정리', () => window.bkSortOpen && bkSortOpen()], ['바인더 조립', () => window.bndOpen && bndOpen()]];   // 🧩 바인더 조립 공간 (도련 11-07 · js/binderroom.js) · 🍽 오늘 쓸 스티커는 📱 폰만 (도련 11-13 · 책상은 다이어리모드로 충분)
        /* ✂️ 스티커 만들기는 뺐어요 (도련 11-14 : 책상에서는 📱 태블릿으로 만들어요 · openCraft 코드는 그대로) */
        const DTM = { i: 0 };
        /* 🔽 ▾ 메뉴 = 틀 하나 (도련 11-23 · 1421 '공통 기능은 하나로' · 🛠 책상 꾸미기 ▾ · 🚪 이동 ▾ 가 같이 써요 · 새 ▾ 메뉴 = DKM 에 한 줄)
             DKM[id] = { items: [[이름, 할 일]], cur: () => 지금 칸 (있으면 버튼 글씨 = 그 이름 · 목록에 분홍) , name: 고정 글씨, before: 고르기 직전 }
             목록은 하나만 열려요 · 밖 톡 = 닫기 · 고르면 dkModesOff → deskTopGo (다이어리 · 모드를 정리한 뒤) */
        const DKM = {};
        const dkMenuHtml = (id, name, main) => `<span class="dtm" id="${id}"><button type="button" class="desk-shop-go dtm-main"${main ? ` id="${main}"` : ''} onclick="dkMenuToggle('${id}')" aria-haspopup="menu" aria-expanded="false" aria-label="${name}"><span class="dtm-t">${name}</span><b aria-hidden="true">▾</b></button><span class="dtm-list" hidden></span></span>`;
        function dkMenuPaint(id) {
            const m = document.getElementById(id), M = DKM[id]; if (!m || !M) return;
            const c = M.cur ? M.cur() : -1;
            if (c >= 0) m.querySelector('.dtm-t').textContent = M.items[c][0];
            m.querySelector('.dtm-list').innerHTML = M.items.map((x, i) => `<button type="button" role="menuitem" class="${i === c ? 'on' : ''}" onclick="dkMenuRun('${id}', ${i})">${x[0]}</button>`).join('');   // 지금 메뉴도 목록에 (분홍 · 정리 책상 '씰스티커 ▾' 목록처럼 · 도련 11-11)
        }
        function dkMenuToggle(id, on) {
            const m = document.getElementById(id); if (!m) return;
            const L = m.querySelector('.dtm-list'), open = on === undefined ? L.hidden : on;
            if (open) { Object.keys(DKM).forEach(k => { if (k !== id) dkMenuToggle(k, false); }); if (!L.children.length) dkMenuPaint(id); }   // 목록은 하나만 · 장소 외출 ▾ = 처음 열 때 그려요
            L.hidden = !open; m.classList.toggle('open', open); m.querySelector('.dtm-main').setAttribute('aria-expanded', String(open));
        }
        function dkMenuRun(id, i) { dkMenuToggle(id, false); const M = DKM[id], it = M && M.items[i]; if (!it) return; if (M.before) M.before(); dkModesOff(); deskTopGo(it[1]); }
        document.addEventListener('pointerdown', e => { Object.keys(DKM).forEach(k => { const m = document.getElementById(k); if (m && m.classList.contains('open') && !m.contains(e.target)) dkMenuToggle(k, false); }); }, true);
        /* 🛠 책상 꾸미기 ▾ (옛 이름 dtmPaint · dtmToggle · dtmRun = 위 틀을 가리키기만) */
        DKM.deskTopMenu = { items: DTM_ITEMS, cur: () => DTM.i, before: () => { if (window.dsClear) dsClear(); } };
        const dtmPaint = () => dkMenuPaint('deskTopMenu'), dtmToggle = on => dkMenuToggle('deskTopMenu', on), dtmRun = i => dkMenuRun('deskTopMenu', i);
        /* 📒 🧩 책상 모드 (도련 11-14) : 스티커정리모드 · 바인더조립모드 = 다이어리모드처럼 책상 위 · 오른쪽 위 메뉴는 그 모드 이름 · 다른 메뉴 · 이동을 누르면 그 모드는 닫혀요 */
        let dtmPrev = null;
        function dtmShow(name) {
            if (name) { const i = DTM_ITEMS.findIndex(x => x[0] === name); if (i < 0) return; if (dtmPrev == null) dtmPrev = DTM.i; DTM.i = i; }
            else { if (dtmPrev == null) return; DTM.i = dtmPrev; dtmPrev = null; }
            dtmPaint();
        }
        function dkModesOff() {
            try { if (window.bndIsOpen && bndIsOpen() && window.bndClose) bndClose(); } catch (e) {}
            try { if (window.abSpaceOff) abSpaceOff(); } catch (e) {}
        }
        function dtmNext() { DTM.i = (DTM.i + 1) % DTM_ITEMS.length; dtmPaint(); }
        /* 🚪 이동 ▾ (도련 11-23 · 위 ▾ 틀 그대로) : [이동] = 갈 곳 고르는 창 · [설정] = ⚙ 설정 메뉴 · [내 방 나가기] = 저장 게이지 → 인사 → 🌙 불 꺼진 문 → 앱 끄기 (js/roomexit.js) */
        const DKG_ITEMS = [[TXT.out, () => deskMoveOpen()], ['설정', () => { if (window.deskLeave) deskLeave(); openSettingsMenu(); }]];   // ⚙ 설정 = 장소에서 나와 책상 위에서 열어요 (외출 창의 [설정] 과 같아요 · 도련 12-11)   // 🌙 잠들기 = 왼쪽 아래 ⏻ 전원 버튼으로 옮겼어요 (도련 12-04 · js/roomexit.js rxPower)   // ⚙ 설정 = 예전 이동 창 왼쪽 위 '설정' 버튼 자리 (💻 📲 에선 이동 창에서 뺐어요 · 도련 11-23)
        DKM.deskMoveMenu = { items: DKG_ITEMS };
        /* 🚪 외출 ▾ 한 곳 (도련 12-11 '어디를 가든 외출 · 설정이 보이게 · 흩어져 있으면 공통으로') : 장소마다 오른쪽 위 = outMenuHtml('그 장소 자리 class') · 목록 = 책상과 같은 DKG_ITEMS (외출 · 설정) */
        let outN = 0;
        window.outMenuHtml = cls => { const id = 'outMenu' + (++outN); DKM[id] = { items: DKG_ITEMS }; return dkMenuHtml(id, TXT.out).replace('<span class="dtm"', `<span class="dtm out-dd ${cls || ''}"`); };
        function deskLeave() { if (window.bndClose) bndClose(); if (window.closeCraft) closeCraft(); if (window.closeCalRoom) closeCalRoom(); if (window.closeBoothPlace) closeBoothPlace(); if (window.closeStickerShare) closeStickerShare(); if (window.closePostRoom) closePostRoom(); if (window.closeWorld) closeWorld(); if (window.closeTarotRoom) closeTarotRoom(); if (window.closeArcRoom) closeArcRoom(); if (window.closeAquaRoom) closeAquaRoom(); if (window.closeClawRoom) closeClawRoom(); if (window.closeStopRoom) closeStopRoom(); if (window.closeGacha && document.body.classList.contains('gacha-on')) closeGacha(); }      // 📅 달력(벽)에서 다른 곳으로 = 달력을 떠나요
        function deskGoRoom() {                                                  // 🚪 내 방 = 어디서든 내 방 문을 지나 책상으로 (도련 10-31 · 가게는 가게 연출 · 그 밖 = roomGo)
            dtmNext();                                                           // 🔽 돌아올 때마다 오른쪽 위 메뉴가 다음 것으로 (도련 11-01)
            if (window.shopSceneOn && shopSceneOn() && !deskTryOn()) { shopSceneClose(); return; }   // 🏪 적용해보기에서 간 곳 = 빈 책상으로 돌아와요
            if (window.roomGo) roomGo(deskLeave); else deskLeave();
        }
        window.deskLeave = deskLeave;  window.deskGoRoom = deskGoRoom;
        /* 🧹 내 방을 떠날 때 처음처럼 (도련 11-11 : 🏪 샵 · 🚪 다른 곳에 갈 때 책상 위에 떠 있던 것이 따라오지 않게)
             창 = 닫기 (✕ 를 누른 것과 같이) · 상품 = 제자리로 (꺼내 둔 스티커 · 테이프 = 바구니 · 뽑아 둔 테이프 = 되감기) · 🚪 이동 창 · 알림 창은 그대로 */
        function deskReset() {
            const on = m => m.style.display === 'flex' || m.style.display === 'block';
            document.querySelectorAll('.modal').forEach(m => { if (m.id === 'moveModal' || m.id === 'customAlertModal' || !on(m)) return; const x = m.querySelector('.mt-x'); try { if (x) x.click(); } catch (e) {} if (on(m)) m.style.display = 'none'; });
            if (window.dsClear) dsClear();                                       // 🎀 꺼내 둔 스티커 · 테이프 = 바구니로
            if (window.dkwClose) dkwClose();                                     // ✏️ 🗄️ 펜꽂이 · 문구함 (서랍도 닫혀요)
            if (window.dkwPendOff) dkwPendOff();                                 // ✋ 다이어리를 기다리던 문구 = 제자리로
            ['dktZoom', 'dkbZoom'].forEach(id => { const z = document.getElementById(id); if (z && !z.hidden && window.dkwZoomOut) dkwZoomOut(z, true); });   // 🎀 🧺 확대한 정리함 · 책 바구니 (작은 소품 다시 보여요)
            deskBagOpen(-1);                                                     // 🛍️ 봉투 속 창 (상품은 봉투에 그대로)
            if (DK.edit) deskEditEnd(false);                                     // 🛠 책상 꾸미기 = 취소 (처음대로)
            try { dkvMenu(null); dknPanel(false); dknEmoClose(); const lb = document.getElementById('dkvLbPanel'); if (lb) lb.hidden = true; } catch (e) {}
            if (window.tmClose) tmClose(); dtmToggle(false); deskSelect(null);
            deskLeave();                                                         // 🧩 바인더 조립 · 작업실 · 달력 … 방들
        }
        window.deskReset = deskReset;
        /* ✕ 책상으로 (도련 11-15) : 📔 다이어리모드 · 📒 스티커정리모드 · 🧩 바인더조립모드에선 오른쪽 위 메뉴 · 이동 대신 이 ✕ 하나 (css/anime.css .dk-mode-x)
           톡 = 📒 🧩 저장하지 않고 나가기 (정리 · 조립한 게 있으면 한 번 물어요 · 저장은 ✔ 완료 · 도련 11-15) · 📔 = 꾸미던 게 있으면 '이 기기에서만 이어서' [확인] 뒤 다이어리를 책상에 내려놓기 (밖 톡으로는 안 나가요 · 1219) · ⛔ 예전 🔑 잠금 스위치(dkLock)는 영구 삭제 */
        function dkModeXBuild() {
            if (document.getElementById('dkModeX')) return;
            const b = document.createElement('button'); b.type = 'button'; b.id = 'dkModeX'; b.className = 'dk-mode-x'; b.textContent = '✕';
            b.setAttribute('aria-label', '닫기'); b.title = '책상으로';
            b.addEventListener('pointerdown', e => e.stopPropagation());
            b.addEventListener('click', e => { e.stopPropagation(); dkModeExit(); });
            document.body.appendChild(b);
        }
        async function dkModeExit() {
            const ab = document.getElementById('basketKindModal');
            if (ab && ab.classList.contains('abs-dkmode') && ab.style.display === 'flex') { if (window.abCancel) abCancel(); return; }   // 📒 스티커정리모드 (✕ = 저장 안 하고 · 정리한 게 있으면 물어요 · 도련 11-15)
            if (window.bndIsOpen && bndIsOpen()) { if (window.bndCancel) bndCancel(); else if (window.bndClose) bndClose(); return; }   // 🧩 바인더조립모드 (✕ = 조립 안 하고 · 놓은 게 있으면 물어요)
            if (document.documentElement.classList.contains('dk-bgon') && window.deskCloseDiary) {                                  // 📔 다이어리모드 = 꾸미던 게 있으면 묻고 (도련 11-15 · js/pagedone.js pgCloseAsk)
                if (window.pgCloseAsk && !(await pgCloseAsk())) return;
                deskCloseDiary();
            }
        }
        window.dkModeExit = dkModeExit;

        window.dkMenuToggle = dkMenuToggle; window.dkMenuRun = dkMenuRun; window.dtmShow = dtmShow; window.dkModesOff = dkModesOff; window.DTM = DTM; window.dtmToggle = dtmToggle; window.dtmRun = dtmRun;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskmenu'] = true;
