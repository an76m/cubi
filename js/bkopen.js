/* 말랑달콤 다이어리 - js/bkopen.js
   👆 바구니에서 종이 꺼내기 : 자리 · 끌기 · 종류마다 여는 법
   쓰는 부품 : basket · leafpad · outsheet · app · stickermaker · ownlist · ownuse */

    /* 자리 잡기 : 기억한 자리 · 없으면 그 종이만의 자리 (위에서 내려다본 바구니 · 바닥 전체에 흩어져요) */
    function bkPlace(show, anim) {
        const pile = bkBq('bkPile'); if (!pile) return;
        const L = bkLay(), W = pile.clientWidth, H = pile.clientHeight;
        show.forEach((e, z) => {
            const c = pile.querySelector(`.bk-sh[data-id="${CSS.escape(e.id)}"]`); if (!c) return;
            const cw = c.offsetWidth || 90, ch = c.offsetHeight || 100;
            let p = L.p[e.id];
            if (!p) p = [bkRnd(e.id, 1), bkRnd(e.id, 2), (bkRnd(e.id, 3) - .5) * 30];
            c.classList.toggle('anim', !!anim);
            c.style.left = Math.round(p[0] * Math.max(0, W - cw)) + 'px';
            c.style.top = Math.round(p[1] * Math.max(0, H - ch)) + 'px';
            c.style.setProperty('--r', p[2].toFixed(1) + 'deg');
            c.style.zIndex = z + 1;
        });
        bkB.top = show.length + 1;
    }
    async function bkFlyOut(c, id) {                                          // ✋ 톡 = 가운데로 (다이어리는 저절로 펴지 않아요 · 붙이려면 다이어리를 톡)
        const at = { x: innerWidth / 2, y: innerHeight / 2 };
        if (window.dkFly) await dkFly(c, at.x, at.y);
        if (dsTake(id, at, true)) { abSplit(); bkB.sig = bkSig(); bkDraw(); }
    }
    /* 끌기 = 옆으로 치우기 (맨 위로) · 톡 = 그 종이 열기 */
    function bkWire() {
        const pile = bkBq('bkPile'); if (!pile) return;
        pile.onpointerdown = ev => {
            const c = ev.target.closest('.bk-sh'); if (!c || ev.button > 0) return;
            ev.preventDefault();
            const r = c.getBoundingClientRect(), pr = pile.getBoundingClientRect();
            bkB.drag = { c, id: c.dataset.id, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX - r.left, oy: ev.clientY - r.top, pr, moved: false, pid: ev.pointerId };
            try { pile.setPointerCapture(ev.pointerId); } catch (e) {}
            const d0 = bkB.drag; if (UI.phone()) d0.hold = setTimeout(() => { if (bkB.drag !== d0 || d0.moved) return; bkB.drag = null; dsTake(d0.id); }, 450);   // 📱 오래 누르기 = 꺼내기
        };
        pile.onpointermove = ev => {
            const d = bkB.drag; if (!d || ev.pointerId !== d.pid) return;
            if (!d.moved && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 7) return;
            if (!d.moved) { d.moved = true; clearTimeout(d.hold); d.c.classList.remove('anim'); d.c.classList.add('lift'); d.c.style.zIndex = ++bkB.top; }
            const bin = pile.closest('.bk-bin'), br = bin && bin.getBoundingClientRect();
            if (!d.desk && !d.no && !UI.phone() && br && (ev.clientX < br.left || ev.clientX > br.right || ev.clientY < br.top || ev.clientY > br.bottom)) {   // 바구니 밖으로 끌어내면 = 그 종이가 페이지 위 스티커창으로 (바구니 창은 그대로)
                d.desk = dsTake(d.id, { x: ev.clientX, y: ev.clientY }, true);
                if (d.desk) d.c.style.visibility = 'hidden'; else d.no = true;   // 못 꺼냈으면(다 쓴 종이) 종이는 바구니에 그대로 보여요 · 안내도 한 번만 (도련 10-30)
            }
            if (d.desk) { dsMove(d.desk, ev.clientX, ev.clientY); return; }
            const W = pile.clientWidth, H = pile.clientHeight, cw = d.c.offsetWidth, ch = d.c.offsetHeight;
            d.c.style.left = Math.max(-cw * .25, Math.min(W - cw * .75, ev.clientX - d.pr.left - d.ox)) + 'px';
            d.c.style.top = Math.max(-ch * .3, Math.min(H - ch * .6, ev.clientY - d.pr.top - d.oy)) + 'px';
        };
        const up = ev => {
            const d = bkB.drag; if (!d || (ev && ev.pointerId !== d.pid)) return;
            bkB.drag = null; d.c.classList.remove('lift'); clearTimeout(d.hold);
            if (d.desk) { abSplit(); bkB.sig = bkSig(); bkDraw(); return; }       // 꺼낸 종이는 바구니에서 빠져요
            if (!d.moved) { if (ev && ev.type === 'pointerup') { if (UI.phone()) dsTake(d.id); else bkFlyOut(d.c, d.id); } return; }   // 💻 📲 톡 = 그 종이가 화면 가운데로 날아와 꺼내져요 (도련 11-11 · 끌기 = 손으로 꺼내기 그대로)   // 📱 톡 = 꺼내기 (바구니는 잠깐 비켰다 다시 떠요) · 💻 톡 = 쓰는 법이 반짝 (도련 11-05)
            const L = bkLay(), W = pile.clientWidth, H = pile.clientHeight, cw = d.c.offsetWidth, ch = d.c.offsetHeight;
            const rot = parseFloat(d.c.style.getPropertyValue('--r')) || 0;
            L.p[d.id] = [Math.max(0, Math.min(1, parseFloat(d.c.style.left) / Math.max(1, W - cw))), Math.max(0, Math.min(1, parseFloat(d.c.style.top) / Math.max(1, H - ch))), rot];
            bkSetOrder(bkOrder().map(e => e.id).filter(id => id !== d.id).concat(d.id));   // 치운 종이는 맨 위에
            bkLaySave();
        };
        pile.onpointerup = up; pile.onpointercancel = up;
    }
    /* ---------- 종이 열기 : 종류마다 원래 연출로 (뗀 자리 · 쓴 양은 이미 빠져 있어요) ---------- */
    /* 🪑 책상 모드에서 다이어리가 책상에 누워 있으면 먼저 들어 올려요 (도련 10-29 : 누운 다이어리는 그림 복사본이라 붙인 스티커를 옮기거나 돌릴 수 없어요) */
    async function bkLift() {
        const H = document.documentElement;
        if (UI.menu() || H.classList.contains('desk-show') || !window.deskOpenDiary) return;
        deskOpenDiary(); await waitMs(680);
    }
    /* 서랍 창은 그대로 둔 채 떼는 화면이 그 위에 떠요 (💻 📲 · 도련 11-05) · 📱 폰만 화면이 좁아 서랍 창이 잠깐 비켜요 (js/stickermaker.js stkLeave) */
    async function bkOpenSheet(id, stay, po) {                                // stay = 다이어리는 그대로 (🏷️ 씰만 · 꺼낸 종이 톡 · 도련 11-05) · po = 떼는 화면에 더 줄 것 (🤍 책상 이형지북 = spot · grab · 📒 바인더에서 끌어낸 자리 = at · 도련 11-22)
        if (/^design:/.test(String(id || ''))) {                              // 📐 도안으로 저장된 것을 바로 쓰기 (📱 폰 작업실 '바로 붙이기' · 도련 11-14) = 바로 뽑아서 꺼내요
            const sid = window.ownPrintDesign ? await ownPrintDesign(id) : '';
            if (window.craftRefresh) craftRefresh();
            if (!sid || sid === 'busy') { showMsg('⚠ 뽑지 못했어요.<br><span style="font-size:12px;color:#777;">✂️ 작업실 🖨 프린터에서 다시 해 주세요.</span>'); return; }
            id = sid;
        }
        if (!stay) {
            if (!isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!'); return; }
            if (po && po.spot) bkLift(); else await bkLift();                  // 🤍 핀셋으로 바로 뗄 땐 기다리지 않아요 (다이어리는 떠오르는 동안 떼어요)
        }
        if (bkB.opening || !window.ownSheet) return;
        bkB.opening = id;
        const card = document.querySelector(`.bk-sh[data-id="${CSS.escape(id)}"]`); if (card) card.classList.add('busy');
        try {
            const c = bkOut.m.has(id) ? await dsPrep(id).catch(() => null) : null;   // ⚡ 꺼내 둔 종이는 미리 읽어 둔 것으로 바로 (도련 10-26 · A → B 바꾸기 빠르게)
            const r = c ? { s: c.s } : await ownSheet(id);
            if (!r) { showMsg('이 스티커는 이미 다 썼어요.<br><span style="font-size:12px;color:#777;">다른 기기에서 썼을 수도 있어요.</span>'); if (bkVis('basketKindModal')) bkRender(true); return; }
            const s = r.s, x = s.x || {}, own = { id, wh: s.wh, gh: s.gh || [], raw: !s.baked };   // 👻 gh = 뗀 자리 모양 · raw = 하얀 테두리를 이제 둘러요 (뗀 자리도 그만큼 크게)
            const die = async a => c && c.baked ? a.map(u => u == null ? null : (c.baked[s.imgs.indexOf(u)] || u)) : !s.baked && window.pelBake ? Promise.all(a.map(u => u ? pelBake(u).catch(() => u) : null)) : a;   // 하얀 테두리 (⚙ 설정을 따라요 · 미리 구운 것이 있으면 그대로)
            let ok = false;
            if (s.k === 'seal') { const srcs = await die(s.imgs); if (window.stkLeave && UI.phone() && !(po && po.spot)) stkLeave(); ok = window.openStickerPeel && await openStickerPeel(srcs, { own, ts: !!s.ts, at: (po && po.at) || bkOut.at, spot: po && po.spot, grab: po && po.grab, L: s.L || null, sb: x.sb || '', stay: !!stay }); }   // 🗂️ sb = 내가 꾸민 시트 바탕 (js/sheetmaker.js)
            else if (s.k === 'piece') {
                const slots = s.imgs.map((u, i) => u ? i : -1).filter(i => i >= 0), srcs = await die(slots.map(i => s.imgs[i]));
                if (window.stkLeave && UI.phone()) stkLeave();
                ok = window.openPieceBag && await openPieceBag(srcs, { t: s.nm || '말랑달콤 조각', s: '', own: { id, slots } });
            }
            else if (s.k === 'paper') { if (window.stkLeave && UI.phone()) stkLeave(); ok = window.openPaperSheet && await openPaperSheet(s.imgs[0], { own: { id, a0: x.a0 }, bg: !!x.bg, grained: !!x.grained }); }
            else if (s.k === 'tape') { if (!window.placeTape) return; ok = placeTape(s.imgs[0], { id }, bkOut.tape); }   // 페이지에 바로 (DS.tape : 롤에서 뽑은 자리 · 길이 · 방향) · 비켰다 다시 떠요 (stkBlink)
            else if (s.k === 'tk') { if (!window.tkOwnOpen) return; if (window.stkLeave && UI.phone()) stkLeave(); tkOwnOpen('my', { src: s.imgs[0], glue: x.glue || '', mm: x.mm }, { id }); ok = true; }
            else if (s.k === 'memo') ok = bkMemo(id, s, x);
            else if (s.k === 'leaf') ok = await bkLeaf(id, s, x);
            if (!ok && window.stkReturn) stkReturn(300);
        } catch (e) {
            console.warn(e);
            showMsg('⚠ 스티커를 열지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : ''));
        } finally { bkB.opening = ''; if (card) card.classList.remove('busy'); }
    }
    /* 📝 메모지 한 장 : 페이지에 바로 놓여요 → 톡 해서 글쓰기 */
    function bkMemo(id, s, x) {
        if (typeof addText !== 'function') return false;
        const el = addText(); if (!el) return false;                      // ✋ 막혔으면 (지난 해 · 다른 페이지를 꾸미던 중) = 다른 글상자를 잡지 않아요
        if (x.pp === 'img' && window.tkNoteDress) { tkNoteDress(el, 'my', s.imgs[0]); const mw = Math.round((+x.mm > 0 ? +x.mm : PAPER_MM.memo) * MM_PX); el.style.width = mw + 'px'; el.style.height = Math.round(mw * (x.h || 1) / (x.w || 1)) + 'px';   // 📏 가로 mm × MM_PX (상품공방 가로 · 없으면 PAPER_MM.memo)
           
            const ta = el.querySelector('textarea'); if (ta && /^#[0-9a-f]{6}$/i.test(x.tc || '') && typeof styleTextarea === 'function') styleTextarea(ta, ta.dataset.font, x.tc, ta.dataset.size); }   // 🧁 상품 글자색 (어두운 메모지 = 밝은 글자)
        el.dataset.own = id;
        if (typeof saveData === 'function') saveData(false);
        ownQty(id, 1, el).catch(er => console.warn('메모지를 아직 못 줄였어요 (다시 해요) :', er));
        if (window.stkBlink) stkBlink();
        return true;
    }
    /* 📃 속지 : 끼울 쪽을 골라요 (도련 11-16 · 한 쪽 디자인 = 왼쪽 · 오른쪽 · 양쪽 / 양쪽 디자인 = 양쪽 · 왼쪽만 · 오른쪽만) · 끼운 쪽마다 한 장씩 줄어요 · 같은 규격 다이어리에만 */
    async function bkLeaf(id, s, x) {
        if (!window.pickLeaf) return false;
        if (window.pgOtherSay && pgOtherSay()) return false;               // ✋ 다른 페이지를 꾸미던 중 = 끼우기 전에 물어요 (js/pagedone.js · 도련 12-18)
        if (!lfFits(x.sz)) { showMsg(lfNo(x.sz)); return false; }           // 📏 늘이지 않아요
        const img = s.imgs[0], two = !!x.two, left = s.q != null ? +s.q : 2;
        const opts = two ? [['양쪽 (왼쪽 · 오른쪽 디자인)', 'lr'], ['왼쪽만', 'l'], ['오른쪽만', 'r']] : [['왼쪽', 'l'], ['오른쪽', 'r'], ['양쪽 (두 장)', 'lr']];
        const ok = opts.filter(o => o[1].length <= left), n = await showPick(`📃 어느 페이지에 끼울까요?<br><span style="font-size:12px;color:#777;">${two ? '양쪽 디자인 속지예요.' : '한 페이지 디자인 속지예요.'} 끼운 페이지마다 한 장씩 써요.</span>`, ok.map(o => o[0]));
        if (n < 0) return false;
        const sd = ok[n][1];
        if (window.stkBlink) stkBlink();
        if (!pickLeaf({ i: img, two }, sd)) return false;
        ownQty(id, sd.length, null).catch(er => console.warn('속지를 아직 못 줄였어요 (다시 해요) :', er));
        return true;
    }
    if (window.ownOnChange) ownOnChange(() => { if (bkVis('basketKindModal')) bkRender(false); });

    /* 🍽 오늘 쓸 스티커 (js/stktray.js · 도련 11-01) 가 바구니 카드 · 목록 · 종이 열기를 그대로 써요 (새로 만들지 않아요) */
    const bkFree = got => {                                                   // 바구니에 있는 종이 (스티커첩에 꽂은 것 · 페이지에 꺼내 둔 것 빼고)
        const a = (got && got.album) || { bd: [], rl: [] }, placed = new Set();
        (a.bd || []).forEach(b => Object.values(b.p || {}).forEach(id => placed.add(id)));
        (a.rl || []).forEach(r => (r.it || []).forEach(t => placed.add(t.s)));
        const H = bkHold();
        return ((got && got.list) || []).filter(e => !placed.has(e.id) && !bkOut.m.has(e.id) && !(H && H.s.has(e.id)));   // 🛍️ 봉투 속은 빼요
    };
    window.bkTrayApi = {
        kinds: BK_KINDS, kindOf: bkKindOf, card: bkCard, open: bkOpenSheet,
        ok: () => !!(window.ownList && window.ownMode && ownMode()),
        peek: () => { const p = window.ownPeek ? ownPeek() : null; return p ? bkFree(p) : null; },
        load: async force => bkFree(window.ownOpen ? await ownOpen(force) : { list: await ownList(force), album: { bd: [], rl: [] } })
    };

        window.bkLift = bkLift; window.bkOpenSheet = bkOpenSheet;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bkopen'] = true;
