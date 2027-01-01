/* 말랑달콤 다이어리 - js/glrun.js
   ✨ 공용 셰이더 실행기 : 페이지 위에서 움직이는 WebGL 그림을 모두 이 실행기 하나가 돌려요 (도련 · 2026-10-15)
   쓰는 부품 : 없음
   - WebGL 은 화면 밖에 딱 하나 → 🪄 캐릭터 움직이기(js/char-move.js) 가 써요 (여러 장 붙여도 WebGL 개수 제한에 안 걸려요)
   - 움직이는 것들은 한 번에 초당 약 30번 그려요 · 안 보이는 곳(닫힌 창 · 다른 쪽 · 백그라운드 탭)은 쉬어요 · '동작 줄이기' 설정이면 멈춘 모습
   - WebGL 이 없거나 셰이더가 안 되면 → 그림 그대로(멈춘 모습) 보여요 · 데이터는 그대로 지켜요

   - 직접 쓴 셰이더 글을 받는 ✨ 셰이더 스티커는 영구 삭제 (도련 12-23 '파일 안의 코드로 남에게 해를 끼치면 안 돼' · 만드는 곳도 없었어요)
   ※ 파일 불러오는 순서: … → elements → … → glrun → char-move → service */

        const GLR_SIZE = 1024;                                              // 공용 WebGL 그림판 크기 (그림 긴 변은 이보다 작게)

        /* =====================================================================
           🎨 공용 WebGL (화면 밖 · 한 개) : glrGL() → { cv, gl, buf, gen, progs } · 못 만들면 null
           ===================================================================== */
        let glrG = null, glrGen = 0;                                        // null = 아직 · false = 못 만듦
        function glrGL() {
            if (glrG && glrG.gl.isContextLost()) glrG = null;
            if (glrG !== null) return glrG || null;
            try {
                const cv = document.createElement('canvas'); cv.width = cv.height = GLR_SIZE;
                const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
                if (!gl) { glrG = false; return null; }
                const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
                gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO);
                cv.addEventListener('webglcontextlost', e => { e.preventDefault(); glrG = null; });
                glrG = { cv, gl, buf, gen: ++glrGen, progs: {} };
            } catch (e) { console.warn('셰이더 실행기: WebGL 을 쓸 수 없어요', e); glrG = false; }
            return glrG || null;
        }
        /* 셰이더 묶음 만들기 (이름마다 한 번 · WebGL 을 다시 만들면 다시) → { pr, u(이름) } · 안 되면 null */
        function glrShader(gl, type, src) {
            const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const m = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(m); }
            return s;
        }
        function glrProg(G, key, vs, fs) {
            if (key in G.progs) return G.progs[key];
            const gl = G.gl;
            try {
                const pr = gl.createProgram();
                gl.attachShader(pr, glrShader(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(pr, glrShader(gl, gl.FRAGMENT_SHADER, fs));
                gl.linkProgram(pr);
                if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
                const loc = {};
                G.progs[key] = { pr, la: gl.getAttribLocation(pr, 'a'), u: n => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(pr, n))) };
            } catch (e) { console.warn('셰이더 실행기: 셰이더를 만들 수 없어요 (' + key + ')', e); G.progs[key] = null; }
            return G.progs[key];
        }
        /* 네모 한 장(화면 가득) 깔기 : 'a' 자리에 */
        function glrQuad(G, la) {
            const gl = G.gl;
            for (let i = 0; i < 4; i++) if (i !== la) gl.disableVertexAttribArray(i);   // 다른 셰이더가 켜 둔 자리는 꺼요
            gl.bindBuffer(gl.ARRAY_BUFFER, G.buf); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
        }
        function glrTex(gl, unit, filter) {
            const tx = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            return tx;
        }
        /* 그린 것(왼쪽 아래 w × h)을 그 그림의 캔버스로 옮겨요 */
        function glrBlit(G, ctx, w, h) {
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(G.cv, 0, GLR_SIZE - h, w, h, 0, 0, w, h);
        }

        /* =====================================================================
           ▶ 살아 움직이게 : 움직이는 것 하나 = { ctx(겹친 캔버스 2d), t0, born, seen, draw(초), free() }
           ===================================================================== */
        const glrLive = new Set();
        let glrRaf = 0, glrLastT = 0;
        const glrStill = () => typeof matchMedia === 'function' && calmMotion();
        function glrTick(now) {
            glrRaf = 0;
            if (now - glrLastT >= 30) {
                glrLastT = now;
                glrLive.forEach(it => {
                    const cv = it.ctx && it.ctx.canvas;
                    if (!cv || !cv.isConnected) { if (it.seen || now - it.born > 6000) { glrLive.delete(it); it.free(); } return; }   // 페이지에서 빠졌으면 메모리 돌려주기
                    it.seen = true;
                    if (cv.offsetParent === null) return;                    // 안 보이는 곳은 쉬어요
                    it.draw(glrStill() ? 0 : (now - it.t0) / 1000);
                });
            }
            if (glrLive.size && !document.hidden) glrRaf = requestAnimationFrame(glrTick);
        }
        function glrKick() { if (!glrRaf && glrLive.size) glrRaf = requestAnimationFrame(glrTick); }
        function glrAdd(it) { glrLive.add(it); glrKick(); }
        function glrDel(it) { glrLive.delete(it); }
        document.addEventListener('visibilitychange', glrKick);

        Object.assign(window, { GLR_SIZE, glrGL, glrProg, glrQuad, glrTex, glrBlit, glrAdd, glrDel, glrKick });

/* 이 파일을 끝까지 문제없이 읽었다는 표시 */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['glrun'] = true;
