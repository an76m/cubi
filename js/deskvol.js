/* 말랑달콤 다이어리 - js/deskvol.js
   📔 책상 위 다이어리 권 (자리 · 모습 · 그림 · 권 모습 창 · 이름표 · 🧺 책 바구니 확대)
   📂 js/desk.js 에서 나눴어요 (도련 12-05 · 효율 정리 2단계 · 내용은 그대로) · desk.js 바로 뒤에 읽어요 (index.html) · 책상 공통(DK · dkCat · dkDef …)은 desk.js */

        /* 📔 책상 위 다이어리 : 톡 = 그 자리에서 떠올라 화면 가운데로 · 책상 빈 곳 톡 = 접혀서 제자리로 (js/drive.js) · 그림 = .dk-vol 틀 하나 (아래 dkVolsPaint) */
        let deskAnim = false;                                                     // 떠오르기 · 내려놓기 움직이는 중
        const DK_TILT = MK.DESK_TILT;                                             // 눕힌 각도 (js/maker.js 한 곳 · css --dk-tilt)
        const dkOpenNow = () => isCoverOpen;
        const dkVisEl = (bk, ip, cv) => dkOpenNow() ? (bk.classList.contains('dy-one') ? bk : ip) : cv;   // 펼침 = 두 쪽(한 쪽씩 보기면 책 자리) · 접힘 = 겉표지
        /* 🏷️ 라벨 (도련 10-29) : 사용자가 알아서 붙여요 · 켜기/끄기 · 글 · 글꼴 · 글 색 · 라벨 색 · 크기 · 세로쓰기 · 자리 (모습마다 따로 : 📚 책등 / 📔 앞면) · 🛠 꾸미기에서만 */
        const DKY_LB0 = { on: false, m: 't', ic: '', t: '', f: 'sys', c: '#8a2f58', bx: true, bg: '#fffaf3', ol: false, oc: '#ffffff', side: { x: .5, y: .3, s: 1, v: 1 }, front: { x: .5, y: .78, s: 1, v: 0 } };
        const DKY_TC = ['#8a2f58', '#5b3f4a', '#c8457a', '#7a5bb8', '#3d7fc4', '#2f8a5a', '#d08a2a', '#ffffff'];   // 🏷 이름표 색 (글 · 라벨 · 아웃라인 · dknHtml)
        const DKY_BC = ['#fffaf3', '#ffd3e2', '#e6dcf8', '#d6ecfb', '#dff4e7', '#fff1c4', '#5b3f4a', '#8a2f58'];
        const DKY_OC = ['#ffffff', '#5b3f4a', '#8a2f58', '#ffd3e2', '#fff1c4', '#d6ecfb', '#2a2a2a', '#d08a2a'];
        const dkyLb = st => { const L = Object.assign({}, DKY_LB0, (st && st.lb) || {}); L.side = Object.assign({}, DKY_LB0.side, L.side || {}); L.front = Object.assign({}, DKY_LB0.front, L.front || {}); return L; };
        const dkyFace = p => p === 'side' ? 'side' : 'front';
        /* 📔 책상 위 다이어리 자리 · 모습 (도련 10-29) : 📚 꽂기(옆모습 · 책등) · 📔 세우기(앞모습) · 🛏 눕히기
           - 🛠 책상 꾸미기에서만 끌어 옮기고 · 톡 = 모습 고르기 · ✔ 완료 때 저장 (✕ 취소 = 그대로) · 평소에는 누르면 떠올라요 (넣으면 고른 모습 그대로 돌아가요)
           - 'diary_desk_dy' { x, y : 책상 그림 px (바닥 가운데) · p : side · front · lay } (배치.json · js/drive.js DESK_KEYS)
           - 처음 = 서랍장 왼쪽 옆에 📚 꽂기 */
        const DKY_KEY = 'diary_desk_dy', DKY_LOCAL = 'malang_desk_dy';   // 세우면 실제 A6 크기쯤 (파일꽂이와 어울리게)
        const dkyDef = () => ({ x: 1373, y: 870, p: 'front' });                 // 📔 처음 = 앞을 보고 세워요 (도련 10-31 · 다꾸러가 바꾸기 전까지)
        function dkyGet() {                                                       // 펼쳐 둔 권의 자리 (권마다 따로 · 아래 📔 책상 = 다이어리 보관소)
            const c = dkyCur(), M = dkyMap();
            if (c && DK.volEdit) return dkvPos(c);                                 // 🛠 꾸미는 동안 = 고치는 중인 자리
            return c ? dkyPosOf(c) : dkyOk(M._) ? M._ : dkyDef();                  // _ = 날짜형이 아닌 다이어리를 펼쳐 둔 때
        }
        /* ═══ 📔 책상 = 다이어리 보관소 (도련 10-30 : 현실처럼 받은 다이어리는 모두 책상에) ═══
           - 모든 권 = .dk-vol 틀 하나 (펼쳐 볼 권 = .cur · 그 권 색 · 해 이름판 · 이름표) · #deskDiary = 안 보이는 자리 표시만
           - 자리 = 권마다 'diary_desk_dy' {권 id: {x, y : 바닥 가운데 · p : side · front · lay · lb · lz}} · 자리가 없는 권은 기본 다이어리 옆에 책등으로 줄지어 꽂혀요 (잃어버리지 않게)
           - 평소 다이어리 권 톡 = 그 권 펼치기 · 🛠 꾸미기 = 끌어 옮기기 · 톡 = 모습 (📚 꽂기 · 📔 세우기 · 🛏 눕히기) · 바구니 · 받침 위도 소품처럼 (dkLayers)
           - 🛍️ 봉투의 새 다이어리 카드 = 끌어 놓은 자리에 그 권 · 📔 보관소 창은 뒤에서만 (📱 폰 · 못 찾을 때 · 🛠 다이어리 메뉴 '📔 보관소') · 📦 소품함에는 안 들어가요 */
        /* 📏 책상 위 권 = 종이 규격 × 28% (도련 12-29 · 예전 20% · 식 = js/maker.js MK.deskVol · 🛠 상품공방 책상 테스트와 같은 식) */
        const dkvMm = b => { const d = b && b.t === 'dy' ? (window.dyyDesign && dyyDesign(b)) : b; if (Array.isArray(d && d.mm)) return d.mm; return MK.mmOf(d && d.mm) || [105, 148]; };   // 📏 다이어리 · 📒 🤍 스티커첩 = 그 상품 규격 (js/basket.js abDeskList mm)
        const dkvF = () => MK.MMPX * MK.DESK_K;                                  // 책상 1mm = 몇 px
        const dkvLk = MK.deskLk;                                                  // 🛏 눕힌 그림 줄인 비율
        const dkvSz = (b, p) => MK.deskVol(dkvMm(b), p);                          // 그 권 · 그 모습의 크기 (책상 px)
        const dkvCol = c => { const k = DY_COL[c]; return k ? ['', k.border, k.accent] : ['', '#ffb6c1', '#ff6b81']; };   // 🧁 그 권 디자인의 색 (js/app.js · 디자인 속성이 없으면 분홍으로 보여만 줘요)
        const dkyCur = () => { if (typeof dkType === 'function' && dkType()) { const n = typeof dyNow === 'function' ? dyNow() : null; return n && n.my ? n.id : ''; } return (window.dyyBookId ? dyyBookId() : '') || ''; };   // 📓 🗂️ 페이지 다이어리를 펼쳐 둔 때 = 그 권 (도련 11-06)
        /* 🪑 마지막으로 고른 다이어리 = 늘 책상 가운데에 눕혀요 (도련 12-30 '항상 최신 다이어리를 중앙에서 편하게') · 가운데 있던 다이어리는 고른 다이어리가 있던 자리로 (서랍 속이었으면 그 서랍 칸으로) = 자리만 서로 바꿔서 진열은 그대로
           - 저장 = 'diary_desk_seat' { c : 가운데에 누운 권, m : { 권 : 바뀐 자리 } } → 다이어리를 바꿀 때 어차피 올라가는 기록 파일에 같이 (배치 파일은 안 올려요 = 요청이 안 늘어요)
             · 배치(diary_desk_dy)를 저장할 일이 생기면 (🛠 꾸미기 · 서랍 …) 그때 m 을 배치에 합치고 비워요 (dkyPut) */
        const DKS_KEY = 'diary_desk_seat', DKS_LOCAL = 'malang_desk_seat', DKY_MID = { x: 960, y: 976, p: 'lay', lz: 99 };   // lz 99 = 겹친 것보다 늘 앞 (누르기 편하게)
       
        const dkSeatGet = () => { const v = typeof prefGet === 'function' ? prefGet(DKS_KEY, DKS_LOCAL) : null; return v && typeof v === 'object' ? v : {}; };
        const dkyHold = () => dkSeatGet().c || dkyCur();                         // 가운데에 누운 권
        const dkSeatOn = (o, s) => { const k = Object.assign({}, o && typeof o === 'object' ? o : {}); ['x', 'y', 'p', 'lz', 'in'].forEach(f => delete k[f]); return Object.assign(k, s); };
        const dkyMap = () => {
            const v = typeof prefGet === 'function' ? prefGet(DKY_KEY, DKY_LOCAL) : null, M = v && typeof v === 'object' && !('x' in v) ? v : {}, m = dkSeatGet().m;
            if (m) Object.keys(m).forEach(id => { M[id] = dkSeatOn(M[id], m[id]); });
            return M;
        };
        function dkyPut(M) {                                                      // 배치 저장은 모두 여기로
            if (typeof prefSet !== 'function') return;
            const S = dkSeatGet(); prefSet(DKY_KEY, DKY_LOCAL, M);
            if (S.m && Object.keys(S.m).length) prefSet(DKS_KEY, DKS_LOCAL, { c: S.c });
        }
        const dkyMid = v => dkyOk(v) && v.p === 'lay' && Math.abs(v.x - DKY_MID.x) < 60 && Math.abs(v.y - DKY_MID.y) < 60;
        function dkSeat() {                                                       // 고른 권이 바뀌었으면 자리 바꾸기
            if (DK.edit || DK.seatWait || typeof drive === 'undefined' || !(drive.ready || drive.guest)) return;
            const c = dkyCur(), S = dkSeatGet(); if (!c || S.c === c || dkBagged().includes(c)) return;
            const have = dkvEvery().filter(b => b.t === 'dy' || b.t === 'pg').map(b => b.id); if (!have.includes(c)) return;
            const M = dkyMap(), m = Object.assign({}, S.m), v = M[c];
            const used = Object.keys(M).filter(id => id !== c && dkyOk(M[id]) && !dkyMid(M[id])).map(id => M[id]);
            const free = () => { for (let k = 1; k < 400; k++) { const r = dkyRow(k); if (!used.some(p => Math.abs(p.x - r.x) < 40 && Math.abs(p.y - r.y) < 40)) { used.push(r); return r; } } return dkyRow(1); };
            let seat = v && v.in ? { in: v.in, p: v.p } : dkyOk(v) && !dkyMid(v) ? Object.assign({ x: v.x, y: v.y, p: v.p }, v.lz ? { lz: v.lz } : {}) : null;
            have.filter(id => id !== c && (id === S.c || dkyMid(M[id])) && !(M[id] && M[id].in && id !== S.c)).sort((a, b) => (b === S.c) - (a === S.c)).forEach(id => { m[id] = seat || free(); seat = null; });
            m[c] = Object.assign({}, DKY_MID);
            prefSet(DKS_KEY, DKS_LOCAL, { c, m }); if (window.dkSeeSoon) dkSeeSoon();
        }
        function dkSeatDone() { if (!DK.seatWait) return; DK.seatWait = false; dkDeskBooks(); }   // 다 떠오른 뒤 (바탕 뒤에서 조용히)
        const dkyOk = v => v && isFinite(+v.x) && isFinite(+v.y) && ['side', 'front', 'lay'].includes(v.p);
        const dkvBooks = () => window.dyyBooks ? dyyBooks() : [];
        /* 📓 🗂️ 페이지노트 · 페이지바인더도 책상에 (도련 11-06 · '내가 만든' 칸의 권 · 톡 = 그 권 펼치기) */
        const dkvPages = () => (window.dmkAll ? dmkAll() : []).map(d => ({ t: 'pg', id: d.id, g: d.g, k: d.k, mm: d.mm, col: [d.c, (d.cols && d.cols.강조색) || d.c], pid: d.pid || '' }));
        /* 📒 스티커 바인더 · 🤍 이형지북도 책상에 (도련 10-30) : js/basket.js abDeskList 로 읽어 둔 것 (DK.albs) · 톡 = 그 종류 창에서 그 책 */
        /* 🛍️ 가게에서 산 다이어리 · 스티커첩 = 봉투 속 (도련 10-30 : 꺼내 놓기 전엔 책상에 없어요) · 'diary_desk_dy' 의 _bag = [id] · 꺼내 놓으면 빠져요 (dkvPlace) */
        const dkBagged = () => { const b = dkyMap()._bag; return Array.isArray(b) ? b : []; };
        /* 🎁 처음 선물 권 자리 (도련 11-06 · 상품공방 '처음책상' { x, y, p: side · front · lay } · 앱은 그대로) : 자리가 없으면 🛍️ 봉투에 (꺼내 놓을 때까지 책상에 없어요)
           L = [{ id, spot, n : 이름, al : 스티커첩, k : 그 종류 }] · js/dyyear.js dyyGift · js/dymaker.js dmkStarter · js/basket.js bkStarterTools */
        const dkySpot = v => v && typeof v === 'object' && isFinite(+v.x) && isFinite(+v.y) && v.x !== '' && v.y !== '' && ['side', 'front', 'lay'].includes(v.p) ? { x: Math.round(+v.x), y: Math.round(+v.y), p: v.p } : null;
        function deskVolInit(L) {
            if (typeof prefSet !== 'function' || !Array.isArray(L) || !L.length) return;
            const M = dkyMap(), bag = [];
            L.forEach(o => { const s = dkySpot(o.spot); if (s) M[o.id] = s; else { M._bag = (Array.isArray(M._bag) ? M._bag : []).filter(x => x !== o.id).concat([o.id]); bag.push(Object.assign({ k: o.al ? o.k : 'tool', n: String(o.n || '').slice(0, 30), b: o.id }, o.al ? { al: 1 } : {})); } });
            dkyPut(M); if (window.dkSeeSoon) dkSeeSoon();
            if (bag.length) deskBagAdd(bag);
            dkDeskBooks(true);
        }
        window.deskVolInit = deskVolInit;
        function dkBagHold(id) { const M = dkyMap(); M._bag = dkBagged().filter(x => x !== id).concat([id]); dkyPut(M); if (window.dkSeeSoon) dkSeeSoon(); }   // 🔍 봉투로 = 투명 칸에서도 빠져요
        window.dkBagHold = dkBagHold;
        const dkvEvery = () => { const bg = dkBagged(); return dkvBooks().map(b => Object.assign({ t: 'dy' }, b)).concat(dkvPages(), (DK.albs || []).map(a => Object.assign({}, a))).filter(x => !bg.includes(x.id)); };   // 봉투 밖 모든 권 (🗄️ 서랍 속 포함)
        const dkvAll = () => { const c = dkyCur(), M = dkyMap(); return dkvEvery().filter(x => x.id === c || dkyOk(M[x.id])); };   // 책상 위 = 배치.json 에 책상 자리가 있는 권만 (도련 11-20 · 저장 정리 : 권이 아주 많아도 · 나머지 = 📔 보관소 · 🗄️ 서랍 · 펼쳐 쓰는 권은 늘 책상에)
        const dkvOf = id => dkvEvery().find(x => x.id === id);   // 그 권 (책상 위가 아니어도 · 보관소 · 서랍에서 펼칠 때도 · 1352)
        function dkyPosOf(id) {                                                   // 그 권 자리 (없으면 줄지어 꽂힌 자리)
            const M = dkyMap(); if (id === dkyHold()) return dkSeatOn(M[id], DKY_MID);   // 🪑 늘 가운데 눕혀요
            if (dkyOk(M[id])) return M[id];
            const L = dkvAll().filter(b => !dkyOk(M[b.id])), k = Math.max(0, L.findIndex(b => b.id === id));
            return dkyRow(k);
        }
        const dkyRow = k => !k ? { x: DESK_W / 2, y: 976, p: 'lay' }                // 🛏 처음 = 첫 권은 책상 가운데 앞에 눕혀요 (도련 11-03 · 떠 있던 다이어리를 내려놓으면 여기)
            : { x: 1373 - (Math.round(105 * dkvF()) + 10) * (k - 1), y: 870, p: 'front' };   // 다른 권 = 앞을 보고 나란히 (도련 10-31)
        const dkvName = b => b.t === 'pg' ? String(b.g || '') : b.t === 'bd' || b.t === 'rl' ? `${b.lb || DKH_NAMES[b.k] || ''} ${b.t === 'bd' ? '바인더' : '이형지북'}` : (window.dyyTitle ? dyyTitle(b) : b.id);
        const dkvIc = b => b.t === 'bd' ? '📒' : b.t === 'rl' ? '🤍' : b.t === 'pg' ? (b.k === '노트' ? '📓' : '🗂️') : '📔';
        const dkvPos = id => { const v = (DK.volEdit && DK.volEdit[id]) || dkyPosOf(id); return id === dkyHold() ? dkSeatOn(v, DKY_MID) : v; };
        /* 📕 작은 책 표지 = 천 결(무늬 w · q)을 연하게 (도련 12-28 시안 121 : 그대로 줄이면 촘촘한 그물처럼 보여요) · 표지.svg 를 한 번 받아 이 기기 메모리에만 · 못 받으면 원래 표지 그대로 */
        const DKV_SOFT = new Map();
        function dkvSoft(el) {
            const v = el.style.getPropertyValue('--dyv-img'), m = /url\(["']?([^"')]+)["']?\)/.exec(v); if (!m) return;
            const u = m[1]; if (/\.webp$|^blob:/.test(u)) return;                 // 🧥 커버 = 사진 같은 그림 그대로
            const put = n => { if (n) el.style.setProperty('--dyv-img', v.replace(u, n)); };
            const got = DKV_SOFT.get(u); if (typeof got === 'string') { put(got); return; }
            const p = got || fetch(u).then(r => r.ok ? r.text() : '').then(t => {
                const n = t.replace(/<pattern id="[wq]"[\s\S]*?<\/pattern>/g, s => s.replace(/opacity="([\d.]+)"/g, (_, o) => `opacity="${(o * .38).toFixed(3)}"`));
                const r = t && n !== t ? URL.createObjectURL(new Blob([n], { type: 'image/svg+xml' })) : ''; DKV_SOFT.set(u, r); return r;
            }).catch(() => { DKV_SOFT.delete(u); return ''; });
            if (!got) DKV_SOFT.set(u, p);
            p.then(put);
        }
        /* 📔 권 그림 하나 (책상 위 · 🗄️ 서랍 속 같은 틀 · js/deskbook.js) : v = { x, y, p, lb } */
        function dkvMake(b, v, isCur) {
            const [w, h] = dkvSz(b, v.p), C = b.col ? ['', b.col[0], b.col[1]] : dkvCol(b.c);
            const el = document.createElement('div'); el.className = 'dk-vol p-' + v.p + (window.abUpHas && abUpHas(b.id) ? ' up' : '') + (b.t === 'pg' ? (b.k === '노트' ? ' note pg' : ' pg') : b.t !== 'dy' ? ' alb ' + b.t : '') + (b.t === 'dy' && window.dyyIsNote && dyyIsNote(b) ? ' note' : '') + (isCur ? ' cur' : ''); el.dataset.b = b.id; el.setAttribute('role', 'button'); el.title = `${dkvIc(b)} ${dkvName(b)}`;
            Object.assign(el.style, { left: Math.round((v.x || 0) - w / 2) + 'px', top: Math.round((v.y || 0) - h) + 'px', width: w + 'px', height: h + 'px' }); el.style.setProperty('--sy', dkvMm(b)[1] / 148); el.style.setProperty('--lk', dkvLk()); el.style.setProperty('--dkz', MK.DESK_Z);   // 📏 실제 비율 · 🛏 눕힌 그림 줄인 비율
            el.style.setProperty('--dy-c', C[1]); el.style.setProperty('--primary-accent', C[2]);
            { const pid = b.t === 'dy' ? b.c : b.t === 'pg' ? b.pid : ''; if (pid && window.dyFaceCss) el.style.setProperty('--dyv-img', dyFaceCss(pid, 'px')); else if (b.face) el.style.setProperty('--dyv-img', b.face); }
            const ck = (b.t === 'dy' || b.t === 'pg') && window.ckOf ? ckOf(b.id) : null;   // 🧥 씌운 커버 (js/dycase.js)
            if (ck) { el.classList.add('ck'); [['--dyv-img', ck.css], ['--dy-c', ck.c], ['--primary-accent', ck.o], ['--ck-st', ck.st], ['--ck-sw', ck.sw.toFixed(2)], ['--ck-sr', ck.sr.toFixed(4)]].forEach(([k, q]) => el.style.setProperty(k, q)); }   // 📒 🤍 스티커바인더 · 이형지북 = abDeskList face   // 📁 그 상품의 표지.svg (도련 11-18)
            dkvSoft(el);                                                           // 📕 작은 책 = 결을 연하게
            const D = (b.t === 'dy' && window.dyyDesign && dyyDesign(b)) || {};
            const Lk = window.dyLook ? dyLook(b.t === 'dy' ? b.c : b.pid) : null;   // 📐 책 모양 값 = 표지 상품 '책모양' (js/app.js · 도련 12-10)
            if (Lk) { const px = (k, v) => { if (isFinite(+v) && v !== '' && v != null) el.style.setProperty(k, +v + 'px'); }; px('--dyv-lw', Lk.선굵기); px('--dyv-sp', Lk.책등너비); px('--dyv-pt', Lk.종이두께); px('--dyv-nf', Lk.이름판글씨); if (Array.isArray(Lk.모서리)) { px('--dyv-r1', Lk.모서리[0]); px('--dyv-r2', Lk.모서리[1]); } if (/^#[0-9a-f]{6}$/i.test(Lk.이름판바탕 || '')) el.style.setProperty('--dyv-nb', Lk.이름판바탕); }
            const lb = b.t === 'dy' ? b.y : b.t === 'pg' ? (b.k === '노트' ? '📓' : '🗂️') + (v.p === 'side' ? '' : ' ' + htmlEsc(String(b.g || '').slice(0, 6))) : (b.t === 'bd' ? '📒' : '🤍') + (v.p === 'side' ? '' : ' ' + htmlEsc(String(b.lb || DKH_NAMES[b.k] || '').slice(0, 6)));   // 📒 🤍 = 아이콘 + 종류(이름표)
            const ft = ck ? (v.p === 'side' ? `<b>${lb}</b>` : (b.t === 'dy' && ck === (window.ckBnd && ckBnd(b.c)) ? MK.yearSvg(D.yr, b.y) : '') + '<i class="dv-st"></i>') : b.t === 'dy' && v.p !== 'side' ? MK.yearSvg(D.yr, b.y) : `<b>${lb}</b>`;   // 🔢 날짜형 앞모습 = 표지에 새긴 숫자 그대로 (없으면 없어요) · 책등 = 해 이름판
            el.innerHTML = (v.p === 'lay' ? '<i class="dv-pg"></i>' : '') + `<i class="dv-cv">${ft}${v.p !== 'side' && window.ckClear && ckClear(b.id) ? '<i class="dv-vn"></i>' : ''}</i>`; { const q = el.querySelector('.dv-vn'); if (q) q.style.background = ckClear(b.id).ov; }   // 🧥 씌운 투명커버
            const L = dkyLb(v), fc = dkyFace(v.p);                                // 🏷 그 권 이름표 (펼쳐 둔 권과 같은 이름표 · 책등 / 앞면 따로)
            if (L.on && (L.t || L.m === 'i' || DK.edit)) { el.querySelector('.dv-cv').appendChild(dknBuild(Object.assign({}, L, L[fc]), { t: '이름표', ic: dkvIc(b) }, 'dky-lb ' + fc)); el.classList.add('has-lb'); }
            return el;
        }
        function dkVolsPaint() {
            const st = document.getElementById('deskStage'); if (!st) return;
            st.querySelectorAll('.dk-vol').forEach(x => x.remove());
            const cur = dkyCur(), at = st.querySelector('.dk-diary');
            dkvAll().forEach(b => {                                               // 📔 모든 권 = 이 틀 하나 (펼쳐 볼 권도 · .cur · 새로 그리지 않기 · 도련 10-30)
                const el = dkvMake(b, dkvPos(b.id), b.id === cur);
                if (DK.volSel === b.id) el.classList.add('pose-on');
                if (window.krVol) krVol(el, b.id);                                 // 🔑 달린 키링 (js/dykey.js)
                if (window.accVol) accVol(el, b.id);                               // 🎗️ 두른 밴드 · 📌 🧵 단 뱃지 · 와펜 (js/dyacc.js)
                el.addEventListener('pointerdown', ev => dkvDown(ev, el));
                st.insertBefore(el, at);
            });
            dkLayers();
        }
        /* 권 자리 바꾸기 (🛠 꾸미는 동안 = DK.volEdit · ✔ 완료 때 저장) */
        function dkvSet(id, v) { if (DK.volEdit) DK.volEdit[id] = Object.assign({}, dkvPos(id), v); }
        const dkvFromEl = el => { const x = parseFloat(el.style.left) + parseFloat(el.style.width) / 2, y = parseFloat(el.style.top) + parseFloat(el.style.height); return { x: Math.round(x), y: Math.round(y) }; };
        function dkvDown(ev, el) {
            if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
            const id = el.dataset.b, x0 = ev.clientX, y0 = ev.clientY, s = DK.s || 1, v0 = dkvPos(id); let moved = false, carried = false;
            if (DK.edit) deskSelect(null);
            const mid = DK.edit && id === dkyHold();                              // 🪑 가운데 누운 권 = 끌어도 그대로 (이름표만)
            const mv = e => {
                if (e.pointerId !== ev.pointerId) return;
                if (!DK.edit) {                                                   // ✋ 평소 = 끌어서 🗄️ 서랍장에 넣기 (도련 11-20 · 문구처럼 · js/deskbook.js) · 자리 옮기기는 🛠 꾸미기에서만
                    if (carried || !dkFar(x0, y0, e) || !window.dkCarry || !window.dbkDrop || document.documentElement.classList.contains('desk-show')) return;
                    carried = true; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
                    dkCarry(el, e, (x, y) => dbkDrop(id, x, y)); return;
                }
                if (mid) return;
                const dx = (e.clientX - x0) / s, dy = (e.clientY - y0) / s; if (!moved && Math.hypot(dx, dy) < 5) return;
                if (!moved) { moved = true; el.classList.add('lift'); dkvMenu(null); }
                const x = Math.round(Math.max(40, Math.min(DESK_W - 40, v0.x + dx))), y = Math.round(dkBoxFloor(x, Math.max(138, Math.min(1068, v0.y + dy)), null));
                const w = parseFloat(el.style.width), h = parseFloat(el.style.height); el.style.left = Math.round(x - w / 2) + 'px'; el.style.top = Math.round(y - h) + 'px'; dkLayers();
            };
            const up = e => {
                if (e.pointerId !== ev.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.classList.remove('lift');
                if (e.type === 'pointercancel') return;
                if (!DK.edit) { if (!dkFar(x0, y0, e)) dkVolOpen(id); return; }   // 평소 톡 = 그 권 펼치기
                if (moved) { dkvSet(id, dkvFromEl(el)); dkVolsPaint(); dkvMenu(null); } else dkvMenu(id);
            };
            addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
        }
        /* 🛠 다이어리 권 모습 창 (펼쳐 둔 권의 📔 모습 창과 같은 모양) */
        function dkvMenu(id) {
            let m = document.getElementById('dkVolMenu');
            document.querySelectorAll('.dk-vol.pose-on').forEach(x => x.classList.remove('pose-on'));
            DK.volSel = id && DK.edit ? id : null;
            if (!id || !DK.edit) { if (m) m.hidden = true; dkvLbPanel(false); dkSelPaint(); return; }
            if (!m) { m = document.createElement('div'); m.id = 'dkVolMenu'; m.className = 'dkv-menu'; document.body.appendChild(m); m.addEventListener('pointerdown', e => e.stopPropagation());
                addEventListener('pointerdown', e => { if (!m.hidden && !e.target.closest('#dkVolMenu, .dk-vol, .dky-lbp, #dknEmoWin')) dkvMenu(null); }, true); }
            const b = dkvOf(id), el = document.querySelector(`.dk-vol[data-b="${id}"]`); if (!b || !el) return;
            const p = dkvPos(id).p, bx = dkItemBox(el), bo = bx && DK.items.find(x => x.u === bx.dataset.u);
            m.innerHTML = `<b class="dkt-hd"><span class="dkt-chip">${dkvIc(b)} ${b.t === 'dy' ? '다이어리' : '스티커첩'}</span>${dkvName(b)}${bo ? `<small>🧺 ${htmlEsc(dkName(bo))} 안</small>` : ''}</b>`
                + (id === dkyHold() ? `<small class="dkv-mid">마지막으로 고른 다이어리는 늘 가운데에 누워 있어요</small><button type="button" class="dky-lbb" onclick="dkvLbPanel('${id}')">🏷 이름표</button>` : [['side', '📚 꽂기'], ['front', '📔 세우기'], ['lay', '🛏 눕히기']].map(([k, n]) => `<button type="button" class="${p === k ? 'on' : ''}" onclick="dkvPose('${id}','${k}')">${n}</button>`).join('')
                + `<button type="button" class="dky-lbb" onclick="dkvLbPanel('${id}')">🏷 이름표</button><button type="button" onclick="dkvLayer('${id}',1)">⬆ 앞으로</button><button type="button" onclick="dkvLayer('${id}',-1)">⬇ 뒤로</button>`);   // 펼쳐 둔 권 메뉴와 같게 (도련 10-30)
            const r = el.getBoundingClientRect(); m.style.left = (r.left + r.width / 2) + 'px'; m.style.top = Math.min(innerHeight - 110, r.bottom + 14) + 'px'; m.hidden = false;
            el.classList.add('pose-on'); dkSelPaint();
        }
        function dkvPose(id, p) { dkvSet(id, { p }); dkVolsPaint(); dkvMenu(id); const pn = document.getElementById('dkvLbPanel'); if (pn && !pn.hidden) dkvLbPanel(id); }
        function dkvLayer(id, d) {                                                // ⬆ ⬇ (펼쳐 둔 권 dkyLayer 와 같게 · 겹친 것만 세어요)
            const v = dkvPos(id), lz = (v.lz || 0) + d; dkvSet(id, { lz }); dkLayers();
            const el = document.querySelector(`.dk-vol[data-b="${id}"]`), got = (DK.lzDone && el && DK.lzDone.get(el)) || 0; dkvSet(id, { lz: got || undefined }); dkLayers();
        }
        /* 🏷 그 권 이름표 창 (펼쳐 둔 권 · 소품과 같은 창 dknHtml) */
        function dkvLbPanel(id) {
            let pn = document.getElementById('dkvLbPanel');
            if (!id || !DK.edit) { if (pn) pn.hidden = true; return; }
            const opening = !pn || pn.hidden || pn.dataset.b !== id;              // 새로 열 때만 (켠 채로 쓰다 끈 것은 그대로)
            if (!pn) { pn = document.createElement('div'); pn.id = 'dkvLbPanel'; pn.className = 'dky-lbp'; document.body.appendChild(pn); pn.addEventListener('pointerdown', e => e.stopPropagation()); }
            const v = dkvPos(id), L = dkyLb(v), fc = dkyFace(v.p), b = dkvOf(id);
            if (opening && !L.on) { L.on = true; dkvSet(id, { lb: L }); dkVolsPaint(); }   // 🏷 이름표를 누르면 = 붙이기 켠 채로 열려요 (도련 11-25 · 끄면 떼어져요)
            pn.dataset.b = id;
            pn.innerHTML = dknHtml(Object.assign({}, L, L[fc]), 'dkvLbSet', 'dkvLbPanel(false)', `${b ? dkvIc(b) + ' ' + dkvName(b) + ' · ' : ''}${fc === 'side' ? '📚 책등' : '📔 앞면'} · 자리는 가로 · 세로로`, { t: '예 : 2026 · 일기', ic: b ? dkvIc(b) : '📔' });
            pn.hidden = false;
        }
        function dkvLbSet(k, v, live) {
            const pn = document.getElementById('dkvLbPanel'), id = pn && pn.dataset.b; if (!id || !DK.edit) return;
            const P = dkvPos(id), L = dkyLb(P), g = L[dkyFace(P.p)];
            if (k === 's' || k === 'x' || k === 'y') g[k] = +v; else if (k === 'v') g.v = v ? 1 : 0; else if (k === 'on' || k === 'bx' || k === 'ol') L[k] = !!v; else if (k === 't') L.t = String(v).slice(0, 20); else if (k === 'ic') L.ic = String(v).slice(0, 40); else L[k] = v;
            dkvSet(id, { lb: L }); dkVolsPaint(); if (!live) dkvLbPanel(id);
        }
        window.dkvLayer = dkvLayer; window.dkvLbPanel = dkvLbPanel; window.dkvLbSet = dkvLbSet;
        /* 📔 다이어리가 떠 있을 때 (방이 보여요) 책상의 다른 다이어리를 톡 (그 동안 책상은 눌리지 않아서 자리로 찾아요) */
        window.dkVolTapAt = (x, y) => {
            const L = [...document.querySelectorAll('#deskStage .dk-vol:not(.cur):not(.alb)')].filter(e => { const r = e.querySelector('.dv-cv').getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }).sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0));
            if (!L.length) return false; dkVolOpen(L[0].dataset.b); return true;
        };
        /* 평소 다이어리 권 톡 = 그 권 펼치기 (펼쳐 둔 권은 먼저 저장 · js/dyyear.js dyySelect) */
        function dkVolOpen(id) {
            const a = dkvOf(id), mine = a && (a.t === 'pg' || a.t === 'dy'), H = document.documentElement;
            if (mine && !deskAnim && !(typeof turn !== 'undefined' && turn) && id !== dkyCur()) {
                if (H.classList.contains('desk-show')) { if (window.dkCvOut) dkCvOut(); if (isCoverOpen) return; H.classList.remove('desk-show', 'dk-bgon'); }   // 떠 있던 권 = 가운데 자리로 · 고른 권이 떠올라요
                DK.seatWait = true;                                               // 🪑 고른 권이 제자리에서 떠오른 뒤에 자리를 바꿔요
            }
            if (a && a.t === 'pg') { if (deskAnim) return; if (dyNow().id !== id) dySet(id); dkDeskBooks(); requestAnimationFrame(() => deskOpenDiary()); return; }   // 📓 🗂️ 페이지 다이어리 = 그 권 펼치기 (도련 11-06)
            if (a && a.t !== 'dy' && !a.k) { if (window.abOpenFree) abOpenFree(a.t, a.id); return; }   // 📥 종류 없는 책 = 빈 책 그대로 펼쳐 보기 · 넘기기 (도련 11-15 · 예전 = 안내만)
            if (a && a.t !== 'dy') { if (window.abOpenAt) abOpenAt(a.k, a.t, a.id); return; }   // 📒 🤍 = 그 종류 창에서 그 책 펼치기
            if (deskAnim || !window.dyySelect) return;
            if (id === dkyCur()) { deskOpenDiary(); return; }                       // 펼쳐 볼 권 = 바로
            dyySelect(id);                                                        // → dyyPaint → dkDeskBooks (펼쳐 둔 권이 바뀌어 자리도 바뀌어요)
            dkDeskBooks(); requestAnimationFrame(() => deskOpenDiary());
        }
        /* 펼쳐 둔 권 · 나머지 권 다시 그리기 (권이 바뀌거나 · 새로 받거나 · 버렸을 때 · js/dyyear.js dyyPaint) */
        /* 📒 🤍 책상 위 · 서랍 속 스티커첩 사본 (도련 11-20 · 저장 정리 3단계) : 그 권 자리 줄에 a = { t, k, lb, col, mm, face } (그림 그릴 것만 · 목록이 진짜)
             · 켤 때 = 이 사본으로 그려요 (스티커 폴더 _스티커첩.json 7 + 빈스티커첩 목록 = 8파일 안 읽어요) · 진짜 목록을 읽으면 (abDeskList) 사본을 맞춰요 (없어진 책 = 사본 지우기) */
        const DKA_KEYS = ['t', 'k', 'lb', 'col', 'mm', 'face'];
        const dkAlbCopies = () => { const M = dkyMap(); return Object.keys(M).filter(id => id !== '_bag' && M[id] && typeof M[id] === 'object' && M[id].a && typeof M[id].a === 'object').map(id => Object.assign({}, M[id].a, { id })); };
        function dkAlbSync(L) {
            const M = dkyMap(), have = new Map((L || []).map(x => [x.id, x])); let ch = false;
            Object.keys(M).forEach(id => {
                const e = M[id]; if (id === '_bag' || !e || typeof e !== 'object') return;
                const x = have.get(id);
                if (!x) { if (e.a) { delete e.a; ch = true; } return; }                  // 없어진 책 = 사본도
                if (!(dkyOk(e) || e.in)) return;                                      // 책상 위 · 서랍 속만
                const a = {}; DKA_KEYS.forEach(k => { if (x[k] != null && x[k] !== '') a[k] = x[k]; });
                if (JSON.stringify(e.a || null) !== JSON.stringify(a)) { e.a = a; ch = true; }
            });
            if (ch) dkyPut(M);
        }
        function dkDeskBooks(alb) {
            if (!document.getElementById('deskStage')) return;
            dkSeat();                                                             // 🪑 고른 권 = 가운데 · 있던 권 = 그 자리로
            if (!DK.albReal) DK.albs = dkAlbCopies();                             // 📒 🤍 스티커첩 = 진짜 목록을 읽기 전엔 늘 배치 사본으로 (배치를 읽은 뒤 · 서랍장 파일을 읽은 뒤에도 맞게) (켤 때 스티커 폴더 8파일 안 읽어요 · 도련 11-20 저장 정리 3단계)
            if (!alb && !DK.albReal) { const M = dkyMap(); if (Object.keys(M).some(id => /^(sbd|rlb)-/.test(id) && M[id] && typeof M[id] === 'object' && (dkyOk(M[id]) || M[id].in) && !M[id].a)) alb = true; }   // 사본이 없는 책 (방금 놓은 책) = 진짜 목록을 한 번
            if (alb && window.abDeskList && !DK.albGet) { DK.albGet = true; abDeskList().then(L => { DK.albGet = false; DK.albReal = true; const was = JSON.stringify(DK.albs || null); DK.albs = L; dkAlbSync(L); if (was !== JSON.stringify(L)) dkVolsPaint(); }).catch(() => { DK.albGet = false; }); }   // 📒 🤍 진짜 목록 = 받거나 · 정리하거나 · 사본이 없을 때만 (그 창들이 이미 읽은 것을 써요)
            dkVolsPaint();
        }
        /* 🛍️ 봉투의 새 다이어리 카드를 책상에 놓아요 (그 자리 · 📚 꽂기) */
        /* 🧺 책 바구니 확대 (도련 11-11 · 펜꽂이 · 정리함처럼) : 바구니와 그 안에 세운 다이어리가 화면 가운데로 · 다이어리를 위로 쏙 뽑아 끌면 놓은 자리에 (책상 위) · 다이어리 톡 = 펼치기는 확대 밖에서 */
        function dkBoxZoom(u) {
            const st = document.getElementById('deskStage'), el = st && st.querySelector(`.desk-item[data-u="${u}"]`); if (!el || !window.dkwRoom) return;
            const vols = [...st.querySelectorAll('.dk-vol')].filter(v => dkItemBox(v) === el);
            const box = o => { const l = parseFloat(o.style.left), t = parseFloat(o.style.top); return [l, t, l + parseFloat(o.style.width), t + parseFloat(o.style.height)]; };
            const B = [el].concat(vols).map(box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
            const bw = B[2] - B[0], bh = B[3] - B[1], k = Math.min(innerWidth * .7 / bw, innerHeight * .55 / bh, 3);
            const r = dkwRoom('dkbZoom');
            r.innerHTML = `<div class="dkw-cupbox"><p class="dkw-hint">${vols.length ? '다이어리를 잡고 <b>위로 쏙</b> 뽑아 책상에 놓아요' : '바구니가 비었어요'}</p><div class="dkb-zart" style="width:${Math.round(bw * k)}px;height:${Math.round(bh * k)}px"><div class="dkb-zin" style="width:${bw}px;height:${bh}px;transform:scale(${k})"></div></div></div>`;   // 닫기 = 밖 톡
            const inn = r.querySelector('.dkb-zin'), put = (o, cls) => { const c = o.cloneNode(true); c.removeAttribute('data-u'); c.classList.add(cls); c.style.left = (parseFloat(o.style.left) - B[0]) + 'px'; c.style.top = (parseFloat(o.style.top) - B[1]) + 'px'; c.style.zIndex = ''; inn.appendChild(c); return c; };
            put(el, 'dkb-zitem');
            const shut = fast => dkwZoomOut(r, fast);                             // 날아가 제자리로 (도련 11-11)
            vols.forEach(v => {
                const c = put(v, 'dkb-zvol'), id = v.dataset.b; c.classList.remove('cur', 'pose-on');
                dkPull(c, { k, up: 60, hint: '✋ 잡고 위로 쏙 뽑아요', out: e => { dkCarry(c, e, (x, y) => { dkvPlace(id, x, y); }); c.style.opacity = '0'; shut(true); } });   // ✋ 위로 쏙 뽑기 하나로 (js/deskmove.js) · 뽑은 채로 끌어 놓은 자리에
            });
            r.onpointerdown = e => { if (e.target === r) shut(); };
            dkwZoomIn(r, r.querySelector('.dkb-zart'), el, vols);                 // 🔍 책상 위 작은 바구니 · 안의 다이어리는 비워 두고 · 그 자리에서 날아와요
        }
        window.dkBoxZoom = dkBoxZoom;
        function dkvPlace(id, cx, cy) {
            const stg = document.getElementById('deskStage'), R = stg && stg.getBoundingClientRect(); if (!R) return false;
            if (cx < R.left || cx > R.right || cy < R.top || cy > R.bottom) return false;
            const s = DK.s || 1, x = Math.round(Math.max(40, Math.min(DESK_W - 40, (cx - R.left) / s))), y = Math.round(dkBoxFloor(x, Math.max(138, Math.min(1068, (cy - R.top) / s + 60)), null));
            const M = dkyMap(), o0 = M[id] && typeof M[id] === 'object' ? M[id] : {}; const out = !dkyOk(o0) || (Array.isArray(M._bag) && M._bag.includes(id));   // 🗄️ 서랍 · 🛍 봉투에서 꺼내 놓으면 = 세워요 (도련 11-21 · 예전 자세가 눕기여도)
            M[id] = Object.assign({}, dkyOk(o0) ? o0 : o0.in ? { lb: o0.lb, a: o0.a } : {}, { x, y, p: out ? 'front' : o0.p || 'front' }); delete M[id].in; if (!M[id].lb) delete M[id].lb; if (!M[id].a) delete M[id].a;   // 처음 = 앞을 보고 세워요 · 🗄️ 서랍에서 꺼낸 책 = 이름표 · 모습 그대로 (js/deskbook.js)
            if (Array.isArray(M._bag)) { M._bag = M._bag.filter(x => x !== id); if (!M._bag.length) delete M._bag; }   // 봉투에서 꺼냈어요
            dkyPut(M); if (window.dkSeeSoon) dkSeeSoon();   // 🔍 서랍에서 꺼낸 책 = 옛 투명 칸에서 빠져요 (도련 12-07)
            dkDeskBooks(); dkvFront(id); return true;
        }
        /* 📚 다이어리 줄의 빈 자리 (도련 11-20 · 1356 : 책상에는 자리가 적힌 권만 보여요 → 새 권은 자리를 적어 줘요 · 예전엔 자리가 없으면 줄지어 저절로) */
        function dkyFree() {
            const P = dkvAll().map(b => dkyPosOf(b.id));
            for (let k = 0; k < 400; k++) { const r = dkyRow(k); if (!P.some(p => Math.abs(p.x - r.x) < 40 && Math.abs(p.y - r.y) < 40)) return r; }
            return dkyRow(1);
        }
        /* 🆕 새로 생긴 권 (조립 · 만들기 · 처음 선물 · js/dyown.js dyoPut) = 책상 줄 빈자리에 · 자리가 있거나 · 서랍 속 · 봉투 속이면 그대로 */
        function dkvNew(id) {
            if (!id || typeof prefSet !== 'function') return;
            const M = dkyMap(), o = M[id];
            if (o && typeof o === 'object' && (dkyOk(o) || o.in)) return;
            if (Array.isArray(M._bag) && M._bag.includes(id)) return;
            if (window.deskBagHold) { const H = deskBagHold(); if (H && H.d && H.d.has(id)) return; }
            M[id] = Object.assign({}, o && typeof o === 'object' ? o : {}, dkyFree()); dkyPut(M);
            dkDeskBooks();
        }
        window.dkvNew = dkvNew;
        function dkvHome(id) {                                                    // 📚 다이어리 줄의 빈자리에 (자리를 적어요 · 1356)
            const M = dkyMap(); M[id] = Object.assign(M[id] && typeof M[id] === 'object' && M[id].lb ? { lb: M[id].lb } : {}, dkyFree());
            if (Array.isArray(M._bag)) { M._bag = M._bag.filter(x => x !== id); if (!M._bag.length) delete M._bag; }
            dkyPut(M);
            dkDeskBooks(); dkvFront(id);
        }
        window.dkVolsPaint = dkVolsPaint;
        window.dkDeskBooks = dkDeskBooks;
        window.dkvPose = dkvPose;
        window.dkVolOpen = dkVolOpen;
        window.dkyCur = dkyCur;
