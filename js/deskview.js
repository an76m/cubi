/* 말랑달콤 다이어리 - js/deskview.js
   🧊 소품 크게 보기 공간 (도련 12-03 · 🐠 수족관 어항이 처음) : 책상에선 2D 그림 · 톡 = 그 자리에서 커지며 화면을 채우고 (다이어리 모드처럼) 단색 바탕 위에 상품의 3D 보기
   - 무엇을 보여 줄지 = 상품 안 코드 (3D.html · 엔진 = 수족관 공용 three.min.js · js/desk.js dkItemOf o.view) → 앱에는 물고기 · 어항 코드가 없어요
   - 3D 는 작은 창(iframe · 스크립트만 · 앱과 섞이지 않아요) 안에서 · 끌기 · 확대 · 먹이는 그 안에서
   - ✕ · Esc = 다시 작아지며 책상으로 (창을 없애서 3D 도 멈춰요 · 배터리) */
(function () {
    let cur = null;
    const calm = () => !!(window.calmMotion && calmMotion());
    function place(box, r) { box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px'; }
    function dvOpen(v, el) {
        if (cur || !v || !v.src) return;
        const r = el.getBoundingClientRect(), img = el.querySelector('img');
        const ov = document.createElement('div'); ov.className = 'dv' + (calm() ? ' calm' : '');
        ov.innerHTML = '<div class="dv-bg"></div><div class="dv-box"><img class="dv-pic" alt="" draggable="false"><iframe class="dv-fr" title="크게 보기" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe></div><button type="button" class="dv-x" aria-label="닫기">✕</button>';
        const box = ov.querySelector('.dv-box'), pic = ov.querySelector('.dv-pic'), fr = ov.querySelector('.dv-fr');
        if (img) pic.src = img.currentSrc || img.src;
        if (el.classList.contains('dk-fl')) pic.style.transform = 'scaleX(-1)';
        place(box, r); document.body.appendChild(ov);
        cur = { ov, el, box };
        requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));   // 그 자리에서 커지며 화면을 채워요
        fr.addEventListener('load', () => setTimeout(() => { if (cur && cur.ov === ov) ov.classList.add('ready'); }, 350));   // 3D 가 그려질 틈 → 2D 그림에서 3D 로
        fr.src = v.src + '#e=' + encodeURIComponent(v.eng || '');
        ov.querySelector('.dv-x').onclick = dvClose;
    }
    function dvClose() {
        if (!cur) return; const { ov, el, box } = cur; cur = null;
        ov.classList.remove('ready');
        const fr = ov.querySelector('.dv-fr'); fr.src = 'about:blank';     // 3D 멈춰요
        const done = () => ov.remove();
        if (calm() || !el.isConnected) { done(); return; }
        place(box, el.getBoundingClientRect()); ov.classList.remove('on');   // 다시 작아지며 책상 그 자리로
        setTimeout(done, 480);
    }
    document.addEventListener('keydown', e => { if (cur && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dvClose(); } }, true);
    window.dvOpen = dvOpen; window.dvClose = dvClose; window.dvOn = () => !!cur;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskview'] = true;
