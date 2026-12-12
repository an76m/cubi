/* 말랑달콤 다이어리 - js/doll-room.js
   👧 인형방 : 맨몸 인형에서 시작해 단계별로 인형 만들기 (쉬움 · 어려움)
   - ① 피부 → ② 눈·코·입 → ③ 헤어 → ④ 화장 → ⑤ 옷 → ⑥ 옷 꾸미기 → ⑦ 소품 → ⑧ 완성 (맨몸 인형에서 시작)
   - 쉬움 : 고르기 + 인형 위에서 직접 만지기 / 어려움 : 펜(점 찍어 잇기 → 닫으면 색 채우기)·붓·고르기 도구로 조각을 하나씩 직접 그리기
       💇 미용실(③) : 가위로 자르기 · 끌어서 기르기 · 빗질 · 염색 붓 · 끝 물들이기
       ✂️ 재단(⑤) : 인형 위 동그라미 손잡이를 끌어 기장 · 퍼짐 · 소매 길이 바꾸기
       🖌️ 옷 꾸미기(⑥) : 붓 · 도장(옷 안에만 칠해져요) · 단추 · 와펜 · 레이스 붙이기
   - 내 인형들 : 인형마다 파일 1개 → 구글 드라이브 '말랑달콤 / 인형돌 / 인형이름.json' (js/doll-store.js, 개수 제한 없음)
   - 만드는 중인 인형은 이 기기에 자동 임시 저장 (창을 닫아도 이어서 만들기)
   - 📷 사진으로 저장(자랑 카드 PNG) · 💾 인형 파일로 저장(이름.json) · 📂 인형 불러오기 · 📔 일기에 붙이기
   - 일기에 붙인 인형은 페이지 요소 {"t":"d","c":{인형 데이터}} 로 저장되고, 두 번 누르면 표정·옷을 바로 고칠 수 있어요
   ※ 파일 불러오는 순서: … → pattern-maker → doll-render → doll-store → doll-room → doll-move → service */

        const DOLL_DRAFT_KEY = 'malang_doll_draft';

        /* =====================================================================
           🧸 인형방 상태
           ===================================================================== */
        const DR = {
            doll: null, editId: null, step: 0, mode: {}, dirty: false, saving: false,
            tool: 'pen', part: null, drawing: null, pressed: null, hover: null, sel: -1, drag: null,
            color: '#ff9fb6', scolor: '#9a4a5e', scAuto: true, nf: false, ns: false, w: 2, op: 1, pat: 'none', patColor: '#ffffff', mirror: true,   // 🎨 벡터 스타일 (채우기 · 선 · 없음 · 두께 · 불투명도 · 도련 12-12)
            node: -1, vdrag: null,                                                           // ✒ 고른 노드 · 끄는 중 (dollcraft dragState)
            zoom: 1, history: [], future: [], lastAct: 0, attachEl: null, replay: null, clothTarget: 'top',
            salon: null, hcolor: '#f5a3c0', hw: 10,                                          // 💇 미용실 도구
            react: false,                                                                    // 💕 콕 누른 반응 중
            deco: 'brush', pcolor: '#ff6b8f', pw: 5, stamp: 'heart', ps: 1.2, patchKind: 'button', psel: -1,   // 🖌️ 옷 꾸미기 도구
            touch: null                                                                      // 손잡이 · 미용실 · 꾸미기 끌기 중
        };

        const DOLL_STEPS = [
            { id: 'base',   label: '① 기본몸' },                                       // 🧸 앱 기본몸 / 내 기본몸 고르기 · 그리기 (도련 12-13 · 처음엔 백지)
            { id: 'skin',   label: '② 체형·피부' },
            { id: 'face',   label: '③ 눈·코·입', hard: true, slot: 'face' },
            { id: 'makeup', label: '④ 화장',     hard: true, slot: 'face' },      // 화장 ↔ 헤어 자리 바꿈 (도련 12-12)
            { id: 'hair',   label: '⑤ 헤어',     hard: true, slot: 'hair' },
            { id: 'cloth',  label: '⑥ 옷',       hard: true, slot: 'cloth' },
            { id: 'deco',   label: '⑦ 옷 꾸미기' },
            { id: 'acc',    label: '⑧ 소품',     hard: true, slot: 'top' },
            { id: 'done',   label: '⑨ 완성' }
        ];
        const DOLL_LAST = DOLL_STEPS.length - 1;
        /* 어려움 버전 부품 : [이름, 그릴 위치(slot), 추천 도구, 추천 색(함수 또는 값)] */
        const DOLL_PARTS = {
            face:   [['흰자', 'face', 'pen', '#ffffff'], ['눈동자', 'face', 'pen', d => d.eyeColor], ['동공', 'face', 'pen', '#2a1a17'], ['반짝이', 'face', 'pen', '#ffffff'],
                     ['속눈썹', 'face', 'line', '#3a2622'], ['눈썹', 'face', 'line', d => dDark(d.hairColor, 0.25)], ['코', 'face', 'line', d => dDark(d.skin, 0.3)], ['입', 'face', 'pen', '#c2405a']],
            hair:   [['뒷머리', 'back', 'pen', d => d.hairColor], ['옆머리', 'hair', 'pen', d => d.hairColor], ['앞머리', 'hair', 'pen', d => d.hairColor],
                     ['잔머리', 'hair', 'line', d => dDark(d.hairColor, 0.2)], ['하이라이트', 'hair', 'line', '#ffffff']],
            makeup: [['볼터치', 'face', 'brush', d => d.blush], ['아이섀도', 'face', 'brush', d => d.shadow], ['립', 'face', 'pen', d => d.lip], ['점·주근깨', 'face', 'brush', d => dDark(d.skin, 0.4)]],
            cloth:  [['상의', 'cloth', 'pen', '#ffd1dc'], ['소매', 'cloth', 'pen', '#ffd1dc'], ['하의', 'cloth', 'pen', '#b9dcff'], ['카라', 'cloth', 'pen', '#ffffff'],
                     ['단추', 'cloth', 'pen', '#ffffff'], ['리본', 'cloth', 'pen', '#ff6b8f'], ['신발', 'cloth', 'pen', '#ff6b8f'], ['장식선', 'cloth', 'line', '#5a3d3d']],
            acc:    [['머리 리본', 'top', 'pen', '#ff6b8f'], ['머리핀', 'top', 'pen', '#ffd54f'], ['목걸이', 'top', 'line', '#ffd54f'], ['가방', 'top', 'pen', '#c9b6ff'], ['반짝이 효과', 'top', 'brush', '#ffffff']]
        };
        const DOLL_SWATCH = ['#ffffff', '#2a1a17', '#7a4b3a', '#ffd1dc', '#ff9fb6', '#ff6b8f', '#ffe08a', '#c9f0d6', '#b9dcff', '#c9b6ff', '#3b3b55', '#efe4de'];
        const SKIN_SW = ['#fdead9', '#fff0e6', '#ffe2d2', '#f6cfb5', '#e8b48f', '#c98d66', '#9c6646'];
        const HAIR_SW = ['#2e221f', '#7a4b3a', '#c48a55', '#f2d27a', '#f5a3c0', '#a7c7ff', '#b49cff', '#e8e4f0'];
        const EYE_SW = ['#8c564c', '#2e221f', '#4a8bd6', '#3fa37a', '#9b6bd6', '#e0557a'];
        const CLOTH_SW = ['#ffffff', '#ffd1dc', '#ff9fb6', '#ff6b8f', '#ffe08a', '#c9f0d6', '#b9dcff', '#c9b6ff', '#3b3b55', '#f2e3c9'];
        const MAKE_SW = ['#ff8fa3', '#ff5c7a', '#ffb07a', '#e86a9a', '#c9a7ff', '#8fd3ff'];

        /* =====================================================================
           🪟 화면 만들기 (처음 한 번)
           ===================================================================== */
        function ensureDollUI() {
            if (document.getElementById('dollRoom')) return;
            const wrap = document.createElement('div');
            wrap.innerHTML = `
            <div class="modal" id="dollPicker">
              <div class="modal-content doll-picker">
                <div class="modal-title">👧 내 인형돌 모음</div>
                <div class="doll-picker-top">
                  <button class="btn btn-primary" type="button" onclick="openDollRoom(null)">✏️ 새 인형돌 만들기</button>
                  <button class="btn" type="button" onclick="document.getElementById('dollFile').click()">📂 인형돌 불러오기</button>
                  <input type="file" id="dollFile" accept=".json,application/json" style="display:none" onchange="importDollFile(event)">
                </div>
                <p class="doll-where" id="dollWhere"></p>
                <div class="doll-draft" id="dollDraftNote" style="display:none"></div>
                <div class="doll-grid" id="dollGrid"></div>
                <button class="btn" type="button" style="width:100%;justify-content:center;margin-top:12px;" onclick="closeModal('dollPicker')">닫기</button>
                <button class="btn" type="button" onclick="dollBack('dollPicker', () => closeModal('dollPicker'))">← ${TXT.dollShop}</button>   <!-- ‹ 인형방 = 제목 줄 왼쪽 (settings.js mtDecorate · 도련 11-24) -->
              </div>
            </div>
            <div class="doll-room" id="dollRoom" style="display:none">
              <div class="dr-head">
                <b class="dr-title">👧 ${TXT.dollShop}</b>
                <span class="dr-stats" id="drStats"></span>
                <div class="dr-head-btns">
                  <button class="btn" type="button" onclick="dollSaveToList(true)">💾 저장</button>
                  <button class="x-only" type="button" onclick="closeDollRoom()" aria-label="닫기">✕</button>
                </div>
              </div>
              <div class="dr-steps" id="drSteps"></div>
              <div class="dr-main">
                <div class="dr-stage-col">
                  <div class="dr-stage" id="drStage">
                    <div class="dr-stage-inner" id="drStageInner">
                      <div id="drDoll"></div>
                      <svg id="drOverlay" viewBox="0 0 300 470" xmlns="http://www.w3.org/2000/svg"></svg>
                    </div>
                  </div>
                  <div class="dr-zoom">
                    <button class="btn" type="button" onclick="dollZoom(-1)" aria-label="작게">－</button>
                    <span id="drZoomVal">100%</span>
                    <button class="btn" type="button" onclick="dollZoom(1)" aria-label="크게">＋</button>
                    <button class="btn" type="button" onclick="DR.zoom = 1; DR.panX = DR.panY = 0; applyDollZoom()">맞춤</button>
                    <span class="dr-hint" id="drHint"></span>
                  </div>
                </div>
                <div class="dr-panel" id="drPanel"></div>
              </div>
            </div>
            <div class="modal" id="dollQuick">
              <div class="modal-content">
                <div class="modal-title">👧 인형돌 표정 바꾸기</div>
                <div id="dollQuickBody"></div>
                <div class="sub-modal-btns">
                  <button class="btn" type="button" onclick="dollQuickToRoom()">✏️ ${TXT.dollShop}에서 자세히</button>
                  <button class="btn" type="button" onclick="closeModal('dollQuick')">닫기</button>
                </div>
              </div>
            </div>`;
            document.body.appendChild(wrap);
            setupDollStage();
            setupEasyTouch();
            window.addEventListener('resize', () => { if (document.getElementById('dollRoom').style.display === 'flex') applyDollZoom(); });
        }

        /* =====================================================================
           👧 내 인형들 창
           ===================================================================== */
        function openDollPicker() {
            ensureDollUI();
            ['serviceModal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
            renderDollPicker();
            openModal('dollPicker');
        }

        function readDraft() { return lsGet(DOLL_DRAFT_KEY, null); }
        function clearDraft() { try { localStorage.removeItem(DOLL_DRAFT_KEY); } catch (e) {} }

        async function renderDollPicker(force) {
            const grid = document.getElementById('dollGrid');
            const dr = readDraft(), note = document.getElementById('dollDraftNote');
            if (dr && dr.doll && sanitizeDoll(dr.doll)) {
                note.style.display = 'flex';
                note.innerHTML = '';
                const t = document.createElement('span');
                t.textContent = '✏️ 만들다 만 인형돌이 있어요. 이어서 만들까요?';
                const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = '이어서 만들기';
                b.onclick = () => openDollRoom(dr.editId || null, sanitizeDoll(dr.doll), dr.step);
                const x = document.createElement('button'); x.className = 'btn'; x.type = 'button'; x.textContent = '지우기';   // 만들다 만 인형 지우기 (휴지통에 안 가요)
                x.onclick = () => { clearDraft(); renderDollPicker(); };
                note.append(t, b, x);
            } else note.style.display = 'none';
            const where = document.getElementById('dollWhere');
            if (where) where.textContent = dollUseDrive() ? `☁ 내 드라이브 / ${dollFolderText()} 폴더에 인형돌마다 파일 1개로 저장돼요` : '🙈 로그인하지 않아서 이 기기에만 저장돼요';
            if (!dollCache.list || force) grid.innerHTML = '<div class="doll-empty">☁ 인형돌을 불러오는 중…</div>';
            let list;
            try { list = await keepTrying(() => listDolls(force), { alive: () => ktShown(grid), onTry: n => { grid.innerHTML = `<div class="doll-empty">${KT_MSG(n)}</div>`; } }); }
            catch (e) {
                if (!ktShown(grid)) return;
                grid.innerHTML = '';
                const box = document.createElement('div'); box.className = 'doll-empty';
                box.innerHTML = '⚠ 인형돌을 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.<br>';
                const r = document.createElement('button'); r.className = 'btn'; r.type = 'button'; r.textContent = '🔄 다시 불러오기'; r.style.margin = '8px auto 0';
                r.onclick = () => renderDollPicker(true);
                box.appendChild(r); grid.appendChild(box);
                return;
            }
            grid.innerHTML = '';
            if (!list.length) { grid.innerHTML = '<div class="doll-empty">아직 만든 인형돌이 없어요.<br>✏️ 새 인형돌 만들기를 눌러 맨몸 인형돌부터 시작해 보세요!</div>'; return; }
            list.forEach((ent, i) => {
                const d = ent.doll;
                const card = document.createElement('div');
                card.className = 'doll-card';
                const img = document.createElement('img');
                img.alt = '인형돌'; img.src = dollDataUrl(d, { bg: true, pfx: 'pk' + i, live: true });
                const nm = document.createElement('div'); nm.className = 'doll-card-name';
                nm.textContent = dollWhen(d, ent.time) + (d.stats.hard ? ' 🔥' : '');   // 🧸 이름 대신 만든 날
                nm.title = ent.name;
                const acts = document.createElement('div'); acts.className = 'doll-card-acts';
                const mk = (label, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = label; b.title = title; b.onclick = fn; acts.appendChild(b); };
                mk('📔 붙이기', '지금 일기 페이지에 붙이기', () => { if (attachDollToPage(d)) closeModal('dollPicker'); });
                mk('✏️', (TXT.dollShop + '에서 고치기'), () => openDollRoom(ent.id));
                mk('🗑', '지우기', async () => {
                    if (!(await binAsk(dollWhen(d, ent.time) + ' 인형돌', '일기에 이미 붙인 인형돌은 그대로 남아요'))) return;   // 🔢 번호 확인 → 바로 영구 삭제 (도련 11-29)
                    try { await deleteDoll(ent.id); } catch (e) { showMsg('⚠ 지우지 못했어요. 인터넷 연결을 확인해 주세요.'); }
                    renderDollPicker();
                });
                card.append(img, nm, acts);
                grid.appendChild(card);
            });
        }

        /* =====================================================================
           🧸 인형방 열기 / 닫기
           ===================================================================== */
        function openDollRoom(id, doll, step) {
            ensureDollUI();
            const ent = id ? (dollCache.list || []).find(e => e.id === id) : null;
            DR.editId = ent ? ent.id : (doll && id ? id : null);
            DR.doll = doll ? dollClone(doll) : (ent ? dollClone(ent.doll) : dollNewMannequin());
            DR.doll.shape = Object.assign({}, DOLL_MANNEQUIN.shape, DR.doll.shape);   // 📐 비율 칸 (없으면 처음 모습)
            DR.doll.face = Object.assign({}, DOLL_MANNEQUIN.face, DR.doll.face);      // 👀 눈 · 눈썹 · 입 세부 칸
            DR.step = step != null ? Math.max(0, Math.min(DOLL_LAST, step)) : (ent ? DOLL_LAST : 0);
            DR.mode = {}; DR.history = []; DR.future = []; DR.sel = -1; DR.drawing = null; DR.dirty = !!doll;
            DR.lastAct = Date.now(); DR.zoom = 1; DR.panX = DR.panY = 0; DR.part = null; DR.be = null; DR.pick = !!(ent || doll);   // 🧸 새 인형돌 = 기본몸부터 (백지)
            closeModal('dollPicker');
            document.getElementById('dollRoom').style.display = 'flex';
            renderDollRoom();
            applyDollZoom();
        }

        async function closeDollRoom() {
            stopDollReplay();
            if (DR.dirty) {
                const yes = await showMsg('저장하지 않은 변경이 있어요.<br>내 인형돌 모음에 저장할까요?<br><span style="font-size:12px;color:#777;">취소를 누르면 이 기기에 임시로 남겨 두고 닫아요.</span>', true);
                if (yes) { if (!(await dollSaveToList(false))) return; }
            } else clearDraft();
            document.getElementById('dollRoom').style.display = 'none';
            DR.attachEl = null;
        }

        /* 내 인형들에 저장 → 드라이브 '말랑달콤 / 인형돌 / 인형돌이름.json' */
        async function dollSaveToList(showToast) {
            if (DR.saving) return false;
            const d = sanitizeDoll(DR.doll);
            if (!d) { showMsg('⚠ 인형돌이 너무 커서 저장할 수 없어요.<br>조각 수를 조금 줄여 주세요.'); return false; }
            DR.saving = true;
            try {
                const r = await saveDoll(d, DR.editId);
                if (!r) return false;
                DR.editId = r.id;
                DR.doll.name = r.doll.name;                                  // 🧸 저장 이름 (doll-시각-번호 · 화면엔 안 보여요)
                DR.dirty = false; clearDraft();
                return true;
            } catch (e) {
                console.error('인형돌 저장 오류:', e);
                showMsg('⚠ 구글 드라이브에 저장하지 못했어요.<br>인터넷 연결을 확인한 뒤 다시 저장해 주세요.<br><span style="font-size:12px;color:#777;">만들던 인형돌은 이 기기에 임시로 남아 있어요.</span>');
                return false;
            } finally { DR.saving = false; }
        }

        /* 활동 시간 기록 (1분 넘게 손을 놓은 시간은 빼고 셈) */
        function dollActive() {
            const now = Date.now();
            if (DR.doll && now - DR.lastAct < 60000) DR.doll.stats.ms += now - DR.lastAct;
            DR.lastAct = now;
        }
        let draftTimer = null;
        function dollChanged() {
            DR.dirty = true;
            DR.doll.stats.hard = DR.doll.layers.length > 0;
            clearTimeout(draftTimer);
            draftTimer = setTimeout(() => {
                lsSet(DOLL_DRAFT_KEY, { doll: DR.doll, editId: DR.editId, step: DR.step });
            }, 700);
        }
        /* 되돌리기 : 인형 전체(제작 기록 빼고)를 찍어 둬요 */
        const dollSnap = () => JSON.stringify(Object.assign({}, DR.doll, { stats: undefined }));
        function dollRestore(t) { const o = JSON.parse(t); Object.keys(o).forEach(k => { DR.doll[k] = o[k]; }); DR.sel = -1; DR.psel = -1; if (DR.be && !DR.be.start) beLoad(); dollChanged(); renderDollRoom(); }
        function dollPush() { DR.history.push(dollSnap()); if (DR.history.length > 80) DR.history.shift(); DR.future = []; }
        function dollUndo() {
            if (DR.drawing) { if (DR.drawing.nodes) DR.drawing.nodes.pop(); if (!DR.drawing.nodes || !DR.drawing.nodes.length) DR.drawing = null; drawOverlay(); return; }
            if (!DR.history.length) return;
            DR.future.push(dollSnap());
            dollRestore(DR.history.pop());
        }
        function dollRedo() {
            if (!DR.future.length) return;
            DR.history.push(dollSnap());
            dollRestore(DR.future.pop());
        }

        /* =====================================================================
           🖼 그리기 (인형 + 도구 미리보기)
           ===================================================================== */
        function renderDollStage() {
            const host = document.getElementById('drDoll');
            const still = isHardStep() || easyTouch() || !!DR.touch || !!DR.drag || !!DR.be;          // 만지는 중엔 가만히
            const sid = DOLL_STEPS[DR.step].id, isBase = sid === 'base', bare = sid === 'skin' || isBase;   // 🧍 체형·피부 = 몸 · 피부 · 속옷만 (12-12) · 🧸 기본몸 = 몸만 (속옷 · 명암 없이 · 12-13)
            let D = DR.react && !bare ? Object.assign({}, DR.doll, { eyes: 'smile', mouth: 'open' }) : DR.doll;
            if (isBase) D = Object.assign({}, D, { lineColor: DOLL_MANNEQUIN.lineColor, lineW: DOLL_MANNEQUIN.lineW, skin: DOLL_MANNEQUIN.skin });   // 기본몸 = 피부 · 선 처음 그대로
            if (isBase && (!DR.pick || (DR.be && DR.be.start && !D.base))) D = Object.assign({}, D, { base: { lw: 3, iw: 3, parts: {} } });   // 처음 = 백지
            if (bare) D = Object.assign({}, D, { hairBack: 'none', hairFront: 'none', top: 'none', bottom: 'none', dress: 'none', shoes: 'none', acc: {}, layers: [], paint: [], patch: [], hairPaint: [] });
            host.innerHTML = dollSVG(D, { bg: true, pfx: 'rm', attrs: 'id="drSvg"', live: !still, hop: DR.react && !bare, noShape: isHardStep() || easyTouch() || isBase, bare, baseEdit: isBase, noInner: isBase, noShade: isBase });   // 📐 직접 그리기 · 손잡이 (재단 · 붙이기) 는 처음 비율 위에서 (좌표가 맞게)
            const svg = document.getElementById('drSvg');
            svg.classList.toggle('pick', isHardStep() && (DR.tool === 'select' || DR.tool === 'node'));
            drawOverlay();
        }

        function renderDollRoom() {
            const st = DOLL_STEPS[DR.step];
            document.getElementById('drSteps').innerHTML = DOLL_STEPS.map((s, i) => `<button type="button" class="dr-step${i === DR.step ? ' on' : ''}${i < DR.step ? ' passed' : ''}" onclick="dollGoStep(${i - DR.step})">${s.label}</button>`).join('');
            const c = dollCounts(DR.doll);
            document.getElementById('drStats').textContent = `⏱ ${dollTimeText(DR.doll.stats.ms)} · 🧩 조각 ${c.pieces} · 📍 점 ${c.pts}${c.pieces ? ' · 🔥 어려움' : ''}`;
            document.getElementById('drHint').textContent = DR.be ? beHint() : isHardStep() ? hardHint() : easyHint();
            document.getElementById('drOverlay').style.pointerEvents = (DR.be && !DR.be.start) || (isHardStep() && DR.tool !== 'select' && DR.tool !== 'node') || easyTouch() ? 'auto' : 'none';
            renderDollStage();
            renderDollPanel();
        }

        function dollGoStep(delta) {
            stopDollReplay();
            if (DR.drawing) finishDrawing(false);
            if (DR.be) { if (DR.be.drawing) beFinishPen(false); DR.be = null; }      // 🧸 다른 단계로 = 기본몸 그리기 끝
            if (DOLL_STEPS[DR.step].id === 'base' && delta > 0) DR.pick = true;      // 안 고르고 넘어가면 = 앱 기본몸
            DR.step = Math.max(0, Math.min(DOLL_LAST, DR.step + delta));
            DR.sel = -1; DR.part = null; DR.psel = -1; DR.salon = null;
            dollChanged();
            renderDollRoom();
        }
        const isHardStep = () => { const s = DOLL_STEPS[DR.step]; return !!(s.hard && DR.mode[s.id] === 'hard'); };
        /* 쉬움에서 인형을 직접 만지는 단계 (💇 미용실 도구를 골랐을 때 · 🖌️ 옷 꾸미기) */
        const easyTouch = () => !isHardStep() && !DR.replay && ((DOLL_STEPS[DR.step].id === 'hair' && !!DR.salon) || DOLL_STEPS[DR.step].id === 'deco');
        function easyHint() {
            const id = DOLL_STEPS[DR.step].id;
            if (id === 'cloth') return '✂️ 인형돌 위 동그라미를 끌면 기장 · 퍼짐 · 소매가 바뀌어요';
            if (id === 'hair') return ({ cut: '✂️ 머리 위를 가로로 쓱 그으면 거기서 싹둑!', grow: '🌱 머리 끝을 아래로 끌면 길어져요', comb: '🪮 좌우로 끌어 머리를 넘겨요', dye: '🎨 머리 위에 칠하면 그 부분만 물들어요' })[DR.salon] || '';
            if (id === 'deco') return ({ brush: '🖌️ 옷 위에 칠해요 (옷 밖은 안 칠해져요)', stamp: '🔖 옷 위를 콩 누르면 도장이 찍혀요', patch: '🧷 누르면 붙고, 붙인 걸 끌면 옮겨져요', erase: '🧽 문지르면 칠한 것 · 붙인 것이 지워져요' })[DR.deco] || '';
            return '';
        }
        function hardHint() {                                                     // dollcraft applyModeUI hints 그대로
            return ({ select: '선택 (V): 벡터 조각 드래그 이동', node: '노드 편집 (A): 앵커/핸들 드래그 | Delete: 노드 삭제', pen: '펜 툴 (P): 클릭으로 점 추가, 드래그로 곡선 | Enter/첫점 클릭: 완료',
                ellipse: '타원 도형 (U): 드래그하여 편집 가능한 베지어 타원 생성', rect: '사각형 도형: 드래그하여 편집 가능한 베지어 사각형 생성' })[DR.tool] || '';
        }

        /* ---------- 확대 ---------- */
        /* 🖱 마우스 휠 (가운데 단추) = 확대 · 축소 (도련 12-12) */
        document.addEventListener('wheel', e => {
            const st = document.getElementById('drStage'); if (!st || !st.contains(e.target) || e.ctrlKey) return;
            e.preventDefault(); dollZoom(e.deltaY < 0 ? 0.4 : -0.4);   // 한 칸 = 20%
        }, { passive: false });
        /* ✋ 화면 이동 = Space + 끌기 · 가운데 단추 끌기 (dollcraft · 도련 12-12) */
        document.addEventListener('pointerdown', e => {
            const st = document.getElementById('drStage'); if (!st || !st.contains(e.target) || !(DR.space || e.button === 1)) return;
            e.preventDefault(); e.stopPropagation();
            DR.pan = { x: e.clientX, y: e.clientY, l: DR.panX || 0, t: DR.panY || 0 }; st.style.cursor = 'grabbing';   // dollcraft 처럼 = 확대 100% 에서도 옮겨져요 (스크롤 아님)
        }, true);
        document.addEventListener('mousedown', e => { const st = document.getElementById('drStage'); if (st && st.contains(e.target) && e.button === 1) e.preventDefault(); }, true);   // 가운데 단추 자동 스크롤 막기
        window.addEventListener('pointermove', e => { if (!DR.pan) return; DR.panX = DR.pan.l + e.clientX - DR.pan.x; DR.panY = DR.pan.t + e.clientY - DR.pan.y; document.getElementById('drStageInner').style.transform = `translate(${DR.panX}px, ${DR.panY}px)`; });
        window.addEventListener('pointerup', () => { if (!DR.pan) return; DR.pan = null; const st = document.getElementById('drStage'); if (st) st.style.cursor = DR.space ? 'grab' : ''; });
        document.addEventListener('keyup', e => { if (e.code === 'Space' && DR.space) { e.preventDefault(); DR.space = false; const st = document.getElementById('drStage'); if (st) st.style.cursor = ''; } });
        function dollZoom(dir) { DR.zoom = Math.max(1, Math.min(4, Math.round((DR.zoom + dir * 0.5) * 10) / 10)); applyDollZoom(); }
        function applyDollZoom() {
            const inner = document.getElementById('drStageInner'), stage = document.getElementById('drStage');
            const base = Math.max(120, Math.min(stage.clientWidth - 4, (stage.clientHeight - 4) * 300 / 470));   // 화면에 꼭 맞는 크기
            inner.style.width = Math.round(base * DR.zoom) + 'px';
            inner.style.transform = DR.panX || DR.panY ? `translate(${DR.panX}px, ${DR.panY}px)` : '';   // ✋ 옮긴 만큼
            document.getElementById('drZoomVal').textContent = Math.round(DR.zoom * 100) + '%';
            requestAnimationFrame(() => { stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; stage.scrollTop = (stage.scrollHeight - stage.clientHeight) * 0.3; });
        }

        /* ---------- 도구 미리보기 (그리는 중인 선 · 고른 조각의 점) ---------- */
        function drawOverlay() {
            const ov = document.getElementById('drOverlay');
            if (!ov) return;
            if (DR.be) { ov.innerHTML = beOverlay(); return; }                   // 🧸 기본몸 그리기
            let h = '';
            const k = 1 / DR.zoom;
            /* ✒ 어려움 미리보기 = dollcraft_vector_studio 그대로 (대칭 선 · 선택 상자 · 노드 · 핸들 · 그리는 중인 경로) · 인형돌 칸이 반이라 크기는 k 배 */
            if (isHardStep()) {
                if (DR.mirror) h += `<line x1="${DOLL_VCX}" y1="0" x2="${DOLL_VCX}" y2="470" stroke="#7C6BFF" stroke-width="${0.8 * k}" stroke-dasharray="${4 * k} ${3 * k}" opacity="0.65" pointer-events="none"/>`;
                const sel = DR.sel >= 0 ? DR.doll.layers[DR.sel] : null;
                if (sel && !sel.hidden && sel.kind === 'vec' && sel.nodes.length) {
                    const tx = sel.tx || 0, ty = sel.ty || 0;
                    if (DR.tool === 'select') {
                        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                        sel.nodes.forEach(n => { minX = Math.min(minX, n.x + tx); minY = Math.min(minY, n.y + ty); maxX = Math.max(maxX, n.x + tx); maxY = Math.max(maxY, n.y + ty); });
                        h += `<rect x="${minX - 3}" y="${minY - 3}" width="${(maxX - minX) + 6}" height="${(maxY - minY) + 6}" fill="none" stroke="#7C6BFF" stroke-width="${1.2 * k}" stroke-dasharray="${3 * k} ${2 * k}" pointer-events="none"/>`;
                    } else if (DR.tool === 'node') {
                        sel.nodes.forEach((n, idx) => {
                            const ax = n.x + tx, ay = n.y + ty, ix = n.inX + tx, iy = n.inY + ty, ox = n.outX + tx, oy = n.outY + ty, on = idx === DR.node;
                            h += `<line x1="${ax}" y1="${ay}" x2="${ix}" y2="${iy}" stroke="#7C6BFF" stroke-width="${0.8 * k}" opacity="0.8"/><line x1="${ax}" y1="${ay}" x2="${ox}" y2="${oy}" stroke="#7C6BFF" stroke-width="${0.8 * k}" opacity="0.8"/>`;
                            h += `<circle class="dr-handle" cx="${ix}" cy="${iy}" r="${3 * k}" fill="#FFFFFF" stroke="#7C6BFF" stroke-width="${1.1 * k}" data-hd="in" data-idx="${idx}"/><circle class="dr-handle" cx="${ox}" cy="${oy}" r="${3 * k}" fill="#FFFFFF" stroke="#7C6BFF" stroke-width="${1.1 * k}" data-hd="out" data-idx="${idx}"/>`;
                            h += `<rect class="dr-handle" x="${ax - 3.6 * k}" y="${ay - 3.6 * k}" width="${7.2 * k}" height="${7.2 * k}" rx="${n.smooth ? 3.6 * k : 0.8 * k}" fill="${on ? '#FF6B9E' : '#7C6BFF'}" stroke="#FFFFFF" stroke-width="${1.3 * k}" data-hd="anchor" data-idx="${idx}" style="cursor:move"/>`;
                        });
                    }
                }
                const dw = DR.drawing;
                if (dw && dw.nodes && dw.nodes.length) {
                    h += `<path d="${dollNodesD(dw.nodes, false)}" fill="none" stroke="#FF6B9E" stroke-width="${1.8 * k}" stroke-dasharray="${4 * k} ${2.5 * k}"/>`;
                    if (DR.mirror) h += `<path d="${dollNodesD(dollMirrorNodes(dw.nodes), false)}" fill="none" stroke="#7C6BFF" stroke-width="${1.5 * k}" stroke-dasharray="${4 * k} ${2.5 * k}" opacity="0.7"/>`;
                    if (dw.type === 'ellipse' || dw.type === 'rect') h += `<path d="${dollNodesD(dw.nodes, true)}" fill="none" stroke="#FF6B9E" stroke-width="${1.8 * k}" stroke-dasharray="${4 * k} ${2.5 * k}"/>`;
                    else dw.nodes.forEach(n => { h += `<circle cx="${n.x}" cy="${n.y}" r="${3.2 * k}" fill="#FF6B9E" stroke="#fff" stroke-width="${1.1 * k}"/>`; });
                }
            }
            if (!isHardStep()) h += easyOverlay(k);
            ov.innerHTML = h;
        }
        const mirrorPt = p => p.length >= 4 ? [300 - p[0], p[1], 300 - p[2], p[3]] : [300 - p[0], p[1]];

        /* =====================================================================
           ✋ 쉬움 : 인형 위에서 직접 만지기 (✂️ 재단 · 💇 미용실 · 🖌️ 옷 꾸미기)
           - 화면 점(300 × 470)과 바탕 그림 칸(853 × 1844)을 오가요 · 좌우 뒤집은 인형도 같은 자리에 들어가게
           ===================================================================== */
        const toArt = p => [(p[0] - DOLL_ART_X) / DOLL_ART_K, p[1] / DOLL_ART_K];
        const fromArt = p => [Math.round((DOLL_ART_X + p[0] * DOLL_ART_K) * 10) / 10, Math.round(p[1] * DOLL_ART_K * 10) / 10];
        const unflip = p => DR.doll.flip ? [300 - p[0], p[1]] : p;
        const dClamp = clampN;   // 🧰 js/util.js
        const SLEEVE_LEN = { short: 0.42, puff: 0.36, long: 0.78 };

        /* ✂️ 재단 손잡이 : [{ tl: len|fl|sl, part, p(바탕 그림 칸), icon }] */
        function tailorHandles() {
            const D = DR.doll, out = [];
            const sk = (part, o) => {
                const c = D.cloth[part], hem = o.base + c.len * o.range, r = dTorso(o.wy)[1] + 6;
                out.push({ tl: 'len', part, p: [426, hem], icon: '↕' }, { tl: 'fl', part, p: [r + (hem - o.wy) * o.flare * c.fl, hem], icon: '↔' });
            };
            const sl = part => { const c = D.cloth[part]; if (c.sleeve === 'none') return; const a = dArm(1, c.slen); out.push({ tl: 'sl', part, p: dOff(a.o, a.i, 14), icon: '✂' }); };
            if (D.dress !== 'none') { sk('dress', DOLL_SKIRT[D.dress]); if (D.dress !== 'hanbok') sl('dress'); return out; }
            if (D.top !== 'none') { out.push({ tl: 'len', part: 'top', p: [330, dollTopHem(D.cloth.top.len)], icon: '↕' }); sl('top'); }
            if (D.bottom === 'skirt' || D.bottom === 'suspender') sk('bottom', DOLL_SKIRT.skirt);
            if (D.bottom === 'pants') {
                const c = D.cloth.bottom, hem = dollPantsHem(c.len), lg = dLeg(1, hem);
                out.push({ tl: 'len', part: 'bottom', p: [(lg[0] + lg[1]) / 2, hem], icon: '↕' }, { tl: 'fl', part: 'bottom', p: [lg[1] + 12 + (c.fl - 1) * 90, hem], icon: '↔' });
            }
            return out;
        }
        function tailorSet(h, a) {
            const D = DR.doll, c = D.cloth[h.part], r2 = v => Math.round(v * 100) / 100;
            const o = h.part === 'dress' ? DOLL_SKIRT[D.dress] : DOLL_SKIRT.skirt;
            if (h.tl === 'len') {
                if (h.part === 'top') c.len = r2(dClamp((a[1] - 880) / 220, 0, 1));
                else if (h.part === 'bottom' && D.bottom === 'pants') c.len = r2(dClamp((a[1] - 1180) / 590, 0, 1));
                else c.len = r2(dClamp((a[1] - o.base) / o.range, 0, 1));
            } else if (h.tl === 'fl') {
                if (h.part === 'bottom' && D.bottom === 'pants') c.fl = r2(dClamp(1 + (a[0] - dLeg(1, dollPantsHem(c.len))[1] - 12) / 90, 1, 2.2));
                else { const hem = o.base + c.len * o.range; c.fl = r2(dClamp((a[0] - dTorso(o.wy)[1] - 6) / Math.max(1, hem - o.wy) / o.flare, 0.3, 2.2)); }
            } else {
                let best = c.slen, bd = Infinity;
                for (let t = 0.12; t <= 1.0001; t += 0.02) { const m = dArm(1, t), q = [(m.i[0] + m.o[0]) / 2, (m.i[1] + m.o[1]) / 2], dd = Math.hypot(q[0] - a[0], q[1] - a[1]); if (dd < bd) { bd = dd; best = t; } }
                c.slen = r2(best);
            }
        }
        function easyOverlay(k) {
            const id = DOLL_STEPS[DR.step].id, D = DR.doll;
            let h = '';
            const fl = p => unflip(p);
            if (id === 'cloth') tailorHandles().forEach(t => {
                const [x, y] = fl(fromArt(t.p));
                h += `<g class="dr-handle dr-tailor" data-tl="${t.tl}" data-part="${t.part}"><circle cx="${x}" cy="${y}" r="${8 * k}" fill="#ff6b8f" stroke="#fff" stroke-width="${2 * k}"/>` +
                    `<text x="${x}" y="${y + 3.4 * k}" font-size="${10 * k}" text-anchor="middle" fill="#fff" font-weight="bold" style="pointer-events:none">${t.icon}</text></g>`;
            });
            const T = DR.touch;
            if (T && T.pts && T.pts.length) {
                const pts = T.pts.map(fl);
                if (T.kind === 'cut') h += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#ff3d7f" stroke-width="${2 * k}" stroke-dasharray="${5 * k} ${3 * k}"/>`;
                if (T.kind === 'paint' || T.kind === 'dye') h += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${T.c}" stroke-width="${T.w}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
            }
            if (id === 'deco' && DR.psel >= 0 && D.patch[DR.psel]) {
                const q = D.patch[DR.psel], [x, y] = fl([q.x, q.y]);
                h += `<circle cx="${x}" cy="${y}" r="${13 * q.s}" fill="none" stroke="#3d8bff" stroke-width="${1.4 * k}" stroke-dasharray="${4 * k} ${3 * k}"/>`;
            }
            return h;
        }
        const patchAt = p => { const P = DR.doll.patch; for (let i = P.length - 1; i >= 0; i--) if (Math.hypot(P[i].x - p[0], P[i].y - p[1]) < 11 * P[i].s) return i; return -1; };
        function eraseAt(p) {
            const D = DR.doll, near = q => q.t === 's' ? Math.hypot(q.x - p[0], q.y - p[1]) < 7 * q.s : q.pts.some(r => Math.hypot(r[0] - p[0], r[1] - p[1]) < 6 + q.w / 2);
            const n = D.paint.length + D.patch.length;
            D.paint = D.paint.filter(q => !near(q));
            const i = patchAt(p); if (i >= 0) { D.patch.splice(i, 1); DR.psel = -1; }
            return n !== D.paint.length + D.patch.length;
        }
        /* 💕 인형을 콕 누르면 방긋 웃으며 콩 뛰어요 (만지는 도구를 안 쓸 때) */
        function dollPoke() {
            if (DR.react || DR.replay) return;
            DR.react = true; renderDollStage();
            setTimeout(() => { DR.react = false; if (document.getElementById('dollRoom').style.display === 'flex') renderDollStage(); }, 1200);
        }
        function setupEasyTouch() {
            const ov = document.getElementById('drOverlay');
            document.getElementById('drDoll').addEventListener('click', () => { if (!isHardStep() && !easyTouch()) dollPoke(); });
            let raf = 0;
            const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderDollStage(); }); };
            /* ✂️ 재단 손잡이 */
            ov.addEventListener('pointerdown', e => {
                const g = e.target.closest('.dr-tailor');
                if (!g || isHardStep()) return;
                e.preventDefault(); e.stopPropagation(); dollActive();
                try { ov.setPointerCapture(e.pointerId); } catch (err) {}
                dollPush();
                DR.touch = { kind: 'tailor', h: { tl: g.dataset.tl, part: g.dataset.part }, moved: false };
            }, true);
            ov.addEventListener('pointerdown', e => {
                if (!easyTouch() || DR.touch) return;
                e.preventDefault(); dollActive();
                try { ov.setPointerCapture(e.pointerId); } catch (err) {}
                const p = unflip(svgPoint(e)), id = DOLL_STEPS[DR.step].id, D = DR.doll;
                if (id === 'hair') {
                    if (DR.salon === 'dye') { DR.touch = { kind: 'dye', pts: [p], c: DR.hcolor, w: DR.hw }; drawOverlay(); return; }
                    dollPush();
                    DR.touch = { kind: DR.salon, pts: [p], start: p, sway: D.hairSway, front: toArt(p)[1] < 480 };
                    return;
                }
                if (DR.deco === 'brush') { DR.touch = { kind: 'paint', pts: [p], c: DR.pcolor, w: DR.pw }; drawOverlay(); return; }
                if (DR.deco === 'stamp') { dollPush(); D.paint.push({ t: 's', k: DR.stamp, c: DR.pcolor, x: p[0], y: p[1], s: DR.ps }); DR.touch = { kind: 'tap' }; dollChanged(); renderDollStage(); return; }
                if (DR.deco === 'erase') { dollPush(); DR.touch = { kind: 'erase', hit: eraseAt(p) }; renderDollStage(); return; }
                const i = patchAt(p);
                dollPush();
                if (i < 0) { D.patch.push({ k: DR.patchKind, c: DR.pcolor, x: p[0], y: p[1], s: DR.patchKind === 'button' ? 1.1 : 1.5, r: 0 }); DR.psel = D.patch.length - 1; DR.touch = { kind: 'tap' }; dollChanged(); renderDollRoom(); return; }
                DR.psel = i;
                DR.touch = { kind: 'patch', start: p, orig: [D.patch[i].x, D.patch[i].y], moved: false };
                renderDollRoom();
            });
            ov.addEventListener('pointermove', e => {
                const T = DR.touch; if (!T) return;
                const p = unflip(svgPoint(e)), a = toArt(p), D = DR.doll;
                if (T.kind === 'tailor') { tailorSet(T.h, a); T.moved = true; redraw(); return; }
                if (T.kind === 'patch') { const q = D.patch[DR.psel]; q.x = Math.round((T.orig[0] + p[0] - T.start[0]) * 10) / 10; q.y = Math.round((T.orig[1] + p[1] - T.start[1]) * 10) / 10; T.moved = true; redraw(); return; }
                if (T.kind === 'erase') { if (eraseAt(p)) { T.hit = true; redraw(); } return; }
                if (T.pts) { const l = T.pts[T.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.2 && T.pts.length < DOLL_MAX_PTS) T.pts.push([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]); }
                if (T.kind === 'grow') {
                    if (T.front) D.bangCut = a[1] > 560 ? 1844 : Math.round(dClamp(a[1], 260, 1844));
                    else if (D.hairBack !== 'none') { D.hairCut = 1844; D.hairGrow = Math.round(dClamp((a[1] - DOLL_HAIR_TOP) / (DOLL_HAIR_END[D.hairBack] - DOLL_HAIR_TOP), 0.5, 2.5) * 100) / 100; }
                    T.moved = true; redraw(); return;
                }
                if (T.kind === 'comb') { D.hairSway = Math.round(dClamp(T.sway + (p[0] - T.start[0]) / 60, -1, 1) * 100) / 100; T.moved = true; redraw(); return; }
                drawOverlay();
            });
            const up = () => {
                const T = DR.touch; if (!T) return;
                DR.touch = null;
                const D = DR.doll;
                if (T.kind === 'paint' || T.kind === 'dye') { dollPush(); (T.kind === 'dye' ? D.hairPaint : D.paint).push({ t: 'b', c: T.c, w: T.w, op: T.kind === 'dye' ? 0.75 : 1, pts: T.pts }); dollChanged(); renderDollRoom(); return; }
                if (T.kind === 'cut') {
                    const xs = T.pts.map(q => q[0]), y = toArt([0, T.pts.reduce((s2, q) => s2 + q[1], 0) / T.pts.length])[1];
                    if (Math.max(...xs) - Math.min(...xs) < 12) { DR.history.pop(); showMsg('✂️ 가위는 머리 위를 <b>가로로 쓱</b> 그어 주세요'); drawOverlay(); return; }
                    if (y < 480 && D.hairFront !== 'none') D.bangCut = Math.round(dClamp(y, 260, 1844));
                    else if (D.hairBack !== 'none' && y < dollHairEnd(D)) D.hairCut = Math.round(dClamp(y, 480, 1844));
                    else { DR.history.pop(); drawOverlay(); return; }
                    dollChanged(); renderDollRoom(); return;
                }
                if (['tailor', 'patch', 'grow', 'comb'].includes(T.kind) && !T.moved) DR.history.pop();
                else if (T.kind === 'erase' && !T.hit) DR.history.pop();
                else if (T.kind !== 'tap') dollChanged();
                renderDollRoom();
            };
            ov.addEventListener('pointerup', up);
            ov.addEventListener('pointercancel', up);
        }

        /* =====================================================================
           ✏️ 어려움 버전 도구 (펜 · 붓 · 고르기)
           ===================================================================== */
        function svgPoint(e, el) {
            const svg = el || document.getElementById('drOverlay');
            const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
            const m = svg.getScreenCTM();
            const p = pt.matrixTransform(m.inverse());
            return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10];
        }
        function curPart() {
            const step = DOLL_STEPS[DR.step];
            const parts = DOLL_PARTS[step.id] || [];
            return parts.find(p => p[0] === DR.part) || null;
        }
        /* ✒ 새 벡터 조각 (dollcraft createVec 모양 + 인형돌 칸 slot · 부품 이름) */
        function newVec(nodes, closed, name) {
            const part = curPart(), step = DOLL_STEPS[DR.step];
            return { slot: part ? part[1] : step.slot, kind: 'vec', nodes, closed, fill: DR.color, nf: DR.nf || !closed, stroke: DR.scolor, ns: DR.ns,
                w: DR.w, op: DR.op, tx: 0, ty: 0, name: (part ? part[0] : name) || name, hidden: false };
        }
        function commitVec(nodes, closed, name) {
            dollPush();
            const L = newVec(nodes, closed, name);
            DR.doll.layers.push(L);
            if (DR.mirror) DR.doll.layers.push(Object.assign(dollClone(L), { nodes: dollMirrorNodes(nodes), name: (L.name || '').slice(0, 8) + ' (대칭)' }));
            DR.sel = DR.doll.layers.indexOf(L); DR.node = -1;
            dollChanged(); renderDollRoom();
        }
        function finishDrawing(close = false) {                                    // dollcraft finishPenDrawing : 첫 점 = 닫기 · Enter · 도구 바꾸기 = 열린 채로
            const d = DR.drawing; DR.drawing = null; DR.vdrag = null;
            if (d && d.type === 'pen' && d.nodes.length >= 2) commitVec(d.nodes, close, '펜 경로');
            else renderDollRoom();
        }

        function setupDollStage() {
            const ov = document.getElementById('drOverlay'), host = document.getElementById('drDoll');
            const P = e => { const p = svgPoint(e, document.getElementById('drSvg') || ov); return { x: p[0], y: p[1] }; };
            /* ✒ 누르기 = dollcraft stageSvg pointerdown 그대로 (노드 · 선택 · 펜 · 브러시 · 도형) */
            const down = e => {
                if (DR.be) { if (e.currentTarget === ov) beDown(e); return; }          // 🧸 기본몸 그리기
                if (!isHardStep() || DR.replay || e.button === 1) return;
                const pt = P(e), k = 1 / DR.zoom;
                if (DR.tool === 'node') {
                    const hd = e.target.closest && e.target.closest('[data-hd]'), sel = DR.sel >= 0 ? DR.doll.layers[DR.sel] : null;
                    if (hd && sel && sel.kind === 'vec' && !sel.lock) { e.preventDefault(); dollActive(); DR.node = +hd.dataset.idx; dollPush(); DR.vdrag = { mode: 'nodeHandle', L: sel, idx: DR.node, h: hd.dataset.hd, moved: false }; renderDollRoom(); return; }
                    const g = e.target.closest && e.target.closest('[data-li]');
                    if (g) { DR.sel = +g.dataset.li; DR.node = -1; renderDollRoom(); }
                    return;
                }
                if (DR.tool === 'select') {
                    const g = e.target.closest && e.target.closest('[data-li]');
                    if (!g) { DR.sel = -1; renderDollRoom(); return; }
                    e.preventDefault(); dollActive();
                    DR.sel = +g.dataset.li; const L = DR.doll.layers[DR.sel];
                    if (L.lock) { renderDollRoom(); return; }                          // 🔒 잠근 조각 = 고르기만 (dollcraft !sel.locked)
                    dollPush();
                    DR.vdrag = L.kind === 'vec' ? { mode: 'moveLayer', L, sx: pt.x, sy: pt.y, ox: L.tx || 0, oy: L.ty || 0, moved: false } : { mode: 'moveOld', L, sx: pt.x, sy: pt.y, orig: dollClone(L.pts), moved: false };
                    renderDollRoom(); return;
                }
                e.preventDefault(); dollActive();
                try { ov.setPointerCapture(e.pointerId); } catch (err) {}
                if (DR.tool === 'pen') {
                    if (!DR.drawing) { DR.drawing = { type: 'pen', nodes: [] }; }
                    const dn = DR.drawing.nodes;
                    if (dn.length >= 3 && Math.hypot(pt.x - dn[0].x, pt.y - dn[0].y) < 7 * k) { finishDrawing(true); return; }
                    const nn = { x: pt.x, y: pt.y, inX: pt.x, inY: pt.y, outX: pt.x, outY: pt.y, smooth: true };
                    dn.push(nn); DR.vdrag = { mode: 'penPull', node: nn };
                    if (dn.length === 1) renderDollPanel();                          // ✔ 열린 채로 끝내기 단추
                    drawOverlay(); return;
                }
                if (DR.tool === 'ellipse' || DR.tool === 'rect') { DR.drawing = { type: DR.tool, startX: pt.x, startY: pt.y, nodes: [] }; DR.vdrag = { mode: 'shape' }; return; }
            };
            ov.addEventListener('pointerdown', down);
            host.addEventListener('pointerdown', e => { if (isHardStep() && (DR.tool === 'select' || DR.tool === 'node')) down(e); });
            /* ✒ 끌기 = dollcraft pointermove 그대로 */
            window.addEventListener('pointermove', e => {
                const v = DR.vdrag; if (!v) return;
                const pt = P(e);
                if (v.mode === 'moveLayer') { v.L.tx = Math.round((v.ox + pt.x - v.sx) * 10) / 10; v.L.ty = Math.round((v.oy + pt.y - v.sy) * 10) / 10; v.moved = true; }
                else if (v.mode === 'moveOld') { const dx = pt.x - v.sx, dy = pt.y - v.sy; v.L.pts = v.orig.map(q => (q.length >= 4 ? [q[0] + dx, q[1] + dy, q[2] + dx, q[3] + dy] : [q[0] + dx, q[1] + dy]).map(n => Math.round(n * 10) / 10)); v.moved = true; }
                else if (v.mode === 'nodeHandle') {
                    const L = v.L, n = L.nodes[v.idx], lx = pt.x - (L.tx || 0), ly = pt.y - (L.ty || 0);
                    if (v.h === 'anchor') { const dx = lx - n.x, dy = ly - n.y; n.x = lx; n.y = ly; n.inX += dx; n.inY += dy; n.outX += dx; n.outY += dy; }
                    else if (v.h === 'in') { n.inX = lx; n.inY = ly; if (n.smooth) { n.outX = 2 * n.x - lx; n.outY = 2 * n.y - ly; } }
                    else if (v.h === 'out') { n.outX = lx; n.outY = ly; if (n.smooth) { n.inX = 2 * n.x - lx; n.inY = 2 * n.y - ly; } }
                    v.moved = true;
                } else if (v.mode === 'penPull') { const n = v.node; n.outX = pt.x; n.outY = pt.y; n.inX = 2 * n.x - pt.x; n.inY = 2 * n.y - pt.y; drawOverlay(); return; }
                else if (v.mode === 'shape') {
                    const d = DR.drawing, x = Math.min(d.startX, pt.x), y = Math.min(d.startY, pt.y), w = Math.abs(pt.x - d.startX), hh = Math.abs(pt.y - d.startY);
                    d.nodes = d.type === 'ellipse' ? dollEllipseNodes(x + w / 2, y + hh / 2, Math.max(1, w / 2), Math.max(1, hh / 2)) : dollRectNodes(x, y, Math.max(2, w), Math.max(2, hh));
                    drawOverlay(); return;
                }
                if (!v.raf) v.raf = requestAnimationFrame(() => { v.raf = 0; renderDollStage(); });
            });
            /* ✒ 놓기 = dollcraft pointerup 그대로 (브러시 = 열린 선 · 도형 = 닫힌 조각 · 대칭이면 하나 더) */
            window.addEventListener('pointerup', () => {
                const v = DR.vdrag; if (!v) return;
                DR.vdrag = null;
                if (v.mode === 'moveLayer' || v.mode === 'moveOld' || v.mode === 'nodeHandle') { if (!v.moved) DR.history.pop(); else dollChanged(); renderDollRoom(); return; }
                if (v.mode === 'shape') { const d = DR.drawing; DR.drawing = null; if (d && d.nodes.length >= 4 && d.nodes.some(n => n.x !== d.nodes[0].x)) commitVec(d.nodes, true, d.type === 'ellipse' ? '타원' : '사각형'); else drawOverlay(); return; }
            });
            ov.addEventListener('pointermove', e => { if (isHardStep()) { DR.hover = svgPoint(e); } });
            document.addEventListener('keydown', e => {
                if (document.getElementById('dollRoom').style.display !== 'flex') return;
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
                if (e.code !== 'Space' && DR.be && beKey(e)) return;                    // 🧸 기본몸 그리기
                if (e.code === 'Space') { e.preventDefault(); if (!DR.space) { DR.space = true; document.getElementById('drStage').style.cursor = 'grab'; } return; }   // ✋ dollcraft
                if (e.key === 'Escape' && DR.drawing) { DR.drawing = null; DR.vdrag = null; drawOverlay(); }
                if (e.key === 'Enter' && DR.drawing && DR.drawing.type === 'pen') finishDrawing(false);   // dollcraft : Enter = 열린 채로 끝
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); dollUndo(); }
                if ((e.key === 'Delete' || e.key === 'Backspace') && isHardStep() && DR.tool === 'node' && DR.node >= 0 && !DR.drawing) { e.preventDefault(); dollLayerAction('nodeDel'); return; }   // dollcraft : 노드 지우기
                if (e.key === 'Delete' && DR.sel >= 0 && !DR.drawing) dollLayerAction('del');
                const TK = { v: 'select', a: 'node', p: 'pen', u: 'ellipse' }[e.key.toLowerCase()];   // ⌨ 도구 (dollcraft · 브러시는 12-12 뺐어요)
                if (TK && isHardStep() && !e.ctrlKey && !e.metaKey && !e.altKey) { if (DR.drawing && DR.drawing.type === 'pen') finishDrawing(false); DR.drawing = null; DR.tool = TK; DR.node = -1; renderDollRoom(); }
            });
        }

        function dollLayerAction(act) {
            const i = DR.sel, Ls = DR.doll.layers;
            if (i < 0 || !Ls[i]) return;
            dollPush();
            if (act === 'del') { Ls.splice(i, 1); DR.sel = -1; }
            if (act === 'up' && i < Ls.length - 1) { [Ls[i], Ls[i + 1]] = [Ls[i + 1], Ls[i]]; DR.sel = i + 1; }
            if (act === 'down' && i > 0) { [Ls[i], Ls[i - 1]] = [Ls[i - 1], Ls[i]]; DR.sel = i - 1; }
            const V = Ls[i].kind === 'vec' ? Ls[i] : null;
            if (act === 'dup') { const c = dollClone(Ls[i]); if (V) { c.tx = (c.tx || 0) + 6; c.ty = (c.ty || 0) + 6; } else c.pts = c.pts.map(q => q.map(n => n + 6)); Ls.splice(i + 1, 0, c); DR.sel = i + 1; }
            if (act === 'mirror') {                                                // dollcraft bMirror : 옮긴 만큼(tx) 더한 뒤 뒤집어요
                const c = dollClone(Ls[i]);
                if (V) { c.name = (V.name || '').slice(0, 8) + ' (대칭)'; c.nodes = dollMirrorNodes(V.nodes.map(n => ({ ...n, x: n.x + (V.tx || 0), inX: n.inX + (V.tx || 0), outX: n.outX + (V.tx || 0) }))); c.tx = 0; c.ty = V.ty || 0; }
                else c.pts = c.pts.map(mirrorPt);
                Ls.push(c); DR.sel = Ls.length - 1;
            }
            if (act === 'nodeSmooth' && V && V.nodes[DR.node]) { const n = V.nodes[DR.node]; n.smooth = !n.smooth; if (!n.smooth) { n.inX = n.x; n.inY = n.y; n.outX = n.x; n.outY = n.y; } }
            if (act === 'nodeDel' && V && V.nodes[DR.node] && V.nodes.length > 2) { V.nodes.splice(DR.node, 1); DR.node = -1; }
            if (act === 'hide') Ls[i].hidden = !Ls[i].hidden;
            if (act === 'lock') Ls[i].lock = !Ls[i].lock;                          // 🔒 잠그기 (dollcraft locked)
            if (act === 'close' && V) V.closed = !V.closed;                          // 🔒 경로 닫기 · 🔓 열기 (dollcraft)
            dollChanged(); renderDollRoom();
        }
        /* 🎨 벡터 스타일 바꾸기 : 고른 조각 + 새로 그릴 것 같이 · 막대를 끄는 동안은 되돌리기 기록 한 번만 */
        function dollStyle(k, v, el) {
            const L = DR.sel >= 0 ? DR.doll.layers[DR.sel] : null, now = Date.now();
            if (L && now - (DR.styT || 0) > 700) dollPush();
            DR.styT = now;
            if (!L) {                                                               // 고른 조각이 없을 때만 = 새로 그릴 것 (dollcraft 처럼 고른 조각만 바꿔요)
                if (k === 'fill') { DR.color = v; DR.nf = false; if (DR.scAuto) DR.scolor = dDark(v, 0.38); }
                if (k === 'stroke') { DR.scolor = v; DR.ns = false; DR.scAuto = false; }
                if (k === 'nf') DR.nf = v; if (k === 'ns') DR.ns = v;
                if (k === 'w') DR.w = v; if (k === 'op') DR.op = v;
            }
            if (L) {
                if (k === 'fill') { L.fill = v; L.nf = false; if (DR.scAuto && L.kind === 'poly') L.stroke = DR.scolor; }
                else if (k === 'stroke') { L.stroke = v; L.ns = false; }
                else if (k === 'name') L.name = String(v).slice(0, 12);
                else L[k] = v;
                dollChanged(); renderDollStage();
            }
            if (el && el.type === 'range') el.parentElement.querySelector('span').textContent = k === 'w' ? Number(v).toFixed(2) + 'px' : Number(v).toFixed(2);
            if (k === 'nf' || k === 'ns') renderDollPanel();
        }
        function applyToSelected(prop, v) {
            if (DR.sel < 0) return;
            const L = DR.doll.layers[DR.sel];
            dollPush();
            if (prop === 'color') { if (L.kind === 'poly') { L.fill = v; L.nf = false; if (DR.scAuto) L.stroke = dDark(v, 0.38); } else L.stroke = v; }
            else L[prop] = v;
            dollChanged(); renderDollStage();
        }

        /* =====================================================================
           🎛 오른쪽 패널
           ===================================================================== */
        function dGet(path) { return path.split('.').reduce((o, k) => o[k], DR.doll); }
        function dSet(path, v) {
            const ks = path.split('.'), last = ks.pop();
            ks.reduce((o, k) => o[k], DR.doll)[last] = v;
            if (last === 'bgColor') DR.doll.bg = 'color';                            // 🎨 배경 색을 고르면 = 색 배경
            if (last === 'sleeve' && SLEEVE_LEN[v]) ks.reduce((o, k) => o[k], DR.doll).slen = SLEEVE_LEN[v];   // 소매 모양을 고르면 길이도 그 모양 기본으로
            dollActive(); dollChanged(); renderDollStage(); renderDollPanel();
            const c = dollCounts(DR.doll);
            document.getElementById('drStats').textContent = `⏱ ${dollTimeText(DR.doll.stats.ms)} · 🧩 조각 ${c.pieces} · 📍 점 ${c.pts}${c.pieces ? ' · 🔥 어려움' : ''}`;
        }
        const grp = (title, inner, note) => `<div class="dr-group"><h4>${title}</h4>${inner}${note ? `<p class="dr-note">${note}</p>` : ''}</div>`;
        function chipsD(path, opts) { const cur = dGet(path); return `<div class="chips">${opts.map(([v, l]) => `<button type="button" class="chip${cur === v ? ' on' : ''}" data-dset="${path}" data-val="${v}">${l}</button>`).join('')}</div>`; }
        function colorsD(path, list) {
            const cur = dGet(path), id = 'dc-' + path.replace(/\./g, '-');
            return `<div class="swatches">${list.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" style="background:${c}${/^#fff(fff)?$/i.test(c) ? ';box-shadow:inset 0 0 0 1.5px #e3d4da' : ''}" data-dset="${path}" data-val="${c}" aria-label="${c}"></button>`).join('')}<input type="color" id="${id}" value="${cur}" data-dcolor="${path}" title="직접 고르기"></div>`;
        }
        function rangeD(path, min, max, step, fmt) {
            const v = dGet(path), id = 'dr-' + path.replace(/\./g, '-');
            return `<div class="range"><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" data-drange="${path}" data-fmt="${fmt}"><span>${fmtVal(fmt, v)}</span></div>`;
        }
        function fmtVal(fmt, v) {
            v = +v;
            if (fmt === 'h') return ['아담', '아담', '보통', '키큼', '키큼'][Math.round(v * 4)];
            if (fmt === 'len') return v < 0.3 ? '짧게' : v < 0.7 ? '중간' : '길게';
            if (fmt === 'x') return v.toFixed(2);                                 // 📐 비율 (1.00 = 처음)
            if (fmt === 'ear') return Math.round(v * DOLL_ART_K) + 'px';
            if (fmt === 'px') return (Math.round(v * 10) / 10) + 'px';
            if (fmt === 'deg') return Math.round(v) + '°';
            return Math.round(v * 100) + '%';
        }
        const togglesD = list => `<div class="chips">${list.map(([path, l]) => `<button type="button" class="chip${dGet(path) ? ' on' : ''}" data-dtoggle="${path}">${l}</button>`).join('')}</div>`;

        function renderDollPanel() {
            const st = DOLL_STEPS[DR.step], P = document.getElementById('drPanel');
            let h = '';
            if (st.hard) {
                const m = DR.mode[st.id] || 'easy';
                h += `<div class="dr-mode"><button type="button" class="chip${m === 'easy' ? ' on' : ''}" data-dmode="easy">😊 쉬움 (고르기)</button><button type="button" class="chip${m === 'hard' ? ' on' : ''}" data-dmode="hard">🔥 어려움 (직접 그리기)</button></div>`;
                if (m === 'hard') { P.innerHTML = h + hardPanel(st); return; }
            }
            if (st.id === 'base') { P.innerHTML = DR.be ? bePanel() : bePickPanel(); return; }   // 🧸 기본몸
            switch (st.id) {
                case 'skin':
                    h += `<p class="dr-intro">맨몸 인형돌에서 시작해요. 피부색부터 골라 주세요.</p>`;
                    h += grp('피부색', colorsD('skin', SKIN_SW), '첫 번째 색이 기본 피부색이에요.');
                    h += grp('속옷 색', colorsD('inner', ['#fdbed1'].concat(CLOTH_SW)));
                    h += grp('✏️ 선화', `<b class="dr-sub">외곽선 색상</b>${colorsD('lineColor', ['#764e47', '#4a2e2b', '#2e221f', '#8a5a3c', '#c26a7a'])}<label class="dr-shape"><b>선 두께</b>${rangeD('lineW', 1, 6, 0.2, 'px')}</label>`, '첫 번째 색 · 3.2px = 처음 모습');   // ✏️ dollcraft 선화 (음영은 뺐어요 · 도련 12-12)
                    h += grp('배경 색', colorsD('bgColor', ['#ffffff', '#fff0f5', '#fdf3e7', '#eef7ff', '#effaf3', '#f4efff']), '오른쪽 끝 = 직접 고르기 · 처음 = 흰색');   // 🎨 (도련 12-12 · 무늬 배경 대신 색)
                    {   /* 📐 얼굴 · 몸 비율 (도련 12-12 · js/doll-render.js DOLL_SHAPE 범위 · 1.00 = 처음 모습) */
                        const R = (k, l, f) => `<label class="dr-shape"><b>${l}</b>${rangeD('shape.' + k, DOLL_SHAPE[k][0], DOLL_SHAPE[k][1], k === 'earY' || k === 'earGap' ? 2 : 0.01, f || 'x')}</label>`;
                        h += grp('📐 얼굴 형태', R('head', '머리 크기') + R('faceW', '얼굴 너비') + R('earS', '귀 크기') + R('earY', '귀 위치', 'ear') + R('earGap', '귀 간격', 'ear'));
                        h += grp('📐 몸 비율', R('tall', '키') + R('arm', '팔 길이') + R('leg', '다리 길이') + R('fat', '🍙 체형 (마름 ↔ 통통)')
                            + `<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dshapereset="1">↺ 처음 비율</button></div>`);
                    }
                    break;
                case 'face':
                    {   /* 👀 세부 (도련 12-12 · dollcraft 표정 '세부 커스텀' 참고 · js/doll-render.js DOLL_FACE 범위) · 순서 = 눈썹 → 눈 → 입 (도련 12-13) */
                        const R = (k, l, f) => `<label class="dr-shape"><b>${l}</b>${rangeD('face.' + k, DOLL_FACE[k][0], DOLL_FACE[k][1], f === 'px' ? 0.5 : f === 'deg' ? 1 : 0.01, f || 'x')}</label>`;
                        h += grp('눈썹', chipsD('brows', [['basic', '기본'], ['worried', '시무룩'], ['strong', '씩씩'], ['none', '없음']]));
                        h += grp('🤨 눈썹 세부', `<b class="dr-sub">색</b>${colorsD('face.browColor', ['#6e3f36', '#3a2420', '#8a5a3c', '#c49a6c', '#2e221f'])}`
                            + R('browY', '세로 위치', 'px') + R('browS', '크기') + R('browGap', '좌우 간격', 'px') + R('browTilt', '기울기', 'deg'));
                        h += grp('눈', chipsD('eyes', [['basic', '기본'], ['sparkle', '반짝눈'], ['smile', '웃는눈'], ['wink', '윙크'], ['sleepy', '졸린눈'], ['heart', '하트눈']]));
                        h += grp('눈동자 색', colorsD('eyeColor', EYE_SW));
                        h += grp('👀 눈 세부', R('eyeY', '세로 위치', 'px') + R('eyeS', '크기') + R('eyeGap', '좌우 간격', 'px') + R('eyeTilt', '기울기', 'deg'));   // ↗ atelier_doll_pro 눈 기울기
                        h += grp('입', chipsD('mouth', [['cat', '고양이'], ['smile', '스마일'], ['open', '활짝'], ['o', '오!'], ['pout', '뽀뽀']]));
                        h += grp('👄 입 세부', R('mouthY', '세로 위치', 'px') + R('mouthS', '크기')
                            + `<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dfacereset="1">↺ 눈썹 · 눈 · 입 처음 자리</button></div>`);
                    }
                    break;
                case 'hair':
                    h += grp('머리 색', colorsD('hairColor', HAIR_SW));
                    h += grp('앞머리', chipsD('hairFront', [['none', '없음'], ['blunt', '일자 뱅'], ['wispy', '시스루'], ['spiky', '삐죽'], ['side', '옆으로'], ['part', '가르마'], ['up', '올림']]));
                    h += grp('뒷머리', chipsD('hairBack', [['none', '없음'], ['short', '짧은 머리'], ['bob', '단발'], ['long', '긴 생머리'], ['twin', '양갈래'], ['pony', '포니테일'], ['bun', '똥머리']]));
                    h += salonPanel();
                    break;
                case 'makeup':
                    h += grp('볼터치 색', colorsD('blush', MAKE_SW));
                    h += grp('볼터치 진하기', rangeD('blushA', 0, 1, 0.05, 'pct'));
                    h += grp('립 색', colorsD('lip', MAKE_SW));
                    h += grp('립 진하기', rangeD('lipA', 0, 1, 0.05, 'pct'));
                    h += grp('아이섀도 색', colorsD('shadow', MAKE_SW));
                    h += grp('아이섀도 진하기', rangeD('shadowA', 0, 0.8, 0.05, 'pct'));
                    h += grp('그 밖에', togglesD([['lashes', '속눈썹'], ['freckles', '주근깨']]));
                    break;
                case 'cloth': {
                    h += grp('원피스', chipsD('dress', [['none', '안 입기'], ['aline', 'A라인'], ['princess', '공주 드레스'], ['hanbok', '한복']]), '원피스를 고르면 상의·하의 대신 원피스를 입어요.');
                    if (DR.doll.dress === 'none') {
                        h += grp('상의', chipsD('top', [['none', '없음'], ['tee', '티셔츠'], ['blouse', '블라우스'], ['shirt', '셔츠'], ['hoodie', '후드티'], ['cardigan', '가디건']]));
                        h += grp('하의', chipsD('bottom', [['none', '없음'], ['skirt', '치마'], ['suspender', '멜빵치마'], ['pants', '바지']]));
                    }
                    h += grp('신발', chipsD('shoes', [['none', '맨발'], ['mary', '메리제인'], ['sneaker', '운동화'], ['boots', '부츠']]));
                    const t = DR.clothTarget;
                    h += `<div class="dr-group"><h4>✂️ 옷 색·무늬 만들기</h4><div class="chips">${[['top', '상의'], ['bottom', '하의'], ['dress', '원피스'], ['shoes', '신발']].map(([k, l]) => `<button type="button" class="chip${t === k ? ' on' : ''}" data-ctarget="${k}">${l}</button>`).join('')}</div></div>`;
                    h += grp('옷 색', colorsD(`cloth.${t}.color`, CLOTH_SW));
                    if (t !== 'shoes') {
                        h += grp('무늬', chipsD(`cloth.${t}.pat`, [['none', '민무늬'], ['diag', '사선'], ['stripe', '가로줄'], ['dot', '도트'], ['check', '체크'], ['heart', '하트'], ['flower', '꽃'], ['star', '별']]));
                        h += grp(t === 'dress' && DR.doll.dress === 'hanbok' ? '저고리 색 (무늬색)' : '무늬 색', colorsD(`cloth.${t}.patColor`, CLOTH_SW));
                        h += grp('무늬 크기', rangeD(`cloth.${t}.patSize`, 0.4, 2, 0.1, 'pct'));
                    }
                    if (t === 'top' || (t === 'dress' && DR.doll.dress !== 'hanbok')) h += grp('소매 모양', chipsD(`cloth.${t}.sleeve`, [['none', '민소매'], ['short', '반팔'], ['puff', '퍼프'], ['long', '긴팔']]));
                    h += grp('✂️ 재단', `<p class="dr-note" style="margin:0">인형돌 위 <b style="color:#ff6b8f">●</b> 손잡이를 끌어 보세요.<br>↕ 기장 · ↔ 치마 퍼짐 · 바지 통 · ✂ 소매 길이</p>
                        <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dtailor="reset">↺ ${{ top: '상의', bottom: '하의', dress: '원피스', shoes: '신발' }[t]} 처음 모양</button>${undoChips()}</div>`);
                    break;
                }
                case 'deco': h += decoPanel(); break;
                case 'acc':
                    h += grp('소품 (여러 개 가능)', togglesD([['acc.bow', '🎀 리본'], ['acc.headband', '머리띠'], ['acc.crown', '👑 왕관'], ['acc.beret', '베레모'], ['acc.flower', '🌼 꽃핀'], ['acc.glasses', '👓 안경'], ['acc.tie', '👔 넥타이']]));
                    h += grp('소품 색 (리본·머리끈·넥타이·옷고름)', colorsD('accColor', CLOTH_SW.concat(['#ffd54f'])));
                    break;
                case 'done': h += donePanel(); break;
            }
            P.innerHTML = h;
            if (st.id === 'done') afterDonePanel();
        }

        const undoChips = () => '<button type="button" class="chip" data-daction="undo">↩ 되돌리기</button><button type="button" class="chip" data-daction="redo">↪ 다시</button>';
        const toolChips = (attr, cur, list) => `<div class="chips">${list.map(([k, l]) => `<button type="button" class="chip${cur === k ? ' on' : ''}" data-${attr}="${k}">${l}</button>`).join('')}</div>`;
        const swD = (attr, cur, list) => `<div class="swatches">${list.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" style="background:${c}" data-${attr}="${c}" aria-label="${c}"></button>`).join('')}<input type="color" value="${cur}" data-${attr}in="1" title="직접 고르기"></div>`;
        const rangeX = (key, min, max, step, v, txt) => `<div class="range"><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-dx="${key}"><span>${txt}</span></div>`;
        const DYE_SW = ['#f5a3c0', '#ff6b8f', '#b49cff', '#a7c7ff', '#8fe0c4', '#ffe08a', '#ffffff', '#2e221f'];
        const PAINT_SW = ['#ffffff', '#ff6b8f', '#ffd1dc', '#ffe08a', '#c9f0d6', '#b9dcff', '#c9b6ff', '#3b3b55', '#f2e3c9', '#e86a5a'];

        /* ---------- 💇 미용실 (③ 헤어) ---------- */
        function salonPanel() {
            const D = DR.doll;
            let h = grp('💇 미용실 <small class="dr-note">고르고 인형돌 머리를 직접 만져요</small>', toolChips('dsalon', DR.salon, [['cut', '✂️ 자르기'], ['grow', '🌱 기르기'], ['comb', '🪮 빗질'], ['dye', '🎨 염색']])
                + `<div class="chips" style="margin-top:6px">${DR.salon ? '<button type="button" class="chip" data-dsalon="off">✋ 손 떼기</button>' : ''}<button type="button" class="chip" data-dsalonreset="1">↺ 처음 머리로</button>${undoChips()}</div>`,
                D.hairBack === 'none' && D.hairFront === 'none' ? '먼저 위에서 앞머리나 뒷머리를 골라 주세요.' : '');
            if (DR.salon === 'dye') {
                h += grp('염색 색', swD('dhc', DR.hcolor, DYE_SW));
                h += grp('붓 굵기', rangeX('hw', 2, 30, 1, DR.hw, DR.hw));
            }
            h += grp('끝만 물들이기 (옴브레)', colorsD('hairTip', DYE_SW) + rangeD('hairTipA', 0, 1, 0.05, 'pct'));
            return h;
        }
        /* ---------- 🖌️ 옷 꾸미기 (⑥) ---------- */
        const STAMP_NAMES = { heart: '💗 하트', star: '⭐ 별', dot: '⚪ 도트', flower: '🌸 꽃', sparkle: '✨ 반짝' };
        const PATCH_NAMES = { button: '🔘 단추', heart: '💗 하트 와펜', star: '⭐ 별 와펜', bow: '🎀 리본', lace: '🤍 레이스', pocket: '👖 주머니', flower: '🌼 꽃' };
        function decoPanel() {
            const D = DR.doll;
            let h = `<p class="dr-intro">입힌 옷 위에 직접 칠하고, 도장을 찍고, 단추나 와펜을 붙여 나만의 옷을 만들어요.</p>`;
            h += grp('도구', toolChips('ddeco', DR.deco, [['brush', '🖌️ 붓'], ['stamp', '🔖 도장'], ['patch', '🧷 붙이기'], ['erase', '🧽 지우개']]) + `<div class="chips" style="margin-top:6px">${undoChips()}</div>`);
            if (DR.deco !== 'erase') h += grp('색', swD('dpc', DR.pcolor, PAINT_SW));
            if (DR.deco === 'brush') h += grp('붓 굵기', rangeX('pw', 1, 24, 1, DR.pw, DR.pw));
            if (DR.deco === 'stamp') {
                h += grp('도장 모양', toolChips('dstamp', DR.stamp, Object.keys(STAMP_NAMES).map(k => [k, STAMP_NAMES[k]])));
                h += grp('도장 크기', rangeX('ps', 0.5, 3, 0.1, DR.ps, Math.round(DR.ps * 100) + '%'));
            }
            if (DR.deco === 'patch') h += grp('붙일 것', toolChips('dpatch', DR.patchKind, Object.keys(PATCH_NAMES).map(k => [k, PATCH_NAMES[k]])));
            const q = DR.psel >= 0 ? D.patch[DR.psel] : null;
            if (q && DR.deco === 'patch') h += grp(`고른 것: ${PATCH_NAMES[q.k]}`, `<span class="dr-note">크기</span>${rangeX('patch-s', 0.4, 3, 0.05, q.s, Math.round(q.s * 100) + '%')}<span class="dr-note">돌리기</span>${rangeX('patch-r', -180, 180, 5, q.r, q.r + '°')}
                <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dpatchact="del">🗑 떼기</button><button type="button" class="chip" data-dpatchact="dup">📄 하나 더</button></div>`, '위의 색을 누르면 고른 것 색도 바뀌어요.');
            h += grp(`꾸민 것 (칠 ${D.paint.length} · 붙임 ${D.patch.length})`, `<div class="chips"><button type="button" class="chip" data-ddecoclear="paint">🧽 칠한 것 모두 지우기</button><button type="button" class="chip" data-ddecoclear="patch">🧷 붙인 것 모두 떼기</button></div>`,
                D.top === 'none' && D.bottom === 'none' && D.dress === 'none' ? '옷을 안 입었으면 속옷 위에 칠해져요. ⑤ 옷에서 먼저 옷을 골라 보세요.' : '');
            return h;
        }

        /* ---------- 어려움 패널 ---------- */
        function hardPanel(st) {
            const parts = DOLL_PARTS[st.id] || [];
            let h = '';
            h += grp('그릴 부품 (누르면 추천 도구·색으로 바뀌어요)', `<div class="chips">${parts.map(p => `<button type="button" class="chip${DR.part === p[0] ? ' on' : ''}" data-dpart="${p[0]}">${p[0]}</button>`).join('')}</div>`,
                st.id === 'hair' ? '뒷머리는 몸 뒤쪽, 나머지는 얼굴 위쪽에 그려져요.' : st.id === 'face' ? '흰자 → 눈동자 → 동공 → 반짝이 순서로 겹쳐 그리면 예쁜 눈이 돼요.' : '');
            /* 🧰 도구 = dollcraft_vector_studio 그대로 (⌨ V A P B U · 사각 · 대칭) */
            const TOOLS = [['select', '↖️', '선택 V', '선택 / 이동 (V)'], ['node', '✒️', '노드 A', '노드 / 베지어 핸들 편집 (A)'], ['pen', '🖊️', '펜 P', '펜 툴 — 클릭:직선, 드래그:곡선 (P)'], ['ellipse', '⭕', '타원 U', '타원 도형 (U)'], ['rect', '⬜', '사각', '둥근 사각형 도형']];
            h += grp('도구', `<div class="dr-tools">${TOOLS.map(([k, i, l, t]) => `<button type="button" class="dr-tool${DR.tool === k ? ' on' : ''}" data-dtool="${k}" title="${t}"><span>${i}</span>${l}</button>`).join('')}<button type="button" class="dr-tool dr-sym${DR.mirror ? ' on' : ''}" data-dmirror="1" title="좌우 대칭 모드 (가운데 기준)"><span>🪞</span>대칭</button></div>`);
            /* 🎨 벡터 속성 = dollcraft 인스펙터 그대로 (고른 벡터 조각 · 없으면 새로 그릴 것) */
            const S = DR.sel >= 0 ? DR.doll.layers[DR.sel] : null;
            const V = S ? { fill: S.fill, stroke: S.stroke, nf: !!S.nf, ns: !!S.ns, w: S.w, op: S.op ?? 1 } : { fill: DR.color, stroke: DR.scolor, nf: DR.nf, ns: DR.ns, w: DR.w, op: DR.op };
            h += grp(S ? '벡터 스타일' : '벡터 스타일 (새로 그릴 것)',
                (S ? `<label class="dr-sty"><b>이름</b><input type="text" maxlength="12" value="${htmlEsc(S.name || '')}" data-dsty="name"></label>` : '')
                + `<div class="dr-sty"><b>채우기 (Fill)</b><label class="dr-none"><input type="checkbox" data-dsty="nf"${V.nf ? ' checked' : ''}> 없음</label><input type="color" value="${V.fill}" data-dsty="fill"></div>`
                + `<div class="dr-sty"><b>선 (Stroke)</b><label class="dr-none"><input type="checkbox" data-dsty="ns"${V.ns ? ' checked' : ''}> 없음</label><input type="color" value="${V.stroke}" data-dsty="stroke"></div>`
                + `<label class="dr-shape"><b>선 두께</b><div class="range"><input type="range" min="0.5" max="12" step="0.5" value="${V.w}" data-dsty="w"><span>${Number(V.w).toFixed(2)}px</span></div></label>`
                + `<label class="dr-shape"><b>불투명도</b><div class="range"><input type="range" min="0" max="1" step="0.05" value="${V.op}" data-dsty="op"><span>${Number(V.op).toFixed(2)}</span></div></label>`
                + (S && S.kind === 'vec' ? `<div class="dr-two"><button type="button" class="chip" data-dlayer="mirror">🪞 좌우 대칭 복사</button><button type="button" class="chip" data-dlayer="close">${S.closed ? '🔓 경로 열기' : '🔒 경로 닫기'}</button></div>` : ''));
            /* ✒ 고른 노드 (노드 도구 · dollcraft 그대로) */
            if (S && S.kind === 'vec' && DR.tool === 'node' && DR.node >= 0 && S.nodes[DR.node]) {
                const n = S.nodes[DR.node];
                h += grp(`선택된 노드 #${DR.node + 1}`, `<div class="chips"><button type="button" class="chip" data-dlayer="nodeSmooth">${n.smooth ? '📐 꺾은 점(Corner)으로 전환' : '〰️ 부드러운 곡선(Smooth)으로 전환'}</button><button type="button" class="chip" data-dlayer="nodeDel">🗑️ 노드 삭제 (Delete)</button></div>`);
            }
            h += grp('도우미', `<div class="chips"><button type="button" class="chip" data-daction="undo">↩ 되돌리기</button><button type="button" class="chip" data-daction="redo">↪ 다시</button>
                ${DR.drawing && DR.drawing.type === 'pen' ? '<button type="button" class="chip" data-daction="line">✔ 열린 채로 끝내기 (Enter)</button><button type="button" class="chip" data-daction="cancel">✖ 그리던 것 취소</button>' : ''}</div>`);
            /* 이 단계에서 그린 조각 목록 */
            const slots = st.id === 'hair' ? ['back', 'hair'] : [st.slot];
            const mine = DR.doll.layers.map((Lx, i) => [Lx, i]).filter(([Lx]) => slots.includes(Lx.slot));
            h += grp(`이 단계 조각 (${mine.length})`, `<div class="chips" style="margin-bottom:6px"><button type="button" class="chip" data-daction="newvec">＋ 새 벡터 조각</button></div>` + (mine.length
                ? `<div class="dr-layers">${mine.slice().reverse().map(([Lx, i]) => {   // 🗂 조각 줄 = dollcraft 레이어 줄처럼 (이름 + 아이콘 단추 · 도련 12-12 · 📄 복제 · 🔒 잠금은 앱에만)
                    const ib = (act, ic, t) => `<button type="button" class="dr-li" data-dlayer="${act}" data-dli="${i}" title="${t}">${ic}</button>`;
                    return `<div class="dr-layer${i === DR.sel ? ' on' : ''}${Lx.hidden ? ' off' : ''}"><button type="button" class="dr-lname" data-dselect="${i}"><i style="background:${Lx.kind === 'poly' || (Lx.kind === 'vec' && !Lx.nf) ? Lx.fill : Lx.stroke}"></i>${Lx.name || '조각'} <small>${(Lx.nodes || Lx.pts).length}점</small></button>`
                        + ib('hide', Lx.hidden ? '🚫' : '👁', '보이기/숨기기') + ib('up', '▲', '앞으로') + ib('down', '▼', '뒤로') + ib('dup', '📄', '복제') + ib('lock', Lx.lock ? '🔒' : '🔓', Lx.lock ? '잠금 풀기' : '잠그기') + ib('del', '✕', '지우기') + `</div>`;
                }).join('')}</div><p class="dr-note">위 🎨 벡터 스타일을 바꾸면 고른 조각에 바로 적용돼요.</p>`
                : '<p class="dr-note">아직 그린 조각이 없어요. 부품을 고르고 펜으로 점을 찍어 보세요!</p>'));
            return h;
        }

        /* ---------- ⑧ 완성 ---------- */
        function donePanel() {
            const d = DR.doll, c = dollCounts(d);
            const nick = d.by || nickGet();                                    // 🪪 만든 사람 = 주민증 닉네임 (고칠 수 없어요 · 불러온 남의 인형은 그 사람 이름 · js/resident.js)
            return `<p class="dr-intro">🎉 인형돌이 완성됐어요! 저장하거나 일기에 붙여 보세요.</p>
                <div class="dr-group"><h4>만든 사람 (닉네임)</h4><p class="dr-record" id="drBy" data-by="${dollText(nick, 12)}">${nick ? dollText(nick, 12) : '🏛 주민센터에서 닉네임을 정하면 들어가요'}</p></div>
                <div class="dr-group"><h4>제작 기록</h4><p class="dr-record">${c.pieces ? '🔥 어려움' : '😊 쉬움'} · ⏱ ${dollTimeText(d.stats.ms)} · 🧩 조각 ${c.pieces}개 · 📍 점 ${c.pts.toLocaleString()}개</p></div>
                <div class="dr-done-btns">
                    <button type="button" class="btn btn-primary" data-ddone="attach">${DR.attachEl ? '📔 일기의 이 인형돌 바꾸기' : '📔 일기에 붙이기'}</button>
                    <button type="button" class="btn" data-ddone="save">💾 내 인형돌에 저장</button>
                    <button type="button" class="btn" data-ddone="photo">📷 사진으로 저장</button>
                    <button type="button" class="btn" data-ddone="file">💾 인형돌 파일로 저장</button>
                    <button type="button" class="btn" data-ddone="replay">▶ 만드는 과정 다시보기</button>
                </div>
                <label class="dr-check"><input type="checkbox" id="drClear"> 사진을 인형돌만 투명 배경으로 저장</label>
                <div class="dr-group"><h4>자랑 카드 미리보기 (카페에 올리기 좋아요)</h4><img id="drCard" class="dr-card" alt="자랑 카드 미리보기"></div>`;
        }
        function afterDonePanel() {
            DR.doll.by = document.getElementById('drBy').dataset.by;        // 🧸 이름 칸 없음 (도련 12-11 · 저장하면 doll-시각-번호)
            refreshCard();
        }
        async function refreshCard() {
            const img = document.getElementById('drCard');
            if (!img) return;
            try { const blob = await dollCardBlob(DR.doll, false); img.src = URL.createObjectURL(blob); } catch (e) { img.alt = '미리보기를 만들지 못했어요'; }
        }

        /* =====================================================================
           📷 자랑 카드 · 💾 파일 · 📂 불러오기
           ===================================================================== */
        const loadImg = loadImgP;   // 🧰 js/util.js
        async function dollCardBlob(D, clear) {
            if (clear) {
                const img = await loadImg(dollDataUrl(D, { bg: false, crop: true }));
                const k = 3, c = document.createElement('canvas');
                c.width = img.naturalWidth ? img.naturalWidth * k : 720; c.height = img.naturalHeight ? img.naturalHeight * k : 1100;
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                return await new Promise(r => c.toBlob(r, 'image/png'));
            }
            const img = await loadImg(dollDataUrl(D, { bg: true, pfx: 'cd' }));
            const W = 600, H = 1110, c = document.createElement('canvas');
            c.width = W; c.height = H;
            const x = c.getContext('2d');
            x.fillStyle = '#fff7f9'; x.fillRect(0, 0, W, H);
            x.save(); x.beginPath(); x.roundRect ? x.roundRect(20, 20, 560, 877, 28) : x.rect(20, 20, 560, 877); x.clip();
            x.drawImage(img, 20, 20, 560, 877); x.restore();
            x.strokeStyle = '#f4cdd6'; x.lineWidth = 6; x.beginPath(); x.roundRect ? x.roundRect(20, 20, 560, 877, 28) : x.rect(20, 20, 560, 877); x.stroke();
            const font = '"Jua","Gowun Dodum","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
            const c2 = dollCounts(D);
            x.textAlign = 'center';
            x.fillStyle = '#f0688a'; x.font = `40px ${font}`;
            x.fillText('🎀 ' + (D.by ? D.by + '의 인형돌' : '나의 인형돌'), W / 2, 960);
            x.fillStyle = '#7a5a62'; x.font = `24px ${font}`;
            x.fillText(`${c2.pieces ? '🔥 어려움' : '😊 쉬움'} · 제작 ${dollTimeText(D.stats.ms)}` + (c2.pieces ? ` · 조각 ${c2.pieces}개 · 점 ${c2.pts.toLocaleString()}개` : ''), W / 2, 1006);
            x.fillStyle = '#c9a4ad'; x.font = `22px ${font}`;
            x.fillText(('말랑달콤 다이어리 · 👧 ' + TXT.dollShop), W / 2, 1070);
            return await new Promise(r => c.toBlob(r, 'image/png'));
        }
        function dollStamp() { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; }
        function downloadBlob(blob, name) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = name;
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        }
        async function dollSavePhoto() {
            try {
                const clear = document.getElementById('drClear') && document.getElementById('drClear').checked;
                downloadBlob(await gaugeDo('📷 사진을 만들고 있어요', '', () => dollCardBlob(DR.doll, clear)), `malang_doll_${dollStamp()}.png`);   // ⏳ 가운데 게이지 (js/util.js)
            } catch (e) { showMsg('사진을 만들지 못했어요.<br>잠시 후 다시 시도해 주세요.'); }
        }
        /* 💾 인형 파일로 저장 : 씰스티커 저장처럼 파일 이름 · 만든 사람을 먼저 물어봐요 (js/sharebox.js shxAsk) */
        async function dollSaveFile() {
            const d = sanitizeDoll(DR.doll);
            if (!d) { showMsg('⚠ 인형돌이 너무 커서 파일로 저장할 수 없어요.'); return; }
            const a = await shxAsk('💾 인형돌 파일로 저장', '내 인형돌', d.by, false, '인형돌을 불러온 사람에게 <b>만든 사람</b>으로 보여요');
            if (!a) return;
            d.by = a.by;
            if (DR.doll) { DR.doll.by = a.by; dollChanged(); }
            downloadBlob(new Blob([JSON.stringify({ malang_doll: 1, name: d.name, by: d.by, doll: d })], { type: 'application/json' }), `${a.name}.json`);
        }
        function importDollFile(e) {
            const f = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!f) return;
            if (f.size > DOLL_MAX_JSON + 2000) { showMsg('인형돌 파일이 너무 커요.'); return; }
            f.text().then(async txt => {
                const m = String(txt).match(/\{[\s\S]*\}/);
                let d = null;
                try { const o = JSON.parse(m ? m[0] : txt); d = sanitizeDoll(o && o.doll ? o.doll : o); } catch (err) { d = null; }
                if (!d) { showMsg('⚠ 인형돌 파일이 아니거나 깨진 파일이에요.'); return; }
                d.name = '';                                                 // 🧸 불러온 인형돌도 이름 없이 (저장하면 doll-시각-번호)
                try {
                    const r = await saveDoll(d, null);
                    if (r) { renderDollPicker(); }
                } catch (err) { showMsg('⚠ 인형돌을 저장하지 못했어요. 인터넷 연결을 확인해 주세요.'); }
            });
        }

        /* ---------- ▶ 만드는 과정 다시보기 ---------- */
        function dollReplayFrames(D) {
            const base = dollNewMannequin();
            base.bg = D.bg;
            const frames = [dollClone(base)];
            const step = keys => { const f = dollClone(frames[frames.length - 1]); keys.forEach(k => { f[k] = dollClone(D[k]); }); frames.push(f); };
            step(['skin', 'inner']);
            step(['eyes', 'eyeColor', 'brows', 'mouth']);
            step(['hairBack', 'hairFront', 'hairColor']);
            step(['blush', 'blushA', 'lip', 'lipA', 'shadow', 'shadowA', 'lashes', 'freckles']);
            step(['top', 'bottom', 'dress', 'shoes', 'cloth']);
            step(['acc', 'accColor']);
            const last = frames[frames.length - 1];
            last.layers = D.layers; last.flip = D.flip;
            return { frames, layerCount: D.layers.length };
        }
        function startDollReplay() {
            stopDollReplay();
            const { frames, layerCount } = dollReplayFrames(DR.doll);
            const host = document.getElementById('drDoll');
            const total = frames.length - 1 + layerCount;
            let i = 0;
            const per = layerCount ? Math.max(40, Math.min(160, 6000 / layerCount)) : 0;
            const tick = () => {
                if (!DR.replay) return;
                const fi = Math.min(i, frames.length - 1), up = Math.max(0, i - (frames.length - 1));
                host.innerHTML = dollSVG(frames[fi], { bg: true, pfx: 'rp', upto: fi === frames.length - 1 ? up : 0 });
                document.getElementById('drHint').textContent = `▶ 다시보기 ${Math.round((i / Math.max(1, total)) * 100)}%`;
                if (i >= total) { DR.replay = setTimeout(() => { stopDollReplay(); renderDollRoom(); }, 1200); return; }
                i++;
                DR.replay = setTimeout(tick, i < frames.length ? 550 : per);
            };
            DR.replay = 1; tick();
        }
        function stopDollReplay() { if (DR.replay) { clearTimeout(DR.replay); DR.replay = null; } }

        /* =====================================================================
           🖱 패널 이벤트 (한 곳에서)
           ===================================================================== */
        document.addEventListener('click', e => {
            const room = document.getElementById('dollRoom');
            if (!room || room.style.display !== 'flex' || !room.contains(e.target)) return;
            const b = e.target.closest('button');
            if (!b) return;
            const ds = b.dataset;
            dollActive();
            if (ds.be) {                                                          // 🧸 기본몸
                if (ds.be === 'open') { beOpen(); return; }
                if ((ds.be === 'appbase' || ds.be === 'pickapp') && !DR.be) { if (DR.doll.base) { dollPush(); DR.doll.base = null; dollChanged(); } DR.pick = true; renderDollRoom(); return; }
                beAct(ds); return;
            }
            if (ds.dset) { dSet(ds.dset, ds.val); return; }
            if (ds.dtoggle) { dSet(ds.dtoggle, !dGet(ds.dtoggle)); return; }
            if (ds.ctarget) { DR.clothTarget = ds.ctarget; renderDollPanel(); return; }
            if (ds.dsalon) { DR.salon = ds.dsalon === 'off' || DR.salon === ds.dsalon ? null : ds.dsalon; renderDollRoom(); return; }
            if (ds.dfacereset) { dollPush(); DR.doll.face = dollClone(DOLL_MANNEQUIN.face); dollChanged(); renderDollRoom(); return; }   // 👀
            if (ds.dshapereset) { dollPush(); DR.doll.shape = dollClone(DOLL_MANNEQUIN.shape); dollChanged(); renderDollRoom(); return; }   // 📐
            if (ds.dsalonreset) { dollPush(); Object.assign(DR.doll, { hairCut: 1844, bangCut: 1844, hairGrow: 1, hairSway: 0, hairTipA: 0, hairPaint: [] }); dollChanged(); renderDollRoom(); return; }
            if (ds.dhc) { DR.hcolor = ds.dhc; renderDollPanel(); return; }
            if (ds.dtailor) {
                const t = DR.clothTarget, c = DR.doll.cloth[t], M = DOLL_MANNEQUIN.cloth[t];
                dollPush(); c.len = M.len; c.fl = 1; c.slen = SLEEVE_LEN[c.sleeve] || M.slen; dollChanged(); renderDollRoom(); return;
            }
            if (ds.ddeco) { DR.deco = ds.ddeco; DR.psel = -1; renderDollRoom(); return; }
            if (ds.dpc) { DR.pcolor = ds.dpc; if (DR.psel >= 0 && DR.deco === 'patch') { dollPush(); DR.doll.patch[DR.psel].c = ds.dpc; dollChanged(); renderDollStage(); } renderDollPanel(); return; }
            if (ds.dstamp) { DR.stamp = ds.dstamp; renderDollPanel(); return; }
            if (ds.dpatch) { DR.patchKind = ds.dpatch; DR.psel = -1; renderDollRoom(); return; }
            if (ds.dpatchact && DR.psel >= 0) {
                const P = DR.doll.patch; dollPush();
                if (ds.dpatchact === 'del') { P.splice(DR.psel, 1); DR.psel = -1; }
                else { const c = dollClone(P[DR.psel]); c.x += 8; c.y += 8; P.push(c); DR.psel = P.length - 1; }
                dollChanged(); renderDollRoom(); return;
            }
            if (ds.ddecoclear) { dollPush(); DR.doll[ds.ddecoclear] = []; DR.psel = -1; dollChanged(); renderDollRoom(); return; }
            if (ds.dmode) {
                DR.mode[DOLL_STEPS[DR.step].id] = ds.dmode; DR.sel = -1; DR.drawing = null;
                if (ds.dmode === 'hard' && !DR.part) { const p = (DOLL_PARTS[DOLL_STEPS[DR.step].id] || [])[0]; if (p) pickPart(p[0]); }
                if (ds.dmode === 'hard' && DR.zoom === 1 && ['face', 'makeup'].includes(DOLL_STEPS[DR.step].id)) { DR.zoom = 2; applyDollZoom(); }
                renderDollRoom(); return;
            }
            if (ds.dpart) { pickPart(ds.dpart); renderDollRoom(); return; }
            if (ds.dtool) { if (DR.drawing && DR.drawing.type === 'pen') finishDrawing(false); DR.drawing = null; DR.tool = ds.dtool; DR.node = -1; renderDollRoom(); return; }
            if (ds.dcolorset) { if (isHardStep()) dollStyle('fill', ds.dcolorset); else { DR.color = ds.dcolorset; applyToSelected('color', DR.color); } renderDollPanel(); return; }
            if (ds.doutline) { DR.outline = ds.doutline; if (DR.sel >= 0 && DR.doll.layers[DR.sel].kind === 'poly') { const L = DR.doll.layers[DR.sel]; dollPush(); L.w = ds.doutline === 'auto' ? 1.8 : 0.5; L.stroke = ds.doutline === 'auto' ? dDark(L.fill, 0.38) : L.fill; dollChanged(); renderDollStage(); } renderDollPanel(); return; }
            if (ds.dpat) { DR.pat = ds.dpat; if (DR.sel >= 0 && DR.doll.layers[DR.sel].kind === 'poly') applyToSelected('pat', DR.pat); renderDollPanel(); return; }
            if (ds.dpatcolor) { DR.patColor = ds.dpatcolor; if (DR.sel >= 0) applyToSelected('patColor', DR.patColor); renderDollPanel(); return; }
            if (ds.dmirror) { DR.mirror = !DR.mirror; renderDollRoom(); return; }
            if (ds.daction === 'undo') { dollUndo(); return; }
            if (ds.daction === 'redo') { dollRedo(); return; }
            if (ds.daction === 'line') { finishDrawing(false); return; }
            if (ds.daction === 'newvec') {                                          // ＋ 새 벡터 조각 (dollcraft btnAddVecLayer : 가운데 분홍 동그라미 → 노드 도구)
                dollPush(); dollActive();
                const L = Object.assign(newVec(dollEllipseNodes(DOLL_VCX, 211, 23, 23), true, '커스텀 벡터'), { fill: '#ffb7d5', nf: false });
                DR.doll.layers.push(L); DR.sel = DR.doll.layers.length - 1; DR.node = -1; DR.drawing = null; DR.tool = 'node';
                dollChanged(); renderDollRoom(); return;
            }
            if (ds.daction === 'cancel') { DR.drawing = null; DR.vdrag = null; renderDollRoom(); return; }
            if (ds.dlayer) { if (ds.dli) DR.sel = +ds.dli; dollLayerAction(ds.dlayer); return; }
            if (ds.dselect) { DR.sel = +ds.dselect; DR.tool = 'select'; renderDollRoom(); return; }
            if (ds.ddone === 'save') { dollSaveToList(true); return; }
            if (ds.ddone === 'photo') { dollSavePhoto(); return; }
            if (ds.ddone === 'file') { dollSaveFile(); return; }
            if (ds.ddone === 'replay') { startDollReplay(); return; }
            if (ds.ddone === 'attach') { dollAttachFromRoom(); return; }
        });
        async function dollAttachFromRoom() {
            if (!(await dollSaveToList(false))) return;
            const d = sanitizeDoll(DR.doll);
            if (DR.attachEl && document.body.contains(DR.attachEl)) { setPlacedDoll(DR.attachEl, d); }
            else if (!attachDollToPage(d)) return;
            document.getElementById('dollRoom').style.display = 'none';
            DR.attachEl = null;
        }
        function pickPart(name) {
            DR.part = name;
            const p = curPart();
            if (!p) return;
            DR.tool = 'pen';                                                       // 🖌️ 브러시 도구는 뺐어요 (도련 12-12) · 붓 부품도 펜으로
            DR.color = typeof p[3] === 'function' ? p[3](DR.doll) : p[3];
            DR.nf = false; DR.ns = false;
            if (p[2] === 'pen') { DR.scolor = dDark(DR.color, 0.38); DR.scAuto = true; DR.w = 1.8; } else { DR.scolor = DR.color; DR.scAuto = false; }   // 🎨 채운 조각 = 진한 테두리 · 선 · 붓 = 그 색
            if (p[2] === 'line') DR.w = name === '하이라이트' ? 3 : 2.2;
            if (p[2] === 'brush') { DR.w = 1; DR.ns = true; DR.op = name === '점·주근깨' ? 0.7 : 0.45; }   // 볼터치 · 섀도 · 점 = 선 없는 연한 조각 (펜으로)
            else DR.op = name === '반짝이' ? 0.95 : 1;
        }
        document.addEventListener('input', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            dollActive();
            if (t.dataset.ber && DR.be) { beInput(t); return; }                  // 🧸 기본몸
            if (t.dataset.drange) {
                const ks = t.dataset.drange.split('.'), last = ks.pop();
                ks.reduce((o, k) => o[k], DR.doll)[last] = parseFloat(t.value);
                t.parentElement.querySelector('span').textContent = fmtVal(t.dataset.fmt, t.value);
                dollChanged(); renderDollStage();
            }
            if (t.dataset.dx) {
                const k = t.dataset.dx, v = parseFloat(t.value), span = t.parentElement.querySelector('span');
                if (k.startsWith('patch-')) {
                    const q = DR.doll.patch[DR.psel]; if (!q) return;
                    q[k.slice(6)] = v; span.textContent = k === 'patch-s' ? Math.round(v * 100) + '%' : v + '°';
                    dollChanged(); renderDollStage();
                } else { DR[k] = v; span.textContent = k === 'ps' ? Math.round(v * 100) + '%' : v; }
            }
            if (t.dataset.dhcin) DR.hcolor = t.value;
            if (t.dataset.dpcin) { DR.pcolor = t.value; if (DR.psel >= 0 && DR.deco === 'patch') { DR.doll.patch[DR.psel].c = t.value; dollChanged(); renderDollStage(); } }
            if (t.dataset.dcolor) { const ks = t.dataset.dcolor.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], DR.doll)[last] = t.value; if (last === 'bgColor') DR.doll.bg = 'color'; dollChanged(); renderDollStage(); }
            if (t.dataset.dcolorpick) { DR.color = t.value; if (DR.sel >= 0) { const L = DR.doll.layers[DR.sel]; L.fill = t.value; L.stroke = L.kind === 'poly' ? (L.w <= 0.5 ? t.value : dDark(t.value, 0.38)) : t.value; dollChanged(); renderDollStage(); } }
            if (t.dataset.dsty) dollStyle(t.dataset.dsty, t.type === 'checkbox' ? t.checked : t.type === 'range' ? parseFloat(t.value) : t.value, t);
            if (t.dataset.dopt) {
                DR[t.dataset.dopt] = parseFloat(t.value);
                t.parentElement.querySelector('span').textContent = t.dataset.dopt === 'op' ? Math.round(t.value * 100) + '%' : t.value;
                if (DR.sel >= 0) { const L = DR.doll.layers[DR.sel]; if (t.dataset.dopt === 'op' || L.kind !== 'poly') { L[t.dataset.dopt] = parseFloat(t.value); dollChanged(); renderDollStage(); } }
            }
        });
        document.addEventListener('change', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            if (t.dataset.dcolor) renderDollPanel();
            if (t.dataset.dcolorpick) renderDollPanel();
        });

        /* =====================================================================
           🧸 기본몸 (① 기본몸 단계 · 도련 12-13 '사용자가 자기 기본몸을 만들어 고르기 · 처음엔 백지 · 속옷 · 명암은 빼고')
           - 처음 = 백지 → 🧸 앱 기본몸 / ✏️ 내 기본몸 만들기 (🧸 앱 기본몸 고치기 · ✏️ 처음부터 점 찍기 · 🖼 밑그림 깔고 그리기 · 내 다른 인형돌의 기본몸 가져오기)
           - 기본몸 = DR.doll.base (doll-render.js dollSanBase 모양 · 인형돌과 같이 저장 · 모임터에서도 같은 모양)
           - 그리는 동안 = DR.be.work (노드 펼친 것) · 바꿀 때마다 DR.doll.base 로 (되돌리기 = 인형돌 되돌리기 그대로)
           - 좌표 = 바탕 칸 (853 × 1844) · 화면 (300 × 470) ↔ 바탕 칸 = DOLL_ART_X · DOLL_ART_K
           ===================================================================== */
        const BE_PARTS = [['head', '머리'], ['ears', '귀'], ['body', '몸통'], ['arms', '팔'], ['legs', '다리']];
        const BE_KIND = { h: 'half', p: 'pair', f: 'free' }, BE_K = { half: 'h', pair: 'p', free: 'f' };
        const beA2S = (x, y) => [DOLL_ART_X + x * DOLL_ART_K, y * DOLL_ART_K];   // 바탕 칸 → 화면
        const beS2A = (x, y) => [(x - DOLL_ART_X) / DOLL_ART_K, y / DOLL_ART_K];
        const beR = v => Math.round(v * 10) / 10;
        function bePx() { const el = document.getElementById('drStageInner'); return 300 / Math.max(1, el ? el.clientWidth : 300) / DOLL_ART_K; }   // 화면 1px = 바탕 칸 몇
        function beOpen() {
            DR.be = { part: 'head', idx: -1, node: -1, tool: 'pen', sym: true, drawing: null, drag: null, last: null, ref: 0.5, un: null, start: !DR.doll.base, work: null };
            if (DR.doll.base) beLoad();
            DR.zoom = 1; DR.panX = DR.panY = 0; applyDollZoom();
            renderDollRoom();
        }
        function beClose() { DR.be = null; renderDollRoom(); }
        function beLoad() {                                                       // DR.doll.base → 펼친 노드
            const B = DR.doll.base || { lw: 3, iw: 3, parts: {} }, w = { lw: B.lw, iw: B.iw, parts: {} };
            BE_PARTS.forEach(([p]) => {
                const q = B.parts[p] || { sh: [], sd: 1 };
                w.parts[p] = { sd: q.sd !== 0, shapes: q.sh.map(x => ({ kind: BE_KIND[x.k], closed: !!x.c, fill: !!x.f, w: x.w, nodes: x.n.map(a => ({ x: a[0], y: a[1], inX: a[2], inY: a[3], outX: a[4], outY: a[5], gap: !!a[6] })) })) };
            });
            DR.be.work = w;
            if (DR.be.idx >= 0 && !(w.parts[DR.be.part].shapes[DR.be.idx])) { DR.be.idx = -1; DR.be.node = -1; }
        }
        function beSave() {                                                       // 펼친 노드 → DR.doll.base
            const w = DR.be.work, parts = {};
            BE_PARTS.forEach(([p]) => {
                const q = w.parts[p];
                parts[p] = { sd: q.sd ? 1 : 0, sh: q.shapes.map(x => { const o = { k: BE_K[x.kind], c: x.closed ? 1 : 0, f: x.fill ? 1 : 0, n: x.nodes.map(n => [beR(n.x), beR(n.y), beR(n.inX), beR(n.inY), beR(n.outX), beR(n.outY), n.gap ? 1 : 0]) }; if (x.w) o.w = x.w; return o; }) };
            });
            DR.doll.base = dollSanBase({ lw: w.lw, iw: w.iw, parts });
            dollChanged();
        }
        function beBaseOf(B) { return B ? dollClone(B) : null; }
        function beStart(how, from) {                                             // 🆕 시작
            dollPush();
            if (how === 'app') DR.doll.base = dollClone(DOLL_BASE);
            else if (how === 'copy') DR.doll.base = beBaseOf(from);
            else DR.doll.base = { lw: DOLL_BASE.lw, iw: DOLL_BASE.iw, parts: Object.fromEntries(BE_PARTS.map(([p]) => [p, { sh: [], sd: 1 }])) };
            DR.be.start = false; DR.be.idx = -1; DR.be.node = -1; DR.be.drawing = null; DR.pick = true;
            DR.be.tool = how === 'app' || how === 'copy' ? 'node' : 'pen';
            beLoad(); dollChanged(); renderDollRoom();
            if (how === 'under') beUnderPick();
        }
        function beUnderPick() {
            let f = document.getElementById('beUnderFile');
            if (!f) { f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*,.svg'; f.id = 'beUnderFile'; f.hidden = true; document.body.appendChild(f);
                f.onchange = () => { const fl = f.files[0]; f.value = ''; if (!fl || !DR.be) return; const rd = new FileReader();
                    rd.onload = () => { const im = new Image(); im.onload = () => { const w = im.naturalWidth || 800, h = im.naturalHeight || 800, s = Math.min(853 / w, 1844 / h);
                        DR.be.un = { src: rd.result, w, h, s, x: Math.round((853 - w * s) / 2), y: Math.round((1844 - h * s) / 2), op: 0.5 }; DR.be.ref = 0; renderDollRoom(); }; im.src = rd.result; };
                    rd.readAsDataURL(fl); }; }
            f.click();
        }
        /* ---------- 노드 도우미 (편집기와 같은 셈 · doll-render.js dollBaseFull) ---------- */
        const beCur = () => DR.be && DR.be.work && DR.be.idx >= 0 ? DR.be.work.parts[DR.be.part].shapes[DR.be.idx] || null : null;
        const beFull = x => dollBaseFull(BE_K[x.kind], x.nodes, x.closed);
        function beBez(a, b, t) { const u = 1 - t, f = (p0, p1, p2, p3) => u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; return { x: f(a.x, a.outX, b.inX, b.x), y: f(a.y, a.outY, b.inY, b.y) }; }
        function beNear(x, p, lim) {
            const N = x.nodes, closed = x.kind === 'half' ? false : x.closed, cnt = closed ? N.length : N.length - 1;
            let best = null;
            for (let i = 0; i < cnt; i++) { const a = N[i], b = N[(i + 1) % N.length]; for (let s = 1; s < 30; s++) { const q = beBez(a, b, s / 30), d = Math.hypot(q.x - p.x, q.y - p.y); if (!best || d < best.d) best = { d, i, t: s / 30 }; } }
            return best && best.d <= lim ? best : null;
        }
        function beHitAll(p) {                                                    // 누른 곳에서 가까운 모양 (모든 부위 · 거울 쪽도)
            let best = null; const lim = 12 * bePx();
            BE_PARTS.forEach(([pt]) => DR.be.work.parts[pt].shapes.forEach((x, i) => {
                const pm = { x: 2 * DOLL_BCX - p.x, y: p.y };
                [p].concat(x.kind !== 'free' ? [pm] : []).forEach(q => { const b = beNear(x, q, lim); if (b && (!best || b.d < best.d)) best = { d: b.d, part: pt, idx: i }; });
            }));
            return best;
        }
        function beInsert(x, p) {
            const b = beNear(x, p, 12 * bePx()); if (!b) return false;
            const N = x.nodes, { i, t } = b, a = N[i], c = N[(i + 1) % N.length], L = (u, v) => ({ x: u.x + (v.x - u.x) * t, y: u.y + (v.y - u.y) * t });
            const q0 = L({ x: a.x, y: a.y }, { x: a.outX, y: a.outY }), q1 = L({ x: a.outX, y: a.outY }, { x: c.inX, y: c.inY }), q2 = L({ x: c.inX, y: c.inY }, { x: c.x, y: c.y }), r0 = L(q0, q1), r2 = L(q1, q2), m = L(r0, r2);
            dollPush();
            a.outX = q0.x; a.outY = q0.y; c.inX = q2.x; c.inY = q2.y;
            N.splice(i + 1, 0, { x: m.x, y: m.y, inX: r0.x, inY: r0.y, outX: r2.x, outY: r2.y, gap: a.gap });
            DR.be.node = i + 1; beSave(); renderDollRoom(); return true;
        }
        function beFinishPen(close) {
            const d = DR.be.drawing; DR.be.drawing = null;
            if (!d || d.nodes.length < 2) { drawOverlay(); return; }
            const N = d.nodes, a = N[0], b = N[N.length - 1], snap = 18;
            let x;
            if (DR.be.sym && !close && N.length >= 3 && Math.abs(a.x - DOLL_BCX) < snap && Math.abs(b.x - DOLL_BCX) < snap) {   // 🪞 가운데 → 가운데 = 반쪽 모양
                if (a.y > b.y) N.reverse();
                [N[0], N[N.length - 1]].forEach(n => { const dx = DOLL_BCX - n.x; n.x += dx; n.inX += dx; n.outX += dx; });
                if (N.reduce((s, n) => s + n.x, 0) / N.length > DOLL_BCX) N.forEach((n, i) => { N[i] = Object.assign({}, n, { x: 2 * DOLL_BCX - n.x, inX: 2 * DOLL_BCX - n.inX, outX: 2 * DOLL_BCX - n.outX }); });
                x = { kind: 'half', closed: true, fill: true, nodes: N };
            } else x = { kind: DR.be.sym ? 'pair' : 'free', closed: !!close, fill: !!close, nodes: N };
            dollPush();
            DR.be.work.parts[DR.be.part].shapes.push(x);
            DR.be.idx = DR.be.work.parts[DR.be.part].shapes.length - 1; DR.be.node = -1;
            beSave(); renderDollRoom();
        }
        /* ---------- 화면 위 (원본 · 밑그림 · 노드) ---------- */
        let beRefSvg = '';
        window.addEventListener('malang:dollbase', () => { beRefSvg = ''; });   // 🧸 앱 기본몸이 새로 왔어요 (상품 서버)
        function beOverlay() {
            const k = 1 / DR.zoom, B = DR.be;
            let h = '';
            if (B.start) return '';
            if (B.un) { const u = B.un, [x, y] = beA2S(u.x, u.y); h += `<image href="${u.src}" x="${x}" y="${y}" width="${u.w * u.s * DOLL_ART_K}" height="${u.h * u.s * DOLL_ART_K}" opacity="${u.op}" preserveAspectRatio="none" pointer-events="none"/>`; }
            if (B.ref > 0) {
                if (!beRefSvg) beRefSvg = dollSVG(sanitizeDoll({}), { bare: true, pfx: 'beref', noShape: true, bg: false, noInner: true, noShade: true }).replace('<svg ', '<svg x="0" y="0" width="300" height="470" ');
                h += `<g opacity="${B.ref}" pointer-events="none">${beRefSvg}</g>`;
            }
            h += `<line x1="${DOLL_VCX}" y1="0" x2="${DOLL_VCX}" y2="470" stroke="#7C6BFF" stroke-width="${0.8 * k}" stroke-dasharray="${4 * k} ${3 * k}" opacity=".5" pointer-events="none"/>`;
            const S = (x, y) => beA2S(x, y).map(v => dN(v)).join(' ');
            const path = f => { const N = f.nodes; if (!N.length) return ''; let d = `M${S(N[0].x, N[0].y)}`; const sg = (a, b) => ` C${S(a.outX, a.outY)} ${S(b.inX, b.inY)} ${S(b.x, b.y)}`; for (let i = 1; i < N.length; i++) d += sg(N[i - 1], N[i]); return f.closed ? d + sg(N[N.length - 1], N[0]) + 'Z' : d; };
            const x = beCur();
            if (x) {
                beFull(x).forEach((f, fi) => { h += `<path d="${path(f)}" fill="none" stroke="#3d8bff" stroke-width="${1.1 * k}" opacity="${fi ? 0.35 : 0.9}" pointer-events="none"/>`; });
                if (B.tool !== 'pen') {
                    const N = x.nodes, half = x.kind === 'half'; let hh = '';
                    N.forEach((n, i) => {
                        const [ax, ay] = beA2S(n.x, n.y), sz = (i === B.node ? 6 : 4.6) * k;
                        if (i === B.node) [['in', n.inX, n.inY, !(half && i === 0)], ['out', n.outX, n.outY, !(half && i === N.length - 1)]].forEach(([hd, hx, hy, ok]) => {
                            if (!ok || Math.hypot(hx - n.x, hy - n.y) < 0.5) return;
                            const [sx, sy] = beA2S(hx, hy);
                            hh += `<line x1="${ax}" y1="${ay}" x2="${sx}" y2="${sy}" stroke="#7C6BFF" stroke-width="${0.7 * k}" pointer-events="none"/><circle data-bh="${hd}" data-idx="${i}" cx="${sx}" cy="${sy}" r="${3.2 * k}" fill="#fff" stroke="#7C6BFF" stroke-width="${0.9 * k}" style="cursor:move"/>`;
                        });
                        h += `<rect data-bh="anchor" data-idx="${i}" x="${ax - sz / 2}" y="${ay - sz / 2}" width="${sz}" height="${sz}" fill="${i === B.node ? '#7C6BFF' : '#fff'}" stroke="${n.gap ? '#ff4d6d' : '#7C6BFF'}" stroke-width="${0.9 * k}" style="cursor:move"/>`;
                    });
                    h += hh;
                }
            }
            if (B.drawing && B.drawing.nodes.length) {
                const f = { nodes: B.drawing.nodes, closed: false };
                if (B.sym) h += `<path d="${path({ nodes: f.nodes.map(n => Object.assign({}, n, { x: 2 * DOLL_BCX - n.x, inX: 2 * DOLL_BCX - n.inX, outX: 2 * DOLL_BCX - n.outX })), closed: false })}" fill="none" stroke="#ff6b9a" stroke-width="${k}" stroke-dasharray="${4 * k} ${3 * k}" opacity=".6" pointer-events="none"/>`;
                h += `<path d="${path(f)}" fill="none" stroke="#ff6b9a" stroke-width="${1.4 * k}" pointer-events="none"/>` + f.nodes.map(n => { const [ax, ay] = beA2S(n.x, n.y); return `<rect x="${ax - 2 * k}" y="${ay - 2 * k}" width="${4 * k}" height="${4 * k}" fill="#fff" stroke="#ff6b9a" stroke-width="${0.7 * k}" pointer-events="none"/>`; }).join('');
            }
            return h;
        }
        function beHint() {
            const B = DR.be; if (!B || B.start) return '🧸 기본몸 : 어떻게 시작할지 골라 주세요';
            return B.tool === 'pen' ? '🖊️ 펜 : 클릭 = 점 · 끌기 = 곡선 · 첫 점 = 닫힌 모양 · Enter = 열린 선 · 🪞 가운데 줄 → 가운데 줄 = 반쪽만 그려도 돼요'
                : B.tool === 'add' ? '➕ 점 넣기 : 고른 모양의 파란 선 위를 누르면 점이 생겨요'
                : '✒️ 노드 : 선을 누르면 고르기 · 점 · 손잡이 끌기 (손잡이는 따로 · Shift = 일자로) · 선 위 두 번 = 점 넣기 · Delete = 점 지우기 · Space / 가운데 단추 = 이동';
        }
        /* ---------- 누르기 · 끌기 · 놓기 ---------- */
        function beDown(e) {
            const B = DR.be; if (!B || B.start || DR.replay || e.button !== 0 || DR.pan) return;
            const sp = svgPoint(e, document.getElementById('drOverlay')), [axx, ayy] = beS2A(sp[0], sp[1]), p = { x: axx, y: ayy };
            e.preventDefault(); dollActive();
            if (B.tool === 'pen') {
                if (!B.drawing) B.drawing = { nodes: [] };
                const dn = B.drawing.nodes;
                if (dn.length >= 3 && Math.hypot(p.x - dn[0].x, p.y - dn[0].y) < 10 * bePx()) { beFinishPen(true); return; }
                const nn = { x: p.x, y: p.y, inX: p.x, inY: p.y, outX: p.x, outY: p.y };
                dn.push(nn); B.drag = { mode: 'pull', node: nn };
                if (dn.length === 1) renderDollPanel();
                drawOverlay(); return;
            }
            const hd = e.target.dataset && e.target.dataset.bh, x = beCur();
            const now = Date.now(), dbl = B.last && now - B.last.t < 400 && Math.hypot(e.clientX - B.last.x, e.clientY - B.last.y) < 6;
            B.last = dbl ? null : { t: now, x: e.clientX, y: e.clientY };
            if (hd && x) { B.node = +e.target.dataset.idx; dollPush(); B.drag = { mode: hd, x, idx: B.node, moved: false }; renderDollPanel(); drawOverlay(); return; }
            if (x && (B.tool === 'add' || dbl) && beInsert(x, p)) return;
            if (x && beNear(x, p, 12 * bePx())) { B.node = -1; renderDollPanel(); drawOverlay(); return; }
            const hit = beHitAll(p);
            if (hit) { B.part = hit.part; B.idx = hit.idx; B.node = -1; renderDollPanel(); drawOverlay(); return; }
            B.node = -1; renderDollPanel(); drawOverlay();
        }
        window.addEventListener('pointermove', e => {
            const B = DR.be; if (!B || !B.drag) return;
            const sp = svgPoint(e, document.getElementById('drOverlay')), [px, py] = beS2A(sp[0], sp[1]), v = B.drag;
            if (v.mode === 'pull') { const n = v.node; n.outX = px; n.outY = py; n.inX = 2 * n.x - px; n.inY = 2 * n.y - py; drawOverlay(); return; }
            const n = v.x.nodes[v.idx]; v.moved = true;
            if (v.mode === 'anchor') {
                let x = px; if (v.x.kind === 'half' && (v.idx === 0 || v.idx === v.x.nodes.length - 1)) x = DOLL_BCX;   // 반쪽 모양 위 · 아래 끝 = 가운데 줄
                const dx = x - n.x, dy = py - n.y; n.x = x; n.y = py; n.inX += dx; n.inY += dy; n.outX += dx; n.outY += dy;
            } else {
                const o = v.mode === 'in' ? 'out' : 'in';
                n[v.mode + 'X'] = px; n[v.mode + 'Y'] = py;
                if (e.shiftKey) { const L = Math.hypot(n[o + 'X'] - n.x, n[o + 'Y'] - n.y), a = Math.atan2(n.y - py, n.x - px); n[o + 'X'] = n.x + Math.cos(a) * L; n[o + 'Y'] = n.y + Math.sin(a) * L; }   // Shift = 반대쪽도 일자로
            }
            if (!v.raf) v.raf = requestAnimationFrame(() => { v.raf = 0; if (!DR.be) return; beSave(); renderDollStage(); });
        });
        window.addEventListener('pointerup', () => {
            const B = DR.be; if (!B || !B.drag) return;
            const v = B.drag; B.drag = null;
            if (v.mode === 'pull') return;
            if (!v.moved) DR.history.pop(); else { beSave(); renderDollRoom(); }
        });
        function beKey(e) {                                                       // true = 이 키는 틀 그리기가 썼어요
            const B = DR.be; if (!B || B.start) return false;
            if (e.key === 'Enter' && B.drawing) { beFinishPen(false); return true; }
            if (e.key === 'Escape') { B.drawing = null; B.node = -1; drawOverlay(); renderDollPanel(); return true; }
            if ((e.key === 'Delete' || e.key === 'Backspace') && B.node >= 0) { e.preventDefault(); beAct({ be: 'ndel' }); return true; }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (B.drawing) { B.drawing.nodes.pop(); if (!B.drawing.nodes.length) B.drawing = null; drawOverlay(); } else dollUndo(); return true; }
            if (e.ctrlKey || e.metaKey || e.altKey) return false;
            const T = { a: 'node', p: 'pen', '+': 'add', '=': 'add' }[e.key.toLowerCase()];
            if (T) { if (B.drawing) beFinishPen(false); B.tool = T; B.node = -1; renderDollRoom(); return true; }
            return false;
        }
        /* ---------- 오른쪽 칸 ---------- */
        function bePanel() {
            const B = DR.be;
            const rg = (k, l, min, max, st, v, txt) => `<label class="dr-shape"><b>${l}</b><div class="range"><input type="range" min="${min}" max="${max}" step="${st}" value="${v}" data-ber="${k}"><span>${txt}</span></div></label>`;
            if (B.start) {
                const mine = (dollCache.list || []).filter(e => e.doll && e.doll.base && e.id !== DR.editId);
                return grp('✏️ 내 기본몸 만들기', `<p class="dr-note">어떻게 시작할까요? 만든 기본몸은 이 인형돌과 같이 저장돼요.</p>
                    <div class="dr-start"><button type="button" class="chip" data-be="s-app">🧸 앱 기본몸 고치기<small>앱 기본몸의 점을 가져와 고쳐요</small></button>
                    <button type="button" class="chip" data-be="s-blank">✏️ 처음부터 점 찍기<small>백지에서 흐린 앱 기본몸을 보며 그려요</small></button>
                    <button type="button" class="chip" data-be="s-under">🖼 밑그림 깔고 그리기<small>내 그림을 밑에 깔고 따라 그려요</small></button>
                    ${mine.length ? `<b class="dr-sub">내 다른 인형돌의 기본몸 가져오기</b>${mine.slice(0, 12).map(e => `<button type="button" class="chip" data-be="s-copy" data-beid="${e.id}">🧸 ${dollWhen(e.doll, e.time)}</button>`).join('')}` : ''}</div>
                    <div class="chips" style="margin-top:8px"><button type="button" class="chip" data-be="close">← 돌아가기</button></div>`);
            }
            const W = B.work, P = W.parts[B.part], x = beCur(), n = x && B.node >= 0 ? x.nodes[B.node] : null;
            let h = grp('✏️ 내 기본몸 그리기', `<div class="chips">${[['node', '✒️ 노드 A'], ['add', '➕ 점 넣기 +'], ['pen', '🖊️ 펜 P']].map(([t, l]) => `<button type="button" class="chip${B.tool === t ? ' on' : ''}" data-be="tool" data-bet="${t}">${l}</button>`).join('')}<button type="button" class="chip${B.sym ? ' on' : ''}" data-be="sym">🪞 대칭</button></div>
                ${B.drawing ? '<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-be="penend">✔ 열린 선으로 끝내기 (Enter)</button><button type="button" class="chip" data-be="pencancel">✖ 그리던 것 취소</button></div>' : ''}
                <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-daction="undo">↩ 되돌리기</button><button type="button" class="chip" data-daction="redo">↪ 다시</button><button type="button" class="chip" data-be="close">✔ 다 그렸어요</button></div>`);
            h += grp('🧩 부위 (먼저 고르고 그려요)', `<div class="chips">${BE_PARTS.map(([p, l]) => { const c = W.parts[p].shapes.length; return `<button type="button" class="chip${B.part === p ? ' on' : ''}" data-be="part" data-bep="${p}">${l}${c ? ` ${c}` : ''}</button>`; }).join('')}</div>`
                + (P.shapes.length ? `<div class="dr-layers" style="margin-top:6px">${P.shapes.map((s, i) => `<div class="dr-layer${i === B.idx ? ' on' : ''}"><button type="button" class="dr-lname" data-be="pick" data-bei="${i}"><i style="background:${s.fill ? '#fdead9' : '#fff'}"></i>${s.fill ? '모양' : '선'} ${i + 1} <small>${s.nodes.length}점 · ${s.kind === 'half' ? '반쪽+거울' : s.kind === 'pair' ? '🪞 거울' : '한쪽'}</small></button><button type="button" class="dr-li" data-be="sfill" data-bei="${i}" title="칠하기 켜기/끄기">${s.fill ? '🩷' : '〰'}</button><button type="button" class="dr-li" data-be="sdel" data-bei="${i}" title="지우기">✕</button></div>`).join('')}</div>`
                    : '<p class="dr-note">아직 없어요. 🖊️ 펜으로 점을 찍어 그려 보세요. 안 그린 부위는 다 그린 뒤 앱 기본몸으로 보여요.</p>')
);
            if (n) h += grp(`고른 점 #${B.node + 1}`, `<div class="chips"><button type="button" class="chip" data-be="align">〰️ 손잡이 일자로</button><button type="button" class="chip" data-be="corner">📐 손잡이 접기</button><button type="button" class="chip" data-be="pullout">↔ 손잡이 꺼내기</button>
                <button type="button" class="chip" data-be="gap">${n.gap ? '✏️ 다음 구간 선 잇기' : '✂️ 다음 구간 선 없애기'}</button><button type="button" class="chip" data-be="ndel">🗑 점 지우기</button></div>`, '빨간 테두리 점 = 다음 점까지 선이 없어요 (어깨처럼 덮이는 곳)');
            h += grp('🖊 선 굵기', rg('lw', '바깥 선', 1, 20, 0.5, W.lw, W.lw) + rg('iw', '안쪽 선', 1, 16, 0.5, W.iw, W.iw));
            h += grp('👀 겹쳐 보기', rg('ref', '앱 기본몸', 0, 1, 0.05, B.ref, Math.round(B.ref * 100) + '%')
                + (B.un ? rg('uop', '밑그림', 0, 1, 0.05, B.un.op, Math.round(B.un.op * 100) + '%') + rg('us', '크기', 0.05, 6, 0.01, B.un.s, Math.round(B.un.s * 100) + '%') + rg('ux', '가로', -853, 853, 1, B.un.x, B.un.x) + rg('uy', '세로', -1844, 1844, 1, B.un.y, B.un.y)
                    + '<div class="chips"><button type="button" class="chip" data-be="unpick">🖼 다른 밑그림</button><button type="button" class="chip" data-be="undel">🗑 밑그림 빼기</button></div>'
                    : '<div class="chips"><button type="button" class="chip" data-be="unpick">🖼 밑그림 불러오기</button></div>'), '밑그림은 그리는 동안만 보여요 (저장 안 돼요)');
            h += grp('🆕 다시 시작', '<div class="chips"><button type="button" class="chip" data-be="restart">🆕 새로 시작 (3가지)</button><button type="button" class="chip" data-be="appbase">🧸 앱 기본몸으로</button></div>', '되돌리기 (↩) 로 앞의 기본몸에 돌아갈 수 있어요');
            return h;
        }
        function beAct(ds) {
            const B = DR.be; if (!B) return;
            const a = ds.be, W = B.work, P = W && W.parts[B.part], x = beCur(), n = x && B.node >= 0 ? x.nodes[B.node] : null;
            if (a === 'close') { if (B.drawing) beFinishPen(false); beClose(); return; }
            if (a === 's-app') return beStart('app');
            if (a === 's-blank') return beStart('blank');
            if (a === 's-under') return beStart('under');
            if (a === 's-copy') { const e = (dollCache.list || []).find(q => q.id === ds.beid); if (e && e.doll.base) beStart('copy', e.doll.base); return; }
            if (a === 'restart') { if (B.drawing) beFinishPen(false); B.start = true; renderDollRoom(); return; }
            if (a === 'appbase') { dollPush(); DR.doll.base = null; DR.pick = true; dollChanged(); beClose(); return; }
            if (a === 'tool') { if (B.drawing) beFinishPen(false); B.tool = ds.bet; B.node = -1; renderDollRoom(); return; }
            if (a === 'sym') { B.sym = !B.sym; renderDollPanel(); return; }
            if (a === 'penend') { beFinishPen(false); return; }
            if (a === 'pencancel') { B.drawing = null; renderDollRoom(); return; }
            if (a === 'part') { if (B.drawing) beFinishPen(false); B.part = ds.bep; B.idx = -1; B.node = -1; renderDollRoom(); return; }
            if (a === 'pick') { B.idx = +ds.bei; B.node = -1; if (B.tool === 'pen') B.tool = 'node'; renderDollRoom(); return; }
            if (a === 'unpick') { beUnderPick(); return; }
            if (a === 'undel') { B.un = null; if (!B.ref) B.ref = 0.5; renderDollRoom(); return; }
            dollPush();
            if (a === 'sfill') { const s = P.shapes[+ds.bei]; s.fill = !s.fill; if (s.fill && s.kind !== 'half') s.closed = true; }
            else if (a === 'sdel') { P.shapes.splice(+ds.bei, 1); B.idx = -1; B.node = -1; }
            else if (a === 'shade') P.sd = !P.sd;
            else if (n && a === 'align') { const L1 = Math.hypot(n.inX - n.x, n.inY - n.y) || 20, L2 = Math.hypot(n.outX - n.x, n.outY - n.y) || 20, N = x.nodes, p0 = N[(B.node - 1 + N.length) % N.length], p1 = N[(B.node + 1) % N.length]; let ang = Math.atan2(n.outY - n.inY, n.outX - n.inX); if (n.inX === n.outX && n.inY === n.outY) ang = Math.atan2(p1.y - p0.y, p1.x - p0.x); n.inX = n.x - Math.cos(ang) * L1; n.inY = n.y - Math.sin(ang) * L1; n.outX = n.x + Math.cos(ang) * L2; n.outY = n.y + Math.sin(ang) * L2; }
            else if (n && a === 'corner') { n.inX = n.outX = n.x; n.inY = n.outY = n.y; }
            else if (n && a === 'pullout') { const N = x.nodes, p0 = N[(B.node - 1 + N.length) % N.length], p1 = N[(B.node + 1) % N.length]; n.inX = n.x - (p1.x - p0.x) / 6; n.inY = n.y - (p1.y - p0.y) / 6; n.outX = n.x + (p1.x - p0.x) / 6; n.outY = n.y + (p1.y - p0.y) / 6; }
            else if (n && a === 'gap') n.gap = !n.gap;
            else if (n && a === 'ndel') { const half = x.kind === 'half'; if ((half && (B.node === 0 || B.node === x.nodes.length - 1)) || x.nodes.length <= (half ? 3 : 2)) { DR.history.pop(); return; } x.nodes.splice(B.node, 1); B.node = -1; }
            else { DR.history.pop(); return; }
            beSave(); renderDollRoom();
        }
        function beInput(t) {
            const B = DR.be, k = t.dataset.ber, v = parseFloat(t.value), span = t.parentElement.querySelector('span');
            if (k === 'ref') { B.ref = v; span.textContent = Math.round(v * 100) + '%'; drawOverlay(); return; }
            if (B.un && k[0] === 'u') { const key = { uop: 'op', us: 's', ux: 'x', uy: 'y' }[k]; B.un[key] = v; span.textContent = key === 'op' || key === 's' ? Math.round(v * 100) + '%' : v; drawOverlay(); return; }
            if (k === 'lw' || k === 'iw') { if (!t.dataset.pushed) { dollPush(); t.dataset.pushed = 1; } B.work[k] = v; span.textContent = v; beSave(); renderDollStage(); }
        }
        /* ---------- ① 기본몸 칸 : 고르기 (처음 = 백지) ---------- */
        function bePickPanel() {
            const has = !!DR.doll.base, next = `<div class="chips" style="margin-top:8px"><button type="button" class="chip on" onclick="dollGoStep(1)">다음 : ${DOLL_STEPS[1].label} →</button></div>`;
            if (!DR.pick) return `<p class="dr-intro">어떤 기본몸으로 인형돌을 만들까요?</p>` + grp('🧸 기본몸 고르기', `<div class="dr-start"><button type="button" class="chip" data-be="pickapp">🧸 앱 기본몸<small>말랑달콤이 준비한 몸으로 시작해요</small></button>
                <button type="button" class="chip" data-be="open">✏️ 내 기본몸 만들기<small>앱 기본몸을 고치거나 · 처음부터 · 밑그림을 깔고 그려요</small></button></div>`);
            return grp('🧸 기본몸', `<div class="chips"><button type="button" class="chip${has ? '' : ' on'}" data-be="appbase">🧸 앱 기본몸</button>${has ? '<button type="button" class="chip on" data-be="open">✏️ 내 기본몸</button>' : ''}</div>
                <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-be="open">${has ? '✏️ 내 기본몸 고치기' : '✏️ 내 기본몸 만들기'}</button></div>`, '기본몸 = 맨몸 모양 (속옷 · 명암 · 피부색은 다음 단계에서)') + next;
        }

        /* =====================================================================
           📔 일기 페이지와 연결
           ===================================================================== */
        function attachDollToPage(d) {
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요. 인형돌은 내 인형돌 모음에 저장되어 있어요.</span>'); return false; }
            const el = createElementFromData({ type: 'doll', content: d, width: '130px', posX: 90 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            saveData(false);
            return true;
        }

        function setPlacedDoll(el, d) {
            el.dataset.doll = JSON.stringify(d);
            const img = el.querySelector('img');
            if (img) img.src = dollDataUrl(d, { bg: false, crop: true, live: true });
            saveData(false);
        }

        /* 일기 페이지에 붙은 인형 만들기 (elements.js 의 createElementFromData 에서 사용) */
        function buildPlacedDoll(el, content, interactive) {
            const d = sanitizeDoll(content);
            if (!d) {
                const span = document.createElement('span');
                span.style.cssText = 'font-size:45px; display:inline-block;';
                span.textContent = '👧';
                el.appendChild(span);
                return;
            }
            el.dataset.doll = JSON.stringify(d);
            const img = document.createElement('img');
            img.alt = '인형돌';
            img.src = dollDataUrl(d, { bg: false, crop: true, live: true });
            el.appendChild(img);
            if (!el.style.width) el.style.width = '130px';
            if (interactive) {
                el.addEventListener('dblclick', () => openDollQuick(el));
                let lastTap = 0;
                el.addEventListener('touchend', () => { const now = Date.now(); if (now - lastTap < 320) openDollQuick(el); lastTap = now; });
            }
        }

        /* ---------- 두 번 눌러 바로 고치기 ---------- */
        let quickEl = null;
        function openDollQuick(el) {
            ensureDollUI();
            if (document.getElementById('dollQuick').style.display === 'flex') return;
            quickEl = el;
            renderDollQuick();
            openModal('dollQuick');
        }
        function quickDoll() { try { return sanitizeDoll(JSON.parse(quickEl.dataset.doll)); } catch (e) { return null; } }
        function renderDollQuick() {
            const d = quickDoll();
            if (!d) return;
            const ch = (key, opts) => `<div class="chips">${opts.map(([v, l]) => `<button type="button" class="chip${d[key] === v ? ' on' : ''}" data-qk="${key}" data-qv="${v}">${l}</button>`).join('')}</div>`;
            document.getElementById('dollQuickBody').innerHTML =
                `<img class="dq-preview" alt="인형돌 미리보기" src="${dollDataUrl(d, { bg: true, pfx: 'qk', live: true })}">` +
                grp('눈', ch('eyes', [['basic', '기본'], ['sparkle', '반짝'], ['smile', '웃음'], ['wink', '윙크'], ['sleepy', '졸림'], ['heart', '하트']])) +
                grp('입', ch('mouth', [['cat', '고양이'], ['smile', '스마일'], ['open', '활짝'], ['o', '오!'], ['pout', '뽀뽀']])) +
                grp('눈썹', ch('brows', [['basic', '기본'], ['worried', '시무룩'], ['strong', '씩씩'], ['none', '없음']])) +
                grp('움직임', `<div class="chips">${DMV_STYLES.map(([v, l]) => `<button type="button" class="chip${d.motion.s === v ? ' on' : ''}" data-qmove="${v}">${l}</button>`).join('')}${d.motion.k.length >= 2 ? `<button type="button" class="chip${d.motion.s === 'custom' ? ' on' : ''}" data-qmove="custom">✏️ 내가 만든 움직임</button>` : ''}</div>`) +
                grp('그 밖에', `<div class="chips"><button type="button" class="chip${d.blushA > 0 ? ' on' : ''}" data-qblush="1">볼터치</button><button type="button" class="chip${d.flip ? ' on' : ''}" data-qflip="1">↔ 좌우 반전</button></div>`) +
                (d.layers.some(L => L.slot === 'face') ? '<p class="dr-note">직접 그린 얼굴 조각은 그대로 있고, 고른 표정이 함께 보여요.</p>' : '');
        }
        document.addEventListener('click', e => {
            const q = document.getElementById('dollQuick');
            if (!q || q.style.display !== 'flex' || !q.contains(e.target) || !quickEl) return;
            const b = e.target.closest('button');
            if (!b) return;
            const d = quickDoll();
            if (!d) return;
            if (b.dataset.qk) d[b.dataset.qk] = b.dataset.qv;
            else if (b.dataset.qmove) d.motion.s = b.dataset.qmove;
            else if (b.dataset.qblush) d.blushA = d.blushA > 0 ? 0 : 0.55;
            else if (b.dataset.qflip) d.flip = !d.flip;
            else return;
            setPlacedDoll(quickEl, d);
            renderDollQuick();
        });
        function dollQuickToRoom() {
            const d = quickDoll();
            closeModal('dollQuick');
            if (!d) return;
            openDollRoom(null, d, DOLL_LAST);
            DR.attachEl = quickEl;
            DR.dirty = false;
            renderDollPanel();
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-room'] = true;
