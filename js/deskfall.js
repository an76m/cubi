/* 말랑달콤 다이어리 - js/deskfall.js
   🍎 소품을 공중에서 놓으면 아래로 떨어져요 (도련 01-01 시안 189) : 🛍️ 봉투에서 꺼내 놓을 때 · 🛠 책상 꾸미기에서 놓을 때 · 📔 다이어리 · 바인더 · 스티커첩도 (도련 01-02 · js/deskvol.js dkvDrop · dkvPlace)
   쓰는 부품 : desk · deskitem · desktouch · roomdark
   - 놓일 곳 = 바로 아래 면(선반 · 서랍장 · 받침대) · 🧺 담는 소품 안 · 없으면 책상 · 벽에 다는 것과 깔개 · 상품공방에서 '떨어지기' 를 끈 소품 (소품.float · 도련 01-02) 은 안 떨어져요
   - 저장은 놓는 순간 한 번 (놓일 자리로) → 떨어지는 동안은 그림만 움직여요 · 닿으면 계산 끝 */
(function () {
    const FALL_FPS = 20, FALL_G = 5200, FOOT = DESK_EDGE.back + 40, NEAR = 24;   // 1초에 몇 번 · 빠르기(px/초²) · 책상에 놓이는 줄 · 면보다 조금 아래에 놓아도 그 면 위
    const live = new Map(), num = (el, k) => parseFloat(el.style[k]) || 0;
    /* 놓일 세로 자리 (top) · 떨어질 일이 없으면 null */
    function floorOf(el, riders) {
        if (el.classList.contains('wall') || el.classList.contains('flat') || dkDef(el).float || dkItemBox(el)) return null;
        const h = num(el, 'height'), b = num(el, 'top') + h, cx = num(el, 'left') + num(el, 'width') / 2, mine = new Set(riders || []);
        const lay = el.classList.contains('p-lay'), foot = lay ? Math.max(FOOT, DESK_EDGE.back + h) : FOOT;   // 🛏 눕힌 책 = 책 전체가 책상 위에 (벽에 걸치지 않게)
        if (b >= (lay ? foot - NEAR : DESK_EDGE.back + 10)) return null;                               // 이미 책상 위
        const L = deskSurfs(el).filter(s => !mine.has(s.el) && cx >= s.x0 && cx <= s.x1 && s.y >= b - NEAR).map(s => ({ in: s.y, y: s.y }));
        if (!dkIsBox(el)) document.querySelectorAll('#deskStage .desk-item').forEach(o => {
            if (o === el || mine.has(o) || !dkIsBox(o)) return;
            const x = num(o, 'left'), w = num(o, 'width'), t = num(o, 'top'), H = num(o, 'height'), [m0, m1, m2] = dkDef(o).mouth, y = t + H * m2 / 100;
            if (cx >= x + w * m0 / 100 && cx <= x + w * m1 / 100 && y >= b - NEAR) L.push({ in: y, y: t + H - 3 });
        });
        const to = L.sort((p, q) => p.in - q.in)[0];
        return Math.round((to ? to.y : foot) - h);
    }
    function end(el) {
        const f = live.get(el); if (!f) return; live.delete(el);
        f.all.forEach(r => { r.o.style.top = (f.to + r.d) + 'px'; });
        if (el.isConnected) { dkLayers(); deskTipPlace(); if (window.rdKick) rdKick(f.all.map(r => r.o)); }
    }
    let run = false;
    function frame(now) {
        live.forEach((f, el) => {
            if (!el.isConnected) { live.delete(el); return; }
            const st = 1 / FALL_FPS; f.t += Math.min(.1, (now - (f.last || now)) / 1000); f.last = now;
            let mv = false; while (f.t >= st - .004) { f.t -= st; f.y += f.v * st + FALL_G / 2 * st * st; f.v += FALL_G * st; mv = true; }
            if (f.y >= f.to) end(el); else if (mv) f.all.forEach(r => { r.o.style.top = (f.y + r.d) + 'px'; });
        });
        if (live.size) requestAnimationFrame(frame); else run = false;
    }
    /* 놓은 소품을 놓일 자리로 (자리 · 앞뒤 순서는 바로 정하고) → 떨어지기 시작하는 함수를 돌려줘요 (저장한 뒤에 불러요) */
    window.dkFall = function (el, riders) {
        const to = floorOf(el, riders); if (to === null) return () => {};
        const y0 = num(el, 'top'), all = [el].concat(riders || []).map(o => ({ o, d: num(o, 'top') - y0 }));
        all.forEach(r => { r.o.style.top = (to + r.d) + 'px'; });
        return () => {
            if (!el.isConnected || to <= y0 || calmMotion()) { dkLayers(); deskTipPlace(); return; }
            all.forEach(r => { r.o.style.top = (y0 + r.d) + 'px'; });
            live.set(el, { y: y0, to, v: 0, t: 0, all }); if (window.rdKick) rdKick(all.map(r => r.o));
            if (!run) { run = true; requestAnimationFrame(frame); }
        };
    };
    window.dkFallTo = floorOf;                                                // 놓일 자리만 (저장하기 전에)
    window.dkFallEnd = el => live.forEach((f, k) => { if (!el || f.all.some(r => r.o === el)) end(k); });   // 떨어지는 중에 다시 잡으면 = 바로 놓인 자리
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskfall'] = true;
