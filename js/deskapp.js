/* 말랑달콤 다이어리 - js/deskapp.js
   💿 앱 카드 (도련 12-28 '6개를 각각 설치하여 팔 생각') : 앱 하나 = 카드 한 장 = 책상소품 종류 'app' (상품 '소품.app' = 앱 이름 leaf · tk · tape · seal · piece · paper · prop · js/tablet.js APPS)
   쓰는 부품 : deskdrawer · deskitem · deskgd · deskown · desk · deskbag · deskfn
   - 💻 컴퓨터 (종류 'computer' · 기능 pad) 에 끌어다 놓기 = 물어보고 설치 → 카드는 없어지고 그 컴퓨터가 기억해요 (소품 줄 o.app = ['leaf', …]) · 카드 한 장 = 한 대
   - 앱을 지우거나 컴퓨터를 버리면 앱도 같이 사라져요 (카드로 돌아오지 않아요)
   - 컴퓨터가 없으면 🗄️ 서랍장 한 칸 (칸 종류 'app') 에 보관 · 책상 위에 그냥 놓아도 돼요 · 서랍 속 앱 = 책상에 없고 봉투에도 없는 카드 모두 (스티커 서랍처럼 종류째)
   - 끌기 = 🛍️ 봉투 (deskbag.js) · 🗄️ 앱 서랍 창 · 🪑 책상 위 카드 (desktouch.js deskWire) 모두 appDrop · appInstall 하나로 */
