/* 말랑달콤 다이어리 - js/padtour.js
   💡 그림판 예시 보기 (도련 11-19 · 1305 · 1306 예시 바꿈 : ✨ 가만히 9 (그림 · 곡선로는 어려운 것) + 🎬 움직이는 9 (실험)) : 글 대신 · 예시를 고르면 진짜 그림판에서 마우스가 움직이며 메뉴를 눌러 만드는 과정을 보여 줘요
   - 🧩 CSS · 🌀 SVG · 🔗 섞기 × 초급 · 중급 · 고급 (예시 = 공식 기능을 이렇게 쓴다는 순서 · 기능 목록에는 안 섞여요)
   - 연습 종이 (js/padpaint.js ppTourHook) : 지금 그림은 보관 → 빈 종이에서 만들고 → 끝나면 늘 원래 그림으로 (결과는 가져가지 않아요 · 도련 11-19)
   - 조절 : ⏸ 멈춤 · ▶ 이어서 · ⏭ 다음 한 걸음 · ↺ 처음부터 · 🐢 🐇 빠르기 · ✋ 따라 하기 (반짝이는 곳을 내가 눌러요)
   - 걸음 = { c: 누를 곳 } · { v: 칸, val: 값 } · { pick: 고르는 칸, opt: 글자 } · { drag: [[가로, 세로] 비율 …] 또는 함수 } · { tap: 칸, at: [가로, 세로] 비율 = 색 띠 · 밝기 판 } · { say: 말풍선 }
     누를 곳 · 칸 = css 선택자 (그때그때 찾아요 · 오른쪽 칸은 다시 그려지니까) 또는 함수
   ⚠ 그림판 메뉴 (data-m · data-cb · data-sbel · data-sbb · data-cf) 를 바꾸면 여기도 · tests/t_padtour.py 가 예시마다 끝까지 돌려 봐요 */
