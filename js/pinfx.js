/* 말랑달콤 다이어리 - js/pinfx.js
   📌 🧵 뱃지 · 와펜 = 뒤에 핀이 있는 물건 (도련 2027-01-02) : 들면 아래가 들려 있고 → 딸깍 채우면 무게 때문에 위가 앞으로 기울어 아래 끝만 바인더에 닿아요
   쓰는 부품 : sound
   - 📌 뱃지 = 볼록한 플라스틱 (기울기에 따라 반사가 움직여요) · 🧵 와펜 = 휘어진 천 (반사 없음 · 아래는 늘어지고 위는 앞으로 휘어요 · 한 박자 늦게 낭창)
   - 정면에서 보니까 기울기 = 그림자로 (아래 끝 = 바짝 진하게 · 위로 갈수록 멀고 흐리게) + 표면 빛 · 살짝 커지고 짧아지는 모양
   - 상품 그림(목록.webp) 하나에서 저절로 (새 상품도 할 일 없음) · 가만히 = 멈춘 그림 한 장 (주소마다 한 번만) · 만질 때만 그려요 · 저장은 그대로 (js/dyacc.js kr · kx · ky) */
(function () {
    'use strict';
    const L = 350, PAD = 119, SH = new Map();                                      // L = 그림 긴 쪽 · PAD = 둘레 여유 (css .pn-c 도 같은 비율 = 34%)
    const calm = () => typeof calmMotion === 'function' && calmMotion(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), bz = v => { if (window.buzz) buzz(v); };

    /* ---------- 빛 · 그림자 (그래픽 장치 하나를 같이 써요)  t = 기울기 (1 채운 모습 · 0 바짝 · -1 아래가 들림) · f = 떠 있는 높이 · r = 돌아간 각 · b = 천이 더 휜 만큼 ---------- */
    const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T,N;uniform vec2 wh,sz;uniform vec4 S;uniform float cloth,bend,seed;
const float G=.19;
float zf(float y){y=clamp(y,-.1,1.1);float a=max(S.x,0.),c=max(-S.x,0.),u=1.-y;return max(0.,S.y*.13+G*(cloth>.5?a*pow(max(u,0.),2.1)*1.3+c*y*y*.95+bend*(y-.3)*(y-.3)*1.3:a*u+c*y*.8));}
vec2 im(vec2 q){vec2 c=vec2(sz.x*.5,sz.y*.3),d=q-c;float cs=cos(S.z),sn=sin(S.z);d=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y)+c;float Y=d.y/sz.y,y=Y;
 for(int i=0;i<4;i++){float f=cloth>.5?.05*max(S.x,0.)*(1.-y):.035*abs(S.x);y=S.x>0.?1.-(1.-Y)/(1.-f):Y/(1.-f);}
 float s=1.+zf(y)*.26;vec2 r=vec2((d.x-c.x)/s/sz.x+.5,y);if(cloth>.5){r.x+=.005*sin(y*5.+seed)*(.4+.6*abs(S.x));r.y+=.005*sin(r.x*5.6+seed*2.)*(.4+.6*abs(S.x));}return r;}
vec2 tc(vec2 u){return (u*sz*${L}.+${PAD}.)/wh;}
float al(vec2 u,float l){return textureLod(T,tc(u),l).a;}
float sh(vec2 q,float k,float e){vec2 d=vec2(.58,.6);float z=zf(im(q).y);for(int i=0;i<4;i++)z=zf(im(q-d*z*k).y);float r=(.007+z*.34)*e,l=max(0.,log2(r*${L}.*.42)),a=0.;vec2 c=im(q-d*z*k);for(int i=0;i<20;i++){float g=sqrt((float(i)+.5)/20.)*r,t=float(i)*2.39996;a+=al(c+vec2(cos(t),sin(t))*g/sz,l);}return a/20.*mix(1.,.56,smoothstep(0.,.2,z));}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec2 q=(vec2(v.x,1.-v.y)*wh-${PAD}.)/${L}.,u=im(q);vec4 c=textureLod(T,tc(u),0.);float a=smoothstep(.42,.86,c.a)*step(-.28,u.x)*step(u.x,1.28);vec3 col=c.rgb/max(c.a,.01);
 vec2 m=texture(N,tc(u)).rg*2.-1.;float e=.004,sl=(zf(u.y+e)-zf(u.y-e))/(2.*e*sz.y);
 if(cloth>.5){ /* 🧵 천 = 부드러운 명암만 : 휜 기울기 + 핀이 잡아당긴 완만한 굴곡 + 결 */
  vec2 w=vec2(u.x-.5,u.y-.3);float am=.35+.65*abs(S.x),fo=sin(u.x*7.5+u.y*3.2+seed)*.5+sin(u.x*3.1-u.y*6.+seed*1.7)*.5,pl=exp(-w.y*w.y*60.)*(1.-smoothstep(.22,.5,abs(w.x)));
  vec3 n=normalize(vec3(m*.28+vec2(cos(u.x*7.5+u.y*3.2+seed)*.16+cos(u.x*3.1-u.y*6.+seed*1.7)*.12,w.y*pl*-5.)*am+vec2(sin(S.z)*.3,-sl*1.),1.));
  float d=dot(n,normalize(vec3(-.42,-.55,.8)));vec2 g=u*sz*${L}./2.1;float we=(mod(floor(g.x)+floor(g.y),2.)-.5)*.035+(hash(floor(g))-.5)*.03;col*=mix(vec3(.74,.63,.67),vec3(1.03),smoothstep(.1,.74,d))*(1.+we)*(1.+fo*.03*am);
 }else{ /* 📌 플라스틱 = 볼록 + 또렷한 반사 */
  vec3 n=normalize(vec3(m*1.05+vec2(sin(S.z)*.5,-sl*1.35),1.));float d=max(0.,dot(n,normalize(vec3(-.38,-.56,.74))));col*=.73+.36*d;vec2 r=2.*n.z*n.xy;
  vec2 b=abs(r-vec2(-.4,-.66))-vec2(.3,.17);float w1=1.-smoothstep(-.03,.09,length(max(b,0.))+min(max(b.x,b.y),0.)),w2=exp(-dot(r-vec2(.1,-.35),r-vec2(.1,-.35))*3.)*.16,w3=smoothstep(.55,1.15,r.y)*.16,fr=pow(1.-n.z,2.)*.5;
  col=1.-(1.-col)*(1.-vec3(1.,.985,.96)*min(.92,w1*.66+w2+fr*.5));col+=vec3(1.,.86,.88)*w3*.6;
 }
 float s=sh(q,1.,1.)*.62,s2=sh(q,.35,2.1)*.2;s=1.-(1.-s)*(1.-s2);vec2 ed=min(v,1.-v)*wh;s*=smoothstep(0.,60.,min(ed.x,ed.y));vec4 k=vec4(vec3(.2,.085,.145)*s,s);o=vec4(min(col,1.)*a,a)+k*(1.-a);}`;
    let GL = null;
    function gl() {
        if (GL !== null) return GL; const cv = document.createElement('canvas'), g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) return GL = false;
        const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}'], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) console.error('📌 뱃지 빛', g.getShaderInfoLog(o)); g.attachShader(P, o); }
        g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        cv.addEventListener('webglcontextlost', () => { GL = null; }); const u = {}; return GL = { g, cv, tx: new Map(), u: k => k in u ? u[k] : (u[k] = g.getUniformLocation(P, k)) };
    }
    function tex(X, s) {                                                          // 그림 · 볼록한 결 → 그래픽 그림 (요즘 것 여섯만)
        let t = X.tx.get(s); if (t) return t; const g = X.g, mk = (src, pre, n) => { const a = g.createTexture(); g.bindTexture(g.TEXTURE_2D, a); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_MIN_FILTER, n ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); if (n) g.generateMipmap(g.TEXTURE_2D); return a; };
        if (X.tx.size >= 6) { const [k, o] = X.tx.entries().next().value; o.forEach(a => g.deleteTexture(a)); X.tx.delete(k); } t = [mk(s.art, true, 1), mk(s.nor, false)]; X.tx.set(s, t); return t;
    }
    function draw(s, q) {                                                         // → 그린 그림판 (다음에 그리기 전에 옮겨 담아요)
        const X = gl(); if (!X) return null; const g = X.g, W = s.w + PAD * 2, H = s.h + PAD * 2, t = tex(X, s); if (X.cv.width !== W || X.cv.height !== H) { X.cv.width = W; X.cv.height = H; } g.viewport(0, 0, W, H);
        t.forEach((a, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, a); g.uniform1i(X.u('TN'[i]), i); }); g.uniform2f(X.u('wh'), W, H); g.uniform2f(X.u('sz'), s.w / L, s.h / L); g.uniform4f(X.u('S'), q.t, q.f, q.r, 0); g.uniform1f(X.u('cloth'), s.k === 'patch' ? 1 : 0); g.uniform1f(X.u('bend'), q.b || 0); g.uniform1f(X.u('seed'), s.seed); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return X.cv;
    }
    /* 볼록한 결 : 테두리까지 거리 → 둥근 높이 → 넓게 풀어서 기울기 (작게 계산) */
    function dome(art) {
        const Z = 3, w = Math.ceil(art.width / Z), h = Math.ceil(art.height / Z), c = mkCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(art, 0, 0, w, h); const I = x.getImageData(0, 0, w, h), d = I.data, D = new Float32Array(w * h), q = Math.SQRT2; let m = 1;
        for (let y = 1; y < h - 1; y++) for (let a = 1; a < w - 1; a++) { const i = y * w + a; if (d[i * 4 + 3] > 190) D[i] = Math.min(D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + q, D[i - w + 1] + q); }
        for (let y = h - 2; y > 0; y--) for (let a = w - 2; a > 0; a--) { const i = y * w + a; if (D[i]) { D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + q, D[i + w - 1] + q); if (D[i] > m) m = D[i]; } }
        let A = D.map(v => { const u = 1 - Math.min(1, v / m); return Math.sqrt(Math.max(0, 1 - u * u)); }); const r = Math.max(2, Math.round(m * .2));
        const box = (S, st, n, k) => { const O = new Float32Array(S.length); for (let l = 0; l < k; l++) { const b = st === 1 ? l * w : l; let t = 0; for (let i = -r; i <= r; i++) t += S[b + cl(i, 0, n - 1) * st]; for (let i = 0; i < n; i++) { O[b + i * st] = t / (2 * r + 1); t += S[b + Math.min(n - 1, i + r + 1) * st] - S[b + Math.max(0, i - r) * st]; } } return O; };
        for (let k = 0; k < 2; k++) A = box(box(A, 1, w, h), w, h, w);
        for (let y = 0; y < h; y++) for (let a = 0; a < w; a++) { const i = y * w + a, gx = (A[y * w + Math.min(w - 1, a + 1)] - A[y * w + Math.max(0, a - 1)]) * m * .42, gy = (A[Math.min(h - 1, y + 1) * w + a] - A[Math.max(0, y - 1) * w + a]) * m * .42; d[i * 4] = cl(Math.round(127.5 - gx * 127), 0, 255); d[i * 4 + 1] = cl(Math.round(127.5 - gy * 127), 0, 255); d[i * 4 + 2] = 0; d[i * 4 + 3] = 255; }
        x.putImageData(I, 0, 0); return c;
    }
    const REST = { t: 1, f: 0, r: 0, b: 0 };
    function shape(src, k) {
        const key = k + src; if (SH.has(key)) return SH.get(key);
        const p = new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }).then(im => {
            if (!im) { SH.delete(key); return null; }
            const z = L / Math.max(im.naturalWidth, im.naturalHeight), w = Math.round(im.naturalWidth * z), h = Math.round(im.naturalHeight * z), art = mkCanvas(w + PAD * 2, h + PAD * 2), x = art.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, PAD, PAD, w, h);
            const s = { w, h, k, art, nor: dome(art), seed: [...src.slice(-24)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 628, 7) / 100 }, cv = draw(s, REST); if (!cv) return null; const c = mkCanvas(cv.width, cv.height); c.getContext('2d').drawImage(cv, 0, 0);
            return new Promise(ok => c.toBlob(b => { s.url = b ? URL.createObjectURL(b) : ''; ok(s); }, 'image/webp', .92));
        }); SH.set(key, p); return p;
    }
    /* 표지 위 그림 하나에 입히기 (js/dyacc.js pinArt) : p > .pn-i ( 그림 + .pn-c 채운 모습 ) */
    window.pinDress = (p, src, k) => {
        const im = p.querySelector('img'), i = document.createElement('span'), c = document.createElement('span'); i.className = 'pn-i'; c.className = 'pn-c'; p.append(i); i.append(im, c); p._pn = { src, k };
        shape(src, k).then(s => { if (!s || !s.url) return; c.style.backgroundImage = `url("${s.url}")`; im.style.opacity = 0; });
    };

    /* ---------- 소리 ---------- */
    let NB = null;
    function hit(f, d, v, at, q) {                                                // 짧게 스치는 소리 (f 높이 · d 길이 · v 크기)
        const C = typeof sndFx === 'function' && sndFx(); if (!C) return;
        try { if (!NB || NB.sampleRate !== C.sampleRate) { NB = C.createBuffer(1, C.sampleRate * .2 | 0, C.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
            const t = C.currentTime + (at || 0), s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = NB; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1.4; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(sndOut()); s.start(t); s.stop(t + d); } catch (e) {}
    }
    /* 핀 소리는 같고 · 바인더에 닿는 소리만 달라요 (플라스틱 = 톡 · 천 = 폭) */
    const SND = { shut: k => { hit(3400, .03, .5, 0, 3); hit(4600, .035, .7, .05, 4); hit(k === 'pin' ? 1250 : 380, k === 'pin' ? .035 : .07, k === 'pin' ? .3 : .34, .2, k === 'pin' ? 3 : 1); }, pop: k => { hit(4200, .03, .55, 0, 4); hit(2600, .03, .4, .045, 3); hit(k === 'pin' ? 900 : 420, .06, .3, .02); } };

    /* ---------- 움직이는 동안 ---------- */
    const LV = new WeakMap(), SP = { pin: { kt: 150, ct: 7, kr: 120, cr: 7 }, patch: { kt: 75, ct: 6.5, kr: 60, cr: 5.5 } };   // 천은 느리고 낭창낭창
    function live(p) {
        let v = LV.get(p); if (v && v.on) return v; if (calm() || !p._pn) return null; const n = p._pn, c = document.createElement('canvas'), K = SP[n.k] || SP.pin;
        v = { on: true, t: 1, tv: 0, f: 0, fv: 0, r: 0, rv: 0, b: 0, bv: 0, T: 1, F: 0, R: 0, press: 0, carry: false, x: null, y: null }; LV.set(p, v); let s = null, x = null, last = performance.now();
        shape(n.src, n.k).then(q => { if (!q || !v.on) { v.on = false; return; } s = q; c.width = s.w + PAD * 2; c.height = s.h + PAD * 2; c.className = 'pn-c pn-cv'; x = c.getContext('2d'); requestAnimationFrame(go); });
        const st = p.querySelector('.pn-c'), end = () => { v.on = false; c.remove(); st.style.visibility = ''; };
        function go(now) {
            if (!v.on || !p.isConnected) { end(); return; } const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; let vx = 0, vy = 0;
            if (v.carry) { const r = p.getBoundingClientRect(), a = r.left + r.width / 2, b = r.top + r.height / 2; if (v.x !== null) { vx = (a - v.x) / dt; vy = (b - v.y) / dt; } v.x = a; v.y = b; }
            if (v.press > 0) { v.press -= dt; const e = 1 - Math.exp(-dt * 34); v.t -= v.t * e; v.f -= v.f * e; v.r -= v.r * e; v.b -= v.b * e; if (v.press <= 0) { v.tv = 0; v.rv = (Math.random() < .5 ? -1 : 1) * (n.k === 'pin' ? 1.1 : .8); v.bv = n.k === 'patch' ? 5 : 0; } }   // 꾹 눌러 채우는 동안 = 바짝 → 놓으면 무게 때문에 기울어 까딱
            else for (let i = 0; i < 3; i++) {
                const h = dt / 3, T = v.T + (v.carry ? cl(vy * .0007, -.5, .7) : 0), R = v.R + cl(-vx * .00042, -.3, .3);
                v.tv += ((T - v.t) * K.kt - v.tv * K.ct) * h; v.t += v.tv * h; if (v.T === 1 && !v.carry && v.t > 1.16) { v.t = 1.16; v.tv *= -.3; } v.rv += ((R - v.r) * K.kr - v.rv * K.cr) * h; v.r += v.rv * h; v.fv += ((v.F - v.f) * 260 - v.fv * 26) * h; v.f += v.fv * h;
                if (n.k === 'patch') { v.bv += ((cl(Math.hypot(vx, vy) * .0011, 0, .9) * (vy < 0 ? -1 : 1) - v.b) * 55 - v.bv * 4.2) * h; v.b += v.bv * h; }
            }
            const cv = draw(s, v); if (!cv) { end(); return; } if (!c.isConnected) { p.querySelector('.pn-i').appendChild(c); st.style.visibility = 'hidden'; } x.clearRect(0, 0, c.width, c.height); x.drawImage(cv, 0, 0);
            if (!v.carry && v.press <= 0 && v.T === 1 && !v.F && !v.R && Math.abs(v.t - 1) + Math.abs(v.r) + Math.abs(v.f) + Math.abs(v.b) < .012 && Math.abs(v.tv) + Math.abs(v.rv) + Math.abs(v.bv) < .05) { end(); return; } requestAnimationFrame(go);
        } return v;
    }
    /* 들고 있어요 = 아래가 들린 채 손을 따라 흔들려요 */
    window.pinCarry = p => { const v = live(p); if (v) Object.assign(v, { T: -1, F: 1, R: 0, carry: true }); };
    /* 채웠어요 (p = 방금 그린 그 그림) */
    window.pinOnFx = p => {
        const n = p && p._pn; if (!n) return; const v = live(p); if (!v) { SND.shut(n.k); bz(14); return; }
        Object.assign(v, { t: -1, f: 1, T: 1, F: 0, R: 0, press: .15, carry: false }); setTimeout(() => { SND.shut(n.k); bz(18); }, 90);
    };
    /* 뗀 자리 = 핀 구멍 둘이 잠깐 */
    function mark(p) {
        const m = document.createElement('i'); m.className = 'pn-w pn-m'; ['left', 'top', 'width', 'height'].forEach(k => { m.style[k] = p.style[k]; }); m.innerHTML = '<span></span><span></span>'; p.parentNode.insertBefore(m, p); m.animate([{ opacity: 1 }, { offset: .55, opacity: 1 }, { opacity: 0 }], 1700).onfinish = () => m.remove();
    }
    /* 떼기 : 핀에 붙들려 버티다가 (op.pop) · 그냥 톡 = op.tap · 놓으면 제자리로 */
    window.pinTug = (ev, p, op) => {
        const n = p._pn || {}, x0 = ev.clientX, y0 = ev.clientY, i = p.querySelector('.pn-i'), far = 30; let go = false, v = null;
        const off = () => ['pointermove', 'pointerup', 'pointercancel'].forEach(t => removeEventListener(t, f, true));
        const f = e => {
            if (e.pointerId !== ev.pointerId) return; e.stopPropagation(); const dx = e.clientX - x0, dy = e.clientY - y0, d = Math.hypot(dx, dy);
            if (e.type !== 'pointermove') { off(); if (v) Object.assign(v, { T: 1, F: 0, R: 0 }); if (go && !calm()) i.animate([{ transform: i.style.transform }, { transform: 'none' }], { duration: 160, easing: 'ease-out' }); i.style.transform = ''; if (!go && e.type === 'pointerup' && op.tap) op.tap(e); return; }
            if (!go) { if (d < 4) return; go = true; v = live(p); bz(6); }
            const t = Math.min(1, d / far); if (t < 1) { const k = (1 - Math.pow(1 - t, 3)) * 6; i.style.transform = `translate(${(dx / d * k).toFixed(1)}px, ${(dy / d * k).toFixed(1)}px)`; if (v) Object.assign(v, { T: 1 - t * 1.5 + dy / d * t * .3, F: t * .35, R: cl(-dx * .006, -.16, .16) }); return; }
            off(); i.style.transform = ''; SND.pop(n.k); bz(16); mark(p); op.pop(e);
        };
        ['pointermove', 'pointerup', 'pointercancel'].forEach(t => addEventListener(t, f, true));
    };
})();

/* 이 파일을 끝까지 문제없이 읽었다는 표시 (index.html에서 확인) */
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['pinfx'] = true;
