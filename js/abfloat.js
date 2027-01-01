/* 말랑달콤 다이어리 - js/abfloat.js
   📖 스티커첩 펼치기 : 바인더 · 이형지북 · 책상 위에 띄운 책
   쓰는 부품 : abbook · basket · abspace · absave · ownalb · ownlist · bkopen */

    /* 📒 스티커첩 탭 : 바인더 표지 · 이형지 */
    function abAlbum() {
        const body = bkBq('abBody'), a = bkB.album, bds = abMine(a.bd), rls = abMine(a.rl);
        const plus = t => `<button type="button" class="ab-plus" onclick="abFreeOpen('${t}')"><b>📥</b>받아 둔 책<br>불러오기</button>`;   // 📥 (도련 11-08 · 샵에서 받은 책은 종류 없이 기다려요)
        const bd = bds.map(b => { const c = abCol(b); return `<button type="button" class="ab-bd" style="--c1:${c[0]};--c2:${c[1]};--abf:${bkEsc(abFace('bd', b))}" onclick="abOpen('bd','${bkEsc(b.id)}')"><span class="ab-cover">${b.lb ? `<i class="ab-lb">${bkEsc(b.lb)}</i>` : ''}</span><small>${Object.keys(b.p).length}장 꽂힘</small></button>`; }).join('');
        const rl = rls.map(r => `<button type="button" class="ab-rlc" onclick="abOpen('rl','${bkEsc(r.id)}')"><span class="ab-rlsheet">${abRelMini(r)}${r.lb ? `<i class="ab-lb">${bkEsc(r.lb)}</i>` : ''}</span><small>${r.it.length}개 · ${r.n}페이지</small></button>`).join('');
        body.innerHTML = (BD_KINDS.has(bkB.kind) ? `<div class="ab-sec"><h4 class="ab-h"><span>📒 바인더</span><small>종이째 꽂아 둬요</small></h4><div class="ab-row">${bd}${plus('bd')}</div></div>` : '')
            + (REL_KINDS.has(bkB.kind) ? `<div class="ab-sec"><h4 class="ab-h"><span>🤍 이형지북</span><small>하나씩 떼어 모아요</small></h4><div class="ab-row">${rl}${plus('rl')}</div></div>` : '')
            + '<p class="bk-note">바인더 · 이형지북은 🏪 기본상품점에서 받아 와서 📥 불러와 써요 · 빈 책은 ↩ 빼기로 돌려놔요<br>톡 하면 펼쳐져요 · 정리는 🗄️ 서랍 → 📒 정리에서 해요</p>';
    }
    function abRelMini(r) { return r.it.filter(t => !t.pg).slice(0, 14).map(t => { const e = bkB.byId.get(t.s); return e && e.th ? `<img src="${bkEsc(e.th)}" alt="" style="left:${(t.x * 100).toFixed(1)}%;top:${(t.y * 100).toFixed(1)}%;--r:${(+t.r).toFixed(1)}deg">` : ''; }).join(''); }
    /* 📒 바인더 : 한 쪽 4포켓 · 쪽 넘기기 */
    const abBdOf = id => (bkB.album.bd || []).find(b => b.id === id);
    const abRlOf = id => (bkB.album.rl || []).find(r => r.id === id);
    /* 🏷️ 정리 책상에서 바로 라벨 붙이기 (첩이 여러 개일 때 무엇인지 알게 · 도련 10-25) */
    const abLbDesk = (t, x) => `<label class="ab-lbdesk"><span aria-hidden="true">🏷️</span><input value="${bkEsc(x.lb)}" placeholder="라벨 붙이기" maxlength="8" aria-label="라벨" enterkeyhint="done" onkeydown="if(event.key==='Enter')this.blur()" onchange="abLabel('${t}','${bkEsc(x.id)}',this.value)"></label>`;
    function abBinder() {
        const b = bkB.free && bkB.free.t === 'bd' ? bkB.free.x : abBdOf(bkB.cur); if (!b) { bkView('album'); return; }
        abFlt('bd', b);
    }
    function abLabel(t, id, v) { const fn = a => { const x = (t === 'bd' ? a.bd : a.rl).find(o => o.id === id); if (x) x.lb = String(v || '').trim().slice(0, 8); }; abQueue(fn); abSplit(); if (bkB.view !== 'desk') bkView(); bkB.sig = bkSig(); }
    /* 🤍 이형지 : 톡 = 꺼내 쓰기 · 끌기 = 자리 옮기기 */
    function abRelItems(r, pg, byId) {
        return r.it.filter(t => (t.pg || 0) === pg).map(t => { const e = (byId || bkB.byId).get(t.s); return e ? `<button type="button" class="ab-it" data-id="${bkEsc(t.s)}" style="left:${(t.x * 100).toFixed(2)}%;top:${(t.y * 100).toFixed(2)}%;--r:${(+t.r).toFixed(1)}deg${t.w ? `;--iw:${t.w};--ih:${t.h}` : ''}" aria-label="스티커"><img src="${bkEsc(bkAB.hi.get(t.s) || e.th || '')}" alt="" draggable="false"></button>` : ''; }).join('');
    }
    function abRel() {
        const r = bkB.free && bkB.free.t === 'rl' ? bkB.free.x : abRlOf(bkB.cur); if (!r) { bkView('album'); return; }
        abFlt('rl', r);
    }
    /* 📒 🤍 펼친 바인더 · 이형지북 = 창 없이 책상 위에 떠 있는 책 (도련 11-15 · 스티커 정리의 바인더 모습 그대로)
       위 막대 (다이어리 날짜바처럼) : [◧ 왼쪽 페이지] ‹ 쪽 / 모든 쪽 › [◨ 오른쪽 페이지] ✕ · 막대를 끌면 책이 옮겨져요 (자리 = 이 기기 malang_ab_flt)
       왼쪽 · 오른쪽 페이지 = 스티커 정리와 같은 스위치 (책 막대 ◧ ◨ · malang_ab_side) · 📱 폰 = 한 쪽씩
       📒 종이 톡 = 꺼내 쓰기 · 🤍 스티커 톡 = 다이어리에 붙이러 · 끌기 = 자리 옮기기 · 라벨 = 스티커 정리에서 · 뒤 화면은 그대로 쓸 수 있어요 (창이 막지 않아요) */
    const ABF_POS = 'malang_ab_flt';
    /* 🎨 속 페이지 모양 = 그 상품 속성 '속지모양' (도련 12-10 '깃 = 기능 · 디자인은 상품공방') : 📒 스티커바인더 { 종이, 포켓, 포켓선, 입구, 글씨, 반짝이 } · 🤍 이형지북 { 종이, 줄1, 줄2 } → css 변수 */
    const AB_IN = { bd: [['종이', '--pk-paper'], ['포켓', '--pk-bg'], ['포켓선', '--pk-ln'], ['입구', '--pk-top'], ['글씨', '--pk-tx'], ['반짝이', '--pk-gl']], rl: [['종이', '--rl-paper'], ['줄1', '--rl-a'], ['줄2', '--rl-b']] };
    const abColOk = v => /^(#[0-9a-f]{3,8}|rgba?\([0-9., ]+\))$/i.test(String(v || '').trim());
    function abInVars(t, x) { const L = (((t === 'bd' ? abBdP(x) : abRlP(x)) || {}).P || {}).속지모양 || {}; return (AB_IN[t] || []).filter(([k]) => abColOk(L[k])).map(([k, v]) => `${v}:${String(L[k]).trim()}`).join(';'); }
    /* 📚 책 엔진에 이 책의 다른 점만 알려 줘요 (js/book.js) */
    function abFltSpec(t, x, U) {                                             // U = 📒 🤍 책상에 띄운 책 { byId } (없으면 = 서랍에서 연 책 · 지금 서랍 B)
        const pages = t === 'bd' ? Math.ceil(x.n / abPer(x)) : x.n, byId = U ? U.byId : null;
        const nm = (x.lb || '').trim() || String((((t === 'bd' ? abBdP(x) : abRlP(x)) || {}).P || {}).이름 || (t === 'bd' ? '스티커바인더' : '이형지북'));
        return {
            id: x.id, cls: 'bk-' + t, pages, posKey: U ? ABF_POS + ':' + x.id : ABF_POS, mm: abMmOf(t, x),   // 📏 한 쪽 = 그 상품 규격 mm · 책상에 띄운 책 = 권마다 자리 (여러 권 · 도련 11-22)
            colors: t === 'bd' ? abCol(x) : abRlCol(x), face: abFace(t, x), vars: t === 'rl' && /^#[0-9a-f]{6}$/i.test(((abRlP(x) || {}).P || {}).스프링 || '') ? { '--spr': abRlP(x).P.스프링 } : {},   // 🌀 트윈링 색 = 상품 '스프링'
            page: p => t === 'bd' ? `<div class="abx-pg" style="${abInVars(t, x)}">${abPocketsAt(x, p, byId)}<b class="abx-no">${p + 1}</b></div>`
                : `<div class="ab-rel abx-wax abf-rl" style="${abInVars(t, x)}" data-pg="${p}">${abRelItems(x, p, byId)}${x.it.some(o => (o.pg || 0) === p) ? '' : `<span class="ab-relhint">${x.it.length ? '이 페이지는 비어 있어요' : '비어 있어요<br>📒 스티커 정리에서 떼어 붙여요'}</span>`}</div>`,
            blank: () => t === 'bd' ? `<div class="abx-pg end" style="${abInVars(t, x)}"></div>` : `<div class="ab-rel abx-wax abf-rl end" style="${abInVars(t, x)}"></div>`,
            cover: () => `<div class="bk-cover ${t}">${(x.lb || '').trim() ? `<span class="bk-cvlb">${t === 'bd' ? '📒' : '🤍'} ${bkEsc(nm)}</span>` : ''}<small class="ck-tag">${(x.lb || '').trim() ? '' : bkEsc(String((t === 'bd' ? abBdP(x) : abRlP(x)).P.이름 || nm)) + ' · '}${(s => s ? bkEsc(s) + ' · ' : '')(String(((t === 'bd' ? abBdP(x) : abRlP(x)) || { P: {} }).P.규격 || ''))}${pages}페이지</small>${U ? '<span class="bk-hint">◀ 밀어서 열기</span>' : ''}</div>`,   // 🪑 책상에 띄운 책 = 다이어리 겉표지처럼 '밀어서 열기'
            spine: two => t === 'bd' ? ABS_RING.repeat(3) + '<span></span>' + ABS_RING.repeat(3) : '<i></i>'.repeat(14), cvSpine: t === 'bd' ? '' : 'spring',   // 🗂️ 바인더 = 겉에서 링이 안 보여요 (도련 12-31)
            title: () => `${t === 'bd' ? '📒' : '🤍'} ${bkEsc(nm)}`,
            side: () => abSideGet(), setSide: v => { try { localStorage.setItem(ABS_SIDE, v); } catch (e) {} },
            onPage: U ? null : (pg, open) => { bkB.pg = pg; bkAB.bookOpen = open; },
            onClose: U ? () => abUpLand(x.id) : () => abFltClose(), desk: !!U,  // 책상에 띄운 책 = 막대 ✕ = 덮이며 내려앉기 · 덮인 동안 막대 없음 (다이어리처럼) · 바탕은 안 깔아요 (도련 11-22)
            wire: stage => {
                if (U) { abUpWire(stage, t); return; }                          // 🪑 책상에 띄운 책 = 꺼내 쓰기 (📒 끌어내기 · 🤍 핀셋으로 떼기)
                if (t === 'bd') { stage.onclick = ev => { const k = ev.target.closest('.bk-sh'); if (k && stage.contains(k)) bkOpenSheet(k.dataset.id); }; return; }
                stage.querySelectorAll('.bk-slot .abf-rl').forEach(box => box.onpointerdown = ev => {
                    const it = ev.target.closest('.ab-it'); if (!it || ev.button > 0) return;
                    ev.preventDefault();
                    const r0 = it.getBoundingClientRect();
                    bkAB.drag = { kind: 'move', it, id: it.dataset.id, rid: x.id, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX - (r0.left + r0.width / 2), oy: ev.clientY - (r0.top + r0.height / 2), br: box.getBoundingClientRect(), on: false, pid: ev.pointerId };
                    try { box.setPointerCapture(ev.pointerId); } catch (e) {}
                });
            }
        };
    }
    function abFlt(t, x) {                                                     // 서랍에서 연 책 (한 권 · 창 없이 떠 있어요 · ✕ = 서랍으로)
        const m = bkBq('basketKindModal'); if (!m) return;
        const spec = abFltSpec(t, x, null);
        if (bkAB.book && bkAB.book.id === x.id && bkAB.book.root() && m.contains(bkAB.book.root())) { bkAB.book.refresh(spec); return; }   // 같은 책 = 내용만 다시 (쪽 · 열림 · 자리는 그대로)
        abBookOff();
        bkAB.book = bookOpen(m, Object.assign(spec, { pg: 0, open: false }));   // 새로 연 책 = 덮인 표지부터 (다이어리처럼 밀어서 열어요)
    }
    /* 📒 🤍 책상에서 띄운 스티커첩 (도련 11-22) = 📔 다이어리와 같은 움직임 · 여러 권 같이 · 다이어리와도 같이 ('스티커첩에서 다이어리로 옮겨 붙여야 해서')
         권마다 따로 : 그 종류의 종이 · 스티커첩을 그 권이 들고 있어요 (AB.ups · 서랍 창 B 와 상관없어요 · 서랍을 열고 닫아도 그대로 떠 있어요 · #abUpHost)
         떠오르기 · 내려앉기 = js/deskfly.js dkBookFly (그 권 그림에서 · 그 권 그림으로) · 떠 있는 동안 책상 위 그 권은 숨어요 (.dk-vol.up)
         덮인 채 = 막대 없음 · 책상 빈 곳 톡 = 덮인 책은 다 내려앉아요 (js/drive.js · 펼친 책은 그대로) · 펼치면 = 막대 + ✕ (덮이며 내려앉기) · 바탕은 안 깔아요
         한 번 내려놓은 뒤로는 = 떠오르며 펼쳐져요 · 누른 책이 맨 앞으로 · 종이 · 스티커 톡 = 꺼내 쓰기 (다이어리가 펼쳐져 있어야 해요) */
    bkAB.ups = new Map();                                                       // id → { t, k, x, byId, book }
    /* 🪑 책상에 띄운 책에서 꺼내 쓰기 (도련 11-22)
         📒 바인더 = 포켓의 종이를 톡 하거나 끌어내면 = 그 종이가 크게 펼쳐져요 (떼는 화면 · 끌어낸 곳에서) → 페이지에 붙여요
         🤍 이형지북 = 붙은 스티커를 🪡 핀셋으로 그 자리에서 바로 떼어 → 다이어리 페이지에 붙여요 (스티커 한 장 창이 따로 뜨지 않아요 · js/stickerpeel.js spot)
         다이어리가 안 떠 있으면 같이 떠올라요 · 쪽 넘기기는 종이 · 스티커 밖에서 */
    function abUpWire(stage, t) {
        stage.querySelectorAll('.bk-slot ' + (t === 'bd' ? '.bk-sh' : '.ab-it')).forEach(k => k.onpointerdown = ev => {
            if (ev.button > 0) return;
            ev.preventDefault();
            if (t === 'rl') {                                                 // 🤍 핀셋으로 바로 떼기 (누른 채로 끌면 떼어져요 · 놓았다가 다시 집어도 돼요)
                if (window.stkTwz && !stkTwz(ev.clientX, ev.clientY)) return;   // 핀셋을 들어야 만져요 (안 들었으면 핀셋 안내)
                let down = true; const up = e => { if (e.pointerId === ev.pointerId) { down = false; removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); } };
                addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
                bkOpenSheet(k.dataset.id, false, { spot: { el: k, r: parseFloat(k.style.getPropertyValue('--r')) || 0 }, grab: { x: ev.clientX, y: ev.clientY, pid: ev.pointerId, down: () => down } });
                return;
            }
            const x0 = ev.clientX, y0 = ev.clientY; let g = null;             // 📒 종이 끌어내기 (살짝 커지며 손을 따라와요)
            const mv = e => {
                if (e.pointerId !== ev.pointerId) return;
                if (!g) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return; const r = k.getBoundingClientRect(); g = k.cloneNode(true); g.classList.add('ab-upghost'); Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px', left: (r.left + r.width / 2) + 'px', top: (r.top + r.height / 2) + 'px' }); document.body.appendChild(g); k.style.visibility = 'hidden'; }
                g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px';
            };
            const end = e => {
                if (e.pointerId !== ev.pointerId) return;
                removeEventListener('pointermove', mv, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true);
                if (g) { g.remove(); k.style.visibility = ''; }
                if (e.type === 'pointercancel') return;
                bkOpenSheet(k.dataset.id, false, g ? { at: { x: e.clientX, y: e.clientY } } : null);   // 톡 = 가운데 · 끌어냈으면 놓은 곳에서 펼쳐져요
            };
            addEventListener('pointermove', mv, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
        });
    }
    const abUpVol = id => document.querySelector(`#deskStage .dk-vol[data-b="${CSS.escape(id)}"]`);
    function abUpHost() {
        let h = document.getElementById('abUpHost');
        if (!h) { h = document.createElement('div'); h.id = 'abUpHost'; h.className = 'ab-uphost'; document.body.appendChild(h); h.addEventListener('pointerdown', ev => { const r = ev.target.closest('.bk'); if (r) r.style.zIndex = ++bkAB.upZ; }, true); }
        return h;
    }
    bkAB.upZ = 2;
    async function abUpData(t, k, id) {                                       // → { x : 그 책, byId : 그 종류 종이들 } (마지막으로 읽은 것 · 없으면 읽어요)
        if (!k) {                                                             // 📥 종류 없는 빈 책
            await frReady().catch(() => {}); const o = frAll(t).find(v => v.id === id); if (!o) return null;
            return { x: t === 'bd' ? { id: o.id, pid: o.pid, n: +o.n, p: {}, lb: o.lb || '' } : { id: o.id, pid: o.pid, n: +o.n, it: [], lb: o.lb || '' }, byId: new Map() };
        }
        let pk = window.ownPeek ? ownPeek(k) : null;
        if (!pk && window.ownList) { try { await ownList(false, k); await ownAlbumGet(false, [k]); } catch (e) {} pk = ownPeek(k); }
        if (!pk) return null;
        const a = bkUnbag(JSON.parse(JSON.stringify(pk.album))), x = (t === 'bd' ? a.bd : a.rl).find(o => o.id === id);
        return x ? { x, byId: new Map(pk.list.map(e => [e.id, e])) } : null;
    }
    async function abUpRise(t, k, id) {                                       // 🪂 책상 위 그 권에서 떠올라요
        if (bkAB.ups.has(id)) { const u = bkAB.ups.get(id); if (u.book) u.book.root().style.zIndex = ++bkAB.upZ; return; }
        const d = await abUpData(t, k, id); if (!d) return;
        if (bkAB.ups.has(id)) return;
        const H = document.documentElement, u = { t, k, x: d.x, byId: d.byId, book: null };
        bkAB.ups.set(id, u);
        u.book = bookOpen(abUpHost(), Object.assign(abFltSpec(t, d.x, u), { pg: 0, open: false, nudge: (bkAB.ups.size - 1) * 40 }));   // 두 번째 권부터 = 조금씩 비켜 떠요
        const R = u.book.root(), vo = abUpVol(id); R.style.zIndex = ++bkAB.upZ;
        H.classList.add('ab-up'); if (vo) vo.classList.add('up');
        const a = vo && window.dkBookFly ? dkBookFly(R, vo, R.querySelector('.bk-book'), '', false) : null;
        if (a && bkAB.coverOnce) a.onfinish = () => { if (u.book && !u.book.open) u.book.turn(1); };   // 📖 한 번 내려놓은 뒤로는 = 떠오르며 펼쳐져요 (다이어리 DK.coverOnce 처럼)
    }
    function abUpLand(id, after) {                                            // 📕 덮고 그 권 자리로 내려앉아요 (id 없으면 = 덮인 책 모두)
        if (!id) { const L = [...bkAB.ups.keys()].filter(i => !bkAB.ups.get(i).book.open); let n = L.length; if (!n) { if (after) after(); return; } L.forEach(i => abUpLand(i, () => { if (!--n && after) after(); })); return; }
        const u = bkAB.ups.get(id); if (!u || u.landing) { if (!u && after) after(); return; }
        u.landing = true; bkAB.coverOnce = true;
        u.book.shut(() => {
            const R = u.book.root(), vo = abUpVol(id);
            const fin = () => { if (!bkAB.ups.has(id)) return; bkAB.ups.delete(id); if (vo) vo.classList.remove('up'); u.book.destroy(); if (!bkAB.ups.size) document.documentElement.classList.remove('ab-up'); if (after) after(); };
            if (!R || !vo || !window.dkBookFly) { fin(); return; }
            const a = dkBookFly(R, vo, R.querySelector('.bk-book'), '', true); a.onfinish = a.oncancel = fin;
        });
    }
    function abUpAll(after) { const L = [...bkAB.ups.keys()]; let n = L.length; if (!n) { if (after) after(); return; } L.forEach(i => abUpLand(i, () => { if (!--n && after) after(); })); }   // 모두 내려놓기 (다른 화면으로 갈 때)
    async function abUpRefresh() {                                            // 🔄 종이를 쓰거나 정리가 바뀌면 = 띄운 책들 내용만 다시 (쪽 · 열림 · 자리 그대로)
        for (const [id, u] of bkAB.ups) {
            if (u.landing) continue;
            const d = await abUpData(u.t, u.k, id); if (!d || !bkAB.ups.has(id)) continue;
            u.x = d.x; u.byId = d.byId; u.book.refresh(abFltSpec(u.t, d.x, u));
        }
    }
    if (window.ownOnChange) ownOnChange(() => { clearTimeout(bkAB.upT); bkAB.upT = setTimeout(abUpRefresh, 120); });
    window.abUpOpen = id => { const u = bkAB.ups.get(id); return !!(u && u.book.open); };
    window.abUpHas = id => bkAB.ups.has(id);                                    // 책상을 다시 그려도 떠 있는 권 그림은 숨긴 채 (js/desk.js dkVolsPaint)
    function abBookOff() { if (bkAB.book) { bkAB.book.destroy(); bkAB.book = null; } }
    /* 📥 종류 없는 책 (아직 정리할 스티커를 정하지 않은 바인더 · 이형지북) = 빈 책 그대로 펼쳐 보고 넘겨 봐요 (도련 11-15 · 다이어리처럼 · 꽂기 · 붙이기는 📒 스티커 정리에서) */
    window.abOpenFree = (t, id) => abUpRise(t, '', id);
    /* 🏪 샵 펼쳐보기 (도련 11-25 · js/book.js bookTry) : 📒 스티커바인더 · 🤍 이형지북 = 받은 그때 모습 = 빈 책 (포켓 · 이형지만) · 같은 책 그림 (abFltSpec) */
    function abTrySpec(it) {
        const t = it.tool, p = (t === 'bd' ? AB_BDP : AB_RL).find(v => v.id === it.pid); if (!p) return null;
        const x = t === 'bd' ? { id: 'try-' + p.id, pid: p.id, n: +p.P.장수, p: {}, lb: '' } : { id: 'try-' + p.id, pid: p.id, n: +p.P.쪽수, it: [], lb: '' };
        return Object.assign(abFltSpec(t, x, null), t === 'rl' ? { page: () => '<div class="ab-rel abx-wax abf-rl"></div>' } : {});   // 🤍 빈 이형지 = 안내 글 없이
    }                     // 📥 종류 없는 빈 책도 책상에서 = 같은 떠 있는 책 (펼쳐 보고 넘겨 봐요)
    function abFltClose() { abBookOff(); if (bkB.free) { bkB.free = null; bkB.view = 'bin'; closeModal('basketKindModal'); return; } if (bkB.fltBack === 'album') { bkView('album'); return; } bkView('bin'); closeModal('basketKindModal'); }   // ✕ = 스티커첩에서 열었으면 스티커첩으로 · 책상에서 열었으면 닫기

        window.abUpLand = abUpLand; window.abUpAll = abUpAll; window.abUpRefresh = abUpRefresh; window.abFltClose = abFltClose; window.abLabel = abLabel;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['abfloat'] = true;
