/* 말랑달콤 다이어리 - js/bookdark.js
   🌙 불 끈 방의 다이어리모드 (도련 01-01 시안 190) : 책상에 켜 둔 불빛이 펼친 다이어리를 은은하게 비춰요 · 켠 것이 없으면 깜깜해요
   쓰는 부품 : roomdark
   - 빛이 오는 쪽 = 책상에 놓인 자리 · 스탠드 갓이 보는 쪽 (↔ 돌리면 반대로) · 책 그림자는 빛 반대쪽
   - 화면에만 덮는 두 겹 (어둠 = 곱하기 · 반짝임 = 스크린 · css .nd-cv) → 저장하는 그림 · 공유하는 그림은 그대로 · 버튼과 창은 이 위에 있고 쪽 넘기는 줄 자리는 비워 둬요
   - 계산 = 책 자리나 불빛이 바뀔 때만 · 캔들 · 깜빡이는 전구줄이 있으면 1초 10번 */
(function () {
    const NL = 12, LW = 1280, H = document.documentElement, q = s => document.querySelector(s);
    let X = null, timer = 0, sig = '', lit = '', quick = 0, raf = 0;
    const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 wh;uniform vec4 K,G,P[${NL}],D[${NL}];uniform vec3 C[${NL}];uniform float sp,md;uniform int n;
float sd(vec2 p,vec4 b,float r){vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5-r,d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float up(float d,float w){float s=clamp(-d/w,0.,1.);return sqrt(1.-(1.-s)*(1.-s));}
float hi(vec2 p){float h=K.z>K.x?9.*up(sd(p,K,14.),6.):0.;if(G.z>G.x){float t=20.;if(sp>0.){float d=abs(p.x-sp),w=max(60.,max(G.z-sp,sp-G.x));t=16.+14.*sin(min(1.,d/w)*2.67+.25)-9.*exp(-d*d/1156.);}h=max(h,t*up(sd(p,G,6.),4.));}return h;}
void main(){vec2 p=vec2(v.x,1.-v.y)*wh;float h=hi(p);vec3 N=normalize(vec3(hi(p-vec2(1.5,0.))-hi(p+vec2(1.5,0.)),hi(p-vec2(0.,1.5))-hi(p+vec2(0.,1.5)),3.));
 float bk=K.z>K.x?smoothstep(.7,-.7,sd(p,K,14.)):0.,pg=G.z>G.x?smoothstep(.7,-.7,sd(p,G,6.)):0.;vec2 m=(K.xy+K.zw)*.5;vec3 L=vec3(0.),S=vec3(0.);
 for(int i=0;i<${NL};i++){if(i>=n)break;vec3 d=vec3(P[i].xy,P[i].z)-vec3(p,h);float r=length(d);d/=r;float cn=1.;if(D[i].w>.5){float c=dot(-d,normalize(D[i].xyz));cn=.02+.98*pow(clamp((c-.5)/.5,0.,1.),1.3);}
  float at=1./(1.+pow(r/P[i].w,2.)*1.7);vec2 f=(m-P[i].xy)*13.5/P[i].z;f*=min(1.,46./max(1.,length(f)));float sh=(1.-smoothstep(-15.,15.,sd(p-f,K,14.)))*(1.-bk)*step(K.x,K.z-1.),s2=G.z>G.x?(1.-smoothstep(-5.,5.,sd(p-f*.35,G,6.)))*(1.-pg)*bk:0.;
  vec3 c=C[i]*at*cn;L+=c*clamp(dot(N,d),0.,1.)*1.4*(1.-.72*sh)*(1.-.5*s2);S+=c*pow(max(0.,dot(N,normalize(d+vec3(0.,0.,1.)))),38.)*(bk*(1.-pg)*.5+(1.-bk)*.05+pg*.03);}
 L+=vec3(.0042,.0046,.0125);vec3 c=md<.5?pow(min(L,1.),vec3(1./2.2)):pow(L*.5+S,vec3(1./2.2))-pow(L*.5,vec3(1./2.2));o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
    function init() {
        const cv = document.createElement('canvas'), sc = document.createElement('canvas'), g = cv.getContext('webgl2', { alpha: false, antialias: false }); if (!g) return null;
        cv.className = 'nd-cv m'; sc.className = 'nd-cv s'; const P = g.createProgram(), u = {};
        for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}'], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) console.error('🌙 다이어리 빛', g.getShaderInfoLog(o)); g.attachShader(P, o); }
        g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        [cv, sc].forEach(c => { c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); });
        cv.addEventListener('webglcontextlost', () => drop());
        return { g, cv, sc, c2: sc.getContext('2d'), u: k => k in u ? u[k] : (u[k] = g.getUniformLocation(P, k)) };
    }
    function drop() { if (X) { X.cv.remove(); X.sc.remove(); X = null; sig = ''; } }
    const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 ? r : null; };
    const seen = e => { for (let x = e; x && x !== document.body; x = x.parentElement) if (+getComputedStyle(x).opacity < .1) return false; return getComputedStyle(e).visibility === 'visible'; };
    /* 지금 책 자리 : 겉(표지) · 속지 · 접힌 곳 · 쪽 넘기는 줄 */
    function look() {
        const pg = box(q('#canvasArea')), cov = box(q('#coverPage')), back = box(q('#innerPage .dy-cov')), fold = box(q('#dyFront .dy-fold')), turning = !!q('#diaryBook .cvf') || [...document.querySelectorAll('#diaryBook :is(.dk-fold, .cv-back, .cv-swing)')].some(box), hd = q('#pageHeader'), hr = box(hd);
        return { k: back || cov || pg, g: back ? pg : null, sp: back && fold ? fold.left + fold.width / 2 : 0, h: hr && back && !turning && seen(hd) ? hr : null, t: turning };   // t = 표지를 넘기는 중 (책 테두리 빛 · 그림자를 안 그려요 · 넘어가는 표지와 자리가 달라서)
    }
    function draw(B, A) {
        const g = X.g, W = innerWidth, V = innerHeight, k = W / 1920, w = Math.round(Math.min(LW, W * (devicePixelRatio || 1))), h = Math.round(w * V / W), T = performance.now(), fk = .9 + .07 * Math.sin(T * .0071) + .05 * Math.sin(T * .0173 + 1) + .03 * Math.sin(T * .031 + 2);
        if (X.cv.width !== w || X.cv.height !== h) { X.cv.width = w; X.cv.height = h; X.sc.width = w >> 1; X.sc.height = h >> 1; }
        g.viewport(0, 0, w, h); const R = r => r ? [r.left / k, r.top / k, r.right / k, r.bottom / k] : [0, 0, 0, 0], VH = V / k, dn = B.k ? Math.max(0, (B.k.top + B.k.bottom) / 2 / k - 680) / 2 : 0, pp = new Float32Array(NL * 4), dd = new Float32Array(NL * 4), cc = new Float32Array(NL * 3);
        A.slice(0, NL).forEach((l, i) => {                                    // 책상 자리 → 위에서 내려다본 자리 (책상 뒤쪽 = 화면 위 밖)
            const x = 960 + (l.x - 960) * 1.35, y = dn + (l.rope ? -140 : Math.max(-320, -120 + (l.z - 212) * 1.07)), m = l.fire ? fk : 1, v = l.rope ? [300, 260, .1 * l.n] : l.fire ? [120, 170, 1.05] : l.shade ? [330, 420, .8] : [430, 560, 1], a = v[2] * m * (l.far ? .6 : 1);
            pp.set([x, y, v[0], v[1]], i * 4); dd.set(l.fire || l.rope || l.shade ? [0, 0, 1, 0] : [l.dx * 800, 540, -430, 1], i * 4); cc.set(l.fire ? l.c.map(v => v * a) : [l.c[0] * a, l.c[1] * a * .77, l.c[2] * a * .69], i * 3);
        });
        g.uniform2f(X.u('wh'), 1920, VH); g.uniform4f(X.u('K'), ...R(B.t ? null : B.k)); g.uniform4f(X.u('G'), ...R(B.t ? null : B.g)); g.uniform1f(X.u('sp'), B.sp / k); g.uniform4fv(X.u('P'), pp); g.uniform4fv(X.u('D'), dd); g.uniform3fv(X.u('C'), cc); g.uniform1i(X.u('n'), Math.min(NL, A.length));
        tone(A.length, pp, dd, cc, k);
        for (const md of [1, 0]) { g.uniform1f(X.u('md'), md); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); if (md) X.c2.drawImage(X.cv, 0, 0, X.sc.width, X.sc.height); }
        const a = 12, cut = r => r ? `M${r.left + a} ${r.top}H${r.right - a}a${a} ${a} 0 0 1 ${a} ${a}V${r.bottom - a}a${a} ${a} 0 0 1 ${-a} ${a}H${r.left + a}a${a} ${a} 0 0 1 ${-a} ${-a}V${r.top + a}a${a} ${a} 0 0 1 ${a} ${-a}Z` : '';
        const wrap = (r, z) => `path(evenodd, "M${-4 * W} ${-4 * V}H${5 * W}V${5 * V}H${-4 * W}Z${cut(r && (z || r))}")`;
        [X.cv, X.sc].forEach(c => { c.style.clipPath = wrap(B.h); });
        const f = q('#diaryBook .flap-layer'), fr = box(f);                      // 넘어가는 쪽 = 쪽 넘기는 줄 밑으로 지나가요 (그 자리는 어둠을 비워 둬서 · 위로 지나가면 혼자 밝아요)
        if (fr) { const z = fr.width / f.offsetWidth || 1, h = B.h; f.style.clipPath = h ? wrap(h, { left: (h.left - fr.left) / z, right: (h.right - fr.left) / z, top: (h.top - fr.top) / z, bottom: (h.bottom - fr.top) / z }) : ''; }
    }
    /* 🔘 버튼 바탕 = 그 자리 불빛 색보다 조금 어둡게 (쪽 넘기는 줄 · ✕ · 다꾸 완성 · 커버 벗기기 → css --nd) */
    function tone(n, pp, dd, cc, k) {
        ['pageHeader', 'dkModeX', 'pgFin', 'ckOff'].forEach(id => {
            const e = document.getElementById(id), r = box(e); if (!r) return; const x = (r.left + r.width / 2) / k, y = (r.top + r.height / 2) / k, L = [.0042, .0046, .0125];
            for (let i = 0; i < Math.min(NL, n); i++) { const d = [pp[i * 4] - x, pp[i * 4 + 1] - y, pp[i * 4 + 2]], m = Math.hypot(...d), q = [dd[i * 4], dd[i * 4 + 1], dd[i * 4 + 2]], a = Math.hypot(...q) || 1, c = -(d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / m / a, cn = dd[i * 4 + 3] ? .02 + .98 * Math.pow(Math.max(0, Math.min(1, (c - .5) / .5)), 1.3) : 1, t = cn * d[2] / m * 1.4 / (1 + Math.pow(m / pp[i * 4 + 3], 2) * 1.7); for (let j = 0; j < 3; j++) L[j] += cc[i * 3 + j] * t; }
            const v = 'rgb(' + L.map(l => Math.round(Math.pow(Math.min(1, .007 + l * .2), 1 / 2.2) * 255)).join() + ')'; (id === 'pageHeader' ? document.querySelectorAll('#diaryBook .page-header') : [e]).forEach(e => { if (e.style.getPropertyValue('--nd') !== v) e.style.setProperty('--nd', v); });   // 쪽을 넘길 때 밑 장의 줄도 같은 색
        });
    }
    const up = () => !document.hidden && H.classList.contains('desk-show');
    function look1() {                                                       // 바뀐 게 있으면 그려요 → 바뀌었나
        if (!X && !(X = init())) return false;
        const B = look(), A = window.rdLamps ? rdLamps() : [], r = b => b ? [b.left, b.top, b.right, b.bottom].map(v => Math.round(v * 2)).join() : '-', s = [innerWidth, innerHeight, r(B.k), r(B.g), Math.round(B.sp), r(B.h), B.t, !!q('#diaryBook .flap-layer')].join('|'), ls = JSON.stringify(A), ch = s !== sig;
        if (ch || ls !== lit || A.some(l => l.fire)) { sig = s; lit = ls; draw(B, A); } return ch;
    }
    function frame() { raf = 0; if (!timer || !up()) return; if (look1()) quick = performance.now() + 300; if (performance.now() < quick) raf = requestAnimationFrame(frame); }   // 책이 움직이는 동안 (떠오르기 · 크기) 은 바로바로
    function tick() { timer = setTimeout(tick, 100); if (up() && look1() && !raf) { quick = performance.now() + 300; raf = requestAnimationFrame(frame); } }
    window.bookDark = on => { clearTimeout(timer); timer = 0; if (on) tick(); else setTimeout(() => { if (!timer) drop(); }, 800); };   // js/roomdark.js rdSet 이 불러요
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bookdark'] = true;
