/* 말랑달콤 다이어리 - js/deskfish.js
   🐠 어항 물고기 (도련 12-03 · 책상 소품 종류 '어항' = 기능 fish · js/desk.js DK_CAN_OF · 상품공방도 같게)
   - 소품 그림(디자인) = 빈 어항 (유리 · 물 · 수초 · 모래) · 물고기 · 거품만 여기서 그려요 (캔버스 한 장 · 소품 '물 자리' tank [왼 · 위 · 오른 · 아래] % 위)
   - 셀 애니 느낌 (아웃라인 + 단색) · 베타 · 네온 떼(대장을 따라가요) · 흰 줄 주황 · 노랑 · 파랑 줄 · 바닥 물고기
   - 가볍게 : 책상(#deskStage) · 적용해보기(.ds-try-st) 에 보일 때만 · 초당 30장 · 탭이 숨으면 멈춰요 · 어항마다 따로 헤엄쳐요 */
(function () {
    const LINE = '#25314a', TW = 840;                                       // 물 자리 가로 = 840 (그림 좌표 · 세로는 물 자리 비율대로)
    const R = (a, b) => a + Math.random() * (b - a);
    let g = null;                                                           // 지금 그리는 캔버스
    const ln = (w = 3) => { g.lineWidth = w; g.strokeStyle = LINE; g.lineJoin = g.lineCap = 'round'; };
    const fs = (c, w) => { g.fillStyle = c; g.fill(); ln(w); g.stroke(); };
    function eye(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); ln(2); g.stroke(); g.beginPath(); g.arc(x + r * .25, y, r * .55, 0, 7); g.fillStyle = LINE; g.fill(); }
    /* 🐟 모양 (머리 = 오른쪽 · 0,0 = 몸 가운데 · t = 꼬리 흔들기) */
    const KIND = {
        betta: { L: 120, sp: 40, draw(t) {
            const w = Math.sin(t * 5) * 6;
            g.beginPath(); g.moveTo(-18, -8); g.bezierCurveTo(-60, -70 + w, -95, -40 + w, -88, 0); g.bezierCurveTo(-95, 45 - w, -55, 75 - w, -18, 10); g.closePath(); fs('#d92a33');
            g.beginPath(); g.moveTo(-15, -14); g.bezierCurveTo(-10, -55 + w, 25, -50 + w, 25, -16); g.closePath(); fs('#d92a33');
            g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-5, 55 - w, -30, 60 - w, -30, 14); g.closePath(); fs('#d92a33');
            g.beginPath(); g.ellipse(10, 0, 38, 17, 0, 0, 7); fs('#e8343b');
            eye(34, -3, 4.5);
        } },
        neon: { L: 46, sp: 70, draw(t) {
            const w = Math.sin(t * 14) * 3;
            g.beginPath(); g.moveTo(-16, 0); g.lineTo(-26, -8 + w); g.lineTo(-26, 8 + w); g.closePath(); fs('#c9d6e6', 2);
            g.beginPath(); g.ellipse(0, 0, 20, 6.5, 0, 0, 7); fs('#dfe7f0', 2);
            g.save(); g.beginPath(); g.ellipse(0, 0, 20, 6.5, 0, 0, 7); g.clip();
            g.fillStyle = '#2b9bea'; g.fillRect(-14, -3.5, 32, 3); g.fillStyle = '#e8343b'; g.fillRect(-20, 0, 22, 6.5); g.restore();
            g.beginPath(); g.ellipse(0, 0, 20, 6.5, 0, 0, 7); ln(2); g.stroke();
            eye(13, -1.5, 2);
        } },
        clown: { L: 82, sp: 45, draw(t) {
            const w = Math.sin(t * 9) * 4;
            g.beginPath(); g.moveTo(-24, 0); g.bezierCurveTo(-38, -14 + w, -46, -14 + w, -44, 0 + w); g.bezierCurveTo(-46, 14 + w, -38, 14 + w, -24, 0); fs('#f06b2b');
            g.beginPath(); g.moveTo(-14, -16); g.quadraticCurveTo(0, -30, 14, -17); fs('#f06b2b');
            g.beginPath(); g.ellipse(0, 0, 30, 18, 0, 0, 7); fs('#f06b2b');
            g.save(); g.beginPath(); g.ellipse(0, 0, 30, 18, 0, 0, 7); g.clip();
            for (const x of [-18, 12]) { g.beginPath(); g.ellipse(x, 0, 5.5, 22, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); ln(2.5); g.stroke(); }
            g.restore(); g.beginPath(); g.ellipse(0, 0, 30, 18, 0, 0, 7); ln(); g.stroke();
            g.beginPath(); g.ellipse(4, 12, 8, 4, .5, 0, 7); fs('#f06b2b', 2);
            eye(21, -4, 3.5);
        } },
        tang: { L: 100, sp: 38, draw(t) {
            const w = Math.sin(t * 7) * 4;
            g.beginPath(); g.moveTo(-30, 0); g.lineTo(-52, -16 + w); g.quadraticCurveTo(-46, 0 + w, -52, 16 + w); g.closePath(); fs('#ffd21f');
            g.beginPath(); g.moveTo(-34, -6); g.bezierCurveTo(-20, -48, 20, -44, 26, -12); g.bezierCurveTo(30, 0, 30, 6, 26, 12); g.bezierCurveTo(20, 44, -20, 48, -34, 6); g.closePath(); fs('#ffd21f');
            g.beginPath(); g.moveTo(-26, -20); g.bezierCurveTo(-10, -38, 14, -34, 20, -20); ln(2.5); g.stroke();
            g.beginPath(); g.moveTo(-26, 20); g.bezierCurveTo(-10, 38, 14, 34, 20, 20); ln(2.5); g.stroke();
            g.beginPath(); g.moveTo(22, -14); g.quadraticCurveTo(40, -2, 32, 10); g.quadraticCurveTo(22, 14, 20, 0); g.closePath(); fs('#3a3f55', 2.5);
            g.beginPath(); g.ellipse(2, 6, 10, 6, -.6, 0, 7); fs('#ffe676', 2);
            eye(20, -6, 4);
        } },
        angel: { L: 70, sp: 35, draw(t) {
            const w = Math.sin(t * 8) * 3;
            g.beginPath(); g.moveTo(-22, 0); g.lineTo(-38, -12 + w); g.lineTo(-38, 12 + w); g.closePath(); fs('#ffd21f');
            g.beginPath(); g.ellipse(0, 0, 26, 22, 0, 0, 7); fs('#3a7be0');
            g.save(); g.beginPath(); g.ellipse(0, 0, 26, 22, 0, 0, 7); g.clip(); g.fillStyle = '#ffd21f';
            for (let x = -16; x < 18; x += 9) { g.beginPath(); g.moveTo(x, -24); g.quadraticCurveTo(x + 5, 0, x, 24); g.lineTo(x + 3.5, 24); g.quadraticCurveTo(x + 8.5, 0, x + 3.5, -24); g.fill(); }
            g.restore(); g.beginPath(); g.ellipse(0, 0, 26, 22, 0, 0, 7); ln(); g.stroke();
            g.beginPath(); g.moveTo(12, -16); g.quadraticCurveTo(26, -8, 24, 4); g.quadraticCurveTo(14, 2, 10, -8); g.closePath(); fs('#3a3f55', 2);
            eye(17, -5, 3);
        } },
        cory: { L: 72, sp: 18, bottom: 1, draw(t) {
            const w = Math.sin(t * 10) * 3;
            g.beginPath(); g.moveTo(-24, 0); g.lineTo(-38, -10 + w); g.lineTo(-38, 10 + w); g.closePath(); fs('#c9b28f', 2.5);
            g.beginPath(); g.moveTo(-6, -10); g.lineTo(2, -24); g.lineTo(10, -10); g.closePath(); fs('#4a4a5a', 2.5);
            g.beginPath(); g.moveTo(-26, 2); g.bezierCurveTo(-20, -14, 18, -16, 30, -2); g.quadraticCurveTo(28, 10, 18, 10); g.lineTo(-20, 8); g.closePath(); fs('#c9b28f');
            g.fillStyle = '#5a5162'; for (const [x, y] of [[-12, -3], [-4, -6], [4, -4], [-8, 3], [8, 2]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
            eye(19, -4, 2.6);
        } }
    };
    /* 🐠 어항 하나 = 물고기 무리 (처음 볼 때 만들어요) */
    function tankOf(H) {
        const B = { l: 70, r: TW - 70, t: 50, b: H - 70 }, F = [];
        const add = (k, o) => { const K = KIND[k], f = Object.assign({ k, K, x: R(B.l, B.r), y: K.bottom ? H - 22 : R(B.t, B.b), vx: R(-10, 10), vy: 0, dir: Math.random() < .5 ? -1 : 1, t: R(0, 9), wait: 0, sp: K.sp * R(.85, 1.15), s: 1 }, o || {}); F.push(f); goal(f); return f; };
        const goal = f => { if (f.K.bottom) { f.tx = R(B.l, B.r); f.ty = H - R(14, 24); } else { f.tx = R(B.l, B.r); f.ty = R(B.t, B.b - (f.k === 'neon' ? 30 : 0)); } f.wait = R(0, f.K.bottom ? 3 : 1.2); };
        ['betta', 'clown', 'tang', 'angel'].forEach(k => add(k)); add('cory'); add('cory', { s: .9 });
        const lead = add('neon'); for (let i = 0; i < 6; i++) add('neon', { follow: lead, off: [R(-70, 40), R(-35, 35)] });
        return { H, B, F, goal, bub: [], bt: 0 };
    }
    function step(T, dt) {
        const { B, F, H } = T;
        for (const f of F) {
            f.t += dt;
            const tx = f.follow ? f.follow.x - f.off[0] * f.follow.dir : f.tx, ty = f.follow ? f.follow.y + f.off[1] : f.ty;
            const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy);
            if (!f.follow && d < 12 && (f.wait -= dt) <= 0) T.goal(f);
            const sp = f.sp * (f.follow ? Math.min(1.8, d / 60 + .4) : 1), ax = d > 1 ? dx / d * sp : 0, ay = d > 1 ? dy / d * sp * .7 : 0, k = Math.min(1, dt * 1.6);
            f.vx += (ax - f.vx) * k; f.vy += (ay - f.vy) * k;
            f.x = Math.max(B.l, Math.min(B.r, f.x + f.vx * dt)); f.y += f.vy * dt + Math.sin(f.t * 1.5) * (f.K.bottom ? 0 : 6) * dt;
            f.y = f.K.bottom ? Math.max(H - 26, Math.min(H - 12, f.y)) : Math.max(B.t, Math.min(B.b, f.y));
            if (Math.abs(f.vx) > 4) f.dir += ((f.vx > 0 ? 1 : -1) - f.dir) * Math.min(1, dt * 6);   // 몸을 부드럽게 돌려요
        }
        if ((T.bt -= dt) <= 0) { T.bt = R(.25, .7); T.bub.push({ x: TW - 40 + R(-4, 4), y: H - 30, r: R(3, 7), ph: R(0, 6) }); }   // 🫧 오른쪽 아래에서 보글보글
        for (const b of T.bub) { b.y -= (50 + b.r * 6) * dt; b.x += Math.sin(b.y * .04 + b.ph) * 12 * dt; }
        T.bub = T.bub.filter(b => b.y > 8);
    }
    function paint(c, T) {
        g = c.getContext('2d'); const k = c.width / TW;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0);
        for (const f of T.F.slice().sort((a, b) => a.K.L - b.K.L)) {
            g.save(); g.translate(f.x, f.y); g.scale(f.dir * f.s, f.s); g.rotate(Math.max(-.35, Math.min(.35, f.vy / (Math.abs(f.vx) + 30))) * f.dir); f.K.draw(f.t); g.restore();
        }
        g.strokeStyle = '#fff'; g.lineWidth = 2; for (const b of T.bub) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); }
    }
    /* 🎞 보일 때만 · 초당 30장 */
    const ST = new WeakMap(); let last = 0, raf = 0;
    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        const cs = [...document.querySelectorAll('#deskStage .dk-fish, .ds-try-st .dk-fish')].filter(c => c.getClientRects().length && c.clientWidth > 4);
        if (!cs.length) { setTimeout(kick, 700); return; }                    // 어항이 안 보이면 쉬엄쉬엄 살펴만 봐요
        if (now - last >= 32) {
            const dt = Math.min(.1, (now - last) / 1000 || .03); last = now;
            const dpr = Math.min(2, devicePixelRatio || 1);
            for (const c of cs) {
                const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
                if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
                let T = ST.get(c); const H = TW * h / Math.max(1, w);
                if (!T || Math.abs(T.H - H) > 2) { T = tankOf(H); ST.set(c, T); }
                step(T, dt); paint(c, T);
            }
        }
        kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', () => { last = performance.now(); kick(); });
    kick();
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskfish'] = true;
