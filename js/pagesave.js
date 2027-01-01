/* 말랑달콤 다이어리 - js/pagesave.js
   💾 펼침면 저장 · 불러오기 : 화면 ↔ 값
   쓰는 부품 : app · leafpad · pagedone · page · pagesize · dypage · drive */

        async function saveData(showAlert = false) {
            if (!isCoverOpen) return;
            if (window.shopTryOn && shopTryOn()) return;                         // 🏪 상품점 시연 중 = 일기도 저장 안 해요 (js/util.js)
            if (window.pgDoneNow && pgDoneNow()) return;                           // ✅ 완료한 페이지는 다시 저장하지 않아요 (고칠 수 없어요 · js/pagedone.js)
            const canvas = document.getElementById('canvasArea');
            const r1 = v => Math.round((parseFloat(v) || 0) * 10) / 10;
            const elementsData = [], cvNow = pgCanvas();

            canvas.querySelectorAll('.element-box:not(.el-dying):not(.el-peel-back)').forEach(el => {   // 🗑️ 삭제 연출 중인 것은 빼요
                const textarea = el.querySelector('textarea');
                const img = el.querySelector('img');
                const span = el.querySelector('span');
                let dollData = null;                                            // 👧 붙인 인형 (js/doll-room.js)
                if (el.dataset.doll) { try { dollData = JSON.parse(el.dataset.doll); } catch (e) { dollData = null; } }
                const item = {
                    t: dollData ? 'd' : (textarea ? 't' : (img ? 'i' : 's')),
                    c: dollData ? dollData : (textarea ? textarea.value : (img ? slimEnc(img.dataset.src || img.getAttribute('src')) : span.innerText)),
                };
                const rot = r1(el.dataset.rotation);
                if (rot) item.r = rot;
                const w = parseFloat(el.style.width), h = parseFloat(el.style.height);
                if (w) item.w = Math.round(w);
                if (h) item.h = Math.round(h);
                item.z = parseInt(el.style.zIndex) || 1;
                item.bw = el.offsetWidth; item.bh = el.offsetHeight;
                Object.assign(item, pgToMm({ posX: el.dataset.posX, posY: el.dataset.posY, scale: el.dataset.scale, boxW: item.bw, boxH: item.bh }, cvNow, el.dataset.bs));   // 📏 쪽 · mm (js/page.js)
                if (img && el.dataset.float) item.fm = 1;
                if (img && el.dataset.cm) { try { item.cm = JSON.parse(el.dataset.cm); } catch (e) {} }   // 🪄 움직이는 캐릭터 : 칠한 곳 · 움직임 설정 (js/char-move.js)
                if (el.dataset.ph) item.ph = el.dataset.ph;                    // 🕳️ 펀칭기로 같이 뚫린 구멍 (js/punch.js bdPierce)
                if (img && el.dataset.bgp) item.bgp = 1;                        // 📄 배경 모조지 : 옮겨도 맨 뒤 그대로 (js/papermaker.js · 10-23)
                if (img && el.dataset.ts) item.ts = 1;
                if (img && /:/.test(el.dataset.own || '')) item.ow = el.dataset.own;   // 🎒 어느 종이의 몇째 칸인지 (완료할 때 다른 기기에서 이미 쓴 칸이면 빼요 · js/ownuse.js ownCommit · 도련 11-22)                          // 🔤 글씨스티커 : 📷 사진 꾸미기 창이 안 떠요 (js/textpanel.js getSelectedPhoto)                       // 📄 모조지스티커 : 옮길 때 떼지 않고 살짝 떠서 (아래 makeTransformable)
                if (img && el.dataset.frame) {                                  // 📷 사진 틀 (js/frame.js)
                    item.fr = el.dataset.frame;
                    if (el.dataset.caption) item.cp = el.dataset.caption;
                }
                if (textarea) {
                    if (el.dataset.tk) { item.tk = el.dataset.tk; item.tb = slimEnc(el.dataset.tkSrc); }   // 🧻 떡메 메모 : 종류 + 그림 그대로 (js/leafpad.js)
                    const fid = fontIdOf(textarea.dataset.font);
                    if (fid !== 'sys') item.f = fid;
                    if ((textarea.dataset.color || DEFAULT_TEXT_COLOR) !== DEFAULT_TEXT_COLOR) item.k = textarea.dataset.color;
                    const fs = parseInt(textarea.dataset.size) || DEFAULT_TEXT_SIZE;
                    if (fs !== DEFAULT_TEXT_SIZE) item.fs = fs;
                    if (textarea.dataset.hl) item.hl = textarea.dataset.hl;      // ✏️ 📒 형광펜으로 칠한 메모 (js/draw.js mhl)
                    if (textarea.dataset.pn) item.pn = 1;                        // ✏️ 📒 색연필 느낌 글씨
                }
                elementsData.push(item);
            });

            const dayKey = getDateKey(currentDate);
            if (!drive.guest && !drive.loadedDays.has(dayKey)) {     // 아직 읽지 못한 날짜는 저장 금지 (빈 화면으로 덮어쓰기 방지)
                if (showAlert) showMsg('⏳ 이 날짜를 아직 드라이브에서 불러오는 중이에요.<br>잠시 후 다시 저장해 주세요.');
                return;
            }
            const day = { v: 4, i: elementsData };                              // 📏 v4 = 쪽 기준 mm (js/pagesize.js pgToMm)
            { const sj = window.lfPackNow ? lfPackNow() : {}; if (sj.l || sj.r) day.sj = sj; }   // 📃 쪽마다 붙인 속지 (js/leafpad.js · 내지는 그 다이어리 내지 상품이라 적지 않아요)
            const has = !!(elementsData.length || day.sj), txt = has ? JSON.stringify(day) : null;
            if (window.pgSave && pgSave(dayKey, txt)) return;                    // ✅ 완료 전 = 드라이브에 올리지 않고 이 기기에만 (✅ 완료할 때 한 번 · js/pagedone.js · 도련 11-14)
            if (has) store.setItem(dayKey, txt);
            else store.removeItem(dayKey);   // 빈 페이지는 파일에 남기지 않음
            if (window.dkMark) dkMark(dayKey, has);                             // 📕 유한 다이어리 : 장을 처음 꾸민 날 (js/dypage.js)
            if (typeof searchTouch === 'function') searchTouch(dayKey);          // 🔍 검색 목록 고치기 (js/search.js)

            if (!showAlert) return;          // 자동 저장: 변경이 있으면 잠시 뒤 드라이브에 자동 업로드
            if (drive.guest || !drive.ready) {
                showMsg('⚠ 구글 드라이브에 연결되어 있지 않아 웹에 저장되지 않았어요.<br>왼쪽 아래 ☁ 표시를 눌러 로그인해 주세요.<br><span style="font-size:12px;color:#777;">사진으로 남기려면 💾 저장 → 🖼 내 기기에 사진(PNG)으로 저장을 눌러 주세요.</span>');
                return;
            }
            saveBusy(drive.local ? '📁 저장 중…' : '☁ 저장 중…');
            let ok = false;
            try { ok = await flushUpload({ force: true }); } finally { await saveBusy(false); }   // 파일이 없으면 생성, 있으면 덮어쓰기
            if (drive.local) { showMsg(ok ? '🏠 ' + dvWhere() + '에 저장했어요!<br><span style="font-size:12px;color:#777;">' + dkPath(currentDate) + '</span>' : '⚠ 이 브라우저에 저장하지 못했어요.<br>잠시 후 자동으로 다시 시도합니다.'); return; }   // 🏠 (js/devsave.js)
            showMsg(ok
                ? '☁ 구글 드라이브에 저장했어요!<br><span style="font-size:12px;color:#777;">' + dkPath(currentDate) + '</span>'
                : '⚠ 구글 드라이브 저장에 실패했어요.<br>잠시 후 자동으로 다시 시도합니다.');
        }
        function createElementFromData(data, interactive) {
            const el = document.createElement('div');
            el.className = 'element-box';
            if (data.width) el.style.width = data.width;
            if (data.height) el.style.height = data.height;

            if (data.type === 'text') {
                const ta = document.createElement('textarea');
                ta.value = data.content || '';
                if (!interactive) ta.readOnly = true;
                styleTextarea(ta, data.fontFamily || SYSTEM_FONT, data.color, data.fontSize);   // 글씨체가 정해지지 않은 메모 = 기기 기본 폰트
                el.appendChild(ta);
                if (data.tk && data.tb && window.tkNoteDress) tkNoteDress(el, data.tk, data.tb);
                if (window.mhlLook) mhlLook(ta, data.hl, data.pn);             // ✏️ 📒 형광펜 띠 · 색연필 글씨 (js/draw.js)
            } else if (data.type === 'doll') {
                buildPlacedDoll(el, data.content, interactive);                // 👧 붙인 인형 (js/doll-room.js)
            } else if (data.type === 'image') {
                const img = document.createElement('img');
                bindImage(img, data.content);
                el.appendChild(img);
                if (data.float) el.dataset.float = 1;
                if (data.ts) el.dataset.ts = 1;
                if (data.ow) el.dataset.own = data.ow;
                if (data.bgp) el.dataset.bgp = 1;
                if (data.cm && window.cmvDress) cmvDress(el, img, data.cm);    // 🪄 움직이는 캐릭터 (js/char-move.js) : 그림 위에 움직이는 캔버스를 겹쳐요
                if (data.frame && /^[a-z0-9]{1,10}$/.test(data.frame)) {
                    el.classList.add('fr-' + data.frame); el.dataset.frame = data.frame;
                    if (data.caption) el.dataset.caption = String(data.caption).slice(0, 40);
                }
            } else {
                const span = document.createElement('span');
                span.style.cssText = 'font-size:45px; display:inline-block;';
                span.textContent = data.content;
                el.appendChild(span);
            }

            if (interactive) makeTransformable(el);
            { const ta = el.querySelector('textarea'); if (ta && interactive && elLocked(el)) ta.readOnly = true; }   // 🔒 고정된 글은 못 고쳐요

            if (data.side === 'l' || data.side === 'r') el.dataset.bs = data.side;   // 📌 저장된 쪽 (바인더 가운데 틈 근처 = 그 쪽 그대로 · js/bdring.js bdSides)
            if (data.ph && /^[\d.,|-]{1,800}$/.test(data.ph)) { el.dataset.ph = data.ph; if (window.bdPhPaint) bdPhPaint(el); }
            el.dataset.posX = data.posX || 0;
            el.dataset.posY = data.posY || 0;
            el.dataset.scale = data.scale || 1;
            el.dataset.rotation = data.rotation || 0;
            el.style.transform = `translate(${data.posX || 0}px, ${data.posY || 0}px) scale(${data.scale || 1}) rotate(${data.rotation || 0}deg)`;

            const z = parseInt(data.zIndex) || 1;
            el.style.zIndex = z;
            if (interactive) { zIndexCounter = Math.max(zIndexCounter, z + 1); if (z > Z_MAX) setTimeout(zRoom, 0); }
            return el;
        }
        function setCanvasLoading(on) {
            const c = document.getElementById('canvasArea');
            c.style.pointerEvents = on ? 'none' : '';
            if (on) c.innerHTML = '<div class="cv-loading">☁ 불러오는 중…</div>';
        }
        function loadData() {
            if (window.dkSync) dkSync();                                        // 📕 고른 다이어리와 펼친 장이 맞게 (js/dypage.js)
            liveSize = getPageSize();
            clearCanvas();
            if (typeof setPageLeaf === 'function') setPageLeaf(lfPageNj(currentDate), null);
            const canvas = document.getElementById('canvasArea');
            const key = getDateKey(currentDate);
            /* 아직 드라이브에서 읽지 못한 날짜라면 읽어 온 뒤에 표시 (빈 화면으로 덮어쓰는 사고 방지) */
            if (!drive.guest && !drive.loadedDays.has(key)) {
                setCanvasLoading(true);
                ensureDayLoaded(currentDate).then(ok => {
                    if (getDateKey(currentDate) !== key) return;    // 그 사이 다른 날짜로 넘어감
                    if (ok) { loadData(); return; }
                    setCanvasLoading(false);
                    showMsg('⚠ 이 날짜의 일기를 불러오지 못했어요.<br><span style="font-size:12px;color:#777;">데이터 보호를 위해 이 날짜는 저장되지 않아요.<br>왼쪽 아래 ☁ 표시를 확인하거나 다른 날짜로 넘겼다가 다시 돌아와 주세요.</span>');
                });
                return;
            }
            setCanvasLoading(false);
            if (window.pgBeforeLoad) pgBeforeLoad(key);                         // ✅ 이 기기에 꾸미던 것이 있으면 그 모습으로 (js/pagedone.js)
            readDayData(currentDate).forEach(data => {
                canvas.appendChild(createElementFromData(data, true));
            });
            let raw = null; try { raw = JSON.parse(store.getItem(key)); } catch (e) {}
            if (typeof setPageLeaf === 'function') setPageLeaf(lfPageNj(currentDate), lfUnpack(raw && raw.sj));   // 📄 내지 + 📃 그날 쪽마다 속지 (js/leafpad.js)
            if (typeof ddRefresh === 'function') ddRefresh();               // ⏳ 이 페이지 날짜 기준 D-day (js/dday.js)
            if (window.pgAfterLoad) pgAfterLoad(key);                           // ✅ 완료 버튼 · 완료한 페이지 고정 (js/pagedone.js)
            if (window.bdAfterLoad) bdAfterLoad();                          // 🗂 바인더 : 불러온 꾸밈도 바로 그 쪽 자리로 (js/bdfree.js)
        }
        /* ✍ 쓰거나 옮기고 손을 떼면 1.5초 뒤 화면 → 메모리 (그 10초 뒤 드라이브에 · 쉬지 않고 바꿔도 1분 안에 한 번 · js/drive.js)
           → 앱이 갑자기 꺼져도 잃는 게 적고, 다른 기기에도 금방 보여요
           - 바뀐 게 없으면 메모리 값이 같아서 드라이브에 올리지 않아요 · 아직 못 읽은 날짜는 saveData 가 저장하지 않아요 */
        let pageQuickTimer = 0;
        function pageQuickSave() {
            if (typeof isCoverOpen === 'undefined' || !isCoverOpen || !spKeep()) return;   // 🏠 🏪 연습장(저장 안 하는 공간)에서 손을 떼도 다이어리는 저장하지 않아요 (js/space.js)
            clearTimeout(pageQuickTimer);
            pageQuickTimer = setTimeout(() => { try { if (isCoverOpen && !turn) saveData(false); } catch (e) { console.warn(e); } }, 1500);
        }
        ['input', 'change', 'pointerup', 'keyup'].forEach(t => document.addEventListener(t, pageQuickSave, true));
        function clearCanvas() { document.getElementById('canvasArea').innerHTML = ''; }
        /* 💾 저장 중 (도련 10-19 · 페이지 팝업메뉴 저장 · 11-30 = ⏳ 가운데 게이지 하나 js/util.js gaugeWait) : saveBusy(글) = 열기 · 글 바꾸기 · saveBusy(false) = 닫기 */
        let saveG = null;
        function saveBusy(t) {
            if (t) { if (saveG) saveG.set(null, t); else saveG = gaugeWait(t, '창을 닫지 말고 잠깐 기다려 주세요'); return Promise.resolve(); }
            if (saveG) { saveG.close(); saveG = null; }
            return Promise.resolve();
        }
        window.saveBusy = saveBusy;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pagesave'] = true;
