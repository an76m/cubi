/* 말랑달콤 다이어리 - js/winmove.js
   ✋ 창 옮기기 : 하단 메뉴에서 뜨는 창을 위 제목 줄로 끌어 옮기고 · 👀 꾹 누르는 동안 비쳐 보여요
   쓰는 부품 : js/util.js (clampN) · 새 창도 옮기게 하려면 = 아래 WIN_IDS 에 한 줄 */

        /* ---------- 스킨 창 : 제목을 끌어서 옮기기 · 👀 꾹 눌러 다이어리 보기 ----------
           페이지 색을 바꾸면서 뒤의 다이어리가 어떻게 바뀌는지 볼 수 있게 */
        (function winMove() {
            const moved = new Set();
            const clamp = clampN;   // 🧰 js/util.js
            /* ✋ 하단 메뉴 '다이어리' · '스티커' 에서 뜨는 창은 모두 위 제목 줄을 잡고 옮겨요 (도련 10-19 · 📒 수첩으로 뜬 창은 js/stknote.js snbMovable) */
            const WIN_IDS = ['skinModal', 'patternModal', 'makerModal', 'stickerToolModal', 'stickerSrcModal', 'leafMakeModal', 'basketModal', 'basketKindModal', 'shelfKindModal', 'paperModal', 'tteokModal', 'leafModal', 'deskBoxModal'];   /* 📦 소품함도 (도련 10-28) */
            document.querySelectorAll('.modal.skin-float, ' + WIN_IDS.map(id => '#' + id).join(', ')).forEach(modal => {
                const box = modal.querySelector('.modal-content');
                const title = box && box.querySelector('.modal-title');
                if (!title) return;
                title.classList.add('drag-title');
                title.title = '끌어서 창을 옮길 수 있어요';
                let start = null;
                box.addEventListener('pointerdown', e => {
                    if (e.button > 0 || modal.classList.contains('snb-on') || e.target.closest('button, input, select, textarea')) return;   // 제목 줄의 ← · ✕ · 👀 버튼은 끌기 아님
                    if (!title.contains(e.target) && !e.target.closest('.win-grip') && !(e.target === box && e.clientY <= title.getBoundingClientRect().bottom)) return;   // 제목 줄 · 그 위 빈 띠 · .win-grip = 제목 없는 창의 손잡이 (🗄️ 스티커 서랍 윗판 · 도련 11-05)
                    start = { x: e.clientX, y: e.clientY, ox: parseFloat(box.style.left) || 0, oy: parseFloat(box.style.top) || 0 };
                    box.setPointerCapture(e.pointerId);
                    e.preventDefault();
                });
                box.addEventListener('pointermove', e => {
                    if (!start) return;
                    const r = box.getBoundingClientRect(), px = parseFloat(box.style.left) || 0, py = parseFloat(box.style.top) || 0;
                    /* 창이 화면 밖으로 나가지 않게 (창 전체가 화면 안에) */
                    const baseL = r.left - px, baseT = r.top - py;
                    const x = clamp(start.ox + e.clientX - start.x, -baseL, Math.max(-baseL, window.innerWidth - r.width - baseL));
                    const y = clamp(start.oy + e.clientY - start.y, -baseT, Math.max(-baseT, window.innerHeight - r.height - baseT));
                    moved.add(modal.id);
                    box.style.position = 'relative'; box.style.left = x + 'px'; box.style.top = y + 'px';   // transform 이 아니라 left · top : 창이 따로 겹 층을 만들지 않아야 ← · ✕ 버튼이 테이프 위에 나와요
                    box.dispatchEvent(new Event('dk-move'));                   // 창이 뜨는 중심도 창을 따라가게 (js/dakku.js dkOrigin)
                });
                const end = () => { start = null; };
                box.addEventListener('pointerup', end);
                box.addEventListener('pointercancel', end);
            });
            /* 화면 크기가 바뀌면(폰 돌리기 등) 옮겨 둔 창은 가운데로 */
            window.addEventListener('resize', () => {
                moved.forEach(id => { const m = document.getElementById(id), b = m && m.querySelector('.modal-content'); if (b && !m.classList.contains('snb-on')) { b.style.left = b.style.top = ''; b.dispatchEvent(new Event('dk-move')); } });
                moved.clear();
            });
            /* 👀 버튼 : 누르고 있는 동안 창을 투명하게 */
            document.querySelectorAll('.skin-peek-btn').forEach(btn => {
                const box = btn.closest('.modal-content');
                const on = e => { e.preventDefault(); box.classList.add('peeking'); };
                const off = () => box.classList.remove('peeking');
                btn.addEventListener('pointerdown', on);
                ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, off));
                btn.addEventListener('contextmenu', e => e.preventDefault());
            });
        })();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['winmove'] = true;
