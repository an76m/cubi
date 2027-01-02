/* 말랑달콤 다이어리 - js/deskbox.js
   📦 소품함 창
   쓰는 부품 : deskown · deskitem · deskdef · deskskin · desk · app · deskbag */

        /* 📦 소품 보관함 창 */
        /* 🗂 보관함 종류 칸 (도련 10-27 · 드라이브 종류 폴더와 같은 이름 : 서랍장 · 시계 · 책꽂이 … · 많아져도 찾기 쉽게) : 가진 종류만 · [이름 개수] */
        const dkKinds = () => [...new Set(Object.keys(DESK_KINDS).concat(DESK_ITEMS.map(d => d.kind), DK.items.some(o => o.mk) ? [DK_MADE] : []))];   // 🪑 내가 만든 소품 (도련 12-28) · 🆕 새 종류도 (도련 11-06 · js/deskdef.js)
        const dkKindOf = o => (dkCat(o.id) || {}).kind || '';
        function dkTabs(list, key, fn) {                                          // → { html, kind, rows } · key = DK 에 기억할 칸 이름
            const have = dkKinds().filter(k => list.some(o => dkKindOf(o) === k));
            if (!have.includes(DK[key])) DK[key] = have[0] || '';
            const k = DK[key];
            return { kind: k, rows: list.filter(o => dkKindOf(o) === k),
                html: have.length ? have.map(x => `<button type="button" class="dk-tab${x === k ? ' on' : ''}" onclick="${fn}('${x}')">${dkKN(x)}<small>${list.filter(o => dkKindOf(o) === x).length}</small></button>`).join('') : '' };
        }
        /* 📦 왼쪽 = 큰 묶음 (js/deskdef.js DESK_GRP) → 누르면 그 묶음만 펼쳐져요 : 가진 종류만 (도련 12-31 시안 168) · DK.boxKind = 'all' · 'g:묶음' · 종류 */
        const dkBoxIn = (o, k) => k === 'all' || (k.startsWith('g:') ? dkGrpOf(dkKindOf(o)) === k.slice(2) : dkKindOf(o) === k);
        function deskBoxTab(k) { if (k === DK.boxKind && k.startsWith('g:')) k = 'all'; DK.boxKind = k; DK.boxSel = null; deskBoxRender(); requestAnimationFrame(() => deskBoxTabShow()); }
        function deskTrayTab(k) { DK.trayKind = k; deskEditPaint(); }
        /* 📦 소품함 = 게임 인벤토리 (도련 10-28 시안) : 위 = 종류 탭(소품 그림) · 칸 = 내 소품 (🪑 민트 = 책상 위 · 연핑크 = 보관 중 · 보라 = 고른 것)
           · 첫 칸 ⊘ = 그 종류를 책상에서 모두 넣기 · 아래 = 넣기 / 책상에 놓기 · 🗑 버리기 · 🏪 받기 · 💻 책상에서는 오른쪽에 떠서 책상을 보며 꺼내요 */
        const DK_BOX_MIN = 15;   // 3칸 × 5줄 (B : 왼쪽 목록 옆 · 도련 10-28)                                                    // 칸이 모자라 보이지 않게 빈칸을 채워요
        function deskBoxRender() {                                                // B : 왼쪽 = 종류 세로 목록(따로 스크롤) · 오른쪽 = 칸(따로 스크롤) · 도련 10-28
            const box = document.getElementById('deskBoxList'); if (!box) return;
            if (DK.partial) { const m = document.getElementById('deskBoxModal'); if (!m || !/flex|block/.test(m.style.display)) return; box.innerHTML = '<p class="iv-load" style="padding:40px 12px;text-align:center;color:#a07f8b;font-weight:800;">📦 소품함을 여는 중…</p>'; dkOwnReady().then(ok => { if (ok && !DK.partial) deskBoxRender(); }, () => {}); return; }   // 💤 처음 열 때 가진 것 목록을 읽어요
            const keep = box.querySelector('.iv-side'), sTop = keep ? keep.scrollTop : null, gTop = (box.querySelector('.iv-in') || {}).scrollTop || 0;
            const kinds = dkKinds().filter(k => k === DK_MADE || DESK_ITEMS.some(d => d.kind === k)), SK = window.dsBoxCells ? [['wallpaper', '벽지'], ['desktop', '책상판']] : [];   // 다른 칸처럼 글씨만 (도련 10-28)   // 🧱 🪵 = js/deskskin.js
            if (!DK.boxKind || (DK.boxKind !== 'all' && !DESK_GRP.some(g => 'g:' + g[0] === DK.boxKind) && !kinds.includes(DK.boxKind) && !SK.some(x => x[0] === DK.boxKind))) DK.boxKind = 'all';
            const HB = deskBagHold(), IT = HB && HB.u.size ? DK.items.filter(o => !HB.u.has(o.u)) : DK.items;   // 🛍️ 봉투 속 소품은 꺼낼 때까지 없어요
            const k = DK.boxKind, rows = IT.filter(o => dkBoxIn(o, k)), gOn = k === 'all' ? '' : k.startsWith('g:') ? k.slice(2) : dkGrpOf(k);
            if (DK.boxSel && !rows.some(o => o.u === DK.boxSel)) DK.boxSel = null;
            const tab = (kk, n, c, cls) => `<button type="button" class="iv-tab${kk === k ? ' on' : ''}${cls || ''}" onclick="deskBoxTab('${kk}')"><span>${n}</span><i>${c || ''}</i></button>`;
            const side = tab('all', '전체', IT.length, ' all') + DESK_GRP.map(([g, ic, n]) => {
                const L = kinds.filter(kk => dkGrpOf(kk) === g).map(kk => [kk, dkKN(kk), IT.filter(o => dkKindOf(o) === kk).length]).concat(SK.filter(x => dkGrpOf(x[0]) === g).map(([kk, m]) => [kk, m, dsCount(kk)]));
                return tab('g:' + g, `${ic} ${n}`, L.reduce((a, x) => a + x[2], 0), ' grp' + (g === gOn ? ' op' : '')) + (g === gOn ? L.filter(x => x[2] || x[0] === k).map(x => tab(x[0], x[1], x[2], ' kid')).join('') : '');
            }).join('');   // ✨ 새 모습 (js/snap.js · 있을 때만)
            if (SK.some(x => x[0] === k)) {                                     // 🧱 벽지 · 🪵 책상 : 톡 = 쓰기 · 🗑 버리기 (js/deskskin.js)
                const cs = dsBoxCells(k);
                box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${cs.join('')}${'<span class="iv-c empty"></span>'.repeat(Math.max(0, DK_BOX_MIN - cs.length))}</div>`
                    + `<div class="iv-name"><b>${dsName(k)}</b><small>톡 = ${k === 'wallpaper' ? '벽 전체에 바르기' : '책상 바꾸기'}${DK.edit ? ' · ✔ 완성 때 저장' : ''}</small></div></div></div>`;
                const sd2 = box.querySelector('.iv-side'); if (sd2 && sTop != null) sd2.scrollTop = sTop;
                return;
            }
            const cells = rows.map(o => `<button type="button" class="iv-c ${o.at === 'desk' ? 'desk' : 'box'}${o.u === DK.boxSel ? ' sel' : ''}" title="${dkName(o)}" onclick="deskBoxPick('${o.u}')"><img${window.accKind && accKind(o.id) ? ' class="kr-ic"' : ''} src="${htmlEsc(window.accKind && accKind(o.id) && dkCat(o.id).pic || dkSrc(o))}" data-art-u="${o.u}" alt="" loading="lazy">${o.at === 'desk' ? '<em>🪑</em>' : ''}</button>`);
            if (k.startsWith('g:')) SK.filter(x => dkGrpOf(x[0]) === gOn).forEach(x => cells.push(...dsBoxCells(x[0])));   // 🧱 벽지 · 🪵 책상판 = 그 묶음 뒤에 같이 (톡 = 바꾸기)
            const none = k === 'all' || !rows.length ? '' : `<button type="button" class="iv-c no" title="책상에서 모두 넣기" onclick="deskBoxAllIn()"><b>⊘</b></button>`;
            const fill = Math.max(0, DK_BOX_MIN - (none ? 1 : 0) - cells.length);
            const o = rows.find(x => x.u === DK.boxSel);
            const act = o ? (o.at === 'box' ? `<button type="button" class="btn primary" onclick="deskPut('${o.u}', 'desk')">🪑 책상에 놓기</button>` : `<button type="button" class="btn" onclick="deskPut('${o.u}', 'box')">📦 넣기</button>`)
                + `<button type="button" class="btn iv-del" onclick="deskDiscard('${o.u}')" aria-label="버리기">🗑</button>` : '';
            box.innerHTML = `<div class="iv-body"><div class="iv-side">${side}</div><div class="iv-box"><div class="iv-in">${none}${cells.join('')}${'<span class="iv-c empty"></span>'.repeat(fill)}</div>`
                + `<div class="iv-name">${o ? `<b>${dkName(o)}</b><small>${o.at === 'desk' ? '🪑 책상 위' : '📦 보관 중'}</small>` : cells.length ? '' : '<small>아직 없어요 · 🏪 기본상품점에서 받아요</small>'}</div>${o ? `<div class="iv-foot">${act}</div>` : ''}</div></div>`;
            const sd = box.querySelector('.iv-side'); if (sd && sTop != null) sd.scrollTop = sTop;   // 왼쪽 목록은 보던 자리 그대로
            const g = box.querySelector('.iv-in'); if (g && DK.boxSel) g.scrollTop = gTop;
        }
        window.deskBoxTabShow = deskBoxTabShow;
        function deskBoxTabShow() { const t = document.querySelector('#deskBoxList .iv-tab.on'), sd = t && t.closest('.iv-side'); if (!t || !sd) return; if (t.offsetTop < sd.scrollTop || t.offsetTop + t.offsetHeight > sd.scrollTop + sd.clientHeight) sd.scrollTop = t.offsetTop - sd.clientHeight / 2; }
        function deskBoxPick(u) { DK.boxSel = DK.boxSel === u ? null : u; deskBoxRender(); }
        function deskBoxAllIn() {                                                // ⊘ 이 종류를 책상에서 모두 보관함으로 (기능 소품은 그대로)
            const L = DK.items.filter(o => dkBoxIn(o, DK.boxKind) && o.at === 'desk' && !dkFnOf(o.u));
            if (!L.length) { if (window.showMsg) showMsg('책상 위에 넣을 수 있는 소품이 없어요.<br><small>기능이 연결된 소품은 🛠 책상 꾸미기에서 바꿔요</small>'); return; }
            L.forEach(o => { o.at = 'box'; delete o.kr; delete o.kx; delete o.ky; }); dkSave(); deskItemsRender(); deskModeRender(); deskBoxRender(); deskEditPaint();
        }
        function deskBoxOpen() {                                                  // 📦 소품함 (💻 책상 · ▤ 하단 메뉴 모두 같은 창)
            if (DK.partial && window.openModal) openModal('deskBoxModal');       // 💤 창부터 열고 (여는 중…) 목록을 읽어요
            deskBoxRender(); if (window.openModal) openModal('deskBoxModal'); requestAnimationFrame(deskBoxTabShow);
        }

        window.deskBoxPick = deskBoxPick; window.deskBoxAllIn = deskBoxAllIn; window.deskBoxTab = deskBoxTab; window.deskTrayTab = deskTrayTab; window.deskBoxOpen = deskBoxOpen; window.deskBoxRender = deskBoxRender;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskbox'] = true;
