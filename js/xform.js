/* 말랑달콤 다이어리 - js/xform.js
   🕹 조절 틀 하나 (도련 12-20 '픽셀 · 벡터 · 도형 · 모션 · CSS · SVG 조절자 다 똑같이') : 시안 = 작업_1220_조절자시안/조절자_시안.html
   - 🔴 모서리 = 돌리기 (Shift = 15° 씩) · 🔵 변 어디든 = 크기 (늘 가운데 기준 = − · + 양쪽 똑같이 · 도련 12-20) · 안쪽 = 옮기기
   - 🔗 쇠사슬 = 켜짐 : 가로 · 세로 같은 비율 / 꺼짐 : 잡은 변 방향 (그 축) 만 · Shift = 누르는 동안 반대로 · 틀 위 단추 (6개 툴 같은 값 · 이 기기에 기억)
   - 틀 F = { cx, cy, w, h, r } (종이 px · r = 도) · k = 화면 1px 이 종이 몇 px (손잡이 · 잡는 폭은 화면 크기로)
   - 쓰는 곳 : js/padpaint.js (픽셀 ➰ 떼어 낸 그림 · ✒️ 벡터 · 💠 도형 · 🧩 CSS 상자 · 🌀 SVG 도형) · js/motion.js (🎬 층)
   - 그리기 · 계산만 (저장 없음 · 쇠사슬 켜짐/꺼짐만 localStorage) */
