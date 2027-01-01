/* 말랑달콤 다이어리 - js/news.js
   🛠 작업일지 · ❓ 도움말 (⚙ 설정 메뉴 · 도련 12-07 '개발자가 뒤에서 계속 일한다는 걸 보여 줘요' · 📢 업데이트는 도련 12-07 영구 삭제)
   쓰는 부품 : dash · uimode · features · settings · note
   - 💬 기본 창 (js/note.js noteOpen · id newsModal · 도련 12-30) · 설정에서 고른 것 하나만 보여요 (← 설정 X) · openNews('log' | 'help', 'can' | 'how') · ❓ 도움말 안 = 💗 할 수 있는 것 · 📖 사용법 두 칸 · ⌨️ F2 = 도움말
   - 글은 짧게 (한 줄 · 단답형) · 날짜를 적어요
   - ⚠ 작업일지 = 노력을 보여 주는 글이에요 (실제 작업 그대로 아님) · 적으면 안 되는 것 : 상황판 · 비밀번호 · 숨겨 둔 기능 · 보이지 않는 폴더 · 서버 · 보안 · 시험 도구 · 남의 이름
   - 작업일지는 worklog.json (도구/AI도구/작업일지/작업일지만들기.py · 01 '📢 소식 글' 규칙) */
(function () {
    /* 🛠 작업일지 = 작업양을 보여 주는 글 (읽으라고가 아니라 · 스크롤을 한참 · 도련 12-07)
       worklog.json = 도구/AI도구/작업일지/작업일지만들기.py 가 02_작업기록.md 에서 민감한 것을 빼고 만들어요 · 창을 열 때만 받아요 */
    let LOG = null;
    const logLoad = () => LOG ? Promise.resolve(LOG) : fetch('worklog.json?v=' + ((document.querySelector('meta[name=app-version]') || {}).content || ''))
        .then(r => r.ok ? r.json() : []).catch(() => []).then(j => (LOG = j));
    /* ❓ 도움말 = 두 칸 (도련 12-08) : 💗 할 수 있는 것 (처음 안내 · js/welcome.js 가 처음에 이 칸을 열어요) · 📖 사용법 (처음 온 다꾸러가 다꾸하기까지)
       ⚠ 💻 📲 (책상) · 📱 폰 글은 따로 (pc · phone) · 기능이 바뀌면 같이 고쳐요 (01 규칙) · 숨긴 기능 · 준비중은 안 적어요 · ft = 그 기능 스위치가 꺼지면 빠져요 (js/features.js)
       할 수 있는 것 = 맨 앞 두 줄은 늘 💗 하트 · 맨 끝은 늘 ⏻ 전원 버튼으로 끄기 (HELP_LAST) · 다시 보는 곳 (HELP_AGAIN) */
    const HEART1 = '💗 <b>하트</b>는 말랑달콤에서 쓰는 화폐예요. 매일 출석 도장을 찍으면 하트가 모여요.';
    const HELP_CAN = {
        pc: [
            { t: HEART1 },
            { t: '💗 하트로 기본상품점의 다이어리 · 스티커 · 문구 · 소품을 사요.' },
            { t: '🏪 기본상품점에서 산 다이어리 · 스티커 · 문구로 다꾸해요.' },
            { t: '🪑 소품 · 벽지 · 책상을 사서 내 방을 꾸며요.' },
            { t: '🧩 바인더 조립에서 커버와 내지를 끼워 나만의 다이어리를 만들어요.' },
            { t: '📒 스티커 정리에서 스티커를 바인더 · 이형지북에 모아요.' },
            { t: '📱 태블릿 · 디카 · 라벨기 · 스티커 프린터 소품으로 스티커를 직접 만들어요.' },
            { t: '🖌️ 배경지를 그리거나 사진으로 만들어요.', ft: 'patmake' },
            { t: '📸 포토부스에서 사진 스티커를 만들어요.' },
            { t: '🌈 스티커 공유에서 만든 스티커를 나누고 받아요.' },
            { t: '📅 벽걸이 달력에서 출석 도장을 찍어요.' },
            { t: '🎁 문방구 캡슐기계에서 하트로 스티커를 뽑아요.' },
            { t: '🕹 인형뽑기에서 인형을 뽑아 책상에 진열해요.' },
            { t: '🐠 수족관에서 어항과 물고기를 받아 책상에서 키워요.' },
            { t: ('🧸 ' + TXT.dollShop + '에서 나를 닮은 분신을 만들어요.') },
            { t: '⏱️ 10초 맞추기에서 스톱워치를 10.00에 딱 멈춰 봐요.' },
            { t: '🔮 타로카페에서 재미로 운세를 봐요.' },
            { t: '💌 우체통으로 편지와 건의를 보내요.' },
            { t: ('👭 다꾸러 ' + TXT.meet + '에서 다른 다꾸러들과 광장을 산책해요.'), ft: 'world' }
        ],
        phone: [
            { t: HEART1 },
            { t: '💗 하트로 기본상품점의 다이어리 · 스티커 · 문구를 사요.' },
            { t: '🏪 기본상품점에서 산 다이어리 · 스티커 · 문구로 다꾸해요.' },
            { t: '✂️ 스티커 만들기로 나만의 스티커를 만들어요.', ft: 'stkmake' },
            { t: '🖌️ 배경지를 그리거나 사진으로 만들어요.', ft: 'patmake' },
            { t: '📸 포토부스에서 사진 스티커를 만들어요.' },
            { t: '🌈 스티커 공유에서 만든 스티커를 나누고 받아요.' },
            { t: '📅 벽걸이 달력에서 출석 도장을 찍어요.' },
            { t: '🎁 문방구 캡슐기계에서 하트로 스티커를 뽑아요.' },
            { t: ('🧸 ' + TXT.dollShop + '에서 나를 닮은 분신을 만들어요.') },
            { t: '⏱️ 10초 맞추기에서 스톱워치를 10.00에 딱 멈춰 봐요.' },
            { t: '🔮 타로카페에서 재미로 운세를 봐요.' },
            { t: '💌 우체통으로 편지와 건의를 보내요.' },
            { t: ('👭 다꾸러 ' + TXT.meet + '에서 다른 다꾸러들과 광장을 산책해요.'), ft: 'world' },
            { t: '🪑 내 방 꾸미기 · 인형뽑기 · 수족관은 컴퓨터 · 패드에서 할 수 있어요.' }
        ]
    };
    const HELP_AGAIN = { pc: ('❓ 이 도움말은 언제든 <b>F2</b> 키, 또는 오른쪽 위 <b>' + TXT.out + ' ▾ → 설정 → ❓ 도움말</b>에서 다시 볼 수 있어요.'), phone: '❓ 이 도움말은 언제든 <b>⚙ 설정 → ❓ 도움말</b>에서 다시 볼 수 있어요.' };
    const HELP_LAST = '⏻ 앱을 끌 때는 꼭 왼쪽 아래 <b>전원 버튼</b>을 눌러 꺼 주세요. 그래야 완벽하게 저장돼요.';
    const HELP_HOW = {
        pc: [
            ['🎀 처음 왔어요', ['① 구글로 로그인해요. 내 드라이브에 일기가 저장돼요.', '② 내 방(책상)이 열려요. 🎁 처음 선물 봉투를 톡 해서 열어요.', '③ 선물(다이어리 · 스티커 · 문구)이 책상과 서랍에 들어가요.']],
            ['📔 다이어리 펴기', ['책상의 다이어리를 톡 하면 떠올라요. 표지를 왼쪽으로 밀면 펼쳐져요.', '페이지 끝을 넘기면 다음 장이에요.', '오른쪽 위 ✕ 를 누르면 책상 가운데에 다시 놓여요.']],
            ['🏷️ 스티커 붙이기', ['① 스티커가 든 서랍을 톡 해서 열어요.', '② 스티커 종이를 골라요.', '③ 핀셋으로 하나를 떼어 다이어리 위에 놓아요.', '붙인 스티커는 끌어서 옮기고, 모서리로 크기 · 각도를 바꿔요.']],
            ['✏️ 글씨 쓰기', ['펜꽂이를 톡 → 펜을 위로 뽑아 다이어리에 써요.']],
            ['✅ 저장', ['다 꾸미면 위 ✅ 를 눌러요.', '드라이브에 저장돼서 다른 기기에서도 이어서 써요.']],
            ['🏪 더 사고 싶어요', [('오른쪽 위 ' + TXT.out + ' ▾ → 기본상품점.'), '진열대에서 고르고 ❤ 값 버튼 → 하트 계산기에서 ❤ 확인 → 봉투에 담겨 내 방으로 와요.', '책상 소품은 사기 전에 빈 방에 놓아 볼 수 있어요.']],
            ['🪑 책상 꾸미기', ['책상 꾸미기 → 소품을 끌어 옮겨요.', '서랍 칸에 다이어리 · 문구 · 스티커를 넣어 정리해요.']],
            ['💌 궁금할 때', [(TXT.out + ' ▾ → 💌 우체통 → 건의함에 남겨 주세요.')]]
        ],
        phone: [
            ['🎀 처음 왔어요', ['① 구글로 로그인해요. 내 드라이브에 일기가 저장돼요.', '② 처음 선물(다이어리 · 스티커 · 문구)을 받아요.']],
            ['🏷️ 스티커 붙이기', ['스티커 서랍에서 스티커를 골라 다이어리 위에 놓아요.', '붙인 스티커는 끌어서 옮기고, 모서리로 크기 · 각도를 바꿔요.']],
            ['✅ 저장', ['다 꾸미면 위 ✅ 를 눌러요.', '드라이브에 저장돼서 다른 기기에서도 이어서 써요.']],
            ['🏪 더 사고 싶어요', ['기본상품점에서 고르고 ❤ 값 버튼 → 하트 계산기에서 ❤ 확인 → 서랍에 들어가요.']],
            ['💌 궁금할 때', ['💌 우체통 → 건의함에 남겨 주세요.']]
        ]
    };
    const dev = () => (window.UI && UI.phone() ? 'phone' : 'pc');
    const ftOk = x => !x.ft || !window.ftOn || ftOn(x.ft);
    function canHtml() {
        const d = dev();
        return `<div class="wc-box"><b class="wc-title">말랑달콤에 오신 걸 환영해요 💗</b><ol class="wc-list">`
            + HELP_CAN[d].filter(ftOk).map(x => `<li>${x.t}</li>`).join('') + `</ol><p class="wc-again">${HELP_AGAIN[d]}</p><p class="wc-last">${HELP_LAST}</p></div>`;
    }
    const esc = s => htmlEsc(s);   // 🧰 js/util.js
    const NV = { tab: 'help', sub: 'can' };
    function body() {
        if (NV.tab === 'log') return LOG ? `<ul class="nw-log nw-flat">${LOG.map(([n, t, x]) => `<li><span class="nw-no">${esc(n)}</span> <b>${esc(t)}</b>${x ? ` <span>${esc(x)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="nw-wait">🎀 불러오는 중…</p>';   // 작업 번호 = 원래 번호 그대로 · 날짜 X (도련 12-07)
        const tabs = `<div class="nw-subs">${[['can', '💗 할 수 있는 것'], ['how', '📖 사용법']].map(([k, n]) => `<button type="button" class="nw-sub${NV.sub === k ? ' on' : ''}" onclick="openNews('help', '${k}')">${n}</button>`).join('')}</div>`;
        if (NV.sub === 'can') return tabs + canHtml();
        return tabs + HELP_HOW[dev()].map(([h, L]) => `<div class="nw-day"><b class="nw-h">${esc(h)}</b><ul>${L.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
    }
    const T = { help: '❓ 도움말', log: '🛠 작업일지' };
    let WIN = null;                                                             // 떠 있는 창 { N noteOpen, tab }
    const shut = () => { const w = WIN; WIN = null; if (w) w.N.close(null); };
    window.openNews = (tab, sub) => {
        NV.tab = tab || 'help'; if (sub) NV.sub = sub;
        closeModal('settingsMenuModal');
        if (WIN && WIN.tab !== NV.tab) shut();
        if (!WIN) {
            const box = document.createElement('div'); box.className = 'nw-body';
            const N = noteOpen({ id: 'newsModal', cls: 'nw-win', w: 660, z: 2147483150, out: 1, msg: T[NV.tab], body: box, btns: [{ t: '닫기', main: 1 }] }), me = WIN = { N, tab: NV.tab, box };   // 선물 봉투 · 지갑보다 위 · 새 공지 카드보다 아래
            N.done.then(() => { if (WIN === me) WIN = null; });
        }
        const w = WIN; w.box.innerHTML = body(); w.N.q('.note-body').scrollTop = 0;
        if (NV.tab === 'log' && !LOG) logLoad().then(() => { if (WIN === w) w.box.innerHTML = body(); });
    };
    /* ⌨️ F2 = 도움말 (도련 12-08 · 💻 키보드) : 열려 있으면 닫아요 */
    document.addEventListener('keydown', e => {
        if (e.key !== 'F2' || e.repeat) return;
        e.preventDefault();
        if (WIN && WIN.tab === 'help') { shut(); return; }
        window.openNews('help');
    });
})();
