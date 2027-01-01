/* 말랑달콤 다이어리 - js/own.js
   🎒 내 종이 공통 : 종류 표(OWN_KIND) · 어디에 저장하나 · 실패 안내 글
   쓰는 부품 : owndesign · drvname · drive · coll */

/* 🎒 유한 스티커 공통 시스템 (도련 10-25 · 모든 스티커 종류가 같이 써요)
   - 스티커는 '내 것'(소장 종이)이어야만 붙일 수 있어요 → 🏪 기본상품점에서 받거나 · ✂️ 직접 만들거나 · (나중에) 🛍️ 사거나
   - 종이 한 장 = 파일 하나 (씰 종이 한 장 · 나중에 테이프 한 롤 · 떡메 한 묶음 …) · 받을 때마다 새 종이 (같은 스티커도 따로 · 고유 id)
   - 한 칸을 떼어 페이지에 붙이고 일기가 저장되는 순간 그 칸은 영원히 사라져요
       · 그 칸의 그림을 지운 새 파일을 만들고 옛 파일은 완전 삭제 (구글 드라이브 휴지통 · 옛 버전 기록에도 안 남아요)
       · 마지막 칸을 쓰면 종이 파일도 완전 삭제 → 🧺 바구니에서 사라져요
   - 다른 기기에서 이미 쓴 칸이면 : 붙이려던 스티커를 페이지에서 빼고 알려 줘요 (늘 드라이브의 지금 모습을 다시 읽고 고쳐요)
   - 저장 (도련 10-26 · 폴더 한 줄 확정 · 11-05 목록도 종류마다) : 말랑달콤 / 씰 · 조각 · 모조지 · 마테 · 떡메 · 메모지 · 속지 /
                       목록1.json · 목록2.json … (그 종류 바구니 목록 · 올리는 크기 55KB씩 글자만 · 1349) + 목록N_썸네일.json (그림 정보) · 스티커첩.json (그 종류 바인더 · 이형지북) · 목록_백업.json · 스티커첩_백업.json · 씰_상품번호-시각무작위.json (종이 한 장씩)
       · 목록을 종류마다 나눈 까닭 (도련 11-05) : 스티커가 몇 년 쌓여도 한 칸 쓸 때 그 종류 목록만 읽고 써요 (한 파일이면 1,000장 = 약 1MB 를 매번) · 깨져도 그 종류만
       · 종류는 받을 때 정해지고 바뀌지 않아요 → 파일이 폴더 사이를 옮겨 다니지 않아요 · 바구니 · 바인더 · 이형지도 종류마다라 목록 사이를 옮길 일이 없어요
       · 종이 파일은 종류(씰_…)로 시작 → 목록 · 스티커첩과 섞이지 않아요 (되살리기 · 백업에서 빼기)
       · 받은 곳(기본 · 만든 것 · 선물 …)도 폴더로 나누지 않아요 (종이 파일 안 from)
       · 예전 '스티커목록' 폴더(목록.json 하나)는 안 써요 (개발 중이라 옮기는 코드 없음) · 공유하기는 같은 종류 폴더에 내-/받은- 이름으로 (js/coll.js stkColl · 보류)
       · 🛟 백업 : 종류마다 그날 그 종류 목록을 처음 잘 읽었을 때 3초 뒤 하루 한 번 _백업 으로 복사 → 그 종류 목록이 없어지거나 깨지면 백업 + 그 폴더의 종이 파일로 되살려요 (ownRescue)
       · 화면 쪽은 종류를 알려 줘요 : ownOpen(force, 종류) · ownList(force, 종류) · ownPeek(종류) · ownAlbumGet(force, 종류) (종류를 안 주면 모든 종류) · O.idx · O.album = 읽어 둔 종류를 합친 모습
       · 모두 암호화(AES-GCM · 계정마다 다른 열쇠) → 드라이브에서 열어 봐도 그림이 아니고, 다른 계정으로 옮겨도 못 열어요
       · ☁ 구글로 이동할 때는 종이까지 100% 그대로 옮겨요 (js/devsave.js dvLogin · 도련 11-09 · 백업 zip 은 없앴어요)
       · 말랑달콤 폴더를 지우면 모두 사라지고 되돌릴 수 없어요 (진짜 문구를 불태운 것과 같아요 · 도련)
   - 📁 로그인 없이 폴더에 저장 = 드라이브와 똑같이 (js/devsave.js vfsFetch) · 👀 구경만 = 이 창을 닫으면 사라져요 (일기처럼)
   - 줄어드는 방식 (도련 10-25) : 칸 = 🏷️ 씰(😀 이모지 포함) · 🧩 조각 (뗀 칸만 비어요)
                               수량 = 🎀 테이프 (붙인 길이만큼 · 한 롤 = 상품 롤길이 px (내가 만든 것 OWN_MINE_Q)) · 🧻 떡메 · 📝 메모지 (한 장씩 · 한 묶음 50장) · 📃 속지 (깔면 끝)
                               종이 = 📄 모조지 (오린 자리만 비고 남은 종이는 계속 · 거의 다 오리면 끝)
   - 목록 한 칸 : { id, f : 종이 파일 id, k : 종류, n : 칸 수, u : [쓴 칸 번호] · q0 · q : 처음 · 남은 수량, at : 받은 때, from : 'basic' 무료(기본상품점 · 처음받기) · 'gift' 선물(캡슐 …) · 'mine' 내가 만든 · 'share' 공유로 받은 · 'paid' 산 것 (도련 11-09 · 상품 분류 다섯) · start : 1 = 처음받기 · via = 선물 종류 · rel : 1 = 이형지에서 떼어 낸 종이 (분류는 원래 종이 것),
                   nm : 이름, us : [기본스티커 그림 주소] (바구니 미리보기) · th : 작은 그림 · ts : 🔤 글씨스티커 }
   - 종이 파일 : { v, id, k, from, nm, ts, baked : 하얀 테두리를 이미 둘렀는지, imgs : [그림 data · 쓴 칸은 null], wh : [[가로, 세로]], gh : [쓴 칸의 모양 실루엣 PNG · 11-09], q0 · q, x : 종류마다 정보 }
   ※ 파일 불러오는 순서 : drive → coll → … → own → basket (index.html) */

        const OWN_SALT = 'malang-own|v1|softsweetdiary';
        const OWN_KIND = { seal: '씰', piece: '조각', paper: '모조지', tape: '마테', tk: '떡메', memo: '메모지', leaf: '속지' };   // 종이 파일이 사는 종류 폴더 (말랑달콤 바로 아래)
        const ownKindPath = k => dirPath(OWN_KIND[k] || '기타');
        const OWN_KS = Object.keys(OWN_KIND);
        /* 📋 종류마다 목록 (도련 11-05) : 그 종류 폴더 안에 · _ 로 시작해서 종이 파일(무작위 이름)과 섞이지 않아요 */
        /* 📚 목록 나눠 담기 (도련 11-20 · 저장 정리 1단계 · 03 저장지도) : 종류 폴더 / 목록1.json · 목록2.json … = 올리는 크기 55KB씩 (js/drvchunk.js chunkPlace · 도련 11-21) · 글자만 (가진 것 · 남은 수 · 쓴 칸)
             + 목록1_썸네일.json … = 그 파일 줄들의 그림 정보 (th 줄인 그림 · us 상품 그림 주소 · L 시트 배치) = 받을 때 · 만들 때만 바뀌어요 (스티커를 써도 안 바뀌어요)
             · 화면 · 코드는 예전처럼 줄 하나에 다 (읽을 때 합치고 · 쓸 때 나눠요) · 한 번 들어간 줄은 처음 파일에 그대로 · 새 줄 = 마지막 파일 (가득 차면 다음 번호)
             · 저장 = 바뀐 파일만 · 다 빠진 뒤쪽 파일은 지워요 · 🚛 영구삭제 칸 = 목록1.json · 찾기 = 'name contains 목록' 한 번 (스티커첩 파일과 같이) */
        const OWN_SIDE = ['th', 'us', 'L'];
        const ownIdxName = n => '목록' + n + '.json', ownThName = n => '목록' + n + '_썸네일.json';
        const ownChunkOf = nm => { let m = /^목록(\d+)\.json$/.exec(nm || ''); if (m) return { t: 'L', n: +m[1] }; m = /^목록(\d+)_썸네일\.json$/.exec(nm || ''); return m ? { t: 'T', n: +m[1] } : null; };
        /* 📒 스티커첩도 나눠 담기 (도련 11-20 · 저장 정리) : 스티커첩1.json · 스티커첩2.json … = 책(📒 바인더 + 🤍 이형지북) 올리는 크기 55KB씩 (chunkPlace) · 한 번 든 책은 처음 파일 그대로 · 새 책 = 마지막 파일 · 저장 = 바뀐 파일만 · g (종류 표시) = 스티커첩1 */
        const ownAlbName = n => '스티커첩' + n + '.json';
        const ownAlbPre = fs => { const A = [], seen = new Set(); (fs || []).forEach(x => { const m = /^스티커첩(\d+)\.json$/.exec((x && x.name) || ''); if (m && +m[1] > 0 && !seen.has(+m[1])) { seen.add(+m[1]); A.push([+m[1], x.id]); } }); A.sort((a, b) => a[0] - b[0]); return A.length ? { A } : null; };
        const ownPre = fs => { const P = { L: [], T: [] }, seen = new Set(); (fs || []).forEach(x => { const c = ownChunkOf(x && x.name); if (c && c.n > 0 && !seen.has(c.t + c.n)) { seen.add(c.t + c.n); P[c.t].push([c.n, x.id]); } }); P.L.sort((a, b) => a[0] - b[0]); P.T.sort((a, b) => a[0] - b[0]); return P.L.length ? P : null; };   // 🛟 백업 파일은 없앴어요 (도련 11-17 · 깨짐 = 올릴 때 구글 지문 md5 확인)
        const OWN_PEND = 'malang_own_pend', OWN_FRESH = 15000;

        const OWN_MINE_Q = new Proxy({}, { get: (t, k) => ({ tape: ownTapeQ(ownRules().tape), tk: ownRules().tk, memo: ownRules().memo, leaf: ownRules().leaf })[k] });       // ✂️ 내가 만든 것만 (상품이 아니라 앱 규칙 · 🧁 상품은 상품공방 값 q0 = 롤길이 · 묶음장수 · 도련 11-02)            // 🎀 한 롤 길이(px · 한 번에 170 쯤 → 열 번 남짓) · 🧻 📝 한 묶음 장 수 (실제 떡메 50 · 100매 중 · 도련 10-25) · 📃 한 장
        const ownHas = e => e.q0 ? e.q > 0 : e.u.length < e.n;                  // 아직 남았어요
        const ownAlive = e => !e.bin && ownHas(e);                                 // 🗑 버린 종이(bin = 버린 때)는 바구니 · 만든 것 어디에도 안 보여요 (js/bin.js · 30일 뒤 영구 삭제)
        const O = { kw: '', key: null, kd: {}, idx: null, album: null, noR: new Set(), mem: null, q: Promise.resolve(), subs: new Set(), replayed: '', spent: new Set() };   // spent = 이 창에서 다 쓴 종이 (도련 11-09 · 꺼내 둔 스티커창이 바구니의 옛 목록을 보고 다시 그리지 않게 · outsheet.js dsEntry)   // kd = 종류마다 (ownK) · idx · album = 모든 종류를 합친 모습 (ownMerge)
        /* ---------- 어디에 (드라이브 · 이 브라우저 = 'drive' / 구경만 = 'mem' / 아직 = '') ---------- */
        const ownMode = () => typeof drive === 'undefined' ? '' : drive.guest ? 'mem' : drive.ready ? 'drive' : '';
        const ownWho = () => ownMode() === 'mem' ? 'guest' : ((typeof COLL !== 'undefined' && COLL.who) || 'me');
        function ownReset() {
            const w = ownWho();
            if (O.kw === w) return;
            O.kw = w; O.key = null; O.kd = {}; O.idx = null; O.album = null;
            if (ownMode() === 'mem') O.mem = { idx: {}, files: new Map(), alb: {}, gone: {} };   // 종류마다
        }

        /* 실패 이유 → 알림 글 */
        function ownErrText(e) {
            const c = e && e.code;
            if (c === 'ready') return '구글 계정으로 로그인하거나 🏠 로그인 없이 다꾸할 때 쓸 수 있어요.';
            if (c === 'crypto') return '이 브라우저에서는 스티커를 열 수 없어요.';
            if (c === 'corrupt') return '스티커 목록을 읽을 수 없어요.<br><span style="font-size:12px;color:#777;">다른 계정의 말랑달콤 폴더이거나 파일이 깨졌어요.</span>';
            if (c === 'full') return '☁ 구글 드라이브 저장공간이 가득 찼어요.';
            if (c === 'auth') return '다시 로그인해 주세요.';
            if (c === 'relfull') return '이 페이지는 가득 찼어요. 다른 페이지에 붙여 주세요.';
            if (c === 'gone') return '스티커첩이 바뀌었어요. 다시 열어 주세요.';
            if (c === 'try') return '🏪 상품점 시연 중에는 저장되지 않아요.';
            return '인터넷 연결을 확인한 뒤 다시 해 주세요.';
        }

        window.OWN_KIND = OWN_KIND; window.ownErrText = ownErrText; window.ownMode = ownMode;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['own'] = true;
