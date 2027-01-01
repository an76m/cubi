'use strict';
/* 말랑달콤 다이어리 - js/ppblock.js
   🧱 모양 블록 칸 : 재료 · 섞기 · 색 · 곡선 · 도트 · 값
   쓰는 부품 : ppshape · padpaint · ppui · pphandle · ppvec · ppcurve · pplayer */

    /* 🧺 재료 (도련 12-25 '왼쪽에 소스가 기능과 함께 늘어져 있는 게 별로 · 알고 보면 모양과 무늬') : 💠 모양 · 🔲 무늬 · 🔤 글자 = 누르면 블록 · 종류 (원 · 별 · 줄무늬 …) = 블록 안에서 */
    const SRC_CAT = ['놓기', '무늬'], SHP_SRC = [['shape', 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z', '모양', 'pk'], ['mu', 'M4 8l4-4 M4 14L14 4 M4 20L20 4 M10 20l10-10', '무늬', 'pc'], ['txt', 'M5 5h14 M12 5v14', '글자', 'sk'], ['crv', 'M4 17c3-9 6-11 8-6s5 4 8-6', '곡선', 'lv'], ['dts', 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z M9 9h6v6H9z', '도트', 'yl']];
    const srcList = st => { const K = window.ShapeKit, p = K.P[st.t]; return !p || st.t === 'text' || st.t === 'curve' || st.t === 'dots' || K.isNd(st.t) ? null : p.cat === '놓기' ? Object.keys(K.P).filter(k => K.P[k].cat === '놓기' && k !== 'text' && K.P[k].menu !== 0) : p.cat === '무늬' ? Object.keys(K.P).filter(k => K.P[k].cat === '무늬' && K.P[k].menu !== 0) : null; };
    function srcAdd(k) { const s = shpCur();
        if (k === 'txt') { shpAdd('text'); return; }
        if (k === 'crv') { shpAdd('curve', { ps: [] }); ppP.cbT = 'pen'; trNeed().catch(() => {}); paintProps(); drawOv(); return; }   // 〰 곡선 블록 = 빈 블록 · 블록 안 도구로 그려요
        if (k === 'dts') { shpAdd('dots'); ppP.dtT = 'pen'; paintProps(); drawOv(); return; }   // 🟪 칸 도트 = 빈 모눈 · 블록 안 도구로 찍어요
        if (k === 'mu') { shpAdd(ppP.lastMu || 'stripes'); return; }
        shpAdd(ppP.lastPrim || 'circle'); }
    function srcSwap(i, t) {                                                   // 🧺 블록 안에서 종류 바꾸기 = 같은 자리 · 합치기 · 부품 색 · 무늬 색 그대로
        const K = window.ShapeKit, s = shpCur(); if (!s) return; const sh = s.sh, old = sh.steps[i], p = K.P[t]; if (!old || !p || old.t === t) return; histVec(ppP.cur);
        const before = sh.steps.slice(0, i).some(q => K.P[q.t] && K.P[q.t].prim), st = K.newStep(t, before); st.on = old.on; st.id = old.id; if (old.v.col != null) st.v.col = old.v.col; if (p.cat === '무늬' && old.v.c) st.v.c = old.v.c;
        if (p.cat === '무늬') ppP.lastMu = t; else ppP.lastPrim = t;
        sh.steps[i] = st; K.fixModes(sh.steps); tileFit(sh); shpRegen(false); paintProps(); paintLayers(); }   // 🐞 레이어 칸 모양 줄 (빈칸 → 그림) 도 바로
    /* 🔗 섞기 블록 (도련 12-25 시안) : 블록 id (st.id) 로 A · B 를 가리켜요 · 그림 = js/glshape.js items */
    let ppStN = 0; const stUid = () => 's' + Date.now().toString(36) + (ppStN++).toString(36), stId = sh => sh.steps.forEach(q => { if (!q.id) q.id = stUid(); });
    const isSrc = q => { const K = window.ShapeKit, p = K.P[q.t]; return !!(p && (p.prim || (p.cat === '무늬' && q.v.c))); };
    function mixInit(sh, st) { stId(sh); const S = sh.steps.filter(isSrc), A = S[S.length - 1], B = S[S.length - 2], K = window.ShapeKit, mu = A && K.P[A.t].cat === '무늬';   // 처음 = 막 놓은 것 ↔ 그 앞 (무늬면 ↔ 모양 전체 · 안에만)
        Object.assign(st.v, { a: A ? A.id : '', b: mu ? 'all' : B ? B.id : 'all', keep: mu ? 'in' : 'all', vis: 1 }); }
    /* ▾ 펼침 (도련 12-25 '버튼이 많으면 창이 길어져') = 평소 지금 고른 것 한 줄 · 누르면 그 자리에 펼쳐지고 · 고르면 접혀요 (P.dd = 펼친 칸) */
    const ddBox = (key, cur, list) => `<div class="pp-ddw"><button type="button" class="pp-dd${ppP.dd === key ? ' on' : ''}" data-dd="${key}">${cur}<em>▾</em></button>${ppP.dd === key ? `<div class="pp-ddl">${list}</div>` : ''}</div>`;
    function mixUI(st, sh, i) { const K = window.ShapeKit, S = sh.steps.slice(0, i).filter(q => q.on && isSrc(q)), nm = q => `${sh.steps.indexOf(q) + 1}. ${ppEsc(K.P[q.t].n)}`, v = st.v;
        if (S.length < 1) return '<div class="pp-shsub">위에 💠 모양이나 🔲 무늬를 먼저 놓아요</div>';
        const A = S.find(q => q.id === v.a), B = v.b === 'all' ? null : S.find(q => q.id === v.b), LB = [['all', '💠 모양 전체'], ...S.filter(q => q.id !== v.a).map(q => [q.id, nm(q)])], it = (at, L, cur) => L.map(([k, n]) => `<button type="button" data-${at}="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('');
        return `<div class="pp-shsub">무엇과 무엇</div><div class="pp-mxab">${ddBox(i + ':a', A ? nm(A) : '고르기', it('mxa', S.map(q => [q.id, nm(q)]), v.a))}<span class="pp-mxto">↔</span>${ddBox(i + ':b', v.b === 'all' ? '💠 모양 전체' : B ? nm(B) : '고르기', it('mxb', LB, v.b))}</div>
            <div class="pp-shsub">어떻게 겹칠까</div><div class="pp-mxpic">${MXPIC.map(([k, vv, n]) => `<button type="button" data-mxkv="${k}:${vv}" class="${(v.keep || 'all') === k && (v.vis !== 0 ? 1 : 0) === vv ? 'on' : ''}">${mxPic(k, vv, i)}<small>${n}</small></button>`).join('')}</div>`; }
    function blendUI(st, sh, i) { const K = window.ShapeKit, S = sh.steps.slice(0, i).filter(q => q.on && isSrc(q) && K.P[q.t].cat !== '무늬'), nm = q => `${sh.steps.indexOf(q) + 1}. ${ppEsc(K.P[q.t].n)}`, v = st.v, A = S.find(q => q.id === v.a), B = S.find(q => q.id === v.b), it = (at, L, cur) => L.map(q => `<button type="button" data-${at}="${q.id}" class="${cur === q.id ? 'on' : ''}">${nm(q)}</button>`).join('');   // 🔀 색 섞기 = 무엇과 무엇
        if (S.length < 2) return '<div class="pp-shsub">위에 💠 모양을 둘 놓아요</div>';
        return `<div class="pp-shsub">무엇과 무엇</div><div class="pp-mxab">${ddBox(i + ':a', A ? nm(A) : '고르기', it('mxa', S, v.a))}<span class="pp-mxto">↔</span>${ddBox(i + ':b', B ? nm(B) : '고르기', it('mxb', S.filter(q => q.id !== v.a), v.b))}</div>`; }
    /* 🖼 겹치기 = 그림 6칸 (도련 12-25 '설명서가 없어도 알 수 있게') : 분홍 = 앞 (A) · 파랑 = 뒤 (B) · 점선 = 숨긴 B */
    const MXPIC = [['all', 1, '둘 다'], ['in', 1, '안에만'], ['out', 1, '밖에만'], ['all', 0, '앞만'], ['in', 0, '겹친 곳만'], ['out', 0, '앞에서 빼기']];
    function mxPic(k, vv, i) { const id = `mx${i}${k}${vv}`, A = `<circle cx="15" cy="16" r="10"/>`, Bc = `<circle cx="25" cy="16" r="10"`;
        const B = vv ? `${Bc} fill="#8fc7ff"/>` : `${Bc} fill="none" stroke="#8fc7ff" stroke-width="1.4" stroke-dasharray="2.5 2"/>`;
        const a = k === 'in' ? `<clipPath id="${id}">${Bc}/></clipPath><g clip-path="url(#${id})" fill="#ff8fb8">${A}</g>` : k === 'out' ? `<mask id="${id}"><rect width="40" height="32" fill="#fff"/>${Bc} fill="#000"/></mask><g mask="url(#${id})" fill="#ff8fb8">${A}</g>` : `<g fill="#ff8fb8">${A}</g>`;
        return `<svg viewBox="0 0 40 32" width="40" height="32">${B}${a}</svg>`; }
    function softUI(st, sh, i) { const K = window.ShapeKit, cs = new Set(sh.steps.slice(0, i).filter(q => q.on && isSrc(q)).map(q => K.P[q.t].cat === '무늬' ? q.v.c : q.v.col || sh.c));   // 🫧 말랑 = 섞기가 있든 없든 (도련 12-25 '사용자는 그냥 쓸 뿐') · 색이 둘 이상이면 색이 만나는 곳
        return cs.size > 1 ? `<div class="pp-shsub">🎨 색이 만나는 곳</div><div class="pp-chips pick pp-shsel">${[['', '또렷하게'], ['soft', '부드럽게']].map(([k, n]) => `<button type="button" data-mxc="${k}" class="${(st.v.mc || '') === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''; }
    function tileFit(sh) {                                                      // ▦ 칸 간격 = 그 앞까지 쌓인 모양 크기 그대로 (안 겹치게 · 모양을 줄이지 않아요 · 도련 12-25 '사용자가 별 크기를 보고 조절')
        const K = window.ShapeKit; sh.steps.forEach((st, i) => { if (!st.on || !st.v.af || !K.P[st.t] || !K.P[st.t].tile) return; gsCtx(sh); const F = K.compile(sh.steps.slice(0, i).map(q => q.on && q.v.c && K.P[q.t] && K.P[q.t].cat === '무늬' ? Object.assign({}, q, { on: false }) : q)); if (!F) return;
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let y = -320; y <= 320; y += 5) for (let x = -320; x <= 320; x += 5) if (F(x, y) < 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x0 > x1) return;
            const w = Math.max(10, Math.round((x1 - x0 + 5) * 1.15)), h = Math.max(10, Math.round((y1 - y0 + 5) * 1.15)), m = Math.max(w, h), v = st.v, t = st.t;
            if (t === 'tsq') Object.assign(v, { dx: w, dy: h }); else if (t === 'tdia') Object.assign(v, { w, h: Math.round(h * 1.4) }); else if (t === 'poisson') v.r = m; else if (t === 'tring') Object.assign(v, { dr: m, ds: m }); else if (v.a != null) v.a = m; }); }
    function shpTools() {                                                       // ⬅ 왼쪽 = 부품 서랍 (서랍 다섯 · 누르면 쌓여요) + 이 레이어 모양
        const K = window.ShapeKit; if (!K) { ppQ('ppToolT').innerHTML = '💠 모양'; ppQ('ppTools').innerHTML = ''; ppQ('ppOpt').innerHTML = '<p class="pp-hint">💠 모양 엔진을 불러오지 못했어요</p>'; return; }
        ppQ('ppToolT').innerHTML = '💠 모양 부품';   // 🗂 서랍 = 다 펼쳐서 테두리로 묶기 (도련 12-20 '다 보였으면 · 그림 도구처럼') · 🔲 패턴 = 서랍 여섯
        ppQ('ppTools').innerHTML = `<div id="ppNdMy" data-kd="shp"></div><div class="pp-shsrc">${SHP_SRC.map(([k, ic, n, tone]) => `<button type="button" data-src="${k}" class="${tone}">${shpIc(ic, tone)}<b>${n}</b></button>`).join('')}</div>`   /* 🧺 재료 = 위 단추 셋 (도련 12-25 '소스와 기능을 구분') · 종류는 블록 안에서 */
            + K.CATS.filter(([c]) => !SRC_CAT.includes(c) && c !== '칸').map(([c, n, , tip]) => { const cs = c === '되풀이' ? ['되풀이', '칸'] : [c], ps = Object.entries(K.P).filter(([k, p]) => cs.includes(p.cat) && p.menu !== 0), tone = K.CTONE[c];   /* 🔁 되풀이 + 칸 = 서랍 하나 (도련 12-25 · 둘 다 반복) */   /* 🛠 기능 = 바꾸기 · 되풀이 → 🔲 칸 · 다르게 · 색 · 마무리 */
            if (!ps.length) return '';
            return `<div class="pp-shgrp ${tone}" title="${ppEsc(tip)}"><b class="pp-shgt">${n}<em>${ps.length}</em></b><div class="pp-tools pp-shgi">${ps.map(([k, p]) => `<button type="button" data-shp="${k}" title="${ppEsc(p.n + ' · ' + SHP_LV[p.lv])}">${shpIc(p.ic, tone)}<small>${ppEsc(p.n)}</small></button>`).join('')}</div></div>`; }).join('');
        ndNew('shp'); ndMy('shp'); ppQ('ppOpt').innerHTML = ``;   /* 색 설명표 없앰 (도련 12-25 · 점 이름표로 충분) */   // 🗂 이 레이어의 모양 = 레이어 칸 (모양 레이어 줄 밑 · 도련 12-24 '레이어는 레이어 칸에서만') · 🔲 패턴 하나 = 레이어 줄 하나
    }

    /* 🎨 💠 모양 색 = 펼친 블록 안 (도련 12-25 '색은 블록 안에') : 첫 모양 = 모양 색 · 다른 모양 = 부품 색 · 무늬 = 무늬 색 · 색 차례 = 고른 칸 · 그라데이션 = 끝 색 (자유 = 고른 점) · 선 = 선 색 */
    function shpColT(sh) { const K = window.ShapeKit, st = sh.steps[ppP.shpSt], p = st && K.P[st.t], first = sh.steps.find(q => K.P[q.t] && K.P[q.t].prim && K.P[q.t].cat !== '무늬');
        if (st && st.t === 'dots') return { n: '찍을 색', g: () => ppP.dtC || sh.c, s: c => { ppP.dtC = c; ppP.dtT = 'pen'; } };
        if (st && st.t === 'kline') return { n: '선 색', g: () => st.v.lc || shpDark(sh.c), s: c => { st.v.lc = c; } };
        if (st && st.t === 'kgrad' && st.v.g) { const g = st.v.g; if (g.k === 'free' && g.pts) { const k = Math.min(ppP.grPt || 0, g.pts.length - 1); return { n: `색 점 ${k + 1}`, g: () => g.pts[k].c, s: c => { g.pts[k].c = c; } }; } return { n: '끝 색', g: () => g.c2 || '#ffffff', s: c => { g.c2 = c; } }; }
        if (st && p && p.cat === '무늬' && st.v.c) return { n: '무늬 색', g: () => st.v.c, s: c => { st.v.c = c; } };
        if (st && p && (p.col || p.cf)) { const C = sh.cols || [sh.c], k = Math.min(ppP.patSlot || 0, C.length - 1); return { n: `색 ${k + 1}`, g: () => C[k], s: c => { if (!sh.cols) sh.cols = [sh.c]; sh.cols[k] = c; if (!k) sh.c = c; } }; }
        if (st && p && p.prim && first && st !== first) return { n: '부품 색', g: () => st.v.col || sh.c, s: c => { st.v.col = c; } };
        if (st && p && p.prim && st === first) return { n: '모양 색', g: () => sh.c, s: c => { sh.c = c; ppP.shpCol = c; if (sh.cols) sh.cols[0] = c; } };
        return null; }
    let shpColH = 0;
    function shpColSet(c, live) { const s0 = shpCur(), T = s0 && shpColT(s0.sh); if (!T || !/^#[0-9a-f]{6}$/i.test(c)) return; { const q = s0.sh.steps[ppP.shpSt]; if (q && q.t === 'dots') { T.s(c.toLowerCase()); if (!live) paintProps(); return; } } if (!shpColH) histVec(ppP.cur); clearTimeout(shpColH); shpColH = setTimeout(() => { shpColH = 0; }, 600); T.s(c.toLowerCase()); shpRegen(false); if (!live) paintProps(); }   // 〰 곡선 블록 = 고른 선은 그대로 · 칠하기 · 선 '바꾸기' 를 눌러야 그 색 (도련 12-26 '선과 내부색을 다르게')
    function blkCol(sh) { const T = shpColT(sh); if (!T) return ''; const c = String(T.g() || '').toLowerCase(), my = ppMyCols().filter(q => !COL_BASE.includes(q));   /* 🎨 블록 안 색 줄 = 기본 색 · ⭐ 내 색 · 🎨 마음대로 · ⭐ 넣기 */
        return `<div class="pp-shsub">🎨 ${T.n}</div><div class="pp-shcol">${COL_BASE.concat(my).map(q => `<i data-bc="${q}" class="${q === c ? 'on' : ''}" style="background:${q}"></i>`).join('')}<label class="pp-colx" title="🎨 마음대로"><input type="color" data-bcx value="${/^#[0-9a-f]{6}$/.test(c) ? c : '#ff8fc2'}"><span>🎨</span></label>${/^#[0-9a-f]{6}$/.test(c) && !ppMyCols().includes(c) ? `<b class="pp-myadd" data-myadd="${c}" title="⭐ 내 색에 넣기">⭐</b>` : ''}</div>`; }
    function blkUI(st, sh) {                                                  // 🧩 블록 안 = 그 블록 일 (도련 12-25 '블록 안에 있어야 블록에 적용된 걸 알아요') : 🎨 모양 색 · 색 차례 · 무늬 색 · ✨ 꾸미기
        const K = window.ShapeKit, p = K.P[st.t]; if (!p) return '';
        if (st.t === 'kgrad') return shpGrUI(sh);
        if (p.col || p.cf) { const C = sh.cols || [sh.c], k = Math.min(ppP.patSlot || 0, C.length - 1);   // 🎨 색 차례 = 이 블록이 쓰는 색 목록
            return `<div class="pp-shsub">🎨 색 차례</div><div class="pp-pcols">${C.map((c, j) => `<button type="button" data-pslot="${j}" class="${j === k ? 'on' : ''}" style="background:${c}" title="색 ${j + 1}">${j + 1}</button>`).join('')}${C.length < 6 ? '<button type="button" class="add" data-pcadd="1" title="색 하나 더">＋</button>' : ''}${C.length > 1 ? '<button type="button" class="add" data-pcdel="1" title="마지막 색 빼기">－</button>' : ''}</div>`; }
        return '';
    }
    function shpNew() {   // ＋ 새 모양 = 누르면 바로 빈칸 (도련 12-20 '누르면 바로 빈칸이 생기게')
        const L = shpLayer(); if (!L) return null; const cur = shpCur();
        if (cur && !shpHasPrim(cur)) { ppSay('💠 빈칸이 이미 있어요 · 놓기 부품부터', 1800); return cur; }
        histVec(L); const c = SHP_COLS.includes(ppP.shpCol) ? ppP.shpCol : SHP_COLS[L.shapes.filter(shpOf).length % SHP_COLS.length];
        const s = shpBuild(Object.assign({ steps: [], ox: 0, oy: 0, sx: 1, sy: 1, r: 0, c, id: shpId() }, ppIsG() ? { gpu: 1 } : {}, ppP.shDot && !ppP.tour ? { dot: ppP.shDot } : {})); L.shapes.push(s); ppP.sel = s; ppP.shpSt = -1; L.dirtyV = true; ppP.dirty = true; return s; }
    /* 🌈 그라데이션 칸 (모양 색 위) · 한 색 · ↕ 선형 · ◎ 원형 · ✦ 자유 점 · 종이 위 손잡이 (P.grEd) */
    function shpGrUI(sh) { const g = sh.gr, sw = (k, n) => `<button type="button" data-shgk="${k}" class="${(g ? g.k : 'none') === k ? 'on' : ''}">${n}</button>`;
        let h = `<div class="pp-chips pick pp-shsel">${sw('lin', '↕ 선형')}${sw('rad', '◎ 원형')}${sw('free', '✦ 자유 점')}</div>`; if (!g) return h;
        h += `<div class="pp-chips"><button type="button" data-shgh class="${ppP.grEd ? 'on' : ''}">🌈 종이 위 손잡이 ${ppP.grEd ? '켜짐' : '보기'}</button></div>`;
        if (g.k === 'free') { const k = Math.min(ppP.grPt || 0, g.pts.length - 1); h += `<div class="pp-shsub">색 점</div><div class="pp-chips pp-grpts">${g.pts.map((o, n) => `<button type="button" data-shgp="${n}" class="${n === k ? 'on' : ''}"><i style="background:${o.c}"></i>${n + 1}</button>`).join('')}${g.pts.length < 8 ? '<button type="button" data-shgadd>＋</button>' : ''}${g.pts.length > 2 ? '<button type="button" data-shgdel>－</button>' : ''}</div>`; }
        return h; }
    function shpBoxD(s) { const sh = s.sh; if (s.k === 'gsh') return gsBox(sh); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; (function walk(q) { if (q.bl) return; (q.pts || []).forEach(p => { const d = shpFromPx(sh, [p.x, p.y]); x0 = Math.min(x0, d[0]); y0 = Math.min(y0, d[1]); x1 = Math.max(x1, d[0]); y1 = Math.max(y1, d[1]); }); (q.items || []).forEach(walk); })(s); return x0 < x1 ? { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } : { x0: -50, y0: -50, x1: 50, y1: 50, cx: 0, cy: 0, w: 100, h: 100 }; }
    function shpGrNew(s, k) { const b = shpBoxD(s), sh = s.sh, old = sh.gr, c2 = old ? (old.c2 || (old.pts && old.pts[old.pts.length - 1].c)) : SHP_COLS.find(c => c !== sh.c && c !== '#ffffff') || '#ffffff', R1 = v => Math.round(v * 10) / 10;   // 처음 손잡이 = 모양 상자에 맞춰
        if (k === 'lin') return { k, c2, a: [R1(b.cx), R1(b.y0)], b: [R1(b.cx), R1(b.y1)], mid: .5 };
        if (k === 'rad') return { k, c2, c: [R1(b.cx), R1(b.cy)], r: R1(Math.max(b.w, b.h) / 2), f: [R1(b.cx), R1(b.cy - b.h * .25)], fr: R1(Math.max(b.w, b.h) * .06), mid: .5 };
        return { k, pts: [{ p: [R1(b.cx), R1(b.y0 + b.h * .25)], c: sh.c }, { p: [R1(b.cx), R1(b.y1 - b.h * .25)], c: c2 }] }; }
    function shpGrHandles(sh) { const g = sh.gr, X = q => shpToPx(sh, q), C1 = sh.c; if (!g) return [];
        if (g.k === 'lin') return [{ k: 'gr', id: 'a', p: X(g.a), c: C1, lab: '시작' }, { k: 'gr', id: 'b', p: X(g.b), c: g.c2, lab: '끝' }, { k: 'gr', id: 'mid', p: X([g.a[0] + (g.b[0] - g.a[0]) * g.mid, g.a[1] + (g.b[1] - g.a[1]) * g.mid]), c: grMix(C1, g.c2, .5), lab: '반반' }];
        if (g.k === 'rad') { const d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d) || 1, u = l > .5 ? [d[0] / l, d[1] / l] : [0, -1], e = [g.c[0] + u[0] * g.r, g.c[1] + u[1] * g.r];
            return [{ k: 'gr', id: 'c', p: X(g.c), c: g.c2, lab: '가운데' }, { k: 'gr', id: 'r', p: X([g.c[0] + g.r, g.c[1]]), c: '#5b8def', lab: '크기', sq: 1 }, { k: 'gr', id: 'f', p: X(g.f), c: C1, lab: '빛' }, { k: 'gr', id: 'fr', p: X([g.f[0] + g.fr, g.f[1]]), c: '#5b8def', lab: '', sq: 1 }, { k: 'gr', id: 'mid', p: X([g.f[0] + (e[0] - g.f[0]) * g.mid, g.f[1] + (e[1] - g.f[1]) * g.mid]), c: grMix(C1, g.c2, .5), lab: '반반' }]; }
        return g.pts.map((o, n) => ({ k: 'gr', id: 'p' + n, p: X(o.p), c: o.c, lab: n === (ppP.grPt || 0) ? '점 ' + (n + 1) : '' })); }
    function shpGrSet(sh, id, q) { const g = sh.gr, R1 = v => Math.round(v * 10) / 10, Q = [R1(q[0]), R1(q[1])];
        if (g.k === 'lin') { if (id === 'mid') { const v = [g.b[0] - g.a[0], g.b[1] - g.a[1]], t = ((q[0] - g.a[0]) * v[0] + (q[1] - g.a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1); g.mid = Math.round(Math.min(.95, Math.max(.05, t)) * 100) / 100; } else g[id] = Q; }
        else if (g.k === 'rad') { if (id === 'c') { const d = [Q[0] - g.c[0], Q[1] - g.c[1]]; g.c = Q; g.f = [R1(g.f[0] + d[0]), R1(g.f[1] + d[1])]; } else if (id === 'r') { g.r = R1(Math.max(4, Math.hypot(q[0] - g.c[0], q[1] - g.c[1]))); const z = grFoc(g); g.f = [R1(z.f[0]), R1(z.f[1])]; g.fr = R1(z.fr); } else if (id === 'f') { let d = [q[0] - g.c[0], q[1] - g.c[1]]; const l = Math.hypot(...d), mx = Math.max(0, g.r - g.fr); if (l > mx) d = [d[0] * mx / l, d[1] * mx / l]; g.f = [R1(g.c[0] + d[0]), R1(g.c[1] + d[1])]; } else if (id === 'fr') g.fr = R1(Math.min(g.r * .9, Math.max(0, Math.hypot(q[0] - g.f[0], q[1] - g.f[1]))));
            else { const d = [g.f[0] - g.c[0], g.f[1] - g.c[1]], l = Math.hypot(...d) || 1, u = l > .5 ? [d[0] / l, d[1] / l] : [0, -1], e = [g.c[0] + u[0] * g.r, g.c[1] + u[1] * g.r], v = [e[0] - g.f[0], e[1] - g.f[1]], t = ((q[0] - g.f[0]) * v[0] + (q[1] - g.f[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2 || 1); g.mid = Math.round(Math.min(.95, Math.max(.05, t)) * 100) / 100; } }
        else { const n = +id.slice(1); if (g.pts[n]) g.pts[n].p = Q; ppP.grPt = n; } }
    /* 〰 곡선 블록 (도련 12-26 '곡선을 누르면 블록 · 블록에 곡선 도구 기능') : 블록 v.ps = 길 [{ p 점 (모양 칸 좌표) · cl 닫힘 · f 칠 }] · 펼친 동안 종이 = 곡선 도구 그대로
       = 잠깐 곡선 레이어 하나를 빌려 (P.cbF · 종이 좌표) 그 도구 코드로 고치고 → 블록에 돌려 써요 (cbDo) · 되돌리기 = 진짜 모양 레이어 */
    const ppCBT = [['select', '↖️', '고르기'], ['direct', '◦', '점 다듬기'], ['pen', '✒️', '점 찍기'], ['curve', '〰️', '곡선'], ['line', '╱', '선'], ['paint', '🪣', '칠하기']];
    function cbSt() { const s = shpCur(), st = s && ppP.shpSt >= 0 && s.sh.steps[ppP.shpSt]; return st && st.t === 'curve' && st.on ? { s, st } : null; }
    function cbUI() { const t = ppP.cbT || 'pen';
        return `<div class="pp-shsub">🛠 도구</div><div class="pp-tools pp-cbt">${ppCBT.map(([k, ic, n]) => `<button type="button" data-cbt="${k}" class="${k === t ? 'on' : ''}">${icTile(k, ic)}<small>${n}</small></button>`).join('')}</div>`
            + `<div class="pp-cbopt">${vecOptH(t, '')}</div>` + (() => { const F = ppCbF(), q = F && F.sel && F.shapes.includes(F.sel) && (!F.many || F.many.length < 2) ? F.sel : null; return q ? `<div class="pp-shsub">✒️ 고른 선</div><div class="pp-cbsel pp-prop">${vecSelH(q)}</div>` : ''; })(); }   // 고른 선 = 곡선 그대로 (칠 · 선 · 점선 · 선 끝 · 굵기 · 투명도 · 그라데이션)
    /* 🟪 칸 도트 블록 (도련 12-26 '벡터방식으로 도트처럼') : 펼친 블록 = 종이에 모눈 · 찍기 · 지우기 · 칸 자료 = js/shapekit.js dotDec · dotEnc */
    function dtSt() { const s = shpCur(), st = s && ppP.shpSt >= 0 && s.sh.steps[ppP.shpSt]; return st && st.t === 'dots' && st.on && stHd() ? { s, st, i: ppP.shpSt } : null; }
    function dtUI(st) { const t = ppP.dtT || 'pen', on = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#8e3a5e', pal = [...new Set(window.ShapeKit.dotDec(st.v).values())];
        return `<div class="pp-shsub">🛠 도구</div><div class="pp-tools pp-cbt">${[['pen', 'pencil', '찍기'], ['del', 'erase', '지우기']].map(([k, ic, n]) => `<button type="button" data-dtt="${k}" class="${k === t ? 'on' : ''}">${icTile(ic, '')}<small>${n}</small></button>`).join('')}</div>`
            + (pal.length ? `<div class="pp-shsub">🎨 쓴 색 바꾸기</div><div class="pp-pcols">${pal.map(c => `<label class="pp-dtc" style="background:${c}"><input type="color" data-dtu="${c}" value="${c}" aria-label="쓴 색 바꾸기"></label>`).join('')}</div>` : '')
            + `<div class="pp-shsub">🖍 테두리 색</div><div class="pp-pcols"><label class="pp-dtc" style="background:${on(st.v.ec)}"><input type="color" data-dte value="${on(st.v.ec)}" aria-label="테두리 색"></label></div>`; }
    function dtCol(e) { const t = e.target, D = t.dataset; if (!D || (D.dtu == null && D.dte == null) || (e.type !== 'input' && e.type !== 'change')) return false; const o = dtSt() || (() => { const s = shpCur(), st = s && s.sh.steps[ppP.shpSt]; return st && st.t === 'dots' ? { s, st } : null; })(), c = String(t.value).toLowerCase(); if (!o) return true;   // 🎨 쓴 색 · 테두리 색 (고르는 동안 바로)
        const cur = t._c || (D.dte != null ? String(o.st.v.ec).toLowerCase() : D.dtu); if (c !== cur) { if (!t._h) { histVec(ppP.cur); t._h = 1; } const v = o.st.v;
            if (D.dte != null) v.ec = c; else { const K = window.ShapeKit, M = K.dotDec(v); t._k = t._k || [...M.keys()].filter(k => M.get(k) === cur); t._k.forEach(k => M.set(k, c)); Object.assign(v, K.dotEnc(M)); if (o.s.sh.c === cur && !o.s.sh.steps.some(q => q !== o.st && window.ShapeKit.P[q.t] && window.ShapeKit.P[q.t].prim)) o.s.sh.c = c; if ((ppP.dtC || '') === cur) ppP.dtC = c; }
            t._c = c; t.parentElement.style.background = c; shpRegen(false); }
        if (e.type === 'change') { paintProps(); paintLayers(); } return true; }
    const dtAt = (o, p) => { const K = window.ShapeKit, v = o.st.v, q = K.back(o.s.sh.steps, o.i, shpFromPx(o.s.sh, [p.x, p.y])), a = -(v.rot || 0) * Math.PI / 180, x = q[0] - v.x, y = q[1] - v.y; return [(x * Math.cos(a) - y * Math.sin(a)) / v.s, (x * Math.sin(a) + y * Math.cos(a)) / v.s]; };   // 종이 → 칸 (소수)
    function dtPut(p) { const o = dtSt(), d = ppP.drag; if (!o || !d) return; const K = window.ShapeKit, v = o.st.v, h = v.n / 2, q = dtAt(o, p).map(Math.floor), a0 = d.dt || q, M = K.dotDec(v), c = String(ppP.dtC || o.s.sh.c).toLowerCase(); let ch = false; d.dt = q;
        const SY = w => [w, ...symPts(w[0] + .5, w[1] + .5, 0, 0).map(e => e.map(z => Math.floor(z + 1e-6)))], A = SY(a0), Z = SY(q);   // ⇋ 🌸 모눈 가운데를 기준으로 같이 찍어요
        for (let m = 0; m < Z.length; m++) { const a = A[m], q = Z[m], n = Math.max(1, Math.abs(q[0] - a[0]), Math.abs(q[1] - a[1])); for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + (q[0] - a[0]) * i / n), y = Math.round(a[1] + (q[1] - a[1]) * i / n), k = x + ',' + y; if (x < -h || y < -h || x >= h || y >= h) continue;   // 빨리 그어도 빈칸 없이
            if (ppP.dtT === 'del') { if (M.delete(k)) ch = true; } else if (M.get(k) !== c) { if (![...M.values()].includes(c) && new Set(M.values()).size >= K.DOT_M) { ppSay(`🎨 색은 ${K.DOT_M}가지까지예요`, 1600); return; } M.set(k, c); ch = true; } } }
        if (!ch) return; if (!d.h) { histVec(ppP.cur); d.h = 1; } Object.assign(v, K.dotEnc(M)); shpRegen(false); }
    function dtDown(p) { const o = dtSt(); if (!o || ppP.cur.lock || ppP.xsel) return false; const q = dtAt(o, p), h = o.st.v.n / 2 + .6; if (Math.max(Math.abs(q[0]), Math.abs(q[1])) > h) return false; if (ppP.rTab === 'ly') { ppP.rTab = 'bk'; paintProps(); } ppP.drag = { dt: null, dts: 1 }; dtPut(p); return true; }
    function dtGrid(x, k) { const o = dtSt(); if (!o || ppP.xsel) return; const K = window.ShapeKit, v = o.st.v, h = v.n / 2, a = (v.rot || 0) * Math.PI / 180, W = (i, j) => { const X = i * v.s, Y = j * v.s; return shpToPx(o.s.sh, K.fwd(o.s.sh.steps, o.i, [v.x + X * Math.cos(a) - Y * Math.sin(a), v.y + X * Math.sin(a) + Y * Math.cos(a)])); };
        x.save(); x.strokeStyle = 'rgba(180,120,145,.5)'; x.lineWidth = k; x.beginPath(); for (let i = -h; i <= h; i++) [[i, -h, i, h], [-h, i, h, i]].forEach(q => { const A = W(q[0], q[1]), B = W(q[2], q[3]); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); }); x.stroke();
        if (ppP.sym || ppP.symN) { x.strokeStyle = ppP.symN ? 'rgba(255,111,145,.75)' : 'rgba(74,168,255,.8)'; x.lineWidth = 1.5 * k; x.setLineDash([8 * k, 6 * k]); x.beginPath(); const N = ppP.symN || 1, O = W(0, 0);   // ⇋ 🌸 기준선 = 모눈 가운데
            for (let i = 0; i < N * 2; i++) { const b = i * Math.PI / N - Math.PI / 2, u = Math.cos(b), w = Math.sin(b), m = h / Math.max(Math.abs(u), Math.abs(w)), B = W(u * m, w * m); x.moveTo(O[0], O[1]); x.lineTo(B[0], B[1]); } x.stroke(); }
        x.restore(); }
    const ppCbK = sh => shpU() * Math.min(shpSX(sh), shpSY(sh));   // 모양 칸 1 = 종이 몇 px (선 굵기)
    function cbToV(q, D, k, W) {                                               // 블록 길 → 곡선 모양 (종이 좌표 · 곡선 도구가 그대로 고쳐요)
        if (q.g) return Object.assign(ppV0(), { k: 'group', bop: q.g, items: (q.it || []).map(x => cbToV(x, D, k, W)), fill: q.fc || null, stroke: null, op: q.o == null ? 1 : +q.o });
        return Object.assign(ppV0(), { k: 'path', pts: (q.p || []).map(a => Object.assign(D(a), { hi: a.hi ? D(a.hi) : null, ho: a.ho ? D(a.ho) : null, sm: !!a.sm })), closed: !!q.cl, fill: q.fc || null, stroke: q.sc || null, sw: (q.w != null ? +q.w : W) * k, op: q.o == null ? 1 : +q.o, dash: !!q.d, cap: q.bt ? 'butt' : 'round', grad: q.gr ? { c2: q.gr.c2, ang: +q.gr.a || 90 } : null }); }
    function cbFromV(s, Lc, k, W) { const r = n => Math.round(n * 100) / 100;     // 곡선 모양 → 블록 길 (기본과 같은 값은 안 적어요 · 블록 막대가 그대로 먹게)
        if (s.k === 'group') { const it = (s.items || []).map(x => cbFromV(x, Lc, k, W)).filter(Boolean); if (!it.length) return null; const o = { g: s.bop || 'none', it }; if (typeof s.fill === 'string') o.fc = s.fill; if (s.op != null && s.op < 1) o.o = r(s.op); return o; }
        if (s.k !== 'path' || !s.pts || !s.pts.length) return null;
        const o = { p: s.pts.map(a => Object.assign(Lc(a), { hi: a.hi ? Lc(a.hi) : null, ho: a.ho ? Lc(a.ho) : null, sm: a.sm ? 1 : 0 })), cl: s.closed ? 1 : 0, fc: s.closed && typeof s.fill === 'string' ? s.fill : null, sc: typeof s.stroke === 'string' && s.stroke && s.sw > 0 ? s.stroke : null };
        const w = (s.sw || 0) / k; if (o.sc && Math.abs(w - W) > .05) o.w = r(w); if (s.op != null && s.op < 1) o.o = r(s.op); if (s.dash) o.d = 1; if (s.cap === 'butt') o.bt = 1; if (s.grad && s.grad.c2) o.gr = { c2: s.grad.c2, a: Math.round(+s.grad.ang || 90) }; return o; }
    function ppCbF() { const o = cbSt(); if (!o) return null; const sh = o.s.sh, v = o.st.v, sig = JSON.stringify([v.ps, v.w, sh.ox, sh.oy, sh.sx, sh.sy, sh.r, shpU(), ppP.W, ppP.H]);
        if (ppP.cbF && ppP.cbF.sig === sig) return ppP.cbF;
        const D = q => { const a = shpToPx(sh, [+q.x || 0, +q.y || 0]); return { x: a[0], y: a[1] }; }, k = ppCbK(sh), W = +v.w || 0;
        ppP.pen = null; return (ppP.cbF = { type: 'vec', id: -1, vis: true, op: 1, sig, shapes: (v.ps || []).map(q => cbToV(q, D, k, W)) }); }
    function cbPut(F, fine) { const o = cbSt(); if (!o) return; const sh = o.s.sh, v = o.st.v, r = n => Math.round(n * 100) / 100, Lc = q => { const a = shpFromPx(sh, [q.x, q.y]); return { x: r(a[0]), y: r(a[1]) }; }, k = ppCbK(sh), W = +v.w || 0;
        const ps = F.shapes.map(q => cbFromV(q, Lc, k, W)).filter(Boolean);   // 길마다 면 색 · 선 색 · 굵기 · 투명도 · 점선 · 선 끝 · 그라데이션 · 그룹
        if (JSON.stringify(ps) === JSON.stringify(v.ps || [])) { if (fine) drawOv(); return; } v.ps = ps; F.sig = JSON.stringify([ps, v.w, sh.ox, sh.oy, sh.sx, sh.sy, sh.r, shpU(), ppP.W, ppP.H]); shpRegen(!fine); }   // 이름표 먼저 (다시 그리는 동안 빌린 레이어를 새로 만들지 않게)
    function cbDo(fn, sync) { const F = ppCbF(); if (!F) return; const K0 = ['cur', 'mode', 'tool', 'sel', 'many', 'pt', 'mpts', 'color', 'vsw', 'op'], sv = {}, o = cbSt(); K0.forEach(k => { sv[k] = ppP[k]; });
        ppP.cbL = ppP.cur; Object.assign(ppP, { cur: F, mode: 'vec', tool: ppP.cbT || 'pen', color: o.st.v.col || o.s.sh.c, vsw: (+o.st.v.w || 0) * ppCbK(o.s.sh), op: 1, sel: F.sel || null, many: F.many || [], pt: F.pt || null, mpts: F.mpts || [], cbSw: 1 });
        try { fn(); } finally { Object.assign(F, { sel: ppP.sel, many: ppP.many, pt: ppP.pt, mpts: ppP.mpts }); ppP.cbSw = 0; K0.forEach(k => { ppP[k] = sv[k]; }); }
        if (sync) cbPut(F, sync === 2); }
    /* 🟪 도트 = 다 쌓은 모양을 픽셀아트처럼 각지게 (도련 12-30) : sh.dot = 한 칸 크기 (js/glshape.js dotOf) · 켜 두면 다음 새 모양도 도트 (P.shDot) */
    const dotCk = on => `<label class="pp-dotck" title="픽셀아트처럼 네모 칸으로 · 말랑 · 무늬 · 글자도 같이"><input type="checkbox" data-shdot${on ? ' checked' : ''}> 도트</label>`;
    function shpDot(on) { const s = shpCur(); ppP.shDot = on ? ppP.shDotZ || 5 : 0; if (!s) return; histVec(ppP.cur); if (on) s.sh.dot = ppP.shDot; else delete s.sh.dot; shpRegen(false); paintProps(); }
    function shpProps() {                                                       // ➡ 오른쪽 = 쌓은 차례 (위에서 아래로 계산 · 누르면 펼쳐져 막대 · 손잡이)
        const K = window.ShapeKit, s = shpCur(), box = ppQ('ppProp'), T = ppQ('ppPropT');
        if (K && !K.onFont) K.onFont = () => { if (ppP.on && shpCur()) shpRegen(false); renderAll(); };   // 🔤 글꼴을 다 받으면 다시 그려요
        T.onchange = e => { if (e.target.matches('[data-shdot]')) shpDot(e.target.checked); }; if (!s || !K) { T.innerHTML = '💠 모양' + dotCk(ppP.shDot); box.innerHTML = ''; return; }   // 설명서 글은 지웠어요 (도련 12-21)
        const sh = s.sh;
        T.innerHTML = '📚 쌓은 차례' + dotCk(sh.dot);
        box.innerHTML = `${sh.dot ? shpSl('g', ['dot', '🟪 도트 칸 크기', 2, 24, 1], sh) : ''}<div class="pp-shst">${sh.steps.map((st, i) => { const p = K.P[st.t]; if (!p) return ''; const open = i === ppP.shpSt, tone = K.CTONE[p.cat];
            return `<div class="pp-shcard${open ? ' on' : ''}${open && stHd() ? ' gui' : ''}${st.on ? '' : ' off'}"><div class="pp-shhd" data-sti="${i}">${shpIc(p.ic, tone)}<span class="nm"><b>${i + 1}. ${ppEsc(K.isNd(st.t) && st.v.nd ? st.v.nd.n : p.n)}</b></span>`
                + `<span class="bt"><button type="button" data-sta="on" data-i="${i}" title="${st.on ? '잠깐 끄기 (이 단계 없이 보기)' : '켜기'}">${st.on ? '👁' : '🙈'}</button><button type="button" data-sta="up" data-i="${i}" title="위로">▲</button><button type="button" data-sta="dn" data-i="${i}" title="아래로">▼</button><button type="button" data-sta="del" data-i="${i}" title="빼기">✕</button></span></div>`
                + (open ? `<div class="pp-shbd">${st.t === 'mix' ? mixUI(st, sh, i) : st.t === 'blend' ? blendUI(st, sh, i) : st.t === 'soft' ? softUI(st, sh, i) : ''}`
                    + (p.cat === '무늬' ? blkUI(st, sh) : '') + (srcList(st) ? `<div class="pp-shsub">${K.P[st.t].cat === '무늬' ? '🔲 어떤 무늬' : '💠 어떤 모양'}</div>${ddBox(i + ':src', `${shpIc(p.ic, tone)}<b>${ppEsc(p.n)}</b>`, `<div class="pp-srcpick">${srcList(st).map(k => `<button type="button" data-srcsw="${k}" data-i="${i}" class="${k === st.t ? 'on' : ''}" title="${ppEsc(K.P[k].n)}">${shpIc(K.P[k].ic, K.CTONE[K.P[k].cat])}<small>${ppEsc(K.P[k].n)}</small></button>`).join('')}</div>`)}` : '')
                    + (st.t === 'dots' ? dtUI(st) : '') + (st.t === 'curve' ? cbUI() : '')   /* 〰 곡선 블록 도구 */
                    + (p.cat === '무늬' ? '' : blkUI(st, sh)) + blkCol(sh) + (p.txt ? `<div class="pp-shsub">🔤 글자</div><textarea class="pp-shtxt" data-shtxt="${i}" rows="${Math.min(5, String(st.v.txt || '').split('\n').length + 1)}" maxlength="80">${ppEsc(st.v.txt || '')}</textarea>` : '')
                    + (p.sel || []).map(([k, n, o]) => `<div class="pp-shsub">${ppEsc(n)}</div><div class="pp-chips pick pp-shsel">${o.map(v => `<button type="button" data-shs="${k}" data-v="${v}" data-i="${i}" class="${st.v[k] === v ? 'on' : ''}">${v}</button>`).join('')}</div>`).join('')
                    + (p.fv ? p.fv(st.v) : p.f).map(f => shpSl(i, shpPosF(f, sh), st.v, st)).join('') + (st.t === 'dots' ? shpSl(i, ['n', '칸 수', 8, 32, 2], st.v) : '') + `</div>` : '') + '</div>'; }).join('')}</div>
            <h4>🌐 모양 전체<button type="button" data-xsel class="pp-xselh${ppP.xsel ? ' on' : ''}" title="종이 위 틀 : 모서리 = 돌리기 · 변 = 늘이기 · 안 = 옮기기">🕹 틀</button></h4>${shpSl('g', ['sx', '가로 크기', .1, 4, .01], { sx: shpSX(sh) })}${shpSl('g', ['sy', '세로 크기', .1, 4, .01], { sy: shpSY(sh) })}${shpSl('g', ['r', '돌리기', -180, 180, 1, '°'], { r: sh.r || 0 })}${K.anim(sh) ? shpSl('g', ['ts', '⏱ 한 바퀴', .2, ANIM_MAX, .1, '초'], { ts: K.tsOf(sh) }) : ''}
            ${gsPat(sh) ? `<div class="pp-chips"><button type="button" data-shact="tile" title="이음새 없이 반복되는 한 칸을 그림 파일로 (🧩 CSS 배경 · 굿즈)">🧩 한 칸 저장</button></div>
            <label class="pp-allpt"><input type="checkbox" data-shone${sh.one ? ' checked' : ''}> 🔍 한 칸만 보기</label>` : ''}
            `;
    }
    const shpSl = (i, [k, n, mn, mx, sp, suf = ''], v, st) => { const anim = st && !window.ShapeKit.P[st.t].meta && typeof v[k] === 'number', a = anim && st.ak && st.ak[k];   // 🎞 이름을 누르면 커브 창 (예전 모션 커브 창)
        if (a) return `<div class="myrow"><button type="button" class="pp-tcn" data-shtc="${k}" data-i="${i}">${ppEsc(n)}</button><canvas class="pp-mylane" width="560" height="80" data-shtc="${k}" data-i="${i}" title="눌러서 크게 다듬어요"></canvas><button type="button" class="myclr" data-shclr="${k}" data-i="${i}" title="이 줄 비우기">${ERASER}</button></div>`;
        return `<label class="pp-sl pp-shsl">${anim ? `<button type="button" class="pp-tcn" data-shtc="${k}" data-i="${i}" title="눌러서 시간에 따라">${ppEsc(n)}</button>` : ppEsc(n)}<input type="range" data-shk="${k}" data-i="${i}" min="${mn}" max="${mx}" step="${sp}" value="${v[k]}"><b>${Math.round(v[k] * 100) / 100}${suf}</b></label>`; };

    function shpPosF(f, sh) {                                                  // 📏 자리 막대 = 종이 크기만큼 (도련 12-21 '종이 가운데인데 더 못 내려가') · 그 밖 막대 = 그대로
        if (!sh || !(PART_K.test(f[0]) || f[0] === 'cx' || f[0] === 'cy')) return f; const X = f[0][0] === 'x' || f[0] === 'cx', half = (X ? ppP.W : ppP.H) / 2 / shpU() / (X ? shpSX(sh) : shpSY(sh)) + Math.abs(X ? sh.ox || 0 : sh.oy || 0) + 40, m = Math.max(Math.abs(f[2]), Math.abs(f[3]), Math.ceil(half));
        return [f[0], f[1], -m, m].concat(f.slice(4)); }
    function shpFix(st) { const K = window.ShapeKit, p = K.P[st.t], s0 = shpCur(); p.f.map(f => shpPosF(f, s0 && s0.sh)).forEach(([k, , mn, mx, sp]) => { if (typeof st.v[k] !== 'number' || isNaN(st.v[k])) return; st.v[k] = Math.round(Math.max(mn, Math.min(mx, st.v[k])) / sp) * sp; st.v[k] = Math.round(st.v[k] * 1000) / 1000; }); }
    function shpSyncSl(i) { const s = shpCur(); if (!s) return; const st = s.sh.steps[i], K = window.ShapeKit; document.querySelectorAll(`#ppProp input[data-shk][data-i="${i}"]`).forEach(r => { const v = st.v[r.dataset.shk]; if (typeof v !== 'number') return; r.value = v; const f = K.fOf(st).find(q => q[0] === r.dataset.shk), b = r.parentElement.querySelector('b'); if (b) b.textContent = Math.round(v * 100) / 100 + (f && f[5] || ''); }); }
    let shpHist = false;
    function shpProp(e) {
        { const t0 = e.target; if (e.type === 'click' && t0.dataset && t0.dataset.bc) { shpColSet(t0.dataset.bc); return; } if (t0.dataset && t0.dataset.bcx != null && (e.type === 'input' || e.type === 'change')) { shpColSet(t0.value, e.type === 'input'); return; } }   // 🎨 블록 안 색
        if (dtCol(e)) return;   // 🟪 칸 도트 색
        const K = window.ShapeKit, s = shpCur(); if (!s || !K) return; const sh = s.sh, L = ppP.cur, t = e.target;
        if (t.closest && t.closest('.pp-cbsel')) { cbDo(() => onProp(e), e.type === 'click' ? 2 : 1); if (e.type === 'click') paintProps(); return; }   // ✒️ 고른 선 칸
        if (t.closest && t.closest('.pp-cbopt')) { onOpt(e); if (e.type === 'click' && (t.closest('[data-pm]') || t.matches('[data-allpt], [data-hsep]'))) paintProps(); drawOv(); return; }   // 〰 곡선 블록 = 곡선 도구 칸 그대로 (점 고치기 방법 · 점 모두 보기 · 손잡이 따로 · 단순화 · 범위)
        if (e.type === 'input' && t.dataset && t.dataset.shtxt != null) { const st = sh.steps[+t.dataset.shtxt]; if (!st) return; if (!shpHist) { histVec(L); shpHist = true; } clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); st.v.txt = t.value; shpRegen(true); return; }   // 🔤 글자
        if (e.type === 'input') { const r = t.closest('[data-shk]'); if (!r) return; if (!shpHist) { histVec(L); shpHist = true; } const b = r.parentElement.querySelector('b');
            if (r.dataset.i === 'g') { sh[r.dataset.shk] = +r.value; if (r.dataset.shk === 'dot') ppP.shDot = ppP.shDotZ = +r.value; if (b) b.textContent = (+r.value) + (r.dataset.shk === 'r' ? '°' : r.dataset.shk === 'ts' ? '초' : ''); }
            else { const st = sh.steps[+r.dataset.i]; st.v[r.dataset.shk] = +r.value; if (K.P[st.t].tile) delete st.v.af; else if (sh.steps.some(q => q.v.af)) { tileFit(sh); sh.steps.forEach((q, j) => { if (q.v.af) shpSyncSl(j); }); } if (b) { const f = K.fOf(st).find(q => q[0] === r.dataset.shk); b.textContent = (Math.round(+r.value * 100) / 100) + (f && f[5] || ''); } }
            clearTimeout(shpProp.t); shpProp.t = setTimeout(() => { shpHist = false; }, 600); shpRegen(true); return; }
        if (t.closest('[data-shone]')) { histVec(L); sh.one = t.checked; shpRegen(false); return; }   // 🔍 한 칸만
        { const b = t.closest('[data-pslot], [data-pcadd], [data-pcdel]'); if (b) { if (!sh.cols) sh.cols = [sh.c];   // 🎨 패턴 색 칸
            if (b.dataset.pslot != null) ppP.patSlot = +b.dataset.pslot; else { histVec(L); if (b.dataset.pcadd) { sh.cols.push(SHP_COLS.find(c => !sh.cols.includes(c)) || '#ffffff'); ppP.patSlot = sh.cols.length - 1; } else { sh.cols.pop(); ppP.patSlot = Math.min(ppP.patSlot || 0, sh.cols.length - 1); } shpRegen(false); }
            paintProps(); return; } }
        { const z = t.closest('[data-sti], [data-sta]'); if (z) ppP.grEd = false; }
        { const xs = e.type === 'click' && t.closest('[data-xsel]'); if (xs) { xselTog(); return; } }   // 🌐 전체 틀
        { const w = e.type === 'click' && t.closest('[data-dtt]'); if (w) { ppP.dtT = w.dataset.dtt; ppP.shpHd = ppP.shpSt; ppP.xsel = false; paintProps(); drawOv(); return; } }   // 🟪 찍기 · 지우기
        { const w = e.type === 'click' && t.closest('[data-cbt]'); if (w) { if (ppP.pen) cbDo(penEnd, 2); ppP.cbT = w.dataset.cbt; if (ppP.cbT === 'curve') trNeed().catch(() => {}); paintProps(); paintFloats(); drawOv(); return; } }   // 〰 곡선 블록 도구
        { const w = e.type === 'click' && t.closest('[data-srcsw]'); if (w) { ppP.dd = null; srcSwap(+w.dataset.i, w.dataset.srcsw); return; } }   // 🧺 블록 안 종류
        { const w = e.type === 'click' && t.closest('[data-mxa], [data-mxb], [data-mxkv], [data-mxc]'); if (w) { const st = sh.steps[ppP.shpSt]; if (!st || (st.t !== 'mix' && st.t !== 'soft' && st.t !== 'blend')) return; histVec(L); const d = w.dataset, v = st.v;   // 🔗 섞기 · 🫧 말랑 블록 안
            if (d.mxa) { v.a = d.mxa; if (v.b === v.a) v.b = st.t === 'blend' ? '' : 'all'; } else if (d.mxb) v.b = d.mxb; else if (d.mxkv) { const [k, vv] = d.mxkv.split(':'); v.keep = k; v.vis = +vv; } else if (d.mxc != null) v.mc = d.mxc; ppP.dd = null; shpRegen(false); paintProps(); return; } }
        { const w = e.type === 'click' && t.closest('[data-dd]'); if (w) { ppP.dd = ppP.dd === w.dataset.dd ? null : w.dataset.dd; paintProps(); return; } }   // ▾ 펼침 열기 · 닫기
        { const w = e.type === 'click' && t.closest('[data-shtc], [data-shclr]'); if (w) { const i = +w.dataset.i, k = w.dataset.shtc || w.dataset.shclr, st0 = sh.steps[i], f = st0 && K.fOf(st0).find(q => q[0] === k); if (!f) return; const F2 = shpPosF(f, sh);   // 🎞 모양 값 = 커브 창
            const put = v => { const st = shpCur() && shpCur().sh.steps[i]; if (!st) return; const ak = Object.assign({}, st.ak); if (v && v.some(x => x !== v[0])) ak[k] = { v }; else delete ak[k]; if (Object.keys(ak).length) st.ak = ak; else delete st.ak; shpRegen(true); envLoop(); };
            if (w.dataset.shclr) { histVec(L); put(null); paintProps(); return; }
            histVec(L); const old = st0.ak && st0.ak[k] ? st0.ak[k].v.slice() : null, z = st0.v[k];
            curveEdit({ nm: K.P[st0.t].n + ' · ' + f[1], lo: F2[2], hi: F2[3], z, col: '#8fd0ff', dec: 2, vals: old || new Array(ppMYN).fill(z), set: put, undo: () => put(old), now: () => { const ts = K.tsOf(sh) * 1000; return (performance.now() % ts) / ts; }, done: () => paintProps() }); return; } }
        const a = t.closest('[data-sta], [data-sti], [data-shs], [data-shlc], [data-shgk], [data-shgh], [data-shgp], [data-shgadd], [data-shgdel], [data-shg2], [data-shcol], [data-shact], [data-shdc], [data-shrs], [data-shpart]'); if (!a) return; const i = +(a.dataset.i != null ? a.dataset.i : a.dataset.sti != null ? a.dataset.sti : a.dataset.shdc != null ? a.dataset.shdc : a.dataset.shrs);
        if (a.dataset.sta) { e.stopPropagation(); histVec(L); const S = sh.steps, k = a.dataset.sta;
            if (k === 'on') S[i].on = !S[i].on; else if (k === 'del') { S.splice(i, 1); ppP.shpSt = Math.min(ppP.shpSt, S.length - 1); if (!S.length) { shpDel(); return; } } else if (k === 'up' && i > 0) { [S[i], S[i - 1]] = [S[i - 1], S[i]]; ppP.shpSt = i - 1; } else if (k === 'dn' && i < S.length - 1) { [S[i], S[i + 1]] = [S[i + 1], S[i]]; ppP.shpSt = i + 1; }
            K.fixModes(S); shpRegen(false); paintProps(); paintTools(); return; }
        if (a.dataset.sti != null) { if (ppP.pen && cbSt()) cbDo(penEnd, 2); ppP.cbF = null; if (ppP.shpSt === i && ppP.shpHd !== i) ppP.shpHd = i; else { ppP.shpSt = ppP.shpSt === i ? -1 : i; ppP.shpHd = ppP.shpSt; } if (ppP.shpHd >= 0) ppP.xsel = false; paintTools(); paintProps(); drawOv(); return; }   // 단계 카드 톡 = 그 단계 손잡이만 (고른 카드 = 테두리 · 도련 12-20)
        if (a.dataset.shs) { histVec(L); sh.steps[i].v[a.dataset.shs] = a.dataset.v; shpRegen(false); paintProps(); return; }
        if (a.dataset.shgk) { const G = sh.steps.find(q => q.t === 'kgrad'); if (!G) return; histVec(L); G.v.g = shpGrNew(shpCur(), a.dataset.shgk); ppP.grEd = true; ppP.grPt = 0; shpRegen(false); paintProps(); return; }   // 🌈 종류 = 그라데이션 블록 안   // 🌈 종류 (12-20)
        if (a.dataset.shgh != null) { ppP.grEd = !ppP.grEd; paintProps(); drawOv(); return; }
        if (a.dataset.shgp != null) { ppP.grPt = +a.dataset.shgp; paintProps(); drawOv(); return; }
        if (a.dataset.shgadd != null && sh.gr) { histVec(L); const b = shpBoxD(shpCur()); sh.gr.pts.push({ p: [Math.round(b.cx), Math.round(b.cy)], c: SHP_COLS.find(c => !sh.gr.pts.some(o => o.c === c)) || '#ffffff' }); ppP.grPt = sh.gr.pts.length - 1; ppP.grEd = true; shpRegen(false); paintProps(); return; }
        if (a.dataset.shgdel != null && sh.gr) { histVec(L); sh.gr.pts.splice(Math.min(ppP.grPt || 0, sh.gr.pts.length - 1), 1); ppP.grPt = 0; shpRegen(false); paintProps(); return; }
        if (a.dataset.shact === 'tile') { patTileSave(s); return; }
    }
    function shpDel() { const s = shpCur(); if (!s) return; histVec(ppP.cur); ppP.cur.shapes.splice(ppP.cur.shapes.indexOf(s), 1); ppP.sel = null; ppP.cur.dirtyV = true; ppP.dirty = true; renderAll(); paintProps(); paintTools(); drawOv(); }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppblock'] = true;
