/* 말랑달콤 다이어리 - js/print3d.js
   🖨️ 3D 프린터 (도련 12-28 · 시안 122 → '상품공방 프린터에 넣고 · 무선으로 · 위에 단추 같은 것 빼고 · 등록') : 🪑 소품 앱에서 만든 소품을 한 층씩 쌓아서 뽑아요
   - 쓰는 곳 = js/propmaker.js 🖨️ 버튼 (⚙ 에서 고른 프린터 · 도안완성한 소품만) · 무선 = 선 없이 책상 위 프린터가 떠올라요 · 같이 읽어요 (js/util.js JS_LAZY prop)
   - 모습 = 상품 폴더 : 크게.webp (뒤 · 판 · 봉 · 머리 · 틀을 모아 둔 한 장) + 소품.p3 (자리값 · 단위 u) · 앱 코드에 프린터 그림 없음
       p3 = { view 보이는 네모 [x, y, w, h] · parts { back bed bar head frame : [그림 x, y, w, h, 놓는 x, y] } (그림 2px = 1u) · bed 판 윗면 [왼위 x, 오위 x, 위 y, 왼아래 x, 오아래 x, 아래 y] · base 놓이는 y · mid 가운데 x · tip 노즐 끝 [x, y] · fan [x, y] · tube 실이 들어오는 곳 [x, y] · hole 안쪽 [x, y, 오른, 아래] · lcd 화면 [x, y, 오른, 아래] · top 전파가 뜨는 곳 [x, y] · max 뽑는 크기 [w, h] }
   - 층 나누기 slice : 그림 둘레까지의 거리 = 두께 → 점마다 몇 층인지 · 아래가 빈 곳 = 받침대 · 마지막에 층 결을 매끈하게
   - print3dRun({ el 책상 소품, cat 상품 정보, art 소품 그림 canvas }) → 다 뽑으면 { left, top, width } (화면 px · 소품이 있는 자리) · 못 하면 null · 끝나면 end() 로 프린터를 책상에 내려놓아요 */
