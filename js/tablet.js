/* 말랑달콤 다이어리 - js/tablet.js
   💻 컴퓨터 (도련 12-28 · 예전 이름 태블릿 11-13 · 💻 📲 책상모드만 · 📱 폰은 예전 ✂️ 스티커 만들기 그대로) : 책상 위 컴퓨터(태블릿 · 노트북 · 일체형)를 톡 = 책상 자리에서 화면 가운데로 크게 → 홈 화면 = 그 컴퓨터에 설치한 앱 (💿 앱 카드 js/deskapp.js · 앱은 모두 7가지)
   - 상품 = 상품공방 책상소품 · 기능 'pad' (💻 컴퓨터) · '소품.scr' = 그림 속 화면 자리 [왼, 위, 오른, 아래] % · '크게.webp' = 크게 떴을 때 그림 (없으면 디자인)
   - 앱 : 📃 속지 · 🧻 떡메모지 · 🎀 마스킹테이프 · 🏷️ 씰스티커(시트 꾸미기) = 예전 만들기 화면을 그대로 열어요 (js/craft.js craftWay · 닫으면 태블릿 홈으로)
          🧩 조각스티커 · 📄 모조지스티커 = 태블릿 화면 안 그림 앱 (✏️ 직접 그리기 + 📎 사진 불러오기 · 사진 위에 그려도 돼요)
            조각 = 그린 모양대로 하얀 칼선 (js/stickermaker.js smAdd 'piece' · 🧩 봉투 하나) · 모조지 = 종이 한 장 그대로 (pmMakeSheet → smAdd 'paper')
          🪑 소품 = 모양을 그리고 SVG 무늬 · 셰이더 재질을 입혀 진짜 책상 소품으로 (js/propmaker.js · 도안이 아니라 바로 책상에 · 도련 12-28)
   - 닫기 = 오른쪽 위 ✕ · 태블릿 바깥 톡 · Esc → 책상 자리로 작게 돌아가요
   - 커지고 작아지는 동안에도 화면(앱 6개)은 그대로 보여요 (도련 11-23 · 예전엔 날아가는 동안 화면을 가렸어요)
   - 책상 위 작은 화면 (시계 · 앱 아이콘) = js/desk.js deskItemHtml (.dk-pad) */
