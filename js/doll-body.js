/* 말랑달콤 다이어리 - js/doll-body.js
   🧸 인형 맨몸 : 처음 모습 · 얼굴 · 비율 · 피부색 · 기본몸 그림
   쓰는 부품 : doll-art · prod */

/* 👧 인형 그리기 엔진 (인형방 · 일기 페이지에 붙인 인형 공용)
   - 인형은 이미지가 아니라 '설정값(인형 데이터)'으로 저장되고, 보여줄 때마다 이 파일이 SVG 그림으로 그려요.
       예) {"v":2,"skin":"#fdead9","eyes":"basic","hairBack":"long", ..., "layers":[직접 그린 조각들], "stats":{...}}
   - 바탕 몸은 js/doll-art.js 의 그림(853 × 1844 칸)을 부위별로 색만 바꿔 그리고,
     머리·옷·신발·소품은 DOLL_FIT 기준선에 맞춰 이 파일이 그려요.
   - 어려움 버전 : 펜·붓으로 직접 그린 조각(layers) — 300 × 470 칸 점 좌표로 저장
   - 다른 사람이 만든 인형 파일도 sanitizeDoll()로 검사한 뒤에만 그려요 (정해진 값만 통과)
   ※ 파일 불러오는 순서: … → pattern-maker → doll-art → doll-render → doll-store → doll-room → service */

        const DOLL_W = 300, DOLL_H = 470;
        const DOLL_MAX_JSON = Infinity;        // 인형 하나 용량 제한 없음
        const DOLL_MAX_LAYERS = 400, DOLL_MAX_PTS = 800;
        const DOLL_ART_K = DOLL_H / 1844, DOLL_ART_X = (DOLL_W - 853 * DOLL_ART_K) / 2;   // 바탕 그림 → 300 × 470 칸
        /* ---------- 처음 모습 : 맨몸 인형 (머리·옷 없음) ---------- */
        const DOLL_MANNEQUIN = {
            v: 2, name: '', by: '',
            skin: '#fdead9', eyes: 'basic', eyeColor: '#8c564c', brows: 'basic', mouth: 'cat',
            blush: '#ff8fa3', blushA: 0, lip: '#ff5c7a', lipA: 0, shadow: '#c9a7ff', shadowA: 0, lashes: false, freckles: false,
            hairBack: 'none', hairFront: 'none', hairColor: '#7a4b3a',
            hairCut: 1844, bangCut: 1844, hairGrow: 1, hairSway: 0, hairTip: '#f5a3c0', hairTipA: 0,      // 💇 미용실 : 자른 높이(바탕 그림 칸) · 기른 정도 · 빗질 · 끝 물들이기
            top: 'none', bottom: 'none', dress: 'none', shoes: 'none',
            acc: { bow: false, headband: false, crown: false, glasses: false, beret: false, flower: false, tie: false },
            accColor: '#ff6b8f', bgColor: '#ffffff', flip: false,
            lineColor: '#764e47', lineW: 3.2,
            base: null,                                                                       // 🧸 내 틀 (null = 앱 기본 틀 · 도련 12-13)   // ✏️ 선화 (dollcraft 외곽선 색상 · 선 두께 1~6 · 처음 = 바탕 그림 그대로)   // 🎨 배경 = 고른 색 하나 (도련 12-12 · 처음 흰색)
            cloth: {
                top:    { color: '#ffffff', pat: 'none', patColor: '#ffd1dc', patSize: 1, sleeve: 'short', len: 0.5, slen: 0.42, fl: 1 },
                bottom: { color: '#ff9fb6', pat: 'none', patColor: '#ffffff', patSize: 1, sleeve: 'short', len: 0.45, slen: 0.42, fl: 1 },
                dress:  { color: '#b9dcff', pat: 'none', patColor: '#ffffff', patSize: 1, sleeve: 'puff', len: 0.55, slen: 0.36, fl: 1 },
                shoes:  { color: '#ff6b8f', pat: 'none', patColor: '#ffffff', patSize: 1, sleeve: 'short', len: 0.5, slen: 0.42, fl: 1 }
            },                                                                  // ✂️ 재단 : len 기장 · slen 소매 길이 · fl 퍼짐(1 = 기본)
            paint: [],        // 🖌️ 옷에 칠한 것 (옷 안에만 보여요) { t:'b' 붓 [c, w, op, pts] | t:'s' 도장 [k, c, x, y, s] }
            patch: [],        // 🧷 옷에 붙인 것 { k, c, x, y, s, r }
            hairPaint: [],    // 🎨 머리 염색 붓 (머리 안에만 보여요)
            layers: [],
            motion: { s: 'idle', v: 1, a: 1, T: 2.4, i: 1, k: [] },      // 💃 움직임 : s 스타일(또는 'custom') · v 속도 · a 세기 · T 길이(초) · i 기본 숨쉬기·깜빡임 같이 · k 내가 만든 포즈들 [{t, p:{뼈대:[회전,가로,세로,가로배율,세로배율]}}] (js/doll-move.js)
            shape: { head: 1, faceW: 1, earS: 1, earY: 0, earGap: 0, tall: 1, arm: 1, leg: 1, fat: 1 },   // earGap 귀 간격 · fat 체형 (살집 · 도련 12-13 · 예전 팔다리 굵기 대신)
            face: { eyeY: 0, eyeS: 1, eyeGap: 0, eyeTilt: 0, browY: 0, browS: 1, browGap: 0, browTilt: 0, mouthY: 0, mouthS: 1, browColor: '#6e3f36' },   // 👀 눈 · 눈썹 · 입 세부 (도련 12-12 · 위치 · 간격 = 인형돌 칸 px · 크기 = 배율 · 눈썹 색 = 고른 색 (처음 기본 갈색 · 머리색 따라가기는 뺐어요) · DOLL_FACE)   // 📐 얼굴 · 몸 비율 (도련 12-12 · dollcraft_vector_studio 참고 · 뼈대 배율로 그려요 · DOLL_SHAPE)
            stats: { ms: 0, hard: false, created: 0 }
        };
        /* 📐 얼굴 · 몸 비율 범위 (1 = 처음 모습 · earY = 귀 위아래 (바탕 그림 칸)) · 볼살 · 턱 · 허리 · 골반 · 어깨는 바탕 그림 · 옷이 한 장이라 못 바꿔요 (어깨를 넓히면 바지 가랑이가 벌어져요 · 12-12 시험) */
        const DOLL_SHAPE = { head: [0.8, 1.25], faceW: [0.85, 1.15], earS: [0.6, 1.5], earY: [-60, 60], earGap: [-40, 40], tall: [0.85, 1.2], arm: [0.8, 1.2], leg: [0.8, 1.25], fat: [0.8, 1.3] };
        /* 🧸 인형 틀 = 노드 → 피부 부위 그림 (도련 12-13) : 앱 기본 틀 (doll-art.js DOLL_BASE) 과 사용자 '내 틀' (D.base · 공방 ① 체형·피부) 이 같은 길
           틀 = { lw 바깥 선 굵기, iw 안쪽 선 굵기, parts: { head|ears|body|arms|legs: { sh: [{ k: h 반쪽+거울 | p 거울 짝 | f 한쪽, c 닫힘, f 칠, w?, n: [[x, y, inX, inY, outX, outY, 선없음]] }] } } } (바탕 칸 853 × 1844)
           그림 = [피부 바탕, 바깥 · 안쪽 선 [색, d, 3, 굵기]] */
        const DOLL_BASE_PARTS = ['head', 'ears', 'body', 'arms', 'legs'], DOLL_BCX = 426;
        const dBN = a => ({ x: a[0], y: a[1], inX: a[2], inY: a[3], outX: a[4], outY: a[5], gap: !!a[6] });
        const dBMir = n => Object.assign({}, n, { x: 2 * DOLL_BCX - n.x, inX: 2 * DOLL_BCX - n.outX, inY: n.outY, outX: 2 * DOLL_BCX - n.inX, outY: n.inY });   // 거울 + 방향 반대 (반쪽)
        const dBMirS = n => Object.assign({}, n, { x: 2 * DOLL_BCX - n.x, inX: 2 * DOLL_BCX - n.inX, outX: 2 * DOLL_BCX - n.outX });                           // 거울 · 방향 그대로 (짝)
        function dollBaseFull(k, N, closed) {                                    // 노드 (펼친 것) → 그릴 줄 [{nodes, gaps, closed}]
            if (k === 'h') {
                const m = N.length, t = Object.assign({}, N[0]), b = Object.assign({}, N[m - 1]);
                t.x = DOLL_BCX; t.inX = 2 * DOLL_BCX - t.outX; t.inY = t.outY; b.x = DOLL_BCX; b.outX = 2 * DOLL_BCX - b.inX; b.outY = b.inY;
                const L = [t, ...N.slice(1, m - 1), b], R = [];
                for (let i = m - 2; i >= 1; i--) R.push(dBMir(L[i]));
                const gaps = L.slice(0, m - 1).map(n => !!n.gap);
                for (let i = m - 2; i >= 0; i--) gaps.push(!!L[i].gap);
                return [{ nodes: L.concat(R), gaps, closed: true }];
            }
            const a = { nodes: N, gaps: N.map(n => !!n.gap), closed: !!closed };
            return k === 'p' ? [a, { nodes: N.map(dBMirS), gaps: a.gaps, closed: a.closed }] : [a];
        }
        const dBSeg = (a, b) => ` C${dN(a.outX)} ${dN(a.outY)} ${dN(b.inX)} ${dN(b.inY)} ${dN(b.x)} ${dN(b.y)}`;
        function dollBasePath(f) { const N = f.nodes; if (!N.length) return ''; let d = `M${dN(N[0].x)} ${dN(N[0].y)}`; for (let i = 1; i < N.length; i++) d += dBSeg(N[i - 1], N[i]); return f.closed ? d + dBSeg(N[N.length - 1], N[0]) + 'Z' : d; }
        function dollBaseStroke(f) {                                             // 선 = 'gap' 구간은 빼고
            if (!f.gaps.some(Boolean)) return dollBasePath(f);
            const N = f.nodes, n = N.length, cnt = f.closed ? n : n - 1, st = f.closed ? f.gaps.findIndex(g => g) : -1;
            let d = '', pen = false;
            for (let s = 1; s <= cnt; s++) {
                const i = (st + s + n) % n, j = (i + 1) % n;
                if (!f.closed && i === n - 1) break;
                if (f.gaps[i]) { pen = false; continue; }
                if (!pen) { d += `M${dN(N[i].x)} ${dN(N[i].y)}`; pen = true; }
                d += dBSeg(N[i], N[j]);
            }
            return d;
        }
        const DOLL_BASE_ART = new Map();                                          // 틀 → 그림 (같은 틀은 한 번만)
        function dollBaseArt(B) {
            if (!B || !B.parts) return null;
            const key = JSON.stringify(B);
            if (DOLL_BASE_ART.has(key)) return DOLL_BASE_ART.get(key);
            const out = {};
            DOLL_BASE_PARTS.forEach(p => {
                const P = B.parts[p]; if (!P || !P.sh || !P.sh.length) return;
                const [fc, lc] = DOLL_BASE_COL[p], full = P.sh.map(x => dollBaseFull(x.k, x.n.map(dBN), x.c));
                const L = [[fc, full.filter((x, i) => P.sh[i].f).map(fs => fs.map(dollBasePath).join('')).join('') || 'M0 0Z', 0]];
                full.forEach((fs, i) => { const d = fs.map(dollBaseStroke).join(''); if (d) L.push([lc, d, 3, P.sh[i].f ? B.lw : (P.sh[i].w || B.iw)]); });
                out[p] = L;
            });
            if (DOLL_BASE_ART.size > 30) DOLL_BASE_ART.clear();
            DOLL_BASE_ART.set(key, out);
            return out;
        }
        function dollSanBase(b) {                                                 // 🧸 '내 틀' 검사
            if (!b || typeof b !== 'object' || !b.parts || typeof b.parts !== 'object') return null;
            const o = { lw: Math.round(dollNum(b.lw, [1, 20], 3) * 10) / 10, iw: Math.round(dollNum(b.iw, [1, 16], 3) * 10) / 10, parts: {} };
            DOLL_BASE_PARTS.forEach(p => {
                const q = b.parts[p]; if (!q || !Array.isArray(q.sh)) return;
                const sh = q.sh.slice(0, 16).map(x => {
                    if (!x || !Array.isArray(x.n)) return null;
                    const n = x.n.slice(0, 160).filter(a => Array.isArray(a) && a.length >= 6).map(a => [0, 1, 2, 3, 4, 5].map(i => Math.round(dollNum(a[i], [-400, 2300], 0) * 10) / 10).concat(a[6] ? 1 : 0));
                    if (n.length < 2) return null;
                    const r = { k: ['h', 'p', 'f'].includes(x.k) ? x.k : 'f', c: x.c ? 1 : 0, f: x.f ? 1 : 0, n };
                    if (x.w) r.w = Math.round(dollNum(x.w, [0.5, 20], 3) * 10) / 10;
                    return r;
                }).filter(Boolean);
                o.parts[p] = { sh };
            });
            return Object.keys(o.parts).length ? o : null;
        }
        const DOLL_FACE = { eyeY: [-12, 12], eyeS: [0.7, 1.4], eyeGap: [-10, 10], eyeTilt: [-14, 14], browY: [-12, 12], browS: [0.6, 1.5], browGap: [-10, 10], browTilt: [-14, 14],   // ↗ 기울기 (°) = atelier_doll_pro 눈 기울기 범위 · 눈썹도 같이 (도련 12-13)
                      mouthY: [-10, 12], mouthS: [0.6, 1.6] };
        const dollShapeOn = D => !!D.shape && Object.keys(DOLL_SHAPE).some(k => D.shape[k] !== DOLL_MANNEQUIN.shape[k]);
        const DOLL_ENUMS = {
            eyes: ['basic', 'sparkle', 'smile', 'wink', 'sleepy', 'heart'], brows: ['basic', 'worried', 'strong', 'none'],
            mouth: ['cat', 'smile', 'open', 'o', 'pout'],
            hairBack: ['none', 'long', 'bob', 'twin', 'pony', 'bun', 'short'], hairFront: ['none', 'blunt', 'wispy', 'side', 'part', 'up', 'spiky'],
            top: ['none', 'tee', 'blouse', 'shirt', 'hoodie', 'cardigan'], bottom: ['none', 'skirt', 'suspender', 'pants'],
            dress: ['none', 'aline', 'princess', 'hanbok'], shoes: ['none', 'mary', 'sneaker', 'boots']
        };
        const DOLL_COLORS = ['skin', 'eyeColor', 'blush', 'lip', 'shadow', 'hairColor', 'accColor', 'hairTip', 'bgColor', 'lineColor'];
        const DOLL_NUMS = { blushA: [0, 1], lipA: [0, 1], shadowA: [0, 0.8], hairCut: [200, 1844], bangCut: [200, 1844], hairGrow: [0.5, 2.5], hairSway: [-1, 1], hairTipA: [0, 1], lineW: [1, 6] };
        const DOLL_STAMPS = ['heart', 'star', 'dot', 'flower', 'sparkle'];
        const DOLL_PATCHES = ['button', 'heart', 'star', 'bow', 'lace', 'pocket', 'flower'];
        const DOLL_MAX_PAINT = 400;
        const DOLL_BOOLS = ['lashes', 'freckles', 'flip'];
        const DOLL_ACCS = ['bow', 'headband', 'crown', 'glasses', 'beret', 'flower', 'tie'];
        const DOLL_PATS = ['none', 'diag', 'stripe', 'dot', 'check', 'heart', 'flower', 'star'];
        const DOLL_SLOTS = ['back', 'cloth', 'deco', 'face', 'hair', 'top'];   // deco = ⑦ 옷 꾸미기 조각 (옷 위 · 12-13)

        const dollClone = o => JSON.parse(JSON.stringify(o));
        function dollNewMannequin() { const d = dollClone(DOLL_MANNEQUIN); d.stats.created = Date.now(); return d; }
        /* ---------- 검사 : 알려진 값만 통과 (파일·다른 사람 인형도 안전하게) ---------- */
        function dollColor(v, def) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : def; }
        function dollNum(v, lim, def) { const n = parseFloat(v); return isNaN(n) ? def : Math.max(lim[0], Math.min(lim[1], n)); }
        function dollText(v, max) { return String(v == null ? '' : v).replace(/[<>"'`\\&]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }

        /* =====================================================================
           ✏️ 그리기
           ===================================================================== */
        function dRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
        function dMix(a, b, t) { const A = dRgb(a), B = dRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
        const dDark = (c, t = 0.35) => dMix(c, '#4a2f35', t);
        const dLight = (c, t = 0.4) => dMix(c, '#ffffff', t);
        /* 피부색 : 채널마다 같은 비율로 (선·그림자까지 자연스럽게 따라옴) */
        function dToneFrom(c, from, to) {                                        // ✏️ from 을 to 로 바꾼 만큼 c 도 (밝기 차이는 그대로)
            const A = dRgb(c), B = dRgb(from), T = dRgb(to);
            return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v * (T[i] + 1) / (B[i] + 1)))).toString(16).padStart(2, '0')).join('');
        }
        function dTone(c, to) {
            if (to === DOLL_MANNEQUIN.skin) return c;
            const A = dRgb(c), B = dRgb(DOLL_MANNEQUIN.skin), T = dRgb(to);
            return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v * T[i] / B[i]))).toString(16).padStart(2, '0')).join('');
        }
        /* 기준선 읽기 (DOLL_FIT) */
        function dFitRow(rows, y) {
            if (y <= rows[0][0]) return [rows[0][1], rows[0][2]];
            for (let i = 1; i < rows.length; i++) if (rows[i][0] >= y) {
                const a = rows[i - 1], b = rows[i], t = (y - a[0]) / (b[0] - a[0]);
                return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
            }
            const z = rows[rows.length - 1]; return [z[1], z[2]];
        }
        const dTorso = y => dFitRow(DOLL_FIT.torso, y);
        const dLeg = (s, y) => dFitRow(s < 0 ? DOLL_FIT.legL : DOLL_FIT.legR, y);       // [왼쪽 끝, 오른쪽 끝]
        function dArm(s, t) {
            const rows = (s < 0 ? DOLL_FIT.armL : DOLL_FIT.armR).rows;
            let a = rows[0], b = rows[rows.length - 1];
            for (let i = 1; i < rows.length; i++) if (rows[i][0] >= t) { a = rows[i - 1]; b = rows[i]; break; }
            const k = b[0] === a[0] ? 0 : Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
            const P = j => a[j] + (b[j] - a[j]) * k, p = [P(1), P(2)], q = [P(3), P(4)];
            return Math.abs(p[0] - 426) < Math.abs(q[0] - 426) ? { i: p, o: q } : { i: q, o: p };
        }
        const dN = v => Math.round(v * 10) / 10;
        Object.assign(DOLL_ART, dollBaseArt(DOLL_BASE));                          // 🧸 앱 기본 틀 그림 = 피부 부위는 여기서 채워요 (DOLL_ART 엔 없어요)
        /* 🧸 앱 기본몸 = 상품 서버에서 (도련 12-13 '상품공방에서 고쳐 상품과 함께 올리기' · 사용자 모르게)
           상품공방 🧸 인형돌 칸 → 상품 폴더 인형돌/기본몸.json → 📦 포장 = 조각 'doll:base' → 여기서 지문을 보고 바뀐 것만 받아요 (js/prod.js prodIndex · prodParts)
           없거나 못 받으면 = 코드의 기본몸 (doll-art.js) · 받은 것은 이 기기에 기억 (malang_dollbase_app · 다음에 켤 때 바로) · 바뀌면 'malang:dollbase' 알림 */
        const DOLL_BASE_CODE = dollClone(DOLL_BASE), DOLL_BASE_KEY = 'malang_dollbase_app';
        function dollUseAppBase(B) {
            const S = B ? dollSanBase(B) : null, U = S || DOLL_BASE_CODE;
            if (B && !S) return false;
            DOLL_BASE.lw = U.lw; DOLL_BASE.iw = U.iw; DOLL_BASE.parts = Object.assign({}, DOLL_BASE_CODE.parts, U.parts);
            Object.assign(DOLL_ART, dollBaseArt(DOLL_BASE));
            return true;
        }
        (function dollAppBaseInit() {
            let saved = null;
            try { saved = JSON.parse(localStorage.getItem(DOLL_BASE_KEY) || 'null'); } catch (e) {}
            if (saved && saved.b && !dollUseAppBase(saved.b)) saved = null;
            const go = () => {
                if (typeof window.prodIndex !== 'function') return;
                window.prodIndex().then(ix => {
                    const h = ix && ix.p && ix.p['doll:base'];
                    if (!h) { if (saved) { dollUseAppBase(null); try { localStorage.removeItem(DOLL_BASE_KEY); } catch (e) {} saved = null; window.dispatchEvent(new Event('malang:dollbase')); } return; }   // 서버에서 뺐어요 = 코드 기본몸
                    if (saved && saved.h === h) return;
                    return window.prodParts(ix, ['doll:base'], {}, () => undefined).then(got => {
                        const b = got['doll:base'];
                        if (!dollUseAppBase(b)) return;
                        saved = { h, b }; try { localStorage.setItem(DOLL_BASE_KEY, JSON.stringify(saved)); } catch (e) {}
                        window.dispatchEvent(new Event('malang:dollbase'));
                    });
                }).catch(() => {});
            };
            window.dollAppBaseCheck = go;                                           // (상품 다시 확인할 때도 부를 수 있어요)
            if (document.readyState === 'complete') setTimeout(go, 1500); else window.addEventListener('load', () => setTimeout(go, 1500));
        })();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['doll-body'] = true;
