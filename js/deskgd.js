/* 말랑달콤 다이어리 - js/deskgd.js
   🪑 책상 모드 문구 (도련 11-02 · 현실처럼 · 💻 PC · 📲 아이패드 = html.desk-on · 📱 폰은 예전 🗄️ 문구함 창 그대로)
   - 🏠 문구의 집 (도련 11-05 · 현실처럼) : 봉투에서 끌어 넣은 그 소품 = 그 문구의 집 · 꺼내 쓰기도 거기서만 · 페이지에 꺼낸 문구 ✕ = 집으로
       집 = 'u' (펜꽂이 소품 · 꽂을 수 있는 것만 · 24개까지) · 'u:칸' (서랍장 그 칸 = 문구함 · 문구는 한 칸에 여러 종류 함께)
       저장 = 'diary_gd_at' { 문구 id: 집 } (펜꽂이 · 서랍 칸 모두 설정 / 배치N.json · 도련 11-21) · 넣기 = js/desk.js dkGdPut (봉투 카드 · 꺼낸 문구 줄에서 끌어 옮기기)
       집이 없어진 문구(소품을 버림 · 서랍 칸을 다른 걸로 바꿈) · 집 없이 받은 문구 = 봉투에 담겨 책상에 (다시 넣어요) · 🎁 처음 선물 = 책상 펜꽂이에 (dkwSweep)
       소품을 소품함에 치우면 = 안에 든 문구도 같이 (다시 꺼내 놓으면 그대로)
   - ✏️ 펜꽂이 소품 톡 = 그 펜꽂이가 앞으로 다가와요 (dkwCupOpen(u)) : 그 펜꽂이에 꽂힌 것만 · 잡고 위로 쏙 = 손에
       펜꽂이 그림 = 다꾸러가 놓은 그 소품 그림 그대로 : 앞벽 마스크 + 입구(상품공방)가 있으면 도구가 그 안에 꽂힌 모습 · 없으면 앞벽 없이
   - 🗄️ 서랍장 문구함 칸 톡 = 그 서랍이 쭉 열려요 (dkwTrayOpen(need, 'u:칸')) : 칸막이 트레이에 그 서랍에 넣은 문구만 · 톡 = 꺼내 쓰기 · 🗑 버리기
       서랍 색 = 그 서랍장 그림의 그 칸 색
   - 🪡 핀셋 · ✂️ 가위가 필요할 때(gdNeed) = 말풍선 + 밖에 떠 있으면 반짝 (dkwGlowFor) · 펜꽂이 · 서랍은 저절로 안 열려요 (도련 11-13)
   - 필기구를 꺼내 쓰면 그리기 목록(diary_pencase · js/pencase.js)에도 들어가요 (그리기는 그 목록을 써요) */

        /* 🧩 문구 종류 = js/skins.js GD_CAB (종류마다 하는 일 hand) · 🧁 상품마다 = 상품공방 (도련 11-02) : 🗄️ 서랍칸 (칸막이 이름) · ✏️ 펜꽂이 (yes / no · 필기구는 늘) · 꽂이길이 · 이름
             → 새 종류 · 새 상품이 생기면 서랍 칸막이 · 펜꽂이 · 꺼내 쓰기가 저절로 (이 파일은 그대로) */
        const DKW_MAX = 24, DKW_AT_KEY = 'diary_gd_at', DKW_AT_L = 'malang_gd_at';
        const dkwMeta = g => ((GD_CAB.find(x => x[0] === g) || [])[2]) || {};
        const dkwP = id => ((window.prodList ? prodList('문구') : []).find(x => x.id === id) || {}).P || {};   // 그 문구 상품 속성
        const DKW = { need: null, tint: new Map(), sayT: 0 };
        const dkwq = id => document.getElementById(id);
        const dkwDesk = UI.desk;
        const dkwWait = waitMs;   // 🧰 js/util.js
        const dkwPens = () => { const own = new Set(pkOwnIds()); return pkAll().filter(t => own.has(t.id)); };
        const dkwOwnOf = gs => gs.flatMap(g => cabOwn(g));
        const dkwIsPen = id => pkIsId(id);
        const dkwCanCup = id => dkwIsPen(id) || dkwP(id).연필꽂이 === 'yes';       // 펜꽂이에 꽂을 수 있나요 : 필기구 = 늘 · 그 밖 = 상품 '펜꽂이'
        const dkwName = id => String(dkwP(id).이름 || '');                      // 상품 이름 그대로 (상품공방에서 정해요)
        const dkwArt = id => { if (dkwIsPen(id)) { const t = pkAll().find(x => x.id === id); return t ? pkSvg(t) : ''; } return cabArt(id); };
        const dkwItemEl = u => u ? document.querySelector(`#deskStage .desk-item[data-u="${u}"]`) : null;
        /* 🏠 문구의 집 (위 설명) */
        const dkwAt = () => { const v = prefGet(DKW_AT_KEY, DKW_AT_L); return v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, v) : {}; };
        const dkwAtSet = m => { prefSet(DKW_AT_KEY, DKW_AT_L, m); if (window.dkSeeSoon) dkSeeSoon(); };   // 🔍 옮기면 옛 투명 칸에서도 빠져요 (도련 12-07)
        const dkwOwnAll = () => dkwPens().map(t => t.id).concat(dkwOwnOf(GD_CAB.map(x => x[0])));   // 가진 문구 (봉투 속은 빼요)
        const dkwIsCupU = u => { const o = DK.items.find(x => x.u === u); if (!o) return !!DK.partial; return dkHoldOk(o.id).includes('pc') && !dkSlots(o.id); };
        function dkwPlaceOk(p) { const [u, s] = String(p).split(':'); return s == null ? dkwIsCupU(u) : (dkHomes()[u] || []).some(e => e.k === 'gd' && e.s === +s); }
        const dkwHere = p => { const at = dkwAt(); return dkwOwnAll().filter(id => at[id] === p); };   // 그 집에 사는 문구
        const dkwOut = id => (DKW.fl && DKW.fl.has(id)) || (dkwIsPen(id) ? dkwPenOut().includes(id) : cabIsOn(id));   // ✋ 떠 있는 손도 = 밖에 (펜꽂이에서 빠져 보여요)   // 페이지에 꺼내 둔 것 (손에 든 것 포함)
        function dkwAtPut(id, p) { const m = dkwAt(); delete m[id]; m[id] = p; dkwAtSet(m); dkwDeskSoon(); }   // 지우고 다시 적어요 = 기록 순서 = 들어온 순서 (🗄️ 문구함 '최근에 넣은 것부터' · 도련 11-20 · 1359)
        const dkwPlaceName = p => { const [u, s] = String(p || '').split(':'), o = DK.items.find(x => x.u === u); if (!o) return ''; const S = dkSlots(o.id); return dkName(o) + (s != null && S ? ' ' + dkSlotNm(+s, S.length) + ' 서랍' : ''); };
        /* 집이 없는 문구 정리 : 🎁 처음 선물 = 담는 소품 상품 '처음담기' (✏️ 펜꽂이 · 🗄️ 문구함 칸 · 없으면 🛍️ 봉투 · 도련 11-06) · 나머지 (집이 없어졌거나 집 없이 받은 것) = 봉투에 담아 책상에 (페이지에 꺼내 둔 것은 치울 때)
           꾸미는 중 · 선물 받는 중 · 책상이 아직 없으면 기다려요 */
        function dkwSweep() {
            if (!dkwDesk() || DK.edit || window.dkGdWait > 0 || !dkOnDesk().length || (window.deskGiftBusy && deskGiftBusy()) || !window.deskBagAdd) return;
            const at = dkwAt(), st = new Set(window.gdStarter ? gdStarter() : []), lost = []; let ch = false;
            const desk = dkOnDesk(), H = dkHomes(), n = u => Object.values(at).filter(p => p === u).length;
            const first = id => {                                                  // 🎁 처음 자리 = 책상 위 담는 소품 상품의 '처음담기' (도련 11-06 · 상품 순서 · 비어 있으면 봉투)
                for (const o of desk) {
                    const d = dkCat(o.id) || {}, F = d.firstIn; if (!F) continue;
                    if (d.hold === 'pc' && Array.isArray(F) && F.includes(id) && dkwIsCupU(o.u) && dkwCanCup(id) && n(o.u) < DKW_MAX) return o.u;
                    if (d.hold === 'drawer' && !Array.isArray(F)) for (const k of Object.keys(F)) { const s = Math.round(+k) - 1; if (Array.isArray(F[k]) && F[k].includes(id) && (H[o.u] || []).some(e => e.k === 'gd' && e.s === s)) return `${o.u}:${s}`; }
                }
                return '';
            };
            {                                                                      // 🗄️ 문구함 = 서랍 하나만 (도련 11-13 · 스티커처럼) : 예전에 여러 칸이면 문구가 가장 많은 칸 하나로 모아요
                const G = []; Object.keys(H).forEach(u => H[u].forEach(e => { if (e.k === 'gd') G.push([u, e]); }));
                if (G.length > 1) {
                    const cnt = p => Object.values(at).filter(x => x === p).length;
                    G.sort((a, b) => cnt(b[0] + ':' + b[1].s) - cnt(a[0] + ':' + a[1].s));
                    const keep = G[0][0] + ':' + G[0][1].s;
                    G.slice(1).forEach(([u, e]) => { const p = u + ':' + e.s; Object.keys(at).forEach(id => { if (at[id] === p) { at[id] = keep; ch = true; } }); H[u] = H[u].filter(x => x !== e); if (!H[u].length) delete H[u]; });
                    if (ch) dkwAtSet(at); dkHomesSet(H); if (window.dknPaintAll) setTimeout(dknPaintAll, 0);
                }
            }
            dkwOwnAll().forEach(id => {
                if (at[id] && dkwPlaceOk(at[id])) return;
                const w = !at[id] && st.has(id) ? first(id) : '';
                if (w) { at[id] = w; ch = true; return; }
                if (dkwOut(id)) return;
                if (at[id]) { delete at[id]; ch = true; }
                lost.push(id);
            });
            if (ch) dkwAtSet(at);
            if (lost.length) deskBagAdd(lost.map(id => ({ k: 'gd', n: dkwOutName(id).slice(0, 30), gid: id })));
        }
        function dkwSay(t, at) {                                                  // 작은 말풍선 = 누른 것 바로 위 (눈이 가 있는 곳 · 도련 11-02) · at 이 없으면 열린 창 위쪽
            const box = at || document.querySelector('#dkwTray:not([hidden]) .dkw-din, #dkwCup:not([hidden]) .dkw-cupart'), r = box ? box.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight / 2 };
            bubbleAt('dkwSay', 'dkw-say', t, r.left + r.width / 2, at ? r.top - 8 : r.top + 12, { top: b => b.offsetHeight + 8, ms: 2000 });   // 💬 js/util.js (말풍선 하나)
        }
        /* 🎨 소품 그림의 색 (그 자리 둘레 평균 · 투명은 빼요) → 서랍 · 컵 색 */
        function dkwTint(src, fx, fy) {
            const k = `${src.slice(0, 200)}|${src.length}|${fx}|${fy}`; if (DKW.tint.has(k)) return Promise.resolve(DKW.tint.get(k));
            return new Promise(ok => {
                const i = new Image(); if (!/^data:/.test(src)) i.crossOrigin = 'anonymous';
                i.onload = () => {
                    let out = null;
                    try {
                        const c = document.createElement('canvas'), w = 60, h = Math.max(1, Math.round(60 * i.naturalHeight / i.naturalWidth)); c.width = w; c.height = h;
                        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h);
                        const cx = Math.round(fx * w), cy = Math.round(fy * h), d = x.getImageData(Math.max(0, cx - 3), Math.max(0, cy - 2), 7, 5).data;
                        let r = 0, g = 0, b = 0, n = 0; for (let j = 0; j < d.length; j += 4) if (d[j + 3] > 200) { r += d[j]; g += d[j + 1]; b += d[j + 2]; n++; }
                        if (n) out = [r / n, g / n, b / n].map(Math.round);
                    } catch (e) {}
                    DKW.tint.set(k, out); ok(out);
                };
                i.onerror = () => ok(null); i.src = src;
            });
        }
        const dkwMix = (c, t, a) => `rgb(${c.map((v, i) => Math.round(v + (t[i] - v) * a)).join(',')})`;
        /* 🎨 서랍 색 = 그 서랍장 그림의 그 칸 색 (도련 11-13 · ✏️ 문구함 · 🏷 스티커 · 🎀 마테 서랍 모두 이 함수 하나 → 여기만 고치면 다 같이 바뀌어요)
           k = 창 ('gd' · 'h:seal' …) · u, s = 그 칸 (없으면 k 가 든 칸을 찾아요 · 칸은 하나뿐) → 색 [r,g,b] · 책상 위 서랍장 칸이 아니면 null */
        async function dkSlotTone(k, u, s) {
            const H = dkHomes(); let he = null;
            if (u != null && s != null) he = (H[u] || []).find(e => e.k === k && e.s === +s);
            else for (const x of Object.keys(H)) { const e = H[x].find(e => e.k === k); if (e) { he = e; u = x; break; } }
            const el = he && dkwItemEl(u), img = el && el.querySelector(':scope > img'); if (!img) return null;
            const R = he.r || [0, 0, 100, 100], fl = el.classList.contains('dk-fl'), fx = (R[0] + (R[2] - R[0]) * .2) / 100;
            return dkwTint(img.src, fl ? 1 - fx : fx, ((R[1] + R[3]) / 2) / 100);
        }
        /* 그 칸 색을 서랍 창에 칠해요 (box = --db · --dl · --dk · --dm 을 쓰는 상자) · def = 칸을 못 찾을 때 색 */
        async function dkSlotPaint(box, k, u, s, def) {
            if (!box) return; const c = dkwColors((await dkSlotTone(k, u, s)) || def);
            box.style.setProperty('--db', c.body); box.style.setProperty('--dl', c.light); box.style.setProperty('--dk', c.line); box.style.setProperty('--dm', c.mid);
        }
        window.dkSlotTone = dkSlotTone; window.dkSlotPaint = dkSlotPaint;
        function dkwColors(c) {                                                   // 바탕색 → 서랍 몸 · 속 · 선
            c = c || [248, 191, 205];
            return { body: `rgb(${c.join(',')})`, light: dkwMix(c, [255, 252, 246], .78), line: dkwMix(c, [70, 40, 34], .72), mid: dkwMix(c, [255, 255, 255], .35) };
        }

        /* ---------- 공통 : 다가오는 창 ---------- */
        function dkwRoom(id, shut) {                                              // shut = 닫기 (기본 = 문구 창 닫기 dkwClose · 📔 책 서랍 = 그 닫기)
            let r = dkwq(id); if (r) return r;
            r = document.createElement('div'); r.id = id; r.className = 'dkw-room'; r.hidden = true;
            const close = () => (shut || dkwClose)();
            r.addEventListener('pointerdown', e => { if (e.target !== r) return; if (window.dkRoomPass && dkRoomPass(e, close)) return; if (window.dkDrawerOwns && dkDrawerOwns(r) && window.deskTapAt && deskTapAt(e.clientX, e.clientY)) return; close(); });   // 🗄 서랍에서 내려온 창 밖 = 그 자리 책상 톡 (같은 서랍 = 닫기 · 다른 서랍 = 이건 닫고 그 서랍 · 도련 11-05)
            document.body.appendChild(r); return r;
        }
        /* 🗄️ 서랍 창 하나로 (도련 11-21 · ✏️ 문구함 · 📔 📒 🧩 책 서랍 = 같은 창 · 공통 뼈대 + 서랍마다 다른 것만)
           모양 = 진짜 나무 서랍 (시안 131 나 · 도련 12-29 · 나무 상자 그림 = dkwWood) : 안쪽 뒷벽 = 걸러 보기 이름표 · 바닥 = 칸막이 진열 (dkShelf) · 앞판 = 손잡이 둘 + 이름표(이름 · 어느 칸) + 덧붙일 버튼 · 앞판 색 = 그 칸 색 (dkSlotPaint) · 책상 위 그 서랍장에서 커지며 나와요
           op = { k, u, s : 그 칸 · title, sub, label : 이름 · tools : 위 줄에 더할 버튼 html · cats, inn : 걸러 보기 · 서랍 안 id · foot : 아래 줄 html · cls : 창 class 더하기 · shut : 닫기 }
           → 서랍 창 (그 안을 그리는 건 서랍마다 · dkFilterBar · dkShelf) */
        /* 🪵 나무 서랍 상자 그림 하나 (시안 131 나 · 도련 12-29 · 🗄️ 문구함 · 책 · 앱 서랍 .dkw-drawer · 🏷 스티커 서랍 .bkd 가 같이)
           뒤 테두리 · 안쪽 벽 셋 · 바닥 · 앞판을 지금 크기에 맞게 그려요 (든 만큼 높이가 달라져요) · 앞판 색 = css --db (dkSlotPaint) · 선 = --dk */
        function dkwWood(box) {
            const bk = box && box.querySelector('.dkw-dtop, .bkd-top'), fr = box && box.querySelector('.dkw-dfront, .bkd-front'); if (!bk || !fr) return;
            const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'dkw-wood'); sv.setAttribute('aria-hidden', 'true'); sv.dataset.an = 1; box.prepend(sv);
            const w0 = '#fbe9cf', ln = '#b98c62', id = 'wd' + Math.random().toString(36).slice(2, 7); let sig = '';
            const pl = P => 'M' + P.map(p => p.map(v => Math.round(v * 10) / 10).join(' ')).join('L') + 'z', pa = (d, f, w, x) => `<path d="${d}" fill="${f}"${w ? ` stroke="${ln}" stroke-width="${w}" stroke-linejoin="round"` : ''} ${x || ''}/>`;
            const draw = () => {
                const W = box.clientWidth, y1 = bk.offsetTop + bk.offsetHeight, y2 = fr.offsetTop, H = y2 + fr.offsetHeight; if (!W || y2 <= y1) return;
                const s = [W, y1, y2, H].join(); if (s === sig) return; sig = s;
                const q = W < 620 ? .55 : 1, X = x => W - x, f = 22 * q, b = f + 9 * q, tb = 15 * q, tf = 17 * q, sd = 18 * q, y0 = 8, yi = y0 + 14;
                const ib = b + tb, iF = f + tf, fb = ib + sd * .62, ff = iF + sd, F = pl([[fb, y1], [X(fb), y1], [X(ff), y2], [ff, y2]]);
                box.style.setProperty('--sd', Math.ceil(ff) + 'px');
                const fx = 4, fw = W - 8, fh = H - y2 - 13, r = Math.min(20, fh / 3);
                const face = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
                const top = pl([[fx + 8, y2], [W - fx - 8, y2], [W - fx, y2 + 21], [fx, y2 + 21]]), fc = face(fx, y2 + 13, fw, fh, r), body = `style="fill:var(--db);stroke:var(--dk)" stroke-width="3.2" stroke-linejoin="round"`;
                sv.setAttribute('viewBox', `0 0 ${W} ${H}`); sv.setAttribute('width', W); sv.setAttribute('height', H);
                sv.innerHTML = `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3a3a" stop-opacity=".22"/><stop offset="1" stop-color="#6b3a3a" stop-opacity="0"/></linearGradient><linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="${ff}" x2="${fb + 24}" y1="0" y2="0"><stop offset="0" stop-color="#6b3a3a" stop-opacity=".16"/><stop offset="1" stop-color="#6b3a3a" stop-opacity="0"/></linearGradient>`
                    + pa(pl([[b, y0], [X(b), y0], [X(f), y2], [f, y2]]), '#fdf1e0', 3)
                    + pa(pl([[ib, yi], [X(ib), yi], [X(fb), y1], [fb, y1]]), '#edd8bf', 2.2) + pa(pl([[ib, yi], [fb, y1], [ff, y2], [iF, y2]]), '#e3cab2', 2.2) + pa(pl([[X(ib), yi], [X(fb), y1], [X(ff), y2], [X(iF), y2]]), '#f5e2c9', 2.2)
                    + pa(F, '#fff7ea', 2.2) + `<rect x="${ff}" y="${y1}" width="${W - 2 * ff}" height="${Math.min(20, y2 - y1)}" fill="url(#${id}a)"/>` + pa(F, `url(#${id}b)`)
                    + `<path d="${top}" ${body}/><path d="${top}" fill="#fff" opacity=".42"/><path d="${fc}" ${body}/>`
                    + `<path d="M${fx + 5} ${H - 15}a${r - 4} ${r - 5} 0 0 0 ${r - 4} ${r - 6}h${fw - 2 * r - 2}a${r - 4} ${r - 5} 0 0 0 ${r - 4} ${6 - r}" fill="none" stroke="#6b3a3a" stroke-width="5" opacity=".1"/><path d="M${fx + 20} ${y2 + 20}h${fw - 40}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`
                    + `<path d="${face(fx + 22, y2 + 28, fw - 44, fh - 30, 11)}" fill="#fff" fill-opacity=".2" stroke="#6b3a3a" stroke-opacity=".3" stroke-width="2.4"/>`;
            };
            const ro = new ResizeObserver(() => { if (!sv.isConnected) { ro.disconnect(); return; } draw(); }); [box, bk, fr].forEach(n => ro.observe(n)); if (box.querySelector('.dkw-din')) ro.observe(box.querySelector('.dkw-din'));
            draw();
        }
        window.dkwWood = dkwWood;
        async function dkDrawerWin(id, op) {
            const r = dkwRoom(id, op.shut);
            r.innerHTML = `<div class="dkw-drawer${op.cls ? ' ' + op.cls : ''}"><div class="dkw-dtop"><div class="dkw-cats" id="${op.cats}"></div></div><div class="dkw-din" id="${op.inn}"></div>`   // ✕ 닫기 · 아래 안내 줄 = 영구 삭제 (도련 11-23 · 1420 · 닫기 = 창 밖 · 서랍 톡)
                + `<div class="dkw-dfront" title="${htmlEsc(op.title || '')}"><i class="dkw-knob"></i><span class="dkw-lbl">${String(op.label || '').replace(/^\S+\s/, '')}<small>${htmlEsc(op.sub || '')}</small></span><i class="dkw-knob"></i>${op.tools || ''}</div></div>`;   // 이름표 = 글씨만 (앞 그림 글자는 빼요)
            const box = r.querySelector('.dkw-drawer'); dkwWood(box);
            await dkSlotPaint(box, op.k, op.u, op.s, [248, 191, 205]);         // 🎨 서랍 색 = 그 칸 색 (스티커 서랍과 같은 함수)
            return r;
        }
        function dkDrawerShow(r, u, paint) { dkwShow(r); if (paint) paint(); dkwFly(r.querySelector('.dkw-drawer'), u && dkwItemEl(u)); }   // 보이게 한 뒤 안을 그려요 (줄이 넘치는지 재야 해서) · 그 서랍장 자리에서 커지며 나와요
        window.dkDrawerWin = dkDrawerWin; window.dkDrawerShow = dkDrawerShow;
        /* 🚛 서랍 🗑 버리기 = 고르는 창 하나 (도련 11-23 · 1420 · ✏️ 문구함 · 📒 스티커첩 · 🧩 표지 · 내지 서랍 같이 · 🗄️ 스티커 서랍 basket.js bkBin 과 같은 모양)
             list = [{ id, el | html }] → 고른 id 들 (취소 = []) · note = 창 아래 작은 글 한 줄 */
        const DKW_BINB = '<button type="button" class="bkd-chip dkw-binb" title="버리기">🗑<span>버리기</span></button>';   // 서랍 위 '🗑 버리기' 글씨 버튼 (스티커 서랍과 같은 모습)
        function dkBinPick(nm, list, note) {
            return new Promise(ok => {
                const el = document.createElement('div'); el.className = 'shx-pop ish-pick dkb-pick';
                el.innerHTML = `<div class="alert-card ish-card"><b class="shx-t">🗑 버릴 ${htmlEsc(josa(nm, '을', '를'))} 골라요</b>${note ? `<small class="ish-note">${note}</small>` : ''}<div class="ish-grid"></div>`
                    + `<div class="alert-btns"><button type="button" class="btn btn-primary" data-ok>🚛 버리기</button><button type="button" class="btn" data-no>취소</button></div></div>`;
                const g = el.querySelector('.ish-grid');
                list.forEach(x => { const l = document.createElement('label'); l.className = 'ish-it'; l.innerHTML = `<input type="checkbox" value="${htmlEsc(x.id)}"><span class="ish-card-in"></span>`; const c = l.querySelector('.ish-card-in'); if (x.el) c.appendChild(x.el); else c.innerHTML = x.html || ''; g.appendChild(l); });
                document.body.appendChild(el);
                el.querySelector('[data-no]').onclick = () => { el.remove(); ok([]); };
                el.querySelector('[data-ok]').onclick = () => { const ids = [...el.querySelectorAll('input:checked')].map(i => i.value); if (!ids.length) return; el.remove(); ok(ids); };
            });
        }
        window.dkBinPick = dkBinPick; window.DKW_BINB = DKW_BINB;
        function dkwFly(box, el) {                                                // 책상 위 그 소품 자리에서 커지며 나와요
            if (!el) { box.animate([{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); return; }
            const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (!b.width) return;
            const s = Math.max(.08, Math.min(a.width / b.width, a.height / b.height));
            const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
            box.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.08)' });
        }
        /* 🔍 가벼운 보관함 확대 (도련 11-11 · ✏️ 펜꽂이 · 🎀 마테 정리함 · 🧺 책 바구니 같은 모습) : 책상 위 작은 소품은 비워 두고 (들어 올린 것처럼) · 닫으면 큰 소품이 날아가 제자리로 들어가요 · 닫기 버튼 없이 밖 톡 */
        function dkwZoomIn(room, box, el, extra) {
            const away = [el].concat(extra || []).filter(Boolean); away.forEach(x => x.classList.add('dkz-away'));
            room._away = away; room._box = box; room._src = el; room.classList.remove('leaving');
            dkwShow(room); dkwFly(box, el);
        }
        function dkwZoomOut(room, fast) {
            if (!room || room.hidden || room._out) return Promise.resolve();
            const box = room._box, el = room._src, away = room._away || [];
            const done = () => { room._out = null; room.hidden = true; room.classList.remove('show', 'leaving'); room.innerHTML = ''; away.forEach(x => x.classList.remove('dkz-away')); room._away = null; };
            if (fast || !box || !el || !el.isConnected || calmMotion()) { done(); return Promise.resolve(); }
            const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
            if (!b.width || !a.width) { done(); return Promise.resolve(); }
            const s = Math.max(.08, Math.min(a.width / b.width, a.height / b.height)), dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
            room.classList.add('leaving');
            return room._out = new Promise(ok => {
                const an = box.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
                let fin = false; const end = () => { if (fin) return; fin = true; done(); ok(); };
                an.onfinish = end; setTimeout(end, 600);
            });
        }
        window.dkwZoomIn = dkwZoomIn; window.dkwZoomOut = dkwZoomOut;
        function dkwClose() {
            const tr = dkwq('dkwTray'); if (tr && !tr.hidden && window.dkDrawerOwns && dkDrawerOwns(tr)) { dkDrawerShut(true); return; }   // 🗄 서랍에서 내려온 문구함 = 위로 올라가며 서랍도 닫혀요 (도련 11-05 · 그다음 이 함수가 다시 불려 닫아요)
            { const c = dkwq('dkwCup'); if (c && !c.hidden) dkwZoomOut(c); }   // ✏️ 큰 펜꽂이 = 날아가 제자리로
            ['dkwTray'].forEach(id => { const r = dkwq(id); if (r && !r.hidden) { r.classList.remove('show'); setTimeout(() => { r.hidden = true; }, 180); } });
            document.documentElement.classList.remove('dkw-on');
            dkwDeskSoon();
        }
        const dkwShown = () => ['dkwCup', 'dkwTray'].some(id => { const r = dkwq(id); return r && !r.hidden; });
        function dkwShow(r) { r.hidden = false; requestAnimationFrame(() => r.classList.add('show')); document.documentElement.classList.add('dkw-on'); }
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && dkwShown() && !document.querySelector('.modal[style*="flex"]')) { e.stopPropagation(); dkwClose(); } }, true);

        /* ---------- ✏️ 펜꽂이 ---------- */
        /* 🧺 펜꽂이 앞벽 (도련 11-02 · 바구니처럼) = 상품공방에서 도련이 올린 '앞벽' 그림 + 입구 · 없으면 앞벽 없이 (자동으로 만들지 않아요) */
        function dkwFrontFor(el) {                                                // 이 펜꽂이 소품의 앞벽 · 입구 (상품 것) · 없으면 null
            const d = dkDef(el); return d.front && d.mouth ? { fm: new URL(d.front, location.href).href, mouth: d.mouth } : null;
        }
        const dkwPenOut = () => window.pcOutIds ? pcOutIds() : [];                // ✏️ 손에 든 · 페이지에 놓인 필기구 (js/draw.js)
        const dkwCupList = u => dkwHere(u).filter(id => !dkwOut(id));             // 그 펜꽂이에 꽂혀 있는 것 (페이지에 꺼내 둔 것은 빼요)
        /* 펜꽂이 장면 = 그 소품 그림 + 꽂힌 도구 + 앞벽 (책상 위 작은 것 · 다가온 큰 것 모두 이것) */
        function dkwCupScene(host, u, src, F, W, H, fl, big, skip) {               // skip = 빼고 그릴 것 (✏️ 손에 든 · 내려놓은 필기구)
            const m = F.mouth, mo = fl ? [100 - m[1], 100 - m[0], m[2]] : m;      // ↔ 좌우 바꾼 소품 = 입구도 반대로
            const ids = dkwCupList(u).filter(id => !(skip && skip.includes(id))), n = ids.length, l = mo[0] / 100 * W, rr = mo[1] / 100 * W, top = mo[2] / 100 * H, base = top + (H - top) * .45;
            const sc = H / 330;                                                   // 다가온 펜꽂이 높이 330 기준
            const tools = ids.map((id, i) => {
                const f = n === 1 ? .5 : i / (n - 1), x = l + (rr - l) * (.1 + .8 * f), a = (f - .5) * Math.min(36, 6 + n * 2.6), pen = dkwIsPen(id);
                const h = Math.round(sc * 250 * +dkwP(id).꽂이길이 * (n > 14 ? .92 : 1)), y = base - h + (i % 3) * 7 * sc;
                return `<${big ? 'button type="button"' : 'i'} class="dkw-t${pen ? ' pen' : ' ' + cabGOf(id)}${big && dkwTwzNow(id) ? ' now' : ''}" data-id="${htmlEsc(id)}"${big ? ` title="${htmlEsc(dkwName(id))}"` : ''} style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;height:${h}px;--a:${a.toFixed(1)}deg;z-index:${i % 2 ? 2 : 1}">${dkwArt(id)}</${big ? 'button' : 'i'}>`;
            }).join('');
            host.innerHTML = `<img class="dkw-cupimg" src="${htmlEsc(src)}" alt=""${fl ? ' style="transform:scaleX(-1)"' : ''} draggable="false"><div class="dkw-tools">${tools}</div>`
                + (!F.fm ? '' : `<i class="dkw-cupfm"${fl ? ' style="transform:scaleX(-1)"' : ''}><i style="--fm:url('${htmlEsc(F.fm)}')"><img src="${htmlEsc(src)}" alt="" draggable="false"></i></i>`);
            host.dataset.l = l.toFixed(1); host.dataset.r = rr.toFixed(1); host.querySelectorAll('.dkw-t').forEach(t => dkwPullWire(t, !big));   // ↔ 옆으로 밀 수 있는 곳 = 입구 안 (📌 책상 위 작은 펜꽂이도 · 도련 11-11)
        }
        /* 🪑 책상 위 펜꽂이에도 내가 꽂은 도구가 꽂혀 보여요 (바구니의 다이어리처럼 · 앞벽 뒤) */
        function dkwDeskPaint() {
            try { dkwSweep(); } catch (e) { console.warn('🏠 문구 집', e); }
            dkwCupRepaint();                                                      // ✏️ 떠 있는 큰 펜꽂이도 (꺼내고 넣은 그대로)
            const cups = dkwDesk() ? dkOnDesk().filter(o => dkwIsCupU(o.u)).map(o => o.u) : [];
            document.querySelectorAll('#deskStage .desk-item > .dkw-desk').forEach(x => { if (!cups.includes(x.parentNode.dataset.u)) x.remove(); });
            cups.forEach(u => {
                const el = dkwItemEl(u); if (!el) return;
                const img = el.querySelector(':scope > img'), F = img && dkwFrontFor(el); if (!F) return;   // 앞벽이 없으면 책상 위에는 그림 그대로
                let host = el.querySelector(':scope > .dkw-desk'); if (!host) { host = document.createElement('div'); host.className = 'dkw-desk'; el.appendChild(host); }
                dkwCupScene(host, u, img.src, F, el.offsetWidth || parseFloat(el.style.width), el.offsetHeight || parseFloat(el.style.height), el.classList.contains('dk-fl'), false);
            });
            if (window.dkSeePaint) dkSeePaint();                                  // 🔍 투명 서랍 칸에 든 문구도 (js/deskdrawer.js · 도련 12-06)
        }
        let dkwDpT = 0; const dkwDeskSoon = () => { clearTimeout(dkwDpT); dkwDpT = setTimeout(() => { try { dkwDeskPaint(); } catch (e) { console.warn('✏️ 책상 펜꽂이', e); } }, 120); };
        new MutationObserver(dkwDeskSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   // 다이어리를 펴고 접을 때 (꺼낸 도구가 돌아오면)
        async function dkwCupOpen(u, need) {
            if (!dkwDesk()) return;
            const el = dkwItemEl(u); if (!el) return;
            const img = el.querySelector(':scope > img'), F = img && (dkwFrontFor(el) || { fm: '', mouth: [15, 85, 45] }), r = dkwRoom('dkwCup');   // 앞벽이 없으면 = 도구가 그림 앞에 (가리지 않아요)
            const d = dkDef(el);
            const H = Math.min(380, Math.round(innerHeight * .5)), W = Math.round(H * (d.w || el.offsetWidth) / (d.h || el.offsetHeight));
            r.innerHTML = `<div class="dkw-cupbox">
                <p class="dkw-hint"></p>
                <div class="dkw-cupart" style="width:${W}px;height:${H}px"></div></div>`;   // 닫기 = 밖 톡 · 통 톡 (도련 11-11 · 11-13 서랍처럼 · 버튼 없이)
            const host = r.querySelector('.dkw-cupart');
            r._cup = { u, src: img.src, F, W, H, fl: el.classList.contains('dk-fl'), need };
            dkwCupRepaint(true);
            host.addEventListener('click', e => { if (!e.target.closest('.dkw-t')) dkwClose(); });   // 🧺 통 톡 = 제자리로 (도구 톡은 그대로 · 도련 11-13)
            dkwZoomIn(r, host, el);                                                // 🔍 책상 위 작은 펜꽂이는 비워 두고 · 큰 펜꽂이가 그 자리에서 날아와요
        }
        /* ✏️ 다가온 큰 펜꽂이 다시 그리기 (도련 11-13 · 서랍처럼 : 몇 개를 빼도 그대로 떠 있고 · 빠진 것은 바로 빠져 보여요) */
        function dkwCupRepaint(first) {
            const r = dkwq('dkwCup'), c = r && (first || (!r.hidden && !r._out)) && r._cup, host = c && r.querySelector('.dkw-cupart'), hint = c && r.querySelector('.dkw-hint'); if (!host || host.querySelector('.dkw-t.grab')) return;   // 잡고 있는 동안은 그대로
            const n = dkwCupList(c.u).length, out = dkwHere(c.u).filter(dkwOut).length;
            hint.innerHTML = (n ? '도구를 잡고 <b>위로 쏙</b> 끌어 올리면 손에 들어요 · <b>옆으로 밀면</b> 비켜나요' : '펜꽂이가 비었어요 · <b>🛍️ 봉투</b>에서 문구를 끌어다 꽂아요') + (out ? `<small>꺼내 둔 도구 ${out}개</small>` : '');
            if (c.F) dkwCupScene(host, c.u, c.src, c.F, c.W, c.H, c.fl, true);
            if (c.need) host.querySelectorAll('.dkw-t').forEach(t => { if (cabGOf(t.dataset.id) === c.need) t.classList.add('need'); });
        }
        /* ✋ 뽑기 = 잡고 위로 끌어 올려요 (도련 11-02 · 톡 = 안 뽑혀요 · 현실처럼) : 110px 넘게 올리면 쏙 · 덜 올리고 놓으면 제자리로
           ↔ 옆으로 밀면 비켜나요 (도련 11-03 · 예전 펜꽂이처럼) : 놓아도 민 자리 · 기울기 그대로 · 잡은 것이 맨 앞 → 뒤에 가린 것을 골라요 */
        const DKW_PULL = 110; let dkwZ = 10;
        function dkwPullWire(b, desk) {                                           // ✋ 펜꽂이 도구 : 옆으로 밀기 · 위로 쏙 뽑기 (큰 펜꽂이 · 📌 책상 위 작은 펜꽂이 같게 · 도련 11-11)
            let p = null;
            const S = () => desk ? (DK.s || 1) : 1, PULL = desk ? 46 : DKW_PULL;  // 작은 펜꽂이 = 책상 그림 배율 (화면에서 움직인 만큼)
            const place = up => { const k = 1 - Math.min(1, up / PULL); b.style.transform = `translateX(-50%) translateY(${(-up / S()).toFixed(1)}px) rotate(calc(var(--a) * ${k.toFixed(2)}))`; };
            b.addEventListener('pointerdown', e => {
                if (e.button > 0 || b.classList.contains('pull')) return;
                if (desk && (DK.edit || !dkwDesk())) return;                        // 🛠 꾸미는 동안 = 펜꽂이를 옮겨요
                e.preventDefault(); if (desk) e.stopPropagation();                 // 작은 펜꽂이 통 톡(확대)으로 가지 않게
                try { b.setPointerCapture(e.pointerId); } catch (er) {}
                const host = b.parentNode.parentNode;
                p = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, x0: parseFloat(b.style.left), a0: parseFloat(b.style.getPropertyValue('--a')) || 0, L: +host.dataset.l, R: +host.dataset.r };
                b.classList.add('grab'); b.style.zIndex = ++dkwZ;                    // 잡은 것이 맨 앞
            });
            b.addEventListener('pointermove', e => {
                if (!p || e.pointerId !== p.id) return;
                const up = Math.max(0, p.y - e.clientY), dx = e.clientX - p.x;
                if (up > 4 || Math.abs(dx) > 3) p.moved = true;
                const x = Math.max(p.L, Math.min(p.R, p.x0 + dx / S()));             // ↔ 입구 안에서만
                b.style.left = x.toFixed(1) + 'px'; b.style.setProperty('--a', Math.max(-24, Math.min(24, p.a0 + (x - p.x0) * .15)).toFixed(1) + 'deg');   // 민 쪽으로 기울어요
                place(up);
                if (up > PULL) {                                                 // 쏙 뽑혔어요
                    const id = b.dataset.id; p = null; b.classList.remove('grab'); b.style.transform = '';
                    buzz(12);
                    if (window.dkCarry) { dkwManual(id, b, e); b.style.opacity = '0'; }   // 🧺 큰 펜꽂이는 그대로 떠 있어요 (도련 11-13 · 서랍처럼 · 통 · 밖 톡 = 제자리로)   // 뽑은 채로 끌어요 → 놓은 곳 (보관함 = 넣기 · 그 밖 = 손에 · 도련 11-11)
                    else { b.classList.add('pull'); setTimeout(() => dkwUse(id), 260); }
                }
            });
            const end = e => {
                if (!p || e.pointerId !== p.id) return;
                const tap = !p.moved; p = null; b.classList.remove('grab'); b.style.transform = '';   // 덜 뽑았으면 쏙 내려가요 (민 자리는 그대로)
                if (tap && desk && e.type === 'pointerup') { dkwFlyUse(b.dataset.id, b); return; }   // 📌 작은 펜꽂이 톡 = 가운데로 와서 손에
                if (tap && twzNoHand(b.dataset.id)) { dkwTwzPick(b.dataset.id); return; }   // 🪡 핀셋 톡 = 고르기
                if (tap) { rePop(b, 'nudge'); dkwSay('✋ 잡고 위로 쏙 끌어 올려요 · 옆으로 밀면 비켜나요', b); }
            };
            b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
        }

        /* ---------- 🗄️ 문구함 서랍 ---------- */
        /* 🪡 그 종류 문구가 든 곳을 열어요 (gdNeed · 그리기 펜꽂이의 '보관함') : 서랍 먼저 · 펜꽂이 · 없으면 알려 줘요 */
        function dkwGlowFor(need) {                                               // ✋ 그 문구가 밖에 떠 있으면 반짝 (도련 11-13 : 필요할 때 펜꽂이 · 서랍이 저절로 열리던 것은 없앴어요)
            const f = [...DKW.fl.keys()].find(id => cabGOf(id) === need); if (f && window.toolGlow) toolGlow(DKW.fl.get(f)); return !!f;
        }
        window.dkwGlowFor = dkwGlowFor;
        function dkwOpenFor(need) {
            if (!dkwDesk()) return;
            { const f = [...DKW.fl.keys()].find(id => !need || cabGOf(id) === need || (need === 'pen' && dkwIsPen(id))); if (f) { if (window.toolGlow) toolGlow(DKW.fl.get(f)); return; } }   // ✋ 그 문구가 밖에 떠 있으면 = 그걸 반짝 (서랍을 뒤지지 않아요 · '넣어 둔 핀셋이 없어요' 알림이 떴어요 · 도련 11-13)
            const at = dkwAt(), ids = dkwOwnAll().filter(id => at[id] && dkwPlaceOk(at[id]) && !dkwOut(id) && (!need || cabGOf(id) === need || (need === 'pen' && dkwIsPen(id))));
            const ps = [...new Set(ids.map(id => at[id]))].filter(p => { const u = String(p).split(':')[0], o = DK.items.find(x => x.u === u); return o && o.at === 'desk'; }).sort((a, b) => String(b).includes(':') - String(a).includes(':'));
            if (!ps.length) { if (window.showMsg) showMsg(`✏️ 책상 소품에 넣어 둔 ${htmlEsc(josa(need ? (GD_CAB.find(x => x[0] === need) || [])[1] || '문구' : '문구', '이', '가'))} 없어요.`); return; }
            const p0 = ps[0]; if (String(p0).includes(':')) dkwTrayOpen(need, p0); else dkwCupOpen(p0, need);
        }
        async function dkwTrayOpen(need, place) {
            if (!dkwDesk()) return;
            if (!place) { dkwOpenFor(typeof need === 'string' ? need : ''); return; }
            DKW.need = typeof need === 'string' ? need : null; DKW.place = place;
            { const c = dkwq('dkwCup'); if (c && !c.hidden) { c.classList.remove('show'); c.hidden = true; } }   // ✏️ 펜꽂이에서 왔으면 펜꽂이는 내려놓고
            const [hu, hs] = place.split(':');
            const r = await dkDrawerWin('dkwTray', { k: 'gd', u: hu, s: hs, title: '🗄️ 문구함', sub: dkwPlaceName(place), label: '✏️ 문구함', cats: 'dkwCats', inn: 'dkwIn', tools: DKW_BINB });   // 🗄️ 서랍 창 하나로 (책 서랍과 같은 창)
            DKW.f = { k: null, s: '' };                                          // 🗂 처음 = 전체 (꺼낼 문구 종류를 알면 그 칸막이)
            r.querySelector('.dkw-binb').onclick = dkwBinGo;                       // 🗑 버리기 = 고르는 창 (도련 11-23 · 1420 · 예전 🗑 아이콘 → 톡 모드는 영구 삭제)
            dkDrawerShow(r, hu, dkwTrayPaint);
        }
        async function dkwBinGo() {                                               // 🚛 이 서랍 문구를 골라 버리기 (js/skins.js gdBin · 상품 = 쓰레기차)
            const ids = dkwTrayList().all; if (!ids.length) { showMsg('버릴 문구가 없어요.'); return; }
            const pick = await dkBinPick('문구', ids.map(id => ({ id, html: `<span class="dkw-art">${dkwArt(id)}</span><b>${htmlEsc(dkwName(id))}</b>` })));
            if (!pick.length || !window.binAsk || !await binAsk(pick.length > 1 ? `문구 ${pick.length}개` : gdBinName(pick[0]))) return;
            for (const id of pick) await gdBin(id, true);
            binTold(''); dkwTrayPaint();
        }
        /* 🗄️ 문구함 서랍 (도련 11-20 · 1359 : 열면 여러 종류가 다채롭게 · 필요한 종류는 위 칸막이 이름을 눌러 자세히)
           위 = 종류 버튼 [전체 N] [필기구 N] [양면테이프 N] [칼 N] [자 N] … (문구 종류 하나씩 · 1362 · 버튼 차례 = 문구 종류 표 차례 · 필기구 먼저)
           전체 = 종류마다 돌아가며 하나씩 (필기구 · 가위 · 테이프 · 자 · 다시 필기구 …) · 칸막이 안 = 최근에 넣은 것부터 (dkwAtPut 기록 차례)
           서랍 안 = js/desk.js dkShelf (첫 줄부터 · 3줄까지 보이고 넘으면 슬라이더로 내려요 · 끌면 꺼내기 · 보이는 만큼만 그려요 · 책 서랍과 같은 것 · 1363) */
        const dkwKindName = id => dkwIsPen(id) ? '필기구' : ((GD_CAB.find(x => x[0] === cabGOf(id)) || [])[1] || '문구');   // 🗂 걸러 보기 = 문구 종류 하나씩 (도련 11-20 · 1362 · 예전 = 상품 '서랍칸' 묶음 이름)
        function dkwTrayList(place) {                                             // → { cats: [[이름, [id 최근 먼저]]], all: 전체 차례 } · place = 그 서랍 (없으면 지금 열린 서랍 · 🔍 투명 칸도 같은 차례)
            place = place || DKW.place;
            const at = dkwAt(), mine = new Set(dkwHere(place)), rank = new Map(dkwOwnAll().map((id, i) => [id, i]));
            const ids = Object.keys(at).filter(id => at[id] === place && mine.has(id) && !dkwOut(id)).reverse();   // ✋ 밖에 나온 문구는 서랍에 없어요 (도련 11-11)
            const M = new Map();
            ids.forEach(id => { const sn = dkwKindName(id); if (!M.has(sn)) M.set(sn, []); M.get(sn).push(id); });
            const cats = [...M].sort((x, y) => Math.min(...x[1].map(i => rank.get(i))) - Math.min(...y[1].map(i => rank.get(i))));
            const all = []; for (let i = 0; cats.some(c => c[1][i]); i++) cats.forEach(c => { if (c[1][i]) all.push(c[1][i]); });
            return { cats, all };
        }
        /* 🪡 핀셋 = 꺼내기 대신 고르기 (도련 12-29 · js/skins.js TWZ_MODE) : 톡 = ✔ 사용 중 → 다이어리 옆에 그 핀셋이 떠 있어요 · 끌어서 다른 보관함으로 옮기기는 그대로 */
        const dkwTwzNow = id => twzNoHand(id) && gdMain('tweez') === id;
        function dkwTwzPick(id) { gdMainSet('tweez', id); buzz(8); dkwTwzRe(); }
        function dkwTwzRe() { const tr = dkwq('dkwTray'); if (tr && !tr.hidden) dkwTrayPaint(); dkwCupRepaint(); }
        function dkwTrayPaint() {
            const inn = dkwq('dkwIn'), bar = dkwq('dkwCats'); if (!inn) return;
            const { cats, all } = dkwTrayList();
            if (DKW.f.k == null) { const c = DKW.need && cats.find(c => c[1].some(id => cabGOf(id) === DKW.need)); DKW.f.k = c ? c[0] : ''; }   // ✏️ 그 문구를 찾아 열었으면 = 그 칸막이
            const list = dkFilterBar(bar, all.map(id => ({ id, k: dkwKindName(id) })), DKW.f, dkwTrayPaint);   // 🗂 걸러 보기 한 줄 (js/desk.js · 책 서랍과 같은 것)
            const card = id => {
                const pg = dkwOut(id), need = DKW.need && cabGOf(id) === DKW.need;
                return `<div class="dkw-it${need ? ' need' : ''}${dkwIsPen(id) ? ' pen' : ''}" data-id="${htmlEsc(id)}"><button type="button" class="dkw-use" title="${twzNoHand(id) ? '고르기' : '꺼내 쓰기'}"><span class="dkw-art">${dkwArt(id)}</span><b>${htmlEsc(dkwName(id))}</b>${pg ? '<em>페이지에</em>' : dkwTwzNow(id) ? '<em>✔ 사용 중</em>' : ''}</button></div>`;
            };
            const g = list.length ? dkShelf(inn, list, card, 94, 136) : null;   // 🗄️ 서랍 안 진열 = 책 서랍과 같은 것 (js/desk.js dkShelf · 1363)
            if (!g) inn.innerHTML = '<div class="dkw-none">서랍이 비었어요 · 🛍️ 봉투에서 문구를 끌어다 넣어요</div>';
            inn.onclick = e => {                                                   // 톡 = 꺼내 쓰기
                const it = e.target.closest('.dkw-it'); if (!it || (g && g._drag)) return;
                const id = it.dataset.id;
                if (e.target.closest('.dkw-use')) dkwFlyUse(id, it.querySelector('.dkw-art') || it);   // 톡 = 화면 가운데로 날아와 손에 (도련 11-11)
            };
        }
        /* 🗄️ 서랍이 열려 있을 때 넣는 길 둘 (도련 11-12) : 밖에 나온 문구를 ① 열린 문구함(위 창) 안으로 끌어 놓거나 ② 그 서랍장에 끌어 놓으면 = 고르기 없이 그 서랍에 · 바로 위 창에 보여요
           부르는 곳 = js/deskmove.js dropOn (떠 있는 문구 끌기) · 아래 꺼낸 문구 줄 끌기 (dkwOutGrab) → true = 넣었어요 */
        function dkwTrayInto(id, x, y) {
            const r = dkwq('dkwTray'); if (!r || r.hidden || !DKW.place || !dkwDesk()) return false;
            const u = String(DKW.place).split(':')[0];
            if (!dkDrawerHit(r.querySelector('.dkw-drawer'), u, x, y)) return false;   // 🗄️ 넣는 자리 = 하나로 (js/deskmove.js)
            dkwBackOne(id, true); dkwAtPut(id, DKW.place); if (DKW.f && DKW.f.k && dkwKindName(id) !== DKW.f.k) DKW.f.k = ''; dkwTrayPaint();   // 다른 종류를 보고 있었으면 = 전체로 (넣은 것이 보이게)
            const it = dkwq('dkwIn') && dkwq('dkwIn').querySelector(`.dkw-it[data-id="${CSS.escape(id)}"]:not([aria-hidden])`);
            if (it) { it.scrollIntoView({ block: 'nearest', inline: 'nearest' }); it.animate([{ transform: 'translateY(-26px) scale(1.25)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }   // 쏙 들어가는 모습
            if (window.dkbPulse) { const h = dkwItemEl(u); if (h) dkbPulse(h); }
            setTimeout(dkwBackPaint, 0);
            return true;
        }
        window.dkwTrayInto = dkwTrayInto;

        /* ---------- 꺼내 쓰기 ---------- */
        async function dkwReady() {                                               // 📔 책상 위 다이어리를 펴고 · 표지면 열어요
            const H = document.documentElement;
            if (!H.classList.contains('desk-show') && window.deskOpenDiary) { deskOpenDiary(); await dkwWait(720); }
            if (!isCoverOpen && typeof openCoverAnimated === 'function') { openCoverAnimated(); for (let i = 0; i < 40 && !isCoverOpen; i++) await dkwWait(80); await dkwWait(200); }
            if (!isCoverOpen) { if (window.showMsg) showMsg('📔 다이어리를 펴면 문구를 쓸 수 있어요.'); return false; }
            return true;
        }
        /* ✋ 떠 있는 문구 (도련 11-11 · 💻 📲 책상 = 다이어리 따로 · 상품 따로) : 다이어리가 닫혀 있을 때 꺼낸 문구 · 다이어리를 접을 때 페이지에 있던 문구는
             쓰는 크기 · 방향 그대로 공중에 떠 있어요 (다이어리와 같이 사라지지 않아요 · 📱 하단 메뉴는 예전처럼 페이지 안)
             - 끌기 = 옮기기 (보관함에 놓으면 = 넣기 · 한 번 골라요) · 톡 = 다이어리가 펼쳐져 있으면 그 자리에서 손에 · 접혀 있으면 '다이어리를 펴면 써요'
             - 아래 꺼낸 문구 줄 ✕ = 제자리로 (다이어리가 접혀 있어도) */
        const dkwOpenNow = () => document.documentElement.classList.contains('desk-show') && isCoverOpen;
        DKW.fl = new Map();                                                     // id → 떠 있는 그림
        function dkwFloat(id, x, y) {
            dkwFloatOff(id, true);
            const pen = dkwIsPen(id), P = pen && window.pkAll ? pkAll().find(t => t.id === id) : null, pic = window.gdPic ? gdPic(id) : null;
            const rf = id.startsWith('ruler-') && window.rlFloatArt ? rlFloatArt(id) : null;   // 📏 자 = 페이지 자와 같은 눈금 자 · 같은 길이 (민무늬 큰 '가상의 자' 없앰 · 도련 11-13)
            const sz = pen && P && P.box ? P.box : rf ? [rf.w, rf.h] : (pic && pic.size ? pic.size : [40, 140]);   // 📏 자 = 쓰는 크기(진짜 cm) 그대로 (도련 11-12 : 공중의 자가 너무 작았어요)
            const el = document.createElement('div'); el.className = 'dkw-fl' + (pen ? ' pen' : ''); el.dataset.id = id;
            el.innerHTML = `<i style="width:${sz[0]}px;height:${sz[1]}px;rotate:${pen ? (typeof handLeft === 'function' && handLeft() ? 145 : -145) : -28}deg">${rf ? rf.svg : window.gdPicSvg ? gdPicSvg(id) : dkwArt(id)}</i>`;   // ✏️ 손에 든 모습 그대로 (연필심이 왼쪽 아래 · js/draw.js PC_ANG)
            el.style.left = x + 'px'; el.style.top = y + 'px';
            el._ang = pen ? (typeof handLeft === 'function' && handLeft() ? 145 : -145) : -28;
            el._tip = pen && P && P.tip ? [P.tip[0] - sz[0] / 2, P.tip[1] - sz[1] / 2] : [0, 0];   // 연필심 = 마우스 끝 (손에 든 것처럼)
            document.body.appendChild(el); DKW.fl.set(id, el); dkwFlWire(el); if (dkwDiaryUp()) dkwSel(id, true); dkwDeskSoon();   // 🪑 책상모드에서 꺼내면 = 마우스에 안 붙어요 (도련 11-12)
            return el;
        }
        function dkwFloatOff(id, quiet) { const el = DKW.fl.get(id); if (!el) return false; el.remove(); DKW.fl.delete(id); if (DKW.sel === id) { DKW.sel = null; document.body.classList.remove('dkw-follow'); } if (!quiet) dkwDeskSoon(); return true; }
        /* 🖱 마지막으로 만진 것 = 마우스에 붙어 따라와요 (도련 11-11 · 손에 든 것처럼 · 연필심이 마우스 끝) : 다이어리 페이지 클릭 = 그 자리에서 쓰기 · 들어갈 보관함 클릭 = 넣기 · 다른 곳 클릭 = 그 자리에 내려놔요 (떠 있어요) */
        /* 🪑 책상모드(책상이 보여요 · 다이어리가 접힌 채 떠 있어도)에서는 마우스에 붙지 않아요 (도련 11-12) · 📔 다이어리모드(표지를 펼쳐 바탕이 깔림 = html.dk-bgon)에서만 따라와요
           책상모드에서 고른 것(톡)은 표시만 → 📔 다이어리 톡 · 표지 밀기 = 든 채로 펼치기 (1134 : 로그인 첫 번 접힌 채 떠 있을 때 붙은 손이 표지 밀기를 먹었어요) */
        const dkwDiaryUp = () => document.documentElement.classList.contains('dk-bgon');
        /* 🪑 책상모드도 붙어요 (도련 11-15 · 1228) : 톡 = 마우스에 붙어 따라와요 → 보관함(서랍장 · 펜꽂이 · 열린 서랍 창) 톡 = 넣기 · 다른 곳 톡 = 그 자리에 내려놔요
           다이어리가 접힌 채 떠 있을 때(desk-show · dk-bgon 아님)만 예전처럼 안 붙어요 (1134 : 표지 밀기를 먹었어요) */
        const dkwFollowOk = () => dkwDesk() && (dkwDiaryUp() || !document.documentElement.classList.contains('desk-show'));
        function dkwSel(id, quiet) { const was = DKW.sel; DKW.sel = id || null; if (!DKW.sel || !dkwFollowOk()) document.body.classList.remove('dkw-follow'); DKW.fl.forEach((el, k) => el.classList.toggle('sel', k === DKW.sel)); if (id && DKW.mouse && dkwFollowOk()) dkwFollow(DKW.mouse.x, DKW.mouse.y); if (id && id !== was && !quiet && window.toolGlow) toolGlow(DKW.fl.get(id)); }   // ✨ 고르면 핑크빛으로 한 번 반짝 (손에 들 때와 같은 toolGlow · 도련 11-12)
        /* ✋ 📔 다이어리모드 : 손에 든 문구가 페이지 밖으로 나가면 = 공중에 떠서 마우스를 따라와요 (🪡 핀셋처럼 화면 전체 · 도련 11-12) · ✏️ 필기구 (js/draw.js) · 🔪 칼 (js/stkcut.js) 도 여기로 (다른 문구는 js/skins.js gdLetAir)
           → 페이지 톡 = 그 자리에서 다시 손에 · 책상(다이어리 밖) 톡 = 고르기 풀림 (그 톡으로 책상모드로 넘어가지 않아요 · js/drive.js dkwAteAt) */
        window.dkwAirOut = (id, el) => !!id && !!el && dkwDesk() && dkwDiaryUp() && !!window.dkwAirPut && window.dkwAirPut(id, el, true);
        function dkwFollow(x, y) {
            const el = DKW.sel && DKW.fl.get(DKW.sel); if (!el) { document.body.classList.remove('dkw-follow'); return; }
            document.body.classList.add('dkw-follow');                          // 🖱 붙은 문구가 곧 마우스 (화살표 숨김 · 도련 11-13 · css body.dkw-follow)
            tipPlace(el, x, y, el._tip, el._ang);                                 // ✋ js/util.js (든 도구 끝 = 마우스)
        }
        addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse') return;
            DKW.mouse = { x: e.clientX, y: e.clientY };
            if (DKW.sel && !e.buttons && dkwFollowOk()) dkwFollow(e.clientX, e.clientY);
        }, { passive: true });
        addEventListener('pointerdown', e => {
            if (!DKW.sel || e.button > 0 || !dkwDesk()) return;   // 👆 손가락도 (도련 11-12 : 집어 든 다음 톡 = 그 자리)
            const t = e.target, id = DKW.sel;
            if (cabGOf(id) === 'tweez' && dkwOpenNow() && !(t.closest && t.closest('.dkw-fl, .dkw-strip, .modal, .dkw-room, .desk-top-r, .toolbar, .page-header, #customAlertModal, .dk-vol, #coverPage, #dkModeX'))) {   // 🪡 붙은 핀셋 : 빈 책상이 아니면 (페이지 · 스티커 떼는 창 · 꺼낸 스티커 위) = 그 자리에서 손에 (도련 11-13)
                const H = document.documentElement, desk = t === document.body || t === H || (t.closest && t.closest('#diaryWrapper, #bgPatternLayer') && !t.closest('#diaryBook'));
                if (!desk) { e.preventDefault(); e.stopPropagation(); dkwUse(id, { x: e.clientX, y: e.clientY }); return; }   // 이 톡 = 손에 들기 (다른 문구와 같아요 · 그다음 톡부터 집기 · 떼기)
            }
            if (t.closest && t.closest('.dkw-fl, .dkw-strip, .modal, .dkw-room, .desk-top-r, .toolbar, .page-header, #customAlertModal, .dsk, .dk-vol, #coverPage, #dkModeX')) return;   // 📖 겉표지 = 밀어서 펼치기 그대로   // 다른 떠 있는 것 · 꺼낸 문구 줄 · 창 · 버튼 · 📔 다이어리 톡(펼치기)은 그대로 (든 채로)
            const pg = t.closest && t.closest('#canvasArea');
            if (pg && dkwOpenNow()) { e.preventDefault(); e.stopPropagation(); dkwUse(id, { x: e.clientX, y: e.clientY }); return; }   // 📔 펼친 페이지 = 그 자리에서 쓰기
            const h = t.closest && t.closest('#deskStage .desk-item');
            if (!dkwDiaryUp()) {
                if (!dkwFollowOk()) { dkwSel(null); return; }                     // 📔 다이어리가 접힌 채 떠 있어요 = 고른 표시만 풀고 그 톡은 그대로 (표지 밀기 · 소품)
                e.preventDefault(); e.stopPropagation(); window.dkwAteAt = Date.now();   // 🪑 책상모드 (도련 11-15) : 이 톡 = 넣기 아니면 내려놓기만 (서랍 열기 · 소품 기능은 안 해요)
                const x = e.clientX, y = e.clientY;
                (async () => {
                    let put = false; try { put = !!(window.dkDropOn && await dkDropOn(x, y, { k: 'gd', id })); } catch (er) { console.warn('✋ 넣기', er); }
                    if (put) { if (DKW.sel === id) dkwSel(null); return; }        // 🗄 ✏️ 들어갔어요 (dkwBack = 떠 있던 그림도 치워요)
                    const el = DKW.fl.get(id); if (el) tipPlace(el, x, y, el._tip, el._ang);   // 👆 손가락 = 붙어 따라오지 않으니 톡 한 자리로
                    if (DKW.sel === id) dkwSel(null); dkwDeskSoon();
                })();
                return;
            }
            e.preventDefault(); e.stopPropagation(); dkwSel(null); window.dkwAteAt = Date.now();   // 그 밖 = 그 자리에 내려놔요 (이 톡은 고르기 풀기만 · 책상모드로 안 넘어가요)
        }, true);
        function dkwFlWire(el) {
            const id = el.dataset.id;
            el.addEventListener('pointerdown', ev => {
                if (ev.button > 0) return; ev.preventDefault(); ev.stopPropagation();
                const x0 = ev.clientX, y0 = ev.clientY, l0 = parseFloat(el.style.left), t0 = parseFloat(el.style.top); let on = false;
                try { el.setPointerCapture(ev.pointerId); } catch (e) {}
                const mv = e => { if (e.pointerId !== ev.pointerId) return; if (!on && !dkFar(x0, y0, e)) return; on = true; el.classList.add('lift'); el.style.left = (l0 + e.clientX - x0) + 'px'; el.style.top = (t0 + e.clientY - y0) + 'px'; };
                const up = async e => {
                    if (e.pointerId !== ev.pointerId) return; el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.classList.remove('lift');
                    if (e.type !== 'pointerup') return;
                    if (on) { if (window.dkDropOn) await dkDropOn(e.clientX, e.clientY, { k: 'gd', id }); return; }   // 끌어 놓기 = 옮기기 · 보관함 = 넣기
                    if (e.pointerType === 'mouse') { dkwSel(id); if (DKW.mouse) dkwFollow(e.clientX, e.clientY); return; }   // 🖱 톡 = 집어 들어요 (마우스에 붙어요 · 🪑 책상모드도 · 도련 11-15)
                    if (!dkwOpenNow()) { dkwSel(DKW.sel === id ? null : id); return; }     // 👆 다이어리가 접혀 있으면 = 공중에서 집어 들어요 (도련 11-12 · 하단 모드 페이지 안처럼) → 다이어리를 펴고 페이지 톡 = 그 자리에서 써요
                    const r = el.getBoundingClientRect(); dkwUse(id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });   // 톡 = 그 자리에서 손에
                };
                el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
            });
        }
        /* 📔 다이어리를 접을 때 (js/desk.js deskCloseDiary 맨 앞) : 페이지 위 문구 · 손에 든 필기구 = 그 자리에서 떠요 */
        function dkwFloatAll() {
            if (!dkwDesk()) return;
            const L = dkwOutAll().filter(id => !DKW.fl.has(id)).map(id => { const r = dkwIsPen(id) ? (window.pcRectOf && pcRectOf(id)) : (gdEl(id) && gdEl(id).getBoundingClientRect()); return [id, r]; });
            L.forEach(([id, r]) => { dkwBackOne(id, true); if (r && r.width) dkwFloat(id, r.left + r.width / 2, r.top + r.height / 2); else dkwFloat(id, innerWidth / 2, innerHeight / 2); });
            if (DKW.sel) dkwSel(null);                                            // 🪑 책상모드로 돌아가니 마우스에 안 붙어요 (도련 11-12)
        }
        window.dkwFloatAll = dkwFloatAll;
        /* ✋ 손에 든 문구를 내려놓으면 = 그 자리 공중에 떠요 (도련 11-12 · 💻 📲 책상 : 하단 모드는 페이지 안에 놓이지만 책상 모드는 다이어리 밖 공중) · js/skins.js gdLetAir */
        window.dkwAirPut = (id, el, keep) => {   // keep = 손에 든 채 (🖱 마우스에 붙어 따라와요)
            if (!dkwDesk() || !el) return false;
            const r = el.getBoundingClientRect(); if (!r.width) return false;
            dkwBackOne(id, true); dkwFloat(id, r.left + r.width / 2, r.top + r.height / 2); if (!keep) dkwSel(null);
            return true;
        };
        window.dkwPendOff = () => { [...DKW.fl.keys()].forEach(id => dkwFloatOff(id, true)); dkwDeskSoon(); };   // 🧹 다른 곳으로 갈 때 = 모두 제자리로 (js/desk.js deskReset)
        window.dkwBack = id => { dkwBackOne(id); dkwDeskSoon(); };              // ✋ 제자리로
        async function dkwUse(id, at) {                                          // at = 그 자리 (끌어 놓은 곳 · 떠 있던 곳 · 없으면 가운데)
            if (twzNoHand(id)) { dkwTwzRe(); return; }                            // 🪡 손으로 꺼내지 않아요 (제자리로)
            const air = !dkwOpenNow() && dkwDesk(), tr = dkwq('dkwTray'), cu = dkwq('dkwCup'), keep = air && ((tr && !tr.hidden) || (cu && !cu.hidden));   // 🗄️ 열린 서랍에서 꺼내 공중에 = 서랍은 열린 채 (도련 11-12 : 원하는 만큼 꺼내요 · 닫기는 손으로)
            if (!keep) dkwClose();
            if (dkwIsPen(id) && !pkRead().includes(id)) { pkWrite(pkRead().concat([id])); if (window.pcRefill) pcRefill(); }   // 꺼낸 필기구 = 그리기 목록에도 (그리기는 그 목록을 써요 · 책상의 집과는 따로)
            if (air) { const c = at || { x: innerWidth / 2, y: innerHeight / 2 }; dkwFloat(id, c.x, c.y); if (keep) { if (tr && !tr.hidden) dkwTrayPaint(); dkwCupRepaint(); } return; }   // 📔 저절로 펴지 않아요 = 그 자리에 떠 있어요 (도련 11-11) · 서랍 창에서는 빠져 보여요
            dkwFloatOff(id, true);
            if (dkwIsPen(id)) { if (window.drawWith && !drawWith(id, at && at.x, at && at.y) && window.openDraw) openDraw(); return; }
            dkwTake(id, at);
        }
        /* ✋ 꺼내기 하나로 (도련 11-11 · 마테 · 스티커와 같아요) : 톡 = 그 문구가 화면 가운데로 날아와 손에 · 끌기 = 손으로 끌어내 놓은 곳에서 손에 */
        async function dkwFlyUse(id, from) {
            if (twzNoHand(id)) { dkwTwzPick(id); return; }
            if (from && window.dkFly) await dkFly(from, innerWidth / 2, innerHeight / 2);
            dkwUse(id);
        }
        const dkwDone = id => async (x, y) => { if (window.dkDropOn && await dkDropOn(x, y, { k: 'gd', id })) return; dkwUse(id, { x, y }); };   // 놓은 자리에 (들어갈 보관함 = 넣기 · 펼친 다이어리 = 그 자리에서 손에 · 접혀 있으면 그 자리에 떠요)
        function dkwManual(id, src, ev) { if (window.dkCarry) dkCarry(src, ev, dkwDone(id)); else dkwUse(id); }   // ✋ 끌어내기 (바로 · 뽑은 채로 · js/deskmove.js)
        /* 🗄️ 서랍 문구 : 끌면 = 끌어내기 (👆 위아래로 밀면 = 내리기 · js/desk.js dkShelfDir) */
        document.addEventListener('pointerdown', ev => {
            const it = ev.target.closest && ev.target.closest('#dkwTray .dkw-it[data-id]');
            if (!it || ev.button > 0 || it.getAttribute('aria-hidden')) return;
            const id = it.dataset.id, row = it.closest('.dk-shelf'), clr = () => { if (row) setTimeout(() => { row._drag = false; }, 400); };
            dkDrag(ev, it.querySelector('.dkw-art') || it, {                     // 끌기 하나로 (js/deskmove.js · 책 서랍과 같은 규칙 : 👆 위아래로 밀기 = 내리기)
                dir: dkShelfDir,
                start: () => { if (row) row._drag = true; },                     // 끈 뒤 톡(click)으로 꺼내 쓰지 않게
                drop: (x, y) => { clr(); return dkwDone(id)(x, y); },
                cancel: clr
            });
        }, true);
        function dkwTake(id, at) {                                                  // 문구 = 페이지에 (종류 표 hand = 바로 손에) · 종류별 꺼내는 법은 js/skins.js 그대로 (cabFlip)
            const g = cabGOf(id); if (!g) return;
            if (cabTool(id)) {                                                   // 🔪 칼 · 📏 자처럼 따로 그리는 도구 (GD_TOOL) : cabFlip 이 꺼내요 (칼은 손에)
                if (!cabIsOn(id)) cabFlip(id); else if (dkwMeta(g).hand) cabHoldAgain(id);
                dkwDeskSoon(); return;
            }
            if (!cabIsOn(id)) { if (!GD_MULTI.includes(g)) gdOnPage(g).forEach(cabFlip); cabFlip(id); gdMainSet(g, id); }   // 하나만 쓰는 종류는 바꿔 놓기 (집게처럼 여럿 = GD_MULTI)
            const el = gdEl(id); if (!el) return;
            gdHome(el);
            if (dkwMeta(g).hand || dkwDesk()) { const b = el.getBoundingClientRect(), p = at || { x: b.left + b.width / 2, y: b.top + b.height / 2 }; try { gdHold(id, p.x, p.y); if (at && typeof gdFollow === 'function') gdFollow(p.x, p.y); } catch (e) { console.warn('🪑 들기', e); } }   // 💻 📲 책상 = 늘 손에 (페이지에 놓아 두지 않아요 · 내려놓으면 공중 · 도련 11-12)
            rePop(el, 'need'); setTimeout(() => el.classList.remove('need'), 2600);
            dkwDeskSoon();
        }
        /* ---------- ↩ 꺼낸 문구 정리 (도련 11-03 · 11-05 : 버튼 없이 바로) ----------
           페이지에 꺼낸 문구(필기구 여럿 · 핀셋 · 가위 · 칼 · 자 · 집게 · 펀칭기 · 양면테이프)가 있으면 화면 아래 가운데에 그 문구 그림 줄이 바로 보여요
           그림 오른쪽 위 ✕ = 닫는다는 표시 · 그림(또는 ✕) 톡 = 그 문구만 집으로 (넣어 두었던 서랍 · 펜꽂이)
           그림을 끌어 다른 책상 소품(펜꽂이 · 서랍장)에 놓으면 = 그 소품이 새 집 (도련 11-05 · 꺼내서 옮겨 넣기 · js/desk.js dkGdPut)
           📎 종이에 꽂아 둔 집게는 꾸밈이라 빼요 · 앱을 다시 켜면 꺼낸 문구가 없어요 (저장하지 않아요) */
        const dkwOutAll = () => [...DKW.fl.keys()].concat(dkwPenOut()).concat(GD_CAB.flatMap(([g]) => dkwOwnOf([g])).filter(id => cabIsOn(id) && !(gdEl(id) && gdEl(id).classList.contains('edge'))));
        const dkwOutName = id => dkwIsPen(id) ? ((pkAll().find(x => x.id === id) || {}).name || '필기구') : dkwName(id);
        function dkwBackPaint() {                                                 // 화면 아래 가운데 고정 (css .dkw-strip · 다이어리를 따라다니지 않아요)
            const on = dkwDesk() && ((isCoverOpen && document.documentElement.classList.contains('desk-show')) || DKW.fl.size > 0);   // ✋ 떠 있는 문구가 있으면 다이어리가 접혀 있어도 (도련 11-11)
            const out = on ? dkwOutAll() : [], p = dkwq('dkwBackPn');
            if (!out.length) { if (p && !p.hidden) p.hidden = true; return; }
            if (!p || p.hidden || p.dataset.sig !== out.join(',')) dkwBackOpen();
        }
        function dkwBackOpen() {                                                  // 그림 줄 (글씨 없이 · 그림마다 ✕)
            let p = dkwq('dkwBackPn');
            const out = dkwOutAll(); if (!out.length) { if (p) p.hidden = true; return; }
            if (!p) { p = document.createElement('div'); p.id = 'dkwBackPn'; p.className = 'dkw-strip'; document.body.appendChild(p); p.addEventListener('pointerdown', e => e.stopPropagation()); }
            p.dataset.sig = out.join(',');
            p.innerHTML = out.map(id => `<button type="button" class="dkw-out" data-id="${htmlEsc(id)}" title="${htmlEsc(dkwOutName(id))} → ${htmlEsc(dkwPlaceName(dkwAt()[id]) || '봉투')}" aria-label="${htmlEsc(dkwOutName(id))} 제자리로">${dkGdIc({ k: 'gd', gid: id }) || '<i>✂️</i>'}<span class="dkw-x" aria-hidden="true">✕</span></button>`).join('');
            p.querySelectorAll('.dkw-out').forEach(c => c.addEventListener('pointerdown', e => dkwOutGrab(e, c)));   // 톡 = 집으로 (알림 글 없이) · 끌기 = 다른 소품에 옮겨 넣기
            p.hidden = false;
        }
        function dkwOutGrab(ev, c) {                                              // 톡 = 집으로 · 끌기 = 다른 소품에 옮겨 넣기 (끌기 하나로 · js/deskmove.js dkDrag)
            if (ev.button > 0) return; ev.preventDefault();
            const id = c.dataset.id, home = () => { dkwBackOne(id); setTimeout(dkwBackPaint, 0); };
            dkDrag(ev, c, {
                ghost: () => { const g = c.cloneNode(true); g.className = 'dkw-out dkw-ghost'; return g; },
                from: 'dkb-out',
                at: (x, y) => [...document.querySelectorAll('#deskStage .desk-item')].filter(el => dkSolidAt(el, x, y)).sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0] || null,   // 다이어리 뒤 소품도 그림 모양대로
                tap: home,                                                        // 톡 = 집으로
                drop: async (x, y, e, hi) => {
                    if (dkwTrayInto(id, x, y)) return;                           // 🗄️ 열린 서랍(위 창 · 그 서랍장) = 바로 그 서랍에
                    if (hi && window.dkGdPut && await dkGdPut(id, hi)) home();   // 새 집에 넣었어요 → 페이지에서 치워요
                }
            });
        }
        function dkwBackOne(id, quiet) {                                           // 그 문구만 제자리로 (페이지에서 치워요)
            if (dkwFloatOff(id, true)) { dkwDeskSoon(); return; }                  // ✋ 떠 있던 것
            if (dkwIsPen(id)) { if (window.pcReturn) pcReturn(id); }
            else {
                if (typeof gdHeld !== 'undefined' && gdHeld === id && window.gdLetGo) gdLetGo();
                if (id.startsWith('knife') && window.skLetGo) skLetGo();
                if (cabIsOn(id)) cabFlip(id);
            }
            dkwDeskSoon();
            if (!quiet) buzz(8);
        }
        setInterval(() => { try { dkwBackPaint(); } catch (er) {} }, 600);         // 꺼내고 치울 때 · 다이어리를 펴고 접을 때 (가벼워요)
        addEventListener('resize', () => { try { dkwBackPaint(); } catch (er) {} });
        window.dkwCupOpen = dkwCupOpen; window.dkwDeskPaint = dkwDeskPaint; window.dkwDeskSoon = () => dkwDeskSoon(); window.dkwTrayOpen = dkwTrayOpen; window.dkwClose = dkwClose; window.dkwUse = dkwUse; window.dkwOpenFor = dkwOpenFor; window.dkwAtPut = dkwAtPut; window.dkwHere = dkwHere; window.dkwCanCup = dkwCanCup; window.dkwNameOf = dkwOutName; window.dkwAtMove = (a, b) => { const m = dkwAt(); let ch = false; Object.keys(m).forEach(id => { if (m[id] === a) { m[id] = b; ch = true; } }); if (ch) { dkwAtSet(m); dkwDeskSoon(); } }; window.dkwOut = dkwOut; window.DKW_MAX = DKW_MAX;
        window.dkwSeeArt = (p, n) => dkwTrayList(p).all.slice(0, n).map(id => ({ a: dkwArt(id), pen: dkwIsPen(id) }));   // 🔍 투명 서랍 칸 = 서랍 창 '전체' 차례 그대로 앞 n 개 그림 (js/deskdrawer.js dkSeePaint · 도련 12-07)

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['deskgd'] = true;
