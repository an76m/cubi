/* 말랑달콤 다이어리 - js/ppbridge.js
   👣 징검다리 창 (도련 12-17 '컴퓨터 - 사용자 - 컴퓨터 · 기존 메뉴는 건들지 않고 징검다리 역할을 하는 사용자 메뉴만 중간에')
   - 그림판 CSS · SVG 블록에서 숫자 · 글자로 넣던 칸 옆 작은 단추 → 이 창에서 그리기 · 고르기 · 슬라이더 → ✅ 넣기 = 결과(길 d · 색 · 값 목록)를 원래 칸에 그대로
   - 원래 칸 · 저장 · 예시보기는 그대로 (값만 같은 모양으로 넣어요) · 잘 아는 사람은 칸에 직접 써도 돼요
   - 창 종류 (ppBridge.open(o) → 약속 = 넣을 값 · 취소 = null)
       path   ✒️ 길 그리기 (점 · 곡선 핸들 · 점 끌기 · 기본 모양 · 🗂️ 벡터 레이어 모양 가져오기) → 길 d
       pts    📍 점 찍기 (곧은 점만 · 기본 모양 · 벡터 모양) → [[x, y] …]
       color  🎨 색 하나 → #rrggbb
       colors 🌈 색 여러 개 (차례) → #a;#b;#c
       nums   🎚 값 여러 개 (슬라이더 · 기본값 고르기) → '1;2' 또는 '1 2'
       kernel 🔍 3 × 3 (기본값 고르기) → '0 -1 0 …'
       choice 🔘 고르기 → 고른 값
   - 좌표 : o.tw × o.th = 넣는 칸의 단위 (종이 px · 상자 px · 0~100 · %) · 벡터 모양은 종이 좌표로 받아서 o.map 으로 바꿔요 ({ox, oy, kx, ky} · 'fit' = 칸에 꽉) */
