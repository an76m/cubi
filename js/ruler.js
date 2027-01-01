/* 말랑달콤 다이어리 - js/ruler.js
   📏 자 (도련 · 2026-10-17 · 10-19 펜꽂이 → 🗄️ 문구함) : 문구함 '자' 서랍을 톡 = 보이는 쪽 가운데에 내려놓아요 · 다시 톡 = 넣기 (js/gdcab.js · 펀칭기 · 가위처럼)
   쓰는 부품 : prod · gdpic · space · draw · app
   - 자는 '깔아 두는 도구' · 손에는 지금처럼 필기구(또는 칼) 하나만 들어요 → 자 + 칼 · 자 + 색연필 · 자만 모두 돼요
   - 몸통을 끌면 옮기기 · 양 끝 동그란 손잡이로 돌리기(0 · 45 · 90° 근처에서 살짝 붙어요) · 두 손가락으로도 옮기고 돌려요
   - 가장자리에 대고 칼 · 색연필 · 형광펜을 그으면 자에 착 붙어 반듯하게 · 그은 길이가 cm 로 보여요
   - 아무것도 안 들고 자 가장자리를 따라 쓸면 길이만 재요
   - 눈금은 화면에 보이는 진짜 cm · 기기마다 화면이 달라서 ⚙ 설정 → 📏 자 맞추기(카드 대고 한 번)로 맞춰요 (이 기기에만 저장 · malang_ruler_ppc)
   - 자는 일기에 저장되지 않아요 (PNG 저장에도 안 찍혀요) · 다 쓰면 문구함 '자' 서랍을 다시 톡
   ※ 이 파일이 없어도 다이어리는 정상 동작 (문구함에 자만 안 나와요) */
