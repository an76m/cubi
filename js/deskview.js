/* 말랑달콤 다이어리 - js/deskview.js
   🧊 소품 크게 보기 공간 (도련 12-03 · 🐠 수족관 어항이 처음) : 책상에선 2D 그림 · 톡 = 3D 를 먼저 준비하고 (기다림 표시 없이 · 도련 '디지털 느낌이라 보기 안 좋아')
   쓰는 부품 : app · devsave
   → 준비되면 책상 위 그 자리의 2D 가 같은 모습의 3D(정면)로 바뀌고 → 그대로 커지며 단색 바탕의 다른 공간이 돼요 → 다 크면 3D 가 비스듬히 돌아가며 드러나요
   (도련 '확대된 2D 가 3D 로 바뀌면 이질감 · 하나라는 생각이 들어야 해' · 조금 늦게 떠도 3D 가 준비된 다음에)
   - 무엇을 보여 줄지 = 상품 안 코드 (3D.html · 엔진 = 수족관 공용 three.min.js · js/deskitem.js dkItemOf o.view) → 앱에는 물고기 · 어항 코드가 없어요
   - 3D 는 작은 창(iframe · 스크립트만 · 앱과 섞이지 않아요) · 창과 앱은 말 세 마디만 : dv-ready (준비 끝) · dv-go (다 컸어요) · dv-home (정면으로 · 닫기 전)
   - ✕ · Esc = 3D 가 정면으로 돌아오고 → 작아지며 책상 그 자리 → 2D (창을 없애서 3D 도 멈춰요)
   - side (있으면 · 🐠 어항 돌보기 js/aquarium.js aqView) = { ready(send) 3D 준비 끝 · mount(ov, send) 다 컸을 때 판 붙이기 · msg(data) 3D 가 보낸 말 · close() } · send(말) = 3D 창으로 */
(function () {
    let cur = null;
    const calm = () => !!(window.calmMotion && calmMotion());
    const GROW = 460, WAIT = 15000;
    function place(box, r) { box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px'; }
    const say = (fr, t) => { try { fr.contentWindow.postMessage({ t }, '*'); } catch (e) {} };
    function dvOpen(v, el, side) {
        if (cur || !v || !v.src) return;
        const ov = document.createElement('div'); ov.className = 'dv' + (calm() ? ' calm' : '');
        ov.innerHTML = '<div class="dv-bg"></div><div class="dv-box"><iframe class="dv-fr" title="크게 보기" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe></div><button type="button" class="dv-x" aria-label="닫기">✕</button>';
        const box = ov.querySelector('.dv-box'), fr = ov.querySelector('.dv-fr');
        place(box, el.getBoundingClientRect()); document.body.appendChild(ov);
        const C = cur = { ov, el, box, fr, ready: false, side: side || {} };
        C.send = m => { try { fr.contentWindow.postMessage(m, '*'); } catch (e) {} };
        const onMsg = e => {
            if (e.source !== fr.contentWindow || !e.data || cur !== C) return;
            if (e.data.t !== 'dv-ready') { if (C.ready && C.side.msg) C.side.msg(e.data); return; }
            if (C.ready) return; C.ready = true; clearTimeout(C.to); if (C.side.ready) C.side.ready(C.send); grow(C);
        };
        C.off = () => removeEventListener('message', onMsg); addEventListener('message', onMsg);
        C.to = setTimeout(() => { if (cur === C && !C.ready) { dvDrop(C); if (window.showWarn) showWarn('3D 를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); } }, WAIT);
        fr.src = v.src + '#e=' + encodeURIComponent(v.eng || '');
        ov.querySelector('.dv-x').onclick = dvClose;
    }
    function grow(C) {
        place(C.box, C.el.getBoundingClientRect());                      // 기다리는 사이 화면이 움직였어도 그 자리
        C.ov.classList.add('ready'); C.el.style.visibility = 'hidden';    // 2D → 같은 모습의 3D (정면) 로 · 책상 위 그 자리에서
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (cur !== C) return; C.ov.classList.add('on');              // 그대로 커지며 다른 공간으로
            setTimeout(() => { if (cur !== C) return; say(C.fr, 'dv-go'); if (C.side.mount) C.side.mount(C.ov, C.send); }, calm() ? 0 : GROW);   // 다 크면 3D 가 돌아가며 드러나요
        }));
    }
    function dvDrop(C) { if (C.side.close && !C.closed) { C.closed = true; try { C.side.close(); } catch (e) { console.warn(e); } } clearTimeout(C.to); C.off(); C.fr.src = 'about:blank'; C.el.style.visibility = ''; C.ov.remove(); if (cur === C) cur = null; }
    function dvClose() {
        const C = cur; if (!C) return; cur = null; clearTimeout(C.to);
        if (C.side.close && !C.closed) { C.closed = true; try { C.side.close(); } catch (e) { console.warn(e); } }   // 🐠 돌보기 판 = 바로 정리
        const P = C.ov.querySelector('.aq-pan'); if (P) P.remove();
        if (!C.ready || calm() || !C.el.isConnected) { dvDrop(C); return; }
        say(C.fr, 'dv-home');                                             // 정면으로 돌아오고
        setTimeout(() => {
            place(C.box, C.el.getBoundingClientRect()); C.ov.classList.remove('on');   // 작아지며 책상 그 자리로
            setTimeout(() => dvDrop(C), GROW + 20);
        }, 430);
    }
    document.addEventListener('keydown', e => { if (cur && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dvClose(); } }, true);
    window.dvOpen = dvOpen; window.dvClose = dvClose; window.dvOn = () => !!cur;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskview'] = true;
