/* 말랑달콤 다이어리 - js/dyacc.js
   🎀 악세사리 쓰기 (도련 12-31) : 🎗️ 밴드 = 노트 · 단추끈 없는 바인더에 두르기 · 📌 뱃지 · 🧵 와펜 = 천 · 가죽 바인더에 달기 · 🗄️ 서랍 = 종류마다 따로 (밴드 · 키링 · 뱃지 · 와펜) · 🔑 키링 흔들림 = js/dykey.js
   쓰는 부품 : deskdrawer · deskitem · deskvol · dykey · deskgd · pinfx · desk
   - 🎗️ 밴드 = 다이어리모드에서만 채우고 풀어요 (고무줄 물리 = js/dyband.js) : 책상에 꺼내 둔 밴드 (그 노트에 가장 가까운 하나) 가 노트 옆에 같이 나와요 → 잡으면 책 네 면이 빛나요 → 닿은 면에 놓으면 걸림 → 남은 쪽을 맞은편까지 끌어다 놓으면 채움 (위 · 아래 = 세로 · 왼쪽 · 오른쪽 = 가로) → ✕ = 채운 채 책상에 · 노트와 같이 다녀요
     채운 노트 = 밴드를 풀어야 펼쳐져요 · 풀기 = 끝을 밴드 옆으로 책 밖까지 당기면 걸려 있는 쪽이 모서리를 따라 끌려오다 노트 끝에서 탁 (안에서는 절대 안 풀려요) · 가만히 있으면 그림 한 장 (.bd-w) · 만질 때만 캔버스
   - 📌 🧵 🔑 = 책상에 꺼내 둔 것 중 가장 가까운 하나가 크게 뜬 표지 옆에 같이 나와요 (밴드처럼 · 도련 2027-01-02) → 끌어다 표지에 놓으면 달려요
   - 📌 🧵 = 책상에서 끌어 바인더 위 원하는 자리에 놓기 · 크게 뜬 표지에서 끌면 자리 옮기기 · 밖으로 끌면 떨어져요 · 여러 개 돼요
   - 저장 = 배치.json 그 소품 자리 (js/deskown.js DK_SPOT) : kr 다이어리 id · kx · ky 표지 안 자리 (0 ~ 1 · 🎗️ 밴드 = 세로면 kx 만 · 가로면 ky 만) · 따로 파일 없음
   - 상품 = 🎗️ 띠.webp (늘어나는 무늬) · 장식.webp · 속성 밴드 { 폭, 색 ('' = 비치는 띠), 장식: [왼, 위, 폭, 높이] } (자 = A6 표지 폭 105mm 가 244) · 📌 🧵 속성 달기 { 폭, 높이 } mm · 표지 위 그림 = 목록.webp */
