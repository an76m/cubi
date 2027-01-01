/* 말랑달콤 다이어리 - js/dyown.js
   📚 가진 다이어리 · 🧩 바인더 재료 목록
   쓰는 부품 : drive · pref · deskbook · deskvol · drvchunk · dyrescue · mine
   - 📚 다이어리 / 목록.json 'diary_own' = 쓸 수 있는 권 하나에 한 줄 · 줄마다 from (어디서 받았는지 DYO_FROM)
       · 📓 노트 { id: 'my…', t: 'note', … 설계도 } (js/dymaker.js dmkClean) · 다 만들어진 상품이라 받으면 바로 여기에
       · 🗂️ 바인더 { id: 'my…', t: 'binder', cv · cvf (커버 · 커버 from) · rf [끼운 내지 · 내지마다 from] … } · 커버와 내지를 🧩 조립하면 여기에 한 줄 (쓴 재료는 재료 목록에서 빠져요)
       · 🧥 씌운 투명커버 = 그 줄에 ck { id, pid, from } (js/dycase.js)
   - 🧩 재료 = 다이어리 / 바인더재료목록.json : 'diary_cover_own' (커버) · 'diary_refill_own' (내지) · 'diary_case_own' (벗어 둔 투명커버)
       · 내지를 빼면 재료로 돌아와요 (꾸민 페이지가 있는 내지는 못 빼요) · 커버를 바꾸면 예전 커버도 돌아와요
       · 💤 앱을 켤 때 안 읽어요 (🧩 조립 · 샵에서 받을 때 dymReady) · 바뀔 때 처음 생겨요
   - 🎁 첫 선물 바인더는 조립된 채로 목록에 (재료 목록에는 없어요)
   ※ js/bin.js 다음 · js/dyfirst.js · js/dyshop.js · js/dymaker.js 앞에 읽어요 */

        const DYO_KEY = 'diary_own', DYO_LOCAL = 'malang_diary_own';
        const DYO_T = ['note', 'binder'];
        const dyoOnline = () => typeof drive !== 'undefined' && drive.ready && !drive.guest;
        const dyoHas = () => prefGet(DYO_KEY, DYO_LOCAL) !== null;              // 목록을 알아요 (읽었거나 · 되살렸거나 · 처음 선물)
        function dyoAll() { const v = prefGet(DYO_KEY, DYO_LOCAL); return Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && typeof x.id === 'string' && x.id && DYO_T.includes(x.t)) : []; }
        function dyoSet(L, mem) { const v = (L || []).filter(Boolean); if (mem && dyoOnline()) store.putLoaded(DYO_KEY, JSON.stringify(v)); else prefSet(DYO_KEY, DYO_LOCAL, v); if (window.mineSoon) mineSoon(); }   // 📦 받은 다이어리 = 실물로 (js/mine.js)   // mem = 메모리에만
        const dyoGet = id => dyoAll().find(x => x.id === id) || null;
        function dyoPut(line, mem) { const L = dyoAll(), i = L.findIndex(x => x.id === line.id); if (i >= 0) L[i] = line; else L.push(line); dyoSet(L, mem); if (i >= 0 && !mem) dyTagTouch(line.id); if (i < 0) setTimeout(() => { if (window.dkvNew) dkvNew(line.id); }, 0); }   // 🆕 새 권 = 책상 줄 빈자리에 (봉투에 담는 것은 그 뒤라 그대로 · js/desk.js · 1356)
        function dyoDel(id) { const L = dyoAll(); if (L.some(x => x.id === id)) { dyoSet(L.filter(x => x.id !== id)); dyTagTouch(id, true); } }
        const DYO_FROM = ['basic', 'gift', 'mine', 'share', 'paid'];                 // 🏷️ 상품 분류 다섯 (도련 11-09 · 무료 · 선물 · 본인 · 공유 · 유료) · 처음받기 = basic + start: 1
        const dyoFrom = (v, def) => DYO_FROM.includes(v) ? v : def;

        /* 🧩 바인더 재료 */
        const DYM = { case: { key: 'diary_case_own', l: 'malang_case_own', w: 'bmown' }, /* 🧥 벗어 둔 다이어리커버 (js/dycase.js) */ cover: { key: 'diary_cover_own', l: 'malang_cover_own', w: 'bmown' }, refill: { key: 'diary_refill_own', l: 'malang_refill_own', w: 'bmown' } };   // 🧩 다이어리 / 바인더재료목록.json 한 파일에 두 칸 (도련 11-08)
        const dymKind = t => t === 'cover' ? 'cover' : t === 'refill' ? 'refill' : t === 'case' ? 'case' : '';
        const dymIs = t => !!dymKind(t);
        function dymAll(k) { const v = prefGet(DYM[k].key, DYM[k].l); return Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && typeof x.id === 'string' && dymKind(x.t) === k) : []; }
        const dymGet = id => dymAll('cover').concat(dymAll('refill'), dymAll('case')).find(x => x.id === id) || null;
        function dymSet(k, L) { prefSet(DYM[k].key, DYM[k].l, (L || []).filter(Boolean)); if (window.mineSoon) mineSoon(); }   // 📦 받은 표지 · 내지 = 실물로
        function dymPut(it) { const k = dymKind(it && it.t); if (!k) return; const L = dymAll(k), i = L.findIndex(x => x.id === it.id); if (i >= 0) L[i] = it; else L.push(it); dymSet(k, L); }
        function dymDel(id) { ['cover', 'refill', 'case'].forEach(k => { const L = dymAll(k); if (L.some(x => x.id === id)) dymSet(k, L.filter(x => x.id !== id)); }); if (window.dbkMatGone) dbkMatGone(id); }   // 🗄️ 서랍에 있던 재료면 서랍에서도 빠져요 (조립 ✔ 완료 · js/deskbook.js)
        /* 💤 재료 목록 준비 : 쓰기 전에 꼭 (읽은 적 없으면 한 번 읽고 · 없어졌으면 그 폴더 백업에서) · 🆕 처음 온 다꾸러 = 찾지 않아요 */
        let dymP = null, dymGen = -1;
        function dymReady() {
            if (!dyoOnline()) return Promise.resolve(true);
            if (dymP && dymGen === drive.gen) return dymP;
            const gen = dymGen = drive.gen;
            dymP = (async () => {
                for (const k of ['cover', 'refill']) {
                    const w = DYM[k].w;
                    if (drive.newbie && !drive.lazyOn.has(w)) { drive.lazyOn.add(w); (drive.keyNone = drive.keyNone || new Set()).add(w); }
                    await keyFileLoad(w);
                    if (gen !== drive.gen) return false;
                }
                return true;
            })();
            dymP.catch(e => { console.warn('🧩 재료 목록', e); if (dymGen === gen) dymP = null; });
            return dymP;
        }
        const dymNewId = () => 'my' + fnTail();                                // 🏷 시각 + 무작위 (js/util.js · 한 권 폴더 이름에도 그대로)

        window.dyoAll = dyoAll; window.dyoGet = dyoGet; window.dyoPut = dyoPut; window.dyoDel = dyoDel; window.dyoHas = dyoHas; window.dyoSet = dyoSet;
        window.dymAll = dymAll; window.dymGet = dymGet; window.dymPut = dymPut; window.dymDel = dymDel; window.dymReady = dymReady; window.dymIs = dymIs;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyown'] = true;
