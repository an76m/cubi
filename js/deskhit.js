/* 말랑달콤 다이어리 - js/deskhit.js
   👆 소품 그림에서 보이는 곳만 눌리게
   쓰는 부품 : deskitem · desklights · uimode · deskdrawer · deskcustom · deskfn */

        /* 다이어리를 펴 둔 동안 : 소품은 다이어리 뒤라 직접 안 눌려요 → 빈 곳을 톡 한 자리에 기능 소품이 맨 앞에 보이면 그 기능 (js/drive.js) */
        /* 👆 누르는 곳 = 그림 모양대로 (도련 10-28 · 소품 네모 칸이 아니라 그림이 그려진 곳만 · 투명한 곳은 아래 소품으로) · 한 가지 방법 (도련 11-12 · 코드 정리 : 소품 그림 · 앞벽 마스크 같은 읽기)
             dkPix(그림, 'a' 투명도 | 'm' 마스크 하얀 정도) = 작은 지도 (가로 최대 160칸 · 한 번 만들어 기억) · dkPixAt = 그 화면 자리 값 (테두리는 주변 r 칸 넉넉하게)
             dkBody(소품, x, y) = 'front' 담는 소품의 앞벽(상품공방 '앞벽 마스크' 하얀 곳) · 'solid' 그림 위 · '' 투명한 곳 → 앞벽 = 담긴 것 말고 그 소품 (dkMaskWire) · 투명 = 아래 소품으로 (dkHitWire) */
        const DK_PIX = new Map();                                                 // 'a|주소' · 'm|주소' → { w, h, v: Uint8Array } | 'wait' | 'bad'
        function dkPix(src, mode, img) {
            const key = mode + '|' + src, m = DK_PIX.get(key); if (m) return m.v ? m : null;
            const read = im => { try {
                const k = Math.min(1, 160 / im.naturalWidth), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
                const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
                const d = x.getImageData(0, 0, w, h).data, v = new Uint8Array(w * h);
                for (let i = 0; i < v.length; i++) v[i] = mode === 'm' ? Math.round(d[i * 4 + 3] / 255 * (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3) : d[i * 4 + 3];   // 마스크 = 하얀 정도 · 그림 = 투명도
                DK_PIX.set(key, { w, h, v });
            } catch (e) { DK_PIX.set(key, 'bad'); } };                            // 읽을 수 없는 그림
            if (img && img.complete && img.naturalWidth) { read(img); const r = DK_PIX.get(key); return r.v ? r : null; }   // 화면에 이미 있는 그림 = 바로
            DK_PIX.set(key, 'wait');
            const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => read(im); im.onerror = () => DK_PIX.set(key, 'bad');
            if (img) img.addEventListener('load', () => { if (DK_PIX.get(key) === 'wait') DK_PIX.delete(key); }, { once: true });
            im.src = new URL(src, location.href).href;
            return null;
        }
        function dkPixAt(m, el, cx, cy, r, cut) {                                 // 소품 그림 칸 기준 그 자리 값이 cut 넘나요
            const im = el.querySelector(':scope > img') || el, R = im.getBoundingClientRect(); if (!R.width) return false;
            const fx = el.classList.contains('dk-fl') ? R.right - cx : cx - R.left, px = Math.floor(fx / R.width * m.w), py = Math.floor((cy - R.top) / R.height * m.h);   // ↔ 돌린 소품
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = px + dx, y = py + dy; if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.v[y * m.w + x] > cut) return true; }
            return false;
        }
        function dkBody(el, cx, cy) {
            if (el.classList.contains('dk-lt')) return window.dlSolid && dlSolid(el, cx, cy) ? 'solid' : '';   // 💡 전구줄 = 줄 · 전구 위 (js/desklights.js)
            const img = el.querySelector(':scope > img'), R = (img || el).getBoundingClientRect();
            if (cx < R.left || cx > R.right || cy < R.top || cy > R.bottom) return '';
            const d = dkDef(el);
            if (d.front && d.hold) {                                              // 🧺 담는 소품 = 앞벽 먼저
                const mk = dkPix(d.front, 'm');
                if (mk ? dkPixAt(mk, el, cx, cy, 0, 128) : (Array.isArray(d.mouth) && (cy - R.top) / R.height * 100 >= d.mouth[2])) return 'front';   // 못 읽었으면 = 입구 줄 아래
            }
            const src = img && (img.currentSrc || img.src), m = src && dkPix(src, 'a', img);
            return !m || dkPixAt(m, el, cx, cy, 2, 40) ? 'solid' : '';           // 읽을 수 없는 그림이면 네모 전체
        }
        const dkSolidAt = (el, cx, cy) => !!dkBody(el, cx, cy);
        function dkItemsAt(cx, cy) {                                              // 그 자리의 소품 (위에 보이는 것부터)
            const seen = new Set();
            return document.elementsFromPoint(cx, cy).map(e => e.closest && e.closest('#deskStage .desk-item')).filter(e => e && !seen.has(e) && seen.add(e));
        }
        window.dkMaskWarm = () => DESK_ITEMS.forEach(d => { if (d.front && d.hold) dkPix(d.front, 'm'); });   // 앞벽 지도 미리
        (function dkMaskWire() {                                                  // 👆 앞벽 누르기 = 그 소품 (담긴 것보다 먼저 · 평소 책상 · 💻 📲)
            let p = null;
            document.addEventListener('pointerdown', ev => {
                if (ev.button > 0 || DK.edit || !UI.desk() || ev.dkPass) return;
                const st = document.getElementById('deskStage'), t = ev.target; if (!st || !t || !t.closest || !st.contains(t)) return;
                if (!t.closest('#deskStage .desk-item')) return;
                const top = dkItemsAt(ev.clientX, ev.clientY).find(e => dkSolidAt(e, ev.clientX, ev.clientY)); if (!top || dkBody(top, ev.clientX, ev.clientY) !== 'front') return;   // 그 자리 맨 위 소품(투명한 곳은 건너뛰고)의 앞벽일 때만
                ev.stopImmediatePropagation(); ev.preventDefault();
                p = { el: top, id: ev.pointerId, x: ev.clientX, y: ev.clientY };
            }, true);
            const up = ev => {
                if (!p || ev.pointerId !== p.id) return; const q = p; p = null; ev.stopImmediatePropagation(); eat = Date.now();
                if (ev.type === 'pointerup' && Math.hypot(ev.clientX - q.x, ev.clientY - q.y) < 12) dkHomeTap(q.el, ev.clientX, ev.clientY);   // 톡 = 확대 (밖에 나온 담을 것이 있으면 넣기 · dkHomeTap 그대로)
            };
            document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
            let eat = 0; document.addEventListener('click', ev => { if (Date.now() - eat < 400) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);   // 뒤따르는 click 은 담긴 것으로 안 가요
        })();
        (function dkHitWire() {                                                   // 투명한 곳을 누르면 그 아래 소품으로 넘겨요
            let off = [];
            const back = () => { off.forEach(e => { e.style.pointerEvents = ''; }); off = []; };
            document.addEventListener('pointerdown', ev => {
                if (ev.dkPass || !ev.target.closest || !ev.target.closest('#deskStage .desk-item')) return;
                const L = dkItemsAt(ev.clientX, ev.clientY), i = L.findIndex(e => dkSolidAt(e, ev.clientX, ev.clientY));
                if (i === 0) return;                                              // 맨 위 소품의 그림 위 = 그대로
                if (i < 0 && DK.edit && L[0] && L[0].classList.contains('dk-lt')) return;   // 💡 전구줄 네모 안 빈 곳 (아래에 다른 소품이 없으면) = 줄째 옮기기 (🛠 꾸미기 · 🏪 적용해보기 · 도련 11-12)
                ev.stopPropagation(); ev.preventDefault();
                back(); off = i < 0 ? L : L.slice(0, i); off.forEach(e => { e.style.pointerEvents = 'none'; });
                const t = document.elementFromPoint(ev.clientX, ev.clientY); if (!t) { back(); return; }
                const n = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, clientX: ev.clientX, clientY: ev.clientY, screenX: ev.screenX, screenY: ev.screenY, pointerId: ev.pointerId, pointerType: ev.pointerType, isPrimary: ev.isPrimary, button: ev.button, buttons: ev.buttons });
                try { if (ev.target.hasPointerCapture && ev.target.hasPointerCapture(ev.pointerId)) ev.target.releasePointerCapture(ev.pointerId); } catch (e) {}   // 📱 터치(아이패드)는 처음 누른 그림이 손가락을 붙잡아서 손 뗀 신호가 아래 소품에 안 가요 → 놓아 줘요 (도련 10-28 : 스탠드 뒤 시계 ⚙ 설정이 안 열림)
                n.dkPass = true; t.dispatchEvent(n);
                const end = () => { setTimeout(back, 60); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); };
                addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
            }, true);
        })();
        function deskTapAt(x, y) {
            if (UI.menu() || DK.edit) return false;
            const top = [...document.querySelectorAll('#deskStage .desk-item')].filter(el => dkSolidAt(el, x, y))   // 그림 모양대로
                .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
            if (!top) return false;
            if (window.dcTap && dcTap(top, x, y)) return true;
            if (dkHomeTap(top, x, y)) return true;
            if (!top.dataset.fn) return false;
            deskRun(top.dataset.fn); return true;
        }

        window.deskTapAt = deskTapAt;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskhit'] = true;
