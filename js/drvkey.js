/* 말랑달콤 다이어리 - js/drvkey.js
   🗂 어느 값이 어느 파일로 : 설정 · 책상배치 · 카페 파일 표
   쓰는 부품 : drvname */

        /* ---------- 키 ↔ 파일 ---------- */
        function parsePageKey(k) { const r = PAGE_KEY_RE.exec(k); return r ? { b: r[1], n: +r[2], ck: r[3] || '' } : null; }
        const isPageKey = k => PAGE_KEY_RE.test(k), isBookKey = k => BOOK_KEY_RE.test(k), isStateKey = k => STATE_KEY_RE.test(k);
        const STATE_FILE = '상태.json';
        const isOwnFile = k => isPageKey(k) || isBookKey(k) || isStateKey(k);    // 키 하나가 드라이브 파일 하나 (펼침면 · 다이어리.json · 상태.json)
        function keyLabel(k) { if (isStateKey(k)) return '다이어리 상태'; const p = parsePageKey(k); return p ? (p.n ? `${p.n}번째 펼침면` : '표지') : '다이어리'; }   // 📖 화면 글만 펼침면 (파일 이름 fileOfKey '-3페이지.json' 은 그대로 · 도련 11-24)
        function isSettingKey(k) { return k.startsWith('diary_') || VAULT_KEYS.includes(k); }
        /* 설정 키가 드라이브의 어느 파일로 가는지 : 'cafe' · 'split' · 'settings' */
        function keyFile(k) { if (CAFE_KEYS.includes(k)) return 'cafe'; for (const w of DESK_WHICH) if (DESK_FILE_KEYS[w].includes(k)) return w; return 'settings'; }
        /* 설정 파일 2개 : 어디에 · 무슨 이름으로 · drive 의 어느 칸에 기억 */
        const KEY_FILES = {
            settings: { path: SETTINGS_PATH, name: SETTINGS_FILE_NAME, prop: 'settingsFile' },
            cafe: { path: CAFE_PATH, name: CAFE_FILE_NAME, prop: 'cafeFile' },
            desk: { path: DESK_PATH, name: DESK_FILE_NAME, prop: 'deskFile' },     // 🪑 설정 / 배치1.json … = 자리 (책상 위 · 서랍 속 · 문구의 집 · 다이어리 · 봉투 · 도련 11-21 서랍장 파일을 합쳤어요)
            dkown: { path: dirPath(DIRS.desk), name: '목록', prop: 'deskOwnFile', lazy: 1 },   // 🪑 백 = 소품 / 목록1.json · 목록2.json … (올리는 크기 55KB씩 · 도련 11-07 · 벽지 · 책상판도) // 🔐 가진 소품 전부 (보관함 포함 · 이게 '가진 것' · 도련 11-06) · 💤 앱을 켤 때 안 읽어요 = 책상은 배치.json 만으로 · 소품함 · 꾸미기 · 받기 · 버리기 때 (도련 11-07 · js/deskown.js dkOwnReady)
            gdown: { path: dirPath(DIRS.gd), name: '목록', prop: 'gdOwnFile' },   // 🔐 가진 문구 전부 = 백 문구 / 목록1.json … (올리는 크기 55KB씩 · 앱을 켤 때 읽어요 = 필기구 · 문구의 집 · 도련 11-07)
            deskset: { path: DESK_PATH, name: '책상설정', prop: 'deskSetFile' },  // ⚙ 기능 연결 · 벽지 · 책상판 · 받은 공유 번호
            dyown: { path: DIARY_PATH, name: '목록', prop: 'dyOwnFile' },   // 📚 목록1.json … (올리는 크기 55KB씩 · 도련 11-20 · 권 번호 · 규격 표 = 목록1)   // 🔐 백 = 다이어리 / 목록.json : 쓸 수 있는 권 하나에 한 줄 (from · 도련 11-07 · 981 · 앱을 켤 때 읽어요 · js/dyown.js)
            bmown: { path: DIARY_PATH, name: '바인더재료목록', prop: 'bmOwnFile', lazy: 1 },   // 📚 바인더재료목록1.json … (올리는 크기 55KB씩 · 도련 11-20)   // 🧩 🔐 다이어리 / 바인더재료목록.json : 가진 표지 · 내지 재료 (두 칸 · 💤 조립 · 만들기 · 받을 때 · 도련 11-08 폴더 둘을 합쳤어요)
            esown: { path: dirPath(DIRS.emptyBook), name: '목록', prop: 'esOwnFile', lazy: 1 },   // 📚 목록1.json … (올리는 크기 55KB씩 · 도련 11-20)   // 📥 🔐 빈스티커첩 / 목록.json : 받았지만 아직 어느 스티커 정리에 쓸지 안 정한 📒 바인더 · 🤍 이형지북 (두 칸 · 불러오면 그 종류 스티커첩.json 으로 · 💤 · 도련 11-08 · js/abbook.js FR)
            bgown: { path: dirPath(DIRS.pattern), name: '목록', prop: 'bgOwnFile', lazy: 1 },   // 📚 목록1.json … (올리는 크기 55KB씩 · 도련 11-20)  // 🔐 가진 배경지 = 배경지 / 목록.json (도련 11-07 · 💤 앱을 켤 때 안 읽어요 · 🌈 배경지 창 · 샵 · 휴지통에서 쓸 때 keyFileLoad · 처음 온 다꾸러는 바뀔 때 처음 생겨요)

            me: { path: DESK_PATH, name: '내정보', prop: 'meFile' }              // 🔐 잠금 · 별명 · 생년월일 · 연락처 (도련 11-06 · 개인정보)
        };
        /* 🔐 암호 보관 : 출석 · 화분 기록은 설정.json 에서 무엇인지 알아볼 수 없게 저장해요
           - 이름도 뜻 없는 글자 (VAULT_KEYS) · 내용은 뒤섞은 글자 + 앞 7자리 확인 표시
           - 누가 글자를 하나라도 고치면 확인 표시가 맞지 않아서 그 기록은 버리고 처음부터 (고칠 이유가 없게) */
        const VAULT_KEYS = ['zq7k2m', 'xr4p9w', 'hk5t2v'];   // hk5t2v = 💗 하트 지갑 (js/heart.js · 도련 12-08)
        /* 🪑 책상배치 폴더 = 역할마다 파일 하나 (도련 11-06 · 예전엔 배치.json 하나에 목록 · 자리 · 설정이 다 있었어요) · 모두 🔐 계정 열쇠 · 바뀐 파일만 올라가요 (소품을 옮기면 배치.json 만) */
        const DESK_FILE_KEYS = {
            desk: ['diary_desk_pos', 'diary_gd_at', 'diary_desk_tape', 'diary_pencase', 'diary_desk_dy', 'diary_desk_bags', 'diary_desk_home'],   // 📍 배치.json : 책상 위 소품 자리 · ✏️ 문구의 집 · 🎀 정리함에 꽂힌 롤 · 👝 보관함에서 펜꽂이에 꽂은 필기구 (도련 11-06) · 📔 책상 위 다이어리 · 🛍️ 봉투 · 상품을 넣은 소품
            dkown: ['diary_desk_own', 'diary_skin_own', 'diary_dk_gone'],   /* 소품 + 🧱 🪵 벽지 · 책상판 (지금 고른 것은 책상설정.json 'diary_desk_skin') */                                                                        // 🔐 _소품목록.json
            gdown: ['diary_gd_own', 'diary_gd_gone'],                                                                          // 🔐 문구 / 목록N.json
            deskset: ['diary_desk_fn', 'diary_desk_skin', 'diary_share_got', 'diary_room_dark', 'diary_room_win', 'diary_win_side'],                                 // ⚙ 책상설정.json
            dyown: ['diary_own', 'diary_books'],   /* diary_books = 목록 줄 → 그 권 폴더 */                                                              // 🔐 다이어리 / 목록.json : 권마다 한 줄 (js/dyown.js)
            bmown: ['diary_cover_own', 'diary_refill_own', 'diary_case_own'],                                                   // 🧩 다이어리 / 바인더재료목록.json (표지 · 내지)
            esown: ['diary_sbd_own', 'diary_rlb_own'],                                                        // 📥 빈스티커첩 / 목록.json (📒 바인더 · 🤍 이형지북)
            bgown: ['diary_bg_own', 'diary_bg_gone'],                                                                          // 🔐 배경지 / 목록.json (💤 lazy)

            me: ['diary_lock', 'diary_id_nick', 'diary_tojeong_birth', 'diary_fp_contacts', 'diary_fp_block']   // 🔐 내정보.json : 🔒 잠금(해시) · 별명 · 생년월일 · 폰 연락처 · 🚫 차단 (12-10)
        };
        const DESK_WHICH = Object.keys(DESK_FILE_KEYS);
        const isDeskFile = w => DESK_WHICH.includes(w);

        const DESK_START = DESK_WHICH.filter(w => !KEY_FILES[w].lazy && KEY_FILES[w].path === DESK_PATH);   // 🪑 설정 폴더 = 한 번에 찾아요 (배치 · 책상설정 · 내정보)
        const DESK_START2 = DESK_WHICH.filter(w => !KEY_FILES[w].lazy && !DESK_START.includes(w));   // 🚀 켤 때 읽는 백 목록 (✏️ 문구 · 📔 다이어리 · 설정 폴더 밖 · 동시에)          // 🚀 앱을 켤 때 읽는 것 (설정 폴더 · 💤 lazy 는 빼요 · 도련 11-07)
        const CAFE_MOVED = ['diary_cover_tip', 'diary_draft_where', 'diary_draft_take', 'diary_new', 'diary_notice_seen', 'diary_type', 'diary_desk_seat', 'diary_gd_main'];   // 📒 자주 바뀌는 것 = 설정 → 기록 (도련 12-18 '자주 안 바뀌는 건 설정 · 자주 바뀌는 건 기록') : 📍 임시보관 알림 · ✨ NEW · 📢 본 공지 · 📒 지금 고른 다이어리 · 마지막 다꾸 권 · 지금 고른 날짜형 권 · 🗄️ 문구 서랍 기억
        const CAFE_KEYS = VAULT_KEYS.concat(['diary_cycle', 'diary_dday', 'diary_psy', 'diary_arcade_best'], CAFE_MOVED);   // 📒 기록.json 으로 가는 키

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvkey'] = true;
