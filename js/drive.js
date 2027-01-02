/* 말랑달콤 다이어리 - js/drive.js
   ☁ 드라이브 저장소 : 화면이 쓰는 값(store) · 바뀐 것 표시 · 모았다가 한 번에 올리기
   쓰는 부품 : pend · drvname · drvsave · savebadge */

        /* 메모리 저장소: 화면이 쓰는 값은 여기(문자열)에 두고, 변경된 것만 드라이브에 올립니다.
           - 다이어리 : dkp_<권 id>_3 → 말랑달콤/다이어리/<그 권 폴더>/펼침면3-….json · dkb_<권 id> → 다이어리-….json
           - 설정 데이터  : diary_ui_font 등  → 말랑달콤/설정/설정.json  (놀이 기록은 말랑달콤/설정/기록.json) */
        const store = {
            _m: new Map(),
            _silent: false,
            keys() { return Array.from(this._m.keys()); },
            getItem(k) { if (SHOP_TRY.st.size && SHOP_TRY.st.has(k)) return SHOP_TRY.st.get(k); return this._m.has(k) ? this._m.get(k) : null; },
            setItem(k, v) {
                v = String(v);
                if (shopTryOn()) { SHOP_TRY.st.set(k, v); return; }            // 🔒 써 보는 중 = 메모리에만 (js/trylock.js)
                if (v === 'undefined' || this._m.get(k) === v) return;
                const old = this._m.has(k) ? this._m.get(k) : null;
                this._m.set(k, v);
                if (!this._silent) markDirty(k, old);
            },
            removeItem(k) {
                if (shopTryOn()) { SHOP_TRY.st.set(k, null); return; }
                const old = this._m.has(k) ? this._m.get(k) : null;
                if (this._m.delete(k) && !this._silent) markDirty(k, old);
            },
            /* 드라이브에서 읽어온 값을 '변경됨' 표시 없이 넣기 (null이면 비우기) */
            putLoaded(k, v) { if (v === null || v === undefined) this._m.delete(k); else this._m.set(k, String(v)); },
            clear() { this._m.clear(); },
            toJSONString() {
                return '{' + this.keys().map(k => JSON.stringify(k) + ':' + this._m.get(k)).join(',') + '}';
            }
        };
        const drive = {
            client: null, token: null, expiresAt: 0,
            ready: false,      // 설정을 성공적으로 불러온 상태 (이때부터만 업로드 허용)
            local: false,      // 🏠 로그인 없이 이 브라우저 (js/devsave.js) : 드라이브와 똑같이 움직여요
            guest: false, uploading: false, needAuth: false, error: false, lastSaved: null,
            base: new Map(),   // 🧷 올리기 전 칸마다 '드라이브에 있던 값' (markDirty · savePending · recoverPendingBackup · 도련 12-02)
            rootId: null, wiped: false,   // 🗑 이 창이 본 말랑달콤 폴더 · 지워진 걸 알아챈 뒤 (rootGone · rootReset : 더 올리지 않고 처음 상태로 다시 열기)
            gen: 0,            // 다시 불러오기 할 때마다 증가 (예전 요청의 결과가 뒤늦게 섞이는 것 방지)
            inflight: null,    // 지금 업로드 중인 키
            settingsFile: null, cafeFile: null, deskFile: null, deskOwnFile: null, gdOwnFile: null, deskSetFile: null,   // { id, modifiedTime } : 마지막으로 읽거나 쓴 때의 드라이브 파일 (두 기기 확인용)
            cafeBase: new Map(),         // ☕ 카페 기록 : 마지막으로 드라이브에서 읽거나 올린 값 (두 기기가 같은 항목을 고쳤을 때 합치는 기준)
            dayMeta: new Map(),          // 'diary_2026_10_09' → 읽거나 쓴 때의 드라이브 파일 수정 시각 ('' = 그때 파일이 없었음)
            full: false,                 // 구글 저장공간이 꽉 참
            dirtyKeys: new Set(),        // 아직 드라이브에 올리지 못한 변경 (날짜/설정 키)
            lazyOn: new Set(), lazyBusy: new Map(), lazyBad: new Set(),   // 💤 쓸 때 읽는 목록 파일 (KEY_FILES lazy · 도련 11-07) : 읽음 · 읽는 중 · 못 연 것(덮어쓰지 않아요)
            loadedDays: new Set(),       // 드라이브에서 이미 읽어 온 날짜 (없는 날짜도 '읽음' 처리)
            dayLoads: new Map(),         // 읽는 중인 날짜 요청
            folderIds: new Map(),        // 폴더 경로 → 폴더 id 캐시
            alive: new Map(),            // 폴더 id → 살아 있다고 본 시각 (도련 11-05 · 30초 안에 또 확인하지 않아요 · 요청 줄이기)
            folderBusy: new Map(), folderMiss: new Map(),   // folderMiss = 방금 없다고 본 폴더 (15초 · 처음 온 다꾸러 말랑달콤 폴더를 여러 번 묻지 않게 · 도련 11-06)
            books: new Map(), bookBusy: new Map(),   // 📕 권 id → { folderId, files: Map(파일명 → 파일정보) }
            get dirty() { return this.dirtyKeys.size > 0; }
        };
        let uploadTimer = null, dirtySince = 0;   // dirtySince : 아직 안 올린 첫 변경 시각 (UPLOAD_MAX_WAIT_MS)
        let uploadChain = Promise.resolve(true);
        let pendingToken = null;
        function markDirty(key, old) {
            if (drive.guest) { if (typeof LOCAL_TEST !== 'undefined' && LOCAL_TEST && typeof localTestSave === 'function') localTestSave(); updateBadge(); return; }
            if (!drive.dirtyKeys.has(key) && !drive.base.has(key)) drive.base.set(key, old === undefined ? null : old);   // 🧷 바꾸기 전 값 = 드라이브에 있던 값 (칸마다 · 이어 올릴 때 다른 기기가 이 칸을 고쳤나 보는 기준 · 도련 12-02)
            drive.dirtyKeys.add(key);
            if (drive.ready) {
                if (!dirtySince) dirtySince = Date.now();
                clearTimeout(uploadTimer);
                if (!holdN) uploadTimer = setTimeout(() => flushUpload(), Math.min(UPLOAD_DEBOUNCE_MS, Math.max(0, dirtySince + UPLOAD_MAX_WAIT_MS - Date.now())));   // ⏸ 모아 두는 중(driveHold)이면 = 1분 올리기도 기다려요
                if (!pendSince) pendSince = Date.now();                       // 🛟 이 기기 보관 = 모아서 자주 (드라이브는 위 1분 그대로)
                clearTimeout(pendTimer);
                pendTimer = setTimeout(pendNow, Math.min(PEND_MS, Math.max(0, pendSince + PEND_MAX_MS - Date.now())));
            }
            updateBadge();
        }
        /* ⏸ 모아 두었다가 한 번에 (도련 11-22 '요청 줄이기 · 🧩 바인더 조립은 여러 개 조립하고 나갈 때 저장') : driveHold(true) 동안
             = 1분 올리기 안 해요 (바꾼 것은 이 기기에 보관 3초 그대로) · driveLater(fn) = 드라이브에 바로 쓰던 것(받은 목록)을 미뤄요
             driveHold(false) = 미룬 것 하고 · 바로 올려요 · 앱을 내리거나 닫을 때도 미룬 것은 바로 해요 (saveOnScreenOff) */
        let holdN = 0; const holdQ = [];
        function holdRun() { holdQ.splice(0).forEach(f => { try { f(); } catch (e) { console.warn('⏸', e); } }); }
        window.driveHold = on => {
            if (on) { holdN++; return; }
            if (!holdN || --holdN) return;
            holdRun();
            if (drive.dirty && drive.ready && !drive.guest) flushUpload();
        };
        window.driveHeld = () => holdN > 0;
        /* 🗓 꼭 남겨야 하는 것 (처음 선물 할 일 목록 · 도련 12-02) = 기기에 바로 보관 + 곧 올리기 (1분 기다리지 않아요) */
        window.driveSaveSoon = () => {
            if (!drive.ready || drive.guest || drive.wiped || drive.stopped || drive.reopening) return;
            savePending(); clearTimeout(uploadTimer); if (!holdN) uploadTimer = setTimeout(() => flushUpload(), 1500);
        };
        window.driveLater = fn => { if (holdN) holdQ.push(fn); else fn(); };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drive'] = true;
