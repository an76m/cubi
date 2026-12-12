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
            { id: 'deco',   label: '⑦ 옷 꾸미기', hard: true, slot: 'deco' },   // 🔥 옷 위 조각 (12-13)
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
            deco:   [['장식', 'deco', 'pen', '#ff6b8f'], ['무늬 선', 'deco', 'line', '#5a3d3d'], ['반짝이', 'deco', 'pen', '#ffffff'], ['스티커', 'deco', 'pen', '#ffe08a']],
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
            DR.mode = {}; DR.history = []; DR.future = []; DR.dirty = !!doll;
            DR.lastAct = Date.now(); DR.zoom = 1; DR.panX = DR.panY = 0; DR.pick = !!(ent || doll);   // 🧸 새 인형돌 = 기본몸부터 (백지)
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
        function dollRestore(t) { const o = JSON.parse(t); Object.keys(o).forEach(k => { DR.doll[k] = o[k]; }); DR.psel = -1; dollChanged(); renderDollRoom(); }
        function dollPush() { DR.history.push(dollSnap()); if (DR.history.length > 80) DR.history.shift(); DR.future = []; }
        function dollUndo() {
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
            const still = easyTouch() || !!DR.touch || !!DR.drag;          // 만지는 중엔 가만히
            const sid = DOLL_STEPS[DR.step].id, isBase = sid === 'base', bare = sid === 'skin' || isBase;   // 🧍 체형·피부 = 몸 · 피부만 (12-12 · 속옷 그림은 12-13 영구삭제) · 🧸 기본몸 = 몸만 (명암 없이 · 12-13)
            let D = DR.react && !bare ? Object.assign({}, DR.doll, { eyes: 'smile', mouth: 'open' }) : DR.doll;
            if (isBase) D = Object.assign({}, D, { lineColor: DOLL_MANNEQUIN.lineColor, lineW: DOLL_MANNEQUIN.lineW, skin: DOLL_MANNEQUIN.skin });   // 기본몸 = 피부 · 선 처음 그대로
            if (isBase && !DR.pick) D = Object.assign({}, D, { base: { lw: 3, iw: 3, parts: {} } });   // 처음 = 백지
            if (bare) D = Object.assign({}, D, { hairBack: 'none', hairFront: 'none', top: 'none', bottom: 'none', dress: 'none', shoes: 'none', acc: {}, layers: [], paint: [], patch: [], hairPaint: [] });
            host.innerHTML = dollSVG(D, { bg: true, pfx: 'rm', attrs: 'id="drSvg"', live: !still, hop: DR.react && !bare, noShape: easyTouch() || isBase, bare, baseEdit: isBase, noShade: isBase });   // 📐 직접 그리기 · 손잡이 (재단 · 붙이기) 는 처음 비율 위에서 (좌표가 맞게)
            const svg = document.getElementById('drSvg');
            drawOverlay();
        }

        function renderDollRoom() {
            const st = DOLL_STEPS[DR.step];
            document.getElementById('drSteps').innerHTML = DOLL_STEPS.map((s, i) => `<button type="button" class="dr-step${i === DR.step ? ' on' : ''}${i < DR.step ? ' passed' : ''}" onclick="dollGoStep(${i - DR.step})">${s.label}</button>`).join('');
            const c = dollCounts(DR.doll);
            document.getElementById('drStats').textContent = `⏱ ${dollTimeText(DR.doll.stats.ms)} · 🧩 조각 ${c.pieces} · 📍 점 ${c.pts}${c.pieces ? ' · 🔥 어려움' : ''}`;
            document.getElementById('drHint').textContent = isHardStep() ? '🔥 직접 그리기 = 오른쪽 ✏️ 벡터 편집기 열기' : easyHint();
            document.getElementById('drOverlay').style.pointerEvents = easyTouch() ? 'auto' : 'none';
            renderDollStage();
            renderDollPanel();
        }

        function dollGoStep(delta) {
            stopDollReplay();
            if (DOLL_STEPS[DR.step].id === 'base' && delta > 0) DR.pick = true;      // 안 고르고 넘어가면 = 앱 기본몸
            DR.step = Math.max(0, Math.min(DOLL_LAST, DR.step + delta));
            DR.psel = -1; DR.salon = null;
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
            let h = '';
            const k = 1 / DR.zoom;
            if (!isHardStep()) h += easyOverlay(k);
            ov.innerHTML = h;
        }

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
        function setupDollStage() {                                              // ⌨ 인형돌 칸 키 (✋ Space = 화면 이동 · Ctrl+Z = 되돌리기 · 🔥 직접 그리기는 ✏️ 벡터 편집기 = js/doll-base-edit.js)
            document.addEventListener('keydown', e => {
                if (document.getElementById('dollRoom').style.display !== 'flex' || document.querySelector('.dbe-box')) return;
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
                if (e.code === 'Space') { e.preventDefault(); if (!DR.space) { DR.space = true; document.getElementById('drStage').style.cursor = 'grab'; } return; }   // ✋ dollcraft
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); dollUndo(); }
            });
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
            if (st.id === 'base') { P.innerHTML = bePickPanel(); return; }   // 🧸 기본몸
            switch (st.id) {
                case 'skin':
                    h += `<p class="dr-intro">맨몸 인형돌에서 시작해요. 피부색부터 골라 주세요.</p>`;
                    h += grp('피부색', colorsD('skin', SKIN_SW), '첫 번째 색이 기본 피부색이에요.');
                    h += grp('✏️ 선화', `<b class="dr-sub">외곽선 색상</b>${colorsD('lineColor', ['#764e47', '#4a2e2b', '#2e221f', '#8a5a3c', '#c26a7a'])}<label class="dr-shape"><b>선 두께</b>${rangeD('lineW', 1, 6, 0.2, 'px')}</label>`, '첫 번째 색 · 3.2px = 처음 모습');   // ✏️ dollcraft 선화 (음영은 뺐어요 · 도련 12-12)
                    h += grp('배경 색', colorsD('bgColor', ['#ffffff', '#fff0f5', '#fdf3e7', '#eef7ff', '#effaf3', '#f4efff']), '오른쪽 끝 = 직접 고르기 · 처음 = 흰색');   // 🎨 (도련 12-12 · 무늬 배경 대신 색)
                    {   /* 📐 얼굴 · 몸 비율 (도련 12-12 · js/doll-render.js DOLL_SHAPE 범위 · 1.00 = 처음 모습) */
                        const R = (k, l, f) => `<label class="dr-shape"><b>${l}</b>${rangeD('shape.' + k, DOLL_SHAPE[k][0], DOLL_SHAPE[k][1], k === 'earY' || k === 'earGap' ? 2 : 0.01, f || 'x')}</label>`;
                        h += grp('📐 얼굴 형태', R('head', '머리 크기') + R('faceW', '얼굴 너비') + R('earS', '귀 크기') + R('earY', '귀 위치', 'ear') + R('earGap', '귀 간격', 'ear'));
                        h += grp('📐 몸 비율', R('tall', '키') + R('arm', '팔 길이') + R('leg', '다리 길이') + R('fat', '🍙 체형 (마름 ↔ 통통)')
                            + `<div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dshapereset="1">↺ 처음 비율</button></div>`);
                        h += grp('✒️ 몸 점 고치기', `<p class="dr-note">이 몸은 위 슬라이더로 바뀌어요. 점을 직접 고치려면 아래 단추를 눌러요. 지금 비율로 보이는 모양 그대로 열리고, 고친 뒤에도 슬라이더는 그대로 같이 움직여요.</p>
                            <div class="chips"><button type="button" class="chip on" data-be="open" data-bedirect="1">✒️ 벡터 경로로 변환 (편집 가능)</button></div>`);   // 🧸 dollcraft '쉬움 모드 파츠 → 벡터 경로로 변환' (도련 12-13) = ✏️ 내 기본몸 편집기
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
            if (DOLL_EASY_STEP[st.id]) h += grp('✒️ 쉬움 → 어려움', `<p class="dr-note">이 단계 요소는 위에서 고른 모양으로 만들어져요. 점을 직접 고치려면 아래 단추로 편집 가능한 벡터 조각으로 바꿔요. 바꾼 요소는 🔥 어려움 조각이 되고 쉬움 고르기는 비워져요.</p>
                <div class="chips"><button type="button" class="chip on" data-deasy="vec">✒️ 벡터 경로로 변환 (편집 가능)</button></div>`);   // dollcraft '쉬움 모드 파츠 → 벡터 경로로 변환' (도련 12-13)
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
                D.top === 'none' && D.bottom === 'none' && D.dress === 'none' ? '옷 위에만 칠해져요. ⑥ 옷에서 먼저 옷을 골라 보세요.' : '');
            return h;
        }

        /* ---------- 어려움 패널 ---------- */
        /* 🔥 어려움 (직접 그리기) = ✏️ 벡터 편집기 (도련 12-13 '편집기 하나로' · 🧁 상품공방 · ✏️ 내 기본몸과 같은 편집기 · js/doll-base-edit.js)
           - 이 단계 벡터 조각 (kind vec · 이 단계 칸) 을 바탕 칸 (853 × 1844) 으로 · 📐 비율 그대로 보이게 (dollShapeXf slot) → 💾 저장하면 되돌려서 조각으로
           - 밑에 = 지금 인형돌 (이 단계 조각만 빼고) · 부품 = DOLL_PARTS (추천 색 · 스타일 = 예전 pickPart 그대로) */
        const hardSlots = st => st.id === 'hair' ? ['back', 'hair'] : [st.slot];
        function hardPanel(st) {
            const mine = DR.doll.layers.filter(L => hardSlots(st).includes(L.slot)), old = mine.filter(L => L.kind !== 'vec').length;
            return grp('🔥 직접 그리기', `<p class="dr-note">벡터 편집기에서 그려요 (선택 · 점 수정 · 점 찍기 · 곡선 · 타원 · 사각 · 대칭 · 밑그림 → 벡터). 지금 인형돌이 밑에 깔려요.</p>
                <div class="chips"><button type="button" class="chip on" data-dhard="open">✏️ 벡터 편집기 열기</button></div>`)
                + grp(`이 단계 조각 (${mine.length})`, mine.length ? `<div class="dr-layers">${mine.slice().reverse().map(L => `<div class="dr-layer${L.hidden ? ' off' : ''}"><span class="dr-lname"><i style="background:${L.nf ? L.stroke : L.fill}"></i>${htmlEsc(L.name || '조각')}</span></div>`).join('')}</div>`
                    + (old ? `<p class="dr-note">예전 방식 조각 ${old}개는 그대로 보이지만 편집기에서는 고칠 수 없어요.</p>` : '') : '<p class="dr-note">아직 그린 조각이 없어요.</p>')
                + grp('도우미', '<div class="chips"><button type="button" class="chip" data-daction="undo">↩ 되돌리기</button><button type="button" class="chip" data-daction="redo">↪ 다시</button></div>');
        }
        function hardStyle(p, c) {                                                // 부품 추천 스타일 (바탕 칸 굵기) · 칠한 조각 = 진한 테두리 · 선 = 그 색 · 붓 = 선 없는 연한 조각
            const K = DOLL_ART_K, r = v => Math.round(v / K * 10) / 10;
            if (p[2] === 'line') return { fill: c, stroke: c, nf: true, ns: false, w: r(p[0] === '하이라이트' ? 3 : 2.2), op: 1 };
            if (p[2] === 'brush') return { fill: c, stroke: c, nf: false, ns: true, w: r(1), op: p[0] === '점·주근깨' ? 0.7 : 0.45 };
            return { fill: c, stroke: dDark(c, 0.38), nf: false, ns: false, w: r(1.8), op: p[0] === '반짝이' ? 0.95 : 1 };
        }
        const dollUnderUrl = D => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dollSVG(D, { bg: false, pfx: 'dbeu' })
            .replace(/<svg([^>]*?)viewBox="[^"]*"/, (m, a) => `<svg${a} width="853" height="1844" viewBox="${DOLL_ART_X} 0 ${853 * DOLL_ART_K} ${1844 * DOLL_ART_K}"`));   // 🖼 인형돌 → 바탕 칸 그림
        function easyToVec() {                                                    // ✒️ 쉬움 요소 → 🔥 어려움 벡터 조각 (doll-render.js dollEasyVec) → 벡터 편집기
            const st = DOLL_STEPS[DR.step], list = DOLL_EASY_STEP[st.id] || [], D = DR.doll;
            const add = list.flatMap(([k, slot, name]) => dollEasyVec(D, k, slot, name));
            if (!add.length) { document.getElementById('drHint').textContent = '✒️ 바꿀 요소가 없어요 · 위에서 먼저 골라 보세요'; return; }
            dollPush(); D.layers.push(...add); list.forEach(q => q[3](D));
            DR.mode[st.id] = 'hard'; dollChanged(); renderDollRoom();
            hardOpen();
        }
        function hardOpen() {
            const st = DOLL_STEPS[DR.step], slots = hardSlots(st), D = DR.doll, K = DOLL_ART_K, X0 = DOLL_ART_X, XF = dollShapeXf(D);
            const M = slot => (XF && XF.slot[slot]) || [1, 1, 0, 0], inv = m => [1 / m[0], 1 / m[1], -m[2] / m[0], -m[3] / m[1]], R = v => Math.round(v * 10) / 10;
            let edit = D.layers.filter(L => L.kind === 'vec' && slots.includes(L.slot));
            const toB = L => { const m = M(L.slot), tx = L.tx || 0, ty = L.ty || 0, f = (x, y) => [R(m[0] * ((x + tx - X0) / K) + m[2]), R(m[1] * ((y + ty) / K) + m[3])];
                return { slot: L.slot, name: L.name, closed: L.closed, fill: L.fill, stroke: L.stroke, nf: L.nf, ns: L.ns, w: R(L.w / K), op: L.op ?? 1, hidden: L.hidden, lock: L.lock,
                    nodes: L.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1] }; }) }; };
            const fromB = it => { const m = inv(M(it.slot)), f = (x, y) => [R(X0 + (m[0] * x + m[2]) * K), R((m[1] * y + m[3]) * K)];
                const nodes = it.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1], smooth: i[0] !== a[0] || i[1] !== a[1] || o[0] !== a[0] || o[1] !== a[1] }; });
                return { slot: slots.includes(it.slot) ? it.slot : st.slot, kind: 'vec', nodes, closed: !!it.closed, fill: it.fill, stroke: it.stroke, nf: !!it.nf, ns: !!it.ns, w: Math.round(it.w * K * 100) / 100, op: it.op ?? 1, tx: 0, ty: 0, name: it.name || '', hidden: !!it.hidden, lock: !!it.lock }; };
            const parts = (DOLL_PARTS[st.id] || []).map(p => { const c = typeof p[3] === 'function' ? p[3](D) : p[3]; return [p[0], p[1], p[2], c, hardStyle(p, c)]; });
            const note = st.id === 'hair' ? '뒷머리는 몸 뒤쪽, 나머지는 얼굴 위쪽에 그려져요.' : st.id === 'face' ? '흰자 → 눈동자 → 동공 → 반짝이 순서로 겹쳐 그리면 예쁜 눈이 돼요.' : '';
            dollBaseEditOpen({ layers: { step: st.id, title: st.label, slot: st.slot, parts, note, items: edit.map(toB), under: dollUnderUrl(Object.assign({}, D, { layers: D.layers.filter(L => !edit.includes(L)) })), style: parts[0] ? parts[0][4] : null },
                save: items => { const v = (items || []).map(fromB).filter(L => L.nodes.length >= 2); dollPush(); D.layers = D.layers.filter(L => !edit.includes(L)).concat(v); edit = v; dollChanged(); renderDollStage(); return true; },
                close: () => renderDollRoom() });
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
            step(['skin']);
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
                if (ds.be === 'open') { beOpen(!!ds.bedirect); return; }
                if (ds.be === 'appbase' || ds.be === 'pickapp') { if (DR.doll.base) { dollPush(); DR.doll.base = null; dollChanged(); } DR.pick = true; renderDollRoom(); return; }
                return;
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
                DR.mode[DOLL_STEPS[DR.step].id] = ds.dmode;
                renderDollRoom(); return;
            }
            if (ds.dhard) { hardOpen(); return; }
            if (ds.deasy) { easyToVec(); return; }                                    // 🔥 ✏️ 벡터 편집기
            if (ds.daction === 'undo') { dollUndo(); return; }
            if (ds.daction === 'redo') { dollRedo(); return; }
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
        document.addEventListener('input', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            dollActive();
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
        });
        document.addEventListener('change', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            if (t.dataset.dcolor) renderDollPanel();
            if (t.dataset.dcolorpick) renderDollPanel();
        });

        /* =====================================================================
           🧸 기본몸 (① 기본몸 단계 · 도련 12-13 '사용자가 자기 기본몸을 만들어 고르기 · 처음엔 백지 · 속옷 · 명암은 빼고')
           - 처음 = 백지 → 🧸 앱 기본몸 / ✏️ 내 기본몸 만들기
           - ✏️ 내 기본몸 = 🧁 상품공방 기본몸 편집기와 같은 편집기 (도련 12-13 'A' · js/doll-base-edit.js · 쓸 때 읽어요 · 고치기는 도구/AI도구/인형바탕편집/기본몸편집_틀.html → 만들기.py)
           - 기본몸 = DR.doll.base (doll-render.js dollSanBase 모양 · 인형돌과 같이 저장 · 모임터에서도 같은 모양) · 💾 저장 = 인형돌 되돌리기에도 들어가요
           ===================================================================== */
        function beOpen(direct) {                                                // direct = ② 벡터 경로로 변환 : 내 기본몸이 없으면 앱 기본몸 그대로 바로 (시작 고르기 없이)
            const mine = (dollCache.list || []).filter(e => e.doll && e.doll.base && e.id !== DR.editId).slice(0, 12).map(e => ({ name: dollWhen(e.doll, e.time), base: e.doll.base }));
            dollBaseEditOpen({ base: DR.doll.base || (direct ? dollClone(DOLL_BASE) : null), mine, xf: dollShapeXf(DR.doll),   // 📐 지금 비율로 보이는 모양 그대로 (저장하면 되돌려서 · 비율 슬라이더는 그대로)
                save: b => { const v = dollSanBase(b); if (!v) return false; dollPush(); DR.doll.base = v; DR.pick = true; dollChanged(); renderDollRoom(); return true; },
                close: () => renderDollRoom() });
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
