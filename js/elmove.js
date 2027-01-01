/* 말랑달콤 다이어리 - js/elmove.js
   👆 붙인 것 고르기 · 옮기기 · 완료한 페이지 고정
   쓰는 부품 : app · textpanel · tapmenu · space · pagedone · gdhand · ellayer */

        /* 🔒 페이지 스티커 크기 바꾸기 막기 (도련 · 2026-10-16) : 빨간 점선 네모의 꼭짓점 · 두 손가락 · 마우스 휠로 크기가 안 바뀌어요 (돌리기 · 옮기기는 그대로)
           다시 켜려면 false 로 바꾸면 돼요 (크기 코드는 그대로 있어요) */
        const EL_SCALE_LOCK = true;
        /* 📄 스티커는 진짜처럼 페이지 밖으로 삐져나갈 수 있어요 (도련 · 2026-10-17 · #canvasArea overflow: visible)
           - 다만 가운데는 페이지 안에 있어야 붙어 있어요 = 최대 반쯤만 밖으로 (밖으로 나간 부분은 ✂️ 스티커 칼로 잘라 버리는 게 다꾸의 맛) */
        function elKeepCenter(el, x, y) {
            const ca = spPage(); if (!ca) return [x, y];
            const W = el.offsetWidth, H = el.offsetHeight, PW = ca.offsetWidth, PH = ca.offsetHeight;
            const L = ca.closest('.dk-cover') ? PW / 2 : 0;                     // 📕 표꾸 : 표지는 오른쪽 쪽 (js/dypage.js dkCv)
            return [Math.max(L - W / 2, Math.min(PW - W / 2, x)), Math.max(-H / 2, Math.min(PH - H / 2, y))];
        }
        window.elKeepCenter = elKeepCenter;
        /* 🔒 ✅ 완료한 페이지 = 붙인 것 모두 고정 (도련 11-14 · js/pagedone.js · 예전 '손댄 지 24시간 지나면 하나씩 고정'은 없앴어요)
           - 고정된 것 : 옮기기 · 돌리기 · 크기 · 글 고치기 · 메뉴(순서 · 🗑 삭제) 모두 안 돼요 · 덧붙이기도 안 돼요
           */
        const elLocked = el => !!el && !!(window.pgDoneNow && pgDoneNow());
        function elLockSay(x, y) { const t = '✅ 완성한 페이지예요 · 고칠 수 없어요'; if (window.twzSay && x != null) twzSay(x, y, t, 2000); else return showMsg(t); }
        window.elLocked = elLocked; window.elLockSay = elLockSay;
        document.addEventListener('focusin', e => {                           // 🔒 완료한 페이지의 글
            const t = e.target, b = t && t.tagName === 'TEXTAREA' && t.closest('#canvasArea > .element-box');
            if (b && elLocked(b)) { t.readOnly = true; t.blur(); const r = b.getBoundingClientRect(); elLockSay(r.left + r.width / 2, r.top + r.height / 2); }
        }, true);
        function makeTransformable(el) {
            zRoom(); el.style.zIndex = zIndexCounter++;
            const p0 = 100 + (window.dyVisX ? dyVisX() : 0);                   // 새로 놓는 자리 : 보이는 쪽의 왼쪽 위 (📱 한쪽 보기 · 오른쪽 쪽이면 오른쪽 쪽에 · 도련 10-19)
            let posX = p0, posY = 100, scale = 1, rotation = 0; el._p0 = p0;

            /* 네 꼭짓점 : 잡고 돌리면 회전 + 가운데로 당기면 작게 · 바깥으로 밀면 크게 (눈에 안 보이는 터치 칸 · 도련 · 2026-10-13)
               · 손가락 2개로 벌리면 확대/축소 + 비틀면 회전 · 마우스 휠로 확대/축소 */
            ['tl', 'tr', 'bl', 'br'].forEach(c => {
                const z = document.createElement('div');
                z.className = 'rot-zone rot-' + c;
                el.appendChild(z);
            });

            /* 🎀 마스킹테이프 (js/tape.js) : 자른 테이프는 길이를 못 바꿔요 (도련 11-04 · 현실처럼 = 길이는 롤에서 뽑을 때 · ↔ 손잡이 없앴어요) */
            let stretchHandle = null, initialW = 0;
            const tapeImg = el.querySelector('img');
            if (tapeImg && typeof isTapeSrc === 'function' && isTapeSrc(tapeImg.dataset.src)) el.classList.add('is-tape');

            /* 🪶 끌어 옮기기 (맨 위 레이어로 · 놓은 뒤에도 맨 위)
               - 모두 6% 커지고 그림자를 단 채 떠서 따라와요 */
            let lift = 1, liftRaf = 0, lifted = false;
            function liftTo(to) {
                cancelAnimationFrame(liftRaf);
                const from = lift, t0 = performance.now();
                const step = now => {
                    const k = Math.min(1, (now - t0) / 140), e = 1 - (1 - k) * (1 - k);
                    lift = from + (to - from) * e;
                    updateTransform();
                    if (k < 1) liftRaf = requestAnimationFrame(step);
                };
                liftRaf = requestAnimationFrame(step);
            }

            function updateTransform() {
                el.style.transform = `translate(${posX}px, ${posY}px) scale(${scale * lift}) rotate(${rotation}deg)`;
                el.style.setProperty('--inv', Math.min(5, 1 / (scale || 1)));
            }
            
            el.dataset.posX = posX; el.dataset.posY = posY;
            el.dataset.scale = scale; el.dataset.rotation = rotation;
            updateTransform();

            let actionType = null;
            let startX, startY, startAngle, initialX, initialY, pinch = null, rotD0 = 0, rotS0 = 1;

            function getClientPos(e) {
                if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
                return { x: e.clientX, y: e.clientY };
            }

            const onStart = (e) => {
                if (elLocked(el)) { const p0 = getClientPos(e); e.stopPropagation(); if (e.cancelable) e.preventDefault(); actionType = null; elLockSay(p0.x, p0.y); return; }   // 🔒 고정
                /* 두 번째 손가락이 다른 것 위에 닿으면 고른 걸 바꾸지 않음 */
                if (e.touches && e.touches.length > 1 && selectedElement && selectedElement !== el) return;
                selectElement(el);
                const pos = getClientPos(e);
                startX = pos.x; startY = pos.y;
                posX = parseFloat(el.dataset.posX) || 0;
                posY = parseFloat(el.dataset.posY) || 0;
                scale = parseFloat(el.dataset.scale) || 1;
                rotation = parseFloat(el.dataset.rotation) || 0;

                pinch = null;
                if (e.touches && e.touches.length > 1) {
                    actionType = 'pinch';
                } else if (e.target.classList && e.target.classList.contains('rot-zone')) {
                    actionType = 'rotate';
                    const rect = el.getBoundingClientRect();
                    startAngle = Math.atan2(pos.y - (rect.top + rect.height / 2), pos.x - (rect.left + rect.width / 2)) * (180 / Math.PI) - rotation;
                    rotD0 = Math.hypot(pos.x - (rect.left + rect.width / 2), pos.y - (rect.top + rect.height / 2)); rotS0 = scale;   // 가운데(피봇)까지 거리 → 크기
                } else if (stretchHandle && e.target === stretchHandle) {
                    actionType = 'stretch';
                    initialW = parseFloat(el.style.width) || el.offsetWidth;
                    if (!el.dataset.own && el._tapeMax == null) el._tapeMax = initialW;   // 🎒 저장된 테이프는 줄이기만 (롤과 이어져 있지 않아요 · js/tape.js)
                } else {
                    actionType = 'move';
                    initialX = posX; initialY = posY;
                }
                e.stopPropagation();
            };

            const onMove = (e) => {
                if (!actionType) return;
                if (e.cancelable) e.preventDefault();
                if (e.touches && e.touches.length > 1) {
                    const a = e.touches[0], b = e.touches[1];
                    const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
                    const ang = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) * (180 / Math.PI);
                    if (actionType !== 'pinch' || !pinch) {
                        actionType = 'pinch';
                        pinch = { d0: d || 1, a0: ang, s0: parseFloat(el.dataset.scale) || 1, r0: parseFloat(el.dataset.rotation) || 0 };
                        return;
                    }
                    if (!EL_SCALE_LOCK) scale = Math.max(0.2, Math.min(5, pinch.s0 * (d / pinch.d0)));   // 🔒 크기 막기면 돌리기만
                    rotation = pinch.r0 + (ang - pinch.a0);
                    el.dataset.scale = scale; el.dataset.rotation = rotation;
                    updateTransform();
                    if (el === selectedElement) positionTextPanel();
                    return;
                }
                if (actionType === 'pinch') return;
                const pos = getClientPos(e);

                if (actionType === 'move') {
                    const [ddx, ddy] = window.dyVec ? dyVec(pos.x - startX, pos.y - startY) : [pos.x - startX, pos.y - startY];   // 🔄 돌린 다이어리 = 손 움직임도 돌려서
                    if (!lifted && Math.hypot(ddx, ddy) > 6) {
                        lifted = true;
                        if (!el.dataset.bgp) { zRoom(); el.style.zIndex = zIndexCounter++; }   // 📄 배경 모조지는 옮겨도 뒤에 그대로
                        el.classList.add('lifting'); liftTo(1.06);                      // 모두 살짝 떠서 옮겨요 (그림자 : css .lifting)
                    }
                    posX = initialX + ddx;
                    posY = initialY + ddy;
                    [posX, posY] = elKeepCenter(el, posX, posY);                 // 📄 페이지 밖으로 반쯤은 나가도 돼요 (가운데만 페이지 안)
                    el.dataset.posX = posX; el.dataset.posY = posY;
                } else if (actionType === 'rotate') {
                    const rect = el.getBoundingClientRect();
                    const currentAngle = Math.atan2(pos.y - (rect.top + rect.height / 2), pos.x - (rect.left + rect.width / 2)) * (180 / Math.PI);
                    rotation = currentAngle - startAngle;
                    el.dataset.rotation = rotation;
                    const d = Math.hypot(pos.x - (rect.left + rect.width / 2), pos.y - (rect.top + rect.height / 2));
                    if (!EL_SCALE_LOCK && rotD0 > 8) { scale = Math.max(0.2, Math.min(5, rotS0 * d / rotD0)); el.dataset.scale = scale; }   // 가까이 → 작게 · 멀리 → 크게 (🔒 크기 막기면 돌리기만)
                } else if (actionType === 'stretch') {
                    const a = rotation * Math.PI / 180;
                    const [vx, vy] = window.dyVec ? dyVec(pos.x - startX, pos.y - startY) : [pos.x - startX, pos.y - startY], d = (vx * Math.cos(a) + vy * Math.sin(a)) / (scale || 1);
                    const tmax = el.dataset.own ? +el.dataset.ownMax || initialW : el._tapeMax != null ? el._tapeMax : 1200;   // 🎒 롤에 남은 만큼만 늘어나요
                    el.style.width = Math.round(Math.max(40, Math.min(1200, tmax, initialW + d))) + 'px';
                }
                updateTransform();
                if (el === selectedElement) positionTextPanel();
            };

            const onEnd = () => {
                if (actionType === 'stretch' && el.dataset.own && window.ownQty) {   // 🎒 늘인 만큼 롤이 더 줄어요 (줄인 건 돌아오지 않아요)
                    const w = parseFloat(el.style.width) || 0, used = +el.dataset.ownUsed || 0;
                    if (w > used + .5) { el.dataset.ownUsed = w; if (typeof saveData === 'function') saveData(false); ownQty(el.dataset.own, w - used, el).catch(() => {}); }
                }
                actionType = null; pinch = null;
                if (lifted) { lifted = false; el.classList.remove('lifting'); land(); }
            };
            /* 내려앉기 : 살짝 눌렸다가(0.98) 제자리 크기로 */
            function land() {
                cancelAnimationFrame(liftRaf);
                const from = lift, t0 = performance.now();
                const step = now => {
                    const k = Math.min(1, (now - t0) / 260);
                    lift = k < .55 ? from + (.98 - from) * (1 - (1 - k / .55) ** 2) : .98 + .02 * Math.sin((k - .55) / .45 * Math.PI / 2);
                    updateTransform();
                    if (k < 1) liftRaf = requestAnimationFrame(step);
                };
                liftRaf = requestAnimationFrame(step);
            }

            el.addEventListener('wheel', (e) => {
                if (EL_SCALE_LOCK) return;                                      // 🔒 크기 막기 : 휠로 크기가 안 바뀌어요
                if (elLocked(el)) return;                                       // 🔒 고정 (도련 10-29)
                e.preventDefault();
                scale = parseFloat(el.dataset.scale) || 1;
                posX = parseFloat(el.dataset.posX) || 0;
                posY = parseFloat(el.dataset.posY) || 0;
                rotation = parseFloat(el.dataset.rotation) || 0;
                scale += e.deltaY < 0 ? 0.05 : -0.05;
                scale = Math.max(0.2, Math.min(scale, 5));
                el.dataset.scale = scale;
                updateTransform();
                if (el === selectedElement) positionTextPanel();
            });

            el.addEventListener('mousedown', onStart);
            el.addEventListener('touchstart', onStart, { passive: false });
            window.addEventListener('mousemove', onMove);
            window.addEventListener('touchmove', onMove, { passive: false });
            window.addEventListener('mouseup', onEnd);
            window.addEventListener('touchend', onEnd);
            window.addEventListener('touchcancel', onEnd);                     // 끊겨도 (펜슬 등) 떼던 스티커를 제자리에 돌려놔요
        }
        function selectElement(el) {
            if (selectedElement !== el) panelOffset = null;
            if (selectedElement) selectedElement.classList.remove('selected');
            selectedElement = el;
            selectedElement.classList.add('selected');
            updateTextPanel();
            idleArm();
        }
        /* 👆 사진 · 스티커 같은 그림을 골라 놓고 3초 동안 이동 · 회전 · 크기 조절(손가락 · 마우스 · 창 누르기)을 안 하면 선택 풀기
           - 누르고 있는 동안은 기다리고, 뗀 뒤부터 다시 3초 · 사진 꾸미기 창의 글 입력 중이거나 순서 메뉴가 열려 있으면 끝날 때까지 기다려요
           - 글상자는 그대로 (쓰는 중에 풀리면 안 되니까요) */
        const idleMs = () => (window.clearSec ? clearSec() : 3) * 1000;   // 설정 '자동으로 사라지는 시간'(팝업메뉴와 같은 값)
        let idleTimer = 0, idleDown = false;
        function idleArm() {
            clearTimeout(idleTimer); idleTimer = 0;
            const el = selectedElement;
            if (!el || idleDown || el.querySelector('textarea')) return;
            idleTimer = setTimeout(() => {
                idleTimer = 0;
                if (selectedElement !== el || !el.isConnected || idleDown) return;
                const a = document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.closest('#textPanel');
                if (typing || document.getElementById('layerMenu') || document.querySelector('.tap-menu.elem')) { idleArm(); return; }
                el.classList.remove('selected');
                selectedElement = null;
                updateTextPanel();
            }, idleMs());
        }
        const idleTouch = e => {
            idleDown = e.type === 'mousedown' || e.type === 'touchstart' ? true : !!(e.touches && e.touches.length);
            if (idleDown) { clearTimeout(idleTimer); idleTimer = 0; } else idleArm();
        };
        ['mousedown', 'touchstart', 'mouseup', 'touchend', 'touchcancel'].forEach(t => document.addEventListener(t, idleTouch, { capture: true, passive: true }));
        /* ✏️ 애플펜슬 : 아이패드는 펜슬로 끌자마자 그림 끌어 옮기기 · 글자 고르기를 시작해서 (손가락은 꾹 눌러야 시작) 끌기가 중간에 끊겨요
           → 페이지 스티커 · 🏷️ 씰스티커 · 🧩 조각스티커(비닐 찢기) · 📄 모조지스티커 화면에서는 펜슬일 때 그 동작을 막아요 (글상자 · 버튼은 그대로) */
        document.addEventListener('touchstart', e => {
            const t = e.touches[0], tg = e.target;
            if (!e.cancelable || !t || t.touchType !== 'stylus' || !tg.closest) return;
            if (tg.closest('textarea, input, button, select')) return;
            if ((tg.closest('.element-box') && spPage().contains(tg)) || tg.closest('.pel-room')) e.preventDefault();   // 🏠 지금 공간의 종이 (진짜 · 🏪 연습장)
        }, { capture: true, passive: false });
        document.getElementById('canvasArea').addEventListener('click', (e) => {
            if (e.target.id === 'canvasArea') {
                /* 고른 게 있으면 선택 해제가 먼저 · 해제된 상태에서 누르면 추가 메뉴 (js/tapmenu.js) */
                if (selectedElement) {
                    selectedElement.classList.remove('selected');
                    selectedElement = null;
                    updateTextPanel();
                    if (window.tmClose) tmClose();
                } else if (window.tmOpen) tmOpen(e);
            }
        });
        /* 📄 페이지 바깥(스킨 부분)을 눌러도 선택 풀기 · 메모(글상자)도 같이 (빨간 점선이 사라져요) */
        document.addEventListener('pointerdown', (e) => {
            const t = e.target;
            if (!selectedElement || !(t === document.body || t === document.documentElement || t.id === 'diaryWrapper' || t.id === 'diaryBook')) return;
            const a = document.activeElement;
            if (a && a.closest && a.closest('#canvasArea') && a.blur) a.blur();
            selectedElement.classList.remove('selected');
            selectedElement = null;
            updateTextPanel();
            if (window.tmClose) tmClose();
        }, true);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['elmove'] = true;
