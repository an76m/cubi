/* 말랑달콤 다이어리 - js/ownlist.js
   📋 내 종이 목록 : 폴더 찾기 · 목록 읽기 · 쓰기 · 종이 파일
   쓰는 부품 : own · drvchunk · drvfile · drive · ownalb · ownuse · drvname */

        /* ---------- 저장소 (드라이브 · 이 브라우저는 js/drive.js 함수 그대로 · 구경만은 메모리) ---------- */
        const ownRid = () => Date.now().toString(36) + crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
        /* 📁 종류 폴더 찾기 (말랑달콤 / 씰 · 마테 …) : 찾은 폴더는 drive.folderIds 가 기억해요 · 없는 종류 폴더는 잠깐(15초) 다시 찾지 않아요 (책상이 모든 종류 스티커첩을 볼 때 요청이 늘지 않게) */
        const OWN_MISS = new Map();
        const ownDirKey = k => ownKindPath(k).join('/');
        async function ownKindDir(k, create) {
            const key = ownDirKey(k);
            if (drive.folderIds.has(key)) return drive.folderIds.get(key);
            const mk = O.kw + '|' + k, t = OWN_MISS.get(mk);
            if (!create && t && performance.now() - t < OWN_FRESH) return null;
            const id = await getFolder(ownKindPath(k), create);
            if (id) OWN_MISS.delete(mk); else OWN_MISS.set(mk, performance.now());
            return id;
        }
        /* ⚡ 여러 종류 폴더를 요청 한 번으로 찾아요 (말랑달콤 바로 아래 · 이름 여러 개) · 못 하면 그냥 하나씩 찾게 둬요 */
        async function ownKindDirs(ks) {
            if (ownMode() !== 'drive') return;
            const now = performance.now();
            const need = ks.filter(k => !drive.folderIds.has(ownDirKey(k)) && !(OWN_MISS.get(O.kw + '|' + k) && now - OWN_MISS.get(O.kw + '|' + k) < OWN_FRESH));
            if (need.length < 2) return;
            try {
                const top = await getFolder([TOP_FOLDER_NAME], false);
                const fs = top ? await driveList(`'${top}' in parents and trashed=false and mimeType='${FOLDER_MIME}' and (${need.map(k => `name='${qName(OWN_KIND[k])}'`).join(' or ')})`, 'id,name') : [];
                need.forEach(k => {
                    const hit = fs.find(f => f.name === OWN_KIND[k]);                 // 먼저 만든 폴더 (driveList = 만든 순서)
                    if (hit) { drive.folderIds.set(ownDirKey(k), hit.id); drive.alive.set(hit.id, Date.now()); OWN_MISS.delete(O.kw + '|' + k); }
                    else OWN_MISS.set(O.kw + '|' + k, performance.now());
                });
            } catch (e) { console.warn('📁 종류 폴더 한 번에 찾기', e); }
        }
        /* 종류마다 기억 (O.kd[종류]) : live = 남은 종이 목록 · at = 읽은 때 · f = 목록 파일 · txt = 잘 읽힌 목록 글 · alb = 스티커첩 · albF · albTxt */
        const ownGoneClean = v => { const seen = new Set(); return (Array.isArray(v) ? v : []).filter(x => x && typeof x.u === 'string' && !seen.has(x.u) && seen.add(x.u)); };
        const ownK = k => O.kd[k] || (O.kd[k] = { live: null, at: 0, f: null, txt: '', alb: null, albF: null, albTxt: '' });
        const ownKs = ks => (ks == null ? OWN_KS : (Array.isArray(ks) ? ks : [ks])).filter(k => OWN_KIND[k]);
        const ownAlbEmpty = () => ({ bd: [], rl: [], g: {} });
        const ownAlbJoin = parts => { const o = ownAlbEmpty(); parts.forEach(a => { if (!a) return; o.bd.push(...(a.bd || [])); o.rl.push(...(a.rl || [])); Object.assign(o.g, a.g || {}); }); return o; };
        const ownAlbPart = (a, k) => ({ bd: (a.bd || []).filter(b => b.k === k), rl: (a.rl || []).filter(r => r.k === k), g: a.g && a.g[k] ? { [k]: 1 } : {} });
        const ownPick = ks => [].concat(...ks.map(k => (O.kd[k] && O.kd[k].live) || []));
        const ownAlbPick = ks => ownAlbJoin(ks.map(k => O.kd[k] && O.kd[k].alb));
        function ownMerge() {                                                     // 모든 종류를 합친 모습 (O.idx · O.album) = 화면 · ownQtyLeft · ownPeek 가 써요
            const L = OWN_KS.filter(k => O.kd[k] && O.kd[k].live), A = OWN_KS.filter(k => O.kd[k] && O.kd[k].alb);
            O.idx = L.length ? ownPick(L) : null;
            O.album = A.length ? ownAlbPick(A) : null;
            if (window.dkSeeSoon) dkSeeSoon();                                  // 🔍 투명 서랍 칸도 다시 (스티커를 옮기면 옛 칸에 잔재가 남지 않게 · 도련 12-07 · js/deskdrawer.js)
        }
        /* 🧾 아직 드라이브에 다 못 지운 칸 · 수량(ownPendGet)을 얹은 모습 (도련 11-09 · 구글은 한 장 지우는 데 몇 초 걸려요)
           → 9개를 빨리 붙이면 1개 지운 목록이 먼저 와서 '8개 남음'으로 되살아나 보이던 것 · 얹어서 보면 늘 이 화면에서 쓴 만큼 */
        function ownPendFix(e) {
            const P = ownPendGet().filter(p => p.s === e.id); if (!P.length) return e;
            const x = Object.assign({}, e, { u: (e.u || []).slice() });
            P.forEach(p => { if (p.p) { if (p.th) x.th = p.th; if (p.left <= OWN_PAPER_END) { x.q0 = 1; x.q = 0; } } else if (p.q) x.q = Math.max(0, (x.q || 0) - p.q); else if (!x.u.includes(p.k)) x.u.push(p.k); });   // p.p = 📄 모조지 (완료 전 · 남은 종이 그림은 이 기기 ownPaperDb)
            return x;
        }
        function ownSetKind(k, list) {
            const d = ownK(k), L = list.map(ownPendFix);
            L.forEach(e => { if (!ownHas(e)) O.spent.add(e.id); });                 // 다 쓴 종이 = 기억 (outsheet.js dsEntry)
            d.live = L.filter(ownAlive); d.at = performance.now(); ownMerge();
        }
        function ownKindOf(id) {                                                  // 종이 id → 종류 (읽어 둔 목록에서)
            for (const k of OWN_KS) { const d = O.kd[k]; if (d && d.live && d.live.some(e => e.id === id)) return k; }
            return '';
        }
        async function ownFindKind(id) {                                          // 모르면 모든 종류 목록을 읽어 찾아요 (드물어요)
            const k = ownKindOf(id); if (k) return k;
            await ownKindDirs(OWN_KS);
            for (const kk of OWN_KS) { const list = await ownIdxRead(kk); ownSetKind(kk, list); if (list.some(e => e.id === id)) return kk; }
            return '';
        }
        const ownIdxClean = (arr, k) => (Array.isArray(arr) ? arr : []).filter(e => e && /^[\w-]{4,40}$/.test(e.id || '') && (e.f || (e.ref && typeof e.ref.s === 'string' && Number.isInteger(e.ref.c)))).map(e => Object.assign(e, { k: e.k || k, u: Array.isArray(e.u) ? e.u.filter(Number.isInteger) : [] }, e.q0 ? { q: Math.max(0, +e.q || 0) } : {}, Array.isArray(e.m) ? { m: e.m.filter(Number.isInteger) } : {}));   // 🤍 ref = 이형지북 스티커 (파일 없음)
        /* 🗑 기억해 둔 파일 번호가 휴지통 · 지워짐 (폴더를 지웠거나 · 같은 이름 폴더 합치기) = 구글 changes 가 알려 줘요 (도련 11-17 · 예전 = 번호마다 드라이브에 살아 있나 물었어요 ownLive)
           → js/drive.js 가 켤 때 · 돌아올 때 ownForgetIds(번호들) · 바뀐 것 기억이 끊겼으면 (처음 · 지움) ownForgetAllIds = 폴더에서 다시 찾아요 */
        window.ownForgetIds = ids => {
            if (!ids || !ids.size) return;
            try { const all = JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {}; let ch = false; Object.values(all).forEach(o => { if (o && typeof o === 'object') Object.keys(o).forEach(k => { const v = o[k]; if (v && (ids.has(v.i) || ids.has(v.a) || [].concat(v.L || [], v.T || [], v.A || []).some(x => x && ids.has(x[1])))) { delete o[k]; ch = true; } }); }); if (ch) localStorage.setItem(OWN_FILES_LS, JSON.stringify(all)); } catch (e) {}
            const hit = M => !!M && [...M.values()].some(x => ids.has(x.id));   // 📚 나눈 목록 파일 중 하나라도
            Object.values(O.kd || {}).forEach(d => { if ((d.f && ids.has(d.f.id)) || hit(d.Lf) || hit(d.Tf)) { d.f = null; d.Lf = d.Tf = d.cn = null; d.cache = null; d.live = null; d.at = 0; } if ((d.albF && ids.has(d.albF.id)) || hit(d.Af)) { d.albF = null; d.Af = d.acn = null; d.alb = null; } });
        };
        window.ownForgetAllIds = () => { try { localStorage.removeItem(OWN_FILES_LS); } catch (e) {} };
        window.ownFresh = () => { window.ownForgetAllIds(); try { const o = JSON.parse(localStorage.getItem(OWN_PEND) || '{}') || {}; delete o[ownWho()]; localStorage.setItem(OWN_PEND, JSON.stringify(o)); } catch (e) {} O.kw = null; O.kd = {}; };   // 🆕 처음 상태 (js/ledger.js freshStart · 1366)
        async function ownIdxRead(k, pre) {                                      // pre : 이미 찾은 목록 파일들 { L: [[번호, id]], T: [[번호, id]] } (ownOpenKind · null = 없음)
            ownReset();
            if (ownMode() === 'mem') { ownK(k).gone = (O.mem.gone[k] || []).slice(); return (O.mem.idx[k] || []).map(e => Object.assign({}, e, { u: e.u.slice() })); }
            const d = ownK(k);
            if (OWN_HELD.idx.has(k)) return JSON.parse(JSON.stringify(OWN_HELD.idx.get(k)));   // ⏸ 아직 안 쓴 것이 진짜 (모아 두는 중)
            if (pre === undefined && d.cache) return JSON.parse(d.cache);         // 📱 한 기기 기준 (도련 11-17) : 이 창에서 읽거나 쓴 목록 그대로 (매번 드라이브에서 새로 받지 않아요 · 다른 기기 것은 돌아올 때 drvsync.js checkRemote)
            const find = async () => { const dir = await ownKindDir(k, false); return dir ? ownPre(await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and name contains '목록'`, 'id,name,modifiedTime')) : null; };
            let P = pre;
            if (P === undefined) { const m = ownFilesGet(k); P = m && Array.isArray(m.L) && m.L.length ? { L: m.L, T: m.T || [] } : await find(); }   // ⚡ 아는 번호면 찾지 않고 바로 (휴지통 · 지워진 번호는 changes 로 이미 잊었어요 ownForgetIds)
            const known = P => { d.Lf = new Map((P ? P.L : []).map(([n, id]) => [n, { id, b: '' }])); d.Tf = new Map((P ? P.T || [] : []).map(([n, id]) => [n, { id, b: '' }])); };   // 아는 파일 번호 = 되살려 쓸 때도 그 파일에 (같은 이름 파일이 둘 생기지 않게)
            d.cn = new Map(); d.tm = null; d.f = null; known(P);
            if (!P) return ownRescue(k, 'missing');
            const one = async ([n, id]) => { const t = await readFileText(id); if (!t.trim()) throw Object.assign(new Error('empty'), { code: 'corrupt' }); const o = await ownUnlock(t), b = JSON.stringify(o); return { n, id, o, b, r: chunkRatio(chunkBytes(b), t.length) }; };   // r = 📏 줄어드는 비율 (js/drvchunk.js chunkRatio)
            const readAll = async P => {                                         // 동시에 읽어요 (그림 파일이 깨졌으면 그림만 없이)
                const T = await Promise.all((P.T || []).map(x => one(x).catch(e => { if (e && e.code === 'gone') return null; if (window.diag) diag('ownThumbBad', { k, n: x[0] }); return null; })));
                d.tm = {}; T.forEach(x => { if (x && x.o && x.o.m && typeof x.o.m === 'object') { Object.assign(d.tm, x.o.m); d.Tf.set(x.n, { id: x.id, b: x.b }); } });
                return Promise.all(P.L.map(one));
            };
            let R;
            try { R = await readAll(P); } catch (e) {
                if (e && e.code === 'gone') {                                     // 기억한 번호가 없어졌으면 다시 찾아요 (빈 목록으로 덮어쓰지 않게)
                    P = await find(); known(P); if (!P) return ownRescue(k, 'missing');
                    try { R = await readAll(P); } catch (e2) { if (e2 && e2.code === 'gone') return ownRescue(k, 'missing'); const r = await ownRescue(k, 'corrupt'); if (r) return r; throw e2; }
                } else { const r = await ownRescue(k, 'corrupt'); if (r) return r; throw e; }
            }
            const first = R[0];
            d.gone = ownGoneClean(window.ledgerMix ? ledgerMix('own:' + k, first.o.gone) : first.o.gone);   // 🚛 영구삭제 칸 (그 종류 목록1.json · 도련 11-11) + 📒 장부 한 벌 (예전 파일로 바꿔치기해도 · js/drive.js)
            const gs = new Set(d.gone.map(x => x.u)), TM = d.tm || {}, L0 = [];
            R.forEach(x => {
                d.Lf.set(x.n, { id: x.id, b: x.b, r: x.r });
                ownIdxClean(x.o && x.o.list, k).forEach(e => { if (gs.has(e.id) || d.cn.has(e.id)) return; d.cn.set(e.id, x.n); const t = TM[e.id]; if (t) OWN_SIDE.forEach(q => { if (t[q] != null && e[q] == null) e[q] = t[q]; }); L0.push(e); });
            });
            d.f = { id: first.id }; d.n = L0.length;
            d.cache = JSON.stringify(L0);
            return L0;
        }

        /* ⏸ 모아 두었다가 한 번에 (도련 11-22 · js/drive.js driveHold · 📒 스티커 정리 공간에 있는 동안) : 목록 · 스티커첩을 드라이브에 바로 쓰지 않고
             이 창에만 (목록 = d.cache · 스티커첩 = OWN_HELD) → 나갈 때(driveHold(false)) · 앱을 내릴 때 한 번에 · 종이 파일(시트)은 그대로 바로 */
        const OWN_HELD = { idx: new Map(), alb: new Map(), q: false };
        const ownHeldNow = () => ownMode() !== 'mem' && !!window.driveHeld && driveHeld();
        function ownHeldLater() {
            if (OWN_HELD.q) return; OWN_HELD.q = true;
            driveLater(() => { OWN_HELD.q = false; ownSerial(async () => {
                const I = [...OWN_HELD.idx], A = [...OWN_HELD.alb]; OWN_HELD.idx.clear(); OWN_HELD.alb.clear();
                for (const [k, list] of I) await ownIdxPut(k, list).catch(e => { console.warn('⏸ 목록', k, e); OWN_HELD.idx.set(k, list); });
                for (const [k, a] of A) await ownAlbPut(k, a).catch(e => { console.warn('⏸ 스티커첩', k, e); OWN_HELD.alb.set(k, a); });
                if (OWN_HELD.idx.size || OWN_HELD.alb.size) ownHeldLater();     // 못 쓴 것 = 다음에 다시
            }); });
        }
        async function ownIdxWrite(k, list) {
            if (ownHeldNow()) { const d = ownK(k); d.cache = JSON.stringify(list); d.n = list.length; OWN_HELD.idx.set(k, JSON.parse(d.cache)); ownHeldLater(); return; }
            return ownIdxPut(k, list);
        }
        async function ownIdxPut(k, list) {
            if (ownMode() === 'mem') { O.mem.idx[k] = list.map(e => Object.assign({}, e, { u: e.u.slice() })); O.mem.gone[k] = (ownK(k).gone || []).slice(); return; }
            const d = ownK(k), dir = await ownKindDir(k, true), cn = d.cn || (d.cn = new Map()), Lf = d.Lf || (d.Lf = new Map()), Tf = d.Tf || (d.Tf = new Map());
            const split = rows => { const m = {}, lines = rows.map(e => { const o = Object.assign({}, e), t = {}; OWN_SIDE.forEach(q => { if (o[q] != null && o[q] !== '') t[q] = o[q]; delete o[q]; }); if (Object.keys(t).length) m[e.id] = t; return o; }); return { lines, m }; };   // 줄 = 글자만 · 그림 정보 = 썸네일 파일
            const listObj = (n, rows) => rows.length || n === 1 ? Object.assign({ v: 2, k, n, list: split(rows).lines }, n === 1 && d.gone && d.gone.length ? { gone: d.gone } : {}) : null;   // 🚛 영구삭제 칸도 목록1.json 에 (영원히)
            const lock = async (M, n, obj) => { const b = JSON.stringify(obj), cur = M.get(n); if (cur && cur.b === b) return null; return { b, raw: chunkBytes(b), up: await ownLock(obj) }; };   // 바뀐 파일만 잠가 봐요
            const { by, sealed } = await chunkFit(over => chunkPlace(list, e => e.id, cn, [...Lf.keys()], e => { const o = Object.assign({}, e); OWN_SIDE.forEach(q => { delete o[q]; }); return chunkBytes(JSON.stringify(o)); }, chunkLim(Lf, over)),
                (n, rows) => lock(Lf, n, listObj(n, rows)), cn);                  // 📚 나눠 담기 공통 (js/drive.js · 📏 비율 · 빗나가면 다시)
            const put = async (M, n, name, obj, x) => {                           // 바뀐 파일만 · obj 없음 = 다 빠진 파일 지우기 · x = 이미 잠근 것
                const cur = M.get(n);
                if (!obj) { if (cur) { try { await driveKill(cur.id); } catch (e) { console.warn('📚 빈 목록 파일 지우기', name, e); } M.delete(n); } return; }
                if (x === undefined) x = await lock(M, n, obj); if (!x) return;
                const b = x.b, body = x.up; let saved;
                try { saved = await driveUpsert(dir, name, cur && cur.id, body); }
                catch (e) { if (!(e && e.code === 'gone')) throw e; saved = await driveUpsert(dir, name, null, body); }
                M.set(n, { id: saved.id, b, r: chunkRatio(chunkBytes(b), body.length) });
            };
            const ns = [...new Set([1, ...by.keys(), ...Lf.keys(), ...Tf.keys()])].sort((a, b) => a - b);
            for (const n of ns) {
                const rows = by.get(n) || [], m = split(rows).m;
                await put(Lf, n, ownIdxName(n), listObj(n, rows), by.has(n) ? sealed.get(n) : undefined);
                await put(Tf, n, ownThName(n), Object.keys(m).length ? { v: 1, k, n, m } : null);
            }
            d.f = Lf.get(1) ? { id: Lf.get(1).id } : null; ownFilesNow(k); d.cache = JSON.stringify(list);
            if (window.diag && d.n != null && list.length < d.n - 1) diag('shrink', { k, from: d.n, to: list.length });   // 🧾 목록이 한꺼번에 줄었어요 (다 쓴 종이 하나씩은 괜찮아요)
            d.n = list.length;
        }
        /* 🏷 종이 파일 이름 = 씰_상품번호-시각무작위 (js/util.js fnNew) · 내가 만든 것 = 씰_내것 · 공유로 받은 것 = 씰_공유 */
        const ownPaperName = s => fnNew(OWN_KIND[s.k || 'seal'] || '기타', s.from === 'mine' ? '내것' : s.from === 'share' ? '공유' : s.pid) + '.json';
        const ownIsPaper = (k, n) => { const p = fnParse(n); return !!p && p.ps[0] === OWN_KIND[k]; };
        async function ownFileNew(sheet) {
            const body = await ownLock(sheet);
            if (ownMode() === 'mem') { const id = 'm' + ownRid(); O.mem.files.set(id, body); return id; }
            const name = ownPaperName(sheet), dir = () => ownKindDir(sheet.k || 'seal', true);   // 종류 폴더 (말랑달콤 / 씰 …)
            let saved;
            try { saved = await driveUpsert(await dir(), name, null, body); }
            catch (e) { if (!(e && e.code === 'gone')) throw e; drive.folderIds.delete(ownDirKey(sheet.k || 'seal')); saved = await driveUpsert(await dir(), name, null, body); }
            ownFileKeep(saved.id, sheet);
            return saved.id;
        }
        /* 📄 종이 파일은 고치지 않아요 (바뀌면 새 파일 + 옛 파일 지우기) → 한 번 읽거나 만든 종이는 이 창에 기억 (도련 11-17 · 마테를 누를 때마다 받지 않게) */
        const OWN_FC = new Map();
        window.ownForgetDir = (pathKey, fid) => {                              // 🔔 다른 기기가 이 종류 폴더 파일을 바꿨어요 (drvsync.js refreshChanged) → 다음에 쓸 때 새로 읽어요
            const ks = OWN_KS.filter(k => ownDirKey(k) === pathKey); if (!ks.length) return false;
            OWN_FC.delete(fid);
            ks.forEach(k => { const d = ownK(k); d.cache = null; d.live = null; d.at = 0; d.alb = null; ownFilesSet(k, null); });   // 📚 다른 기기가 목록 파일을 새로 나눴을 수도 → 다음엔 폴더에서 다시 찾아요
            if (typeof ownMerge === 'function') try { ownMerge(); } catch (e) { }
            return true;
        };
        function ownFileKeep(fid, sheet) { try { OWN_FC.set(fid, JSON.stringify(sheet)); if (OWN_FC.size > 300) OWN_FC.delete(OWN_FC.keys().next().value); } catch (e) { } }
        async function ownFileRead(fid) {
            if (ownMode() === 'mem') { const t = O.mem.files.get(fid); if (t == null) { const er = new Error('gone'); er.code = 'gone'; throw er; } return ownUnlock(t); }
            if (OWN_FC.has(fid)) return JSON.parse(OWN_FC.get(fid));
            const s = await ownUnlock(await readFileText(fid));
            ownFileKeep(fid, s);
            return s;
        }
        /* 🔥 완전 삭제 : 휴지통 · 옛 버전 기록에도 남지 않아요 (DELETE) */
        async function ownFileKill(fid) {
            if (!fid) return;
            if (window.diag && ownMode() !== 'mem') diag('kill', { id: fid });   // 🧾 완전 삭제 (js/diag.js diag)
            if (ownMode() === 'mem') { O.mem.files.delete(fid); return; }
            OWN_FC.delete(fid);
            await driveKill(fid);
        }

        /* ---------- 차례대로 (한 기기 안에서 겹치지 않게) ---------- */
        function ownSerial(fn) { const p = O.q.then(fn, fn); O.q = p.catch(() => {}); return p; }
        function ownTell() { O.subs.forEach(fn => { try { fn(); } catch (e) {} }); }
        function ownOnChange(fn) { O.subs.add(fn); return () => O.subs.delete(fn); }
        function ownReady() {
            const m = ownMode();
            if (!m) { const er = new Error('ready'); er.code = 'ready'; throw er; }
            if (!window.crypto || !crypto.subtle) { const er = new Error('crypto'); er.code = 'crypto'; throw er; }
            ownReset();
        }
        /* ---------- 📋 바구니 목록 (새것 먼저 · 쓰는 중인 칸은 이 기기에서 바로 빠져 보여요) ----------
           ks = 읽을 종류 (한 종류 · 여러 종류 · 없으면 모든 종류) · 결과 = 그 종류들의 남은 종이 */
        async function ownList(force, ks) {
            if (SHOP_TRY.own && SHOP_TRY.own[ks]) return SHOP_TRY.own[ks].slice();   // 🏪 써 볼 것 (js/desktry.js)
            ownReady(); ks = ownKs(ks);
            const fresh = k => O.kd[k] && O.kd[k].live && performance.now() - O.kd[k].at < OWN_FRESH;
            if (!force && ks.every(fresh)) return ownPick(ks);
            return ownSerial(async () => {
                await ownKindDirs(ks);
                await Promise.all(ks.map(async k => ownIdxApply(k, await ownIdxRead(k))));
                return ownPick(ks);
            });
        }
        function ownIdxApply(k, list) {                                          // 이 기기에서 쓰는 중인 칸 · 수량을 빼고 기억해요 (ownSetKind 가 얹어요)
            const pend = ownPendGet();
            ownSetKind(k, list);
            if (pend.some(p => !p.h) && O.replayed !== O.kw) { O.replayed = O.kw; setTimeout(ownReplay, 0); }   // 지난번에 다 못 지운 칸 이어서
            return O.kd[k].live;
        }
        /* ⚡ 목록 · 스티커첩 파일 번호를 기억해요 (계정 · 종류마다 · 도련 10-25) : 다음에 열 때 폴더 찾기 · 파일 찾기 없이 바로 읽어요
           다른 기기가 바꾼 것 · 지운 것은 구글 changes 로 (js/drive.js · 도련 11-17 · 예전 '뒤에서 한 번 더 찾아보기' 없앰) */
        const OWN_FILES_LS = 'malang_own_files4';                           // 4 : 종류마다 (11-05 · 예전 번호를 쓰지 않게)
        const ownFilesGet = k => { try { const o = (JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {})[O.kw]; return (o && o[k]) || null; } catch (e) { return null; } };
        function ownFilesSet(k, v) { try { const all = JSON.parse(localStorage.getItem(OWN_FILES_LS) || '{}') || {}; const o = all[O.kw] && typeof all[O.kw] === 'object' ? all[O.kw] : (all[O.kw] = {}); o[k] = v; localStorage.setItem(OWN_FILES_LS, JSON.stringify(all)); } catch (e) {} }
        const ownFilesNow = k => { const d = ownK(k), ids = M => M ? [...M].sort((a, b) => a[0] - b[0]).map(([n, x]) => [n, x.id]) : []; ownFilesSet(k, { i: d.f ? d.f.id : '', a: d.albF ? d.albF.id : '', L: ids(d.Lf), T: ids(d.Tf), A: ids(d.Af) }); };   // 📚 나눈 목록 파일 번호들
        /* ⚡ 바구니 열기 : 그 종류의 목록 파일 · 스티커첩 파일을 동시에 읽어요 · ks = 열 종류 (없으면 모든 종류 · 🍽 오늘 쓸 스티커처럼) */
        async function ownOpen(force, ks) {
            ownReady(); ks = ownKs(ks);
            const fresh = k => { const d = O.kd[k]; return d && d.live && d.alb && performance.now() - d.at < OWN_FRESH; };
            const kept = k => { const d = O.kd[k]; return d && d.live && d.alb; };   // 🗄️ force 'keep' = 서랍 열기 (도련 11-17 : 열 때마다 드라이브 요청 X) · 이 창에서 읽은 목록 · 스티커첩이 있으면 그대로 (시간 상관없이 · 📱 한 기기 기준 · 다른 기기 것은 돌아올 때 drvsync.js checkRemote → ownForgetDir 가 비워요) · 못 올린 쓰기는 alb = null 로 비워 다시 읽어요
            if (force === 'keep') { if (ks.every(kept)) return { list: ownPick(ks), album: ownAlbPick(ks) }; force = true; }
            if (!force && ks.every(fresh)) return { list: ownPick(ks), album: ownAlbPick(ks) };
            return ownSerial(async () => {
                await ownKindDirs(ks);
                await Promise.all(ks.map(ownOpenKind));
                return { list: ownPick(ks), album: ownAlbPick(ks) };
            });
        }
        async function ownOpenKind(k) {
            const d = ownK(k);
            const mem = ownMode() !== 'mem' ? ownFilesGet(k) : null;
            if (mem && Array.isArray(mem.L) && mem.L.length) {                     // ⚡ 기억한 번호로 바로 (둘 다 동시에)
                const hasA = Array.isArray(mem.A) && mem.A.length;
                const [list, alb] = await Promise.all([ownIdxRead(k, { L: mem.L, T: mem.T || [] }), ownAlbRead(k, hasA ? { A: mem.A } : null)]).catch(() => [null, null]);   // 🗑 휴지통 · 지워진 번호는 changes 로 이미 잊었어요 (js/drive.js ownForgetIds · 예전 살아 있나 묻기 · 뒤에서 폴더 다시 보기 ownFilesCheck 는 없앴어요 · 도련 11-17)
                if (list && d.f && (!hasA || d.albF)) {
                    d.alb = ownAlbumClean(alb, null); ownIdxApply(k, list); if (window.mineSoon) mineSoon();   /* 📦 불러온 📒 🤍 책도 실물로 (js/mine.js) */
                    return;
                }
            }
            let pi, pa;                                                          // 목록 · 스티커첩 파일을 한 번에 찾아요
            if (ownMode() !== 'mem') {
                const dir = await ownKindDir(k, false);
                if (!dir) { pi = pa = null; }
                else {
                    const fs = await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and (name contains '목록' or name contains '스티커첩')`, 'id,name,modifiedTime,size');   // 📚 나눈 목록 · 썸네일 · 스티커첩 = 한 번에
                    pi = ownPre(fs); pa = ownAlbPre(fs);
                }
            }
            const [list, alb] = await Promise.all([ownIdxRead(k, pi), ownAlbRead(k, pa)]);   // 동시에 읽어요
            d.alb = ownAlbumClean(alb, null); ownIdxApply(k, list); if (window.mineSoon) mineSoon();   /* 📦 불러온 📒 🤍 책도 실물로 (js/mine.js) */
            if (ownMode() !== 'mem') ownFilesNow(k);
        }
        const ownLeft = e => e.q0 ? e.q : e.n - e.u.length;
        const ownQtyLeft = id => { const e = (SHOP_TRY.own ? Object.values(SHOP_TRY.own).flat() : O.idx || []).find(x => x.id === id); return e ? (e.q0 ? e.q : ownLeft(e)) : 0; };

        window.ownList = ownList; window.ownLeft = ownLeft; window.ownQtyLeft = ownQtyLeft; window.ownOnChange = ownOnChange;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ownlist'] = true;
