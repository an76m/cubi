/* 말랑달콤 다이어리 - js/doll-room.js
   🧸 인형 만들기 방 : 열기 · 닫기 · 단계 · 되돌리기 · 확대
   쓰는 부품 : doll-shelf · doll-body · doll-touch · tempsave · doll-check · settings · doll-render */

/* 👧 인형방 : 맨몸 인형에서 시작해 단계별로 인형 만들기 (쉬움 · 어려움)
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


        /* =====================================================================
           🧸 인형방 상태
           ===================================================================== */
        const DR = {
            doll: null, draftId: null, step: 0, mode: {}, dirty: false, saving: false,
            tool: 'pen', part: null, drawing: null, pressed: null, hover: null, sel: -1, drag: null,
            color: '#ff9fb6', scolor: '#9a4a5e', scAuto: true, nf: false, ns: false, w: 2, op: 1, pat: 'none', patColor: '#ffffff', mirror: true,   // 🎨 벡터 스타일 (채우기 · 선 · 없음 · 두께 · 불투명도 · 도련 12-12)
            node: -1, vdrag: null,                                                           // ✒ 고른 노드 · 끄는 중 (dollcraft dragState)
            zoom: 1, history: [], future: [], lastAct: 0, clothTarget: 'top',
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
                </div>
                <p class="doll-where" id="dollWhere"></p>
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
            </div>`;
            document.body.appendChild(wrap);
            setupDollStage();
            setupEasyTouch();
            window.addEventListener('resize', () => { if (document.getElementById('dollRoom').style.display === 'flex') applyDollZoom(); });
        }

        /* =====================================================================
           🧸 인형방 열기 / 닫기
           ===================================================================== */
        function openDollRoom(draftId, doll, step, wip) {                       // wip = 편집기에서 고치던 것 (적용 전 · 앱이 꺼졌어도 = 편집기를 다시 열어 이어서 · 도련 12-18)                            // 새 인형돌 = (null) · 임시보관 이어서 = (그 번호, 인형, 단계) · 완료본은 열지 않아요 (본뜨기로)
            ensureDollUI();
            DR.draftId = draftId || drfNewId();
            DR.doll = doll ? dollClone(doll) : dollNewMannequin();
            DR.doll.shape = Object.assign({}, DOLL_MANNEQUIN.shape, DR.doll.shape);   // 📐 비율 칸 (없으면 처음 모습)
            DR.doll.face = Object.assign({}, DOLL_MANNEQUIN.face, DR.doll.face);      // 👀 눈 · 눈썹 · 입 세부 칸
            DR.step = step != null ? Math.max(0, Math.min(DOLL_LAST, step)) : 0;
            DR.mode = {}; DR.history = []; DR.future = []; DR.dirty = false; DR.wip = null; DR.wipK = '';
            DR.lastAct = Date.now(); DR.zoom = 1; DR.panX = DR.panY = 0; DR.pick = !!doll;   // 🧸 새 인형돌 = 기본몸부터 (백지)
            closeModal('dollPicker');
            document.getElementById('dollRoom').style.display = 'flex';
            renderDollRoom();
            applyDollZoom();
            if (wip && wip.k && wip.data) wipResume(wip);
        }
        async function closeDollRoom(off) {                                       // 닫으면 만진 것은 이 기기에 임시보관 (묻지 않아요 · 드라이브 요청 없음) · off = ⏻ 전원 (js/roomexit.js · 모음 창 없이 닫기만 · 도련 12-18)
            const has = DR.dirty || (await draftList()).some(x => x.id === DR.draftId);   // 🧸 미완성 인형돌이 있어요 (만진 것 · 이미 임시보관한 것) · 손대지 않은 새 인형돌 = 묻지 않고 그냥 닫아요
            if (has && window.tsClose && !(await tsClose({ title: DOLL_ONE, dirty: () => true, save: () => DR.dirty ? dollKeep(false) : true }))) return false;   // 💬 [확인] 하나 = 이 기기에 임시보관하고 닫아요 · 버튼 없이 창이 닫히면 = 닫지 않아요 (⏻ 전원도 멈춰요 · 그림판과 같아요 · 도련 12-19)
            document.getElementById('dollRoom').style.display = 'none';
            if (!off) openDollPicker();                                          // 닫으면 내 인형돌 모음으로 (방금 임시보관한 카드가 보여요)
            return true;
        }
        const DOLL_ONE = '🧸 미완성 인형돌은 이 기기에서만 이어서 작업가능';   // ✕ · ⏻ 닫기 물음 (도련 12-19)
        const dollRoomOn = () => { const e = document.getElementById('dollRoom'); return !!e && e.style.display === 'flex'; };
        window.closeDollRoom = closeDollRoom; window.dollRoomOn = dollRoomOn;

        /* 활동 시간 기록 (1분 넘게 손을 놓은 시간은 빼고 셈) */
        function dollActive() {
            const now = Date.now();
            if (DR.doll && now - DR.lastAct < 60000) DR.doll.stats.ms += now - DR.lastAct;
            DR.lastAct = now;
        }
        function dollChanged() {
            DR.dirty = true; DR.tick = (DR.tick || 0) + 1;
            DR.doll.stats.hard = DR.doll.layers.length > 0;
        }
        /* ⏱ 자동 임시보관 = 공통 (js/tempsave.js TS.ms · 앱을 내릴 때도 · 바뀐 게 있을 때만 · 이 기기에만 · 다이어리 · 그림판과 같아요 · 도련 12-18 · 예전 = 만질 때마다 0.7초 뒤) */
        if (window.tsAuto) tsAuto({ dirty: () => DR.dirty && !DR.saving && !!DR.doll && dollRoomOn(), save: () => { const id = DR.draftId, t = DR.tick; return draftPut(id, DR.doll, DR.step).then(() => { if (DR.draftId === id && DR.tick === t) DR.dirty = false; }).catch(() => {}); } });
        /* 되돌리기 : 인형 전체(제작 기록 빼고)를 찍어 둬요 */
        const dollSnap = () => JSON.stringify(Object.assign({}, DR.doll, { stats: undefined }));
        function dollRestore(t) { const o = JSON.parse(t); Object.keys(o).forEach(k => { DR.doll[k] = o[k]; }); DR.psel = -1; dollChanged(); renderDollRoom(); }
        function dollPush() { DR.history.push(dollSnap()); if (DR.history.length > 80) DR.history.shift(); DR.future = []; undoUi(); }
        function undoUi() { const u = document.getElementById('drUndo'), r = document.getElementById('drRedo'); if (u) u.disabled = !DR.history.length; if (r) r.disabled = !DR.future.length; }   // 할 게 없으면 흐리게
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
            drawOverlay();
        }
        function renderDollRoom() {
            document.getElementById('drSteps').innerHTML = DOLL_STEPS.map((s, i) => `<button type="button" class="dr-step${i === DR.step ? ' on' : ''}${i < DR.step ? ' passed' : ''}" onclick="dollGoStep(${i - DR.step})">${s.label}</button>`).join('')
                + '<span class="dr-undo"><button type="button" class="dr-step" id="drUndo" onclick="dollUndo()" title="공방 전체 · 마지막에 바꾼 것 하나 (Ctrl+Z)">↩ 되돌리기</button><button type="button" class="dr-step" id="drRedo" onclick="dollRedo()" title="되돌린 것 다시">↪ 다시</button></span>';   // ↩ ↪ = 공방 전체라 위쪽 단계 줄 오른쪽 끝에 하나만 (도련 12-19 · 예전 = 칸마다 '도우미' · 재단 · 미용실 · 옷 꾸미기 아래)
            undoUi();
            const c = dollCounts(DR.doll);
            document.getElementById('drStats').textContent = `⏱ ${dollTimeText(DR.doll.stats.ms)} · 🧩 조각 ${c.pieces} · 📍 점 ${c.pts}${c.pieces ? ' · 🔥 어려움' : ''}`;
            document.getElementById('drHint').textContent = isHardStep() ? '🔥 직접 그리기 = 오른쪽 ✏️ 벡터 편집기 열기' : easyHint();
            document.getElementById('drOverlay').style.pointerEvents = easyTouch() ? 'auto' : 'none';
            renderDollStage();
            renderDollPanel();
        }
        function dollGoStep(delta) {
            if (DOLL_STEPS[DR.step].id === 'base' && delta > 0) DR.pick = true;      // 안 고르고 넘어가면 = 앱 기본몸
            DR.step = Math.max(0, Math.min(DOLL_LAST, DR.step + delta));
            DR.psel = -1; DR.salon = null;
            renderDollRoom();
            if (DR.dirty) dollKeep(false);                                       // 💾 단계를 옮길 때 = 만진 게 있으면 바로 이 기기에 임시보관 (한 과정을 마치고 넘어가는 때 · 구경만 = 저장 안 해요 · 도련 12-18 · 예전 = 단계만 옮겨도 '바뀜')
        }
        const isHardStep = () => { const s = DOLL_STEPS[DR.step]; return !!(s.hard && DR.mode[s.id] === 'hard'); };
        /* 쉬움에서 인형을 직접 만지는 단계 (💇 미용실 도구를 골랐을 때 · 🖌️ 옷 꾸미기) */
        const easyTouch = () => !isHardStep() && ((DOLL_STEPS[DR.step].id === 'hair' && !!DR.salon) || DOLL_STEPS[DR.step].id === 'deco');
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

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-room'] = true;
