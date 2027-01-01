/* 말랑달콤 다이어리 - js/gdtape.js
   🩹 양면테이프 : 들고 끌면 끈 만큼 발라져요 (페이지 꾸밈 그림으로 붙어요)
   쓰는 부품 : gdhand · space · bdfree · pagesave · app · bdring */

        /* 🩹 양면테이프 : 들고 끌면 끈 만큼 테이프가 발라져요 → 페이지 꾸밈(그림)으로 붙어요 (핀셋으로 옮기고 지울 수 있어요) */
        function gdTapePv() {
            const g = gdG, a = gdTo(g.a.x, g.a.y), b = gdTo(g.b.x, g.b.y), L = Math.hypot(b.x - a.x, b.y - a.y);
            Object.assign(g.pv.style, { left: a.x + 'px', top: (a.y - 6) + 'px', width: L + 'px', transform: `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)` });
        }

        function gdTapeAdd(A, B) {
            if (Math.hypot(B.x - A.x, B.y - A.y) < 10) return;
            let a, b, sd = null;
            if (gdFree()) {                                                       // 📄 두 쪽에 걸쳐 바르면 : 가운데가 놓일 쪽 기준으로 양 끝을 (붙은 뒤 그 쪽과 같이 움직여도 제자리)
                sd = gdSide((A.x + B.x) / 2, (A.y + B.y) / 2);
                a = gdCv(A.x, A.y, sd); b = gdCv(B.x, B.y, sd);
            } else { a = gdCv(A.x, A.y); b = gdCv(B.x, B.y); }
            const L = Math.max(8, Math.round(Math.hypot(b.x - a.x, b.y - a.y))), TH = 12;
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="gd-tape" width="${L}" height="${TH}" viewBox="0 0 ${L} ${TH}"><rect y="1" width="${L}" height="${TH - 2}" rx="1.5" fill="#f3e6cf"/><rect y="1.6" width="${L}" height="2" fill="#fff" fill-opacity=".6"/><rect y="${TH - 3.4}" width="${L}" height="1.6" fill="#cdb894" fill-opacity=".55"/></svg>`;
            const el = createElementFromData({ type: 'image', content: svgData(svg), width: L + 'px', height: TH + 'px', posX: 0, posY: 0, scale: 1, rotation: Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 1800 / Math.PI) / 10, zIndex: zIndexCounter++ }, true);
            el.dataset.ts = 1;                                                  // 📷 사진 꾸미기 창이 안 떠요
            spPage().appendChild(el);
            const x = Math.round((a.x + b.x) / 2 - el.offsetWidth / 2 - el.offsetLeft), y = Math.round((a.y + b.y) / 2 - el.offsetHeight / 2 - el.offsetTop);
            el.dataset.posX = x; el.dataset.posY = y; el.style.transform = `translate(${x}px, ${y}px) scale(1) rotate(${el.dataset.rotation}deg)`;
            if (gdFree()) { bdPin(el, sd); bdSides(); bdFreeApply(); }           // 📄 링을 연 뒤엔 그 쪽과 같이 (바로)
            spSave(false);
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['gdtape'] = true;
