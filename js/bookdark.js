/* 말랑달콤 다이어리 - js/bookdark.js
   🌙 불 끈 방의 다이어리모드 (도련 01-01 시안 190) : 책상에 켜 둔 불빛이 펼친 다이어리를 은은하게 비춰요 · 켠 것이 없으면 깜깜해요
   쓰는 부품 : roomdark · roomwin
   - 빛이 오는 쪽 = 책상에 놓인 자리 · 스탠드 갓이 보는 쪽 (↔ 돌리면 반대로) · 책 그림자는 빛 반대쪽
   - 🪟 커튼을 걷으면 = 창문 쪽이 밝고 반대로 갈수록 어두워져요 (그림자 · 낙엽 · 눈은 없어요 · 창문을 열어도 같아요 · 하루 · 계절 · 날씨 = 빛 색과 밝기 · js/roomwin.js RW.sky · 시안 218)
   - 🕯️ 스탠드 · 캔들 · 전구줄 = 놓인 자리 (왼쪽 · 오른쪽 · 앞 · 뒤) 에서 그 불빛 색이 책상과 책에 은은하게 번져요 (MOOD · 도련 01-02)
   - 화면에만 덮는 두 겹 (어둠 = 곱하기 · 반짝임 = 스크린 · css .nd-cv) → 저장하는 그림 · 공유하는 그림은 그대로 · 버튼과 창은 이 위 · 쪽 넘기는 줄은 책과 같이 이 아래 (종이보다 아주 조금만 밝게 · 도련 01-02)
   - 계산 = 책 자리나 불빛이 바뀔 때만 · 캔들 · 깜빡이는 전구줄 · 구름이 있으면 1초 10번 · 커튼이 움직이거나 번개 = 1초 30번 */
