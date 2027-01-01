/* 말랑달콤 다이어리 - js/desk.js
   🪑 책상 꾸미기 (도련 10-26 · 💻 PC · 아이패드만 = html.desk-on · 📱 폰은 없어요)
   - 책상 그림(img/desk-wide.webp · 1920×1080 · 도련 11-14 새 기준 · 옆벽 없이 가로선만)과 소품을 한 무대(#deskStage)에 · 무대는 책상 그림 크기 그대로 화면을 꽉 채우게(cover · 아래 맞춤) 늘었다 줄었다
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
       소품 / 🔐 목록1.json … 'diary_desk_own' [{u: 하나하나 id, id: 소품, c: 받은 것 파일 id, g · p · cs · tag}] (가진 것 전부 · 💤 dkOwnReady · 03_저장지도 1-1) · 📍 배치.json 'diary_desk_pos' {u: {x, y, lz, fl, lp, lb, on}} (책상 위에 놓인 것만) · ⚙ 책상설정.json 'diary_desk_fn' {기능: u} (js/drive.js DESK_FILE_KEYS · 게스트는 이 기기 · 도련 11-06)
       소품 / 종류_상품번호-시각무작위.json = 가진 소품 하나에 파일 하나 (종류가 섞여요 · 종류 = 파일 안 상품 id · 종류 이름 = js/deskdef.js · js/coll.js · 뒤에서 차례로 올려요)
         기본상품점 · 나중에 유료 · 이벤트 · 공유 = 받은- · 내가 만든 것 = 내- · 버리면 그 파일도 지워요
       🎁 처음 선물 (도련 11-07 · 선물 폴더 · _선물.json 없음) : 처음 한 번 받는 책상 소품 + 문구 (+ 🧱 벽지 · 🪵 책상판 · 🌈 배경지 · 📔 처음 다이어리) = 그 목록에 한 줄 (from 선물 · g: 1) · 받은 것 파일은 없어요
         버리면 목록에서 빠져요 · 처음 선물을 줬다 = 설정.json diary_gifted · 목록 · 배치.json 이 없어지면 🛟 되살리기 (giftEnsure)
       기본 세트의 u = 소품 id (그래서 처음 기능 연결이 그대로 맞아요) · 선물이 아닌데 파일이 아직 없는 것(c 없음)은 드라이브를 읽은 뒤 만들어요
   ※ 소품 종류 = DESK_ITEMS (기본상품점 카탈로그) */

        const DESK_W = 1920, DESK_H = 1080, DESK_PX = 16, DESK_M = 36;   // 🧲 딱 맞추기 : 16px 칸 · 36px 안이면 착 (4px 는 너무 촘촘해서 부드러운 것과 차이를 몰랐어요 · 도련 10-26)
        const DESK_EDGE = { back: 827, left: 0, right: 1920 };                   // 책상 뒤쪽 선 (벽과 만나는 곳) · 양옆 끝 (그림 px · 도련 11-14 옆벽 없음)
        /* 🧁 소품 = 서버 상품 (상품공방 '책상소품' · js/prod.js · 도련 11-02 : 예전 목록 · img/desk 그림은 기본상품샵/책상소품 으로 옮겼어요)
           속성 '소품' = { kind, w, h, x, y, wall, surf, slots, mouth, clock, lcd, photo, area, cork } (상품공방 📍 그림 위 자리에서 그려요) · 디자인 = 그림 · 앞벽 = 앞벽 마스크
             front = 앞벽 마스크(흰 부분 = 앞벽 · 도구/AI도구/앞벽마스크.html) · mouth = [입구 왼쪽 %, 오른쪽 %, 앞벽 위 %] · area = 💡 누르면 동작하는 곳 (그림 % · js/deskcustom.js) · cork = 📝 메모 붙는 곳 (그림 %)
             slots = 서랍 칸 [왼 · 위 · 오른 · 아래] (그림 %) · surf = 올리는 면 [세로 자리, 왼쪽 끝, 오른쪽 끝] (소품 px) · clock = 바늘 { cx, cy, r } · lcd · photo = [왼 · 위 · 오른 · 아래] %
           처음받기 = 🎁 기본 세트 (아니면 nost) · 숨김 = 샵에서만 빠지고 가진 다꾸러는 그대로 · 소품은 꾸미기 상품이라 고치면 모두 새 모습 */
        const DKB_STK0 = ['seal', 'piece', 'paper', 'tape', 'tk', 'leaf', 'memo'];
        const DK_HOLD_OF = { pc: { all: ['pc'] }, skin: { all: ['skin'] }, drawer: { ok: ['gd', 'dy', 'ab', 'bm', 'app', 'band', 'keyring', 'pin', 'patch'].concat(DKB_STK0.map(k => 'h:' + k)) }, tape: null };   // 🧺 상품 '담는것' → 넣을 수 있는 창 (tape = 마테 롤만 · js/desktape.js)
        /* 🍞 이 기기가 굽는 그림 (도련 12-07 '그림 한 장 줄이기' · 씰 미리보기 bkLocalPv 와 같은 방식) : 상품 그림 두 장 → 한 장 · 이 기기에만 기억 (idbKV 'malang-pv' · 드라이브 · 서버에 안 올려요 · 다음엔 바로)
             mix = 디자인(안쪽) 위에 유리(문 그림)를 겹친 모습 (🚪 장식장 · 샵 · 소품함 · 책상 바탕) · glass = 디자인에서 유리 마스크의 반투명 곳 = 유리색 한 가지 (가운데 값 · 선반 선이 물건 앞에 오지 않게) · 마스크 알파 그대로
             구우면 = 그 그림을 쓰던 곳 (책상 · 샵 · 소품함 img) 을 바꾸고 투명 칸을 다시 그려요 · 처음엔 null (mix = 문 그림 · glass = 투명 칸 없음) */
        const DK_BK = new Map(), DK_BKW = new Set(), dkBkDb = window.idbKV ? idbKV('malang-pv') : null;
        const dkBkKey = (id, k, L) => [k, id].concat(L.map(u => /^data:/.test(u) ? u.length + u.slice(-40) : u)).join('|');
        function dkBake(id, k, L) {
            const key = dkBkKey(id, k, L); if (DK_BK.has(key)) return DK_BK.get(key);
            if (DK_BKW.has(key) || !dkBkDb) return null; DK_BKW.add(key);
            (async () => {
                let bl = await dkBkDb.get(key);
                if (!(bl instanceof Blob)) {
                    const I = await Promise.all(L.map(u => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = u; })));
                    const W = I[0].naturalWidth, H = I[0].naturalHeight, c = mkCanvas(W, H), g = c.getContext('2d');
                    g.drawImage(I[0], 0, 0, W, H);
                    if (k === 'mix') g.drawImage(I[1], 0, 0, W, H);
                    else {
                        const D = g.getImageData(0, 0, W, H), d = D.data, m = mkCanvas(W, H), mg = m.getContext('2d'); mg.drawImage(I[1], 0, 0, W, H);
                        const M = mg.getImageData(0, 0, W, H).data, gl = i => M[i + 3] < 250 && d[i + 3] > 8, h = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]; let n = 0;
                        for (let i = 0; i < d.length; i += 4) if (gl(i) && Math.min(d[i], d[i + 1], d[i + 2]) <= 232) { h[0][d[i]]++; h[1][d[i + 1]]++; h[2][d[i + 2]]++; n++; }
                        const med = a => { let s = 0; for (let v = 0; v < 256; v++) { s += a[v]; if (s * 2 >= n) return v; } return 220; }, col = h.map(med);
                        for (let i = 0; i < d.length; i += 4) { if (gl(i)) { d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; } d[i + 3] = Math.min(d[i + 3], M[i + 3]); }
                        g.putImageData(D, 0, 0);
                    }
                    bl = await new Promise(ok => c.toBlob(ok, 'image/webp', .9)); if (!bl) return;
                    dkBkDb.put(key, bl);
                }
                const u = URL.createObjectURL(bl); DK_BK.set(key, u);
                const o = DK_CAT.get(id), old = o && (k === 'mix' ? o.src : null);
                if (o) { if (k === 'mix') o.src = u; else o.glass = u; }
                if (old) document.querySelectorAll('img').forEach(im => { if (im.getAttribute('src') === old) im.src = u; });   // 책상 · 샵 · 소품함 · 체험에 이미 그린 그림도
                if (window.dkSeeSoon) dkSeeSoon();
            })().catch(e => { DK_BKW.delete(key); console.warn('🍞 그림 굽기 실패 :', id, k, e); });
            return null;
        }
        window.dkBake = dkBake;   // 🧪 시험용 (tests/t_see.py)
        const dkItemOf = x => {                                                   // 상품 하나 → 소품 정보
            const P = x.P || {}, o = Object.assign({}, P.소품 && typeof P.소품 === 'object' ? P.소품 : {});
            const num = v => v !== '' && v != null && isFinite(+v);              // 🔎 크기 · 처음 자리 · 이름 = 상품 그대로 (도련 11-02 · 빠지면 안 나와요 · 상품공방이 검수)
            if (!x.u.디자인 || !o.kind || !(+o.w > 0) || !(+o.h > 0) || !num(o.x) || !num(o.y)) { console.warn('🧁 소품 속성이 모자라요 :', x.id); return null; }
            Object.assign(o, { id: x.id, src: x.u.디자인, name: String(P.이름 || '').trim() || '책상 소품',   /* 🏷 이름 없어도 돼요 */ w: +o.w, h: +o.h, x: +o.x, y: +o.y });
            if (x.u.앞벽) o.front = x.u.앞벽; else delete o.front;
            if (x.u.크게) o.big = x.u.크게; else delete o.big;   // 📱 크게 떴을 때 그림 (태블릿 · js/tablet.js)
            if (x.u.앞모습) o.face = x.u.앞모습; else delete o.face;
            if (x.u.바늘) o.hands = x.u.바늘; else delete o.hands;   // 🕰 시계 바늘 그림 (도련 12-10)   // 🖨️ 앞모습 그림 (프린터 · 크게 = 위 모습 · 도련 12-10)
            if (x.u.서랍속) o.inside = x.u.서랍속; else delete o.inside;
            delete o.glass; delete o.door; delete o.mask;                          // 🔍 투명 칸 (소품.see · js/deskdrawer.js dkSeePaint · 도련 12-07 그림 두 장) : 유리 = 소품.gl 이 정해요 (상품공방이 적어요)
            if (x.u.유리 && o.gl === 'door') { o.door = x.u.유리; o.inside = x.u.디자인; o.src = dkBake(o.id, 'mix', [x.u.디자인, x.u.유리]) || x.u.유리; }   // 🚪 문 · 🗄 투명 뚜껑 그림 (빛까지 그린 앞 그림 · 2단 3단 9칸 서랍장도 · 도련 12-28) = 디자인(안쪽 · 맨 뒤) → 든 물건 → 유리(문 · 뚜껑 · 맨 앞) · 문을 열면 유리 그림의 문만 · 보이는 그림 = 이 기기가 둘을 겹친 그림 (그리는 동안 = 문 그림)
            else if (x.u.유리) { o.mask = x.u.유리; const g = dkBake(o.id, 'glass', [x.u.디자인, x.u.유리]); if (g) o.glass = g; }   // 🔲 유리 마스크 (흰 = 그림 · 반투명 = 유리) = 이 기기가 디자인으로 유리 그림을 구워요 (구우면 투명 칸이 보여요)
            if (x.u.불꽃 && Array.isArray(o.flame) && o.flame.length === 4 && o.flame.every(v => isFinite(+v))) o.fire = x.u.불꽃; else { delete o.fire; delete o.flame; }   // 🕯️ 불꽃 그림 + 자리 [왼 · 위 · 오른 · 아래] % = 불을 켜면 살랑살랑 (js/deskcustom.js dcFlame · 도련 12-05)
            if (/\.html$/.test(x.u['3D'] || '') && /\.js$/.test(x.u.엔진 || '')) o.view = { src: x.u['3D'], eng: x.u.엔진 }; else delete o.view;   // 🧊 톡 = 크게 3D 보기 (🐠 수족관 어항 · js/deskview.js · 상품 안 코드)
            if (x.u.목록) o.pic = x.u.목록; else delete o.pic;   // 🖼 샵 · 소품함 칸 그림 (책상 그림과 따로 · 장패드 = 정면)
            if (x.u.깔개) { const wh = (x.wh && x.wh.깔개) || [400, 400]; o.mat = { src: x.u.깔개, w: wh[0] / 2, h: wh[1] / 2 }; } else delete o.mat;   // 🍭 깔개 소품 무늬 = 다이어리 바탕 (2배 그림 · js/deskskin.js dsUnderDraw)   // 🗄 서랍 속 그림 (없으면 그림자 · js/desk.js dkDrawerPull)
            o.kind = String(o.kind).replace(/[\/\\'"<>`]/g, '').slice(0, 20);   // 🆕 새 종류 = 상품공방 폴더 이름 그대로 (도련 11-06 · 드라이브 폴더 · 보관함 칸 이름)
            o.can = dkKindCan(o.kind);   // 🧩 기능 = 소품 종류로만 (js/deskdef.js DESK_KINDS)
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
            delete o.key; { const k = obj(P.키링), b4 = v => Array.isArray(v) && v.length === 4 && v.every(n => isFinite(+n)); if (k && x.u.줄 && x.u.장식 && Array.isArray(k.끈) && +k.길이 > 0 && b4(k.줄) && b4(k.장식)) o.key = { c: k.끈.map(String), n: +k.길이, b: x.u.줄, bb: k.줄.map(Number), a: x.u.장식, ab: k.장식.map(Number) }; }   // 🔑 키링 (js/dykey.js)
            delete o.bnd; { const k = obj(P.밴드); if (k && x.u.띠 && +k.폭 > 0) o.bnd = { w: +k.폭, col: String(k.색 || ''), t: x.u.띠, a: x.u.장식 && Array.isArray(k.장식) && k.장식.length === 4 ? x.u.장식 : '', o: (k.장식 || []).map(Number) }; }   // 🎗️ 밴드 (js/dyacc.js · js/dyband.js)
            delete o.pin; { const k = obj(P.달기); if (k && +k.폭 > 0 && +k.높이 > 0) o.pin = { w: +k.폭, h: +k.높이 }; }   // 📌 🧵 뱃지 · 와펜 (mm · js/dyacc.js)
            if (P.숨김) o.off = 1;
            return o;
        };
        const DK_GHOST = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect x="4" y="4" width="72" height="72" rx="14" fill="#fff" stroke="#e8c6d4" stroke-width="3" stroke-dasharray="6 5"/><text x="40" y="50" font-size="30" text-anchor="middle" fill="#d9a3b8">?</text></svg>');
        const DESK_ITEMS = [], DK_CAT = new Map();                                // 소품이 많아져도 바로 찾기
        function dkBuild() {                                                       // 🧁 서버 상품 그대로 (js/prod.js)
            DESK_ITEMS.length = 0; DK_CAT.clear();
            (window.prodList ? prodList('책상소품') : []).forEach(x => { const o = dkItemOf(x); if (o) { DESK_ITEMS.push(o); DK_CAT.set(o.id, o); } });
            DK.items.forEach(dkMadeCat);                                           // 🪑 내가 만든 소품
            const v = typeof prefGet === 'function' ? prefGet(DK_OWN_KEY, DK_OWN_LOCAL) : null;   // 가졌는데 서버에 없는 것 = 자리만 지키는 '?' (지워지지 않게 · 서버에 다시 올리면 제 모습)
            (Array.isArray(v) ? v : []).forEach(o => { if (o && typeof o.id === 'string' && !DK_CAT.has(o.id) && !dkMadeCat(o)) { const g = { id: o.id, kind: 'doll', src: DK_GHOST, name: '불러오는 중', w: 80, h: 80, x: 700, y: 560, nost: 1, off: 1, ghost: 1 }; DK_CAT.set(o.id, g); } });
        }
        /* 🪑 내가 만든 소품 (💻 소품 앱 js/propmaker.js · 도련 12-28) : 서버 상품이 아니라 줄에 정보가 있어요 (o.mk = { n 이름, w, h } · from 'mine' · id = made-…) · 그림 = 사진 넣은 소품과 같은 길 (p: 1 · 소품 / 종류_상품번호-시각무작위.json 의 img) */
        const DK_MADE = '만든 소품', DK_CLEAR = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"></svg>');
        function dkMadeCat(o) {
            const m = o && o.mk; if (!m || typeof o.id !== 'string' || !(+m.w > 0) || !(+m.h > 0)) return false;
            if (!DK_CAT.has(o.id)) DK_CAT.set(o.id, { id: o.id, kind: DK_MADE, src: DK_CLEAR, name: String(m.n || DK_MADE), w: +m.w, h: +m.h, x: Math.round((DESK_W - m.w) / 2), y: Math.round(1000 - m.h), can: [], nost: 1, off: 1, made: 1 });
            return true;
        }
        const dkCat = id => DK_CAT.get(id) || null;
        const dkDef = el => dkCat(el.dataset.id) || {};
        /* 🍭 다이어리 밑 깔개 (도련 12-02) : 책상에 깔개(flat) 소품이 있으면 다이어리 바탕 = 그 깔개 무늬 (상품 파일 '깔개' · 없으면 책상판 · ⚙ 다이어리 바탕 설정보다 먼저 · js/deskskin.js dsUnderDraw) */
        /* 🍭 깔개(장패드)는 못 옮겨요 : 늘 상품 처음 자리 (책상 가운데 아래 · 상품점 적용해보기와 같아요 · 도련 12-07 '넣었다 빼도 늘 그 자리' · 예전 = 다이어리를 따라다녔어요) */
        function dkMatFollow(st) {
            st.querySelectorAll('.desk-item.flat').forEach(e => {
                const d = dkDef(e), x = +d.x, y = +d.y;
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
        /* 🎁 처음 선물 = 누가 줬는지 기억하는 내 물건 (도련 11-07 · 선물 폴더 · _선물.json 없음)
             받으면 그 종류 폴더 목록에 다른 것과 똑같이 한 줄 · 그 줄에 from: 'basic' + start: 1 (앱 안에서는 g: 1 · 도련 11-09 처음받기 · 스티커 종이도 같아요)
             처음 선물을 줬다 = 설정.json 'diary_gifted' (다시 주지 않아요 · 다 버린 사람도) */
        const giftOn = () => typeof drive !== 'undefined' && drive.ready && !drive.guest && typeof getFolder === 'function';
        const isGift = o => !!(o && (o.g || o.start));                            // 🎁 처음받기 (도련 11-09 · 저장 = start: 1 · 앱 안 = g: 1)
        window.isGift = isGift;
        const GIFTED_KEY = 'diary_gifted', GIFTED_LOCAL = 'malang_gifted';
        const giftGiven = () => typeof prefGet === 'function' && !!prefGet(GIFTED_KEY, GIFTED_LOCAL);
        function giftMark() { if (giftGiven() || typeof prefSet !== 'function') return; prefSet(GIFTED_KEY, GIFTED_LOCAL, Date.now()); giftTodoStart(); }   // 🗓 '줬다' 표시와 남은 선물 할 일을 늘 같이 (도련 12-05 : 따로 찍히면 그사이 꺼졌을 때 마테 선물이 영영 안 왔어요 · tests/t_sched)
        window.giftMark = giftMark;  window.giftGiven = giftGiven;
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
             가진 것 = 소품 · 문구 폴더의 받은 것 파일(🔐 열리는 것만 · 같은 u 는 하나) + 처음 선물 (giftRead) · 자리는 없어요 (보관함으로)
             → 지금 가진 것만 살아나요 (버린 것은 파일이 없어서 안 살아나요)
             처음 온 사람(diary_gifted 없음)은 폴더를 뒤지지 않고 바로 선물
             🛟 백업 파일(_백업.json · 목록_백업.json)은 없앴어요 (도련 11-17 : 깨짐 = 올릴 때 구글 지문 md5 로 확인 · js/drive.js driveUpsert) */
        window.deskGiftRead = () => giftRead();                                  // 🎁 처음 선물 (되살리기 · js/deskskin.js · bgown.js · dyyear.js)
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
        /* 드라이브를 읽은 뒤 : 소품 · 문구 목록이 아직 없으면 → 되살리기 (백업 · 백업 속 선물 · 소품 · 문구 폴더) · 아무것도 없으면 처음 선물 (책상 소품 모두 + 문구 모두) */
        let giftBusy = false;
        async function giftEnsure() {
            if (window.PROD_OFF) return;                                          // 🛟 상품 서버가 없으면 처음 선물 · 되살리기는 쉬어요 (빈 상품 목록으로 판단하면 가진 것을 잘못 덮어써요 · 도련 12-07)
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
                    DK.fresh = false; dkSave();                                        // 🪑 소품 / 목록1.json (선물도 받은 것과 똑같이 · 도련 11-07)
                    if (lostD) diag('rescue', { w: 'dk', n: DK.items.length });
                    /* 🗓 처음 선물 남은 일 = giftMark 가 같이 시작해요 */   // 🗓 처음 선물 남은 일 = 할 일 목록 (끊겨도 다음에 이어서 · js/sched.js)   // 🛟 첫 백업은 처음 선물을 다 넣은 뒤 (도련 11-06 · 마테 자리까지)                // 🎁 처음 온 다꾸러 = 기본 펜꽂이 · 서랍장 한 칸을 미리 이어 둬요 (도련 11-02) · 처음 선물 테이프 (도련 11-04) · 그 밖의 스티커 · 스티커첩 · 페이지 다이어리 (도련 11-06)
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
           🏷️ 씰 · 🧩 조각 · 📄 모조지 · 🧻 떡메 · 📃 속지 · 📝 메모지 · 🎁 캡슐 = 그 종류 목록 (js/basket.js bkStarterSheets · 로그인 · 폴더 저장일 때)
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
            const need = DK.items.filter(o => !o.c && !o.g && !o.mk && !dkAdding.has(o.u)); if (!need.length) return;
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
        const DKBK = { dy: ['dy', '다이어리', '', '📔', 'b'], ab: ['ab', '스티커첩', '', '📒', 'b'], bm: ['bm', '커버 · 내지', '', '🧩', 'b'] };   // 🧩 = 바인더 재료 서랍 (도련 11-20 · 1355 · js/deskbook.js)
        const dkBk = k => /^(dy|ab|bm)$/.test(k || '') ? k : '';   // 책 서랍이면 'dy' · 'ab' · 🧩 'bm'
        const dkSlotK = k => dkBk(k) || k;                                     // 칸에 적는 이름 = 종류 하나 (도련 11-21 · 1364 : 📔 📒 🧩 도 ✏️ 문구처럼 한 칸만)
        const dkWins = () => DK_FNS.filter(f => DK_FN_OK.includes(f[0])).map(f => f.concat('fn')).concat([DKBK.dy, DKBK.ab, DKBK.bm, ['app', '앱', '', '💿', 'b'], ['band', '밴드', '', '🎗️', 'b'], ['keyring', '키링', '', '🔑', 'b'], ['pin', '뱃지', '', '📌', 'b'], ['patch', '와펜', '', '🧵', 'b']], DKB_STK.map(k => ['h:' + k, DKH_NAMES[k], '', DK_HIC[k], 'h']));   // 🗄️ 스티커는 종류마다 따로 (서랍 한 칸 = 한 종류 · 도련 11-01)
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
            if (document.body.classList.contains('aqua-on')) return 'aqua';   // 🐠 수족관 (js/aquarium.js)
            if (document.body.classList.contains('claw-on')) return 'claw';   // 🕹 인형뽑기 (js/clawroom.js)
            if (document.body.classList.contains('stop-on')) return 'stop';   // ⏱️ 10초 맞추기 (js/stopgame.js)
            if (document.body.classList.contains('cal-on')) return 'cal';
            if (document.body.classList.contains('bth-on')) return 'booth';   // 📸 포토부스 거리 (js/boothroom.js)
            if (document.body.classList.contains('sgb-on')) return 'share';   // 🌈 스티커 공유 (js/stickershare.js)
            return 'room';
        }
        function deskMoveOpen() {
            if (window.evLiveCheck) evLiveCheck();                               // 🎉 지금 열린 이벤트 광장이 있나 (js/service.js · 1분에 한 번까지 · 칸을 저절로 보여요)
            const box = document.getElementById('moveCafe'), here = deskHere();
            const rm = document.getElementById('moveRoom'), ph = UI.menu();   // 💻 📲 하단 메뉴 화면도 책상이 없어요 (도련 11-10)   // 📱 폰은 내 방(책상)이 없어요 → '다이어리' = 하단 메뉴 넷이 있는 다이어리 화면으로 (도련 11-09)
            if (rm) { const ic = k => `<span class="svc-cat-icon dk-die" style="--r:-5deg">${window.dkIcon ? dkIcon(k) : k === 'room' ? '🚪' : '📔'}</span>`;   // 🎨 손그림 아이콘 (js/dakku.js · 도련 12-08)
                rm.innerHTML = ph ? ic('dybook') + '<b>다이어리</b><small>다이어리로 돌아가기</small>' : ic('room') + '<b>내 방</b><small>책상으로 돌아가기</small>'; }
            document.querySelectorAll('#moveModal > .modal-content > .svc-cats > [data-place]').forEach(b => { b.hidden = b.dataset.place === here; });   // 📍 지금 있는 곳은 목록에서 빼요 (도련 10-31 · 규칙 하나 · 칸마다 data-place 이름표)
            if (box) box.querySelectorAll('.svc-cat').forEach(b => b.classList.toggle('mv-here', !!b.dataset.place && b.dataset.place === here));   // 📍 지금 있는 곳은 빼요
            if (typeof svcDailyBadges === 'function') svcDailyBadges();
            if (window.wdOptsPaint) wdOptsPaint();                               // 👭 광장 옵션 (닉네임 · 캐릭터 · 차단 표시 · js/world.js · 도련 12-10)
            openModal('moveModal');
        }
        window.deskMoveOpen = deskMoveOpen;
        /* ☕ 이동 칸 톡 (#moveCafe = 칸 원본 · 예전엔 카페 목록 창 #svcCats 를 베꼈어요 · 도련 11-10) : 이동 창 닫고 지금 장소를 떠난 뒤 그 칸 · 🚧 (준비중) · 👭 모임터(data-keep) = 이동 창 · 지금 장소 그대로 */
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
            if (open) { Object.keys(DKM).forEach(k => { if (k !== id) dkMenuToggle(k, false); }); if (!L.children.length) dkMenuPaint(id); }   // 목록은 하나만 · 장소 외출 ▾ = 처음 열 때 그려요
            L.hidden = !open; m.classList.toggle('open', open); m.querySelector('.dtm-main').setAttribute('aria-expanded', String(open));
        }
        function dkMenuRun(id, i) { dkMenuToggle(id, false); const M = DKM[id], it = M && M.items[i]; if (!it) return; if (M.before) M.before(); dkModesOff(); deskTopGo(it[1]); }
        document.addEventListener('pointerdown', e => { Object.keys(DKM).forEach(k => { const m = document.getElementById(k); if (m && m.classList.contains('open') && !m.contains(e.target)) dkMenuToggle(k, false); }); }, true);
        window.dkMenuToggle = dkMenuToggle;  window.dkMenuRun = dkMenuRun;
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
        window.dtmShow = dtmShow;  window.dkModesOff = dkModesOff;  // 🧺 공중에 떠 있는 스티커창은 바구니로 정리 (이동처럼 · 도련 11-09)
        function dtmNext() { DTM.i = (DTM.i + 1) % DTM_ITEMS.length; dtmPaint(); }
        /* 🚪 이동 ▾ (도련 11-23 · 위 ▾ 틀 그대로) : [이동] = 갈 곳 고르는 창 · [설정] = ⚙ 설정 메뉴 · [내 방 나가기] = 저장 게이지 → 인사 → 🌙 불 꺼진 문 → 앱 끄기 (js/roomexit.js) */
        const DKG_ITEMS = [[TXT.out, () => deskMoveOpen()], ['설정', () => { if (window.deskLeave) deskLeave(); openSettingsMenu(); }]];   // ⚙ 설정 = 장소에서 나와 책상 위에서 열어요 (외출 창의 [설정] 과 같아요 · 도련 12-11)   // 🌙 잠들기 = 왼쪽 아래 ⏻ 전원 버튼으로 옮겼어요 (도련 12-04 · js/roomexit.js rxPower)   // ⚙ 설정 = 예전 이동 창 왼쪽 위 '설정' 버튼 자리 (💻 📲 에선 이동 창에서 뺐어요 · 도련 11-23)
        DKM.deskMoveMenu = { items: DKG_ITEMS };
        /* 🚪 외출 ▾ 한 곳 (도련 12-11 '어디를 가든 외출 · 설정이 보이게 · 흩어져 있으면 공통으로') : 장소마다 오른쪽 위 = outMenuHtml('그 장소 자리 class') · 목록 = 책상과 같은 DKG_ITEMS (외출 · 설정) */
        let outN = 0;
        window.outMenuHtml = cls => { const id = 'outMenu' + (++outN); DKM[id] = { items: DKG_ITEMS }; return dkMenuHtml(id, TXT.out).replace('<span class="dtm"', `<span class="dtm out-dd ${cls || ''}"`); };
        window.DTM = DTM;  window.dtmToggle = dtmToggle;  window.dtmRun = dtmRun;
        function deskLeave() { if (window.bndClose) bndClose(); if (window.closeCraft) closeCraft(); if (window.closeCalRoom) closeCalRoom(); if (window.closeBoothPlace) closeBoothPlace(); if (window.closeStickerShare) closeStickerShare(); if (window.closePostRoom) closePostRoom(); if (window.closeWorld) closeWorld(); if (window.closeTarotRoom) closeTarotRoom(); if (window.closeArcRoom) closeArcRoom(); if (window.closeAquaRoom) closeAquaRoom(); if (window.closeClawRoom) closeClawRoom(); if (window.closeStopRoom) closeStopRoom(); if (window.closeGacha && document.body.classList.contains('gacha-on')) closeGacha(); }      // 📅 달력(벽)에서 다른 곳으로 = 달력을 떠나요
        function deskGoRoom() {                                                  // 🚪 내 방 = 어디서든 내 방 문을 지나 책상으로 (도련 10-31 · 가게는 가게 연출 · 그 밖 = roomGo)
            dtmNext();                                                           // 🔽 돌아올 때마다 오른쪽 위 메뉴가 다음 것으로 (도련 11-01)
            if (window.shopSceneOn && shopSceneOn()) { shopSceneClose(); return; }
            if (window.roomGo) roomGo(deskLeave); else deskLeave();
        }
        window.deskLeave = deskLeave;  window.deskGoRoom = deskGoRoom;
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
           톡 = 📒 🧩 저장하지 않고 나가기 (정리 · 조립한 게 있으면 한 번 물어요 · 저장은 ✔ 완료 · 도련 11-15) · 📔 = 꾸미던 게 있으면 '이 기기에서만 이어서' [확인] 뒤 다이어리를 책상에 내려놓기 (밖 톡으로는 안 나가요 · 1219) · ⛔ 예전 🔑 잠금 스위치(dkLock)는 영구 삭제 */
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
            bg.innerHTML = `<div id="deskStage" class="desk-stage"><img class="desk-room" src="img/desk-wide.webp?v=c5a23de2b1" alt="" draggable="false">
                <div class="dk-diary" id="deskDiary" aria-hidden="true"></div>   <!-- 📔 기준점만 (권 그림 = .dk-vol · dkVolsPaint) -->
                <i class="desk-guide h"></i><i class="desk-guide v"></i>
                <div class="desk-tip" id="deskTip"></div></div>
                <div class="desk-top-r">${dkMenuHtml('deskTopMenu', '')}${dkMenuHtml('deskMoveMenu', TXT.out, 'deskShopGo')}</div>`;   // 🔽 ▾ 메뉴 둘 = 틀 하나 (dkMenuHtml · 🛠 책상 꾸미기 ▾ · 🚪 이동 ▾)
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
                if (o.kr) return;                                                // 🎀 다이어리에 단 악세사리 = 그 권이 그려요 (js/dykey.js · js/dyacc.js)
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
            delete o.kr; delete o.kx; delete o.ky; o.at = where; dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
            if (DK.edit && where === 'desk') { const el = document.querySelector(`#deskStage .desk-item[data-u="${u}"]`); if (el) deskSelect(el); }   // 놓은 소품을 바로 골라 줘요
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
            if (window.shopTryOn && shopTryOn()) throw shopTryErr();
            if (DK.partial && !(await dkOwnReady().catch(() => false))) throw new Error('own');   // 💤 먼저 가진 것 목록
            const id = 'made-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), o = { u: id, id, from: 'mine', p: 1, at: 'desk', x: m.x, y: m.y, mk: { n: m.name, w: m.w, h: m.h } };
            dkMadeCat(o); const C = dkColl(id); if (!C) throw new Error('coll');
            o.c = await collAdd(C, await dkSeal({ u: id, id, from: 'mine', mk: o.mk, img: m.img, got: Date.now() }), '', { id }); dkGot(o.c);
            DK.art[id] = m.img; o.lz = 99; DK.items.push(o);
            deskItemsRender(); const el = document.querySelector(`#deskStage .desk-item[data-u="${id}"]`), n = (DK.lzDone && el && DK.lzDone.get(el)) || 0; if (n > 0) o.lz = n; else delete o.lz;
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
        /* 📦 소품 보관함 창 */
        /* 🗂 보관함 종류 칸 (도련 10-27 · 드라이브 종류 폴더와 같은 이름 : 서랍장 · 시계 · 책꽂이 … · 많아져도 찾기 쉽게) : 가진 종류만 · [이름 개수] */
        const dkKinds = () => [...new Set(Object.keys(DESK_KINDS).concat(DESK_ITEMS.map(d => d.kind), DK.items.some(o => o.mk) ? [DK_MADE] : []))];   // 🪑 내가 만든 소품 (도련 12-28) · 🆕 새 종류도 (도련 11-06 · js/deskdef.js)
        const dkKindOf = o => (dkCat(o.id) || {}).kind || '';
        function dkTabs(list, key, fn) {                                          // → { html, kind, rows } · key = DK 에 기억할 칸 이름
            const have = dkKinds().filter(k => list.some(o => dkKindOf(o) === k));
            if (!have.includes(DK[key])) DK[key] = have[0] || '';
            const k = DK[key];
            return { kind: k, rows: list.filter(o => dkKindOf(o) === k),
                html: have.length ? have.map(x => `<button type="button" class="dk-tab${x === k ? ' on' : ''}" onclick="${fn}('${x}')">${dkKN(x)}<small>${list.filter(o => dkKindOf(o) === x).length}</small></button>`).join('') : '' };
        }
        /* 📦 왼쪽 = 큰 묶음 (js/deskdef.js DESK_GRP) → 누르면 그 묶음만 펼쳐져요 : 가진 종류만 (도련 12-31 시안 168) · DK.boxKind = 'all' · 'g:묶음' · 종류 */
        const dkBoxIn = (o, k) => k === 'all' || (k.startsWith('g:') ? dkGrpOf(dkKindOf(o)) === k.slice(2) : dkKindOf(o) === k);
        function deskBoxTab(k) { if (k === DK.boxKind && k.startsWith('g:')) k = 'all'; DK.boxKind = k; DK.boxSel = null; deskBoxRender(); requestAnimationFrame(() => deskBoxTabShow()); }
        function deskTrayTab(k) { DK.trayKind = k; deskEditPaint(); }
        /* 📦 소품함 = 게임 인벤토리 (도련 10-28 시안) : 위 = 종류 탭(소품 그림) · 칸 = 내 소품 (🪑 민트 = 책상 위 · 연핑크 = 보관 중 · 보라 = 고른 것)
           · 첫 칸 ⊘ = 그 종류를 책상에서 모두 넣기 · 아래 = 넣기 / 책상에 놓기 · 🗑 버리기 · 🏪 받기 · 💻 책상에서는 오른쪽에 떠서 책상을 보며 꺼내요 */
        const DK_BOX_MIN = 15;   // 3칸 × 5줄 (B : 왼쪽 목록 옆 · 도련 10-28)                                                    // 칸이 모자라 보이지 않게 빈칸을 채워요
        function deskBoxRender() {                                                // B : 왼쪽 = 종류 세로 목록(따로 스크롤) · 오른쪽 = 칸(따로 스크롤) · 도련 10-28
            const box = document.getElementById('deskBoxList'); if (!box) return;
            if (DK.partial) { const m = document.getElementById('deskBoxModal'); if (!m || !/flex|block/.test(m.style.display)) return; box.innerHTML = '<p class="iv-load" style="padding:40px 12px;text-align:center;color:#a07f8b;font-weight:800;">📦 소품함을 여는 중…</p>'; dkOwnReady().then(ok => { if (ok && !DK.partial) deskBoxRender(); }, () => {}); return; }   // 💤 처음 열 때 가진 것 목록을 읽어요
            const keep = box.querySelector('.iv-side'), sTop = keep ? keep.scrollTop : null, gTop = (box.querySelector('.iv-in') || {}).scrollTop || 0;
            const kinds = dkKinds().filter(k => k === DK_MADE || DESK_ITEMS.some(d => d.kind === k)), SK = window.dsBoxCells ? [['wallpaper', '벽지'], ['desktop', '책상판']] : [];   // 다른 칸처럼 글씨만 (도련 10-28)   // 🧱 🪵 = js/deskskin.js
            if (!DK.boxKind || (DK.boxKind !== 'all' && !DESK_GRP.some(g => 'g:' + g[0] === DK.boxKind) && !kinds.includes(DK.boxKind) && !SK.some(x => x[0] === DK.boxKind))) DK.boxKind = 'all';
            const HB = deskBagHold(), IT = HB && HB.u.size ? DK.items.filter(o => !HB.u.has(o.u)) : DK.items;   // 🛍️ 봉투 속 소품은 꺼낼 때까지 없어요
            const k = DK.boxKind, rows = IT.filter(o => dkBoxIn(o, k)), gOn = k === 'all' ? '' : k.startsWith('g:') ? k.slice(2) : dkGrpOf(k);
            if (DK.boxSel && !rows.some(o => o.u === DK.boxSel)) DK.boxSel = null;
            const tab = (kk, n, c, cls) => `<button type="button" class="iv-tab${kk === k ? ' on' : ''}${cls || ''}" onclick="deskBoxTab('${kk}')"><span>${n}</span><i>${c || ''}</i></button>`;
            const side = tab('all', '전체', IT.length, ' all') + DESK_GRP.map(([g, ic, n]) => {
                const L = g === 'base' ? SK.map(([kk, m]) => [kk, m, dsCount(kk)]) : kinds.filter(kk => dkGrpOf(kk) === g).map(kk => [kk, dkKN(kk), IT.filter(o => dkKindOf(o) === kk).length]);
                return tab('g:' + g, `${ic} ${n}`, L.reduce((a, x) => a + x[2], 0), ' grp' + (g === gOn ? ' op' : '')) + (g === gOn ? L.filter(x => x[2] || x[0] === k).map(x => tab(x[0], x[1], x[2], ' kid')).join('') : '');
            }).join('');   // ✨ 새 모습 (js/snap.js · 있을 때만)
            if (gOn === 'base') {                                       // 🧱 벽지 · 🪵 책상 : 톡 = 쓰기 · 🗑 버리기 (js/deskskin.js)
                const cs = k === 'g:base' ? SK.flatMap(x => dsBoxCells(x[0])) : dsBoxCells(k);
                box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${cs.join('')}${'<span class="iv-c empty"></span>'.repeat(Math.max(0, DK_BOX_MIN - cs.length))}</div>`
                    + `<div class="iv-name"><b>${k === 'g:base' ? '' : dsName(k)}</b><small>톡 = ${k === 'wallpaper' ? '벽 전체에 바르기' : k === 'g:base' ? '바꾸기' : '책상 바꾸기'}${DK.edit ? ' · ✔ 완성 때 저장' : ''}</small></div></div></div>`;
                const sd2 = box.querySelector('.iv-side'); if (sd2 && sTop != null) sd2.scrollTop = sTop;
                return;
            }
            const cells = rows.map(o => `<button type="button" class="iv-c ${o.at === 'desk' ? 'desk' : 'box'}${o.u === DK.boxSel ? ' sel' : ''}" title="${dkName(o)}" onclick="deskBoxPick('${o.u}')"><img${window.accKind && accKind(o.id) ? ' class="kr-ic"' : ''} src="${htmlEsc(window.accKind && accKind(o.id) && dkCat(o.id).pic || dkSrc(o))}" data-art-u="${o.u}" alt="" loading="lazy">${o.at === 'desk' ? '<em>🪑</em>' : ''}</button>`);
            const none = k === 'all' || !rows.length ? '' : `<button type="button" class="iv-c no" title="책상에서 모두 넣기" onclick="deskBoxAllIn()"><b>⊘</b></button>`;
            const fill = Math.max(0, DK_BOX_MIN - (none ? 1 : 0) - cells.length);
            const o = rows.find(x => x.u === DK.boxSel);
            const act = o ? (o.at === 'box' ? `<button type="button" class="btn primary" onclick="deskPut('${o.u}', 'desk')">🪑 책상에 놓기</button>` : `<button type="button" class="btn" onclick="deskPut('${o.u}', 'box')">📦 넣기</button>`)
                + `<button type="button" class="btn iv-del" onclick="deskDiscard('${o.u}')" aria-label="버리기">🗑</button>` : '';
            box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${none}${cells.join('')}${'<span class="iv-c empty"></span>'.repeat(fill)}</div>`
                + `<div class="iv-name">${o ? `<b>${dkName(o)}</b><small>${o.at === 'desk' ? '🪑 책상 위' : '📦 보관 중'}</small>` : rows.length ? '' : '<small>아직 없어요 · 🏪 기본상품점에서 받아요</small>'}</div>${o ? `<div class="iv-foot">${act}</div>` : ''}</div></div>`;
            const sd = box.querySelector('.iv-side'); if (sd && sTop != null) sd.scrollTop = sTop;   // 왼쪽 목록은 보던 자리 그대로
            const g = box.querySelector('.iv-in'); if (g && DK.boxSel) g.scrollTop = gTop;
        }
        window.deskBoxTabShow = deskBoxTabShow;
        function deskBoxTabShow() { const t = document.querySelector('#deskBoxList .iv-tab.on'), sd = t && t.closest('.iv-side'); if (!t || !sd) return; if (t.offsetTop < sd.scrollTop || t.offsetTop + t.offsetHeight > sd.scrollTop + sd.clientHeight) sd.scrollTop = t.offsetTop - sd.clientHeight / 2; }
        function deskBoxPick(u) { DK.boxSel = DK.boxSel === u ? null : u; deskBoxRender(); }
        function deskBoxAllIn() {                                                // ⊘ 이 종류를 책상에서 모두 보관함으로 (기능 소품은 그대로)
            const L = DK.items.filter(o => dkBoxIn(o, DK.boxKind) && o.at === 'desk' && !dkFnOf(o.u));
            if (!L.length) { if (window.showMsg) showMsg('책상 위에 넣을 수 있는 소품이 없어요.<br><small>기능이 연결된 소품은 🛠 책상 꾸미기에서 바꿔요</small>'); return; }
            L.forEach(o => { o.at = 'box'; delete o.kr; delete o.kx; delete o.ky; }); dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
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
              if (ok && VE && typeof prefSet === 'function') dkyPut(Object.assign(dkyMap(), VE));   /* 권마다 자리 */ dknPanel(false); dkyApply(); }
            document.documentElement.classList.remove('desk-edit'); dkSelPaint();
            deskItemsRender(); deskModeRender(); deskBoxRender();
        }
        /* 🏪 적용해보기 = 가상 빈 방 (도련 11-12 · 11-27 '가상틀에 책상만 가지고 오면 백업 · 저장 막기 · 되돌리기 안 해도 되잖아') : 샵에서 '쓰는 법 + 실제 크기'를 알고 받아요
             - 방 = 벽지 적용해보기와 같은 빈 방 하나 (js/deskskin.js dsRoom · 1920×1080 = 책상과 같은 크기 · 같은 맞춤) · 그 소품만 (📷 집게 사진 = 💡 전구줄과 함께)
             - 그림 = 책상과 같은 deskItemHtml · 기능 = 원래 함수 그대로 (dkItem 이 가상 소품도 찾아요 · 💡 불빛 · 🕰 시계 · 🎐 줄 · 🎀 테이프 칸 · 기계 창)
             - 가상 소품은 저장할 곳이 없어요 (dkPersist 가 건너뛰어요) · 내 책상 · 소품 목록은 그대로 · 닫으면 다 사라져요 */
        const DK_TRY_TIP = {
            app: '💿 컴퓨터에 끌어다 놓으면 설치돼요', computer: '💻 앱 카드를 설치하면 만들 수 있어요',
            tape: '🎀 테이프를 톡 하거나 끌어서 칸에 꽂아 보세요',
            machine: '✨ 기계를 톡 해서 만들어 보세요 (저장은 안 돼요)',
            peg: '📷 사진을 끌어 전구줄에 걸어 보세요',
            drawer: '🗄 서랍 · 문을 톡 해서 열어 보세요',
            view: '🧊 톡 해서 크게 보세요',                         // 한 줄 (도련 11-12 : 길면 안 읽어요)
            lights: '💡 줄 끝을 끌어 걸어 보세요',
            wall: '🧱 끌어서 벽에 걸어 보세요',
            flat: '🍭 책상 가운데 아래에 늘 깔려 있어요 (옮길 수 없어요)',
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
            const tip = c.view ? DK_TRY_TIP.view : c.hold === 'tape' ? DK_TRY_TIP.tape : (c.slots || []).length && !(c.can || []).length ? DK_TRY_TIP.drawer : (c.can || []).some(f => ['label', 'camera', 'print'].includes(f)) ? DK_TRY_TIP.machine : DK_TRY_TIP[c.kind] || (c.flat ? DK_TRY_TIP.flat : c.wall ? DK_TRY_TIP.wall : DK_TRY_TIP.desk);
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
            ['closeLabeler', 'closeDigicam', 'closeStickerPrinter', 'closeTablet'].forEach(f => { try { if (window[f]) window[f](); } catch (e) { console.warn(f, e); } });   // 🏪 시연에서 연 기계 · 태블릿도 같이 닫아요
            Object.keys(DK.art).forEach(u => { if (u.startsWith('try-')) delete DK.art[u]; });   // 🧹 시연 사진 = 메모리에서 지워요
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
                const v = dkDef(el).view; if (v && window.dvOpen) { dvOpen(v, el); return; }   // 🧊 3D 보기도 (도련 12-07 '상품점은 모든 상품이 체험 · 저장만 안 되게')
                const did = window.dcTap && dcTap(el, ev.clientX, ev.clientY);
                if (!did && window.dkTryDrawer && dkTryDrawer(el, ev.clientX, ev.clientY)) return;   // 🗄 서랍 · 문 = 톡 열고 · 다시 톡 닫고 (든 것 · 창 없음)
                if (window.dcTrialOpen) dcTrialOpen(el.dataset.u, did);
            };
            el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
        }
        function dkTrialUi(on, tip) {                                             // 쓰는 법 한 줄 (닫기 = 방 ✕ 하나)
            let b = document.getElementById('dkTry');
            if (!on) { if (b) b.remove(); return; }
            if (!b) { b = document.createElement('div'); b.id = 'dkTry'; b.className = 'dk-try'; document.body.appendChild(b); }
            b.innerHTML = `<div class="dk-try-tip">${tip}</div>`;               // 핵심 한 줄만
        }
        /* 🐠 어항 = 소품 종류 '어항' 또는 3D 보기 소품 (js/aquarium.js · 키우는 기록 o.aq = 배치.json) */
        const dkIsTank = c => !!c && (c.kind === '어항' || !!c.view);
        window.dkTanks = () => DK.items.filter(o => dkIsTank(dkCat(o.id)));
        window.dkCat = dkCat; window.dkPersist = dkPersist;
        /* 🎨 크게 뜨는 기계 모습 = 상품 폴더 (도련 12-10 '깃 = 기능 · 디자인은 상품공방') : 크게.* 그림 + 소품.mach 자리값 (화면 · 단추 · 나오는 곳 %)
           톡한 소품 → 내가 가진 것 → 샵 상품 순 · 그림이나 자리값이 없으면 null (짐작하지 않아요 · 상품공방 검수) · 🏷️ js/labeler.js · 🖨️ js/stickerprinter.js · 📷 js/digicam.js */
        function dkArtOf(el, f) {
            const ok = o => !!o && (o.can || []).includes(f) && !!o.big && !!o.mach && typeof o.mach === 'object';
            const t = el && el.dataset && el.dataset.id ? DK_CAT.get(el.dataset.id) : null; if (ok(t)) return t;
            return DK.items.map(o => DK_CAT.get(o.id)).find(ok) || DESK_ITEMS.find(ok) || null;
        }
        window.dkArtOf = dkArtOf;
        window.deskTrial = deskTrial;  window.deskTrialEnd = deskTrialEnd;  window.dkItem = dkItem;  window.dkTryItem = dkTryItem;
        window.dkTrialNoSave = () => { if (!DT.L) return false; if (window.showMsg) showMsg('🏪 적용해보기에서는 저장되지 않아요'); return true; };   // 🏷️📷🖨️ 기계가 만든 것 = 가상 빈 방에서는 만들어 보기만 (한 곳)
        /* 위 막대 (확정 가능 여부) · 아래 📦 보관함 줄 */
        /* 🖼 사진 넣은 소품 그림 (도련 10-28 · 12-04 색칠 영구 삭제 = 사진 넣기만) : 넣으면 책상에 미리 보여 주고 · 하단 ✔ 완료 때 파일에 저장 · ✕ 취소 = 처음 그림
             DK.artPend { u: 사진 넣은 그림 } · DK.artOld { u: 넣기 전 그림(없으면 null) }
             저장 = 소품 / 종류_상품번호-시각무작위.json 의 item = 🔐 { s: 암호 } → 열면 { u, id, from, img } · 🎁 처음 선물 소품은 처음 넣을 때 소품 폴더에 자기 파일이 생겨요 · 배치.json 엔 p: 1 만 (그림은 그 파일 · dkArtLoad) */
        async function dkArtSave(o, url) {
            if (window.shopTryOn && shopTryOn()) { DK.art[o.u] = url; dkArtPaint(o.u); return; }   // 🏪 시연 = 그림은 메모리에만 (닫으면 지워요 · deskTrialEnd)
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
        window.dkArtDraft = dkArtDraft;  window.dkArtSave = dkArtSave;
        function deskEditPaint() {
            dkSnapBtn();
            const bar = document.getElementById('deskEditBar'), tray = document.getElementById('deskEditTray'); if (!bar || !tray) return;
            if (!DK.edit) return;
            const all = DK.items.filter(o => o.at === 'box'), T = dkTabs(all, 'trayKind', 'deskTrayTab'), L = T.rows;
            tray.innerHTML = (T.html ? `<div class="dk-tabs dke-tabs"><b class="dke-tt">📦 보관함</b>${T.html}</div>` : '') + `<div class="dke-row">${T.html ? '' : '<b class="dke-tt">📦 보관함</b>'}` + (L.length ? L.map(o => `<button type="button" class="dke-it" onclick="deskPut('${o.u}', 'desk')" title="책상에 놓기"><img src="${htmlEsc(dkSrc(o))}" data-art-u="${o.u}" alt=""><small>${dkName(o)}</small></button>`).join('') : '<small class="dke-none">비어 있어요 · 소품을 고르고 📦 넣기</small>')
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
           - 벽에 건 것 < 깔개 < 🗄 가구(js/deskdef.js DESK_KINDS furn · 도련 12-04) < 그 외 소품 · 다이어리 (같은 층끼리는 바닥이 아래일수록 앞 · 가구 · 선반 위에 올린 소품도 소품 층) · 소품 위에 올린 것 = 그 소품 바로 앞 (같은 면 위끼리는 바닥 순서)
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
        function dkLayers() {
            const stg = document.getElementById('deskStage'); if (!stg) return;
            dkMatFollow(stg);
            const items = [...stg.querySelectorAll('.desk-item, .dk-vol')], dy = null, surfs = deskSurfs(null);   // 📔 다이어리 권도 소품처럼 (안 · 위 · 바닥 순서)
            const bot = el => parseFloat(el.style.top) + parseFloat(el.style.height);
            const par = new Map();                                                // 무엇의 [안 'in' | 위 'on'] 인지
            items.forEach(el => { const b = dkItemBox(el); if (b) { par.set(el, { el: b, k: 'in' }); return; } const on = deskOn(el, surfs); if (on) par.set(el, { el: on.el, k: 'on' }); });
            const st = null;
            const keyMemo = new Map(), bOf = el => el === dy ? st.y : bot(el);
            const lay = el => el.classList.contains('wall') ? -1 : el.classList.contains('flat') ? -.5 : dkKindFurn(dkDef(el).kind) ? 0 : .5;   // 층 : 벽 < 🍭 깔개(flat · 책상 위 모든 것 밑) < 🗄 가구 < 그 외 소품 · 다이어리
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
        function deskItemHtml(it, p) {
            const st = `left:${p.x}px;top:${p.y}px;width:${it.w}px;height:${it.h}px`, cls = 'desk-item' + (it.wall ? ' wall' : '') + (it.flat ? ' flat' : '') + (p.fl && dkFlipOk(it) ? ' dk-fl' : '');   // ↔ 좌우 바꾼 소품 (그림만 · 바늘은 그대로)
            let over = '';
            if (it.clock && it.hands && (it.can || []).includes('clock')) {          // 🕰 바늘 = 상품 바늘.svg (도련 12-10 · 12시를 보는 .hr 시침 · .mn 분침 · .sc 초침 · 가운데 0,0) → 지금 시각으로 돌려요 (deskTick)
                const c = it.clock, d = c.r * 2, hh = d * it.w / it.h;
                over = `<span class="dk-hands" data-src="${htmlEsc(it.hands)}" aria-hidden="true" style="left:${c.cx}%;top:${c.cy}%;width:${d}%;height:${hh}%"></span>`;
            }
            const lt = it.lcdText;                                                   // 🔢 숫자 화면 글씨 = 상품 소품.lcdText { font, size, color, glow } (도련 12-10)
            if (it.lcd && lt && lt.color && +lt.size > 0) { const [l, t, r, b] = it.lcd; over = `<span class="dk-lcd" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%"><b style="font-family:${htmlEsc(String(lt.font || 'Jua'))}, sans-serif;font-size:${+lt.size}px;color:${htmlEsc(String(lt.color))};text-shadow:${lt.glow ? '0 0 6px ' + htmlEsc(String(lt.glow)) : 'none'}"></b></span>`; }
            if ((it.can || []).includes('pad')) { const [l, t, r, b] = Array.isArray(it.scr) && it.scr.length === 4 ? it.scr : [3.8, 4.7, 96.3, 75.7]; over += `<span class="dk-pad" style="left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%;--pi:${(it.w * (r - l) / 1000).toFixed(1)}px"><b></b>${(p.app || []).length ? `<span>${p.app.map(k => `<i class="a-${htmlEsc(k)}">${window.tbIcon ? tbIcon(k) : ''}</i>`).join('')}</span>` : ''}</span>`; }   // 💻 컴퓨터 홈 화면 (작게 · 시계 · 설치한 앱 · js/tablet.js)
            return `<div class="${cls}" data-id="${it.id}" data-u="${p.u || it.id}" role="img" aria-label="${it.name}" style="${st}"><img src="${htmlEsc((p.u && DK.art[p.u]) || it.src)}" alt="" draggable="false" crossorigin="anonymous">${over}</div>`;
        }
        /* 🕰 ⏰ 시계는 지금 시각 (1초마다 · 책상이 보일 때만) */
        function deskTick() {
            if (UI.menu()) return;
            const n = new Date(), h = n.getHours(), m = n.getMinutes(), sec = n.getSeconds();
            document.querySelectorAll('#deskStage .dk-hands, .ds-try-st .dk-hands').forEach(sp => {
                if (sp.dataset.art !== sp.dataset.src) { if (!sp.dataset.ld) { sp.dataset.ld = 1; artInto(sp, sp.dataset.src).then(() => { delete sp.dataset.ld; }); } return; }   // 🎨 바늘 그림을 받은 뒤
                const set = (c, a) => sp.querySelectorAll('.' + c).forEach(e => e.setAttribute('transform', `rotate(${a})`));
                set('hr', (h % 12) * 30 + m * .5); set('mn', m * 6 + sec * .1); set('sc', sec * 6);
            });
            document.querySelectorAll('#deskStage .dk-pad > b, .ds-try-st .dk-pad > b').forEach(b => { b.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); });   // 💻 컴퓨터 시계
            document.querySelectorAll('#deskStage .dk-lcd b, .ds-try-st .dk-lcd b').forEach(b => { b.innerHTML = `${h % 12 || 12}<i${sec % 2 ? ' class="off"' : ''}>:</i>${String(m).padStart(2, '0')}<small>${h < 12 ? 'AM' : 'PM'}</small>`; });   // 12시간 (21시 → 9 PM · 도련 10-26)
        }
        setInterval(deskTick, 1000);
        /* 📔 봉투에서 꺼내 놓은 권은 겹친 소품보다 앞에 (도련 10-31 : 소품 뒤에 숨었어요) · ⬆ 앞으로(dkvLayer)와 같은 방법 = 겹친 것만 세어 맨 앞 */
        function dkvFront(id) {
            const put = lz => { const M = dkyMap(); M[id] = Object.assign({}, dkyPosOf(id)); if (lz) M[id].lz = lz; else delete M[id].lz; if (typeof prefSet === 'function') dkyPut(M); dkLayers(); };
            put(99);
            const el = document.querySelector(`#deskStage .dk-vol[data-b="${id}"]`);
            put((DK.lzDone && el && DK.lzDone.get(el)) || 0);
        }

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
        function deskOpenDiary(room) {                                            // room = 'room' : 로그인하면 떠 있는 것 (방이 보여요) · 없으면 = 📔 다이어리모드 (책상판 바탕)
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkup', { win: [innerWidth, innerHeight], book: window.dyyBookId ? dyyBookId() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-' }); }   // 🧾 다이어리 떠오르기 (누가 불렀는지 · 1327 크기 바뀜 찾기)
            if (deskAnim || !w || H.classList.contains('desk-show')) { if (!deskAnim) dkSeatDone(); return; }
            deskAnim = true; deskSelect(null); DK.wood = false;
            if (window.dsUnderPaint) dsUnderPaint();                              // 📖 다이어리 바탕 = 🪵 책상판 무늬 / 🌈 배경지 (도련 11-12 · js/deskskin.js)
            H.classList.add('desk-show');                                         // 📖 접힌 채 떠 있는 동안은 책상이 보여요 · 표지를 펼치면 바탕 (dkBgSync) · 로그인 뒤 처음은 늘 접힌 채 (isCoverOpen = false) · 그 뒤로는 내려놓은 모양 그대로
            if (typeof refreshLayout === 'function') refreshLayout();             // 📐 떠오르기 전에 크기 · 펼침면을 지금 화면(하단 메뉴 포함)에 맞춰요 (숨어 있는 동안 맞춘 크기로 크게 떴다가 줄던 것 · 도련 10-28)
            H.classList.add('dk-landing'); requestAnimationFrame(() => requestAnimationFrame(() => H.classList.remove('dk-landing')));   // 화면 도구(안내 쪽지 · 핀셋)는 떠오르며 스르르
            if (room !== 'room' && window.ckHandIn) ckHandIn();                   // 🧥 꺼내 둔 커버도 같이 떠올라요 (js/dycase.js)
            const a = dkDiaryFly(w, false);                                       // 책상 위 그 권 그림(.dk-vol.cur)에서 떠올라요 (그 그림은 desk-show 동안 숨어요)
            if (room !== 'room') dkWoodIn();
            a.onfinish = a.oncancel = () => { w.style.transformOrigin = '';
                deskAnim = false; DK.wood = room !== 'room'; H.classList.remove('dk-bgrev'); H.style.removeProperty('--dk-open'); dkBgSync(); dkSeatDone();
                if (window.dkCvIn) dkCvIn();                                      // 📕 표지가 보이는 채로 가만히 (도련 12-30 · 저절로 펼치기 영구 삭제) · 꾸밀 수 있는 표지면 바로 꾸며요 (js/skins.js)
            };
        }
        /* 📔 떠오르는 동안 책상이 스르르 걷히고 책상판 바탕이 깔려요 (css html.dk-bgrev · 표지를 넘길 때와 같은 길) */
        function dkWoodIn() {
            const H = document.documentElement; if (calmMotion()) return;
            const t0 = performance.now(); H.style.setProperty('--dk-open', '0'); H.classList.add('dk-bgrev');
            const f = t => { if (!deskAnim || !H.classList.contains('dk-bgrev')) return; H.style.setProperty('--dk-open', Math.max(0, Math.min(1, (t - t0) / 600)).toFixed(3)); requestAnimationFrame(f); };
            requestAnimationFrame(f);
        }
        function deskCloseDiary() {
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) diag('dkdown', { win: [innerWidth, innerHeight] });   // 🧾 다이어리 내려앉기 (누가 불렀는지 · 1327)
            if (deskAnim || !w || !H.classList.contains('desk-show')) return;
            if (window.dkwFloatAll) dkwFloatAll();                                // ✋ 페이지 위 문구 · 손에 든 필기구 = 그 자리에서 공중에 떠요 (다이어리 따로 · 상품 따로 · 도련 11-11)
            if (window.penRest) penRest();                                        // ✏️ 든 필기구는 페이지에 놓고 쓴 것은 붙여요 (도련 11-03 · 손에 든 채 접히지 않게)
            if (typeof turn !== 'undefined' && turn) return;                      // 넘기는 중에는 그대로
            if (window.dkCvOut) dkCvOut();                                        // 📕 표지를 꾸미던 중 = 덮인 겉표지로 (그대로 내려앉아요)
            DK.wood = false;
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
            if (window.ckHandOut) ckHandOut();                                    // 🧥 옆에 둔 커버도 책상으로
            if (window.accOut) accOut();                                          // 🎗️ 옆에 둔 밴드도 책상으로 (js/dyacc.js)
            const a = dkDiaryFly(w, true);                                        // 🪂 떠오르기를 그대로 거꾸로 (도련 11-13)
            a.onfinish = () => { H.classList.remove('desk-show', 'dk-landing', 'dk-bgon'); a.cancel(); w.style.transformOrigin = ''; deskAnim = false; };
        }
        /* 📖 책상 대신 바탕 (도련 11-12) : 다이어리가 떠 있고(desk-show) 표지를 펼쳤을 때만 (html.dk-bgon · css/style.css) · 로그인 뒤 접힌 채 떠 있으면 책상이 보여요
           도련 12-30 : 책상의 다이어리를 톡 = 떠오르며 바로 바탕 (DK.wood) · 표지는 덮인 채
           부르는 곳 = js/page.js refreshLayout (표지 펼치기 · 덮기 · 그 밖 모두) · 떠오르기 끝 */
        function dkBgSync() { const H = document.documentElement; H.classList.toggle('dk-bgon', UI.desk() && H.classList.contains('desk-show') && !H.classList.contains('dk-landing') && (DK.wood = !!DK.wood || (isCoverOpen && !(window.dkCvUp && dkCvUp())))); if (window.ckSync) ckSync(); if (window.accSync) accSync(); }
        window.dkBgSync = dkBgSync;
        function dkFoldShut() {                                                   // 겉표지로 덮어요 (다시 펴면 밀어서 열기부터)
            if (!dkOpenNow()) return;
            isCoverOpen = false; selectedElement = null;
            const ip = document.getElementById('innerPage'), cp = document.getElementById('coverPage');
            if (ip) ip.style.display = 'none'; if (cp) cp.style.display = '';
            if (typeof refreshLayout === 'function') refreshLayout();
            if (typeof updateTextPanel === 'function') updateTextPanel();
        }
        /* 📐 책상 크기 (도련 11-19 · 아이패드에서 양옆 소품이 잘렸어요) : 소품 = 화면 안에 다 들어오게 (contain · 좁은 화면은 조금 작게) · 방 그림 = 화면 꽉 (cover)
           소품 자리는 늘 1920×1080 그림 기준으로 저장 → PC 에서 넓게 놓으면 패드에선 좁혀 보이고 · 패드에서 놓으면 PC 에선 넓게 · 크기는 가로세로 같은 비율
           방 그림은 책상 맨 아래 끝을 화면 맨 아래에 맞춰요 (도련 12-29 '화면 밑에서부터') → 아이패드도 벽 · 책상 · 앞판 비율이 컴퓨터와 같아요 (예전 = 뒤쪽 선 기준으로 키워 앞판이 밀려나고 벽만 넓었어요)
             소품 무대는 책상 뒤쪽 선(DESK_EDGE.back)이 방 그림의 뒤쪽 선과 만나게 같이 올려요 → 책상 위 소품은 책상 위에 · 벽 소품은 벽에 (화면이 옆으로 긴 컴퓨터 창은 위가 안 잘리게 그대로)
           세운 아이패드처럼 아주 좁으면 너무 작아지지 않게 DESK_MIN 까지만 줄이고 · 나머지는 deskKeepIn 이 화면 안쪽으로 당겨 보여 줘요 */
        const DESK_MIN = .62;
        function deskFit() {
            const st = document.getElementById('deskStage'); if (!st) return;
            const W = innerWidth, H = innerHeight, cv = Math.max(W / DESK_W, H / DESK_H), s = Math.max(Math.min(W / DESK_W, H / DESK_H), cv * DESK_MIN);
            const tx = (W - DESK_W * s) / 2, ox = DESK_W / 2, oy = DESK_EDGE.back, ty = Math.max(0, H - (DESK_H - oy) * cv - oy * s);
            const x0 = -tx / s, y0 = -ty / s, x1 = (W - tx) / s, y1 = (H - ty) / s, k = cv / s;
            DK.s = s; DK.ty = ty; DK.bs = cv; st.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; st.style.setProperty('--dk-inv', (1 / s).toFixed(3));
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
            const v = dkDef(el).view; if (v && window.dvOpen) { if (dkIsTank(dkDef(el)) && window.aqView && aqView(el, v)) return; dvOpen(v, el); return; }   // 🧊 크게 3D 보기 (🐠 어항 · js/deskview.js)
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
                if (!DK.edit && window.appGrab && dkDef(el).kind === 'app') { appGrab(ev, el); return; }   // 💿 앱 카드 = 평소에도 끌어서 컴퓨터 · 서랍에 (js/deskapp.js)
                if (!DK.edit && window.accGrab && accKind((DK.items.find(i => i.u === el.dataset.u) || {}).id)) { accGrab(ev, el, el.dataset.u); return; }   // 🎀 악세사리 = 평소에도 끌어서 다이어리 · 서랍에 (js/dyacc.js)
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
                if (el.classList.contains('flat')) return;                       // 🍭 깔개는 끌어도 안 움직여요 (늘 상품 처음 자리 · dkMatFollow)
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
            const st = document.getElementById('deskStage'), top0 = st ? -DK.ty / DK.s : 0;   // 화면에 보이는 맨 위 (그림 px)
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
        /* ↔ 돌릴 수 있는 소품 = 기능 turn (스탠드 · js/deskdef.js · 뒤집기가 아니에요 · 불빛도 돌린 쪽으로) */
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
            if (dkBagOn()) { dkbTrayOpen(u, s); return; }                         // 🛍️ 봉투를 열어 둔 채 = 빈 서랍 그대로 (끌어다 넣어요 · js/deskdrawer.js)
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
        const deskStart = () => window.PROD_LIST ? PROD_LIST.then(ok => { if (ok) deskBuild(); }) : deskBuild();   // 🚪 처음 기기 = 상품 목록이 오면 (js/prod.js PROD_LIST)
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', deskStart); else deskStart();
        /* 📔 로그인하면 늘 다이어리 겉표지가 떠요 (도련 10-31) : 처음 온 다꾸러 = 기본 다이어리 · 쓰던 다꾸러 = 마지막으로 고른 다이어리 (도련 12-30 · 예전 = 마지막으로 다꾸한 것)
           js/drive.js postLoginTasks 끝에서 (구글 · 이 브라우저 모두) */
        function deskLoginShow() {
            if (UI.menu() || !document.getElementById('deskStage')) return;
            setTimeout(() => {                                                    // 로그인 문이 걷힌 뒤 (권 목록도 다 읽은 뒤)
                const gf = window.dkGiftFloat;                                    // 🎁
                if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkfloat', { gf: gf === undefined ? '-' : gf, book: window.dyyBookId ? dyyBookId() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-', key: prefGet('diary_type', 'malang_diary_type') || '' }); }   // 🧾 로그인 뒤 띄우기 (도련 11-19) 처음 온 날 = 상품공방 '처음받기' 다이어리가 떠요 (도련 12-30 · '' = 처음 받는 다이어리가 없어요 · 'pg' = 페이지 다이어리가 받고 나서 떠요)
                if (gf !== undefined) { if (gf !== 'pg') window.dkGiftFloat = undefined; dkDeskBooks(); if (gf && gf !== 'pg') requestAnimationFrame(() => deskOpenDiary('room')); return; }
                if (!dkyCur()) return;                                      // 📔 가진 다이어리가 없으면 띄우지 않아요 (도련 2027-01-01)
                requestAnimationFrame(() => deskOpenDiary('room'));                     // 이미 떠 있으면 그대로 (권만 바뀌어요)
            }, 350);
        }
        window.deskLoginShow = deskLoginShow;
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
        window.deskSnapToggle = deskSnapToggle;  window.deskOpenDiary = deskOpenDiary;  window.deskCloseDiary = deskCloseDiary;  // 💾 임시보관 페이지로 가기 (js/pagedone.js)
        window.deskTipAct = deskTipAct;  window.deskPut = deskPut;  window.deskDiscard = deskDiscard;  window.deskGive = deskGive;  window.deskReceive = deskReceive;  window.deskBoxPick = deskBoxPick;  window.deskBoxAllIn = deskBoxAllIn;  window.deskBoxTab = deskBoxTab;  window.deskTrayTab = deskTrayTab;  window.deskShopList = deskShopList;  window.deskBoxOpen = deskBoxOpen;  window.deskBoxRender = deskBoxRender;
        window.deskFnPick = deskFnPick;  window.deskEditOpen = deskEditOpen;  window.deskEditEnd = deskEditEnd;  window.deskEditShop = deskEditShop;
        window.deskTapAt = deskTapAt;  window.deskModeRender = deskModeRender;
