/* 말랑달콤 다이어리 - js/news.js
   🛠 작업일지 · ❓ 도움말 (⚙ 설정 메뉴 · 도련 12-07 '개발자가 뒤에서 계속 일한다는 걸 보여 줘요' · 📢 업데이트는 도련 12-07 영구 삭제)
   - 넓은 단독 창 #newsModal · 설정에서 고른 것 하나만 보여요 (탭 X · ← 설정 X) · openNews('log' | 'help')
   - 글은 짧게 (한 줄 · 단답형) · 날짜를 적어요
   - ⚠ 작업일지 = 노력을 보여 주는 글이에요 (실제 작업 그대로 아님) · 적으면 안 되는 것 : 상황판 · 비밀번호 · 숨겨 둔 기능 · 보이지 않는 폴더 · 서버 · 보안 · 시험 도구 · 남의 이름
   - 작업일지는 worklog.json (도구/작업일지/작업일지만들기.py · 01 '📢 소식 글' 규칙) */
(function () {
    /* 🛠 작업일지 = 작업양을 보여 주는 글 (읽으라고가 아니라 · 스크롤을 한참 · 도련 12-07)
       worklog.json = 도구/작업일지/작업일지만들기.py 가 02_작업기록.md 에서 민감한 것을 빼고 만들어요 · 창을 열 때만 받아요 */
    let LOG = null;
    const logLoad = () => LOG ? Promise.resolve(LOG) : fetch('worklog.json?v=' + ((document.querySelector('meta[name=app-version]') || {}).content || ''))
        .then(r => r.ok ? r.json() : []).catch(() => []).then(j => (LOG = j));
    /* ❓ 도움말 = 처음 온 다꾸러가 다꾸하기까지 (짧게 · 차례대로) */
    const NEWS_HELP = [
        ['🎀 처음 왔어요', ['① 구글로 로그인해요. 내 드라이브에 일기가 저장돼요.', '② 내 방(책상)이 열려요. 🎁 처음 선물 봉투를 톡 해서 열어요.', '③ 선물(다이어리 · 스티커 · 문구)이 책상과 서랍에 들어가요.']],
        ['📔 다이어리 펴기', ['책상의 다이어리를 톡 하면 펼쳐져요.', '페이지 끝을 넘기면 다음 장이에요.']],
        ['🏷️ 스티커 붙이기', ['① 스티커가 든 서랍을 톡 해서 열어요.', '② 스티커 종이를 골라요.', '③ 핀셋으로 하나를 떼어 다이어리 위에 놓아요.', '붙인 스티커는 끌어서 옮기고, 모서리로 크기 · 각도를 바꿔요.']],
        ['✏️ 글씨 쓰기', ['펜꽂이를 톡 → 펜을 위로 뽑아 다이어리에 써요.']],
        ['✅ 저장', ['다 꾸미면 위 ✅ 를 눌러요.', '드라이브에 저장돼서 다른 기기에서도 이어서 써요.']],
        ['🏪 더 받고 싶어요', ['오른쪽 위 장소 ▾ → 기본상품점.', '진열대에서 고르고 🧺 받기 → 봉투에 담겨 내 방으로 와요.', '책상 소품은 받기 전에 빈 방에 놓아 볼 수 있어요.']],
        ['🪑 책상 꾸미기', ['책상 꾸미기 → 소품을 끌어 옮겨요.', '서랍 칸에 다이어리 · 문구 · 스티커를 넣어 정리해요.']],
        ['💌 궁금할 때', ['⚙ 설정 → 건의함에 남겨 주세요.']]
    ];
    const esc = s => htmlEsc(s);   // 🧰 js/util.js
    const NV = { tab: 'help' };
    function body() {
        if (NV.tab === 'log') return LOG ? LOG.map(([d, L]) => `<div class="nw-day nw-log"><div class="nw-lh"><b class="nw-d">${esc(d)}</b><small class="nw-n">작업 ${L.length}건</small></div><ol>${L.map(([t, x]) => `<li><b>${esc(t)}</b>${x ? ` <span>${esc(x)}</span>` : ''}</li>`).join('')}</ol></div>`).join('') : '<p class="nw-wait">🎀 불러오는 중…</p>';
        return NEWS_HELP.map(([h, L]) => `<div class="nw-day"><b class="nw-h">${esc(h)}</b><ul>${L.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
    }
    function paint() {
        const m = document.getElementById('newsModal'); if (!m) return;
        const T = { help: '❓ 도움말', log: '🛠 작업일지' }, t = m.querySelector('.nw-title .mt-text') || m.querySelector('.nw-title'); if (t) t.textContent = T[NV.tab];   // 제목 줄 ‹ · ✕ 는 그대로 (js/settings.js mtDecorate)
        const box = m.querySelector('.nw-body'); box.innerHTML = body(); box.scrollTop = 0;
        if (NV.tab === 'log' && !LOG) logLoad().then(() => { if (NV.tab === 'log') { box.innerHTML = body(); } });
    }
    window.openNews = tab => {
        NV.tab = tab || 'help';
        closeModal('settingsMenuModal'); openModal('newsModal');
        paint();
    };
})();
