/* 말랑달콤 다이어리 - js/doll-shelf.js
   💾 내 인형 목록 : 임시보관 · 완료 · 본뜨기 · 기본몸 고르기
   쓰는 부품 : doll-room · doll-store · tempsave · keeptry · doll-base-edit · doll-body · doll-panel */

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
            DRF.list = a.filter(x => x && x.id && sanitizeDoll(x.doll));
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

        /* =====================================================================
           🧸 기본몸 (① 기본몸 단계 · 도련 12-13 '사용자가 자기 기본몸을 만들어 고르기 · 처음엔 백지 · 속옷 · 명암은 빼고')
           - 처음 = 백지 → 🧸 앱 기본몸 / ✏️ 내 기본몸 만들기
           - ✏️ 내 기본몸 = 🧁 상품공방 기본몸 편집기와 같은 편집기 (도련 12-13 'A' · js/doll-base-edit.js · 쓸 때 읽어요 · 고치기는 도구/AI도구/인형바탕편집/기본몸편집_틀.html → 만들기.py)
           - 기본몸 = DR.doll.base (doll-body.js dollSanBase 모양 · 인형돌과 같이 저장 · 모임터에서도 같은 모양) · 💾 저장 = 인형돌 되돌리기에도 들어가요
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

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-shelf'] = true;
