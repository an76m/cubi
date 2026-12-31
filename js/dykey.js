/* 말랑달콤 다이어리 - js/dykey.js
   🔑 키링 (도련 12-31 '키링은 달랑달랑 흔들리는 맛 · 선이 길어야' · 시안 174) : 책상 소품 종류 keyring (js/deskdef.js · 🎀 악세사리) = 책상에 놓아도 되고 다이어리에 달아도 돼요
   - 다는 곳 = 🗂️ 바인더 전부 · 🧥 투명커버를 씌운 노트 (그냥 노트는 못 달아요) · 한 권에 하나 · 다른 것을 달면 먼저 것은 책상으로
   - 달기 = 책상에서 끌어 다이어리 위에 놓기 (🛍️ 봉투에서 바로도 돼요) · 떼기 = 달린 키링을 끌어 책상에 놓기 · 톡 = 달랑 · 커버를 벗기면 키링도 떨어져요
   - 저장 = 배치.json 그 소품 자리에 kr: 다이어리 id 하나 (js/desk.js DK_SPOT) · 따로 파일 없음
   - 상품 = 줄.webp (물림쇠 + 구슬) · 장식.webp · 속성 키링 { 끈: [색, 선 색], 길이: 물림쇠 위 → 장식 고리, 줄 · 장식: [왼, 위, 폭, 높이] } · 자 = 커버 폭(A6 105mm) 400 · 끈은 여기서 선으로 그려요 (휘어져요)
   - 흔들림 = 끈 → 구슬 줄 → 장식이 조금씩 늦게 따라와요 (스프링 셋) · 건드렸을 때만 돌고 멈추면 쉬어요 (배터리) */
        const KR_U = 105 / 400, KR_VB = [-150, -70, 230, 520];                   // 1칸 = 몇 mm · 그림 칸 [왼, 위, 폭, 높이] (0, 0 = 커버 왼쪽 위 모서리)
        const krKey = o => { const c = o && dkCat(o.id); return (c && c.key) || null; };
        const krFit = id => !!id && !!((window.ckOf && ckOf(id)) || (window.ckClear && ckClear(id)));   // 이 권에 달 수 있나
        const krOf = id => DK.items.find(o => o.at === 'desk' && o.kr === id && krKey(o)) || null;
        /* 그림 하나 (책상 위 권 · 크게 뜬 표지 같이) · end = 끈이 사라지는 곳 (커버 뒤 · 크게 뜬 표지는 위 모서리) */
        function krMake(K, end) {
            const p = c => `<path class="${c}" fill="none" stroke="${K.c[1]}" stroke-width="3.4" stroke-linecap="round"/><path class="${c}" fill="none" stroke="${K.c[0]}" stroke-width="2.3" stroke-linecap="round"/>`, im = (u, b) => `<image href="${htmlEsc(u)}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>`;
            const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', KR_VB.join(' ')); s.setAttribute('class', 'kr'); s.setAttribute('preserveAspectRatio', 'none');
            s.innerHTML = p('kr-1') + p('kr-2') + `<g class="a">${im(K.b, K.bb)}</g><g class="b">${im(K.a, K.ab)}</g>`;
            s._k = { K, end, a: [0, 0, 0], v: [0, 0, 0], run: 0 }; krDraw(s); return s;
        }
        function krDraw(s) {
            const { K, end: [sx, sy], a: [a1, a2, a3] } = s._k, R = Math.PI / 180, L = 92, x = -62 - L * Math.sin(a1 * R), y = -8 + L * Math.cos(a1 * R), nx = Math.cos(a2 * R) * 3, ny = Math.sin(a2 * R) * 3, q = Math.sin(a2 * R) * 34, h = K.n;
            const P = (d, ox, k) => `M${sx + ox} ${sy}C${sx + ox - 7} ${-30 - k} ${2 - k * .6} ${-38 - k} ${-20 - k * .7} ${-29 - k * .6}C${-46 - k} -14 ${x + d * nx + q + 3 * d} ${y - 40} ${x + d * nx} ${y + d * ny + 3}`;
            const d1 = P(-1, 5, 5), d2 = P(1, -5, -4); s.querySelectorAll('.kr-1').forEach(e => e.setAttribute('d', d1)); s.querySelectorAll('.kr-2').forEach(e => e.setAttribute('d', d2));
            s.querySelector('.a').setAttribute('transform', `translate(${x} ${y}) rotate(${a2})`);
            s.querySelector('.b').setAttribute('transform', `translate(${x - h * Math.sin(a2 * R)} ${y + h * Math.cos(a2 * R)}) rotate(${a3})`);
        }
        /* 달랑 : 세 마디가 앞 마디를 따라가는 스프링 → 잦아들면 멈춰요 */
        function krKick(s, f) {
            if (!s || !s._k || (window.calmMotion && calmMotion())) return; const S = s._k; S.v[0] += f; S.v[1] += f * .5; if (S.run) return; S.run = 1; let t0 = 0;
            const st = t => {
                if (!s.isConnected) { S.run = 0; return; }
                let dt = Math.min(.04, t0 ? (t - t0) / 1000 : .016); t0 = t;
                for (let k = 0; k < 4; k++) { const h = dt / 4, a = S.a, v = S.v, A = [-26 * a[0] - 1.6 * v[0], -44 * (a[1] - a[0] * 1.35) - 2.2 * v[1], -60 * (a[2] - a[1] * 1.3) - 2.6 * v[2]]; for (let i = 0; i < 3; i++) { v[i] += A[i] * h; a[i] = Math.max(-34, Math.min(34, a[i] + v[i] * h)); } }
                if (S.a.every(x => Math.abs(x) < .15) && S.v.every(x => Math.abs(x) < .8)) { S.a = [0, 0, 0]; S.v = [0, 0, 0]; S.run = 0; krDraw(s); return; }
                krDraw(s); requestAnimationFrame(st);
            };
            requestAnimationFrame(st);
        }
        const krTap = s => { krKick(s, (Math.random() < .5 ? -1 : 1) * 75); if (window.buzz) buzz(8); };
        /* 🪑 책상 위 권에 달린 모습 (js/deskvol.js dkVolsPaint 가 권마다 불러요) : 커버 뒤에 · 누운 권은 커버와 같이 누워요 */
        function krVol(el, id) {
            const o = krOf(id); if (!o || !krFit(id)) return;
            const K = krKey(o), w = document.createElement('i'), s = krMake(K, [36, 14]), u = KR_U * dkvF(), lay = el.classList.contains('p-lay');
            w.className = 'dv-kr'; w.dataset.u = o.u; w.title = '🔑 ' + dkName(o); w.appendChild(s); el.insertBefore(w, el.firstChild);
            const y = lay ? 287 * dkvMm(dkvOf(id) || { mm: [105, 148] })[1] / 148 * dkvLk() / (dkvMm(dkvOf(id) || { mm: [105, 148] })[1] * dkvF()) : 1;   // 누운 표지 = 세로로 늘려 그린 뒤 눕혀요 → 키링도 같은 비율
            Object.assign(s.style, { left: KR_VB[0] * u + 'px', top: KR_VB[1] * u * y + 'px', width: KR_VB[2] * u + 'px', height: KR_VB[3] * u * y + 'px' });
            w.addEventListener('pointerdown', ev => { if (DK.edit || ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); krGrab(ev, w, o.u, s); });
        }
        /* ✋ 끌기 하나로 (책상에 놓인 키링 · 달린 키링 같이) */
        const krUnder = (x, y) => { const e = document.elementsFromPoint(x, y).map(q => q.closest && !q.closest('.dkm-ghost') && !q.closest('.dv-kr') && q.closest('#deskStage .dk-vol')).find(Boolean); return e || null; };
        const krOkAt = (x, y) => { const e = krUnder(x, y); return e && krFit(e.dataset.b) ? e : null; };
        function krGrab(ev, el, u, svg) {
            const o = DK.items.find(x => x.u === u); if (!o) return;
            dkDrag(ev, el, { at: krOkAt, ghost: () => { const c = dkCat(o.id), g = document.createElement('img'), z = DK.s || 1; g.src = c.src; g.className = 'dkm-ghost kr-gh'; Object.assign(g.style, { width: c.w * z + 'px', height: c.h * z + 'px' }); return g; },
                start: () => { if (window.buzz) buzz(12); }, tap: () => { if (svg) krTap(svg); else krSay('다이어리에 끌어다 놓으면 달려요', el); }, drop: (x, y) => krDrop(u, x, y) });
        }
        const krSay = (t, el, x, y) => { const r = el && el.getBoundingClientRect(); bubbleAt('ckSay', 'twz-say', '🔑 ' + t, x == null ? r.left + r.width / 2 : x, y == null ? r.top + 20 : y, { half: 180, dy: 14, top: 40 }); };
        /* 다이어리 위에 놓았나 → 달면 1 · 못 다는 다이어리 = 'no' (그대로 제자리) · 다이어리가 아니면 0 (🛍️ 봉투도 같이 · js/deskbag.js) */
        function krOn(u, x, y) {
            const o = DK.items.find(q => q.u === u), e = krUnder(x, y); if (!o || !krKey(o) || !e) return 0;
            const id = e.dataset.b; if (!krFit(id)) { krSay('바인더나 투명커버를 씌운 노트에 달 수 있어요', null, x, y); return 'no'; }
            const was = krOf(id); if (was && was.u !== u) krLoose(was, id);
            delete o.lz; o.at = 'desk'; o.kr = id; dkSave(); deskItemsRender(); if (window.deskModeRender) deskModeRender();
            const s = document.querySelector(`#deskStage .dv-kr[data-u="${CSS.escape(u)}"] .kr`); if (s) krKick(s, 110); return 1;
        }
        function krDrop(u, x, y) {
            if (DK.edit || krOn(u, x, y)) return; const o = DK.items.find(q => q.u === u), st = document.getElementById('deskStage'), R = st && st.getBoundingClientRect(); if (!o || !R || x < R.left || x > R.right || y < R.top || y > R.bottom) return;
            const c = dkCat(o.id), s = DK.s || 1; delete o.kr; o.at = 'desk'; o.lz = 99;
            o.x = Math.round(Math.max(0, Math.min(DESK_W - c.w, (x - R.left) / s - c.w / 2))); o.y = Math.round(Math.max(DESK_EDGE.back - c.h + 30, Math.min(DESK_H - c.h, (y - R.top) / s - c.h / 2)));
            deskItemsRender(); const el = document.querySelector(`#deskStage .desk-item[data-u="${CSS.escape(u)}"]`), n = (DK.lzDone && el && DK.lzDone.get(el)) || 0; if (n > 0) o.lz = n; else delete o.lz;
            dkSave(); dkLayers();
        }
        function krLoose(o, id) {                                                  // 떼어서 그 권 옆 책상에
            const v = dkvPos(id), c = dkCat(o.id), w = dkvSz(dkvOf(id) || { mm: [105, 148] }, v.p || 'front')[0]; delete o.kr; o.x = Math.round(Math.max(0, (v.x || DESK_W / 2) - w / 2 - c.w - 30)); o.y = Math.round(Math.max(DESK_EDGE.back - c.h + 30, Math.min(DESK_H - c.h, (v.y || 976) - c.h)));
        }
        function krFree(id) { const o = krOf(id); if (!o) return; krLoose(o, id); dkSave(); deskItemsRender(); }   // 🧥 커버를 벗겼어요 (js/dycase.js ckPut)
        /* 📔 크게 뜬 덮인 표지 (js/dycase.js ckVnPaint 가 불러요) : 표지 위 모서리에서 넘어와 왼쪽으로 · 톡 = 달랑 · 옆으로 끌면 따라와요 · 펼치면 안 보여요 (표지가 없어요) */
        function krBig() {
            const cv = document.getElementById('coverPage'); if (!cv) return; const id = typeof dkyCur === 'function' ? dkyCur() : '', o = krOf(id), K = o && krFit(id) ? krKey(o) : null, old = cv.querySelector(':scope > .kr-big');
            if (!K) { if (old) old.remove(); return; } if (old && old.dataset.u === o.u && old.dataset.b === id) return; if (old) old.remove();
            const w = document.createElement('i'), s = krMake(K, [30, window.ckClear && ckClear(id) ? -6 : 0]), z = KR_U / dkvMm(dkvOf(id) || { mm: [105, 148] })[0] * 100; w.className = 'kr-big'; w.dataset.u = o.u; w.dataset.b = id; w.appendChild(s); cv.appendChild(w);
            Object.assign(s.style, { left: KR_VB[0] * z + 'cqw', top: KR_VB[1] * z + 'cqw', width: KR_VB[2] * z + 'cqw', height: KR_VB[3] * z + 'cqw' });
            w.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); let x = ev.clientX, on = false;
                const mv = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); if (dkFar(ev.clientX, ev.clientY, e)) on = true; krKick(s, -(e.clientX - x) * 3); x = e.clientX; };
                const up = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); if (!on) krTap(s); };
                addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
            });
            w.addEventListener('click', e => e.stopPropagation()); setTimeout(() => krKick(s, 85), 350);
        }
        const krGrabDesk = (ev, el) => krGrab(ev, el, el.dataset.u, null);
        window.krVol = krVol; window.krOn = krOn; window.krFree = krFree; window.krBig = krBig; window.krGrabDesk = krGrabDesk;
