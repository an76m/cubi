/* 말랑달콤 다이어리 - js/gdcab.js
   🗄️ 문구함 창 : 서랍을 열어 문구를 꺼내요 (📱 폰 · 작은 창)
   쓰는 부품 : gdown · app · settings · shop · uimode · gdhand · stkcut */

        /* 🗄️ 하단 메뉴 '문구함' : 화면 가운데 세로 서랍장 (도련 10-19)
           - 서랍장 위에는 ✏️ 펜꽂이 (톡 = 그리기 · js/draw.js openDraw · 꽂을 필기구는 펜꽂이 앞 '보관함') · 서랍마다 이름표 : 핀셋 · 집게 · 펀칭기 · 양면테이프 · 가위 · 칼 · 자
           - 서랍 = 그 종류의 보관함 : 앞면 톡 = '주로 쓰는 것'을 바로 페이지에 (다시 톡 = 치우기 · 서랍이 빠끔 + '페이지에 ✓')
           - 손잡이 톡 · 서랍 꾹 = 서랍이 쭉 열려서 가진 디자인이 6개씩 보여요 (‹ › · 옆으로 밀어 넘기기 · 서랍 이름표에 몇 개인지) → 톡 = 그걸 '주로 쓰는 것'으로 + 페이지에 (다시 톡 = 치우기)
             집게처럼 여러 개 쓰는 것은 여러 개 꺼낼 수 있어요 (GD_MULTI) · 핀셋 · 가위처럼 하나만 쓰는 것은 놓인 것이 바뀌어요
           - 주로 쓰는 것 : 'diary_gd_main' { 종류: id } · 지금은 종류마다 기본 1개 (집게는 6색) · 나중에 📦 문구점에서 산 것을 gdOwn 에 더해요
           - ✂️ 칼 · 📏 자 서랍 (GD_TOOL · 도련 10-19 · 펀칭기 · 가위처럼 문구함에서 꺼내 써요) : 톡 = 보이는 쪽 가운데에 자를 놓아요 · 칼을 들어요 (js/ruler.js rlShow · js/stkcut.js skKnife) · 다시 톡 = 넣기 */

        const gdOnPage = g => cabAll(g).filter(cabIsOn);
        let cabOpen = null, cabPress = null, cabBin = null;                    // cabBin = 🗑 버리기 중인 서랍
        const CAB_PER = 6, cabPage = {};                                        // 서랍 속은 6개씩 칸을 넘겨 봐요 (📦 문구점에서 사서 아무리 많아져도 서랍장 길이는 그대로 · 도련 10-19)
        const CAB_CUP = `<svg viewBox="0 0 80 92" aria-hidden="true"><path d="M27 52 L22 8 Q22 3 26 4 L29 52" fill="#ffe27a" stroke="#d9aa2b" stroke-width="1.2"/><path d="M22.6 12 L24 4 L26 12z" fill="#7a5a3a"/>
            <path d="M37 52 V6 Q40 0 43 6 V52" fill="#9fd0f7" stroke="#5f9fd6" stroke-width="1.2"/><path d="M38.6 9 L40 2 L41.4 9z" fill="#3d6f9a"/>
            <path d="M49 52 L55 12 Q57 8 59 11 L54 52" fill="#ffb3c8" stroke="#e0729a" stroke-width="1.2"/><rect x="54.2" y="7" width="5" height="6" rx="1.5" transform="rotate(10 56 10)" fill="#fff" stroke="#e0729a"/>
            <path d="M31 52 L33 18 Q34 14 36 18 L35 52" fill="#bfe9c9" stroke="#6fbf8a" stroke-width="1.1"/>
            <path d="M14 46 H66 L62 88 Q61 91 58 91 H22 Q19 91 18 88 Z" fill="#ff9fbd" stroke="#e0729a" stroke-width="1.6"/><path d="M14 46 H66 V52 H14 Z" fill="#ffc2d4" stroke="#e0729a" stroke-width="1.4"/>
            <path d="M40 76 l-5.6 -5.3 a3.2 3.2 0 0 1 5.6 -3.8 a3.2 3.2 0 0 1 5.6 3.8 z" fill="#fff" opacity=".9"/><path d="M21 58 Q22 70 24 82" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/></svg>`;
        function gdCabRender() {
            const cab = document.getElementById('gdCab'); if (!cab) return;
            const dr = ([g, n]) => {
                const main = gdMain(g), on = gdOnPage(g).length, open = cabOpen === g;
                const own = cabOwn(g), pages = Math.ceil(own.length / CAB_PER); if (!own.length) return '';
                if (open && cabPage[g] == null) cabPage[g] = Math.max(0, own.indexOf(main)) / CAB_PER | 0;   // 처음엔 주로 쓰는 것이 있는 칸
                const pg = Math.min(pages - 1, Math.max(0, cabPage[g] || 0));
                const tray = open ? `<div class="gdc-tray" data-g="${g}"><div class="gdc-grid">${own.slice(pg * CAB_PER, pg * CAB_PER + CAB_PER).map(id => `<button type="button" class="gdc-it${id === main ? ' main' : ''}${cabIsOn(id) ? ' on' : ''}${cabBin === g ? ' bin' : ''}" onclick="${cabBin === g ? `gdCabBinTap('${id}')` : `gdCabItem('${g}', '${id}')`}"><span class="gdc-ic ${g}">${cabArt(id)}</span><small>${cabName(id)}</small>${id === main && twzNoHand(id) ? '<b class="gdc-now">✔ 사용 중</b>' : ''}${gdCount(id) > 1 ? `<b class="gdc-n">×${gdCount(id)}</b>` : ''}</button>`).join('')}</div>${pages > 1
                    ? `<div class="gdc-pg"><button type="button" aria-label="앞 칸" onclick="gdCabPage('${g}', -1)"${pg ? '' : ' disabled'}>‹</button>${Array.from({ length: pages }, (_, i) => `<i${i === pg ? ' class="on"' : ''}></i>`).join('')}<button type="button" aria-label="다음 칸" onclick="gdCabPage('${g}', 1)"${pg < pages - 1 ? '' : ' disabled'}>›</button></div>` : ''}`
                    + `<div class="gdc-binrow"><button type="button" class="gdc-bin${cabBin === g ? ' on' : ''}" onclick="gdCabBinMode('${g}')">${cabBin === g ? '✓ 다 했어요' : '🗑 버리기'}</button><button type="button" class="gdc-shop" onclick="gdCabShop()">🏪 더 받기</button></div></div>` : '';
                return `<div class="gdc-row${open ? ' open' : ''}"><button type="button" class="gdc-dr${on ? ' out' : ''}" data-g="${g}">
                    <span class="gdc-in"><span class="gdc-ic ${g}">${cabArt(main)}</span></span>
                    <span class="gdc-tag">${n}${own.length > 1 ? `<small>${cabName(main).replace(/^기본\s*/, '')} · ${own.length}개</small>` : ''}</span>
                    <span class="gdc-pull" role="button" aria-label="서랍 열기">${open ? '▲' : '▼'}</span><em class="gdc-out">페이지에 ✓${on > 1 ? ' ' + on : ''}</em></button>${tray}</div>`;
            };
            cab.innerHTML = `<button type="button" class="gdc-x" aria-label="닫기" onclick="closeModal('gdCabModal')">✕</button>
                <button type="button" class="gdc-cup" aria-label="펜꽂이 (그리기)" onclick="gdCabCup()">${CAB_CUP}<small>펜꽂이</small></button>
                <div class="gdc-body">${GD_CAB.map(dr).join('') || '<div class="gdc-none">아직 문구가 없어요<br><button type="button" class="btn" onclick="gdCabShop()">🏪 기본상품점에서 받아 오기</button></div>'}</div>
                <p class="gdc-tip">톡 = 꺼내기 · 손잡이·꾹 = 골라 담기<br>잡고 끌면 서랍장이 옮겨져요</p>`;
            cab.querySelectorAll('.gdc-dr[data-g]').forEach(b => {
                const g = b.dataset.g;
                b.addEventListener('pointerdown', e => { if (e.button > 0) return; cabPress = { g, t: setTimeout(() => { cabPress = null; gdCabPull(g); }, 450) }; });
                ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => b.addEventListener(k, () => { if (cabPress) clearTimeout(cabPress.t); }));
                b.addEventListener('click', e => { if (!cabPress || cabPress.g !== g) return; cabPress = null; if (e.target.closest('.gdc-pull')) gdCabPull(g); else gdCabTap(g); });
                b.addEventListener('contextmenu', e => e.preventDefault());
            });
            cab.querySelectorAll('.gdc-tray').forEach(t => {                    // 👆 서랍 속을 옆으로 밀어서 넘기기
                let sx = null;
                t.addEventListener('pointerdown', e => { sx = e.clientX; });
                t.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { gdCabPage(t.dataset.g, dx < 0 ? 1 : -1); } });
            });
        }
        function openGdCab() {
            const onDesk = UI.desk();   // 🪑 책상에서는 다이어리를 띄우지 않고 문구함만 열어요 (도련 10-28)
            if (!onDesk && (!isCoverOpen)) { showMsg('먼저 다이어리를 열어 주세요!'); return; }
            cabOpen = null; cabBin = null; gdCabRender(); openModal('gdCabModal');
        }
        /* ✋ 서랍장 옮기기 (도련 10-21) : 서랍장 아무 데나 잡고 8px 넘게 끌면 옮겨져요 · 짧게 톡 · 꾹은 그대로 서랍 (끌면 톡 · 꾹은 안 돼요)
           - 서랍 속(골라 담기 칸 · 옆으로 밀기)과 ✕ 는 끌기 아님 · 화면 밖으로는 못 나가요 · 닫았다 열어도 그 자리 · 화면 크기가 바뀌면 가운데로 */
        (function gdCabMovable() {
            const w = document.getElementById('gdCab'); if (!w) return;
            let d = null, swallow = false;
            w.addEventListener('pointerdown', e => {
                if (e.button > 0 || e.target.closest('.gdc-tray, .gdc-x')) return;
                d = { x: e.clientX, y: e.clientY, ox: parseFloat(w.style.left) || 0, oy: parseFloat(w.style.top) || 0, on: false, id: e.pointerId };
            });
            w.addEventListener('pointermove', e => {
                if (!d || e.pointerId !== d.id) return;
                const dx = e.clientX - d.x, dy = e.clientY - d.y;
                if (!d.on) {
                    if (Math.hypot(dx, dy) < 8) return;
                    d.on = true; w.setPointerCapture(e.pointerId); w.classList.add('moving');
                    if (cabPress) { clearTimeout(cabPress.t); cabPress = null; }        // 끌기 시작 = 서랍 톡 · 꾹 취소
                }
                const r = w.getBoundingClientRect(), bl = r.left - (parseFloat(w.style.left) || 0), bt = r.top - (parseFloat(w.style.top) || 0);
                const top = 56;                                                         // 위 펜꽂이도 화면 안에
                w.style.left = Math.max(8 - bl, Math.min(innerWidth - 8 - r.width - bl, d.ox + dx)) + 'px';
                w.style.top = Math.max(top - bt, Math.min(innerHeight - 8 - r.height - bt, d.oy + dy)) + 'px';
                e.preventDefault();
            });
            const end = () => { if (d && d.on) { swallow = true; setTimeout(() => { swallow = false; }, 0); w.classList.remove('moving'); } d = null; };
            w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
            w.addEventListener('click', e => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);   // 끈 뒤 떨어지는 톡은 무시
            addEventListener('resize', () => { w.style.left = w.style.top = ''; });
        })();
        function gdCabTap(g) {                                                  // 앞면 톡 : 주로 쓰는 것 꺼내기 · 놓여 있으면 (그 종류 전부) 치우기
            if (twzNoHand(gdMain(g))) { cabOpen = null; gdCabPull(g); return; }   // 🪡 핀셋 = 꺼내기 대신 고르기
            const on = gdOnPage(g);
            if (on.length) on.forEach(cabFlip); else cabFlip(gdMain(g));
            gdCabRender();
        }
        function gdCabPull(g) { cabOpen = cabOpen === g ? null : g; cabBin = null; delete cabPage[g]; gdCabRender(); }   // 서랍 쭉 열기 · 닫기
        function gdCabPage(g, d) { const n = Math.ceil(cabOwn(g).length / CAB_PER); cabPage[g] = Math.min(n - 1, Math.max(0, (cabPage[g] || 0) + d)); gdCabRender(); }
        function gdCabItem(g, id) {                                             // 서랍 안 디자인 톡 : 주로 쓰는 것 + 페이지에 (다시 톡 = 치우기)
            if (twzNoHand(id)) { gdMainSet(g, id); gdCabRender(); return; }     // 🪡 핀셋 = 고르기 (✔ 사용 중)
            const was = cabIsOn(id);
            if (!GD_MULTI.includes(g) && !was) gdOnPage(g).forEach(cabFlip);   // 하나만 쓰는 것은 바꿔 놓기
            cabFlip(id); if (!was) gdMainSet(g, id);
            gdCabRender();
        }
        /* 🗑 버리기 · 🏪 받기 (도련 10-27) */
        function gdCabBinMode(g) { cabBin = cabBin === g ? null : g; gdCabRender(); }
        async function gdCabBinTap(id) { if (await gdBin(id)) gdCabRender(); }

        function gdCabShop() { closeModal('gdCabModal'); if (window.openShelf) { openShelf(); shOpenKind('gd'); } }

        function gdCabCup() { closeModal('gdCabModal'); if (window.gdLetGo) gdLetGo(); if (window.skLetGo) skLetGo(); if (window.openDraw) openDraw(); }   // ✏️ 펜꽂이 : 들고 있던 문구는 그 자리에 내려놓고 (도련 10-21)

        window.gdCabBinMode = gdCabBinMode; window.gdCabBinTap = gdCabBinTap; window.gdCabShop = gdCabShop; window.openGdCab = openGdCab; window.gdCabTap = gdCabTap; window.gdCabCup = gdCabCup; window.gdCabItem = gdCabItem;
        window.gdCabPage = gdCabPage;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['gdcab'] = true;
