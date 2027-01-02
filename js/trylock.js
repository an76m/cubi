/* 말랑달콤 다이어리 - js/trylock.js
   🔒 적용해보기 = 저장 잠금 (도련 2027-01-02 '저장을 원천차단 · 다른 AI 가 상품을 가져와도 저절로')
   쓰는 부품 : app · drive · drvsave · pagesave · pend · tempsave
   - 잠그는 곳 = 상품이 아니라 브라우저의 저장하는 문 : 상품 코드가 무엇을 어떻게 저장하려 해도 여기서 막혀요 (상품마다 적을 것 없음)
       localStorage = 메모리에만 (그 창에서는 읽혀요) · IndexedDB = 아무것도 안 적혀요 · store (설정 · 일기) = 메모리에만 (js/drive.js) · 구글 드라이브 = 안 보내요 (js/drvnet.js gfetch)
   - 잠금 = shopTry(이름, true) (js/util.js · 🪑 적용해보기 · ✏️ 사용해보기 · 📖 펼쳐보기) · 창을 닫으면 풀리고 써 본 것은 버려요
   - 내 것 : shopSave() = 기본상품점에 들어가면 바로 · 써 보는 창을 열기 전에 한 번 더 = 이 브라우저에 모두 저장 (구글 드라이브는 기다리지 않아요 · 창을 닫은 뒤 평소처럼) · 다 저장돼야 창이 열려요
   - shopAfter(할 일) = 잠금이 풀린 뒤에 (뒤에서 도착한 선물처럼 잃으면 안 되는 내 것) */
(function () {
    'use strict';
    const on = () => shopTryOn(), LS = new Map();
    /* 잠겨 있어도 적는 것 = 써 보는 상품이 만드는 것이 아닌 것 (내 것 보관 · 로그인 · 받아 둔 사본) */
    const LS_OK = /^(?:gdrive_pending_backup|gdrive_authed$|malang_code$|malang_dev_mode$|malang_in$|malang_wipe_idb$|malang_rx_open$|malang_open_id(?::|$))/;
    const DB_OK = new Set(['mallang-pending', 'mallang-conflict', 'malang-drc', 'malang-list', 'malang-mine']);
    const dbOk = (db, st, how) => DB_OK.has(db) || (db === 'mallang-coll' && (st === 'orig' || st === 'list' || (st === 'outbox' && how !== 'add')));   // 모음 = 받아 둔 사본 · 이미 줄 서 있던 내 것만
    window.tryDbShut = (db, st, how) => on() && !dbOk(db, st, how);           // 🫧 로그인 없이 (js/util.js memIdb) 도 같은 규칙

    const S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, mine = (s, k) => s === window.localStorage && on() && !LS_OK.test(k);
    S.getItem = function (k) { return LS.size && mine(this, k) && LS.has(String(k)) ? LS.get(String(k)) : get.call(this, k); };
    S.setItem = function (k, v) { if (mine(this, k)) { LS.set(String(k), String(v)); return; } set.call(this, k, v); };
    S.removeItem = function (k) { if (mine(this, k)) { LS.set(String(k), null); return; } del.call(this, k); };
    if (window.IDBObjectStore) {
        ['put', 'add', 'delete', 'clear'].forEach(n => { const f = IDBObjectStore.prototype[n]; IDBObjectStore.prototype[n] = function () { return window.tryDbShut(this.transaction.db.name, this.name, n) ? this.count() : f.apply(this, arguments); }; });
        ['update', 'delete'].forEach(n => { const f = IDBCursor.prototype[n]; IDBCursor.prototype[n] = function () { const s = this.source.objectStore || this.source; return window.tryDbShut(s.transaction.db.name, s.name, n) ? s.count() : f.apply(this, arguments); }; });
    }

    /* 잠금이 풀린 뒤 */
    const Q = []; let qT = 0;
    const run = () => { qT = 0; if (on()) return; Q.splice(0).forEach(f => { try { f(); } catch (e) { console.warn('🔓', e); } }); };
    window.shopAfter = f => { if (!on()) { f(); return; } if (!Q.includes(f)) Q.push(f); };
    window.tryFree = () => { LS.clear(); if (!qT) qT = setTimeout(run, 0); };    // js/util.js shopTry 가 불러요

    /* 💾 내 것 모두 이 브라우저에 → 됐나 */
    async function save() {
        if (typeof drive === 'undefined' || !drive.ready || drive.guest || drive.wiped || drive.stopped || drive.reopening) return true;   // 👀 구경 = 저장할 내 것이 없어요
        if (isCoverOpen) await saveData(false);                                // 📔 펼쳐 둔 페이지
        if (!(await tsSaveAll())) return false;                                // ✏️ 꾸미던 페이지 · 그리던 도안 (임시보관)
        if (!drive.dirty && !drive.inflight) return true;
        return drive.local ? flushUpload() : savePending();                    // ⚙ 설정 · 목록 · 책상 · 일기 (🏠 로그인 없이 = 원본이 이 브라우저)
    }
    let job = null;
    window.shopSave = () => job || (job = (async () => {
        if (on()) return true;
        let ok = false; try { ok = await Promise.race([save(), waitMs(10000).then(() => false)]); } catch (e) { console.warn('💾 내 것 저장', e); }
        for (const t = Date.now(); ok && SHOP_TRY.send && Date.now() - t < 4000;) await waitMs(60);   // 드라이브에 보내던 중이면 그것만 마치고 (반쯤 보내다 끊기지 않게)
        return ok;
    })().finally(() => { job = null; }));
    /* 써 보는 창을 여는 길 (js/shopget.js) : 저장이 끝나야 열어요 */
    let wait = false;
    window.shopOpen = async go => {
        if (wait) return; wait = true; let ok = false; try { ok = await window.shopSave(); } finally { wait = false; }
        if (ok) go(); else showMsg('💾 내 것을 먼저 저장하지 못했어요<br>잠시 뒤에 다시 눌러 주세요<br><span style="font-size:12px;color:#777;">이 기기 저장공간이 가득 찼을 수 있어요</span>');
    };
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['trylock'] = true;
