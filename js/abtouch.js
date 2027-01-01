/* 말랑달콤 다이어리 - js/abtouch.js
   ✋ 스티커 정리 손짓 : 꽂기 · 빼기 · 옮기기 · 떼기
   쓰는 부품 : abspace · absave · basket · abbook · stickerpeel · outsheet · abfloat */

    /* 🤍 고른 종이를 진짜 씰 종이처럼 띄워요 : 한 줄 · 옆으로 밀어 넘기기 · 🪡 핀셋으로 가장자리를 집어 떼기 → 이형지북 위에 놓기 (js/stickerpeel.js · 도련 10-25) */
    async function abPeelOpen() {
        const D = bkB.desk; if (!D || !D.sheet || !window.openStickerPeel) return;
        const id = D.sheet.id; bkAB.peelOn = id;
        const imgs = D.sheet.baked || !window.pelBake ? D.sheet.imgs : await Promise.all(D.sheet.imgs.map(u => u ? pelBake(u).catch(() => u) : null));   // 하얀 테두리 (⚙ 설정을 따라요)
        const D2 = bkB.desk;
        if (!D2 || !D2.sheet || D2.sheet.id !== id || D2.mode !== 'rl' || bkB.view !== 'desk') { if (bkAB.peelOn === id) bkAB.peelOn = ''; return; }
        const ok = await openStickerPeel(imgs, { own: { id, wh: D.sheet.wh, gh: D.sheet.gh || [], raw: !D.sheet.baked }, L: D.sheet.L || null, sb: D.sheet.sb || '', rel: {   // 👻 뗀 자리 = 그림 모양 (바구니 밖 종이와 같은 own)
            at: () => { const z = bkBq('abPeelZone'); return z ? z.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: 130, right: innerWidth, bottom: 130 }; },
            target: (cx, cy) => { const b = abRelAt(cx, cy); if (!b) return null; const r = b.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, pg: +b.dataset.pg }; },   // 놓은 곳의 쪽 (펼친 두 쪽 중)
            alive: () => bkVis('basketKindModal') && bkB.view === 'desk' && !!bkBq('abPeelZone'),
            scale: () => abSpace() ? abRelK() : 0,                              // 🟩 매트 위 스티커 = 이형지북에 붙는 진짜 크기 (도련 10-29)
            drop: (k, pos) => abRelDrop(id, k, pos),
            close: () => {
                if (bkAB.peelOn !== id) return;
                bkAB.peelOn = '';
                if (bkAB.peelKeep) return;                                         // ↩ 돌려놓은 스티커를 종이에 다시 그리려고 잠깐 닫았어요 (abRelBack)
                const D3 = bkB.desk;
                if (D3 && D3.pick === id && D3.sheet && !D3.sheet.imgs.some(u => u != null)) { D3.pick = ''; D3.sheet = null; if (bkB.view === 'desk') bkView(); }   // 다 뗐어요
                else if (D3 && D3.pick === id && bkB.view === 'desk' && D3.mode === 'rl') { D3.pick = ''; D3.sheet = null; bkView(); }   // ✕ 로 닫았어요 (📒 바인더에 꽂기로 바꿔 닫힌 것 = 매트에 그대로 · 1424)
            }
        } });
        if (!ok && bkAB.peelOn === id) bkAB.peelOn = '';
    }
    function abRelDrop(src, k, pos) {
        const D = bkB.desk; if (!D) return;
        pos = Object.assign({ x: Math.max(.08, Math.min(.92, pos.x)), y: Math.max(.1, Math.min(.9, pos.y)), r: Math.max(-25, Math.min(25, pos.r || 0)), pg: pos.pg != null ? pos.pg : D.rpg || 0 }, pos.w > 0 && pos.h > 0 ? { w: Math.round(pos.w), h: Math.round(pos.h) } : {});   // w · h = 진짜 크기
        let img = '';
        if (D.sheet && D.sheet.id === src) img = abCellOff(D.sheet, k) || '';
        const tmp = 'tmp' + Date.now() + k, rel = abRlOf(D.rl), relEl = abRelBoxes().find(b => +b.dataset.pg === pos.pg);   // 화면에는 바로 붙여 보여요 (그 쪽에)
        if (rel && img) { bkB.byId.set(tmp, { id: tmp, th: img }); bkAB.hi.set(tmp, img); rel.it.push(Object.assign({ s: tmp, pg: pos.pg, x: pos.x, y: pos.y, r: pos.r }, pos.w ? { w: Math.round(pos.w), h: Math.round(pos.h) } : {})); }
        if (relEl && img) {
            relEl.insertAdjacentHTML('afterbegin', `<button type="button" class="ab-it" data-id="${tmp}" style="left:${(pos.x * 100).toFixed(2)}%;top:${(pos.y * 100).toFixed(2)}%;--r:${pos.r}deg${pos.w ? `;--iw:${Math.round(pos.w)};--ih:${Math.round(pos.h)}` : ''}" aria-label="스티커"><img src="${bkEsc(img)}" alt="" draggable="false"></button>`);
            const sm = document.querySelector('.abx-cnt'); if (sm && rel) sm.textContent = abRelCnt(rel);
        }
        bkAB.rel.push({ src, k, rl: D.rl, pos, tmp, img });                      // ✔ 완료 때 한 번에 (그 전엔 이 기기에)
        bkB.sig = bkSig();
        buzz(8);
        abOkSync();
    }
    /* ↩ 이형지북 스티커를 핀셋으로 떼어 🟩 매트의 그 종이 제자리로 (도련 11-23 · 현실처럼) : 그 스티커를 뗀 종이가 매트에 있거나 매트가 비었을 때 (비었으면 그 종이가 펼쳐져요)
         · 담기 전에 붙인 것 = AB.rel 에서 빼요 · 담은 것 = AB.back (✔ 이 책 완료 때 ownalb.js ownRelBack) */
    async function abRelBack(it) {
        const D = bkB.desk, id = it && it.dataset.id; if (!D || !id || D.mode !== 'rl') return;
        if (bkAB.relFly || bkAB.backFly || bkAB.fly) { showMsg('담는 중이에요.<br><small style="color:#777;">잠시 뒤에 다시 해 주세요</small>'); return; }
        const op = bkAB.rel.find(o => o.tmp === id), e = op ? null : bkB.byId.get(id);
        const src = op ? op.src : e && e.ref ? e.ref.s : '', c = op ? op.k : e && e.ref ? e.ref.c : -1;
        if (!src || c < 0) return;
        if (D.pick && D.pick !== src) { showMsg('이 스티커는 매트에 펼친 종이에서 뗀 게 아니에요.<br><small style="color:#777;">뗀 종이를 매트에 펼치면 제자리에 다시 붙일 수 있어요</small>'); return; }
        let img = op ? op.img : '';
        if (!op) {
            let r = null, ln = null;
            try { [r, ln] = await Promise.all([ownSheetImgs(id), bkB.all.some(x => x.id === src) ? null : ownLineGet(src)]); } catch (er) { abErr(er); return; }
            img = r && r.imgs && r.imgs[0];
            if (!img || (!ln && !bkB.all.some(x => x.id === src))) { showMsg('이 스티커는 제자리로 돌려놓을 수 없어요.'); return; }
            if (bkB.desk !== D || D.mode !== 'rl' || (D.pick && D.pick !== src) || abBackOps().some(o => o.id === id)) return;
            if (ln) bkAB.backSrc.set(src, ln);
            bkAB.back.push({ id, rl: D.rl, s: src, c, img });
        } else { bkAB.rel.splice(bkAB.rel.indexOf(op), 1); bkAB.hi.delete(id); }
        abBackHide({ id }); abSplit();
        if (D.sheet && D.sheet.id === src) {                                    // 매트의 그 종이 제자리에 다시
            abCellOn(D.sheet, c, img);
            if (bkAB.peelOn === src && window.closeStickerPeel) { bkAB.peelKeep = true; try { closeStickerPeel(); } finally { bkAB.peelKeep = false; } }
        } else { D.pick = src; D.sheet = null; D.sel = -1; }                     // 매트가 비었어요 = 그 종이가 펼쳐져요
        bkB.sig = bkSig(); abOkSync(); buzz(8); bkView();
    }
    function abSay(el, t) { const s = el.querySelector('span'); if (!s) return; const o = s.textContent; s.textContent = t; setTimeout(() => { if (s.isConnected) s.textContent = o; }, 1300); }
    async function abLoadSheet(id) {
        let r = null; try { r = await ownSheetImgs(id, abBackCells(id).length > 0); } catch (e) { abErr(e); }
        const D = bkB.desk; if (!D || D.pick !== id) return;
        if (r && r.imgs) { r = Object.assign({}, r, { imgs: r.imgs.slice(), gh: (r.gh || []).slice() }); abBackOps().forEach(o => { if (o.s === id && o.img) abCellOn(r, o.c, o.img); }); (bkAB.relFly || []).concat(bkAB.rel).forEach(o => { if (o.src === id) abCellOff(r, o.k); }); }   // ↩ 돌려놓은 칸은 다시 · 🤍 완료 전 뗀 칸은 비어 보여요
        if (!r || !r.imgs.some(u => u != null)) { D.pick = ''; D.sheet = null; } else D.sheet = { id, imgs: r.imgs, baked: r.baked, L: r.L, sb: r.sb, gh: r.gh, wh: r.wh };
        if (bkB.view === 'desk' && !bkAB.drag) bkView();
    }
    function abTapSheet(id) {
        const D = bkB.desk; if (!D) return;
        if (bkAB.peelOn && bkAB.peelOn !== id && window.closeStickerPeel) closeStickerPeel();   // 다른 종이를 고르면 띄운 종이는 닫아요
        if (D.pick === id) { if (D.mode === 'bd') D.pick = ''; } else { D.pick = id; D.sheet = null; D.sel = -1; }
        bkView();
    }
    function abTapSt(slot) { const D = bkB.desk; if (!D) return; D.sel = D.sel === slot ? -1 : slot; bkView(); }
    /* 꽂기 · 빼기 : 화면을 다시 그리지 않고 떠 있는 카드를 그대로 옮겨요 (그림을 새로 받지 않아서 바로 · 도련 10-25) */
    function abPutSheet(id, pk) {
        const D = bkB.desk; if (!D) return;
        const b0 = abBdOf(D.bd); if (!b0 || b0.p[pk]) return;
        D.pick = '';
        const bd = D.bd, fn = a => {
            const b = a.bd.find(x => x.id === bd); if (!b || b.p[pk]) return;
            a.bd.forEach(x => Object.keys(x.p).forEach(i => { if (x.p[i] === id) delete x.p[i]; }));
            b.p[pk] = id;
        };
        const sc = document.querySelector(`#abStrip .ab-sc[data-id="${CSS.escape(id)}"]`), pkEl = document.querySelector(`#absRoom .ab-pk[data-pk="${pk}"]`);
        abQueue(fn); abSplit();
        if (sc && pkEl) {
            const card = sc.querySelector('.bk-sh'); sc.remove();
            pkEl.classList.add('full'); pkEl.textContent = ''; if (card) pkEl.appendChild(card);
            document.querySelectorAll('#abStrip .ab-sc.on').forEach(x => x.classList.remove('on'));
            abDeskCounts();
            if (!bkB.list.length) { const st = bkBq('abStrip'); if (st) st.innerHTML = '<span class="ab-stripempty">서랍이 비었어요</span>'; }
        } else bkView();
        bkB.sig = bkSig();
        buzz(8);
    }
    function abTakeOut(pk) {
        const D = bkB.desk; if (!D) return;
        const b0 = abBdOf(D.bd), id = b0 && b0.p[pk]; if (!id) return;
        const bd = D.bd, fn = a => { const b = a.bd.find(x => x.id === bd); if (b) delete b.p[pk]; };
        const pkEl = document.querySelector(`#absRoom .ab-pk[data-pk="${pk}"]`), st = bkBq('abStrip');
        abQueue(fn); abSplit();
        if (pkEl && st) {
            const card = pkEl.querySelector('.bk-sh');
            pkEl.classList.remove('full'); pkEl.innerHTML = '<span>여기에 놓기</span>';
            const em = st.querySelector('.ab-stripempty'); if (em) em.remove();
            const sc = document.createElement('div'); sc.className = 'ab-sc'; sc.dataset.id = id; if (card) sc.appendChild(card);
            st.prepend(sc); st.scrollLeft = 0; abPilePlace();
            abDeskCounts();
        } else bkView();
        bkB.sig = bkSig();
    }
    /* ✋ 끌 때 손에 든 그림 = js/deskmove.js dkGhost 하나 (책상 끌기와 같이 · 잡은 자리 · 크기 그대로) · 모양만 바구니 것 (.ab-ghost 기울기) */
    function abGhost(d, src, cls, px, py) {
        const pk = cls !== 'st' && [...document.querySelectorAll('.ab-pk')].find(x => x.offsetWidth), pr = pk && pk.getBoundingClientRect();   // 📒 바인더가 펼쳐져 있으면 = 종이를 포켓 크기로 들어요 (도련 11-24 '바구니보다 커지니까 불편')
        d.gp = dkGhost(src, px, py, { grab: true, fit: pr ? [pr.width, pr.height] : null, ghost: s => { const g = document.createElement('div'); g.className = 'ab-ghost' + (cls ? ' ' + cls : ''); g.innerHTML = s.innerHTML; return g; } });
        d.ghost = d.gp.g;
    }
    function abMovePk(a, b) {                                                // 📒 꽂은 종이를 다른 빈 포켓으로
        const D = bkB.desk, b0 = D && abBdOf(D.bd); if (!b0 || !b0.p[a] || b0.p[b] || a === b) return;
        const bd = D.bd, fn = x => { const o = x.bd.find(y => y.id === bd); if (!o || !o.p[a] || o.p[b]) return; o.p[b] = o.p[a]; delete o.p[a]; };
        abQueue(fn); abSplit(); bkB.sig = bkSig(); buzz(8); bkView();
    }
    function abDeskCounts() { const D = bkB.desk, b = D && abBdOf(D.bd), sm = document.querySelector('.abx-cnt'); if (b && sm) sm.textContent = `${Object.keys(b.p).length} / ${b.n}장`; }
    async function abPutSt(slot, cx, cy, box) {
        const D = bkB.desk; if (!D || !D.sheet || D.sheet.imgs[slot] == null) return;
        const r = box.getBoundingClientRect();
        const pos = { x: Math.max(.08, Math.min(.92, (cx - r.left) / r.width)), y: Math.max(.1, Math.min(.9, (cy - r.top) / r.height)), r: Math.round((Math.random() - .5) * 24) };
        const src = D.sheet.id; D.sel = -1;
        pos.pg = +box.dataset.pg || 0;                                        // 놓은 쪽 (펼친 두 쪽 중)
        const img = abCellOff(D.sheet, slot), tmp = 'tmp' + Date.now(), rel = abRlOf(D.rl);   // 화면에는 바로 붙여 보여요
        if (rel) { bkB.byId.set(tmp, { id: tmp, th: img }); rel.it.push({ s: tmp, pg: pos.pg, x: pos.x, y: pos.y, r: pos.r }); }
        const stEl = document.querySelector(`#abPeel .ab-st[data-slot="${slot}"]`), relEl = box;      // 화면만 바로 고쳐요 (다시 그리지 않아요)
        if (stEl && relEl) {
            const hole = document.createElement('b'); hole.className = 'ab-st hole'; stEl.replaceWith(hole);
            relEl.insertAdjacentHTML('afterbegin', `<button type="button" class="ab-it" data-id="${tmp}" style="left:${(pos.x * 100).toFixed(2)}%;top:${(pos.y * 100).toFixed(2)}%;--r:${pos.r}deg" aria-label="스티커"><img src="${bkEsc(img)}" alt="" draggable="false"></button>`);
            relEl.classList.remove('ready'); const hint = relEl.querySelector('.ab-relhint'); if (hint) hint.textContent = '스티커를 끌어 와 붙여요';
            document.querySelectorAll('#abPeel .ab-st.on').forEach(x => x.classList.remove('on'));
        } else bkView();
        bkAB.hi.set(tmp, img);
        bkAB.rel.push({ src, k: slot, rl: D.rl, pos, tmp, img });                // 💾 모아서 한 번에 (도련 11-14 : 끌어다 놓기 abRelDrop 과 같게 · 예전 한 장마다 바로 쓰던 함수는 1422 에 지웠어요)
        bkB.sig = bkSig();
        abOkSync();
        if (bkB.desk && bkB.desk.sheet && bkB.desk.sheet.id === src && !bkB.desk.sheet.imgs.some(u => u != null)) { bkB.desk.pick = ''; bkB.desk.sheet = null; }
        buzz(8);
        if (bkB.desk && !bkB.desk.pick && bkB.view === 'desk') bkView();               // 종이를 다 옮겼으면 다시 그려요
    }
    /* ✋ 정리 책상 이형지 위에 놓은 스티커 옮기기 (도련 10-25 · 떼는 판이 떠 있어도 js/stickerpeel.js 가 여기로 넘겨줘요) */
    function abItGrab(it, ev) {
        const D = bkB.desk, box = it && it.closest('.ab-rel.srt'); if (!D || !box) return;
        if (ev.preventDefault) ev.preventDefault();
        if (window.pinCome) pinCome(ev.clientX, ev.clientY);                    // 🪡 저절로 날아와 집어요
        const r0 = it.getBoundingClientRect();
        bkAB.drag = { kind: 'move', desk: true, it, l0: it.style.left, t0: it.style.top, id: it.dataset.id, rid: D.rl, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX - (r0.left + r0.width / 2), oy: ev.clientY - (r0.top + r0.height / 2), br: box.getBoundingClientRect(), on: false, pid: ev.pointerId };
    }
    /* 끌기 (정리 책상 : 종이 → 포켓 · 스티커 → 이형지 / 이형지 펼침 : 자리 옮기기) */
    document.addEventListener('pointermove', ev => {
        const d = bkAB.drag; if (!d || d.pid !== ev.pointerId) return;
        const dx = ev.clientX - d.x0, dy = ev.clientY - d.y0;
        if (d.kind === 'move') {
            if (!d.on && Math.hypot(dx, dy) < 7) return;
            d.on = true; d.it.classList.add('lift');
            if (d.desk) {                                                        // 🤍 쪽 밖으로 들고 나가면 = 핀셋에 든 스티커 (🟩 매트에 놓으면 그 종이 제자리로 · 도련 11-23)
                const R = d.br, out = ev.clientX < R.left || ev.clientX > R.right || ev.clientY < R.top || ev.clientY > R.bottom, mat = document.querySelector('#absRoom .abx-mat');
                if (out) {
                    if (!d.ghost) { abGhost(d, d.it, 'st', ev.clientX, ev.clientY); d.it.style.visibility = 'hidden'; }   // 지금 잡은 그 자리 그대로 (스티커가 손을 따라와요)
                    d.gp.place(ev);
                    if (mat) mat.classList.toggle('ab-over', abOnMat(ev.clientX, ev.clientY));
                    d.out = true; return;
                }
                if (d.ghost) { d.ghost.remove(); d.ghost = null; d.it.style.visibility = ''; if (mat) mat.classList.remove('ab-over'); }
                d.out = false;
            }
            d.x = Math.max(.05, Math.min(.95, (ev.clientX - d.ox - d.br.left) / d.br.width));
            d.y = Math.max(.05, Math.min(.95, (ev.clientY - d.oy - d.br.top) / d.br.height));
            d.it.style.left = (d.x * 100) + '%'; d.it.style.top = (d.y * 100) + '%';
            return;
        }
        const ghost = () => { abGhost(d, d.src, d.kind === 'st' ? 'st' : '', d.x0, d.y0); d.src.classList.add('ab-lifted'); };   // 처음 누른 자리 그대로 들어요
        if (!d.on) {
            if (Math.hypot(dx, dy) < 8) return;
            if (d.kind === 'sheet' && !abPile() && Math.abs(dx) > Math.abs(dy) * 1.2) { bkAB.drag = null; return; }   // 옆으로 = 줄 넘겨 보기 (🪑 정리 공간의 바구니는 아무 쪽으로나 끌어요)
            d.on = true;
            if (d.kind === 'sheet' && abPile() && bkBq('abStrip')) {            // 🧺 정리 공간 : 바구니 안에서는 종이를 그대로 끌어 뒤적여요 · 바구니 밖으로 나가면 들어서 옮겨요 (도련 10-29)
                d.pile = bkBq('abStrip'); d.inBin = true; d.l0 = d.src.offsetLeft; d.t0 = d.src.offsetTop;
                d.src.style.zIndex = ++bkAB.top; d.src.classList.add('lift');
            } else ghost();
        }
        if (d.inBin) {
            const R = d.pile.getBoundingClientRect();
            if (ev.clientX >= R.left && ev.clientX <= R.right && ev.clientY >= R.top && ev.clientY <= R.bottom) {
                const cw = d.src.offsetWidth, ch = d.src.offsetHeight;
                d.src.style.left = Math.max(-cw * .25, Math.min(R.width - cw * .75, d.l0 + dx)) + 'px';
                d.src.style.top = Math.max(-ch * .3, Math.min(R.height - ch * .6, d.t0 + dy)) + 'px';
                return;
            }
            d.inBin = false; d.src.classList.remove('lift'); d.src.style.left = d.l0 + 'px'; d.src.style.top = d.t0 + 'px'; ghost();   // 바구니 밖 = 들어서 옮기기 (매트 · 포켓)
        }
        d.gp.place(ev);
        const el = document.elementFromPoint(ev.clientX, ev.clientY), tg = el && (d.kind === 'sheet' ? el.closest('.ab-pk:not(.full)') : d.kind === 'pk' ? el.closest('.ab-pk:not(.full), .abs-basket') : el.closest('.ab-rel.srt[data-pg]'));
        document.querySelectorAll('.ab-over').forEach(x => { if (x !== tg) x.classList.remove('ab-over'); });
        if (tg) tg.classList.add('ab-over');
    }, { passive: true });
    function bkAbUp(ev) {
        const d = bkAB.drag; if (!d || d.pid !== ev.pointerId) return;
        bkAB.drag = null;
        if (d.ghost) d.ghost.remove();
        if (d.src) d.src.classList.remove('ab-lifted');
        document.querySelectorAll('.ab-over').forEach(x => x.classList.remove('ab-over'));
        const ok = ev.type === 'pointerup';
        if (d.on) bkAB.dragAt = performance.now();
        if (d.kind === 'move') {
            d.it.classList.remove('lift'); d.it.style.visibility = '';
            if (d.out) { d.it.style.left = d.l0; d.it.style.top = d.t0; if (ok && abOnMat(ev.clientX, ev.clientY)) abRelBack(d.it); return; }   // 쪽 밖 = 제자리 · 🟩 매트 위 = 그 종이로 돌려놓기
            if (!ok) return;
            if (!d.on) { if (!d.desk) bkOpenSheet(d.id); return; }
            const op = bkAB.rel.find(o => o.tmp === d.id);
            if (op) { op.pos.x = d.x; op.pos.y = d.y; const r = abRlOf(d.rid), t = r && r.it.find(o => o.s === d.id); if (t) { t.x = d.x; t.y = d.y; } abOkSync(); return; }   // 아직 저장 전 = 저장할 자리만 바꿔요
            const fn = a => { const r = a.rl.find(x => x.id === d.rid), t = r && r.it.find(o => o.s === d.id); if (t) { t.x = d.x; t.y = d.y; } };
            abQueue(fn);
            return;
        }
        if (d.src) d.src.classList.remove('lift');
        if (d.inBin) { if (ok) abPileSave(d.src); return; }                     // 🧺 바구니 안에서 뒤적였어요 (자리 · 맨 위 기억)
        if (!ok) return;
        if (!d.on) {
            if (d.kind === 'pk') return;                                       // 톡 = 빼기 (body.onclick)
            if (d.kind !== 'sheet') { abTapSt(d.slot); return; }
            if (abPile()) abRaise(d.id);                                       // 🪑 정리 공간 : 톡 = 그 종이를 맨 위로 올려 봐요
            if (!(abPile() && bkB.desk && bkB.desk.mode === 'rl')) abTapSheet(d.id);   // 📱 = 톡 하면 아래 매트에 펼쳐져요   // 🤍 이형지북은 톡으로 매트에 안 가요 (끌어서 매트에 놓아야 · 도련 10-29)
            return;
        }
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        if (d.kind === 'pk') {                                                  // 📒 꽂은 종이를 끌어 놓았어요
            const to = el && el.closest('.ab-pk:not(.full)');
            if (to) abMovePk(d.pk, +to.dataset.pk); else if (el && el.closest('.abs-basket')) abTakeOut(d.pk);
            return;
        }
        if (d.kind === 'sheet') {
            const pk = el && el.closest('.ab-pk:not(.full)');
            if (pk && bkB.desk && bkB.desk.mode === 'bd') abPutSheet(d.id, +pk.dataset.pk);
            else if (bkB.desk && bkB.desk.mode === 'rl' && (!abPile() || abOnMat(ev.clientX, ev.clientY))) { if (bkB.desk.pick !== d.id) abTapSheet(d.id); }   // 🟩 매트 위에 놓으면 펼쳐져요
        } else {
            const box = el && el.closest('.ab-rel.srt[data-pg]');
            if (box) abPutSt(d.slot, ev.clientX, ev.clientY, box);
        }
    }
    document.addEventListener('pointerup', bkAbUp);
    document.addEventListener('pointercancel', bkAbUp);

        window.abTapSheet = abTapSheet; window.abItGrab = abItGrab;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['abtouch'] = true;
