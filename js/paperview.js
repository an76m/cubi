/* 말랑달콤 다이어리 - js/paperview.js
   🧻 그림판 종이 보기 한 벌 (도련 12-14 '겉모습뿐 아니라 내부 기능도 통일')
   - 쓰는 곳 = 🎨 그림판 js/padpaint.js (픽셀 · 벡터 · CSS · SVG) + 🎬 모션 js/motion.js (같은 페이지 · 1821) — 둘 다 이 파일 하나로 움직여요
   - 보기 V = { W, H (종이 css 크기) · base (맞춤 배율) · z (확대 · base 에 곱해요) · px, py (판 안 종이 왼쪽 위) · rot (돌림 · 라디안) }
     → 종이 transform = translate(px,py) · 종이 가운데 기준 rotate(rot) · scale(base × z)
   - 손 : 🖱 휠 = 그 자리 확대 · 🖱 가운데 단추 끌기 = 옮기기 · ✋ 손바닥 (또는 스페이스 누른 채) 끌기 = 옮기기
          👆👆 손가락 두 개 = 옮기기 + 확대 + 돌리기 (아이패드 · 0° · 90° 근처면 딱 붙어요)
   - 판 크기가 바뀌면 (칸 끌기 · 창 크기) = 종이 크기 그대로 · 판 가운데 기준 자리 그대로 (watch)
   - 맞춤 = 판에 꽉 · 돌림 0 */
