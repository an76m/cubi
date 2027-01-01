/* 말랑달콤 다이어리 - js/doll-place.js
   🏷 완성한 인형을 페이지 · 씰로
   쓰는 부품 : app · pagesave · pagedone · dyview · elmove · stickermaker · doll-render */

        /* =====================================================================
           📔 일기 페이지와 연결
           ===================================================================== */
        function attachDollToPage(d) {
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!<br><span style="font-size:12px;color:#777;">표지를 넘긴 뒤 다시 붙여 주세요. 인형돌은 내 인형돌 모음에 저장되어 있어요.</span>'); return false; }
            if (window.pgOtherSay && pgOtherSay()) return;                     // ✋ 다른 페이지를 꾸미던 중 = 붙이기 전에 물어요 (js/pagedone.js · 도련 12-18)
            const el = createElementFromData({ type: 'doll', content: d, width: '130px', posX: 90 + (window.dyVisX ? dyVisX() : 0), posY: 60, scale: 1, rotation: 0, zIndex: zIndexCounter }, true);
            document.getElementById('canvasArea').appendChild(el);
            selectElement(el);
            saveData(false);
            return true;
        }
        /* 🏷️ 완성한 인형돌 → 씰스티커 (도련 12-19 '붙이기보다 씰스티커로 만들어 씰 보관함에 · 다꾸할 때 서랍에서 꺼내 붙여요 · 만드는 팝업창')
             물음 창 (인형돌 그림 · [🏷️ 씰스티커 만들기] [취소]) → 하얀 칼선 (pelBake) → 🗄️ 서랍 🏷️ 씰 보관함 종이 한 장 (smAdd · 포토부스와 같아요) · 누를 때마다 한 장 · 인형돌은 모음에 그대로 */
        function dollSeal(d) { return window.sealMake ? sealMake(dollDataUrl(d, { bg: false, pfx: 'seal', crop: true }), '인형돌') : false; }   // 🏷️ 공통 창 (js/stickermaker.js sealMake)
        /* 일기 페이지에 붙은 인형 만들기 (pagesave.js 의 createElementFromData 에서 사용) */
        function buildPlacedDoll(el, content, interactive) {
            const d = sanitizeDoll(content);
            if (!d) {
                const span = document.createElement('span');
                span.style.cssText = 'font-size:45px; display:inline-block;';
                span.textContent = '👧';
                el.appendChild(span);
                return;
            }
            el.dataset.doll = JSON.stringify(d);
            const img = document.createElement('img');
            img.alt = '인형돌';
            img.src = dollDataUrl(d, { bg: false, crop: true, live: true });
            el.appendChild(img);
            if (!el.style.width) el.style.width = '130px';   // 🔒 일기에 붙인 인형돌은 고칠 수 없어요 (두 번 눌러 고치기 영구 삭제 · 도련 12-18 '다꾸한 건 수정이 되면 안 돼')
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-place'] = true;
