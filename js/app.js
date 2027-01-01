/* 말랑달콤 다이어리 - js/app.js
   공통 상태값 · 알림창 · 글꼴 목록 · 페이지 목록 · 시작(window.onload)
   쓰는 부품 : textpanel · pagesize · login · book · note · onlyone · pageturn
   ※ 파일 불러오는 순서: drive → app → page → elements → settings → service (index.html 참고) */
        let currentDate = bookSpot(0);                                      // 📍 지금 보는 쪽 (js/book.js BookSpot · 0 = 표지) · 바꿀 땐 curSet
        function curSet(v) { currentDate = bookSpot(v.n); }
        let isCoverOpen = false;
        let selectedElement = null;
        let zIndexCounter = 10;

        /* 페이지 크기 : 다이어리마다 정해져요 (js/dyview.js dySize) */
        const PAGE_BORDER = 4, PAGE_HEADER_H = 48;
        let liveSize = null;
        let layoutDirty = false;

        /* 커스텀 예쁜 메시지 모달 로직 (alert / confirm 대체) */
        let msgResolve = null;
        /* 창 모습 · 글 나누기 = 💬 기본 창 하나 (js/note.js · css/note.css) */
        function showMsg(msg, isConfirm = false) {
            return new Promise((resolve) => {
                msgResolve = resolve;
                notePaint(document.querySelector('#customAlertModal .note-card'), String(msg == null ? '' : msg), isConfirm, document.getElementById('customAlertConfirmBtn').textContent);
                document.getElementById('customAlertCancelBtn').style.display = isConfirm ? 'block' : 'none';
                document.getElementById('customAlertModal').style.display = 'flex';
            });
        }
        /* 🚨 경고 = 하트 대신 경광등 (노란빛이 깜박 · 도련 11-23 · 📱 다른 기기가 켜져 있을 때 js/onedev.js openTell) : 닫으면 다시 하트 */
        async function showWarn(msg) {
            const c = document.querySelector('#customAlertModal .alert-card');
            if (!c.querySelector('.dk-siren')) c.insertAdjacentHTML('beforeend', '<span class="dk-siren" aria-hidden="true"><svg viewBox="0 0 72 80"><defs><linearGradient id="dkSrDome" x1="0" x2="1"><stop offset="0" stop-color="#b3121f"/><stop offset=".35" stop-color="#ff3b45"/><stop offset=".6" stop-color="#ff6a70"/><stop offset="1" stop-color="#a80f1b"/></linearGradient><linearGradient id="dkSrBase" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a4048"/><stop offset="1" stop-color="#231c22"/></linearGradient><radialGradient id="dkSrCore" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#fff27a"/><stop offset=".62" stop-color="#ffc400"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient><clipPath id="dkSrClip"><path d="M14 58 L16 22 Q17 8 36 8 Q55 8 56 22 L58 58 Z"/></clipPath></defs><path d="M14 58 L16 22 Q17 8 36 8 Q55 8 56 22 L58 58 Z" fill="url(#dkSrDome)" stroke="#7a0c16" stroke-width="2"/><g clip-path="url(#dkSrClip)"><ellipse class="dk-sr-core" cx="36" cy="36" rx="15" ry="15" fill="url(#dkSrCore)"/><path d="M16 30 Q36 24 56 30" stroke="#c81825" stroke-width="1.4" fill="none" opacity=".6"/><path d="M15 44 Q36 38 57 44" stroke="#c81825" stroke-width="1.4" fill="none" opacity=".6"/></g><path d="M21 18 Q24 12 31 11" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/><rect x="10" y="56" width="52" height="18" rx="6" fill="url(#dkSrBase)" stroke="#120d11" stroke-width="2"/><rect x="31" y="61" width="10" height="8" rx="2" fill="#120d11"/><rect x="33" y="62.5" width="3" height="5" rx="1" fill="#6b5f68"/></svg></span>');
            c.classList.add('is-warn');
            try { return await showMsg(msg); } finally { c.classList.remove('is-warn'); }
        }
        /* 버튼 글자를 바꿔서 묻기 (확인 → ok · 취소 → no) : 결과 true / false */
        async function showAsk(msg, ok, no) {
            const a = document.getElementById('customAlertConfirmBtn'), b = document.getElementById('customAlertCancelBtn');
            const oa = a.textContent, ob = b.textContent;
            a.textContent = ok; b.textContent = no;
            try { return await showMsg(msg, true); } finally { a.textContent = oa; b.textContent = ob; }
        }
        /* 버튼 셋으로 묻기 [no] [ok] [extra] (도련 10-30 · 🛍️ 소품에 두 번째 상품 : 취소 · 바꾸기 · 추가) : 결과 false / true / 'extra' */
        async function showAsk3(msg, ok, no, extra) {
            const box = document.querySelector('#customAlertModal .alert-btns');
            const x = document.createElement('button'); x.className = 'btn'; x.type = 'button'; x.textContent = extra; x.style.cssText = 'flex:1; justify-content:center;'; x.onclick = () => closeMsg('extra');
            box.appendChild(x);
            try { return await showAsk(msg, ok, no); } finally { x.remove(); }
        }
        /* 버튼 여러 개로 고르기 (도련 11-16 · 📃 속지 끼울 쪽) : opts = ['왼쪽', …] → 고른 번호 · 취소 = -1 */
        async function showPick(msg, opts) {
            const box = document.querySelector('#customAlertModal .alert-btns'), a = document.getElementById('customAlertConfirmBtn');
            const bs = opts.map((t, i) => { const x = document.createElement('button'); x.className = 'btn'; x.type = 'button'; x.textContent = t; x.style.cssText = 'flex:1; justify-content:center;'; x.onclick = () => closeMsg('p' + i); box.appendChild(x); return x; });
            a.style.display = 'none';
            try { const r = await showMsg(msg, true); return /^p\d+$/.test(r) ? +r.slice(1) : -1; } finally { bs.forEach(x => x.remove()); a.style.display = ''; }
        }
        function closeMsg(res) {
            document.getElementById('customAlertModal').style.display = 'none';
            if (msgResolve) {
                msgResolve(res);
                msgResolve = null;
            }
        }

