/* 말랑달콤 다이어리 - js/deskfn.js
   🔗 소품에 기능 연결 : 무엇을 넣을 수 있나 · 연결 창 · 누르면 열기
   쓰는 부품 : deskdrawer · deskitem · deskbag · deskedit · settings · pref · deskown */

        /* josa = 🧰 js/util.js */

        /* 🔗 소품 ↔ 기능 : [기능, 이름, 하단 메뉴 버튼(없으면 바로 열기), 표시] · 처음 연결 (도련 10-27 · 바꿀 수 있어요) */
        const DK_FNS = [['skin', '다이어리', 'tb-skin', '📔'], ['sticker', '스티커', 'tb-sticker', '⭐'], ['gd', '문구함', 'tb-gd', '🗄️'], ['pc', '펜꽂이', '', '✏️'], ['cafe', '카페', '', '☕'], ['set', '설정', '', '⚙️'],
            ['shop', '기본상품점', '', '🏪'], ['edit', '책상 꾸미기', '', '🛠']];   // 📦 소품함은 기능에서 뺐어요 (도련 10-28 : 소품을 내놓고 넣는 건 🛠 책상 꾸미기 안에서만 → 작업대 📦 소품함)
        const DK_FN_KEY = 'diary_desk_fn', DK_FN_LOCAL = 'malang_desk_fn';
        /* 🪟 누르면 열리는 창 = 기능 + 상품 창 한 목록 (도련 10-30 : 모든 창이 🔗 기능 연결 목록에) · [id, 이름, 하단 메뉴 버튼, 아이콘, 묶음 'fn' | 'h']
           상품 창 id = 'h:' + 종류 (h:seal …) · 저장 : 소품 전체 = diary_desk_fn {창: 소품} · 👆 칸 = diary_desk_home {소품: [{k: 창, r, tag}]} · 한 창 = 한 자리 */
        const DK_HIC = { seal: '🏷️', piece: '🧩', paper: '📄', tape: '🎀', tk: '🧻', leaf: '📃', memo: '📝', gd: '✂️', tool: '📔', bg: '🌈', desk: '🪑' };
        /* 🧺 넣을 수 있는 소품만 (도련 11-01 · 현실처럼) : 통 = ✏️ 문구함 · 바구니 · 책 상자 · 파일꽂이 = 📔 다이어리 · 서랍장 = 칸마다 문구함 · 다이어리 · 스티커 한 종류(씰스티커 · 마스킹테이프 …) 중 하나 (도련 11-01)
           나머지 소품(인형 · 시계 · 스탠드 · 게시판 · 사진 · 벽 선반 · 받침대 …) = 연결 없음 · 한 창 = 한 자리 (다른 곳에 넣으면 옮겨요)
           서랍 칸 = 소품 그림 % [왼 · 위 · 오른 · 아래] 미리 정해 둠 (다꾸러가 그리지 않아요) · 새 소품 = 종류(kind)만 맞으면 저절로 · 서랍장 그림이 새로 생기면 칸 자리만 더해요 */
        const DK_FN_OK = ['skin', 'sticker', 'gd', 'pc'];   // ✏️ pc = 펜꽂이 (도련 11-02 · 꽂아 둔 문구 · js/deskgd.js) · 🗄️ gd = 문구함 (서랍장 칸 · 가진 문구 전부)
        const DKB_STK = DKB_STK0;   // 스티커 종류 (서랍 칸 하나 = 한 종류 · 상품 창 h:종류)
        /* 넣을 수 있는 것 = 상품 '담는것' (도련 11-06 · 예전엔 종류마다 여기 한 줄) : all = 소품 전체에 하나 · ok = 서랍 칸마다 하나 (칸 자리 = 상품 slots) · 없으면 = 연결 없음 (인형 · 시계 …) · DK_HOLD_OF 는 위 (dkItemOf 보다 먼저) */

        (function dkCheck() {                                                    // 🔎 개발용 점검 (소품을 추가할 때 빠뜨린 것 · 콘솔에만)
            const seen = new Set();
            DESK_ITEMS.forEach(d => {
                if (seen.has(d.id)) console.warn('🪑 소품 id 가 겹쳐요', d.id); seen.add(d.id);
                if ((d.hold === 'drawer' || d.hold === 'tape') && !(d.slots && d.slots.length)) console.warn('🪑 칸(slots)이 없어요', d.id); if ((d.hold === 'pc' || d.hold === 'skin') && !(d.front && d.mouth)) console.warn('🪑 입구 · 앞벽이 없어요', d.id);
            });
        })();
        const DK_SLOT_NM = ['위', '가운데', '아래'];
        const dkSlotNm = (i, n) => n === 1 ? '안쪽' : n > 3 ? `${i + 1}번째` : DK_SLOT_NM[i] || `${i + 1}번째`;   // 1칸 = 안쪽 (🚪 하트 문 선반 · 도련 12-04) · 3칸 = 위 · 가운데 · 아래 · 더 많으면 번호
        const dkHold = id => { const c = dkCat(id); return (c && DK_HOLD_OF[c.hold]) || null; };   // 🧺 상품 '담는것' (도련 11-06)
        const dkSlots = id => { const c = dkCat(id); return (c && c.slots && c.slots.length && dkHold(id) && dkHold(id).ok) ? c.slots : null; };   // 칸이 있는 소품 (서랍장)
        const dkHoldOk = id => { const h = dkHold(id); return h ? (h.all || h.ok) : []; };
        /* 📔 📒 책 서랍 (도련 11-20 · js/deskbook.js) : 서랍장 칸에만 · 📔 다이어리 칸 = 다이어리 네 종류 (빈 것 · 쓴 것) · 📒 스티커첩 칸 = 스티커바인더 · 이형지북 (빈 것 · 채운 것) · 둘은 한 칸에 섞지 않아요
           🧩 표지 · 내지 칸 = 바인더 재료 · 종류마다 서랍 하나 (1364 · ✏️ 문구 · 🏷️ 스티커처럼 · 칸 이름 = 'dy' · 'ab' · 'bm') */
        const DKBK = { dy: ['dy', '다이어리', '', '📔', 'b'], ab: ['ab', '스티커첩', '', '📒', 'b'], bm: ['bm', '커버 · 내지', '', '🧩', 'b'] };   // 🧩 = 바인더 재료 서랍 (도련 11-20 · 1355 · js/deskbook.js)
        const dkBk = k => /^(dy|ab|bm)$/.test(k || '') ? k : '';   // 책 서랍이면 'dy' · 'ab' · 🧩 'bm'
        const dkSlotK = k => dkBk(k) || k;                                     // 칸에 적는 이름 = 종류 하나 (도련 11-21 · 1364 : 📔 📒 🧩 도 ✏️ 문구처럼 한 칸만)
        const dkWins = () => DK_FNS.filter(f => DK_FN_OK.includes(f[0])).map(f => f.concat('fn')).concat([DKBK.dy, DKBK.ab, DKBK.bm, ['app', '앱', '', '💿', 'b'], ['band', '밴드', '', '🎗️', 'b'], ['keyring', '키링', '', '🔑', 'b'], ['pin', '뱃지', '', '📌', 'b'], ['patch', '와펜', '', '🧵', 'b']], DKB_STK.map(k => ['h:' + k, DKH_NAMES[k], '', DK_HIC[k], 'h']));   // 🗄️ 스티커는 종류마다 따로 (서랍 한 칸 = 한 종류 · 도련 11-01)
        const dkWin = id => (id && dkBk(id) ? [id].concat(DKBK[dkBk(id)].slice(1)) : null) || (id && dkWins().find(x => x[0] === id)) || null;
        window.dkWin = dkWin;
        function deskFnMap() {                                                    // 연결한 기능 → 책상 위 소품 (소품마다 하나)
            if (DK.edit) return DK.editFn;                                        // 🛠 꾸미는 동안은 고치는 중인 연결
            const v = typeof prefGet === 'function' ? prefGet(DK_FN_KEY, DK_FN_LOCAL) : null;
            const got = v && typeof v === 'object' ? v : {};
            const ids = dkOnDesk().map(o => o.u), used = new Set(), m = {};
            Object.keys(got).forEach(k => { const u = got[k]; const o = k.startsWith('h:') && DK.items.find(x => x.u === u); if (o && dkWin(k) && !dkSlots(o.id) && dkHoldOk(o.id).includes(k) && ids.includes(u) && !used.has(u)) { m[k] = u; used.add(u); } });   // 서랍장 = 칸에만   // 🛍️ 상품 창 (저절로 붙이지 않아요)
            DK_FNS.forEach(([k]) => { const u = got[k], o = u && DK.items.find(x => x.u === u), h = o && dkHold(o.id); if (!h || !h.all || !h.all.includes(k)) return; if (u && ids.includes(u) && !used.has(u)) { m[k] = u; used.add(u); } });   // 다꾸러가 연결한 것만 (처음엔 아무것도 · 저절로 붙이지 않아요 · 도련 10-31)
            return m;
        }
        const dkFnOf = u => { const m = deskFnMap(); return Object.keys(m).find(k => m[k] === u) || ''; };
        /* 🛠 🔗 기능 연결 창에서 고르기 (도련 10-30 · 모든 창 한 목록) : 한 창 = 한 자리 (다른 곳에 있던 그 창은 옮겨 와요)
           · 소품 전체 = 창 하나 (다시 고르면 빼기) · 서랍장 = 칸(s)마다 창 하나 (미리 정한 칸 · 도련 11-01) */
        function dkWinFree(k, m, keep) {                                          // 창 k 를 다른 자리에서 빼요 (keep = 남길 칸 'u|k')
            Object.keys(m).forEach(x => { if (x === k) delete m[x]; });
            const H = dkHomes(); let ch = false;
            Object.keys(H).forEach(u => { const L = H[u].filter(e => e.k !== k || `${u}|${k}` === keep); if (L.length !== H[u].length) { ch = true; if (L.length) H[u] = L; else delete H[u]; } });
            if (ch) dkHomesSet(H);
        }
        async function deskFnPick(fn, s) {                                        // 🛠 🔗 넣을 것 고르기 : s = 서랍 칸 (서랍장) · fn '' = 칸 비우기
            const el = DK.sel; if (!DK.edit || !el) return; const u = el.dataset.u, m = DK.editFn, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id);
            if (S) {
                const cur = (dkHomes()[u] || []).find(e => e.s === s); if (fn && cur && (dkBk(cur.k) || cur.k) === fn) return;
                const H0 = dkHomes(), pu = fn && Object.keys(H0).find(x => H0[x].some(e => e.k === fn)), pe = pu && H0[pu].find(e => e.k === fn);   // 🏷 옮겨도 이름표는 따라가요
                if (pe) await dkSlotStuff(fn, pu, pe.s, u, s);                     // 안에 든 것도 같이 (✏️ 문구 · 📔 📒 🧩 책)
                if (fn) dkWinFree(fn, m);                                         // 다른 곳(다른 칸 포함)에 있으면 이리로 옮겨요 · 🗄️ 문구함도 서랍 하나만 (도련 11-13 · 스티커처럼)
                const H = dkHomes(); H[u] = (H[u] || []).filter(e => e.s !== s); if (fn) H[u].push(Object.assign({ k: dkSlotK(fn, s), s, r: S[s] }, pe && pe.tag ? { tag: dkzTagMove(pe.tag, pe.r, S[s]) } : {})); if (!H[u].length) delete H[u]; dkHomesSet(H);
                DK.zone = fn ? `${u}|${dkSlotK(fn, s)}` : null;
            } else if (m[fn] === u) delete m[fn];                                 // 소품 전체 = 풀기
            else { Object.keys(m).forEach(k => { if (m[k] === u) delete m[k]; }); dkWinFree(fn, m); m[fn] = u; }
            deskFnPaint(); dknPaintAll(); dkzPaint(); deskTipPaint(); deskEditPaint();
        }
        function deskFnPaint() {
            if (window.dkwDeskSoon) dkwDeskSoon();                                // ✏️ 책상 펜꽂이에 꽂힌 도구 (js/deskgd.js · 소품을 다시 그리거나 연결이 바뀌면)
            const m = deskFnMap(), of = {}; Object.keys(m).forEach(k => { of[m[k]] = k; });
            document.querySelectorAll('#deskStage .desk-item').forEach(el => {
                const fn = of[el.dataset.u], f = dkWin(fn), d = dkDef(el);
                DK_FNS.forEach(x => el.classList.remove('fn-' + x[0]));
                if (f) { el.dataset.fn = fn; if (f[4] === 'fn') el.classList.add('fn-' + fn); el.title = f[1]; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${d.name} · ${f[1]}`); }
                else { delete el.dataset.fn; el.removeAttribute('title'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', d.name || ''); }
            });
        }
        /* 기능 실행 = 숨긴 하단 메뉴 버튼을 대신 눌러요 (필기 붙이기 · 카페 · 다시 누르면 닫기 … 하단 메뉴와 똑같이)
           스티커 · 카페는 다이어리에 쓰는 거라 책상에 놓인 다이어리를 먼저 펴요 · 문구함은 펴지 않고 그대로 열어요 (꺼낼 때만 다이어리가 필요) · 🏪 기본상품점 · 📦 보관함은 바로 */
        function deskRun(fn) {
            if (fn && fn.startsWith('h:')) { dkHomeOpen(fn.slice(2)); return; }    // 🛍️ 상품 창 (그 종류 보관함)
            if (dkBk(fn)) { if (fn === 'dy' || dkBk(fn) === 'dy') setTimeout(() => window.dyOpen && dyOpen('다이어리'), 0); return; }   // 📔 📒 책 서랍은 칸을 눌러야 (js/deskbook.js · 여기 = 칸 없이 불렸을 때만)
            if (fn === 'shop') { setTimeout(() => window.shopSceneOpen ? shopSceneOpen() : window.openShelf && openShelf(), 0); return; }   // 🏪 가게 안으로 (js/shopscene.js)
            if (fn === 'edit') { setTimeout(deskEditOpen, 0); return; }
            if (fn === 'box') { setTimeout(deskBoxOpen, 0); return; }
            if ((fn === 'pc' || fn === 'gd') && window.dkwOpenFor && UI.desk()) { setTimeout(() => dkwOpenFor(''), 0); return; }   // ✏️ 🗄️ 문구가 든 곳 (펜꽂이 · 서랍은 소품을 누르면 그곳 · js/deskgd.js)   // 🗄️ 서랍장 문구함 칸 = 서랍이 열려요 (📱 폰은 예전 문구함 창)                // 📦 소품함 (다이어리를 띄우지 않아요)
            if (fn === 'skin' && window.dyOpen) { setTimeout(() => dyOpen('다이어리'), 0); return; }   // 📔 책상에서는 바로 다이어리 보관소 (배경지는 책상에서 못 써서 메뉴를 건너뛰어요 · 도련 10-28)
            if (fn === 'set') { setTimeout(() => window.openSettingsMenu && openSettingsMenu(), 0); return; }   // ⚙ 설정 (하단 메뉴 ⚙ 버튼은 영구 삭제 · 도련 11-10)
            const f = DK_FNS.find(x => x[0] === fn), b = f && f[2] && document.querySelector('.toolbar .' + f[2]); if (!b) return;
            const go = () => { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); b.click(); };
            if (!['skin', 'set', 'gd', 'sticker', 'cafe'].includes(fn) && !document.documentElement.classList.contains('desk-show')) { deskOpenDiary(); setTimeout(go, 620); }   // ⭐ 스티커 · ☕ 카페도 다이어리를 안 띄워요 (도련 10-28 · 책상 위 바인더가 공중에 뜨지 않게) · 📔 다이어리 · ⚙ 설정 · ✏️ 문구함은 다이어리를 띄우지 않아요 (도련 10-28)
            else setTimeout(go, 0);
        }

        /* 🔗 기능 연결 창 (도련 10-28) : 고른 소품에 기능 하나 · 다시 누르면 풀기 */
        /* 🔗 기능 연결 창 (도련 10-30 : 모든 창 한 목록) : 📌 기본 기능 · 🛍️ 상품 창 · 지금 고른 곳 = 소품 전체 / 👆 칸 / ➕ 새 칸 · 맨 아래 ➕ 누르는 곳을 따로 정해 추가 */
        function deskFnOpen() {                                                   // 🔗 넣을 것 고르기 창 (도련 11-01 : 그 소품에 넣을 수 있는 것만 · 서랍장 = 칸마다)
            const el = DK.sel; if (!DK.edit || !el) return;
            const u = el.dataset.u, m = DK.editFn || {}, o = DK.items.find(x => x.u === u), box = document.getElementById('deskFnList'); if (!box || !o) return;
            const ok = dkHoldOk(o.id), S = dkSlots(o.id), H = dkHomes(); if (!ok.length) return;
            const where = k => { if (m[k]) { const x = DK.items.find(y => y.u === m[k]); return x ? dkName(x) : ''; } const zu = Object.keys(H).find(y => H[y].some(e => e.k === k)), x = zu && DK.items.find(y => y.u === zu), e = x && H[zu].find(y => y.k === k); return x ? `${dkName(x)} ${dkSlotNm(e.s, (dkSlots(x.id) || []).length)} 칸` : ''; };
            const tt = document.getElementById('deskFnTitle'); if (tt) tt.textContent = dkName(o) + '에 넣을 것';
            const again = "document.getElementById('deskFnModal').style.display !== 'none' && deskFnOpen()";
            const btn = (k, mine, s) => { const [, n, , ic] = dkWin(k), w = mine ? '' : where(k);
                return `<button type="button" class="btn${mine ? ' on' : ''}" onclick="deskFnPick('${k}'${S ? ',' + s : ''}).then(() => ${again})"><b>${ic} ${n}</b><small>${mine ? (S ? '✔ 이 칸' : '✔ 넣었어요 · 누르면 빼기') : w ? '지금 : ' + w : ''}</small></button>`; };
            const Z = H[u] || [];                                                // 🗄️ 서랍장 = ① 넣을 것 고르기 → ② 서랍장 그림에서 칸 고르기 (dkzChoose · 도련 11-08 · 칸마다 긴 목록을 내리지 않게)
            box.innerHTML = S ? `<h4 class="dkf-g">① 넣을 것을 골라요 → ② 넣을 서랍을 골라요</h4>` + ok.map(k => { const [, n, , ic] = dkWin(k), mine = Z.filter(e => (dkBk(e.k) || e.k) === k), w = mine.length || dkBk(k) ? '' : where(k);
                        return `<button type="button" class="btn${mine.length ? ' on' : ''}" onclick="deskFnSlotGo('${k}')"><b>${ic} ${n}</b><small>${mine.length ? '✔ ' + mine.map(e => dkSlotNm(e.s, S.length) + ' 칸').join(' · ') : w ? '지금 : ' + htmlEsc(w) : ''}</small></button>`; }).join('')
                    + (Z.length ? `<h4 class="dkf-g">🗄️ 서랍 비우기</h4>` + Z.slice().sort((a, b) => a.s - b.s).map(e => { const [, n, , ic] = dkWin(e.k); return `<button type="button" class="btn" onclick="deskFnPick('', ${e.s}).then(() => ${again})"><b>${dkSlotNm(e.s, S.length)} 칸 비우기</b><small>${ic} ${n}</small></button>`; }).join('') : '')
                    + '<p class="dkf-note">💡 같은 것은 한 곳에만 있어요 · 다른 칸이나 소품에 넣으면 그리로 옮겨요 (안에 든 것도 같이)</p>'
                : `<h4 class="dkf-g">🧺 넣을 수 있는 것</h4>` + ok.map(k => btn(k, m[k] === u)).join('');
            if (window.openModal) openModal('deskFnModal');
        }
        window.deskFnOpen = deskFnOpen;
        async function deskFnSlotGo(k) {                                          // ② 🗄️ 서랍장 그림에서 칸 고르기 (🧺 바구니에서 넣을 때와 같은 창 · dkzChoose)
            const el = DK.sel; if (!DK.edit || !el) return; const u = el.dataset.u, o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id); if (!S) return;
            const s = await dkzChoose(el, o, k); if (s < 0 || !DK.edit || DK.sel !== el) return;
            const cur = (dkHomes()[u] || []).find(e => e.s === s); if (cur && (dkBk(cur.k) || cur.k) === k) return;
            if (cur && !await showAsk(`${dkSlotNm(s, S.length)} 서랍에는 ${htmlEsc(josa(dkWin(cur.k)[1], '이', '가'))} 들어 있어요.<br>${htmlEsc(josa(dkWin(k)[1], '으로', '로'))} 바꿀까요?`, '바꾸기', '취소')) return;
            await deskFnPick(k, s);
            const m = document.getElementById('deskFnModal'); if (m && m.style.display !== 'none') deskFnOpen();
        }
        window.deskFnSlotGo = deskFnSlotGo;
        /* 🗄 빈 서랍 = 🔗 기능 연결 (도련 11-08) : 빈 서랍을 톡 → 서랍이 열리며 그 칸에 넣을 것을 고르는 창이 위에서 내려와요 (다른 서랍 창과 같은 연출 · dkDrawerPull)
           고르면 바로 저장 → 창이 올라가며 서랍이 닫혀요 (다음에 톡 = 넣은 것이 열려요) · 안 고르고 서랍을 다시 톡 = 닫혀요 · 🛠 꾸미기의 기능 연결과 같은 규칙 (같은 것은 한 곳에만 · 다른 곳에 있으면 이리로 옮겨요) */
        function dkEmptyOpen(u, s) {
            const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), box = document.getElementById('deskFnList'); if (!S || !S[s] || !box || DK.edit) return;
            if (dkBagOn()) { dkbTrayOpen(u, s); return; }                         // 🛍️ 봉투를 열어 둔 채 = 빈 서랍 그대로 (끌어다 넣어요 · js/deskdrawer.js)
            const ok = dkHoldOk(o.id), M = deskFnMap(), H = dkHomes();
            const where = k => { if (M[k]) { const x = DK.items.find(y => y.u === M[k]); return x ? dkName(x) : ''; } const zu = Object.keys(H).find(y => H[y].some(e => e.k === k)), x = zu && DK.items.find(y => y.u === zu), e = x && H[zu].find(y => y.k === k); return x ? `${dkName(x)} ${dkSlotNm(e.s, (dkSlots(x.id) || []).length)} 칸` : ''; };
            const tt = document.getElementById('deskFnTitle'); if (tt) tt.textContent = `${dkName(o)} ${dkSlotNm(s, S.length)} 칸에 넣을 것`;
            box.innerHTML = `<h4 class="dkf-g">🗄️ 빈 서랍이에요 · 넣을 것을 골라요</h4>` + ok.map(k => { const [, n, , ic] = dkWin(k), w = dkBk(k) ? '' : where(k);
                    return `<button type="button" class="btn" onclick="dkEmptyPick('${u}', ${s}, '${k}')"><b>${ic} ${n}</b><small>${w ? '지금 : ' + htmlEsc(w) : ''}</small></button>`; }).join('')
                + '<p class="dkf-note">💡 다른 곳에 있는 것은 이 서랍으로 옮겨요 · 안 넣으려면 서랍을 다시 톡</p>';
            if (window.openModal) openModal('deskFnModal');
        }
        async function dkEmptyPick(u, s, k) {
            const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id); if (!S || !S[s] || DK.edit || !dkHoldOk(o.id).includes(k)) return;
            const H0 = dkHomes(); if ((H0[u] || []).some(e => e.s === s)) return;   // 그새 찼으면 그대로
            const pu = Object.keys(H0).find(x => H0[x].some(e => e.k === k)), pe = pu && H0[pu].find(e => e.k === k);   // 🏷 옮겨도 이름표는 따라가요 (📔 📒 🧩 도 한 칸만 · 1364)
            if (pe) await dkSlotStuff(k, pu, pe.s, u, s);                        // 안에 든 것도 같이
            const M2 = Object.assign({}, deskFnMap()); dkWinFree(k, M2);         // 🗄️ 문구함도 서랍 하나만 (도련 11-13 · 스티커처럼 옮겨요)
            const kk = dkSlotK(k, s), H = dkHomes(); H[u] = (H[u] || []).filter(e => e.s !== s); H[u].push(Object.assign({ k: kk, s, r: S[s] }, pe && pe.tag ? { tag: dkzTagMove(pe.tag, pe.r, S[s]) } : {})); dkHomesSet(H);
            DK_FNS.forEach(([f]) => { if (!M2[f]) M2[f] = ''; });                  // 빠진 기능은 '' (저절로 다시 붙이지 않게)
            if (typeof prefSet === 'function') prefSet(DK_FN_KEY, DK_FN_LOCAL, M2);
            deskFnPaint(); dknPaintAll();
            const keepTag = pe && pe.tag;                            // 🏷 옮겨 온 이름표가 있으면 묻지 않아요
            if (keepTag) { if (DKD.cur) dkDrawerShut(true); else if (window.closeModal) closeModal('deskFnModal'); return; }   // 창이 올라가며 서랍도 닫혀요
            /* 🏷 이름표 붙일까요? 까지 서랍은 열린 채 (도련 11-08) : 기능 창만 위로 올라가고 → 묻는 창 → 어느 쪽이든 누르면 서랍이 닫혀요 (붙이기 = 닫히고 이름표가 붙어 이름표 창) */
            const D = DKD.cur, w = D && D.win;
            if (D) { clearInterval(D.t); D.win = null; }                          // 기능 창을 닫아도 서랍은 그대로 (dkdDrop 의 '창이 닫히면 서랍도' 끄기)
            if (w && dkdOn(w[1]) && !calmMotion()) {
                const [box, host] = w;
                box.animate([{ translate: '0 0' }, { translate: '0 calc(-100% - 24px)' }], { duration: 300, easing: 'cubic-bezier(.5, 0, .8, .4)', fill: 'forwards' }).onfinish = () => { closeModal(host.id); host.classList.remove('dk-drop'); setTimeout(() => box.getAnimations().forEach(a => a.cancel()), 200); };
            } else { if (w) w[1].classList.remove('dk-drop'); if (window.closeModal) closeModal('deskFnModal'); }
            setTimeout(async () => {
                const yes = await showAsk(`🏷 ${dkSlotNm(s, S.length)} 칸에 이름표를 붙일까요?<br><span style="font-size:12px;color:#777;">어느 서랍인지 잊지 않게요 · 🛠 책상 꾸미기에서 바꿀 수 있어요</span>`, '붙이기', '안 붙이기');
                if (D && DKD.cur === D) dkDrawerShut(true);                        // 어느 쪽이든 = 서랍이 닫혀요
                if (!yes || DK.edit || !(dkHomes()[u] || []).some(e => e.s === s && e.k === kk)) return;
                setTimeout(() => { dkzTagOn(u, kk); setTimeout(() => dknPanel(u + '|' + kk), 50); }, D ? 300 : 0);   // 서랍이 닫힌 뒤 이름표가 붙어요 → 이름표 창
            }, w ? 320 : 0);
        }
        window.dkEmptyPick = dkEmptyPick;

        window.deskFnPick = deskFnPick;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskfn'] = true;
