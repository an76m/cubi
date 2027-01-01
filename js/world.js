/* 말랑달콤 다이어리 - js/world.js
   🌳 말랑 광장 = 👭 말랑달콤 다꾸러 모임터 (도련 11-02 · 임시 2.5D 월드)
   쓰는 부품 : deskmenu · resident · fphone · features · shopscene · drive · pref
   - 이동 창 · 카페 창의 '👭 말랑달콤 다꾸러 모임터' 칸 (data-place="world" · 네이버 카페 링크 대신)
   - 🗺 맵 두 장 (도련 12-11 '오프라인 이동 · 온라인 이동') : 🏠 메뉴 이동 = 아무것도 없는 평지 + 메뉴 건물 (12-14 = 도련이 준 그림 한 장 · img/world/street.webp · MAPS.street · 서버 없이 걷는 연출)
       👭 다꾸러 모임터 = 메뉴 건물 없이 가운데 분수 광장 + 둘레 공원 (img/world/park.webp · MAPS.park · 아래 길 끝에서 걸어 올라와 분수 앞 · 서버) · useMap
   - 🏙 말랑 거리 (도련 12-10) : SVG 로 그린 맵을 WebP 한 장으로 구웠어요
       사람이 뒤로 지나갈 수 있는 소품 (나무 · 분수 · 가로등 · 벤치 · 수레 · 매표소 …) = 같은 그림의 조각 (img/world/street-front.webp) → 사람 앞에 있을 때만 다시 그려요 (아래쪽이 앞 · y 순서)
       땅은 마름모 칸 (u · v) · 거리 그림 1px = 광장 좌표 1.6 (서버 plaza.js 의 2400 × 1600 그대로) · 못 지나가는 곳 = ST.blk (가게 · 소품 · 꽃밭 · 분수)
       그림 원본 = 도구/AI도구/말랑거리 (street.py → bake.py → 넣기.py 로 다시 굽기)
   - 캐릭터 = 인형방의 내 첫 인형 (없으면 기본 마네킹) · 이름표 = 내 닉네임(없으면 인형 이름) · 왼쪽으로 가면 뒤집기 · 걸을 때 콩콩
   - 움직이기 : 💻 방향키 · WASD · 땅 클릭 / 📱 왼쪽 아래 조이스틱 · 땅 톡 · Enter = 말하기 칸
   - 👭 같이 걷기 (2단계 · 도련 11-02) : 광장 (도구/말랑달콤서버 plaza.js · Cloudflare Durable Objects) 에 WebSocket 으로
       WORLD_URL 이 비어 있으면 = 예전처럼 혼자 걷기 (말풍선 나만)
       🔒 로그인한 다꾸러만 (게스트 · 이 브라우저 저장 = 못 들어와요) · 광장은 방 하나 · 100명까지 (도련 11-09 · 꽉 차면 '광장이 꽉 찼어요')
       보내는 것 : 내 이름 · 인형 그림(작은 그림 한 장) · 위치(움직일 때 1초에 6번쯤) · 말풍선(60자)
       말풍선은 서버에 저장하지 않아요 · 걸러내기 없음 (도련 11-02 : 분위기를 보고 하나씩)
   - 🧭 아끼는 방식 (도련 11-06) : 위치를 1초에 6번 보내던 것 → '가는 곳'이 바뀔 때만 go { x, y, tx, ty, s, f } (땅 톡 = 목적지 · 방향키 · 조이스틱 = 방향이 바뀔 때 · 걷는 중엔 1.5초마다 한 번 맞추기)
       다른 다꾸러는 각자 화면에서 그 목적지로 걸어가요 (못 지나가는 곳도 똑같이) · 무료 한도 · 집 업로드를 몇십 배 아껴요
       인형 그림은 키 96px 작은 그림 (9KB 까지) · 묶음 b { m: [[id, x, y, tx, ty, s, f] …] } 도 받아요 (집 PC 서버)
   - 🎉 이벤트 광장 (도련 11-06) : openWorld({ url, name }) = 그 서버로 (집 PC + Cloudflare Tunnel · 도구/광장서버_집PC) · 입구는 notice.json 'ev' (js/service.js evPaint)
       서버가 looks (이벤트옷 그림 주소) 를 주면 인형 대신 그 옷 (l = 몇 번 옷) · 나가면 내 인형으로 돌아와요
   - 👭 광장 옵션 (도련 12-10 · 장소 창 맨 위 · wdOptsPaint) : 🏷 닉네임 보이기 | 숨기기 (malang_wd_hide) · 🎀 인형돌 내 인형 | 임시 인형돌 (malang_wd_doll · 처음엔 모두 임시) · 🚫 차단한 사람 표시 켜기 | 끄기 (malang_wd_blkmark)
       🎀 임시 인형돌 = 분홍 원피스 · 갈색 머리 여자 아이 하나 (TMP_SVG · 말랑 거리 시안 캐릭터) · 그림이 없는 다꾸러도 이 모습
   - 🚫 광장 차단 (도련 12-10) : 사람 톡 → 🚫 차단 · 🔓 차단 풀기 (피처폰과 같은 차단 목록 · window.blkAdd) → me 의 bl 로 서버에 (plaza.js view)
       나를 차단한 사람에게 나는 = 이름 없이 + 임시 인형돌 · 내가 차단한 사람 = 이름표에 🚫 (나만 · 이름을 숨겨도) · 서로 말풍선 안 보여요 · 🎉 이벤트 광장(집 PC)은 아직 차단 없음
   - 닫기 없음 = 오른쪽 위 '이동' (다른 장소처럼) · Esc = 내 방
   - 🚶 걸어서 가기 (도련 12-10) : 장소 창에서 가게를 고르면 = 거리에서 내 인형이 그 가게 문까지 걸어가서 → 들어가요 (그 가게 화면)
       출발 = 지금 있는 가게 문 앞 · 광장이면 지금 자리 · 그 밖 (내 방 · 달력 …) = 🏠 화면 아래에서 올라와요 (앞 길 끝 · 도련 12-10 대문 없이) · 🚪 내 방 = 그 길로 걸어가 화면 아래로 내려가서 책상
       👭 모임터 = 광장 가운데 분수 앞까지 걸어가서 멈춰요 (그다음은 평소 광장 · 같이 걷기)
       혼자 걸어요 (서버 연결 없음 · 로그인 없이도) · 길 찾기 = 마름모 칸 0.25 격자 A* · 2초 안 · 화면 톡 · Esc = 바로 도착
       칸 = index.html #moveModal 칸의 data-walk (가게 문 = ST.doors · 집 · 광장 = ST.home) · 📱 폰 (하단 메뉴) 은 예전처럼 바로 */
    (function () {
        const WORLD_URL = MALANG_SERVER + '/plaza';                                                   // 🌐 광장 = 말랑달콤 서버 /plaza (도련 12-09 '서버 하나로' · 예전 malang-world)
        const W = 2400, H = 1600;
        const SPEED = 170, CH_H = 88, SAY_MAX = 60, SAY_MS = 7000;  // 걷는 빠르기 (광장 px / 초) · 인형 키 · 발 둘레 · 말풍선 글자 · 보이는 시간
        /* 🖼 12-14 도련 '외출 그림이 커요 → 1920×1080' : 거리 그림 = 1588×1080 (비율 그대로 · 1920×1080 안 · rs 1.08) · 👭 모임터는 원래 크기 그대로 (도련 12-14 '사람이 많이 모이는 곳이라 커야 해' = 1805 뒤 되돌림)
        /* 🏙 거리 자료 (도구/AI도구/말랑거리 가 만들어요) : 거리 그림 크기 · 마름모 원점 · 조각 배율 rs · occ = [앞뒤 순서 u+v, x, y, w, h, 조각 sx, sy, sw, sh] · blk = 못 지나가는 곳 ['c', u, v, r] · ['box', u0, v0, u1, v1] · lamps = 꼬마전구 가로등 머리 */
        const MAPS = {};   // 🗺 맵 두 장 (도련 12-11) : 🏠 street = 메뉴 이동 (평지 + 메뉴 건물 · 서버 없이 걸어가는 연출) · 👭 park = 다꾸러 모임터 (가운데 분수 광장 + 공원 · 서버)
        MAPS.street = {"w":1470,"h":1000,"ox":734.7,"oy":333.4,"tw":32,"th":16.49,"rs":1.08,"wb":[0.25,17.85],"occ":[],"blk":[],"lamps":[],"doors":{"shop":[3.3,0.6],"booth":[7.4,0.6],"share":[10.4,0.6],"gacha":[13.9,0.6],"tarot":[17.4,0.6],"resident":[0.6,3.5],"trip":[0.6,7.4],"aqua":[0.6,10.4],"claw":[0.6,13.7],"pet":[0.6,17.4]},"home":{"out":[16.6,16.6],"plaza":[14.4,14.4]}};   // 🖼 12-14 도련 그림 한 장 (픽셀 거리 · 말랑거리 도구로 굽지 않아요 · 앞 조각 없음 · 칸 18.1 × 18.1 · 우체통 · 10초 맞추기 · 인형돌 공방은 건물이 없어 문 없음 = 걷지 않고 바로 열려요)
        MAPS.park = {"w":1470,"h":1000,"ox":735,"oy":262,"rs":3,"occ":[[4.5,763,260,67,77,0,0,201,231],[4.7,635,264,67,77,203,0,201,231],[6.2,816,344,29,22,406,0,87,66],[6.4,617,347,29,22,495,0,87,66],[7.4,866,315,61,68,584,0,183,204],[7.8,533,322,61,68,769,0,183,204],[9.8,813,383,52,47,954,0,156,141],[10.4,946,355,67,77,1112,0,201,231],[10.6,453,358,67,77,1315,0,201,231],[10.9,650,401,52,47,1518,0,156,141],[10.9,768,401,52,47,1676,0,156,141],[12.7,1017,448,29,22,1834,0,87,66],[12.9,416,451,29,22,1923,0,87,66],[13.4,490,441,52,47,0,233,156,141],[14.25,904,457,106,61,158,233,318,183],[15.2,1104,488,29,22,478,233,87,66],[15.4,329,491,29,22,567,233,87,66],[15.45,428,479,93,55,656,233,279,165],[16.3,842,498,22,28,937,233,66,84],[17.3,236,474,61,68,1005,233,183,204],[17.5,1183,477,61,68,1190,233,183,204],[19.1,499,490,71,81,1375,233,213,243],[19.2,929,501,63,71,1590,233,189,213],[19.2,727,511,16,61,1781,233,48,183],[19.85,290,548,99,58,0,478,297,174],[19.85,1080,548,99,58,299,478,297,174],[20.2,1272,512,67,77,598,478,201,231],[20.4,811,475,170,150,801,478,510,450],[20.4,127,515,67,77,1313,478,201,231],[20.9,989,571,22,28,1516,478,66,84],[23.0,1352,565,61,68,1584,478,183,204],[23.0,60,565,61,68,1769,478,183,204],[24.5,151,586,63,71,0,930,189,213],[24.5,1258,586,63,71,191,930,189,213],[25.0,912,604,16,61,382,930,48,183],[25.0,541,604,16,61,432,930,48,183],[25.0,662,559,146,141,482,930,438,423],[25.6,1021,613,16,61,922,930,48,183],[26.8,854,655,52,47,972,930,156,141],[26.8,563,655,52,47,1130,930,156,141],[27.6,1095,679,22,28,1288,930,66,84],[27.8,359,682,22,28,1356,930,66,84],[28.2,1174,696,29,22,1424,930,87,66],[28.2,265,696,29,22,1513,930,87,66],[29.2,922,694,52,47,1602,930,156,141],[29.6,653,700,52,47,1760,930,156,141],[29.6,765,700,52,47,0,1355,156,141],[30.8,727,696,16,61,158,1355,48,183],[31.0,1027,700,16,61,208,1355,48,183],[33.4,1012,771,22,28,258,1355,66,84],[33.4,436,771,22,28,326,1355,66,84],[34.9,881,752,63,71,394,1355,189,213],[35.0,522,744,71,81,585,1355,213,243]],"blk":[["c",6.4,12.7,0.28],["c",13.1,6.1,0.28],["c",20.2,14.7,0.28],["c",14.7,20.3,0.28],["c",3.6,20.9,0.28],["c",20.9,3.6,0.28],["c",9.6,9.6,0.12],["c",15.4,9.6,0.12],["c",9.6,15.4,0.12],["c",15.4,15.4,0.12],["box",10.5,15.35,11.7,15.95],["box",13.3,15.35,14.5,15.95],["box",15.35,10.5,15.95,11.7],["box",15.35,13.3,15.95,14.5],["box",5.9,2.95,7.1,3.55],["box",2.95,9.5,3.55,10.7],["c",10.0,6.3,0.3],["c",14.6,6.3,0.3],["c",12.5,12.5,1.55],["box",9.3,3.2,11.9,4.1],["box",3.2,10.7,4.1,12.9],["c",10.06,7.46,0.25],["c",14.94,7.46,0.25],["c",18.6,9.4,1.4],["c",3.2,1.3,0.28],["c",6.2,1.2,0.28],["c",9.0,1.4,0.28],["c",16.2,1.3,0.28],["c",19.0,1.2,0.28],["c",21.6,1.4,0.28],["c",1.3,3.4,0.28],["c",1.2,6.6,0.28],["c",1.4,9.2,0.28],["c",1.3,16.0,0.28],["c",1.2,19.2,0.28],["c",1.4,21.6,0.28],["c",4.6,1.6,0.3],["c",11.0,1.7,0.3],["c",13.6,1.6,0.3],["c",1.6,4.8,0.3],["c",1.7,11.2,0.3],["c",1.6,13.8,0.3],["c",21.2,7.0,0.3],["c",7.0,21.2,0.3],["box",17.3,10.95,18.5,11.55],["box",3.9,6.05,5.1,6.65],["box",6.05,3.9,6.65,5.1],["box",3.3,14.9,4.2,17.3],["box",14.9,3.3,17.3,4.2],["c",17.4,8.2,0.12],["c",20.2,10.8,0.12],["c",21.2,12.2,0.3],["c",12.2,21.2,0.3],["c",8.2,19.6,0.3],["c",19.6,8.0,0.3],["c",6.6,13.2,0.95],["c",13.2,6.6,0.95],["c",20.0,15.0,0.55],["c",15.0,20.0,0.55]],"lamps":[[735.0,519.2],[920.6,612.0],[549.4,612.0],[735.0,704.8]],"doors":{},"home":{"out":[18.0,21.75],"plaza":[19.6,19.6]}};
        let ST = MAPS.street;
        const K = 1.6, MW = ST.w * K, MH = ST.h * K;                            // 거리 그림 1px = 광장 1.6
        const PICS = { street: { bg: 'img/world/street.webp?v=fbf06cf690', front: '' }, park: { bg: 'img/world/park.webp?v=2c379efc0c', front: 'img/world/park-front.webp?v=84ac21a2f3' } };   // 주소는 글자 그대로 (?v= = 파일 지문 · 도구/버전찍기/ai_stamp)
        const NAMES = ['bg', 'front'];
        const uvOf = (x, y) => { const a = (x / K - ST.ox) / (ST.tw || 32), b = (y / K - ST.oy) / (ST.th || 16); return [(a + b) / 2, (b - a) / 2]; };   // 칸 반 너비 tw · 반 높이 th (맵마다 · 없으면 32 · 16)
        const xyOf = (u, v) => [(ST.ox + (u - v) * (ST.tw || 32)) * K, (ST.oy + (u + v) * (ST.th || 16)) * K];
        const person = o => Object.assign({ x: 1260, y: 1160, tx: 1260, ty: 1160, ar: 208 / 470, face: 1, walk: 0, t: Math.random() * 9, img: null, ras: null, name: '나', say: '', sayT: 0 }, o);
        const S = { on: false, built: false, map: 'street', imgs: {}, img: {}, ras: {}, z: 1, dpr: 1, vw: 0, vh: 0, cam: { x: 1260, y: 1100 },
            me: person({ me: true }), ppl: new Map(), key: {}, joy: null, goal: null, raf: 0, last: 0,
            net: { ws: null, st: 'off', max: 100, sent: 0, retry: 0, timer: 0, ping: 0, myImg: '' } };
        const q = id => document.getElementById(id);
        const local = () => typeof FT_LOCAL !== 'undefined' && FT_LOCAL;
        const wUrl = () => (S.ev && S.ev.url) || (local() && window.WORLD_URL_TEST) || WORLD_URL;   // 🎉 이벤트 광장 · 🧪 로컬 시험 서버
        const online = () => !!wUrl();
        const loggedIn = () => (local() && !!window.WORLD_TOK_TEST) || (typeof drive !== 'undefined' && drive.ready && !drive.guest && !drive.local);

        /* 그림 읽기 · 화면 배율에 맞게 미리 그려 두기 (매번 SVG 를 그리면 느려요) */
        const load = loadImgOk;   // 🖼 js/util.js (12-02)
        // 앞 조각이 없는 맵 (front: '') = 건너뛰어요 (12-14 거리)
        async function loadAll() { const pic = PICS[S.map]; await Promise.all(NAMES.map(async n => { if (!S.img[n] && pic[n]) S.img[n] = await load(pic[n]); })); }
        function useMap(k) { S.map = k; ST = MAPS[k]; S.imgs[k] = S.imgs[k] || {}; S.img = S.imgs[k]; }   // 🗺 🏠 street = 메뉴 이동 · 👭 park = 모임터 (도련 12-11)
        function raster(img, w, h) {
            const k = Math.min(S.z * S.dpr, 2), c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            return c;
        }
        const pRas = p => { if (p.img) p.ras = raster(p.img, CH_H * p.ar, CH_H); };
        function rasterAll() {
            S.ras = { ok: 1 };                                                  // 거리 그림은 WebP 그대로 (사람만 미리 그려 둬요)
            pRas(S.me); S.ppl.forEach(pRas); if (S.mq) pRas(S.mq);
        }
        /* 🧸 내 인형 (인형방 첫 인형 · 없으면 기본 마네킹) */
        async function myDoll() {
            if (!S.mq) { const i = await load(TMP_URL); if (i) { S.mq = person({ img: i, ar: 25 / 35 }); pRas(S.mq); } }   // 🧸 임시 캐릭터 먼저 (🚶 인형이 늦어도 · 그림이 없는 다꾸러도 이 모습)
            let nick = ''; try { nick = typeof nickGet === 'function' ? nickGet() : ''; } catch (e) {}
            S.me.real = nick || ''; S.me.name = wdName();   // 🪪 이름 = 주민증 닉네임 (서버도 같은 이름을 붙여요 · 없으면 이름 없음 · 임시 닉네임은 없어요 = 남의 닉네임과 겹칠 수 있어서 · 도련 12-10 · js/resident.js)
            if (!wdDollOn()) { meLook(); return; }                              // 🧸 처음엔 임시 캐릭터 (내 인형을 고르면 그때 만들어요)
            let D = null;
            try { const L = typeof listDolls === 'function' ? await Promise.race([listDolls(), new Promise(r => setTimeout(() => r([]), 4000))]) : []; if (L && L[0]) { D = L[0].doll; } } catch (e) { console.warn('🌳 인형', e); }
            if (!D && typeof dollNewMannequin === 'function') D = dollNewMannequin();
            if (D && typeof dollDataUrl === 'function') { const i = await load(dollDataUrl(D, { pfx: 'wd', bg: false, crop: true })); if (i) { S.me.img = i; S.me.ar = (i.naturalWidth || 208) / (i.naturalHeight || 470); pRas(S.me); } }   // 배경 없이 · 인형 둘레만
            S.net.myImg = '';
            S.dollImg = S.me.img; S.dollAr = S.me.ar;
            S.me.img0 = S.me.img; S.me.ar0 = S.me.ar;                            // 🎉 이벤트옷을 입었다가 나오면 다시 이 인형
            try {                                                                // 👭 다른 다꾸러에게 보낼 작은 그림 한 장 (키 96px · 9KB 까지 · 도련 11-06 집 업로드 아끼기)
                if (S.me.img) {
                    const c = document.createElement('canvas'); c.height = 96; c.width = Math.round(96 * S.me.ar);
                    c.getContext('2d').drawImage(S.me.img, 0, 0, c.width, c.height);
                    for (const qv of [.75, .55, .35]) { let u = c.toDataURL('image/webp', qv); if (!/^data:image\/webp/.test(u)) u = c.toDataURL('image/png'); if (u.length <= 9000) { S.net.myImg = u; break; } }
                }
            } catch (e) { console.warn('🌳 인형 그림', e); }                        // (그림을 못 만들면 다른 사람에게는 기본 모습)
            S.dollNet = S.net.myImg; S.dollDone = true; meLook();
        }
        /* 🧸 내 모습 = 내 인형 | 임시 캐릭터 (옵션) · 다른 다꾸러에게도 (임시 = 그림 없이 보내요 → 받는 쪽이 임시 캐릭터) */
        function meLook() {
            if (wdDollOn() && S.dollImg) { S.me.img = S.dollImg; S.me.ar = S.dollAr; S.net.myImg = S.dollNet || ''; }
            else if (S.mq) { S.me.img = S.mq.img; S.me.ar = S.mq.ar; S.net.myImg = ''; }
            S.me.img0 = S.me.img; S.me.ar0 = S.me.ar;
            if (S.me.img) pRas(S.me);
        }

        /* 🚧 못 지나가는 곳 */
        const walkUV = (u, v) => { const [lo, hi] = ST.wb || [1.72, 21.85]; return u > lo && v > lo && u < hi && v < hi && !ST.blk.some(b => b[0] === 'c' ? Math.hypot(u - b[1], v - b[2]) < b[3] + .15 : u > b[1] && u < b[3] && v > b[2] && v < b[4]); };
        const blocked = (x, y) => !walkUV(...uvOf(x, y));
        /* 🚶 길 찾기 (마름모 칸 0.25 격자 A* → 곧게 펴기) : a · b = [u, v] → 광장 좌표 점들 */
        function findPath(a, b) {
            const G = .25, O = 1.75, n = Math.ceil((21.9 - O) / G), id = (i, j) => i * n + j, cu = i => O + (i + .5) * G;
            const ok = new Uint8Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ok[id(i, j)] = walkUV(cu(i), cu(j)) ? 1 : 0;
            const cell = ([u, v]) => { let bi = Math.max(0, Math.min(n - 1, Math.floor((u - O) / G))), bj = Math.max(0, Math.min(n - 1, Math.floor((v - O) / G)));
                if (ok[id(bi, bj)]) return [bi, bj]; let best = null, bd = 1e9;
                for (let i = Math.max(0, bi - 8); i < Math.min(n, bi + 9); i++) for (let j = Math.max(0, bj - 8); j < Math.min(n, bj + 9); j++) if (ok[id(i, j)]) { const d = (i - bi) ** 2 + (j - bj) ** 2; if (d < bd) { bd = d; best = [i, j]; } }
                return best; };
            const s = cell(a), t = cell(b); if (!s || !t) return null;
            const g = new Float32Array(n * n).fill(1e9), from = new Int32Array(n * n).fill(-1), shut = new Uint8Array(n * n), heap = [];
            const h = k => Math.hypot(Math.floor(k / n) - t[0], k % n - t[1]);
            const push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
            const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
            const S0 = id(s[0], s[1]), T0 = id(t[0], t[1]); g[S0] = 0; push(S0, h(S0));
            while (heap.length) {
                const [, k] = pop(); if (shut[k]) continue; shut[k] = 1; if (k === T0) break;
                const i = Math.floor(k / n), j = k % n;
                for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
                    if (!di && !dj) continue; const a2 = i + di, b2 = j + dj; if (a2 < 0 || b2 < 0 || a2 >= n || b2 >= n) continue;
                    const k2 = id(a2, b2); if (!ok[k2] || shut[k2] || (di && dj && (!ok[id(i, b2)] || !ok[id(a2, j)]))) continue;
                    const ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[k2]) { g[k2] = ng; from[k2] = k; push(k2, ng + h(k2)); }
                }
            }
            if (!shut[T0]) return null;
            const cells = []; for (let k = T0; k !== -1; k = from[k]) cells.unshift([cu(Math.floor(k / n)), cu(k % n)]);
            cells[0] = a; cells.push(b);
            const clear = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(d / .1); for (let i = 1; i < m; i++) { const t2 = i / m; if (!walkUV(p[0] + (q[0] - p[0]) * t2, p[1] + (q[1] - p[1]) * t2)) return false; } return true; };
            const pts = [cells[0]]; let c = 0;
            while (c < cells.length - 1) { let j = cells.length - 1; while (j > c + 1 && !clear(cells[c], cells[j])) j--; pts.push(cells[j]); c = j; }
            return pts.slice(1).map(p => xyOf(p[0], p[1]));
        }
        function spawn(at) {                                                    // 🚶 at = [u, v] 그 자리 · 없으면 👭 모임터 시작 자리 (앞 잔디 동그라미 · 겹치지 않게 조금씩 흩어져요)
            if (at) { [S.me.x, S.me.y] = xyOf(at[0], at[1]); return; }
            const c = ST.home.plaza;
            for (let i = 0; i < 60; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * .9, [x, y] = xyOf(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); if (!blocked(x, y)) { S.me.x = x; S.me.y = y; return; } }
            [S.me.x, S.me.y] = xyOf(c[0], c[1]);
        }

        function fit() {
            const c = q('wdCanvas'); if (!c) return;
            S.vw = innerWidth; S.vh = innerHeight; S.dpr = Math.min(2, devicePixelRatio || 1);
            const z = S.map === 'street' ? Math.min(S.vw / MW, S.vh / MH) : Math.max(.55, Math.min(1.25, Math.min(S.vw, S.vh) / 700));   // 🏠 거리 = 한 화면에 다 보이게 (도련 12-14 · 그림 해상도가 아니라 이 배율이 화면 크기를 정해요) · 👭 모임터 = 크게 (예전 그대로)
            c.width = Math.round(S.vw * S.dpr); c.height = Math.round(S.vh * S.dpr);
            if (z !== S.z || !S.ras.ok) { S.z = z; rasterAll(); }
        }
        function camClamp() {
            const hw = S.vw / S.z / 2, hh = S.vh / S.z / 2;
            S.cam.x = MW <= hw * 2 ? MW / 2 : Math.max(hw, Math.min(MW - hw, S.cam.x));
            S.cam.y = MH <= hh * 2 ? MH / 2 : Math.max(hh, Math.min(MH - hh, S.cam.y));
        }

        /* 한 번 움직이기 */
        function step(dt) {
            const m = S.me; let dx = 0, dy = 0;
            const k = S.key;
            if (k.ArrowLeft || k.a) dx -= 1; if (k.ArrowRight || k.d) dx += 1; if (k.ArrowUp || k.w) dy -= 1; if (k.ArrowDown || k.s) dy += 1;
            if (S.joy && S.joy.on) { dx = S.joy.dx; dy = S.joy.dy; }
            if (S.walk) {                                                       // 🚶 걸어서 가는 중엔 길대로만
                dx = dy = 0;
                if (S.walk.sink) { m.rise = Math.min(1, (m.rise || 0) + dt / .4); if (m.rise >= 1) walkEnd(true); return; }
                if (S.walk.stop) { S.walk.stop -= dt; m.walk = Math.max(0, m.walk - dt * 8); m.t += dt * .35; if (S.walk.stop <= 0) walkEnd(true); return; }   // 🏪 멈춰 서 있어요   // 🏠 화면 아래로 내려가요
            }
            if (m.rise > 0) m.rise = Math.max(0, m.rise - dt / .5);                    // 🏠 화면 아래에서 올라와요
            if (dx || dy) { S.goal = null; S.path = null; }
            else if (S.path && !S.goal) { const p = S.path.shift(); if (p) S.goal = { x: p[0], y: p[1] }; else { S.path = null; walkEnd(); } }
            if (!(dx || dy) && S.goal) { dx = S.goal.x - m.x; dy = S.goal.y - m.y; if (Math.hypot(dx, dy) < 6) { S.goal = null; dx = dy = 0; } }
            const len = Math.hypot(dx, dy);
            if (len > 0) {
                const sp = Math.min(len, SPEED * (S.path ? S.pathK : 1) * Math.min(1, S.joy && S.joy.on ? len : 1) * dt), ux = dx / len * sp, uy = dy / len * sp;
                let moved = false;
                if (!blocked(m.x + ux, m.y)) { m.x += ux; moved = true; }
                if (!blocked(m.x, m.y + uy)) { m.y += uy; moved = true; }
                if (!moved) { S.goal = null; if (S.path) { S.path = null; walkEnd(); } }
                if (Math.abs(dx) > .15 * len) m.face = dx < 0 ? -1 : 1;
                m.walk = moved ? Math.min(1, m.walk + dt * 8) : Math.max(0, m.walk - dt * 6);
            } else m.walk = Math.max(0, m.walk - dt * 6);
            m.t += dt * (m.walk ? 1 : .35);
            S.ppl.forEach(p => {                                                // 👭 다른 다꾸러
                const ddx = p.tx - p.x, ddy = p.ty - p.y, d = Math.hypot(ddx, ddy);
                let moving = d > 2;
                if (p.sp != null) {                                             // 🧭 go = 그 목적지로 내 화면에서 걸어가요 (못 지나가는 곳도 나처럼 미끄러져요)
                    moving = false;
                    if (p.sp > 0 && d > 4) {
                        const sp = Math.min(d, SPEED * p.sp * dt), ux = ddx / d * sp, uy = ddy / d * sp;
                        if (!blocked(p.x + ux, p.y)) { p.x += ux; moving = true; }
                        if (!blocked(p.x, p.y + uy)) { p.y += uy; moving = true; }
                        if (!moving && d < 60) { p.x = p.tx; p.y = p.ty; }
                        if (Math.abs(ddx) > .15 * d) p.face = ddx < 0 ? -1 : 1;
                    }
                }
                else if (d > 500) { p.x = p.tx; p.y = p.ty; }                   // 가는 곳을 아직 모르면 = 받은 자리로 부드럽게 따라가기
                else if (d > 1) { const sp = Math.min(d, SPEED * 1.25 * dt * (d > 80 ? 1.6 : 1)); p.x += ddx / d * sp; p.y += ddy / d * sp; }
                p.walk = moving ? Math.min(1, p.walk + dt * 8) : Math.max(0, p.walk - dt * 6);
                p.t += dt * (p.walk ? 1 : .35);
                if (p.say && performance.now() > p.sayT) p.say = '';
            });
            S.cam.x += (m.x - S.cam.x) * Math.min(1, dt * 6); S.cam.y += (m.y - 40 - S.cam.y) * Math.min(1, dt * 6);
            camClamp();
            if (m.say && performance.now() > m.sayT) m.say = '';
            netMove();
        }

        /* 그리기 */
        const BULB = ['#f696aa', '#ffc88c', '#ffec96', '#b4e6be', '#a0d2f6', '#c8b0f0'];
        const PET = Array.from({ length: 40 }, () => ({ x: Math.random() * MW, y: Math.random() * MH, ph: Math.random() * 6, life: Math.random() * 10, c: Math.random() < .5 ? '#f8b8ca' : '#ffe0e8' }));
        function draw() {
            const c = q('wdCanvas'), g = c.getContext('2d'), z = S.z * S.dpr, T = performance.now() / 1000;
            g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = S.map === 'street' ? '#ffece2' : '#fdf1ec';   // 거리 = 그림 가장자리 색 (한 화면 맞춤 때 양옆 띠 안 보이게)
            g.fillRect(0, 0, c.width, c.height);
            const ox = S.vw / S.z / 2 - S.cam.x, oy = S.vh / S.z / 2 - S.cam.y;
            g.setTransform(z, 0, 0, z, ox * z, oy * z);
            g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
            const vx0 = -ox - 200, vx1 = -ox + S.vw / S.z + 200, vy0 = -oy - 50, vy1 = -oy + S.vh / S.z + 400;
            const bg = S.img.bg; if (bg) { const sx = Math.max(0, -ox), sy = Math.max(0, -oy), sw = Math.min(MW, -ox + S.vw / S.z) - sx, sh = Math.min(MH, -oy + S.vh / S.z) - sy, r = bg.naturalWidth / MW;   // 보이는 곳만
                if (sw > 0 && sh > 0) g.drawImage(bg, sx * r, sy * r, sw * r, sh * r, sx, sy, sw, sh); }
            const [fx, fy] = xyOf(12.5, 12.5); g.fillStyle = '#fff';             // ⛲ 분수 물 반짝 = 👭 모임터만 (🏠 거리에는 분수가 없어요 · 12-14)
            if (S.map === 'park') for (let i = 0; i < 10; i++) { const a = i * 2.4 + T * .6, k = .3 + .55 * ((i * 37) % 10) / 10; if (Math.sin(T * 5 + i * 3) > .2) g.fillRect(fx + Math.cos(a) * 80 * k, fy - 19 + Math.sin(a) * 35 * k, 5, 1.6); }
            if (S.goal && !S.path) { g.strokeStyle = 'rgba(255,143,177,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(S.goal.x, S.goal.y, 14, 6.5, 0, 0, 7); g.stroke(); }
            const L = ST.occ.map(o => ({ y: (ST.oy + o[0] * (ST.th || 16)) * K, o })).concat([{ y: S.me.y, p: S.me }]);
            S.ppl.forEach(p => L.push({ y: p.y, p }));
            L.sort((a, b) => a.y - b.y);
            const drawn = [], fr = S.img.front;
            L.forEach(it => {
                if (it.p) { const p = it.p; if (p.x > vx0 && p.x < vx1 && p.y > vy0 && p.y < vy1) { if (p.rise) { g.save(); g.globalAlpha = 1 - p.rise; g.translate(0, p.rise * 90); drawP(g, p); g.restore(); } else drawP(g, p); drawn.push({ x: p.x - 40, y: p.y - CH_H - 30, w: 80, h: CH_H + 40, me: p.me }); } return; }
                const o = it.o, x = o[1] * K, y = o[2] * K, w = o[3] * K, h = o[4] * K;
                if (!fr || x > vx1 || x + w < vx0 || y > vy1 || y + h < vy0) return;
                const hit = drawn.filter(r => r.x < x + w && r.x + r.w > x && r.y < y + h && r.y + r.h > y);
                if (!hit.length) return;                                        // 사람 앞에 있을 때만 다시 그려요 (뒤 그림엔 이미 있어요)
                if (hit.some(r => r.me)) g.globalAlpha = .55;                    // 내 인형이 뒤에 숨으면 앞 물건을 살짝 비치게
                g.drawImage(fr, o[5], o[6], o[7], o[8], x, y, w, h);
                g.globalAlpha = 1;
            });
            if (ST.lamps.length >= 4) [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([a, b], bi) => {          // 💡 꼬마전구 (가로등 넷을 둘레로 · 👭 모임터만)
                const [x0, y0] = ST.lamps[a].map(v => v * K), [x1, y1] = ST.lamps[b].map(v => v * K), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 48;
                g.strokeStyle = '#967888'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
                for (let j = 1; j < 14; j++) {
                    const t = j / 14, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1 + 3, on = (Math.floor(T * 2) + j + bi) % 3 !== 0;
                    if (on) { g.fillStyle = 'rgba(255,240,180,.3)'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
                    g.fillStyle = on ? BULB[j % 6] : '#eadde0'; g.beginPath(); g.arc(x, y, 2.9, 0, 7); g.fill(); g.lineWidth = .8; g.strokeStyle = '#4e3446'; g.stroke();
                }
            });
            if (S.map === 'park') PET.forEach(q => {                             // 🌸 꽃잎 (👭 공원만 · 메뉴 이동 = 아무것도 없는 평지)
                q.life -= 1 / 60; q.y += .22; q.x += Math.sin(T * 1.5 + q.ph) * .25 + .1;
                if (q.life < 0 || q.y > MH) Object.assign(q, { x: Math.random() * MW, y: Math.random() * MH * .6, life: 4 + Math.random() * 8 });
                if (q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) return;
                g.save(); g.translate(q.x, q.y); g.rotate(T * 2 + q.ph); g.fillStyle = q.c; g.beginPath(); g.ellipse(0, 0, 3.2, 1.8, 0, 0, 7); g.fill(); g.restore();
            });
            S.ppl.forEach(p => drawSay(g, p)); drawSay(g, S.me);                 // 말풍선은 맨 앞 (내 것이 제일 위)
        }
        const hopOf = p => p.walk * Math.abs(Math.sin(p.t * 11)) * 9;
        function drawP(g, p) {
            const hop = hopOf(p), sq = 1 + p.walk * .05 * Math.cos(p.t * 22);
            g.fillStyle = 'rgba(90,60,70,.18)'; g.beginPath(); g.ellipse(p.x, p.y, 19 - hop * .6, 6.5 - hop * .2, 0, 0, 7); g.fill();
            const h = CH_H * sq, w = CH_H * p.ar / sq;
            g.save(); g.translate(p.x, p.y - hop); g.scale(p.face, 1);
            if (p.ras) g.drawImage(p.ras, -w / 2, -h, w, h);
            else if (S.mq && S.mq.ras && !p.imgWant) g.drawImage(S.mq.ras, -CH_H * S.mq.ar / 2, -h, CH_H * S.mq.ar, h);   // 그림이 없는 다꾸러 = 기본 마네킹
            else { g.fillStyle = '#ffd6e2'; g.strokeStyle = '#7b5a63'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -h / 2, w / 2.4, h / 2.2, 0, 0, 7); g.fill(); g.stroke(); }
            g.restore();
            /* 이름표 (나 = 분홍) · 🍭 개발자 = 이름 대신 그림 (서버가 정해요 · 흉내 못 내요) */
            const ty = p.y - CH_H - hop - 10;
            if (p.dev && DEV_IMG.complete && DEV_IMG.naturalWidth) { const bh = 30, bw = bh * DEV_IMG.naturalWidth / DEV_IMG.naturalHeight; g.drawImage(DEV_IMG, p.x - bw / 2, ty - bh / 2, bw, bh); return; }
            g.font = '800 15px "Pretendard", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            const bk = p.blk && wdMarkOn(), nm = bk ? ('🚫 ' + p.name).trim() : p.name;   // 🚫 내가 차단한 사람 (나만 보여요 · 옵션 · 이름이 없어도 🚫 는 보여요)
            if (!nm) return;                                                     // 이름 없음 (숨김 · 닉네임을 안 만듦) = 이름표 없이
            const tw = g.measureText(nm).width + 18;
            g.fillStyle = p.me ? 'rgba(255,214,226,.95)' : bk ? 'rgba(236,232,236,.95)' : 'rgba(255,255,255,.9)'; rr(g, p.x - tw / 2, ty - 12, tw, 24, 12); g.fill();
            g.fillStyle = p.me ? '#c2457a' : bk ? '#9a8a92' : '#7b5a63'; g.fillText(nm, p.x, ty + 1);
        }
        function drawSay(g, p) {
            if (!p.say) return;
            g.font = '700 16px "Pretendard", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            const lines = wrap(g, p.say, 220), lh = 21, bw = Math.max(...lines.map(s => g.measureText(s).width)) + 26, bh = lines.length * lh + 16;
            const hop = hopOf(p), bx = p.x - bw / 2, by = p.y - CH_H - hop - 34 - bh;
            g.fillStyle = '#fff'; g.strokeStyle = p.me ? '#ff9fbd' : '#c9b6e8'; g.lineWidth = 3;
            rr(g, bx, by, bw, bh, 14); g.fill(); g.stroke();
            g.beginPath(); g.moveTo(p.x - 8, by + bh - 1); g.lineTo(p.x, by + bh + 10); g.lineTo(p.x + 8, by + bh - 1); g.fill();
            g.beginPath(); g.moveTo(p.x - 8, by + bh); g.lineTo(p.x, by + bh + 10); g.lineTo(p.x + 8, by + bh); g.stroke();
            g.fillStyle = '#5b3f4a'; lines.forEach((s, i) => g.fillText(s, p.x, by + 8 + lh / 2 + i * lh));
        }
        const rr = rrPath;   // 🧰 js/util.js
        function wrap(g, s, max) { const out = []; let cur = ''; for (const ch of s) { if (g.measureText(cur + ch).width > max && cur) { out.push(cur); cur = ''; } cur += ch; } if (cur) out.push(cur); return out.slice(0, 4); }

        function loop(t) {
            if (!S.on) return;
            const dt = Math.min(.05, (t - (S.last || t)) / 1000); S.last = t;
            step(dt); draw();
            S.raf = requestAnimationFrame(loop);
        }

        /* ========== 👭 광장 서버 (같이 걷기 · 말풍선) ========== */
        const N = S.net;
        function status() {
            const el = q('wdSt'); if (!el) return;
            const n = S.ppl.size + 1;
            el.textContent = S.hold ? '🪪 주민증 확인 중' : !online() ? '임시 · 혼자 걷기'
                : N.st === 'on' ? `${n}명 · 최대 ${N.max}명` : N.st === 'again' ? '다른 창에서 들어갔어요' : N.st === 'login' ? '로그인이 필요해요' : N.st === 'full' ? (S.ev ? '방이 꽉 찼어요' : `광장이 꽉 찼어요 (최대 ${N.max}명) · 잠시 뒤에 다시 와 주세요`) : N.st === 'soon' ? '아직 안 열렸어요' : N.st === 'ended' ? '끝났어요' : N.st === 'blocked' ? '광장을 이용할 수 없어요' : '연결하는 중…';
            const inp = q('wdSayIn'), mute = online() && wdHidden();         // 🙈 닉네임을 숨기면 말하기 없음 (도련 12-11 '닉네임이 있으면 나쁜 말을 할 가능성이 낮아요' · 서버 plaza.js 도 막아요)
            if (inp) { inp.placeholder = mute ? '🙈 닉네임을 숨기면 말할 수 없어요' : !online() ? '말풍선 (지금은 나만 보여요)' : N.st === 'on' ? '말하기 (방 사람들에게 보여요)' : '연결되면 말할 수 있어요'; inp.disabled = mute; const sb = inp.nextElementSibling; if (sb) sb.disabled = mute; if (mute) inp.value = ''; }
        }
        const blKeys = () => { try { return window.blkAll ? Object.keys(blkAll()).slice(0, 300) : []; } catch (e) { return []; } };   // 🚫 내 차단 목록 (js/fphone.js)
        const meMsg = () => ({ t: 'me', n: S.me.name, h: wdHidden() ? 1 : 0, img: N.myImg, bl: blKeys(), x: Math.round(S.me.x), y: Math.round(S.me.y), f: S.me.face });
        const send = o => { try { if (N.ws && N.ws.readyState === 1) { N.ws.send(JSON.stringify(o)); return true; } } catch (e) {} return false; };
        async function netOpen() {
            if (!online() || !S.on) return;
            netClose(true);
            N.st = 'wait'; status();
            let tok = '';
            try {
                if (local() && window.WORLD_TOK_TEST) tok = window.WORLD_TOK_TEST;
                else { await ensureToken(); tok = drive.token; }
            } catch (e) { N.st = 'login'; status(); return; }
            if (!S.on) return;
            const ws = new WebSocket(wUrl().replace(/^http/, 'ws').replace(/\/$/, '') + '/ws?tok=' + encodeURIComponent(tok));
            N.ws = ws;
            ws.onopen = () => {
                if (N.ws !== ws) return;
                N.retry = 0;
                send(meMsg());
                N.lg = null;
                clearInterval(N.ping); N.ping = setInterval(() => { try { ws.readyState === 1 && ws.send('ping'); } catch (e) {} }, 30000);   // 살아 있어요 (서버를 깨우지 않는 신호)
            };
            ws.onmessage = e => { if (N.ws === ws && e.data !== 'pong') { try { netMsg(JSON.parse(e.data)); } catch (er) { console.warn('🌳', er); } } };
            ws.onclose = e => {
                if (N.ws !== ws) return;
                N.ws = null; clearInterval(N.ping); S.ppl.clear();
                if (e.code === 4001) { N.st = 'again'; status(); return; }               // 같은 계정이 다른 창 · 기기에서 들어갔어요
                if (e.code === 4401) { N.st = 'login'; status(); return; }
                if (e.code === 4409) { N.st = 'full'; status(); return; }
                if (e.code === 4403) { N.st = 'ended'; status(); return; }                // 🚪 상황판에서 내보냄
                if (e.code === 4451) { N.st = 'blocked'; status(); return; }              // 🚫 관리센터에서 막은 계정 (다시 연결하지 않아요)
                if (e.code === 4423 || e.code === 4410) { N.st = e.code === 4423 ? 'soon' : 'ended'; status(); return; }   // 📅 예약 : 아직 · 끝 (다시 연결하지 않아요)
                if (!S.on) return;
                N.st = 'wait'; status();
                N.retry = Math.min(N.retry + 1, 6);
                clearTimeout(N.timer); N.timer = setTimeout(() => { if (S.on && !document.hidden) netOpen(); }, 1000 * Math.min(15, 2 ** N.retry));   // 끊기면 조금 기다렸다 다시
            };
        }
        function netClose(quiet) {
            clearTimeout(N.timer); clearInterval(N.ping);
            const ws = N.ws; N.ws = null;
            if (ws) { try { ws.close(1000, 'bye'); } catch (e) {} }
            S.ppl.clear();
            if (!quiet) { N.st = 'off'; status(); }
        }
        const DEV_IMG = new Image(); DEV_IMG.src = 'img/dev-badge.svg';
        /* 🧸 임시 캐릭터 (도련 12-10 '시안에서 만든 여자 캐릭터 1개로 통일 · 처음엔 모두 임시') : 말랑 거리 시안 (도구/AI도구/말랑거리 street.py person) 분홍 원피스 · 갈색 똥머리 */
        const TMP_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12.5 -33 25 35" width="200" height="280"><polygon points="-3.2,-5.0 -1.4,-5.0 -1.4,0.0 -3.2,0.0" fill="#ffe2ce" stroke="#4e3446" stroke-width="0.5" stroke-linejoin="round"/><polygon points="1.4,-5.0 3.2,-5.0 3.2,0.0 1.4,0.0" fill="#ffe2ce" stroke="#4e3446" stroke-width="0.5" stroke-linejoin="round"/><ellipse cx="-2.5" cy="-0.3" rx="1.8" ry="1.2" fill="#644c56" stroke="#4e3446" stroke-width="0.4"/><ellipse cx="2.5" cy="-0.3" rx="1.8" ry="1.2" fill="#644c56" stroke="#4e3446" stroke-width="0.4"/><polygon points="-4.5,-15.0 4.5,-15.0 6.5,-4.5 -6.5,-4.5" fill="#ffaabe" stroke="#4e3446" stroke-width="0.9" stroke-linejoin="round"/><polygon points="2.0,-15.0 4.5,-15.0 6.5,-4.5 3.0,-4.5" fill="#e095a7"/><polyline points="-5.8,-6.0 5.8,-6.0" fill="none" stroke="#ffccd8" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><polygon points="-7.0,-14.0 -5.2,-14.0 -5.2,-8.0 -7.0,-8.0" fill="#ffaabe" stroke="#4e3446" stroke-width="0.5" stroke-linejoin="round"/><ellipse cx="-6.1" cy="-7.3" rx="1.0" ry="1.0" fill="#ffe2ce" stroke="#4e3446" stroke-width="0.4"/><polygon points="5.2,-14.0 7.0,-14.0 7.0,-8.0 5.2,-8.0" fill="#e095a7" stroke="#4e3446" stroke-width="0.5" stroke-linejoin="round"/><ellipse cx="6.1" cy="-7.3" rx="1.0" ry="1.0" fill="#ffe2ce" stroke="#4e3446" stroke-width="0.4"/><ellipse cx="-8.0" cy="-28.0" rx="3.2" ry="3.2" fill="#785046" stroke="#4e3446" stroke-width="0.8"/><ellipse cx="8.0" cy="-28.0" rx="3.2" ry="3.2" fill="#785046" stroke="#4e3446" stroke-width="0.8"/><ellipse cx="0.0" cy="-23.5" rx="8.5" ry="8.0" fill="#ffe2ce" stroke="#4e3446" stroke-width="1"/><path d="M-8.6,-23 A8.6,8.6 0 0 1 8.6,-23 Q4,-26 1,-25.5 Q-3,-25 -5,-26.5 Q-6,-22 -8.6,-23Z" fill="#785046" stroke="#4e3446" stroke-width=".9" stroke-linejoin="round"/><path d="M-4,-29 q3,-2.5 6,-1.5" fill="none" stroke="#a78d86" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="-1.6" cy="-22.0" rx="0.9" ry="1.3" fill="#4e3446"/><ellipse cx="4.0" cy="-22.0" rx="0.9" ry="1.3" fill="#4e3446"/><ellipse cx="-1.9" cy="-22.5" rx="0.3" ry="0.3" fill="#ffffff"/><ellipse cx="3.7" cy="-22.5" rx="0.3" ry="0.3" fill="#ffffff"/><ellipse cx="-4.6" cy="-19.6" rx="1.5" ry="0.8" fill="#ffaab4"/><ellipse cx="6.4" cy="-19.6" rx="1.5" ry="0.8" fill="#ffaab4"/><path d="M.6,-19.5 q.9,.9 1.8,0" fill="none" stroke="#4e3446" stroke-width=".7" stroke-linecap="round"/></svg>';
        const TMP_URL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TMP_SVG);
        function addP(o) {
            if (!o || !o.id || o.id === N.id) return;
            const old = S.ppl.get(o.id);
            const p = old || person({ id: o.id, x: o.x, y: o.y });
            Object.assign(p, { name: String(o.n || '').slice(0, 12), dev: !!o.d, blk: !!o.b, tx: +o.x || 1260, ty: +o.y || 1160, face: o.f === -1 ? -1 : 1 });
            if (!old) { p.x = p.tx; p.y = p.ty; }
            if (o.tx != null) { p.sp = +o.s || 0; if (p.sp > 0) { p.tx = +o.tx; p.ty = +o.ty; } }   // 🧭 걷는 중에 들어왔으면 그 목적지로
            const look = S.looks && o.l != null ? S.looks[o.l] : '';                  // 🎉 이벤트옷 (상품 서버 그림)
            if (look) o = Object.assign({}, o, { img: look });
            if (o.img && o.img !== p.src) {
                p.src = o.img; p.imgWant = true;
                load(o.img).then(i => { if (i && p.src === o.img) { p.img = i; p.ar = (i.naturalWidth || 96) / (i.naturalHeight || 150); pRas(p); } });
            } else if (!o.img) { p.src = ''; p.imgWant = false; p.img = p.ras = null; }
            S.ppl.set(o.id, p);
        }
        function netMsg(m) {
            if (!m || typeof m !== 'object') return;
            if (m.t === 'hi') { N.id = m.id; N.max = m.max; S.me.name = String(m.n || '').slice(0, 12); S.me.dev = !!m.d; N.st = 'on'; S.ppl.clear(); lookSet(m); (m.ppl || []).forEach(addP); status(); }
            else if (m.t === 'in' || m.t === 're') { addP(m); status(); }
            else if (m.t === 'go') goApply([m.id, m.x, m.y, m.tx, m.ty, m.s, m.f]);
            else if (m.t === 'b') (Array.isArray(m.m) ? m.m : []).forEach(goApply);     // 📦 묶음 (집 PC 서버)
            else if (m.t === 'rep') showMsg(m.ok ? '🚨 신고했어요<br>말랑달콤이 확인해 볼게요 ♡' : m.e === 'many' ? '오늘은 더 신고할 수 없어요' : m.e === 'gone' ? '그 다꾸러는 광장을 떠났어요' : '신고하지 못했어요');   // 🚨 (plaza.js → Store rp.plaza)
            else if (m.t === 'blk' || m.t === 'ublk') {                         // 🚫 광장 차단 답 (열쇠 = 닉네임 또는 숨긴 사람 열쇠)
                if (m.e || !m.k) { showMsg(m.e === 'gone' ? '그 다꾸러는 광장을 떠났어요' : '지금은 할 수 없어요'); return; }
                if (m.t === 'blk') { if (window.blkAdd) blkAdd(m.k, m.n ? { n: m.n } : { n: '이름 숨긴 다꾸러', h: 1 }); }
                else if (window.blkDel) blkDel(m.k);
                const p = S.ppl.get(m.id); if (p) { p.blk = m.t === 'blk'; if (p.blk) p.say = ''; }
                noticeToast(m.t === 'blk' ? '🚫 차단했어요 · 피처폰 🚫 차단 목록에서 언제든 풀 수 있어요' : '🔓 차단을 풀었어요', 1);
            }
            else if (m.t === 'say') { const p = S.ppl.get(m.id); if (p) { p.say = String(m.s || '').slice(0, 100); p.sayT = performance.now() + SAY_MS; } }
            else if (m.t === 'out') { S.ppl.delete(m.id); status(); }
            else if (m.t === 'notice') noticeToast(String(m.s || '').slice(0, 100));   // 📢 상황판 공지
            else if (m.t === 'end') { N.st = 'ended'; status(); if (window.showMsg) showMsg(String(m.s || '🎆 파티가 끝났어요!').slice(0, 80)); }   // 📅 끝 시간 (서버가 내보내요)
            else if (m.t === 'err') { N.st = m.e === 'login' ? 'login' : m.e === 'full' ? 'full' : m.e === 'soon' ? 'soon' : m.e === 'ended' || m.e === 'ban' ? 'ended' : m.e === 'blocked' ? 'blocked' : 'wait'; status();
                if (m.e === 'ban' && window.showMsg) showMsg('🚪 이번 파티에는 들어올 수 없어요.');
                if ((m.e === 'soon' || m.e === 'ended') && window.showMsg) showMsg(m.e === 'soon' ? `🎉 아직 안 열렸어요.<br><b>${tzText(+m.from || Date.now(), { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</b>에 열려요.` : '🎆 파티가 끝났어요!<br>다음에 또 만나요.'); if (m.e === 'login' && window.showMsg) showMsg('🔒 로그인이 확인되지 않았어요.<br>다시 로그인한 뒤 들어와 주세요.'); }
        }
        /* 📢 상황판 공지 : 화면 위 가운데 띠 (8초) */
        function noticeToast(s, raw) {
            if (!s) return; const el = q('worldRoom'); if (!el) return;
            let t = el.querySelector('.wd-notice'); if (!t) { t = document.createElement('div'); t.className = 'wd-notice'; el.appendChild(t); }
            t.textContent = (raw ? '' : '📢 ') + s; popFor(t, raw ? 4000 : 8000);   // ✨ js/util.js (잠깐 보이기 하나)
        }
        /* 🧭 받은 '가는 곳' : [id, 지금 x, y, 목적지 tx, ty, 빠르기 s (0 = 멈춤), 방향 f] */
        function goApply(a) {
            if (!Array.isArray(a)) return;
            const p = S.ppl.get(a[0]); if (!p) return;
            const x = +a[1], y = +a[2], s = +a[5] || 0;
            if (Math.hypot(p.x - x, p.y - y) > 120) { p.x = x; p.y = y; }       // 너무 어긋났으면 그 자리로
            if (s > 0) { p.tx = +a[3]; p.ty = +a[4]; p.sp = s; } else { p.tx = x; p.ty = y; p.sp = 1; }   // 멈춤 = 멈춘 자리까지 걸어가서 서요
            p.face = a[6] === -1 ? -1 : 1;
        }
        /* 🎉 이벤트옷 : 서버가 looks 를 주면 내 인형도 그 옷으로 (나가면 내 인형) */
        function lookSet(m) {
            S.looks = Array.isArray(m.looks) && m.looks.length ? m.looks.filter(u => typeof u === 'string' && /^https:\/\//.test(u)) : null;
            const u = S.looks && m.l != null ? S.looks[m.l] : '';
            if (!u) { lookOff(); return; }
            load(u).then(i => { if (i && S.on && S.looks) { S.me.img = i; S.me.ar = (i.naturalWidth || 208) / (i.naturalHeight || 470); pRas(S.me); } });
        }
        function lookOff() { if (S.me.img0 && S.me.img !== S.me.img0) { S.me.img = S.me.img0; S.me.ar = S.me.ar0 || S.me.ar; pRas(S.me); } }
        /* 🧭 내가 가는 곳 : 땅 톡 = 목적지 · 방향키 · 조이스틱 = 그 방향 멀리 · 아무것도 아니면 멈춤 */
        function intent() {
            const m = S.me, k = S.key; let dx = 0, dy = 0, s = 1;
            if (k.ArrowLeft || k.a) dx -= 1; if (k.ArrowRight || k.d) dx += 1; if (k.ArrowUp || k.w) dy -= 1; if (k.ArrowDown || k.s) dy += 1;
            if (S.joy && S.joy.on) { dx = S.joy.dx; dy = S.joy.dy; s = Math.min(1, Math.hypot(dx, dy)); }
            const len = Math.hypot(dx, dy);
            if (len > 0) { const ux = dx / len, uy = dy / len; return { k: 'd', a: Math.atan2(uy, ux), s, tx: Math.max(0, Math.min(W, m.x + ux * 900)), ty: Math.max(0, Math.min(H, m.y + uy * 900)) }; }
            if (S.goal) return { k: 'g', s: 1, tx: S.goal.x, ty: S.goal.y };
            return { k: 's', s: 0, tx: m.x, ty: m.y };
        }
        function netMove() {                                                     // 🧭 가는 곳이 바뀔 때만 (걷는 중엔 1.5초마다 한 번 맞추기 · 도련 11-06)
            if (N.st !== 'on') return;
            const m = S.me, now = performance.now(), it = intent(), L = N.lg;
            if (it.k === 's' && m.walk > .05) return;                            // 멈추는 중 (마지막 자리가 정해지면 보내요)
            let need = !L;
            if (L) {
                if ((it.s > 0) !== (L.s > 0)) need = true;
                else if (it.s > 0) {
                    if (it.k === 'g') need = L.k !== 'g' || Math.hypot(it.tx - L.tx, it.ty - L.ty) > 30;
                    else { const da = Math.abs(Math.atan2(Math.sin(it.a - L.a), Math.cos(it.a - L.a))); need = L.k !== 'd' || da > .21 || Math.abs(it.s - L.s) > .25; }
                    if (now - N.sent > 1500) need = true;
                } else need = Math.hypot(m.x - L.x, m.y - L.y) > 2 || m.face !== L.f;
            }
            if (!need || now - N.sent < 120) return;
            const o = { t: 'go', x: Math.round(m.x), y: Math.round(m.y), tx: Math.round(it.tx), ty: Math.round(it.ty), s: Math.round(it.s * 100) / 100, f: m.face };
            if (send(o)) { N.sent = now; N.lg = Object.assign({}, it, { x: m.x, y: m.y, f: m.face }); }
        }

        /* 화면 */
        /* 🙈 닉네임 숨기기 (도련 12-09 '부끄러움이 많거나 누가 귀찮게 할 때') : 숨기면 이름표 없이 (임시 닉네임 없음 = 남의 닉네임과 겹칠 수 있어서 · 도련 12-10) · 이 기기에 기억 */
        const WD_HIDE = 'malang_wd_hide';
        const wdHidden = () => { try { return localStorage.getItem(WD_HIDE) === '1'; } catch (e) { return false; } };
        const WD_DOLL = 'malang_wd_doll', WD_MARK = 'malang_wd_blkmark';
        const wdDollOn = () => { try { return localStorage.getItem(WD_DOLL) === '1'; } catch (e) { return false; } };   // 🧸 처음엔 임시 캐릭터
        const wdMarkOn = () => { try { return localStorage.getItem(WD_MARK) !== '0'; } catch (e) { return true; } };   // 🚫 처음엔 표시
        /* 👭 광장 옵션 (장소 창 맨 위 · js/deskmenu.js deskMoveOpen 이 불러요) */
        const WD_OPT_HELP = helpHtml('🧸 인형돌로 다니기', [
            ['🧸 나는 인형돌', [['인형돌로 다니기', '광장과 메뉴를 내 인형돌이 되어 돌아다녀요'], ['이름', '내 닉네임이 여기에 나와요 (닉네임 숨기기면 안 나와요)']]],
            ['🏷 닉네임', [['보이기', '광장에서 내 닉네임이 보여요'], ['숨기기', '내 닉네임이 안 보여요 (아무 이름도 안 보여요)'], ['닉네임이 없으면', '아무 이름도 안 보여요 (🏛 주민센터에서 만들어요)']]],
            ['🎀 인형돌', [['내 인형돌', (TXT.dollShop + '의 첫 인형돌이 광장의 내 모습이 돼요')], ['임시 인형돌', '모두 똑같은 기본 인형돌이에요']]],
            ['🚫 차단한 사람 표시', [['켜기', '내가 차단한 사람 이름표에 🚫 가 붙어요 (나만 보여요)'], ['끄기', '🚫 를 붙이지 않아요']]],
            ['🚫 광장에서 차단하기', [['차단', '다른 다꾸러를 톡 → 🚫 차단'], ['상대에게 나는', '이름 없이 임시 인형돌로 보여요'], ['말풍선', '서로 안 보여요'], ['차단 풀기', '그 다꾸러를 톡 → 🔓 차단 풀기 (피처폰 차단목록에서도 돼요)']]]
        ]);
        /* 🧸 '당신은 인형돌' (도련 12-10 · 12-11 '인형돌은 나를 표현한 모습 = 닉네임 · 인형 이름 아니에요') : '인형돌 라라로 다니기' (라라 = 내 닉네임 · 받침 따라 로/으로) · 닉네임이 없거나 숨기면 '인형돌로 다니기' · 임시 = '임시 인형돌 …' */
        const wdWalkName = () => { let nk = ''; try { nk = !wdHidden() && typeof nickGet === 'function' ? String(nickGet() || '').trim() : ''; } catch (e) {} const base = wdDollOn() ? '인형돌' : '임시 인형돌'; return nk ? `${base} ${nk}${roOf(nk)} 다니기` : `${base}로 다니기`; };
        function wdOptsPaint() {
            const box = q('mvOpts'); if (!box) return;
            const seg = (k, on, a, b, ta, tb) => `<div class="mv-opt"><span>${k}</span><div class="mv-seg"><button type="button" class="${on ? 'on' : ''}" data-o="${a}">${ta}</button><button type="button" class="${on ? '' : 'on'}" data-o="${b}">${tb}</button></div></div>`;
            const wk = q('mvWalk'); if (wk) wk.textContent = wdWalkName();
            if (window.mvNeedPaint) mvNeedPaint();   // 🪪 점선 이름표 (js/resident.js)   // 🧸 장소 창 맨 위 크게 = 나는 인형돌 (도련 12-10 '빨간 네모 자리에 크게')
            box.innerHTML = `<div class="mv-opts-t">인형돌 설정</div>${seg('🏷 닉네임', !wdHidden(), 'nick1', 'nick0', '보이기', '숨기기')}${seg('🎀 인형돌', wdDollOn(), 'doll1', 'doll0', '내 인형돌', '임시 인형돌')}${seg('🚫 차단한 사람 표시', wdMarkOn(), 'mark1', 'mark0', '켜기', '끄기')}<button type="button" class="mv-help" data-o="help" title="인형돌 설정 도움말">도움말</button>`;
            box.onclick = e => {
                const o = (e.target.closest('[data-o]') || {}).dataset; if (!o || !o.o) return;
                const set = (k, v) => { try { localStorage.setItem(k, v); } catch (er) {} };
                if (o.o === 'help') { if (window.showMsg) showMsg(WD_OPT_HELP); return; }   // 📖 인형돌 설정 도움말 (설정 도움말과 따로 · 도련 12-10)
                if (o.o === 'nick1' || o.o === 'nick0') { set(WD_HIDE, o.o === 'nick0' ? '1' : '0'); S.me.name = wdName(); wdHidePaint(); }
                if (o.o === 'doll1' || o.o === 'doll0') { set(WD_DOLL, o.o === 'doll1' ? '1' : '0'); if (o.o === 'doll1' && !S.dollDone && S.built) myDoll().then(() => { if (S.on) send(meMsg()); }); else meLook(); }
                if (o.o === 'mark1' || o.o === 'mark0') set(WD_MARK, o.o === 'mark1' ? '1' : '0');
                wdOptsPaint(); if (S.on) send(meMsg());
            };
        }
        window.wdOptsPaint = wdOptsPaint;
        const wdName = () => wdHidden() ? '' : (S.me.real || '');   // 🙈 숨기면 이름이 안 보여요 (임시 닉네임 없음 · 도련 12-10)
        function wdHidePaint() { try { status(); } catch (e) {} const b = q('wdHide'); if (b) { const h = wdHidden(); b.textContent = h ? '🙈 이름 숨김' : '🙂 이름 보임'; b.title = h ? '다른 다꾸러에게 내 이름이 안 보여요 · 누르면 내 이름을 보여요' : '누르면 내 이름을 숨겨요 이름으로 보여요'; b.classList.toggle('on', h); } }
        /* 👤 다른 다꾸러 메뉴 (톡) : 🚨 신고 = 까닭 고르기 (js/resident.js) → 서버가 진짜 계정으로 받아요 (🙈 이름 숨김이어도) */
        function wdPersonClose() { const m = q('wdPerson'); if (m) m.remove(); }
        function wdPerson(p) {
            wdPersonClose();
            const m = document.createElement('div'); m.id = 'wdPerson'; m.className = 'wd-person';
            const canBlk = !S.ev && N.st === 'on' && window.blkAdd;              // 🚫 광장 차단 (🎉 이벤트 광장은 아직)
            m.innerHTML = `<b></b><button type="button" class="btn" data-a="rep">🚨 신고</button>${canBlk ? `<button type="button" class="btn" data-a="${p.blk ? 'ublk' : 'blk'}">${p.blk ? '🔓 차단 풀기' : '🚫 차단'}</button>` : ''}<button type="button" class="btn" data-a="x">닫기</button>`;
            m.querySelector('b').textContent = ((p.blk ? '🚫 ' : '') + (p.dev ? '🍭 말랑달콤' : p.name)).trim();
            m.onclick = async e => {
                const a = (e.target.closest('[data-a]') || {}).dataset; if (!a) return;
                wdPersonClose();
                if (a.a === 'blk') { const nm = htmlEsc(p.dev ? '말랑달콤' : p.name); if (await showMsg(`${nm ? `<b>${nm}</b> 을(를)` : '이 다꾸러를'} 차단할까요?<br><span style="font-size:12px;color:#777;">서로 말풍선이 안 보이고, 그 다꾸러에게 나는 이름 없이 임시 인형돌로 보여요.<br>차단한 사람에겐 🚫 가 나만 보이게 붙어요.<br>🔓 언제든 풀 수 있어요 (피처폰 🚫 차단 목록 · 여기서 톡)</span>`, true)) send({ t: 'blk', id: p.id }); return; }
                if (a.a === 'ublk') { send({ t: 'ublk', id: p.id }); return; }
                if (a.a !== 'rep' || typeof reportPick !== 'function') return;
                const w = await reportPick(p.dev ? '말랑달콤' : p.name); if (w) send({ t: 'rep', id: p.id, w });
            };
            q('worldRoom').appendChild(m);
        }
        function wdHideToggle() {
            try { localStorage.setItem(WD_HIDE, wdHidden() ? '0' : '1'); } catch (e) {}
            S.me.name = wdName(); wdHidePaint();
            send(meMsg());   // 다른 다꾸러 화면의 이름표도 바로 바뀌어요
        }
        function build() {
            let el = q('worldRoom'); if (el) return el;
            el = document.createElement('div'); el.id = 'worldRoom'; el.className = 'wd-room';
            el.innerHTML = `<canvas id="wdCanvas"></canvas>
                <div class="wd-title">🌳 말랑 광장 <small id="wdSt" onclick="worldTapSt()"></small></div>
                ${outMenuHtml('wd-go')}
                <button type="button" class="wd-hide" id="wdHide"></button>
                <div class="wd-joy" id="wdJoy"><i></i></div>
                <div class="wd-walk-tip" id="wdWalkTip"></div>
                <form class="wd-say" id="wdSay" autocomplete="off"><input id="wdSayIn" maxlength="${SAY_MAX}" enterkeyhint="send"><button type="submit" class="btn">말하기</button></form>`;
            document.body.appendChild(el);
            q('wdHide').onclick = wdHideToggle; wdHidePaint();
            const cv = el.querySelector('canvas');
            cv.addEventListener('pointerdown', e => {                                // 땅 톡 · 클릭 = 그곳으로 걸어가기
                if (S.walk) { walkEnd(true); return; }                           // 🚶 걸어서 가는 중 톡 = 바로 도착
                if (document.activeElement === q('wdSayIn')) q('wdSayIn').blur();
                const x = S.cam.x + (e.clientX - S.vw / 2) / S.z, y = S.cam.y + (e.clientY - S.vh / 2) / S.z;
                const hit = [...S.ppl.values()].find(p => Math.abs(x - p.x) < 45 && y < p.y + 12 && y > p.y - CH_H - 30);   // 👤 다른 다꾸러 톡 = 메뉴 (도련 12-09 · 지금은 🚨 신고)
                if (hit) { wdPerson(hit); return; }
                wdPersonClose();
                S.goal = { x: Math.max(70, Math.min(W - 70, x)), y: Math.max(120, Math.min(H - 50, y)) };
            });
            const joy = q('wdJoy'), knob = joy.querySelector('i');
            joy.addEventListener('pointerdown', e => {
                e.preventDefault(); joy.setPointerCapture(e.pointerId);
                const r = joy.getBoundingClientRect(); S.joy = { on: true, id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: r.width / 2, dx: 0, dy: 0 };
                jmove(e);
            });
            const jmove = e => {
                const j = S.joy; if (!j || !j.on || e.pointerId !== j.id) return;
                let dx = e.clientX - j.cx, dy = e.clientY - j.cy; const d = Math.hypot(dx, dy), mx = j.R * .8;
                if (d > mx) { dx = dx / d * mx; dy = dy / d * mx; }
                knob.style.transform = `translate(${dx}px, ${dy}px)`;
                j.dx = dx / mx; j.dy = dy / mx; if (Math.hypot(j.dx, j.dy) < .15) j.dx = j.dy = 0;
            };
            const jend = e => { if (S.joy && e.pointerId === S.joy.id) { S.joy = null; knob.style.transform = ''; } };
            joy.addEventListener('pointermove', jmove); joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
            q('wdSay').addEventListener('submit', e => {
                e.preventDefault(); const i = q('wdSayIn'), s = i.value.replace(/\s+/g, ' ').trim().slice(0, SAY_MAX);
                if (!s) return;
                if (online() && N.st !== 'on') return;                               // 연결되기 전에는 그대로 (지우지 않아요)
                if (online() && wdHidden()) return;                                  // 🙈 닉네임 숨김 = 말하기 없음
                S.me.say = s; S.me.sayT = performance.now() + SAY_MS; i.value = '';
                if (online()) send({ t: 'say', s });
            });
            return el;
        }
        async function openWorld(opt) {
            const wk = opt && opt.walk;                                           // 🚶 { from, to, done, name, plaza }
            if (wk && !wk.plaza) return walkOpen(wk);
            if (online() && !loggedIn()) {                                       // 🔒 로그인한 다꾸러만 (도련 11-02)
                if (window.showMsg) showMsg(('🔒 말랑달콤 다꾸러 ' + josa(TXT.meet, '은', '는') + '<br>로그인한 다꾸러만 들어올 수 있어요.<br><span style="font-size:12px;color:#777;">구글 로그인 뒤에 다시 와 주세요.</span>'));
                return;
            }
            if (typeof closeModal === 'function') { closeModal('serviceModal'); closeModal('moveModal'); }
            if (window.deskLeave) deskLeave();
            const el = build(); useMap('park');                                  // 👭 모임터 = 공원 맵
            el.classList.add('show'); document.body.classList.add('cal-on', 'world-on');
            S.on = true; S.key = {}; S.goal = null; S.hold = !!(opt && opt.hold);   // 🪪 hold = 맵만 먼저 (사람 없이 · 연결 전) → 주민증을 보여 주면 worldHoldGo 로 연결 (js/resident.js · 도련 12-19)
            S.me.name = wdName(); wdHidePaint();
            S.ev = opt && typeof opt.url === 'string' && /^(https?|wss?):\/\//.test(opt.url) ? { url: opt.url, name: String(opt.name || '🎉 이벤트 광장').slice(0, 30) } : null;   // 🎉 이벤트 광장 (js/service.js openEventWorld)
            const tt = el.querySelector('.wd-title'); if (tt && tt.firstChild) tt.firstChild.textContent = (S.ev ? S.ev.name : '🌳 말랑 광장') + ' ';
            el.classList.toggle('wd-ev', !!S.ev);
            status();
            if (!S.built) { el.classList.add('loading'); S.dollP = myDoll(); await Promise.all([loadAll(), S.dollP]); S.built = true; el.classList.remove('loading'); }
            else { if (!S.img.bg) { el.classList.add('loading'); await loadAll(); el.classList.remove('loading'); } if (S.dollP) await S.dollP; }                                     // 🚶 걷다가 아직 못 만든 인형 그림 (다른 다꾸러에게 보낼 그림)
            if (!S.on) return;
            spawn(); S.me.rise = 0;                                              // 👭 모임터 = 앞 잔디 동그라미 안에서 바로 시작 (도련 12-11 '분수로 걸어가지 말고')
            S.ras = {}; fit(); S.cam.x = S.me.x; S.cam.y = S.me.y; camClamp();
            cancelAnimationFrame(S.raf); S.last = 0; S.raf = requestAnimationFrame(loop);
            if (!S.hold) netOpen(); else status();
        }
        /* 🚶 걸어서 가기 : 혼자 (서버 없이) · 도착하면 광장을 닫고 done (그 가게 열기) */
        /* 🌙 가게 → 가게 = 곡선으로 (도련 12-18 '가게에서 가게로 갈 때 곡선으로 이동') : 출발 · 도착 사이 가운데를 광장 한가운데 쪽으로 당긴 2차 곡선
           · 곡선 위가 모두 걸을 수 있는 곳이면 그 길 · 아니면 덜 휘게 다시 · 다 안 되면 예전 길 찾기 (findPath) */
        function curvePath(a, b) {
            const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (d < .8) return null;
            let pu = -(b[1] - a[1]) / d, pv = (b[0] - a[0]) / d; if (pu + pv < 0) { pu = -pu; pv = -pv; }   // 가게 반대쪽 (도로 쪽) 으로 휘어요
            const mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2, near = (u, v) => Math.hypot(u - a[0], v - a[1]) < .45 || Math.hypot(u - b[0], v - b[1]) < .45;
            for (const f of [.3, .24, .18, .12, .06]) {
                const cu = mu + pu * d * f, cv = mv + pv * d * f, n = Math.max(16, Math.ceil(d / .12)), pts = []; let ok = true;
                for (let i = 1; i <= n && ok; i++) {
                    const t = i / n, r = 1 - t, u = r * r * a[0] + 2 * r * t * cu + t * t * b[0], v = r * r * a[1] + 2 * r * t * cv + t * t * b[1];
                    if (!near(u, v) && !walkUV(u, v)) ok = false;
                    if (i % 3 === 0 || i === n) pts.push([u, v]);
                }
                if (ok) return pts.map(p => xyOf(p[0], p[1]));
            }
            return null;
        }
        function walkPath(to) {
            S.path = curvePath(uvOf(S.me.x, S.me.y), to) || findPath(uvOf(S.me.x, S.me.y), to) || [xyOf(to[0], to[1])]; S.goal = null;
            let L = 0, px = S.me.x, py = S.me.y; S.path.forEach(([x, y]) => { L += Math.hypot(x - px, y - py); px = x; py = y; });
            S.pathK = Math.max(1, L / (SPEED * 2.2));                            // 2초쯤 (도련 12-10 "1~2초" → "약간 더 느리게")
        }
        async function walkOpen(wk) {
            if (S.on && !S.walk) netClose();                                    // 👭 모임터에서 메뉴로 = 연결을 먼저 끊어요 (맵이 달라요)
            if (typeof closeModal === 'function') { closeModal('serviceModal'); closeModal('moveModal'); }
            const el = build(); useMap('street');                                // 🏠 메뉴 이동 = 평지 + 메뉴 건물 맵
            el.classList.add('show', 'wd-walk'); document.body.classList.add('cal-on', 'world-on');
            S.on = true; S.key = {}; S.goal = null; S.ev = null; S.walk = wk;
            q('wdWalkTip').textContent = `🚶 ${wk.name || ''}${wk.name ? roOf(wk.name) : ''} 가는 중 · 화면을 누르면 바로 가요`;
            if (!S.built) { el.classList.add('loading'); S.dollP = myDoll(); await Promise.all([loadAll(), Promise.race([S.dollP, new Promise(r => setTimeout(r, 1200))])]); S.built = true; el.classList.remove('loading'); }
            else if (!S.img.bg) { el.classList.add('loading'); await loadAll(); el.classList.remove('loading'); }   // 인형이 늦으면 기본 모습으로 먼저 걸어요
            if (!S.on || S.walk !== wk) return;
            spawn(wk.from); S.me.rise = wk.fromHome ? 1 : 0;
            S.ras = {}; fit(); S.cam.x = S.me.x; S.cam.y = S.me.y - 40; camClamp();
            walkPath(wk.to);
            cancelAnimationFrame(S.raf); S.last = 0; S.raf = requestAnimationFrame(loop);
        }
        function walkEnd(force) {
            const wk = S.walk;
            if (!wk) return;                                                     // 👭 모임터 = 그냥 멈춰요
            if (wk.home && !force && !wk.sink) { wk.sink = true; S.path = null; S.goal = null; return; }
            if (!wk.home && !force && !wk.stop) { wk.stop = .3; S.path = null; S.goal = null; if (wk.to) [S.me.x, S.me.y] = xyOf(wk.to[0], wk.to[1]); return; }   // 🏪 가게 앞에서 0.3초 멈췄다가 들어가요 (도련 12-18 '정확한 가게에 들어간다는 느낌')   // 🏠 내 방 = 내려가는 모습 뒤에
            S.walk = null; S.path = null; S.goal = null; S.me.rise = 0;
            if (wk.to) [S.me.x, S.me.y] = xyOf(wk.to[0], wk.to[1]);
            closeWorld();
            setTimeout(() => { try { wk.done && wk.done(); } catch (e) { console.warn('🚶', e); } }, 30);
        }
        function closeWorld() {
            const el = q('worldRoom'); if (!el || !S.on) return;
            el.classList.remove('wd-walk'); if (S.walk) { S.walk = null; S.path = null; }
            if (S.hold) { S.hold = false; if (window.residentGateCancel) residentGateCancel('meet'); }   // 🪪 주민증을 안 보여 주고 나가요
            S.on = false; cancelAnimationFrame(S.raf); S.joy = null; S.key = {};
            netClose();
            S.ev = null; S.looks = null; lookOff();                              // 🎉 이벤트에서 나오면 평소 광장 · 내 인형
            el.classList.remove('show'); document.body.classList.remove('cal-on', 'world-on');
        }
        const typing = () => document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
        const modalUp = () => !!document.querySelector('.modal[style*="flex"]');
        document.addEventListener('keydown', e => {
            if (!S.on || modalUp()) return;
            if (S.walk) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { walkEnd(true); e.preventDefault(); } return; }
            if (e.key === 'Escape') { if (typing()) document.activeElement.blur(); else if (window.deskGoRoom) deskGoRoom(); else closeWorld(); return; }
            if (typing()) return;
            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd'].includes(k)) { S.key[k] = true; e.preventDefault(); }
            else if (e.key === 'Enter') { q('wdSayIn').focus(); e.preventDefault(); }
        });
        document.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete S.key[k]; });
        addEventListener('blur', () => { S.key = {}; });
        addEventListener('resize', () => { if (S.on && S.built) fit(); });
        document.addEventListener('visibilitychange', () => {
            if (!S.on) return;
            if (document.hidden) cancelAnimationFrame(S.raf);
            else { S.last = 0; S.raf = requestAnimationFrame(loop); if (online() && !N.ws && N.st !== 'again') netOpen(); }   // 돌아오면 끊긴 연결 다시
        });
        /* 🚶 장소 창 칸 톡 → 걸어서 (window 잡기 = 다른 칸 처리보다 먼저 · 도착하면 같은 칸을 한 번 더 눌러요 = 원래 하던 일) */
        const WK = { pass: false };
        const DOOR_AT = { shop: 1, booth: 1, share: 1, gacha: 1, tarot: 1, aqua: 1, claw: 1, stop: 1, post: 1 };   // deskHere() 이름 = 가게 (그 문 앞에서 출발)
        window.addEventListener('click', e => {
            if (WK.pass) return;
            const b = e.target.closest && e.target.closest('#moveModal .svc-cat[data-walk]'); if (!b || b.hidden) return;
            if ((window.UI && UI.menu && UI.menu()) || (window.ftOn && !ftOn('world')) || S.walk) return;   // 📱 폰 = 예전처럼 바로
            const gate = (b.getAttribute('onclick') || '').match(/residentGate\('(\w+)'/);   // 🪪 주민증 확인 먼저 (걸어가기 전에 · 도련 12-11 '모임터 들어가는데 확인 연출이 안 나와요')
            if (gate && window.residentGate && !WK.gated) { e.preventDefault(); e.stopImmediatePropagation(); residentGate(gate[1], () => { WK.gated = true; try { b.click(); } finally { WK.gated = false; } }); return; }
            const to = b.dataset.walk, here = window.deskHere ? deskHere() : 'room';
            const M = to === 'plaza' ? MAPS.park : MAPS.street;                  // 🗺 모임터 = 공원 맵 (아래에서 걸어 올라와요) · 그 밖 = 메뉴 건물 맵
            const from = to === 'plaza' ? (here === 'world' && S.on && S.map === 'park' ? uvOf(S.me.x, S.me.y) : M.home.out) : DOOR_AT[here] && M.doors[here] ? M.doors[here] : M.home.out;
            const dest = to === 'home' ? M.home.out : to === 'plaza' ? M.home.plaza : M.doors[to]; if (!dest) return;
            if (to === 'plaza' && online() && !loggedIn()) return;               // 🔒 로그인 안내는 원래 칸이 해요
            e.preventDefault(); e.stopImmediatePropagation();
            if (typeof closeModal === 'function') closeModal('moveModal');
            if (window.shopSceneOn && shopSceneOn()) shopSceneClose(true);
            if (window.deskReset) deskReset(); else if (window.deskLeave) deskLeave();
            const name = to === 'home' ? '내 방' : (b.querySelector('b') || b).textContent.replace(/\s+/g, ' ').trim();
            const again = () => { WK.pass = true; try { b.click(); } finally { WK.pass = false; } };
            openWorld({ walk: { from, to: dest, name, plaza: to === 'plaza', home: to === 'home', fromHome: from === M.home.out, done: again } });
        }, true);
        window.WORLD_BASE = () => (local() && window.WORLD_URL_TEST) || WORLD_URL;   // 🎉 이벤트 알림판 = 평소 광장 서버 /event (js/service.js evLiveCheck)
        window.openWorld = openWorld; window.closeWorld = closeWorld; window.WORLD = S;
        window.worldReconnect = () => { N.retry = 0; netOpen(); };
        window.worldHoldGo = () => { if (!S.on || !S.hold) return false; S.hold = false; status(); netOpen(); return true; };   // 🪪 주민증 PASS → 이제 연결 (사람들이 보여요)
        window.worldTapSt = () => { if (online() && S.on && N.st !== 'on' && N.st !== 'login') worldReconnect(); };   // '다른 창에서 들어갔어요' · '꽉 찼어요' 를 누르면 다시 들어가기
    })();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['world'] = true;
