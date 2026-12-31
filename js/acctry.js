/* 말랑달콤 다이어리 - js/acctry.js
   🏪 악세사리 적용해보기 (도련 12-31 '뭔지 사용해 보고 · 자세히 보고 살지 말지 판단하라고') = 샵에서 받기 전에 책 한 권에 직접 써 봐요
   - 🔑 키링 = 바인더에 끌어다 달기 · 톡 = 달랑 · 📌 뱃지 · 🧵 와펜 = 천 바인더 원하는 자리에 · 🎗️ 밴드 = 노트에 늘려 채우기 · 풀기 (모두 밖으로 끌면 떨어져요)
   - 책 = 샵에 있는 것 중 하나 (js/book.js bookCoverHtml = 샵 카드와 같은 덮인 책) · 움직임 = 진짜와 같은 함수 (js/dykey.js krMake · js/dyband.js bandMake) · 크기 = 책과 악세사리 진짜 비율
   - 저장 없음 (shopTry) · 닫으면 사라져요 · 여는 곳 = js/basket.js shZoom · 바탕 · ✕ · 안내 한 줄 = 문구 사용해보기와 같은 .gdt (css/gdtry.css) · 📱 폰도 돼요 */
(function () {
    'use strict';
    const TIP = {
        keyring: ['🔑 키링을 끌어서 바인더에 달아 보세요', '톡 하면 달랑달랑 · 밖으로 끌면 떨어져요'], pin: ['📌 뱃지를 끌어서 바인더에 달아 보세요', '원하는 자리로 옮겨 보세요 · 밖으로 끌면 떨어져요'],
        patch: ['🧵 와펜을 끌어서 바인더에 달아 보세요', '원하는 자리로 옮겨 보세요 · 밖으로 끌면 떨어져요'], band: ['🎗️ 밴드를 끌어서 노트 위에 놓아 보세요']
    };
    const BAND = { hook: '걸렸어요 · 반대쪽을 잡고 쭉 늘려 보세요', back: '노트 반을 넘게 늘려 보세요', worn: '채워졌어요 · 끝을 잡고 노트 옆으로 쭉 당기면 풀려요', twang: '걸린 쪽이 노트 끝까지 끌려와야 풀려요', off: '풀렸어요 · 다시 채워 보세요' };
    let A = null;
    /* 책 = 받을 수 있는 A6 중 첫 번째 (밴드 = 노트 · 나머지 = 천 · 가죽 바인더) */
    function bookOf(k) {
        const L = (window.dyyShopList ? dyyShopList() : []).filter(x => k === 'band' ? x.look === 'note' : x.look === 'diary' || x.look === 'pbinder').map(x => ({ x, s: dyyTrySpec(x) })).filter(o => o.s && o.s.mm);
        const ok = L.filter(o => { if (k === 'band') return true; const K = CK_BND.get(o.x.dc || o.x.pid); return K && !K.tr; }), a6 = ok.find(o => o.s.mm[0] === 105); return (a6 || ok[0] || {}).s || null;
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
        const i = A.el = document.createElement('img'); i.className = 'act-it'; i.alt = ''; i.draggable = false; i.src = c.pic || c.src; r.insertBefore(i, r.querySelector('.gdt-tip'));
        const w = c.pin ? c.pin.w * A.z : 0; i.style.width = (w || krW()) + 'px'; i.onload = () => { if (A && A.el === i && !A.on) at(...A.home); }; at(...A.home);
    }
    const krW = () => A.c.w / (96 / 25.4 * .28) * A.z;                               // 놓인 키링 = 책상 그림 폭 → mm → 이 화면 (단 것과 같은 비율)
    const at = (x, y) => { A.P = [x, y]; const i = A.el; i.style.left = x + 'px'; i.style.top = y + 'px'; };
    const inBook = (x, y) => { const R = A.R; return x > R.l && x < R.l + R.w && y > R.t && y < R.t + R.h; };

    function down(e) {
        if (!A || e.button > 0 || A.pt != null || e.target.closest('.gdt-x')) return; e.preventDefault();
        if (A.k === 'band') { if (!A.B || !A.B.down(e.clientX / A.bz, e.clientY / A.bz)) return; follow(e, q => A.B.move(q.clientX / A.bz, q.clientY / A.bz), () => A.B.up()); return; }
        const s = A.sv, near = (r, m) => e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m, box = s ? s.querySelector('.b').getBoundingClientRect() : A.el.getBoundingClientRect(), box2 = s && s.querySelector('.a').getBoundingClientRect();
        if (!near(box, 12) && !(box2 && near(box2, 14))) return; if (window.buzz) buzz(10);
        let x = e.clientX, far = false; const dx = s ? 0 : e.clientX - A.P[0], dy = s ? 0 : e.clientY - A.P[1];
        follow(e, q => {
            const d = Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY); if (d > 5) far = true;
            if (A.sv) { krKick(A.sv, -(q.clientX - x) * 3); x = q.clientX; if (d > 80) { A.sv.remove(); A.sv = null; A.on = false; A.el.style.display = ''; at(q.clientX, q.clientY); A.el.classList.add('grab'); tip('떨어졌어요 · 다시 달아 보세요'); } return; }   // 달린 키링 = 흔들리다가 멀리 끌면 떨어져요
            if (far) { A.el.classList.add('grab'); at(q.clientX - (s ? 0 : dx), q.clientY - (s ? 0 : dy)); }
        }, q => {
            A.el.classList.remove('grab'); if (A.sv) { if (!far) krTap(A.sv); return; } if (!far) { if (!A.on) tip(TIP[A.k][0]); return; }
            const hit = inBook(...A.P) || (A.k === 'keyring' && inBook(q.clientX, q.clientY));
            if (hit && A.k === 'keyring') { hang(); return; }
            if (hit !== A.on) { A.on = hit; tip(hit ? TIP[A.k][1] : '떨어졌어요 · 다시 달아 보세요'); if (hit) { rePop(A.el, 'act-pop'); if (window.buzz) buzz(16); } }
            at(clampN(A.P[0], 30, innerWidth - 30), clampN(A.P[1], 30, innerHeight - 70));
        });
    }
    function follow(e, mv, up) {
        A.pt = e.pointerId; const m = q => { if (A && q.pointerId === A.pt) mv(q); }, u = q => { if (A && q.pointerId !== A.pt) return; removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); if (!A) return; A.pt = null; up(q); };
        addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', u);
    }
    function hang() {                                                              // 🔑 달기 (크게 뜬 표지와 같은 그림 · js/dykey.js krBig)
        const s = A.sv = krMake(A.c.key, [30, 0]), u = KR_U * A.z, R = A.R; s.classList.add('act-kr'); Object.assign(s.style, { left: R.l + KR_VB[0] * u + 'px', top: R.t + KR_VB[1] * u + 'px', width: KR_VB[2] * u + 'px', height: KR_VB[3] * u + 'px' });
        A.el.style.display = 'none'; A.r.insertBefore(s, A.r.querySelector('.gdt-tip')); A.on = true; krKick(s, 110); tip(TIP.keyring[1]); if (window.buzz) buzz(16);
    }
    function band() {                                                              // 🎗️ 진짜 고무줄 (js/dyband.js)
        const me = A, K = A.c.bnd, im = u => !u ? Promise.resolve(null) : new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
        Promise.all([im(K.t), im(K.a)]).then(([t, a]) => {
            if (A !== me || !t || A.B) return; const z = A.bz = A.R.w / (A.spec.mm[0] * 244 / 105), d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), R = A.R; cv.className = 'act-cv'; cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); A.r.insertBefore(cv, A.r.querySelector('.gdt-tip'));
            A.B = bandMake({ cv, k: z * d, note: [R.l / z, R.t / z, R.w / z, R.h / z], room: [innerWidth / z, innerHeight / z], w: K.w, col: K.col, tile: t, orn: a ? { im: a, w: K.o[2], h: K.o[3], cx: -K.o[0], cy: -K.o[1] } : null, on: n => { if (A !== me) return; if (BAND[n]) tip(BAND[n]); if (window.accSound) accSound(n); if ((n === 'worn' || n === 'off') && window.buzz) buzz(16); } });
            const low = innerHeight - A.R.t - A.R.h < 260 * z && innerWidth <= innerHeight * .95; A.B.place(A.home[0] / z, low ? (innerHeight / z) - 150 : A.home[1] / z);
        });
    }
    let T0 = 0; addEventListener('resize', () => { if (!A) return; clearTimeout(T0); T0 = setTimeout(() => { if (A) { if (A.sv) { A.sv = null; } draw(); } }, 200); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && A) accTryOff(); });
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['acctry'] = true;
