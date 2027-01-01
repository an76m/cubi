/* 말랑달콤 다이어리 - js/dypage.js
   📕 한 권의 쪽 : 몇 쪽까지 있는지 · 어디를 꾸몄는지 · 다음 쪽 · 마지막으로 꾸민 쪽 · 위 바 글
   쓰는 부품 : 지금 권 js/dytypes.js (dyNow) · 쪽 자리 js/book.js (BookSpot) · 저장 js/drive.js
   키 : dkp_<권 id>_<쪽> = 펼침면 (0 = 표지) · dkb_<권 id> = 다이어리.json (꾸민 날 days) */

        /* 📕 다이어리 한 권의 쪽 (도련 · 10-18) : 페이지 수가 정해져 있어요
           - 장 = 펼친 두 쪽 하나 · 저장 키 dkp_<권 id>_<장> · 다이어리.json = dkb_<권 id> (js/drive.js)
           - 지금 보는 쪽 = currentDate (js/book.js BookSpot · 0 = 표지) → getDateKey 가 쪽 키로 바꿔요 · 진짜 날짜 (달력 · D-day) 는 그 쪽을 처음 꾸민 날 (dkReal)
           - 지금은 규격마다 한 권 (diary_books : 규격 id → 권 id) · 문구점 디자인이 생기면 디자인마다 권
           - ☁ 로그인 중에는 권 id 를 드라이브 설정.json 것만 따라요 (도련 10-20 · 기기 브라우저 기억 malang_books 은 로그인 전 · 게스트용)
             새 권 id 는 규격 id 로 정해요 (dk + 규격 id) → 두 기기가 따로 처음 꾸며도 같은 권 · 말랑달콤 폴더를 지우면 모든 기기가 같은 빈 권에서 다시 시작
           - 첫 장을 저장할 때 드라이브에 권 폴더가 생겨요 (고르기만 하면 안 생겨요) · 장을 처음 꾸민 날을 다이어리.json days 에 (고쳐도 안 바뀜 · 다 지우면 빠짐)
           - 열면 : 켜고 끄기와 상관없이 마지막으로 꾸민 장 (없으면 1장)
           - 위 바 가운데 : 페이지 수가 기본 · 누르면 그 장을 처음 꾸민 날 (빈 장은 '새 장') ↔ 다시 누르면 페이지 수 (☁ 설정.json diary_bkview · 기기마다 같아요)
           - 📅 달력 : 꾸민 날만 누를 수 있고 나머지는 회색 · 누르면 그날 처음 꾸민 장 · 여러 장이면 작은 숫자 (js/month.js)
           - 🔍 검색 : 이 다이어리 장들에서 찾아요 (js/search.js)
           - 마지막 쪽에서 더 넘기면 "페이지의 끝이에요" */
        const DK_KEY = 'diary_books', DK_LOCAL = 'malang_books', DK_VIEW = 'malang_bkview', DK_VIEW_KEY = 'diary_bkview', DK_PAGES = 30;
        const dkType = () => { const t = dyNow(); return t.id === DY_DEF ? null : t; };
        function dkMap() { const m = prefGet(DK_KEY, DK_LOCAL); return m && typeof m === 'object' ? m : {}; }   // 규격 id → 권 id (☁ 로그인 중엔 드라이브 것만 · js/pref.js prefGet)
        function dkId(make) {                                                  // 지금 고른 규격의 권 id (make : 없으면 새로)
            const t = dkType(); if (!t) return null;
            const o = Object.assign({}, dkMap());
            if (o[t.id] || !make) return o[t.id] || null;
            o[t.id] = dkNewId(t);                                               // 기기마다 같은 id (권 번호 그대로 + 다이어리 번호 + 상품번호 · js/drive.js)
            prefSet(DK_KEY, DK_LOCAL, o);
            return o[t.id];
        }
        const dkIs = isSpot;                                                   // 쪽인지 (진짜 날짜가 아니라 · js/book.js)
        const dkNo = d => d.n;
        const dkAt = n => bookSpot(n);
        function dkKey(date) { if (!date || !dkType()) return null; const id = dkId(true), ck = !dkNo(date) && window.ckKeyOf ? ckKeyOf(dkType().id) : ''; return `dkp_${id}_${dkNo(date)}${ck ? '-' + ck : ''}`; }   // js/page.js getDateKey
        function dkInfoOf(id) {                                                // 다이어리.json 내용 (아직 없으면 그 규격으로 새로)
            let o = null; try { o = JSON.parse(store.getItem('dkb_' + id)); } catch (e) {}
            if (o && o.id) return dkInfo(o);
            const m = dkMap(), t = DY_TYPES.concat(typeof dmkAll === 'function' ? dmkAll() : []).find(x => m[x.id] === id) || dkType() || {};
            return dkInfo({ id, design: t.g, spec: t.n, kind: t.k, pages: t.pg || DK_PAGES });
        }
        const dkNow = () => dkType() ? dkInfoOf(dkId(true)) : null;
        const dkFilled = o => Object.keys(o.days).map(Number).filter(n => n > 0).sort((a, b) => a - b);
        function dkInfoMerge(a, b) {                                           // 두 기기 것 합치기 : 장마다 더 이른 날 (js/drvsave.js writeBook)
            const o = dkInfo(Object.assign({}, b, a)), bd = b && b.days && typeof b.days === 'object' ? b.days : {};
            o.days = Object.assign({}, o.days);
            Object.keys(bd).forEach(n => { if (!o.days[n] || bd[n] < o.days[n]) o.days[n] = bd[n]; });
            o.pages = Math.max(+a.pages || 0, +(b && b.pages) || 0);
            return o;
        }
        function dkMark(key, has) {                                            // 저장할 때 (js/pagesave.js saveData) : 처음 꾸민 날 적기 · 다 지운 장은 빼기
            const p = parsePageKey(key); if (!p || !p.n) return;              // 0장(표지)은 꾸민 장 목록에 안 넣어요
            const o = dkInfoOf(p.b), had = !!o.days[p.n];
            if (has === had) return;
            if (has) { o.days[p.n] = ymd(); }
            else delete o.days[p.n];
            store.setItem('dkb_' + p.b, JSON.stringify(o));
        }
        const dkDayOf = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
        function dkReal(date) {                                                // 장 날짜 → 그 장을 처음 꾸민 날 (빈 장은 오늘) · D-day 같은 진짜 날짜용
            if (!dkIs(date)) return date;
            if (!dkType()) return new Date();
            const s = dkNow().days[dkNo(date)]; return s ? dkDayOf(s) : new Date();
        }
        const dkView = () => prefGet(DK_VIEW_KEY, DK_VIEW) === 'date' ? 'date' : 'page';   // ☁ 설정.json (기기마다 같아요 · 도련 10-20)
        function dkLabel(date) {                                               // 위 바 가운데 글 (js/page.js formatDate)
            if (!dkType()) return '';
            const o = dkNow(), n = dkNo(date);
            if (!n) return ((dyNow() || {}).b === 'ring' ? '📕 커버 꾸미기' : window.ckClear && ckClear(dkyCur()) ? '🧥 투명커버 꾸미기' : '📕 표지 꾸미기');
            if (dkView() === 'date') return o.days[n] ? formatDate(dkDayOf(o.days[n])) : '새 펼침면';
            return `${n} / ${o.pages} 펼침면`;   // 📖 펼침면 = 왼쪽 · 오른쪽 = 하루치 (도련 11-24)
        }
        function dkTap() {                                                     // 위 바 가운데를 누르면 : 페이지 수 ↔ 그 쪽을 처음 꾸민 날
            if (!dkType()) return;
            prefSet(DK_VIEW_KEY, DK_VIEW, dkView() === 'date' ? 'page' : 'date');
            document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
        }
        function dkPath(date) {                                                // 💾 저장 알림에 보여 줄 자리
            if (!dkType()) return '';
            const id = dkId(true);
            return `${DIRS.diary}/${dkBookName(id)}/${dkNo(date) ? '펼침면' + dkNo(date) : '표지'}.json`;   // 📕 다이어리 / 그 권 폴더 (도련 11-07)
        }
        function dkCv() { return isCoverOpen && dkNo(currentDate) === 0; }   // 📕 지금 표지를 꾸미는 중
        function dkCvSync() { const ip = document.getElementById('innerPage'), cv = dkCv(); if (ip && ip.classList.contains('dk-cover') !== cv) { ip.classList.toggle('dk-cover', cv); dyDeco(); } const b = document.getElementById('diaryBook'); if (b) b.classList.toggle('dk-cv', cv); bdSync(); }   // 📕 표꾸 중 : 접힌 겉표지 모양 (앞표지 한 쪽)
        /* 고른 다이어리와 지금 쪽이 맞는지 (로그인 뒤 처음 · 페이지 수를 넘음) → 마지막으로 꾸민 쪽으로 */
        function dkSync(load) {
            const n = dkNo(currentDate);
            if (dkType() && (n ? n > dkNow().pages : !isCoverOpen)) {
                if (window.dyViewSet) dyViewSet('l');
                curSet(dyOpenDate());
                selectedElement = null;
            } else if (!load) return dkCvSync();
            dkCvSync();
            document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
            if (load && isCoverOpen && !turn) loadData();
        }
        /* 다이어리.json 을 읽은 뒤 : 빈 장을 보고 있으면 마지막으로 꾸민 장으로 */
        async function dkFix() {
            const id = dkId(false); if (!id) return;
            await ensureKeyLoaded('dkb_' + id);
            if (!dkType() || dkId(false) !== id || !isCoverOpen || turn || !dkNo(currentDate)) return;
            const o = dkNow(), f = dkFilled(o), n = dkNo(currentDate);
            if (f.length && !o.days[n] && f[f.length - 1] !== n) goToDate(dkAt(f[f.length - 1]));
            else document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
        }
        let dkEndAt = 0;
        async function dkEnd(dir) {                                            // 마지막 장에서 더 넘기려고 할 때 (js/page.js beginCurl)
            if (!dkType() || !dkNo(currentDate)) return;                       // 📕 표지에서 앞으로는 없어요
            if (dir < 0 || dkNo(currentDate) < dkNow().pages || performance.now() - dkEndAt < 2500) return;
            dkEndAt = performance.now();
            await showMsg('📔 페이지의 끝이에요.');                          // 끝이라고만 (도련 2027-01-01)
            dkEndAt = performance.now();
        }
        /* 🗂 꾸민 페이지만 보기 (도련 · 10-17) : 켜면 꾸민 쪽 + 마지막으로 꾸민 다음 빈 쪽 하나만 넘겨요 · 꾸민 쪽은 다이어리.json days
           - 모든 다이어리 공통 (보는 방법) · 설정.json 'diary_filled' · 게스트는 이 기기 'malang_filled' · 열면 켜고 끄기와 상관없이 마지막으로 꾸민 쪽 */
        const DF_KEY = 'diary_filled', DF_LOCAL = 'malang_filled';
        const dfOn = () => prefGet(DF_KEY, DF_LOCAL) === 'on';
        function dfSet(on) { prefSet(DF_KEY, DF_LOCAL, on ? 'on' : 'off'); dfRender(); if (on) dkFix(); }
        function dfRender() { const s = document.getElementById('dyFillSw'); if (s) s.checked = dfOn(); }
        /* 넘길 쪽 (없으면 null = 안 넘어가요) */
        function dyStep(date, dir) {
            if (!dkType()) return null;
            const o = dkNow(), n = dkNo(date), f = dkFilled(o);
            if (!dfOn()) { const to = n + dir; return to >= 1 && to <= o.pages ? dkAt(to) : null; }
            const nx = (f.length ? f[f.length - 1] : 0) + 1, list = f.concat(nx <= o.pages ? [nx] : []).filter(x => dir > 0 ? x > n : x < n);
            return list.length ? dkAt(dir > 0 ? list[0] : list[list.length - 1]) : null;
        }
        /* 다이어리를 열 때 갈 쪽 = 마지막으로 꾸민 쪽 (없으면 1) */
        function dyOpenDate() { const f = dkType() ? dkFilled(dkNow()) : []; return dkAt(f.length ? f[f.length - 1] : 1); }

        window.dkMap = dkMap; window.dkType = dkType; window.dkId = dkId; window.dkKey = dkKey; window.dkAt = dkAt; window.dkIs = dkIs; window.dkNo = dkNo; window.dkNow = dkNow; window.dkFilled = dkFilled; window.dkDayOf = dkDayOf;
        window.dkMark = dkMark; window.dkReal = dkReal; window.dkLabel = dkLabel; window.dkTap = dkTap; window.dkPath = dkPath; window.dkSync = dkSync; window.dkEnd = dkEnd; window.dkInfoOf = dkInfoOf;
        window.dkInfoMerge = dkInfoMerge;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dypage'] = true;
