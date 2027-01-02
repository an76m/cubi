/* 말랑달콤 다이어리 - js/abbook.js
   📒 스티커첩 책 : 상품 정보 · 받아 둔 책 · 불러오기 · 빼기
   쓰는 부품 : absave · basket · app · coll · abfloat · deskvol · drvchunk */

    /* ---------- 📒 스티커첩 (도련 10-25) : 종류 창 = [🧺 바구니 | 📒 스티커첩] 탭
       · 📒 바인더 = 종이째 포켓에 꽂기 (시트 수 · 한 쪽 포켓 = 그 바인더 상품) · 🤍 이형지북 = 한 칸씩 떼어 모으기 (20쪽 · 🏷️ 씰 · 😀 이모지 · 🧩 조각만)
       · 📒 정리하기(정리 책상) : 위 = 바구니 종이 한 줄 · 아래 = 바인더 포켓 / 이형지 → 끌어 놓거나 · 톡 고르고 톡 놓기
       · 이형지로 옮겨도 쓴 게 아니에요 (파일 없이 시트의 그 칸을 가리켜요 · 도련 11-21 · 다이어리에 붙일 때 사라져요 · js/ownalb.js ownRelBatch)
       · 바인더 · 이형지북도 🏪 기본상품점 → 📔 다이어리에서 받아 와야 내 것이 돼요 (공짜여도 받아서 가지고 · 칸이 차면 또 받아요 · 도련 10-25)
         → 처음부터 '받아서 가진 것을 쓰면 줄어든다'를 알게 해요 (처음 선물 · ＋ 버튼 없음)
       · 정리한 모습은 스티커목록의 스티커첩.json(암호화)에 저장 → 다른 기기에서도 그대로 ---------- */
    const bkAB = { drag: null, busy: false };
    /* 🤍 완료 전에 이형지북에 붙인 칸 = 시트 카드에서도 뗀 자리로 (도련 11-23 · 1423 : 📒 바인더에 꽂기로 갔다 오면 시트가 바구니로 돌아가며 뗀 자국 없이 처음 모습이었어요)
         ✔ 이 책 완료 전엔 목록(e.u)에 아직 없어요 → AB.rel · AB.relFly 에서 그 시트의 칸을 더해요 (그리기만 · 저장은 그대로 ✔ 때) */
    const abRelPend = id => (bkAB.relFly || []).concat(bkAB.rel || []).filter(o => o.src === id).map(o => o.k);
    /* ↩ 완료 전에 이형지북에서 떼어 시트 제자리로 돌려놓은 칸 (도련 11-23 · 1425 · 저장은 ✔ 이 책 완료 때 ownalb.js ownRelBack) : 이미 담긴 이형지북 스티커만 · 담기 전 것은 AB.rel 에서 빼요 */
    const abBackOps = () => (bkAB.backFly || []).concat(bkAB.back || []);
    const abBackCells = id => abBackOps().filter(o => o.s === id).map(o => o.c);
    const REL_KINDS = new Set(['seal', 'piece']);                              // 🤍 이형지북 = 떼어 붙이는 것만 (현실처럼 · 도련 11-23)
    const BD_KINDS = new Set(['seal', 'piece', 'paper', 'leaf']);              // 📒 스티커 바인더 = 종이째 꽂는 것 (씰 · 조각 · 모조지 · 속지 · 도련 11-23 · 마테 · 떡메 · 메모지는 안 넣어요)
    const abSortOk = k => BD_KINDS.has(k) || REL_KINDS.has(k);                // 📚 스티커 정리를 할 수 있는 종류
    /* 🧁 📒 스티커바인더 · 🤍 이형지북 = 서버 상품 (상품공방 '스티커바인더' · '이형지북' · 도련 11-04 : 상품 하나 = 디자인 하나 · 디자인이 늘어도 코드는 그대로)
       가진 책마다 pid = 그 디자인 상품 id (색 · 포켓 · 쪽수를 id 로 찾아요 · 서버 상품 그대로) */
    const AB_BDP = [], AB_RL = [];                                             // 🧁 서버 상품 그대로 (abBuild)
    function abBuild() {
        AB_BDP.length = 0; AB_RL.length = 0;
        const okC = v => /^#[0-9a-f]{6}$/i.test(v || ''), okN = v => +v > 0;     // 🔎 이름 · 색 · 포켓 · 장수 · 쪽수 = 상품 그대로 (빠지면 안 나와요)
        (window.prodList ? prodList('스티커바인더') : []).forEach(x => { if (Array.isArray(x.P.색) && okC(x.P.색[0]) && okC(x.P.색[1]) && okN(x.P.포켓) && okN(x.P.장수)) AB_BDP.push(x); else console.warn('🧁 스티커바인더 속성이 모자라요 :', x.id); });
        (window.prodList ? prodList('이형지북') : []).forEach(x => { if (okN(x.P.포켓) && okN(x.P.쪽수)) AB_RL.push(x); else console.warn('🧁 이형지북 속성이 모자라요 :', x.id); });
    }
    abBuild();
    if (window.prodHook) prodHook(abBuild);                                   // 📦 내 실물 (js/mine.js)
    const abBdP = b => AB_BDP.find(x => x.id === b.pid) || AB_BDP[0];         // 그 바인더 상품
    const abRlP = r => AB_RL.find(x => x.id === (r && r.pid)) || AB_RL[0];    // 그 이형지북 상품
    /* 📁 표지 = 그 상품의 표지.svg (도련 11-18 · 스티커바인더 · 이형지북도 다이어리처럼 · 앱은 깔기만) → css --abf · 책상 위 권 --dyv-img */
    const abFace = (t, x, k) => { const P = t === 'bd' ? abBdP(x || {}) : abRlP(x), u = P && P.u && P.u.표지, wh = P && P.wh && P.wh.표지; return u && wh ? +wh[0] >= 100 ? `url("${u}") center / 100% 100% no-repeat` : `url("${u}") 0 0 / ${(+wh[0] * (k || 1)).toFixed(1)}px ${(+wh[1] * (k || 1)).toFixed(1)}px repeat` : 'none'; };
    const abRlCol = r => { const c = ((abRlP(r) || {}).P || {}).색; return Array.isArray(c) && /^#[0-9a-f]{6}$/i.test(c[0] || '') && /^#[0-9a-f]{6}$/i.test(c[1] || '') ? c : ['#cbb8ec', '#b7a2dd']; };   // 🤍 이형지북 겉 · 테두리 색 (상품 값)
    const abPer = b => +abBdP(b).P.포켓;                                       // 한 쪽 포켓 수 = 상품 '포켓'
    const abRelCap = r => { const p = abRlP(r); return p ? +p.P.포켓 : 0; };
    /* 📏 📒 🤍 한 쪽 종이 규격 [가로, 세로] mm = 그 상품 '규격' (상품공방 · 도련 11-16) → 책상 위 크기 · 펼친 쪽 · 정리 책상 모두 */
    const abMmOf = (t, x) => { const p = x ? (t === 'rl' ? abRlP(x) : abBdP(x)) : null; return (p && MK.mmOf(p.P.mm)) || MK.mmOf('105×148'); };
    const abCurMm = () => { const t = bkB.free ? bkB.free.t : bkB.view === 'rl' ? 'rl' : 'bd', x = bkB.free ? bkB.free.x : t === 'rl' ? abRlOf(bkB.cur) : abBdOf(bkB.cur); return abMmOf(t, x); };
    const abMine = arr => (arr || []).filter(x => x.k === bkB.kind);
    const abCol = b => abBdP(b).P.색.slice(0, 2);                              // 그 바인더 디자인 색 [겉, 테두리]
    /* 📥 받은 📒 스티커바인더 · 🤍 이형지북 (도련 11-08) : 샵 · 처음 선물로 받으면 종류 없이 이 목록에 → 스티커 창(📒 정리하기)에서 📥 불러오면 그 종류 스티커첩.json 으로 옮겨요
         · 저장 = 소품 · 문구와 같은 목록 파일 (🔐 말랑달콤 / 빈스티커첩 / 목록.json 두 칸 · 목록_백업.json · 받은 것 파일은 섞여요 (종류 = 상품) · js/drive.js esown · 💤 쓸 때 읽어요)
         · 한 줄 { id, pid : 상품, n : 시트 수 · 쪽수, lb : 라벨, at, from : basic 샵 · gift 처음 선물 · back 되돌린 것, c : 원본 파일 }
         · 📦 실제 책처럼 (도련 11-08 · 소품 · 문구와 같아요) : 🏪 샵에서 받으면 목록 한 줄 + 원본 파일 종류_상품번호-시각무작위.json (🔐 · js/coll.js ofAdd) · 🎁 처음 선물 = 목록에만
           📥 불러오면 화면에만 · ✔ 완료 때 그 종류(씰 · 조각 …) 스티커첩N.json 에 적히고 → 이 폴더에서는 목록 한 줄 · 원본 파일 둘 다 지워요 (도련 11-21 · abLoadFree · abLoadsCommit)
           ↩ 빼면 스티커첩에서 지우고 → 이 폴더에 목록 한 줄 · 원본 파일을 다시 만들어요 · 목록이 없어지면 백업 → 원본 파일들로 되살려요
         · 빈 책(꽂은 것 · 붙인 것이 없는 책)만 ↩ 빼기 = 이 목록으로 돌아와요 · 책상 위 종류 없는 책 톡 = 안내만 */
    const bkFR = { bd: { key: 'diary_sbd_own', l: 'malang_sbd_own', w: 'esown', get dir() { return DIRS.emptyBook; } }, rl: { key: 'diary_rlb_own', l: 'malang_rlb_own', w: 'esown', get dir() { return DIRS.emptyBook; } } };   // 📥 빈스티커첩 한 폴더 (도련 11-08)
    const frOnline = () => typeof drive !== 'undefined' && drive.ready && !drive.guest;
    function frAll(t) { const v = typeof prefGet === 'function' ? prefGet(bkFR[t].key, bkFR[t].l) : null; return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string' && x.id && typeof x.pid === 'string') : []; }
    function frSet(t, L) { prefSet(bkFR[t].key, bkFR[t].l, (L || []).filter(Boolean)); }
    let bkFrP = null, frGen = -1;
    function frReady() {                                                     // 💤 처음 쓸 때 한 번 읽어요 (없어졌으면 그 폴더 백업에서 · 🆕 처음 온 다꾸러 = 찾지 않아요 · js/dyown.js dymReady 와 같아요)
        if (!frOnline()) return Promise.resolve(true);
        if (bkFrP && frGen === drive.gen) return bkFrP;
        const gen = frGen = drive.gen;
        bkFrP = (async () => {
            for (const t of ['bd', 'rl']) {
                const w = bkFR[t].w;
                if (drive.newbie && !drive.lazyOn.has(w)) { drive.lazyOn.add(w); (drive.keyNone = drive.keyNone || new Set()).add(w); }
                await keyFileLoad(w);
                if (gen !== drive.gen) return false;
                if (prefGet(bkFR[t].key, bkFR[t].l) === null && keyMade(w) && window.ofScan) {   // 🛟 목록이 없어졌으면 이 폴더의 원본 파일(받은-)들로 (샵에서 받은 책만 · 선물은 파일이 없어요)
                    const fs = await ofScan(bkFR[t].dir).catch(() => null);
                    if (gen !== drive.gen) return false;
                    if (fs && fs.length && prefGet(bkFR[t].key, bkFR[t].l) === null) { const P = t === 'bd' ? AB_BDP : AB_RL; frSet(t, fs.map(f => { const p = P.find(x => x.id === f.id); return p ? { id: f.u, pid: p.id, n: +(t === 'bd' ? p.P.장수 : p.P.쪽수), lb: '', at: Date.now(), from: 'basic', c: f.c } : null; }).filter(Boolean)); }
                }
            }
            return true;
        })();
        bkFrP.catch(e => { console.warn('📥 받은 스티커첩 목록', e); if (frGen === gen) bkFrP = null; });
        return bkFrP;
    }
    /* 📒 🤍 새 책 id = 종류 앞머리-받은 한국 시각 14자리 (sbd 스티커바인더 · rlb 이형지북 · 상품 id 와 같은 규칙 · js/util.js idStamp · 도련 11-15) */
    const frNew = (t, pid, from) => { const P = (t === 'bd' ? AB_BDP : AB_RL).find(x => x.id === pid); return { id: idStamp(t === 'bd' ? 'sbd' : 'rlb'), pid: P.id, n: +(t === 'bd' ? P.P.장수 : P.P.쪽수), lb: '', at: Date.now(), from }; };
    /* 🏪 기본상품점에서 받기 = 종류 없이 📥 받은 목록에 (도련 11-08 · 예전엔 넣을 서랍을 골랐어요) */
    async function abTakeTool(t, pid) {
        await frReady();
        const o = frNew(t, pid, 'basic');
        if (window.ofAdd) { const c = await ofAdd(bkFR[t].dir, { u: o.id, id: o.pid, from: 'basic' }); if (c) o.c = c; }   // 📦 원본 파일 종류_상품번호-시각무작위.json (소품 · 문구처럼 · 게스트는 목록만)
        window.abLastGiven = { id: o.id, t: Date.now() };
        if (window.shopBagOn && shopBagOn() && window.dkBagHold) dkBagHold(o.id);   // 🛍️ 봉투 카드가 이 책을 기억해요
        frSet(t, frAll(t).concat([o]));
        if (window.dkDeskBooks) dkDeskBooks(true);                               // 📔 책상에도 (종류 없는 책)
        return o.id;
    }
    /* 🚛 📥 받아 둔 책 (종류 없는 빈 책) 버리기 (도련 11-23 · 1420 · 🗄️ 📒 스티커첩 서랍 🗑 버리기 · js/deskbook.js) : 목록 줄 + 원본 파일 종류_상품번호-시각무작위.json 을 지워요
         · 스티커 정리에 쓰는 책(종류 서랍 스티커첩)은 여기 없어요 → 정리에서 ↩ 빼기(빈 책만)로 이 목록에 돌린 뒤 버려요 */
    window.abFreeHas = async id => { await frReady(); return ['bd', 'rl'].some(t => frAll(t).some(x => x.id === id)); };
    window.abFreeBin = async ids => {
        await frReady();
        for (const t of ['bd', 'rl']) {
            const L = frAll(t), out = L.filter(x => ids.includes(x.id)); if (!out.length) continue;
            frSet(t, L.filter(x => !ids.includes(x.id)));
            out.forEach(x => { if (x.c && window.ofDel) ofDel(bkFR[t].dir, x.c, x.pid); });
        }
    };
    window.abDeskList = async () => {
        if (!window.ownAlbumGet || !(window.ownMode && ownMode())) return [];
        try { await frReady(); } catch (e) {}                                     // 📥 받아 둔 책 목록 먼저 (스티커첩을 못 읽어도 · 도련 11-23)
        let a; try { a = await ownAlbumGet(); } catch (e) { return []; }
        const ids = new Set((a.bd || []).map(b => b.id).concat((a.rl || []).map(r => r.id)));   // 불러오다 멈춰 두 곳에 있으면 = 스티커첩 쪽 (📥 목록 것은 안 보여요)
        const free = frAll('bd').filter(x => !ids.has(x.id)).map(b => ({ id: b.id, t: 'bd', k: '', lb: b.lb || '', col: abCol(b), pid: (abBdP(b) || {}).id || '', mm: abMmOf('bd', b), face: abFace('bd', b) })).concat(frAll('rl').filter(x => !ids.has(x.id)).map(r => ({ id: r.id, t: 'rl', k: '', lb: r.lb || '', col: abRlCol(r), pid: (abRlP(r) || {}).id || '', mm: abMmOf('rl', r), face: abFace('rl', r) })));   // 📥 종류 없는 책 (도련 11-08)
        return (a.bd || []).map(b => ({ id: b.id, t: 'bd', k: b.k, lb: b.lb || '', col: abCol(b), pid: (abBdP(b) || {}).id || '', mm: abMmOf('bd', b), face: abFace('bd', b) })).concat((a.rl || []).map(r => ({ id: r.id, t: 'rl', k: r.k, lb: r.lb || '', col: abRlCol(r), pid: (abRlP(r) || {}).id || '', mm: abMmOf('rl', r), face: abFace('rl', r) })), free);
    };
    window.abOpenAt = (k, v, id) => abSortRise(v, k, id);                     // 🪑 책상의 책 = 📔 다이어리처럼 떠오르며 스티커정리모드로 (js/absort.js · 도련 01-02)
    function abGoShelf() { openShelf(); shOpenKind('tool'); }
    /* 정리한 종이는 바구니에서 빠져요 */
    /* 🛍️ 봉투 속 (💻 📲 책상 · 도련 11-02) : 꺼내기 전 = 보이지 않아요 · 저장은 하나씩 고치는 방식이라 보이는 것만 걸러도 안전해요 */
    const bkHold = () => window.deskBagHold ? deskBagHold() : null;
    function bkUnbag(a) {
        const H = bkHold(); bkB.bagAl = { bd: [], rl: [] }; if (!H || !H.b.size) return a;
        ['bd', 'rl'].forEach(t => { bkB.bagAl[t] = (a[t] || []).filter(b => H.b.has(b.id)); a[t] = (a[t] || []).filter(b => !H.b.has(b.id)); });
        return a;
    }
    /* 📥 받아 둔 책 (종류 없는 · 봉투에서 꺼낸 것만) → 이 서랍으로 불러오기 · 빈 책 ↩ 빼기 (도련 11-08) */
    const abFreeOk = t => (t === 'bd' ? BD_KINDS : REL_KINDS).has(bkB.kind);
    const abFreeIn = t => { const H = bkHold(), have = new Set(((bkB.album || {})[t] || []).map(x => x.id)); return frAll(t).filter(x => !have.has(x.id) && (t === 'bd' ? AB_BDP : AB_RL).some(p => p.id === x.pid)); };
    const abFreeList = t => { const H = bkHold(); return abFreeOk(t) ? abFreeIn(t).filter(x => !(H && H.b && H.b.has(x.id))) : []; };
    const abFreeBag = t => { const H = bkHold(); return abFreeOk(t) && abFreeIn(t).some(x => H && H.b && H.b.has(x.id)); };
    function abFreeHtml(t) {
        const L = abFreeList(t); if (!L.length) return '';
        return `<div class="ab-free">${L.map(x => abBookBtn(t, x, `abLoadFree('${t}','${bkEsc(x.id)}')`, t === 'bd' ? x.n + '장' : x.n + '페이지')).join('')}</div>`;
    }
    function abBookBtn(t, x, go, sub) {                                       // 📒 🤍 책 하나 = 동그란 버튼 (📥 불러오기 · 🪑 작업대에 올리기 같이)
        const P = (t === 'bd' ? AB_BDP : AB_RL).find(p => p.id === x.pid), c = t === 'bd' ? abCol(x) : ['#f6f2fb', '#c9b8e6'];
        return `<button type="button" class="ab-freeb" onclick="${go}"><i class="ab-chip${t === 'rl' ? ' rl' : ''}" style="--c1:${c[0]};--c2:${c[1]}"></i><b>${bkEsc(x.lb || (P && P.P.이름) || (t === 'bd' ? '바인더' : '이형지북'))}</b><small>${sub}</small></button>`;
    }
    /* 📚 책 고르기 하나 (도련 11-23 '글씨 · 덧붙은 기능 싫어요' · 위 종류 ▾ 메뉴에만) : 표지 + 짧은 이름만
         · 이 서랍 책 = 톡 = 작업대에 올려요 (분홍 테두리 = 지금 작업대) · 📥 받아 둔 빈 책 = 분홍 점 · 톡 = 이 서랍으로 불러와 올려요
         · 빈 책 길게 누르기 = 서랍에서 빼기 (받아 둔 책으로 · 예전 ↩ 빼기 버튼) */
    function abBookGrid(t) {
        const D = bkB.desk, cur = D ? D[t] : '', mine = abMine(t === 'bd' ? bkB.album.bd : bkB.album.rl), free = abFreeList(t);
        const nm = x => { const P = (t === 'bd' ? AB_BDP : AB_RL).find(p => p.id === x.pid); return x.lb || String((P && P.P.이름) || '').replace(/^스티커\s*/, '') || (t === 'bd' ? '바인더' : '이형지북'); };   // 짧게 ('스티커 바인더' → '바인더')
        const one = (x, f) => { const c = t === 'bd' ? abCol(x) : abRlCol(x);
            return `<button type="button" class="abm-bk${!f && x.id === cur ? ' on' : ''}${f ? ' new' : ''}" data-t="${t}" data-id="${bkEsc(x.id)}"${f ? ' data-free="1"' : ''} onclick="abBkGo(this)" onpointerdown="abBkHold(this, event)"><i style="--c1:${c[0]};--c2:${c[1]}"></i><span>${bkEsc(nm(x))}</span></button>`; };
        const h = mine.map(x => one(x, false)).concat(free.map(x => one(x, true))).join('');
        return h ? `<div class="abm-books">${h}</div>` : '';
    }
    function abBkGo(el) {
        if (el.dataset.held) { delete el.dataset.held; return; }               // 길게 눌렀어요 = 빼기 쪽
        const x = bkBq('abKMenu'); if (x) x.remove();
        if (el.dataset.free) abLoadFree(el.dataset.t, el.dataset.id); else abPlace(el.dataset.t, el.dataset.id);
    }
    function abBkHold(el, ev) {
        if (el.dataset.free) return;
        const t = el.dataset.t, x = (t === 'bd' ? bkB.album.bd : bkB.album.rl).find(o => o.id === el.dataset.id);
        if (!x || (t === 'bd' ? Object.keys(x.p || {}).length : (x.it || []).length)) return;   // 빈 책만
        const x0 = ev.clientX, y0 = ev.clientY;
        const stop = () => { clearTimeout(tm); document.removeEventListener('pointerup', stop, true); document.removeEventListener('pointercancel', stop, true); document.removeEventListener('pointermove', far, true); };
        const far = e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > DK_FAR) stop(); };
        const tm = setTimeout(async () => {
            stop(); el.dataset.held = '1'; buzz(12);
            const nm = t === 'bd' ? '바인더' : '이형지북';
            if (await showAsk(`이 빈 ${nm}${t === 'bd' ? '를' : '을'} 서랍에서 뺄까요?`, '빼기', '아니요')) { const m = bkBq('abKMenu'); if (m) m.remove(); abReturnFree(t, x.id); }
        }, 600);
        document.addEventListener('pointerup', stop, true); document.addEventListener('pointercancel', stop, true); document.addEventListener('pointermove', far, true);
    }
    function abPlace(t, id) { const D = bkB.desk; if (!D) return; D[t] = id; if (t === 'bd') bkB.pg = 0; else D.rpg = 0; bkView(); }
    function abFreeOpen(t) {                                                  // 📥 불러오기 창 (책이 있을 때 다른 책을 더)
        const nm = t === 'bd' ? '바인더' : '이형지북', fr = abFreeHtml(t);
        if (fr) showMsg(`<b>📥 받아 둔 ${nm}</b><br><small style="color:#777;">톡 = 이 서랍 ${nm}로 불러와요</small>${fr}`);
        else if (abFreeBag(t)) showMsg(`🛍️ ${nm}${t === 'bd' ? '가' : '이'} 아직 책상 위 봉투에 있어요.<br><small style="color:#777;">봉투에서 꺼내 책상에 놓으면 불러올 수 있어요</small>`);
        else showMsg(`받아 둔 ${nm}${t === 'bd' ? '가' : '이'} 없어요.<br><button type="button" class="btn bk-again" onclick="closeMsg();abGoShelf()">🏪 기본상품점에서 받아 오기</button>`);
    }
    /* 📥 불러오기 = 화면에만 (도련 11-21 '불러오기만 해도 드라이브에서 파일이 옮겨져요 · 아무 일도 안 일어나기를') : AB.loads 에 적어 두고 책을 이 서랍 스티커첩에 얹어요
         · 드라이브 = ✔ 완료 때 (abFlush · 스티커첩에 더하기 + 📥 목록에서 빼기 + 원본 파일 지우기) · 이 기기 = 꽂거나 붙인 뒤 임시보관할 때만 (불러오기만 = 바뀐 것 아님)
         · 불러오기만 하고 닫으면 = 없던 일 (abLoadsDrop) · 그냥 닫기 = 마지막 임시보관 때로 */
    bkAB.loads = [];                                                              // [{ t, k, x : 📥 목록 한 줄 }]
    const abLoadBook = (t, k, x) => t === 'bd' ? { id: x.id, k, lb: x.lb || '', pid: x.pid, n: x.n, p: {} } : { id: x.id, k, lb: x.lb || '', pid: x.pid, n: x.n, it: [] };
    function abLoadsShow() {                                                    // 아직 완료 전 불러온 책을 이 서랍 스티커첩에 얹어요 (다시 그릴 때마다)
        if (!bkB.album) return;
        bkAB.loads.filter(l => l.k === bkB.kind).forEach(l => { const L = l.t === 'bd' ? bkB.album.bd : bkB.album.rl; if (!L.some(b => b.id === l.x.id)) L.push(abLoadBook(l.t, l.k, l.x)); });
    }
    function abLoadsDrop() {                                                    // 불러오기만 하고 닫았어요 = 없던 일 (화면에서도 빼요)
        if (!bkAB.loads.length) return;
        const ids = new Set(bkAB.loads.map(l => l.x.id)); bkAB.loads = [];
        if (bkB.album) { bkB.album.bd = (bkB.album.bd || []).filter(b => !ids.has(b.id)); bkB.album.rl = (bkB.album.rl || []).filter(b => !ids.has(b.id)); }
        if (bkB.desk) { if (ids.has(bkB.desk.bd)) bkB.desk.bd = ''; if (ids.has(bkB.desk.rl)) bkB.desk.rl = ''; }
        abSplit();
    }
    async function abLoadFree(t, id) {
        try { if (window.closeMsg && document.querySelector('#customAlertModal[style*="flex"]')) closeMsg(); } catch (e) {}
        const k = bkB.kind; if (!abFreeOk(t) || !window.ownAlbum) return;
        await frReady().catch(() => {});
        const x = frAll(t).find(o => o.id === id); if (!x) { bkView(); return; }
        const ld = bkAB.loads.find(l => l.x.id === id); if (ld) ld.k = k; else bkAB.loads.push({ t, k, x: Object.assign({}, x) });
        abLoadsShow();
        const o = (t === 'bd' ? bkB.album.bd : bkB.album.rl).find(b => b.id === id);
        if (bkB.desk && o) { bkB.desk.mode = t; if (t === 'bd') { bkB.desk.bd = o.id; bkB.pg = 0; } else { bkB.desk.rl = o.id; bkB.desk.rpg = 0; } }
        abSplit(); bkView();
    }
    async function abLoadsCommit() {                                            // ✔ 완료 때 : 스티커첩에 더한 뒤 (abFlush 안에서 같이) → 📥 목록에서 빼고 → 원본 파일 지우기
        const done = bkAB.loads.slice(); if (!done.length) return;
        await frReady();
        done.forEach(l => frSet(l.t, frAll(l.t).filter(b => b.id !== l.x.id)));
        done.forEach(l => { if (l.x.c && window.ofDel) ofDel(bkFR[l.t].dir, l.x.c, l.x.pid); });
        bkAB.loads = bkAB.loads.filter(l => !done.includes(l));
        if (window.dkDeskBooks) dkDeskBooks(true);
    }
    async function abReturnFree(t, id) {                                       // ↩ 빈 책만 📥 받은 목록으로 돌려보내요
        const L = t === 'bd' ? bkB.album.bd : bkB.album.rl, x = L.find(o => o.id === id); if (!x) return;
        if (bkAB.loads.some(l => l.x.id === id)) {                               // 📥 완료 전에 불러온 책 = 드라이브엔 아직 없어요 → 화면에서만 빼요
            if ((t === 'bd' ? Object.keys(x.p || {}).length : (x.it || []).length)) { showMsg('스티커가 들어 있는 책은 뺄 수 없어요.<br><small style="color:#777;">다 꺼내서 빈 책이 되면 뺄 수 있어요</small>'); return; }
            bkAB.loads = bkAB.loads.filter(l => l.x.id !== id); L.splice(L.indexOf(x), 1);
            if (bkB.desk) { if (t === 'bd') bkB.desk.bd = ''; else bkB.desk.rl = ''; }
            abSplit(); bkView(); return;
        }
        const empty = o => t === 'bd' ? !Object.keys(o.p || {}).length : !(o.it || []).length;
        if (!empty(x)) { showMsg('스티커가 들어 있는 책은 뺄 수 없어요.<br><small style="color:#777;">다 꺼내서 빈 책이 되면 뺄 수 있어요</small>'); return; }
        if (abDirty()) { showMsg('정리한 것을 먼저 ✔ 완성으로 저장해 주세요.<br><small style="color:#777;">그다음 빈 책을 뺄 수 있어요</small>'); return; }   // 드라이브 책과 화면 책이 같을 때만 (도련 11-15)
        abToast('빼는 중', 'on');
        try {
            await frReady();
            const line = { id: x.id, pid: x.pid, n: x.n, lb: x.lb || '', at: Date.now(), from: 'basic', back: 1 };   // ↩ 돌아온 책 = 분류는 그대로(지금은 모두 무료) + back (도련 11-09)
            if (window.ofAdd) { const c = await ofAdd(bkFR[t].dir, { u: x.id, id: x.pid, from: 'basic', back: 1 }); if (c) line.c = c; }   // 📦 원본 파일을 다시 만들어요 (게스트는 목록만)
            frSet(t, frAll(t).filter(o => o.id !== id).concat([line]));          // ① 📥 목록에 먼저
            await ownAlbum(a => { const M = t === 'bd' ? a.bd : a.rl, i = M.findIndex(o => o.id === id); if (i >= 0 && empty(M[i])) M.splice(i, 1); }, [bkB.kind]);   // ② 그다음 스티커첩에서 빼요
            const i = L.findIndex(o => o.id === id); if (i >= 0) L.splice(i, 1);
            if (bkB.desk) { if (t === 'bd') bkB.desk.bd = ''; else bkB.desk.rl = ''; }
            abSplit(); bkView(); bkB.sig = bkSig(); abToast('뺐어요', 'ok');
            if (window.dkDeskBooks) dkDeskBooks(true);
        } catch (e) { abToast('', 'off'); abErr(e); }
    }
    const bkPlaced = a => { const placed = new Set(); (a.bd || []).forEach(b => Object.values(b.p || {}).forEach(id => placed.add(id))); (a.rl || []).forEach(r => (r.it || []).forEach(t => placed.add(t.s))); return placed; };   // 📒 스티커첩에 꽂은 종이 (서랍에 없어요 · abSplit · 🔍 bkSeeCards)

        window.abMmOf = abMmOf; window.abRelCap = abRelCap; window.abTakeTool = abTakeTool; window.abFreeOpen = abFreeOpen; window.abLoadFree = abLoadFree; window.abReturnFree = abReturnFree; window.abGoShelf = abGoShelf;
        window.abPlace = abPlace; window.abBkGo = abBkGo; window.abBkHold = abBkHold;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['abbook'] = true;