(function () {
    const NL = 12, LW = 1280, H = document.documentElement, q = s => document.querySelector(s);
    let X = null, timer = 0, sig = '', lit = '', quick = 0, raf = 0;
    const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 wh;uniform vec4 K,G,Q,F,P[${NL}],D[${NL}];uniform vec3 C[${NL}],am,W,Ws;uniform float wd,rm,mo[${NL}];uniform float sp,md,wk;uniform int n;
float sd(vec2 p,vec4 b,float r){vec2 c=(b.xy+b.zw)*.5,h=(b.zw-b.xy)*.5-r,d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float up(float d,float w){float s=clamp(-d/w,0.,1.);return sqrt(1.-(1.-s)*(1.-s));}
float fall(vec2 p){vec2 d=(p-vec2(wd<0.?2070.:-150.,120.))*vec2(1.,.80);return .30+1.08*exp(-pow(length(d)/1120.,1.55));}
float fl(vec2 p){return F.z>F.x?step(F.x,p.x)*step(p.x,F.z)*step(G.y,p.y)*step(p.y,G.w):0.;}
float hi(vec2 p){if(fl(p)>.5){float u=clamp((F.w>0.?F.z-p.x:p.x-F.x)/90.,0.,1.);return 22.+13.*sqrt(1.-(1.-u)*(1.-u))*(1.-.35*u);}float h=K.z>K.x?9.*up(sd(p,K,14.),6.):0.;if(G.z>G.x){float t=20.;if(sp>0.){float d=abs(p.x-sp),w=max(60.,max(G.z-sp,sp-G.x));t=16.+14.*sin(min(1.,d/w)*2.67+.25)-9.*exp(-d*d/1156.);}h=max(h,t*up(sd(p,G,6.),4.));}return h;}
void main(){vec2 p=vec2(v.x,1.-v.y)*wh;float h=hi(p),bar=Q.z>Q.x?smoothstep(.7,-.7,sd(p,Q,12.)):0.;vec3 N=normalize(vec3(vec2(hi(p-vec2(1.5,0.))-hi(p+vec2(1.5,0.)),hi(p-vec2(0.,1.5))-hi(p+vec2(0.,1.5)))*(1.-bar),3.));
 float bk=K.z>K.x?smoothstep(.7,-.7,sd(p,K,14.)):0.,pg=G.z>G.x?smoothstep(.7,-.7,sd(p,G,6.)):0.;vec2 m=(K.xy+K.zw)*.5;vec3 L=vec3(0.),S=vec3(0.);
 for(int i=0;i<${NL};i++){if(i>=n)break;vec3 d=vec3(P[i].xy,P[i].z)-vec3(p,h);float r=length(d);d/=r;float cn=1.;if(D[i].w>.5){float c=dot(-d,normalize(D[i].xyz));cn=.02+.98*pow(clamp((c-.5)/.5,0.,1.),1.3);}
  float at=1./(1.+pow(r/P[i].w,2.)*1.7);vec2 f=(m-P[i].xy)*13.5/P[i].z;f*=min(1.,46./max(1.,length(f)));float sh=(1.-smoothstep(-15.,15.,sd(p-f,K,14.)))*(1.-bk)*step(K.x,K.z-1.),s2=G.z>G.x?(1.-smoothstep(-5.,5.,sd(p-f*.35,G,6.)))*(1.-pg)*bk:0.;
  vec2 e=p-P[i].xy;L+=C[i]*mo[i]/(1.+dot(e,e)/384400.)*(1.-.35*sh);vec3 c=C[i]*at*cn;L+=c*clamp(dot(N,d),0.,1.)*1.4*(1.-.72*sh)*(1.-.5*s2);S+=c*pow(max(0.,dot(N,normalize(d+vec3(0.,0.,1.)))),38.)*(bk*(1.-pg)*.5+(1.-bk)*.05+pg*.03);}
 if(W.y>0.){float g=fall(p);vec2 d=normalize(vec2(wd,.28));vec3 s=normalize(vec3(-d,.95));float l=clamp(dot(N,s)/s.z,0.,1.5),sh=K.z>K.x?(1.-smoothstep(-20.,16.,sd(p-d*24.,K,14.)))*(1.-bk):0.;L+=W*g*mix(1.,l,.40)*(1.-.34*sh);S+=Ws*g*pow(max(0.,dot(N,normalize(s+vec3(0.,0.,1.)))),22.)*(bk*(1.-pg)*.10+.012);}
 L+=am;L=mix(L,vec3(1.,.985,.965),rm);S*=1.-rm;L=mix(L,L*1.25+.004,bar);S*=1.-bar;vec3 c=md<.5?pow(min(L,1.),vec3(1./2.2)):pow(L*.5+S,vec3(1./2.2))-pow(L*.5,vec3(1./2.2));c=md<.5?mix(c,vec3(1.),wk):c*(1.-wk);o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
    function init() {
        const X0 = glOpen(FS, { name: '다이어리 빛', lost: () => drop() }); if (!X0) return null; const sc = document.createElement('canvas');
        X0.cv.className = 'nd-cv m'; sc.className = 'nd-cv s'; [X0.cv, sc].forEach(c => { c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); });
        return Object.assign(X0, { sc, c2: sc.getContext('2d') });
    }
    function drop() { if (X) { X.cv.remove(); X.sc.remove(); X = null; sig = ''; } }
    const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 ? r : null; };
    const seen = e => { for (let x = e; x && x !== document.body; x = x.parentElement) if (+getComputedStyle(x).opacity < .1) return false; return getComputedStyle(e).visibility === 'visible'; };
    /* 넘어가는 종이 F = [왼쪽, 오른쪽, 말린 쪽 (1 오른쪽 · -1 왼쪽)] : 아래 펼침면의 가운데 그늘을 안 그리고 제 모양(한쪽이 둥글게 말린 종이)으로 빛을 받아요 (비쳐 보이던 것 · 도련 01-02) */
    /* 지금 책 자리 : 겉(표지) · 속지 · 접힌 곳 · 쪽 넘기는 줄 */
    function look() {
        const pg = box(q('#canvasArea')), cov = box(q('#coverPage')), back = box(q('#innerPage .dy-cov')), fold = box(q('#dyFront .dy-fold')), turning = !!q('#diaryBook .cvf') || [...document.querySelectorAll('#diaryBook :is(.dk-fold, .cv-back, .cv-swing)')].some(box), hd = q('#pageHeader'), hr = box(hd);
        const fe = back && !turning && q('#diaryBook .flap.page-back'), fr = box(fe);
        return { f: fr ? [fr.left, fr.right, fe.classList.contains('dir-next') ? 1 : -1] : null, k: back || cov || pg, g: back ? pg : null, sp: back && fold ? fold.left + fold.width / 2 : 0, h: hr && back && !turning && seen(hd) ? hr : null, t: turning };   // t = 표지를 넘기는 중 (책 테두리 빛 · 그림자를 안 그려요 · 넘어가는 표지와 자리가 달라서)
    }
    const BASE = [.0042, .0046, .0125], fall = (x, y, sd) => .30 + 1.08 * Math.exp(-Math.pow(Math.hypot(x - (sd < 0 ? 2070 : -150), (y - 120) * .8) / 1120, 1.55));   // 셰이더의 fall 과 같아요
    const MOOD = l => l.scr ? .03 : l.rope ? .22 : l.fire ? .20 : .17, mo = new Float32Array(NL), TINT = c => { const m = Math.max(...c, .001), w = Math.max(0, Math.min(1, (c[0] - c[2]) / m * 2)); return c.map((v, i) => Math.pow(v / m, 1.45) * m * (1 - w * [0, .16, .22][i])); };   // 번지는 세기 · 불빛 색을 조금 더 또렷하게 (붉은 쪽은 더 따뜻하게)
    let sky = null, dim = 1, lit1 = 0;                                       // lit1 = 방 불이 켜진 만큼 (커튼을 걷어 둔 채 불을 켰을 때)
    function draw(B, A) {
        const g = X.g, W = innerWidth, V = innerHeight, k = W / 1920, w = Math.round(Math.min(LW, W * (devicePixelRatio || 1))), h = Math.round(w * V / W);
        if (X.cv.width !== w || X.cv.height !== h) { X.cv.width = w; X.cv.height = h; X.sc.width = w >> 1; X.sc.height = h >> 1; }
        g.viewport(0, 0, w, h); const R = r => r ? [r.left / k, r.top / k, r.right / k, r.bottom / k] : [0, 0, 0, 0], VH = V / k, dn = B.k ? Math.max(0, (B.k.top + B.k.bottom) / 2 / k - 680) / 2 : 0, pp = new Float32Array(NL * 4), dd = new Float32Array(NL * 4), cc = new Float32Array(NL * 3);
        A.slice(0, NL).forEach((l, i) => {                                    // 책상 자리 → 위에서 내려다본 자리 (책상 뒤쪽 = 화면 위 밖)
            const x = 960 + (l.x - 960) * 1.1 + (l.fire ? l.fire.l * 14 : 0), y = dn + (l.rope ? -140 : l.far ? -70 : 10 + (Math.max(212, l.z) - 212) * 1.5), m = l.fire ? l.fire.h : 1, v = l.rope ? [300, 260, .1 * l.n] : l.fire ? [150, 230, 1.05] : l.scr ? [300, 480, .9] : l.shade ? [330, 420, .8] : [430, 560, 1], a = v[2] * m * (l.far ? .6 : 1) * dim;
            pp.set([x, y, v[0], v[1]], i * 4); dd.set(l.fire || l.rope || l.shade || l.scr ? [0, 0, 1, 0] : [l.dx * 800, 540, -430, 1], i * 4); cc.set((l.fire || l.scr ? l.c : TINT(l.c)).map(v => v * a), i * 3); mo[i] = MOOD(l);
        });
        g.uniform2f(X.u('wh'), 1920, VH); g.uniform4f(X.u('K'), ...R(B.t ? null : B.k)); g.uniform4f(X.u('G'), ...R(B.t ? null : B.g)); g.uniform4f(X.u('Q'), ...R(B.h)); g.uniform4f(X.u('F'), ...(B.f ? [B.f[0] / k, 0, B.f[1] / k, B.f[2]] : [0, 0, 0, 0])); g.uniform1f(X.u('sp'), B.sp / k); g.uniform4fv(X.u('P'), pp); g.uniform4fv(X.u('D'), dd); g.uniform3fv(X.u('C'), cc); g.uniform1i(X.u('n'), Math.min(NL, A.length)); g.uniform1fv(X.u('mo'), mo); g.uniform1f(X.u('wk'), RW.tone()); g.uniform1f(X.u('rm'), lit1); g.uniform3fv(X.u('am'), BASE); g.uniform3fv(X.u('W'), sky ? sky.w : [0, 0, 0]); g.uniform3fv(X.u('Ws'), sky ? sky.s : [0, 0, 0]); g.uniform1f(X.u('wd'), sky ? sky.sd : 1);   // 🪟 커튼을 걷었으면 창문 빛
        tone(A.length, pp, dd, cc, k);
        for (const md of [1, 0]) { g.uniform1f(X.u('md'), md); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); if (md) X.c2.drawImage(X.cv, 0, 0, X.sc.width, X.sc.height); }
    }
    /* 🔘 버튼 바탕 = 그 자리 불빛 색보다 조금 어둡게 (✕ · 다꾸 완성 · 커버 벗기기 → css --nd) */
    function tone(n, pp, dd, cc, k) {
        const day = RW.amb()[1] > .3 || RW.tone() > .5; H.classList.toggle('rd-day', day); if (day) return;      // 🪟 바깥빛으로 환하면 = 단추는 원래 색 (css :not(.rd-day))
        ['dkModeX', 'pgFin', 'ckOff'].forEach(id => {
            const e = document.getElementById(id), r = box(e); if (!r) return; const x = (r.left + r.width / 2) / k, y = (r.top + r.height / 2) / k, L = BASE.map((v, i) => v + (sky ? sky.w[i] * fall(x, y, sky.sd) : 0));
            for (let i = 0; i < Math.min(NL, n); i++) { const d = [pp[i * 4] - x, pp[i * 4 + 1] - y, pp[i * 4 + 2]], m = Math.hypot(...d), q = [dd[i * 4], dd[i * 4 + 1], dd[i * 4 + 2]], a = Math.hypot(...q) || 1, c = -(d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / m / a, cn = dd[i * 4 + 3] ? .02 + .98 * Math.pow(Math.max(0, Math.min(1, (c - .5) / .5)), 1.3) : 1, t = cn * d[2] / m * 1.4 / (1 + Math.pow(m / pp[i * 4 + 3], 2) * 1.7) + mo[i] / (1 + (d[0] * d[0] + d[1] * d[1]) / 384400); for (let j = 0; j < 3; j++) L[j] += cc[i * 3 + j] * t; }
            const v = 'rgb(' + L.map(l => Math.round(Math.pow(Math.min(1, .012 + l * .3), 1 / 2.2) * 255)).join() + ')'; if (e.style.getPropertyValue('--nd') !== v) e.style.setProperty('--nd', v);
        });
    }
    const up = () => !document.hidden && H.classList.contains('desk-show');
    function look1() {                                                       // 바뀐 게 있으면 그려요 → 바뀌었나
        if (!X && !(X = init())) return false;
        if (RW.live()) RW.step(performance.now(), null); sky = RW.sky(); dim = RW.live() ? .4 + .6 * RW.lk() : 1; lit1 = RW.live() ? Math.min(1, RW.rm() * 1.1) : 0;                 // 구름 · 번개 · 시각도 여기서 흘러가요 (책상이 안 보이는 동안)
        const B = look(), A = window.rdLamps ? rdLamps() : [], r = b => b ? [b.left, b.top, b.right, b.bottom].map(v => Math.round(v * 2)).join() : '-', s = [innerWidth, innerHeight, r(B.k), r(B.g), Math.round(B.sp), r(B.h), B.t, B.f].join('|'), ls = JSON.stringify(A) + (sky ? [...sky.w, ...sky.s].map(v => v.toFixed(2)) + sky.sd + RW.amb() : '') + dim.toFixed(2) + lit1.toFixed(2) + RW.tone().toFixed(3), ch = s !== sig;
        if (ch || ls !== lit || A.some(l => l.fire)) { sig = s; lit = ls; draw(B, A); } return ch;
    }
    function frame() { raf = 0; if (!timer || !up()) return; if (look1()) quick = performance.now() + 300; if (performance.now() < quick) raf = requestAnimationFrame(frame); }   // 책이 움직이는 동안 (떠오르기 · 크기) 은 바로바로
    function tick() { timer = setTimeout(tick, RW.live() && (RW.anim() || RW.bolt()) ? 33 : 100); if (up() && look1() && !raf) { quick = performance.now() + 300; raf = requestAnimationFrame(frame); } }
    window.bookDarkNow = () => { if (timer && up()) { quick = performance.now() + 300; if (!raf) raf = requestAnimationFrame(frame); } };   // 쪽을 넘기기 시작 = 빛도 바로 따라가요 (js/page.js beginCurl)
    window.bookDark = on => { clearTimeout(timer); timer = 0; if (on) tick(); else setTimeout(() => { if (!timer) drop(); }, 800); };   // js/roomdark.js rdSet 이 불러요
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['bookdark'] = true;
