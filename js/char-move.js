/* 말랑달콤 다이어리 - js/char-move.js
   🪄 캐릭터 움직이기 : 붓으로 칠한 곳이 움직여요 (셰이더)
   쓰는 부품 : char-parts · glrun */

/* 🪄 캐릭터 움직이기 : 내 기기에 있는 캐릭터 그림을 불러와 붓으로 칠하면 그 부분이 움직여요
   쓰는 부품 : glrun · app · doll-panel · settings · pagesave · doll-body · pagedone
   🧩 조각으로 입체 : 부위별로 나눈 PNG 여러 장을 불러오면 고개 돌리기 · 깜빡 · 입 · 머리카락 출렁임을 입체처럼 움직여요 (아래 '🧩' 부분)
       (카페 → 🧸 인형방 → 🪄 캐릭터 움직이기)
   - 그림은 이 기기에서만 처리돼요 (서버 · 드라이브로 올라가지 않아요). 일기에 붙일 때 그림 그대로 일기 파일에 담겨요.
   - 칠하는 곳(마스크) : 💨 살랑(머리카락 · 치마 · 꼬리) · 👀 깜빡(눈) · 🫧 말랑(볼 · 귀 · 리본) → 작은 PNG 한 장(R · G · B 칸)으로 저장
   - 움직임은 WebGL 셰이더 하나가 그려요 : 그림 한 장을 칠한 곳만 살짝 휘어서 보여주는 방식(메시 없이 '거꾸로 찾아 그리기')
   - WebGL · 움직이기(초당 30번 · 안 보이면 쉬기)는 ✨ 공용 셰이더 실행기(js/glrun.js)가 해요
   - 일기에 붙인 캐릭터 = 평범한 그림 요소(image) + 데이터 cm { m 칠한 곳 PNG, b 숨쉬기, j 통통, v 속도, a 세기 }
       → 위에 움직이는 캔버스(canvas.gl-live)를 겹쳐요 · 그림은 그대로 남아 있어서 PNG 저장 · 다른 기기에서도 안전해요
   ※ 파일 불러오는 순서: … → elements → … → doll-room → doll-move → glrun → char-move → service */

        const CMV_MAX = 640;                 // 그림 긴 변 (여백 빼고)
        const CMV_PAD = 0.12;                // 가장자리 투명 여백 비율 (휘어도 안 잘려요)
        const CMV_MS = 128;                  // 칠하는 칸 긴 변
        const CMV_GL = GLR_SIZE;             // 공용 WebGL 그림판 크기 (js/glrun.js)
        const CMV_TOOLS = [
            ['poke', '👆 콕', '그림을 톡 눌러 보세요! 콩 뛰어요.'],
            ['sway', '💨 살랑', '머리카락 · 치마 · 꼬리를 칠해요. 위쪽은 가만히 있고 아래쪽이 살랑거려요.'],
            ['blink', '👀 깜빡', '눈을 쏙 칠하면 깜빡거려요. 눈 둘레만 칠해 주세요!'],
            ['jelly', '🫧 말랑', '볼 · 귀 · 리본처럼 말랑말랑 흔들릴 곳을 칠해요.'],
            ['erase', '🧽 지우개', '칠한 곳을 지워요.']
        ];
        const CMV_CH = { sway: 0, blink: 1, jelly: 2 };
        const CMV_COL = [[255, 120, 170], [90, 160, 255], [90, 200, 140]];       // 칠한 곳 보기 색 (살랑 · 깜빡 · 말랑)
        /* =====================================================================
           🎨 캐릭터 셰이더 (WebGL 은 js/glrun.js 의 공용 하나를 빌려 써요)
           ===================================================================== */
        const CMV_VS = 'attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
        const CMV_FS = `precision mediump float;
varying vec2 uv;
uniform sampler2D img,msk;
uniform float t,amp,pk,br,bo,bly,blh;
uniform vec2 piv,swr;
void main(){
  vec2 p=uv;
  float s=1.+.014*amp*br*sin(t*1.9);
  p=piv+(p-piv)/s;
  p.y+=bo*.03*amp*abs(sin(t*2.8));
  if(pk>=0.)p.y+=exp(-pk*3.5)*abs(sin(pk*11.))*.06;
  vec3 m=texture2D(msk,uv).rgb;
  float k=clamp((uv.y-swr.x)/max(.02,swr.y-swr.x),0.,1.);
  p.x+=m.r*k*(.4+.6*k)*.035*amp*sin(t*2.1+uv.y*5.);
  p.y+=m.r*k*k*.006*amp*sin(t*4.2+uv.y*5.);
  float ph=fract(t*.23);
  float cl=smoothstep(.88,.92,ph)*(1.-smoothstep(.93,.98,ph));
  p.y=mix(p.y,bly+clamp((p.y-bly)/max(.08,1.-.93*cl),-blh,blh),m.g);
  p+=m.b*.014*amp*vec2(sin(t*3.3+uv.y*11.),cos(t*2.9+uv.x*11.));
  gl_FragColor=texture2D(img,p);
}`;
        let cmvG = null;                                                    // null = 아직 · false = 셰이더를 못 만듦
        function cmvGL() {
            const R = glrGL(); if (!R) return null;
            if (cmvG === false) return null;
            if (cmvG && cmvG.gen === R.gen) return cmvG;                    // WebGL 을 다시 만들었으면 셰이더도 다시
            try {
                const gl = R.gl;
                const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
                const pr = gl.createProgram();
                gl.attachShader(pr, sh(gl.VERTEX_SHADER, CMV_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, CMV_FS));
                gl.linkProgram(pr);
                if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
                gl.useProgram(pr);
                const la = gl.getAttribLocation(pr, 'a');
                const u = {}; ['img', 'msk', 't', 'amp', 'pk', 'br', 'bo', 'bly', 'blh', 'piv', 'swr'].forEach(n => { u[n] = gl.getUniformLocation(pr, n); });
                gl.uniform1i(u.img, 0); gl.uniform1i(u.msk, 1);
                /* 🧩 조각 그리기용 (그물 메시) */
                const mp = gl.createProgram();
                gl.attachShader(mp, sh(gl.VERTEX_SHADER, CP_VS)); gl.attachShader(mp, sh(gl.FRAGMENT_SHADER, CP_FS));
                gl.linkProgram(mp);
                if (!gl.getProgramParameter(mp, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(mp));
                const m = { pr: mp, lp: gl.getAttribLocation(mp, 'p'), lq: gl.getAttribLocation(mp, 'q'), res: gl.getUniformLocation(mp, 'res'), al: gl.getUniformLocation(mp, 'al'), img: gl.getUniformLocation(mp, 'img') };
                const uv = [], idx = [];
                for (let j = 0; j <= CP_GY; j++) for (let i = 0; i <= CP_GX; i++) uv.push(i / CP_GX, j / CP_GY);
                for (let j = 0; j < CP_GY; j++) for (let i = 0; i < CP_GX; i++) { const a = j * (CP_GX + 1) + i, b = a + 1, c = a + CP_GX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
                m.uv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
                m.pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv.length), gl.DYNAMIC_DRAW);
                m.idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
                m.n = idx.length;
                cmvG = { cv: R.cv, gl, u, pr, buf: R.buf, la, m, gen: R.gen };
            } catch (e) { console.warn('캐릭터 움직이기: 셰이더를 만들 수 없어요', e); cmvG = false; }
            return cmvG || null;
        }
        /* ---------- 캐릭터 한 마리 (그림 + 칠한 곳 + 움직임 설정) ---------- */
        function cmvNew(src, w, h, o) {
            const mw = w >= h ? CMV_MS : Math.max(8, Math.round(CMV_MS * w / h)), mh = h > w ? CMV_MS : Math.max(8, Math.round(CMV_MS * h / w));
            return { src, w, h, mw, mh, mask: new Uint8Array(mw * mh * 3), gen: 0, tex: null, mtex: null, dirty: true, ctx: null,
                br: !o || o.b !== 0, bo: !!(o && o.j), sp: (o && o.v) || 1, am: (o && o.a) || 1, swr: [0, 1], bly: .5, blh: .05, pokeAt: 0, t0: performance.now(), born: performance.now(), seen: false };
        }
        function cmvScan(pl) {                                              // 칠한 곳의 위 · 아래 끝 / 눈 높이 다시 재기
            let top = 1, bot = 0, g0 = 1, g1 = 0;
            for (let y = 0; y < pl.mh; y++) for (let x = 0; x < pl.mw; x++) {
                const i = (y * pl.mw + x) * 3;
                if (pl.mask[i] > 30) { top = Math.min(top, y / pl.mh); bot = Math.max(bot, (y + 1) / pl.mh); }
                if (pl.mask[i + 1] > 30) { g0 = Math.min(g0, y / pl.mh); g1 = Math.max(g1, (y + 1) / pl.mh); }
            }
            pl.swr = top < bot ? [top, bot] : [0, 1];
            if (g0 < g1) { pl.bly = (g0 + g1) / 2; pl.blh = (g1 - g0) / 2 + .012; }      // 깜빡이는 곳의 한가운데와 반 높이 (그 안쪽만 눌러서 눈꺼풀처럼)
            else { pl.bly = .5; pl.blh = .05; }
        }
        function cmvUpload(pl, G) {
            const gl = G.gl;
            if (pl.tex) { try { gl.deleteTexture(pl.tex); gl.deleteTexture(pl.mtex); } catch (e) {} }
            pl.tex = glrTex(gl, 0, gl.LINEAR);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pl.src);
            pl.mtex = glrTex(gl, 1, gl.LINEAR);
            pl.gen = G.gen; pl.dirty = true;
        }
        function cmvDraw(pl, tSec) {
            const G = cmvGL(); if (!G || !pl.ctx) return false;
            const gl = G.gl, u = G.u;
            gl.useProgram(G.pr);
            gl.disableVertexAttribArray(G.m.lp); gl.disableVertexAttribArray(G.m.lq);
            gl.bindBuffer(gl.ARRAY_BUFFER, G.buf); gl.enableVertexAttribArray(G.la); gl.vertexAttribPointer(G.la, 2, gl.FLOAT, false, 0, 0);
            gl.blendFunc(gl.ONE, gl.ZERO);
            if (pl.gen !== G.gen) cmvUpload(pl, G);
            if (pl.dirty) {
                gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pl.mtex);
                gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, pl.mw, pl.mh, 0, gl.RGB, gl.UNSIGNED_BYTE, pl.mask);
                pl.dirty = false;
            }
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pl.tex);
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pl.mtex);
            gl.viewport(0, 0, pl.w, pl.h);
            gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
            const now = performance.now();
            let pk = -1;
            if (pl.pokeAt) { pk = (now - pl.pokeAt) / 1000; if (pk > 2.5) { pl.pokeAt = 0; pk = -1; } }
            gl.uniform1f(u.t, tSec * pl.sp); gl.uniform1f(u.amp, pl.am); gl.uniform1f(u.pk, pk);
            gl.uniform1f(u.br, pl.br ? 1 : 0); gl.uniform1f(u.bo, pl.bo ? 1 : 0); gl.uniform1f(u.bly, pl.bly); gl.uniform1f(u.blh, pl.blh);
            gl.uniform2f(u.piv, .5, 1 - CMV_PAD * .9); gl.uniform2f(u.swr, pl.swr[0], pl.swr[1]);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            pl.ctx.clearRect(0, 0, pl.w, pl.h);
            pl.ctx.drawImage(G.cv, 0, CMV_GL - pl.h, pl.w, pl.h, 0, 0, pl.w, pl.h);
            return true;
        }
        function cmvFree(pl) {                                              // 더 안 쓰는 캐릭터의 그림 메모리 돌려주기
            glrDel(pl);
            try { if (cmvG && pl.tex) { cmvG.gl.deleteTexture(pl.tex); cmvG.gl.deleteTexture(pl.mtex); } } catch (e) {}
            if (pl.parts) pl.parts.forEach(P => { try { if (cmvG && P.tex) cmvG.gl.deleteTexture(P.tex); } catch (e) {} P.tex = null; });
            pl.tex = pl.mtex = null; pl.gen = 0;
        }
        /* ---------- 살아 움직이게 : ✨ 공용 실행기(js/glrun.js)에 맡겨요 ---------- */
        function cmvRun(pl) {
            pl.draw = t => (pl.pp ? cpDraw : cmvDraw)(pl, t); pl.free = () => cmvFree(pl);
            glrAdd(pl);
        }
        /* ---------- 칠한 곳 PNG 로 줄이기 / 풀기 ---------- */
        function cmvPack(pl) {
            const c = document.createElement('canvas'); c.width = pl.mw; c.height = pl.mh;
            const x = c.getContext('2d'), id = x.createImageData(pl.mw, pl.mh), n = pl.mw * pl.mh;
            for (let i = 0; i < n; i++) { id.data[i * 4] = pl.mask[i * 3]; id.data[i * 4 + 1] = pl.mask[i * 3 + 1]; id.data[i * 4 + 2] = pl.mask[i * 3 + 2]; id.data[i * 4 + 3] = 255; }
            x.putImageData(id, 0, 0);
            return c.toDataURL('image/png');
        }
        function cmvUnpack(pl, url) {                                       // 데이터가 이상하면 그냥 비어 있는 채로 둬요
            if (typeof url !== 'string' || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(url) || url.length > 120000) return;
            const im = new Image();
            im.onload = () => {
                try {
                    if (im.naturalWidth < 4 || im.naturalHeight < 4 || im.naturalWidth > 256 || im.naturalHeight > 256) return;
                    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
                    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
                    const d = x.getImageData(0, 0, c.width, c.height).data;
                    pl.mw = c.width; pl.mh = c.height; pl.mask = new Uint8Array(pl.mw * pl.mh * 3);
                    for (let i = 0; i < pl.mw * pl.mh; i++) { pl.mask[i * 3] = d[i * 4]; pl.mask[i * 3 + 1] = d[i * 4 + 1]; pl.mask[i * 3 + 2] = d[i * 4 + 2]; }
                    cmvScan(pl); pl.dirty = true;
                } catch (e) {}
            };
            im.src = url;
        }
        /* 일기 파일 · 다른 곳에서 온 cm 은 정해진 값만 통과 */
        function cmvClean(cm) {
            if (!cm || typeof cm !== 'object') return null;
            const n = (v, lo, hi, d) => { v = parseFloat(v); return isNaN(v) ? d : Math.max(lo, Math.min(hi, Math.round(v * 10) / 10)); };
            if (cm.k === 'p') return cpCleanP(cm, n);                       // 🧩 조각 캐릭터
            return { m: typeof cm.m === 'string' ? cm.m : '', b: cm.b === 0 ? 0 : 1, j: cm.j ? 1 : 0, v: n(cm.v, .5, 2, 1), a: n(cm.a, .4, 1.8, 1) };
        }
        /* ---------- 📔 일기 안의 캐릭터 (pagesave.js createElementFromData 에서 불러요) ---------- */
        function cmvDress(el, img, cmIn) {
            const cm = cmvClean(cmIn);
            if (!cm) return;
            el.dataset.cm = JSON.stringify(cm);                             // WebGL 이 없는 기기에서도 움직임 데이터는 그대로 지켜요
            el.dataset.ts = 1;
            if (!cmvGL()) return;                                           // WebGL 이 없으면 그림만 보여요                                              // 사진 꾸미기 창이 안 떠요 (움직이는 캐릭터에는 필터가 안 먹어요)
            if (cm.k === 'p') { cpDress(el, img, cm); return; }
            const go = () => {
                if (!img.naturalWidth || el.querySelector('canvas.gl-live')) return;
                const pl = cmvNew(img, img.naturalWidth, img.naturalHeight, cm);
                const cv = document.createElement('canvas'); cv.className = 'gl-live'; cv.width = pl.w; cv.height = pl.h;
                pl.ctx = cv.getContext('2d');
                el.appendChild(cv); img.style.opacity = 0;
                cmvUnpack(pl, cm.m);
                cmvRun(pl);
            };
            if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
        }

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['char-move'] = true;
