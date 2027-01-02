/* 말랑달콤 다이어리 - js/ledger.js
   📒 장부 : 영구 삭제한 것 기억 · 처음부터 다시 시작
   쓰는 부품 : drvfile · drvnet · drive · pend · app · coll · diag */

        /* 🚛 영구삭제 칸 (도련 11-11 · 상품은 버리면 쓰레기차 = 바로 영구 삭제 · 되살리기 없음) : 그 종류 목록 파일 안 🔐 { u: 상품 번호, at } · 영원히 남아요
           - '목록이 정답' : 두 기기 목록을 합칠 때 영구삭제 칸은 늘 양쪽을 모두 (지워지지 않아요) → 그 번호가 가진 목록에 남아 있으면 빼요 (영구삭제 > 사용 중) */
        const GONE_OF = { dkown: { g: ['diary_dk_gone'], l: ['diary_desk_own', 'diary_skin_own'] }, gdown: { g: ['diary_gd_gone'], l: ['diary_gd_own'] }, bgown: { g: ['diary_bg_gone'], l: ['diary_bg_own'] } };
        const GONE_KEYS = ['diary_dk_gone', 'diary_gd_gone', 'diary_bg_gone'];
        const goneArr = v => { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } return Array.isArray(v) ? v.filter(x => x && typeof x.u === 'string') : []; };
        function goneUnion(k, theirs) {                                            // 이 기기가 고친 영구삭제 칸 + 다른 기기 것 = 모두
            if (!GONE_KEYS.includes(k)) return false;
            const m = goneArr(store.getItem(k)), t = goneArr(theirs), seen = new Set(m.map(x => x.u)), add = t.filter(x => !seen.has(x.u));
            if (!add.length) return false;
            store.putLoaded(k, JSON.stringify(m.concat(add))); drive.dirtyKeys.add(k);   // 합친 것을 올려요
            return true;
        }
        /* 📒 장부 (도련 11-11 · 구글 드라이브의 숨은 앱 데이터 칸 = 사람 눈에 안 보이고 · 버전 되돌리기 · 다운로드했다 다시 올리기가 없어요)
             드라이브 파일은 사람이 '예전 진짜 파일'로 바꿔치기할 수 있어요 (버전 관리 · 받아 둔 파일 다시 올리기 · 예전 폴더 이름 되돌리기) → 영구삭제가 풀려요
             → 장부 = { root : 지금 쓰는 말랑달콤 폴더 번호, retired : [은퇴시킨 예전 폴더 번호], gone : { 'diary_dk_gone' …, 'own:seal' … : [{ u, at }] } }
             - 켤 때 먼저 읽고 (loadFromDrive) · 목록을 읽을 때마다 장부의 영구삭제를 다시 더해요 (goneScrub · js/ownlist.js ownIdxRead) · 목록에만 있는 것도 장부에 (예전 사용자 · 다른 기기)
             - 은퇴한 폴더는 이름이 '말랑달콤'이어도 쓰지 않아요 (findFolder) · 하나만 남아도 새 폴더로 처음부터
             - 장부가 없으면 (처음 · 사용자가 구글 설정에서 앱 데이터를 지움) 지금 드라이브를 믿고 새로 · 기기 둘 = 쓸 때마다 다시 읽어 합쳐요 (지워지지 않아요)
             - 🏠 로그인 없이 · 👀 구경 = 장부 없어요 */
        const LEDGER_NAME = '장부.json', LG = { d: null, f: null, ok: false, t: 0, q: Promise.resolve() };
        const lgClean = d => {
            const o = { v: 1, root: '', retired: [], gone: {} }; if (!d || typeof d !== 'object') return o;
            if (typeof d.root === 'string') o.root = d.root;
            if (Array.isArray(d.retired)) o.retired = [...new Set(d.retired.filter(x => typeof x === 'string' && x))];
            if (d.gone && typeof d.gone === 'object') Object.keys(d.gone).forEach(k => { const a = goneArr(d.gone[k]); if (a.length) o.gone[k] = a; });
            return o;
        };
        function lgMerge(a, b) {                                                   // 두 장부 = 모두 (영구삭제 · 은퇴는 늘기만 · root 는 a 쪽)
            const o = lgClean(a), B = lgClean(b);
            if (!o.root) o.root = B.root;
            o.retired = [...new Set(o.retired.concat(B.retired))].filter(x => x !== o.root);
            Object.keys(B.gone).forEach(k => { const s = new Set((o.gone[k] || []).map(x => x.u)); o.gone[k] = (o.gone[k] || []).concat(B.gone[k].filter(x => !s.has(x.u))); });
            return o;
        }
        async function lgRead() {                                                  // → { d, f } (장부가 여럿이면 = 합치고 · 나머지는 지워요)
            const q = `(name='${qName(LEDGER_NAME)}' or name='${qName(OPEN_NAME)}') and 'appDataFolder' in parents and trashed=false`;   // 🔌 기기마다 켜짐 · 꺼짐 표시도 같이 (요청 안 늘려요 · 도련 11-23)
            const r = await gfetch(`${DRIVE_API}?spaces=appDataFolder&q=${encodeURIComponent(q)}&orderBy=createdTime&fields=${encodeURIComponent('files(id,name,modifiedTime,appProperties)')}`);
            if (!r.ok) throw await driveFail(r, 'ledger');
            const all = (await r.json()).files || [], fs = all.filter(f => f.name === LEDGER_NAME);
            drive.openSeen = all.filter(f => f.name === OPEN_NAME);
            let d = null;
            for (const f of fs) {                                                   // 🔐 장부도 잠가요 (드라이브의 json 은 모두 · 못 열면 에러 = 이번엔 장부 없이 · 덮어쓰지 않아요)
                const t = await gfetch(`${DRIVE_API}/${f.id}?alt=media`); if (!t.ok) throw await driveFail(t, 'ledger');
                let x = await t.text(); if (SEAL_RE.test(x)) x = await sealOpen(x);
                const o = x.trim() ? JSON.parse(x) : null; d = d ? lgMerge(d, o) : lgClean(o);
            }
            fs.slice(1).forEach(f => driveKill(f.id).catch(() => {}));
            return { d: lgClean(d), f: fs[0] ? fs[0].id : null };
        }
        async function ledgerLoad() {
            LG.ok = false; LG.d = null; LG.f = null;
            if (drive.local || !drive.token) return;                           // (로그인하는 동안은 아직 guest 표시예요 · 토큰으로 봐요)
            try { const r = await lgRead(); LG.d = r.d; LG.f = r.f; LG.ok = true; diag('ledger', { have: r.f ? 1 : 0, root: LG.d.root ? 1 : 0, ret: LG.d.retired.length, gone: Object.values(LG.d.gone).reduce((n, a) => n + a.length, 0) }); }
            catch (e) { console.warn('📒 장부를 못 읽었어요 (이번엔 장부 없이 · 지우지 않아요)', e); diag('ledger', { bad: 'read' }); }
        }
        const lgLive = () => LG.ok && !drive.local && !!drive.token;             // 👀 구경 · 로그아웃 = 토큰 없음
        function ledgerSave() {                                                    // 다시 읽어 합친 뒤 올려요 (기기 둘이 서로 지우지 않게)
            if (!lgLive()) return; clearTimeout(LG.t);
            LG.t = setTimeout(() => { LG.q = LG.q.then(async () => {
                if (!lgLive()) return;
                try {
                    const r = await lgRead(); const me = lgMerge(LG.d, r.d); if (LG.d.root) me.root = LG.d.root;
                    LG.d = me; LG.f = r.f || LG.f;
                    const body = await bodySeal(LEDGER_NAME, JSON.stringify(me));   // 🔐
                    if (LG.f) { const u = await gfetch(`https://www.googleapis.com/upload/drive/v3/files/${LG.f}?uploadType=media&fields=id`, { sys: 1, method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body }); if (u.ok) return; if (u.status !== 404) throw await driveFail(u, 'ledger'); LG.f = null; }
                    const b = 'lg_' + Math.random().toString(36).slice(2), meta = { name: LEDGER_NAME, mimeType: 'application/json', parents: ['appDataFolder'] };
                    const c = await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { sys: 1, method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n--${b}--` });
                    if (!c.ok) throw await driveFail(c, 'ledger'); LG.f = (await c.json()).id;
                } catch (e) { console.warn('📒 장부 저장 (다음에 다시)', e); diag('ledger', { bad: 'save' }); setTimeout(ledgerSave, 60000); }
            }); }, 1500);
        }
        /* 🆕 초기화 (도련 11-21 · 1369 '구글에서 말랑달콤 폴더를 지우면 = 모든 걸 초기화하고 다시 시작' · 1366 freshStart 를 넓혔어요)
           말랑달콤 폴더가 없다 = 초기화 → 이 계정의 것을 모두 지우고 로그인도 풀어 처음 화면부터 (첫 접속자와 똑같아요)
           부르는 곳 = loadFromDrive : 말랑달콤 폴더가 없고 (drive.newbie) 숨은 장부에 예전 폴더 번호가 있을 때 (= 폴더가 있었다가 없어졌어요)
             · 쓰는 중에 폴더가 지워지면 (rootGone → rootReset) = 다시 열려서 여기로 와요
             · 처음 온 다꾸러는 장부가 없어서 그대로 (폴더는 처음 저장할 때 생겨요 · 그 전에 다시 열어도 초기화되지 않아요)
           지우는 것 (차례대로 · 장부를 못 지우면 아무것도 안 지우고 읽기 실패로 · 다음에 다시)
             📒 숨은 장부(appDataFolder) 파일 통째로 (구글드라이브에서 사용자 눈에 안 보이는 유일한 파일)
             ⚡ 드라이브 읽기 기억 · 🎀 스티커 목록 파일 번호 · 쓴 흔적 · 📝 완료 전 임시보관 · 📦 내 실물 사본 · 📚 읽어 둔 스티커 · 목록 · ⏳ 못 올린 것 (이 계정 것만)
             🔑 로그인 기억 → 처음 화면 (구글 · 로그인 없이를 다시 골라요)
           남기는 것 (도련 11-21) : 🏠 로그인 없이 쓴 다이어리 · 👤 게스트 (그 브라우저가 원본) · 다른 구글 계정 것 · ⚙ 이 기기 화면 기억 · 📦 앱 파일 · 서버(문구점 · 편지함 …)는 앱이 지울 수 없어요 */
        async function freshStart() {
            const w = (typeof COLL !== 'undefined' && COLL.who) || ''; diag('fresh', {});
            await lgKill();                                                         // 📒 못 지우면 = 여기서 멈춰요 (읽기 실패 · 아무것도 안 지웠어요)
            LG.d = lgClean(null); LG.f = null;
            if (window.DRC) { try { await DRC.wipe(); } catch (e) {} }
            if (window.ownFresh) ownFresh();
            try { clearPending(); const { forget } = await readAllPending(); await forget(); } catch (e) {}   // ⏳ 못 올린 옛 내용 (새 폴더로 안 올라가요)
            if (w && w !== 'me') for (const n of ['mallang-pgdraft', 'mallang-ppdraft', 'mallang-ownpaper', 'malang-mine', 'mallang-coll']) await idbForgetWho(n, w);
            try { ['gdrive_authed', 'malang_dev_mode'].forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) {}   // 🔑 로그인 기억 (js/settings.js BC_LOGIN 과 같아요)
            drive.wiped = true;                                                     // 더 올리지 않아요
            await showMsg('☁ 구글 드라이브에 <b>말랑달콤</b> 폴더가 없어서<br><b>처음 상태로 초기화</b>했어요.<br><span style="font-size:12px;color:#777;">다시 로그인하면 새로 시작해요</span>');
            location.reload();
            await new Promise(() => {});                                            // 다시 열릴 때까지 더 읽지 않아요 (폴더 · 처음 선물을 만들지 않게)
        }
        async function lgKill() {                                                   // 📒 숨은 장부 파일 모두 지우기 (여럿이어도) · 실패 = 에러
            const q = `name='${qName(LEDGER_NAME)}' and 'appDataFolder' in parents and trashed=false`;
            const r = await gfetch(`${DRIVE_API}?spaces=appDataFolder&q=${encodeURIComponent(q)}&fields=${encodeURIComponent('files(id)')}`, { fresh: 1 });   // 기억 말고 드라이브에 바로
            if (!r.ok) throw await driveFail(r, 'ledger');
            for (const f of ((await r.json()).files || [])) await driveKill(f.id);
        }
        function idbForgetWho(n, w) {                                               // 그 DB 에서 이 계정 것만 (열쇠 또는 값.who 에 계정 번호) · 없는 DB 는 만들지 않아요
            return new Promise(ok => {
                let r; try { r = indexedDB.open(n); } catch (e) { ok(); return; }
                r.onupgradeneeded = () => { try { r.transaction.abort(); } catch (e) {} };   // 처음 여는 DB = 없던 것 → 만들지 않고 그만
                r.onerror = r.onblocked = () => ok();
                r.onsuccess = () => {
                    const d = r.result, st = [...d.objectStoreNames].filter(x => n !== 'mallang-coll' || x !== 'local');   // 📚 모음 = 이 계정 것 모두 (👤 게스트 'local' 은 그대로)
                    if (!st.length) { d.close(); ok(); return; }
                    try {
                        const t = d.transaction(st, 'readwrite');
                        st.forEach(x => { const c = t.objectStore(x).openCursor(); c.onsuccess = () => { const q = c.result; if (!q) return; const v = q.value; if (String(q.key).includes(w) || (v && typeof v === 'object' && String(v.who || '').includes(w))) q.delete(); q.continue(); }; });
                        t.oncomplete = t.onerror = t.onabort = () => { d.close(); ok(); };
                    } catch (e) { d.close(); ok(); }
                };
            });
        }
        /* 영구삭제 칸 하나 ↔ 장부 : 장부에만 있는 것 = 돌려받고 · 칸에만 있는 것 = 장부에 → 합친 칸 */
        function ledgerMix(key, arr) {
            const a = goneArr(arr); if (!lgLive()) return a;
            const L = LG.d.gone[key] || [], s = new Set(a.map(x => x.u)), back = L.filter(x => !s.has(x.u)), sl = new Set(L.map(x => x.u)), add = a.filter(x => !sl.has(x.u));
            if (add.length) { LG.d.gone[key] = L.concat(add); ledgerSave(); }
            if (back.length) diag('ledgerBack', { k: key, n: back.length });       // 🧾 예전 파일로 바꿔치기 · 예전 폴더 (영구삭제를 다시 더해요)
            return back.length ? a.concat(back) : a;
        }
        function ledgerRoot(id) {                                                   // 지금 쓰는 말랑달콤 폴더
            if (!lgLive() || !id || LG.d.root === id) return;
            LG.d.root = id; LG.d.retired = LG.d.retired.filter(x => x !== id); ledgerSave();
        }
        function ledgerRetire(ids) { if (!lgLive()) return; LG.d.retired = [...new Set(LG.d.retired.concat(ids))].filter(x => x !== LG.d.root); ledgerSave(); }
        window.ledgerMix = ledgerMix; window.ledgerInfo = () => (LG.ok ? JSON.parse(JSON.stringify(LG.d)) : null);
        window.ledgerFlush = async () => { if (!LG.ok) return; ledgerSave(); await waitMs(1700); await LG.q; };   // 🧪 시험용 (기다렸다 저장까지)
        function goneScrub(which) {                                                // 가진 목록에 남은 영구삭제 번호를 빼요 (오래된 기기가 덮어쓴 것)
            const G = GONE_OF[which]; if (!G) return;
            G.g.forEach(k => { if (!GONE_KEYS.includes(k) || !lgLive()) return; const cur = goneArr(store.getItem(k)), all = ledgerMix(k, cur); if (all.length > cur.length) goneUnion(k, all); });   // 📒 장부의 영구삭제도 (바꿔치기한 예전 파일)
            const ids = new Set(); G.g.forEach(k => goneArr(store.getItem(k)).forEach(x => ids.add(x.u)));
            if (!ids.size) return;
            G.l.forEach(k => {
                let v = null; try { v = JSON.parse(store.getItem(k)); } catch (e) {}
                if (!Array.isArray(v)) return;
                const n = v.filter(x => !(x && ids.has(typeof x.u === 'string' ? x.u : x.id)));
                if (n.length !== v.length) { store.setItem(k, JSON.stringify(n)); if (window.diag) diag('goneScrub', { k, n: v.length - n.length }); }
            });
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ledger'] = true;