(function () {
    'use strict';
    if (window.XForm) return;
    const D2R = Math.PI / 180, VIS = 56, ZONE = 20, CHAIN_UP = 30;   // 보이는 틀 최소 (화면 px) · 잡는 폭 · 쇠사슬 단추 높이
    let lock = true; try { lock = localStorage.getItem('mallang-xf-lock') !== '0'; } catch (e) { /* 저장 못 해도 켜짐 */ }
    const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const toL = (F, p) => rot(p[0] - F.cx, p[1] - F.cy, -(F.r || 0) * D2R);
    const toW = (F, q) => { const [x, y] = rot(q[0], q[1], (F.r || 0) * D2R); return [F.cx + x, F.cy + y]; };
    const half = (F, k) => ({ hw: Math.max(Math.abs(F.w), VIS * k) / 2, hh: Math.max(Math.abs(F.h), VIS * k) / 2 });
    /* 어디를 잡았나 (p = 종이 px [x, y] 또는 {x, y}) */
    function hit(F, p, k) {
        if (!F) return null; p = Array.isArray(p) ? p : [p.x, p.y]; k = k || 1;
        const [x, y] = toL(F, p), { hw, hh } = half(F, k), ax = Math.abs(x), ay = Math.abs(y), z = ZONE * k / 2;
        const [bx, by] = toW(F, [0, -hh - CHAIN_UP * k]); if (Math.hypot(p[0] - bx, p[1] - by) < 14 * k) return { k: 'chain' };
        if (Math.abs(ax - hw) < z * 1.4 && Math.abs(ay - hh) < z * 1.4) return { k: 'rot' };
        if (ax > hw - z && ax < hw + z && ay < hh - z * .4) return { k: 'edge', ax: 'x' };
        if (ay > hh - z && ay < hh + z && ax < hw - z * .4) return { k: 'edge', ax: 'y' };
        if (ax < hw && ay < hh) return { k: 'move' };
        return null;
    }
    /* 끌기 시작 → 끄는 동안 새 틀 (D = start 가 준 것) */
    function start(F, p, H) { p = Array.isArray(p) ? p : [p.x, p.y]; return { F0: Object.assign({}, F), H, p0: p, a0: Math.atan2(p[1] - F.cy, p[0] - F.cx) }; }
    function move(D, p, o) {
        p = Array.isArray(p) ? p : [p.x, p.y]; o = o || {}; const F0 = D.F0, F = Object.assign({}, F0), H = D.H;
        if (H.k === 'move') { F.cx = F0.cx + p[0] - D.p0[0]; F.cy = F0.cy + p[1] - D.p0[1]; }
        else if (H.k === 'rot') { let a = (F0.r || 0) + (Math.atan2(p[1] - F0.cy, p[0] - F0.cx) - D.a0) / D2R; if (o.shift) a = Math.round(a / 15) * 15; a = ((a + 180) % 360 + 360) % 360 - 180; F.r = Math.round(a * 10) / 10; }
        else if (H.k === 'edge') {   // 🔵 가운데 기준 = 양쪽 똑같이 · 🔗 = 같은 비율 (Shift = 반대로)
            const lk = (o.lock != null ? o.lock : lock) !== !!o.shift, [lx, ly] = toL(F0, p), mn = o.min || 4;
            if (H.ax === 'x') { F.w = Math.max(mn, Math.abs(lx) * 2); if (lk && F0.w) F.h = Math.max(mn, F0.h * F.w / F0.w); }
            else { F.h = Math.max(mn, Math.abs(ly) * 2); if (lk && F0.h) F.w = Math.max(mn, F0.w * F.h / F0.h); } }
        return F;
    }
    /* 틀 F0 → F1 = 점 옮기기 (가운데 · 돌기 · 가로 세로 배) */
    function map(F0, F1) { const sx = F0.w ? F1.w / F0.w : 1, sy = F0.h ? F1.h / F0.h : 1; return (x, y) => { const [lx, ly] = toL(F0, [x, y]); return toW(F1, [lx * sx, ly * sy]); }; }
    const CH_ON = 'M9 15l6-6 M10.5 6.5l1.2-1.2a3.5 3.5 0 015 5l-1.2 1.2 M13.5 17.5l-1.2 1.2a3.5 3.5 0 01-5-5l1.2-1.2', CH_OFF = 'M10.5 6.5l1.2-1.2a3.5 3.5 0 015 5l-1.2 1.2 M13.5 17.5l-1.2 1.2a3.5 3.5 0 01-5-5l1.2-1.2 M4 4l3 3 M20 20l-3-3';
    const P_ON = new Path2D(CH_ON), P_OFF = new Path2D(CH_OFF);
    /* 그리기 (x = 2d 붓 · 종이 px 좌표 그대로) · o.c = 선 색 · o.live = 지금 끄는 중 (Shift 반대 보이기) */
    function draw(x, F, k, o) {
        if (!F) return; o = o || {}; k = k || 1; const { hw, hh } = half(F, k), c = o.c || '#e0679a', lk = o.shift ? !lock : lock, small = Math.abs(F.w) < VIS * k || Math.abs(F.h) < VIS * k;
        x.save(); x.translate(F.cx, F.cy); x.rotate((F.r || 0) * D2R);
        x.strokeStyle = c; x.lineWidth = 1.6 * k; x.setLineDash(small ? [4 * k, 4 * k] : []); x.strokeRect(-hw, -hh, hw * 2, hh * 2); x.setLineDash([]);
        x.fillStyle = '#fff'; x.lineWidth = 2 * k;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { x.beginPath(); x.arc(sx * hw, sy * hh, 5 * k, 0, 7); x.fill(); x.stroke(); });
        const pill = (cx, cy, w, h) => { x.beginPath(); const r = Math.min(w, h) / 2; if (x.roundRect) x.roundRect(cx - w / 2, cy - h / 2, w, h, r); else x.rect(cx - w / 2, cy - h / 2, w, h); x.fill(); x.stroke(); };
        pill(-hw, 0, 6 * k, 18 * k); pill(hw, 0, 6 * k, 18 * k); pill(0, -hh, 18 * k, 6 * k); pill(0, hh, 18 * k, 6 * k);
        x.lineWidth = 1.6 * k; x.beginPath(); x.moveTo(0, -hh - 6 * k); x.lineTo(0, -hh - (CHAIN_UP - 13) * k); x.stroke();
        x.translate(0, -hh - CHAIN_UP * k); x.rotate(-(F.r || 0) * D2R); x.fillStyle = lk ? '#fff0f5' : '#fff'; x.strokeStyle = lk ? c : '#c9b2bb'; x.lineWidth = 2 * k; x.beginPath(); x.arc(0, 0, 13 * k, 0, 7); x.fill(); x.stroke();
        x.scale(.75 * k, .75 * k); x.translate(-12, -12); x.strokeStyle = lk ? c : '#b9a3ad'; x.lineWidth = 2.6; x.lineCap = 'round'; x.stroke(lk ? P_ON : P_OFF);
        x.restore();
    }
    const ROTC = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><path d="M20 9a8 8 0 1 0 1 7" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/><path d="M20 9a8 8 0 1 0 1 7" fill="none" stroke="#c2457a" stroke-width="2.4" stroke-linecap="round"/><path d="M15 9h6V3" fill="none" stroke="#c2457a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')}") 13 13, crosshair`;
    function cursor(F, H) { if (!H) return ''; if (H.k === 'rot') return ROTC; if (H.k === 'chain') return 'pointer'; if (H.k === 'move') return 'move'; const a = (((F.r || 0) + (H.ax === 'y' ? 90 : 0)) % 180 + 180) % 180; return a < 22.5 || a >= 157.5 ? 'ew-resize' : a < 67.5 ? 'nwse-resize' : a < 112.5 ? 'ns-resize' : 'nesw-resize'; }
    const say = H => H.k === 'rot' ? '⟳ 돌리기' : H.k === 'edge' ? (lock ? '🔗 같은 비율로 크기' : H.ax === 'x' ? '↔ 가로만 (양쪽 똑같이)' : '↕ 세로만 (양쪽 똑같이)') : '';
    window.XForm = { hit, start, move, map, draw, cursor, say, toL, toW, half,
        get lock() { return lock; }, set lock(v) { lock = !!v; try { localStorage.setItem('mallang-xf-lock', lock ? '1' : '0'); } catch (e) { /* 이 기기에 못 적어도 그대로 */ } },
        toggle() { this.lock = !lock; return lock; } };
})();
