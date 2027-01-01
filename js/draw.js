/* 말랑달콤 다이어리 - js/draw.js
   🖍️ 펜 · 형광펜 · 지우개 : 페이지 위에 그리고 지우기
   쓰는 부품 : pencup · ruler · space · app · pencase · dyturn · pagedone */

/* 🖍️ 펜 · 형광펜 : 다이어리 위에 손으로 그리고 밑줄 긋기 (툴바 → 🖍️ 펜)
   쓰는 부품 : ruler · space · app · page · pencase · deskgd · gdhand
   - 펜 : 또렷한 선 · 형광펜 : 반투명한 굵은 선 (글 위에 그어도 글씨가 비쳐 보여요)
   - 지우개는 문지른 부분만 지워요 (굵기 3가지) · ↶ 는 방금 한 일(그리기 · 지우기) 되돌리기
   - ✓ 완료를 누르면 이번에 그린 선들이 그림 하나가 돼요 → 다른 그림처럼 옮기기 · 돌리기 · 크기 · 삭제
   - 그림은 SVG 로 일기에 담겨요 (파일 없음) · 선을 아주 많이 그리면 그날 일기 파일이 조금 커져요
   ※ 이 파일이 없어도 다이어리는 정상 동작 (펜 버튼만 '준비 중') */

        const dw = { on: false, tool: 'pen', color: {}, w: {},   /* w = 굵기 px (상품 '굵기' · 도련 11-02) */ strokes: [], hist: [], cur: null, ring: null, svg: null, k: 1 };
        const drq = id => document.getElementById(id);
        const DRAW_NS = 'http://www.w3.org/2000/svg';
        function penPathD(pts) {                       // 점들을 부드러운 곡선으로
            const f = n => Math.round(n * 10) / 10;
            if (pts.length === 1) return `M${f(pts[0][0])} ${f(pts[0][1])}l0.1 0`;
            let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
            for (let i = 1; i < pts.length - 1; i++) {
                const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
                d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(mx)} ${f(my)}`;
            }
            const l = pts[pts.length - 1];
            return d + `L${f(l[0])} ${f(l[1])}`;
        }
        function penAttrs(s) {
            return s.tool === 'hi'
                ? { stroke: s.color, 'stroke-width': s.w, 'stroke-opacity': .42, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round', fill: 'none' }
                : { stroke: s.color, 'stroke-width': s.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' };
        }
        function penRender() {
            const g = dw.svg && dw.svg.firstChild; if (!g) return;
            g.innerHTML = '';
            dw.strokes.concat(dw.cur ? [dw.cur] : []).forEach(s => {
                const p = document.createElementNS(DRAW_NS, 'path');
                p.setAttribute('d', penPathD(s.pts));
                const a = penAttrs(s); Object.keys(a).forEach(k => p.setAttribute(k, a[k]));
                g.appendChild(p);
            });
        }
        /* ---------- 그리기 모드 ---------- */
        function openDraw() {
            if (dw.on) { penWake(true); return; }   // ✏️ 이미 필기 중(쉬는 중 포함) = 펜꽂이를 다시 펼쳐요 (쓴 것 · 구석 펜꽂이 그대로)
            if (spKeep() && !isCoverOpen) { showMsg('먼저 다이어리를 열어 주세요!'); return; }   // 🏠 연습장(저장 안 하는 공간)은 다이어리 · 가진 필기구와 상관없어요 (js/space.js)
            if (spKeep() && window.pgOtherSay && pgOtherSay()) return;                    // ✋ 다른 페이지를 꾸미던 중 = 쓰기 전에 물어요 (js/pagedone.js · 도련 12-18)
            if (spKeep() && window.pkHas && !pkHas()) {                                      // ✏️ 필기구가 없으면 펜꽂이를 못 써요 (도련 10-31 · 🏪 기본상품점에서 받아요)
                showAsk('✏️ 아직 필기구가 없어요.<br><span style="font-size:12px;color:#777;">🏪 기본상품점 → 문구에서 색연필 · 형광펜 · 지우개를 받아 와요</span>', '🏪 받으러 가기', '닫기').then(go => { if (go && window.gdCabShop) gdCabShop(); });
                return;
            }
            if (selectedElement) { selectedElement.classList.remove('selected'); selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel(); }
            penMkLayer(); dw.strokes = []; dw.hist = []; dw.cur = null; dw.on = true; dw.rest = false;
            document.body.classList.add('draw-on');
            penSetTool(dw.tool);
            pcOpen();                                                          // ✏️ 모든 기기 · 모드에서 펜꽂이 (아래 펜 창은 없앴어요 · 도련 10-22)
            penRender();
        }
        function penMkLayer() {
            const canvas = spPage();
            const svg = document.createElementNS(DRAW_NS, 'svg');
            svg.id = 'penLayer'; svg.setAttribute('class', 'draw-layer');
            svg.innerHTML = '<g></g><circle class="draw-ring" r="10" cx="-99" cy="-99"/>';
            canvas.appendChild(svg);
            dw.svg = svg; dw.ring = svg.lastChild;
            svg.addEventListener('pointerdown', penDown);
            svg.addEventListener('pointermove', penMove);
            svg.addEventListener('pointerup', penUp);
            svg.addEventListener('pointercancel', penUp);
            svg.addEventListener('pointerleave', () => penRing(null));
        }
        /* ✏️ 필기구 ↔ 다른 문구 자유롭게 (도련 10-21) : 필기구는 구석 펜꽂이를 톡 눌러야만 끝나요
           - 다른 문구를 들면 '쉬는 중' : 쓴 것은 페이지에 붙고 · 든 필기구는 구석 펜꽂이에 쏙 · 구석 펜꽂이는 그대로 보여요
           - 다시 쓰려면 구석 펜꽂이를 위로 밀거나 🗄️ 문구함의 펜꽂이 → 필기구를 뽑으면 다른 문구는 내려놔요 */
        function penFlush() {                                                  // 지금까지 쓴 것만 페이지에 붙이고 계속 써요
            const s = dw.strokes.slice(); if (!s.length) return;
            dw.strokes = []; dw.hist = []; dw.cur = null; penRender();
            penAttach(s);
        }
        function pcStow() {                                                    // 든 필기구를 조용히 펜꽂이에 (끝내지 않아요)
            const h = drq('pcHeld'); pcS.held = null; pcS.laid = null; pcS.press = null; pcS.carry = null; pcS.drag = null;
            if (h) { h.hidden = true; h.classList.remove('carry', 'in', 'laid'); }
            const n = drq('pcTipNote'); if (n) n.hidden = true;
            if (drq('pcTools')) pcFill();
        }
        function penRest() {
            if (pcS.memo) { pcMemoEnd(); return; }                             // 📝 메모 쓰기는 쓴 글 그대로 끝
            if (!dw.on) return;
            if (dw.cur) { dw.strokes.push(dw.cur); dw.cur = null; }
            dw.erasing = false; penRing(null);
            penFlush();
            if (pcS.held && pcDesk()) pcLayDown();                             // 🪑 책상 = 페이지에 놓아요 (여러 개 · 아래 pcLayDown)
            else if (pcS.held) {                                                    // ✏️ 든 필기구는 사라지지 않고 그 자리에 내려놔요 (도련 10-21 · 톡 누르면 다시 들어요)
                pcS.laid = pcS.held; pcS.held = null; pcS.press = null; pcS.carry = null;
                const h = drq('pcHeld'), b = h.getBoundingClientRect(); h.classList.remove('carry', 'in'); h.classList.add('laid');
                h.style.transform = `translate(${b.left + b.width / 2}px, ${b.top + b.height / 2}px) rotate(-28deg) translate(-15px, -75px)`;   // 놓인 필기구는 🪡 놓인 핀셋과 같은 방향 (끝이 왼쪽 위 · 손잡이 오른쪽 아래 · css .bd-tool.tweez · 도련 10-21)
                const n = drq('pcTipNote'); if (n) n.hidden = true;
            }
            pcShrink();
            const m = drq('pcMini'); if (m) m.hidden = false; pcLayout();
            if (dw.rest) return;
            dw.rest = true; document.body.classList.remove('draw-on'); document.body.classList.add('pen-rest');
            const r = drq('pcRoom'); if (r) r.classList.add('rest');
        }
        function penWake(open) {
            if (!dw.on) return;
            if (!dw.svg) penMkLayer(); else if (!dw.svg.isConnected) spPage().appendChild(dw.svg);   // 쉬는 사이 페이지를 넘겼으면 새 페이지 위에
            if (dw.rest) {
                dw.rest = false; document.body.classList.remove('pen-rest'); document.body.classList.add('draw-on');
                const r = drq('pcRoom'); if (r) r.classList.remove('rest');
            }
            if (window.gdLetGo) gdLetGo(); if (window.skLetGo) skLetGo();     // 🪡 들고 있던 다른 문구는 내려놔요
            if (open) { if (pcS.held) pcStow(); pcReopen(); }
        }
        function penPoint(e) { return penPointXY(e.clientX, e.clientY); }
        function penPointXY(x, y) {
            const c = spPage(), r = window.dyRect ? dyRect(c) : c.getBoundingClientRect();   // 🔄 돌린 다이어리 (js/dyturn.js dyIn · dyRect)
            dw.k = r.width / (c.offsetWidth || r.width) || 1; [x, y] = window.dyIn ? dyIn(x, y) : [x, y];
            return [(x - r.left) / dw.k, (y - r.top) / dw.k];
        }
        function penDown(e) {
            e.preventDefault(); e.stopPropagation();
            if (!pcS.held && !pcS.carry && window.rlOn && rlOn()) { rlMeasure(e); return; }   // 📏 문구함에서 꺼낸 자 : 아무것도 안 든 채 가장자리를 쓸면 길이 재기
            if (!pcS.held || pcS.carry) return;                 // 📒 필기구를 뽑아야 써져요
            const sn = dw.tool !== 'erase' && window.rlSnap ? rlSnap(e.clientX, e.clientY) : null;   // 📏 자 가장자리에 대고 그으면 반듯하게
            const at = sn ? rlProj(sn, e.clientX, e.clientY) : [e.clientX, e.clientY];
            pcHeldAt(at[0], at[1]);                                            // 연필심이 닿은 바로 그 자리
            try { dw.svg.setPointerCapture(e.pointerId); } catch (err) {}
            const pt = penPointXY(at[0], at[1]);
            if (dw.tool === 'erase') { dw.erasing = true; dw.hist.push(dw.strokes); dw.erased = false; dw.inks = penInks(); penRing(pt); penEraseAt(pt); return; }
            dw.cur = { tool: dw.tool, color: dw.color[dw.tool], w: dw.w[dw.tool], pts: [pt] };
            dw.snap = sn ? { sn, a: at, n: 1 } : null;
            penRender();
        }
        window.rlEdgeDown = e => {                                             // 📏 자 가장자리 안쪽을 누름 (js/ruler.js) : 필기구를 들었으면 여기서 긋기 시작
            if (!dw.on || !dw.svg || dw.tool === 'erase' || !pcS.held || pcS.carry) return false;
            penDown(e); return true;
        };
        function penMove(e) {
            if (dw.snap && dw.cur && !rlStay(dw.snap.sn, e.clientX, e.clientY)) { dw.snap = null; rlTell(null); }   // 자 바깥으로 끌면 떨어져서 이어 그려요 (자 안쪽으로는 붙은 채 · 도련 10-19)
            else if (!dw.snap && dw.cur && dw.cur.tool !== 'erase' && window.rlSnap) {   // 📏 긋다가 자 가장자리에 닿으면 거기서부터 자를 따라 곧게 (그어 온 선은 그대로)
                const sn = rlSnap(e.clientX, e.clientY);
                if (sn) { const at = rlProj(sn, e.clientX, e.clientY); dw.cur.pts.push(penPointXY(at[0], at[1])); dw.snap = { sn, a: at, n: dw.cur.pts.length }; }
            }
            if (dw.snap && dw.cur) {                                               // 📏 자에 붙은 곧은 선 : 붙은 자리 → 지금 자리 (가장자리 위)
                e.preventDefault(); e.stopPropagation();
                const at = rlProj(dw.snap.sn, e.clientX, e.clientY);
                pcHeldAt(at[0], at[1]);
                dw.cur.pts.length = dw.snap.n; dw.cur.pts.push(penPointXY(at[0], at[1])); rlTell(dw.snap.a, at);
                penRender(); return;
            }
            { if (!pcS.held || pcS.carry) return; if (dw.cur || dw.erasing || e.pointerType === 'mouse') pcHeldAt(e.clientX, e.clientY); if (e.pointerType === 'mouse') document.body.classList.add('pc-follow'); }   // 📒 연필심이 따라와요 · 🖱 연필심이 곧 마우스 (화살표 숨김 · 도련 11-13 · css body.pc-follow)
            if (dw.tool === 'erase' && !dw.erasing) penRing(penPoint(e));
            if (!dw.cur && !dw.erasing) return;
            e.preventDefault(); e.stopPropagation();
            const pt = penPoint(e);
            if (dw.erasing) penRing(pt);
            if (dw.erasing) { penEraseAt(pt); return; }
            const l = dw.cur.pts[dw.cur.pts.length - 1];
            if (Math.hypot(pt[0] - l[0], pt[1] - l[1]) < 1.5) return;
            if (dw.cur.tool === 'hi' && e.shiftKey) pt[1] = dw.cur.pts[0][1];      // PC : Shift 를 누르면 곧은 형광펜
            dw.cur.pts.push(pt);
            penRender();
        }
        function penUp(e) {
            if (e) e.stopPropagation();
            if (dw.erasing) { dw.erasing = false; if (!dw.erased) dw.hist.pop(); if (e && e.pointerType !== 'mouse') penRing(null); penRender(); if ((dw.inks || []).some(d => d.dirty)) spSave(false); dw.inks = null; }
            if (dw.snap) { dw.snap = null; rlTell(null); }
            if (dw.cur) { dw.hist.push(dw.strokes); dw.strokes = dw.strokes.concat([dw.cur]); dw.cur = null; penRender(); }
        }
        /* 🧽 지우개 : 동그라미에 닿은 부분만 지우고, 선이 끊기면 두 개로 나눠요 */
        function penRing(pt) {
            const c = dw.ring; if (!c) return;
            c.setAttribute('r', dw.w.erase / 2);
            c.setAttribute('cx', pt ? pt[0] : -99); c.setAttribute('cy', pt ? pt[1] : -99);
        }
        function penDense(pts) {                       // 점 사이가 멀면 촘촘하게 (곧은 형광펜도 부분 지우기)
            const out = [pts[0]];
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
                for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
            }
            return out;
        }
        function penEraseAt(pt) {
            const r = dw.w.erase / 2;
            const near = (p, s) => Math.hypot(p[0] - pt[0], p[1] - pt[1]) < r + s.w * .35;
            let hit = false;
            const out = [];
            dw.strokes.forEach(s => {
                const pts = penDense(s.pts);
                if (!pts.some(p => near(p, s))) { out.push(s); return; }
                hit = true;
                let run = [];
                const keep = () => { if (run.length > (s.tool === 'hi' ? 1 : 0)) out.push({ tool: s.tool, color: s.color, w: s.w, pts: run }); run = []; };
                pts.forEach(p => { if (near(p, s)) keep(); else run.push(p); });
                keep();
            });
            if (hit) { dw.strokes = out; dw.erased = true; penRender(); }
            penEraseInk(pt, r);                                                   // 🧽 예전에 쓰고 완료한 글씨 · 그림도 언제든 지워요
        }
        /* ---------- 🧽 완료한 글씨 · 그림(페이지에 붙은 SVG)도 지우기 (도련 · 2026-10-17 · 지우개는 언제든지 글씨를 지울 수 있어야 해요)
           - 그림 속 선(path)을 다시 점으로 읽어서 (penPathD 모양 : M 시작 · Q 조절점 = 원래 점 · L 끝) 그 자리에서 지우고 다시 그려요
           - 옮기고 돌린 그림도 그 자리 그대로 · 다 지우면 그림이 없어져요 · 이건 ↶ 되돌리기에 안 들어가요 */
        const penIsInk = el => { const i = el.querySelector(':scope > img'), sr = i && (i.dataset.src || i.getAttribute('src')) || ''; return /^data:image\/svg/.test(sr) && (sr.indexOf('malang-draw') >= 0 || sr.indexOf('malang-draw'.replace(/-/g, '%2D')) >= 0 || decodeURIComponent(sr).indexOf('malang-draw') >= 0); };
        function penInkParse(el) {
            const img = el.querySelector(':scope > img'), sr = img.dataset.src || img.getAttribute('src');
            let txt = ''; try { txt = decodeURIComponent(sr.slice(sr.indexOf(',') + 1)); } catch (e) { return null; }
            const doc = new DOMParser().parseFromString(txt, 'image/svg+xml'), sv = doc.documentElement; if (!sv || sv.nodeName !== 'svg') return null;
            const vb = (sv.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), bw = vb[2] || +sv.getAttribute('width'), bh = vb[3] || +sv.getAttribute('height');
            const strokes = [...sv.querySelectorAll('path')].map(p => {
                const n = (p.getAttribute('d') || '').match(/-?\d*\.?\d+(?:e-?\d+)?/gi), c = (p.getAttribute('d') || '').match(/[MQLl]/g); if (!n || !c) return null;
                const v = n.map(Number), pts = []; let k = 0;
                for (const cmd of c) {
                    if (cmd === 'M' || cmd === 'L') { pts.push([v[k], v[k + 1]]); k += 2; }
                    else if (cmd === 'Q') { pts.push([v[k], v[k + 1]]); k += 4; }     // 조절점 = 원래 찍은 점
                    else if (cmd === 'l') { k += 2; }
                }
                const tool = p.getAttribute('stroke-opacity') ? 'hi' : 'pen';
                return pts.length ? { tool, color: p.getAttribute('stroke'), w: +p.getAttribute('stroke-width') || 2, pts } : null;
            }).filter(Boolean);
            return { bw, bh, strokes };
        }
        function penInks() {                                                       // 지우기 시작할 때 페이지의 글씨 그림들
            const c = spPage(); if (!c) return [];
            return [...c.querySelectorAll(':scope > .element-box')].filter(penIsInk).map(el => { const d = penInkParse(el); return d && d.strokes.length ? Object.assign(d, { el }) : null; }).filter(Boolean);
        }
        function penEraseInk(pt, r) {
            (dw.inks || []).forEach(d => {
                const el = d.el; if (!el.isConnected) return;
                const img = el.querySelector(':scope > img'), W = el.offsetWidth, H = el.offsetHeight, iw = img.offsetWidth || 1, ih = img.offsetHeight || 1;
                const s = parseFloat(el.dataset.scale) || 1, a = -(parseFloat(el.dataset.rotation) || 0) * Math.PI / 180;
                const cx = (parseFloat(el.dataset.posX) || 0) + W / 2, cy = (parseFloat(el.dataset.posY) || 0) + H / 2;
                const ux = pt[0] - cx, uy = pt[1] - cy, lx = (ux * Math.cos(a) - uy * Math.sin(a)) / s + W / 2, ly = (ux * Math.sin(a) + uy * Math.cos(a)) / s + H / 2;
                const fx = d.bw / iw, fy = d.bh / ih, P = [(lx - 1 - img.offsetLeft) * fx, (ly - 1 - img.offsetTop) * fy], rr = r * fx / s;
                if (P[0] < -rr - 40 || P[1] < -rr - 40 || P[0] > d.bw + rr + 40 || P[1] > d.bh + rr + 40) return;
                const near = (p, st) => Math.hypot(p[0] - P[0], p[1] - P[1]) < rr + st.w * .35;
                let hit = false; const out = [];
                d.strokes.forEach(st => {
                    const pts = penDense(st.pts);
                    if (!pts.some(p => near(p, st))) { out.push(st); return; }
                    hit = true; let run = [];
                    const keep = () => { if (run.length > (st.tool === 'hi' ? 1 : 0)) out.push({ tool: st.tool, color: st.color, w: st.w, pts: run }); run = []; };
                    pts.forEach(p => { if (near(p, st)) keep(); else run.push(p); });
                    keep();
                });
                if (!hit) return;
                d.strokes = out; dw.erased = true;
                if (!out.length) { el.remove(); if (selectedElement === el) selectedElement = null; return; }
                const paths = out.map(st => { const at = penAttrs(st); return `<path d="${penPathD(st.pts)}" ${Object.keys(at).map(k => `${k}="${at[k]}"`).join(' ')}/>`; }).join('');
                const url = svgData(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.bw} ${d.bh}" width="${d.bw}" height="${d.bh}"><!--malang-draw-->${paths}</svg>`);
                if (img.dataset.src) img.dataset.src = url;
                img.src = url; d.dirty = true;
            });
        }
        /* ---------- ✏️ 필기구 그림 = 🧁 상품공방 그림 그대로 (js/gdpic.js · js/pencase.js pkSvg · 도련 11-02 · 앱은 모양을 그리지 않아요 · 색 = 그어지는 선 색) ---------- */
        function penSetTool(t) {                       // 뽑은 필기구로 바꿔 들기 (색 · 굵기는 펜꽂이 필기구 그대로)
            dw.tool = t;
            const l = drq('penLayer'); if (l) l.classList.toggle('erasing', t === 'erase');
            if (t !== 'erase') penRing(null);
        }
        /* ✓ 완료 : 그린 선들 → 다이어리 그림 하나 */
        function penDone() {
            const strokes = dw.strokes.slice();
            penClose();
            penAttach(strokes);
        }
        function penAttach(strokes) {
            if (!strokes.length) return;
            let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
            strokes.forEach(s => s.pts.forEach(p => { const r = s.w / 2 + 2; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); }));
            const bw = Math.max(10, Math.ceil(x1 - x0)), bh = Math.max(10, Math.ceil(y1 - y0));
            const paths = strokes.map(s => {
                const a = penAttrs(s);
                const d = penPathD(s.pts.map(p => [p[0] - x0, p[1] - y0]));
                return `<path d="${d}" ${Object.keys(a).map(k => `${k}="${a[k]}"`).join(' ')}/>`;
            }).join('');
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${bw} ${bh}" width="${bw}" height="${bh}"><!--malang-draw-->${paths}</svg>`;
            if (!addImage(svgData(svg))) return;
            const el = spPage().querySelector('.element-box:last-child'); if (!el) return;
            const img = el.querySelector('img');
            el.style.width = bw + 'px'; el.style.height = bh + 'px';
            el.dataset.posX = 0; el.dataset.posY = 0; el.dataset.scale = 1; el.dataset.rotation = 0;
            el.style.transform = 'translate(0px, 0px) scale(1) rotate(0deg)';
            // 그린 자리에 정확히 놓기 (화면 확대 · 여백까지 계산)
            const BR = e => window.dyRect ? dyRect(e) : e.getBoundingClientRect();   // 🔄
            const pg = spPage(), c = BR(pg), k = c.width / (pg.offsetWidth || c.width) || 1, ir = BR(img);
            const ew = bw + (bw - ir.width / k), eh = bh + (bh - ir.height / k);
            el.style.width = ew + 'px'; el.style.height = eh + 'px';
            const ir2 = BR(img);
            const px = (c.left + x0 * k - ir2.left) / k, py = (c.top + y0 * k - ir2.top) / k;
            el.dataset.posX = px; el.dataset.posY = py;
            el.style.transform = `translate(${px}px, ${py}px) scale(1) rotate(0deg)`;
            const fix = n => requestAnimationFrame(() => {                     // 📎 바인더 : 붙은 쪽(bd-l · bd-r)만큼 벌어져 보여서 그린 자리에서 밀려나요 → 화면에서 그린 자리 그대로 맞추기 (도련 10-19)
                if (!el.isConnected) return;
                const r3 = BR(img), dx = (c.left + x0 * k - r3.left) / k, dy = (c.top + y0 * k - r3.top) / k;
                if (Math.abs(dx) < .5 && Math.abs(dy) < .5) return;
                const x = +el.dataset.posX + dx, y = +el.dataset.posY + dy; el.dataset.posX = x; el.dataset.posY = y;
                el.style.transform = `translate(${x}px, ${y}px) scale(1) rotate(0deg)`; spSave(false);
                if (n) fix(n - 1);
            });
            fix(1);
            if (selectedElement) selectedElement.classList.remove('selected');
            selectedElement = null; if (typeof updateTextPanel === 'function') updateTextPanel();
            spSave(false);
        }
        function penClose() {
            dw.on = false; dw.rest = false; dw.cur = null; dw.snap = null; dw.strokes = []; dw.hist = []; dw.ring = null;
            const l = drq('penLayer'); if (l) l.remove();
            dw.svg = null;
            pcClose();
            document.body.classList.remove('draw-on', 'pen-rest');
            const r = drq('pcRoom'); if (r) r.classList.remove('rest');
        }

        /* 그리는 동안에는 페이지 넘기기(끌기)를 막아요 */
        document.getElementById('diaryWrapper').addEventListener('pointerdown', e => {
            if (dw.on && !dw.rest && !e.target.closest('#penLayer')) e.stopPropagation();
        }, true);
        /* ✏️ 책상 펜꽂이 · 문구함 서랍에서 필기구를 뽑으면 (도련 11-02 · js/deskgd.js) : 그리기를 켜고 그 필기구를 바로 손에 (페이지 가운데) */
        function drawWith(id, x, y) {                                       // x, y = 연필심 자리 (없으면 보이는 쪽 가운데)
            const all = typeof pkAll === 'function' ? pkAll() : [], w = all.find(x => x.id === id); if (!w) return false;
            if (pcS.held && pcDesk()) { penFlush(); pcLayDown(); }             // 🪑 책상 = 들고 있던 필기구는 페이지에 놓고 (여러 개 꺼내기 · 도련 11-03)
            else if (pcS.held) pcStow();
            openDraw(); if (!dw.on) return false;
            const o = (pcS.tools || []).find(x => x.id === w.id);
            if (!o) return false;
            const r = spRect();
            pcPick(o, { pointerId: -7, clientX: x != null ? x : r.left + r.width / 2, clientY: y != null ? y : r.top + r.height / 2 });
            pcS.carry = null; drq('pcHeld').classList.remove('carry');                  // 손에 든 채 가운데 (🖱 마우스면 따라와요 · 👆 누른 곳에서 써요)
            if (window.dkwDeskSoon) dkwDeskSoon();
            return true;
        }

        window.penRest = penRest;

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['draw'] = true;
