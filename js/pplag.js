'use strict';
/* 말랑달콤 다이어리 - js/pplag.js
   🌡 모양이 느릴 때 기록
   쓰는 부품 : glshape · padpaint · ppshape · diag */

    /* 🌡 ⚡ 모양 버벅 기록 (도련 12-24 '특정 작업 때 온도가 오르고 팬이 빨리 돌고 렉 · 잠깐 멈추는 구간 · 알 수 있는 기록') : 그림판이 열려 있고 ⚡ 모양 모드이거나 ⚡ 레이어가 있을 때만 적어요
       - 멈춤 (gs-lag) = 화면이 0.25초 넘게 멈추면 · 무거움 (gs-hot) = 2초 넘게 계속 버벅이면 (한 초에 느린 화면 30% 넘게 · 10초에 한 번까지)
       - 적는 것 = 얼마나 · 마지막에 만진 것 (몇 ms 전) · 고른 레이어 모양들의 부품 · 종이 크기 · 지난 기록 뒤로 셰이더 준비 · 재료 그림 · 다시 그리기 횟수와 시간 (그림 · 계정은 안 적어요)
       - 보기 = 💻 📊 백엔드 상황판 → 🧾 기록 탭 (📋 복사 → Claude 에게) · 저장 = 이 기기 브라우저 문제 기록 (js/diag.js diag · 400줄까지) */
    const ppLAG = { on: false, last: 0, s0: 0, f: 0, slow: 0, hot: 0, hotAt: 0, act: '', at: 0, st0: null, pn: 0, pt: 0 };
    function lagAct(e) { const b = e.target && e.target.closest && e.target.closest('[data-shp],[data-k],[data-sba],[data-m],button,input,select'); if (!b || !b.closest('#ppBarX,#ppTools,#ppProp,#ppOpt,#ppToolT,.pp-wrap,#tbWs')) return;
        ppLAG.act = (b.dataset.shp ? '부품 ' + b.dataset.shp : b.dataset.k ? '값 ' + b.dataset.k : b.dataset.sba ? '모양 ' + b.dataset.sba : b.dataset.m ? '모드 ' + b.dataset.m : (b.title || b.textContent || b.tagName).trim().slice(0, 16)) + (e.type === 'input' ? ' 끌기' : ''); ppLAG.at = performance.now(); }
    function lagInfo() { const G = (window.GlShape && GlShape.ST) || {}, s0 = ppLAG.st0 || {}, L = ppP.cur, D = k => Math.round((G[k] || 0) - (s0[k] || 0));
        const o = { act: ppLAG.act, ago: ppLAG.at ? Math.round(performance.now() - ppLAG.at) : -1, parts: L && L.gsh ? L.shapes.filter(q => q.sh).map(q => q.sh.steps.filter(st => st.on !== false).map(st => st.t).join('+')).join(' | ').slice(0, 240) : '', wh: ppP.W + 'x' + ppP.H, dpr: devicePixelRatio,
            comp: D('comp'), compMs: D('compMs'), bake: D('bake'), bakeMs: D('bakeMs'), paint: ppLAG.pn, paintMs: Math.round(ppLAG.pt) };
        ppLAG.st0 = Object.assign({}, G); ppLAG.pn = 0; ppLAG.pt = 0; return o; }
    function lagTick(t) { if (!ppLAG.on) return; requestAnimationFrame(lagTick); const dt = t - ppLAG.last; ppLAG.last = t; if (!(ppIsG() || ppP.layers.some(l => l.gsh))) return;
        if (dt > 250 && dt < 60000) diag('gs-lag', Object.assign({ ms: Math.round(dt) }, lagInfo()));
        ppLAG.f++; if (dt > 50) ppLAG.slow++;
        if (t - ppLAG.s0 >= 1000) { const r = ppLAG.slow / Math.max(1, ppLAG.f); ppLAG.hot = r > .3 ? ppLAG.hot + 1 : 0; ppLAG.f = ppLAG.slow = 0; ppLAG.s0 = t;
            if (ppLAG.hot >= 2 && t - ppLAG.hotAt > 10000) { ppLAG.hotAt = t; diag('gs-hot', Object.assign({ sec: ppLAG.hot, slow: Math.round(r * 100) }, lagInfo())); } } }
    const lagReset = () => { ppLAG.last = ppLAG.s0 = performance.now(); ppLAG.f = ppLAG.slow = ppLAG.hot = 0; };
    function lagWatch(on) { if (ppLAG.on === !!on || !window.diag) return; ppLAG.on = !!on; const f = on ? 'addEventListener' : 'removeEventListener';
        ['pointerdown', 'input'].forEach(k => document[f](k, lagAct, true)); document[f]('visibilitychange', lagReset); if (on) { lagReset(); ppLAG.st0 = null; requestAnimationFrame(lagTick); } }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pplag'] = true;
