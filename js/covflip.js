/* 📓 노트 표지 넘기기 = 하드커버 · 소프트커버 2가지 (도련 2027-01-01 '겉재질은 느낌일뿐이고 휘어지는건 안에 재질이 두껍냐 얇냐에 따라' · 시안 180)
   - 노트 상품 속성 '표지종류' (🧁 상품공방 📖 넘기는 방식) : 하드커버 (속이 두꺼운 판 · 통째로) · 소프트커버 (속이 얇은 종이 · 낭창하게 휘어요) · 겉 '재질' = 닿는 소리만 (SND)
   - 움직임 = 표지를 옆에서 본 한 줄 (22마디) 의 힘 : 무게 · 공기 · 휘는 힘 · 손 → 놓으면 손이 조금 더 데려다주고 나머지는 스스로 떨어져요 (바닥에 닿으면 조금 튕겨요)
   - 그림 = 진짜 표지 · 왼쪽 쪽 그대로 (붙인 스티커까지) : 휘는 표지는 세로로 잘라 이어 붙이고 · 판은 통째로 하나
   - 쓰는 곳 = 📔 다이어리모드 (js/page.js coverHinge · coverSwing) · 🏪 가게 펼쳐보기 (js/book.js start) · 🗂️ 바인더는 예전 그대로
   coverFlip(o) : o = { kind [종류, 재질], host 붙일 곳, z, x · y 표지 왼쪽 위 (host px), w · h 표지 크기, pw 펼친 왼쪽 쪽 폭, fold 접히는 자리 (책등 폭), front · back 그림 요소, fx · fy · fw · fh 앞 그림 자리 (host px), bx · by · bw · bh 뒤 그림 자리, edge 옆면 색, r 모서리 px, on(p) 넘긴 만큼 0 ~ 1 }
     → { set(p) 손이 끄는 만큼, fly(열기, 끝) 놓기, at(0|1) 바로 그 모습, kill() } */
