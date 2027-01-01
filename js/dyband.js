/* 말랑달콤 다이어리 - js/dyband.js
   🎗️ 밴드 = 진짜 고무줄 (도련 12-31 '고무줄이기 때문에 늘어나야' · 2027-01-01 '늘어나고 수축되고 · 흔들림은 아주 조금만') · 고리를 점 64개로 나눠 당김 · 휨 · 마찰을 계산해요
   쓰는 부품 : 없음
   - 가로로 두르기 = 셈은 늘 세로로 · 자리만 90도 돌려서 (hz) : 0번 끝 = 오른쪽 · 32번 끝 = 왼쪽 · 잡으면 책 네 면이 빛나고 → 닿은 면에 놓으면 그 면이 밴드를 잡아 줘요 → 남은 쪽을 맞은편 빛나는 면까지 끌어다 놓으면 채워져요 (저절로 안 채워요 · 도련 2027-01-01 '그래야 밴드 묶는 느낌이 나')
   - 자 = 노트 칸 (폭 244 · 높이 348) · 고리 0번 · 32번 = 두 끝 · 16번 = 장식 (앞쪽 띠) · 뒤쪽 띠 = 채우면 노트 뒤로 (안 보여요)
   - st : free 풀림 (꼬불꼬불) · hook 한쪽만 걸림 · worn 채움 · 움직일 때만 돌고 멈추면 쉬어요 */
