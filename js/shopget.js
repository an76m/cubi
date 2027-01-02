/* 말랑달콤 다이어리 - js/shopget.js
   🛍 기본상품점 받기 : 확대 · 하트 계산 · 봉투
   쓰는 부품 : basket · shop · heart · shopscene · abbook · app · own */

    /* 🔍 확대 : 그 스티커 전체 모습 + 아래 🧺 받기 (기본상품점 창 안에 겹쳐 떠요 · 창이 하나라는 규칙 그대로) */
    const SH_USE = /^(?:desk|dskin|gd|pnote|pbinder|refill|dycase)$/;           // 써 보는 창이 열리는 것
    function shZoom(i) { const x = bkSH.items[i]; if (!x) return; if (SH_USE.test(x.look) || x.tool) shopOpen(() => { if (bkSH.items[i] === x) shZoomGo(i); }); else shZoomGo(i); }   // 💾 내 것을 먼저 저장하고 열어요 (js/trylock.js)
    function shZoomGo(i) {
        const x = bkSH.items[i], z = bkBq('shZoom'); if (!x || !z) return;
        if ((x.look === 'desk' || x.look === 'dskin') && deskTrial(x.sid || x.id)) return;   // 🪑 소품 · 🎀 악세사리 · 🧱 🪵 = 빈 책상에 놓고 진짜 그대로 써 봐요 (js/desktry.js)
        if (x.look === 'gd' && x.gid && window.gdTry && gdTry(x.gid)) return;
        if (['pnote', 'pbinder', 'refill', 'dycase'].includes(x.look) && deskTrial(x.pid || x.rid || x.kid)) return;   // 📖 노트 · 바인더 · 내지 · 투명커버 = 진짜 다이어리 그대로 펼쳐 봐요 (js/desktry.js)
        { const ts = x.tool && shTrySpec(x); if (ts && window.bookTry && bookTry(ts)) return; }   // 📒 🤍 = 책상에 띄운 책과 같은 책 엔진   // 📖 펼쳐보기 = 받아서 책상에서 펼친 모습 그대로 (도련 11-25 · 다이어리 · 노트 · 바인더 · 내지 · 📒 🤍)   // ✏️ 문구 사용해보기 = 가상 연습장 (도련 11-12 · js/gdtry.js · 저장 없음 · 닫으면 사라져요)
        bkSH.zoom = i;
        let pick = '';
        /* 📒 🤍 정리 도구 = 종류를 고르지 않아요 (도련 11-08 · 받아서 스티커 창에서 📥 불러와요) */
        z.innerHTML = `<div class="sh-zcard"><div class="sh-zlook k-${bkEsc(bkSH.kind)}">${shLook(x, true)}</div><small class="sh-cnt">${bkEsc(x.cnt || '')}</small>${x.desc ? `<small class="sh-desc">${bkEsc(x.desc)}</small>` : ''}${pick}`
            + `<div class="sh-zbtns"><button type="button" class="sh-take sh-zoombtn sh-zclose" onclick="shZoomOff()">닫기</button><button type="button" class="sh-take sh-zget" onclick="shTake(this)">${shBuyText(x)}</button></div></div>`;
        z.hidden = false;
        z.onclick = e => { if (e.target === z) shZoomOff(); };                // 닫기 = [닫기] 버튼 (도련 11-04) 또는 확대 밖을 톡
    }
    const shInto = () => bkSH.kind;                                             // 받은 것이 들어간 바구니
    const shInShop = () => !!(window.shopBagOn && shopBagOn());               // 🏪 가게 안 = 🛍️ 봉투 (PC · 아이패드 · 📱 폰 가게는 바로 서랍)
    const shGotText = () => shInShop() ? '🛍️ 봉투에 담았어요' : '보관함 확인';   // 받은 뒤 버튼 (연녹색) · 가게 안 = 봉투에 담겼다는 표시만 (누르면 '내 방에서 봉투를 열어요' · 도련 10-30 : 봉투 → 책상 → 소품에 넣는 과정을 겪게) · 폰(가게 없음) = 예전처럼 보관함으로
    /* 🎁 문구 · 책상 소품 받기 (도련 10-27) : 문구는 이미 있으면 알려만 · 소품은 이미 있으면 물어보고 하나 더 → true = 받았어요 */
    /* 🛍️ 받기가 다 끝나면 쇼핑백 (도련 10-29) : 받는 중인 개수를 세다가 0 이 되는 순간 한 번 · 하나라도 받았으면
       - 이어서 여러 개 = 마지막이 끝날 때 한 번 · 샵 창을 닫았거나 책상이 보여도 화면 맨 위에 떠요 · 실패해도 숫자는 내려요 */
    const bkBAG = { n: 0, ok: 0 };
    const bagStart = () => { bkBAG.n++; };
    function bagNote(x, k, al, sid) {                                        // sid = 받은 스티커 종이 id (봉투에서 꺼낼 때까지 바구니에 안 보여요 · js/desk.js deskBagHold)                                             // 🛍️ 가게 안에서 받은 것 = 봉투에 (내 방으로 돌아가면 책상 위 봉투 · js/desk.js deskBagAdd)
        if (!(window.shopBagOn && shopBagOn())) return;                        // 📱 폰 가게 = 봉투 없이 바로 서랍
        const o = { k, n: String(x.name || x.cnt || BK_KINDS[k] || '').slice(0, 30) };
        if (al) o.n = String(x.name || '').slice(0, 30);   // 📒 🤍 정리 도구 = 그 상품 이름           // 📒 🤍 정리 도구 = 그 이름 (예전엔 '속지 10장 …' · 씰스티커로 보였어요 · 도련 10-30)
        if (x.look === 'dskin') { o.ds = x.sec === 'wallpaper' ? 'wall' : 'top'; o.n = String(x.name || '').slice(0, 30); }   // 🧱 벽지 · 🪵 책상 (책상 소품이 아니에요)
        if (al && window.abLastGiven && Date.now() - abLastGiven.t < 8000) o.b = abLastGiven.id;   // 📒 🤍 = 그 책 (책상에 끌어 놓으면 그 자리)
        if (k === 'tool' && window.dyLastGiven && Date.now() - dyLastGiven.t < 8000) { if (dyLastGiven.m) { o.m = dyLastGiven.id; if (x.look === 'dycase') o.ck = x.kid; } else o.b = dyLastGiven.id; }   // 🧩 바인더 재료 = m (꺼낼 때까지 조립 바구니에 없어요 · 도련 11-11)   // 📔 새 다이어리 = 그 권 (책상에 끌어 놓으면 그 자리 · js/desk.js dkvPlace)
        if (sid) o.s = [sid];
        if (k === 'gd' && x.gid) o.gid = x.gid;                                 // ✏️ 문구 · 필기구 = 그 디자인 (봉투에서 꺼낼 때까지 문구함 · 펜꽂이에 없어요)
        { const L = x.look === 'dskin' ? window.dsLastGiven : k === 'desk' ? window.deskLastGiven : null; if (L && L.u && Date.now() - L.t < 8000) o.u = L.u; }   // 🪑 🧱 🪵 = 그 하나 (📦 소품함에 없어요)
        if (k === 'desk' && x.id) o.id = x.id; if (k === 'desk' && x.src && !String(x.src).startsWith('data:')) o.src = x.src; if (al) o.al = 1;
        if (k !== 'gd' && k !== 'desk') { const lk = shLookKeep(x); if (lk) o.lk = lk; }   // 🛍️ 봉투 카드 = 산 모습 그대로 (도련 11-03 · 샵 진열 그림과 같은 것 · js/desk.js dkKindIc)
        (window.SHOP_BAG = window.SHOP_BAG || []).push(o);
    }
    /* 🛍️ 봉투 카드에 남길 '산 모습' (샵 shLook 에 필요한 것만 · 그림은 서버 주소라 작아요 · data 그림은 빼요) */
    function shLookKeep(x) {
        if (!x || !x.look) return null;
        const o = {}, url = u => typeof u === 'string' && !/^data:/.test(u);
        ['look', 'g', 'sid', 'pid', 'dc', 'yr', 'c', 'inf', 'two', 'ar'].forEach(k => { if (x[k] != null && typeof x[k] !== 'object') o[k] = x[k]; });
        if (Array.isArray(x.lb)) o.lb = x.lb.map(String).slice(0, 2);   // 📃 이름표 두 줄
        if (x.pv && url(x.pv.u)) o.pv = { u: x.pv.u, w: x.pv.w, h: x.pv.h, y: x.pv.y, H: x.pv.H };   // 🖼️ 묶음 미리보기 한 장
        const th = (x.thumbs || []).filter(url);
        if (th.length) { if (x.L && th.length <= 24 && !o.pv) { o.L = x.L; o.thumbs = th; } else o.thumbs = th.slice(0, 9); }
        if (!o.pv && !o.thumbs && !['binder', 'relbook', 'dskin', 'bg'].includes(o.look)) return null;   // 그릴 것이 없으면 = 예전 아이콘
        return o;
    }
 window.shLookKeep = shLookKeep; window.shLookMini = lk => { try { return lk && lk.look ? shLook(lk) : ''; } catch (e) { return ''; } };
    function bagEnd(ok) {
        bkBAG.n = Math.max(0, bkBAG.n - 1); if (ok) bkBAG.ok++;
        if (bkBAG.n || !bkBAG.ok) { if (!bkBAG.n) bkBAG.ok = 0; return; }
        bkBAG.ok = 0; bagShow();
    }
    const BAG_SVG = `<svg viewBox="0 0 260 290" aria-hidden="true"><g stroke="#5f1a2c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M104 78 C98 8 162 8 156 78" fill="none" stroke="#7a5128" stroke-width="6.5"/><path d="M104 78 C98 8 162 8 156 78" fill="none" stroke="#c99556" stroke-width="3.2"/>
<path d="M62 84 C56 140 48 214 50 252 Q51 271 72 272 H188 Q209 271 210 252 C212 214 204 140 198 84 Z" fill="#9a2236"/>
<path d="M74 108 C70 170 66 220 68 262" fill="none" stroke="#84192d" stroke-width="2.2"/><path d="M186 108 C190 170 194 220 192 262" fill="none" stroke="#84192d" stroke-width="2.2"/><path d="M60 240 Q130 250 200 240" fill="none" stroke="#84192d" stroke-width="2"/>
<path d="M62 64 Q96 60 130 62 Q164 60 198 64 L199 92 Q182 98 164 94 Q147 100 130 95 Q113 100 96 94 Q78 98 61 92 Z" fill="#84192d"/>
<path d="M64 70 Q130 64 196 70" fill="none" stroke-width="1.6" stroke="#b03a4e"/><circle cx="104" cy="78" r="3.5" fill="#c99556" stroke-width="2"/><circle cx="156" cy="78" r="3.5" fill="#c99556" stroke-width="2"/>
<path d="M96 120 Q130 117 164 120 L166 206 Q130 209 94 206 Z" fill="#fff6e8"/>
<g transform="translate(130 138) scale(.9)"><path d="M-3 3 L-13 30 L-6 26 L-3 33 L2 6 Z" fill="#ff8fb4"/><path d="M3 3 L14 29 L7 26 L4 32 L-1 6 Z" fill="#ff8fb4"/><path d="M0 0 C-11 -17 -31 -13 -27 0 C-24 9 -8 6 0 0 Z" fill="#ffb3c9"/><path d="M0 0 C11 -17 31 -13 27 0 C24 9 8 6 0 0 Z" fill="#ffb3c9"/><rect x="-6" y="-6" width="12" height="11" rx="4" fill="#ff8fb4"/></g>
<text x="130" y="182" text-anchor="middle" font-size="13" font-weight="800" fill="#9a2236" stroke="none" letter-spacing="2">말랑달콤</text><path d="M108 192 H152" fill="none" stroke="#9a2236" stroke-width="1.4" stroke-dasharray="3 3"/></g></svg>`;
    function bagShow() {
        let el = bkBq('shBag');
        if (!el) { el = document.createElement('div'); el.id = 'shBag'; el.className = 'sh-bag'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.onclick = () => bagHide(); document.body.appendChild(el); }
        el.innerHTML = '<i class="sh-bag-in">' + BAG_SVG + '</i><b class="sh-bag-msg">상품을 담았어요</b>';   // 봉투 + 아래 한 줄 (도련 10-29 · 흰 창 없이)
        el.classList.remove('bye'); rePop(el, 'on');
        clearTimeout(bkBAG.t); bkBAG.t = setTimeout(bagHide, 1200);   // 보이는 시간 = 1.2초 + 사라지기 0.3초 = 1.5초 (도련 12-06 · 예전 2.5초)
        if (window.sndBag) sndBag();                                         // 🔔 띠링~ (설정에서 소리를 끄면 조용히)
    }
    function bagHide() { const el = bkBq('shBag'); if (!el || !el.classList.contains('on')) return; el.classList.add('bye'); clearTimeout(bkBAG.t); bkBAG.t = setTimeout(() => el.classList.remove('on', 'bye'), 320); }
    window.bagBusy = () => bkBAG.n > 0 || !!(bkBq('shBag') && bkBq('shBag').classList.contains('on'));   // 🛍️ 받는 중 · 봉투 안내가 떠 있는 중 (🚪 내 방으로 못 가요 · js/shopscene.js)
    /* 🔒 받기는 하나씩 (도련 12-07 '여러 개를 한꺼번에 누르고 창을 닫고 … 데이터가 꼬일 것 같아요') : 앞의 받기가 끝나야 다음 받기 · 받는 동안 화면 고정 (gaugeWait lock) */
    let SH_RX = Promise.resolve();
    const shOne = job => { const run = SH_RX.then(job, job); SH_RX = run.catch(() => {}); return run; };
    /* 💗 하트로 사기 (도련 12-08 · js/heart.js) : 먼저 하트를 빼고 (영수증) → 받기 → 안 되면 돌려줘요 · 모자라면 안내만 */
    async function shPay(x) {
        if (!x.hp) return { tid: '' };
        if (!window.heartSpend) { showMsg('💗 하트를 준비하고 있어요. 잠시 후 다시 해 주세요.'); return null; }
        const r = await heartSpend(x.hp, `${bkSH.kind}:${x.name || x.cnt || ''}`);
        if (!r || !r.ok) { showMsg(window.heartErrText ? heartErrText(r) : '⚠ 하트를 쓰지 못했어요.'); return null; }
        return r;
    }
    const shUnpay = p => { if (p && p.tid && window.heartRefund) heartRefund(p.tid); };
    /* 💗 하트 계산기 (js/heart.js heartAsk · 도련 12-08) : 값이 있는 상품 = 살 때마다 · 떠 있는 동안 미리 받기 (shPre) · true = ❤확인 */
    const shAsk = (x, pre) => !x.hp || !window.heartAsk ? Promise.resolve(true) : heartAsk(x.hp, x.name || x.cnt || '', pre);
    /* ⏬ 미리 받기 (도련 12-08 '계산기가 뜨는 순간 뒤에서 받아 두고 · 취소 = 버리고 · 확인 = 드라이브로') : take() = 그림을 받아 종이 정보로만 (메모리 · 드라이브에 안 써요) → 확인하면 ownTake */
    function shPre(x) {
        if (!x.hp || !x.take || x.def || x.tool) return null;
        const p = Promise.resolve().then(() => x.take()); p.catch(() => {});   // 취소하면 아무도 안 기다려요 (그냥 버려요)
        return p;
    }
    function shGive(x) {
        return shAsk(x).then(go => !go ? false : shGive1(x));
    }
    function shGive1(x) {
        return shOne(async () => {
            const pay = await shPay(x); if (!pay) return false;
            bagStart(); let ok = false; const g = gaugeWait('🧺 받고 있어요', '', {});
            try { ok = await shGive0(x); return ok; } finally { g.close(); bagEnd(ok); if (!ok) shUnpay(pay); }   // 💗 못 받았거나 취소 = 돌려줘요
        });
    }
    async function shGive0(x) {
        let r = await x.give(false);
        if (r === 'have' && bkSH.kind === 'tool') { showMsg(`📔 ${x.name}는 이미 받았어요.<br><small>📒 다이어리 → 📔 다이어리 보관소에 있어요</small>`); return false; }
        if (r === 'have') {
            const j = josaOf(x.name, '이', '가');
            if (!await showAsk(`${bkSH.kind === 'gd' ? '✏️' : '🪑'} ${x.name}${j} 이미 있어요.<br>하나 더 받을까요?`, '하나 더 받기', '취소')) return false;   // ✏️ 문구도 같은 것을 또 (도련 11-07)
            r = await x.give(true);
        }
        if (r === 'no') return false;                                         // 🧥 맞는 노트가 없어서 그만뒀어요
        if (r !== 'ok') { showMsg('⚠ 받지 못했어요.'); return false; }
        buzz(10);
        return true;
    }
    function shGoSee(k, album) {                                            // 받은 것 보러 : 그 종류 서랍 (정리 도구는 📒 스티커첩 탭)
        if (shInShop()) { showMsg('🛍️ 봉투에 담았어요!<br><span style="font-size:12px;color:#777;">🚪 내 방으로 돌아가 책상 위 봉투를 열어 보세요.</span>'); return; }   // 가게 안에서는 바로 가지 않아요 (도련 10-30)
        if (window.shopSceneOn && shopSceneOn()) shopSceneClose(true);      // 🏪 가게에서 나와서 (바로)
        if (k === 'tool' && bkSH.cat === 'dyk' && window.ckOpen) { shZoomOff(); closeModal('shelfKindModal'); if (!UI.desk()) ckOpen(); return; }   // 🧥
        if (k === 'tool') { shZoomOff(); closeModal('shelfKindModal'); if (window.dyOpen) dyOpen('다이어리'); return; }   // 📔 다이어리 보관소
        if (k === 'stool') { shZoomOff(); closeModal('shelfKindModal'); return; }   // 📒 🤍 받은 스티커첩 = 책상 위에 (도련 11-08)
        if (k === 'bg') { shZoomOff(); closeModal('shelfKindModal'); if (typeof openPatternList === 'function') openPatternList('free'); return; }   // 🌈 배경지 보관함
        if (k === 'gd' || k === 'desk') { shZoomOff(); closeModal('shelfKindModal'); if (k === 'gd' && window.openGdCab) openGdCab(); if (k === 'desk' && window.deskBoxOpen) deskBoxOpen(); return; }   // ✏️ 문구함 · 📦 소품 보관함
        shZoomOff(); closeModal('shelfKindModal');
        bkOpenKind(k);
        if (album) { bkB.view = 'album'; bkView('album'); }
    }
    window.SH_SET_CAT = (k, c) => { bkSH.wantCat = { k, c }; };             // 📔 다이어리 받으러 갈 때 그 칸부터 (js/dyshop.js)
    function shZoomOff() { const z = bkBq('shZoom'); if (z) { z.hidden = true; z.innerHTML = ''; } bkSH.zoom = -1; if (bkSH.redraw) { bkSH.redraw = false; shDraw(bkSH.kind); } }
    /* 🧺 받기 하나 = 카드 · 확대 같은 코드 (도련 11-16 : 📒 🤍 정리 도구도 카드에서 바로) → { real (실제로 들어간 바구니), sid (그 종이) } */
    async function shGetOne(x, into, pre) {
        let real = into, sid = null;                                          // 🛍️ 봉투 = 실제로 들어간 바구니 (도련 11-01) · 봉투 카드가 이 종이를 기억해요
        if (x.tool) { if (!window.ownAlbum) throw new Error('ready'); await abTakeTool(x.tool, x.pid); }   // 📒 🤍 정리 도구 = 📥 받은 목록 (종류 없이 · 도련 11-08)
        else if (x.def) { sid = await ownTake(x.def); real = bkKindOf(x.def); }
        else { const r = await (pre || x.take()); if (r && typeof r === 'object') { sid = await ownTake(r); real = bkKindOf(r); } else if (typeof r === 'string') sid = r; }   // take() : 새 종이 id(씰) 또는 종이 정보
        return { real, sid };
    }
    const shIntoOf = x => x.tool ? 'stool' : shInto();                       // 📒 🤍 정리 도구 = 책상 위 (shGoSee 'stool')
    /* 🧺 받기 하나 (도련 11-24 '복사된 기능은 하나로' · 카드 shQuick · 확대 shTake 가 같이) : 로그인 확인 → '받는 중…' → 🛍️ 봉투 → 받기 → 됐으면 ok() (버튼 · 글 바꾸기는 부르는 쪽) · 못 받으면 버튼 되돌리고 알림 */
    async function shReceive(x, into, btn, ok) {
        if (!window.ownTake || !ownMode()) { showMsg('🔐 구글 계정으로 로그인하거나<br>🏠 로그인 없이 다꾸할 때 스티커를 받을 수 있어요.'); return; }
        const pre = shPre(x);
        btn.disabled = true;
        if (!await shAsk(x, pre)) { btn.disabled = false; return; }                // 💗 취소 = 미리 받은 것은 버려요
        btn.classList.add('busy'); btn.textContent = '받는 중…';
        return shOne(() => shReceive0(x, into, btn, ok, pre));
    }
    async function shReceive0(x, into, btn, ok, pre) {
        if (shopTryOn()) ['deskTrialEnd', 'gdTryOff', 'bookTryOff'].forEach(f => { try { if (window[f]) window[f](); } catch (e) { console.warn(f, e); } });   // 🏪 받기 = 진짜 · 열린 시연 창부터 닫아요 (시연 중엔 저장이 막혀 있어요 · js/util.js)
        const pay = await shPay(x); if (!pay) { btn.classList.remove('busy'); btn.innerHTML = shBuyText(x); btn.disabled = false; return; }   // 💗 하트 먼저
        bagStart(); let bagOk = false; const g = gaugeWait('🧺 받고 있어요', '', {});   // ⏳ 가운데 게이지 (js/util.js · 도련 11-30) · 🔒 받는 동안 화면 고정 (12-07)
        try {
            const { real, sid } = await shGetOne(x, into, pre);
            bagOk = true; bagNote(x, real, x.tool, sid);
            buzz(10);
            ok();
        } catch (e) {
            console.warn(e);
            btn.classList.remove('busy'); btn.innerHTML = shBuyText(x); btn.disabled = false;
            shUnpay(pay);                                                         // 💗 못 받았어요 = 돌려줘요
            showMsg('⚠ 스티커를 받지 못했어요.<br>' + (window.ownErrText ? ownErrText(e) : ''));
        } finally { g.close(); bagEnd(bagOk); }
    }
    /* 🧺 카드에서 바로 받기 (확대 없이 · 도련 10-26) : 받으면 버튼이 초록 '보관함 확인' (📒 🤍 정리 도구도 · 도련 11-16) */
    async function shQuick(i, btn) {
        const x = bkSH.items[i]; if (!x || btn.disabled) return;
        const k0 = bkSH.kind, into = shIntoOf(x), got = bkSH.got || (bkSH.got = new Set());   // 🛍️ 누른 순간의 종류 (받는 동안 다른 매대로 가도 봉투 · 바구니가 바뀌지 않게 · 도련 11-01)
        if (x.give) {
            if (!await shGive(x)) return; bagNote(x, k0);
            btn.classList.add('got'); btn.textContent = shGotText(x); btn.onclick = () => shGoSee(k0, 0);
            got.add(i); return;
        }
        await shReceive(x, into, btn, () => {
            btn.classList.remove('busy'); btn.classList.add('got'); btn.textContent = shGotText(); btn.disabled = false; btn.onclick = () => shGoSee(into, 0);   // 초록 버튼 = 그 바구니로 바로 (도련 10-26)
            got.add(i);                                                          // 창을 닫았다 열면 다시 받기
        });
    }
    async function shTake(btn) {
        const zi = bkSH.zoom, x = bkSH.items[zi]; if (!x || btn.disabled) return;
        const k = bkSH.kind, into = shIntoOf(x), got = bkSH.got || (bkSH.got = new Set()), here = () => bkSH.kind === k && bkSH.zoom === zi;   // 🛍️ 누른 순간의 종류 (도련 11-01)
        if (x.give) {
            if (!await shGive(x)) return; bagNote(x, k);
            got.add(zi); if (here()) bkSH.redraw = true;
            const box = btn.closest('.sh-zbtns');
            const nm = k === 'gd' ? '🗄️ 문구함' : k === 'tool' ? (['pgb', 'pgr'].includes(x.cat) ? '🧩 바인더 재료 (책상 오른쪽 위 메뉴 → 🧩 바인더 조립)' : x.cat === 'dyk' ? (UI.desk() ? '🛍️ 봉투' : '🧥 커버 보관함 (📒 다이어리 → 🧥 커버 보관함)') : '📔 다이어리 보관소') : k === 'bg' ? '🌈 배경지' : '📦 소품 보관함';
            if (box) box.outerHTML = `<div class="sh-got"><b>✓ 받았어요!</b><small>${shInShop() ? '봉투에 담았어요 · 내 방에서 꺼내요' : nm + '에 넣었어요'}</small></div>`
                + `<div class="sh-zbtns"><button type="button" class="sh-take sh-zget got" onclick="shGoSee('${k}', 0)">${shGotText()}</button></div>`;
            return;
        }
        await shReceive(x, into, btn, () => {
            /* 받았어요 → 이 창에서는 더 못 받아요 : 🗄️ 받은 것 보러 가기 · 닫기 중에 골라요 (닫았다 다시 열면 또 받을 수 있어요 · 도련 10-25) */
            got.add(zi); if (here()) bkSH.redraw = true;                           // 확대에서 받아도 카드 버튼은 초록
            const box = btn.closest('.sh-zbtns');
            const where = x.tool ? '📔 책상' : `✨ 스티커 · ${bkEsc(BK_KINDS[into] || '')} 서랍`;
            if (box) box.outerHTML = `<div class="sh-got"><b>✓ 받았어요!</b><small>${shInShop() ? '봉투에 담았어요 · 내 방에서 꺼내요' : where + '에 넣었어요'}</small></div>`
                + (x.tool && !shInShop() ? '<small class="sh-desc">정리하고 싶은 스티커 서랍 → 📒 정리하기에서 📥 불러와 써요</small>' : '')
                + `<div class="sh-zbtns"><button type="button" class="sh-take sh-zget got" onclick="shGoSee('${into}', 0)">${shGotText()}</button></div>`;
        });
    }

        window.shQuick = shQuick; window.bagShow = bagShow; window.BAG_SVG = BAG_SVG; window.shZoom = shZoom; window.shZoomOff = shZoomOff; window.shGoSee = shGoSee; window.shTake = shTake;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['shopget'] = true;
