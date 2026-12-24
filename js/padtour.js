/* 말랑달콤 다이어리 - js/padtour.js
   🎓 그림판 예시 보기 (도련 11-19 · 1305 · 1306 예시 바꿈 : ✨ 가만히 9 (그림 · 곡선로는 어려운 것) + 🎬 움직이는 9 (실험)) : 글 대신 · 예시를 고르면 진짜 그림판에서 마우스가 움직이며 메뉴를 눌러 만드는 과정을 보여 줘요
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
    const TOUR = [];   // 🎓 예시 = 아래에서 넣어요 (⚡ 모양 · ⚡ 패턴 · 🧱 필터 · 🎬 모션 · 🧩 CSS · 🌀 SVG 예시 = ../격리/CSS_SVG)
    /* 💠 모양 예시 (도련 12-20 '따라 보기는 위 예시에서 · 마우스가 부드럽게 움직이며') : 자료 = ShapeKit.REC 하나 (미리보기 js/padtourview.js 도 같은 자료)
       부품 서랍 → 부품 → 합치기 · 고르기 · 막대 → 종이 위 색 점 손잡이 끌기 (window.ppShpTour.h = 손잡이 자리) */
    const SHT = t => `#ppTools [data-shp="${t}"]`, SHK = k => `#ppProp .pp-shcard.on input[data-shk="${k}"]`;
    function shpSteps(R, G) {   // G = ⚡ (셰이더 모양 · 패턴)
        const K = window.ShapeKit, kit = R.kit || 'shp', nSrc = R.s.filter(q => q[0] === 'src').length, cp = o => JSON.parse(JSON.stringify(o));   // 🔲 패턴 예시 = 💠 모양 (src) 먼저 → 🔲 패턴에서 가져와 깔기 (도련 12-21)
        const start = k => k === 'pat' ? [{ c: M(G ? 'gpat' : 'pat'), say: '🔲 패턴 = 고른 💠 모양 레이어에 붙여요 · 부품을 누르면 붙어요' }]   // 🔲 패턴 = 모양 레이어에 붙는 효과 (도련 12-24 · ＋ 패턴 단추 없음)
            : [{ c: M(G ? { shp: 'gshp', pat: 'gpat' }[k] : k), say: G ? '💠 모양 = 원리 부품을 쌓아요 (셰이더)' : '💠 모양 = 원리 부품을 쌓아요' }, { c: `#tbWsR [data-l="${k}"]`, say: '＋ 모양 레이어를 만들어요 (오른쪽 레이어 칸)' }];
        let PT = kit === 'pat' && !nSrc, inSrc = nSrc > 0; const out = start(nSrc ? 'shp' : kit);
        const COLC = (at, c, say) => (window.ppColBase || []).includes(String(c).toLowerCase()) ? { c: `#ppProp [data-${at}="${String(c).toLowerCase()}"]`, say } : { v: `#ppProp input[data-colx="${at}"]`, val: c, say: say || '' };   // 🎨 기본 색이면 톡 · 아니면 🎨 마음대로 칸에 (12-21)
        let col = null, first = true, last = null, cur = null;
        /* 🔲 패턴 줄 = 사용자 길 그대로 (도련 12-24 '예시에 없앤 메뉴가 나와요') : 💠 모양 · 📄 종이 가득 단추 없이
           · 종이 가득 + 무늬 = 무늬만 누르면 알아서 · 종이 가득만 있는 줄 = 빼요
           · 모양 (조각) = 첫 메뉴가 알아서 만든 조각을 열어 맞추고 · 둘째부터 = ＋ 💠 모양 하나 더 · 다르게 · 색 · 마무리가 먼저면 그 줄의 칸 메뉴부터 */
        const MENU = t => K.P[t] && t !== 'use' && t !== 'fill', CAT = t => K.catOf(K.P[t], 'pat'), rows = [], S2 = [];
        { let cur0 = null, inS = nSrc > 0; R.s.forEach(q => { if (q[0] === 'new' && (inS || kit === 'pat')) { inS = false; cur0 = [q]; rows.push(cur0); return; } if (cur0) cur0.push(q); else S2.push(q); }); }
        rows.forEach(row => { const head = row[0]; let b = row.slice(1);
            if (b.length && b[0][0] === 'fill') { if (b.some(q => MENU(q[0]) && CAT(q[0]) === '무늬')) b = [...b.slice(1), ['_front']]; else if (!b.some(q => MENU(q[0]))) return; }   // 종이 가득 줄 = 바탕 = 그리는 곳 앞 (⚙ 레이어 설정)
            if (b.length && b[0][0] === 'use') { const U = b.filter(q => q[0] === 'use'); let rest = b.filter(q => q[0] !== 'use'); let mi = rest.findIndex(q => MENU(q[0]));
                if (mi >= 0 && ['다르게', '색', '마무리'].includes(CAT(rest[mi][0]))) { const ki = rest.findIndex((q, k) => k > mi && MENU(q[0]) && CAT(q[0]) === '칸'); if (ki > 0) { const kq = rest.splice(ki, 1)[0]; rest.splice(mi, 0, kq); } }
                if (mi >= 0) { const M = rest[mi].slice(); while (M.length < 4) M.push(undefined); M[4] = U; M[5] = rest.slice(0, mi).filter(q => q[0] === 'cols'); b = [M, ...rest.slice(0, mi).filter(q => q[0] !== 'cols'), ...rest.slice(mi + 1)]; } }
            S2.push(head, ...b); });
        const useAdj = U => { const o = []; U.forEach(([, v], k) => { v = v || {}; o.push(k ? { c: '#ppProp [data-shmore]', say: '＋ 💠 모양 하나 더 = 조각에 모양을 더해요' } : { c: '#ppProp .pp-shhd[data-sti="0"]', say: '💠 저절로 생긴 조각 (모양) 을 열어요' });
                const r = v.ref != null ? v.ref : nSrc - 1; o.push({ c: `#ppProp .pp-shcard.on [data-shrefr="${nSrc - 1 - r}"]`, opt: 1, say: '' }); if (v.pc) o.push({ c: `#ppProp .pp-shcard.on [data-shpc="${v.pc}"]`, say: '' });
                o.push({ v: SHK('s'), val: v.s != null ? v.s : K.P.use.d.s, say: k ? '' : '크기 = 칸에 맞게' }); ['x', 'y', 'a'].forEach(q => { if (v[q] != null) o.push({ v: SHK(q), val: v[q], say: '' }); }); });
            o.push({ c: () => { const h = [...document.querySelectorAll('#ppProp .pp-shhd')]; return h[h.length - 1]; }, say: '' }); return o; };
        const colsSt = v => { const o = []; v.forEach((c, i) => { if (!i) return; if (i >= 2) o.push({ c: '#ppProp [data-pcadd]', say: i === 2 ? '＋ 색 하나 더' : '' }); o.push({ c: `#ppProp [data-pslot="${i}"]`, say: i === 1 ? `🎨 패턴 색 ${v.length} 가지` : '' }, COLC('shcol', c, '')); }); return o; };
        S2.forEach(([t, v, say, hand, U, C0]) => {
            if (t === '_front') { out.push({ c: () => document.querySelector('#ppLy .pp-lyset') ? null : document.querySelector('#ppLy .pp-ly.on [data-a="set"]'), opt: 1, say: '⚙ 레이어 설정 = 종이 전체 바탕으로' }, { c: '#ppLy .pp-lyset [data-pos="front"]', say: '그리는 곳 = 앞 (종이 가득)' }); return; }
            if (t === 'src' || t === 'new') { if (t === 'new' && inSrc) { inSrc = false; PT = true; first = true; out.push(...start('pat')); }
                if (!first) { if (PT) out.push({ c: '#ppLy .pp-ly.hasfx:not(.pp-fxr)', say: say || '🗂️ 원본 💠 모양 레이어를 골라요 = 새 패턴 줄' }, { c: M(G ? 'gpat' : 'pat'), say: '' }); else out.push({ c: '#ppLy .pp-ly.on + .pp-shkids [data-shnew]', say: say || '＋ 새 모양 = 빈칸' }); } else if (say && nSrc) out.push({ say }); first = false; col = v; return; }
            if (t === 'grad') { const T = () => window.ppShpTour, GD = (id, q, say) => ({ drag: () => T() ? [T().gh(id), T().at(q)] : [[.5, .5], [.5, .5]], say: say || '' });   // 🌈 종류 · 끝 색 · 종이 위 손잡이 자리 (12-21)
                out.push({ c: `#ppProp [data-shgk="${v.k || 'lin'}"]`, say: v.k === 'rad' ? '◎ 원형 그라데이션' : v.k === 'free' ? '✦ 자유 점 = 색 점마다 그 색' : '🌈 선형 그라데이션 = 시작 색 → 끝 색' }); if (v.c2) out.push(COLC('shg2', v.c2, ''));
                if (v.a) out.push(GD('a', v.a, '👆 시작 점')); if (v.b) out.push(GD('b', v.b, '👆 끝 점')); if (v.c) out.push(GD('c', v.c, '👆 가운데')); if (v.f) out.push(GD('f', v.f, '👆 빛'));
                if (v.r) out.push({ drag: () => { const g = T() && window.ppTest && ppTest().sel && ppTest().sel.sh.gr; return T() && g ? [T().gh('r'), T().at([g.c[0] + v.r, g.c[1]])] : [[.5, .5], [.5, .5]]; }, say: '👆 크기' });
                (v.pts || []).forEach(([x, y, c], n) => { if (n >= 2) out.push({ c: '#ppProp [data-shgadd]', say: n === 2 ? '＋ 색 점 더' : '' }); out.push({ c: `#ppProp [data-shgp="${n}"]`, say: '' }, COLC('shg2', c, ''), GD('p' + n, [x, y], n ? '' : '👆 색 점을 끌어 놓아요')); });
                return; }
            if (t === 'look') { if (v.fl) out.push({ c: `#ppProp [data-shfl="${v.fl}"]`, say: v.fl === 'both' ? '✒️🎨 면 + 선' : '' }); if (v.lw) out.push({ v: '#ppProp input[data-shk="lw"][data-i="g"]', val: v.lw, say: '' }); if (v.lc) out.push(COLC('shlc', v.lc, '✒️ 선 색'));   // ✒️ 면 · 선 · ✨ 펄 · 투명도 (12-21)
                if (v.pg != null) out.push({ v: '#ppProp input[data-shk="pg"][data-i="g"]', val: v.pg, say: '✨ 알갱이 = 색이 모래처럼 섞여요' }); if (v.ps != null) out.push({ v: '#ppProp input[data-shk="ps"][data-i="g"]', val: v.ps, say: '✨ 반짝이 = 흰 점' }); if (v.op != null) out.push({ v: '#ppProp input[data-shk="op"][data-i="g"]', val: v.op, say: '투명도를 낮춰 비치게' }); return; }   // 🌈 (12-20)
            if (t === 'blend') { (v.at || []).forEach((j, n) => out.push({ c: `#ppLy [data-shlk="${j}"]`, say: n ? '' : '🔀 모양 사이 섞기 = 목록의 두 모양 사이 단추' }, { v: `#ppLy input[data-shbn="${j}"]`, val: v.n, say: n ? '' : `막대 = 몇 장 (끝 = 부드럽게)` })); return; }   // 🔀 사이마다 (12-20)
            if (t === 'cols') { out.push(...colsSt(v)); return; }
            let base; if (t === 'set') { t = last; base = cur; out.push({ say }); } else { out.push({ c: SHT(t), say }); base = cp(K.P[t].d); if (col) { if (PT) out.push({ c: '#ppProp [data-pslot="0"]', say: '' }); out.push(COLC('shcol', col, '🎨 색을 골라요')); col = null; } if (C0) C0.forEach(q => out.push(...colsSt(q[1]))); if (U) out.push(...useAdj(U)); }
            if (t === 'use' && v.ref != null && v.ref !== nSrc - 1) out.push({ c: `#ppProp .pp-shcard.on [data-shrefr="${nSrc - 1 - v.ref}"]`, say: '' });   // 💠 몇 번째 모양 (막 만든 모양이 처음 값)
            const p = K.P[t], tgt = Object.assign(cp(base), v), cov = new Set(); last = t; cur = tgt;
            (hand || []).forEach(id => { const h = (p.hd ? p.hd(tgt) : []).find(q => q.id === id); if (!h) return; const tmp = cp(base); h.set(tmp, h.p); Object.keys(tmp).forEach(k => { if (tmp[k] !== base[k]) cov.add(k); }); });
            if (v.pc) out.push({ c: `#ppProp .pp-shcard.on [data-shpc="${v.pc}"]`, say: '' });   // 🎨 조각 색 (12-20)
            if (v.mode) out.push({ c: `#ppProp .pp-shcard.on [data-shm="${v.mode}"]`, say: v.mode === '－ 빼기' ? '－ 빼기 = 앞 모양에서 덜어내요' : v.mode === '∩ 겹친 곳' ? '∩ 겹친 곳만 남겨요' : '' });
            (p.sel || []).forEach(([k]) => { if (v[k] != null) out.push({ c: `#ppProp .pp-shcard.on [data-shs="${k}"][data-v="${v[k]}"]`, say: '' }); });
            Object.keys(v).forEach(k => { if (k === 'mode' || cov.has(k) || (p.sel || []).some(q => q[0] === k)) return; if (k !== 'sk' && !p.f.some(f => f[0] === k)) return; out.push({ v: SHK(k), val: v[k], say: k === 'sk' ? '🫧 말랑을 올리면 말랑하게 붙어요' : '' }); });
            (hand || []).forEach(id => out.push({ drag: () => { const T = window.ppShpTour; return T ? [T.h(id), T.h(id, tgt)] : [[.5, .5], [.5, .5]]; }, say: '👆 종이 위 색 점을 끌어요' }));
        });
        if (PT && nSrc) out.push({ c: '#ppLy .pp-ly.hasfx:not(.pp-fxr) .eye', say: '👁 원본 모양을 끄면 = 종이 전체 벽지 (켜면 모양 안에만 채워요)' });   // 🔲 패턴 줄 = 원본 안에만 (📎) · 원본을 끄면 종이 가득 (12-24)
        out.push({ c: '#ppProp .pp-shcard.on .pp-shhd', opt: 1, say: '완성! 👁 로 한 단계씩 꺼 보면 원리가 보여요' });
        return out;
    }
    /* ⚡ 모양 예시 (도련 12-23 '셰이더로 만든 모양으로 예시보기 · 두 예시보기의 모양으로 비교') = 💠 모양 예시와 같은 자료 · 같은 차례 · ⚡ 모양 모드에서 (레이어는 부품을 누르면 생겨요) */
    if (window.ShapeKit) ShapeKit.REC.forEach(R => { const pat = R.kit === 'pat'; if (R.kit && !pat) return; TOUR.push({ m: 's', g: pat ? 'gpat' : 'gshp', lv: R.lv, e: R.e, k: (pat ? 'gpat-' : 'gshp-') + R.k, n: R.n, d: R.d, s: shpSteps(R, true) }); });   // ⚡ 모양 · ⚡ 패턴 예시 (같은 레시피 · 셰이더)
    /* 🧱 필터 예시 (도련 12-23 '필터 부품이 쓸만한지 검증하는 데 좋은 건 예제 보기 · 부품만으로 얼음판 반사 · 눈 내리는 날 · 불꽃 · 금박 · 지지직 글리치 · 타는 종이')
       = 💠 모양으로 그림 하나 → 🧱 필터 모드에서 부품을 하나씩 쌓고 값을 바꿔요 (부품 · 값 이름 = js/stackfx.js D) · 미리보기 = img/ptv/fx-*.webp
       걸음 자료 [부품, { 값 }, { 값 이름: 〰 · 🧩 달기 }, 말풍선] · 값이 처음 값과 같으면 안 바꿔요 */
    const MV = (lo, hi, w = 1, n = 1) => ({ k: 'mv', w, n, lo, hi });
    const GLOW = (r, c, k = 1) => [['put', { k: 2 }, null, '📦 지금 층을 칸 다에 담아요'], ['bigblur', { r: r * .9 }, null, '🌫️ 크게 흐리기 = 빛이 번져요'], ['tint', { c, k: 1 }, null, '🖍 빛 색'], ['opac', { k: Math.min(1, k * .8) }], ['pjoin', { k: 2, w: 5 }, null, '➕ 담아 둔 칸을 위에 = 빛 번짐 완성']];
    const FXR = [   /* 🧱 필터 예시 = 레이어 줄 여러 개 (도련 12-24 '그림 앞 · 뒤는 레이어 칸에서') : rows 차례대로 만들어요 · back = 그리는 곳 뒤 · op 투명도 · bl 섞는 법 · hide 원본 숨기기 */
        { k: 'ice', e: '🧊', n: '얼음판 반사', d: '얼음판 · 비친 그림 (원본 뒤) · 얼음 금 (원본 앞) · 줄 3개', src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, say: '🧱 줄 하나 = 얼음판 (원본 뒤)', st: [['solid', { c: '#cfe6fa' }, null, '🟪 얼음판 색'], ['oval', { x: .5, y: .86, rx: .46, ry: .2, s: .6 }], ['opac', { k: .8 }]] },
            { back: 1, say: '🧱 줄 둘 = 비친 그림 (원본 뒤)', st: [['flip', { h: .7 }, null, '🔃 아래로 뒤집어 비춰요'], ['nwarp', { z: 8, k: .006 }, null, '🫠 살짝 일렁'], ['tint', { c: '#cfe8ff', k: .4 }, null, '🖍 얼음빛'], ['oval', { x: .5, y: .86, rx: .38, ry: .2, s: .55 }, null, '⬭ 얼음판 안만'], ['opac', { k: .75 }]] },
            { say: '🧱 줄 셋 = 얼음 금 (원본 앞)', st: [['crack', { z: 8, w: .003 }, null, '🕸 얼음 금'], ['oval', { x: .5, y: .86, rx: .44, ry: .19, s: .6 }], ['opac', { k: .8 }]] }] },
        { k: 'snow', e: '❄️', n: '눈 내리는 날', d: '푸른 저녁 (원본 뒤) · 쌓인 눈 · 떨어지는 눈 (원본 앞) · 줄 3개', src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, say: '🧱 푸른 저녁 하늘 (원본 뒤)', st: [['solid', { c: '#9fb8e0' }], ['oval', { x: .5, y: .45, rx: .42, ry: .5, s: .5 }], ['opac', { k: .4 }]] },
            { say: '🧱 떨어지는 눈 (원본 앞)', st: [['fall', { w: 0, z: 12, r: .22, n: .45, a: 90, v: 1, j: .5 }, null, '❄️ 떨어지는 알갱이 = 눈송이'], ['tint', { c: '#ffffff', k: 1 }], ['bright', { b: .8 }]] },
            { say: '🧱 쌓인 눈 (원본 앞)', st: [['face', { w: 0, s: .25 }, null, '🌗 윗면만 = 눈 쌓일 곳'], ['ring', { a: -.03, b: .01, s: .01 }, null, '◌ 테두리 가까이만'], ['tint', { c: '#ffffff', k: 1 }], ['bright', { b: .6 }, null, '☀️ 하얗게']] }] },
        { k: 'fire', e: '🔥', n: '불꽃', d: '불꽃 (원본 뒤) · 불빛 (원본 앞) · 줄 2개', src: ['#ff8fb8', 'heart', { r: 80 }], rows: [
            { back: 1, say: '🧱 불꽃 = 원본 뒤', st: [['cloud', { s: 2.8 }, { y: MV(0, 8) }, '☁️ 구름 무늬 · 세로 자리에 〰 흐르기 = 위로 올라가요'], ['ring', { a: 0, b: .05, s: .035 }, null, '◌ 테두리 바깥만'], ['side', { w: 0, c: .7, s: .2 }, null, '◐ 위쪽만'], ['smear', { a: 270, l: .22 }, null, '💨 위로 번지기 = 불길'], ['thr', { t: .4, s: .09 }, null, '⊿ 문턱 = 또렷한 불꽃 모양'],
               ['grad', { a: '#d81c00', b: '#ff8200', c: '#ffe680', o: .05 }, null, '🌈 색 띠 = 빨강 → 주황 → 노랑'], ...GLOW(.035, '#ff6a00', 1.2)] },
            { op: .45, say: '🧱 불빛 = 원본 앞 (투명도 45%)', st: [['ring', { a: -.03, b: 0, s: .02 }, null, '◌ 안쪽 테두리'], ['tint', { c: '#ff7a1a', k: 1 }, null, '🖍 불빛이 비쳐요']] }] },
        { k: 'gold', e: '🥇', n: '금박', d: '색 띠로 금빛 · 대비 · 볼록 새김 · 금속 결 (줄 1개)', src: ['#ffb3c8', 'star', { r: 90 }], rows: [
            { say: '🧱 금박 = 원본 앞', st: [['grad', { a: '#2a1500', b: '#a06a12', c: '#ffe08a', o: -.28 }, null, '🌈 색 띠 = 어두운 금 → 밝은 금'], ['bright', { c: .45 }, null, '☀️ 대비를 올려요'], ['emboss', { k: 1 }, null, '🪨 볼록 새김'], ['shine', { k: 1.5, m: .25 }, { o: MV(0, 6.283) }, '🥄 금속 반사결 · 흐르기에 〰 = 반짝 흘러요']] }] },
        { k: 'glitch', e: '📺', n: '지지직 글리치', d: '주사선 (곱하기) · 줄 밀림 · 색 어긋남 · 원본 숨기기 (줄 2개)', src: ['#7fb8ff', 'heart', { r: 80 }], rows: [
            { hide: 1, say: '🧱 지지직 = 원본 대신', st: [['slice', { n: 24, k: .06, p: .4 }, { o: MV(0, 20, 2, 4) }, '📺 줄 밀림 · 번호에 〰 깜박 = 지지직'], ['split', { a: 0 }, { l: MV(.008, .03, 2, 4) }, '🎞 색 어긋남 · 거리에 〰 깜박']] },
            { bl: 'multiply', say: '🧱 주사선 = 곱하기', st: [['stripe', { f: 90, a: 90 }, null, '🦓 가는 줄무늬 = 주사선'], ['inside'], ['opac', { k: .18 }]] }] },
        { k: 'burn', e: '📜', n: '타는 종이', d: '타는 테두리 빛 · 탄 자국 (줄 2개)', src: ['#ffe2a8', 'circle', { r: 95 }], rows: [
            { say: '🧱 탄 자국', st: [['cloud', { s: 3 }, null, '☁️ 같은 구름 무늬'], ['bright', {}, { b: MV(-.9, .5) }, '같은 흐르기'], ['thr', { t: .6, s: .03 }], ['inside'], ['tint', { c: '#3a1a08', k: 1 }, null, '🖍 까맣게 탄 자국']] },
            { say: '🧱 타는 테두리', st: [['cloud', { s: 3 }, null, '☁️ 구름 무늬 = 타 들어갈 자리'], ['bright', {}, { b: MV(-.9, .5) }, '☀️ 밝기에 〰 흐르기 = 점점 타 들어가요'], ['thr', { t: .6, s: .03 }, null, '⊿ 문턱'], ['inside'], ['edge', { w: .004, c: '#ff7a00' }, null, '✏️ 윤곽선 = 타는 테두리'], ['inside'], ...GLOW(.015, '#ff3a00', 1.5)] }] }
    ];
    function fxSteps(R) {
        const F = window.StackFx; if (!F) return [];
        const G = !(window.ppSlots || []).includes('shp'), out = shpSteps({ s: [['new', R.src[0], G ? '💠 먼저 💠 모양으로 그림을 하나 그려요' : '💠 먼저 💠 모양으로 그림을 하나 그려요'], [R.src[1], R.src[2], '']] }, G).slice(0, -1);   // 🗂 자리표에 💠 모양이 없으면 ⚡ 모양으로
        out.push({ c: M('flt'), say: '🧱 필터 = 부품을 위에서부터 쌓아요' }, { c: '#ppToolT [data-sftab="pt"]', say: '' });
        const HOST = '#ppLy .pp-ly.hasfx:not(.pp-fxr)';
        R.rows.forEach((W, ri) => { if (ri) out.push({ c: HOST, say: '🗂️ 원본을 골라요 = 새 필터 줄' }, { c: M('flt'), say: '' }); if (W.say) out.push({ say: W.say });
        W.st.forEach(([t, v, at, say], i) => { const d = F.D[t]; out.push({ c: `#ppTools [data-sfa="${t}"]`, say: say || '' });
            (d.ps || []).forEach(q => { const k = q[0], val = v[k], a = at && at[k];
                if (val != null && val !== q[2]) out.push(F.isSel(q) ? { c: `#ppProp [data-sfs="${i}:${k}:${val}"]`, say: '' } : { v: `#ppProp [data-sfv="${i}:${k}"]`, val, say: '' });
                if (a) { out.push({ c: `#ppProp [data-sfat="${i}:${k}:${a.k}"]`, say: a.k === 'mv' ? '〰 움직임 달기' : '🧩 무늬 달기' });
                    if (a.w) out.push({ c: `#ppProp [data-sfw="${i}:${k}:${a.w}"]`, say: '' });
                    out.push({ v: `#ppProp [data-sfv="${i}:${k}:lo"]`, val: a.lo, say: '' }, { v: `#ppProp [data-sfv="${i}:${k}:hi"]`, val: a.hi, say: '' });
                    if (a.k === 'mv' && a.n > 1) out.push({ v: `#ppProp [data-sfv="${i}:${k}:n"]`, val: a.n, say: '' }); } }); });
            if (W.back || W.op || W.bl) out.push({ c: () => document.querySelector('#ppLy .pp-lyset') ? null : document.querySelector('#ppLy .pp-ly.on [data-a="set"]'), opt: 1, say: '⚙ 레이어 설정을 펼쳐요' });   // ⚙ 레이어 설정 = 그 줄 밑 (12-24)
            if (W.back) out.push({ c: '#ppLy .pp-lyset [data-pos="back"]', say: '그리는 곳 = 뒤 (원본 뒤에 깔려요)' }); if (W.op) out.push({ v: '#ppLy .pp-lyset input[data-pk="lop"]', val: W.op, say: '' }); if (W.bl) out.push({ c: `#ppLy .pp-lyset [data-bl="${W.bl}"]`, say: '' }); if (W.hide) out.push({ c: HOST + ' .eye', say: '👁 원본은 숨겨요 (지지직만 보여요)' }); });
        out.push({ say: '완성! 오른쪽 👁 로 부품을 하나씩 꺼 보면 원리가 보여요' });
        return out;
    }
    FXR.forEach(R => TOUR.push({ m: 's', g: 'flt', lv: 2, e: R.e, k: 'fx-' + R.k, n: R.n, d: R.d, get s() { return this._s || (this._s = fxSteps(R)); } }));   // 걸음 = 처음 볼 때 (StackFx 가 읽힌 뒤)
    const GN = { css: '🧩 CSS', svg: '🌀 SVG', mix: '🔗 섞기', shp: '💠 모양', gshp: '💠 모양', gpat: '🔲 패턴', pat: '🔲 패턴', flt: '🧱 필터' };

    /* ---------- 화면 ---------- */
    const T = { on: false, run: 0, i: 0, ex: null, pause: false, step: false, speed: 1, follow: false, fast: false };
    const wait = ms => waitMs(T.fast ? 0 : ms / T.speed);
    async function hold() { while (T.on && T.pause && !T.step) await waitMs(80); T.step = false; }
    function ui() {
        if ($('#ptCur')) return;
        const d = document.createElement('div'); d.id = 'ptWrap';
        d.innerHTML = PaperView.tourWrap('pt') + PaperView.tourBar('pt');   // 🎓 모션 예시 보기와 한 벌 (js/paperview.js)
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
        } catch (e) { console.warn('🎓 예시 보기', e); bub('⚠ 메뉴를 찾지 못했어요 · ✕ 끝내기를 눌러요'); T.err = String(e.message || e); return; }
        if (run !== T.run) return; T.done = true; bub(''); ring(null); if (!T.fast) ask();
    }
    function ask() {
        bub(''); PaperView.tourDone('pt', `${T.ex.e} ${T.ex.n}`, k => { if (k === 'close') finish(false); if (k === 'again') restart(); if (k === 'more') { finish(false); open(); } });   // 🎓 모션과 한 벌
    }
    function restart() { const ex = T.ex; if (!ex) return; const d = $('#ptDone'); if (d) d.remove(); ppTourHook.end(false); ppTourHook.begin(); T.pause = false; const b = $('#ptBar [data-pt="play"]'); if (b) b.textContent = '⏸'; play(ex); }
    function start(ex) {
        if (!window.ppTourHook || !ppTourHook.on) return; if (!canRun(ex)) { noRun(ex); return; } if (ppTourHook.busy) ppTourHook.end(false);
        if (!ppTourHook.begin()) return; T.on = true; T.pause = false; T.done = false; T.err = ''; ui(); document.body.classList.add('pt-on'); play(ex);
    }
    function finish() { T.run++; const d = $('#ptDone'); if (d) d.remove(); T.on = false; gone(); document.body.classList.remove('pt-on'); if (window.ppTourHook && ppTourHook.busy) ppTourHook.end(false); }   // 예시 보기 결과는 가져가지 않아요 (도련 11-19 · 늘 원래 그림으로)
    /* ---------- 고르는 창 ---------- */
    const KN = { leaf: '속지', tk: '떡메모지', tape: '마스킹테이프', paper: '모조지', seal: '씰', piece: '조각' };   // 🏷️ 스티커 종류 (js/tablet.js APPS 차례)
    const KALL = Object.keys(KN);                                                 // 🎬 움직이는 예시도 6개 종류 모두 (도련 12-17 · 예전 = 씰 · 조각만)
    const UN = { px: '✏️ 그림', vec: '✒️ 곡선', shp: '💠 모양', gshp: '💠 모양', gpat: '🔲 패턴', pat: '🔲 패턴', flt: '🧱 필터', css: '🧩 CSS', svg: '🌀 SVG' };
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
    /* 🎓 예시 보기 하나로 (도련 12-22 '모양 · 패턴 · 모션 예시보기를 합쳐 · 한 번에 다 볼 수 있게 · css · svg 는 레거시라 숨겨') : 💠 모양 + 🔲 패턴 + 🎬 모션 카드를 한 창에 · CSS · SVG 예시는 안 보여요 */
    const SEC = { shp: '💠 모양 예시 <small>모양으로 완성하는 스티커</small>', gshp: '💠 모양 예시 <small>같은 모양을 셰이더로</small>', gpat: '🔲 패턴 예시 <small>같은 패턴을 셰이더로</small>', pat: '🔲 패턴 예시 <small>그림 · 모양을 패턴으로 완성</small>', flt: '🧱 필터 예시 <small>그림 · 모양에 필터 부품을 쌓아 완성</small>', mo: '🎬 모션 예시 <small>움직이는 스티커로 완성</small>' };   // 🗂 고르는 창 칸 나누기 (도련 12-23 '섞여 있는 느낌 · 구분')
    function open() {
        const H = window.ppTourHook; const go = () => {
            const cur = nowKind(), GO = ['shp', 'gshp', 'pat', 'gpat', 'flt'].filter(g => (window.ppSlots || []).includes(g)), L = TOUR.filter(x => GO.includes(x.g)).sort((a, b) => GO.indexOf(a.g) - GO.indexOf(b.g)), MC = window.fxTour && fxTour.cards ? fxTour.cards() : null, mo = MC ? MC.cards.map(c => Object.assign(c, { sec: SEC.mo, sk: 'mo' })) : [];
            const m = PaperView.tourPick({ id: 'ptPick', sub: `💠 모양 · 🔲 패턴 · 🧱 필터 · 🎬 모션 예시 · 예시를 누르면 마우스가 움직이며 만들어요 · 지금 그림은 그대로 두고 연습 종이에서 · 지금 스티커 = <b>${KN[cur] || ''}</b>`,
                cards: L.map(x => ({ sec: SEC[x.g], sk: x.g, view: window.PT_VIEW ? PT_VIEW.get(x.k) : '', name: `${x.e} ${x.n}`, tags: usedOf(x).map(m2 => [m2, UN[m2]]), tip: x.d, no: !canRun(x) })).concat(mo),
                pick: i => { if (i >= L.length) { if (H && H.moGo) H.moGo(i - L.length); return; } const ex = L[i]; if (!canRun(ex)) { noRun(ex); return false; } if (H && H.moOff) H.moOff(); start(ex); } });
            if (MC) MC.run(m); };
        if (H && H.moReady) H.moReady().then(go, go); else go();
    }
    window.padTour = { open, start: i => start(TOUR[i]), finish, TOUR, get state() { return { on: T.on, i: T.i, done: !!T.done, err: T.err || '' }; }, set fast(v) { T.fast = !!v; }, set speed(v) { T.speed = +v || 1; } };
})();
