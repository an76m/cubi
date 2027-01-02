/* 말랑달콤 다이어리 - js/basket.js
   🧺 내 바구니 창 : 종류 표(BK_KINDS) · 열기 · 그리기 · 공유 · 버리기
   쓰는 부품 : absave · abbook · deskgd · shop · absort · app · bkopen */

/* 🧺 내 바구니 · 🏪 기본상품점 (도련 10-25 · 유한 스티커 · 저장 · 쓰기는 js/own.js)
   - ✨ 스티커 창 → 🧺 내 바구니 : 종류 아이콘 8개 → 종류마다 바구니 하나 (도련 10-25 · 온갖 종류가 한데 섞이지 않게) · 위에서 내려다본 바구니
   - 바구니 안 : 받거나 만든 스티커 종이가 마구 쌓여요 (정리 · 카테고리 · 찾기 · 이름 없음 = 진짜 바구니처럼)
       · 종이는 살짝 기울고 겹쳐 쌓여요 · 새로 들어온 종이가 맨 위
       · 종이를 끌면 옆으로 치워져요(맨 위로) → 아래 깔린 종이를 찾아요 (🔀 뒤적이기는 도련 10-25 지움)
       · 종이를 톡 = 그 종이가 하얀 떼는 창으로 나와요 (뗀 자리는 비어 있어요 · js/stickerpeel.js) → 붙이면 그 칸은 영원히 사라져요
       · 다 쓴 종이는 바구니에서 사라져요 · 종이 자리 · 쌓인 순서는 이 기기에만 기억 (localStorage · 드라이브에 쓰지 않아요)
       · 화면에는 맨 위 BK_MAX 장만 그려요 (수백 장이어도 버벅이지 않게)
       · 나중에 🗂️ 바인더 · 바구니 · 라벨을 사서 정리하는 기능을 이 위에 얹어요 (도련 10-25)
   - ✨ 스티커 창 → 🏪 기본상품점 : 종류 아이콘 8개 → 그 종류의 기본상품점 창 (카테고리 · 이름 없이 · 새로 들어온 것이 맨 앞 · 도련 10-25)
       · 🔍 확대 = 그 스티커 전체 모습 + 아래 🧺 받기
       · [🧺 받기] = 그 스티커 종이를 새로 한 장 받아 바구니로 (공짜 · 몇 번이든 · 같은 스티커도 받을 때마다 새 종이 · 도련 10-25)
   - 모든 종류 (10-25) : 🏷️ 씰 · 😀 이모지(씰로 떼요) · 🧩 조각 · 📄 모조지 · 🎀 테이프 · 📝 메모지 · 🧻 떡메 · 📃 속지 (+ 🎁 캡슐 선물)
       · 바구니 카드 모양 = 종류마다 (씰 종이 · 테이프 롤 · 떡메 묶음 · 메모지 묶음 · 속지 한 장 …) · 남은 양은 두께로만 보여요 (숫자 없이)
       · 종이를 톡 = 종류마다 원래 연출로 (씰 · 조각 봉투 · 모조지 · 떡메 묶음) / 테이프 · 메모지 · 속지는 페이지에 바로 놓여요
   ※ 이 파일이 없어도 다이어리는 정상 동작 (스티커 창의 두 칸만 안 열려요) */

    const bkBq = id => document.getElementById(id);
    const bkEsc = htmlEsc;   // 🧰 js/util.js
    const BK_LAY = 'malang_bk_lay', BK_MAX = 150;
    const bkB = { list: [], all: [], kind: '', view: 'bin', cur: '', pg: 0, desk: null, album: null, byId: new Map(), opening: '', lay: null, drag: null, top: 0 };   // list = 지금 연 바구니(한 종류) · all = 모든 종이
    const BK_KINDS = window.BK_KINDS = { seal: '씰스티커', piece: '조각스티커', paper: '모조지스티커', tape: '마스킹테이프', tk: '떡메모지', leaf: '속지', memo: '메모지' };   // 😀 이모지 칸은 없앴어요 (도련 11-02 · 기기 이모지 그림 저작권)
    const bkKindOf = e => e.b || e.k;                                        // 들어갈 바구니 (😀 이모지는 b · 🎁 캡슐 = 씰)
    const bkVis = id => { const m = bkBq(id); return !!m && m.style.display === 'flex'; };
    /* 📱 폰 = 톡 해서 꺼내요 (끌어내기 없음) · 💻 PC · 패드 = 바구니 밖으로 끌어내요 (톡 = 안 꺼내요) (도련 11-05)
       폰인지 = js/uimode.js UI.phone() (html.is-phone 도 거기서) */

    /* ---------- 종이 자리 (이 기기에만 : { o : [아래 → 위 id], p : { id : [x, y, 기울기] } }) ---------- */
    const bkWho = () => (window.ownMode && ownMode() === 'mem') ? 'guest' : ((typeof COLL !== 'undefined' && COLL.who) || 'me');
    function bkLay() {
        if (bkB.lay && bkB.lay.w === bkWho()) return bkB.lay;
        let all = lsGet(BK_LAY, {}) || {};   /* 🧰 js/util.js */
        const L = all[bkWho()] || {};
        bkB.lay = { w: bkWho(), o: Array.isArray(L.o) ? L.o : [], p: L.p && typeof L.p === 'object' ? L.p : {} };
        return bkB.lay;
    }
    function bkLaySave() {
        const L = bkLay(), ids = new Set(bkB.all.map(e => e.id));
        L.o = L.o.slice(-5000); const keep = new Set(L.o.concat([...ids])); Object.keys(L.p).forEach(id => { if (!keep.has(id)) delete L.p[id]; });   // 다 쓴 종이는 잊어요 (목록이 종류마다라 다른 종류 종이는 몰라요 → 지우지 않고 오래된 것부터 5000장까지만 · 도련 11-05)
        if (bkWho() === 'guest') return;
        try { const all = JSON.parse(localStorage.getItem(BK_LAY) || '{}') || {}; all[L.w] = { o: L.o, p: L.p }; localStorage.setItem(BK_LAY, JSON.stringify(all)); } catch (e) {}
    }
    /* 이 바구니의 쌓인 순서만 바꿔요 (다른 바구니 순서는 그대로) */
    function bkSetOrder(ord) { const L = bkLay(), mine = new Set(ord); L.o = L.o.filter(id => !mine.has(id)).concat(ord); }
    function bkRnd(id, n) { let h = fnv32(id, 2166136261 ^ n); h ^= h >>> 13; h = Math.imul(h, 2246822507); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
    /* 쌓인 순서 : 끌었거나 뒤적인 것은 기억한 순서 · 나머지는 받은 순서 (새것이 위) */
    function bkOrder() {
        const L = bkLay(), byId = new Map(bkB.list.map(e => [e.id, e]));
        const known = L.o.filter(id => byId.has(id)), seen = new Set(known);
        const fresh = bkB.list.filter(e => !seen.has(e.id)).sort((a, b) => a.at - b.at).map(e => e.id);   // 처음 보는 종이 : 받은 때 순서대로 위에 쌓여요
        return known.concat(fresh).map(id => byId.get(id));
    }
    /* ---------- 🧺 내 바구니 ---------- */
    function openBasket(sort) {                                               // 첫 창 : 종류 아이콘 8개 · sort = 📒 스티커 정리로 왔어요 (종류를 고르면 바로 정리 책상 · 도련 11-01)
        if (bkVis('basketKindModal')) closeModal('basketKindModal');
        bkB.wantSort = !!sort;
        const t = document.querySelector('#basketModal .modal-title .mt-text') || document.querySelector('#basketModal .modal-title'); if (t) t.textContent = sort ? '📒 정리할 스티커 고르기' : '스티커';
        openModal('basketModal');
    }
    /* 📒 스티커정리모드 (책상 위 · 도련 11-14) · ✔ 이 책 완료 = 지금 정리한 것을 담고 작업대의 그 책을 치워요 (다음 책을 골라 올려요 · 도련 11-23)
         ☁ 드라이브 = 정리 공간을 나갈 때(✕) 한 번에 (🧩 바인더 조립과 같게 · drive.js driveHold · own.js ⏸) · 💾 임시보관은 없어요 (도련 11-22 '이제 필요 없어')
         ✕ = 이 책 완료를 안 누른 게 있으면 한 번 묻고 버려요 */
    window.abDone = async () => {
        const D = bkB.desk, m = D && D.mode, had = abDirty() || bkAB.loads.length;
        if (had) await abFlush(); abOkSync();
        if (had && D && D === bkB.desk && m && !abDirty() && !bkAB.loads.length) { D[m] = ''; if (bkB.view === 'desk') bkView(); }   // 📚 다 담았으면 작업대에서 그 책을 치워요 (도련 11-23 · 📒 바인더에 꽂기 = 바인더만 · 🤍 이형지북에 붙이기 = 이형지북만 · 매트 위 종이는 그대로)
    };
    window.abCancel = async close => {
        if (abDirty()) {                                                       // 📥 불러오기만 한 책 = 바뀐 것 아님 (안 물어요 · 도련 01-02)
            if (!await showAsk('이 책 정리완성을 누르지 않은 정리가 있어요.<br>정리하지 않고 나갈까요?', '정리 안 하고 나가기', '계속 정리하기')) return;
        }
        if (abDirty() || bkAB.loads.length) abDiscard();
        const m = bkBq('basketKindModal'); if (m && m.classList.contains('abs-dkmode')) { abSortLand(window.abSpaceOff); return; } bkView('bin'); if (close) closeModal('basketKindModal');
    };
    window.abSpaceOff = () => { const m = bkBq('basketKindModal'); if (!m || !bkVis('basketKindModal') || bkB.view !== 'desk') return; bkView('bin'); closeModal('basketKindModal'); };
    function absWatch(m) {
        if (m._absW) return;
        m._absW = new MutationObserver(() => { if (getComputedStyle(m).display === 'none') { abHold(false); if (window.abSortOff) abSortOff(); } });   // ☁ 정리 공간이 닫히면 = 한 번에 드라이브로
        m._absW.observe(m, { attributes: true, attributeFilter: ['style'] });
    }
    function bkOpenKind(k, keep) {                                            // 그 종류의 창 (🧺 바구니 · 📒 스티커첩)
        if (!BK_KINDS[k]) return;
        bkB.free = null; abBookOff();                                            // 📥 빈 책 보기는 끝 · 📚 떠 있는 책도 닫아요
        if (bkB.kind !== k || !keep) { bkB.view = 'bin'; bkB.cur = ''; bkB.pg = 0; bkB.desk = null; }   // keep : 떼는 창에서 돌아올 때 보던 화면 그대로
        bkB.kind = k; bkB.sortGo = !!bkB.wantSort; bkB.wantSort = false;
        if (bkVis('basketModal')) closeModal('basketModal');
        const t = bkBq('bkTitle'); if (t) t.textContent = '🗄️ ' + BK_KINDS[k];
        const w = bkBq('bkWrap'); if (w) w.innerHTML = '';
        { const m = bkBq('basketKindModal'); if (m) m.classList.toggle('bk-drw', bkB.view === 'bin'); }
        openModal('basketKindModal');
        bkRender('keep');                                                      // 🗄️ 이 창에서 이미 읽은 서랍이면 드라이브에 묻지 않아요 (도련 11-17 · js/ownlist.js ownOpen 'keep')
    }
    function bkReopen() { if (bkB.kind) bkOpenKind(bkB.kind, true); else openBasket(); }   // 떼는 창이 닫히면 보던 바구니로
    const bkMsg = (h, btn) => `<div class="bk-msg">${h}${btn || ''}</div>`;
    async function bkRender(force) {
        const wrap = bkBq('bkWrap'); if (!wrap) return;
        if (!window.ownList) { wrap.innerHTML = bkMsg('🗄️ 서랍을 준비하고 있어요.'); return; }
        if (!ownMode()) { wrap.innerHTML = bkMsg('🔐 구글 계정으로 로그인하거나<br>🏠 로그인 없이 다꾸할 때 서랍을 쓸 수 있어요.'); return; }
        /* ⚡ 먼저 : 마지막으로 읽은 목록으로 바로 그려요 (드라이브를 기다리지 않게) → 그다음 새로 읽어 달라졌을 때만 다시 그려요 */
        const peek = force && window.ownPeek ? ownPeek(bkB.kind) : null;   // 그 종류만 (종류마다 목록 · 도련 11-05)
        if (peek) { bkB.all = peek.list.slice(); bkB.album = bkUnbag(JSON.parse(JSON.stringify(peek.album))); abReapply(); abSplit(); bkB.sig = bkSig(); if (!bkB.drag && !bkAB.drag) bkView(); }
        else if (!wrap.querySelector('.ab-tabs, .ab-head, .ab-body')) wrap.innerHTML = bkMsg('🗄️ 서랍을 여는 중…');
        try {
            const [got] = await Promise.all([window.ownOpen ? ownOpen(force, bkB.kind) : ownList(force, bkB.kind).then(list => ({ list, album: { bd: [], rl: [], g: {} } })), frReady().catch(() => {})]);   // 그 종류의 목록 · 스티커첩을 동시에 · 📥 받아 둔 책 목록도 (F5 뒤 정리 공간에서 비어 보이던 것 · 도련 11-23)
            bkB.all = got.list.slice();
            bkB.album = bkUnbag(JSON.parse(JSON.stringify(got.album)));
            if (window.dkSeeSoon) dkSeeSoon();                                  // 🔍 투명 서랍 칸 = 이제 읽은 종이로 (js/deskdrawer.js)
            abReapply();                                                        // 아직 저장 안 된 정리는 그 위에 다시 (화면이 되돌아가지 않게)
        }
        catch (e) {
            if (peek) { console.warn(e); return; }                              // 보던 목록은 그대로 두어요
            wrap.innerHTML = bkMsg('⚠ 서랍을 열지 못했어요.<br>' + ownErrText(e), '<button type="button" class="btn bk-again" onclick="bkRender(true)">🔄 다시 열기</button>'); return;
        }
        const sig = bkSig();
        if (sig === bkB.sig && wrap.querySelector('.ab-body')) return;            // 그대로면 다시 그리지 않아요 (깜빡이지 않게)
        bkB.sig = sig;
        abSplit();
        if (bkAB.sortOn) { bkAB.sortLate = true; return; }                       // 📒 책이 떠오르는 중 = 다 펼쳐진 뒤에
        if (bkB.drag || bkAB.drag) return;                                          // 끄는 중에는 다시 그리지 않아요 (놓으면 그려요)
        bkView();
    }
    const bkSig = () => { try { const H = bkHold(); return JSON.stringify([bkB.all.map(e => [e.id, e.u, e.q, e.th ? e.th.length : 0]), bkB.album, H ? [[...H.s], [...H.b]] : 0]); } catch (e) { return String(Math.random()); } };

    const bkKIND_NAME = { seal: '씰스티커', piece: '조각스티커', paper: '모조지스티커', tape: '마스킹테이프', memo: '메모지', tk: '떡메모지', leaf: '속지' };
    /* 바구니 꼬리표 : 무엇이 몇 개 (도련 10-25 · '5장'만으로는 헷갈려요) */
    function bkCount(n) {
        const u = { tape: ['테이프', '롤'], tk: ['떡메', '묶음'], memo: ['메모지', '묶음'], leaf: ['속지', '장'] }[bkB.kind] || ['스티커', '장'];
        return `${u[0]} ${n}${u[1]}`;
    }
    const bkQty = L => bkB.kind === 'leaf' ? L.reduce((a, e) => a + (e.q0 ? Math.max(0, +e.q || 0) : 1), 0) : L.length;   // 📃 속지 = 남은 장 수 (한 묶음 30장 · 쓰면 줄어요 · 도련 12-18 '한 번 썼는데 1장') · 다른 종류 = 시트 · 묶음 · 롤 개수
    /* 🗄️ 스티커 서랍 (도련 11-05 : 창 안의 바구니 → 서랍 하나만 · 문구함 서랍과 같은 셀 그림 = 단색 + 굵은 선)
       (시안 131 나 · 도련 12-29 : 나무 서랍 · 앞판 = 손잡이 둘 + 이름표(이름 · 몇 장) · 뒷벽 = 🏪 받기 · 정리 · 공유 · 버리기 · 📱 폰은 받기가 앞판)
       위 = 📒 정리 · 📤 공유 · 🗑 버리기 (윗판을 잡고 옮겨요 · ‹ 스티커 · ✕ 없음 · 도련 11-05) · 안 = 쓰는 법 한 줄 + 종이 (끌어 치우기 · 💻 밖으로 끌어내기 · 📱 톡) · 앞판 = 🏪 받기 · 손잡이 · 몇 장 */
    const BK_DRW_RGB = [245, 166, 190];                                       // 🎨 스티커 서랍 몸 색 (문구함보다 진하게 · 도련 11-05 채도 올리기)
    function bkDraw() {
        const wrap = bkBq('abBody'); if (!wrap) return;
        const nm = BK_KINDS[bkB.kind] || '스티커', has = bkB.list.length > 0, c = dkwColors(BK_DRW_RGB);   // 🎨 처음 색 → 아래 dkSlotPaint 가 그 서랍장 칸 색으로 (문구함과 같은 함수 · js/deskgd.js) · 이름이 모두 받침 없이 끝나요 → '는'
        const bagNt = bkB.bagN ? `<p class="bkd-bag">🛍️ 책상 위 봉투에 <b>${bkCount(bkB.bagN)}</b>이 아직 있어요 · 봉투에서 꺼내 소품에 넣으면 여기에 보여요</p>` : '';
        const how = has ? `<p class="bk-how" id="bkHow">${UI.phone() ? `${bkEsc(nm)}는 <b>톡</b> 눌러 꺼내서 써요` : `${bkEsc(nm)}는 서랍 <b>밖으로 끌어내서</b> 써요`}</p>` : '';
        const tool = (on, ic, t, fn, cls) => on ? `<button type="button" class="bkd-chip${cls ? ' ' + cls : ''}" onclick="${fn}" title="${t}">${ic}<span>${t}</span></button>` : '';
        const ord = has ? bkOrder() : [], show = ord.slice(-BK_MAX);
        const ph = UI.menu(), ti = ic => ph ? '' : ic;   // ▤ 하단 메뉴 모드 (💻 📲 📱) = 글자만 · ✕ 옆 한 줄에 (도련 11-09 폰 · 11-10 하단 메뉴 모두 · 🪑 책상은 그대로)
        const tools = `${tool(has && abSortOk(bkB.kind), ti('📒'), '정리', 'abDesk()')}${window.SHARE_ON ? tool(has, ti('📤'), '공유', 'bkShare()', 'bk-share') : ''}${tool(has, ti('🗑'), '버리기', 'bkBin()', 'bk-binb')}`;
        const getB = `<button type="button" class="bkd-chip bkd-get" id="bkGet" onclick="bkGetKind()">🏪 기본${bkEsc(nm)} 받기</button>`;
        wrap.innerHTML = `<div class="bkd${ph ? ' bk-ph' : ''}" style="--db:${c.body};--dl:${c.light};--dk:${c.line};--dm:${c.mid}">
            <div class="bkd-top win-grip" title="끌어서 서랍을 옮길 수 있어요">${ph ? '' : getB}<i class="bkd-sp"></i>
                ${ph ? `${has ? `<span class="bkd-tools">${tools}</span>` : ''}<button type="button" class="bkd-x win-x" onclick="closeModal('basketKindModal')" aria-label="닫기">✕</button>` : tools}</div>
            <div class="bkd-in">${how}${has
                ? `<div class="bk-bin"><div class="bk-pile" id="bkPile">${show.map(bkCard).join('')}</div></div>`
                : `<div class="bk-bin empty"><button type="button" class="bk-say" onclick="bkGlowGet()"><b>🗄️ 서랍이 텅 비었어요</b><span><em>🏪 기본${bkEsc(nm)} 받기</em>로<br>받아서 채워요</span></button></div>`}</div>
            <div class="bkd-front">${ph ? '' : '<i class="bkd-knob"></i>'}<span class="bkd-cnt">${bkEsc(nm)}<small>${has ? bkCount(bkQty(bkB.list)) : '비었어요'}</small></span>${ph ? getB : '<i class="bkd-knob"></i>'}</div>
            ${bagNt}</div>`;
        if (window.dkwWood) dkwWood(wrap.querySelector('.bkd'));                // 🪵 나무 서랍 상자 (js/deskgd.js · 문구함과 같은 그림)
        if (window.dkSlotPaint) dkSlotPaint(wrap.querySelector('.bkd'), 'h:' + bkB.kind, null, null, BK_DRW_RGB);   // 🎨 서랍 색 = 책상 서랍장 그 칸 색 (도련 11-13 · 문구함과 같은 함수 하나 · 책상에 없으면 처음 색)
        if (!has) return;
        bkPlace(show, false);
        bkWire();
        let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => bkPlace(show, false), 60); };   // 그림이 늦게 오면 크기가 바뀌어요 → 다시 자리 잡기 (서랍 밖으로 안 삐져나오게)
        wrap.querySelectorAll('#bkPile img').forEach(im => { if (!im.complete) im.addEventListener('load', again, { once: true }); });
    }
    /* 📤 이 바구니의 종이를 골라 공유 파일로 (js/itemshare.js · 내 것은 그대로 · 받은 사람의 새 1개)
       ✂️ 내가 만든 것(from 'mine')만 보여요 (도련 11-09 · 무료 · 선물 · 공유받은 것 · 유료는 공유 안 돼요) */
    function bkShare() {
        if (!bkB.list.length || !window.ishSaveStickers) return;
        const mine = bkB.list.filter(e => e && e.from === 'mine');
        if (!mine.length) { showMsg('📤 <b>내가 만든 ' + bkEsc(BK_KINDS[bkB.kind] || '스티커') + '</b>만 공유할 수 있어요.<br><span style="font-size:12px;color:#777;">✂️ 만들기에서 만든 것이 생기면 공유할 수 있어요.</span>'); return; }
        const N = noteOpen({ cls: 'ish-pick', w: 460, msg: `📤 공유할 ${bkEsc(BK_KINDS[bkB.kind] || '스티커')}를 골라요<br>내가 만든 것만 보여요`,
            body: `<div class="ish-grid">${mine.slice().reverse().map(e => `<label class="ish-it"><input type="checkbox" value="${bkEsc(e.id)}"><span class="ish-card-in">${bkCard(e)}</span></label>`).join('')}</div>`,
            btns: [{ t: '취소' }, { t: '다음', main: 1, ok: () => { const ids = [...N.el.querySelectorAll('input:checked')].map(i => i.value); return ids.length ? ids : undefined; } }] });
        N.done.then(ids => { if (ids) ishSaveStickers(ids, BK_KINDS[bkB.kind] || '스티커'); });
    }
    document.addEventListener('DOMContentLoaded', () => { const b = document.querySelector('.ish-in'); if (b) b.hidden = !window.SHARE_ON; });   // 🙈 스티커 창 '공유 파일 불러오기' = 공유 스위치 따라 (js/itemshare.js SHARE_ON)
    /* 🚛 버리기 (도련 11-02 · 현실처럼 모든 상품) : 이 바구니의 종이를 골라 → 바로 영구 삭제 (도련 11-11 · 상품 = 쓰레기차 · js/owndrop.js ownDiscard · js/bin.js) */
    async function bkBin() {                                                  // 고르는 창 = 서랍 버리기 하나 (js/deskgd.js dkBinPick · 문구함 · 스티커첩 · 표지 · 내지와 같아요 · 도련 11-23 · 1421)
        if (!bkB.list.length || !window.ownDiscard || !window.dkBinPick) return;
        const nm = BK_KINDS[bkB.kind] || '스티커';
        const ids = await dkBinPick(nm, bkB.list.slice().reverse().map(e => ({ id: e.id, html: bkCard(e) })));
        if (ids.length && await ownDiscard(ids, ids.length > 1 ? `${nm} ${ids.length}개` : nm)) bkRender(true);
    }
    function bkGetKind() { const k = bkB.kind; if (bkVis('basketKindModal')) closeModal('basketKindModal'); if (SH_KINDS[k]) shOpenKind(k); else openShelf(); }
    function bkGlowGet() {                                                   // 빈 바구니 안내를 누르면 → 받기 버튼이 붉게 반짝
        const b = bkBq('bkGet'); if (!b) return;
        rePop(b, 'glow');
        b.addEventListener('animationend', () => b.classList.remove('glow'), { once: true });
    }

        window.bkShare = bkShare; window.bkBin = bkBin; window.bkGetKind = bkGetKind; window.bkGlowGet = bkGlowGet; window.openBasket = openBasket; window.bkOpenKind = bkOpenKind; window.bkReopen = bkReopen;
        window.bkRender = bkRender;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['basket'] = true;
