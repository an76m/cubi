/* 말랑달콤 다이어리 - js/penmemo.js
   📒 메모에 펜으로 글 쓰기 : 글씨 색 · 밑줄 · 커서 따라가기
   쓰는 부품 : pencup · textpanel · draw · app · pagesave */

        /* ---------- ✏️ 📒 수첩 모드 : 메모에 글 쓰기 (도련 · 2026-10-13)
           - 페이지의 메모(글상자 · 떡메)를 톡 눌러 쓰려는 순간 펜꽂이가 떠요 → 필기구를 위로 쏙 뽑아요
           - 색연필 = 그 색 · 연필 느낌 글씨 / 형광펜 = 글씨가 있는 줄마다 칠한 띠 / 지우개 = 원래 글씨로
           - 한 메모 = 마지막에 고른 필기구 하나 · 메모마다 저장돼요 (k 색 · hl 형광펜 색 · pn 연필 느낌)
           - 자판으로 쓰면 손에 든 필기구 끝이 커서를 따라가며 사각사각 움직여요
           - 다 쓰면 구석 작은 펜꽂이를 톡 (또는 꾹 집어 꽂기 · 메모 밖을 눌러도 쏙 들어가요)
           - ✕ 를 누르면 필기구 없이 그대로 써요 ---------- */
        const mhlOk = c => /^#[0-9a-f]{6}$/i.test(c || '');
        function mhlLook(ta, hl, pn) {                                        // 불러올 때 · 고를 때
            if (mhlOk(hl)) ta.dataset.hl = hl; else delete ta.dataset.hl;
            if (pn) ta.dataset.pn = 1; else delete ta.dataset.pn;
            ta.classList.toggle('pencil', !!pn);
            if (!ta.dataset.hl) { const l = ta.parentElement && ta.parentElement.querySelector(':scope > .mhl'); if (l) l.remove(); return; }
            mhlWatch(ta);
        }
        function mhlApply(ta, o) {
            const font = ta.dataset.font, size = ta.dataset.size;
            if (o.tool === 'pen') { styleTextarea(ta, font, o.color, size); mhlLook(ta, '', 1); }
            else if (o.tool === 'hi') { styleTextarea(ta, font, DEFAULT_TEXT_COLOR, size); mhlLook(ta, o.color, 0); }
            else { styleTextarea(ta, font, DEFAULT_TEXT_COLOR, size); mhlLook(ta, '', 0); }   // 지우개 = 원래 글씨
            if (typeof updateTextPanel === 'function') updateTextPanel();
            if (typeof saveData === 'function') saveData();
        }
        let mhlRO = null;
        function mhlWatch(ta) {                                               // 상자 크기가 바뀌거나 처음 보일 때 다시 칠해요
            if (!window.ResizeObserver) { requestAnimationFrame(() => mhlPaint(ta)); return; }
            if (!mhlRO) mhlRO = new ResizeObserver(es => es.forEach(e => { if (e.target.dataset.hl) mhlPaint(e.target); }));
            mhlRO.observe(ta);
            if (ta.isConnected) requestAnimationFrame(() => mhlPaint(ta));
        }
        let mhlMir = null;
        const MHL_COPY = ['boxSizing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'wordSpacing', 'textIndent', 'textAlign', 'tabSize'];
        function mhlMeasure(ta, upto) {                                      // 보이지 않는 복사본에 글씨를 넣고 재요 (돌리기 · 크기와 상관없는 원래 크기)
            if (!mhlMir) { mhlMir = document.createElement('div'); mhlMir.className = 'mhl-mirror'; mhlMir.setAttribute('aria-hidden', 'true'); document.body.appendChild(mhlMir); }
            const cs = getComputedStyle(ta); MHL_COPY.forEach(k => { mhlMir.style[k] = cs[k]; });
            mhlMir.style.width = ta.clientWidth + 'px'; mhlMir.style.boxSizing = 'border-box';   // 글씨가 줄 바뀌는 너비 (테두리 · 스크롤 막대 빼고)
            mhlMir.textContent = upto == null ? ta.value : ta.value.slice(0, upto);
            const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 18) * 1.2;
            return lh;
        }
        function mhlPaint(ta) {
            const el = ta.parentElement; if (!el || !ta.isConnected) return;
            let l = el.querySelector(':scope > .mhl');
            const c = ta.dataset.hl;
            if (!c) { if (l) l.remove(); return; }
            if (!l) { l = document.createElement('div'); l.className = 'mhl'; l.setAttribute('aria-hidden', 'true'); ta.after(l); }
            l.style.cssText = `left:${ta.offsetLeft}px;top:${ta.offsetTop}px;width:${ta.offsetWidth}px;height:${ta.offsetHeight}px`;
            l.textContent = '';
            if (!ta.value.trim()) return;
            const lh = mhlMeasure(ta), node = mhlMir.firstChild; if (!node) return;
            const rg = document.createRange(); rg.selectNodeContents(mhlMir);
            const base = mhlMir.getBoundingClientRect(), st = ta.scrollTop;
            let n = 0;
            for (const r of rg.getClientRects()) {                                // 글씨가 있는 줄 조각마다 띠 하나 (살짝 삐뚤게)
                if (r.width < 4) continue;
                const i = document.createElement('i'), wob = (n++ % 3 - 1) * .6;
                i.style.cssText = `left:${r.left - base.left - 3}px;top:${r.top - base.top + lh * .3 - st}px;width:${r.width + 6}px;height:${lh * .52}px;background:${c};transform:rotate(${wob}deg)`;
                l.appendChild(i);
            }
        }
        /* 커서 자리 (화면 좌표) : 복사본으로 상자 안 자리를 재고 → 상자 안에 작은 점을 놓아 돌리기 · 크기 · 확대까지 그대로 */
        function mfCaret(ta) {
            const lh = mhlMeasure(ta, ta.selectionEnd == null ? ta.value.length : ta.selectionEnd);
            const mk = document.createElement('span'); mk.textContent = '\u200b'; mhlMir.appendChild(mk);
            const x = ta.offsetLeft + mk.offsetLeft + 1, y = ta.offsetTop + mk.offsetTop + lh * .78 - ta.scrollTop;
            const el = ta.parentElement; let pr = el.querySelector(':scope > .mf-probe');
            if (!pr) { pr = document.createElement('i'); pr.className = 'mf-probe'; el.appendChild(pr); }
            pr.style.left = x + 'px'; pr.style.top = y + 'px';
            const r = pr.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
        }
        const mf = { pos: null, target: null, raf: 0, wig: 0, last: 0 };
        function mfAim() {
            const ta = pcS.memo; if (!ta || !pcS.held || pcS.carry || document.activeElement !== ta) return;
            mf.target = mfCaret(ta); if (!mf.pos) mf.pos = (pcS.tip || mf.target).slice();
            if (!mf.raf) { mf.last = performance.now(); mf.raf = requestAnimationFrame(mfFrame); }
        }
        function mfFrame(now) {
            mf.raf = 0; if (!mf.target || !pcS.held || pcS.carry || !pcS.memo) return;
            const dt = Math.min(50, now - mf.last), k = 1 - Math.pow(.001, dt / 240); mf.last = now;
            mf.pos[0] += (mf.target[0] - mf.pos[0]) * k; mf.pos[1] += (mf.target[1] - mf.pos[1]) * k; mf.wig = Math.max(0, mf.wig - dt / 320);
            const w = mf.wig, t = now / 1000;                                   // 사각사각 : 처음과 크게 한 것의 중간 (도련 · 2026-10-13)
            const dx = Math.sin(t * 42) * 4.35 * w, dy = Math.cos(t * 29) * 2.95 * w - 2 * w, da = Math.sin(t * 33) * 3 * w;   // 좌우 · 위아래 · 기울기
            pcHeldAt(mf.pos[0] + dx, mf.pos[1] + dy, da);
            if (Math.abs(mf.target[0] - mf.pos[0]) > .2 || Math.abs(mf.target[1] - mf.pos[1]) > .2 || mf.wig > 0) mf.raf = requestAnimationFrame(mfFrame);
        }
        function mfWrite() {                                                   // 손을 뗀 그 자리에서 메모로 → 커서 따라가기
            const ta = pcS.memo; if (!ta) return;
            mf.pos = pcS.tip ? pcS.tip.slice() : null;
            pcS.memoFocus = true;
            try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); }
            pcS.memoFocus = false;
            mfAim();
        }
        function pcOpenMemo(ta) {
            if (dw.on) return;
            pcOpen(ta); mf.pos = null;
            drq('pcRoom').classList.add('memo');
            drq('pcRoom').querySelector('.pc-hint').innerHTML = '쓸 필기구를 <b>위로 쏙</b> 뽑아요 · ✕ 는 그냥 쓰기';
        }
        function pcMemoSkip() {                                                // ✕ : 필기구 없이 그대로 써요
            const ta = pcS.memo; pcMemoEnd();
            if (ta && ta.isConnected) { pcS.memoFocus = true; try { ta.focus({ preventScroll: true }); } catch (e) {} pcS.memoFocus = false; }
        }
        function pcMemoEnd() {
            if (!pcS.memo) return;
            const ta = pcS.memo; pcS.memo = null; mf.target = null;
            const pr = ta.parentElement && ta.parentElement.querySelector(':scope > .mf-probe'); if (pr) pr.remove();
            const r = drq('pcRoom'); if (r) r.classList.remove('memo');
            pcClose();
        }
        /* 수첩 모드에서 메모를 톡 눌러 쓰려는 순간 (끌어서 옮기는 건 그대로) */
        let mfTapAt = 0, mfTapTa = null;
        document.addEventListener('pointerdown', e => {
            const ta = e.target && e.target.closest && e.target.closest('#canvasArea .element-box > textarea');
            mfTapTa = ta; mfTapAt = ta ? performance.now() : 0;
        }, true);
        document.addEventListener('focusin', e => {
            const ta = e.target;
            if (dw.on || pcS.memoFocus || ta.tagName !== 'TEXTAREA' || ta.readOnly || !ta.closest('#canvasArea .element-box')) return;
            if (pcS.memo === ta) { mfAim(); return; }
            if (ta !== mfTapTa || performance.now() - mfTapAt > 1500) return;     // 손으로 누른 때만
            if (pcS.memo) pcMemoEnd();
            ta.blur();                                                         // 자판은 필기구를 뽑은 뒤에 올라와요
            pcOpenMemo(ta);
        });
        document.addEventListener('focusout', e => {
            const ta = pcS.memo; if (!ta || e.target !== ta) return;
            setTimeout(() => {
                if (pcS.memo !== ta || document.activeElement === ta || pcS.carry || pcS.press || !pcS.held) return;
                pcPutBack();                                                   // 메모 밖을 누르면 필기구는 쏙 펜꽂이로
            }, 300);
        });
        document.addEventListener('selectionchange', () => { if (pcS.memo) mfAim(); });
        document.addEventListener('input', e => { const ta = e.target; if (ta && ta.dataset && ta.dataset.hl) mhlPaint(ta); if (pcS.memo === ta) { mf.wig = 1; mfAim(); } }, true);
        document.addEventListener('compositionupdate', e => { if (pcS.memo === e.target) { mf.wig = 1; requestAnimationFrame(() => { if (e.target.dataset.hl) mhlPaint(e.target); mfAim(); }); } }, true);
        ['keyup', 'click', 'scroll'].forEach(t => document.addEventListener(t, e => { if (pcS.memo && e.target === pcS.memo) { if (t === 'scroll' && pcS.memo.dataset.hl) mhlPaint(pcS.memo); mfAim(); } }, true));

        window.mhlLook = mhlLook; window.mhlPaint = mhlPaint;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['penmemo'] = true;
