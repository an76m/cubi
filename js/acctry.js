/* 말랑달콤 다이어리 - js/acctry.js
   🏪 악세사리 적용해보기 (도련 12-31 '뭔지 사용해 보고 · 자세히 보고 살지 말지 판단하라고') = 샵에서 받기 전에 책 한 권에 직접 써 봐요
   쓰는 부품 : dykey · dyacc · dyshop · book · deskitem · dyband · dycase
   - 🔑 키링 = 깜박이는 동그라미 둘을 겹쳐 걸기 · 톡 = 달랑 · 📌 뱃지 · 🧵 와펜 = 천 바인더 원하는 자리에 · 🎗️ 밴드 = 잡으면 책 네 면이 빛나요 · 닿은 면에 놓으면 걸림 → 맞은편까지 끌어다 채우기 · 풀기 (모두 밖으로 끌면 떨어져요)
   - 책 = 샵에 있는 것 중 하나 (js/book.js bookCoverHtml = 샵 카드와 같은 덮인 책) · 움직임 = 진짜와 같은 함수 (js/dykey.js krMake · js/dyband.js bandMake) · 크기 = 책과 악세사리 진짜 비율
   - 저장 없음 (shopTry) · 닫으면 사라져요 · 여는 곳 = js/shopget.js shZoom · 바탕 · ✕ · 안내 한 줄 = 문구 사용해보기와 같은 .gdt (css/gdtry.css) · 📱 폰도 돼요 */
