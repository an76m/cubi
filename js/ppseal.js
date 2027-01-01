'use strict';
/* 말랑달콤 다이어리 - js/ppseal.js
   🏷 씰 · 조각 완성 : 덩어리마다 한 장
   쓰는 부품 : padpaint · ppfx · ppsize · ppview · ppbake · imgsmall · ppbrush */

    /* ================= 🏷️ 씰스티커 (도련 11-14) ================= */
    const SEAL_SZ = { tall: ['세로', 700, 1000], wide: ['가로', 1000, 700], square: ['정사각', 860, 860] };   // [이름, 종이 px 가로, 세로]
    const PAPER_SZ = { tall: ['세로', 720, 960], square: ['정사각', 720, 720], long: ['길쭉', 720, 1200] }, PAPER_K = .5;   // 📄 모조지 가로 720 = 페이지 360px (js/papermaker.js PM_W · 두 배로 선명하게)
    /* 📏 씰 시트 세로 644px = 148mm (js/stickerpeel.js PEL_SHEET_H · 스티커 그림 기준 1mm ≈ 4.35px · 떼어 붙이면 실제 크기 비율) → 1mm = P.H / 148 */
    const ppMmOf = s => +String(s || '').split(/[×x*]/)[1] || 0;
    const sealPh = () => (ppP.kind === 'seal' && +ppP.shm > 0 && ppP.shm) || 148;   // 📐 씰 시트 세로 mm (도련 11-19 : 크기를 직접 정해요 · 예전 시트 = 148)                                                // 📏 시트 그림 644px = 148mm (A6 · 1mm ≈ 4.35px · 다이어리 규격과 상관없이 · js/dytypes.js STK_MM · 도련 11-16 실제 크기 비율)
    function sealPastePop() {                                                  // 📔 다이어리에 붙여 보기 (도련 11-14 : 내 씰이 다이어리에서 얼마나 큰지)
        let pop = ppQ('ppSpecPop'); if (pop) { pop.remove(); return; }
        commitFloat(); penEnd();
        const L = specList(); if (!L.length) { ppSay('📔 붙여 볼 다이어리가 아직 없어요'); return; }
        const PA = ppP.kind === 'paper', PC = ppP.kind === 'piece', cut = PA ? [(() => { const c = mkCv(ppP.W, ppP.H), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, ppP.W, ppP.H); ppCompose(x, false); return cvUrl(c, PAPER_K); })()] : PC ? ppP.pcs.concat(pieceOne() || []) : sealOut(); if (!cut.length) { ppSay(PC ? '🧩 먼저 조각을 그려 주세요' : '🏷️ 먼저 시트에 그림을 그려 주세요'); return; }
        const cur = { id: curId() }, all = L.flatMap(g => g.items);
        let pick = (ppP.spec && all.find(i => i.id === ppP.spec.id)) || all.find(i => i.id === cur.id) || all[0], at = 'r';
        pop = document.createElement('div'); pop.id = 'ppSpecPop'; pop.className = 'pp-pop pp-specpop';
        pop.innerHTML = `<div class="pp-pop-h"><b>📔 다이어리에 ${PA ? '놓아' : '붙여'} 보기</b><button type="button" class="win-x" aria-label="닫기">✕</button></div>
            <div class="pp-sp-b"><div class="pp-sp-l" id="ppSpL">${specListHtml(L, cur.id)}</div>
            <div class="pp-sp-r"><p class="pp-sp-h">${PA ? '📄 모조지 한 장을 <b>실제 크기 비율</b>로 다이어리 위에 놓아 봤어요 · ✂️ 오린 만큼 붙어요' : `${PC ? '🧩 봉투에서 꺼내 붙이면' : '🏷️ 시트에서 떼어 붙이면'} <b>이 크기 그대로</b> 다이어리에 붙어요`}</p><div class="pp-bkw" id="ppBk"></div><p class="pp-sp-t" id="ppSpT"></p>
            <div class="pp-sl-at" id="ppSlAt"><button type="button" data-at="l">◀ 왼쪽 페이지</button><button type="button" data-at="r" class="on">오른쪽 페이지 ▶</button></div></div></div>`;
        document.body.appendChild(pop); pop.querySelector('.win-x').onclick = () => pop.remove();
        const show = () => {
            const g = L.find(x => x.items.includes(pick)), ph = ppMmOf(g.mm) || 148, pw = +String(g.mm).split(/[×x*]/)[0] || 105;
            pop.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', b.dataset.sp === pick.id));
            let H = 300, W = Math.round(H / pick.r); const WM = Math.min(470, innerWidth - 64); if (W > WM) { W = WM; H = Math.round(W * pick.r); }   /* 📱 폰 = 화면 안으로 */
            const SH = H * 644 / 700 * sealPh() / ph, top = H * 52 / 700, SW = SH * ppP.W / ppP.H, cx = W * (at === 'r' ? .75 : .25);   // 📏 시트 세로 148mm : 쪽 세로 ph mm (실제 크기 비율 · 도련 11-16 · 예전 = 시트 세로 = 쪽)
            const kp = SH / PG_PX;                                             // 페이지 px → 미리보기 px
            let st = '';
            if (PA) { const o = cut[0], w = o.wh[0] * kp, h = o.wh[1] * kp;   // 📄 쪽 가운데에 한 장 (살짝 비스듬히)
                st = `<img class="pp-paon" src="${o.u}" alt="" style="left:${(cx - w / 2).toFixed(1)}px;top:${(top + Math.max(0, (SH - h) / 2)).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">`; }
            else if (PC) {                                                     // 🧩 조각 = 쪽 위에 나란히 (넘치면 다음 줄)
                let x = (at === 'r' ? W / 2 : 0) + 14 * kp + 8, y = top + 30 * kp, rh = 0; const xe = (at === 'r' ? W : W / 2) - 8;
                cut.forEach(o => { const w = o.wh[0] * kp, h = o.wh[1] * kp; if (x + w > xe && rh) { x = (at === 'r' ? W / 2 : 0) + 14 * kp + 8; y += rh + 8; rh = 0; }
                    st += `<img src="${o.u}" alt="" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">`; x += w + 8; rh = Math.max(rh, h); });
            } else st = cut.map(o => `<img src="${o.u}" alt="" style="left:${(cx - SW / 2 + o.b[0] * SW).toFixed(1)}px;top:${(top + o.b[1] * SH).toFixed(1)}px;width:${(o.b[2] * SW).toFixed(1)}px;height:${(o.b[3] * SH).toFixed(1)}px">`).join('');
            ppQ('ppBk').innerHTML = `<div class="pp-bk b-${pick.b}" style="--bd:${ppEsc(pick.bd)};--pg:${ppEsc(pick.pg)};--w:${W}px;--h:${H}px"><div class="pp-sprd pp-sprd-0"></div><i class="pp-bind"></i>
                <div class="pp-slon" style="width:${W}px;height:${H}px">${PC || PA ? '' : `<i class="pp-slsh" style="left:${(cx - SW / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${SW.toFixed(1)}px;height:${SH.toFixed(1)}px"></i>`}${st}</div></div>`;
            const mm = 148 / PG_PX, big = cut.reduce((m, o) => o.wh[0] * o.wh[1] > m[0] * m[1] ? o.wh : m, [0, 0]);   // 그림 px = 페이지 px
            if (PA) { const v = cut[0].wh; ppQ('ppSpT').innerHTML = `<b>${ppEsc(pick.name)}</b> · 한 페이지 ${ppEsc(g.mm)}mm<br>모조지 한 장 약 <b>${Math.round(v[0] * mm)} × ${Math.round(v[1] * mm)}mm</b>` + (v[1] * mm > ph ? '<br><span style="color:#c2457a">⚠ 모조지가 한 페이지보다 길어요</span>' : ''); return; }
            ppQ('ppSpT').innerHTML = `<b>${ppEsc(pick.name)}</b> · 한 페이지 ${ppEsc(g.mm)}mm<br>${PC ? '조각 ' + cut.length + '개' : '스티커 ' + cut.length + '개'} · 가장 큰 것 약 <b>${Math.round(big[0] * mm)} × ${Math.round(big[1] * mm)}mm</b>`
                + (PC ? '' : (SW > W / 2 + 1 ? '<br><span style="color:#c2457a">⚠ 시트가 한 페이지보다 넓어요 (떼어서 나눠 붙여요)</span>' : '') + '<br><span style="font-size:11px;color:#8a6a76">점선 = 씰 시트 한 장 (세로 ' + sealPh() + 'mm · 실제 크기 비율)</span>');
        };
        ppQ('ppSpL').onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; pick = all.find(i => i.id === b.dataset.sp) || pick; const g = L.find(x => x.items.includes(pick)); ppP.spec = { n: g.n, mm: g.mm, r: pick.r, id: pick.id }; specBtn(); show(); };
        ppQ('ppSlAt').onclick = e => { const b = e.target.closest('[data-at]'); if (!b) return; at = b.dataset.at; pop.querySelectorAll('[data-at]').forEach(x => x.classList.toggle('on', x === b)); show(); };
        show();
    }

    /* ✅ 완료 : 종이를 뺀 그림에서 떨어져 있는 덩어리마다 스티커 한 장 (하얀 칼선 · 자리 그대로) */
    const SEAL_R = 14, SEAL_GAP = 6;                                           // 칼선 두께 · 이만큼 가까우면 한 장 (그림 px)
    function sealCut(c, bare) {                                                      // 그림 → 둘레를 하얗게 넓힌 스티커 (그림 크기 그대로)
        const pad = SEAL_R + 2, t = mkCv(c.width + pad * 2, c.height + pad * 2); t.getContext('2d').drawImage(c, pad, pad); if (bare) return { c: t, pad };   // 🪞 필터를 입힌 스티커 = 하얀 테두리 없이 (도련 12-22)
        const sil = mkCv(t.width, t.height), sx = sil.getContext('2d'); sx.drawImage(t, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, t.width, t.height);
        const o = mkCv(t.width, t.height), x = o.getContext('2d');
        for (let a = 0; a < 32; a++) { const g = a / 32 * Math.PI * 2; for (const r of [SEAL_R, SEAL_R * .6]) x.drawImage(sil, Math.cos(g) * r, Math.sin(g) * r); }
        x.drawImage(sil, 0, 0); x.drawImage(t, 0, 0);
        return { c: o, pad };
    }
    const PG_PX = 644;                                                         // 스티커 그림 148mm = 644px (js/stickerpeel.js PEL_SHEET_H · js/dytypes.js STK_MM)
    const PIECE_PX = 800, PIECE_K = .5;                                        // 🧩 조각 판 800px = 페이지 400px (선명하게 두 배로 그려요)
    function artRaw(noEnv) {                                                        // 종이 · 칼선을 뺀 그림 (클리핑 그대로)
        const art = mkCv(ppP.W, ppP.H), ax = art.getContext('2d'); let base = null;
        ppP.layers.forEach(L => { if (L.type === 'paper' || !L.vis) return; if (noEnv && envOn(L)) return; let img = envFull(L); if (L.clip && base) img = mkCv(ppP.W, ppP.H), img.getContext('2d').drawImage(clipTo(envFull(L), base, null), 0, 0); else if (!L.clip) base = img; ax.save(); ax.globalAlpha = L.op; ax.globalCompositeOperation = L.blend || 'source-over'; ax.drawImage(img, 0, 0); ax.restore(); });
        return art;
    }
    function cutMake(art) {                                                    // ✂️ 자동 칼선 = 그림 둘레를 두껍게 (스티커 하얀 테두리)
        const w = ppP.cut.w, sil = mkCv(ppP.W, ppP.H), sx = sil.getContext('2d'); sx.drawImage(art, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = ppP.cut.c || '#ffffff'; sx.fillRect(0, 0, ppP.W, ppP.H);
        const o = mkCv(ppP.W, ppP.H), ox = o.getContext('2d'); for (const f of [1, .66, .33]) { const n = Math.max(12, Math.round(w * f)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ox.drawImage(sil, Math.cos(a) * w * f, Math.sin(a) * w * f); } } ox.drawImage(sil, 0, 0);
        if (ppP.cut.sh) { const g = mkCv(ppP.W, ppP.H), gx = g.getContext('2d'); gx.shadowColor = 'rgba(61,53,82,.35)'; gx.shadowBlur = 10; gx.shadowOffsetY = 5; gx.drawImage(o, 0, 0); return g; }
        return o;
    }
    let cutT = 0; function cutSoon() { clearTimeout(cutT); if (!ppP.cut || !ppP.cut.on) { if (ppP.cutImg) { ppP.cutImg = null; ppRender(); } return; } cutT = setTimeout(() => { if (!ppP.on || !ppP.cut.on) return; ppP.cutImg = cutMake(artRaw(true)); ppRender(); }, 220); }
    function artCv() {                                                         // 종이를 뺀 그림 (투명 바탕 · ✂️ 칼선 켜면 그림 밑에)
        const raw = artRaw(); if (!(ppP.cut && ppP.cut.on)) return raw;
        const art = mkCv(ppP.W, ppP.H), ax = art.getContext('2d'); ax.drawImage(cutMake(ppP.layers.some(l => l.vis && envOn(l)) ? artRaw(true) : raw), 0, 0); ax.drawImage(raw, 0, 0); return art;   // 🪞 필터를 입힌 그림 = 칼선 없이 (도련 12-22)
    }
    function cvUrl(c, k) {                                                     // k 배로 줄여 굽기 (🗜 js/imgsmall.js 그림 굽기 엔진 · ✅ 완료 때 cvBest 로 한 번 더)
        const s = k !== 1 ? mkCv(Math.max(1, Math.round(c.width * k)), Math.max(1, Math.round(c.height * k))) : c;
        if (s !== c) s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
        return { u: window.imgBake ? imgBake(s) : s.toDataURL('image/png'), wh: [s.width, s.height], cv: s };
    }
    /* 🗜 ✅ 완료 = 같은 잣대로 가장 작게 (도련 11-17 · 원본 모습 그대로 · 용량은 가장 작게 · js/imgsmall.js imgBakeBest) */
    const cvBest = async c => window.imgBakeBest ? (await imgBakeBest(c)).url : c.toDataURL('image/png');
    async function cvBestAll(L) { for (const o of L) { if (o && o.cv instanceof HTMLCanvasElement) o.u = await cvBest(o.cv); if (o) delete o.cv; } return L; }
    function pieceOne() {                                                      // 🧩 판의 그림 전체 = 조각 하나 (하얀 칼선 · 페이지 크기로)
        const art = artCv(), d = art.getContext('2d').getImageData(0, 0, ppP.W, ppP.H).data;
        let x0 = ppP.W, y0 = ppP.H, x1 = -1, y1 = -1;
        for (let y = 0; y < ppP.H; y++) for (let x = 0; x < ppP.W; x++) if (d[(y * ppP.W + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return null;
        const c = mkCv(x1 - x0 + 1, y1 - y0 + 1); c.getContext('2d').drawImage(art, -x0, -y0);
        const pad = SEAL_R + 2; return Object.assign(cvUrl(sealCut(c, ppP.layers.some(l => l.vis && envOn(l))).c, PIECE_K), { vb: [x0 - pad, y0 - pad, x1 - x0 + 1 + pad * 2, y1 - y0 + 1 + pad * 2] });
    }
    /* 🎬 조각도 움직이는 동안 닿는 곳까지 (도련 12-21 · 씰은 재고 있었는데 조각만 가운데 장면으로 칸을 정해서 밖으로 나가면 잘렸어요) : 칸 (vb) · 크기 (wh) · 그림 (cv) 을 같이 넓혀요 */
    async function pieceGrow(one) {
        const pad = SEAL_R + 2, v = one.vb; let a = [v[0] + pad, v[1] + pad, v[0] + v[2] - pad, v[1] + v[3] - pad], up = false;
        for (const l of ppP.layers) { if (!l.vis) continue; const m = envOn(l) ? await moRect(l) : shpAnimL(l) ? shpMoRect(l) : null; if (!m) continue; const b = [Math.min(a[0], m[0]), Math.min(a[1], m[1]), Math.max(a[2], m[2]), Math.max(a[3], m[3])].map((q, i) => i < 2 ? Math.floor(q) : Math.ceil(q)); if (b.some((q, i) => Math.abs(q - a[i]) > .5)) { a = b; up = true; } }
        if (!up) return; const n = [a[0] - pad, a[1] - pad, a[2] - a[0] + pad * 2, a[3] - a[1] + pad * 2], k = one.cv.width / v[2], c = mkCv(Math.max(1, Math.round(n[2] * k)), Math.max(1, Math.round(n[3] * k)));
        c.getContext('2d').drawImage(one.cv, (v[0] - n[0]) * k, (v[1] - n[1]) * k); one.vb = n; one.cv = c; one.wh = [c.width, c.height];
    }
    async function pieceBest(one) {                                            // 🧩 조각 하나 = 그림 · svg 중 가볍게 (그리던 판이 있을 때만)
        await pieceGrow(one).catch(e => console.warn('🎬 조각 칸', e));
        const img = await cvBest(one.cv); let b = null; try { b = await artSvg({ vb: one.vb, out: one.wh, seal: true }); } catch (e) { console.warn('✨ 조각 svg', e); }
        return pickBest(img, b, await fxSvg(one.vb, one.wh), gsSvg(one.vb, one.wh, true));
    }
    function ppPcPaint() {
        const box = ppQ('ppPcs'), n = ppQ('ppPcN'); if (!box) return;
        box.innerHTML = ppP.pcs.map((o, i) => `<button type="button" class="ipd-pc" data-i="${i}" title="빼기"><img src="${o.u}" alt=""><b>✕</b></button>`).join('') || '<span class="shm-hint">아직 없어요 · 그리고 ➕ 담기</span>';
        if (n) n.textContent = `${ppP.pcs.length} / 4`;
    }
    async function ppPcAdd() {
        commitFloat(); penEnd();
        if (ppP.pcs.length >= 4) { if (window.showMsg) showMsg('🧩 조각은 4개까지 담을 수 있어요.<br><span style="font-size:12px;color:#777;">✅ 완성을 눌러 도안으로 저장해요.</span>'); return; }
        const one = pieceOne(); if (!one) { ppSay('🧩 먼저 조각을 그려 주세요'); return; }
        const u = await pieceBest(one); ppP.pcs.push(Object.assign({}, one, { u, cv: undefined, vb: undefined }));   // 🗜 담을 때 가장 작게 (그림 · svg 중 · 그림 판은 임시보관(IndexedDB)에 못 넣어서 글로만)
        delete ppP.pcs[ppP.pcs.length - 1].cv;
        ppP.layers = ppP.layers.filter(l => l.type === 'paper'); ppP.flds = []; ppP.gsel = null; ppP.cur = ppP.layers[0]; ppP.hist = []; ppP.redo = [];   // 담은 조각은 판에서 비워요 (↶ 로 되살리면 두 번 담겨요)
        ppP.dirty = true; renderAll(); paintLayers(); paintProps(); ppPcPaint();
        ppSay(`🧩 ${ppP.pcs.length}번째 조각을 담았어요 · 새 조각을 그려요`, 2000);
        try { await saveDraft(true, true); } catch (e) {}
    }
    function ppAlphaBox(c, th = 16) {                                                    // 그림이 있는 곳 [x0, y0, x1, y1] (없으면 null)
        if (!c) return null; const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > th) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        return x1 < 0 ? null : [x0, y0, Math.min(W, x1 + 2), Math.min(H, y1 + 2)];
    }
    function sealOut(rects, bare) {                                                 // rects = CSS · SVG 레이어 자리 (한 레이어 = 한 장 · 움직이는 범위까지 · 1324)
        const art = artCv(), ax = art.getContext('2d');
        const W = ppP.W, H = ppP.H, A = ax.getImageData(0, 0, W, H), d = A.data, S = 2, gw = Math.ceil(W / S), gh = Math.ceil(H / S);
        const on = new Uint8Array(gw * gh);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 16) on[(y / S | 0) * gw + (x / S | 0)] = 1;
        (rects || []).forEach(r => { for (let y = Math.max(0, r[1] / S | 0); y < Math.min(gh, Math.ceil(r[3] / S)); y++) for (let x = Math.max(0, r[0] / S | 0); x < Math.min(gw, Math.ceil(r[2] / S)); x++) on[y * gw + x] = 1; });
        const g = Math.ceil(SEAL_GAP / S), dil = new Uint8Array(gw * gh);                // 가까운 그림은 한 장 (조금 넓혀서 이어 보기)
        for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (on[y * gw + x]) for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) dil[yy * gw + xx] = 1; }
        const lab = new Int32Array(gw * gh), boxes = []; let n = 0;
        for (let st = 0; st < gw * gh; st++) {
            if (!dil[st] || lab[st]) continue; n++; const q = [st]; lab[st] = n; let x0 = gw, y0 = gh, x1 = -1, y1 = -1, ink = 0;
            while (q.length) { const p = q.pop(), x = p % gw, y = p / gw | 0; if (on[p]) { ink++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue; const k = yy * gw + xx; if (dil[k] && !lab[k]) { lab[k] = n; q.push(k); } } }
            if (ink > 2 && x1 >= 0) boxes.push({ n, x0: x0 * S, y0: y0 * S, x1: Math.min(W, (x1 + 1) * S), y1: Math.min(H, (y1 + 1) * S) });
        }
        return boxes.slice(0, 40).map(b => {                                    // 시트 한 장 = 40장까지
            const w = b.x1 - b.x0, h = b.y1 - b.y0, c = mkCv(w, h), cx = c.getContext('2d'), I = cx.createImageData(w, h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = b.x0 + x, Y = b.y0 + y; if (lab[(Y / S | 0) * gw + (X / S | 0)] !== b.n) continue; const si = (Y * W + X) * 4, di = (y * w + x) * 4; I.data[di] = d[si]; I.data[di + 1] = d[si + 1]; I.data[di + 2] = d[si + 2]; I.data[di + 3] = d[si + 3]; }
            cx.putImageData(I, 0, 0);
            const { c: o, pad } = sealCut(c, (bare || []).some(q => q[0] < b.x1 && q[2] > b.x0 && q[1] < b.y1 && q[3] > b.y0)), { u, wh, cv } = cvUrl(o, PG_PX * sealPh() / 148 / H);   // 📐 시트 세로 sealPh() mm (그림 1mm ≈ 4.35px 그대로)   // 시트 세로 = 페이지 644px → 떼어 붙여도 시트에서 본 크기 그대로
            return { u, wh, cv, b: [(b.x0 - pad) / W, (b.y0 - pad) / H, (w + pad * 2) / W, (h + pad * 2) / H] };   // cv = ✅ 완료 때 cvBestAll 이 가장 작게 다시 구워요 (도련 11-30 : 빠져 있어서 조각이 바로 굽기로 저장됐어요)
        });
    }
    async function pageBest(c) {                                              // 📃 한 장 전체 (종이까지) = 그림 · svg 중 가볍게
        const img = await cvBest(c); let b = null; try { b = await artSvg({ paper: true, vb: [0, 0, ppP.W, ppP.H], out: [ppP.W, ppP.H] }); } catch (e) { console.warn('✨ 한 장 svg', e); }
        return pickBest(img, b);
    }
    async function sealSave() {
        const anim = [], keep = [];   // 🎬 첫 장면이 비어도 자리는 찾게 (움직임을 뺀 모습으로 · 1324)
        const rects = [];                                                     // 🧩 CSS · SVG 레이어 = 그 레이어 그림 전체가 한 장 (글자 · 도장 조각이 나뉘지 않게) + 🎬 움직이는 동안 닿는 곳까지
        const bare = []; for (const l of ppP.layers) if (l.vis && envOn(l)) { const m = await moRect(l); if (m) { rects.push(m); bare.push(m); } } else if (shpAnimL(l)) { const m = shpMoRect(l); if (m) rects.push(m); }   // 🪞 필터 = 반사 · 그림자까지 한 장 · 테두리 없이
        let so; try { so = sealOut(rects, bare); } finally { anim.forEach((l, i) => { l.cache = keep[i]; }); }
        const L = await cvBestAll(so); if (!L.length) { if (window.showMsg) showMsg('시트에 그린 그림이 없어요.'); return false; }
        const W0 = ppP.W, H0 = ppP.H, bx = L.map(o => [o.b[0] * W0, o.b[1] * H0, o.b[2] * W0, o.b[3] * H0]);   // ✨ 다른 스티커와 안 겹치는 것만 svg 후보 (겹치면 그림 그대로)
        for (let i = 0; i < L.length; i++) { const a = bx[i]; if (bx.some((q, j) => j !== i && q[0] < a[0] + a[2] && a[0] < q[0] + q[2] && q[1] < a[1] + a[3] && a[1] < q[1] + q[3])) { (ppP.lastPick = ppP.lastPick || []).push({ fmt: 'img', why: 'overlap' }); continue; }
            let b = null; try { b = await artSvg({ vb: a, out: L[i].wh, seal: true }); } catch (e) { console.warn('✨ 씰 svg', e); } L[i].u = await pickBest(L[i].u, b, await fxSvg(a, L[i].wh), gsSvg(a, L[i].wh, true)); }
        const W = ppP.W, H = ppP.H, sbc = mkCv(Math.round(644 * W / H), 644), sx = sbc.getContext('2d'); sx.fillStyle = '#ffffff'; sx.fillRect(0, 0, sbc.width, sbc.height);
        let sb = ''; try { sb = sbc.toDataURL('image/webp', .85); } catch (e) {} if (!/^data:image\/webp/.test(sb)) sb = sbc.toDataURL('image/png');
        const tc = mkCv(Math.round(240 * W / H), 240), t = tc.getContext('2d'); t.fillStyle = '#ffffff'; t.fillRect(0, 0, tc.width, tc.height);
        const ims = await Promise.all(L.map(o => loadImgOk(o.u)));   // 🖼 js/util.js
        ims.forEach((im, i) => { if (im) { const b = L[i].b; t.drawImage(im, b[0] * tc.width, b[1] * tc.height, b[2] * tc.width, b[3] * tc.height); } });
        let th = ''; try { th = tc.toDataURL('image/webp', .8); } catch (e) {} if (!/^data:image\/webp/.test(th)) th = tc.toDataURL('image/png');
        const sealT = { k: 'seal', from: 'mine', nm: '내가 그린 씰', baked: true, imgs: L.map(o => o.u), wh: L.map(o => o.wh), L: Object.assign({ r: W / H, b: L.map(o => o.b) }, sealPh() !== 148 ? { hmText: sealPh() } : {}), x: { sb } };
        if (ppP.gate && !(await ppP.gate(sealT))) return -1;   // 👀 시트 미리보기 → 더 고치기 = 저장 안 해요
        await ownAdd(sealT, { th });
        return L.length;
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppseal'] = true;