(() => {
    const KIND = { 하드커버: { s: 2, w: 78, b: 20, air: .7, th: 3.2, gl: .04 }, 소프트커버: { s: 58, w: 34, b: 14, air: 1.9, th: 1.4, gl: .13 } };
    const SND = { 매끈한종이: [.03, 620, .42], 종이: [.03, 620, .42], 매끈한인조가죽: [.036, 500, .36], 가죽: [.04, 440, .34] }, CLOTH = [.05, 300, .3];   // 🔊 닿는 소리 [길이, 높이, 크기] = 겉 재질 (그 밖 = 천 · 린넨 · 코듀로이 · 뜨개)
    const L = 300, N = 22, SG = L / N, DT = 1 / 240, cl = (v, a, b) => v < a ? a : v > b ? b : v;
    const CVT = {}, build = () => { Object.keys(CVT).forEach(k => delete CVT[k]); ['날짜형노트', '페이지노트'].forEach(K => (window.prodList ? prodList(K) : []).forEach(x => { const P = x.P || {}; CVT[x.id] = [KIND[P.표지종류] ? P.표지종류 : '하드커버', String(P.재질 || '종이')]; })); };
    build(); if (window.prodHook) prodHook(build);
    window.dyCvt = id => CVT[id] || ['하드커버', '종이'];                      // 상품 id → [표지 종류, 겉 재질]
    function thud(K, v) {                                                    // 🔊 닿는 소리 (소리 끔 = 조용히)
        try { if (!(window.sndOn && sndOn()) || !window.sndCtx) return; const a = sndCtx(); if (!a) return; const [d, f, g0] = K, n = Math.ceil(a.sampleRate * d * 3), b = a.createBuffer(1, n, a.sampleRate), y = b.getChannelData(0); for (let i = 0; i < n; i++) y[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * d));
            const s = a.createBufferSource(), g = a.createGain(), l = a.createBiquadFilter(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; g.gain.value = g0 * .6 * cl(v / 900, .15, 1); s.connect(l); l.connect(g); g.connect(window.sndOut && sndOut() || a.destination); s.start(); } catch (e) {}
    }
    window.coverFlip = o => {
        const K = KIND[o.kind[0]] || KIND.하드커버, snd = SND[o.kind[1].replace(/ /g, '')] || CLOTH, S = 1 - K.s / 100, kb = .012 + .95 * Math.pow(S, 2.1), rig = Math.pow(cl((S - .64) / .34, 0, 1), 1.5) * .9, lift = .3 + .68 * Math.pow(S, .75), G = 1500 + 52 * K.w, bo = K.b / 100, wk = Math.min(.5, kb * 1.6);
        const board = K.s < 20, M = board ? 1 : 14, wF = o.w - o.fold, wB = o.pw, P = []; let hand = null, open = false, open0 = false, fly = null, raf = 0, last = 0, acc = 0, dead = false, hit = true, want = null;
        /* ── 그림 ── */
        const box = document.createElement('div'); box.className = 'cvf'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${o.x}px;top:${o.y}px;height:${o.h}px;z-index:${o.z}`;
        const clone = (src, l, t, w, h) => { const c = src.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); const A = src.querySelectorAll('canvas'); c.querySelectorAll('canvas').forEach((n, i) => { try { n.getContext('2d').drawImage(A[i], 0, 0); } catch (e) {} }); c.classList.add('cvf-in'); Object.assign(c.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto', margin: 0, transform: 'none', clipPath: 'none', visibility: '', display: getComputedStyle(src).display }); return c; };
        const sh = document.createElement('i'); sh.className = 'cvf-sh'; box.appendChild(sh);
        const F = [], B = [], mk = (cls, w, css) => { const s = document.createElement('div'); s.className = 'cvf-s ' + cls; s.style.cssText = `width:${w}px;` + css; box.appendChild(s); return s; };
        for (let i = 0; i < M; i++) {
            const a = wF / M, b = wB / M, end = i === M - 1, ov = end ? 0 : .7;
            const f = mk('f', a + ov, `left:0;clip-path:inset(-90px ${end ? -90 : 0}px -90px 0)`), q = mk('b', b + ov, `left:${-(b + ov)}px;clip-path:inset(-90px 0 -90px ${end ? -90 : 0}px)`);
            f.appendChild(clone(o.front, o.fx - o.x - o.fold - i * a, o.fy - o.y, o.fw, o.fh)); q.appendChild(clone(o.back, o.bx - o.x + (i + 1) * b + ov, o.by - o.y, o.bw, o.bh));
            for (const [s, r] of [[f, `0 ${o.r}px ${o.r}px 0`], [q, `${o.r}px 0 0 ${o.r}px`]]) s._o = ['cvf-d', 'cvf-d r', 'cvf-l', 'cvf-l r'].map(n => { const d = document.createElement('i'); d.className = n + (board ? ' all' : ''); if (end) d.style.borderRadius = r; s.appendChild(d); return d; });   // 그늘 = 왼쪽 끝 값 · 오른쪽 끝 값 (이어진 조각끼리 매끈하게) · 빛
            F.push(f); B.push(q);
        }
        const eg = mk('e', K.th, `left:0;top:${o.r * .5}px;height:${o.h - o.r}px;background:${o.edge}`);
        let sp = null; if (o.fold) { sp = mk('p', o.fold, `left:${-o.fold}px;transform-origin:0 50%;clip-path:inset(-60px 0 -60px -60px)`); sp.appendChild(clone(o.front, o.fx - o.x, o.fy - o.y, o.fw, o.fh)); }
        o.host.appendChild(box);
        const pose = p => { for (let j = 0; j <= N; j++) { const x = (p ? -1 : 1) * j * SG; P[j] = { x, z: 0, ox: x, oz: 0 }; } };
        function draw() {
            const J = [], sF = wF / L, sB = wB / L, X = [0], Z = [0], T = [];           // 마디 → 조각 (휘는 표지 14 · 판 1)
            if (board) T.push(Math.atan2(P[N].z, P[N].x)); else for (let i = 0; i < M; i++) { const g = v => { const q = v / M * N, j = Math.min(N - 1, q | 0), f = q - j; return [P[j].x + (P[j + 1].x - P[j].x) * f, P[j].z + (P[j + 1].z - P[j].z) * f]; }, a = g(i), b = g(i + 1); T.push(Math.atan2(b[1] - a[1], b[0] - a[0])); }
            for (let i = 0; i < M; i++) { const t = T[i], l = (Math.cos(t) >= 0 ? sF : sB) * L / M; X.push(X[i] + Math.cos(t) * l); Z.push(Math.max(0, Z[i] + Math.sin(t) * l)); }
            const tip = P[N].x / L, p = cl((1 - tip) / 2, 0, 1), q = cl((p - .5) * 2, 0, 1), h = o.fold * (1 - q * q * (3 - 2 * q));   // 📓 접는 축 : 반까지 책등 옆 → 다 열리면 책 가운데
            box.style.transform = `translateX(${h.toFixed(2)}px)`; if (sp) { sp.style.transform = `scaleX(${(h / o.fold).toFixed(4)})`; sp.style.left = -h + 'px'; }
            let hi = 0, x0 = 0, x1 = 0; const E = X.map((_, i) => board ? T[0] : (T[Math.max(0, i - 1)] + T[Math.min(M - 1, i)]) / 2), ltOf = t => { const s = Math.sin(t), v = Math.cos(t) >= 0 ? s : -s; return Math.abs(s) < .01 ? 0 : cl(cl(v * .07, 0, .07) + K.gl * Math.exp(-(((v - .42) / .16) ** 2)) + K.gl * .5 * Math.exp(-(((v + .5) / .12) ** 2)), 0, .3); }, dkOf = t => { const s = Math.sin(t); return s * s * (Math.cos(t) >= 0 ? .10 : .055) + (Math.cos(t) >= 0 ? (s < 0 ? -s * .03 : 0) : s > 0 ? s * .03 : 0); };
            for (let i = 0; i < M; i++) {
                const t = T[i], c = Math.cos(t), s = Math.sin(t), a = t * 180 / Math.PI, up = c >= 0, on = up ? F[i] : B[i], off = up ? B[i] : F[i], z = 5 + Math.round((Z[i] + Z[i + 1]) / 2) * 20 + i;
                off.style.visibility = 'hidden'; on.style.visibility = ''; on.style.zIndex = z; on.style.transform = `translate3d(${X[i].toFixed(2)}px,0,${Z[i].toFixed(2)}px) rotateY(${(up ? -a : 180 - a).toFixed(2)}deg)`;
                const el = E[up ? i : i + 1], er = E[up ? i + 1 : i];              // 그늘 · 빛 (연하게)
                [[0, dkOf(el)], [1, board ? 0 : dkOf(er)], [2, ltOf(el)], [3, board ? 0 : ltOf(er)]].forEach(([n, v]) => { on._o[n].style.opacity = v.toFixed(3); }); hi = Math.max(hi, Z[i + 1]); x0 = Math.min(x0, X[i + 1]); x1 = Math.max(x1, X[i + 1]);
            }
            { const t = T[M - 1], s = Math.sin(t); eg.style.visibility = s > .04 ? '' : 'hidden'; eg.style.zIndex = 4 + Math.round(Z[M]) * 20 + M; eg.style.transform = `translate3d(${X[M].toFixed(2)}px,0,${Z[M].toFixed(2)}px) rotateY(${(90 - t * 180 / Math.PI).toFixed(2)}deg)`; }
            const d = hi * .16; sh.style.transform = `translate(${(x0 + d * .4).toFixed(1)}px,${(hi * .05).toFixed(1)}px) scaleX(${((x1 - x0 + d) / 100).toFixed(4)})`; sh.style.opacity = (hi < 1 ? 0 : cl(.05 + hi / wF * .3, 0, .15)).toFixed(3);
            if (o.on) o.on(p);
        }
        /* ── 힘 ── */
        function sub(end) {
            const damp = Math.exp(-(.5 + K.air) * DT * 1.1), sg = open0 ? -1 : 1, bad = (a, b, c) => hand && ((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) * sg < 0;
            for (let j = 1; j <= N; j++) { const p = P[j], vx = (p.x - p.ox) * damp, vz = (p.z - p.oz) * damp; p.ox = p.x; p.oz = p.z; p.x += vx; p.z += vz - G * DT * DT; if (!hand) p.x += ((open ? -1 : 1) * j * SG - p.x) * DT * DT * 90; }
            for (let it = 0; it < 10; it++) {
                if (hand) { const a = hand.s / SG, j = Math.min(N - 1, a | 0), f = a - j, p = P[j], q = P[j + 1], dx = hand.x - (p.x * (1 - f) + q.x * f), dz = hand.z - (p.z * (1 - f) + q.z * f), w = (1 - f) ** 2 + f * f, h = .55; for (let v = 1; v < 4; v++) { const a = P[j - v], b = P[j + 1 + v], k = .32 * kb * (1 - v / 4); if (a && j - v > 0) { a.x += dx * k; a.z += dz * k; } if (b) { b.x += dx * k; b.z += dz * k; } } p.x += dx * (1 - f) / w * h; p.z += dz * (1 - f) / w * h; q.x += dx * f / w * h; q.z += dz * f / w * h; }
                for (let j = 0; j < N; j++) { const a = P[j], b = P[j + 1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-6, e = (d - SG) / d * (j ? .5 : 1); if (j) { a.x += dx * e; a.z += dz * e; } b.x -= dx * e; b.z -= dz * e; }
                for (const [m, k] of [[1, kb * .5], [3, (kb - .12) * .45]]) if (k > 0) for (let j = m; j <= N - m; j++) { const a = P[j - m], b = P[j], c = P[j + m], f = bad(a, b, c) ? wk : k, dx = ((a.x + c.x) / 2 - b.x) * f, dz = ((a.z + c.z) / 2 - b.z) * f; b.x += dx; b.z += dz; if (j > m) { a.x -= dx * .5; a.z -= dz * .5; } c.x -= dx * .5; c.z -= dz * .5; }
                if (rig > .002) { let sx = 0, sz = 0; for (let j = 1; j <= N; j++) { sx += P[j].x * j; sz += P[j].z * j; } const d = Math.hypot(sx, sz) || 1; sx /= d; sz /= d; for (let j = 1; j <= N; j++) { P[j].x += (sx * j * SG - P[j].x) * rig * .55; P[j].z += (sz * j * SG - P[j].z) * rig * .55; } }
                for (let j = 1; j <= N; j++) { const p = P[j]; if (p.z >= 0) continue; if (it === 9 && !hand) { const v = p.oz; p.z = 0; if (v > 0) { p.oz = -v * bo * .6; if (!hit && j > N * .6 && v / DT > 90) { hit = true; thud(snd, v / DT); } } p.ox += (p.x - p.ox) * .12; } else p.z = 0; }
            }
        }
        const aim = p => { const q = hand.s * .992, x = cl(hand.s * (1 - 2 * p), -q, q); hand.tx = x; hand.tz = lift * Math.sqrt(Math.max(0, q * q - x * x)); };
        const hold = () => { if (hand) return; const j = N - 1, q = P[j]; hand = { s: j * SG, x: q.x, z: q.z, tx: q.x, tz: q.z }; };
        const pOf = () => cl((1 - hand.x / hand.s) / 2, 0, 1);
        function frame(t) {
            raf = 0; if (dead) return; const dt = cl((t - last) / 1000, .001, .034); last = t;
            if (fly && fly.a != null) { fly.t += dt / fly.d; const u = cl(fly.t, 0, 1); aim(fly.a + (fly.b - fly.a) * u * u * (3 - 2 * u)); if (u >= .76) { fly.a = null; hand = null; hit = false; fly.rest = 0; } }
            else if (want != null && hand) aim(want);
            if (hand) { const f = 1 - Math.exp(-dt * (fly ? 40 : 24 - .1 * K.w)); hand.x += (hand.tx - hand.x) * f; hand.z += (hand.tz - hand.z) * f; }
            acc += dt; for (let n = 0; acc > DT && n < 9; n++) { sub(); acc -= DT; } if (acc > DT) acc = 0;
            draw();
            if (fly && !hand) {                                                // 다 내려앉았어요 → 진짜 쪽으로
                fly.rest += dt; let m = 0; for (let j = 1; j <= N; j++) m = Math.max(m, P[j].z, Math.abs(P[j].x - (open ? -1 : 1) * j * SG) * .5, Math.abs(P[j].z - P[j].oz) * 6);
                if (m < 1.2 || fly.rest > 1.5) { const e = fly.end; fly = null; pose(open ? 1 : 0); draw(); if (e) e(); return; }
            }
            if (fly || hand) raf = requestAnimationFrame(frame);
        }
        const wake = () => { if (!raf && !dead) { last = performance.now() - 16; raf = requestAnimationFrame(frame); } };
        pose(0); draw();
        return {
            set(p) { if (fly) return; if (!hand && want == null) open0 = P[N].x < 0; want = p; hold(); wake(); },
            fly(to, end) { if (!hand) open0 = P[N].x < 0; hold(); open = !!to; want = null; const a = pOf(), b = open ? 1 : 0; fly = { a, b, t: 0, d: .2 + Math.abs(b - a) * (.5 + .0028 * K.w + K.air * .07), end }; wake(); },
            at(p) { hand = fly = null; want = null; open = open0 = !!p; pose(p); draw(); },
            box, kill() { dead = true; cancelAnimationFrame(raf); box.remove(); }
        };
    };
})();