(() => {
    'use strict';
    const q = id => document.getElementById(id);
    const PPC_KEY = 'malang_ruler_ppc', CARD_CM = 8.56, CARD_CM2 = 5.398;   // 신용카드 · 교통카드 (ISO 규격)
    const SNAP_OUT = 24, SNAP_IN = 10;                    // 가장자리 바깥 24px · 안쪽 10px 안에서 그으면 자에 붙어요
    const R = { on: false, el: null, svg: null, cx: 0, cy: 0, ang: 0, L: 15, W: 0, H: 0, ppc: 37.8, drag: null, touch: new Map(), meas: null, sayTm: null };

    /* ---------- cm 크기 : 맞춘 값이 없으면 기기로 짐작 ---------- */
    function rlGuess() {
        const coarse = matchMedia('(pointer: coarse)').matches;
        return !coarse ? 96 / 2.54 : innerWidth < 700 ? 58 : 46;    // PC = CSS cm · 폰 · 아이패드는 흔한 화면으로 짐작
    }
    function rlSaved() { try { const v = parseFloat(localStorage.getItem(PPC_KEY)); return v > 15 && v < 200 ? v : 0; } catch (e) { return 0; } }
    const rlPpc = () => rlSaved() || rlGuess();

    /* ---------- 📏 자 종류 (🗄️ 문구함 '자' 서랍에서 골라요 · js/gdcab.js) = 🧁 상품공방 '문구' 자 (id ruler:… · 도련 11-02) ----------
       모양 = 상품공방 그림 그대로 (세운 자 · js/gdpic.js) · 눈금 = 앱이 진짜 cm 로 (기능) : 눈금영역 [왼, 위, 오른, 아래] % (그 띠의 왼쪽 변부터 눈금) · 눈금색 */
    const RL_KINDS = [];
    function rlKindsBuild() {
        RL_KINDS.length = 0;
        (window.prodList ? prodList('문구') : []).filter(x => x.P.문구종류 === 'ruler' && x.id.startsWith('ruler-')).forEach(x => {
            const a = x.P.눈금영역, ok = Array.isArray(a) && a.length === 4 && a.every(n => isFinite(+n)) && +a[2] > +a[0] && +a[3] > +a[1];
            if (!ok || !/^#[0-9a-f]{6}$/i.test(x.P.눈금색 || '') || !(window.gdPic && gdPic(x.id))) { console.warn('🧁 자 속성이 모자라요 :', x.id); return; }   // 🧁 상품공방이 검수
            RL_KINDS.push({ id: gdSuf(x.id), name: String(x.P.이름 || '').trim() || '자', area: a.map(Number), ink: x.P.눈금색 });
        });
    }
    rlKindsBuild();
    if (window.prodHook) prodHook(rlKindsBuild);
    const rlKind = id => RL_KINDS.find(k => k.id === id) || RL_KINDS[0] || null;
    R.kind = RL_KINDS.length ? RL_KINDS[0].id : '';
    const rlPicOf = K => window.gdPic ? gdPic('ruler-' + K.id) : null;

    /* ---------- 자 그림 (페이지) : 세운 자 그림을 시계 방향으로 눕혀요 (그림 위 = 오른쪽 끝 · 왼쪽 변 = 위 · 눈금은 위 가장자리) · 눈금영역 길이 = L cm ---------- */
    function rlDraw() { const d = rlArt(rlKind(R.kind), R.L, R.ppc); R.W = d.w; R.H = d.h; return d.svg; }
    /* 📏 눈금 자 그림 하나 (페이지 자 · 🪑 공중에 뜬 자가 같은 그림 · 도련 11-13 : 공중의 자가 민무늬 큰 그림이었어요) → { svg, w, h } */
    function rlArt(K, L, p) {
        const P = rlPicOf(K);
        const a = K.area, len = (a[3] - a[1]) / 100 * P.h, s = L * p / len;
        const W = Math.round(P.h * s), H = Math.round(P.w * s);
        const x0 = (P.h - a[3] / 100 * P.h) * s, y0 = a[0] / 100 * P.w * s, ah = (a[2] - a[0]) / 100 * P.w * s;
        let tk = '', nm = '';
        for (let i = 0; i <= L * 10; i++) {
            const x = (x0 + i * p / 10).toFixed(2), cm = i % 10 === 0, l = ah * (cm ? .42 : i % 5 === 0 ? .3 : .18);
            tk += `<line x1="${x}" y1="${y0.toFixed(1)}" x2="${x}" y2="${(y0 + l).toFixed(1)}" stroke-width="${cm ? 1.3 : .8}"/>`;
            if (cm) nm += `<text x="${x}" y="${(y0 + ah * .42 + Math.min(11, ah * .3) + 2).toFixed(1)}">${i / 10}</text>`;
        }
        const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-an="1" aria-hidden="true">`
            + `<g transform="scale(${s.toFixed(5)}) translate(${P.h} 0) rotate(90)"><image href="${P.u}" width="${P.w}" height="${P.h}" preserveAspectRatio="none"/></g>`
            + `<g stroke="${K.ink}">${tk}</g><g fill="${K.ink}" font-size="${Math.min(11, Math.max(7, ah * .3)).toFixed(1)}" font-family="sans-serif" font-weight="bold" text-anchor="middle">${nm}</g></svg>`;
        return { svg, w: W, h: H };
    }
    function rlLen(p) {                                                     // 자 길이 cm = 보이는 쪽 안에 다 들어가게 (5 ~ 15 · 📱 폰 = 오른쪽 쪽 · 양 끝 ⟳ 돌리기 손잡이가 보여요 · 도련 10-19)
        const b0 = window.spPage ? spPage() : document.getElementById('canvasArea'), vw = b0 ? (window.spRect ? spRect() : b0.getBoundingClientRect()).width : innerWidth;   // 🏠 지금 공간의 보이는 쪽 (🏪 연습장에서도 진짜 크기 · js/space.js)
        if (!(vw > 100)) return R.L;                                        // 🪑 페이지가 안 보여요 (책상모드) = 페이지 자의 마지막 길이 (처음 15)
        return Math.max(5, Math.min(15, Math.floor((Math.min(vw, innerWidth) - 1.2 * p - 30) / p)));
    }
    /* 🗄️ 문구함 · 펜꽂이에 든 세운 자 = 상품공방 그림 + 짧은 눈금 (그림 px) */
    function rlCupSvg(id) {
        const K = rlKind(id); if (!K) return ''; const P = rlPicOf(K);
        const a = K.area, x0 = a[0] / 100 * P.w, y1 = a[1] / 100 * P.h, y2 = a[3] / 100 * P.h, aw = (a[2] - a[0]) / 100 * P.w, n = 150, st = (y2 - y1) / n;
        let tk = ''; for (let i = 0; i <= n; i++) { const y = (y1 + i * st).toFixed(2), l = aw * (i % 10 === 0 ? .42 : i % 5 === 0 ? .3 : .18); tk += `<line x1="${x0.toFixed(2)}" y1="${y}" x2="${(x0 + l).toFixed(2)}" y2="${y}"/>`; }
        return gdPicSvg('ruler-' + K.id, { extra: `<g stroke="${K.ink}" stroke-width="${Math.max(.4, P.w / 60).toFixed(2)}">${tk}</g>` });
    }

    /* ---------- 자 놓기 ---------- */
    function rlBuild() {
        if (R.el) return R.el;
        const el = document.createElement('div'); el.className = 'rl-ruler'; el.id = 'rlRuler'; el.hidden = true;
        el.innerHTML = '<div class="rl-svg"></div><i class="rl-h l" aria-hidden="true"></i><i class="rl-h r" aria-hidden="true"></i><button type="button" class="rl-fit" hidden>📏 cm 맞추기</button>';
        document.body.appendChild(el);
        el.addEventListener('pointerdown', e => { if (window.rlEdgeDown && rlSnap(e.clientX, e.clientY) && rlEdgeDown(e)) return; if (!rlGrab(e)) e.stopPropagation(); });   // 필기구를 든 채 자 가장자리 안쪽을 누르면 자를 옮기지 않고 자에 대고 그어요 (js/draw.js rlEdgeDown · 도련 10-19)
        el.addEventListener('pointermove', rlMove); el.addEventListener('pointerup', rlUp); el.addEventListener('pointercancel', rlUp);
        const fit = el.querySelector('.rl-fit');
        fit.addEventListener('pointerdown', e => e.stopPropagation()); fit.addEventListener('click', e => { e.stopPropagation(); rlCalOpen(); });
        const say = document.createElement('div'); say.className = 'rl-say'; say.id = 'rlSay'; say.hidden = true; document.body.appendChild(say);
        const mz = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); mz.setAttribute('class', 'rl-meas'); mz.id = 'rlMeas'; mz.innerHTML = '<line/>'; document.body.appendChild(mz);
        addEventListener('resize', () => { if (R.on) { rlSize(); rlKeep(); rlPlace(); } });
        R.el = el; return el;
    }
    function rlSize() {
        R.ppc = rlPpc();
        R.L = rlLen(R.ppc);
        R.el.querySelector('.rl-svg').innerHTML = rlDraw();
        R.el.style.width = R.W + 'px'; R.el.style.height = R.H + 'px';
        R.el.querySelector('.rl-fit').hidden = !!rlSaved();
    }
    function rlPlace() { R.el.style.transform = `translate(${R.cx - R.W / 2}px, ${R.cy - R.H / 2}px) rotate(${R.ang}deg)`; }
    function rlKeep() {                                   // 가운데는 늘 화면 안
        R.cx = Math.max(10, Math.min(innerWidth - 10, R.cx)); R.cy = Math.max(10, Math.min(innerHeight - 10, R.cy));
    }
    function rlShow(x, y, kind) {
        const K = rlKind(kind || R.kind); if (!K) return;                  // 🧁 자 상품이 없어요
        R.kind = K.id;
        rlBuild(); R.on = true; R.el.hidden = false; R.el.classList.remove('rl-off');
        rlSize(); R.cx = x; R.cy = y; rlKeep(); rlPlace();
        document.dispatchEvent(new CustomEvent('rl-change'));
    }
    /* 끝 (문구함 서랍에 다시 넣기) */
    function rlEnd() {
        if (!R.on) return;
        R.on = false; R.drag = null; R.meas = null; R.touch.clear(); rlSay(null); rlMeasDraw(null);
        const el = R.el; el.classList.add('rl-off');
        setTimeout(() => { if (!R.on) { el.hidden = true; el.classList.remove('rl-off'); } }, 300);
        document.dispatchEvent(new CustomEvent('rl-change'));
    }
    const rlOn = () => R.on;

    /* ---------- 좌표 : 화면 ↔ 자 (자 가운데 기준 · 돌리기 전) ---------- */
    function rlLocal(x, y) { const a = R.ang * Math.PI / 180, dx = x - R.cx, dy = y - R.cy; return [dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a)]; }
    function rlScreen(lx, ly) { const a = R.ang * Math.PI / 180; return [R.cx + lx * Math.cos(a) - ly * Math.sin(a), R.cy + lx * Math.sin(a) + ly * Math.cos(a)]; }
    const rlHit = (x, y) => { if (!R.on) return false; const [lx, ly] = rlLocal(x, y); return Math.abs(lx) <= R.W / 2 + 14 && Math.abs(ly) <= R.H / 2; };

    /* 가장자리 가까이서 시작했는지 → { s: -1 위(눈금) | 1 아래(쇠 띠) } */
    function rlSnap(x, y) {
        if (!R.on) return null;
        const [lx, ly] = rlLocal(x, y); if (Math.abs(lx) > R.W / 2 + 10) return null;
        const up = -R.H / 2 - ly, dn = ly - R.H / 2;    // + = 자 바깥
        const ok = d => d > -SNAP_IN && d < SNAP_OUT;
        if (ok(up) && (!ok(dn) || Math.abs(up) <= Math.abs(dn))) return { s: -1 };
        if (ok(dn)) return { s: 1 };
        return null;
    }
    /* 붙은 가장자리에서 바깥으로 얼마나 나갔는지 (px · - = 자 안쪽) : 자 안으로 들어가도 붙은 채 · 바깥으로 SNAP_OUT 넘게 나가야 떨어져요 */
    const rlOut = (sn, x, y) => sn.s * rlLocal(x, y)[1] - R.H / 2;
    const rlStay = (sn, x, y) => R.on && rlOut(sn, x, y) < SNAP_OUT + 8 && Math.abs(rlLocal(x, y)[0]) <= R.W / 2 + 24;
    /* 그 가장자리 위로 붙이기 (자 길이 밖으로는 안 나가요) · gap = 가장자리에서 띄우는 거리 */
    function rlProj(sn, x, y, gap) {
        const [lx] = rlLocal(x, y), l = Math.max(-R.W / 2, Math.min(R.W / 2, lx));
        return rlScreen(l, sn.s * (R.H / 2 + (gap == null ? 1.5 : gap)));
    }
    /* 두 점 사이 길이 말풍선 (cm) · a = null 이면 숨김 */
    function rlTell(a, b) {
        if (!a) { rlSay(null); return; }
        const cm = Math.hypot(b[0] - a[0], b[1] - a[1]) / R.ppc;
        rlSay(cm.toFixed(1) + ' cm', b[0], b[1] - 34);
    }
    function rlSay(t, x, y, keep) {
        const s = q('rlSay'); if (!s) return; clearTimeout(R.sayTm);
        if (t == null) { s.hidden = true; return; }
        s.textContent = t; s.hidden = false;
        s.style.left = Math.round(Math.max(40, Math.min(innerWidth - 40, x))) + 'px'; s.style.top = Math.round(Math.max(24, y)) + 'px';
        if (keep) R.sayTm = setTimeout(() => { s.hidden = true; }, keep);
    }

    /* ---------- 끌기 · 돌리기 · 두 손가락 ---------- */
    function rlGrab(e) {
        if (!R.on || e.button > 0 || !rlHit(e.clientX, e.clientY)) return false;
        e.preventDefault(); e.stopPropagation();
        try { R.el.setPointerCapture(e.pointerId); } catch (er) {}
        R.touch.set(e.pointerId, [e.clientX, e.clientY]);
        if (R.touch.size === 2) { rlTwoStart(); return true; }
        const [lx] = rlLocal(e.clientX, e.clientY), rot = Math.abs(lx) > R.W / 2 - (e.pointerType === 'mouse' ? 16 : 30);   // 👆 터치는 끝을 넉넉히
        R.drag = rot
            ? { id: e.pointerId, rot: true, a0: Math.atan2(e.clientY - R.cy, e.clientX - R.cx) * 180 / Math.PI - R.ang }
            : { id: e.pointerId, off: [R.cx - e.clientX, R.cy - e.clientY] };
        R.el.classList.add('grab');
        return true;
    }
    function rlTwoStart() {
        const [a, b] = [...R.touch.values()];
        R.drag = { two: true, a0: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, ang0: R.ang, m0: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c0: [R.cx, R.cy] };
    }
    const rlSnapAng = d => { d = ((d % 360) + 360) % 360; for (let k = 0; k <= 360; k += 45) if (Math.abs(d - k) < 3) return k % 360; return d; };
    function rlMove(e) {
        if (R.meas && R.meas.id === e.pointerId) { rlMeasMove(e); return; }
        if (R.touch.has(e.pointerId)) R.touch.set(e.pointerId, [e.clientX, e.clientY]);
        const d = R.drag; if (!d) return;
        e.preventDefault();
        if (d.two) {
            if (R.touch.size < 2) return;
            const [a, b] = [...R.touch.values()], an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
            R.ang = rlSnapAng(d.ang0 + an - d.a0); R.cx = d.c0[0] + (a[0] + b[0]) / 2 - d.m0[0]; R.cy = d.c0[1] + (a[1] + b[1]) / 2 - d.m0[1];
            rlSay(Math.round(R.ang) + '°', R.cx, R.cy - R.H / 2 - 30);
        } else if (d.id !== e.pointerId) return;
        else if (d.rot) {
            R.ang = rlSnapAng(Math.atan2(e.clientY - R.cy, e.clientX - R.cx) * 180 / Math.PI - d.a0);
            rlSay(Math.round(R.ang) + '°', R.cx, R.cy - R.H / 2 - 30);
        } else { R.cx = e.clientX + d.off[0]; R.cy = e.clientY + d.off[1]; }
        rlKeep(); rlPlace();
    }
    function rlUp(e) {
        if (R.meas && R.meas.id === e.pointerId) { rlMeasEnd(); return; }
        R.touch.delete(e.pointerId);
        const d = R.drag; if (!d) return;
        if (d.two) { if (R.touch.size < 2) { R.drag = null; R.touch.clear(); R.el.classList.remove('grab'); rlSay(null); } return; }
        if (d.id !== e.pointerId) return;
        R.drag = null; R.el.classList.remove('grab'); rlSay(null);
    }
    /* ---------- 아무것도 안 들고 가장자리를 쓸면 길이 재기 (js/draw.js penDown 이 불러요) ---------- */
    function rlMeasure(e) {
        const sn = rlSnap(e.clientX, e.clientY); if (!sn) return false;
        try { R.el.setPointerCapture(e.pointerId); } catch (er) {}
        const p = rlProj(sn, e.clientX, e.clientY, 0);
        R.meas = { id: e.pointerId, sn, a: p, b: p };
        rlMeasDraw(R.meas); rlTell(p, p);
        return true;
    }
    function rlMeasMove(e) { const m = R.meas; m.b = rlProj(m.sn, e.clientX, e.clientY, 0); rlMeasDraw(m); rlTell(m.a, m.b); }
    function rlMeasEnd() {
        const m = R.meas; R.meas = null;
        const cm = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]) / R.ppc;
        if (cm >= .05) { rlSay(cm.toFixed(1) + ' cm', m.b[0], m.b[1] - 34, 1800); setTimeout(() => { if (!R.meas) rlMeasDraw(null); }, 1800); }
        else { rlSay(null); rlMeasDraw(null); }
    }
    function rlMeasDraw(m) {
        const s = q('rlMeas'); if (!s) return; const l = s.firstChild;
        if (!m) { s.classList.remove('on'); return; }
        s.classList.add('on');
        l.setAttribute('x1', m.a[0]); l.setAttribute('y1', m.a[1]); l.setAttribute('x2', m.b[0]); l.setAttribute('y2', m.b[1]);
    }

    /* ---------- ⚙ 📏 자 맞추기 : 카드를 화면에 대고 분홍 카드 크기를 맞춰요 ---------- */
    function rlCalOpen() {
        let c = q('rlCal');
        if (!c) {
            c = document.createElement('div'); c.id = 'rlCal'; c.className = 'rl-cal';
            c.innerHTML = '<div class="rl-cal-box"><div class="rl-cal-t">📏 자 맞추기</div>'
                + '<p class="rl-cal-p">신용카드나 교통카드를 화면에 대고, 분홍 카드가 <b>진짜 카드와 똑같은 크기</b>가 되게 맞춰요.</p>'
                + '<div class="rl-cal-area"><div class="rl-cal-card" id="rlCalCard"><span>💳</span></div></div>'
                + '<div class="rl-cal-row"><button type="button" class="btn" data-d="-1">－</button><input type="range" id="rlCalRange" min="20" max="120" step="0.1"><button type="button" class="btn" data-d="1">＋</button></div>'
                + '<small class="rl-cal-s">이 기기에만 저장돼요 · 화면 확대를 바꾸면 다시 맞춰요</small>'
                + '<div class="rl-cal-btns"><button type="button" class="btn" id="rlCalReset">처음대로</button><button type="button" class="btn" id="rlCalNo">닫기</button><button type="button" class="btn rl-cal-ok" id="rlCalOk">저장</button></div></div>';
            document.body.appendChild(c);
            const rg = q('rlCalRange');
            rg.addEventListener('input', () => rlCalPaint(+rg.value));
            c.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { rg.value = (+rg.value + b.dataset.d * .2).toFixed(1); rlCalPaint(+rg.value); }));
            q('rlCalNo').onclick = () => { c.hidden = true; };
            q('rlCalReset').onclick = () => { try { localStorage.removeItem(PPC_KEY); } catch (e) {} rg.value = rlGuess().toFixed(1); rlCalPaint(+rg.value); rlCalDone(); };
            q('rlCalOk').onclick = () => { try { localStorage.setItem(PPC_KEY, (+rg.value).toFixed(2)); } catch (e) {} rlCalDone(); };
        }
        c.hidden = false;
        q('rlCalRange').value = rlPpc().toFixed(1); rlCalPaint(rlPpc());
    }
    function rlCalPaint(p) {
        const card = q('rlCalCard'), area = card.parentElement, wide = CARD_CM * p <= area.clientWidth - 8;   // 화면이 좁으면 카드를 세워요
        card.style.width = (wide ? CARD_CM : CARD_CM2) * p + 'px'; card.style.height = (wide ? CARD_CM2 : CARD_CM) * p + 'px';
        area.style.height = Math.min(innerHeight * .55, (wide ? CARD_CM2 : CARD_CM) * p + 16) + 'px';
    }
    function rlCalDone() {
        q('rlCal').hidden = true;
        if (R.on) { rlSize(); rlPlace(); }
        if (typeof showMsg === 'function') showMsg('📏 자를 맞췄어요!');
    }

    window.rlShow = rlShow; window.rlEnd = rlEnd; window.rlOn = rlOn; window.rlGrab = rlGrab; window.rlHit = rlHit;
    window.rlSnap = rlSnap; window.rlStay = rlStay; window.rlProj = rlProj; window.rlTell = rlTell; window.rlMeasure = rlMeasure;
    window.rlCupSvg = rlCupSvg; window.rlCalOpen = rlCalOpen;
    window.rlFloatArt = id => { const K = rlKind(String(id).replace(/^ruler:/, '')); if (!K || !rlPicOf(K)) return null; const p = rlPpc(); return rlArt(K, R.on ? R.L : rlLen(p), p); };   // 🪑 공중에 뜬 자 = 페이지 자와 같은 눈금 자 · 같은 길이 (js/deskgd.js dkwFloat · 도련 11-13)
    window.rlKinds = () => RL_KINDS.map(k => ({ id: k.id, name: k.name })); window.rlKindNow = () => R.on ? R.kind : null;
})();
