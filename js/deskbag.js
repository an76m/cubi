/* 말랑달콤 다이어리 - js/deskbag.js
   🛍️ 가게에서 사 온 봉투 (책상 위 봉투 · 봉투 속 카드 · 꺼내 넣기 · 봉투 속 = 아직 꺼내지 않은 것)
   쓰는 부품 : deskdrawer · deskfn · deskitem · deskvol · desk · app · deskapp
   📂 js/desk.js 에서 나눴어요 (도련 12-05 · 효율 정리 2단계 · 내용은 그대로) · desk.js 바로 뒤에 읽어요 (index.html) · 책상 공통(DK · dkCat · dkDef …)은 desk.js */

        /* 🛍️ 가게에서 사 온 봉투 (도련 10-30) : 기본상품점 가게에서 산 것이 봉투에 담겨 책상 앞쪽에 똑바로 놓여요 (끝없이 · 저장 = 'diary_desk_bags')
           - 봉투 톡 = 봉투 속 상품 카드 → 카드를 아무 책상 소품에 끌어다 넣으면 그 소품이 그 상품 종류의 집 ('diary_desk_home' {u: [{ k: 종류, r: 누르는 곳 | null, tag }]})
           - 👆 한 소품에 여러 상품 (도련 10-30 · 서랍마다 다른 종류) : 첫 상품 = 소품 전체(r null) · 두 번째부터 [취소] [바꾸기] [➕ 추가]
             추가 = 다꾸러가 소품 그림 위에 누르는 곳을 직접 그려요 (앱이 알아서 정하지 않아요 · r = [l, t, r, b] % ) · 칸마다 이름표 · 고치기 · 빼기는 🛠 책상 꾸미기에서 칸을 톡
           - 집이 된 소품을 톡 = 그 종류 창 (기능도 있으면 고르기) · 🪑 책상 소품을 산 거면 끌어다 놓은 자리에 그 소품이 바로 놓여요
           - 다 꺼내면 봉투는 사라져요 · 진짜 상품은 살 때 이미 보관함에 들어가 있어요 (봉투는 정리하는 재미) */
        const DKB_KEY = 'diary_desk_bags', DKB_LOCAL = 'malang_desk_bags', DKH_KEY = 'diary_desk_home', DKH_LOCAL = 'malang_desk_home';
        const DKH_NAMES = { seal: '씰스티커', piece: '조각스티커', paper: '모조지스티커', tape: '마스킹테이프', tk: '떡메모지', leaf: '속지', memo: '메모지', gd: '문구', tool: '다이어리', bg: '배경지', desk: '책상 소품' };
        const dkBags = () => { const v = typeof prefGet === 'function' ? prefGet(DKB_KEY, DKB_LOCAL) : null; return Array.isArray(v) ? v.filter(b => b && Array.isArray(b.it) && b.it.length) : []; };
        const dkBagsSet = v => { if (typeof prefSet === 'function') prefSet(DKB_KEY, DKB_LOCAL, v); if (window.dkSeeSoon) dkSeeSoon(); };   // 🔍 봉투에 든 것은 투명 칸에도 없어요 (도련 12-07)
        const dkHomes = () => {
            const v = typeof prefGet === 'function' ? prefGet(DKH_KEY, DKH_LOCAL) : null, H = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
            Object.keys(H).forEach(u => {                                         // 🗄️ 서랍 칸 = 미리 정한 자리 (s = 몇 번째 칸) · 그 서랍에 넣을 수 있는 것만
                const o = DK.items.find(x => x.u === u), S = o && dkSlots(o.id), ok = o ? dkHoldOk(o.id) : [], seen = new Set();
                H[u] = Array.isArray(H[u]) && S ? H[u].filter(e => e && typeof e === 'object' && S[e.s] && ok.includes(dkBk(e.k) || e.k) && dkWin(e.k) && !seen.has(e.s) && seen.add(e.s)).map(e => Object.assign({}, e, { r: S[e.s] })) : [];
                if (!H[u].length) delete H[u];
            });
            return H;
        };
        const dkHomesSet = v => { const was = typeof prefGet === 'function' ? prefGet(DKH_KEY, DKH_LOCAL) : null; if (typeof prefSet === 'function') prefSet(DKH_KEY, DKH_LOCAL, v); if (window.dbkSlotGone) dbkSlotGone(was, v); if (window.dkSeeSoon) dkSeeSoon(); };   // 📔 📒 칸이 빠지거나 바뀌면 안의 책은 책상 위로 (js/deskbook.js)
        const dkbSub = it => it.ck ? '다이어리 커버' : it.ds ? (it.ds === 'wall' ? '벽지' : '책상') : dkbKey(it) === 'app' ? '앱 카드' : it.al ? `${DKH_NAMES[it.k] || ''} 스티커첩` : DKH_NAMES[it.k] || '';   // 이름이 없는 상품 = 무엇인지
        const dkGdIc = it => { const p = it.k === 'gd' && it.gid && window.gdPic ? gdPic(it.gid) : null; return p ? `<i class="dkb-gd${p.h / p.w > 2.2 ? ' tall' : ''}"><img src="${htmlEsc(p.u)}" alt="" draggable="false"></i>` : ''; };   // ✏️ 문구 = 그 상품 그림 (도련 11-03 · 현실처럼 · 길쭉한 필기구는 비스듬히)
        const dkLkIc = it => { const h = it.lk && window.shLookMini ? shLookMini(it.lk) : ''; return h ? `<i class="dkb-lk"><span class="dkb-lkin k-${htmlEsc(it.k || '')}">${h}</span></i>` : ''; };   // 🛍️ 산 모습 그대로 (샵 진열 그림 · js/shopget.js shLookKeep · 도련 11-03)
        const dkKindIc = it => (it.ck && window.ckMini ? ckMini(it.ck) : '') || (dkbKey(it) === 'app' ? `<img class="dkb-app" src="${htmlEsc(dkCat(it.id).src)}" alt="" draggable="false">` : '') || dkGdIc(it) || dkLkIc(it) || (it.ds ? `<i>${it.ds === 'wall' ? '🧱' : '🪵'}</i>` : it.al ? `<i>${it.n === '이형지북' ? '🤍' : '📒'}</i>` : (it.pic || it.src) ? `<img src="${htmlEsc(it.src)}" alt="">` : `<i>${{ gd: '✂️', desk: '🪑', bg: '🌈', tool: '📔' }[it.k] || (window.stkArt ? stkArt(it.k) : '🎁')}</i>`);
        const dkBagXY = (bg, n) => isFinite(+bg.x) && isFinite(+bg.y) ? [+bg.x, +bg.y] : [960 + [0, -300, 300, -600, 600][n % 5] + 41 * Math.floor(n / 5), 953 - 16 * Math.floor(n / 5)];
        function deskBagAdd(L, key) {                                        // key = 같은 봉투에 모으기 (🕹 인형뽑기 한 번 들어간 동안 · js/clawroom.js)
            if (!Array.isArray(L) || !L.length) return;
            const B = dkBags(), at = B.map((b, i) => dkBagXY(b, i));
            const same = key && B.find(b => b.key === key);
            if (same) { same.it = same.it.concat(L); dkBagsSet(B); deskBagsPaint(); return; }             // 🛍️ 봉투는 끝없이 늘어요 (도련 10-30 : 정리는 다꾸러 마음 · 알림 없음)
            const SL = [960, 660, 1260, 360, 1560], free = (x, y) => !at.some(p => Math.abs(p[0] - x) < 126 && Math.abs(p[1] - y) < 69);
            let x = 960, y = 953;
            for (let r = 0; r < 40; r++) { const c = SL.map(v => [v + 41 * r, 953 - 16 * r]).find(([a, b]) => free(a, b)); if (c) { [x, y] = c; break; } }   // 비어 있는 자리부터 · 다 차면 조금씩 비켜서 겹쳐요
            B.push(Object.assign({ t: Date.now(), it: L, x, y }, key ? { key: String(key).slice(0, 40) } : {}));
            dkBagsSet(B); deskBagsPaint();
        }
        function deskBagsPaint() {
            const st = document.getElementById('deskStage'); if (!st || !window.BAG_SVG) return;
            st.querySelectorAll('.dk-bag').forEach(x => x.remove());
            dkBags().forEach((bg, n) => {
                const b = document.createElement('button'); b.type = 'button'; b.className = 'dk-bag'; b.setAttribute('aria-label', `사 온 봉투 (${bg.it.length}개)`);
                const [x, y] = dkBagXY(bg, n);                                   // 책상 앞쪽 · 똑바로 (도련 10-30 : 2배) · 자리 = bg.x · bg.y
                b.style.left = (x - 120) + 'px'; b.style.top = (y - 268) + 'px';
                b.innerHTML = window.BAG_SVG + `<b class="dk-bag-n">${bg.it.length}</b>`;
                b.addEventListener('click', e => e.stopPropagation());
                b.addEventListener('pointerdown', e => dkBagDown(e, b, n, x, y));
                st.appendChild(b);
            });
            dkBagHint();
        }
        /* 🛍️ 사 온 봉투 알려 주기 (도련 10-31 : 처음 쓰는 사람은 봉투를 어떻게 할지 몰라요) : 책상에 봉투가 있으면 늘 · 마지막에 놓인 봉투 바로 아래 (아래가 모자라면 위) */
        function dkBagHint() {
            const st = document.getElementById('deskStage'); if (!st) return;
            let h = document.getElementById('deskBagHint'); const B = dkBags();
            if (!B.length) { if (h) h.hidden = true; return; }
            if (!h) { h = document.createElement('div'); h.id = 'deskBagHint'; h.className = 'desk-hint'; h.innerHTML = '🛍️ <b>봉투를 눌러</b> 받은 것을 꺼내 보세요'; }
            if (h.parentElement !== st) st.appendChild(h);
            const [x, y] = dkBagXY(B[B.length - 1], B.length - 1), low = y + 70 > DESK_H;
            h.classList.toggle('up', low); h.style.left = x + 'px'; h.style.top = (low ? y - 268 - 12 : y + 12) + 'px'; h.hidden = false;
        }
        /* 🛍️ 봉투 : 톡 = 열기 · 끌기 = 옮기기 (평소 책상에서만 · 🛠 꾸미는 동안은 안 눌려요 · 도련 10-30) · 자리 = 'diary_desk_bags' 의 그 봉투 x · y */
        function dkBagDown(ev, b, n, x0, y0) {
            ev.stopPropagation(); if (ev.button > 0 || DK.edit) return; ev.preventDefault();
            const s = DK.s || 1, cx = ev.clientX, cy = ev.clientY; let moved = false, x = x0, y = y0;
            try { b.setPointerCapture(ev.pointerId); } catch (e) {}
            const mv = e => { if (e.pointerId !== ev.pointerId) return; const dx = (e.clientX - cx) / s, dy = (e.clientY - cy) / s; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; b.classList.add('lift');
                x = Math.round(Math.max(150, Math.min(DESK_W - 150, x0 + dx))); y = Math.round(Math.max(345, Math.min(DESK_H - 4, y0 + dy))); b.style.left = (x - 120) + 'px'; b.style.top = (y - 268) + 'px'; };
            const up = e => { if (e.pointerId !== ev.pointerId) return; b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); b.classList.remove('lift');
                if (e.type === 'pointercancel') return;
                if (!moved) { deskBagOpen(n); return; }
                const B = dkBags(); if (B[n]) { B[n].x = x; B[n].y = y; dkBagsSet(B); dkBagHint(); } };   // 🛍️ 안내도 봉투 따라
            b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        }
        /* 🛍️ 봉투 속 안내 = 들어 있는 상품에 맞게 (도련 12-04 · '소품' 이란 말 대신) : 넣는 것 (스티커 · 문구 … = 서랍에) · 놓는 것 (책상 소품 · 다이어리 · 스티커첩 = 책상 · 서랍 위에) · 🧱 벽지 = 벽 · 🪵 책상 = 책상
           섞여 있으면 줄마다 하나씩 · 실제로 가는 곳은 아래 dkbGrab 이 정해요 (여기는 글만) */
        const DKB_HOW = { in: '📥 <b>서랍</b>을 열어서 넣거나, 닫힌 <b>서랍</b>에 바로 끌어다 넣어요', put: '🪑 <b>책상</b>이나 <b>서랍</b> 위에 끌어다 놓아요', app: '💿 앱은 <b>컴퓨터</b>에 끌어다 놓으면 설치돼요 · 컴퓨터가 없으면 <b>서랍</b>에 보관해요', wall: '🧱 벽지는 <b>벽</b>에 끌어다 놓아요', top: '🪵 책상은 <b>책상</b>에 끌어다 놓아요' };
        const dkbHow = it => it.ck ? 'in' : dkbKey(it) === 'app' ? 'app' : it.ds === 'wall' ? 'wall' : it.ds ? 'top' : (it.k === 'desk' || it.k === 'tool' || it.al) ? 'put' : 'in';
        const dkbHowTxt = L => Object.keys(DKB_HOW).filter(k => L.some(it => dkbHow(it) === k)).map(k => DKB_HOW[k]).join('<br>');
        /* 봉투 속 : 화면 맨 위 카드 줄 (봉투 위) · 카드를 끌어 책상 소품에 */
        function deskBagOpen(n) {
            let pn = document.getElementById('dkBagPanel');
            const B = dkBags(), bg = B[n];
            if (!bg) { if (pn) pn.hidden = true; return; }
            if (!pn) { pn = document.createElement('div'); pn.id = 'dkBagPanel'; pn.className = 'dkb-pn'; document.body.appendChild(pn); pn.addEventListener('pointerdown', e => e.stopPropagation()); }
            pn.dataset.n = n;
            pn.innerHTML = `<div class="dkb-top"><small>${dkbHowTxt(bg.it)}</small><button type="button" class="dkb-x" onclick="deskBagOpen(-1)" aria-label="닫기">✕</button></div>`
                + `<div class="dkb-cards">${bg.it.map((it, j) => `<div class="dkb-card" data-j="${j}">${dkKindIc(it)}${DKB_STK.includes(it.k) && !it.al ? `<b>${DKH_NAMES[it.k]}</b>` : `<b>${htmlEsc(it.n || dkbSub(it))}</b>`}</div>`).join('')}</div>`;
            pn.querySelectorAll('.dkb-card').forEach(c => c.addEventListener('pointerdown', e => dkbGrab(e, n, +c.dataset.j, c)));
            pn.hidden = false;
        }
        function dkbTake(n, j) {                                                  // 카드 하나 꺼냈어요 → 봉투에서 빼요 (다 비면 봉투도)
            const B = dkBags(); if (!B[n]) return; const out = B[n].it[j]; B[n].it.splice(j, 1);
            if (out && out.k === 'gd' && out.gid && window.pkAdd && window.pkIsId && pkIsId(out.gid)) setTimeout(() => pkAdd(out.gid), 0);   // ✏️ 꺼낸 필기구 = 펜꽂이에도 (봉투에 있는 동안 빠졌을 수 있어요)
            if (!B[n].it.length) B.splice(n, 1);
            dkBagsSet(B); deskBagsPaint(); deskBagOpen(B[n] ? n : -1);
        }
        function dkbGrab(ev, n, j, card) {
            if (ev.button > 0) return; ev.preventDefault();
            const it = (dkBags()[n] || { it: [] }).it[j]; if (!it) return;
            const stay = dkbStay(it);                                             // ⏱ 서랍 칸에 0.5초 = 그 칸 (js/deskdrawer.js)
            const at = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest ? t.closest('#deskStage .desk-item') : null; };
            const onBag = e => { const q = document.elementFromPoint(e.clientX, e.clientY); return !!(q && q.closest && q.closest('#dkBagPanel')); };   // 👆 놓은 자리가 봉투 창 위인가 = 그 자리로 봐요 (손가락은 e.target 이 늘 처음 누른 카드라 책상에 안 놓였어요 · 도련 12-21)
            const up = e => {                                                    // 끌기 하나로 (js/deskmove.js dkDrag · 바로 끌어요 · 그림 = 카드)
                const got = stay.get(); stay.off(); const Q = !onBag(e) && (got || dkbOpenSlot(e.clientX, e.clientY)); if (Q) { dkbInto(Q, it, n, j, e.clientX, e.clientY); return; }   // 🗄️ 0.5초 머물러 고른 칸 · 열린 서랍 창 안 = 그 칸에 (도련 12-31 · js/deskdrawer.js)
                const t = at(e.clientX, e.clientY), stg = document.getElementById('deskStage');
                if (it.k === 'desk' && it.id && dkCat(it.id)) {                    // 🪑 산 소품 = 놓은 자리에 바로
                    const o = (it.u && DK.items.find(x => x.u === it.u)) || [...DK.items].reverse().find(x => x.id === it.id && x.at === 'box'), R = stg && stg.getBoundingClientRect();
                    const onStage = R && e.clientX >= R.left && e.clientX <= R.right && e.clientY >= R.top && e.clientY <= R.bottom && !onBag(e);
                    if (!onStage) return;
                    if (o && t && dkbKey(it) === 'app') {                         // 💿 앱 카드 : 💻 컴퓨터 위 = 설치 · 🗄️ 서랍장 위 = 그 칸에 보관 · 그 밖 = 책상에 놓기 (js/deskapp.js)
                        if (appPc(t)) { appInstall(o.u, t.dataset.u, e.clientX, e.clientY, () => dkbTake(n, j)); return; }
                        if (dkbChestKey(t, it)) { dkbHome(t, it, n, j, e.clientX, e.clientY); return; }
                    }
                    if (o && t && window.accKind && accKind(it.id) && dkbChestKey(t, it)) { dkbHome(t, it, n, j, e.clientX, e.clientY); return; }   // 🎀 악세사리 : 🗄️ 서랍장 위 = 그 종류 서랍에 (js/dyacc.js)
                    if (o && window.accOn) { const k = accOn(o.u, e.clientX, e.clientY); if (k) { if (k === 1) dkbTake(n, j); return; } }   // 🎀 다이어리 위에 놓으면 바로 달려요
                    if (o) { const c = dkCat(o.id), s = DK.s || 1, dx = (e.clientX - R.left) / s, dy = (e.clientY - R.top) / s; o.x = Math.round(Math.max(0, Math.min(DESK_W - c.w, dx - c.w / 2))); o.y = Math.round(Math.max(0, Math.min(DESK_H - c.h, dy - c.h))); o.at = 'desk'; o.lz = 99; deskItemsRender();   // 🛍️ 꺼낸 소품 = 겹친 소품들보다 앞에 (도련 10-31 · 뒤로 가면 소품 안에 들어간 줄 알아요)
                        const nel = stg.querySelector(`.desk-item[data-u="${o.u}"]`), fall = nel ? dkFall(nel) : () => {}; if (nel) { o.y = Math.round(parseFloat(nel.style.top)); DK.base[o.u] = { x: o.x, y: o.y }; dkLayers(); }   // 🍎 공중이면 아래로 (js/deskfall.js)
                        const got = (DK.lzDone && nel && DK.lzDone.get(nel)) || 0; if (got > 0) o.lz = got; else delete o.lz;
                        dkSave(); dkLayers(); deskModeRender(); fall(); }
                    dkbTake(n, j); return;
                }
                if (it.ds) {                                                      // 🧱 벽지 = 벽에 · 🪵 책상 = 책상에 끌어다 놓으면 바로 바뀌어요 (도련 11-11 · 서랍 · 소품에는 못 넣어요)
                    const R = stg && stg.getBoundingClientRect(); if (!R || e.clientX < R.left || e.clientX > R.right || e.clientY < R.top || e.clientY > R.bottom || onBag(e)) return;   // 책상 화면 밖 = 다시 봉투로
                    const say = it.ds === 'wall' ? '🧱 벽지는 <b>벽</b>에 끌어다 놓아요.' : '🪵 책상은 <b>책상</b>에 끌어다 놓아요.';
                    if (t) { showMsg(say); return; }                              // 서랍 · 소품 위
                    const s = DK.s || 1, y = (e.clientY - R.top) / s;
                    const edge = 826;   // 도련 11-14 : 옆벽 없이 곧은 선   // 벽과 책상이 만나는 선 (js/maker.js roomSvg 와 같은 자리)
                    if ((y < edge ? 'wall' : 'top') !== it.ds) { showMsg(say); return; }
                    if (window.dsPut) dsPut(it.u, it.lk && it.lk.sid).then(k => { if (k) dkbTake(n, j); else showMsg('⚠ 이 상품을 찾지 못했어요.<br><small>잠시 뒤 다시 해 주세요</small>'); });
                    return;
                }
                if (it.ck && !(t && dkbChestKey(t, it))) { if (!onBag(e) && window.bubbleAt) bubbleAt('ckSay', 'twz-say', '🧥 커버는 서랍장에 넣어요', e.clientX, e.clientY, { half: 120, dy: 14, top: 40 }); return; }   // 🧥 커버 = 서랍장에만 (도련 12-31 · 다른 곳 = 다시 봉투로)
                if (t && dkbChestKey(t, it)) { dkbHome(t, it, n, j, e.clientX, e.clientY); return; }   // 🗄️ 서랍장 위 = 무엇이든 한 길 (dkbHome → dkChestPick 칸 고르기 · 도련 11-20 · 1357)
                if (it.al && it.b) { if (dkvPlace(it.b, e.clientX, e.clientY)) dkbTake(n, j); return; }   // 📒 🤍 새 스티커첩 = 놓은 자리에 그 책
                if (it.k === 'tool' && it.b) {                                    // 📔 새 다이어리 : 빈 곳 = 놓은 자리에 그 권 · 소품 위 = 책상에 놓을지 · 소품 안에 넣을지 물어봐요 (도련 10-31)
                    const tk = t && DK.items.find(x => x.u === t.dataset.u);
                    if (!t || !tk || !dkHoldOk(tk.id).includes('skin')) { if (dkvPlace(it.b, e.clientX, e.clientY)) dkbTake(n, j); return; }   // 다이어리를 못 넣는 소품 위 = 책상에 놓기
                    const o = DK.items.find(x => x.u === t.dataset.u), nm = o ? dkName(o) : '이 소품', cx = e.clientX, cy = e.clientY;
                    showAsk(`📔 새 다이어리를 어디에 둘까요?<br><span style="font-size:12px;color:#777;">소품 안에 넣으면 ${josa(nm, '을', '를')} 눌렀을 때 📔 다이어리 보관소가 열려요</span>`, `🧺 ${nm} 안에 넣기`, '📚 책상에 놓기').then(inside => {
                        if (!inside) { dkvHome(it.b); dkbTake(n, j); return; }     // 📚 소품 뒤에 숨지 않게 = 다이어리 줄 빈자리에 앞을 보고
                        dkBagHold(it.b); dkDeskBooks();                           // 책상에 안 나와요 · 보관소에 있어요
                        dkbHome(t, it, n, j, cx, cy);                             // 이 소품 = 📔 다이어리 보관소 창
                    });
                    return;
                }
                if (!t) return;                                                   // 소품 밖 = 다시 봉투로
                dkbHome(t, it, n, j, e.clientX, e.clientY);
            };
            dkDrag(ev, card, { min: 0, ghost: () => { const g = card.cloneNode(true); g.className = 'dkb-card dkb-ghost'; return g; }, from: 'dkb-out', at, move: e => stay.move(onBag(e) ? null : at(e.clientX, e.clientY), e.clientX, e.clientY), cancel: () => stay.off(), drop: (x, y, e) => up(e) });
        }
        /* 봉투 카드 넣기 (도련 11-01 · 현실처럼) : 스티커 = 그 종류 창 (씰스티커 · 마스킹테이프 … · 서랍 한 칸 = 한 종류 · 도련 11-01) · 📔 다이어리 = 다이어리 · ✂️ 문구 = 문구함
           넣을 수 있는 소품이면 = 그 소품에 (서랍장 = 그림이 크게 떠서 칸을 눌러 골라요 · dkzChoose) · 한 창 = 한 자리 (다른 곳에 있으면 '옮길까요?')
           못 넣는 소품(인형 · 시계 …)이면 = '○○에 넣을 수 없어요' 만 (넣을 곳은 안 알려요 · 도련 11-05) · 🌈 배경지 = 보류 */
        const dkbWin = k => k === 'tool' ? 'skin' : k === 'gd' ? 'gd' : DKB_STK.includes(k) ? 'h:' + k : '';   // 스티커 = 그 종류 창 (씰스티커 · 마스킹테이프 … 칸마다 한 종류)
        /* 🛍️ 봉투 속 = 아직 꺼내지 않았어요 (도련 11-02 · 현실처럼) : 💻 📲 책상에서는 봉투에서 꺼낼 때까지 바구니 · 스티커 정리 · 오늘 쓸 스티커 · 스티커첩 어디에도 없어요 (js/basket.js)
           s = 스티커 종이 id (카드 it.s · 살 때 적어 둬요) · b = 📒 🤍 스티커첩 id (카드 it.b) · 📱 폰은 그대로 다 보여요 (나중에 폰 정리할 때 · 도련) */
        /* 모든 상품 (도련 11-02) : g = ✏️ 문구 · 필기구 (문구함 · 펜꽂이 · js/gdown.js cabOwn · js/pencase.js pkOwnIds) · u = 🪑 소품 · 🧱 🪵 (📦 소품함) · d = 📔 다이어리 (보관소 · js/dybox.js dyOpen) */
        function deskBagHold() {
            if (UI.menu()) return null;
            const s = new Set(), b = new Set(), g = new Set(), u = new Set(), d = new Set();
            dkBags().forEach(bg => bg.it.forEach(it => {
                (Array.isArray(it.s) ? it.s : []).forEach(id => s.add(id));
                if (it.al && it.b) b.add(it.b);                                   // 📒 🤍 스티커첩
                if (it.k === 'tool' && it.b) d.add(it.b);                          // 📔 다이어리 · 📕 페이지노트 (보관소 · 노트 창에도 없어요)
                if (it.k === 'tool' && it.m) d.add(it.m);                          // 🧩 바인더 표지 · 내지 (조립 바구니에도 없어요 · 도련 11-11)
                if (it.k === 'gd' && it.gid) g.add(it.gid);                        // ✏️ 문구 · 필기구 (디자인 id)
                if (it.u) u.add(it.u);                                             // 🪑 소품 · 🧱 🪵 벽지 · 책상 (그 하나)
            }));
            if (window.dktHeld) dktHeld().forEach(id => s.add(id));             // 🎀 마테 정리함에 꽂힌 테이프도 바구니 · 서랍엔 없어요 (js/desktape.js)
            return { s, b, g, u, d };
        }
        window.deskBagAdd = deskBagAdd; window.deskBagOpen = deskBagOpen; window.deskBagHold = deskBagHold;
