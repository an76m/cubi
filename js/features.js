/* 말랑달콤 다이어리 - js/features.js
   🔓 기능 공개 스위치 : 기본 기능만 먼저 보여 주고, 앱 업그레이드처럼 조금씩 공개해요
   - 아래 FEATURES 에서 true 로 바꾸면 그 기능이 보여요 (false = 숨김) → index.html 의 ?v= 숫자만 올려서 배포
   - 💻 로컬 테스트(내 컴퓨터에서 열기)에서는 FEATURES 와 상관없이 모든 기능이 보여요 (FT_OFF_LOCAL 에 적은 것은 로컬에서도 숨겨요)
   - 숨겨도 코드와 사용자 데이터는 그대로예요 (다시 켜면 예전 그대로 보여요)
   - 숨기는 방법 : <html> 에 'ft-no-이름' 표시 → css 가 data-ft="이름" 붙은 버튼 · 칸을 숨겨요 + js 몇 곳은 ftOn('이름') 으로 확인
   ※ 다른 파일보다 먼저 읽어요 (<head>) · 이 파일이 없으면 모든 기능이 보여요 */

        const FEATURES = {
            cafe: true,       // ☕ (10-19 다시 보이게 · 🏡 카페 마을 · 도련) 카페 (하단메뉴 카페 버튼 · 🎨 색상설정의 '카페 버튼 안쪽' 색)
            notebook: true,   // 📏 자 맞추기 칸 (⚙ 설정) · 🎒 10-25 스티커 수첩 · 고르는 창은 없앴어요 (유한 스티커 🧺 바구니로)
            dday: false,      // ⏳ D-day (⚙ 설정 스위치 · 페이지 왼쪽 위 D-day · 카페에서 만들어요)
            pattern: true,    // (10-18 다시 보이게) 🌈 배경지 · 🖼️ 이미지로 배경지 · 🖌️ 그려서 배경지 (🎨 페이지 창)
            dybook: true,     // (11-05 다시 보이게 · 도련) (10-23 숨김 · 도련 : 다이어리 창은 다이어리 · 배경지만) 📓 노트 · 🗂️ 바인더 · 📕 표지 꾸미기 (다이어리 창 · 10-18 확정 · 내가만든 칸에서 노트 · 바인더 만들기 js/dymaker.js)
            patmake: true,    // (10-23 다시 보이게 · 도련) 🖼️ 이미지로 배경지 버튼 (다이어리 창 · 10-18 확정)
            patmine: true,    // 🌈 배경지 창의 '내가만든' 칸 (10-23 숨김 → 10-24 다시 보이게 · 도련 : 만든 배경지를 고르고 지울 수 있게 · js/skins.js openPatternList)
            patdraw: true,    // (10-23 다시 보이게 · 도련) 🖌️ 그려서 배경지 (다이어리 창 · 10-18 숨김)
            stkmake: true,    // (10-18 다시 보이게) ✂️ 나만의 스티커 만들기 · 스티커 창들의 '내가만든' 칸
            share: false,     // 📥 '공유받은' 칸 · 💾 공유용 파일 저장 (카페로 주고받는 것)
            caps: true,       // (10-18 다시 보이게) 🎁 캡슐스티커 (카페 랜덤박스에서 받아요)
            bdauto: false,    // ⚡ 바인더 자동 속지 빼기 · 끼우기 (📤 꺼내기 · 📥 끼우기 버튼 · ⚙ 설정의 '바인더 속지 빼기 · 끼우기' · 10-19 숨김 · 지금은 ✋ 수동만)
            bgm: false,       // 🎵 배경음악 (⚙ 설정 메뉴의 '배경음악' 칸 · 10-15 숨김)
            dkpaint: false,   // 🎨 책상 꾸미기 → 소품 🎨 꾸미기 창의 '🎨 색칠' 칸 (12-03 숨김 · 도련 · js/deskcustom.js · 다른 칸이 없는 소품은 🎨 꾸미기 버튼도 안 보여요)
            world: true,      // (11-02 사이트에서도 보이게 · 👭 모임방 칸) 🌳 말랑 광장 (도련 11-02 · 임시 2.5D 월드 · 혼자 걷기 · 이동 창 · 카페 창 칸 · js/world.js)
            arcade: false,    // 🕹️ 장소 창 '뿅뿅오락실' 칸 (12-04 숨김 · 도련 · 오락실 코드 js/arcroom.js 는 그대로)
            board: false,     // 🎲 장소 창 '보드게임 (준비중)' 칸 (12-04 숨김 · 도련)
            honey: false,     // 🍯 장소 창 '꿀농장 (준비중)' 칸 (12-04 숨김 · 도련 · js openHoney 는 그대로)
            plant: false,     // 🌷 장소 창 '베란다 화분 (준비중)' 칸 (12-04 숨김 · 도련)
            fphone: false     // 📞 반짝이 피처폰 메신저 (로그인한 회원끼리 · 서버 말랑달콤사람들 .gs 새 버전이 필요해요)
        };
        /* 💻 내 컴퓨터(index.html 더블클릭 · localhost)에서는 모든 기능이 보여요 → 새 기능 소개 영상용 (사이트는 위 FEATURES 그대로) */
        const FT_LOCAL = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
        const FT_OFF_LOCAL = ['fphone', 'bdauto', 'share', 'dkpaint', 'arcade', 'board', 'honey', 'plant'];   // 🙈 로컬에서도 숨겨요 (10-23 : 노트 · 바인더 · 표지 꾸미기 · 배경지 창 내가만든 칸)   // 💻 로컬 테스트에서도 숨겨요 (📞 피처폰 · 도련 · 2026-10-16 · ☕ 카페 10-18 · ⚡ 바인더 자동 10-19)
        function ftOn(name) { if (FT_OFF_LOCAL.includes(name) && FEATURES[name] === false) return false; return FT_LOCAL || !(name in FEATURES) || FEATURES[name] !== false; }
        (function () {
            const root = document.documentElement;
            Object.keys(FEATURES).forEach(k => root.classList.toggle('ft-no-' + k, !ftOn(k)));
            if (!ftOn('dday')) root.classList.add('hide-dday');            // 페이지 왼쪽 위 D-day (js/dday.js · css 의 .hide-dday)
        })();
        window.ftOn = ftOn;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['features'] = true;