(function () {
    const N = 64, HALF = N / 2, SEG = 500 / N, H = 1 / 960, K = .2 / (H * H), OVER = 8, WAVE = 5, GRIP = .2;
    const cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = i => (i % N + N) % N;
    window.bandMake = function (o) {                                              // o = { cv, k: 1칸 = 캔버스 몇 px, note: [x, y, w, h], room: [w, h], home: 풀린 밴드가 놓일 자리 [x, y], w: 띠 폭, col: 띠 색 ('' = 비치는 띠), tile, orn: { im, w, h, cx, cy }, on(이름) }
        const cv = o.cv, c = cv.getContext('2d'), P = [], B = { st: 'free', pin: -1, run: 0 };
        const REST = []; for (let i = 0; i < N; i++) { const e = Math.min(i, N - i), g = Math.min(e, Math.abs(i - HALF)), t = 2 * Math.PI * i / N; REST[i] = .035 + .235 * Math.exp(-g * g / 16) + (.075 * Math.cos(t * 5 + .6) + .055 * Math.cos(t * 3 + 2.1)) * cl(Math.abs(i - 16) / 6, .2, 1) * cl(g / 5, .2, 1); }   // 살짝만 물결 (도련 12-31 '살짝만 꼬불거리고')
        let held = -1, hx = 0, hy = 0, raf = 0, last = 0, still = 0, rot = 0, rv = 0, topX = 0, botX = 0, hint = 0, lift = 0, beat = 0, off = false, acc = 0, sg = 1, Q0 = null, outN = false, was0 = [0, 0];
        let hz = false, away = null, seg = SEG, hot = -1;
        const note = () => { const n = o.note; return hz ? [n[1], o.room[0] - n[0] - n[2], n[3], n[2]] : n; }, room = () => hz ? [o.room[1], o.room[0]] : o.room, out = (x, y) => hz ? [o.room[0] - y, x] : [x, y], inn = (x, y) => hz ? [y, o.room[0] - x] : [x, y];   // 셈 자리 ↔ 화면 자리
        function turn(to) { if (to === hz) return; const q = P.map(p => [...out(p.x, p.y), ...(hz ? [-p.vy, p.vx] : [p.vx, p.vy])]), h = out(hx, hy); hz = to; P.forEach((p, i) => { const a = q[i]; [p.x, p.y] = inn(a[0], a[1]); [p.vx, p.vy] = hz ? [a[3], -a[2]] : [a[2], a[3]]; }); [hx, hy] = inn(...h); }
        /* 처음 = 풀린 고리 */
        const lay = () => {                                                          // 제 모양 = 살짝 물결진 고리 하나 (한 번만 구해 둬요)
            const L = [];
            for (let i = 0; i < N; i++) { const t = 2 * Math.PI * i / N; L.push([34 * Math.sin(t), -105 * Math.cos(t)]); }
            for (let i = 0; i < N; i++) P[i] = { x: L[i][0], y: L[i][1], vx: 0, vy: 0, m: Math.abs(i - 16) < 3 ? 2.6 : 1, s: 1 };
            B.st = 'free'; for (let k = 0; k < 900; k++) step(true); let cx = 0, cy = 0; P.forEach(p => { cx += p.x / N; cy += p.y / N; }); Q0 = P.map(p => [p.x - cx, p.y - cy]);
        };
        B.place = () => { const [x, y] = o.home; hz = false; seg = SEG; lay(); sg = 1; B.st = 'free'; B.pin = -1; P.forEach((p, i) => { p.x = x + Q0[i][0]; p.y = y + Q0[i][1]; p.vx = p.vy = 0; p.s = 1; }); rot = tang(); wake(); };
        const tang = () => { const a = P[12], b = P[20]; return Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; };   // 앞 띠 = 0(위) → 32(아래)
        const ends = () => { const n = note(); return { 0: [topX, n[1] - OVER], [HALF]: [botX, n[1] + n[3] + OVER] }; };
        const fx = new Float64Array(N), fy = new Float64Array(N);
        function step(quiet) {
            fx.fill(0); fy.fill(0); { const g = B.st === 'free' ? SEG : Math.min(SEG, (note()[3] + 2 * OVER) * 2 / N / 1.45); seg += (g - seg) * (quiet ? 1 : .004); }   // 작은 책 · 가로 = 헐렁하지 않게
            for (let i = 0; i < N; i++) {                                          // 당김 (고무 = 늘어나면 세게 · 줄어들면 살짝만 버텨요) + 안쪽 마찰
                const j = wrap(i + 1), a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ex = d - seg, k = ex > 0 ? K * (1 + Math.min(.62, Math.max(0, ex / seg - .55)) * 2.2) : K * .5, ux = dx / d, uy = dy / d, rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy, f = Math.min(k * ex, K * 40) + 13 * rel;
                fx[i] += f * ux; fy[i] += f * uy; fx[j] -= f * ux; fy[j] -= f * uy;
                if (B.st === 'worn') { const rx = (b.vx - a.vx) * 40, ry = (b.vy - a.vy) * 40; fx[i] += rx; fy[i] += ry; fx[j] -= rx; fy[j] -= ry; }   // 노트에 닿아 있어서 떨림이 금방 가라앉아요
                a.s += (cl(d / seg, .5, 2.4) - a.s) * .12;
            }
            for (let i = 0; i < N; i++) {                                          // 휨 = 꼬불꼬불한 제 모양으로 돌아가려고 해요 (팽팽하면 당김이 이겨요)
                const p = P[wrap(i - 1)], q = P[i], r = P[wrap(i + 1)], ax = q.x - p.x, ay = q.y - p.y, bx = r.x - q.x, by = r.y - q.y;
                let e = Math.atan2(ax * by - ay * bx, ax * bx + ay * by) - REST[i] * sg; if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; e = cl(e, -1.6, 1.6);
                const kb = K * (quiet ? .055 : .02) * e * cl(1 - (q.s - 1) / .3, .04, 1), ux = -ay * kb, uy = ax * kb, wx = -by * kb, wy = bx * kb;   // 왼쪽 수직
                fx[wrap(i - 1)] -= ux; fy[wrap(i - 1)] -= uy; fx[wrap(i + 1)] -= wx; fy[wrap(i + 1)] -= wy; fx[i] += ux + wx; fy[i] += uy + wy;
            }
            if (Q0 && !quiet && B.st !== 'worn') {                                 // 제 모양으로 돌아가려는 힘 = 엉키지 않고 살랑거리다 고리로 펴져요
                let cx = 0, cy = 0, sn = 0, cs = 0; for (const p of P) { cx += p.x / N; cy += p.y / N; } P.forEach((p, i) => { const qx = Q0[i][0] * sg, qy = Q0[i][1], x = p.x - cx, y = p.y - cy; sn += qx * y - qy * x; cs += qx * x + qy * y; });
                const a = Math.atan2(sn, cs), z = seg / SEG, C = Math.cos(a) * z, D = Math.sin(a) * z; P.forEach((p, i) => { const qx = Q0[i][0] * sg, qy = Q0[i][1]; fx[i] += 1800 * p.m * (cx + qx * C - qy * D - p.x); fy[i] += 1800 * p.m * (cy + qx * D + qy * C - p.y); });
            }
            const E = B.st === 'free' ? null : ends(), fr = quiet ? 9 : 21, go = !quiet && held >= 0 && B.st === 'free' ? 1 - Math.exp(-H * 90) : 0, rx = go ? (hx - P[held].x) * go / H * .8 : 0, ry = go ? (hy - P[held].y) * go / H * .8 : 0, fz = Math.exp(-fr * H);   // 🤚 탁 늘고 줄며 아주 살짝만 출렁 (도련 2027-01-01 '흔들림 조금') · 21 = 지금 · 32 = 덜 흔들려요 · 110 = 물속처럼 느려요 · 16 아래 = 많이 흔들려요 · 풀린 고리를 들면 거의 그대로 손을 따라와요 (rx · ry = 손 빠르기)
            for (let i = 0; i < N; i++) {
                const p = P[i];
                if (i === held) { const k = 1 - Math.exp(-H * 90), nx = p.x + (hx - p.x) * k, ny = p.y + (hy - p.y) * k; p.vx = (nx - p.x) / H; p.vy = (ny - p.y) / H; p.x = nx; p.y = ny; continue; }
                const w = E && (B.st === 'worn' ? E[i] : i === B.pin ? E[i] : null);
                if (w) { const k = 1 - Math.exp(-H * 120), nx = p.x + (w[0] - p.x) * k, ny = p.y + (w[1] - p.y) * k; p.vx = 0; p.vy = 0; p.x = nx; p.y = ny; continue; }
                p.vx += fx[i] / p.m * H; p.vy += fy[i] / p.m * H;
                p.vx = rx + (p.vx - rx) * fz; p.vy = ry + (p.vy - ry) * fz; { const v = Math.hypot(p.vx, p.vy), g = v > 9000 ? 9000 / v : held < 0 && v > 1e-6 ? Math.max(0, 1 - 420 * H / v) : 1; p.vx *= g; p.vy *= g; }   /* 놓은 뒤 거의 다 오면 = 바로 멈춰요 (둥둥 뜨지 않게) */ p.x += p.vx * H; p.y += p.vy * H;
                if (quiet) continue; const R = room(), e = o.orn && i === 16 ? 66 : 16; if (p.x < e) { p.x = e; p.vx *= -.35; } else if (p.x > R[0] - e) { p.x = R[0] - e; p.vx *= -.35; } if (p.y < e) { p.y = e; p.vy *= -.35; } else if (p.y > R[1] - e) { p.y = R[1] - e; p.vy *= -.35; }
            }
            if (held >= 0 && outN && B.st !== 'free') {                            // 🔗 노트 밖으로 당기는 중 = 걸려 있는 쪽이 모서리를 따라 끌려와요 → 노트 끝에 닿아야 거기서 빠져요
                const n = note(); let slid = 0, all = 0;
                [0, HALF].forEach(a => {
                    if (a === held || (B.st === 'hook' && a !== B.pin)) return; all++;
                    const ax = a ? botX : topX, ay = a ? n[1] + n[3] : n[1], dx = P[held].x - ax, dy = Math.abs(P[held].y - ay), over = Math.abs(dx) - dy * GRIP; let x = ax;
                    if (over > 0 && (B.st === 'worn' || Math.hypot(dx, dy) > 235)) x += Math.sign(dx) * Math.min(over * 6 + 60, 420) * H;   // 비스듬히 당길수록 미끄러져요 (똑바로 위로만 = 안 미끄러져요)
                    if (a) botX = x; else topX = x; if (x < n[0] - 4 || x > n[0] + n[2] + 4) slid++;
                });
                if (all && slid === all) { sg = P[held].x < n[0] + n[2] / 2 ? 1 : -1; B.st = 'free'; B.pin = -1; outN = false; loose = true; if (o.on) o.on('off'); }
            }
            if (B.st === 'worn' && held < 0) { const m = (topX + botX) / 2; topX += (m - topX) * H * 7; botX += (m - botX) * H * 7; }   // 비스듬히 채워도 반듯하게 자리 잡아요
            let e = tang() - rot; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; rv += (e * 480 - rv * 15) * H; rot += rv * H;   // 장식 = 띠를 따라오며 아주 살짝만 까딱
        }
        const wake = () => { still = 0; if (!raf && !off) { last = 0; raf = requestAnimationFrame(tick); } };
        function tick(t) {
            raf = 0; const dt = last ? Math.min(.034, (t - last) / 1000) : 1 / 60; last = t; if (away) { let cx = 0, cy = 0; P.forEach(p => { cx += p.x / N; cy += p.y / N; }); const k = 1 - Math.exp(-dt * 7), dx = (away[0] - cx) * k, dy = (away[1] - cy) * k; P.forEach(p => { p.x += dx; p.y += dy; }); if (Math.hypot(away[0] - cx, away[1] - cy) < 4) away = null; } acc += dt; let n = 0; while (acc >= H && n < 40) { step(); acc -= H; n++; } if (n >= 40) acc = 0;
            hot = sideNear(); hint += ((held >= 0 && B.st !== 'worn' && held !== B.pin ? 1 : 0) - hint) * .2; beat += dt; lift += ((held >= 0 ? 1 : 0) - lift) * .2;
            let v = 0; for (const p of P) v = Math.max(v, Math.hypot(p.vx, p.vy)); draw();
            still = held < 0 && !away && v < 5 && Math.abs(rv) < .03 && Math.abs(topX - botX) < .3 && hint < .02 ? still + 1 : 0; if (still < 12) raf = requestAnimationFrame(tick); else { P.forEach(p => { p.vx = p.vy = 0; }); if (o.on) o.on('rest', B.st); }
        }
        /* 걸 수 있는 면 : 밴드가 책에 닿았을 때 손에서 가장 가까운 면 (화면 자리로 재요) → 위 · 아래 = 세로로 · 왼쪽 · 오른쪽 = 가로로 둘러요 */
        const SIDES = [[0, 0], [0, HALF], [1, HALF], [1, 0]];                     // 위 · 아래 · 왼쪽 · 오른쪽 = [가로인지, 걸리는 끝 번호]
        let loose = false;                                                       // 방금 풀어서 아직 잡고 있는 밴드 = 손이 책 안으로 들어와야 다시 걸려요
        const across = () => SIDES.findIndex(q => !!q[0] === hz && q[1] !== B.pin);   // 걸린 면의 맞은편
        const within = (x, y) => { const n = o.note; return x > n[0] && x < n[0] + n[2] && y > n[1] && y < n[1] + n[3]; };
        function sideNear() {
            if (held < 0 || B.st === 'worn') return -1;
            if (B.st === 'hook') { const m = note(), k = (hy - m[1]) / m[3]; return held !== B.pin && hx > m[0] - 50 && hx < m[0] + m[2] + 50 && (B.pin ? k < .2 : k > .8) ? across() : -1; }   // 맞은편 가까이 왔나
            const n = o.note, [x, y] = out(hx, hy), r = n[0] + n[2], b = n[1] + n[3], at = (x, y, m) => x > n[0] - m && x < r + m && y > n[1] - m && y < b + m;
            if (loose ? !at(x, y, 0) : !at(x, y, 40) && !P.some(p => within(...out(p.x, p.y)))) return -1;
            const sx = x < n[0] ? n[0] - x : x > r ? x - r : 0, sy = y < n[1] ? n[1] - y : y > b ? y - b : 0, D = [Math.hypot(sx, y - n[1]), Math.hypot(sx, b - y), Math.hypot(sy, x - n[0]), Math.hypot(sy, r - x)]; return D.indexOf(Math.min(...D));
        }
        const inX = x => { const n = note(); return cl(x, n[0] + 34, n[0] + n[2] - 24); };
        /* 끝 번호 바꾸기 : 위에 거는 끝 = 늘 0번 (앞 띠가 노트 앞으로 · 고리를 뒤집어요) */
        function swapEnds() { const Q = P.map(p => Object.assign({}, p)); for (let i = 0; i < N; i++) { const s = Q[wrap(HALF - i)]; Object.assign(P[i], { x: s.x, y: s.y, vx: s.vx, vy: s.vy, s: s.s }); } sg = -sg; }
        const hit = (x, y) => {                                                    // 무엇을 잡았나 → 점 번호 · -1
            const g = o.orn; if (g) { const a = P[16], dx = x - a.x, dy = y - a.y; if (Math.hypot(dx, dy) < Math.min(g.w, g.h) * .5) return { i: B.st === 'hook' ? wrap(B.pin + HALF) : 16 }; }
            let bi = -1, bd = 34; for (let i = 0; i < N; i++) { if (B.st === 'worn' && i > HALF) break; const d = Math.hypot(P[i].x - x, P[i].y - y); if (d < bd) { bd = d; bi = i; } } if (bi < 0) return null;
            if (B.st === 'hook') { const d = Math.min(Math.abs(bi - B.pin), N - Math.abs(bi - B.pin)), e = P[wrap(B.pin + HALF)]; return { i: d < 5 && Math.hypot(P[B.pin].x - x, P[B.pin].y - y) < 26 && Math.hypot(e.x - x, e.y - y) > 30 ? B.pin : wrap(B.pin + HALF) }; }   // 걸린 끝을 꼭 집었을 때만 = 빼기 · 그 밖 = 남은 쪽
            if (B.st === 'worn') return { i: bi < 9 ? 0 : bi > HALF - 9 ? HALF : bi };
            const d0 = Math.min(bi, N - bi), d1 = Math.abs(bi - HALF); return { i: d0 <= d1 ? 0 : HALF };
        };
        B.down = (x, y) => {
            [x, y] = inn(x, y); const q = hit(x, y); if (!q) return false; held = q.i; loose = false; away = null; hx = P[held].x; hy = P[held].y; outN = false; was0 = [topX, botX];
            if (o.on) o.on('grab'); wake(); return true;
        };
        B.move = (x, y) => {
            if (held < 0) return; [x, y] = inn(x, y); const n = note(), R = room();
            if (B.st === 'free') { x = cl(x, 16, R[0] - 16); y = cl(y, 16, R[1] - 16); }
            else { const r = n[0] + n[2], far = (d, m) => d * Math.max(1, 130 / Math.max(6, m - 6)); if (x > r) x = r + far(x - r, R[0] - r); else if (x < n[0]) x = n[0] - far(n[0] - x, n[0]); }   // 📱 노트 옆이 좁은 화면 = 조금만 당겨도 멀리 당긴 것처럼 (화면 끝까지 = 늘 빠질 만큼)
            hx = x; hy = y;
            if (B.st === 'hook' && held !== B.pin) { outN = x < n[0] || x > n[0] + n[2]; const e = ends()[B.pin], dx = x - e[0], dy = y - e[1], d = Math.hypot(dx, dy), mx = n[3] * 1.42; if (d > mx) { const d2 = mx + (d - mx) * .12; hx = e[0] + dx / d * d2; hy = e[1] + dy / d * d2; } }   // 고무줄이 늘어날 수 있는 만큼
            else if (B.st !== 'free') {                                             // 🔒 노트 안 = 절대 안 빠져요 · 밖으로 당기면 = 걸려 있는 쪽이 노트 끝까지 끌려와야 빠져요 (step · 도련 12-31)
                const side = x < n[0] || x > n[0] + n[2], end = held === 0 || held === HALF; outN = side || (held === 0 && y < n[1]) || (held === HALF && y > n[1] + n[3]);
                if (held === B.pin) { if (side || y < n[1] - 24 || y > n[1] + n[3] + 24) { B.st = 'free'; B.pin = -1; outN = false; loose = true; if (o.on) o.on('off'); } else { hx = inX(x); hy = held ? n[1] + n[3] + OVER : n[1] - OVER; } }   // 걸린 끝을 밖으로 빼면 빠져요
                else if (end && !outN) { hx = inX(x); hy = held ? n[1] + n[3] + OVER : n[1] - OVER; }   // 안에서 끌기 = 모서리를 따라 기울기만 해요
                else if (end) { const ax = held ? topX : botX, ay = held ? n[1] : n[1] + n[3], dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy) || 1, mx = n[3] * 1.4; if (d > mx) { const e = mx + (d - mx) * .12; hx = ax + dx / d * e; hy = ay + dy / d * e; } }   // 고무줄이 늘어날 수 있는 만큼
                else { const cx = topX + (botX - topX) * held / HALF, dx = x - cx; if (!outN) hx = cx + dx / (1 + Math.abs(dx) / 90); hy = cl(y, n[1] + 30, n[1] + n[3] - 30); }   // 가운데 = 옆으로 당겼다 튕기기
            }
            wake();
        };
        B.up = () => {
            if (held < 0) return; const e = sideNear(), was = B.st;
            if (e >= 0 && was === 'hook') { topX = B.pin ? inX(hx) : topX; botX = B.pin ? botX : inX(hx); B.st = 'worn'; B.pin = -1; if (o.on) o.on('worn'); }
            else if (e >= 0) { const [h, i] = SIDES[e]; turn(!!h); if (held === HALF - i) swapEnds(); B.st = 'hook'; B.pin = i; topX = botX = inX(hx); if (o.on) o.on('hook'); }   // 면이 잡아 줘요
            else if (was === 'hook') { if (held === B.pin) { if (held) botX = hx; else topX = hx; } else { if (o.on) o.on('back'); } }
            else if (was === 'worn') { if (outN) { const m = held === 0 ? botX : held === HALF ? topX : (topX + botX) / 2; topX = botX = inX(m); } else { topX = was0[0]; botX = was0[1]; } if (o.on) o.on('twang'); }
            else { if (loose && P.some(p => within(...out(p.x, p.y)))) away = inn(...o.home); if (o.on) o.on('drop'); }   // 풀어서 놓았는데 책 위에 걸쳐 있으면 = 옆으로 비켜요 (표지를 넘길 때 안 걸리게)
            held = -1; outN = false; wake();
        };
        B.pts = P; B.at = () => { const n = note(), v = +(((topX + botX) / 2 - n[0]) / n[2]).toFixed(3); return hz ? { ky: v } : { kx: v }; };   // 두른 자리 = 책 안 비율 (세로 = kx · 가로 = ky)
        B.see = i => out(P[i].x, P[i].y); B.stop = () => { cancelAnimationFrame(raf); raf = 0; off = true; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); };
        B.wear = (x, y) => { hz = y != null; if (!Q0) lay(); const n = note(); seg = Math.min(SEG, (n[3] + 2 * OVER) * 2 / N / 1.45); topX = botX = inX(hz ? y : x); for (let i = 0; i < N; i++) { const h = i <= HALF ? i / HALF : (N - i) / HALF; P[i] = Object.assign(P[i] || { m: Math.abs(i - 16) < 3 ? 2.6 : 1 }, { x: topX, y: n[1] - OVER + h * (n[3] + 2 * OVER), vx: 0, vy: 0, s: 1.45 }); } B.st = 'worn'; rot = 0; wake(); };
        /* 그리기 */
        function side(i0, i1) {                                                    // 띠 한 가닥 → 왼쪽 · 오른쪽 가장자리 · 무늬 자리
            const L = [], M = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s }), ref = (e, k) => { const a = P[wrap(e)], b = P[wrap(e + k)], g = P[wrap(e - k)]; return M(g, { x: 2 * a.x - b.x, y: 2 * a.y - b.y }, B.st === 'worn' ? 1 : cl((a.s - 1.04) / .16, 0, 1)); };
            const pt = i => i < i0 ? ref(i0, 1) : i > i1 ? ref(i1, -1) : P[wrap(i)];   // 팽팽한 끝 = 반듯하게 접힌 끝
            for (let i = i0; i < i1; i++) for (let k = 0; k < 3; k++) {
                const t = k / 3, a = pt(i - 1), b = pt(i), d = pt(i + 1), e = pt(i + 2), q = (p0, p1, p2, p3) => .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
                L.push([q(a.x, b.x, d.x, e.x), q(a.y, b.y, d.y, e.y), i + t, b.s + (d.s - b.s) * t]);
            }
            { const b = pt(i1); L.push([b.x, b.y, i1, b.s]); }
            const e0 = pt(i0 - 1), e1 = pt(i1 + 1);
            return L.map((p, n) => {
                const a = n ? L[n - 1] : [p[0] + (e0.x - p[0]) / 3, p[1] + (e0.y - p[1]) / 3], b = n < L.length - 1 ? L[n + 1] : [p[0] + (e1.x - p[0]) / 3, p[1] + (e1.y - p[1]) / 3], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, s = p[3], slack = cl(1 - (s - 1) / .18, 0, 1), fl = .25 + .75 * cl((Math.abs(wrap(p[2]) - 16) - 4) / 7, 0, 1);
                const tw = slack * fl * (.5 - .5 * Math.cos(2 * Math.PI * WAVE * 2 * p[2] / N + .8)), w = o.w / Math.sqrt(cl(s, 1, 2)) * (1 - .3 * slack * fl - .3 * tw) / 2 * 1.19;   // 풀리면 띠가 살짝 틀어져 가늘어 보여요
                return { x: p[0], y: p[1], lx: p[0] - dy / d * w, ly: p[1] + dx / d * w, rx: p[0] + dy / d * w, ry: p[1] - dx / d * w, u: p[2], tw };
            });
        }
        const path = Q => { c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(p.lx, p.ly) : c.moveTo(p.lx, p.ly)); for (let i = Q.length - 1; i >= 0; i--) c.lineTo(Q[i].rx, Q[i].ry); c.closePath(); };
        function tri(c, im, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
            const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, g = (x, y) => { const d = Math.hypot(x - mx, y - my) || 1; return [x + (x - mx) / d * .5, y + (y - my) / d * .5]; }, D = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0); if (Math.abs(D) < 1e-6) return;
            const a = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / D, b = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / D, cc = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / D, d = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / D;
            c.save(); c.beginPath(); c.moveTo(...g(x0, y0)); c.lineTo(...g(x1, y1)); c.lineTo(...g(x2, y2)); c.clip(); c.transform(a, b, cc, d, x0 - a * u0 - cc * v0, y0 - b * u0 - d * v0); c.drawImage(im, 0, 0); c.restore();
        }
        function skin(c, Q, im) {                                                  // 무늬 입히기
            const iw = im.width, ih = im.height, T = N / 8;
            for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], v0 = (((a.u % T) + T) % T) / T * ih, v1 = v0 + (b.u - a.u) / T * ih; tri(c, im, a.lx, a.ly, a.rx, a.ry, b.lx, b.ly, 0, v0, iw, v0, 0, v1); tri(c, im, b.rx, b.ry, a.rx, a.ry, b.lx, b.ly, iw, v1, iw, v0, 0, v1); }
        }
        function strand(i0, i1, z) {
            const Q = side(i0, i1), im = o.tile, S = o.k, sh = () => { c.shadowColor = 'rgba(96,60,84,.26)'; c.shadowBlur = (4 + 7 * z) * S; c.shadowOffsetY = (2 + 6 * z) * S; c.shadowOffsetX = (.6 + 2 * z) * S; };
            if (!o.col) {                                                          // 레이스 · 뜨개처럼 비치는 띠 = 따로 그려서 그림자와 함께 얹어요
                let a = 1e9, b = 1e9, x = -1e9, y = -1e9; Q.forEach(p => { a = Math.min(a, p.lx, p.rx); x = Math.max(x, p.lx, p.rx); b = Math.min(b, p.ly, p.ry); y = Math.max(y, p.ly, p.ry); }); a = Math.floor((a - 4) * S); b = Math.floor((b - 4) * S); const w = Math.min(4096, Math.ceil((x + 4) * S - a)), h = Math.min(4096, Math.ceil((y + 4) * S - b));
                const V = B._v || (B._v = document.createElement('canvas')); if (V.width < w || V.height < h) { V.width = Math.max(V.width, w); V.height = Math.max(V.height, h); } const g = V.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, V.width, V.height); g.setTransform(S, 0, 0, S, -a, -b); skin(g, Q, im);
                c.save(); if (hz) c.setTransform(0, 1, -1, 0, o.room[0] * S, 0); else c.setTransform(1, 0, 0, 1, 0, 0); sh(); c.drawImage(V, 0, 0, w, h, a, b, w, h); c.restore(); return;
            }
            c.save(); c.shadowColor = 'rgba(96,60,84,.26)'; c.shadowBlur = (4 + 7 * z) * S; c.shadowOffsetY = (2 + 6 * z) * S; c.shadowOffsetX = (.6 + 2 * z) * S; c.fillStyle = o.col; path(Q); c.fill(); c.restore();
            skin(c, Q, im);
            for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1]; if (a.tw < .3) continue; c.fillStyle = `rgba(255,255,255,${((a.tw - .3) * .3).toFixed(3)})`; c.beginPath(); c.moveTo(a.lx, a.ly); c.lineTo(b.lx, b.ly); c.lineTo(b.rx, b.ry); c.lineTo(a.rx, a.ry); c.fill(); }   // 틀어진 곳 = 빛만 (어둡게 안 해요)
        }
        function draw() {
            const S = o.k; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(S, 0, 0, S, 0, 0);
            if (hint > .02) {                                                      // ✨ 잡고 있는 동안 = 네 면이 깜박 (한쪽이 걸렸으면 맞은편만) · 닿은 면 = 초록 (키링 동그라미와 같은 색 · css .act-gl)
                const n = o.note, r = n[0] + n[2], b = n[1] + n[3], L = [[n[0] + 16, n[1], r - 16, n[1]], [n[0] + 16, b, r - 16, b], [n[0], n[1] + 16, n[0], b - 16], [r, n[1] + 16, r, b - 16]], g = .3 + .7 * (.5 - .5 * Math.cos(beat * Math.PI / .9 * 2));
                c.save(); c.lineCap = 'round'; L.forEach((l, i) => { if (B.st === 'hook' && i !== across()) return; const m = i === hot, ln = (w, col, bl) => { c.lineWidth = w; c.strokeStyle = col; c.shadowColor = m ? '#6fd8a5' : '#ff8fb4'; c.shadowBlur = bl * S; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); }; c.globalAlpha = hint * (m ? 1 : g); ln(11, m ? '#8fe3b9' : '#ffb3cb', 12); ln(6, '#ffffff', 0); ln(3, m ? '#3fbf86' : '#ff6f9f', 0); }); c.restore();
            }
            if (hz) c.setTransform(0, S, -S, 0, o.room[0] * S, 0);
            const z = lift;
            if (B.st !== 'worn') strand(HALF, N, z * .5);
            strand(0, HALF, B.st === 'worn' ? 0 : z);
            const g = o.orn, a = P[16]; if (!g) return; 
            c.save(); c.translate(a.x, a.y); c.rotate(hz ? rot - Math.PI / 2 : rot);   /* 장식은 늘 바로 서요 */ c.shadowColor = 'rgba(96,60,84,.24)'; c.shadowBlur = (4 + 8 * z) * S; c.shadowOffsetY = (2 + 6 * z) * S; c.drawImage(g.im, -g.cx, -g.cy, g.w, g.h); c.restore();
        }
        return B;
    };
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyband'] = true;