(function () {
    'use strict';
    const ZMIN = .25, ZMAX = 8, SNAP = 4 * Math.PI / 180;
    const K = V => V.base * V.z;
    function fwd(V, x, y) {                       // 종이 점 → 판 안 점
        const k = K(V), r = V.rot || 0, cx = V.W * k / 2, cy = V.H * k / 2, dx = x * k - cx, dy = y * k - cy, c = Math.cos(r), s = Math.sin(r);
        return { x: V.px + cx + dx * c - dy * s, y: V.py + cy + dx * s + dy * c };
    }
    function inv(V, x, y) {                       // 판 안 점 → 종이 점
        const k = K(V), r = V.rot || 0, cx = V.W * k / 2, cy = V.H * k / 2, dx = x - V.px - cx, dy = y - V.py - cy, c = Math.cos(-r), s = Math.sin(-r);
        return { x: (cx + dx * c - dy * s) / k, y: (cy + dx * s + dy * c) / k };
    }
    function css(V) {
        const k = K(V), r = V.rot || 0, cx = V.W * k / 2, cy = V.H * k / 2;
        return r ? `translate(${V.px}px, ${V.py}px) translate(${cx}px, ${cy}px) rotate(${r}rad) translate(${-cx}px, ${-cy}px) scale(${k})` : `translate(${V.px}px, ${V.py}px) scale(${k})`;
    }
    function pin(V, p, sx, sy) { const q = fwd(V, p.x, p.y); V.px += sx - q.x; V.py += sy - q.y; }   // 종이 점 p 가 판 (sx, sy) 에 오게
    function zoomAt(V, f, sx, sy, w, h) {         // sx, sy = 판 안 점 (없으면 가운데)
        if (sx == null) { sx = w / 2; sy = h / 2; }
        const p = inv(V, sx, sy); V.z = Math.max(ZMIN, Math.min(ZMAX, V.z * f)); pin(V, p, sx, sy);
    }
    function fit(V, w, h, pad) {                  // 맞춤 = 판에 꽉 · 돌림 0
        pad = pad == null ? 30 : pad; V.bw = w; V.bh = h; V.base = Math.min((w - pad) / V.W, (h - pad) / V.H); V.z = 1; V.rot = 0; V.px = (w - V.W * V.base) / 2; V.py = (h - V.H * V.base) / 2;
    }
    function setK(V, k, w, h) {                   // 배율 k (화면 px / 종이 px) · 판 가운데에 · 돌림 0 (📏 실제 크기)
        V.bw = w; V.bh = h; V.rot = 0; V.z = k / V.base; V.px = (w - V.W * k) / 2; V.py = (h - V.H * k) / 2;
    }
    function tourBar(p) {                         // 🎓 예시 보기 조절 막대 한 벌 (도련 12-15 '모션 메뉴는 지우고 하나를 같이') : 그림판 js/padtour.js (p='pt') · 모션 js/motion.js (p='tr') · 모양 = css/padpaint.css .pt-bar
        return `<div id="${p}Bar" class="pt-bar"><b id="${p}T"></b><span id="${p}N"></span><button type="button" data-${p}="play">⏸</button><button type="button" data-${p}="next" title="다음 한 걸음">⏭</button><button type="button" data-${p}="again" title="처음부터">↺</button><button type="button" data-${p}="slow" title="느리게">🐢</button><button type="button" data-${p}="fast" title="빠르게">🐇</button><button type="button" data-${p}="follow" title="반짝이는 곳을 내가 눌러요">✋ 따라 하기</button><button type="button" data-${p}="stop">✕ 끝내기</button></div>`;
    }
    function snapRot(r) { const q = Math.PI / 2, n = Math.round(r / q); return Math.abs(r - n * q) < SNAP ? n * q : r; }

    /* 판 el 에 손 달기 · o = { V: () => 보기, skip = 손 안 쓰는 곳 (css 선택자) · apply () · hand () = ✋ 켜짐 · space () · cancel () = 그리던 것 버리기 (손가락 둘째가 닿으면) } */
    function attach(el, o) {
        const local = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left - el.clientLeft, y: e.clientY - r.top - el.clientTop }; };   // 판 안 (테두리 빼고)
        const T = new Map(); let pan = null, two = null;
        el.addEventListener('wheel', e => { e.preventDefault(); const p = local(e); zoomAt(o.V(), e.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y); o.apply(); }, { passive: false });
        el.addEventListener('pointerdown', e => {
            if (e.target.closest && e.target.closest('button, input, select, textarea, label, a' + (o.skip ? ', ' + o.skip : ''))) return;   // 단추 · 막대 위는 손 안 써요
            if (e.pointerType === 'touch') {
                T.set(e.pointerId, local(e));
                if (T.size === 2) {                // 👆👆 둘째 손가락 = 그리던 것 버리고 손으로
                    if (o.cancel) o.cancel(); pan = null; const [a, b] = [...T.values()], V = o.V(), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
                    two = { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x), z: V.z, rot: V.rot || 0, p: inv(V, m.x, m.y) };
                    try { el.setPointerCapture(e.pointerId); } catch (er) {} e.stopImmediatePropagation(); e.preventDefault(); return;
                }
                if (T.size > 2) { e.stopImmediatePropagation(); return; }
            }
            if (e.button === 1 || (e.button === 0 && ((o.hand && o.hand()) || (o.space && o.space())))) {
                const V = o.V(); pan = { id: e.pointerId, x: e.clientX, y: e.clientY, px: V.px, py: V.py }; try { el.setPointerCapture(e.pointerId); } catch (er) {}
                e.stopImmediatePropagation(); e.preventDefault();
            }
        }, true);
        el.addEventListener('pointermove', e => {
            if (T.has(e.pointerId)) T.set(e.pointerId, local(e));
            if (two && T.size >= 2) {
                const [a, b] = [...T.values()], V = o.V(), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
                V.z = Math.max(ZMIN, Math.min(ZMAX, two.z * (Math.hypot(b.x - a.x, b.y - a.y) || 1) / two.d)); V.rot = snapRot(two.rot + Math.atan2(b.y - a.y, b.x - a.x) - two.a); pin(V, two.p, m.x, m.y); o.apply();
                e.stopImmediatePropagation(); return;
            }
            if (two) { e.stopImmediatePropagation(); return; }
            if (pan && e.pointerId === pan.id) { const V = o.V(); V.px = pan.px + e.clientX - pan.x; V.py = pan.py + e.clientY - pan.y; o.apply(); e.stopImmediatePropagation(); }
        }, true);
        const end = e => {
            T.delete(e.pointerId);
            if (two) { if (!T.size) two = null; e.stopImmediatePropagation(); return; }
            if (pan && e.pointerId === pan.id) { pan = null; e.stopImmediatePropagation(); }
        };
        el.addEventListener('pointerup', end, true); el.addEventListener('pointercancel', end, true);
        el.style.touchAction = 'none';
        return { busy: () => !!(pan || two) };
    }
    /* 판 크기가 바뀌면 = 종이 크기 그대로 · 가운데 기준 자리 그대로 (처음 크기가 생길 때 = first ()) */
    function watch(el, o) {                       // V.bw · V.bh = 종이를 마지막으로 놓았을 때 판 크기 (fit · setK 가 적어요)
        const ro = new ResizeObserver(() => {
            const nw = el.clientWidth, nh = el.clientHeight, V = o.V(); if (!nw || !nh || !V) return;
            if (!V.bw || !V.bh) { if (o.first) o.first(); return; }
            if (nw === V.bw && nh === V.bh) return; V.px += (nw - V.bw) / 2; V.py += (nh - V.bh) / 2; V.bw = nw; V.bh = nh; o.apply();
        });
        ro.observe(el); return ro;
    }
    window.PaperView = { tourBar, fwd, inv, css, zoomAt, fit, setK, attach, watch, K, ZMIN, ZMAX };
})();
