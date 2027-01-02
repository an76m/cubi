/* 말랑달콤 다이어리 - js/drvload.js
   ⬇ 드라이브에서 읽기 : 켤 때 · 펼침면 열 때 · 미리 받기
   쓰는 부품 : drvkey · drvfile · drvname · ledger · app · drive · prod */

        /* ---------- 읽기 : 설정 / 하루치 ---------- */
        /* 설정 · 목록 파일 읽기 : 내용(없으면 null) · 파일 정보는 drive[KEY_FILES[which].prop] 에 (모두 나눠 담기 · 도련 11-21) */
        function fetchKeyFile(which) { return fetchChunked(which); }
        /* 🪑 설정 폴더의 책상 · 목록 파일 : 폴더 안을 한 번에 찾아(요청 1번) 있는 것만 동시에 읽어요 · 못 여는 파일이 하나라도 있으면 drive.deskLocked (덮어쓰지 않아요) */
        async function fetchDeskFiles() {
            DESK_WHICH.forEach(w => { drive[KEY_FILES[w].prop] = null; });
            const dir = await getFolder(DESK_PATH, false);
            if (!dir) { DESK_START.forEach(w => { drive.chunks[w] = { files: new Map(), of: new Map() }; (drive.keyNone = drive.keyNone || new Set()).add(w); }); return DESK_START.map(() => null); }
            const fs = await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and (${DESK_START.map(w => `name contains '${qName(KEY_FILES[w].name)}'`).join(' or ')})`, 'id,name,modifiedTime,size');
            return Promise.all(DESK_START.map(async w => {
                try { return await fetchChunked(w, fs); }                           // 📚 배치1.json … (같은 목록으로 찾아요)
                catch (e) { if (e && e.type === 'corrupt') { drive.deskLocked = true; return null; } throw e; }
            }));
        }

        /* 키 → 그 파일이 든 권 폴더의 목록 · 파일 이름 */
        function idxOfKey(key, create) {
            const b = bookOfKey(key); return b ? getBookIndex(b, create) : Promise.resolve(null);
        }
        const bookOfKey = key => (parsePageKey(key) || {}).b || (STATE_KEY_RE.exec(key) || BOOK_KEY_RE.exec(key) || [])[1] || '';   // 어느 권 것인지
        function fileOfKey(key) {
            const p = parsePageKey(key); if (p) return `${p.n ? '펼침면' + p.n : p.ck ? '커버_' + p.ck : '표지'}.json`;   // 0장 = 📕 표지 (그 권 폴더 안)
            if (isStateKey(key)) return STATE_FILE;
            return isBookKey(key) ? DK_INFO : '';
        }
        async function fetchKey(key, meta) {
            const idx = await idxOfKey(key, false), name = fileOfKey(key);
            if (idx) await dayDupFix(idx, name, key);
            const f = idx && idx.files.get(name);
            if (meta) meta.t = f ? f.modifiedTime || '' : '';
            if (!f) return null;                                   // 그날 (그 장) 쓴 게 없음
            const obj = parseJsonObject(await readFileText(f.id), key);
            return obj ? JSON.stringify(obj) : null;
        }
        /* 📕 한 권 = 다이어리 / <그 권 폴더> / 펼침면N · 표지 · 다이어리 · 상태 · create = 없을 때 폴더와 다이어리.json 을 만들어요 (첫 장을 저장할 때) */
        function dkIdxOf(folderId, kind, files, id) {
            const e = dayIdxOf(folderId, files);
            e.name = id; e.kind = kind;
            drive.books.set(id, e);
            return e;
        }
        async function getBookIndex(id, create) {
            let entry = drive.books.get(id);
            if (entry) return entry;
            if (drive.bookBusy.has(id)) {
                entry = await drive.bookBusy.get(id);
                if (entry || !create) return entry;
            }
            const p = (async () => {
                const info = typeof dkInfoOf === 'function' ? dkInfoOf(id) : { kind: '' }, kind = DK_KINDS.includes(info.kind) ? info.kind : DK_KINDS[0];
                const has = await getFolder(dkBookDir(id), false);            // 📕 그 권 폴더 (다이어리 / dk…)
                if (has) { const files = await driveList(`'${has}' in parents and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,modifiedTime,size'); return dkIdxOf(has, kind, files, id); }
                if (!create) return null;
                const dir = await getFolder(dkBookDir(id), true);
                const saved = await driveUpsert(dir, DK_INFO, null, dyTag(id, JSON.stringify(info)));
                return dkIdxOf(dir, kind, [{ id: saved.id, name: DK_INFO, modifiedTime: saved.modifiedTime }], id);
            })();
            drive.bookBusy.set(id, p);
            try { return await p; } finally { drive.bookBusy.delete(id); }
        }
        /* 📄📄 같은 날 일기 파일이 2개 이상 (올린 답을 못 받고 다시 올렸거나 · 두 기기가 거의 동시에 처음 만든 경우) → 하나로 정리 (도련 11-18)
           - 내용이 같거나 한쪽이 비었으면 · 한쪽이 다른 쪽을 다 품고 더 꾸민 것이면 = 묻지 않고 그쪽
           - 정말 다르면 = 두 장을 작게 나란히 보여 주고 골라요 (js/pagesize.js dayPreviewHtml) · 고른 내용을 가장 먼저 만든 파일에 두고 나머지는 바로 영구 삭제 (휴지통에 남기지 않아요) */
        const dupFixing = new Map();
        function dayDupFix(idx, name, key) {
            const list = idx.dups && idx.dups.get(name);
            if (!list || list.length < 2) return Promise.resolve();
            const tk = idx.folderId + '/' + name;
            if (dupFixing.has(tk)) return dupFixing.get(tk);
            const p = (async () => {
                const texts = [];
                for (const f of list) { let t = null; try { t = JSON.stringify(parseJsonObject(await readFileText(f.id), key)); } catch (e) { if (e.type !== 'corrupt') throw e; } texts.push(t); }
                let win = 0;
                /* 한쪽이 다른 쪽을 다 품고 더 꾸민 것 = 나중 모습 (한 기기가 올린 답을 못 받고 더 꾸며 또 올렸어요) → 묻지 않고 그쪽 (도련 11-18) */
                const items = t => { try { const o = JSON.parse(t); return ((o && o.i) || []).map(x => { const y = Object.assign({}, x); delete y.z; return JSON.stringify(y); }); } catch (e) { return []; } };
                const extra = t => { try { const o = JSON.parse(t) || {}; return JSON.stringify([o.sj || null]); } catch (e) { return ''; } };
                const covers = (big, small) => {                                 // big 이 small 의 붙인 것을 모두 가지고 더 있어요 (속지는 같거나 small 에 없어요)
                    const B = items(big), S = items(small), eb = extra(big), es = extra(small), none = JSON.stringify([null]);
                    if (!(es === eb || es === none)) return false;
                    const left = B.slice();
                    if (!S.every(x => { const n = left.indexOf(x); if (n < 0) return false; left.splice(n, 1); return true; })) return false;
                    return left.length > 0 || es !== eb;
                };
                for (let i = 1; i < list.length; i++) {
                    const a = texts[win], b = texts[i];
                    if (b === null || b === 'null' || b === a) continue;
                    if (a === null || a === 'null') { win = i; continue; }
                    if (covers(b, a)) { win = i; continue; }
                    if (covers(a, b)) continue;
                    /* 🖼 정말 다르면 = 두 장을 작게 나란히 보여 주고 골라요 (이미 받은 글로 그려요 · 요청 더 없음) */
                    const tm = f => new Date(f.modifiedTime).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                    const pw = Math.min(240, Math.floor(((window.innerWidth || 360) - 80) / 2)), n = t => items(t).length;
                    const card = (t, f, tag) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><b style="font-size:13px">${tag}</b>${window.dayPreviewHtml ? dayPreviewHtml(JSON.parse(t), pw) : ''}<span style="font-size:11px;color:#777">🕐 ${tm(f)} 저장 · 붙인 것 ${n(t)}개</span></div>`;
                    const first = await showAsk(`📄📄 <b>${keyLabel(key)}</b> 일기가 두 개 있어요.<br>남길 쪽을 골라 주세요<br><div style="display:flex;gap:10px;justify-content:center;margin:10px 0 4px;flex-wrap:wrap">${card(a, list[win], '🅰')}${card(b, list[i], '🅱')}</div><span style="font-size:12px;color:#777;">고르지 않은 쪽은 바로 지워져요 (되살릴 수 없어요)</span>`, '🅰 남기기', '🅱 남기기');   // 창이 좁으면 위아래로 놓여서 '왼쪽 · 오른쪽' 대신 🅰 🅱
                    if (!first) win = i;
                }
                const keep = list[0];
                let meta = keep;
                if (win !== 0 && texts[win] !== null) meta = Object.assign({}, keep, await driveUpsert(idx.folderId, name, keep.id, texts[win]));
                for (let i = 1; i < list.length; i++) await driveKill(list[i].id);   // 🔥 남기지 않은 쪽 = 바로 영구 삭제 (도련 11-18 : 앱 휴지통에 남기지 않아요 · 예전 = 다른 내용은 🗑 휴지통 30일 · 같은 내용은 숨김 정리)
                idx.files.set(name, meta); idx.dups.delete(name);
                if (drive.dayMeta.has(key)) drive.dayMeta.set(key, meta.modifiedTime || '');
            })();
            dupFixing.set(tk, p);
            return p.finally(() => dupFixing.delete(tk));
        }
        /* 하루치를 메모리로 읽어 오기 (이미 읽었으면 바로 끝, 읽는 중이면 그 요청을 같이 기다림) */
        const ensureDayLoaded = date => ensureKeyLoaded(getDateKey(date));
        function ensureKeyLoaded(key) {
            if (key.includes('_dktry')) drive.loadedDays.add(key);                // 🏪 적용해보기 다이어리 (js/desktry.js) = 드라이브에 없어요 (찾지 않아요)
            if (drive.guest || drive.loadedDays.has(key)) return Promise.resolve(true);
            if (drive.dayLoads.has(key)) return drive.dayLoads.get(key);
            const gen = drive.gen;
            const p = (async () => {
                try {
                    const pk = parsePageKey(key), meta = {};
                    const [okB, text] = await Promise.all([pk ? ensureKeyLoaded('dkb_' + pk.b) : true, fetchKey(key, meta)]);   // 📕 다이어리.json 과 장을 함께 읽고 (기다리는 왕복 1번 줄임)
                    if (!okB) return false;                                              //    다이어리.json 을 못 읽었으면 장도 넣지 않아요
                    if (gen !== drive.gen) return false;
                    if (!drive.dirtyKeys.has(key)) store.putLoaded(key, text);   // 고치는 중인 내용이 있으면 덮어쓰지 않음
                    if (!drive.dayMeta.has(key)) drive.dayMeta.set(key, meta.t);
                    drive.loadedDays.add(key);
                    return true;
                } catch (e) {
                    console.warn('일기 불러오기 실패:', key, e);
                    return false;
                } finally {
                    if (drive.dayLoads.get(key) === p) drive.dayLoads.delete(key);
                }
            })();
            drive.dayLoads.set(key, p);
            return p;
        }
        function prefetchDays(dates) {
            if (!drive.ready || drive.guest) return Promise.resolve([]);
            return Promise.all(dates.map(ensureDayLoaded));
        }
        /* 다이어리를 처음 열 때: 지금 펼침면 + 앞 + 뒤 (3개) */
        function prefetchInitial() { const st = d => dyStep(currentDate, d); return prefetchDays([currentDate, st(-1), st(1)].filter(Boolean)); }
        /* 페이지를 한 장 넘긴 뒤: 넘긴 방향의 다음 펼침면만 (1개) */
        function prefetchAfterTurn(dir) { const d = dyStep(currentDate, dir); return prefetchDays(d ? [d] : []); }
        async function loadFromDrive() {
            if (window.PROD_LIST && !await PROD_LIST) throw bootStop('상품 서버');   // 🚪 처음 기기인데 목록을 끝내 못 받았어요
            if (window.PROD_READY) await PROD_READY;                       // 🧁 상품 목록 버전 확인이 끝난 뒤 (처음 선물 · 되살리기가 진짜 목록으로 · 못 받으면 1 · 2 · 4초 쉬고 다시 · js/prod.js)
            if (window.PROD_OFF && !drive.offTold) { drive.offTold = true; setTimeout(() => { if (window.showWarn) showWarn('🛟 상품 서버에 연결하지 못했어요.<br>가진 것으로 열었어요 · 🏪 기본상품점은 잠시 쉬어요.<br><span style="font-size:12px;color:#777;">다음에 켤 때 서버가 돌아오면 그대로예요</span>'); }, 1200); }   // 🛟 서버가 없어도 켜요 (js/prod.js PROD_OFF · 도련 12-07 · 예전 11-25 멈춤 없앰)
            resetDriveCaches(); drive.rootId = null; drive.keyNone = new Set();
            await drcBoot();                                                 // 🔔 읽기 전에 표시 (읽는 사이 바뀐 것도 다음 확인에 잡혀요) · ⚡ 지난번 표시가 있으면 바뀐 것만 잊고 나머지는 이 기기에 둔 것으로 (js/drcache.js · 도련 11-17)
            await ledgerLoad();                                              // 📒 장부 먼저 (은퇴한 예전 폴더는 쓰지 않아요 · 영구삭제 한 벌)
            const [settings, cafe] = await Promise.all([fetchKeyFile('settings'), fetchKeyFile('cafe')]);   // 읽지 못하면 여기서 에러 → 아무것도 바꾸지 않음
            drive.newbie = !drive.rootId; diag('start', { mode: drive.local ? 'folder' : 'google', newbie: drive.newbie ? 1 : 0 });   // 🆕 말랑달콤 폴더가 아직 없어요 = 처음 온 다꾸러 (되살리려고 폴더를 뒤지지 않아요 · 요청 줄이기 · 도련 11-05)
            if (drive.newbie && !(LG.ok && LG.d && LG.d.root) && window.joinGate) await joinGate(drive.local ? '' : drive.token);   // 🚪 처음 온 사람 = 우리나라에서만 (js/presence.js · 외국이면 여기서 흰 화면)
            if (typeof collWhoami === 'function') await collWhoami();        // 🔐 계정을 먼저 알아야 배치.json 을 열 수 있어요 (js/coll.js)
            if (drive.newbie && LG.ok && LG.d.root) await freshStart();      // 🆕 말랑달콤 폴더가 없는데 장부엔 예전 폴더가 있어요 = 폴더를 지우고 다시 왔어요 → 이 계정의 옛 기억을 버려요 (첫 접속자처럼 · 1366 · 처음 온 다꾸러는 장부가 없어서 그대로)
            drive.deskLocked = false; drive.dyBad = false;
            const [desks, backs] = await Promise.all([fetchDeskFiles(), drive.newbie ? Promise.resolve(DESK_START2.map(() => null)) : Promise.all(DESK_START2.map(w => fetchKeyFile(w).catch(e => { if (e && e.type === 'corrupt') { if (w === 'dyown') drive.dyBad = true; else drive.deskLocked = true; return null; } throw e; })))]);   // ✏️ 백 문구 목록도 같이 (동시에)                            // 🪑 설정 폴더의 책상 · 목록 파일 (요청 한 번으로 찾고 동시에 읽어요)   // 🔐 못 여는 배치.json (다른 계정 것 · 깨짐) : 일기는 그대로 열고 · 내 백업이 열리면 되살려 새로 쓰고 (js/deskgift.js giftEnsure) · 아니면 절대 덮어쓰지 않아요
            clearTimeout(uploadTimer);
            drive.gen++;
            store.clear();
            drive.dirtyKeys.clear(); drive.base.clear(); drive.loadedDays.clear(); drive.dayLoads.clear(); drive.dayMeta.clear();
            if (settings) Object.keys(settings).forEach(k => { if (isSettingKey(k) && keyFile(k) === 'settings') store.putLoaded(k, JSON.stringify(settings[k])); });
            drive.cafeBase = new Map();
            if (cafe) Object.keys(cafe).forEach(k => { if (keyFile(k) === 'cafe') { store.putLoaded(k, JSON.stringify(cafe[k])); drive.cafeBase.set(k, JSON.stringify(cafe[k])); } });
            DESK_START.forEach((w, i) => { const o = desks[i]; if (o) Object.keys(o).forEach(k => { if (keyFile(k) === w) store.putLoaded(k, JSON.stringify(o[k])); }); });
            DESK_START2.forEach((w, i) => { const o = backs[i]; if (o) Object.keys(o).forEach(k => { if (keyFile(k) === w) store.putLoaded(k, JSON.stringify(o[k])); }); });
            if (drive.newbie) DESK_START2.forEach(w => { (drive.keyNone = drive.keyNone || new Set()).add(w); drive.chunks[w] = null; });
            Object.keys(GONE_OF).filter(w => KEY_FILES[w] && !KEY_FILES[w].lazy).forEach(goneScrub);   // 📒 장부의 영구삭제를 다시 더하고 · 목록에서 빼요 (💤 lazy 는 읽을 때)
            drive.lazyOn = new Set(); drive.lazyBusy = new Map(); drive.lazyBad = new Set();   // 💤 쓸 때 다시 읽어요
            DESK_WHICH.filter(w => KEY_FILES[w].lazy).forEach(w => { delete drive.chunks[w]; });
            if (typeof collLogin === 'function') await collLogin();          // 🎨 지금 쓰는 내 페이지 · 배경지 원본 (js/coll.js)
            drive.ready = true; drive.guest = false;
            drive.needAuth = false; drive.error = false; drive.full = false;
            lastRemoteCheck = Date.now();
            applyLoadedData();
            updateBadge();
        }

        /* 꾸민 펼침면 파일 모두 (⚙ 설정의 용량 · 요청 1번) */
        const pageFilesAll = () => driveList(`name contains '펼침면' and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,size');

        /* 드라이브에서 불러온 데이터를 화면에 반영 */
        function applyLoadedData() {
            if (typeof loadBgPattern === 'function') loadBgPattern();
            loadUIFont();
            if (isCoverOpen) loadData();
            updateStorageInfo();
            if (typeof lockAfterLoad === 'function') lockAfterLoad();       // 🔒 다이어리 잠금 (js/lock.js)
            if (typeof showApply === 'function') showApply();               // 👀 페이지에 보이는 것 (js/show.js)
            if (typeof ddRefresh === 'function') ddRefresh();               // ⏳ D-day (js/dday.js)
            if (typeof bgmLoadPref === 'function') bgmLoadPref();           // 🎵 배경음악 음량 · 반복 · 섞기 (js/bgm.js)
            handLoad();                                                      // ✋ 쓰는 손
            deskSync(); if (window.deskModeRender) deskModeRender();         // 🪑 책상 · 📖 다이어리 바탕 = 불러온 설정으로
            if (window.rdLoad) { rdLoad(); rwLoad(); }                                     // 🌙 불 끈 방 그대로 (js/roomexit.js)
            if (typeof dyLoad === 'function') dyLoad();                     // 📒 고른 다이어리 (js/dybox.js)
            if (typeof dyFirst === 'function') dyFirst();                   // 🎁 처음 온 다꾸러의 다이어리 (js/dyfirst.js)
            if (typeof bgoSync === 'function') bgoSync();                   // 🌈 처음 온 다꾸러 = 상품공방 '처음받기' 배경지 · 목록이 없으면 되살리기 (js/bgown.js)
            if (typeof dsSync === 'function') dsSync();                     // 🧱 🪵 기본 벽지 · 기본 책상 (js/deskskin.js)
            if (typeof nwRefresh === 'function') nwRefresh();               // ✨ NEW 표시 (☁ diary_new · js/arrival.js)
            if (typeof svcDailyBadges === 'function') svcDailyBadges();     // 🔔 오늘 이미 본 알림 (☁ diary_daily_seen · js/service.js)
            if (window.mineSoon) mineSoon();                                 // 📦 내 실물 : 기기 것 → 바뀌었나 한 번 묻기 (js/mine.js · 30초에 한 번)
            const pd = document.getElementById('pageDateDisplay');          // 📅 날짜 바 페이지 수 ↔ 날짜 (☁ diary_bkview · js/dypage.js)
            if (pd && isCoverOpen && typeof formatDate === 'function') pd.innerText = formatDate(currentDate);
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvload'] = true;
