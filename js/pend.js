/* 말랑달콤 다이어리 - js/pend.js
   🛟 못 올린 것 이 기기 보관 : 보관 · 꺼질 때 저장 · 다음에 켤 때 되살리기
   쓰는 부품 : drvkey · drvload · drive · drvsave · drvname · app · coll */

        /* 🛟 못 올린 것 이 기기 보관 (도련 11-22) : 바꾼 뒤 3초 쉬면 (계속 바꿔도 10초에 한 번) 브라우저에 보관
           = 앱이 갑자기 꺼져도 (브라우저가 죽음 · 폰이 앱을 끔 · 전원) 다음에 켜면 알아서 올려요 (recoverPendingBackup)
           · 바뀔 때마다 바로는 안 해요 (앱이 느려져요) · 드라이브 올리기 1분은 그대로 (요청 줄이기) · 앱을 내릴 때 · 못 올렸을 때는 예전처럼 바로 */
        const PEND_MS = 1000, PEND_MAX_MS = 3000;   // 🛟 1초 쉬면 · 계속 바꿔도 3초에 한 번 (도련 12-02 : 3 · 10초 사이에 끄면 빠졌어요)
        let pendTimer = null, pendSince = 0;
        function pendNow() {
            pendTimer = null; pendSince = 0;
            if (drive.reopening || drive.stopped || !drive.ready || drive.guest || drive.wiped || !drive.dirty) return;
            savePending();
        }

        /* =====================================================================
           📴 화면이 꺼지는 순간(잠금 / 홈 버튼 / 앱·탭 전환 / 창 닫기) 자동 저장
           - 아이폰·안드로이드·아이패드 모두 화면이 꺼지면 페이지가 '숨김' 상태가 되어
             visibilitychange(hidden) / pagehide / freeze 이벤트가 발생합니다.
           - 그 즉시 ① 편집 중인 내용을 메모리에 반영하고 ② 날짜별 json 파일로 업로드를 시작합니다.
           - 화면이 꺼지면 브라우저가 앱을 곧바로 멈출 수 있어서, 업로드가 끝나기 전에 멈추는 경우를
             대비해 이 기기에 임시 보관본도 함께 남기고, 다음에 열 때 자동으로 복구를 물어봅니다.
           ===================================================================== */
        /* 임시 보관 : 탭마다 따로 (탭 두 개가 서로 덮어쓰지 않게) · 두 곳에 같이 남겨요
           - localStorage : 바로 써져서 화면이 꺼지는 순간에도 안전 (약 5MB 까지)
           - IndexedDB    : 사진이 많은 날처럼 큰 내용도 담겨요 (수백 MB) */
        const PEND_TAB = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        const PEND_LS = PENDING_KEY + ':' + PEND_TAB;
        let pendDbP = null;
        function pendDb() {
            if (window.dvNoSave && dvNoSave()) return Promise.resolve(memIdb('mallang-pending'));   // 🫧 로그인 없이 = 메모리
            if (!pendDbP) pendDbP = new Promise(ok => {
                try {
                    const r = indexedDB.open('mallang-pending', 1);
                    r.onupgradeneeded = () => r.result.createObjectStore('p');
                    r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null);
                } catch (e) { ok(null); }
            });
            return pendDbP;
        }
        async function pendTx(mode, fn) {
            const db = await pendDb(); if (!db) return null;
            return new Promise(ok => {
                try {
                    const tx = db.transaction('p', mode), r = fn(tx.objectStore('p'));
                    tx.oncomplete = () => ok(r ? r.result : true); tx.onerror = tx.onabort = () => ok(null);
                } catch (e) { ok(null); }
            });
        }
        /* 🧷 겹친 사본 (도련 12-02) : 같은 칸 · 같은 날을 두 기기가 고쳤으면 드라이브 것이 이기고 · 진 쪽(이 기기 것)은 이 기기 'mallang-conflict' 에 계정마다 · 30일 · 묻지 않아요 (도련 11-22)
           📊 상황판 / 콘솔 dvConflicts() 로 꺼내 볼 수 있어요 */
        let cfDbP = null;
        function cfDb() {
            if (window.dvNoSave && dvNoSave()) return Promise.resolve(memIdb('mallang-conflict'));
            if (!cfDbP) cfDbP = new Promise(ok => { try { const r = indexedDB.open('mallang-conflict', 1); r.onupgradeneeded = () => r.result.createObjectStore('c', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } });
            return cfDbP;
        }
        async function keepConflict(L) {
            const db = await cfDb(); if (!db) return;
            const who = pendWho(), at = Date.now();
            await new Promise(ok => { try { const tx = db.transaction('c', 'readwrite'), st = tx.objectStore('c'); L.forEach(x => st.add({ who, at, k: x.k, v: x.v })); tx.oncomplete = tx.onerror = tx.onabort = () => ok(); } catch (e) { ok(); } });
            diag('conflict', { n: L.length, k: L.map(x => x.k).join(',').slice(0, 160) });
            try { const tx = db.transaction('c', 'readwrite'), st = tx.objectStore('c'), r = st.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return; if (at - (c.value.at || 0) > 30 * 864e5) c.delete(); c.continue(); }; } catch (e) {}   // 30일 지난 사본은 정리
        }
        window.dvConflicts = async () => { const db = await cfDb(); if (!db) return []; return new Promise(ok => { try { const r = db.transaction('c').objectStore('c').getAll(); r.onsuccess = () => ok((r.result || []).filter(x => x.who === pendWho())); r.onerror = () => ok([]); } catch (e) { ok([]); } }); };
        function savePending() {
            if (drive.wiped) return Promise.resolve(false);
            try {
                const items = {}, b = {}, bv = {}, bk = {};
                drive.dirtyKeys.forEach(k => { items[k] = store.getItem(k); });          // null = 내용을 지운 날
                if (drive.inflight && !(drive.inflight in items)) items[drive.inflight] = store.getItem(drive.inflight);
                Object.keys(items).forEach(k => {                                         // 그때 드라이브 파일의 수정 시각 (기기 시계가 아니라 구글 시각)
                    if (isOwnFile(k)) { if (drive.dayMeta.has(k)) b[k] = drive.dayMeta.get(k); }
                    else if (isSettingKey(k)) {
                        const f = drive[KEY_FILES[keyFile(k)].prop]; b[k] = f && f.modifiedTime || '';
                        if (drive.base.has(k)) bk[k] = drive.base.get(k);                // 🧷 이 칸이 바뀌기 전 드라이브 값
                        if (keyFile(k) === 'cafe' && drive.cafeBase.has(k)) bv[k] = drive.cafeBase.get(k);   // ☕ 합칠 때 기준
                    }
                });
                const rec = { savedAt: Date.now(), tab: PEND_TAB, who: pendWho(), items, b, bv, bk };   // who : 어느 계정 · 어느 폴더 것인지
                let ls = false;
                if (!(window.dvNoSave && dvNoSave())) try { localStorage.setItem(PEND_LS, JSON.stringify(rec)); ls = true; }   // 🫧 로그인 없이 = 브라우저에 안 남겨요
                catch (e) { try { localStorage.removeItem(PEND_LS); } catch (x) {} }     // 너무 커서 못 담으면 옛 보관본이 남지 않게 지우고 IndexedDB 만
                return pendTx('readwrite', st => st.put(rec, PEND_TAB)).then(r => r != null || ls);   // → 이 브라우저에 저장됐나
            } catch (e) { return Promise.resolve(false); /* 임시 보관은 포기하고 업로드만 시도 */ }
        }
        function clearPending() {
            try { localStorage.removeItem(PEND_LS); } catch (e) {}
            pendTx('readwrite', st => st.delete(PEND_TAB));
        }
        /* 이 기기에 남아 있는 모든 탭의 보관본 → 하나로 (같은 내용 칸은 가장 나중에 보관한 것) */
        /* 임시 보관본은 그것을 만든 곳(구글 계정 · 이 브라우저)에서만 복구해요 : 다른 계정 · 하드 폴더로 섞여 들어가지 않게 (도련 · 2026-10-13) */
        function pendWho() { return drive.local ? 'device' : 'g:' + ((typeof COLL !== 'undefined' && COLL.who) || ''); }
        async function readAllPending() {
            const recs = [], lsKeys = [], tabs = [], who = pendWho();
            const mine = r => r && r.items && r.who === who;
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith(PENDING_KEY)) { try { const r = JSON.parse(localStorage.getItem(k)); if (mine(r)) { recs.push(r); lsKeys.push(k); } } catch (e) {} }
                }
            } catch (e) {}
            const vals = await pendTx('readonly', st => st.getAll());
            if (Array.isArray(vals)) vals.forEach(r => { if (mine(r)) { recs.push(r); if (r.tab) tabs.push(r.tab); } });
            const forget = async () => {
                lsKeys.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
                if (tabs.length) await pendTx('readwrite', st => { tabs.forEach(t => st.delete(t)); });
            };
            if (!recs.length) return { p: null, forget };
            recs.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));               // 오래된 것부터 → 나중 것이 덮어요
            const p = { savedAt: 0, items: {}, b: {}, bv: {}, bk: {}, at: {} };
            recs.forEach(r => {
                if (typeof r.items !== 'object') return;
                Object.keys(r.items).forEach(k => {
                    p.items[k] = r.items[k]; p.at[k] = r.savedAt || 0;
                    if (r.b && k in r.b) p.b[k] = r.b[k]; else delete p.b[k];
                    if (r.bv && k in r.bv) p.bv[k] = r.bv[k]; else delete p.bv[k];
                    if (r.bk && k in r.bk) p.bk[k] = r.bk[k]; else delete p.bk[k];
                });
                p.savedAt = Math.max(p.savedAt, r.savedAt || 0);
            });
            return { p, forget };
        }
        function saveOnScreenOff() {
            if (drive.reopening || drive.stopped) return;                       // ☁ 드라이브 것으로 새로 여는 중 · 🔌 멈춘 기기 = 버린 것을 남기지 않아요
            try { if (!turn) saveData(false); } catch (err) {}      // 편집 중인 글/스티커를 메모리(store)에 반영
            if (!drive.ready || drive.guest || drive.wiped) return;  // 로그인 전 · 게스트면 저장할 곳이 없음 · 🗑 폴더가 지워졌으면 올리지 않음
            holdRun();                                               // ⏸ 미뤄 둔 것도 지금
            if (window.dzSetPush) dzSetPush();   // ⚙ 도안앱 설정 (바뀐 게 있을 때만 · 그리던 도안은 이 기기에만)
            if (drive.dirty || drive.uploading) {
                savePending();                                       // 업로드 전에 먼저 이 기기에 안전하게 보관
                if (drive.dirty) flushUpload();                      // 디바운스(3초) 기다리지 않고 즉시 업로드
            }
        }
        /* 다음에 열었을 때, 업로드되지 못한 임시 보관본(변경된 날짜만)이 있으면 복구
           - 기기 시계는 믿지 않아요 : 보관할 때 적어 둔 '그때 드라이브 파일의 수정 시각'과 지금 수정 시각을 비교해요
             · 같으면 그 사이 아무도 안 고친 것 → 이 기기 것을 그대로 올려요
             · 다르면 그 사이 다른 기기가 고친 것 → ☁ 드라이브 것 그대로 · 이 기기 것은 버려요 (일기 · 설정 모두 · 휴지통에도 안 넣어요 · 도련 11-22)
             · 🤫 묻지 않아요 (도련 11-22 : 사용자는 어떻게 할지 몰라요 · 앱이 알아서)
             · ☕ 카페 기록은 묻지 않고 양쪽을 합쳐요 (cafeMerge)
           - 지금 드라이브 내용이 보관본과 같으면 (이미 올라감) 아무것도 안 해요 */
        async function recoverPendingBackup() {
            const { p, forget } = await readAllPending();
            if (!p) { await forget(); return; }
            if (!drive.local && !(await getFolder([TOP_FOLDER_NAME], false).catch(() => 'x'))) { await forget(); return; }   // 🗑 말랑달콤 폴더가 없으면 옛 보관본은 버려요 (처음 상태)
            const B = p.b && typeof p.b === 'object' ? p.b : {}, BV = p.bv && typeof p.bv === 'object' ? p.bv : {}, BK = p.bk && typeof p.bk === 'object' ? p.bk : {};
            const safe = [], cafe = [];
            let keep = false;                                                           // 💤 목록을 못 읽어 비교 못 한 칸이 있으면 보관본을 지우지 않아요
            for (const k of Object.keys(p.items)) {
                const v = p.items[k];
                if (!k.startsWith('diary_') && !VAULT_KEYS.includes(k) && !isPageKey(k) && !isBookKey(k) && !isStateKey(k)) continue;
                if (!(v === null || typeof v === 'string')) continue;
                const dk = isOwnFile(k);
                let now;
                if (dk) {
                    await ensureKeyLoaded(k);
                    if (!drive.loadedDays.has(k)) continue;                             // 드라이브 내용을 읽지 못하면 건드리지 않음
                    if (isBookKey(k)) { if (v) store.setItem(k, JSON.stringify(dkInfoMerge(JSON.parse(v), JSON.parse(store.getItem(k) || '{}')))); continue; }
                    if (isStateKey(k)) { if (v) store.setItem(k, JSON.stringify(stateMerge(JSON.parse(v), JSON.parse(store.getItem(k) || '{}')))); continue; }   // 📔 상태.json 도 묻지 않고 합쳐요   // 📕 다이어리.json 은 묻지 않고 합쳐요
                    const idx = await idxOfKey(k, false);
                    const f = idx && idx.files.get(fileOfKey(k));
                    now = f ? f.modifiedTime || '' : '';
                } else if (isSettingKey(k)) {
                    const w = keyFile(k);
                    if (KEY_FILES[w].lazy) {                                            // 💤 쓸 때 읽는 목록 (소품 · 배경지 · 빈스티커첩 · 바인더 재료 …) = 비교하기 전에 먼저 읽어요 (도련 11-09 · 안 읽고 비교하면 아무도 안 고쳤는데 '다른 기기가 고쳤어요'로 물었어요)
                        try { await keyFileLoad(w); } catch (e) { keep = true; continue; }   // 못 닿으면 이 칸은 보관본을 남겨 두고 다음에 다시
                        if (drive.lazyBad.has(w)) continue;                             // 🔐 못 여는 목록 = 덮어쓰지 않아요
                    }
                    const sf = drive[KEY_FILES[w].prop];
                    now = sf && sf.modifiedTime || '';
                } else continue;
                if (store.getItem(k) === v) continue;                                   // 내용이 같음 (이미 올라갔어요)
                if (!dk && keyFile(k) === 'cafe') cafe.push(k);
                else if (k in B && B[k] === now) safe.push(k);                          // 그 사이 아무도 안 고쳤어요
                else if (!dk && k in BK && BK[k] === store.getItem(k)) safe.push(k);    // 🧷 파일은 바뀌었어도 이 칸은 그대로 = 이 기기 것을 올려요 (도련 12-02 : 같은 파일의 다른 칸이 먼저 올라가서 통째로 버려지던 구멍)
                //                                                                         그 사이 다른 기기가 고쳤어요 = ☁ 드라이브 것 그대로 (이 기기 것은 버려요 · 휴지통에도 안 넣어요 · 도련 11-22)
            }
            const lost = Object.keys(p.items).filter(k => !safe.includes(k) && !cafe.includes(k) && (k.startsWith('diary_') || isOwnFile(k)) && p.items[k] !== store.getItem(k) && p.items[k] != null);
            if (lost.length) await keepConflict(lost.map(k => ({ k, v: p.items[k] })));   // 🧷 다른 기기와 겹친 칸 = 드라이브 것을 따르고 이 기기 것은 사본으로 (버리지 않아요 · 도련 12-02)
            if (!keep) await forget();
            diag('pendRecover', { all: Object.keys(p.items).length, safe: safe.length, cafe: cafe.length, drop: Object.keys(p.items).filter(k => !safe.includes(k) && !cafe.includes(k)).join(',').slice(0, 200) });   // 🧾 이어 올리기 (도련 12-02)
            if (!safe.length && !cafe.length) return;
            const put = k => { const v = p.items[k]; if (v === null) store.removeItem(k); else store.setItem(k, v); };
            try {                                                               // 🤫 묻지 않고 앱이 알아서 (도련 11-22 '사용자는 이런 메세지가 나오면 어떻게 할지 몰라요')
                safe.forEach(put);                                              // 그 사이 아무도 안 고쳤어요 = 이 기기 것을 그대로 올려요
                cafe.forEach(k => { const m = cafeMerge(k, BV[k], p.items[k], store.getItem(k)); if (m !== store.getItem(k)) store.setItem(k, m); });   // ☕ 카페 기록 = 양쪽을 합쳐요
                applyLoadedData();
                await flushUpload({ force: true });
            } catch (e) { showMsg('⚠ 복구에 실패했어요.'); }
        }

        /* 화면 꺼짐 / 앱 전환 (아이폰·안드로이드·아이패드 공통) */
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) saveOnScreenOff();
            else { refreshTokenIfNeeded(); checkRemote(); }
        });
        /* 아이폰 사파리·홈 화면 앱에서 페이지가 떠날 때 (visibilitychange 보완) */
        window.addEventListener('pagehide', saveOnScreenOff);
        /* 안드로이드 크롬 등에서 페이지가 동결될 때 */
        document.addEventListener('freeze', saveOnScreenOff);
        /* 데스크톱에서 창/탭을 닫을 때 */
        window.addEventListener('beforeunload', (e) => {
            saveOnScreenOff();
            if (drive.ready && !drive.guest && !drive.wiped && (drive.dirty || drive.uploading)) { e.preventDefault(); e.returnValue = ''; }
        });

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pend'] = true;
