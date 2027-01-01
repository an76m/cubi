/* 말랑달콤 다이어리 - js/dycover.js
   📕 표지 꾸미기 : 덮인 겉표지 위에 바로 붙이기 · 펼친 데서 접어 표지로 가기 · 겉표지에 붙인 것 그리기
   쓰는 부품 : dypage · page · app · pagesize · pagesave · dyview · pref */

        /* 📕 표지 꾸미기 (표꾸 · 도련 10-18) : 모든 다이어리 (도련 12-30 '모두 다 표지꾸미기로')
           - 표지 = 0장 (dkAt(0) = BookSpot 0) · 키 dkp_<권 id>_0 → 권 폴더 표지.json → 속지처럼 스티커 메뉴로 그대로 꾸며요
           - 표꾸 화면 : 로그인 때 겉표지처럼 접힌 앞표지 한 쪽 (펼친 면의 오른쪽 쪽 자리) · 다음 장으로 넘기면 1장이에요
           - 닫힌 겉표지 : 그 다이어리 색 + 앞표지(오른쪽 쪽)에 붙인 것 (#cvDeco · 눌러도 그대로 열려요) */
        function dkCoverEdit() {
            closeModal('skinModal');
            if (!isCoverOpen && !turn) { dkCvIn(); return; }
            if (turn || dkCv()) { goToDate(dkAt(0)); return; }
            dkFold(() => goToDate(dkAt(0)));
        }
        /* 📕 표지가 보이는 채로 떠 있기 (도련 12-30 '공중에만 뜨고 표지가 보이는채로 가만히 있어 · 표지꾸미기가 자연스럽게') : 덮인 겉표지 위에 투명한 표지 장(0장)을 얹어요 → 겉표지 모습 그대로 스티커 · 문구를 붙여요
           - 들어가기 = 💻 📲 다이어리가 다 떠올랐을 때 (js/deskfly.js deskOpenDiary) · 📱 표지 꾸미기 메뉴
           - 나가기 = 표지를 밀어 열기 (dkUnfold) · ✕ 로 내려놓기 (dkCvOut · 보던 장은 그대로 기억) */
        let cvBack = null;
        function dkCvIn() {
            if (isCoverOpen || turn || !dkType()) return false;
            cvBack = spotCopy(currentDate); isCoverOpen = true; curSet(dkAt(0)); selectedElement = null;
            document.getElementById('innerPage').style.display = 'flex';
            dkCvSync(); refreshLayout(); loadData();
            document.getElementById('pageDateDisplay').innerText = formatDate(currentDate);
            return true;
        }
        function dkCvOut() {
            if (!dkCv() || turn) return false;
            saveData(false);
            isCoverOpen = false; selectedElement = null; curSet(cvBack && dkNo(cvBack) ? cvBack : dyOpenDate()); cvBack = null;
            document.getElementById('innerPage').style.display = 'none';
            dkCvSync(); refreshLayout(); updateTextPanel();
            return true;
        }
        window.dkCvIn = dkCvIn; window.dkCvOut = dkCvOut; window.dkCvUp = () => dkCv() && !turn;
        /* 📕 표꾸로 갈 때 연출 : 펼친 다이어리의 왼쪽 쪽(앞표지 안쪽)이 가운데 묶음을 축으로 넘어와 덮이면서 겉표지가 돼요
           - 넘어오는 장 뒷면 = 지금 왼쪽 쪽 그대로 (#innerPage 복사) · 앞면 = 겉표지 (다이어리 색 · 책등 · 앞표지에 붙인 것)
           - 📱 한 쪽씩 보는 화면은 먼저 오른쪽 쪽으로 옮긴 뒤 접어요 · 💻 접히는 동안 다이어리가 같이 화면 가운데로 */
        let dkFolding = false;
        function dkFold(done) {
            const book = document.getElementById('diaryBook'), ip = document.getElementById('innerPage'), wr = document.getElementById('diaryWrapper');
            if (dkFolding || !book || !ip) { done(); return; }
            dkFolding = true; selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel();
            saveData(false);
            const wait = dyMode() === 'swipe' && dyView === 'l' ? 400 : 0;
            if (wait) dyViewSet('r', true);
            setTimeout(() => {
                const flap = document.createElement('div'); flap.className = 'dk-fold';
                const back = document.createElement('div'); back.className = 'dk-fold-b';
                const page = ip.cloneNode(true); page.removeAttribute('id'); page.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
                page.classList.remove('dk-cover', 'dy-at-r'); Object.assign(page.style, { left: '0', transform: 'none', pointerEvents: 'none' });
                back.appendChild(page);
                const front = document.createElement('div'); front.className = 'dk-fold-f';
                const cv = document.getElementById('coverPage'), deco = document.getElementById('cvDeco');
                front.style.setProperty('--dy-c', cv ? cv.style.getPropertyValue('--dy-c') : '');
                (cv ? [...cv.querySelectorAll(':scope > .ck-in, :scope > .ck-vn')] : []).concat(deco || []).forEach(n => front.appendChild(n.cloneNode(true)).removeAttribute('id'));   // 🧥 안쪽 스티커 · 비닐 · 겉 스티커
                flap.append(back, front); book.appendChild(flap);
                ip.classList.add('dk-folding', 'ph-wait');
                void flap.offsetWidth; flap.classList.add('go');
                if (wr && wr.style.marginLeft) { wr.style.transition = 'margin-left .75s cubic-bezier(.45, .05, .3, 1)'; wr.style.marginLeft = ''; }   // 💻 접히면서 동시에 가운데로
                setTimeout(() => {
                    if (wr) wr.style.transition = '';
                    done();
                    flap.remove(); ip.classList.remove('dk-folding', 'ph-wait');
                    ip.classList.add('ph-in'); setTimeout(() => ip.classList.remove('ph-in'), 600);
                    dkFolding = false;
                }, 760);
            }, wait);
        }
        /* 📕 표꾸 화면에서 다음 장으로 : 닫힌 겉표지로 바꿔 놓고 1장을 펼쳐요 (js/page.js beginCurl · 💻 열리면서 다이어리가 가운데로) */
        function dkUnfold() {
            if (!dkCv() || dkFolding) return false;
            const to = dyOpenDate() || dyStep(currentDate, 1); if (!to) return false;   // 겉표지를 여는 것과 같게 = 마지막으로 꾸민 장
            saveData(false);
            curSet(to); selectedElement = null;
            isCoverOpen = false;
            document.getElementById('innerPage').style.display = 'none';
            const cp = document.getElementById('coverPage'); cp.style.display = ''; cp.classList.add('cv-plain');   // 넘어가는 겉표지엔 공지 카드 · 밀어서 열기가 없어요
            dkCvSync(); dkCoverPaint();
            return true;
        }
        function dkRefold() {                                                  // 덜 넘기고 놓았을 때 : 다시 표꾸 화면
            curSet(dkAt(0));
            isCoverOpen = true;
            const cp = document.getElementById('coverPage'); cp.style.display = 'none'; cp.classList.remove('cv-plain');
            document.getElementById('innerPage').style.display = 'flex';
            loadData();
        }
        /* ◀ 밀어서 열기 (도련 12-30 '처음에 표지 열리는 방법을 1번 알려주는 용도') : 표지를 손으로 밀어 속지를 보면 = 이 계정에서 영영 안 보여요 (설정 'diary_cover_tip' · 기록 파일 · 앱이 저절로 펼친 건 안 쳐요) */
        const CV_TIP = 'diary_cover_tip', CV_TIP_L = 'malang_cover_tip';
        function cvTipSync() { const h = document.getElementById('cvTip'); if (h) h.hidden = !(drive.ready || drive.guest) || !!prefGet(CV_TIP, CV_TIP_L); }
        function cvTaught() { if (!prefGet(CV_TIP, CV_TIP_L)) prefSet(CV_TIP, CV_TIP_L, 1); cvTipSync(); }
        window.cvTaught = cvTaught;
        function dkCoverPaint() { dkCoverPaint0(); if (window.ckVnPaint) { ckVnPaint(); setTimeout(ckSync, 0); } }   // 🧥 투명커버 (js/dycase.js)
        function dkCoverPaint0() {
            cvTipSync();
            const cv = document.getElementById('coverPage'), t = dkType(), can = !!t; if (!cv) return;
            cv.classList.toggle('cv-book', !!t);
            cv.classList.toggle('cv-can', can);                                // 📕 꾸밀 수 있는 표지 (스티커가 밖으로 · css)
            let box = document.getElementById('cvDeco');
            if (!can) { if (box) box.remove(); return; }
            cv.style.setProperty('--dy-c', t.c);
            const key = getDateKey(dkAt(0));
            if (!drive.guest && drive.ready && !drive.loadedDays.has(key)) { if (box) box.innerHTML = ''; ensureKeyLoaded(key).then(ok => { if (ok && getDateKey(dkAt(0)) === key) dkCoverPaint(); }).catch(() => {}); return; }
            if (!box) { box = document.createElement('div'); box.id = 'cvDeco'; box.className = 'cv-deco'; box.setAttribute('aria-hidden', 'true'); cv.appendChild(box); }
            const ps = getPageSize(), c = canvasOfPage(ps.w, ps.h);
            Object.assign(box.style, { width: c.w + 'px', height: c.h + 'px', left: (2 - c.w / 2) + 'px', top: '2px' });   // 앞표지 = 펼친 표지의 오른쪽 쪽
            box.innerHTML = '';
            readDayData(dkAt(0)).forEach(d => box.appendChild(createElementFromData(d, false)));
        }

        window.dkCoverEdit = dkCoverEdit; window.dkUnfold = dkUnfold; window.dkRefold = dkRefold; window.dkCoverPaint = dkCoverPaint;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycover'] = true;
