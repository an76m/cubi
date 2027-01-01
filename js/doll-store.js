/* 말랑달콤 다이어리 - js/doll-store.js
   👧 인형 저장소 : 구글 드라이브에 인형마다 파일 1개, 인형 이름으로 저장
   쓰는 부품 : drvfile · drvname · drive · doll-body · doll-check · app · drvsave
       내 드라이브 / 말랑달콤 / 인형돌 / 로라.json
       🎭 인형극 : 말랑달콤 / 인형극 / 상황극.json (js/puppet.js)
   - 다이어리(말랑달콤/다이어리)와는 다른 폴더라서 일기·설정 저장과 서로 영향을 주지 않아요.
   - 저장할 때만 그 인형 파일 하나를 올려요. (설정을 바꿀 때마다 인형까지 올라가지 않음)
   - 로그인 없이 둘러보기(게스트)일 때는 이 기기(브라우저)에만 저장해요.
   ※ 저장 코드(drive.js)의 getFolder · driveList · readFileText · driveUpsert · driveKill 을 그대로 사용
   ※ 파일 불러오는 순서: … → pattern-maker → doll-render → doll-store → doll-room → service */

        const DOLL_FOLDERS = {
            deco: dirPath(DIRS.doll),            // 👧 인형 꾸미기 : 말랑달콤 / 인형돌 / 로라.json (폴더 한 줄 · 책상 소품 '인형' 과 다른 폴더 · 도련 11-04)
            play: dirPath(DIRS.puppet)           // 🎭 인형극 : 말랑달콤 / 인형극 / 상황극.json (js/puppet.js)
        };
        const DOLL_MAX_COUNT = Infinity;                        // 인형 개수 제한 없음
        const DOLL_GUEST_KEY = 'malang_dolls_guest';            // 게스트 모드 : 이 기기에만

        const dollCache = { list: null, loading: null, mode: '' };   // [{ id, name(파일 이름), doll, time }]
        const dollUseDrive = () => drive.ready && !drive.guest;

        /* 🧸 인형돌은 이름이 없어요 (도련 12-11 '나를 표현한 모습 = 닉네임 · 인형에 이름이 붙으면 그 이름으로 모임터를 다닌다고 생각할 수 있어') :
           저장 이름 = 다른 상품처럼 종류 + 시각 + 임의 번호 (doll-20261211011705-37) · 예전에 이름을 붙인 인형돌은 그대로 (파일은 안 건드려요 · 화면엔 만든 날) */
        function dollNewId() { return idStamp('doll') + '-' + Math.floor(10 + Math.random() * 90); }   // 🆔 js/util.js idStamp (상품 id 와 같은 규칙) + 임의 번호
        function dollWhen(d, time) {                            // 화면에 보이는 것 = 만든 날 (이름 대신)
            const m = /^doll-(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/.exec((d && d.name) || '');
            if (m) return `${+m[2]}월 ${+m[3]}일 ${m[4]}:${m[5]}`;
            if (time) { const t = new Date(time), z = n => String(n).padStart(2, '0'); return `${t.getMonth() + 1}월 ${t.getDate()}일 ${z(t.getHours())}:${z(t.getMinutes())}`; }
            return '인형돌';
        }
        window.dollWhen = dollWhen;
        /* 저장 이름 → 파일 이름 (드라이브에서 헷갈리는 기호는 빼기) */
        function dollFileName(name) {
            return (dollText(name, 24).replace(/[\\/:*?|]/g, '').trim() || dollNewId()) + '.json';
        }
        function dollFolderText() { return DOLL_FOLDERS.deco.join(' / '); }

        /* ---------- 게스트 : 이 기기에만 ---------- */
        function readGuestDolls() {
            let arr = [];
            try { arr = JSON.parse(localStorage.getItem(DOLL_GUEST_KEY)) || []; } catch (e) { arr = []; }
            return (Array.isArray(arr) ? arr : []).map(e => {
                const d = e && sanitizeDoll(e.doll);
                return d ? { id: String(e.id), name: dollFileName(d.name), doll: d, time: +e.time || 0 } : null;
            }).filter(Boolean).sort((a, b) => b.time - a.time);
        }
        function writeGuestDolls(list) {
            try { localStorage.setItem(DOLL_GUEST_KEY, JSON.stringify(list.map(e => ({ id: e.id, doll: e.doll, time: e.time })))); return true; }
            catch (e) { showMsg('이 기기의 저장 공간이 부족해요.<br>로그인하면 구글 드라이브에 저장할 수 있어요.'); return false; }
        }

        /* ---------- 목록 불러오기 ---------- */
        async function listDolls(force) {
            const mode = dollUseDrive() ? 'drive' : 'guest';            // 게스트 → 로그인으로 바뀌면 다시 읽기
            if (dollCache.list && !force && dollCache.mode === mode) return dollCache.list;
            if (!dollUseDrive()) { dollCache.mode = mode; dollCache.list = readGuestDolls(); return dollCache.list; }   // 게스트는 기다릴 게 없어서 바로 (예전엔 '읽는 중' 표시가 안 풀려 새로 읽어도 첫 결과가 나왔어요)
            if (dollCache.loading) return dollCache.loading;
            dollCache.loading = (async () => {
                try {
                    dollCache.mode = mode;
                    const folderId = await getFolder(DOLL_FOLDERS.deco, false);
                    const out = [];
                    if (folderId) {
                        const files = (await driveList(`'${folderId}' in parents and mimeType!='${FOLDER_MIME}' and trashed=false`, 'id,name,modifiedTime,size'))
                            .filter(f => /\.json$/i.test(f.name)).slice(0, 200);
                        for (let i = 0; i < files.length; i += 6) {                  // 6개씩 나눠서 읽기
                            await Promise.all(files.slice(i, i + 6).map(async f => {
                                try {
                                    const d = sanitizeDoll(await readFileText(f.id));
                                    if (!d) return;
                                    if (!d.name) d.name = dollText(f.name.replace(/\.json$/i, ''), 24);
                                    out.push({ id: f.id, name: f.name, doll: d, time: Date.parse(f.modifiedTime) || 0 });
                                } catch (e) { console.warn('인형돌 파일을 읽지 못했어요:', f.name, e); }
                            }));
                        }
                    }
                    out.sort((a, b) => b.time - a.time);
                    dollCache.list = out;
                    return dollCache.list;
                } finally { dollCache.loading = null; }
            })();
            return dollCache.loading;
        }

        /* ---------- 저장 : 결과 { id, doll } 또는 null ----------
           id : 고치고 있는 인형의 파일 id (새 인형이면 null)
           파일명 = 인형돌-시각무작위 (새로 만들 때 한 번) */
        async function saveDoll(doll, id, opts = {}) {
            const d = sanitizeDoll(doll);
            if (!d) { showMsg('⚠ 인형돌이 너무 커서 저장할 수 없어요.<br>조각 수를 조금 줄여 주세요.'); return null; }
            const list = await listDolls();
            const origId = id || null;
            if (!d.name) d.name = dollNewId();                   // 🧸 새 인형돌 = doll-시각-번호
            const targetId = origId, was = targetId && list.find(e => e.id === targetId);
            const fname = (was && was.name) || fnNew('인형돌') + '.json';     // 🏷 파일명 = 인형돌-시각무작위 (js/util.js) · 고칠 때는 그대로
            if (!targetId && list.length >= DOLL_MAX_COUNT) {
                showMsg(`👧 인형돌은 최대 ${DOLL_MAX_COUNT}개까지 저장할 수 있어요.<br>안 쓰는 인형돌을 지운 뒤 다시 저장해 주세요.`);
                return null;
            }
            const now = Date.now();

            if (!dollUseDrive()) {                              // 게스트 : 이 기기에만
                const gid = targetId || ('g-' + now.toString(36) + Math.random().toString(36).slice(2, 6));
                const next = list.filter(e => e.id !== gid && e.id !== origId);
                next.unshift({ id: gid, name: fname, doll: d, time: now });
                if (!writeGuestDolls(next)) return null;
                dollCache.list = next;
                return { id: gid, doll: d };
            }

            const folderId = await getFolder(DOLL_FOLDERS.deco, true);   // 폴더가 없으면 만들기
            const body = JSON.stringify(d);
            /* 📱 한 기기 기준 (도련 11-17) : 묻지 않고 덮어써요 (같은 이름 인형이 있으면 그 파일에) */
            let writeId = targetId;                              // 🗑 그 사이 지워졌으면 = 쓰기가 'gone' → 아래에서 새로 만들어요 · 휴지통이면 driveUpsert 가 새로 (도련 11-17 · 예전 = 쓰기 전에 살아 있나 묻기)
            let saved;
            try { saved = await driveUpsert(folderId, fname, writeId, body); }
            catch (e) {
                if (e && e.code === 'gone') saved = await driveUpsert(await getFolder(DOLL_FOLDERS.deco, true), fname, null, body);   // 그 사이 지워진 파일 · 폴더 → 폴더를 다시 찾아서 새로 만들기
                else throw e;
            }
            dollCache.list = [{ id: saved.id, name: fname, doll: d, time: Date.parse(saved.modifiedTime) || now }].concat(list.filter(e => e.id !== saved.id && e.id !== origId));
            return { id: saved.id, doll: d };
        }

        /* ---------- 지우기 (🔥 바로 영구 삭제 · 도련 11-29) ---------- */
        async function deleteDoll(id) {
            const list = await listDolls();
            if (!dollUseDrive()) {
                const next = list.filter(e => e.id !== id);
                writeGuestDolls(next); dollCache.list = next; return;
            }
            await driveKill(id);                                                // 🔥 바로 영구 삭제 (도련 11-29 · 휴지통 없음)
            dollCache.list = list.filter(e => e.id !== id);
        }

        /* 로그인·로그아웃으로 사람이 바뀌면 목록을 새로 읽도록 */

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-store'] = true;
