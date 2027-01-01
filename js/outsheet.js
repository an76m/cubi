/* 말랑달콤 다이어리 - js/outsheet.js
   🗂 꺼내 둔 스티커창 : 놓기 · 열기 · 테이프 뽑기
   쓰는 부품 : basket · owndrop · stickerpeel · ownlist · app · ownuse · bkopen */

    /* ---------- 🗂️ 꺼내 둔 스티커창 (도련 10-26) ----------
       다꾸러처럼 쓸 것을 다 꺼내 놓고 써요 : 💻 PC · 패드 = 바구니 밖으로 끌기 · 📱 폰 = 톡 · 오래 누르기 → 페이지 위에 스티커창이 놓여요 (몇 장이든 · 언제든 더 · 도련 11-05)
       윈도우 창처럼 맨 위 한 장만 '열려' 떼어져요 : 다른 종이를 톡 = 그 종이가 맨 위로 + 떼는 화면 · 끌기 = 옮기기 · ✕ = 치우기
       저장하지 않아요 (앱을 끄면 사라져요) · 다 쓴 종이는 저절로 치워져요 */
    const bkOut = { m: new Map(), z: 1, act: '', t: 0, at: null, tape: null };
    const DS_ROOMS = ['pelRoom', 'pcbRoom', 'pmRoom', 'tkRoom'];
    function dsLayer() { let l = bkBq('dskLayer'); if (!l) { l = document.createElement('div'); l.id = 'dskLayer'; document.body.appendChild(l); } return l; }
    function dsEntry(id) { if (window.ownSpent && ownSpent(id)) return null;   // 🧾 다 쓴 종이 = 바구니 옛 목록에 남아 있어도 없어요 (도련 11-09 · 붙였는데 창이 안 사라지던 것)
        const L = (window.ownSeen ? ownSeen() : []).concat(bkB.all || []), e = L.find(x => x.id === id) || (bkOut.more || []).find(x => x.id === id) || null;
        return e && window.ownPendOn ? ownPendOn(e) : e; }   // 🧾 아직 드라이브에 못 지운 칸까지 빼고 봐요 (바구니 옛 목록이어도)   // more = 바구니를 안 열었을 때 읽어 둔 목록 (🎀 마테 정리함)
    const dsLeft = e => !!e && (e.q0 ? e.q > 0 : (e.u || []).length < e.n);
    const dsRoomOn = () => DS_ROOMS.some(id => { const r = bkBq(id); return r && r.classList.contains('show'); });
    function bkOutPaint(d) {
        const e = dsEntry(d.id); if (!dsLeft(e)) { dsDrop(d.id); return; }
        d.el.innerHTML = `<button type="button" class="dsk-x" aria-label="치우기">✕</button>${bkCard(e)}`;
        const w = d.el.offsetWidth || 110, h = d.el.offsetHeight || 120;
        d.x = Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4, d.x)); d.y = Math.max(h / 2 + 50, Math.min(innerHeight - h / 2 - 90, d.y));
        d.el.style.left = (d.x - w / 2) + 'px'; d.el.style.top = (d.y - h / 2) + 'px';
        if (e.k === 'tape' && !d.pull) { const r = d.el.querySelector('.bk-roll'); if (r) { const t = document.createElement('span'); t.className = 'dsk-tab'; t.title = '끝을 잡아 뽑아요'; t.style.backgroundImage = `url("${e.th || ''}")`; r.appendChild(t); } }   // 🎀 롤 끝 (여기를 잡아 뽑아요 · 도련 11-04)
        if (e.k === 'tape') {                                                   // 🎀 ✕ = 롤 가운데 심 위 (도련 11-04 · 멀리 떨어져 있지 않게)
            const x = d.el.querySelector('.dsk-x'), r = d.el.querySelector('.bk-roll');
            if (x && r) { const a = r.getBoundingClientRect(), b = d.el.getBoundingClientRect(), s = b.width ? d.el.offsetWidth / b.width : 1; x.classList.add('mid'); x.style.left = ((a.left - b.left + a.width / 2) * s) + 'px'; x.style.top = ((a.top - b.top + a.height / 2) * s) + 'px'; }   // s = 톡 뜨는 동안 커졌다 작아지는 것 빼기
        }
    }
    function dsFront(d) { d.el.style.zIndex = ++bkOut.z; }
    /* 🚪 이동 (가게 · 다른 장소) = 꺼내 둔 종이는 모두 바구니로 정리 (도련 11-05 · 뽑아 둔 테이프는 되감겨요) */
    function dsClear() { [...bkOut.m.keys()].forEach(dsDrop); }
    window.dsOuts = () => [...bkOut.m.keys()].map(id => { const e = dsEntry(id) || bkB.byId.get(id); return e ? { id, k: e.k, th: e.th || '' } : null; }).filter(Boolean);   // ✋ 밖에 꺼내 둔 스티커 · 마테 (js/deskmove.js 넣기)
    window.dsPutBack = id => dsDrop(id);
    window.bkDrawerKind = () => bkVis('basketKindModal') && bkB.view === 'bin' ? bkB.kind : '';   // 🗄️ 지금 열린 스티커 · 마테 서랍 종류 ('' = 없음 · js/deskmove.js 넣기 · 도련 11-12)
    window.dsMoveId = (id, x, y) => { const d = bkOut.m.get(id); if (d) dsMove(d, x, y); };   // ✋ 꺼낸 것을 손 · 날아오기로 옮겨요 (js/desktape.js)                                      // ✋ 제자리로 (바구니 · 서랍)
    function dsDrop(id) {
        const d = bkOut.m.get(id); if (!d) return; if (bkOut.act === id) dsShut(); dsRewind(d); d.el.remove(); bkOut.m.delete(id); bkOut.c.delete(id); bkOut.v.delete(id); if (window.dktPaint) dktPaint(); if (window.dkSeeSoon) dkSeeSoon();   // 🔍 투명 칸에 다시 (도련 12-07)   // 🎀 마테 정리함 롤이 다시 또렷하게
        if (bkVis('basketKindModal') && bkB.view === 'bin') { abSplit(); bkB.sig = bkSig(); bkDraw(); }   // 치운 종이는 바구니로 돌아와요
    }
    function dsTake(id, at, keep) {                                          // 다이어리를 안 열어도 꺼내 놓을 수 있어요 (도련 11-05 · 떼어 붙일 때만 다이어리가 열려 있어야 해요 · bkOpenSheet)
        const e = dsEntry(id) || bkB.byId.get(id); if (!dsLeft(e)) { showMsg('이 스티커는 이미 다 썼어요.'); return; }
        let d = bkOut.m.get(id);
        if (!d) {
            const n = bkOut.m.size;
            d = { id, el: document.createElement('div'), x: innerWidth * .3 + (n % 5) * 26, y: innerHeight * .32 + (n % 5) * 30 };
            d.el.className = 'dsk'; d.el.dataset.id = id; dsLayer().appendChild(d.el); bkOut.m.set(id, d); dsWire(d); if (window.dkSeeSoon) dkSeeSoon();   // 🔍 꺼낸 종이 = 투명 칸에서도 빠져요 (도련 12-07 '문구 · 다이어리처럼')
        }
        if (at) { d.x = at.x; d.y = at.y; }
        bkOutPaint(d); dsFront(d); dsPrep(id).catch(() => {});
        if (e.k === 'tape' && !d.el.classList.contains('big')) dsBig(d);       // 🎀 테이프 롤은 늘 그 크기 (작아지지 않아요 · 도련 11-04)
        rePop(d.el, 'pop');
        buzz(8);
        if (!keep && bkVis('basketKindModal')) {                                 // 톡 · 오래 누르기 : 바구니가 비켰다가 다시 떠요 (끌어서 꺼낼 땐 그대로)
            closeModal('basketKindModal');
            setTimeout(() => { if (![...document.querySelectorAll('.modal')].some(m => m.style.display === 'flex') && !dsRoomOn()) bkReopen(); }, 420);
        }
        return d;
    }
    /* ⚡ 꺼낸 종이는 미리 읽고 하얀 테두리까지 구워 둬요 → 톡 하면 바로 열려요 · 떼는 화면을 닫으면 다시 읽어 둬요 (쓴 자리 반영) */
    bkOut.c = new Map(); bkOut.v = new Map();                                        // c = 읽는 중(약속) · v = 마지막으로 읽어 둔 것
    function dsPrep(id) {
        if (bkOut.v.has(id)) return Promise.resolve(dsFresh(id, bkOut.v.get(id)));   // ⚡ 읽어 둔 게 있으면 기다리지 않아요 (새로 읽기는 뒤에서)
        if (bkOut.c.has(id)) return bkOut.c.get(id).then(v => v && dsFresh(id, v));
        return dsLoad(id);
    }
    function dsReload(id) { if (!bkOut.m.has(id)) return; bkOut.c.delete(id); dsLoad(id).catch(() => {}); }   // 뒤에서 다시 읽어 두기 (읽는 동안은 예전 것 + 뗀 기록으로)
    function dsLoad(id) {
        const p = (async () => {
            const r = await ownSheet(id); if (!r) return null;
            const s = r.s; let baked = null;
            if ((s.k === 'seal' || s.k === 'piece') && !s.baked && window.pelBake) baked = await Promise.all(s.imgs.map(u => u ? pelBake(u).catch(() => u) : null));
            return { s, baked };
        })();
        bkOut.c.set(id, p); p.then(v => { if (!v) { bkOut.c.delete(id); bkOut.v.delete(id); } else bkOut.v.set(id, v); }, () => bkOut.c.delete(id));
        return p;
    }
    /* 👻 뗀 자리 모양 하나로 (도련 11-23 · 꺼내 둔 종이 dsFresh · 🟩 매트 위 종이 abLoadSheet 같이) : 이 기기에서 방금 뗀 칸 = 그 그림 모양 · 나머지 = 저장된 모양 */
    const abGhosts = (imgs, used, gh0, baked) => imgs.map((u, i) => used.has(i) && u ? ((baked && baked[i]) || u) : (gh0 || [])[i] || null);
    function abCellOff(sh, k) { const u = sh.imgs[k]; sh.imgs[k] = null; if (u) (sh.gh = sh.gh || [])[k] = u; return u; }   // 🟩 매트 종이에서 한 칸 떼기 = 빈 자리는 그 모양대로
    function abCellOn(sh, k, u) { sh.imgs[k] = u; if (sh.gh) sh.gh[k] = null; }   // ↩ 다시 붙이기
    function dsFresh(id, v) {                                                 // 그사이 이 기기에서 뗀 자리는 비워요 (쓴 기록 · 목록)
        const e = dsEntry(id), used = new Set((e && e.u) || []);
        (window.ownPendGet ? ownPendGet() : []).forEach(p => { if (p.s === id && !p.q) used.add(p.k); });
        if (!used.size) return v;
        const imgs = v.s.imgs.map((u, i) => used.has(i) ? null : u), gh = abGhosts(v.s.imgs, used, v.s.gh, v.baked);   // 👻 방금 뗀 자리도 그 모양대로
        return { s: Object.assign({}, v.s, { imgs, gh }), baked: v.baked && v.baked.map((u, i) => used.has(i) ? null : u) };
    }
    function dsMoveFromPeel(d) { const a = window.pelLastAt && pelLastAt(); if (a && a.id === d.id) { d.x = a.x; d.y = a.y; } }   // 떼는 화면에서 옮긴 자리에서 작아져요 (도련 10-26)
    function dsMove(d, x, y) { d.x = x; d.y = y; const w = d.el.offsetWidth, h = d.el.offsetHeight; d.el.style.left = (x - w / 2) + 'px'; d.el.style.top = (y - h / 2) + 'px'; }
    function dsWire(d) {
        let p = null;
        d.el.addEventListener('pointerdown', ev => {
            if (ev.button > 0) return;
            const onX = !!ev.target.closest('.dsk-x'), tp = d.el.classList.contains('big') && (dsEntry(d.id) || {}).k === 'tape';
            if (onX && !tp) return;                                            // 🎀 테이프 롤 ✕ (가운데) = 톡 = 치우기 · 끌면 = 뽑기
            ev.preventDefault(); dsFront(d);
            p = { x0: ev.clientX, y0: ev.clientY, dx: d.x - ev.clientX, dy: d.y - ev.clientY, on: false, id: ev.pointerId, onX };
            d.el.classList.remove('rest');
            if (d.el.classList.contains('big')) { const e = dsEntry(d.id); if (e && e.k === 'tape') {   // 🎀 테이프 롤 : 롤 끝(탭)을 끌면 = 뽑기 · 롤을 끌면 = 옮기기 (뽑아 둔 테이프도 같이 · 도련 11-04)
                p.tape = e; p.end = !!ev.target.closest('.dsk-tab'); p.mv = !p.end;
            } }
            try { d.el.setPointerCapture(ev.pointerId); } catch (er) {}
        });
        d.el.addEventListener('pointermove', ev => {
            if (!p || ev.pointerId !== p.id) return;
            if (!p.on && Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0) < 7) return;
            if (p.tape && p.end && !p.pull) { if (d.pull) { p.on = true; return; } p.pull = dsPullStart(d, p.tape); }
            if (p.pull) { p.on = true; dsPullMove(p.pull, ev.clientX, ev.clientY); return; }
            p.on = true; d.el.classList.add('lift'); const ox = d.x, oy = d.y; d.x = ev.clientX + p.dx; d.y = ev.clientY + p.dy; if (d.pull) dsPullShift(d.pull, d.x - ox, d.y - oy);   // 🎀 뽑아 둔 테이프도 롤과 같이
            const w = d.el.offsetWidth, h = d.el.offsetHeight; d.el.style.left = (d.x - w / 2) + 'px'; d.el.style.top = (d.y - h / 2) + 'px';
        });
        const up = ev => {
            if (!p || ev.pointerId !== p.id) return; const was = p; p = null; d.el.classList.remove('lift');
            if (was.pull) { dsPullEnd(was.pull, ev.type === 'pointerup' && was.on); if (was.on) return; }
            if (ev.type !== 'pointerup') return;
            if (was.on && !was.pull && UI.desk() && !document.documentElement.classList.contains('desk-show') && window.dkDropOn) {   // ✋ 꺼내 둔 것을 보관함에 끌어 놓으면 = 넣기 (한 번 골라요 · 다이어리가 접힌 채 · js/deskmove.js · 도련 11-11)
                const e = dsEntry(d.id), big = d.el.classList.contains('big');
                if (e) { dkDropOn(ev.clientX, ev.clientY, e.k === 'tape' ? { k: 'tape', id: d.id } : { k: 'stk', kind: e.k, id: d.id }).then(h => { if (!h && !was.tape && big) bkOutUse(d); }); return; }
            }
            if (was.tape) { if (!was.on && was.onX) { dsDrop(d.id); return; } if (!was.on && !d.pull) dsBig(d); return; }   // 🎀 롤 톡 = 아무것도 안 써요 (뽑아서 ✂ 로 잘라요)
            if (!was.on) { dsOpen(d); return; }
            if (d.el.classList.contains('big')) bkOutUse(d);                     // 커진 테이프 · 메모지 · 속지를 끌어 놓으면 = 써요
        };
        d.el.addEventListener('pointerup', up); d.el.addEventListener('pointercancel', up);
        d.el.addEventListener('click', ev => { if (ev.target.closest('.dsk-x')) { ev.stopPropagation(); dsDrop(d.id); } });
    }
    /* 📏 테이프 · 메모지 · 속지 : 톡 = 크게 보기 (아직 안 써요) → 커진 것을 톡 하거나 끌어 놓으면 = 페이지에 써요 · 다른 곳을 누르면 작아져요 */
    function dsBig(d) {
        bkOut.m.forEach(o => { if (o !== d && o.el.classList.contains('big')) dsSmall(o); });
        d.el.classList.add('big'); d.el.classList.remove('rest'); bkOutPaint(d); dsFront(d);
        const e = dsEntry(d.id), say = e && e.k === 'tape' ? '끝을 잡아 뽑고 ✂ 로 잘라요 · 롤을 끌면 옮겨요' : '톡 하거나 페이지로 끌어 놓으면 써요';
        if (!d.el.querySelector('.dsk-say')) d.el.insertAdjacentHTML('beforeend', `<span class="dsk-say">${say}</span>`);
    }
    /* 🎀 테이프 뽑아 쓰기 (도련 10-26) : 커진 롤을 잡고 끌면 테이프가 롤에서 풀려 나와 손을 따라와요
       - 끄는 동안 롤이 얇아져요 (숫자는 없어요) · 롤에 남은 만큼만 · 손을 떼면 그 길이 · 그 방향 그대로 페이지에 (tape.js placeTape at)
       - 조금만 끌었으면(20px 안) 안 붙여요 */
    /* 🎀 뽑아 둔 채로 (도련 11-04 · 현실처럼 : 뽑고 → 대 보고 → 더 뽑거나 되감고 → 마음에 들면 자르기)
       - 손을 떼도 안 잘려요 · 롤에 붙은 채 페이지 위에 그대로 (아직 안 써요 · 롤도 그대로) · 테이프 끝을 잡고 늘이거나 롤 쪽으로 밀어 되감아요
       - ✂ = 그 길이 · 그 방향으로 잘라 붙여요 (이때 롤이 쓴 만큼 얇아져요) · 롤 ✕ · 꾹 눌러 옮기기 = 되감겨요 (안 써요) */
    function dsRewind(d) {
        const P = d && d.pull; if (!P) return; d.pull = null;
        P.st.remove(); if (P.cut) P.cut.remove();
        if (P.e.q0) P.roll.style.setProperty('--q', Math.max(0, P.e.q / P.e.q0).toFixed(3));
        if (bkOut.m.has(d.id)) bkOutPaint(d);                                          // 롤 끝(탭) 다시
    }
    function dsPullShift(P, dx, dy) {                                         // 🎀 롤을 옮기면 뽑아 둔 테이프도 같이
        P.cx += dx; P.cy += dy; P.x += dx; P.y += dy; const h = P.st.offsetHeight;
        P.st.style.left = P.cx + 'px'; P.st.style.top = (P.cy - h / 2) + 'px';
        if (P.cut && !P.cut.hidden) dsPullCutAt(P);
    }
    function dsPullCutAt(P) {                                                 // ✂ = 롤 입구 바로 옆 (테이프 위)
        if (!P.cut) {
            P.cut = document.createElement('button'); P.cut.type = 'button'; P.cut.className = 'dsk-cut'; P.cut.textContent = '✂'; P.cut.title = '여기서 잘라 붙여요';
            P.cut.addEventListener('pointerdown', ev => ev.stopPropagation());
            P.cut.addEventListener('click', ev => { ev.stopPropagation(); const d = P.d; if (d.pull !== P) return; const r = P.cr || 0; if (P.L - r < 20 * P.k) { showMsg('🎀 조금 더 뽑아 주세요'); return; } const at = { x1: P.cx + Math.cos(P.a) * r, y1: P.cy + Math.sin(P.a) * r, x2: P.x, y2: P.y }; dsRewind(d); bkOut.tape = at; bkOutUse(d); });   // ✂ 자리 = 자르는 곳 (도련 11-04 : 롤 밑에 숨은 만큼 길어졌어요 · 보이는 만큼만)
            P.d.el.parentNode.appendChild(P.cut);
        }
        const R0 = P.roll.getBoundingClientRect().width / 2 + 22, r = Math.min(P.L, R0); P.cr = r;
        P.cut.style.left = (P.cx + Math.cos(P.a) * r) + 'px'; P.cut.style.top = (P.cy + Math.sin(P.a) * r) + 'px'; P.cut.style.zIndex = (+P.d.el.style.zIndex || 1) + 1;
        P.cut.hidden = false;
    }
    function dsPullWire(P) {                                                  // 뽑아 둔 테이프 끝을 잡고 늘이기 · 되감기
        P.st.addEventListener('pointerdown', ev => {
            if (ev.button > 0 || P.d.pull !== P) return; ev.preventDefault(); ev.stopPropagation();
            try { P.st.setPointerCapture(ev.pointerId); } catch (er) {}
            const ox = P.x - ev.clientX, oy = P.y - ev.clientY, id = ev.pointerId; if (P.cut) P.cut.hidden = true;
            const mv = e => { if (e.pointerId === id) dsPullMove(P, e.clientX + ox, e.clientY + oy); };
            const up = e => { if (e.pointerId !== id) return; P.st.removeEventListener('pointermove', mv); P.st.removeEventListener('pointerup', up); P.st.removeEventListener('pointercancel', up); dsPullEnd(P, true); };
            P.st.addEventListener('pointermove', mv); P.st.addEventListener('pointerup', up); P.st.addEventListener('pointercancel', up);
        });
    }
    function dsPullStart(d, e) {
        const roll = d.el.querySelector('.bk-roll'), cv = bkBq('canvasArea'); if (!roll || !cv) return null;
        const r = roll.getBoundingClientRect(), cr = cv.getBoundingClientRect(), k = cr.width / (cv.offsetWidth || cr.width) || 1;
        const st = document.createElement('div'); st.className = 'dsk-pull';
        st.style.backgroundImage = `url("${e.th || ''}")`; st.style.height = (30 * k) + 'px'; st.style.zIndex = d.el.style.zIndex;
        d.el.parentNode.insertBefore(st, d.el);
        const P = { d, e, roll, st, k, cx: r.left + r.width / 2, cy: r.top + r.height / 2, max: Math.max(0, (window.ownQtyLeft ? ownQtyLeft(d.id) : e.q) || 0) * k, L: 0, x: 0, y: 0, a: 0 };
        dsPullWire(P); return P;
    }
    function dsPullMove(P, x, y) {
        const a = Math.atan2(y - P.cy, x - P.cx), L = Math.min(P.max, Math.hypot(x - P.cx, y - P.cy));
        P.L = L; P.a = a; P.x = P.cx + Math.cos(a) * L; P.y = P.cy + Math.sin(a) * L;
        const h = P.st.offsetHeight;
        P.st.style.left = P.cx + 'px'; P.st.style.top = (P.cy - h / 2) + 'px'; P.st.style.width = L + 'px'; P.st.style.transform = `rotate(${a}rad)`;
        if (P.e.q0) P.roll.style.setProperty('--q', Math.max(0, (P.e.q - L / P.k) / P.e.q0).toFixed(3));   // 롤이 얇아져요
    }
    function dsPullEnd(P, use) {                                              // 손을 뗐어요 = 뽑아 둔 채로 (조금만 끌었거나 다 되감았으면 = 없던 일)
        if (!P) return;
        if (!use || P.L < 20 * P.k) { P.d.pull = P; dsRewind(P.d); return; }
        P.d.pull = P; P.st.style.pointerEvents = 'auto'; dsPullCutAt(P);
        const tb = P.d.el.querySelector('.dsk-tab'); if (tb) tb.remove();       // 뽑아 둔 동안은 테이프 끝이 탭
    }
    function dsSmall(d) {
        if (!d.el.classList.contains('big')) return;
        const e = dsEntry(d.id); if (e && e.k === 'tape') { d.el.classList.add('rest'); return; }   // 🎀 테이프 롤은 작아지지 않고 늘 선명해요 (크기 = 남은 길이 · 도련 11-04 · 12-07 흐리게 없앰)
        d.el.classList.remove('big'); bkOutPaint(d);
    }
    async function bkOutUse(d) {
        dsSmall(d);
        try { await bkOpenSheet(d.id); } finally { bkOut.tape = null; }
        setTimeout(() => bkOut.m.has(d.id) && bkOutPaint(d), 500);
    }
    document.addEventListener('pointerdown', ev => { bkOut.m.forEach(o => { if (o.el.classList.contains('big') && !o.el.contains(ev.target)) dsSmall(o); }); }, true);   // 다른 곳 = 작아져요
    function dsShut() {                                                       // 열린(맨 위) 종이의 떼는 화면 닫기
        if (window.closeStickerPeel && bkBq('pelRoom') && bkBq('pelRoom').classList.contains('show')) closeStickerPeel();
        if (window.closePieceBag && bkBq('pcbRoom') && bkBq('pcbRoom').classList.contains('show')) closePieceBag();
        if (window.closePaperSheet && bkBq('pmRoom') && bkBq('pmRoom').classList.contains('show')) closePaperSheet();
        if (window.closeTteokRoom && bkBq('tkRoom') && bkBq('tkRoom').classList.contains('show')) closeTteokRoom();
    }
    /* 📕 다이어리가 덮였거나 🪑 책상에 놓여 있으면 꺼낸 종이를 톡 해도 다이어리는 그대로 (도련 11-05 · 안내 없음)
       🏷️ 씰 = 스티커창만 크게 (떼어 볼 수 있고 · 붙이려면 다이어리를 펼쳐요 · js/stickerpeel.js stay) · 조각 · 모조지 · 떡메 = 종이만 살짝 흔들 */
    const dsDyAway = () => (!isCoverOpen) || (UI.desk() && !document.documentElement.classList.contains('desk-show'));
    async function dsOpen(d) {                                                // 톡 = 이 종이가 맨 위 · 떼는 화면으로
        if (bkB.opening) return;
        const e0 = dsEntry(d.id), stay = dsDyAway();
        if (e0 && stay && !['tape', 'memo', 'leaf', 'seal'].includes(e0.k)) { d.el.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 360, easing: 'ease-in-out' }); return; }
        if (!stay) await bkLift();
        const prev = bkOut.act ? bkOut.m.get(bkOut.act) : null;
        if (bkOut.act) { dsShut(); bkOut.act = ''; if (prev) { prev.el.classList.remove('act'); dsMoveFromPeel(prev); dsReload(prev.id); bkOutPaint(prev); } }
        const e = dsEntry(d.id); if (!dsLeft(e)) { dsDrop(d.id); return; }
        const win = !['tape', 'memo', 'leaf'].includes(e.k);                   // 테이프 · 메모지 · 속지는 창이 없어요
        if (!win) { if (e.k === 'tape') { dsBig(d); return; } if (d.el.classList.contains('big')) bkOutUse(d); else dsBig(d); return; }   // 늘 '커진 다음에 써요' (도련 10-26 · 크게 보려고 눌렀다가 써 버리지 않게)
        bkOut.act = d.id; d.el.classList.add('act'); document.body.classList.add('dsk-on');
        bkOut.at = { x: d.x, y: d.y }; await bkOpenSheet(d.id, stay); bkOut.at = null;
        clearInterval(bkOut.t); let seen = false;
        bkOut.t = setInterval(() => {                                            // 떼는 화면이 닫히면 종이를 다시 그려요 (쓴 자리 · 다 쓰면 치워요)
            const on = dsRoomOn(); if (on) { seen = true; return; }
            if (!seen && bkOut.act === d.id && bkB.opening) return;
            clearInterval(bkOut.t); if (bkOut.act !== d.id) return;
            bkOut.act = ''; d.el.classList.remove('act'); document.body.classList.remove('dsk-on'); dsMoveFromPeel(d); dsReload(d.id); bkOutPaint(d); setTimeout(() => bkOut.m.has(d.id) && bkOutPaint(d), 1500);
        }, 250);
    }
    if (window.ownOnChange) ownOnChange(() => bkOut.m.forEach(d => { if (bkOut.act !== d.id) bkOutPaint(d); }));   // 쓴 양이 바뀌면 다시 그려요
    window.dsTapeOut = async (id, at) => { if (!dsEntry(id) && window.ownList) { try { bkOut.more = await ownList(false, 'tape'); } catch (e) {} } const d = dsTake(id, at, true); if (d) { const e = dsEntry(id); if (e && e.k === 'tape') dsBig(d); } return !!d; };   // 🎀 마테 정리함에서 톡 = 롤을 페이지 위에 꺼내 크게 → 롤에서 끌어 뽑아 써요 (js/desktape.js · 도련 11-03)
    window.dsHas = id => bkOut.m.has(id);

        window.dsClear = dsClear; window.dsTake = dsTake;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['outsheet'] = true;
