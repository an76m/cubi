/* 말랑달콤 다이어리 - js/drvsave.js
   ⬆ 드라이브에 올리기 : 설정 · 펼침면 · 다시 올리기 · 지문 확인
   쓰는 부품 : drvkey · drive · drvfile · drvname · app · drvload · drvsync */

        /* ---------- 쓰기 : 하루 1파일 덮어쓰기 ---------- */
        /* 화면이 꺼지는 중에도 요청이 끝까지 전송되도록 keepalive 사용 (본문이 64KB 이하일 때만 가능) */
        function keepaliveFor(body) {
            try { return new Blob([body]).size <= KEEPALIVE_MAX_BYTES ? { keepalive: true } : {}; }
            catch (e) { return {}; }
        }
        /* 🔏 올린 내용 확인 (도련 11-17 · 백업 파일 대신) : 구글이 답장에 주는 내용 지문(md5Checksum)과 올린 글의 지문이 같은지 · 요청은 그대로 1번
             다르면 = 한 번 다시 올려요 · 그래도 다르면 에러 'md5' (올리지 못한 것으로 = 이 기기에 보관하고 다음에 다시 · 원래 파일은 구글 판 기록에) */
        function md5Hex(str) {
            const b = new TextEncoder().encode(str), n = b.length, words = new Uint32Array((((n + 8) >>> 6) + 1) * 16);
            for (let i = 0; i < n; i++) words[i >> 2] |= b[i] << ((i % 4) * 8);
            words[n >> 2] |= 0x80 << ((n % 4) * 8); words[words.length - 2] = (n * 8) >>> 0; words[words.length - 1] = Math.floor(n / 0x20000000);
            const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], K = Array.from({ length: 64 }, (_, i) => (Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
            let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
            for (let o = 0; o < words.length; o += 16) {
                let A = a0, B = b0, C = c0, D = d0;
                for (let i = 0; i < 64; i++) {
                    let F, g; const r = i >> 4;
                    if (r === 0) { F = (B & C) | (~B & D); g = i; } else if (r === 1) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; } else if (r === 2) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
                    const t = D; D = C; C = B; const x = (A + F + K[i] + words[o + g]) | 0, s = S[r * 4 + (i % 4)]; B = (B + ((x << s) | (x >>> (32 - s)))) | 0; A = t;
                }
                a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
            }
            return [a0, b0, c0, d0].map(v => Array.from({ length: 4 }, (_, i) => ((v >>> (i * 8)) & 255).toString(16).padStart(2, '0')).join('')).join('');
        }
        function md5Same(j, body) { return !j || !j.md5Checksum || j.md5Checksum === md5Hex(body); }   // 답장에 지문이 없으면 (예전 · 시험) 넘어가요
        function md5Bad(name) { diag('md5', { name }); const er = new Error('upload checksum'); er.code = 'md5'; return er; }
        /* fileId가 있으면 그 파일을 덮어쓰고, 없으면 folderId 안에 새로 만듭니다 */
        async function driveUpsert(folderId, name, fileId, body, raw) {
            if (!fileId && !fnOk(name)) throw new Error('파일 이름 규칙에 없어요 : ' + name);   // 🏷 js/drvname.js · 여러 개인 것 = fnNew 로 · 하나뿐인 것 = FN_ONE 에 더해요
            if (!raw) body = await bodySeal(name, body);                             // 🔐 json 은 잠가서 (도련 11-11 · raw = 받은 글 그대로)
            if (fileId) {
                let j = null;
                for (let t = 0; t < 2; t++) {                                       // 🔏 지문이 다르면 한 번 더
                    const res = await gfetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media&fields=id,modifiedTime,trashed,md5Checksum`, Object.assign({
                        method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body
                    }, keepaliveFor(body)));
                    if (!res.ok) throw await driveFail(res, 'update');          // 404 'gone' : 그 사이 지워짐 → 캐시를 비우고 다시 시도
                    j = await res.json();
                    if (md5Same(j, body)) break;
                    if (t) throw md5Bad(name);
                }
                if (!j.trashed) { if (window.DRC) await DRC.keepBody(j.id || fileId, body, j.md5Checksum); return mineWrote(j); }   // ⚡ 올린 그대로 기억 (다시 받지 않아요)
                /* 🗑 휴지통에 들어간 파일 (폴더를 지웠거나 · 같은 이름 폴더 합치기로) : 번호로는 써지지만 드라이브 폴더에서는 안 보여요 (도련 11-06 마테 목록이 사라진 까닭)
                   → 그 파일은 그대로 두고 지금 폴더에 새로 만들어요 (폴더도 휴지통이면 'gone' → 부른 쪽이 폴더를 다시 찾아요) */
                console.warn('🗑 휴지통에 있는 파일에 쓰려고 했어요 → 지금 폴더에 새로 만들어요 :', name); diag('twrite', { name, id: fileId });
                drive.alive.delete(folderId);
            }
            /* 새 파일을 만들기 전에 폴더가 살아 있는지 드라이브에 직접 확인 : 휴지통에 들어간 폴더에 만들면 일기가 안 보이게 돼요
               → 폴더가 없거나 휴지통이면 기억해 둔 폴더를 모두 잊고 'gone' (부른 쪽이 폴더를 다시 찾아서 다시 저장해요) */
            const seen = drive.alive.get(folderId);                              // 🔁 이 창에서 한 번 확인한 폴더는 다시 묻지 않아요 (도련 11-17 · 예전 30초 · 휴지통 · 지워짐은 구글 changes 가 알려 줘요 = drcGone 이 잊어요)
            if (!seen && !(await driveMeta(folderId, true))) {
                diag('gone', { name, dir: folderId });
                resetDriveCaches();
                const er = new Error('folder gone'); er.code = 'gone'; throw er;
            }
            const b = 'diary_boundary_' + Math.random().toString(36).slice(2);
            const meta = { name, mimeType: 'application/json', parents: [folderId] };
            const multipart =
                `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
                `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${body}\r\n--${b}--`;
            const res = await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime,md5Checksum', Object.assign({
                method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: multipart
            }, keepaliveFor(multipart)));
            if (!res.ok) { drive.alive.delete(folderId); throw await driveFail(res, 'create'); }   // 404 'gone' : 폴더가 지워짐
            drive.alive.set(folderId, Date.now());
            const j = await res.json();
            if (drive.madeDirs && drive.madeDirs.has(folderId)) drive.madeDirs.get(folderId).set(name, { id: j.id, name, modifiedTime: j.modifiedTime, size: String(body.length) });   // 📁 방금 만든 폴더 안 (findFile 이 찾지 않아요)
            if (!md5Same(j, body)) return driveUpsert(folderId, name, j.id, body, true);   // 🔏 새로 만든 파일 지문이 달라요 → 그 파일에 한 번 더 (그래도 다르면 에러)
            if (window.DRC) await DRC.keepBody(j.id, body, j.md5Checksum);       // ⚡ 올린 그대로 기억
            return mineWrote(j);
        }
        /* ☕ 카페 기록 합치기 : 두 기기가 같은 항목을 고쳤을 때 한쪽 기록이 사라지지 않게
           base = 마지막으로 드라이브에서 읽거나 올린 값 · mine = 이 기기 · theirs = 지금 드라이브 (모두 JSON 글자)
           - 출석 도장 : 양쪽 도장을 모두 (도장은 지우는 기능이 없어요)
           - 오락실 최고 점수 : 게임마다 더 높은 점수
           - 생리 달력 · 심리테스트 결과 : 날짜(테스트)마다 바뀐 쪽 · 둘 다 바꿨으면 이 기기 것
           - D-day : 양쪽에서 더한 것은 모두 · 한쪽에서 지운 것은 지워요
           - 그 밖 : 한쪽만 바꿨으면 바꾼 쪽 · 둘 다 바꿨으면 이 기기 것 (예전과 같음)
           읽을 수 없는 값이 섞여 있으면 이 기기 것을 그대로 둬요 */
        function cafeMerge(k, base, mine, theirs) {
            if (mine === theirs || theirs == null) return mine;
            if (mine == null) return theirs;
            const P = t => { if (t == null) return undefined; try { return JSON.parse(t); } catch (e) { return null; } };
            const obj = x => x && typeof x === 'object' && !Array.isArray(x);
            const pick = () => (mine === base ? theirs : mine);
            const each3 = (b, m, t, both) => {                                 // 칸마다 : 한쪽만 바뀌었으면 바뀐 쪽
                const out = {};
                new Set([...Object.keys(b || {}), ...Object.keys(m), ...Object.keys(t)]).forEach(n => {
                    const bv = b && n in b ? JSON.stringify(b[n]) : undefined, mv = n in m ? JSON.stringify(m[n]) : undefined, tv = n in t ? JSON.stringify(t[n]) : undefined;
                    const r = mv === tv ? mv : mv === bv ? tv : tv === bv ? mv : both(m[n], t[n], mv);
                    if (r !== undefined) out[n] = JSON.parse(r);
                });
                return out;
            };
            try {
                if (k === VAULT_KEYS[0]) {                                     // 🔐 출석 도장 { "2026-10": [1, 2, 5] }
                    const m = vaultOpen(P(mine)), t = vaultOpen(P(theirs));
                    if (!obj(m) || !obj(t)) return mine;
                    const out = {};
                    new Set([...Object.keys(m), ...Object.keys(t)]).forEach(ym => {
                        const days = new Set([...(Array.isArray(m[ym]) ? m[ym] : []), ...(Array.isArray(t[ym]) ? t[ym] : [])].filter(d => Number.isInteger(d)));
                        if (days.size) out[ym] = [...days].sort((a, b) => a - b);
                    });
                    return JSON.stringify(vaultSeal(out));
                }
                if (k === 'diary_arcade_best') {
                    const m = P(mine), t = P(theirs);
                    if (!obj(m) || !obj(t)) return mine;
                    const out = Object.assign({}, t);
                    Object.keys(m).forEach(g => { const a = +m[g] || 0, b = +t[g] || 0; out[g] = Math.max(a, b); });
                    return JSON.stringify(out);
                }
                if (k === 'diary_psy') {
                    const m = P(mine), t = P(theirs), b = P(base);
                    if (!obj(m) || !obj(t)) return mine;
                    return JSON.stringify(each3(obj(b) ? b : {}, m, t, (x, y, mv) => mv));
                }
                if (k === 'diary_cycle') {
                    const m = P(mine), t = P(theirs), b = P(base);
                    if (!obj(m) || !obj(m.d) || !obj(t) || !obj(t.d)) return mine;
                    return JSON.stringify(Object.assign({}, m, { d: each3(obj(b) && obj(b.d) ? b.d : {}, m.d, t.d, (x, y, mv) => mv) }));
                }
                if (k === 'diary_dday') {
                    const m = P(mine), t = P(theirs), b = P(base);
                    if (!Array.isArray(m) || !Array.isArray(t)) return mine;
                    const S = a => a.map(x => JSON.stringify(x));
                    const bs = new Set(Array.isArray(b) ? S(b) : []), ms = new Set(S(m)), ts = S(t);
                    const out = ts.filter(x => !(bs.has(x) && !ms.has(x)));            // 드라이브 것 중 이 기기에서 지운 것은 빼고
                    S(m).forEach(x => { if (!bs.has(x) && !out.includes(x)) out.push(x); });   // 이 기기에서 더한 것
                    return '[' + out.join(',') + ']';
                }
            } catch (e) { console.warn('카페 기록을 합치지 못해서 이 기기 것으로 둬요:', k, e); return mine; }
            return pick();
        }
        /* 설정 · 목록 파일 올리기 (📱 한 기기 기준 · 도련 11-17 : 올리기 전에 드라이브를 묻거나 합치지 않아요 · 다른 기기 것은 돌아올 때 checkRemote) */
        async function writeKeyFile(which, mine) {
            const F = KEY_FILES[which];
            if ((isDeskFile(which) && drive.deskLocked && !F.lazy) || (which === 'dyown' && drive.dyBad)) return;      // 🔐 못 연 책상배치 파일이 있으면 덮어쓰지 않아요
            if (F.lazy) { await keyFileLoad(which, mine); if (drive.lazyBad.has(which)) return; }   // 💤 아직 안 읽은 목록은 먼저 읽고 (고친 키는 그대로) · 못 연 목록은 덮어쓰지 않아요 (도련 11-07)
            return writeChunked(which, mine);                                     // 📚 나눠 담기 (모든 설정 · 목록 파일 · 도련 11-21)
        }
        /* 일기 하루 올리기 (📱 한 기기 기준 · 바로 덮어쓰기 · 도련 11-17) */
        async function writeDay(key) {
            const val = store.getItem(key);
            const name = fileOfKey(key), lab = keyLabel(key);
            const idx = await idxOfKey(key, val !== null);                          // 올릴 때만 폴더 (📕 권 정보 파일) 를 만들어요
            if (!idx) return;                                                       // 지울 날인데 폴더도 없음
            await dayDupFix(idx, name, key);
            const f = idx.files.get(name);
            const cur = f && f.id ? f : null;                                       // 📱 한 기기 기준 (도련 11-17) : 아는 파일에 바로 (올리기 전에 다른 기기를 묻지 않아요 · 돌아올 때 checkRemote)
            if (val === null) {                                                     // 내용을 모두 지운 날 → 파일은 바로 영구 삭제 (도련 11-29 · 휴지통 없음)
                if (cur) await driveKill(cur.id);
                idx.files.delete(name); drive.dayMeta.set(key, '');
                return;
            }
            let saved;
            try { saved = await driveUpsert(idx.folderId, name, cur && cur.id, val); }    // 있으면 덮어쓰기, 없으면 새 파일
            catch (e) { if (!(e && e.code === 'gone' && cur)) throw e; idx.files.delete(name); saved = await driveUpsert(idx.folderId, name, null, val); }   // 그 사이 지워진 파일 → 새로
            idx.files.set(name, { id: saved.id, name, modifiedTime: saved.modifiedTime });
            drive.dayMeta.set(key, saved.modifiedTime);
        }
        /* 📕 다이어리.json · 📔 상태.json 올리기 (📱 한 기기 기준 · 바로 덮어쓰기) */
        const stateMerge = (mine, theirs) => { const o = Object.assign({}, theirs || {}); Object.keys(mine || {}).forEach(k => { o[k] = mine[k] && typeof mine[k] === 'object' && !Array.isArray(mine[k]) ? Object.assign({}, (theirs || {})[k] || {}, mine[k]) : mine[k]; }); return o; };   // 못 올린 것 되살릴 때 (recoverPendingBackup)
        async function writeBook(key) {
            const st = isStateKey(key), id = st ? STATE_KEY_RE.exec(key)[1] : BOOK_KEY_RE.exec(key)[1];
            let val = store.getItem(key);
            if (val === null) return;
            if (!st) val = dyTag(id, val);                                          // 🏷 목록 한 줄도 같이 (js/dyrescue.js)
            const idx = await idxOfKey(key, true), nm = fileOfKey(key);
            const f = idx.files.get(nm), cur = f && f.id ? f : null;                // 📱 한 기기 기준 = 아는 파일에 바로 (합치지 않아요 · 도련 11-17)
            let saved;
            try { saved = await driveUpsert(idx.folderId, nm, cur && cur.id, val); }
            catch (e) { if (!(e && e.code === 'gone' && cur)) throw e; idx.files.delete(nm); saved = await driveUpsert(idx.folderId, nm, null, val); }
            idx.files.set(nm, { id: saved.id, name: nm, modifiedTime: saved.modifiedTime });
            drive.dayMeta.set(key, saved.modifiedTime);
        }
        /* 변경된 키 하나(또는 같은 설정 파일의 키 묶음)를 드라이브에 반영 */
        async function driveWriteKey(key, retried, mine) {
            try {
                if (isBookKey(key) || isStateKey(key)) await writeBook(key);
                else if (isOwnFile(key)) await writeDay(key);
                else await writeKeyFile(keyFile(key), mine || new Set([key]));
            } catch (e) {
                if (e && e.code === 'gone' && !retried) {
                    if (await rootGone()) { rootReset(); throw e; }           // 🗑 말랑달콤 폴더째 지워졌으면 새로 만들지 않고 처음 상태로 (평소 저장은 확인 없이 바로 올려요 · 도련 10-20)
                    resetDriveCaches(); return driveWriteKey(key, true, mine);
                }
                throw e;
            }
        }
        /* 업로드는 한 번에 하나씩(순서대로) 처리 → 같은 날짜 파일이 두 개 생기는 문제 방지 */
        /* 🗑 말랑달콤 폴더가 지워졌는지 (도련 10-20) : 이 창이 열려 있는 동안 본 폴더가 휴지통에 갔거나 없어졌으면 true
           (처음 쓰는 계정처럼 아직 폴더가 없던 건 아니에요 · 📁 이 기기 저장은 따로) */
        async function rootGone() {
            if (drive.local || !drive.rootId) return false;
            try { return !(await driveMeta(drive.rootId)); } catch (e) { return false; }
        }
        /* 지워졌으면 : 메모리 · 임시 보관본에 든 옛 내용을 올리지 않고 처음 상태로 다시 열어요 */
        async function rootReset() {
            drive.wiped = true; clearTimeout(uploadTimer); diag('root', {});
            drive.dirtyKeys.clear(); drive.base.clear(); clearPending();
            const { forget } = await readAllPending(); await forget();
            location.reload();                                                  // 다시 열리면 = 초기화 (freshStart · 알림은 거기서 한 번)
        }
        /* 🔁 못 올렸을 때 다시 올리기 (도련 11-25) : 30초 → 1분 → 2분 → 5분 (계속 5분) · 올리면 처음부터 · 인터넷이 돌아오면 (online) 기다리지 않고 바로 */
        const UP_RETRY = [30000, 60000, 120000, 300000];
        let upFails = 0;
        const upAfter = () => { if (drive.dirty) { drive.error = false; flushUpload(); } updateBadge(); };
        addEventListener('online', () => { lastRemoteCheck = 0; if (drive.error && !drive.full && uploadTimer) { clearTimeout(uploadTimer); uploadTimer = null; flushUpload(); } });   // 🔒 다시 연결 = 올리기 전에 꼭 다른 기기부터 확인 (lastRemoteCheck = 0)
        function flushUpload(opts) {
            const force = !!(opts && opts.force);
            clearTimeout(uploadTimer); dirtySince = 0;
            uploadChain = uploadChain.then(async () => {
                if (shopTryOn() && !document.hidden) { shopAfter(upAfter); return false; }   // 🔒 써 보는 중 = 창을 닫은 뒤에 (이 브라우저에는 저장돼 있어요)
                if (!drive.ready || drive.guest || drive.stopped) return false;   // 🔌 다른 기기에서 열어서 멈춘 기기 = 안 올려요
                if (force && isCoverOpen) {                                 // 💾 저장 버튼: 지금 보고 있는 날짜 파일을 한 번 더 덮어씀
                    const k = getDateKey(currentDate);
                    if (drive.loadedDays.has(k) && store.getItem(k) !== null && !(window.pgHeld && pgHeld(k))) drive.dirtyKeys.add(k);   // ✅ 완료 전 페이지는 올리지 않아요 (js/pagedone.js)
                }
                if (!drive.dirty || drive.wiped) return true;
                if (!drive.local && !document.hidden && Date.now() - lastRemoteCheck > 3000) {   // 🔒 올리기 전 확인 (도련 12-02 : 오래된 기기가 다른 기기의 새 것을 덮어쓰지 않게 · 올리기마다 요청 1번 · 올리기는 1분에 한 번이라 많아야 1분에 1번)
                    try { await checkRemote(true); } catch (e) {}
                    if (drive.stopped || drive.reopening || !drive.ready) return false;   // 다른 기기가 켜졌거나 바꿨어요 = 멈추고 · 새로 열기 (못 올린 것은 보관 → 칸마다 맞춰 올려요)
                    if (!drive.dirty) return true;
                }
                if (window.dwRide && Array.from(drive.dirtyKeys).some(k => !isOwnFile(k) && keyFile(k) === keyFile('diary_draft_where'))) { try { dwRide(); } catch (e) {} }   // 📍 임시보관 알림 = 기록 파일이 어차피 올라갈 때만 얹어요 (이것 때문에 올리지는 않아요 · js/tempsave.js)
                drive.uploading = true; updateBadge();
                let allOk = true, authFail = false, full = false, held = false;
                const sent = [];
                const done = new Set();
                for (const key of Array.from(drive.dirtyKeys)) {
                    if (done.has(key) || !drive.dirtyKeys.has(key)) continue;
                    /* 설정 키는 같은 파일 것을 한 번에 (파일 하나를 여러 번 올리지 않게) */
                    const group = isOwnFile(key) ? [key] : Array.from(drive.dirtyKeys).filter(k => !isOwnFile(k) && keyFile(k) === keyFile(key));
                    group.forEach(k => { drive.dirtyKeys.delete(k); done.add(k); });   // 올리는 도중 또 바뀌면 다시 표시됨
                    drive.inflight = key;
                    try { await driveWriteKey(key, false, new Set(group)); sent.push(isOwnFile(key) ? key : keyFile(key)); group.forEach(k => { if (!drive.dirtyKeys.has(k)) drive.base.delete(k); }); }
                    catch (e) {
                        group.forEach(k => drive.dirtyKeys.add(k)); allOk = false;
                        if (e && e.code === 'try') { held = true; break; }
                        if (e && e.code === 'auth') { authFail = true; break; }
                        if (e && e.code === 'full') { full = true; break; }
                        console.warn('드라이브에 올리지 못했어요:', key, e);
                    }
                }
                drive.inflight = null; drive.uploading = false; drive.error = !allOk && !held; if (allOk && window.openPendClear) setTimeout(openPendClear, 0);
                if (full && !drive.full) {                                  // 💾 공간이 꽉 참 : 이 기기에 보관하고 알려요
                    drive.full = true; savePending();
                    showMsg('☁ 구글 드라이브 저장공간이 <b>가득 찼어요.</b><br>고친 내용은 이 기기에 보관해 둘게요.<br><span style="font-size:12px;color:#777;">지메일 · 구글 포토 등에서 필요 없는 파일을 지우면 자동으로 다시 저장해요.</span>');
                }
                if (allOk) {
                    drive.lastSaved = new Date(); drive.full = false; upFails = 0;
                    if (!drive.dirty) clearPending();                       // 그 사이 새 변경이 없을 때만 임시 보관본 삭제
                } else {
                    savePending();                                          // 🛟 못 올렸으면 바로 이 기기에 보관 (도련 11-09 : 다시 하기를 기다리는 중에 앱이 갑자기 꺼져도 · 다음에 열면 복구 · 올리면 지워요)
                    if (held) shopAfter(upAfter); else if (!authFail) { const w = full ? 5 * 60000 : UP_RETRY[Math.min(upFails, UP_RETRY.length - 1)]; upFails++; uploadTimer = setTimeout(() => flushUpload(), w); }   // 🔁 30초 → 1분 → 2분 → 5분 (도련 11-25 · 인터넷이 돌아오면 바로 · 아래 online)
                }
                updateBadge(); updateStorageInfo();
                return allOk;
            });
            return uploadChain;
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvsave'] = true;
