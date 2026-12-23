/* 말랑달콤 다이어리 - js/nodetool.js
   🧩 필터 만들기 툴 (도련 12-22 '왼쪽 메뉴 · 가운데 작업 판 · 오른쪽 결과' · 12-22 '자동 빼고 손으로 · 같은 색 동그라미끼리' · '? 를 누르면 그림으로 원리' · '부품 속을 밑바닥까지')
   - 열기 = 그림판 🪞 필터 창 '🛠 필터 만들기' (js/padpaint.js ppNodeHook) · 노드 · 엮기 = js/nodefx.js · 그리기 = js/envfx.js
   - 메뉴 글씨 누르기 = 판에 놓기 (끌어서 놓아도 돼요) · ? = 그림 창 (부품이면 안쪽 노드 · 안쪽 부품을 또 누르면 더 안으로 · 보기만)
   - 🃏 카드 방식 (도련 12-23 '필터 만들기 (카드) · 메뉴는 그대로 · 작업 창 방식만 · 써 보고 쉬우면 노드를 뺄 수도') = nodeToolOpen({ card: 1 }) · 아래 '카드판' 묶음
   - 💾 내 필터 = 드라이브 말랑달콤/도안/필터-<id>.json (js/coll.js 모음 '필터-' · 도안 앱에서만 써요 · 뽑는 도안 아님) */
