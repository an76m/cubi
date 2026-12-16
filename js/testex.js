/* 🧪 임시 시험 (도련 12-16 '예시 스티커를 다이어리에 붙여 보기 · 테스트 후 롤백') — 롤백 = 이 파일 · img/testex.json · img/testmo.json · index.html 의 testex.js 한 줄 지우기
   - 오른쪽 아래 🧪 단추 → 고르기 : 🧩 CSS · SVG 예시 12개 / 🎬 모션 예시 8개 (씰 도안완료로 미리 구운 그림) → 다이어리 떼는 화면에 한 시트로 (js/stickerpeel.js 그대로)
   - 내 것이 아니라서 서랍 · 드라이브 수량은 그대로예요 (떼어 붙여도 줄지 않아요) */
(function () {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'testExBtn'; b.textContent = '🧪 예시 스티커'; b.title = '시험용 · 예시 움직이는 스티커 시트';
    b.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:1600;padding:10px 14px;border-radius:999px;border:2px solid #f1a7c2;background:#fff;color:#c2457a;font:800 14px sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(120,40,70,.2)';
    const C = {}, F = ['img/testex.json', 'img/testmo.json'];
    b.onclick = async () => {
        if (typeof isCoverOpen === 'undefined' || !isCoverOpen) { if (window.showMsg) showMsg('🧪 먼저 다이어리를 펼쳐요'); return; }
        const n = window.showPick ? await showPick('🧪 어느 예시 스티커를 띄울까요?', ['🧩 CSS · SVG 예시 (12)', '🎬 모션 예시 (8)']) : 0; if (n < 0) return;
        try { if (!C[n]) C[n] = await (await fetch(F[n], { cache: 'no-store' })).json(); } catch (e) { if (window.showMsg) showMsg('🧪 예시 스티커를 못 읽었어요'); return; }
        if (window.openStickerPeel) openStickerPeel(C[n].map(x => x.u), { stay: true });
    };
    document.body.appendChild(b);
})();
