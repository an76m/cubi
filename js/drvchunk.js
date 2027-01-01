/* 말랑달콤 다이어리 - js/drvchunk.js
   📚 나눠 담기 : 큰 목록을 여러 파일로 (앱 전체가 이것 하나)
   쓰는 부품 : drvfile · drvkey · drvname · drive · ledger · pref · ownlock */

        /* 📚 나눠 담기 공통 (도련 11-21 · 앱 전체가 이것 하나 : 소품 · 문구 · 다이어리 · 배치 · 스티커 목록 · 스티커첩 …)
             줄마다 어느 파일(번호)에 둘지 정해요 : 한 번 든 줄은 처음 파일 그대로 · 새 줄 = 마지막 파일 · 마지막 파일이 그 파일 기준 (chunkLim = 올리는 크기 55KB × 비율) 을 넘으면 다음 번호
             rows = 줄들 (순서대로) · keyOf = 줄 이름 · of = Map(줄 이름 → 번호 · 고쳐 둬요) · known = 이미 있는 파일 번호들 · sizeOf = 줄 크기 (글자 · 바이트)
             → Map(번호 → 그 파일의 줄들) · 물건이 줄어도 나뉜 파일을 다시 합치지 않아요 (도련 11-21 · 다 빠진 뒤쪽 파일만 지워요) */
        const chunkEnc = new TextEncoder(), chunkBytes = s => chunkEnc.encode(s).length;
        /* 📏 줄어드는 비율 (도련 11-21 '정해진 값 말고 계산') : 파일마다 = 글자 바이트 ÷ 올린 크기 (올릴 때 · 읽을 때 재요) · 4KB 보다 작은 파일은 앞머리 때문에 믿지 않아요
             기준 = 올리는 크기 55KB × 그 파일 비율 · 비율을 모르는 파일 (새 파일) = 같은 목록의 다른 파일 중 가장 덜 줄어드는 것 · 그것도 없으면 0.74 (어떤 글자든 안전) */
        const chunkRatio = (raw, up) => raw >= 4096 && up > 0 ? Math.min(8, Math.max(CHUNK_WORST, raw / up)) : 0;
        function chunkLim(files, over) {                                          // files = Map(번호 → { r }) · over = 이번에 새로 잰 비율 (빗나갔을 때)
            const r = n => (over && over.get(n)) || (files.get(n) || {}).r;
            const known = [...new Set([...files.keys(), ...(over ? over.keys() : [])])].map(r).filter(Boolean), fb = known.length ? Math.min(...known) : CHUNK_WORST;
            return n => CHUNK_UP_BYTES * (r(n) || fb);
        }
        /* 📏 빗나가면 그 자리에서 다시 (도련 11-21) : 나눈 파일을 올리기 전에 잠가서 크기를 재요 · 이번에 새로 넣은 줄이 든 파일이 60KB 를 넘으면
             (예전 글자와 전혀 다른 글자가 들어왔어요) 그 파일의 진짜 비율로 새 줄만 다시 나눠요 · 몇 번까지 · 한 번 든 줄은 그대로 */
        async function chunkFit(place, seal, of) {                                // place(over) → by (chunkPlace 결과) · seal(n, 줄들) → { raw, up } (올릴 글 · 바뀌지 않았으면 null)
            const over = new Map();
            for (let t = 0; ; t++) {
                const by = place(over), sealed = new Map(); let again = false;
                for (const [n, rs] of by) {
                    const x = await seal(n, rs); sealed.set(n, x);
                    if (x && t < 5 && x.up.length > KEEPALIVE_MAX_BYTES && (by.fresh.get(n) || []).length) { over.set(n, Math.max(CHUNK_WORST, Math.min(8, x.raw / x.up.length))); again = true; }
                }
                if (!again) return { by, sealed };
                by.fresh.forEach(ks => ks.forEach(k => of.delete(k)));            // 새 줄만 다시 (한 번 든 줄은 그대로)
            }
        }
        function chunkPlace(rows, keyOf, of, known, sizeOf, limOf) {              // limOf = 번호 → 그 파일 글자 기준 (chunkLim)
            const size = sizeOf || (r => chunkBytes(JSON.stringify(r))), lim = limOf || (() => CHUNK_UP_BYTES * CHUNK_WORST);
            const by = new Map(), sz = new Map(), add = (n, r, b) => { if (!by.has(n)) by.set(n, []); by.get(n).push(r); sz.set(n, (sz.get(n) || 0) + b + 1); };
            by.fresh = new Map();                                                   // 번호 → 이번에 새로 넣은 줄 이름 (chunkFit)
            const live = new Set(rows.map(keyOf)); [...of.keys()].forEach(k => { if (!live.has(k)) of.delete(k); });
            const fresh = [];
            rows.forEach(r => { const k = keyOf(r), b = size(r), n = of.get(k); if (n) add(n, r, b); else fresh.push([r, k, b]); });
            let last = Math.max(1, ...by.keys(), ...(known || []));
            fresh.forEach(([r, k, b]) => { if (sz.get(last) && sz.get(last) + b > lim(last)) last++; add(last, r, b); of.set(k, last); if (!by.fresh.has(last)) by.fresh.set(last, []); by.fresh.get(last).push(k); });   // 빈 파일에는 커도 한 줄은 넣어요
            return by;
        }
        window.chunkPlace = chunkPlace; window.chunkBytes = chunkBytes; window.chunkRatio = chunkRatio; window.chunkLim = chunkLim; window.chunkFit = chunkFit;
        /* 📚 설정 · 목록 파일 나눠 담기 (KEY_FILES chunk) : <이름>1.json · <이름>2.json … · 키마다 배열은 줄마다 · {} 는 칸마다 · 그 밖의 값은 파일 1 에
             바뀐 파일만 다시 올려요 · 읽을 때는 모두 동시에 · 🔐 파일마다 계정 열쇠 */
        const chunkRe = F => new RegExp('^' + F.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d+)\\.json$');
        const chunkKey = e => e && typeof e === 'object' && typeof e.u === 'string' ? e.u : e && typeof e === 'object' && typeof e.id === 'string' ? 'id:' + e.id : JSON.stringify(e);   // 배열 줄 이름 = u (소품 · 문구 · 배경지 칸) 또는 id (📔 권 · 📥 빈스티커첩 · 🧩 재료) → 고쳐도 처음 파일 그대로
        const chunkObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
        const chunkRows = (k, v) => Array.isArray(v) ? v.map(e => ({ k, e, key: k + '\n' + chunkKey(e) })) : Object.keys(v).map(p => ({ k, p, e: v[p], key: k + '\np:' + p }));   // 줄 = 배열 하나 · {} 칸 하나
        drive.chunks = {};                                                        // which → { files: Map(n → {id, modifiedTime, body}), of: Map(키\n줄 → n) }
        /* 그 파일의 키 : 책상 · 목록 파일 = DESK_FILE_KEYS 그대로 · ⚙ 설정 · 📒 기록 = 그 파일로 가는 키 모두 (keyFile · 이름 순) */
        const chunkFixed = which => !!DESK_FILE_KEYS[which];
        const chunkKeys = (which, o) => chunkFixed(which) ? DESK_FILE_KEYS[which] : [...new Set(Object.keys(o || {}).concat(o ? [] : store.keys().filter(isSettingKey)))].filter(k => keyFile(k) === which).sort();
        const chunkBody = (which, o) => { const r = {}; chunkKeys(which, o || {}).forEach(k => { if (o && o[k] != null) r[k] = o[k]; }); return JSON.stringify(r); };   // 키 순서를 늘 같게 (같은 내용이면 다시 안 올려요)
        function chunkPick(F, list) {
            const re = chunkRe(F), one = new Map();
            (list || []).forEach(f => { const m = re.exec(f.name); if (m && !one.has(+m[1])) one.set(+m[1], Object.assign({ n: +m[1] }, f)); });   // 같은 번호가 둘이면 먼저 만든 것
            return [...one.values()].sort((a, b) => a.n - b.n);
        }
        async function chunkList(which) {
            const F = KEY_FILES[which], dir = await getFolder(F.path, false); if (!dir) return [];
            return chunkPick(F, await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and name contains '${qName(F.name)}'`, 'id,name,modifiedTime,size'));
        }
        async function fetchChunked(which, listed) {                              // listed = 이미 찾은 폴더 목록 (🪑 설정 폴더는 한 번에)
            const F = KEY_FILES[which];
            drive[F.prop] = null; const C = drive.chunks[which] = { files: new Map(), of: new Map() };
            const fs = listed ? chunkPick(F, listed) : await chunkList(which);
            if (!fs.length) { (drive.keyNone = drive.keyNone || new Set()).add(which); return null; }
            const out = {}; let mt = '';
            const parts = await Promise.all(fs.map(async f => [f, parseJsonObject(await keyFileText(which, f.id), which) || {}]));
            parts.forEach(([f, o]) => {
                const body = chunkBody(which, o); C.files.set(f.n, { id: f.id, modifiedTime: f.modifiedTime, body, r: chunkRatio(chunkBytes(body), +f.size || 0) }); if ((f.modifiedTime || '') > mt) mt = f.modifiedTime || '';
                chunkKeys(which, o).forEach(k => {
                    const x = o[k]; if (x == null) return;
                    if (Array.isArray(x)) out[k] = (Array.isArray(out[k]) ? out[k] : []).concat(x);
                    else if (chunkObj(x)) out[k] = Object.assign(chunkObj(out[k]) ? out[k] : {}, x);
                    else { if (f.n === fs[0].n || !(k in out)) out[k] = x; return; }   // 그 밖의 값 = 첫 파일 것
                    chunkRows(k, x).forEach(r => C.of.set(r.key, f.n));
                });
            });
            drive[F.prop] = { id: fs[0].id, name: F.name, modifiedTime: mt };
            return out;
        }
        function chunkSplit(which, over) {                                         // 지금 메모리 → { n: {키: [...] | {...}} } · .fresh = 번호 → 새로 넣은 줄
            const keys = chunkKeys(which, null), fixed = chunkFixed(which), C = drive.chunks[which] || (drive.chunks[which] = { files: new Map(), of: new Map() });
            const B = new Map(), at = n => B.get(n) || (B.set(n, {}), B.get(n)), rows = [], kind = {};
            const inFiles = k => { const r = []; [...C.files.keys()].sort((a, b) => a - b).forEach(n => { let o = {}; try { o = JSON.parse(C.files.get(n).body) || {}; } catch (e) {} if (o[k] != null) r.push([n, o[k]]); }); return r; };
            keys.forEach(k => {
                let v = null; try { v = JSON.parse(store.getItem(k)); } catch (e) {}
                if (v == null && !fixed) return;                                    // ⚙ 설정 · 📒 기록 = 지운 키 · JSON 이 아닌 값은 빼요
                if (v == null) {                                                    // 아직 모르는 키 = 파일에 있던 그대로 (지우지 않아요)
                    inFiles(k).forEach(([n, x]) => { if (Array.isArray(x) || chunkObj(x)) { kind[k] = Array.isArray(x) ? 'a' : 'o'; rows.push(...chunkRows(k, x)); } else at(n)[k] = x; });
                    return;
                }
                if (!Array.isArray(v) && !chunkObj(v)) { at(1)[k] = v; return; }   // 그 밖의 값 (📔 권 번호 …) = 파일 1 에 통째로
                kind[k] = Array.isArray(v) ? 'a' : 'o'; rows.push(...chunkRows(k, v));
                at(1)[k] = Array.isArray(v) ? [] : {};                               // 빈 목록도 파일 1 에 (다 버렸어요)
            });
            const P = chunkPlace(rows, r => r.key, C.of, [...C.files.keys()], r => chunkBytes(JSON.stringify(r.e)) + (r.p != null ? chunkBytes(JSON.stringify(r.p)) + 1 : 0), chunkLim(C.files, over));
            P.forEach((rs, n) => {
                rs.forEach(r => { const b = at(n); if (kind[r.k] === 'a') (b[r.k] = Array.isArray(b[r.k]) ? b[r.k] : []).push(r.e); else (b[r.k] = chunkObj(b[r.k]) ? b[r.k] : {})[r.p] = r.e; });
            });
            B.fresh = P.fresh;
            if (!B.has(1) && C.files.has(1)) B.set(1, {});                         // 다 지웠어요 = 파일 1 을 비워요
            B.forEach((b, n) => { if (n > 1 && Object.keys(b).every(k => (Array.isArray(b[k]) ? !b[k].length : chunkObj(b[k]) && !Object.keys(b[k]).length))) B.delete(n); });
            return B;
        }
        async function writeChunked(which, mine) {
            const F = KEY_FILES[which];
            const dir = await getFolder(F.path, true), C = drive.chunks[which] || {};
            const fresh = drive.keyNone && drive.keyNone.has(which) && !(C.files && C.files.size);
            if (!fresh && !C.files) await fetchChunked(which);                    // 파일 번호를 아직 몰라요 (한 번만) · 📱 한 기기 기준 = 올리기 전에 다른 기기를 묻지 않아요 (도련 11-17)
            if (drive.keyNone) drive.keyNone.delete(which);
            goneScrub(which);                                                      // 🚛 목록이 정답
            const D = drive.chunks[which] || (drive.chunks[which] = { files: new Map(), of: new Map() }); let mt = '', made = false;
            const seal = async (n, o) => {                                         // 바뀐 파일만 잠가 봐요 (up = 올리는 그대로)
                const body = chunkBody(which, o || {}), cur = D.files.get(n); if (cur && cur.body === body) return null;
                const raw = chunkBytes(body); return { body, raw, up: await bodySeal(F.name + n + '.json', await keyFileSeal(which, body)) };
            };
            const { by: B, sealed } = await chunkFit(over => chunkSplit(which, over), seal, D.of);   // 📏 빗나가면 그 자리에서 다시 나눠요
            for (const n of [...new Set([...B.keys(), ...D.files.keys()])].sort((a, b) => a - b)) {
                const cur = D.files.get(n), x = sealed.get(n);
                if (!B.has(n)) { if (cur && n > 1) { await driveKill(cur.id); D.files.delete(n); } continue; }   // 다 빠진 뒤쪽 파일 (앱 정리 · 숨김)
                if (!x) { if (cur && (cur.modifiedTime || '') > mt) mt = cur.modifiedTime; continue; }   // 그대로
                const name = F.name + n + '.json'; let saved;
                try { saved = await driveUpsert(dir, name, cur && cur.id, x.up, true); }
                catch (e) { if (!(e && e.code === 'gone' && cur)) throw e; const f = await findFile(dir, name); saved = await driveUpsert(dir, name, f ? f.id : null, x.up, true); }   // 그 사이 지워진 번호 → 이름으로 다시
                if (!cur) made = true;
                D.files.set(n, { id: saved.id, modifiedTime: saved.modifiedTime, body: x.body, r: chunkRatio(x.raw, x.up.length) }); if ((saved.modifiedTime || '') > mt) mt = saved.modifiedTime;
            }
            const first = D.files.get(Math.min(...D.files.keys()));
            drive[F.prop] = first ? { id: first.id, name: F.name, modifiedTime: mt } : null;
            if (made && KEY_MADE.includes(which)) { const m = Object.assign({}, prefGet(MADE_KEY, '') || {}); if (!m[which]) { m[which] = 1; prefSet(MADE_KEY, '', m); } }   // 🛟 처음 생긴 목록 = 바로 백업도
            if (which === 'cafe') drive.cafeBase = new Map(chunkKeys('cafe', null).map(k => { let v = null; try { v = JSON.parse(store.getItem(k)); } catch (e) {} return [k, v]; }).filter(([, v]) => v != null).map(([k, v]) => [k, JSON.stringify(v)]));   // ☕ 합칠 때 기준 = 올린 값
        }
        /* 💤 쓸 때 읽는 목록 파일 (도련 11-07 · 첫 접속자에게 필요한 파일만) : 그 창을 열거나 바꿀 때 한 번 · 없으면 그대로 (바뀔 때 처음 생겨요) · 못 열면 덮어쓰지 않아요
           → true = 읽었어요 (파일이 없어도) · 게스트 · 로그인 전 = 할 일 없음 · 못 닿으면 에러 (다음에 다시) */
        function keyFileLoad(which, mine) {                                    // mine = 올리는 중인 키 (dirtyKeys 에서 옮겨 둔 것 · 11-11 : 덮어쓰지 않게)
            const F = KEY_FILES[which];
            if (!F || !F.lazy || !drive.ready || drive.guest) return Promise.resolve(true);
            if (drive.lazyOn.has(which)) return Promise.resolve(true);
            if (drive.lazyBusy.has(which)) return drive.lazyBusy.get(which);
            const gen = drive.gen;
            const p = (async () => {
                let o = null;
                try { o = await fetchKeyFile(which); }
                catch (e) { if (!(e && e.type === 'corrupt')) throw e; if (gen === drive.gen) { drive.lazyBad.add(which); drive.lazyOn.add(which); } diag('lazyBad', { w: which }); return true; }   // 🔐 남의 것 · 깨짐 = 그대로 두고 안 써요
                if (gen !== drive.gen) return false;
                if (o) Object.keys(o).forEach(k => { if (keyFile(k) !== which) return; if (!drive.dirtyKeys.has(k) && !(mine && mine.has(k))) store.putLoaded(k, JSON.stringify(o[k])); else goneUnion(k, o[k]); });   // 🚛 먼저 적은 영구삭제 칸 + 파일 것
                drive.lazyOn.add(which); goneScrub(which);
                return true;
            })();
            drive.lazyBusy.set(which, p);
            p.then(() => { if (drive.lazyBusy.get(which) === p) drive.lazyBusy.delete(which); }, () => { if (drive.lazyBusy.get(which) === p) drive.lazyBusy.delete(which); });
            return p;
        }
        /* 📝 바뀔 때 처음 생기는 목록 (도련 11-07 · 첫 접속자에게 필요한 파일만) : 만든 적이 있으면 설정.json 'diary_made' 에 표시
           → 파일이 없는데 표시가 있으면 = 없어진 것 (되살리기 · 폴더를 뒤져요) · 표시가 없으면 = 처음 선물 그대로 (폴더를 안 뒤져요 · 요청 줄이기) */
        const MADE_KEY = 'diary_made', KEY_MADE = ['bgown', 'dyown', 'dkown', 'gdown', 'bmown', 'esown'];
        const keyMade = which => !!((prefGet(MADE_KEY, '') || {})[which]);
        const keyFileOn = which => { const F = KEY_FILES[which]; return !F || !F.lazy || !drive.ready || drive.guest || drive.lazyOn.has(which); };
        /* 🔐 설정 / 배치.json 은 스티커처럼 계정마다 다른 열쇠로 암호화 (도련 10-27 · 복사해도 하나 · 남의 것은 못 열어요 · js/ownlock.js ownLock / ownUnlock)
           못 열면 (다른 계정 · 깨짐) 읽기 실패 → 아무것도 바꾸지 않고 덮어쓰지도 않아요 */
        async function keyFileText(which, id) {
            const t = await readFileText(id);
            if (!isDeskFile(which) || !t.trim()) return t;
            try { return JSON.stringify(await ownUnlock(t, COLL.who)); } catch (e) { throw corruptError(which); }
        }
        const keyFileSeal = async (which, body) => isDeskFile(which) ? ownLock(JSON.parse(body), COLL.who) : body;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvchunk'] = true;
