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
           👧 내 인형들 창
           ===================================================================== */
        function openDollPicker() {
            ensureDollUI();
            ['serviceModal'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
            renderDollPicker();
            openModal('dollPicker');
        }

        /* 💾 임시보관 · ✅ 완료 · 복제 (도련 12-18 '임시보관은 기기에만 · 수정 가능 / 완성은 드라이브 · 수정 불가 / 복제는 새 인형 취급') :
           - 임시보관 = 이 기기에만 (IndexedDB 'malang-dolldraft' · 인형돌마다 하나 · 만지면 자동으로도) → 드라이브 요청 0 · 카드 = 수정 · 삭제
           - 완료 = 드라이브에 파일 1개 (요청 1번 · 새 이름이라 찾기 없이) → 그 뒤로 고칠 수 없어요 · 카드 = 붙이기 · 본뜨기 · 삭제
           - 본뜨기 (예전 복제 · 12-18) = 완료본을 본떠 새 임시보관 (요청 0 · 원본은 그대로 · 완료하면 새 인형돌) · 로그인 없이 쓰는 중이면 임시보관도 메모리 (dvNoSave) */
        const dollSay = t => { let e = document.getElementById('drSay'); if (!e) { e = document.createElement('div'); e.id = 'drSay'; e.className = 'dr-say'; document.body.appendChild(e); } e.textContent = t; popFor(e, 2400); };   // 💬 잠깐 알림 (js/util.js popFor)
        const DRF = { list: null, mem: new Map(), kv: null };
        const drfDb = () => (window.dvNoSave && dvNoSave()) ? { get: async k => DRF.mem.get(k), put: async (k, v) => { DRF.mem.set(k, v); } } : (DRF.kv || (DRF.kv = idbKV('malang-dolldraft')));
        const drfNewId = () => 'dd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        async function draftList() {
            if (DRF.list) return DRF.list;
            let a = await drfDb().get('list'); a = Array.isArray(a) ? a : [];
            const old = lsGet(DOLL_DRAFT_KEY, null);                                 // 예전 임시 (하나 · localStorage) → 새 임시보관으로 옮기고 지워요
            if (old && old.doll && sanitizeDoll(old.doll)) a.unshift({ id: drfNewId(), doll: old.doll, step: old.step || 0, time: Date.now() });
            try { localStorage.removeItem(DOLL_DRAFT_KEY); } catch (e) {}
            DRF.list = a.filter(x => x && x.id && sanitizeDoll(x.doll));
            if (old) await drfDb().put('list', DRF.list);
            return DRF.list;
        }
        async function draftPut(id, doll, step) {
            const a = await draftList(), i = a.findIndex(x => x.id === id), e = { id, doll: JSON.parse(JSON.stringify(doll)), step, time: Date.now() };
            if (id === DR.draftId && DR.wip) e.wip = JSON.parse(JSON.stringify(DR.wip));   // 💾 기본몸 · 직접 그리기 편집기에서 고치던 것 (적용 전 · 도련 12-18)
            if (i >= 0) a.splice(i, 1); a.unshift(e);
            await drfDb().put('list', a); drfMark(a);
        }
        async function draftDel(id) { const a = await draftList(), i = a.findIndex(x => x.id === id); if (i < 0) return; a.splice(i, 1); await drfDb().put('list', a); drfMark(a); }
        const drfMark = a => { if (window.dwSet) dwSet('dl', a.length ? a[0].time : 0, a.length || undefined); };   // 📍 다른 기기 알림 칸 = 가장 최근 시각 · 개수 (js/tempsave.js)
        if (window.dwProv) dwProv('dl', async () => { const a = await draftList(); return a.length ? [['dl', a[0].time, a.length]] : []; });

        async function renderDollPicker(force) {
            const grid = document.getElementById('dollGrid');
            const where = document.getElementById('dollWhere');
            if (where) where.textContent = dollUseDrive() ? `☁ 완성한 인형돌은 내 드라이브 / ${dollFolderText()} 폴더에 · 임시보관은 이 기기에만 저장돼요` : '🙈 로그인하지 않아서 이 기기에만 저장돼요';
            const drafts = await draftList();
            if (window.dwTell) dwTell('dl', o => '임시보관한 인형돌' + (o.c > 1 ? ` ${o.c}개` : ''));   // 📍 다른 기기 임시보관 (그 기기에서만 · 열 때 한 번)
            const mkCard = (d, i, line, tag, done) => {                       // done = 완성 카드 (글 = 완성 · 사용가능 · 도련 12-18)
                const card = document.createElement('div');
                card.className = 'doll-card' + (tag && !done ? ' is-draft' : '');
                const img = document.createElement('img');
                img.alt = '인형돌'; img.src = dollDataUrl(d, { bg: true, pfx: 'pk' + i, live: true });
                const nm = document.createElement('div'); nm.className = 'doll-card-name'; nm.textContent = line;
                card.append(img, nm);
                if (tag) { const t = document.createElement('div'); t.className = 'doll-card-tag'; t.textContent = tag; card.appendChild(t); }
                const acts = document.createElement('div'); acts.className = 'doll-card-acts';
                const mk = (label, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = label; b.title = title; b.onclick = fn; acts.appendChild(b); };
                card.appendChild(acts);
                return { card, mk };
            };
            const show = (list, msg) => {
                grid.innerHTML = '';
                drafts.forEach((e, i) => {
                    const d = sanitizeDoll(e.doll); if (!d) return;
                    const { card, mk } = mkCard(d, 'd' + i, dollWhen(d, e.time), '작업중 · 사용불가');   // 🧸 꼬리표 = 작업중 (도련 12-19 · 예전 임시보관)
                    mk('이어서 만들기', '이 기기에 임시보관한 인형돌을 이어서 만들어요', () => openDollRoom(e.id, d, e.step, e.wip));   // 단추 = 이어서 만들기 (도련 12-19 · 예전 수정)
                    mk('삭제', '임시보관 지우기', async () => {
                        if (!(await binAsk(dollWhen(d, e.time) + ' 임시보관 인형돌', '이 기기에만 있던 거라 지우면 되살릴 수 없어요'))) return;
                        await draftDel(e.id); renderDollPicker();
                    });
                    grid.appendChild(card);
                });
                (list || []).forEach((ent, i) => {
                    const d = ent.doll;
                    const { card, mk } = mkCard(d, i, dollWhen(d, ent.time) + (d.stats.hard ? ' 🔥' : ''), '완성 · 사용가능', true);   // 도련 12-18 : 임시보관 · 사용불가 자리에 = 완성 · 사용가능   // 🧸 이름 대신 만든 날
                    card.querySelector('.doll-card-name').title = ent.name;
                    mk('스티커', '이 인형돌로 씰스티커를 만들어 서랍에 넣어요', () => dollSeal(d));   // 🏷️ 씰스티커 만들기 (도련 12-19 · 예전 [붙이기] = 다이어리를 펼치면 이 창을 열 수 없었어요 · 포토부스 씰과 같은 길 js/stickermaker.js smAdd)
                    mk('본뜨기', '이 인형돌을 본떠 새 인형돌 만들기 (원본은 그대로)', () => dollCopy(d));
                    mk('삭제', '지우기', async () => {
                        if (!(await binAsk(dollWhen(d, ent.time) + ' 인형돌', '일기에 이미 붙인 인형돌은 그대로 남아요'))) return;   // 🔢 번호 확인 → 바로 영구 삭제 (도련 11-29)
                        try { await deleteDoll(ent.id); } catch (e) { showMsg('⚠ 지우지 못했어요. 인터넷 연결을 확인해 주세요.'); }
                        renderDollPicker();
                    });
                    grid.appendChild(card);
                });
                if (msg) { const box = document.createElement('div'); box.className = 'doll-empty'; box.innerHTML = msg; grid.appendChild(box); return box; }
                if (!drafts.length && !(list || []).length) grid.innerHTML = '<div class="doll-empty">아직 만든 인형돌이 없어요.<br>✏️ 새 인형돌 만들기를 눌러 맨몸 인형돌부터 시작해 보세요!</div>';
            };
            if (!dollCache.list || force) show(null, '☁ 인형돌을 불러오는 중…');
            let list;
            try { list = await keepTrying(() => listDolls(force), { alive: () => ktShown(grid), onTry: n => { show(null, KT_MSG(n)); } }); }
            catch (e) {
                if (!ktShown(grid)) return;
                const box = show(null, '⚠ 인형돌을 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.<br>');
                const r = document.createElement('button'); r.className = 'btn'; r.type = 'button'; r.textContent = '🔄 다시 불러오기'; r.style.margin = '8px auto 0';
                r.onclick = () => renderDollPicker(true);
                box.appendChild(r);
                return;
            }
            show(list);
        }
        /* 본뜨기 (예전 복제) = 완료본을 본떠 새 임시보관 (드라이브 요청 0 · 새 인형돌 취급 : 새 번호 · 만든 시간 처음부터 · 만든 사람 = 지금 나) */
        async function dollCopy(src) {
            const d = dollClone(src); d.name = ''; d.by = ''; d.stats = { ms: 0, hard: (d.layers || []).length > 0, created: Date.now() };
            const id = drfNewId(); await draftPut(id, d, 0);
            openDollRoom(id, d, 0);
            dollSay('이 인형돌을 본떠 새 인형돌을 만들어요 · 마음대로 고쳐 보세요 (원본은 그대로예요)');   // 🪞 본뜨기 (도련 12-18 · 예전 '복제' = 고쳐서 새로 만든다는 게 안 보여서)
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

        /* 💾 임시보관 = 이 기기에만 (요청 0) */
        async function dollKeep(say) {
            const d = sanitizeDoll(DR.doll);
            if (!d) { showMsg('⚠ 인형돌이 너무 커서 저장할 수 없어요.<br>조각 수를 조금 줄여 주세요.'); return false; }
            try { await draftPut(DR.draftId, DR.doll, DR.step); } catch (e) { showMsg('⚠ 이 기기에 임시보관하지 못했어요.'); return false; }
            DR.dirty = false;
            if (say) dollSay('💾 이 기기에 임시보관했어요');
            return true;
        }
        /* ✅ 완료 = 드라이브에 새 파일 1개 (요청 1번) → 그 뒤로 고칠 수 없어요 · 임시보관은 지워요 */
        async function dollFinish() {
            if (DR.saving) return false;
            const d = sanitizeDoll(DR.doll);
            if (!d) { showMsg('⚠ 인형돌이 너무 커서 저장할 수 없어요.<br>조각 수를 조금 줄여 주세요.'); return false; }
            const ok = await showMsg(`<img src="${dollDataUrl(d, { bg: true, pfx: 'fin', crop: false })}" alt="완성할 인형돌" style="display:block;width:140px;margin:0 auto 10px;border-radius:12px;border:2px solid var(--border-color)">이 모습으로 완성할까요?<br><span style="font-size:12px;color:#777;">완성하면 고칠 수 없어요. 바꾸고 싶으면 복제해서 새 인형돌로 만들어요.</span>`, true);
            if (!ok) return false;
            DR.saving = true;
            try {
                d.name = '';                                                           // 🧸 완료 = 늘 새 인형돌 (doll-시각-번호)
                const r = await saveDoll(d, null, { fresh: true, ask: false });
                if (!r) return false;
                await draftDel(DR.draftId);
                DR.dirty = false;
                document.getElementById('dollRoom').style.display = 'none';
                openDollPicker();
                dollSay('✅ 완성했어요 · 내 인형돌 모음에 들어갔어요');
                return true;
            } catch (e) {
                console.error('인형돌 완성 오류:', e);
                showMsg('⚠ 구글 드라이브에 저장하지 못했어요.<br>인터넷 연결을 확인한 뒤 다시 완성해 주세요.<br><span style="font-size:12px;color:#777;">만들던 인형돌은 이 기기에 임시보관돼 있어요.</span>');
                await dollKeep(false);
                return false;
            } finally { DR.saving = false; }
        }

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
            const svg = document.getElementById('drSvg');
            drawOverlay();
        }

        function renderDollRoom() {
            const st = DOLL_STEPS[DR.step];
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
            if (DR.react) return;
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
                    if (Math.max(...xs) - Math.min(...xs) < 12) { DR.history.pop(); undoUi(); showMsg('✂️ 가위는 머리 위를 <b>가로로 쓱</b> 그어 주세요'); drawOverlay(); return; }
                    if (y < 480 && D.hairFront !== 'none') D.bangCut = Math.round(dClamp(y, 260, 1844));
                    else if (D.hairBack !== 'none' && y < dollHairEnd(D)) D.hairCut = Math.round(dClamp(y, 480, 1844));
                    else { DR.history.pop(); undoUi(); drawOverlay(); return; }
                    dollChanged(); renderDollRoom(); return;
                }
                if (['tailor', 'patch', 'grow', 'comb'].includes(T.kind) && !T.moved) DR.history.pop();
                else if (T.kind === 'erase' && !T.hit) DR.history.pop();
                else if (T.kind !== 'tap') dollChanged();
                renderDollRoom(); undoUi();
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
            const ks = path.split('.'), last = ks.pop(), o = ks.reduce((q, k) => q[k], DR.doll);
            if (o[last] !== v) dollPush();                                       // ↩ 쉬움 고르기도 되돌리기 한 칸 (도련 12-19 · 예전 = 기록이 없어서 되돌리기가 안 됐어요)
            o[last] = v;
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
                        <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-dtailor="reset">↺ ${{ top: '상의', bottom: '하의', dress: '원피스', shoes: '신발' }[t]} 처음 모양</button></div>`);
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

        const toolChips = (attr, cur, list) => `<div class="chips">${list.map(([k, l]) => `<button type="button" class="chip${cur === k ? ' on' : ''}" data-${attr}="${k}">${l}</button>`).join('')}</div>`;
        const swD = (attr, cur, list) => `<div class="swatches">${list.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" style="background:${c}" data-${attr}="${c}" aria-label="${c}"></button>`).join('')}<input type="color" value="${cur}" data-${attr}in="1" title="직접 고르기"></div>`;
        const rangeX = (key, min, max, step, v, txt) => `<div class="range"><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-dx="${key}"><span>${txt}</span></div>`;
        const DYE_SW = ['#f5a3c0', '#ff6b8f', '#b49cff', '#a7c7ff', '#8fe0c4', '#ffe08a', '#ffffff', '#2e221f'];
        const PAINT_SW = ['#ffffff', '#ff6b8f', '#ffd1dc', '#ffe08a', '#c9f0d6', '#b9dcff', '#c9b6ff', '#3b3b55', '#f2e3c9', '#e86a5a'];

        /* ---------- 💇 미용실 (③ 헤어) ---------- */
        function salonPanel() {
            const D = DR.doll;
            let h = grp('💇 미용실 <small class="dr-note">고르고 인형돌 머리를 직접 만져요</small>', toolChips('dsalon', DR.salon, [['cut', '✂️ 자르기'], ['grow', '🌱 기르기'], ['comb', '🪮 빗질'], ['dye', '🎨 염색']])
                + `<div class="chips" style="margin-top:6px">${DR.salon ? '<button type="button" class="chip" data-dsalon="off">✋ 손 떼기</button>' : ''}<button type="button" class="chip" data-dsalonreset="1">↺ 처음 머리로</button></div>`,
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
            h += grp('도구', toolChips('ddeco', DR.deco, [['brush', '🖌️ 붓'], ['stamp', '🔖 도장'], ['patch', '🧷 붙이기'], ['erase', '🧽 지우개']]));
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
                    + (old ? `<p class="dr-note">예전 방식 조각 ${old}개는 그대로 보이지만 편집기에서는 고칠 수 없어요.</p>` : '') : '<p class="dr-note">아직 그린 조각이 없어요.</p>');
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
            const w = wipTake('L:' + st.id), wi = w && Array.isArray(w.data) ? w.data.filter(it => it && Array.isArray(it.nodes)) : null;
            DR.wipK = 'L:' + st.id;
            const toB = L => { const m = M(L.slot), tx = L.tx || 0, ty = L.ty || 0, f = (x, y) => [R(m[0] * ((x + tx - X0) / K) + m[2]), R(m[1] * ((y + ty) / K) + m[3])];
                return { slot: L.slot, name: L.name, closed: L.closed, fill: L.fill, stroke: L.stroke, nf: L.nf, ns: L.ns, w: R(L.w / K), op: L.op ?? 1, hidden: L.hidden, lock: L.lock,
                    nodes: L.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1] }; }) }; };
            const fromB = it => { const m = inv(M(it.slot)), f = (x, y) => [R(X0 + (m[0] * x + m[2]) * K), R((m[1] * y + m[3]) * K)];
                const nodes = it.nodes.map(n => { const a = f(n.x, n.y), i = f(n.inX, n.inY), o = f(n.outX, n.outY); return { x: a[0], y: a[1], inX: i[0], inY: i[1], outX: o[0], outY: o[1], smooth: i[0] !== a[0] || i[1] !== a[1] || o[0] !== a[0] || o[1] !== a[1] }; });
                return { slot: slots.includes(it.slot) ? it.slot : st.slot, kind: 'vec', nodes, closed: !!it.closed, fill: it.fill, stroke: it.stroke, nf: !!it.nf, ns: !!it.ns, w: Math.round(it.w * K * 100) / 100, op: it.op ?? 1, tx: 0, ty: 0, name: it.name || '', hidden: !!it.hidden, lock: !!it.lock }; };
            const parts = (DOLL_PARTS[st.id] || []).map(p => { const c = typeof p[3] === 'function' ? p[3](D) : p[3]; return [p[0], p[1], p[2], c, hardStyle(p, c)]; });
            const note = st.id === 'hair' ? '뒷머리는 몸 뒤쪽, 나머지는 얼굴 위쪽에 그려져요.' : st.id === 'face' ? '흰자 → 눈동자 → 동공 → 반짝이 순서로 겹쳐 그리면 예쁜 눈이 돼요.' : '';
            dollBaseEditOpen({ wip: wi ? '1' : '', layers: { step: st.id, title: st.label, slot: st.slot, parts, note, items: wi || edit.map(toB), under: dollUnderUrl(Object.assign({}, D, { layers: D.layers.filter(L => !edit.includes(L)) })), style: parts[0] ? parts[0][4] : null },
                save: items => { const v = (items || []).map(fromB).filter(L => L.nodes.length >= 2); dollPush(); D.layers = D.layers.filter(L => !edit.includes(L)).concat(v); edit = v; dollChanged(); renderDollStage(); wipApplied(); return true; },
                close: wipClosed });
        }

        /* ---------- ⑧ 완성 ---------- */
        function donePanel() {
            const d = DR.doll;
            const nick = d.by || nickGet();                                    // 🪪 만든 사람 = 주민증 닉네임 (고칠 수 없어요 · 불러온 남의 인형은 그 사람 이름 · js/resident.js)
            return `<p class="dr-intro">🎉 인형돌이 완성됐어요!</p>   <!-- 🗑 제작 기록 · 일기에 붙이기 · 사진 · 파일 · 다시보기 · 자랑 카드 영구 삭제 (도련 12-18) -->
                <div class="dr-group"><h4>만든 사람 (닉네임)</h4><p class="dr-record" id="drBy" data-by="${dollText(nick, 12)}">${nick ? dollText(nick, 12) : '닉네임 없음'}</p><p class="dr-note" id="drIdNote">🏛 완성하면 주민센터에서 말랑달콤 주민증 사진으로 사용 할 수 있어요</p></div>
                <div class="dr-end dr-end1"><button type="button" class="dr-go" data-dend="done">✅ 완성</button></div>
                <p class="dr-endt dr-endw">완성 된 인형돌은 고정으로 저장되어 수정불가</p>`;   // ⚠ 눈에 띄게 (도련 12-19 · 예전 두 줄 설명은 뺐어요)   // 그림판처럼 닉네임 아래 (도련 12-18 · 위쪽 저장 단추는 뺐어요 · 💾 임시보관 단추도 뺐어요 = 자동 · 단계 옮길 때 · ✕ · ⏻ 로 저장돼요)
        }
        function afterDonePanel() {
            DR.doll.by = document.getElementById('drBy').dataset.by;        // 🧸 이름 칸 없음 (도련 12-11 · 저장하면 doll-시각-번호)
        }
        function dollStamp() { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`; }
        function downloadBlob(blob, name) {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = name;
            document.body.appendChild(a); a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        }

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
            if (ds.dend) { if (ds.dend === 'keep') dollKeep(true); else dollFinish(); return; }
            if (ds.be) {                                                          // 🧸 기본몸
                if (ds.be === 'open') { beOpen(!!ds.bedirect); return; }
                if (ds.be === 'new') { beOpen(false, true); return; }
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
        });
        document.addEventListener('input', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            dollActive();
            const once = () => { if (DR.gest !== t) { dollPush(); DR.gest = t; } };   // ↩ 슬라이더 · 색 = 끌거나 고르는 한 번이 되돌리기 한 칸 (놓으면 = change 에서 끝)
            if (t.dataset.drange) {
                once();
                const ks = t.dataset.drange.split('.'), last = ks.pop();
                ks.reduce((o, k) => o[k], DR.doll)[last] = parseFloat(t.value);
                t.parentElement.querySelector('span').textContent = fmtVal(t.dataset.fmt, t.value);
                dollChanged(); renderDollStage();
            }
            if (t.dataset.dx) {
                const k = t.dataset.dx, v = parseFloat(t.value), span = t.parentElement.querySelector('span');
                if (k.startsWith('patch-')) {
                    const q = DR.doll.patch[DR.psel]; if (!q) return;
                    once(); q[k.slice(6)] = v; span.textContent = k === 'patch-s' ? Math.round(v * 100) + '%' : v + '°';
                    dollChanged(); renderDollStage();
                } else { DR[k] = v; span.textContent = k === 'ps' ? Math.round(v * 100) + '%' : v; }
            }
            if (t.dataset.dhcin) DR.hcolor = t.value;
            if (t.dataset.dpcin) { DR.pcolor = t.value; if (DR.psel >= 0 && DR.deco === 'patch') { once(); DR.doll.patch[DR.psel].c = t.value; dollChanged(); renderDollStage(); } }
            if (t.dataset.dcolor) { once(); const ks = t.dataset.dcolor.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], DR.doll)[last] = t.value; if (last === 'bgColor') DR.doll.bg = 'color'; dollChanged(); renderDollStage(); }
        });
        document.addEventListener('change', e => {
            const t = e.target, room = document.getElementById('dollRoom');
            if (!room || !room.contains(t)) return;
            DR.gest = null;
            if (t.dataset.dcolor) renderDollPanel();
            if (t.dataset.dcolorpick) renderDollPanel();
        });

        /* =====================================================================
           🧸 기본몸 (① 기본몸 단계 · 도련 12-13 '사용자가 자기 기본몸을 만들어 고르기 · 처음엔 백지 · 속옷 · 명암은 빼고')
           - 처음 = 백지 → 🧸 앱 기본몸 / ✏️ 내 기본몸 만들기
           - ✏️ 내 기본몸 = 🧁 상품공방 기본몸 편집기와 같은 편집기 (도련 12-13 'A' · js/doll-base-edit.js · 쓸 때 읽어요 · 고치기는 도구/AI도구/인형바탕편집/기본몸편집_틀.html → 만들기.py)
           - 기본몸 = DR.doll.base (doll-render.js dollSanBase 모양 · 인형돌과 같이 저장 · 모임터에서도 같은 모양) · 💾 저장 = 인형돌 되돌리기에도 들어가요
           ===================================================================== */
        function beOpen(direct, fresh) {                                         // fresh = ✏️ 내 기본몸 만들기 (내 기본몸이 있어도 시작 고르기부터 · 적용하면 새 몸으로 바뀌어요 · 도련 12-18)                                                // direct = ② 벡터 경로로 변환 : 내 기본몸이 없으면 앱 기본몸 그대로 바로 (시작 고르기 없이)
            const mine = (dollCache.list || []).filter(e => e.doll && e.doll.base).slice(0, 12).map(e => ({ name: dollWhen(e.doll, e.time), base: e.doll.base }));
            const w = wipTake('base'), wb = w && dollSanBase(w.data);
            DR.wipK = 'base';
            dollBaseEditOpen({ base: wb || (fresh ? null : DR.doll.base || (direct ? dollClone(DOLL_BASE) : null)), wip: wb ? (w.all ? 'all' : '1') : '', mine, xf: dollShapeXf(DR.doll),   // 📐 지금 비율로 보이는 모양 그대로 (저장하면 되돌려서 · 비율 슬라이더는 그대로)
                save: b => { const v = dollSanBase(b); if (!v) return false; dollPush(); DR.doll.base = v; DR.pick = true; dollChanged(); renderDollRoom(); wipApplied(); return true; },
                close: wipClosed });
        }
        /* 💾 편집기에서 고치던 것 = 임시보관 (도련 12-18 '이 창에서의 모든 적용은 임시보관 · 자동 임시보관도 · 기본몸을 만들 때도 시간이 오래 걸려 사용자의 노력이에요')
           - ✅ 적용 = 인형돌에 넣고 바로 이 기기에 임시보관 (dollKeep)
           - 적용 전 고치던 것 = 자동 임시보관 (공통 TS.ms · 앱을 내릴 때도 · 고친 게 있을 때만) → 임시보관 카드에 같이 (wip { k, data, all })
           - 앱이 갑자기 꺼졌어도 = 그 인형돌 [수정] → 편집기가 고치던 모습으로 다시 열려요 (적용 전이라 ✕ 닫기 = 적용할지 물어봐요)
           - 편집기를 닫으면 (적용 · 적용 안 하고 닫기 · 그대로) = 고치던 것은 지워요 */
        function wipTake(k) { const w = DR.wip && DR.wip.k === k ? DR.wip : null; return w; }
        function wipApplied() { DR.wip = null; dollKeep(false); }
        function wipClosed() { DR.wipK = ''; const had = !!DR.wip; DR.wip = null; renderDollRoom(); if (had) draftPut(DR.draftId, DR.doll, DR.step).catch(() => {}); }
        function wipResume(w) {
            const i = w.k === 'base' ? 0 : DOLL_STEPS.findIndex(s => 'L:' + s.id === w.k); if (i < 0) { DR.wip = null; return; }
            DR.wip = w; DR.step = i; if (i > 0) DR.mode[DOLL_STEPS[i].id] = 'hard'; else DR.pick = true;
            renderDollRoom(); if (i === 0) beOpen(false); else hardOpen();
        }
        if (window.tsAuto) tsAuto({ dirty: () => !!DR.wipK && !!DR.doll && dollRoomOn() && window.dollBaseEditOn && dollBaseEditOn() && !!(window.dollBaseEditWip && (dollBaseEditWip() || {}).changed),
            save: () => { const r = dollBaseEditWip(); if (!r || !r.changed) return; const s = JSON.stringify(r.data); if (DR.wip && DR.wip.k === DR.wipK && JSON.stringify(DR.wip.data) === s) return;
                DR.wip = { k: DR.wipK, data: r.data, all: !!r.all, at: Date.now() }; return draftPut(DR.draftId, DR.doll, DR.step).catch(() => {}); } });
        /* ---------- ① 기본몸 칸 : 고르기 (처음 = 백지) ---------- */
        function bePickPanel() {
            const has = !!DR.doll.base, next = `<div class="chips" style="margin-top:8px"><button type="button" class="chip on" onclick="dollGoStep(1)">다음 : ${DOLL_STEPS[1].label} →</button></div>`;
            if (!DR.pick) return `<p class="dr-intro">어떤 기본몸으로 인형돌을 만들까요?</p>` + grp('🧸 기본몸 고르기', `<div class="dr-start"><button type="button" class="chip" data-be="pickapp">🧸 앱 기본몸<small>말랑달콤이 준비한 몸으로 시작해요</small></button>
                <button type="button" class="chip" data-be="open">✏️ 내 기본몸 만들기<small>앱 기본몸을 고치거나 · 처음부터 · 밑그림을 깔고 그려요</small></button></div>`);
            return grp('🧸 기본몸', `<div class="chips"><button type="button" class="chip${has ? '' : ' on'}" data-be="appbase">🧸 앱 기본몸</button>${has ? '<button type="button" class="chip" data-be="new" title="마음에 안 들면 새로 만들어요 (적용하면 지금 내 기본몸 대신 · ↩ 로 되돌릴 수 있어요)">✏️ 내 기본몸 만들기</button>' : ''}</div>
                <div class="chips" style="margin-top:6px"><button type="button" class="chip" data-be="open">${has ? '✏️ 내 기본몸 고치기' : '✏️ 내 기본몸 만들기'}</button></div>`, '기본몸 = 맨몸 모양 (속옷 · 명암 · 피부색은 다음 단계에서)') + next;
        }

        /* =====================================================================
           📔 일기 페이지와 연결
           ===================================================================== */
        function attachDollToPage(d) {
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요. 인형돌은 내 인형돌 모음에 저장되어 있어요.</span>'); return false; }
            if (window.pgOtherSay && pgOtherSay()) return;                     // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js · 도련 12-18)
            const el = createElementFromData({ type: 'doll', content: d, width: '130px', posX: 90 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            saveData(false);
            return true;
        }

        /* 🏷️ 완성한 인형돌 → 씰스티커 (도련 12-19 '붙이기보다 씰스티커로 만들어 씰 보관함에 · 다꾸할 때 서랍에서 꺼내 붙여요 · 만드는 팝업창')
             물음 창 (인형돌 그림 · [🏷️ 씰스티커 만들기] [취소]) → 하얀 칼선 (pelBake) → 🗄️ 서랍 🏷️ 씰 보관함 종이 한 장 (smAdd · 포토부스와 같아요) · 누를 때마다 한 장 · 인형돌은 모음에 그대로 */
        async function dollSeal(d) {
            const ok = await showAsk(`<img src="${dollDataUrl(d, { bg: false, pfx: 'seal', crop: true })}" alt="씰스티커로 만들 인형돌" style="display:block;height:190px;margin:0 auto 10px;">🏷️ 이 인형돌로 <b>씰스티커</b>를 만들까요?<br><span style="font-size:12px;color:#777;">🗄️ 서랍의 🏷️ 씰 보관함에 들어가요 · 다꾸할 때 서랍에서 꺼내 붙여요</span>`, '🏷️ 씰스티커 만들기', '취소');
            if (!ok) return;
            const g = window.gaugeWait ? gaugeWait('🏷️ 씰스티커 만드는 중') : null;
            let r = 'fail';
            try { let src = dollDataUrl(d, { bg: false, pfx: 'seal', crop: true }); if (window.pelBake) { try { src = await pelBake(src); } catch (e) {} } r = window.smAdd ? await smAdd(src, 'seal') : 'fail'; }
            catch (e) { r = 'fail'; }
            finally { if (g) g.close(); }
            showMsg(r === 'ok' ? '🏷️ <b>씰스티커</b>로 만들었어요!<br><span style="font-size:12px;color:#777;">🗄️ 서랍의 🏷️ 씰 보관함에 담았어요 · 떼어서 다이어리에 붙여요</span>'
                : '⚠ 씰스티커로 만들지 못했어요.<br><span style="font-size:12px;color:#777;">' + (window.ownErrText && window.smAdd && smAdd.err ? ownErrText(smAdd.err) : '잠시 뒤 다시 해 주세요.') + '</span>');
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
            if (!el.style.width) el.style.width = '130px';   // 🔒 일기에 붙인 인형돌은 고칠 수 없어요 (두 번 눌러 고치기 영구 삭제 · 도련 12-18 '다꾸한 건 수정이 되면 안 돼')
        }


/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-room'] = true;
