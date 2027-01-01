/* 말랑달콤 다이어리 - js/elements.js
   🖼 페이지에 붙이기 : 글 · 그림 넣기 · 크기 · 처음 자리
   쓰는 부품 : app · space · dyturn · textpanel · elmove · imgsmall · pagedone */

/* 스티커/글/이미지 추가 · 라이브러리 · 요소 이동/회전/크기 · 페이지 내용 저장(saveData)/불러오기
   ※ 파일 불러오는 순서: drive → app → page → elements → settings → service (index.html 참고) */
        function addText() {
            if (window.pgOtherSay && pgOtherSay()) return null;              // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js · 도련 12-18)
            const el = document.createElement('div');
            el.className = 'element-box';
            el.style.width = '160px';
            el.style.height = '80px';
            const ta = document.createElement('textarea');
            ta.placeholder = '글을 입력하세요...';
            styleTextarea(ta, DEFAULT_TEXT_FONT, DEFAULT_TEXT_COLOR, DEFAULT_TEXT_SIZE);
            el.appendChild(ta);
            makeTransformable(el);
            if (window.tmPlace) tmPlace(el);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            return el;                                                       // 붙인 글상자 (막혔으면 null · 메모지 · 떡메가 써요)
        }
        function resolveSrc(p) {
            return /^(https?:|data:|blob:)/i.test(p) ? p : p.split('/').map(encodeURIComponent).join('/');
        }
        function bindImage(img, src, fallback) {
            img.dataset.src = src;
            img.onerror = () => {
                if (fallback && img.src !== fallback) { img.src = fallback; }
                else { img.classList.add('broken'); img.alt = '⚠ ' + src; }
            };
            img.src = resolveSrc(src);
            inlineImage(img);
        }
        /* 🗜 앱에서 그림 굽기 = 하나로 → 🗜 그림 굽기 엔진 js/imgsmall.js imgBake (도련 11-17 : 상품공방 · AI · 앱이 같은 규칙 · 원본 모습 그대로 · 용량은 가장 작게)
           96색 이하 = 원본 무손실 · 96색으로 줄여도 눈에 띄게 바뀐 점이 10% 이하 = 96색 무손실 · 사진 같은 그림 = JPG / WebP 0.9 (작은 것)
           무손실 = WebP (WASM · 사파리도) · cvSmall = 바로 굽기 (기다릴 수 없는 곳) · 기다려도 되는 곳은 imgBakeBest (페이지에 담기 = inlineImage · 받은 파일이 더 작으면 그대로) */
        function cvSmall(c) {
            if (window.imgBake) { try { return imgBake(c); } catch (e) { console.warn('🗜 그림 굽기', e); } }
            return c.toDataURL('image/png');
        }
        window.cvSmall = cvSmall;
        /* 🖼️ 페이지 그림은 주소가 아닌 그림 그대로(data) 일기 JSON에 담아요 (확정 원칙)
           → 불러올 때 개발자 구글 드라이브 · 앱스크립트 트래픽 0 · 주소로 붙은 그림은 한 번 그려서 바꾼 뒤 저장
           - 긴 변 최대 1000px · 🗜 그림 굽기 엔진 imgBakeBest 로 가장 작게 (받은 파일이 더 작으면 그대로) */
        const INLINE_MAX = 1000;
        function inlineImage(img) {
            const src = img.dataset.src;
            if (!src || src.startsWith('data:')) return;
            const im = new Image();
            im.crossOrigin = 'anonymous';
            const put = url => {
                if (img.dataset.src !== src || !url) return;
                img.dataset.src = url; img.src = url;
                if (img.isConnected && typeof saveData === 'function') saveData(false);
            };
            const baked = async orig => {                                       // 🗜 그림 굽기 엔진 가장 작게 (imgBakeBest · orig = 받은 파일이 더 작으면 그대로 · 도련 11-30 : 상품공방 · AI 와 같은 엔진)
                try {
                    const k = Math.min(1, INLINE_MAX / Math.max(im.naturalWidth, im.naturalHeight));
                    const w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
                    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
                    cv.getContext('2d').drawImage(im, 0, 0, w, h);
                    return (await imgBakeBest(cv, orig ? { orig } : {})).url;
                } catch (e) { return orig || ''; }
            };
            im.onload = () => {
                if (img.dataset.src !== src || !im.naturalWidth) return;
                if (Math.max(im.naturalWidth, im.naturalHeight) > INLINE_MAX || /\.svg(\?|$)/i.test(src)) { baked().then(put); return; }
                fetch(im.src).then(r => r.ok ? r.blob() : null).then(b => {             // 줄일 필요가 없으면 받은 파일도 후보 (서버 스티커는 보통 그대로 · 도련 11-04)
                    if (!b || !/^image\/(png|jpeg|webp)$/.test(b.type)) { baked().then(put); return; }
                    const r = new FileReader();
                    r.onload = () => baked(String(r.result)).then(put);
                    r.onerror = () => baked().then(put); r.readAsDataURL(b);
                }).catch(() => baked().then(put));
            };
            im.src = resolveSrc(src);
        }
        function addImage(src, fallback) {
            if (!spOpen()) { showMsg('먼저 다이어리를 열어주세요!'); return false; }   // 🏠 지금 공간 (진짜 다이어리 · 🏪 연습장 · js/space.js)
            if (spKeep() && window.pgOtherSay && pgOtherSay()) return false;   // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js)
            const el = document.createElement('div');
            el.className = 'element-box';
            el.style.width = '150px';
            const img = document.createElement('img');
            bindImage(img, src, fallback);
            el.appendChild(img);
            makeTransformable(el);
            const at = spKeep() && window.tmPlace && tmPlace(el);              // 👆 페이지 빈 곳 메뉴로 부른 자리 (진짜 다이어리만)
            spPage().appendChild(el);
            if (!at) elCenter(el);
            return true;
        }
        /* 🖼️ 스티커는 늘 원본 크기 그대로 (그림 1px = 페이지 1px · 도련 · 2026-10-16) : 그림이 다 오면 (붙이는 쪽이 자리를 정한 뒤) 크기만 원본으로 · 가운데는 그대로
           씰(하얀 종이) · 조각 봉투 · 작게 보이던 것도 붙는 순간 원본 크기 · 페이지보다 크면 페이지 밖으로 넘쳐요
           (🎀 테이프 · 카드 · 그림 그리기 · 📄 모조지스티커처럼 크기를 정해 두고 붙는 것은 그대로) */
        /* 📄 페이지에 놓기 하나 (도련 11-13 · 🏷️ 씰 · 🧩 조각 · 📄 모조지 · 🍡 떡메 · 원본 크기 맞추기가 같이 써요)
           pageK(pg) = { r: 페이지 화면 상자, k: 확대 비율 } · pageIn(r, x, y) = 화면 점을 페이지 안으로 · elPut = 자리 · 돌기 쓰기
           elCenterTo = 상자 가운데를 화면 점(cx, cy)에 맞춰요 (페이지 안 다른 것들 때문에 생기는 차이까지)
           elPlace = 크기 · 돌기 정하고 → (mid) → 가운데 맞추기 · PADB 14 = .element-box 안쪽 여백 6px · 테두리 1px (양쪽) */
        const pageK = pg => { const r = window.dyRect ? dyRect(pg) : pg.getBoundingClientRect(); return { r, k: r.width / (pg.offsetWidth || r.width) || 1 }; };   // 🔄 r = 안 돌린 상자 (js/dyturn.js dyRect)
        const pageIn = (r, x, y) => { const v = window.dyIn ? dyIn(x, y) : [x, y], c = [Math.min(r.right, Math.max(r.left, v[0])), Math.min(r.bottom, Math.max(r.top, v[1]))]; return window.dyOut ? dyOut(c[0], c[1]) : c; };   // 🔄 화면 점 그대로 받고 돌려줘요
        function elPut(el, x, y, deg) { el.dataset.posX = x; el.dataset.posY = y; el.style.transform = `translate(${x}px, ${y}px) scale(1) rotate(${deg}deg)`; }
        function elCenterTo(el, cx, cy, k, deg) { const b = window.dyRect ? dyRect(el) : el.getBoundingClientRect(); [cx, cy] = window.dyIn ? dyIn(cx, cy) : [cx, cy]; elPut(el, Math.round(+el.dataset.posX + (cx - (b.left + b.width / 2)) / k), Math.round(+el.dataset.posY + (cy - (b.top + b.height / 2)) / k), deg); }
        function elPlace(el, P, cx, cy, w, h, deg, mid) {
            const { r, k } = P; el.style.width = w + 'px'; el.style.height = h + 'px'; el.dataset.rotation = deg;
            if (mid) mid();
            { const v = window.dyIn ? dyIn(cx, cy) : [cx, cy]; elPut(el, Math.round((v[0] - r.left) / k - (w + 14) / 2), Math.round((v[1] - r.top) / k - (h + 14) / 2), deg); }   // 🔄 화면 점 → 안 돌린 점
            elCenterTo(el, cx, cy, k, deg);
        }
        window.pageK = pageK; window.pageIn = pageIn; window.elPut = elPut; window.elCenterTo = elCenterTo; window.elPlace = elPlace;
        function elOrig(el) { const img = el && el.querySelector(':scope > img'); if (img) elRealSize(el, img); }
        function elRealSize(el, img) {
            const go = () => requestAnimationFrame(() => requestAnimationFrame(() => {
                const w = img.naturalWidth, h = img.naturalHeight; if (!el.isConnected || !w || !h) return;
                const b0 = el.getBoundingClientRect(), c0 = [b0.left + b0.width / 2, b0.top + b0.height / 2];
                const k = window.dyImgK && spKeep() ? dyImgK() : 1;              // 📏 스티커 그림 1px → 페이지 px (실제 크기 비율 · js/dytypes.js · 🏪 연습장은 그대로)
                el.style.width = w * k + 'px'; el.style.height = el.style.height ? h * k + 'px' : ''; el.dataset.scale = 1;
                elCenterTo(el, c0[0], c0[1], pageK(spPage()).k, el.dataset.rotation || 0);   // 📄 페이지에 놓기 하나
                spSave(false);
            }));
            if (img.complete && img.naturalWidth) setTimeout(go, 60); else img.addEventListener('load', () => setTimeout(go, 60), { once: true });
        }
        /* 📍 꺼낸 스티커는 배경(화면) 한가운데에 놓여요 (화면 가운데가 페이지 밖이면 페이지 안에서 가장 가까운 곳)
           - 처음 자리(100, 100) 그대로일 때만 : 떼어 붙이기 · 필기구처럼 부른 곳에서 자리를 정했으면 그대로 둬요
           - 그림은 다 불러온 뒤 크기를 재서 맞춰요 */
        function elCenter(el) {
            const go = () => {
                if (!el.isConnected || +el.dataset.posX !== (el._p0 ?? 100) || el.dataset.posY !== '100') return;
                const pg = spPage(), r0 = window.dyRect ? dyRect(pg) : pg.getBoundingClientRect(), k = r0.width / (pg.offsetWidth || r0.width) || 1, r = spRect(), V = (x, y) => window.dyIn ? dyIn(x, y) : [x, y];   // 🔄
                const put = (x, y) => { el.dataset.posX = x; el.dataset.posY = y; el.style.transform = `translate(${x}px, ${y}px) scale(${el.dataset.scale || 1}) rotate(${el.dataset.rotation || 0}deg)`; };
                put(0, 0);
                const b = el.getBoundingClientRect(), hw = Math.min(b.width, r.width) / 2, hh = Math.min(b.height, r.height) / 2;
                const cx = Math.min(r.right - hw, Math.max(r.left + hw, window.innerWidth / 2)), cy = Math.min(r.bottom - hh, Math.max(r.top + hh, window.innerHeight / 2));
                { const p = V(cx, cy), q = V(b.left + b.width / 2, b.top + b.height / 2); put(Math.round((p[0] - q[0]) / k), Math.round((p[1] - q[1]) / k)); }
                if (selectedElement === el && typeof positionTextPanel === 'function') positionTextPanel();
                spSave(false);
            };
            const img = el.querySelector('img');
            if (img && !img.complete) { img.addEventListener('load', () => requestAnimationFrame(go), { once: true }); img.addEventListener('error', () => requestAnimationFrame(go), { once: true }); }
            else requestAnimationFrame(go);
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['elements'] = true;
