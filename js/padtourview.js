/* 말랑달콤 다이어리 - js/padtourview.js
   🎓 따라 보기 미리보기 (도련 11-19 · 1312 "글씨로만 되어 있어서 와닿지 않아 · 실제 모습을 보여줘 · 파일 하나에 코드를 다 넣어서")
   쓰는 부품 : 없음
   - 예시 하나 = 진짜 CSS · SVG 코드 한 덩어리 (js/padtour.js TOUR 의 k 와 같은 이름)
   - 고르는 창에서 바로 그려요 → 아이패드에서 미리보기만 봐도 그 코드가 잘 먹히는지 알 수 있어요
   - 모든 class · id 는 ptv-이름 으로 시작 (다른 화면과 안 섞여요) · 미리보기 칸 = 160 × 110 */
(function () {
    'use strict';
    const V = {};   // 🧩 CSS · 🌀 SVG 예시 미리보기 = ../격리/CSS_SVG
    /* 💠 모양 · 🧱 필터 예시 = 예시를 끝까지 돌린 결과 그림 (img/ptv/이름.webp · 12-23 · 모양 12-25) */
    const fxSrc = k => { const t = document.getElementById('keepFiles'), i = t && t.content.querySelector(`img[src^="img/ptv/${k}.webp"]`); return i ? i.getAttribute('src') : `img/ptv/${k}.webp`; };   // ?v= 지문 = index.html keepFiles 한 곳
    const fxView = k => `<img src="${fxSrc(k)}" width="76" height="106" alt="" style="border-radius:10px;object-fit:cover">`;
    window.PT_VIEW = { get: k => (k = String(k)).startsWith('gshp-') || k.startsWith('fx-') ? fxView(k) : V[k] || '', keys: () => Object.keys(V) };
})();