/* 폰트 목록 (기본 web/google fonts 및 기본 로컬 폰트) */
const SYSTEM_FONT = "system-ui, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Segoe UI', Roboto, sans-serif";

let fontList = [
    { id: 'sys',           name: '기기 기본 폰트', css: SYSTEM_FONT },

    /* --- 로컬 폰트 (Windows / Mac / OS 공통) --- */
    { id: 'malgun',        name: '맑은 고딕 (Local)', css: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif" },
    { id: 'gulim',         name: '굴림 (Local)', css: "'Gulim', 'GulimChe', sans-serif" },
    { id: 'dotum',         name: '돋움 (Local)', css: "'Dotum', 'DotumChe', sans-serif" },
    { id: 'batang',        name: '바탕 (Local)', css: "'Batang', 'AppleMyungjo', serif" },
    { id: 'gungsuh',       name: '궁서 (Local)', css: "'Gungsuh', 'GungsuhChe', serif" },
    { id: 'pyunji',        name: '휴먼편지체 (Local)', css: "'HMDodum', 'Pyunji R', sans-serif" },
    { id: 'headline',      name: '헤드라인 (Local)', css: "'HYHeadLine-Medium', 'HeadLine', sans-serif" },
    { id: 'arial',         name: 'Arial (Local)', css: "Arial, Helvetica, sans-serif" },
    { id: 'comic_sans',    name: 'Comic Sans MS (Local)', css: "'Comic Sans MS', 'Chalkboard SE', cursive" },
    { id: 'courier_new',   name: 'Courier New (Local)', css: "'Courier New', Courier, monospace" },
    { id: 'georgia',       name: 'Georgia (Local)', css: "Georgia, serif" },
    { id: 'impact',        name: 'Impact (Local)', css: "Impact, Charcoal, sans-serif" },
    { id: 'times_roman',   name: 'Times New Roman (Local)', css: "'Times New Roman', Times, serif" },
    { id: 'verdana',       name: 'Verdana (Local)', css: "Verdana, Geneva, sans-serif" },
    { id: 'segoe',         name: 'Segoe UI (Local)', css: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" },
    { id: 'tahoma',        name: 'Tahoma (Local)', css: "Tahoma, Geneva, sans-serif" },
    { id: 'trebuchet',     name: 'Trebuchet MS (Local)', css: "'Trebuchet MS', 'Lucida Sans Unicode', sans-serif" },
    { id: 'palatino',      name: 'Palatino (Local)', css: "'Palatino Linotype', 'Book Antiqua', Palatino, serif" },
    { id: 'garamond',      name: 'Garamond (Local)', css: "Garamond, Baskerville, 'Baskerville Old Face', serif" },
    { id: 'consolas',      name: 'Consolas (Local)', css: "Consolas, 'Courier New', monospace" },
    { id: 'apple_sd',      name: '애플 SD 산돌고딕 (Apple)', css: "'Apple SD Gothic Neo', sans-serif" },
    { id: 'apple_myungjo', name: '애플 명조 (Apple)', css: "'AppleMyungjo', serif" },
    { id: 'helvetica',     name: 'Helvetica (Apple)', css: "'Helvetica Neue', Helvetica, Arial, sans-serif" },
    { id: 'chalkboard',    name: 'Chalkboard (Apple)', css: "'Chalkboard SE', 'Comic Sans MS', cursive" },

    /* --- 초인기 표준 웹폰트 (CDN 필요) --- */
    { id: 'pretendard',    name: '프리텐다드 [대표 고딕]', css: "'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif" },
    { id: 'suit',          name: '수트 (SUIT) [모던 고딕]', css: "'SUIT', sans-serif" },
    { id: 'gmarket',       name: 'Gmarket Sans [제목용]', css: "'GmarketSansMedium', sans-serif" },
    { id: 'tmon',          name: '티몬 몬소리체 [제목용]', css: "'TmonMonsori', sans-serif" },

    /* --- Google Fonts (고딕/Sans-Serif) --- */
    { id: 'nk',            name: '노토산스 KR [Google Fonts]', css: "'Noto Sans KR', sans-serif" },
    { id: 'gd',            name: '고운돋움 [Google Fonts]', css: "'Gowun Dodum', sans-serif" },
    { id: 'nanum_gothic',  name: '나눔고딕 [Google Fonts]', css: "'Nanum Gothic', sans-serif" },
    { id: 'nanum_square',  name: '나눔스퀘어 네오 [Google Fonts]', css: "'NanumSquareNeo', sans-serif" },
    { id: 'jua',           name: '주아 [Google Fonts]', css: "'Jua', sans-serif" },
    { id: 'dh',            name: '도현 [Google Fonts]', css: "'Do Hyeon', sans-serif" },
    { id: 'sf',            name: '해바라기 [Google Fonts]', css: "'Sunflower', sans-serif" },
    { id: 'bh',            name: '블랙한산스 [Google Fonts]', css: "'Black Han Sans', sans-serif" },
    { id: 'dg',            name: '동글 [Google Fonts]', css: "'Dongle', sans-serif" },
    { id: 'sty',           name: '스타일리쉬 [Google Fonts]', css: "'Stylish', sans-serif" },
    { id: 'ibm_sans',      name: 'IBM Plex Sans KR [Google Fonts]', css: "'IBM Plex Sans KR', sans-serif" },
    { id: 'orbit',         name: '오르빗 [Google Fonts]', css: "'Orbit', sans-serif" },
    { id: 'gothic_a1',     name: '고딕 A1 [Google Fonts]', css: "'Gothic A1', sans-serif" },

    /* --- Google Fonts (명조/Serif) --- */
    { id: 'nm',            name: '나눔명조 [Google Fonts]', css: "'Nanum Myeongjo', serif" },
    { id: 'noto_serif',    name: '노토세리프 KR [Google Fonts]', css: "'Noto Serif KR', serif" },
    { id: 'gowun_batang',  name: '고운바탕 [Google Fonts]', css: "'Gowun Batang', serif" },
    { id: 'sm',            name: '송명 [Google Fonts]', css: "'Song Myung', serif" },
    { id: 'diphylleia',    name: '산들바람 [Google Fonts]', css: "'Diphylleia', serif" },
    { id: 'hahmlet',       name: '함렛 [Google Fonts]', css: "'Hahmlet', serif" },

    /* --- Google Fonts (손글씨/Cursive/Display) --- */
    { id: 'nps',           name: '나눔펜 스크립트 [Google Fonts]', css: "'Nanum Pen Script', cursive" },
    { id: 'nanum_brush',   name: '나눔붓 스크립트 [Google Fonts]', css: "'Nanum Brush Script', cursive" },
    { id: 'gaegu',         name: '개구 [Google Fonts]', css: "'Gaegu', cursive" },
    { id: 'hm',            name: '하이멜로디 [Google Fonts]', css: "'Hi Melody', cursive" },
    { id: 'ps',            name: '푸어스토리 [Google Fonts]', css: "'Poor Story', cursive" },
    { id: 'sd',            name: '싱글데이 [Google Fonts]', css: "'Single Day', cursive" },
    { id: 'gj',            name: '감자꽃 [Google Fonts]', css: "'Gamja Flower', cursive" },
    { id: 'ys',            name: '연성 [Google Fonts]', css: "'Yeon Sung', cursive" },
    { id: 'ed',            name: '동해 독도 [Google Fonts]', css: "'East Sea Dokdo', cursive" },
    { id: 'cute',          name: '귀여운폰트 [Google Fonts]', css: "'Cute Font', cursive" },
    { id: 'kh',            name: '기랑해랑 [Google Fonts]', css: "'Kirang Haerang', cursive" },
    { id: 'gugi',          name: '구기 [Google Fonts]', css: "'Gugi', cursive" },
    { id: 'dokdo',         name: '독도 [Google Fonts]', css: "'Dokdo', cursive" },
    { id: 'black_fancy',   name: '흑백영화 [Google Fonts]', css: "'Black And White Fancy', cursive" },
    { id: 'bagel_fat',     name: '베이글 팻 One [Google Fonts]', css: "'Bagel Fat One', cursive" }
];

        function fontIdOf(css) { const f = fontList.find(x => x.css === css); return f ? f.id : 'sys'; }
        const DEFAULT_UI_FONT = fontList[0].css;
        const DEFAULT_TEXT_FONT = "'Gaegu', cursive";                      // ✍️ 새 메모 기본 글씨체 = 개구 (도련 · 2026-10-13 · 화면 글씨체는 그대로)
        const DEFAULT_TEXT_COLOR = '#444444';
        const DEFAULT_TEXT_SIZE = 18;

        const emojiRanges = {
            faces: [[0x1F600, 0x1F64F], [0x1F970, 0x1F9A2]],
            animals: [[0x1F400, 0x1F4D3], [0x1F980, 0x1F9AE]],
            food: [[0x1F347, 0x1F37B], [0x1F950, 0x1F96B]],
            activities: [[0x1F380, 0x1F3C4], [0x1F940, 0x1F94B]],
            travel: [[0x1F680, 0x1F6C5], [0x1F300, 0x1F320]],
            objects: [[0x1F4A0, 0x1F4FF], [0x1F321, 0x1F346]],
            symbols: [[0x2702, 0x27B0], [0x1F300, 0x1F5FF]]
        };


        window.onload = () => oneReady(() => {                                  // 🔒 이 창이 다이어리를 맡았을 때만 시작 (한 기기에 하나 · js/onlyone.js)
            const first = window.PROD_LIST, local = typeof LOCAL_TEST !== 'undefined' && LOCAL_TEST, rest = () => {
            setupCurlDrag();
            if (typeof loadBgPattern === 'function') loadBgPattern();   // 🌈 전체 배경지 (js/bgroom.js)
            setupFontSelects();
            setupPanelDrag();
            loadUIFont();
            setupLayout();
            setupPageMove();
            if (!first || local) initDrive();
            noticeInit();
            };
            if (!first) return rest();                                          // 🚪 처음 기기 (도련 12-31) = 로그인 화면부터 · 책상 · 다이어리는 상품 목록이 오면 (js/prod.js PROD_LIST)
            if (local) showGate('wait', '🧁 상품을 준비하는 중…'); else initDrive();
            first.then(ok => ok ? rest() : bootStop('상품 서버'));
        });


/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['app'] = true;
