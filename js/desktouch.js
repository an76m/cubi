/* 말랑달콤 다이어리 - js/desktouch.js
   👆 책상 소품 손짓 : 톡 · 끌기 · 놓기 · 고른 것 표시
   쓰는 부품 : desk · deskitem · deskdrawer · deskvol · deskfall · desklights · deskown */

        /* 👆 책상 소품 손짓 셋 (도련 11-12 정리 · deskWire 가 불러요)
             dkItemTap = 평소 톡 : 소품 동작(불 · 기계 · 알람 끄기 · js/deskcustom.js dcTap) → 담는 소품 · 서랍 · 칸 (dkHomeTap) → 연결한 기능
             dkItemEditTap = 🛠 꾸미기 톡 = 고르기 (그린 칸이면 그 칸) · 🏪 적용해보기 톡 = 앱처럼 소품 동작 + 기능 창
             dkItemDrop = 🛠 · 🏪 끌어 놓기 = 집게 사진은 줄에 · 자리 저장 (같이 움직인 것 · 다이어리 권도) */
        function dkItemTap(el, x, y) {
            const v = dkDef(el).view; if (v && window.dvOpen) { if (dkIsTank(dkDef(el)) && window.aqView && aqView(el, v)) return; dvOpen(v, el); return; }   // 🧊 크게 3D 보기 (🐠 어항 · js/deskview.js)
            if (window.dcTap && dcTap(el, x, y)) return;
            if (dkHomeTap(el, x, y)) return;
            if (el.dataset.fn) deskRun(el.dataset.fn);
        }
        function dkItemEditTap(el, x, y) {
            const z = dkzHit(dkHomes()[el.dataset.u] || [], dkzPct(el, x, y));   // 👆 그린 칸을 톡 = 그 칸 메뉴 (소품 메뉴 대신 · 도련 10-30)
            DK.zone = z ? `${el.dataset.u}|${z.k}` : null; deskSelect(el);
        }
        function dkItemDrop(el, riders) {
            if (window.dlPegDrop) dlPegDrop(el);                                  // 📷 집게 사진 = 줄 가까이 놓으면 집혀요 (js/desklights.js)
            const fall = dkFall(el, (riders || []).map(r => r.o));               // 🍎 공중이면 아래로 (js/deskfall.js) · 저장 = 놓일 자리
            [el].concat((riders || []).map(r => r.o)).forEach(o => {
                if (o.classList.contains('dk-vol')) { dkvSet(o.dataset.b, dkvFromEl(o)); return; }   // 📔 같이 옮긴 다이어리 권
                const v = { x: Math.round(parseFloat(o.style.left)), y: Math.round(parseFloat(o.style.top)) }, it = DK.items.find(i => i.u === o.dataset.u);
                DK.base[o.dataset.u] = v; if (it) { it.x = v.x; it.y = v.y; }
            });
            dkSave(); dkLayers(); fall();
        }
        function deskWire(el) {
            let p = null;
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
                if (!DK.edit && window.appGrab && dkDef(el).kind === 'app') { appGrab(ev, el); return; }   // 💿 앱 카드 = 평소에도 끌어서 컴퓨터 · 서랍에 (js/deskapp.js)
                if (!DK.edit && window.accGrab && accKind((DK.items.find(i => i.u === el.dataset.u) || {}).id)) { accGrab(ev, el, el.dataset.u); return; }   // 🎀 악세사리 = 평소에도 끌어서 다이어리 · 서랍에 (js/dyacc.js)
                if (!DK.edit) { p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, tap: true, dd: dkdDrag(el, ev.clientX, ev.clientY) }; if (p.dd) try { el.setPointerCapture(ev.pointerId); } catch (e) {} return; }   // 평소 = 톡만 (안 움직여요) · ✋ 서랍 칸 = 끌어서 열고 닫기
                dkFallEnd(el);
                p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, l: parseFloat(el.style.left), t: parseFloat(el.style.top), on: false };
                if (dkDef(el).surf) {                                            // 위에 올려 둔 물건은 함께 움직여요
                    const mine = deskSurfs(null).filter(s => s.el === el);
                    p.riders = [...document.querySelectorAll('#deskStage .desk-item, #deskStage .dk-vol')].filter(o => o !== el && deskOn(o, mine)).map(o => ({ o, dx: parseFloat(o.style.left) - p.l, dy: parseFloat(o.style.top) - p.t }));
                }
                if (dkIsBox(el)) {                                               // 🧺 담는 소품 = 안에 든 소품 · 다이어리도 함께
                    const ins = [...document.querySelectorAll('#deskStage .desk-item, #deskStage .dk-vol')].filter(o => o !== el && dkItemBox(o) === el && !(p.riders || []).some(r => r.o === o)).map(o => ({ o, dx: parseFloat(o.style.left) - p.l, dy: parseFloat(o.style.top) - p.t }));
                    if (ins.length) p.riders = (p.riders || []).concat(ins);
                }
                try { el.setPointerCapture(ev.pointerId); } catch (e) {}
            });
            el.addEventListener('pointermove', ev => {
                if (p && ev.pointerId === p.id && p.dd) { p.dd.move(ev.clientX, ev.clientY); return; }   // ✋ 서랍 끌기
                if (!p || ev.pointerId !== p.id || p.tap) return;
                if (!p.on && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 4) return;
                if (el.classList.contains('flat')) return;                       // 🍭 깔개는 끌어도 안 움직여요 (늘 상품 처음 자리 · dkMatFollow)
                if (!p.on) { deskSelect(el); DK.drag = true; }
                p.on = true; el.classList.add('lift');
                let x = p.l + (ev.clientX - p.x0) / DK.s, y = p.t + (ev.clientY - p.y0) / DK.s;
                const snap = DK.snap !== ev.shiftKey, w = el.offsetWidth, h = el.offsetHeight;
                let gh = null, gv = null;
                if (snap) { x = Math.round(x / DESK_PX) * DESK_PX; y = Math.round(y / DESK_PX) * DESK_PX; }   // 16px 칸
                if (snap && !el.classList.contains('wall')) {
                    const M = DESK_M, cx = x + w / 2;
                    let best = null;                                             // 가장 가까운 면 : 다른 소품 위 · 책상 (다리가 놓일 자리 = 뒤쪽 선 조금 앞)
                    deskSurfs(el).forEach(s => { if (p.riders && p.riders.some(r => r.o === s.el)) return; const d = Math.abs(y + h - s.y); if (cx >= s.x0 && cx <= s.x1 && d < M && (!best || d < best.d)) best = { d, y: s.y }; });
                    const foot = DESK_EDGE.back + 40, df = Math.abs(y + h - foot);
                    if (df < M && (!best || df < best.d)) best = { d: df, y: foot, g: DESK_EDGE.back };
                    if (best) { y = best.y - h; gh = best.g != null ? best.g : best.y; }
                    if (Math.abs(x - DESK_EDGE.left) < M) { x = DESK_EDGE.left; gv = DESK_EDGE.left; }
                    else if (Math.abs(x + w - DESK_EDGE.right) < M) { x = DESK_EDGE.right - w; gv = DESK_EDGE.right; }
                }
                x = Math.max(-w / 2, Math.min(DESK_W - w / 2, x)); y = Math.max(0, Math.min(DESK_H - h / 2, y));
                if (!el.classList.contains('wall') && !dkIsBox(el)) y = dkBoxFloor(x + w / 2, y + h, el) - h;   // 🧺 담는 소품 안이면 바닥에 닿게
                el.style.left = x + 'px'; el.style.top = y + 'px';
                if (p.riders) p.riders.forEach(r => { r.o.style.left = (x + r.dx) + 'px'; r.o.style.top = (y + r.dy) + 'px'; });
                deskZAll();
                deskGuide(gh, gv); deskTipPlace(); if (window.rdKick) rdKick([el].concat((p.riders || []).map(r => r.o)));   // 🌙 불 끈 방 = 빛도 따라와요
                if (window.dlPegHint) dlPegHint(el);                             // 📷 집게 사진이 줄에 닿으면 = '놓으면 집혀요' (js/desklights.js)
            });
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return; const was = p; p = null; el.classList.remove('lift'); deskGuide(null, null); DK.drag = false;
                const x = ev.clientX, y = ev.clientY, tap = ev.type !== 'pointercancel';
                if (was.dd && was.dd.up(x, y)) return;                                // ✋ 서랍을 끌었어요
                if (was.tap) { if (tap && Math.hypot(x - was.x0, y - was.y0) < 10) dkItemTap(el, x, y); return; }   // 평소 = 톡만
                if (!was.on) { if (tap) dkItemEditTap(el, x, y); return; }           // 🛠 · 🏪 움직이지 않았어요 = 톡
                dkItemDrop(el, was.riders);                                           // 🛠 · 🏪 끌어 놓았어요 (손가락이 끊겨도 옮긴 자리는 저장)
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function deskGuide(h, v) {
            const st = document.getElementById('deskStage'); if (!st) return;
            const gh = st.querySelector('.desk-guide.h'), gv = st.querySelector('.desk-guide.v');
            gh.classList.toggle('on', h != null); if (h != null) gh.style.top = h + 'px';
            gv.classList.toggle('on', v != null); if (v != null) gv.style.left = v + 'px';
        }
        function deskSelect(el) {
            document.querySelectorAll('.desk-item.sel').forEach(o => o !== el && o.classList.remove('sel'));
            if (el && DK.sel !== el) { const pn = document.getElementById('dknPanel'); if (pn && !pn.hidden && pn.dataset.u.split('|')[0] !== el.dataset.u) dknPanel(false); }   // 다른 소품을 고르면 이름표 창은 닫아요
            if (!el || (DK.zone && DK.zone.split('|')[0] !== el.dataset.u)) DK.zone = null;   // 👆 고른 칸은 그 소품에서만
            DK.sel = el; if (el) { el.classList.add('sel'); dkvMenu(null); }   // 소품을 고르면 다이어리 창은 닫아요
            const tip = document.getElementById('deskTip'); if (tip) tip.classList.toggle('on', !!el);
            deskTipPaint(); dkzPaint(); dkSelPaint();
        }
        /* 🎯 지금 고른 것 한눈에 (도련 10-30 시안) : 고른 것 = 그림 모양 따라 핑크 선 (.sel) · 들어 있는 곳 = 연보라 점선 + '○○ 안 / 위' (.dk-host) · 같이 움직이는 것 = 연보라 점선
           · 나머지 = 연하게 (.dk-dim) · 👆 칸을 고르면 소품은 연보라 점선 '○○ 안' (.zsel) + 칸 밖은 하얗게 가려요 (dkzPaint) · 📔 다이어리 모습 창(pose-on)도 같은 규칙 */
        function dkSelPaint() {
            const st = document.getElementById('deskStage'); if (!st) return;
            st.querySelectorAll('.dk-hostlb').forEach(x => x.remove());
            st.querySelectorAll('.dk-host, .dk-dim, .zsel').forEach(x => x.classList.remove('dk-host', 'dk-dim', 'zsel'));
            const vo = DK.edit && st.querySelector('.dk-vol.pose-on');                // 📔 다이어리 권 모습 창
            const el = DK.edit && DK.sel && DK.sel.classList && DK.sel.classList.contains('desk-item') ? DK.sel : vo || null;
            document.documentElement.classList.toggle('dk-sel-on', !!el);
            if (!el) return;
            const keep = new Set(), nm = x => { const o = DK.items.find(y => y.u === x.dataset.u); return o ? dkName(o) : ''; };
            const host = (h, t) => {                                              // 이름은 책상 맨 위 한 겹 (다른 소품에 가리지 않게)
                h.classList.add('dk-host'); keep.add(h); if (!t) return;
                const b = document.createElement('b'), R = h.getBoundingClientRect(), S = st.getBoundingClientRect(), k = DK.s || 1;
                b.className = 'dk-hostlb'; b.textContent = t; b.style.left = ((R.left - S.left) / k + 8) + 'px'; b.style.top = ((R.top - S.top) / k - 19) + 'px'; st.appendChild(b);
            };
            if (el && DK.zone && DK.zone.split('|')[0] === el.dataset.u) { el.classList.add('zsel'); host(el, `🪑 ${nm(el)} 안`); }
            else if (el) {
                keep.add(el);
                const box = dkItemBox(el), on = !box && deskOn(el, deskSurfs(el));
                if (box) host(box, `🧺 ${nm(box)} 안`); else if (on && on.el) host(on.el, `${nm(on.el)} 위`);
                const mine = dkDef(el).surf ? deskSurfs(null).filter(x => x.el === el) : [];
                st.querySelectorAll('.desk-item, .dk-vol').forEach(o => { if (o !== el && ((dkIsBox(el) && dkItemBox(o) === el) || (mine.length && deskOn(o, mine)))) host(o); });   // 같이 움직이는 것
            }
            st.querySelectorAll('.desk-item, .dk-vol').forEach(o => { if (!keep.has(o)) o.classList.add('dk-dim'); });
            st.querySelectorAll('.dk-front').forEach(f => { const b = st.querySelector(`.desk-item[data-u="${f.dataset.fu}"]`); if (b && b.classList.contains('dk-dim')) f.classList.add('dk-dim'); });
        }
        function deskTipPlace() {                                                 // 고른 소품 바로 위 가운데 (위가 모자라면 아래)
            const tip = document.getElementById('deskTip'), el = DK.sel; if (!tip || !el) return;
            if (DK.drag) dkSelPaint();                                            // 끄는 동안 '○○ 안 / 위'도 따라 바뀌어요
            const L = parseFloat(el.style.left), T = parseFloat(el.style.top), k = 1 / DK.s, th = (tip.offsetHeight + 14) * k;
            const st = document.getElementById('deskStage'), top0 = st ? -DK.ty / DK.s : 0;   // 화면에 보이는 맨 위 (그림 px)
            const below = T - th < top0 + 8;
            tip.classList.toggle('below', below);
            tip.style.left = Math.max(170 * k, Math.min(DESK_W - 170 * k, L + el.offsetWidth / 2)) + 'px'; tip.style.top = (below ? T + el.offsetHeight : T) + 'px';
            tip.style.scale = k.toFixed(3);                                       // 버튼은 화면에서 늘 같은 크기
            tip.style.setProperty('--ax', '0px');                                 // 📐 화면 (또는 책상을 자르는 틀) 밖으로 나가면 안으로 밀어요 · 꼬리는 소품을 그대로 가리켜요 (도련 10-30)
            let B = { left: 0, right: innerWidth };
            for (let n = st; n && n !== document.body; n = n.parentElement) { if (getComputedStyle(n).overflowX !== 'visible') { const r = n.getBoundingClientRect(); B = { left: Math.max(B.left, r.left), right: Math.min(B.right, r.right) }; } }
            const r = tip.getBoundingClientRect(), pad = 6;
            const dx = r.left < B.left + pad ? B.left + pad - r.left : r.right > B.right - pad ? B.right - pad - r.right : 0;
            if (dx) {
                tip.style.left = (parseFloat(tip.style.left) + dx / DK.s) + 'px';
                tip.style.setProperty('--ax', Math.max(-(r.width / 2 - 22), Math.min(r.width / 2 - 22, -dx)) + 'px');
            }
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['desktouch'] = true;
