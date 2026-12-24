/* 말랑달콤 다이어리 - js/padtourview.js
   🎓 따라 보기 미리보기 (도련 11-19 · 1312 "글씨로만 되어 있어서 와닿지 않아 · 실제 모습을 보여줘 · 파일 하나에 코드를 다 넣어서")
   - 예시 하나 = 진짜 CSS · SVG 코드 한 덩어리 (js/padtour.js TOUR 의 k 와 같은 이름)
   - 고르는 창에서 바로 그려요 → 아이패드에서 미리보기만 봐도 그 코드가 잘 먹히는지 알 수 있어요
   - 모든 class · id 는 ptv-이름 으로 시작 (다른 화면과 안 섞여요) · 미리보기 칸 = 160 × 110 */
(function () {
    'use strict';
    const V = {};   // 🧩 CSS · 🌀 SVG 예시 미리보기 = ../격리/CSS_SVG
    /* 💠 모양 예시 = ShapeKit.REC 를 그대로 계산해서 그려요 (도련 12-20 · 예시 걸음과 같은 자료 · 한 번 그리면 기억) */
    const SHV = {};
    function shpView(k) {
        if (SHV[k] != null) return SHV[k]; const K = window.ShapeKit, R = K && K.REC.find(r => 'shp-' + r.k === k); if (!R) return '';
        const G = []; let g = null, last = null; Object.assign(K.CTX, { x0: -150, y0: -150, x1: 150, y1: 150 });   // 🔲 패턴 = 미리보기 칸이 종이
        const SRC = [];   // 💠 패턴 예시의 모양 (src) = 그리지 않고 🔲 패턴이 가져다 써요 (12-21)
        R.s.forEach(([t, v]) => { if (t === 'src') { g = { c: v, steps: [], src: 1, id: SRC.length }; SRC.push(g); return; } if (t === 'new') { g = { c: v, steps: [], cols: null }; G.push(g); return; } if (t === 'cols') { g.cols = v; return; } if (t === 'grad') { g.gr = v; return; } if (t === 'look') { g.lk = v; return; } if (t === 'blend') return; if (t === 'set') { Object.assign(last.v, v); return; } const st = K.newStep(t, g.steps.some(q => K.P[q.t].prim)); Object.assign(st.v, v); g.steps.push(st); last = st; });
        let gn = 0; const defs = [], paintOf = g => { const v = g.gr; if (!v) return g.c; const id = 'pv' + k.replace(/\W/g, '') + (gn++);   // 🌈 미리보기 그라데이션 (자유 점 = 점 차례대로 선형 · 12-21)
            if (v.k === 'rad') { const c = v.c || [0, 0]; defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c[0]}" cy="${c[1]}" r="${v.r || 100}"><stop offset="0" stop-color="${g.c}"/><stop offset="1" stop-color="${v.c2}"/></radialGradient>`); }
            else if (v.k === 'free') { const P0 = v.pts[0], P1 = v.pts[v.pts.length - 1]; defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${P0[0]}" y1="${P0[1]}" x2="${P1[0]}" y2="${P1[1]}">${v.pts.map((q, i) => `<stop offset="${i / (v.pts.length - 1)}" stop-color="${q[2]}"/>`).join('')}</linearGradient>`); }
            else { const a = v.a || [0, -100], b = v.b || [0, 100]; defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" stop-color="${g.c}"/><stop offset="1" stop-color="${v.c2}"/></linearGradient>`); }
            return `url(#${id})`; }, lkOf = g => { const L = g.lk || {}; return (L.op != null ? ` opacity="${L.op}"` : '') + (L.fl === 'both' ? ` stroke="${L.lc || '#ffffff'}" stroke-width="${(L.lw || 2) * 1.5}" stroke-linejoin="round"` : ''); };
        const pd = Ls => 'M' + Ls.map(l => l.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('M'), ph = (c, Ls) => Ls.length ? `<path fill="${c}" fill-rule="evenodd" stroke="${c === '#ffffff' ? '#d8c3cc' : 'none'}" stroke-width="2" d="${pd(Ls)}"/>` : '';
        K.CTX.src = ref => SRC[ref] || null;
        G.forEach(g => { const U = g.steps.filter(q => q.t === 'use'); if (!U.length) return; const cm = g.steps.some(q => K.P[q.t] && !K.P[q.t].meta && K.catOf(K.P[q.t], 'pat') === '색'), cols = [];   // 🗂 조각 = 모양 레이어 통째로 · 색 = 모양 색 그대로 (앱 patCols 와 같은 셈 · 12-25)
            U.forEach(q => { q.v.parts = (q.v.ref === '*' || SRC[q.v.ref] == null ? SRC.map(x => x.id) : [q.v.ref]).map(id => { const c = SRC[id].c; let i = cols.indexOf(c); if (i < 0) { i = cols.length; cols.push(c); } return [id, cm ? 0 : i]; }); });
            if (!cm && cols.length) { g.c = cols[0]; g.cols = cols.length > 1 ? cols : null; } });
        const d = G.map(g => { K.fixModes(g.steps); const F = K.compile(g.steps); if (!F) return ''; { const PC = K.pcs(g.steps); if (PC) return PC.map(pc => { const G = K.compile(g.steps, { pc }); return G ? ph((g.cols || [g.c])[Math.min(pc, (g.cols || [g.c]).length - 1)], K.loops(G, -150, -150, 150, 150, 3.2)) : ''; }).join(''); }   // 🎨 조각 색 (12-20)
            if (g.cols && g.cols.length > 1 && F.col) return K.loopsMulti(F, g.cols.length, -150, -150, 150, 150, 3.2).map((Ls, i) => ph(g.cols[i], Ls)).join('');
            if (g.gr || g.lk) { const Ls = K.loops(F, -150, -150, 150, 150, 3.2); return Ls.length ? `<path fill="${paintOf(g)}" fill-rule="evenodd"${lkOf(g)} d="${pd(Ls)}"/>` : ''; }
            return ph(g.c, K.loops(F, -150, -150, 150, 150, 3.2)); }).join('');
        return SHV[k] = `<svg width="104" height="104" viewBox="-150 -150 300 300">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${d}</svg>`;
    }
    /* 🧱 필터 예시 = 부품만으로 만든 결과 그림 (img/ptv/fx-이름.webp · 12-23) */
    const fxSrc = k => { const t = document.getElementById('keepFiles'), i = t && t.content.querySelector(`img[src^="img/ptv/${k}.webp"]`); return i ? i.getAttribute('src') : `img/ptv/${k}.webp`; };   // ?v= 지문 = index.html keepFiles 한 곳
    const fxView = k => `<img src="${fxSrc(k)}" width="76" height="106" alt="" style="border-radius:10px;object-fit:cover">`;
    window.PT_VIEW = { get: k => (k = String(k)).startsWith('gshp-') || k.startsWith('gpat-') ? shpView('shp-' + k.slice(5)) : k.startsWith('shp-') ? shpView(k) : k.startsWith('fx-') ? fxView(k) : V[k] || '', keys: () => Object.keys(V) };
})();