(function () {
    'use strict';
    const NF = () => window.NodeFx, H = () => window.ppNodeHook;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const KC = { c: ['#b02c62', '#fff3f7', '#8f1f4c'], n: ['#5a43a8', '#f6f2ff', '#45308a'], m: ['#a8650c', '#fff8ea', '#7a4706'], v: ['#167a72', '#eaf8f6', '#0e5a54'], '*': ['#6f6a80', '#f4f3f8', '#4a4658'] };
    const CN = { 분홍: '#ff8cbf', 노랑: '#ffd84d', 하늘: '#73bfff', 연두: '#99e673', 보라: '#b88cff', 하양: '#ffffff', 검정: '#222', 주황: '#ff9a40' };
    const CW = 136, TH = 66, ROW = 20, OW = 300, OT = 290;
    const cw = n => n.t === 'OUT' ? OW : CW, th = n => n.t === 'OUT' ? OT : TH;
    /* ---- 💾 내 필터 (도안 폴더) ---- */
    const coll = () => window.collOf && typeof DIRS !== 'undefined' && typeof dirPath === 'function' ? collOf(dirPath(DIRS.design), '필터-') : null;
    const tryOn = () => { if (window.shopTryOn && shopTryOn()) throw (window.shopTryErr ? shopTryErr() : new Error('try')); };
    window.NodeStore = {
        async list() { const C = coll(); if (!C) return []; return (await collAll(C)).filter(e => e && e.x && e.x.f).sort((a, b) => (+b.id || 0) - (+a.id || 0)); },
        get(id) { const C = coll(); return C ? collItem(C, id) : Promise.resolve(null); },
        async save(id, item, th) { tryOn(); const C = coll(); if (!C) throw new Error('ready'); const x = { f: 1, nm: item.nm || '' }; if (id) { await collSet(C, id, item, th, x); return id; } return collAdd(C, item, th, x); },
        async drop(id) { tryOn(); const C = coll(); if (C) await collRemove(C, id); }
    };
    let T = null;
    const kindOf = id => NF().kindOf(T.g, id), defOf = k => NF().defOf(k), nm = n => n.t === 'OUT' ? '종이 (결과)' : n.t === 'GOM' && n.id === 'g' ? '내 그림' : (defOf(n.t) || {}).n || n.t;
    const H0 = n => Math.max(26 + th(n) + 6 + (n.t === 'OUT' ? 0 : 15) + ((defOf(n.t) || {}).ps || []).length * 30 + 6, 26 + 14 + ((defOf(n.t) || {}).ins || []).length * 24);
    /* 🔵 점 자리 (도련 12-22 '가 · 나 글은 빼고 동그라미 색으로') : 들어가는 점 = 왼쪽 가장자리 · 나가는 점 = 오른쪽 가운데 */
    const PY = (n, j) => n.t === 'OUT' ? 26 + OT / 2 : 26 + 14 + j * 24, POY = n => 26 + TH / 2 + 4;
    const TYN = { c: 'vec4 그림 (숫자 4개 · 빨 초 파 투명)', n: 'float 숫자 (1개)', v: 'vec2 위치 · 방향 (숫자 2개)', '*': '회색 = 넣은 것과 같은 형이 나와요' }, CNM = { c: '🔴 vec4 그림', n: '🟣 float 숫자', v: '🟢 vec2 위치', '*': '회색' };
    /* ---- 열기 ---- */
    window.nodeToolOpen = function (o) {
        o = o || {}; const h = H(); if (!h || !NF()) return; const L = h.layer(); if (!L) { h.say('🖌️ 먼저 종이에 그림을 그려 주세요'); return; }
        const g0 = o.g || (L.env && L.env.g) || NF().blank(); const g = JSON.parse(JSON.stringify(g0)); g.n.forEach(n => { n.p = n.p || []; n.i = n.i || []; });
        T = { g, L, ko: { c: 1, n: 1, v: 1, a: 1 }, id: o.id || (L.env && L.env.fid) || '', nm: o.nm || (L.env && L.env.nm) || '', a: L.env && L.env.g ? L.env.a : 100, hist: [], sel: null, fl: [], msg: '카드를 놓고 · 오른쪽 동그라미를 끌어 같은 색 동그라미에 놓아요. 메뉴의 ? = 그림으로 보기', seq: Math.max(0, ...g.n.map(n => n.s || 0)) + 1, nid: 1, help: [] };
        const w = document.createElement('div'); w.id = 'nfTool'; w.className = 'nf-tool' + (o.card ? ' cd' : ''); document.body.appendChild(w); T.w = w;
        if (o.card) { cdOpen(w, g0, !!(o.g || (L.env && L.env.g))); return; }
        w.innerHTML = `<div class="nf-top"><b class="nf-tt">🧩 필터 만들기</b><span class="nf-leg"><i class="nf-dot k-c"></i><b>vec4</b> 그림<i class="nf-dot k-n"></i><b>float</b> 숫자<i class="nf-dot k-v"></i><b>vec2</b> 위치 · 방향<i class="nf-dot k-a"></i><b>genType</b> 넣은 것과 같은 형</span><span class="nf-sp"></span><button type="button" data-a="undo">↶ 되돌리기</button><button type="button" data-a="clear">빈 판</button><button type="button" data-a="save">💾 내 필터로 저장</button><button type="button" data-a="apply" class="on">✔ 그림에 입히기</button><button type="button" data-a="x" class="x" aria-label="닫기">✕</button></div>
            <div class="nf-body"><div class="nf-menu">${menuHtml()}</div><div class="nf-wrap"><div class="nf-board"><div class="nf-zs"><div class="nf-in" data-board="1"><svg class="nf-wire" width="2400" height="1600"></svg><div class="nf-cards"></div></div></div></div><div class="nf-toast" aria-live="polite"></div><div class="nf-foot"><div class="nf-msg" role="status"></div></div></div></div>`;
        if (!o.g && !(L.env && L.env.g)) home(); wire(w); draw(); loop();
    };
    const bw = () => Math.max(500, (T.w.querySelector('.nf-board') || {}).clientWidth || 800);
    function home() { const g = byId('g'), o = byId('out'); if (g) { g.x = 20; g.y = 330; } if (o) { o.x = Math.max(360, bw() - OW - 24); o.y = 16; } }
    function menuHtml() {
        const N = NF(), G = {}, add = (gr, k, d) => { (G[gr] = G[gr] || []).push([k, d]); };
        N.BL.forEach(k => { const d = N.B[k]; if (!d.hide) add(d.gr, k, d); });
        const top = ['③ 바깥 재료', '① 삼각 (왕복 · 방향)', '① 되풀이 · 계단', '① 자르기 · 접기 · 섞기', '① 곡선 · 휘기', '① 거리 · 방향', '① 그림 읽기', '① 옆 칸과 차이', '① 계산 기호 · 숫자', '② 언어 틀'];
        const MK = { c: '●', n: '◆', m: '■', v: '▲', a: '◇' }, ko = d => d.out === '*' ? 'a' : d.out;
        const sum = gr => esc(String(gr).replace(/^[①②③④]\s*/, ''));   // 무리 이름만 (도련 12-22 '기호 · 종이로 가요 · 숫자 ① 빼')
        /* 📖 기본 카드 메뉴 = 함수 이름을 한글로 옮긴 것 + 밑에 진짜 이름 (도련 12-23 · 판 위 카드 이름은 그대로) */
        const MN = { GOM: ['2D 샘플러', 'sampler2D'], TIME: ['시간', 'time'], UNI: ['유니폼 값', 'uniform float'], UV: ['UV 좌표', 'uv'], SD: ['거리 지도', 'sampler2D (SDF)'], HH: ['높이 지도', 'sampler2D (height)'],
            SIN: ['사인', 'sin'], COS: ['코사인', 'cos'], TAN: ['탄젠트', 'tan'], ASIN: ['아크사인', 'asin'], ACOS: ['아크코사인', 'acos'], ATAN: ['아크탄젠트', 'atan'], SINH: ['쌍곡 사인', 'sinh'], COSH: ['쌍곡 코사인', 'cosh'], TANH: ['쌍곡 탄젠트', 'tanh'], RAD: ['라디안으로', 'radians'], DEG: ['도로', 'degrees'],
            FRACT: ['소수 부분', 'fract'], MOD: ['나머지', 'mod'], FLOOR: ['내림', 'floor'], CEIL: ['올림', 'ceil'], ROUND: ['반올림', 'round'], TRUNC: ['버림', 'trunc'], STEP: ['계단', 'step'], SSTEP: ['부드러운 계단', 'smoothstep'],
            ABS: ['절댓값', 'abs'], SIGN: ['부호', 'sign'], MIN: ['최솟값', 'min'], MAX: ['최댓값', 'max'], CLAMP: ['범위 제한', 'clamp'], MIX: ['섞기', 'mix'],
            POW: ['거듭제곱', 'pow'], SQRT: ['제곱근', 'sqrt'], ISQRT: ['역제곱근', 'inversesqrt'], EXP: ['지수', 'exp'], EXP2: ['2의 거듭제곱', 'exp2'], LOG: ['로그', 'log'], LOG2: ['밑이 2인 로그', 'log2'],
            LEN: ['길이', 'length'], DIST: ['거리', 'distance'], DOT: ['내적', 'dot'], NORM: ['정규화', 'normalize'], REFL: ['반사', 'reflect'], REFR: ['굴절', 'refract'],
            TEX: ['텍스처 읽기', 'texture'], TEXL: ['단계 텍스처 읽기', 'textureLod'], TEXF: ['텍셀 읽기', 'texelFetch'], DFDX: ['가로 미분', 'dFdx'], DFDY: ['세로 미분', 'dFdy'], FWID: ['미분 크기', 'fwidth'],
            ADD: ['더하기', '+'], SUB: ['빼기', '-'], MUL: ['곱하기', '*'], DIV: ['나누기', '/'], NUM: ['숫자', 'float'],
            VEC2: ['2칸 벡터', 'vec2'], VEC4: ['4칸 벡터', 'vec4'], PICK: ['성분 꺼내기', '.x .y .z .w'], INT: ['정수', 'int'], CMP: ['비교', '>  <  =='], IF: ['조건', 'if'], REP: ['반복', 'for'], IDX: ['반복 번호', 'i'], MAT: ['2×2 행렬', 'mat2'], NAME: ['변수', 'float 이름 ='], GET: ['변수 읽기', '이름'], COLC: ['색 상수', 'const vec4'] };
        const IC = window.NodeIcons, it = (k, d) => `<div class="nf-it" data-k="${ko(d)}" data-n="${esc(d.n)}"><button type="button" class="nf-add k-${ko(d)}${IC ? ' ic' : ''}" data-add="${k}">${IC ? IC.get(k) : ''}<span class="nf-tx"><b><i class="nf-dot k-${ko(d)}"></i>${esc(MN[k] ? MN[k][0] : d.n)}</b>${MN[k] ? `<small class="nf-en">${esc(MN[k][1])}</small>` : IC && d.d ? `<small>${esc(d.d)}</small>` : ''}</span></button><button type="button" class="nf-q" data-help="${k}" aria-label="${esc(d.n)} 그림으로 보기">?</button></div>`;
        const inf = (L, w) => L.map((x, i) => `<div class="nf-it off"><span class="nf-add">${esc(x[0])}</span><button type="button" class="nf-q" data-info="${w}${i}" aria-label="${esc(x[0])} 설명">?</button></div>`).join('');
        let h = '<div class="nf-kf"><div class="nf-sec2"><button type="button" data-sec="b" class="on">기본</button><button type="button" data-sec="p">부품</button></div><div class="nf-kfb"><button type="button" data-kf="c" class="on" aria-label="그림 켜기 · 끄기" title="vec4 그림 켜기 · 끄기"><i class="nf-dot k-c"></i></button><button type="button" data-kf="n" class="on" aria-label="숫자 켜기 · 끄기" title="float 숫자 켜기 · 끄기"><i class="nf-dot k-n"></i></button><button type="button" data-kf="v" class="on" aria-label="위치 켜기 · 끄기" title="vec2 위치 · 방향 켜기 · 끄기"><i class="nf-dot k-v"></i></button><button type="button" data-kf="a" class="on" aria-label="회색 (넣은 것과 같은 형) 켜기 · 끄기" title="회색 = 넣은 것과 같은 형이 나와요 · 켜기 · 끄기"><i class="nf-dot k-a"></i></button></div></div><div class="nf-slotbar" style="display:none"></div><div class="nf-sec" data-s="b">';
        top.forEach(gr => { h += `<details open><summary>${sum(gr, G[gr] || [])}</summary><div class="nf-its">${(G[gr] || []).map(x => it(...x)).join('')}${gr === '② 언어 틀' ? inf(N.INFO, 'a') : gr === '③ 바깥 재료' ? inf(N.INFO3, 'b') : ''}</div></details>`; });
        h += '</div><div class="nf-sec" data-s="p" style="display:none">'; const PG = {}; N.PL.forEach(k => { const d = N.P[k]; (PG[d.gr] = PG[d.gr] || []).push(k); });
        Object.keys(PG).forEach(gr => { h += `<details open><summary>${sum(gr, PG[gr].map(k => N.P[k]))}</summary><div class="nf-its">${PG[gr].map(k => it(k, N.P[k])).join('')}</div></details>`; });
        return h + '</div>';
    }
    /* 👣 따라 하기 막대 (메뉴 위) : ① 놓기 차례 ② 잇기 (A → B 의 칸) · 다 되면 ✓ · 선은 사람이 이어요 */
    function slotBar() {
        const b = T.w.querySelector('.nf-slotbar'); if (!b) return; const G = T.guide; if (!G) { b.style.display = 'none'; b.innerHTML = ''; return; }
        const nid = x => x === 'g' ? 'g' : x === 'out' ? 'out' : G.id[x], lab = x => x === 'g' ? '내 그림' : x === 'out' ? '종이' : (defOf(G.s[x]) || {}).n || '', okL = l => { const d = byId(nid(l.b)); return !!(d && nid(l.a) && d.i[l.j] === nid(l.a)); };
        const placed = G.i >= G.s.length, nL = G.L.filter(okL).length, done = placed && nL === G.L.length, next = G.s[G.i], D = next && defOf(next);
        b.style.display = ''; b.innerHTML = `<div class="nf-sbh"><b>👣 따라 하기 · ${esc(G.nm)} · ${esc(G.t)}</b><button type="button" data-guidex="1" aria-label="따라 하기 그만">✕</button></div>`
            + `<b class="nf-sbr">① 놓기</b><ol class="nf-gd">${G.s.map((k, i) => `<li class="${i < G.i ? 'ok' : i === G.i ? 'now' : ''}">${i < G.i ? '✓ ' : ''}${esc(defOf(k).n)}${k === 'NUM' && G.v[i] != null ? ' ' + G.v[i] : ''}</li>`).join('')}</ol>`
            + (placed ? '' : `<div class="nf-its"><div class="nf-it"><button type="button" class="nf-add" data-add="${next}">${esc(D.n)}</button><button type="button" class="nf-q" data-help="${next}" aria-label="${esc(D.n)} 그림으로 보기">?</button></div></div>`)
            + `<b class="nf-sbr">② 잇기 <small>나가는 동그라미 → 같은 색 동그라미로 끌어요</small></b><ol class="nf-gd">${G.L.map(l => { const ok = okL(l), can = nid(l.a) && byId(nid(l.b)); return `<li class="${ok ? 'ok' : can ? 'now' : ''}">${ok ? '✓ ' : ''}${esc(lab(l.a))} → ${esc(lab(l.b))}${l.b === 'out' ? '' : ` ${l.j + 1}번째 동그라미`}</li>`; }).join('')}</ol>`
            + (done ? '<span>🎉 다 했어요! 종이를 보세요</span>' : '');
    }
    function close() { if (!T) return; cancelAnimationFrame(T.raf); T.w.remove(); const hp = document.getElementById('nfHelp'); if (hp) hp.remove(); T = null; }
    window.nodeToolClose = close;
    window.nodeToolState = () => T;   /* 🧪 시험 */
    const snap = () => { T.hist.push(JSON.stringify(T.cd ? T.cd.L : T.g)); if (T.hist.length > 40) T.hist.shift(); };
    const say = (m) => { T.msg = m; const e = T.w.querySelector('.nf-msg'); if (e) e.textContent = m; const tt = T.w.querySelector('.nf-toast'); if (tt && /^🙅/.test(m)) { tt.textContent = m; tt.classList.add('on'); clearTimeout(T.tt); T.tt = setTimeout(() => tt.classList.remove('on'), 2600); } };   /* 아래 알림 줄은 없앴어요 · 못 이을 때만 판 위에 잠깐 (도련 12-22) */
    const flash = f => { T.fl = f; clearTimeout(T.ft); T.ft = setTimeout(() => { if (T) { T.fl = []; draw(1); } }, 1600); };
    function put(t, x, y) {
        if (T.cd) { cdAdd(t); return; }
        const N = NF(), D = defOf(t); if (!D) return; if (T.g.n.length >= 62) { say('카드가 너무 많아요 (60장까지)'); return; }
        snap(); if (x == null) { const sp = spot(t); x = sp[0]; y = sp[1]; }
        const X = { id: 'n' + Date.now().toString(36) + (T.nid++), t, x: Math.max(0, Math.min(2400 - CW, x)), y: Math.max(0, Math.min(1560, y)), i: D.ins.map(() => null), p: D.ps.map(q => q[1]), s: T.seq++ };
        if (t === 'NAME') { const used = T.g.n.filter(n => n.t === 'NAME').map(n => Math.round(n.p[0])); X.p[0] = [0, 1, 2, 3, 4, 5].find(v => !used.includes(v)) || 0; }
        if (t === 'GET') { const nm0 = [...T.g.n].reverse().find(n => n.t === 'NAME'); if (nm0) X.p[0] = nm0.p[0]; }
        if (T.guide && T.guide.s[T.guide.i] === t) { T.guide.id[T.guide.i] = X.id; if (t === 'NUM' && T.guide.v[T.guide.i] != null) X.p[0] = T.guide.v[T.guide.i]; T.guide.i++; }
        T.g.n.push(X); T.sel = X.id; if (T.guide) slotBar();
        say(`'${D.n}' 카드를 놓았어요 · 오른쪽 동그라미를 끌어 같은 색 동그라미에 이어요`); draw();
    }
    const byId = id => T.g.n.find(n => n.id === id);
    function spot(t) {
        const D = defOf(t), h = 26 + TH + 6 + D.ins.length * ROW + D.ps.length * 30 + 6, last = [...T.g.n].sort((a, b) => (b.s || 0) - (a.s || 0))[0], hit = (x, y) => T.g.n.some(n => x < n.x + cw(n) + 14 && x + CW + 14 > n.x && y < n.y + H0(n) + 12 && y + h + 12 > n.y);
        let bx = last && last.id !== 'g' ? last.x + CW + 40 : 190, by = last && last.id !== 'g' ? last.y : 24; const ox = (byId('out') || {}).x || 9999; if (bx > Math.min(bw(), ox) - CW - 30) { bx = 190; by += 230; }
        for (let r = 0; r < 30; r++) for (const [dx, dy] of [[0, 0], [0, 1], [1, 0], [-1, 1], [1, 1], [0, -1], [-1, 0]]) { const x = Math.max(10, bx + dx * r * 60), y = Math.max(10, by + dy * r * 60); if (!hit(x, y)) return [x, y]; }
        return [200, 200];
    }
    function del(id) {
        if (T.cd) { cdDel(id); return; }
        if (id === 'g' || id === 'out') { say('내 그림과 종이는 빼지 않아요'); return; } snap(); const n = byId(id); T.g.n = T.g.n.filter(m => m.id !== id); T.g.n.forEach(m => { m.i = m.i.map(q => q === id ? null : q); }); if (T.sel === id) T.sel = null; say(`${nm(n)} 카드를 뺐어요 · 이어진 선도 같이 없어졌어요`); if (T.guide) slotBar(); draw();
    }
    /* ==== 🃏 카드판 (도련 12-23 '카드를 끼워 가며 결과를 보며 원하는 효과 · 사용자는 끼워서 결과를 볼 뿐') ====
       - 칸 = [결과][흰 칸][방금 넣은 카드][그 전 카드] … 뱀 길 (→ 끝에서 ↓ ← …) · 결과 · 흰 칸은 늘 그 자리 · 넣으면 있던 카드가 한 칸씩 밀려요
       - 계산 = 넣은 차례 (처음 넣은 카드 → … → 방금 넣은 카드 → 결과) · 내 그림 (처음) · 종이 (결과) 는 늘 끼워져 있어요 (메뉴에 없어요)
       - 카드 줄 → 노드 판 (T.g) 으로 바꿔 같은 엔진 · 같은 저장 · 같은 입히기 : 앞 카드 → 이 카드의 큰 칸 (그림 칸 · 같은 모양 칸 · 넣은 대로 칸 차례로)
         나머지 칸 = 카드 안에서 고르기 (기본 · 시간 · 시계 · 숫자 · 위치 · 내 그림 · 마스크) → 도우미 노드 'x<카드>_<칸>' · 기본 = 그 칸이 비었을 때 값 (엔진 그대로)
       - 모양이 달라도 그대로 이어요 (엔진 안은 모두 vec4) · 숫자로 끝나면 결과 창은 숫자 그림으로 보여 줘요
       - 노드 판을 카드로 다시 열기 = 카드로 만든 줄 (카드 'k…' · 도우미 'x…') 만 · 아니면 빈 카드판 */
    const CDW = 200, CDH = 372, CDG = 24;
    const XO = { 기본: null, 시간: 'TIME', 시계: 'clock', 숫자: 'NUM', 위치: 'UV', '내 그림': 'GOM', 원형: 'mc', 한쪽: 'mg', 테두리: 'me', '그림 모양': 'ms' };
    const xopts = k => k === 'c' ? ['기본', '내 그림'] : k === 'v' ? ['기본', '위치'] : k === 'm' ? ['기본', '원형', '한쪽', '테두리', '그림 모양'] : k === 'n' ? ['기본', '시간', '시계', '숫자'] : ['기본', '시간', '시계', '숫자', '위치', '내 그림'];
    /* 앞 카드가 들어갈 칸 : 그림 칸 (pic) → 같은 모양 → 넣은 대로 → 맞는 것 · 처음 카드는 그림을 받는 칸일 때만 내 그림을 넣어요 */
    function cdMain(D, pk, first) {
        if (!D.ins.length) return -1; if (D.pic != null) return D.pic;
        let j = D.ins.findIndex(q => q[1] === pk); if (j < 0) j = D.ins.findIndex(q => q[1] === '*'); if (j < 0) j = D.ins.findIndex(q => NF().fits(pk, q[1])); if (j < 0) j = 0;
        if (first && D.ins[j][1] !== 'c' && D.ins[j][2] !== 'IMG') return -1; return j;
    }
    function cdGraph() {
        const N = NF(), L = T.cd.L, n = [{ id: 'g', t: 'GOM', i: [], p: [], x: 20, y: 330, s: 0 }]; let prev = 'g', pk = 'c';   /* 자리 = 🛠 노드로 열었을 때 한 줄로 (차례대로 오른쪽 · 도우미는 아래) */
        L.forEach((c, ci) => { const D = defOf(c.t); if (!D) return; const m = cdMain(D, pk, prev === 'g'); c.m = m; const X = { id: c.id, t: c.t, i: D.ins.map(() => null), p: c.p, x: 190 + ci * 170, y: 300, s: ci + 1 };
            D.ins.forEach((q, j) => { if (j === m) { X.i[j] = prev; return; } const e = c.ex && c.ex[j], tt = e && XO[e.w]; if (!tt) return; const hid = 'x' + c.id + '_' + j; X.i[j] = hid; n.push({ id: hid, t: tt, i: [], p: e.p, x: 190 + ci * 170, y: 560 + j * 180, s: 0 }); });
            n.push(X); prev = c.id; const g0 = { n: n.concat([{ id: 'out', t: 'OUT', i: [prev], p: [] }]) }; pk = N.kindOf(g0, prev); if (pk === '*') pk = 'n'; });
        /* 🔚 끝 = 앱이 알아서 (도련 12-23 '사용자는 카드를 끼울 뿐') : 숫자 (· 마스크) 로 끝나면 = 그 숫자로 내 그림을 칠해요 (0 연하게 → 1 그림 색) + 그림 모양 밖은 투명 · 위치로 끝나면 = 그 위치로 내 그림을 가져와요 · 그림이면 그대로 */
        const X0 = 190 + L.length * 170;
        if (prev !== 'g' && pk === 'v') { n.push({ id: 'zt1', t: 'TEX', i: [null, prev], p: [], x: X0, y: 300, s: 0 }); prev = 'zt1'; }
        else if (prev !== 'g' && pk !== 'c') { n.push({ id: 'zt1', t: 'CLAMP', i: [prev, null, null], p: [], x: X0, y: 300, s: 0 }, { id: 'zt2', t: 'NUM', i: [], p: [1], x: X0, y: 560, s: 0 }, { id: 'zt3', t: 'GOM', i: [], p: [], x: X0 + 170, y: 560, s: 0 },
            { id: 'zt4', t: 'MIX', i: ['zt2', 'zt3', 'zt1'], p: [], x: X0 + 170, y: 300, s: 0 }, { id: 'zt5', t: 'ms', i: [], p: [], x: X0 + 340, y: 560, s: 0 }, { id: 'zt6', t: 'MUL', i: ['zt4', 'zt5'], p: [], x: X0 + 340, y: 300, s: 0 }); prev = 'zt6'; }
        n.push({ id: 'out', t: 'OUT', i: [prev], p: [], x: X0 + (prev === 'zt6' ? 540 : prev === 'zt1' ? 200 : 30), y: 16, s: 0 }); return { v: 1, n };
    }
    function cdFrom(g) {
        try { const map = {}; g.n.forEach(x => { map[x.id] = x; }); const out = map.out; if (!out) return null; const L = []; let guard = 0;
            const tail = id => { if (!id || !/^z/.test(id)) return id; const x = map[id]; if (!x) return null; for (const s0 of x.i) if (s0 && /^k/.test(s0)) return s0; for (const s0 of x.i) { const r = s0 && /^z/.test(s0) ? tail(s0) : null; if (r) return r; } return null; };   /* 🔚 끝 = 앱이 붙인 것 ('z…') 은 건너뛰어요 */
            let cur = tail(out.i[0]);
            while (cur && cur !== 'g' && guard++ < 80) { const x = map[cur]; if (!x || !/^k/.test(x.id)) return null; const D = defOf(x.t); if (!D) return null; let m = -1, ex = {};
                x.i.forEach((s0, j) => { if (!s0) return; if (/^k/.test(s0) || s0 === 'g') { if (m < 0) m = j; else return; return; } const h = map[s0], w = h && Object.keys(XO).find(k2 => XO[k2] === h.t); if (!w) throw 0; ex[j] = { w, p: (h.p || []).slice() }; });
                L.unshift({ id: x.id, t: x.t, p: (x.p || []).slice(), ex }); cur = m >= 0 ? x.i[m] : null; }
            return L; } catch (e) { return null; }
    }
    function cdOpen(w, g0, had) {
        const L = had ? cdFrom(g0) : []; T.cd = { L: L || [], seq: 1 + Math.max(0, ...(L || []).map(c => parseInt(c.id.slice(1), 36) || 0)) };
        T.msg = '왼쪽 카드를 흰 칸으로 끌어요 (눌러도 돼요) · 끼울 때마다 결과가 바뀌어요';
        w.innerHTML = `<div class="nf-top"><b class="nf-tt">🃏 필터 만들기 (카드)</b><span class="nf-leg cd-leg">카드를 흰 칸에 끼우면 있던 카드가 한 칸씩 밀려요 · 카드 머리 ⠿ 를 끌어 다른 카드에 놓으면 차례가 바뀌어요</span><span class="nf-sp"></span><button type="button" data-a="undo">↶ 되돌리기</button><button type="button" data-a="clear">처음부터</button><button type="button" data-a="save">💾 내 필터로 저장</button><button type="button" data-a="apply" class="on">✔ 그림에 입히기</button><button type="button" data-a="x" class="x" aria-label="닫기">✕</button></div>
            <div class="nf-body"><div class="nf-menu">${menuHtml()}</div><div class="nf-wrap"><div class="nf-board cd-board"><div class="nf-zs"><div class="nf-in" data-board="1"><div class="nf-cards"></div></div></div></div><div class="nf-toast" aria-live="polite"></div><div class="nf-foot"><div class="nf-msg" role="status"></div></div></div></div>`;
        if (had && !L) say('🙅 노드로 만든 필터라 카드로는 열 수 없어요 · 빈 카드판이에요');
        wire(w); draw(); loop(); addEventListener('resize', cdResize);
    }
    function cdResize() { if (!T || !T.cd || !T.w.isConnected) { removeEventListener('resize', cdResize); return; } draw(); }
    function cdAdd(t) {
        const D = defOf(t); if (!D) return; if (T.cd.L.length >= 30) { say('🙅 카드는 30장까지예요'); return; } snap();
        const c = { id: 'k' + (T.cd.seq++).toString(36), t, p: D.ps.map(q => q[1]), ex: {} }; T.cd.L.push(c); T.sel = c.id; say(`'${D.n}' 카드를 끼웠어요`); draw();
    }
    function cdDel(id) { const i = T.cd.L.findIndex(c => c.id === id); if (i < 0) return; snap(); const c = T.cd.L.splice(i, 1)[0]; if (T.sel === id) T.sel = null; say(`'${(defOf(c.t) || {}).n || ''}' 카드를 뺐어요`); draw(); }
    function cdXY(k, cols) { const r = Math.floor(k / cols), c0 = k % cols, c = r % 2 ? cols - 1 - c0 : c0; return [CDG + c * (CDW + CDG), CDG + r * (CDH + CDG)]; }
    function cdDraw(only) {
        const N = NF(); T.g = cdGraph(); if (only) return; const L = T.cd.L, bd = T.w.querySelector('.nf-board'), box = T.w.querySelector('.nf-cards');
        const OLD = {}; box.querySelectorAll('[data-cid]').forEach(e => { OLD[e.dataset.cid] = [e.offsetLeft, e.offsetTop]; });
        const cols = Math.max(2, Math.floor(((bd.clientWidth || 900) / (T.z || 1) - CDG) / (CDW + CDG))), pos = i => 2 + L.length - 1 - i, hx = v => '#' + (Math.round(+v) >>> 0).toString(16).padStart(6, '0').slice(-6);
        let h = ''; const [rx, ry] = cdXY(0, cols), [sx, sy] = cdXY(1, cols);
        h += `<div class="cd-cell cd-res" data-cid="out" style="left:${rx}px;top:${ry}px"><div class="cd-rh">🖼 결과</div><canvas class="nf-out" width="560" height="540" role="img" aria-label="필터를 입힌 결과"></canvas><p class="cd-say">${L.length ? '카드를 끼울 때마다 바뀌어요' : '카드를 끼워 보세요 · 지금은 내 그림 그대로예요'}</p></div>`;
        h += `<div class="cd-cell cd-slot" data-cid="slot" style="left:${sx}px;top:${sy}px"><b>＋</b><span>여기에 카드를<br>끼워요</span><small>왼쪽 카드를 끌어 오거나 눌러요<br>내 그림 · 종이는 늘 끼워져 있어요</small></div>`;
        L.forEach((c, i) => { const D = defOf(c.t), [x, y] = cdXY(pos(i), cols), k = N.kindOf(T.g, c.id), col = KC[k] || KC['*'];
            const ps = D.ps.map((q, j) => q[5] === 'color' ? `<label class="nf-pm nf-col"><b>${esc(q[0])}</b><input type="color" data-pc="${c.id}:${j}" value="${hx(c.p[j])}" aria-label="${esc(q[0])} 고르기"></label>` : q[5] ? `<div class="nf-pm"><b>${esc(q[0])}</b>${q[5].map((o, oi) => `<button type="button" data-pm="${c.id}:${j}:${oi}" class="${Math.round(c.p[j]) === oi ? 'on' : ''}" ${CN[o] ? `style="background:${CN[o]}" aria-label="${o}"` : ''}>${CN[o] ? '' : esc(o)}</button>`).join('')}</div>` : `<label class="nf-pm"><b>${esc(q[0])}</b><input type="range" data-pr="${c.id}:${j}" min="${q[2]}" max="${q[3]}" step="${q[4]}" value="${c.p[j]}"></label>`).join('');
            const xs = D.ins.map((q, j) => { if (j === c.m) return ''; const os = xopts(q[1]); if (os.length < 2) return ''; const e = c.ex[j], w0 = e ? e.w : '기본', hid = 'x' + c.id + '_' + j, hn = e && XO[e.w] ? defOf(XO[e.w]) : null;
                return `<div class="nf-pm cd-x"><b>${esc(q[0])}</b>${os.map(o => `<button type="button" data-cx="${c.id}:${j}:${o}" class="${o === w0 ? 'on' : ''}">${esc(o)}</button>`).join('')}${hn && hn.ps.length && !hn.ps[0][5] ? `<input type="range" data-pr="${hid}:0" min="${hn.ps[0][2]}" max="${hn.ps[0][3]}" step="${hn.ps[0][4]}" value="${e.p[0]}" aria-label="${esc(q[0])} 값">` : ''}</div>`; }).join('');
            h += `<div class="cd-cell cd-card nf-card-x" data-cid="${c.id}" data-node="${c.id}" style="left:${x}px;top:${y}px;border-color:${col[0]}"><div class="cd-h" data-cmv="${c.id}" style="background:${col[1]};color:${col[2]}" title="끌어서 차례 바꾸기"><span class="cd-no">${i + 1}</span><b>${esc(D.n)}</b><span class="cd-grip">⠿</span>${D.base || D.src ? `<button type="button" class="nf-q" data-help="${c.t}" aria-label="그림으로 보기">?</button>` : ''}<button type="button" class="nf-x" data-del="${c.id}" aria-label="빼기">×</button></div>`
                + `<canvas data-v="${c.id}" width="176" height="118" aria-hidden="true"></canvas>${k !== 'c' ? `<em class="nf-val" data-val="${c.id}"></em>` : ''}<p class="cd-say">${esc(D.d || '')}</p><div class="cd-ps">${ps}${xs}</div></div>`; });
        const AR = (a, b2) => { const [x0, y0] = cdXY(a, cols), [x1, y1] = cdXY(b2, cols); return y0 === y1 ? `<span class="cd-ar" style="left:${Math.max(x0, x1) - CDG / 2}px;top:${y0 + CDH / 2}px">${x1 > x0 ? '→' : '←'}</span>` : `<span class="cd-ar" style="left:${x0 + CDW / 2}px;top:${Math.max(y0, y1) - CDG / 2}px">${y1 > y0 ? '↓' : '↑'}</span>`; };
        L.forEach((c, i) => { if (i < L.length - 1) h += AR(pos(i), pos(i + 1)); }); if (L.length) h += AR(2, 1).replace('cd-ar', 'cd-ar thru'); h += AR(1, 0);
        box.innerHTML = h; const rows = Math.ceil((L.length + 2) / cols), inn = T.w.querySelector('.nf-in'), zs = T.w.querySelector('.nf-zs'), Hh = CDG + rows * (CDH + CDG) + 40, Ww = CDG + cols * (CDW + CDG);
        inn.style.height = Hh + 'px'; inn.style.width = Ww + 'px'; zs.style.height = `calc(${Hh}px * var(--z, 1))`; zs.style.width = `calc(${Ww}px * var(--z, 1))`;
        box.querySelectorAll('[data-cid]').forEach(e => { const o = OLD[e.dataset.cid]; if (!o) { if (Object.keys(OLD).length && e.classList.contains('cd-card')) e.classList.add('cd-new'); return; } const dx = o[0] - e.offsetLeft, dy = o[1] - e.offsetTop; if (!dx && !dy) return;
            e.style.transition = 'none'; e.style.transform = `translate(${dx}px,${dy}px)`; void e.offsetWidth; e.style.transition = 'transform .45s cubic-bezier(.3,.8,.3,1)'; e.style.transform = ''; });
        if (T.sel) selOn(T.sel); T.w.querySelector('.nf-msg').textContent = T.msg;
    }
    /* 카드판 손 : 고르기 단추 · 머리 끌어 차례 바꾸기 */
    function cdPointer(e, t) {
        const cx = t.closest('[data-cx]'); if (cx) { e.preventDefault(); const [id, j, w0] = cx.dataset.cx.split(':'), c = T.cd.L.find(x => x.id === id); if (!c) return true; snap(); const tt = XO[w0]; if (!tt) delete c.ex[j]; else { const D = defOf(tt); c.ex[j] = { w: w0, p: D.ps.map(q => q[1]) }; } draw(); return true; }
        const mv = t.closest('[data-cmv]'); if (!mv || t.closest('button')) return false; e.preventDefault(); const id = mv.dataset.cmv, el = mv.closest('.cd-card'); selOn(id); const x0 = e.clientX, y0 = e.clientY; let moved = false, tg = null;
        const over = v => { const h = document.elementFromPoint(v.clientX, v.clientY), c = h && h.closest('.cd-card'); return c && c.dataset.cid !== id ? c : null; };
        const m = v => { if (!moved && Math.hypot(v.clientX - x0, v.clientY - y0) > 6) { moved = true; el.classList.add('cd-lift'); } if (!moved) return; el.style.transform = `translate(${(v.clientX - x0) / (T.z || 1)}px,${(v.clientY - y0) / (T.z || 1)}px)`; el.style.pointerEvents = 'none'; const c = over(v); if (c !== tg) { if (tg) tg.classList.remove('cd-tgt'); tg = c; if (tg) tg.classList.add('cd-tgt'); } };
        const up = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.style.pointerEvents = ''; el.classList.remove('cd-lift'); if (!moved) return;
            if (tg) { const L = T.cd.L, a = L.findIndex(c => c.id === id), b2 = L.findIndex(c => c.id === tg.dataset.cid); snap(); const [c] = L.splice(a, 1); L.splice(b2, 0, c); say('차례를 바꿨어요'); } el.style.transform = ''; draw(); };
        addEventListener('pointermove', m); addEventListener('pointerup', up); addEventListener('pointercancel', up); return true;
    }
    /* ---- 그리기 (판) ---- */
    function draw(only) {
        if (!T) return; if (T.cd) { cdDraw(only); return; } const N = NF(), g = T.g, live = N.deps(g, 'out'); live.add('out');
        const pin = (n, j) => [n.x - 2, n.y + PY(n, j)], pout = n => [n.x + cw(n) + 2, n.y + POY(n)];
        const cv = (a, c) => { const k = Math.max(40, Math.abs(c[0] - a[0]) * .45); return `M${a[0]} ${a[1]}C${a[0] + k} ${a[1]} ${c[0] - k} ${c[1]} ${c[0]} ${c[1]}`; };
        let W = ''; g.n.forEach(n => n.i.forEach((s, j) => { const m = byId(s); if (!m) return; const f = T.fl.includes(n.id + ':' + j), col = KC[kindOf(m.id)] ? KC[kindOf(m.id)][0] : '#9a90a8', d = cv(pout(m), pin(n, j)); if (f) W += `<path d="${d}" class="fl"/>`; W += `<path d="${d}" style="stroke:${col};stroke-width:${f ? 4 : 2.5};opacity:${live.has(n.id) ? 1 : .45}"/>`; }));
        if (T.dw) W += `<path d="${cv(T.dw.a, T.dw.b)}" style="stroke:${T.dw.c};stroke-width:3;stroke-dasharray:7 6"/>`;
        T.w.querySelector('.nf-wire').innerHTML = W; if (only) return;
        T.w.querySelector('.nf-cards').innerHTML = g.n.map(n => card(n, live.has(n.id))).join(''); T.w.querySelector('.nf-msg').textContent = T.msg;
    }
    const shp = (k, on) => { const c = (KC[k] || KC['*'])[0]; return `<span class="nf-pt k-${k === '*' ? 'a' : k}" style="background:${on ? c : '#fff'};border-color:${c}"></span>`; };
    /* 🃏 카드 한 벌 (도련 12-22 '여러 버전 싫어 · 하나로') : 판 · 부품 속 (? 창) · 기존 필터 단계 보기 = 모두 이 모양 (머리 · 그림 · 색 동그라미 점)
       o = { cls, at (카드 속성), x, y, w, col (KC 세 색), title, ha (머리 속성), help, del, body, ins: [{ c 색, on, any, y, a 속성, t 설명 }], out: { c, any, y, a, t } } */
    const PIN_Y = j => 26 + 14 + j * 24;
    function shell(o) {
        const c = o.col || KC['*'], P = o.ins || [];
        return `<div class="nf-card${o.cls ? ' ' + o.cls : ''}" ${o.at || ''} style="left:${o.x}px;top:${o.y}px;width:${o.w}px;border-color:${c[0]}"><div class="nf-h" ${o.ha || ''} style="background:${c[1]};color:${c[2]}"><b>${o.title}</b>${o.help ? `<button type="button" class="nf-q" data-help="${o.help}" aria-label="그림으로 보기">?</button>` : ''}${o.del ? `<button type="button" class="nf-x" data-del="${o.del}" aria-label="빼기">×</button>` : ''}</div>${o.body || ''}`
            + (o.out ? `<i class="nf-po${o.out.any ? ' any' : ''}" ${o.out.a || ''} style="top:${o.out.y - 8}px;--c:${o.out.any ? '#b8afc2' : o.out.c}" title="${esc(o.out.t || '')}"></i>` : '')
            + P.map((p, j) => `<i class="nf-pi${p.on ? ' on' : ''}${p.any ? ' any' : ''}" ${p.a || ''} style="top:${(p.y == null ? PIN_Y(j) : p.y) - 8}px;--c:${p.any ? '#b8afc2' : p.c}" title="${esc(p.t || '')}"></i>`).join('') + '</div>';
    }
    function card(n, on) {
        const D = defOf(n.t) || { ins: [], ps: [], n: n.t }, k = kindOf(n.id), c = KC[k] || KC['*'], fx = n.id === 'g' || n.id === 'out';
        const ins = D.ins.map((q, j) => { const m = byId(n.i[j]), qt = q[1], sk = m ? kindOf(m.id) : null, ck = qt === '*' ? (sk && sk !== '*' ? sk : null) : qt;
            return { c: ck ? KC[ck][0] : '', on: !!m, any: !ck, y: PY(n, j), a: `data-in="${n.id}:${j}"`, t: `${q[0]} · ${TYN[qt] || ''}${m ? ' ← ' + nm(m) : ''}` }; });
        const hx = v => '#' + (Math.round(+v) >>> 0).toString(16).padStart(6, '0').slice(-6), ps = D.ps.map((q, j) => q[5] === 'color' ? `<label class="nf-pm nf-col"><b>${esc(q[0])}</b><input type="color" data-pc="${n.id}:${j}" value="${hx(n.p[j])}" aria-label="${esc(q[0])} 고르기"></label>` : q[5] ? `<div class="nf-pm"><b>${esc(q[0])}</b>${q[5].map((o, oi) => `<button type="button" data-pm="${n.id}:${j}:${oi}" class="${Math.round(n.p[j]) === oi ? 'on' : ''}" ${CN[o] ? `style="background:${CN[o]}" aria-label="${o}"` : ''}>${CN[o] ? '' : esc(o)}</button>`).join('')}</div>` : `<label class="nf-pm"><b>${esc(q[0])}</b><input type="range" data-pr="${n.id}:${j}" min="${q[2]}" max="${q[3]}" step="${q[4]}" value="${n.p[j]}"></label>`).join('');
        const body = (n.t === 'OUT' ? `<canvas class="nf-out" width="560" height="540" role="img" aria-label="필터를 입힌 결과"></canvas>` : `<canvas data-v="${n.id}" width="104" height="${Math.round(TH * 1.5)}" aria-hidden="true"></canvas>`) + (n.t === 'OUT' ? '' : k !== 'c' && n.id !== 'g' ? `<em class="nf-val" data-val="${n.id}"></em>` : '<em class="nf-val"></em>') + (on ? '' : '<em class="nf-off">아직 결과에 안 이어졌어요</em>') + ps;
        return shell({ cls: (on ? '' : 'off') + (T.sel === n.id ? ' sel' : ''), at: `data-node="${n.id}"`, x: n.x, y: n.y, w: cw(n), col: c, title: esc(nm(n)), ha: `data-mv="${n.id}"`, help: (D.base && !fx) || D.src ? n.t : '', del: fx ? '' : n.id, body, ins,
            out: n.t === 'OUT' ? null : { c: c[0], any: k === '*', y: POY(n), a: `data-out="${n.id}"`, t: `나가는 것 · ${TYN[k] || ''} · 끌어서 이어요` } });
    }
    /* ---- 손 ---- */
    function wire(w) {
        const bd = w.querySelector('.nf-board'), inner = w.querySelector('.nf-in');
        /* 🔍 휠 = 판 크기 (마우스 자리 기준) · 가운데 단추 끌기 = 판 옮기기 (도련 12-22) */
        const zs = w.querySelector('.nf-zs'); T.z = T.z || 1; zs.style.setProperty('--z', T.z);
        const setZ = (z, mx, my) => { const r = bd.getBoundingClientRect(), ox = mx - r.left, oy = my - r.top, cx = (bd.scrollLeft + ox) / T.z, cy = (bd.scrollTop + oy) / T.z; T.z = Math.max(.35, Math.min(2, z)); zs.style.setProperty('--z', T.z); bd.scrollLeft = cx * T.z - ox; bd.scrollTop = cy * T.z - oy; };
        bd.addEventListener('wheel', e => { e.preventDefault(); setZ(T.z * Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
        bd.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
        bd.addEventListener('pointerdown', e => { if (e.button !== 1) return; e.preventDefault(); e.stopPropagation(); const x0 = e.clientX, y0 = e.clientY, sl = bd.scrollLeft, st = bd.scrollTop; bd.classList.add('pan');
            const mv = v => { bd.scrollLeft = sl - (v.clientX - x0); bd.scrollTop = st - (v.clientY - y0); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); bd.classList.remove('pan'); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); }, true);
        const bxy = e => { const r = inner.getBoundingClientRect(), s = r.width / 2400 || 1; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s, e.clientX >= bd.getBoundingClientRect().left && e.clientX <= bd.getBoundingClientRect().right && e.clientY >= bd.getBoundingClientRect().top && e.clientY <= bd.getBoundingClientRect().bottom]; };
        T.mf = () => mf(); const mf = () => { const kf = T.kf || '', q = '', KO = T.ko, all = KO.c && KO.n && KO.v && KO.a, on = !!kf || !all, sec = T.sec || 'b'; w.querySelectorAll('.nf-sec').forEach(x => { x.style.display = x.dataset.s === sec ? '' : 'none'; }); w.querySelectorAll('[data-sec]').forEach(b => b.classList.toggle('on', b.dataset.sec === sec)); w.querySelectorAll('.nf-menu details').forEach(dt => { if (dt._o == null) dt._o = dt.open; let any = false; dt.querySelectorAll('.nf-it').forEach(r => { const rk = r.dataset.k, ok = (!on || (kf ? rk === kf || (kf === 'n' && rk === 'a') : !!KO[rk])) && (!q || (r.dataset.n || '').includes(q)) && !(on && r.classList.contains('off')); r.style.display = ok ? '' : 'none'; if (ok) any = true; }); dt.style.display = any ? '' : 'none'; dt.open = on ? any : dt._o; if (!on) dt._o = null; }); w.querySelectorAll('[data-kf]').forEach(b => b.classList.toggle('on', kf ? b.dataset.kf === kf : !!KO[b.dataset.kf])); };
        w.addEventListener('click', e => { const b = e.target.closest('[data-kf]'), sc = e.target.closest('[data-sec]'); if (b && !T.kf) { const k = b.dataset.kf; if (T.ko[k] && Object.values(T.ko).filter(Boolean).length < 2) { say('하나는 켜 둬요'); return; } T.ko[k] = !T.ko[k]; mf(); } if (sc) { T.sec = sc.dataset.sec; mf(); } });
        w.addEventListener('input', e => { const pc = e.target.dataset.pc; if (pc) { const [id, j] = pc.split(':'), n = byId(id); if (n) { if (!T.held) { snap(); T.held = 1; } n.p[+j] = parseInt(e.target.value.slice(1), 16); } return; } const r = e.target.dataset.pr, a = e.target.dataset.ra; if (a) { T.a = +e.target.value; return; } if (!r) return; const [id, j] = r.split(':'), n = byId(id); if (!n) return; if (!T.held) { snap(); T.held = 1; } n.p[+j] = +e.target.value; });
        w.addEventListener('change', () => { T.held = 0; });
        w.addEventListener('pointerdown', e => {
            const t = e.target; if (t.closest('input,summary')) return;
            if (T.cd && cdPointer(e, t)) return;
            const del0 = t.closest('[data-del]'); if (del0) { e.preventDefault(); del(del0.dataset.del); return; }
            const hp = t.closest('[data-help],[data-info]'); if (hp) { e.preventDefault(); help(hp.dataset.help || ('#' + hp.dataset.info)); return; }
            const pm = t.closest('[data-pm]'); if (pm) { e.preventDefault(); const [id, j, v] = pm.dataset.pm.split(':'), n = byId(id); if (n) { snap(); n.p[+j] = +v; draw(); } return; }
            const ad = t.closest('[data-add]'); if (ad) { const d0 = { t: ad.dataset.add, x0: e.clientX, y0: e.clientY, mv: false, gh: null };
                const mv = v => { if (!d0.mv && Math.hypot(v.clientX - d0.x0, v.clientY - d0.y0) > 6) { d0.mv = true; d0.gh = document.createElement('div'); d0.gh.className = 'nf-ghost'; d0.gh.textContent = ad.textContent; document.body.appendChild(d0.gh); } if (d0.gh) { d0.gh.style.left = v.clientX + 'px'; d0.gh.style.top = v.clientY + 'px'; } };
                const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (d0.gh) d0.gh.remove(); if (!T || v.type === 'pointercancel') return; if (!d0.mv) { put(d0.t); return; } const b = bxy(v); if (b[2]) put(d0.t, b[0] - CW / 2, b[1] - 14); else say('작업 판 위에 놓아 주세요'); };
                addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return; }
            const po = t.closest('[data-out]'), pi = t.closest('[data-in]'); if (po || pi) { e.preventDefault(); wireDrag(e, po, pi, bxy); return; }
            const mvh = t.closest('[data-mv]'); if (mvh) { e.preventDefault(); const n = byId(mvh.dataset.mv); if (!n) return; selOn(n.id); const s = bxy(e), o = [n.x, n.y]; let moved = false; const el0 = () => T.w.querySelector(`.nf-card[data-node="${n.id}"]`);
                const mv = v => { const c = bxy(v); if (!moved) { snap(); moved = true; } n.x = Math.max(0, Math.min(2400 - cw(n), o[0] + c[0] - s[0])); n.y = Math.max(0, Math.min(1560, o[1] + c[1] - s[1])); const el = el0(); if (el) { el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; } if (!T.wq) { T.wq = 1; requestAnimationFrame(() => { if (T) { T.wq = 0; draw(1); } }); } };
                const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); draw(); };
                addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return; }
            const gx = t.closest('[data-guidex]'); if (gx) { e.preventDefault(); T.guide = null; slotBar(); return; }
            const nd = t.closest('[data-node]'); if (nd) { selOn(nd.dataset.node); return; }
            const a = t.closest('[data-a]'); if (a) { e.preventDefault(); act(a.dataset.a); }
        });
        w.addEventListener('keydown', e => { const a = e.target.closest && e.target.closest('[data-a],[data-add],[data-help],[data-info],[data-del],[data-pm]'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); a.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } });
    }
    /* 🔵 선 잇기 = 손으로 (도련 12-22 '자동 빼고 · 동그라미 색을 보고 수동으로') : 나가는 점을 끌어 같은 색 점에 놓기 · 이어진 들어가는 점을 끌면 빼서 다른 데로 · 그냥 누르면 무슨 점인지 */
    function okLink(src, n, j) {
        const N = NF(); if (!src || !n) return '없어요'; if (src === n.id) return '자기 자신에는 못 이어요'; if (N.deps(T.g, src).has(n.id)) return '돌고 도는 연결은 안 돼요 (뒤 카드를 앞에 넣을 수 없어요)';
        let sk = kindOf(src); if (sk === '*') sk = 'n'; const want = defOf(n.t).ins[j][1];
        if (want !== '*') return sk === want ? '' : `${CNM[sk]} → ${CNM[want]} 동그라미에는 못 이어요 · 같은 색끼리 이어요`;
        const other = defOf(n.t).ins.map((q, k) => q[1] === '*' && k !== j && n.i[k] ? kindOf(n.i[k]) : null).filter(x => x && x !== '*');
        if ((sk === 'c' && other.includes('v')) || (sk === 'v' && other.includes('c'))) return '🔴 vec4 그림과 🟢 vec2 위치는 한 카드에 섞을 수 없어요 (숫자 개수가 달라요) · 🟣 float 숫자는 어디든 섞여요';
        return '';
    }
    function wireDrag(e, po, pi, bxy) {
        let src = po ? po.dataset.out : null, from = null; const sx = e.clientX, sy = e.clientY;
        if (pi) { const [id, j] = pi.dataset.in.split(':'), n = byId(id); from = [n, +j]; src = n.i[+j]; }
        let moved = false; const start = () => { moved = true; if (from && src) { snap(); from[0].i[from[1]] = null; } if (!src) return; const s0 = byId(src), k = kindOf(src);
            T.dw = { src, a: [s0.x + cw(s0) + 2, s0.y + POY(s0)], b: [s0.x + cw(s0) + 2, s0.y + POY(s0)], c: (KC[k === '*' ? 'n' : k] || KC.n)[0] }; draw();
            T.w.querySelectorAll('[data-in]').forEach(p => { const [id, j] = p.dataset.in.split(':'); p.classList.add(okLink(src, byId(id), +j) ? 'no' : 'ok'); }); };
        const mv = v => { if (!moved && Math.hypot(v.clientX - sx, v.clientY - sy) > 5) start(); if (!T.dw) return; const b = bxy(v); T.dw.b = [b[0], b[1]]; draw(1); };
        const up = v => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
            if (!moved) { if (pi) { const [id, j] = pi.dataset.in.split(':'), n = byId(id), q = defOf(n.t).ins[+j], m = byId(n.i[+j]); say(`${q[0]} 칸 · ${TYN[q[1]]}${m ? ' · 지금 ← ' + nm(m) + ' (끌면 빼요)' : ' · 비었어요 · 같은 색 나가는 점을 끌어 여기에 놓아요'}`); } else if (po) { say(`${nm(byId(src))} 에서 나가는 것 · ${TYN[kindOf(src)] || ''} · 끌어서 같은 색 동그라미에 놓아요`); } return; }
            const t = document.elementFromPoint(v.clientX, v.clientY), tp = t && t.closest('[data-in]'); T.dw = null;
            if (src && tp) { const [id, j] = tp.dataset.in.split(':'), n = byId(id), why = okLink(src, n, +j); if (why) say('🙅 ' + why); else { if (!from) snap(); n.i[+j] = src; flash([n.id + ':' + j]); say(`✔ ${nm(byId(src))} → ${nm(n)} 에 이었어요`); } }
            else if (from && src) say('선을 뺐어요');
            if (T.guide) slotBar(); draw(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }
    async function act(a) {
        const h = H();
        if (a === 'x') { close(); return; }
        if (a === 'undo') { const s = T.hist.pop(); if (s) { if (T.cd) T.cd.L = JSON.parse(s); else T.g = JSON.parse(s); say('되돌렸어요'); draw(); } return; }
        if (a === 'clear' && T.cd) { snap(); T.cd.L = []; say('처음부터예요'); draw(); return; }
        if (a === 'clear') { snap(); T.g = NF().blank(); T.seq = 1; home(); say('빈 판이에요'); draw(); return; }
        if (a === 'apply') { const env = envOf(); if (!env) { say('이 연결은 아직 그릴 수 없어요'); return; } h.apply(env); close(); return; }
        if (a === 'save') {
            const env = envOf(); if (!env) { say('이 연결은 아직 그릴 수 없어요'); return; } const nm0 = await nameAsk((T.nm || '').trim() || ('내 필터 ' + new Date().toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }))); if (!nm0) return;
            say('💾 저장하는 중…'); try { const c = T.w.querySelector('.nf-out'), th = window.collThumb ? await collThumb(c.toDataURL('image/webp', .85), 160) : ''; T.id = await NodeStore.save(T.id, { v: 1, nm: nm0, g: NF().clean(T.g) }, th); T.nm = nm0; say('💾 내 필터에 저장했어요 (도안 폴더)'); h.saved && h.saved(); } catch (e) { console.warn('🧩 저장', e); say('저장하지 못했어요 · 인터넷 연결을 확인해 주세요'); }
        }
    }
    /* 💾 저장할 때 이름 묻기 (도련 12-22 '이름 칸이 검색 같아 · 저장 누르면 그때 이름') : 고치던 필터 = 그 이름이 미리 */
    function nameAsk(v) {
        return new Promise(res => { const m = document.createElement('div'); m.className = 'nf-ask'; m.innerHTML = `<div class="nf-askb"><b>💾 필터 이름을 써 주세요</b><input maxlength="20" value="${esc(v)}"><span><button type="button" data-k="no">취소</button><button type="button" data-k="ok" class="on">저장</button></span></div>`; T.w.appendChild(m);
            const ip = m.querySelector('input'), end = r => { m.remove(); res(r); }, ok = () => { const t = ip.value.trim(); if (!t) { ip.focus(); return; } end(t); };
            ip.focus(); ip.select(); ip.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ok(); if (e.key === 'Escape') end(null); });
            m.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); b.dataset.k === 'ok' ? ok() : end(null); } else if (e.target === m) end(null); }); });
    }
    function envOf() { const N = NF(), g = N.clean(T.g); g.nm = T.nm || ''; const k = N.reg(g); if (!k) return null; return Object.assign({}, EnvFx.DEF, { k, g, a: T.a, mv: true, nm: T.nm || '', fid: T.id || '' }); }
    /* ---- 그리기 고리 (결과 · 작은 그림 · ? 창) ---- */
    const FPS = 15;
    /* ⚡ 그리기 아끼기 (도련 12-22 'CPU 가 올라가는 느낌') : ① 움직이는 게 있을 때만 다시 (멈춘 카드 = 바뀔 때 한 번) ② 보이는 카드만 ③ 작은 그림은 큰 판 하나 (따로 WebGL) 에 모아 그리고 옮겨 담기 ④ 1분 안 만지면 쉬어요 */
    const AT = { g: null, S: 1024, C: 128 };
    function atlas() { if (AT.g === false) return null; if (!AT.g) { try { const c = document.createElement('canvas'); c.width = c.height = AT.S; AT.g = EnvFx.make(c) || false; } catch (e) { AT.g = false; } } return AT.g || null; }
    /* ⌫ 고른 카드 = Delete · Backspace 로 빼기 (도련 12-23) · 글 칸에 쓰는 중이면 안 해요 */
    const selOn = id => { T.sel = id; if (T.w) T.w.querySelectorAll('.nf-board [data-node]').forEach(c => c.classList.toggle('sel', c.dataset.node === id)); };
    addEventListener('keydown', e => { if (!T.w || !T.w.isConnected || !T.sel || (e.key !== 'Delete' && e.key !== 'Backspace')) return; const el = e.target; if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return; if (document.querySelector('#nfHelp, .nf-ask')) return; e.preventDefault(); e.stopPropagation(); del(T.sel); }, true);
    let ACT = performance.now(); ['pointerdown', 'pointermove', 'keydown', 'wheel', 'input'].forEach(k => addEventListener(k, () => { ACT = performance.now(); }, { capture: true, passive: true }));
    const idle = () => performance.now() - ACT > 60000;
    const viewOf = (box) => { const S = Math.max(box.h, box.w || box.h) * 1.18; return [box.x - S / 2, box.y - box.h / 2 - S / 2, S, S]; };
    function frame(src, key, g, W, Hh, t, a, at0, gg) {
        const h = H(), box = h.box(T ? T.L : h.layer()); if (!box) return null; const wh = h.wh();
        return EnvFx.run(src, { k: key, g, a: a == null ? 100 : a, b: 0, mv: true, t, tr: [0, 0, wh[0], wh[1]], vr: viewOf(box), W, H: Hh, box, same: true, page: null, q: 2, at0 }, gg);
    }
    const seen = (c, box) => { const r = c.getBoundingClientRect(); return (r.width > 0 || r.height > 0) && r.bottom > box.top && r.top < box.bottom && r.right > box.left && r.left < box.right; };
    /* jobs = [{ c 캔버스, key, g 그래프, st 지문 }] → 다시 그릴 것만 큰 판에 모아 한 번에 */
    function batch(jobs, src, t, area) {
        const A = atlas(), n = Math.floor(AT.S / AT.C), todo = [];
        jobs.forEach(j => { if (!j.key) return; const K = EnvFx.kind(j.key), mv = !!(K && K.mv); if (!mv && j.c._st === j.st) return; if (area && !seen(j.c, area)) return; todo.push(j); });
        todo.slice(0, n * n).forEach((j, i) => { const W = Math.min(AT.C, j.c.width), Hh = Math.min(AT.C, j.c.height), at0 = [(i % n) * AT.C, Math.floor(i / n) * AT.C]; let r = null;
            if (A) r = frame(src, j.key, j.g, W, Hh, t, null, at0, A); else r = frame(src, j.key, j.g, j.c.width, j.c.height, t);
            const x = j.c.getContext('2d'); x.clearRect(0, 0, j.c.width, j.c.height); if (r) { if (A) x.drawImage(A.cv, at0[0], AT.S - at0[1] - Hh, W, Hh, 0, 0, j.c.width, j.c.height); else x.drawImage(r, 0, 0, j.c.width, j.c.height); j.c._st = j.st; } });
    }
    /* 🔢 숫자도 같이 (도련 12-22 '그림만 있으니 헷갈려 · 그림 밑에 숫자 변화도') : 그 카드 값을 그림 가운데 한 점에서 GPU 로 셈 → 한 줄 띠로 한 번에 읽어요 */
    const fmt = (x, kk) => { if (!isFinite(x)) return ''; const r = Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2); return kk === 'k' || kk === 'a' ? `${r} (${Math.round(((x * 180 / Math.PI) % 360 + 360) % 360)}°)` : r.replace(/^-0\.00$/, '0.00'); };
    function probe(list, src, t) {
        const A = atlas(); if (!A || !list.length) return; const N = NF(), todo = [];
        list.forEach(p => { const K = EnvFx.kind(p.key0), mv = !!(K && K.mv); if (!mv && p.el._st === p.st) return; todo.push(p); });
        const R = []; let x = 0; todo.slice(0, 40).forEach(p => { const cs = p.v ? [0, 1] : [0]; const ks = cs.map(c => N.reg(p.g, { id: p.id, k: 'p' + c })); if (ks.some(k => !k)) return; ks.forEach((k, ci) => { frame(src, k, p.g, 1, 1, t, null, [x + ci, AT.S - 1], A); }); R.push([p, x, cs.length]); x += cs.length; });
        if (!x) return; const gl = A.gl, buf = new Uint8Array(x * 4); gl.readPixels(0, AT.S - 1, x, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        const dec = i => (buf[i * 4] * 65536 + buf[i * 4 + 1] * 256 + buf[i * 4 + 2]) / 16777215 * 512 - 256;
        R.forEach(([p, x0, n]) => { const a = dec(x0); p.el.textContent = n === 2 ? `(${fmt(a)}, ${fmt(dec(x0 + 1))})` : (p.lab || '') + fmt(a, p.kk); p.el._st = p.st; });
    }
    function loop() {
        if (!T) return; T.raf = requestAnimationFrame(loop); const now = performance.now(); if (now - (T.last || 0) < 1000 / FPS) return; T.last = now;
        const h = H(); if (!h || !h.on()) { close(); return; } if (idle() || document.hidden) return; const N = NF(), t = (now / 1000) % 1, src = h.img(T.L), ver = JSON.stringify(T.g.n.map(n => [n.i, n.p]));
        const k = N.reg(T.g), oc = T.w.querySelector('.nf-out'); if (!k && N.err && T.errSaid !== N.err) { T.errSaid = N.err; say('🙅 ' + N.err + ' · 반복이나 카드를 줄여 주세요'); } if (k) T.errSaid = ''; const rk = k; if (k && oc) { const K = EnvFx.kind(rk), st = ver + T.a; if ((K && K.mv) || oc._st !== st) { const r = frame(src, rk, T.g, 290, 280, t, 100); const x = oc.getContext('2d'); x.clearRect(0, 0, oc.width, oc.height); if (r) { x.drawImage(r, 0, 0, oc.width, oc.height); oc._st = st; } } }
        const vk = (g, id, big) => { const nd0 = g.n.find(x => x.id === id), dd0 = nd0 && defOf(nd0.t); if (dd0 && dd0.mask) return 'm'; const kk = N.kindOf(g, id), k2 = kk === '*' ? 'n' : kk; if (k2 === 'n' || k2 === 'm') { if (N.uni(g, id)) return N.angOf(g, id) ? 'k' : k2 === 'm' ? 'm' : 'u'; if (k2 === 'n') return big ? 'n' : 'nc'; } if (k2 === 'v' && N.dirOf(g.n, id)) return 'd'; if (k2 === 'v' && N.offOf(g.n, id)) return 'o'; return k2; };
        const bd = T.w.querySelector('.nf-board').getBoundingClientRect();
        batch([...T.w.querySelectorAll('canvas[data-v]')].map(c => { const id = c.dataset.v, kk = id === 'out' ? 'c' : vk(T.g, id); return { c, g: T.g, key: N.reg(T.g, { id, k: kk }), st: ver + kk }; }), src, t, bd);
        probe([...T.w.querySelectorAll('[data-val]')].filter(e => seen(e, bd)).map(e => { const id = e.dataset.val, kk = vk(T.g, id), kd = N.kindOf(T.g, id); return { el: e, g: T.g, id, kk, v: kd === 'v', lab: N.uni(T.g, id) ? '' : '가운데 ', key0: N.reg(T.g, { id, k: kk }), st: ver }; }), src, t);
        const hp = document.getElementById('nfHelp'), top = T.help[T.help.length - 1];
        if (hp && top && top.g) probe([...hp.querySelectorAll('[data-pval]')].filter(e => seen(e, hp.getBoundingClientRect())).map(e => { const id = e.dataset.pval, kk = e.dataset.k; return { el: e, g: top.g, id, kk, v: kk === 'v' || kk === 'd' || kk === 'o', lab: kk === 'u' || kk === 'k' ? '' : '가운데 ', key0: N.reg(top.g, { id, k: kk }), st: top.k + kk }; }), src, t);
        if (hp && top && top.g) batch([...hp.querySelectorAll('canvas[data-pv]')].map(c => ({ c, g: top.g, key: N.reg(top.g, { id: c.dataset.pv, k: c.dataset.k }), st: top.k + c.dataset.k })), src, t, hp.getBoundingClientRect());
    }
    /* ---- ? 그림 창 (보기만 · 부품 = 안쪽 노드 · 안쪽 부품을 누르면 더 안으로) ---- */
    function demoG(k) {
        const N = NF(), D = defOf(k), n = [{ id: 'g', t: 'GOM', i: [], p: [] }], x = { id: 'x', t: k, i: [], p: D.ps.map(q => q[1]) };
        D.ins.forEach((q, j) => { const s = (D.demo && D.demo[j]) || q[3] || ''; if (!s) { x.i.push(null); return; } const r = N.parse(s); r.n.forEach(m => n.push({ id: 'd' + j + m.id, t: m.t, i: m.i.map(z => z && ('d' + j + z)), p: m.p.slice() })); x.i.push('d' + j + r.out); });
        if (k === 'GET') { n.push({ id: 'nm', t: 'NAME', i: ['nmc'], p: [0] }, { id: 'nmc', t: 'clock', i: [], p: [1] }); }
        n.push(x, { id: 'out', t: 'OUT', i: ['x'], p: [] }); return { n, lit: true };
    }
    /* 🍬 이렇게 써요 (도련 12-22 '부품 1개만 봐서는 뭐에 써야하는지 감이 안와') : 그 카드 + 한두 장 → 종이 결과 · 판에는 직접 하나씩 (따라 하기 = 차례 안내만) */
    const EXT = {
        n: [['위치에 더해 그림 가져오기', '값이 클수록 곰이 옆으로 더 밀려요', 'TEX(img(),uv()-vec2(XX()*.15,0.))'], ['색 입히기에 넣으면', '값이 큰 곳일수록 진하게 물들어요', 'tint(img(),XX())']],
        b: [['범위를 자르고 위치에 더하기', '너무 커지는 값은 0 ~ 1 로 잘라서 밀어요 (범위 자르기)', 'TEX(img(),uv()-vec2(clamp(XX())*.15,0.))'], ['범위를 자르고 색 입히기에', '0 ~ 1 로 잘라서 그만큼 물들여요', 'tint(img(),clamp(XX()))']],
        a: [['왕복으로 바꿔 위치에 더하기', '바늘이 돌면 곰이 왔다 갔다 해요', 'TEX(img(),uv()-vec2(sin(XX())*.1,0.))'], ['왕복으로 바꿔 색 입히기에', '바늘이 돌면 색이 진해졌다 옅어져요', 'tint(img(),sin(XX())*.5+.5)']],
        m: [['색 입히기 · 어디에', '노란 곳만 물들어요', 'tint(img(),1,XX())'], ['지우기 · 어디에', '노란 곳이 비어요', 'erase(img(),XX())']],
        v: [['그림 가져오기 · 위치에', '이 위치에서 곰을 가져와요', 'TEX(img(),XX())']],
        d: [['위치에 더해서 그림 가져오기', '이 방향으로 곰이 휘어요', 'TEX(img(),uv()+XX()*.05)']],
        c: [['원형 마스크로 합치기', '동그라미 안만 바뀌어요', 'bmask(img(),XX(),mc())'], ['그라데이션 마스크로 합치기', '위는 원래 곰 · 아래로 갈수록 바뀐 곰', 'bmask(img(),XX(),mg())']]
    };
    const DIRK = ['NORM', 'REFL', 'REFR', 'raydir', 'nup', 'nside', 'nbulge'];
    function exAdd(k, g) {
        const N = NF(), D = defOf(k); if (!D || ['GOM', 'GET', 'NAME', 'IN', 'OUT', 'PAR'].includes(k)) return [];
        let kd; try { kd = N.kindOf(demoG(k), 'x'); } catch (e) { return []; } if (kd === '*') kd = 'n';
        const L = kd === 'n' && (D.ang || k === 'TIME') ? EXT.a : kd === 'n' && ['RAD', 'DEG', 'EXP', 'EXP2', 'SINH', 'COSH', 'TAN'].includes(k) ? EXT.b : kd === 'v' && DIRK.includes(k) ? EXT.d : EXT[kd] || []; const R = [];
        L.forEach((q, i) => { let r; try { r = N.parse(q[2].replace('XX', k)); } catch (e) { return; } const pre = 'e' + i + '_', ids = [], steps = [], sid = [], vals = [];
            r.n.forEach(m => { const d = defOf(m.t), x = { id: pre + m.id, t: m.t, i: m.i.map(z => z && pre + z), p: m.p.length ? m.p.slice() : d ? d.ps.map(z => z[1]) : [] };
                if (m.t === k && !m.i.length) { x.i = []; const dm = []; D.ins.forEach((z, j) => { const s = (D.demo && D.demo[j]) || z[3] || ''; if (!s) { x.i.push(null); return; } const r2 = N.parse(s); r2.n.forEach(m2 => { const d2 = defOf(m2.t); if (!['GOM', 'NUM', 'UV'].includes(m2.t) && dm.length < 9) dm.push([pre + 'd' + j + m2.id, m2.t]); g.n.push({ id: pre + 'd' + j + m2.id, t: m2.t, i: m2.i.map(z2 => z2 && pre + 'd' + j + z2), p: m2.p.length ? m2.p.slice() : d2 ? d2.ps.map(z2 => z2[1]) : [] }); }); x.i.push(pre + 'd' + j + r2.out); }); if (dm.length <= 3) dm.forEach(z => { ids.push(z[0]); sid.push(z[0]); steps.push(z[1]); vals.push(null); }); }
                g.n.push(x); if (m.t !== 'GOM' && m.t !== 'NUM') ids.push(x.id); if (m.t !== 'GOM') { sid.push(x.id); steps.push(m.t); vals.push(m.t === 'NUM' ? x.p[0] : null); } });
            const idx = id2 => { const k2 = sid.indexOf(id2); if (k2 >= 0) return k2; const nn = g.n.find(z => z.id === id2); return nn && nn.t === 'GOM' ? 'g' : null; }, L = [];
            sid.forEach((id2, bi) => { const nn = g.n.find(z => z.id === id2), dd = defOf(nn.t); nn.i.forEach((src, j) => { const ai = src ? idx(src) : null; if (ai != null) L.push({ a: ai, b: bi, j, n: dd.ins[j][0] }); }); });
            L.push({ a: sid.indexOf(pre + r.out), b: 'out', j: 0, n: '그림' });
            R.push({ t: q[0], d: q[1], ids, last: pre + r.out, steps, vals, links: L }); });
        return R;
    }
    function inKind(D, P, id, seen) {                                          // 부품 안쪽 노드의 점 모양
        const n = P.n.find(z => z.id === id); if (!n) return 'n'; if (n.t === 'IN') return (D.ins[n.p[0]] || [0, 'n'])[1]; if (n.t === 'PAR' || n.t === 'NUM') return 'n';
        const d = defOf(n.t); if (!d) return 'n'; if (d.out !== '*') return d.out; seen = seen || new Set(); if (seen.has(id)) return 'n'; seen.add(id);
        const j = d.pic != null ? d.pic : d.fo ? 1 : d.ins.findIndex(q => q[1] === '*'), s = j >= 0 ? n.i[j] : null; const r = s ? inKind(D, P, s, seen) : 'n'; return r === '*' ? 'n' : r;
    }
    function help(k) {
        if (!T) return; T.help = [{ k }]; helpDraw();
    }
    /* 🖐 직접 만져 보기 (도련 12-22 시안 작업_1222_필터제작툴시안/1222_2130_기본함수직접 · '기본함수만 제대로 이해가 가도') : 손잡이 하나 → ① 그래프 ② 내 그림 (옆 밀기) ③ 종이 전체 (칸마다 가로 위치) · 🎯 도전
       - TRY[k] = [f, 넣는 값 범위 x0 x1, 그래프 높이 y0 y1, 비유 (없으면 설명 그대로), 도전 (ok · 글 · 다 했을 때)] · 두 칸 함수 = 두 번째 값을 정해 두고 (글에 적어요) */
    const PI = Math.PI, SMS = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
    const TRY = {
        SIN: [Math.sin, -6.3, 6.3, -1.3, 1.3, '그네처럼 −1 ↔ 1 을 왔다 갔다 해요. 넣는 값이 커질수록 계속 되풀이돼요.', [(x, y) => y > .98, '손잡이를 끌어서 그림을 <b>맨 오른쪽</b>(나온 값 1)에 보내 보세요. 그다음 ▶ 시간에 맡기기 — 그림이 왔다 갔다 해요!', '🎉 맞아요! 사인은 1 보다 커지지 않아요. 그래서 그림이 끝없이 가지 않고 돌아와요.']],
        COS: [Math.cos, -6.3, 6.3, -1.3, 1.3, '사인과 똑같이 왔다 갔다 하는데, 한 박자 먼저 (0 에서 1 로 시작해요).'],
        TAN: [Math.tan, -1.45, 1.45, -4, 4, '가운데는 천천히, 끝으로 갈수록 확 치솟아요.'],
        ASIN: [Math.asin, -1, 1, -1.7, 1.7, '사인을 거꾸로 — 나온 값 (−1 ~ 1) 을 넣으면 원래 각도를 찾아 줘요.'], ACOS: [Math.acos, -1, 1, -.2, 3.3, '코사인을 거꾸로 — 1 이면 0, −1 이면 3.14 (반 바퀴).'],
        ATAN: [Math.atan, -6, 6, -1.7, 1.7, '아무리 커져도 1.57 (¼ 바퀴) 를 못 넘어요. 방향 (각도) 을 셀 때 써요.'],
        SINH: [Math.sinh, -2.2, 2.2, -4.5, 4.5, ''], COSH: [Math.cosh, -2.2, 2.2, -.3, 4.5, '가운데가 낮은 그릇 모양 (늘어진 줄 모양).'], TANH: [Math.tanh, -3, 3, -1.3, 1.3, '−1 과 1 사이로 부드럽게 눌러 담아요.'],
        RAD: [x => x * PI / 180, -360, 360, -7, 7, '도 (360° = 한 바퀴) → 라디안 (6.28 = 한 바퀴).'], DEG: [x => x * 180 / PI, -6.3, 6.3, -400, 400, '라디안 → 도.'],
        FRACT: [x => x - Math.floor(x), -.2, 3.2, -.3, 1.3, '소수점 뒤만 남겨요. 2.3 → 0.3 · 0 에서 1 까지 오르다 뚝 떨어지고 다시 올라가요 (톱니).', [(x, y) => x > 1.95 && y < .08, '넣은 값이 <b>2 보다 큰데</b> 나온 값은 <b>0 에 가까운</b> 곳을 찾아보세요.', '🎉 맞아요! 2.0 은 소수 부분이 0 이에요. 그래서 줄무늬 · 반복 무늬가 다 톱니로 만들어져요.']],
        MOD: [x => ((x % 1.2) + 1.2) % 1.2, -.3, 3.7, -.3, 1.5, '나머지 — 여기선 1.2 로 나눈 나머지. 톱니처럼 0 ~ 1.2 를 되풀이해요.'],
        FLOOR: [Math.floor, -.3, 3.7, -.6, 3.6, '아래 계단으로 내려요. 2.7 → 2.'], CEIL: [Math.ceil, -.7, 3.3, -.6, 3.6, '위 계단으로 올려요. 2.1 → 3.'], ROUND: [Math.round, -.4, 3.4, -.6, 3.6, '가까운 정수로. 2.5 부터 3.'], TRUNC: [Math.trunc, -2.9, 2.9, -2.6, 2.6, '소수점을 그냥 잘라요 (0 쪽으로).'],
        STEP: [x => x < 0 ? 0 : 1, -1, 1, -.3, 1.3, '스위치 — 기준 (여기선 0) 보다 작으면 0, 넘으면 1. 딱 끊겨요.'], SSTEP: [x => SMS((x + .6) / 1.2), -1, 1, -.3, 1.3, '부드러운 스위치 — −0.6 ~ 0.6 사이에서 0 → 1 로 스르륵.'],
        ABS: [Math.abs, -1.2, 1.2, -.4, 1.3, '종이를 가운데서 접듯이, − 쪽이 + 쪽으로 접혀 올라와요. −0.7 도 0.7 이 돼요.', [(x, y) => x < -.9 && y > .9, '<b>− 쪽</b>(왼쪽)으로 손잡이를 끌었는데도 그림을 <b>오른쪽 끝</b>으로 보내 보세요.', '🎉 맞아요! − 를 넣어도 + 가 나와요. 그래서 그림은 늘 오른쪽으로만 가요. 종이 전체가 V 자가 된 것도 봐요.']],
        SIGN: [Math.sign, -1, 1, -1.3, 1.3, '− 면 −1, + 면 1, 0 이면 0. 방향만 남겨요.'],
        MIN: [x => Math.min(x, .3), -1, 1, -1.1, 1.1, '작은 쪽 — 여기선 0.3 과 비교. 0.3 위로는 못 올라가요 (천장).'], MAX: [x => Math.max(x, -.3), -1, 1, -1.1, 1.1, '큰 쪽 — 여기선 −0.3 과 비교. −0.3 아래로는 못 내려가요 (바닥).'],
        CLAMP: [x => Math.max(-.5, Math.min(.5, x)), -1, 1, -1, 1, '범위 자르기 — 여기선 −0.5 ~ 0.5 밖은 잘라요.'],
        POW: [x => Math.pow(Math.max(0, x), 2.5), 0, 1.2, -.1, 1.7, '거듭제곱 — 여기선 2.5 제곱. 처음엔 천천히, 나중에 빨리 (부드럽게 휘어요).'], SQRT: [x => Math.sqrt(Math.max(0, x)), 0, 2, -.1, 1.6, '제곱근 — 처음엔 빨리, 나중엔 천천히.'],
        ISQRT: [x => 1 / Math.sqrt(Math.max(.01, x)), .05, 2, -.2, 4.5, '1 ÷ 제곱근 — 0 에 가까울수록 확 커져요.'],
        EXP: [Math.exp, -2, 1.6, -.4, 5, '확 커지기 — 1 늘 때마다 2.7 배.'], EXP2: [x => Math.pow(2, x), -2, 2.2, -.4, 5, '1 늘 때마다 2 배.'], LOG: [x => Math.log(Math.max(.01, x)), .05, 5, -3, 1.9, '천천히 — 확 커지기의 거꾸로. 커질수록 느리게 올라요.'], LOG2: [x => Math.log2(Math.max(.01, x)), .05, 5, -4.3, 2.6, '2 를 몇 번 곱하면 되는지.']
    };
    function tryHtml(k, D) { const q = TRY[k]; if (!q) return ''; return `<div class="nf-try"><p class="nf-try-h">🖐 직접 만져 보기</p><p class="nf-try-like">${esc(q[5] || D.d)}</p><div class="nf-try-g"><div class="nf-try-b"><b>① 손잡이를 끌어 보세요 <em>초록 = 넣는 값 · 보라 = 나오는 값</em></b><canvas data-try="g" width="620" height="340"></canvas><div class="nf-try-n"><span class="in"><small>넣은 값</small><strong data-try="vi">0</strong></span><i>→</i><span class="out"><small>나온 값</small><strong data-try="vo">0</strong></span></div><button type="button" class="nf-try-p" data-try="p">▶ 시간에 맡기기</button></div><div class="nf-try-c"><div class="nf-try-b"><b>② 내 그림으로 보기 <em>나온 값만큼 옆으로 밀어요 (옆 밀기)</em></b><canvas data-try="b" width="520" height="210"></canvas></div><div class="nf-try-b"><b>③ 종이 전체로 보기 <em>셰이더는 모든 칸에서 동시에 같은 계산을 해요 · 칸마다 가로 위치를 넣으면</em></b><canvas data-try="w" width="520" height="120"></canvas><div class="nf-try-l"><span>왼쪽 = ${q[1]}</span><span>오른쪽 = ${q[2]}</span></div></div></div></div>${q[6] ? '<div class="nf-try-goal" data-try="goal"><b>🎯 도전</b><span></span></div>' : ''}</div>`; }
    function tryMount(w, k) {
        const q = TRY[k], el = n => w.querySelector(`[data-try="${n}"]`); if (!q || !el('g')) return; const [f, x0, x1, y0, y1] = q; let X = x0 + (x1 - x0) * .62, play = false, last = performance.now(), done = false;
        const cG = el('g'), gG = cG.getContext('2d'), cB = el('b'), gB = cB.getContext('2d'), cW = el('w'), gW = cW.getContext('2d'), fx = v => !isFinite(v) ? '∞' : (Math.abs(v) < .005 ? 0 : v).toFixed(Math.abs(v) >= 100 ? 0 : 2);
        const h = H(), src = h && T && T.L ? h.img(T.L) : null, box = h && T && T.L ? h.box(T.L) : null;
        function graph() { const W = cG.width, Hh = cG.height, P0 = 34, X2 = x => P0 + (x - x0) / (x1 - x0) * (W - 2 * P0), Y2 = y => Hh - P0 - (Math.max(y0 - 1, Math.min(y1 + 1, y)) - y0) / (y1 - y0) * (Hh - 2 * P0), y = f(X);
            gG.clearRect(0, 0, W, Hh); gG.strokeStyle = '#d9c6d0'; gG.lineWidth = 2; if (y0 < 0 && y1 > 0) { gG.beginPath(); gG.moveTo(P0 / 2, Y2(0)); gG.lineTo(W - P0 / 2, Y2(0)); gG.stroke(); } if (x0 < 0 && x1 > 0) { gG.beginPath(); gG.moveTo(X2(0), P0 / 2); gG.lineTo(X2(0), Hh - P0 / 2); gG.stroke(); }
            gG.fillStyle = '#b9a4ae'; gG.font = '12px sans-serif'; gG.fillText(x0, P0 - 6, Hh - 8); gG.textAlign = 'right'; gG.fillText(x1, W - P0 + 6, Hh - 8); gG.textAlign = 'start';
            gG.save(); gG.beginPath(); gG.rect(0, 8, W, Hh - 16); gG.clip(); gG.strokeStyle = '#5a43a8'; gG.lineWidth = 4; gG.lineCap = 'round'; gG.beginPath(); let on = false, py = null;
            for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400, v = f(x); if (!isFinite(v) || (py != null && Math.abs(v - py) > (y1 - y0) * .35)) on = false; if (isFinite(v)) { if (on) gG.lineTo(X2(x), Y2(v)); else gG.moveTo(X2(x), Y2(v)); on = true; } py = v; } gG.stroke(); gG.restore();
            const by = y0 < 0 && y1 > 0 ? Y2(0) : Hh - P0; gG.setLineDash([6, 6]); gG.lineWidth = 2; gG.strokeStyle = '#7fbfb6'; gG.beginPath(); gG.moveTo(X2(X), by); gG.lineTo(X2(X), Y2(y)); gG.stroke(); gG.strokeStyle = '#a996d8'; gG.beginPath(); gG.moveTo(X2(X), Y2(y)); gG.lineTo(P0, Y2(y)); gG.stroke(); gG.setLineDash([]);
            gG.fillStyle = '#5a43a8'; gG.beginPath(); gG.arc(X2(X), Y2(y), 9, 0, 7); gG.fill(); gG.fillStyle = '#167a72'; gG.beginPath(); gG.arc(X2(X), by, 13, 0, 7); gG.fill(); gG.fillStyle = '#fff'; gG.font = 'bold 13px sans-serif'; gG.textAlign = 'center'; gG.fillText('↔', X2(X), by + 5); gG.textAlign = 'start';
            cG._inv = px => x0 + (px - P0) / (W - 2 * P0) * (x1 - x0); el('vi').textContent = fx(X); el('vo').textContent = fx(y); }
        function pic() { const W = cB.width, Hh = cB.height, y = Math.max(-1.4, Math.min(1.4, f(X))), st = W * .3; gB.clearRect(0, 0, W, Hh); gB.fillStyle = '#fff8f2'; gB.fillRect(0, 0, W, Hh);
            gB.strokeStyle = '#efdfe6'; gB.setLineDash([5, 6]); gB.beginPath(); gB.moveTo(W / 2, 8); gB.lineTo(W / 2, Hh - 8); gB.stroke(); gB.setLineDash([]); gB.fillStyle = '#b9a4ae'; gB.font = '12px sans-serif'; gB.textAlign = 'center'; [[-1, '−1'], [0, '0'], [1, '1']].forEach(([v, t]) => gB.fillText(t, W / 2 + v * st, Hh - 5));
            const draw = (cx, a) => { gB.globalAlpha = a; if (src && box) { const s = Math.min(150 / box.h, 150 / Math.max(1, box.w)), sw = box.w * s, sh = box.h * s; gB.drawImage(src, box.x - box.w / 2, box.y - box.h, box.w, box.h, cx - sw / 2, Hh / 2 - sh / 2 + 14, sw, sh); } else { gB.fillStyle = '#f6c4d4'; gB.beginPath(); gB.arc(cx, Hh / 2, 40, 0, 7); gB.fill(); } gB.globalAlpha = 1; };
            draw(W / 2, .2); draw(W / 2 + y * st, 1); if (Math.abs(y) > .03) { const x2 = W / 2 + y * st; gB.strokeStyle = '#b02c62'; gB.lineWidth = 3; gB.lineCap = 'round'; gB.beginPath(); gB.moveTo(W / 2, 26); gB.lineTo(x2, 26); gB.lineTo(x2 - Math.sign(y) * 7, 21); gB.moveTo(x2, 26); gB.lineTo(x2 - Math.sign(y) * 7, 31); gB.stroke(); }
            gB.fillStyle = '#b02c62'; gB.font = 'bold 13px sans-serif'; gB.fillText('나온 값 ' + fx(f(X)) + ' 만큼', W / 2 + y * st, 15); gB.textAlign = 'start'; }
        function paper() { const W = cW.width, Hh = cW.height, im = gW.createImageData(W, Hh), r = Math.max(Math.abs(y0), Math.abs(y1), 1);
            for (let i = 0; i < W; i++) { const v = f(x0 + (x1 - x0) * i / (W - 1)), t = Math.max(-1, Math.min(1, (isFinite(v) ? v : 0) / (r > 1.6 ? r : 1))), c = t >= 0 ? [255 - 165 * t, 255 - 188 * t, 255 - 87 * t] : [255 + 120 * t, 255 + 60 * t, 255 + 10 * t];
                for (let j = 0; j < Hh; j++) { const o = (j * W + i) * 4; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; } }
            gW.putImageData(im, 0, 0); const px = (X - x0) / (x1 - x0) * (W - 1); gW.strokeStyle = '#167a72'; gW.lineWidth = 3; gW.beginPath(); gW.moveTo(px, 0); gW.lineTo(px, Hh); gW.stroke(); }
        function goal() { const g = el('goal'); if (!g) return; if (q[6][0](X, f(X))) done = true; g.classList.toggle('ok', done); g.querySelector('span').innerHTML = done ? q[6][2] : q[6][1]; }
        const draw = () => { graph(); pic(); paper(); goal(); };
        [cG, cW].forEach(c => c.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (er) { /* 그대로 */ } play = false; el('p').textContent = '▶ 시간에 맡기기';
            const mv = ev => { const r = c.getBoundingClientRect(), px = (ev.clientX - r.left) * c.width / r.width; X = c === cG ? cG._inv(px) : x0 + px / c.width * (x1 - x0); X = Math.max(x0, Math.min(x1, X)); draw(); }; mv(e);
            const up = () => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); }));
        el('p').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); play = !play; last = performance.now(); el('p').textContent = play ? '⏸ 멈추기' : '▶ 시간에 맡기기'; });
        const tick = now => { if (!cG.isConnected) return; if (play) { X += (now - last) / 1000 * (x1 - x0) / 6; if (X > x1) X = x0; draw(); } last = now; requestAnimationFrame(tick); };
        draw(); requestAnimationFrame(tick);
    }
    /* 🖐 직접 만져 보기 · 나머지 기본 카드 (도련 12-22 '무엇이 됐건 이해가게 쉽게') : 막대 (가 · 나) · 화살표 끌기 · 그림 위 만지기 · 묶기 · 조건 · 반복 — 카드마다 맞는 방법 하나
       - T2[k] = { t: 종류, like: 비유, … } · 막대 = <input type=range data-t2="이름"> · 그림 = 지금 그리는 내 그림 (없으면 동그라미) */
    const T2 = {
        ADD: { t: 'ab', like: '두 값을 더해요. 그림을 밀 때 "원래 위치 + 얼마나" 처럼 써요.', op: (a, b) => a + b, a: .4, b: .3 }, SUB: { t: 'ab', like: '가 에서 나 를 빼요. 두 위치의 차이 (어느 쪽 · 얼마나) 를 구할 때 써요.', op: (a, b) => a - b, a: .6, b: .2 },
        MUL: { t: 'ab', like: '곱하면 크기가 바뀌어요. 0.5 를 곱하면 절반, 2 를 곱하면 두 배, 0 을 곱하면 사라져요.', op: (a, b) => a * b, a: .8, b: .5 }, DIV: { t: 'ab', like: '나누면 작아져요. 2 로 나누면 절반. 0 으로는 나눌 수 없어요.', op: (a, b) => Math.abs(b) < .02 ? NaN : a / b, a: .8, b: 2 },
        NUM: { t: 'one', like: '정해 둔 숫자 하나. 막대로 바꾸면 그 숫자만큼 그림이 밀려요.' }, UNI: { t: 'one', like: '밖에서 막대로 넣어 주는 숫자. 사용자가 막대를 움직이면 효과가 바뀌어요.' },
        TIME: { t: 'time', like: '지금 몇 초인지. 1 초마다 1 씩 커져요. 그래서 움직이는 효과는 거의 다 시간으로 시작해요.' },
        MIX: { t: 'mix', like: '두 가지를 비율로 섞어요. 0 = 가 그대로, 1 = 나 그대로, 0.5 = 반반.' },
        LEN: { t: 'vec', like: '화살표의 길이. 가운데에서 얼마나 먼지 — 원형 그라데이션이 이걸로 만들어져요.' }, NORM: { t: 'vec', like: '방향은 그대로, 길이만 1 로. "어느 쪽" 만 남겨요.' },
        DIST: { t: 'dist', like: '두 점 사이 거리. 점을 끌어 보세요.' }, DOT: { t: 'dot', like: '두 화살표가 같은 쪽이면 +, 직각이면 0, 반대면 −. 빛이 면에 얼마나 비치는지 셀 때 써요.' },
        REFL: { t: 'refl', like: '거울 · 공처럼 벽에 부딪혀 튕겨요. 빨간 화살표 끝을 끌어 보세요.' }, REFR: { t: 'refr', like: '빛이 물 · 유리에 들어가면 꺾여요. 막대로 꺾이는 정도를 바꿔 보세요.' },
        TEX: { t: 'tex', like: '그 위치의 그림 색을 읽어요. 그림 위를 만져 보세요 — 손가락 아래 색을 집어 와요.' }, TEXL: { t: 'blur', like: '흐리게 읽어요. 막대를 올릴수록 더 뭉개져요.' }, TEXF: { t: 'px', like: '칸 (픽셀) 그대로 읽어요. 칸을 크게 하면 모자이크처럼 보여요.' },
        DFDX: { t: 'edge', d: 'x', like: '옆 칸과 얼마나 다른지 — 가로로 색이 바뀌는 곳 (세로 테두리) 이 밝아져요.' }, DFDY: { t: 'edge', d: 'y', like: '위아래 칸과 얼마나 다른지 — 가로 테두리가 밝아져요.' }, FWID: { t: 'edge', d: 'xy', like: '둘레 칸과 얼마나 다른지 — 모든 테두리가 밝아져요. 선을 부드럽게 할 때 써요.' },
        UV: { t: 'uv', like: '칸마다 자기 위치를 알아요. 왼쪽 0 → 오른쪽 1 · 아래 0 → 위 1. 그림 위를 만져 보세요.' }, SD: { t: 'sd', like: '그림 테두리까지 거리 — 테두리에서 멀수록 진해요. 그림 위를 만져 보세요.' }, HH: { t: 'sd', hh: 1, like: '그림 가운데일수록 볼록 (0 ~ 1). 테두리는 낮고 가운데는 높아요.' },
        VEC2: { t: 'v2', like: '숫자 두 개를 묶어 위치 하나로 (가로, 세로).' }, VEC4: { t: 'v4', like: '숫자 네 개를 묶어 색 하나로 (빨강, 초록, 파랑, 투명).' }, PICK: { t: 'pick', like: '묶음에서 한 칸만 꺼내요. 위치에선 .x (가로) · .y (세로), 색에선 .r .g .b .a.' },
        INT: { t: 'int', like: '소수점을 버리고 정수로. 2.8 → 2.' }, CMP: { t: 'cmp', like: '두 값을 비교해서 맞으면 1, 틀리면 0.' }, IF: { t: 'if', like: '조건이 맞는 곳만 다른 그림으로. 막대를 넘기면 바뀌어요.' },
        REP: { t: 'rep', like: '같은 계산을 여러 번 해서 더해요. 조금씩 옮긴 그림을 여러 번 겹치면 = 흐림 (블러) · 글로우.' }, MAT: { t: 'mat', like: '위치를 한 번에 돌려요. 각도를 바꿔 보세요.' },
        NAME: { t: 'name', like: '계산한 값을 상자에 담고 이름표를 붙여요. 이름표 꺼내기로 다른 곳에서 다시 써요.' }, GET: { t: 'name', like: '이름표 붙이기로 담아 둔 값을 꺼내요. 같은 계산을 두 번 안 해도 돼요.' },
        COLC: { t: 'colc', like: '색을 숫자 하나로. 색 고르기에서 고른 색이 셰이더에 숫자로 들어가요.' }
    };
    const rg = (n, lab, mn, mx, st, v) => `<label class="nf-t2r"><span>${lab}</span><input type="range" data-t2="${n}" min="${mn}" max="${mx}" step="${st}" value="${v}"><b data-t2v="${n}"></b></label>`;
    function t2Html(k, D) {
        const q = T2[k]; if (!q) return ''; const cv = (n, w, h, c) => `<canvas data-t2c="${n}" width="${w}" height="${h}"${c ? ` class="${c}"` : ''}></canvas>`; let L = '', R = '';
        if (q.t === 'ab') { L = rg('a', '가', -1, 1, .01, q.a) + rg('b', '나', k === 'DIV' ? -3 : -2, k === 'DIV' ? 3 : 2, .01, q.b) + `<div class="nf-t2eq" data-t2v="eq"></div>`; R = cv('p', 520, 210); }
        if (q.t === 'one') { L = rg('a', k === 'UNI' ? '막대 값' : '숫자', -1, 1, .01, .5); R = cv('p', 520, 210); }
        if (q.t === 'time') { L = `<div class="nf-t2eq" data-t2v="eq"></div><span class="nf-t2s">시간 → 톱니 (소수 부분) → 그림 밀기 = 1 초마다 처음부터</span>`; R = cv('p', 520, 210); }
        if (q.t === 'mix') { L = rg('t', '비율', 0, 1, .01, .5) + `<div class="nf-t2eq" data-t2v="eq"></div>`; R = cv('m', 520, 230); }
        if (['vec', 'dist', 'dot', 'refl', 'refr'].includes(q.t)) { L = cv('v', 420, 360, 'drag') + (q.t === 'refr' ? rg('e', '꺾이는 정도', .3, 1, .01, .67) : ''); R = `<div class="nf-t2eq big" data-t2v="eq"></div>`; }
        if (['tex', 'uv', 'sd'].includes(q.t)) { L = cv('g', 420, 360, 'drag'); R = `<div class="nf-t2eq big" data-t2v="eq"></div><div class="nf-t2sw" data-t2v="sw"></div>`; }
        if (q.t === 'blur') { L = rg('a', '흐림', 0, 20, .5, 6); R = cv('g', 420, 360); } if (q.t === 'px') { L = rg('a', '칸 크기', 1, 40, 1, 12); R = cv('g', 420, 360); } if (q.t === 'edge') { L = '<span class="nf-t2s">밝은 곳 = 옆 칸과 색이 많이 다른 곳 (테두리)</span>'; R = cv('g', 420, 360); }
        if (q.t === 'v2') { L = rg('x', '가로 (x)', 0, 1, .01, .3) + rg('y', '세로 (y)', 0, 1, .01, .7) + `<div class="nf-t2eq" data-t2v="eq"></div>`; R = cv('v', 360, 360); }
        if (q.t === 'v4') { L = rg('r', '빨강', 0, 1, .01, .95) + rg('g', '초록', 0, 1, .01, .55) + rg('b', '파랑', 0, 1, .01, .7) + rg('a', '투명', 0, 1, .01, 1) + `<div class="nf-t2eq" data-t2v="eq"></div>`; R = cv('c', 300, 300); }
        if (q.t === 'pick') { L = rg('x', '가로', 0, 1, .01, .3) + rg('y', '세로', 0, 1, .01, .8) + `<div class="nf-t2ch"><button type="button" data-t2b="x" class="on">.x 꺼내기</button><button type="button" data-t2b="y">.y 꺼내기</button></div>`; R = `<div class="nf-t2eq big" data-t2v="eq"></div>`; }
        if (q.t === 'int') { L = rg('a', '넣는 값', -3, 3, .01, 2.8); R = `<div class="nf-t2eq big" data-t2v="eq"></div>`; }
        if (q.t === 'cmp') { L = rg('a', '가', 0, 1, .01, .7) + rg('b', '나', 0, 1, .01, .4) + `<div class="nf-t2ch"><button type="button" data-t2b="gt" class="on">가 > 나 ?</button><button type="button" data-t2b="lt">가 &lt; 나 ?</button></div>`; R = `<div class="nf-t2eq big" data-t2v="eq"></div>`; }
        if (q.t === 'if') { L = rg('a', '조건 값 (기준 0.5)', 0, 1, .01, .3); R = cv('g', 420, 360) + '<div class="nf-t2eq" data-t2v="eq"></div>'; }
        if (q.t === 'rep') { L = rg('a', '몇 번', 1, 24, 1, 6); R = cv('g', 420, 360); } if (q.t === 'mat') { L = rg('a', '각도', -180, 180, 1, 30); R = cv('g', 420, 360); }
        if (q.t === 'name') { L = rg('a', '담을 값', -1, 1, .01, .6); R = `<div class="nf-t2box"><div><b>🏷️ 이름표 0</b><span data-t2v="b1"></span><small>이름표 붙이기 (담기)</small></div><i>→ 다른 곳에서 →</i><div><b>📤 이름표 0 꺼내기</b><span data-t2v="b2"></span><small>같은 값이 나와요</small></div></div>`; }
        if (q.t === 'colc') { L = `<label class="nf-t2r"><span>색</span><input type="color" data-t2="c" value="#ff8fb8"></label>`; R = `<div class="nf-t2eq big" data-t2v="eq"></div><div class="nf-t2sw" data-t2v="sw"></div>`; }
        return `<div class="nf-try"><p class="nf-try-h">🖐 직접 만져 보기</p><p class="nf-try-like">${esc(q.like || D.d)}</p><div class="nf-t2g"><div class="nf-try-b">${L}</div><div class="nf-try-b">${R}</div></div></div>`;
    }
    function t2Mount(w, k) {
        const q = T2[k]; if (!q || !w.querySelector('.nf-t2g')) return; const V = {}, E = n => w.querySelector(`[data-t2c="${n}"]`), SET = (n, t) => { const e = w.querySelector(`[data-t2v="${n}"]`); if (e) e.innerHTML = t; }, f2 = v => !isFinite(v) ? '없음 (0 으로 나눌 수 없어요)' : (Math.abs(v) < .005 ? 0 : v).toFixed(2);
        w.querySelectorAll('[data-t2]').forEach(i => { V[i.dataset.t2] = i.type === 'color' ? i.value : +i.value; i.addEventListener('input', () => { V[i.dataset.t2] = i.type === 'color' ? i.value : +i.value; draw(); }); i.addEventListener('pointerdown', e => e.stopPropagation()); });
        w.querySelectorAll('[data-t2b]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); V.mode = b.dataset.t2b; draw(); }));
        const h = H(), src = h && T && T.L ? h.img(T.L) : null, box = h && T && T.L ? h.box(T.L) : null;
        const pic = (g, cx, cy, sz, o) => { o = o || {}; g.save(); g.globalAlpha = o.a == null ? 1 : o.a; if (o.f) g.filter = o.f; if (o.r) { g.translate(cx, cy); g.rotate(o.r); g.translate(-cx, -cy); }
            if (src && box) { const s = Math.min(sz / box.h, sz / Math.max(1, box.w)), sw = box.w * s, sh = box.h * s; g.imageSmoothingEnabled = !o.px; g.drawImage(src, box.x - box.w / 2, box.y - box.h, box.w, box.h, cx - sw / 2, cy - sh / 2, sw, sh); } else { g.fillStyle = '#f6c4d4'; g.beginPath(); g.arc(cx, cy, sz * .4, 0, 7); g.fill(); } g.restore(); };
        const shift = (c, v, lab) => { const g = c.getContext('2d'), W = c.width, Hh = c.height, st = W * .3, y = Math.max(-1.4, Math.min(1.4, isFinite(v) ? v : 0)); g.clearRect(0, 0, W, Hh); g.fillStyle = '#fff8f2'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#efdfe6'; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W / 2, Hh - 8); g.stroke(); g.setLineDash([]);
            g.fillStyle = '#b9a4ae'; g.font = '12px sans-serif'; g.textAlign = 'center'; [[-1, '−1'], [0, '0'], [1, '1']].forEach(([u, t]) => g.fillText(t, W / 2 + u * st, Hh - 5)); pic(g, W / 2, Hh / 2 + 14, 140, { a: .2 }); pic(g, W / 2 + y * st, Hh / 2 + 14, 140);
            g.fillStyle = '#b02c62'; g.font = 'bold 13px sans-serif'; g.fillText(lab || ('나온 값 ' + f2(v) + ' 만큼 밀어요'), W / 2, 16); g.textAlign = 'start'; };
        const arrow = (g, x1, y1, x2, y2, c, wd) => { const a = Math.atan2(y2 - y1, x2 - x1); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = wd || 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 13 * Math.cos(a - .45), y2 - 13 * Math.sin(a - .45)); g.lineTo(x2 - 13 * Math.cos(a + .45), y2 - 13 * Math.sin(a + .45)); g.fill(); };
        const plane = (g, W, Hh) => { g.clearRect(0, 0, W, Hh); g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#f1e4ea'; g.lineWidth = 1; for (let x = 0; x <= W; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hh); g.stroke(); } for (let y = 0; y <= Hh; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } };
        /* 끌기 (화살표 · 점 · 그림 위) */
        const P = { a: [300, 110], b: [130, 250], c: [300, 260] }; let pick = null;
        const drag = (c, fn) => { if (!c) return; c.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (er) { /* 그대로 */ } const at = ev => { const r = c.getBoundingClientRect(); return [(ev.clientX - r.left) * c.width / r.width, (ev.clientY - r.top) * c.height / r.height]; }; fn(at(e), true); draw();
            const mv = ev => { fn(at(ev), false); draw(); }, up = () => { c.removeEventListener('pointermove', mv); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); }); };
        const near = (p, keys) => keys.reduce((b, k2) => Math.hypot(P[k2][0] - p[0], P[k2][1] - p[1]) < Math.hypot(P[b][0] - p[0], P[b][1] - p[1]) ? k2 : b, keys[0]);
        if (E('v') && ['vec', 'dist', 'dot', 'refl', 'refr'].includes(q.t)) drag(E('v'), (p, first) => { const ks = q.t === 'dist' ? ['a', 'b'] : q.t === 'dot' ? ['a', 'c'] : ['a']; if (first) pick = near(p, ks); P[pick] = [Math.max(10, Math.min(410, p[0])), Math.max(10, Math.min(350, p[1]))]; });
        let G0 = null; const gpt = [210, 180]; if (E('g') && ['tex', 'uv', 'sd'].includes(q.t)) drag(E('g'), p => { gpt[0] = p[0]; gpt[1] = p[1]; });
        /* 거리 지도 (테두리까지 · 그림 진하기로 · 64 칸 · 한 번만) */
        let SDM = null; const sdMap = () => { if (SDM) return SDM; const N = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); pic(g, N / 2, N / 2, N * .9); const A = g.getImageData(0, 0, N, N).data, IN = new Uint8Array(N * N), D2 = new Float32Array(N * N); for (let i = 0; i < N * N; i++) IN[i] = A[i * 4 + 3] > 100 ? 1 : 0;
            for (let i = 0; i < N * N; i++) { if (!IN[i]) { D2[i] = 0; continue; } const x = i % N, y = (i / N) | 0; let m = 1e9; for (let r = 1; r < 24 && m > r - 1; r++) for (let a = 0; a < 24; a++) { const xx = Math.round(x + r * Math.cos(a * .2618)), yy = Math.round(y + r * Math.sin(a * .2618)); if (xx < 0 || yy < 0 || xx >= N || yy >= N || !IN[yy * N + xx]) { m = Math.min(m, r); break; } } D2[i] = m === 1e9 ? 24 : m; }
            let mx = 1; for (const v of D2) mx = Math.max(mx, v); return (SDM = { N, D: D2, mx }); };
        function draw() {
            if (q.t === 'ab') { const v = q.op(V.a, V.b), sym = { ADD: '+', SUB: '−', MUL: '×', DIV: '÷' }[k]; SET('a', f2(V.a)); SET('b', f2(V.b)); SET('eq', `${f2(V.a)} ${sym} ${f2(V.b)} = <b>${f2(v)}</b>`); shift(E('p'), v); }
            if (q.t === 'one') { SET('a', f2(V.a)); shift(E('p'), V.a); }
            if (q.t === 'mix') { const c = E('m'), g = c.getContext('2d'), W = c.width, Hh = c.height, A = [255, 143, 184], B = [106, 79, 214], t = V.t, M = A.map((x, i) => Math.round(x + (B[i] - x) * t)); SET('t', f2(t)); SET('eq', `가 × ${f2(1 - t)} + 나 × ${f2(t)}`);
                g.clearRect(0, 0, W, Hh); const gr = g.createLinearGradient(30, 0, W - 30, 0); gr.addColorStop(0, `rgb(${A})`); gr.addColorStop(1, `rgb(${B})`); g.fillStyle = gr; g.fillRect(30, 30, W - 60, 40); const px = 30 + (W - 60) * t; g.fillStyle = '#167a72'; g.beginPath(); g.moveTo(px - 9, 22); g.lineTo(px + 9, 22); g.lineTo(px, 34); g.fill();
                g.fillStyle = '#4d2f3b'; g.font = 'bold 13px sans-serif'; g.fillText('가', 30, 90); g.textAlign = 'right'; g.fillText('나', W - 30, 90); g.textAlign = 'start'; pic(g, W / 2, 160, 110); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${M},.55)`; g.fillRect(W / 2 - 70, 100, 140, 125); g.globalCompositeOperation = 'source-over';
                g.fillStyle = `rgb(${M})`; g.beginPath(); g.arc(W - 70, 160, 34, 0, 7); g.fill(); }
            if (q.t === 'time') { const c = E('p'); const t = (performance.now() / 1000) % 1000; SET('eq', `시간 <b>${t.toFixed(1)}</b> 초 → 소수 부분 <b>${(t % 1).toFixed(2)}</b>`); shift(c, t % 1 * 2 - 1, `시간 ${t.toFixed(1)} 초`); }
            if (['vec', 'dist', 'dot', 'refl', 'refr'].includes(q.t)) { const c = E('v'), g = c.getContext('2d'), W = c.width, Hh = c.height, O = [W / 2, Hh / 2], U = 120; plane(g, W, Hh);
                if (q.t === 'vec') { const d = [(P.a[0] - O[0]) / U, (O[1] - P.a[1]) / U], l = Math.hypot(...d); g.strokeStyle = '#e3d6de'; g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], U, 0, 7); g.stroke(); g.fillStyle = '#b9a4ae'; g.font = '12px sans-serif'; g.fillText('길이 1', O[0] + U * .72, O[1] - U * .72);
                    if (k === 'LEN') { arrow(g, O[0], O[1], P.a[0], P.a[1], '#5a43a8'); SET('eq', `화살표 (${f2(d[0])}, ${f2(d[1])})<br>길이 = <b>${f2(l)}</b>`); } else { arrow(g, O[0], O[1], P.a[0], P.a[1], '#d9c6d0', 3); const n = l > .001 ? [d[0] / l, d[1] / l] : [0, 0]; arrow(g, O[0], O[1], O[0] + n[0] * U, O[1] - n[1] * U, '#167a72', 5); SET('eq', `원래 길이 ${f2(l)}<br>→ 길이 1 로 (<b>${f2(n[0])}, ${f2(n[1])}</b>)`); }
                    g.fillStyle = '#b02c62'; g.beginPath(); g.arc(P.a[0], P.a[1], 9, 0, 7); g.fill(); }
                if (q.t === 'dist') { g.setLineDash([7, 6]); g.strokeStyle = '#5a43a8'; g.lineWidth = 3; g.beginPath(); g.moveTo(...P.a); g.lineTo(...P.b); g.stroke(); g.setLineDash([]); [P.a, P.b].forEach(p => { g.fillStyle = '#167a72'; g.beginPath(); g.arc(p[0], p[1], 11, 0, 7); g.fill(); }); SET('eq', `두 점 거리 = <b>${f2(Math.hypot(P.a[0] - P.b[0], P.a[1] - P.b[1]) / U)}</b>`); }
                if (q.t === 'dot') { const a = [(P.a[0] - O[0]), (O[1] - P.a[1])], b = [(P.c[0] - O[0]), (O[1] - P.c[1])], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, dt = (a[0] * b[0] + a[1] * b[1]) / la / lb; arrow(g, O[0], O[1], P.a[0], P.a[1], '#5a43a8'); arrow(g, O[0], O[1], P.c[0], P.c[1], '#167a72'); [P.a, P.c].forEach(p => { g.fillStyle = '#b02c62'; g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fill(); });
                    SET('eq', `(길이 1 로 맞춘) 내적 = <b>${f2(dt)}</b><br>${dt > .7 ? '😊 거의 같은 쪽' : dt > .1 ? '🙂 비슷한 쪽' : dt > -.1 ? '😐 직각' : dt > -.7 ? '🙁 다른 쪽' : '😮 반대쪽'}`); }
                if (q.t === 'refl' || q.t === 'refr') { const Y = Hh * .62, hit = [W / 2, Y]; if (q.t === 'refr') { g.fillStyle = '#dff0ee'; g.fillRect(0, Y, W, Hh - Y); g.fillStyle = '#167a72'; g.font = 'bold 13px sans-serif'; g.fillText('물 · 유리', 10, Y + 20); } g.strokeStyle = '#8a6a76'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, Y); g.lineTo(W, Y); g.stroke();
                    if (P.a[1] > Y - 20) P.a[1] = Y - 20; const I = [hit[0] - P.a[0], hit[1] - P.a[1]], li = Math.hypot(...I) || 1, d = [I[0] / li, I[1] / li]; arrow(g, P.a[0], P.a[1], hit[0], hit[1], '#b02c62'); g.fillStyle = '#b02c62'; g.beginPath(); g.arc(P.a[0], P.a[1], 9, 0, 7); g.fill(); g.setLineDash([4, 5]); g.strokeStyle = '#b9a4ae'; g.lineWidth = 2; g.beginPath(); g.moveTo(hit[0], Y - 120); g.lineTo(hit[0], Y + 120); g.stroke(); g.setLineDash([]);
                    if (q.t === 'refl') { const r = [d[0], -d[1]]; arrow(g, hit[0], hit[1], hit[0] + r[0] * 150, hit[1] + r[1] * 150, '#5a43a8'); SET('eq', '들어온 만큼 <b>반대쪽으로 튕겨요</b><br>(벽에서 보는 각도가 같아요)'); }
                    else { const e = V.e, ci = d[1], si = d[0], st = si * e, ok = Math.abs(st) < 1; if (ok) { const ct = Math.sqrt(1 - st * st); arrow(g, hit[0], hit[1], hit[0] + st * 150, hit[1] + ct * 150, '#5a43a8'); } SET('e', f2(e)); SET('eq', ok ? `물에 들어가며 <b>꺾여요</b><br>꺾이는 정도 ${f2(e)} (작을수록 많이 꺾여요)` : '너무 비스듬해서 들어가지 못해요'); } } }
            if (['tex', 'uv', 'sd'].includes(q.t)) { const c = E('g'), g = c.getContext('2d'), W = c.width, Hh = c.height; g.clearRect(0, 0, W, Hh); g.fillStyle = '#fff8f2'; g.fillRect(0, 0, W, Hh); const S0 = 320, x0 = (W - S0) / 2, y0 = (Hh - S0) / 2;
                if (q.t === 'sd') { const M = sdMap(), cvx = document.createElement('canvas'); cvx.width = cvx.height = M.N; const gx = cvx.getContext('2d'), im = gx.createImageData(M.N, M.N); for (let i = 0; i < M.N * M.N; i++) { let t = M.D[i] / M.mx; if (q.hh) t = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))); im.data[i * 4] = 255 - 165 * t; im.data[i * 4 + 1] = 255 - 188 * t; im.data[i * 4 + 2] = 255 - 87 * t; im.data[i * 4 + 3] = M.D[i] > 0 ? 255 : 0; } gx.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cvx, x0, y0, S0, S0); pic(g, W / 2, Hh / 2, S0 * .9, { a: .22 });
                    const i = Math.floor((gpt[0] - x0) / S0 * M.N), j = Math.floor((gpt[1] - y0) / S0 * M.N), v = i >= 0 && j >= 0 && i < M.N && j < M.N ? M.D[j * M.N + i] / M.mx : 0; SET('eq', q.hh ? `볼록 = <b>${f2(Math.sqrt(Math.max(0, 1 - (1 - v) * (1 - v))))}</b>` : `테두리까지 = <b>${f2(v)}</b>${v === 0 ? '<br>(그림 밖)' : ''}`); SET('sw', ''); }
                else pic(g, W / 2, Hh / 2, S0 * .9);
                if (q.t === 'uv') { g.strokeStyle = 'rgba(22,122,114,.35)'; g.lineWidth = 1; for (let u = 0; u <= 10; u++) { g.beginPath(); g.moveTo(x0 + S0 * u / 10, y0); g.lineTo(x0 + S0 * u / 10, y0 + S0); g.stroke(); g.beginPath(); g.moveTo(x0, y0 + S0 * u / 10); g.lineTo(x0 + S0, y0 + S0 * u / 10); g.stroke(); } const u = (gpt[0] - x0) / S0, v = 1 - (gpt[1] - y0) / S0; SET('eq', `위치 = (<b>${f2(u)}</b>, <b>${f2(v)}</b>)<br><small>가로 · 세로</small>`); SET('sw', ''); }
                if (q.t === 'tex') { const p = g.getImageData(Math.round(gpt[0]), Math.round(gpt[1]), 1, 1).data; SET('eq', `이 위치의 색`); SET('sw', `<i style="background:rgba(${p[0]},${p[1]},${p[2]},${(p[3] / 255).toFixed(2)})"></i><span>빨 ${(p[0] / 255).toFixed(2)} · 초 ${(p[1] / 255).toFixed(2)} · 파 ${(p[2] / 255).toFixed(2)} · 투명 ${(p[3] / 255).toFixed(2)}</span>`); }
                g.strokeStyle = '#167a72'; g.lineWidth = 2.5; g.beginPath(); g.arc(gpt[0], gpt[1], 12, 0, 7); g.moveTo(gpt[0] - 18, gpt[1]); g.lineTo(gpt[0] + 18, gpt[1]); g.moveTo(gpt[0], gpt[1] - 18); g.lineTo(gpt[0], gpt[1] + 18); g.stroke(); }
            if (['blur', 'px', 'edge', 'if', 'rep', 'mat'].includes(q.t)) { const c = E('g'), g = c.getContext('2d'), W = c.width, Hh = c.height, S0 = 300; g.clearRect(0, 0, W, Hh); g.fillStyle = '#fff8f2'; g.fillRect(0, 0, W, Hh);
                if (q.t === 'blur') { SET('a', V.a + 'px'); pic(g, W / 2, Hh / 2, S0, { f: `blur(${V.a}px)` }); }
                if (q.t === 'px') { SET('a', V.a + ' 칸'); const n = Math.max(2, Math.round(S0 / V.a)), t = document.createElement('canvas'); t.width = t.height = n; pic(t.getContext('2d'), n / 2, n / 2, n); g.imageSmoothingEnabled = false; g.drawImage(t, (W - S0) / 2, (Hh - S0) / 2, S0, S0); }
                if (q.t === 'edge') { if (!G0) { const N = 200, t = document.createElement('canvas'); t.width = t.height = N; const tg = t.getContext('2d'); tg.fillStyle = '#fff'; tg.fillRect(0, 0, N, N); pic(tg, N / 2, N / 2, N * .95); const A = tg.getImageData(0, 0, N, N).data, L2 = i => (A[i * 4] * .3 + A[i * 4 + 1] * .59 + A[i * 4 + 2] * .11) / 255, o = tg.createImageData(N, N);
                    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x, dx = Math.abs(L2(i + 1) - L2(i)), dy = Math.abs(L2(i + N) - L2(i)), v = Math.min(1, (q.d === 'x' ? dx : q.d === 'y' ? dy : dx + dy) * 5); o.data[i * 4] = 45 + 210 * v; o.data[i * 4 + 1] = 30 + 200 * v; o.data[i * 4 + 2] = 70 + 150 * v; o.data[i * 4 + 3] = 255; } tg.putImageData(o, 0, 0); G0 = t; } g.drawImage(G0, (W - S0) / 2, (Hh - S0) / 2, S0, S0); }
                if (q.t === 'if') { const on = V.a > .5; SET('a', f2(V.a)); pic(g, W / 2, Hh / 2, S0, on ? { f: 'hue-rotate(160deg) saturate(1.6)' } : {}); SET('eq', on ? '조건 맞음 (0.5 넘음) → <b>맞으면 그림</b>' : '조건 틀림 → <b>아니면 그림 (원래)</b>'); }
                if (q.t === 'rep') { SET('a', V.a + ' 번'); for (let i = 0; i < V.a; i++) { const a = i / V.a * Math.PI * 2, r = V.a > 1 ? 10 : 0; pic(g, W / 2 + Math.cos(a) * r, Hh / 2 + Math.sin(a) * r, S0, { a: 1 / Math.sqrt(V.a) }); } }
                if (q.t === 'mat') { SET('a', V.a + '°'); g.save(); g.translate(W / 2, Hh / 2); g.rotate(V.a * Math.PI / 180); g.strokeStyle = 'rgba(22,122,114,.35)'; g.lineWidth = 1; for (let u = -5; u <= 5; u++) { g.beginPath(); g.moveTo(u * 30, -150); g.lineTo(u * 30, 150); g.stroke(); g.beginPath(); g.moveTo(-150, u * 30); g.lineTo(150, u * 30); g.stroke(); } g.restore(); pic(g, W / 2, Hh / 2, S0 * .8, { r: V.a * Math.PI / 180 }); } }
            if (q.t === 'v2') { const c = E('v'), g = c.getContext('2d'), W = c.width, Hh = c.height, P0 = 30, S0 = W - 2 * P0; SET('x', f2(V.x)); SET('y', f2(V.y)); SET('eq', `위치 묶기 → (<b>${f2(V.x)}</b>, <b>${f2(V.y)}</b>)`); g.clearRect(0, 0, W, Hh); g.fillStyle = '#fff'; g.fillRect(P0, P0, S0, S0); g.strokeStyle = '#e3d6de'; g.strokeRect(P0, P0, S0, S0); g.globalAlpha = .35; pic(g, W / 2, Hh / 2, S0 * .9); g.globalAlpha = 1;
                const px = P0 + V.x * S0, py = P0 + (1 - V.y) * S0; g.setLineDash([5, 5]); g.strokeStyle = '#7fbfb6'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, P0 + S0); g.lineTo(px, py); g.lineTo(P0, py); g.stroke(); g.setLineDash([]); g.fillStyle = '#167a72'; g.beginPath(); g.arc(px, py, 10, 0, 7); g.fill(); }
            if (q.t === 'v4') { ['r', 'g', 'b', 'a'].forEach(n => SET(n, f2(V[n]))); SET('eq', `색 묶기 → (${f2(V.r)}, ${f2(V.g)}, ${f2(V.b)}, ${f2(V.a)})`); const c = E('c'), g = c.getContext('2d'); g.clearRect(0, 0, 300, 300); for (let y = 0; y < 300; y += 20) for (let x = 0; x < 300; x += 20) { g.fillStyle = (x + y) / 20 % 2 ? '#eee' : '#fff'; g.fillRect(x, y, 20, 20); } g.fillStyle = `rgba(${V.r * 255},${V.g * 255},${V.b * 255},${V.a})`; g.beginPath(); g.arc(150, 150, 110, 0, 7); g.fill(); }
            if (q.t === 'pick') { const m = V.mode || 'x'; SET('x', f2(V.x)); SET('y', f2(V.y)); SET('eq', `묶음 (${f2(V.x)}, ${f2(V.y)})<br>.${m} 꺼내기 → <b>${f2(m === 'x' ? V.x : V.y)}</b>`); }
            if (q.t === 'int') { SET('a', f2(V.a)); SET('eq', `${f2(V.a)} → 정수로 → <b>${Math.trunc(V.a)}</b>`); }
            if (q.t === 'cmp') { const m = V.mode || 'gt', r = m === 'gt' ? V.a > V.b : V.a < V.b; SET('a', f2(V.a)); SET('b', f2(V.b)); SET('eq', `${f2(V.a)} ${m === 'gt' ? '>' : '&lt;'} ${f2(V.b)} ?<br>${r ? '✅ 맞아요 → <b>1</b>' : '❌ 아니에요 → <b>0</b>'}`); }
            if (q.t === 'name') { SET('a', f2(V.a)); SET('b1', f2(V.a)); SET('b2', f2(V.a)); }
            if (q.t === 'colc') { const hx = V.c || '#ff8fb8', n = parseInt(hx.slice(1), 16); SET('eq', `색 → 숫자 <b>${n.toLocaleString()}</b>`); SET('sw', `<i style="background:${hx}"></i><span>빨 ${((n >> 16) & 255)} · 초 ${((n >> 8) & 255)} · 파 ${n & 255} (각각 0 ~ 255)</span>`); }
        }
        draw(); if (q.t === 'time') { const root = w.querySelector('.nf-t2g'), tk = () => { if (!root.isConnected) return; draw(); setTimeout(() => requestAnimationFrame(tk), 60); }; tk(); }
    }
    function helpDraw() {
        let w = document.getElementById('nfHelp'); const top = T.help[T.help.length - 1]; if (!top) { if (w) w.remove(); return; }
        if (!w) { w = document.createElement('div'); w.id = 'nfHelp'; w.className = 'nf-help'; T.w.appendChild(w);
            w.addEventListener('pointerdown', e => { const t = e.target; if (t.closest('[data-hx]')) { e.preventDefault(); T.help = []; helpDraw(); return; } if (t.closest('[data-hb]')) { e.preventDefault(); T.help.pop(); helpDraw(); return; } const hc = t.closest('[data-hid]'); if (hc) { e.preventDefault(); const tp = T.help[T.help.length - 1], P0 = tp.pos, id = hc.dataset.hid, x0 = e.clientX, y0 = e.clientY, o = P0[id].slice(); let mv = false;
                const mm = v => { if (!mv && Math.hypot(v.clientX - x0, v.clientY - y0) > 6) mv = true; if (!mv) return; P0[id] = [Math.max(0, o[0] + v.clientX - x0), Math.max(0, o[1] + v.clientY - y0)]; hc.style.left = P0[id][0] + 'px'; hc.style.top = P0[id][1] + 'px'; const sv = w.querySelector('.nf-hg svg'); if (sv) sv.innerHTML = tp.wires(); };
                const uu = () => { removeEventListener('pointermove', mm); removeEventListener('pointerup', uu); removeEventListener('pointercancel', uu); if (!mv && hc.dataset.go) { T.help.push({ k: hc.dataset.go }); helpDraw(); } };
                addEventListener('pointermove', mm); addEventListener('pointerup', uu); addEventListener('pointercancel', uu); return; }
                const eg = t.closest('[data-exgo]'); if (eg) { e.preventDefault(); const tp = T.help[T.help.length - 1], ex = tp.ex[+eg.dataset.exgo]; T.guide = { nm: defOf(tp.k).n, t: ex.t, s: ex.steps, v: ex.vals, L: ex.links, id: [], i: 0 }; T.help = []; helpDraw(); T.slot = null; T.from = null; slotBar(); return; }
                const g = t.closest('[data-go]'); if (g) { e.preventDefault(); T.help.push({ k: g.dataset.go }); helpDraw(); } if (t === w) { T.help = []; helpDraw(); } }); }
        const N = NF(), back = T.help.length > 1 ? '<button type="button" data-hb="1" class="nf-hb">‹ 뒤로</button>' : '', path = T.help.map(h => esc(h.k[0] === '#' ? '설명' : (defOf(h.k) || {}).n)).join(' › ');
        if (top.k[0] === '#') { const L = top.k[1] === 'a' ? N.INFO : N.INFO3, x = L[+top.k.slice(2)]; w.innerHTML = `<div class="nf-hw"><div class="nf-hh">${back}<b>${esc(x[0])}</b><code>${esc(x[1])}</code><span class="nf-sp"></span><button type="button" data-hx="1" aria-label="닫기">✕</button></div><p class="nf-h1">${esc(x[2])}</p><p class="nf-h2">노드로 놓지는 않아요 · 셰이더를 쓰는 약속이에요</p></div>`; return; }
        const D = defOf(top.k); if (!D) return; if (!top.g) { top.g = demoG(top.k); top.ex = exAdd(top.k, top.g); }
        const pv = (id, kk, cls) => `<canvas data-pv="${id}" data-k="${kk}" class="${cls || ''}" width="120" height="120" aria-hidden="true"></canvas>${kk !== 'c' ? `<em class="nf-val" data-pval="${id}" data-k="${kk}"></em>` : ''}`;
        const vkTop = id => { const nd0 = top.g.n.find(x => x.id === id), dd0 = nd0 && defOf(nd0.t); if (dd0 && dd0.mask) return 'm'; const kk = N.kindOf(top.g, id), k2 = kk === '*' ? 'n' : kk; if (k2 === 'n' && N.uni(top.g, id)) return N.angOf(top.g, id) ? 'k' : 'u'; if (k2 === 'n') return 'nc'; if (k2 === 'v' && N.dirOf(top.g.n, id)) return 'd'; if (k2 === 'v' && N.offOf(top.g.n, id)) return 'o'; return k2; };
        let body = '';
        if (D.base) {
            const ins = D.ins.map((q, j) => { const s = top.g.n.find(n => n.id === 'x').i[j]; return s ? `<div class="nf-hn">${pv(s, vkTop(s))}<span>${esc(q[0])}</span></div>` : ''; }).join('');
            body = `<div class="nf-flow">${ins ? `<div class="nf-hcol">${ins}</div><span class="nf-ar">→</span>` : ''}<div class="nf-hn big">${pv('x', vkTop('x'), 'big')}<span>${esc(D.n)}</span></div></div><p class="nf-h1">${esc(D.d)}</p><p class="nf-h2">🧱 맨 밑바닥이에요 · 셰이더 이름 <code>${esc(D.gn)}</code></p>${tryHtml(top.k, D) || t2Html(top.k, D)}`;
        } else {
            const P = N.parse(D.src), lv = {}, lev = id => { if (lv[id] != null) return lv[id]; const n = P.n.find(z => z.id === id); lv[id] = 0; if (!n) return 0; const m = Math.max(-1, ...n.i.filter(Boolean).map(lev)) + 1; lv[id] = m; return m; };
            P.n.forEach(n => lev(n.id)); const cols = {}; P.n.forEach(n => { (cols[lv[n.id]] = cols[lv[n.id]] || []).push(n); }); const ncol = Math.max(...Object.keys(cols).map(Number)) + 1;
            const VW = 140, OY = 84, X = c => 24 + c * 190, Y = (c, r) => 16 + r * 175; let pos = top.pos; if (!pos) { pos = top.pos = { OUT: [X(ncol), 16] }; const users = id => { const u = P.n.filter(m => (m.t === 'IN' || m.t === 'PAR' || m.t === 'NUM' ? [] : m.i).includes(id)).map(m => m.id); if (id === P.out) u.push('OUT'); return u; };
                /* 자리 = 쓰는 카드 옆으로 (선이 덜 엉켜요) : 오른쪽 줄부터 · 쓰는 카드 높이 평균 쪽에 · 겹치면 아래로 */
                const AL2 = {}, alap = id => { if (AL2[id] != null) return AL2[id]; AL2[id] = ncol - 1; const u = users(id); AL2[id] = u.length ? Math.min(...u.map(x => x === 'OUT' ? ncol : alap(x))) - 1 : ncol - 1; return AL2[id]; }; P.n.forEach(n => alap(n.id)); const mn = Math.min(...Object.values(AL2)); const C2 = {}; P.n.forEach(n => { (C2[AL2[n.id] - mn] = C2[AL2[n.id] - mn] || []).push(n); }); const nc2 = ncol - mn; pos.OUT = [X(nc2), 16];
                for (let c = nc2 - 1; c >= 0; c--) { const L2 = (C2[c] || []).map(n => { const u = users(n.id).filter(x => pos[x]); return [n, u.length ? u.reduce((a2, x) => a2 + pos[x][1], 0) / u.length : 16]; }).sort((p1, p2) => p1[1] - p2[1]); let yy = -1e9; L2.forEach(([n, ty]) => { yy = Math.max(yy + 175, ty); pos[n.id] = [X(c), yy]; }); } }
            if (!pos.OUT) pos.OUT = [X(ncol), pos[P.out][1]]; const Wd = Math.max(X(ncol) + VW + 30, ...Object.values(pos).map(p => p[0] + VW + 30)), Hd = Math.max(16 + Math.max(...Object.values(cols).map(a => a.length)) * 175 + 10, ...Object.values(pos).map(p => p[1] + 175));
            const insOf = n => { if (n.t === 'IN' || n.t === 'PAR' || n.t === 'NUM') return []; const d = defOf(n.t); return d ? d.ins.map((q, j) => n.i[j] ? n.i[j] : null) : []; };
            top.wires = () => { let W = ''; const cv2 = (a, b) => `M${a[0]} ${a[1]}C${a[0] + 40} ${a[1]} ${b[0] - 40} ${b[1]} ${b[0]} ${b[1]}`; P.n.forEach(n => insOf(n).forEach((s2, j) => { if (!s2 || !pos[s2]) return; W += `<path d="${cv2([pos[s2][0] + VW + 2, pos[s2][1] + OY], [pos[n.id][0] - 2, pos[n.id][1] + PIN_Y(j)])}" style="stroke:${KC[inKind(D, P, s2)][0]}"/>`; }));
                W += `<path d="${cv2([pos[P.out][0] + VW + 2, pos[P.out][1] + OY], [pos.OUT[0] - 2, pos.OUT[1] + PIN_Y(0)])}" style="stroke:${KC[D.out === '*' ? 'n' : D.out][0]};stroke-width:3"/>`; return W; }; const W = top.wires();
            const lab = n => { if (n.t === 'IN') return '들어오는 것 · ' + (D.ins[n.p[0]] || ['?'])[0]; if (n.t === 'PAR') return '막대 · ' + ((D.ps[+String(n.p[0]).slice(1)] || ['?'])[0]); if (n.t === 'NUM') return '숫자 ' + n.p[0]; const d = defOf(n.t); return d ? d.n + (n.t === 'PICK' ? ' (' + ['가로·빨강', '세로·초록', '파랑', '투명'][n.p[0]] + ')' : '') : n.t; };
            const cards = P.n.map(n => { const d = defOf(n.t), kk = inKind(D, P, n.id), c = KC[kk] || KC['*'], deep = d && !d.base && n.t !== 'IN' && n.t !== 'PAR', go = d && n.t !== 'IN' && n.t !== 'PAR'; const vid = 'x_' + n.id, vk = (d && d.ang) ? 'k' : n.t === 'NUM' || n.t === 'PAR' ? 'u' : kk === 'n' ? 'nc' : kk === 'v' && N.dirOf(P.n, n.id) ? 'd' : kk === 'v' && N.offOf(P.n, n.id) ? 'o' : kk;
                const ins = insOf(n).map((s2, j) => { const qt = d.ins[j][1], sk = s2 ? inKind(D, P, s2) : null, ck = qt === '*' ? sk : qt; return { c: (KC[ck] || KC.n)[0], on: !!s2, any: !ck || ck === '*', t: d.ins[j][0] + ' · ' + (TYN[qt] || '') }; });
                return shell({ cls: 'ro', at: `data-hid="${n.id}"${go ? ` data-go="${n.t}" role="button"` : ''}`, x: pos[n.id][0], y: pos[n.id][1], w: VW, col: c, title: esc(lab(n)), body: pv(vid, vk) + (deep ? '<i class="nf-deep">▶ 속 보기</i>' : ''), ins, out: { c: c[0], y: OY, t: TYN[kk] || '' } }); }).join('');
            const outCard = shell({ cls: 'ro out', at: 'data-hid="OUT"', x: pos.OUT[0], y: pos.OUT[1], w: VW, col: KC[D.out === '*' ? 'n' : D.out] || KC.c, title: '결과 · ' + esc(D.n), body: pv('x', D.ang ? 'a' : D.out === '*' ? 'n' : D.out), ins: [{ c: (KC[D.out === '*' ? 'n' : D.out] || KC.c)[0], on: true }] });
            body = `<div class="nf-hg" style="width:${Wd}px;height:${Hd}px"><svg width="${Wd}" height="${Hd}">${W}</svg>${cards}${outCard}</div><p class="nf-h1">${esc(D.d)}</p><p class="nf-h2">🧩 만든 부품 · 안쪽 카드를 누르면 더 안으로 · 끌면 자리만 옮겨요 (지우거나 고칠 수는 없어요)</p>`;
        }
        const exh = (top.ex || []).map((e, i) => `<div class="nf-ex"><div class="nf-exh"><b>${i + 1}. ${esc(e.t)}</b><span>${esc(e.d)}</span><button type="button" class="nf-exgo" data-exgo="${i}">👣 따라 하기</button></div><div class="nf-flow">${e.ids.slice(0, -1).map(id => { const n = top.g.n.find(z => z.id === id), d = defOf(n.t); return `<div class="nf-hn${n.t === top.k ? ' me' : ''}">${pv(id, vkTop(id))}<span>${esc(d ? d.n : n.t)}</span></div><span class="nf-ar">→</span>`; }).join('')}<div class="nf-hn mid">${pv(e.last, 'c', 'mid')}<span>${esc((defOf(top.g.n.find(z => z.id === e.last).t) || {}).n || '')} → 종이</span></div></div></div>`).join('');
        if (exh) body += `<div class="nf-exs"><p class="nf-exs-h">🍬 이렇게 써요</p>${exh}</div>`;
        w.innerHTML = `<div class="nf-hw"><div class="nf-hh">${back}<b>${esc(D.n)}</b><span class="nf-path">${path}</span><span class="nf-sp"></span><button type="button" data-hx="1" aria-label="닫기">✕</button></div><div class="nf-hbd">${body}</div></div>`;
        if (D.base) { tryMount(w, top.k); t2Mount(w, top.k); }
    }
    window.nodeHelpOpen = k => { if (T) help(k); };
    /* 🪞 이미 있는 필터의 원리 = 그 셰이더 글에 들어 있는 밑바닥 · 부품을 그림 카드로 (도련 12-22 '기본 필터도 원리를 알면 좋겠지') · 카드를 누르면 🧩 툴의 ? 그림 창 */
    const ING = [[/\bsin\(/, 'SIN'], [/\bcos\(/, 'COS'], [/\batan\(/, 'ATAN'], [/\bfract\(/, 'FRACT'], [/\bmod\(/, 'MOD'], [/\bfloor\(/, 'FLOOR'], [/\bstep\(/, 'STEP'], [/\bsmoothstep\(/, 'SSTEP'], [/\babs\(/, 'ABS'], [/\bmin\(/, 'MIN'], [/\bmax\(/, 'MAX'], [/\bclamp\(/, 'CLAMP'], [/\bmix\(/, 'MIX'], [/\bpow\(/, 'POW'], [/\bsqrt\(/, 'SQRT'], [/\bexp2?\(/, 'EXP'], [/\blog\(/, 'LOG'], [/\blength\(/, 'LEN'], [/\bdistance\(/, 'DIST'], [/\bdot\(/, 'DOT'], [/\bnormalize\(/, 'NORM'], [/\breflect\(/, 'REFL'], [/\bob\(|\btexture/, 'TEX'], [/\bobb\(|textureLod/, 'TEXL'], [/\bT\b|\bph\b|\bTM\b/, 'TIME'], [/\bsd\(|\bd\b/, 'SD'], [/\bhh\(|\bnn\(/, 'HH'], [/\bfor\s*\(/, 'REP'], [/\?|\bif\s*\(/, 'IF'], [/\bvec2\(/, 'VEC2'], [/\bvec4\(/, 'VEC4'], [/\brot\(/, 'MAT'], [/\bfb\(/, 'cloud'], [/\bvn\(|\bpn\(/, 'vnoise'], [/\bvor\(/, 'cell'], [/\bh1\(|\bh2\(/, 'hash'], [/\bover\(/, 'bnormal'], [/\blum\(/, 'luma'], [/\bstar\(/, 'stars']];
    /* 🪞 이미 있는 필터 60가지의 원리 (도련 12-22 '기본 필터도 원리를 알면 좋겠지') = 셰이더 글을 한 줄씩 나눠 '단계 노드' 로
       - 단계 하나 = 이름 붙인 값 하나 (변수) · 그 단계까지만 계산한 모습을 그림으로 (그 줄까지 자른 셰이더 + 보기) · 앞 단계에서 온 선
       - 단계 안 재료 = 칩 (누르면 🧩 툴의 ? 그림 창 = 밑바닥까지) · 맨 끝 = 결과 (진짜 필터) · 보기만 */
    const GT = /^(float|vec2|vec3|vec4|int|bool)\s+([\s\S]*)$/;
    function gsplit(b) {                                                       // 셰이더 글 → 맨 위 줄들 (괄호 안 ; 는 안 나눠요 · for · if 는 덩어리째)
        const R = []; let i = 0, cur = '';
        const blk = j => { let d = 0; for (let k = j; k < b.length; k++) { const c = b[k]; if (c === '{' || c === '(') d++; else if (c === '}' || c === ')') { d--; if (d === 0) return k; } } return b.length - 1; };
        const stmtEnd = j => { let d = 0; for (let k = j; k < b.length; k++) { const c = b[k]; if (c === '(' || c === '{' || c === '[') d++; else if (c === ')' || c === '}' || c === ']') d--; else if (c === ';' && d === 0) return k; } return b.length; };
        while (i < b.length) {
            while (i < b.length && /\s/.test(b[i])) i++; if (i >= b.length) break;
            const kw = /^(for|if)\s*\(/.exec(b.slice(i, i + 5)); if (kw) {
                let e = blk(i + b.slice(i).indexOf('(')); let k = e + 1; while (/\s/.test(b[k] || '')) k++;
                k = b[k] === '{' ? blk(k) + 1 : stmtEnd(k) + 1;
                while (true) { let m = k; while (/\s/.test(b[m] || '')) m++; if (!b.startsWith('else', m)) break; m += 4; while (/\s/.test(b[m] || '')) m++; if (b.startsWith('if', m)) { const e2 = blk(m + b.slice(m).indexOf('(')); m = e2 + 1; while (/\s/.test(b[m] || '')) m++; } k = b[m] === '{' ? blk(m) + 1 : stmtEnd(m) + 1; }
                R.push(b.slice(i, k).trim()); i = k; continue; }
            const e = stmtEnd(i); cur = b.slice(i, e).trim(); if (cur) R.push(cur); i = e + 1;
        }
        return R;
    }
    const topSplit = (x, ch) => { const R = []; let d = 0, s0 = 0; for (let k = 0; k < x.length; k++) { const c = x[k]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ch && d === 0) { R.push(x.slice(s0, k)); s0 = k + 1; } } R.push(x.slice(s0)); return R.map(v => v.trim()); };
    const idsOf = x => { const r = new Set(); x.replace(/(\.)?\b([A-Za-z_]\w*)\b(\s*\()?/g, (m, dot, id, call) => { if (!dot && !call) r.add(id); return m; }); return r; };
    const fnsOf = x => { const r = []; x.replace(/\b([A-Za-z_]\w*)\s*\(/g, (m, id) => { if (!r.includes(id)) r.push(id); return m; }); return r; };
    const HELPN = { ob: ['그림 가져오기', 'TEX'], obb: ['흐린 그림 가져오기', 'TEXL'], textureLod: ['흐린 그림 가져오기', 'TEXL'], texture: ['그림 가져오기', 'TEX'], sd: ['거리 지도', 'SD'], hh: ['볼록 지도', 'HH'], gd: ['가장자리 방향', 'SD'], nn: ['볼록한 면', 'HH'], vor: ['셀 (깨진 유리)', 'cell'], fb: ['구름 노이즈', 'cloud'], vn: ['값 노이즈', 'vnoise'], pn: ['줄 노이즈', 'vnoise'], h1: ['제멋대로 숫자', 'hash'], h2: ['제멋대로 숫자', 'hash'], pal: ['무지개 색', 'COLC'], spec: ['무지개 색', 'COLC'], over: ['겹치기', 'bnormal'], rot: ['돌리기 (행렬)', 'MAT'], lum: ['밝기', 'luma'], star: ['별', 'stars'], edge: ['둘레 흐림', 'SSTEP'], caus: ['물빛 무늬', 'SIN'], env: ['반사 무늬', 'SIN'], cell: ['칸 나누기', 'FLOOR'], ink: ['잉크 (어두운 곳)', 'SSTEP'], hill: ['언덕 모양', 'vnoise'], sky: ['하늘 색', 'MIX'], land: ['땅 색', 'MIX'], sin: ['왕복 (사인)', 'SIN'], cos: ['늦은 왕복 (코사인)', 'COS'], tan: ['치솟기', 'TAN'], atan: ['방향 (아크탄젠트)', 'ATAN'], fract: ['톱니', 'FRACT'], mod: ['되풀이', 'MOD'], floor: ['계단 내림', 'FLOOR'], ceil: ['계단 올림', 'CEIL'], step: ['스위치', 'STEP'], smoothstep: ['부드러운 스위치', 'SSTEP'], abs: ['접기', 'ABS'], sign: ['부호', 'SIGN'], min: ['작은 쪽', 'MIN'], max: ['큰 쪽', 'MAX'], clamp: ['범위 자르기', 'CLAMP'], mix: ['섞기', 'MIX'], pow: ['휘기', 'POW'], sqrt: ['제곱근', 'SQRT'], exp: ['확 커지기', 'EXP'], exp2: ['2의 거듭제곱', 'EXP2'], log: ['천천히 (로그)', 'LOG'], length: ['길이', 'LEN'], distance: ['두 점 거리', 'DIST'], dot: ['방향 맞춤 (내적)', 'DOT'], normalize: ['길이 1로', 'NORM'], reflect: ['반사', 'REFL'], refract: ['굴절', 'REFR'], vec2: ['위치 묶기', 'VEC2'], vec3: ['색 묶기', 'VEC4'], vec4: ['색 묶기', 'VEC4'], float: ['숫자로', 'INT'], int: ['정수로', 'INT'] };
    const MAT = { p: ['위치', 'UV', 'v'], v: ['위치', 'UV', 'v'], me: ['내 그림', 'GOM', 'c'], C: ['내 그림 색', 'GOM', 'c'], A: ['내 그림 투명', 'GOM', 'n'], d: ['거리 지도', 'SD', 'n'], T: ['시간', 'TIME', 'n'], ph: ['시간 (한 바퀴 각도)', 'TIME', 'n'], TM: ['시간', 'TIME', 'n'], Q: ['물결 촘촘', 'UNI', 'n'], A0: 0 };
    const opName = x => { x = x.trim(); const m = /^([A-Za-z_]\w*)\s*\(/.exec(x); if (m && HELPN[m[1]]) { let d = 0, k = x.indexOf('('); for (; k < x.length; k++) { if (x[k] === '(') d++; else if (x[k] === ')') { d--; if (!d) break; } } if (k >= x.length - 1) return HELPN[m[1]][0]; }
        const tops = topSplit(x, '?'); if (tops.length > 1) return '만약 (조건 ? 가 : 나)'; for (const [o, n] of [['+', '더하기'], ['-', '빼기'], ['*', '곱하기'], ['/', '나누기']]) { let d = 0; for (let k = 1; k < x.length; k++) { const c = x[k]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === o && d === 0 && !/[eE(,]/.test(x[k - 1])) return n; } } return m && HELPN[m[1]] ? HELPN[m[1]][0] : /^[\d.]/.test(x) ? '숫자' : '값 넣기'; };
    /* 필터 하나 → 단계들 { cards: [{ id, nm, sub, ty, v 볼 변수, i 앞 단계, f 재료 }], pre 자른 셰이더 만들기 } */
    function steps(k) {
        const K = EnvFx.KINDS[k]; if (!K) return null; let body, mk;
        const TY = { p: 'vec2', me: 'vec4', A: 'float', C: 'vec3', d: 'float' };
        if (K.gl) { body = K.gl; mk = (pre, v) => ({ gl: pre + `return VV(${v});`, pre: VVS }); }
        else {
            const F = EnvFx.fs().replace(/@M/g, K.k).replace(/@S/g, 0), m0 = F.indexOf('void main(){'), mainB = F.slice(m0 + 12), br = new RegExp('if\\(M==' + K.k + '(\\|\\|M==\\d)?\\)\\{|if\\(M==\\d\\|\\|M==' + K.k + '\\)\\{').exec(mainB);
            let bi, be; if (br) { bi = br.index + br[0].length; } else { let q = mainB.lastIndexOf('if(M=='); q = mainB.indexOf('{', q); let d2 = 1; for (q = q + 1; q < mainB.length && d2; q++) { if (mainB[q] === '{') d2++; else if (mainB[q] === '}') d2--; } bi = mainB.indexOf('else{', q) + 5; }
            let dd = 1; for (be = bi; be < mainB.length && dd; be++) { if (mainB[be] === '{') dd++; else if (mainB[be] === '}') dd--; } body = mainB.slice(bi, be - 1);
            const pre0 = mainB.slice(0, mainB.indexOf('if(M==1'));
            gsplit(pre0).forEach(s => { const g = GT.exec(s); if (g) topSplit(g[2], ',').forEach(x => { TY[x.split('=')[0].trim()] = g[1]; }); });
            mk = (pre, v) => ({ fs: F.slice(0, m0) + VVS + '\nvoid main(){' + pre0 + pre + `o=VV(${v});}`, ln: K.ln, sun: K.sun, mv: K.mv });
            Object.assign(MAT, { L: ['물 높이', 'UNI', 'n'], D: ['서 있는 위치', 'UV', 'v'], O: ['가운데', 'UV', 'v'], H: ['키', 'UNI', 'n'], hz: ['지평선', 'UNI', 'n'], dn: ['물 깊이', 'SD', 'n'], B: ['흐림', 'UNI', 'n'], SUN: ['해 위치', 'UV', 'v'] });
        }
        const S = gsplit(body), cards = [], last = {}; let n = 0;
        const dep = x => [...idsOf(x)].filter(id => last[id] != null).map(id => last[id]).filter((v, i, a) => a.indexOf(v) === i);
        const mats = x => [...idsOf(x)].filter(id => last[id] == null && MAT[id]).filter((v, i, a) => a.indexOf(v) === i);
        S.forEach((s, si) => {
            const pre = S.slice(0, si + 1).join(';') + ';', g = GT.exec(s), ret = /^return\s+([\s\S]*)$/.exec(s), fo = /^(for|if)\b/.exec(s);
            if (ret) { cards.push({ id: 'c' + (n++), nm: '결과', sub: '종이에 보이는 색', ty: 'vec4', fin: 1, i: dep(ret[1]), m: mats(ret[1]), f: fnsOf(ret[1]) }); return; }
            if (g) { topSplit(g[2], ',').forEach(dcl => { const e = dcl.indexOf('='), nm = dcl.slice(0, e < 0 ? dcl.length : e).trim(), ex = e < 0 ? '' : dcl.slice(e + 1); TY[nm] = g[1]; const c = { id: 'c' + (n++), nm: opName(ex), sub: nm, ty: g[1], v: nm, i: dep(ex), m: mats(ex), f: fnsOf(ex), mk: mk(pre, nm) }; cards.push(c); last[nm] = c.id; }); return; }
            const as = /^([A-Za-z_]\w*)(\.[xyzwrgba]+)?\s*([+\-*/]?=)(?!=)\s*([\s\S]*)$/.exec(s);
            if (as && TY[as[1]]) { const c = { id: 'c' + (n++), nm: (as[3] === '=' ? '' : { '+=': '더하기 · ', '-=': '빼기 · ', '*=': '곱하기 · ', '/=': '나누기 · ' }[as[3]]) + opName(as[4]), sub: as[1] + (as[2] || '') + ' 바꾸기', ty: TY[as[1]], v: as[1], i: dep(as[4] + (as[3] !== '=' || as[2] ? ' ' + as[1] : '')), m: mats(as[4]), f: fnsOf(as[4]), mk: mk(pre, as[1]) }; cards.push(c); last[as[1]] = c.id; return; }
            if (fo) { const out = []; s.replace(/\b([A-Za-z_]\w*)(\.[xyzwrgba]+)?\s*([+\-*/]?=)(?!=)/g, (m0, id) => { if (TY[id] && !out.includes(id) && last[id] != null) out.push(id); return m0; }); const isF = fo[1] === 'for', nl = isF ? (/<\s*(\d+)/.exec(s) || [])[1] : '';
                const c = { id: 'c' + (n++), nm: isF ? `반복 (for)${nl ? ' · ' + nl + '번' : ''}` : '만약 (if)', sub: out.length ? out.join(' · ') + ' 바꾸기' : '', ty: out.length ? TY[out[0]] : '', v: out[0] || '', i: dep(s), m: mats(s), f: fnsOf(s).filter(x => x !== 'for' && x !== 'if'), mk: out.length ? mk(pre, out[0]) : null, base: isF ? 'REP' : 'IF' }; cards.push(c); out.forEach(id => { last[id] = c.id; }); }
        });
        if (!cards.some(c => c.fin)) cards.push({ id: 'c' + (n++), nm: '결과', sub: '종이에 보이는 색', ty: 'vec4', fin: 1, i: Object.values(last).filter((v, i, a) => a.indexOf(v) === i).slice(-2), m: [], f: [] });
        return { K, cards };
    }
    const VVS = 'vec4 VV(float x){vec4 bm=ob(v,0.);vec3 b=mix(vec3(1.,.98,.99),bm.rgb/max(bm.a,.001),bm.a*.35);vec3 c=x>=0.?mix(b,vec3(.92,.38,.62),clamp(x,0.,1.)):mix(b,vec3(.38,.52,.92),clamp(-x,0.,1.));float w=max(fwidth(x)*24.,1e-4),s=exp2(ceil(log2(w))),f=abs(fract(x/s+.5)-.5)*s/max(fwidth(x),1e-5);c=mix(vec3(.3,.2,.4),c,smoothstep(.0,1.2,f)*.6+.4);return vec4(c,1.);}vec4 VV(int i){return VV(float(i));}vec4 VV(bool b){return VV(b?1.:0.);}vec4 VV(vec2 u){vec4 c=ob(u,0.);vec2 g=abs(fract(u/40.)-.5);float l=smoothstep(.44,.49,max(g.x,g.y))*.22;vec3 o=c.rgb+vec3(1.,.98,.99)*(1.-c.a);return vec4(mix(o,vec3(.4,.3,.62),l),1.);}vec4 VV(vec3 c){return vec4(clamp(c,0.,1.),1.);}vec4 VV(vec4 c){c=clamp(c,0.,1.);return vec4(min(c.rgb,c.aaa)+vec3(.98,.95,.96)*(1.-c.a),1.);}\n';
    let FV = null, FVN = 0;
    window.nodeFltHelp = function (k) {
        const N = NF(), h = H(), st = steps(k); if (!N || !st || !h) return; const old = document.getElementById('nfFlt'); if (old) old.remove(); if (FV) cancelAnimationFrame(FV.raf);
        const C = st.cards, lv = {}, byC = {}; C.forEach(c => { byC[c.id] = c; lv[c.id] = Math.max(0, ...c.i.map(x => (lv[x] || 0) + 1)); if (c.m.length && !c.i.length) lv[c.id] = Math.max(lv[c.id], 1); });
        const mats = [...new Set(C.flatMap(c => c.m))].filter(m => MAT[m]); const cols = {}; C.forEach(c => { (cols[lv[c.id]] = cols[lv[c.id]] || []).push(c); });
        const CWv = 150, RH = 240, pos = {}; mats.forEach((m, r) => { pos['m_' + m] = [24, 16 + r * 175]; }); const X0 = mats.length ? 24 + CWv + 70 : 24;
        Object.keys(cols).forEach(c => cols[c].forEach((x, r) => { pos[x.id] = [X0 + (+c) * (CWv + 70), 16 + r * RH]; }));
        const Wd = Math.max(...Object.values(pos).map(p => p[0])) + CWv + 20, Hd = Math.max(...Object.values(pos).map(p => p[1])) + RH + 10;
        const kOfTy = ty => ty === 'vec4' || ty === 'vec3' ? 'c' : ty === 'vec2' ? 'v' : 'n', OYf = 84;
        const srcs = c => [...c.m.map(m => 'm_' + m).filter(x => pos[x]), ...c.i.filter(x => byC[x])], colOf = x => x.startsWith('m_') ? KC[MAT[x.slice(2)][2]][0] : KC[kOfTy(byC[x].ty)][0];
        let W = ''; C.forEach(c => srcs(c).forEach((x, j) => { const A = [pos[x][0] + CWv + 2, pos[x][1] + OYf], B2 = [pos[c.id][0] - 2, pos[c.id][1] + PIN_Y(j)]; W += `<path d="M${A[0]} ${A[1]}C${A[0] + 40} ${A[1]} ${B2[0] - 40} ${B2[1]} ${B2[0]} ${B2[1]}" style="stroke:${colOf(x)}"/>`; }));
        const chips = c => c.f.map(f => HELPN[f] ? `<button type="button" class="nf-chip" data-fq="${HELPN[f][1]}">${esc(HELPN[f][0])}</button>` : '').join('') + (c.base ? `<button type="button" class="nf-chip" data-fq="${c.base}">${c.base === 'REP' ? '반복' : '만약'}</button>` : '');
        const cardH = (c, i) => { const kk = kOfTy(c.ty), col = c.fin ? ['#6f4f5c', '#fff1f5', '#4d2f3b'] : KC[kk] || KC['*'];
            return shell({ cls: 'ro nf-st' + (c.fin ? ' out' : ''), x: pos[c.id][0], y: pos[c.id][1], w: CWv, col, title: (c.fin ? '' : (i + 1) + '. ') + esc(c.nm), body: (c.mk || c.fin ? `<canvas data-fs="${c.id}" width="120" height="120" aria-hidden="true"></canvas>` : '<span class="nf-noimg">(안에서만 쓰는 값)</span>') + (c.sub ? `<small>${esc(c.sub)}</small>` : '') + `<div class="nf-chips">${chips(c)}</div>`,
                ins: srcs(c).map(x => ({ c: colOf(x), on: true })), out: c.fin ? null : { c: col[0], y: OYf } }); };
        const matH = m => { const x = MAT[m], col = KC[x[2]]; return shell({ cls: 'ro', at: `data-fq="${x[1]}" role="button"`, x: pos['m_' + m][0], y: pos['m_' + m][1], w: CWv, col, title: esc(x[0]), body: `<canvas data-fm="${m}" width="120" height="120" aria-hidden="true"></canvas><small>바깥 재료 · ${esc(m)}</small>`, out: { c: col[0], y: OYf } }); };
        const w = document.createElement('div'); w.id = 'nfFlt'; w.className = 'nf-help nf-fixed';
        w.innerHTML = `<div class="nf-hw"><div class="nf-hh"><b>${esc(st.K.n)}</b><span class="nf-path">원리 · 단계 ${C.length - 1}개</span><span class="nf-sp"></span><button type="button" data-hx="1" aria-label="닫기">✕</button></div><div class="nf-hbd"><p class="nf-h2">셰이더를 한 줄씩 나눈 단계예요 · 그림 = 그 단계까지 계산한 모습 · 칩을 누르면 그 재료를 그림으로 (밑바닥까지)</p><div class="nf-hg" style="width:${Wd}px;height:${Hd}px"><svg width="${Wd}" height="${Hd}">${W}</svg>${mats.map(matH).join('')}${C.map(cardH).join('')}</div><p class="nf-h2">🛠 필터 만들기에서 같은 재료로 직접 만들어 볼 수 있어요</p></div></div>`;
        document.body.appendChild(w);
        w.addEventListener('pointerdown', e => { const t = e.target; if (t === w || t.closest('[data-hx]')) { e.preventDefault(); w.remove(); if (FV) cancelAnimationFrame(FV.raf); FV = null; return; } const q = t.closest('[data-fq]'); if (q) { e.preventDefault(); if (!T) window.nodeToolOpen(); if (T) { w.remove(); if (FV) cancelAnimationFrame(FV.raf); FV = null; help(q.dataset.fq); } } });
        /* 그림 고리 (단계마다 그 줄까지 자른 셰이더 · 처음 볼 때 한 번 엮어요) */
        const L = h.layer(); if (!L) return; FV = { k, keys: {}, rr: 0 };
        const MV = { p: 'UV', v: 'UV', D: 'UV', O: 'UV', SUN: 'UV', me: 'GOM', C: 'GOM', A: 'ms', d: 'SD', dn: 'SD', T: 'TIME', ph: 'clock', TM: 'TIME' };
        const tick = () => { if (!document.getElementById('nfFlt') || !FV) return; FV.raf = requestAnimationFrame(tick); const now = performance.now(); if (now - (FV.last || 0) < 1000 / FPS) return; FV.last = now; if (idle() || document.hidden) return; const t = (now / 1000) % 1;
            const jobs = [...w.querySelectorAll('canvas[data-fs],canvas[data-fm]')].map(c => {
                if (c.dataset.fm) { const m = c.dataset.fm, g = { n: [{ id: 'g', t: 'GOM', i: [], p: [] }, { id: 'x', t: MV[m] || 'UNI', i: [], p: [] }, { id: 'out', t: 'OUT', i: ['x'], p: [] }], lit: true }, kk = N.kindOf(g, 'x'); return { c, g, key: N.reg(g, { id: 'x', k: m === 'ph' ? 'k' : kk === '*' ? 'nc' : kk === 'n' ? (N.uni(g, 'x') ? 'u' : 'nc') : kk }), st: 'm' + m }; }
                const sc = byC[c.dataset.fs]; let key = FV.keys[sc.id]; if (sc.fin) key = k; else if (!key && sc.mk) { key = 'f' + k + '~' + sc.id; if (!EnvFx.kind(key)) EnvFx.addKind(key, Object.assign({ k: 3000 + (FVN++), n: st.K.n, mv: st.K.mv, sec: st.K.sec || 1 }, sc.mk)); FV.keys[sc.id] = key; }
                return { c, g: null, key, st: 's' + sc.id }; });
            batch(jobs, h.img(L), t, w.querySelector('.nf-hbd').getBoundingClientRect()); };
        tick();
    };
})();
