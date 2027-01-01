/* 말랑달콤 다이어리 - js/drvfile.js
   📁 드라이브 폴더 · 파일 : 찾기 · 만들기 · 읽기 · 잠그기 · 영구 삭제(driveKill)
   쓰는 부품 : drvname · drvnet · ledger · coll · ownlock · diag · drive */

        function corruptError(what) { const er = new Error('corrupt'); er.type = 'corrupt'; er.what = what; return er; }
        /* ---------- 드라이브 기본 동작 ---------- */
        const DRIVE_PARENT_DEFAULT = USE_APP_DATA_FOLDER ? 'appDataFolder' : 'root';
        const DRIVE_SPACE = USE_APP_DATA_FOLDER ? '&spaces=appDataFolder' : '';
        async function driveList(query, fields, fresh) {                      // fresh = 기억(js/drcache.js) 말고 드라이브에 바로 (두 기기 합치기 확인처럼 지금 모습이 꼭 필요할 때)
            let files = [], pageToken = '';
            do {
                const url = `${DRIVE_API}?q=${encodeURIComponent(query)}${DRIVE_SPACE}&orderBy=createdTime&pageSize=1000`
                    + `&fields=${encodeURIComponent('nextPageToken,files(' + fields + ')')}` + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
                const res = await gfetch(url, fresh ? { fresh: 1 } : {});
                if (!res.ok) throw await driveFail(res, 'list');
                const j = await res.json();
                files = files.concat(j.files || []);
                pageToken = j.nextPageToken || '';
            } while (pageToken);
            return files;
        }
        async function readFileText(id) {
            const res = await gfetch(`${DRIVE_API}/${id}?alt=media`);
            if (!res.ok) throw await driveFail(res, 'read');
            const t = await res.text();
            return SEAL_RE.test(t) ? sealOpen(t) : t;                         // 🔐 잠긴 json 은 열어서 글로 (도련 11-11)
        }
        /* 🔐 드라이브에 저장되는 모든 json 은 잠가요 (도련 11-11 · 사용자가 열어 보거나 고칠 수 없게) : 계정 열쇠 (🏠 로그인 없이 = 'device' · js/ownlock.js ownSealText)
             - 올릴 때 (driveUpsert) 잠그고 · 읽을 때 (readFileText) 열어요 → 일기 · 인형 · 인형극 · 도안 · 설정 · 검색 … 부르는 쪽은 그대로
             - 이미 잠긴 것 (ownLock {"v":1,"d"} · 스티커 · 목록 …) 은 그대로 · 못 열면 'corrupt' (덮어쓰지 않아요) */
        const SEAL_RE = /^\{"mlk":1,"d":"/, LOCK_RE = /^\{"v":1,"d":"[A-Za-z0-9+/=]*"\}$/;
        async function sealWho() { if (typeof COLL !== 'undefined' && COLL.who && COLL.who !== 'guest') return COLL.who; return typeof collWhoami === 'function' ? collWhoami() : 'me'; }
        async function sealOpen(t) {
            try { return await ownOpenText(t, await sealWho()); }
            catch (e) {                                                            // 계정이 바뀐 사이일 수 있어요 → 한 번 다시 묻고
                if (typeof collWhoami !== 'function') throw e;
                const w = await collWhoami().catch(() => ''); if (!w) throw e;
                try { return await ownOpenText(t, w); } catch (x) { diag('sealBad', {}); throw x; }
            }
        }
        async function bodySeal(name, body) {
            if (typeof body !== 'string' || !/\.json$/i.test(String(name || '')) || !window.ownSealText) return body;
            const t = body.trim(); if (!t || SEAL_RE.test(t) || LOCK_RE.test(t)) return body;
            return ownSealText(body, await sealWho());
        }
        /* 파일 정보만 (내용 X) : 휴지통에 있거나 없어졌으면 null */
        async function driveMeta(id, fresh) {                                    // fresh = 기억(js/drcache.js) 말고 드라이브에 바로 (새 파일을 만들 폴더가 살아 있는지)
            const res = await gfetch(`${DRIVE_API}/${id}?fields=id,name,modifiedTime,trashed,size`, fresh ? { fresh: 1 } : {});
            if (res.status === 404) return null;
            if (!res.ok) throw await driveFail(res, 'meta');
            const f = await res.json();
            return f.trashed ? null : f;
        }
        /* 폴더 안에서 이름으로 파일 찾기 (같은 이름이 여럿이면 먼저 만든 것) */
        async function findFile(folderId, name) {
            const made = drive.madeDirs && drive.madeDirs.get(folderId);         // 📁 이 창에서 방금 만든 폴더 = 안에 무엇이 있는지 알아요 (찾지 않아요 · 도련 11-18 요청 줄이기)
            if (made) return made.get(name) || null;
            const fs = await driveList(`name='${qName(name)}' and '${folderId}' in parents and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,modifiedTime,size');
            return fs.find(f => f.name === name) || null;                           // 앞부분으로 찾은 것 중 이름이 똑같은 것
        }
        /* 빈 파일이면 null, 읽을 수 없는 내용이면 corrupt 에러(→ 절대 덮어쓰지 않음) */
        function parseJsonObject(text, what) {
            if (!text.trim()) return null;
            let obj;
            try { obj = JSON.parse(text); } catch (e) { throw corruptError(what); }
            if (!obj || typeof obj !== 'object') throw corruptError(what);
            return obj;
        }
        async function findFolder(name, parentId) {
            let files = await driveList(`name='${qName(name)}' and mimeType='${FOLDER_MIME}' and '${parentId || DRIVE_PARENT_DEFAULT}' in parents and trashed=false`, 'id,name,createdTime');
            if (!parentId && name === TOP_FOLDER_NAME && LG.ok && LG.d.retired.length) {   // 📒 은퇴한 예전 폴더 = 이름을 '말랑달콤'으로 되돌려도 안 써요 (하나만 남아도 = 새 폴더로)
                const R = new Set(LG.d.retired), n = files.length; files = files.filter(f => !R.has(f.id));
                if (files.length < n) diag('rootRetired', { n: n - files.length });
            }
            if (files.length > 1 && !parentId && name === TOP_FOLDER_NAME) { const pick = await rootPick(files); if (pick) return pick; }   // 🗂 맨 위 말랑달콤이 둘 = 휴지통에서 되살린 예전 폴더일 수 있어요 (도련 11-11 · 아래)
            if (files.length > 1) { diag('dup', { name, n: files.length, ids: files.map(f => f.id).join(',') }); mergeFolders(files[0].id, files.slice(1).map(f => f.id)); }   // 두 기기가 동시에 만든 같은 폴더 → 먼저 만든 쪽으로 합치기 (기다리지 않음)
            return files[0] ? files[0].id : null;
        }
        /* 🗂 맨 위 '말랑달콤' 이 둘 이상 (도련 11-11 : 구글 드라이브 휴지통에서 예전 폴더를 '복원'하면 이름이 같아 섞여요 · 복원은 구글 버튼이라 못 막아요)
           - 몇 분 사이에 함께 생긴 폴더 = 두 기기가 동시에 만든 것 · 새 폴더가 방금(10분 안) 생겼다 = 드라이브가 늦어 실수로 만든 빈 폴더 → 예전처럼 먼저 만든 쪽으로 합쳐요 (null)
           - 새 폴더를 10분 넘게 써 왔는데 훨씬 오래된 폴더가 또 있다 = 되살린 예전 폴더 → 물어봐요 (앱 혼자 정하지 않아요 · 지우지 않아요)
             [지금 폴더만 쓰기] = 예전 폴더 이름을 '말랑달콤_예전_월일' 로 바꿔요 (안의 것은 그대로 · 앱은 더 안 봐요 · 이름을 되돌리면 원래대로)
             [둘을 합치기] → 한 번 더 확인 → 예전처럼 합치기 / 취소 · 창 닫기 = 이번엔 지금 폴더만 쓰고 아무것도 안 바꿔요 (다음에 또 물어요) */
        let rootPickP = null;
        function rootPick(files) {
            if (rootPickP) return rootPickP;
            const T = f => Date.parse(f.createdTime || 0) || 0, L = files.slice().sort((a, b) => T(a) - T(b)), M10 = 10 * 60 * 1000;
            const cur = (LG.ok && L.find(f => f.id === LG.d.root)) || L[L.length - 1], olds = L.filter(f => f !== cur);   // 📒 지금 폴더 = 장부에 적힌 폴더 (없으면 가장 나중에 만든 것)
            { const nw = L[L.length - 1]; if (T(nw) - T(L[0]) < M10 || Date.now() - T(nw) < M10) return Promise.resolve(null); }   // 쌍둥이 · 방금 생긴 폴더 = 합치기 (예전 그대로)
            rootPickP = (async () => {
                const day = d => { const x = new Date(d); return `${x.getFullYear()}.${x.getMonth() + 1}.${x.getDate()}`; };
                diag('rootDup', { n: files.length, cur: cur.id, olds: olds.map(f => f.id).join(',') });
                const ask = window.showAsk;
                let only = true;
                if (ask) {
                    only = await ask(`🗂 구글 드라이브에 <b>'말랑달콤' 폴더가 ${files.length}개</b> 있어요.<br><span style="font-size:13px;color:#777;">${olds.map(f => day(T(f))).join(' · ')}에 만든 예전 폴더가 있어요. 구글 드라이브 휴지통에서 되살린 폴더 같아요.</span><br><br>지금 쓰는 폴더(${day(T(cur))}에 만든 것)만 쓸까요?<br><span style="font-size:12px;color:#888;">예전 폴더는 지우지 않고 이름만 '말랑달콤_예전'으로 바꿔 따로 둬요.</span>`, '지금 폴더만 쓰기', '둘을 합치기');
                    if (!only && await ask('⚠ 둘을 합치면 <b>예전 폴더의 상품 · 일기가 지금 것과 섞여요.</b><br>그래도 합칠까요?', '합치기', '취소')) { diag('rootDup', { pick: 'merge' }); return null; }   // 이번엔 다시 묻지 않아요 (예전처럼 합쳐요)
                }
                if (only || !ask) {
                    const md = (() => { const x = new Date(); return String(x.getMonth() + 1).padStart(2, '0') + String(x.getDate()).padStart(2, '0'); })();
                    for (let i = 0; i < olds.length; i++) {
                        const nm = TOP_FOLDER_NAME + '_예전_' + md + (olds.length > 1 ? '_' + (i + 1) : '');
                        ledgerRetire([olds[i].id]);                                  // 📒 은퇴 (이름을 되돌려도 다시 쓰지 않아요)
                        try { const r = await gfetch(`${DRIVE_API}/${olds[i].id}?fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ name: nm }) }); if (!r.ok) throw await driveFail(r, 'rename'); diag('rootDup', { renamed: olds[i].id, to: nm }); }
                        catch (e) { console.warn('예전 말랑달콤 폴더 이름을 못 바꿨어요 (이번엔 지금 폴더만 써요):', e); }
                    }
                } else diag('rootDup', { pick: 'keepCur' });                   // 합치기 취소 = 이번엔 지금 폴더만 (아무것도 안 바꿔요)
                return cur.id;
            })();
            rootPickP.catch(() => { rootPickP = null; });
            return rootPickP;
        }
        /* 🔥 지우기 = 늘 바로 영구 삭제 (도련 11-29 · 앱 휴지통 · 구글 휴지통 없음) */
        const driveKill = id => gfetch(`${DRIVE_API}/${id}`, { method: 'DELETE' }).then(async r => { if (!r.ok && r.status !== 404) throw await driveFail(r, 'delete'); });   // 🔥 파일 · 폴더 하나 영구 삭제 = 늘 이것으로 (이미 없으면 그대로 · 구글 휴지통에도 안 남아요)
        /* 같은 이름 폴더 합치기 : 나중 폴더 안의 것을 모두 먼저 폴더로 옮기고, 빈 폴더는 영구 삭제 (11-11)
           (옮긴 것 중 또 같은 이름 폴더가 생기면 그 폴더를 열 때 다시 합쳐져요) */
        const folderMerging = new Set();
        async function mergeFolders(keepId, otherIds) {
            for (const id of otherIds) {
                if (folderMerging.has(id)) continue;
                folderMerging.add(id);
                try {
                    /* 🛟 드라이브는 방금 만든 파일이 목록에 늦게 나올 때가 있어요 → 옮긴 뒤 조금 기다렸다 다시 보고, 두 번 연달아 비어 있을 때만 휴지통으로 (도련 11-06 · 목록 파일이 든 폴더째 휴지통에 들어가던 것) */
                    let empty = 0, diagMoved = 0;
                    for (let round = 0; round < 6 && empty < 2; round++) {
                        if (round) await waitMs(4000);
                        const kids = await driveList(`'${id}' in parents and trashed=false`, 'id');
                        if (!kids.length) { empty++; continue; }
                        empty = 0;
                        for (const k of kids) {
                            const res = await gfetch(`${DRIVE_API}/${k.id}?addParents=${keepId}&removeParents=${id}&fields=id`, {
                                method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: '{}'
                            });
                            if (!res.ok) throw await driveFail(res, 'move');
                            diagMoved++;
                        }
                    }
                    if (empty < 2) throw new Error('folder not empty yet');           // 아직 남은 게 있으면 휴지통에 넣지 않아요 (다음에 열 때 다시 합쳐요)
                    diag('merge', { id, keep: keepId, moved: diagMoved, del: 1 });
                    await driveKill(id);                                        // 두 번 확인한 빈 폴더 = 담을 게 없어요
                    drive.books.clear();                                       // 옮겨진 일기가 다시 보이도록
                } catch (e) { console.warn('같은 이름 폴더를 합치지 못했어요:', e); diag('mergeFail', { id, keep: keepId, err: String(e && e.message || e).slice(0, 60) }); }
                finally { folderMerging.delete(id); }
            }
        }
        async function createFolder(name, parentId) {
            const res = await gfetch(`${DRIVE_API}?fields=id,modifiedTime`, {
                method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' },
                body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [parentId || DRIVE_PARENT_DEFAULT] })
            });
            if (!res.ok) throw await driveFail(res, 'mkdir');
            return mineWrote(await res.json()).id;
        }
        /* names = ['말랑달콤','설정'] / ['말랑달콤','다이어리'] … (늘 말랑달콤 바로 아래 한 칸 · 도련 10-26)
           create=false : 있으면 찾기만 (읽을 때) / create=true : 없으면 만들기 (저장할 때) */
        async function getFolder(names, create) {
            const key = names.join('/');
            if (drive.folderIds.has(key)) return drive.folderIds.get(key);
            if (!create && drive.folderMiss.has(key) && Date.now() - drive.folderMiss.get(key) < 15000) return null;   // 🔁 방금 없던 폴더 (도련 11-06)
            const busyKey = key + '|' + (create ? 1 : 0);
            if (drive.folderBusy.has(busyKey)) return drive.folderBusy.get(busyKey);
            const p = (async () => {
                let parentId = null;
                if (names.length > 1) {
                    parentId = await getFolder(names.slice(0, -1), create);
                    if (!parentId) return null;
                }
                const name = names[names.length - 1];
                const miss = drive.folderMiss.has(key) && Date.now() - drive.folderMiss.get(key) < 15000;   // 방금 없던 폴더 = 바로 만들어요 (만든 뒤 한 번 더 찾아서 둘이 되지 않게 · 도련 11-06)
                let id = miss ? null : await findFolder(name, parentId);
                if (!id && create) {
                    id = await createFolder(name, parentId);
                    if (id && key === TOP_FOLDER_NAME && window.welcomeSoon) welcomeSoon();   // 👋 맨 위 폴더를 새로 = 첫 사용자 · 폴더를 지웠어요 → 처음 안내 (js/welcome.js · 💗 하트는 설정에 있어서 저절로 처음부터)
                    if (id) (drive.madeDirs = drive.madeDirs || new Map()).set(id, new Map());   // 빈 폴더 (그 안에 만드는 파일은 driveUpsert 가 적어요)
                    diag('mkdir', { p: key, id, miss: miss ? 1 : 0 });
                    /* 📱 한 기기 기준 (도련 11-17) : 만든 뒤 '다른 기기도 만들었나' 다시 찾기는 없앴어요 (폴더마다 요청 1번 · 처음 접속) · 그래도 둘이 되면 다음에 찾을 때 findFolder 가 먼저 만든 쪽으로 합쳐요 */
                }
                if (id) { drive.folderIds.set(key, id); drive.alive.set(id, Date.now()); drive.folderMiss.delete(key); }   // 방금 찾거나 만든 폴더 = 살아 있어요
                else if (!create) drive.folderMiss.set(key, Date.now());
                if (id && key === TOP_FOLDER_NAME) { drive.rootId = id; ledgerRoot(id); }   // 🗑 말랑달콤 폴더가 지워졌는지 볼 때 (rootGone) · 📒 장부에 지금 폴더
                return id || null;
            })();
            drive.folderBusy.set(busyKey, p);
            try { return await p; } finally { drive.folderBusy.delete(busyKey); }
        }
        /* 📔 그 권 폴더의 파일 목록 (한 번만 가져와 기억 · getBookIndex) · 이름으로 걸러 찾지 않고 폴더를 통째로 읽어요 (이름 검색은 빠뜨릴 수 있어서) */
        function dayIdxOf(folderId, files) {
            const e = { folderId, files: new Map(), dups: new Map() };
            files.forEach(f => {                                                         // 같은 이름이 여러 개면 가장 오래된 것을 쓰고, 나머지는 dups 에 (dayDupFix 가 하나로 정리)
                if (!e.files.has(f.name)) e.files.set(f.name, f);
                else { const a = e.dups.get(f.name) || [e.files.get(f.name)]; a.push(f); e.dups.set(f.name, a); }
            });
            return e;
        }
        function resetDriveCaches() {
            if (drive.madeDirs) drive.madeDirs.clear();
            drive.folderIds.clear(); drive.folderBusy.clear(); drive.folderMiss.clear(); drive.alive.clear();
            drive.books.clear(); drive.bookBusy.clear();
            Object.values(KEY_FILES).forEach(F => { drive[F.prop] = null; });   // 설정 폴더 파일 모두 (도련 11-06 · 새 파일이 늘어도)
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvfile'] = true;
