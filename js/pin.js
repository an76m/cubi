/* 말랑달콤 다이어리 - js/pin.js
   🪡 손에 든 핀셋 : 따라오기 · 쉬기 · 창 비켜 가기
   쓰는 부품 : gdown · space · gdpic · deskgd · abspace · gdhand · pref */

        /* 🗑️ 삭제 = 🩷 핀셋으로 뜯어서 버리기 (도련 · 2026-10-17 · 현실에서 스티커를 뜯어 버리는 느낌)
           - 삭제를 누르면 큼직한 핀셋이 나와서 마우스를 따라다녀요 (터치는 손가락이 닿는 곳으로) · 핀셋 끝 = 포인터 · 기울기는 글쓰기 필기구와 같아요
           - 스티커를 집은(누른) 곳에서부터 뜯겨요 : 집은 곳(가장 가까운 가장자리)이 핀셋을 따라오고, 접히는 선(집은 곳과 핀셋의 가운데 선)에서 하얀 뒷면이 뒤집혀요
           - 뜯긴 부분이 절반을 넘는 순간부터 스티커가 스르르 사라지기 시작해요 · 그동안에도 멈추지 않고 핀셋을 따라 계속 뜯겨요 (도련 10-17)
             핀셋은 끝까지 포인터에 붙어 다니다가 스티커가 다 사라진 뒤에 사라져요
           - 덜 뜯고 놓으면 다시 착 붙어요(핀셋은 그대로) · ✕ / Esc / 스티커에서 먼 곳을 톡 = 지우지 않고 그만두기
           - 앞면 · 뒷면(복제본) 모두 clip-path 다각형 · 뒷면은 접는 선에 비친 모양(matrix) · 연출 중인 것은 저장에서 빼요
           📌 삭제핀 (도련 · 10-17 · 페이지 빈 곳 메뉴 js/tapmenu.js) : 같은 핀셋인데 고른 것 하나가 아니라 페이지 위 무엇이든 집어서 뜯어요 (twzPin)
           - 집은 곳 맨 위의 스티커 · 사진 · 글 · 메모가 뜯겨요 · 하나를 버려도 핀셋은 남아서 계속 뜯을 수 있어요
           - 덜 뜯고 놓으면 다시 붙고 놓아줘요 · ✕ / Esc / 아무것도 없는 곳을 톡 = 그만두기 */
        const TWZ_ANG = 215; let TWZ_BOX = [0, 0], TWZ_TIP = [0, 0];      // 크기 · 집게 끝 = 든 핀셋 상품 그대로 (pinSvg)   // 크기 · 집게 끝(화면 px) · 기울기 = 필기구(pencup.js PC_ANG)와 같아요
        /* 🪡 핀셋 모양 = 🧁 상품공방 그림 그대로 (도련 11-02 · js/gdpic.js) : 📌 삭제핀 · 스티커 삭제핀 · 스티커 뜯는 핀셋이 모두 pinSvg() · 든 핀셋(없으면 첫 핀셋)
           - 왼팔 · 오른팔 (+ 몸) 조각 · 🔩 축이 있으면 누를 때 오므려요 (css .twz.shut) · 크기 · 집게 끝 = 상품 크기 · 쓰는끝 */
        function pinSvg() {
            const id = window.gdTwzId ? gdTwzId() : '', p = id && window.gdPic ? gdPic(id) : null, tip = window.gdPicTip && gdPicTip(p); if (!tip) return '';
            TWZ_BOX = p.size; TWZ_TIP = tip;
            return gdPicSvg(id, { parts: [['왼팔', 'twz-l'], ['오른팔', 'twz-r']], over: '몸' });
        }
        const pinOrg = el => { Object.assign(el.style, { width: TWZ_BOX[0] + 'px', height: TWZ_BOX[1] + 'px', transformOrigin: `${TWZ_TIP[0]}px ${TWZ_TIP[1]}px` }); };   // 📐 상품 크기 · 집게 끝에서 돌아요
        /* 🪡 핀셋 (도련 · 10-17 · 10-19) : 핀셋을 손에 든 동안 늘 보여요 · 절대 사라지지 않아요 · 🗄️ 문구함 🪡 핀셋 서랍 (js/gdhand.js gdHold) · 들어야 스티커를 만질 수 있어요
           - 쓰임이 없을 땐 그 자리에서 아주 느리게 위아래로 둥실 (공중에 떠서 기다리는 느낌) · 누르는 동안은 둥실 멈추고 집게가 오므라들어요
           - 💻 마우스 : 핀셋이 갈 수 있는 곳(pinOver : 페이지 · 🏷️ 씰 종이 · 🧩 조각 봉투 · 배경지)에선 마우스에 붙어 둥실거리며 따라와요
             갈 수 없는 곳(하단메뉴 · 창 · 버튼 · 메뉴 · 날짜바)으로 마우스가 가면 그 끝자리에 멈춰 둥실 (마우스 화살표가 보여요) · 돌아오면 다시 따라와요
           - 📱 폰 · 📲 패드 : 핀셋과 상관있는 곳(pinRel)을 누를 때만 그 자리로 옮겨 가요 · 나머지를 누르면 그 자리에 둥실
           - ✏️ 그리기 · ✂️ 스티커 칼 · ✏️ 펜꽂이를 쓰는 동안은 따라오지 않고 그 자리에 둥실 (pinBusy)
           - 비키는 건 핀셋을 내려놓거나(🗄️ 문구함 서랍) · 표지로 돌아가거나 · 🗑 뜯기 화면의 핀셋이 대신 나올 때뿐 (pinOff) */
        let pinRelNow = false, pinLast = null, pinEl = null, pinWatch = 0, pinKind = 'pc', pinHold = false, pinFollow = false;   // pinHold : 핀셋 자리에서 눌러 끄는 중 (스티커를 옮기는 동안은 어디서든 따라와요)
        const pinOpen = () => { const p = spHost(); return !!p && p.offsetParent !== null; };   // 🏠 지금 공간의 판 (진짜 = #innerPage · 🏪 연습장)
        const pinOff = () => !!twz || !((window.twzHeld && twzHeld() && pinOpen()) || (window.pinForce && pinForce() && twzHandOk()));   // 🪡 정리 공간 이형지북은 핀셋이 저절로 (js/basket.js pinForce · 도련 10-29)
        const pinBusy = () => document.body.classList.contains('draw-on') || !!document.querySelector('body.sk-held, .sk-knife.grab, .rl-ruler.grab, #pcRoom:not([hidden]):not(.rest)');   // ✂️ 칼 · 📏 자를 잡고 있는 동안은 핀셋이 안 따라와요 (도련 10-19)
        const PIN_BTN = '#abUpHost .ab-it';                                // 🤍 책상에 띄운 이형지북의 스티커 = 버튼이지만 핀셋이 다가가 집어요 (도련 11-22)
        const PIN_AREA = '#pelRoom, #pmRoom, #pcbRoom, #absRoom, #abUpHost .abf-rl', pinIn = n => spHost().contains(n) || !!n.closest(PIN_AREA);   // + 지금 공간의 판   // 🪡 핀셋이 갈 수 있는 곳 (📄 모조지 종이 #pmRoom : 오린 스티커를 핀셋으로 떼요 · 도련 10-21)
        const pinTop = (x, y) => document.elementsFromPoint(x, y).find(n => !n.closest('.pin-cur, .el-peel-back'));
        function pinOver(x, y) {
            const top = pinTop(x, y);
            if (!top || pinBusy() || top.closest('.pel-hint, #pageHeader, .tap-menu') || (top.closest('button') && !spHost().contains(top) && !top.closest(PIN_BTN))) return false;   // 안내 · 날짜 바 · 메뉴 · 창의 버튼 (페이지 안 😊 기분 · ☀️ 날씨 도장은 페이지라 돼요)
            if (pinIn(top)) return true;
            return top === document.body || top === document.documentElement || !!top.closest('#diaryWrapper, #bgPatternLayer');   // 🖼 배경지 (다이어리 둘레 · 무늬 배경)
        }
        function pinRel(x, y) {                                                  // 👆 핀셋과 상관있는 곳 (그 자리로 옮겨 가요) · 아니면 그 자리에 둥실
            const top = pinTop(x, y);
            return !!top && !pinBusy() && pinIn(top) && (!!top.closest(PIN_BTN) || !top.closest('.rl-ruler, .sk-knife, button, input, select, textarea, a, .tap-menu, .page-header, #pageHeader, .pel-hint, .bd-tool, .bd-back'));
        }
        const pinDev = e => e.pointerType === 'mouse' || e.pointerType === 'pen' ? 'pc' : Math.min(screen.width, screen.height) < 600 ? 'phone' : 'pad';   // ✏️ 펜(애플 펜슬 · S펜)은 마우스처럼 : 닿기 전 떠 있는 펜 끝도 따라와요 (펜 호버 · 도련 10-21)
        function pinStart() {
            pinEl = document.createElement('div'); pinEl.className = 'twz pin-cur in bob'; pinEl.setAttribute('aria-hidden', 'true'); pinEl.innerHTML = pinSvg();
            pinOrg(pinEl);                                                     // 📐 처음부터 상품 크기 (도련 11-05 : 처음 든 순간 크기 없이 그려져 화면만큼 커 보였어요)
            if (!pinLast) { const c = spPage(), r = c && c.getBoundingClientRect(); if (r && r.width) pinLast = [r.left + r.width / 2, r.top + r.height / 2]; }   // 처음 = 페이지 가운데 (왼쪽 위 0,0 에 뜨지 않게)
            document.body.appendChild(pinEl); pinFollow = false;
            if (window.toolGlow) toolGlow(pinEl);                              // ✨ 든 순간 한 번 반짝 (js/gdhand.js)
            if (pinLast) pinPut(...pinLast);
            pinWatch = setInterval(() => { if (pinOff()) pinStop(); else pinDodge(); }, 120);   // 메뉴 · 창이 가리면 비켜요 (pinDodge)
        }
        /* 메뉴 · 창이 둥실 떠 있는 핀셋과 겹치면 창 바로 바깥의 가장 가까운 빈자리로 스르르 비켜요 (도련 10-19)
           - 화면 안에서만 · 창에서 멀리 가지 않아요 (창 둘레 바로 옆) · 손이 닿아 있는 동안 · 💻 마우스를 따라오는 동안은 안 움직여요
           - 핀셋을 쓰는 창(떼는 창)은 비키지 않아요 */
        let pinDown = 0;
        window.addEventListener('pointerdown', () => { pinDown = 1; }, true);
        ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { pinDown = 0; }, true));
        const PIN_WALL = '.modal > .modal-content, .twz-say.on';   // 페이지 팝업메뉴(.tap-menu)는 피하지 않아요 (도련 10-19 · 메뉴가 핀셋 위에 떠요)
        const PIN_COVER = '#gdCabModal[style*="display: flex"], #stickerToolModal[style*="display: flex"], #basketModal[style*="display: flex"], #basketKindModal[style*="display: flex"], #shelfCornerModal[style*="display: flex"], #shelfKindModal[style*="display: flex"], #paperModal[style*="display: flex"], #tteokModal[style*="display: flex"], #leafModal[style*="display: flex"]';   // 🪟 고르는 창 위에 뜬 🪡 핀셋 · ✂️ 가위도 비키지 않아요 (도련 10-22)
        const pinCovered = () => !!document.querySelector(PIN_COVER);   // 🗂 문구함 · ✨ 스티커 창 · 🪟 고르는 창 : 든 문구는 그 창 뒤로 (비키지 않아요 · css · 도련 10-22)
        function dodgeBy(b) {                                                   // b : 떠 있는 도구의 테두리 → 비킬 거리 [dx, dy] (안 겹치면 null) · ✂️ 가위도 같이 써요 (js/scissors.js scsFrame)
            if (pinCovered()) return null;
            const vis = el => { const r = el.getBoundingClientRect(); return r.width && r.height && getComputedStyle(el).visibility !== 'hidden' ? r : null; };
            const walls = [...document.querySelectorAll(PIN_WALL)].filter(el => !el.closest('.modal') || el.closest('.modal').style.display === 'flex').map(vis).filter(Boolean);
            if (!walls.length) return null;
            const M = 10, W = innerWidth, H = innerHeight;
            const hit = (dx, dy) => walls.some(r => b.left + dx < r.right + 4 && b.right + dx > r.left - 4 && b.top + dy < r.bottom + 4 && b.bottom + dy > r.top - 4);
            if (!hit(0, 0)) return null;
            const inside = (dx, dy) => b.left + dx >= M && b.right + dx <= W - M && b.top + dy >= M && b.bottom + dy <= H - M;
            const fit = (dx, dy) => [Math.min(Math.max(dx, M - b.left), W - M - b.right), Math.min(Math.max(dy, M - b.top), H - M - b.bottom)];   // 화면 안으로
            let best = null;
            walls.forEach(r => [[r.left - M - b.right, 0], [r.right + M - b.left, 0], [0, r.top - M - b.bottom], [0, r.bottom + M - b.top]].forEach(([dx, dy]) => {
                const c = fit(dx, dy), d = Math.hypot(c[0], c[1]), ok = inside(c[0], c[1]) && !hit(c[0], c[1]);
                if (!best || (ok && !best.ok) || (ok === best.ok && d < best.d)) best = { c, d, ok };
            }));
            if (!best || !best.ok) {                                            // 빈자리가 없으면 덜 가리는 화면 구석 쪽으로
                const cs = [[M - b.left, M - b.top], [W - M - b.right, M - b.top], [M - b.left, H - M - b.bottom], [W - M - b.right, H - M - b.bottom]];
                const area = (dx, dy) => walls.reduce((a, r) => a + Math.max(0, Math.min(b.right + dx, r.right) - Math.max(b.left + dx, r.left)) * Math.max(0, Math.min(b.bottom + dy, r.bottom) - Math.max(b.top + dy, r.top)), 0);
                const c = cs.sort((p, q) => area(...p) - area(...q) || Math.hypot(...p) - Math.hypot(...q))[0]; best = { c };
            }
            return Math.hypot(best.c[0], best.c[1]) < 2 ? null : best.c;
        }
        function pinDodge() {
            if (!pinEl || pinDown || pinFollow || !pinLast || pinEl.classList.contains('glide')) return;
            const c = dodgeBy(pinEl.getBoundingClientRect()); if (!c) return;
            pinEl.classList.add('glide'); pinPut(pinLast[0] + c[0], pinLast[1] + c[1]);
            setTimeout(() => { if (pinEl) pinEl.classList.remove('glide'); }, 620);
        }
        function pinStop() {
            clearInterval(pinWatch); if (pinEl) pinEl.remove(); pinEl = null; pinFollow = false; document.body.classList.remove('pin-on');
        }
        function pinStay() { pinFollow = false; document.body.classList.remove('pin-on'); if (pinEl && !pinHold) pinEl.classList.add('bob'); }   // 그 자리에 멈춰 둥실 (💻 마우스 화살표가 보여요)
        const pinPut = (x, y) => { pinLast = [x, y]; pinOrg(pinEl); pinEl.style.transform = `translate(${x - TWZ_TIP[0]}px, ${y - TWZ_TIP[1]}px)${handFlip()} rotate(${TWZ_ANG}deg)`; };
        function pinMove(e) {
            pinKind = pinDev(e); if (pinIsAuto()) return;                       // 🪡 저절로 쓰는 핀셋은 따로 (아래 pinCome)
            if (!pinEl) { if (pinOff()) return; pinStart(); }
            if (pinKind !== 'pc') {                                             // 📱 📲 터치 : 상관있는 곳만 옮겨 가요 (누른 순간 정해요)
                pinFollow = false; document.body.classList.remove('pin-on');
                if (e.type === 'pointerdown') pinRelNow = pinRel(e.clientX, e.clientY);
                if (!pinRelNow) return;
                pinEl.classList.remove('bob', 'glide'); pinPut(e.clientX, e.clientY); return;   // 손이 닿으면 둥실 멈춤
            }
            const on = (pinHold && (e.buttons & 1)) || pinOver(e.clientX, e.clientY);
            if (!on) { pinStay(); return; }
            pinFollow = true; document.body.classList.add('pin-on'); pinEl.classList.remove('glide');
            pinEl.classList.toggle('bob', !(e.buttons & 1));                    // 💻 마우스에 붙어 둥실 · 누르는 동안은 멈춤
            pinPut(e.clientX, e.clientY);
        }
        document.addEventListener('pointermove', pinMove, true);
        /* 🪡 📔 다이어리모드 : 핀셋은 페이지 · 책상 · 스티커 떼는 창 어디서든 손에 든 채 (도련 11-13) · 빈 책상을 톡 = 그 자리에 내려놔요 (공중에 떠 있어요 · 톡 = 다시 고르기 · js/deskgd.js)
           끌기 · 스티커 · 창 · 버튼은 그대로 · 이 톡은 내려놓기만 (책상모드로 안 넘어가요 · js/drive.js dkwAteAt) */
        let pinTap = null;
        window.addEventListener('pointerdown', e => { pinTap = e.pointerType === 'mouse' && e.button === 0 && window.twzHeld && twzHeld() && document.documentElement.classList.contains('dk-bgon') ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; }, true);
        window.addEventListener('pointerup', e => {
            const t = pinTap; pinTap = null; if (!t || t.id !== e.pointerId || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8 || !pinEl || !window.dkwAirPut) return;
            const top = pinTop(e.clientX, e.clientY), H = document.documentElement;
            if (!top || pinIn(top) || top.closest('#diaryBook, .page-header, #pageHeader, .toolbar, button, .modal, .dsk, .dkw-fl, .dkw-strip, .desk-top-r, #dkModeX')) return;
            if (!(top === document.body || top === H || top.closest('#diaryWrapper, #bgPatternLayer'))) return;   // 빈 책상(다이어리 둘레 바탕)만
            const id = window.gdTwzId && gdTwzId(); if (!id) return;
            const k = pinEl; window.dkwAteAt = Date.now();
            if (window.dkwAirPut(id, k, false)) pinStop();
        }, true);
        window.pinOver = pinOver; window.pinRel = pinRel; window.pinBusy = pinBusy; window.dodgeBy = dodgeBy;   // ✂️ 가위도 핀셋과 같은 규칙 (js/scissors.js scsRel · scsFrame)
        document.addEventListener('pointerdown', e => { pinHold = false; pinMove(e); if (pinEl && !pinIsAuto() && (pinKind === 'pc' ? pinFollow : pinRelNow)) { pinEl.classList.add('shut'); pinEl.classList.remove('bob'); pinHold = true; } }, true);
        ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { pinHold = false; if (pinEl && !pinIsAuto()) { pinEl.classList.remove('shut'); pinEl.classList.add('bob'); } }, true));
        document.addEventListener('mouseout', e => { if (!e.relatedTarget && pinEl && !pinIsAuto()) pinStay(); });   // 💻 마우스가 창 밖으로 나가면 그 자리에 둥실
        window.pinAt = e => { pinMove(e); if (pinEl) { pinRelNow = false; pinEl.classList.add('bob'); pinPut(e.clientX, e.clientY); } };   // 🪡 놓인 핀셋을 막 집은 순간 (그 누름은 js/gdhand.js gdDown 이 먹어서 여기로 안 와요)
        /* 🪡 저절로 쓰는 핀셋 (도련 12-29 · 스위치 = js/gdown.js TWZ_MODE)
           - 다이어리모드 · 스티커 정리에서 고른 핀셋이 다이어리 오른쪽 옆에 둥실 떠 있기만 해요 (누를 수 없는 그림 · 마우스를 안 따라와요 · 다른 문구를 써도 그대로)
           - 스티커를 누르는 순간 pinCome(x, y) = 바로 그 자리에서 집고 (날아오는 시간 없음) → 손을 따라다니다가 → 놓으면 그 자리에서 살짝만 옆으로 비켜나 둥실 (pinSpot · 도련 12-29 '제자리로 가는 게 기계적 · 살짝 옆으로') · 책을 덮거나 이형지북을 바꾸면 다시 책 옆에서
           - 📱 폰은 평소엔 안 보이고 집을 때만 나타나요 */
        let pinA = false, pinPt = 'mouse', pinByeT = 0, pinGlideT = 0, pinSpot = null;   // pinSpot = 비켜나 쉬는 자리 (판 안의 비율 · 책을 옮겨도 같이)
        const pinIsAuto = () => !!(pinEl && pinEl._auto);
        const pinHost = () => {                                                 // 옆에 떠 있을 판 (정리 공간 = 이형지북 · 다이어리모드 = 다이어리) · 없으면 안 떠요
            const L = window.pinForce && pinForce() ? [...document.querySelectorAll('#absRoom .ab-rel.srt[data-pg]')] : !pinOpen() || !spOpen() || (spKeep() && UI.desk() && !document.documentElement.classList.contains('dk-bgon')) ? [] : [spHost(), ...document.querySelectorAll('#dyBack .dy-cov')];
            const R = L.map(n => n && n.getBoundingClientRect()).filter(r => r && r.width); if (!R.length) return null;
            return { l: Math.min(...R.map(r => r.left)), t: Math.min(...R.map(r => r.top)), r: Math.max(...R.map(r => r.right)), b: Math.max(...R.map(r => r.bottom)) };
        };
        function pinRest(H) {                                                   // 쉬는 자리 (집게 끝의 화면 자리) : 오른쪽 옆 → 자리가 없으면 오른쪽 아래 → 왼쪽 → 그래도 없으면 오른쪽 화면 끝에 반쯤
            const a = TWZ_ANG * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), f = handFlip() ? -1 : 1;
            const P = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const x = i * TWZ_BOX[0] - TWZ_TIP[0], y = j * TWZ_BOX[1] - TWZ_TIP[1]; return [f * (x * c - y * s), x * s + y * c]; });
            const l = Math.min(...P.map(p => p[0])), r = Math.max(...P.map(p => p[0])), t = Math.min(...P.map(p => p[1])), b = Math.max(...P.map(p => p[1])), w = r - l, G = 18;
            if (H.r + G + w > innerWidth - 6 && H.b + G + (b - t) <= innerHeight - 8) return [H.r - r - 6, H.b + G - t];   // 옆이 좁고 아래가 비었으면 = 오른쪽 아래
            const x = H.r + G + w <= innerWidth - 6 ? H.r + G - l : H.l - G - w >= 6 ? H.l - G - r : innerWidth - w * .55 - l;
            return [x, Math.max(70 - t, Math.min(innerHeight - 20 - b, (H.t + H.b) / 2 - (t + b) / 2))];
        }
        const pinAt0 = H => pinSpot ? [H.l + (H.r - H.l) * pinSpot[0], H.t + (H.b - H.t) * pinSpot[1]] : pinRest(H);   // 지금 쉬는 자리 (아직 안 썼으면 책 옆)
        function pinAside(H) {                                                  // 붙인 곳에서 살짝 옆 (손잡이 쪽 · 거리는 조금씩 달라요) → 화면 안
            const f = handFlip() ? -1 : 1, x = Math.max(24, Math.min(innerWidth - 24, pinLast[0] + f * (26 + Math.random() * 14))), y = Math.max(24, Math.min(innerHeight - 24, pinLast[1] + 5 + Math.random() * 11));
            pinSpot = [(x - H.l) / (H.r - H.l), (y - H.t) / (H.b - H.t)]; return [x, y];
        }
        function pinAutoOn(id, at) {
            pinEl = document.createElement('div'); pinEl.className = 'twz pin-cur rest in'; pinEl.setAttribute('aria-hidden', 'true'); pinEl.innerHTML = pinSvg(); pinEl._auto = id;
            document.body.appendChild(pinEl); pinPut(...(at || pinAt0(pinHost()))); pinEl.classList.add('bob');
        }
        const pinGlide = (p, near) => { pinEl.classList.toggle('near', !!near); pinEl.classList.add('glide'); pinPut(...p); clearTimeout(pinGlideT); pinGlideT = setTimeout(() => { if (pinEl) pinEl.classList.remove('glide'); }, 620); };
        function pinTick() {
            const id = window.twzAutoId ? twzAutoId() : '', H = id && !twz ? pinHost() : null;
            if (!H && !pinA) pinSpot = null;
            if (pinIsAuto() && !pinA && !pinByeT && (!H || pinEl._auto !== id)) pinStop();
            if (!H || pinA || UI.menu()) return;
            if (!pinEl) { pinAutoOn(id); return; }
            if (!pinIsAuto()) return;
            const p = pinAt0(H); if (Math.hypot(p[0] - pinLast[0], p[1] - pinLast[1]) > 1.5) pinGlide(p);   // 다이어리를 옮기거나 화면 크기가 바뀌면 따라가요
        }
        setInterval(pinTick, 200);
        window.pinCome = (x, y) => {
            const id = window.twzAutoId ? twzAutoId() : ''; if (!id || twz || pinA) return;
            clearTimeout(pinByeT); pinByeT = 0; clearTimeout(pinGlideT);
            if (pinEl && pinEl._auto !== id) pinStop();
            if (!pinEl) { pinAutoOn(id, [x, y]); }
            pinA = true; pinEl.classList.remove('bob', 'glide', 'near', 'rest', 'bye'); pinEl.classList.add('shut'); pinPut(x, y);
            document.body.classList.add('twz-on'); if (pinPt === 'mouse') document.body.classList.add('pin-on');
        };
        function pinGo() {                                                      // 놓으면 = 살짝 옆으로 (📱 스르르 사라져요)
            if (!pinA) return; pinA = false; document.body.classList.remove('twz-on', 'pin-on'); if (!pinEl) return;
            pinEl.classList.remove('shut'); pinEl.classList.add('rest', 'bob');
            const H = UI.menu() ? null : pinHost();
            if (H) pinGlide(pinAside(H), true); else { pinEl.classList.add('bye'); pinByeT = setTimeout(() => { pinByeT = 0; if (pinIsAuto() && !pinA) pinStop(); }, 400); }
        }
        window.addEventListener('pointerdown', e => { pinPt = e.pointerType; }, true);
        window.addEventListener('pointermove', e => { pinPt = e.pointerType; if (!pinA || !pinEl || e.isPrimary === false) return; if (e.pointerType === 'mouse' && !e.buttons) pinGo(); else pinPut(e.clientX, e.clientY); }, true);
        ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, pinGo, true)); window.addEventListener('blur', pinGo);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pin'] = true;
