/* 말랑달콤 다이어리 - js/shop3d.js
   🧊 3D 기본상품점 (도련 12-03 · 기능 스위치 shop3d · 끄면 예전 그림 가게 js/shopscene.js 그대로)
   - 모임방처럼 '판대기'만 (CSS 3D 평면 · WebGL · 라이브러리 없음) = 가벼워요 · 진열대 · 벽 · 바닥 = 판 몇 장씩
   - 눈높이 카메라 · 입구(문 앞)에서 시작 · 진열대는 여러 방향 (실제 가게처럼)
   - 진열대의 상품 = 기본상품점 진짜 상품 (js/basket.js shItems · 2D 창 카드와 같은 모습 shLookHtml) · 아주 작게
   - 끌기 = 둘러보기 · 바닥 톡 = 그곳으로 걸어가기 · 상품 톡 = 그 상품 창 (shOpenItem · 🔍 확대 · 받기) · 이름표 톡 = 그 진열대 앞으로 · 💻 방향키 · WASD · 휠 = 걷기
   - 다 못 놓은 종류 = '모두 보기' 판 (그 종류 창) · 문 · 내 방 문 · 장소 · 봉투 = js/shopscene.js 그대로 (가게 안 그림만 3D) */
(function () {
    const RW = 1500, RD = 1100, WH = 440, EYE = 165;                       // 가게 가로 · 세로 · 벽 높이 · 눈높이 (월드 px)
    const CW = 120, CH = 150, CS = .3;                                       // 상품 카드 (2D 카드 그대로) → 진열대엔 0.3 배
    const S = { cull: [], dragEnd: false, on: false, el: null, cam: null, x: 0, z: 430, yaw: 0, pitch: 4, goal: null, face: null, keys: {}, raf: 0, last: 0, foot: [], seq: 0 };
    const WOOD = '#f2c792', WOODD = '#dca66e', WOODL = '#f8dcb4', MINT = '#9fdccc', MINTD = '#7cc4b2', PINK = '#f9d6df';
    const T = (x, y, z) => `translate3d(${x}px,${y}px,${z}px)`;
    const on = () => typeof ftOn !== 'function' || ftOn('shop3d');

    /* ---------- 판 ---------- */
    function G(par, tf) { const d = document.createElement('div'); d.className = 's3g'; d.style.transform = tf; par.appendChild(d); return d; }
    function P(par, w, h, tf, css, cls) {
        const d = document.createElement('div'); d.className = 's3p' + (cls ? ' ' + cls : '');
        d.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:${tf};${css || ''}`;
        par.appendChild(d); return d;
    }
    /* 발자국 (못 지나가는 곳) = 돌린 네모 [가운데 x, z, 돌림, 반가로, 반깊이] */
    const foot = (x, z, rot, hw, hd, g) => { S.foot.push([x, z, rot * Math.PI / 180, hw, hd]); if (g) cull(g, x, z, Math.hypot(hw, hd)); };
    /* 👀 등 뒤 = 숨겨요 (안 그려서 가볍고 · 등 뒤 판이 톡을 가로채지 않게) */
    const cull = (g, x, z, r) => S.cull.push([g, x, z, r]);
    function blocked(x, z) {
        if (Math.abs(x) > RW / 2 - 40 || Math.abs(z) > RD / 2 - 40) return true;
        for (const [fx, fz, r, hw, hd] of S.foot) {
            const dx = x - fx, dz = z - fz, c = Math.cos(r), s = Math.sin(r), lx = dx * c - dz * s, lz = dx * s + dz * c;   // 월드 → 진열대 안 (rotateY 거꾸로)
            if (Math.abs(lx) < hw + 34 && Math.abs(lz) < hd + 34) return true;
        }
        return false;
    }
    /* 진열대 안 (lx, lz) → 월드 (rotateY rot) */
    const toW = (x, z, rot, lx, lz) => { const r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x + lx * c + lz * s, z - lx * s + lz * c]; };

    /* ---------- 🗄 진열대 : 상품 칸(slots) 을 돌려줘요 { par, x, y, z, tf } ---------- */
    function rowSlots(par, w, yBase, z, tf) {                               // 한 줄 = 상품을 세워요 (조금 뒤로 기대게)
        const pw = CW * CS, n = Math.max(1, Math.floor((w - 8) / (pw + 6))), gap = (w - n * pw) / (n + 1), out = [];
        for (let i = 0; i < n; i++) out.push({ par, x: -w / 2 + gap + pw / 2 + i * (pw + gap), y: yBase - CH * CS / 2 - 1, z, tf: (tf || '') + ' rotateX(8deg)' });
        return out;
    }
    function shelf(x, z, rot, o) {                                          // 벽 선반 (한쪽)
        const { w, h, d, lv } = o, g = G(S.cam, T(x, 0, z) + ` rotateY(${rot}deg)`), base = 34, gap = (h - base - 10) / lv, sl = [];
        P(g, w, h, T(0, -h / 2, -d / 2), `background:${o.back || PINK};border:3px solid ${WOOD}`);
        for (const s of [-1, 1]) P(g, d, h, T(s * w / 2, -h / 2, 0) + ' rotateY(90deg)', `background:${WOODD}`);
        P(g, w, base, T(0, -base / 2, d / 2), `background:${MINT};border-top:3px solid ${WOOD}`);
        for (let i = 0; i <= lv; i++) {
            const y = -(base + i * gap);
            P(g, w, d, T(0, y, 0) + ' rotateX(90deg)', `background:${WOODL}`);
            P(g, w, 5, T(0, y + 2.5, d / 2), `background:${WOOD}`);
            if (i < lv) sl.push(...rowSlots(g, w - 10, y, d * .15));
        }
        P(g, w + 6, d, T(0, -h, 0) + ' rotateX(90deg)', `background:${WOOD}`);
        if (o.aw) awning(g, w, h, d);
        foot(x, z, rot, w / 2, d / 2, g);
        return { g, sl, x, z, rot, front: d / 2, h };
    }
    function awning(g, w, h, d) {
        P(g, w + 24, 46, T(0, -h - 14, d / 2 + 8) + ' rotateX(-38deg)', 'background:repeating-linear-gradient(90deg,#fff7f8 0 18px,#f7a8bd 18px 36px);border-bottom:6px solid #f7a8bd;border-radius:0 0 10px 10px');
        for (const s of [-1, 1]) P(g, 8, h + 30, T(s * (w / 2 + 6), -(h + 30) / 2, d / 2 + 4), `background:${MINT}`);
    }
    function gondola(x, z, rot, o) {                                        // 양면 곤돌라 (앞 · 뒤 모두 상품)
        const { w, h, lv } = o, d = 76, g = G(S.cam, T(x, 0, z) + ` rotateY(${rot}deg)`), base = 30, gap = (h - base - 10) / lv, sides = [[], []];
        P(g, w, h, T(0, -h / 2, 0), `background:${PINK};border:3px solid ${WOOD}`);
        for (const s of [-1, 1]) P(g, d, h, T(s * w / 2, -h / 2, 0) + ' rotateY(90deg)', `background:${WOODD}`);
        [1, -1].forEach((sd, k) => {
            const f = sd === 1 ? '' : ' rotateY(180deg)', sg = G(g, f);
            P(sg, w, base, T(0, -base / 2, d / 2), `background:${MINT}`);
            for (let i = 0; i <= lv; i++) {
                const y = -(base + i * gap);
                P(sg, w, d / 2, T(0, y, d / 4) + ' rotateX(90deg)', `background:${WOODL}`);
                P(sg, w, 5, T(0, y + 2.5, d / 2), `background:${WOOD}`);
                if (i < lv) sides[k].push(...rowSlots(sg, w - 8, y, d * .3));
            }
        });
        P(g, w + 6, d, T(0, -h, 0) + ' rotateX(90deg)', `background:${WOOD}`);
        foot(x, z, rot, w / 2, d / 2, g);
        return { g, sides, x, z, rot, front: d / 2, h };
    }
    function island(x, z, rot, o) {                                         // 섬 매대 = 상품이 비스듬히 누운 칸 · 앞 뒤
        const { w, d, bins } = o, h = 92, g = G(S.cam, T(x, 0, z) + ` rotateY(${rot}deg)`), out = bins.map(() => []);
        for (const [s, f] of [[1, ''], [-1, ' rotateY(180deg)']]) P(g, w, h, T(0, -h / 2, s * d / 2) + f, `background:#fff0f3;border:4px solid ${MINT};box-shadow:inset 0 0 0 10px #ffe0e8`);
        for (const s of [-1, 1]) P(g, d, h, T(s * w / 2, -h / 2, 0) + ' rotateY(90deg)', `background:#ffe0e8;border:4px solid ${MINT}`);
        P(g, w + 16, d + 16, T(0, -h, 0) + ' rotateX(90deg)', `background:${WOOD}`);
        const bw = (w - 20) / bins.length, bd = d / 2 - 8;
        bins.forEach((k, i) => {
            const bx = -w / 2 + 10 + bw * (i + .5);
            for (const s of [1, -1]) {
                const f = s === 1 ? '' : ' rotateY(180deg)', bg = G(g, T(bx, -h - 20, s * d / 4) + f + ' rotateX(62deg)');
                P(bg, bw - 8, bd, '', `background:#fff6f8;border:2px solid ${WOODL}`);
                P(G(g, T(bx, -h - 11, s * (d / 2 - 2)) + f), bw - 6, 22, '', `background:${WOODL};border:2px solid ${WOOD}`);
                const pw = CW * CS, ph = CH * CS, nc = Math.max(1, Math.floor((bw - 12) / (pw + 4))), nr = Math.max(1, Math.floor((bd - 4) / (ph + 3)));
                for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) out[i].push({ par: bg, x: -(nc - 1) * (pw + 4) / 2 + c * (pw + 4), y: -(nr - 1) * (ph + 3) / 2 + r * (ph + 3), z: 2, tf: '' });
            }
        });
        foot(x, z, rot, w / 2 + 8, d / 2 + 8, g);
        return { g, bins: out, x, z, rot, front: d / 2, h: h + 40 };
    }
    function tower(x, z, rows) {                                            // 🎀 빙글 도는 마테 탑 (6면 · 줄 수 = 상품 수만큼 · 눈높이 줄부터)
        rows = Math.max(1, Math.min(5, rows)); const g = G(S.cam, T(x, 0, z)), sp = G(g, ''), n = 6, fw = 80, r = fw / 2 / Math.tan(Math.PI / n), h = 70 + rows * 50, sl = [];
        sp.className += ' s3spin';
        for (let i = 0; i < n; i++) {
            const f = G(sp, `rotateY(${360 / n * i}deg) translateZ(${r}px)`);
            P(f, fw, h, T(0, -h / 2, 0), `background:${i % 2 ? '#ffe0e8' : '#fff4f6'};border-left:2px solid ${WOOD};border-right:2px solid ${WOOD}`);
            for (let j = 0; j < rows; j++) sl.push(...rowSlots(f, fw - 10, -48 - j * 50, 3, '').map(q => Object.assign(q, { tf: '', j })));
        }
        sl.sort((a, b) => Math.abs(a.y + EYE) - Math.abs(b.y + EYE));      // 눈높이 줄부터 한 바퀴씩
        P(sp, 2 * r + 20, 2 * r + 20, T(0, -h - 4, 0) + ' rotateX(90deg)', 'background:#f7a8bd;border-radius:50%');
        P(g, 2 * r + 30, 2 * r + 30, T(0, -2, 0) + ' rotateX(90deg)', `background:${WOOD};border-radius:50%`);
        foot(x, z, 0, r + 10, r + 10, g);
        return { g, sl, x, z, rot: 0, front: r, h };
    }
    function ladder(x, z, rot, rows) {                                      // 🪜 사다리 진열대 (비스듬히 기대요 · 줄 수 = 상품 수만큼)
        rows = Math.max(2, Math.min(4, rows)); const g = G(S.cam, T(x, 0, z) + ` rotateY(${rot}deg)`), L = G(g, 'rotateX(-14deg)'), w = 220, h = 40 + rows * 68, sl = [];
        for (const s of [-1, 1]) P(L, 12, h, T(s * w / 2, -h / 2, 0), `background:${WOOD};border-radius:6px`);
        for (let i = 0; i < rows; i++) { const y = -46 - i * 68; P(L, w + 8, 8, T(0, y + 4, 12), `background:${WOODD}`); sl.push(...rowSlots(L, w - 10, y, 8, '')); }
        foot(x, z, rot, w / 2 + 6, 50, g);
        return { g, sl, x, z, rot, front: 40, h };
    }
    function counter(x, z, rot) {
        const g = G(S.cam, T(x, 0, z) + ` rotateY(${rot}deg)`), w = 260, d = 90, h = 100;
        P(g, w, h, T(0, -h / 2, d / 2), `background:${MINT};border-top:8px solid ${WOOD};background-image:radial-gradient(circle at 50% 55%,#fff 0 12px,transparent 13px)`);
        P(g, w, h, T(0, -h / 2, -d / 2) + ' rotateY(180deg)', `background:${MINTD}`);
        for (const s of [-1, 1]) P(g, d, h, T(s * w / 2, -h / 2, 0) + ' rotateY(90deg)', `background:${MINTD}`);
        P(g, w + 10, d + 10, T(0, -h, 0) + ' rotateX(90deg)', `background:${WOODL}`);
        P(g, 46, 36, T(60, -h - 18, 0), 'background:#f7a8bd;border-radius:8px 8px 3px 3px;box-shadow:inset 0 -10px #e8577e');
        foot(x, z, rot, w / 2, d / 2, g);
    }
    function roundTable(x, z) {                                             // 🌷 동그란 탁자 + 꽃 (꾸밈)
        const g = G(S.cam, T(x, 0, z));
        for (const a of [0, 90]) P(g, 16, 80, T(0, -40, 0) + ` rotateY(${a}deg)`, `background:${WOODD}`);
        P(g, 150, 150, T(0, -80, 0) + ' rotateX(90deg)', `background:${WOODL};border:6px solid ${WOOD};border-radius:50%`);
        for (const a of [0, 90]) P(g, 80, 90, T(0, -125, 0) + ` rotateY(${a}deg)`, 'background:radial-gradient(circle at 30% 30%,#f7a8bd 0 12%,transparent 13%),radial-gradient(circle at 68% 26%,#ffd1dc 0 12%,transparent 13%),radial-gradient(circle at 50% 50%,#f7a8bd 0 12%,transparent 13%),radial-gradient(ellipse at 50% 60%,#9fd88f 0 30%,transparent 31%),linear-gradient(transparent 78%,#b9e4d8 78%)');
        foot(x, z, 0, 75, 75, g);
    }
    const frame = (par, x, y, emo, c) => { P(par, 70, 84, T(x, y, 2), `background:${c};border:6px solid ${WOOD};border-radius:4px;display:grid;place-items:center;font-size:32px`).textContent = emo; };
    function lamp(x, z) {
        const g = G(S.cam, T(x, -WH, z)); cull(g, x, z, 50);
        P(g, 2, 110, T(0, 55, 0), 'background:#b98a5a');
        P(G(g, T(0, 128, 0)), 70, 40, 'rotateY(var(--s3yaw))', 'background:radial-gradient(ellipse at 50% 120%,#fff7c8 0 40%,transparent 41%),#ffe6a8;border-radius:40px 40px 6px 6px;box-shadow:0 18px 40px 10px #fff3b088');
    }
    function plant(x, z) {
        const g = G(S.cam, T(x, 0, z));
        for (const a of [0, 90]) P(g, 70, 110, T(0, -55, 0) + ` rotateY(${a}deg)`, 'background:radial-gradient(ellipse at 30% 30%,#9fd88f 0 22%,transparent 23%),radial-gradient(ellipse at 70% 25%,#86cc7a 0 24%,transparent 25%),radial-gradient(ellipse at 50% 50%,#9fd88f 0 26%,transparent 27%),linear-gradient(transparent 70%,#ffc9a3 70%)');
        foot(x, z, 0, 30, 30, g);
    }
    /* 🏷️ 이름표 (늘 나를 봐요) · 톡 = 그 진열대 앞으로 걸어가요 */
    function tag(fx, y, html, at) {
        const g = G(S.cam, T(at[0], y, at[1])), b = document.createElement('button'); cull(g, at[0], at[1], 80);
        b.type = 'button'; b.className = 's3tag'; b.innerHTML = html; g.appendChild(b);
        b.addEventListener('click', e => { e.stopPropagation(); if (S.dragEnd) return; goTo(fx); });
        return b;
    }
    /* 그 진열대 앞 (정면에서 180 떨어져 바라보기) */
    function goTo(fx) {
        const [x, z] = toW(fx.x, fx.z, fx.rot, 0, fx.front + 190);
        S.goal = { x, z }; S.face = Math.atan2(-(fx.x - x), -(fx.z - z)) * 180 / Math.PI;
    }

    /* ---------- 🛒 상품 놓기 ---------- */
    function card(slot, x, k, i) {
        const d = P(slot.par, CW, CH, T(slot.x, slot.y, slot.z) + ` ${slot.tf || ''} scale(${CS})`, '', 's3pd');
        d.innerHTML = `<div class="sh-look">${(window.shLookHtml ? shLookHtml(x) : '').replace(/ loading="lazy"/g, '')}</div>`;
        d.addEventListener('click', e => { e.stopPropagation(); if (S.dragEnd || !window.shOpenItem) return; shOpenItem(k, i); });
        return d;
    }
    function more(slot, k, n) {                                             // 📋 다 못 놓은 종류 = 모두 보기 판
        const d = P(slot.par, CW, CH, T(slot.x, slot.y, slot.z) + ` ${slot.tf || ''} scale(${CS})`, '', 's3pd s3more');
        d.innerHTML = `<b>📋</b><span>모두 보기</span><small>+${n}</small>`;
        d.addEventListener('click', e => { e.stopPropagation(); if (S.dragEnd || !window.shOpenKind) return; shOpenKind(k); });
    }
    /* ---------- 🏗 가게 짓기 ---------- */
    function build(host) {
        const el = document.createElement('div'); el.className = 's3view'; el.innerHTML = '<div class="s3cam"></div>'; host.appendChild(el);
        S.el = el; S.cam = el.firstChild; S.foot = []; S.cull = [];
        const cam = S.cam;
        /* 바닥 · 러그 · 천장 (바닥 톡 = 걸어가기) */
        const fl = P(cam, RW, RD, 'rotateX(90deg)', 'background:repeating-linear-gradient(90deg,#f6d3a8 0 58px,#efc797 58px 60px)', 's3floor');
        fl.dataset.fx = -RW / 2; fl.dataset.fz = -RD / 2;
        const rug = P(cam, 640, 420, T(0, -1, 60) + ' rotateX(90deg)', 'background:repeating-linear-gradient(0deg,#ffd6e2 0 20px,#fff 20px 40px),repeating-linear-gradient(90deg,#f7a8bd55 0 20px,transparent 20px 40px);background-blend-mode:multiply;border:10px solid #f7a8bd;border-radius:26px', 's3floor');
        rug.dataset.fx = -320; rug.dataset.fz = 60 - 210;
        P(cam, RW, RD, T(0, -WH, 0) + ' rotateX(-90deg)', 'background:#fff3f6');
        /* 벽 4면 (안쪽) */
        const wall = (x, z, rot, len) => { const g = G(cam, T(x, 0, z) + ` rotateY(${rot}deg)`); P(g, len, WH, T(0, -WH / 2, 0), `background:linear-gradient(#f9d0da 0 82%,${WOOD} 82% 84%,#fbe3e9 84%)`); P(g, len, 18, T(0, -9, 1), `background:${WOODD}`); return g; };
        const back = wall(0, -RD / 2, 0, RW), left = wall(-RW / 2, 0, 90, RD), right = wall(RW / 2, 0, -90, RD), front = wall(0, RD / 2, 180, RW);
        [[-560, '🌷', '#fff4f6'], [-470, '🐰', '#ffeef3'], [470, '🍒', '#fff4f6'], [560, '🌷', '#ffeef3']].forEach(([x, e, c]) => frame(back, x, -360, e, c));
        frame(left, 420, -330, '🐱', '#fff4f6'); frame(right, -420, -330, '🌸', '#ffeef3');
        /* 🚪 입구 문 (앞 벽 가운데 · 처음 서 있는 곳 뒤) */
        P(front, 170, 290, T(0, -145, 2), 'background:#f7a8bd;border:10px solid #fff;border-radius:85px 85px 4px 4px;box-shadow:inset 0 0 0 6px #e8577e;background-image:radial-gradient(circle at 80% 55%,#ffe38a 0 7px,transparent 8px),linear-gradient(#cfeef0 0 40%,transparent 40%)');
        P(cam, 200, 90, T(0, -1, RD / 2 - 50) + ' rotateX(90deg)', 'background:#e8577e;border-radius:14px;border:6px dashed #fff4f6');
        /* 진열대 (여러 방향) = 상품 수만큼 (빈 진열대가 없게 · 상품을 먼저 세어요) */
        bind(el); lay(++S.seq);
    }
    async function lay(seq) {
        const ph = window.UI && UI.phone && UI.phone();                     // 📱 폰 = 책상이 없어요 (책상소품은 안 놓아요 · shopscene.js shopCnOn 과 같게)
        const K = ['seal', 'piece', 'paper', 'tape', 'tk', 'memo', 'leaf', 'tool', 'gd'].concat(ph ? [] : ['desk'], window.shSeasonOn && shSeasonOn() ? ['season'] : []), L = {};
        await Promise.all(K.map(async k => { try { L[k] = window.shItems ? await shItems(k) : []; } catch (e) { console.warn('🧊 3D 가게 상품', k, e); L[k] = []; } }));
        if (!S.on || seq !== S.seq) return;
        const n = k => (L[k] || []).length, per = 28, units = (c, max) => Math.max(1, Math.min(max, Math.ceil(c / per)));
        const row = (c, max, w) => { const u = units(c, max); return Array.from({ length: u }, (_, i) => (i - (u - 1) / 2) * w); };   // 가운데부터 나란히
        /* 🧱 뒤 벽 = 📔 다이어리 + 📃 속지 · 왼쪽 벽 = ✂️ 문구 · 오른쪽 벽 = 🪑 책상소품 */
        const back = row(n('tool') + n('leaf'), 3, 370).map((x, i, a) => shelf(x, -RD / 2 + 45, 0, { w: 320, h: 330, d: 80, lv: 4, aw: i === (a.length - 1) >> 1 }));
        const gd = row(n('gd'), 2, 400).map(z => shelf(-RW / 2 + 40, z - 50, 90, { w: 320, h: 300, d: 70, lv: 4 }));
        const desk = n('desk') ? row(n('desk'), 2, 400).map((z, i) => shelf(RW / 2 - 40, z - 50, -90, { w: 320, h: 300, d: 70, lv: 4, back: '#fff4f6', aw: i === 0 })) : [];
        /* 🏝 가운데 섬 = 스티커 (상품이 있는 종류만 칸) · 🧻 곤돌라 = 떡메 · 🎀 탑 = 마테 · 🪜 사다리 = 메모지 */
        const stkK = ['seal', 'piece', 'paper', 'season'].filter(k => n(k));
        const isl = stkK.length ? island(0, 60, 0, { w: Math.max(300, 150 * stkK.length + 40), d: 240, bins: stkK }) : null;
        const tk = n('tk') ? gondola(-480, -170, 90, { w: 300, h: 240, lv: 4 }) : null;
        const tp = n('tape') ? tower(-450, 300, Math.ceil(n('tape') / 6)) : null;
        const mm = n('memo') ? ladder(470, 300, -35, Math.ceil(n('memo') / 4)) : null;
        roundTable(470, -170);
        /* 이름표 · 상품 */
        const ic = k => window.stkArt ? `<i class="s3ic">${stkArt(k) || ''}</i>` : '';
        const T2 = (k, nm) => `${ic(k)}<b>${nm}</b>`;
        const all = (U, f) => U.reduce((a, s) => a.concat(f(s)), []);
        const put = (k, slots) => { const it = L[k] || [], fit = it.length > slots.length ? slots.length - 1 : it.length; for (let i = 0; i < fit; i++) card(slots[i], it[i], k, i); if (it.length > slots.length) more(slots[slots.length - 1], k, it.length - fit); return fit; };
        const bs = all(back, u => u.sl), nt = Math.min(n('tool'), bs.length);   // 📔 → 📃 이어서 (다이어리 다음 칸부터 속지)
        put('tool', bs.slice(0, n('tool') > bs.length ? bs.length : nt)); put('leaf', bs.slice(nt));
        const uOf = i => back[Math.min(back.length - 1, Math.floor(i / per))];
        if (n('tool')) tag(uOf(0), -380, T2('tool', '다이어리'), toW(uOf(0).x, uOf(0).z, 0, 0, 60));
        if (n('leaf')) { const u = uOf(nt + (n('leaf') >> 1)); tag(u, -380, T2('leaf', '속지'), toW(u.x + (u === uOf(0) ? 80 : 0), u.z, 0, 0, 60)); }
        if (gd.length) { put('gd', all(gd, u => u.sl)); tag(gd[0], -350, T2('gd', '문구'), [gd[0].x + 60, (gd[0].z + gd[gd.length - 1].z) / 2]); }
        if (desk.length) { put('desk', all(desk, u => u.sl)); tag(desk[0], -350, T2('desk', '책상소품'), [desk[0].x - 60, (desk[0].z + desk[desk.length - 1].z) / 2]); }
        if (isl) { stkK.forEach((k, i) => put(k, isl.bins[i])); tag(isl, -250, T2('seal', '스티커'), [0, 60]); }
        if (tk) { put('tk', tk.sides[0].concat(tk.sides[1])); tag(tk, -290, T2('tk', '떡메모지'), [tk.x, tk.z]); }
        if (tp) { put('tape', tp.sl); tag(tp, -tp.h - 40, T2('tape', '마스킹테이프'), [tp.x, tp.z]); }
        if (mm) { put('memo', mm.sl); tag(mm, -mm.h - 30, T2('memo', '메모지'), [mm.x, mm.z]); }
        apply();
    }


    /* ---------- 🎥 눈높이 카메라 ---------- */
    function apply() {
        if (!S.cam) return;
        const P0 = Math.max(innerWidth * .5, innerHeight * .42);             // 화각 ≈ 90° (넓은 화면) · 세로 화면도 너무 좁지 않게
        S.el.style.perspective = P0 + 'px';
        S.cam.style.transform = `translateZ(${P0}px) rotateX(${-S.pitch}deg) rotateY(${-S.yaw}deg) ${T(-S.x, EYE, -S.z)}`;
        S.el.style.setProperty('--s3yaw', S.yaw + 'deg');
        const r = S.yaw * Math.PI / 180, fx = -Math.sin(r), fz = -Math.cos(r);
        for (const [g, x, z, rr] of S.cull) { const v = (x - S.x) * fx + (z - S.z) * fz < -rr - 30 ? 'hidden' : ''; if (g.style.visibility !== v) g.style.visibility = v; }
    }
    const modalUp = () => !!document.querySelector('.modal[style*="flex"], .modal[style*="block"]');
    function step(dt) {
        let ch = false;
        const k = S.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), t = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
        if ((f || t) && !modalUp()) {
            S.goal = null; S.face = null;
            if (t && !f) S.yaw -= t * 90 * dt; else { const r = S.yaw * Math.PI / 180; walk(S.x + (-Math.sin(r) * f + Math.cos(r) * t * .6) * 320 * dt, S.z + (-Math.cos(r) * f - Math.sin(r) * t * .6) * 320 * dt); }
            ch = true;
        } else if (S.goal) {
            const dx = S.goal.x - S.x, dz = S.goal.z - S.z, L = Math.hypot(dx, dz), sp = 380 * dt;
            if (L < 4) S.goal = null;
            else {
                const ox = S.x, oz = S.z; walk(S.x + dx / L * Math.min(sp, L), S.z + dz / L * Math.min(sp, L));
                if (ox === S.x && oz === S.z) S.goal = null;                  // 막혔어요 = 멈춰요
                if (S.face == null) turnTo(Math.atan2(-dx, -dz) * 180 / Math.PI, dt * 2.5);
            }
            ch = true;
        }
        if (S.face != null) { if (turnTo(S.face, dt * 3.5)) S.face = null; ch = true; }
        return ch;
    }
    function turnTo(a, k) { let d = ((a - S.yaw) % 360 + 540) % 360 - 180; if (Math.abs(d) < .5) { S.yaw = a; return true; } S.yaw += d * Math.min(1, k); return false; }
    function walk(nx, nz) {                                                 // 부딪히면 옆으로 미끄러져요
        if (!blocked(nx, nz)) { S.x = nx; S.z = nz; return; }
        if (!blocked(nx, S.z)) S.x = nx; else if (!blocked(S.x, nz)) S.z = nz;
    }
    function loop(t) {
        if (!S.on) return;
        const dt = Math.min(.05, (t - S.last) / 1000); S.last = t;
        if (step(dt)) apply();
        S.raf = requestAnimationFrame(loop);
    }
    /* 끌기 = 둘러보기 · 바닥 톡 = 걸어가기 · 휠 = 앞뒤 */
    function bind(el) {
        let dg = null;
        el.addEventListener('pointerdown', e => { if (e.button > 0) return; dg = { x: e.clientX, y: e.clientY, id: e.pointerId }; S.moved = 0; S.face = null; });
        addEventListener('pointermove', e => {
            if (!dg || e.pointerId !== dg.id) return;
            const dx = e.clientX - dg.x, dy = e.clientY - dg.y; S.moved += Math.abs(dx) + Math.abs(dy); dg.x = e.clientX; dg.y = e.clientY;
            if (S.moved > 8) { S.yaw += dx * .22; S.pitch = Math.max(-18, Math.min(32, S.pitch - dy * .15)); S.goal = null; apply(); }
        });
        const up = () => { if (!dg) return; dg = null; S.dragEnd = S.moved > 8; setTimeout(() => { S.dragEnd = false; }, 0); };   // 끌고 놓은 톡은 톡이 아니에요
        addEventListener('pointerup', up); addEventListener('pointercancel', up);
        el.addEventListener('click', e => {                                    // 🦶 바닥 톡 = 그곳으로 (바닥 판 안 자리 = offsetX · Y)
            if (S.dragEnd) return; const f = e.target.closest && e.target.closest('.s3floor'); if (!f) return;
            const gx = +f.dataset.fx + e.offsetX, gz = +f.dataset.fz + e.offsetY;
            S.goal = { x: Math.max(-RW / 2 + 60, Math.min(RW / 2 - 60, gx)), z: Math.max(-RD / 2 + 60, Math.min(RD / 2 - 60, gz)) }; S.face = null;
        });
        el.addEventListener('wheel', e => { e.preventDefault(); const r = S.yaw * Math.PI / 180, s = e.deltaY < 0 ? 40 : -40; S.goal = null; walk(S.x - Math.sin(r) * s, S.z - Math.cos(r) * s); apply(); }, { passive: false });
    }
    const keyOk = e => S.on && !modalUp() && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
    addEventListener('keydown', e => { if (!keyOk(e)) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { S.keys[k] = 1; e.preventDefault(); } });
    addEventListener('keyup', e => { S.keys[e.key.toLowerCase()] = 0; });
    addEventListener('resize', () => { if (S.on) apply(); });

    /* ---------- 열기 · 닫기 (js/shopscene.js 가 불러요) ---------- */
    function shop3dStart(host) {
        shop3dStop();
        Object.assign(S, { on: true, x: 0, z: RD / 2 - 120, yaw: 0, pitch: innerHeight > innerWidth ? 9 : 4, goal: null, face: null, keys: {}, moved: 0 });   // 🚪 입구에서 안쪽을 봐요
        build(host); apply();
        S.last = performance.now(); S.raf = requestAnimationFrame(loop);
    }
    function shop3dStop() {
        S.on = false; cancelAnimationFrame(S.raf);
        if (S.el) { S.el.remove(); S.el = null; S.cam = null; }
    }
    window.shop3dOn = on; window.shop3dStart = shop3dStart; window.shop3dStop = shop3dStop;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['shop3d'] = true;
