/* 말랑달콤 다이어리 - js/dycase.js
   🧥 다이어리커버 (도련 12-31 · 시안154 '커버를 씌우고 열면 스트랩') = 노트 · 바인더에 씌우는 겉옷 · 서버 상품 '다이어리커버' (상품 하나 = 디자인 하나 · 규격 하나)
   - 상품 그림 = 표지 (덮인 앞모습) · 안 (펼쳤을 때 안쪽 한 쪽 · 왼쪽은 뒤집어 써요) · 끈 (앞 · 따로 · 끌어서 풀고 잠가요) · 끈뒤 (넘어갔을 때 보이는 안쪽) · 속성 = 이름 · 규격 · mm · 색 [겉, 선]
   - 저장 = 다이어리 목록의 그 권 줄에 ck { id, pid, from } 만 (그림 · 색은 안 적어요) · 벗은 커버 = 다이어리 / _바인더재료목록.json 'diary_case_own' (💤 쓸 때 읽어요 · js/dyown.js dym)
   - 커버 위 스티커 = 그 권 폴더 / 커버-<커버 id>.json (붙였을 때만 생겨요) · 원래 표지에 붙인 것 = 표지.json 그대로 → 벗기면 다시 보여요 (js/drive.js dayCoverKey · js/skins.js dkKey)
   - 그리기 = 있던 자리에 그림만 바꿔 깔아요 : 겉표지 · 펼친 둘레 (js/dyyear.js dyyColorPaint) · 끈 (dyStrapPaint) · 책상 위 권 (js/deskvol.js dkvMake) · 모습 css = css/dycase.css */
        const CK_LIST = [];
        function ckBuild() {
            CK_LIST.length = 0;
            (window.prodList ? prodList('다이어리커버') : []).forEach(x => {
                const P = x.P || {}, u = x.u || {}, wh = x.wh || {}, c = Array.isArray(P.색) ? P.색 : [];
                if (!u.표지 || !u.안 || !u.끈 || !u.끈뒤 || !String(P.규격 || '') || !String(P.mm || '') || c.length < 2) { console.warn('🧥 다이어리커버 속성이 모자라요 :', x.id); return; }
                CK_LIST.push({ id: x.id, g: String(P.이름 || '').trim() || '다이어리 커버', n: String(P.규격), mm: String(P.mm), c: c[0], o: c[1], u, css: `url("${u.표지}") center / 100% 100% no-repeat`, in: `url("${u.안}") center / 100% 100% no-repeat`,
                    st: `url("${u.끈}") center / 100% 100% no-repeat`, sb: `url("${u.끈뒤}") center / 100% 100% no-repeat`, sw: wh.끈 && wh.표지 ? wh.끈[0] / wh.표지[0] * 100 : 36, sr: wh.끈 ? wh.끈[0] / wh.끈[1] : 2, off: !!P.숨김 });   // sw = 끈 길이 (표지 폭의 %) · sr = 끈 가로 ÷ 세로
            });
        }
        ckBuild(); if (window.prodHook) prodHook(ckBuild);
        const ckDef = pid => CK_LIST.find(x => x.id === pid) || null;
        const ckLine = id => { const l = id && typeof dyoGet === 'function' ? dyoGet(id) : null; return l && l.ck && typeof l.ck === 'object' && /^my\w+$/.test(l.ck.id || '') && ckDef(l.ck.pid) ? l.ck : null; };
        const ckOf = id => { const k = ckLine(id); return k ? ckDef(k.pid) : null; };   // 그 권에 씌운 커버 디자인
        const ckCur = () => typeof dkyCur === 'function' ? dkyCur() : '';
        const ckKeyOf = id => { const k = ckLine(id); return k ? k.id : ''; };        // 커버 위 스티커 파일 이름에 (없으면 원래 표지)
        const ckVars = K => `--ck-c:${K.c};--ck-o:${K.o};--ck-st:${K.st};--ck-sb:${K.sb};--ck-sw:${K.sw.toFixed(2)};--ck-sr:${K.sr.toFixed(4)}`;
        function ckPaint() {                                                       // 펼친 권 (js/dyyear.js dyyColorPaint 끝)
            const K = ckOf(ckCur()), r = document.documentElement; r.classList.toggle('dy-ck', !!K); if (!K) return;
            r.style.setProperty('--dy-face', K.css); r.style.setProperty('--dy-face1', K.in);
            [['--ck-c', K.c], ['--ck-o', K.o], ['--ck-st', K.st], ['--ck-sb', K.sb], ['--ck-sw', K.sw.toFixed(2)], ['--ck-sr', K.sr.toFixed(4)]].forEach(([k, v]) => r.style.setProperty(k, v));
        }
        /* 씌우기 · 벗기기 (id = 다이어리 · k = 커버 { id, pid, from } · null = 벗기기 · was0 = 그 커버를 지금 입고 있는 다른 다이어리 → 거기서 벗겨 와요) */
        async function ckPut(id, k, was0) {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return false; }
            const l = dyoGet(id); if (!l) return false;
            const cur = ckCur(), on = id === cur || was0 === cur, up = on && window.dkCvUp && dkCvUp(); if (on && isCoverOpen) saveData(false);   // 붙이던 것은 지금 표지 (커버) 에 먼저 저장
            const line = Object.assign({}, l), L = dymAll('case').filter(x => !k || x.id !== k.id);
            if (l.ck) L.push(Object.assign({ t: 'case' }, l.ck)); dymSet('case', L);
            if (k) line.ck = { id: k.id, pid: k.pid, from: k.from || 'basic' }; else delete line.ck;
            if (was0 && was0 !== id) { const o = dyoGet(was0); if (o) { const q = Object.assign({}, o); delete q.ck; dyoPut(q); } }
            dyoPut(line);
            if (on) { dyyPaint(); if (up) loadData(); refreshLayout(); }
            if (window.dkDeskBooks) dkDeskBooks();
            return true;
        }
        /* 🧥 커버 보관함 (기본 창 js/note.js · 도련 12-31 '항상 봉투에서 보관함으로 가고 · 보관함에서 씌우고 싶은 다이어리에') : ① 커버를 고르고 → ② 같은 크기 다이어리 중에서 골라 씌워요
           - 가진 커버 모두 (크기 상관없이) · 입고 있는 커버 = 어느 다이어리인지 적혀요 · 🛍️ 봉투 속 커버는 꺼낼 때까지 없어요 */
        const ckArt = K => `<span class="ck-art" style="--ab:${K.css.replace(/"/g, '&quot;')};aspect-ratio:${(MK.mmOf(K.mm) || [105, 148]).join(' / ')};${ckVars(K).replace(/"/g, '&quot;')}"><i class="ck-st"></i></span>`;
        const ckMini = pid => { const K = ckDef(pid); return K ? `<span class="ck-mini">${ckArt(K)}</span>` : ''; };
        const ckMm = v => (MK.mmOf(v) || []).join('×');
        function ckBookArt(b) {                                                    // 다이어리 작은 그림 = 책상 위 권과 같은 틀 (js/deskvol.js dkvMake)
            const v = { p: 'front', x: 0, y: 0 }, [w, h] = dkvSz(b, 'front'), z = 96 / h, vol = dkvMake(b, v, false), el = document.createElement('span');
            vol.style.left = vol.style.top = '0px'; vol.style.transform = `scale(${z.toFixed(3)})`; vol.style.transformOrigin = '0 0'; vol.removeAttribute('role'); vol.removeAttribute('title');
            el.className = 'ck-vol'; el.style.cssText = `width:${Math.round(w * z)}px;height:96px`; el.appendChild(vol); return el;
        }
        async function ckOpen() {
            try { if (!await dymReady()) throw 0; } catch (e) { showMsg('⚠ 커버 목록을 못 읽었어요.<br>잠시 뒤 다시 해 주세요'); return; }
            const body = document.createElement('div'); body.className = 'ck-room'; let sel = '';
            const books = () => dkvEvery().filter(b => (b.t === 'dy' || b.t === 'pg') && dyoGet(b.id));
            const list = () => { const H = window.deskBagHold && deskBagHold(); return books().map(b => { const k = ckLine(b.id); return k ? Object.assign({ on: b }, k) : null; }).filter(Boolean).concat(dymAll('case').filter(x => ckDef(x.pid) && !(H && H.d.has(x.id)))).sort((a, b) => CK_LIST.indexOf(ckDef(a.pid)) - CK_LIST.indexOf(ckDef(b.pid)) || (a.id < b.id ? -1 : 1)); };
            const has = list().length;
            const paint = () => {
                const L = list(), s = L.find(x => x.id === sel), old = body.querySelector('.ck-grid'), y = old ? old.scrollTop : 0; body.textContent = '';
                const g = document.createElement('div'); g.className = 'ck-grid';
                g.innerHTML = L.map(x => { const K = ckDef(x.pid); return `<button type="button" class="ck-it${x.id === sel ? ' on' : ''}" data-ck="${htmlEsc(x.id)}">${ckArt(K)}<b>${htmlEsc(K.g)}</b><small>${x.on ? '📔 ' + htmlEsc(dkvName(x.on)) : htmlEsc(K.n)}</small></button>`; }).join('') || '<p class="ck-no">가진 커버가 아직 없어요.<br>🏪 기본상품점 → 다이어리 → 다이어리 커버에서 받아요</p>';
                body.appendChild(g); g.scrollTop = y; if (!s) return;
                const K = ckDef(s.pid), F = books().filter(b => dkvMm(b).join('×') === ckMm(K.mm) && !(s.on && s.on.id === b.id)), d = document.createElement('div'); d.className = 'ck-to';
                d.innerHTML = `<div class="ck-h"><b>${s.on ? htmlEsc(dkvName(s.on)) + '에 씌워져 있어요' : '어느 다이어리에 씌울까요?'}</b>${s.on ? '<button type="button" class="btn" data-off>커버 벗기기</button>' : ''}</div>`;
                const r = document.createElement('div'); r.className = 'ck-books';
                F.forEach(b => { const q = document.createElement('button'), o = ckOf(b.id); q.type = 'button'; q.className = 'ck-bk'; q.dataset.b = b.id; q.appendChild(ckBookArt(b)); q.insertAdjacentHTML('beforeend', `<b>${htmlEsc(dkvName(b))}</b>${o ? '<small>지금 커버와 바꿔요</small>' : ''}`); r.appendChild(q); });
                if (!F.length && !s.on) r.innerHTML = `<p class="ck-no">${htmlEsc(K.n)} (${htmlEsc(ckMm(K.mm))}mm) 다이어리가 없어요.<br>같은 크기 다이어리에만 씌울 수 있어요</p>`;
                d.appendChild(r); body.appendChild(d);
            };
            paint();
            const N = noteOpen({ cls: 'ck-win', w: 560, out: 1, msg: '🧥 커버 보관함<br>커버를 고르고, 씌울 다이어리를 눌러요', body, btns: [{ t: '닫기' }].concat(has ? [] : [{ t: '받으러 가기', main: 1, v: 'shop' }]) });
            let busy = false; const run = async f => { if (busy) return; busy = true; try { await f(); } finally { busy = false; } paint(); };
            body.addEventListener('click', e => {
                const c = e.target.closest('[data-ck]'), b = e.target.closest('[data-b]'), s = list().find(x => x.id === sel);
                if (c) { sel = sel === c.dataset.ck ? '' : c.dataset.ck; paint(); const t = body.querySelector('.ck-it.on'); if (t) t.scrollIntoView({ block: 'nearest' }); }
                else if (b && s) run(() => ckPut(b.dataset.b, s, s.on && s.on.id));
                else if (e.target.closest('[data-off]') && s && s.on) run(() => ckPut(s.on.id, null));
            });
            if (await N.done === 'shop') { if (window.SH_SET_CAT) SH_SET_CAT('tool', 'dyk'); openShelf(); if (typeof shOpenKind === 'function') shOpenKind('tool'); }
        }
        const ckKept = (x, y) => { if (window.bubbleAt) bubbleAt('ckSay', 'twz-say', '🧥 커버 보관함에 넣었어요 · 오른쪽 위 메뉴에서 열어요', x, y, { half: 170, dy: 14, top: 40 }); };   // 🛍️ 봉투에서 꺼냈을 때 (js/deskbag.js)
        /* 🧥 말랑한 끈 (도련 12-31 '단추줄은 뒤에서부터 시작해서 부드러운 재질로 휘어져서 앞에 단추에 채워지게 · 휘어지는게 펴지는것처럼') : 뒤표지에서 나와 책 옆을 감고 앞으로 온 띠를 옆에서 본 곡선으로 셈해서 세로로 잘게 잘라 그려요 (캔버스 하나)
           - 자 = 표지 폭 400 · 0 = 표지 오른쪽 끝 · s = 띠를 따라 잰 길이 (뒤에 붙은 곳 → 단추 쪽 끝) · t = 0 잠김 · 1 다 펴짐 · 앞 그림 = 끈 (138 + 옆으로 감긴 9) · 뒤 그림 = 끈뒤 (138) · T = 살짝 위에서 내려다봐요 (앞으로 솟은 만큼 위로 → 휜 모양이 보여요)
           - 당기면 = 단추 쪽 끝이 손가락을 따라오고 (tip) · 놓으면 = 용수철처럼 펴지며 살짝 출렁 (go) */
        const CKX = { R: 9, IN: 12, FL: 138, N: 96, D: 760, L: 170, W: 350, H: 230, T: .4 }, CK_IMG = {};
        CKX.A = Math.PI * CKX.R; CKX.S = CKX.IN + CKX.A + CKX.FL;
        const ckImg = u => CK_IMG[u] || (CK_IMG[u] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete CK_IMG[u]; ok(null); }; i.src = u; }));
        const ckSm = v => { v = clampN(v, 0, 1); return v * v * (3 - 2 * v); };
        function ckCurve(t, lag) {                                                 // → [[x, z, 각도, s] …] (각도 0 = 오른쪽 · π = 왼쪽 · 앞으로 솟으며 돌아요)
            const X = CKX, n = X.N, ds = X.S / n, P = [], q = clampN(t, 0, 1), o = t - q, peel = Math.sin(Math.PI * Math.pow(q, .62)) * 1.75;   // peel = 단추 쪽 끝부터 말려 올라오는 만큼
            const top = Math.PI * (1 - ckSm((q - .12) / .88)), len = X.A + (X.S * .86 - X.A) * ckSm(q * 1.15);   // 감긴 곳이 점점 넓고 느슨하게
            let x = -X.IN, z = -2 * X.R;
            for (let i = 0; i <= n; i++) {
                const s = i * ds, a = clampN((s - X.IN * (1 - q)) / len, 0, 1), v = s / X.S, k = q < .02 ? a : a + (ckSm(a) - a) * q;
                const th = top * k - peel * Math.pow(clampN((v - .2) / .8, 0, 1), 1.7) * (1 - q * .55) + (lag || 0) * v * v - o * 1.1 * v;
                P.push([x, z, th, s]); x += Math.cos(th) * ds; z += Math.sin(th) * ds;
            }
            return P;
        }
        const CK_TIP = (() => { const L = []; let m = -1e9; for (let i = 0; i <= 60; i++) { const P = ckCurve(i / 60, 0); m = Math.max(m, P[P.length - 1][0]); L.push(m); } return L; })();   // 끝의 x (t 마다 · 손가락 자리 → t)
        const ckTOf = x => { for (let i = 1; i <= 60; i++) if (CK_TIP[i] >= x) { const a = CK_TIP[i - 1], b = CK_TIP[i]; return (i - 1 + (b > a ? clampN((x - a) / (b - a), 0, 1) : 0)) / 60; } return 1; };
        function ckFlex(band, box, K, open) {                                      // band = 손으로 잡는 자리 (안 보여요) · box = 표지 자리
            const X = CKX, cv = document.createElement('canvas'); cv.className = 'ck-flex'; cv.setAttribute('aria-hidden', 'true'); box.insertBefore(cv, band);
            const F = { t: open ? 1 : 0, v: 0, lag: 0, to: null, raf: 0, a: null, b: null, cv };
            const draw = () => {
                const w = cv.clientWidth; if (!w || !F.a || !F.b) return;
                const d = Math.min(3, devicePixelRatio || 1), k = w * d / X.W, W = Math.round(w * d), H = Math.round(X.H * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
                const base = cv.getContext('2d'), L = F.lay || (F.lay = document.createElement('canvas')); if (L.width !== W || L.height !== H) { L.width = W; L.height = H; } const c = L.getContext('2d'); base.clearRect(0, 0, W, H); c.clearRect(0, 0, W, H); const fa = F.a.naturalWidth / 147, ha = F.a.naturalHeight, fb = F.b.naturalWidth / 138, hb = F.b.naturalHeight, h0 = 80 * k, cy = H / 2, ox = X.L * k;
                if (F.t < .002 && Math.abs(F.lag) < .002) { base.save(); base.shadowColor = 'rgba(58,32,20,.4)'; base.shadowBlur = 5 * k; base.shadowOffsetY = 3 * k; base.drawImage(F.a, ox - 138 * k, cy - h0 / 2, 147 * k, h0); base.restore(); return; }
                const P = ckCurve(F.t, F.lag), Q = P.map(p => { const e = X.D / (X.D - p[1] - 2 * X.R); return [ox + p[0] * e * k, e, (p[1] + 2 * X.R * ckSm(F.t * 1.6)) * X.T * e * k]; }), ord = [];
                for (let i = 0; i < X.N; i++) { const p = P[i], x = (p[0] + P[i + 1][0]) / 2, z = (p[1] + P[i + 1][1]) / 2; if (x < 6.5 && z < -1.5) continue; ord.push([z, i, x]); }   // 책 뒤에 있는 곳은 안 보여요
                ord.forEach(([z, i, x]) => { if (x > 4 || z < 0) return; const a = Q[i][0], b = Q[i + 1][0], l = Math.min(a, b), ww = Math.abs(a - b) + 1, g = clampN(1 - z / 90, .12, 1); for (let j = 0; j < 4; j++) { base.fillStyle = `rgba(58,32,20,${(.075 * g).toFixed(3)})`; const u = (j * 2.4 + z * .05) * k; base.fillRect(l + z * .1 * k, cy - h0 * .46 - u + (3 + z * .1) * k, ww, h0 * .92 + 2 * u); } });   // 표지에 지는 그늘 (뜰수록 옅고 넓게)
                ord.sort((a, b) => a[0] - b[0]).forEach(([z, i]) => {
                    const a = Q[i][0], b = Q[i + 1][0], th = (P[i][2] + P[i + 1][2]) / 2, front = b < a, l = Math.min(a, b), ww = Math.max(Math.abs(a - b) + .8, 1.6 * k), e = (Q[i][1] + Q[i + 1][1]) / 2, hh = h0 * e, y = cy - hh / 2 - (Q[i][2] + Q[i + 1][2]) / 2, s = P[i][3], ds = X.S / X.N, r = s - X.IN - X.A;   // r = 앞쪽 평평한 곳에서 잰 길이
                    let im, sx, sw, sh;
                    if (front) { im = F.a; sh = ha; const u0 = r >= 0 ? 138 - r - ds : 138 + 9 * Math.sin(clampN(-r / (X.A / 2), 0, 1) * Math.PI / 2) - .6; sx = u0 * fa; sw = ds * fa; }
                    else { im = F.b; sh = hb; const u0 = r >= 24 ? r : 48 - r; sx = u0 * fb; sw = ds * fb; }
                    sw = Math.max(1, sw); sx = clampN(sx, 0, im.naturalWidth - sw); c.drawImage(im, sx, 0, sw, sh, l, y, ww, hh);
                    const li = Math.cos(th - (front ? Math.PI : 0)), dk = clampN(.46 * (1 - Math.abs(li)) + (Math.sin(th) > 0 && front ? .05 : 0), 0, .42), up = clampN((Math.sin(th * 2) * (front ? -1 : 1)) * .24, 0, .24);   // 휜 곳 = 그늘 · 빛
                    c.globalCompositeOperation = 'source-atop'; if (dk > .01) { c.fillStyle = `rgba(50,26,18,${dk.toFixed(3)})`; c.fillRect(l, y, ww, hh); } if (up > .01) { c.fillStyle = `rgba(255,255,255,${up.toFixed(3)})`; c.fillRect(l, y, ww, hh); } c.globalCompositeOperation = 'source-over';
                });
                base.save(); base.shadowColor = 'rgba(58,32,20,.32)'; base.shadowBlur = 4 * k; base.shadowOffsetY = 2.5 * k; base.drawImage(L, 0, 0); base.restore();
            };
            const step = () => {
                F.raf = 0; let on = false; const t0 = F.t;
                if (F.to != null && F.drag) F.t += (F.to - F.t) * .38;                                    // 손가락을 조금 늦게 따라와요 (말랑)
                else if (F.to != null) { F.v += (F.to - F.t) * (F.to ? .034 : .05); F.v *= F.to ? .865 : .82; F.t += F.v; if (F.to === 0 && F.t <= .004) { F.t = 0; F.v = 0; F.to = null; F.lag = 0; if (F.land) { F.land = false; if (window.strapSnd) strapSnd(); rePop(box, 'ck-snap'); } } }
                const dv = F.t - t0; F.lag += (clampN(dv * 16, -.9, .9) - F.lag) * .3;                       // 빨리 움직이면 끝이 뒤처져 휘어요
                if (F.to != null && !F.drag && Math.abs(F.to - F.t) < .0015 && Math.abs(F.v) < .0008 && Math.abs(F.lag) < .004) { F.t = F.to; F.v = 0; F.lag = 0; F.to = null; } else on = F.to != null || Math.abs(F.lag) > .004;
                draw(); if (on && cv.isConnected) F.raf = requestAnimationFrame(step);
            };
            const run = () => { if (!F.raf) F.raf = requestAnimationFrame(step); };
            F.at = o => { cancelAnimationFrame(F.raf); F.raf = 0; F.t = o ? 1 : 0; F.v = F.lag = 0; F.to = null; F.drag = false; draw(); };
            F.unit = () => cv.clientWidth / X.W;
            F.tip = x => { F.drag = true; F.to = ckTOf(x); run(); };                  // x = 끝이 갈 자리 (표지 오른쪽 끝에서 · 자)
            F.tug = p => { F.drag = true; F.to = p * .035; run(); };                   // 떨어지기 전 = 살짝 들려요
            F.go = o => { F.drag = false; if (window.calmMotion && calmMotion()) { F.at(o); return; } F.land = !o && F.t > .05; F.v = 0; F.to = o ? 1 : 0; run(); };
            F.nudge = () => { if (F.t > .01 || F.raf) return; F.tug(1); setTimeout(() => F.go(false), 150); };
            F.kill = () => { cancelAnimationFrame(F.raf); if (F.ro) F.ro.disconnect(); cv.remove(); };
            Promise.all([ckImg(K.u.끈), ckImg(K.u.끈뒤)]).then(([a, b]) => { F.a = a; F.b = b; draw(); });
            if (window.ResizeObserver) { F.ro = new ResizeObserver(() => draw()); F.ro.observe(cv); }
            return F;
        }
        /* 🏪 기본상품점 (js/dyyear.js dyyShopList · dyyTrySpec) */
        async function ckGive(K) { try { if (!await dymReady()) return 'fail'; } catch (e) { return 'fail'; } dyyMatGot({ id: dymNewId(), t: 'case', pid: K.id, from: 'basic' }); return 'ok'; }
        const ckShop = () => CK_LIST.filter(K => !K.off).map(K => ({ cnt: K.g, desc: `${K.g} · 다이어리 커버 · ${K.n} (${K.mm}) · 같은 크기 노트 · 바인더에 씌워요 · 언제든 벗길 수 있어요`, look: 'dycase', kid: K.id, n: K.n, cat: 'dyk', give: () => ckGive(K), name: K.g }));
        function ckTry(x) {                                                        // 📖 펼쳐보기 = 빈 노트에 씌운 모습
            const K = ckDef(x.kid); if (!K) return null; const end = () => '<div class="bnd-pg" style="background:#fffdf8"></div>';
            return { id: 'try', spread: true, strap: true, flex: (st, box, open) => ckFlex(st, box, K, open), cls: 'bk-dy bk-ck', frame: 'thin', mm: MK.mmOf(K.mm), colors: [K.c, K.o], face: K.css, face1: K.in, pages: 4, page: end, blank: end, title: () => htmlEsc(K.g) + ' <small>· 커버</small>',
                cover: () => '<div class="bk-cover bd"><i class="bk-strap" aria-hidden="true"></i><small class="ck-tag">' + htmlEsc(K.g.replace(/ ?커버$/, '') + ' · ' + K.n) + '</small></div>', spine: () => '', vars: Object.assign({ '--dy-c': K.c, '--primary-accent': K.o, '--page-bg': '#fffdf8' }, { '--ck-c': K.c, '--ck-o': K.o, '--ck-st': K.st, '--ck-sb': K.sb, '--ck-sw': K.sw.toFixed(2), '--ck-sr': K.sr.toFixed(4) }) };
        }
        window.ckOf = ckOf; window.ckKeyOf = ckKeyOf; window.ckPaint = ckPaint; window.ckPut = ckPut; window.ckOpen = ckOpen; window.ckMini = ckMini; window.ckKept = ckKept; window.ckFlex = ckFlex; window.ckShop = ckShop; window.ckTry = ckTry;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycase'] = true;
