'use strict';
/* 말랑달콤 다이어리 - js/ppbake.js
   🗜 그림판 굽기 : 가장 가벼운 그림 · 움직이는 svg · 테두리
   쓰는 부품 : ppfx · ppseal · imgsmall · padpaint · pplayer · envfx · shapekit */

    async function layerPic(L) {                                               // 레이어 → 그림 주소 (그린 곳만 잘라서)
        const cr = cropCv(layerImg(L)); if (!cr) return '';
        return cr.c.toDataURL('image/png');
    }

    /* ================= ✨ 저장 = 그림 · svg 중 가장 가볍게 (도련 11-19 · 아이패드 시험 결과대로)
       사용자는 ✅ 완료만 · 앱이 두 가지를 다 만들어 보고 작은 쪽으로 (움직임이 있으면 svg · 무거운 svg 필터만 있으면 그림)
       svg = 곡선 · svg 블록은 그대로 · 그림 · 사진 · css 상자는 96색 그림으로 구워 넣고 움직임은 svg 쪽 (css 상자를 svg 안에 그대로 넣으면 아이패드에서 잘려요)
       간단한 css 상자 (바탕색 · 직선 그라데이션 · 둥근 모서리 · 실선 · 점선 테두리 · 그림자 · 투명도) = svg 네모로 바꿔요 (더 작아요) ================= */
    const ppN1 = v => Math.round((+v || 0) * 10) / 10;
    function cropCv(c) {                                                       // 투명한 둘레 잘라내기 → { c, x, y } (빈 그림 = null)
        const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let y = 0; y < H; y++) { const o = y * W * 4; for (let x = 0; x < W; x++) if (d[o + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
        if (x1 < 0) return null; const o = mkCv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: x0, y: y0 };
    }
    async function cvImg(c) { const r = cropCv(c); if (!r) return ''; return `<image x="${r.x}" y="${r.y}" width="${r.c.width}" height="${r.c.height}" href="${await cvBest(r.c)}"/>`; }
    /* ---- 🧩 css 블록 상자 → svg ---- */
    /* ---- 레이어 하나 → svg ---- */
    /* 🎞 그림 띠 (도련 12-19 '모션 15장') : 한 줄 16000px 까지 · 조금 (25% 까지) 줄여서 한 줄에 들어가면 한 줄 (아이패드에서 확인한 방식) · 아니면 여러 줄 · 전체 STRIP_PX 까지 (아이패드 사파리 캔버스 한도 안쪽)
         한 줄 = translateX + steps · 여러 줄 = 장면마다 자리 (step-end) */
    const STRIP_PX = 6400000;
    function stripGrid(n, w, h) { const cols = Math.max(1, Math.min(n, Math.floor(16000 / Math.max(1, w)))); return { cols, rows: Math.ceil(n / cols) }; }
    function stripAnim(K, id, n, cols, w, h, dur) {
        const t = ppN1(dur * 1000) / 1000;
        if (cols >= n) { K.push(`@keyframes ${id}{to{transform:translateX(${-n * w}px)}}`); return `animation:${id} ${t}s steps(${n}) infinite`; }
        const at = i => `transform:translate(${-(i % cols) * w}px,${-Math.floor(i / cols) * h}px)`; let s = '';
        for (let i = 0; i < n; i++) s += `${+(100 * i / n).toFixed(4)}%{${at(i)}}`;
        K.push(`@keyframes ${id}{${s}100%{${at(n - 1)}}}`); return `animation:${id} ${t}s step-end infinite`;
    }
    async function moBake(L) {                                                 // 🎬 도안완료 = 움직임 굽기 : 초당 15장 (ANIM_FPS · 모션 칸과 같게 · 모션 길이는 2초까지라 30장까지 · 도련 12-19) · webp 띠 (길면 여러 줄 · stripGrid) · 🔍 움직이는 동안 닿는 곳만 잘라서 굽기 (상자가 종이 전체라 · 12-16) · 한 칸 320px 까지 · 🪞 필터를 입힌 레이어도 이 길 (물결 = 2초 · 멈춘 필터 = 한 장)
        const E = envOn(L); if (!E) return null;
        const dur = envSec(L), mv = EnvFx.anim(L.env), M = Math.max(ppP.W, ppP.H), k = 512 / M, key = 'img' + cvSig(layerImg(L)) + '|' + ppP.W + 'x' + ppP.H + JSON.stringify(L.env); let n = mv ? envSec(L) * ANIM_FPS : 1;
        if (L._bk && L._bk.key === key) return L._bk;
        const draw = envFrames(L, k);   // t = 0 ~ 1
        const lo = 192; let wb = null;                                          // 1) 작게 그려서 닿는 곳 찾기 (모션 세상 512 = 종이 긴 쪽)
        for (let i = 0; i < n; i++) { const b = ppAlphaBox(draw(i / n, lo, 512, 256, 256), 2); if (b) wb = wb ? [Math.min(wb[0], b[0]), Math.min(wb[1], b[1]), Math.max(wb[2], b[2]), Math.max(wb[3], b[3])] : b; }
        if (!wb) return null; { const hw = ppP.W * k * lo / 1024, hh = ppP.H * k * lo / 1024; wb = [Math.max(wb[0], lo / 2 - hw), Math.max(wb[1], lo / 2 - hh), Math.min(wb[2], lo / 2 + hw), Math.min(wb[3], lo / 2 + hh)]; if (wb[2] <= wb[0] || wb[3] <= wb[1]) return null; }   // 🪞 종이 밖으로 번진 것은 빼요
        const q = 512 / lo, cx = (wb[0] + wb[2]) / 2 * q, cy = (wb[1] + wb[3]) / 2 * q, ws = Math.min(1024, Math.max(wb[2] - wb[0], wb[3] - wb[1]) * q + 20), cs = ws / k;   // + 20 = 작게 잰 만큼 (한 칸 2.7 × 두 칸씩) 넉넉히 (예전 8 = 끝이 잘리고 옆 칸이 비쳤어요 · 12-21)   // 칸 = 닿는 곳을 감싼 정사각 (모션 세상 ws 칸 · 종이 cs px)
        const fs0 = Math.max(48, Math.min(Math.round(cs), n === 1 ? 1000 : 320, Math.floor(Math.sqrt(STRIP_PX / n)))), fs1 = Math.floor(16000 / n), fs = fs1 >= fs0 * .75 ? Math.max(Math.min(48, fs0), Math.min(fs0, fs1)) : fs0, G = stripGrid(n, fs, fs), st = mkCv(fs * G.cols, fs * G.rows), sx = st.getContext('2d'); let box = null;
        for (let i = 0; i < n; i++) { const c = draw(i / n, fs, ws, cx, cy); sx.drawImage(c, (i % G.cols) * fs, Math.floor(i / G.cols) * fs); const b = ppAlphaBox(c, 2); if (b) box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b; }
        if (!box) return null;
        return (L._bk = { key, cv: st, u: '', n, fs, cols: G.cols, rows: G.rows, dur, box, rect: [ppP.W / 2 + (cx - 256) / k - cs / 2, ppP.H / 2 + (cy - 256) / k - cs / 2, cs] });   // rect = 칸이 놓일 종이 자리 [x, y, 한 변]
    }
    /* 🗜 장면 띠 굽기 = 완료의 다른 그림과 같은 잣대 (cvBest · 도련 12-21 '여러 방법으로 구워 보고 작은 걸로 · 모션 든 모조지 · 속지 · 떡메 · 마테만 빠졌어') : 예전 = 브라우저 WebP · 아이패드는 PNG 가 됐어요
         쓸 때 한 번만 구워요 (B.u) · 🏷️ 테두리 있는 스티커 = 띠를 그대로 (B.cv) 테두리와 합친 뒤 한 번만 구워요 (edgeArt) */
    const moUrl = async B => B.u || (B.u = await cvMo(B.cv));
    /* 🗜 장면 띠 = 용량 줄이기 (도련 12-21 아이패드에서 네 가지를 섞어 보고 '모두 괜찮아요' → 가장 작은 것) : 품질 55 WebP 와 96색 무손실 가운데 작은 것 · 🏷️ 씰 · 🧩 조각 = 한 칸도 360 → 270px (edgeArt)
         엔진 (js/imgsmall.js · 상품공방과 한 벌) 은 그대로 · 품질 값은 이 한 번 (기다림 없이) 만 바꿨다가 바로 되돌려요 = 다른 그림 굽기에 안 섞여요 */
    const MO_Q = .55, MO_EDGE = 270;
    async function cvMo(c) {
        if (!window.imgBakeInfo || !window.IMGS) return cvBest(c);
        await imgBakeBest(mkCv(2, 2));                                          // WebP 프로그램이 올 때까지
        const a = imgBakeInfo(c), k = [IMGS.LOSSY, IMGS.QUANT_MAX]; let b = a; try { IMGS.LOSSY = MO_Q; IMGS.QUANT_MAX = -1; b = imgBakeInfo(c); } finally { [IMGS.LOSSY, IMGS.QUANT_MAX] = k; }
        return b.url.length < a.url.length ? b.url : a.url;
    }
    function shpMoRect(L) { const f0 = ppP.envF, n = Math.max(1, ...L.shapes.filter(q => q.sh).map(q => ShapeKit.tsOf(q.sh) * ANIM_FPS)); let b = null; for (let i = 0; i < 12; i++) { ppP.envF = i / 12 * n; L.dirtyV = true; const q = ppAlphaBox(layerImg(L)); if (q) b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q; } ppP.envF = f0; L.dirtyV = true; return b; }   // ◆ 움직이는 모양 = 한 바퀴 동안 닿는 곳까지 (잘리지 않게)
    async function moRect(L) { const B = await moBake(L); if (!B) return null; const [x, y, s2] = B.rect, k = s2 / B.fs, m = 2; return [x + (B.box[0] - m) * k, y + (B.box[1] - m) * k, x + (B.box[2] + m) * k, y + (B.box[3] + m) * k]; }   // 🏷️ 씰 = 움직이는 동안 닿는 곳까지 한 장
    async function layerSvg(L, D, K) {
        if (envOn(L)) {                                                           // 🪄 필터 레이어 = 장면들을 한 줄 그림으로 · 상자 안에서 한 칸씩 넘겨요
            const B = await moBake(L); if (!B) return ''; const [x, y, s2] = B.rect, id = 'mo' + L.id;
            const cl = B.cols || B.n, rw = B.rows || 1; if (B.n > 1) D.anim = true;
            let u; if (D.moT) { u = `mo-strip:${D.moT.length}:`; D.moT.push(B); } else u = await moUrl(B);   // artSvg = 자리만 적고 정말 쓰일 때 구워요
            return `<svg x="${ppN1(x)}" y="${ppN1(y)}" width="${ppN1(s2)}" height="${ppN1(s2)}" viewBox="0 0 ${B.fs} ${B.fs}" overflow="hidden"><image x="0" y="0" width="${cl * B.fs}" height="${rw * B.fs}" href="${u}"${B.n > 1 ? ` style="${stripAnim(K, id, B.n, cl, B.fs, B.fs, B.dur)}"` : ''}/></svg>`;
        }
        return await cvImg(layerImg(L));                                        // 그림 · 사진 = 96색 그림
    }
    /* 🏷️ 움직이는 스티커 테두리 굽기 (도련 12-19 '모션 아이패드 시험' · 사파리는 움직이는 svg 안의 테두리 필터 (feMorphology) 를 장면마다 다시 계산해서 아주 느려요)
         쌓는 순서 = ① 안 움직이는 층 테두리 (그림 한 장 · CSS · SVG 로 움직이는 층은 첫 장면 모양) ② 움직이는 모션 층 테두리 (장면마다 구운 띠 · 같이 넘겨요) ③ 그림 그대로
         테두리가 그림보다 아래라 필터로 만든 모양 (겹친 곳까지 하나로 이어진 테두리) 과 같아요 · 두께 = 모양에서 떨어진 거리 (거리 재기 3-4 · 가장자리 부드럽게) · 다이컷 그림자도 같이 */
    function edgeOf(src, sx, sy, w, h, r, col, sh, k) {                        // src 의 (sx, sy, w, h) 칸 모양 → 테두리 (+그림자) 만 그린 캔버스 (k = 그림 px / 종이 px)
        const c = mkCv(w, h), g = c.getContext('2d'); g.drawImage(src, sx, sy, w, h, 0, 0, w, h);
        const im = g.getImageData(0, 0, w, h), a = im.data, N = w * h, d = new Float32Array(N), BIG = 1e9;
        for (let i = 0; i < N; i++) d[i] = a[i * 4 + 3] > 8 ? 0 : BIG;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + 1.4142); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 1.4142); } d[i] = v; }
        for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = d[i]; if (!v) continue; if (x < w - 1) v = Math.min(v, d[i + 1] + 1); if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 1.4142); if (x) v = Math.min(v, d[i + w - 1] + 1.4142); } d[i] = v; }
        const rr = r * k, m = /^#?([0-9a-f]{6})$/i.exec(String(col || '#fff').replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')), cr = m ? parseInt(m[1].slice(0, 2), 16) : 255, cg = m ? parseInt(m[1].slice(2, 4), 16) : 255, cb = m ? parseInt(m[1].slice(4, 6), 16) : 255;
        for (let i = 0; i < N; i++) { const al = Math.max(0, Math.min(1, rr + .5 - d[i])); a[i * 4] = cr; a[i * 4 + 1] = cg; a[i * 4 + 2] = cb; a[i * 4 + 3] = Math.round(al * 255); }
        g.putImageData(im, 0, 0); if (!sh) return c;
        const o2 = mkCv(w, h), g2 = o2.getContext('2d'); g2.shadowColor = 'rgba(61,53,82,.35)'; g2.shadowOffsetY = 5 * k; g2.shadowBlur = 10 * k; g2.drawImage(c, 0, 0); return o2;   // 🔲 다이컷 그림자 (필터 feDropShadow dy 5 · 흐림 5 와 같게)
    }
    const svgCv = async (inner, D, K, vb, W, H) => {                           // svg 글 조각 → 캔버스 (움직임 멈춘 첫 장면)
        const [vx, vy, vw, vh] = vb, sv = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${vx} ${vy} ${vw} ${vh}"><style>${K.join('')}*{animation:none!important}</style>${D.defs.length ? `<defs>${D.defs.join('')}</defs>` : ''}${inner}</svg>`;
        const im = await tmoP(new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('edge svg')); i.src = svgData(sv); }), 8000);
        const c = mkCv(W, H); c.getContext('2d').drawImage(im, 0, 0, W, H); return c;
    };
    /* ✏️ 움직이는 층 테두리 = 그 층의 일부로 (도련 12-19 '앱이 그리는 흰 테두리를 구울 때 그림의 일부로 처리하면 되지 않아?') : 층 글을 한 벌 더 써서 흰색으로
         모양 · 글자 = 흰 칠 + 흰 선 (두께 = 테두리 × 2 + 원래 선 · 둥근 모서리) · 그림 (<image>) = 그 그림 모양 테두리 그림으로 (테두리만큼 넓혀서) · 움직임 (CSS · SVG) 은 그대로 = 테두리가 같이 움직여요 · 진하기도 같이
         색 · 선 · 필터를 바꾸는 움직임만 빼요 · 정의 (defs · style) 는 빼요 (원래 층 것을 같이 써요) */
    const BC_SHAPE = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath', 'use']), BC_SKIP = new Set(['defs', 'style', 'filter', 'clipPath', 'mask', 'pattern', 'marker', 'symbol', 'linearGradient', 'radialGradient', 'title', 'desc', 'metadata']);
    async function borderCopy(part, E) {
        const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${part}</svg>`, 'image/svg+xml'), root = doc.documentElement;
        if (!root || root.querySelector('parsererror')) return '';
        const col = E.c || '#fff', jobs = [];
        const walk = (el, inNone) => {                                          // inNone = 위 묶음이 칠 없음 (선만 · 그대로 물려받아요)
            for (const c of [...el.children]) {
                const t = c.localName;
                if (BC_SKIP.has(t)) { c.remove(); continue; }
                if (/^(animate|set|animateColor)$/.test(t) && /^(fill|stroke|stroke-width|stroke-opacity|fill-opacity|filter|color)$/.test(c.getAttribute('attributeName') || '')) { c.remove(); continue; }   // 선 그리기 (stroke-dasharray · dashoffset) 움직임은 그대로 = 테두리도 같이 그려져요
                c.removeAttribute('filter'); c.removeAttribute('mask');
                const st0 = c.getAttribute('style') || '', f0 = (c.getAttribute('fill') || (/(?:^|;)\s*fill\s*:\s*([^;!]+)/.exec(st0) || [])[1] || '').trim(), none = f0 ? /^(none|transparent)$/i.test(f0) || /^#([0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(f0) || /rgba\([^)]*,\s*0(\.0*)?\s*\)/i.test(f0) || c.getAttribute('fill-opacity') === '0' : inNone;   // 칠 없음 = none · 투명 색 (#rrggbb00 …)
                if (BC_SHAPE.has(t)) {
                    const st = c.getAttribute('style') || '', fa = (c.getAttribute('fill') || (/fill\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim(), sa = (c.getAttribute('stroke') || (/stroke\s*:\s*([^;]+)/.exec(st) || [])[1] || '').trim();
                    const sw = sa && sa !== 'none' ? (parseFloat(c.getAttribute('stroke-width') || (/stroke-width\s*:\s*([\d.]+)/.exec(st) || [])[1] || '1') || 1) : (none ? 1 : 0), noFill = none;
                    c.setAttribute('style', `${st}${st && !/;\s*$/.test(st) ? ';' : ''}fill:${noFill ? 'none' : col}!important;stroke:${col}!important;stroke-width:${ppN1(sw + E.r * 2)}px!important;stroke-linejoin:round!important;stroke-linecap:round!important;${noFill ? '' : 'stroke-dasharray:none!important;'}fill-opacity:1!important;stroke-opacity:1!important;filter:none!important`);
                    ['fill', 'stroke', 'stroke-width', 'fill-opacity', 'stroke-opacity'].concat(noFill ? [] : ['stroke-dasharray']).forEach(a => c.removeAttribute(a));
                } else if (t === 'image') jobs.push(c);
                walk(c, none);
            }
        };
        walk(root, false);
        for (const im of jobs) {                                               // 🖼 그림 = 그 모양 테두리 그림 (테두리만큼 넓혀서 · 같은 자리)
            const href = im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || ''; if (!href) { im.remove(); continue; }
            try {
                const g = await tmoP(new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('bc img')); i.src = href; }), 8000);
                const w = parseFloat(im.getAttribute('width')) || g.naturalWidth, h = parseFloat(im.getAttribute('height')) || g.naturalHeight, x = parseFloat(im.getAttribute('x')) || 0, y = parseFloat(im.getAttribute('y')) || 0;
                const su = g.naturalWidth / Math.max(1e-6, w), pp = Math.ceil(E.r * su) + 1, W = g.naturalWidth + pp * 2, H = g.naturalHeight + pp * 2, cv = mkCv(W, H); cv.getContext('2d').drawImage(g, pp, pp);
                const pu = pp / su; im.setAttribute('href', await cvBest(edgeOf(cv, 0, 0, W, H, E.r, col, false, su))); im.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
                im.setAttribute('x', ppN1(x - pu)); im.setAttribute('y', ppN1(y - pu)); im.setAttribute('width', ppN1(w + pu * 2)); im.setAttribute('height', ppN1(h + pu * 2));
            } catch (e) { im.remove(); }
        }
        const xs = new XMLSerializer(); return [...root.childNodes].map(n => xs.serializeToString(n)).join('').replace(/ xmlns(:xlink)?="[^"]*"/g, '');
    }
    async function edgeArt(parts, MOV, LIVE, D, K, vb, E) {                     // → 그림 svg 글 전체 (테두리 포함 · 필터 없음) · 못 하면 null (그대로 필터)
        const [vx, vy, vw, vh] = vb, mv = new Map(MOV.map(m => [m.i, m])), lv = new Set(LIVE);
        const liveB = (await Promise.all(LIVE.map(i => D.moE && D.moE[i] != null ? D.moE[i] : borderCopy(parts[i], E).catch(() => '')))).join('');   // ✏️ 움직이는 CSS · SVG 층 테두리 = 그 층의 일부로 (같이 움직여요 · 맨 아래에 모아서)
        if (!MOV.length) {                                                      // 🌀 CSS · SVG 움직임만 = 안 움직이는 층 테두리 한 장 + 움직이는 층 테두리 (같이 움직여요) → 그 위에 그림 그대로
            const still = parts.filter((p, i) => !lv.has(i)); let base = '';
            if (still.length) { const sc = Math.min(2, 2048 / Math.max(vw, vh, 1)), W = Math.max(1, Math.round(vw * sc)), H = Math.max(1, Math.round(vh * sc)), c = await svgCv(still.join(''), D, K, vb, W, H); base = `<image x="${ppN1(vx)}" y="${ppN1(vy)}" width="${ppN1(vw)}" height="${ppN1(vh)}" href="${await cvBest(edgeOf(c, 0, 0, W, H, E.r, E.c, E.sh, sc))}"/>`; }
            return base + liveB + parts.join('');
        }
        /* 🎬 모션이 있으면 = 스티커 전체를 장면마다 한 장으로 (안 움직이는 층 · 모션 층을 층 순서대로 + 테두리 아래) → 그림 띠 하나만 넘겨요 (도련 12-19 'A 처럼' · 두 장이 따로 넘어가면 사파리에서 잘리고 끊겨 보였어요)
             장면 = 초당 15장 (ANIM_FPS) · 가장 긴 모션 길이 (짧은 모션은 그 안에서 되풀이) · 한 칸 긴 쪽 270px 까지 (MO_EDGE) · 한 줄 16000px 까지 (넘으면 여러 줄 · 전체 STRIP_PX 까지) · CSS · SVG 로 움직이는 층은 그대로 위에 (테두리 = 그 층의 일부로 맨 아래 · borderCopy) */
        const N = Math.max(...MOV.map(m => m.B.n)), dur = Math.max(...MOV.map(m => m.B.dur));   // 모션 장 수 = 길이 × 15 라서 가장 긴 것 기준
        const s0 = Math.min(MO_EDGE / Math.max(vw, vh, 1), Math.sqrt(STRIP_PX / (N * Math.max(vw, 1) * Math.max(vh, 1))), 4), s1 = 16000 / (N * Math.max(vw, 1)), s = s1 >= s0 * .75 ? Math.min(s0, s1) : s0, W = Math.max(8, Math.floor(vw * s + 1e-6)), H = Math.max(8, Math.round(vh * s)), G = stripGrid(N, W, H);
        const order = []; let seg = [];                                         // 층 순서 : 안 움직이는 층 묶음 · 모션 · (CSS · SVG 움직임 = 그림에선 빼요)
        parts.forEach((p, i) => { if (mv.has(i)) { if (seg.length) order.push({ c: seg }); seg = []; order.push({ m: mv.get(i) }); } else if (!lv.has(i)) seg.push(p); }); if (seg.length) order.push({ c: seg });
        for (const o of order) if (o.c) o.cv = await svgCv(o.c.join(''), D, K, vb, W, H);
        for (const o of order) if (o.m) o.im = o.m.B.cv;
        const strip = mkCv(W * G.cols, H * G.rows), sg = strip.getContext('2d'), fr = mkCv(W, H), fg = fr.getContext('2d');
        for (let f = 0; f < N; f++) {
            fg.clearRect(0, 0, W, H);
            for (const o of order) {
                if (o.cv) { fg.drawImage(o.cv, 0, 0); continue; }
                const B = o.m.B, [x, y, s2] = B.rect, k = Math.floor(f * B.n / N * (dur / B.dur)) % B.n; fg.globalAlpha = o.m.op; const cl = B.cols || B.n; fg.drawImage(o.im, (k % cl) * B.fs, Math.floor(k / cl) * B.fs, B.fs, B.fs, (x - vx) * s, (y - vy) * s, s2 * s, s2 * s); fg.globalAlpha = 1;
            }
            const gx = (f % G.cols) * W, gy = Math.floor(f / G.cols) * H; sg.drawImage(edgeOf(fr, 0, 0, W, H, E.r, E.c, E.sh, s), gx, gy); sg.drawImage(fr, gx, gy);
        }
        const id = 'edg' + Math.random().toString(36).slice(2, 7);
        return liveB + `<svg x="${ppN1(vx)}" y="${ppN1(vy)}" width="${ppN1(vw)}" height="${ppN1(vh)}" viewBox="0 0 ${W} ${H}" overflow="hidden"><image x="0" y="0" width="${G.cols * W}" height="${G.rows * H}" href="${await cvMo(strip)}" style="${stripAnim(K, id, N, G.cols, W, H, dur)}"/></svg>` + LIVE.map(i => parts[i]).join('');
    }
    async function artSvg(o) {                                                 // o = { paper, vb: [x, y, w, h], out: [w, h], seal } → { svg, anim, heavy, part } · 못 하면 null
        const D = { defs: [], anim: false, heavy: false, part: false, moT: [] }, K = [], parts = [], MOV = [], LIVE = []; let paper = '';
        let bare = false; for (const l of ppP.layers) if (l.vis && envOn(l)) { const q = await moRect(l), v = o.vb; if (q && q[0] < v[0] + v[2] && q[1] < v[1] + v[3] && q[2] > v[0] && q[3] > v[1]) bare = true; } if (bare) o = Object.assign({}, o, { seal: false });   // 🪞 필터를 입힌 스티커 = 하얀 테두리 없이 (도련 12-22)
        const ENVP = new Set(), EDGE = bare ? null : o.seal ? { r: SEAL_R, c: '#fff', sh: false } : ppP.cut && ppP.cut.on ? { r: +ppP.cut.w || 0, c: ppP.cut.c || '#ffffff', sh: !!ppP.cut.sh } : null;
        for (const L of ppP.layers) {
            if (!L.vis) continue;
            if (L.type === 'paper') { if (o.paper) { let im = layerImg(L); if (L.op < 1) { const t = mkCv(ppP.W, ppP.H), tx = t.getContext('2d'); tx.globalAlpha = L.op; tx.drawImage(im, 0, 0); im = t; } paper += await cvImg(im); } continue; }   // 🧵 종이 투명도 그대로 (도련 11-20)
            if (L.clip) return null;                                            // 📎 클리핑 = 그림으로
            if (envOn(L)) { const q = await moRect(L), v = o.vb; if (!q || q[0] >= v[0] + v[2] || q[1] >= v[1] + v[3] || q[2] <= v[0] || q[3] <= v[1]) continue; ENVP.add(parts.length); }
            const an0 = D.anim; D.anim = false; const s = await layerSvg(L, D, K); const anL = D.anim; D.anim = an0 || anL; if (!s) continue;
            const op = L.op < 1 ? ` opacity="${ppN1(L.op * 100) / 100}"` : '', bl = L.blend && L.blend !== 'source-over' ? ` style="mix-blend-mode:${L.blend}"` : '';
            parts.push(op || bl ? `<g${op}${bl}>${s}</g>` : s);
            if (envOn(L) && L._bk && L._bk.n > 1) MOV.push({ i: parts.length - 1, B: L._bk, id: 'mo' + L.id, op: L.op < 1 ? L.op : 1 });   // 🎬 움직이는 모션 (테두리와 같이 한 장으로 구워요)
            else if (anL) LIVE.push(parts.length - 1);                              // 🌀 CSS · SVG 로 움직이는 층 (그대로 위에 · 테두리는 첫 장면 모양)
        }
        const [vx, vy, vw, vh] = o.vb.map(ppN1), reg = `filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}"`;
        let art = bare && ppP.cut && ppP.cut.on ? parts.map((p, i) => ENVP.has(i) ? p : `<g filter="url(#mcut)">${p}</g>`).join('') : parts.join('');
        if (EDGE && EDGE.r > 0 && D.anim) {                                     // 🏷️ 움직이는 스티커 = 테두리 필터 대신 그림에 구워요 (도련 12-19 · 아이패드 사파리 = 필터가 있으면 장면마다 다시 계산 → 3개 = 1초에 10번 · 구우면 60)
            const e = await edgeArt(parts, MOV, LIVE, D, K, o.vb, EDGE).catch(er => { console.warn('🏷️ 테두리 굽기', er); return null; });
            if (e != null) { art = e; o = Object.assign({}, o, { seal: false, edgeBaked: true }); }   // 아래 필터는 안 붙어요
        }
        for (let i = 0; i < D.moT.length; i++) if (art.includes(`mo-strip:${i}:`)) art = art.split(`mo-strip:${i}:`).join(await moUrl(D.moT[i]));   // 🗜 정말 쓰인 장면 띠만 구워요
        if (ppP.cut && ppP.cut.on && !o.edgeBaked) { D.defs.push(`<filter id="mcut" ${reg}><feMorphology in="SourceAlpha" operator="dilate" radius="${ppP.cut.w}"/><feFlood flood-color="${ppP.cut.c || '#ffffff'}"/><feComposite in2="${'r0'}" operator="in" result="o"/>${ppP.cut.sh ? '<feDropShadow in="o" dx="0" dy="5" stdDeviation="5" flood-color="#3d3552" flood-opacity=".35" result="o"/>' : ''}<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`.replace('radius="' + ppP.cut.w + '"/>', 'radius="' + ppP.cut.w + '" result="r0"/>')); if (!bare) art = `<g filter="url(#mcut)">${art}</g>`; }
        if (o.seal) { D.defs.push(`<filter id="mseal" ${reg}><feMorphology in="SourceAlpha" operator="dilate" radius="${SEAL_R}" result="r0"/><feFlood flood-color="#fff"/><feComposite in2="r0" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`); art = `<g filter="url(#mseal)">${art}</g>`; }
        const css = K.join('');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(o.out[0])}" height="${Math.round(o.out[1])}" viewBox="${vx} ${vy} ${vw} ${vh}">${css ? `<style>${css}</style>` : ''}${D.defs.length ? `<defs>${D.defs.join('')}</defs>` : ''}${o.paper ? `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff"/>${paper}` : ''}${art}</svg>`;
        return { svg: D.anim ? animFps(svg) : svg, anim: D.anim, heavy: D.heavy, part: D.part };
    }
    const tmoP = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('time')), ms))]);
    async function pickBest(img, built, fx, gs) {                                  // ⚡ 모양 레시피 (gs) 후보까지 → 가장 가볍게
        const r = await pickBest0(img, built, fx), rec = ppP.lastPick[ppP.lastPick.length - 1];
        if (!gs || gs.length >= r.length) return r; rec.fmt = 'gs'; rec.gs = gs.length; return gs; }
    async function pickBest0(img, built, fx) {                                      // 그림 url · svg 후보 → 저장할 url (가장 가볍게)
        const rec = { fmt: 'img', img: img.length, svg: 0, anim: false, heavy: false };
        ppP.lastPick = ppP.lastPick || []; ppP.lastPick.push(rec);
        if (!built) { rec.why = 'clip'; return img; }
        const url = svgData(built.svg); Object.assign(rec, { svg: url.length, anim: built.anim, heavy: built.heavy, part: built.part });
        try { await tmoP(new Promise((ok, no) => { const im = new Image(); im.onload = () => im.naturalWidth ? ok() : no(new Error('svg')); im.onerror = () => no(new Error('svg')); im.src = url; }), 6000); } catch (e) { rec.why = 'load'; console.warn('✨ svg 저장 확인', e); return img; }
        const useSvg = built.anim || (!built.heavy && url.length < img.length * (/<image /.test(built.svg) ? .9 : 1));   // 그림이 든 svg 는 10% 넘게 작을 때만 (다듬기 · 사진틀은 그림만 돼요)
        if (useSvg) { rec.fmt = 'svg'; if (built.anim) ppP.savedAnim = true; if (built.anim && fx && fx.length < url.length) { rec.fmt = 'fx'; rec.fx = fx.length; return fx; } return url; }   // 🪞 장면 띠 ↔ 그림 1장 + 속성 중 작은 쪽 (도련 12-22)
        return img;
    }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['ppbake'] = true;