(function () {
    'use strict';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const r1 = v => Math.round((+v || 0) * 10) / 10, rn = (v, st) => { const d = String(st || 1).split('.')[1]; return +(+v).toFixed(d ? Math.min(4, d.length) : 0); };
    const A0 = (x, y) => ({ x, y, ix: x, iy: y, ox: x, oy: y });
    const isHex = s => /^#[0-9a-f]{6}$/i.test(String(s || '').trim());

    /* ---------- 길 d ↔ 점 ---------- */
    function parseD(d) {                                                       // M L H V C S Q T Z (큰 · 작은 글자) → 조각들 · A 호 = 못 읽어요 (null)
        const tk = String(d || '').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g); if (!tk || !tk.length) return null;
        const subs = []; let i = 0, cmd = '', cx = 0, cy = 0, sub = null, lc = null, lq = null;
        const num = () => { const v = +tk[i++]; if (!isFinite(v)) throw 0; return v; };
        const add = (x, y) => { const a = A0(x, y); sub.pts.push(a); return a; };
        try {
            while (i < tk.length) {
                if (/^[a-zA-Z]$/.test(tk[i])) cmd = tk[i++]; else if (!cmd) return null;
                const C = cmd.toUpperCase(), rel = cmd !== C, bx = rel ? cx : 0, by = rel ? cy : 0;
                if (C === 'Z') { if (sub) { sub.closed = true; const f = sub.pts[0], l = sub.pts[sub.pts.length - 1]; if (sub.pts.length > 1 && Math.hypot(f.x - l.x, f.y - l.y) < .01) { f.ix = l.ix; f.iy = l.iy; sub.pts.pop(); } cx = f.x; cy = f.y; } lc = lq = null; continue; }
                if (C === 'A') return null;
                if (C === 'M') { cx = bx + num(); cy = by + num(); sub = { closed: false, pts: [] }; subs.push(sub); add(cx, cy); cmd = rel ? 'l' : 'L'; lc = lq = null; continue; }
                if (!sub) return null;
                const last = () => sub.pts[sub.pts.length - 1];
                if (C === 'L') { cx = bx + num(); cy = by + num(); add(cx, cy); lc = lq = null; }
                else if (C === 'H') { cx = bx + num(); add(cx, cy); lc = lq = null; }
                else if (C === 'V') { cy = by + num(); add(cx, cy); lc = lq = null; }
                else if (C === 'C' || C === 'S') {
                    const p = last(); let x1, y1; if (C === 'C') { x1 = bx + num(); y1 = by + num(); } else { x1 = lc ? 2 * cx - lc[0] : cx; y1 = lc ? 2 * cy - lc[1] : cy; }
                    const x2 = bx + num(), y2 = by + num(); cx = bx + num(); cy = by + num(); p.ox = x1; p.oy = y1; const a = add(cx, cy); a.ix = x2; a.iy = y2; lc = [x2, y2]; lq = null;
                } else if (C === 'Q' || C === 'T') {
                    const p = last(); let qx, qy; if (C === 'Q') { qx = bx + num(); qy = by + num(); } else { qx = lq ? 2 * cx - lq[0] : cx; qy = lq ? 2 * cy - lq[1] : cy; }
                    const ex = bx + num(), ey = by + num(); p.ox = cx + 2 / 3 * (qx - cx); p.oy = cy + 2 / 3 * (qy - cy); const a = add(ex, ey); a.ix = ex + 2 / 3 * (qx - ex); a.iy = ey + 2 / 3 * (qy - ey); cx = ex; cy = ey; lq = [qx, qy]; lc = null;
                } else return null;
            }
        } catch (e) { return null; }
        const ok = subs.filter(s => s.pts.length); return ok.length ? ok : null;
    }
    const straight = (a, b) => a.ox === a.x && a.oy === a.y && b.ix === b.x && b.iy === b.y;
    function subD(s, f) {
        const p = s.pts; if (!p.length) return ''; const P2 = (x, y) => `${f(x)} ${f(y)}`;
        const seg = (a, b) => straight(a, b) ? ` L ${P2(b.x, b.y)}` : ` C ${P2(a.ox, a.oy)} ${P2(b.ix, b.iy)} ${P2(b.x, b.y)}`;
        let d = 'M ' + P2(p[0].x, p[0].y); for (let i = 1; i < p.length; i++) d += seg(p[i - 1], p[i]);
        if (s.closed && p.length > 1) d += (straight(p[p.length - 1], p[0]) ? '' : seg(p[p.length - 1], p[0])) + ' Z';
        return d;
    }
    const toD = (subs, f = r1) => subs.filter(s => s.pts.length).map(s => subD(s, f)).join(' ');
    const mapA = (a, fx, fy) => ({ x: fx(a.x), y: fy(a.y), ix: fx(a.ix), iy: fy(a.iy), ox: fx(a.ox), oy: fy(a.oy) });
    const mapSubs = (subs, fx, fy) => subs.map(s => ({ closed: s.closed, pts: s.pts.map(a => mapA(a, fx, fy)) }));
    function bbox(subs) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; subs.forEach(s => s.pts.forEach(a => [[a.x, a.y], [a.ix, a.iy], [a.ox, a.oy]].forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }))); return { x0, y0, x1, y1, w: Math.max(1e-6, x1 - x0), h: Math.max(1e-6, y1 - y0) }; }
    function fitTo(subs, tw, th, pad, keep) {                                  // 칸에 맞추기 (keep = 모양 비율 그대로 · 아니면 꽉)
        const b = bbox(subs), W = tw * (1 - pad * 2), H = th * (1 - pad * 2); let kx = W / b.w, ky = H / b.h; if (keep) kx = ky = Math.min(kx, ky);
        const ox = (tw - b.w * kx) / 2, oy = (th - b.h * ky) / 2; return mapSubs(subs, x => ox + (x - b.x0) * kx, y => oy + (y - b.y0) * ky);
    }

    /* ---------- 기본 모양 (단위 상자 · 칸에 맞춰 놓아요) ---------- */
    const C = (x, y, ix, iy, ox, oy) => ({ x, y, ix, iy, ox, oy }), K = .5523;
    const RING = n => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return A0(Math.cos(a), Math.sin(a)); });
    const PRE = {
        heart: { n: '💗 하트', closed: true, pts: [C(150, 100, 150, 60, 150, 60), C(235, 80, 210, 40, 260, 120), C(150, 240, 220, 170, 80, 170), C(65, 80, 40, 120, 90, 40)] },
        star: { n: '⭐ 별', closed: true, pts: Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .45 : 1; return A0(Math.cos(a) * r, Math.sin(a) * r); }) },
        circle: { n: '⚪ 동그라미', closed: true, pts: [C(0, -1, -K, -1, K, -1), C(1, 0, 1, -K, 1, K), C(0, 1, K, 1, -K, 1), C(-1, 0, -1, K, -1, -K)] },
        cloud: { n: '☁️ 구름', closed: true, pts: [C(70, 190, 30, 190, 40, 140), C(105, 120, 75, 115, 115, 75), C(185, 105, 165, 65, 230, 90), C(235, 190, 280, 150, 225, 200)] },
        drop: { n: '💧 물방울', closed: true, pts: [A0(50, 0), C(88, 62, 70, 30, 95, 80), C(50, 100, 80, 100, 20, 100), C(12, 62, 5, 80, 30, 30)] },
        ribbon: { n: '🎀 리본', closed: true, pts: [C(50, 50, 40, 45, 60, 45), C(95, 20, 75, 20, 100, 20), C(95, 80, 100, 80, 75, 80), C(50, 50, 60, 55, 40, 55), C(5, 80, 25, 80, 0, 80), C(5, 20, 0, 20, 25, 20)] },
        wave: { n: '〰️ 물결 길', closed: false, pts: [C(30, 150, 30, 150, 60, 70), C(110, 150, 80, 230, 140, 70), C(190, 150, 160, 230, 220, 70), C(270, 150, 240, 230, 270, 150)] },
        loop: { n: '➰ 빙글 길', closed: false, pts: [C(0, 60, 0, 60, 30, 60), C(60, 40, 45, 60, 75, 20), C(45, 10, 60, 0, 30, 20), C(60, 60, 45, 45, 75, 75), C(120, 40, 100, 70, 120, 40)] }
    };
    const PRE_PT = {
        tri: { n: '🔺 세모', pts: RING(3) }, sq: { n: '⬛ 네모', pts: [A0(0, 0), A0(1, 0), A0(1, 1), A0(0, 1)] }, dia: { n: '🔷 마름모', pts: [A0(.5, 0), A0(1, .5), A0(.5, 1), A0(0, .5)] },
        hex: { n: '⬢ 육각형', pts: RING(6) }, star: { n: '⭐ 별', pts: PRE.star.pts }, arrow: { n: '➡️ 화살표', pts: [A0(0, 35), A0(60, 35), A0(60, 10), A0(100, 50), A0(60, 90), A0(60, 65), A0(0, 65)] },
        zig: { n: '⚡ 지그재그', pts: [A0(0, 60), A0(25, 20), A0(50, 60), A0(75, 20), A0(100, 60)] }, mount: { n: '⛰ 산', pts: [A0(0, 100), A0(35, 20), A0(55, 60), A0(75, 35), A0(100, 100)] }
    };

    /* ---------- 창 ---------- */
    let S = null;
    function shell(o, body) {
        close(null);
        const w = document.createElement('div'); w.id = 'ppBrg'; w.className = 'ppb-wrap';
        w.innerHTML = `<div class="ppb" role="dialog" aria-label="${esc(o.title || '징검다리')}"><div class="ppb-h"><b>👣 ${esc(o.title || '쉽게 정하기')}</b><small>${esc(o.sub || '여기서 정하면 원래 칸에 들어가요')}</small><button type="button" class="ppb-x" data-q="no" title="닫기">✕</button></div>
            <div class="ppb-b">${body}</div>
            <div class="ppb-f"><div class="ppb-out"><span>칸에 들어갈 값</span><code id="ppbOut"></code></div><button type="button" data-q="no">취소</button><button type="button" class="ok" data-q="ok">✅ 넣기</button></div></div>`;
        document.body.appendChild(w);
        w.addEventListener('pointerdown', e => { if (e.target === w) w.dataset.dn = '1'; });
        w.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q && q.dataset.q === 'no') close(null); else if (q && q.dataset.q === 'ok') { const v = S && S.out(); if (v == null) return; close(v); } else if (e.target === w && w.dataset.dn) close(null); w.dataset.dn = ''; });
        w.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(null); } });
        return w;
    }
    function close(v) { const w = document.getElementById('ppBrg'); if (w) w.remove(); if (S && S.res) { const r = S.res; S = null; r(v); } else S = null; }
    const outShow = t => { const o = document.getElementById('ppbOut'); if (o) o.textContent = t.length > 160 ? t.slice(0, 157) + '…' : t; };

    function open(o) {
        return new Promise(res => {
            const k = o.kind;
            if (k === 'path' || k === 'pts') drawUI(o); else if (k === 'color') colorUI(o); else if (k === 'colors') colorsUI(o); else if (k === 'nums') numsUI(o); else if (k === 'kernel') kernelUI(o); else if (k === 'choice') choiceUI(o); else if (k === 'rot') rotUI(o); else { res(null); return; }
            S.res = res;
        });
    }

    /* ✒️ 📍 그리기 창
       - 기본 모양 💗 ⭐ ⚪ = 식으로 그리는 모양 (가운데 · 크기만 바꾸면 그 식 그대로 · 예시보기와 같은 식) · 점을 끌면 그때부터 자유 모양
       - 📐 자리 · 크기 = 슬라이더 (모양 전체 옮기기 · 키우기) · 모양 안쪽을 끌어도 옮겨져요
       - 핸들을 자기 점 위로 끌어다 놓으면 그 핸들만 없어져요 (곧은 선 · 꺾인 점) */
    const R0 = Math.round;
    const FORM = {                                                             // 식 모양 (예시보기 js/padtour.js HT · ST · CIR 와 같은 식)
        heart: (cx, cy, k) => `M ${R0(cx)} ${R0(cy + k * 1.25)} C ${R0(cx - k * 1.6)} ${R0(cy + k * .4)} ${R0(cx - k * .9)} ${R0(cy - k * .6)} ${R0(cx)} ${R0(cy + k * .15)} C ${R0(cx + k * .9)} ${R0(cy - k * .6)} ${R0(cx + k * 1.6)} ${R0(cy + k * .4)} ${R0(cx)} ${R0(cy + k * 1.25)} Z`,
        star: (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p.push(`${R0(cx + Math.cos(a) * q)} ${R0(cy + Math.sin(a) * q)}`); } return 'M ' + p.join(' L ') + ' Z'; },
        circle: (cx, cy, r) => `M ${R0(cx - r)} ${R0(cy)} A ${R0(r)} ${R0(r)} 0 1 1 ${R0(cx + r)} ${R0(cy)} A ${R0(r)} ${R0(r)} 0 1 1 ${R0(cx - r)} ${R0(cy)}`
    };
    const FORM_K = { heart: .2, star: .35, circle: .35 };
    function formSubs(f) {                                                     // 식 모양 → 점 (보여 주기 · 고치기용)
        if (f.pre === 'circle') { const { cx, cy } = f, r = R0(f.s), k = r * K; return [{ closed: true, pts: [C(cx - r, cy, cx - r, cy + k, cx - r, cy - k), C(cx, cy - r, cx - k, cy - r, cx + k, cy - r), C(cx + r, cy, cx + r, cy - k, cx + r, cy + k), C(cx, cy + r, cx + k, cy + r, cx - k, cy + r)].map(a => mapA(a, R0, R0)) }]; }
        return parseD(FORM[f.pre](f.cx, f.cy, f.s)) || [];
    }
    const FORM_MEMO = new Map();                                               // 이 창에서 넣은 식 모양 = 넣은 값 → 자리 · 크기 (다시 열면 슬라이더도 그대로)
    function formOf(o) {                                                       // 칸의 지금 값이 식 모양이면 다시 식 모양으로 (다시 열어도 그대로)
        const v = String(o || '').trim(); if (!v) return null; if (FORM_MEMO.has(v)) return Object.assign({}, FORM_MEMO.get(v)); const n = (v.match(/-?\d+(\.\d+)?/g) || []).map(Number);
        try {
            if (/A/.test(v) && n.length === 16) { const r = n[2], cx = n[0] + r, cy = n[1], f = { pre: 'circle', cx, cy, s: r }; if (FORM.circle(cx, cy, r) === v) return f; }
            if (/L/.test(v) && n.length === 20) { const ys = n.filter((_, i) => i % 2), xs = n.filter((_, i) => !(i % 2)), r = (Math.max(...ys) - Math.min(...ys)) / (1 + Math.cos(Math.PI / 5)), cx = xs[0], cy = n[1] + r;
                for (const d of [0, -.5, .5]) { const f = { pre: 'star', cx, cy: cy + d, s: r }; for (const e of [0, -.5, .5, -1, 1]) { f.s = r + e; if (FORM.star(f.cx, f.cy, f.s) === v) return f; } } }
            if (/C/.test(v) && n.length === 14) { const cx = n[0], k = (n[0] - n[2]) / 1.6, cy = n[1] - k * 1.25;
                for (const e of [0, -.5, .5, -1, 1]) for (const g of [0, -.5, .5, -1, 1]) { const f = { pre: 'heart', cx, cy: cy + g, s: k + e / 1.6 }; if (FORM.heart(f.cx, f.cy, f.s) === v) return f; } }
        } catch (e) { }
        return null;
    }
    function drawUI(o) {
        const pts = o.kind === 'pts', tw = o.tw, th = o.th, sc = Math.min(380 / tw, 340 / th), cw = Math.round(tw * sc), ch = Math.round(th * sc);
        const P = pts ? PRE_PT : PRE, shp = (o.shapes || []).filter(s => s.subs && s.subs.length), canForm = !pts && o.map !== 'fit';
        const PREB = canForm ? [['heart', '💗 하트'], ['star', '⭐ 별'], ['circle', '⚪ 동그라미']].concat(Object.entries(P).filter(([k]) => !['heart', 'star', 'circle'].includes(k)).map(([k, v]) => [k, v.n])) : Object.entries(P).map(([k, v]) => [k, v.n]);
        const fxRow = (k, lb) => `<div class="ppb-row"><b>${lb}</b><input type="range" data-fx="${k}" step="any"><input type="number" class="nb" data-fx="${k}" step="any"></div>`;
        const w = shell(o, `<div class="ppb-draw"><div class="ppb-cvw"><canvas id="ppbCv" width="${cw * 2}" height="${ch * 2}" style="width:${cw}px;height:${ch}px"></canvas><small class="ppb-u">${esc(o.unit || '')}</small></div>
            <div class="ppb-side">
              <b>① 기본 모양</b><div class="ppb-chips">${PREB.map(([k, n]) => `<button type="button" data-pre="${k}">${n}</button>`).join('')}</div>
              <b>② 그림판 벡터 모양 가져오기</b>${shp.length ? `<div class="ppb-chips">${shp.map((s, i) => `<button type="button" data-imp="${i}">${esc(s.name)}</button>`).join('')}${shp.length > 1 && !pts ? '<button type="button" data-imp="all">🧺 벡터 모양 모두</button>' : ''}</div>` : '<p class="ppb-hint">✏️ 벡터 레이어에 그린 모양이 여기 나와요 (펜 · 네모 · 원 · 하트 · 별 …)</p>'}
              <b>③ 직접 그리기 · 고치기</b>
              <p class="ppb-hint">빈 곳 톡 = 점 ${pts ? '' : '· 누른 채 끌기 = 곡선 · 핸들을 점 위로 끌어다 놓으면 그 핸들만 없어져요 '}· 점을 끌면 옮겨요 ${pts ? '' : '· 첫 점을 누르면 닫혀요 · 닫힌 모양 안쪽을 끌면 통째로 옮겨요'}</p>
              <div class="ppb-chips">${pts ? '' : '<button type="button" data-t="new">＋ 새 조각</button><button type="button" data-t="close">⭕ 닫기 · 열기</button>'}<button type="button" data-t="undo">↩ 점 하나 지우기</button><button type="button" data-t="clear">🗑 다 지우기</button></div>
              <div class="ppb-fx" id="ppbFx"><b>📐 자리 · 크기</b>${fxRow('cx', '가로 자리')}${fxRow('cy', '세로 자리')}${fxRow('sz', '크기')}</div>
              ${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}
            </div></div>`);
        const cv = w.querySelector('#ppbCv'), g = cv.getContext('2d');
        let subs = [], cur = 0, drag = null, form = null;
        if (pts && Array.isArray(o.value) && o.value.length) subs = [{ closed: o.closed !== false, pts: o.value.map(p => A0(+p[0] || 0, +p[1] || 0)) }];
        else if (!pts && o.value) { form = canForm && !o.rel ? formOf(o.value) : null;
            if (form) subs = formSubs(form);
            else { const p = parseD(o.value); if (p) subs = o.rel ? mapSubs(p, x => x + tw / 2 - p[0].pts[0].x, y => y + th * .9 - p[0].pts[0].y) : p; else if (String(o.value).trim()) o.warn = '지금 칸의 길은 이 창에서 고칠 수 없는 모양이에요 (A 호 등) · 새로 그리면 바뀌어요'; } }
        if (o.warn) w.querySelector('.ppb-side').insertAdjacentHTML('beforeend', `<p class="ppb-hint warn">⚠️ ${esc(o.warn)}</p>`);
        cur = Math.max(0, subs.length - 1);
        const place = (v, closed) => { const s = [{ closed, pts: v.pts.map(a => Object.assign({}, a)) }]; return o.map === 'fit' ? fitTo(s, tw, th, pts ? 0 : .02, false) : fitTo(s, tw, th, .15, true); };
        const free = () => { form = null; };                                   // 점을 고치면 = 자유 모양
        const fxNow = () => { if (form) return { cx: form.cx, cy: form.cy, sz: form.s }; const live = subs.filter(s => s.pts.length); if (!live.length) return null; const b = bbox(live); return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, sz: Math.max(b.w, b.h) }; };
        function fxSync() {
            const f = fxNow(), box = w.querySelector('#ppbFx'); box.style.visibility = f ? '' : 'hidden'; if (!f) return;   // 자리는 늘 차지해요 (그리는 중에 창이 들썩이지 않게)
            const M = Math.max(tw, th), rg = { cx: [-tw * .25, tw * 1.25], cy: [-th * .25, th * 1.25], sz: [1, form ? M * .75 : M * 2] };
            box.querySelectorAll('[data-fx]').forEach(el => { const k = el.dataset.fx; if (el.type === 'range') { el.min = rg[k][0]; el.max = rg[k][1]; } if (document.activeElement !== el && !(drag && drag.k === 'fx' && drag.el === el)) el.value = rn(f[k], .1); });
        }
        function fxSet(k, v) {
            if (!isFinite(v)) return; const f = fxNow(); if (!f) return;
            if (form) { form[k === 'sz' ? 's' : k] = k === 'sz' ? Math.max(.5, v) : v; subs = formSubs(form); cur = 0; return; }
            const live = subs.filter(s => s.pts.length), dx = k === 'cx' ? v - f.cx : 0, dy = k === 'cy' ? v - f.cy : 0, z = k === 'sz' ? Math.max(.5, v) / f.sz : 1;
            subs = subs.map(s => live.includes(s) ? { closed: s.closed, pts: s.pts.map(a => mapA(a, x => rn(f.cx + (x - f.cx) * z + dx, .1), y => rn(f.cy + (y - f.cy) * z + dy, .1))) } : s);
        }
        function draw() {
            g.setTransform(2 * sc, 0, 0, 2 * sc, 0, 0); g.clearRect(0, 0, tw, th);
            if (o.bg && o.bg.el) try { g.globalAlpha = .35; g.drawImage(o.bg.el, o.bg.x, o.bg.y, o.bg.w, o.bg.h); g.globalAlpha = 1; } catch (e) { g.globalAlpha = 1; }   // 🖼 지금 그림 (흐리게)
            const st = Math.max(tw, th) / 12; g.strokeStyle = '#f1e2e8'; g.lineWidth = 1 / sc; g.beginPath(); for (let x = 0; x <= tw; x += st) { g.moveTo(x, 0); g.lineTo(x, th); } for (let y = 0; y <= th; y += st) { g.moveTo(0, y); g.lineTo(tw, y); } g.stroke();
            subs.forEach((s, si) => {
                if (!s.pts.length) return; const on = si === cur || !!form, p2 = new Path2D(form ? FORM[form.pre](form.cx, form.cy, form.s) : toD([s], v => v)); g.lineJoin = 'round';
                if (s.closed) { g.fillStyle = on ? 'rgba(255,143,177,.28)' : 'rgba(200,170,185,.18)'; g.fill(p2); }
                g.strokeStyle = on ? '#e0457b' : '#c9a3b4'; g.lineWidth = (on ? 2.5 : 1.6) / sc; g.stroke(p2);
                if (!on || form) return; const R = 4.5 / sc;
                s.pts.forEach((a, i) => {
                    if (!pts) [[a.ix, a.iy], [a.ox, a.oy]].forEach(([hx, hy]) => { if (hx === a.x && hy === a.y) return; g.strokeStyle = '#8f9be6'; g.lineWidth = 1 / sc; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(hx, hy); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(hx, hy, R * .8, 0, 7); g.fill(); g.stroke(); });
                    g.fillStyle = i === 0 ? '#ffb347' : '#fff'; g.strokeStyle = '#e0457b'; g.lineWidth = 1.5 / sc; g.fillRect(a.x - R, a.y - R, R * 2, R * 2); g.strokeRect(a.x - R, a.y - R, R * 2, R * 2);
                });
            });
            if (form) { const R = 4.5 / sc; g.fillStyle = '#ffb347'; g.beginPath(); g.arc(form.cx, form.cy, R, 0, 7); g.fill(); }
            const v = out(true); outShow(pts ? (v || []).map(p => p.join(',')).join('  ') : String(v || '')); fxSync();
        }
        function out(peek) {
            const ok = subs.filter(s => s.pts.length > (pts ? 2 : 1));
            if (pts) { const s = subs[0]; if (!s || s.pts.length < (o.closed === false ? 2 : 3)) { if (!peek) alertIn(o.closed === false ? '점을 2개 이상 찍어 주세요' : '점을 3개 이상 찍어 주세요'); return peek ? '' : null; } return s.pts.map(a => [Math.round(a.x), Math.round(a.y)]); }
            if (form) { const d = FORM[form.pre](form.cx, form.cy, form.s); if (!peek) { FORM_MEMO.set(d, Object.assign({}, form)); if (FORM_MEMO.size > 200) FORM_MEMO.delete(FORM_MEMO.keys().next().value); } return d; }
            if (!ok.length) { if (!peek) alertIn('모양을 그리거나 골라 주세요'); return peek ? '' : null; }
            if (o.rel) { const f = ok[0].pts[0]; return toD(mapSubs(ok, x => x - f.x, y => y - f.y)); }
            return toD(ok);
        }
        S = { out: () => out(false) };
        const alertIn = m => { const h = w.querySelector('.ppb-say') || w.querySelector('.ppb-side').appendChild(Object.assign(document.createElement('p'), { className: 'ppb-hint warn ppb-say' })); h.textContent = '⚠️ ' + m; };
        const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * tw, y: (e.clientY - r.top) / r.height * th }; };
        const clamp = p => ({ x: rn(Math.max(-tw * 3, Math.min(tw * 4, p.x)), .1), y: rn(Math.max(-th * 3, Math.min(th * 4, p.y)), .1) });   // 칸 밖 핸들도 (길게 끈 곡선)
        const near = (ax, ay, p) => Math.hypot(ax - p.x, ay - p.y) < 9 / sc;
        function hit(p) {                                                      // 가장 가까운 점 · 핸들 (겹쳐 있어도 누른 곳에 제일 가까운 것)
            const s = subs[cur]; if (!s || form) return null; let best = null, bd = 9 / sc;
            const cand = (x, y, h) => { const d = Math.hypot(x - p.x, y - p.y); if (d < bd || (d === bd && !best)) { bd = d; best = h; } };
            s.pts.forEach((a, i) => { if (!pts && !(a.ox === a.x && a.oy === a.y)) cand(a.ox, a.oy, { i, k: 'o' }); if (!pts && !(a.ix === a.x && a.iy === a.y)) cand(a.ix, a.iy, { i, k: 'i' }); cand(a.x, a.y, { i, k: 'a' }); });
            if (best) return best;
            for (let j = subs.length - 1; j >= 0; j--) if (j !== cur && subs[j].pts.some(a => near(a.x, a.y, p))) return { sub: j };
            return null;
        }
        const inside = p => { const live = subs.filter(s => s.pts.length > 2 && s.closed); if (!live.length && !form) return false; g.setTransform(1, 0, 0, 1, 0, 0); const P2 = new Path2D(form ? FORM[form.pre](form.cx, form.cy, form.s) : toD(live, v => v)), m = new DOMMatrix([2 * sc, 0, 0, 2 * sc, 0, 0]), P3 = new Path2D(); P3.addPath(P2, m); return g.isPointInPath(P3, p.x * 2 * sc, p.y * 2 * sc); };
        cv.addEventListener('pointerdown', e => {
            e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } const p = clamp(pos(e)), h = e.ppbAdd ? null : hit(p);   // ppbAdd = 🎓 예시보기가 '새 점' 이라고 알려 줘요
            if (h && h.sub != null) { cur = h.sub; draw(); return; }
            if (!h && !pts && !e.ppbAdd && inside(p)) { const f = fxNow(); drag = { k: 'move', p0: p, f0: f }; return; }   // 모양 안쪽 = 통째로 옮기기
            if (form) free();                                                  // 식 모양 밖을 누르면 = 그 모양은 점으로 남기고 새 조각
            if (!subs.length) { subs.push({ closed: pts ? o.closed !== false : false, pts: [] }); cur = 0; }
            const s = subs[cur];
            if (!pts && h && h.k === 'a' && h.i === 0 && !s.closed && s.pts.length > 2) { s.closed = true; draw(); return; }
            if (h) { const a = s.pts[h.i]; drag = Object.assign(h, { save: { ix: a.ix, iy: a.iy, ox: a.ox, oy: a.oy } }); return; }
            if (!pts && s.closed) { subs.push({ closed: false, pts: [] }); cur = subs.length - 1; }
            subs[cur].pts.push(A0(p.x, p.y)); drag = { i: subs[cur].pts.length - 1, k: pts ? 'a' : 'n' }; draw();
        });
        cv.addEventListener('pointermove', e => {
            if (!drag) return; const p = clamp(pos(e));
            if (drag.k === 'move') { if (!drag.f0) return; fxSet('cx', drag.f0.cx + p.x - drag.p0.x); const f = fxNow(); if (f) fxSet('cy', drag.f0.cy + p.y - drag.p0.y); draw(); return; }
            const a = subs[cur].pts[drag.i];
            if (drag.k === 'a') { const dx = p.x - a.x, dy = p.y - a.y; a.x += dx; a.y += dy; a.ix += dx; a.iy += dy; a.ox += dx; a.oy += dy; }
            else if (drag.k === 'n' || drag.k === 'o') { if (drag.k === 'n' && Math.hypot(p.x - a.x, p.y - a.y) < 4 / sc) return; a.ox = p.x; a.oy = p.y; a.ix = rn(2 * a.x - p.x, .1); a.iy = rn(2 * a.y - p.y, .1); }
            else if (drag.k === 'i') { a.ix = p.x; a.iy = p.y; a.ox = rn(2 * a.x - p.x, .1); a.oy = rn(2 * a.y - p.y, .1); }
            draw();
        });
        const up = e => {
            if (drag && (drag.k === 'o' || drag.k === 'i') && e && e.clientX != null) { const a = subs[cur].pts[drag.i], p = clamp(pos(e));
                if (near(a.x, a.y, p)) { if (drag.k === 'o') { a.ox = a.x; a.oy = a.y; a.ix = drag.save.ix; a.iy = drag.save.iy; } else { a.ix = a.x; a.iy = a.y; a.ox = drag.save.ox; a.oy = drag.save.oy; } draw(); } }   // 핸들을 점 위로 = 그 핸들만 없애기
            drag = null; };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
        w.querySelector('#ppbFx').addEventListener('input', e => { const k = e.target.dataset.fx; if (!k) return; fxSet(k, +e.target.value); w.querySelectorAll(`#ppbFx [data-fx="${k}"]`).forEach(x => { if (x !== e.target) x.value = e.target.value; }); draw(); });
        w.querySelector('.ppb-side').addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
            if (ds.pre) { if (canForm && FORM[ds.pre]) { const m = Math.min(tw, th); form = { pre: ds.pre, cx: rn(tw / 2, 1), cy: rn(th / 2, 1), s: rn(m * FORM_K[ds.pre], 1) }; subs = formSubs(form); }
                else { const v = P[ds.pre]; subs = place(v, pts ? o.closed !== false : v.closed); free(); } cur = 0; }
            if (ds.imp) { const L = ds.imp === 'all' ? [].concat(...shp.map(s => s.subs)) : shp[+ds.imp].subs; let s = L.map(x => ({ closed: x.closed, pts: x.pts.map(a => Object.assign({}, a)) }));
                if (pts) s = [{ closed: o.closed !== false, pts: s[0].pts.map(a => A0(a.x, a.y)) }];
                const m = o.map; s = m === 'fit' ? fitTo(s, tw, th, pts ? 0 : .02, false) : mapSubs(s, x => ((x - ((m && m.ox) || 0)) * ((m && m.kx) || 1)), y => ((y - ((m && m.oy) || 0)) * ((m && m.ky) || 1)));
                subs = s; cur = 0; free(); }
            if (ds.t === 'new') { if (form) free(); subs.push({ closed: false, pts: [] }); cur = subs.length - 1; }
            if (ds.t === 'close') { if (form) free(); const s = subs[cur]; if (s && s.pts.length > 2) s.closed = !s.closed; }
            if (ds.t === 'undo') { if (form) free(); const s = subs[cur]; if (s) { s.pts.pop(); if (s.pts.length < 3) s.closed = pts ? s.closed : false; if (!s.pts.length && subs.length > 1) { subs.splice(cur, 1); cur = subs.length - 1; } } }
            if (ds.t === 'clear') { subs = []; cur = 0; free(); }
            const say = w.querySelector('.ppb-say'); if (say) say.remove(); draw();
        });
        S.unit = { tw, th }; draw();
    }

    /* 🎨 색 하나 */
    const PAL = ['#ff5d8f', '#ff8fb1', '#ffc2d6', '#ffd23f', '#fff1a8', '#ffb347', '#8fd694', '#c9f2c7', '#5bc0eb', '#b3e5ff', '#8f7ad6', '#e0c8ff', '#ffffff', '#c9b7bf', '#6b4438', '#2e2228'];
    const palH = a => `<div class="ppb-pal">${PAL.map(c => `<button type="button" data-${a}="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
    function colorUI(o) {
        let v = isHex(o.value) ? o.value.trim() : (o.def || '#ff8fb1');
        const w = shell(o, `<div class="ppb-col"><input type="color" id="ppbC" value="${v}"><div class="ppb-sw" id="ppbSw"></div></div>${palH('c')}${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}`);
        const show = () => { w.querySelector('#ppbC').value = v; w.querySelector('#ppbSw').style.background = v; outShow(v); };
        w.querySelector('#ppbC').addEventListener('input', e => { v = e.target.value; show(); });
        w.querySelector('.ppb-pal').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { v = b.dataset.c; show(); } });
        S = { out: () => v }; show();
    }
    /* 🌈 색 여러 개 */
    function colorsUI(o) {
        let L = String(o.value || '').split(';').map(s => s.trim()).filter(isHex); if (L.length < 2) L = ['#ffb3d9', '#b3e5ff', '#ffb3d9'];
        const w = shell(o, `<div class="ppb-strip" id="ppbStrip"></div><div id="ppbRows"></div><button type="button" class="ppb-plus" data-a="add">＋ 색 더하기</button>${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}`);
        function draw() {
            w.querySelector('#ppbRows').innerHTML = L.map((c, i) => `<div class="ppb-row"><b>${i + 1}</b><input type="color" data-i="${i}" value="${c}"><button type="button" data-a="up" data-i="${i}"${i ? '' : ' disabled'}>▲</button><button type="button" data-a="dn" data-i="${i}"${i < L.length - 1 ? '' : ' disabled'}>▼</button><button type="button" data-a="del" data-i="${i}"${L.length > 2 ? '' : ' disabled'}>✕</button></div>`).join('');
            w.querySelector('#ppbStrip').style.background = `linear-gradient(90deg, ${L.join(', ')})`; outShow(L.join(';'));
        }
        w.querySelector('.ppb-b').addEventListener('input', e => { const i = e.target.dataset.i; if (i != null) { L[+i] = e.target.value; w.querySelector('#ppbStrip').style.background = `linear-gradient(90deg, ${L.join(', ')})`; outShow(L.join(';')); } });
        w.querySelector('.ppb-b').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const i = +b.dataset.i, a = b.dataset.a;
            if (a === 'add') L.push(L[L.length - 1]); if (a === 'del') L.splice(i, 1); if (a === 'up' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]]; if (a === 'dn' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]]; draw(); });
        S = { out: () => L.join(';') }; draw();
    }
    /* 🎚 값 여러 개 · 하나 · 둘 */
    function numsUI(o) {
        const fixed = o.items && o.items.length, sep = o.sep || ';', rg = o.range || [0, 100, 1];
        const it = i => fixed ? o.items[i] : { lb: `${i + 1}번째`, min: rg[0], max: rg[1], step: rg[2] };
        let L = String(o.value == null ? '' : o.value).split(sep === ' ' ? /[\s,]+/ : /\s*;\s*/).map(s => s.trim()).filter(s => s !== '' && isFinite(+s)).map(Number);
        const need = fixed ? o.items.length : Math.max(o.min || 2, 1);
        if (fixed) L = o.items.map((x, i) => isFinite(L[i]) ? L[i] : x.def != null ? x.def : x.min); else if (L.length < need) L = (o.def || Array.from({ length: need }, (_, i) => rg[0] + (rg[1] - rg[0]) * i / Math.max(1, need - 1))).slice();
        const w = shell(o, `${o.presets && o.presets.length ? `<b class="ppb-t">기본값 고르기</b><div class="ppb-chips">${o.presets.map(([n], i) => `<button type="button" data-p="${i}">${esc(n)}</button>`).join('')}</div>` : ''}<div id="ppbRows"></div>${fixed ? '' : '<button type="button" class="ppb-plus" data-a="add">＋ 값 더하기</button>'}${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}`);
        const txt = () => L.map((v, i) => rn(v, it(i).step)).join(sep);
        function draw() {
            w.querySelector('#ppbRows').innerHTML = L.map((v, i) => { const x = it(i); return `<div class="ppb-row"><b>${esc(x.lb)}</b><input type="range" data-i="${i}" min="${x.min}" max="${x.max}" step="${x.step}" value="${v}"><input type="number" class="nb" data-i="${i}" step="${x.step}" value="${rn(v, x.step)}">${x.u ? `<s>${esc(x.u)}</s>` : ''}${fixed ? '' : `<button type="button" data-a="del" data-i="${i}"${L.length > (o.min || 2) ? '' : ' disabled'}>✕</button>`}</div>`; }).join('');
            outShow(txt());
        }
        w.querySelector('.ppb-b').addEventListener('input', e => { const i = e.target.dataset.i; if (i == null) return; L[+i] = isFinite(+e.target.value) ? +e.target.value : 0; w.querySelectorAll(`#ppbRows [data-i="${i}"]`).forEach(x => { if (x !== e.target && x.tagName === 'INPUT') x.value = e.target.type === 'range' ? rn(L[+i], it(+i).step) : L[+i]; }); outShow(txt()); });
        w.querySelector('.ppb-b').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.p != null) { L = String(o.presets[+b.dataset.p][1]).split(sep === ' ' ? /\s+/ : /\s*;\s*/).map(Number); if (fixed) L = L.slice(0, o.items.length); draw(); return; }
            const i = +b.dataset.i; if (b.dataset.a === 'add') L.push(L[L.length - 1]); if (b.dataset.a === 'del') L.splice(i, 1); draw(); });
        S = { out: txt }; draw();
    }
    /* 🔄 돌기 (각도 + 도는 중심) */
    function rotUI(o) {
        const n = String(o.value == null ? '' : o.value).trim().split(/[\s,]+/).map(Number), W = o.W, H = o.H;
        let a = isFinite(n[0]) ? n[0] : 0, mode = n.length >= 3 && n.slice(0, 3).every(isFinite) ? (n[1] === W / 2 && n[2] === H / 2 ? 'paper' : 'own') : 'shape', x = mode === 'own' ? n[1] : R0(W / 2), y = mode === 'own' ? n[2] : R0(H / 2);
        const row = (k, lb, mn, mx, st, u) => `<div class="ppb-row" data-rr="${k}"><b>${lb}</b><input type="range" data-r="${k}" min="${mn}" max="${mx}" step="${st}"><input type="number" class="nb" data-r="${k}" step="${st}">${u ? `<s>${u}</s>` : ''}</div>`;
        const w = shell(o, `${row('a', '돌기', -720, 720, 1, '°')}<p class="ppb-hint">360 = 한 바퀴</p><b class="ppb-t">어디를 축으로 돌까요?</b><div class="ppb-chips big" id="ppbRm"><button type="button" data-m="shape">🎯 도형 가운데</button><button type="button" data-m="paper">📄 종이 가운데</button><button type="button" data-m="own">📍 직접 정하기</button></div>${row('x', '축 가로', 0, W, 1)}${row('y', '축 세로', 0, H, 1)}<p class="ppb-hint">🎯 도형 가운데 = 블록의 '도형 가운데를 축으로' 를 따라요</p>`);
        const txt = () => mode === 'shape' ? String(a) : mode === 'paper' ? `${a} ${R0(W / 2)} ${R0(H / 2)}` : `${a} ${x} ${y}`;
        function draw() { w.querySelectorAll('#ppbRm [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode)); w.querySelectorAll('[data-rr="x"], [data-rr="y"]').forEach(r => { r.style.display = mode === 'own' ? '' : 'none'; });
            w.querySelectorAll('[data-r]').forEach(el => { if (document.activeElement !== el) el.value = { a, x, y }[el.dataset.r]; }); outShow(txt()); }
        w.querySelector('.ppb-b').addEventListener('input', e => { const k = e.target.dataset.r; if (!k) return; const v = isFinite(+e.target.value) ? +e.target.value : 0; if (k === 'a') a = v; if (k === 'x') x = v; if (k === 'y') y = v; draw(); });
        w.querySelector('.ppb-b').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; draw(); } });
        S = { out: txt }; draw();
    }
    /* 🔍 3 × 3 */
    const KER = [['✨ 선명하게', '0 -1 0 -1 5 -1 0 -1 0'], ['✏️ 테두리 따기', '-1 -1 -1 -1 8 -1 -1 -1 -1'], ['🪨 볼록 새김', '-2 -1 0 -1 1 1 0 1 2'], ['☁️ 부드럽게 (나누기 9)', '1 1 1 1 1 1 1 1 1'], ['↔ 가로 테두리', '-1 -1 -1 0 0 0 1 1 1'], ['😐 그대로', '0 0 0 0 1 0 0 0 0']];
    function kernelUI(o) {
        let L = String(o.value || '').split(/[\s,]+/).filter(s => s !== '').map(Number); if (L.length !== 9 || L.some(v => !isFinite(v))) L = KER[0][1].split(' ').map(Number);
        const w = shell(o, `<b class="ppb-t">기본값 고르기</b><div class="ppb-chips">${KER.map(([n], i) => `<button type="button" data-p="${i}">${n}</button>`).join('')}</div><b class="ppb-t">가운데 칸 = 그 점 · 둘레 칸 = 이웃 점을 얼마나 섞을까</b><div class="ppb-ker" id="ppbK"></div>${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}`);
        const draw = () => { w.querySelector('#ppbK').innerHTML = L.map((v, i) => `<input type="number" step="0.5" data-i="${i}" value="${v}"${i === 4 ? ' class="mid"' : ''}>`).join(''); outShow(L.join(' ')); };
        w.querySelector('.ppb-b').addEventListener('input', e => { const i = e.target.dataset.i; if (i != null) { L[+i] = isFinite(+e.target.value) ? +e.target.value : 0; outShow(L.join(' ')); } });
        w.querySelector('.ppb-b').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { L = KER[+b.dataset.p][1].split(' ').map(Number); draw(); } });
        S = { out: () => L.join(' ') }; draw();
    }
    /* 🔘 고르기 */
    function choiceUI(o) {
        let v = o.value; const w = shell(o, `<div class="ppb-chips big">${o.choices.map(([val, n]) => `<button type="button" data-v="${esc(val)}" class="${val === v ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>${o.note ? `<p class="ppb-hint">💡 ${esc(o.note)}</p>` : ''}`);
        w.querySelector('.ppb-b').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; v = b.dataset.v; w.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); outShow(v); });
        S = { out: () => v == null || v === '' ? o.choices[0][0] : v }; outShow(v || '');
    }

    window.ppBridge = { open, close: () => close(null), parseD, toD, fitTo, FORM, unit: () => S && S.unit };   // unit = 그리기 창 칸 크기 (🎓 예시보기가 캔버스 자리를 셈해요)
})();
