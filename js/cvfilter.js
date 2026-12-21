/* 말랑달콤 다이어리 - js/cvfilter.js
   🌫 캔버스 효과 하나로 (도련 12-21 · 아이패드 · 아이폰 사파리는 캔버스 ctx.filter 가 없어서 모션의 흐림 · 밝기 · 채도 · 색 돌리기가 안 먹고 그림자 · 빛이 안 번졌어요)
   - cvFx(ctx, 그림, { bl 흐림 px · br 밝기 % · sa 채도 % · hu 색 돌리기 ° }, x, y) = ctx.filter 를 켜고 drawImage(그림, x, y) 한 것과 같아요 (ctx 의 진하기 · 섞는 법 그대로)
   - 길 셋 (같은 모습) : ① 브라우저 ctx.filter (크롬) ② WebGL 하나 (사파리 · 빨라요) ③ 셈으로 (WebGL 도 없을 때)
   - 새로 캔버스에 흐림 · 색 효과를 쓸 땐 ctx.filter 를 바로 쓰지 말고 이것으로 */
(function () {
    'use strict';
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const NATIVE = 'filter' in CanvasRenderingContext2D.prototype;
    /* 색 셈 (CSS filter 규칙과 같은 표) : 밝기 → 채도 → 색 돌리기 */
    const satM = s => [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s];
    const hueM = d => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]; };
    const colOf = f => ({ br: f.br == null ? 1 : f.br / 100, sa: f.sa == null || f.sa === 100 ? null : satM(f.sa / 100), hu: f.hu ? hueM(f.hu) : null });
    const some = f => f.bl > 0 || (f.br != null && f.br !== 100) || (f.sa != null && f.sa !== 100) || !!f.hu;

    /* ② WebGL */
    let G = null, bad = false, pad = null;
    const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
    const HD = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 m;vec4 S(vec2 p){vec2 q=step(vec2(0.),p)*step(p,vec2(1.));return texture2D(t,p*m)*q.x*q.y;}\n';   // m = 그림이 든 만큼 (칸이 더 커도) · 밖 = 투명
    const FS = {
        half: HD + 'uniform vec2 d;void main(){gl_FragColor=(S(v+d*vec2(-.5,-.5))+S(v+d*vec2(.5,-.5))+S(v+d*vec2(-.5,.5))+S(v+d*vec2(.5,.5)))*.25;}',
        blur: HD + 'uniform vec2 d;uniform float s;void main(){vec4 c=S(v);float w=1.;for(int i=1;i<=16;i++){float x=float(i);if(x>s*3.2)break;float g=exp(-x*x/(2.*s*s));c+=(S(v+d*x)+S(v-d*x))*g;w+=2.*g;}gl_FragColor=c/w;}',
        out: HD + 'uniform float b;uniform mat3 M;uniform mat3 H;void main(){vec4 c=S(v);if(c.a>0.){vec3 r=clamp(c.rgb/c.a,0.,1.);r=clamp(r*b,0.,1.);r=clamp(M*r,0.,1.);r=clamp(H*r,0.,1.);c.rgb=r*c.a;}gl_FragColor=c;}'
    };
    const ID3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], col3 = m => m ? [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]] : ID3;   // GLSL = 세로 차례
    function glMake() {
        const cv = mk(16, 16), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false }); if (!gl) return null;
        const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, P = {};
        for (const k in FS) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS[k])); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link ' + k); P[k] = { p, u: Object.fromEntries(['m', 'd', 's', 'b', 'M', 'H'].map(n => [n, gl.getUniformLocation(p, n)])) }; }
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND);
        const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1])); return t; };
        const O = { cv, gl, P, src: tex(), pool: [0, 1].map(() => ({ t: tex(), f: gl.createFramebuffer(), w: 0, h: 0 })), max: gl.getParameter(gl.MAX_TEXTURE_SIZE), lost: false };
        cv.addEventListener('webglcontextlost', e => { e.preventDefault(); O.lost = true; if (G === O) G = null; });
        return O;
    }
    function glRun(src, f) {                                                    // → 캔버스 (왼쪽 위 src 크기만큼이 결과)
        if (bad) return null; if (!G) { try { G = glMake(); } catch (e) { console.warn('🌫 cvFx webgl', e); } if (!G) { bad = true; return null; } }
        const { gl, P, pool } = G, w = src.width, h = src.height; if (Math.max(w, h) > G.max) return null;
        gl.bindTexture(gl.TEXTURE_2D, G.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        let cur = { t: G.src, w, h, m: [1, 1] }, pi = 0;
        const pass = (k, W, H, set) => { const o = pool[pi]; pi ^= 1; if (o.w < W || o.h < H) { o.w = Math.max(o.w, W); o.h = Math.max(o.h, H); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); }
            const u = P[k].u; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.viewport(0, 0, o.w, o.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport(0, 0, W, H); gl.useProgram(P[k].p); gl.bindTexture(gl.TEXTURE_2D, cur.t); gl.uniform2f(u.m, cur.m[0], cur.m[1]); set(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cur = { t: o.t, w: W, h: H, m: [W / o.w, H / o.h] }; };
        if (f.bl > 0) {
            let s = f.bl; while (s > 5 && Math.min(cur.w, cur.h) > 16) { const W = Math.ceil(cur.w / 2), H = Math.ceil(cur.h / 2), a = cur; pass('half', W, H, u => gl.uniform2f(u.d, 1 / a.w, 1 / a.h)); s = Math.sqrt(Math.max(.25, (s * s) / 4 - .19)); }   // 많이 흐리면 = 반씩 줄여서 (줄이며 저절로 흐려진 만큼 빼요)
            pass('blur', cur.w, cur.h, u => { gl.uniform2f(u.d, 1 / cur.w, 0); gl.uniform1f(u.s, s); }); pass('blur', cur.w, cur.h, u => { gl.uniform2f(u.d, 0, 1 / cur.h); gl.uniform1f(u.s, s); });
        }
        if (G.cv.width < w || G.cv.height < h) { G.cv.width = Math.max(G.cv.width, w); G.cv.height = Math.max(G.cv.height, h); }
        const c = colOf(f), u = P.out.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, G.cv.width, G.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport(0, G.cv.height - h, w, h);
        gl.useProgram(P.out.p); gl.bindTexture(gl.TEXTURE_2D, cur.t); gl.uniform2f(u.m, cur.m[0], cur.m[1]); gl.uniform1f(u.b, c.br); gl.uniformMatrix3fv(u.M, false, col3(c.sa)); gl.uniformMatrix3fv(u.H, false, col3(c.hu)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return G.lost || gl.isContextLost() ? null : G.cv;
    }

    /* ③ 셈으로 (WebGL 이 없을 때) : 상자 흐림 세 번 = 가우스와 거의 같아요 */
    function jsRun(src, f) {
        const z = Math.max(1, Math.min(8, Math.floor(f.bl / 3) || 1)), w = Math.max(1, Math.ceil(src.width / z)), h = Math.max(1, Math.ceil(src.height / z)), c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, src.width / z, src.height / z);
        const im = x.getImageData(0, 0, w, h), d = im.data, n = w * h; let A = new Float32Array(n * 4), B = new Float32Array(n * 4);
        for (let i = 0; i < n * 4; i += 4) { const a = d[i + 3]; A[i] = d[i] * a / 255; A[i + 1] = d[i + 1] * a / 255; A[i + 2] = d[i + 2] * a / 255; A[i + 3] = a; }
        if (f.bl > 0) { const s = f.bl / z, r0 = Math.max(0, (Math.sqrt(4 * s * s + 1) - 1) / 2);   // 폭이 정수가 아니어도 = 끝 칸은 모자란 만큼만
            const line = (S, D, o, st, L) => { const r = Math.floor(r0), e = r0 - r, k = 1 / (2 * r0 + 1); for (let q = 0; q < 4; q++) { let sum = 0; for (let i = 0; i <= r && i < L; i++) sum += S[o + i * st + q]; for (let i = 0; i < L; i++) { const l = i - r - 1, R = i + r + 1; D[o + i * st + q] = (sum + e * ((l >= 0 ? S[o + l * st + q] : 0) + (R < L ? S[o + R * st + q] : 0))) * k; if (R < L) sum += S[o + R * st + q]; if (i - r >= 0) sum -= S[o + (i - r) * st + q]; } } };
            for (let t = 0; t < 3; t++) { for (let y = 0; y < h; y++) line(A, B, y * w * 4, 4, w); for (let X = 0; X < w; X++) line(B, A, X * 4, w * 4, h); } }
        const C = colOf(f), cl = v => v < 0 ? 0 : v > 255 ? 255 : v, mul = (M, p) => M ? [cl(M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), cl(M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), cl(M[6] * p[0] + M[7] * p[1] + M[8] * p[2])] : p, plain = C.br === 1 && !C.sa && !C.hu;
        for (let i = 0; i < n * 4; i += 4) { const a = A[i + 3]; if (a <= 0) { d[i + 3] = 0; continue; } let p = [A[i] * 255 / a, A[i + 1] * 255 / a, A[i + 2] * 255 / a]; if (!plain) p = mul(C.hu, mul(C.sa, [cl(p[0] * C.br), cl(p[1] * C.br), cl(p[2] * C.br)])); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = a; }
        x.putImageData(im, 0, 0); if (z === 1) return c;
        const o = mk(src.width, src.height), y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, w * z, h * z); return o;
    }

    window.cvFx = (ctx, src, f, x = 0, y = 0) => {
        if (!some(f)) { ctx.drawImage(src, x, y); return 'none'; }
        const way = window.cvFx.way || (NATIVE ? 'native' : 'gl');              // way = 🧪 시험용 ('gl' · 'js')
        if (way === 'native') { const L = []; if (f.bl > 0) L.push(`blur(${f.bl}px)`); if (f.br != null && f.br !== 100) L.push(`brightness(${f.br}%)`); if (f.sa != null && f.sa !== 100) L.push(`saturate(${f.sa}%)`); if (f.hu) L.push(`hue-rotate(${f.hu}deg)`); const o = ctx.filter; ctx.filter = L.join(' '); ctx.drawImage(src, x, y); ctx.filter = o; return way; }
        if (x || y) {                                                          // 밀어서 그릴 때 (그림자) = 밀린 만큼 넓혀서 흐려요 (끝에 닿은 그림도 똑같이)
            const l = Math.ceil(Math.max(0, x)), t = Math.ceil(Math.max(0, y)), W = src.width + l + Math.ceil(Math.max(0, -x)), H = src.height + t + Math.ceil(Math.max(0, -y)); pad = pad || mk(1, 1); if (pad.width !== W || pad.height !== H) { pad.width = W; pad.height = H; } else pad.getContext('2d').clearRect(0, 0, W, H);
            pad.getContext('2d').drawImage(src, l, t); src = pad; x -= l; y -= t;
        }
        const w = src.width, h = src.height, g = way === 'js' ? null : glRun(src, f);
        if (g) ctx.drawImage(g, 0, 0, w, h, x, y, w, h); else ctx.drawImage(jsRun(src, f), x, y);
        return g ? 'gl' : 'js';
    };
})();
