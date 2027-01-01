/* 말랑달콤 다이어리 - js/pinfx.js
   📌 🧵 붙이고 떼는 느낌 (도련 2027-01-02 '붙인 것 같지 않고 그냥 옮긴 느낌') : 뱃지 = 꾹 눌려 딸깍 · 와펜 = 한 땀씩 빙 둘러 박힘 · 떼면 버티다가 톡 / 투두둑
   쓰는 부품 : sound
   - 뱃지는 뱃지끼리 · 와펜은 와펜끼리 코드 하나 : 상품 그림(목록.webp)의 테두리를 따라 저절로 (새 상품도 할 일 없음) · 그림은 주소마다 한 번만 만들어 같이 써요
   - 붙은 뒤 = 멈춘 그림 두 겹 : 밑 .pn-u (바짝 붙은 그림자 · 뱃지는 눌린 천) · 위 .pn-o (와펜 바느질 땀) · 움직임은 붙이고 뗄 때만
   - 저장은 그대로 (js/dyacc.js kr · kx · ky) */
(function () {
    'use strict';
    const L = 320, PAD = 80, IN = .078, SH = new Map(), TAU = Math.PI * 2;        // L = 그림 긴 쪽 · PAD = 둘레 여유 (css .pn-c 도 같은 비율 = 25%)
    const calm = () => typeof calmMotion === 'function' && calmMotion(), ease = t => 1 - Math.pow(1 - t, 3);
    const sheet = s => { const c = mkCanvas(s.w + PAD * 2, s.h + PAD * 2), x = c.getContext('2d'); x.translate(PAD, PAD); x.lineCap = 'round'; return [c, x]; };

    /* ---------- 상품 그림 → 테두리 · 바느질 자리 · 실 색 ---------- */
    function rim(M, w, h, d) {                                                    // 테두리에서 d 만큼 안쪽을 한 바퀴 (가장 큰 조각)
        const D = new Float32Array(w * h), q = Math.SQRT2, at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : D[y * w + x];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) D[y * w + x] = M[y * w + x] ? Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + q, at(x + 1, y - 1) + q) : 0;
        for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + q, at(x - 1, y + 1) + q); }
        const S = new Uint8Array(w * h); let best = null, bn = 0;
        for (let i = 0; i < D.length; i++) { if (D[i] <= d || S[i]) continue; const Q = [i]; S[i] = 1; for (let k = 0; k < Q.length; k++) { const a = Q[k]; for (const b of [a - 1, a + 1, a - w, a + w]) if (D[b] > d && !S[b]) { S[b] = 1; Q.push(b); } } if (Q.length > bn) { bn = Q.length; best = i; } }   // 첫 칸 = 그 조각의 맨 위 왼쪽
        if (best == null) return []; const N = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], sx = best % w, sy = best / w | 0, P = []; let x = sx, y = sy, k = 6;
        for (let n = 0; n < 6000; n++) { P.push([x, y]); let f = 0; for (let j = 0; j < 8; j++) { const e = (k + 6 + j) % 8, a = x + N[e][0], b = y + N[e][1]; if (at(a, b) > d) { x = a; y = b; k = e; f = 1; break; } } if (!f || (x === sx && y === sy && n > 2)) break; }
        const m = P.length, R = P.map((_, i) => { let a = 0, b = 0; for (let j = -4; j <= 4; j++) { const p = P[(i + j + m * 4) % m]; a += p[0]; b += p[1]; } return [a / 9, b / 9]; }); return R;
    }
    function along(P, s) {                                                        // 같은 간격으로 → [x, y, 방향]
        const n = P.length, T = [0]; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; T.push(T[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        const all = T[n], c = Math.max(8, Math.round(all / s)), O = []; let i = 0; for (let k = 0; k < c; k++) { const t = all * k / c; while (T[i + 1] < t) i++; const a = P[i], b = P[(i + 1) % n], r = (t - T[i]) / (T[i + 1] - T[i] || 1); const p = P[(i + n - 5) % n], e = P[(i + 6) % n]; O.push([a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, Math.atan2(e[1] - p[1], e[0] - p[0])]); } return O;
    }
    function shape(src, k) {
        const key = k + src; if (SH.has(key)) return SH.get(key);
        const p = new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }).then(im => {
            if (!im) { SH.delete(key); return null; }
            const z = L / Math.max(im.naturalWidth, im.naturalHeight), w = Math.round(im.naturalWidth * z), h = Math.round(im.naturalHeight * z), c = mkCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
            const d = x.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h); for (let i = 0; i < M.length; i++) M[i] = d[i * 4 + 3] > 200 ? 1 : 0;
            const s = { im, w, h, k };
            if (k === 'patch') {
                s.st = along(rim(M, w, h, L * IN), L * .07); let r = 0, g = 0, b = 0, n = 0; rim(M, w, h, L * .03).forEach(([a, e]) => { const i = (Math.round(e) * w + Math.round(a)) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; });
                s.c = n ? [r / n, g / n, b / n].map((v, i) => Math.round(v * .5 + [176, 122, 140][i] * .5)) : [200, 150, 165];
            }
            const B = still(s), U = c => new Promise(ok => c.toBlob(b => ok(b ? URL.createObjectURL(b) : ''), 'image/webp', .9)); return Promise.all([U(B.u), B.o && U(B.o)]).then(([u, o]) => Object.assign(s, { u, o }));
        }); SH.set(key, p); return p;
    }

    /* ---------- 붙은 모습 ---------- */
    const far = 4000, under = (x, s, c, blur, dx, dy) => { x.save(); x.shadowColor = c; x.shadowBlur = blur; x.shadowOffsetX = far + dx; x.shadowOffsetY = dy; x.drawImage(s.im, -far, 0, s.w, s.h); x.restore(); };
    function still(s) {
        const [u, x] = sheet(s); let o = null;
        if (s.k === 'pin') {
            under(x, s, 'rgba(255,255,255,.5)', 15, 8, 11); under(x, s, 'rgba(70,34,52,.36)', 24, 0, 2); under(x, s, 'rgba(58,26,42,.62)', 7, 2, 4);   // 눌린 천 = 아래쪽 둘레가 살짝 솟아 밝고 · 바로 둘레는 꺼져 어두워요 + 바짝 붙은 그림자
        } else { under(x, s, 'rgba(62,30,46,.5)', 5, 1, 2.5); const [c, y] = sheet(s); o = c; s.st.forEach((_, i) => stitch(y, s, i)); }
        return { u, o };
    }
    function stitch(x, s, i, ox, oy, a) {                                         // 바늘땀 하나 : 양 끝이 천 속으로 들어간 통통한 실
        const p = s.st[i], n = L * .021, c = s.c, mul = k => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`; x.save(); x.translate(p[0] + (ox || 0), p[1] + (oy || 0)); x.rotate(p[2] + (a || 0));
        if (!a) { x.fillStyle = 'rgba(60,28,42,.42)'; [-1, 1].forEach(e => { x.beginPath(); x.ellipse(e * (n + 1.6), 0, 2.7, 2.4, 0, 0, TAU); x.fill(); }); x.strokeStyle = 'rgba(60,28,42,.28)'; x.lineWidth = 6.4; line(x, n, 1.6); }
        x.strokeStyle = mul(.86); x.lineWidth = 5.6; line(x, n, 0); x.strokeStyle = mul(1.08); x.lineWidth = 3.4; line(x, n, -.5); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; line(x, n * .6, -1.4); x.restore();
    }
    const line = (x, n, y) => { x.beginPath(); x.moveTo(-n, y); x.lineTo(n, y); x.stroke(); };
    /* 표지 위 그림 하나에 입히기 (js/dyacc.js pinArt) : p > .pn-u + .pn-i ( 그림 + .pn-o ) */
    window.pinDress = (p, src, k) => {
        const im = p.querySelector('img'), i = document.createElement('span'), u = document.createElement('span'), o = document.createElement('span'); p.classList.add('is-' + k); i.className = 'pn-i'; u.className = 'pn-c pn-u'; o.className = 'pn-c pn-o'; p.append(u, i); i.append(im, o); p._pn = { src, k };
        shape(src, k).then(s => { if (!s) return; u.style.backgroundImage = `url("${s.u}")`; if (s.o) o.style.backgroundImage = `url("${s.o}")`; });
    };

    /* ---------- 소리 ---------- */
    let NB = null;
    function hit(f, d, v, at, q) {                                                // 짧게 스치는 소리 (f 높이 · d 길이 · v 크기)
        const C = typeof sndFx === 'function' && sndFx(); if (!C) return;
        try { if (!NB || NB.sampleRate !== C.sampleRate) { NB = C.createBuffer(1, C.sampleRate * .2 | 0, C.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
            const t = C.currentTime + (at || 0), s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = NB; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1.4; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(sndOut()); s.start(t); s.stop(t + d); } catch (e) {}
    }
    function ring(f, d, v, at) { const C = typeof sndFx === 'function' && sndFx(); if (!C) return; try { const t = C.currentTime + (at || 0), o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .82, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sndOut()); o.start(t); o.stop(t + d); } catch (e) {} }
    const SND = { press: () => { hit(520, .07, .5); hit(3400, .03, .5, .05, 3); hit(4600, .035, .7, .1, 4); ring(2350, .09, .05, .1); }, sew: () => hit(900 + Math.random() * 260, .035, .32, 0, 2), pop: () => { hit(2600, .03, .5, 0, 3); ring(420, .09, .16); }, rip: () => { for (let i = 0; i < 6; i++) hit(1500 + Math.random() * 900, .04, .42, i * .028, 2.4); } };

    /* ---------- 움직이는 그림판 (붙이고 뗄 때만) ---------- */
    function board(s, host) { const [c, x] = sheet(s); c.className = 'pn-c pn-cv'; host.appendChild(c); return { c, clear: () => { x.clearRect(-PAD, -PAD, c.width, c.height); }, x }; }
    function play(ms, f) { const t0 = performance.now(); return new Promise(ok => { const go = now => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); if (f(t) === false || t >= 1) { ok(); return; } requestAnimationFrame(go); }; requestAnimationFrame(go); }); }
    function needle(x, p, up) {                                                   // 바늘 = 지금 땀 위를 오르내려요
        x.save(); x.translate(p[0], p[1] - up * 20); x.rotate(-.62); x.globalAlpha = .96; const g = x.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, '#8d8796'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, '#a29cab'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(2.9, -14); x.lineTo(2.7, -62); x.quadraticCurveTo(0, -70, -2.7, -62); x.lineTo(-2.9, -14); x.closePath(); x.fill(); x.strokeStyle = 'rgba(74,62,84,.55)'; x.lineWidth = 1.1; x.stroke(); x.fillStyle = '#6d6478'; x.beginPath(); x.ellipse(0, -58, 1, 4.6, 0, 0, TAU); x.fill(); x.restore();
    }
    /* 붙었어요 (p = 방금 그린 그 그림) */
    window.pinOnFx = async p => {
        const n = p && p._pn; if (!n) return; const s = await shape(n.src, n.k); if (!s || !p.isConnected) return; const i = p.querySelector('.pn-i'), u = p.querySelector('.pn-u'), o = p.querySelector('.pn-o'), bz = v => { if (window.buzz) buzz(v); };
        if (calm()) { (n.k === 'pin' ? SND.press : SND.sew)(); bz(14); return; }
        if (n.k === 'pin') {
            i.animate([{ transform: 'translate(-3%, -12%) scale(1.2)', filter: 'drop-shadow(0 9px 6px rgba(60,28,44,.32))', easing: 'cubic-bezier(.5,0,.9,.5)' }, { offset: .36, transform: 'scale(.92)', filter: 'drop-shadow(0 0 0 rgba(60,28,44,0))', easing: 'ease-out' }, { offset: .6, transform: 'scale(1.035)' }, { offset: .8, transform: 'scale(.992)' }, { transform: 'none', filter: 'drop-shadow(0 0 0 rgba(60,28,44,0))' }], 460);
            u.animate([{ opacity: 0, transform: 'scale(.9)' }, { offset: .3, opacity: 0, transform: 'scale(.9)' }, { offset: .42, opacity: 1, transform: 'scale(1.05)' }, { opacity: 1, transform: 'none' }], 620);
            await new Promise(ok => setTimeout(ok, 120)); SND.press(); await new Promise(ok => setTimeout(ok, 50)); bz(18); if (!p.isConnected) return;
            const r = document.createElement('span'); r.className = 'pn-rip'; p.insertBefore(r, p.firstChild); r.animate([{ transform: 'scale(.55)', opacity: .9 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => r.remove();
            const g = document.createElement('span'); g.className = 'pn-gl'; g.style.webkitMaskImage = g.style.maskImage = `url("${n.src}")`; i.appendChild(g); g.animate([{ backgroundPosition: '130% 0' }, { backgroundPosition: '-60% 0' }], { duration: 560, delay: 90, fill: 'both', easing: 'ease-in-out' }).onfinish = () => g.remove();
            return;
        }
        i.animate([{ transform: 'translate(-2%, -8%) scale(1.13)', filter: 'drop-shadow(0 8px 6px rgba(60,28,44,.3))' }, { offset: .7, transform: 'scale(.985)', filter: 'drop-shadow(0 0 0 rgba(60,28,44,0))' }, { transform: 'none', filter: 'drop-shadow(0 0 0 rgba(60,28,44,0))' }], { duration: 260, easing: 'ease-in' }); o.style.visibility = 'hidden'; bz(10);
        const B = board(s, i), N = s.st.length; let done = -1; B.c.style.zIndex = 3;
        await new Promise(ok => setTimeout(ok, 200)); await play(Math.min(1150, 420 + N * 18), t => { if (!p.isConnected) return false; const f = t * N, k = Math.min(N, Math.floor(f)); B.clear(); for (let j = 0; j < k; j++) stitch(B.x, s, j); if (k < N) needle(B.x, s.st[k], Math.abs(Math.cos((f - k) * Math.PI))); if (k !== done) { if (k % 2 === 0) SND.sew(); done = k; } });
        o.style.visibility = ''; B.c.remove(); bz(12);
        i.animate([{ transform: 'none' }, { transform: 'scale(.975)' }, { transform: 'none' }], 200);
    };
    /* 뗀 자리 = 바늘 구멍이 잠깐 · 와펜은 끊긴 실이 떨어져요 */
    function mark(p, s, cut) {
        const m = document.createElement('i'); m.className = 'pn-w pn-m'; ['left', 'top', 'width', 'height'].forEach(k => { m.style[k] = p.style[k]; }); p.parentNode.insertBefore(m, p); const B = board(s, m), x = B.x, hole = (a, b, r) => { x.fillStyle = 'rgba(48,20,34,.6)'; x.beginPath(); x.ellipse(a, b, r, r * .86, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.1; x.beginPath(); x.arc(a, b, r + .8, .2, 2.4); x.stroke(); };
        const V = s.k === 'patch' ? s.st.map((_, i) => ({ i, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 70, r: (Math.random() - .5) * 7 })).filter(v => !cut.has(v.i)) : [];
        play(1500, t => { if (!m.isConnected) return false; B.clear(); const e = t * 1.5; x.globalAlpha = Math.max(0, 1 - Math.pow(t, 3)); if (s.k === 'pin') [-.17, .17].forEach(a => hole(s.w * (.5 + a), s.h * .5, 5.4)); else s.st.forEach(q => { hole(q[0] - Math.cos(q[2]) * L * .024, q[1] - Math.sin(q[2]) * L * .024, 2); }); x.globalAlpha = Math.max(0, 1 - e / .65); if (!calm() && e < .65) V.forEach(v => stitch(x, s, v.i, v.vx * e, v.vy * e + 420 * e * e, .001 + v.r * e)); x.globalAlpha = 1; }).then(() => m.remove());
    }
    /* 떼기 : 버티다가 (op.pop) · 그냥 톡 = op.tap · 놓으면 제자리로 */
    window.pinTug = (ev, p, op) => {
        const n = p._pn || {}, x0 = ev.clientX, y0 = ev.clientY, i = p.querySelector('.pn-i'), o = p.querySelector('.pn-o'), far = n.k === 'patch' ? 40 : 28, cut = new Set(); let s = null, go = false, B = null, rank = null; shape(n.src, n.k).then(v => { s = v; });
        const off = () => ['pointermove', 'pointerup', 'pointercancel'].forEach(t => removeEventListener(t, f, true)), back = () => { if (B) B.c.remove(); B = null; if (o) o.style.visibility = ''; };
        const f = e => {
            if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); const dx = e.clientX - x0, dy = e.clientY - y0, d = Math.hypot(dx, dy);
            if (e.type !== 'pointermove') { off(); back(); if (go && i && !calm()) i.animate([{ transform: i.style.transform }, { transform: 'scale(.97)' }, { transform: 'none' }], 200); if (i) i.style.transform = ''; if (!go && e.type === 'pointerup' && op.tap) op.tap(e); return; }
            if (!go) { if (d < 4) return; go = true; if (window.buzz) buzz(6); }
            const t = Math.min(1, d / far);
            if (t < 1) {                                                          // 천에 붙들려 조금만 따라와요 · 와펜은 당긴 쪽 실부터 끊겨요
                const k = ease(t) * 7, a = Math.atan2(dy, dx); if (i) i.style.transform = `translate(${(Math.cos(a) * k).toFixed(1)}px, ${(Math.sin(a) * k).toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${(1 + t * .05).toFixed(3)}, ${(1 - t * .025).toFixed(3)}) rotate(${(-a).toFixed(3)}rad)`;
                if (n.k === 'patch' && s && i) { if (!B) { B = board(s, i); if (o) o.style.visibility = 'hidden'; rank = s.st.map((q, j) => [j, (q[0] - s.w / 2) * Math.cos(a) + (q[1] - s.h / 2) * Math.sin(a)]).sort((q, r) => q[1] - r[1]).map(q => q[0]); } const c = Math.floor(Math.max(0, t - .25) * .6 * rank.length); while (cut.size < c) { cut.add(rank[cut.size]); if (cut.size % 2) SND.sew(); } B.clear(); s.st.forEach((_, j) => { if (!cut.has(j)) stitch(B.x, s, j); }); }
                return;
            }
            off(); back(); if (i) i.style.transform = ''; (n.k === 'patch' ? SND.rip : SND.pop)(); if (window.buzz) buzz(16); if (s) mark(p, s, cut); op.pop(e);
        };
        ['pointermove', 'pointerup', 'pointercancel'].forEach(t => addEventListener(t, f, true));
    };
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pinfx'] = true;
