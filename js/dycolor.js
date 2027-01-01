/* 말랑달콤 다이어리 - js/dycolor.js
   🎨 펼친 권의 색 : 표지 · 속지 · 테두리 · 강조 색을 다이어리에만 입혀요 (앱 화면은 늘 기본 색 · 도련 11-05)
   쓰는 부품 : 지금 권 js/dypage.js (dkType) · 표지 그림 js/dytypes.js (dyFaceCss) · 넘기는 방식 js/covflip.js (dyCvt) · 커버 js/dycase.js (ckPaint) · 끈 js/dystrap.js
   색 이름 = --dy-cover · --dy-page · --dy-border · --dy-accent → css 가 다이어리 안에서만 써요 */

        function dyColorPaint() {
            const t = dkType(), C = t && t.cols, r = document.documentElement.style, pid = t ? (t.pid || t.id) : '';   // pid = 표지 상품 (표지 · 링 그림이 든 폴더)
            [['--dy-cover', '표지색'], ['--dy-page', '속지색'], ['--dy-border', '테두리색'], ['--dy-accent', '강조색']].forEach(([v, n]) => C ? r.setProperty(v, C[n]) : r.removeProperty(v));
            window.dyCvtNow = window.dyCvt && dyCvt(pid);                      // 📓 노트 표지 [종류, 재질] → 넘기는 방식 (js/covflip.js)
            r.setProperty('--dy-face', window.dyFaceCss ? dyFaceCss(pid) : 'none'); r.setProperty('--dy-face1', window.dyFaceCss ? dyFaceCss(pid, 'px') : 'none');   // 📖 펼친 둘레 = 양쪽에 한 장씩 (css/anime.css .dy-cov)
            if (window.ckPaint) ckPaint();                                     // 🧥 커버 (js/dycase.js)
            dyStrapPaint();                                                    // 🔘 끈
        }
        /* 권이 바뀌었을 때 : 책상 위 권 · 색 · 겉표지를 다시 */
        function dyPaint() {
            if (window.dkDeskBooks) setTimeout(dkDeskBooks, 0);
            dyColorPaint();
            if (window.dkCoverPaint) dkCoverPaint();
        }
        if (window.prodHook) prodHook(() => { if (isCoverOpen) dyColorPaint(); });   // 📦 내 실물이 바뀌면 다시 (js/mine.js)
        window.dyColorPaint = dyColorPaint; window.dyPaint = dyPaint;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dycolor'] = true;
