/* 말랑달콤 다이어리 - js/note.js
   💬 기본 창 하나 (도련 12-30 '기본 디자인창을 만들고 해당창을 가지고 와서 기능을 추가하는 방식 · 같은 디자인을 계속 유지') = 작은 창은 모두 여기서 꺼내 써요
   쓰는 부품 : 없음
   - 모습 = css/note.css 한 곳 (색 붙임쪽지 · 시안 142 라) → 거기만 고치면 모든 창이 같이 바뀌어요 · 창마다 모습을 따로 만들지 않기
   - 가져다 쓰는 곳 : 💬 알림 · 물음 (js/app.js showMsg · showAsk … = index.html #customAlertModal 도 같은 .note-dim · .note-card) · 🌈 📤 이름 적는 창 (js/sharebox.js shxAsk) · 📤 올릴 스티커 고르기 (js/stickershare.js)
       · 🗑 버릴 것 고르기 (js/deskgd.js dkBinPick) · 📤 공유할 것 고르기 (js/basket.js bkShare) · 🚨 신고 까닭 (js/resident.js reportPick) · 🙅 못 보는 예시 (js/padtour.js noRun)
   - noteOpen({ msg, body, btns, cls, cardCls, w, z, id, out }) → { el, card, q, close(값), done }
       msg  = 머리글 html : 맨 앞 이모지 · 첫 <br> 앞 = 제목 · 뒤 = 설명 (notePaint 가 나눠요 · 알림과 같아요)
       body = 그 창만의 기능 칸 (html 글 또는 요소) · w = 너비 px (처음 360) · z = 층 · out = 창 밖을 눌러 닫기
       btns = [{ t 글, v 닫을 때 값, main 진한 단추, ok() → 값 · undefined 면 안 닫아요 }] · 취소를 먼저 (왼쪽)
       done = 닫히면 값이 오는 약속 (창 밖 · 취소 = null) */
(function () {
    const MSG_EMO = /^\s*((?:\p{Extended_Pictographic}(?:[\uFE0F\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*)+)\s*/u, MSG_BOX = /^(DIV|IMG|TABLE|UL|OL|P|BUTTON|CANVAS|SVG|INPUT|LABEL|H\d)$/i;
    function notePaint(card, html, ask, okText) {
        const box = card.querySelector('.note-msg');
        const src = document.createElement('div'); src.innerHTML = html;
        const N = [...src.childNodes], blank = n => n.nodeType === 3 && !n.data.trim(), mk = (c, L) => { while (L.length && (blank(L[0]) || L[0].nodeName === 'BR')) L.shift(); while (L.length && (blank(L[L.length - 1]) || L[L.length - 1].nodeName === 'BR')) L.pop(); if (!L.length) return null; const d = document.createElement('div'); d.className = c; d.append(...L); return d; };
        const first = N.find(n => !blank(n)), raw = !first || MSG_BOX.test(first.nodeName);          // 그림 · 칸으로 시작 = 그대로 가운데
        let ic = '';
        box.textContent = '';
        if (raw) box.append(...N);
        else {
            const tx = document.createTreeWalker(src, NodeFilter.SHOW_TEXT); let t = tx.nextNode(); while (t && !t.data.trim()) t = tx.nextNode();
            const m = t && MSG_EMO.exec(t.data); if (m && src.textContent.trim().length > m[1].length) { ic = [...m[1]].length === 1 ? m[1] + '\uFE0F' : m[1]; t.data = t.data.slice(m[0].length); }
            const x = N.findIndex(n => MSG_BOX.test(n.nodeName)), L = x < 0 ? N : N.slice(0, x), br = L.findIndex((n, i) => n.nodeName === 'BR' && L.slice(0, i).some(p => p.textContent.trim()));
            const T = mk('al-t', br < 0 ? L.slice() : L.slice(0, br)), S = br < 0 ? null : mk('al-s', L.slice(br)), X = x < 0 ? null : mk('al-x', N.slice(x)), r = document.createElement('div'), c = document.createElement('div');
            r.className = 'al-r'; if (ic) { const e = document.createElement('span'); e.className = 'al-ic'; e.textContent = ic; r.append(e); }
            if (T) c.append(T); if (S) c.append(S); r.append(c); box.append(r); if (X) box.append(X);
        }
        const tt = src.textContent + box.textContent, ok = okText || '';
        card.classList.toggle('is-raw', raw);
        card.dataset.k = card.classList.contains('is-warn') || /[⚠🚨❌⛔]/u.test(ic) ? 'warn' : ask && (/[🗑🚛🧨]/u.test(ic) || /지우기|버리기|삭제|내리기/.test(ok) || /(지울|버릴|삭제할|내릴)까요/.test(tt)) ? 'del' : '';
        box.scrollTop = 0;
    }
    function noteOpen(o) {
        const el = document.createElement('div'), B = o.btns || [{ t: '확인', v: true, main: 1 }];
        el.className = 'note-dim' + (o.cls ? ' ' + o.cls : ''); if (o.id) el.id = o.id; if (o.z) el.style.zIndex = o.z;
        el.innerHTML = `<div class="alert-card note-card${o.cardCls ? ' ' + o.cardCls : ''}" role="dialog" aria-modal="true"${o.w ? ` style="--nw:${+o.w}px"` : ''}><div class="alert-msg note-msg"></div><div class="note-body"></div><div class="alert-btns note-btns">${B.map((b, i) => `<button type="button" class="btn${b.main ? ' note-main' : ''}" data-nb="${i}"${b.main ? ' data-ok' : ' data-no'}></button>`).join('')}</div></div>`;
        const card = el.firstElementChild, q = s => el.querySelector(s), body = q('.note-body');
        B.forEach((b, i) => { q(`[data-nb="${i}"]`).textContent = b.t; });
        notePaint(card, String(o.msg || ''), true, (B.find(b => b.main) || {}).t);
        if (o.body == null) body.remove(); else if (typeof o.body === 'string') body.innerHTML = o.body; else body.append(o.body);
        let end; const done = new Promise(r => { end = r; }), close = v => { el.remove(); end(v === undefined ? null : v); };
        el.addEventListener('click', e => {
            if (e.target === el) { if (o.out) close(null); return; }
            const b = e.target.closest('[data-nb]'); if (!b) return;
            const d = B[+b.dataset.nb], v = d.ok ? d.ok() : d.v === undefined ? null : d.v; if (v !== undefined) close(v);
        });
        document.body.appendChild(el);
        return { el, card, q, close, done };
    }
    window.notePaint = notePaint; window.noteOpen = noteOpen;
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['note'] = true;