(function () {
    'use strict';
    window.PP_DRAFT_K = { leaf: '속지', tk: '떡메', tape: '마테', piece: '조각', paper: '모조지', seal: '씰', prop: '소품' };   // 💾 그림판 임시보관 이름 (그림판 js/padpaint.js 를 읽기 전에도 써요 · 📦 쓸 때 읽기 · 도련 12-05)
    const APPS = [['leaf', '📃', '속지'], ['tk', '🧻', '떡메모지'], ['tape', '🎀', '마스킹테이프'], ['seal', '🏷️', '씰스티커'], ['piece', '🧩', '조각스티커'], ['paper', '📄', '모조지스티커'], ['prop', '🪑', '소품']];   // 🪑 소품 앱 (도련 12-28 · js/propmaker.js)
    /* 🎨 앱 아이콘 = 셀 애니메이션 느낌 (그라데이션 없이 단색 + 진한 갈색 테두리 · 도련 11-14) · 오른쪽 아래 ✏️ 연필 = '그려서 만드는 디자인 앱' 표시 (모든 앱 같아요) */
    const OL = '#5b3a33', SW = 3;
    const IC = {
        leaf: `<rect x="15" y="9" width="34" height="44" rx="3" fill="#fffdf6" stroke="${OL}" stroke-width="${SW}"/><path d="M23 21h19M23 29h19M23 37h19M23 45h12" stroke="#f0a7bd" stroke-width="2.6" stroke-linecap="round"/><circle cx="19.5" cy="17" r="1.8" fill="${OL}"/><circle cx="19.5" cy="31" r="1.8" fill="${OL}"/><circle cx="19.5" cy="45" r="1.8" fill="${OL}"/>`,
        tk: `<path d="M13 23h38v26a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z" fill="#fff3b0" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M13 44h38M13 48h38" stroke="${OL}" stroke-width="1.6" opacity=".45"/><rect x="11" y="13" width="42" height="11" rx="3" fill="#ff8fb1" stroke="${OL}" stroke-width="${SW}"/><path d="M20 31h20M20 37h14" stroke="#e9c35b" stroke-width="2.6" stroke-linecap="round"/>`,
        tape: `<path d="M32 46h22v10l-3-2.5-3 2.5-3-2.5-3 2.5-3-2.5-3 2.5z" fill="#ffb3c8" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><circle cx="28" cy="31" r="20" fill="#ff8fb1" stroke="${OL}" stroke-width="${SW}"/><circle cx="28" cy="31" r="8" fill="#fff6f9" stroke="${OL}" stroke-width="${SW}"/><path d="M15 23a15 15 0 0 1 10-7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
        seal: `<rect x="11" y="10" width="42" height="44" rx="5" fill="#eaf4ff" stroke="${OL}" stroke-width="${SW}"/><circle cx="23" cy="23" r="7" fill="#ffd23f" stroke="${OL}" stroke-width="2.4"/><path d="M41 17.5c3-3.5 8.5 0 4.5 4.5L41 26l-4.5-4c-4-4.5 1.5-8 4.5-4.5z" fill="#ff7aa2" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M23 35l2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.8z" fill="#7cc8ff" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><rect x="36" y="35" width="11" height="11" rx="3" fill="#8edcb0" stroke="${OL}" stroke-width="2.4"/>`,
        piece: `<path d="M32 7l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 24l16-2z" fill="#fff" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M32 15l4.6 9.6 10.4 1.4-7.7 7.1 1.9 10.4-9.2-5.1-9.2 5.1 1.9-10.4-7.7-7.1 10.4-1.4z" fill="#8edc8f" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`,
        paper: `<path d="M14 9h26l11 11v35H14z" fill="#f4ecff" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M40 9v11h11" fill="#d8c6ff" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M23 40c-5-6 2-12 7-7 5-5 12 1 7 7l-7 7z" fill="#c9a8ff" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 29c0-8 9-12 15-9" stroke="${OL}" stroke-width="1.8" stroke-dasharray="3 3" fill="none" stroke-linecap="round"/>`,
    };
    IC.prop = `<path d="M17 50l-3 7M47 50l3 7" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><rect x="10" y="21" width="44" height="31" rx="5" fill="#a8dccb" stroke="${OL}" stroke-width="${SW}"/><path d="M8 23c0-9 5-14 12-14h24c7 0 12 5 12 14z" fill="#ff9db6" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><rect x="16" y="28" width="32" height="18" rx="4" fill="#fff3e0" stroke="${OL}" stroke-width="2.4"/><path d="M32 42c-6-4-5-9-2.500-9 1.500 0 2.500 1.500 2.500 1.500s1-1.500 2.500-1.500c2.500 0 3.500 5-2.500 9z" fill="#ffd23f" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    const PENCIL = `<g transform="translate(40 40) rotate(45 10 10)"><rect x="6" y="-2" width="8" height="18" fill="#ffd23f" stroke="${OL}" stroke-width="2.4"/><path d="M6 16l4 7 4-7z" fill="#ffe7c2" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 21.5l1 1.6 1-1.6z" fill="${OL}"/><rect x="6" y="-6" width="8" height="5" rx="1.5" fill="#ff8fb1" stroke="${OL}" stroke-width="2.2"/></g>`;
    const icon = (k, pen) => `<svg viewBox="0 0 64 64" aria-hidden="true">${IC[k] || ''}${pen ? PENCIL : ''}</svg>`;
    window.tbAppName = k => (APPS.find(a => a[0] === k) || [])[2] || '';     // 💿 앱 이름 (js/deskapp.js)
    window.tbIcon = icon;                                                      // 책상 위 작은 태블릿 화면도 같은 그림 (js/desk.js)
    const WAY = { leaf: 'leaf', tk: 'tk', tape: 'tape', seal: 'sheet' };   // 예전 만들기 화면 (js/craft.js CRAFT_WAYS)
    const OPEN = { leaf: () => window.openLeafMaker && openLeafMaker(), tk: () => window.openTteokMaker && openTteokMaker() };   // 📃 🧻 = 다이어리를 펴지 않고 바로 (도련 11-13 : 태블릿은 다이어리와 상관없어요 · 서랍에 넣기만)
    const PENS = ['#3d2b33', '#ff5d8f', '#ff9a3c', '#ffd23f', '#5cc98a', '#4aa8ff', '#9b7bff', '#ffffff'];
    const SIZES = [4, 9, 18];
    const SCR0 = [3.8, 4.7, 96.3, 75.7];                                       // 화면 자리 (상품에 없을 때)
    const FLY = 560;
    const IP = { on: false, el: null, o: null, busy: false, app: null, D: null };
    const q = id => document.getElementById(id);
    const quiet = () => window.calmMotion && calmMotion();
    const wait = waitMs;
    const hm = () => { const n = window.tzNow ? tzNow() : new Date(); return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); };

    function build() {
        let r = q('ipRoom'); if (r) return r;
        r = document.createElement('div'); r.id = 'ipRoom'; r.className = 'ip-room';
        r.innerHTML = `<div class="ip-dim"></div>
            <div class="ip-pad" id="ipPad"><img class="ip-img" id="ipImg" alt="" draggable="false"><div class="ip-scr" id="ipScr"></div></div>`;
        document.body.appendChild(r);
        r.querySelector('.ip-dim').addEventListener('click', () => closeTablet());
        return r;
    }
    /* 크게 뜬 태블릿 자리 (화면 가운데 · 화면 안) */
    function fitBox(ratio) {
        const W = Math.min(innerWidth * .9, 1000, (innerHeight * .84) * ratio), H = W / ratio;
        return { left: (innerWidth - W) / 2, top: (innerHeight - H) / 2 + 8, width: W, height: H };
    }
    function place(box) { const p = q('ipPad'); Object.assign(p.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' }); }
    function scrPlace(scr) {
        const s = q('ipScr'), [l, t, r, b] = scr;
        Object.assign(s.style, { left: l + '%', top: t + '%', width: (r - l) + '%', height: (b - t) + '%' });
    }

    /* 📱 열기 : 책상 위 태블릿(el)에서 크게 */
    async function openTablet(el, o) {
        if (IP.on || IP.busy) return;
        o = o || {};
        const room = build(), img = q('ipImg'), src = o.big || o.src || (el && el.querySelector('img') && el.querySelector('img').src);
        if (!src) return;
        IP.on = true; IP.busy = true; IP.el = el; IP.o = o; IP.app = null;
        document.body.classList.add('ip-on');
        img.src = src; if (!img.complete) await new Promise(r => { img.onload = img.onerror = r; });
        const ratio = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : (o.w && o.h ? o.w / o.h : 1.2);
        const T = fitBox(ratio); place(T); scrPlace(Array.isArray(o.scr) && o.scr.length === 4 ? o.scr : SCR0);
        home();
        room.classList.add('show');
        const F = o.fresh ? freshSet(o) : null;                                  // 💿 방금 설치한 앱 (js/deskapp.js)
        const pad = q('ipPad'), S = el && el.getBoundingClientRect();
        if (S && S.width > 4 && !quiet()) {
            room.classList.remove('lit'); pad.classList.add('fly');
            pad.style.transition = 'none'; pad.style.transform = `translate(${S.left - T.left}px, ${S.top - T.top}px) scale(${S.width / T.width}, ${S.height / T.height})`;
            el.style.visibility = 'hidden';
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            room.classList.add('lit');
            pad.style.transition = `transform ${FLY}ms cubic-bezier(.22, .9, .3, 1)`; pad.style.transform = 'none';
            await wait(FLY);
        } else room.classList.add('lit');
        pad.classList.remove('fly'); pad.style.transition = ''; if (F) await freshRun(F, o); IP.busy = false;
    }
    /* 💿 설치 연출 (도련 12-28) : 컴퓨터가 커지는 동안 아이콘은 흐리게 → 카드가 날아와 아이콘 속으로 쏙 → 막대가 차고 → 뿅 (모두 2초 안) */
    function freshSet(o) {
        const b = q('ipScr').querySelector(`.ip-app[data-k="${o.fresh}"]`); if (!b || quiet()) return null;
        b.classList.add('ins'); b.insertAdjacentHTML('beforeend', '<u class="ip-prog"><s></s></u>'); return b;
    }
    async function freshRun(b, o) {
        const R = b.querySelector('i').getBoundingClientRect(), W = 104, c = document.createElement('img');
        c.src = o.card || ''; c.className = 'ip-card'; c.alt = ''; document.body.appendChild(c);
        const x = isFinite(+o.cx) ? +o.cx : innerWidth / 2, y = isFinite(+o.cy) ? +o.cy : innerHeight, tx = R.left + R.width / 2, ty = R.top + R.height / 2, at = (a, b, s, r) => `translate(${a - W / 2}px, ${b - W * .7}px) scale(${s}) rotate(${r}deg)`;
        await c.animate([{ transform: at(x, y, 1, 0) }, { transform: at(tx, ty - 60, 1.25, -8), offset: .55 }, { transform: at(tx, ty, Math.max(.15, R.width / W * .5), 0), opacity: .2 }], { duration: 560, easing: 'cubic-bezier(.4, 0, .3, 1)' }).finished.catch(() => {});
        c.remove(); b.classList.add('run'); await wait(620);
        const p = b.querySelector('.ip-prog'); if (p) p.remove(); b.classList.remove('ins', 'run'); b.classList.add('born'); setTimeout(() => b.classList.remove('born'), 700);
    }
    async function closeTablet() {
        if (!IP.on || IP.busy) return;
        if (!(await leaveOk())) return;
        if (q('tbWs') && q('tbWs').classList.contains('show')) { const c = WS.close; WS.close = null; if (c) c(); wsEnd(); }
        IP.busy = true;
        const room = q('ipRoom'), pad = q('ipPad'), el = IP.el, S = el && el.isConnected ? el.getBoundingClientRect() : null, T = pad.getBoundingClientRect();
        room.classList.remove('lit');
        if (S && S.width > 4 && !quiet() && S.bottom > 0 && S.top < innerHeight) {
            pad.classList.add('fly'); pad.style.transition = `transform ${FLY - 80}ms cubic-bezier(.5, 0, .7, .4)`;
            pad.style.transform = `translate(${S.left - T.left}px, ${S.top - T.top}px) scale(${S.width / T.width}, ${S.height / T.height})`;
            await wait(FLY - 80);
        } else { pad.style.transition = 'opacity .2s'; pad.style.opacity = 0; await wait(200); }
        if (el) el.style.visibility = '';
        room.classList.remove('show'); pad.classList.remove('fly'); Object.assign(pad.style, { transition: '', transform: '', opacity: '' });
        q('ipScr').innerHTML = '';
        document.body.classList.remove('ip-on');
        IP.on = false; IP.busy = false; IP.D = null; IP.app = null;
    }

    /* 🏠 홈 화면 : 시계 + 이 컴퓨터에 설치한 앱 (js/deskapp.js appsOf · 도련 12-28) · 🗑 앱 지우기 = 누르면 아이콘마다 ✕ */
    function home() {
        IP.app = null; IP.D = null;
        const pc = IP.el ? IP.el.dataset.u : '', mine = window.appsOf ? appsOf(pc) : [], L = mine.map(k => APPS.find(a => a[0] === k)).filter(Boolean);
        const s = q('ipScr'); s.className = 'ip-scr ip-home';
        s.innerHTML = `<div class="ip-stat"><b id="ipTime">${hm()}</b></div>
            ${L.length ? `<div class="ip-studio"><b><svg viewBox="0 0 64 64" aria-hidden="true">${PENCIL.replace('translate(40 40)', 'translate(14 4) scale(1.9)')}</svg>${mine.includes('prop') ? '디자인 스튜디오' : '스티커 디자인 스튜디오'}</b><small>직접 그려서 나만의 ${mine.includes('prop') ? (L.length > 1 ? '스티커와 소품을' : '소품을') : '스티커를'} 만들어요</small></div>
            <div class="ip-apps">${L.map(([k, ic, n]) => `<button type="button" class="ip-app" data-k="${k}" title="${n} 디자인하기"><i class="a-${k}">${icon(k, true)}</i><span>${n}<em>디자인</em></span></button>`).join('')}</div>` : '<div class="ip-none"><b>아직 설치한 앱이 없어요</b><small>앱 카드를 컴퓨터에 끌어다 놓으면 설치돼요</small></div>'}
            <div class="ip-bar"></div><button type="button" class="ip-dz" id="ipDz" title="완성한 도안 보기 · 버리기">📐 내 도안</button>${L.length ? '<button type="button" class="ip-dz ip-rm" id="ipRm">🗑 앱 지우기</button>' : ''}`;
        s.querySelectorAll('.ip-app').forEach(b => b.addEventListener('click', async () => {
            if (!s.classList.contains('del')) { launch(b.dataset.k); return; }
            if (!IP.busy && window.appRemove && await appRemove(pc, b.dataset.k) && IP.on) { if (pc) { const el = document.querySelector(`#deskStage .desk-item[data-u="${CSS.escape(pc)}"]`); if (el) { IP.el = el; el.style.visibility = 'hidden'; } } home(); }
        }));
        if (q('ipRm')) q('ipRm').addEventListener('click', e => { const on = s.classList.toggle('del'); e.currentTarget.textContent = on ? '✓ 다 했어요' : '🗑 앱 지우기'; });
        q('ipDz').addEventListener('click', () => { if (!IP.busy) dzOpen(); });
    }
    setInterval(() => { const t = q('ipTime'); if (t && IP.on) t.textContent = hm(); }, 5000);

    /* 📐 내 도안 (도련 11-15 · 폰 작업실 '내가 만든 것'처럼) : 왼쪽 = 종류 · 가운데 = 완료한 도안 · 오른쪽 = 고른 도안 + 🗑 버리기 (바로 영구 삭제 · js/own.js ownDesignDrop)
       뽑기는 책상 위 🖨 프린터에서 (여기서는 보고 버리기만) */
    const DZ = { k: '', sel: '', L: [], P: [], tok: 0 };   // L 🎨 스티커 도안 · P 🪑 소품 도안 (따로 · 도련 12-29 · js/own.js propDesigns)
    const dzNow = () => DZ.k === 'prop' ? DZ.P : DZ.L.filter(e => !DZ.k || (e.x && e.x.k) === DZ.k);
    const dzEsc = htmlEsc;   // 🧰 js/util.js (12-02 공통으로)
    const dzName = e => (e.x && e.x.nm) || ((APPS.find(a => a[0] === (e.x && e.x.k)) || [])[2] || '도안');
    const dzWhen = e => { const t = +e.id; if (!(t > 1e12)) return ''; const d = new Date(t); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`; };
    function dzOpen() {
        const A = window.appsOf && IP.el ? appsOf(IP.el.dataset.u) : [];
        wsOpen('📐 내 도안', '완성한 도안을 보고 버릴 수 있어요 · 스티커 뽑기는 책상 위 🖨 프린터에서', 'tb-dz');
        DZ.k = A.length === 1 && A[0] === 'prop' ? 'prop' : ''; DZ.sel = ''; dzLoad();
    }
    async function dzLoad() {
        const tok = ++DZ.tok;
        q('tbWsC').innerHTML = '<p class="dz-empty">📐 도안을 불러오는 중…</p>'; dzSide(); dzRight();
        let L = [], P = []; try { [L, P] = await Promise.all([window.ownDesigns ? ownDesigns() : [], window.propDesigns ? propDesigns() : []]); } catch (e) { console.warn('📐 내 도안', e); q('tbWsC').innerHTML = '<p class="dz-empty">⚠ 도안을 불러오지 못했어요.</p>'; return; }
        if (tok !== DZ.tok || !q('tbWs').classList.contains('tb-dz')) return;
        DZ.L = L; DZ.P = P; if (DZ.sel && !L.concat(P).some(e => String(e.id) === DZ.sel)) DZ.sel = '';
        dzSide(); dzGrid(); dzRight();
    }
    function dzSide() {
        const n = k => DZ.L.filter(e => !k || (e.x && e.x.k) === k).length;
        q('tbWsL').innerHTML = '<h4 class="dz-h">🎨 스티커 도안</h4>' + [['', '📐', '전체']].concat(APPS.filter(a => a[0] !== 'prop')).map(([k, ic, nm]) =>
            `<button type="button" class="dz-k${DZ.k === k ? ' on' : ''}" data-k="${k}"><i>${ic}</i><span>${nm}</span><em>${n(k)}</em></button>`).join('')
            + `<h4 class="dz-h">🪑 소품 도안</h4><button type="button" class="dz-k${DZ.k === 'prop' ? ' on' : ''}" data-k="prop"><i>🪑</i><span>소품</span><em>${DZ.P.length}</em></button>`;
        q('tbWsL').querySelectorAll('.dz-k').forEach(b => b.onclick = () => { DZ.k = b.dataset.k; DZ.sel = ''; dzSide(); dzGrid(); dzRight(); });
    }
    function dzGrid() {
        const L = dzNow(), C = q('tbWsC');
        if (!L.length) { C.innerHTML = `<p class="dz-empty">아직 완성한 ${DZ.k ? dzEsc((APPS.find(a => a[0] === DZ.k) || [])[2]) + ' ' : ''}도안이 없어요.<br><small>컴퓨터 앱에서 그리고 ✅ 도안완성을 누르면 여기에 모여요</small></p>`; return; }
        C.innerHTML = '<div class="dz-grid">' + L.map(e => `<button type="button" class="dz-it${String(e.id) === DZ.sel ? ' on' : ''}" data-id="${dzEsc(e.id)}"><span class="dz-th">${e.th ? `<img src="${dzEsc(e.th)}" alt="" loading="lazy" draggable="false">` : ((APPS.find(a => a[0] === (e.x && e.x.k)) || [])[1] || '📐')}</span><b>${dzEsc(dzName(e))}</b><small>${dzWhen(e)}</small></button>`).join('') + '</div>';
        C.querySelectorAll('.dz-it').forEach(b => b.onclick = () => { DZ.sel = b.dataset.id; C.querySelectorAll('.dz-it').forEach(x => x.classList.toggle('on', x === b)); dzRight(); });
    }
    function dzRight() {
        const R = q('tbWsR'), e = dzNow().find(x => String(x.id) === DZ.sel), pr = DZ.k === 'prop', has = pr && window.appsOf && IP.el && appsOf(IP.el.dataset.u).includes('prop');
        if (!e) { R.innerHTML = '<h4 class="dz-h">고른 도안</h4><p class="dz-hint">가운데에서 도안을 톡 고르면<br>여기에 크게 보여요</p>'; return; }
        const a = APPS.find(x => x[0] === (e.x && e.x.k)) || ['', '📐', '도안'];
        R.innerHTML = `<h4 class="dz-h">고른 도안</h4><div class="dz-pv">${e.th ? `<img src="${dzEsc(e.th)}" alt="" draggable="false">` : a[1]}</div>
            <b class="dz-nm">${dzEsc(dzName(e))}</b><small class="dz-meta">${a[1]} ${a[2]}${dzWhen(e) ? ' · ' + dzWhen(e) : ''}</small>
            ${pr ? `<button type="button" class="dz-del" id="dzEdit"${has ? '' : ' disabled'}>✏️ 소품 앱에서 열기</button><p class="dz-hint">${has ? '고쳐서 ✅ 도안완성 = 새 도안이 하나 더 생겨요' : '이 컴퓨터에 소품 앱을 설치하면 열 수 있어요'}</p>` : ''}
            <button type="button" class="dz-del" id="dzDel">🗑 도안 버리기</button>
            <p class="dz-hint">${pr ? '책상에 놓은 소품은 그대로예요' : '버리면 다시 뽑을 수 없어요 · 서랍의 종이는 그대로예요'}</p>`;
        if (q('dzEdit')) q('dzEdit').onclick = () => wsProp(e.id);
        q('dzDel').onclick = async ev => {
            const b = ev.currentTarget; if (b.disabled) return;
            if (!(await binAsk(dzName(e) + ' 도안', pr ? '책상에 놓은 소품은 그대로예요' : '서랍의 종이는 그대로예요'))) return;   // 🔢 번호 확인 → 바로 영구 삭제 (도련 11-29)
            b.disabled = true; b.textContent = '🗑 버리는 중…';
            try { await (pr ? propDesignDrop : ownDesignDrop)(e.id); } catch (er) { console.warn('📐 도안 버리기', er); b.disabled = false; b.textContent = '🗑 도안 버리기'; if (typeof showMsg === 'function') showMsg('⚠ 도안을 버리지 못했어요.<br>' + (window.ownErrText ? ownErrText(er) : '')); return; }
            DZ.sel = ''; dzLoad();
        };
    }

    /* 앱 열기 */
    function launch(k) {
        if (IP.busy) return;
        if (k === 'prop') { wsProp(); return; }                               // 🪑 소품 앱
        if (WAY[k]) {                                                         // 📃 🧻 🎀 🏷️ = 예전 만들기 화면 (태블릿는 뒤에서 기다려요 → 닫으면 홈)
            const b = q('ipScr').querySelector(`.ip-app[data-k="${k}"]`); if (b) { b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 300); }
            if ((k === 'leaf' || k === 'tk' || k === 'tape' || k === 'seal') && window.ppOpen) { wsPaint(k); return; }   // 🏷️ 씰도 같은 그림판 (도련 11-14)   // 🎀 테이프도 그림판 (도련 11-14)   // 🎨 속지 · 🧻 떡메 = 새 그림판 (js/padpaint.js · 도련 11-13 · 떡메 11-14)
            if (k === 'leaf' || k === 'tk') { wsLeaf(k); return; }
            if (k === 'tape') { wsTape(); return; }
            if (OPEN[k]) OPEN[k](); else if (window.craftWay) craftWay(WAY[k], k); return;   // 🏷️ 시트 꾸미기 = 이미 화면 가득
        }
        if ((k === 'piece' || k === 'paper') && window.ppOpen) { wsPaint(k); return; }   // 🧩 조각 · 📄 모조지도 같은 그림판 (도련 11-14 · js/padpaint.js kind piece · paper · 예전 drawApp 은 남겨 둬요)
        drawApp(k);
    }

    /* 🖥 화면 가득 작업대 (도련 11-13 : 디자인하려면 화면이 넓어야 해요 · 🗂️ 시트 꾸미기와 같은 모양 css .shm-*)
       왼쪽 = 고르는 것 · 가운데 = 종이(그리는 곳) · 오른쪽 = 마무리 · 위 '‹ 홈' = 태블릿 홈으로
       📃 🧻 🎀 = 예전 만들기 화면의 칸을 그대로 옮겨 와요 (닫으면 제자리로 · 버튼 · 그리기 그대로) */
    const WS = { moved: [], close: null, obs: null, src: null };
    function wsBuild() {
        let r = q('tbWs'); if (r) return r;
        r = document.createElement('div'); r.id = 'tbWs'; r.className = 'shm-room smk-room tb-ws';
        r.innerHTML = `<div class="shm-bar"><button type="button" class="shm-x" id="tbWsHome">‹ 홈</button><div class="shm-sign" id="tbWsT"></div><button type="button" class="try-x tb-ws-x" id="tbWsX" aria-label="닫기" title="컴퓨터 닫기">✕</button></div>
            <div class="shm-body"><div class="shm-panel" id="tbWsL"></div><div class="tb-mid" id="tbWsC"></div><div class="shm-panel" id="tbWsR"></div></div>`;
        document.body.appendChild(r);
        q('tbWsHome').addEventListener('click', () => wsHome());
        q('tbWsX').addEventListener('click', () => closeTablet());           // ✕ = 태블릿을 닫고 책상으로 (도련 11-15 · 위 막대 오른쪽 끝 · 나가기 전에 물어요 leaveOk)
        return r;
    }
    function wsOpen(title, sub, cls, close) {
        const r = wsBuild(); wsEnd(true);
        { const m = /^(\S+)\s+(.*)$/.exec(String(title)); q('tbWsT').innerHTML = m ? `<i>${m[1]}</i> <span>${m[2]}</span><small>${sub}</small>` : `${title}<small>${sub}</small>`; }   // 그림 · 이름 따로 (작은 태블릿 = 그림만 · 도련 11-20)
        ['tbWsL', 'tbWsC', 'tbWsR'].forEach(id => { q(id).innerHTML = ''; });
        r.className = 'shm-room smk-room tb-ws show' + (cls ? ' ' + cls : ''); WS.close = close || null;
        document.body.classList.add('tb-ws-on');
    }
    function wsMove(el, to) { if (!el) return; WS.moved.push([el, el.parentNode, el.nextSibling]); q(to).appendChild(el); }
    function wsEnd(quietly) {                                                 // 옮긴 칸은 제자리로 · 작업대 닫기
        WS.k = '';
        if (WS.obs) { WS.obs.disconnect(); WS.obs = null; }
        for (const [el, p, n] of WS.moved.reverse()) { if (p) p.insertBefore(el, n && n.parentNode === p ? n : null); }
        WS.moved = []; if (WS.src) { WS.src.classList.remove('tb-hide'); WS.src = null; }
        const r = q('tbWs'); if (r && !quietly) { r.classList.remove('show'); document.body.classList.remove('tb-ws-on'); }
        IP.D = null;
    }
    async function leaveOk() {                                               // 🎨 그림판 ‹ 홈 · ✕ = 물어봐요 (도련 11-15) : [💾 임시보관] = 이 기기에 저장하고 닫기 · [그냥 닫기] = 저장하지 않고 닫기 (1223 : 🗑 지우기 영구 삭제 · 1220 : 계속 그리기 없앰)
        if (WS.k === 'prop') {                                                // 🪑 소품 앱 = 그림판과 같은 임시보관 (js/propmaker.js)
            if (propEmpty()) { await propSaveDraft(); return true; }
            return tsClose({ title: tsOne().replace('🎨 미완성 도안은', '🪑 만들던 소품은'), dirty: () => true, save: () => propSaveDraft() });
        }
        if (WS.k && window.ppDirty && q('tbWs') && q('tbWs').classList.contains('show') && q('tbWsC').querySelector('.pp-stage, canvas')) {
            const DK = (window.PP_DRAFT_K || {})[WS.k] || WS.k;
            if (window.ppEmpty && ppEmpty()) { await ppDiscard(); if (window.draftDrop) { try { await draftDrop(DK); } catch (e) {} } return true; }   // 🫙 그린 게 없어요 = 묻지 않고 나가요 · 임시보관도 지워요 (도련 12-18)
            let has = ppDirty(); if (!has) { try { has = !!(window.draftHas && await draftHas(DK)); } catch (e) {} }
            if (has) return tsClose({ dirty: () => true,   // 💾 임시보관 공통 (js/tempsave.js · 도련 11-15) : 그냥 닫기 = 마지막 저장(자동 포함) 뒤에 그린 것만 버려요 (그 전 임시보관은 그대로)
                save: async () => { if (window.ppTourHook && ppTourHook.busy) ppTourHook.end(); return !ppDirty() || (window.ppSaveDraft ? !!(await ppSaveDraft(true)) : true); } });   // 🎓 예시 보기 중이면 = 원래 그림으로 돌려놓고 저장   // [닫기] 하나 = 이 기기에 저장하고 닫아요 (도련 12-18)
        }
        if (IP.D && IP.D.dirty && typeof showAsk === 'function') return !!(await showAsk('그리던 그림이 사라져요.<br>나갈까요?', '나가기', '계속 그리기'));
        return true;
    }
    async function wsHome() {
        if (!(await leaveOk())) return;
        const c = WS.close; WS.close = null; if (c) c(); wsEnd(); home();
    }
    function wsWatch(src, gone) {                                            // 예전 화면이 스스로 닫히면 (저장 뒤 등) 작업대도 닫혀요
        WS.src = src; src.classList.add('tb-hide');
        WS.obs = new MutationObserver(() => { if (gone()) { WS.close = null; wsEnd(); home(); } });
        WS.obs.observe(src, { attributes: true, attributeFilter: ['style', 'class'] });
    }
    /* 🎨 그림판 (js/padpaint.js) : 레이어 · 픽셀 · 벡터 · 속지부터 (도련 11-13 · 다음에 떡메 · 마테 · 조각 · 모조지) */
    let wsTok = 0;
    async function wsPaint(k) {
        const tok = ++wsTok;                                                  // 🐞 임시보관을 찾는 동안 홈 → 다시 열기 · 두 번 누르기 = 마지막 것만 열어요 (도련 11-14 : 그림판이 두 벌 열려 위 막대가 겹쳤어요)
        const T = k === 'tk', TP = k === 'tape', SL = k === 'seal', PC = k === 'piece', PA = k === 'paper', NM = T ? '떡메' : TP ? '테이프' : SL ? '씰스티커' : PC ? '조각' : PA ? '모조지' : '속지';
        wsOpen(T ? '🧻 떡메모지 만들기' : TP ? '🎀 마스킹테이프 만들기' : SL ? '🏷️ 씰스티커 만들기' : PC ? '🧩 조각스티커 만들기' : PA ? '📄 모조지스티커 만들기' : '📃 속지 만들기', TP ? '한 칸을 그리면 쭉 이어져요 · 🖌️ 픽셀 · ✒️ 벡터' : PA ? '보이는 그대로 인쇄된 한 장 · 쓸 때 ✂️ 가위로 오려 붙여요' : PC ? '그린 모양대로 하얀 칼선 · ➕ 담기로 4개까지 · 한 봉투' : SL ? '떨어져 그린 그림 = 스티커 한 장씩 · 하얀 칼선 · 놓은 자리 그대로 시트' : '레이어 · 🖌️ 픽셀 그리기 · ✒️ 벡터 그리기', 'tb-paint', () => { if (window.ppClose) ppClose(); });
        WS.k = k;                                                             // 지금 그림판 종류 (나갈 때 묻기 · leaveOk · wsOpen 이 비운 뒤에)
        const ca = document.getElementById('canvasArea'), r = ca && ca.getBoundingClientRect(), H = Math.round(900 * (r && r.width > 50 ? r.height / r.width : 1.55));
        const go = draft => ppOpen({ kind: k, W: 900, H, bar: q('tbWs').querySelector('.shm-bar'), L: q('tbWsL'), C: q('tbWsC'), R: q('tbWsR'),
            bg: T ? '#fff6cf' : TP ? '#ffc6d6' : PA ? '#fdfaf2' : '#ffffff',   /* 📃 속지 기본 = 흰 종이 (도련 11-14 · 예전 = 다이어리 속지색) */ mk: T ? { bg: '#fff6cf', g: 'line', lc: '#f1d58a', gap: 40 } : TP ? { bg: '#ffc6d6', g: 'plain', lc: '#ffffff', gap: 24 } : { g: 'plain', lc: '#f6d5df', gap: 56 }, draft,
            done: () => { const c = WS.close; WS.close = null; if (c) c(); wsEnd(); home(); } });
        /* 💾 임시보관해 둔 작업 = 묻지 않고 바로 불러와요 (도련 12-18) */
        const DK = (window.PP_DRAFT_K || {})[k] || k;
        const d = await dwPick(DK, NM + ' 작업');   // 이 기기 것 = 바로 · 다른 기기 것 = 물어보고 (js/tempsave.js · 도련 12-27)
        if (tok !== wsTok || !q('tbWs').classList.contains('show')) return;
        go(d);
    }
    /* 🪑 소품 앱 (js/propmaker.js · 시안 120 · 도련 12-28) : ✅ 도안완성 → 책상에 놓으면 컴퓨터도 닫혀요 · dz = 📐 내 도안에서 연 소품 도안 */
    async function wsProp(dz) {
        let D = null;
        if (dz) {
            if (window.draftHas && await draftHas('소품') && !(await showAsk('🪑 만들던 소품이 임시보관돼 있어요.<br><span style="font-size:12px;color:#777;">이 도안을 열어 고치면 만들던 소품은 지워져요</span>', '도안 열기', '취소'))) return;
            try { D = await propDesignItem(dz); } catch (e) { console.warn('📐 소품 도안', e); }
            if (!D) { showMsg('⚠ 도안을 열지 못했어요.<br>인터넷을 확인한 뒤 다시 해 주세요.'); return; }
        }
        const tok = ++wsTok;
        wsOpen('🪑 소품 만들기', '', 'tb-paint tb-prop');
        WS.k = 'prop'; WS.close = () => propStop();
        const t = q('keepFiles'), l0 = t && t.content.querySelector('link[href^="css/propmaker.css"]');
        if (!q('pmCss')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'pmCss'; l.href = l0 ? l0.getAttribute('href') : 'css/propmaker.css'; await new Promise(r => { l.onload = l.onerror = r; document.head.appendChild(l); }); }
        const d = D || await dwPick('소품', '소품 작업');
        if (tok !== wsTok || WS.k !== 'prop' || !q('tbWs').classList.contains('show')) return;
        await propOpen({ draft: d, design: !!D, room: q('tbWs'), bar: q('tbWs').querySelector('.shm-bar'), L: q('tbWsL'), C: q('tbWsC'), R: q('tbWsR'),
            done: () => { const c = WS.close; WS.close = null; if (c) c(); wsEnd(); home(); closeTablet(); } });
        if (tok !== wsTok || WS.k !== 'prop') propStop();                     // 📦 코드를 읽는 동안 나갔어요
    }
    /* 📃 속지 · 🧻 떡메 = 예전 만들기 창 (js/leafmaker.js) 의 칸 */
    function wsLeaf(k) {
        if (k === 'tk') { if (window.openTteokMaker) openTteokMaker(); } else if (window.openLeafMaker) openLeafMaker();
        const m = q('leafMakeModal'); if (!m || m.style.display !== 'flex') return;
        const T = k === 'tk';
        wsOpen(T ? '🧻 떡메모지 만들기' : '📃 속지 만들기', T ? '사진 · 직접 그리기 · 종이 꾸미기 → 떡메 한 묶음' : '사진 · 직접 그리기 · 종이 꾸미기 → 속지 한 장', T ? 'lm-tk' : '', () => { if (typeof closeModal === 'function') closeModal('leafMakeModal'); });
        ['lmTabs', 'lmPhotoBox', 'lmDrawBox', 'lmMkBox'].forEach(id => wsMove(q(id), 'tbWsL'));
        wsMove(q('lmBox'), 'tbWsC');
        wsMove(m.querySelector('.lm-glue-box'), 'tbWsR'); wsMove(q('lmKeep'), 'tbWsR');
        wsWatch(m, () => m.style.display !== 'flex');
    }
    /* 🎀 마스킹테이프 = 예전 만들기 화면 (js/tapemaker.js) 의 칸 */
    function wsTape() {
        if (!window.openTapeMaker) return; openTapeMaker();
        const r = q('tpmRoom'); if (!r || !r.classList.contains('show')) return;
        wsOpen('🎀 마스킹테이프 만들기', '한 칸을 그리면 쭉 이어져요 · 내 사진 · 무늬', 'tb-tape', () => { if (window.closeTapeMaker) closeTapeMaker(); });
        wsMove(q('tpmTabs'), 'tbWsL'); wsMove(q('tpmPatOpts'), 'tbWsL'); wsMove(q('tpmPhotoOpts'), 'tbWsL');
        wsMove(r.querySelector('.tpm-top'), 'tbWsC'); wsMove(q('tpmDrawOpts'), 'tbWsC');
        wsMove(r.querySelector('button[onclick^="tpmFinish(false"]'), 'tbWsR');
        document.body.classList.remove('fc-lock');
        wsWatch(r, () => !r.classList.contains('show'));
    }

    /* ✏️ 🧩 📄 그림 앱 : 직접 그리기 + 📎 사진 (사진은 맨 아래 · 그 위에 그려요) · 화면 가득 작업대 */
    function drawApp(k) {
        const paper = k === 'paper', W = paper ? 600 : 640, H = paper ? 800 : 640;
        const D = { k, W, H, pen: PENS[0], size: SIZES[1], erase: false, photo: null, undo: [], dirty: false, down: null, pcs: [] };   // pcs = 🧩 담은 조각 (4개까지)
        const name = (APPS.find(a => a[0] === k) || [])[2];
        wsOpen(`${paper ? '📄' : '🧩'} ${name} 만들기`, paper ? '종이에 그리거나 📎 사진을 깔아요 · 종이 한 장 그대로 모조지가 돼요' : '그린 모양대로 하얀 칼선이 생겨요 · 📎 사진 위에 그려도 돼요', 'tb-draw', null);
        IP.D = D; IP.app = k;
        q('tbWsL').innerHTML = `<h4>✏️ 펜 색</h4><div class="ipd-pens">${PENS.map(c => `<button type="button" class="ipd-pen${c === D.pen ? ' on' : ''}" data-c="${c}" style="--c:${c}" aria-label="펜 색"></button>`).join('')}</div>
            <h4>굵기</h4><div class="shm-row">${SIZES.map(z => `<button type="button" class="ipd-sz${z === D.size ? ' on' : ''}" data-z="${z}" aria-label="굵기"><i style="width:${Math.max(4, z * .8)}px;height:${Math.max(4, z * .8)}px"></i></button>`).join('')}</div>
            <button type="button" class="shm-src ipd-er" data-a="erase"><i>🧽</i>지우개</button>
            <h4>사진</h4><button type="button" class="shm-src" data-a="photo"><i>📎</i>사진 불러오기</button>
            <p class="shm-hint">${paper ? '사진은 종이 가득 깔려요 · 그 위에 그려요' : '사진은 가운데에 놓여요 · 그 위에 그려요'}</p>`;
        q('tbWsC').innerHTML = `<div class="ipd-cv${paper ? ' paper' : ''}" id="ipdCv" style="aspect-ratio:${W}/${H}"><canvas id="ipdPh" width="${W}" height="${H}"></canvas><canvas id="ipdInk" width="${W}" height="${H}"></canvas></div><input type="file" accept="image/*" id="ipdFile" hidden>`;
        q('tbWsR').innerHTML = `<h4>고치기</h4><div class="shm-two"><button type="button" class="shm-b" data-a="undo">↩ 되돌리기</button><button type="button" class="shm-b" data-a="clear">🗑 다 지우기</button></div>
            ${paper ? '' : `<h4>🧩 담은 조각 <em id="ipdPcN">0 / 4</em></h4><div class="ipd-pcs" id="ipdPcs"></div><button type="button" class="shm-b" data-a="pc">➕ 이 조각 담기</button>`}
            <p class="shm-hint">${paper ? '📄 ✅ 완성 = 📐 내 도안 · 🖨 프린터에서 뽑으면 🗄️ 서랍에 한 장' : '🧩 조각을 1~4개 담아요 · 🖨 프린터에서 뽑으면 늘 4조각 한 봉투 (1개 = 같은 조각 4개)'}</p>
            <button type="button" class="shm-go ipd-go" data-a="make">✅ 완성</button>`;
        const L = q('tbWsL'), R = q('tbWsR');
        L.addEventListener('click', e => {
            const p = e.target.closest('.ipd-pen'), z = e.target.closest('.ipd-sz'), a = e.target.closest('[data-a]');
            if (p) { D.pen = p.dataset.c; D.erase = false; }
            if (z) D.size = +z.dataset.z;
            if (a && a.dataset.a === 'erase') D.erase = !D.erase;
            if (a && a.dataset.a === 'photo') { q('ipdFile').click(); return; }
            L.querySelectorAll('.ipd-pen').forEach(b => b.classList.toggle('on', !D.erase && b.dataset.c === D.pen));
            L.querySelectorAll('.ipd-sz').forEach(b => b.classList.toggle('on', +b.dataset.z === D.size));
            L.querySelector('.ipd-er').classList.toggle('on', D.erase);
        });
        R.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
        q('ipdFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) loadPhoto(f); });
        if (paper) { const x = q('ipdPh').getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
        const ink = q('ipdInk');
        ink.addEventListener('pointerdown', down); ink.addEventListener('pointermove', move);
        ink.addEventListener('pointerup', up); ink.addEventListener('pointercancel', up);
    }
    const pt = e => { const c = q('ipdInk'), r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    function snap() { const D = IP.D, c = q('ipdInk'); D.undo.push(c.getContext('2d').getImageData(0, 0, c.width, c.height)); if (D.undo.length > 25) D.undo.shift(); }
    function stroke(a, b) {
        const D = IP.D, x = q('ipdInk').getContext('2d');
        x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = D.erase ? D.size * 2.2 : D.size;
        x.globalCompositeOperation = D.erase ? 'destination-out' : 'source-over'; x.strokeStyle = D.pen;
        x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + .01, b[1]); x.stroke(); x.restore();
    }
    function down(e) {
        const D = IP.D; if (!D || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (er) {}
        snap(); const p = pt(e); D.down = { id: e.pointerId, last: p }; stroke(p, p); D.dirty = true;
    }
    function move(e) { const D = IP.D; if (!D || !D.down || D.down.id !== e.pointerId) return; const p = pt(e); stroke(D.down.last, p); D.down.last = p; }
    function up(e) { const D = IP.D; if (D && D.down && D.down.id === e.pointerId) D.down = null; }
    function loadPhoto(f) {
        const D = IP.D; if (!D) return;
        const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => {
            const c = q('ipdPh'), x = c.getContext('2d'), W = c.width, H = c.height;
            x.clearRect(0, 0, W, H); if (D.k === 'paper') { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
            const k = D.k === 'paper' ? Math.max(W / im.width, H / im.height) : Math.min(W * .9 / im.width, H * .9 / im.height);   // 📄 종이 가득 · 🧩 조금 작게 가운데
            const w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
            D.photo = true; D.dirty = true; URL.revokeObjectURL(u);
        };
        im.onerror = () => { URL.revokeObjectURL(u); if (window.showMsg) showMsg('사진을 열지 못했어요.'); };
        im.src = u;
    }
    async function act(a) {
        const D = IP.D; if (!D) return;
        if (a === 'undo') { const s = D.undo.pop(); if (s) q('ipdInk').getContext('2d').putImageData(s, 0, 0); return; }
        if (a === 'clear') {
            snap(); const c = q('ipdInk'); c.getContext('2d').clearRect(0, 0, c.width, c.height);
            const p = q('ipdPh'), x = p.getContext('2d'); x.clearRect(0, 0, p.width, p.height); if (D.k === 'paper') { x.fillStyle = '#fff'; x.fillRect(0, 0, p.width, p.height); }
            D.photo = false; D.dirty = false; return;
        }
        if (a === 'pc') return pcAdd();
        if (a === 'make') make();
    }
    /* 한 장으로 합치기 (사진 + 그림) */
    function flat() { const D = IP.D, c = document.createElement('canvas'); c.width = D.W; c.height = D.H; const x = c.getContext('2d'); x.drawImage(q('ipdPh'), 0, 0); x.drawImage(q('ipdInk'), 0, 0); return c; }
    function trim(c, pad) {                                                  // 투명한 가장자리 잘라내기 (pad = 둘레 여백)
        const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
        for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 10) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return null;
        const o = document.createElement('canvas'); o.width = x1 - x0 + 1 + pad * 2; o.height = y1 - y0 + 1 + pad * 2;
        o.getContext('2d').drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, pad, pad, x1 - x0 + 1, y1 - y0 + 1); return o;
    }
    function dieCut(c) {                                                     // 🧩 그린 모양대로 하얀 칼선 (모양을 둘레로 하얗게 넓혀요)
        const R = 14, t = trim(c, R + 2); if (!t) return null;
        const sil = document.createElement('canvas'); sil.width = t.width; sil.height = t.height;
        const sx = sil.getContext('2d'); sx.drawImage(t, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, t.width, t.height);
        const o = document.createElement('canvas'); o.width = t.width; o.height = t.height; const x = o.getContext('2d');
        for (let a = 0; a < 32; a++) { const g = a / 32 * Math.PI * 2; for (const r of [R, R * .6]) x.drawImage(sil, Math.cos(g) * r, Math.sin(g) * r); }
        x.drawImage(sil, 0, 0); x.drawImage(t, 0, 0);
        const k = Math.min(1, 300 / Math.max(o.width, o.height));             // 스티커 한 장 크기 (다른 만들기와 같은 정도)
        if (k >= 1) return o;
        const s = document.createElement('canvas'); s.width = Math.round(o.width * k); s.height = Math.round(o.height * k);
        s.getContext('2d').drawImage(o, 0, 0, s.width, s.height); return s;
    }
    /* 🧩 조각 담기 : 지금 그린 조각을 칼선째 담고 종이를 비워요 (한 도안에 4개까지 · 도련 11-14) */
    function pcAdd() {
        const D = IP.D; if (!D || D.k !== 'piece') return;
        if (D.pcs.length >= 4) { if (window.showMsg) showMsg('🧩 조각은 4개까지 담을 수 있어요.<br><span style="font-size:12px;color:#777;">✅ 완성을 눌러 도안으로 저장해요.</span>'); return; }
        if (!D.dirty) { if (window.showMsg) showMsg('먼저 조각을 그려 주세요.'); return; }
        const c = dieCut(flat()); if (!c) { if (window.showMsg) showMsg('그린 그림이 없어요.'); return; }
        D.pcs.push(window.cvSmall ? cvSmall(c) : c.toDataURL('image/png'));
        act('clear'); pcPaint();
    }
    function pcPaint() {
        const D = IP.D, box = q('ipdPcs'), n = q('ipdPcN'); if (!D || !box) return;
        box.innerHTML = D.pcs.map((u, i) => `<button type="button" class="ipd-pc" data-i="${i}" title="빼기"><img src="${u}" alt=""><b>✕</b></button>`).join('') || '<span class="shm-hint">아직 없어요</span>';
        box.querySelectorAll('.ipd-pc').forEach(b => b.onclick = () => { D.pcs.splice(+b.dataset.i, 1); pcPaint(); });
        if (n) n.textContent = `${D.pcs.length} / 4`;
    }
    async function make() {
        const D = IP.D; if (!D || D.saving) return;
        if (D.k === 'piece' && D.pcs.length && !D.dirty) { D.dirty = 'pcs'; }
        if (!D.dirty) { if (window.showMsg) showMsg(D.k === 'paper' ? '종이에 그리거나 📎 사진을 깔아 주세요.' : '먼저 그림을 그리거나 📎 사진을 넣어 주세요.'); return; }
        if (window.dkTrialNoSave && dkTrialNoSave()) return;                 // 🏪 샵 적용해보기 = 만들어 보기만
        if (!window.smAdd) { if (window.comingSoon) comingSoon('📱 태블릿 만들기'); return; }
        D.saving = true; const b = q('tbWsR') && q('tbWsR').querySelector('.ipd-go'); if (b) { b.disabled = true; b.textContent = '💾 만드는 중…'; }
        try {
            let r;
            if (D.k === 'piece') {
                const L = D.pcs.slice();
                if (D.dirty !== 'pcs' && L.length < 4) { const c = dieCut(flat()); if (c) L.push(window.cvSmall ? cvSmall(c) : c.toDataURL('image/png')); }   // 그리던 것도 같이
                if (!L.length) { if (window.showMsg) showMsg('그린 그림이 없어요.'); return; }
                r = await smAdd(L, 'piece');
            } else {
                const c = flat(), k = Math.min(1, 480 / Math.max(c.width, c.height)), s = document.createElement('canvas');
                s.width = Math.round(c.width * k); s.height = Math.round(c.height * k); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
                const src = window.cvSmall ? cvSmall(s) : s.toDataURL('image/png');
                const o = window.smPaperSheet ? await smPaperSheet([src]) : (window.pmMakeSheet ? [await pmMakeSheet([src])] : null); if (!o) return;
                r = await smAdd(o[0], 'paper');
            }
            if (window.smAddMsg) smAddMsg(r, D.k, false);
            if (r === 'ok') { D.dirty = false; D.pcs = []; act('clear'); pcPaint(); }
        } finally { D.saving = false; if (b && b.isConnected) { b.disabled = false; b.textContent = '✅ 완성'; } }
    }
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || !IP.on || document.querySelector('#customAlertModal[style*="flex"]')) return;
        if (q('tbWs') && q('tbWs').classList.contains('show')) { wsHome(); return; }   // 작업대 → 홈
        if (!document.querySelector('.modal[style*="flex"]') && !document.querySelector('.smk-room.show, .shm-room.show')) closeTablet();
    });
    window.openTablet = openTablet; window.closeTablet = closeTablet; window.tabletOn = () => IP.on;
    window.tbDieCut = c => dieCut(c);   // ✏️ 그린 그림 → 하얀 칼선 (🏷️ 씰 시트 꾸미기 그리기도 · js/sheetmaker.js)
    Object.defineProperty(window, 'tbDesignOnly', { get: () => !!IP.on, configurable: true });   // 📐 태블릿에서 만든 것 = 도안만 (js/own.js ownAdd · 🖨 프린터에서 뽑아요 · 도련 11-14)
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['tablet'] = true;
