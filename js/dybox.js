/* 말랑달콤 다이어리 - js/dybox.js
   📔 다이어리 보관소 창 : 가진 다이어리 · 노트 · 바인더를 늘어놓고 골라 펼쳐요
   쓰는 부품 : dytypes · dypage · app · dymaker · page · pagesave · pref */

        function dySet(id) {
            const t = id === DY_DEF ? DY_NONE : dyFind(id) || dyNow();
            if (t.id !== dyNow().id) {
                if (isCoverOpen && !turn) saveData(false);                     // 지금 장을 먼저 저장 (다이어리가 바뀌면 저장 키가 바뀌어요)
                prefSet(DY_KEY, DY_LOCAL, t.id);
                if (dkType() && isCoverOpen) { curSet(dyOpenDate()); selectedElement = null; }   // 📕 다른 노트 · 바인더로 바꾸면 그 권의 마지막으로 꾸민 장 (없으면 1장)
                if (typeof refreshLayout === 'function') refreshLayout(); else dyDeco();
                dkSync(true);
                dkFix();
            }
            dyRender();                                                        // 고른 칸에 색 · 페이지가 바로 바뀌어서 따로 알림은 없어요
        }
        function dyLoad() { if (typeof refreshLayout === 'function') refreshLayout(); else dyDeco(); }

        /* 📒 다이어리 고르기 창 */
        function dyThumb(t, sk) {                                              // sk : 다이어리 4색 (테두리 · 속지 색)
            const H = 56, W = Math.round(H / t.r * 2);                             // 모두 펼친 두 쪽 그대로 (실제 비율)
            return `<span class="dy-th" data-b="${t.b}" style="--dy-c:${sk ? sk.border : t.c};${sk ? `--dy-p:${sk.page};` : ''}width:${W}px;height:${H}px"><i></i><i></i></span>`;
        }
        /* 다이어리 창의 📔 다이어리 · 📓 노트 · 🗂 바인더 버튼 (도련 10-18 · 스티커 창처럼 종류 버튼 → 칸 기본 · 내가만든 · 공유받은 · 이벤트 · 문구점)
           다이어리 = 📔 다이어리 보관소 (노트 · 바인더 모두)
           노트 · 바인더 = 기본 칸 없음 · 내가만든 (🧩 조립한 바인더 · js/dymaker.js · 도련 11-28 만들기 없음) · 공유받은 · 이벤트 · 문구점은 든 게 생기면
           규격 6종은 DY_TYPES 에 그대로 (나중에 문구점 바탕) */
        const DY_ICON = { '다이어리': '📔', '노트': '📓', '바인더': '🗂️' };
        const DY_KNAME = { '다이어리': '다이어리', '노트': '노트', '바인더': '바인더' };   // 다꾸러에게 보이는 이름 (형태 · 도련 2027-01-01)
        let dyKind = '다이어리', dyTab = 'free';
        /* 📔 다이어리 = 받은 권 보관소 (11-05 도련 : 나만의 다이어리 · 내가만든 칸 없앴어요)
                       📓 노트 · 🗂️ 바인더 = 내가만든(만든 것만 · ➕ 만들기는 다이어리 창의 '페이지노트 만들기 · 페이지바인더 만들기' (11-05 들어가게)) */
        const dyNoteFree = t => t.k === '노트' && t.from !== 'mine' && !dyBagged(t.id);
        const dyBagged = id => { const H = window.deskBagHold ? deskBagHold() : null; return !!H && H.d.has(id); };   // 🛍️ 봉투 속 노트는 꺼낼 때까지 없어요 (도련 11-11)         // 📕 샵 · 선물로 받은 페이지노트 = '기본' 칸 (도련 11-11 · 내가 만든 것은 '내가만든')
        const dyItems = (kind, tab) => kind === '다이어리' ? (typeof dmkAll === 'function' ? dmkAll().filter(t => !dyBagged(t.id)) : []) :   /* 📔 보관소 = 노트 · 바인더 모두 */ tab === 'free' ? (kind === '노트' && typeof dmkAll === 'function' ? dmkAll().filter(dyNoteFree) : []) : tab === 'mine' ? (typeof dmkAll === 'function' ? dmkAll().filter(t => t.k === kind && !dyBagged(t.id) && !(t.k === '노트' && t.from !== 'mine')) : []) : tab === 'shop' ? DY_TYPES.filter(t => t.k === kind && !t.off && !t.cvOnly) : [];   /* 🗂️ 바인더 표지는 권이 아니에요 (🧩 조립) */   // 규격 6종은 나중에 문구점 바탕
        const dyHide = (kind, v) => kind === '다이어리' ? v !== 'free' : v === 'free' && !(kind === '노트' && typeof dmkAll === 'function' && dmkAll().some(dyNoteFree));   // 📕 받은 페이지노트가 있으면 '기본' 칸도   // 📔 다이어리 = 기본 다이어리 보관소 하나 (도련 10-28)
        function dyOpen(kind) {
            dyKind = DY_TAB.includes(kind) ? kind : dyNow().k;
            document.getElementById('dyTitle').textContent = dyKind === '다이어리' ? '📔 다이어리 보관소' : DY_ICON[dyKind] + ' ' + DY_KNAME[dyKind];
            const bar = document.getElementById('dyTabs');
            const tabs = stkTabsOn(null, 'dy').filter(([v]) => !dyHide(dyKind, v));   // ✂️ 문구함 = 꾸미기 문구 카테고리 (지금은 📎 집게 · 나중에 키링 …)                          // 칸에 든 게 생기면 has 로 보여 주기 (지금은 공유받은 · 이벤트 · 문구점이 다 비어 있어요)
            bar.innerHTML = tabs.map(([v, n]) => `<button type="button" class="stk-tab" data-g="${v}" onclick="dyTabSet('${v}')">${n}</button>`).join('');   // 🆓 이벤트 · 문구점은 든 게 있을 때만 (js/stickermaker.js STK_HIDE)
            bar.hidden = bar.children.length < 2;
            dyTabSet(tabs.length ? tabs[0][0] : '');
            openModal('dyModal');
        }
        function dyTabSet(g) {
            dyTab = g;
            const ps = document.getElementById('dyPickS'); if (ps) ps.textContent = dyKind === '바인더' ? '조립한 바인더가 여기 쌓여요 · 톡 하면 펼쳐요 · ✏️ 다시 조립' : `받은 ${DY_KNAME[dyKind]}가 여기 쌓여요 · 톡 하면 펼쳐요`;
            document.querySelectorAll('#dyTabs .stk-tab').forEach(b => b.classList.toggle('on', b.dataset.g === g));
            const list = dyItems(dyKind, g), empty = { mine: dyKind === '바인더' ? `아직 조립한 ${DY_KNAME[dyKind]}가 없어요.<br>📒 다이어리 창의 🧩 바인더 조립으로 만들어 보세요.` : `아직 가진 ${DY_KNAME[dyKind]}가 없어요.`, share: `아직 공유받은 ${DY_KNAME[dyKind]}가 없어요.`, event: `아직 받은 이벤트 ${DY_KNAME[dyKind]}가 없어요.`, shop: `문구점에서 산 ${DY_KNAME[dyKind]}가 여기에 들어와요.` }[g] || `아직 가진 ${DY_KNAME[dyKind]}가 없어요.<br>🏪 기본상품점 → 📔 다이어리에서 받아 주세요.`;
            const cell = it => it.my
                ? `<button type="button" class="dy-it" data-id="${it.id}" onclick="dySet('${it.id}')"><span class="dy-stage">${dyThumb(it)}</span><span class="dy-n">${dmkEsc(it.g)}</span><small>${it.n} · ${it.pg}펼침면</small>${it.k !== '바인더' ? '' : `<span class="dy-ed" role="button" tabindex="0" title="다시 조립" onclick="event.stopPropagation(); dmkOpen('바인더', '${it.id}')">✏️</span>`}</button>`   /* 🧩 조립한 바인더 = 다시 조립 · 노트는 상품 모양 그대로 (도련 11-28 : 다이어리 만들기 없음) */
                : `<button type="button" class="dy-it" data-id="${it.id}" onclick="dySet('${it.id}')"><span class="dy-stage">${dyThumb(it)}</span><span class="dy-n">${it.g}</span><small>${it.g === it.n ? '' : it.n + ' · '}${it.mm}</small></button>`;
            document.getElementById('dyPickList').innerHTML = list.length ? `<div class="dy-row">${list.map(cell).join('')}</div>` : `<div class="cs-empty">${empty}</div>`;
            dyRender();
            if ((g === 'mine' || dyKind === '다이어리') && typeof dmkSync === 'function') dmkSync(dyKind);   // 드라이브의 내노트 · 내바인더 목록과 맞추기
        }
        function dyRender() { const id = dyNow().id; document.querySelectorAll('#dyModal .dy-it').forEach(b => b.classList.toggle('on', b.dataset.id === id)); }

        window.dyTabSet = dyTabSet;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dybox'] = true;
