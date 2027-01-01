'use strict';
/* 말랑달콤 다이어리 - js/ppcurve.js
   🎞 커브 창
   쓰는 부품 : ppstack · padpaint · ppfx · ppshape · ppblock · stackfx · shapekit */

    /* 🎞 커브 창 = 예전 모션 커브 창 그대로 (도련 12-18 '사람이 세밀하게 컨트롤하기 쉽게' · 12-26 '예전 커브창이 잘 만든 창이야 · 예전 그대로') : 작은 줄 누르기 → 큰 창 → ✅ 넣기
       줄 = 한 바퀴 48칸 (끝 → 처음 이어져요) · 점 끌기 · ✏️ 손으로 긋기 · 🪄 부드럽게 · 점 추가 · 빼기 · 점 개수 · 위아래만 / 자유롭게 · 늘 같은 줄 = 움직임 없음 · 필터 (타임라인 줄 · 막대 이름) · 💠 모양 막대 같이 */
    const ppMYN = 48, ppMYE = { n: 8, xy: false }, ppMcl = (v, a, b) => Math.max(a, Math.min(b, v));
    const ppMYV = (A, lo, hi, z, mh = 0) => { const m = Math.min((hi - lo) / 2, Math.max(mh, Math.max((hi - lo) / 40, ...A.map(v => Math.abs(v - z))) * 1.35)); let a = z - m, b = z + m; if (b > hi) { a -= b - hi; b = hi; } if (a < lo) { b += lo - a; a = lo; } return [Math.max(lo, a), Math.min(hi, b)]; };   // 줄에 맞춰 크게 보기 (작은 움직임도 보이게)
    const ERASER = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21h10 M5.5 15.5l9-9 4 4-9 9H7z M10.5 10.5l4 4"/></svg>';
    function laneDraw(c, a, lo, hi, z, col, now) {                             // 〰 작은 줄 = 미리보기 (줄에 맞춰 크게 · 빨간 선 = 지금)
        const A = a || new Array(ppMYN).fill(z), [vl, vh] = ppMYV(A, lo, hi, z), x = c.getContext('2d'), w = c.width, hh = c.height, Y = v => hh - (v - vl) / (vh - vl) * hh;
        x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, Y(z)); x.lineTo(w, Y(z)); x.stroke();
        x.fillStyle = col + '33'; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(0, Y(z)); A.forEach((v, i) => x.lineTo((i + .5) / ppMYN * w, Y(v))); x.lineTo(w, Y(A[0])); x.lineTo(w, Y(z)); x.closePath(); x.fill();
        x.beginPath(); A.forEach((v, i) => i ? x.lineTo((i + .5) / ppMYN * w, Y(v)) : x.moveTo((i + .5) / ppMYN * w, Y(v))); x.stroke(); x.fillStyle = '#ff5a7a'; x.fillRect(now * w - 1.5, 0, 3, hh); }
    const sfNowOf = s => { const u = s && s.du != null ? s.du : 2; return u > 0 ? Math.min(.9999, sfCur() * 2 / u) : 0; };   // 0초 = 멈춤   // ⏱ 이 부품 시간 안의 지금 (0 ~ 1 · 다 가면 그대로)
    const grdV = (A, p) => { if (p <= A[0][0]) return A[0][1]; for (let j = 1; j < A.length; j++) if (p <= A[j][0]) { const a = A[j - 1], b = A[j], t = (p - a[0]) / ((b[0] - a[0]) || 1e-6); return typeof a[1] === 'string' ? '#' + [16, 8, 0].map(h => Math.round(((parseInt(a[1].slice(1), 16) >> h) & 255) * (1 - t) + ((parseInt(b[1].slice(1), 16) >> h) & 255) * t).toString(16).padStart(2, '0')).join('') : a[1] * (1 - t) + b[1] * t; } return A[A.length - 1][1]; };   // 🎨 막대 p 자리 값 (색 · 진하기)
    const grdBg = s => { const ps = [...new Set(s.gc.map(c => c[0]).concat(s.ga.map(c => c[0]), [0, 1]))].sort((a, b) => a - b); return 'linear-gradient(90deg,' + ps.map(p => { const c = parseInt(grdV(s.gc, p).slice(1), 16); return `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${(grdV(s.ga, p) / 100).toFixed(3)}) ${(p * 100).toFixed(2)}%`; }).join(',') + '),repeating-conic-gradient(#d9d2d6 0 25%,#fff 0 50%) 0 0/12px 12px'; };
    const grdStops = (s, k) => (k === 'a' ? s.ga : s.gc).map((c, j) => { const on = ppP.grSel && ppP.grSel.k === k && ppP.grSel.j === j, col = k === 'a' ? `hsl(0 0% ${100 - c[1]}%)` : c[1]; return `<i data-gs="${k}:${j}" class="${on ? 'on' : ''}" style="left:${(c[0] * 100).toFixed(2)}%;--c:${col}"></i>`; }).join('');
    function grdHtml(i, s, tm, na) { const g = ppP.grSel && ppP.grSel.i === i && ppP.grSel.k === 'a' && s.ga[ppP.grSel.j];
        return `<div class="pp-grd" data-sfgr="${i}">${na ? '' : `<div class="pp-grda" title="진하기 칸 · 빈 곳 = 칸 더하기 · 밖으로 끌면 빼기">${grdStops(s, 'a')}</div>`}<div class="pp-grdb" style="background:${grdBg(s)}">${tm ? '<i class="pp-grdph"></i>' : ''}</div><div class="pp-grdc" title="색 칸 · 빈 곳 = 칸 더하기 · 밖으로 끌면 빼기">${grdStops(s, 'c')}</div>${tm || na ? '' : '<div class="pp-grdl"><span>옅은 곳</span><span>진한 곳</span></div>'}</div>`
            + (g ? `<label class="pp-sl">👻 진하기<input type="range" data-sfga="${i}:${ppP.grSel.j}" min="0" max="100" step="1" value="${g[1]}"><b>${g[1]}</b></label>` : ''); }
    function grdPaint(i) { const st = stkOf(fltL()), s = st && st.L[i], el = document.querySelector(`#ppProp .pp-grd[data-sfgr="${i}"]`); if (!s || !el || !s.gc) return; el.querySelector('.pp-grdb').style.background = grdBg(s); { const a = el.querySelector('.pp-grda'); if (a) a.innerHTML = grdStops(s, 'a'); } el.querySelector('.pp-grdc').innerHTML = grdStops(s, 'c'); }
    function grdDown(e) {                                                       // 🎨 막대 칸 : 빈 곳 = 더하기 · 끌기 = 자리 · 밖으로 = 빼기 · 색 칸 누르기 = 색 고르기
        const el = e.target.closest('.pp-grd'); if (!el) return false; const row = e.target.closest('.pp-grda, .pp-grdc'); if (!row) return true; e.preventDefault();
        const i = +el.dataset.sfgr, k = row.classList.contains('pp-grda') ? 'a' : 'c', key = k === 'a' ? 'ga' : 'gc', st0 = stkOf(fltL()), s0 = st0 && st0.L[i]; if (!s0) return true;
        const B = el.querySelector('.pp-grdb').getBoundingClientRect(), pOf = x => Math.max(0, Math.min(1, (x - B.left) / B.width)), st = e.target.closest('[data-gs]'); ppP.stkH = 0;
        if (!st) { if (s0[key].length >= 6) { ppSay('칸은 6개까지예요'); return true; } const p = +pOf(e.clientX).toFixed(3); let j = 0; stkEdit(S => { const A = S.L[i][key]; A.push([p, grdV(A, p)]); A.sort((a, b) => a[0] - b[0]); j = A.findIndex(c => c[0] === p); }); ppP.grSel = { i, k, j }; stkProps(); return true; }
        const j = +st.dataset.gs.split(':')[1], A0 = s0[key], lo = j ? A0[j - 1][0] : 0, hi = j < A0.length - 1 ? A0[j + 1][0] : 1, x0 = e.clientX, y0 = e.clientY; let moved = false, out = false; ppP.grSel = { i, k, j };
        const mv = ev => { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 3) moved = true; if (!moved) return; out = A0.length > 2 && Math.abs(ev.clientY - y0) > 30; st.style.opacity = out ? .3 : '';
            if (!out) { const p = +Math.max(lo, Math.min(hi, pOf(ev.clientX))).toFixed(3); stkEdit(S => { S.L[i][key][j][0] = p; }, true); grdPaint(i); } };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
            if (out) { ppP.grSel = null; stkEdit(S => { S.L[i][key].splice(j, 1); }); return; }
            if (!moved && k === 'c') { const inp = document.createElement('input'); inp.type = 'color'; inp.value = A0[j][1]; inp.style.cssText = 'position:fixed;left:' + x0 + 'px;top:' + y0 + 'px;opacity:0;width:1px;height:1px'; document.body.appendChild(inp); ppP.stkH = 0;
                inp.oninput = () => { stkEdit(S => { S.L[i].gc[j][1] = inp.value; }, true); grdPaint(i); }; inp.onchange = inp.onblur = () => { inp.remove(); }; inp.click(); return; }
            stkProps(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); return true; }
    const ppSfQ = (s, d, k) => d.ps.find(x => x[0] === k) || null;
    function laneTick() {                                                       // 화면에 보이는 줄 = 장마다 다시 (빨간 선이 움직여요)
        requestAnimationFrame(laneTick); if (!ppP.on || document.hidden) return; const cs = document.querySelectorAll('#ppProp canvas.pp-mylane'), gs = document.querySelectorAll('#ppProp .pp-grd'); if (!cs.length && !gs.length) return;
        const F = window.StackFx, st = stkOf(fltL()), sc = shpCur(), K = window.ShapeKit;
        gs.forEach(g => { const s = st && st.L[+g.dataset.sfgr], ph = g.querySelector('.pp-grdph'); if (s && ph) ph.style.left = (sfNowOf(s) * 100) + '%'; });   // 🎨 막대 위 지금 자리
        cs.forEach(c => { const d = c.dataset;
            if (d.sftc && st && F) { const [i, k] = d.sftc.split(':'), s = st.L[+i], q = s && ppSfQ(s, F.dOf(s), k); if (!q) return; const nw = sfNowOf(s);
                if (F.isTrk(q)) { const [lo, hi, z, col] = q[2].tr; laneDraw(c, s.v[k], lo, hi, z, col, nw); } else laneDraw(c, s.at[k] && s.at[k].v, q[3], q[4], s.v[k], '#8fd0ff', nw); }
            if (d.shtc && sc && K) { const stp = sc.sh.steps[+d.i], f = stp && K.fOf(stp).find(q => q[0] === d.shtc); if (!f) return; const F2 = shpPosF(f, sc.sh), ts = K.tsOf(sc.sh) * 1000; laneDraw(c, stp.ak && stp.ak[d.shtc] && stp.ak[d.shtc].v, F2[2], F2[3], stp.v[d.shtc], '#8fd0ff', (performance.now() % ts) / ts); } }); }
    function curveEdit(o) {   // 〰 커브 창 : o = { nm, sub, lo, hi, z, col, dec, vals, set, undo, after, now }
        const { nm, lo, hi, z, col, after } = o, lab = ['처음', '¼', '½', '¾', '끝'];
        let vals = o.vals.slice(), pts = [], hand = false, sel = -1, drag = false, last = null, vlo = lo, vhi = hi, raf = 0;
        const fit = () => { [vlo, vhi] = ppMYV(vals, lo, hi, z, o.mh || 0); };
        const live = () => { o.set(vals.map(v => +(+v).toFixed(o.dec))); if (after) after(); };
        const toPts = () => { const n = ppMYE.n; pts = Array.from({ length: n }, (_, i) => { const u = i / n, j = Math.round(u * ppMYN) % ppMYN; return { u, v: vals[j] }; }); sel = -1; };   // 지금 줄에서 점을 고르게 (줄은 그대로)
        const fromPts = () => { const Q = pts.slice().sort((a, b) => a.u - b.u), K = Q.length, at = j => { const q = Q[((j % K) + K) % K]; return { u: q.u + Math.floor(j / K), v: q.v }; };   // 점을 지나는 부드러운 줄 (한 바퀴 이어져요)
            const tan = j => { const a = at(j - 1), b = at(j + 1); return (b.v - a.v) / ((b.u - a.u) || 1e-6); };
            vals = Array.from({ length: ppMYN }, (_, i) => { const u = i / ppMYN; let j = 0; while (j < K && at(j + 1).u <= u) j++; if (at(j).u > u) j--; const a = at(j), b = at(j + 1), w = (b.u - a.u) || 1e-6, t = (u - a.u) / w, t2 = t * t, t3 = t2 * t;
                return ppMcl((2 * t3 - 3 * t2 + 1) * a.v + (t3 - 2 * t2 + t) * w * tan(j) + (-2 * t3 + 3 * t2) * b.v + (t3 - t2) * w * tan(j + 1), lo, hi); }); live(); };
        const W = document.createElement('div'); W.className = 'myed-w';
        W.innerHTML = `<div class="myed" role="dialog"><div class="myed-hd"><b>〰 ${ppEsc(nm)}</b><small>${ppEsc(o.sub || `한 바퀴 동안 · ${lo} ~ ${hi}`)}</small><button type="button" class="myed-x" data-q="no">✕</button></div><canvas class="myed-cv" width="1200" height="460"></canvas>
            <div class="myed-tools"><button type="button" class="pill" data-t="hand">✏️ 손으로 긋기</button><button type="button" class="pill" data-t="soft">🪄 부드럽게</button><button type="button" class="pill" data-t="add">＋ 점 추가</button><button type="button" class="pill" data-t="del">－ 점 빼기</button></div>
            <div class="myed-tools"><span class="hint">점 개수</span><input type="number" class="nb" min="3" max="24" step="1" value="${ppMYE.n}"><span class="hint" style="margin-left:10px">점 움직이기</span><div class="seg"><button type="button" data-xy="0">↕ 위아래만</button><button type="button" data-xy="1">✥ 자유롭게</button></div></div>
            <div class="myed-ft"><div class="myed-out"><span>줄 값</span><code></code></div><button type="button" class="pill" data-q="no">취소</button><button type="button" class="pill on" data-q="ok">✅ 넣기</button></div></div>`;
        const big = W.querySelector('canvas'), cnt = W.querySelector('input.nb'), out = W.querySelector('code');
        const PADY = 30, LX = 90, X = u => LX + u * (big.width - LX - 16), Y = v => PADY + (1 - (v - vlo) / (vhi - vlo)) * (big.height - PADY * 2);
        function paint() { const g = big.getContext('2d'), Wd = big.width, Hd = big.height; g.clearRect(0, 0, Wd, Hd); g.font = '22px Jua, sans-serif'; g.textBaseline = 'middle';
            for (let i = 0; i <= 4; i++) { const v = vlo + (vhi - vlo) * i / 4; g.strokeStyle = Math.abs(v - z) < 1e-9 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.beginPath(); g.moveTo(LX, Y(v)); g.lineTo(Wd - 16, Y(v)); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'right'; g.fillText(String(+v.toFixed(o.dec > 1 ? 2 : 1)), LX - 10, Y(v)); }
            g.textAlign = 'center'; lab.forEach((t, i) => { g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(X(i / 4), PADY); g.lineTo(X(i / 4), Hd - PADY); g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText(t, X(i / 4), Hd - 11); });
            g.save(); g.beginPath(); g.rect(LX, PADY - 14, Wd, Hd - PADY * 2 + 28); g.clip();
            g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); vals.forEach((v, i) => i ? g.lineTo(X((i + .5) / ppMYN), Y(v)) : g.moveTo(X((i + .5) / ppMYN), Y(v))); g.stroke();
            if (!hand) pts.forEach((p, i) => { g.fillStyle = i === sel ? '#ff6f9c' : '#fff'; g.strokeStyle = '#ff6f9c'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.u + .5 / ppMYN), Y(p.v), i === sel ? 13 : 10, 0, Math.PI * 2); g.fill(); g.stroke(); });
            g.restore(); const t = o.now ? o.now() : 0; g.strokeStyle = '#ff5a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), PADY); g.lineTo(X(t), Hd - PADY); g.stroke(); }
        function sync() { W.querySelectorAll('[data-t="hand"]').forEach(b => b.classList.toggle('on', hand)); W.querySelectorAll('[data-xy]').forEach(b => b.classList.toggle('on', (b.dataset.xy === '1') === ppMYE.xy));
            if (document.activeElement !== cnt) cnt.value = ppMYE.n; out.textContent = vals.map(v => +(+v).toFixed(o.dec)).join(', '); paint(); }
        const evp = e => { const r = big.getBoundingClientRect(); return { u: ((e.clientX - r.left) / r.width * big.width - LX) / (big.width - LX - 16), v: ppMcl(vlo + (1 - ((e.clientY - r.top) / r.height * big.height - PADY) / (big.height - PADY * 2)) * (vhi - vlo), lo, hi) }; };
        const near = p => { let b = -1, bd = 1e9; const R = big.getBoundingClientRect(); pts.forEach((q, i) => { const dx = (X(q.u + .5 / ppMYN) - X(p.u)) / big.width * R.width, dy = (Y(q.v) - Y(p.v)) / big.height * R.height, dd = ppMYE.xy ? Math.hypot(dx, dy) : Math.abs(dx); if (dd < bd) { bd = dd; b = i; } }); return bd < (ppMYE.xy ? 26 : 9999) ? b : -1; };
        const move = p => { const q = pts[sel]; q.v = p.v; if (ppMYE.xy) { const S2 = pts.map((x, i) => [x.u, i]).sort((a, b) => a[0] - b[0]), at = S2.findIndex(x => x[1] === sel), K = S2.length, pu = at > 0 ? S2[at - 1][0] : S2[K - 1][0] - 1, nu = at < K - 1 ? S2[at + 1][0] : S2[0][0] + 1;
            q.u = ppMcl(p.u - .5 / ppMYN, Math.max(-.5, pu + .01), Math.min(1.5, nu - .01)); q.u = ((q.u % 1) + 1) % 1; } fromPts(); };
        function stroke(p) { const i = ppMcl(Math.floor(p.u * ppMYN), 0, ppMYN - 1), v = p.v; if (last) { const a = Math.min(last[0], i), b = Math.max(last[0], i); for (let j = a; j <= b; j++) vals[j] = a === b ? v : last[1] + (v - last[1]) * (j - last[0]) / (i - last[0]); } else vals[i] = v; last = [i, v]; live(); }
        big.onpointerdown = e => { try { big.setPointerCapture(e.pointerId); } catch (er) { } const p = evp(e); if (hand) { drag = true; last = null; stroke(p); } else { sel = near(p); drag = sel >= 0; if (drag) move(p); } sync(); };
        big.onpointermove = e => { if (!drag || !e.buttons) return; const p = evp(e); if (hand) stroke(p); else move(p); sync(); };
        big.onpointerup = () => { if (drag && hand) toPts(); drag = false; last = null; fit(); sync(); };
        cnt.oninput = () => { const n = ppMcl(Math.round(+cnt.value || 0), 3, 24); if (n !== ppMYE.n && +cnt.value >= 3) { ppMYE.n = n; toPts(); sync(); } }; cnt.onkeydown = e => e.stopPropagation();
        const close = ok => { W.remove(); cancelAnimationFrame(raf); if (ok) { live(); ppSay('〰 줄에 넣었어요', 1200); } else { o.undo(); if (after) after(); } if (o.done) o.done(); };
        W.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
            if (d.q) { close(d.q === 'ok'); return; }
            if (d.xy) { ppMYE.xy = d.xy === '1'; sync(); return; }
            if (d.t === 'hand') { hand = !hand; if (!hand) toPts(); }
            else if (d.t === 'soft') { const v = vals; vals = v.map((_, i) => (v[(i - 2 + ppMYN) % ppMYN] + 2 * v[(i - 1 + ppMYN) % ppMYN] + 3 * v[i] + 2 * v[(i + 1) % ppMYN] + v[(i + 2) % ppMYN]) / 9); live(); toPts(); }
            else if (d.t === 'add') { ppMYE.n = Math.min(24, ppMYE.n + 1); toPts(); } else if (d.t === 'del') { ppMYE.n = Math.max(3, ppMYE.n - 1); toPts(); }
            sync(); });
        W.onpointerdown = e => { if (e.target === W) close(false); };
        document.body.appendChild(W); fit(); toPts(); sync(); const tick = () => { paint(); raf = requestAnimationFrame(tick); }; if (o.now) tick(); }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppcurve'] = true;
