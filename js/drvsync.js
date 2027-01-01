/* 말랑달콤 다이어리 - js/drvsync.js
   🔔 다른 기기에서 바뀐 것 : 묻기 · 바뀐 파일만 다시 받기
   쓰는 부품 : drvload · onedev · drive · ownlist · drvname · ledger · drvkey */

        /* =====================================================================
           📱💻 다른 기기에서 바꾼 것 (📱 한 기기 기준 · 도련 11-17)
           - 켤 때 = drcBoot : 계정 1번 + 바뀐 것 묻기(changes) 1번 → 바뀐 것만 받고 나머지는 이 기기 기억 (js/drcache.js)
           - 앱 · 창으로 돌아올 때 = checkRemote : 바뀐 것 묻기 1번 → 바뀐 파일만 다시 받기 (refreshChanged) · 켜 둔 동안 저절로는 안 물어요
           ===================================================================== */
        let lastRemoteCheck = 0, remoteChecking = null;
        /* 🔔 다른 기기 확인 = 구글 changes 요청 1번 (도련 11-17 · 📱 한 기기 기준)
           - 사용자는 한 번에 한 기기만 써요 → 올릴 때 합치기 · 탭끼리 알림 · 매번 새로 받기는 없앴어요
           - 남긴 것 하나 : 화면만 꺼 둔 폰 · 패드 (또는 덮개 닫은 노트북) 로 돌아왔는데 그 사이 다른 기기에서 바꿨으면
               → 이 기기에 아직 안 올린 것이 없으면 = 알리고 드라이브 것으로 새로 열기
               → 있으면 = 물어봐요 [☁ 드라이브 것] (이 기기에서 바꾼 것은 버려요) · [📱 이 기기 것] (다른 기기에서 바꾼 것 위에 덮어써요)
           - 내 것 = 이 창이 올리거나 만들거나 지운 파일 (mineWrote · gfetch 가 기억 · 같은 지문 md5 / 같은 수정 시각) → 바뀐 걸로 안 쳐요
           - 한 번에 받을 수 있는 건 다 받아요 (changes(*) · 점수 같아요 · 상황판 기록용) · 표시(changeTok)는 이 창 메모리 (앱을 새로 열면 어차피 다 새로 읽어요) */
        let changeTok = null;
        const mineAt = new Map(), mineIds = new Set();                       // 파일 id → { mt, md5 } 내가 올린 모습 · 이 창이 손댄 파일 id
        function mineWrote(f) { if (f && f.id) { mineIds.add(f.id); if (f.modifiedTime || f.md5Checksum) mineAt.set(f.id, { mt: f.modifiedTime || '', md5: f.md5Checksum || '' }); if (mineAt.size > 500) mineAt.delete(mineAt.keys().next().value); } return f; }
        async function changesStart() {
            changeTok = null;
            if (drive.local) return;
            try { const res = await gfetch('https://www.googleapis.com/drive/v3/changes/startPageToken'); if (res.ok) changeTok = (await res.json()).startPageToken || null; } catch (e) {}
        }
        const CH_SPACES = 'drive,appDataFolder';
        /* 🗑 휴지통 · 지워진 파일 = 기억해 둔 파일 번호에서 빼요 (js/own.js · 도련 11-17 · 예전 = 번호마다 살아 있나 물었어요) */
        function drcGone(chs) { const ids = new Set((chs || []).filter(c => c.removed || !c.file || c.file.trashed).map(c => c.fileId)); if (!ids.size) return; ids.forEach(id => drive.alive.delete(id)); if (window.ownForgetIds) ownForgetIds(ids); }   // 📁 살아 있다고 본 폴더도 (새 파일 만들기 전 다시 확인)                              // 📒 숨은 장부(앱 데이터 칸)도 같은 요청에 (도련 11-17)
        /* ⚡ 켤 때 (도련 11-17 "요청 1번으로 다 알아보고 바뀐 것만") : 계정 1번 + 지난번 표시부터 바뀐 것 1번 → 바뀐 것만 잊고 나머지는 이 기기 기억 (js/drcache.js)
           표시가 없거나 (처음 · 지웠어요) 구글이 안 받아 주면 = 기억을 버리고 예전처럼 다 읽어요 (읽은 것은 다음을 위해 기억해요) */
        async function drcBoot() {
            if (drive.local || !window.DRC) { drive.drcBoot = { n: -1, ch: null }; return changesStart(); }   // 🏠 = 기기 안이라 요청이 없어요 (js/mine.js 는 켤 때 한 번 맞춰 봐요)
            DRC.off();
            const AB = 'https://www.googleapis.com/drive/v3/about?fields=user(permissionId)';   // js/coll.js collWhoami 와 같은 주소 (그쪽은 이 창 기억에서 꺼내요)
            let who = '', at = '';
            try { const r = await gfetch(AB); if (r.ok) { at = await r.text(); who = ((JSON.parse(at) || {}).user || {}).permissionId || ''; } } catch (e) {}
            const tok = who ? await DRC.boot(who) : '';
            if (who && at) DRC.keep(AB, new Response(at)).catch(() => {});
            if (!who) { if (window.ownForgetAllIds) ownForgetAllIds(); drive.drcBoot = { n: -1, ch: null }; return changesStart(); }
            if (tok) {
                let t = tok, ok = false; const all = [];
                try {
                    for (let i = 0; i < 20 && t; i++) {
                        const res = await gfetch(`https://www.googleapis.com/drive/v3/changes?pageToken=${encodeURIComponent(t)}&pageSize=1000&spaces=${CH_SPACES}&fields=*`);
                        if (!res.ok) break;
                        const j = await res.json(); all.push(...(j.changes || []));
                        if (j.newStartPageToken) { changeTok = j.newStartPageToken; ok = true; break; }
                        t = j.nextPageToken;
                    }
                } catch (e) {}
                if (ok) { await DRC.apply(dnRe(all)); drcGone(all); await DRC.ready(changeTok); drive.drcBoot = { n: all.length, ch: all }; return; }
            }
            await DRC.wipe(); if (window.ownForgetAllIds) ownForgetAllIds();   // 바뀐 것을 모르는 사이가 생겼어요 → 기억한 파일 번호도 버리고 폴더에서 다시 찾아요
            await changesStart(); if (changeTok) await DRC.ready(changeTok); drive.drcBoot = { n: -1, ch: null };
        }
        const changeMine = c => { if (!mineIds.has(c.fileId)) return false; if (c.removed || !c.file || c.file.trashed) return true; const m = mineAt.get(c.fileId); return !m || (!!c.file.md5Checksum && c.file.md5Checksum === m.md5) || (!!m.mt && c.file.modifiedTime === m.mt) || c.file.mimeType === FOLDER_MIME; };
        async function changesForeign() {                                    // → 다른 기기가 바꾼 것들 [] · null = 모름 (처음 · 실패 → 안 물어요)
            if (drive.local) return [];
            if (!changeTok) { await changesStart(); return []; }
            let tok = changeTok; const out = [];
            try {
                for (let i = 0; i < 20 && tok; i++) {
                    const res = await gfetch(`https://www.googleapis.com/drive/v3/changes?pageToken=${encodeURIComponent(tok)}&pageSize=1000&spaces=${CH_SPACES}&fields=*`);
                    if (!res.ok) { changeTok = null; if (window.DRC) await DRC.wipe(); if (window.ownForgetAllIds) ownForgetAllIds(); return null; }   // 표시가 안 맞으면 기억도 버려요 (다음에 켤 때 다 읽어요)
                    const j = await res.json();
                    if (window.DRC) await DRC.apply(dnRe(j.changes));              // ⚡ 바뀐 것은 기억에서 잊어요 (내 것 · 다른 기기 것 모두)
                    drcGone(j.changes);
                    (j.changes || []).forEach(c => { if (openAt && c.file && c.file.name === OPEN_NAME && c.fileId !== openMine() && !changeMine(c) && (c.file.appProperties || {}).on !== '0' && (c.file.appProperties || {}).hb !== '1' && Date.parse(c.file.modifiedTime || c.time || '') > openAt) drive.otherOpen = true; });   // 🔌 나보다 나중에 다른 기기가 열었어요
                    (j.changes || []).forEach(c => { if (c.fileId && !changeMine(c) && !(c.file && ((c.file.spaces || []).includes('appDataFolder') || c.file.name === LEDGER_NAME))) out.push(c); });   // 📒 장부는 화면과 상관없어요 (다음에 쓸 때 다시 읽어요)
                    if (window.mineHint) (j.changes || []).forEach(c => { if (!changeMine(c)) mineHint(c.fileId); });   // 📦 내 실물 목록
                    if (j.newStartPageToken) { changeTok = j.newStartPageToken; drive.lastChanges = j.changes || []; if (window.DRC && DRC.on) await DRC.ready(changeTok); return out; }
                    tok = j.nextPageToken;
                }
            } catch (e) { return null; }
            changeTok = null; return null;
        }

        /* ⌚ 한동안(2분) 손대지 않다가 다시 누르면 = 바뀐 것 묻기 (💻 창이 늘 선택돼 있으면 '돌아왔다' 신호가 안 와요 · 60초 안에는 또 안 물어요) */
        let lastInput = Date.now();
        ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { const now = Date.now(); if (now - lastInput > 120000) checkRemote(); lastInput = now; }, true));
        function checkRemote(force) {
            if (!drive.ready || drive.guest || document.hidden || drive.needAuth || drive.wiped || drive.reopening) return Promise.resolve();
            if (!force && Date.now() - lastRemoteCheck < 60000) return Promise.resolve();   // ⏱ 60초 안에 또는 안 물어요 (도련 11-17 · 예전 50초)
            if (remoteChecking) return remoteChecking;
            lastRemoteCheck = Date.now();
            remoteChecking = (async () => {
                const ch = await changesForeign();                             // 🔔 요청 1번 (바뀐 게 없으면 여기서 끝)
                if (drive.otherOpen) { openStop(); return; }
                if (!ch || !ch.length) return;
                drive.lastForeign = ch.map(c => ({ id: c.fileId, name: c.file ? c.file.name : '(지움)', at: c.time }));   // 📊 상황판 · 점검
                if (ch.some(c => c.fileId === drive.rootId && (c.removed || !c.file || c.file.trashed))) { rootReset(); return; }   // 🗑 다른 기기에서 말랑달콤 폴더를 지웠으면 이 창도 처음 상태로 (changes 안에 있어요 · 따로 묻지 않아요)
                diag('remote', { n: ch.length });
                try { if (!turn) saveData(false); } catch (e) {}           // 쓰던 글을 먼저 메모리에
                const mineN = drive.dirtyKeys.size;                            // ☁ 드라이브가 1순위 (도련 11-22) · 이 기기에서 못 올린 것은 보관했다가 다른 기기가 안 고친 칸만 올려요 (도련 12-02) · 묻지도 알리지도 않아요
                if (!mineN && await refreshChanged(ch)) return;               // ⚡ 바뀐 파일만 다시 받아요 (도련 11-17 · 새로 열기 21번 → 바뀐 것만)
                driveReopen('');                                               // 조용히 새로 열기 (못 올린 것은 기기에 보관 → 다시 열 때 칸마다 맞춰 올려요 · 도련 12-02)
            })().catch(e => console.warn('다른 기기 변경 확인 실패:', e)).finally(() => { remoteChecking = null; });
            return remoteChecking;
        }
        /* ⚡ 바뀐 파일만 다시 받기 (도련 11-17) : changes 에 나온 파일 = 설정 · 목록 파일 · 일기 장 · 스티커 · 소품 · 문구 폴더 → 그 파일만 다시 읽어서 바꿔 끼우고 다시 그려요
             모르는 파일이 하나라도 있으면 false (→ 예전처럼 새로 열기 · 가장 확실) · 폴더 · 📦 내 실물(js/mine.js 가 따로) · 지운 파일(목록이 바뀌어서 같이 와요)은 넘어가요 */
        async function refreshChanged(ch) {
            try {
                const pathOf = new Map([...drive.folderIds.entries()].map(([k, v]) => [v, k]));   // 폴더 번호 → 경로
                const keyWhich = (id, f) => {
                    for (const w of Object.keys(KEY_FILES)) {
                        const F = KEY_FILES[w], dir = drive.folderIds.get(F.path.join('/'));
                        if (drive.chunks[w] && [...drive.chunks[w].files.values()].some(x => x.id === id)) return w;
                        if (f && dir && (f.parents || []).includes(dir) && chunkRe(F).test(f.name)) return w;   // 다른 기기가 새로 만든 목록 파일
                    }
                    return '';
                };
                const reKeys = new Map(), reDays = new Set();                  // which → 바뀐 파일 (번호를 알면 찾지 않고 바로 읽어요)
                for (const c of ch) {
                    const f = c.file, gone = c.removed || !f || f.trashed;
                    if (f && f.mimeType === FOLDER_MIME) continue;
                    if (f && /^실물/.test(f.name)) continue;   // 📦 js/mine.js mineHint
                    const w = keyWhich(c.fileId, f); if (w) { reKeys.set(w, gone ? null : f); continue; }
                    const par = f && (f.parents || [])[0];
                    const idx = [...drive.books.values()].find(e => e && ((par && e.folderId === par) || [...e.files.values()].some(x => x.id === c.fileId)));
                    if (idx) {                                                   // 📔 일기 장 · 다이어리.json · 상태.json
                        const nm = f ? f.name : ([...idx.files.entries()].find(([, x]) => x.id === c.fileId) || [])[0];
                        if (nm) { if (gone) idx.files.delete(nm); else idx.files.set(nm, { id: c.fileId, name: nm, modifiedTime: f.modifiedTime, size: f.size }); }
                        [...drive.loadedDays].forEach(k => { if (fileOfKey(k) === nm) reDays.add(k); });
                        continue;
                    }
                    const pf = par && ch.find(x => x.fileId === par && x.file), pn = pf && pf.file.name;   // 새 권 폴더 이름 (같은 changes 안)
                    const bdir = k => { const b = bookOfKey(k); return b ? dkBookDir(b) : null; };
                    const lk = f && !gone && pn && [...drive.loadedDays].filter(k => fileOfKey(k) === f.name && (bdir(k) || []).slice(-1)[0] === pn);
                    if (lk && lk.length) {                                       // 📔 이 기기가 '아직 없음'으로 본 장을 다른 기기가 처음 만들었어요 (새 권 폴더) → 그 폴더만 알려 주고 다시
                        lk.forEach(k => {
                            const b = bookOfKey(k); drive.folderIds.set(dkBookDir(b).join('/'), par); drive.books.delete(b);
                            reDays.add(k);
                        });
                        continue;
                    }
                    const pk = par && pathOf.get(par);
                    if (pk && window.ownForgetDir && ownForgetDir(pk, c.fileId)) continue;   // 🎀 스티커 (목록 · 스티커첩 · 종이)
                    if (par && window.collForgetDir && collForgetDir(par)) continue;          // 🪑 ✏️ 🌈 받은- · 모음 목록
                    if (gone) continue;                                          // 지운 것 = 목록이 같이 바뀌어요
                    diag('remote-unknown', { name: f && f.name }); return false;  // 모르는 파일 → 새로 열기
                }
                for (const w of reKeys.keys()) {                                   // 설정 · 목록 파일 (그 파일만)
                    const F = KEY_FILES[w];
                    if (F.lazy && !(drive.lazyOn && drive.lazyOn.has(w))) { delete drive.chunks[w]; drive[F.prop] = null; continue; }   // 💤 아직 안 읽은 것 = 쓸 때 새로
                    const o = await fetchKeyFile(w) || {};
                    const ks = new Set(Object.keys(o).concat(store.keys()).filter(k => keyFile(k) === w));
                    ks.forEach(k => { if (drive.dirtyKeys.has(k)) return; const v = k in o ? JSON.stringify(o[k]) : null; if (store.getItem(k) !== v) store.putLoaded(k, v); });
                    if (w === 'cafe') drive.cafeBase = new Map(Object.keys(o).map(k => [k, JSON.stringify(o[k])]));
                    if (GONE_OF[w]) goneScrub(w);
                }
                for (const k of reDays) { drive.loadedDays.delete(k); drive.dayMeta.delete(k); await ensureKeyLoaded(k); }   // 📔 읽어 둔 장만 다시
                diag('remote-part', { keys: reKeys.size, days: reDays.size });
                applyLoadedData(); updateBadge();
                return true;
            } catch (e) { console.warn('바뀐 파일만 받기 실패 → 새로 열기', e); return false; }
        }
        async function driveReopen(msg) {                                    // ☁ 드라이브 것으로 새로 열기 = 이 기기에서 못 올린 것은 버리고 앱을 다시 열어요 (가장 확실해요)
            try { if (!drive.stopped) savePending(); } catch (e) {}           // 🛟 못 올린 것은 버리지 않고 이 기기에 보관 (도련 12-02) → 다시 열면 칸마다 맞춰 올려요 (recoverPendingBackup)
            drive.reopening = true; clearTimeout(uploadTimer);
            drive.dirtyKeys.clear(); drive.base.clear();
            if (msg && window.showMsg) await showMsg(msg);
            location.reload();
        }
        /* ⏱ 1분마다 확인은 없앴어요 (도련 11-13 : 두 기기를 동시에 켜 두고 쓰는 사람은 거의 없어요 · 구글 요청 아끼기)
           → 앱으로 돌아올 때(화면 켜기 · 앱 전환 = visibilitychange) · 💻 창으로 돌아올 때(focus)만 확인해요 (60초 안에 또는 안 물어요 · 도련 11-17)
           (예전 '같은 기기 다른 탭 알림' · '올리기 직전 확인 · 합치기'는 11-17 📱 한 기기 기준으로 없앴어요) */
        window.addEventListener('focus', () => checkRemote());

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvsync'] = true;
