/* 말랑달콤 다이어리 - js/dyturn.js
   🔄 다이어리 돌리기 : 두 손가락으로 비틀기 · 날짜바는 똑바로
   쓰는 부품 : gdhand · stkcut · draw · textpanel · bdring · app · page */

        /* 🔄 다이어리 돌리기 (도련 11-28 '현실처럼 돌려서 다꾸' · 2D 툴처럼 보기만 돌려요 · 붙인 것 · 저장은 그대로)
           - 📅 날짜바 양 끝 ↺ ↻ 버튼 = 누를 때마다 90도 (도련 12-02 · 모서리 잡고 돌리기는 지웠어요) · 👆👆 두 손가락 비틀기 = 놓으면 가까운 90도 · 옆으로 누우면 화면에 맞게 살짝 작아져요
           - 돌아가는 점 = 종이(#canvasArea) 가운데 · 화면 → 종이 바꾸기는 여기 하나 : dyIn(화면 점 → 안 돌린 점) · dyOut(거꾸로) · dyVec(움직인 거리 → 종이 px) · dyRect(상자 · 너비 ÷ offsetWidth = 배율)
           - 지금 맞춘 것 = 📌 스티커 붙이기 · 옮기기 · 늘이기 · ✏️ 펜 · 그 밖의 문구는 돌린 동안 막아요 (gdHold) · 페이지 넘기기 · 바인더 꺼내기도 쉬어요
           - 기억하지 않아요 (겉표지를 덮으면 바로 · 앱을 켜면 늘 똑바로) */
        const DRT = { a: 0, s: 1, t: [0, 0] };
        const drW = () => document.getElementById('diaryWrapper');
        function drVis() {                                                      // 돌아가는 상자 = 보이는 종이 (📱 한 쪽 보기 = 종이 ∩ 책 · 두 상자 모두 같이 돌아서 겹친 곳 가운데는 그대로)
            const c = document.getElementById('canvasArea'), b = document.getElementById('diaryBook'), r = c && c.getBoundingClientRect(); if (!r || !r.width) return null;
            if (!b || !b.classList.contains('dy-one')) return r;
            const o = b.getBoundingClientRect(), L = Math.max(r.left, o.left), T = Math.max(r.top, o.top), R = Math.min(r.right, o.right), B = Math.min(r.bottom, o.bottom);
            return R > L && B > T ? { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T } : r;
        }
        function drPivot() { const r = drVis(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 0, y: 0 }; }
        function drMap(x, y, a, s, P) { const t = a * Math.PI / 180, dx = x - P.x, dy = y - P.y; return [P.x + s * (dx * Math.cos(t) - dy * Math.sin(t)), P.y + s * (dx * Math.sin(t) + dy * Math.cos(t))]; }
        function dyIn(x, y) { if (!DRT.a) return [x, y]; const P = drPivot(), t = -DRT.a * Math.PI / 180, dx = x - P.x, dy = y - P.y; return [P.x + dx * Math.cos(t) - dy * Math.sin(t), P.y + dx * Math.sin(t) + dy * Math.cos(t)]; }   // 돌리기만 풀어요 (작아진 크기는 그대로 → 상자 너비 ÷ offsetWidth = 화면 배율에 같이 들어가요)
        function dyOut(x, y) { return !DRT.a ? [x, y] : drMap(x, y, DRT.a, 1, drPivot()); }
        function dyVec(dx, dy) { if (!DRT.a && DRT.s === 1) return [dx, dy]; const t = -DRT.a * Math.PI / 180; return [(dx * Math.cos(t) - dy * Math.sin(t)) / DRT.s, (dx * Math.sin(t) + dy * Math.cos(t)) / DRT.s]; }
        function dyRect(el) {
            const r = el.getBoundingClientRect(); if (!DRT.a) return r;
            const Q = [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].map(p => dyIn(p[0], p[1])), X = Q.map(p => p[0]), Y = Q.map(p => p[1]);
            const L = Math.min(...X), T = Math.min(...Y), R = Math.max(...X), B = Math.max(...Y);
            return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T, x: L, y: T };
        }
        const dyRot = () => DRT.a, dyScale = () => DRT.s;
        function drApply(a, s, anim, t) {
            const w = drW(); if (!w) return; DRT.a = a; DRT.s = s; if (t) DRT.t = t;
            w.classList.toggle('dr-anim', !!anim); w.style.rotate = a ? a + 'deg' : ''; w.style.scale = s !== 1 ? String(s) : ''; w.style.translate = DRT.t[0] || DRT.t[1] ? `${DRT.t[0]}px ${DRT.t[1]}px` : '';
            document.documentElement.classList.toggle('dy-rot', !!(((a % 360) + 360) % 360));
            drHead();
        }
        /* 📅 날짜바는 똑바로 (도련 11-28 '날짜바는 고정') : 다이어리가 돌아도 날짜바는 서 있고 · 보이는 종이 위쪽 가운데 (돌리기 전과 같은 높이 차이)
           hy0 = 똑바로일 때 날짜바 가운데 - 종이 위 (px) · 날짜바 = 다이어리 안이라 반대로 돌리고(rotate) 옮겨요(translate · 원래 css translate 더하기) */
        function drHy0() {
            const hd = document.getElementById('pageHeader'), v = drVis(); if (!hd || !v || DRT.a) return;
            hd.style.translate = ''; hd.style.rotate = ''; const r = hd.getBoundingClientRect(); if (r.height) DRT.hy0 = { y: r.top + r.height / 2 - v.top, x: r.left + r.width / 2 - (v.left + v.width / 2) };
        }
        function drHead() {
            const hd = document.getElementById('pageHeader'); if (!hd) return;
            hd.style.translate = ''; hd.style.rotate = '';
            if (!(((DRT.a % 360) + 360) % 360) || !DRT.hy0) return;
            const v = drVis(); if (!v) return;
            const b = (getComputedStyle(hd).translate || '').split(/\s+/).map(parseFloat), bx = b[0] || 0, by = b[1] || 0;   // 📱 한 쪽 보기 css translate
            hd.style.rotate = -DRT.a + 'deg';
            const bk = document.getElementById('diaryBook'), up = dyVec(0, -1), cut = bk && bk.classList.contains('dy-one') && (bk.classList.contains('dy-r') ? up[0] < -.5 : up[0] > .5);   // 📱 한 쪽 보기 : 위쪽이 가려진 쪽(css clip)이면 아래에
            const ty = cut ? v.bottom - DRT.hy0.y * DRT.s : v.top + DRT.hy0.y * DRT.s;
            const r = hd.getBoundingClientRect(), [lx, ly] = dyVec(v.left + v.width / 2 + DRT.hy0.x * DRT.s - (r.left + r.width / 2), ty - (r.top + r.height / 2));
            hd.style.translate = `${(bx + lx).toFixed(1)}px ${(by + ly).toFixed(1)}px`;
        }
        function drOrigin() {                                                   // 돌아가는 점 = 종이 가운데 (wrapper 안 자리 · 안 돌린 채로 재요)
            const w = drW(), c = document.getElementById('canvasArea'); if (!w || !c) return;
            const a = DRT.a, s = DRT.s; w.style.rotate = ''; w.style.scale = ''; w.style.translate = '';
            const wr = w.getBoundingClientRect(), cr = drVis() || c.getBoundingClientRect();
            w.style.transformOrigin = `${(cr.left + cr.width / 2 - wr.left).toFixed(1)}px ${(cr.top + cr.height / 2 - wr.top).toFixed(1)}px`;
            drApply(a, s, false);
        }
        function drFit(a) {                                                     // 옆으로 눕히면 화면에 들어가게 (위 · 아래 메뉴 피해서 가운데로 · 작게) → { s, t: [x, y] 옮김 }
            if (!(((a % 180) + 180) % 180)) return { s: 1, t: [0, 0] };
            const ip = document.getElementById('innerPage'), cov = document.querySelector('#dyBack > .dy-cov'); if (!ip) return { s: 1, t: [0, 0] };
            const bk = document.getElementById('diaryBook'), one = bk && bk.classList.contains('dy-one');   // 📱 한 쪽 보기 = 한 쪽 너비만
            const W = one ? bk.offsetWidth + 40 : Math.max(ip.offsetWidth, cov ? cov.offsetWidth : 0), H = Math.max(ip.offsetHeight, cov ? cov.offsetHeight : 0), P = drPivot(), P0 = [P.x - DRT.t[0], P.y - DRT.t[1]];
            const tb = document.querySelector('.toolbar'), top = 20, bot = (tb && tb.offsetParent ? tb.getBoundingClientRect().top : window.innerHeight) - 12;
            const sc = Math.max(.3, Math.min(1, (window.innerWidth - 40) / H, (bot - top) / W)), cy = (top + bot) / 2, hw = H * sc / 2;
            const cx = Math.min(window.innerWidth - 20 - hw, Math.max(20 + hw, P0[0]));   // 가로는 그 자리 그대로 (화면 밖이면 안으로)
            return { s: sc, t: [Math.round(cx - P0[0]), Math.round(cy - P0[1])] };
        }
        function drPlace() {                                                    // 돌리기 준비 (두 손가락 비틀기 · 돌아가는 점) · 모서리 손잡이는 지웠어요 (도련 12-02)
            const ip = document.getElementById('innerPage'); if (!ip) return;
            drTwist(); if (!DRT.a) { drOrigin(); drHy0(); }
        }
        function drLetGo() { try { if (window.gdLetGo) gdLetGo(); if (window.skLetGo) skLetGo(); if (window.penRest) penRest(); } catch (e) {} }
        function drSnap(to) {                                                   // 그 각도로 착 (90도씩 · 화면에 맞게 크기 · 0.3초 뒤 0~359 로 정리)
            const n = ((to % 360) + 360) % 360, f = drFit(n);
            drApply(to, f.s, true, f.t);
            setTimeout(() => { if (drTw) return; drApply(n, f.s, false); drPlace(); if (typeof positionTextPanel === 'function') positionTextPanel(); if (window.bdSync) bdSync(); }, 300);
        }
        function drTurn(dir) {                                                  // 🔄 날짜바 ↺ (-1) · ↻ (+1) = 90도씩 (도련 12-02)
            if (!isCoverOpen || turn) return; drLetGo();
            if (!DRT.a) { drOrigin(); drHy0(); }
            const ph = document.getElementById('pageHeader');                   // 📅 돌아가는 동안 날짜바는 살짝 사라졌다가 다 돌면 다시 (도련 12-02 · css .ph-rot)
            if (ph) { ph.classList.add('ph-rot'); clearTimeout(drTurn.t); drTurn.t = setTimeout(() => ph.classList.remove('ph-rot'), 360); }
            drSnap(Math.round(DRT.a / 90) * 90 + 90 * dir);
        }
        /* 👆👆 두 손가락으로 비틀기 (빈 종이 · 판 위 · 스티커 · 문구 위는 그것만) : 15도 넘게 비틀면 돌기 시작 → 놓으면 90도 맞춤 */
        let drTw = null;
        const drAng = t => Math.atan2(t[1].clientY - t[0].clientY, t[1].clientX - t[0].clientX) * 180 / Math.PI;
        function drTwist() {
            const w = drW(); if (!w || w._drTw) return; w._drTw = 1;
            w.addEventListener('touchstart', e => {
                if (!isCoverOpen || turn || e.touches.length !== 2) { if (e.touches.length !== 2) drTw = null; return; }
                if ([...e.touches].some(t => t.target.closest && t.target.closest('.element-box, .bd-tool, button, textarea, input'))) return;
                drTw = { a0: drAng(e.touches), b0: DRT.a, on: false };
            }, { passive: true });
            w.addEventListener('touchmove', e => {
                if (!drTw || e.touches.length !== 2) return;
                let da = drAng(e.touches) - drTw.a0; da = ((da + 540) % 360) - 180;
                if (!drTw.on && Math.abs(da) < 15) return;
                if (!drTw.on) { drTw.on = true; drLetGo(); if (!DRT.a) { drOrigin(); drHy0(); } }
                if (e.cancelable) e.preventDefault();
                drApply(drTw.b0 + da, DRT.s, false);
            }, { passive: false });
            const end = e => {
                if (!drTw || e.touches.length >= 2) return; const t = drTw; drTw = null; if (!t.on) return;
                drSnap(t.b0 + Math.round((DRT.a - t.b0) / 90) * 90);
            };
            w.addEventListener('touchend', end); w.addEventListener('touchcancel', end);
        }
        function drReset() { if (DRT.a || DRT.s !== 1) { drApply(0, 1, false, [0, 0]); if (window.bdSync) bdSync(); } }
        window.dyTurn = drTurn; window.dyRotSet = a => { if (!DRT.a) { drOrigin(); drHy0(); } const f = drFit(a); drApply(a, f.s, false, f.t); drPlace(); };   // 🧪 시험용 (바로 돌려 놓기)

        window.dyIn = dyIn; window.dyOut = dyOut; window.dyVec = dyVec; window.dyRect = dyRect; window.dyRot = dyRot; window.dyScale = dyScale; window.drPlace = drPlace;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyturn'] = true;