(function () {
    'use strict';
    const q = id => document.getElementById(id), itemOf = u => DK.items.find(x => x.u === u), U = 244 / 105, OVER = 8;
    const ACC = { band: ['밴드', '🎗️', '단추끈 없는 노트나 바인더를 눌러 다이어리모드에서 채워요'], keyring: ['키링', '🔑', '다이어리에 끌어다 놓으면 달려요'], pin: ['뱃지', '📌', '천이나 가죽 바인더에 끌어다 달아요'], patch: ['와펜', '🧵', '천이나 가죽 바인더에 끌어다 달아요'] };
    window.ACC_KINDS = ACC;
    const kindOf = id => { const c = dkCat(id); return c && ACC[c.kind] ? c.kind : ''; }; window.accKind = kindOf;
    const isPin = k => k === 'pin' || k === 'patch', cur = () => typeof dkyCur === 'function' ? dkyCur() : '';
    const on = (id, f) => DK.items.filter(o => o.at === 'desk' && o.kr === id && f(kindOf(o.id)));
    const bandOf = id => on(id, k => k === 'band')[0] || null, pinsOf = id => on(id, isPin);
    const pinFit = id => { const K = id && window.ckOf && ckOf(id); return !!K && !K.tr; }, bandFit = id => { const b = id && dkvOf(id); const C = b && window.ckStrapOf && ckStrapOf(id); return !!b && (C ? !!C.ns : ckNote(b)); };   // 🎗️ 단추끈 없는 노트 · 바인더 (두를지 말지는 쓰는 사람이)
    const say = (t, x, y) => bubbleAt('ckSay', 'twz-say', t, x, y, { half: 170, dy: 14, top: 40 });
    const off = o => { delete o.kr; delete o.kx; delete o.ky; };
    const saw = () => { deskItemsRender(); if (window.deskModeRender) deskModeRender(); trayPaint(); if (window.dkSeeSoon) dkSeeSoon(); };

    /* ---------- 그림 (책상 위 권 · 크게 뜬 표지 같이) : 모두 표지의 % ---------- */
    const mmOf = id => dkvMm(dkvOf(id) || { mm: [105, 148] });
    function bandArt(o, id) {
        const K = dkCat(o.id).bnd, [mw, mh] = mmOf(id), W = mw * U, H = mh * U, h = H + OVER * 2, el = document.createElement('i'); if (!K) return null;
        el.className = 'bd-w'; el.dataset.u = o.u; el.style.cssText = `left:${((isFinite(o.kx) ? o.kx : .74) * 100).toFixed(2)}%;width:${(K.w / W * 100).toFixed(2)}%;top:${(-OVER / H * 100).toFixed(2)}%;height:${(h / H * 100).toFixed(2)}%`;
        const hz = isFinite(o.ky), L = W + OVER * 2; if (hz) { el.classList.add('hz'); el.style.cssText = `top:${(o.ky * 100).toFixed(2)}%;height:${(K.w / H * 100).toFixed(2)}%;left:${(-OVER / W * 100).toFixed(2)}%;width:${(L / W * 100).toFixed(2)}%`; }   // 가로 = ky
        const [ox, oy, ow, oh] = K.o, [bw, bh] = hz ? [L, K.w] : [K.w, h], p1 = v => (v * 100).toFixed(2) + '%'; el.innerHTML = `<i style="${hz ? `width:${p1(K.w / L)};height:${p1(L / K.w)};` : ''}background-image:url(&quot;${htmlEsc(K.t)}&quot;)"></i>` + (K.a ? `<img src="${htmlEsc(K.a)}" alt="" draggable="false" style="left:${p1((ox + bw / 2) / bw)};width:${p1(ow / bw)};top:${p1((bh / 2 + oy) / bh)};height:${p1(oh / bh)}">` : '');
        return el;
    }
    function pinArt(o, id) {
        const c = dkCat(o.id), K = c.pin, [mw, mh] = mmOf(id); if (!K) return null; const el = document.createElement('i'), w = K.w / mw * 100, h = K.h / mh * 100;
        el.className = 'pn-w'; el.dataset.u = o.u; el.title = `${ACC[c.kind][1]} ${dkName(o)}`; el.innerHTML = `<img src="${htmlEsc(c.pic || c.src)}" alt="" draggable="false">`; el.style.width = w.toFixed(2) + '%'; el.style.height = h.toFixed(2) + '%'; pinAt(el, o.kx, o.ky); pinDress(el, c.pic || c.src, c.kind); return el;
    }
    const pinAt = (el, x, y) => { el.style.left = ((isFinite(x) ? x : .5) * 100).toFixed(2) + '%'; el.style.top = ((isFinite(y) ? y : .5) * 100).toFixed(2) + '%'; };
    /* 🪑 책상 위 권 (js/deskvol.js dkVolsPaint) · 책등이 보이는 권 = 앞면이 안 보여서 없어요 */
    window.accVol = (el, id) => {
        const cv = el.querySelector('.dv-cv'); if (!cv || el.classList.contains('p-side')) return;
        pinsOf(id).forEach(o => { const p = pinArt(o, id); if (!p) return; cv.appendChild(p); p.addEventListener('pointerdown', ev => { if (DK.edit || ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); pinTug(ev, p, { tap: () => dkVolOpen(id), pop: () => grab(ev, p, o.u) }); }); });
        const b = bandOf(id), a = b && bandArt(b, id); if (a) cv.appendChild(a);
    };

    /* ---------- ✋ 끌기 하나로 (책상 · 단 것 · 서랍 카드) ---------- */
    const chestAt = (x, y) => { const L = dkUnder(x, y); if (L.some(e => e.closest('.dkw-drawer'))) return null; const t = L.map(e => e.closest('#deskStage .desk-item')).find(Boolean), o = t && itemOf(t.dataset.u); return o && dkSlots(o.id) && dkHoldOk(o.id).includes('band') ? t : null; };
    window.accAt = (u, x, y) => { const k = kindOf((itemOf(u) || {}).id), c = chestAt(x, y); if (c) return c; if (k === 'keyring') return krOkAt(x, y); if (!isPin(k)) return null; const v = krUnder(x, y); return v && pinFit(v.dataset.b) && !v.classList.contains('p-side') ? v : null; };
    function grab(ev, el, u, tap) {
        const o = itemOf(u); if (!o) return; const k = kindOf(o.id); if (k === 'keyring') { krGrab(ev, el, u, null); return; }
        dkDrag(ev, el, { at: (x, y) => accAt(u, x, y), ghost: () => { const c = dkCat(o.id), pn = isPin(k), g = document.createElement(pn ? 'div' : 'img'), z = DK.s || 1; g.className = 'dkm-ghost kr-gh'; if (pn) { g.classList.add('pn-gh'); g.innerHTML = `<i class="pn-w"><img src="${htmlEsc(c.pic || c.src)}" alt="" draggable="false"></i>`; pinDress(g.firstChild, c.pic || c.src, k); setTimeout(() => pinCarry(g.firstChild)); } else g.src = c.pic || c.src; Object.assign(g.style, { width: c.w * z + 'px', height: c.h * z + 'px' }); return g; },
            start: () => { if (window.buzz) buzz(12); }, tap: tap || (e => say(`${ACC[k][1]} ${ACC[k][2]}`, e.clientX, e.clientY)), drop: (x, y) => accDrop(u, x, y) });
    }
    window.accGrab = (ev, el, u) => grab(ev, el, u);
    /* 다이어리 위에 놓았나 → 달면 1 · 못 다는 다이어리 = 'no' (제자리) · 아니면 0 (🛍️ 봉투도 같이) */
    function pinOn(u, x, y) {
        const o = itemOf(u), e = krUnder(x, y); if (!e) return 0; const id = e.dataset.b, ic = ACC[kindOf(o.id)][1];
        if (!pinFit(id)) { say(`${ic} 천이나 가죽 바인더에 달 수 있어요`, x, y); return 'no'; }
        if (e.classList.contains('p-side')) { say(`${ic} 앞이 보이게 놓은 바인더에 달아요`, x, y); return 'no'; }
        const cv = e.querySelector('.dv-cv'), p = pinArt(o, id); if (!p) return 0; let kx = .5, ky = .5; cv.appendChild(p);   // 눕힌 표지 = 기울어 보여서 놓은 자리를 몇 번 재서 맞춰요
        for (let i = 0; i < 8; i++) { pinAt(p, kx, ky); const r = p.getBoundingClientRect(), R = cv.getBoundingClientRect(); kx = clampN(kx + (x - r.left - r.width / 2) / R.width, .06, .94); ky = clampN(ky + (y - r.top - r.height / 2) / R.height, .05, .95); } p.remove();
        delete o.lz; o.at = 'desk'; o.kr = id; o.kx = +kx.toFixed(3); o.ky = +ky.toFixed(3); DK.items = DK.items.filter(i => i !== o).concat(o); dkSave(); saw(); document.querySelectorAll(`#deskStage .pn-w[data-u="${u}"]`).forEach(pinOnFx); return 1;   // 나중에 단 것이 위
    }
    window.accOn = (u, x, y) => { const k = kindOf((itemOf(u) || {}).id); return k === 'keyring' ? krOn(u, x, y) : isPin(k) ? pinOn(u, x, y) : 0; };
    function place(o, x, y) {                                                      // 책상 그 자리에
        const st = q('deskStage'), R = st && st.getBoundingClientRect(); if (!R || x < R.left || x > R.right || y < R.top || y > R.bottom) return false; const c = dkCat(o.id), s = DK.s || 1; off(o); o.at = 'desk'; o.lz = 99;
        o.x = Math.round(Math.max(0, Math.min(DESK_W - c.w, (x - R.left) / s - c.w / 2))); o.y = Math.round(Math.max(DESK_EDGE.back - c.h + 30, Math.min(DESK_H - c.h, (y - R.top) / s - c.h / 2)));
        deskItemsRender(); const el = dkElOf(o.u), n = (DK.lzDone && el && DK.lzDone.get(el)) || 0; if (n > 0) o.lz = n; else delete o.lz; dkSave(); dkLayers(); saw(); return true;
    }
    window.accDrop = (u, x, y) => {
        const o = itemOf(u); if (!o || DK.edit) return; const L = dkUnder(x, y), k = kindOf(o.id);
        if (L.some(e => e.closest('#accTray .dkw-drawer'))) { const t = o.at === 'desk' && T.k === k && dkElOf(T.u); if (t) store(u, t); return; }
        if (L.some(e => e.closest('.dkw-drawer, .modal-content'))) return;
        const t = chestAt(x, y); if (t) { if (!(o.at === 'box' && t.dataset.u === T.u)) store(u, t); return; }
        if (accOn(u, x, y)) return;
        const v = k === 'band' && krUnder(x, y); if (v) { const n = bandFit(v.dataset.b); say(n ? '🎗️ 다이어리를 눌러 다이어리모드에서 채워요' : '🎗️ 밴드는 단추끈 없는 노트나 바인더에 둘러요', x, y); if (!n) return; }
        place(o, x, y);
    };
    function beside(o, id) {                                                       // 그 권 옆 책상에
        const v = dkvPos(id), c = dkCat(o.id), w = dkvSz(dkvOf(id) || { mm: [105, 148] }, v.p || 'front')[0]; off(o); o.at = 'desk'; const r = (v.x || DESK_W / 2) + w / 2 + 16;
        o.x = Math.round(r + c.w < DESK_W ? r : Math.max(0, (v.x || DESK_W / 2) - w / 2 - c.w - 16)); o.y = Math.round(Math.max(DESK_EDGE.back - c.h + 30, Math.min(DESK_H - c.h, (v.y || 976) - c.h)));
    }
    window.accLose = id => { const L = DK.items.filter(o => o.kr === id); if (!L.length) return; L.forEach(o => { off(o); o.at = 'box'; }); dkSave(); saw(); };   // 🗑 다이어리를 버리면 = 달려 있던 것은 소품함 (서랍) 에 남아요

    window.accRefit = id => { const L = DK.items.filter(o => o.kr === id && ((kindOf(o.id) === 'band' && !bandFit(id)) || (isPin(kindOf(o.id)) && !pinFit(id)))); if (!L.length) return; L.forEach(o => beside(o, id)); dkSave(); saw(); };   // 🧩 커버를 바꿔서 이제 못 다는 것 = 그 권 옆 책상에 내려놔요 (js/dymaker.js dmkRoomSave)

    /* ---------- 📔 다이어리모드 : 크게 뜬 덮인 표지 위 ---------- */
    const S = { B: null, u: '', id: '', o: null, cv: null, used: false, last: '', ptr: null, wait: 0 };
    const cover = () => q('coverPage'), shutNow = () => !isCoverOpen || !!(window.dkCvUp && dkCvUp());
    function accCover() {                                                          // 표지를 그릴 때마다 (js/dycase.js ckVnPaint)
        const bk = q('diaryBook'), id = cur(); if (!bk) return; let box = q('cvAcc'); const P = pinFit(id) ? pinsOf(id) : [], b = bandFit(id) ? bandOf(id) : null, held = b && S.B && S.u === b.u, sd = sideOf(id);
        if (!P.length && !sd && (!b || held)) { if (box) box.remove(); return; }
        if (!box) { box = document.createElement('div'); box.id = 'cvAcc'; box.className = 'cv-acc'; } if (box.parentNode !== bk) bk.appendChild(box); box.textContent = ''; box.dataset.side = sd ? sd.u : '';
        P.forEach(o => { const p = pinArt(o, id); if (p) { box.appendChild(p); p.addEventListener('pointerdown', ev => pinMove(ev, p, o, id)); } });
        if (sd) { const p = sideArt(sd, id, box); if (p) { box.appendChild(p); p.addEventListener('pointerdown', ev => pinMove(ev, p, sd, id)); } }
        if (b && !held) { const a = bandArt(b, id); if (a) { box.appendChild(a); a.addEventListener('pointerdown', ev => wornDown(ev, b, id)); } }
        box.addEventListener('click', e => e.stopPropagation());
    }
    window.accCover = accCover;
    /* 📌 🧵 🔑 표지 옆에 같이 나올 하나 = 책상에 꺼내 둔 것 중 이 다이어리에 달 수 있고 가장 가까운 것 */
    const sideOf = id => { if (!id || !upNow() || !shutNow()) return null; return nearest(DK.items.filter(o => { const k = kindOf(o.id); return o.at === 'desk' && !o.kr && (isPin(k) ? pinFit(id) && dkCat(o.id).pin : k === 'keyring' && krFit(id) && !krOf(id)); }), id); };
    function sideArt(o, id, box) {
        const c = dkCat(o.id), [mw, mh] = mmOf(id), R = box.getBoundingClientRect(); let p = isPin(kindOf(o.id)) ? pinArt(o, id) : null;
        if (!p) { p = document.createElement('i'); p.className = 'pn-w'; p.dataset.u = o.u; p.title = `${ACC[c.kind][1]} ${dkName(o)}`; p.innerHTML = `<img src="${htmlEsc(c.src)}" alt="" draggable="false">`; p.style.width = (c.w / (mw * dkvF()) * 100).toFixed(2) + '%'; p.style.height = (c.h / (mh * dkvF()) * 100).toFixed(2) + '%'; }
        const w = parseFloat(p.style.width) / 100, h = parseFloat(p.style.height) / 100, off = w / 2 + .09, need = (w + .12) * R.width, r = innerWidth - R.right > need, l = R.left > need, band = bandFit(id) && near(id);   // 밴드가 오른쪽에 나오면 = 왼쪽
        const y = 1 - h / 2 - .02;   // 아래쪽 (가운데 높이는 핀셋 자리)
        pinAt(p, r && !(band && l) ? 1 + off : l ? -off : .5, y);   // 📱 옆이 좁으면 = 표지 아래쪽
        return p;
    }
    const sideSync = () => { const sd = sideOf(cur()), b = q('cvAcc'); if ((sd ? sd.u : '') !== ((b && b.dataset.side) || '')) accCover(); };
    const follow = (ev, mv, up) => {
        const m = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); mv(e); }, u = e => { if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); removeEventListener('pointermove', m, true); removeEventListener('pointerup', u, true); removeEventListener('pointercancel', u, true); up(e); };
        addEventListener('pointermove', m, true); addEventListener('pointerup', u, true); addEventListener('pointercancel', u, true);
    };
    function pinMove(ev, p, o, id) {                                               // 📌 단 것 = 자리 옮기기 · 밖 = 떼기 · 옆에 있는 것 = 표지에 놓으면 달기
        if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation(); const k = kindOf(o.id), pn = isPin(k), worn = o.kr === id, R = p.parentNode.getBoundingClientRect(), r = p.getBoundingClientRect(), dx = ev.clientX - r.left - r.width / 2, dy = ev.clientY - r.top - r.height / 2; let x = 0, y = 0;
        const mv = e => { x = (e.clientX - dx - R.left) / R.width; y = (e.clientY - dy - R.top) / R.height; pinAt(p, x, y); };
        const go = e0 => { p.classList.add('grab'); if (pn) pinCarry(p); mv(e0); follow(ev, mv, e => {
            p.classList.remove('grab'); const out = x < -.02 || x > 1.02 || y < -.02 || y > 1.02;
            if (e.type === 'pointercancel' || (out && !worn)) { accCover(); return; }   // 제자리로
            if (out) { beside(o, id); say(`${ACC[k][1]} 떼어서 옆에 내려놨어요`, e.clientX, e.clientY); }
            else {
                if (!worn) { delete o.lz; o.at = 'desk'; o.kr = id; DK.items = DK.items.filter(i => i !== o).concat(o); }   // 나중에 단 것이 위
                if (pn) { o.kx = +clampN(x, .06, .94).toFixed(3); o.ky = +clampN(y, .05, .95).toFixed(3); }
            }
            dkSave(); saw(); accCover(); if (out) return;
            if (pn) document.querySelectorAll(`#cvAcc .pn-w[data-u="${o.u}"]`).forEach(pinOnFx); else krBig();
        }); };
        if (worn) pinTug(ev, p, { pop: go }); else go(ev);                         // 핀에 붙들린 것만 버텨요
    }

    /* 🎗️ 밴드 */
    const IM = {}, im = u => !u ? Promise.resolve(null) : IM[u] || (IM[u] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete IM[u]; ok(null); }; i.src = u; }));
    const upNow = () => { const H = document.documentElement; return !DK.edit && !H.classList.contains('dk-landing') && (UI.desk() ? H.classList.contains('dk-bgon') && H.classList.contains('desk-show') : true); };
    function near(id) {                                                            // 이 노트와 같이 나올 밴드 = 책상에 꺼내 둔 것 중 가장 가까운 하나
        const L = DK.items.filter(o => o.at === 'desk' && !o.kr && kindOf(o.id) === 'band' && dkCat(o.id).bnd), l = L.find(o => o.u === S.last); return l || !UI.desk() ? l || null : nearest(L, id);
    }
    function nearest(L, id) { const v = dkvPos(id), d = o => { const c = dkCat(o.id); return Math.hypot(o.x + c.w / 2 - (v.x || 0), o.y + c.h / 2 - (v.y || 0)); }; return L.sort((a, b) => d(a) - d(b))[0] || null; }
    function geo(id) { const r = cover().getBoundingClientRect(), z = r.width / (mmOf(id)[0] * U), d = Math.min(2, devicePixelRatio || 1); const n = [r.left / z, r.top / z, r.width / z, r.height / z], R = innerWidth / z, g = R - n[0] - n[2], x = g > 90 ? n[0] + n[2] + Math.min(g - 75, Math.max(75, g / 2)) : n[0] > 90 ? n[0] / 2 : R - 75; return { z, d, k: z * d, note: n, room: [R, innerHeight / z], home: [x, n[1] + n[3] * .62] }; }
    async function start(o, id, how) {                                             // how(B, G) = 처음 모습
        const K = dkCat(o.id).bnd, w = ++S.wait, [t, a] = await Promise.all([im(K.t), im(K.a)]); if (w !== S.wait || !t || !upNow() || cur() !== id) return null; stop();
        const G = geo(id); if (!(G.z > 0)) return null; const cv = S.cv = document.createElement('canvas'); cv.className = 'bd-cv'; cv.width = Math.round(innerWidth * G.d); cv.height = Math.round(innerHeight * G.d); document.body.appendChild(cv);
        S.u = o.u; S.id = id; S.used = false; S.o = Object.assign({ cv, w: K.w, col: K.col, tile: t, orn: a ? { im: a, w: K.o[2], h: K.o[3], cx: -K.o[0], cy: -K.o[1] } : null, on: ev => happen(ev) }, G); S.B = bandMake(S.o); how(S.B, G); return S.B;
    }
    function stop() { S.wait++; if (S.B) S.B.stop(); if (S.cv) S.cv.remove(); S.B = S.cv = S.o = null; S.u = S.id = ''; S.ptr = null; }
    const sit = o => { delete o.kx; delete o.ky; Object.assign(o, S.B.at()); };      // 두른 자리 (세로 kx · 가로 ky)
    function happen(k) {
        const o = itemOf(S.u), id = S.id; if (!o || !S.B) return;
        if (k === 'worn') { o.at = 'desk'; o.kr = id; sit(o); delete o.lz; S.used = true; dkSave(); saw(); }
        else if (k === 'off') { beside(o, id); S.last = o.u; S.used = true; dkSave(); saw(); }
        else if (k === 'rest' && S.B.st === 'worn') { sit(o); dkSave(); stop(); saw(); accCover(); return; }   // 가만히 = 그림 한 장으로
        sound(k); if ((k === 'worn' || k === 'off' || k === 'hook') && window.buzz) buzz(k === 'hook' ? 8 : 16);
    }
    function sound(k) {                                                            // 고무줄 소리
        const f = { worn: [210, 90, .2, .16], off: [260, 110, .18, .2], hook: [320, 220, .06, .06], back: [240, 120, .12, .14], twang: [200, 150, .14, .25] }[k], C = f && typeof sndFx === 'function' && sndFx(); if (!C) return;
        try { const t = C.currentTime, a = C.createOscillator(), g = C.createGain(); a.type = 'triangle'; a.frequency.setValueAtTime(f[0], t); a.frequency.exponentialRampToValueAtTime(f[1], t + f[3]); g.gain.setValueAtTime(f[2], t); g.gain.exponentialRampToValueAtTime(.001, t + f[3]); a.connect(g).connect(C.destination); a.start(); a.stop(t + f[3]); } catch (e) {}
    }
    const pt = e => [e.clientX / S.o.z, e.clientY / S.o.z];
    function hold(ev) { S.ptr = ev.pointerId; follow(ev, e => { if (S.B) S.B.move(...pt(e)); }, () => { S.ptr = null; document.documentElement.classList.remove('bd-hold'); if (S.B) { S.B.up(); sync(); } }); document.documentElement.classList.add('bd-hold'); }
    function wornDown(ev, o, id) {                                                 // 채운 밴드를 잡으면 = 그 순간부터 고무줄
        if (ev.button > 0 || S.B) return; ev.preventDefault(); ev.stopPropagation(); let last = ev, up = false; const w = e => { if (e.pointerId === ev.pointerId) { last = e; if (e.type !== 'pointermove') up = true; } }; ['pointermove', 'pointerup', 'pointercancel'].forEach(t => addEventListener(t, w, true));
        start(o, id, (B, G) => isFinite(o.ky) ? B.wear(0, G.note[1] + G.note[3] * o.ky) : B.wear(G.note[0] + G.note[2] * (isFinite(o.kx) ? o.kx : .74))).then(B => { ['pointermove', 'pointerup', 'pointercancel'].forEach(t => removeEventListener(t, w, true)); if (!B) return; accCover(); if (!B.down(...pt(ev))) return; if (up) { B.up(); return; } hold(ev); B.move(...pt(last)); });
    }
    addEventListener('pointerdown', ev => {                                        // 옆에 놓인 밴드 잡기 (캔버스는 눌리지 않아서 여기서 재요)
        if (!S.B || S.ptr !== null || ev.button > 0 || !shutNow() || !upNow() || (ev.target.closest && ev.target.closest('button, input, textarea, .modal, .toolbar, .pn-w'))) return;
        if (S.cv.classList.contains('under') || !S.B.down(...pt(ev))) return; ev.preventDefault(); ev.stopImmediatePropagation(); hold(ev);
    }, true);
    ['touchstart', 'touchmove', 'mousedown', 'click'].forEach(t => addEventListener(t, e => { if (S.ptr !== null) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false }));
    function sync() {                                                              // 표지를 펼치거나 덮을 때 · 뜨고 내려앉을 때 (js/deskfly.js dkBgSync)
        sideSync(); const id = cur(); if (!upNow() || !bandFit(id)) { if (S.B && !document.documentElement.classList.contains('dk-landing')) stop(); return; }
        if (S.B && S.id !== id) stop(); const shut = shutNow();
        if (S.B) { S.cv.classList.toggle('under', !shut); return; }                  // 펼친 동안 = 책 밑에 놓여 있어요 (안 눌려요)
        if (bandOf(id)) { if (!q('cvAcc')) accCover(); return; }
        const o = near(id); if (!o || !cover().getBoundingClientRect().width) return;
        start(o, id, B => B.place()).then(B => { if (B && S.cv) S.cv.classList.toggle('under', !shutNow()); });
    }
    window.accSync = sync;
    window.accOut = () => {                                                        // 📔 → 🪑 내려앉을 때
        sideSync(); if (!S.B) return; const o = itemOf(S.u), id = S.id, worn = S.B.st === 'worn', cv = S.cv; if (o && worn) { sit(o); dkSave(); } if (o && !worn && S.used) { beside(o, id); dkSave(); }
        if (worn) { stop(); saw(); accCover(); return; }
        S.B.stop = () => {}; S.cv = null; stop(); saw(); cv.style.opacity = 0; setTimeout(() => cv.remove(), 260);
    };
    { let T0 = 0; addEventListener('resize', () => { clearTimeout(T0); T0 = setTimeout(() => { if (!S.B) return; const worn = S.B.st === 'worn'; stop(); if (worn) accCover(); sync(); }, 280); }); }
    /* 🔒 밴드를 두른 노트 = 풀어야 펼쳐져요 (js/page.js grab · 단추 끈과 같은 자리) */
    const wrapped = () => !!bandOf(cur()) && bandFit(cur()) || !!(S.B && S.B.st === 'hook'), lock0 = window.dyStrapLocked, nudge0 = window.dyStrapNudge; let told = 0;
    window.dyStrapLocked = () => wrapped() || !!(lock0 && lock0());
    window.dyStrapNudge = e => { if (!wrapped()) { if (nudge0) nudge0(e); return; } if (window.strapNudgeFx) strapNudgeFx(cover(), null); if (told++ < 3) { const r = cover().getBoundingClientRect(); say('🎗️ 밴드 끝을 잡고 책 밖으로 쭉 당겨서 먼저 풀어요', r.left + r.width / 2, r.top + 40); } };

    /* ---------- 🗄️ 서랍 : 종류마다 하나 (js/deskapp.js 앱 서랍과 같은 길) · 든 것 = 책상 위에도 봉투에도 없는 그 종류 모두 ---------- */
    const T = { k: '', u: '', s: -1 };
    const heldOf = k => { const H = window.deskBagHold ? deskBagHold() : null; return DK.items.filter(o => o.at === 'box' && kindOf(o.id) === k && !(H && H.u.has(o.u))); };
    const pic = o => { const c = dkCat(o.id); return htmlEsc(c.pic || c.src); };
    async function store(u, t) {
        const o = itemOf(t.dataset.u), a = itemOf(u), k = a && kindOf(a.id); if (!o || !k) return; const here = (dkHomes()[o.u] || []).some(e => e.k === k);
        if (!here) { const P = await dkChestPick(t, o, k); if (!P) return; if (P.go) return store(u, P.go); if (!await dkSlotPut(t, o, k, P.s, P.agreed)) return; }
        const n = itemOf(u); if (n && n.at !== 'box') { off(n); delete n.lz; n.at = 'box'; dkSave(); } saw(); dkbPulse(dkElOf(o.u) || t);
    }
    function trayClose() { const r = q('accTray'); T.k = T.u = ''; T.s = -1; if (!r) return; r.classList.remove('show'); r.hidden = true; r.innerHTML = ''; if (!document.querySelector('.dkw-room:not([hidden])')) document.documentElement.classList.remove('dkw-on'); }
    window.accTrayClose = trayClose;
    function shut() { const r = q('accTray'); if (!r || r.hidden) return; if (window.dkDrawerOwns && dkDrawerOwns(r)) { dkDrawerShut(true); return; } trayClose(); }
    window.accOpen = async (k, u, s) => {
        s = +s; const o = itemOf(u), Z = o && dkSlots(o.id), [n, ic] = ACC[k] || []; if (!Z || !n) return; if (DK.partial) await deskOwnReady().catch(() => false);
        T.k = k; T.u = u; T.s = s; const r = await dkDrawerWin('accTray', { k, u, s, cls: 'dbk-drawer', title: `${ic} ${n} 서랍`, sub: `${dkName(o)} ${dkSlotNm(s, Z.length)} 칸`, label: `${ic} ${n}`, cats: 'accCats', inn: 'accIn', shut, tools: window.DKW_BINB || '' });
        if (T.u !== u || T.s !== s || T.k !== k) return; const b = r.querySelector('.dkw-binb'); if (b) b.onclick = binGo; dkDrawerShow(r, u, trayPaint);
    };
    function trayPaint() {
        const inn = q('accIn'); if (!inn || !T.k) return; const c = q('accCats'); if (c) c.hidden = true; const L = heldOf(T.k);
        if (L.length) { dkShelf(inn, L, card, 118, 150); return; }
        inn.innerHTML = `<div class="dkw-none">${ACC[T.k][1]} 서랍이 비었어요<br><small>${josa(ACC[T.k][0], '을', '를')} 끌어다 이 서랍장에 넣어요</small></div>`;
    }
    function card(o) {
        const el = document.createElement('div'), k = kindOf(o.id); el.className = 'acc-it'; el.dataset.u = o.u; el.title = dkName(o); el.innerHTML = `<img src="${pic(o)}" alt="${htmlEsc(dkName(o))}" draggable="false">`;
        el.addEventListener('pointerdown', ev => { if (ev.button > 0) return; ev.preventDefault(); dkDrag(ev, el, { dir: dkShelfDir, at: (x, y) => accAt(o.u, x, y), drop: (x, y) => accDrop(o.u, x, y), tap: e => say(`${ACC[k][1]} 끌어서 책상에 꺼내요`, e.clientX, e.clientY) }); }); return el;
    }
    window.accSee = (k, ih, iw, n) => { const L = heldOf(k).slice(0, n), h = Math.min(ih * .84, iw / n * .95); return L.map((o, i) => `<i class="dks-app" style="left:${(6 + i * h * 1.05).toFixed(1)}px;width:${h.toFixed(1)}px;height:${h.toFixed(1)}px"><img src="${pic(o)}" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain"></i>`).join(''); };   // 🔍 투명 칸 (js/deskdrawer.js dksInner)
    async function binGo() {
        const k = T.k, n = ACC[k][0], L = heldOf(k); if (!L.length) { showMsg(`버릴 ${josa(n, '이', '가')} 없어요.`); return; }
        const p = await dkBinPick(n, L.map(o => ({ id: o.u, html: `<span class="acc-it"><img src="${pic(o)}" alt="${htmlEsc(dkName(o))}"></span>` })));
        if (!p.length || !await binAsk(p.length > 1 ? `${n} ${p.length}개` : dkName(itemOf(p[0])))) return;
        const out = DK.items.filter(o => p.includes(o.u)); DK.items = DK.items.filter(o => !p.includes(o.u)); dkSave(); await dkBin(out); binTold(''); trayPaint(); if (window.dkSeeSoon) dkSeeSoon();
    }
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['dyacc'] = true;
