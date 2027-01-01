/* 말랑달콤 다이어리 - js/doll-touch.js
   👆 인형을 직접 만지기 : 손잡이 · 칠하기 · 붙이기
   쓰는 부품 : doll-room · doll-parts · doll-body · app */

        /* =====================================================================
           ✋ 쉬움 : 인형 위에서 직접 만지기 (✂️ 재단 · 💇 미용실 · 🖌️ 옷 꾸미기)
           - 화면 점(300 × 470)과 바탕 그림 칸(853 × 1844)을 오가요 · 좌우 뒤집은 인형도 같은 자리에 들어가게
           ===================================================================== */
        const toArt = p => [(p[0] - DOLL_ART_X) / DOLL_ART_K, p[1] / DOLL_ART_K];
        const fromArt = p => [Math.round((DOLL_ART_X + p[0] * DOLL_ART_K) * 10) / 10, Math.round(p[1] * DOLL_ART_K * 10) / 10];
        const unflip = p => DR.doll.flip ? [300 - p[0], p[1]] : p;
        const dClamp = clampN;   // 🧰 js/util.js
        const SLEEVE_LEN = { short: 0.42, puff: 0.36, long: 0.78 };
        /* ✂️ 재단 손잡이 : [{ tl: len|fl|sl, part, p(바탕 그림 칸), icon }] */
        function tailorHandles() {
            const D = DR.doll, out = [];
            const sk = (part, o) => {
                const c = D.cloth[part], hem = o.base + c.len * o.range, r = dTorso(o.wy)[1] + 6;
                out.push({ tl: 'len', part, p: [426, hem], icon: '↕' }, { tl: 'fl', part, p: [r + (hem - o.wy) * o.flare * c.fl, hem], icon: '↔' });
            };
            const sl = part => { const c = D.cloth[part]; if (c.sleeve === 'none') return; const a = dArm(1, c.slen); out.push({ tl: 'sl', part, p: dOff(a.o, a.i, 14), icon: '✂' }); };
            if (D.dress !== 'none') { sk('dress', DOLL_SKIRT[D.dress]); if (D.dress !== 'hanbok') sl('dress'); return out; }
            if (D.top !== 'none') { out.push({ tl: 'len', part: 'top', p: [330, dollTopHem(D.cloth.top.len)], icon: '↕' }); sl('top'); }
            if (D.bottom === 'skirt' || D.bottom === 'suspender') sk('bottom', DOLL_SKIRT.skirt);
            if (D.bottom === 'pants') {
                const c = D.cloth.bottom, hem = dollPantsHem(c.len), lg = dLeg(1, hem);
                out.push({ tl: 'len', part: 'bottom', p: [(lg[0] + lg[1]) / 2, hem], icon: '↕' }, { tl: 'fl', part: 'bottom', p: [lg[1] + 12 + (c.fl - 1) * 90, hem], icon: '↔' });
            }
            return out;
        }
        function tailorSet(h, a) {
            const D = DR.doll, c = D.cloth[h.part], r2 = v => Math.round(v * 100) / 100;
            const o = h.part === 'dress' ? DOLL_SKIRT[D.dress] : DOLL_SKIRT.skirt;
            if (h.tl === 'len') {
                if (h.part === 'top') c.len = r2(dClamp((a[1] - 880) / 220, 0, 1));
                else if (h.part === 'bottom' && D.bottom === 'pants') c.len = r2(dClamp((a[1] - 1180) / 590, 0, 1));
                else c.len = r2(dClamp((a[1] - o.base) / o.range, 0, 1));
            } else if (h.tl === 'fl') {
                if (h.part === 'bottom' && D.bottom === 'pants') c.fl = r2(dClamp(1 + (a[0] - dLeg(1, dollPantsHem(c.len))[1] - 12) / 90, 1, 2.2));
                else { const hem = o.base + c.len * o.range; c.fl = r2(dClamp((a[0] - dTorso(o.wy)[1] - 6) / Math.max(1, hem - o.wy) / o.flare, 0.3, 2.2)); }
            } else {
                let best = c.slen, bd = Infinity;
                for (let t = 0.12; t <= 1.0001; t += 0.02) { const m = dArm(1, t), q = [(m.i[0] + m.o[0]) / 2, (m.i[1] + m.o[1]) / 2], dd = Math.hypot(q[0] - a[0], q[1] - a[1]); if (dd < bd) { bd = dd; best = t; } }
                c.slen = r2(best);
            }
        }
        function easyOverlay(k) {
            const id = DOLL_STEPS[DR.step].id, D = DR.doll;
            let h = '';
            const fl = p => unflip(p);
            if (id === 'cloth') tailorHandles().forEach(t => {
                const [x, y] = fl(fromArt(t.p));
                h += `<g class="dr-handle dr-tailor" data-tl="${t.tl}" data-part="${t.part}"><circle cx="${x}" cy="${y}" r="${8 * k}" fill="#ff6b8f" stroke="#fff" stroke-width="${2 * k}"/>` +
                    `<text x="${x}" y="${y + 3.4 * k}" font-size="${10 * k}" text-anchor="middle" fill="#fff" font-weight="bold" style="pointer-events:none">${t.icon}</text></g>`;
            });
            const T = DR.touch;
            if (T && T.pts && T.pts.length) {
                const pts = T.pts.map(fl);
                if (T.kind === 'cut') h += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#ff3d7f" stroke-width="${2 * k}" stroke-dasharray="${5 * k} ${3 * k}"/>`;
                if (T.kind === 'paint' || T.kind === 'dye') h += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${T.c}" stroke-width="${T.w}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
            }
            if (id === 'deco' && DR.psel >= 0 && D.patch[DR.psel]) {
                const q = D.patch[DR.psel], [x, y] = fl([q.x, q.y]);
                h += `<circle cx="${x}" cy="${y}" r="${13 * q.s}" fill="none" stroke="#3d8bff" stroke-width="${1.4 * k}" stroke-dasharray="${4 * k} ${3 * k}"/>`;
            }
            return h;
        }
        const patchAt = p => { const P = DR.doll.patch; for (let i = P.length - 1; i >= 0; i--) if (Math.hypot(P[i].x - p[0], P[i].y - p[1]) < 11 * P[i].s) return i; return -1; };
        function eraseAt(p) {
            const D = DR.doll, near = q => q.t === 's' ? Math.hypot(q.x - p[0], q.y - p[1]) < 7 * q.s : q.pts.some(r => Math.hypot(r[0] - p[0], r[1] - p[1]) < 6 + q.w / 2);
            const n = D.paint.length + D.patch.length;
            D.paint = D.paint.filter(q => !near(q));
            const i = patchAt(p); if (i >= 0) { D.patch.splice(i, 1); DR.psel = -1; }
            return n !== D.paint.length + D.patch.length;
        }
        /* 💕 인형을 콕 누르면 방긋 웃으며 콩 뛰어요 (만지는 도구를 안 쓸 때) */
        function dollPoke() {
            if (DR.react) return;
            DR.react = true; renderDollStage();
            setTimeout(() => { DR.react = false; if (document.getElementById('dollRoom').style.display === 'flex') renderDollStage(); }, 1200);
        }
        function setupEasyTouch() {
            const ov = document.getElementById('drOverlay');
            document.getElementById('drDoll').addEventListener('click', () => { if (!isHardStep() && !easyTouch()) dollPoke(); });
            let raf = 0;
            const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderDollStage(); }); };
            /* ✂️ 재단 손잡이 */
            ov.addEventListener('pointerdown', e => {
                const g = e.target.closest('.dr-tailor');
                if (!g || isHardStep()) return;
                e.preventDefault(); e.stopPropagation(); dollActive();
                try { ov.setPointerCapture(e.pointerId); } catch (err) {}
                dollPush();
                DR.touch = { kind: 'tailor', h: { tl: g.dataset.tl, part: g.dataset.part }, moved: false };
            }, true);
            ov.addEventListener('pointerdown', e => {
                if (!easyTouch() || DR.touch) return;
                e.preventDefault(); dollActive();
                try { ov.setPointerCapture(e.pointerId); } catch (err) {}
                const p = unflip(svgPoint(e)), id = DOLL_STEPS[DR.step].id, D = DR.doll;
                if (id === 'hair') {
                    if (DR.salon === 'dye') { DR.touch = { kind: 'dye', pts: [p], c: DR.hcolor, w: DR.hw }; drawOverlay(); return; }
                    dollPush();
                    DR.touch = { kind: DR.salon, pts: [p], start: p, sway: D.hairSway, front: toArt(p)[1] < 480 };
                    return;
                }
                if (DR.deco === 'brush') { DR.touch = { kind: 'paint', pts: [p], c: DR.pcolor, w: DR.pw }; drawOverlay(); return; }
                if (DR.deco === 'stamp') { dollPush(); D.paint.push({ t: 's', k: DR.stamp, c: DR.pcolor, x: p[0], y: p[1], s: DR.ps }); DR.touch = { kind: 'tap' }; dollChanged(); renderDollStage(); return; }
                if (DR.deco === 'erase') { dollPush(); DR.touch = { kind: 'erase', hit: eraseAt(p) }; renderDollStage(); return; }
                const i = patchAt(p);
                dollPush();
                if (i < 0) { D.patch.push({ k: DR.patchKind, c: DR.pcolor, x: p[0], y: p[1], s: DR.patchKind === 'button' ? 1.1 : 1.5, r: 0 }); DR.psel = D.patch.length - 1; DR.touch = { kind: 'tap' }; dollChanged(); renderDollRoom(); return; }
                DR.psel = i;
                DR.touch = { kind: 'patch', start: p, orig: [D.patch[i].x, D.patch[i].y], moved: false };
                renderDollRoom();
            });
            ov.addEventListener('pointermove', e => {
                const T = DR.touch; if (!T) return;
                const p = unflip(svgPoint(e)), a = toArt(p), D = DR.doll;
                if (T.kind === 'tailor') { tailorSet(T.h, a); T.moved = true; redraw(); return; }
                if (T.kind === 'patch') { const q = D.patch[DR.psel]; q.x = Math.round((T.orig[0] + p[0] - T.start[0]) * 10) / 10; q.y = Math.round((T.orig[1] + p[1] - T.start[1]) * 10) / 10; T.moved = true; redraw(); return; }
                if (T.kind === 'erase') { if (eraseAt(p)) { T.hit = true; redraw(); } return; }
                if (T.pts) { const l = T.pts[T.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.2 && T.pts.length < DOLL_MAX_PTS) T.pts.push([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]); }
                if (T.kind === 'grow') {
                    if (T.front) D.bangCut = a[1] > 560 ? 1844 : Math.round(dClamp(a[1], 260, 1844));
                    else if (D.hairBack !== 'none') { D.hairCut = 1844; D.hairGrow = Math.round(dClamp((a[1] - DOLL_HAIR_TOP) / (DOLL_HAIR_END[D.hairBack] - DOLL_HAIR_TOP), 0.5, 2.5) * 100) / 100; }
                    T.moved = true; redraw(); return;
                }
                if (T.kind === 'comb') { D.hairSway = Math.round(dClamp(T.sway + (p[0] - T.start[0]) / 60, -1, 1) * 100) / 100; T.moved = true; redraw(); return; }
                drawOverlay();
            });
            const up = () => {
                const T = DR.touch; if (!T) return;
                DR.touch = null;
                const D = DR.doll;
                if (T.kind === 'paint' || T.kind === 'dye') { dollPush(); (T.kind === 'dye' ? D.hairPaint : D.paint).push({ t: 'b', c: T.c, w: T.w, op: T.kind === 'dye' ? 0.75 : 1, pts: T.pts }); dollChanged(); renderDollRoom(); return; }
                if (T.kind === 'cut') {
                    const xs = T.pts.map(q => q[0]), y = toArt([0, T.pts.reduce((s2, q) => s2 + q[1], 0) / T.pts.length])[1];
                    if (Math.max(...xs) - Math.min(...xs) < 12) { DR.history.pop(); undoUi(); showMsg('✂️ 가위는 머리 위를 <b>가로로 쓱</b> 그어 주세요'); drawOverlay(); return; }
                    if (y < 480 && D.hairFront !== 'none') D.bangCut = Math.round(dClamp(y, 260, 1844));
                    else if (D.hairBack !== 'none' && y < dollHairEnd(D)) D.hairCut = Math.round(dClamp(y, 480, 1844));
                    else { DR.history.pop(); undoUi(); drawOverlay(); return; }
                    dollChanged(); renderDollRoom(); return;
                }
                if (['tailor', 'patch', 'grow', 'comb'].includes(T.kind) && !T.moved) DR.history.pop();
                else if (T.kind === 'erase' && !T.hit) DR.history.pop();
                else if (T.kind !== 'tap') dollChanged();
                renderDollRoom(); undoUi();
            };
            ov.addEventListener('pointerup', up);
            ov.addEventListener('pointercancel', up);
        }
        /* =====================================================================
           ✏️ 어려움 버전 도구 (펜 · 붓 · 고르기)
           ===================================================================== */
        function svgPoint(e, el) {
            const svg = el || document.getElementById('drOverlay');
            const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
            const m = svg.getScreenCTM();
            const p = pt.matrixTransform(m.inverse());
            return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10];
        }
        function setupDollStage() {                                              // ⌨ 인형돌 칸 키 (✋ Space = 화면 이동 · Ctrl+Z = 되돌리기 · 🔥 직접 그리기는 ✏️ 벡터 편집기 = js/doll-base-edit.js)
            document.addEventListener('keydown', e => {
                if (document.getElementById('dollRoom').style.display !== 'flex' || document.querySelector('.dbe-box')) return;
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
                if (e.code === 'Space') { e.preventDefault(); if (!DR.space) { DR.space = true; document.getElementById('drStage').style.cursor = 'grab'; } return; }   // ✋ dollcraft
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); dollUndo(); }
            });
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-touch'] = true;
