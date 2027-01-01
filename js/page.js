/* 말랑달콤 다이어리 - js/page.js
   📖 펼침면 보여 주기 : 원하는 쪽으로 가기 · 쪽 그리기 · 종이가 말리는 모습
   쓰는 부품 : app · dypage · dyview · book · dyturn · pagesave · pageturn */

        function formatDate(date) {
            if (isSpot(date)) return window.dkLabel ? dkLabel(date) : '';      // 쪽 = 몇 번째 펼침면 (js/dypage.js) · 아래 = 진짜 날짜
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const days = ['일', '월', '화', '수', '목', '금', '토'];
            return `${year}. ${month}. ${day} (${days[date.getDay()]})`;
        }
        function getDateKey(date) {
            return (window.dkKey && dkKey(date)) || 'nobook';                   // 그 쪽의 저장 키 dkp_권_쪽 (js/dypage.js) · 다이어리가 없으면 어디에도 저장 안 돼요
        }
        let turn = null;
        /* =====================================================================
           🗜 SVG 그림 짧게 저장 : 페이지 그림은 언제나 그림 그대로 담아요 (주소 · 이름표 없음)
             sv:<SVG 글자> = SVG data 주소에서 %XX 로 부풀린 글자를 원래 글자로 (약 30~50% 작아짐)
           ✔ 저장할 때 '되돌린 결과가 원래 주소와 똑같은지' 확인해서 똑같을 때만 줄여요 → 그림이 깨질 일 없음
           ✔ 사진(png · jpg)은 그대로 */
        const SLIM_PFX = 'data:image/svg+xml;charset=utf-8,';
        function slimDec(c) {                                         // sv: → 원래 SVG data 주소 (아니면 그대로)
            if (typeof c !== 'string' || !c.startsWith('sv:')) return c;
            return svgData(c.slice(3));                               // 🧰 js/util.js
        }
        function slimEnc(src) {                                       // SVG data 주소 → sv: (줄일 수 없으면 그대로)
            if (typeof src !== 'string' || !src.startsWith(SLIM_PFX)) return src;
            try { const ref = 'sv:' + decodeURIComponent(src.slice(SLIM_PFX.length)); if (slimDec(ref) === src) return ref; } catch (e) {}
            return src;
        }
        /* 📄 펼침면 파일 { v: 4, i: [붙인 것 …], sj } (파일 하나 = 펼친 두 쪽)
           i 한 줄 : t 종류 (i 그림 · t 글 · s 스티커 · d 인형) · c 내용 · p 쪽 (l 왼쪽 · r 오른쪽) · x y W 자리 · 너비 (쪽 기준 mm) · w h 그때 px · r 기울기 · z 겹친 순서
                     f 글꼴 · k 글자 색 · fs 글자 크기 · pp 글 종이 · fr 사진 틀 · cp 사진 글 · bgp 배경 모조지 · ph 펀칭 구멍 · ow 어느 종이 몇째 칸 · cm 움직이는 캐릭터 · tk 떡메 (tb 그림)
           sj 붙인 속지 { l: { i 그림, h 반쪽 ('' 통째 · l · r) }, r: { i, h } 또는 { s: 1, h } = 왼쪽과 같은 그림 } */
        function normalizeItem(d) {
            const f = fontList.find(x => x.id === d.f);
            return { type: ({ i: 'image', t: 'text', s: 'sticker', d: 'doll' })[d.t] || 'sticker', content: d.t === 'i' ? slimDec(d.c) : d.c,
                side: d.p === 'r' ? 'r' : 'l', mx: +d.x || 0, my: +d.y || 0, mw: +d.W || 0, rotation: d.r || 0,
                width: d.w ? d.w + 'px' : '', height: d.h ? d.h + 'px' : '', zIndex: d.z || 1,
                boxW: d.bw || 0, boxH: d.bh || 0, fontFamily: f ? f.css : undefined, color: d.k, fontSize: d.fs, paper: d.pp, frame: d.fr, caption: d.cp, float: d.fm, ts: d.ts, ow: d.ow, bgp: d.bgp, ph: d.ph, cm: d.cm, sh: d.sh, tk: d.tk, tb: d.tb && slimDec(d.tb), hl: d.hl, pn: d.pn, lt: d.lt };
        }
        function readDayData(date) {
            let raw = null;
            try { raw = JSON.parse(store.getItem(getDateKey(date))); } catch (err) {}
            if (!raw) return [];
            const cv = pgCanvas();                                              // 📏 쪽 기준 mm → 지금 화면 자리 (pgFromMm)
            return (Array.isArray(raw.i) ? raw.i : []).map(normalizeItem).map(it => Object.assign(it, pgFromMm(it, cv)));
        }
        function buildStaticPage(date) {
            const page = document.createElement('div');
            page.className = 'page inner-page';
            page.style.zIndex = 2;
            page.style.pointerEvents = 'none';
            page.innerHTML =
                `<div class="page-header">
                    <button type="button" class="page-nav-btn page-side${dvCfg()[dvDev()].includes('l') ? ' on' : ''}" tabindex="-1">${dvSideSvg('l')}</button>
                    <button type="button" class="page-nav-btn page-arrow" tabindex="-1"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                    <span class="page-date-wrap"><button type="button" class="page-cal-btn" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="5" width="17.6" height="15.8" rx="4" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2.2"/><path d="M3.2 10.4h17.6M8.2 2.8v4.4M15.8 2.8v4.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><g fill="currentColor"><circle cx="8" cy="14.4" r="1.2"/><circle cx="12" cy="14.4" r="1.2"/><circle cx="16" cy="14.4" r="1.2"/></g></svg></button><span class="page-date-btn">${formatDate(date)}</span><button type="button" class="page-search-btn" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.2" cy="10.2" r="6.3" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2.4"/><line x1="15" y1="15" x2="20.6" y2="20.6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button></span>
                    <button type="button" class="page-nav-btn page-arrow" tabindex="-1"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                    <button type="button" class="page-nav-btn page-side${dvCfg()[dvDev()].includes('r') ? ' on' : ''}" tabindex="-1">${dvSideSvg('r')}</button>
                </div>
                <div class="canvas-area"></div>`;
            const canvas = page.querySelector('.canvas-area');
            if (typeof lfStatic === 'function') lfStatic(canvas, date);      // 📃 그날 속지 (js/leafpad.js)
            if (typeof ddStaticHtml === 'function') page.insertAdjacentHTML('beforeend', ddStaticHtml(date));
            readDayData(date).forEach(d => canvas.appendChild(createElementFromData(d, false)));
            return page;
        }
        function beginCurl(isCover, dir, keepDate) {
            if (turn) return false;
            if (isCover && window.dyNone && dyNone()) return false;                // 📔 다이어리가 한 권도 없어요 → 알려 주고 안 펼쳐요 (js/dyshop.js)
            if (isCover && dir !== 1) return false;
            const keep = !isCover && dir === 1 && !!window.dkUnfold && dkUnfold();   // 📕 표꾸 화면에서 넘기면 겉표지를 여는 것처럼 (열리면서 가운데로 · js/dycover.js)
            if (keep) isCover = true;

            const book = document.getElementById('diaryBook');
            const W = book.clientWidth;
            const pageEl = document.getElementById(isCover ? 'coverPage' : 'innerPage');

            if (isCover && !keep && !keepDate && window.dyOpenDate) { const od = dyOpenDate(); if (od) curSet(od); }   // 🗂 꾸민 페이지만 보기 : 열면 마지막으로 꾸민 날 (js/dypage.js)
            let targetDate = spotCopy(currentDate);                                          // 📍 날짜 또는 쪽 (js/book.js BookSpot)
            if (!isCover) {
                const to = dyStep(currentDate, dir);   // 🗂 꾸민 페이지만 보기면 빈 날은 건너뛰어요 (js/dypage.js)
                if (!to) { if (window.dkEnd) dkEnd(dir); return false; }   // 📕 유한 다이어리 마지막 장 → 기본으로 넘어갈까요?
                saveData(false);
                targetDate = spotCopy(to);
            }

            const under = buildStaticPage(targetDate);
            if (dyUnderR(dir, isCover)) under.classList.add('dy-at-r');
            if (isCover) under.classList.add('ph-wait');                                       // 날짜바는 다 펼쳐진 뒤에 나와요                         // 📱 전날은 오른쪽 쪽부터 · 📄 한쪽 보기는 늘 오른쪽 쪽
            const ip = document.getElementById('innerPage');                                  // 📒 아래 장도 같은 다이어리 모양 (링 · 밴드 · 구멍 없음)
            if (ip.dataset.dy) { under.dataset.dy = ip.dataset.dy; under.style.setProperty('--dy-c', ip.style.getPropertyValue('--dy-c')); under.classList.toggle('dy-noholes', ip.classList.contains('dy-noholes'));
                ip.querySelectorAll(':scope > .dy-deco').forEach(n => { const c = n.cloneNode(true); c.removeAttribute('id'); c.classList.add(n.id === 'dyBack' ? 'dy-bk' : 'dy-fr'); n.id === 'dyBack' ? under.prepend(c) : under.appendChild(c); }); }
            const shadow = document.createElement('div');
            shadow.className = 'under-shadow ' + (dir === 1 ? 'dir-next' : 'dir-prev');
            under.appendChild(shadow);
            book.appendChild(under);
            const ucv = under.querySelector('.canvas-area');                                 // 📒 아래 장의 링 · 커버는 아래 장 종이 자리에 (로그인 뒤 처음 펼칠 땐 속 장이 숨어 있어 크기가 0 → 왼쪽 위에 잘린 링이 보였어요 · 도련 10-19)
            if (ucv) under.querySelectorAll(':scope > .dy-deco').forEach(c => Object.assign(c.style, { left: ucv.offsetLeft + 'px', top: ucv.offsetTop + 'px', width: ucv.offsetWidth + 'px', height: ucv.offsetHeight + 'px' }));

            const flapLayer = document.createElement('div');
            flapLayer.className = 'flap-layer';
            const flap = document.createElement('div');
            flap.className = 'flap ' + (dir === 1 ? 'dir-next' : 'dir-prev') + ' ' + (isCover ? 'cover-back' : 'page-back');
            flapLayer.appendChild(flap);
            book.appendChild(flapLayer);

            if (selectedElement) { selectedElement.classList.remove('selected'); selectedElement = null; }
            updateTextPanel();

            /* 💻 펼침면 : 넘기는 장(한 쪽)이 가운데 묶음을 축으로 반대쪽 쪽 위로 넘어가요 · 겉표지는 넘기는 만큼 다이어리가 가운데로 옮겨가요 */
            const two = book.classList.contains('dy-sp') && !book.classList.contains('dy-one');
            if (two) { flapLayer.style.left = -W + 'px'; flapLayer.style.width = 2 * W + 'px'; }
            const RB = el => DRT.a ? dyRect(el) : el.getBoundingClientRect(), bx = RB(book).left;   // 🔄 돌린 다이어리 = 안 돌린 자리로
            const uOff = (RB(under).left - bx) / DRT.s, fOff = two ? -W : 0;     // 아래 장 · 넘김 층이 책 왼쪽에서 얼마나 떨어져 있는지
            const edgeL = !isCover && two ? -W : 0;                                          // 전날로 넘길 때 잡는 왼쪽 끝 (펼침면은 왼쪽 쪽 끝)
            turn = { isCover, dir, to: targetDate, W, pageEl, under, shadow, flapLayer, flap, d: 0, two, uOff, fOff, edgeL, keep };
            if (isCover) coverHinge(turn, book);
            if (!turn.fx) updateCurl(0);
            if (window.bookDarkNow) bookDarkNow();                              // 🌙 불 끈 방 = 넘어가는 종이에 빛을 바로 맞춰요
            return true;
        }
        function updateCurl(d) {                                              // 📖 넘어가는 그림 = 공통 계산 (js/book.js bookCurlAt · 📒 🤍 책 엔진과 같아요 · 도련 11-15 · 2-4)
            const t = turn;
            if (!t) return;
            if (t.isCover) { coverSwing(t, d); return; }                        // 📕 표지 = 딱딱해서 휘지 않고 통째로 열려요
            const g = bookCurlAt(t.W, d, t.dir, t.edgeL);
            t.d = g.d;
            t.flap.style.display = t.shadow.style.display = g.show ? 'block' : 'none';
            t.flap.style.width = g.fw + 'px'; t.shadow.style.width = g.sw + 'px';
            t.pageEl.style.clipPath = g.clip;
            t.flap.style.left = (g.fx - t.fOff) + 'px';                         // 넘김 층 · 아래 장이 책 왼쪽에서 떨어진 만큼 빼요
            t.shadow.style.left = (g.sx - t.uOff) + 'px';
        }

        /* 📖 원하는 쪽으로 가기 (표지가 닫혀 있으면 열고, 다른 쪽이면 저장한 뒤 그 쪽으로) → 다 불러온 뒤 done() */
        function goToDate(target, done) {
            const ready = () => {
                const key = getDateKey(currentDate); let n = 0;
                const w = () => {
                    if (!turn && (drive.guest || drive.loadedDays.has(key))) { if (done) done(); }
                    else if (n++ < 60) setTimeout(w, 150);
                };
                w();
            };
            const jump = () => {
                if (getDateKey(currentDate) !== getDateKey(target)) {
                    saveData(false);
                    curSet(target);
                    selectedElement = null;
                    if (window.dyViewSet) dyViewSet('l');
                    document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
                    loadData();
                    prefetchInitial();
                }
                ready();
            };
            const cv = window.dkCvUp && dkCvUp();
            if (isCoverOpen && !(cv && getDateKey(currentDate) !== getDateKey(target))) { jump(); return; }
            if (!cv && getDateKey(currentDate) !== getDateKey(target)) curSet(target);
            openCoverAnimated();
            let n = 0;
            const w = () => { if (isCoverOpen && !turn) jump(); else if (n++ < 40) setTimeout(w, 100); };
            setTimeout(w, 100);
        }
        function changeDate(delta) {
            if (!isCoverOpen || turn) return;
            if (beginCurl(false, delta > 0 ? 1 : -1)) animateCurlTo(turn.W, true);
        }
        function openCoverAnimated() {
            const cv = window.dkCvUp && dkCvUp();                                // 📕 표지를 꾸미던 중이면 그 표지를 열어요
            if ((isCoverOpen && !cv) || turn) return;
            if (beginCurl(!cv, 1)) animateCurlTo(turn.W, true);
        }
        /* 📖 표지 덮기 = 표지 펼치기를 그대로 거꾸로 (도련 11-13 · 🪑 책상에 내려놓을 때) : shut = 덮인 모습으로 바꾸기 (js/deskfly.js dkFoldShut) → 다 펼친 표지 넘김에서 시작해 되감아요 · 펼친 그날 장 그대로 */
        function closeCoverAnimated(shut, done) {
            const fin = () => { if (done) done(); };
            if (!isCoverOpen || turn) { fin(); return; }
            drReset();                                                         // 🔄 덮으면 똑바로
            try { saveData(false); } catch (e) {}
            shut();
            if (calmMotion() || !beginCurl(true, 1, true)) { fin(); return; }
            if (turn.fx) turn.fx.at(1); else updateCurl(turn.W);
            animateCurlTo(0, false, true, fin);
        }

        window.closeCoverAnimated = closeCoverAnimated;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['page'] = true;
