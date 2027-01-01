'use strict';
/* 말랑달콤 다이어리 - js/ppfx.js
   🪄 필터 레이어 : 계산 · 움직임
   쓰는 부품 : pplayer · ppseal · padpaint · ppstack · ppshape · ppblock · ppview */

    /* ================= 🪄 필터 레이어 (도련 12-22 '평면 그림에 입체적인 느낌' → 12-23 필터 레이어) =================
       - 필터 레이어 (type 'fx') 값 L.env = 산 필터 { k 종류, a 진하기, b 흐림, ln 높이, lx · ly 빛 자리, mv 움직임, sc 배경도 같이 } · 쌓은 필터 { k, st, a, mv, nm, fid } (js/envfx.js · js/stackfx.js) · 소스 그림은 그대로
       - 화면 = compose 가 envImg 로 (움직이는 필터 = 1초 15장) · 완료 = moBake 가 장면으로 (멈춘 필터 = 한 장) · 하얀 테두리 없이 */
    const fltOk = L => !!L && (L.type === 'fx' || fxSrcOk(L));   // 🪄 필터 = 그 레이어에 바로 (사본 없이 원본이 바뀌어요 · 도련 12-25) · 원본 없이 = 빈 필터 줄
    const envOn = L => !!(L && L.env && fltOk(L) && window.EnvFx && EnvFx.kind(L.env));
    function cvSig(c) { const d = new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(36) + c.width; }   // 그림 지문 (같은 그림인지)
    const envPlace = b => b && { x: (b[0] + b[2]) / 2, y: b[3], h: Math.max(20, b[3] - b[1]), w: b[2] - b[0] };
    const envBox = L => envPlace(ppAlphaBox(layerImg(L)) || (L && L.type === 'fx' ? [0, 0, ppP.W, ppP.H] : null));   /* 빈 필터 줄 (혼자 서는 필터) = 종이 전체 (도련 12-26 · 눈 · 불꽃 배경) */                        // 서 있는 자리 : 바닥 · 키 (종이 px) · 필터 레이어 = 소스 그림의 자리
    /* ⏱ 물결 한 바퀴 = 모두 1초 촘촘이 (도련 12-22 '1초 촘촘이로 다 적용해줘' · 2초는 답답 · 그냥 빠르게는 흐물) · 🎬 모션 = 모션 시간 안에 딱 떨어지게 여러 번 (2초 = 2번 · 1.5초 = 0.75초씩 2번) · 간격을 같이 줄여서 빠르기는 늘 같아요 (js/envfx.js q) */
    const envSec = L => envOn(L) ? EnvFx.sec(L.env) : 1;
    /* 🗂 필터 '모양 레이어 가져오기' (도련 12-25 추천 B · 무늬는 💠 모양에서 · 필터는 가져다 써요) : 쌓은 차례 st.ly = 💠 모양 레이어 번호 → 두 번째 그림 (종이 크기) */
    const layShp = () => ppP.layers.filter(l => l.gsh && (l.shapes || []).some(q => q.sh)).reverse();
    function layOf(L) { const st = stkOf(L); if (!st || !st.ly || !ppSF().useG(st)) return null; const S = ppP.layers.find(l => l.id === st.ly && l.gsh); if (!S) return null;
        const j = JSON.stringify(S.shapes.map(q => q.sh)); let hh = 5381; for (let i = 0; i < j.length; i++) hh = (hh * 33 ^ j.charCodeAt(i)) >>> 0; return { S, g2: layerImg0(S), g2tr: [0, 0, ppP.W, ppP.H], g2k: hh.toString(36) + j.length }; }
    /* ✍️ 그려지기 = 〰 곡선 블록만 있는 모양 레이어면 그은 선을 차례대로 (종이 px 점 · js/stackmo.js) · 다른 그림 = 종이에 그은 길 */
    function lnOf(L) { const st = stkOf(L); if (!st || !L.gsh || !st.L.some(q => q.on !== false && (q.t === 'drawon' || q.t === 'ein'))) return null; const key = JSON.stringify(L.shapes.map(q => q.sh)) + ppP.W + 'x' + ppP.H; if (L._lk === key) return L._ln; L._lk = key; const out = [], bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }, H = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '', r = n => Math.round(n * 10) / 10;
        const ok = L.shapes.every(q => !q.sh || q.sh.steps.every(k => k.on === false || k.t === 'curve')); if (!ok) return (L._ln = null);
        L.shapes.forEach(q => { const sh = q.sh; if (!sh) return; const dD = a => { const b = shpToPx(sh, [+a.x || 0, +a.y || 0]); return { x: b[0], y: b[1] }; }, k = ppCbK(sh); sh.steps.forEach(m => { if (m.on === false) return; (m.v.ps || []).forEach(g => { const V = cbToV(g, dD, k, +m.v.w || 0); if (V.k !== 'path' || !V.pts.length) return; const A = V.pts, o = [r(A[0].x), r(A[0].y)];
            const seg = (a, b) => { if (!a.ho && !b.hi) { o.push(r(b.x), r(b.y)); return; } const h1 = a.ho || a, h2 = b.hi || b, n = Math.max(4, Math.min(60, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3))); for (let i = 1; i <= n; i++) o.push(r(bz(a.x, h1.x, h2.x, b.x, i / n)), r(bz(a.y, h1.y, h2.y, b.y, i / n))); };
            for (let i = 1; i < A.length; i++) seg(A[i - 1], A[i]); if (V.closed && A.length > 1) seg(A[A.length - 1], A[0]); if (V.closed && o.length > 6 && Math.hypot(o[0] - o[o.length - 2], o[1] - o[o.length - 1]) < .2) o.length -= 2;
            out.push({ p: o, w: V.stroke ? r(V.sw) : 0, c: H(V.stroke) || H(m.v.col) || H(sh.c) || '#000000', f: V.closed ? H(V.fill) : '', z: !!V.closed, o: V.op == null ? 1 : V.op }); }); }); });
        return (L._ln = out.length ? out : null); }
    const envLn = L => { const ln = lnOf(L); return ln ? Object.assign({}, L.env, { st: Object.assign({}, L.env.st, { ln }) }) : L.env; };
    function envGo(L, src, tr, vr, w, h, t, box, at, same, q) { const G2 = layOf(L); return EnvFx.run(src, Object.assign({}, envLn(L), { pg: [0, 0, ppP.W, ppP.H] }, G2 ? { g2: G2.g2, g2tr: G2.g2tr, g2k: G2.g2k } : {}, { q: q || 2, tr, vr, W: w, H: h, box, at, t, same, page: ppP.kind === 'seal' || ppP.kind === 'piece' ? [0, 0, ppP.W, ppP.H] : null })); }
    function envFull(L) {                                                      // 필터까지 입힌 레이어 그림 (종이 크기 · 멈춘 장면) · 필터가 없으면 그대로
        const im = layerImg(L); if (!envOn(L)) return im; const box = envBox(L), W = [0, 0, ppP.W, ppP.H], o = box && envGo(L, im, W, W, ppP.W, ppP.H, .2, box); if (!o) return im; const c = mkCv(ppP.W, ppP.H); c.getContext('2d').drawImage(o, 0, 0); return c;
    }
    function envImg(L) {                                                       // 화면에 보일 그림 (P.envV = 그림이 바뀔 때마다 · P.envF = 지금 장면)
        const im = layerImg(L); if (ppP.drag && ppP.drag.moveL && L === ppP.cur && L._ec) return L._ec; const v = ppP.envV, W = [0, 0, ppP.W, ppP.H]; let same = true;
        if (L._ev !== v) { L._ev = v; L._ebx = envBox(L); same = false; } if (!L._ebx) return im; const sa = shpAnimL(L); if (sa) same = false;   // ◆ 움직이는 모양 + 필터 = 장마다 원본을 다시 올려요
        const t = EnvFx.anim(L.env) ? ((ppP.envF || 0) % (envSec(L) * ANIM_FPS) / (envSec(L) * ANIM_FPS)) : .2, key = [v, t, JSON.stringify(L.env), sa ? L._ver : 0].join(); if (L._ek === key && L._ec) return L._ec;
        const s = Math.min(1, 800 / Math.max(ppP.W, ppP.H)), w = Math.round(ppP.W * s), h = Math.round(ppP.H * s), o = envGo(L, im, W, W, w, h, t, L._ebx, null, same); if (!o) return im;
        if (!L._ec || L._ec.width !== ppP.W || L._ec.height !== ppP.H) L._ec = mkCv(ppP.W, ppP.H); const x = L._ec.getContext('2d'); x.clearRect(0, 0, ppP.W, ppP.H); x.imageSmoothingQuality = 'high'; x.drawImage(o, 0, 0, w, h, 0, 0, ppP.W, ppP.H); L._ek = key; return L._ec;
    }
    let envIv = 0, envCost = 0;
    const shpT = sh => { const n = window.ShapeKit.tsOf(sh) * ANIM_FPS; return ((ppP.envF || 0) % n) / n; };   // ◆ 움직이는 모양 = 지금 때 (0 ~ 1)
    const shpAnimL = l => l.gsh && l.vis && window.ShapeKit && (l.shapes || []).some(q => q.sh && ShapeKit.anim(q.sh));
    function envLoop() {                                                       // 🌊 움직이는 필터가 있을 때만 1초 15장 (느린 기기 = 쉬엄쉬엄)
        const need = () => ppP.on && ppP.layers.some(l => (l.vis && envOn(l) && EnvFx.anim(l.env)) || shpAnimL(l)); if (envIv || !need()) return; let skip = 0;
        envIv = setInterval(() => { if (!need()) { clearInterval(envIv); envIv = 0; return; } if (document.hidden || ppP.saving || ppP.drag || ppP.envBusy || skip-- > 0) return;
            const t0 = performance.now(); ppP.envF = Math.floor(performance.now() / 1000 * ANIM_FPS); ppP.layers.forEach(l => { if (shpAnimL(l)) l.dirtyV = true; }); ppP.envTk = 1; try { ppRender(); } finally { ppP.envTk = 0; } envCost = envCost * .8 + (performance.now() - t0) * .2; skip = envCost > 40 ? Math.min(6, Math.round(envCost / 40)) : 0; }, 1000 / ANIM_FPS);
    }
    function envFrames(L, k) {                                                 // 완료 때 장면 그리기 (t 0 ~ 1 · 크기 z · 모션 세상 ws 칸 · 가운데 cx, cy) → 캔버스 · 필터 레이어만 (모션 레이어엔 필터가 없어요 · 2064)
        const box = envBox(L); let first = true;
        return (t, z, ws, cx, cy) => { const c = mkCv(z, z); if (!box) return c; const sa = shpAnimL(L), f0 = ppP.envF; if (sa) { ppP.envF = Math.round((t % 1) * envSec(L) * ANIM_FPS); L.dirtyV = true; }   // ◆ 움직이는 모양 = 그 장의 모양으로
            const src = layerImg(L), W = [0, 0, ppP.W, ppP.H], sd = ws / k; if (sa) ppP.envF = f0;
            const o = envGo(L, src, W, [ppP.W / 2 + (cx - 256) / k - sd / 2, ppP.H / 2 + (cy - 256) / k - sd / 2, sd, sd], z, z, EnvFx.anim(L.env) ? t % 1 : .2, box, null, !first && !sa, 2); first = false; c.getContext('2d').drawImage(o || src, 0, 0, z, z); return c; };
    }
    async function fxSvg(vb, wh) {                                             // 🪞 움직이는 필터가 있는 스티커 = 겹마다 원래 그림 + 속성 (js/fxlive.js · 필터 겹 4 까지 · 도련 12-23 '여러 개도 가볍게') → 주소 · 안 되는 겹 (모션 · CSS · SVG · 클리핑 · 투명도 · 혼합) 이 닿으면 '' (장면으로)
        if (!window.FxPic) return ''; const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], out = []; let nf = 0, st = null;
        const flush = async () => { if (!st) return; const r = cropCv(st); st = null; if (r) out.push({ tr: [r.x, r.y, r.c.width, r.c.height], href: await cvBest(r.c) }); };   // 필터 없는 겹들 = 한 장으로 묶어요
        for (const l of ppP.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const E = envOn(l), q = E ? await moRect(l) : ppAlphaBox(layerImg(l)); if (!hit(q)) continue;
            if (l.type === 'css' || l.type === 'svg' || l.clip || l.op < 1 || (l.blend && l.blend !== 'source-over') || (E && shpAnimL(l))) return '';   // ◆ 움직이는 모양 + 필터 = 장면으로 굽기
            if (E && EnvFx.anim(l.env)) { if (++nf > 4) return ''; await flush(); const box = envBox(l), r = cropCv(layerImg(l)) || (l.type === 'fx' ? { x: 0, y: 0, c: mkCv(2, 2), z: 1 } : null); if (!box || !r) return '';   /* 혼자 서는 필터 = 빈 그림 + 속성 (장면으로 굽지 않아요 · 가벼워요 · 12-26) */  const G2 = layOf(l), g2 = G2 ? gsOne(G2.S) : ''; if (G2 && !g2) return ''; out.push(Object.assign({ env: Object.assign({}, EnvFx.DEF, envLn(l)), box, tr: r.z ? [0, 0, ppP.W, ppP.H] : [r.x, r.y, r.c.width, r.c.height], href: r.z ? r.c.toDataURL() : await cvBest(r.c) }, g2 ? { g2 } : {})); continue; }   // 🗂 가져온 💠 모양 레이어 = 레시피 그대로 (그림 파일 아님 · 가벼워요)
            if (!st) st = mkCv(ppP.W, ppP.H); st.getContext('2d').drawImage(envFull(l), 0, 0); }
        await flush(); if (!nf) return ''; const page = [0, 0, ppP.W, ppP.H];
        return svgData(out.length === 1 ? FxPic.make(Object.assign({ page, vb, wh }, out[0])) : FxPic.make({ L: out, page, vb, wh }));
    }
    /* ⚡ 모양 스티커 = 레시피 그대로 (도련 12-23 '용량이 작으면 더 많이 저장 · 계산은 GPU 라 순간') : <svg data-gs="레시피"> · 그림은 다이어리에서 셰이더가 한 번 (js/fxlive.js → js/glshape.js pic)
       vb 안에 보이는 레이어가 모두 ⚡ 모양일 때만 (다른 레이어가 섞이면 '' = 그림 · svg 그대로) · seal = 흰 테두리 (칼선 SEAL_R) 도 셰이더가 */
    function clipOn(l) { if (!l.clip) return false; let j = ppP.layers.indexOf(l) - 1; while (j >= 0 && ppP.layers[j].clip) j--; const B = ppP.layers[j]; return !!B && B.vis && B.type !== 'paper'; }   // 📎 아래 그림이 숨었으면 = 클리핑 없이 (종이 가득 패턴)
    function gsSvg(vb, wh, seal) {
        const hit = q => q && q[0] < vb[0] + vb[2] && q[1] < vb[1] + vb[3] && q[2] > vb[0] && q[3] > vb[1], L = [];
        for (const l of ppP.layers) { if (!l.vis || l.type === 'paper' || l.op === 0) continue; const q = ppAlphaBox(layerImg(l)); if (!hit(q)) continue;
            if (!l.gsh || envOn(l) || gmOn(l) || clipOn(l) || l.op < 1 || (l.blend && l.blend !== 'source-over')) return ''; L.push(l.shapes.filter(s => s.sh).map(s => s.sh)); }
        if (!L.length) return ''; const E = seal ? { r: SEAL_R, c: '#ffffff' } : ppP.cut && ppP.cut.on ? { r: +ppP.cut.w || 0, c: ppP.cut.c || '#ffffff' } : null; return ppGsJ(L, E, vb, wh); }
    function gsOne(S) { const L = [S.shapes.filter(q => q.sh).map(q => q.sh)]; return L[0].length ? ppGsJ(L, null, [0, 0, ppP.W, ppP.H], [Math.round(ppP.W), Math.round(ppP.H)]) : ''; }   // 🗂 💠 모양 레이어 하나 = 종이 크기 레시피 (필터가 가져다 써요)
    function ppGsJ(L, E, vb, wh) { const N = v => Math.round(v * 100) / 100;
        const K = window.ShapeKit, DEF = { ox: 0, oy: 0, sx: 1, sy: 1, r: 0 }, sm = sh => { const o = {}; Object.keys(sh).forEach(k => { if (k === 'steps' || k === 'id' || k === 'gpu' || DEF[k] === sh[k]) return; o[k] = sh[k]; });   // 🗜 기본값은 빼고 (받을 때 부품 기본값으로 채워요)
            const ids = sh.steps.some(st => st.t === 'mix' || st.t === 'blend');   // 🔗 겹치기 · 색 섞기 = 누구와 누구 (블록 이름표)
            o.s = sh.steps.map(st => { const d = K.P[st.t] ? K.P[st.t].d : {}, v = {}; Object.keys(st.v).forEach(k => { if (JSON.stringify(st.v[k]) !== JSON.stringify(d[k])) v[k] = st.v[k]; }); const q = { t: st.t }; if (st.id && ids) q.i = st.id; if (Object.keys(v).length) q.v = v; if (!st.on) q.o = 0; if (st.ak) q.k = st.ak; return q; }); return o; };
        const J = { v: 1, u: N(shpU()), W: ppP.W, H: ppP.H, E, L: L.map(A => A.map(sm)) }, txt = JSON.stringify(J).replace(/`/g, '\\u0060').replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/"/g, '`');   // 글 안 " = ` (svg 주소에서 덜 늘어나요)
        return svgData(`<svg data-gs="${txt}" xmlns="http://www.w3.org/2000/svg" width="${wh[0]}" height="${wh[1]}" viewBox="${vb.map(N).join(' ')}"></svg>`); }
    /* ---- 필터를 쌓을 레이어 ---- */
    const fltL = () => fltOk(ppP.cur) ? ppP.cur : null;   // 필터를 쌓을 곳 = 고른 레이어 그대로
    function fxMake() {                                                        // 🪄 필터 = 고른 레이어에 바로 · 종이 · 아무것도 안 골랐으면 빈 필터 줄 하나
        const S = ppP.cur; if (fltOk(S)) return S;
        if (!S || S.type === 'paper') { histSt(); const N = addLayer('fx', lyName('fx')); ppP.cur = N; ppP.sel = null; ppP.dirty = true; renderAll(); paintLayers(); return N; }
        ppSay(stkNo(), 2600); return null;
    }
    function fltChg() { ppP.dirty = true; renderAll(); }
    const fltGrOf = k => (EnvFx.KINDS[k] && EnvFx.KINDS[k].gr) || '반사 · 햇빛', fltGrs = () => [...new Set(Object.keys(EnvFx.KINDS).map(fltGrOf))];   // 🗂 필터 묶음 (도련 12-22 · 모두 60가지라 탭으로)
    /* 작은 그림 = 곰돌이로 미리 만들어 둔 것 (도련 12-22 '샘플로 계산도 다 끝난 상태에서 보여주기만') : 묶음마다 한 장 (세로 = 필터 · 가로 = 장면 15) · 고른 묶음만 불러와요 · 셈 없음 · 다시 만들기 = tests/bake_flt.py (필터를 더하거나 모습 · 차례를 바꾸면) */
    const FLT_PIC = ['img/flt/1.webp?v=db39f93a1b', 'img/flt/2.webp?v=4a1c2d59d6', 'img/flt/3.webp?v=35322108fe', 'img/flt/4.webp?v=d4c5b8e11b', 'img/flt/5.webp?v=fab9ea213b', 'img/flt/6.webp?v=6b9fdc04b9'];

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppfx'] = true;
