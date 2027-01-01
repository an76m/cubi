/* 말랑달콤 다이어리 - js/char-parts.js
   🧩 조각 캐릭터 : 부위마다 나눈 그림을 움직이기
   쓰는 부품 : char-move · doll-body · glrun */

        /* =====================================================================
           🧩 조각으로 입체 움직이기 (Live2D 처럼)
           - 얼굴 · 눈 · 눈동자 · 입 · 앞머리 · 뒷머리 · 몸… 을 따로 그린 투명 PNG 여러 장(같은 크기 · 같은 위치)을 불러와요
           - 조각마다 그물(메시)을 깔고, '파라미터'(고개 좌우 · 위아래 · 기울기 · 눈 뜨기 · 입 벌리기 · 눈동자)에 맞춰 그물 점을 옮겨요
             · 고개를 돌리면 앞쪽 조각(앞머리 · 눈)은 더 많이, 뒤쪽 조각(뒷머리 · 귀)은 반대로 움직이고 얼굴 가운데가 볼록하게 따라가요 → 입체 느낌
             · 머리카락은 고개를 따라 늦게 따라오며 출렁여요 (용수철)
           - 조각마다 '역할'과 '깊이(앞 + / 뒤 −)'만 정하면 돼요 · 파일 이름으로 역할을 먼저 짐작해요
           - 일기에 붙이면 평범한 그림 요소(지금 모습 PNG) + cm { k:'p', W, H, P 조각들, f 자동 움직임, v 속도, a 세기 } 로 저장돼요
           ===================================================================== */
        const CP_VS = 'attribute vec2 p;attribute vec2 q;uniform vec2 res;varying vec2 uv;void main(){uv=q;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}';
        const CP_FS = 'precision mediump float;varying vec2 uv;uniform sampler2D img;uniform float al;void main(){gl_FragColor=texture2D(img,uv)*al;}';
        const CP_GX = 12, CP_GY = 12;        // 조각 하나의 그물 칸 수
        const CP_MAX = 20;                   // 조각 최대 장수
        const CP_SIZE = 600;                 // 그림 긴 변 (여백 빼고)
        /* 역할 : [이름, 기본 깊이, 무리(head 머리 · body 몸 · none 고정)] — 줄 순서가 기본 그리는 순서(뒤 → 앞) */
        const CP_ROLES = [
            ['still', '🖼 가만히(배경)', 0, 'none'], ['hairB', '💇 뒷머리', -0.55, 'head'], ['sway', '🎐 흔들리는 것(꼬리 · 리본끈)', 0, 'body'], ['body', '👕 몸 · 옷', 0, 'body'],
            ['ear', '👂 귀', -0.3, 'head'], ['face', '😊 얼굴(피부)', 0, 'head'], ['front', '🌸 볼 · 코', 0.35, 'head'], ['mouth', '👄 입', 0.35, 'head'],
            ['eye', '👀 눈(흰자 · 속눈썹)', 0.4, 'head'], ['pupil', '⚫ 눈동자', 0.45, 'head'], ['brow', '〰 눈썹', 0.45, 'head'], ['hairF', '💇 앞머리 · 옆머리', 0.6, 'head'], ['acc', '🎀 머리 장식', 0.7, 'head']
        ];
        const CP_ROLE = Object.fromEntries(CP_ROLES.map((r, i) => [r[0], { name: r[1], d: r[2], g: r[3], z: i }]));
        const CP_GUESS = [
            ['still', /background|^bg|배경/i], ['pupil', /pupil|iris|눈동자|홍채|동공/i], ['brow', /brow|눈썹/i], ['eye', /eye|눈/i], ['mouth', /mouth|lip|입/i],
            ['hairB', /back.?hair|hair.?back|hair_?b\b|뒷머리|뒤머리|뒷 머리/i], ['hairF', /front.?hair|hair.?front|bang|side.?hair|hair|앞머리|옆머리|머리카락|머리/i],
            ['ear', /(^|[^a-z])ears?([^a-z]|$)|귀/i], ['front', /blush|cheek|nose|볼|코/i], ['face', /face|head|skin|얼굴|피부/i],
            ['acc', /ribbon|bow|acc|hat|crown|리본|모자|장식|핀|왕관/i], ['sway', /tail|wing|꼬리|날개/i], ['body', /body|cloth|torso|arm|몸|옷|상체|팔/i]
        ];
        const cpGuess = name => { const n = String(name || '').replace(/\.[a-z0-9]+$/i, ''); const g = CP_GUESS.find(([, re]) => re.test(n)); return g ? g[0] : 'body'; };
        const CP_FLAGS = [['look', 1, '👀 두리번'], ['blink', 2, '😉 깜빡'], ['breath', 4, '🌬 숨쉬기'], ['talk', 8, '💬 말하기']];
        const CP_PARAMS = [['ax', '↔ 고개 좌우', -1, 1, 0], ['ay', '↕ 고개 위아래', -1, 1, 0], ['az', '↻ 고개 기울기', -1, 1, 0], ['eo', '👀 눈 뜨기', 0, 1, 1], ['mo', '👄 입 벌리기', 0, 1, 0], ['ex', '⚫ 눈동자 좌우', -1, 1, 0]];
        const cpClamp = clampN;   // 🧰 js/util.js
        function cpNew(W, H, o) {
            return { pp: true, w: W, h: H, parts: [], geo: null, f: o && o.f != null ? o.f : 7, sp: (o && o.v) || 1, am: (o && o.a) || 1,
                man: null, look: null, hi: null, pokeAt: 0, spr: { x: 0, v: 0, y: 0, w: 0 }, lt: null, gen: 0, ctx: null, t0: performance.now(), born: performance.now(), seen: false, pos: new Float32Array((CP_GX + 1) * (CP_GY + 1) * 2) };
        }
        /* 얼굴 둘레 · 목 · 발 위치 다시 재기 */
        function cpGeo(pl) {
            const box = list => { if (!list.length) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; list.forEach(P => { x0 = Math.min(x0, P.x); y0 = Math.min(y0, P.y); x1 = Math.max(x1, P.x + P.w); y1 = Math.max(y1, P.y + P.h); }); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
            const live = pl.parts.filter(P => P.role !== 'still');
            const all = box(live.length ? live : pl.parts) || { x: 0, y: 0, w: pl.w, h: pl.h };
            let f = box(pl.parts.filter(P => P.role === 'face'));
            if (!f) f = box(pl.parts.filter(P => CP_ROLE[P.role].g === 'head' && P.role !== 'hairB'));
            if (!f) f = { x: all.x + all.w * .2, y: all.y, w: all.w * .6, h: all.h * .45 };
            const eyes = box(pl.parts.filter(P => P.role === 'eye')) || box(pl.parts.filter(P => P.role === 'pupil'));
            pl.geo = { cx: f.x + f.w / 2, cy: f.y + f.h / 2, R: Math.max(8, f.w / 2), Ry: Math.max(8, f.h / 2), nx: f.x + f.w / 2, ny: f.y + f.h * .92,
                bx: all.x + all.w / 2, by: all.y + all.h, ey: eyes ? eyes.y + eyes.h / 2 : f.y + f.h * .55 };
        }
        /* 지금 순간의 파라미터 (자동 움직임 · 손가락 따라보기 · 직접 움직이기) */
        function cpState(pl, tSec, still) {
            const S = { ax: 0, ay: 0, az: 0, bz: 0, eo: 1, mo: 0, ex: 0, ey: 0, br: 0, hx: 0, hy: 0, jump: 0, T: 0 };
            if (still) return S;
            const A = pl.am, T = S.T = tSec * pl.sp, f = pl.f, now = performance.now();
            if (f & 1) {
                S.ax = (.55 * Math.sin(.53 * T) + .22 * Math.sin(1.31 * T + 1)) * A; S.ay = (.28 * Math.sin(.41 * T + 2) + .12 * Math.sin(1.07 * T)) * A;
                S.az = .25 * Math.sin(.37 * T + .5) * A; S.bz = .3 * Math.sin(.29 * T + 1.3) * A;
            }
            if (f & 2) { const ph = (T * .26) % 1; if (ph > .94) S.eo = Math.abs(Math.cos((ph - .94) / .06 * Math.PI)); }
            if (f & 4) S.br = (Math.sin(T * 1.9) + 1) / 2 * A;
            if (f & 8) S.mo = Math.max(0, Math.sin(T * 10.5)) * (.55 + .45 * Math.sin(T * 2.3)) * .8;
            if (pl.look && now - pl.look.at < 2600) {                          // 👆 만진 쪽을 봐요
                const k = Math.min(1, (2600 - (now - pl.look.at)) / 600);
                S.ax += (pl.look.x - S.ax) * k; S.ay += (pl.look.y - S.ay) * k;
            }
            S.ex = S.ax * .6; S.ey = S.ay * .5;
            if (pl.man) { const m = pl.man; S.ax = m.ax; S.ay = m.ay; S.az = m.az; S.eo = m.eo; S.mo = m.mo; S.ex = m.ex; S.ey = m.ay * .5; }
            S.ax = cpClamp(S.ax, -1, 1); S.ay = cpClamp(S.ay, -1, 1); S.az = cpClamp(S.az, -1, 1);
            if (pl.pokeAt) { const pk = (now - pl.pokeAt) / 1000; if (pk > 1.6) pl.pokeAt = 0; else S.jump = -Math.exp(-pk * 3.5) * Math.abs(Math.sin(pk * 9)) * pl.geo.Ry * .35; }
            /* 💇 머리카락 용수철 : 고개를 늦게 따라와요 */
            const dt = pl.lt == null ? 0 : Math.min(.1, Math.max(0, tSec - pl.lt)); pl.lt = tSec;
            const sp = pl.spr, K = 70, C = 7;
            sp.v += ((S.ax - sp.x) * K - sp.v * C) * dt; sp.x += sp.v * dt;
            sp.w += ((S.ay - sp.y) * K - sp.w * C) * dt; sp.y += sp.w * dt;
            S.hx = (sp.x - S.ax) * pl.geo.R * .45 + Math.sin(T * 1.7) * pl.geo.R * .018 * A;
            S.hy = (sp.y - S.ay) * pl.geo.Ry * .15;
            return S;
        }
        /* 조각 하나의 그물 점 옮기기 */
        function cpDeform(pl, P, S, out) {
            const g = pl.geo, R = CP_ROLE[P.role], role = P.role, d = P.d, k0 = Math.min(1, pl.am);
            const ha = S.az * .2, hc = Math.cos(ha), hs = Math.sin(ha), ba = S.bz * .06, bc = Math.cos(ba), bs = Math.sin(ba), brk = 1 + .014 * S.br;
            const hair = role === 'hairF' || role === 'hairB', mcx = P.x + P.w / 2, mcy = P.y + P.h * .35;
            let k = 0;
            for (let j = 0; j <= CP_GY; j++) for (let i = 0; i <= CP_GX; i++) {
                const x0 = P.x + P.w * i / CP_GX, y0 = P.y + P.h * j / CP_GY;
                let x = x0, y = y0;
                if (R.g !== 'none') {
                    if (R.g === 'head') {
                        const u = (x0 - g.cx) / g.R, v = (y0 - g.cy) / g.Ry;
                        const kb = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v * .7);
                        const bul = (role === 'face' || role === 'ear' || hair ? .55 : .3) * kb;
                        x += S.ax * g.R * .24 * (d + bul);
                        y += S.ay * g.Ry * .16 * (d + bul);
                        if (role === 'eye' || role === 'pupil') y = g.ey + (y - g.ey) * Math.max(.07, S.eo);
                        if (role === 'pupil') { x += S.ex * g.R * .07; y += S.ey * g.Ry * .04 * S.eo; }
                        if (role === 'brow') y += (1 - S.eo) * g.Ry * .025;
                        if (role === 'mouth') { y = mcy + (y - mcy) * (1 + S.mo * 1.8); x = mcx + (x - mcx) * (1 - S.mo * .12); }
                        if (hair || role === 'acc') {
                            const w = Math.pow(cpClamp((y0 - P.y) / Math.max(1, P.h), 0, 1), 1.6) * (role === 'hairB' ? 1.2 : role === 'acc' ? .4 : .8);
                            x += S.hx * w; y += S.hy * w;
                        }
                        const rx = x - g.nx, ry = y - g.ny; x = g.nx + rx * hc - ry * hs; y = g.ny + rx * hs + ry * hc;      // 고개 기울기 (목이 축)
                    } else if (role === 'sway') {
                        const w = Math.pow(cpClamp((y0 - P.y) / Math.max(1, P.h), 0, 1), 1.5);
                        x += Math.sin(S.T * 2.4 + y0 * .02) * w * Math.max(P.w, P.h) * .07 * k0;
                    } else if (role === 'body') x += S.ax * g.R * .04;
                    y = g.by + (y - g.by) * brk;                                 // 숨쉬기 (발이 축)
                    const rx = x - g.bx, ry = y - g.by; x = g.bx + rx * bc - ry * bs; y = g.by + rx * bs + ry * bc + S.jump;   // 몸 기울기
                }
                out[k++] = x; out[k++] = y;
            }
        }
        function cpDraw(pl, tSec, still) {
            const G = cmvGL(); if (!G || !pl.ctx || !pl.parts.length) return false;
            const gl = G.gl, M = G.m;
            if (!pl.geo) cpGeo(pl);
            gl.useProgram(M.pr);
            gl.disableVertexAttribArray(G.la);
            gl.bindBuffer(gl.ARRAY_BUFFER, M.uv); gl.enableVertexAttribArray(M.lq); gl.vertexAttribPointer(M.lq, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, M.pos); gl.enableVertexAttribArray(M.lp); gl.vertexAttribPointer(M.lp, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.idx);
            gl.uniform2f(M.res, pl.w, pl.h); gl.uniform1i(M.img, 0);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.viewport(0, 0, pl.w, pl.h);
            gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            gl.activeTexture(gl.TEXTURE0);
            if (pl.gen !== G.gen) { pl.parts.forEach(P => { P.tex = null; }); pl.gen = G.gen; }
            const S = cpState(pl, tSec, still), now = performance.now();
            const hi = !still && pl.hi && now < pl.hi.until ? pl.hi.P : null;
            pl.parts.forEach(P => {
                if (!P.tex) {
                    P.tex = glrTex(gl, 0, gl.LINEAR);
                    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
                    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, P.cv);
                } else gl.bindTexture(gl.TEXTURE_2D, P.tex);
                cpDeform(pl, P, S, pl.pos);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, pl.pos);
                gl.uniform1f(M.al, hi && hi !== P ? .25 : 1);
                gl.drawElements(gl.TRIANGLES, M.n, gl.UNSIGNED_SHORT, 0);
            });
            gl.disableVertexAttribArray(M.lp); gl.disableVertexAttribArray(M.lq);
            pl.ctx.clearRect(0, 0, pl.w, pl.h);
            pl.ctx.drawImage(G.cv, 0, CMV_GL - pl.h, pl.w, pl.h, 0, 0, pl.w, pl.h);
            return true;
        }
        /* 그림들 → 조각 : 같은 크기로 맞추고, 투명한 곳은 잘라 위치(x, y)만 기억해요 */
        function cpMake(srcs) {                                              // srcs = [{ im, name, role? }]
            const W0 = Math.max(...srcs.map(s => s.im.naturalWidth || s.im.width)), H0 = Math.max(...srcs.map(s => s.im.naturalHeight || s.im.height));
            const k = Math.min(1, CP_SIZE / Math.max(W0, H0)), cw = Math.max(1, Math.round(W0 * k)), ch = Math.max(1, Math.round(H0 * k));
            const parts = [];
            srcs.forEach((s, n) => {
                const t = document.createElement('canvas'); t.width = cw; t.height = ch;
                const tx = t.getContext('2d', { willReadFrequently: true });
                tx.drawImage(s.im, 0, 0, Math.round((s.im.naturalWidth || s.im.width) * k), Math.round((s.im.naturalHeight || s.im.height) * k));
                const dd = tx.getImageData(0, 0, cw, ch).data;
                let x0 = cw, y0 = ch, x1 = -1, y1 = -1;
                for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (dd[(y * cw + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
                if (x1 < x0) return;                                          // 다 투명한 그림은 빼요
                x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(cw - 1, x1 + 2); y1 = Math.min(ch - 1, y1 + 2);
                const w = x1 - x0 + 1, h = y1 - y0 + 1, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
                cv.getContext('2d').drawImage(t, x0, y0, w, h, 0, 0, w, h);
                const role = s.role || cpGuess(s.name);
                parts.push({ cv, x: x0, y: y0, w, h, name: dollText(String(s.name || '조각').replace(/\.[a-z0-9]+$/i, ''), 16) || '조각', role, d: CP_ROLE[role].d, n, tex: null, url: '' });
            });
            if (!parts.length) return null;
            let ux0 = 1e9, uy0 = 1e9, ux1 = -1e9, uy1 = -1e9;
            parts.forEach(P => { ux0 = Math.min(ux0, P.x); uy0 = Math.min(uy0, P.y); ux1 = Math.max(ux1, P.x + P.w); uy1 = Math.max(uy1, P.y + P.h); });
            const pad = Math.round(Math.max(ux1 - ux0, uy1 - uy0) * .14);
            parts.forEach(P => { P.x += pad - ux0; P.y += pad - uy0; });
            parts.sort((a, b) => CP_ROLE[a.role].z - CP_ROLE[b.role].z || a.n - b.n);
            return { parts, W: ux1 - ux0 + pad * 2, H: uy1 - uy0 + pad * 2 };
        }
        /* 🧸 연습용 캐릭터 (조각 그림이 없어도 해 볼 수 있게 직접 그려요) */
        function cpSampleSrcs() {
            const W = 420, H = 560, out = [];
            const layer = (name, role, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x); out.push({ im: c, name, role }); };
            const ell = (x, cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
            const HAIR = '#8a5a44', HL = '#5e3a2c', SKIN = '#ffe3d3', SL = '#d9a48f';
            layer('뒷머리', 'hairB', x => {
                x.fillStyle = HAIR; x.strokeStyle = HL; x.lineWidth = 4;
                x.beginPath(); x.moveTo(92, 190); x.bezierCurveTo(80, 60, 340, 60, 328, 190); x.bezierCurveTo(340, 280, 350, 360, 330, 420);
                x.quadraticCurveTo(300, 440, 280, 410); x.quadraticCurveTo(250, 440, 220, 415); x.lineTo(200, 415); x.quadraticCurveTo(170, 440, 140, 410); x.quadraticCurveTo(120, 440, 90, 420); x.bezierCurveTo(70, 360, 80, 280, 92, 190); x.closePath(); x.fill(); x.stroke();
            });
            layer('몸', 'body', x => {
                x.fillStyle = SKIN; x.strokeStyle = SL; x.lineWidth = 3;
                x.fillRect(196, 270, 28, 44); x.strokeRect(196, 270, 28, 44);
                [[-1], [1]].forEach(([s]) => { x.beginPath(); x.moveTo(210 + s * 55, 318); x.quadraticCurveTo(210 + s * 82, 380, 210 + s * 88, 450); x.lineTo(210 + s * 70, 452); x.quadraticCurveTo(210 + s * 62, 390, 210 + s * 42, 340); x.closePath(); x.fill(); x.stroke(); });
                x.fillStyle = '#ffb3c7'; x.strokeStyle = '#d07a92'; x.lineWidth = 4;
                x.beginPath(); x.moveTo(160, 305); x.quadraticCurveTo(210, 296, 260, 305); x.lineTo(278, 360); x.lineTo(262, 372); x.lineTo(268, 520); x.quadraticCurveTo(210, 540, 152, 520); x.lineTo(158, 372); x.lineTo(142, 360); x.closePath(); x.fill(); x.stroke();
                x.fillStyle = '#fff'; x.beginPath(); x.moveTo(186, 302); x.lineTo(210, 330); x.lineTo(234, 302); x.closePath(); x.fill(); x.stroke();
            });
            layer('귀', 'ear', x => { x.fillStyle = SKIN; x.strokeStyle = SL; x.lineWidth = 3; [108, 312].forEach(cx => { ell(x, cx, 205, 16, 24); x.fill(); x.stroke(); }); });
            layer('얼굴', 'face', x => {
                x.fillStyle = SKIN; x.strokeStyle = SL; x.lineWidth = 3;
                x.beginPath(); x.moveTo(112, 170); x.bezierCurveTo(112, 70, 308, 70, 308, 170); x.bezierCurveTo(310, 240, 270, 290, 210, 292); x.bezierCurveTo(150, 290, 110, 240, 112, 170); x.closePath(); x.fill(); x.stroke();
            });
            layer('볼', 'front', x => { x.fillStyle = 'rgba(255,140,170,.45)'; [[155, 240], [265, 240]].forEach(([cx, cy]) => { ell(x, cx, cy, 20, 11); x.fill(); }); });
            layer('입', 'mouth', x => { x.fillStyle = '#c9566a'; x.strokeStyle = '#8f3346'; x.lineWidth = 2; ell(x, 210, 258, 10, 3.5); x.fill(); x.stroke(); });
            layer('눈', 'eye', x => {
                [168, 252].forEach(cx => {
                    x.fillStyle = '#fff'; x.strokeStyle = '#5a3a32'; x.lineWidth = 3; ell(x, cx, 210, 22, 27); x.fill(); x.stroke();
                    x.lineWidth = 6; x.beginPath(); x.ellipse(cx, 210, 24, 29, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
                });
            });
            layer('눈동자', 'pupil', x => {
                [168, 252].forEach(cx => {
                    x.fillStyle = '#7a4630'; ell(x, cx, 214, 14, 19); x.fill();
                    x.fillStyle = '#3d1f14'; ell(x, cx, 216, 7, 10); x.fill();
                    x.fillStyle = '#fff'; ell(x, cx - 5, 205, 5, 6); x.fill(); ell(x, cx + 5, 224, 2.5, 2.5); x.fill();
                });
            });
            layer('눈썹', 'brow', x => { x.strokeStyle = HL; x.lineWidth = 5; [[150, 186], [234, 270]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, 168); x.quadraticCurveTo((a + b) / 2, 160, b, 168); x.stroke(); }); });
            layer('앞머리', 'hairF', x => {
                x.fillStyle = HAIR; x.strokeStyle = HL; x.lineWidth = 4;
                x.beginPath(); x.moveTo(100, 200); x.bezierCurveTo(88, 70, 332, 70, 320, 200);
                x.lineTo(306, 230); x.lineTo(296, 160); x.lineTo(272, 178); x.lineTo(258, 140); x.lineTo(232, 172); x.lineTo(214, 132); x.lineTo(192, 172); x.lineTo(166, 140); x.lineTo(150, 178); x.lineTo(124, 160); x.lineTo(114, 232); x.closePath(); x.fill(); x.stroke();
                x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; x.beginPath(); x.arc(210, 170, 80, Math.PI * 1.15, Math.PI * 1.45); x.stroke();
            });
            layer('리본', 'acc', x => {
                x.fillStyle = '#ff6b8f'; x.strokeStyle = '#c94467'; x.lineWidth = 3;
                x.beginPath(); x.moveTo(290, 100); x.lineTo(256, 78); x.lineTo(262, 120); x.closePath(); x.moveTo(290, 100); x.lineTo(326, 80); x.lineTo(320, 124); x.closePath(); x.fill(); x.stroke();
                ell(x, 290, 100, 9, 8); x.fill(); x.stroke();
            });
            return out;
        }
        /* 지금 모습(가만히 있는 모습) PNG */
        function cpSnapshot(pl) {
            const c = document.createElement('canvas'); c.width = pl.w; c.height = pl.h;
            const keep = pl.ctx; pl.ctx = c.getContext('2d');
            cpDraw(pl, 0, true); pl.ctx = keep;
            return c;
        }
        function cpParams(pl) {
            return { k: 'p', W: pl.w, H: pl.h, f: pl.f, v: Math.round(pl.sp * 10) / 10, a: Math.round(pl.am * 10) / 10,
                P: pl.parts.map(P => ({ s: P.url || (P.url = P.cv.toDataURL('image/png')), x: Math.round(P.x), y: Math.round(P.y), r: P.role, d: Math.round(P.d * 20) / 20 })) };
        }
        function cpCleanP(cm, n) {
            const W = Math.round(n(cm.W, 16, CMV_GL, 0)), H = Math.round(n(cm.H, 16, CMV_GL, 0));
            if (!W || !H) return null;
            const P = (Array.isArray(cm.P) ? cm.P : []).slice(0, CP_MAX)
                .filter(q => q && typeof q.s === 'string' && q.s.length < 4e6 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(q.s))
                .map(q => ({ s: q.s, x: Math.round(n(q.x, -W, W, 0)), y: Math.round(n(q.y, -H, H, 0)), r: CP_ROLE[q.r] ? q.r : 'still', d: Math.round(cpClamp(parseFloat(q.d) || 0, -1, 1) * 20) / 20 }));
            if (!P.length) return null;
            return { k: 'p', W, H, P, f: Math.round(n(cm.f, 0, 15, 7)), v: n(cm.v, .5, 2, 1), a: n(cm.a, .4, 1.8, 1) };
        }
        /* 📔 일기 안의 조각 캐릭터 */
        async function cpDress(el, img, cm) {
            let ims;
            try { ims = await Promise.all(cm.P.map(q => loadImgP(q.s))); } catch (e) { return; }
            const go = () => {
                if (!img.naturalWidth || el.querySelector('canvas.gl-live')) return;
                const pl = cpNew(cm.W, cm.H, cm);
                pl.parts = cm.P.map((q, i) => {
                    const cv = document.createElement('canvas'); cv.width = ims[i].naturalWidth; cv.height = ims[i].naturalHeight;
                    cv.getContext('2d').drawImage(ims[i], 0, 0);
                    return { cv, x: q.x, y: q.y, w: cv.width, h: cv.height, role: q.r, d: q.d, tex: null, url: q.s };
                });
                cpGeo(pl);
                const cv = document.createElement('canvas'); cv.className = 'gl-live'; cv.width = pl.w; cv.height = pl.h;
                pl.ctx = cv.getContext('2d');
                el.appendChild(cv); img.style.opacity = 0;
                el.addEventListener('pointerdown', e => {                     // 👆 일기에서 만지면 그쪽을 보고 콩!
                    const r = cv.getBoundingClientRect(); if (!r.width) return;
                    cpLookAt(pl, (e.clientX - r.left) / r.width * pl.w, (e.clientY - r.top) / r.height * pl.h);
                });
                cmvRun(pl);
            };
            if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
        }
        function cpLookAt(pl, x, y) {
            if (!pl.geo) cpGeo(pl);
            const g = pl.geo;
            pl.look = { x: cpClamp((x - g.cx) / (g.R * 2.2), -1, 1), y: cpClamp((y - g.cy) / (g.Ry * 2.6), -1, 1), at: performance.now() };
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['char-parts'] = true;
