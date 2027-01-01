/* 말랑달콤 다이어리 - js/bkcard.js
   🃏 바구니 종이 카드 그림 : 미리보기 · 서버가 없을 때 그림
   쓰는 부품 : abbook · basickit · ownalb · basket · leafpad · deskdrawer · coll */

    /* (바구니 미리 읽기 bkWarm 도 지웠어요 · 도련 10-25 → 처음 열 때 한 번 읽고, 그다음부터는 기억한 목록으로 바로 그려요) */
    /* 바구니 카드 : 종류마다 모양 · 남은 양은 두께(--q)로만 */
    const kitImg = (u, i) => kitImgHtml(u, `loading="lazy" data-i="${i}" onerror="bkImgFail(this)"`);   // 📦 뭉치 = 자리만 (js/elements.js)
    /* 🚨 상품 서버 그림이 안 나와요 (도련 11-20 · 길 두 개) : 그 종이 파일(드라이브 · 받은 그때 그림 원본)에서 같은 칸 그림으로 · 썸네일은 만들지 않아요 (원본을 그대로 작게)
         · 종이 하나 = 한 번만 읽어요 (이 창 기억 · 다시 켜도 ⚡ js/drcache.js 가 기억) · 그래도 없으면 숨겨요 */
    const BK_EMG = new Map();
    const bkSheetImgs = id => { if (!BK_EMG.has(id)) BK_EMG.set(id, window.ownSheetImgs ? ownSheetImgs(id).then(r => (r && r.imgs) || []).catch(() => []) : Promise.resolve([])); return BK_EMG.get(id); };   // 종이 하나 = 한 번만 읽어요 (🚨 서랍 창 · 🔍 투명 칸 미리보기 같이)
    window.bkImgFail = im => {
        const c = im && im.closest('[data-id]'), i = im ? +(im.dataset ? im.dataset.i : im.getAttribute('data-i')) : NaN;
        if (!c || !(i >= 0) || im.getAttribute('data-emg') || !window.ownSheetImgs) { if (im) im.style.visibility = 'hidden'; return; }
        im.setAttribute('data-emg', '1'); const id = c.dataset.id;
        bkSheetImgs(id).then(L => {
            if (!L[i]) { im.style.visibility = 'hidden'; return; }
            if (im.tagName.toLowerCase() === 'image') { const v = im.closest('svg.kit-sp').viewBox.baseVal; ['x', 'y'].forEach(a => im.setAttribute(a, 0)); im.setAttribute('width', v.width); im.setAttribute('height', v.height); im.setAttribute('preserveAspectRatio', 'xMidYMid meet'); im.setAttribute('href', L[i]); }   // 📦 뭉치 자리 = 종이 그림 한 장으로
            else im.src = L[i];
        });
    };
    function bkCard(e) {
        const back = abBackCells(e.id), used = new Set((e.u || []).filter(i => !back.includes(i)).concat(abRelPend(e.id))), cols = Math.ceil(Math.sqrt(e.n)), x = e.x || {}, q = e.q0 ? Math.max(.08, e.q / e.q0) : 1;
        let inner, cls = 'k-' + e.k;
        const qtyTxt = e.q0 && e.k !== 'tape' ? Math.max(0, e.q) + '장' : '';   // 남은 장수 (도련 10-26) · 🎀 테이프는 숫자 없이 롤 두께로만 (진짜 마테처럼 · 도련 10-26)
        if (e.k === 'tape') inner = `<span class="bk-roll" style="--q:${q.toFixed(2)}"><i style="background-image:url('${cssUrl(e.th || '')}')"></i>${qtyTxt ? `<b class="bk-qty">${qtyTxt}</b>` : ''}</span>`;
        else if (e.k === 'tk') inner = `<span class="bk-pad" style="--q:${q.toFixed(2)}">${window.tkMiniHtml ? tkMiniHtml('my', { src: e.th, glue: x.glue || '', mm: x.mm }) : ''}${qtyTxt ? `<b class="bk-qty top">${qtyTxt}</b>` : ''}</span>`;
        else if (e.k === 'memo') inner = `<span class="bk-pad bk-memo" style="--q:${q.toFixed(2)}"><img src="${bkEsc(e.th || '')}" alt="" draggable="false">${qtyTxt ? `<b class="bk-qty top">${qtyTxt}</b>` : ''}</span>`;
        else if (e.k === 'leaf') inner = `<span class="lf-pick bk-leaf"><i class="lf-sw lf-my" style="--lf-img:url('${cssUrl(e.th || '')}')"></i></span>`;
        else if (e.L && e.us) inner = abLayHtml(e.L, e.us, used);   // 🗺️ 시트 배치 그대로 (뗀 자리는 빈 종이)
        else if (e.th) inner = `<img src="${bkEsc(e.th)}" alt="" draggable="false">`;
        else inner = `<i class="bk-grid" style="--c:${cols}">${(e.us || []).map((u, i) => used.has(i) ? '<b class="bk-hole"></b>' : kitImg(u, i)).join('')}</i>`;
        return `<button type="button" class="bk-sh ${cls}${e.n === 1 && !e.q0 ? ' one' : ''}" data-id="${bkEsc(e.id)}" aria-label="${bkEsc(bkKIND_NAME[e.k] || '스티커')}">${inner}</button>`;
    }
    /* 🗺️ 시트 배치 그대로 (도련 10-29) : 흰 종이 (가로÷세로 = L.r) 위 원래 자리 · 크기 (% 라 카드 · 확대 어디서나) */
    function abLayHtml(L, srcs, used) {
        return `<i class="bk-lay" style="--r:${(+L.r).toFixed(4)}">${L.b.map((v, i) => used && used.has(i) ? '' : kitImgHtml(srcs[i], `loading="lazy" data-i="${i}" onerror="bkImgFail(this)"`, `left:${(v[0] * 100).toFixed(2)}%;top:${(v[1] * 100).toFixed(2)}%;width:${(v[2] * 100).toFixed(2)}%;height:${(v[3] * 100).toFixed(2)}%`)).join('')}</i>`;   // 🚨 data-i = 그 칸 (서버 그림이 안 나오면 종이 파일 그림)
    }
    /* 🖼️ 묶음 미리보기 한 칸 (포장기 p/ 한 파일 = 시트 8장 세로로 · 내 칸만 잘라 보여요 · 🏪 샵 카드 · 🔍 투명 서랍 칸 같이) */
    const pvSvgHtml = p => `<svg class="sh-pv" viewBox="0 0 ${p.w} ${p.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><svg width="${p.w}" height="${p.h}"><image href="${bkEsc(p.u)}" x="0" y="${-p.y}" width="${p.w}" height="${p.H}"/></svg></svg>`;
    /* 🔍 투명 서랍 칸 (도련 12-07 · js/deskdrawer.js dkSeePaint) : 그 종류 서랍 종이 n 장
         🏷️ 씰 · 🧩 조각 = 상품의 진열대 미리보기 한 칸 (pvSvgHtml · 시트 모습 그대로 작은 그림 한 장 · 그림 16장을 다시 그리지 않아요 · 도련 12-07) · 🛟 서버가 없으면 = 이 기기가 그린 미리보기 (bkLocalPv) · 미리보기가 없으면 (🎬 움직이는 그림 · 내가 만든 씰) 서랍 창 카드
         🎀 마테 = 롤 · 떡메 · 메모지 · 속지 = 종이 (서랍 창 카드 그대로 bkCard · 원래 그림 한 장)
         목록 = 그 종류 스티커 목록 (ownPeek) · 아직 안 읽었으면 🎀 마테 정리함처럼 그 종류만 한 번 읽고 (ownOpen 'keep' = 서랍 열기와 같은 길 · 켤 때 '바뀐 것 묻기'로 이 기기 기억 drcache 에서 · 도련 12-07) 다시 그려요 · 그 사이 = null (부르는 곳이 대표 그림)
         스티커첩에 꽂은 것 · 봉투 속 · 다 쓴 것은 빼요 · 최근 것부터
         미리보기 = 기본상품 목록 (basicKit · 서버) 에서 그 종이의 첫 그림 주소로 찾아요 · 목록을 아직 안 받았으면 한 번 받고 다시 그려요 */
    let BK_PV = null, BK_PVW = false;
    const bkPvOf = e => {
        if (!(e.k === 'seal' || e.k === 'piece') || !Array.isArray(e.us) || !e.us.length || window.PROD_OFF) return null;   // 🛟 상품 서버가 없으면 = 서랍 창 카드 (그림이 안 나오면 bkImgFail = 드라이브 종이 파일)
        if (!BK_PV) { if (!BK_PVW && window.basicKit) { BK_PVW = true; basicKit().then(K => { const M = new Map(); [K.sheets || []].concat(Object.values(K.kits || {})).forEach(L => L.forEach(x => { if (x && x.pv && x.us && x.us[0]) M.set(x.us[0], x.pv); })); BK_PV = M; if (window.dkSeeSoon) dkSeeSoon(); }).catch(() => {}); } return null; }
        return BK_PV.get(e.us[0]) || null;
    };
    const BK_SEE_LD = new Map();                                               // 종류마다 읽는 중 (1) · 다 읽은 시각 → 목록이 지워지면 (다른 곳에서 새로 읽기 · 바뀜) 3초 뒤 다시 한 번 (도련 12-07 '옮기면 잔재가 남아요')
    const bkSeeLoad = k => {
        const m = window.ownMode ? window.ownMode() : '', who = m === 'drive' ? (typeof COLL !== 'undefined' && COLL.who) || '' : m, key = who + '|' + k, t = BK_SEE_LD.get(key);   // 로그인이 끝나기 전엔 읽지 않아요 (js/desktape.js who 와 같은 잣대)
        if (!who || !window.ownOpen || t === 1 || (t && Date.now() - t < 3000)) return; BK_SEE_LD.set(key, 1);
        window.ownOpen('keep', k).then(() => { BK_SEE_LD.set(key, Date.now()); if (window.dkSeeSoon) dkSeeSoon(); }).catch(() => BK_SEE_LD.set(key, Date.now()));
    };
    /* 🛟 서버가 없을 때 씰 · 조각 미리보기 (도련 12-07 '상품공방이 만들 수 있으면 앱도' · '기기에 기억') : 드라이브 종이 파일 그림 (bkSheetImgs · 처음 한 번) → 포장기 pvLay 와 같은 모양
         (흰 종이 · 배치대로 · 가로 240) 한 장 → 이 기기에만 기억 (idbKV 'malang-pv' · 계정|종이 id · 드라이브에 안 올려요 · 다음엔 요청 0) · 기기를 바꾸면 그 기기가 한 번 다시 그려요 */
    const BK_LPV = new Map(), BK_LPVW = new Set(), bkPvDb = window.idbKV ? idbKV('malang-pv') : null;
    const bkPvWho = () => { const m = window.ownMode ? window.ownMode() : ''; return m === 'drive' ? (typeof COLL !== 'undefined' && COLL.who) || '' : m; };
    const bkLocalPv = e => {
        if (!(e.k === 'seal' || e.k === 'piece') || !e.L || !Array.isArray(e.L.b)) return null;
        const key = bkPvWho() + '|' + e.id; if (BK_LPV.has(key)) return BK_LPV.get(key);
        if (!BK_LPVW.has(key) && bkPvDb) { BK_LPVW.add(key); (async () => {
            const keep = b => { const W = 240, H = Math.round(W / (+e.L.r || .7)); BK_LPV.set(key, { u: URL.createObjectURL(b), y: 0, h: H, H, w: W }); if (window.dkSeeSoon) dkSeeSoon(); };
            const had = await bkPvDb.get(key); if (had instanceof Blob) { keep(had); return; }
            const L = await bkSheetImgs(e.id); if (!L.length) return;
            const W = 240, H = Math.round(W / (+e.L.r || .7)), c = document.createElement('canvas'); c.width = W; c.height = H;
            const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
            for (let i = 0; i < e.L.b.length; i++) { const b = e.L.b[i]; if (!b || !L[i]) continue; const im = new Image(); im.crossOrigin = 'anonymous'; im.src = L[i]; try { await im.decode(); g.drawImage(im, b[0] * W, b[1] * H, b[2] * W, b[3] * H); } catch (x) {} }
            const bl = await new Promise(ok => c.toBlob(ok, 'image/webp', .86)); if (!bl) return;
            bkPvDb.put(key, bl); keep(bl);
        })().catch(() => {}); }
        return null;
    };
    window.bkSeeCards = (k, n) => {
        const p = window.ownPeek ? ownPeek(k) : null; if (!p || !p.list) { bkSeeLoad(k); return null; }
        const pl = bkPlaced(p.album || {}), H = bkHold();
        return p.list.filter(e => e.k === k && !pl.has(e.id) && !bkOut.m.has(e.id) && !(H && H.s.has(e.id)) && !(e.q0 && e.q <= 0))   // 🗂️ 페이지에 꺼내 둔 종이도 빼요 (서랍 창 abSplit 과 같은 잣대 · 도련 12-07)
            .slice(-n).reverse().map(e => {
            const v = bkPvOf(e) || (window.PROD_OFF ? bkLocalPv(e) : null); if (v) return { h: `<span class="dks-pv">${pvSvgHtml(v)}</span>`, k: e.k, r: v.w / v.h, pv: 1 };
            if (window.PROD_OFF && (e.k === 'seal' || e.k === 'piece') && e.L) return { h: '<span class="dks-pv"></span>', k: e.k, r: +e.L.r || .7, pv: 1 };   // 🛟 미리보기를 그리는 동안 = 흰 종이 (다 그리면 다시 그려요)
            return { h: bkCard(e), k: e.k, r: e.L && +e.L.r > 0 ? +e.L.r : 0 };
        });
    };

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bkcard'] = true;
