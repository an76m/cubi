'use strict';
/* 말랑달콤 다이어리 - js/ppshape.js
   💠 그림판 모양 : 그리기 · 그라데이션 · 좌표
   쓰는 부품 : ppblock · ppview · padpaint · pplayer · ppvec · ppbrush · ppprops */

    const shpU = () => Math.min(ppP.W, ppP.H) / 300, SHP_COLS = ['#ff8fc2', '#ffd23f', '#3dbb7a', '#4a7cf0', '#9b7cf2', '#ff8a3d', '#7fdcc0', '#ff6f7d', '#a8d8ff', '#f7e7c6', '#ffffff', '#6b4438', '#8f9a5a', '#f6d6dc', '#d4f0e2', '#f7a8cc', '#e8b850', '#8fb4d4', '#f39a7a', '#bcc29a', '#b7c9e2', '#b8323f', '#f9cdd4', '#f29aab', '#e8443a'];   // + 연파랑회색 · 진한 빨강 · 깅엄 연분홍 · 깅엄 분홍 · 토마토 (패턴 예시 · 12-20)   // 🌿 올리브 · 🌸 연분홍 (빈티지 꽃 틀 예시) · 연민트 · 딸기 · 겨자 · 바랜 파랑 · 살구 · 세이지 (딸기 · 꼬불 줄기 패턴 예시 · 12-20)
    const isShp = () => ppP.mode === 'shp' || ppP.mode === 'gshp', ppIsG = () => ppP.mode === 'gshp', shpM = m => m === 'shp' || m === 'gshp';   // ⚡ 모양 = 셰이더 모양 (js/glshape.js · 12-23 · 지금 💠 모양은 그대로)   // 🔲 패턴 = 모양과 같은 틀 (부품 · 레이어만 달라요 · 12-20)
    const shpOf = s => s && s.sh ? s : null, shpLy = L => !!(L && L.type === 'vec' && L.shp && !L.gsh === !ppIsG()), shpCur = () => { if (!isShp() || !ppP.cur || ppP.cur.type !== 'vec') return null; if (ppP.cur.shapes.includes(ppP.sel)) return shpOf(ppP.sel); const s = ppP.cur.shp ? shpOf(ppP.cur.shapes.find(shpOf)) : null; if (s) ppP.sel = s; return s; };   // 💠 레이어 하나 = 모양 하나 (도련 12-25 '레이어 안에 레이어 말고')
    const shpDark = h => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * .65).toString(16).padStart(2, '0')).join(''); };
    const shpIc = (d, tone) => `<i class="pp-ti ${tone}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"></path></svg></i>`;
    const SHP_LV = { 초: '초등', 중: '중학', 고: '고등', 대: '대학' };
    /* 모양 좌표 ↔ 종이 px (전체 크기 s · 돌리기 r · 자리 ox oy) */
    const shpSX = sh => sh.sx != null ? sh.sx : 1, shpSY = sh => sh.sy != null ? sh.sy : 1;   // 🕹 모양 전체 가로 · 세로 배
    function shpToPx(sh, q) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), X = q[0] * shpSX(sh), Y = q[1] * shpSY(sh); return [ppP.W / 2 + (sh.ox + X * c - Y * n) * u, ppP.H / 2 + (sh.oy + X * n + Y * c) * u]; }
    function shpFromPx(sh, p) { const u = shpU(), r = (sh.r || 0) * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x = (p[0] - ppP.W / 2) / u - sh.ox, y = (p[1] - ppP.H / 2) / u - sh.oy; return [(x * c + y * n) / shpSX(sh), (-x * n + y * c) / shpSY(sh)]; }
    /* ✨ 꾸미기 블록 → 모양 칠 (sh.fl · lw · lc · gr · pg · ps · op · gl · sd · sa) = 그리는 곳 (glshape · 모핑 · 저장) 이 읽어요 · 블록이 하나뿐인 진짜 값 (도련 12-25 '기능을 하나씩') */
    const LOOK_K = ['fl', 'lw', 'lc', 'gr', 'pg', 'ps', 'op', 'gl', 'sd', 'sa'];
    function lookSync(sh) { const B = k => (sh.steps || []).find(q => q.t === k && q.on), o = {}, l = B('kline'), g = B('kgrad'), sd = B('kshadow');
        if (l) Object.assign(o, { fl: l.v.fl === '선' ? 'line' : 'both', lw: l.v.lw }, l.v.lc ? { lc: l.v.lc } : {}); if (g && g.v.g) o.gr = g.v.g;
        [['kgrain', 'pg'], ['kspark', 'ps'], ['kop', 'op'], ['kgloss', 'gl']].forEach(([k, n]) => { const b = B(k); if (b) o[n] = b.v.a; }); if (sd) Object.assign(o, { sd: sd.v.d, sa: sd.v.a });
        LOOK_K.forEach(k => { if (o[k] == null) delete sh[k]; else sh[k] = o[k]; }); }
    function shpBuild(sh) { lookSync(sh);                                                     // 차례 → 모양 하나 = ⚡ 셰이더 (곡선 없이 레시피 그대로 · 그림은 vecPaint 가 셰이더로 · 💠 자바스크립트 계산 = ../격리/모양_패턴_JS)
        sh.gpu = 1; return Object.assign(ppV0(), { k: 'gsh', sh, fill: sh.c, stroke: null });
    }
    let shpFT = 0; const SHP_RF = [], SHP_MS = new WeakMap();   // 곱게 그린 시간 (모양 차례마다)   // 성기게 그린 것 (잠깐 뒤 곱게)
    /* 🌈 그라데이션 (모양 단위 sh.gr → 종이 px s.grad) · lin = 시작 a · 끝 b · 반반 mid / rad = 가운데 c · 크기 r · 빛 f · 빛 크기 fr / free = 색 점 여럿 (도련 12-20 '그라데이션 손잡이') */
    const grHex = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, grMix = (a, b, t) => { const A = grHex(a), B = grHex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    function grFoc(g) { const fr = Math.min(g.fr || 0, g.r * .9), d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d), mx = Math.max(0, g.r * .98 - fr); return { fr, f: l > mx && l > 0 ? [g.c[0] + d[0] * mx / l, g.c[1] + d[1] * mx / l] : g.f }; }   // 🌈 반반 (초점) 은 늘 원 안에 (원 밖이면 원뿔이 되어 모양 일부가 비어 보여요 · 도련 12-21)
    const ppGRF = new Map();
    function ppGrBox(items) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; (function walk(q) { (q.pts || []).forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); (q.items || []).forEach(walk); })({ items }); return x0 < x1 ? [x0 - 4, y0 - 4, x1 + 4, y1 + 4] : [0, 0, ppP.W, ppP.H]; }
    /* ✨ 펄 = 칠을 알갱이로 (가까운 색을 조금씩 비껴 집어 두 색이 모래처럼 섞여요) + 흰 반짝이 점 · 같은 값이면 늘 같은 무늬 (도련 12-21 '펄 · 무지개 하트 · 리본 예시') */
    const grHash = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    function grTex(G, c1) { return G.k === 'free' ? grFreeCv(G) : grPearlCv(G, c1); }
    function grPearlCv(G, c1) { const key = c1 + JSON.stringify(G); if (ppGRF.has(key)) return ppGRF.get(key); const [bx0, by0, bx1, by1] = G.box, bw = bx1 - bx0, bh = by1 - by0, k = Math.min(1, 700 / Math.max(bw, bh)), NX = Math.max(2, Math.round(bw * k)), NY = Math.max(2, Math.round(bh * k));
        const c = document.createElement('canvas'); c.width = NX; c.height = NY; const x = c.getContext('2d'), im = x.createImageData(NX, NY), B = G.base, A = grHex(c1), C2 = grHex((B && B.c2) || '#ffffff'), M = B && B.mid != null ? B.mid : .5, J = G.g * .22 * Math.min(bw, bh);
        const FP = B && B.k === 'free' ? B.pts.map(q => [q[0], q[1], grHex(q[2])]) : null;
        const at = (px, py) => { if (!B) return A; if (FP) { let W = 0, r = 0, g = 0, b = 0; FP.forEach(q => { const w = 1 / Math.pow((q[0] - px) ** 2 + (q[1] - py) ** 2 + 1, 1.15); W += w; r += q[2][0] * w; g += q[2][1] * w; b += q[2][2] * w; }); return [r / W, g / W, b / W]; }
            let t; if (B.k === 'lin') { const dx = B.x1 - B.x0, dy = B.y1 - B.y0; t = ((px - B.x0) * dx + (py - B.y0) * dy) / (dx * dx + dy * dy || 1); } else t = Math.hypot(px - B.fx, py - B.fy) / Math.max(1, B.r); t = Math.min(1, Math.max(0, t));
            const H = A.map((v, n) => (v + C2[n]) / 2), sm = t < M ? A.map((v, n) => v + (H[n] - v) * t / M) : H.map((v, n) => v + (C2[n] - v) * (t - M) / (1 - M)); if (!G.g) return sm;
            const d = grHash(px * 3.1, py * 1.7, 4) < (u => u * u * (3 - 2 * u))(Math.min(1, Math.max(0, ((t < M ? t / M * .5 : .5 + (t - M) / (1 - M) * .5) - .2) / .65))) ? C2 : A; return sm.map((v, n) => v + (d[n] - v) * G.g); };   // ✨ 알갱이 = 두 색 중 하나를 확률로 (점묘 · 섞인 회색이 안 생겨요)
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const px = bx0 + (i + .5) / k, py = by0 + (j + .5) / k, h1 = grHash(i, j, 1), h2 = grHash(i, j, 2), h3 = grHash(i, j, 3);
            let col = at(px + (h1 - .5) * J, py + (h2 - .5) * J); if (!B && G.g) { const v = (h1 - .5) * G.g * .5; col = col.map(q => v > 0 ? q + (255 - q) * v : q * (1 + v)); }
            if (G.s && h3 > 1 - G.s * .1) col = [255, 255, 255]; const o = (j * NX + i) * 4; im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255; }
        x.putImageData(im, 0, 0); ppGRF.set(key, c); if (ppGRF.size > 30) ppGRF.delete(ppGRF.keys().next().value); return c; }
    function grFreeCv(G) { const key = JSON.stringify(G); if (ppGRF.has(key)) return ppGRF.get(key); const [bx0, by0, bx1, by1] = G.box, N = 72, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), C = G.pts.map(q => grHex(q[2]));
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = bx0 + (i + .5) / N * (bx1 - bx0), py = by0 + (j + .5) / N * (by1 - by0); let W = 0, r = 0, gg = 0, b = 0;   // 🌈 자유 점 = 가까운 점일수록 그 색 (거리 거듭제곱 거꾸로)
            G.pts.forEach((q, n) => { const w = 1 / Math.pow((q[0] - px) ** 2 + (q[1] - py) ** 2 + 1, 1.15); W += w; r += C[n][0] * w; gg += C[n][1] * w; b += C[n][2] * w; }); const o = (j * N + i) * 4; im.data[o] = r / W; im.data[o + 1] = gg / W; im.data[o + 2] = b / W; im.data[o + 3] = 255; }
        x.putImageData(im, 0, 0); ppGRF.set(key, c); if (ppGRF.size > 30) ppGRF.delete(ppGRF.keys().next().value); return c; }
    function grCanvas(x, s) { const G = s.grad, c1 = s.fill, c2 = G.c2 || '#ffffff', st = g => { g.addColorStop(0, c1); g.addColorStop(Math.min(.98, Math.max(.02, G.mid == null ? .5 : G.mid)), grMix(c1, c2, .5)); g.addColorStop(1, c2); return g; };
        if (G.k === 'lin') return st(x.createLinearGradient(G.x0, G.y0, G.x1, G.y1));
        if (G.k === 'rad') return st(x.createRadialGradient(G.fx, G.fy, G.fr, G.cx, G.cy, Math.max(G.r, G.fr + 1)));
        const cv = grTex(G, c1), pat = x.createPattern(cv, 'no-repeat'), [bx0, by0, bx1, by1] = G.box; if (pat.setTransform) pat.setTransform(new DOMMatrix([(bx1 - bx0) / cv.width, 0, 0, (by1 - by0) / cv.height, bx0, by0])); return pat; }
    function shpRegen(rough) {                                                  // 고른 모양을 차례대로 다시 그려요 (끄는 동안 성기게 → 잠깐 뒤 곱게)
        const s = shpCur(), L = ppP.cur; if (!s) return; if (rough && (SHP_MS.get(s.sh) || 999) < 45) rough = false;   // 곱게 그려도 빠른 모양은 끄는 동안에도 곱게 (성김 ↔ 고움이 번갈아 보이지 않게 · 12-20)
        const i = L.shapes.indexOf(s), t0 = performance.now(), n = shpBuild(s.sh, rough); if (!rough) SHP_MS.set(n.sh, performance.now() - t0);
        L.shapes[i] = n; ppP.sel = n; L.dirtyV = true; ppP.dirty = true; renderAll(); drawOv();
        if (rough) { clearTimeout(shpFT); SHP_RF.push([L, n]); shpFT = setTimeout(() => { const A = SHP_RF.splice(0); A.forEach(([L2, n2]) => { const j = L2.shapes.indexOf(n2); if (j < 0) return; const t1 = performance.now(), m = shpBuild(n2.sh, false); SHP_MS.set(m.sh, performance.now() - t1); L2.shapes[j] = m; if (ppP.sel === n2) ppP.sel = m; L2.dirtyV = true; }); [...new Set(A.map(q => q[0]))].forEach(L2 => { }); ppP.dirty = true; renderAll(); drawOv(); }, 220); }   // 🐞 다른 모양으로 옮겨 가도 성긴 모양이 남지 않게 모두 곱게 (가는 꼬불 줄이 끊겨 보였어요 · 12-20)
    }
    function shpLayer() {                                                       // 💠 = 💠 모양 레이어에 (없으면 그때 생겨요)
        if (!shpLy(ppP.cur)) lyAuto('vec', ppIsG() ? { shp: 1, gsh: 1, lyk: 'gshp' } : { shp: 1, lyk: 'shp' }, '💠 모양 레이어를 만들었어요');
        const L = ppP.cur; if (L.lock) { ppSay('🔒 잠긴 레이어예요'); return null; } if (!ppSeen(L)) { ppSay('👁 숨긴 레이어예요'); return null; } return L;
    }
    const HSEL = new WeakMap();   // 💠 모양 레이어마다 마지막에 고른 모양 (칸을 옮겨도 기억)
    function shpAdd(t, v) {                                                     // 🧰 부품 = 고른 모양 차례 맨 끝에 (놓기인데 고른 모양이 없으면 = 새 모양) · 🔲 패턴 메뉴도 같은 차례에 (도련 12-25 '모양 + 패턴 = 처음부터 하나')
        const K = window.ShapeKit, p = K && K.P[t]; if (!p) return; const L = shpLayer(); if (!L) return; let s = shpCur();
        if ((!s || !shpHasPrim(s)) && !p.prim && p.cat !== '무늬') { ppSay('💠 먼저 💠 모양이나 🔲 무늬를 놓아요 (바꿀 것이 있어야 해요)', 2200); return; }
        if (p.cat === '꾸미기') { const j = s.sh.steps.findIndex(q => q.t === t); if (j >= 0) { ppP.shpSt = j; ppP.shpHd = j; paintProps(); ppSay('✨ 이미 있는 블록을 열었어요 (한 모양에 하나씩)', 1600); return; } }   // ✨ 꾸미기 = 한 모양에 하나
        if (['다르게', '색'].includes(p.cat) && !s.sh.steps.some(q => K.P[q.t] && K.P[q.t].tile)) { shpAdd('tsq'); s = shpCur(); }   // 조각마다 다르게 · 색 = 칸이 없으면 네모 칸부터 (모양이 여럿이어야 보여요)
        histVec(L);
        if (!s) { s = shpNew(); if (!s) return; }
        const sh = s.sh, has = sh.steps.some(q => K.P[q.t] && K.P[q.t].prim), st = K.newStep(t, has), other = c => SHP_COLS.find(x => x !== c && x !== '#ffffff' && !(sh.cols || []).includes(x)) || '#ffffff';
        if (p.tile) st.v.af = 1;   // ▦ 칸 간격 = 모양 크기를 따라가요 (칸 블록에서 간격을 만지면 그때부터 그 값 · tileFit)
        if (p.cat === '무늬') st.v.c = other(sh.c);   // 🔲 무늬 = 종이 가득 · 모양과 겹치기 = 🔗 합치기 서랍 겹치기 블록   // 🎨 무늬 = 모양 안을 무늬 색으로 (모양 색은 그대로 · 블록 안에서 색)
        if ((p.col || p.cf) && !sh.cols) sh.cols = [sh.c, other(sh.c)];   // 🎨 색 차례 = 모양 색 + 하나 더 (블록 안에서 고쳐요)
        if (t === 'kgrad') st.v.g = shpGrNew(s, 'lin'); if (t === 'kgrad') { ppP.grEd = true; ppP.grPt = 0; }
        if (t === 'mix') mixInit(sh, st); if (t === 'blend') { stId(sh); const S = sh.steps.filter(isSrc); Object.assign(st.v, { a: S.length ? S[S.length - 1].id : '', b: S.length > 1 ? S[S.length - 2].id : '' }); }   // 🔀 색 섞기 = 막 놓은 것 ↔ 그 앞 stId(sh); st.id = stUid();
        if (v) Object.assign(st.v, v); const mj = t === 'soft' ? sh.steps.map((q, k) => q.t === 'mix' && (sh.steps[k + 1] || {}).t !== 'soft' ? k : -1).filter(k => k >= 0).pop() : undefined;   // 🫧 말랑 = 말랑이 없는 마지막 섞기 바로 밑
        if (mj != null) sh.steps.splice(mj + 1, 0, st); else { const low = q => K.P[q.t] && K.P[q.t].cat === '꾸미기', j = sh.steps.findIndex(low); if (low(st) || j < 0) sh.steps.push(st); else sh.steps.splice(j, 0, st); } tileFit(sh);   // ✨ 꾸미기 = 늘 맨 밑 (다 만든 모양에 칠해요 · 위에서부터 차례대로와 맞게)
        if (t === 'stitch') { const ci = sh.steps.findIndex(q => K.P[q.t] && K.P[q.t].tile); if (ci >= 0) sh.steps.splice(ci, 0, sh.steps.pop()); }   /* 🧵 바느질 선 = 칸보다 먼저 (조각마다 테두리 · 12-24) */
        K.fixModes(sh.steps); ppP.shpSt = sh.steps.indexOf(st); ppP.shpHd = ppP.shpSt; ppP.xsel = false;   // 왼쪽 부품을 고르면 = 그 GUI 바로 (도련 12-20)
        shpRegen(false); paintProps(); paintTools(); paintLayers(); ppSay(p.n, 1600);   // 수식 글 뺐어요 (도련 12-20 '메뉴에 수식 다 지워줘' · 부품 m 은 코드 설명으로만)
    }

    /* ⚡ 모양 = 셰이더 모양 (js/glshape.js) · 그림 = 레이어째 셰이더 한 번 · 고르기 · 상자 = 같은 레시피를 js/shapekit.js 로 (점 하나 · 성긴 칸만) */
    const GS_F = new WeakMap();
    function gsCtx(sh) { const K = window.ShapeKit, u = shpU(), sx = shpSX(sh), sy = shpSY(sh); if (K) Object.assign(K.CTX, { x0: (-ppP.W / 2 / u - sh.ox) / sx, y0: (-ppP.H / 2 / u - sh.oy) / sy, x1: (ppP.W / 2 / u - sh.ox) / sx, y1: (ppP.H / 2 / u - sh.oy) / sy }); return K; }   // 🔲 칸 = 종이 칸
    const gsPat = sh => { const K = window.ShapeKit; return !!(K && sh.steps.some(q => q.on && K.P[q.t] && (K.P[q.t].tile || ['border', 'clip'].includes(q.t) || (K.P[q.t].cat === '무늬' && q.v.c)))); };   // 🔲 칸 · 테두리 띠 · 틀 · 종이 가득 무늬 = 종이 가득
    function ppGsF(sh) { const key = JSON.stringify(sh.steps); let c = GS_F.get(sh); if (!c || c.key !== key) { const K = gsCtx(sh); c = { key, F: K && K.compile(JSON.parse(key).map(st => st.on && st.v.c && K.P[st.t] && K.P[st.t].cat === '무늬' ? Object.assign(st, { on: false }) : st)), box: null }; GS_F.set(sh, c); } return c; }   // 🎨 무늬 색 블록 = 모양 둘레는 그대로 (고르기 · 상자)
    function gsHit(sh, p) { const c = ppGsF(sh); if (!c.F) return false; gsCtx(sh); const q = shpFromPx(sh, [p.x, p.y]); return c.F(q[0], q[1]) * Math.min(shpSX(sh), shpSY(sh)) * shpU() < 6 / Math.max(.05, ppScale()); }
    function gsBox(sh) { const c = ppGsF(sh); if (c.box) return c.box; if (gsPat(sh)) { const C = gsCtx(sh).CTX; return (c.box = { x0: C.x0, y0: C.y0, x1: C.x1, y1: C.y1, cx: (C.x0 + C.x1) / 2, cy: (C.y0 + C.y1) / 2, w: C.x1 - C.x0, h: C.y1 - C.y0 }); }   // ⚡ 패턴 = 종이 가득
        gsCtx(sh); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const S = 3;
        if (c.F) for (let y = -320; y <= 320; y += S) for (let x = -320; x <= 320; x += S) if (c.F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        return (c.box = x0 < x1 ? { x0: x0 - S, y0: y0 - S, x1: x1 + S, y1: y1 + S, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 + 2 * S, h: y1 - y0 + 2 * S } : { x0: -50, y0: -50, x1: 50, y1: 50, cx: 0, cy: 0, w: 100, h: 100 }); }

    function gsPaint(x, L, R) { if (!window.GlShape) return; if (!GlShape.onFine) GlShape.onFine = () => { if (!ppP.on) return; ppP.layers.forEach(l => { if (l.gsh) { l.dirtyV = true; l._hk = null; } }); renderAll(); };
        const K = window.ShapeKit, list = L.shapes.filter(q => q.sh).map(q => K && K.anim(q.sh) ? K.atT(q.sh, shpT(q.sh)) : q.sh), t0 = performance.now(); if (R) GlShape.paint(x, R.w, R.h, list, shpU(), { x: R.x, y: R.y, s: R.s }, ppP.W, ppP.H); else GlShape.paint(x, ppP.W, ppP.H, list, shpU()); ppLAG.pn++; ppLAG.pt += performance.now() - t0; }
    const shpHasPrim = s => { const K = window.ShapeKit; return !!(K && s && s.sh && s.sh.steps.some(q => K.P[q.t] && (K.P[q.t].prim || (K.P[q.t].cat === '무늬' && q.v.c)))); };   // 🔲 무늬만 있어도 그림 (종이 가득)
    let shpIdN = 0; const shpId = () => 'm' + Date.now().toString(36) + (shpIdN++).toString(36);

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppshape'] = true;
