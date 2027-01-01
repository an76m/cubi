/* 말랑달콤 다이어리 - js/deskitem.js
   🧁 책상 소품 정보 : 상품을 소품으로 · 그림 굽기 · 다이어리 밑 깔개
   쓰는 부품 : deskown · deskdef · deskdrawer · pref · prod */

/* 🪑 책상 꾸미기 (도련 10-26 · 💻 PC · 아이패드만 = html.desk-on · 📱 폰은 없어요)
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
       소품 / 🔐 목록1.json … 'diary_desk_own' [{u: 하나하나 id, id: 소품, c: 받은 것 파일 id, g · p · cs · tag}] (가진 것 전부 · 💤 dkOwnReady) · 📍 배치.json 'diary_desk_pos' {u: {x, y, lz, fl, lp, lb, on}} (책상 위에 놓인 것만) · ⚙ 책상설정.json 'diary_desk_fn' {기능: u} (js/drvkey.js DESK_FILE_KEYS · 게스트는 이 기기 · 도련 11-06)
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
        const dkItem = u => DK.items.find(x => x.u === u) || null;              // 지금 책상의 그 소품 (u = 하나하나 번호)
        const dkElOf = u => u ? document.querySelector(`#deskStage .desk-item[data-u="${CSS.escape(u)}"]`) : null;   // 책상 위 그 소품 (u = 하나하나 번호)
        const dkUnder = (x, y) => document.elementsFromPoint(x, y).filter(e => !e.closest('.dkm-ghost'));   // 그 자리 아래 (끌고 있는 그림은 빼고)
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
        const dkFresh = () => ({ s: 1, sel: null, zone: null, snap: dkGet(DK_SNAP, true), base: {}, items: [], seen: '', art: {} });   // 빈 책상 (🏪 적용해보기 = 이것으로 바꿔 끼워요 · js/desktry.js)
        const DK = dkFresh();   // art = 🖼 사진 넣은 그림 {u: 그림} (종류 폴더 파일에서 읽어 둔 것)   // base = 저장한 자리 (화면이 좁아 당겨 보여 줘도 그대로)
        const dkIsTank = c => !!c && (c.kind === '어항' || !!c.view);           // 🐠 어항 = 소품 종류 '어항' 또는 3D 보기 소품 (js/aquarium.js)
        window.dkTanks = () => DK.items.filter(o => dkIsTank(dkCat(o.id)));
        /* 🎨 크게 뜨는 기계 모습 = 상품 폴더 (도련 12-10 '깃 = 기능 · 디자인은 상품공방') : 크게.* 그림 + 소품.mach 자리값 (화면 · 단추 · 나오는 곳 %)
           톡한 소품 → 내가 가진 것 → 샵 상품 순 · 그림이나 자리값이 없으면 null (짐작하지 않아요 · 상품공방 검수) · 🏷️ js/labeler.js · 🖨️ js/stickerprinter.js · 📷 js/digicam.js */
        function dkArtOf(el, f) {
            const ok = o => !!o && (o.can || []).includes(f) && !!o.big && !!o.mach && typeof o.mach === 'object';
            const t = el && el.dataset && el.dataset.id ? DK_CAT.get(el.dataset.id) : null; if (ok(t)) return t;
            return DK.items.map(o => DK_CAT.get(o.id)).find(ok) || DESK_ITEMS.find(ok) || null;
        }
        window.dkCat = dkCat; window.dkItem = dkItem; window.dkArtOf = dkArtOf;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskitem'] = true;
