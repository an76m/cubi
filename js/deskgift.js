/* 말랑달콤 다이어리 - js/deskgift.js
   🎁 처음 선물 : 무엇을 줄지 · 준 기록 · 이어서 주기
   쓰는 부품 : deskown · deskfn · desktape · gdown · desk · deskbag · deskitem */

        /* 🎁 처음 선물 = 누가 줬는지 기억하는 내 물건 (도련 11-07 · 선물 폴더 · _선물.json 없음)
             받으면 그 종류 폴더 목록에 다른 것과 똑같이 한 줄 · 그 줄에 from: 'basic' + start: 1 (앱 안에서는 g: 1 · 도련 11-09 처음받기 · 스티커 종이도 같아요)
             처음 선물을 줬다 = 설정.json 'diary_gifted' (다시 주지 않아요 · 다 버린 사람도) */
        const giftOn = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && typeof getFolder === 'function';
        const isGift = o => !!(o && (o.g || o.start));                            // 🎁 처음받기 (도련 11-09 · 저장 = start: 1 · 앱 안 = g: 1)
        window.isGift = isGift;
        const GIFTED_KEY = 'diary_gifted', GIFTED_LOCAL = 'malang_gifted';
        const giftGiven = () => typeof prefGet === 'function' && !!prefGet(GIFTED_KEY, GIFTED_LOCAL);
        function giftMark() { if (giftGiven() || typeof prefSet !== 'function') return; prefSet(GIFTED_KEY, GIFTED_LOCAL, Date.now()); giftTodoStart(); }   // 🗓 '줬다' 표시와 남은 선물 할 일을 늘 같이 (도련 12-05 : 따로 찍히면 그사이 꺼졌을 때 마테 선물이 영영 안 왔어요 · tests/t_sched)
        window.giftMark = giftMark;  window.giftGiven = giftGiven;
        /* 되살리기에 넘기는 처음 선물 = 백업 속 from 선물 : 처음 선물을 준 적이 없으면 null */
        async function giftRead() {
            if (!giftGiven()) return null;
            /* 처음 선물 = 상품공방 '처음받기' 그대로 (선물 u = 상품 id · 백업 없음 · 도련 11-17) */
            const G = (k, first) => first();
            const ids = f => { try { return f() || []; } catch (e) { return []; } };
            return { v: 3,
                desk: G(DK_OWN_KEY, () => dkStarter().map(o => ({ u: o.u, id: o.id }))).map(o => ({ u: o.u, id: o.id })),
                gd: G('diary_gd_own', () => ids(() => window.gdStarter && gdStarter()).map(id => ({ u: id, id }))).map(o => o.u || o.id),
                ds: G('diary_skin_own', () => ids(() => window.dsGiftIds && dsGiftIds()).map(id => ({ u: id, id }))).map(o => ({ u: o.u, id: o.id })),
                bg: G('diary_bg_own', () => ids(() => window.bgoGiftIds && bgoGiftIds()).map(id => ({ u: id, p: id }))).map(o => ({ u: o.u, p: o.p })) };
        }

        /* 드라이브를 읽은 뒤 : 소품 · 문구 목록이 아직 없으면 → 되살리기 (백업 · 백업 속 선물 · 소품 · 문구 폴더) · 아무것도 없으면 처음 선물 (책상 소품 모두 + 문구 모두) */
        let giftBusy = false;
        async function giftEnsure() {
            if (window.PROD_OFF) return;                                          // 🛟 상품 서버가 없으면 처음 선물 · 되살리기는 쉬어요 (빈 상품 목록으로 판단하면 가진 것을 잘못 덮어써요 · 도련 12-07)
            if (DK.partial && drive.deskLocked) { dkOwnReady().catch(() => {}); return; }   // 💤 배치.json 을 못 열었어요 → 먼저 가진 것 목록을 읽고 (읽은 뒤 다시 와요)
            if (DK.posLost) DK.posLost = false;                                    // 📍 자리만 잃었어요 (배치.json 이 없어짐) = 가진 것은 목록 그대로 · 모두 보관함에 (백업 없음 · 도련 11-17)
            let gdNull = window.gdOwnList ? gdOwnList() === null : false;
            if (giftBusy || DK.edit || typeof drive === 'undefined' || !(drive.ready || drive.guest) || (drive.deskLocked && DK.lockTried) || (!DK.fresh && !gdNull && !drive.deskLocked)) return;
            giftBusy = true;
            try {
                let had = null, files = null, lostD = false, lostG = false;
                if (giftOn()) {
                    try { had = await giftRead(); }
                    catch (e) { console.warn('기본세트 · 되살리기', e); return; }   // 못 읽으면 다음에 (선물을 두 번 주지 않게)
                    if (drive.deskLocked) {                                       // 🔐 배치.json 이 깨졌어요 : 내 백업이 열리면(내 열쇠가 맞아요) 되살려서 새로 쓰고 · 아니면 그대로 둬요 (남의 파일일 수 있어요)
                        DK.lockTried = true;
                        if (!had) { if (window.showMsg) showMsg('🔐 책상 정보(설정 폴더의 책상 · 목록 파일)를 열 수 없어요.<br><span style="font-size:12px;color:#777;">다른 계정의 파일이거나 깨진 파일이에요. 그 파일은 건드리지 않았어요.</span>'); return; }
                        drive.deskLocked = false; DK.fresh = true;
                    }
                    lostD = keyMade('dkown'); lostG = keyMade('gdown');   // 📝 목록 파일을 만든 적이 있어요 = 없어진 것 · 아니면 처음 선물 그대로 (폴더를 안 뒤져요 · 도련 11-07)
                    if (had && ((DK.fresh && lostD) || (gdNull && lostG))) { try { files = await dkScan(); } catch (e) { console.warn('되살리기', e); return; } }
                }
                const back = !!had;                                                   // 예전에 쓰던 사람 (처음 선물을 받은 적 있어요) → 되살리기
                if (DK.fresh && !back && giftOn() && window.driveGiftClaim && !(await driveGiftClaim())) {   // 🎁 다른 기기가 지금 처음 선물을 주는 중 (도련 12-02 : 두 번 받지 않게) → 조금 뒤 새로 열어서 그 선물을 받아 와요
                    diag('giftWait', {}); setTimeout(() => location.reload(), 15000); return;
                }
                if (window.gdOwnList) gdNull = gdOwnList() === null;
                if (DK.fresh) {
                    DK.items = back ? dkRebuild(had, files) : dkStarter().map(o => Object.assign(o, { g: 1 }));
                    if (!back) giftMark();                                             // 🎁 처음 선물을 줬어요 (다시 주지 않게)
                    DK.fresh = false; dkSave();                                        // 🪑 소품 / 목록1.json (선물도 받은 것과 똑같이 · 도련 11-07)
                    if (lostD) diag('rescue', { w: 'dk', n: DK.items.length });
                    /* 🗓 처음 선물 남은 일 = giftMark 가 같이 시작해요 */   // 🗓 처음 선물 남은 일 = 할 일 목록 (끊겨도 다음에 이어서 · js/sched.js)   // 🛟 첫 백업은 처음 선물을 다 넣은 뒤 (도련 11-06 · 마테 자리까지)                // 🎁 처음 온 다꾸러 = 기본 펜꽂이 · 서랍장 한 칸을 미리 이어 둬요 (도련 11-02) · 처음 선물 테이프 (도련 11-04) · 그 밖의 스티커 · 스티커첩 · 페이지 다이어리 (도련 11-06)
                    deskItemsRender(); deskModeRender();
                }
                if (gdNull) {
                    if (back && window.gdSetList) {
                        const seen = window.goneHeal ? goneHeal('gd') : new Set(), L = [];   // 🚛 영구삭제 번호는 되살리지 않아요 (도련 11-11)
                        (files ? files.gd : []).forEach(f => { if (!seen.has(f.u)) { seen.add(f.u); L.push({ u: f.u, id: f.id, c: f.c }); } });   // ✏️ 하나하나 (같은 것이 여럿이어도 · 도련 11-07)
                        (had && Array.isArray(had.gd) ? had.gd : []).forEach(id => { if (!seen.has(id)) { seen.add(id); L.push({ u: id, id, g: 1 }); } });   // 🎁 선물 = u 가 디자인 id
                        gdSetList(L);
                        if (lostG) diag('rescue', { w: 'gd', n: L.length });
                    } else if (window.gdSetList) { gdSetList((window.gdStarter ? gdStarter() : []).map(id => ({ u: id, id, g: 1 }))); giftMark(); }   // 🎁 처음 온 다꾸러 = 핀셋 + 필기구 5 (문구 목록 from 선물 · 나머지는 🏪 기본상품점 · 도련 11-01)
                }
            } finally { giftBusy = false; }
        }
        /* 🎁 처음 선물 테이프 (도련 11-04 · 상품공방 마스킹테이프 '처음받기') : 한 롤씩 받아서 (내 스티커 목록) 책상 위 정리함 상품 '처음담기' 칸에 꽂아요 (도련 11-06 · 어느 정리함에도 없는 롤은 스티커 서랍에만) */
        async function dkStarterTapes() {
            try {
                if (!window.sbStarterTapes || !window.ownTake || !(window.ownMode && ownMode())) return false;
                const had = window.ownList ? await ownList(true, 'tape') : null; if (!Array.isArray(had)) return false;
                if (had.some(e => e.start)) return true;                              // 🗓 이미 받았어요 (이어 하기 · 두 번 주지 않아요 · 칸은 점검표가 채워요 js/desktape.js)
                const L = await sbStarterTapes(), ds = await Promise.all(L.map(t => t.take().catch(e => { console.warn('🎁 처음 선물 테이프', t.id, e); return null; })));   // 무늬는 한꺼번에 (빨라요)
                const its = ds.map((d, i) => d && { tmp: `tmp-${i}-${Date.now()}`, th: d.th, q0: d.q0, d, pid: L[i].id }).filter(Boolean);   // 🎀 어느 칸 = 정리함 상품 '처음담기' (pid = 테이프 상품 id)
                if (window.dktStarterShow) dktStarterShow(its);                     // 👀 보이는 것부터 : 정리함에 바로 (도련 11-04)
                let ids = [];                                                         // 💾 드라이브 저장은 뒤에서 한 번에 (종이 파일 동시에 · 목록 한 번 · 도련 11-04)
                try { ids = window.ownTakeMany ? await ownTakeMany(its.map(it => Object.assign(it.d, { from: 'basic', start: 1 }))) : []; } catch (e) { console.warn('🎁 처음 선물 테이프', e); }   // 🎁 처음받기 = 무료(basic) + start (도련 11-09)
                its.forEach((it, i) => { if (ids[i] && window.dktStarterReal) dktStarterReal(it.tmp, ids[i]); else if (window.dktStarterDrop) dktStarterDrop(it.tmp); });
                return ids.filter(Boolean).length === its.length;
            } catch (e) { console.warn('🎁 처음 선물 테이프', e); return false; }
        }
        /* 🎁 그 밖의 처음 선물 (도련 11-06 · 상품공방 '처음받기' 체크 = 처음 온 다꾸러에게 · 앱은 상품공방이 체크한 것만 줘요)
           🏷️ 씰 · 🧩 조각 · 📄 모조지 · 🧻 떡메 · 📃 속지 · 📝 메모지 · 🎁 캡슐 = 그 종류 목록 (js/shop.js bkStarterSheets · 로그인 · 폴더 저장일 때)
           📒 스티커바인더 · 🤍 이형지북 = 📥 받은 목록 (종류 없이 · bkStarterTools · 도련 11-08) · 📓 페이지노트 · 🗂️ 페이지바인더 = 내가 만든 칸 (js/dymaker.js dmkStarter) */
        async function dkStarterDy() { try { if (window.dmkStarter) await dmkStarter(); return true; } catch (e) { console.warn('🎁 처음 선물 다이어리', e); return false; } }
        async function dkStarterTools() {
            if (!window.ownTakeMany || !(window.ownMode && ownMode())) return false;
            try { if (window.bkStarterTools) await bkStarterTools(); return true; } catch (e) { console.warn('🎁 처음 선물 스티커첩', e); return false; }
        }
        async function dkStarterSheets() {
            if (!window.ownTakeMany || !(window.ownMode && ownMode())) return false;
            try {
                const ds = window.bkStarterSheets ? await bkStarterSheets() : []; if (!ds.length) return true;
                ds.forEach(d => Object.assign(d, { from: 'basic', start: 1 }));     // 🎁 처음받기 = 무료(basic) + start (캡슐도 · 도련 11-09)
                const ids = await ownTakeMany(ds), cap = ds.find((d, i) => d.cap && ids[i]);
                if (cap && window.capsGiftPop) capsGiftPop(cap.cap);              // 🎁 캡슐 = '첫 선물이 도착했어요' 창 (js/gacha.js)
                return ids.filter(Boolean).length === ds.length;
            } catch (e) { console.warn('🎁 처음 선물 스티커', e); return false; }
        }
        /* 🗓 처음 선물 할 일 목록 (도련 12-02 : 받자마자 끄면 남은 선물이 영영 안 왔어요) : 설정 'diary_gift_todo' = 남은 일 [이름 …] (드라이브 · 기기 보관 바로)
           하나 끝날 때마다 지워요 · 끊기면 다음에 열 때 남은 것만 (js/sched.js '처음 선물') · 모두 끝 = 키를 지워요 */
        const GIFT_TODO = 'diary_gift_todo', GIFT_TODO_L = 'malang_gift_todo';
        const GIFT_STEP = { links: async () => { dkStarterLinks(); return true; }, dy: dkStarterDy, tapes: dkStarterTapes, tools: dkStarterTools, sheets: dkStarterSheets };
        const giftTodo = () => { const v = typeof prefGet === 'function' ? prefGet(GIFT_TODO, GIFT_TODO_L) : null; return Array.isArray(v) ? v.filter(k => GIFT_STEP[k]) : []; };
        const giftTodoPut = L => { if (typeof prefSet !== 'function') return; prefSet(GIFT_TODO, GIFT_TODO_L, L.length ? L : null); if (window.driveSaveSoon) driveSaveSoon(); };
        function giftTodoStart() { giftTodoPut(Object.keys(GIFT_STEP)); if (window.schedKick) schedKick(); }
        let giftRun = null;
        async function giftResume() {
            if (giftRun) return giftRun;
            if (!giftTodo().length) return true;
            DK.starting = true;
            giftRun = (async () => {
                for (const k of giftTodo()) {
                    if (DK.edit) return false;
                    let ok = false; try { ok = await GIFT_STEP[k](); } catch (e) { console.warn('🎁 처음 선물', k, e); }
                    if (ok === false) return false;                                   // 순서대로 (앞이 안 되면 다음에 다시)
                    giftTodoPut(giftTodo().filter(x => x !== k));
                }
                return true;
            })();
            try { return await giftRun; } finally { giftRun = null; DK.starting = false; if (window.dktPaint) dktPaint(); }
        }
        if (window.schedTask) schedTask('처음 선물', () => giftResume());   // 🛟 남은 처음 선물 이어 하기 (끊겼던 것만)
        /* 🎁 처음 연결 (도련 11-06 · 상품공방 책상소품 '처음연결' · '처음칸' · 앱은 그대로 따라 해요) : 소품 전체 = ✏️ 펜꽂이 · 📔 다이어리 기능 · 서랍 칸 = 🗄️ 문구함 · 📔 · 스티커 한 종류 (이름표 = 글)
           처음 선물로 놓인 소품 · 상품 순서대로 · 한 창 = 한 자리 (먼저 고른 소품) · 이미 연결이 있으면(다른 기기 · 되살리기) 그대로 */
        function dkStarterLinks() {
            if (typeof prefGet !== 'function' || DK.edit) return;
            const desk = dkOnDesk(), v = prefGet(DK_FN_KEY, DK_FN_LOCAL), M = v && typeof v === 'object' ? Object.assign({}, v) : {}, H = dkHomes();
            const taken = k => k in M || Object.keys(H).some(u => (H[u] || []).some(e => e.k === k));
            let chM = false, chH = false;
            DESK_ITEMS.forEach(d => {
                const o = desk.find(x => x.id === d.id); if (!o) return;
                if (d.link && dkHoldOk(o.id).includes(d.link) && !dkSlots(o.id) && !taken(d.link) && !Object.values(M).includes(o.u)) { M[d.link] = o.u; if (!o.tag) o.tag = dknWordTag(d.link); chM = true; }
                const S = dkSlots(o.id), F = d.firstSlots; if (!S || !F) return;
                Object.keys(F).sort((a, b) => a - b).forEach(n => {
                    const s = Math.round(+n) - 1, k = String(F[n] || '');
                    if (!(s >= 0 && s < S.length) || !dkHoldOk(o.id).includes(k) || taken(k) || (H[o.u] || []).some(e => e.s === s)) return;
                    H[o.u] = (H[o.u] || []).concat([{ k, s, r: S[s], tag: dknWordTag(k) }]); chH = true;
                });
            });
            if (chM) { dkSave(); prefSet(DK_FN_KEY, DK_FN_LOCAL, M); }
            if (chH) dkHomesSet(H);
            deskFnPaint(); if (typeof dknPaintAll === 'function') dknPaintAll();
        }
        window.deskGiftBusy = () => giftBusy || DK.fresh;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskgift'] = true;