(function () {
    'use strict';
    const $ = s => document.querySelector(s);
    const M = m => `#ppBarX [data-m="${m}"]`, PT = t => `#ppTools [data-t="${t}"]`;
    const W = () => (window.ppTest ? ppTest().W : 900), H = () => (window.ppTest ? ppTest().H : 1200);
    /* 📐 스티커 종류마다 종이 크기가 달라요 (도련 11-19 · 1313) : 예시는 속지(900 × 1269) 기준으로 만들고 · 지금 종이에 맞게 줄여 가운데에 놓아요
       S = 줄이는 비율 · D / DH = 크기 (속지 폭 · 높이의 몇 배) · X / Y = 자리 (속지에서 몇 %) · Z = CSS px 값 · 상자 자리 (BOX) 도 같이 */
    const LW = 900, LH = 1269, CY = .45;
    const S = () => Math.min(W() / LW, H() / (LH * .55), 1);
    const D = f => LW * S() * f, DH = f => LH * S() * f;
    const X = f => W() / 2 + (f - .5) * LW * S(), Y = f => H() / 2 + (f - CY) * LH * S();
    const Z = n => () => Math.round(n * S() * 10) / 10, ZF = n => () => Math.round(n / S() * 1000) / 1000;   // ZF = 노이즈 촘촘함 (작은 종이일수록 촘촘하게)
    const star = () => { const w = W(), h = H(), cx = X(.5), cy = Y(.4), R = D(.28), r = R * .45, p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; p.push(`${Math.round(cx + Math.cos(a) * q)} ${Math.round(cy + Math.sin(a) * q)}`); } return 'M ' + p.join(' L ') + ' Z'; };
    const heart = () => { const w = W(), h = H(), cx = X(.5), y = Y(.28), s = D(.3), R = n => Math.round(n); return `M ${R(cx)} ${R(y + s * 1.25)} C ${R(cx - s * 1.6)} ${R(y + s * .4)} ${R(cx - s * .9)} ${R(y - s * .6)} ${R(cx)} ${R(y + s * .15)} C ${R(cx + s * .9)} ${R(y - s * .6)} ${R(cx + s * 1.6)} ${R(y + s * .4)} ${R(cx)} ${R(y + s * 1.25)} Z`; };

    const R = Math.round, HT = (cx, cy, k) => `M ${R(cx)} ${R(cy + k * 1.25)} C ${R(cx - k * 1.6)} ${R(cy + k * .4)} ${R(cx - k * .9)} ${R(cy - k * .6)} ${R(cx)} ${R(cy + k * .15)} C ${R(cx + k * .9)} ${R(cy - k * .6)} ${R(cx + k * 1.6)} ${R(cy + k * .4)} ${R(cx)} ${R(cy + k * 1.25)} Z`;
    const TOUR = [];   // 💡 예시 = 아래에서 넣어요 (⚡ 모양 · ⚡ 패턴 · 🪄 필터 · 🎬 모션 · 🧩 CSS · 🌀 SVG 예시 = ../격리/CSS_SVG)
    /* 💠 모양 예시 (도련 12-25 '예시보기 완성' · 새 메뉴 그대로) : 자료 = ShapeKit.REC (옛 적기 그대로 읽어 새 차례로 바꿔요)
       재료 단추 (💠 모양 · 🔲 무늬) → 블록 안 ▾ 어떤 모양 → 🎨 블록 안 색 → 막대 · 고르기 · 종이 위 점 끌기 · ∩ = 🔗 겹치기 블록 · 🫧 말랑 붙이기 = 말랑 블록 · 🌈 · 면 · 선 · 알갱이 · 반짝이 · 투명도 = 꾸미기 블록
       옛 🔲 패턴 예시 ('src' 모양 → 'new' 줄 · 'use' 가져오기) = 줄마다 ＋ 새 모양 · 가져올 모양의 부품을 그 모양 안에 그대로 · 칸 · 색 블록은 그 밑에 */
    const SHT = t => `#ppTools [data-shp="${t}"]`, ON = q => `#ppProp .pp-shcard.on ${q}`, SHK = k => ON(`input[data-shk="${k}"]`), SRCB = k => `#ppTools [data-src="${k}"]`;
    const COLB = (c, say) => { c = String(c).toLowerCase(); return (window.ppColBase || []).includes(c) ? { c: ON(`[data-bc="${c}"]`), say: say || '' } : { v: ON('input[data-bcx]'), val: c, say: say || '' }; };   // 🎨 블록 안 색 줄
    function shpGroups(R) {   // 옛 적기 → 모양 묶음 [{ c, say, s: [[부품, 값, 말풍선, 손잡이, 색]] }]
        const K = window.ShapeKit, cp = o => JSON.parse(JSON.stringify(o)), G = [], SRC = []; let g = null;
        const isP = t => K.P[t] && K.P[t].prim && K.P[t].cat === '놓기';
        if (R.kit !== 'pat') { R.s.forEach(([t, v, say, hand, col]) => { if (t === 'new') { g = { c: v, say, s: [], col: v }; G.push(g); return; } const q = [t, v, say, hand, col]; if (g.col && isP(t) && !col) { q[4] = g.col; g.col = null; } g.s.push(q); }); return G; }
        R.s.forEach(([t, v, say, hand]) => { if (t === 'src') { g = { c: v, s: [] }; SRC.push(g); return; } if (t === 'new') { g = { c: v, say, s: [], row: 1 }; G.push(g); return; } g.s.push([t, v, say, hand]); });
        return G.map(g => { const o = { c: g.c, say: g.say, s: [] }, mu = g.s.some(q => K.P[q[0]] && K.P[q[0]].cat === '무늬'); let fill = false, nMu = 0;
            g.s.forEach(([t, v, say, hand]) => {
                if (t === 'fill') { fill = true; if (!mu) o.s.push(['box', { w: 1600, h: 1600 }, say || '■ 큰 네모 = 종이 가득 바탕', null, g.c]); return; }
                if (t === 'use') { const refs = v.ref === '*' || v.ref == null ? SRC.map((x, k) => k) : [v.ref]; refs.forEach((r, n) => { const S = SRC[r]; if (!S) return; let col = S.c; if (n) o.s.push(['_brk']);
                        S.s.forEach(([t2, v2, s2, h2], k) => { const q = [t2, cp(v2), n || k ? '' : (say || '💠 모양을 그대로 놓아요'), h2]; if (col && isP(t2)) { q[4] = col; if (!n) col = null; } o.s.push(q); }); });   // 둘째 모양부터 = 부품마다 그 모양 색
                    if (v.x || v.y) o.s.push(['xf', { dx: v.x || 0, dy: v.y || 0 }, '✋ 살짝 옆으로']); return; }
                if (K.P[t] && K.P[t].cat === '무늬') { o.s.push([t, v, say, hand, nMu ? g.c : g.c]); if (nMu++) o.s.push(['_in', {}, '🔗 겹치기 = 두 무늬가 겹친 곳만']); return; }
                o.s.push([t, v, say, hand]); });
            { const L = o.s, cat = q => K.P[q[0]] && K.P[q[0]].cat, a = L.findIndex(q => cat(q) === '다르게' || cat(q) === '색'), b = L.findIndex((q, k) => k > a && K.P[q[0]] && K.P[q[0]].tile);   // ▦ 칸 먼저 (다르게 · 색은 칸이 있어야 · 없으면 네모 칸이 저절로 생겨요)
                if (a >= 0 && b > a) L.splice(a, 0, L.splice(b, 1)[0]); }
            return o; });
    }
    function shpSteps(R) {
        const K = window.ShapeKit, cp = o => JSON.parse(JSON.stringify(o)), T = () => window.ppShpTour, out = [{ c: M('gshp'), say: '💠 모양 = 재료를 놓고 블록을 쌓아요' }];
        const isP = t => K.P[t] && K.P[t].prim && K.P[t].cat === '놓기', isMu = t => K.P[t] && K.P[t].cat === '무늬';
        const SL = (t, v, base, hand) => { const p = K.P[t], tgt = Object.assign(cp(base), v), cov = new Set();
            (hand || []).forEach(id => { const h = (p.hd ? p.hd(tgt) : []).find(q => q.id === id); if (!h) return; const tmp = cp(base); h.set(tmp, h.p); Object.keys(tmp).forEach(k => { if (tmp[k] !== base[k]) cov.add(k); }); });
            (p.sel || []).forEach(([k]) => { if (v[k] != null && v[k] !== base[k]) out.push({ c: ON(`[data-shs="${k}"][data-v="${v[k]}"]`), say: '' }); });
            Object.keys(v).forEach(k => { if (k === 'mode' || k === 'sk' || cov.has(k) || (p.sel || []).some(q => q[0] === k) || !(p.f || []).some(f => f[0] === k) || v[k] === base[k]) return; out.push({ v: SHK(k), val: v[k], say: '' }); });
            if (v.txt != null && v.txt !== base.txt) out.push({ v: ON('textarea[data-shtxt]'), val: v.txt, say: '🔤 글자를 써요' });
            (hand || []).forEach(id => out.push({ drag: () => T() ? [T().h(id), T().h(id, tgt)] : [[.5, .5], [.5, .5]], say: '👆 종이 위 점을 끌어요' })); };
        const MIX_IN = say => [{ c: SHT('mix'), say: say || '🔗 겹치기' }, { c: ON('[data-dd$=":b"]'), say: '' }, { c: ON('[data-mxb="all"]'), say: '' }, { c: ON('[data-mxkv="in:0"]'), say: '겹친 곳만' }];
        shpGroups(R).forEach((g, gi) => {
            if (gi) out.push({ c: '.pp-lyb [data-l="shp"]', say: g.say || '＋ 새 모양 = 새 💠 모양 레이어' }); else if (g.say) out.push({ say: g.say });
            let sk = 0, last = null;
            const soft = () => { if (sk > 0) out.push({ c: SHT('soft'), say: '🫧 말랑 = 붙은 곳이 말랑하게 이어져요' }, { v: SHK('k'), val: sk, say: '' }); sk = 0; };
            g.s.forEach(([t, v, say, hand, col]) => { v = v || {};
                if (!isP(t)) soft(); if (t === '_brk') return;
                if (t === '_in') { out.push({ c: SHT('mix'), say: say || '' }, { c: ON('[data-mxkv="in:0"]'), say: '' }); return; }
                if (isP(t) || isMu(t)) { if (t === 'text') out.push({ c: SRCB('txt'), say: say || '' }); else out.push({ c: SRCB(isMu(t) ? 'mu' : 'shape'), say: say || '' }, { c: ON('[data-dd$=":src"]'), say: '' }, { c: ON(`[data-srcsw="${t}"]`), say: '' });
                    if (col) out.push(COLB(col)); SL(t, v, K.P[t].d, hand); last = [t, Object.assign(cp(K.P[t].d), v)];
                    if (v.sk) sk = Math.max(sk, v.sk); if (v.mode === '∩ 겹친 곳') out.push(...MIX_IN('🔗 겹치기 = 겹친 곳만 남겨요')); return; }
                if (t === 'set') { if (last) { out.push({ say }); SL(last[0], v, last[1]); } return; }
                if (t === 'crv') { out.push({ c: SRCB('crv'), say: say || '' }, COLB(v.c, '🎨 선 색'), { v: SHK('w'), val: v.w, say: '선 굵기' }, { c: ON('[data-cbt="curve"]'), say: '〰 곡선 도구 = 손으로 쓱 그으면 매끈한 곡선' }, { drag: v.pts, say: '👆 종이 위에 그어요' }); last = null; return; }   // 〰 곡선 블록 (옛 베지어 예시 = 곡선 도구로)
                if (t === 'grad') { const GD = (id, q, s2) => ({ drag: () => T() ? [T().gh(id), T().at(q)] : [[.5, .5], [.5, .5]], say: s2 || '' });
                    out.push({ c: SHT('kgrad'), say: '🌈 꾸미기 · 그라데이션' }, { c: ON(`[data-shgk="${v.k || 'lin'}"]`), say: v.k === 'rad' ? '◎ 원형' : v.k === 'free' ? '✦ 자유 점 = 색 점마다 그 색' : '↕ 선형 = 모양 색 → 끝 색' });
                    if (v.c2) out.push(COLB(v.c2, '🎨 끝 색'));
                    if (v.a) out.push(GD('a', v.a, '👆 시작 점')); if (v.b) out.push(GD('b', v.b, '👆 끝 점')); if (v.c) out.push(GD('c', v.c, '👆 가운데')); if (v.f) out.push(GD('f', v.f, '👆 빛'));
                    if (v.r) out.push({ drag: () => { const s0 = window.ppTest && ppTest().sel, gr = s0 && s0.sh.gr; return T() && gr ? [T().gh('r'), T().at([gr.c[0] + v.r, gr.c[1]])] : [[.5, .5], [.5, .5]]; }, say: '👆 크기' });
                    (v.pts || []).forEach(([x, y, c], n) => { if (n >= 2) out.push({ c: ON('[data-shgadd]'), say: n === 2 ? '＋ 색 점 더' : '' }); out.push({ c: ON(`[data-shgp="${n}"]`), say: '' }, COLB(c), GD('p' + n, [x, y], n ? '' : '👆 색 점을 끌어요')); });
                    return; }
                if (t === 'look') { if (v.fl || v.lw || v.lc) { out.push({ c: SHT('kline'), say: '✒️ 꾸미기 · 면 · 선' }); if (v.fl) out.push({ c: ON(`[data-shs="fl"][data-v="${v.fl === 'both' ? '면 + 선' : '선'}"]`), say: '' }); if (v.lw) out.push({ v: SHK('lw'), val: v.lw, say: '' }); if (v.lc) out.push(COLB(v.lc, '🎨 선 색')); }
                    if (v.pg != null) out.push({ c: SHT('kgrain'), say: '✨ 알갱이 = 색이 모래처럼 섞여요' }, { v: SHK('a'), val: v.pg, say: '' });
                    if (v.ps != null) out.push({ c: SHT('kspark'), say: '✨ 반짝이' }, { v: SHK('a'), val: v.ps, say: '' });
                    if (v.op != null) out.push({ c: SHT('kop'), say: '투명도' }, { v: SHK('a'), val: v.op, say: '' }); return; }
                if (t === 'cols') { v.forEach((c, n) => { if (n >= 2) out.push({ c: ON('[data-pcadd]'), say: n === 2 ? '＋ 색 하나 더' : '' }); out.push({ c: ON(`[data-pslot="${n}"]`), say: n ? '' : '🎨 색 차례 = 칸을 고르고 색' }, COLB(c)); }); return; }
                out.push({ c: SHT(t), say: say || '' }); SL(t, v, K.P[t].d, hand); last = [t, Object.assign(cp(K.P[t].d), v)]; });
            soft(); });
        out.push({ say: '완성! 블록의 👁 로 한 단계씩 꺼 보면 원리가 보여요' });
        return out.filter(Boolean);
    }
    if (window.ShapeKit) ShapeKit.REC.forEach(R => TOUR.push({ R, m: 's', g: 'gshp', lv: R.lv, e: R.e, k: 'gshp-' + R.k, n: R.n, d: R.d, get s() { return this._s || (this._s = shpSteps(R)); } }));   // 💠 모양 예시 (옛 패턴 예시도 여기 · 12-25)
    /* 🪄 필터 예시 (도련 12-23 · 12-25 새 부품) = 💠 모양으로 그림 하나 → 🪄 필터 모드에서 부품을 하나씩 쌓고 값을 바꿔요 (부품 · 값 이름 = js/stackfx.js D) · 미리보기 = img/ptv/fx-*.webp
       걸음 자료 [부품, { 값 }, { 값 이름: 〰 · 🧩 달기 }, 말풍선, 🔗 몇 걸음 앞 층] · 값이 처음 값과 같으면 안 바꿔요 */
    /* 🎞 움직임 줄 48칸 (도련 12-26 새 필터 = 타임라인 줄 · 막대 이름 → 커브) : RAMP 처음 → 끝 · WAVE 오갔다 · FLICK 깜박 · FN 그대로 */
    const N48 = f => Array.from({ length: 48 }, (_, j) => Math.round(f(j / 48) * 1000) / 1000);
    const RAMP = (a, b) => N48(u => a + (b - a) * u), WAVE = (a, b, n = 1) => N48(u => a + (b - a) * (.5 - .5 * Math.cos(Math.PI * 2 * n * u))), FLICK = (a, b, n = 8) => N48(u => { const k = Math.floor(u * n), h = Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1; return a + (b - a) * h; });
    const WINDP = Array.from({ length: 25 }, (_, j) => { const u = j / 24; return [Math.round((.18 + .64 * u) * 1000) / 1000, Math.round((.37 - .035 * Math.sin(u * Math.PI * 2.2)) * 1000) / 1000]; });   // 🌸 바람길 = 글자 위 물결 (모션 꽃잎 예시)
    const MOT = {"heart_sq":[0,1.3,2.5,3.5,4.3,4.8,5,4.8,4.3,3.5,2.5,1.3,0,-1.3,-2.5,-3.5,-4.3,-4.8,-5,-4.8,-4.3,-3.5,-2.5,-1.3,0,1.3,2.5,3.5,4.3,4.8,5,4.8,4.3,3.5,2.5,1.3,0,-1.3,-2.5,-3.5,-4.3,-4.8,-5,-4.8,-4.3,-3.5,-2.5,-1.3],"heart_sc":[1.6,34.4,61.3,81.4,95.6,104.0,108.5,109.9,108.9,106.4,103.5,101.1,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0],"bear_dy":[0.0,-3.3,-6.2,-8.9,-10.8,-12.0,-12.5,-12.0,-10.8,-8.9,-6.2,-3.3,0.0,3.3,6.2,8.9,10.8,12.0,12.5,12.0,10.8,8.9,6.2,3.3,0.0,-3.3,-6.2,-8.9,-10.8,-12.0,-12.5,-12.0,-10.8,-8.9,-6.2,-3.3,0.0,3.3,6.2,8.9,10.8,12.0,12.5,12.0,10.8,8.9,6.2,3.3],"bear_rot":[4,4,3.9,3.7,3.5,3.2,2.8,2.4,2,1.5,1,0.5,0,-0.5,-1,-1.5,-2,-2.4,-2.8,-3.2,-3.5,-3.7,-3.9,-4,-4,-4,-3.9,-3.7,-3.5,-3.2,-2.8,-2.4,-2,-1.5,-1,-0.5,0,0.5,1,1.5,2,2.4,2.8,3.2,3.5,3.7,3.9,4],"holo_dy":[0.0,-1.6,-3.3,-4.8,-6.2,-7.6,-8.9,-9.8,-10.8,-11.5,-12.0,-12.3,-12.5,-12.3,-12.0,-11.5,-10.8,-9.8,-8.9,-7.6,-6.2,-4.8,-3.3,-1.6,0.0,1.6,3.3,4.8,6.2,7.6,8.9,9.8,10.8,11.5,12.0,12.3,12.5,12.3,12.0,11.5,10.8,9.8,8.9,7.6,6.2,4.8,3.3,1.6],"holo_sc":[1.6,32.9,57.6,75.4,87.3,94.6,98.4,99.8,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0,100.0],"snow_dy":[0.0,-1.2,-2.5,-3.6,-4.7,-5.8,-6.6,-7.5,-8.1,-8.6,-9.0,-9.2,-9.4,-9.2,-9.0,-8.6,-8.1,-7.5,-6.6,-5.8,-4.7,-3.6,-2.5,-1.2,0.0,1.2,2.5,3.6,4.7,5.8,6.6,7.5,8.1,8.6,9.0,9.2,9.4,9.2,9.0,8.6,8.1,7.5,6.6,5.8,4.7,3.6,2.5,1.2],"petal_rot":[0,0.5,1,1.5,2,2.4,2.8,3.2,3.5,3.7,3.9,4,4,4,3.9,3.7,3.5,3.2,2.8,2.4,2,1.5,1,0.5,0,-0.5,-1,-1.5,-2,-2.4,-2.8,-3.2,-3.5,-3.7,-3.9,-4,-4,-4,-3.9,-3.7,-3.5,-3.2,-2.8,-2.4,-2,-1.5,-1,-0.5],"jelly_sq":[0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6,0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6],"jelly_tdx":[46.8,46.3,45.2,43.2,40.6,37.1,33.1,28.5,23.4,17.9,12.2,6.1,0.0,-6.1,-12.2,-17.9,-23.4,-28.5,-33.1,-37.1,-40.6,-43.2,-45.2,-46.3,-46.8,-46.3,-45.2,-43.2,-40.6,-37.1,-33.1,-28.5,-23.4,-17.9,-12.2,-6.1,0.0,6.1,12.2,17.9,23.4,28.5,33.1,37.1,40.6,43.2,45.2,46.3],"jelly_tdy":[0.0,2.7,5.3,7.8,10.1,12.3,14.4,16.1,17.6,18.7,19.7,20.1,20.3,20.1,19.7,18.7,17.6,16.1,14.4,12.3,10.1,7.8,5.3,2.7,0.0,-2.7,-5.3,-7.8,-10.1,-12.3,-14.4,-16.1,-17.6,-18.7,-19.7,-20.1,-20.3,-20.1,-19.7,-18.7,-17.6,-16.1,-14.4,-12.3,-10.1,-7.8,-5.3,-2.7],"jelly_tsq":[0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6,0,1.6,3,4.2,5.2,5.8,6,5.8,5.2,4.2,3,1.6,0,-1.6,-3,-4.2,-5.2,-5.8,-6,-5.8,-5.2,-4.2,-3,-1.6]};   // 🎬 모션 예시 줄 48칸 (도구/시험도구/모션.html EX_DATA 그대로)
    const MFLY = [[96, 210], [103.1, 218.7], [114.5, 232.1], [125.9, 244.2], [137.2, 254.4], [151.5, 263.6], [162.9, 267.7], [174.2, 268.8], [185.6, 266.8], [197, 262.2], [208.4, 255.2], [219.7, 246.6], [231.1, 237], [242.5, 227.3], [253.9, 218.2], [268.1, 208.9], [279.5, 203.8], [290.9, 201.3], [302.3, 201.9], [313.6, 205.5], [325, 212], [336.4, 221.3], [347.8, 232.7], [359.1, 245.6], [370.5, 259.4], [384.8, 276.6], [396.1, 289.3], [407.5, 300.4], [418.9, 309.3], [426, 313.7]], MMAG = [[256.0, 142.0], [302.4, 151.9], [340.7, 179.7], [364.4, 220.8], [369.4, 267.9], [354.7, 313.0], [323.0, 348.2], [279.7, 367.5], [232.3, 367.5], [189.0, 348.2], [157.3, 313.0], [142.6, 267.9], [147.6, 220.8], [171.3, 179.7], [209.6, 151.9], [256.0, 142.0], [256.0, 163.0], [310.7, 331.2], [167.6, 227.3], [344.4, 227.3], [201.3, 331.2], [256.0, 163.0]];   // 〰 모션 예시 길 (무대 512 px)
    const ONE = (c, k = 100) => ({ gc: [[0, c], [1, c]], ga: [[0, k], [1, k]] });   // 🎨 한 색 막대 (색 띠 = 이 색으로 물들여요)
    const HEART = [[0.5, 0.347], [0.514, 0.311], [0.541, 0.285], [0.581, 0.273], [0.624, 0.284], [0.658, 0.315], [0.67, 0.358], [0.658, 0.403], [0.624, 0.445], [0.581, 0.484], [0.541, 0.519], [0.514, 0.55], [0.5, 0.581], [0.486, 0.55], [0.459, 0.519], [0.419, 0.484], [0.376, 0.445], [0.342, 0.403], [0.33, 0.358], [0.342, 0.315], [0.376, 0.284], [0.419, 0.273], [0.459, 0.285], [0.486, 0.311], [0.5, 0.347]];
    /* 🪄 필터 예시 = 레이어 줄 여러 개 : rows 차례대로 · back = 원본 뒤 · op = 이 층 진하기 · bl 섞는 법
       걸음 자료 [부품, { 값 (_du = ⏱ 시간) }, { pre 빠른 시작 · paper 종이 손잡이 값 · tr 타임라인 줄 · at 막대 움직임 · gc/ga 막대 칸 · pp 종이에 긋는 길 }, 말풍선, 🔗 몇 걸음 앞 층] */
    const FXR = [
        { k: 'ice', e: '🧊', n: '얼음판 반사', d: '얼음판 · 비친 그림 (원본 뒤) · 얼음 금 = 💠 보로노이 무늬를 가져와요 (원본 앞) · 줄 3개', mu: [['voronoi', { k: '선만', n: 36, gap: 1.5 }, '#ffffff', '💠 얼음 금 재료 = 보로노이 무늬 (선만)']], src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, op: .75, say: '🪄 줄 하나 = 비친 그림 (원본 뒤)', st: [['mirror', { d: 1, x: .7 }, null, '🪞 거울 · 위아래 = 아래로 비춰요'], ['nwarp', { k: 2, z: 8, a: .006 }, null, '🫠 휘기 · 울퉁불퉁 = 살짝 일렁'], ['grad', {}, ONE('#cfe8ff', 40), '🌈 색 띠 = 얼음빛'], ['rect', { k: 1, x: .5, y: .86, w: .76, h: .4, s: .05 }, null, '⬜ 도형 안만 · 타원 = 얼음판 안만']] },
            { back: 1, op: .8, say: '🪄 줄 둘 = 얼음판 (원본 뒤)', st: [['solid', { c: '#cfe6fa' }, null, '🟪 얼음판 색'], ['rect', { k: 1, x: .5, y: .86, w: .92, h: .4, s: .06 }]] },
            { op: .8, say: '🪄 줄 셋 = 얼음 금 (원본 앞)', st: [['lay', {}, null, '🗂 모양 레이어 가져오기 = 얼음 금'], ['rect', { k: 1, x: .5, y: .86, w: .88, h: .38, s: .06 }]] }] },
        { k: 'snow', e: '❄️', n: '눈 내리는 날', d: '푸른 저녁 (원본 뒤) · 떨어지는 눈 · 쌓인 눈 (원본 앞) · 줄 3개', src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, op: .4, say: '🪄 푸른 저녁 하늘 (원본 뒤)', st: [['solid', { c: '#9fb8e0' }], ['rect', { k: 1, x: .5, y: .45, w: .84, h: 1, s: .08 }]] },
            { say: '🪄 떨어지는 눈 (원본 앞)', st: [['emit', {}, { pre: 0 }, '✨ 알갱이 뿜기 · ❄️ 눈 = 빠른 시작']] },
            { say: '🪄 쌓인 눈 (원본 앞)', st: [['face', { w: 0, s: .25 }, null, '🌗 윗면만 = 눈 쌓일 곳'], ['ring', { a: -.03, b: .01, s: .01 }, null, '◌ 테두리 가까이만'], ['grad', {}, ONE('#ffffff'), '🌈 색 띠 = 하얗게']] }] },
        { k: 'fire', e: '🔥', n: '불꽃', d: '💠 구름 무늬를 가져와 위로 흘려요 · 불꽃 (원본 뒤) · 불빛 (원본 앞) · 줄 2개', mu: [['cloud', { s: 60, t: .42 }, '#ffffff', '💠 불꽃 재료 = 구름 무늬']], src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, say: '🪄 불꽃 = 원본 뒤', st: [['lay', {}, null, '🗂 모양 레이어 가져오기 = 구름 무늬'], ['tl', {}, { tr: { dy: RAMP(0, -200) } }, '🎞 타임라인 · ↕ 위아래 줄 = 위로 올라가요'], ['blur', { r: .03 }, null, '💧 흐림 = 진하기가 부드럽게'], ['ring', { a: 0, b: .05, s: .035 }, null, '◌ 테두리 바깥만'], ['side', { w: 0, c: .7, s: .2 }, null, '◐ 위쪽만'], ['smear', { a: 270, l: .22 }, null, '💨 위로 번지기 = 불길'], ['band', { a: .4, b: 1, s: .09 }, null, '🎚 값 범위만 = 또렷한 불꽃 모양'],
               ['grad', {}, { gc: [[0, '#d81c00'], [.5, '#ff8200'], [1, '#ffe680']], ga: [[0, 100], [1, 100]] }, '🌈 색 띠 = 빨강 → 주황 → 노랑'], ['glw', { w: .035, k: 1.2, c: '#ff6a00' }, null, '🌟 빛남']] },
            { op: .45, say: '🪄 불빛 = 원본 앞 (진하기 45%)', st: [['ring', { a: -.03, b: 0, s: .02 }, null, '◌ 안쪽 테두리'], ['grad', {}, ONE('#ff7a1a'), '🌈 불빛이 비쳐요']] }] },
        { k: 'gold', e: '🥇', n: '금박', d: '색 띠로 금빛 · 입체 빛 · 금속 결이 흘러요 (줄 1개)', src: ['#ffb3c8', 'star', { r: 90 }], rows: [
            { say: '🪄 금박 = 원본 앞', st: [['grad', {}, { gc: [[0, '#2a1500'], [.55, '#5a3608'], [.8, '#a06a12'], [1, '#ffe08a']], ga: [[0, 100], [1, 100]] }, '🌈 색 띠 = 어두운 금 → 밝은 금'], ['light', { k: 1.4, l: .8, h: .8 }, null, '💡 입체 빛 = 볼록하게'], ['shine', { k: 1.5, m: .25 }, { at: { o: RAMP(0, 6.283) } }, '🥄 금속 반사결 · 흐르기 = 이름을 눌러 커브 (반짝 흘러요)']] }] },
        { k: 'glitch', e: '📺', n: '지지직 글리치', d: '줄 밀림 · 색 어긋남이 깜박 · 주사선 = 💠 줄무늬를 가져와 곱하기 (줄 2개)', mu: [['stripes', { p: 6, w: 2, a: 90 }, '#6b4438', '💠 주사선 재료 = 가는 가로 줄무늬']], src: ['#7fb8ff', 'heart', { r: 80 }], rows: [
            { say: '🪄 지지직 = 원본에', st: [['slice', { n: 24, k: .06, p: .4 }, { at: { o: FLICK(0, 20) } }, '📺 줄 밀림 · 번호 = 커브로 깜박'], ['split', { a: 0 }, { at: { l: FLICK(.008, .03) } }, '🎞 색 어긋남 · 거리 = 커브로 깜박']] },
            { bl: 'multiply', op: .18, say: '🪄 주사선 = 곱하기', st: [['lay', {}, null, '🗂 모양 레이어 가져오기 = 주사선'], ['inside']] }] },
        { k: 'burn', e: '📜', n: '타는 종이', d: '동그라미 판 + 휘기 + 값 범위 커브 = 점점 타 들어가요 · 탄 자국 · 타는 테두리 빛 (줄 2개)', src: ['#ffe2a8', 'circle', { r: 95 }], rows: [
            { say: '🪄 탄 자국', st: [['lin', { k: 1, x: .5, y: .45, r: .55 }, null, '🌅 판 · 동그라미 = 가운데부터'], ['nwarp', { k: 2, z: 6, a: .06 }, null, '🫠 휘기 · 울퉁불퉁 = 들쭉날쭉'], ['band', { a: .9, b: 1, s: .03, f: 1 }, { at: { a: RAMP(.98, .35) } }, '🎚 값 범위만 · 부터 = 커브로 점점 넓어져요'], ['inside'], ['grad', {}, ONE('#3a1a08'), '🌈 까맣게 탄 자국']] },
            { say: '🪄 타는 테두리', st: [['lin', { k: 1, x: .5, y: .45, r: .55 }, null, '🌅 같은 판'], ['nwarp', { k: 2, z: 6, a: .06 }, null, '🫠 같은 휘기'], ['band', { a: .9, b: 1, s: .03, f: 1 }, { at: { a: RAMP(.98, .35) } }, '같은 커브'], ['inside'], ['edge', { w: .004, c: '#ff7a00' }, null, '✏️ 윤곽선 = 타는 테두리'], ['inside'], ['glw', { w: .015, k: 1.5, c: '#ff3a00' }, null, '🌟 빛남']] }] },
        { k: 'pop', e: '💗', n: '하트 톡', d: '💠 하트 + 흰 선 · 🎞 타임라인 = 톡 커지며 등장 · 말랑 · 지나가는 빛 · 반짝 십자 · 🎆 알갱이 무리 = 하트 펑 (모션 예시 그대로 · 1.6초)', srcS: [['new', '#ff7aa6', '💠 하트'], ['heart', { r: 56, y: 3 }, '❤ 하트'], ['look', { fl: 'both', lw: 5, lc: '#ffffff' }]], rows: [
            { say: '🪄 하트가 톡', st: [['tl', { _du: 1.6 }, { tr: { sq: MOT.heart_sq, sc: MOT.heart_sc } }, '🎞 타임라인 · 🔍 크기 = 톡 커지며 등장 · 🍮 말랑'], ['shad', {}, null, '🌑 그림자'], ['sweep', { w: .042, a: 30, k: 1 }, { at: { x: RAMP(-.3, 1.3) } }, '✨ 빛 한 줄 = 지나가요']] },
            { say: '🪄 반짝 십자', st: [['swarm', { e: 4, z: 60, n: 8.75, b: 0, l: 1.6, v: 0, a: -90, p: 16, gy: 0, gx: 0, r: 0.5, ti: 0, ot: 0, dg: 0, sw: 0, j: 0, jf: 2, sp: 0, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 1.6, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 6, _du: 1.6 }, { paper: { x: 256, y: 262 }, cv: { cs: [1, 1, 1, 1, 1, 1, 1, 1, 1], ca: [0.02, 0.666, 0.935, 0.657, 0.109, 0.02, 0.02, 0.02, 0.02], cd: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ✚ 십자 · 네모 · 깜박'], ['inside', {}, null, '◉ 하트 안만']] },
            { say: '🪄 하트가 펑', st: [['swarm', { e: 3, z: 62, n: 0, b: 16, l: 0.9, v: 190, a: -90, p: 16, gy: 160, gx: 0, r: 1.3, ti: 1, ot: 1, dg: 2.2, sw: 0, j: 0, jf: 2, sp: 160, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0.125, t1: 1.6, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 0, _du: 1.6 }, { paper: { x: 256, y: 256 }, cv: { cs: [0.4, 0.775, 0.955, 0.843, 0.73, 0.617, 0.505, 0.393, 0.28], ca: [0.4, 1.0, 1.0, 1.0, 1.0, 1.0, 0.75, 0.375, 0], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ♥ 하트 · 고리 · 바깥으로 · 한 번에 펑']] }] },
        { k: 'bubble', e: '🫧', n: '비눗방울 곰돌이', d: '💠 도트 곰돌이 (모자이크) · 흰 테두리 · 그림자 · 🎞 둥실 · 🎆 알갱이 무리 = 비눗방울이 흔들흔들 올라가요 (모션 예시 그대로 · 3초)', srcS: [['new', '#e0a878', '💠 곰돌이'], ['box', { y: 3, w: 98, h: 74, rr: 16 }, '■ 얼굴'], ['circle', { x: -34, y: -30, r: 12 }, '● 귀'], ['circle', { x: 34, y: -30, r: 12 }, ''], ['box', { y: 15, w: 30, h: 18, rr: 6 }, '■ 입', null, '#fbe3c6'], ['circle', { x: -24, y: 2, r: 4 }, '● 눈 · 코 · 볼', null, '#6b3a4a'], ['circle', { x: 24, y: 2, r: 4 }, '', null, '#6b3a4a'], ['circle', { y: 12, r: 4 }, '', null, '#6b3a4a'], ['circle', { x: -38, y: 16, r: 6 }, '', null, '#ff9bb9'], ['circle', { x: 38, y: 16, r: 6 }, '', null, '#ff9bb9'], ['look', { fl: 'both', lw: 6, lc: '#6b3a4a' }]], rows: [
            { say: '🪄 도트 곰돌이가 둥실', st: [['pix', { z: 60 }, null, '🟫 모자이크 = 도트'], ['tl', { _du: 3 }, { tr: { dy: MOT.bear_dy, rot: MOT.bear_rot } }, '🎞 타임라인 · ↕ 둥실 · ↻ 갸웃'], ['outl', { w: .014 }, null, '⭕ 흰 테두리'], ['shad', {}]] },
            { say: '🪄 비눗방울', st: [['swarm', { e: 1, z: 60, n: 5, b: 0, l: 2.6, v: 70, a: -90, p: 40, gy: -15, gx: 0, r: 1.4, ti: 1, ot: 0, dg: 0.3, sw: 0, j: 14, jf: 0.8, sp: 0, q: 55, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 3, c: '#9fd8ff', c1: '#ffc2dc', c2: '#ffffff', w: 1, _du: 3 }, { paper: { x: 256, y: 345 }, cv: { cs: [0.55, 0.606, 0.663, 0.719, 0.775, 0.831, 0.888, 0.944, 0.999], ca: [0.0, 0.945, 1.0, 1.0, 1.0, 1.0, 0.833, 0.416, 0], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ◯ 거품 · 선 · 위로 · 흔들흔들'], ['glw', { c: '#ffd0e4', w: .026 }, null, '🌟 빛남']] }] },
        { k: 'hand', e: '✍️', n: '손글씨 하트 + 반짝 꼬리', d: '〰 곡선으로 그은 하트 · ✍️ 그려지기 = 종이에 그은 길 따라 · 빛남 · 🎆 알갱이 무리 나오는 곳 = ✏️ 길 따라 = 반짝 꼬리 (모션 예시 그대로 · 2.2초)', crv: { c: '#e2457b', w: 4, pts: HEART }, rows: [
            { say: '🪄 길 따라 그려져요', st: [['drawon', { _du: 1.4 }, { pp: HEART }, '✍️ 그려지기 · 종이에 하트를 따라 길을 그어요'], ['glw', { c: '#ffc2d6', w: .016 }, null, '🌟 빛남']] },
            { say: '🪄 반짝 꼬리', st: [['swarm', { e: 6, z: 40, n: 45, b: 0, l: 0.7, v: 30, a: -90, p: 360, gy: 40, gx: 0, r: 0.9, ti: 1, ot: 0, dg: 1, sw: 0, j: 0, jf: 2, sp: 0, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 1.417, c: '#ffd84a', c1: '#ff7aa6', c2: '#ffffff', w: 2, _du: 2.2 }, { paper: { x: 256, y: 256 }, cv: { cs: [1.0, 0.925, 0.85, 0.775, 0.7, 0.625, 0.55, 0.475, 0.4], ca: [1.0, 0.984, 0.937, 0.858, 0.749, 0.609, 0.436, 0.234, 0], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] }, pp: HEART }, '🎆 알갱이 무리 · ✦ 반짝 · 나오는 곳 = ✏️ 길 따라 (그려지기와 같은 길)']] }] },
        { k: 'holo', e: '🌈', n: '홀로 글자 스티커', d: '💠 연분홍 글자 · 흰 테두리 · 그림자 · 🎞 톡 등장 · 둥실 · ▤ 줄무늬 + 색 띠 = 무지개 결 (겹치기) · 빛 한 줄 · 반짝 십자 · 🎆 반짝이 (모션 예시 그대로 · 2.4초)', srcS: [['new', '#ffd1e1', '💠 먼저 글자 블록'], ['text', { txt: '말랑', r: 43, font: '둥근', y: -3 }, '🔤 글자 = 연분홍 · 둥근']], rows: [
            { say: '🪄 스티커 = 톡 · 흰 테두리 · 그림자', st: [['tl', { _du: 2.4 }, { tr: { dy: MOT.holo_dy, sc: MOT.holo_sc } }, '🎞 타임라인 · 🔍 톡 등장 · ↕ 둥실'], ['outl', { w: .021 }, null, '⭕ 흰 테두리'], ['shad', {}, null, '🌑 그림자']] },
            { say: '🪄 무지개 결 = 겹치기', bl: 'overlay', st: [['lin', { k: 4, a: 120, w: .117 }, { at: { o: RAMP(0, 1) } }, '🌅 판 · ▤ 줄무늬 · 밀기 = 커브로 흘러요'], ['grad', {}, { gc: [[0, '#ff7aa6'], [.2, '#ffe27a'], [.4, '#7fdcc0'], [.6, '#8fd0ff'], [.8, '#c9a8ff'], [1, '#ff7aa6']], ga: [[0, 100], [1, 100]] }, '🌈 색 띠 = 무지개 칸'], ['inside', {}, null, '◉ 글자 안만']] },
            { say: '🪄 빛 한 줄', st: [['sweep', { w: .042, a: 30, k: 1 }, { at: { x: RAMP(-.3, 1.3) } }, '✨ 빛 한 줄 = 지나가요'], ['inside', {}, null, '◉ 글자 안만']] },
            { say: '🪄 반짝 십자', st: [['swarm', { e: 4, z: 110, n: 12.5, b: 0, l: 2.4, v: 0, a: -90, p: 50, gy: 0, gx: 0, r: 0.5, ti: 0, ot: 0, dg: 0, sw: 0, j: 0, jf: 2, sp: 0, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 2.4, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 6, _du: 2.4 }, { paper: { x: 256, y: 250 }, cv: { cs: [1, 1, 1, 1, 1, 1, 1, 1, 1], ca: [0.02, 0.666, 0.935, 0.657, 0.109, 0.02, 0.02, 0.02, 0.02], cd: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ✚ 십자 · 깜박'], ['inside', {}, null, '◉ 글자 안만']] },
            { say: '🪄 반짝이', st: [['swarm', { e: 4, z: 150, n: 6, b: 0, l: 1.2, v: 0, a: -90, p: 50, gy: 0, gx: 0, r: 0.8, ti: 1, ot: 0, dg: 0, sw: 0, j: 0, jf: 2, sp: 0, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 2.4, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 2, _du: 2.4 }, { paper: { x: 256, y: 250 }, cv: { cs: [0.0, 0.382, 0.704, 0.919, 0.995, 0.919, 0.704, 0.382, 0], ca: [0.999, 0.999, 0.999, 0.999, 0.999, 0.999, 0.999, 0.999, 0.999], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ✦ 반짝 · 네모 넓게']] }] },
        { k: 'night', e: '❄️', n: '눈 오는 밤', d: '💠 흰 손글씨 + 노란 달 · 보라 빛남 · 달빛 · 🎆 알갱이 무리 = 눈송이가 흔들흔들 내려요 (모션 예시 그대로 · 4초)', srcS: [['new', '#ffffff', '💠 먼저 글자 블록'], ['text', { txt: '포근포근', r: 19, font: '손글씨', y: 26 }, '🔤 글자 = 손글씨'], ['circle', { x: 84, y: -88, r: 16 }, '● 달 = 노란 동그라미', null, '#ffe27a']], rows: [
            { say: '🪄 글자가 빛나요', st: [['glw', { c: '#c9a8ff', k: 1.5, w: .019 }, null, '🌟 빛남 = 보라']] },
            { say: '🪄 달빛', st: [['colk', { c: '#ffe27a', k: .25 }, null, '🎯 비슷한 색만 = 노란 달'], ['glw', { c: '#fff3b0', k: 1.4, w: .035 }, null, '🌟 달빛']] },
            { say: '🪄 눈송이', st: [['swarm', { e: 1, z: 290, n: 9, b: 0, l: 5.5, v: 35, a: 90, p: 15, gy: 12, gx: 0, r: 1.2, ti: 0, ot: 0, dg: 0.2, sw: 0, j: 12, jf: 0.6, sp: 0, q: 60, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 4, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 3, _du: 4 }, { paper: { x: 256, y: 8 }, cv: { cs: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1], ca: [0.0, 0.978, 0.999, 0.999, 0.999, 0.999, 0.999, 0.833, 0], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ❄️ 눈송이 · 선 = 위에서 넓게 · 흔들흔들']] }] },
        { k: 'magic', e: '🔮', n: '마법진', d: '💠 링 둘 + 별 (선만) · ✍️ 그려지기 = 처음에 그려지며 나타나요 · 🎞 빙글 · 빛남 (숨쉬듯) · 🎆 알갱이 무리 = 둘레에서 소용돌이 (모션 예시 그대로 · 3초)', srcS: [['new', '#e6d6ff', '💠 먼저 별'], ['star', { r: 54, ri: .45 }, '★ 별'], ['onion', { n: 1, t: 2 }, '◎ 겹테두리 = 별은 선만'], ['arc', { r: 68, ri: 64.5, span: 360 }, '◯ 부채꼴 360° = 링', null, '#c9a8ff'], ['arc', { r: 56, ri: 54.4, span: 360 }, '◯ 안쪽 링', null, '#c9a8ff']], rows: [
            { say: '🪄 마법진', st: [['drawon', { w: .009, _du: .9 }, { path: MMAG }, '✍️ 그려지기 · 링 → 별 길을 따라 = 처음에 그려져요'], ['tl', { _du: 3 }, { tr: { rot: RAMP(0, 360) } }, '🎞 타임라인 · ↻ 빙글빙글'], ['glw', { c: '#b48cff', w: .03 }, { at: { k: WAVE(1.2, 2) } }, '🌟 빛남 · 세기 = 커브로 숨쉬듯']] },
            { say: '🪄 둘레 알갱이', st: [['swarm', { e: 3, z: 112, n: 26, b: 0, l: 1.4, v: 40, a: -90, p: 20, gy: -30, gx: 0, r: 0.6, ti: 1, ot: 0, dg: 0.5, sw: 50, j: 0, jf: 2, sp: 0, q: 40, tw: 0, tl: 0, fw: 24, fc: 1, t0: 0, t1: 3, c: '#ffffff', c1: '#c9a8ff', c2: '#ffffff', w: 4, _du: 3 }, { paper: { x: 256, y: 256 }, cv: { cs: [1.0, 0.925, 0.85, 0.775, 0.7, 0.625, 0.55, 0.475, 0.4], ca: [0.0, 0.945, 1.0, 1.0, 1.0, 1.0, 0.833, 0.416, 0], cd: [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] } }, '🎆 알갱이 무리 · ● 동그라미 · 고리 · 🌀 소용돌이'], ['glw', { c: '#c9a8ff', w: .013 }, null, '🌟 보라 빛']] }] },
        { k: 'wind', e: '🌸', n: '칠한 곳에서 바람길 따라', d: '💠 손글씨 · 흰 테두리 · 🎞 살랑 · 🎆 알갱이 무리 = 〰 길 따라 날기 · 꽃잎이 돌며 바람길을 날아요 · 점 꼬리 (모션 예시 그대로 · 3초)', srcS: [['new', '#e2457b', '💠 먼저 글자 블록'], ['text', { txt: '봄바람', r: 18, font: '손글씨', y: 72 }, '🔤 글자']], rows: [
            { say: '🪄 글자 = 흰 테두리 · 살랑', st: [['tl', { _du: 3 }, { tr: { rot: MOT.petal_rot } }, '🎞 타임라인 · ↻ 살랑'], ['outl', { w: .014 }, null, '⭕ 흰 테두리']] },
            { say: '🪄 꽃잎이 바람길을 날아요', st: [['swarm', { e: 7, z: 40, n: 10, b: 0, l: 2.4, v: 110, a: -90, p: 50, gy: 90, gx: 0, r: 1.2, ti: 0, ot: 0, dg: 0.6, sw: 0, j: 0, jf: 2, sp: 140, q: 50, tw: 0, tl: 0.3, fw: 40, fc: 4, t0: 0, t1: 3, c: '#ffd1e1', c1: '#ff7aa6', c2: '#ffffff', w: 5, _du: 3 }, { paper: { x: 256, y: 256 }, cv: { cs: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1], ca: [0.0, 0.944, 0.999, 0.999, 0.999, 0.999, 0.833, 0.416, 0], cd: [0.001, 0.033, 0.126, 0.283, 0.5, 0.717, 0.873, 0.967, 0.999] }, path: MFLY }, '🎆 알갱이 무리 · 🌸 꽃잎 · 〰 길 따라 날기 = 종이에 바람길을 그어요 · 돌기 · 꼬리']] }] },
        { k: 'jelly', e: '🍮', n: '젤리 물방울', d: '🔤 글자 재료 (따로) + 💠 원 + 자유 점 그라데이션 = 유리 구슬 · 🎞 말랑 · 입체 빛 · 테두리 빛 · 🎆 속 거품 · 글자가 구슬 안에서 빙글 · 🎆 둥실 젤리 하트 (모션 예시 그대로 · 2.4초)', mu: [['text', { txt: '말랑', r: 25, font: '둥근' }, '#ffffff', '🔤 글자 재료 = 따로 움직이게 (구슬과 다른 레이어)']], srcS: [['new', '#ff9bb9', '💠 구슬 = 동그라미'], ['circle', { r: 67 }, '● 원'], ['grad', { k: 'free', pts: [[0, -59, '#eaf2ff'], [-36, -31, '#e2ecff'], [36, -31, '#e2ecff'], [0, 14, '#ff6fa3'], [0, 60, '#d9a8f2'], [-62, 5, '#c8dcff'], [62, 5, '#c8dcff']] }]], rows: [
            { say: '🪄 말랑 구슬', st: [['tl', { _du: 2.4 }, { tr: { sq: MOT.jelly_sq } }, '🎞 타임라인 · 🍮 말랑 줄 = 출렁출렁'], ['light', { a: 225, k: 1.3, l: .5, h: 1.3 }, null, '💡 입체 빛 = 광택'], ['rim', { w: .03, k: .6 }, null, '💫 테두리 빛'], ['shad', {}, null, '🌑 그림자']] },
            { say: '🪄 속 거품', st: [['swarm', { w: 1, e: 4, z: 100, n: 4.2, l: 2.4, v: 48, a: -90, p: 0, r: .58, ti: 0, q: 40, t1: 2.4, _du: 2.4 }, { paper: { x: 256, y: 256 }, cv: { cs: [1, 1, 1, 1, 1, 1, 1, 1, 1], ca: [1, 1, 1, 1, 1, 1, 1, 1, 1], cd: [0, .125, .25, .375, .5, .625, .75, .875, 1] } }, '🎆 알갱이 무리 · ◯ 거품 · 위로 천천히'], ['inside', {}, null, '◉ 구슬 안만']] },
            { say: '🪄 글자가 구슬 안에서 빙글', op: .75, st: [['lay', {}, null, '🗂 모양 레이어 가져오기 = 글자'], ['tl', { _du: 2.4 }, { tr: { dx: MOT.jelly_tdx, dy: MOT.jelly_tdy, sq: MOT.jelly_tsq } }, '🎞 타임라인 · ↔ ↕ 줄 = 동그랗게 · 🍮 말랑'], ['inside', {}, null, '◉ 구슬 안만']] },
            { back: 1, op: .7, say: '🪄 둥실 젤리 하트 (뒤에)', st: [['swarm', { w: 7, e: 4, z: 230, n: 7.5, l: 2.4, v: 0, a: 0, p: 0, j: 10, jf: .42, r: 1, ti: 0, q: 50, t1: 2.4, _du: 2.4 }, { paper: { x: 256, y: 256 }, cv: { cs: [1, 1, 1, 1, 1, 1, 1, 1, 1], ca: [1, 1, 1, 1, 1, 1, 1, 1, 1], cd: [0, .125, .25, .375, .5, .625, .75, .875, 1] } }, '🎆 알갱이 무리 · ♥ 젤리 하트 · 네모 넓게 · 흔들 = 둥실']] }] },
    ];
    function fxSteps(R) {
        const F = window.StackFx; if (!F) return [];
        const K = window.ShapeKit, out = [];
        (R.mu || []).forEach(([t, v, c, say], n) => { if (t === 'text') { out.push(...(n ? [{ c: '.pp-lyb [data-l="shp"]', say }] : []), ...shpSteps({ s: [['new', c, n ? '' : say], ['text', v, '']] }).slice(n ? 1 : 0, -1), { c: '#ppLy .pp-ly.on .eye', say: '👁 재료 레이어는 숨겨요' }); return; }   /* 🔤 글자 재료 = 따로 움직이려고 (도련 12-26 젤리) */
            out.push({ c: M('gshp'), say: n ? '' : say }); if (n) out.push({ c: '.pp-lyb [data-l="shp"]', say }); out.push({ c: SRCB('mu'), say: '' }, { c: ON('[data-dd$=":src"]'), say: '' }, { c: ON(`[data-srcsw="${t}"]`), say: '' }, COLB(c));   // 💠 재료
            (K.P[t].sel || []).forEach(([k]) => { if (v[k] != null) out.push({ c: ON(`[data-shs="${k}"][data-v="${v[k]}"]`), say: '' }); }); Object.keys(v).forEach(k => { if ((K.P[t].f || []).some(f => f[0] === k)) out.push({ v: SHK(k), val: v[k], say: '' }); });
            out.push({ c: '#ppLy .pp-ly.on .eye', say: '👁 재료 레이어는 숨겨요' }); });
        if (R.mu) out.push({ c: '.pp-lyb [data-l="shp"]', say: '＋ 새 모양 레이어 = 그림' });
        if (R.crv) { const C = R.crv; out.push({ c: M('gshp'), say: '💠 먼저 💠 모양에 〰 곡선 블록으로 그림을 그려요' }, { c: SRCB('crv'), say: '〰 곡선 = 빈 블록 · 블록 안 도구로 그려요' }, COLB(C.c, '🎨 선 색'), { v: SHK('w'), val: C.w, say: '선 굵기' }, { c: ON('[data-cbt="curve"]'), say: '〰 곡선 도구 = 손으로 쓱 그으면 매끈한 곡선' }, { say: '' }, { drag: C.pts, say: '👆 종이 위에 그어요' }); }
        else out.push(...shpSteps({ s: R.srcS || [['new', R.src[0], '💠 먼저 💠 모양으로 그림을 하나 그려요'], [R.src[1], R.src[2], '']] }).slice(0, -1));
        out.push({ c: M('flt'), say: '🪄 필터 = 고른 레이어에 부품을 위에서부터 쌓아요' }, { c: '#ppToolT [data-sftab="pt"]', say: '' });
        let NI = -1;   // 쌓은 차례 번호 (모든 줄 이어서)
        const CARD = i => () => document.querySelectorAll('#ppProp .pp-sfs:not(.buy)')[i] || null;
        const addP = (t, v, ex, say, rel) => { const d = F.D[t]; v = v || {}; ex = ex || {}; const i = ++NI, adv = d.adv || [], hide = d.hide || []; let more = false;
            out.push({ c: `#ppTools [data-sfa="${t}"]`, say: say || '' });
            if (t === 'lay') out.push({ c: () => { const B = [...document.querySelectorAll('#ppProp [data-sfly]')]; return B[B.length - 1] || null; }, say: '🗂 맨 아래 💠 재료 레이어를 골라요' });   // 🗂 재료 = 맨 아래 레이어
            if (rel) out.push({ c: `#ppProp [data-dd="sf${i}"]`, say: '' }, { c: `#ppProp [data-sfref="${i}:${i + rel}"]`, say: '' });   // 🔗 어느 층
            if (ex.pre != null) out.push({ c: `#ppProp [data-sfpre="${i}:${ex.pre}"]`, say: '⚡ 빠른 시작 = 값이 한 번에' });
            const dv = k => { const q = (d.ps || []).find(x => x[0] === k); return v[k] != null ? +v[k] : q ? +q[2] : 0; }, seen = k => { const r = d.vis && d.vis[k]; if (!r) return true; return typeof r[0] === 'string' ? r[1].includes(dv(r[0])) : r.includes(dv(d.vk)); };   /* 안 보이는 칸 (고른 것에 따라 숨는 칸) = 건너뛰어요 */
            (d.ps || []).forEach(q => { const k = q[0], val = v[k]; if (val == null || hide.includes(k) || F.isCrv(q) || F.isTrk(q) || !seen(k)) return; if (ex.pre == null && val === q[2]) return;
                if (adv.includes(k) && !more) { more = true; out.push({ c: () => { const c = CARD(i)(); return c && c.querySelector('[data-sfmore]'); }, say: '▸ 더 보기' }); }
                out.push(F.isSel(q) ? { c: `#ppProp [data-sfs="${i}:${k}:${val}"]`, say: '' } : { v: `#ppProp [data-sfv="${i}:${k}"]`, val, say: '' }); });
            if (v._du != null) out.push({ v: `#ppProp [data-sfdu="${i}"]`, val: v._du, say: '⏱ 시간' });
            if (ex.path) out.push({ do: '#ppStage', say: '✏️ 종이에 길을 그어요 (점선)', fn: () => window.ppSfSet(i, s2 => { s2.ppMo = ex.path.map(p => p.slice()); }) });   /* 〰 모션 예시 길 (무대 512 px → 칸 s) */
            if (ex.cv) out.push({ do: () => { const c = CARD(i)(); return c && c.querySelector('[data-sfmore]') || c; }, say: '〰 사는 동안 줄 (크기 · 진하기 · 얼마나 갔나)', fn: () => window.ppSfSet(i, s2 => { Object.entries(ex.cv).forEach(([k, a2]) => { s2.v[k] = a2.slice(); }); }) });   /* 🎆 알갱이 무리 사는 동안 줄 (도련 12-26 모션 그대로) */
            if (ex.paper) out.push({ do: '#ppStage', say: '👆 종이 위 손잡이를 끌어요 (노랑 = 나오는 곳 · 초록 = 방향)', fn: () => window.ppSfSet(i, s => Object.assign(s.v, ex.paper)) });
            if (ex.gc) out.push({ do: `#ppProp .pp-grd[data-sfgr="${i}"]`, say: '🎨 막대 칸 = 아래 색 · 위 진하기', fn: () => window.ppSfSet(i, s => { s.gc = ex.gc.map(c => c.slice()); s.ga = ex.ga.map(c => c.slice()); }) });
            Object.entries(ex.tr || {}).forEach(([k, arr]) => out.push({ do: `#ppProp canvas.pp-mylane[data-sftc="${i}:${k}"]`, say: '〰 줄을 눌러 커브를 그려요', fn: () => window.ppSfSet(i, s => { s.v[k] = arr.slice(); }) }));
            Object.entries(ex.at || {}).forEach(([k, arr]) => out.push({ do: `#ppProp .pp-tcn[data-sftc="${i}:${k}"]`, say: '〰 막대 이름을 누르면 커브 = 시간에 따라 바뀌어요', fn: () => window.ppSfSet(i, s => { s.at[k] = { k: 'cv', v: arr.slice() }; }) }));
            if (ex.pp) { if (t === 'emit') out.push({ c: `#ppProp [data-sfpe="${i}"]`, say: '✏️ 종이에서 긋기' }); out.push({ drag: ex.pp, say: '✏️ 종이 위에 길을 그어요 (점선)' }, { c: `#ppProp [data-sfpe="${i}"]`, say: '' }); }
        };
        (R.rows || []).forEach((W, ri) => { if (W.say) out.push({ say: W.say });
            const t0 = W.st[0][0], newL = F.isNew(F.D[t0], t0), need = ri > 0 || W.back || W.bl;   // 새 층 = 무늬 부품 · 그림을 다시 쓰려면 🖼 내 그림 부품부터
            if (need && !newL) addP('orig', {}, null, '🖼 내 그림 = 그림을 새 층으로');
            const bi = need && !newL ? NI : NI + 1;   // 이 줄의 새 층 부품 번호 (🧷 겹치기 · 👻 진하기 막대가 그 부품에)
            W.st.forEach(([t, v, ex, say, rel]) => addP(t, v, ex, say, rel));
            if (W.back) out.push({ c: `#ppProp [data-sfbmv="${bi}:1"]`, say: '🧷 겹치기 = 뒤에 (그림 뒤에 깔려요)' });
            if (W.bl === 'multiply') out.push({ c: `#ppProp [data-sfbmv="${bi}:3"]`, say: '🧷 겹치기 = 곱하기' });
            if (W.bl === 'overlay') out.push({ c: `#ppProp [data-sfbmv="${bi}:7"]`, say: '🧷 섞는 법 = 겹치기' });
            if (W.op) out.push({ v: `#ppProp [data-sfop="${bi}"]`, val: W.op, say: '👻 이 층 진하기' });
        });
        out.push({ say: '완성! 오른쪽 👁 로 부품을 하나씩 꺼 보면 원리가 보여요' });
        return out;
    }
    FXR.forEach(R => TOUR.push({ R, m: 's', g: 'flt', lv: 2, e: R.e, k: 'fx-' + R.k, n: R.n, d: R.d, get s() { return this._s || (this._s = fxSteps(R)); } }));   // 걸음 = 처음 볼 때 (StackFx 가 읽힌 뒤)
    const GN = { gshp: '💠 모양', flt: '🪄 필터' };

    /* ---------- 화면 ---------- */
    const T = { on: false, run: 0, i: 0, ex: null, pause: false, step: false, speed: 1, follow: false, fast: false };
    const wait = ms => waitMs(T.fast ? 0 : ms / T.speed);
    async function hold() { while (T.on && T.pause && !T.step) await waitMs(80); T.step = false; }
    function ui() {
        if ($('#ptCur')) return;
        const d = document.createElement('div'); d.id = 'ptWrap';
        d.innerHTML = PaperView.tourWrap('pt') + PaperView.tourBar('pt');   // 💡 모션 예시 보기와 한 벌 (js/paperview.js)
        document.body.appendChild(d);
        $('#ptBar').onclick = e => { const b = e.target.closest('[data-pt]'); if (!b) return; const k = b.dataset.pt;
            if (k === 'play') { T.pause = !T.pause; b.textContent = T.pause ? '▶' : '⏸'; }
            if (k === 'next') { T.pause = true; T.step = true; $('#ptBar [data-pt="play"]').textContent = '▶'; }
            if (k === 'again') restart();
            if (k === 'slow') T.speed = Math.max(.5, T.speed / 1.5); if (k === 'fast') T.speed = Math.min(4, T.speed * 1.5);
            if (k === 'follow') { T.follow = !T.follow; b.classList.toggle('on', T.follow); }
            if (k === 'stop') finish(false); };
    }
    function gone() { const w = $('#ptWrap'); if (w) w.remove(); }
    function bub(t) { const b = $('#ptBub'); if (!b) return; b.textContent = t || ''; b.style.display = t ? 'block' : 'none'; }
    async function moveTo(el) {
        const c = $('#ptCur'); if (!c || !el) return; el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2;
        c.style.transitionDuration = (T.fast ? 0 : 650 / T.speed) + 'ms'; c.style.left = x + 'px'; c.style.top = y + 'px';
        const b = $('#ptBub'); if (b) { b.style.left = Math.min(innerWidth - 300, x + 24) + 'px'; b.style.top = Math.max(8, y + 26) + 'px'; }
        await wait(700);
    }
    async function tap() { const c = $('#ptCur'); if (!c) return; c.classList.remove('tap'); void c.offsetWidth; c.classList.add('tap'); await wait(260); }
    function ring(el) { const g = $('#ptRing'); if (!g) return; if (!el) { g.style.display = 'none'; return; } const r = el.getBoundingClientRect(); Object.assign(g.style, { display: 'block', left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); }
    const find = t => typeof t === 'function' ? t() : $(t);
    // 🗂️ get : 숨은 오른쪽 탭 칸이면 그 탭부터 열어요 (ppTabOf · 12-14)
    async function get(t) { for (let k = 0; k < 80; k++) { const el = find(t); if (el && el.offsetParent !== null) return el; const tb = el && window.ppTabBtn && ppTabBtn(el);   // 🗂 숨은 탭 = 그 탭을 눌러서 열어요 (도련 12-24 '생성하고 메뉴탭을 클릭하고')
            if (tb) { await moveTo(tb); if (T.follow) { ring(tb); bub('👉 탭을 눌러요'); const me = await userDid(tb, 'click'); ring(null); if (!me) { await tap(); tb.click(); } } else { await tap(); tb.click(); } await wait(200); continue; }
            if (el && window.ppTabOf && ppTabOf(el)) continue; await waitMs(50); } return find(t); }
    function userDid(el, ev) { return new Promise(ok => { const f = e => { if (e.target === el || el.contains(e.target)) { document.removeEventListener(ev, f, true); ok(true); } }; document.addEventListener(ev, f, true); const s = setInterval(() => { if (!T.on || T.step) { clearInterval(s); document.removeEventListener(ev, f, true); T.step = false; ok(false); } }, 100); }); }
    function setVal(el, v) { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
    async function doStep(s, run) {
        await hold(); if (!T.on || run !== T.run) return false;
        bub(s.say || '');
        if (s.c && s.opt && !find(s.c)) return true;                       // ➕ 이미 꺼낸 칸 · 없어도 되는 걸음 (1445)
        if (s.c) { const el = await get(s.c); if (!el) throw new Error('없음 ' + s.c); await moveTo(el);
            if (T.follow) { ring(el); bub((s.say || '') + ' 👉 반짝이는 곳을 눌러요'); const me = await userDid(el, 'click'); ring(null); if (!me) { await tap(); el.click(); } }
            else { await tap(); if (!T.on || run !== T.run) return false; (el.isConnected ? el : (find(s.c) || el)).click(); } }   // ✕ 끝낸 뒤엔 안 눌러요 (원래 그림에 눌리던 것 · 1831)   // 그 사이 칸을 다시 그렸으면 새 칸을 눌러요 (1445)
        else if (s.v || s.pick) { const el = await get(s.v || s.pick); if (!el) throw new Error('없음 ' + (s.v || s.pick)); await moveTo(el);
            let val = typeof s.val === 'function' ? s.val() : s.val;
            if (s.pick) { const o = [...el.options]; const op = typeof s.opt === 'number' ? o[s.opt] : o.find(x => x.value === s.opt) || o.find(x => x.textContent.includes(s.opt)); if (!op) throw new Error('고를 것 없음 ' + s.opt); val = op.value; }
            if (T.follow) { ring(el); bub((s.say || '') + ' 👉 여기를 바꿔 봐요 (⏭ = 대신 해 줘요)'); const me = await userDid(el, 'input'); ring(null); if (me) return true; }
            await tap(); if (!T.on || run !== T.run) return false;
            if (el.type === 'checkbox') { el.checked = !!val; el.dispatchEvent(new Event('input', { bubbles: true })); return wait(s.say ? 900 : 350).then(() => true); }
            let E2 = el; if (el.type === 'range' && (+val < +el.min || +val > +el.max)) { const nb = el.nextElementSibling; if (nb && nb.classList.contains('nb')) E2 = nb; }   // 범위 밖 = 숫자 칸에
            if (E2 !== el) { setVal(E2, val); }
            else if (el.type === 'range' && !T.fast) { const a = +el.value, b = +val, n = 12; for (let k = 1; k <= n; k++) { setVal(el, Math.round((a + (b - a) * k / n) * 100) / 100); await wait(35); } const nb = el.nextElementSibling; if (nb && nb.classList.contains('nb')) nb.value = el.value; }
            else if (el.type === 'text' && !T.fast && String(val).length < 24) { for (let k = 1; k <= String(val).length; k++) { setVal(el, String(val).slice(0, k)); await wait(60); } }
            else setVal(el, val);
            if (el.type === 'range' && E2 === el) { const nb = el.nextElementSibling; if (nb && nb.classList.contains('nb')) nb.value = el.value; } }
        else if (s.do) { const el = await get(s.do); if (!el) throw new Error('없음 ' + s.do); await moveTo(el); await tap(); if (!T.on || run !== T.run) return false; s.fn(); }   // 💡 손잡이 · 줄 · 막대 칸 = 값을 한 번에 (window.ppSfSet)
        else if (s.tap) { const el = await get(s.tap); if (!el) throw new Error('없음 ' + s.tap); el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), q = { clientX: r.left + r.width * s.at[0], clientY: r.top + r.height * s.at[1] };   // 🎨 그 자리 누르기 (색 띠 · 밝기 판)
            const c = $('#ptCur'); if (c) { c.style.transitionDuration = (T.fast ? 0 : 500 / T.speed) + 'ms'; c.style.left = q.clientX + 'px'; c.style.top = q.clientY + 'px'; } await wait(550); await tap();
            const o = Object.assign({ bubbles: true, pointerId: 78, pointerType: 'mouse', button: 0, isPrimary: true }, q); el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ buttons: 1 }, o))); el.dispatchEvent(new PointerEvent('pointerup', Object.assign({ buttons: 0 }, o))); window.dispatchEvent(new PointerEvent('pointerup', Object.assign({ buttons: 0 }, o))); }
        else if (s.drag) { const st = $('#ppStage'), cv = $('#ppCv'); if (!st || !cv) return true; const r = cv.getBoundingClientRect(), pt = ([fx, fy]) => ({ clientX: r.left + r.width * fx, clientY: r.top + r.height * fy }), DR = typeof s.drag === 'function' ? s.drag() : s.drag;
            const ev = (k, q) => st.dispatchEvent(new PointerEvent(k, Object.assign({ bubbles: true, pointerId: 77, pointerType: 'mouse', button: 0, buttons: k === 'pointerup' ? 0 : 1, isPrimary: true }, q)));
            const c = $('#ptCur'), A = pt(DR[0]), B = pt(DR[DR.length - 1]); c.style.transitionDuration = (T.fast ? 0 : 500 / T.speed) + 'ms'; c.style.left = A.clientX + 'px'; c.style.top = A.clientY + 'px'; const bb = $('#ptBub'); if (bb) { bb.style.left = Math.min(innerWidth - 300, A.clientX + 24) + 'px'; bb.style.top = Math.max(8, A.clientY + 26) + 'px'; } await wait(550);   // 💬 말풍선도 끄는 곳 옆으로 (12-20)
            ev('pointerdown', A); const n = T.fast ? 2 : 16; c.style.transitionDuration = '0ms';
            if (DR.length > 2) { for (const f of DR.slice(1)) { const q = pt(f); ev('pointermove', q); c.style.left = q.clientX + 'px'; c.style.top = q.clientY + 'px'; if (T.fast) await new Promise(r => requestAnimationFrame(r)); else await wait(25); } }   /* 그림판은 한 화면에 한 번만 받아요 (빠르게도 한 점씩) */   // 〰️ 길 따라 (점 여러 개)
            else for (let k = 1; k <= n; k++) { const q = { clientX: A.clientX + (B.clientX - A.clientX) * k / n, clientY: A.clientY + (B.clientY - A.clientY) * k / n }; ev('pointermove', q); c.style.left = q.clientX + 'px'; c.style.top = q.clientY + 'px'; await wait(30); }
            ev('pointerup', B); }
        if (s.pause) await waitMs(s.pause);   // 그림판이 칸을 다시 그릴 때까지 (이름 바꾸기 = 0.5초 뒤)
        await wait(s.say ? 900 : 350); return true;
    }
    async function play(ex) {
        const run = ++T.run; T.ex = ex; T.i = 0; $('#ptT').textContent = `${GN[ex.g]} · ${ex.e} ${ex.n}`;
        try {
            for (; T.i < ex.s.length; T.i++) { if (!T.on || run !== T.run) return; $('#ptN').textContent = `${T.i + 1} / ${ex.s.length}`; if (!(await doStep(ex.s[T.i], run))) return; }
        } catch (e) { console.warn('💡 예시 보기', e); bub('⚠ 메뉴를 찾지 못했어요 · ✕ 끝내기를 눌러요'); T.err = String(e.message || e); return; }
        if (run !== T.run) return; T.done = true; bub(''); ring(null); if (!T.fast) ask();
    }
    function ask() {
        bub(''); PaperView.tourDone('pt', `${T.ex.e} ${T.ex.n}`, k => { if (k === 'close') finish(false); if (k === 'again') restart(); if (k === 'more') { finish(false); open(); } });   // 💡 모션과 한 벌
    }
    function restart() { const ex = T.ex; if (!ex) return; const d = $('#ptDone'); if (d) d.remove(); ppTourHook.end(false); ppTourHook.begin(); T.pause = false; const b = $('#ptBar [data-pt="play"]'); if (b) b.textContent = '⏸'; play(ex); }
    function start(ex) {
        if (!window.ppTourHook || !ppTourHook.on) return; if (!canRun(ex)) { noRun(ex); return; } if (ppTourHook.busy) ppTourHook.end(false);
        if (!ppTourHook.begin()) return; T.on = true; T.pause = false; T.done = false; T.err = ''; ui(); play(ex);
    }
    function finish() { T.run++; const d = $('#ptDone'); if (d) d.remove(); T.on = false; gone(); if (window.ppTourHook && ppTourHook.busy) ppTourHook.end(false); }   // 예시 보기 결과는 가져가지 않아요 (도련 11-19 · 늘 원래 그림으로)
    /* ---------- 고르는 창 ---------- */
    const KN = { leaf: '속지', tk: '떡메모지', tape: '마스킹테이프', paper: '모조지', seal: '씰', piece: '조각' };   // 🏷️ 스티커 종류 (js/tablet.js APPS 차례)
    const KALL = Object.keys(KN);                                                 // 🎬 움직이는 예시도 6개 종류 모두 (도련 12-17 · 예전 = 씰 · 조각만)
    const UN = { px: '✏️ 그림', vec: '✒️ 곡선', gshp: '💠 모양', flt: '🪄 필터' };
    const usedOf = ex => Object.keys(UN).filter(m => ex.s.some(st => st.c === M(m)));   // 🏷️ 예시가 쓴 것 = 걸음 속 모드 버튼 (따로 적지 않아요)
    const kindsOf = ex => ex.ks || KALL;   // 📃 🎀 전용 예시 = ks
    const nowKind = () => (window.ppTourHook && ppTourHook.kind) || 'leaf';
    const canRun = ex => !ex.ks || ex.ks.includes(nowKind());
    function noRun(ex) {                                                        // 이 스티커에서 볼 수 없는 예시 (도련 11-19)
        const o = $('#ptNo'); if (o) o.remove();
        const m = document.createElement('div'); m.id = 'ptNo'; m.className = 'pt-no';
        m.innerHTML = `<div><b>🙅 ${KN[nowKind()] || '이 스티커'}에서는 볼 수 없는 예시예요</b><small>${ex.e} ${ex.n} = ${kindsOf(ex).map(k => KN[k]).join(' · ')} 스티커에서 볼 수 있어요</small><button type="button">알겠어요</button></div>`;
        document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.closest('button')) m.remove(); };
    }
    /* ---------- 고르는 창 (미리보기 = js/padtourview.js 진짜 코드) ---------- */
    /* 💡 예시 보기 하나로 (도련 12-22 '모양 · 패턴 · 모션 예시보기를 합쳐 · 한 번에 다 볼 수 있게 · css · svg 는 레거시라 숨겨') : 💠 모양 + 🔲 패턴 + 🎬 모션 카드를 한 창에 · CSS · SVG 예시는 안 보여요 */
    const SEC = { gshp: '💠 모양 예시', flt: '🪄 필터 예시' };   // 🗂 고르는 창 칸 나누기 (도련 12-23 '섞여 있는 느낌 · 구분')
    function tourOk(x) {   /* 지금 부품으로 못 따라 하는 예시 = 목록에서 빼요 (부품 이름이 바뀌면 여기서 걸러져요) */
        try { const R = x.R; if (!R) return true;
            if (x.g === 'flt') { const D = window.StackFx && StackFx.D; return !!D && (R.rows || []).every(W => W.st.every(q => { const d = D[q[0]]; return d && Object.keys(q[1] || {}).every(k => k === '_du' || (d.ps || []).some(p => p[0] === k)); })); }
            const P = window.ShapeKit && ShapeKit.P, SP = ['new', 'src', 'use', 'cols', 'grad', 'look', 'set', 'crv']; return !!P && Object.values(R).filter(Array.isArray).every(a => a.every(q => !Array.isArray(q) || typeof q[0] !== 'string' || SP.includes(q[0]) || P[q[0]])); } catch (e) { return false; } }
    function open() {
        { const cur = nowKind(), GO = ['gshp', 'flt'].filter(g => (window.ppSlots || []).includes(g)), L = TOUR.filter(x => GO.includes(x.g) && tourOk(x)).sort((a, b) => GO.indexOf(a.g) - GO.indexOf(b.g));
            PaperView.tourPick({ id: 'ptPick', sub: `지금 스티커 = <b>${KN[cur] || ''}</b>`,
                cards: L.map(x => ({ sec: SEC[x.g], sk: x.g, view: window.PT_VIEW ? PT_VIEW.get(x.k) : '', name: `${x.e} ${x.n}`, tags: usedOf(x).map(m2 => [m2, UN[m2]]), tip: x.d, no: !canRun(x) })),
                pick: i => { const ex = L[i]; if (!ex) return; if (!canRun(ex)) { noRun(ex); return false; } start(ex); } }); }
    }
    window.padTour = { open, start: i => start(TOUR[i]), finish, TOUR, shpSteps, get state() { return { on: T.on, i: T.i, done: !!T.done, err: T.err || '' }; }, set fast(v) { T.fast = !!v; }, set speed(v) { T.speed = +v || 1; } };
})();
