/* 말랑달콤 다이어리 - js/doll-base-edit.js
   🧸 내 기본몸 편집기 칸 (앱 인형돌 공방 ① 기본몸 · 도련 12-13 'A : 앱을 상품공방처럼')
   쓰는 부품 : doll-art · doll-base-edit-html
   - 편집기 = 🧁 상품공방 '🧸 인형돌' 칸과 같은 코드 (js/doll-base-edit-html.js = 도구/AI도구/인형바탕편집/만들기.py 가 기본몸편집_틀.html 로 만들어요 · 고치기는 틀에서)
   - 쓸 때 읽어요 (js/util.js JS_LAZY dollbase) · 화면 전체 칸 안 iframe (편집기 글 · 이름이 앱과 안 섞이게)
   - 🌀 트레이싱 엔진 = 그림판과 같은 파일 (paint_render · trace1 · trace_line · ?v= 지문 그대로 = jsSrc)
   - 주고받기 (postMessage malangDollBase) : ready → load { base, mine } · save { base } → saved { ok, err } · close
   - 🔥 단계 '직접 그리기' = 같은 편집기 (layers { step, title, slot, parts, items, under, style } · save(items) · js/doll-panel.js hardOpen)
   - dollBaseEditOpen({ base, mine: [{ name, base }], xf (doll-pose.js dollShapeXf · 📐 비율 그대로 보이게), save(base) → true/false, close() }) */
(function () {
    let box = null, opt = null, waitClose = null;
    window.dollBaseEditApp = () => JSON.parse(JSON.stringify({ base: DOLL_BASE, col: DOLL_BASE_COL, xf: (opt && opt.xf) || null, layers: (opt && opt.layers) || null }));   // 편집기가 처음에 불러요 = 지금 앱 기본몸 (상품 서버에서 새로 왔으면 그것 · 사본 = 편집기가 앱 것을 못 건드려요)
    const html = () => DOLL_BASE_EDIT_HTML.replace('<!--ENGINES-->', ['paint_render', 'trace1', 'trace_line'].map(n => `<script src="${jsSrc(n)}"><\/script>`).join(''));
    function end() { if (!box) return; box.remove(); box = null; const o = opt; opt = null; if (o && o.close) o.close(); if (waitClose) { const w = waitClose; waitClose = null; w(true); } }
    window.dollBaseEditOn = () => !!box;
    window.dollBaseEditWip = () => { const f = box && box.querySelector('iframe'), w = f && f.contentWindow; try { return w && w.__wip ? w.__wip() : null; } catch (e) { return null; } };   // 💾 고치던 것 (자동 임시보관 · js/doll-room.js)
    window.dollBaseEditClose = () => new Promise(ok => {                        // ⏻ 전원 (js/roomexit.js · 도련 12-18) = ✕ 닫기와 같은 물음 → true = 닫혔어요 · false = 계속 고치기
        const f = box && box.querySelector('iframe'); if (!f || !f.contentWindow) { end(); ok(true); return; }
        waitClose = ok; f.contentWindow.postMessage({ malangDollBase: 'askClose' }, '*');
    });
    window.addEventListener('message', e => {
        const f = box && box.querySelector('iframe'); if (!f || e.source !== f.contentWindow) return;
        const m = e.data || {}, w = e.source; if (!m.malangDollBase) return;
        if (m.malangDollBase === 'ready') w.postMessage({ malangDollBase: 'load', base: opt.base, mine: opt.mine || [], wip: opt.wip || '' }, '*');   // wip = 💾 고치던 것 이어서 (js/doll-room.js)
        else if (m.malangDollBase === 'save') {
            let ok = false, err = '';
            try { ok = !!opt.save('items' in m ? m.items : m.base); if (ok && !('items' in m)) opt.base = m.base; else if (!ok) err = '모양이 이상해요'; } catch (x) { err = String((x && x.message) || x); }
            w.postMessage({ malangDollBase: 'saved', ok, err }, '*');
        } else if (m.malangDollBase === 'close') end();
        else if (m.malangDollBase === 'stay' && waitClose) { const w = waitClose; waitClose = null; w(false); }
    });
    window.dollBaseEditOpen = o => {
        if (box) end();
        opt = o; box = document.createElement('div'); box.className = 'dbe-box'; box.innerHTML = '<iframe title="내 기본몸 만들기"></iframe>';
        document.body.appendChild(box); box.querySelector('iframe').srcdoc = html();
    };
})();
