/* 말랑달콤 다이어리 - js/doll-check.js
   🔎 인형 값 검사 : 알려진 값만 통과
   쓰는 부품 : doll-body · doll-pose */

        function sanitizeDoll(input) {
            let d = input;
            if (typeof d === 'string') {
                if (d.length > DOLL_MAX_JSON) return null;
                try { d = JSON.parse(d); } catch (e) { return null; }
            }
            if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
            const M = DOLL_MANNEQUIN, out = dollClone(M);
            out.name = dollText(d.name, 24); out.by = dollText(d.by, 12);
            Object.keys(DOLL_ENUMS).forEach(k => { out[k] = DOLL_ENUMS[k].includes(d[k]) ? d[k] : M[k]; });
            DOLL_COLORS.forEach(k => { out[k] = dollColor(d[k], M[k]); });
            Object.keys(DOLL_NUMS).forEach(k => { out[k] = dollNum(d[k], DOLL_NUMS[k], M[k]); });
            DOLL_BOOLS.forEach(k => { out[k] = !!d[k]; });
            DOLL_ACCS.forEach(k => { out.acc[k] = !!(d.acc && d.acc[k]); });
            ['top', 'bottom', 'dress', 'shoes'].forEach(p => {
                const s = (d.cloth && d.cloth[p]) || {}, o = out.cloth[p];
                o.color = dollColor(s.color, o.color); o.patColor = dollColor(s.patColor, o.patColor);
                o.pat = DOLL_PATS.includes(s.pat) ? s.pat : 'none';
                o.patSize = dollNum(s.patSize, [0.4, 2], 1); o.len = dollNum(s.len, [0, 1], o.len);
                o.sleeve = ['none', 'short', 'puff', 'long'].includes(s.sleeve) ? s.sleeve : o.sleeve;
                o.slen = dollNum(s.slen, [0.1, 1], o.slen); o.fl = dollNum(s.fl, [0.3, 2.2], 1);
            });
            const xy = (v, lim) => Math.round(dollNum(v, lim, 0) * 10) / 10;
            const strokes = a => (Array.isArray(a) ? a : []).slice(0, DOLL_MAX_PAINT).map(q => {
                if (!q || typeof q !== 'object') return null;
                if (q.t === 's') return DOLL_STAMPS.includes(q.k) ? { t: 's', k: q.k, c: dollColor(q.c, '#ffffff'), x: xy(q.x, [-60, 360]), y: xy(q.y, [-60, 530]), s: dollNum(q.s, [0.3, 4], 1) } : null;
                const pts = (Array.isArray(q.pts) ? q.pts : []).slice(0, DOLL_MAX_PTS).filter(p => Array.isArray(p) && p.length >= 2).map(p => [xy(p[0], [-60, 360]), xy(p[1], [-60, 530])]);
                return pts.length ? { t: 'b', c: dollColor(q.c, '#ffffff'), w: dollNum(q.w, [0.5, 40], 4), op: dollNum(q.op, [0.05, 1], 1), pts } : null;
            }).filter(Boolean);
            out.paint = strokes(d.paint); out.hairPaint = strokes(d.hairPaint);
            Object.keys(DOLL_FACE).forEach(k => { out.face[k] = Math.round(dollNum(d.face && d.face[k], DOLL_FACE[k], M.face[k]) * 100) / 100; });   // 👀
            out.face.browColor = d.face && /^#[0-9a-f]{6}$/i.test(d.face.browColor) ? d.face.browColor : M.face.browColor;
            Object.keys(DOLL_SHAPE).forEach(k => { out.shape[k] = Math.round(dollNum(d.shape && d.shape[k], DOLL_SHAPE[k], M.shape[k]) * 100) / 100; });   // 📐
            out.patch = (Array.isArray(d.patch) ? d.patch : []).slice(0, 120).filter(q => q && DOLL_PATCHES.includes(q.k))
                .map(q => ({ k: q.k, c: dollColor(q.c, '#ffffff'), x: xy(q.x, [-60, 360]), y: xy(q.y, [-60, 530]), s: dollNum(q.s, [0.3, 4], 1), r: Math.round(dollNum(q.r, [-180, 180], 0)) }));
            out.layers = [];
            (Array.isArray(d.layers) ? d.layers : []).slice(0, DOLL_MAX_LAYERS).forEach(L => {
                if (!L || !Array.isArray(L.nodes)) return;                            // ✒ 베지어 벡터 조각 (dollcraft_vector_studio 모양 · 도련 12-12)
                const r = (v, a, b) => Math.round(dollNum(v, [a, b], 0) * 10) / 10;
                const nodes = L.nodes.slice(0, DOLL_MAX_PTS).filter(n => n && typeof n === 'object').map(n => {
                    const x = r(n.x, -60, 360), y = r(n.y, -60, 530);
                    return { x, y, inX: n.inX == null ? x : r(n.inX, -200, 500), inY: n.inY == null ? y : r(n.inY, -200, 700), outX: n.outX == null ? x : r(n.outX, -200, 500), outY: n.outY == null ? y : r(n.outY, -200, 700), smooth: !!n.smooth };
                });
                if (nodes.length < 2) return;
                out.layers.push({ slot: DOLL_SLOTS.includes(L.slot) ? L.slot : 'cloth', kind: 'vec', nodes, closed: !!L.closed,
                    fill: dollColor(L.fill, '#ffffff'), stroke: dollColor(L.stroke, '#5a3d3d'), nf: !!L.nf, ns: !!L.ns,
                    w: dollNum(L.w, [0.5, 40], 2), op: dollNum(L.op, [0, 1], 1), tx: r(L.tx, -300, 300), ty: r(L.ty, -470, 470),
                    name: dollText(L.name, 12), hidden: !!L.hidden, lock: !!L.lock });   // 🔒 lock = 잠금 (dollcraft locked · 못 옮겨요)
            });
            const mo = d.motion && typeof d.motion === 'object' ? d.motion : {};
            const mT = Math.round(dollNum(mo.T, [0.5, 10], 2.4) * 10) / 10, mk = [];
            (Array.isArray(mo.k) ? mo.k : []).slice(0, DOLL_MAX_POSES).forEach(q => {                 // 🦴 내가 만든 포즈 : 알려진 부위 · 정해진 범위만
                if (!q || typeof q !== 'object') return;
                const src = q.p && typeof q.p === 'object' ? q.p : {}, p = {};
                DOLL_BONES.forEach(b => {
                    const a = src[b.id]; if (!Array.isArray(a)) return;
                    const v = DOLL_POSE_DEF.map((df, i) => Math.round(dollNum(a[i], DOLL_POSE_LIM[i], df) * 100) / 100);
                    if (v.some((x, i) => x !== DOLL_POSE_DEF[i])) p[b.id] = v;
                });
                mk.push({ t: Math.round(dollNum(q.t, [0, mT], 0) * 100) / 100, p });
            });
            mk.sort((a, b) => a.t - b.t);
            const mkk = mk.filter((q, i) => (i === 0 ? true : q.t > mk[i - 1].t) && q.t < mT);
            if (mkk.length) mkk[0].t = 0;
            out.motion = { s: DOLL_MOVE_NAMES.includes(mo.s) || (mo.s === 'custom' && mkk.length >= 2) ? mo.s : 'idle', v: Math.round(dollNum(mo.v, [0.5, 2], 1) * 10) / 10, a: Math.round(dollNum(mo.a, [0.4, 1.8], 1) * 10) / 10, T: mT, i: mo.i === 0 ? 0 : 1, k: mkk };
            out.base = dollSanBase(d.base);                                               // 🧸 내 틀
            const st = d.stats || {};
            out.stats = { ms: dollNum(st.ms, [0, 1e10], 0), hard: !!st.hard || out.layers.length > 0, created: dollNum(st.created, [0, 1e14], 0) };
            if (JSON.stringify(out).length > DOLL_MAX_JSON) return null;
            return out;
        }
        function dollCounts(d) {
            return { pieces: d.layers.length, pts: d.layers.reduce((s, L) => s + L.nodes.length, 0), paint: d.paint.length + d.hairPaint.length + d.patch.length };
        }
        function dollTimeText(ms) {
            const m = Math.round(ms / 60000);
            if (m < 1) return '1분 미만';
            return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`;
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-check'] = true;
