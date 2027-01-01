/* 말랑달콤 다이어리 - js/deskfly.js
   🪂 다이어리 · 스티커첩이 책상에서 떠오르고 내려앉기
   쓰는 부품 : deskvol · app · dycase · dycover · page · dyacc · pagesave */

        /* 📔 봉투에서 꺼내 놓은 권은 겹친 소품보다 앞에 (도련 10-31 : 소품 뒤에 숨었어요) · ⬆ 앞으로(dkvLayer)와 같은 방법 = 겹친 것만 세어 맨 앞 */
        function dkvFront(id) {
            const put = lz => { const M = dkyMap(); M[id] = Object.assign({}, dkyPosOf(id)); if (lz) M[id].lz = lz; else delete M[id].lz; if (typeof prefSet === 'function') dkyPut(M); dkLayers(); };
            put(99);
            const el = document.querySelector(`#deskStage .dk-vol[data-b="${id}"]`);
            put((DK.lzDone && el && DK.lzDone.get(el)) || 0);
        }
        const dkyApply = () => dkLayers();                                       // 📔 권 자리가 바뀌면 레이어만 (권 그림 = dkVolsPaint)
        /* 🪂 떠오르기 · 내려앉기 공통 (📔 다이어리 · 📒 🤍 스티커첩 같이 · 도련 11-22 '다이어리와 같게') = 책상 위 그 권 그림(vo)에서 · 그 그림으로
             w = 떠오르는 것 (통째로 움직여요) · vis = 그 안에서 책상 권과 맞출 책 그림 · p = 책상 위 놓인 모양 (side · front · lay) */
        function dkBookFlyTf(w, vo, vis, p) {
            const f = vo && vo.querySelector('.dv-cv'); if (!f || !vis) return 'none';
            const rw = w.getBoundingClientRect(), rv = vis.getBoundingClientRect();
            const ox = rv.left + rv.width / 2 - rw.left, oy = rv.bottom - rw.top;
            w.style.transformOrigin = `${ox}px ${oy}px`;
            const s = DK.s || 1;
            if (p !== 'lay') {                                                    // 📚 📔 세운 권 : 그 표지 높이에 맞게 · 📚 꽂기는 옆으로 돌아 책등만
                const T = f.getBoundingClientRect(), k = T.height / rv.height;
                return `translate(${T.left + T.width / 2 - rw.left - ox}px, ${T.bottom - rw.top - oy}px) scale(${k})` + (p === 'side' ? ' perspective(1400px) rotateY(-84deg)' : '');
            }
            const R = vo.getBoundingClientRect(), k = vo.offsetWidth / rv.width, bx = R.left + R.width / 2, lk = dkvLk(), by = R.bottom - 13 * lk * s;   // 🛏 눕힌 표지 = 같은 각도 (css .dk-vol.p-lay .dv-cv · --lk)
            return `translate(${bx - rw.left - ox}px, ${by - rw.top - oy}px) scale(${s}) perspective(${900 * lk}px) rotateX(${DK_TILT}deg) scale(${k})`;
        }
        function dkBookFly(w, vo, vis, p, down) {                                     // → 애니메이션 (떠오르기 640 · 내려앉기 = 그대로 거꾸로 · 도련 11-13) · p 없으면 = 그 권 그림 모양 그대로
            const tf = dkBookFlyTf(w, vo, vis, p || (vo && vo.classList.contains('p-lay') ? 'lay' : vo && vo.classList.contains('p-side') ? 'side' : 'front'));
            return w.animate(down ? [{ transform: 'none' }, { transform: tf }] : [{ transform: tf }, { transform: 'none' }], down
                ? { duration: 640, easing: 'cubic-bezier(.8, 0, .8, .2)', fill: 'forwards' } : { duration: 640, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
        window.dkBookFly = dkBookFly;
        const dkDiaryFly = (w, down) => dkBookFly(w, document.querySelector('#deskStage .dk-vol.cur'), dkVisEl(document.getElementById('diaryBook'), document.getElementById('innerPage'), document.getElementById('coverPage')), dkyGet().p, down);
        function deskOpenDiary(room) {                                            // room = 'room' : 로그인하면 떠 있는 것 (방이 보여요) · 없으면 = 📔 다이어리모드 (책상판 바탕)
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkup', { win: [innerWidth, innerHeight], book: window.dkyCur ? dkyCur() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-' }); }   // 🧾 다이어리 떠오르기 (누가 불렀는지 · 1327 크기 바뀜 찾기)
            if (deskAnim || !w || H.classList.contains('desk-show')) { if (!deskAnim) dkSeatDone(); return; }
            deskAnim = true; deskSelect(null); DK.wood = false;
            if (window.dsUnderPaint) dsUnderPaint();                              // 📖 다이어리 바탕 = 🪵 책상판 무늬 / 🌈 배경지 (도련 11-12 · js/deskskin.js)
            H.classList.add('desk-show');                                         // 📖 접힌 채 떠 있는 동안은 책상이 보여요 · 표지를 펼치면 바탕 (dkBgSync) · 로그인 뒤 처음은 늘 접힌 채 (isCoverOpen = false) · 그 뒤로는 내려놓은 모양 그대로
            if (typeof refreshLayout === 'function') refreshLayout();             // 📐 떠오르기 전에 크기 · 펼침면을 지금 화면(하단 메뉴 포함)에 맞춰요 (숨어 있는 동안 맞춘 크기로 크게 떴다가 줄던 것 · 도련 10-28)
            H.classList.add('dk-landing'); requestAnimationFrame(() => requestAnimationFrame(() => { H.classList.remove('dk-landing'); if (!deskAnim) dkBgSync(); }));   // 느린 기기 = 다 떠오른 뒤에 여기 와도 바탕이 깔리게 (도련 01-01)   // 화면 도구(안내 쪽지 · 핀셋)는 떠오르며 스르르
            if (room !== 'room' && window.ckHandIn) ckHandIn();                   // 🧥 꺼내 둔 커버도 같이 떠올라요 (js/dycase.js)
            const a = dkDiaryFly(w, false);                                       // 책상 위 그 권 그림(.dk-vol.cur)에서 떠올라요 (그 그림은 desk-show 동안 숨어요)
            if (room !== 'room') dkWoodIn();
            a.onfinish = a.oncancel = () => { w.style.transformOrigin = '';
                deskAnim = false; DK.wood = room !== 'room'; H.classList.remove('dk-bgrev'); H.style.removeProperty('--dk-open'); dkBgSync(); dkSeatDone();
                if (window.dkCvIn) dkCvIn();                                      // 📕 표지가 보이는 채로 가만히 (도련 12-30 · 저절로 펼치기 영구 삭제) · 꾸밀 수 있는 표지면 바로 꾸며요 (js/dycover.js)
            };
        }
        /* 📔 떠오르는 동안 책상이 스르르 걷히고 책상판 바탕이 깔려요 (css html.dk-bgrev · 표지를 넘길 때와 같은 길) */
        function dkWoodIn() {
            const H = document.documentElement; if (calmMotion()) return;
            const t0 = performance.now(); H.style.setProperty('--dk-open', '0'); H.classList.add('dk-bgrev');
            const f = t => { if (!deskAnim || !H.classList.contains('dk-bgrev')) return; H.style.setProperty('--dk-open', Math.max(0, Math.min(1, (t - t0) / 600)).toFixed(3)); requestAnimationFrame(f); };
            requestAnimationFrame(f);
        }
        function deskCloseDiary() {
            const H = document.documentElement, w = document.getElementById('diaryWrapper');
            if (window.diag) diag('dkdown', { win: [innerWidth, innerHeight] });   // 🧾 다이어리 내려앉기 (누가 불렀는지 · 1327)
            if (deskAnim || !w || !H.classList.contains('desk-show')) return;
            if (window.dkwFloatAll) dkwFloatAll();                                // ✋ 페이지 위 문구 · 손에 든 필기구 = 그 자리에서 공중에 떠요 (다이어리 따로 · 상품 따로 · 도련 11-11)
            if (window.penRest) penRest();                                        // ✏️ 든 필기구는 페이지에 놓고 쓴 것은 붙여요 (도련 11-03 · 손에 든 채 접히지 않게)
            if (typeof turn !== 'undefined' && turn) return;                      // 넘기는 중에는 그대로
            if (window.dkCvOut) dkCvOut();                                        // 📕 표지를 꾸미던 중 = 덮인 겉표지로 (그대로 내려앉아요)
            DK.wood = false;
            if (dkOpenNow()) {                                                    // 📕 펼친 채로는 책상에 안 놓아요 (도련 10-30) : 저장 → 📖 표지가 펼쳐지던 것을 그대로 거꾸로 덮여요 (도련 11-13) → 떠오르던 것을 거꾸로 내려앉아요
                deskAnim = true;
                const done = () => { deskAnim = false; requestAnimationFrame(() => requestAnimationFrame(deskCloseDiary)); };
                if (typeof closeCoverAnimated === 'function') closeCoverAnimated(dkFoldShut, done);
                else { try { if (typeof saveData === 'function') saveData(false); } catch (e) {} dkFoldShut(); done(); }
                return;
            }
            deskAnim = true;
            H.classList.add('dk-landing');                                        // 화면 도구는 내려앉는 동안 스르르 사라져요 (책상 위 다이어리엔 없어요)
            H.classList.remove('dk-bgon');                                        // 📖 책상이 먼저 돌아오고 그 위로 내려앉아요
            if (window.ckHandOut) ckHandOut();                                    // 🧥 옆에 둔 커버도 책상으로
            if (window.accOut) accOut();                                          // 🎗️ 옆에 둔 밴드도 책상으로 (js/dyacc.js)
            const a = dkDiaryFly(w, true);                                        // 🪂 떠오르기를 그대로 거꾸로 (도련 11-13)
            a.onfinish = () => { H.classList.remove('desk-show', 'dk-landing', 'dk-bgon'); a.cancel(); w.style.transformOrigin = ''; deskAnim = false; if (window.rdNow) rdNow(); };
        }
        /* 📖 책상 대신 바탕 (도련 11-12) : 다이어리가 떠 있고(desk-show) 표지를 펼쳤을 때만 (html.dk-bgon · css/style.css) · 로그인 뒤 접힌 채 떠 있으면 책상이 보여요
           도련 12-30 : 책상의 다이어리를 톡 = 떠오르며 바로 바탕 (DK.wood) · 표지는 덮인 채
           부르는 곳 = js/pagesize.js refreshLayout (표지 펼치기 · 덮기 · 그 밖 모두) · 떠오르기 끝 */
        function dkBgSync() { const H = document.documentElement; H.classList.toggle('dk-bgon', UI.desk() && H.classList.contains('desk-show') && !H.classList.contains('dk-landing') && (DK.wood = !!DK.wood || (isCoverOpen && !(window.dkCvUp && dkCvUp())))); if (window.ckSync) ckSync(); if (window.accSync) accSync(); }
        window.dkBgSync = dkBgSync;
        function dkFoldShut() {                                                   // 겉표지로 덮어요 (다시 펴면 밀어서 열기부터)
            if (!dkOpenNow()) return;
            isCoverOpen = false; selectedElement = null;
            const ip = document.getElementById('innerPage'), cp = document.getElementById('coverPage');
            if (ip) ip.style.display = 'none'; if (cp) cp.style.display = '';
            if (typeof refreshLayout === 'function') refreshLayout();
            if (typeof updateTextPanel === 'function') updateTextPanel();
        }

        /* 📔 로그인하면 늘 다이어리 겉표지가 떠요 (도련 10-31) : 처음 온 다꾸러 = 기본 다이어리 · 쓰던 다꾸러 = 마지막으로 고른 다이어리 (도련 12-30 · 예전 = 마지막으로 다꾸한 것)
           js/login.js postLoginTasks 끝에서 (구글 · 이 브라우저 모두) */
        function deskLoginShow() {
            if (UI.menu() || !document.getElementById('deskStage')) return;
            setTimeout(() => {                                                    // 로그인 문이 걷힌 뒤 (권 목록도 다 읽은 뒤)
                const gf = window.dkGiftFloat;                                    // 🎁
                if (window.diag) { const t = window.dyLook ? dyLook() : null; diag('dkfloat', { gf: gf === undefined ? '-' : gf, book: window.dkyCur ? dkyCur() : '', look: t ? `${t.id} ${t.g || ''} ${t.n || ''} ${t.mm || ''}` : '-', key: prefGet('diary_type', 'malang_diary_type') || '' }); }   // 🧾 로그인 뒤 띄우기 (도련 11-19) 처음 온 날 = 상품공방 '처음받기' 다이어리가 떠요 (도련 12-30 · '' = 처음 받는 다이어리가 없어요 · 'pg' = 페이지 다이어리가 받고 나서 떠요)
                if (gf !== undefined) { if (gf !== 'pg') window.dkGiftFloat = undefined; dkDeskBooks(); if (gf && gf !== 'pg') requestAnimationFrame(() => deskOpenDiary('room')); return; }
                if (!dkyCur()) return;                                      // 📔 가진 다이어리가 없으면 띄우지 않아요 (도련 2027-01-01)
                requestAnimationFrame(() => deskOpenDiary('room'));                     // 이미 떠 있으면 그대로 (권만 바뀌어요)
            }, 350);
        }
        window.deskLoginShow = deskLoginShow;
        /* 🪑 오른쪽 위 🛠 책상 꾸미기 · 🚪 이동 (도련 10-31) : 다이어리가 떠 있으면 먼저 저장 → 접히며 제자리 → 저장이 잘 됐을 때만 그 버튼 일 */
        let deskTopBusy = false;
        async function deskTopGo(run) {
            const H = document.documentElement;
            if (H.classList.contains('ab-up') && window.abUpAll) { abUpAll(() => deskTopGo(run)); return; }   // 📒 🤍 띄운 스티커첩 = 모두 먼저 내려놓고 (다이어리도 이어서)
            if (!H.classList.contains('desk-show')) { run(); return; }
            if (deskTopBusy || deskAnim) return;
            deskTopBusy = true;
            try {
                if (typeof isCoverOpen !== 'undefined' && isCoverOpen && typeof saveData === 'function') await deskSaveSure();
                deskCloseDiary();
                const t0 = Date.now();
                while ((H.classList.contains('desk-show') || deskAnim) && Date.now() - t0 < 6000) await waitMs(80);
                if (!H.classList.contains('desk-show')) run();
            } finally { deskTopBusy = false; }
        }
        /* 💾 저장은 실패하면 안 돼요 (도련 10-31) : 될 때까지 다시 · 늦어지면 왜 늦는지 알려 줘요 (화면 위 '저장 중' 표시 = js/pagesave.js saveBusy) */
        async function deskSaveSure() {
            const why = () => {                                                   // 지금 저장할 수 없는 이유 (saveData 는 이때 조용히 건너뛰어요)
                if (typeof drive === 'undefined' || drive.guest) return '';
                const k = typeof getDateKey === 'function' ? getDateKey(currentDate) : '';
                if (!drive.ready) return '드라이브에 다시 연결하는 중이에요';
                if (k && !drive.loadedDays.has(k)) { if (typeof ensureKeyLoaded === 'function') ensureKeyLoaded(k).catch(() => {}); return '이 날짜를 드라이브에서 아직 불러오는 중이에요'; }
                return '';
            };
            for (let n = 0; ; n++) {
                let r = why();
                if (!r) { try { await saveData(false); if (n && window.saveBusy) await saveBusy(false); return; } catch (e) { console.warn('저장', e); r = '저장하다 문제가 생겼어요'; } }
                if (window.saveBusy) saveBusy(`💾 저장이 늦어지고 있어요 · ${r} · 다시 저장하는 중 (${n + 1}번째)`);
                await waitMs(Math.min(1000 * (n + 1), 5000));   // 1초 · 2초 … 5초마다
            }
        }
        window.deskTopGo = deskTopGo;

        window.deskOpenDiary = deskOpenDiary; window.deskCloseDiary = deskCloseDiary;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskfly'] = true;