(function () {
    'use strict';
    const TIP = {
        keyring: ['🔑 키링을 잡고 끌어서 바인더에 걸어 보세요', '걸렸어요 · 톡 하면 달랑 · 멀리 당기면 빠져요'], pin: ['📌 뱃지를 끌어서 바인더에 달아 보세요', '원하는 자리로 옮겨 보세요 · 밖으로 끌면 떨어져요'],
        patch: ['🧵 와펜을 끌어서 바인더에 달아 보세요', '원하는 자리로 옮겨 보세요 · 밖으로 끌면 떨어져요'], band: ['🎗️ 밴드를 잡아서 빛나는 면에 대고 놓아 보세요']
    };
    const BAND = { hook: '걸렸어요 · 남은 쪽을 맞은편 빛나는 면까지 쭉 끌어다 놓아 보세요', back: '맞은편 면이 초록이 될 때까지 더 당겨서 놓아 보세요', worn: '채워졌어요 · 끝을 잡고 책 밖으로 쭉 당기면 풀려요', twang: '걸린 쪽이 책 끝까지 끌려와야 풀려요', off: '풀렸어요 · 다시 채워 보세요' };
    let A = null;
    /* 책 = 받을 수 있는 A6 중 첫 번째 (밴드 = 노트 · 나머지 = 천 · 가죽 바인더) */
    function bookOf(k) {
        const L = (window.dyShopList ? dyShopList() : []).filter(x => x.look === (k === 'band' ? 'pnote' : 'pbinder')).map(x => ({ x, s: dyTrySpec(x) })).filter(o => o.s && o.s.mm);
        const ok = L.filter(o => { if (k === 'band') return true; const K = CK_BND.get(o.x.pid); return K && !K.tr; }), a6 = ok.find(o => o.s.mm[0] === 105); return (a6 || ok[0] || {}).s || null;
    }
    const tip = t => { if (A) A.r.querySelector('.gdt-tip').textContent = t; };
    function accTry(id) {
        const c = dkCat(id), k = c && window.accKind ? accKind(id) : ''; if (!k || !TIP[k]) return false; const spec = bookOf(k); if (!spec || !window.bookCoverHtml) return false;
        accTryOff(); const r = document.createElement('div'); r.id = 'accTry'; r.className = 'gdt acc-try'; r.innerHTML = '<div class="act-bk"></div><div class="gdt-tip"></div><button type="button" class="try-x gdt-x" aria-label="닫기">✕</button>';
        document.body.appendChild(r); A = { id, c, k, spec, r, P: null, on: false }; r.querySelector('.gdt-x').onclick = accTryOff; r.addEventListener('pointerdown', down); shopTry('acc', true); draw(); return true;
    }
    function accTryOff() { if (!A) return; if (A.B) A.B.stop(); A.r.remove(); A = null; shopTry('acc', false); }
    window.accTry = accTry; window.accTryOff = accTryOff;
    /* 놓기 : 넓은 화면 = 책 가운데 · 옆에 악세사리 / 📱 = 책 위 · 아래에 악세사리 */
    function draw() {
        const { r, c, k, spec } = A, W = innerWidth, H = innerHeight, wide = W > H * .95, bk = r.querySelector('.act-bk'), [mw, mh] = spec.mm;
        const h = wide ? Math.min(H - 200, 600, W * .36 * mh / mw) : Math.min(H * .5, (W - 120) * mh / mw), put = q => { bk.innerHTML = bookCoverHtml(spec, q); bk.querySelectorAll('.bk-cvlb, .bk-cover > small').forEach(e => e.remove()); return bk.querySelector('.bk-cover').getBoundingClientRect(); };   // 이름 글씨 없이 그림만
        bk.style.left = bk.style.top = '0px'; let r0 = put(h); r0 = put(h * h / r0.height);   // 표지 높이 = h 로 맞춰요
        Object.assign(bk.style, { left: (W - r0.width) / 2 - r0.left + (!wide && k === 'keyring' ? 34 : 0) + 'px', top: (wide ? (H - r0.height) / 2 + 6 : Math.max(84, H * .12)) - r0.top + 'px' });
        const R = bk.querySelector('.bk-cover').getBoundingClientRect(); A.R = { l: R.left, t: R.top, w: R.width, h: R.height }; A.z = R.width / mw; A.on = false; A.gone = 0;   // z = 1mm 가 화면 몇 px
        r.querySelectorAll('.act-it, .act-cv, .act-kr').forEach(e => e.remove()); if (A.B) { A.B.stop(); A.B = null; }
        tip(TIP[k][0]); A.home = wide ? [R.right + (W - R.right) / 2, R.top + R.height * .5] : [W / 2, (R.bottom + H - 60) / 2];
        if (k === 'band') { band(); return; }
        if (k === 'keyring') { ring(); return; }
        const i = A.el = document.createElement('img'); i.className = 'act-it'; i.alt = ''; i.draggable = false; i.src = c.pic || c.src; r.insertBefore(i, r.querySelector('.gdt-tip'));
        i.style.width = c.pin.w * A.z + 'px'; i.onload = () => { if (A && A.el === i && !A.on) at(...A.home); }; at(...A.home);
    }
    const at = (x, y) => { A.P = [x, y]; const i = A.el; i.style.left = x + 'px'; i.style.top = y + 'px'; };
    const inBook = (x, y) => { const R = A.R; return x > R.l && x < R.l + R.w && y > R.t && y < R.t + R.h; };

    function down(e) {
        if (!A || e.button > 0 || A.pt != null || e.target.closest('.gdt-x')) return; e.preventDefault();
        if (A.k === 'band') { if (!A.B || !A.B.down(e.clientX / A.bz, e.clientY / A.bz)) return; follow(e, q => A.B.move(q.clientX / A.bz, q.clientY / A.bz), () => A.B.up()); return; }
        if (A.k === 'keyring') { ringDown(e); return; }
        const near = (r, m) => e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m;
        if (!near(A.el.getBoundingClientRect(), 12)) return; if (window.buzz) buzz(10);
        let far = false; const dx = e.clientX - A.P[0], dy = e.clientY - A.P[1];
        follow(e, q => {
            const d = Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY); if (d > 5) far = true;
            if (far) { A.el.classList.add('grab'); at(q.clientX - dx, q.clientY - dy); }
        }, () => {
            A.el.classList.remove('grab'); if (!far) { if (!A.on) tip(TIP[A.k][0]); return; }
            const hit = inBook(...A.P);
            if (hit !== A.on) { A.on = hit; tip(hit ? TIP[A.k][1] : '떨어졌어요 · 다시 달아 보세요'); if (hit) { rePop(A.el, 'act-pop'); if (window.buzz) buzz(16); } }
            at(clampN(A.P[0], 30, innerWidth - 30), clampN(A.P[1], 30, innerHeight - 70));
        });
    }
    function follow(e, mv, up) {
        A.pt = e.pointerId; const m = q => { if (A && q.pointerId === A.pt) mv(q); }, u = q => { if (A && q.pointerId !== A.pt) return; removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); if (!A) return; A.pt = null; up(q); };
        addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', u);
    }
    /* 🔑 키링 (도련 2027-01-01) : 처음부터 끝까지 그림 하나 (바꿔치기 없음) · 잡으면 = 끈 고리와 거는 자리 두 곳에 동그라미가 깜박 → 둘이 겹쳤을 때 놓아야 걸려요 · 움직임 = 물리만 (js/dykey.js) */
    const GLOW = 27;                                                               // 동그라미 반지름 (키링 자)
    function ring() {
        const u = A.u = KR_U * A.z, R = A.R, T = [(A.home[0] - R.l) / u, (A.home[1] - R.t) / u - 150], s = A.sv = krMake(A.c.key, T); s.classList.add('act-kr');
        Object.assign(s.style, { left: R.l + KR_VB[0] * u + 'px', top: R.t + KR_VB[1] * u + 'px', width: KR_VB[2] * u + 'px', height: KR_VB[3] * u + 'px' }); A.r.querySelectorAll('.act-gl').forEach(e => e.remove());
        const tp = A.r.querySelector('.gdt-tip'); A.r.insertBefore(s, tp); A.gl = [0, 1].map(() => { const g = document.createElement('i'); g.className = 'act-gl'; g.style.width = g.style.height = Math.max(40, GLOW * 2 * u) + 'px'; A.r.insertBefore(g, tp); return g; });
        A.H = krHang(); s._k.on = glowAt; glowAt(s);
    }
    const meet = () => { const T = A.sv._k.T, d = Math.hypot(T[0] - A.H[0], T[1] - A.H[1]) * A.u; return d < A.gl[0].offsetWidth * .62; };   // 두 동그라미가 겹쳤나
    function glowAt(s) {
        if (!A || A.sv !== s) return; const u = A.u, T = s._k.T, set = (g, x, y) => { g.style.left = A.R.l + x * u + 'px'; g.style.top = A.R.t + y * u + 'px'; }; set(A.gl[0], A.H[0], 0); set(A.gl[1], T[0], T[1] + KR_IN);
        const m = !s._k.hung && A.held && meet(); if (m !== A.m) { A.m = m; A.gl.forEach(g => g.classList.toggle('meet', m)); if (m && window.buzz) buzz(8); }
    }
    const glow = on => A.gl.forEach(g => g.classList.toggle('on', on));
    function ringDown(e) {
        const s = A.sv, S = s._k, u = A.u, near = [...s.querySelectorAll('.a, .b, .l')].some(g => { const r = g.getBoundingClientRect(); return e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; }); if (!near) return;
        if (window.buzz) buzz(10); const pt = q => [(clampN(q.clientX, 8, innerWidth - 8) - A.R.l) / u, (clampN(q.clientY, 8, innerHeight - 8) - A.R.t) / u]; let far = false, p0 = pt(e), off = [S.T[0] - p0[0], S.T[1] - p0[1]];
        const free = () => { A.held = true; glow(true); tip('깜박이는 동그라미 둘을 겹쳐서 놓아 보세요'); }; if (!S.hung) { S.to = S.T.slice(); free(); glowAt(s); }
        follow(e, q => {
            if (Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY) > 5) far = true; if (!far) return; const p = pt(q);
            if (S.hung) {                                                          // 걸린 키링 = 손을 따라 당겨지다가 줄보다 멀리 가면 빠져요
                krHold(s, ...p); const i = S.hold.i, L = S.L.slice(0, i).reduce((a, b) => a + b, 0); if (Math.hypot(S.hold.x - S.T[0], S.hold.y - S.T[1]) < L + 70) return;
                off = [S.hold.dx, S.hold.dy - L]; S.hold = null; S.hung = false; S.clip = 0; A.on = false; free();
            }
            S.to = [p[0] + off[0], p[1] + off[1]]; krWake(s);
        }, () => {
            A.held = false; glow(false); if (S.hung)   /* ⭕ 동그라미 = 키링을 잡고 있는 동안만 (도련 2027-01-01) */ { if (far) krLet(s); else krTap(s); return; }
            if (far && meet()) { S.hung = true; S.edge = 0; S.to = A.H.slice(); A.on = true; tip(TIP.keyring[1]); if (window.buzz) buzz(16); }   // 끈이 거는 자리로 스르륵 → 모서리 뒤로 넘어가며 이어져요
            else { S.to = null; tip(TIP.keyring[0]); } glowAt(s); krWake(s);
        });
    }
    function band() {                                                              // 🎗️ 진짜 고무줄 (js/dyband.js)
        const me = A, K = A.c.bnd, im = u => !u ? Promise.resolve(null) : new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
        Promise.all([im(K.t), im(K.a)]).then(([t, a]) => {
            if (A !== me || !t || A.B) return; const z = A.bz = A.R.w / (A.spec.mm[0] * 244 / 105), d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), R = A.R; cv.className = 'act-cv'; cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); A.r.insertBefore(cv, A.r.querySelector('.gdt-tip'));
            const low = innerHeight - A.R.t - A.R.h < 260 * z && innerWidth <= innerHeight * .95;
            A.B = bandMake({ cv, k: z * d, note: [R.l / z, R.t / z, R.w / z, R.h / z], room: [innerWidth / z, innerHeight / z], home: [A.home[0] / z, low ? (innerHeight / z) - 150 : A.home[1] / z], w: K.w, col: K.col, tile: t, orn: a ? { im: a, w: K.o[2], h: K.o[3], cx: -K.o[0], cy: -K.o[1] } : null, on: n => { if (A !== me) return; if (BAND[n]) tip(BAND[n]); if (window.accSound) accSound(n); if ((n === 'worn' || n === 'off') && window.buzz) buzz(16); } });
            A.B.place();
        });
    }
    let T0 = 0; addEventListener('resize', () => { if (!A) return; clearTimeout(T0); T0 = setTimeout(() => { if (A) draw(); }, 200); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && A) accTryOff(); });
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['acctry'] = true;
