/* 말랑달콤 다이어리 - js/dykey.js
   🔑 키링 (도련 12-31 '키링은 달랑달랑 흔들리는 맛 · 선이 길어야' · 시안 174) : 책상 소품 종류 keyring (js/deskdef.js · 🎀 악세사리) = 책상에 놓아도 되고 다이어리에 달아도 돼요
   쓰는 부품 : deskvol · deskitem · dyacc · desk · deskmove · deskown · dycase
   - 다는 곳 = 🗂️ 바인더 전부 · 🧥 투명커버를 씌운 노트 (그냥 노트는 못 달아요) · 한 권에 하나 · 다른 것을 달면 먼저 것은 책상으로
   - 달기 = 책상에서 끌어 다이어리 위에 놓기 (🛍️ 봉투에서 바로도 돼요) · 떼기 = 달린 키링을 끌어 책상에 놓기 · 톡 = 달랑 · 커버를 벗기면 키링도 떨어져요
   - 저장 = 배치.json 그 소품 자리에 kr: 다이어리 id 하나 (js/deskown.js DK_SPOT) · 따로 파일 없음
   - 상품 = 줄.webp (물림쇠 + 구슬) · 장식.webp · 속성 키링 { 끈: [색, 선 색], 길이: 물림쇠 위 → 장식 고리, 줄 · 장식: [왼, 위, 폭, 높이] } · 자 = 커버 폭(A6 105mm) 400 · 고리 끈은 여기서 선으로 그려요 (상품 그림과 같은 모양)
   - 흔들림 = 진짜 매달린 물리 (끈 · 구슬 줄 · 장식 세 마디 · 중력) · 움직일 때만 돌고 멈추면 쉬어요 (배터리) */
        const KR_U = 105 / 400, KR_VB = [-150, -70, 230, 520];                   // 1칸 = 몇 mm · 그림 칸 [왼, 위, 폭, 높이] (0, 0 = 커버 왼쪽 위 모서리)
        const krKey = o => { const c = o && dkCat(o.id); return (c && c.key) || null; };
        const krFit = id => !!id && !!((window.ckOf && ckOf(id)) || (window.ckClear && ckClear(id)));   // 이 권에 달 수 있나
        const krOf = id => DK.items.find(o => o.at === 'desk' && o.kr === id && krKey(o)) || null;
        /* 그림 하나 (책상 위 권 · 크게 뜬 표지 · 🏪 적용해보기 같이) = 상품 그림 모습 그대로 : 고리 끈 → 물림쇠 + 구슬 줄 → 장식 (도련 2027-01-01 '스샷1 모습 그대로 붙게')
           T = 끈 고리 꼭대기 자리 · 걸면 = 꼭대기가 커버 위 모서리 뒤로 살짝 넘어가요 (clip) · krHang(y) = 거는 자리 */
        const KR_L = 52, KR_X = 34, KR_IN = 9, krHang = y => [KR_X, (y || 0) - KR_IN];
        let krNo = 0;
        function krMake(K, T, hung) {
            const im = (u, b) => `<image href="${htmlEsc(u)}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>`, id = 'krc' + ++krNo;
            const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', KR_VB.join(' ')); s.setAttribute('class', 'kr'); s.setAttribute('preserveAspectRatio', 'none');
            s.innerHTML = `<defs><clipPath id="${id}"><rect x="-4000" y="-4000" width="8000" height="8000"/></clipPath></defs><g clip-path="url(#${id})"><g class="l" fill="none" stroke-linecap="round"><path stroke="${K.c[1]}" stroke-width="4"/><path stroke="${K.c[0]}" stroke-width="2.9"/><path stroke="#fff" stroke-opacity=".5" stroke-width=".8"/></g></g><g class="b">${im(K.a, K.ab)}</g><g class="a">${im(K.b, K.bb)}</g>`;
            const L3 = Math.max(30, K.ab[1] + K.ab[3] * .55);                         // 장식 무게 가운데
            s._k = { K, L: [KR_L, K.n, L3], T: T.slice(), to: null, p: [], hold: null, clip: hung ? 1 : 0, hung: !!hung, run: 0, edge: T[1] + KR_IN }; krPose(s, 0); return s;
        }
        function krPose(s, deg) {                                                  // 그 각도로 가만히 (0 = 똑바로)
            const S = s._k, a = deg * Math.PI / 180; let x = S.T[0], y = S.T[1]; S.p = [{ x, y }]; S.L.forEach((l, i) => { const b = a * (1 + i * .15); x -= Math.sin(b) * l; y += Math.cos(b) * l; S.p.push({ x, y }); }); S.p.forEach(p => { p.vx = p.vy = 0; }); krDraw(s);
        }
        function krDraw(s) {
            const S = s._k, p = S.p, R = 180 / Math.PI, an = (a, b) => -Math.atan2(b.x - a.x, b.y - a.y) * R, d = Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y), k = Math.max(.35, d / KR_L), w = 1 + (1 - Math.min(1, k)) * 1.1, H = d + 4;   // 느슨해지면 고리가 벌어져요
            const D = `M${-3} ${H}C${-15 * w} ${H * .62} ${-17 * w} 0 0 0C${17 * w} 0 ${15 * w} ${H * .62} 3 ${H}`, l = s.querySelector('.l'); l.setAttribute('transform', `translate(${p[0].x} ${p[0].y}) rotate(${an(p[0], p[1])})`); l.childNodes.forEach(e => e.setAttribute('d', D));
            s.querySelector('.a').setAttribute('transform', `translate(${p[1].x} ${p[1].y}) rotate(${an(p[1], p[2])})`); s.querySelector('.b').setAttribute('transform', `translate(${p[2].x} ${p[2].y}) rotate(${an(p[2], p[3])})`);
            const c = p[0].y - 8, y = S.clip > 0 ? c + (S.edge - 1.5 - c) * Math.min(1, S.clip) : -4000; s.querySelector('clipPath rect').setAttribute('y', y);
        }
        /* 🌊 물리 = 매달린 세 마디 (중력 · 줄 길이 · 공기) · 움직일 때만 돌고 멈추면 쉬어요 */
        const KR_G = 9000, KR_M = [0, .35, .6, 1.3];
        function krStep(s, h) {
            const S = s._k, p = S.p, old = p.map(q => [q.x, q.y]);
            if (S.to) { const k = 1 - Math.exp(-h * (S.hung ? 16 : 34)); S.T[0] += (S.to[0] - S.T[0]) * k; S.T[1] += (S.to[1] - S.T[1]) * k; }   // 끈 꼭대기 = 손 (또는 거는 자리) 을 부드럽게 따라가요
            if (S.hung && S.clip < 1 && (!S.to || Math.hypot(S.to[0] - S.T[0], S.to[1] - S.T[1]) < 9)) S.clip = Math.min(1, S.clip + h * 5);
            p[0].x = S.T[0]; p[0].y = S.T[1]; const f = Math.exp(-1.5 * h);
            for (let i = 1; i < 4; i++) { const q = p[i]; q.vy += KR_G * h; q.vx *= f; q.vy *= f; q.x += q.vx * h; q.y += q.vy * h; }
            const H = S.hold; if (H) { let L = 0; for (let i = 0; i < H.i; i++) L += S.L[i]; const dx = H.x - p[0].x, dy = H.y - p[0].y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, L * .995 / d), k = 1 - Math.exp(-h * 60), q = p[H.i], ox = old[H.i][0], oy = old[H.i][1]; q.x = ox + (p[0].x + dx * m - ox) * k; q.y = oy + (p[0].y + dy * m - oy) * k; }
            for (let n = 0; n < 10; n++) for (let i = 0; i < 3; i++) {
                const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (!i && d <= S.L[0]) continue;   // 끈 = 당길 때만 팽팽 (느슨해질 수 있어요)
                const wa = !i || (H && H.i === i) ? 0 : 1 / KR_M[i], wb = H && H.i === i + 1 ? 0 : 1 / KR_M[i + 1], w = wa + wb; if (!w) continue; const e = (d - S.L[i]) / d / w; a.x += dx * e * wa; a.y += dy * e * wa; b.x -= dx * e * wb; b.y -= dy * e * wb;
            }
            for (let i = 1; i < 4; i++) { const q = p[i]; q.vx = (q.x - old[i][0]) / h; q.vy = (q.y - old[i][1]) / h; const v = Math.hypot(q.vx, q.vy), z = v > 1e-6 ? Math.max(0, 1 - 26 * h / v) : 0; q.vx *= z; q.vy *= z; }   // 스치는 마찰 = 끝없이 흔들리지 않게
            const j = 1 - Math.exp(-h * 2.4); for (let i = 1; i < 3; i++) { const a = p[i], b = p[i + 1], x = (b.vx - a.vx) * j * .5, y = (b.vy - a.vy) * j * .5; a.vx += x; a.vy += y; b.vx -= x * KR_M[i] / KR_M[i + 1]; b.vy -= y * KR_M[i] / KR_M[i + 1]; }   // 마디 마찰
        }
        function krWake(s) {
            const S = s && s._k; if (!S) return; S.still = 0; if (S.run) return; S.run = 1; let t0 = 0, acc = 0; const h = 1 / 480;
            const st = t => {
                if (!s.isConnected) { S.run = 0; return; }
                acc += Math.min(.04, t0 ? (t - t0) / 1000 : .016); t0 = t; while (acc >= h) { krStep(s, h); acc -= h; } krDraw(s); if (S.on) S.on(s);
                const v = Math.max(...S.p.slice(1).map(q => Math.hypot(q.vx, q.vy))), far = S.to && Math.hypot(S.to[0] - S.T[0], S.to[1] - S.T[1]) > .3; S.still = !S.hold && !far && v < 8 && Math.abs(S.p[3].x - S.T[0]) < 2.5 && (!S.hung || S.clip >= 1) ? S.still + 1 : 0;
                if (S.still > 8) { S.run = 0; return; } requestAnimationFrame(st);
            };
            requestAnimationFrame(st);
        }
        const krCalm = () => !!(window.calmMotion && calmMotion());
        const krSway = (s, deg) => { if (!s || !s._k || krCalm()) return; krPose(s, deg); krWake(s); };   // 살짝 기운 채로 놓기 → 그다음은 물리가 알아서
        const krPush = (s, v) => { if (!s || !s._k || krCalm()) return; s._k.p[3].vx += v; s._k.p[2].vx += v * .5; krWake(s); };
        const krTap = s => { krPush(s, (Math.random() < .5 ? -1 : 1) * 330); if (window.buzz) buzz(8); };
        const krPt = (s, e) => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * KR_VB[2] + KR_VB[0], (e.clientY - r.top) / r.height * KR_VB[3] + KR_VB[1]]; };   // 화면 점 → 키링 자
        const krHold = (s, x, y) => { const S = s._k; if (!S.hold) { let b = 3, m = 1e9; for (let i = 1; i < 4; i++) { const d = Math.hypot(S.p[i].x - x, S.p[i].y - y); if (d < m) { m = d; b = i; } } S.hold = { i: b, dx: S.p[b].x - x, dy: S.p[b].y - y }; } S.hold.x = x + S.hold.dx; S.hold.y = y + S.hold.dy; krWake(s); };   // 손으로 잡기
        const krLet = s => { if (s && s._k) { s._k.hold = null; krWake(s); } };
        /* 🪑 책상 위 권에 달린 모습 (js/deskvol.js dkVolsPaint 가 권마다 불러요) : 커버 앞에 늘어져요 · 누운 권은 커버와 같이 누워요 · 책등만 보이는 권 = 안 보여요 */
        function krVol(el, id) {
            const o = krOf(id); if (!o || !krFit(id) || el.classList.contains('p-side')) return;
            const K = krKey(o), w = document.createElement('i'), s = krMake(K, krHang(), true), u = KR_U * dkvF(), lay = el.classList.contains('p-lay');
            w.className = 'dv-kr'; w.dataset.u = o.u; w.title = '🔑 ' + dkName(o); w.appendChild(s); el.appendChild(w);
            const y = lay ? 287 * dkvMm(dkvOf(id) || { mm: [105, 148] })[1] / 148 * dkvLk() / (dkvMm(dkvOf(id) || { mm: [105, 148] })[1] * dkvF()) : 1;   // 누운 표지 = 세로로 늘려 그린 뒤 눕혀요 → 키링도 같은 비율
            Object.assign(s.style, { left: KR_VB[0] * u + 'px', top: KR_VB[1] * u * y + 'px', width: KR_VB[2] * u + 'px', height: KR_VB[3] * u * y + 'px' });
            w.addEventListener('pointerdown', ev => { if (DK.edit || ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); krGrab(ev, w, o.u, s); });
        }
        /* ✋ 끌기 하나로 (책상에 놓인 키링 · 달린 키링 같이) */
        const krUnder = (x, y) => { const e = document.elementsFromPoint(x, y).map(q => q.closest && !q.closest('.dkm-ghost') && !q.closest('.dv-kr') && q.closest('#deskStage .dk-vol')).find(Boolean); return e || null; };
        const krOkAt = (x, y) => { const e = krUnder(x, y); return e && krFit(e.dataset.b) ? e : null; };
        function krGrab(ev, el, u, svg) {
            const o = DK.items.find(x => x.u === u); if (!o) return;
            dkDrag(ev, el, { at: (x, y) => accAt(u, x, y), ghost: () => { const c = dkCat(o.id), g = document.createElement('img'), z = DK.s || 1; g.src = c.src; g.className = 'dkm-ghost kr-gh'; Object.assign(g.style, { width: c.w * z + 'px', height: c.h * z + 'px' }); return g; },
                start: () => { if (window.buzz) buzz(12); }, tap: () => { if (svg) krTap(svg); else krSay('다이어리에 끌어다 놓으면 달려요', el); }, drop: (x, y) => accDrop(u, x, y) });
        }
        const krSay = (t, el, x, y) => { const r = el && el.getBoundingClientRect(); bubbleAt('ckSay', 'twz-say', '🔑 ' + t, x == null ? r.left + r.width / 2 : x, y == null ? r.top + 20 : y, { half: 180, dy: 14, top: 40 }); };
        /* 다이어리 위에 놓았나 → 달면 1 · 못 다는 다이어리 = 'no' (그대로 제자리) · 다이어리가 아니면 0 (🛍️ 봉투도 같이 · js/deskbag.js) */
        function krOn(u, x, y) {
            const o = DK.items.find(q => q.u === u), e = krUnder(x, y); if (!o || !krKey(o) || !e) return 0;
            const id = e.dataset.b; if (!krFit(id)) { krSay('바인더나 투명커버를 씌운 노트에 달 수 있어요', null, x, y); return 'no'; }
            const was = krOf(id); if (was && was.u !== u) krLoose(was, id);
            delete o.lz; o.at = 'desk'; o.kr = id; dkSave(); deskItemsRender(); if (window.deskModeRender) deskModeRender();
            const s = document.querySelector(`#deskStage .dv-kr[data-u="${CSS.escape(u)}"] .kr`); krSway(s, 9); return 1;
        }
        function krLoose(o, id) {                                                  // 떼어서 그 권 옆 책상에
            const v = dkvPos(id), c = dkCat(o.id), w = dkvSz(dkvOf(id) || { mm: [105, 148] }, v.p || 'front')[0]; delete o.kr; o.x = Math.round(Math.max(0, (v.x || DESK_W / 2) - w / 2 - c.w - 30)); o.y = Math.round(Math.max(DESK_EDGE.back - c.h + 30, Math.min(DESK_H - c.h, (v.y || 976) - c.h)));
        }
        function krFree(id) { const o = krOf(id); if (!o) return; krLoose(o, id); dkSave(); deskItemsRender(); }   // 🧥 커버를 벗겼어요 (js/dycase.js ckPut)
        /* 📔 크게 뜬 덮인 표지 (js/dycase.js ckVnPaint 가 불러요) : 표지 위 모서리에 걸려 늘어져요 · 톡 = 달랑 · 잡고 끌면 손을 따라와요 · 펼치면 안 보여요 (표지가 없어요) */
        function krBig() {
            if (DK.bare) { krRing(); return; } { const r = document.getElementById('cvKr'); if (r) r.remove(); }   // 🏪 상점 적용해보기 = 옆에서 잡아 걸어 보기 (아래)
            const cv = document.getElementById('coverPage'); if (!cv) return; const id = typeof dkyCur === 'function' ? dkyCur() : '', o = krOf(id), K = o && krFit(id) ? krKey(o) : null, old = cv.querySelector(':scope > .kr-big');
            if (!K) { if (old) old.remove(); return; } if (old && old.dataset.u === o.u && old.dataset.b === id) return; if (old) old.remove();
            const w = document.createElement('i'), s = krMake(K, krHang(window.ckClear && ckClear(id) ? -6 : 0), true), z = KR_U / dkvMm(dkvOf(id) || { mm: [105, 148] })[0] * 100; w.className = 'kr-big'; w.dataset.u = o.u; w.dataset.b = id; w.appendChild(s); cv.appendChild(w);
            Object.assign(s.style, { left: KR_VB[0] * z + 'cqw', top: KR_VB[1] * z + 'cqw', width: KR_VB[2] * z + 'cqw', height: KR_VB[3] * z + 'cqw' });
            w.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); let on = false;
                const mv = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); if (!on && !dkFar(ev.clientX, ev.clientY, e)) return; on = true; krHold(s, ...krPt(s, e)); };
                const up = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); if (on) krLet(s); else krTap(s); };
                addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
            });
            w.addEventListener('click', e => e.stopPropagation()); krSway(s, 5);
        }
        /* 🏪 상점 적용해보기 (DK.bare) 에서만 : 크게 뜬 바인더 옆에서 키링을 잡아 걸어 보기 = 처음부터 끝까지 그림 하나 (#cvKr · 움직임은 위 물리 그대로)
             잡으면 = 끈 고리와 거는 자리 두 곳에 분홍 동그라미가 깜박 → 겹치면 초록 → 그때 놓으면 걸려요 · 톡 = 달랑 · 걸린 것을 줄보다 멀리 당기면 빠져요 (도련 2027-01-01 · 01-02) */
        const KR_GLOW = 27;                                                       // 동그라미 반지름 (키링 자)
        function krRing() {
            const bk = document.getElementById('diaryBook'), old = document.getElementById('cvKr'); if (!bk || (old && old._held)) return;
            const id = typeof dkyCur === 'function' ? dkyCur() : '', on = krFit(id) ? krOf(id) : null, sd = on || !window.accSide ? null : accSide(id), o = on || (sd && krKey(sd) ? sd : null);
            if (!o) { if (old) old.remove(); return; } if (old && old.dataset.u === o.u && old.dataset.b === id && old._s._k.hung === !!on) return; if (old) old.remove();
            const [mw, mh] = dkvMm(dkvOf(id) || { mm: [105, 148] }), BW = mw / KR_U, BH = mh / KR_U, z = 100 / BW, w = document.createElement('div'); w.id = 'cvKr'; w.className = 'cv-acc cv-kr'; w.dataset.u = o.u; w.dataset.b = id; bk.appendChild(w);
            const box = () => { const r = w.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, u: r.width / BW || 1 }; }, R0 = box(), lf = R0.l / R0.u, rt = (innerWidth - R0.r) / R0.u;   // 표지 양옆 빈자리 (키링 자)
            const H = krHang(window.ckClear && ckClear(id) ? -6 : 0), T = on ? H : lf > 120 ? [-Math.min(lf / 2, 170), BH * .5 - 150] : rt > 120 ? [BW + Math.min(rt / 2, 170), BH * .5 - 150] : [BW * .72, BH * .2];   // 거는 자리(왼쪽 위)와 가까운 왼쪽부터
            const s = w._s = krMake(krKey(o), T, !!on), S = s._k; w.appendChild(s); s.style.cssText = `left:${KR_VB[0] * z}cqw;top:${KR_VB[1] * z}cqw;width:${KR_VB[2] * z}cqw;height:${KR_VB[3] * z}cqw`;
            const G = [0, 1].map(k => { const g = document.createElement('i'); g.className = 'kr-gl' + (k ? ' top' : ''); g.style.width = g.style.height = `max(40px, ${KR_GLOW * 2 * z}cqw)`; w.appendChild(g); return g; });
            const meet = () => Math.hypot(S.T[0] - H[0], S.T[1] - H[1]) * box().u < G[0].offsetWidth * .62; let was = false;   // 두 동그라미가 겹쳤나
            const at = () => { [[H[0], H[1] + KR_IN], [S.T[0], S.T[1] + KR_IN]].forEach(([x, y], k) => { G[k].style.left = x * z + 'cqw'; G[k].style.top = y * z + 'cqw'; }); const m = !!w._held && !S.hung && meet(); if (m !== was) { was = m; G.forEach(g => g.classList.toggle('meet', m)); if (m && window.buzz) buzz(8); } };
            const glow = v => G.forEach(g => g.classList.toggle('on', v)), save = () => { w.classList.toggle('hung', S.hung); dkSave(); deskItemsRender(); if (window.deskModeRender) deskModeRender(); if (window.accCover) accCover(); };
            S.on = at; at(); w.classList.toggle('hung', !!on);
            w.addEventListener('pointerdown', ev => {
                if (ev.button > 0 || w._held) return; ev.preventDefault(); ev.stopPropagation(); w._held = true; if (window.buzz) buzz(10);
                const B = box(), pt = e => [(clampN(e.clientX, 8, innerWidth - 8) - B.l) / B.u, (clampN(e.clientY, 8, innerHeight - 8) - B.t) / B.u], p0 = pt(ev); let far = false, off = [S.T[0] - p0[0], S.T[1] - p0[1]];
                if (!S.hung) { S.to = S.T.slice(); glow(true); }
                const mv = e => {
                    if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); if (!far && Math.hypot(e.clientX - ev.clientX, e.clientY - ev.clientY) > 5) far = true; if (!far) return; const p = pt(e);
                    if (S.hung) {                                                  // 걸린 키링 = 손을 따라 당겨지다가 줄보다 멀리 가면 빠져요
                        krHold(s, ...p); const i = S.hold.i, L = S.L.slice(0, i).reduce((a, b) => a + b, 0); if (Math.hypot(S.hold.x - S.T[0], S.hold.y - S.T[1]) < L + 70) return;
                        off = [S.hold.dx, S.hold.dy - L]; S.hold = null; S.hung = false; S.clip = 0; glow(true);
                    }
                    S.to = [p[0] + off[0], p[1] + off[1]]; krWake(s);
                };
                const up = e => {
                    if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); ['pointermove', 'pointerup', 'pointercancel'].forEach((t, k) => removeEventListener(t, k ? up : mv, true)); const ok = far && !S.hung && meet(); w._held = false; glow(false); at();
                    if (S.hung) { if (far) krLet(s); else krTap(s); return; }
                    if (ok) { S.hung = true; S.edge = H[1] + KR_IN; S.to = H.slice(); delete o.lz; o.at = 'desk'; o.kr = id; if (window.buzz) buzz(16); save(); }   // 끈이 거는 자리로 스르륵 → 모서리 뒤로 넘어가며 이어져요
                    else { S.to = null; if (o.kr) { krLoose(o, id); save(); } }
                    krWake(s);
                };
                ['pointermove', 'pointerup', 'pointercancel'].forEach((t, k) => addEventListener(t, k ? up : mv, true));
            });
            w.addEventListener('click', e => e.stopPropagation()); if (on) krSway(s, 5);
        }
        Object.assign(window, { krMake, krHang, krWake, krTap, krPt, krHold, krLet, krSway });
        window.krVol = krVol; window.krOn = krOn; window.krFree = krFree; window.krBig = krBig; window.krGrab = krGrab; window.krOkAt = krOkAt; window.krUnder = krUnder;