(function () {
    'use strict';
    const q = id => document.getElementById(id);
    const itemOf = u => DK.items.find(x => x.u === u);
    const kOf = o => { const c = o && dkCat(o.id); return c && c.kind === 'app' ? String(c.app || '') : ''; };
    const nameOf = k => window.tbAppName ? tbAppName(k) : '';
    const isPc = t => !!t && (dkDef(t).can || []).includes('pad');
    const chestOk = t => { const o = t && itemOf(t.dataset.u); return !!o && !!dkSlots(o.id) && dkHoldOk(o.id).includes('app'); };
    const T = { u: '', s: -1, busy: false };

    /* 그 컴퓨터에 깔린 앱 (모르는 이름은 빼요) */
    window.appsOf = u => { const o = itemOf(u); return (o && Array.isArray(o.app) ? o.app : []).filter(k => nameOf(k)); };
    window.appKindOf = id => { const c = dkCat(id); return c && c.kind === 'app' ? String(c.app || '') : ''; };
    window.appPc = isPc;
    /* 🗄️ 서랍에 든 앱 = 책상 위에 없고 봉투에도 없는 카드 */
    const held = () => { const H = window.deskBagHold ? deskBagHold() : null; return DK.items.filter(o => kOf(o) && o.at === 'box' && !(H && H.u.has(o.u))); };
    window.appHeld = held;

    /* 💿 → 💻 설치 : 묻고 → 저장 먼저 → 컴퓨터가 크게 뜨며 카드가 쏙 · 아이콘이 생겨요 (js/tablet.js openTablet o.fresh) · done = 봉투 카드 빼기 */
    async function install(u, pc, x, y, done) {
        if (T.busy || DK.edit) return false; T.busy = true;
        try {
            if (DK.partial && !(await deskOwnReady().catch(() => false))) return false;   // 💤 먼저 가진 것 목록
            const o = itemOf(u), k = kOf(o), d = itemOf(pc), nm = nameOf(k); if (!o || !d) return false;
            if (!nm) { showMsg('💿 이 앱은 아직 설치할 수 없어요.'); return false; }
            if (window.appsOf(pc).includes(k)) { showMsg(`💿 <b>${htmlEsc(nm)}</b> 앱은 ${htmlEsc(dkName(d))}에 이미 있어요.`); return false; }
            if (!await showAsk(`💿 <b>${htmlEsc(nm)}</b> 앱을 ${htmlEsc(dkName(d))}에 설치할까요?<br><span style="font-size:12px;color:#777;">카드 한 장은 한 대에만 설치돼요 · 설치하면 카드는 없어져요</span>`, '설치하기', '취소')) return false;
            const o2 = itemOf(u), d2 = itemOf(pc); if (!o2 || !d2 || DK.edit) return false;   // 묻는 사이 바뀌었으면 그대로
            const c = dkCat(o2.id), src = c.src;
            d2.app = window.appsOf(pc).concat(k); DK.items = DK.items.filter(i => i.u !== u); dkSave();   // 💾 저장이 먼저 (연출 중에 꺼도 설치돼 있어요)
            dkBin([o2]).catch(e => console.warn('💿 앱 카드', e));               // 카드 한 장 = 한 번 (파일도)
            if (done) done();
            if (window.deskBagOpen) deskBagOpen(-1);
            if (window.dkDrawerShut) dkDrawerShut(false); trayClose();
            deskItemsRender(); deskModeRender(); if (window.dkSeeSoon) dkSeeSoon();
            const el = dkElOf(pc); if (el && window.openTablet) openTablet(el, Object.assign({}, dkCat(d2.id), { fresh: k, card: src, cx: x, cy: y }));
            return true;
        } finally { T.busy = false; }
    }
    window.appInstall = install;

    /* 🗑 앱 지우기 (컴퓨터 홈 화면) = 그 컴퓨터에서 영구 삭제 */
    window.appRemove = async (pc, k) => {
        const d = itemOf(pc); if (!d || !window.appsOf(pc).includes(k)) return false;
        if (!await binAsk(nameOf(k) + ' 앱', '다시 쓰려면 앱 카드를 새로 받아야 해요 · 그린 도안은 그대로예요')) return false;
        d.app = window.appsOf(pc).filter(x => x !== k); if (!d.app.length) delete d.app; dkSave(); deskItemsRender(); deskModeRender();
        return true;
    };

    /* 🗄️ 서랍에 넣기 : 이미 이 서랍장에 앱 서랍이 있으면 바로 · 아니면 칸 고르기 (다른 상품과 같은 길 js/deskdrawer.js) */
    async function store(u, t) {
        const o = itemOf(t.dataset.u), here = (dkHomes()[o.u] || []).some(e => e.k === 'app');
        if (!here) { const P = await dkChestPick(t, o, 'app'); if (!P) return; if (P.go) return store(u, P.go); if (!await dkSlotPut(t, o, 'app', P.s, P.agreed)) return; }
        const a = itemOf(u); if (a && a.at !== 'box') { a.at = 'box'; dkSave(); deskItemsRender(); deskModeRender(); }
        dkbPulse(dkElOf(o.u) || t); paint(); if (window.dkSeeSoon) dkSeeSoon();
    }
    /* ✋ 놓은 자리 : 💻 = 설치 · 🗄️ 서랍장 (열린 앱 서랍 창) = 보관 · 책상 = 그 자리에 */
    const target = (x, y) => { const L = dkUnder(x, y); if (L.some(e => e.closest('.dkw-drawer'))) return null; const t = L.map(e => e.closest('#deskStage .desk-item')).find(Boolean) || null; return isPc(t) || chestOk(t) ? t : null; };
    function drop(u, x, y) {
        const o = itemOf(u); if (!o || DK.edit) return;
        const L = dkUnder(x, y);
        if (L.some(e => e.closest('#appTray .dkw-drawer'))) { const t = dkElOf(T.u); if (o.at === 'desk' && t) store(u, t); return; }
        if (L.some(e => e.closest('.dkw-drawer, .modal-content'))) return;
        const t = target(x, y);
        if (isPc(t)) { install(u, t.dataset.u, x, y); return; }
        if (t) { if (!(o.at === 'box' && t.dataset.u === T.u)) store(u, t); return; }
        const st = q('deskStage'), R = st && st.getBoundingClientRect(); if (!R || x < R.left || x > R.right || y < R.top || y > R.bottom) return;
        const c = dkCat(o.id), s = DK.s || 1;
        o.x = Math.round(Math.max(0, Math.min(DESK_W - c.w, (x - R.left) / s - c.w / 2))); o.y = Math.round(Math.max(0, Math.min(DESK_H - c.h, (y - R.top) / s - c.h / 2))); o.at = 'desk'; o.lz = 99;
        deskItemsRender(); const el = dkElOf(u), fall = el ? dkFall(el) : () => {}; if (el) { o.y = Math.round(parseFloat(el.style.top)); DK.base[u] = { x: o.x, y: o.y }; dkLayers(); }
        const n = (DK.lzDone && el && DK.lzDone.get(el)) || 0; if (n > 0) o.lz = n; else delete o.lz;
        dkSave(); dkLayers(); deskModeRender(); fall(); paint(); if (window.dkSeeSoon) dkSeeSoon();   // 🍎 js/deskfall.js
    }
    const say = u => { const n = nameOf(kOf(itemOf(u))); showMsg(`💿 <b>${htmlEsc(n)}</b> 앱<br><span style="font-size:12px;color:#777;">컴퓨터에 끌어다 놓으면 설치돼요</span>`); };
    window.appSay = say;
    window.appGrab = (ev, el) => { const u = el.dataset.u; dkDrag(ev, el, { at: target, drop: (x, y) => drop(u, x, y), tap: () => say(u) }); };   // 🪑 책상 위 카드 (평소 책상 · js/desktouch.js deskWire)

    /* ---------- 🗄️ 앱 서랍 창 (다른 서랍과 같은 창 · js/deskgd.js dkDrawerWin) ---------- */
    function trayClose() {
        const r = q('appTray'); T.u = ''; T.s = -1; if (!r) return;
        r.classList.remove('show'); r.hidden = true; r.innerHTML = '';
        if (!document.querySelector('.dkw-room:not([hidden])')) document.documentElement.classList.remove('dkw-on');
    }
    window.appTrayClose = trayClose;
    function shut() { const r = q('appTray'); if (!r || r.hidden) return; if (window.dkDrawerOwns && dkDrawerOwns(r)) { dkDrawerShut(true); return; } trayClose(); }
    window.appOpen = async (u, s) => {
        s = +s; const o = itemOf(u), S = o && dkSlots(o.id); if (!S) return;
        if (DK.partial) await deskOwnReady().catch(() => false);                 // 💤 가진 것 목록 (켤 때 안 읽어요)
        T.u = u; T.s = s;
        const r = await dkDrawerWin('appTray', { k: 'app', u, s, cls: 'dbk-drawer', title: '💿 앱 서랍', sub: `${dkName(o)} ${dkSlotNm(s, S.length)} 칸`, label: '💿 앱', cats: 'appCats', inn: 'appIn', shut, tools: window.DKW_BINB || '' });
        if (T.u !== u || T.s !== s) return;
        const b = r.querySelector('.dkw-binb'); if (b) b.onclick = binGo;
        dkDrawerShow(r, u, paint);
    };
    function paint() {
        const inn = q('appIn'); if (!inn || !T.u) return; const c = q('appCats'); if (c) c.hidden = true;
        const L = held();
        if (L.length) { dkShelf(inn, L, card, 118, 168); return; }
        inn.innerHTML = '<div class="dkw-none">💿 서랍이 비었어요<br><small>앱 카드를 끌어다 이 서랍장에 넣어요</small></div>';
    }
    function card(o) {
        const el = document.createElement('div'); el.className = 'app-it'; el.dataset.u = o.u; el.title = dkName(o); el.innerHTML = `<img src="${htmlEsc(dkSrc(o))}" alt="${htmlEsc(dkName(o))}" draggable="false">`;
        el.addEventListener('pointerdown', ev => { if (ev.button > 0) return; ev.preventDefault(); dkDrag(ev, el, { dir: dkShelfDir, at: target, drop: (x, y) => drop(o.u, x, y), tap: () => say(o.u) }); });
        return el;
    }
    async function binGo() {
        const L = held(); if (!L.length) { showMsg('버릴 앱이 없어요.'); return; }
        const pick = await dkBinPick('앱', L.map(o => ({ id: o.u, html: `<span class="app-it"><img src="${htmlEsc(dkSrc(o))}" alt="${htmlEsc(dkName(o))}"></span>` })));
        if (!pick.length || !await binAsk(pick.length > 1 ? `앱 ${pick.length}개` : dkName(itemOf(pick[0])))) return;
        const out = DK.items.filter(o => pick.includes(o.u)); DK.items = DK.items.filter(o => !pick.includes(o.u)); dkSave();
        await dkBin(out); binTold(''); paint(); if (window.dkSeeSoon) dkSeeSoon();
    }
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskapp'] = true;
