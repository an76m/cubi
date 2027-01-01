/* 말랑달콤 다이어리 - js/deskown.js
   📦 내 소품 목록 : 읽기 · 저장 · 되살리기 · 사진 넣은 소품
   쓰는 부품 : coll · deskitem · deskgift · drvfile · drvname · mine · desk */

        /* 📦 내 소품 목록 */
        /* 💾 저장은 둘로 나눠요 (도련 11-06) : 🔐 소품 / 목록N.json 'diary_desk_own' = 가진 소품 전부 (이게 '가진 것') · 📍 배치.json 'diary_desk_pos' = 책상 위에 놓인 것의 자리만 { u: { x, y, lz, fl, lp, lb, on } }
           · 화면 · 코드는 예전처럼 DK.items 하나 (at : 'desk' = 배치에 있음 · 'box' = 없음) · 목록에 없는 자리는 버려요 (목록이 진짜) · 보관함에서 꺼내면 그 소품 처음 자리라 보관함 자리는 안 남겨요 */
        const DK_OWN_KEY = 'diary_desk_own', DK_OWN_LOCAL = 'malang_desk_own', DK_POS_KEY = 'diary_desk_pos', DK_POS_LOCAL = 'malang_desk_pos';
        const DK_SPOT = ['x', 'y', 'lz', 'fl', 'lp', 'lb', 'on', 'kr', 'kx', 'ky'];                  // 자리 · 놓인 모습 (배치.json) · 나머지(u · id · c · g · p · cs · tag)는 목록
        function dkJoin(own, pos) {                                                // 목록 + 자리 → 한 줄
            if (!Array.isArray(own)) return null;
            pos = pos && typeof pos === 'object' && !Array.isArray(pos) ? pos : {};
            const spot = p => { const b = {}; if (p && typeof p === 'object') DK_SPOT.forEach(k => { if (k in p) b[k] = p[k]; }); return b; };   // 자리만 (무엇인지는 목록이 진짜 · 예전 백업 자리가 목록을 덮지 않게)
            return own.map(o => { const p = o && typeof o.u === 'string' && pos[o.u]; return o ? Object.assign({}, o, spot(p), { at: p ? 'desk' : 'box' }) : o; });
        }
        function dkSplit(L) {                                                      // 한 줄 → 목록 · 자리
            const own = [], pos = {};
            (L || []).forEach(o => {
                if (!o || typeof o.u !== 'string') return;
                const a = {}, b = {};
                Object.keys(o).forEach(k => { if (k === 'at' || k === 'start') return; if (k === 'g') { if (o.g) a.start = 1; return; } (DK_SPOT.includes(k) ? b : a)[k] = o[k]; });   // 🎁 처음받기 = 그 줄에 start: 1 (도련 11-09 · 앱 안에서는 g)
                a.from = a.from || 'basic';                                       // 🏷️ 분류 = 무료상품 (도련 11-09 · basic · gift · mine · share · paid)
                own.push(a); if (o.at !== 'box') { const w = Object.assign({}, a, b); delete w.u; delete w.from; delete w.start; pos[o.u] = w; }   // 📍 자리에 '무엇인지'(id · c · g · p · cs · tag)도 같이 = 앱을 켤 때 배치.json 만으로 책상을 그려요 (도련 11-07 · 목록은 보관함을 열 때)
            });
            return { own, pos };
        }
        const dkItemsGet = () => typeof prefGet === 'function' ? dkJoin(prefGet(DK_OWN_KEY, DK_OWN_LOCAL), prefGet(DK_POS_KEY, DK_POS_LOCAL)) : null;
        function dkItemsPut(L, mem) { if (typeof prefSet !== 'function') return; const { own, pos } = dkSplit(L); if (!DK.partial) { if (mem && drive.ready && !drive.guest) store.putLoaded(DK_OWN_KEY, JSON.stringify(own)); else prefSet(DK_OWN_KEY, DK_OWN_LOCAL, own); } prefSet(DK_POS_KEY, DK_POS_LOCAL, pos); }   // 💤 mem = 처음 선물 그대로 (목록 파일은 바뀔 때 처음 · 도련 11-07)   // 💤 목록을 아직 안 읽었으면 자리만 (가진 것은 그대로 · 도련 11-07)   // 바뀐 쪽 파일만 올라가요 (store 가 같은 값이면 안 올려요)
        dkBuild();
        if (window.prodHook) prodHook(() => { dkBuild(); if (document.getElementById('deskStage') && !DK.edit && !DK.drag) { deskItemsRender(); deskBoxRender(); } });   // 📦 내 실물이 바뀌면 소품 다시 (js/mine.js)
        window.deskOwnIds = () => deskReal().items.map(o => o.id);                     // 📦 가진 소품 (실물이 없는 것 만들기 · js/mine.js)
        const dkStarter = () => DESK_ITEMS.filter(d => !d.nost).map(d => Object.assign({ u: d.id, id: d.id, at: 'desk', x: d.x, y: d.y }, d.fl && dkFlipOk(d) ? { fl: 1 } : {}));   // ↔ 처음엔 돌린 모습 (상품 '소품.fl' · 상품공방)   // 🎁 기본 세트 선물
        /* 💤 소품 목록 = 보관함 · 꾸미기 · 받기 · 버리기 때 (도련 11-07 · 만 개여도 앱을 켤 때 안 읽어요 · js/drvchunk.js keyFileLoad)
             DK.partial = 아직 안 읽음 : 책상 위 것만 (배치.json 의 무엇 + 자리) · 가진 것 목록은 안 써요 */
        const dkLazy = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && typeof keyFileOn === 'function' && !keyFileOn('dkown');
        let dkOwnP = null, dkOwnGen = -1;
        function dkOwnReady() {
            if (shopTryOn()) return Promise.resolve(true);                        // 🏪 빈 책상 = 이미 다 있어요 (내 목록은 닫은 뒤에)
            if (!dkLazy()) { if (DK.partial) { DK.partial = false; dkLoad(); } return Promise.resolve(true); }
            if (dkOwnP && dkOwnGen === drive.gen) return dkOwnP;
            const gen = dkOwnGen = drive.gen;
            dkOwnP = keyFileLoad('dkown').then(async ok => {
                while (giftBusy || shopTryOn()) await waitMs(120);      // 🎁 선물 · 되살리기를 정하는 중이면 끝난 뒤에
                if (gen !== drive.gen || !ok) return false;
                const ed = DK.edit && DK.back ? { items: DK.items, back: JSON.parse(DK.back.items) } : null;   // 🛠 꾸미는 중에 목록이 왔어요 (도련 11-08 : 꾸미기는 목록 없이 먼저 열려요)
                if (DK.edit && !ed) return true;
                const was = DK.seen; DK.partial = false;
                const own = prefGet(DK_OWN_KEY, DK_OWN_LOCAL), pos = prefGet(DK_POS_KEY, DK_POS_LOCAL);   // 💤 안 읽은 동안 책상 위에서 바뀐 것(사진 넣기 · 파일 번호)은 배치.json 이 새것 → 목록에도
                if (Array.isArray(own) && pos && typeof pos === 'object') {
                    let ch = false;
                    const L = own.map(o => { const p = o && pos[o.u]; if (!p || typeof p.id !== 'string') return o; const n = Object.assign({ u: o.u }, o.from ? { from: o.from } : {}, o.start ? { start: 1 } : {}); /* 🎁 처음받기 표시도 (도련 11-09) */ Object.keys(p).forEach(k => { if (!DK_SPOT.includes(k)) n[k] = p[k]; }); /* 🎁 받은 곳(from)은 목록에만 (그대로) */ if (JSON.stringify(n) !== JSON.stringify(o)) ch = true; return n; });
                    if (ch) prefSet(DK_OWN_KEY, DK_OWN_LOCAL, L);
                }
                dkLoad();                                                         // 목록 + 지금 자리 (배치.json) → 가진 것 전부
                if (ed) {                                                         // 🛠 = 가진 것 전부(취소하면 이대로) + 기다리는 동안 꾸민 것 (옮긴 자리 · 보관함에 넣은 것)
                    DK.back.items = JSON.stringify(DK.items);
                    const E = new Map(ed.items.map(x => [x.u, x])), B = new Set(ed.back.map(x => x.u)), F = DK.items;
                    DK.items = F.filter(x => E.has(x.u) || !B.has(x.u)).map(x => E.get(x.u) || x).concat(ed.items.filter(x => !F.some(y => y.u === x.u)));
                    deskItemsRender(); deskModeRender(); if (DK.sel && !DK.sel.isConnected) deskSelect(null); deskEditPaint();
                } else if (DK.seen !== was) { deskItemsRender(); deskModeRender(); }
                if (window.dsAfterLoad) dsAfterLoad();                            // 🧱 🪵 벽지 · 책상판도 같은 파일 (js/deskskin.js)
                if (DK.fresh || DK.posLost) giftEnsure();                         // 🛟 목록 파일이 없어졌어요 → 되살리기
                else { DK.items.forEach(o => { if (o.at !== 'desk') dkArtLoad(o); }); dkFilesFill(); }
                if (window.mineSoon) mineSoon();                                  // 📦 보관함 것도 실물로
                return true;
            });
            dkOwnP.catch(e => { console.warn('🪑 소품 목록', e); if (dkOwnGen === gen) dkOwnP = null; });
            return dkOwnP;
        }
        window.deskOwnReady = dkOwnReady;
        function dkLoad() {
            if (typeof drive !== 'undefined' && drive.ready && !drive.guest && drive.newbie && drive.lazyOn && !drive.lazyOn.has('dkown')) { drive.lazyOn.add('dkown'); (drive.keyNone = drive.keyNone || new Set()).add('dkown'); }   // 🆕 처음 온 다꾸러 = 목록 파일이 없는 걸 알아요
            let v = dkItemsGet();
            DK.partial = !Array.isArray(v) && dkLazy();
            if (DK.partial) {                                                     // 💤 배치.json 만으로 책상 위 것 (자리에 무엇인지 id 가 같이 있어요)
                const pos = prefGet(DK_POS_KEY, DK_POS_LOCAL);
                const P = pos && typeof pos === 'object' && !Array.isArray(pos) ? Object.entries(pos) : [];
                v = P.filter(([u, p]) => p && typeof p.id === 'string').map(([u, p]) => Object.assign({}, p, { u, at: 'desk' }));
                const bags = prefGet('diary_desk_bags', '');
                if (!pos || (Array.isArray(bags) && bags.some(g => g && Array.isArray(g.it) && g.it.some(x => x && x.k === 'desk')))) setTimeout(() => dkOwnReady().catch(() => {}), 0);   // 자리가 없거나 · 🛍️ 책상 위 봉투가 있으면 (꺼낼 소품) = 바로 목록을 읽어요
            }
            const seenU = new Set();
            if (Array.isArray(v)) v.forEach(dkMadeCat);
            const L = Array.isArray(v) ? v.filter(o => o && typeof o.u === 'string' && dkCat(o.id) && !seenU.has(o.u) && seenU.add(o.u)).map(o => Object.assign({ u: o.u, id: o.id, at: o.at === 'box' ? 'box' : 'desk', x: +o.x || 0, y: +o.y || 0 }, typeof o.c === 'string' ? { c: o.c } : {}, isGift(o) ? { g: 1 } : {}, o.from && o.from !== 'basic' ? { from: o.from } : {}, o.p ? { p: 1 } : {}, o.mk && typeof o.mk === 'object' ? { mk: o.mk } : {}, o.cs && typeof o.cs === 'object' ? { cs: o.cs } : {}, o.lz ? { lz: +o.lz || 0 } : {}, o.fl ? { fl: 1 } : {}, o.tag && typeof o.tag === 'object' ? { tag: o.tag } : {}, Array.isArray(o.app) ? { app: o.app } : {}, Array.isArray(o.lp) ? { lp: o.lp } : {}, Array.isArray(o.lb) ? { lb: o.lb } : {}, typeof o.kr === 'string' && o.kr ? Object.assign({ kr: o.kr }, isFinite(o.kx) ? { kx: +o.kx } : {}, isFinite(o.ky) ? { ky: +o.ky } : {}) : {}, o.on && typeof o.on === 'object' && typeof o.on.r === 'string' ? { on: { r: o.on.r, t: +o.on.t || 0 } } : {})) : dkStarter();   // + 🗂 레이어(lz) · 🏷 이름표(tag) (10-30 : 빠져서 다시 읽으면 사라졌어요) · 💡 전구줄 핀(lp) · 네모(lb) · 📷 집힌 줄(on)
            DK.posLost = !DK.partial && Array.isArray(v) && typeof prefGet === 'function' && prefGet(DK_POS_KEY, DK_POS_LOCAL) == null;   // 📍 목록은 있는데 배치.json(자리)이 없어요 → 백업 자리로 (giftEnsure)
            DK.fresh = !DK.partial && !Array.isArray(v);                          // 아직 목록이 없어요 → 🎁 기본세트 (드라이브를 읽은 뒤 giftEnsure)
            DK.items = L; DK.seen = JSON.stringify(L);
        }
        /* 🗂 종류 폴더 파일 (js/coll.js) */
        const dkDirs = () => [...new Set(Object.values(DESK_KINDS).map(d => d.n).concat(DESK_ITEMS.map(d => dkKindName(d.kind)).filter(Boolean)))];   // 🗂 종류 이름들 (js/deskdef.js · 새 종류 = 종류 이름 그대로 · 도련 11-06)
        window.dkDirs = dkDirs;
        const dkKN = k => (DESK_ITEMS.find(d => d.kind === k && d.kn) || {}).kn || dkKindName(k);         // 소품함에 보일 종류 이름 (폴더는 '소품바구니' · 🧺 스티커 바구니와 헷갈리지 않게 · 도련 10-28)
        const dkColl = id => { const c = dkCat(id); if (!(typeof collOf === 'function' && c)) return null; const C = collOf(dirPath(DIRS.desk), fnInfo(DIRS.desk, id) + '-'); C.noIdx = true; return C; };   // 🪑 소품 폴더 하나 (종류가 섞여요 · 원본 파일만 · 가진 것 = 소품 / 목록N · 도련 11-07)
        const dkAdding = new Set();                                                // 파일을 만드는 중인 소품 u (두 번 만들지 않게)
        /* 🔐 받은 것 파일 내용은 스티커처럼 계정마다 다른 열쇠로 암호화 (도련 10-27 · 복사해도 하나 · 남의 것은 못 열어요 · js/own.js)
              파일 안에 고유 번호 u · 목록(소품 / 목록N · 암호화)에 있는 u 만 내 것 · 같은 u 는 하나만 */
        const dkSeal = async o => ({ s: await ownLock(o) });
        const dkRealOf = async id => Object.assign({ got: Date.now() }, (window.mineSnap && await mineSnap('책상소품', id).catch(() => null)) || {});   // 📦 받은 시각 + 실물 (속성 · 그림 · js/mine.js · 도련 11-16)
        const dkGot = c => { if (c && window.mineGot) mineGot('책상소품', c); };
        const dkUnseal = async it => it && typeof it.s === 'string' ? ownUnlock(it.s) : null;
        async function dkFileAdd(o, from) {
            const C = dkColl(o.id); if (!C || o.c || dkAdding.has(o.u)) return;
            dkAdding.add(o.u);
            try { o.c = await collAdd(C, await dkSeal(Object.assign({ u: o.u, id: o.id, from }, await dkRealOf(o.id))), '', { id: o.id }); dkGot(o.c); const cur = DK.items.find(x => x.u === o.u); if (cur) cur.c = o.c; }   // 그사이 목록을 다시 읽었어도 그 소품에
            catch (e) { console.warn('소품 파일', e); }
            finally { dkAdding.delete(o.u); }
        }
        function dkFileDel(o) { if (!o.c) return; const C = dkColl(o.id); if (C && o.c) collRemove(C, o.c).catch(e => console.warn('소품 파일', e)); }

        /* 🛟 되살리기 (도련 10-27 · 스티커 ownRescue 와 같게) : 배치.json 이 없어지거나 깨지면
             가진 것 = 소품 · 문구 폴더의 받은 것 파일(🔐 열리는 것만 · 같은 u 는 하나) + 처음 선물 (giftRead) · 자리는 없어요 (보관함으로)
             → 지금 가진 것만 살아나요 (버린 것은 파일이 없어서 안 살아나요)
             처음 온 사람(diary_gifted 없음)은 폴더를 뒤지지 않고 바로 선물
             🛟 백업 파일(_백업.json · 목록_백업.json)은 없앴어요 (도련 11-17 : 깨짐 = 올릴 때 구글 지문 md5 로 확인 · js/drvsave.js driveUpsert) */
        window.deskGiftRead = () => giftRead();                                  // 🎁 처음 선물 (되살리기 · js/deskskin.js · bgown.js)
        async function dkScan() {                                                   // 종류 폴더의 내 파일들 → { desk: [{u, id, c, p, mt}], gd: [...] }
            const out = { desk: [], gd: [] }, kinds = [['desk', DIRS.desk], ['gd', DIRS.gd]];   // 🪑 ✏️ 폴더 하나씩 (도련 11-07 · 소품 폴더의 벽지 · 책상판은 dkRebuild 가 걸러요)
            for (const [t, n] of kinds) {
                const dir = await getFolder(dirPath(n), false); if (!dir) continue;
                const fs = await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,modifiedTime');
                for (const f of fs) {
                    if (!ofIs(n, f.name)) continue;             // 목록 파일은 빼요
                    let w, it; try { w = JSON.parse(await readFileText(f.id)); it = await dkUnseal(w && w.item); } catch (e) { continue; }   // 🔐 남의 것 · 깨진 것은 무시
                    if (!it || typeof it.id !== 'string' || !w.id) continue;
                    out[t].push(Object.assign({ u: typeof it.u === 'string' ? it.u : it.id, id: it.id, c: String(w.id), p: typeof it.img === 'string' ? 1 : 0, mt: String(f.modifiedTime || '') }, it.mk ? { mk: it.mk } : {}, it.start ? { g: 1 } : {}));   /* 🎁 사진 넣은 선물 파일 = 선물 기억도 */
                }
            }
            const one = L => { const m = new Map(); L.sort((a, b) => b.mt.localeCompare(a.mt)).forEach(r => { if (!m.has(r.u)) m.set(r.u, r); }); return [...m.values()]; };   // 같은 u 는 하나 (새것)
            out.desk = one(out.desk); out.gd = one(out.gd);
            return out;
        }
        function dkRebuild(had, files) {
            const pos = new Map();
            const now = prefGet(DK_POS_KEY, DK_POS_LOCAL), live = now && typeof now === 'object' && !Array.isArray(now) && Object.keys(now).length ? now : null;   // 📍 지금 배치.json 이 있으면 그게 진짜 자리 (도련 11-07 · 목록만 없어졌어요)
            const out = [], seen = window.goneHeal ? goneHeal('dk') : new Set();   // 🚛 영구삭제 번호는 되살리지 않아요 (목록이 정답 · 도련 11-11)
            const add = (o, def) => {
                dkMadeCat(o);
                if (!o || !o.u || seen.has(o.u) || !dkCat(o.id)) return; seen.add(o.u);
                const c = dkCat(o.id), b = pos.get(o.u), L = live && live[o.u];
                if (live) { const sp = {}; if (L) DK_SPOT.forEach(k => { if (k in L) sp[k] = L[k]; }); out.push(Object.assign({ u: o.u, id: o.id, at: L ? 'desk' : 'box', x: c.x, y: c.y }, sp, L && Array.isArray(L.app) ? { app: L.app } : {}, o.c ? { c: o.c } : {}, o.p ? { p: 1 } : {}, o.mk ? { mk: o.mk, from: 'mine' } : {}, o.g ? { g: 1 } : {})); return; }
                out.push(Object.assign({ u: o.u, id: o.id, at: b ? (b.at === 'box' ? 'box' : 'desk') : def, x: b && isFinite(+b.x) ? +b.x : c.x, y: b && isFinite(+b.y) ? +b.y : c.y }, o.c ? { c: o.c } : {}, o.p ? { p: 1 } : {}, o.mk ? { mk: o.mk, from: 'mine' } : {}, o.g ? { g: 1 } : {}));
            };
            (files ? files.desk : []).forEach(f => add(f, 'box'));                    // 자리를 모르면 보관함으로
            (had && Array.isArray(had.desk) ? had.desk : []).forEach(g => add({ u: g.u, id: g.id, g: 1 }, 'desk'));
            return out;
        }

        async function dkFilesFill() {                                             // 파일이 아직 없는 소품 (🎁 기본 세트 선물 · 다른 기기 것은 이미 있어요) → 만들기 · 드라이브를 읽은 뒤에만
            if (shopTryOn() || DK.filing || DK.edit || DK.fresh || DK.partial || giftBusy || typeof drive === 'undefined' || !drive.ready) return;   // 🎁 선물을 정하는 중이면 기다려요 (선물은 종류 폴더에 안 만들어요)
            const need = DK.items.filter(o => !o.c && !o.g && !o.mk && !dkAdding.has(o.u)); if (!need.length) return;
            DK.filing = true;
            try { for (const o of need) await dkFileAdd(o, 'basic'); }
            finally { DK.filing = false; }
            if (!DK.edit) dkSave();
        }
        function dkSave(mem) { if (DK.edit) return; DK.seen = JSON.stringify(DK.items); dkItemsPut(DK.items, mem); }
        const dkOnDesk = () => DK.items.filter(o => o.at === 'desk');
        const dkName = o => { const c = dkCat(o.id), same = DK.items.filter(x => x.id === o.id); return (c ? c.name : '') + (same.length > 1 ? ' ' + (same.indexOf(o) + 1) : ''); };

        /* 🖼 사진 넣은 소품 (p: 1) = 종류 폴더 파일에 그 그림이 들어 있어요 (dkArtSave) → 읽어서 그 소품 그림만 바꿔요 */
        const dkSrc = o => DK.art[o.u] || (dkCat(o.id) || {}).src || '';
        function dkArtPaint(u) { document.querySelectorAll(`[data-u="${u}"] > img, [data-art-u="${u}"]`).forEach(im => { im.src = DK.art[u]; }); }
        async function dkArtLoad(o) {
            if (!o.p || !o.c || DK.art[o.u]) { if (DK.art[o.u]) dkArtPaint(o.u); return; }
            const C = dkColl(o.id); if (!C) return;
            try { const it = await dkUnseal(await collItem(C, o.c)); if (it && it.u === o.u && typeof it.img === 'string') { DK.art[o.u] = it.img; dkArtPaint(o.u); } } catch (e) { console.warn('사진 넣은 소품', e); }   // 다른 소품 파일(u 가 다름)이면 안 써요
        }
        /* 🛠 꾸미는 중에도 바로 저장해야 하는 것 (사진 넣기 · 받기) : 취소해도 남게 들어오기 전 모습에도 같이 넣어요 */
        /* 💾 소품 정보 저장 : 🛠 꾸미는 동안(커스텀 · 사진 미리 보기)은 저장하지 않고 들고만 있다가 하단 ✔ 완료 때 한꺼번에 (취소 = 처음대로 · 도련 10-28 : 완료는 하나)
             sys = 알람이 울린 날처럼 꾸미기와 상관없는 기록 → 꾸미는 중에도 바로 (취소해도 남아요) */
        function dkPersist(it, sys) {
            if (!(DK.edit && DK.back)) { dkSave(); return; }
            if (!sys) return;
            const b = JSON.parse(DK.back.items), i = b.findIndex(x => x.u === it.u), rec = JSON.parse(JSON.stringify(it));
            if (i >= 0) b[i] = Object.assign(rec, { x: b[i].x, y: b[i].y, at: b[i].at }); else b.push(rec);   // 자리는 들어오기 전 그대로
            DK.back.items = JSON.stringify(b);
            dkItemsPut(b);
        }
        window.dkPersist = dkPersist;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskown'] = true;
