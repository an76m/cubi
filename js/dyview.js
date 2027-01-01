/* 말랑달콤 다이어리 - js/dyview.js
   📖 보는 방법 : 💻 두 쪽 펼침 · 📱 한 쪽씩 밀기 · 왼쪽만 · 오른쪽만
   쓰는 부품 : dytypes · app · pref · uimode · dybox · book · dypage
   쓰는 곳 : 크기 재기 dySize (js/pagesize.js refreshLayout) · ⚙ 설정 페이지 보기 */

        /* 📖 펼침면 (도련 · 10-17) : 모든 다이어리는 펼친 두 쪽이 하루예요
           - 저장은 늘 두 쪽짜리 종이 하나 (getPageSize = 두 쪽 크기) · 보는 방법만 기기마다 설정 · 날짜바 스위치로 골라요 (⬅ 왼쪽 페이지 · ➡ 오른쪽 페이지)
           - spread : 💻 컴퓨터 · 📲 패드 양쪽 = 두 쪽이 다 보여요 (다이어리를 열면 #diaryWrapper 왼쪽에 한 쪽만큼 자리를 비워 가운데로)
           - swipe  : 📱 폰 양쪽 = 반쪽씩 · 밀면 같은 날 왼쪽 ↔ 오른쪽 · 끝에서 한 번 더 밀면 장이 넘어가요 (다음 날은 왼쪽부터 · 전날은 오른쪽부터)
           - right  : 오른쪽 페이지만 = 오른쪽 쪽만 · 바로 다음 날 · 전날로 넘어가요 (왼쪽 쪽은 안 보여요)
           - left   : 왼쪽 페이지만 = 왼쪽 쪽만 · 넘기는 건 right 와 같고 보이는 쪽만 왼쪽
           - #diaryBook 은 한 쪽 크기 그대로 · #innerPage 가 두 배로 넓어져 왼쪽으로 한 쪽만큼 나가요 (css #diaryBook.dy-sp) → 책은 오른쪽 쪽 자리 */
        /* 📖 보는 쪽 (도련 10-29) : 기기마다 ⬅ 왼쪽 페이지 · ➡ 오른쪽 페이지 스위치 두 개 (둘 다 켜면 양쪽) · 둘 다 끌 수는 없어요
           - 'lr' 양쪽 (💻 📲 = 펼쳐서 · 📱 = 밀어서) · 'l' 왼쪽 페이지만 · 'r' 오른쪽 페이지만 (한 쪽만 켜면 그 쪽이 날짜바 가운데 · 넘기면 바로 다음 날)
           - ⚙ 설정 📖 페이지 보기 (기기마다) + 날짜바 양 끝 스위치 (이 기기 · 작업하다 바로 접었다 펴기) · 같은 값이에요 */
        const DV_KEY = 'diary_view', DV_LOCAL = 'malang_view', DV_DEF = { phone: 'r', pad: 'lr', pc: 'lr' };   // 기본 = 📱 폰은 오른쪽 페이지만 · 📲 💻 는 둘 다 (도련 10-29)
        const DV_OK = ['lr', 'l', 'r'];
        const dvDev = UI.dev;                                                  // 이 기기 : 📱 폰 · 📲 패드 · 💻 컴퓨터 (js/uimode.js)
        function dvCfg() { const v = prefGet(DV_KEY, DV_LOCAL), c = Object.assign({}, DV_DEF, v && typeof v === 'object' ? v : {}); Object.keys(DV_DEF).forEach(k => { if (!DV_OK.includes(c[k])) c[k] = DV_DEF[k]; }); return c; }
        function dvSet(k, v) { const c = dvCfg(); c[k] = DV_OK.includes(v) ? v : 'lr'; prefSet(DV_KEY, DV_LOCAL, c); dvRender(); if (k === dvDev()) dyLoad(); }
        function dvToggle(k, side) {                                           // 스위치 하나 켜기 · 끄기 (남은 하나는 못 꺼요)
            const cur = dvCfg()[k], v = bookSide(cur, side); if (v === cur) return;   // ◧ ◨ 규칙 = 공통 (js/book.js bookSide · 📒 🤍 책과 같아요 · 도련 11-15 · 2-3)
            dvSet(k, v);
        }
        function dvRender() {
            const c = dvCfg(), me = dvDev();
            document.querySelectorAll('#dvPick [data-k]').forEach(row => {
                row.classList.toggle('me', row.dataset.k === me);
                row.querySelectorAll('[data-s]').forEach(b => { const on = c[row.dataset.k].includes(b.dataset.s); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
            });
            document.querySelectorAll('#pageHeader > .page-side').forEach(b => { const on = c[me].includes(b.dataset.s); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        }
        /* 날짜바 양 끝 스위치 그림 : 펼친 두 쪽 중 그 쪽만 칠한 모양 (js/page.js 넘기는 장 복사본도 같은 모양) */
        const dvSideSvg = s => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="2.6" y="5" width="8.6" height="14" rx="1.8" fill="currentColor" fill-opacity="${s === 'l' ? '.9' : '0'}" stroke="currentColor" stroke-width="1.8"/><rect x="12.8" y="5" width="8.6" height="14" rx="1.8" fill="currentColor" fill-opacity="${s === 'r' ? '.9' : '0'}" stroke="currentColor" stroke-width="1.8"/></svg>`;
        const dvMode = () => { const v = dvCfg()[dvDev()]; return v === 'r' ? 'right' : v === 'l' ? 'left' : dvDev() === 'phone' ? 'swipe' : 'spread'; };
        const dyMode = () => dkCv() ? 'right' : dvMode();   // 📕 표꾸 중엔 접힌 겉표지처럼 앞표지 한 쪽만
        let dyView = 'l';                                                      // 📱 지금 보는 쪽 (l 왼쪽 · r 오른쪽)
        /* 🔗 두 쪽 사이 틈 = js/maker.js MK.GAP (묶는 방식마다 mm · 링 바인더 8mm = 책등 · 링 자리 · 도련 11-16 : 종이를 가리지 않아요 · 현실처럼 종이 따로 · 책등 따로)
           책 한 쪽 = 종이 + 틈의 반 + 테두리 · 링에 끼운 동안 두 쪽이 틈의 반씩 바깥으로 (css --gh) · 링을 열면 맞붙어요 */
        const dyGapMm = t => MK.GAP[(t || dyLook()).b] || 0;
        function dySize() {                                                    // 📐 한 쪽 크기 (js/pagesize.js refreshLayout) · two = 두 쪽이 다 보여요 · pw = 책등과 상관없는 종이 한 쪽 폭
            const t = dyLook(), [cw, ch] = dyPaper(t), pw = Math.round(cw) + PAGE_BORDER * 2;   // 📏 규격 mm × MM_PX
            const w = Math.round(cw + dyGapMm(t) * MM_PX / 2) + PAGE_BORDER * 2;
            return { w, pw, h: ch + PAGE_BORDER * 2 + PAGE_HEADER_H, two: (dkCv() ? dvMode() : dyMode()) === 'spread' };   // 📕 표지를 꾸미는 동안도 펼칠 때와 같은 크기로
        }
        /* 📃 속지 · 📄 내지 한 쪽 비율 (세로 ÷ 가로) = 규격 mm (도련 11-16 : 묶는 방식과 상관없이 · 같은 규격 = 같은 속지 · 📖 양쪽 디자인은 그 반) */
        function dyLeafR(t) { const m = dyMm(t || dyLook()); return m ? m[1] / m[0] : 0; }
        function dyVisX() {                                                    // 지금 보이는 쪽의 왼쪽 끝 (페이지 px) : 📱 한쪽 · 밀어 보기에서 오른쪽 쪽을 보고 있으면 반 장만큼
            const b = document.getElementById('diaryBook'), cv = document.getElementById('canvasArea');
            return b && cv && dyMode() !== 'spread' && b.classList.contains('dy-r') ? cv.offsetWidth / 2 : 0;
        }
        function dyVisRect(r) {                                                // 화면 위 '지금 보이는 쪽' (📱 한쪽 보기 = 책 테두리 안만) · 새로 놓을 자리를 여기 안으로
            const b = document.getElementById('diaryBook'); r = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
            if (b && b.classList.contains('dy-one')) { const o = b.getBoundingClientRect(); r.left = Math.max(r.left, o.left); r.right = Math.min(r.right, o.right); r.width = r.right - r.left; }
            return r;
        }
        const dyUnderR = (dir, cover) => dyMode() === 'right' || (dyMode() === 'swipe' && !cover && dir === -1);   // 넘길 때 밑에 보일 장이 오른쪽 쪽인지 (js/page.js beginCurl)
        function dyViewSet(v, anim) {                                          // 📱 왼쪽 · 오른쪽 쪽 보기 (오른쪽 페이지만 = 늘 오른쪽 · 왼쪽 페이지만 = 늘 왼쪽)
            const m = dyMode(); dyView = m === 'right' || (m === 'swipe' && v === 'r') ? 'r' : 'l';
            const book = document.getElementById('diaryBook'); if (!book) return;
            book.classList.toggle('dy-anim', !!anim);
            book.classList.toggle('dy-r', dyView === 'r');
            const p = document.getElementById('innerPage'); if (p) p.classList.toggle('dy-at-r', dyView === 'r');
            if (anim) setTimeout(() => book.classList.remove('dy-anim'), 380);
        }
        function dyHalf(dir) {                                                 // 📱 밀기 : 같은 날 안에서 쪽 옮기기면 true (js/pageturn.js setupCurlDrag)
            if (dyMode() !== 'swipe' || !isCoverOpen) return false;
            if (dir === 1 && dyView === 'l') { dyViewSet('r', true); dyHalfAt = performance.now(); return true; }
            if (dir === -1 && dyView === 'r') { dyViewSet('l', true); dyHalfAt = performance.now(); return true; }
            return false;
        }
        let dyHalfAt = 0;
        document.addEventListener('click', e => { if (performance.now() - dyHalfAt < 500) { e.stopPropagation(); e.preventDefault(); } }, true);   // 밀어서 쪽을 옮긴 뒤의 클릭은 메뉴로 안 가요
        function dyEdgeRect() {                                                // 💻 펼침면 : 넘기는 끝은 두 쪽 전체의 양쪽 끝
            if (dyMode() !== 'spread' || !isCoverOpen) return null;
            const p = document.getElementById('innerPage'); return p ? p.getBoundingClientRect() : null;
        }

        window.dvToggle = dvToggle; window.dvSideSvg = dvSideSvg; window.dySize = dySize; window.dyGapMm = dyGapMm; window.dyLeafR = dyLeafR; window.dyHalf = dyHalf; window.dyEdgeRect = dyEdgeRect; window.dyViewSet = dyViewSet;
        window.dyVisX = dyVisX; window.dyVisRect = dyVisRect; window.dyUnderR = dyUnderR;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyview'] = true;
