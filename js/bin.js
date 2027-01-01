/* 말랑달콤 다이어리 - js/bin.js
   🚛 버리기 = 모두 바로 영구 삭제 (도련 11-29 · 휴지통 없음)
   쓰는 부품 : pref · app · diag · gdown · ledger
   - 버리는 것 모두 같아요 : 상품 (다이어리 · 스티커 · 마테 · 종이 · 소품 · 벽지 · 책상판 · 배경지 · 문구) · 내가 만든 것 (도안 · 인형 · 인형극 · 바인더 · 배경지)
   - 실수가 아닌지 = 🔢 번호 확인 창 binAsk (도련 11-29) : 창이 뜬 때의 시분초 여섯 자리 (예 111245 · 창이 뜬 뒤엔 그대로) 를
     화면 숫자판으로 톡톡 눌러야 [🚛 버리기] 가 켜져요 (📱 패드 · 폰 = 손가락으로 · 💻 키보드 숫자도) → 버리면 되살릴 수 없어요
   - 🚛 상품 = 그 종류 목록 파일 안 🔐 영구삭제 칸에 { u: 번호, at } 한 줄이 영원히 (js/ledger.js GONE_OF · 📒 스티커는 그 종류 목록.json 안 · js/own.js)
       → '목록이 정답' : 받기 · 선물 · 🛟 되살리기 · 기기 맞추기 · 백업 … 상품이 들어오는 길은 모두 목록을 보고 영구삭제 번호는 들이지 않아요
   - 종류마다 BIN_KINDS[k].purge(e) = 그 상품 파일 지우기 (ds js/deskskin.js · bg js/bgown.js · dk js/desk.js · gd js/gdown.js)
   - 👀 구경 중(게스트)도 같은 창 · 같은 영구 삭제 (이 기기 메모리) */

        const BIN_KINDS = Object.assign({}, window.BIN_PRE);                      // 이 파일보다 먼저 읽는 것 (🪑 책상 소품 js/desk.js · ✏️ 문구 js/gdown.js) 은 window.BIN_PRE 에 넣어 둬요

        /* 🚛 영구삭제 칸 : [키 · 게스트 키 · 그 목록 파일] (벽지 · 책상판은 소품 목록 파일 안) */
        const GONE = { dk: ['diary_dk_gone', 'malang_dk_gone', 'dkown'], ds: ['diary_dk_gone', 'malang_dk_gone', 'dkown'], gd: ['diary_gd_gone', 'malang_gd_gone', 'gdown'], bg: ['diary_bg_gone', 'malang_bg_gone', 'bgown'] };
        function goneList(k) { const g = GONE[k], v = g ? prefGet(g[0], g[1]) : null; return Array.isArray(v) ? v.filter(x => x && typeof x.u === 'string') : []; }
        function goneIds(...ks) { const s = new Set(); ks.forEach(k => goneList(k).forEach(x => s.add(x.u))); return s; }
        function goneAdd(k, id) {
            const g = GONE[k]; if (!g || !id) return;
            const L = goneList(k); if (L.some(x => x.u === id)) return;
            L.push({ u: String(id), at: Date.now() }); prefSet(g[0], g[1], L);
            if (window.ledgerMix) ledgerMix(g[0], L);                          // 📒 숨은 장부에도 한 벌 (예전 파일로 바꿔치기해도 · js/drive.js)
        }

        /* 🛟 되살릴 때 (목록 파일이 없어졌으면 영구삭제 칸도 같이 없어졌어요) : 지금 칸 + 백업 속 칸을 합쳐 다시 적고 → 그 번호들 (되살리는 목록에서 빼요) */
        function goneHeal(k) { return new Set(goneList(k).map(x => x.u)); }   // 영구삭제 번호들 (되살리는 목록에서 빼요 · 장부에도 있어요)
        /* 🚛 상품 버리기 : 영구삭제 칸 먼저 (파일을 못 지워 남아도 되살아나지 않아요) → 그 상품 파일 지우기 (📒 스티커는 ownPurge 가 칸까지) */
        async function binAdd(e) {
            const K = BIN_KINDS[e.k]; if (!K || shopTryOn()) return;             // 🏪 시연 중 = 진짜 파일 · 장부는 그대로
            goneAdd(e.k, e.id);
            try { await K.purge(e); } catch (x) { console.warn('🚛 상품 파일 지우기 (번호는 영구삭제 칸에 있어요 · 다음에 앱이 정리)', e.k, x); if (window.diag) diag('goneFile', { k: e.k }); }
        }

        /* 🔢 버리기 번호 확인 창 (도련 11-29 · 버리는 곳 모두 이 창 하나) : name = 버릴 것 이름 (글자 그대로 · 창에서 이스케이프) · extra = 한 줄 더 (html) → true (버리기) / false (취소)
           - 번호 = 창이 뜬 때의 시 · 분 · 초 (여섯 자리 · 그대로) · 화면 숫자판을 눌러 같은 번호가 되면 [🚛 버리기] 가 켜져요
           - 글자판 (input) 을 쓰지 않아요 = 📱 패드 · 폰에서 기기 글자판이 올라와 창을 가리지 않게 · 💻 키보드 숫자 · ⌫ 도 돼요 */
        async function binAsk(name, extra) {
            const d = new Date(), code = [d.getHours(), d.getMinutes(), d.getSeconds()].map(v => String(v).padStart(2, '0')).join('');
            const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'c', '0', 'b'];
            const html = `🚛 <b>${htmlEsc(josa(name, '을', '를'))}</b> 버릴까요?<br><small>버리면 바로 영구 삭제돼요 · 되살릴 수 없어요${extra ? '<br>' + extra : ''}</small>`
                + `<div class="bin-ck"><p>정말 버리려면 이 번호를 눌러 주세요</p><b class="bin-code">${code}</b><div class="bin-in">${'<i></i>'.repeat(6)}</div>`
                + `<div class="bin-pad">${keys.map(k => `<button type="button" data-k="${k}">${k === 'b' ? '⌫' : k === 'c' ? '다시' : k}</button>`).join('')}</div></div>`;
            const a = document.getElementById('customAlertConfirmBtn'), b = document.getElementById('customAlertCancelBtn');
            const oa = a ? a.textContent : '', ob = b ? b.textContent : '';
            let typed = '';
            const paint = () => {
                const box = document.querySelector('#customAlertMsg .bin-ck'); if (!box) return;
                box.querySelectorAll('.bin-in i').forEach((x, i) => { x.textContent = typed[i] || ''; x.classList.toggle('on', i < typed.length); });
                const ok = typed === code; box.classList.toggle('ok', ok); box.classList.toggle('bad', typed.length === 6 && !ok);
                if (a) a.disabled = !ok;
            };
            const press = k => { if (k === 'b') typed = typed.slice(0, -1); else if (k === 'c') typed = ''; else if (typed.length < 6) typed += k; paint(); };
            const onKey = e => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('b'); else return; e.preventDefault(); e.stopPropagation(); };
            if (a) a.textContent = '🚛 버리기'; if (b) b.textContent = '취소';
            const p = showMsg(html, true);
            const box = document.querySelector('#customAlertMsg .bin-ck');
            if (box) { box.querySelector('.bin-pad').onclick = e => { const t = e.target.closest('[data-k]'); if (t) press(t.dataset.k); }; document.addEventListener('keydown', onKey, true); }
            paint();
            try { return !!(await p); }
            finally { document.removeEventListener('keydown', onKey, true); if (a) { a.textContent = oa; a.disabled = false; } if (b) b.textContent = ob; }
        }
        function binTold(again) {
            return showMsg(`🚛 버렸어요.<br><small>영구 삭제되어 되살릴 수 없어요${again ? '<br>' + again : ''}</small>`);
        }
        window.BIN_KINDS = BIN_KINDS; window.binAdd = binAdd; window.binAsk = binAsk; window.binTold = binTold;
        window.goneIds = goneIds; window.goneAdd = goneAdd; window.goneHeal = goneHeal; window.goneList = goneList;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bin'] = true;
