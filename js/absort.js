/* 말랑달콤 다이어리 - js/absort.js
   🪂 책상의 바인더 · 이형지북 톡 = 다이어리모드처럼 떠오르며 스티커정리모드로 (도련 2027-01-02 · 예전 오른쪽 위 메뉴 '스티커 정리' 대신)
   쓰는 부품 : abbook · absave · basket · ownalb · abfloat · abspace · deskfly
   - 톡 = 덮인 책이 그 권 자리에서 정리 자리로 떠올라요 (js/deskfly.js dkBookFly) · 그동안 방이 걷히고 책상판 바탕 (html.dk-bgrev --dk-open) · 막대 · 서랍이 나와요 → 책이 펼쳐져요
   - ✕ = 거꾸로 (책이 덮이고 · 방이 돌아오며 그 권 자리로 내려앉아요) · 작업대에 책이 없으면 방만 돌아와요
   - 📔 다이어리가 떠 있을 때 = 예전처럼 같이 떠요 (js/abfloat.js abUpRise · 스티커를 꺼내 다이어리에 붙이려고)
   - 📥 종류 없는 새 책 = 씰스티커부터 (위 종류 ▾ 를 바꾸면 빈 책도 같이 가요) · 담는 것은 '이 책 정리완성' 때 */
(function () {
    const H = document.documentElement, FADE = 600, box = () => document.getElementById('basketKindModal');
    const host = () => document.getElementById('abBkHost');
    /* 방 ↔ 책상판 바탕 (a → b) */
    function fade(a, b, after) {
        const m = box(), t0 = performance.now(), set = v => H.style.setProperty('--dk-open', v.toFixed(3));
        set(a); H.classList.add('dk-bgrev'); m.classList.add('abs-in');
        const f = t => { const p = Math.max(0, Math.min(1, (t - t0) / FADE)); set(a + (b - a) * p); if (p < 1) requestAnimationFrame(f); else if (after) after(); };
        requestAnimationFrame(f);
    }
    function fadeOff() { H.classList.remove('dk-bgrev'); H.style.removeProperty('--dk-open'); const m = box(); if (m) m.classList.remove('abs-in'); }
    const lock = on => { const h = host(); if (!h) return; h.style.width = on ? h.offsetWidth + 'px' : ''; h.classList.toggle('lock', on); };   // 덮인 한 쪽 ↔ 펼친 두 쪽 = 자리는 그대로
    function volUp(id) { bkAB.sortId = id; document.querySelectorAll('#deskStage .dk-vol.alb').forEach(v => v.classList.toggle('up', !!id && v.dataset.b === id)); }   // 떠 있는 동안 책상 위 그 권은 숨어요
    function done() { fadeOff(); lock(false); bkAB.sortOn = false; if (bkAB.sortLate) { bkAB.sortLate = false; if (bkB.view === 'desk') { abSplit(); bkView(); } } }
    window.abSortRise = async function (t, k, id) {
        if (H.classList.contains('desk-show') || H.classList.contains('ab-up') || !UI.desk()) { abUpRise(t, k, id); return; }
        if (bkAB.sortOn || deskAnim) return;
        bkAB.sortOn = true;
        const kind = k || 'seal';
        try {
            await frReady().catch(() => {});
            if (!ownPeek(kind)) { await ownList(false, kind); await ownAlbumGet(false, [kind]); }   // 다 읽은 뒤에 떠올라요
            if (!k) { const x = frAll(t).find(o => o.id === id); if (!x) { bkAB.sortOn = false; return; } if (!bkAB.loads.some(l => l.x.id === id)) bkAB.loads.push({ t, k: kind, x: Object.assign({}, x) }); }
        } catch (e) { bkAB.sortOn = false; abErr(e); return; }
        if (window.dsUnderPaint) dsUnderPaint();
        bkB.wantBook = { t, id }; bkB.wantSort = true; bkOpenKind(kind);
        const vo = document.querySelector(`#deskStage .dk-vol[data-b="${CSS.escape(id)}"]`);
        if (bkB.view !== 'desk' || !host() || !vo || calmMotion()) { if (vo) volUp(id); done(); return; }
        lock(true); abSpaceBook(true); volUp(id);
        const R = bkAB.sbook.root(), sb = bkAB.sbook; fade(0, 1);
        const a = dkBookFly(R, vo, R.querySelector('.bk-book'), '', false);
        a.onfinish = a.oncancel = () => {
            R.style.transformOrigin = ''; fadeOff(); if (bkAB.sbook !== sb) { done(); return; }
            sb.turn(1); const wait = () => { if (bkAB.sbook === sb && (sb.busy || !sb.open)) { setTimeout(wait, 60); return; } done(); }; setTimeout(wait, 60);
        };
    };
    window.abSortOff = () => { if (!bkAB.sortOn) { volUp(''); fadeOff(); } };      // 다른 메뉴로 바로 닫혔을 때 = 책상 위 그 권이 다시 보여요
    /* ✕ = 책이 덮이고 그 권 자리로 (go = 정리 공간 닫기) */
    window.abSortLand = function (go) {
        if (bkAB.sortOn) return;
        const sb = bkAB.sbook, vo = sb && document.querySelector(`#deskStage .dk-vol[data-b="${CSS.escape(sb.id)}"]`), end = () => { go(); volUp(''); fadeOff(); bkAB.sortOn = bkAB.sortLate = false; };
        if (calmMotion() || !UI.desk()) { end(); return; }
        bkAB.sortOn = true; if (bkAB.peelOn && window.closeStickerPeel) closeStickerPeel();
        if (window.dsUnderPaint) dsUnderPaint();
        if (!vo) { volUp(''); fade(1, 0, end); return; }
        volUp(sb.id); lock(true); sb.refresh({ stay: false });
        sb.shut(() => {
            const R = sb.root(); if (!R) { end(); return; }
            fade(1, 0); const a = dkBookFly(R, vo, R.querySelector('.bk-book'), '', true); a.onfinish = a.oncancel = end;
        });
    };
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['absort'] = true;
