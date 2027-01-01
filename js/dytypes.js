/* 말랑달콤 다이어리 - js/dytypes.js
   📐 다이어리 종류와 지금 권 : 어떤 다이어리가 있는지(상품 표 DY_TYPES 커버 · 노트 / DY_REFILLS 내지 / DY_FILES 표지 그림 / DY_LOOK 책상 위 책 모양) · 지금 어느 권인지(dyNow) · 종이가 몇 mm 인지
   쓰는 부품 : prod · app · dymaker · dyview · maker · pref
   ⚠ 브랜드 이름은 절대 쓰지 않아요 · 새 디자인 = 상품 하나 (코드는 그대로) */

        const DY_KEY = 'diary_type', DY_LOCAL = 'malang_diary_type';            // 고른 권 (설정.json · 게스트는 이 기기)
        /* 🧁 다이어리 디자인 = 서버 상품 (바인더커버 · 노트 · 상품 하나 = 디자인 하나) : { id, k 종류, g 이름, n 규격, mm, b 묶는 방식(ring · tn · spread · hard · thin), r 세로÷가로, c 색 } */
        const DY_TYPES = [], DY_PKINDS = [['바인더커버', '바인더'], ['노트', '노트']];
        function dyTypesBuild() {                                              // 🧁 서버 상품 그대로
            DY_TYPES.length = 0;
            DY_PKINDS.forEach(([K, k]) => (window.prodList ? prodList(K) : []).forEach(x => {
                const P = x.P || {};                                           // 🔎 상품 그대로 (빠지면 안 나와요)
                const hx = v => /^#[0-9a-f]{6}$/i.test(v || ''), lf = v => leafOf(x, v), pg = Math.round(+P.쪽수);
                if (!(+P.r > 0) || !['ring', 'tn', 'spread', 'hard', 'thin'].includes(P.b) || !String(P.표지색 || '') || !['테두리색', '강조색', '속지색'].every(n => hx(P[n])) || (k === '노트' && (!(pg > 0) || !lf(P.내지))) ||   /* 🗂️ 바인더 = 커버 (내지는 바인더내지 상품) */ !String(P.규격 || '') || !String(P.mm || '')) { console.warn('🧁 다이어리 상품 속성이 모자라요 :', K, x.id); return; }
                const lv = (Array.isArray(P.내지구간) ? P.내지구간 : []).filter(r => Array.isArray(r) && +r[0] >= 1 && +r[1] >= +r[0] && +r[1] <= pg && lf(r[2])).map(r => [+r[0], +r[1], lf(r[2])]);
                const c = (String(P.표지색).match(/#[0-9a-f]{6}/i) || [P.테두리색])[0];   // 책 그림 색 = 표지 첫 색
                DY_TYPES.push({ id: x.id, k, g: String(P.이름 || '').trim() || (k === '노트' ? '노트' : '바인더 커버'), named: !!String(P.이름 || '').trim(),   /* 🏷 이름 없어도 돼요 */ strap: P.b === 'ring' && !!P.스트랩, n: String(P.규격), mm: String(P.mm), b: P.b, r: +P.r, c, cols: { 표지색: String(P.표지색), 테두리색: P.테두리색, 강조색: P.강조색, 속지색: P.속지색 }, pg: k === '노트' ? pg : 0, lv: k === '노트' ? lv.reverse().concat([[1, pg, lf(P.내지)]]) : [], cvOnly: k === '바인더', rf0: String(P.처음내지 || ''), off: !!P.숨김, gift: !!P.처음받기 && !P.스토어, desk: P.처음책상 });   // 🎁 처음 선물 = 상품공방 체크 (도련 11-06 · js/dymaker.js dmkStarter)   // 구간 먼저 찾고 · 없으면 기본 내지
            }));
        }
        dyTypesBuild();
        /* 📁 다이어리 부품 = 상품 폴더의 코드 파일 (도련 11-18 · 2단계) : 표지.svg (겉 · 펼친 둘레 · 책상 위 권) · 🔗 링 = 앱 공통 링 하나 (js/book.js BOOK_RING · 도련 12-10 '모두 공통 링으로 통일')
           앱은 그 파일을 제자리에 깔기만 · 디자인(상품) id → { face, ring } 주소 · 바인더 · 노트 */
        const DY_FILES = {};
        function dyFilesBuild() {
            Object.keys(DY_FILES).forEach(k => delete DY_FILES[k]);
            ['바인더커버', '노트'].forEach(K => (window.prodList ? prodList(K) : []).forEach(x => { const u = x.u || {}, wh = (x.wh && x.wh.표지) || []; const k = +wh[0] > 100 ? 100 / wh[0] : 1; if (u.표지) DY_FILES[x.id] = { face: u.표지, fw: (+wh[0] || 0) * k, fh: Math.round((+wh[1] || 0) * k * 1e3) / 1e3 }; }));   // 🧵 webp 표지 (셰이더 재질 · px) = 가로 100 으로
        }
        dyFilesBuild();
        /* 📐 책상 위 책 모양 = 표지 상품 속성 '책모양' (도련 12-10 '깃 = 기능 · 디자인은 상품공방') : { 선굵기, 책등너비, 모서리: [책등 쪽, 앞쪽], 종이두께, 이름판바탕, 이름판글씨 } (책상 px)
           색 = 표지 · 테두리 · 강조색 (다꾸러가 고른 색도 그대로) · 앱 = js/deskvol.js dkvMake 가 그 값으로 접어 그려요 · 상품 아닌 직접 만든 표지 = css 기본 */
        const DY_LOOK = {};
        function dyLookBuild() {
            Object.keys(DY_LOOK).forEach(k => delete DY_LOOK[k]);
            ['바인더커버', '노트', '스티커바인더', '이형지북'].forEach(K => (window.prodList ? prodList(K) : []).forEach(x => { const L = x.P && x.P.책모양; if (L && typeof L === 'object') DY_LOOK[x.id] = L; }));
        }
        dyLookBuild();
        window.dyBookLook = id => DY_LOOK[id] || null;
        window.dyFaceCss = (id, u) => { const f = DY_FILES[id]; if (!(f && f.face && f.fw > 0 && f.fh > 0)) return 'none'; return u === 'px' && f.fw >= 100 ? `url("${f.face}") center / 100% 100% no-repeat` : `url("${f.face}") 0 0 / ${f.fw}${u || 'cqw'} ${f.fh}${u || 'cqw'} repeat`; };   // 📐 표지 = 규격 크기 한 장 (도련 11-28 · 그림 1 = 종이 폭 1% · 가로 100 = 한 장) : 다이어리 겉 · 펼친 둘레 (cqw) = 그대로 · 책상 위 권 · 견본 (px) = 그 칸에 한 장 · 작은 한 칸 = 이어 깔기
        /* 📄 바인더 내지 = 서버 상품 (쪽수 · 내지 구간)
           규격 = 같은 크기 표지에만 끼워요 · 🧩 받으면 바인더내지 재료 (js/dyshop.js dyShopList · js/dymaker.js) */
        const DY_REFILLS = [];
        function dyRefillsBuild() {
            DY_REFILLS.length = 0;
            (window.prodList ? prodList('바인더내지') : []).forEach(x => {
                const P = x.P || {}, pg = Math.round(+P.쪽수), lf = v => leafOf(x, v);   // 🗒️ 그 폴더의 내지 그림 (js/prod.js)
                if (!String(P.규격 || '') || !String(P.mm || '') || !(+P.r > 0) || !lf(P.내지) || !(pg > 0)) { console.warn('🧁 바인더 내지 속성이 모자라요 :', x.id); return; }
                const lv = [[1, pg, lf(P.내지)]].concat((Array.isArray(P.내지구간) ? P.내지구간 : []).filter(r => Array.isArray(r) && +r[0] >= 1 && +r[1] >= +r[0] && +r[1] <= pg && lf(r[2])).map(r => [+r[0], +r[1], lf(r[2])]));
                DY_REFILLS.push({ id: x.id, g: String(P.이름 || '').trim() || '바인더 내지',   /* 🏷 이름 없어도 돼요 */ n: String(P.규격), mm: String(P.mm), r: +P.r, lf: lf(P.내지), pg, lv, off: !!P.숨김 });
            });
        }
        dyRefillsBuild();
        window.dyStrapOf = pid => { const d = DY_TYPES.find(x => x.id === pid); return !!(d && d.strap); };   // 🔘 그 표지 상품이 스트랩인지 (js/binderroom.js)
        if (window.prodHook) prodHook(() => { dyTypesBuild(); dyFilesBuild(); dyLookBuild(); dyRefillsBuild(); });                          // 📦 내 실물 (js/mine.js)
        const DY_DEF = 'basic';                                                // '다이어리가 없어요' (가진 권이 하나도 없을 때)
        const DY_NONE = { id: DY_DEF, k: '다이어리', g: '다이어리', n: 'A6', mm: '105×148', b: 'thin', r: 1.409524, c: '#ffb6c1' };   // 그때의 빈 모양
        const DY_TAB = ['다이어리', '노트', '바인더'];                         // 고르기 창 위 카테고리 = k (도련 · 10-18 : 실물 모양으로 · 저장 폴더는 나누지 않아요 · 다이어리.json kind)
        /* 📕 그 권 폴더 / 다이어리.json 내용 : 권 id · 디자인 · 규격 · 쪽수 · days { 3: '2026-10-18' } = 쪽마다 처음 꾸민 날 (달력이 쪽 파일을 다 안 열고 이것만 읽어요) */
        function dkInfo(o) {                                                    // 다이어리.json 내용
            return { id: o.id || 'dk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), design: o.design || '', spec: o.spec || '', kind: o.kind || '노트', pages: o.pages || 0, days: o.days && typeof o.days === 'object' ? o.days : {}, ...(o.own ? { own: o.own } : {}), ...(o.gone ? { gone: 1 } : {}) };   // own · gone = 🏷 이름표 (js/dyrescue.js)
        }
        const DY_H = 700;                                                      // 페이지 높이 기준 (규격 mm 를 모르는 다이어리만 · 예전 기준)
        /* 📏 실제 크기 비율 (도련 11-16 · 시험 : CSS 기준) : 1mm = 96 ÷ 25.4 ≈ 3.78px · 다이어리 한 쪽 = 규격 mm × 이 값 (A7 은 작게 · A5 는 크게 · 실제와 같은 비율)
           화면에는 펼친 다이어리 자기 크기가 화면에 닿을 때부터 줄여요 (js/pagesize.js refreshLayout · 도련 11-16) */
        const MM_PX = MK.MMPX;                                                  // = 96 ÷ 25.4 (js/maker.js 한 곳 · 🛠 상품공방도 같은 값)
        /* 📏 종이 기본 크기 (mm) = js/maker.js MK.MM 한 곳 (상품공방과 같은 값 · 크기를 안 정한 종이만) */
        const PAPER_MM = MK.MM;
        /* 🏷️ 스티커 그림 px → 페이지 px (도련 11-16) : 지금까지 만든 스티커 · 시트 그림은 '1mm ≈ 4.35px' (A6 148mm = 644px) 로 그려져 있어요 → 붙일 때 MM_PX 기준으로 줄여요
           dyImgK() = 그림 1px 이 지금 펼친 페이지에서 몇 px 인지 (화면에 맞춰 줄인 만큼도) · 그림은 선명한 그대로 (줄여 보일 뿐) */
        const STK_MM = MK.STK_MM, IMG_K = MM_PX / STK_MM;
        document.documentElement.style.setProperty('--stk-mm', STK_MM); document.documentElement.style.setProperty('--dk-tilt', MK.DESK_TILT + 'deg');   // css 🛏 눕힌 각도 (js/maker.js)   // css 🤍 이형지북 스티커 실제 크기
        const dyMm = t => { const m = String(t && t.mm || '').split(/[×x*]/).map(Number); return m[0] > 0 && m[1] > 0 ? m : null; };   // '105×148' → [105, 148]
        function dyPaper(t) {                                                  // 꾸미는 종이 한 쪽 [가로, 세로] px (테두리 · 날짜바 빼고)
            const m = dyMm(t); if (m) return [m[0] * MM_PX, Math.round(m[1] * MM_PX)];
            const ch = DY_H - PAGE_BORDER * 2 - PAGE_HEADER_H; return [ch / t.r, ch];
        }
        const dyFind = id => DY_TYPES.find(t => t.id === id) || (typeof dmkGet === 'function' ? dmkGet(id) : null);   // 📓 내가 만든 노트 · 바인더도 (js/dymaker.js)
        const dyNow = () => dyFind(prefGet(DY_KEY, DY_LOCAL)) || (typeof dmkAll === 'function' && dmkAll()[0]) || DY_NONE;   // 지금 권 = 고른 권 → 가진 권 중 새것 → 없으면 빈 모양
        const dyLook = dyNow;

        window.MM_PX = MM_PX; window.PAPER_MM = PAPER_MM; window.dyMmOf = t => dyMm(t || dyLook()); window.STK_MM = STK_MM;
        window.dyImgK = () => { const b = document.getElementById('diaryBook'), d = dySize(), h = b && b.clientHeight; return IMG_K * (h > 0 && d.h ? h / d.h : 1); }; window.dyLook = dyLook;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dytypes'] = true;
