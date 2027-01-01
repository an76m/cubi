/* 말랑달콤 다이어리 - js/deskget.js
   🎒 소품 받기 · 책상에 놓기 · 보관함에 넣기 · 버리기
   쓰는 부품 : deskown · deskitem · desk · bin · deskfn · prod · desktouch */

        /* 고른 소품 위 버튼 : 🎨 꾸미기 · 📦 보관함에 넣기 · 🗑 버리기 */
        function deskTipAct(a) { const el = DK.sel; if (!el) return; const u = el.dataset.u; deskSelect(null); if (a === 'deco') { if (window.dcOpen) dcOpen(u); }   /* 🎨 꾸미기 창 (소품별 · js/deskcustom.js) */ else if (a === 'share') { if (window.ishSaveDesk) ishSaveDesk(u); } else if (a === 'box') deskPut(u, 'box'); else deskDiscard(u); }
        function dkFnBlock(u, what) {                                              // 기능 소품은 못 넣고 못 버려요 (🛠 꾸미기에서는 돼요 · 기능이 빠지고 확정 때 확인)
            if (DK.edit) { Object.keys(DK.editFn).forEach(k => { if (DK.editFn[k] === u) delete DK.editFn[k]; }); return false; }
            const fn = dkFnOf(u); if (!fn) return false;
            const f = DK_FNS.find(x => x[0] === fn), o = DK.items.find(x => x.u === u);
            if (window.showMsg) showMsg(`${dkName(o)}에는 ${f[3]} '${f[1]}' 기능이 붙어 있어서 ${what} 수 없어요.<br><small>🛠 책상 꾸미기에서 기능을 다른 소품으로 옮긴 뒤 해 주세요</small>`);
            return true;
        }
        function deskPut(u, where) {
            const o = DK.items.find(x => x.u === u); if (!o || o.at === where) return;
            if (where === 'box' && dkFnBlock(u, '보관함에 넣을')) return;
            if (where === 'desk') { const c = dkCat(o.id); o.x = c.x; o.y = c.y; }           // 꺼내면 그 소품 처음 자리에
            delete o.kr; delete o.kx; delete o.ky; o.at = where; dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
            if (DK.edit && where === 'desk') { const el = dkElOf(u); if (el) deskSelect(el); }   // 놓은 소품을 바로 골라 줘요
        }
        async function deskDiscard(u) {                                          // 🚛 버리기 → 바로 영구 삭제 (js/bin.js · 도련 11-11 상품 = 쓰레기차)
            if (DK.partial && !(await dkOwnReady().catch(() => false))) return;   // 💤 먼저 가진 것 목록
            const o = DK.items.find(x => x.u === u); if (!o || dkFnBlock(u, '버릴')) return;
            if (!window.binAsk || !await binAsk(dkName(o), o.app && o.app.length ? `설치한 앱 ${o.app.length}개도 같이 사라져요` : '')) return;
            DK.items = DK.items.filter(x => x.u !== u); dkSave();
            deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
            if (DK.edit) { if (window.showMsg) showMsg('🚛 버릴게요.<br><small>하단 ✔ 완성을 누르면 영구 삭제돼요 (✕ 취소 = 그대로)</small>'); return; }   // 🛠 꾸미는 중이면 확정할 때
            await dkBin([o]); binTold('');
        }
        /* 🚛 영구 삭제 (영구삭제 칸 + 받은 것 파일 · 🎁 선물은 파일이 없어요) */
        async function dkBin(L) {
            for (const o of L) await binAdd({ k: 'dk', id: o.u, o: Object.assign({ u: o.u, id: o.id }, o.c ? { c: o.c } : {}, o.g ? { g: 1 } : {}) });
        }
        (window.BIN_PRE = window.BIN_PRE || {}).dk = {
            name: e => `🪑 ${(dkCat(e.o.id) || {}).name || '책상 소품'}`,
            restore: async e => {
                if (!dkCat(e.o.id)) throw new Error('gone');
                if (DK.partial) await dkOwnReady();                               // 💤 먼저 가진 것 목록 (못 읽으면 에러)
                const back = Object.assign({ at: 'box', x: 0, y: 0 }, e.o);
                if (!DK.items.some(x => x.u === back.u)) DK.items.push(back);
                if (DK.edit && DK.back) { const b = JSON.parse(DK.back.items); if (!b.some(x => x.u === back.u)) { b.push(back); DK.back.items = JSON.stringify(b); } }
                dkSave();
                deskItemsRender(); deskModeRender(); deskBoxRender();
            },
            purge: e => { if (!e.o.g) dkFileDel(e.o); }                          // 🔥 소품 폴더 받은 것 파일 (🎁 선물은 파일이 없어요 · 사진 넣은 선물은 c 가 있어서 지워요)
        };
        /* 🏪 기본상품점에서 받기 (js/basket.js) : 'have' = 이미 있어요 (묻고 나서 force) · 'ok' = 📦 보관함에 넣었어요 */
        async function deskGive(id, force) {
            if (!dkCat(id)) return 'no';
            if (DK.partial && !(await dkOwnReady().catch(() => false))) return 'fail';   // 💤 먼저 가진 것 목록 (같은 것이 있는지)
            if (!force && DK.items.some(o => o.id === id)) return 'have';
            const it = deskReceive(id, 'basic'); window.deskLastGiven = { u: it && it.u, t: Date.now() };   // 🛍️ 봉투 카드가 이 소품을 기억해요
            return 'ok';
        }
        /* 새 소품 하나 들어오기 (🏪 기본상품점 · 📥 공유 파일) = 무조건 이 계정의 새 1개 : 새 u + 🔐 내 열쇠로 종류 폴더 파일 · img = 사진 넣은 그림(공유받은 것) */
        function deskReceive(id, from, img) {
            const c = dkCat(id); if (!c) return null;
            const it = { u: id + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), id, at: 'box', x: c.x, y: c.y };
            if (from && from !== 'basic') it.from = from;                           // 🏷️ 공유 · 선물 … (무료 basic 은 비워 둬요 · 저장할 때 basic · 도련 11-09)
            if (img) { it.p = 1; DK.art[it.u] = img; }
            DK.items.push(it);
            const keep = () => {                                                  // 🛠 꾸미는 중에 받은 것은 취소해도 남아요 (받은 것은 바로 저장)
                if (!(DK.edit && DK.back)) return false;
                const b = JSON.parse(DK.back.items), i = b.findIndex(x => x.u === it.u);
                if (i >= 0) b[i] = JSON.parse(JSON.stringify(it)); else b.push(JSON.parse(JSON.stringify(it)));
                DK.back.items = JSON.stringify(b);
                dkItemsPut(b);
                return true;
            };
            keep();
            const done = () => { const cur = DK.items.find(x => x.u === it.u); if (cur && it.c) cur.c = it.c; if (it.c && !keep()) dkSave(); };
            const C = dkColl(id);
            if (img && C) {                                                       // 🗂 사진 넣은 그림째 파일 하나
                dkAdding.add(it.u);
                dkRealOf(id).then(r => dkSeal(Object.assign({ u: it.u, id, from, img }, r))).then(sl => collAdd(C, sl, '', { id })).then(cid => { it.c = cid; dkGot(cid); done(); })
                    .catch(e => console.warn('소품 파일', e)).finally(() => dkAdding.delete(it.u));
            } else dkFileAdd(it, from).then(done);                                // 🗂 종류 폴더에 파일 하나
            dkSave(); deskModeRender(); deskBoxRender(); deskEditPaint();
            return it;
        }
        /* 🪑 만든 소품을 책상에 (js/propmaker.js ✅ 도안완성) : 파일 저장이 먼저 (못 하면 오류 = 만들던 것 그대로) → 목록 한 줄 → 고른 자리 · 맨 앞 */
        window.deskMade = async m => {
            shopTryStop();
            if (DK.partial && !(await dkOwnReady().catch(() => false))) throw new Error('own');   // 💤 먼저 가진 것 목록
            const id = 'made-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), o = { u: id, id, from: 'mine', p: 1, at: 'desk', x: m.x, y: m.y, mk: { n: m.name, w: m.w, h: m.h } };
            dkMadeCat(o); const C = dkColl(id); if (!C) throw new Error('coll');
            o.c = await collAdd(C, await dkSeal({ u: id, id, from: 'mine', mk: o.mk, img: m.img, got: Date.now() }), '', { id }); dkGot(o.c);
            DK.art[id] = m.img; o.lz = 99; DK.items.push(o);
            deskItemsRender(); const el = dkElOf(id), n = (DK.lzDone && el && DK.lzDone.get(el)) || 0; if (n > 0) o.lz = n; else delete o.lz;
            dkSave(); dkLayers(); deskModeRender(); deskBoxRender(); if (window.dkSeeSoon) dkSeeSoon();
            return id;
        };
        const deskShopList = () => (window.prodShelf ? prodShelf('책상소품') : []).map(dkItemOf).filter(Boolean).map(d => ({ id: d.id, name: d.name, src: d.pic || d.src, wall: !!d.wall, kind: d.kind, kn: d.kn, ki: d.ki }));   // 🏪 샵 = 늘 서버 모습 · kind = 코너 칸 (js/basket.js)
        /* 🕹 인형뽑기 상품 (js/clawroom.js) = 가게 '인형' (상품 폴더 맨 위 '인형' · 숨김) · 아직 없으면 기본상품점의 인형 종류 */
        window.deskDollList = () => {
            const rows = window.prodSrv ? prodSrv('책상소품') : [];
            let L = rows.filter(x => x.P && x.P.가게 === '인형');
            if (!L.length) L = rows.filter(x => x.P && !x.P.숨김 && ['doll', '인형'].includes(String((x.P.소품 || {}).kind || '')));
            return L.map(dkItemOf).filter(Boolean).map(d => ({ id: d.id, name: d.name, src: d.pic || d.src }));
        };

        window.deskTipAct = deskTipAct; window.deskPut = deskPut; window.deskDiscard = deskDiscard; window.deskGive = deskGive; window.deskReceive = deskReceive; window.deskShopList = deskShopList;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskget'] = true;
