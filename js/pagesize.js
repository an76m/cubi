/* 말랑달콤 다이어리 - js/pagesize.js
   📏 페이지 크기 · 자리 : 옮기기 · mm 로 바꾸기 · 창 크기에 맞추기 · 작은 미리보기
   쓰는 부품 : app · dyturn · dytypes · page · dyview · book · textpanel */

        /* ✋ 페이지 옮기기 : 다이어리를 연 뒤 위쪽 날짜바(#pageHeader)를 누른 채 끌면 배경 안에서 마음대로 옮겨져요 (겉표지는 가운데 고정 · 페이지 여백을 끌면 안 옮겨져요)
           - 살짝 누르기(탭)는 그대로 날짜바 버튼 (BOOK_MOVE 8px 넘게 끌어야 옮겨져요 · js/book.js bookMover) · 양쪽 끝은 그대로 페이지 넘기기
           - 옮긴 자리는 기억하지 않아요 : 앱을 켜거나 로그인해서 다이어리를 열면 늘 가운데에서 시작 · 화면 크기가 바뀌어도 배경 밖으로 안 나가게 맞춰요
           - #diaryWrapper 의 left · top 만 바꿔요 (페이지 안 좌표 posX · posY 는 그대로라 스티커 자리는 안 바뀌어요)
           - 🏷️ 씰 종이 · 🧩 봉투 · 📄 모조지스티커가 떠 있을 때는 날짜바 위에서 누른 손가락을 그 화면이 pgmOnBar 로 보고 pgmBegin 으로 넘겨줘요 */
        let pgmPos = { x: 0, y: 0 };
        function pgmApply() {
            const w = document.getElementById('diaryWrapper');
            if (!isCoverOpen) { w.style.left = w.style.top = '0px'; return; }   // 겉표지는 늘 가운데 (옮긴 자리는 열고 나서부터)
            const r = w.getBoundingClientRect();
            const l = r.left - (parseFloat(w.style.left) || 0), t = r.top - (parseFloat(w.style.top) || 0);   // 옮기기 전 자리
            const cv = document.documentElement.classList.contains('desk-wide') && document.querySelector('#dyBack > .dy-cov');
            if (cv) {                                                              // 💻 📲 펼친 다이어리는 왼쪽 · 오른쪽 · 아래로 반까지 화면 밖으로 (스티커 바인더를 옆에 펴 두고 쓰기 좋게 · 도련 11-03) · 위는 날짜바가 보이게 그대로
                const F = cv.getBoundingClientRect(), fl = F.left - (parseFloat(w.style.left) || 0), ft = F.top - (parseFloat(w.style.top) || 0);
                pgmPos = { x: Math.round(clampNum(pgmPos.x, -fl - F.width / 2, window.innerWidth - fl - F.width / 2)), y: Math.round(clampNum(pgmPos.y, -t, window.innerHeight - ft - F.height / 2)) };
            } else pgmPos = { x: Math.round(clampNum(pgmPos.x, -l, window.innerWidth - l - r.width)), y: Math.round(clampNum(pgmPos.y, -t, window.innerHeight - t - r.height)) };
            w.style.left = pgmPos.x + 'px'; w.style.top = pgmPos.y + 'px';
        }
        function pgmOnBar(x, y) { const h = document.getElementById('pageHeader'), r = h && h.getBoundingClientRect(); return !!r && isCoverOpen && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
        let PGM = null;                                                       // ✋ 날짜바 끌기 = 공통 (js/book.js bookMover · 📒 🤍 책 엔진 막대와 같아요 · 도련 11-15 · 2-3)
        function pgmBegin(e) {
            if (!isCoverOpen || turn || !PGM) return false;
            return PGM.begin(e);
        }
        function setupPageMove() {
            const wrapper = document.getElementById('diaryWrapper'), book = document.getElementById('diaryBook');
            pgmApply();
            PGM = bookMover({ el: wrapper, from: () => pgmPos, to: (x, y) => { pgmPos = { x, y }; pgmApply(); positionTextPanel(); }, wait: () => !!turn,
                on: () => { wrapper.classList.add('pgm-on'); if (window.tmClose) tmClose(); }, off: () => wrapper.classList.remove('pgm-on') });
            wrapper.addEventListener('pointerdown', (e) => {
                if (!isCoverOpen || turn || PGM.busy()) return;
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                if (!e.target.closest('#pageHeader') || e.target.closest('input, select, .tap-menu')) return;   // 날짜바만 (버튼 위에서 끌어도 옮겨져요 · 살짝 누르면 그대로 버튼)
                if (curlEdgeAt(dyIn(e.clientX, e.clientY)[0], book)) return;
                pgmBegin(e);
            });
            /* ✏️ 🪡 문구를 들고 있어도 (그리는 중 · 핀셋 · 가위 · 칼 …) 날짜바를 잡으면 다이어리가 옮겨져요 (도련 11-05)
               그리는 중엔 날짜바가 펜 판 아래라 손가락이 안 닿아요 → 자리로 보고 먼저 받아요 · 날짜바의 버튼 위면 톡은 그대로 버튼 */
            window.addEventListener('pointerdown', (e) => {
                if (!isCoverOpen || turn || PGM.busy() || (e.pointerType === 'mouse' && e.button !== 0) || !pgmOnBar(e.clientX, e.clientY)) return;
                const t = e.target && e.target.closest ? e.target : document.body;
                if (t.closest('input, select, .tap-menu, .modal, .dkw-room')) return;
                const held = document.body.classList.contains('draw-on') || document.querySelector('#innerPage > .bd-tool.held, .sk-knife.held, .pc-held:not([hidden]), .pin-cur, .scs-cur');
                if (!held || !pgmBegin(e)) return;
                if (!t.closest('button')) { e.stopPropagation(); e.preventDefault(); }
            }, true);
            wrapper.addEventListener('click', (e) => {                // 끌고 난 뒤의 클릭은 팝업메뉴 · 날짜 버튼으로 안 가요
                if (PGM.noClick()) { e.stopPropagation(); e.preventDefault(); }
            }, true);
        }
        const clampNum = clampN;   // 🧰 js/util.js
        function canvasOfPage(pw, ph) {
            return { w: pw - PAGE_BORDER * 2, h: ph - PAGE_BORDER * 2 - PAGE_HEADER_H };
        }
        function getPageSize() {
            const b = document.getElementById('diaryBook');
            return { w: b.clientWidth * 2, h: b.clientHeight };                // 📖 펼친 두 쪽이 한 장 (js/dyview.js)
        }
        /* 📏 붙인 것 저장 = 쪽 기준 mm (도련 11-16 : 하루 = 펼친 두 쪽 = json 하나 · 기기 · 화면 크기와 상관없이 같은 자리 · 같은 크기)
           하나마다 p = 쪽 ('l' 왼쪽 · 'r' 오른쪽 · 가운데 점이 있는 쪽 · 📌 바인더 가운데 틈 근처는 놓인 쪽) · x, y = 그 쪽 종이 왼쪽 위 → 가운데 mm · W = 보이는 가로 mm (돌리기 전)
           화면 종이 (#canvasArea) : 1mm = 높이 ÷ 규격 세로 · 두 쪽 종이를 가운데에 맞붙인 자리 (링 바인더 = 링을 연 자리 · 끼운 동안은 css 가 틈의 반씩 비켜 보여요) */
        function pgCanvas() { const p = getPageSize(); return canvasOfPage(p.w, p.h); }
        function pgGeo(cv) { const mm = (window.dyMmOf && dyMmOf()) || [105, 148], k = cv.h / mm[1], lx = (cv.w - mm[0] * k * 2) / 2; return { k, mm, lx, rx: lx + mm[0] * k, gh: (window.dyGapMm ? dyGapMm() : 0) / 2 * k }; }   // lx · rx = 두 쪽 맞붙인 자리 (가운데 = 이음매) · gh = 링에 끼운 동안 바깥으로 비키는 만큼 (틈의 반)
        function pgToMm(g, cv, pin) {                                          // g = { posX, posY, scale, boxW, boxH } (화면) → { p, x, y, W }
            const G = pgGeo(cv), s = parseFloat(g.scale) || 1, cx = (parseFloat(g.posX) || 0) + g.boxW / 2, cy = (parseFloat(g.posY) || 0) + g.boxH / 2;
            const near = Math.abs(cx - cv.w / 2) < 8 * G.k, p = near && (pin === 'l' || pin === 'r') ? pin : cx < cv.w / 2 ? 'l' : 'r', r1 = v => Math.round(v * 10) / 10;   // 📌 놓인 쪽은 가운데 8mm 안에서만
            return { p, x: r1((cx - (p === 'r' ? G.rx : G.lx)) / G.k), y: r1(cy / G.k), W: Math.round(g.boxW * s / G.k * 100) / 100 };
        }
        function pgFromMm(d, cv) {                                             // { side, mx, my, mw, boxW, boxH } → { posX, posY, scale } (화면)
            const G = pgGeo(cv), cx = d.mx * G.k + (d.side === 'r' ? G.rx : G.lx), cy = d.my * G.k, s = d.boxW > 0 && d.mw > 0 ? d.mw * G.k / d.boxW : 1;
            return { posX: cx - d.boxW / 2, posY: cy - d.boxH / 2, scale: s };
        }
        /* 🖼 하루 장 미리보기 (도련 11-18 : 같은 날 파일이 둘일 때 두 장을 보여 주고 고르게 · 알아볼 수 있을 만큼 작게)
           day = 하루 장 json ({ v: 4, i, sj, mo, we }) · w = 펼친 두 쪽 그림 폭 px · 드라이브 요청 없음 (이미 받은 글로 그려요)
           그리기 = 붙인 것 자리 (쪽 · mm) · 크기 (W) · 돌기 · 겹침 순서 · 그림 · 글 · 속지 (정확한 다이어리 모습이 아니라 알아보기용) */
        function dayPreviewHtml(day, w, paper) {                                // paper = { l, r, bg } 내지 (js/prod.js leafCss 값 · bg 속지색 · 없으면 빈 종이)
            const mm = (window.dyMmOf && dyMmOf()) || [105, 148], W = w || 300, k = W / (mm[0] * 2), H = Math.round(mm[1] * k);
            const esc = htmlEsc;   // 🧰 js/util.js (' 도 바꿔요 = 화면에 보이는 건 같아요)
            const sj = (day && day.sj) || {}, side = s => { const o = sj[s]; if (!o) return paper && paper[s] ? `<i style="position:absolute;left:${s === 'r' ? '50%' : 0};top:0;width:50%;height:100%;background:${esc(paper[s])}"></i>` : ''; const src = o.s ? (sj.l && sj.l.i) : o.i; return src ? `<img src="${esc(src)}" style="position:absolute;left:${s === 'r' ? '50%' : 0};top:0;width:50%;height:100%;object-fit:cover;opacity:.9">` : ''; };
            const font = id => { try { const f = (window.fontList || (typeof fontList !== 'undefined' ? fontList : [])).find(x => x.id === id); return f ? f.css : ''; } catch (e) { return ''; } };
            const items = ((day && day.i) || []).slice().sort((a, b) => (a.z || 0) - (b.z || 0)).map(it => {
                const cx = ((it.p === 'r' ? mm[0] : 0) + (+it.x || 0)) * k, cy = (+it.y || 0) * k, bw = +it.bw || +it.w || 100, bh = +it.bh || +it.h || 100;
                const ww = (+it.W || bw / 4) * k, hh = ww * bh / bw, s = ww / bw;
                const box = `position:absolute;left:${(cx - ww / 2).toFixed(1)}px;top:${(cy - hh / 2).toFixed(1)}px;width:${ww.toFixed(1)}px;height:${hh.toFixed(1)}px;transform:rotate(${+it.r || 0}deg);overflow:hidden`;
                if (it.t === 'i') return `<img src="${esc(typeof slimDec === 'function' ? slimDec(it.c) : it.c)}" style="${box};object-fit:contain">`;
                if (it.t === 't' || it.t === 's') {
                    const bg = it.tb ? `background:url('${esc(typeof slimDec === 'function' ? slimDec(it.tb) : it.tb)}') center/100% 100%;` : '';
                    return `<div style="${box};${bg}font-size:${Math.max(4, (+it.fs || 18) * s).toFixed(1)}px;line-height:1.2;color:${esc(it.k || '#444')};font-family:${esc(font(it.f) || 'inherit')};white-space:pre-wrap;word-break:break-all">${esc(it.c)}</div>`;
                }
                return `<div style="${box};display:grid;place-items:center;font-size:${Math.max(8, hh * .6).toFixed(0)}px">🧸</div>`;
            }).join('');
            return `<div class="dpv" style="${paper ? `--mm:${k}px;--page-bg:${esc(paper.bg || '#fffdf8')};` : ''}position:relative;width:${W}px;height:${H}px;background:#fffdf8;border:1.5px solid #f1c6d6;border-radius:6px;overflow:hidden;box-sizing:content-box">${side('l')}${side('r')}<i style="position:absolute;left:50%;top:0;bottom:0;border-left:1px dashed #f1c6d6"></i>${items}</div>`;
        }
        /* 🖼 물음 창에 '그게 뭔지' 보여 주기 (도련 11-19 : 임시보관 · 이어서 하기 같은 물음은 글만 보면 뭔지 몰라요) : txt = 하루 장 글 · sub = 아래 작은 글 · 못 그리면 '' */
        function dayPreviewCard(txt, sub, w, paper) {
            let d = null; try { d = typeof txt === 'string' ? JSON.parse(txt) : txt; } catch (e) { return ''; }
            if (!d || typeof d !== 'object') return '';
            const W = w || Math.max(160, Math.min(280, (window.innerWidth || 360) - 90)), n = Array.isArray(d.i) ? d.i.length : 0;
            return `<div class="dpv-card" style="display:flex;flex-direction:column;align-items:center;gap:4px;margin:10px 0 4px">${dayPreviewHtml(d, W, paper)}${sub === false ? '' : `<span style="font-size:11px;color:#777">${sub ? sub + ' · ' : ''}붙인 것 ${n}개</span>`}</div>`;   // sub = false → 그림만 (아래 글 없이)
        }
        function convertGeometry(g, fromPage, toPage) {
            const a = canvasOfPage(fromPage.w, fromPage.h), b = canvasOfPage(toPage.w, toPage.h);
            if (a.w <= 0 || a.h <= 0 || b.w <= 0 || b.h <= 0) return g;
            const px = parseFloat(g.posX) || 0, py = parseFloat(g.posY) || 0;
            const sc = parseFloat(g.scale) || 1;
            const w = g.boxW || 0, h = g.boxH || 0;
            const k = Math.sqrt((b.w / a.w) * (b.h / a.h));                     // 크기 = 가로 · 세로 비율의 가운데 (찌그러지지 않게 · 갔다 오면 그대로 : 예전 '덜 바뀐 쪽'은 작은 화면을 다녀오면 조금씩 줄었어요 · 도련 11-10)
            const cx = (px + w / 2) * (b.w / a.w);
            const cy = (py + h / 2) * (b.h / a.h);
            return { posX: cx - w / 2, posY: cy - h / 2, scale: sc * k };
        }
        function rescaleLiveElements(fromPage, toPage) {
            document.querySelectorAll('#canvasArea .element-box').forEach(el => {
                const c = convertGeometry({ posX: el.dataset.posX, posY: el.dataset.posY, scale: el.dataset.scale,
                                            boxW: el.offsetWidth, boxH: el.offsetHeight }, fromPage, toPage);
                el.dataset.posX = c.posX; el.dataset.posY = c.posY; el.dataset.scale = c.scale;
                el.style.transform = `translate(${c.posX}px, ${c.posY}px) scale(${c.scale}) rotate(${el.dataset.rotation || 0}deg)`;
            });
        }
        function refreshLayout() {
            if (window.dkBgSync) dkBgSync();                                      // 📖 🪑 표지를 펼치면 책상 대신 바탕 · 덮으면 책상 (js/desk.js · 도련 11-12)
            if (turn) { layoutDirty = true; return; }
            const ae = document.activeElement;
            if (ae && ae.tagName === 'TEXTAREA') return;
            layoutDirty = false;

            const wrapper = document.getElementById('diaryWrapper');
            const toolbar = document.querySelector('.toolbar');
            const maxW = Math.floor(window.innerWidth * 0.92);
            const tbM = parseFloat(toolbar.style.marginTop) || 10, tbH = toolbar.offsetHeight + tbM - 10;   // 하단 메뉴 자리 (지난번에 늘린 여백은 빼고)
            const maxH = Math.floor(window.innerHeight - tbH - 8 - 24);
            const dy = dySize();                                                // 📒 고른 다이어리 한 쪽 크기 (비율 지키며 화면에 맞춰요 · js/dyview.js)
            /* 📏 다이어리 뒤 표지판(.dy-cov · 바인더 테두리)이 종이 밖으로 나온 만큼도 화면 안에 (도련 11-10 : 하단 메뉴와 겹쳐요 · 어떤 크기든 메뉴는 다이어리 밑 · 폰도 화면 밖으로 안 나가게)
               나온 비율(종이 높이 대비)을 다이어리 모양마다 기억해요 → 덮개를 덮고 있어도 펼쳤을 때와 같은 자리 */
            const ip = document.getElementById('innerPage'), ovKey = (ip && ip.dataset.dy || '') + (dy.two ? '2' : '1') + (UI.phone() ? 'p' : '');
            const tbOn = !!toolbar.offsetParent, ov = (tbOn && (window.dyOvRat = window.dyOvRat || {})[ovKey]) || { t: 0, b: 0 };   // 🪑 책상(하단 메뉴 없음)은 그대로
            const fit = s => Math.min(1, maxW / (s.w * (dy.two ? 2 : 1)), maxH / (s.h * (1 + ov.t + ov.b)));   // 💻 양쪽 보기는 두 쪽이 화면에 들어가게
            const k = fit(dy);   // 📏 펼친 다이어리 = 실제 크기 (규격 mm × MM_PX · js/dytypes.js) · 그 다이어리가 화면에 닿을 때부터 줄어요 (도련 11-16 : 기준 A5 틀 없앰)
            const h = Math.round(dy.h * k);
            { const mm = (window.dyMmOf && dyMmOf()) || [105, 148]; wrapper.style.setProperty('--mm', (MM_PX * k).toFixed(4) + 'px'); wrapper.style.setProperty('--pmw', mm[0]); wrapper.style.setProperty('--pmh', mm[1]); const g = (window.dyGapMm ? dyGapMm() : 0) * MM_PX * k; wrapper.style.setProperty('--gap', g.toFixed(2) + 'px'); wrapper.style.setProperty('--gh', (g / 2).toFixed(2) + 'px'); }   // 📏 종이 위 1mm · 규격 (css 속지 · 내지 무늬)
            wrapper.style.width = Math.round(dy.w * k) + 'px'; wrapper.style.height = h + 'px';
            wrapper.style.marginTop = ov.t ? Math.round(ov.t * h) + 'px' : '';
            toolbar.style.marginTop = ov.b ? Math.round(10 + ov.b * h) + 'px' : '';

            const now = getPageSize();
            if (isCoverOpen && liveSize && (liveSize.w !== now.w || liveSize.h !== now.h)) {
                rescaleLiveElements(liveSize, now);
                positionTextPanel();
            }
            liveSize = now;
            pgmApply();
            if (window.dyDeco) dyDeco();
            const covs = tbOn && isCoverOpen && ip && ip.offsetParent ? [...wrapper.querySelectorAll('.dy-cov')].map(c => c.getBoundingClientRect()).filter(r => r.height) : [];   // 펼쳐 있을 때만 재요 (책 뒤판 #dyBack · 종이 뒤판)
            if (covs.length && h > 0) {
                const r = { top: Math.min(...covs.map(c => c.top)), bottom: Math.max(...covs.map(c => c.bottom)) }, w = wrapper.getBoundingClientRect();
                {
                    const n = { t: Math.max(0, (w.top - r.top) / h), b: Math.max(0, (r.bottom - w.bottom) / h) };
                    if (Math.abs(n.t - ov.t) > .004 || Math.abs(n.b - ov.b) > .004) { window.dyOvRat[ovKey] = n; if (!refreshLayout.again) { refreshLayout.again = true; try { refreshLayout(); } finally { refreshLayout.again = false; } } }
                }
            }
            dySizeDiag('lay');
            if (isCoverOpen) { if (DRT.a) { const f = drFit(DRT.a); drApply(DRT.a, f.s, false, f.t); } drPlace(); }   // 🔄 모서리 손잡이 · 돌린 채 화면이 바뀌면 다시 맞춤
        }
        /* 🧾 다이어리 크기 기록 (도련 11-19 · 1314 "창을 살짝 조절하니까 다이어리 규격이 바뀌었어" · 여기선 재현이 안 돼서) : 다이어리 모양 · 크기가 바뀔 때만 문제 기록에 한 줄 (js/diag.js diag 'dysize')
           📊 상황판 → 🧾 기록 → 📋 복사 → Claude 에게 · 원인을 찾으면 지워요 */
        let dyDiagKey = '', dyDiagT = 0;
        function dySizeDiag(why, force) {
            try {
                if (!window.diag) return;
                const w = document.getElementById('diaryWrapper'), cp = document.getElementById('coverPage'); if (!w) return;
                const R = el => { if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
                const t = window.dyLook ? dyLook() : null, d = dySize(), wr = R(w), cr = R(cp), vo = document.querySelector('#deskStage .dk-vol.cur'), vr = vo && vo.offsetParent ? (r => [Math.round(r.width), Math.round(r.height)])(vo.getBoundingClientRect()) : null;
                const key = [t && t.id, t && t.mm, d.w, d.h, d.two, wr && (wr[0] / wr[1]).toFixed(2), cr && (cr[0] / cr[1]).toFixed(2), vr && (vr[0] / vr[1]).toFixed(2), document.documentElement.classList.contains('desk-show') ? 1 : 0].join('|');
                if (key === dyDiagKey && !force) return;
                const H = document.documentElement.classList, first = !dyDiagKey; dyDiagKey = key;
                diag('dysize', { why, first: first ? 1 : undefined, look: t ? `${t.id} ${t.n || ''} ${t.mm || ''}` : '-', dy: [d.w, d.h, d.two ? 2 : 1], css: [w.style.width, w.style.height], wrap: wr, cover: cr,
                    cvCls: cp ? cp.className : '', vol: vr ? vr.concat([vo.className.replace(/^dk-vol\s*/, ''), vo.style.width, vo.style.height, vo.dataset.b || '']) : null, win: [innerWidth, innerHeight], open: isCoverOpen ? 1 : 0, mode: ['desk-on', 'desk-wide', 'desk-show', 'dk-bgon', 'dk-landing'].filter(c => H.contains(c)).join(' ') });
            } catch (e) {}
        }
        function dySizeWatch() {                                                 // 다시 맞추지 않고 모양만 바뀌어도 (css) 잡아요 · 🪑 떠오르기 · 내려앉기 · 창 크기 (1327)
            let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => dySizeDiag('resize', 1), 500); });
            if (window.MutationObserver) { let had = document.documentElement.classList.contains('desk-show'); new MutationObserver(() => { const now = document.documentElement.classList.contains('desk-show'); if (now !== had) { had = now; setTimeout(() => dySizeDiag(now ? 'show' : 'down', 1), 900); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); }
            if (!window.ResizeObserver) return;
            const ro = new ResizeObserver(() => { clearTimeout(dyDiagT); dyDiagT = setTimeout(() => dySizeDiag('ro'), 400); });
            ['diaryWrapper', 'coverPage'].forEach(id => { const el = document.getElementById(id); if (el) ro.observe(el); });
            const vw = () => { const v = document.querySelector('#deskStage .dk-vol.cur'); if (v && !v._dyRo) { v._dyRo = 1; ro.observe(v); } };   // 🪑 책상 위 그 권 그림 (다시 그리면 새 것)
            vw(); const st = document.getElementById('deskStage'); if (st && window.MutationObserver) new MutationObserver(vw).observe(st, { childList: true });
        }
        function setupLayout() {
            dySizeWatch();
            window.addEventListener('resize', refreshLayout);
            document.addEventListener('focusout', () => setTimeout(refreshLayout, 300));
            if (window.ResizeObserver) new ResizeObserver(refreshLayout).observe(document.querySelector('.toolbar'));
            refreshLayout();
        }

        window.pgToMm = pgToMm; window.pgFromMm = pgFromMm; window.pgCanvas = pgCanvas; window.pgGeo = pgGeo; window.dayPreviewHtml = dayPreviewHtml; window.dayPreviewCard = dayPreviewCard;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pagesize'] = true;
