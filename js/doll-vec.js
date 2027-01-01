/* 말랑달콤 다이어리 - js/doll-vec.js
   ✏️ 쉬운 인형을 직접 그린 조각으로 바꾸기
   쓰는 부품 : doll-body · doll-render · doll-pose */

        /* =====================================================================
           ✒️ 벡터 경로로 변환 (편집 가능) (도련 12-13 · dollcraft '쉬움 모드 파츠 → 벡터 경로로 변환') : 쉬움에서 고른 요소 → 어려움 벡터 조각
           - 인형돌을 그림 그대로 (포즈 길 · 비율 · 눈 세부 · 좌우 뒤집기 없이) 그리고 · 표시한 요소 (data-easy) 의 path · 도형을 화면 칸 (300 × 470) 베지어 노드로
           - <use> · 변환 (transform) 은 따라가고 · 자르기 (clip-path 네모 · 다각형) 는 가운데 점으로 걸러요 (눈 · 소매가 두 번 나오지 않게) · 칠 = 단색 (그라데이션 = 가운데 색)
           - 돌려줄 때 = 이 조각이 들어갈 칸 (slot) 의 뼈대 비율을 되돌린 자리 (그리면 다시 비율이 붙어요)
           ===================================================================== */
        const DOLL_EASY_FN = { face: ['eyes', 'brows', 'mouth'], makeup: ['makeup', 'eyeMakeup'], hairB: ['hairBack'], hairF: ['hairFront'],
            cloth: ['hood', 'topWear', 'sleeves', 'outfitSleeve', 'bottomWear', 'straps', 'dressWear', 'shoes', 'tie'], acc: ['accessories', 'glasses'] };
        const DOLL_EASY_STEP = {   // 단계 → [요소, 칸, 이름, 쉬움 값 비우기]
            face: [['face', 'face', '이목구비', D => { D.eyes = 'basic'; D.brows = 'none'; D.mouth = 'basic'; }]],
            makeup: [['makeup', 'face', '화장', D => { D.blushA = 0; D.lipA = 0; D.shadowA = 0; D.lashes = false; D.freckles = false; }]],
            hair: [['hairB', 'back', '뒷머리', D => { D.hairBack = 'none'; }], ['hairF', 'hair', '앞머리', D => { D.hairFront = 'none'; D.hairPaint = []; D.hairTipA = 0; }]],
            cloth: [['cloth', 'cloth', '옷', D => { D.top = 'none'; D.bottom = 'none'; D.dress = 'none'; D.shoes = 'none'; D.acc.tie = false; }]],
            deco: [['deco', 'deco', '꾸미기', D => { D.paint = []; D.patch = []; }]],
            acc: [['acc', 'top', '소품', D => { Object.keys(D.acc).forEach(k => { if (k !== 'tie') D.acc[k] = false; }); }]]
        };
        function dollPathSegs(d) {             // path d → [{ n: [{ x, y, inX, inY, outX, outY }], closed }] (M L H V C S Q T A Z · 상대 · 절대)
            const t = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) || [], out = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, sub = null, pc = null, pq = null;
            const num = () => +t[i++], isN = () => i < t.length && !/[a-zA-Z]/.test(t[i]);
            const fin = () => { if (sub && sub.n.length >= 2) out.push(sub); sub = null; };
            const cub = (x1, y1, x2, y2, ex, ey) => { const a = sub.n[sub.n.length - 1]; a.outX = x1; a.outY = y1; sub.n.push({ x: ex, y: ey, inX: x2, inY: y2, outX: ex, outY: ey }); x = ex; y = ey; };
            const arc = (rx, ry, rot, la, sw, ex, ey) => {     // 호 → 베지어 (90° 씩)
                if (!rx || !ry) { cub(x, y, ex, ey, ex, ey); return; }
                const ph = rot * Math.PI / 180, cs = Math.cos(ph), sn = Math.sin(ph), dx = (x - ex) / 2, dy = (y - ey) / 2, x1 = cs * dx + sn * dy, y1 = -sn * dx + cs * dy;
                rx = Math.abs(rx); ry = Math.abs(ry); const lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
                const sg = la === sw ? -1 : 1, nu = Math.max(0, rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1), co = sg * Math.sqrt(nu / (rx * rx * y1 * y1 + ry * ry * x1 * x1 || 1));
                const cx1 = co * rx * y1 / ry, cy1 = -co * ry * x1 / rx, cx = cs * cx1 - sn * cy1 + (x + ex) / 2, cy = sn * cx1 + cs * cy1 + (y + ey) / 2;
                const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
                const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry); let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
                if (!sw && dt > 0) dt -= 2 * Math.PI; if (sw && dt < 0) dt += 2 * Math.PI;
                const nseg = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2))), h = dt / nseg, k = 4 / 3 * Math.tan(h / 4);
                const P = a => [cx + rx * Math.cos(a) * cs - ry * Math.sin(a) * sn, cy + rx * Math.cos(a) * sn + ry * Math.sin(a) * cs], D2 = a => [-rx * Math.sin(a) * cs - ry * Math.cos(a) * sn, -rx * Math.sin(a) * sn + ry * Math.cos(a) * cs];
                for (let s = 0; s < nseg; s++) { const a0 = t1 + s * h, a1 = a0 + h, p0 = P(a0), p1 = P(a1), d0 = D2(a0), d1 = D2(a1); cub(p0[0] + k * d0[0], p0[1] + k * d0[1], p1[0] - k * d1[0], p1[1] - k * d1[1], s === nseg - 1 ? ex : p1[0], s === nseg - 1 ? ey : p1[1]); }
            };
            while (i < t.length) {
                if (/[a-zA-Z]/.test(t[i])) { cmd = t[i++]; if (/z/i.test(cmd)) { if (sub) { sub.closed = true; const a = sub.n[0], z = sub.n[sub.n.length - 1]; if (sub.n.length > 2 && Math.hypot(a.x - z.x, a.y - z.y) < 0.01) { a.inX = z.inX; a.inY = z.inY; sub.n.pop(); } fin(); } x = sx; y = sy; pc = pq = null; } continue; }
                const rel = cmd === cmd.toLowerCase() && cmd !== '', C = cmd.toUpperCase(), bx = rel ? x : 0, by = rel ? y : 0;
                if (C === 'M') { fin(); x = sx = bx + num(); y = sy = by + num(); sub = { n: [{ x, y, inX: x, inY: y, outX: x, outY: y }], closed: false }; cmd = rel ? 'l' : 'L'; pc = pq = null; continue; }
                if (!sub) { sub = { n: [{ x, y, inX: x, inY: y, outX: x, outY: y }], closed: false }; }
                if (C === 'L') { const ex = bx + num(), ey = by + num(); cub(x, y, ex, ey, ex, ey); pc = pq = null; }
                else if (C === 'H') { const ex = (rel ? x : 0) + num(); cub(x, y, ex, y, ex, y); pc = pq = null; }
                else if (C === 'V') { const ey = (rel ? y : 0) + num(); cub(x, y, x, ey, x, ey); pc = pq = null; }
                else if (C === 'C') { const a = [bx + num(), by + num(), bx + num(), by + num(), bx + num(), by + num()]; cub(...a); pc = [a[2], a[3]]; pq = null; }
                else if (C === 'S') { const r1 = pc ? [2 * x - pc[0], 2 * y - pc[1]] : [x, y], a = [bx + num(), by + num(), bx + num(), by + num()]; cub(r1[0], r1[1], ...a); pc = [a[0], a[1]]; pq = null; }
                else if (C === 'Q' || C === 'T') { const q = C === 'Q' ? [bx + num(), by + num()] : (pq ? [2 * x - pq[0], 2 * y - pq[1]] : [x, y]), ex = bx + num(), ey = by + num(); cub(x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y), ex + 2 / 3 * (q[0] - ex), ey + 2 / 3 * (q[1] - ey), ex, ey); pq = q; pc = null; }
                else if (C === 'A') { const a = [num(), num(), num(), num(), num()], ex = bx + num(), ey = by + num(); arc(a[0], a[1], a[2], a[3], a[4], ex, ey); pc = pq = null; }
                else { i++; continue; }
                if (!isN()) continue;
            }
            fin(); return out;
        }
        function dollEasyVec(D, key, slot, name) {   // 쉬움 요소 (key) → 벡터 조각 [{ slot, kind: 'vec', nodes … }] (화면 칸 · slot 뼈대 비율을 되돌린 자리)
            const D2 = Object.assign({}, D, { flip: false }), svg = dollSVG(D2, { pfx: 'ev', bg: false, pose: {}, tag: true });
            const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), root = doc.documentElement, byId = id => doc.getElementById(id);
            const SKIP = new Set(['defs', 'clipPath', 'mask', 'pattern', 'linearGradient', 'radialGradient', 'filter', 'symbol', 'marker', 'title', 'desc', 'style', 'animate', 'animateTransform', 'text']);
            const hex = v0 => { const v = String(v0 || '').trim().toLowerCase(); if (!v || v === 'none' || v === 'transparent') return null;
                if (/^#[0-9a-f]{6}$/.test(v)) return v; if (/^#[0-9a-f]{3}$/.test(v)) return '#' + v.slice(1).split('').map(c => c + c).join('');
                const m = v.match(/^rgba?\(([^)]+)\)/); if (m) { const a = m[1].split(',').map(q => Math.max(0, Math.min(255, Math.round(+q)))); return '#' + a.slice(0, 3).map(q => q.toString(16).padStart(2, '0')).join(''); }
                const u = String(v0).trim().match(/^url\(#([^)]+)\)/); if (u) { let g = byId(u[1]); for (let k = 0; g && k < 4 && !g.querySelector('stop') && g.getAttribute('xlink:href'); k++) g = byId(g.getAttribute('xlink:href').slice(1));
                    if (!g) return '#cccccc'; const st = [...g.querySelectorAll('stop')]; if (st.length) { const s0 = st[Math.floor(st.length / 2)], sc = s0.getAttribute('stop-color') || ((s0.getAttribute('style') || '').match(/stop-color:\s*([^;]+)/) || [])[1]; return hex(sc) || '#cccccc'; }
                    const f = g.querySelector('[fill]'); return f ? hex(f.getAttribute('fill')) || '#cccccc' : '#cccccc'; }
                return ({ white: '#ffffff', black: '#000000', red: '#ff0000' })[v] || '#000000'; };
            const own = (el, k) => { const sv = ((el.getAttribute('style') || '').match(new RegExp('(?:^|;)\\s*' + k + ':\\s*([^;]+)')) || [])[1]; return sv != null ? sv.trim() : el.getAttribute(k); };
            const local = el => { const m = el.transform && el.transform.baseVal && el.transform.baseVal.consolidate(); return m ? new DOMMatrix([m.matrix.a, m.matrix.b, m.matrix.c, m.matrix.d, m.matrix.e, m.matrix.f]) : new DOMMatrix(); };
            const clipOf = (el, M) => { const id = ((el.getAttribute('clip-path') || '').match(/url\(#([^)]+)\)/) || [])[1], c = id && byId(id), q = c && c.firstElementChild; if (!q) return null;
                let pts = null; if (q.tagName === 'rect') { const x = +q.getAttribute('x') || 0, y = +q.getAttribute('y') || 0, w = +q.getAttribute('width'), h = +q.getAttribute('height'); pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
                else if (q.tagName === 'polygon') pts = (q.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number).reduce((a, v, i2, A) => (i2 % 2 ? a : a.concat([[v, A[i2 + 1]]])), []);
                return pts && pts.length >= 3 ? pts.map(([x, y]) => { const p = M.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }) : null; };
            const inPoly = (p, P2) => { let o = false; for (let i2 = 0, j = P2.length - 1; i2 < P2.length; j = i2++) { const [xi, yi] = P2[i2], [xj, yj] = P2[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) o = !o; } return o; };
            const shapes = [];
            const geo = el => { const g = k => +el.getAttribute(k) || 0, T = el.tagName;
                if (T === 'path') return dollPathSegs(el.getAttribute('d') || '');
                if (T === 'ellipse' || T === 'circle') { const cx = g('cx'), cy = g('cy'), rx = T === 'circle' ? g('r') : g('rx'), ry = T === 'circle' ? g('r') : g('ry'), k = 0.5523;
                    return rx > 0 && ry > 0 ? [{ closed: true, n: [[cx, cy - ry, rx * k, 0], [cx + rx, cy, 0, ry * k], [cx, cy + ry, -rx * k, 0], [cx - rx, cy, 0, -ry * k]].map(([x, y, dx, dy]) => ({ x, y, inX: x - dx, inY: y - dy, outX: x + dx, outY: y + dy })) }] : []; }
                const P0 = pts => pts.map(([x, y]) => ({ x, y, inX: x, inY: y, outX: x, outY: y }));
                if (T === 'rect') { const x = g('x'), y = g('y'), w = g('width'), h = g('height'); return w > 0 && h > 0 ? [{ closed: true, n: P0([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) }] : []; }
                if (T === 'line') return [{ closed: false, n: P0([[g('x1'), g('y1')], [g('x2'), g('y2')]]) }];
                if (T === 'polygon' || T === 'polyline') { const a = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number), pts = []; for (let i2 = 0; i2 + 1 < a.length; i2 += 2) pts.push([a[i2], a[i2 + 1]]); return pts.length >= 2 ? [{ closed: T === 'polygon', n: P0(pts) }] : []; }
                return []; };
            const walk = (node, M, st, on, clips) => [...node.children].forEach(el => {
                const T = el.tagName; if (SKIP.has(T) || own(el, 'display') === 'none' || own(el, 'visibility') === 'hidden') return;
                const s2 = Object.assign({}, st); ['fill', 'stroke', 'stroke-width', 'fill-opacity', 'stroke-opacity'].forEach(k => { const v = own(el, k); if (v != null && v !== 'inherit') s2[k] = v; });
                const op = own(el, 'opacity'); if (op != null) s2.op = st.op * (+op); if (s2.op <= 0.01) return;
                const isOn = on || el.getAttribute('data-easy') === key;
                let M2 = M.multiply(local(el)); const cl = clipOf(el, M2), c2 = cl ? clips.concat([cl]) : clips;
                if (T === 'use') { const tg = byId(((el.getAttribute('xlink:href') || el.getAttribute('href') || '').slice(1))); if (tg) { const M3 = M2.translate(+el.getAttribute('x') || 0, +el.getAttribute('y') || 0); walk({ children: [tg] }, M3, s2, isOn, c2); } return; }
                if (T === 'g' || T === 'svg' || T === 'a' || T === 'switch') { walk(el, M2, s2, isOn, c2); return; }
                if (!isOn) return;
                const sw = parseFloat(s2['stroke-width'] ?? 1) || 0, fill = hex(s2.fill ?? '#000'), stroke = hex(s2.stroke), sc = Math.sqrt(Math.abs(M2.a * M2.d - M2.b * M2.c));
                geo(el).forEach(sub => {
                    const n = sub.n.map(q => { const a = M2.transformPoint(new DOMPoint(q.x, q.y)), b = M2.transformPoint(new DOMPoint(q.inX, q.inY)), c = M2.transformPoint(new DOMPoint(q.outX, q.outY)); return { x: a.x, y: a.y, inX: b.x, inY: b.y, outX: c.x, outY: c.y }; });
                    const cx = n.reduce((t2, q) => t2 + q.x, 0) / n.length, cy = n.reduce((t2, q) => t2 + q.y, 0) / n.length;
                    if (c2.some(P2 => !inPoly([cx, cy], P2))) return;   // ✂️ 자른 칸 밖 (눈 · 소매 반쪽) = 빼요
                    const xs = n.map(q => q.x), ys = n.map(q => q.y); if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < 0.3) return;
                    const nf = !sub.closed || !fill, ns = !stroke || sw * sc < 0.05;
                    if (nf && ns) return;
                    shapes.push({ n, closed: sub.closed, fill: fill || stroke || '#000000', stroke: stroke || fill || '#000000', nf, ns, w: Math.max(0.5, Math.round(sw * sc * 100) / 100), op: Math.round(s2.op * (+(nf ? s2['stroke-opacity'] : s2['fill-opacity']) || 1) * 100) / 100 });
                });
            });
            walk(root, new DOMMatrix(), { op: 1 }, false, []);
            const sig = q => q.n.map(p => Math.round(p.x * 2) + ',' + Math.round(p.y * 2)).join(' '), seen = new Set();   // 같은 조각 두 번 = 하나만 (잘라 그린 소매 · 바지)
            const XF = dollShapeXf(D), m = (XF && XF.slot[slot]) || [1, 1, 0, 0], K = DOLL_ART_K, X0 = DOLL_ART_X, R = v => Math.round(v * 10) / 10;
            const back = (x, y) => [R(X0 + ((x - X0) / K - m[2]) / m[0] * K), R(((y / K) - m[3]) / m[1] * K)];   // 화면 → 바탕 → 칸 뼈대 비율 되돌리기 → 화면
            return shapes.filter(q => { const k = sig(q); if (seen.has(k)) return false; seen.add(k); return true; }).map((q, i2) => ({
                slot, kind: 'vec', closed: q.closed, fill: q.fill, stroke: q.stroke, nf: q.nf, ns: q.ns, w: q.w, op: Math.max(0.05, Math.min(1, q.op)), tx: 0, ty: 0, name: (name + ' ' + (i2 + 1)).slice(0, 12), hidden: false, lock: false,
                nodes: q.n.map(p => { const a = back(p.x, p.y), b = back(p.inX, p.inY), c = back(p.outX, p.outY); return { x: a[0], y: a[1], inX: b[0], inY: b[1], outX: c[0], outY: c[1], smooth: b[0] !== a[0] || b[1] !== a[1] || c[0] !== a[0] || c[1] !== a[1] }; })
            }));
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-vec'] = true;
