/* 말랑달콤 다이어리 - js/scissors.js
   ✂️ 가위 : 손 위에 떠서 따라오고 · 싹둑싹둑 움직여요
   쓰는 부품 : 손에 드는 법 js/gdhand.js · 오리는 모양 = js/papermaker.js */

        /* ✂️ 가위 (도련 10-19) : 문구함 → 페이지에 놓고 → 누르면 손에 · 📄 모조지스티커는 가위로만 오려요 (js/papermaker.js)
           - 든 가위는 화면 위에 떠서 따라와요 (.scs-cur · 📒 수첩 · 모조지 종이 위로도) · 날은 벌린 채
           - 오리는 동안 : 조금 갈 때마다(SCS_STEP) 날이 싹둑 닫혔다 벌어져요 (소리 없음 · 도련 10-19) · 가위 끝이 오리는 방향으로 부드럽게 돌아요
           - 자른 선은 싹둑 한 번마다 한 토막씩 늘어나요 (papermaker 의 d.shown) · 페이지 빈 곳을 누르면 허공에 싹둑
           - 종이는 가만히 있어요 (칼선 없이 마음대로 오리니까 · 도련 10-19) */
        const SCS_STEP = 12, SCS_MAX = 14, SCS_REST = -62, SCS_LAY = -20;   // SCS_REST = 든 가위 기울기 (날이 왼쪽 위 · 도련 10-21) · SCS_LAY = 놓인 가위 (css .bd-tool.scissors)
                             // 싹둑 한 번 거리(px) · 가장 벌린 각도 · 쉬는 기울기(도) (10-21 : 더 자주 싹둑싹둑 · 도련)
        const SCS_WALK = 46, SCS_GAP = 120;                                     // 들고 다닐 때도 이만큼 가면 싹둑 · 싹둑 사이 최소 시간(ms)
        /* 🎯 가위 조준 (도련 10-21) : 누르는 자리(손가락 · 마우스) 위로 SCS_LIFT 만큼 띄워서 가위가 손에 안 가려져요
           - 진짜 자르는 자리 = 가위 날 끝 = 빨간 십자선 (.scs-aim · FPS 게임처럼) → 십자선이 지나간 대로 오려져요 (js/papermaker.js scsAim)
           - 💻 마우스는 화살표가 그대로 보여요 (누르는 자리) */
        const SCS_LIFT = 100;
        const scsSvg = id => window.gdPicSvg ? gdPicSvg(id, { parts: [['날1', 'scs-b'], ['날2', 'scs-a']] }) : '';   // ✂️ 상품공방 그림 (날1 · 날2 가 축에서 벌어져요 · 조각이 없으면 디자인 그대로)
        const scs = { el: null, x: 0, y: 0, ang: SCS_REST, to: SCS_REST, snip: -1e9, raf: 0, cut: null, on: false, gx: null, gy: 0, dodgeT: 0 };
        /* ✂️ 가위가 갈 수 있는 곳 = 🪡 핀셋과 같은 규칙 (도련 10-21 · js/elements.js pinOver · pinRel · pinBusy) + 📄 모조지 종이 위
           - 💻 마우스 : 갈 수 없는 곳(하단메뉴 · 창 · 버튼 · 메뉴 · 날짜바)으로 가면 그 끝자리에 멈추고 화살표 · 돌아오면 다시 따라와요
           - 📱 📲 터치 : 가위와 상관있는 곳을 누를 때만 그 자리로 · 나머지는 그 자리에
           - ✏️ 그리기 · ✂️ 칼 · 📏 자 · ✏️ 펜꽂이를 쓰는 동안은 안 따라와요 · 창 · 메뉴가 가리면 비켜요 (scsFrame · dodgeBy) */
        function scsRel(x, y, e) {
            const top = document.elementsFromPoint(x, y).find(n => !n.closest('.scs-cur, .pin-cur, .twz-say'));
            if (!top) return false;
            if (top.closest('.pm-z')) return !(window.pinBusy && pinBusy());      // 📄 모조지 종이 = 오리는 곳
            return e && e.pointerType === 'touch' ? !!(window.pinRel && pinRel(x, y)) : !!(window.pinOver && pinOver(x, y));   // ✏️ 펜은 마우스처럼 (닿기 전부터 따라와요)
        }
        let scsDown = 0;                                                        // 누르는 동안 : 비키지 않고 · 🎈 둥실도 멈춰요 (body.gd-press · css)
        window.addEventListener('pointerdown', () => { scsDown = 1; document.body.classList.add('gd-press'); }, true);
        ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { scsDown = 0; document.body.classList.remove('gd-press'); }, true));
        function scsPut(x, y, e, force) {                                       // 따라가기 (force : 손에 든 순간) · x, y = 누르는 자리 → 가위는 SCS_LIFT 위
            if (!force && !scs.cut && !scsRel(x, y, e)) { document.body.classList.remove('scs-on'); return; }
            scs.gx = null;                                                      // 비키던 중이면 그만
            y -= SCS_LIFT;
            if (!scs.el) { scs.el = document.createElement('div'); scs.el.className = 'scs-cur'; document.body.appendChild(scs.el); }
            if (scs.id !== gdHeld) {                                            // 든 가위 그림 (가위마다) · 🎯 자르는 자리 = 쓰는끝 (그림 px → 54 × 126 상자)
                scs.id = gdHeld; scs.el.innerHTML = scsSvg(gdHeld);
                const p = window.gdPic && gdPic(gdHeld); scs.piv = gdPicTip(p);   // 📐 상품 크기 · 쓰는끝 (gdBuild 가 검수한 가위만 들 수 있어요)
                Object.assign(scs.el.style, { width: p.size[0] + 'px', height: p.size[1] + 'px', transformOrigin: `${scs.piv[0]}px ${scs.piv[1]}px` });
            }
            if (!scs.aim) { scs.aim = document.createElement('div'); scs.aim.className = 'scs-aim'; scs.aim.setAttribute('aria-hidden', 'true'); document.body.appendChild(scs.aim); }
            if (!scs.cut && scs.on) {                                           // 들고 다닐 때도 가끔 싹둑 (귀엽게)
                scs.walk = (scs.walk || 0) + Math.hypot(x - scs.x, y - scs.y);
                if (scs.walk >= SCS_WALK && performance.now() - scs.snip > SCS_GAP * 2) { scs.walk = 0; scsSnip(); }
            }
            if (scs.cut) {                                                      // ✂️ 오리는 중 : 간 거리만큼 싹둑 · 가는 방향으로 돌기
                const c = scs.cut, dx = x - c.x, dy = y - c.y, l = Math.hypot(dx, dy);
                if (l >= 6) { c.acc += l; c.x = x; c.y = y; scs.to = Math.atan2(dy, dx) * 180 / Math.PI + 90; }
                if (c.acc >= SCS_STEP && performance.now() - scs.snip > SCS_GAP) { c.acc = 0; scsSnip(); if (c.on) c.on(); }
            }
            scs.x = x; scs.y = y; scs.el.hidden = false; scs.aim.hidden = false; scs.on = true;
            document.body.classList.toggle('scs-on', !e || e.pointerType !== 'touch');   // 💻 ✏️ 따라오는 중 (마우스 · 펜)
            if (!scs.raf) scs.raf = requestAnimationFrame(scsFrame);
        }
        function scsHide() { scs.on = false; scs.cut = null; if (scs.el) scs.el.hidden = true; if (scs.aim) scs.aim.hidden = true; document.body.classList.remove('scs-on'); }
        function scsSnip() { scs.snip = performance.now(); buzz(4); }
        function scsFrame(t) {
            scs.raf = 0;
            if (!gdScs() || !spOpen()) { scsHide(); return; }
            if (!scs.on || !scs.el) return;
            if (scs.cut && scs.cut.acc >= 2 && t - scs.snip > SCS_GAP) { scs.cut.acc = 0; scsSnip(); if (scs.cut.on) scs.cut.on(); }   // ✂️ 손을 멈춰도 남은 만큼 싹둑 → 자른 선이 십자선까지 따라와요
            if (!scs.cut && !scsDown && !document.body.classList.contains('scs-on') && t - scs.dodgeT > 120 && window.dodgeBy) {   // 🚪 창 · 메뉴가 가리면 바로 옆 빈자리로 스르르 (🪡 핀셋 pinDodge 와 같아요)
                scs.dodgeT = t;
                if (scs.gx == null) { const c = dodgeBy(scs.el.getBoundingClientRect()); if (c) { scs.gx = scs.x + c[0]; scs.gy = scs.y + c[1]; } }
            }
            if (scs.gx != null) { scs.x += (scs.gx - scs.x) * .12; scs.y += (scs.gy - scs.y) * .12; if (Math.hypot(scs.gx - scs.x, scs.gy - scs.y) < .5) { scs.x = scs.gx; scs.y = scs.gy; scs.gx = null; } }
            let d = ((scs.to - scs.ang + 540) % 360) - 180; scs.ang += d * (scs.cut ? .22 : .1);   // 손떨림에 덜덜 떨지 않게 부드럽게
            const k = t - scs.snip, o = k < 45 ? 1 - .92 * k / 45 : k < 120 ? .08 + .92 * (k - 45) / 75 : 1;   // 싹둑 : 0.045초에 닫고 0.075초에 다시 벌려요 (10-21 빠르게)
            const a = (o * SCS_MAX).toFixed(2), g = scs.el.querySelectorAll('g.scs-a, g.scs-b'), pv = scs.piv;
            if (g.length === 2) { scs.el.querySelector('g.scs-b').style.transform = `rotate(${-a}deg)`; scs.el.querySelector('g.scs-a').style.transform = `rotate(${a}deg)`; }   // 날1 · 날2 = 축에서 (js/gdpic.js transform-origin)
            scs.el.style.transform = `translate(${scs.x - pv[0]}px, ${scs.y - pv[1]}px) rotate(${scs.ang.toFixed(2)}deg)`;   // 자르는 자리가 십자선 위에
            if (scs.aim) scs.aim.style.transform = `translate(${scs.x}px, ${scs.y}px)`;   // 🎯 십자선 = 날 끝 (돌지 않아요)
            scs.raf = requestAnimationFrame(scsFrame);
        }
        /* 📄 모조지 오리기 (js/papermaker.js) : 시작 · 끝 · 싹둑마다 on() (자른 선을 한 토막 늘려요) */
        function scsCutStart(x, y, on) { if (!gdScs()) return false; scs.cut = { x, y: y - SCS_LIFT, acc: 0, on }; scsPut(x, y, null, true); return true; }   // x, y = 누르는 자리 (자르는 자리는 십자선)
        function scsCutEnd(done) { if (!scs.cut) return; scs.cut = null; scs.to = SCS_REST; if (done) scsSnip(); }

        window.scsAim = P => gdScs() ? [P[0], P[1] - SCS_LIFT] : P; window.scsLift = () => gdScs() ? SCS_LIFT : 0;   // 🎯 누르는 자리 → 자르는 자리 (js/papermaker.js)

        window.scsCutStart = scsCutStart; window.scsCutEnd = scsCutEnd;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['scissors'] = true;
