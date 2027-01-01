/* 말랑달콤 다이어리 - js/owntake.js
   ➕ 새 종이 받기 : 가게 · 선물 · 만든 것
   쓰는 부품 : ownlist · ownheal · ownpic · owndesign · own · dash · basickit */

        /* ---------- ➕ 새 종이 넣기 (받기 · 만들기 · 나중에 사기) ----------
           sheet : { k, from, nm, ts, baked, imgs, wh } · meta : { us (kit 그림 주소) · th (작은 그림) } → id */
        /* 📦 여러 장을 한 번에 (도련 11-04 · 처음 선물 테이프 10롤 = 하나씩이면 드라이브 30번 · 10초 넘게) : 종이 파일은 동시에 만들고 · 종류마다 목록은 한 번만 읽고 써요 → [id …] */
        async function ownAddMany(items) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            ownReady();
            const built = items.map(([sheet, meta]) => ownBuild(sheet, meta));
            return ownSerial(async () => {
                const one = b => ownFileNew(b.full).catch(e => { console.warn('📦 종이 만들기', e); return ''; });
                const ks = [...new Set(built.map(b => b.ent.k))];
                takingAdd(ks);                                                    // 🏷 받는 중 (끊기면 다음에 그 종류만 점검)
                const firsts = ks.map(k => built.find(b => b.ent.k === k));             // 종류마다 첫 장 = 종류 폴더를 만들어요 (동시에 만들면 폴더가 둘 생겨요)
                const f0 = await Promise.all(firsts.map(one));
                firsts.forEach((b, i) => { b.ent.f = f0[i]; });
                await Promise.all(built.filter(b => !firsts.includes(b)).map(async b => { b.ent.f = await one(b); }));
                const ok = built.filter(b => !!b.ent.f);
                const done = new Set();
                try {
                    for (const k of ks) {
                        const mine = ok.filter(b => b.ent.k === k); if (!mine.length) continue;
                        const list = await ownIdxRead(k), have = new Set(mine.map(b => b.ent.id));
                        const out = list.filter(x => !have.has(x.id)).concat(mine.map(b => b.ent));
                        await ownIdxWrite(k, out);
                        ownSetKind(k, out); done.add(k);
                    }
                } catch (e) { takingDone([...done]); ok.filter(b => !done.has(b.ent.k)).forEach(b => ownFileKill(b.ent.f).catch(() => {})); if (done.size) ownTell(); throw e; }   // 목록에 못 넣은 종류의 종이 파일만 치워요
                takingDone(ks);
                ownTell();
                return built.map(b => b.ent.f ? b.id : null);
            });
        }
        async function ownTakeMany(ds) {                                         // ownTake 여러 장 (같은 모양)
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const items = [];
            for (const d of ds) {
                const imgs = (d.imgs || []).slice(), th = d.th || (d.us || d.noTh ? '' : await ownThumb(imgs.filter(Boolean), d.thSize));
                items.push([{ k: d.k, from: d.from || 'basic', start: d.start, via: d.via, by: d.by, nm: d.nm, ts: d.ts, baked: d.baked, imgs, wh: d.wh || (d.k === 'seal' || d.k === 'piece' ? await ownSizes(imgs) : []), x: d.x, q0: d.q0, b: d.b, L: d.L, pid: d.pid, oid: d.oid }, Object.assign({}, d.us ? { us: d.us } : {}, th ? { th } : {})]);
            }
            return ownAddMany(items);
        }
        function ownBuild(sheet, meta) {                                         // 종이 · 목록 한 칸 만들기 (저장 전)
            const id = ownRid(), imgs = sheet.imgs.slice(0, 150);   // 시트 하나 = 그림 150장까지 (basickit.js KIT_MAX 와 같게 · 도련 11-04)
            const full = { v: 1, id, k: sheet.k || 'seal', from: sheet.from || 'basic', nm: sheet.nm || '', ts: sheet.ts ? 1 : 0, baked: !!sheet.baked, imgs, wh: sheet.wh || [], x: sheet.x || {} };
            const L = sheet.L && Array.isArray(sheet.L.b) && sheet.L.b.length === imgs.length ? Object.assign({ r: +sheet.L.r, b: sheet.L.b.map(v => v.map(n => Math.round(n * 1e5) / 1e5)) }, +sheet.L.hm > 0 ? { hm: +sheet.L.hm } : {}) : null;   // 🗺️ 시트 배치 그대로 (도련 10-29)
            if (L) full.L = L;
            const ent = { id, f: '', k: full.k, n: imgs.length, u: [], at: Date.now(), from: full.from, nm: full.nm };
            const q0 = sheet.q0 || (full.from === 'mine' ? OWN_MINE_Q[full.k] : 0);
            if (q0) { full.q0 = full.q = q0; ent.q0 = ent.q = q0; }
            if (full.ts) ent.ts = 1;
            if (sheet.start) full.start = ent.start = 1;                          // 🎁 처음받기 (도련 11-09 · 분류는 basic)
            if (sheet.via) full.via = ent.via = String(sheet.via);
            if (sheet.by) full.by = ent.by = String(sheet.by).slice(0, 40);      // 📥 공유로 준 사람 (닉네임)                // 🎁 선물 종류 (capsule · season · event · person · all)
            if (sheet.pid) full.pid = String(sheet.pid).slice(0, 60);             // 🏷 상품번호 (파일 이름에도)
            if (sheet.oid) full.oid = String(sheet.oid).slice(0, 60);             // 🌈 작품번호 = 스티커 공유에 올린 번호
            if (sheet.b) full.b = sheet.b;                                        // 🛟 되살릴 때 들어갈 바구니 (😀 이모지)
            if (meta && meta.us) ent.us = meta.us.slice(0, 150);
            if (L) ent.L = L;                                                     // 바구니 카드도 배치 그대로
            if (meta && meta.th) ent.th = meta.th;
            if (sheet.b) ent.b = sheet.b;                                         // 들어갈 바구니 (😀 이모지는 씰이지만 이모지 바구니로)
            if (sheet.x && (sheet.x.pad || sheet.x.lf || sheet.x.pp || sheet.x.glue || sheet.x.bg || sheet.x.dz)) ent.x = { pad: sheet.x.pad, lf: sheet.x.lf, pp: sheet.x.pp, glue: sheet.x.glue, bg: sheet.x.bg, w: sheet.x.w, h: sheet.x.h, tc: sheet.x.tc, dz: sheet.x.dz };   // dz = 🖨 뽑은 도안 id (다 쓰거나 버려야 다시)
            return { id, full, ent };
        }
        async function ownAdd(sheet, meta) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            ownReady();
            if (sheet && sheet.from === 'mine' && ownDesignOnly() && !(meta && (meta.noDesign || meta.print))) {   // 📱 폰 작업실도 같은 규칙 (도련 11-14 · ownDesignOnly)   // 📱 태블릿에서 만든 것 = 📐 도안만 (서랍은 🖨 프린터에서 · 도련 11-14)
                const did = await ownDesignSave(sheet, meta); ownAdd.design = did; ownTell(); return 'design:' + did;
            }
            const { id, full, ent } = ownBuild(sheet, meta);
            return ownSerial(async () => {
                takingAdd([ent.k]);                                               // 🏷 받는 중 (끊기면 다음에 그 종류만 점검)
                ent.f = await ownFileNew(full);
                try {
                    const list = await ownIdxRead(ent.k);                         // 다른 기기가 고친 목록 위에 더해요 (그 종류 목록만)
                    const at = list.findIndex(x => x.id === ent.id);              // 🛟 되살리면서 이미 들어갔으면 바꿔 끼워요
                    if (at >= 0) list.splice(at, 1);
                    list.push(ent);
                    await ownIdxWrite(ent.k, list);
                    ownSetKind(ent.k, list);
                } catch (e) { ownFileKill(ent.f).catch(() => {}); throw e; }   // 목록에 못 넣었으면 종이 파일도 치워요 (🏷 받는 중 표시는 남겨 둬요 = 다음에 점검)
                takingDone([ent.k]);
                ownTell();
                if (sheet.from === 'mine' && !(meta && meta.noDesign)) ownDesignSave(sheet, meta).then(() => ownTell(), e => console.warn('📐 도안', e));   // ✂️ 만든 것 = 도안도 저절로 (도련 11-09)
                return id;
            });
        }

        /* ---------- 🏪 기본스티커 받기 : 그림을 받아 그대로 내 종이로 (us : 기본스티커 그림 주소들) ---------- */
        async function ownBlobUrl(u) {
            const res = await fetch(u, { cache: 'force-cache' });
            if (!res.ok) throw new Error('kit ' + res.status);
            const b = await res.blob();
            return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(b); });
        }
        /* 🎁 처음 선물 씰 (도련 11-06 · 상품공방 '처음받기') : 씰 시트 → ownTakeMany 에 넘길 종이 (ownTakeKit 과 같은 모양) */
        const ownKitUrl = async u => ownBlobUrl(window.kitPlain ? await kitPlain(u) : u);   // 📦 뭉치 자리 = 잘라서 낱장으로 (js/basickit.js kitPlain · 그다음은 그대로)
        async function ownKitDesc(us, nm, L, pid) { return { k: 'seal', from: 'basic', nm, pid, baked: !!L, imgs: await Promise.all(us.map(ownKitUrl)), us, L }; }
        async function ownTakeKit(us, nm, L, pid) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = await Promise.all(us.map(ownKitUrl));
            return ownAdd({ k: 'seal', from: 'basic', nm, pid, baked: !!L, imgs, wh: await ownSizes(imgs), L }, { us });   // 🗺️ 배치 시트는 하얀 테두리째 잘라서 더 두르지 않아요
        }
        /* ✂️ 만든 씰 : 하얀 테두리를 이미 두른 그림들 → 내 종이로 */
        async function ownTakeMine(srcs, opt) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = (Array.isArray(srcs) ? srcs : [srcs]).filter(Boolean);
            return ownAdd({ k: 'seal', from: 'mine', nm: (opt && opt.nm) || '', ts: opt && opt.ts, baked: true, imgs, wh: await ownSizes(imgs) }, { th: await ownThumb(imgs) });
        }
        /* 🎒 아무 종류나 새 종이로 (기본상품점 · 만들기 · 선물) : d = { k, from, nm, imgs, baked, ts, x, q0, us, th } · th 가 없으면 그림으로 만들어요 */
        async function ownTake(d) {
            shopTryStop();   // 🏪 상품점 시연 = 저장 안 해요 (js/util.js)
            const imgs = (d.imgs || []).slice();
            const th = d.th || (d.us || d.noTh ? '' : await ownThumb(imgs.filter(Boolean), d.thSize));   // noTh : 바구니가 모양을 직접 그려요 (그린 떡메 · 속지 · 메모지)
            return ownAdd({ k: d.k, from: d.from || 'basic', start: d.start, via: d.via, by: d.by, nm: d.nm, ts: d.ts, baked: d.baked, imgs, wh: d.wh || (d.k === 'seal' || d.k === 'piece' ? await ownSizes(imgs) : []), x: d.x, q0: d.q0, b: d.b, L: d.L, pid: d.pid, oid: d.oid },   // L = 🗺️ 시트 배치 (기본스티커 묶음 · 미리 받기 ownKitDesc 도 · 도련 12-08)
                Object.assign({}, d.us ? { us: d.us } : {}, th ? { th } : {}));
        }

        window.ownAdd = ownAdd; window.ownTake = ownTake; window.ownTakeMany = ownTakeMany; window.ownTakeKit = ownTakeKit; window.ownKitDesc = ownKitDesc; window.ownTakeMine = ownTakeMine;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['owntake'] = true;
