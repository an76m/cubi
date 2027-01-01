/* 말랑달콤 다이어리 - js/twz.js
   🗑 핀셋으로 뜯어 버리기
   쓰는 부품 : pin · space · dyturn · app · ellayer · pref */

        let twz = null;
        const twzReduce = () => calmMotion();
        function twzRoom(pin) {
            let room = document.getElementById('twzRoom');
            if (!room) {
                room = document.createElement('div'); room.id = 'twzRoom'; room.className = 'twz-room';
                room.innerHTML = '<div class="twz-tip"><b id="twzTitle"></b><span id="twzSay"></span><button type="button" class="twz-x" aria-label="그만두기">✕</button></div><div class="twz" id="twzTool"></div><span class="twz-del" id="twzDel" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 10.5v6M13.5 10.5v6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>삭제</span>';
                document.body.appendChild(room);
                const x = room.querySelector('.twz-x');
                x.addEventListener('pointerdown', e => e.stopPropagation()); x.addEventListener('click', e => { e.stopPropagation(); twzQuit(); });
                room.addEventListener('pointerdown', twzDown); room.addEventListener('pointermove', twzMove);
                room.addEventListener('pointerup', twzUp); room.addEventListener('pointercancel', twzUp);
                addEventListener('keydown', e => { if (e.key === 'Escape' && twz) twzQuit(); });
            }
            room.querySelector('#twzTool').innerHTML = pinSvg();                // 🪡 지금 쓰는 핀셋 모양
            room.querySelector('#twzTitle').textContent = '🗑 삭제';
            room.querySelector('#twzSay').textContent = pin ? '무엇이든 핀셋으로 집어 쭉 뜯어요' : '핀셋으로 이 스티커를 집어 쭉 뜯어요';
            room.hidden = false; room.classList.remove('bye');
            return room;
        }
        function elTweezers(el) {
            if (!el || !el.isConnected || el.classList.contains('el-dying')) return;
            if (twz) twzQuit();
            el.classList.remove('selected');
            if (twzReduce()) { el.remove(); spSave(false); return; }
            const room = twzRoom(false);
            twz = { room, tool: room.querySelector('#twzTool'), pin: false };
            twzAttach(el);
            twz.tool.classList.remove('shut', 'bye', 'in');
            const b = el.getBoundingClientRect(); twzToolAt(b.left + b.width / 2, b.bottom - 6);   // 처음엔 스티커 아래쪽에서 · 이후 포인터를 따라와요
            requestAnimationFrame(() => twz && twz.tool.classList.add('in'));
        }
        /* 📌 삭제핀 : 핀셋만 먼저 나와요 → 누른 곳의 것을 그때 집어요 */
        function twzPin(x, y) {
            if (twz) twzQuit();
            if (typeof selectedElement !== 'undefined' && selectedElement) { selectedElement.classList.remove('selected'); selectedElement = null; }
            const room = twzRoom(true);
            twz = { room, tool: room.querySelector('#twzTool'), pin: true, el: null };
            twz.tool.classList.remove('shut', 'bye', 'in');
            const ca = spPage().getBoundingClientRect();
            twzToolAt(x != null ? x : ca.left + ca.width / 2, y != null ? y : ca.top + ca.height / 2);
            requestAnimationFrame(() => twz && twz.tool.classList.add('in'));
        }
        function twzPick(x, y) {                                               // 누른 곳 맨 위의 것 (뜯기는 중인 것 · 뒷면 복제본은 빼요)
            const cv = spPage(), free = cv && cv.closest('.dy-free');   // 📄 바인더 링을 연 뒤 (꾸밈은 평소엔 못 눌러요 · js/bdfree.js bdFree) 에도 집어요
            if (free) cv.classList.add('bd-pick');
            try { return twzPickAt(x, y); } finally { if (free) cv.classList.remove('bd-pick'); }
        }
        function twzPickAt(x, y) {
            const pg = spPage(); return document.elementsFromPoint(x, y).map(n => { const b = n.closest && n.closest('.element-box'); return b && b.parentElement === pg ? b : null; }).find(b => b && !b.classList.contains('el-peel-back') && !b.classList.contains('el-dying')) || null;
        }
        function twzAttach(el) {                                               // 이 스티커를 뜯을 준비 (뒷면 복제본 · 손잡이 숨기기)
            el.classList.remove('selected');
            el.classList.add('el-dying');
            el.querySelectorAll('.handle, .rot-zone, .stretch-handle').forEach(h => h.style.display = 'none');
            const back = el.cloneNode(true); back.classList.add('el-peel-back'); back.removeAttribute('id'); back.style.clipPath = 'polygon(0 0, 0 0, 0 0)'; back.style.zIndex = Z_MAX + 500;   // 뜯긴 부분은 다른 스티커보다 위로 (문구 · 날짜바보다는 아래)
            back.querySelectorAll('textarea').forEach(t => { t.readOnly = true; t.tabIndex = -1; });
            el.after(back);
            Object.assign(twz, { el, back, H: el.offsetHeight, W: el.offsetWidth, base: el.style.transform || '', G: null, P: null, drag: null, done: false, full: false });
        }
        function twzDetach() {                                                 // 뜯지 않고 원래대로 붙여 둬요
            const t = twz; if (!t || !t.el) return;
            t.el.style.clipPath = ''; t.el.classList.remove('el-dying'); t.el.querySelectorAll('.handle, .rot-zone, .stretch-handle').forEach(h => h.style.display = ''); t.back.remove();
            t.el = null; t.back = null;
        }
        /* 스티커 안 좌표 ↔ 화면 좌표 (돌리기 · 크기 · 페이지 배율까지) */
        function twzGeo() {
            const t = twz, ca = spPage(), r = window.dyRect ? dyRect(ca) : ca.getBoundingClientRect(), k = r.width / (ca.offsetWidth || r.width) || 1;   // 🔄 돌린 다이어리 (js/page.js)
            const s = parseFloat(t.el.dataset.scale) || 1, a = ((parseFloat(t.el.dataset.rotation) || 0) + (parseFloat(t.el.style.rotate) || 0) + (window.dyRot ? dyRot() : 0)) * Math.PI / 180;   // 📄 바인더 쪽째 돌린 것까지 (js/bdfree.js bdFreeApply)
            const b = t.el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;   // 가운데는 화면에 보이는 그대로 (바인더 쪽 벌어짐 · 옮긴 쪽까지)
            return { toLoc: (X, Y) => { const ux = (X - cx) / k, uy = (Y - cy) / k; return [(ux * Math.cos(-a) - uy * Math.sin(-a)) / s + t.W / 2, (ux * Math.sin(-a) + uy * Math.cos(-a)) / s + t.H / 2]; } };
        }
        function twzToolAt(x, y) {
            const t = twz; if (!t) return; t.tip = [x, y]; pinOrg(t.tool); t.tool.style.transform = `translate(${x - TWZ_TIP[0]}px, ${y - TWZ_TIP[1]}px)${handFlip()} rotate(${TWZ_ANG}deg)`;
            t.room.querySelector('#twzDel').style.transform = `translate(${x + 10}px, ${y + 8}px)`;   // 🗑 삭제 표시는 핀셋 끝 옆에
        }
        /* 사각형을 반평면 (X - M)·n ≥ 0 (side = 1) / < 0 (side = -1) 으로 자른 다각형 */
        function twzClip(W, H, M, n, side) {
            const R = [[0, 0], [W, 0], [W, H], [0, H]], f = p => side * ((p[0] - M[0]) * n[0] + (p[1] - M[1]) * n[1]), out = [];
            for (let i = 0; i < 4; i++) {
                const a = R[i], b = R[(i + 1) % 4], fa = f(a), fb = f(b);
                if (fa >= 0) out.push(a);
                if ((fa >= 0) !== (fb >= 0)) { const u = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
            }
            return out;
        }
        const twzPoly = pts => pts.length < 3 ? 'polygon(0 0, 0 0, 0 0)' : 'polygon(' + pts.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(', ') + ')';
        /* 접기 : 집은 곳 G 가 지금 자리 P 로 → 접는 선 = G · P 의 가운데 수직선 · G 쪽은 뒤집혀 접는 선 너머로 */
        function twzPaint() {
            const t = twz, G = t.G, P = t.P, W = t.W, H = t.H;
            const dx = P[0] - G[0], dy = P[1] - G[1], L = Math.hypot(dx, dy);
            if (L < .5) { t.el.style.clipPath = ''; t.back.style.clipPath = 'polygon(0 0, 0 0, 0 0)'; t.full = false; return; }
            const n = [dx / L, dy / L], M = [(G[0] + P[0]) / 2, (G[1] + P[1]) / 2];
            t.el.style.clipPath = twzPoly(twzClip(W, H, M, n, 1));
            const bp = twzClip(W, H, M, n, -1); t.back.style.clipPath = twzPoly(bp);
            const a = 1 - 2 * n[0] * n[0], b = -2 * n[0] * n[1], d = 1 - 2 * n[1] * n[1], md = 2 * (M[0] * n[0] + M[1] * n[1]);   // 접는 선에 비추기 (가운데 기준)
            const C = [W / 2, H / 2], tx = a * C[0] + b * C[1] + md * n[0] - C[0], ty = b * C[0] + d * C[1] + md * n[1] - C[1];
            t.back.style.transform = `${t.base} matrix(${a}, ${b}, ${b}, ${d}, ${tx}, ${ty})`;
            let ar = 0; for (let i = 0; i < bp.length; i++) { const p = bp[i], q = bp[(i + 1) % bp.length]; ar += p[0] * q[1] - q[0] * p[1]; }
            t.full = Math.abs(ar) / 2 > W * H * .5;                            // 뜯긴 부분이 절반을 넘으면 사라져요 (도련 · 10-17)
        }
        function twzDown(e) {
            const t = twz; if (!t || t.done || e.button > 0) return;
            e.preventDefault();
            twzToolAt(e.clientX, e.clientY);                                    // 👆 터치는 닿은 곳으로 핀셋이 와요
            if (t.pin) {                                                       // 📌 삭제핀 : 누른 곳의 것을 집어요 · 없으면 그만두기
                const box = twzPick(e.clientX, e.clientY);
                if (!box || box !== t.el) { twzDetach(); if (!box) { twzQuit(); return; } if (twzReduce()) { box.remove(); spSave(false); return; } twzAttach(box); }
            }
            const L = twzGeo().toLoc(e.clientX, e.clientY);
            if (L[0] < -30 || L[0] > t.W + 30 || L[1] < -30 || L[1] > t.H + 30) { twzQuit(); return; }   // 스티커에서 먼 곳을 톡 = 그만두기
            const P0 = 7, x = Math.max(P0, Math.min(t.W - P0, L[0])), y = Math.max(P0, Math.min(t.H - P0, L[1]));
            const dl = x - P0, dr = t.W - P0 - x, dt = y - P0, db = t.H - P0 - y, m = Math.min(dl, dr, dt, db);   // 집은 곳에서 가장 가까운 가장자리부터 들려요
            const G = m === dl ? [P0, y] : m === dr ? [t.W - P0, y] : m === dt ? [x, P0] : [x, t.H - P0];
            t.G = G; t.off = [L[0] - G[0], L[1] - G[1]]; t.P = G.slice();
            t.drag = { id: e.pointerId };
            try { t.room.setPointerCapture(e.pointerId); } catch (er) {}
            t.tool.classList.add('shut');                                     // 집게를 꽉
            twzPaint();
            buzz(8);
        }
        function twzMove(e) {
            const t = twz; if (!t) return;
            twzToolAt(e.clientX, e.clientY);                                    // 🖱 핀셋 끝 = 포인터 (누르지 않아도 · 사라지는 중에도 따라와요)
            if (!t.drag || t.drag.id !== e.pointerId || !t.el) return;
            const L = twzGeo().toLoc(e.clientX, e.clientY);
            t.P = [L[0] - t.off[0], L[1] - t.off[1]];
            twzPaint();
            if (t.full) twzFinish();
        }
        function twzUp(e) {
            const t = twz; if (!t || !t.drag || t.drag.id !== e.pointerId) return;
            t.drag = null; t.tool.classList.remove('shut');
            if (t.done) return;                                                // 사라지는 중이면 그대로 사라져요
            if (t.full) { twzFinish(); return; }
            const P0 = t.P.slice(), t0 = performance.now();                    // 덜 뜯었으면 다시 착 붙어요
            const el0 = t.el, back = now => { if (twz !== t || t.drag || t.done || t.el !== el0) return; const p = Math.min(1, (now - t0) / 260), v = (1 - p) * (1 - p); t.P = [t.G[0] + (P0[0] - t.G[0]) * v, t.G[1] + (P0[1] - t.G[1]) * v]; twzPaint(); if (p < 1) requestAnimationFrame(back); else if (t.pin) twzDetach(); };   // 📌 삭제핀은 다시 붙으면 놓아줘요
            requestAnimationFrame(back);
        }
        const TWZ_FADE = 420;                                                  // 스티커가 사라지는 시간 (css twzVanish 와 같아요)
        function twzFinish() {                                                 // 절반 넘게 뜯긴 순간 : 계속 뜯기면서 스르르 → 다 사라지면 핀셋도
            const t = twz; if (!t || t.done) return;
            t.done = true;
            const el = t.el, bk = t.back;
            el.classList.add('twz-vanish'); bk.classList.add('twz-vanish');
            buzz([6, 30, 10]);
            setTimeout(() => {
                el.remove(); bk.remove();
                spSave(false);
                if (twz !== t) return;
                if (t.pin) { t.el = null; t.back = null; t.done = false; t.drag = null; t.tool.classList.remove('shut'); return; }   // 📌 삭제핀은 남아서 또 뜯어요
                t.drag = null; t.tool.classList.remove('shut'); t.tool.classList.add('bye'); t.room.classList.add('bye');
                setTimeout(() => { if (twz === t) twz = null; t.room.hidden = true; }, 400);
            }, TWZ_FADE);
        }
        function twzQuit() {                                                   // 지우지 않고 그만두기 : 원래대로
            const t = twz; if (!t) return;
            if (!t.done) twzDetach();
            twz = null; t.room.hidden = true;
        }
        window.elTweezers = elTweezers; window.twzPin = twzPin;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['twz'] = true;
