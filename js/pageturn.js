/* 말랑달콤 다이어리 - js/pageturn.js
   👆 넘기는 손길 : 표지 넘기기 · 가장자리 잡고 밀기
   쓰는 부품 : app · page · pagesize · dycover · dyturn · dyview · book */

        /* 📕 표지 넘기기 (도련 12-30 '표지는 딱딱한 재질이기 때문에' · 시안 147) : 책등을 축으로 통째로 180° (종이처럼 말리지 않아요) · 열기 · 덮기(거꾸로) 같이 · 📔 📓 🗂️ 모두
           - 앞 = 겉표지 그대로 (#coverPage 를 돌려요) · 뒤 = 💻 펼쳤을 때의 왼쪽 쪽 (표지 안쪽 + 왼쪽 장) · 📱 한 쪽 보기 = 표지 안쪽 색
           - 💻 여는 만큼 다이어리가 가운데로
           - 📓 노트 (묶인 책) = 책등은 그대로 있고 책등 옆 접히는 자리에서 꺾여요 (도련 12-30 '노트는 묶여있기 때문에 파란선 부분이 접혀야해') · 다 열릴 때쯤 책등이 가운데로 들어가요 · 🗂️ 링 바인더 = 링 축 그대로 */
        const COVER_PERSP = 2600, COVER_FOLD = { ring: 0, thin: .0485 };           // 접히는 자리 = 표지 너비의 몇 (css .cover-page::before 책등의 가장 진한 줄 · 그 밖의 노트 .09)
        function coverHinge(t, book) {
            t.flapLayer.style.display = 'none'; t.shadow.style.display = 'none';
            if (window.coverFlip && window.dyCvtNow && !calmMotion()) { noteHinge(t, book); return; }   // 📓 노트 = 하드 · 소프트 (js/covflip.js)
            const back = document.createElement('div'); back.className = 'cv-back' + (t.two ? '' : ' cv-back-in');
            if (t.two) { const c = t.under.cloneNode(true); c.querySelectorAll('.under-shadow').forEach(n => n.remove()); c.style.clipPath = 'inset(-90px 50% -90px -90px)'; c.style.zIndex = ''; back.appendChild(c); }
            const shade = document.createElement('div'); shade.className = 'cv-shade'; book.append(shade, back);
            t.back = back; t.shade = shade; t.pageEl.classList.add('cv-swing');
            const k = COVER_FOLD[book.dataset.dy], w = t.pageEl.offsetWidth; t.fold = Math.round(w * (k == null ? .09 : k));
            if (t.fold) {                                                       // 📓 책등 = 표지에서 접히는 자리 왼쪽만 (안 돌아가요)
                const s = t.pageEl.cloneNode(true); s.removeAttribute('id'); s.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); s.classList.remove('cv-swing'); s.classList.add('cv-spine');
                s.style.clipPath = `inset(-60px ${w - t.fold}px -60px -60px)`; book.appendChild(s); t.spine = s;
                t.pageEl.style.clipPath = `inset(-90px -90px -90px ${t.fold}px)`;
            }
            t.pageEl.style.transformOrigin = t.fold + 'px 50%';
        }
        /* 📓 노트 표지 = 하드커버 · 소프트커버 (도련 2027-01-01) : 움직임은 js/covflip.js · 여기는 책이 가운데로 · 바탕 · 그늘만 */
        function noteHinge(t, book) {
            const e = t.pageEl, U = t.under, shade = document.createElement('div'); shade.className = 'cv-shade'; book.append(shade); t.shade = shade;
            let bk = U; if (!t.two) { bk = document.createElement('div'); bk.className = 'cv-back cv-back-in'; book.appendChild(bk); }
            const K = book.dataset.dy === 'ring' && window.ckOf && ckOf(ckCur()), k = K && K.tr ? .1 : COVER_FOLD[book.dataset.dy], w = e.offsetWidth, cs = getComputedStyle(book);   // 🧥 투명 바인더 = 쇠고리 자리는 책등에 남아요
            /* 📏 덮인 표지는 펼친 커버보다 작아요 (덮인 크기 = 종이) → 넘기는 동안은 앞표지도 펼친 커버와 같은 크기로 그리고, 책을 통째로 덮인 크기에서 펼친 크기로 조금씩 키워요 (도련 01-01 '넘기면 큰 표지가 하나 더 생겨요')
               C = 덮인 표지 자리 · V = 펼친 커버의 오른쪽 반 (앞표지 · 뒤표지가 늘 이 크기) */
            const C = { x: e.offsetLeft, y: e.offsetTop, w, h: e.offsetHeight }, cv = t.two && U.querySelector('.dy-cov'), dk = cv && cv.parentElement, mid = U.offsetLeft + U.offsetWidth / 2, V = cv && cv.offsetWidth > w ? { x: mid, y: U.offsetTop + dk.offsetTop + cv.offsetTop, w: U.offsetLeft + dk.offsetLeft + cv.offsetLeft + cv.offsetWidth - mid, h: cv.offsetHeight } : C;
            const sx = C.w / V.w, sy = C.h / V.h, tx = C.x - V.x * sx, ty = C.y - V.y * sy;
            t.fx = coverFlip({ kind: window.dyCvtNow, host: book, z: 10030, x: V.x, y: V.y, w: V.w, h: V.h, pw: V === C ? t.W : V.w, fold: Math.round(V.w * (k == null ? .09 : k)), front: e, fx: V.x, fy: V.y, fw: C.w, fh: C.h, fk: V === C ? null : [1 / sx, 1 / sy],
                back: bk, bx: t.two ? U.offsetLeft : 0, by: t.two ? U.offsetTop : 0, bw: t.two ? U.offsetWidth : t.W, bh: t.two ? U.offsetHeight : book.offsetHeight, edge: cs.getPropertyValue('--dy-border') || '#e6c3cf', r: Math.round(w * .035),
                on: p => {
                    const q = p * p * (3 - 2 * p), f = (a, b) => (a + (b - a) * q).toFixed(4); bgReveal(p); shade.style.opacity = (.1 * (1 - p)).toFixed(3); if (!t.two) return;
                    book.style.transformOrigin = '0 0'; book.style.transform = V === C ? '' : `matrix(${f(sx, 1)},0,0,${f(sy, 1)},${f(tx, 0)},${f(ty, 0)})`;
                    U.style.clipPath = 'inset(-90px -90px -90px 50%)'; document.getElementById('diaryWrapper').style.marginLeft = (t.W * p) + 'px';
                } });
            if (!t.two) bk.remove(); e.style.visibility = 'hidden';
        }
        function coverSwing(t, d) {
            t.d = Math.max(0, Math.min(t.W, d));
            if (t.fx) { t.fx.set(t.W ? t.d / t.W : 0); return; }
            const p = t.W ? t.d / t.W : 0, a = 180 * p, r = a * Math.PI / 180, m = Math.min(90, 300 * p);
            const q = Math.max(0, Math.min(1, (a - 90) / 90)), h = t.fold * (1 - q * q * (3 - 2 * q));   // 📓 접는 축 : 90도까지 접히는 자리 → 다 열리면 책 가운데
            if (t.spine) t.spine.style.transform = `scaleX(${t.fold ? (h / t.fold).toFixed(4) : 0})`;
            bgReveal(p);                                                        // 🪑 표지를 넘기는 만큼 책상 → 바탕 (도련 12-02)
            t.pageEl.style.transform = `perspective(${COVER_PERSP}px) rotateY(${-a}deg)`; t.pageEl.style.visibility = a < 90 ? '' : 'hidden';
            t.pageEl.style.filter = a > 0 && a < 90 ? `brightness(${(1 - .16 * Math.sin(r)).toFixed(3)})` : '';
            t.back.style.transform = `translateX(${h.toFixed(2)}px) perspective(${COVER_PERSP}px) rotateY(${180 - a}deg)`; t.back.style.visibility = a < 90 ? 'hidden' : '';
            t.back.style.filter = a >= 90 && a < 180 ? `brightness(${(1 - .16 * Math.sin(r)).toFixed(3)})` : '';
            t.shade.style.opacity = (.3 * (1 - p)).toFixed(3);
            if (t.two) {
                t.under.style.clipPath = `inset(-${m}px -${m}px -${m}px 50%)`;   // 오른쪽 장은 처음부터 그 자리 (표지 밑) · 둘레는 여는 만큼
                document.getElementById('diaryWrapper').style.marginLeft = (t.W * (1 - Math.cos(r)) / 2) + 'px';
            }
        }
        /* ✋ 넘기는 손길 · 움직임 = 공통 (js/book.js bookTurner · 도련 11-15 · 2-2) · 넘어가는 그림만 다이어리 것 (종이 말림 · beginCurl · updateCurl · endCurl) */
        let CURL = null;
        const curlCtx = () => {
            const t = turn, book = document.getElementById('diaryBook');
            return { w: t.W, k: (t.isCover && t.two ? BOOK_COVER_K : 1) * DRT.s, get d() { return turn === t ? t.d : 0; }, set: d => { if (turn === t) updateCurl(d); }, fly: t.fx && ((to, end) => { t.fx.fly(to > 0, end); return true; }), done: ok => { if (turn === t) endCurl(ok); },   // 💻 표지는 다이어리도 같이 옮겨가니 손가락 따라가게 (k)
                out: (e, dir) => { const r = DRT.a ? dyRect(book) : book.getBoundingClientRect(); return dir === 1 ? e.clientX <= r.left : e.clientX >= r.right; } };
        };
        function animateCurlTo(target, complete, rev, after) {                // rev = 거꾸로 (여는 것을 그대로 되감아요 · 천천히 시작해 빨라져요) · after = 끝난 뒤
            if (!turn || !CURL) return;
            CURL.animate(curlCtx(), target, complete, rev, after);
        }
        function endCurl(complete) {
            const t = turn;
            if (!t) return;

            if (complete) {
                if (t.isCover) {
                    t.pageEl.style.display = 'none';
                    document.getElementById('innerPage').style.display = 'flex';
                    isCoverOpen = true; pgmPos = { x: 0, y: 0 };
                    if (t.hand && window.cvTaught) cvTaught();                    // ◀ 밀어서 여는 법을 알았어요 → 안내는 다시 안 보여요 (js/dycover.js)
                    turn = null; refreshLayout(); turn = t;                       // 📖 펼침면이면 두 쪽으로 펼쳐져요 (js/dydeco.js dyDeco)
                    pgmApply();   // 다이어리를 열면 늘 가운데에서 시작
                    const ip = document.getElementById('innerPage'); rePop(ip, 'ph-in');   // 날짜바가 스르륵 나타나요
                    setTimeout(() => ip.classList.remove('ph-in'), 600);
                    if (window.dkFix && !t.keep) setTimeout(dkFix, 0);                      // 🗂 목록을 받기 전에 열었으면 받은 뒤 마지막으로 꾸민 날로
                } else {
                    curSet(t.to);
                }
                selectedElement = null;
                if (window.dyViewSet) dyViewSet(t.isCover || t.dir === 1 ? 'l' : 'r');   // 📱 다음 날은 왼쪽 · 전날은 오른쪽 쪽부터
                document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
                loadData();
                if (t.isCover) prefetchInitial();          // 표지를 넘기면: 오늘 + 앞·뒤 3일치 (이미 읽었으면 바로 끝)
                else prefetchAfterTurn(t.dir);             // 한 장 넘기면: 넘긴 방향의 다음 하루치만
            }

            if (t.isCover && t.two && !complete) document.getElementById('diaryWrapper').style.marginLeft = '';
            if (t.keep && !complete && window.dkRefold) setTimeout(dkRefold, 0);             // 📕 덜 넘기고 놓으면 다시 표꾸 화면
            t.under.remove();
            t.flapLayer.remove();
            if (t.fx) { t.fx.kill(); t.shade.remove(); t.pageEl.style.visibility = ''; const b = document.getElementById('diaryBook'); b.style.transform = b.style.transformOrigin = ''; }
            if (t.back) { t.back.remove(); t.shade.remove(); if (t.spine) t.spine.remove(); t.pageEl.classList.remove('cv-swing'); Object.assign(t.pageEl.style, { transformOrigin: '', transform: '', visibility: '', filter: '' }); }
            t.pageEl.style.clipPath = '';
            setTimeout(() => { if (layoutDirty) refreshLayout(); }, 0);
            turn = null;
            if (t.isCover) bgReveal(null);                                       // 다 넘겼으면 바탕 · 덜 넘겼으면 책상 (dkBgSync)
            updateTextPanel();
        }
        /* 🪑 📖 책상 모드 : 표지를 넘기는 만큼 책상이 걷히고 바탕(책상판 · 장패드 · 배경지)이 깔려요 (도련 12-02 : 다 펼친 뒤 한꺼번에 X)
           p = 0 ~ 1 (넘긴 만큼) · null = 끝 (html.dk-bgrev 지우고 dkBgSync 가 마지막 모습) · css/style.css html.dk-bgrev */
        function bgReveal(p) {
            const H = document.documentElement;
            if (p == null) { H.classList.remove('dk-bgrev'); H.style.removeProperty('--dk-open'); if (window.dkBgSync) dkBgSync(); return; }
            if (!(UI.desk() && H.classList.contains('desk-show') && !H.classList.contains('dk-landing')) || DK.wood) return;   // 이미 다이어리모드 바탕이면 그대로
            H.style.setProperty('--dk-open', Math.max(0, Math.min(1, p)).toFixed(3)); H.classList.add('dk-bgrev');
        }

        /* 📖 페이지 넘기기 : 다이어리를 연 뒤에는 페이지 양쪽 끝(가장자리)을 잡고 밀 때만 넘어가요
           - 오른쪽 끝 → 왼쪽으로 밀면 다음 날 · 왼쪽 끝 → 오른쪽으로 밀면 전날 (가운데에서 그림 · 글을 만질 때는 안 넘어가요)
           - 겉표지는 어디를 잡아도 열려요 */
        const CURL_EDGE = { ratio: 0.15, min: 36, max: 80 };      // 끝 영역 너비 : 페이지 너비의 15% (36~80px)
        function curlEdgeAt(x, book) {                                         // x = 안 돌린 자리 (dyIn)
            const r0 = window.dyEdgeRect && dyEdgeRect(), r = DRT.a ? dyRect(r0 ? document.getElementById('innerPage') : book) : r0 || book.getBoundingClientRect(), z = clampNum(r.width * CURL_EDGE.ratio, CURL_EDGE.min, CURL_EDGE.max);   // 💻 펼침면은 두 쪽 전체의 양쪽 끝
            return x >= r.right - z ? 1 : x <= r.left + z ? -1 : 0;
        }

        function setupCurlDrag() {
            const wrapper = document.getElementById('diaryWrapper');
            const book = document.getElementById('diaryBook');
            CURL = bookTurner({
                el: wrapper, pt: e => dyIn(e.clientX, e.clientY),   // 🔄 돌린 다이어리 = 종이 방향으로 끌어요
                grab: e => {                                                     // 펼친 뒤엔 끝을 잡아야 · 겉표지는 어디든 (그림 · 글 · 버튼 위는 안 넘겨요)
                    if (turn || e.target.closest('.element-box, button, textarea, input, select')) return false;
                    if (!isCoverOpen && window.dyStrapLocked && dyStrapLocked()) { if (window.dyStrapNudge) dyStrapNudge(e); return false; }   // 🔘 스트랩이 잠겨 있으면 안 열려요 (js/dystrap.js)
                    const cvUp = window.dkCvUp && dkCvUp();                       // 📕 표지가 보이는 채로 떠 있어요 (꾸미는 중) = 겉표지처럼 어디든 밀어서 열어요
                    if (cvUp && window.dyStrapLocked && dyStrapLocked()) { if (window.dyStrapNudge) dyStrapNudge(e); return false; }
                    if (cvUp) return 0;
                    const edge = isCoverOpen ? curlEdgeAt(dyIn(e.clientX, e.clientY)[0], book) : 0;   // 🔄 돌린 다이어리 = 종이 끝 기준 (현실처럼)
                    return isCoverOpen && !edge ? false : edge;
                },
                start: dir => {
                    if (!isCoverOpen && dir === -1) return null;
                    if (dir === -1 && window.dkCvUp && dkCvUp()) return null;
                    if (isCoverOpen && window.dyHalf && dyHalf(dir)) return null;   // 📱 펼침면 : 같은 날 왼쪽 ↔ 오른쪽 쪽 (js/dyview.js)
                    const cov = !isCoverOpen || !!(window.dkCvUp && dkCvUp()); if (!beginCurl(!isCoverOpen, dir)) return null;
                    if (cov) turn.hand = 1;                                       // ◀ 손으로 표지를 넘기는 중 (cvTaught)
                    return curlCtx();
                }
            });                                                                  // 겉표지는 톡으로 안 열려요 · 밀어서만 (도련 10-31 : 현실처럼)
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pageturn'] = true;
