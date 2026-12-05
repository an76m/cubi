/* 말랑달콤 다이어리 - js/desk.js
   🪑 책상 꾸미기 (도련 10-26 · 💻 PC · 아이패드만 = html.desk-on · 📱 폰은 없어요)
   - 책상 그림(img/desk-wide.webp · 1920×1080 · 도련 11-14 새 기준 · 옆벽 없이 가로선만 · 예전 1672×941 자리는 한 번 지우고 처음부터 dkRoomV2)과 소품을 한 무대(#deskStage)에 · 무대는 책상 그림 크기 그대로 화면을 꽉 채우게(cover · 아래 맞춤) 늘었다 줄었다
     → 소품 자리는 늘 책상 그림 기준 좌표(px)로 저장해요 · 화면 크기가 바뀌어도 같은 자리
   - 소품은 마우스 · 손가락으로 끌어서 옮겨요 · 톡 = 고르기 (점선 테두리 + 위에 작은 버튼)
   - 🧲 딱 맞추기 (켬 / 끔 · 고른 소품 위 버튼 · 이 기기에 기억) :
       켬 = 16px 칸에 맞춰 놓이고 · 다른 소품 위(받침대 · 서랍장 · 벽 선반) · 책상 뒤쪽 선(벽에 붙이기) · 양옆 벽 모서리 가까이 가면 착 붙어요 (분홍 안내선)
       끔 = 손이 가는 그대로 부드럽게
       💻 끄는 동안 Shift 를 누르고 있으면 잠깐 반대로
   - 🔗 소품 ↔ 기능 (도련 10-27 · ⚙️ 설정 📖 다이어리 칸 🪑 화면) : 기능마다 책상 위 소품 하나 (라벨이 붙어요)
       하단 메뉴 기능(다이어리 · 스티커 · 문구함 · 카페 · 설정) = 숨긴 하단 메뉴 버튼을 대신 눌러요 (하는 일이 똑같아요) · 🏪 기본상품점 · 📦 소품 보관함은 바로 열어요
       평소 책상 = 톡 하면 그 기능만 · 소품은 안 움직여요
   - 🛠 책상 꾸미기 (도련 10-27 · 배치 + 기능 연결을 한곳에서) : 🛠 소품(처음 = 서랍장) 또는 ⚙️ 설정 🪑 화면 칸 버튼으로 들어가요 (html.desk-edit)
       끌기 = 옮기기 · 톡 = 고르기 → 위에 기능 칩(톡 = 이 소품에 연결 · 다시 톡 = 빼기 · 다른 소품에 있던 기능은 옮겨 와요) · 🧲 · 📦 넣기 · 🗑 버리기
       아래 📦 보관함 줄 : 톡 = 책상에 놓기 · 위 막대 [취소] = 들어오기 전 그대로 · [✓ 확정] = 그때 저장
       확정은 다이어리 · 스티커 · 문구함 · 카페 · 설정 다섯 기능이 모두 연결돼야 눌려요 (설정을 못 열게 되는 일이 없게) · 꾸미는 동안은 아무것도 저장 안 해요
       화면이 좁아 기능 소품이 잘려 보이면 보이는 곳 안쪽으로 당겨 맨 앞에 보여 줘요 (저장한 자리는 그대로)
   - 📦 내 소품 (도련 10-27) : 처음엔 기본 세트 선물(DESK_ITEMS 중 nost 가 아닌 것 · 책상 위) · 🏪 기본상품점 '책상 소품'에서 더 받으면 📦 소품 보관함으로 (같은 것도 여러 개 · 받기 전에 물어봐요)
       보관함 ↔ 책상 · 🗑 버리기 = 🛠 책상 꾸미기에서 (▤ 하단 메뉴 화면이면 📦 소품 보관함 창) · 버린 것은 기본상품점에서 다시 받아요
   - 저장 (도련 10-27)
       소품 / 🔐 _목록1.json … 'diary_desk_own' [{u: 하나하나 id, id: 소품, c: 받은- 파일 id, g · p · cs · tag}] (가진 것 전부 · 💤 dkOwnReady · 03_저장지도 1-1) · 📍 배치.json 'diary_desk_pos' {u: {x, y, lz, fl, lp, lb, on}} (책상 위에 놓인 것만) · ⚙ 책상설정.json 'diary_desk_fn' {기능: u} (js/drive.js DESK_FILE_KEYS · 게스트는 이 기기 · 도련 11-06)
       소품 / 받은-<c>.json = 가진 소품 하나에 파일 하나 (종류가 섞여요 · 종류 = 파일 안 상품 id · DESK_DIRS 는 이름 표 · js/coll.js · 뒤에서 차례로 올려요)
         기본상품점 · 나중에 유료 · 이벤트 · 공유 = 받은- · 내가 만든 것 = 내- · 버리면 그 파일도 지워요
       🎁 처음 선물 (도련 11-07 · 선물 폴더 · _선물.json 없음) : 처음 한 번 받는 책상 소품 + 문구 (+ 🧱 벽지 · 🪵 책상판 · 🌈 배경지 · 📔 처음 다이어리) = 그 목록에 한 줄 (from 선물 · g: 1) · 받은- 파일은 없어요
         버리면 목록에서 빠져요 · 처음 선물을 줬다 = 설정.json diary_gifted · 목록 · 배치.json 이 없어지면 🛟 되살리기 (giftEnsure)
       기본 세트의 u = 소품 id (그래서 처음 기능 연결이 그대로 맞아요) · 선물이 아닌데 파일이 아직 없는 것(c 없음)은 드라이브를 읽은 뒤 만들어요
   ※ 소품 종류 = DESK_ITEMS (기본상품점 카탈로그) */

        const DESK_W = 1920, DESK_H = 1080, DESK_PX = 16, DESK_M = 36;   // 🧲 딱 맞추기 : 16px 칸 · 36px 안이면 착 (4px 는 너무 촘촘해서 부드러운 것과 차이를 몰랐어요 · 도련 10-26)
        const DESK_EDGE = { back: 827, left: 0, right: 1920 };                   // 책상 뒤쪽 선 (벽과 만나는 곳) · 양옆 끝 (그림 px · 도련 11-14 옆벽 없음)
        /* 🧁 소품 = 서버 상품 (상품공방 '책상소품' · js/prod.js · 도련 11-02 : 예전 목록 · img/desk 그림은 기본상품샵/책상소품 으로 옮겼어요)
           속성 '소품' = { kind, w, h, x, y, wall, surf, slots, mouth, clock, lcd, photo, area, cork } (상품공방 📍 그림 위 자리에서 그려요) · 디자인 = 그림 · 앞벽 = 앞벽 마스크
             front = 앞벽 마스크(흰 부분 = 앞벽 · 도구/앞벽마스크.html) · mouth = [입구 왼쪽 %, 오른쪽 %, 앞벽 위 %] · area = 💡 누르면 동작하는 곳 (그림 % · js/deskcustom.js) · cork = 📝 메모 붙는 곳 (그림 %)
             slots = 서랍 칸 [왼 · 위 · 오른 · 아래] (그림 %) · surf = 올리는 면 [세로 자리, 왼쪽 끝, 오른쪽 끝] (소품 px) · clock = 바늘 { cx, cy, r } · lcd · photo = [왼 · 위 · 오른 · 아래] %
           처음받기 = 🎁 기본 세트 (아니면 nost) · 숨김 = 샵에서만 빠지고 가진 다꾸러는 그대로 · 소품은 꾸미기 상품이라 고치면 모두 새 모습 */
        const DKB_STK0 = ['seal', 'piece', 'paper', 'tape', 'tk', 'leaf', 'memo'];
        /* 🧩 소품 기능 = 소품 종류로만 (도련 11-27 '현실처럼 · 기능을 섞지 않아요' · 상품공방 DK_CAN_OF 와 같게) : turn ↔ 좌우 돌리기 · light 💡 불빛 · clock 🕰 시계 · memo 📝 메모 붙이기
           rope 🎐 전구줄 (js/desklights.js) · peg 📷 집게 사진 · label 🏷️ 라벨 기계 (js/labelmaker.js) · camera 📷 말랑 디카 · print 🖨️ 스티커 프린터 (js/stickerprinter.js) · pad 📱 태블릿 (js/tablet.js) · cal 📅 탁상 달력 = 벽걸이 달력 (도련 12-04) · 새 종류 = 기능 없음 */
        const DK_CAN_OF = { lamp: ['turn', 'light'], clock: ['clock'], board: ['memo'], lights: ['rope'], peg: ['peg'], labeler: ['label'], digicam: ['camera'], printer: ['print'], tablet: ['pad'], deskcal: ['cal'], candle: ['turn', 'light'] };
        const DK_HOLD_OF = { pc: { all: ['pc'] }, skin: { all: ['skin'] }, drawer: { ok: ['gd', 'dy', 'ab', 'bm'].concat(DKB_STK0.map(k => 'h:' + k)) }, tape: null };   // 🧺 상품 '담는것' → 넣을 수 있는 창 (tape = 마테 롤만 · js/desktape.js)
        const dkItemOf = x => {                                                   // 상품 하나 → 소품 정보
            const P = x.P || {}, o = Object.assign({}, P.소품 && typeof P.소품 === 'object' ? P.소품 : {});
            const num = v => v !== '' && v != null && isFinite(+v);              // 🔎 크기 · 처음 자리 · 이름 = 상품 그대로 (도련 11-02 · 빠지면 안 나와요 · 상품공방이 검수)
            if (!x.u.디자인 || !o.kind || !(+o.w > 0) || !(+o.h > 0) || !num(o.x) || !num(o.y)) { console.warn('🧁 소품 속성이 모자라요 :', x.id); return null; }
            Object.assign(o, { id: x.id, src: x.u.디자인, name: String(P.이름 || '').trim() || '책상 소품',   /* 🏷 이름 없어도 돼요 */ w: +o.w, h: +o.h, x: +o.x, y: +o.y });
            if (x.u.앞벽) o.front = x.u.앞벽; else delete o.front;
            if (x.u.크게) o.big = x.u.크게; else delete o.big;   // 📱 크게 떴을 때 그림 (태블릿 · js/tablet.js)
            if (x.u.서랍속) o.inside = x.u.서랍속; else delete o.inside;
            if (x.u.불꽃 && Array.isArray(o.flame) && o.flame.length === 4 && o.flame.every(v => isFinite(+v))) o.fire = x.u.불꽃; else { delete o.fire; delete o.flame; }   // 🕯️ 불꽃 그림 + 자리 [왼 · 위 · 오른 · 아래] % = 불을 켜면 살랑살랑 (js/deskcustom.js dcFlame · 도련 12-05)
            if (/\.html$/.test(x.u['3D'] || '') && /\.js$/.test(x.u.엔진 || '')) o.view = { src: x.u['3D'], eng: x.u.엔진 }; else delete o.view;   // 🧊 톡 = 크게 3D 보기 (🐠 수족관 어항 · js/deskview.js · 상품 안 코드)
            if (x.u.목록) o.pic = x.u.목록; else delete o.pic;   // 🖼 샵 · 소품함 칸 그림 (책상 그림과 따로 · 장패드 = 정면)
            if (x.u.깔개) { const wh = (x.wh && x.wh.깔개) || [400, 400]; o.mat = { src: x.u.깔개, w: wh[0] / 2, h: wh[1] / 2 }; } else delete o.mat;   // 🍭 깔개 소품 무늬 = 다이어리 바탕 (2배 그림 · js/deskskin.js dsUnderDraw)   // 🗄 서랍 속 그림 (없으면 그림자 · js/desk.js dkDrawerPull)
            o.kind = String(o.kind).replace(/[\/\\'"<>`]/g, '').slice(0, 20);   // 🆕 새 종류 = 상품공방 폴더 이름 그대로 (도련 11-06 · 드라이브 폴더 · 보관함 칸 이름)
            o.can = (DK_CAN_OF[o.kind] || []).slice();   // 🧩 기능 = 소품 종류로만 (도련 11-27 '현실처럼 · 기능을 섞지 않아요')
            if (P.종류이름) o.kn = String(P.종류이름).slice(0, 12); if (P.종류아이콘) o.ki = String(P.종류아이콘).slice(0, 4);   // 🏪 샵 · 보관함 칸 이름 (새 종류)
            if (o.can.includes('rope')) o.bulbs = ((o.줄 && o.줄.그림) || []).map(g => g && x.u[g.f] ? { src: x.u[g.f], pv: g.pv, s: g.s } : null).filter(Boolean);   // 💡 전구줄 그림 (상품 폴더의 전구1 … · js/desklights.js)
            if (P.처음받기) delete o.nost; else o.nost = 1;
            /* 🧺 담는 소품 (도련 11-06 · 상품공방 '담는것' · 종류가 아니라 상품이 정해요 → 새 소품도 코드 없이) : tape 마테 롤 세워 꽂기 · pc 문구 꽂기 · skin 다이어리 · drawer 서랍 칸
               🎁 처음 모습 = 상품 '처음연결' (pc · skin) · '처음칸' { 칸 번호: 창 } (서랍) · '처음담기' (tape = [칸마다 테이프 id] · pc = [문구 id] · drawer = { 칸 번호: [문구 id] }) */
            if (Object.prototype.hasOwnProperty.call(DK_HOLD_OF, P.담는것)) o.hold = P.담는것; else delete o.hold;
            if (P.처음연결 === 'pc' || P.처음연결 === 'skin') o.link = P.처음연결; else delete o.link;
            const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
            if (obj(P.처음칸)) o.firstSlots = P.처음칸; else delete o.firstSlots;
            if (Array.isArray(P.처음담기) || obj(P.처음담기)) o.firstIn = P.처음담기; else delete o.firstIn;
            if (P.숨김) o.off = 1;
            return o;
        };
        const DK_GHOST = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="14" fill="#fff" stroke="#e8c6d4" stroke-width="3" stroke-dasharray="6 5"/><text x="40" y="50" font-size="30" text-anchor="middle" fill="#d9a3b8">?</text></svg>');
        const DESK_ITEMS = [], DK_CAT = new Map();                                // 소품이 많아져도 바로 찾기
        function dkBuild() {                                                       // 🧁 서버 상품 그대로 (js/prod.js)
            DESK_ITEMS.length = 0; DK_CAT.clear();
            (window.prodList ? prodList('책상소품') : []).forEach(x => { const o = dkItemOf(x); if (o) { DESK_ITEMS.push(o); DK_CAT.set(o.id, o); } });
            const v = typeof prefGet === 'function' ? prefGet(DK_OWN_KEY, DK_OWN_LOCAL) : null;   // 가졌는데 서버에 없는 것 = 자리만 지키는 '?' (지워지지 않게 · 서버에 다시 올리면 제 모습)
            (Array.isArray(v) ? v : []).forEach(o => { if (o && typeof o.id === 'string' && !DK_CAT.has(o.id)) { const g = { id: o.id, kind: 'doll', src: DK_GHOST, name: '불러오는 중', w: 80, h: 80, x: 700, y: 560, nost: 1, off: 1, ghost: 1 }; DK_CAT.set(o.id, g); } });
        }
        const dkCat = id => DK_CAT.get(id) || null;
        const dkDef = el => dkCat(el.dataset.id) || {};
        /* 🍭 다이어리 밑 깔개 (도련 12-02) : 책상에 깔개(flat) 소품이 있으면 다이어리 바탕 = 그 깔개 무늬 (상품 파일 '깔개' · 없으면 책상판 · ⚙ 다이어리 바탕 설정보다 먼저 · js/deskskin.js dsUnderDraw) */
        /* 🍭 깔개는 못 옮겨요 : 늘 지금 다이어리 밑 (가운데 · 앞 끝이 다이어리보다 조금 앞) · 다이어리가 없으면 상품 처음 자리 */
        function dkMatFollow(st) {
            const v = st.querySelector('.dk-vol.cur');
            st.querySelectorAll('.desk-item.flat').forEach(e => {
                const d = dkDef(e), w = parseFloat(e.style.width), h = parseFloat(e.style.height); let x = +d.x, y = +d.y;
                if (v) { const l = parseFloat(v.style.left), t = parseFloat(v.style.top), vw = parseFloat(v.style.width), vh = parseFloat(v.style.height); x = l + vw / 2 - w / 2; y = Math.min(DESK_H - h, t + vh + 28 - h); }
                if (isFinite(x) && isFinite(y)) { e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px'; }
            });
        }
        window.dkMatUnder = () => {                                              // 깔개는 늘 다이어리 밑이라 책상에 있으면 바로 그 무늬 (맨 앞 것)
            const st = document.getElementById('deskStage'); if (!st) return null;
            return [...st.querySelectorAll('.desk-item.flat')].sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0)).map(e => dkDef(e).mat).find(Boolean) || null;
        };
        const DK_SNAP = 'malang_desk_snap';
        const dkGet = lsGet, dkSet = lsSet;                                     // 🧰 js/util.js
        const DK = { s: 1, sel: null, zone: null, snap: dkGet(DK_SNAP, true), base: {}, items: [], seen: '', art: {} };   // art = 🖼 사진 넣은 그림 {u: 그림} (종류 폴더 파일에서 읽어 둔 것)   // base = 저장한 자리 (화면이 좁아 당겨 보여 줘도 그대로)

        /* 📦 내 소품 목록 */
        /* 💾 저장은 둘로 나눠요 (도련 11-06) : 🔐 소품 / _목록N.json 'diary_desk_own' = 가진 소품 전부 (이게 '가진 것') · 📍 배치.json 'diary_desk_pos' = 책상 위에 놓인 것의 자리만 { u: { x, y, lz, fl, lp, lb, on } }
           · 화면 · 코드는 예전처럼 DK.items 하나 (at : 'desk' = 배치에 있음 · 'box' = 없음) · 목록에 없는 자리는 버려요 (목록이 진짜) · 보관함에서 꺼내면 그 소품 처음 자리라 보관함 자리는 안 남겨요 */
        const DK_OWN_KEY = 'diary_desk_own', DK_OWN_LOCAL = 'malang_desk_own', DK_POS_KEY = 'diary_desk_pos', DK_POS_LOCAL = 'malang_desk_pos';
        const DK_SPOT = ['x', 'y', 'lz', 'fl', 'lp', 'lb', 'on'];                  // 자리 · 놓인 모습 (배치.json) · 나머지(u · id · c · g · p · cs · tag)는 목록
        function dkJoin(own, pos) {                                                // 목록 + 자리 → 예전 모양 한 줄
            if (!Array.isArray(own)) return null;
            pos = pos && typeof pos === 'object' && !Array.isArray(pos) ? pos : {};
            const spot = p => { const b = {}; if (p && typeof p === 'object') DK_SPOT.forEach(k => { if (k in p) b[k] = p[k]; }); return b; };   // 자리만 (무엇인지는 목록이 진짜 · 예전 백업 자리가 목록을 덮지 않게)
            return own.map(o => { const p = o && typeof o.u === 'string' && pos[o.u]; return o ? Object.assign({}, o, spot(p), { at: p ? 'desk' : 'box' }) : o; });
        }
        function dkSplit(L) {                                                      // 예전 모양 → 목록 · 자리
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
        window.deskOwnIds = () => DK.items.map(o => o.id);                     // 📦 가진 소품 (실물이 없는 것 만들기 · js/mine.js)
        const dkStarter = () => DESK_ITEMS.filter(d => !d.nost).map(d => Object.assign({ u: d.id, id: d.id, at: 'desk', x: d.x, y: d.y }, d.fl && dkFlipOk(d) ? { fl: 1 } : {}));   // ↔ 처음엔 돌린 모습 (상품 '소품.fl' · 상품공방)   // 🎁 기본 세트 선물
        /* 💤 소품 목록 = 보관함 · 꾸미기 · 받기 · 버리기 때 (도련 11-07 · 만 개여도 앱을 켤 때 안 읽어요 · js/drive.js keyFileLoad)
             DK.partial = 아직 안 읽음 : 책상 위 것만 (배치.json 의 무엇 + 자리) · 가진 것 목록은 안 써요 */
        const dkLazy = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && typeof keyFileOn === 'function' && !keyFileOn('dkown');
        let dkOwnP = null, dkOwnGen = -1;
        function dkOwnReady() {
            if (!dkLazy()) { if (DK.partial) { DK.partial = false; dkLoad(); } return Promise.resolve(true); }
            if (dkOwnP && dkOwnGen === drive.gen) return dkOwnP;
            const gen = dkOwnGen = drive.gen;
            dkOwnP = keyFileLoad('dkown').then(async ok => {
                while (giftBusy) await waitMs(120);      // 🎁 선물 · 되살리기를 정하는 중이면 끝난 뒤에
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
        /* 🪑 새 방 기준 1920×1080 (도련 11-14 : 기존 것은 다 잊고 처음부터) : 예전(1672×941) 자리는 한 번 지워요
           - 소품 자리(배치.json diary_desk_pos) = 비워요 → 가진 소품은 모두 🧺 보관함으로 (목록 · 꾸민 것 · 테이프 · 문구 집은 그대로)
           - 📔 권 자리 · 🛍️ 봉투 자리 = x · y 만 지워요 (처음 자리로) · 다 하면 diary_desk_rv = 2 (배치.json · 한 번만) */
        const DK_RV = 2;
        function dkRoomV2() {
            if (typeof prefGet !== 'function' || typeof prefSet !== 'function') return;
            if (typeof drive !== 'undefined' && drive.ready && !drive.guest && drive.deskLocked) return;   // 못 연 배치 파일
            if (+prefGet('diary_desk_rv', 'malang_desk_rv') >= DK_RV) return;
            const pos = prefGet(DK_POS_KEY, DK_POS_LOCAL);
            if (pos && typeof pos === 'object' && Object.keys(pos).length) prefSet(DK_POS_KEY, DK_POS_LOCAL, {});
            const M = prefGet(DKY_KEY, DKY_LOCAL);
            if (M && typeof M === 'object' && !Array.isArray(M)) { const N = {}; Object.keys(M).forEach(k => { const v = M[k]; if (k === '_bag' || !v || typeof v !== 'object' || Array.isArray(v)) { N[k] = v; return; } const o = Object.assign({}, v); delete o.x; delete o.y; N[k] = o; }); prefSet(DKY_KEY, DKY_LOCAL, N); }
            const B = prefGet(DKB_KEY, DKB_LOCAL);
            if (Array.isArray(B)) prefSet(DKB_KEY, DKB_LOCAL, B.map(g => { if (!g || typeof g !== 'object') return g; const o = Object.assign({}, g); delete o.x; delete o.y; return o; }));
            prefSet('diary_desk_rv', 'malang_desk_rv', DK_RV);
        }
        function dkLoad() {
            dkRoomV2();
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
            const L = Array.isArray(v) ? v.filter(o => o && typeof o.u === 'string' && dkCat(o.id) && !seenU.has(o.u) && seenU.add(o.u)).map(o => Object.assign({ u: o.u, id: o.id, at: o.at === 'box' ? 'box' : 'desk', x: +o.x || 0, y: +o.y || 0 }, typeof o.c === 'string' ? { c: o.c } : {}, isGift(o) ? { g: 1 } : {}, o.from && o.from !== 'basic' ? { from: o.from } : {}, o.p ? { p: 1 } : {}, o.cs && typeof o.cs === 'object' ? { cs: o.cs } : {}, o.lz ? { lz: +o.lz || 0 } : {}, o.fl ? { fl: 1 } : {}, o.tag && typeof o.tag === 'object' ? { tag: o.tag } : {}, Array.isArray(o.lp) ? { lp: o.lp } : {}, Array.isArray(o.lb) ? { lb: o.lb } : {}, o.on && typeof o.on === 'object' && typeof o.on.r === 'string' ? { on: { r: o.on.r, t: +o.on.t || 0 } } : {})) : dkStarter();   // + 🗂 레이어(lz) · 🏷 이름표(tag) (10-30 : 빠져서 다시 읽으면 사라졌어요) · 💡 전구줄 핀(lp) · 네모(lb) · 📷 집힌 줄(on)
            DK.posLost = !DK.partial && Array.isArray(v) && typeof prefGet === 'function' && prefGet(DK_POS_KEY, DK_POS_LOCAL) == null;   // 📍 목록은 있는데 배치.json(자리)이 없어요 → 백업 자리로 (giftEnsure)
            DK.fresh = !DK.partial && !Array.isArray(v);                          // 아직 목록이 없어요 → 🎁 기본세트 (드라이브를 읽은 뒤 giftEnsure)
            DK.items = L; DK.seen = JSON.stringify(L);
        }
        /* 🗂 종류 폴더 파일 (js/coll.js) */
        const dkDirOf = k => (typeof DESK_DIRS !== 'undefined' && DESK_DIRS[k]) || String(k || '');   // 🆕 종류 폴더 = 표에 있으면 그 이름 · 새 종류면 종류 이름 그대로 (도련 11-06)
        const dkDirs = () => [...new Set((typeof DESK_DIRS !== 'undefined' ? Object.values(DESK_DIRS) : []).concat(DESK_ITEMS.map(d => dkDirOf(d.kind)).filter(Boolean)))];
        window.dkDirs = dkDirs;
        const dkKN = k => ({ basket: '바구니' })[k] || (DESK_ITEMS.find(d => d.kind === k && d.kn) || {}).kn || dkDirOf(k);         // 소품함에 보일 종류 이름 (폴더는 '소품바구니' · 🧺 스티커 바구니와 헷갈리지 않게 · 도련 10-28)
        const dkColl = id => { const c = dkCat(id); if (!(typeof collOf === 'function' && c && typeof DESK_DIRS !== 'undefined')) return null; const C = collOf(dirPath(DIRS.desk), '받은-'); C.noIdx = true; return C; };   // 🪑 소품 폴더 하나 (종류가 섞여요 · 원본 파일만 · 가진 것 = 소품 / _목록N · 도련 11-07)
        const dkAdding = new Set();                                                // 파일을 만드는 중인 소품 u (두 번 만들지 않게)
        /* 🔐 받은- 파일 내용은 스티커처럼 계정마다 다른 열쇠로 암호화 (도련 10-27 · 복사해도 하나 · 남의 것은 못 열어요 · js/own.js)
              파일 안에 고유 번호 u · 목록(소품 / _목록N · 암호화)에 있는 u 만 내 것 · 같은 u 는 하나만 */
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
        /* 🎁 처음 선물 = 누가 줬는지 기억하는 내 물건 (도련 11-07 · 선물 폴더 · _선물.json 없음)
             받으면 그 종류 폴더 목록에 다른 것과 똑같이 한 줄 · 그 줄에 from: 'basic' + start: 1 (앱 안에서는 g: 1 · 도련 11-09 처음받기 · 스티커 종이도 같아요)
             처음 선물을 줬다 = 설정.json 'diary_gifted' (다시 주지 않아요 · 다 버린 사람도) */
        const giftOn = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && typeof getFolder === 'function';
        const isGift = o => !!(o && (o.g || o.start));                            // 🎁 처음받기 (도련 11-09 · 저장 = start: 1 · 앱 안 = g: 1)
        window.isGift = isGift;
        const GIFTED_KEY = 'diary_gifted', GIFTED_LOCAL = 'malang_gifted';
        const giftGiven = () => typeof prefGet === 'function' && !!prefGet(GIFTED_KEY, GIFTED_LOCAL);
        function giftMark() { if (!giftGiven() && typeof prefSet === 'function') prefSet(GIFTED_KEY, GIFTED_LOCAL, Date.now()); }
        window.giftMark = giftMark; window.giftGiven = giftGiven;
        /* 되살리기에 넘기는 처음 선물 = 백업 속 from 선물 : 처음 선물을 준 적이 없으면 null */
        async function giftRead() {
            if (!giftGiven()) return null;
            /* 처음 선물 = 상품공방 '처음받기' 그대로 (선물 u = 상품 id · 백업 없음 · 도련 11-17) */
            const G = (k, first) => first();
            const ids = f => { try { return f() || []; } catch (e) { return []; } };
            return { v: 3,
                desk: G(DK_OWN_KEY, () => dkStarter().map(o => ({ u: o.u, id: o.id }))).map(o => ({ u: o.u, id: o.id })),
                gd: G('diary_gd_own', () => ids(() => window.gdStarter && gdStarter()).map(id => ({ u: id, id }))).map(o => o.u || o.id),
                ds: G('diary_skin_own', () => ids(() => window.dsGiftIds && dsGiftIds()).map(id => ({ u: id, id }))).map(o => ({ u: o.u, id: o.id })),
                bg: G('diary_bg_own', () => ids(() => window.bgoGiftIds && bgoGiftIds()).map(id => ({ u: id, p: id }))).map(o => ({ u: o.u, p: o.p })),
                dy: [] };                                                       // 📚 다이어리 선물은 권 폴더로 되살려요 (js/dyyear.js)
        }
        /* 🛟 되살리기 (도련 10-27 · 스티커 ownRescue 와 같게) : 배치.json 이 없어지거나 깨지면
             가진 것 = 소품 · 문구 폴더의 받은- 파일(🔐 열리는 것만 · 같은 u 는 하나) + 처음 선물 (giftRead) · 자리는 없어요 (보관함으로)
             → 지금 가진 것만 살아나요 (버린 것은 파일이 없어서 안 살아나요)
             처음 온 사람(diary_gifted 없음)은 폴더를 뒤지지 않고 바로 선물
             🛟 백업 파일(_백업.json · _목록_백업.json)은 없앴어요 (도련 11-17 : 깨짐 = 올릴 때 구글 지문 md5 로 확인 · js/drive.js driveUpsert) */
        window.deskGiftRead = () => giftRead();                                  // 🎁 처음 선물 (되살리기 · js/deskskin.js · bgown.js · dyyear.js)
        async function dkScan() {                                                   // 종류 폴더의 내 파일들 → { desk: [{u, id, c, p, mt}], gd: [...] }
            const out = { desk: [], gd: [] }, kinds = [['desk', DIRS.desk], ['gd', DIRS.gd]];   // 🪑 ✏️ 폴더 하나씩 (도련 11-07 · 소품 폴더의 벽지 · 책상판은 dkRebuild 가 걸러요)
            for (const [t, n] of kinds) {
                const dir = await getFolder(dirPath(n), false); if (!dir) continue;
                const fs = await driveList(`'${dir}' in parents and trashed=false and mimeType!='${FOLDER_MIME}'`, 'id,name,modifiedTime');
                for (const f of fs) {
                    if (!/^(받은|내)-\d+\.json$/.test(f.name)) continue;             // 목록 파일은 빼요
                    let w, it; try { w = JSON.parse(await readFileText(f.id)); it = await dkUnseal(w && w.item); } catch (e) { continue; }   // 🔐 남의 것 · 깨진 것은 무시
                    if (!it || typeof it.id !== 'string' || !w.id) continue;
                    out[t].push(Object.assign({ u: typeof it.u === 'string' ? it.u : it.id, id: it.id, c: String(w.id), p: typeof it.img === 'string' ? 1 : 0, mt: String(f.modifiedTime || '') }, it.start ? { g: 1 } : {}));   /* 🎁 사진 넣은 선물 파일 = 선물 기억도 */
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
                if (!o || !o.u || seen.has(o.u) || !dkCat(o.id)) return; seen.add(o.u);
                const c = dkCat(o.id), b = pos.get(o.u), L = live && live[o.u];
                if (live) { const sp = {}; if (L) DK_SPOT.forEach(k => { if (k in L) sp[k] = L[k]; }); out.push(Object.assign({ u: o.u, id: o.id, at: L ? 'desk' : 'box', x: c.x, y: c.y }, sp, o.c ? { c: o.c } : {}, o.p ? { p: 1 } : {}, o.g ? { g: 1 } : {})); return; }
                out.push(Object.assign({ u: o.u, id: o.id, at: b ? (b.at === 'box' ? 'box' : 'desk') : def, x: b && isFinite(+b.x) ? +b.x : c.x, y: b && isFinite(+b.y) ? +b.y : c.y }, o.c ? { c: o.c } : {}, o.p ? { p: 1 } : {}, o.g ? { g: 1 } : {}));
            };
            (files ? files.desk : []).forEach(f => add(f, 'box'));                    // 자리를 모르면 보관함으로
            (had && Array.isArray(had.desk) ? had.desk : []).forEach(g => add({ u: g.u, id: g.id, g: 1 }, 'desk'));
            return out;
        }
        /* 드라이브를 읽은 뒤 : 소품 · 문구 목록이 아직 없으면 → 되살리기 (백업 · 백업 속 선물 · 소품 · 문구 폴더) · 아무것도 없으면 처음 선물 (책상 소품 모두 + 문구 모두) */
        let giftBusy = false;
        async function giftEnsure() {
            if (DK.partial && drive.deskLocked) { dkOwnReady().catch(() => {}); return; }   // 💤 배치.json 을 못 열었어요 → 먼저 가진 것 목록을 읽고 (읽은 뒤 다시 와요)
            if (DK.posLost) DK.posLost = false;                                    // 📍 자리만 잃었어요 (배치.json 이 없어짐) = 가진 것은 목록 그대로 · 모두 보관함에 (백업 없음 · 도련 11-17)
            let gdNull = window.gdOwnList ? gdOwnList() === null : false;
            if (giftBusy || DK.edit || typeof drive === 'undefined' || !(drive.ready || drive.guest) || (drive.deskLocked && DK.lockTried) || (!DK.fresh && !gdNull && !drive.deskLocked)) return;
            giftBusy = true;
            try {
                let had = null, files = null, lostD = false, lostG = false;
                if (giftOn()) {
                    try { had = await giftRead(); }
                    catch (e) { console.warn('기본세트 · 되살리기', e); return; }   // 못 읽으면 다음에 (선물을 두 번 주지 않게)
                    if (drive.deskLocked) {                                       // 🔐 배치.json 이 깨졌어요 : 내 백업이 열리면(내 열쇠가 맞아요) 되살려서 새로 쓰고 · 아니면 그대로 둬요 (남의 파일일 수 있어요)
                        DK.lockTried = true;
                        if (!had) { if (window.showMsg) showMsg('🔐 책상 정보(설정 폴더의 책상 · 목록 파일)를 열 수 없어요.<br><span style="font-size:12px;color:#777;">다른 계정의 파일이거나 깨진 파일이에요. 그 파일은 건드리지 않았어요.</span>'); return; }
                        drive.deskLocked = false; DK.fresh = true;
                    }
                    lostD = keyMade('dkown'); lostG = keyMade('gdown');   // 📝 목록 파일을 만든 적이 있어요 = 없어진 것 · 아니면 처음 선물 그대로 (폴더를 안 뒤져요 · 도련 11-07)
                    if (had && ((DK.fresh && lostD) || (gdNull && lostG))) { try { files = await dkScan(); } catch (e) { console.warn('되살리기', e); return; } }
                }
                const back = !!had;                                                   // 예전에 쓰던 사람 (처음 선물을 받은 적 있어요) → 되살리기
                if (DK.fresh && !back && giftOn() && window.driveGiftClaim && !(await driveGiftClaim())) {   // 🎁 다른 기기가 지금 처음 선물을 주는 중 (도련 12-02 : 두 번 받지 않게) → 조금 뒤 새로 열어서 그 선물을 받아 와요
                    diag('giftWait', {}); setTimeout(() => location.reload(), 15000); return;
                }
                if (window.gdOwnList) gdNull = gdOwnList() === null;
                if (DK.fresh) {
                    DK.items = back ? dkRebuild(had, files) : dkStarter().map(o => Object.assign(o, { g: 1 }));
                    if (!back) giftMark();                                             // 🎁 처음 선물을 줬어요 (다시 주지 않게)
                    DK.fresh = false; dkSave();                                        // 🪑 소품 / _목록1.json (선물도 받은 것과 똑같이 · 도련 11-07)
                    if (lostD) diag('rescue', { w: 'dk', n: DK.items.length });
                    if (!back) giftTodoStart();   // 🗓 처음 선물 남은 일 = 할 일 목록 (끊겨도 다음에 이어서 · js/sched.js)   // 🛟 첫 백업은 처음 선물을 다 넣은 뒤 (도련 11-06 · 마테 자리까지)                // 🎁 처음 온 다꾸러 = 기본 펜꽂이 · 서랍장 한 칸을 미리 이어 둬요 (도련 11-02) · 처음 선물 테이프 (도련 11-04) · 그 밖의 스티커 · 스티커첩 · 페이지 다이어리 (도련 11-06)
                    deskItemsRender(); deskModeRender();
                }
                if (gdNull) {
                    if (back && window.gdSetList) {
                        const seen = window.goneHeal ? goneHeal('gd') : new Set(), L = [];   // 🚛 영구삭제 번호는 되살리지 않아요 (도련 11-11)
                        (files ? files.gd : []).forEach(f => { if (!seen.has(f.u)) { seen.add(f.u); L.push({ u: f.u, id: f.id, c: f.c }); } });   // ✏️ 하나하나 (같은 것이 여럿이어도 · 도련 11-07)
                        (had && Array.isArray(had.gd) ? had.gd : []).forEach(id => { if (!seen.has(id)) { seen.add(id); L.push({ u: id, id, g: 1 }); } });   // 🎁 선물 = u 가 디자인 id
                        gdSetList(L);
                        if (lostG) diag('rescue', { w: 'gd', n: L.length });
                    } else if (window.gdSetList) { gdSetList((window.gdStarter ? gdStarter() : []).map(id => ({ u: id, id, g: 1 }))); giftMark(); }   // 🎁 처음 온 다꾸러 = 핀셋 + 필기구 5 (문구 목록 from 선물 · 나머지는 🏪 기본상품점 · 도련 11-01)
                }
            } finally { giftBusy = false; }
        }
        /* 🎁 처음 선물 테이프 (도련 11-04 · 상품공방 마스킹테이프 '처음받기') : 한 롤씩 받아서 (내 스티커 목록) 책상 위 정리함 상품 '처음담기' 칸에 꽂아요 (도련 11-06 · 어느 정리함에도 없는 롤은 스티커 서랍에만) */
        async function dkStarterTapes() {
            try {
                if (!window.sbStarterTapes || !window.ownTake || !(window.ownMode && ownMode())) return false;
                const had = window.ownList ? await ownList(true, 'tape') : null; if (!Array.isArray(had)) return false;
                if (had.some(e => e.start)) return true;                              // 🗓 이미 받았어요 (이어 하기 · 두 번 주지 않아요 · 칸은 점검표가 채워요 js/desktape.js)
                const L = await sbStarterTapes(), ds = await Promise.all(L.map(t => t.take().catch(e => { console.warn('🎁 처음 선물 테이프', t.id, e); return null; })));   // 무늬는 한꺼번에 (빨라요)
                const its = ds.map((d, i) => d && { tmp: `tmp-${i}-${Date.now()}`, th: d.th, q0: d.q0, d, pid: L[i].id }).filter(Boolean);   // 🎀 어느 칸 = 정리함 상품 '처음담기' (pid = 테이프 상품 id)
                if (window.dktStarterShow) dktStarterShow(its);                     // 👀 보이는 것부터 : 정리함에 바로 (도련 11-04)
                let ids = [];                                                         // 💾 드라이브 저장은 뒤에서 한 번에 (종이 파일 동시에 · 목록 한 번 · 도련 11-04)
                try { ids = window.ownTakeMany ? await ownTakeMany(its.map(it => Object.assign(it.d, { from: 'basic', start: 1 }))) : []; } catch (e) { console.warn('🎁 처음 선물 테이프', e); }   // 🎁 처음받기 = 무료(basic) + start (도련 11-09)
                its.forEach((it, i) => { if (ids[i] && window.dktStarterReal) dktStarterReal(it.tmp, ids[i]); else if (window.dktStarterDrop) dktStarterDrop(it.tmp); });
                return ids.filter(Boolean).length === its.length;
            } catch (e) { console.warn('🎁 처음 선물 테이프', e); return false; }
        }
        /* 🎁 그 밖의 처음 선물 (도련 11-06 · 상품공방 '처음받기' 체크 = 처음 온 다꾸러에게 · 앱은 상품공방이 체크한 것만 줘요)
           🏷️ 씰 · 🧩 조각 · 📄 모조지 · 🧻 떡메 · 📃 속지 · 📝 메모지 · 🌸 계절 · 🎁 캡슐 = 그 종류 목록 (js/basket.js bkStarterSheets · 로그인 · 폴더 저장일 때)
           📒 스티커바인더 · 🤍 이형지북 = 📥 받은 목록 (종류 없이 · bkStarterTools · 도련 11-08) · 📓 페이지노트 · 🗂️ 페이지바인더 = 내가 만든 칸 (js/dymaker.js dmkStarter) */
        async function dkStarterDy() { try { if (window.dmkStarter) await dmkStarter(); return true; } catch (e) { console.warn('🎁 처음 선물 다이어리', e); return false; } }
        async function dkStarterTools() {
            if (!window.ownTakeMany || !(window.ownMode && ownMode())) return false;
            try { if (window.bkStarterTools) await bkStarterTools(); return true; } catch (e) { console.warn('🎁 처음 선물 스티커첩', e); return false; }
        }
        async function dkStarterSheets() {
            if (!window.ownTakeMany || !(window.ownMode && ownMode())) return false;
            try {
                const ds = window.bkStarterSheets ? await bkStarterSheets() : []; if (!ds.length) return true;
                ds.forEach(d => Object.assign(d, { from: 'basic', start: 1 }));     // 🎁 처음받기 = 무료(basic) + start (캡슐도 · 도련 11-09)
                const ids = await ownTakeMany(ds), cap = ds.find((d, i) => d.cap && ids[i]);
                if (cap && window.capsGiftPop) capsGiftPop(cap.cap);              // 🎁 캡슐 = '첫 선물이 도착했어요' 창 (js/gacha.js)
                return ids.filter(Boolean).length === ds.length;
            } catch (e) { console.warn('🎁 처음 선물 스티커', e); return false; }
        }
        /* 🗓 처음 선물 할 일 목록 (도련 12-02 : 받자마자 끄면 남은 선물이 영영 안 왔어요) : 설정 'diary_gift_todo' = 남은 일 [이름 …] (드라이브 · 기기 보관 바로)
           하나 끝날 때마다 지워요 · 끊기면 다음에 열 때 남은 것만 (js/sched.js '처음 선물') · 모두 끝 = 키를 지워요 */
        const GIFT_TODO = 'diary_gift_todo', GIFT_TODO_L = 'malang_gift_todo';
        const GIFT_STEP = { links: async () => { dkStarterLinks(); return true; }, tapes: dkStarterTapes, dy: dkStarterDy, tools: dkStarterTools, sheets: dkStarterSheets };
        const giftTodo = () => { const v = typeof prefGet === 'function' ? prefGet(GIFT_TODO, GIFT_TODO_L) : null; return Array.isArray(v) ? v.filter(k => GIFT_STEP[k]) : []; };
        const giftTodoPut = L => { if (typeof prefSet !== 'function') return; prefSet(GIFT_TODO, GIFT_TODO_L, L.length ? L : null); if (window.driveSaveSoon) driveSaveSoon(); };
        function giftTodoStart() { giftTodoPut(Object.keys(GIFT_STEP)); if (window.schedKick) schedKick(); }
        let giftRun = null;
        async function giftResume() {
            if (giftRun) return giftRun;
            if (!giftTodo().length) return true;
            DK.starting = true;
            giftRun = (async () => {
                for (const k of giftTodo()) {
                    if (DK.edit) return false;
                    let ok = false; try { ok = await GIFT_STEP[k](); } catch (e) { console.warn('🎁 처음 선물', k, e); }
                    if (ok === false) return false;                                   // 순서대로 (앞이 안 되면 다음에 다시)
                    giftTodoPut(giftTodo().filter(x => x !== k));
                }
                return true;
            })();
            try { return await giftRun; } finally { giftRun = null; DK.starting = false; if (window.dktPaint) dktPaint(); }
        }
        if (window.schedTask) schedTask('처음 선물', () => giftResume());   // 🛟 남은 처음 선물 이어 하기 (끊겼던 것만)
        /* 🎁 처음 연결 (도련 11-06 · 상품공방 책상소품 '처음연결' · '처음칸' · 앱은 그대로 따라 해요) : 소품 전체 = ✏️ 펜꽂이 · 📔 다이어리 기능 · 서랍 칸 = 🗄️ 문구함 · 📔 · 스티커 한 종류 (이름표 = 글)
           처음 선물로 놓인 소품 · 상품 순서대로 · 한 창 = 한 자리 (먼저 고른 소품) · 이미 연결이 있으면(다른 기기 · 되살리기) 그대로 */
        function dkStarterLinks() {
            if (typeof prefGet !== 'function' || DK.edit) return;
            const desk = dkOnDesk(), v = prefGet(DK_FN_KEY, DK_FN_LOCAL), M = v && typeof v === 'object' ? Object.assign({}, v) : {}, H = dkHomes();
            const taken = k => k in M || Object.keys(H).some(u => (H[u] || []).some(e => e.k === k));
            let chM = false, chH = false;
            DESK_ITEMS.forEach(d => {
                const o = desk.find(x => x.id === d.id); if (!o) return;
                if (d.link && dkHoldOk(o.id).includes(d.link) && !dkSlots(o.id) && !taken(d.link) && !Object.values(M).includes(o.u)) { M[d.link] = o.u; if (!o.tag) o.tag = dknWordTag(d.link); chM = true; }
                const S = dkSlots(o.id), F = d.firstSlots; if (!S || !F) return;
                Object.keys(F).sort((a, b) => a - b).forEach(n => {
                    const s = Math.round(+n) - 1, k = String(F[n] || '');
                    if (!(s >= 0 && s < S.length) || !dkHoldOk(o.id).includes(k) || taken(k) || (H[o.u] || []).some(e => e.s === s)) return;
                    H[o.u] = (H[o.u] || []).concat([{ k, s, r: S[s], tag: dknWordTag(k) }]); chH = true;
                });
            });
            if (chM) { dkSave(); prefSet(DK_FN_KEY, DK_FN_LOCAL, M); }
            if (chH) dkHomesSet(H);
            deskFnPaint(); if (typeof dknPaintAll === 'function') dknPaintAll();
        }
        window.deskGiftBusy = () => giftBusy || DK.fresh;
        async function dkFilesFill() {                                             // 파일이 아직 없는 소품 (🎁 기본 세트 선물 · 다른 기기 것은 이미 있어요) → 만들기 · 드라이브를 읽은 뒤에만
            if (DK.filing || DK.edit || DK.fresh || DK.partial || giftBusy || typeof drive === 'undefined' || !drive.ready) return;   // 🎁 선물을 정하는 중이면 기다려요 (선물은 종류 폴더에 안 만들어요)
            const need = DK.items.filter(o => !o.c && !o.g && !dkAdding.has(o.u)); if (!need.length) return;
            DK.filing = true;
            try { for (const o of need) await dkFileAdd(o, 'basic'); }
            finally { DK.filing = false; }
            if (!DK.edit) dkSave();
        }
        function dkSave(mem) { if (DK.edit) return; DK.seen = JSON.stringify(DK.items); dkItemsPut(DK.items, mem); }
        const dkOnDesk = () => DK.items.filter(o => o.at === 'desk');
        const dkName = o => { const c = dkCat(o.id), same = DK.items.filter(x => x.id === o.id); return (c ? c.name : '') + (same.length > 1 ? ' ' + (same.indexOf(o) + 1) : ''); };
        /* josa = 🧰 js/util.js */

        /* 🔗 소품 ↔ 기능 : [기능, 이름, 하단 메뉴 버튼(없으면 바로 열기), 표시] · 처음 연결 (도련 10-27 · 바꿀 수 있어요) */
        const DK_FNS = [['skin', '다이어리', 'tb-skin', '📔'], ['sticker', '스티커', 'tb-sticker', '⭐'], ['gd', '문구함', 'tb-gd', '🗄️'], ['pc', '펜꽂이', '', '✏️'], ['cafe', '카페', '', '☕'], ['set', '설정', '', '⚙️'],
            ['shop', '기본상품점', '', '🏪'], ['edit', '책상 꾸미기', '', '🛠']];   // 📦 소품함은 기능에서 뺐어요 (도련 10-28 : 소품을 내놓고 넣는 건 🛠 책상 꾸미기 안에서만 → 작업대 📦 소품함)
        const DK_FN_KEY = 'diary_desk_fn', DK_FN_LOCAL = 'malang_desk_fn';
        /* 🪟 누르면 열리는 창 = 기능 + 상품 창 한 목록 (도련 10-30 : 모든 창이 🔗 기능 연결 목록에) · [id, 이름, 하단 메뉴 버튼, 아이콘, 묶음 'fn' | 'h']
           상품 창 id = 'h:' + 종류 (h:seal …) · 저장 : 소품 전체 = diary_desk_fn {창: 소품} · 👆 칸 = diary_desk_home {소품: [{k: 창, r, tag}]} · 한 창 = 한 자리 */
        const DK_HIC = { seal: '🏷️', piece: '🧩', paper: '📄', tape: '🎀', tk: '🧻', leaf: '📃', memo: '📝', gd: '✂️', tool: '📔', bg: '🌈', desk: '🪑' };
        /* 🧺 넣을 수 있는 소품만 (도련 11-01 · 현실처럼) : 통 = ✏️ 문구함 · 바구니 · 책 상자 · 파일꽂이 = 📔 다이어리 · 서랍장 = 칸마다 문구함 · 다이어리 · 스티커 한 종류(씰스티커 · 마스킹테이프 …) 중 하나 (도련 11-01)
           나머지 소품(인형 · 시계 · 스탠드 · 게시판 · 사진 · 벽 선반 · 받침대 …) = 연결 없음 · 한 창 = 한 자리 (다른 곳에 넣으면 옮겨요)
           서랍 칸 = 소품 그림 % [왼 · 위 · 오른 · 아래] 미리 정해 둠 (다꾸러가 그리지 않아요) · 새 소품 = 종류(kind)만 맞으면 저절로 · 서랍장 그림이 새로 생기면 칸 자리만 더해요 */
        const DK_FN_OK = ['skin', 'sticker', 'gd', 'pc'];   // ✏️ pc = 펜꽂이 (도련 11-02 · 꽂아 둔 문구 · js/deskgd.js) · 🗄️ gd = 문구함 (서랍장 칸 · 가진 문구 전부)
        const DKB_STK = DKB_STK0;   // 스티커 종류 (서랍 칸 하나 = 한 종류 · 상품 창 h:종류)
        /* 넣을 수 있는 것 = 상품 '담는것' (도련 11-06 · 예전엔 종류마다 여기 한 줄) : all = 소품 전체에 하나 · ok = 서랍 칸마다 하나 (칸 자리 = 상품 slots) · 없으면 = 연결 없음 (인형 · 시계 …) · DK_HOLD_OF 는 위 (dkItemOf 보다 먼저) */

        (function dkCheck() {                                                    // 🔎 개발용 점검 (소품을 추가할 때 빠뜨린 것 · 콘솔에만)
            const seen = new Set();
            DESK_ITEMS.forEach(d => {
                if (seen.has(d.id)) console.warn('🪑 소품 id 가 겹쳐요', d.id); seen.add(d.id);
                if ((d.hold === 'drawer' || d.hold === 'tape') && !(d.slots && d.slots.length)) console.warn('🪑 칸(slots)이 없어요', d.id); if ((d.hold === 'pc' || d.hold === 'skin') && !(d.front && d.mouth)) console.warn('🪑 입구 · 앞벽이 없어요', d.id);
            });
        })();
        const DK_SLOT_NM = ['위', '가운데', '아래'];
        const dkSlotNm = (i, n) => n === 1 ? '안쪽' : n > 3 ? `${i + 1}번째` : DK_SLOT_NM[i] || `${i + 1}번째`;   // 1칸 = 안쪽 (🚪 하트 문 선반 · 도련 12-04) · 3칸 = 위 · 가운데 · 아래 · 더 많으면 번호
        const dkHold = id => { const c = dkCat(id); return (c && DK_HOLD_OF[c.hold]) || null; };   // 🧺 상품 '담는것' (도련 11-06)
        const dkSlots = id => { const c = dkCat(id); return (c && c.slots && c.slots.length && dkHold(id) && dkHold(id).ok) ? c.slots : null; };   // 칸이 있는 소품 (서랍장)
        const dkHoldOk = id => { const h = dkHold(id); return h ? (h.all || h.ok) : []; };
        /* 📔 📒 책 서랍 (도련 11-20 · js/deskbook.js) : 서랍장 칸에만 · 📔 다이어리 칸 = 다이어리 네 종류 (빈 것 · 쓴 것) · 📒 스티커첩 칸 = 스티커바인더 · 이형지북 (빈 것 · 채운 것) · 둘은 한 칸에 섞지 않아요
           🧩 표지 · 내지 칸 = 바인더 재료 · 종류마다 서랍 하나 (1364 · ✏️ 문구 · 🏷️ 스티커처럼 · 칸 이름 = 'dy' · 'ab' · 'bm') */
        const DKBK = { dy: ['dy', '다이어리', '', '📔', 'b'], ab: ['ab', '스티커첩', '', '📒', 'b'], bm: ['bm', '표지 · 내지', '', '🧩', 'b'] };   // 🧩 = 바인더 재료 서랍 (도련 11-20 · 1355 · js/deskbook.js)
        const dkBk = k => /^(dy|ab|bm)$/.test(k || '') ? k : '';   // 책 서랍이면 'dy' · 'ab' · 🧩 'bm'
        const dkSlotK = k => dkBk(k) || k;                                     // 칸에 적는 이름 = 종류 하나 (도련 11-21 · 1364 : 📔 📒 🧩 도 ✏️ 문구처럼 한 칸만)
        const dkWins = () => DK_FNS.filter(f => DK_FN_OK.includes(f[0])).map(f => f.concat('fn')).concat([DKBK.dy, DKBK.ab, DKBK.bm], DKB_STK.map(k => ['h:' + k, DKH_NAMES[k], '', DK_HIC[k], 'h']));   // 🗄️ 스티커는 종류마다 따로 (서랍 한 칸 = 한 종류 · 도련 11-01)
        const dkWin = id => (id && dkBk(id) ? [id].concat(DKBK[dkBk(id)].slice(1)) : null) || (id && dkWins().find(x => x[0] === id)) || null;
        window.dkWin = dkWin;
        function deskFnMap() {                                                    // 연결한 기능 → 책상 위 소품 (소품마다 하나)
            if (DK.edit) return DK.editFn;                                        // 🛠 꾸미는 동안은 고치는 중인 연결
            const v = typeof prefGet === 'function' ? prefGet(DK_FN_KEY, DK_FN_LOCAL) : null;
            const got = v && typeof v === 'object' ? v : {};
            const ids = dkOnDesk().map(o => o.u), used = new Set(), m = {};
            Object.keys(got).forEach(k => { const u = got[k]; const o = k.startsWith('h:') && DK.items.find(x => x.u === u); if (o && dkWin(k) && !dkSlots(o.id) && dkHoldOk(o.id).includes(k) && ids.includes(u) && !used.has(u)) { m[k] = u; used.add(u); } });   // 서랍장 = 칸에만   // 🛍️ 상품 창 (저절로 붙이지 않아요)
            DK_FNS.forEach(([k]) => { const u = got[k], o = u && DK.items.find(x => x.u === u), h = o && dkHold(o.id); if (!h || !h.all || !h.all.includes(k)) return; if (u && ids.includes(u) && !used.has(u)) { m[k] = u; used.add(u); } });   // 다꾸러가 연결한 것만 (처음엔 아무것도 · 저절로 붙이지 않아요 · 도련 10-31)
            return m;
        }
        const dkFnOf = u => { const m = deskFnMap(); return Object.keys(m).find(k => m[k] === u) || ''; };
        /* 🛠 🔗 기능 연결 창에서 고르기 (도련 10-30 · 모든 창 한 목록) : 한 창 = 한 자리 (다른 곳에 있던 그 창은 옮겨 와요)
           · 소품 전체 = 창 하나 (다시 고르면 빼기) · 서랍장 = 칸(s)마다 창 하나 (미리 정한 칸 · 도련 11-01) */
        function dkWinFree(k, m, keep) {                                          // 창 k 를 다른 자리에서 빼요 (keep = 남길 칸 'u|k')
            Object.keys(m).forEach(x => { if (x === k) delete m[x]; });
            const H = dkHomes(); let ch = false;
            Object.keys(H).forEach(u => { const L = H[u].filter(e => e.k !== k || `${u}|${k}` === keep); if (L.length !== H[u].length) { ch = true; if (L.length) H[u] = L; else delete H[u]; } });
            if (ch) dkHomesSet(H);
        }
        async function deskFnPick(fn, s) {                                        // 🛠 🔗 넣을 것 고르기 : s = 서랍 칸 (서랍장) · fn '' = 칸 비우기
            const el = DK.sel; if (!DK.edit || !el) return; const u = el.dataset.u, m = DK.editFn, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id);
            if (S) {
                const cur = (dkHomes()[u] || []).find(e => e.s === s); if (fn && cur && (dkBk(cur.k) || cur.k) === fn) return;
                const H0 = dkHomes(), pu = fn && Object.keys(H0).find(x => H0[x].some(e => e.k === fn)), pe = pu && H0[pu].find(e => e.k === fn);   // 🏷 옮겨도 이름표는 따라가요
                if (pe) await dkSlotStuff(fn, pu, pe.s, u, s);                     // 안에 든 것도 같이 (✏️ 문구 · 📔 📒 🧩 책)
                if (fn) dkWinFree(fn, m);                                         // 다른 곳(다른 칸 포함)에 있으면 이리로 옮겨요 · 🗄️ 문구함도 서랍 하나만 (도련 11-13 · 스티커처럼)
                const H = dkHomes(); H[u] = (H[u] || []).filter(e => e.s !== s); if (fn) H[u].push(Object.assign({ k: dkSlotK(fn, s), s, r: S[s] }, pe && pe.tag ? { tag: dkzTagMove(pe.tag, pe.r, S[s]) } : {})); if (!H[u].length) delete H[u]; dkHomesSet(H);
                DK.zone = fn ? `${u}|${dkSlotK(fn, s)}` : null;
            } else if (m[fn] === u) delete m[fn];                                 // 소품 전체 = 풀기
            else { Object.keys(m).forEach(k => { if (m[k] === u) delete m[k]; }); dkWinFree(fn, m); m[fn] = u; }
            deskFnPaint(); dknPaintAll(); dkzPaint(); deskTipPaint(); deskEditPaint();
        }
        function deskFnPaint() {
            if (window.dkwDeskSoon) dkwDeskSoon();                                // ✏️ 책상 펜꽂이에 꽂힌 도구 (js/deskgd.js · 소품을 다시 그리거나 연결이 바뀌면)
            const m = deskFnMap(), of = {}; Object.keys(m).forEach(k => { of[m[k]] = k; });
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const fn = of[el.dataset.u], f = dkWin(fn), d = dkDef(el);
                DK_FNS.forEach(x => el.classList.remove('fn-' + x[0]));
                if (f) { el.dataset.fn = fn; if (f[4] === 'fn') el.classList.add('fn-' + fn); el.title = f[1]; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${d.name} · ${f[1]}`); }
                else { delete el.dataset.fn; el.removeAttribute('title'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', d.name || ''); }
            });
        }
        /* 기능 실행 = 숨긴 하단 메뉴 버튼을 대신 눌러요 (필기 붙이기 · 카페 · 다시 누르면 닫기 … 하단 메뉴와 똑같이)
           스티커 · 카페는 다이어리에 쓰는 거라 책상에 놓인 다이어리를 먼저 펴요 · 문구함은 펴지 않고 그대로 열어요 (꺼낼 때만 다이어리가 필요) · 🏪 기본상품점 · 📦 보관함은 바로 */
        function deskRun(fn) {
            if (fn && fn.startsWith('h:')) { dkHomeOpen(fn.slice(2)); return; }    // 🛍️ 상품 창 (그 종류 보관함)
            if (dkBk(fn)) { if (fn === 'dy' || dkBk(fn) === 'dy') setTimeout(() => window.dyOpen && dyOpen('다이어리'), 0); return; }   // 📔 📒 책 서랍은 칸을 눌러야 (js/deskbook.js · 여기 = 칸 없이 불렸을 때만)
            if (fn === 'shop') { setTimeout(() => window.shopSceneOpen ? shopSceneOpen() : window.openShelf && openShelf(), 0); return; }   // 🏪 가게 안으로 (js/shopscene.js)
            if (fn === 'edit') { setTimeout(deskEditOpen, 0); return; }
            if (fn === 'box') { setTimeout(deskBoxOpen, 0); return; }
            if ((fn === 'pc' || fn === 'gd') && window.dkwOpenFor && UI.desk()) { setTimeout(() => dkwOpenFor(''), 0); return; }   // ✏️ 🗄️ 문구가 든 곳 (펜꽂이 · 서랍은 소품을 누르면 그곳 · js/deskgd.js)   // 🗄️ 서랍장 문구함 칸 = 서랍이 열려요 (📱 폰은 예전 문구함 창)                // 📦 소품함 (다이어리를 띄우지 않아요)
            if (fn === 'skin' && window.dyOpen) { setTimeout(() => dyOpen('다이어리'), 0); return; }   // 📔 책상에서는 바로 다이어리 보관소 (배경지는 책상에서 못 써서 메뉴를 건너뛰어요 · 도련 10-28)
            if (fn === 'set') { setTimeout(() => window.openSettingsMenu && openSettingsMenu(), 0); return; }   // ⚙ 설정 (하단 메뉴 ⚙ 버튼은 영구 삭제 · 도련 11-10)
            const f = DK_FNS.find(x => x[0] === fn), b = f && f[2] && document.querySelector('.toolbar .' + f[2]); if (!b) return;
            const go = () => { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); b.click(); };
            if (!['skin', 'set', 'gd', 'sticker', 'cafe'].includes(fn) && !document.documentElement.classList.contains('desk-show')) { deskOpenDiary(); setTimeout(go, 620); }   // ⭐ 스티커 · ☕ 카페도 다이어리를 안 띄워요 (도련 10-28 · 책상 위 바인더가 공중에 뜨지 않게) · 📔 다이어리 · ⚙ 설정 · ✏️ 문구함은 다이어리를 띄우지 않아요 (도련 10-28)
            else setTimeout(go, 0);
        }
        /* 다이어리를 펴 둔 동안 : 소품은 다이어리 뒤라 직접 안 눌려요 → 빈 곳을 톡 한 자리에 기능 소품이 맨 앞에 보이면 그 기능 (js/drive.js) */
        /* 👆 누르는 곳 = 그림 모양대로 (도련 10-28 · 소품 네모 칸이 아니라 그림이 그려진 곳만 · 투명한 곳은 아래 소품으로) · 한 가지 방법 (도련 11-12 · 코드 정리 : 소품 그림 · 앞벽 마스크 같은 읽기)
             dkPix(그림, 'a' 투명도 | 'm' 마스크 하얀 정도) = 작은 지도 (가로 최대 160칸 · 한 번 만들어 기억) · dkPixAt = 그 화면 자리 값 (테두리는 주변 r 칸 넉넉하게)
             dkBody(소품, x, y) = 'front' 담는 소품의 앞벽(상품공방 '앞벽 마스크' 하얀 곳) · 'solid' 그림 위 · '' 투명한 곳 → 앞벽 = 담긴 것 말고 그 소품 (dkMaskWire) · 투명 = 아래 소품으로 (dkHitWire) */
        const DK_PIX = new Map();                                                 // 'a|주소' · 'm|주소' → { w, h, v: Uint8Array } | 'wait' | 'bad'
        function dkPix(src, mode, img) {
            const key = mode + '|' + src, m = DK_PIX.get(key); if (m) return m.v ? m : null;
            const read = im => { try {
                const k = Math.min(1, 160 / im.naturalWidth), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
                const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
                const d = x.getImageData(0, 0, w, h).data, v = new Uint8Array(w * h);
                for (let i = 0; i < v.length; i++) v[i] = mode === 'm' ? Math.round(d[i * 4 + 3] / 255 * (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3) : d[i * 4 + 3];   // 마스크 = 하얀 정도 · 그림 = 투명도
                DK_PIX.set(key, { w, h, v });
            } catch (e) { DK_PIX.set(key, 'bad'); } };                            // 읽을 수 없는 그림
            if (img && img.complete && img.naturalWidth) { read(img); const r = DK_PIX.get(key); return r.v ? r : null; }   // 화면에 이미 있는 그림 = 바로
            DK_PIX.set(key, 'wait');
            const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => read(im); im.onerror = () => DK_PIX.set(key, 'bad');
            if (img) img.addEventListener('load', () => { if (DK_PIX.get(key) === 'wait') DK_PIX.delete(key); }, { once: true });
            im.src = new URL(src, location.href).href;
            return null;
        }
        function dkPixAt(m, el, cx, cy, r, cut) {                                 // 소품 그림 칸 기준 그 자리 값이 cut 넘나요
            const im = el.querySelector(':scope > img') || el, R = im.getBoundingClientRect(); if (!R.width) return false;
            const fx = el.classList.contains('dk-fl') ? R.right - cx : cx - R.left, px = Math.floor(fx / R.width * m.w), py = Math.floor((cy - R.top) / R.height * m.h);   // ↔ 돌린 소품
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = px + dx, y = py + dy; if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.v[y * m.w + x] > cut) return true; }
            return false;
        }
        function dkBody(el, cx, cy) {
            if (el.classList.contains('dk-lt')) return window.dlSolid && dlSolid(el, cx, cy) ? 'solid' : '';   // 💡 전구줄 = 줄 · 전구 위 (js/desklights.js)
            const img = el.querySelector(':scope > img'), R = (img || el).getBoundingClientRect();
            if (cx < R.left || cx > R.right || cy < R.top || cy > R.bottom) return '';
            const d = dkDef(el);
            if (d.front && d.hold) {                                              // 🧺 담는 소품 = 앞벽 먼저
                const mk = dkPix(d.front, 'm');
                if (mk ? dkPixAt(mk, el, cx, cy, 0, 128) : (Array.isArray(d.mouth) && (cy - R.top) / R.height * 100 >= d.mouth[2])) return 'front';   // 못 읽었으면 = 입구 줄 아래
            }
            const src = img && (img.currentSrc || img.src), m = src && dkPix(src, 'a', img);
            return !m || dkPixAt(m, el, cx, cy, 2, 40) ? 'solid' : '';           // 읽을 수 없는 그림이면 네모 전체
        }
        const dkSolidAt = (el, cx, cy) => !!dkBody(el, cx, cy);
        function dkItemsAt(cx, cy) {                                              // 그 자리의 소품 (위에 보이는 것부터)
            const seen = new Set();
            return document.elementsFromPoint(cx, cy).map(e => e.closest && e.closest('#deskStage .desk-item')).filter(e => e && !seen.has(e) && seen.add(e));
        }
        window.dkMaskWarm = () => DESK_ITEMS.forEach(d => { if (d.front && d.hold) dkPix(d.front, 'm'); });   // 앞벽 지도 미리
        (function dkMaskWire() {                                                  // 👆 앞벽 누르기 = 그 소품 (담긴 것보다 먼저 · 평소 책상 · 💻 📲)
            let p = null;
            document.addEventListener('pointerdown', ev => {
                if (ev.button > 0 || DK.edit || !UI.desk() || ev.dkPass) return;
                const st = document.getElementById('deskStage'), t = ev.target; if (!st || !t || !t.closest || !st.contains(t)) return;
                if (!t.closest('#deskStage .desk-item')) return;
                const top = dkItemsAt(ev.clientX, ev.clientY).find(e => dkSolidAt(e, ev.clientX, ev.clientY)); if (!top || dkBody(top, ev.clientX, ev.clientY) !== 'front') return;   // 그 자리 맨 위 소품(투명한 곳은 건너뛰고)의 앞벽일 때만
                ev.stopImmediatePropagation(); ev.preventDefault();
                p = { el: top, id: ev.pointerId, x: ev.clientX, y: ev.clientY };
            }, true);
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return; const q = p; p = null; ev.stopImmediatePropagation(); eat = Date.now();
                if (ev.type === 'pointerup' && Math.hypot(ev.clientX - q.x, ev.clientY - q.y) < 12) dkHomeTap(q.el, ev.clientX, ev.clientY);   // 톡 = 확대 (밖에 나온 담을 것이 있으면 넣기 · dkHomeTap 그대로)
            };
            document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
            let eat = 0; document.addEventListener('click', ev => { if (Date.now() - eat < 400) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);   // 뒤따르는 click 은 담긴 것으로 안 가요
        })();
        (function dkHitWire() {                                                   // 투명한 곳을 누르면 그 아래 소품으로 넘겨요
            let off = [];
            const back = () => { off.forEach(e => { e.style.pointerEvents = ''; }); off = []; };
            document.addEventListener('pointerdown', ev => {
                if (ev.dkPass || !ev.target.closest || !ev.target.closest('#deskStage .desk-item')) return;
                const L = dkItemsAt(ev.clientX, ev.clientY), i = L.findIndex(e => dkSolidAt(e, ev.clientX, ev.clientY));
                if (i === 0) return;                                              // 맨 위 소품의 그림 위 = 그대로
                if (i < 0 && DK.edit && L[0] && L[0].classList.contains('dk-lt')) return;   // 💡 전구줄 네모 안 빈 곳 (아래에 다른 소품이 없으면) = 줄째 옮기기 (🛠 꾸미기 · 🏪 적용해보기 · 도련 11-12)
                ev.stopPropagation(); ev.preventDefault();
                back(); off = i < 0 ? L : L.slice(0, i); off.forEach(e => { e.style.pointerEvents = 'none'; });
                const t = document.elementFromPoint(ev.clientX, ev.clientY); if (!t) { back(); return; }
                const n = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, clientX: ev.clientX, clientY: ev.clientY, screenX: ev.screenX, screenY: ev.screenY, pointerId: ev.pointerId, pointerType: ev.pointerType, isPrimary: ev.isPrimary, button: ev.button, buttons: ev.buttons });
                try { if (ev.target.hasPointerCapture && ev.target.hasPointerCapture(ev.pointerId)) ev.target.releasePointerCapture(ev.pointerId); } catch (e) {}   // 📱 터치(아이패드)는 처음 누른 그림이 손가락을 붙잡아서 손 뗀 신호가 아래 소품에 안 가요 → 놓아 줘요 (도련 10-28 : 스탠드 뒤 시계 ⚙ 설정이 안 열림)
                n.dkPass = true; t.dispatchEvent(n);
                const end = () => { setTimeout(back, 60); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); };
                addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
            }, true);
        })();
        function deskTapAt(x, y) {
            if (UI.menu() || DK.edit) return false;
            const top = [...document.querySelectorAll('#deskStage .desk-item')].filter(el => dkSolidAt(el, x, y))   // 그림 모양대로
                .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
            if (!top) return false;
            if (window.dcTap && dcTap(top, x, y)) return true;
            if (dkHomeTap(top, x, y)) return true;
            if (!top.dataset.fn) return false;
            deskRun(top.dataset.fn); return true;
        }
        /* ⚙️ 설정 📖 다이어리 바탕 칸 그리기 (js/show.js 가 설정을 다시 읽을 때도 → 다른 기기에서 바뀐 소품도 여기서 다시) · 🪑 책상 / ▤ 하단 메뉴 고르기는 영구 삭제 (도련 11-12) */
        function deskModeRender() {
            deskSyncItems();
            if (window.dsUnderPaint) dsUnderPaint();                                // 🪵 책상판 무늬 / 🌈 배경지 (js/deskskin.js)
            if (document.getElementById('deskStage')) deskFnPaint();
        }
        function deskSyncItems() {                                                 // 드라이브 설정을 읽은 뒤 · 다른 기기에서 바뀌었으면 다시 그려요
            if (DK.drag || DK.edit || DK.filing || !document.getElementById('deskStage')) return;
            const prev = DK.seen; dkLoad();
            if (DK.seen !== prev) { deskItemsRender(); deskBoxRender(); }
            deskBagsPaint();                                                       // 🛍️ 봉투 · 처음 봉투 안내도 드라이브 것으로
            giftEnsure().then(() => { if (window.schedKick) schedKick(); dkFilesFill(); if (window.gdFilesFill) gdFilesFill(); if (window.mineSoon) mineSoon(); });   // 📦 선물도 실물로
        }

        /* 🚪 이동 창 (도련 10-31) : 🏪 기본상품점 (가게 안에서는 🚪 내 방) + ☕ 칸 전부 (#moveCafe · 새 칸 = index.html 에 한 줄)
           칸 톡 = 이동 창 닫고 → 카페 칸이면 카페 창의 그 칸 · 준비중 · 따로 여는 것(인형 · 펫 …)은 그것만 */
        /* 📍 지금 있는 장소 = 이동 창 칸의 data-place 이름표와 같은 이름 (새 장소 = 여기 한 줄 + 칸에 이름표) */
        function deskHere() {
            if (window.shopSceneOn && shopSceneOn()) return 'shop';
            if (document.body.classList.contains('craft-on')) return 'craft';   // 🎨 다꾸 작업실 (js/craft.js)
            if (document.body.classList.contains('post-on')) return 'post';
            if (document.body.classList.contains('world-on')) return 'world';   // 🌳 말랑 광장 (js/world.js)
            if (document.body.classList.contains('tarot-on')) return 'tarot';
            if (document.body.classList.contains('arc-on')) return 'game';
            if (document.body.classList.contains('gacha-on')) return 'gacha';
            if (document.body.classList.contains('cal-on')) return 'cal';
            if (document.body.classList.contains('bth-on')) return 'booth';   // 📸 포토부스 거리 (js/boothroom.js)
            if (document.body.classList.contains('sgb-on')) return 'share';   // 🌈 스티커 공유 (js/stickershare.js)
            return 'room';
        }
        function deskMoveOpen() {
            if (window.evLiveCheck) evLiveCheck();                               // 🎉 지금 열린 이벤트 광장이 있나 (js/service.js · 1분에 한 번까지 · 칸을 저절로 보여요)
            const box = document.getElementById('moveCafe'), here = deskHere();
            const rm = document.getElementById('moveRoom'), ph = UI.menu();   // 💻 📲 하단 메뉴 화면도 책상이 없어요 (도련 11-10)   // 📱 폰은 내 방(책상)이 없어요 → '다이어리' = 하단 메뉴 넷이 있는 다이어리 화면으로 (도련 11-09)
            if (rm) rm.innerHTML = ph ? '<span class="svc-cat-icon">📔</span><b>다이어리</b><small>다이어리로 돌아가기</small>' : '<span class="svc-cat-icon">🚪</span><b>내 방</b><small>책상으로 돌아가기</small>';
            document.querySelectorAll('#moveModal > .modal-content > .svc-cats > [data-place]').forEach(b => { b.hidden = b.dataset.place === here; });   // 📍 지금 있는 곳은 목록에서 빼요 (도련 10-31 · 규칙 하나 · 칸마다 data-place 이름표)
            if (box) box.querySelectorAll('.svc-cat').forEach(b => b.classList.toggle('mv-here', !!b.dataset.place && b.dataset.place === here));   // 📍 지금 있는 곳은 빼요
            if (typeof svcDailyBadges === 'function') svcDailyBadges();
            openModal('moveModal');
        }
        window.deskMoveOpen = deskMoveOpen;
        /* ☕ 이동 칸 톡 (#moveCafe = 칸 원본 · 예전엔 카페 목록 창 #svcCats 를 베꼈어요 · 도련 11-10) : 이동 창 닫고 지금 장소를 떠난 뒤 그 칸 · 🚧 (준비중) · 👭 모임방(data-keep) = 이동 창 · 지금 장소 그대로 */
        document.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('#moveCafe .svc-cat'); if (!b) return;
            if (/준비중/.test(b.textContent) || b.hasAttribute('data-keep')) return;
            closeModal('moveModal'); deskReset(); if (window.shopSceneOn && shopSceneOn()) shopSceneClose(true);
        }, true);
        /* 🔽 오른쪽 위 메뉴 셋 (도련 11-01) : 🛠 책상 꾸미기 · ✂️ 스티커 만들기(→ 🎨 다꾸 작업실) · 📒 스티커 정리 · 한 개만 보이고 ▾ 를 누르면 나머지 둘
           다른 곳에 갔다 내 방으로 돌아올 때마다(deskGoRoom) 보이는 메뉴가 다음 것으로 돌아가요 (이 창이 열려 있는 동안만 기억 · 처음 = 책상 꾸미기) */
        const DTM_ITEMS = [['책상 꾸미기', () => deskRun('edit')], ['스티커 정리', () => window.bkSortOpen && bkSortOpen()], ['바인더 조립', () => window.bndOpen && bndOpen()]];   // 🧩 바인더 조립 공간 (도련 11-07 · js/binderroom.js) · 🍽 오늘 쓸 스티커는 📱 폰만 (도련 11-13 · 책상은 다이어리모드로 충분)
        /* ✂️ 스티커 만들기는 뺐어요 (도련 11-14 : 책상에서는 📱 태블릿으로 만들어요 · openCraft 코드는 그대로) */
        const DTM = { i: 0 };
        /* 🔽 ▾ 메뉴 = 틀 하나 (도련 11-23 · 1421 '공통 기능은 하나로' · 🛠 책상 꾸미기 ▾ · 🚪 이동 ▾ 가 같이 써요 · 새 ▾ 메뉴 = DKM 에 한 줄)
             DKM[id] = { items: [[이름, 할 일]], cur: () => 지금 칸 (있으면 버튼 글씨 = 그 이름 · 목록에 분홍) , name: 고정 글씨, before: 고르기 직전 }
             목록은 하나만 열려요 · 밖 톡 = 닫기 · 고르면 dkModesOff → deskTopGo (다이어리 · 모드를 정리한 뒤) */
        const DKM = {};
        const dkMenuHtml = (id, name, main) => `<span class="dtm" id="${id}"><button type="button" class="desk-shop-go dtm-main"${main ? ` id="${main}"` : ''} onclick="dkMenuToggle('${id}')" aria-haspopup="menu" aria-expanded="false" aria-label="${name}"><span class="dtm-t">${name}</span><b aria-hidden="true">▾</b></button><span class="dtm-list" hidden></span></span>`;
        function dkMenuPaint(id) {
            const m = document.getElementById(id), M = DKM[id]; if (!m || !M) return;
            const c = M.cur ? M.cur() : -1;
            if (c >= 0) m.querySelector('.dtm-t').textContent = M.items[c][0];
            m.querySelector('.dtm-list').innerHTML = M.items.map((x, i) => `<button type="button" role="menuitem" class="${i === c ? 'on' : ''}" onclick="dkMenuRun('${id}', ${i})">${x[0]}</button>`).join('');   // 지금 메뉴도 목록에 (분홍 · 정리 책상 '씰스티커 ▾' 목록처럼 · 도련 11-11)
        }
        function dkMenuToggle(id, on) {
            const m = document.getElementById(id); if (!m) return;
            const L = m.querySelector('.dtm-list'), open = on === undefined ? L.hidden : on;
            if (open) Object.keys(DKM).forEach(k => { if (k !== id) dkMenuToggle(k, false); });   // 목록은 하나만
            L.hidden = !open; m.classList.toggle('open', open); m.querySelector('.dtm-main').setAttribute('aria-expanded', String(open));
        }
        function dkMenuRun(id, i) { dkMenuToggle(id, false); const M = DKM[id], it = M && M.items[i]; if (!it) return; if (M.before) M.before(); dkModesOff(); deskTopGo(it[1]); }
        document.addEventListener('pointerdown', e => { Object.keys(DKM).forEach(k => { const m = document.getElementById(k); if (m && m.classList.contains('open') && !m.contains(e.target)) dkMenuToggle(k, false); }); }, true);
        window.dkMenuToggle = dkMenuToggle; window.dkMenuRun = dkMenuRun;
        /* 🛠 책상 꾸미기 ▾ (옛 이름 dtmPaint · dtmToggle · dtmRun = 위 틀을 가리키기만) */
        DKM.deskTopMenu = { items: DTM_ITEMS, cur: () => DTM.i, before: () => { if (window.dsClear) dsClear(); } };
        const dtmPaint = () => dkMenuPaint('deskTopMenu'), dtmToggle = on => dkMenuToggle('deskTopMenu', on), dtmRun = i => dkMenuRun('deskTopMenu', i);
        /* 📒 🧩 책상 모드 (도련 11-14) : 스티커정리모드 · 바인더조립모드 = 다이어리모드처럼 책상 위 · 오른쪽 위 메뉴는 그 모드 이름 · 다른 메뉴 · 이동을 누르면 그 모드는 닫혀요 */
        let dtmPrev = null;
        function dtmShow(name) {
            if (name) { const i = DTM_ITEMS.findIndex(x => x[0] === name); if (i < 0) return; if (dtmPrev == null) dtmPrev = DTM.i; DTM.i = i; }
            else { if (dtmPrev == null) return; DTM.i = dtmPrev; dtmPrev = null; }
            dtmPaint();
        }
        function dkModesOff() {
            try { if (window.bndIsOpen && bndIsOpen() && window.bndClose) bndClose(); } catch (e) {}
            try { if (window.abSpaceOff) abSpaceOff(); } catch (e) {}
        }
        window.dtmShow = dtmShow; window.dkModesOff = dkModesOff;   // 🧺 공중에 떠 있는 스티커창은 바구니로 정리 (이동처럼 · 도련 11-09)
        function dtmNext() { DTM.i = (DTM.i + 1) % DTM_ITEMS.length; dtmPaint(); }
        /* 🚪 이동 ▾ (도련 11-23 · 위 ▾ 틀 그대로) : [이동] = 갈 곳 고르는 창 · [설정] = ⚙ 설정 메뉴 · [내 방 나가기] = 저장 게이지 → 인사 → 🌙 불 꺼진 문 → 앱 끄기 (js/roomexit.js) */
        const DKG_ITEMS = [['장소', () => deskMoveOpen()], ['설정', () => openSettingsMenu()]];   // 🌙 잠들기 = 왼쪽 아래 ⏻ 전원 버튼으로 옮겼어요 (도련 12-04 · js/roomexit.js rxPower)   // ⚙ 설정 = 예전 이동 창 왼쪽 위 '설정' 버튼 자리 (💻 📲 에선 이동 창에서 뺐어요 · 도련 11-23)
        DKM.deskMoveMenu = { items: DKG_ITEMS };
        window.DTM = DTM; window.dtmToggle = dtmToggle; window.dtmRun = dtmRun;
        function deskLeave() { if (window.bndClose) bndClose(); if (window.closeCraft) closeCraft(); if (window.closeCalRoom) closeCalRoom(); if (window.closeBoothPlace) closeBoothPlace(); if (window.closeStickerShare) closeStickerShare(); if (window.closePostRoom) closePostRoom(); if (window.closeWorld) closeWorld(); if (window.closeTarotRoom) closeTarotRoom(); if (window.closeArcRoom) closeArcRoom(); if (window.closeGacha && document.body.classList.contains('gacha-on')) closeGacha(); }      // 📅 달력(벽)에서 다른 곳으로 = 달력을 떠나요
        function deskGoRoom() {                                                  // 🚪 내 방 = 어디서든 내 방 문을 지나 책상으로 (도련 10-31 · 가게는 가게 연출 · 그 밖 = roomGo)
            dtmNext();                                                           // 🔽 돌아올 때마다 오른쪽 위 메뉴가 다음 것으로 (도련 11-01)
            if (window.shopSceneOn && shopSceneOn()) { shopSceneClose(); return; }
            if (window.roomGo) roomGo(deskLeave); else deskLeave();
        }
        window.deskLeave = deskLeave; window.deskGoRoom = deskGoRoom;
        /* 🧹 내 방을 떠날 때 처음처럼 (도련 11-11 : 🏪 샵 · 🚪 다른 곳에 갈 때 책상 위에 떠 있던 것이 따라오지 않게)
             창 = 닫기 (✕ 를 누른 것과 같이) · 상품 = 제자리로 (꺼내 둔 스티커 · 테이프 = 바구니 · 뽑아 둔 테이프 = 되감기) · 🚪 이동 창 · 알림 창은 그대로 */
        function deskReset() {
            const on = m => m.style.display === 'flex' || m.style.display === 'block';
            document.querySelectorAll('.modal').forEach(m => { if (m.id === 'moveModal' || m.id === 'customAlertModal' || !on(m)) return; const x = m.querySelector('.mt-x'); try { if (x) x.click(); } catch (e) {} if (on(m)) m.style.display = 'none'; });
            if (window.dsClear) dsClear();                                       // 🎀 꺼내 둔 스티커 · 테이프 = 바구니로
            if (window.dkwClose) dkwClose();                                     // ✏️ 🗄️ 펜꽂이 · 문구함 (서랍도 닫혀요)
            if (window.dkwPendOff) dkwPendOff();                                 // ✋ 다이어리를 기다리던 문구 = 제자리로
            ['dktZoom', 'dkbZoom'].forEach(id => { const z = document.getElementById(id); if (z && !z.hidden && window.dkwZoomOut) dkwZoomOut(z, true); });   // 🎀 🧺 확대한 정리함 · 책 바구니 (작은 소품 다시 보여요)
            deskBagOpen(-1);                                                     // 🛍️ 봉투 속 창 (상품은 봉투에 그대로)
            if (DK.edit) deskEditEnd(false);                                     // 🛠 책상 꾸미기 = 취소 (처음대로)
            try { dkvMenu(null); dknPanel(false); dknEmoClose(); const lb = document.getElementById('dkvLbPanel'); if (lb) lb.hidden = true; } catch (e) {}
            if (window.tmClose) tmClose(); dtmToggle(false); deskSelect(null);
            deskLeave();                                                         // 🧩 바인더 조립 · 작업실 · 달력 … 방들
        }
        window.deskReset = deskReset;
        /* ✕ 책상으로 (도련 11-15) : 📔 다이어리모드 · 📒 스티커정리모드 · 🧩 바인더조립모드에선 오른쪽 위 메뉴 · 이동 대신 이 ✕ 하나 (css/anime.css .dk-mode-x)
           톡 = 📒 🧩 저장하지 않고 나가기 (정리 · 조립한 게 있으면 한 번 물어요 · 저장은 ✔ 완료 · 도련 11-15) · 📔 = 꾸미던 게 있으면 [💾 임시보관] [그냥 닫기] 묻고 다이어리를 책상에 내려놓기 (밖 톡으로는 안 나가요 · 1219) · ⛔ 예전 🔑 잠금 스위치(dkLock)는 영구 삭제 */
        function dkModeXBuild() {
            if (document.getElementById('dkModeX')) return;
            const b = document.createElement('button'); b.type = 'button'; b.id = 'dkModeX'; b.className = 'dk-mode-x'; b.textContent = '✕';
            b.setAttribute('aria-label', '닫기'); b.title = '책상으로';
            b.addEventListener('pointerdown', e => e.stopPropagation());
            b.addEventListener('click', e => { e.stopPropagation(); dkModeExit(); });
            document.body.appendChild(b);
        }
        async function dkModeExit() {
            const ab = document.getElementById('basketKindModal');
            if (ab && ab.classList.contains('abs-dkmode') && ab.style.display === 'flex') { if (window.abCancel) abCancel(); return; }   // 📒 스티커정리모드 (✕ = 저장 안 하고 · 정리한 게 있으면 물어요 · 도련 11-15)
            if (window.bndIsOpen && bndIsOpen()) { if (window.bndCancel) bndCancel(); else if (window.bndClose) bndClose(); return; }   // 🧩 바인더조립모드 (✕ = 조립 안 하고 · 놓은 게 있으면 물어요)
            if (document.documentElement.classList.contains('dk-bgon') && window.deskCloseDiary) {                                  // 📔 다이어리모드 = 꾸미던 게 있으면 묻고 (도련 11-15 · js/pagedone.js pgCloseAsk)
                if (window.pgCloseAsk && !(await pgCloseAsk())) return;
                deskCloseDiary();
            }
        }
        window.dkModeExit = dkModeExit;
        function deskBuild() {
            const bg = document.getElementById('deskBg'); if (!bg || bg.querySelector('#deskStage')) return;
            dkLoad();
            bg.innerHTML = `<div id="deskStage" class="desk-stage"><img class="desk-room" src="img/desk-wide.webp?v=f5507e1cb0" alt="" draggable="false">
                <div class="dk-diary" id="deskDiary" aria-hidden="true"></div>   <!-- 📔 기준점만 (권 그림 = .dk-vol · dkVolsPaint) -->
                <i class="desk-guide h"></i><i class="desk-guide v"></i>
                <div class="desk-tip" id="deskTip"></div></div>
                <div class="desk-top-r">${dkMenuHtml('deskTopMenu', '')}${dkMenuHtml('deskMoveMenu', '장소', 'deskShopGo')}</div>`;   // 🔽 ▾ 메뉴 둘 = 틀 하나 (dkMenuHtml · 🛠 책상 꾸미기 ▾ · 🚪 이동 ▾)
            const tr = bg.querySelector('.desk-top-r'); if (tr) { document.body.appendChild(tr); Object.keys(DKM).forEach(dkMenuPaint); }
            dkModeXBuild();                                                       // ✕ 다이어리모드 · 스티커정리 · 바인더조립 = 오른쪽 위 ✕ (도련 11-15)   // 🪑 다이어리를 펼쳐도 보이게 (책상 그림 밖 · 맨 위 · 도련 10-31)   /* 🚪 오른쪽 위 이동 → 갈 곳 고르는 창 (index.html #moveModal · 도련 10-31 · 책상만 볼 때) */
            if (window.dsPaint) dsPaint();                                        // 🧱 벽지 · 🪵 책상 (js/deskskin.js)
            deskItemsRender();
            dkyApply();
            deskTipPaint(); deskModeRender();
        }
        /* 책상 위 소품을 목록대로 다시 그려요 */
        function deskItemsRender() {
            if (window.dkMaskWarm) setTimeout(dkMaskWarm, 0);                   // 🧺 앞벽 터치 영역 미리 읽기
            const st = document.getElementById('deskStage'); if (!st) return;
            deskSelect(null);
            st.querySelectorAll('.desk-item').forEach(el => el.remove());
            DK.base = {};
            const at = st.querySelector('.dk-diary');
            dkOnDesk().forEach(o => {
                const it = dkCat(o.id); DK.base[o.u] = { x: o.x, y: o.y };
                at.insertAdjacentHTML('beforebegin', deskItemHtml(it, o));
                deskWire(at.previousElementSibling);
                dkArtLoad(o);
            });
            DK.items.forEach(o => { if (o.at !== 'desk') dkArtLoad(o); });          // 📦 보관함의 사진 넣은 소품 그림도
            if (window.dcApplyAll) dcApplyAll();                                  // 💡 불빛 · 🔢 숫자 (js/deskcustom.js)
            dknPaintAll(); dkVolsPaint(); deskZAll(); deskTick(); deskFnPaint(); deskFit(); deskBagsPaint(); if (window.dktPaint) dktPaint(); if (window.dlPaint) dlPaint();   // 💡 전구줄   // 🎀 마테 정리함 롤   // 📔 나머지 다이어리 권
        }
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
            if (dkTryItem(it.u)) return;                                          // 🏪 가상 빈 방 소품 = 저장할 곳이 없어요 (deskTrial)
            if (!(DK.edit && DK.back)) { dkSave(); return; }
            if (!sys) return;
            const b = JSON.parse(DK.back.items), i = b.findIndex(x => x.u === it.u), rec = JSON.parse(JSON.stringify(it));
            if (i >= 0) b[i] = Object.assign(rec, { x: b[i].x, y: b[i].y, at: b[i].at }); else b.push(rec);   // 자리는 들어오기 전 그대로
            DK.back.items = JSON.stringify(b);
            dkItemsPut(b);
        }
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
            o.at = where; dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
            if (DK.edit && where === 'desk') { const el = document.querySelector(`#deskStage .desk-item[data-u="${u}"]`); if (el) deskSelect(el); }   // 놓은 소품을 바로 골라 줘요
        }
        async function deskDiscard(u) {                                          // 🚛 버리기 → 바로 영구 삭제 (js/bin.js · 도련 11-11 상품 = 쓰레기차)
            if (DK.partial && !(await dkOwnReady().catch(() => false))) return;   // 💤 먼저 가진 것 목록
            const o = DK.items.find(x => x.u === u); if (!o || dkFnBlock(u, '버릴')) return;
            if (!window.binAsk || !await binAsk(dkName(o))) return;
            DK.items = DK.items.filter(x => x.u !== u); dkSave();
            deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
            if (DK.edit) { if (window.showMsg) showMsg('🚛 버릴게요.<br><small>하단 ✔ 완료를 누르면 영구 삭제돼요 (✕ 취소 = 그대로)</small>'); return; }   // 🛠 꾸미는 중이면 확정할 때
            await dkBin([o]); binTold('');
        }
        /* 🚛 영구 삭제 (영구삭제 칸 + 받은- 파일 · 🎁 선물은 파일이 없어요) */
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
            purge: e => { if (!e.o.g) dkFileDel(e.o); }                          // 🔥 소품 폴더 받은- 파일 (🎁 선물은 파일이 없어요 · 사진 넣은 선물은 c 가 있어서 지워요)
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
        const deskShopList = () => (window.prodShelf ? prodShelf('책상소품') : []).map(dkItemOf).filter(Boolean).map(d => ({ id: d.id, name: d.name, src: d.pic || d.src, wall: !!d.wall, kind: d.kind, kn: d.kn, ki: d.ki }));   // 🏪 샵 = 늘 서버 모습 · kind = 코너 칸 (js/basket.js)
        /* 📦 소품 보관함 창 */
        /* 🗂 보관함 종류 칸 (도련 10-27 · 드라이브 종류 폴더와 같은 이름 : 서랍장 · 시계 · 책꽂이 … · 많아져도 찾기 쉽게) : 가진 종류만 · [이름 개수] */
        const dkKinds = () => [...new Set((typeof DESK_DIRS !== 'undefined' ? Object.keys(DESK_DIRS) : []).concat(DESK_ITEMS.map(d => d.kind)))];   // 🆕 새 종류도 (도련 11-06)
        const dkKindOf = o => (dkCat(o.id) || {}).kind || '';
        function dkTabs(list, key, fn) {                                          // → { html, kind, rows } · key = DK 에 기억할 칸 이름
            const have = dkKinds().filter(k => list.some(o => dkKindOf(o) === k));
            if (!have.includes(DK[key])) DK[key] = have[0] || '';
            const k = DK[key];
            return { kind: k, rows: list.filter(o => dkKindOf(o) === k),
                html: have.length ? have.map(x => `<button type="button" class="dk-tab${x === k ? ' on' : ''}" onclick="${fn}('${x}')">${dkKN(x)}<small>${list.filter(o => dkKindOf(o) === x).length}</small></button>`).join('') : '' };
        }
        function deskBoxTab(k) { DK.boxKind = k; DK.boxSel = null; deskBoxRender(); requestAnimationFrame(() => deskBoxTabShow()); }
        function deskTrayTab(k) { DK.trayKind = k; deskEditPaint(); }
        /* 📦 소품함 = 게임 인벤토리 (도련 10-28 시안) : 위 = 종류 탭(소품 그림) · 칸 = 내 소품 (🪑 민트 = 책상 위 · 연핑크 = 보관 중 · 보라 = 고른 것)
           · 첫 칸 ⊘ = 그 종류를 책상에서 모두 넣기 · 아래 = 넣기 / 책상에 놓기 · 🗑 버리기 · 🏪 받기 · 💻 책상에서는 오른쪽에 떠서 책상을 보며 꺼내요 */
        const DK_BOX_MIN = 15;   // 3칸 × 5줄 (B : 왼쪽 목록 옆 · 도련 10-28)                                                    // 칸이 모자라 보이지 않게 빈칸을 채워요
        function deskBoxRender() {                                                // B : 왼쪽 = 종류 세로 목록(따로 스크롤) · 오른쪽 = 칸(따로 스크롤) · 도련 10-28
            const box = document.getElementById('deskBoxList'); if (!box) return;
            if (DK.partial) { const m = document.getElementById('deskBoxModal'); if (!m || !/flex|block/.test(m.style.display)) return; box.innerHTML = '<p class="iv-load" style="padding:40px 12px;text-align:center;color:#a07f8b;font-weight:800;">📦 소품함을 여는 중…</p>'; dkOwnReady().then(ok => { if (ok && !DK.partial) deskBoxRender(); }, () => {}); return; }   // 💤 처음 열 때 가진 것 목록을 읽어요
            const keep = box.querySelector('.iv-side'), sTop = keep ? keep.scrollTop : null, gTop = (box.querySelector('.iv-in') || {}).scrollTop || 0;
            const kinds = dkKinds().filter(k => DESK_ITEMS.some(d => d.kind === k)), SK = window.dsBoxCells ? [['wallpaper', '벽지'], ['desktop', '책상']] : [];   // 다른 칸처럼 글씨만 (도련 10-28)   // 🧱 🪵 = js/deskskin.js
            if (DK.boxKind !== 'all' && !kinds.includes(DK.boxKind) && !SK.some(x => x[0] === DK.boxKind)) DK.boxKind = 'all';
            const HB = deskBagHold(), IT = HB && HB.u.size ? DK.items.filter(o => !HB.u.has(o.u)) : DK.items;   // 🛍️ 봉투 속 소품은 꺼낼 때까지 없어요
            const k = DK.boxKind, rows = k === 'all' ? IT.slice() : IT.filter(o => dkKindOf(o) === k);
            if (DK.boxSel && !rows.some(o => o.u === DK.boxSel)) DK.boxSel = null;
            const side = [['all', '전체', IT.length]].concat(kinds.map(kk => [kk, dkKN(kk), IT.filter(o => dkKindOf(o) === kk).length]))
                .concat(SK.map(([kk, n]) => [kk, n, dsCount(kk)]))
                .map(([kk, n, c], i) => `<button type="button" class="iv-tab${kk === k ? ' on' : ''}${i === 0 ? ' all' : ''}" onclick="deskBoxTab('${kk}')"><span>${n}</span><i>${c || ''}</i></button>`).join('');   // ✨ 새 모습 (js/snap.js · 있을 때만)
            if (SK.some(x => x[0] === k)) {                                       // 🧱 벽지 · 🪵 책상 : 톡 = 쓰기 · 🗑 버리기 (js/deskskin.js)
                const cs = dsBoxCells(k);
                box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${cs.join('')}${'<span class="iv-c empty"></span>'.repeat(Math.max(0, DK_BOX_MIN - cs.length))}</div>`
                    + `<div class="iv-name"><b>${dsName(k)}</b><small>톡 = ${k === 'wallpaper' ? '벽 전체에 바르기' : '책상 바꾸기'}${DK.edit ? ' · ✔ 완료 때 저장' : ''}</small></div></div></div>`;
                const sd2 = box.querySelector('.iv-side'); if (sd2 && sTop != null) sd2.scrollTop = sTop;
                return;
            }
            const cells = rows.map(o => `<button type="button" class="iv-c ${o.at === 'desk' ? 'desk' : 'box'}${o.u === DK.boxSel ? ' sel' : ''}" title="${dkName(o)}" onclick="deskBoxPick('${o.u}')"><img src="${dkSrc(o)}" data-art-u="${o.u}" alt="" loading="lazy">${o.at === 'desk' ? '<em>🪑</em>' : ''}</button>`);
            const none = k === 'all' ? '' : `<button type="button" class="iv-c no" title="책상에서 모두 넣기" onclick="deskBoxAllIn()"><b>⊘</b></button>`;
            const fill = Math.max(0, DK_BOX_MIN - (none ? 1 : 0) - cells.length);
            const o = rows.find(x => x.u === DK.boxSel);
            const act = o ? (o.at === 'box' ? `<button type="button" class="btn primary" onclick="deskPut('${o.u}', 'desk')">🪑 책상에 놓기</button>` : `<button type="button" class="btn" onclick="deskPut('${o.u}', 'box')">📦 넣기</button>`)
                + `<button type="button" class="btn iv-del" onclick="deskDiscard('${o.u}')" aria-label="버리기">🗑</button>` : '';
            box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${none}${cells.join('')}${'<span class="iv-c empty"></span>'.repeat(fill)}</div>`
                + `<div class="iv-name">${o ? `<b>${dkName(o)}</b><small>${o.at === 'desk' ? '🪑 책상 위' : '📦 보관 중'}</small>` : ''}</div>${o ? `<div class="iv-foot">${act}</div>` : ''}</div></div>`;
            const sd = box.querySelector('.iv-side'); if (sd && sTop != null) sd.scrollTop = sTop;   // 왼쪽 목록은 보던 자리 그대로
            const g = box.querySelector('.iv-in'); if (g && DK.boxSel) g.scrollTop = gTop;
        }
        window.deskBoxTabShow = deskBoxTabShow;
        function deskBoxTabShow() { const t = document.querySelector('#deskBoxList .iv-tab.on'), sd = t && t.closest('.iv-side'); if (!t || !sd) return; if (t.offsetTop < sd.scrollTop || t.offsetTop + t.offsetHeight > sd.scrollTop + sd.clientHeight) sd.scrollTop = t.offsetTop - sd.clientHeight / 2; }
        function deskBoxPick(u) { DK.boxSel = DK.boxSel === u ? null : u; deskBoxRender(); }
        function deskBoxAllIn() {                                                // ⊘ 이 종류를 책상에서 모두 보관함으로 (기능 소품은 그대로)
            const L = DK.items.filter(o => dkKindOf(o) === DK.boxKind && o.at === 'desk' && !dkFnOf(o.u));
            if (!L.length) { if (window.showMsg) showMsg('책상 위에 넣을 수 있는 소품이 없어요.<br><small>기능이 연결된 소품은 🛠 책상 꾸미기에서 바꿔요</small>'); return; }
            L.forEach(o => { o.at = 'box'; }); dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
        }
        function deskBoxOpen() {                                                  // 📦 소품함 (💻 책상 · ▤ 하단 메뉴 모두 같은 창)
            if (DK.partial && window.openModal) openModal('deskBoxModal');       // 💤 창부터 열고 (여는 중…) 목록을 읽어요
            deskBoxRender(); if (window.openModal) openModal('deskBoxModal'); requestAnimationFrame(deskBoxTabShow);
        }
        /* ---------- 🛠 책상 꾸미기 (도련 10-27) ---------- */
        function deskEditOpen() {
            const H = document.documentElement; if (UI.menu() || DK.edit) return;
            const wait = DK.partial;                                              // 💤 소품 목록을 아직 안 읽었어요 → 꾸미기는 바로 · 소품함은 다 읽은 뒤 (도련 11-08 · 오른쪽에 조용히 '불러오는 중')   // 💤 꾸미기 = 가진 것 전부가 있어야 해요
            if (H.classList.contains('desk-show')) { dkFoldShut(); H.classList.remove('desk-show'); }   // 펴 둔 다이어리는 접어서 책상에   // 펴 둔 다이어리는 책상에 내려놓고 (펼친 모양은 보일 때 그려요)
            document.querySelectorAll('.modal').forEach(m => { if (m.style.display === 'flex' || m.style.display === 'block') { const x = m.querySelector('.mt-x'); if (x) x.click(); else m.style.display = 'none'; } });
            DK.back = { items: JSON.stringify(DK.items), fn: JSON.stringify(deskFnMap()), home: JSON.stringify(dkHomes()) };   // 취소하면 이대로 (👆 칸 · 칸 이름표도)
            DK.editFn = JSON.parse(DK.back.fn); DK.edit = true;
            if (window.dsEditStart) dsEditStart();                                // 🧱 🪵 벽지 · 책상도 완료 때 저장 (js/deskskin.js)
            DK.volEdit = {}; dkyApply();                         // 📔 다이어리 자리 · 모습 = 모든 권 같은 틀 (.dk-vol · 펼쳐 볼 권도 · 도련 10-30)
            H.classList.add('desk-edit');
            deskSelect(null); deskFnPaint(); deskEditPaint();
            dkEditHello();                                                        // ✨ '꾸미기 시작!' 리본 (도련 10-28)
            if (!wait) { deskBoxOpen(); return; }                                 // 📦 소품함도 같이 (도련 11-04)
            dkBoxWait(true);
            dkOwnReady().then(ok => { dkBoxWait(false); if (!DK.edit) return; if (ok && !DK.partial) { if (!document.getElementById('deskBoxModal') || !/flex|block/.test(document.getElementById('deskBoxModal').style.display)) deskBoxOpen(); else deskBoxRender(); } else if (window.showMsg) showMsg('소품 목록을 읽지 못했어요.<br><small>인터넷을 확인하고 📦 소품함을 다시 눌러 주세요</small>'); },
                () => { dkBoxWait(false); if (DK.edit && window.showMsg) showMsg('소품 목록을 읽지 못했어요.<br><small>인터넷을 확인하고 📦 소품함을 다시 눌러 주세요</small>'); });
        }
        /* 📦 소품함 준비 중 (도련 11-08) : 소품함이 뜰 오른쪽 자리에 작은 알약 하나 · 눌러지지 않아요 (책상은 그대로 만져요) */
        function dkBoxWait(on) {
            let w = document.getElementById('dkBoxWait');
            if (!on) { if (w) { w.classList.add('bye'); setTimeout(() => w.remove(), 260); w.id = ''; } return; }
            if (w) return;
            w = document.createElement('div'); w.id = 'dkBoxWait'; w.className = 'dkb-wait'; w.setAttribute('role', 'status');
            w.innerHTML = '<b>📦 소품함을 불러오는 중</b><i></i><i></i><i></i>'; document.body.appendChild(w);
        }
        function dkEditHello() {                                                  // 🎀 리본이 톡 떴다가 스르르 (1.3초)
            const old = document.getElementById('dkeHello'); if (old) old.remove();
            const d = document.createElement('div'); d.id = 'dkeHello'; d.className = 'dke-hello'; d.setAttribute('aria-hidden', 'true');
            d.innerHTML = '<i>✨</i><b>🛠 꾸미기 시작!</b><i>✨</i>'; document.body.appendChild(d);
            setTimeout(() => d.remove(), 1500);
        }
        function deskEditEnd(ok) {
            if (!DK.edit) return;
            if (ok && DK.partial) {                                               // 💤 목록이 오기 전 ✔ = 목록을 다 읽고 나서 저장 (빠진 소품 없이 · 도련 11-08)
                dkBoxWait(true);
                dkOwnReady().then(r => { dkBoxWait(false); if (r && DK.edit && !DK.partial) deskEditEnd(true); else if (!r && window.showMsg) showMsg('소품 목록을 읽지 못해서 아직 저장하지 않았어요.<br><small>인터넷을 확인하고 ✔ 를 다시 눌러 주세요</small>'); },
                    () => { dkBoxWait(false); if (window.showMsg) showMsg('소품 목록을 읽지 못해서 아직 저장하지 않았어요.<br><small>인터넷을 확인하고 ✔ 를 다시 눌러 주세요</small>'); });
                return;
            }
            dkBoxWait(false);
            if (window.closeModal) closeModal('deskBoxModal');
            if (ok) {
                /* 기능을 하나도 연결하지 않아도 ✔ 확인 돼요 (도련 10-31 · 🛠 책상 꾸미기는 책상 오른쪽 위 버튼으로 늘 열려요) */
                const fn = DK.editFn, gone = JSON.parse(DK.back.items).filter(b => !DK.items.some(x => x.u === b.u));
                DK.edit = false; dkSave();
                if (gone.length) dkBin(gone).then(() => binTold(''));   // 🚛 버린 소품 = 바로 영구 삭제 (js/bin.js)
                if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, fn);
                dkArtCommit();                                                    // 🖼 사진 미리 보기 → 진짜 저장 (💾 저장 중)
            } else {
                DK.edit = false; DK.items = JSON.parse(DK.back.items); DK.seen = DK.back.items;
                if (DK.back.home !== JSON.stringify(dkHomes())) dkHomesSet(JSON.parse(DK.back.home));   // 👆 칸 고친 것 되돌리기
                dkArtUndo();                                                      // 🖼 사진 미리 보기는 처음 그림으로
            }
            DK.editFn = null; DK.back = null;
            if (window.dsEditEnd) dsEditEnd(!!ok);                                // 🧱 🪵 완료 = 저장 · 취소 = 처음대로
            { const VE = DK.volEdit; DK.volEdit = null; dkvMenu(null);
              if (ok && VE && typeof prefSet === 'function') prefSet(DKY_KEY, DKY_LOCAL, Object.assign(dkyMap(), VE));   /* 권마다 자리 */ dknPanel(false); dkyApply(); }
            document.documentElement.classList.remove('desk-edit'); dkSelPaint();
            deskItemsRender(); deskModeRender(); deskBoxRender();
        }
        /* 🏪 적용해보기 = 가상 빈 방 (도련 11-12 · 11-27 '가상틀에 책상만 가지고 오면 백업 · 저장 막기 · 되돌리기 안 해도 되잖아') : 샵에서 '쓰는 법 + 실제 크기'를 알고 받아요
             - 방 = 벽지 적용해보기와 같은 빈 방 하나 (js/deskskin.js dsRoom · 1920×1080 = 책상과 같은 크기 · 같은 맞춤) · 그 소품만 (📷 집게 사진 = 💡 전구줄과 함께)
             - 그림 = 책상과 같은 deskItemHtml · 기능 = 원래 함수 그대로 (dkItem 이 가상 소품도 찾아요 · 💡 불빛 · 🕰 시계 · 🎐 줄 · 🎀 테이프 칸 · 기계 창)
             - 가상 소품은 저장할 곳이 없어요 (dkPersist 가 건너뛰어요) · 내 책상 · 소품 목록은 그대로 · 닫으면 다 사라져요 */
        const DK_TRY_TIP = {
            tape: '🎀 테이프를 톡 하거나 끌어서 칸에 꽂아 보세요',
            machine: '✨ 기계를 톡 해서 만들어 보세요 (저장은 안 돼요)',
            peg: '📷 사진을 끌어 전구줄에 걸어 보세요',                         // 한 줄 (도련 11-12 : 길면 안 읽어요)
            lights: '💡 줄 끝을 끌어 걸어 보세요',
            wall: '🧱 끌어서 벽에 걸어 보세요',
            flat: '🍭 다이어리 밑에 늘 깔려 있어요',
            desk: '🪑 끌어서 책상에 놓아 보세요'
        };
        const DT = { L: null };
        const dkTryItem = u => (DT.L && DT.L.find(o => o.u === u)) || null;
        const dkItem = u => DK.items.find(x => x.u === u) || dkTryItem(u);      // 🔎 소품 찾기 = 내 책상 + 가상 빈 방 (같은 기능이 둘 다에서 일해요)
        function deskTrial(id) {
            const c = dkCat(id); if (!c || !window.dsRoom) return false;
            deskTrialEnd();
            const L = [];
            if (c.kind === 'peg') {                                               // 📷 집게 사진 = 전구줄과 함께
                const lt = DESK_ITEMS.find(o => o.kind === 'lights');
                if (lt) L.push({ u: 'try-' + lt.id, id: lt.id, at: 'desk', x: lt.x, y: lt.y });
                L.push({ u: 'try-' + id, id, at: 'desk', x: lt ? Math.max(40, lt.x + 120) : c.x, y: lt ? Math.min(520, lt.y + 260) : c.y });   // 줄에서 조금 떨어진 곳 (끌어서 걸어 봐요)
            } else L.push({ u: 'try-' + id, id, at: 'desk', x: c.x, y: c.y });
            DT.L = L;
            const st = dsRoom('dk', deskTrialEnd);
            L.forEach(o => { st.insertAdjacentHTML('beforeend', deskItemHtml(dkCat(o.id), o)); dkTryWire(st.lastElementChild); });
            document.documentElement.classList.add('dk-trial');
            const tip = c.hold === 'tape' ? DK_TRY_TIP.tape : (c.can || []).some(f => ['label', 'camera', 'print', 'pad'].includes(f)) ? DK_TRY_TIP.machine : DK_TRY_TIP[c.kind] || (c.flat ? DK_TRY_TIP.flat : c.wall ? DK_TRY_TIP.wall : DK_TRY_TIP.desk);
            dkTrialUi(true, tip);
            L.forEach(o => { if (window.dcApply) dcApply(o.u); }); deskTick(); if (window.dlPaint) dlPaint(); if (window.dktPaint) dktPaint();
            const u0 = 'try-' + id;
            setTimeout(() => { if (!dkTryItem(u0)) return;                         // ✨ 처음부터 기능 창이 떠 있어요 (버튼 없이 바로 써 봐요 · 도련 11-12)
                if (c.hold === 'tape' && window.dktTrial) dktTrial(true, u0);
                else if (window.dcTrialOpen) dcTrialOpen(u0, false, true); }, 350);
            return true;
        }
        function deskTrialEnd() {                                                 // ✕ (방 · js/deskskin.js dsTryOff) · 다시 열 때
            if (!DT.L) return;
            DT.L = null; dkTrialUi(false); document.documentElement.classList.remove('dk-trial');
            if (window.dktTrial) dktTrial(false); if (window.dcTrialOff) dcTrialOff();
            if (window.dsTryOff) dsTryOff();
            if (window.dlPaint) dlPaint();
        }
        /* 👆 가상 소품 손길 : 톡 = 그 소품 기능 (책상과 같은 dcTap) · 끌기 = 그 방 안에서 옮겨 보기 (📷 집게 = 줄에 걸기 · js/desklights.js) */
        function dkTryWire(el) {
            let p = null;
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
                p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, l: parseFloat(el.style.left), t: parseFloat(el.style.top), on: false };
                try { el.setPointerCapture(ev.pointerId); } catch (e) {}
            });
            el.addEventListener('pointermove', ev => {
                if (!p || ev.pointerId !== p.id) return;
                if (!p.on && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 4) return;
                if (el.classList.contains('flat')) return;                       // 🍭 깔개는 적용해보기에서도 고정
                p.on = true; el.classList.add('lift');
                const s = el.parentElement.getBoundingClientRect().width / el.parentElement.offsetWidth || 1;
                el.style.left = (p.l + (ev.clientX - p.x0) / s) + 'px'; el.style.top = (p.t + (ev.clientY - p.y0) / s) + 'px';
                if (window.dlPegHint) dlPegHint(el);
            });
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return;
                const was = p; p = null; el.classList.remove('lift');
                const o = dkTryItem(el.dataset.u); if (!o) return;
                if (was.on) { o.x = parseFloat(el.style.left); o.y = parseFloat(el.style.top); if (window.dlPegDrop) dlPegDrop(el); return; }
                if (ev.type === 'pointercancel') return;
                const did = window.dcTap && dcTap(el, ev.clientX, ev.clientY); if (window.dcTrialOpen) dcTrialOpen(el.dataset.u, did);
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function dkTrialUi(on, tip) {                                             // 쓰는 법 한 줄 (닫기 = 방 ✕ 하나)
            let b = document.getElementById('dkTry');
            if (!on) { if (b) b.remove(); return; }
            if (!b) { b = document.createElement('div'); b.id = 'dkTry'; b.className = 'dk-try'; document.body.appendChild(b); }
            b.innerHTML = `<div class="dk-try-tip">${tip}</div>`;               // 핵심 한 줄만
        }
        window.deskTrial = deskTrial; window.deskTrialEnd = deskTrialEnd; window.dkItem = dkItem; window.dkTryItem = dkTryItem;
        window.dkTrialNoSave = () => { if (!DT.L) return false; if (window.showMsg) showMsg('🏪 적용해보기에서는 저장되지 않아요'); return true; };   // 🏷️📷🖨️ 기계가 만든 것 = 가상 빈 방에서는 만들어 보기만 (한 곳)
        /* 위 막대 (확정 가능 여부) · 아래 📦 보관함 줄 */
        /* 🖼 사진 넣은 소품 그림 (도련 10-28 · 12-04 색칠 영구 삭제 = 사진 넣기만) : 넣으면 책상에 미리 보여 주고 · 하단 ✔ 완료 때 파일에 저장 · ✕ 취소 = 처음 그림
             DK.artPend { u: 사진 넣은 그림 } · DK.artOld { u: 넣기 전 그림(없으면 null) }
             저장 = 소품 / 받은-<c>.json 의 item = 🔐 { s: 암호 } → 열면 { u, id, from, img } · 🎁 처음 선물 소품은 처음 넣을 때 소품 폴더에 자기 파일이 생겨요 · 배치.json 엔 p: 1 만 (그림은 그 파일 · dkArtLoad) */
        async function dkArtSave(o, url) {
            const C = dkColl(o.id); if (!C) throw new Error('coll');
            const gift = !!o.g;
            DK.art[o.u] = url; dkArtPaint(o.u);
            if (o.c && !gift) {                                                   // 그림만 바꾸고 나머지(받은 곳 · 나중에 붙을 정보)는 그대로 · 🔐 다시 암호화
                let old = null; try { old = await dkUnseal(await collItem(C, o.c)); } catch (e) { console.warn(e); }
                const item = Object.assign({}, old && old.u === o.u ? old : { u: o.u, id: o.id, from: 'basic' }, old && old.pr ? {} : await dkRealOf(o.id), { img: url, made: Date.now() });   // 📦 실물이 없던 파일이면 같이
                await collSet(C, o.c, await dkSeal(item), '', { id: o.id });
            } else { o.c = await collAdd(C, await dkSeal(Object.assign({ u: o.u, id: o.id, from: 'basic', start: 1 }, await dkRealOf(o.id), { img: url, made: Date.now() })), '', { id: o.id }); dkGot(o.c); }
            o.p = 1;
            dkPersist(o);
            deskBoxRender(); deskEditPaint();
        }
        function dkArtDraft(o, url) {
            if (!DK.edit) return dkArtSave(o, url);                               // 꾸미기 밖이면 바로 저장
            DK.artPend = DK.artPend || {}; DK.artOld = DK.artOld || {};
            if (!(o.u in DK.artOld)) DK.artOld[o.u] = DK.art[o.u] || null;
            DK.artPend[o.u] = url; DK.art[o.u] = url; dkArtPaint(o.u);
            deskBoxRender();
        }
        function dkArtUndo() {
            const old = DK.artOld || {}; Object.keys(old).forEach(u => { if (old[u]) DK.art[u] = old[u]; else delete DK.art[u]; dkArtPaint(u); });
            DK.artPend = DK.artOld = null;
        }
        async function dkArtCommit() {
            const P = DK.artPend || {}, L = Object.keys(P).map(u => [DK.items.find(x => x.u === u), P[u]]).filter(x => x[0]);   // 버린 소품은 빼고
            DK.artPend = DK.artOld = null; if (!L.length) return;
            if (window.saveBusy) saveBusy('💾 꾸민 소품 저장 중…');
            let bad = 0; for (const [o, url] of L) { try { await dkArtSave(o, url); } catch (e) { console.warn(e); bad++; } }
            if (window.saveBusy) await saveBusy(false);
            if (bad && window.showMsg) showMsg('⚠ 꾸민 소품을 저장하지 못했어요.<br><small>인터넷 연결을 확인하고 다시 꾸며 주세요</small>');
        }
        window.dkArtDraft = dkArtDraft; window.dkArtSave = dkArtSave;
        function deskEditPaint() {
            dkSnapBtn();
            const bar = document.getElementById('deskEditBar'), tray = document.getElementById('deskEditTray'); if (!bar || !tray) return;
            if (!DK.edit) return;
            const all = DK.items.filter(o => o.at === 'box'), T = dkTabs(all, 'trayKind', 'deskTrayTab'), L = T.rows;
            tray.innerHTML = (T.html ? `<div class="dk-tabs dke-tabs"><b class="dke-tt">📦 보관함</b>${T.html}</div>` : '') + `<div class="dke-row">${T.html ? '' : '<b class="dke-tt">📦 보관함</b>'}` + (L.length ? L.map(o => `<button type="button" class="dke-it" onclick="deskPut('${o.u}', 'desk')" title="책상에 놓기"><img src="${dkSrc(o)}" data-art-u="${o.u}" alt=""><small>${dkName(o)}</small></button>`).join('') : '<small class="dke-none">비어 있어요 · 소품을 고르고 📦 넣기</small>')
                + `<button type="button" class="dke-shop" onclick="deskEditShop()">🏪 기본상품점</button>${window.SHARE_ON ? '<button type="button" class="dke-shop" onclick="ishPick()">📥 불러오기</button>' : ''}</div>`;   /* 🙈 공유 스위치 (js/itemshare.js SHARE_ON) */
        }
        function deskEditShop() { if (window.openShelf) { openShelf(); shOpenKind('desk'); } }   // 받으면 바로 아래 보관함 줄에 (꾸미기는 그대로)
        document.addEventListener('keydown', ev => { if (DK.edit && ev.key === 'Escape' && !document.querySelector('.modal[style*="flex"], .modal[style*="block"]')) deskEditEnd(false); });
        /* 물건을 올릴 수 있는 면들 (화면에 있는 소품 기준 · 그림 px) */
        function deskSurfs(skip) {
            const out = [];
            document.querySelectorAll('#deskStage .desk-item').forEach(o => {
                if (o === skip) return; const d = dkDef(o); if (!d.surf) return;
                const L = parseFloat(o.style.left), T = parseFloat(o.style.top);
                d.surf.forEach(([y, x0, x1]) => out.push({ el: o, y: T + y, x0: L + x0, x1: L + x1 }));
            });
            return out;
        }
        function deskOn(el, surfs) {                                              // 이 물건이 올라가 있는 면 (조금 어긋나도 OK)
            const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), b = T + h, cx = L + w / 2;
            return (surfs || deskSurfs(el)).find(s => s.el !== el && b >= s.y - 8 && b <= s.y + 14 && cx >= s.x0 && cx <= s.x1) || null;
        }
        /* 앞뒤 : 아래쪽(앞)에 놓인 것이 앞 · 벽에 건 것은 늘 뒤 · 다른 소품 위에 올린 것은 그 소품 바로 앞 */
        /* 앞뒤 (도련 10-29 · 사실적으로) : 모든 소품 + 📔 다이어리 + 앞벽을 한 줄로 세워 차례대로 z
           - 벽에 건 것 < 깔개 < 🗄 가구(DK_FURN · 도련 12-04) < 그 외 소품 · 다이어리 (같은 층끼리는 바닥이 아래일수록 앞 · 가구 · 선반 위에 올린 소품도 소품 층) · 소품 위에 올린 것 = 그 소품 바로 앞 (같은 면 위끼리는 바닥 순서)
           - 담는 소품 안 = 담는 소품 → 안에 든 것(바닥 순서) → 앞벽 → 위에 올린 것 · 다이어리도 똑같이 (늘 맨 앞이 아니에요) */
        function deskZAll() { dkLayers(); }
        /* 🧺 넣을 수 있는 소품 (도련 10-29 · 사실적으로 · 자유롭게) : 소품 정보에 front(앞벽 마스크) + mouth(입구)가 있으면 = '담는 소품'
           - 넣는 것 = 책상 위 모든 소품(벽에 건 것 · 다른 담는 소품은 빼고) + 📔 다이어리 : 바닥 가운데가 입구 안이면 담는 소품과 앞벽 사이
           - 여러 개 = 바닥이 아래인 것이 앞 · 담는 소품을 옮기면 안에 든 것도 같이 · 크기 · 자리는 사용자 마음 (맞춰 주지 않아요)
           - 앞벽 = 같은 그림을 앞벽 마스크로 잘라 한 겹 더 (사진 넣은 그림도 그대로) · 안에 든 게 있을 때만 */
        const dkIsBox = el => { const d = dkDef(el); return !!(d.front && d.mouth) && d.hold !== 'tape'; };   // 🎀 마테 정리함 앞벽은 롤만 가려요 (소품을 담지 않아요)
        function dkBoxAt(x, y, skip) {
            let best = null;
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                if (el === skip || !dkIsBox(el)) return;
                const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), [m0, m1, m2] = dkDef(el).mouth;
                if (x >= L + w * m0 / 100 && x <= L + w * m1 / 100 && y >= T + h * m2 / 100 && y <= T + h + 2 && (!best || +el.style.zIndex > +best.style.zIndex)) best = el;
            });
            return best;
        }
        /* 끄는 동안 : 입구 폭 안 · 앞벽 위에서 바구니 바닥보다 조금 아래(6px)까지 = 안에 넣는 것 → 바닥에 닿게 (바닥 밑으로 빠지지 않아요 · 도련 10-29 : 다이어리가 살짝 아래로 놓여 안 들어가던 것) */
        function dkBoxFloor(x, y, skip) {
            let r = null;
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                if (el === skip || !dkIsBox(el)) return;
                const L = parseFloat(el.style.left), T = parseFloat(el.style.top), w = parseFloat(el.style.width), h = parseFloat(el.style.height), [m0, m1, m2] = dkDef(el).mouth;
                if (x >= L + w * m0 / 100 && x <= L + w * m1 / 100 && y >= T + h * m2 / 100 && y <= T + h + 6 && (!r || +el.style.zIndex > +r.el.style.zIndex)) r = { el, y: Math.min(y, T + h - 3) };
            });
            return r ? r.y : y;
        }
        const dkItemBox = el => (el.classList.contains('wall') || dkIsBox(el)) ? null : dkBoxAt(parseFloat(el.style.left) + parseFloat(el.style.width) / 2, parseFloat(el.style.top) + parseFloat(el.style.height), el);
        const DK_FURN = new Set(['drawer', 'riser', 'wallshelf', 'taperack', 'bookshelf']);   // 🗄 가구 (도련 12-04) : 서랍장 · 정리대 · 받침대 · 선반 · 마테 정리함 · 책꽂이 = 늘 다른 소품 · 다이어리 뒤 (같은 층끼리는 바닥 순서)
        function dkLayers() {
            const stg = document.getElementById('deskStage'); if (!stg) return;
            dkMatFollow(stg);
            const items = [...stg.querySelectorAll('.desk-item, .dk-vol')], dy = null, surfs = deskSurfs(null);   // 📔 다이어리 권도 소품처럼 (안 · 위 · 바닥 순서)
            const bot = el => parseFloat(el.style.top) + parseFloat(el.style.height);
            const par = new Map();                                                // 무엇의 [안 'in' | 위 'on'] 인지
            items.forEach(el => { const b = dkItemBox(el); if (b) { par.set(el, { el: b, k: 'in' }); return; } const on = deskOn(el, surfs); if (on) par.set(el, { el: on.el, k: 'on' }); });
            const st = null;
            const keyMemo = new Map(), bOf = el => el === dy ? st.y : bot(el);
            const lay = el => el.classList.contains('wall') ? -1 : el.classList.contains('flat') ? -.5 : DK_FURN.has(dkDef(el).kind) ? 0 : .5;   // 층 : 벽 < 🍭 깔개(flat · 책상 위 모든 것 밑) < 🗄 가구 < 그 외 소품 · 다이어리
            const key = (el, d) => {                                              // 사전 순서로 비교하는 자리 열쇠
                if (keyMemo.has(el)) return keyMemo.get(el);
                const p0 = d < 6 ? par.get(el) : null, p = p0 && !(p0.k === 'on' && lay(el) === .5 && lay(p0.el) < .5) ? p0 : null;   // 🪵 가구 · 선반 위에 올린 소품 = 그 가구 순서를 따르지 않고 소품 층 (도련 12-04 · 위에 걸린 선반의 소품이 아래 선반 뒤로 가던 것)
                const k = p ? key(p.el, d + 1).concat([p.k === 'in' ? 1 : 3, bOf(el)]) : [lay(el), bOf(el)];
                keyMemo.set(el, k); return k;
            };
            const fronts = new Map();                                             // 담는 소품 → 안에 든 게 있나
            par.forEach(p => { if (p.k === 'in') fronts.set(p.el, true); });
            const list = items.map(el => ({ el, k: key(el, 0) }));
            fronts.forEach((v, b) => list.push({ el: b, front: 1, k: key(b, 0).concat([2]) }));
            const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i] === undefined) return -1; if (b[i] === undefined) return 1; if (a[i] !== b[i]) return a[i] - b[i]; } return 0; };
            list.sort((a, b) => cmp(a.k, b.k));
            /* 🗂 손으로 고른 레이어 (lz = 겹친 것 몇 개만큼 앞 + / 뒤 -) : 자동 순서에서 겹친 것들만 세어 옮겨요 (안 겹친 건 앞뒤가 안 보여서) · 층(벽 · 깔개 · 가구 · 소품)은 못 넘어요 */
            const rectOf = o => o.el.getBoundingClientRect();
            const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            DK.lzDone = new Map();
            list.filter(o => !o.front).forEach(o => {
                const lz = o.el.classList.contains('dk-vol') ? +(dkvPos(o.el.dataset.b).lz || 0) : +((DK.items.find(x => x.u === o.el.dataset.u) || {}).lz || 0); if (!lz) return;
                let i = list.indexOf(o), n = 0; const r = rectOf(o), d = Math.sign(lz); list.splice(i, 1);
                for (let j = d > 0 ? i : i - 1; j >= 0 && j < list.length && n < Math.abs(lz) && list[j].k[0] === o.k[0]; j += d) if (hit(r, rectOf(list[j]))) { n++; i = d > 0 ? j + 1 : j; }   // 같은 층 안에서만 (도련 12-04 · 가구가 '앞으로'로 소품을 덮지 않게 · 소품도 가구 뒤로 안 가요)
                list.splice(i, 0, o); DK.lzDone.set(o.el, n * d);
            });
            const fz = new Map();
            list.forEach((o, i) => { const z = 10 + i * 2; if (o.front) fz.set(o.el, z); else o.el.style.zIndex = DK.pull && DK.pull.has(o.el) ? 8900 : z; });
            const keep = new Set();
            items.forEach(el => {
                if (!dkIsBox(el)) return; const d = dkDef(el), u = el.dataset.u, on = fz.has(el); keep.add(u);
                let f = [...stg.querySelectorAll('.dk-front')].find(x => x.dataset.fu === u);
                if (!f) { f = document.createElement('div'); f.className = 'dk-front'; f.dataset.fu = u; f.innerHTML = `<i class="dk-fm"><img data-art-u="${u}" alt="" draggable="false" crossorigin="anonymous"></i>`; f.style.setProperty('--fm', `url("${new URL(d.front, location.href).href}")`); el.after(f); }   // 마스크 주소는 css 파일 기준이 아니라 이 페이지 기준으로
                const im = f.querySelector('img'), src = el.querySelector(':scope > img').src; if (im.src !== src) im.src = src;
                Object.assign(f.style, { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height, zIndex: on ? fz.get(el) : 0, display: on ? '' : 'none' });
                f.querySelectorAll('.dkn-tag').forEach(x => x.remove()); if (on) el.querySelectorAll(':scope > .dkn-tag').forEach(tg => f.appendChild(tg.cloneNode(true)));   // 🏷 기능 라벨이 앞벽에 가리지 않게 한 장 더
            });
            stg.querySelectorAll('.dk-front').forEach(f => { if (!keep.has(f.dataset.fu)) f.remove(); });
            if (dy) dy.classList.toggle('in-box', !!(par.get(dy) && par.get(dy).k === 'in'));
        }
        function deskLayer(d) {                                                   // 🛠 고른 소품 ⬆ 앞으로 · ⬇ 뒤로 · ↺ 자동
            const el = DK.sel, it = el && DK.items.find(x => x.u === el.dataset.u); if (!it) return;
            if (!d) delete it.lz; else { it.lz = (it.lz || 0) + d; dkLayers(); const got = (DK.lzDone && DK.lzDone.get(el)) || 0; if (got !== it.lz) it.lz = got; if (!it.lz) delete it.lz; }   // 더 갈 데가 없으면 그대로
            dkLayers(); deskTipPaint();
        }
        window.deskLayer = deskLayer;
        /* 🛍️ 가게에서 사 온 봉투 (도련 10-30) : 기본상품점 가게에서 산 것이 봉투에 담겨 책상 앞쪽에 똑바로 놓여요 (끝없이 · 저장 = 'diary_desk_bags')
           - 봉투 톡 = 봉투 속 상품 카드 → 카드를 아무 책상 소품에 끌어다 넣으면 그 소품이 그 상품 종류의 집 ('diary_desk_home' {u: [{ k: 종류, r: 누르는 곳 | null, tag }]})
           - 👆 한 소품에 여러 상품 (도련 10-30 · 서랍마다 다른 종류) : 첫 상품 = 소품 전체(r null) · 두 번째부터 [취소] [바꾸기] [➕ 추가]
             추가 = 다꾸러가 소품 그림 위에 누르는 곳을 직접 그려요 (앱이 알아서 정하지 않아요 · r = [l, t, r, b] % ) · 칸마다 이름표 · 고치기 · 빼기는 🛠 책상 꾸미기에서 칸을 톡
           - 집이 된 소품을 톡 = 그 종류 창 (기능도 있으면 고르기) · 🪑 책상 소품을 산 거면 끌어다 놓은 자리에 그 소품이 바로 놓여요
           - 다 꺼내면 봉투는 사라져요 · 진짜 상품은 살 때 이미 보관함에 들어가 있어요 (봉투는 정리하는 재미) */
        const DKB_KEY = 'diary_desk_bags', DKB_LOCAL = 'malang_desk_bags', DKH_KEY = 'diary_desk_home', DKH_LOCAL = 'malang_desk_home';
        const DKH_NAMES = { seal: '씰스티커', piece: '조각스티커', paper: '모조지스티커', tape: '마스킹테이프', tk: '떡메모지', leaf: '속지', memo: '메모지', gd: '문구', tool: '다이어리', bg: '배경지', desk: '책상 소품' };
        const dkBags = () => { const v = typeof prefGet === 'function' ? prefGet(DKB_KEY, DKB_LOCAL) : null; return Array.isArray(v) ? v.filter(b => b && Array.isArray(b.it) && b.it.length) : []; };
        const dkBagsSet = v => { if (typeof prefSet === 'function') prefSet(DKB_KEY, DKB_LOCAL, v); };
        const dkHomes = () => {
            const v = typeof prefGet === 'function' ? prefGet(DKH_KEY, DKH_LOCAL) : null, H = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
            Object.keys(H).forEach(u => {                                         // 🗄️ 서랍 칸 = 미리 정한 자리 (s = 몇 번째 칸) · 그 서랍에 넣을 수 있는 것만
                const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), ok = o ? dkHoldOk(o.id) : [], seen = new Set();
                H[u] = Array.isArray(H[u]) && S ? H[u].filter(e => e && typeof e === 'object' && S[e.s] && ok.includes(dkBk(e.k) || e.k) && dkWin(e.k) && !seen.has(e.s) && seen.add(e.s)).map(e => Object.assign({}, e, { r: S[e.s] })) : [];
                if (!H[u].length) delete H[u];
            });
            return H;
        };
        const dkHomesSet = v => { const was = typeof prefGet === 'function' ? prefGet(DKH_KEY, DKH_LOCAL) : null; if (typeof prefSet === 'function') prefSet(DKH_KEY, DKH_LOCAL, v); if (window.dbkSlotGone) dbkSlotGone(was, v); };   // 📔 📒 칸이 빠지거나 바뀌면 안의 책은 책상 위로 (js/deskbook.js)
        const dkbSub = it => it.ds ? (it.ds === 'wall' ? '벽지' : '책상') : it.al ? `${DKH_NAMES[it.k] || ''} 스티커첩` : DKH_NAMES[it.k] || '';   // 카드 아래 작은 글 = 무엇인지
        const dkGdIc = it => { const p = it.k === 'gd' && it.gid && window.gdPic ? gdPic(it.gid) : null; return p ? `<i class="dkb-gd${p.h / p.w > 2.2 ? ' tall' : ''}"><img src="${htmlEsc(p.u)}" alt="" draggable="false"></i>` : ''; };   // ✏️ 문구 = 그 상품 그림 (도련 11-03 · 현실처럼 · 길쭉한 필기구는 비스듬히)
        const dkLkIc = it => { const h = it.lk && window.shLookMini ? shLookMini(it.lk) : ''; return h ? `<i class="dkb-lk"><span class="dkb-lkin k-${htmlEsc(it.k || '')}">${h}</span></i>` : ''; };   // 🛍️ 산 모습 그대로 (샵 진열 그림 · js/basket.js shLookKeep · 도련 11-03)
        const dkKindIc = it => dkGdIc(it) || dkLkIc(it) || (it.ds ? `<i>${it.ds === 'wall' ? '🧱' : '🪵'}</i>` : it.al ? `<i>${it.n === '이형지북' ? '🤍' : '📒'}</i>` : (it.pic || it.src) ? `<img src="${it.src}" alt="">` : `<i>${{ gd: '✂️', desk: '🪑', bg: '🌈', tool: '📔' }[it.k] || (window.stkArt ? stkArt(it.k) : '🎁')}</i>`);
        const dkBagXY = (bg, n) => isFinite(+bg.x) && isFinite(+bg.y) ? [+bg.x, +bg.y] : [960 + [0, -300, 300, -600, 600][n % 5] + 41 * Math.floor(n / 5), 953 - 16 * Math.floor(n / 5)];
        function deskBagAdd(L) {
            if (!Array.isArray(L) || !L.length) return;
            const B = dkBags(), at = B.map((b, i) => dkBagXY(b, i));             // 🛍️ 봉투는 끝없이 늘어요 (도련 10-30 : 정리는 다꾸러 마음 · 알림 없음)
            const SL = [960, 660, 1260, 360, 1560], free = (x, y) => !at.some(p => Math.abs(p[0] - x) < 126 && Math.abs(p[1] - y) < 69);
            let x = 960, y = 953;
            for (let r = 0; r < 40; r++) { const c = SL.map(v => [v + 41 * r, 953 - 16 * r]).find(([a, b]) => free(a, b)); if (c) { [x, y] = c; break; } }   // 비어 있는 자리부터 · 다 차면 조금씩 비켜서 겹쳐요
            B.push({ t: Date.now(), it: L, x, y });
            dkBagsSet(B); deskBagsPaint();
        }
        function deskBagsPaint() {
            const st = document.getElementById('deskStage'); if (!st || !window.BAG_SVG) return;
            st.querySelectorAll('.dk-bag').forEach(x => x.remove());
            dkBags().forEach((bg, n) => {
                const b = document.createElement('button'); b.type = 'button'; b.className = 'dk-bag'; b.setAttribute('aria-label', `사 온 봉투 (${bg.it.length}개)`);
                const [x, y] = dkBagXY(bg, n);                                   // 책상 앞쪽 · 똑바로 (도련 10-30 : 2배) · 자리 = bg.x · bg.y
                b.style.left = (x - 120) + 'px'; b.style.top = (y - 268) + 'px';
                b.innerHTML = window.BAG_SVG + `<b class="dk-bag-n">${bg.it.length}</b>`;
                b.addEventListener('click', e => e.stopPropagation());
                b.addEventListener('pointerdown', e => dkBagDown(e, b, n, x, y));
                st.appendChild(b);
            });
            dkBagHint();
        }
        /* 🛍️ 사 온 봉투 알려 주기 (도련 10-31 : 처음 쓰는 사람은 봉투를 어떻게 할지 몰라요) : 책상에 봉투가 있으면 늘 · 마지막에 놓인 봉투 바로 아래 (아래가 모자라면 위) */
        function dkBagHint() {
            const st = document.getElementById('deskStage'); if (!st) return;
            let h = document.getElementById('deskBagHint'); const B = dkBags();
            if (!B.length) { if (h) h.hidden = true; return; }
            if (!h) { h = document.createElement('div'); h.id = 'deskBagHint'; h.className = 'desk-hint'; h.innerHTML = '🛍️ <b>봉투를 눌러</b> 받은 것을 꺼내 보세요'; }
            if (h.parentElement !== st) st.appendChild(h);
            const [x, y] = dkBagXY(B[B.length - 1], B.length - 1), low = y + 70 > DESK_H;
            h.classList.toggle('up', low); h.style.left = x + 'px'; h.style.top = (low ? y - 268 - 12 : y + 12) + 'px'; h.hidden = false;
        }
        /* 🛍️ 봉투 : 톡 = 열기 · 끌기 = 옮기기 (평소 책상에서만 · 🛠 꾸미는 동안은 안 눌려요 · 도련 10-30) · 자리 = 'diary_desk_bags' 의 그 봉투 x · y */
        function dkBagDown(ev, b, n, x0, y0) {
            ev.stopPropagation(); if (ev.button > 0 || DK.edit) return; ev.preventDefault();
            const s = DK.s || 1, cx = ev.clientX, cy = ev.clientY; let moved = false, x = x0, y = y0;
            try { b.setPointerCapture(ev.pointerId); } catch (e) {}
            const mv = e => { if (e.pointerId !== ev.pointerId) return; const dx = (e.clientX - cx) / s, dy = (e.clientY - cy) / s; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; b.classList.add('lift');
                x = Math.round(Math.max(150, Math.min(DESK_W - 150, x0 + dx))); y = Math.round(Math.max(345, Math.min(DESK_H - 4, y0 + dy))); b.style.left = (x - 120) + 'px'; b.style.top = (y - 268) + 'px'; };
            const up = e => { if (e.pointerId !== ev.pointerId) return; b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); b.classList.remove('lift');
                if (e.type === 'pointercancel') return;
                if (!moved) { deskBagOpen(n); return; }
                const B = dkBags(); if (B[n]) { B[n].x = x; B[n].y = y; dkBagsSet(B); dkBagHint(); } };   // 🛍️ 안내도 봉투 따라
            b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        }
        /* 🛍️ 봉투 속 안내 = 들어 있는 상품에 맞게 (도련 12-04 · '소품' 이란 말 대신) : 넣는 것 (스티커 · 문구 … = 서랍에) · 놓는 것 (책상 소품 · 다이어리 · 스티커첩 = 책상 · 서랍 위에) · 🧱 벽지 = 벽 · 🪵 책상 = 책상
           섞여 있으면 줄마다 하나씩 · 실제로 가는 곳은 아래 dkbGrab 이 정해요 (여기는 글만) */
        const DKB_HOW = { in: '📥 <b>서랍</b>에 끌어다 넣어요 · 서랍을 누르면 꺼내 쓸 수 있어요', put: '🪑 <b>책상</b>이나 <b>서랍</b> 위에 끌어다 놓아요', wall: '🧱 벽지는 <b>벽</b>에 끌어다 놓아요', top: '🪵 책상은 <b>책상</b>에 끌어다 놓아요' };
        const dkbHow = it => it.ds === 'wall' ? 'wall' : it.ds ? 'top' : (it.k === 'desk' || it.k === 'tool' || it.al) ? 'put' : 'in';
        const dkbHowTxt = L => Object.keys(DKB_HOW).filter(k => L.some(it => dkbHow(it) === k)).map(k => DKB_HOW[k]).join('<br>');
        /* 봉투 속 : 화면 맨 위 카드 줄 (봉투 위) · 카드를 끌어 책상 소품에 */
        function deskBagOpen(n) {
            let pn = document.getElementById('dkBagPanel');
            const B = dkBags(), bg = B[n];
            if (!bg) { if (pn) pn.hidden = true; return; }
            if (!pn) { pn = document.createElement('div'); pn.id = 'dkBagPanel'; pn.className = 'dkb-pn'; document.body.appendChild(pn); pn.addEventListener('pointerdown', e => e.stopPropagation()); }
            pn.dataset.n = n;
            pn.innerHTML = `<div class="dkb-top"><b>🛍️ 봉투 속</b><small>${dkbHowTxt(bg.it)}</small><button type="button" class="dkb-x" onclick="deskBagOpen(-1)" aria-label="닫기">✕</button></div>`
                + `<div class="dkb-cards">${bg.it.map((it, j) => `<div class="dkb-card" data-j="${j}">${dkKindIc(it)}${DKB_STK.includes(it.k) && !it.al ? `<b>${DKH_NAMES[it.k]}</b>` : `<b>${htmlEsc(it.n || DKH_NAMES[it.k] || '')}</b><small>${dkbSub(it)}</small>`}</div>`).join('')}</div>`;
            pn.querySelectorAll('.dkb-card').forEach(c => c.addEventListener('pointerdown', e => dkbGrab(e, n, +c.dataset.j, c)));
            pn.hidden = false;
        }
        function dkbTake(n, j) {                                                  // 카드 하나 꺼냈어요 → 봉투에서 빼요 (다 비면 봉투도)
            const B = dkBags(); if (!B[n]) return; const out = B[n].it[j]; B[n].it.splice(j, 1);
            if (out && out.k === 'gd' && out.gid && window.pkAdd && window.pkIsId && pkIsId(out.gid)) setTimeout(() => pkAdd(out.gid), 0);   // ✏️ 꺼낸 필기구 = 펜꽂이에도 (봉투에 있는 동안 빠졌을 수 있어요) if (!B[n].it.length) B.splice(n, 1);
            dkBagsSet(B); deskBagsPaint(); deskBagOpen(B[n] ? n : -1);
        }
        function dkbGrab(ev, n, j, card) {
            if (ev.button > 0) return; ev.preventDefault();
            const it = (dkBags()[n] || { it: [] }).it[j]; if (!it) return;
            const at = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest ? t.closest('#deskStage .desk-item') : null; };
            const up = e => {                                                    // 끌기 하나로 (js/deskmove.js dkDrag · 바로 끌어요 · 그림 = 카드)
                const t = at(e.clientX, e.clientY), stg = document.getElementById('deskStage');
                if (it.k === 'desk' && it.id && dkCat(it.id)) {                    // 🪑 산 소품 = 놓은 자리에 바로
                    const o = (it.u && DK.items.find(x => x.u === it.u)) || [...DK.items].reverse().find(x => x.id === it.id && x.at === 'box'), R = stg && stg.getBoundingClientRect();
                    const onStage = R && e.clientX >= R.left && e.clientX <= R.right && e.clientY >= R.top && e.clientY <= R.bottom && !e.target.closest('#dkBagPanel');
                    if (!onStage) return;
                    if (o) { const c = dkCat(o.id), s = DK.s || 1, dx = (e.clientX - R.left) / s, dy = (e.clientY - R.top) / s; o.x = Math.round(Math.max(0, Math.min(DESK_W - c.w, dx - c.w / 2))); o.y = Math.round(Math.max(0, Math.min(DESK_H - c.h, dy - c.h))); o.at = 'desk'; o.lz = 99; deskItemsRender();   // 🛍️ 꺼낸 소품 = 겹친 소품들보다 앞에 (도련 10-31 · 뒤로 가면 소품 안에 들어간 줄 알아요)
                        const nel = stg.querySelector(`.desk-item[data-u="${o.u}"]`), got = (DK.lzDone && nel && DK.lzDone.get(nel)) || 0; if (got > 0) o.lz = got; else delete o.lz;
                        dkSave(); dkLayers(); deskModeRender(); }
                    dkbTake(n, j); return;
                }
                if (it.ds) {                                                      // 🧱 벽지 = 벽에 · 🪵 책상 = 책상에 끌어다 놓으면 바로 바뀌어요 (도련 11-11 · 서랍 · 소품에는 못 넣어요)
                    const R = stg && stg.getBoundingClientRect(); if (!R || e.clientX < R.left || e.clientX > R.right || e.clientY < R.top || e.clientY > R.bottom || e.target.closest('#dkBagPanel')) return;   // 책상 화면 밖 = 다시 봉투로
                    const say = it.ds === 'wall' ? '🧱 벽지는 <b>벽</b>에 끌어다 놓아요.' : '🪵 책상은 <b>책상</b>에 끌어다 놓아요.';
                    if (t) { showMsg(say); return; }                              // 서랍 · 소품 위
                    const s = DK.s || 1, x = (e.clientX - R.left) / s, y = (e.clientY - R.top) / s;
                    const edge = 826;   // 도련 11-14 : 옆벽 없이 곧은 선   // 벽과 책상이 만나는 선 (js/maker.js roomSvg 와 같은 자리)
                    if ((y < edge ? 'wall' : 'top') !== it.ds) { showMsg(say); return; }
                    if (window.dsPut) dsPut(it.u, it.lk && it.lk.sid).then(k => { if (k) dkbTake(n, j); else showMsg('⚠ 이 상품을 찾지 못했어요.<br><small>잠시 뒤 다시 해 주세요</small>'); });
                    return;
                }
                if (t && dkbChestKey(t, it)) { dkbHome(t, it, n, j, e.clientX, e.clientY); return; }   // 🗄️ 서랍장 위 = 무엇이든 한 길 (dkbHome → dkChestPick 칸 고르기 · 도련 11-20 · 1357)
                if (it.al && it.b) { if (dkvPlace(it.b, e.clientX, e.clientY)) dkbTake(n, j); return; }   // 📒 🤍 새 스티커첩 = 놓은 자리에 그 책
                if (it.k === 'tool' && it.b) {                                    // 📔 새 다이어리 : 빈 곳 = 놓은 자리에 그 권 · 소품 위 = 책상에 놓을지 · 소품 안에 넣을지 물어봐요 (도련 10-31)
                    const tk = t && DK.items.find(x => x.u === t.dataset.u);
                    if (!t || !tk || !dkHoldOk(tk.id).includes('skin')) { if (dkvPlace(it.b, e.clientX, e.clientY)) dkbTake(n, j); return; }   // 다이어리를 못 넣는 소품 위 = 책상에 놓기
                    const o = DK.items.find(x => x.u === t.dataset.u), nm = o ? dkName(o) : '이 소품', cx = e.clientX, cy = e.clientY;
                    showAsk(`📔 새 다이어리를 어디에 둘까요?<br><span style="font-size:12px;color:#777;">소품 안에 넣으면 ${josa(nm, '을', '를')} 눌렀을 때 📔 다이어리 보관소가 열려요</span>`, `🧺 ${nm} 안에 넣기`, '📚 책상에 놓기').then(inside => {
                        if (!inside) { dkvHome(it.b); dkbTake(n, j); return; }     // 📚 소품 뒤에 숨지 않게 = 다이어리 줄 빈자리에 앞을 보고
                        dkBagHold(it.b); dkDeskBooks();                           // 책상에 안 나와요 · 보관소에 있어요
                        dkbHome(t, it, n, j, cx, cy);                             // 이 소품 = 📔 다이어리 보관소 창
                    });
                    return;
                }
                if (!t) return;                                                   // 소품 밖 = 다시 봉투로
                dkbHome(t, it, n, j, e.clientX, e.clientY);
            };
            dkDrag(ev, card, { min: 0, ghost: () => { const g = card.cloneNode(true); g.className = 'dkb-card dkb-ghost'; return g; }, from: 'dkb-out', at, drop: (x, y, e) => up(e) });
        }
        /* 봉투 카드 넣기 (도련 11-01 · 현실처럼) : 스티커 = 그 종류 창 (씰스티커 · 마스킹테이프 … · 서랍 한 칸 = 한 종류 · 도련 11-01) · 📔 다이어리 = 다이어리 · ✂️ 문구 = 문구함
           넣을 수 있는 소품이면 = 그 소품에 (서랍장 = 그림이 크게 떠서 칸을 눌러 골라요 · dkzChoose) · 한 창 = 한 자리 (다른 곳에 있으면 '옮길까요?')
           못 넣는 소품(인형 · 시계 …)이면 = '○○에 넣을 수 없어요' 만 (넣을 곳은 안 알려요 · 도련 11-05) · 🌈 배경지 = 보류 */
        const dkbWin = k => k === 'tool' ? 'skin' : k === 'gd' ? 'gd' : DKB_STK.includes(k) ? 'h:' + k : '';   // 스티커 = 그 종류 창 (씰스티커 · 마스킹테이프 … 칸마다 한 종류)
        /* 🗄️ 서랍장에 넣을 때 그 상품의 칸 종류 (도련 11-20 · 1357 : 봉투 → 서랍은 한 길) : ✏️ gd · 🏷️ h:종류 · 📔 dy · 📒 ab · 🧩 bm */
        const dkbKey = it => it.k === 'gd' && it.gid ? 'gd' : it.k === 'tool' && it.m ? 'bm' : it.al && it.b ? 'ab' : it.k === 'tool' && it.b ? 'dy' : DKB_STK.includes(it.k) && !it.al ? 'h:' + it.k : '';
        const dkbChestKey = (t, it) => { const o = t && DK.items.find(x => x.u === t.dataset.u); return o && o.at === 'desk' && dkSlots(o.id) && dkHoldOk(o.id).length ? dkbKey(it) : ''; };
        /* 🗄️ 칸 고르기 하나 (봉투 · 책상 위 책 · 꺼낸 문구 · 모두 · 도련 11-20 · 1357 '들어갈 때마다 칸을 골라요')
           → { s, agreed } · { go: 다른 서랍장 } · null (취소 · 못 넣어요) · 모든 종류 같아요 : 아무 칸 (다른 것이 든 칸은 바꿀지 물어요 · 1364) */
        async function dkChestPick(t, o, key, op) {
            op = op || {};
            const S = dkSlots(o.id), u = o.u, H = dkHomes(), Z = H[u] || [], nm = dkName(o), [, K, , ic] = dkWin(key);
            if (!S || !dkHoldOk(o.id).includes(key)) { showMsg(`${ic} ${htmlEsc(josa(K, '은', '는'))} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`); return null; }
            let agreed = false;
            if (S.every((r, i) => Z.some(e => e.s === i)) && !Z.some(e => e.k === key)) {   // 🗄️ 서랍이 다 찼어요 (도련 11-01) : 다른 서랍장(빈 서랍 있으면) · 서랍 바꾸기 · 취소
                const other = dkOnDesk().find(x => x.u !== u && dkSlots(x.id) && dkHoldOk(x.id).includes(key) && dkSlots(x.id).some((r, i) => !(H[x.u] || []).some(e => e.s === i)));
                const t2 = other && document.querySelector(`#deskStage .desk-item[data-u="${other.u}"]`);
                const q = `🗄️ ${htmlEsc(nm)}의 서랍 ${S.length}칸이 다 찼어요.<br>${ic} ${htmlEsc(josa(K, '은', '는'))} 어떻게 할까요?<br><span style="font-size:12px;color:#777;">${t2 ? `${htmlEsc(dkName(other))}에는 빈 서랍이 있어요 · ` : ''}서랍을 바꾸면 원래 있던 것은 빈 서랍으로 옮겨요</span>`;
                const r = t2 ? await showAsk3(q, '서랍 바꾸기', '취소', `${dkName(other)}에 넣기`) : await showAsk(q, '서랍 바꾸기', '취소');
                if (r === 'extra') return { go: t2 };
                if (!r) return null; agreed = true;
            }
            const s = await dkzChoose(t, o, key, op);
            return typeof s === 'number' && s >= 0 ? { s, agreed } : null;
        }
        window.dkChestPick = dkChestPick;
        /* 🗄️ 칸을 옮기면 안에 든 것도 같이 (하나로 · 1364) : ✏️ 문구 (deskgd.js dkwAtMove) · 📔 📒 🧩 책 (deskbook.js dbkMoveIn · 그 서랍장 파일을 먼저 읽어요) · 🏷️ 스티커 = 종류째라 할 일 없음 */
        async function dkSlotStuff(k, fu, fs, tu, ts) {
            if (fu === tu && +fs === +ts) return;
            if (k === 'gd' && window.dkwAtMove) dkwAtMove(fu + ':' + fs, tu + ':' + ts);
            else if (dkBk(k) && window.dbkMoveIn) await dbkMoveIn(dkBk(k), fu, fs, tu, ts);
        }
        /* 🗄️ 그 칸을 그 종류 서랍으로 (하나로 · 도련 11-21 · 1364 : 모든 종류 = 서랍 하나만 · ✏️ 문구 · 🏷️ 스티커 · 📔 다이어리 · 📒 스티커첩 · 🧩 표지 · 내지)
           이미 그 칸 = 그대로 · 다른 것이 든 칸 = 바꿀지 묻고 (agreed = 다 찬 서랍장에서 이미 물었어요) 원래 것은 빈 서랍으로 (dkzRehome · 안에 든 것도 같이)
           다른 곳에 있으면 = 옮길지 묻고 안에 든 것도 같이 옮겨요 (dkSlotStuff) · 🏷 이름표도 따라가요 · 처음 생긴 칸이면 이름표를 붙일지 물어요 → true = 그 칸이 그 종류 서랍 */
        async function dkSlotPut(t, o, key, s, agreed) {
            const u = o.u, S = dkSlots(o.id), nm = dkName(o), [, K, , ic] = dkWin(key), H = dkHomes(), zones = H[u] || [];
            if (zones.some(e => e.k === key && e.s === s)) return true;
            const cur = zones.find(e => e.s === s);
            if (cur && !agreed && !await showAsk(`${htmlEsc(nm)} ${dkSlotNm(s, S.length)} 칸에는 ${htmlEsc(josa(dkWin(cur.k)[1], '이', '가'))} 들어 있어요.<br>${htmlEsc(josa(K, '으로', '로'))} 바꿀까요?`, '바꾸기', '취소')) return false;
            const wu = Object.keys(H).find(x => H[x].some(e => e.k === key)), we = wu && H[wu].find(e => e.k === key), ow = wu && DK.items.find(x => x.u === wu);
            if (we && !await showAsk(`${ic} ${htmlEsc(josa(K, '이', '가'))} ${htmlEsc(ow ? dkName(ow) : '')} ${dkSlotNm(we.s, (dkSlots(ow && ow.id) || []).length)} 칸에 있어요.<br>${htmlEsc(nm)} ${dkSlotNm(s, S.length)} 칸으로 옮길까요?<br><span style="font-size:12px;color:#777;">안에 든 것도 같이 옮겨요</span>`, '옮기기', '취소')) return false;
            if (cur) { dknPaintAll(); await dkzRehome(cur.k, u, cur); }                // 🗄️ 원래 것 = 빈 서랍으로 (안에 든 것도 같이 · 안 옮기면 서랍에서만 빠져요)
            if (we) await dkSlotStuff(key, wu, we.s, u, s);                        // 안에 든 것도 같이
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(key, M2);
            const keepTag = we && we.tag ? dkzTagMove(we.tag, we.r, S[s]) : null;   // 🏷 옮겨도 이름표는 따라가요 (도련 11-01)
            const H2 = dkHomes(); H2[u] = (H2[u] || []).filter(e => e.s !== s); H2[u].push(Object.assign({ k: key, s, r: S[s] }, keepTag ? { tag: keepTag } : {})); dkHomesSet(H2);
            DK_FNS.forEach(([k]) => { if (!M2[k]) M2[k] = ''; });                   // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint(); dknPaintAll();
            if (we) setTimeout(() => dkDrawerShutAt(wu, we.r), 0);                  // 🗄️ 비워진 서랍 + 위에 열린 서랍 창 = 둘 다 닫혀요 (도련 11-13)
            if (!keepTag && !DK.edit && await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기')) { dkzTagOn(u, key); setTimeout(() => dknPanel(u + '|' + key), 50); }
            return true;
        }
        window.dkSlotPut = dkSlotPut;
        /* 🗂 서랍 걸러 보기 한 줄 (도련 11-20 · 1360 · 하나로 : ✏️ 문구함 · 📔 다이어리 · 📒 스티커첩 · 🧩 표지 · 내지 서랍) : [전체] [종류 …] │ [규격 …]
           종류를 고르면 = 그 종류 모든 규격 섞어서 · 규격을 고르면 = 그 규격만 (한 번 더 톡 = 풀기 · '모든 규격' 버튼은 없어요) · 규격 = 지금 종류에 있는 것만 · 하나뿐이어도 늘 보여요 (1361 · 도련 : 표지를 고르면 옆에 그 규격이 있어야 골라요)
           L = [{ id, k: 종류 이름, s: 규격 }] 보일 차례 · st = { k, s } (서랍마다 기억) · → 걸러진 id */
        const dkSpecRank = s => { const i = MK.SPECS.findIndex(x => x[0] === s); return i < 0 ? 99 : i; };
        const dkSpecOf = mm => { const m = Array.isArray(mm) ? mm : MK.mmOf(mm); if (!m) return ''; const x = MK.SPECS.find(([, w, h]) => Math.abs(w - m[0]) < 2 && Math.abs(h - m[1]) < 2); return x ? x[0] : `${Math.round(m[0])}×${Math.round(m[1])}`; };   // 📐 mm → 규격 이름 (상품공방과 같은 표)
        function dkFilterBar(bar, L, st, repaint) {
            const kinds = [...new Set(L.map(x => x.k).filter(Boolean))];
            if (st.k && !kinds.includes(st.k)) st.k = '';
            const byK = L.filter(x => !st.k || x.k === st.k);
            const sizes = [...new Set(byK.map(x => x.s).filter(Boolean))].sort((a, b) => dkSpecRank(a) - dkSpecRank(b) || String(a).localeCompare(String(b)));
            if (st.s && !sizes.includes(st.s)) st.s = '';
            const btn = (on, d, v, n, c) => `<button type="button" class="dkw-cat${on ? ' on' : ''}" data-${d}="${htmlEsc(v)}">${htmlEsc(n)}<small>${c}</small></button>`;
            const kh = kinds.length ? btn(!st.k, 'k', '', '전체', L.length) + kinds.map(k => btn(st.k === k, 'k', k, k, L.filter(x => x.k === k).length)).join('') : '';
            const sh = sizes.length ? sizes.map(z => btn(st.s === z, 's', z, z, byK.filter(x => x.s === z).length)).join('') : '';
            if (bar) {
                bar.innerHTML = kh + (kh && sh ? '<i class="dkw-catsep" aria-hidden="true"></i>' : '') + sh; bar.hidden = !(kh || sh);
                bar.onclick = e => { const b = e.target.closest('.dkw-cat'); if (!b) return; if (b.dataset.k != null) { st.k = b.dataset.k; st.s = ''; } else st.s = st.s === b.dataset.s ? '' : b.dataset.s; repaint(); };
            }
            return byK.filter(x => !st.s || x.s === st.s).map(x => x.id);
        }
        window.dkFilterBar = dkFilterBar; window.dkSpecOf = dkSpecOf;
        /* 🗄️ 서랍 안 진열 하나 (도련 11-21 · 1363 · 통일 : ✏️ 문구함 · 📔 📒 🧩 책 서랍 모두)
           첫 줄부터 왼쪽 → 오른쪽 · 줄이 차면 아래 줄 · 3줄까지 보이고 (서랍 높이 = 든 만큼 · 3줄까지) · 넘으면 📦 소품함처럼 슬라이더로 내려요
           그리기 = 보이는 줄 + 조금 더만 (내릴 때 더 · 아주 많아도 가벼워요)
           L = 보일 차례 · make(x) = 카드 (글 또는 요소) · cw · ch = 카드 칸 너비 · 높이 (px) → 진열 요소 */
        function dkShelf(host, L, make, cw, ch) {
            host.innerHTML = ''; const sh = document.createElement('div'); sh.className = 'dk-shelf'; host.appendChild(sh);
            sh.style.setProperty('--cw', cw + 'px'); sh.style.setProperty('--ch', ch + 'px');
            const G = 6, cols = Math.max(1, Math.floor((Math.max(cw, sh.clientWidth - 16) + G) / (cw + G)));
            let n = 0;
            const more = k => { const P = L.slice(n, n + k); n += P.length; P.forEach(x => { const c = make(x); if (typeof c === 'string') sh.insertAdjacentHTML('beforeend', c); else if (c) sh.appendChild(c); }); };
            more(cols * 5);
            sh.addEventListener('scroll', () => { if (n < L.length && sh.scrollHeight - sh.scrollTop - sh.clientHeight < ch * 2) more(cols * 4); }, { passive: true });
            return sh;
        }
        window.dkShelf = dkShelf;
        /* 🗄️ 서랍 창이 열린 채 그 밖(책상)을 눌렀어요 (하나로 · 도련 11-21 · 1367 : ✏️ 문구함 · 📔 📒 🧩 책 서랍 창 모두)
           📌 작은 펜꽂이 도구 = 서랍이 닫혔을 때처럼 그대로 (톡 = 손에 · 위로 쏙 = 뽑기 · 펜꽂이가 커지지 않아요)
           📔 책상 위 책 = 끌면 손에 들고 놓은 곳에 (열린 책 서랍 창 = 그 칸 · 서랍장 = 칸 고르기 · js/deskbook.js dbkDrop) · 톡 = 서랍 닫기
           → true = 맡았어요 (부르는 쪽은 그대로 그만) · false = 그 밖 (예전처럼 책상 톡 · 닫기) */
        function dkRoomPass(e, shut) {
            if (e.button > 0) return false;
            const P = document.elementsFromPoint(e.clientX, e.clientY);
            const t = P.map(x => x.closest && x.closest('#deskStage .dkw-t')).find(Boolean);
            if (t) { t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons })); return true; }
            const v = P.map(x => x.closest && x.closest('#deskStage .dk-vol')).find(Boolean);
            if (!v || !window.dbkDrop) return false;
            e.preventDefault();
            dkDrag(e, v, { drop: (x, y) => dbkDrop(v.dataset.b, x, y), tap: () => { if (shut) shut(); } });   // 끌기 하나로 (js/deskmove.js) · 톡 = 창 밖 톡 (닫기)
            return true;
        }
        window.dkRoomPass = dkRoomPass;
        /* ✋ 서랍 카드 끌기 (하나로) : 🖱 끌면 = 꺼내기 · 옮기기 (내리기 = 휠 · 슬라이더) / 👆 옆으로 끌면 = 꺼내기 · 옮기기 · 위아래로 밀면 = 내리기 → 'pick' | 'scroll' | '' (아직) */
        window.dkShelfDir = (x0, y0, e) => { const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0); if (Math.max(dx, dy) < DK_FAR) return ''; return e.pointerType === 'mouse' || dx > dy ? 'pick' : 'scroll'; };
        const dkbPulse = t => { rePop(t, 'dkh-in'); setTimeout(() => t.classList.remove('dkh-in'), 600); };
        async function dkbHome(t, it, n, j, cx, cy) {
            if (window.dktDrop && dktDrop(t, it, n, j, cx, cy)) return;           // 🎀 마테 정리함 (js/desktape.js)
            const ck = dkbChestKey(t, it);
            if (!ck && it.k === 'gd' && it.gid) { if (await dkGdPut(it.gid, t)) { dkbPulse(t); dkbTake(n, j); } return; }   // ✏️ 펜꽂이 · 서랍장 밖 (도련 11-05)
            let win = ck || dkbWin(it.k); if (!win) { showMsg('🌈 배경지는 아직 소품에 넣을 수 없어요.'); return; }
            const u = t.dataset.u, o = DK.items.find(x => x.u === u), nm = o ? dkName(o) : '이 소품', [, K, , ic] = dkWin(win);
            if (!o || !dkHoldOk(o.id).includes(win)) {                          // 🧸 못 넣는 소품 = '○○에 넣을 수 없어요'
                showMsg(`${ic} ${josa(K, '은', '는')} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`);   // 넣을 수 있는 곳은 안 알려요 (소품이 끝없이 늘어요 · 도련 11-05)
                return;
            }
            const S = dkSlots(o.id), M = deskFnMap(), H = dkHomes(), zones = H[u] || [];
            let s = -1, old = '';                                                // old = 바꾸기로 밀려난 것 (어디로 옮길지 물어봐요 · 도련 11-01)
            if (S) {
                const P = await dkChestPick(t, o, win); if (!P) return;           // 🗄️ 칸 고르기 = 한 길 (✏️ 문구 · 🏷️ 스티커 · 📔 📒 🧩 책 모두 · 1357)
                if (P.go) { dkbHome(P.go, it, n, j, cx, cy); return; }
                s = P.s;
                if (dkBk(win)) { if (await dbkPut(it.k === 'tool' && it.m ? it.m : it.b, t, win, { s, agreed: P.agreed })) dkbTake(n, j); return; }   // 📔 📒 🧩 (js/deskbook.js → dkSlotPut)
                if (win === 'gd') { if (await dkGdPut(it.gid, t, { s, agreed: P.agreed })) { dkbPulse(t); dkbTake(n, j); } return; }   // ✏️ (→ dkSlotPut)
                if (!await dkSlotPut(t, o, win, s, P.agreed)) return;              // 🏷️ 스티커 = 그 칸이 그 종류 서랍이면 끝 (종류째 들어가요)
                dkbPulse(t); dkbTake(n, j); return;
            } else if (M[win] === u) { dkbPulse(t); dkbTake(n, j); return; }
            const wasU = M[win] || Object.keys(H).find(x => H[x].some(e => e.k === win)), ow = wasU && DK.items.find(x => x.u === wasU);
            let movedFrom = null;                                                // 🗄️ 옮겨 간 서랍 자리 (열려 있으면 닫아요 · 도련 11-13)
            if (ow && !(S && wasU === u)) {
                const we = !M[win] && (H[wasU] || []).find(e => e.k === win); movedFrom = we ? [wasU, we.r] : null; const at = dkName(ow) + (we ? ` ${dkSlotNm(we.s, (dkSlots(ow.id) || []).length)} 칸` : '');
                if (!await showAsk(`${ic} ${josa(K, '이', '가')} ${at}에 있어요.<br>${nm}${S ? ' ' + dkSlotNm(s, S.length) + ' 칸' : ''}으로 옮길까요?`, '옮기기', '취소')) return;
            }
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(win, M2);
            const prevE = Object.keys(H).map(x => H[x].find(e => e.k === win)).find(Boolean), keepTag = S && prevE && prevE.tag ? dkzTagMove(prevE.tag, prevE.r, S[s]) : null;   // 🏷 옮겨도 이름표는 따라가요 (도련 11-01)
            if (S) { const H2 = dkHomes(); H2[u] = (H2[u] || []).filter(e => e.s !== s); H2[u].push(Object.assign({ k: win, s, r: S[s] }, keepTag ? { tag: keepTag } : {})); dkHomesSet(H2); }
            else { Object.keys(M2).forEach(k => { if (M2[k] === u) delete M2[k]; }); M2[win] = u; }
            DK_FNS.forEach(([k]) => { if (!M2[k]) M2[k] = ''; });                   // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint();
            if (old) { dknPaintAll(); await dkzRehome(old.k, u, old); }                 // 🗄️ 밀려난 것 = 빈 서랍으로 옮기기
            if (S) { if (!keepTag && await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기')) { dkzTagOn(u, win); setTimeout(() => dknPanel(u + '|' + win), 50); } }
            else if (!o.tag) { o.tag = { m: 't', t: (dkWin(win) || [])[1] || '', on: !!await showAsk(`🏷 ${nm}에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어디에 넣었는지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기') }; dkSave(); if (o.tag.on) setTimeout(() => dknPanel(u), 50); }
            dknPaintAll(); dkbPulse(t); dkbTake(n, j);
            if (movedFrom) dkDrawerShutAt(...movedFrom);                          // 🗄️ 비워진 서랍 + 위에 열린 서랍 창 = 둘 다 닫혀요 (도련 11-13)
        }
        /* 🗄️ 그 서랍이 열려 있으면 닫아요 (창도 위로 올라가며) : 서랍 칸을 다른 서랍장으로 옮겨 비워졌을 때 (도련 11-13 · 스티커 · 문구 같이) */
        function dkDrawerShutAt(u, r) { if (DKD.cur && u && r && DKD.cur.key === u + '|' + r.join(',')) dkDrawerShut(true); }
        /* ✏️ 문구 넣기 (도련 11-05 · 현실처럼) : 넣은 곳 = 그 문구의 집 · 꺼내 쓰기도 거기서만 (js/deskgd.js 문구의 집)
           펜꽂이 = 꽂을 수 있는 것만 (필기구 · 상품 '연필꽂이' yes) · 24개까지 · 서랍장 = 칸을 골라요 (한 칸에 문구 여러 종류 함께 · 다른 것이 든 칸이면 바꿀지 물어요)
           봉투 카드 · 꺼낸 문구 줄에서 끌어 놓을 때 같이 써요 → true = 넣었어요 */
        async function dkGdPut(id, t, op) {                                       // op = { s, agreed } (봉투 → 칸을 이미 골랐어요 · dkbHome)
            const u = t.dataset.u, o = DK.items.find(x => x.u === u), ok = o ? dkHoldOk(o.id) : [], S = o && dkSlots(o.id), nm = o ? dkName(o) : '이 소품', gn = (window.dkwNameOf && dkwNameOf(id)) || '문구';
            const no = () => { showMsg(`✏️ ${htmlEsc(josa(gn, '은', '는'))} <b>${htmlEsc(nm)}</b>에 넣을 수 없어요.`); return false; };
            if (!o || !window.dkwAtPut) return no();
            if (S && ok.includes('gd')) {                                      // 🗄️ 문구함 = 서랍 하나만 (도련 11-13 · 스티커처럼)
                let P = op && op.s != null ? op : null;                           // 🗄️ 들어갈 때마다 칸을 골라요 (도련 11-20 · 1357 · 예전엔 문구함이 있으면 묻지 않았어요)
                if (!P) { P = await dkChestPick(t, o, 'gd'); if (!P) return false; if (P.go) return dkGdPut(id, P.go); }
                if (!await dkSlotPut(t, o, 'gd', P.s, P.agreed)) return false;      // 🗄️ 그 칸 = 문구함 (하나만 · 옮기면 안에 든 문구도 같이 · 책 · 스티커와 같은 길 · 1364)
                const s = P.s;
                dkwAtPut(id, u + ':' + s);
            } else if (ok.includes('pc') && !S) {
                if (!dkwCanCup(id)) return no();
                if (dkwHere(u).length >= DKW_MAX) { showMsg(`✏️ ${htmlEsc(nm)}에는 ${DKW_MAX}개까지 꽂을 수 있어요.`); return false; }
                dkwAtPut(id, u);
            } else return no();
            dknPaintAll(); deskFnPaint(); return true;
        }
        window.dkGdPut = dkGdPut;
        /* ---------- 🗄️ 서랍 칸 (도련 11-01 : 칸 자리는 미리 정해 둬요 · DK_HOLD) ---------- */
        /* 🗄️ 서랍 고르기 (도련 11-01) : 상품을 서랍장에 넣을 때 그 서랍장 그림이 크게 뜨고 칸을 직접 눌러요 · 칸마다 지금 든 것 · 결과 = 칸 번호 (취소 = -1 · '다른 서랍장' = 'more')
           op = { free : 빈 칸만 누를 수 있게, ask : 위 글, no : 취소 글, more : 세 번째 버튼 글 } */
        async function dkzChoose(t, o, win, op) {
            op = op || {};
            const Z = dkHomes()[t.dataset.u] || [], [, K, , ic] = dkWin(win), same = c => !!c && (dkBk(c.k) || c.k) === win;
            return dkSlotAsk(t, {
                head: (op.ask || `${ic} <b>${htmlEsc(josa(K, "을", "를"))}</b> 넣을 서랍을 눌러 주세요`) + (op.free ? `<br><span style="font-size:12px;color:#777;">${htmlEsc(dkName(o))} · 빈 서랍만 고를 수 있어요</span>` : ''),
                flip: !!(o.fl && dkFlipOk(dkCat(o.id))), no: op.no, more: op.more,
                cell: (i, n) => { const c = Z.find(e => e.s === i), w = c && dkWin(c.k);
                    return { cls: 'dkz-slot' + (same(c) ? ' on' : ''), off: (op.free && c) || (op.can && !op.can(i, c)),   // op.can = 고를 수 있는 칸만
                        html: `<b>${dkSlotNm(i, n)} 서랍</b><small>${w ? (same(c) && !dkBk(win) ? '✔ 지금 여기' : `${w[3]} ${htmlEsc(w[1])}`) : '비어 있어요'}</small>` }; }
            });
        }
        /* 🎯 칸 고르기 창 하나로 (도련 11-21 · 🗄️ 서랍장 dkzChoose · 🎀 마테 정리함 칸 고르기 · 공통 뼈대 + 칸마다 모습만 달라요)
           그 소품 그림이 크게 뜨고 · 칸(상품 '소품.slots' %)마다 버튼 → 칸 번호 (취소 = -1 · 세 번째 버튼 = 'more')
           op = { head : 위 글, slots : 칸 (없으면 그 서랍장 칸), cell(i, 칸 수) → { cls, html, off, title }, flip : 그림 뒤집기, cls : 그림 틀 class 더하기, no : 취소 글, more : 세 번째 버튼 글 } */
        async function dkSlotAsk(t, op) {
            const o = DK.items.find(x => x.u === t.dataset.u), S = op.slots || (o && dkSlots(o.id)) || [], im = t.querySelector(':scope > img');
            const html = op.head + `<div class="dkz-pick${op.cls ? ' ' + op.cls : ''}"><img src="${im ? htmlEsc(im.src) : ''}" alt=""${op.flip ? ' style="transform:scaleX(-1)"' : ''}>`
                + S.map((r, i) => { const c = op.cell(i, S.length) || {};
                    return `<button type="button" class="${c.cls || 'dkz-slot'}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2] - r[0]}%;height:${r[3] - r[1]}%"${c.title ? ` title="${htmlEsc(c.title)}"` : ''}${c.off ? ' disabled' : ` onclick="closeMsg('s${i}')"`}>${c.html || ''}</button>`; }).join('') + '</div>';
            const r = await dkAskPick(html, op.no, op.more);
            return r === 'extra' ? 'more' : typeof r === 'string' && r[0] === 's' ? +r.slice(1) : -1;
        }
        /* 🎯 고르기 창 (확인 버튼 없이 · 고를 것을 누르면 closeMsg('글자') · 취소 · 세 번째 버튼) : 칸 고르기 · 🎀 꽂을 테이프 고르기 같은 곳 모두 */
        async function dkAskPick(html, no, more) {
            const a = document.getElementById('customAlertConfirmBtn'); if (a) a.style.display = 'none';
            try { return more ? await showAsk3(html, '', no || '취소', more) : await showAsk(html, '', no || '취소'); } finally { if (a) a.style.display = ''; }
        }
        window.dkSlotAsk = dkSlotAsk; window.dkAskPick = dkAskPick;
        /* 🏷 칸 이름표 옮기기 (도련 11-01) : 칸이 바뀌면 이름표 자리도 그 칸만큼 같이 (직접 옮긴 자리 그대로 · 처음 자리면 새 칸 가운데) */
        function dkzTagMove(g, r0, r1) {
            const t = Object.assign({}, g); if (!r0 || !r1) { delete t.x; delete t.y; return t; }
            if (t.x != null) t.x += ((r1[0] + r1[2]) - (r0[0] + r0[2])) / 200;
            if (t.y != null) t.y += ((r1[1] + r1[3]) - (r0[1] + r0[3])) / 200;
            return t;
        }
        /* 🗄️ 바꾸기로 밀려난 것 옮기기 (도련 11-01) : 빈 서랍(이 서랍장 먼저 · 다른 서랍장)을 골라요 · 안 옮기면 서랍에서만 빠져요 (바구니 · 보관함에는 그대로) */
        async function dkzRehome(k, u0, oldE) {                                   // ✏️ 문구함 칸을 옮기는 동안은 문구 정리(봉투)를 쉬어요 (고르는 사이 봉투에 담기던 버그 · 도련 11-13)
            if (k !== 'gd') return dkzRehome0(k, u0, oldE);
            window.dkGdWait = (window.dkGdWait || 0) + 1;
            try { return await dkzRehome0(k, u0, oldE); } finally { window.dkGdWait--; if (window.dkwDeskSoon) dkwDeskSoon(); }
        }
        async function dkzRehome0(k, u0, oldE) {
            const [, K, , ic] = dkWin(k), H = dkHomes();
            const C = dkOnDesk().filter(x => dkSlots(x.id) && dkHoldOk(x.id).includes(k) && dkSlots(x.id).some((r, i) => !(H[x.u] || []).some(e => e.s === i)))
                .sort((a, b) => (b.u === u0) - (a.u === u0));
            const out = () => showMsg(`${ic} ${josa(K, '은', '는')} 서랍에서 빠졌어요.<br><span style="font-size:12px;color:#777;">스티커는 스티커 서랍에 그대로 있어요 · 🛠 책상 꾸미기 → 🔗 기능 연결에서 다시 넣을 수 있어요</span>`);
            if (!C.length) { await out(); return; }
            for (let i = 0; ; i = (i + 1) % C.length) {
                const o = C[i], t = document.querySelector(`#deskStage .desk-item[data-u="${o.u}"]`); if (!t) { await out(); return; }
                const s = await dkzChoose(t, o, k, { free: true, ask: `${ic} 원래 있던 <b>${htmlEsc(josa(K, '은', '는'))}</b> 어느 서랍으로 옮길까요?`, no: '옮기지 않기', more: C.length > 1 ? '다른 서랍장' : '' });
                if (s === 'more') continue;
                if (s < 0) { await out(); return; }
                await dkSlotStuff(k, u0, oldE.s, o.u, s);                          // 안에 든 것도 같이 (✏️ 문구 · 📔 📒 🧩 책 · 1364)
                const H2 = dkHomes(), R = dkSlots(o.id)[s]; H2[o.u] = (H2[o.u] || []).filter(e => e.s !== s && e.k !== k);
                H2[o.u].push(Object.assign({ k, s, r: R }, oldE && oldE.tag ? { tag: dkzTagMove(oldE.tag, oldE.r, R) } : {})); dkHomesSet(H2);   // 🏷 이름표도 같이
                dknPaintAll(); dkbPulse(t); return;
            }
        }
        function dkzTagOn(u, k) { const H = dkHomes(), e = (H[u] || []).find(x => x.k === k && x.r); if (!e) return; e.tag = Object.assign(dknWordTag(k), e.tag || {}, { on: true }); dkHomesSet(H); dknPaintAll(); }
        const dkzPct = (el, cx, cy) => { const im = el.querySelector(':scope > img') || el, q = im.getBoundingClientRect(); return [(cx - q.left) / q.width * 100, (cy - q.top) / q.height * 100]; };   // 소품 그림 안 %
        const dkzHit = (L, p) => [...L].reverse().find(e => e.r && p[0] >= e.r[0] && p[0] <= e.r[2] && p[1] >= e.r[1] && p[1] <= e.r[3]);   // 겹치면 나중에 그린 칸
        /* 🛠 꾸미기 : 고른 소품의 칸을 점선으로 */
        function dkzPaint() {
            document.querySelectorAll('#deskStage .dkz-show').forEach(x => x.remove());
            const el = DK.edit && DK.sel; if (!el || !el.classList || !el.classList.contains('desk-item')) return;
            const L = (dkHomes()[el.dataset.u] || []).filter(e => e.r), im = el.querySelector(':scope > img') || el; if (!L.length) return;
            const box = document.createElement('div'); box.className = 'dkz-show'; box.setAttribute('aria-hidden', 'true');
            Object.assign(box.style, { left: im.offsetLeft + 'px', top: im.offsetTop + 'px', width: im.offsetWidth + 'px', height: im.offsetHeight + 'px' });
            const cur = e => DK.zone === el.dataset.u + '|' + e.k;
            box.classList.toggle('veil', L.some(cur));
            box.innerHTML = L.filter(e => !cur(e)).concat(L.filter(cur)).map(e => `<i${cur(e) ? ' class="on"' : ''} style="left:${e.r[0]}%;top:${e.r[1]}%;width:${e.r[2] - e.r[0]}%;height:${e.r[3] - e.r[1]}%"></i>`).join('');   // 칸 = 점선만 (이름은 칸 메뉴 · 이름표에)
            el.appendChild(box);
        }
        /* 🛠 칸 메뉴 버튼 : tag(칸 이름표) · del(칸 빼기) · draw(누르는 곳 다시 그리기) */
        async function dkzAct(a, id) {
            const [u, k] = id.split('|'), o = DK.items.find(x => x.u === u), e = (dkHomes()[u] || []).find(x => x.k === k && x.r); if (!o || !e) return;
            if (a === 'tag') { dkzTagOn(u, k); dknPanel(id); return; }
            if (a === 'del') {
                if (!await showAsk(`👆 ${(dkWin(k) || [])[1]} 칸을 뺄까요?<br><span style="font-size:12px;color:#777;">봉투에서 다시 넣을 수 있어요</span>`, '빼기', '취소')) return;
                const H = dkHomes(); H[u] = (H[u] || []).filter(x => x.k !== k); if (!H[u].length) delete H[u]; dkHomesSet(H);
                const pn = document.getElementById('dknPanel'); if (pn && pn.dataset.u === id) dknPanel(false);
                DK.zone = null;
            }
            dknPaintAll(); deskTipPaint(); dkzPaint();
        }
        window.dkzAct = dkzAct;
        /* 🏷 소품 이름표 (도련 10-30 : 연결한 소품을 까먹지 않게 · 다이어리 라벨처럼) : 글씨 · 아이콘 · 둘 다 · 라벨 바탕 · 아웃라인 · 글꼴 · 색 · 자리 · 크기
           it.tag = { on, m: 'ti' | 't' | 'i', t: 직접 쓴 글(없으면 연결한 종류 이름), ic: 아이콘(없으면 종류 아이콘), f, c, bx, bg, ol, oc, x, y, s } · 🛠 꾸미기 → 고른 소품 칩 '🏷 이름표' */
        const DKN0 = { on: false, m: 'ti', t: '', ic: '', f: 'sys', c: '#8a2f58', bx: true, bg: '#fffaf3', ol: false, oc: '#ffffff', x: .5, y: .45, s: 1, v: 0 };   // 처음 자리 = 소품 가운데 (위에 올린 소품 · 기능 이름표에 가리지 않게)
        const DKN_IC = ['⭐', '🌸', '🎀', '💖', '🍓', '🧸', '✂️', '📎', '🖍️', '📒', '🗂️', '🌈'];
        /* 이름표 처음 값 : 기능이 붙은 소품은 예전 기능 이름표처럼 (켜짐 · 아래쪽) → 고치면 그때부터 내 이름표 (도련 10-30 : 이미 붙어 있던 이름표도 이 창으로) */
        const dknOf = o => Object.assign({}, DKN0, (o && o.tag) || {});         // 🏷 처음엔 꺼져 있고 글은 비어 있어요 (도련 10-30 : 정해진 이름이 저절로 붙지 않게 · 내가 적은 것만)
        const dknAuto = () => ({ t: '', ic: '🏷️' });
        const dknWordTag = k => ({ on: true, m: 't', t: (dkWin(k) || [])[1] || '' });   // 🏷 처음 붙는 이름표 = 아이콘 말고 글 (문구함 · 펜꽂이 · 씰스티커 … · 도련 11-03 · 🛠 꾸미기에서 바꿀 수 있어요)                             // 비워 두면 = 글 없음 · 아이콘만 기본 🏷️
        /* 🏷 이름표 하나 만들기 = 소품 · 📔 다이어리 모두 이것 하나 (도련 10-30 : 이름표를 바꾸면 한 번에 다 바뀌게) · 모양은 css .dkn-tag
           g = { on, m, t, ic, f, c, bx, bg, ol, oc, x, y, s, v } · a = 비워 둘 때 { t, ic } · cls = 더 붙일 class */
        function dknBuild(g, a, cls) {
            const b = document.createElement('span'); b.className = 'dkn-tag' + (cls ? ' ' + cls : '') + (g.bx ? '' : ' clear') + (g.ol ? ' ol' : '') + (g.v ? ' v' : '');
            const fo = (typeof fontList !== 'undefined' ? fontList : []).find(x => x.id === g.f);
            Object.assign(b.style, { left: (g.x * 100) + '%', top: (g.y * 100) + '%', color: g.c, background: g.bx ? g.bg : 'transparent', fontFamily: fo ? fo.css : '' });
            b.style.setProperty('--fs', g.s); b.style.setProperty('--oc', g.oc);
            b.innerHTML = (g.m !== 't' ? `<i class="dkn-ic">${g.ic ? String(g.ic).replace(/[&<>"]/g, '') : a.ic}</i>` : '') + (g.m !== 'i' && (g.t || a.t) ? `<span class="dkn-t">${g.v ? [...String(g.t || a.t)].map(ch => ch === ' ' ? '<i class="dkn-sp"></i>' : htmlEsc(ch) + '<br>').join('') : htmlEsc(String(g.t || a.t))}</span>` : '');   // 세로쓰기 = 한 글자씩 아래로 (글자 사이 빈칸이 넘치던 것 막기)
            if (!g.t && g.m !== 'i') b.classList.add('ph');
            return b;
        }
        function dknPaintAll() {
            document.querySelectorAll('#deskStage .desk-item > .dkn-tag').forEach(x => x.remove());   // 📔 다이어리 이름표는 그대로
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const o = DK.items.find(x => x.u === el.dataset.u);
                (dkHomes()[el.dataset.u] || []).forEach(e => {                    // 👆 칸 이름표
                    const T = e.r && e.tag && dknTarget(el.dataset.u + '|' + e.k); if (!T || !T.g.on) return;
                    const b = dknBuild(T.g, T.a, 'dkz-tag'); b.classList.remove('ph'); if (b.firstChild) el.appendChild(b);
                });
                const g = dknOf(o); if (!o || !o.tag || !g.on) return;
                const b = dknBuild(g, dknAuto(o)); b.classList.remove('ph'); if (b.firstChild) el.appendChild(b);
            });
            if (typeof dkLayers === 'function') dkLayers();                       // 앞벽 위에도 한 장 (바구니 안에 든 게 있을 때)
        }
        /* 🏷 이름표 창 (소품 · 📔 다이어리 같이 · 도련 10-30) : set = 바꾸는 함수 이름 · close = 닫는 코드 · a = 비워 둘 때 글 · 아이콘 */
        function dknHtml(g, set, close, sub, a) {
            const fl = typeof fontList !== 'undefined' ? fontList : [], q = v => String(v).replace(/"/g, '&quot;');
            const sw = (arr, cur, k) => arr.map(c => `<button type="button" class="dky-sw${c === cur ? ' on' : ''}" style="--c:${c}" onclick="${set}('${k}','${c}')" aria-label="${c}"></button>`).join('') + dknCc(arr, cur, k, set);
            const icMy = g.ic && !DKN_IC.includes(g.ic) ? `<span class="dkn-my"><button type="button" class="dkn-ic-b on" onclick="${set}('ic','${q(g.ic)}')">${q(g.ic)}</button><button type="button" class="dkn-my-x" onclick="${set}('ic','')" aria-label="이모지 빼기" title="빼기">✕</button></span>` : '';   // 😀 모든 이모지에서 고른 것 · ✕ = 빼기 (기본 아이콘으로)
            const seg = [['ti', '아이콘 + 글씨'], ['t', '글씨만'], ['i', '아이콘만']].map(([v, n]) => `<button type="button" class="dkn-seg${g.m === v ? ' on' : ''}" onclick="${set}('m','${v}')">${n}</button>`).join('');
            return `<div class="dky-row"><b>🏷 이름표</b><label class="dky-tg"><input type="checkbox" ${g.on ? 'checked' : ''} onchange="${set}('on', this.checked)"> 붙이기</label><small>${sub}</small><button type="button" class="dky-x" onclick="${close}" aria-label="닫기">✕</button></div>`
                + (g.on ? `<div class="dky-row">${seg}</div>`
                + (g.m !== 'i' ? `<div class="dky-row"><input class="dky-t" maxlength="20" placeholder="${q(a.t || '이름을 적어요')}" value="${q(g.t)}" oninput="${set}('t', this.value, 1)"><select onchange="${set}('f', this.value)">${fl.map(f => `<option value="${f.id}"${f.id === g.f ? ' selected' : ''}>${f.name.replace(/ \(Local\)$/, '')}</option>`).join('')}</select></div>` : '')
                + (g.m !== 't' ? `<div class="dky-row"><span>아이콘</span><button type="button" class="dkn-ic-b${!g.ic ? ' on' : ''}" onclick="${set}('ic','')">기본 ${a.ic.length < 9 ? a.ic : ''}</button>${DKN_IC.map(c => `<button type="button" class="dkn-ic-b${g.ic === c ? ' on' : ''}" onclick="${set}('ic','${c}')">${c}</button>`).join('')}${icMy}<button type="button" class="dkn-seg dkn-emo-b" onclick="dknEmoOpen('${set}','${q(g.ic)}')">😀 모든 이모지</button></div>` : '')
                + `<div class="dky-row"><span>글 색</span>${sw(DKY_TC, g.c, 'c')}</div>`
                + `<div class="dky-row"><label class="dky-tg"><input type="checkbox" ${g.bx ? 'checked' : ''} onchange="${set}('bx', this.checked)"> 라벨</label>${g.bx ? sw(DKY_BC, g.bg, 'bg') : ''}</div>`
                + `<div class="dky-row"><label class="dky-tg"><input type="checkbox" ${g.ol ? 'checked' : ''} onchange="${set}('ol', this.checked)"> 아웃라인</label>${g.ol ? sw(DKY_OC, g.oc, 'oc') : ''}</div>`
                + `<div class="dky-row"><span>가로</span><input type="range" min="0" max="1" step="0.01" value="${g.x}" oninput="${set}('x', this.value, 1)"><span>세로</span><input type="range" min="0" max="1" step="0.01" value="${g.y}" oninput="${set}('y', this.value, 1)"></div>`
                + `<div class="dky-row"><span>크기</span><input type="range" min="0.4" max="3" step="0.05" value="${g.s}" oninput="${set}('s', this.value, 1)"><label class="dky-tg"><input type="checkbox" ${g.v ? 'checked' : ''} onchange="${set}('v', this.checked)"> 세로쓰기</label></div>` : '')
                + `<div class="dky-row"><button type="button" class="dkn-done" onclick="${close}">✔ 다 됐어요</button></div>`;
        }
        /* 🎨 내 마음대로 색 (도련 10-30) : 준비된 색 뒤 동그라미 하나 = 색 고르기 창 · 고른 색이 준비된 색에 없으면 이 동그라미가 그 색으로 골라져 있어요
           끄는 동안(oninput)은 이름표만 바로 바꾸고 창은 다시 그리지 않아요 (다시 그리면 색 고르기 창이 닫혀요) */
        function dknCc(arr, cur, k, set) {
            const my = !!cur && !arr.includes(cur), hex = /^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#ffffff';
            return `<label class="dky-sw dkn-cc${my ? ' on' : ''}" style="--c:${my ? hex : '#fff'}" title="내 마음대로 색"><input type="color" value="${hex}" oninput="this.parentNode.style.setProperty('--c',this.value);this.parentNode.classList.add('my');${set}('${k}',this.value,1)" onchange="${set}('${k}',this.value)"></label>`;
        }
        /* 😀 모든 이모지 (도련 10-30) : 아이콘 줄 = 샘플 몇 개 그대로 + '😀 모든 이모지' → 따로 뜨는 창에서 골라요 (고르면 창이 닫혀요)
           이모지는 새로 만들지 않고 🏪 기본상품점 이모지 칸과 같은 것 그대로 (js/basket.js shEmoCats · 묶음도 같아요) · ⌨️ 키보드 이모지를 붙여 넣어도 돼요 (최대 3개) */
        const DKN_EMO = { c: 0, cats: null, set: '', cur: '' };
        const DKN_EMO_RX = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u;
        function dknEmoClose() { const w = document.getElementById('dknEmoWin'); if (w) w.hidden = true; }
        async function dknEmoOpen(set, cur) {
            DKN_EMO.set = set; DKN_EMO.cur = cur || '';
            let w = document.getElementById('dknEmoWin');
            if (!w) {
                w = document.createElement('div'); w.id = 'dknEmoWin'; w.className = 'dkn-emo-bk'; document.body.appendChild(w);
                w.addEventListener('pointerdown', e => e.stopPropagation());
                w.addEventListener('click', e => { e.stopPropagation(); if (e.target === w) dknEmoClose(); });   // 창 밖 누르면 닫혀요
            }
            w.hidden = false;
            if (!DKN_EMO.cats) { w.innerHTML = '<div class="dkn-emo-win"><small>이모지를 꺼내는 중…</small></div>'; DKN_EMO.cats = window.shEmoCats ? await shEmoCats() : []; if (w.hidden) return; }
            dknEmoPaint();
        }
        function dknEmoPaint() {
            const w = document.getElementById('dknEmoWin'), C = DKN_EMO.cats || []; if (!w) return;
            if (DKN_EMO.c >= C.length) DKN_EMO.c = 0;
            const tabs = C.map(([n], i) => `<button type="button" class="dkn-emo-tab${i === DKN_EMO.c ? ' on' : ''}" onclick="dknEmoCat(${i})">${n}</button>`).join('');
            const cells = C.length ? C[DKN_EMO.c][1].map(e => `<button type="button" data-e="${e}"${e === DKN_EMO.cur ? ' class="on"' : ''}>${e}</button>`).join('') : '<small class="dkn-emo-none">이모지를 못 꺼냈어요</small>';
            w.innerHTML = `<div class="dkn-emo-win"><div class="dky-row"><b>😀 모든 이모지</b><small>골라서 톡</small><button type="button" class="dky-x" onclick="dknEmoClose()" aria-label="닫기">✕</button></div>`
                + `<div class="dkn-emo-tabs">${tabs}</div><div class="dkn-emo-grid" onclick="dknEmoPick(event)">${cells}</div>`
                + `<input class="dkn-emo-q" placeholder="⌨️ 키보드 이모지를 붙여 넣어도 돼요" oninput="dknEmoPaste(this)"></div>`;
        }
        function dknEmoCat(i) { DKN_EMO.c = i; dknEmoPaint(); }
        function dknEmoPick(ev) { const b = ev.target.closest('button[data-e]'); if (!b) return; dknEmoClose(); window[DKN_EMO.set]('ic', b.dataset.e); }
        function dknEmoPaste(inp) {
            const v = inp.value, seg = typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(v)].map(x => x.segment) : [...v];
            const em = seg.filter(ch => DKN_EMO_RX.test(ch)).slice(0, 3).join('');
            if (em) { dknEmoClose(); window[DKN_EMO.set]('ic', em); }
        }
        window.dknEmoOpen = dknEmoOpen; window.dknEmoClose = dknEmoClose; window.dknEmoCat = dknEmoCat; window.dknEmoPick = dknEmoPick; window.dknEmoPaste = dknEmoPaste;
        /* 이름표 대상 : 'u' = 소품 이름표 (o.tag) · 'u|종류' = 👆 칸 이름표 (diary_desk_home 칸의 tag · 처음 자리 = 칸 가운데) */
        function dknTarget(id) {
            const [u, k] = String(id || '').split('|'), o = u && DK.items.find(x => x.u === u); if (!o) return null;
            if (!k) return { o, g: dknOf(o), a: dknAuto(o), sub: dkName(o), put: g => { o.tag = g; if (!DK.edit) dkSave(); } };
            const e = (dkHomes()[u] || []).find(x => x.k === k && x.r); if (!e) return null;
            return { o, g: Object.assign({}, DKN0, { on: true, x: (e.r[0] + e.r[2]) / 200, y: (e.r[1] + e.r[3]) / 200 }, e.tag || {}), a: { t: '', ic: (dkWin(k) || [])[3] }, sub: `${dkName(o)} · 👆 ${(dkWin(k) || [])[1]} 칸`,
                put: g => { const H = dkHomes(), e2 = (H[u] || []).find(x => x.k === k && x.r); if (e2) { e2.tag = g; dkHomesSet(H); } } };
        }
        function dknPanel(show) {
            let pn = document.getElementById('dknPanel');
            const id = show === true ? (DK.sel && DK.sel.dataset.u) || (pn && pn.dataset.u) : show, T = id && dknTarget(id);   // 고른 소품이 바뀌어도 창은 그 소품 그대로 (체크하면 창이 닫히던 것 · 도련 10-30)
            if (!show || !T) { if (pn) pn.hidden = true; dknEmoClose(); return; }   // 🛠 꾸미기 · 상품을 넣으며 '붙이기'를 골랐을 때 (그때는 바로 저장)
            if (!pn) { pn = document.createElement('div'); pn.id = 'dknPanel'; pn.className = 'dky-lbp'; document.body.appendChild(pn); pn.addEventListener('pointerdown', e => e.stopPropagation()); pn.addEventListener('click', e => e.stopPropagation()); }
            pn.dataset.u = id;
            if (show === true && !T.g.on) { T.g.on = true; T.put(T.g); dknPaintAll(); }   // 🏷 이름표를 누르면 = 붙이기 켠 채로 열려요 (도련 11-25 · 끄면 떼어져요)
            pn.innerHTML = dknHtml(T.g, 'dknSet', 'dknPanel(false)', htmlEsc(T.sub), T.a);
            pn.hidden = false;
        }
        function dknSet(k, v, live) {
            const pn = document.getElementById('dknPanel'), T = pn && dknTarget(pn.dataset.u); if (!T) return;
            const g = T.g;
            if (k === 'x' || k === 'y' || k === 's') g[k] = +v; else if (k === 'v') g.v = v ? 1 : 0; else if (k === 'on' || k === 'bx' || k === 'ol') g[k] = !!v; else if (k === 't') g.t = String(v).slice(0, 20); else if (k === 'ic') g.ic = String(v).slice(0, 40); else g[k] = v;
            T.put(g);                                                             // 소품 이름표 : 평소에는 바로 저장 · 🛠 꾸미기는 ✔ 완료 때 / 칸 이름표 : 바로 (🛠 취소하면 처음대로)
            dknPaintAll(); if (!live) dknPanel(pn.dataset.u);
        }
        window.dknPanel = dknPanel; window.dknSet = dknSet;
        /* 👆 칸 톡 = 그 칸 창 (칸 밖 = 소품 전체 창 → deskTapAt 이 el.dataset.fn) */
        /* 👆 담는 소품 · 서랍 · 칸 톡 (dkHomeTap) = 아래 표를 위에서부터 · 처음 맞는 것 하나만 (도련 11-12 정리 · 새 동작은 표에 한 줄)
             c = { el, u, o 소품, desk 💻 📲 책상 화면, edit 🛠, hold 담는것 목록, S 서랍 칸, si 누른 서랍, z 누른 칸 } */
        const DK_TAP = [
            ['🧺 책 바구니 = 확대', c => c.desk && !c.edit && dkIsBox(c.el) && !c.hold.includes('pc'), c => setTimeout(() => dkBoxZoom(c.u), 0)],
            ['✏️ 펜꽂이 = 확대', c => c.o && !c.S && c.desk && c.hold.includes('pc') && window.dkwCupOpen, c => setTimeout(() => dkwCupOpen(c.u), 0)],
            ['🎀 마테 정리함 = 확대', c => c.o && c.desk && !c.edit && dkDef(c.el).hold === 'tape' && window.dktZoom, c => setTimeout(() => dktZoom(c.u), 0)],
            ['🗄 서랍 = 열고 닫기 (든 창 · 빈 서랍 = 기능 연결 창)', c => c.si >= 0, c => dkDrawerPull(c.el, c.S[c.si], dkZoneRun(c) || (!c.edit && c.desk && c.hold.length ? () => dkEmptyOpen(c.u, c.si) : null))],
            ['👆 그린 칸 = 그 칸 창', c => !!c.z, c => dkZoneRun(c)()]
        ];
        const dkZoneRun = c => c.z && (c.z.k === 'gd' && c.desk && window.dkwTrayOpen ? () => dkwTrayOpen(null, c.u + ':' + c.z.s) : dkBk(c.z.k) && c.desk && window.dbkOpen ? () => dbkOpen(c.u, c.z.s) : () => deskRun(c.z.k));   // 📔 📒 책 서랍 = 그 칸에 넣은 책만 (js/deskbook.js)   // 🗄️ 문구함 서랍 = 그 서랍에 넣은 문구만
        function dkHomeTap(el, cx, cy) {
            const u = el.dataset.u, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), p = dkzPct(el, cx, cy);
            const c = { el, u, o, S, desk: UI.desk(), edit: DK.edit, hold: dkHoldOk((o || {}).id), z: dkzHit(dkHomes()[u] || [], p),
                si: S ? S.findIndex(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) : -1 };
            const t = DK_TAP.find(r => r[1](c)); if (!t) return false;
            t[2](c); return true;
        }
        /* 🗄 서랍 열고 닫기 (도련 11-04 · 현실처럼) : 서랍 칸(상품 '소품.slots')대로 그림에서 앞판을 잘라 앞으로 당겨요 (조금 아래로 · 조금 크게)
           원래 자리 = 서랍 속 (상품 '서랍속' 그림 · 없으면 그림자) · 다 열리면 넣어 둔 창을 열고 · 조금 뒤 닫혀요 · 손잡이 · 태슬도 앞판과 같이 */
        /* 🗄 서랍 열고 닫기 2 (도련 11-05 · 고개를 숙여 서랍을 여닫는 눈길) : 톡 = 열려요 · 다시 톡 = 닫혀요
           열면 → 그 서랍에 든 창이 화면 위에서 아래로 내려와 화면 맨 위에 붙어요 (서랍은 열린 채) · 닫으면 → 창이 위로 올라가며 사라지고 서랍도 같이 닫혀요
           창을 다른 데서 닫으면(✕ · 메뉴) 서랍도 닫혀요 · 든 게 없는 서랍(창 없음) = 예전처럼 쏙 열렸다 닫혀요 */
        const DKD = { cur: null };
        const dkdBoxes = () => {                                                // 지금 떠 있는 창 [창 상자, 바깥(모달 · 방)]
            const L = [];
            document.querySelectorAll('.modal').forEach(m => { if (m.style.display === 'flex' || m.style.display === 'block') { const b = m.querySelector(':scope > .modal-content'); if (b) L.push([b, m]); } });
            document.querySelectorAll('.dkw-room:not([hidden])').forEach(r => { const b = r.firstElementChild; if (b) L.push([b, r]); });
            return L;
        };
        const dkdOn = h => h && (h.classList.contains('modal') ? (h.style.display === 'flex' || h.style.display === 'block') : !h.hidden);
        /* 🗄 서랍 여는 모양 하나로 (도련 12-05 '앞으로 빼는 것 · 옆으로 여는 것 · 왼쪽 · 오른쪽') : 상품 '소품.open' = 칸마다 'pull' · 'left' · 'right' (쉼표로 · 하나만 쓰면 모든 칸 · 없으면 pull)
             pull = 앞판이 앞으로 (조금 아래로 · 조금 크게) · left = 🚪 왼쪽 경첩 문 · right = 🚪 오른쪽 경첩 문 · 새 모양 = 여기 한 줄
             f = 열린 만큼 0 ~ 1 · drag = 끄는 쪽 [x, y] (그 쪽으로 끌면 열려요) · len = 다 열릴 때까지 끄는 길이 (칸 크기 배) */
        const DKD_WAY = {
            pull: { cls: '', tf: f => `translateY(${16 * f}%) scale(${1 + .06 * f})`, drag: [0, 1], len: .55 },
            left: { cls: ' door left', tf: f => `perspective(700px) rotateY(${-68 * f}deg)`, drag: [-1, 0], len: .62 },
            right: { cls: ' door right', tf: f => `perspective(700px) rotateY(${68 * f}deg)`, drag: [1, 0], len: .62 }
        };
        const dkdWay = (el, r) => {                                              // 이 칸이 여는 모양
            const o = DK.items.find(x => x.u === el.dataset.u), c = o && dkCat(o.id), S = (c && c.slots) || [];
            const L = String((c && c.open) || '').split(',').map(t => t.trim()), i = S.findIndex(q => q.join(',') === r.join(','));
            const w = L.length > 1 ? L[i] : L[0]; return DKD_WAY[w] ? w : 'pull';
        };
        function dkdMake(el, r) {                                               // 앞판 · 서랍 속 만들기 (아직 닫힌 모습) → D
            const img = el.querySelector(':scope > img'), o = DK.items.find(x => x.u === el.dataset.u), c = o && dkCat(o.id); if (!img) return null;
            const W = r[2] - r[0], H = r[3] - r[1], box = `left:${r[0]}%;top:${r[1]}%;width:${W}%;height:${H}%`, way = dkdWay(el, r), wy = DKD_WAY[way];
            const hole = document.createElement('i'); hole.className = 'dkd-hole' + wy.cls; hole.style.cssText = box + (c && c.inside ? `;background-image:url("${c.inside}")` : '');
            const fr = document.createElement('i'); fr.className = 'dkd-front' + wy.cls; fr.style.cssText = box;
            fr.innerHTML = `<img src="${htmlEsc(img.src)}" alt="" draggable="false" style="left:${-r[0] / W * 100}%;top:${-r[1] / H * 100}%;width:${100 / W * 100}%;height:${100 / H * 100}%">`;
            img.after(hole, fr);
            const tags = [...el.querySelectorAll(':scope > .dkn-tag')].filter(g => { const x = parseFloat(g.style.left), y = parseFloat(g.style.top); return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; });   // 🏷 그 칸 이름표도 앞판과 같이
            const ew = el.offsetWidth / 100, eh = el.offsetHeight / 100;
            tags.forEach(g => { const x = parseFloat(g.style.left), y = parseFloat(g.style.top); g.dataset.dx = way === 'pull' ? ((x - (r[0] + W / 2)) * .06) * ew : (x - (way === 'left' ? r[0] : r[2])) * -.62 * ew; g.dataset.dy = way === 'pull' ? ((y - r[1]) * .06 + H * .16) * eh : 0; });
            return { key: el.dataset.u + '|' + r.join(','), el, r, way, hole, fr, tags, win: null, t: 0, f: 0, px: [W * ew, H * eh] };
        }
        function dkdSet(D, f, slide) {                                          // 열린 만큼 (slide = 부드럽게 · 끄는 동안은 손가락 그대로)
            D.f = Math.max(0, Math.min(1, f)); const wy = DKD_WAY[D.way];
            [D.fr].concat(D.tags).forEach(x => { x.style.transition = slide ? '' : 'none'; });
            D.fr.style.transform = wy.tf(D.f); D.fr.classList.toggle('open', D.f > .02);
            D.tags.forEach(g => { if (!slide) g.style.transition = 'none'; else g.style.transition = 'transform .26s cubic-bezier(.2, .7, .3, 1.15)'; g.style.transform = D.way === 'pull' ? `translate(${g.dataset.dx * D.f}px, ${g.dataset.dy * D.f}px) scale(${1 + .06 * D.f})` : `translateX(${g.dataset.dx * D.f}px) scaleX(${1 - .62 * D.f})`; });
        }
        function dkDrawerPull(el, r, run, D0) {                                 // 톡 = 열기 · 다시 톡 = 닫기 · D0 = 끌어서 이미 연 서랍 (✋ dkdDrag)
            const key = el.dataset.u + '|' + r.join(',');
            if (!D0 && DKD.cur && DKD.cur.key === key) { dkDrawerShut(true); return; }   // 다시 톡 = 닫기
            if (DKD.cur && DKD.cur !== D0) { const w = DKD.cur.win; dkDrawerShut(false); if (w) dkdHide(w[1]); }   // 다른 서랍 = 열린 서랍(앞판은 닫히고 · 창은 바로 치워요) → 이 서랍 창이 위에서 내려와요
            dkdUnhide();
            if (!D0 && (calmMotion() || el.querySelector(':scope > .dkd-front:not(.bye)'))) { if (run) run(); return; }   // .bye = 닫히는 중인 앞판 (다른 서랍으로 바로 넘어가요)
            const D = D0 || dkdMake(el, r); if (!D) { if (run) run(); return; }
            if (!D0 && window.sndDrawer) sndDrawer(true);
            if (D0) dkdSet(D, 1, true); else requestAnimationFrame(() => requestAnimationFrame(() => dkdSet(D, 1, true)));
            if (!run) { setTimeout(() => dkdFront(D), 760); return; }            // 든 게 없는 서랍 = 쏙 열렸다 닫혀요
            DKD.cur = D;
            dkdBoxes().forEach(([b, h]) => { if (h.id === 'basketKindModal' || h.id === 'dkwTray') dkdHide(h); });   // 서랍 밖에서 떠 있던 서랍 창(가운데)은 먼저 치워요 → 이 서랍에서 다시 내려와요 (도련 11-05)
            const now = dkdBoxes(), before = new Set(now.map(x => x[0])), t0 = performance.now();
            setTimeout(() => {
                if (DKD.cur !== D) return;
                now.forEach(x => x[1].classList.add('dk-keep')); document.documentElement.classList.add('dk-dropping');   // 새로 뜰 창은 자리 잡을 때까지 안 보여요 (가운데에 잠깐 떴다 사라지지 않게 · 도련 11-05)
                run();
                const look = () => {                                            // 새로 뜬 창을 찾아 위에서 내려오게
                    if (DKD.cur !== D) return;
                    const w = dkdBoxes().find(x => !before.has(x[0]));
                    if (w) { dkdUnhide(); dkdDrop(D, w); return; }
                    if (performance.now() - t0 < 1800) requestAnimationFrame(look); else { dkdUnhide(); dkDrawerShut(false); }   // 창이 안 떴으면 서랍만 닫아요
                };
                look();
            }, D0 ? 120 : 240);
        }
        /* ✋ 서랍 끌어서 열고 닫기 (도련 12-05) : 평소 책상에서 서랍 칸을 누른 채 여는 쪽으로 끌면 손가락 따라 열려요 (pull = 아래로 · left 문 = 왼쪽으로 · right 문 = 오른쪽으로)
             반 넘게 끌고 놓으면 = 톡처럼 열려요 (든 창이 내려와요) · 덜 끌면 닫혀요 · 열린 서랍을 반대로 끌면 닫혀요 · 끌지 않고 놓으면 = 톡 그대로 (deskWire)
             → dkdDrag(el, x, y) = 끌 수 있는 서랍이면 { move(x, y), up(x, y) → 끌었으면 true } · 아니면 null */
        function dkdDrag(el, x0, y0) {
            if (DK.edit || calmMotion()) return null;
            const u = el.dataset.u, o = DK.items.find(q => q.u === u), S = o && dkSlots(o.id); if (!S) return null;
            const p = dkzPct(el, x0, y0), c = { el, u, o, S, desk: UI.desk(), edit: false, hold: dkHoldOk(o.id), z: dkzHit(dkHomes()[u] || [], p), si: S.findIndex(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) };
            if (c.si < 0 || !DK_TAP.find(t => t[1](c)) || DK_TAP.find(t => t[1](c))[0].indexOf('🗄') !== 0) return null;   // 톡이 서랍 여닫기인 칸만
            const r = S[c.si], key = u + '|' + r.join(','), mine = DKD.cur && DKD.cur.key === key ? DKD.cur : null;
            let D = mine, on = false;
            const f0 = () => mine ? 1 : 0, fOf = (x, y) => { const wy = DKD_WAY[D.way], k = DK.s || 1, dx = (x - x0) / k * wy.drag[0], dy = (y - y0) / k * wy.drag[1]; return f0() + (dx + dy) / Math.max(48, (wy.drag[0] ? D.px[0] : D.px[1]) * wy.len); };   // 작은 서랍도 48px 은 끌어야 다 열려요
            return {
                move(x, y) {
                    if (!on) { if (Math.hypot(x - x0, y - y0) < 8) return; if (!D) { if (el.querySelector(':scope > .dkd-front')) return; D = dkdMake(el, r); if (!D) return; if (window.sndDrawer) sndDrawer(true); } on = true; }
                    dkdSet(D, fOf(x, y), false);
                },
                up(x, y) {
                    if (!on) return false;
                    const f = fOf(x, y), run = dkZoneRun(c) || (c.desk && c.hold.length ? () => dkEmptyOpen(u, c.si) : null);
                    if (mine) { if (f < .6) dkDrawerShut(true); else dkdSet(D, 1, true); return true; }   // 열린 서랍 = 반대로 끌었으면 닫혀요
                    if (f >= .4) dkDrawerPull(el, r, run, D); else { dkdSet(D, 0, true); dkdFront(D); }
                    return true;
                }
            };
        }
        const dkdAway = () => document.body.classList.contains('fc-lock') || (window.stkAway && stkAway()) || !!document.querySelector('#pelRoom.show, #pcbRoom.show, #pmRoom.show, #tkRoom.show, #spkRoom.show');   // 🏷️ 떼는 화면 · 봉투 · 모조지 · 떡메 (서랍 창이 잠깐 비켜요 · js/stickermaker.js stkLeave)
        function dkdHide(h) { if (h.classList.contains('modal')) { if (h.style.display === 'flex') closeModal(h.id); } else { h.classList.remove('show'); h.hidden = true; if (!document.querySelector('.dkw-room:not([hidden])')) document.documentElement.classList.remove('dkw-on'); } }   // 창 바로 치우기 (연출 없이)
        function dkdUnhide() { document.documentElement.classList.remove('dk-dropping'); document.querySelectorAll('.dk-keep').forEach(h => h.classList.remove('dk-keep')); }
        function dkdDrop(D, [box, host]) {
            D.win = [box, host];
            box.getAnimations().forEach(a => a.cancel());                      // 다가오는 창 연출 대신
            box.style.left = box.style.top = '';                               // 옮겨 둔 창도 화면 맨 위 가운데로
            host.classList.add('dk-drop');
            box.animate([{ translate: '0 calc(-100% - 24px)' }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.2, .85, .3, 1.04)' });
            D.t = setInterval(() => { if (DKD.cur === D && !dkdOn(host) && !dkdAway()) dkDrawerShut(false); }, 250);   // 창을 다른 데서 닫으면 서랍도 (스티커를 떼러 잠깐 비킨 동안은 그대로 · 닫으면 다시 맨 위로)
        }
        function dkdFront(D) {
            dkdSet(D, 0, true); D.fr.classList.add('bye'); if (window.sndDrawer) sndDrawer(false);
            setTimeout(() => { D.hole.remove(); D.fr.remove(); D.tags.forEach(g => { g.style.transition = g.style.transform = ''; delete g.dataset.dx; delete g.dataset.dy; }); }, 300);
        }
        function dkDrawerShut(anim) {                                           // anim = 창이 위로 올라가며 사라져요 (서랍 톡 · 다른 서랍)
            const D = DKD.cur; if (!D) return; DKD.cur = null; clearInterval(D.t); dkdUnhide();
            dkdFront(D);
            const w = D.win; if (!w) return;
            const [box, host] = w, done = () => { host.classList.remove('dk-drop'); box.getAnimations().forEach(a => a.cancel()); };
            if (!anim || !dkdOn(host)) { done(); return; }
            box.animate([{ translate: '0 0' }, { translate: '0 calc(-100% - 24px)' }], { duration: 300, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).onfinish = () => {
                if (host.classList.contains('modal')) closeModal(host.id); else if (host.id === 'dbkTray' && window.dbkClose) dbkClose(); else if (window.dkwClose) dkwClose();
                setTimeout(done, 200);
            };
        }
        window.dkDrawerShut = dkDrawerShut;
        /* 🗄 서랍에서 내려온 스티커 · 마테 서랍 창 = 창 밖 빈 책상 · 벽 톡 = 창이 올라가며 서랍도 닫혀요 (도련 11-13 · ✏️ 문구함처럼)
           그 창은 뒤가 눌려야 해서(꺼낸 스티커 끌기) 창 밖이 책상으로 그대로 와요 → 소품이 없는 빈 곳만 · 소품 톡은 그 소품 기능 그대로 */
        document.addEventListener('click', e => {
            const D = DKD.cur; if (!D || !D.win || DK.edit || !D.win[1].classList.contains('modal')) return;
            const t = e.target; if (!t || !t.closest || !t.closest('#deskStage') || t.closest('.desk-item')) return;
            if ([...document.querySelectorAll('#deskStage .desk-item')].some(el => dkSolidAt(el, e.clientX, e.clientY))) return;   // 그림 모양대로 소품 위 = 그 소품
            dkDrawerShut(true);
        });
        window.dkDrawerU = () => DKD.cur ? String(DKD.cur.key).split('|')[0] : '';   // 지금 열린 서랍의 서랍장 (js/deskmove.js 넣기 · 도련 11-12)
        window.dkDrawerOwns = h => !!DKD.cur && !!DKD.cur.win && DKD.cur.win[1] === h;   // 이 창이 열린 서랍에서 나온 창이에요 (🗄️ 문구함 ✕ = 서랍 닫듯이 · js/deskgd.js dkwClose)
        function dkHomeOpen(k) { if (k === 'desk') { deskBoxOpen(); return; } if (window.shGoSee) setTimeout(() => shGoSee(k, 0), 0); }
        /* 🛍️ 봉투 속 = 아직 꺼내지 않았어요 (도련 11-02 · 현실처럼) : 💻 📲 책상에서는 봉투에서 꺼낼 때까지 바구니 · 스티커 정리 · 오늘 쓸 스티커 · 스티커첩 어디에도 없어요 (js/basket.js)
           s = 스티커 종이 id (카드 it.s · 살 때 적어 둬요) · b = 📒 🤍 스티커첩 id (카드 it.b) · 📱 폰은 그대로 다 보여요 (나중에 폰 정리할 때 · 도련) */
        /* 모든 상품 (도련 11-02) : g = ✏️ 문구 · 필기구 (문구함 · 펜꽂이 · js/skins.js cabOwn · js/pencase.js pkOwnIds) · u = 🪑 소품 · 🧱 🪵 (📦 소품함) · d = 📔 다이어리 (보관소 · js/dyyear.js dyyCells) */
        function deskBagHold() {
            if (UI.menu()) return null;
            const s = new Set(), b = new Set(), g = new Set(), u = new Set(), d = new Set();
            dkBags().forEach(bg => bg.it.forEach(it => {
                (Array.isArray(it.s) ? it.s : []).forEach(id => s.add(id));
                if (it.al && it.b) b.add(it.b);                                   // 📒 🤍 스티커첩
                if (it.k === 'tool' && it.b) d.add(it.b);                          // 📔 다이어리 · 📕 페이지노트 (보관소 · 노트 창에도 없어요)
                if (it.k === 'tool' && it.m) d.add(it.m);                          // 🧩 바인더 표지 · 내지 (조립 바구니에도 없어요 · 도련 11-11)
                if (it.k === 'gd' && it.gid) g.add(it.gid);                        // ✏️ 문구 · 필기구 (디자인 id)
                if (it.u) u.add(it.u);                                             // 🪑 소품 · 🧱 🪵 벽지 · 책상 (그 하나)
            }));
            if (window.dktHeld) dktHeld().forEach(id => s.add(id));             // 🎀 마테 정리함에 꽂힌 테이프도 바구니 · 서랍엔 없어요 (js/desktape.js)
            return { s, b, g, u, d };
        }
        window.deskBagAdd = deskBagAdd; window.deskBagOpen = deskBagOpen; window.deskBagHold = deskBagHold;
        function deskItemHtml(it, p) {
            const st = `left:${p.x}px;top:${p.y}px;width:${it.w}px;height:${it.h}px`, cls = 'desk-item' + (it.wall ? ' wall' : '') + (it.flat ? ' flat' : '') + (p.fl && dkFlipOk(it) ? ' dk-fl' : '');   // ↔ 좌우 바꾼 소품 (그림만 · 바늘은 그대로)
            let over = '';
            if (it.clock && (it.can || []).includes('clock')) {                     // 🕰 바늘 (소품 종류 기능 clock · DK_CAN_OF) (지금 시각 · deskTick)
                const c = it.clock, d = c.r * 2, hh = d * it.w / it.h;
                over = `<svg class="dk-hands" viewBox="-50 -50 100 100" aria-hidden="true" style="left:${c.cx}%;top:${c.cy}%;width:${d}%;height:${hh}%"><line class="hr" x1="0" y1="6" x2="0" y2="-24"/><line class="mn" x1="0" y1="8" x2="0" y2="-38"/><line class="sc" x1="0" y1="10" x2="0" y2="-41"/><circle r="4.5"/></svg>`;
            }
            if (it.lcd) { const [l, t, r, b] = it.lcd; over = `<span class="dk-lcd" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%"><b></b></span>`; }
            if ((it.can || []).includes('pad')) { const [l, t, r, b] = Array.isArray(it.scr) && it.scr.length === 4 ? it.scr : [3.8, 4.7, 96.3, 75.7]; over += `<span class="dk-pad" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%"><b></b><span>${['leaf', 'tk', 'tape', 'seal', 'piece', 'paper'].map(k => `<i>${window.tbIcon ? tbIcon(k) : ''}</i>`).join('')}</span></span>`; }   // 📱 태블릿 홈 화면 (작게 · 시계 · 앱 · js/tablet.js)
            return `<div class="${cls}" data-id="${it.id}" data-u="${p.u || it.id}" role="img" aria-label="${it.name}" style="${st}"><img src="${(p.u && DK.art[p.u]) || it.src}" alt="" draggable="false" crossorigin="anonymous">${over}</div>`;
        }
        /* 🕰 ⏰ 시계는 지금 시각 (1초마다 · 책상이 보일 때만) */
        function deskTick() {
            if (UI.menu()) return;
            const n = new Date(), h = n.getHours(), m = n.getMinutes(), sec = n.getSeconds();
            document.querySelectorAll('#deskStage .dk-hands, .ds-try-st .dk-hands').forEach(sv => {
                sv.querySelector('.hr').setAttribute('transform', `rotate(${(h % 12) * 30 + m * .5})`);
                sv.querySelector('.mn').setAttribute('transform', `rotate(${m * 6 + sec * .1})`);
                sv.querySelector('.sc').setAttribute('transform', `rotate(${sec * 6})`);
            });
            document.querySelectorAll('#deskStage .dk-pad > b, .ds-try-st .dk-pad > b').forEach(b => { b.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); });   // 📱 태블릿 시계
            document.querySelectorAll('#deskStage .dk-lcd b, .ds-try-st .dk-lcd b').forEach(b => { b.innerHTML = `${h % 12 || 12}<i${sec % 2 ? ' class="off"' : ''}>:</i>${String(m).padStart(2, '0')}<small>${h < 12 ? 'AM' : 'PM'}</small>`; });   // 12시간 (21시 → 9 PM · 도련 10-26)
        }
        setInterval(deskTick, 1000);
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
        /* 📏 책상 위 권 = 종이 규격 × 20% (도련 11-16 · 식 = js/maker.js MK.deskVol · 🛠 상품공방 책상 테스트와 같은 식) */
        const dkvMm = b => { const d = b && b.t === 'dy' ? (window.dyyDesign && dyyDesign(b)) : b; if (Array.isArray(d && d.mm)) return d.mm; return MK.mmOf(d && d.mm) || [105, 148]; };   // 📏 다이어리 · 📒 🤍 스티커첩 = 그 상품 규격 (js/basket.js abDeskList mm)
        const dkvF = () => MK.MMPX * MK.DESK_K;                                  // 책상 1mm = 몇 px
        const dkvLk = MK.deskLk;                                                  // 🛏 눕힌 그림 줄인 비율
        const dkvSz = (b, p) => MK.deskVol(dkvMm(b), p);                          // 그 권 · 그 모습의 크기 (책상 px)
        const dkvCol = c => { const k = DY_COL[c]; return k ? ['', k.border, k.accent] : ['', '#ffb6c1', '#ff6b81']; };   // 🧁 그 권 디자인의 색 (js/app.js · 디자인 속성이 없으면 분홍으로 보여만 줘요)
        const dkyCur = () => { if (typeof dkType === 'function' && dkType()) { const n = typeof dyNow === 'function' ? dyNow() : null; return n && n.my ? n.id : ''; } return (window.dyyBookId ? dyyBookId() : '') || ''; };   // 📓 🗂️ 페이지 다이어리를 펼쳐 둔 때 = 그 권 (도련 11-06)
        const dkyMap = () => { const v = typeof prefGet === 'function' ? prefGet(DKY_KEY, DKY_LOCAL) : null; return v && typeof v === 'object' && !('x' in v) ? v : {}; };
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
            prefSet(DKY_KEY, DKY_LOCAL, M);
            if (bag.length) deskBagAdd(bag);
            dkDeskBooks(true);
        }
        window.deskVolInit = deskVolInit;
        function dkBagHold(id) { const M = dkyMap(); M._bag = dkBagged().filter(x => x !== id).concat([id]); if (typeof prefSet === 'function') prefSet(DKY_KEY, DKY_LOCAL, M); }
        window.dkBagHold = dkBagHold;
        const dkvEvery = () => { const bg = dkBagged(); return dkvBooks().map(b => Object.assign({ t: 'dy' }, b)).concat(dkvPages(), (DK.albs || []).map(a => Object.assign({}, a))).filter(x => !bg.includes(x.id)); };   // 봉투 밖 모든 권 (🗄️ 서랍 속 포함)
        const dkvAll = () => { const c = dkyCur(), M = dkyMap(); return dkvEvery().filter(x => x.id === c || dkyOk(M[x.id])); };   // 책상 위 = 배치.json 에 책상 자리가 있는 권만 (도련 11-20 · 저장 정리 : 권이 아주 많아도 · 나머지 = 📔 보관소 · 🗄️ 서랍 · 펼쳐 쓰는 권은 늘 책상에)
        const dkvOf = id => dkvEvery().find(x => x.id === id);   // 그 권 (책상 위가 아니어도 · 보관소 · 서랍에서 펼칠 때도 · 1352)
        function dkyPosOf(id) {                                                   // 그 권 자리 (없으면 줄지어 꽂힌 자리)
            const M = dkyMap(); if (dkyOk(M[id])) return M[id];
            const L = dkvAll().filter(b => !dkyOk(M[b.id])), k = Math.max(0, L.findIndex(b => b.id === id));
            return dkyRow(k);
        }
        const dkyRow = k => !k ? { x: DESK_W / 2, y: 976, p: 'lay' }                // 🛏 처음 = 첫 권은 책상 가운데 앞에 눕혀요 (도련 11-03 · 떠 있던 다이어리를 내려놓으면 여기)
            : { x: 1373 - (Math.round(105 * dkvF()) + 10) * (k - 1), y: 870, p: 'front' };   // 다른 권 = 앞을 보고 나란히 (도련 10-31)
        const dkvName = b => b.t === 'pg' ? String(b.g || '') : b.t === 'bd' || b.t === 'rl' ? `${b.lb || DKH_NAMES[b.k] || ''} ${b.t === 'bd' ? '바인더' : '이형지북'}` : (window.dyyTitle ? dyyTitle(b) : b.id);
        const dkvIc = b => b.t === 'bd' ? '📒' : b.t === 'rl' ? '🤍' : b.t === 'pg' ? (b.k === '노트' ? '📓' : '🗂️') : '📔';
        const dkvPos = id => (DK.volEdit && DK.volEdit[id]) || dkyPosOf(id);
        /* 📔 권 그림 하나 (책상 위 · 🗄️ 서랍 속 같은 틀 · js/deskbook.js) : v = { x, y, p, lb } */
        function dkvMake(b, v, isCur) {
            const [w, h] = dkvSz(b, v.p), C = b.col ? ['', b.col[0], b.col[1]] : dkvCol(b.c);
            const el = document.createElement('div'); el.className = 'dk-vol p-' + v.p + (window.abUpHas && abUpHas(b.id) ? ' up' : '') + (b.t === 'pg' ? (b.k === '노트' ? ' note pg' : ' pg') : b.t !== 'dy' ? ' alb ' + b.t : '') + (b.t === 'dy' && window.dyyIsNote && dyyIsNote(b) ? ' note' : '') + (isCur ? ' cur' : ''); el.dataset.b = b.id; el.setAttribute('role', 'button'); el.title = `${dkvIc(b)} ${dkvName(b)}`;
            Object.assign(el.style, { left: Math.round((v.x || 0) - w / 2) + 'px', top: Math.round((v.y || 0) - h) + 'px', width: w + 'px', height: h + 'px' }); el.style.setProperty('--sy', dkvMm(b)[1] / 148); el.style.setProperty('--lk', dkvLk());   // 📏 실제 비율 · 🛏 눕힌 그림 줄인 비율
            el.style.setProperty('--dy-c', C[1]); el.style.setProperty('--primary-accent', C[2]);
            { const pid = b.t === 'dy' ? b.c : b.t === 'pg' ? b.pid : ''; if (pid && window.dyFaceCss) el.style.setProperty('--dyv-img', dyFaceCss(pid, 'px')); else if (b.face) el.style.setProperty('--dyv-img', b.face); }   // 📒 🤍 스티커바인더 · 이형지북 = abDeskList face   // 📁 그 상품의 표지.svg (도련 11-18)
            const lb = b.t === 'dy' ? b.y : b.t === 'pg' ? (b.k === '노트' ? '📓' : '🗂️') + (v.p === 'side' ? '' : ' ' + htmlEsc(String(b.g || '').slice(0, 6))) : (b.t === 'bd' ? '📒' : '🤍') + (v.p === 'side' ? '' : ' ' + htmlEsc(String(b.lb || DKH_NAMES[b.k] || '').slice(0, 6)));   // 📒 🤍 = 아이콘 + 종류(이름표)
            el.innerHTML = v.p === 'lay' ? `<i class="dv-pg"></i><i class="dv-cv"><b>${lb}</b></i>` : `<i class="dv-cv"><b>${lb}</b></i>`;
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
            const mv = e => {
                if (e.pointerId !== ev.pointerId) return;
                if (!DK.edit) {                                                   // ✋ 평소 = 끌어서 🗄️ 서랍장에 넣기 (도련 11-20 · 문구처럼 · js/deskbook.js) · 자리 옮기기는 🛠 꾸미기에서만
                    if (carried || !dkFar(x0, y0, e) || !window.dkCarry || !window.dbkDrop || document.documentElement.classList.contains('desk-show')) return;
                    carried = true; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
                    dkCarry(el, e, (x, y) => dbkDrop(id, x, y)); return;
                }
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
                + [['side', '📚 꽂기'], ['front', '📔 세우기'], ['lay', '🛏 눕히기']].map(([k, n]) => `<button type="button" class="${p === k ? 'on' : ''}" onclick="dkvPose('${id}','${k}')">${n}</button>`).join('')
                + `<button type="button" class="dky-lbb" onclick="dkvLbPanel('${id}')">🏷 이름표</button><button type="button" onclick="dkvLayer('${id}',1)">⬆ 앞으로</button><button type="button" onclick="dkvLayer('${id}',-1)">⬇ 뒤로</button>`;   // 펼쳐 둔 권 메뉴와 같게 (도련 10-30)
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
        /* 평소 다이어리 권 톡 = 그 권 펼치기 (펼쳐 둔 권은 먼저 저장 · js/dyyear.js dyySelect) */
        function dkVolOpen(id) {
            const a = dkvOf(id);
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
            if (ch) prefSet(DKY_KEY, DKY_LOCAL, M);
        }
        function dkDeskBooks(alb) {
            if (!document.getElementById('deskStage')) return;
            { const c = dkyCur(), M = dkyMap(); if (c && !DK.edit && !(M[c] && (dkyOk(M[c]) || M[c].in)) && !dkBagged().includes(c) && dkvEvery().some(b => b.id === c)) { M[c] = Object.assign({}, dkyPosOf(c), M[c] && M[c].lb ? { lb: M[c].lb } : {}); prefSet(DKY_KEY, DKY_LOCAL, M); } }   // 📔 펼쳐 쓰는 권이 책상 자리가 없으면 = 지금 자리를 적어 둬요 (다른 권을 펼쳐도 책상에 남게)
            if (!DK.albReal) DK.albs = dkAlbCopies();                             // 📒 🤍 스티커첩 = 진짜 목록을 읽기 전엔 늘 배치 사본으로 (배치를 읽은 뒤 · 서랍장 파일을 읽은 뒤에도 맞게) (켤 때 스티커 폴더 8파일 안 읽어요 · 도련 11-20 저장 정리 3단계)
            if (!alb && !DK.albReal) { const M = dkyMap(); if (Object.keys(M).some(id => /^(sbd|rlb)-/.test(id) && M[id] && typeof M[id] === 'object' && (dkyOk(M[id]) || M[id].in) && !M[id].a)) alb = true; }   // 사본이 없는 책 (방금 놓았거나 · 예전 자리) = 진짜 목록을 한 번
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
            if (typeof prefSet === 'function') prefSet(DKY_KEY, DKY_LOCAL, M);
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
            M[id] = Object.assign({}, o && typeof o === 'object' ? o : {}, dkyFree()); prefSet(DKY_KEY, DKY_LOCAL, M);
            dkDeskBooks();
        }
        window.dkvNew = dkvNew;
        function dkvHome(id) {                                                    // 📚 다이어리 줄의 빈자리에 (자리를 적어요 · 1356)
            const M = dkyMap(); M[id] = Object.assign(M[id] && typeof M[id] === 'object' && M[id].lb ? { lb: M[id].lb } : {}, dkyFree());
            if (Array.isArray(M._bag)) { M._bag = M._bag.filter(x => x !== id); if (!M._bag.length) delete M._bag; }
            if (typeof prefSet === 'function') prefSet(DKY_KEY, DKY_LOCAL, M);
            dkDeskBooks(); dkvFront(id);
        }
        /* 📔 봉투에서 꺼내 놓은 권은 겹친 소품보다 앞에 (도련 10-31 : 소품 뒤에 숨었어요) · ⬆ 앞으로(dkvLayer)와 같은 방법 = 겹친 것만 세어 맨 앞 */
        function dkvFront(id) {
            const put = lz => { const M = dkyMap(); M[id] = Object.assign({}, dkyPosOf(id)); if (lz) M[id].lz = lz; else delete M[id].lz; if (typeof prefSet === 'function') prefSet(DKY_KEY, DKY_LOCAL, M); dkLayers(); };
            put(99);
            const el = document.querySelector(`#deskStage .dk-vol[data-b="${id}"]`);
            put((DK.lzDone && el && DK.lzDone.get(el)) || 0);
        }
        window.dkVolsPaint = dkVolsPaint; window.dkDeskBooks = dkDeskBooks; window.dkvPose = dkvPose;

        const dkyApply = () => dkLayers();                                       // 📔 권 자리가 바뀌면 레이어만 (권 그림 = dkVolsPaint)
        /* 🪂 떠오르기 · 내려앉기 공통 (📔 다이어리 · 📒 🤍 스티커첩 같이 · 도련 11-22 '다이어리와 같게') = 책상 위 그 권 그림(vo)에서 · 그 그림으로
             w = 떠오르는 것 (통째로 움직여요) · vis = 그 안에서 책상 권과 맞출 책 그림 · p = 책상 위 놓인 모양 (side · front · lay) */
        function dkBookFlyTf(w, vo, vis, p) {
            const f = vo && vo.querySelector('.dv-cv'); if (!f || !vis) return 'none';
            const rw = w.getBoundingClientRect(), rv = vis.getBoundingClientRect();
            const ox = rv.left + rv.width / 2 - rw.left, oy = rv.bottom - rw.top;
            w.style.transformOrigin = `${ox}px ${oy}px`;
            const s = DK.s || 1;
            if (p !== 'lay') {                                                    // 📚 📔 세운 권 : 그 표지 높이에 맞게 · 📚 꽂기는 옆으로 돌아 책등만
                const T = f.getBoundingClientRect(), k = T.height / rv.height;
                return `translate(${T.left + T.width / 2 - rw.left - ox}px, ${T.bottom - rw.top - oy}px) scale(${k})` + (p === 'side' ? ' perspective(1400px) rotateY(-84deg)' : '');
            }
            const R = vo.getBoundingClientRect(), k = vo.offsetWidth / rv.width, bx = R.left + R.width / 2, lk = dkvLk(), by = R.bottom - 13 * lk * s;   // 🛏 눕힌 표지 = 같은 각도 (css .dk-vol.p-lay .dv-cv · --lk)
            return `translate(${bx - rw.left - ox}px, ${by - rw.top - oy}px) scale(${s}) perspective(${900 * lk}px) rotateX(${DK_TILT}deg) scale(${k})`;
        }
        function dkBookFly(w, vo, vis, p, down) {                                     // → 애니메이션 (떠오르기 640 · 내려앉기 = 그대로 거꾸로 · 도련 11-13) · p 없으면 = 그 권 그림 모양 그대로
            const tf = dkBookFlyTf(w, vo, vis, p || (vo && vo.classList.contains('p-lay') ? 'lay' : vo && vo.classList.contains('p-side') ? 'side' : 'front'));
            return w.animate(down ? [{ transform: 'none' }, { transform: tf }] : [{ transform: tf }, { transform: 'none' }], down
                ? { duration: 640, easing: 'cubic-bezier(.8, 0, .8, .2)', fill: 'forwards' } : { duration: 640, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
        window.dkBookFly = dkBookFly;
        const dkDiaryFly = (w, down) => dkBookFly(w, document.querySelector('#deskStage .dk-vol.cur'), dkVisEl(document.getElementById('diaryBook'), document.getElementById('innerPage'), document.getElementById('coverPage')), dkyGet().p, down);
        function deskOpenDiary() {
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkup', { win: [innerWidth, innerHeight], book: window.dyyBookId ? dyyBookId() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-' }); }   // 🧾 다이어리 떠오르기 (누가 불렀는지 · 1327 크기 바뀜 찾기)
            if (deskAnim || !w || H.classList.contains('desk-show')) return;
            deskAnim = true; deskSelect(null);
            if (window.dsUnderPaint) dsUnderPaint();                              // 📖 다이어리 바탕 = 🪵 책상판 무늬 / 🌈 배경지 (도련 11-12 · js/deskskin.js)
            H.classList.add('desk-show');                                         // 📖 접힌 채 떠 있는 동안은 책상이 보여요 · 표지를 펼치면 바탕 (dkBgSync) · 로그인 뒤 처음은 늘 접힌 채 (isCoverOpen = false) · 그 뒤로는 내려놓은 모양 그대로
            if (typeof refreshLayout === 'function') refreshLayout();             // 📐 떠오르기 전에 크기 · 펼침면을 지금 화면(하단 메뉴 포함)에 맞춰요 (숨어 있는 동안 맞춘 크기로 크게 떴다가 줄던 것 · 도련 10-28)
            H.classList.add('dk-landing'); requestAnimationFrame(() => requestAnimationFrame(() => H.classList.remove('dk-landing')));   // 화면 도구(안내 쪽지 · 핀셋)는 떠오르며 스르르
            const a = dkDiaryFly(w, false);                                       // 책상 위 그 권 그림(.dk-vol.cur)에서 떠올라요 (그 그림은 desk-show 동안 숨어요)
            a.onfinish = a.oncancel = () => { w.style.transformOrigin = '';
                deskAnim = false; dkBgSync();
                if (DK.coverOnce && !isCoverOpen && typeof openCoverAnimated === 'function') openCoverAnimated();   // 📖 표지를 한 번 열어 본 뒤로는 = 떠오르며 펼쳐져요 (도련 11-12 · 로그인 뒤 처음 한 번만 직접 열어요)
            };
        }
        function deskCloseDiary() {
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) diag('dkdown', { win: [innerWidth, innerHeight] });   // 🧾 다이어리 내려앉기 (누가 불렀는지 · 1327)
            if (deskAnim || !w || !H.classList.contains('desk-show')) return;
            DK.coverOnce = true;                                                  // 📖 로그인 뒤 한 번 책상에 내려놓으면 (표지를 펼쳤든 안 펼쳤든) 다음부터 톡 = 떠오르며 펼쳐져요 (도련 11-12 : 안 펼치고 밖 톡으로 내려놓으면 다음 톡에도 접힌 채였어요)
            if (window.dkwFloatAll) dkwFloatAll();                                // ✋ 페이지 위 문구 · 손에 든 필기구 = 그 자리에서 공중에 떠요 (다이어리 따로 · 상품 따로 · 도련 11-11)
            if (window.penRest) penRest();                                        // ✏️ 든 필기구는 페이지에 놓고 쓴 것은 붙여요 (도련 11-03 · 손에 든 채 접히지 않게)
            if (typeof turn !== 'undefined' && turn) return;                      // 넘기는 중에는 그대로
            if (dkOpenNow()) {                                                    // 📕 펼친 채로는 책상에 안 놓아요 (도련 10-30) : 저장 → 📖 표지가 펼쳐지던 것을 그대로 거꾸로 덮여요 (도련 11-13) → 떠오르던 것을 거꾸로 내려앉아요
                deskAnim = true;
                const done = () => { deskAnim = false; requestAnimationFrame(() => requestAnimationFrame(deskCloseDiary)); };
                if (typeof closeCoverAnimated === 'function') closeCoverAnimated(dkFoldShut, done);
                else { try { if (typeof saveData === 'function') saveData(false); } catch (e) {} dkFoldShut(); done(); }
                return;
            }
            deskAnim = true;
            H.classList.add('dk-landing');                                        // 화면 도구는 내려앉는 동안 스르르 사라져요 (책상 위 다이어리엔 없어요)
            H.classList.remove('dk-bgon');                                        // 📖 책상이 먼저 돌아오고 그 위로 내려앉아요
            const a = dkDiaryFly(w, true);                                        // 🪂 떠오르기를 그대로 거꾸로 (도련 11-13)
            a.onfinish = () => { H.classList.remove('desk-show', 'dk-landing', 'dk-bgon'); a.cancel(); w.style.transformOrigin = ''; deskAnim = false; };
        }
        /* 📖 책상 대신 바탕 (도련 11-12) : 다이어리가 떠 있고(desk-show) 표지를 펼쳤을 때만 (html.dk-bgon · css/style.css) · 로그인 뒤 접힌 채 떠 있으면 책상이 보여요
           부르는 곳 = js/page.js refreshLayout (표지 펼치기 · 덮기 · 그 밖 모두) · 떠오르기 끝 */
        function dkBgSync() { const H = document.documentElement; H.classList.toggle('dk-bgon', UI.desk() && H.classList.contains('desk-show') && !H.classList.contains('dk-landing') && !!isCoverOpen); }
        window.dkBgSync = dkBgSync;
        function dkFoldShut() {                                                   // 겉표지로 덮어요 (다시 펴면 밀어서 열기부터)
            if (!dkOpenNow()) return;
            DK.coverOnce = true;                                                  // 📖 이번 로그인에서 표지를 열었어요 (다음부터 톡 = 떠오르며 펼쳐져요)
            isCoverOpen = false; selectedElement = null;
            const ip = document.getElementById('innerPage'), cp = document.getElementById('coverPage');
            if (ip) ip.style.display = 'none'; if (cp) cp.style.display = '';
            if (typeof refreshLayout === 'function') refreshLayout();
            if (typeof updateTextPanel === 'function') updateTextPanel();
        }
        /* 📐 책상 크기 (도련 11-19 · 아이패드에서 양옆 소품이 잘렸어요) : 소품 = 화면 안에 다 들어오게 (contain · 좁은 화면은 조금 작게) · 방 그림 = 화면 꽉 (cover)
           소품 자리는 늘 1920×1080 그림 기준으로 저장 → PC 에서 넓게 놓으면 패드에선 좁혀 보이고 · 패드에서 놓으면 PC 에선 넓게 · 크기는 가로세로 같은 비율
           방 그림은 책상 뒤쪽 선(DESK_EDGE.back)을 기준으로 키워요 → 책상 위 소품은 책상 위에 · 벽 소품은 벽에 그대로
           세운 아이패드처럼 아주 좁으면 너무 작아지지 않게 DESK_MIN 까지만 줄이고 · 나머지는 deskKeepIn 이 화면 안쪽으로 당겨 보여 줘요 */
        const DESK_MIN = .62;
        function deskFit() {
            const st = document.getElementById('deskStage'); if (!st) return;
            const W = innerWidth, H = innerHeight, cv = Math.max(W / DESK_W, H / DESK_H), s = Math.max(Math.min(W / DESK_W, H / DESK_H), cv * DESK_MIN);
            const tx = (W - DESK_W * s) / 2, ty = H - DESK_H * s;
            const x0 = -tx / s, y0 = -ty / s, x1 = (W - tx) / s, y1 = (H - ty) / s, ox = DESK_W / 2, oy = DESK_EDGE.back;
            const k = Math.max(1, (ox - x0) / ox, (x1 - ox) / (DESK_W - ox), (oy - y0) / oy, (y1 - oy) / (DESK_H - oy));
            DK.s = s; DK.bs = s * k; st.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; st.style.setProperty('--dk-inv', (1 / s).toFixed(3));
            st.style.setProperty('--dk-bgk', k.toFixed(4)); st.style.setProperty('--dk-bgo', `${ox}px ${oy}px`);
            deskKeepIn(x0, y0, x1, y1);
            deskTipPlace();
            if (document.documentElement.classList.contains('dk-bgon') && window.dsUnderPaint) dsUnderPaint();   // 🪵 책상판 무늬 크기 = 방 그림 배율
        }
        /* 소품이 화면 밖으로 많이 잘리면 (아주 좁은 창 · 세운 아이패드) 보이는 곳 안쪽으로 당겨 보여 줘요 · 저장한 자리(DK.base)는 그대로 · 넓어지면 제자리 */
        function deskKeepIn(x0, y0, x1, y1) {
            if (DK.drag) return;
            const M = 12, moved = [];
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const b = DK.base[el.dataset.u]; if (!b) return;
                let x = b.x, y = b.y; const w = parseFloat(el.style.width), h = parseFloat(el.style.height);
                {                                                                  // 📐 모든 소품 (도련 11-19 · 예전엔 기능 소품만)
                    const vis = Math.max(0, Math.min(x + w, x1) - Math.max(x, x0)) * Math.max(0, Math.min(y + h, y1) - Math.max(y, y0)) / (w * h);
                    if (vis < .98) { x = Math.max(x0 + M, Math.min(x1 - M - w, x)); y = Math.max(y0 + M, Math.min(y1 - M - h, y)); moved.push(el); }
                }
                el.style.left = x + 'px'; el.style.top = y + 'px';
            });
            DK.pull = new Set(moved);                                            // 당겨 보여 준 소품은 맨 앞 (다른 소품에 가려 못 누르지 않게 · dkLayers)
            deskZAll();
        }
        /* 👆 책상 소품 손짓 셋 (도련 11-12 정리 · deskWire 가 불러요)
             dkItemTap = 평소 톡 : 소품 동작(불 · 기계 · 알람 끄기 · js/deskcustom.js dcTap) → 담는 소품 · 서랍 · 칸 (dkHomeTap) → 연결한 기능
             dkItemEditTap = 🛠 꾸미기 톡 = 고르기 (그린 칸이면 그 칸) · 🏪 적용해보기 톡 = 앱처럼 소품 동작 + 기능 창
             dkItemDrop = 🛠 · 🏪 끌어 놓기 = 집게 사진은 줄에 · 자리 저장 (같이 움직인 것 · 다이어리 권도) */
        function dkItemTap(el, x, y) {
            const v = dkDef(el).view; if (v && window.dvOpen) { dvOpen(v, el); return; }   // 🧊 크게 3D 보기 (🐠 어항 · js/deskview.js)
            if (window.dcTap && dcTap(el, x, y)) return;
            if (dkHomeTap(el, x, y)) return;
            if (el.dataset.fn) deskRun(el.dataset.fn);
        }
        function dkItemEditTap(el, x, y) {
            const z = dkzHit(dkHomes()[el.dataset.u] || [], dkzPct(el, x, y));   // 👆 그린 칸을 톡 = 그 칸 메뉴 (소품 메뉴 대신 · 도련 10-30)
            DK.zone = z ? `${el.dataset.u}|${z.k}` : null; deskSelect(el);
        }
        function dkItemDrop(el, riders) {
            if (window.dlPegDrop) dlPegDrop(el);                                  // 📷 집게 사진 = 줄 가까이 놓으면 집혀요 (js/desklights.js)
            [el].concat((riders || []).map(r => r.o)).forEach(o => {
                if (o.classList.contains('dk-vol')) { dkvSet(o.dataset.b, dkvFromEl(o)); return; }   // 📔 같이 옮긴 다이어리 권
                const v = { x: Math.round(parseFloat(o.style.left)), y: Math.round(parseFloat(o.style.top)) }, it = DK.items.find(i => i.u === o.dataset.u);
                DK.base[o.dataset.u] = v; if (it) { it.x = v.x; it.y = v.y; }
            });
            dkSave();
        }
        function deskWire(el) {
            let p = null;
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
                if (!DK.edit) { p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, tap: true, dd: dkdDrag(el, ev.clientX, ev.clientY) }; if (p.dd) try { el.setPointerCapture(ev.pointerId); } catch (e) {} return; }   // 평소 = 톡만 (안 움직여요) · ✋ 서랍 칸 = 끌어서 열고 닫기
                p = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, l: parseFloat(el.style.left), t: parseFloat(el.style.top), on: false };
                if (dkDef(el).surf) {                                            // 위에 올려 둔 물건은 함께 움직여요
                    const mine = deskSurfs(null).filter(s => s.el === el);
                    p.riders = [...document.querySelectorAll('#deskStage .desk-item, #deskStage .dk-vol')].filter(o => o !== el && deskOn(o, mine)).map(o => ({ o, dx: parseFloat(o.style.left) - p.l, dy: parseFloat(o.style.top) - p.t }));
                }
                if (dkIsBox(el)) {                                               // 🧺 담는 소품 = 안에 든 소품 · 다이어리도 함께
                    const ins = [...document.querySelectorAll('#deskStage .desk-item, #deskStage .dk-vol')].filter(o => o !== el && dkItemBox(o) === el && !(p.riders || []).some(r => r.o === o)).map(o => ({ o, dx: parseFloat(o.style.left) - p.l, dy: parseFloat(o.style.top) - p.t }));
                    if (ins.length) p.riders = (p.riders || []).concat(ins);
                }
                try { el.setPointerCapture(ev.pointerId); } catch (e) {}
            });
            el.addEventListener('pointermove', ev => {
                if (p && ev.pointerId === p.id && p.dd) { p.dd.move(ev.clientX, ev.clientY); return; }   // ✋ 서랍 끌기
                if (!p || ev.pointerId !== p.id || p.tap) return;
                if (!p.on && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 4) return;
                if (el.classList.contains('flat')) return;                       // 🍭 깔개는 끌어도 안 움직여요 (늘 다이어리 밑 · dkMatFollow)
                if (!p.on) { deskSelect(el); DK.drag = true; }
                p.on = true; el.classList.add('lift');
                let x = p.l + (ev.clientX - p.x0) / DK.s, y = p.t + (ev.clientY - p.y0) / DK.s;
                const snap = DK.snap !== ev.shiftKey, w = el.offsetWidth, h = el.offsetHeight;
                let gh = null, gv = null;
                if (snap) { x = Math.round(x / DESK_PX) * DESK_PX; y = Math.round(y / DESK_PX) * DESK_PX; }   // 16px 칸
                if (snap && !el.classList.contains('wall')) {
                    const M = DESK_M, cx = x + w / 2;
                    let best = null;                                             // 가장 가까운 면 : 다른 소품 위 · 책상 (다리가 놓일 자리 = 뒤쪽 선 조금 앞)
                    deskSurfs(el).forEach(s => { if (p.riders && p.riders.some(r => r.o === s.el)) return; const d = Math.abs(y + h - s.y); if (cx >= s.x0 && cx <= s.x1 && d < M && (!best || d < best.d)) best = { d, y: s.y }; });
                    const foot = DESK_EDGE.back + 40, df = Math.abs(y + h - foot);
                    if (df < M && (!best || df < best.d)) best = { d: df, y: foot, g: DESK_EDGE.back };
                    if (best) { y = best.y - h; gh = best.g != null ? best.g : best.y; }
                    if (Math.abs(x - DESK_EDGE.left) < M) { x = DESK_EDGE.left; gv = DESK_EDGE.left; }
                    else if (Math.abs(x + w - DESK_EDGE.right) < M) { x = DESK_EDGE.right - w; gv = DESK_EDGE.right; }
                }
                x = Math.max(-w / 2, Math.min(DESK_W - w / 2, x)); y = Math.max(0, Math.min(DESK_H - h / 2, y));
                if (!el.classList.contains('wall') && !dkIsBox(el)) y = dkBoxFloor(x + w / 2, y + h, el) - h;   // 🧺 담는 소품 안이면 바닥에 닿게
                el.style.left = x + 'px'; el.style.top = y + 'px';
                if (p.riders) p.riders.forEach(r => { r.o.style.left = (x + r.dx) + 'px'; r.o.style.top = (y + r.dy) + 'px'; });
                deskZAll();
                deskGuide(gh, gv); deskTipPlace();
                if (window.dlPegHint) dlPegHint(el);                             // 📷 집게 사진이 줄에 닿으면 = '놓으면 집혀요' (js/desklights.js)
            });
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return; const was = p; p = null; el.classList.remove('lift'); deskGuide(null, null); DK.drag = false;
                const x = ev.clientX, y = ev.clientY, tap = ev.type !== 'pointercancel';
                if (was.dd && was.dd.up(x, y)) return;                                // ✋ 서랍을 끌었어요
                if (was.tap) { if (tap && Math.hypot(x - was.x0, y - was.y0) < 10) dkItemTap(el, x, y); return; }   // 평소 = 톡만
                if (!was.on) { if (tap) dkItemEditTap(el, x, y); return; }           // 🛠 · 🏪 움직이지 않았어요 = 톡
                dkItemDrop(el, was.riders);                                           // 🛠 · 🏪 끌어 놓았어요 (손가락이 끊겨도 옮긴 자리는 저장)
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function deskGuide(h, v) {
            const st = document.getElementById('deskStage'); if (!st) return;
            const gh = st.querySelector('.desk-guide.h'), gv = st.querySelector('.desk-guide.v');
            gh.classList.toggle('on', h != null); if (h != null) gh.style.top = h + 'px';
            gv.classList.toggle('on', v != null); if (v != null) gv.style.left = v + 'px';
        }
        function deskSelect(el) {
            document.querySelectorAll('.desk-item.sel').forEach(o => o !== el && o.classList.remove('sel'));
            if (el && DK.sel !== el) { const pn = document.getElementById('dknPanel'); if (pn && !pn.hidden && pn.dataset.u.split('|')[0] !== el.dataset.u) dknPanel(false); }   // 다른 소품을 고르면 이름표 창은 닫아요
            if (!el || (DK.zone && DK.zone.split('|')[0] !== el.dataset.u)) DK.zone = null;   // 👆 고른 칸은 그 소품에서만
            DK.sel = el; if (el) { el.classList.add('sel'); dkvMenu(null); }   // 소품을 고르면 다이어리 창은 닫아요
            const tip = document.getElementById('deskTip'); if (tip) tip.classList.toggle('on', !!el);
            deskTipPaint(); dkzPaint(); dkSelPaint();
        }
        /* 🎯 지금 고른 것 한눈에 (도련 10-30 시안) : 고른 것 = 그림 모양 따라 핑크 선 (.sel) · 들어 있는 곳 = 연보라 점선 + '○○ 안 / 위' (.dk-host) · 같이 움직이는 것 = 연보라 점선
           · 나머지 = 연하게 (.dk-dim) · 👆 칸을 고르면 소품은 연보라 점선 '○○ 안' (.zsel) + 칸 밖은 하얗게 가려요 (dkzPaint) · 📔 다이어리 모습 창(pose-on)도 같은 규칙 */
        function dkSelPaint() {
            const st = document.getElementById('deskStage'); if (!st) return;
            st.querySelectorAll('.dk-hostlb').forEach(x => x.remove());
            st.querySelectorAll('.dk-host, .dk-dim, .zsel').forEach(x => x.classList.remove('dk-host', 'dk-dim', 'zsel'));
            const vo = DK.edit && st.querySelector('.dk-vol.pose-on');                // 📔 다이어리 권 모습 창
            const el = DK.edit && DK.sel && DK.sel.classList && DK.sel.classList.contains('desk-item') ? DK.sel : vo || null;
            document.documentElement.classList.toggle('dk-sel-on', !!el);
            if (!el) return;
            const keep = new Set(), nm = x => { const o = DK.items.find(y => y.u === x.dataset.u); return o ? dkName(o) : ''; };
            const host = (h, t) => {                                              // 이름은 책상 맨 위 한 겹 (다른 소품에 가리지 않게)
                h.classList.add('dk-host'); keep.add(h); if (!t) return;
                const b = document.createElement('b'), R = h.getBoundingClientRect(), S = st.getBoundingClientRect(), k = DK.s || 1;
                b.className = 'dk-hostlb'; b.textContent = t; b.style.left = ((R.left - S.left) / k + 8) + 'px'; b.style.top = ((R.top - S.top) / k - 19) + 'px'; st.appendChild(b);
            };
            if (el && DK.zone && DK.zone.split('|')[0] === el.dataset.u) { el.classList.add('zsel'); host(el, `🪑 ${nm(el)} 안`); }
            else if (el) {
                keep.add(el);
                const box = dkItemBox(el), on = !box && deskOn(el, deskSurfs(el));
                if (box) host(box, `🧺 ${nm(box)} 안`); else if (on && on.el) host(on.el, `${nm(on.el)} 위`);
                const mine = dkDef(el).surf ? deskSurfs(null).filter(x => x.el === el) : [];
                st.querySelectorAll('.desk-item, .dk-vol').forEach(o => { if (o !== el && ((dkIsBox(el) && dkItemBox(o) === el) || (mine.length && deskOn(o, mine)))) host(o); });   // 같이 움직이는 것
            }
            st.querySelectorAll('.desk-item, .dk-vol').forEach(o => { if (!keep.has(o)) o.classList.add('dk-dim'); });
            st.querySelectorAll('.dk-front').forEach(f => { const b = st.querySelector(`.desk-item[data-u="${f.dataset.fu}"]`); if (b && b.classList.contains('dk-dim')) f.classList.add('dk-dim'); });
        }
        function deskTipPlace() {                                                 // 고른 소품 바로 위 가운데 (위가 모자라면 아래)
            const tip = document.getElementById('deskTip'), el = DK.sel; if (!tip || !el) return;
            if (DK.drag) dkSelPaint();                                            // 끄는 동안 '○○ 안 / 위'도 따라 바뀌어요
            const L = parseFloat(el.style.left), T = parseFloat(el.style.top), k = 1 / DK.s, th = (tip.offsetHeight + 14) * k;
            const st = document.getElementById('deskStage'), top0 = st ? -(innerHeight - DESK_H * DK.s) / DK.s : 0;   // 화면에 보이는 맨 위 (그림 px)
            const below = T - th < top0 + 8;
            tip.classList.toggle('below', below);
            tip.style.left = Math.max(170 * k, Math.min(DESK_W - 170 * k, L + el.offsetWidth / 2)) + 'px'; tip.style.top = (below ? T + el.offsetHeight : T) + 'px';
            tip.style.scale = k.toFixed(3);                                       // 버튼은 화면에서 늘 같은 크기
            tip.style.setProperty('--ax', '0px');                                 // 📐 화면 (또는 책상을 자르는 틀) 밖으로 나가면 안으로 밀어요 · 꼬리는 소품을 그대로 가리켜요 (도련 10-30)
            let B = { left: 0, right: innerWidth };
            for (let n = st; n && n !== document.body; n = n.parentElement) { if (getComputedStyle(n).overflowX !== 'visible') { const r = n.getBoundingClientRect(); B = { left: Math.max(B.left, r.left), right: Math.min(B.right, r.right) }; } }
            const r = tip.getBoundingClientRect(), pad = 6;
            const dx = r.left < B.left + pad ? B.left + pad - r.left : r.right > B.right - pad ? B.right - pad - r.right : 0;
            if (dx) {
                tip.style.left = (parseFloat(tip.style.left) + dx / DK.s) + 'px';
                tip.style.setProperty('--ax', Math.max(-(r.width / 2 - 22), Math.min(r.width / 2 - 22, -dx)) + 'px');
            }
        }
        /* ↔ 좌우 바꾸기 (도련 10-31 · 11-03) : 현실에서 물건을 돌려 놓는 것 (그림 뒤집기가 아니에요) · 돌릴 수 있는 종류만 = DK_TURN (지금 🪔 스탠드) · 저장 fl: 1 */
        /* ↔ 돌릴 수 있는 소품 = 기능 turn (스탠드 · DK_CAN_OF · 뒤집기가 아니에요 · 불빛도 돌린 쪽으로) */
        const dkFlipOk = c => !!c && Array.isArray(c.can) && c.can.includes('turn');
        function deskFlip() {
            const el = DK.sel, o = el && DK.items.find(x => x.u === el.dataset.u); if (!o || !dkFlipOk(dkCat(o.id))) return;
            if (o.fl) delete o.fl; else o.fl = 1;
            el.classList.toggle('dk-fl', !!o.fl); dkSave(); dkLayers(); deskTipPaint();
        }
        window.deskFlip = deskFlip;
        function deskTipPaint() {                                                 // 🛠 고른 소품 위 : 기능 칩 + 🧲 · 📦 넣기 · 🗑 버리기
            const tip = document.getElementById('deskTip'), el = DK.sel; if (!tip) return;
            if (!el || !DK.edit) { tip.innerHTML = ''; return; }
            const u = el.dataset.u, m = DK.editFn || {};
            const zk = DK.zone && DK.zone.split('|')[0] === u && DK.zone.split('|')[1], ze = zk && (dkHomes()[u] || []).find(x => x.k === zk && x.r);
            if (ze) {                                                              // 👆 그린 칸을 톡 = 그 칸 메뉴 (소품 메뉴 대신 · 칸 밖을 톡 = 소품 메뉴)
                tip.innerHTML = `<b class="dkt-hd"><span class="dkt-chip lv">🗄️ 서랍 칸</span>${(dkWin(zk) || [])[1]}<small>· ${htmlEsc(dkName(DK.items.find(x => x.u === u) || {}))}</small></b><div class="dkt-act"><button type="button" class="desk-snap" onclick="deskFnOpen()">🔗 기능 연결</button></div><div class="dkt-act">`
                    + `<button type="button" class="desk-snap" onclick="dkzAct('tag','${DK.zone}')">🏷 칸 이름표</button><button type="button" class="desk-snap" onclick="dkzAct('del','${DK.zone}')">🗑 칸 빼기</button></div>`;
                deskTipPlace(); return;
            }
            const f = Object.keys(m).find(k => m[k] === u), fi = f && DK_FNS.find(x => x[0] === f);
            const me = DK.items.find(x => x.u === u), bx = dkItemBox(el), bo = bx && DK.items.find(x => x.u === bx.dataset.u);
            tip.innerHTML = `<b class="dkt-hd"><span class="dkt-chip">🪑 소품</span>${me ? htmlEsc(dkName(me)) : ''}${bo ? `<small>🧺 ${htmlEsc(dkName(bo))} 안</small>` : ''}</b>`
                + `<div class="dkt-act">${me && dkHoldOk(me.id).length ? `<button type="button" class="desk-snap${fi ? ' on' : ''}" onclick="deskFnOpen()">🔗 기능 연결</button>` : ''}`   // 기능 연결은 창으로 (도련 10-28) · 연결돼도 글은 늘 '기능 연결' (기능 이름이면 샵 가는 버튼으로 착각 · 도련 10-28)
                + `${!window.dcTabs || dcTabs(u).length ? `<button type="button" class="desk-snap" onclick="deskTipAct('deco')">🎨 꾸미기</button>` : ''}<button type="button" class="desk-snap" onclick="deskTipAct('box')">📦 넣기</button></div>`   // 🎨 꾸미기 = 칸이 있을 때만
                + `<div class="dkt-act"><button type="button" class="desk-snap" onclick="dknPanel(true)">🏷 소품 이름표</button>${el.classList.contains('flat') ? '' : '<button type="button" class="desk-snap" onclick="deskLayer(1)">⬆ 앞으로</button><button type="button" class="desk-snap" onclick="deskLayer(-1)">⬇ 뒤로</button>'}${me && dkFlipOk(dkCat(me.id)) ? `<button type="button" class="desk-snap${me.fl ? ' on' : ''}" onclick="deskFlip()">↔ 좌우</button>` : ''}${(DK.items.find(x => x.u === u) || {}).lz ? '<button type="button" class="desk-snap" onclick="deskLayer(0)">↺ 자동</button>' : ''}</div>`;   // 🗂 레이어 (도련 10-29 : 자동 + 손으로)   // 🧲 딱 맞추기 = 작업대 · 📤 저장(공유)은 숨김 · 🗑 버리기는 📦 소품함에서
            deskTipPlace();
        }
        /* 🔗 기능 연결 창 (도련 10-28) : 고른 소품에 기능 하나 · 다시 누르면 풀기 */
        /* 🔗 기능 연결 창 (도련 10-30 : 모든 창 한 목록) : 📌 기본 기능 · 🛍️ 상품 창 · 지금 고른 곳 = 소품 전체 / 👆 칸 / ➕ 새 칸 · 맨 아래 ➕ 누르는 곳을 따로 정해 추가 */
        function deskFnOpen() {                                                   // 🔗 넣을 것 고르기 창 (도련 11-01 : 그 소품에 넣을 수 있는 것만 · 서랍장 = 칸마다)
            const el = DK.sel; if (!DK.edit || !el) return;
            const u = el.dataset.u, m = DK.editFn || {}, o = DK.items.find(x => x.u === u), box = document.getElementById('deskFnList'); if (!box || !o) return;
            const ok = dkHoldOk(o.id), S = dkSlots(o.id), H = dkHomes(); if (!ok.length) return;
            const where = k => { if (m[k]) { const x = DK.items.find(y => y.u === m[k]); return x ? dkName(x) : ''; } const zu = Object.keys(H).find(y => H[y].some(e => e.k === k)), x = zu && DK.items.find(y => y.u === zu), e = x && H[zu].find(y => y.k === k); return x ? `${dkName(x)} ${dkSlotNm(e.s, (dkSlots(x.id) || []).length)} 칸` : ''; };
            const tt = document.getElementById('deskFnTitle'); if (tt) tt.textContent = dkName(o) + '에 넣을 것';
            const again = "document.getElementById('deskFnModal').style.display !== 'none' && deskFnOpen()";
            const btn = (k, mine, s) => { const [, n, , ic] = dkWin(k), w = mine ? '' : where(k);
                return `<button type="button" class="btn${mine ? ' on' : ''}" onclick="deskFnPick('${k}'${S ? ',' + s : ''}).then(() => ${again})"><b>${ic} ${n}</b><small>${mine ? (S ? '✔ 이 칸' : '✔ 넣었어요 · 누르면 빼기') : w ? '지금 : ' + w : ''}</small></button>`; };
            const Z = H[u] || [];                                                // 🗄️ 서랍장 = ① 넣을 것 고르기 → ② 서랍장 그림에서 칸 고르기 (dkzChoose · 도련 11-08 · 칸마다 긴 목록을 내리지 않게)
            box.innerHTML = S ? `<h4 class="dkf-g">① 넣을 것을 골라요 → ② 넣을 서랍을 골라요</h4>` + ok.map(k => { const [, n, , ic] = dkWin(k), mine = Z.filter(e => (dkBk(e.k) || e.k) === k), w = mine.length || dkBk(k) ? '' : where(k);
                        return `<button type="button" class="btn${mine.length ? ' on' : ''}" onclick="deskFnSlotGo('${k}')"><b>${ic} ${n}</b><small>${mine.length ? '✔ ' + mine.map(e => dkSlotNm(e.s, S.length) + ' 칸').join(' · ') : w ? '지금 : ' + htmlEsc(w) : ''}</small></button>`; }).join('')
                    + (Z.length ? `<h4 class="dkf-g">🗄️ 서랍 비우기</h4>` + Z.slice().sort((a, b) => a.s - b.s).map(e => { const [, n, , ic] = dkWin(e.k); return `<button type="button" class="btn" onclick="deskFnPick('', ${e.s}).then(() => ${again})"><b>${dkSlotNm(e.s, S.length)} 칸 비우기</b><small>${ic} ${n}</small></button>`; }).join('') : '')
                    + '<p class="dkf-note">💡 같은 것은 한 곳에만 있어요 · 다른 칸이나 소품에 넣으면 그리로 옮겨요 (안에 든 것도 같이)</p>'
                : `<h4 class="dkf-g">🧺 넣을 수 있는 것</h4>` + ok.map(k => btn(k, m[k] === u)).join('');
            if (window.openModal) openModal('deskFnModal');
        }
        window.deskFnOpen = deskFnOpen;
        async function deskFnSlotGo(k) {                                          // ② 🗄️ 서랍장 그림에서 칸 고르기 (🧺 바구니에서 넣을 때와 같은 창 · dkzChoose)
            const el = DK.sel; if (!DK.edit || !el) return; const u = el.dataset.u, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id); if (!S) return;
            const s = await dkzChoose(el, o, k); if (s < 0 || !DK.edit || DK.sel !== el) return;
            const cur = (dkHomes()[u] || []).find(e => e.s === s); if (cur && (dkBk(cur.k) || cur.k) === k) return;
            if (cur && !await showAsk(`${dkSlotNm(s, S.length)} 서랍에는 ${htmlEsc(josa(dkWin(cur.k)[1], '이', '가'))} 들어 있어요.<br>${htmlEsc(josa(dkWin(k)[1], '으로', '로'))} 바꿀까요?`, '바꾸기', '취소')) return;
            await deskFnPick(k, s);
            const m = document.getElementById('deskFnModal'); if (m && m.style.display !== 'none') deskFnOpen();
        }
        window.deskFnSlotGo = deskFnSlotGo;
        /* 🗄 빈 서랍 = 🔗 기능 연결 (도련 11-08) : 빈 서랍을 톡 → 서랍이 열리며 그 칸에 넣을 것을 고르는 창이 위에서 내려와요 (다른 서랍 창과 같은 연출 · dkDrawerPull)
           고르면 바로 저장 → 창이 올라가며 서랍이 닫혀요 (다음에 톡 = 넣은 것이 열려요) · 안 고르고 서랍을 다시 톡 = 닫혀요 · 🛠 꾸미기의 기능 연결과 같은 규칙 (같은 것은 한 곳에만 · 다른 곳에 있으면 이리로 옮겨요) */
        function dkEmptyOpen(u, s) {
            const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), box = document.getElementById('deskFnList'); if (!S || !S[s] || !box || DK.edit) return;
            const ok = dkHoldOk(o.id), M = deskFnMap(), H = dkHomes();
            const where = k => { if (M[k]) { const x = DK.items.find(y => y.u === M[k]); return x ? dkName(x) : ''; } const zu = Object.keys(H).find(y => H[y].some(e => e.k === k)), x = zu && DK.items.find(y => y.u === zu), e = x && H[zu].find(y => y.k === k); return x ? `${dkName(x)} ${dkSlotNm(e.s, (dkSlots(x.id) || []).length)} 칸` : ''; };
            const tt = document.getElementById('deskFnTitle'); if (tt) tt.textContent = `${dkName(o)} ${dkSlotNm(s, S.length)} 칸에 넣을 것`;
            box.innerHTML = `<h4 class="dkf-g">🗄️ 빈 서랍이에요 · 넣을 것을 골라요</h4>` + ok.map(k => { const [, n, , ic] = dkWin(k), w = dkBk(k) ? '' : where(k);
                    return `<button type="button" class="btn" onclick="dkEmptyPick('${u}', ${s}, '${k}')"><b>${ic} ${n}</b><small>${w ? '지금 : ' + htmlEsc(w) : ''}</small></button>`; }).join('')
                + '<p class="dkf-note">💡 다른 곳에 있는 것은 이 서랍으로 옮겨요 · 안 넣으려면 서랍을 다시 톡</p>';
            if (window.openModal) openModal('deskFnModal');
        }
        async function dkEmptyPick(u, s, k) {
            const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id); if (!S || !S[s] || DK.edit || !dkHoldOk(o.id).includes(k)) return;
            const H0 = dkHomes(); if ((H0[u] || []).some(e => e.s === s)) return;   // 그새 찼으면 그대로
            const pu = Object.keys(H0).find(x => H0[x].some(e => e.k === k)), pe = pu && H0[pu].find(e => e.k === k);   // 🏷 옮겨도 이름표는 따라가요 (📔 📒 🧩 도 한 칸만 · 1364)
            if (pe) await dkSlotStuff(k, pu, pe.s, u, s);                        // 안에 든 것도 같이
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(k, M2);         // 🗄️ 문구함도 서랍 하나만 (도련 11-13 · 스티커처럼 옮겨요)
            const kk = dkSlotK(k, s), H = dkHomes(); H[u] = (H[u] || []).filter(e => e.s !== s); H[u].push(Object.assign({ k: kk, s, r: S[s] }, pe && pe.tag ? { tag: dkzTagMove(pe.tag, pe.r, S[s]) } : {})); dkHomesSet(H);
            DK_FNS.forEach(([f]) => { if (!M2[f]) M2[f] = ''; });                  // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint(); dknPaintAll();
            const keepTag = pe && pe.tag;                            // 🏷 옮겨 온 이름표가 있으면 묻지 않아요
            if (keepTag) { if (DKD.cur) dkDrawerShut(true); else if (window.closeModal) closeModal('deskFnModal'); return; }   // 창이 올라가며 서랍도 닫혀요
            /* 🏷 이름표 붙일까요? 까지 서랍은 열린 채 (도련 11-08) : 기능 창만 위로 올라가고 → 묻는 창 → 어느 쪽이든 누르면 서랍이 닫혀요 (붙이기 = 닫히고 이름표가 붙어 이름표 창) */
            const D = DKD.cur, w = D && D.win;
            if (D) { clearInterval(D.t); D.win = null; }                          // 기능 창을 닫아도 서랍은 그대로 (dkdDrop 의 '창이 닫히면 서랍도' 끄기)
            if (w && dkdOn(w[1]) && !calmMotion()) {
                const [box, host] = w;
                box.animate([{ translate: '0 0' }, { translate: '0 calc(-100% - 24px)' }], { duration: 300, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).onfinish = () => { closeModal(host.id); host.classList.remove('dk-drop'); setTimeout(() => box.getAnimations().forEach(a => a.cancel()), 200); };
            } else { if (w) w[1].classList.remove('dk-drop'); if (window.closeModal) closeModal('deskFnModal'); }
            setTimeout(async () => {
                const yes = await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기');
                if (D && DKD.cur === D) dkDrawerShut(true);                        // 어느 쪽이든 = 서랍이 닫혀요
                if (!yes || DK.edit || !(dkHomes()[u] || []).some(e => e.s === s && e.k === kk)) return;
                setTimeout(() => { dkzTagOn(u, kk); setTimeout(() => dknPanel(u + '|' + kk), 50); }, D ? 300 : 0);   // 서랍이 닫힌 뒤 이름표가 붙어요 → 이름표 창
            }, w ? 320 : 0);
        }
        window.dkEmptyPick = dkEmptyPick;
        function deskSnapToggle() { DK.snap = !DK.snap; dkSet(DK_SNAP, DK.snap); deskTipPaint(); dkSnapBtn(); }
        function dkSnapBtn() { const b = document.getElementById('dkeSnap'); if (b) { b.textContent = DK.snap ? '🧲 딱 맞추기' : '〰️ 자유롭게'; b.classList.toggle('on', DK.snap); } }
        document.addEventListener('pointerdown', ev => {                          // 다른 곳을 누르면 고르기 끝
            if (!DK.sel) return; const t = ev.target;
            if (t.closest && (t.closest('.desk-item') || t.closest('#deskTip') || t.closest('#deskEditBar') || t.closest('#deskEditTray') || t.closest('.modal'))) return;
            deskSelect(null);
        }, true);
        window.addEventListener('resize', () => requestAnimationFrame(deskFit));
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', deskBuild); else deskBuild();
        /* 📔 로그인하면 늘 다이어리 겉표지가 떠요 (도련 10-31) : 처음 온 다꾸러 = 기본 다이어리 · 쓰던 다꾸러 = 마지막으로 다꾸한 다이어리 (설정 'diary_last_deco' · js/elements.js saveData)
           js/drive.js postLoginTasks 끝에서 (구글 · 이 브라우저 모두) */
        const DK_LAST = 'diary_last_deco', DK_LAST_L = 'malang_last_deco';
        function deskLoginShow() {
            if (UI.menu() || !document.getElementById('deskStage')) return;
            setTimeout(() => {                                                    // 로그인 문이 걷힌 뒤 (권 목록도 다 읽은 뒤)
                const gf = window.dkGiftFloat;                                    // 🎁
                if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkfloat', { gf: gf === undefined ? '-' : gf, book: window.dyyBookId ? dyyBookId() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-', key: prefGet('diary_type', 'malang_diary_type') || '' }); }   // 🧾 로그인 뒤 띄우기 (도련 11-19) 처음 온 날 = 상품공방 '처음띄움' 권만 떠요 (도련 11-06 · '' = 아무 권도 안 떠요 · 'pg' = 페이지 다이어리가 받고 나서 떠요)
                if (gf !== undefined) { if (gf !== 'pg') window.dkGiftFloat = undefined; dkDeskBooks(); if (gf && gf !== 'pg') requestAnimationFrame(() => deskOpenDiary()); return; }
                const last = prefGet(DK_LAST, DK_LAST_L), own = window.dyyBooks ? dyyBooks().map(b => b.id) : [];   // 버린 권이면 그대로
                if (last && own.includes(last) && last !== dkyCur() && window.dyySelect) { dyySelect(last); dkDeskBooks(); }
                requestAnimationFrame(() => deskOpenDiary());                     // 이미 떠 있으면 그대로 (권만 바뀌어요)
            }, 350);
        }
        function deskLastDeco() { const id = dkyCur(); if (id && prefGet(DK_LAST, DK_LAST_L) !== id) prefSet(DK_LAST, DK_LAST_L, id); }   // 꾸민 내용이 바뀌었을 때만 (js/elements.js)
        window.deskLoginShow = deskLoginShow; window.deskLastDeco = deskLastDeco;
        /* 🪑 오른쪽 위 🛠 책상 꾸미기 · 🚪 이동 (도련 10-31) : 다이어리가 떠 있으면 먼저 저장 → 접히며 제자리 → 저장이 잘 됐을 때만 그 버튼 일 */
        let deskTopBusy = false;
        async function deskTopGo(run) {
            const H = document.documentElement;
            if (H.classList.contains('ab-up') && window.abUpAll) { abUpAll(() => deskTopGo(run)); return; }   // 📒 🤍 띄운 스티커첩 = 모두 먼저 내려놓고 (다이어리도 이어서)
            if (!H.classList.contains('desk-show')) { run(); return; }
            if (deskTopBusy || deskAnim) return;
            deskTopBusy = true;
            try {
                if (typeof isCoverOpen !== 'undefined' && isCoverOpen && typeof saveData === 'function') await deskSaveSure();
                deskCloseDiary();
                const t0 = Date.now();
                while ((H.classList.contains('desk-show') || deskAnim) && Date.now() - t0 < 6000) await waitMs(80);
                if (!H.classList.contains('desk-show')) run();
            } finally { deskTopBusy = false; }
        }
        /* 💾 저장은 실패하면 안 돼요 (도련 10-31) : 될 때까지 다시 · 늦어지면 왜 늦는지 알려 줘요 (화면 위 '저장 중' 표시 = js/elements.js saveBusy) */
        async function deskSaveSure() {
            const why = () => {                                                   // 지금 저장할 수 없는 이유 (saveData 는 이때 조용히 건너뛰어요)
                if (typeof drive === 'undefined' || drive.guest) return '';
                const k = typeof getDateKey === 'function' ? getDateKey(currentDate) : '';
                if (!drive.ready) return '드라이브에 다시 연결하는 중이에요';
                if (k && !drive.loadedDays.has(k)) { if (typeof ensureKeyLoaded === 'function') ensureKeyLoaded(k).catch(() => {}); return '이 날짜를 드라이브에서 아직 불러오는 중이에요'; }
                return '';
            };
            for (let n = 0; ; n++) {
                let r = why();
                if (!r) { try { await saveData(false); if (n && window.saveBusy) await saveBusy(false); return; } catch (e) { console.warn('저장', e); r = '저장하다 문제가 생겼어요'; } }
                if (window.saveBusy) saveBusy(`💾 저장이 늦어지고 있어요 · ${r} · 다시 저장하는 중 (${n + 1}번째)`);
                await waitMs(Math.min(1000 * (n + 1), 5000));   // 1초 · 2초 … 5초마다
            }
        }
        window.deskTopGo = deskTopGo;
        window.deskSnapToggle = deskSnapToggle; window.deskOpenDiary = deskOpenDiary; window.deskCloseDiary = deskCloseDiary; window.dkVolOpen = dkVolOpen; window.dkyCur = dkyCur;   // 💾 임시보관 페이지로 가기 (js/pagedone.js)
        window.deskTipAct = deskTipAct; window.deskPut = deskPut; window.deskDiscard = deskDiscard; window.deskGive = deskGive; window.deskReceive = deskReceive; window.deskBoxPick = deskBoxPick; window.deskBoxAllIn = deskBoxAllIn; window.deskBoxTab = deskBoxTab; window.deskTrayTab = deskTrayTab; window.deskShopList = deskShopList; window.deskBoxOpen = deskBoxOpen; window.deskBoxRender = deskBoxRender;
        window.deskFnPick = deskFnPick; window.deskEditOpen = deskEditOpen; window.deskEditEnd = deskEditEnd; window.deskEditShop = deskEditShop;
        window.deskTapAt = deskTapAt;  window.deskModeRender = deskModeRender;
