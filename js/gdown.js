/* 말랑달콤 다이어리 - js/gdown.js
   ✏️ 가진 문구 : 문구 종류 표(GD_CAB) · 가진 목록 · 주로 쓰는 것 · 샵에서 받기 · 버리기
   쓰는 부품 : 상품 js/prod.js · 목록 저장 js/pref.js (prefSet) · 파일 js/coll.js (collOf) · 그림 js/gdpic.js
   새 문구 종류 = GD_CAB 에 한 줄 · 목록 = 문구 / 목록.json 'diary_gd_own' */

        /* 🗄️ 문구 종류 = 이 표 한 곳 (새 종류 = 한 줄 · 순서 = 서랍 순서) : [종류, 이름, 🪑 책상 모드 (js/deskgd.js)]
             🪑 { cup : ✏️ 책상 펜꽂이에 꽂을 수 있어요 (길쭉한 것 · 없으면 서랍에만) · hand : 꺼내면 바로 손에 들어요 (없으면 페이지에 놓여요)
                 sec : 🗄️ 문구함 서랍의 칸막이 이름 (같은 이름끼리 한 칸 · 없으면 종류 이름으로 한 칸) · len : 펜꽂이에 꽂힌 길이 (1 = 보통) }
             상품 하나만 다르게 = 상품공방 속성 '펜꽂이' (예 / 아니오 · js/deskgd.js dkwCanCup) */
        const GD_CAB = [['tweez', '핀셋', { hand: 1 }], ['clip', '집게', {}], ['punch', '펀칭기', {}], ['tape', '양면테이프', {}], ['scissors', '가위', { hand: 1 }], ['knife', '칼', { hand: 1 }], ['ruler', '자', {}]];   // 종류 = 하는 일 (hand = 꺼내면 손에) · 서랍칸 · 펜꽂이 · 꽂이길이 = 🧁 상품마다 (도련 11-02)
        const GD_MULTI = ['clip'], GD_TOOL = ['knife', 'ruler'];
        const cabHoldAgain = id => { if (id.startsWith('knife') && window.skHold) skHold(true); };   // ✋ 이미 꺼낸 도구를 다시 손에 (따로 그리는 도구 GD_TOOL · 새 도구 = 여기 한 줄)
        const cabTool = id => GD_TOOL.includes(gdPre(id));
        const cabKinds = g => (g === 'knife' ? (window.skKinds ? skKinds() : []) : (window.rlKinds ? rlKinds() : []));
        const cabK = id => gdSuf(id);
        const cabAll = g => GD_TOOL.includes(g) ? cabKinds(g).map(t => g + '-' + t.id) : gdOwn(g);   // 🏪 기본상품점에 있는 모든 디자인
        /* ✏️ 내 문구 (도련 10-27) : 처음엔 🎁 핀셋 + 필기구 5 (GD_STARTER · 도련 11-01) · 나머지는 🏪 기본상품점 '문구'에서 받고 · 서랍 속 🗑 버리기로 버려요 (→ 바로 영구 삭제 · gdBin)
           저장 : 문구 / 🔐 목록1.json … 'diary_gd_own' [{u, id: 디자인, c: 받은 것 파일 id} | {u, id, g: 1 = 🎁 처음 선물}] (03_저장지도 1-1) (없으면 = 아무것도 없음 · 예전에 쓰던 사람은 드라이브를 읽은 뒤 js/deskgift.js giftEnsure 가 되살려요) · 게스트는 이 기기 malang_gd_own
                  🎁 처음 선물 = 목록 한 줄만 (from 선물 · 받은 것 파일 없음 · 버리면 목록에서 빠져요)
                  문구 / 종류_상품번호-시각무작위.json = 가진 문구 하나에 파일 하나 (종류가 섞여요 · GD_DIRS 는 이름 표 · 도련 11-07) (js/coll.js · 기본 · 유료 · 이벤트 · 공유 모두 같은 폴더)
           페이지에 꺼내 둔 것은 못 버려요 (마지막 하나도 버릴 수 있어요) */
        const GD_OWN = 'diary_gd_own', GD_OWN_L = 'malang_gd_own';
        /* ✏️ 문구도 같은 것을 여러 개 (도련 11-07 · 현실처럼 · 10-28 에 정한 것) : 한 칸 = { u : 하나하나 id (처음 것 · 선물 = 디자인 id 그대로), id : 디자인, c : 파일, g : 선물 }
             문구함 · 페이지 · 문구의 집은 디자인마다 (같은 것은 한곳에 모여요 · 문구함에 ×2) · 버리면 하나씩 */
        const gdOwnList = () => { const v = prefGet(GD_OWN, GD_OWN_L), seen = new Set(); return Array.isArray(v) ? v.map(o => Object.assign({}, o)).filter(o => o && typeof o.id === 'string').map(o => { const u = typeof o.u === 'string' && o.u ? o.u : o.id, g = !!(o.g || o.start); delete o.g; delete o.start; if (o.from === 'basic') delete o.from;   /* 무료 = 비워 둬요 · 공유 · 선물 … 은 그대로 */ return Object.assign(o, { u }, g ? { g: 1 } : {}); }).filter(o => !seen.has(o.u) && seen.add(o.u)) : null; };   // 🎁 선물 = 목록 한 줄 (from 선물)
        const gdCount = id => (gdOwnList() || []).filter(o => o.id === id).length;
        const gdNewU = id => id + '~' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);   // 받은 것 = 늘 새 번호 (선물 u = 디자인 id 와 안 겹쳐요)   // 같은 디자인은 하나만
        const gdOwnSet = () => { const L = gdOwnList(); return L ? new Set(L.map(o => o.id)) : null; };
        const gdColl = id => { const g = cabGOf(id); if (!(typeof collOf === 'function' && GD_DIRS[g])) return null; const C = collOf(dirPath(DIRS.gd), fnInfo(DIRS.gd, id) + '-'); C.noIdx = true; return C; };   // ✏️ 문구 폴더 하나 (종류가 섞여요 · 원본 파일만 · 가진 것 = 문구 / 목록N · 도련 11-07)
        const gdAdding = new Set();                                            // 파일을 만드는 중인 디자인 (두 번 만들지 않게)
        async function gdFileAdd(o, from) {
            const u = o.u || o.id, C = gdColl(o.id); if (!C || o.c || gdAdding.has(u)) return;
            gdAdding.add(u);
            try {
                const real = (window.mineSnap && await mineSnap('문구', o.id).catch(() => null)) || {};   // 📦 실물 (속성 · 그림 · 받은 시각 · js/mine.js · 도련 11-16)
                o.c = await collAdd(C, { s: await ownLock(Object.assign({ u, id: o.id, from, got: Date.now() }, real)) }, '', { id: o.id });
                if (o.c && window.mineGot) mineGot('문구', o.c);
            } catch (e) { console.warn('문구 파일', e); }   // 🔐 스티커처럼 암호화 · 하나하나 u
            finally { gdAdding.delete(u); }
        }
        let gdFiling = false;
        const gdRec = o => Object.assign({ u: o.u || o.id, id: o.id, from: o.from || 'basic' }, o.c ? { c: o.c } : {}, o.g ? { start: 1 } : {});   // 🏷️ 무료상품 · 🎁 처음받기 = start: 1 (도련 11-09)
        async function gdFilesFill() {                                         // 선물이 아닌데 파일이 아직 없는 문구 → 종류 폴더에 (드라이브를 읽은 뒤에만 · js/desk.js 가 불러요)
            if (gdFiling || typeof drive === 'undefined' || !drive.ready || (window.deskGiftBusy && deskGiftBusy())) return;   // 🎁 선물을 정하는 중이면 기다려요
            const L = gdOwnList(); if (!L) return;
            const need = L.filter(o => !o.c && !o.g && !gdAdding.has(o.u));
            if (!need.length) return;
            gdFiling = true;
            try { for (const o of need) await gdFileAdd(o, 'basic'); }
            finally { gdFiling = false; }
            const now = gdOwnList() || [];
            prefSet(GD_OWN, GD_OWN_L, now.map(o => gdRec(o.c ? o : (need.find(x => x.u === o.u && x.c) || o))));   // 그사이 받거나 버린 것은 그대로
        }
        function gdSetList(L, mem) { const all = cabAllIds(), ok = id => !!window.PROD_OFF || all.includes(id) || !!(window.pkIsId && pkIsId(id)),   /* 🛟 상품 서버가 없으면 걸러 내지 않아요 (빈 목록으로 가진 문구를 지우지 않게 · 도련 12-07) */ v = L.filter(o => o && ok(o.id)).map(gdRec); if (mem && typeof drive !== 'undefined' && drive.ready && !drive.guest) store.putLoaded(GD_OWN, JSON.stringify(v)); else prefSet(GD_OWN, GD_OWN_L, v); }   // 💤 mem = 처음 선물 그대로 (문구 / 목록 은 바뀔 때 처음 · 도련 11-07)   // ✏️ 필기구도 (되살릴 때 빠지던 것)
        /* 🎁 처음 선물 문구 (도련 11-01) : 🪡 기본 핀셋(다이어리를 처음 열면 페이지에 놓여 있어요) + ✏️ 필기구 5 (검정 · 빨강 · 파랑 색연필 · 노랑 형광펜 · 지우개 = 펜꽂이에) · 나머지는 🏪 기본상품점 */
        const GD_STARTER = [];                                                // 🧁 서버 상품 속성 '처음받기' (지금 = 핀셋 · 검정 · 빨강 · 파랑 색연필 · 노랑 형광펜 · 지우개 · gdBuild)
        window.gdStarter = () => GD_STARTER.slice();   // 🛟 되살린 목록 (js/deskgift.js giftEnsure)
        const cabOwn = g => { const st = gdOwnSet(), all = cabAll(g), H = window.deskBagHold ? deskBagHold() : null; return st ? all.filter(id => st.has(id) && !(H && H.g.has(id))) : []; };   // 🛍️ 봉투 속 문구는 꺼낼 때까지 없어요 (💻 📲 · js/desk.js)   // 목록이 없으면 = 아무것도 없어요 (처음엔 문구 없음 · 도련 10-31)
        /* 🪡 핀셋 쓰는 법 스위치 (도련 12-29) : 'auto' = 저절로만 · 'hand' = 예전처럼 손으로 꺼내 들기만 · 'both' = 둘 다
           - 수동 코드(꺼내기 · 들기 · 공중에 내려놓기)는 지우지 않고 그대로 있어요 → 여기 값만 바꾸면 다시 돼요 · 연습장(사용해보기)은 늘 수동
           - 저절로 = 가진 핀셋(봉투 속 빼고)이 다이어리 옆에 떠 있다가 스티커를 누를 때만 날아와 집어요 (js/elements.js pinCome) · 여러 개면 문구함에서 골라요 (gdMain) */
        let TWZ_MODE = 'auto';
        const twzHandOk = () => TWZ_MODE !== 'auto' || !spKeep();               // 손으로 꺼내 들어도 되나요
        const twzAutoId = () => TWZ_MODE === 'hand' || !spKeep() || gdIsTwz(gdHeld) ? '' : gdMain('tweez') || '';   // 저절로 쓰는 핀셋 (없으면 '')
        const twzCan = () => gdIsTwz(gdHeld) || !!twzAutoId();                 // 지금 스티커를 뗄 수 있나요
        const twzNoHand = id => gdIsTwz(id) && !twzHandOk();                   // 이 문구는 꺼내기 대신 고르기
        const gdIsTwz = id => !!id && cabGOf(id) === 'tweez';                    // 🪡 핀셋 (디자인이 여럿이어도 · 도련 11-02)
        const cabGOf = id => (GD[id] || {}).g || gdPre(id);
        const cabAllIds = () => GD_CAB.flatMap(([g]) => cabAll(g));
        const cabName = id => cabTool(id) ? (cabKinds(gdPre(id)).find(t => t.id === cabK(id)) || {}).name || '' : gdInfo(id).n;
        const cabArt = id => !cabTool(id) ? gdArt(id) : id.startsWith('knife') ? (window.skKnifeSvg ? skKnifeSvg(cabK(id)) : '') : (window.rlCupSvg ? rlCupSvg(cabK(id), 150) : '');
        const cabIsOn = id => !cabTool(id) ? !!gdEl(id) : id.startsWith('knife') ? !!(window.skKindNow && skKindNow() === cabK(id)) : !!(window.rlKindNow && rlKindNow() === cabK(id));
        const cabMid = () => { const b0 = document.getElementById('canvasArea').getBoundingClientRect(), b = window.dyVisRect ? dyVisRect(b0) : b0; return [b.left + b.width / 2, b.top + b.height / 2]; };   // 📱 폰 = 보이는 오른쪽 쪽
        const cabFlip = id => {
            if (!cabTool(id)) return gdPick(id);
            const on = cabIsOn(id), kn = id.startsWith('knife'), cv = document.getElementById('canvasArea');
            const [x, y] = cabFree(kn ? 40 : Math.min(600, cv ? cv.getBoundingClientRect().width : 600), kn ? 120 : 90, cabMid());   // 🗄️ 문구함에 안 가리게 (🔪 40×120 · 📏 긴 자)
            if (kn) { if (on) { if (window.skClose) skClose(); } else if (window.skKnife) { skKnife(x, y - 50, cabK(id)); if (window.skHold) skHold(true); } }   // 칼끝 = 가운데보다 위   // 꺼내면 바로 손에 (문구함은 그대로 · 도련 10-19)
            else if (on) { if (window.rlEnd) rlEnd(); } else if (window.rlShow) rlShow(x, y, cabK(id));
        };
        const GD_MAIN = 'diary_gd_main', GD_MAIN_L = 'malang_diary_gd_main';
        const gdOwn = g => g === 'clip' ? CLIPS.map(c => 'clip-' + c[0]) : Object.keys(GD).filter(id => GD[id].g === g);   // 가진 디자인 (📦 문구점이 생기면 여기에)
        function gdMain(g) { const own = cabOwn(g), m = (prefGet(GD_MAIN, GD_MAIN_L) || {})[g]; return own.includes(m) ? m : gdFirst(g, own); }
        function gdFirst(g, own) { if (g !== 'tweez') return own[0]; const o = (gdOwnList() || []).find(x => own.includes(x.id)); return o ? o.id : own[0]; }   // 🪡 핀셋 = 처음 받은 것이 기본 (도련 12-29)
        function gdMainSet(g, id) { const m = Object.assign({}, prefGet(GD_MAIN, GD_MAIN_L) || {}); if (m[g] === id) return; m[g] = id; prefSet(GD_MAIN, GD_MAIN_L, m); }

        /* 🚛 문구 버리기 → 바로 영구 삭제 (js/bin.js · 도련 11-11 · 📱 문구함 서랍 · 👝 보관함 · 🪑 책상 문구함 모두 여기로) */
        const gdBinName = id => String((((window.prodList ? prodList('문구') : []).find(v => v.id === id) || {}).P || {}).이름 || '');   // 상품 이름 그대로
        async function gdBin(id, quiet) {                                      // quiet = 묻기 · 알림 없이 (🗄️ 문구함 고르는 창이 한 번에 물어요 · js/deskgd.js dkwBinGo · 1420)
            const all = (gdOwnList() || []).filter(x => x.id === id); if (!all.length) return false;
            const o = all.slice().reverse().find(x => !x.g) || all[all.length - 1], last = all.length === 1;   // 여럿이면 하나만 (나중에 받은 것부터 · 선물은 맨 나중에)
            const pen = !!(window.pkIsId && pkIsId(id));
            if (last && !pen && cabIsOn(id)) { if (!quiet) showMsg('페이지에 꺼내 둔 것은 버릴 수 없어요.<br><small>먼저 문구함에 넣어 주세요</small>'); return false; }
            if (!quiet && (!window.binAsk || !await binAsk(gdBinName(id) + (last ? '' : ` 하나 (${all.length}개 중)`)))) return false;
            prefSet(GD_OWN, GD_OWN_L, (gdOwnList() || []).filter(x => x.u !== o.u).map(gdRec));
            if (!pen && last) { const g = cabGOf(id); if (gdMain(g) === id) gdMainSet(g, gdFirst(g, cabOwn(g))); }
            await binAdd({ k: 'gd', id: o.u, o: Object.assign(gdRec(o), o.g ? { g: 1 } : {}) });   // 🎁 선물이었는지도
            gdBinAfter();
            if (!quiet) binTold('');
            return true;
        }
        function gdBinAfter() { if (window.pcRefill) pcRefill(); if (window.dkwDeskSoon) dkwDeskSoon(); }   // ✏️ 펜꽂이 · 🪑 책상 문구 다시
        (window.BIN_PRE = window.BIN_PRE || {}).gd = {
            name: e => '✏️ ' + gdBinName((e.o && e.o.id) || e.id),
            restore: e => {
                const L = gdOwnList() || [], o = Object.assign({ u: e.o.u || e.o.id }, e.o);
                if (L.some(x => x.u === o.u)) return;                             // 이미 있어요 (같은 하나)
                L.push(o); prefSet(GD_OWN, GD_OWN_L, L.map(gdRec));
                gdBinAfter();
            },
            purge: e => { if (!e.o.g && e.o.c) { const C = gdColl(e.o.id || e.id); if (C) return collRemove(C, e.o.c); } }
        };
        window.gdBin = gdBin;

        /* 🏪 기본상품점 '문구' (js/basket.js) : 모든 디자인 · 받기 = 'have' (이미 있어요) / 'ok' */
        const GD_OFF = new Set();                                              // 🧁 숨긴 문구 = 샵에서만 빠져요 (gdBuild)
        function gdBuild() {                                                   // 🧁 문구 목록 = 서버 상품 그대로 (js/prod.js)
            const L = window.prodList ? prodList('문구') : [];
            Object.keys(GD).forEach(k => delete GD[k]); CLIPS.length = 0; GD_STARTER.length = 0; GD_OFF.clear();
            L.forEach(x => {
                const P = x.P || {};
                if (['tweez', 'punch', 'tape', 'scissors', 'clip'].includes(P.문구종류)) {   // 📐 페이지에 놓일 크기 · 쓰는끝 (그림 px → 크기 상자 · js/gdpic.js) · 이름 · 하나라도 없으면 안 나와요 (🧁 상품공방이 검수)
                    const pic = window.gdPic && gdPic(x.id), tip = window.gdPicTip && gdPicTip(pic);
                    if (!tip || (P.문구종류 === 'clip' && !x.id.startsWith('clip-'))) { console.warn('🧁 문구 속성이 모자라요 :', x.id); return; }
                    GD[x.id] = { g: P.문구종류, n: String(P.이름 || '').trim() || '문구', w: pic.size[0], h: pic.size[1], hx: tip[0], hy: tip[1] };
                    if (P.문구종류 === 'clip') CLIPS.push([gdSuf(x.id), String(P.이름 || '').trim() || '집게']);
                }
            });
            L.forEach(x => { if (x.P.처음받기) GD_STARTER.push(x.id); if (x.P.숨김) GD_OFF.add(x.id); });
        }
        gdBuild();
        if (window.prodHook) prodHook(() => { gdBuild(); if (window.pkReset) pkReset(); if (window.pcRefill) pcRefill(); if (window.dkwDeskSoon) dkwDeskSoon(); });   // 📦 내 실물이 바뀌면 문구 다시 (js/mine.js)
        const gdShopList = () => GD_CAB.flatMap(([g, kind]) => cabAll(g).filter(id => !GD_OFF.has(id)).map(id => ({ id, g, kind, name: cabName(id), art: cabArt(id) }))).concat(window.pkShopList ? pkShopList() : []);   // + ✏️ 필기구 (도련 10-31 · js/pencase.js)
        function gdGive(id, force, from) {                                    // from = 상품 분류 (없으면 무료 basic · 📥 공유 = share · 도련 11-09)                                          // 'have' = 이미 있어요 (묻고 나서 force = 하나 더 · 도련 11-07 현실처럼)
            const L = gdOwnList() || [], had = L.some(o => o.id === id); if (had && !force) return 'have';
            const pen = !!(window.pkIsId && pkIsId(id));
            if (!pen && !cabAllIds().includes(id)) return 'no';
            const o = Object.assign({ u: gdNewU(id), id }, from && from !== 'basic' ? { from } : {}); L.push(o); prefSet(GD_OWN, GD_OWN_L, L.map(gdRec));
            gdFileAdd(o, from || 'basic').then(() => { if (!o.c) return; const now = gdOwnList() || []; const t = now.find(x => x.u === o.u); if (t) { t.c = o.c; prefSet(GD_OWN, GD_OWN_L, now.map(gdRec)); } });   // 🗂 문구 폴더에 파일 하나
            if (pen && !had && window.pkAdd) pkAdd(id);                        // ✏️ 펜꽂이에도 (처음 것만)
            if (document.getElementById('gdCabModal') && document.getElementById('gdCabModal').style.display !== 'none') gdCabRender();
            return 'ok';
        }

        window.gdFilesFill = gdFilesFill; window.gdOwnList = gdOwnList; window.gdSetList = gdSetList; window.gdShopList = gdShopList; window.gdGive = gdGive;
        window.gdTwz = () => gdIsTwz(gdHeld) || (!!twzAutoId() && !gdHeld && !(window.pinBusy && pinBusy())); window.twzCan = twzCan; window.twzAutoId = twzAutoId; window.twzHandOk = twzHandOk;
        window.twzHeld = () => gdIsTwz(gdHeld); window.gdTwzId = () => gdIsTwz(gdHeld) ? gdHeld : gdMain('tweez');

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['gdown'] = true;
