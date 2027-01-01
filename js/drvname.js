/* 말랑달콤 다이어리 - js/drvname.js
   ☁ 드라이브 이름 · 폴더 : 폴더 이름(DIRS) · 파일 이름 기호 · 정해 둔 값은 모두 여기
   쓰는 부품 : drvnet · drvpeek */

/* ☁ 구글 로그인 · 드라이브 저장/불러오기 · 화면 꺼짐 자동 저장  ⚠ 저장의 핵심 - 꼭 필요할 때만 수정
   ※ 파일 불러오는 순서: drive → app → page → elements → settings → service (index.html 참고) */
        /* =====================================================================
           ☁ 구글 드라이브 저장소 : 내 드라이브의 '말랑달콤' 폴더 하나에 모두 모여요
           📁 폴더 구조 (도련 10-26 · 10-28 고침) : 말랑달콤 바로 아래에 '종류' 폴더만 한 줄로 · 무료 · 유료 · 이벤트 · 공유 모두 종류가 같으면 같은 폴더 (받은 곳은 파일 안 · 목록에)
              - 🏷 파일명 규칙 하나 (도련 2027-01-01 · js/util.js fnNew) : 정보_정보-년월일시분초(1/1000)무작위12글자.json · 아래에서 '…' = 그 시각무작위 29글자
              - 상품 하나 = 따로 하나 (현실처럼 · 같은 것도 또 받아요) : 파일이 여러 개인 상품(📔 다이어리)은 한 개에 폴더 하나 · 파일 하나인 상품(🪑 소품 · ✏️ 문구)은 한 개에 파일 하나
              - 🏷️ 스티커는 예외 (바구니 ↔ 스티커첩으로 옮겨 다녀서 목록 하나 · js/own.js)
              - 새 종류 = DIRS · GD_DIRS 에 한 줄 (🪑 소품 = js/deskdef.js DESK_KINDS) · 작은 기록은 비슷한 것끼리 한 파일 (설정 폴더 · 기록.json · 설정.json)
             ⭐ 저장 정리 (도련 11-20 · 1349~1353) : 목록은 모두 올리는 크기 55KB씩 목록1.json … (도련 11-21 · 나눠 담기 공통 chunkPlace · 바뀐 파일만 올려요) · 배치N.json = 책상 위 + 서랍 속 · 백업 파일 없음
             말랑달콤 / 다이어리 / 🔐 목록1.json …   📔 📕 쓸 수 있는 권 하나에 한 줄 (from gift · basic · mine · 노트 = 바로 · 바인더 = 조립하면 · 도련 11-07 · js/dyown.js)
                      / 다이어리 / 다이어리1_상품번호-… / 다이어리-… · 표지-… · 펼침면3-… · 검색-… · 상태-… · 커버_커버번호-…   📕 한 권 = 폴더 (dkBookName)
                      / 빈스티커첩 / 🔐 목록1.json … (📒 바인더 · 🤍 이형지북 두 칸) · 종류_상품번호-시각무작위.json   📥 받았지만 아직 어느 스티커 정리에 쓸지 안 정한 책 (불러오면 그 종류 스티커첩.json 으로 · 빈 책은 돌아와요 · 💤 · 도련 11-08)
                      / 다이어리 / 🔐 바인더재료목록1.json … (표지 · 내지 두 칸)   🧩 바인더 재료 (받거나 만든 표지 · 내지 · 조립하면 빠져요 · 💤 쓸 때 읽어요 · 도련 11-08 폴더 둘을 합쳤어요)
                      / 배경지 / 배경지_내것-….json · 배경지_내것_목록1-….json   📚 내가 만든 배경지 모음 (js/coll.js)
                      / 씰 · 조각 · 모조지 · 마테 · 떡메 · 메모지 · 속지 / 목록1.json … (올리는 크기 55KB씩 · 글자만) · 목록1_썸네일.json … (그림 정보) · 스티커첩1.json … (올리는 크기 55KB씩) · 씰_상품번호-….json (내 종이 · 암호화 · 내가 만든 것 씰_내것 · 공유받은 것 씰_공유) · 내-/받은- (공유하기 · 보류)   🎒 유한 스티커 (js/own.js · 목록도 종류마다 · 11-05)
                      / 소품 / 🔐 목록1.json · 목록2.json … (올리는 크기 55KB씩 · 소품 + 벽지 · 책상판) · 종류_상품번호-시각무작위.json   🪑 백 = 가진 소품 전부 (서랍장 · 시계 … 종류가 섞여요 · 도련 11-07 · 💤 소품함을 열 때 읽어요)
                      / 문구 / 🔐 목록1.json … · 종류_상품번호-시각무작위.json   ✏️ 백 = 가진 문구 전부 (같은 것도 여러 개 · 앱을 켤 때 읽어요 · 도련 11-07)
                      / 배경지 / 종류_상품번호-시각무작위.json · 🔐 목록1.json …           🌈 샵에서 받은 배경지 하나에 파일 하나 (내가 만든 배경지 = 내-) · 목록.json = 가진 배경지 (💤 창을 열 때 읽어요 · 바뀔 때 처음 생겨요 · 도련 11-07)
                      / 인형돌 / 인형돌-….json · 인형극 / 인형극-….json · 목록1-….json (제목)                   👧 꾸미기용 아바타 인형 · 🎭 인형극 (js/doll-store.js · js/puppet.js · 도련 11-04 : 책상 '인형' 과 다른 폴더)
                      / 설정 /                                          ⚙ 내 정보는 한 폴더에 (도련 11-06 · 예전 책상배치 · 기본세트 폴더를 합쳤어요 · 역할마다 파일 하나 · 바뀐 파일만 올라가요)
                              기록N.json       📒 출석 · 화분 · 달력 · D-day · 심리 · 오락실 (도련 11-13 · 예전 카페기록 / 카페.json)
                              설정N.json       ⚙ 설정 탭 값 · 펼친 권 · 본 것 표시 · 상품 모습은 늘 서버 그대로 (사본 없음 · js/prod.js)
                              책상설정N.json   ⚙ 🔐 기능 연결 · 벽지 · 책상판 · 이름표 · 받은 공유 번호
                              배치N.json       📍 🔐 소품 자리 · 펜꽂이 · 서랍 칸에 든 문구 · 책 · 책상 위 다이어리 · 스티커첩 (+ 그림 사본) · 봉투 (도련 11-21 · 서랍장 파일을 합쳤어요 · 올리는 크기 55KB씩)
                              (권마다 집게 · 구멍 · 링 · 꺼낸 장 = 그 권 폴더 / 상태.json · 982)
                              내정보N.json    🔐 잠금 · 별명 · 생년월일 · 연락처 (개인정보)
                              (_백업.json      없앴어요 · 1272 · 목록이 없어지면 받은- · 종이 파일 · 장부로 되살려요)
           - 폴더가 없으면 저장할 때 자동으로 만들어요 · 같은 이름 폴더가 둘이면 먼저 만든 쪽으로 합쳐요
           - 📱 한 기기 기준 (1275 · 도련 11-17) : 올리기 전에 다른 기기를 묻거나 합치지 않아요 · 다른 기기 것은 켤 때 · 돌아올 때 구글 changes 로 받아요
           - 개발 중이라 예전 폴더(다꾸 · 스티커 · 다이어리 · 카페 …)에서 옮기는 코드는 없어요
           ===================================================================== */
        const GOOGLE_CLIENT_ID = '1020129080030-42dun4pqvve1pjg9r21m62dd71h6hui5.apps.googleusercontent.com'; // ← 본인 OAuth 클라이언트 ID로 교체
        const TOP_FOLDER_NAME = '말랑달콤';                         // 최상위 폴더
        /* =====================================================================
           🙈 드라이브 이름 = 앱만 아는 기호 (도련 11-27 '사용자는 못 알아보고 · 앱은 이름만 보고 알아보고 · 개발자는 📊 상황판에서 한글로')
           - 앱 코드는 늘 한글 이름 그대로 써요 (설정 / 배치1.json · 소품 / 받은-….json …) → 드라이브와 주고받는 문 (gfetch) 하나에서만 바꿔요
             보낼 때 dnEnc (검색 글 name='…' · name contains '…' · 만들기 · 이름 바꾸기) · 받을 때 dnDec (목록 · 파일 정보 · changes 의 name)
           - 바꾸는 법 : ① 대문자 · ^ 는 ^ 로 감싸요 (사용자가 지은 인형 이름도 그대로 되돌아오게) ② 정해진 한글 낱말 → 대문자 기호 (DN_W · 긴 것부터)
                        ③ 숫자 · 영어 소문자 = 자리 바꾸기 (DN_SRC → DN_DST · 상품 id · 날짜 · 시각이 안 보여요) · '.json' · 기호 - _ › ~ 빈칸은 그대로 (이름 모양 = 검색 앞머리가 그대로 맞아요)
           - '말랑달콤' 으로 시작하는 이름 (맨 위 폴더 · 은퇴한 예전 폴더) 은 그대로
           - 거꾸로 풀기 = 📊 상황판 🗂 드라이브 탭 · tests/fakedrive.py dn_enc / dn_dec (같은 표 · 시험 t_dname)
           - ⚠ 표를 바꾸면 이미 만든 드라이브 이름을 못 읽어요 (개발 중 = 말랑달콤 폴더를 지우고 새로) · 낱말 더하기는 X 다음 남은 글자로
           ===================================================================== */
        const DN_W = [['목록', 'XT'], ['스티커', 'B'], ['설정', 'C'], ['다이어리', 'D'], ['빈스티커첩', 'XU'], ['표지', 'F'], ['문구', 'XV'], ['썸네일', 'H'], ['배경지', 'XW'], ['검색', 'J'], ['소품', 'XY'], ['기록', 'L'], ['바인더재료', 'M'], ['내', 'N'], ['인형돌', 'O'], ['배치', 'P'], ['인형극', 'Q'], ['실물', 'XR'], ['스티커첩', 'XZ'], ['상태', 'T'], ['책상', 'U'], ['펼침면', 'V'], ['내정보', 'W'], ['내것', 'Y'], ['도안', 'Z'],
            ['공유', 'XA'], ['그림', 'XB'], ['장부', 'XC'], ['열림', 'XD'], ['씰', 'XE'], ['조각', 'XF'], ['모조지', 'XG'], ['마테', 'XH'], ['떡메', 'XI'], ['메모지', 'XJ'], ['속지', 'XK'], ['커버', 'XL'], ['필터', 'XM'], ['부품', 'XN'], ['함수', 'XO'], ['모양', 'XP']];
        const DN_SRC = '0123456789abcdefghijklmnopqrstuvwxyz', DN_DST = 'h9x5qvobtcwpiy6su084drafkm17lz2jegn3';
        const DN_E = {}, DN_D = {}, DN_C = {}; [...DN_SRC].forEach((c, i) => { DN_E[c] = DN_DST[i]; DN_D[DN_DST[i]] = c; }); DN_W.forEach(([w, c]) => { DN_C[c] = w; });
        const DN_WL = DN_W.slice().sort((a, b) => b[0].length - a[0].length);
        function dnEnc(n) {
            n = String(n == null ? '' : n); if (!n || n.startsWith(TOP_FOLDER_NAME)) return n;
            const ext = /\.json$/.test(n) ? '.json' : ''; let s = ext ? n.slice(0, -5) : n;
            s = s.replace(/[A-Z^]/g, c => '^' + (c === '^' ? '^' : c.toLowerCase()));
            for (const [w, c] of DN_WL) s = s.split(w).join(c);
            return s.replace(/[0-9a-z]/g, c => DN_E[c]) + ext;
        }
        function dnDec(n) {
            n = String(n == null ? '' : n); if (!n || n.startsWith(TOP_FOLDER_NAME)) return n;
            const ext = /\.json$/.test(n) ? '.json' : ''; let s = ext ? n.slice(0, -5) : n;
            s = s.replace(/[0-9a-z]/g, c => DN_D[c]).replace(/X[A-Z]|[A-Z]/g, c => DN_C[c] != null ? DN_C[c] : c);
            return s.replace(/\^(\^|[a-z])/g, (m, c) => c === '^' ? '^' : c.toUpperCase()) + ext;
        }
        /* 🏷 파일명 규칙 (도련 2027-01-01 · js/util.js fnNew) : 드라이브 이름 = 정보-시각무작위.json
           - 폴더에 하나뿐인 파일 (표지 · 펼침면3 · 목록2 · 설정1 · 검색 …) = 앱 안에서는 정보만 ('펼침면3.json') · 만들 때 여기서 시각 + 무작위를 붙이고 받을 때 떼요 (온전한 이름은 nmf)
             → 같은 펼침면 파일이 둘이면 앱 안 이름이 같아서 늘 알아채요 (dayDupFix)
           - 여러 개인 것 (씰_상품번호-… · 소품_상품번호-…) = 온전한 이름 그대로
           - 예외 = 말랑달콤 · 종류 폴더 · 숨은 앱 데이터 칸 (장부 · _열림 · _처음선물) */
        const FN_ONE = /^(?:[가-힣_]*목록\d+(?:_썸네일)?|스티커첩\d+|설정\d*|기록\d+|책상설정\d+|배치\d+|내정보\d+|실물|실물그림|검색|상태|다이어리|표지|펼침면\d+|커버_my[0-9a-z]+)$/;
        const FN_FREE = /^(?:장부|_열림|_처음선물)\.json$/;
        const fnBare = n => /\.json$/.test(n) && !FN_FREE.test(n) && !fnParse(n);   // 아직 시각 · 무작위가 없는 파일 이름
        const fnOk = n => { const b = String(n || '').replace(/\.json$/, ''); return !!fnParse(n) || FN_ONE.test(b) || FN_FREE.test(n); };   // 규칙에 있는 이름만 새로 만들어요 (js/drvsave.js driveUpsert)
        const dnOut = n => { n = String(n == null ? '' : n); return dnEnc(fnBare(n) ? n.slice(0, -5) + '-' + fnTail() + '.json' : n); };
        const dnIn = o => { const full = dnDec(o.name), p = /\.json$/.test(full) ? fnParse(full) : null; if (p && FN_ONE.test(p.info)) { o.nmf = full; o.name = p.info + '.json'; } else o.name = full; };
        const dnQ = q => String(q || '').replace(/name( contains |=)'((?:\\.|[^'\\])*)'/g, (m, op, v) => { v = v.replace(/\\(.)/g, '$1'); return op === '=' && fnBare(v) ? `name contains '${qName(dnEnc(v.slice(0, -5)))}'` : `name${op}'${qName(dnEnc(v))}'`; });   // 검색 글 안의 이름 · 하나뿐인 파일 = 앞부분으로 찾아요 (받은 뒤 이름이 똑같은 것만 · findFile)
        function dnUrl(url) {                                                     // 보낼 주소 : 목록 검색 q 만
            if (!/googleapis\.com\/drive\/v3\/files\?/.test(url)) return url;
            return url.replace(/([?&]q=)([^&]*)/, (m, k, v) => { try { return k + encodeURIComponent(dnQ(decodeURIComponent(v))); } catch (e) { return m; } });
        }
        function dnBody(body) {                                                    // 보낼 내용 : 만들기 · 이름 바꾸기의 name (여러 조각이면 첫 조각 = 파일 정보만)
            if (typeof body !== 'string' || body.indexOf('"name"') < 0) return body;
            const one = t => t.replace(/"name":"((?:\\.|[^"\\])*)"/, (m, v) => { try { return '"name":' + JSON.stringify(dnOut(JSON.parse('"' + v + '"'))); } catch (e) { return m; } });
            if (body[0] === '{') return one(body);
            const b = /^--(\S+)\r\n/.exec(body); if (!b) return body;
            const i = body.indexOf('--' + b[1], b[0].length); if (i < 0) return body;
            return one(body.slice(0, i)) + body.slice(i);
        }
        function dnWalk(o, f) {                                                   // 답 안의 모든 name (files · file · 맨 위)
            if (Array.isArray(o)) { o.forEach(x => dnWalk(x, f)); return o; }
            if (o && typeof o === 'object') { if (typeof o.name === 'string') f(o); for (const k of Object.keys(o)) if (o[k] && typeof o[k] === 'object') dnWalk(o[k], f); }
            return o;
        }
        const dnRe = changes => dnWalk(JSON.parse(JSON.stringify(changes || [])), o => { o.name = dnEnc(o.nmf || o.name); delete o.nmf; });   // ⚡ 기억(js/drcache.js)은 드라이브 이름 그대로 (기호) 로만 비교해요
        async function dnRes(res, url) {                                         // 받은 답 : 파일 정보 · 목록 · changes 의 name 을 한글로 (내용 받기 alt=media · 버전 내용은 그대로)
            if (!res || !/googleapis\.com\/drive\/v3\/(files|changes)/.test(url) || /[?&]alt=media/.test(url) || /\/revisions\/[^/?]+/.test(url)) return res;
            let t; try { t = await res.clone().text(); } catch (e) { return res; }
            if (!t || t.indexOf('"name"') < 0) return res;
            let j; try { j = JSON.parse(t); } catch (e) { return res; }
            dnWalk(j, dnIn); try { drvLearn(j); } catch (e) {}
            return new Response(JSON.stringify(j), { status: res.status, statusText: res.statusText, headers: res.headers });
        }
        window.dnEnc = dnEnc; window.dnDec = dnDec;
        /* 📁 폴더 이름은 여기 한 곳에서만 (도련 10-26 · 새 폴더 = 한 줄 추가) · 스티커 종류 폴더는 js/own.js OWN_KIND */
        const DIRS = {
            desk: '소품', gd: '문구', diary: '다이어리',   /* 📔 📕 다이어리 = 폴더 하나 · 한 권 = 그 안의 폴더 하나 (도련 11-07) */   /* 🪑 ✏️ 소품 · 문구 = 폴더 하나씩 (도련 11-07 · 종류가 섞여 있어요 · 종류는 파일 안 상품 id · 벽지 · 책상판도 소품) */
            pattern: '배경지', noteCover: '노트',   /* 📓 내가 만든 노트 한 권 설계도 (표지 + 내지 · 도련 11-07 이름 고침) */ emptyBook: '빈스티커첩',   /* 📥 받은 스티커바인더 · 이형지북 = 한 폴더 (종류 없이 · 도련 11-08 · 🧩 바인더 재료는 다이어리 / 바인더재료목록.json) */
            stkList: '스티커목록', design: '도안', doll: '인형돌', puppet: '인형극',   /* 📐 내 도안 = 내가 만든 스티커 원본 (쓰면 안 사라져요 · 한 장 더 찍기 · 도련 11-09 · js/own.js ownDesign*) */   /* 👧 꾸미기용 아바타 인형 = 인형돌 (책상 소품 인형 = 소품 종류 doll '인형' (js/deskdef.js) · 도련 11-04) */ settings: '설정'
        };
        /* 🪑 ✏️ 물건 종류 폴더 (도련 10-27 : 무료 · 유료 · 이벤트 · 공유받은 것 · 내가 만든 것 모두 종류가 같으면 같은 폴더) · 가질 때 생겨요 */
        /* ⚠ pencup 폴더 = '연필꽂이' 그대로 (화면 이름만 펜꽂이 · 도련 11-03) */
        /* ⚠ GD_DIRS · SKIN_DIRS = 종류 이름 표 (🪑 소품 종류 = js/deskdef.js DESK_KINDS) (소품함 탭 이름 · 예전 폴더 이름) · 파일은 소품 / 문구 폴더 하나에 (도련 11-07) */
        const GD_DIRS = { tweez: '핀셋', scissors: '가위', punch: '펀칭기', tape: '양면테이프', clip: '집게', knife: '칼', ruler: '자', pen: '색연필', hi: '형광펜', erase: '지우개' };   // ✏️ 필기구도 (도련 11-05 · 문구 상품 '문구종류' = 폴더)
        const dirPath = n => [TOP_FOLDER_NAME, n];                   // 늘 말랑달콤 바로 아래 한 칸
        const DIARY_PATH = dirPath(DIRS.diary);                     // 📔 말랑달콤 / 다이어리 / 목록.json · <권 폴더> / … (도련 11-07)
        const DK_KINDS = ['노트', '바인더'];                         // 📕 권의 종류 (다이어리.json kind)
        const SETTINGS_PATH = dirPath(DIRS.settings), SETTINGS_FILE_NAME = '설정';

        const DESK_PATH = SETTINGS_PATH, DESK_FILE_NAME = '배치';   // 🪑 책상 · 가진 것 목록도 설정 폴더에 (도련 11-06)
        const CAFE_PATH = SETTINGS_PATH, CAFE_FILE_NAME = '기록';   // 📒 놀이 기록 = 설정 폴더 / 기록.json (도련 11-13 · 카페가 없어져서 예전 카페기록 / 카페.json 을 옮겼어요)
        const USE_APP_DATA_FOLDER = false; // false: 내 드라이브에 '말랑달콤' 폴더가 보임 / true: 사용자에게 안 보이는 앱 전용 공간
        const DRIVE_SCOPES = USE_APP_DATA_FOLDER                         // 📒 drive.appdata = 숨은 장부 칸 (도련 11-11 · 구글 콘솔 '데이터 액세스'에 두 줄 다 넣어 뒀어요)
            ? ['https://www.googleapis.com/auth/drive.appdata']
            : ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive.appdata'];
        const DRIVE_SCOPE = DRIVE_SCOPES.join(' ');
        const AUTH_FLAG_KEY = 'gdrive_authed';   // 이 기기에서 이전에 로그인했는지 (자동 로그인 시도용)
        const UPLOAD_DEBOUNCE_MS = 60000;        // 변경 후 이 시간이 지나면 자동으로 드라이브에 저장 (3초 → 10초 · 도련 11-14 → 60초 · 도련 11-17 : 드라이브 요청 줄이기 · 화면이 꺼지면 · 앱을 내리면 바로)
        const UPLOAD_MAX_WAIT_MS = 60000;        // ⏱ (30초 → 1분 · 도련 11-14) 쉬지 않고 계속 바꿔도 첫 변경부터 이 시간 안에는 한 번 올려요 (11-17 : 쉬는 시간도 60초라 = 처음 바꾼 뒤 60초에 한 번) (아무것도 안 바꾸면 저장 안 함 · 도련 10-20)
        const PENDING_KEY = 'gdrive_pending_backup'; // 화면이 꺼질 때 업로드가 끝나기 전에 앱이 멈출 경우를 대비한 임시 보관본
        const KEEPALIVE_MAX_BYTES = 60000;       // fetch keepalive 옵션은 본문 64KB 이하만 가능
        const CHUNK_UP_BYTES = 55000;            // 📚 나눠 담는 파일 하나 = 올리는 크기 55KB 까지 (도련 11-21 · keepalive 60KB 안 · 비율이 조금 빗나가도 넘지 않게 여유)
        const CHUNK_WORST = 0.74;                // 하나도 안 줄어드는 글자 = 올리면 1.34배 (base64) → 글자 ÷ 올린 크기 = 0.74 · 비율을 모를 때 (어떤 글자든 안전)
        const DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
        const FOLDER_MIME = 'application/vnd.google-apps.folder';
        /* 📕 한 권 폴더 이름 (도련 2027-01-01 파일명 규칙) : 권 id 'dk<시각무작위 29><다이어리 번호><상품번호>' → '다이어리1_pgn20261020221500-<시각무작위>' · 권 id 안에 다 들어 있어서 어디서나 같은 이름
           다이어리1 = 지금의 보통 펼침면 다이어리 · 새로운 다이어리 = 다음 번호 (아래 DY_NO 표 · 몇 번째 권이 아니라 어떤 다이어리인지) */
        const DY_NO = [[1, '보통 다이어리 (펼침면을 차례로 · 노트 · 바인더)']];   // 📔 다이어리 번호표 : 새로운 다이어리 = 한 줄 더 · 한 번 쓴 번호는 다시 안 써요 (폴더 이름에 들어가요)
        const dkNewId = (t, fn) => 'dk' + ((/^my(\d{17}[0-9a-z]{12})$/.exec(String((t && t.id) || '')) || [])[1] || fnTail()) + (DY_NO.find(x => x[0] === fn) || DY_NO[0])[0] + String((t && t.pid) || '').toLowerCase().replace(/[^0-9a-z]/g, '').replace(/^\d+/, '').slice(0, 40);
        const dkBookName = id => { const m = /^dk(\d{17}[0-9a-z]{12})(\d+)([a-z][0-9a-z]*)?$/.exec(id || ''); return m ? fnInfo(DIRS.diary + m[2], m[3]) + '-' + m[1] : String(id || ''); };
        const dkBookDir = id => DIARY_PATH.concat([dkBookName(id)]);
        const PAGE_KEY_RE = /^dkp_(dk[0-9a-z]+)_(\d+)(?:-(my\w+))?$/, BOOK_KEY_RE = /^dkb_(dk[0-9a-z]+)$/, STATE_KEY_RE = /^dys_(dk[0-9a-z]+)$/;   // 📕 권마다 상태 = 그 권 폴더 / 상태.json (집게 · 구멍 · 링 · 꺼낸 장 · 도련 11-07 · 982 · js/dystate.js bsGet)
        const DK_INFO = '다이어리.json';                                  // 📕 권 정보 파일 : 그 권 폴더 / 다이어리.json

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['drvname'] = true;
