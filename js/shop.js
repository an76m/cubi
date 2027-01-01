/* 말랑달콤 다이어리 - js/shop.js
   🏪 기본상품점 진열 : 종류 표(SH_KINDS) · 칸 · 쪽 넘기기 · 카드
   쓰는 부품 : abbook · prod · basket · shopget · basickit · stk-basic · dyshop */

    /* ---------- 🏪 기본상품점 (도련 10-25) : 아이콘 8개 → 그 종류의 기본상품점 창 → 🔍 확대 → 🧺 받기
       카테고리 · 스티커 이름 없이 (현실 가게도 그렇게 팔아요) · 새로 들어온 것이 맨 앞 · 📄 모조지 = 그림 한 장이 한 장 (도련 10-29 · 모양 · 배경 구분 없음) ---------- */
    const bkSH = { kind: '', items: [], zoom: -1, seq: 0 };
    /* 종류 : [아이콘 이름, 창 이름, 상품 만들기] (기본상품점 첫 창의 아이콘 순서 = 이 순서) */
    const SH_KINDS = {
        seal: ['씰스티커', async () => {
            const kit = await basicKit(), out = [];
            kit.sheets.filter(x => !(x.P && x.P.스토어)).reverse().forEach(x => out.push([x.us, x.pv, x.L, x.P && x.P.id]));   // 💎 스토어(유료) 씰은 빼요       // 새로 들어온 것(뒤 번호)이 맨 앞 · pv = 묶음 미리보기 한 장
            kit.images.slice().reverse().forEach(x => out.push([[x.u]]));            // 낱장
            const items = out.map(([us, pv, L, pid]) => ({ cnt: `씰 ${us.length}개`, inf: `🏷️ ${us.length}개`, look: 'grid', pv, L, thumbs: us, bigs: us, take: () => ownKitDesc(us, '', L, pid) }));   // 🗺️ L = 시트 배치 그대로
            return items;
        }],
        piece: ['조각스티커', async () => window.sbShelf ? sbShelf('piece') : []],
        paper: ['모조지스티커', async () => window.sbShelf ? sbShelf('paper') : []],
        tape: ['마스킹테이프', async () => window.sbShelf ? sbShelf('tape') : []],   // 🧁 테이프 · 떡메 · 속지 · 메모지 = 모두 서버 상품 (상품공방 · 도련 11-02)
        tk: ['떡메모지', async () => window.sbShelf ? sbShelf('tk') : []],
        leaf: ['속지', async () => window.sbShelf ? sbShelf('leaf') : []],
        memo: ['메모지', async () => window.sbShelf ? sbShelf('memo') : []],
        tool: ['다이어리', async () => {                                        // 🗂️ 바인더 · 📓 노트 (js/dyshop.js) + 🗂️ 스티커 정리 바인더 · 이형지북 (공짜지만 받아 와야 내 것 · 도련 10-25)
            const on = (K, x) => !x.P.숨김 && prodList(K).some(y => y.id === x.id);   // 진열 = 서버에 있고 숨기지 않은 디자인
            const out = (window.dyShopList ? dyShopList() : [])
                .concat(AB_BDP.filter(x => on('스티커바인더', x)).map(x => ({ cnt: `${x.P.이름 || '스티커바인더'} · 속지 ${Math.ceil(x.P.장수 / x.P.포켓 / 2)}장 · 시트 ${+x.P.장수}장 꽂아요`, desc: `한 페이지에 ${+x.P.포켓}포켓 · 앞뒤 ${Math.ceil(x.P.장수 / x.P.포켓)}페이지 · 꽂아도 쓴 게 아니에요`, look: 'binder', pid: x.id, tool: 'bd', name: String(x.P.이름) })))
                .concat(AB_RL.filter(x => on('이형지북', x)).map(x => ({ cnt: `${x.P.이름 || '이형지북'} · 이형지 ${+x.P.쪽수}페이지 · 스티커 ${x.P.쪽수 * x.P.포켓}개`, desc: `한 페이지에 ${+x.P.포켓}개씩 붙여요 · 옮겨 붙여도 쓴 게 아니에요`, look: 'relbook', pid: x.id, tool: 'rl', name: String(x.P.이름) })));
            return out;
        }],
        bg: ['배경지', async () => window.bgoShopList ? bgoShopList() : []],   // 🌈 배경지 (도련 10-28 · 받으면 🌈 배경지 창 보관함 · js/bgown.js)
        gd: ['문구용품', async () => {                                              // ✏️ 문구함 문구 (도련 10-27 · 받으면 🗄️ 문구함으로 · 같은 것은 하나만)
            const L = window.gdShopList ? gdShopList() : [];                   // 칸 = 문구 종류 (shCatList)
            return L.map(x => ({ cnt: x.name, look: 'gd', art: x.art, g: x.g, gid: x.id, give: f => gdGive(x.id, f) }));   // gid = 봉투 카드가 기억해요
        }],
        desk: ['책상소품', async () => (window.deskShopList ? deskShopList() : []).map(d => ({   // 🪑 책상 소품 (도련 10-27 · 받으면 📦 소품 보관함으로 · 같은 것도 여러 개 · 받기 전에 물어봐요)
            cnt: d.name, look: 'desk', src: d.src, sec: d.kind, wall: d.wall, give: f => deskGive(d.id, f), name: d.name, id: d.id })).concat(window.dsShopList ? dsShopList() : [])],   // + 🧱 벽지 · 🪵 책상 (js/deskskin.js)
    };
    /* 🎁 처음 선물 (도련 11-06 · 상품공방 '처음받기' 체크 = 처음 온 다꾸러에게 · 앱은 체크된 것만 줘요 · js/deskgift.js giftEnsure)
       스티커 = 🏷️ 씰 · 🧩 조각 · 📄 모조지 · 🧻 떡메 · 📃 속지 · 📝 메모지 · 🎁 캡슐 (🎀 마스킹테이프는 마테 정리함에 꽂아서 따로 · dkStarterTapes)
       → ownTakeMany 에 넘길 종이 [] · 그 종류 목록(목록.json)에 들어가요 · 💎 스토어 상품은 빼요 · 숨김이어도 체크하면 줘요 */
    async function bkStarterSheets() {
        const jobs = [], one = f => jobs.push(Promise.resolve().then(f).catch(e => { console.warn('🎁 처음 선물 스티커', e); return null; }));
        try { const kit = await basicKit(); kit.sheets.filter(x => x.P && x.P.처음받기 && !x.P.스토어).forEach(x => one(() => ownKitDesc(x.us, '', x.L, x.P.id))); } catch (e) { console.warn('🎁 처음 선물 씰', e); }
        for (const kind of ['piece', 'paper', 'tk', 'leaf', 'memo']) (window.sbStarter ? await sbStarter(kind) : []).forEach(x => one(x.take));
        (window.capsStarter ? capsStarter() : []).forEach(f => one(f));        // 🎁 캡슐 (js/gacha.js)
        return (await Promise.all(jobs)).filter(Boolean);
    }
    /* 🎁 처음 선물 📒 스티커바인더 · 🤍 이형지북 : 종류 없이 📥 받은 목록에 한 권씩 (도련 11-08 · 샵에서 받은 것과 같아요 · 상품공방 '넣을 서랍' 칸 없앰) → 스티커 창에서 📥 불러와요 */
    async function bkStarterTools() {
        const add = [];
        AB_BDP.filter(x => x.P.처음받기).forEach(x => add.push(['bd', Object.assign(frNew('bd', x.id, 'basic'), { start: 1 }), x.P]));   // 🎁 처음받기 = 무료(basic) + start (도련 11-09)
        AB_RL.filter(x => x.P.처음받기).forEach(x => add.push(['rl', Object.assign(frNew('rl', x.id, 'basic'), { start: 1 }), x.P]));
        if (!add.length) return [];
        await frReady();
        ['bd', 'rl'].forEach(t => { const n = add.filter(a => a[0] === t).map(a => a[1]); if (n.length) frSet(t, frAll(t).concat(n)); });
        if (window.deskVolInit) deskVolInit(add.map(([, o, P]) => ({ id: o.id, spot: P.처음책상, n: String(P.이름 || ''), al: 1, k: '' })));   // 🎁 처음 책상 자리 = 상품공방 '처음책상' (없으면 봉투 · 도련 11-06)
        return [];
    }
    bkSH.cache = {};                                                            // 한 번 채운 매대는 기억해요 (다시 열면 바로)
    async function shItems(k) {
        if (bkSH.cache[k]) return bkSH.cache[k];
        const items = await SH_KINDS[k][1]();
        if (k !== 'tool') bkSH.cache[k] = items;   // 📔 다이어리는 해마다 바뀌어서 늘 새로
        return items;
    }
    /* 😀 이 기기에서 그림 이모지로 보이는 글자만 (빈 번호 = □ · 색 없는 글자는 빼요) · 텍스트로 보이는 글자는 FE0F 를 붙여 그림으로 */
    async function shEmoOk(cps) {
        const c = document.createElement('canvas'); c.width = c.height = 24;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        const look = ch => { x.clearRect(0, 0, 24, 24); x.fillText(ch, 12, 13); return x.getImageData(0, 0, 24, 24).data; };
        const same = (p, q) => { for (let i = 0; i < p.length; i += 4) if (p[i + 3] !== q[i + 3]) return false; return true; };
        const tofu = look(String.fromCodePoint(0x10FFFD)), tofu2 = look(String.fromCodePoint(0x1FBFF));
        const color = d => { let n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 60 && (Math.abs(d[i] - d[i + 1]) > 24 || Math.abs(d[i + 1] - d[i + 2]) > 24)) { if (++n > 6) return true; } } return false; };
        const ink = d => { for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return true; return false; };
        const res = [], plain = [];
        for (let k = 0; k < cps.length; k++) {
            if (k && k % 150 === 0) await waitMs(0);     // 화면이 멈추지 않게 조금씩
            const cp = cps[k]; let ch = String.fromCodePoint(cp);
            if (!/\p{Extended_Pictographic}/u.test(ch)) continue;
            if (!/\p{Emoji_Presentation}/u.test(ch)) ch += '\uFE0F';
            const d = look(ch);
            if (!ink(d) || same(d, tofu) || same(d, tofu2)) continue;
            (color(d) ? res : plain).push(ch);
        }
        return res.length >= 20 ? res : res.concat(plain);                    // 색 이모지 글꼴이 없는 기기면 보이는 것 모두
    }
    /* 🚶 기본상품점은 걸어가서 (도련 11-01) : 💻 📲 책상 화면에서는 어디서 '받기'를 눌러도 이동 → 🏪 기본상품점 과 똑같이 가게로 들어가요
       (책상에서 바로 받는 창이 뜨지 않게 · 가게 안에서는 진열대 이름표로) · 📱 폰 · 하단 메뉴 화면 = 예전 기본상품점 창 그대로 */
    const shMustWalk = () => !(window.shopSceneOn && shopSceneOn());   // 💻 📲 📱 모두 가게로 걸어가요 (예전 기본상품점 창 영구 삭제 · 도련 11-10)
    function shWalk() {
        if (bkSH.walking) return; bkSH.walking = true; setTimeout(() => { bkSH.walking = false; }, 1500);
        const go = () => { ['basketModal', 'basketKindModal', 'shelfCornerModal', 'shelfKindModal', 'deskBoxModal', 'gdCabModal', 'moveModal'].forEach(id => { if (bkVis(id)) closeModal(id); });
            if (window.deskLeave) deskLeave(); if (window.deskRun) deskRun('shop'); };
        if (document.documentElement.classList.contains('desk-edit')) {                // 🛠 꾸미는 중이면 먼저 마칠지 물어봐요
            showAsk('🛠 책상 꾸미기를 마치고<br>🏪 기본상품점으로 갈까요?', '저장하고 가기', '그대로 꾸미기').then(ok => { if (ok && window.deskEditEnd) { deskEditEnd(true); setTimeout(go, 300); } });
            return;
        }
        if (window.deskTopGo) deskTopGo(go); else go();                       // 📔 펼친 다이어리는 저장하고 접은 뒤 (위 버튼들과 같게)
    }
    /* 🏪 기본상품점 = 가게로 걸어가요 (예전 종류 아이콘 창은 영구 삭제 · 도련 11-10) · 가게 안이면 고르는 창만 닫고 가게 그대로 */
    function openShelf() {
        if (window.shopSceneOn && shopSceneOn()) { if (bkVis('shelfKindModal')) { shZoomOff(); closeModal('shelfKindModal'); } return; }   // js/shopscene.js
        shWalk();
    }
    /* ⏳ 진열창 기다림 (도련 12-29 '썸네일을 가져오는 동안 하얗게 보여요 · 메시지와 게이지로') = 목록을 받는 동안 · 썸네일 그림을 받는 동안 · 공통 게이지 모양 (js/util.js gaugeBar) 을 진열창 가운데에
       0.3초 안에 끝나면 안 떠요 · 화면을 막지 않아요 (넘기기 · 닫기 그대로) · 막대 = 받은 그림 수 (사이는 조금씩 차올라요) · 그림은 받는 대로 바로 보여요 */
    function shWait(box, title) {
        if (bkSH.wt) bkSH.wt.close(true);
        let el = null, p = 0, lo = 0, hi = 90, note = '잠깐만 기다려 주세요', off = false; const t0 = Date.now();
        const draw = () => { if (!el) return; gaugeSet(el, p); el.querySelector('small').textContent = Date.now() - t0 > 8000 ? '📶 인터넷이 느려요 · 조금만 더 기다려 주세요' : note; };
        const step = () => { p = Math.max(p, lo); p += (hi - p) * .05; draw(); if (!box.isConnected || Date.now() - t0 > 40000) W.close(true); };
        const tick = setInterval(step, 200), tm = setTimeout(() => { if (off) return; el = document.createElement('div'); el.className = 'sh-wait'; el.setAttribute('role', 'status'); el.innerHTML = `<div class="mg-gbox"><b>${title}</b>${gaugeBar()}<small></small></div>`; (box.querySelector('.sh-case') || box).appendChild(el); draw(); }, 300);
        const W = { set(n, all) { lo = n / all * 100; hi = Math.min(97, (n + .9) / all * 100); note = `${n} / ${all}`; if (lo > p) p = lo; draw(); },
            close(now) { if (off) return; off = true; clearInterval(tick); clearTimeout(tm); if (bkSH.wt === W) bkSH.wt = null; const e = el; el = null; if (!e) return; if (now) { e.remove(); return; } gaugeSet(e, 100); setTimeout(() => e.remove(), 260); } };
        return (bkSH.wt = W);
    }
    function shPicWait(box) {                                                 // 지금 쪽 썸네일이 쓰는 그림 (img · svg 안 그림 · 배경 그림) 을 세어요
        const U = new Set(), add = u => { u = String(u || '').split('#')[0]; if (u && !/^(data|blob):/.test(u)) U.add(u); };
        box.querySelectorAll('.sh-grid img').forEach(e => add(e.getAttribute('src'))); box.querySelectorAll('.sh-grid image').forEach(e => add(e.getAttribute('href')));
        box.querySelectorAll('.sh-grid [style*="url("]').forEach(e => { for (const m of e.getAttribute('style').matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/g)) add(m[2]); });
        if (!U.size) { if (bkSH.wt) bkSH.wt.close(true); return; }
        const W = shWait(box, '🖼 상품 그림을 가져오고 있어요'); let n = 0; W.set(0, U.size);
        U.forEach(u => { const im = new Image(), end = () => { n++; if (n < U.size) W.set(n, U.size); else W.close(); }; im.onload = im.onerror = end; im.src = u; });   // 같은 주소 = 한 번만 받아요 (화면의 그림과 함께)
    }
    /* 그 종류의 기본상품점 창 */
    async function shOpenKind(k, c) {
        const K = SH_KINDS[k]; if (!K) return;
        if (shMustWalk()) { shWalk(); return; }                                // 💻 📲 책상 = 가게로 걸어가요 (가게 안 진열대에서만 이 창)
        if (!c && bkSH.wantCat && bkSH.wantCat.k === k) c = bkSH.wantCat.c;
        bkSH.wantCat = null;
        const cats = shCatList(k);
        if (cats && !cats.some(x => x[0] === c)) { shCorner(k); return; }      // 🏪 칸이 있는 종류 = 먼저 코너 (창 안 칸 탭 없음 · 도련 11-04)
        closeModal('shelfCornerModal'); openModal('shelfKindModal');
        const cn = cats ? cats.find(x => x[0] === c) : null;
        const t = bkBq('shkTitle'); if (t) t.textContent = '🏪 ' + (cn ? (k === 'bg' ? cn[1] + ' 배경지' : cn[1]) : K[0]);
        const box = bkBq('shkWrap'); bkSH.kind = k; bkSH.items = []; bkSH.pg = 0; bkSH.cat = c || ''; bkSH.got = new Set(); shZoomOff();
        const seq = ++bkSH.seq;
        box.scrollTop = 0;
        if (bkSH.wt) bkSH.wt.close(true);
        if (!bkSH.cache[k]) { box.innerHTML = '<div class="sh-case sh-empty"></div>'; shWait(box, '🏪 상품을 진열하고 있어요'); }
        let items = [];
        try { items = await shItems(k); } catch (e) { console.warn(e); if (seq === bkSH.seq && bkSH.wt) bkSH.wt.close(true); if (seq === bkSH.seq) box.innerHTML = bkMsg('⚠ 기본상품점을 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.', `<button type="button" class="btn bk-again" onclick="shOpenKind('${k}')">🔄 다시 불러오기</button>`); return; }
        if (seq !== bkSH.seq) return;                                              // 그사이 다른 종류를 열었어요
        items.forEach(x => { x.hp = window.heartPrice ? heartPrice(k, x) : 0; });   // 💗 값 (js/heart.js 값표 한 곳 · 도련 12-08)
        bkSH.items = items;
        shDraw(k);
    }
    /* 📄 쪽으로 넘겨 보기 (도련 10-25 · 게시판처럼) : 한 쪽 = 3줄 (아래로 내리지 않게 · 칸 크기를 창에 맞춰요) · 지금 쪽을 보는 동안 다음 쪽 그림을 미리 */
    const SH_ROWS = 2, SH_COLS = 2, SH_GAP = 10;   // 한 쪽 = 세로로 긴 카드 2 × 2 (도련 10-25 · 폰 · PC 모두)
    const SH_CATS = { bg: [['solid', '🎨 단색'], ['pat', '☁️ 패턴']] };   // 📔 다이어리 (도련 10-28 · 예전 정리 도구)
    /* 🏪 코너 (도련 11-04) : 칸이 있는 종류(📔 다이어리 · ✂️ 문구 · 🪑 책상소품 · 🌈 배경지)는 창 안 칸 탭 대신 코너에서 칸을 골라요 (종류가 얼마나 늘지 몰라서 넓은 화면에)
       💻 가게 안 = 그 코너 그림 위 아이콘 (js/shopscene.js shopCorner) · 📱 폰 · 가게 밖 = 코너 진열대 창 (#shelfCornerModal) · 칸 하나 = 그 칸만 보이는 창 */
    const SH_CORNER = { tool: '📔 다이어리', gd: '✂️ 문구', desk: '🪑 책상소품', bg: '🌈 배경지' };   // 📱 구역 진열대 창 제목 · 간판 ('코너' 말 안 써요 · 도련 11-04)
    const SH_GD_IC = { tweez: '🥢', clip: '📎', punch: '🕳️', tape: '🩹', scissors: '✂️', knife: '🔪', ruler: '📏', pen: '✏️' };
    /* 🪑 책상소품 칸 = 소품 종류 (도련 11-04 : 스티커 · 문구처럼 종류 바로 · 상품 폴더 책상소품/<종류>/ 와 같은 이름) + 🧱 벽지 · 🪵 책상 · 상품이 있는 종류만 */
    const SH_DK = Object.fromEntries(Object.entries(Object.assign({}, DESK_KINDS, DESK_SKIN_KINDS)).map(([k, d]) => [k, [d.n, d.ic]]));   // 🪑 샵 칸 이름 · 아이콘 = js/deskdef.js (상품공방 종류 폴더와 같은 이름)
    function shCatList(k) {                                                    // [[칸, 이름, 아이콘]] · 칸 없는 종류 = null
        if (k === 'gd') { const L = window.gdShopList ? gdShopList() : []; return [...new Map(L.map(x => [x.g, [x.g, x.kind, stkArt('gd:' + x.g) || SH_GD_IC[x.g] || stkArt('gd')]])).values()]; }   // 🎨 아이콘 = 손그림 (도련 11-07 · 그림이 없는 새 종류만 이모지)
        if (k === 'tool') {                                                  // 📔 다이어리 코너 = 다이어리 종류 (상품이 있는 것만 · 도련 11-04)
            const C = [['pgb', '바인더 커버', '🗂️'], ['pgr', '바인더 내지', '📄'], ['pgn', '노트', '📕'],   /* 형태 셋 (도련 2027-01-01) */ ['dyk', '노트투명커버', '🧥'], ['bd', '스티커 바인더', '📒'], ['rl', '이형지북', '🤍']];
            const have = new Set((window.dyShopList ? dyShopList().map(x => x.cat) : []).concat(AB_BDP.some(x => !x.P.숨김) ? ['bd'] : [], AB_RL.some(x => !x.P.숨김) ? ['rl'] : []));
            return C.filter(c => have.has(c[0])).map(([c, n, ic]) => [c, n, stkArt('tool:' + c) || ic]);   // 🎨 손그림 아이콘 (도련 11-07)
        }
        if (k === 'desk') {                                                   // 🆕 새 종류도 (도련 11-06 · 이름 · 아이콘 = 상품공방 '종류이름' · '종류아이콘' → 없으면 아래 표 → 종류 이름)
            const D = window.deskShopList ? deskShopList() : [], L = D.map(d => d.kind).concat(window.dsShopList ? dsShopList().map(x => x.sec) : []);
            const all = [...new Set(Object.keys(SH_DK).concat(L))].filter(c => L.includes(c));
            return all.map(c => { const d = D.find(x => x.kind === c && (x.kn || x.ki)) || {}; return [c, d.kn || (SH_DK[c] || [])[0] || c, stkArt('desk:' + c) || d.ki || (SH_DK[c] || [])[1] || stkArt('desk')]; });   // 🎨 그림이 있는 종류 = 손그림 · 새 종류 = 상품공방 '종류아이콘' (도련 11-07)
        }
        const c = SH_CATS[k]; return c ? c.map(([id, s]) => { const [ic, ...nm] = s.split(' '); return [id, nm.join(' '), ic]; }) : null;
    }
    function shCorner(k) {
        bkSH.corner = k;
        if (window.shopSceneOn && shopSceneOn() && window.shopCorner && k !== 'bg') { ['shelfKindModal', 'shelfCornerModal'].forEach(id => { if (bkVis(id)) { shZoomOff(); closeModal(id); } }); shopCorner(k === 'desk' ? 'store' : k); return; }   // 💻 가게 안 = 코너로 걸어가요 (소품은 묶음마다 코너 · 첫 묶음으로)
        const cats = shCatList(k) || [], rows = [];
        for (let i = 0; i < cats.length; i += 3) rows.push(cats.slice(i, i + 3));
        const tt = bkBq('shcTitle'); if (tt) tt.textContent = '🏪 ' + SH_CORNER[k];
        const sg = bkBq('shcSign'); if (sg) sg.textContent = SH_CORNER[k].split(' ').slice(1).join(' ');
        const cs = bkBq('shcCase'); if (cs) cs.innerHTML = rows.map(r => `<div class="st2-row">${r.map(([c, n, ic]) => `<button type="button" class="st2-slot st2-more" onclick="shOpenKind('${k}','${c}')"><i class="st2-goods art" data-art="1"><b class="st2-emo">${ic}</b></i><b class="st2-tag">${bkEsc(n)}</b></button>`).join('')}</div><div class="st2-plank"></div>`).join('');
        if (bkVis('shelfKindModal')) { shZoomOff(); closeModal('shelfKindModal'); }
        openModal('shelfCornerModal');
    }
    function shBack() {                                                        // 창의 ← : 💻 가게 안 = 창만 닫기 (코너 그대로) · 코너에서 왔으면 코너 · 아니면 기본상품점
        if (window.shopSceneOn && shopSceneOn()) { shZoomOff(); closeModal('shelfKindModal'); return; }
        if (bkSH.corner && shCatList(bkSH.kind) && bkSH.corner === bkSH.kind) { shCorner(bkSH.kind); return; }
        shZoomOff(); closeModal('shelfKindModal');
    }
    /* 😀 이모지 글자 묶음 → [[묶음 이름, [글자…]], …] · 🏷 이름표 아이콘 고르기가 써요 (js/desk.js) */
    const EMO_CATS = [['faces', '😀 얼굴'], ['animals', '🐶 동물'], ['food', '🍎 음식'], ['activities', '🎈 활동'], ['travel', '🚗 탈것'], ['objects', '💡 물건'], ['symbols', '💟 기호']];
    let emoCatsP = null;
    window.shEmoCats = () => emoCatsP || (emoCatsP = (async () => {         // 🏷 이름표 아이콘 고르기만 (글자 그대로 · 기기 글꼴 · 그림으로 굳히지 않아요 · 샵 상품 아님)
        if (typeof emojiRanges === 'undefined') return [];
        const own = new Map(), out = [];                                     // 겹치는 번호는 더 좁은 묶음에 (🦀 게는 얼굴이 아니라 동물 · 기호는 남은 것)
        for (const c of ['animals', 'food', 'activities', 'travel', 'objects', 'faces', 'symbols']) for (const [a, b] of (emojiRanges[c] || [])) for (let i = a; i <= b; i++) if (!own.has(i)) own.set(i, c);
        for (const [c, n] of EMO_CATS) {
            const chars = []; for (const [a, b] of (emojiRanges[c] || [])) for (let i = a; i <= b; i++) if (own.get(i) === c && !chars.includes(i)) chars.push(i);
            const ok = await shEmoOk(chars); if (ok.length) out.push([n, ok]);
        }
        return out;
    })());
    /* 💡 매대 사용 팁 (도련 10-31 · 처음 온 사람이 우리 앱만의 쓰는 법을 알게 · 다꾸러라면 다 아는 건 빼요) : 종류 = 글 한 줄 · 칸이 있는 종류 = { 칸: 글 } */
    const SH_TIPS = {
        seal: '받으면 🗄️ 서랍에 들어가요 · 씰 종이를 펼쳐 <b>🪡 핀셋</b>으로 하나씩 떼어 붙여요 · 붙인 만큼 줄어요',
        piece: '봉투째 받아요 · 봉투 윗부분 점선을 옆으로 쓱 밀어 뜯으면 조각이 쏟아져요 · <b>🪡 핀셋</b>으로 집어 뒷종이를 벗겨 붙여요',
        paper: '<b>✂️ 가위</b>로 그림 둘레를 한 바퀴 오린 다음 <b>🪡 핀셋</b>으로 떼어 붙여요 · 가위 · 핀셋은 ✏️ 문구 칸에서 받아요',
        tape: '한 롤씩 받아요 · 롤 끝을 잡아 뽑아 대 보고 ✂ 로 잘라요 · 자른 만큼 롤이 얇아져요',
        tk: '한 묶음 50장 · 묶음을 톡 = 맨 윗장이 뜯겨 페이지에 붙어요 · 한 장 쓸 때마다 한 장씩 줄어요',
        leaf: '한 장으로 <b>그날 페이지 바탕</b>을 통째로 바꿔요 (줄노트 · 모눈 · 도트 …) · 깔면 그 한 장은 사라져요',
        memo: '한 묶음 50장 · 한 장씩 페이지에 놓고 글을 써요 · 쓴 만큼 줄어요',
        bg: '받은 배경지는 🌈 배경지 창에 모여요 · 같은 것도 또 받을 수 있어요',
        tool: {
            dyk: '노트에 씌우는 <b>투명 비닐</b>이에요 · <b>같은 규격 노트</b>에만 씌워요 · 언제든 벗길 수 있어요',
            bd: '일기장이 아니라 <b>스티커 보관용</b>이에요 · 🗄️ 서랍의 스티커 종이를 포켓에 종이째 꽂아 정리해요 · 꽂아도 줄지 않아요',
            rl: '스티커를 <b>한 칸씩 떼어 모아 두는 책</b>이에요 (씰 · 이모지 · 조각) · 🪡 핀셋으로 떼어 옮겨요 · 옮겨도 줄지 않아요'
        },
        gd: {
            tweez: '<b>스티커는 핀셋이 있어야 만질 수 있어요</b> · 문구함 서랍에 넣어 두면 스티커를 누를 때 저절로 날아와 집어요 · 여러 개면 서랍에서 골라요',
            clip: '들고 다이어리 테두리 가까이 가면 반짝 → 누르면 꽂혀요 · 꽂힌 집게는 끌면 테두리를 따라가고 톡 하면 빠져요 · 여러 개 꽂아요',
            punch: '바인더 링을 열고 꺼낸 종이에 구멍을 뚫어요 · 구멍 자리 가까이 가면 착 붙고 누르면 철컥 · 위에 붙은 스티커도 같이 뚫려요',
            tape: '들고 끌면 끈 만큼 테이프가 발라져요 · 바른 테이프는 핀셋으로 옮기거나 떼어 낼 수 있어요',
            scissors: '<b>📄 모조지스티커는 가위로만</b> 오려요 · 그림 둘레를 한 바퀴 따라 그려 처음 자리로 돌아오면 그 모양대로 오려져요',
            knife: '붙인 스티커를 끝에서 끝까지 가로질러 그으면 <b>두 조각</b>이 돼요 · 필요 없는 조각은 버려요 (씰 · 조각 · 모조지 · 테이프 · 떡메)',
            ruler: '페이지에 깔아 두는 도구예요 · 가장자리에 대고 칼 · 펜을 그으면 반듯하게 · 일기에는 저장되지 않아요 · ⚙ 설정 → 📏 자 맞추기로 진짜 cm 를 맞춰요',
            pen: '받은 필기구는 펜꽂이 앞 <b>보관함</b>에 모여요 · 보관함에서 펜꽂이에 꽂은 것만 꺼내 써요'
        },
        desk: {
            desk: '받으면 📦 소품 보관함으로 · 🛠 책상 꾸미기에서 책상에 놓아요 · 소품에 기능(다이어리 · 스티커 · 문구함 …)을 이어 두면 소품을 눌러 바로 열려요',
            wall: '벽에 거는 소품이에요 · 🛠 책상 꾸미기에서 벽에 걸어요 · 기능을 이어 둘 수도 있어요',
            keyring: '책상에서 끌어 <b>바인더</b>나 <b>투명커버를 씌운 노트</b> 위에 놓으면 달려요 · 톡 하면 달랑달랑 · 끌어내면 떨어져요',
            band: '<b>노트</b>에 두르는 고무줄이에요 · 노트를 눌러 다이어리모드에서 한쪽을 걸고 반대쪽을 늘려 채워요 · 끝을 잡고 노트 옆으로 쭉 당기면 풀려요',
            pin: '책상에서 끌어 <b>천이나 가죽 바인더</b>의 원하는 자리에 놓으면 달려요 · 밖으로 끌면 떨어져요',
            patch: '책상에서 끌어 <b>천이나 가죽 바인더</b>의 원하는 자리에 놓으면 달려요 · 밖으로 끌면 떨어져요',
            wallpaper: '방 벽 전체가 바뀌어요 · 🛠 책상 꾸미기 → 📦 소품함에서 골라요',
            desktop: '책상 상판이 바뀌어요 · 🛠 책상 꾸미기 → 📦 소품함에서 골라요'
        }
    };
    const shTip = k => { const t = SH_TIPS[k]; const s = t && typeof t === 'object' ? t[bkSH.cat] || (k === 'desk' ? (bkSH.items.filter(x => x.sec === bkSH.cat).every(x => x.wall) ? t.wall : t.desk) : '') : t;   /* 🪑 소품 종류 = 모두 벽에 거는 것이면 벽 안내 */ return s ? `<p class="sh-tip">💡 ${s}</p>` : ''; };
    const shCatOf = (k, x) => k === 'tool' ? (x.tool || x.cat) : k === 'gd' ? x.g : k === 'desk' || k === 'bg' ? x.sec : '';
    function shDraw(k) {
        const box = bkBq('shkWrap'), items = bkSH.items; if (!box) return;
        if (bkSH.wt) bkSH.wt.close(true); if (!items.length) { box.innerHTML = bkMsg('아직 진열된 스티커가 없어요.'); return; }
        const cats = shCatList(k);                                             // 칸 탭 없음 = 코너에서 고른 칸만 (도련 11-04)
        const list = items.map((x, i) => [x, i]).filter(([x]) => !cats || shCatOf(k, x) === bkSH.cat);
        const cols = SH_COLS, per = cols * SH_ROWS;
        const pages = Math.max(1, Math.ceil(list.length / per));
        bkSH.pg = Math.max(0, Math.min(pages - 1, bkSH.pg || 0));
        const page = list.slice(bkSH.pg * per, (bkSH.pg + 1) * per);
        const arw = (d, on, lb) => `<button type="button" class="sh-arw ${d < 0 ? 'l' : 'r'}" aria-label="${lb}" onclick="shPage(${d})"${on ? '' : ' disabled'}><svg viewBox="0 0 40 54" aria-hidden="true"><path d="M30 5 L7 27 L30 49 Q35 51 35 45 L35 9 Q35 3 30 5Z"/><path class="hl" d="M27 13 L15 25"/></svg></button>`;
        const nav = pages > 1 ? arw(-1, bkSH.pg > 0, '앞 페이지') + arw(1, bkSH.pg < pages - 1, '다음 페이지') + `<div class="sh-pgno">${bkSH.pg + 1} / ${pages}</div>` : '';   // ◀ ▶ 창 양옆 · 쪽 번호는 아래 가운데 (도련 10-28 시안)
        box.innerHTML = `<div class="sh-case">${shTip(k)}${page.length ? `<div class="sh-grid" style="--cols:${cols}">${page.map(([x, i]) => shCard(x, i)).join('')}</div>` : bkMsg('아직 진열된 것이 없어요.')}</div>${nav}`;   // 🎀 레이스 창 (도련 10-28 시안 · 테두리는 shkFrame)
        shFit(box); shPicWait(box);
        shPreload(list.slice((bkSH.pg + 1) * per, (bkSH.pg + 2) * per));          // 다음 쪽 미리
    }
    /* 창 안에 3줄이 다 들어가게 칸 높이를 맞춰요 (넘치면 조금씩 줄여요) */
    function shFit(box) {
        const mc = box.closest('.modal-content'); if (!mc) return;
        let h = Math.round(Math.min(300, ((box.clientWidth || 340) - 8 - SH_GAP) / SH_COLS * 1.35));   // 세로로 긴 카드 (가로 × 1.35 · 창에 안 들어가면 줄여요)
        const set = () => { box.style.setProperty('--sh-h', h + 'px'); box.style.setProperty('--sh-z', (h / 130).toFixed(3)); };
        set();
        for (let i = 0; i < 10; i++) {
            const over = mc.classList.contains('obj-win') ? mc.getBoundingClientRect().height - (innerHeight - 190) : mc.scrollHeight - mc.clientHeight;   // 📦 창 없는 진열장은 화면 높이에 맞춰요
            if (over <= 1 || h <= 64) break;
            h = Math.max(64, h - Math.ceil(over / SH_ROWS) - 1); set();
        }
    }
    function shPage(d) { bkSH.pg = (bkSH.pg || 0) + d; shDraw(bkSH.kind); const box = bkBq('shkWrap'); if (box) box.scrollTop = 0; }
    function shPreload(list) {
        const seen = bkSH.pre || (bkSH.pre = new Set());
        list.forEach(([x]) => (x.pv ? [x.pv.u] : x.t && window.prodThumbOf && prodThumbOf(x.t) ? [prodThumbOf(x.t).디자인.u] : x.thumbs || []).forEach(u => {
            u = String(u || '').split('#')[0];                             // 📦 뭉치 = 한 장만 (같은 뭉치 자리들)
            if (!u || /^data:/.test(u) || seen.has(u)) return;
            seen.add(u); const im = new Image(); im.decoding = 'async'; im.src = u;
        }));
    }
    /* (미리 채우기 shWarm 은 지웠어요 · 겉표지를 열 때 버벅여서 · 도련 10-25 → 기본상품점을 열 때 채우고 그다음부터 기억해요) */
    /* 🔢 수량 · 정보가 있는 상품 (🧩 조각 수 · 🧻 📝 장 수 · 🎀 길이 · 폭) = 그림 아래 한 줄 (도련 11-28 · js/stk-basic.js inf) */
    function shLook(x, big) { const h = shLook0(x, big); return x.inf ? `<span class="sh-infw">${h}<small class="sh-side">${bkEsc(x.inf)}</small></span>` : h; }
    /* 🔎 무거운 상품 = 작은 썸네일 (도련 12-31 · 상품공방 판독기 · js/prod.js prodThumb) : 진열 카드만 · 확대 · 펼쳐보기 = 원본 · 썸네일이 없으면 = 원본 그대로 */
    const shTh = x => { const T = !window.prodThumb ? null : x.t ? prodThumbOf(x.t) : prodThumb(x.kid || x.id || x.sid || x.pid || x.rid); return T ? T.평면 || T.목록 || T.디자인 || T.내지 || T.표지 ? Object.assign({ one: T.평면 || T.목록 || T.디자인 || T.내지 || T.표지 }, T) : null : null; };
    function shLook0(x, big) {
        const th = big ? null : shTh(x);
        if (x.look !== 'refill') { const ts = shTrySpec(x); if (ts && th) { ts.face = th.one.bg; if (ts.ck) { ts.face1 = 'none'; Object.assign(ts.vars, { '--ck-st': th.끈 ? th.끈.bg : 'none', '--ck-sb': 'none' }); } } if (ts && window.bookCoverHtml) return `<div class="sh-tool sh-bk">${bookCoverHtml(ts, big ? 240 : 118)}</div>`; }   // 📔 📒 🤍 = 펼쳐보기 · 책상과 같은 덮인 책 (도련 11-27 · 📅 📄 내지 = 종이 그대로 아래)
        if (x.look === 'gd') return `<div class="sh-tool sh-gd${x.g === 'pen' ? ' sh-pen' : ''}">${x.art || ''}</div>`;
        if (x.look === 'desk') return `<div class="sh-tool sh-desk">${th ? th.one.svg : `<img src="${bkEsc(x.src)}" alt="" loading="lazy">`}</div>`;
        if (x.look === 'dskin') return `<div class="sh-tool sh-ds">${window.dsSwatch ? dsSwatch(x.sid, th && th.one) : ''}</div>`;   // 🧱 🪵 견본
        if (x.look === 'bg') { const p = typeof BG_PATTERNS !== 'undefined' && BG_PATTERNS.find(q => q.id === x.pid); const st = p ? Object.entries(p.css || {}).map(([k, v]) => k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + ':' + v).join(';') : ''; return `<div class="sh-tool sh-bg"><span class="sh-bgsw" style="${bkEsc(st)}"></span></div>`; }   // 🌈 배경지 견본
        if (x.look === 'refill') return shRefillHtml(x, th && th.one);   // 📄 바인더 내지 = 표지와 같은 자리 · 같은 이름표 (도련 11-28 '정보 위치도 통일 · 화면을 꽉')
        const src = big && x.bigs ? x.bigs : x.thumbs, n = (src || x.chars || []).length, cols = big ? Math.ceil(Math.sqrt(Math.max(1, n))) : Math.ceil(Math.sqrt(Math.max(1, n) * .7));   // 카드는 세로로 길게 (포장기 pvOf 와 같은 칸 수)
        if (x.look === 'tape') return `<div class="sh-tape"><i style="background-image:url(&quot;${bkEsc(src[0])}&quot;)"></i></div>`;
        if (x.look === 'tkimg') return `<div class="sh-pad">${window.tkMiniHtml ? tkMiniHtml('my', { src: src[0] }) : ''}</div>`;
        if (x.look === 'leafimg') return shOrigHtml(src[0], x.lb ? shOgLb(x.lb[0], x.lb[1], x.two) : '', x.two, x.ar, null, '', th && th.one);   // 📃 속지 = 원본 그림 그대로 (도련 11-28 · 반쪽 = 한 쪽 · 양쪽 = 펼친 두 쪽 · 사기 전에 알 수 있게)
        if (!big && x.pv && x.look === 'grid') return `<div class="sh-paper">${pvSvgHtml(x.pv)}</div>`;   // 🖼️ 묶음 미리보기 (작은 그림 수십 장 대신 · 포장기 p/ 한 파일에서 내 칸만 잘라 보여요)
        if (x.L && x.look === 'grid' && (big || !x.pv)) return `<div class="sh-paper sh-lay">${abLayHtml(x.L, src)}</div>`;   // 🗺️ 시트 배치 그대로
        if (x.look === 'memoimg' || x.look === 'sheet') return `<div class="sh-paper one">${th ? th.one.svg : `<img src="${bkEsc(src[0])}" alt="" loading="lazy">`}</div>`;
        return `<div class="sh-paper${n === 1 ? ' one' : ''}"><i class="bk-grid" style="--c:${cols}">${src.map(u => kitImgHtml(u, `loading="lazy" onerror="this.style.visibility='hidden'"`)).join('')}</i></div>`;
    }
    /* 📄 내지 · 📃 속지 썸네일 = 원본 그림 그대로 (도련 11-28 '꾸미지 말고 그냥 보여줘') : 반쪽 = 한 쪽 · 양쪽 = 펼친 두 쪽 (그림 비율 그대로)
       📄 한 쪽 / 📖 양쪽 = 이름표 두째 줄 (사기 전에 알 수 있게 · 디자인 안) · 가운데 이름표 (표지와 같은 자리 · 아이콘 (해) 이름 / 규격 · 펼침면 수) */
    const shOgLb = (l1, l2, two) => `<span class="sh-oglb"><b>${bkEsc(l1)}</b><small>${bkEsc(l2)} · ${two ? '양쪽' : '한쪽'}</small></span>`;
    const shHolesHtml = (m, two) => {   // 🕳️ 내지 = 처음부터 6공 구멍 (도련 11-28 '현실처럼' · js/book.js bookHoles · 종이 안쪽 끝에서 4.5mm · 지름 = 쪽 너비 2.4% · 진짜 다이어리 .dy-holes 와 같아요)
        if (!window.bookHoles && typeof bookHoles !== 'function') return ''; const W = m[0] * (two ? 2 : 1), d = (2.4 * m[0] / W).toFixed(3);
        const xs = two ? [m[0] - 4.5, m[0] + 4.5] : [4.5];
        return bookHoles(m[1], 'ring').map(y => xs.map(x => `<i class="sh-hole" style="left:${(x / W * 100).toFixed(3)}%;top:${(y / m[1] * 100).toFixed(3)}%;width:${d}%"></i>`).join('')).join('');
    };
    function shOrigHtml(u, lab, two, ar, tile, hl, th) {   // tile = 작은 무늬 조각 (페이지 크기에 대한 % · 바둑판으로 채워요)
        const pic = tile ? `<i class="sh-ogt" style="background:url(&quot;${bkEsc(u || '')}&quot;) 0 0 / ${tile[0].toFixed(2)}% ${tile[1].toFixed(2)}% repeat #fffaf2"></i>` : th ? th.svg.replace('xMidYMid meet', 'none') : `<img src="${bkEsc(u || '')}" alt="" loading="lazy">`;
        return `<span class="sh-orig"><span class="sh-og" style="--ar:${(+ar || .7).toFixed(3)}">${pic}${hl || ''}${lab || ''}</span></span>`;   // 📄 한 쪽 / 📖 양쪽 = 이름표 두째 줄 (디자인 안 · 도련 11-28)
    }
    function shRefillHtml(x, th) {
        const r = (typeof DY_REFILLS !== 'undefined' ? DY_REFILLS : []).find(v => v.id === x.rid) || {}, s = window.leafSrc ? leafSrc(x.lf) : null, two = !!(s && s.two), m = MK.mmOf(r.mm) || [105, 148];
        const l1 = `📄 ${r.g || ''}`, l2 = `${r.n || ''} · ${r.pg}펼침면`;
        const tile = s && !two && s.wh[0] <= 50 ? [s.wh[0] / m[0] * 100, s.wh[1] / m[1] * 100] : null;
        return shOrigHtml(s && s.u, shOgLb(l1, l2, two), two, m[0] * (two ? 2 : 1) / m[1], tile, shHolesHtml(m, two), x.lf === x.rid + ':내지' ? th : null);
    }
    const SH_TRY = ['dycase', 'pbinder', 'pnote', 'refill', 'binder', 'relbook'];   // 📖 펼쳐보기 되는 모양 (책)
    const shTrySpec = x => !SH_TRY.includes(x.look) ? null : x.tool ? abTrySpec(x) : window.dyTrySpec ? dyTrySpec(x) : null;
    const shBuyText = x => x.hp ? heartNum(x.hp) : x.give ? '🎁 받기' : '🧺 받기';   // 💗 하트 값만 (도련 12-08 · '사기' 글은 빼요)
    function shCard(x, i) {
        return `<div class="sh-item"><button type="button" class="sh-look" onclick="shZoom(${i})" aria-label="${bkEsc(x.cnt || '확대')}">${shLook(x)}</button>`   /* 목록 카드 = 그림 + 버튼만 (도련 11-25 · 설명 글은 🔍 확대에만) */
            + `<div class="sh-btns"><button type="button" class="sh-take sh-zoombtn" onclick="shZoom(${i})">${bkSH.kind === 'gd' ? '사용해보기' : bkSH.kind === 'desk' ? '적용해보기' : SH_TRY.includes(x.look) ? '📖 펼쳐보기' : '🔍 확대'}</button>${bkSH.got && bkSH.got.has(i) ? `<button type="button" class="sh-take sh-get got" onclick="shGoSee('${shIntoOf(x)}', 0)">${shGotText(x)}</button>` : `<button type="button" class="sh-take sh-get" onclick="shQuick(${i}, this)">${shBuyText(x)}</button>`}</div></div>`;   // 받은 것은 창을 닫았다 열 때까지 초록 (쪽을 넘겨도 그대로 · 도련 10-26)   // 받기를 바로 (도련 10-26 · 처음 온 사람은 받으러 와요)
    }

    /* 🎀 상품 창 테두리 (도련 10-28 시안) : 하얀 물결 레이스 + 파스텔 별 줄 · 그림 파일 없이 SVG 로 · 창 크기가 바뀌면 다시 그려요 */
    function shkFrame() {
        const w = document.querySelector('#shelfKindModal > .modal-content'), f = w && w.querySelector('.shk-frame'); if (!f) return;
        const W = Math.round(w.offsetWidth), H = Math.round(w.offsetHeight); if (W < 60 || H < 60 || f.dataset.wh === W + 'x' + H) return; f.dataset.wh = W + 'x' + H;
        const ring = (ins, rad, step) => {                                     // 둥근 네모 둘레에 고르게 놓은 점
            const x0 = ins, y0 = ins, w2 = W - 2 * ins, h2 = H - 2 * ins, sw = w2 - 2 * rad, sh = h2 - 2 * rad, q = Math.PI * rad / 2;
            const sides = [sw, q, sh, q, sw, q, sh, q], L = 2 * sw + 2 * sh + 4 * q, n = Math.max(8, Math.round(L / step)), pts = [];
            const C = [[x0 + w2 - rad, y0 + rad], [x0 + w2 - rad, y0 + h2 - rad], [x0 + rad, y0 + h2 - rad], [x0 + rad, y0 + rad]];
            for (let i = 0; i < n; i++) {
                let d = i * L / n, k = 0; while (k < 7 && d > sides[k]) { d -= sides[k]; k++; }
                if (k === 0) pts.push([x0 + rad + d, y0]); else if (k === 2) pts.push([x0 + w2, y0 + rad + d]);
                else if (k === 4) pts.push([x0 + w2 - rad - d, y0 + h2]); else if (k === 6) pts.push([x0, y0 + h2 - rad - d]);
                else { const j = (k - 1) / 2, a = -Math.PI / 2 + j * Math.PI / 2 + d / rad, [cx, cy] = C[j]; pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); }
            }
            return pts;
        };
        const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
        const COL = ['#f6b3c7', '#b7d3f3', '#c9bcec'];                          // 분홍 · 하늘 · 연보라
        const lace = ring(14, 30, 25).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14"/>`).join('');
        const stars = ring(27, 22, 40).map(([x, y], i) => `<path d="${star(x, y, 6.5)}" fill="${COL[i % 3]}" stroke="${COL[i % 3]}"/>`).join('');
        f.setAttribute('viewBox', `0 0 ${W} ${H}`);
        f.innerHTML = `<g fill="#fff">${lace}<rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="30"/></g><g stroke-width="1.2" stroke-linejoin="round">${stars}</g>`;
    }
    (function shkFrameWatch() {
        const go = () => { const w = document.querySelector('#shelfKindModal > .modal-content'); if (!w || w.dataset.fr) return; w.dataset.fr = 1; new ResizeObserver(() => shkFrame()).observe(w); };
        document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
    })();
    /* 👆 상품 창 바깥을 누르면 닫혀요 (도련 10-28 · ✕ 없음) = 예전 '‹ 기본상품점' 과 같아요 : 🏪 가게 안이면 가게 그대로 · ▤ 하단 메뉴 · 📱 폰은 기본상품점 창으로
       · 다른 창(🗄️ 문구함 · 확인 창 · 꺼내 둔 스티커창) · 가게 진열대 이름표를 누른 것은 닫지 않아요 */
    (function shkOutside() {
        let down = null;
        document.addEventListener('pointerdown', e => {
            const m = document.getElementById('shelfKindModal');
            down = m && m.style.display === 'flex' && !e.target.closest('.modal-content, .alert-card, .note-dim, #dskLayer, .shop-spot, .shop-x, .out-dd, .ds-try, .gdt, .ht-calc-dim') && !document.documentElement.classList.contains('dk-trial') ? [e.clientX, e.clientY] : null;
        }, true);
        document.addEventListener('pointerup', e => {
            if (!down) return; const [x, y] = down; down = null;
            if (Math.hypot(e.clientX - x, e.clientY - y) > 10) return;          // 끌기는 아니에요
            const m = document.getElementById('shelfKindModal'); if (!m || m.style.display !== 'flex') return;
            e.preventDefault(); shBack();
            const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 400);   // 닫는 톡이 밑의 것까지 누르지 않게
        }, true);
    })();
    /* 📦 기본상품점 옮기기 (도련 10-25 · 🗄️ 문구함 gdCabMovable 과 같게) : 아무 데나 잡고 8px 넘게 끌면 옮겨져요 · 짧게 톡은 그대로 · 끈 뒤 톡은 무시 · ✕ 는 끌기 아님 */
    (function objMovable() {
        const go = () => ['shelfCornerModal', 'shelfKindModal'].forEach(id => {
            const w = document.querySelector('#' + id + ' > .obj-win'); if (!w || w.dataset.mv) return; w.dataset.mv = 1;
            let d = null, swallow = false;
            w.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('.mt-x, .modal-title, .sh-zoom')) return; d = { x: e.clientX, y: e.clientY, ox: parseFloat(w.style.left) || 0, oy: parseFloat(w.style.top) || 0, on: false, id: e.pointerId }; });   // 제목 줄은 js/winmove.js 가 옮겨요 (두 번 안 움직이게) · 확대 창 안은 끌기 X
            w.addEventListener('pointermove', e => {
                if (!d || e.pointerId !== d.id) return;
                const dx = e.clientX - d.x, dy = e.clientY - d.y;
                if (!d.on) { if (Math.hypot(dx, dy) < 8) return; d.on = true; w.setPointerCapture(e.pointerId); w.classList.add('moving'); }
                const r = w.getBoundingClientRect(), bl = r.left - (parseFloat(w.style.left) || 0), bt = r.top - (parseFloat(w.style.top) || 0);
                w.style.left = Math.max(8 - bl, Math.min(innerWidth - 8 - r.width - bl, d.ox + dx)) + 'px';
                w.style.top = Math.max(40 - bt, Math.min(innerHeight - 8 - r.height - bt, d.oy + dy)) + 'px';
                e.preventDefault();
            });
            const end = () => { if (d && d.on) { swallow = true; setTimeout(() => { swallow = false; }, 0); w.classList.remove('moving'); } d = null; };
            w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
            w.addEventListener('click', e => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
            addEventListener('resize', () => { w.style.left = w.style.top = ''; });
        });
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    })();

        window.bkStarterSheets = bkStarterSheets; window.bkStarterTools = bkStarterTools; window.shWalk = shWalk; window.shRefillHtml = shRefillHtml; window.openShelf = openShelf; window.shOpenKind = shOpenKind;
        window.shCorner = shCorner; window.shBack = shBack; window.shCatList = shCatList; window.shPage = shPage;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['shop'] = true;
