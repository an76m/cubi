/* 말랑달콤 다이어리 - js/ownalb.js
   📒 스티커첩 · 🤍 이형지북 : 꽂기 · 옮기기 · 저장
   쓰는 부품 : ownlist · own · drvchunk · drvfile · ownpic · ownlock · ownuse */

        /* 🤍 이형지북 스티커 = 그림 파일을 따로 만들지 않아요 (도련 11-21 '스티커 하나 붙일 때마다 파일이 생겨요 · 비효율' · 그림은 원래 시트에 그대로 · 어디 있는지만 적어요)
             · 목록 한 줄 { id, n: 1, rel: 1, ref: { s: 원래 시트 id, c: 칸 } } (f 없음) · 이형지북 자리 = 스티커첩 it { s: 그 줄 id } (예전과 같아요)
             · 원래 시트 줄 m = [이형지북에 가 있는 칸] (u 에도 들어 있어요 = 바구니 · 정리 책상에선 빈 칸) · 그 칸 그림은 시트 파일에 그대로
             · 다이어리에 붙여 다 쓰면 그때 시트에서 그 칸 그림을 지워요 (ownRefSpend) · 시트는 m 이 남아 있으면 다 써도 목록에 남아요 (바구니엔 안 보여요) */
        const ownMoved = e => Array.isArray(e && e.m) ? e.m : [];
        const ownUsedOf = (s, e) => [...new Set(s.imgs.map((v, i) => v == null ? i : -1).filter(i => i >= 0).concat(ownMoved(e)))].sort((a, b) => a - b);   // 빈 칸 = 쓴 칸 + 이형지북에 가 있는 칸
        const ownMask = (s, e) => { const m = ownMoved(e); return m.length ? s.imgs.map((v, i) => m.includes(i) ? null : v) : s.imgs; };   // 보이는 그림 (이형지북에 가 있는 칸은 비워요)
        const ownEnd = e => e.u.length >= e.n && !ownMoved(e).length;            // 다 썼고 이형지북에 가 있는 칸도 없어요 = 종이째 사라져요
        const ownGoneErr = () => Object.assign(new Error('gone'), { code: 'gone' });
        async function ownEntSheet(e, list) {                                   // 줄 → 종이 (🤍 이형지북 스티커 = 원래 시트의 그 칸으로 만든 한 칸짜리)
            if (!e.ref) return ownFileRead(e.f);
            const src = list.find(x => x.id === e.ref.s); if (!src) throw ownGoneErr();
            const s = await ownFileRead(src.f), c = e.ref.c, img = s.imgs[c]; if (img == null) throw ownGoneErr();
            return Object.assign({ v: 1, id: e.id, k: e.k, from: e.from || s.from || 'basic', rel: 1, nm: s.nm || '', ts: s.ts ? 1 : 0, baked: !!s.baked, imgs: [img], wh: [(s.wh || [])[c] || [0, 0]], x: {} }, s.b ? { b: s.b } : {});
        }
        async function ownRefSpend(list, e, kills) {                            // 🤍 이형지북 스티커를 다 썼어요 (또는 버렸어요) → 원래 시트에서 그 칸을 진짜로 지워요
            const src = e.ref && list.find(x => x.id === e.ref.s); if (!src) return;
            const c = e.ref.c; src.m = ownMoved(src).filter(i => i !== c); if (!src.m.length) delete src.m;
            let s; try { s = await ownFileRead(src.f); } catch (er) { if (er && er.code === 'gone') return; throw er; }
            await ownGhostCell(s, c);
            src.u = ownUsedOf(s, src);
            if (ownEnd(src)) { list.splice(list.indexOf(src), 1); O.spent.add(src.id); kills.push(src.f); }
            else { const old = src.f; src.f = await ownFileNew(s); kills.push(old); }
        }

        /* ---------- 📒 스티커첩 (도련 10-25) : 바인더 = 종이째 포켓에 · 이형지 = 낱개로 떼어 모으기
           album = { bd : [{ id, k : 종류, lb : 라벨, pid : 바인더 디자인 상품 id, n : 시트 수, p : { 포켓 번호 : 종이 id } }],
                     rl : [{ id, k, lb, pid : 이형지북 디자인 상품 id, n : 쪽 수, it : [{ s : 종이 id(한 칸짜리), pg : 쪽, x, y : 0~1 자리, r : 기울기 }] }] (🤍 이형지북), g : { 종류 : 1 (처음 선물 받음) } }
           · 바인더 1권 = 상품 시트 수(장수) · 한 쪽 포켓 · 이형지북 1권 = 상품 쪽수 (한 쪽에 이형지북 상품 '포켓' 개) · 기본상품점 기본스티커처럼 몇 권이든 공짜로 더 받아요 (도련 10-25)
           · 정리한 종이는 바구니에서 빠져 보여요 · 다 쓴 종이는 저절로 빠져요 · 목록과 같은 파일(암호화)이라 다른 기기에서도 그대로 ---------- */
        const ownRelCap = r => window.abRelCap ? abRelCap(r) : 0;               // 이형지 한 쪽에 붙는 수 = 🧁 이형지북 상품 '포켓' (js/basket.js · 도련 11-02)
        function ownAlbumClean(a, list) {
            const alive = list ? new Set(list.filter(ownAlive).map(e => e.id)) : null;   // list 없으면 다 쓴 종이 거르기는 안 해요 (화면에서 걸러요)
            const ok = id => !alive || alive.has(id);
            const o = { bd: [], rl: [], g: {} };
            if (a && typeof a === 'object') {
                if (a.g && typeof a.g === 'object') Object.keys(a.g).forEach(k => { if (a.g[k]) o.g[k] = 1; });
                (Array.isArray(a.bd) ? a.bd : []).forEach(b => {
                    if (!b || !b.id) return;
                    const p = {}; Object.keys(b.p || {}).forEach(i => { if (ok(b.p[i])) p[i] = b.p[i]; });
                    o.bd.push({ id: String(b.id), k: String(b.k || 'seal'), lb: String(b.lb || '').slice(0, 12), pid: String(b.pid || '').slice(0, 60), n: Math.max(1, Math.min(400, +b.n || 1)), p });   // pid = 바인더 상품 id (색 = 서버 상품)
                });
                (Array.isArray(a.rl) ? a.rl : []).forEach(r => {
                    if (!r || !r.id) return;
                    const n = Math.max(1, Math.min(200, +r.n || 1));   // 📒 🤍 크기 = 받을 때 상품 값 (📒 바인더 = 장수 · 🤍 이형지북 = 쪽수)
                    o.rl.push({ id: String(r.id), k: String(r.k || 'seal'), lb: String(r.lb || '').slice(0, 12), pid: String(r.pid || '').slice(0, 60), n, it: (Array.isArray(r.it) ? r.it : []).filter(t => t && ok(t.s)).map(t => ({ s: t.s, pg: Math.max(0, Math.min(n - 1, Math.floor(+t.pg || 0))), x: Math.max(0, Math.min(1, +t.x || 0)), y: Math.max(0, Math.min(1, +t.y || 0)), r: +t.r || 0, ...(+t.w > 0 && +t.h > 0 ? { w: Math.round(+t.w), h: Math.round(+t.h) } : {}) })) });   // w · h = 스티커 진짜 크기 (다이어리에 붙였을 때 · 도련 10-29)
                });
            }
            return o;
        }
        /* ⚡ 마지막으로 읽은 목록 · 스티커첩 (드라이브를 기다리지 않고 바로 그려요 · 그 뒤 새로 읽어 바뀐 게 있으면 다시 그려요 · 도련 10-25)
           ks = 볼 종류 (없으면 모든 종류) · 그 종류를 아직 안 읽었으면 null */
        function ownPeek(ks) {
            if (!ownMode() || O.kw !== ownWho()) return null;
            ks = ownKs(ks);
            if (!ks.every(k => O.kd[k] && O.kd[k].live && O.kd[k].alb)) return null;
            return { list: ownPick(ks), album: ownAlbPick(ks) };
        }
        /* 📒 스티커첩은 종류마다 작은 파일 하나 (그 종류 폴더 / 스티커첩.json · 암호화) : 바인더에 꽂을 때 목록 파일을 건드리지 않아서 빨라요 (도련 10-25) */
        async function ownAlbRead(k, pre) {                                      // pre : 이미 찾은 스티커첩 파일들 { A: [[번호, id]] } (ownOpenKind · null = 없음)
            if (ownMode() === 'mem') return O.mem.alb[k] ? JSON.parse(JSON.stringify(O.mem.alb[k])) : null;
            if (OWN_HELD.alb.has(k)) return JSON.parse(JSON.stringify(OWN_HELD.alb.get(k)));   // ⏸ 아직 안 쓴 것이 진짜 (모아 두는 중)
            const d = ownK(k);
            const find = async () => { const dir = await ownKindDir(k, false); return dir ? ownAlbPre(await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}' and name contains '스티커첩'`, 'id,name,modifiedTime')) : null; };
            let P = pre;
            if (P === undefined) { const m = ownFilesGet(k); P = m && Array.isArray(m.A) && m.A.length ? { A: m.A } : await find(); }   // ⚡ 아는 번호면 바로 (지워진 번호는 changes 로 이미 잊었어요)
            const known = P => { d.Af = new Map((P ? P.A : []).map(([n, id]) => [n, { id, b: '' }])); };   // 되살려 쓸 때도 그 파일에 (같은 이름 파일이 둘 생기지 않게)
            d.acn = new Map(); d.albF = null; known(P);
            if (!P) return null;
            const one = async ([n, id]) => { const t = await readFileText(id); if (!t.trim()) throw Object.assign(new Error('empty'), { code: 'corrupt' }); const o = await ownUnlock(t), b = JSON.stringify(o); return { n, id, o, b, r: chunkRatio(chunkBytes(b), t.length) }; };   // r = 📏 줄어드는 비율 (js/drvchunk.js chunkRatio)
            let R;
            try { R = await Promise.all(P.A.map(one)); } catch (e) {
                if (e && e.code === 'gone') { P = await find(); known(P); if (!P) return null; try { R = await Promise.all(P.A.map(one)); } catch (e2) { if (e2 && e2.code === 'gone') return null; throw e2; } }
                else throw e;
            }
            const all = { bd: [], rl: [], g: {} };
            R.forEach(x => {
                d.Af.set(x.n, { id: x.id, b: x.b, r: x.r });
                const a = x.o && x.o.album && typeof x.o.album === 'object' ? x.o.album : {};
                (Array.isArray(a.bd) ? a.bd : []).forEach(b => { if (b && b.id && !d.acn.has(b.id)) { d.acn.set(b.id, x.n); all.bd.push(b); } });
                (Array.isArray(a.rl) ? a.rl : []).forEach(r => { if (r && r.id && !d.acn.has(r.id)) { d.acn.set(r.id, x.n); all.rl.push(r); } });
                if (a.g && typeof a.g === 'object') Object.assign(all.g, a.g);
            });
            d.albF = { id: R[0].id };
            return ownAlbPart(all, k);
        }
        async function ownAlbWrite(k, a) {
            if (ownHeldNow()) { OWN_HELD.alb.set(k, JSON.parse(JSON.stringify(ownAlbPart(a, k)))); ownHeldLater(); return; }
            return ownAlbPut(k, a);
        }
        async function ownAlbPut(k, a) {
            a = ownAlbPart(a, k);                                                 // 그 종류 것만 (다른 종류 바인더가 섞이지 않게)
            if (ownMode() === 'mem') { O.mem.alb[k] = JSON.parse(JSON.stringify(a)); return; }
            const d = ownK(k), dir = await ownKindDir(k, true), cn = d.acn || (d.acn = new Map()), Af = d.Af || (d.Af = new Map());
            const books = [...(a.bd || []).map(x => ['bd', x]), ...(a.rl || []).map(x => ['rl', x])];
            const part = rs => { const p = { bd: [], rl: [] }; (rs || []).forEach(([t, x]) => p[t].push(x)); return p; };
            const objOf = (n, p) => ({ v: 2, k, n, album: Object.assign({ bd: p.bd, rl: p.rl }, n === 1 ? { g: a.g || {} } : {}) });
            const lock = async (n, obj) => { const b = JSON.stringify(obj), cur = Af.get(n); if (cur && cur.b === b) return null; return { b, raw: chunkBytes(b), up: await ownLock(obj) }; };   // 바뀐 파일만 잠가 봐요
            const { by: P, sealed } = await chunkFit(over => chunkPlace(books, ([, x]) => x.id, cn, [...Af.keys()], ([, x]) => chunkBytes(JSON.stringify(x)), chunkLim(Af, over)), (n, rs) => lock(n, objOf(n, part(rs))), cn);   // 📚 나눠 담기 공통 (js/drive.js · 📏 비율 · 빗나가면 다시)
            const by = new Map([...P].map(([n, rs]) => [n, part(rs)]));
            for (const n of [...new Set([1, ...by.keys(), ...Af.keys()])].sort((p, q) => p - q)) {
                const pp = by.get(n) || { bd: [], rl: [] }, cur = Af.get(n), name = ownAlbName(n);
                if (n > 1 && !pp.bd.length && !pp.rl.length) { if (cur) { try { await driveKill(cur.id); } catch (e) { console.warn('📒 빈 스티커첩 파일 지우기', name, e); } Af.delete(n); } continue; }   // 다 빠진 뒤쪽 파일
                const x = P.has(n) ? sealed.get(n) : await lock(n, objOf(n, pp)); if (!x) continue;
                const b = x.b, body = x.up; let saved;
                try { saved = await driveUpsert(dir, name, cur && cur.id, body); }
                catch (e) { if (!(e && e.code === 'gone')) throw e; saved = await driveUpsert(dir, name, null, body); }
                Af.set(n, { id: saved.id, b, r: chunkRatio(chunkBytes(b), body.length) });
            }
            d.albF = Af.get(1) ? { id: Af.get(1).id } : null; ownFilesNow(k);
        }
        /* 스티커첩 (ks = 종류 · 없으면 모든 종류 · 📒 🤍 책상에 놓는 스티커첩은 모든 종류) */
        async function ownAlbumGet(force, ks) {
            ownReady(); ks = ownKs(ks);
            if (!force && ks.every(k => O.kd[k] && O.kd[k].alb)) return ownAlbPick(ks);
            return ownSerial(async () => {
                await ownKindDirs(ks.filter(k => force || !(O.kd[k] && O.kd[k].alb)));
                await Promise.all(ks.map(async k => { if (force || !(O.kd[k] && O.kd[k].alb)) ownK(k).alb = ownAlbumClean(await ownAlbRead(k), null); }));
                ownMerge();
                return ownAlbPick(ks);
            });
        }
        /* 스티커첩 고치기 : fn(album) 이 album 을 고쳐요 (차례대로 · 드라이브의 지금 모습 위에 · 바뀐 종류의 스티커첩 파일만)
           ks = 고칠 종류 (없으면 이 기기에서 연 종류들) · fn 이 다른 종류 바인더를 더하면 그 종류 파일도 읽어서 합쳐 써요 */
        async function ownAlbum(fn, ks) {
            ownReady();
            if (ks == null) { const open = OWN_KS.filter(k => O.kd[k] && O.kd[k].alb); ks = open.length ? open : OWN_KS; }
            ks = ownKs(ks);
            return ownSerial(async () => {
                const parts = await Promise.all(ks.map(async k => ownAlbumClean(await ownAlbRead(k), null)));
                const a = ownAlbJoin(parts), before = new Map(ks.map((k, i) => [k, JSON.stringify(ownAlbPart(parts[i], k))]));
                const r = await fn(a, O.idx || []);
                const c = ownAlbumClean(a, null);
                const touched = [...new Set(ks.concat(c.bd.map(b => b.k), c.rl.map(x => x.k), Object.keys(c.g)))].filter(k => OWN_KIND[k]);
                for (const k of touched) {
                    let part = ownAlbPart(c, k);
                    if (!before.has(k)) {                                         // 안 읽은 종류 = 그 종류 스티커첩에 더해요 (덮어써서 잃지 않게)
                        const cur = ownAlbumClean(await ownAlbRead(k), null), ids = new Set(cur.bd.map(b => b.id).concat(cur.rl.map(x => x.id)));
                        part = { bd: cur.bd.concat(part.bd.filter(b => !ids.has(b.id))), rl: cur.rl.concat(part.rl.filter(x => !ids.has(x.id))), g: Object.assign({}, cur.g, part.g) };
                    } else if (JSON.stringify(part) === before.get(k)) { ownK(k).alb = part; continue; }   // 그대로면 쓰지 않아요
                    await ownAlbWrite(k, part);
                    ownK(k).alb = part;
                }
                ownMerge();
                ownTell();
                return r;
            });
        }
        /* 🤍 이형지북으로 옮기기 (도련 11-21 · 파일 없이) : 시트의 그 칸 = 이형지북 스티커 한 줄 { ref: { s: 시트, c: 칸 } } · 시트 줄 m 에 그 칸 · 그림은 시트 파일에 그대로
             · 드라이브 = 목록 · 스티커첩 글자만 (종이 파일을 새로 만들거나 바꿔 쓰지 않아요) · 옮기는 건 쓴 게 아니에요 (다이어리에 붙일 때 사라져요)
             · 이미 이형지북 스티커인 줄을 또 옮기면 = 같은 칸을 가리키는 새 줄 (옛 줄은 빼요) */
        function ownRelMake(list, e, c, sh) {                                   // → 새 줄 (못 옮기면 null) · sh = 그 시트 종이 (한 번 읽은 것)
            const src = e.ref ? list.find(x => x.id === e.ref.s) : e, cc = e.ref ? e.ref.c : c;
            if (!src || !sh || sh.imgs[cc] == null) return null;
            if (!e.ref && (e.u.includes(cc) || ownPendGet().some(p => p.s === e.id && p.k === cc))) return null;   // 쓴 칸 · 이미 이형지북에 · 완료 전에 쓴 칸
            const ne = Object.assign({ id: ownRid(), f: '', k: src.k, n: 1, u: [], at: Date.now(), from: src.from || sh.from || 'basic', rel: 1, nm: sh.nm || '', ref: { s: src.id, c: cc } }, src.b ? { b: src.b } : {}, sh.ts ? { ts: 1 } : {});
            if (e.ref) list.splice(list.indexOf(e), 1);
            else { src.m = ownMoved(src).concat([cc]); src.u = ownUsedOf(sh, src); }
            list.push(ne);
            return ne;
        }
        /* 🤍 이형지북으로 여러 장 한 번에 (도련 10-25 · 붙일 때마다 저장하지 않고 모아서) : ops = [{ s : 종이, k : 칸, rl : 이형지북, pos : { x, y, r, pg } }]
           → 종류마다 목록 · 스티커첩 한 번씩만 써요 (종이 파일은 안 건드려요 · 읽기만) · 결과 = 칸마다 새 줄 id ('' = 이미 썼거나 자리가 없어요) */
        async function ownRelBatch(ops) {
            ownReady();
            return ownSerial(async () => {
                const out = ops.map(() => ''), { lists, a } = await ownRelRead(ops.map(o => o.s)); if (!a) return out;
                const changedK = new Set(), sheets = new Map();
                for (let i = 0; i < ops.length; i++) {
                    const op = ops[i], { k, e } = ownRelFind(lists, op.s);
                    if (!e || !ownAlive(e) || e.q0) continue;
                    const list = lists.get(k), rel = a.rl.find(r => r.id === op.rl); if (!rel) continue;
                    const pg = Math.max(0, Math.min(rel.n - 1, Math.floor(+op.pos.pg || 0)));
                    if (rel.it.filter(t => t.pg === pg).length >= ownRelCap(rel)) continue;
                    const sid = e.ref ? e.ref.s : e.id, src = list.find(x => x.id === sid); if (!src) continue;
                    if (!sheets.has(sid)) { try { sheets.set(sid, await ownFileRead(src.f)); } catch (er) { if (er && er.code === 'gone') { sheets.set(sid, null); continue; } throw er; } }
                    const sh = sheets.get(sid), c = e.ref ? e.ref.c : op.k;
                    const ne = ownRelMake(list, e, op.k, sh); if (!ne) continue;
                    ne.th = await ownThumb([sh.imgs[c]], 96);
                    if (e.ref) rel.it = rel.it.filter(t => t.s !== e.id);                 // 다른 자리로 옮겼어요
                    rel.it.push(Object.assign({ s: ne.id, pg, x: Math.max(0, Math.min(1, +op.pos.x || 0)), y: Math.max(0, Math.min(1, +op.pos.y || 0)), r: +op.pos.r || 0 }, +op.pos.w > 0 && +op.pos.h > 0 ? { w: Math.round(+op.pos.w), h: Math.round(+op.pos.h) } : {}));
                    if (!e.ref && src.th && !src.us) src.th = await ownThumb(ownMask(sh, src), 0, sh.gh);   // 바구니 미리보기도 그 칸이 비게
                    out[i] = ne.id; changedK.add(k);
                }
                await ownRelWrite(lists, a, changedK);
                return out;
            });
        }
        async function ownRelRead(ids) {                                        // 🤍 그 줄들의 종류 목록 · 스티커첩 (동시에 읽어요 · ownRelBatch · ownRelBack 같이)
            const ks = [];
            for (const id of ids) { const k = await ownFindKind(id); if (k && !ks.includes(k)) ks.push(k); }
            const got = await Promise.all(ks.map(k => Promise.all([ownIdxRead(k), ownAlbRead(k)])));
            const lists = new Map(ks.map((k, i) => [k, got[i][0]]));
            return { lists, a: ks.length ? ownAlbumClean(ownAlbJoin(got.map(g => g[1])), [].concat(...got.map(g => g[0]))) : null };
        }
        const ownRelFind = (lists, id) => { for (const [k, L] of lists) { const e = L.find(x => x.id === id); if (e) return { k, e }; } return { k: '', e: null }; };
        async function ownRelWrite(lists, a, changedK) {                        // 🤍 바뀐 종류만 목록 → 스티커첩 (ownRelBatch · ownRelBack 같이)
            if (!changedK.size) return;
            for (const k of changedK) await ownIdxWrite(k, lists.get(k));
            changedK.forEach(k => ownSetKind(k, lists.get(k)));
            const c = ownAlbumClean(a, [].concat(...[...lists.values()]));
            try { for (const k of changedK) { await ownAlbWrite(k, c); ownK(k).alb = ownAlbPart(c, k); } ownMerge(); }
            catch (er) { changedK.forEach(k => { ownK(k).alb = null; }); ownMerge(); ownTell(); throw er; }
            ownTell();
        }
        /* ↩ 이형지북 스티커를 원래 시트 제자리로 (도련 11-23 · 현실처럼 핀셋으로 떼어 매트의 그 종이에 다시) : 이형지북 줄을 빼고 · 시트 줄 m 에서 그 칸을 빼요
             · 그림은 처음부터 시트 파일에 그대로 있었어요 → 종이 파일은 안 건드려요 (목록 · 스티커첩 글자만) · 결과 = 줄마다 true (못 돌려놓았으면 false) */
        async function ownRelBack(ids) {
            ownReady();
            return ownSerial(async () => {
                const out = ids.map(() => false), { lists, a } = await ownRelRead(ids); if (!a) return out;
                const changedK = new Set(), sheets = new Map();
                for (let i = 0; i < ids.length; i++) {
                    const { k, e } = ownRelFind(lists, ids[i]); if (!e || !e.ref || e.bin) continue;
                    const list = lists.get(k), src = list.find(x => x.id === e.ref.s), c = e.ref.c; if (!src || src.bin || !ownMoved(src).includes(c)) continue;
                    if (!sheets.has(src.id)) { try { sheets.set(src.id, await ownFileRead(src.f)); } catch (er) { if (er && er.code === 'gone') { sheets.set(src.id, null); continue; } throw er; } }
                    const sh = sheets.get(src.id); if (!sh || sh.imgs[c] == null) continue;
                    list.splice(list.indexOf(e), 1);
                    a.rl.forEach(r => { r.it = r.it.filter(t => t.s !== e.id); });
                    src.m = ownMoved(src).filter(x => x !== c); if (!src.m.length) delete src.m;
                    src.u = ownUsedOf(sh, src); O.spent.delete(src.id);                 // 다 옮겨 바구니에 안 보이던 시트도 다시 보여요
                    if (src.th && !src.us) src.th = await ownThumb(ownMask(sh, src), 0, sh.gh);   // 바구니 미리보기도 그 칸이 다시 차게
                    out[i] = true; changedK.add(k);
                }
                await ownRelWrite(lists, a, changedK);
                return out;
            });
        }
        async function ownLineGet(id) {                                         // 목록 한 줄 (바구니에 안 보이는 줄도 · 사본)
            ownReady();
            return ownSerial(async () => { const k = await ownFindKind(id); if (!k) return null; const e = (await ownIdxRead(k)).find(x => x.id === id); return e ? ownPendFix(JSON.parse(JSON.stringify(e))) : null; });
        }
        /* 종이의 그림들 (정리 책상에서 낱개로 보여 주기 · 쓰는 중인 칸은 비어요) */
        async function ownSheetImgs(id, moved) { const r = await ownSheet(id, moved); return r ? { imgs: r.s.imgs.slice(), baked: !!r.s.baked, L: r.s.L || null, sb: (r.s.x && r.s.x.sb) || '', gh: (r.s.gh || []).slice(), wh: r.s.wh || null } : null; }   // 👻 gh · wh = 뗀 자리 모양 · 크기 (떼는 종이 own · 11-23)   // 🗂️ sb = 내가 꾸민 시트 바탕 (js/sheetmaker.js)

        window.ownAlbum = ownAlbum; window.ownAlbumGet = ownAlbumGet; window.ownPeek = ownPeek;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ownalb'] = true;