(function () {
    'use strict';
    const OQ = 3, LH = 2.7, TILT = .34, SPD = 3;                               // OQ = 소품 그림 배율 · LH = 한 층 높이 (u) · TILT = 위에서 내려다보는 만큼 · SPD = 쌓는 빠르기 (시안 122 '3배 빠르게')
    const TP = { fly: 480, recv: .7, heat: .7, up: .3, drop: .4, fin: .65 };
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ez = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, eo = t => 1 - (1 - t) ** 3;
    const rgb = (c, a = 1, m = 0) => `rgba(${c.map(v => Math.round(m > 0 ? v + (255 - v) * m : v * (1 + m)))},${a})`;
    const PICS = new Map(), pic = u => { if (!PICS.has(u)) PICS.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { PICS.delete(u); no(new Error('🖨️ 그림')); }; i.src = u; })); return PICS.get(u); };
    const good = c => !!(c && c.big && c.p3 && c.p3.parts && ['back', 'bed', 'bar', 'head', 'frame'].every(k => Array.isArray(c.p3.parts[k])));
    /* 내 3D 프린터 모두 = 산 차례 (u 뒤에 산 시각이 있어요 · js/desk.js) · 고른 것 = 도안 / 설정.json p3 (js/drive.js dzSet) · 고르지 않았으면 처음 산 것 */
    const SK = 'malang_pp_p3', born = o => parseInt(String(o.u).slice(String(o.id).length + 1, String(o.id).length + 9), 36) || 0;
    const list = () => { const n = {}; return ((typeof DK !== 'undefined' && DK.items) || []).map(o => ({ o, cat: window.dkCat && dkCat(o.id) })).filter(q => good(q.cat)).sort((a, b) => born(a.o) - born(b.o)).map(({ o, cat }) => { const m = n[o.id] = (n[o.id] || 0) + 1; return { u: o.u, cat, src: cat.src, name: (cat.name || '3D 프린터') + (m > 1 ? ' ' + m : ''), desk: o.at === 'desk' }; }); };
    const pick = () => { const L = list(); let u = ''; try { u = JSON.parse(localStorage.getItem(SK) || '""'); } catch (e) {} return L.find(p => p.u === u) || L[0] || null; };

    /* ---------- 층 나누기 ---------- */
    function slice(t, D) {
        const s = Math.min(D.max[0] / t.width, D.max[1] / t.height), pad = 8, W = Math.round(t.width * s * OQ) + pad * 2, H = Math.round(t.height * s * OQ) + pad * 2, n = W * H;
        const full = mk(W, H), f = full.getContext('2d', { willReadFrequently: true }); f.imageSmoothingQuality = 'high'; f.drawImage(t, pad, pad, W - pad * 2, H - pad * 2);
        const S = f.getImageData(0, 0, W, H).data, d = new Float32Array(n);
        for (let i = 0; i < n; i++) d[i] = S[i * 4 + 3] > 140 ? 1e4 : 0;
        let by = 0; for (let y = H - 1; y > 0 && !by; y--) for (let i = 0; i < W; i++) if (d[y * W + i]) { by = y + 1; break; }
        if (!by) return null;
        for (let y = 1; y < H; y++) for (let i = 1; i < W - 1; i++) { const q = y * W + i; if (d[q]) d[q] = Math.min(d[q], d[q - 1] + 1, d[q - W] + 1, d[q - W - 1] + 1.414, d[q - W + 1] + 1.414); }
        for (let y = H - 2; y >= 0; y--) for (let i = W - 2; i > 0; i--) { const q = y * W + i; if (d[q]) d[q] = Math.min(d[q], d[q + 1] + 1, d[q + W] + 1, d[q + W + 1] + 1.414, d[q + W - 1] + 1.414); }
        const R = 30 * OQ, dep = new Float32Array(n); for (let i = 0; i < n; i++) if (d[i]) { const m = Math.min(d[i], R); dep[i] = Math.sqrt(2 * R * m - m * m) / OQ; }
        const raw = new ImageData(W, H), lay = []; let N = 0;
        for (let i = 0; i < W; i++) for (let y = 0; y < H; y++) {
            const q = y * W + i, A = S[q * 4 + 3]; if (A < 60) continue;
            const z = Math.max(0, (by - y) / OQ + TILT * dep[q] * .82), l = Math.floor(z / LH); (lay[l] = lay[l] || []).push(q); if (l > N) N = l;
            const g = (1 - .13 * Math.pow(Math.abs(Math.cos(Math.PI * (z / LH - l))), 5)) * (.93 + .07 * Math.min(1, dep[q] / 24)), j = q * 4;   // 층 결
            for (let c = 0; c < 3; c++) raw.data[j + c] = (S[j + c] * .93 + 16) * g; raw.data[j + 3] = A;
        }
        for (let l = 0; l <= N; l++) lay[l] = lay[l] || [];
        /* 받침대 = 아래가 비어 있는 곳 */
        const sup = [], solid = (i, y) => d[y * W + i] > 0, bot = (i, y) => { while (y < H && solid(i, y)) y++; return y; };
        for (let u = pad + 4; u < W - pad - 4; u += 5.5 * OQ) {
            const i = Math.round(u); let y = 0;
            while (y < H) {
                while (y < H && !solid(i, y)) y++; if (y >= H) break;
                const b0 = bot(i, y); let g = b0; while (g < by && !solid(i, g)) g++;
                if (Math.min(g, by) - b0 > 5 * OQ) { const yb = j => { let v = b0 - 1; while (v > 0 && !solid(j, v)) v--; return bot(j, v); }; if (Math.abs(yb(Math.min(W - 2, i + 6)) - yb(Math.max(1, i - 6))) / 12 < 2.2) sup.push({ x: i / OQ, a: (by - Math.min(g, by)) / OQ, b: (by - b0) / OQ }); }
                y = Math.max(g, b0 + 1);
            }
        }
        return { W, H, by, full, raw, lay, N: N + 1, S, d, dep, sup, sp: [], ox: D.mid - W / OQ / 2, oy: D.base - by / OQ, in: [pad / OQ, pad / OQ, (W - pad * 2) / OQ] };
    }
    function spans(o, l) {
        if (o.sp[l]) return o.sp[l]; const y = Math.round(o.by - (l + 1) * LH * OQ), r = []; if (y < 0 || y >= o.H) return (o.sp[l] = r);
        for (let i = 0; i < o.W;) { while (i < o.W && !o.d[y * o.W + i]) i++; if (i >= o.W) break; const a = i; while (i < o.W && o.d[y * o.W + i]) i++; if (i - a > 3) r.push({ a, b: i - 1, y }); }
        return (o.sp[l] = r);
    }
    const dp = (o, i, y) => TILT * o.dep[y * o.W + cl(Math.round(i), 0, o.W - 1)], wide = s => s.reduce((a, q) => a + q.b - q.a, 0);
    const colOf = (o, i, y) => { const j = (y * o.W + Math.round(i)) * 4; return [o.S[j], o.S[j + 1], o.S[j + 2]]; };

    /* ---------- 그리기 (u 단위 · st = 지금 모습) ---------- */
    function draw(x, D, im, st, o) {
        const part = (k, dx = 0, dy = 0) => { const p = D.parts[k]; x.drawImage(im, p[0], p[1], p[2], p[3], p[4] + dx, p[5] + dy, p[2] / 2, p[3] / 2); }, P = st.ph, on = P !== 'idle';
        const hot = P === 'heat' ? cl(st.t / TP.heat) : P === 'print' ? 1 : 0, [bl, br, bt, cl_, cr, bb] = D.bed, bedPath = () => { x.beginPath(); x.moveTo(bl, bt); x.lineTo(br, bt); x.lineTo(cr, bb); x.lineTo(cl_, bb); x.closePath(); };
        const [hl, ht, hr, hb] = D.hole;
        if (P === 'recv') for (let i = 0; i < 3; i++) { const u = (st.t * 1.9 - i * .28) % 1.1, a = u > 0 ? Math.sin(Math.PI * cl(u / 1.1)) : 0; x.strokeStyle = `rgba(150,118,214,${a})`; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(D.top[0], D.top[1] - 4, 12 + i * 12, -Math.PI * .78, -Math.PI * .22); x.stroke(); }   // 📶 무선으로 받는 중
        part('back');
        if (on) { const g = x.createLinearGradient(0, ht, 0, hb - 30); g.addColorStop(0, 'rgba(255,250,225,.75)'); g.addColorStop(1, 'rgba(255,250,225,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(D.mid - 90, ht); x.lineTo(D.mid + 90, ht); x.lineTo(D.mid + 152, bb); x.lineTo(D.mid - 152, bb); x.fill(); }
        part('bed'); if (hot) { x.fillStyle = `rgba(255,150,120,${.2 * hot})`; bedPath(); x.fill(); }
        if (o && ['print', 'up', 'drop', 'fin'].includes(P)) {
            const top = P === 'print' ? st.zt : 1e3, w = o.W / OQ, h = o.H / OQ;
            x.fillStyle = 'rgba(120,80,110,.16)'; x.beginPath(); x.ellipse(D.mid, D.base + 1, w * .48 * cl(st.p * 6 + .3), 7, 0, 0, 7); x.fill();
            if (P !== 'fin') {                                                   // 받침대 (다 되면 떨어져요)
                const u = P === 'drop' ? st.t / TP.drop : 0; x.save(); x.globalAlpha = cl(1 - u); x.lineCap = 'round'; let pv = null;
                for (const s of o.sup) {
                    const X = o.ox + s.x, a = D.base - s.a, b = D.base - Math.min(s.b, top); if (b >= a) { pv = null; continue; }
                    const dx = u * (s.x - w / 2) * .5, dy = u * u * 26;
                    for (const [c, lw] of [['#a996d6', 2.3], ['#e6dcfb', 1.2]]) {
                        x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(X + dx, a + dy); x.lineTo(X + dx, b + dy);
                        if (pv && s.x - pv.x < 6.5) for (let y = Math.min(a, pv.a) - 3, k = 0; y > Math.max(b, pv.b) + 7; y -= 8, k++) { x.moveTo((k & 1 ? X : pv.X) + dx, y + dy); x.lineTo((k & 1 ? pv.X : X) + dx, y - 8 + dy); }
                        x.stroke();
                    }
                    pv = { X, x: s.x, a, b };
                }
                x.restore();
            }
            st.buf.getContext('2d').putImageData(st.im, 0, 0); x.drawImage(st.buf, o.ox, o.oy, w, h);
            if (P === 'fin') {                                                   // 층 결이 매끈해져요 (아래 → 위)
                const yy = mix(h + 10, -14, ez(cl(st.t / TP.fin))); x.save(); x.beginPath(); x.rect(o.ox, o.oy + yy, w, h + 30); x.clip(); x.drawImage(o.full, o.ox, o.oy, w, h); x.restore();
                const m = st.tmp, k = m.getContext('2d'), g = k.createLinearGradient(0, (yy - 14) * OQ, 0, (yy + 16) * OQ); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, o.W, o.H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, o.W, o.H); k.globalCompositeOperation = 'destination-in'; k.drawImage(o.full, 0, 0); x.drawImage(m, o.ox, o.oy, w, h);
            }
            if (P === 'print') cap(x, D, st, o);
        }
        /* 머리 */
        const ny = D.base - st.hz + st.hd - 1.6, dy = ny - D.tip[1], dx = st.hx - D.tip[0], [tx, ty] = D.tube, ey = ny - (D.tip[1] - D.parts.head[5]) + 2;
        part('bar', 0, D.base - st.hz - 1.6 - D.tip[1]);
        x.beginPath(); x.moveTo(tx, ty); x.bezierCurveTo(tx, ty + Math.max(18, (ey - ty) * .55), st.hx, ey - Math.max(18, (ey - ty) * .5), st.hx, ey); x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = '#a99ac6'; x.stroke(); x.lineWidth = 6.4; x.strokeStyle = '#f6f0ff'; x.stroke();
        if (st.col) { x.lineWidth = 2.8; x.strokeStyle = rgb(st.col); x.stroke(); }
        if (P === 'print') { const g = x.createRadialGradient(st.hx, ny + 2, 0, st.hx, ny + 2, 26); g.addColorStop(0, 'rgba(255,214,130,.62)'); g.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = g; x.fillRect(st.hx - 26, ny - 24, 52, 52); x.strokeStyle = rgb(st.col || [255, 200, 200], 1, .25); x.lineWidth = 2.6; x.beginPath(); x.moveTo(st.hx, ny - 1); x.lineTo(st.hx, ny + 2.4); x.stroke(); }
        part('head', dx, dy);
        x.save(); x.translate(D.fan[0] + dx, D.fan[1] + dy); x.rotate(st.fan); x.fillStyle = '#b79fe6'; for (let i = 0; i < 5; i++) { x.rotate(Math.PI * .4); x.beginPath(); x.ellipse(0, -8.3, 4, 6.6, .35, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 3.6, 0, 7); x.fill(); x.restore();
        if (hot) { x.fillStyle = `rgba(255,120,60,${.32 * hot})`; x.beginPath(); x.moveTo(st.hx - 8, ny - 10); x.lineTo(st.hx + 8, ny - 10); x.lineTo(st.hx + 2.5, ny); x.lineTo(st.hx - 2.5, ny); x.fill(); }
        part('frame'); lcd(x, D, st, o);
    }
    /* 지금 층 윗면 = 둘레 + 속 */
    function cap(x, D, st, o) {
        const l = Math.min(st.l, o.N - 1), zy = D.base - (l + st.u * .5) * LH, S = spans(o, l);
        for (const q of S) {
            const n = Math.max(6, Math.round((q.b - q.a) / 5)), F = [], B = [];
            for (let i = 0; i <= n; i++) { const p = q.a + (q.b - q.a) * i / n, e = dp(o, p, q.y) * .92, X = o.ox + p / OQ; F.push([X, zy + e]); B.push([X, zy - e]); }
            const g = x.createLinearGradient(F[0][0], 0, F[n][0], 0), g2 = x.createLinearGradient(F[0][0], 0, F[n][0], 0);
            for (let i = 0; i <= 16; i++) { const c = colOf(o, cl(mix(q.a, q.b, i / 16), q.a + Math.min(4, (q.b - q.a) / 2), q.b - Math.min(4, (q.b - q.a) / 2)), q.y); g.addColorStop(i / 16, rgb(c, 1, .12)); g2.addColorStop(i / 16, rgb(c, 1, -.15)); }
            const pa = () => { x.beginPath(); F.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); for (let i = n; i >= 0; i--) x.lineTo(...B[i]); x.closePath(); };
            pa(); x.fillStyle = g2; x.fill(); x.save(); x.clip(); x.strokeStyle = g; x.lineWidth = 1.15; x.beginPath(); for (let v = F[0][0] - 20; v < F[n][0] + 20; v += 9) { x.moveTo(v, zy - 11); x.lineTo(v + 15, zy + 11); x.moveTo(v + 15, zy - 11); x.lineTo(v, zy + 11); } x.stroke(); x.restore();
            pa(); x.lineJoin = 'round'; x.strokeStyle = g; x.lineWidth = 2.9; x.stroke();
        }
    }
    function lcd(x, D, st, o) {
        const [l, t, r, b] = D.lcd, P = st.ph, w = r - l, m = (l + r) / 2, A = '#ffd9e6', B = '#fff3c9', T = (s, X, Y, z, c, al) => { x.font = `${z}px Jua, 'Malgun Gothic', sans-serif`; x.textAlign = al || 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = c; x.fillText(s, X, Y); };
        const bar = p => { x.lineCap = 'round'; x.lineWidth = 8; for (const [c, q] of [['#6d5f8e', 1], ['#ff9dbb', cl(p)]]) { x.strokeStyle = c; x.beginPath(); x.moveTo(l + 18, t + 37); x.lineTo(l + 18 + (w - 36) * q, t + 37); x.stroke(); } }, two = (a, c, p) => { T(a, l + 14, t + 23, 17, A); if (c) T(c, r - 14, t + 23, 17, B, 'right'); bar(p); };
        if (P === 'idle') T('♥', m, (t + b) / 2 + 9, 26, '#ff9dbb', 'center');
        else if (P === 'recv') two('받는 중', '', st.t / TP.recv);
        else if (P === 'heat') two('데우는 중', Math.round(24 + 186 * eo(cl(st.t / TP.heat))) + '°', st.t / TP.heat);
        else if (P === 'print') two(`${Math.min(o.N, st.l + 1)} / ${o.N}층`, Math.floor(st.p * 100) + '%', st.p);
        else { T('♥', l + 24, (t + b) / 2 + 8, 20, '#ff9dbb', 'center'); T('다 됐어요!', l + 40, (t + b) / 2 + 7, 19, B); }
    }
    const rest = D => ({ ph: 'idle', t: 0, l: 0, u: 0, p: 0, zt: 0, fan: 0, hx: D.mid, hz: 118, hd: 0, col: null, rl: -1, rn: 0 });

    /* ---------- 한 번 뽑기 ---------- */
    async function run({ el, cat, art }) {
        const D = cat.p3, im = await pic(cat.big), o = slice(art, D); if (!o) return null;
        try { if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('17px Jua', '층'), new Promise(r => setTimeout(r, 800))]); } catch (e) {}
        const [vx, vy, vw, vh] = D.view, room = document.createElement('div'); room.className = 'p3-room'; room.innerHTML = '<canvas></canvas>'; document.body.append(room);
        const c = room.firstChild, x = c.getContext('2d'), st = Object.assign(rest(D), { buf: mk(o.W, o.H), im: new ImageData(o.W, o.H), tmp: mk(o.W, o.H) });
        const fit = () => { const k = Math.min(innerHeight * .8 / vh, innerWidth * .62 / vw), q = Math.min(3, k * Math.min(2, devicePixelRatio || 1)); c.width = Math.round(vw * q); c.height = Math.round(vh * q); Object.assign(c.style, { width: vw * k + 'px', height: vh * k + 'px', left: (innerWidth - vw * k) / 2 + 'px', top: (innerHeight - vh * k) / 2 + 'px' }); st.k = k; paint(); };
        const paint = () => { x.setTransform(c.width / vw, 0, 0, c.height / vh, 0, 0); x.clearRect(0, 0, vw, vh); x.translate(-vx, -vy); draw(x, D, im, st, o); };
        fit(); addEventListener('resize', fit);
        const quiet = typeof calmMotion === 'function' && calmMotion(), img = el && (el.querySelector(':scope > img') || el), fromDesk = () => { const a = img && img.getBoundingClientRect(), b = c.getBoundingClientRect(); return a && a.width > 4 ? `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height - b.top - b.height}px) scale(${a.width / b.width})` : 'scale(.5)'; };
        c.style.transformOrigin = '50% 100%';
        const fly = async (a, b) => { if (quiet || !c.animate) return; try { await c.animate([{ transform: a }, { transform: b }], { duration: TP.fly, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'both' }).finished; } catch (e) {} c.getAnimations().forEach(q => q.cancel()); };
        const at = fromDesk(); if (el) el.style.visibility = 'hidden'; requestAnimationFrame(() => room.classList.add('lit'));
        await fly(at, 'none');
        const go = p => { st.ph = p; st.t = 0; };
        const reveal = (l, u) => { const L = o.lay[l], n = L.length, to = u >= 1 ? n : Math.floor(n * u), from = l === st.rl ? st.rn : 0, R = o.raw.data, V = st.im.data; for (let k = from; k < to; k++) { const j = L[l & 1 ? n - 1 - k : k] * 4; V[j] = R[j]; V[j + 1] = R[j + 1]; V[j + 2] = R[j + 2]; V[j + 3] = R[j + 3]; } st.rl = l; st.rn = to; };
        const tick = dt => {
            st.t += dt; st.fan += dt * (st.ph === 'print' ? 22 : st.ph === 'heat' ? 9 : 0);
            if (st.ph === 'recv') { if (st.t >= TP.recv) { go('heat'); st.x0 = st.hx; st.h0 = st.hz; } }
            else if (st.ph === 'heat') { const u = cl(st.t / TP.heat), s = spans(o, 0)[0]; st.hx = mix(st.x0, o.ox + (s ? s.a : o.W / 2) / OQ, ez(cl(u * 1.3))); st.hz = mix(st.h0, LH, ez(cl(u * 1.2 - .2))); if (u >= 1) go('print'); }
            else if (st.ph === 'print') {
                let left = dt * SPD;
                while (left > 0 && st.l < o.N) { const du = .085 + wide(spans(o, st.l)) / OQ / 200 * .115, r = Math.min(left, du * (1 - st.u)); st.u += r / du; left -= Math.max(r, 1e-6); if (st.u >= .9999) { reveal(st.l, 1); st.l++; st.u = 0; } else reveal(st.l, st.u); }
                const l = Math.min(st.l, o.N - 1), S = spans(o, l);
                if (S.length) { let m = wide(S) * (l & 1 ? 1 - st.u : st.u), q = S[0]; for (const z of S) { q = z; if (m <= z.b - z.a) break; m -= z.b - z.a; } const px = q.a + cl(m, 0, q.b - q.a); st.hx = o.ox + px / OQ; st.hd = (l & 1 ? -1 : 1) * dp(o, px, q.y); st.col = colOf(o, px, q.y); }
                st.hz = (l + 1) * LH; st.zt = (st.l + st.u) * LH; st.p = cl((st.l + st.u) / o.N);
                if (st.l >= o.N) { st.x0 = st.hx; st.h0 = st.hz; go('up'); }
            }
            else if (st.ph === 'up') { const u = ez(cl(st.t / TP.up)); st.hz = mix(st.h0, D.max[1] + 8, u); st.hx = mix(st.x0, D.mid + 86, u); st.hd = 0; if (st.t >= TP.up) go(o.sup.length ? 'drop' : 'fin'); }
            else if (st.ph === 'drop') { if (st.t >= TP.drop) go('fin'); }
            else if (st.ph === 'fin') { if (st.t >= TP.fin) go('done'); }
        };
        go('recv');
        if (quiet) go('done'); else await new Promise(ok => { let p = 0; const f = t => { tick(Math.min(.05, p ? (t - p) / 1000 : 0)); p = t; paint(); if (st.ph === 'done') ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
        const r = c.getBoundingClientRect(), k = st.k, out = { left: r.left + (o.ox + o.in[0] - vx) * k, top: r.top + (o.oy + o.in[1] - vy) * k, width: o.in[2] * k };
        paint();
        out.end = async () => { removeEventListener('resize', fit); room.classList.remove('lit'); await fly('none', fromDesk()); if (el) el.style.visibility = ''; room.remove(); };
        return out;
    }
    window.print3dList = list; window.print3dNow = pick;
    window.print3dPick = u => { try { localStorage.setItem(SK, JSON.stringify(u)); if (window.dzSetTouch) dzSetTouch(); } catch (e) {} };
    window.print3dRun = async art => { const p = pick(); return p && p.desk ? run({ el: document.querySelector(`#deskStage .desk-item[data-u="${p.u}"]`), cat: p.cat, art }) : null; };
    window.print3dStill = async cat => { const D = cat.p3, im = await pic(cat.big), [vx, vy, vw, vh] = D.view, c = mk(vw * 2, vh * 2), x = c.getContext('2d'); x.scale(2, 2); x.translate(-vx, -vy); draw(x, D, im, rest(D), null); return c; };   // 🧪 상품 디자인 그림을 만들 때 (쉬는 모습)
})();
