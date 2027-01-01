/* 말랑달콤 다이어리 - js/textpanel.js
   🔤 글씨 · 사진 꾸미기 창 : 글꼴 고르기 · 글씨 모양
   쓰는 부품 : app · frame · drive · penmemo · elmove */

/* 글꼴 적용 · 글씨체 패널 · 이모지 목록 · 날짜/페이지 넘기기 · 페이지 크기
   쓰는 부품 : app · dyview · book · dypage · dycover · pagesave · dytypes
   ※ 파일 불러오는 순서: drive → app → page → elements → settings → service (index.html 참고) */
        function fillFontSelect(select) {
            if (!select) return;
            const currentVal = select.value;
            select.innerHTML = '';
            fontList.forEach(f => {
                const opt = document.createElement('option');
                opt.value = f.css;
                opt.textContent = f.name;
                opt.style.fontFamily = f.css;
                select.appendChild(opt);
            });
            if (currentVal && fontList.some(f => f.css === currentVal)) {
                select.value = currentVal;
            }
        }
        function setupFontSelects() {
            fillFontSelect(document.getElementById('uiFontSelect'));
            fillFontSelect(document.getElementById('textFontSelect'));
        }
        function applyUIFont(css, save) {
            if (!fontList.some(f => f.css === css)) css = DEFAULT_UI_FONT;
            document.documentElement.style.setProperty('--font-family', css);
            const sel = document.getElementById('uiFontSelect');
            if (sel) sel.value = css;
            if (save) store.setItem('diary_ui_font', JSON.stringify(css));
        }
        function loadUIFont() {
            let css = DEFAULT_UI_FONT;
            try {
                const saved = JSON.parse(store.getItem('diary_ui_font'));
                if (saved) css = saved;
            } catch (err) {}
            applyUIFont(css, false);
        }
        function styleTextarea(ta, font, color, size) {
            font = font || DEFAULT_TEXT_FONT;
            color = color || DEFAULT_TEXT_COLOR;
            size = parseInt(size) || DEFAULT_TEXT_SIZE;
            ta.dataset.font = font;
            ta.dataset.color = color;
            ta.dataset.size = size;
            ta.style.fontFamily = font;
            ta.style.color = color;
            ta.style.fontSize = size + 'px';
            if (ta.dataset.hl && window.mhlPaint) requestAnimationFrame(() => mhlPaint(ta));   // ✏️ 글씨체 · 크기가 바뀌면 형광펜 띠도 다시
        }
        function getSelectedTextarea() {
            return selectedElement ? selectedElement.querySelector('textarea') : null;
        }
        /* 📷 사진 틀을 씌울 수 있는 사진 (SVG 그림 · 스티커 · 테이프 · 펜 그림은 제외) */
        function photoOf(el) {
            const img = el && !el.querySelector('textarea') ? el.querySelector('img') : null;
            if (!img || typeof setFrame !== 'function' || el.dataset.ts) return null;   // 🔤 글씨스티커는 글씨가 이미 정해져 있어서 꾸미기 창이 안 떠요
            return /^data:image\/svg/i.test(img.dataset.src || '') ? null : img;
        }
        const getSelectedPhoto = () => photoOf(selectedElement);
        /* 📦 글씨체 · 사진 꾸미기 창 : 고르기만 해서는 안 떠요 → 꾹 누르기 · 오른쪽 클릭 메뉴의 ✥ 글씨체 · 사진 꾸미기 로 열어요 (도련 · 2026-10-15 · js/tapmenu.js)
           다른 것을 고르거나 선택을 풀면 닫혀요 · ▾ 로 접었다 폈다 */
        let panelFor = null, panelReq = null;
        function openTextPanel(el) {                                          // 메뉴에서 연 그 요소에만 창이 떠요
            if (!el || !el.isConnected) return;
            if (typeof selectElement === 'function') selectElement(el);
            panelReq = el; panelFor = null; updateTextPanel();
        }
        const panelKindOf = el => el ? (el.querySelector('textarea') ? 'text' : photoOf(el) ? 'photo' : '') : '';
        function setPanelFold(f) {
            const panel = document.getElementById('textPanel'), b = document.getElementById('textPanelFold');
            panel.classList.toggle('folded', f);
            if (b) { b.textContent = f ? '▾' : '▴'; }
            positionTextPanel();
        }
        function toggleTextPanelFold() { setPanelFold(!document.getElementById('textPanel').classList.contains('folded')); }
        function updateTextPanel() {
            const panel = document.getElementById('textPanel');
            const nowFor = selectedElement && selectedElement === panelReq && (getSelectedTextarea() || getSelectedPhoto()) ? selectedElement : null;
            if (!nowFor) { panelReq = null; panelFor = null; panel.style.display = 'none'; return; }
            if (nowFor !== panelFor) { panelFor = nowFor; setPanelFold(false); }   // 메뉴로 열면 펼친 채로
            const ta = getSelectedTextarea();
            if (!ta && getSelectedPhoto()) {                 // 사진 → 사진 꾸미기 (틀 · 글씨)
                panel.dataset.mode = 'photo';
                document.getElementById('textPanelTitle').textContent = '✥ 사진 꾸미기';
                if (typeof updateFrameChips === 'function') updateFrameChips();
                panel.style.display = 'flex';
                positionTextPanel();
                return;
            }
            if (!ta) { panel.style.display = 'none'; return; }
            panel.dataset.mode = 'text';
            document.getElementById('textPanelTitle').textContent = '✥ 글씨체';

            const fontSel = document.getElementById('textFontSelect');
            const font = ta.dataset.font || DEFAULT_TEXT_FONT;
            if (!fontList.some(f => f.css === font)) {
                fontSel.value = DEFAULT_TEXT_FONT;
            } else {
                fontSel.value = font;
            }
            document.getElementById('textColorInput').value = ta.dataset.color || DEFAULT_TEXT_COLOR;
            document.getElementById('textSizeInput').value = ta.dataset.size || DEFAULT_TEXT_SIZE;
            panel.style.display = 'flex';
            positionTextPanel();
        }
        let panelOffset = null;
        function clampPanelPos(l, t, pw, ph) {
            const m = 6;
            l = Math.max(m, Math.min(l, window.innerWidth - pw - m));
            t = Math.max(m, Math.min(t, window.innerHeight - ph - m));
            return { l, t };
        }
        function positionTextPanel() {
            const panel = document.getElementById('textPanel');
            if (!selectedElement || !(getSelectedTextarea() || getSelectedPhoto()) || panel.style.display === 'none') return;

            const er = selectedElement.getBoundingClientRect();
            const pw = panel.offsetWidth, ph = panel.offsetHeight;
            let l, t;

            if (panelOffset) {
                l = er.left + panelOffset.dx;
                t = er.top + panelOffset.dy;
            } else {
                l = er.left + er.width / 2 - pw / 2;
                t = er.bottom + 22;
                if (t + ph > window.innerHeight - 6) {
                    t = er.top - ph - 34;
                }
            }
            const p = clampPanelPos(l, t, pw, ph);
            panel.style.left = p.l + 'px';
            panel.style.top = p.t + 'px';
        }
        function closeTextPanel() {
            if (selectedElement) selectedElement.classList.remove('selected');
            selectedElement = null;
            updateTextPanel();
        }
        function setupPanelDrag() {
            const panel = document.getElementById('textPanel');
            const handle = document.getElementById('textPanelHandle');
            let dragging = false, moved = false, sx = 0, sy = 0, sl = 0, st = 0;

            handle.addEventListener('pointerdown', (e) => {
                if (e.target.closest('button')) return;
                dragging = true; moved = false;
                const r = panel.getBoundingClientRect();
                sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
                try { handle.setPointerCapture(e.pointerId); } catch (err) {}
                e.preventDefault();
                e.stopPropagation();
            });

            handle.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;      // 살짝 흔들린 건 '누름'
                moved = true;
                const p = clampPanelPos(sl + e.clientX - sx, st + e.clientY - sy, panel.offsetWidth, panel.offsetHeight);
                panel.style.left = p.l + 'px';
                panel.style.top = p.t + 'px';
                if (selectedElement) {
                    const er = selectedElement.getBoundingClientRect();
                    panelOffset = { dx: p.l - er.left, dy: p.t - er.top };
                }
            });

            const stop = () => { dragging = false; };
            /* 제목 줄 어디든(✕ 빼고) 한 번 누르면 접기 · 펴기 / 끌면 창 옮기기 */
            handle.addEventListener('pointerup', () => { const tap = dragging && !moved; stop(); if (tap) toggleTextPanelFold(); });
            handle.addEventListener('pointercancel', stop);
            window.addEventListener('resize', positionTextPanel);
        }
        function applyTextStyle() {
            const ta = getSelectedTextarea();
            if (!ta) return;
            const font = document.getElementById('textFontSelect').value;
            const color = document.getElementById('textColorInput').value;
            let size = parseInt(document.getElementById('textSizeInput').value);
            if (isNaN(size)) return;
            size = Math.max(8, Math.min(120, size));
            styleTextarea(ta, font, color, size);
        }

        window.openTextPanel = openTextPanel; window.panelKindOf = panelKindOf;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['textpanel'] = true;
