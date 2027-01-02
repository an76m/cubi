/* 말랑달콤 다이어리 - js/roomwin.js
   🪟 커튼 · 창문 : 창문으로 드는 하루 빛 · 날씨 · 계절 · 바람 (도련 01-02 시안 195 ~ 197)
   쓰는 부품 : deskitem · roomdark · desk · pref · desklights
   - 창문은 화면 밖 왼쪽 (또는 오른쪽 · ⚙ 설정) 벽에 있어요 → 책상에는 들어온 빛과 그림자만 보여요
   - 상태 st : 0 커튼 침 (처음) → 1 커튼 걷음 → 2 창문까지 엶 · 여는 차례 · 닫는 차례가 정해져 있어요 (js/roomexit.js 전원 버튼 창)
   - 커튼을 걷으면 방 불은 저절로 꺼져요 (창문 빛만) · [방 불 켜기] 는 커튼을 걷어 둔 동안만 따로 기억 (lt) · 커튼을 치면 = 누를 때부터 화면 전체가 천천히 (TONE 초) 원래 책상으로 (pre = 커튼을 걷기 전 방 불)
   - 커튼 두 폭 (cur) 이 주름지며 모이고 · 창 한 짝 (wo) 이 옆으로 밀려요 · 햇빛이 기운 만큼 창 · 커튼 그림자도 비스듬해요 (wat)
   - 하루 · 계절 · 날씨 = 빛 값 (해 자리 · 색 · 세기 · 번짐) 을 먼저 섞고 그림은 한 번만 그려요 (light)
   - 그리기 = js/roomdark.js 의 그래픽 장치를 같이 써요 (소품 겉모양 · 깊이가 거기 있어요) : wvis 창 모양 × 소품 그림자 (굽기) → wlight 나무 · 비 · 눈 · 잎 그림자를 얹기
   - 굽기 = 5분마다 한 번 (스르르 겹쳐 바꿔요) · 소품을 옮길 때 · 커튼 · 창문을 움직일 때만 · 움직이는 날씨는 1초 24번 얹기만
   - 창문을 열면 들어와요 = 바람 세기만큼 (없음 안 들어옴 · 산들 가끔 · 센 많이) : 낙엽 · 벚꽃 · 비 = 소품 · 책상에 놓여 앱을 끌 때까지 그대로 (LAND · 메모리에만 · 어디에도 저장 안 해요) · 눈 = 녹아요 (MELT) · 소품 위에 놓인 것은 그 소품의 자식이라 옮기면 같이 가요
   - 날씨 = 앱을 켤 때 한 번 정하고 끌 때까지 그대로 (달마다 다른 확률 · 아래 MONTH · 관리센터에서 오늘 우리 지역 날씨를 줬으면 그것 = rwSky) · 새로 그리지 않는 것 = 움직임 줄이기를 켠 기기 */
(function () {
    const H = document.documentElement, mix = (a, b, t) => a + (b - a) * t, mx3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
    const calm = () => !!(window.calmMotion && calmMotion()), stage = () => document.getElementById('deskStage');
    /* ---------- 하루 : 시각마다 [방에 고루 퍼진 빛, 해 · 달빛 색, 방 불을 켰을 때의 몫, 어두운 정도] ---------- */
    const DAY=[[0,[.026,.036,.092],[.13,.20,.42],.86,1],[4,[.030,.042,.108],[.11,.17,.36],.86,1],[4.9,[.072,.096,.215],[.10,.15,.30],.8,.9],[5.6,[.19,.165,.32],[.30,.13,.16],.6,.7],[6.3,[.37,.275,.37],[.86,.36,.25],.4,.45],[7.5,[.58,.515,.55],[.78,.56,.30],.25,.2],[10,[.70,.655,.675],[.62,.53,.36],.15,.1],[12.5,[.765,.73,.735],[.58,.54,.42],.12,.08],[15.5,[.67,.595,.575],[.72,.53,.28],.16,.12],[17.3,[.44,.325,.32],[1.08,.55,.18],.3,.3],[18.35,[.33,.18,.245],[1.12,.31,.13],.42,.5],[19,[.185,.125,.26],[.34,.10,.14],.6,.72],[19.7,[.085,.092,.228],[.12,.11,.27],.78,.9],[21,[.040,.052,.128],[.10,.15,.33],.86,1],[24,[.026,.036,.092],[.13,.20,.42],.86,1]];
    const at = h => { h = ((h % 24) + 24) % 24; let i = 0; while (DAY[i + 1][0] < h) i++; const a = DAY[i], b = DAY[i + 1], t = (h - a[0]) / (b[0] - a[0]); return { amb: mx3(a[1], b[1], t), sun: mx3(a[2], b[2], t), rm: mix(a[3], b[3], t), dk: mix(a[4], b[4], t) }; };
    /* ---------- 계절 : 해 뜨는 시각 · 지는 시각 · 해 높이 · 빛 세기 · 빛 색 (봄 여름 가을 겨울) ---------- */
    const SN = [[6.25, 18.9, .37, 1, [1.03, .975, .985]], [5.25, 19.8, .46, 1.07, [1, 1, .965]], [6.6, 18, .33, 1, [1.06, .97, .84]], [7.67, 17.45, .23, .92, [.95, .985, 1.07]]];
    /* ---------- 날씨 : 해 · 달빛 세기, 구름에 씻긴 정도, 번짐, 방 밝기, 방 색, 해 자리를 가운데로, 밤 창밖 빛, 밤 방 밝기, 어두워진 정도 (맑음 · 흐림 · 비 · 천둥번개 · 눈) ---------- */
    const WX = [[1, 0, 0, 1, [1, 1, 1], 0, [0, 0, 0], 1, 0], [.40, .72, 1.25, .90, [1.005, .955, 1.03], .75, [.050, .046, .070], .95, .14], [.36, .80, .35, .70, [.87, .93, 1.09], .8, [.125, .092, .066], .86, .34], [.25, .88, .45, .47, [.80, .86, 1.14], .85, [.085, .072, .085], .74, .62], [.48, .66, .45, 1, [1, .99, 1.045], .7, [.165, .165, .215], 1.9, .06]];
    const AMT = [.06, .5, 1, .5], WIND = [0, .4, 1], SLOW = .42, TONE = 6.5, CURT = 4.2, SASH = 1.7;   // am 3 = 비 없이 번개만 · 걸리는 시간 (초)
    /* 달마다 날씨가 나올 몫 [맑음, 흐림, 비, 천둥번개, 눈] · 바람 [없음, 산들, 센] */
    const MONTH = [[50, 22, 5, 0, 23], [50, 23, 10, 0, 17], [50, 25, 22, 0, 3], [50, 25, 25, 0, 0], [52, 24, 24, 0, 0], [40, 28, 28, 4, 0], [24, 26, 40, 10, 0], [34, 26, 31, 9, 0], [46, 25, 27, 2, 0], [60, 22, 18, 0, 0], [50, 25, 23, 0, 2], [50, 22, 7, 0, 21]], BREEZE = [[38, 44, 18], [55, 37, 8], [34, 44, 22], [48, 37, 15]];
    const S = { st: 0, open: 0, wo: 0, cp: 0, wp: 0, cw: 0, cv: 0, tp: 1, pre: false, lt: false, rv: 1, sd: 1, wx: 0, am: 1, wd: 0, sn: 0, ss: 0, h: null };    // cp · wp = 커튼 · 창문이 움직인 만큼 (0 ~ 1) · cw = 커튼 흔들림 · tp = 원래 책상 색 (1) · rv = 방 불이 켜진 만큼 · ss = 1 눈이 천천히 · sd = 1 왼쪽 창 · -1 오른쪽 창 · h = 시험용 시각
    (function pick() {                                                       // 오늘 날씨 = 앱을 켤 때 한 번
        const d = new Date(); let s = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); const r = () => { s = (s * 16807 + 12345) % 2147483647; return s / 2147483647; }, of = L => { let n = r() * 100; return Math.max(0, L.findIndex(v => (n -= v) < 0)); }; r(); r();
        S.sn = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][d.getMonth()]; S.wx = of(MONTH[d.getMonth()]); S.am = S.wx === 3 && r() < .25 ? 3 : of([35, 45, 20]); S.ss = +(r() < .5); S.wd = S.wx === 3 ? 2 : of(BREEZE[S.sn]);
    })();
    /* 🌦 도련이 준 오늘 우리 지역 날씨 (관리센터 → 서버 → js/onedev.js 켜짐 연결의 첫 답) [날씨, 양, 바람, 눈 속도] · -1 = 저절로 · 켤 때 한 번만 받고 끌 때까지 그대로 */
    let sky = false;
    window.rwSky = w => {
        if (sky) return; sky = true; if (!Array.isArray(w) || !(w[0] >= 0 && w[0] <= 4)) return; S.wx = w[0]; if (w[1] >= 0 && w[1] <= (S.wx === 3 ? 3 : 2)) S.am = w[1]; else if (S.am === 3 && S.wx !== 3) S.am = 1;
        if (w[2] >= 0 && w[2] <= 2) S.wd = w[2]; if (w[3] === 0 || w[3] === 1) S.ss = w[3]; FLY.length = 0; M.stk = []; RW.dirty = true; if (live()) rdWin();
    };
    const KN = s => [[0, 0], [s[0] - 1.6, 4.4], [s[0] + 1.5, 7.5], [12.5, 12.5], [s[1] - 1.3, 17.3], [s[1] + 1.3, 19.9], [24, 24]], warp = (k, x) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] < x) i++; return mix(k[i][1], k[i + 1][1], cl((x - k[i][0]) / (k[i + 1][0] - k[i][0]))); };
    /* ---------- 셋을 섞기 → { amb, sun, rm, dk, soft, A 해, B 달 { w 몫, e 높이, k 방향 } } ---------- */
    function light(hr) {
        const sn = SN[S.sn], w = WX[S.wx], h = warp(KN(sn), hr), D = at(h), s = (h - 5.3) / 13.95, m = (((h - 19.5) % 24 + 24) % 24) / 9.9, day = ss(5, 7, h) * (1 - ss(18.3, 19.8, h)), nt = 1 - day, lum = v => v[0] * .35 + v[1] * .45 + v[2] * .2, tn = sn[4], wet = S.wx === 2 || S.wx === 3 ? AMT[S.am] - .5 : 0, sw = S.wx === 4 ? AMT[S.am] - .5 : 0;
        const sky = D.amb.map(v => v / Math.max(lum(D.amb), .001)), L = lum(D.sun), la = lum(D.amb), am = mix(w[3], w[7], nt) * (1 - .34 * wet - .10 * sw), sm = 1 - .35 * wet - .3 * sw;
        D.sun = D.sun.map((v, i) => (mix(v, L * mix(sky[i], 1, .35), w[1]) * w[0] * sn[3] * tn[i] * mix(1, .42, nt * w[1]) + w[6][i] * nt) * sm);
        D.amb = D.amb.map((v, i) => (mix(v, la * mix(sky[i], 1, .45), w[1] * .55 * day) * w[4][i] * mix(1, tn[i], .45) + (S.wx === 4 ? [.012, .011, .016][i] * nt : 0)) * am);
        D.dk = cl(D.dk + w[8] * day + wet * .3 * day + sw * .1); D.rm = cl(D.rm + w[8] * .5 * day, 0, .9); const P = (e, k, q) => ({ e: mix(e, .2, w[5]), k: mix(k, .62, w[5]), w: q });
        return Object.assign(D, { h, soft: w[2] + Math.max(0, sw) * 1.1, A: P(.07 + sn[2] * Math.sin(Math.PI * cl(s)), mix(.86, .47, cl(s)), ss(4.8, 5.8, h) * (1 - ss(19.2, 20.3, h))), B: P(.13 + .2 * Math.sin(Math.PI * cl(m)), mix(.8, .5, cl(m)), h > 12 ? ss(19.3, 20.5, h) : 1 - ss(4.5, 5.6, h)) });
    }

    /* ---------- 셰이더 (그림 좌표 · 소품 깊이 = js/roomdark.js 와 같아요 · 오른쪽 창 = 좌우를 뒤집어 계산) ---------- */
    const HD = '#version 300 es\nprecision highp float;in vec2 v;', COM = `uniform sampler2D N,M;uniform vec4 rg,wv,sv;uniform float sd,open,wo,soft,cw;const float X0=500.;
vec2 wld(vec2 u){return rg.xy+u*rg.zw;}vec3 pos(vec2 w,vec3 m){return vec3(sd>0.?w.x:1920.-w.x,w.y-m.g*255.,m.r*600.);}
vec3 nor(vec2 u){vec2 q=(texture(N,u).rg*255.-128.)/127.;return vec3(q.x*sd,q.y,sqrt(max(.04,1.-dot(q,q))));}
vec2 wat(vec3 p,vec2 L){float t=p.x+X0,y=p.y-t*L.x-95.;return vec2(p.z+t*L.y-850.-y*L.x*.62,y);}
float bx(float x,float h,float s){return smoothstep(h+s,h-s,abs(x));}
/* 커튼 두 폭 : x 끝자락 자리 · y 걷힌 정도 · z 천을 지나온 빛 (주름마다 굵기 · 간격이 달라요 · 위는 촘촘 · 아래는 퍼져요) */
vec3 cur(vec2 w,float s){float wy=clamp(w.y,-292.,292.),y=(wy+292.)/584.,sg=w.x<0.?-1.:1.,o=clamp(open+sg*.05*sin(3.1416*open),0.,1.),H=262.;
 float e=H*(o*.90-.03)-cw*88.*y*y-cw*16.*sin(3.1416*y)+(3.+7.*o)*sin(y*5.+sg*1.3)*y+o*(1.-o)*10.*sin(y*9.+sg);
 float wd=max(H-e,18.),q=clamp((H-abs(w.x))/wd,-.2,1.2),n=mix(7.,8.5,step(0.,sg)),f=q*n+.34*sin(q*11.+sg*2.)+.10*sin(y*4.+q*17.)*(.3+y)+cw*.5*y*sin(q*9.);
 float r=.5+.5*cos(f*6.2832),pl=pow(r,1.7)*(.75+.25*sin(f*1.7+2.)),fine=.5+.5*cos(f*18.85+1.);float amp=smoothstep(26.,120.,wd);
 float z=mix(.20,.06+.58*pl+.05*fine*(1.-r),amp);z*=1.-.30*smoothstep(.10,.0,y);float d=abs(w.x)-e;z*=1.-.55*exp(-pow((d-9.)/11.,2.));
 return vec3(e,smoothstep(e+s*.9,e-s*.9,abs(w.x)),z);}
float win(vec3 p,vec2 L){float t=p.x+X0;if(t<0.)return 0.;vec2 w=wat(p,L);float s=(5.+t*.0052)*(1.+soft);vec2 h=vec2(262.,292.);
 float a=bx(w.x,h.x,s)*bx(w.y,h.y,s);if(a<.002)return 0.;
 /* 창 두 짝 : 왼쪽 = 붙박이 · 오른쪽 = 옆으로 밀리는 짝 (wo) · 짝마다 테두리 · 창살 · 유리 */
 float cx=131.-250.*wo,dx=w.x-cx,h1=(1.-bx(w.y+98.,6.,s))*(1.-bx(w.y-98.,6.,s)),f1=smoothstep(s,-s,w.x),f2=bx(dx,131.,s);
 a*=mix(1.,h1*(1.-bx(w.x+139.,6.,s))*.86,f1)*mix(1.,h1*(1.-bx(dx-4.,6.,s))*.86,f2)*(1.-bx(w.x+6.,12.,s))*(1.-bx(abs(dx)-120.,12.,s))*1.14;
 vec3 q=cur(w,s);return a*mix(q.z,1.,q.y)*smoothstep(0.,.10,open);}
`;
    const FS = {
        /* 굽기 : 창 모양 × 소품 그림자 (R 해 · G 달) · 빛줄기 (B · A) */
        wvis: HD + COM + `out vec4 o;uniform sampler2D O;uniform vec2 LA,LB;uniform float wa,wb,fine;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float occ(vec3 p,vec3 n,vec2 L,float j){vec3 S=vec3(-1.,-L.x,L.y);float d=0.;p+=n*3.;vec2 z0=vec2(textureSize(O,0));for(int i=0;i<44;i++){if(float(i)>=fine)break;float f=(float(i)+j)/fine,t=4.+f*f*560.;vec3 c=p+S*t;vec2 s=(vec2(sd>0.?c.x:1920.-c.x,c.y+(c.z>90.?min(200.,c.z*.5):0.))-rg.xy)/rg.zw;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float g=texelFetch(O,ivec2(s*z0),0).r*600.-c.z,b=3.+t*.02;d+=smoothstep(b,b+4.+t*.03,g)*smoothstep(130.,95.,g);}return 1.-smoothstep(.15,1.6,d);}
float ray(vec2 w,float z0,vec2 L,float j){float a=0.;for(int i=0;i<9;i++){float z=mix(z0,820.,(float(i)+j)/9.);a+=win(vec3(sd>0.?w.x:1920.-w.x,w.y-min(200.,z*.5),z),L);}return a/9.;}
void main(){vec3 m=texture(M,v).rgb;vec2 q=wld(v);vec3 p=pos(q,m),n=nor(v);float j=ign(gl_FragCoord.xy);o=vec4(0.);
 if(wa>.003){float w=win(p,LA);o.r=w>.004?w*occ(p,n,LA,j):0.;o.b=ray(q,p.z,LA,j);}if(wb>.003){float w=win(p,LB);o.g=w>.004?w*occ(p,n,LB,j):0.;o.a=ray(q,p.z,LB,j);}}`,
        wblur: HD + `out vec4 o;uniform sampler2D T,M;uniform vec2 px;void main(){float z=texture(M,v).r*600.,W=0.;o=vec4(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 d=vec2(x,y);float k=exp(-dot(d,d)/4.)*exp(-abs(texture(M,v+d*px).r*600.-z)/16.);o+=texture(T,v+d*px)*k;W+=k;}o/=W;}`,
        /* 얹기 : 구워 둔 것 (T 지금 · T0 바로 앞 5분) 위에 나무 · 비 · 눈 · 잎 그림자 → a 빛 (√(E/2)) · b 반짝임 */
        wlight: HD + COM + `layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform sampler2D T,T0,BN,TR,EV;uniform vec2 LA,LB;uniform vec3 amb,cs;uniform float wa,wb,fd,tm,rp,sp,sps,dkk,drift,wnd,gust,amt,flash,leafk,petk,mvk;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.31));}
/* 💧 맺힌 방울 · 멈췄다 아래로만 흐르는 방울 · 창밖 빗줄기 */
float rain(vec2 w,float t,float gk){float b=0.,d=0.;
 for(int i=0;i<2;i++){float c=i==0?27.:16.;vec2 q=w/c+float(i)*7.7,id=floor(q),r=h2(id);float lf=fract(tm*(.04+r.x*.05)+r.y),a=smoothstep(0.,.1,lf)*smoothstep(1.,.75,lf)*step(mix(.80,.34,amt),h1(id+3.1));vec2 f=(fract(q)-.5-(r-.5)*.55)*c;float R=(i==0?4.9:3.)*(.55+.6*r.y),l=length(f*vec2(1.,.88));b+=a*smoothstep(R*.8,0.,l);d+=a*smoothstep(R*1.55,R*.9,l)*smoothstep(R*.3,R*.9,l);}
 for(int i=0;i<3;i++){float c=i==0?71.:i==1?49.:37.,X=w.x/c+float(i)*3.3,id=floor(X),r=h1(vec2(id,float(i)+2.)),r2=h1(vec2(id,float(i)+9.));if(h1(vec2(id,float(i)+5.))>mix(.22,.95,amt))continue;float T=t*(.045+.075*r)+r2*7.,n=floor(T),N=4.+floor(r2*5.),u=fract(T)*N,y=(floor(u)+smoothstep(mix(.55,.2,amt),1.,fract(u)))/N*1250.-560.;float x=(fract(X)-.5)*c+(h1(vec2(id,n))-.5)*c*.5+sin(w.y*.024+r*40.+n)*3.6+sin(w.y*.07+r*9.)*1.3,dy=w.y-y,up=smoothstep(-240.,0.,dy)*step(dy,0.),h=length(vec2(x,dy*.7));b+=smoothstep(2.3,0.,abs(x))*up*.5+smoothstep(4.4,0.,h);d+=smoothstep(5.2,2.6,abs(x))*smoothstep(1.,2.6,abs(x))*up*.55+smoothstep(7.5,4.6,h)*smoothstep(2.,4.6,h);}
 float s=0.;for(int i=0;i<2;i++){float c=i==0?23.:15.,X=(w.x-w.y*(.05+.55*wnd))/c+float(i)*9.1,id=floor(X),r=h1(vec2(id,float(i)+21.));float Y=(w.y-tm*(880.+380.*r))/230.+r*9.,j=floor(Y),k=h1(vec2(id,j+float(i)*3.));float f=fract(Y);s+=step(1.-mix(.10,.62,amt),k)*smoothstep(1.5,.2,abs((fract(X)-.5)*c+(k-.5)*6.))*smoothstep(.0,.25,f)*smoothstep(.62,.4,f);}
 return mix(1.,1.-.60*min(d,1.)+1.05*min(b,1.2),gk)*(1.-.30*min(s,1.));}
/* ❄️ 눈송이마다 빠르기 · 크기 · 흔들림이 달라요 */
float snow(vec2 w){float o=0.;for(int i=0;i<5;i++){float f=float(i),c=62.-f*9.;vec2 q=w;q.x-=drift*(1.15-f*.15)-f*31.+sin(tm*.5+f*2.1+w.y*.005)*10.;float id=floor(q.x/c),s=h1(vec2(id,f+40.));q.y-=sps*(235.-f*33.)*(.42+1.05*s);vec2 e=vec2(c,c*1.5),k=vec2(id,floor(q.y/e.y)),r=h2(k+f*13.);vec2 g=(fract(q/e)-.5-(r-.5)*vec2(.4,.6))*e;g.x+=sin(tm*(.9+1.6*r.x)+r.y*6.3)*c*.13;float R=(8.4-f*1.25)*(.55+.65*r.y)*mix(.85,1.15,amt);o+=smoothstep(R*1.6,R*.3,length(g))*step(1.-mix(.15,.88,amt),h1(k+5.+f));}return 1.-.54*min(o,1.);}
/* 🍁🌸 날리는 잎 */
float fly(vec2 w,float c,float v,vec2 R,float dens,float sd){vec2 q=w;q.x-=drift*1.5+sin(tm*.7+w.y*.008+sd)*22.;float id=floor(q.x/c),s=h1(vec2(id,sd));q.y-=sp*v*(.55+.9*s)-sin(tm*1.1+s*9.)*14.;vec2 k=vec2(id,floor(q.y/c)),r=h2(k+sd);float a=tm*(.5+r.x)+drift*.013*(r.y+.4)+r.y*6.3;vec2 f=(fract(q/c)-.5-(r-.5)*.5)*c;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f/R;f.y/=.3+.7*abs(cos(a*1.3+r.x*5.));float d=abs(f.y)-(1.-f.x*f.x);d=min(d,max(abs(f.y)-.10,abs(f.x+1.2)-.42));return 1.-.74*smoothstep(.22,-.25,d)*step(1.-dens,h1(k+8.+sd));}
float mv(vec3 p,vec2 L){vec2 w0=wat(p,L);if(abs(w0.x)>300.||abs(w0.y)>330.)return 1.;vec2 w=vec2(w0.x/L.y,w0.y+w0.x*L.x/L.y),u0=vec2(w0.x/600.+.5,w0.y/640.+.5);float o=1.;
 vec2 sw=vec2(sin(tm*1.55+w0.y*.008+w0.x*.005)+.5*sin(tm*3.3+w0.y*.021)+gust*1.3,.55*sin(tm*2.1+w0.x*.011)+.35*sin(tm*4.1+w0.x*.03))*wnd*(.5+gust)*13.;o*=1.-dot(textureLod(TR,u0+sw/vec2(600.,640.),1.7+soft*.8),sv)*.64*(.42+.58*wv.x);
 if(wv.z>.01)o*=rain(w,rp,max(step(w0.x,0.),step(abs(w0.x-131.+250.*wo),131.)));if(wv.w>.01)o*=snow(w);
 if(leafk>.01){o*=fly(w,205.,62.,vec2(17.,8.5),leafk*.62,1.);o*=fly(w,138.,84.,vec2(11.5,6.),leafk*.55,7.);}if(petk>.01){o*=fly(w,112.,52.,vec2(9.5,6.5),petk*.7,3.);o*=fly(w,78.,70.,vec2(6.5,4.6),petk*.6,5.);}
 return mvk>.5?o*(1.-.96*texture(EV,u0).a):o;}
void one(vec2 L,vec3 C,float vis,float sf,vec3 n,vec3 V,vec3 p,float s,bool tb,inout vec3 E,inout vec3 X){vec3 S=normalize(vec3(-1.,-L.x,L.y));float d=dot(n,S);E+=C*vis*clamp((d+.12)/(S.z+.12),0.,1.7);vec3 h=normalize(S+V);float ed=1.001-n.z;
 if(!tb){float g=mix(8.,70.,s*s);X+=C*vis*s*(pow(max(.0001,dot(n,h)),g)*(.25+g*.02)+pow(ed,1.3)*smoothstep(.1,.9,d)*.9);if(s>.97){float f=fract((p.x*.9+p.y)/190.);X+=C*vis*(smoothstep(.6,.7,f)*smoothstep(.98,.88,f)*.22);}}else X+=C*vis*.05;X+=C*sf*.15*wv.x;}
/* 천이 덮은 만큼 */
float veil(vec3 p,vec2 L){vec2 w=wat(p,L);return(1.-cur(w,8.+(p.x+X0)*.004).y)*bx(w.x,268.,10.)*bx(w.y,296.,14.);}
void main(){vec4 m4=texture(M,v);vec3 m=m4.rgb,n=nor(v),p=pos(wld(v),m);float s=m.b,sc=1.-m4.a;vec4 t=mix(texture(T0,v),texture(T,v),fd),bn=texture(BN,v);vec3 V=normalize(vec3((960.-p.x)*.25,-360.,900.));bool tb=n.y<-.8&&s<.44;
 vec3 cT=mix(vec3(1.),vec3(1.20,.80,.86),veil(p,wa>=wb?LA:LB));float side=mix(1.10,.84,smoothstep(0.,1920.,p.x));vec3 E=amb*side*(1.-.10*n.y-.16*n.x)*mix(1.,open,dkk),X=vec3(0.);E+=cs*(wa*bn.r+wb*bn.g)*vec3(.20,.165,.17);float q=0.;
 if(wa>.003){float k=t.r>.004?t.r*mv(p,LA):0.;one(LA,cs*cT*wa,k,t.b,n,V,p,s,tb,E,X);q=max(q,k*wa);}if(wb>.003){float k=t.g>.004?t.g*mv(p,LB):0.;one(LB,cs*cT*wb,k,t.a,n,V,p,s,tb,E,X);q=max(q,k*wb);}
 E+=vec3(.72,.80,1.12)*flash*(.20*side+1.15*q);float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;a=vec4(sqrt(min(E*(1.-sc)*.5,1.))+g,sc);   /* 비침 자리 = 💻 켜진 화면 (js/roomdark.js show) */
 b=vec4(sqrt(min(X*(1.-sc),1.))+g,1.);}`
    };

    /* ---------- 창밖 나무 그림자 (봄 벚꽃 · 여름 잎 · 가을 단풍 · 겨울 가지 = 그림 한 장의 네 칸) ---------- */
    function trees(g) {const N=512,out=new Uint8Array(N*N*4),ro=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
     [0,1,2,3].forEach(k=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),r=ro(77+k*31),tips=[];x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';
      const br=(X,Y,a,l,w,d)=>{let px=X,py=Y;for(let i=0;i<5;i++){a+=(r()-.5)*.34;const nx=px+Math.cos(a)*l/5,ny=py+Math.sin(a)*l/5;x.lineWidth=w*(1-i*.11);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;if(d<3||r()<.6)tips.push([px,py,a]);if(d<4&&i>0&&r()<(k===3?.78:.66))br(px,py,a+(r()<.5?-1:1)*(.45+r()*.55),l*(.5+r()*.18),w*.56,d+1)}};
      br(540,40,2.72,430,13,0);br(530,150,2.95,300,9,1);if(k!==0)br(-20,-10,.72,250,8,1);
      const leaf=(X,Y,a,s)=>{x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.5,-s*.42,s,0);x.quadraticCurveTo(s*.5,s*.42,0,0);x.fill();x.restore()};
      const five=(X,Y,a,s,n)=>{for(let i=0;i<n;i++){const b=a+i*6.283/n;leaf(X,Y,b,s)}};
      tips.forEach(([X,Y,a])=>{if(k===0){for(let i=0;i<2;i++)if(r()<.72)five(X+(r()-.5)*34,Y+(r()-.5)*34,r()*6,13+r()*7,5)}else if(k===1){for(let i=0;i<2;i++)leaf(X,Y,a+(r()-.5)*2.4,24+r()*17)}else if(k===2){if(r()<.5)for(let i=-2;i<=2;i++)leaf(X,Y,a+r()*.2+i*.62,(20+r()*7)*(1-Math.abs(i)*.17))}});
      const d=x.getImageData(0,0,N,N).data;for(let i=0;i<N*N;i++)out[i*4+k]=d[i*4+3]});
     const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,N,N,0,g.RGBA,g.UNSIGNED_BYTE,out);g.generateMipmap(g.TEXTURE_2D);for(const q of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,q,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);return t}

    /* ---------- 바람 · 번개 · 구름 ---------- */
    const M = { rp: 50, sp: 20, sps: 20, dr: 0, gu: 0, fl: 0, cp: 0, ft: -9, nx: 0, t: 0, last: 0, stk: [] }, hsh = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); }, nz = t => { const i = Math.floor(t), f = t - i; return mix(hsh(i), hsh(i + 1), f * f * (3 - 2 * f)); };
    function sim(t, dt) {
        const wn = WIND[S.wd], a = AMT[S.am]; M.gu = cl(nz(t * .42) * 1.5 - .35 + .35 * nz(t * 1.3 + 9)); M.dr += dt * wn * (70 + 260 * M.gu); M.rp += dt * (.75 + .9 * a); { const v = dt * (.8 + .35 * a + .25 * wn); M.sp += v; M.sps += v * (S.ss ? SLOW : 1); } M.cp = S.wx ? 0 : .42 * ss(.5, .85, nz(t * (.10 + .22 * wn) + 40));
        if (S.wx === 3) { if (t > M.nx) { if (M.nx) M.ft = t; M.nx = t + 4.5 + hsh(Math.floor(t)) * 6; } } else M.nx = 0;
        const d = t - M.ft, pk = (a, k) => d > a ? k * Math.exp(-(d - a) * (d - a < .05 ? 0 : 5.5)) : 0; M.fl = d < 2.2 ? Math.max(pk(0, .7), pk(.22, 1), pk(.62, .5)) : 0;
        if (S.st === 2 && wn && window.dlWind) dlWind(S.sd * wn * (.25 + M.gu) * (.6 + .4 * Math.sin(t * 2.3)), dt);          // 💡 열린 창으로 바람 = 전구줄이 살랑
    }

    /* ---------- 유리에 붙은 낙엽 그림자 (그림판 하나 · 살아 있는 것은 없어요) ---------- */
    const ec = document.createElement('canvas'), x = ec.getContext('2d'); ec.width = 300; ec.height = 320; let drawn = false;
    function leafPath(x,l){x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(-l*.2,-l*.72,l,0);x.quadraticCurveTo(-l*.2,l*.72,-l,0);x.fill();x.lineWidth=l*.13;x.beginPath();x.moveTo(-l*.8,0);x.lineTo(-l*1.5,l*.16);x.stroke()}
    function maple(x,l){for(let i=-2;i<=2;i++){x.save();x.rotate(i*.68);const s=l*(1.25-Math.abs(i)*.2);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.45,-s*.36,s,0);x.quadraticCurveTo(s*.45,s*.36,0,0);x.fill();x.restore()}x.lineWidth=l*.12;x.beginPath();x.moveTo(0,0);x.lineTo(-l*.9,l*.1);x.stroke()}
    function events(t, D) {                                                  // → 그릴 것이 있나
        const wn = WIND[S.wd], L = D.A.w > D.B.w ? D.A : D.B, put = (X, Y) => { x.translate(X, Y); x.transform(L.k, -L.e, 0, 1, 0, 0); };
        const want = S.sn === 2 && wn && S.wx !== 4 ? (wn > .7 ? 6 : 2) : 0; if (M.stk.length < want && Math.random() < M.dt * (wn > .7 ? 1.3 : .3)) M.stk.push({ x: -225 + Math.random() * 450, y: -250 + Math.random() * 470, a: Math.random() * 6.3, l: 22 + Math.random() * 11, m: Math.random() < .5, t, k: 3 + Math.random() * 2 });   // 🍂 3 ~ 5초 붙어 있어요
        const any = M.stk.length; if (!any && !drawn) return false; drawn = !!any;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 300, 320); x.setTransform(.5, 0, 0, .5, 150, 160); x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
        M.stk = M.stk.filter(o => {
            const d = t - o.t; let X = o.x, Y = o.y, a = o.a, s = 1; if (S.wo > .5 && X > 0 && d < .5) return false;             // 열린 쪽에는 유리가 없어요
            if (d < .45) { const e = 1 - d / .45; X -= e * e * 330; Y -= e * e * 90; a += e * 5; } else if (d > o.k) { const e = d - o.k; if (e > 1.1) return false; X += e * e * 520 + e * 60; Y += Math.sin(e * 6) * 26 - e * 40; a += e * 9; } else { const q = wn * (.35 + M.gu); a += Math.sin(t * 23 + o.a * 9) * .09 * q + Math.sin(t * 3 + o.a) * .06; Y += (d - .45) * 3.2; s = 1 + Math.sin(t * 19 + o.a) * .05 * q; }
            x.save(); put(X, Y); x.scale(s, 1); x.rotate(a); if (o.m) maple(x, o.l * 1.1); else leafPath(x, o.l); x.restore(); return true;
        });
        return true;
    }

    /* ---------- 방 안 : 햇살 속 먼지 · 창문을 열면 들어와 놓이는 것 ---------- */
    let inC = null, moC = null, owe = 0, owe2 = 0, lift = 0, RC = [], rcT = 0, VW = null;
    const LAND = [], FLY = [], MELT = [], CAP = { leaf: 46, petal: 120, rain: 160 }, ND = { leaf: 0, petal: 0, rain: 0 }, BACK = DESK_EDGE.back, rnd = Math.random, big = y => .8 + .34 * cl((y - 480) / 540);
    const MO = [...Array(60)].map((_, i) => { const r = n => hsh(i * 7.3 + n * 31.7); return { x: r(1) * 1920, y: r(2) * 900, z: 60 + r(3) * 560, a: r(4) * 6.28, s: .7 + r(5) * 1.5, v: .3 + r(6) * .7 }; });
    function layer(old, cls, r) {                                            // 방에 까는 그림판 (책상 그림 좌표로 그려요)
        let c = old; if (!c) { c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); } if (c.parentNode !== stage()) stage().appendChild(c);
        const w = Math.round(Math.min(1280, innerWidth)), h = Math.round(w * r.h / r.w); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } Object.assign(c.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
        const g = c.getContext('2d'), k = w / r.w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, -r.x * k, -r.y * k); return c;
    }
    const off = c => { if (c) c.remove(); return null; };
    const COL={leaf:[['#e9824a','#a34d2e','#f6ab72'],['#d95a43','#8f3430','#ee8a6c'],['#efb64f','#a9752c','#f9d587'],['#c96a3c','#84402a','#e29a68']],gin:['#f5cd55','#b88a2c','#fce595'],green:['#8fbf6d','#557c45','#b9dc98'],petal:[['#ffcfdd','#e893ae','#fff0f4'],['#ffdfe8','#eda5bb','#fff7f9']]};
    const MPL=[[0,-1],[.15,-.66],[.37,-.74],[.31,-.40],[.56,-.52],[.60,-.37],[.97,-.28],[.76,-.08],[.86,.10],[.42,.20],[.48,.38],[.07,.30]];
    function leafArt(x,o,l){const c=o.c,ln=Math.max(1.3,l*.06);x.lineJoin=x.lineCap='round';x.strokeStyle=c[1];x.fillStyle=c[0];x.lineWidth=ln*1.5;
     if(o.f===0){const P=MPL.concat(MPL.slice(1).reverse().map(([a,b])=>[-a,b]));x.beginPath();x.moveTo(0,l*.28);x.quadraticCurveTo(l*.04,l*.7,l*.16,l*.95);x.stroke();x.lineWidth=ln;x.beginPath();P.forEach(([a,b],i)=>{const q=P[(i+1)%P.length],mx=(a+q[0])/2*l,my=(b+q[1])/2*l;i?x.quadraticCurveTo(a*l,b*l,mx,my):x.moveTo(mx,my)});x.quadraticCurveTo(P[0][0]*l,P[0][1]*l*1.08,(P[0][0]+P[1][0])/2*l,(P[0][1]+P[1][1])/2*l);x.closePath();x.fill();x.stroke();x.strokeStyle=c[2];x.lineWidth=ln*.75;for(const[a,b]of[[0,-.72],[.44,-.38],[-.44,-.38],[.66,-.1],[-.66,-.1]]){x.beginPath();x.moveTo(0,l*.2);x.lineTo(a*l,b*l);x.stroke()}}
     else if(o.f===1){x.beginPath();x.moveTo(0,l*.4);x.quadraticCurveTo(l*.03,l*.75,-l*.1,l*1.05);x.stroke();x.lineWidth=ln;x.beginPath();x.moveTo(0,l*.45);x.bezierCurveTo(-l*.3,l*.2,-l*.85,l*.15,-l*.98,-l*.18);x.bezierCurveTo(-l*.9,-l*.5,-l*.62,-l*.62,-l*.4,-l*.66);x.quadraticCurveTo(-l*.14,-l*.72,0,-l*.34);x.quadraticCurveTo(l*.14,-l*.72,l*.4,-l*.66);x.bezierCurveTo(l*.62,-l*.62,l*.9,-l*.5,l*.98,-l*.18);x.bezierCurveTo(l*.85,l*.15,l*.3,l*.2,0,l*.45);x.fill();x.stroke();x.strokeStyle=c[2];x.lineWidth=ln*.7;for(const a of[-.72,-.45,-.2,.2,.45,.72]){x.beginPath();x.moveTo(a*l*.12,l*.3);x.quadraticCurveTo(a*l*.6,0,a*l,-l*.34);x.stroke()}}
     else{x.beginPath();x.moveTo(0,l*.7);x.quadraticCurveTo(l*.02,l*.95,l*.14,l*1.15);x.stroke();x.lineWidth=ln;x.beginPath();x.moveTo(0,-l);x.bezierCurveTo(l*.5,-l*.6,l*.72,l*.1,0,l*.78);x.bezierCurveTo(-l*.72,l*.1,-l*.5,-l*.6,0,-l);x.fill();x.stroke();x.strokeStyle=c[2];x.lineWidth=ln*.75;x.beginPath();x.moveTo(0,l*.66);x.lineTo(0,-l*.76);for(const y of[-.35,0,.32])for(const m of[-1,1]){x.moveTo(0,y*l+l*.12);x.lineTo(m*l*.3,y*l-l*.12)}x.stroke()}}
    function petalArt(x,o,l){if(o.f===9){const c=o.c;x.strokeStyle=c[1];x.lineWidth=1.1;for(let i=0;i<5;i++){x.save();x.rotate(i*1.2566);x.translate(0,-l*.86);x.beginPath();x.moveTo(0,l*.8);x.bezierCurveTo(-l*.95,l*.2,-l*.75,-l*.75,-l*.2,-l*.8);x.lineTo(0,-l*.55);x.lineTo(l*.2,-l*.8);x.bezierCurveTo(l*.75,-l*.75,l*.95,l*.2,0,l*.8);x.fillStyle=c[0];x.fill();x.stroke();x.restore()}x.fillStyle='#f0849f';x.beginPath();x.arc(0,0,l*.3,0,7);x.fill();x.fillStyle='#ffe28a';for(let i=0;i<5;i++){const a=i*1.2566+.6;x.beginPath();x.arc(Math.cos(a)*l*.5,Math.sin(a)*l*.5,l*.11,0,7);x.fill()}return}const c=o.c;x.fillStyle=c[0];x.strokeStyle=c[1];x.lineWidth=1.1;x.beginPath();x.moveTo(0,l);x.bezierCurveTo(-l*1.05,l*.3,-l*.8,-l*.9,-l*.22,-l);x.lineTo(0,-l*.68);x.lineTo(l*.22,-l);x.bezierCurveTo(l*.8,-l*.9,l*1.05,l*.3,0,l);x.fill();x.stroke();x.strokeStyle=c[2];x.beginPath();x.moveTo(0,l*.6);x.lineTo(0,-l*.3);x.stroke()}
    const art = (x, o, l) => o.k === 'leaf' ? leafArt(x, o, l) : petalArt(x, o, l);
    function dropArt(x, l) { x.scale(1, .52); x.beginPath(); x.ellipse(0, l * .16, l * 1.05, l, 0, 0, 7); x.fillStyle = 'rgba(96,84,128,.20)'; x.fill(); x.beginPath(); x.ellipse(0, 0, l, l * .92, 0, 0, 7); const G = x.createLinearGradient(0, -l, 0, l); G.addColorStop(0, 'rgba(168,178,214,.38)'); G.addColorStop(1, 'rgba(236,243,255,.55)'); x.fillStyle = G; x.fill(); x.beginPath(); x.ellipse(-l * .32, -l * .36, l * .34, l * .2, -.4, 0, 7); x.fillStyle = 'rgba(255,255,255,.95)'; x.fill(); }
    const spr = f => { const c = mkCanvas(64, 64), x = c.getContext('2d'); x.translate(32, 32); f(x); return c; }, WTR = spr(x => dropArt(x, 23)), SNW = spr(x => { x.scale(1, .55); let G = x.createRadialGradient(0, 7, 5, 0, 7, 31); G.addColorStop(0, 'rgba(150,140,185,.30)'); G.addColorStop(1, 'rgba(150,140,185,0)'); x.fillStyle = G; x.fillRect(-32, -50, 64, 100); G = x.createRadialGradient(0, -2, 0, 0, 0, 23); G.addColorStop(0, '#fff'); G.addColorStop(.6, 'rgba(255,255,255,.96)'); G.addColorStop(.85, 'rgba(244,246,255,.6)'); G.addColorStop(1, 'rgba(240,244,255,0)'); x.fillStyle = G; x.fillRect(-32, -50, 64, 100); });
    /* 놓인 것 하나 = 작은 그림 조각 (같은 모양은 그림 주소를 같이 써요) */
    const URLS = new Map();
    function pic(o) { const key = o.k === 'rain' ? 'rain' : [o.k, o.f, o.c[0]].join(); if (!URLS.has(key)) { const c = mkCanvas(132, 132), x = c.getContext('2d'); x.translate(66, 66); if (o.k === 'rain') dropArt(x, 50); else art(x, o, o.k === 'petal' ? (o.f === 9 ? 32 : 50) : 52); URLS.set(key, `url(${c.toDataURL()})`); } return URLS.get(key); }
    function make(o) {
        const e = document.createElement('span'), b = document.createElement('em'), l = o.l * big(o.Y), m = o.k === 'rain' ? 50 : o.k === 'petal' ? (o.f === 9 ? 32 : 50) : 52; e.className = 'rw-l' + (o.k === 'rain' ? ' w' : ''); e.setAttribute('aria-hidden', 'true'); e.style.fontSize = (l * 66 / m).toFixed(1) + 'px';
        b.style.backgroundImage = pic(o); b.style.transform = o.k === 'rain' ? '' : `scaleY(${o.t}) rotate(${o.a.toFixed(2)}rad)`; e.style.left = o.x.toFixed(1) + 'px'; e.style.top = o.y.toFixed(1) + 'px'; if (o.t < .4) e.classList.add('thin'); e.appendChild(b); return e;
    }
    /* 지금 책상에 있는 것들의 네모 */
    const px = v => parseFloat(v) || 0;
    function rects() { const st = stage(); RC = st ? [...st.querySelectorAll('.desk-item, .dk-vol')].filter(e => e.style.display !== 'none' && !e.classList.contains('dk-lt')).map(e => { const s = e.style, x = px(s.left), y = px(s.top), c = e.classList, vol = c.contains('dk-vol'); return { e, x, y, r: x + px(s.width), b: y + px(s.height), z: +s.zIndex || 0, flat: c.contains('flat'), wall: c.contains('wall'), vol, side: c.contains('p-side'), id: e.dataset.b ? 'b' + e.dataset.b : 'u' + e.dataset.u }; }) : []; rcT = performance.now(); }
    const over = (x, y, p = 10) => RC.some(q => !q.flat && !q.wall && x + p > q.x && x - p < q.r && y > q.y && y < q.b), lowY = r => Math.min(BACK + 207 * (DK.bs || DK.s || 1) / (DK.s || 1), r.y + r.h) - 14;
    /* 놓일 자리 (창문 쪽에 더 많이) → { x, y 책상 그림 좌표, t 눕는 정도, h 올라앉은 소품 } */
    function spot(k, reach, r) {
        const SF = deskSurfs(null).map(s => { const q = RC.find(q => q.e === s.el); return q && { q, y: s.y, a: s.x0 + 12, b: s.x1 - 12 }; }).filter(s => s && s.b - s.a > 24 && s.y > r.y + 16 && !dkItemBox(s.q.e) && !(dkDef(s.q.e).gl === 'door' && RC.length && deskSurfs(null).some(o => o.el === s.q.e && o.y < s.y - 4))), VL = RC.filter(q => q.vol && !q.side && q.b >= BACK + 8 && !dkItemBox(q.e)), W = [...SF.map(s => Math.min(7, 1.5 + (s.b - s.a) / 60)), ...VL.map(() => 4)], sum = W.reduce((a, b) => a + b, 0), lo = lowY(r);
        for (let n = 0; n < 50; n++) {
            let x, y, t = .5, h = null;
            if (sum && rnd() < (k === 'rain' ? .25 : .42)) {
                let i = 0, q = rnd() * sum; while (i < W.length - 1 && (q -= W[i]) > 0) i++;
                if (i < SF.length) { const s = SF[i]; x = mix(s.a, s.b, rnd()); y = s.y - 1 - rnd() * 4; t = .34; h = s.q; if (RC.some(o => o !== s.q && x > o.x - 12 && x < o.r + 12 && (Math.abs(o.b - s.y) < 18 || (o.z > s.q.z && y > o.y && y < o.b)))) continue; }
                else { h = VL[i - SF.length]; x = mix(h.x + 12, h.r - 12, rnd()); y = mix(h.y + (h.b - h.y) * .2, h.b - 16, rnd()); t = .6; if (RC.some(o => o !== h && o.z > h.z && x > o.x - 6 && x < o.r + 6 && y > o.y && y < o.b)) continue; }
            } else { x = r.x + 20 + rnd() * (r.w - 40); y = mix(BACK + 13, lo, Math.pow(rnd(), .8)); if (over(x, y, 14)) continue; }
            if (x < r.x + 8 || x > r.x + r.w - 8 || y > lo) continue; if (rnd() > Math.exp(-(S.sd < 0 ? r.x + r.w - x : x - r.x) / reach)) continue;
            if (k === 'leaf' && n < 32 && LAND.some(o => o.k === 'leaf' && Math.hypot(o.X - x, (o.Y - y) * 1.7) < 40)) continue;
            return { x, y, t, h };
        } return null;
    }
    /* 놓기 · 들기 */
    function set(o) { if (o.k === 'snow') { if (MELT.length < 460) MELT.push({ x: o.to.x, y: o.to.y, r: o.l * big(o.to.y), d: 0, h: 5 + rnd() * 4, m: 5 + rnd() * 3, w: 7 + rnd() * 5 }); return; } if (ND[o.k] >= CAP[o.k]) return; const t = o.to, h = t.h; home = stage(); ND[o.k]++; const q = { k: o.k, X: t.x, Y: t.y, x: h ? t.x - h.x : t.x, y: h ? t.y - h.y : t.y, t: t.t, a: o.a, l: o.l, f: o.f, c: o.c, sp: o.sp, h: h ? h.id : '' }; q.e = make(q); LAND.push(q); (h && h.e.isConnected ? h.e : stage()).appendChild(q.e); if (!h) q.e.style.zIndex = zOf(q.X, q.Y); }
    const zOf = (x, y) => { let f = 1e9, m = 9; for (const q of RC) if (!q.wall && x > q.x - 16 && x < q.r + 16 && y > q.y && y < q.b + 12) { if (!q.flat && q.b > y + 2) f = Math.min(f, q.z); else m = Math.max(m, q.z); } return f < 1e9 ? f - 1 : m + 1; };   // 앞에 있는 소품 바로 뒤 · 뒤에 있는 소품 · 깔개 앞
    function take(o) { LAND.splice(LAND.indexOf(o), 1); ND[o.k]--; o.e.remove(); }
    let putT = 0, home = null;                                               // home = 잎이 놓인 책상 (잠깐 다른 책상을 펼친 동안은 그대로 둬요)
    /* 소품을 옮기거나 다시 그렸어요 (js/desk.js dkLayers) → 잎도 제자리 · 제 차례로 */
    window.rwPut = () => { if (!LAND.length || putT) return; putT = requestAnimationFrame(() => { putT = 0; const st = stage(); if (!st || st !== home) return; rects(); const M = new Map(RC.map(q => [q.id, q])); for (const o of LAND.slice()) { if (o.h) { const q = M.get(o.h); if (!q) { take(o); continue; } if (o.e.parentNode !== q.e) q.e.appendChild(o.e); o.X = q.x + o.x; o.Y = q.y + o.y; } else { if (o.e.parentNode !== st) st.appendChild(o.e); const z = String(zOf(o.X, o.Y)); if (o.e.style.zIndex !== z) o.e.style.zIndex = z; } } }); };
    function wipe() { LAND.slice().forEach(take); FLY.length = MELT.length = 0; }
    const kind = () => S.wx === 4 ? 'snow' : S.wx === 2 || (S.wx === 3 && S.am !== 3) ? 'rain' : S.sn === 0 ? 'petal' : S.sn === 2 || (S.sn === 1 && S.wd === 2) ? 'leaf' : '';
    function born(k, r) {
        const wn = WIND[S.wd], T = k !== 'rain' && ND[k] >= CAP[k] ? null : spot(k, { leaf: 1500, petal: 1300, snow: 950, rain: 150 + 850 * wn }[k] * (k === 'rain' ? 1 : .7 + .8 * wn), r); if (!T && (k === 'rain' || k === 'snow')) return;
        const L = r.x - 70, Q = r.x + r.w + 70, neg = S.sd < 0, to = T || { x: neg ? L - 20 : Q + 20, y: r.y + (.3 + rnd() * .45) * r.h, t: .5, out: 1 }, y1 = to.y, y0 = k === 'rain' ? y1 - (420 - 190 * wn) * (.8 + rnd() * .5) : Math.min(r.y + (.04 + rnd() * .4) * r.h, y1 - 120 - rnd() * 120), f = k === 'petal' ? (rnd() < .11 ? 9 : 3) : S.sn === 1 ? 2 : [0, 0, 1, 2][Math.floor(rnd() * 4)], x0 = k === 'rain' ? to.x - S.sd * (60 + 620 * wn * wn) * (.8 + rnd() * .4) : neg ? Q : L, d = Math.hypot(to.x - x0, y1 - y0);
        const o = { k, x0, y0, to, u: 0, f, a: rnd() * 6.28, sp: (rnd() < .5 ? -1 : 1) * (4 + rnd() * 7), n: 1.4 + rnd() * 1.8, ph: rnd() * 6.28, am: 46 + rnd() * 50, l: k === 'leaf' ? (f === 0 ? 30 : f === 1 ? 25 : 26) * (.82 + rnd() * .36) : k === 'petal' ? 9 + rnd() * 4.5 : k === 'snow' ? 5 + rnd() * 5.5 : 3.2 + rnd() * rnd() * 8.5, c: k === 'leaf' ? (S.sn === 1 ? COL.green : f === 1 ? COL.gin : COL.leaf[Math.floor(rnd() * 4)]) : k === 'petal' ? COL.petal[rnd() < .5 ? 0 : 1] : [] };
        o.T = (k === 'snow' && S.ss ? 1 / SLOW : 1) * (k === 'rain' ? d / (820 + 380 * wn) : (k === 'snow' ? d / (150 + rnd() * 120) + .6 : d / (k === 'petal' ? 175 : 200) + 1) / (1 + wn * .9)); if (d > 1300 && k !== 'rain') o.T *= .72; FLY.push(o);
    }
    /* 센 바람 = 책상에 놓인 잎이 옆으로 밀려나요 (소품이 막으면 그 앞에서 멈춰요) · 가끔은 들썩 떠올라 더 멀리 */
    function up(o, a) { take(o); FLY.push(Object.assign(o, { x0: o.X, y0: o.Y, u: 0, out: 0 }, a)); }
    function slide(o, r) { const far = (28 + Math.pow(rnd(), 1.6) * 210) * (.6 + M.gu * .7), dy = (rnd() - .5) * 26; let x = o.X, y = o.Y, g = 0; for (let d = 10; d <= far; d += 10) { const X = o.X + S.sd * d, Y = cl(o.Y + dy * d / far, BACK + 14, lowY(r)); if (X < r.x + 16 || X > r.x + r.w - 16 || over(X, Y, 14)) break; x = X; y = Y; g = d; } if (g >= 20) up(o, { to: { x, y, t: o.t }, sl: 1, hop: 0, T: .55 + g / 190 + rnd() * .35, tw: (rnd() - .35) * (.5 + g / 90) * S.sd, ph: rnd() * 6.3 }); }
    function hop(o, r) { const x = o.X + S.sd * (160 + rnd() * 420), y = cl(o.Y + rnd() * 60 - 20, BACK + 16, lowY(r)), inn = x > r.x + 20 && x < r.x + r.w - 20; if (inn && over(x, y, 14)) return; up(o, { to: inn ? { x, y, t: .5 } : { x: S.sd < 0 ? r.x - 90 : r.x + r.w + 90, y: y - 120, t: .5, out: 1 }, sl: 0, ph: rnd() * 6.3, hop: 60 + rnd() * 90, T: 1.1 + rnd() * .7, am: 14, n: 1 }); }
    function dust(t, D, r) {
        const sunny = D.A.w * (S.wx ? 0 : 1) * ss(5.9, 7, D.h) * (1 - ss(18, 18.9, D.h)) * S.open * (1 - S.rv * .5) * (1 - RW.tone());
        if (sunny < .02) { moC = off(moC); return; }
        moC = layer(moC, 'rw-mo', r); const g = moC.getContext('2d'), c = D.sun, m = Math.max(...c), col = c.map(v => Math.round(255 * Math.pow(v / m, .45))), L = D.A; if (S.sd < 0) g.transform(-1, 0, 0, 1, 1920, 0);
        for (const o of MO) { const X = ((o.x + t * 7 * o.v + Math.sin(t * .35 + o.a) * 30) % 1960 + 1960) % 1960 - 20, y = ((o.y - t * 4 * o.v + Math.sin(t * .5 + o.a * 2) * 18) % 940 + 940) % 940, q = X + 500, b = y - q * L.e - 95, a = o.z + q * L.k - 850 - b * L.e * .62; if (Math.abs(a) > 225 || Math.abs(b) > 285 || Math.abs(a) < 16) continue; const al = sunny * (.35 + .65 * Math.abs(Math.sin(t * .8 * o.v + o.a))), Y = y + Math.min(200, o.z * .5), R = o.s * 3.6, G = g.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(255,255,250,${al})`); G.addColorStop(.35, `rgba(${col},${al * .6})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(X - R, Y - R, R * 2, R * 2); }
    }
    /* ❄️ 놓인 눈 = 녹아요 : 그대로 5 ~ 9초 → 작아지며 물방울로 5 ~ 8초 → 말라요 7 ~ 12초 */
    function melting(g, dt) {
        for (let i = MELT.length - 1; i >= 0; i--) {
            const o = MELT[i]; o.d += dt; const m = cl((o.d - o.h) / o.m), w = cl((o.d - o.h - o.m) / o.w), s = o.r / 23 * 64; if (w >= 1) { MELT.splice(i, 1); continue; }
            if (m > .25) { const q = s * mix(.55, .72, ss(.25, 1, m)) * (1 - .35 * w); g.globalAlpha = ss(.25, .8, m) * (1 - w * w); g.drawImage(WTR, o.x - q / 2, o.y - q / 2 + 1, q, q); }
            if (m < 1) { const q = s * (1 - .58 * m); g.globalAlpha = 1 - ss(.55, 1, m); g.drawImage(SNW, o.x - q / 2, o.y - q / 2, q, q); }
        } g.globalAlpha = 1;
    }
    function shade(g, x, y, l, t, a) { g.save(); g.translate(x, y); g.scale(1, t); const G = g.createRadialGradient(0, 0, l * .3, 0, 0, l * 1.15); G.addColorStop(0, `rgba(104,58,80,${a})`); G.addColorStop(1, 'rgba(104,58,80,0)'); g.fillStyle = G; g.fillRect(-l * 1.2, -l * 1.2, l * 2.4, l * 2.4); g.restore(); }
    function room(t, dt, D, r) {
        dust(t, D, r); VW = r; const wn = WIND[S.wd], a = AMT[S.am], k = kind(), ok = S.st === 2 && S.wo > .3 && wn > 0; if (performance.now() - rcT > 1200 && (ok || FLY.length)) rects();
        const rate = k => ok && k ? { leaf: S.sn === 1 ? .1 : .52, petal: 1.25, snow: (3 + 11 * a) * (S.ss ? .62 : 1), rain: 3 + 14 * a }[k] * (1 + .9 * M.gu) * Math.pow(wn, { leaf: 2, petal: 1.6 }[k] || 2.5) : 0;
        owe = Math.min(6, owe + rate(k) * dt); while (owe >= 1) { owe--; if (FLY.length < 120) born(k, r); }
        if (k === 'rain' && S.sn === 0) { owe2 = Math.min(3, owe2 + rate('petal') * .6 * dt); while (owe2 >= 1) { owe2--; if (FLY.length < 120) born('petal', r); } }   // 🌸 봄에는 비가 와도 벚꽃잎
        if (ok && wn > .75 && M.gu > .42 && t > lift) { lift = t + .9 + rnd() * 2.4; const L = LAND.filter(o => o.k !== 'rain' && !o.h); for (let n = 1 + Math.floor(rnd() * 3); n-- && L.length > 2;) { const o = L.splice(Math.floor(rnd() * L.length), 1)[0]; if (rnd() < .24) hop(o, r); else slide(o, r); } }
        if (!FLY.length && !MELT.length) { inC = off(inC); return; }
        inC = layer(inC, 'rw-in', r); const g = inC.getContext('2d'); g.lineCap = 'round'; melting(g, dt);
        for (let i = FLY.length - 1; i >= 0; i--) {
            const o = FLY[i], q = o.to; o.u += dt / o.T; const u = Math.min(1, o.u), e = 1 - u;
            if (o.k === 'rain') {
                if (o.u < 1) { const x = mix(o.x0, q.x, u), y = mix(o.y0, q.y, u), vx = q.x - o.x0, vy = q.y - o.y0, m = Math.hypot(vx, vy); g.strokeStyle = 'rgba(196,212,246,.85)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx / m * 34, y - vy / m * 34); g.stroke(); continue; }
                if (!o.put) { o.put = 1; set(o); } const s = (o.u - 1) * o.T / .3; if (s >= 1) { FLY.splice(i, 1); continue; }
                g.strokeStyle = `rgba(214,226,252,${.9 * (1 - s)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 4 + s * 17, 2 + s * 7, 0, 0, 7); g.stroke(); g.fillStyle = `rgba(226,236,255,${1 - s})`; for (const d of [-1, .15, 1]) { g.beginPath(); g.arc(q.x + d * s * 17, q.y - Math.sin(s * 3.1) * (12 + o.l), 2, 0, 7); g.fill(); } continue;
            }
            if (o.sl) {                                                      // 🍂 바닥에 붙어 사르륵
                const s = 1 - Math.pow(e, 2.3), x = mix(o.x0, q.x, s), y = mix(o.y0, q.y, s), l = o.l * big(y), f = Math.sin(u * 3.14), A = o.a + o.tw * s; if (o.u >= 1) { FLY.splice(i, 1); o.a = A; set(o); continue; }
                shade(g, x + 2, y + l * .2, l, o.t * .95, .32); g.save(); g.translate(x, y - f * (.5 + .5 * Math.sin(t * 30 + o.ph)) * 5); g.scale(1, o.t + f * .16 * Math.sin(t * 22 + o.ph)); g.rotate(A); art(g, o, l); g.restore(); continue;
            }
            if (o.u >= 1) { FLY.splice(i, 1); if (!q.out) set(o); continue; }
            const sw = Math.min(1, u * 5) * Math.pow(e, .75), p = o.ph + u * o.n * 6.28, f = o.k === 'snow' ? .45 : 1, x = mix(o.x0, q.x, 1 - Math.pow(e, 1.35)) + Math.sin(p) * o.am * sw * f + Math.sin(t * 1.6 + o.ph) * 18 * sw * wn, y = mix(o.y0, q.y, o.hop ? u : Math.pow(u, 1.45)) - (o.hop ? Math.sin(u * 3.14) * o.hop : 0) + (Math.cos(p * 2) * .5 - .5) * 26 * sw * f, l = o.l * big(y), ld = ss(.72, 1, u);
            if (o.k === 'snow') { const R = l * 1.05, G = g.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, '#fff'); G.addColorStop(.6, 'rgba(255,255,255,.95)'); G.addColorStop(1, 'rgba(226,228,250,0)'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); continue; }
            if (!q.out && ld > 0) shade(g, q.x + 2, q.y + 2, l * (1.7 - .7 * ld), q.t * .8, .26 * ld);      // 바닥에 가까워지면 그림자가 먼저
            g.save(); g.translate(x, y); g.rotate(Math.sin(p) * .35 * sw); g.scale(1, mix(.22 + .78 * Math.abs(Math.cos(p * 1.15)), q.t, ss(.6, 1, u))); g.rotate(o.a + e * o.sp * .8 + Math.cos(p) * .55 * sw); art(g, o, l); g.restore();
        }
    }

    /* ---------- js/roomdark.js 가 쓰는 것 ---------- */
    const live = () => S.st > 0 || S.open > .003 || (S.tp < 1 && !S.pre), near = (v, to, k) => Math.abs(to - v) < .004 ? to : v + (to - v) * k, slot = () => Math.floor(Date.now() / 3e5), ez = p => p * p * p * (p * (6 * p - 15) + 10), go = (p, to, d) => to > p ? Math.min(to, p + d) : Math.max(to, p - d);
    let D = null, sl = -1;
    const moving = () => S.cp !== +(S.st > 0) || S.wp !== +(S.st === 2) || S.cw !== 0, toneTo = () => S.st || S.pre ? 0 : 1, lit = () => +!rdOn();
    window.RW = {
        FS, live, trees, ec, moving, pre: v => v === undefined ? S.pre : (S.pre = !!v),
        anim: () => moving() || S.tp !== toneTo() || S.rv !== lit(),
        gl: () => !calm() && (S.wx > 1 || S.wd > 0 || S.sn === 0 || S.sn === 2 || FLY.length > 0 || MELT.length > 0),                    // 그래픽으로 계속 그려야 하는 날씨
        slot: () => S.h == null ? slot() : S.h, key: () => [moving(), S.cw.toFixed(3), S.open.toFixed(3), S.wo.toFixed(3), S.sd, S.wx, S.am, S.sn].join(),
        /* 한 장면 : 값 섞기 · 바람 · 방 안 (r = 보이는 자리) → { D, ev : 낙엽 그림자가 바뀌었나 } */
        step(now, r) {
            const t = now / 1000, gap = M.last ? (now - M.last) / 1000 : 0, dt = M.dt = Math.min(.1, gap), dq = Math.min(.35, gap), o = S.open; M.last = now; M.t = t; S.rv = near(S.rv, lit(), 1 - Math.exp(-dt * 3));
            S.cp = go(S.cp, +(S.st > 0), dq / CURT); S.wp = go(S.wp, +(S.st === 2), dq / SASH); S.tp = go(S.tp, toneTo(), dq / TONE); S.open = ez(S.cp); S.wo = ez(S.wp);
            const v = dq ? (S.open - o) / dq : 0; for (let i = 0; i < 4; i++) { const h = dt / 4; S.cv += ((v * .55 - S.cw) * 46 - S.cv * 4.6) * h; S.cw += S.cv * h; } if (S.cp === +(S.st > 0) && Math.abs(S.cw) < .006 && Math.abs(S.cv) < .04) S.cw = S.cv = 0;   // 천이 늦게 따라와 흔들리다 멈춰요
            const s = this.slot(); if (s !== sl || !D) { sl = s; D = null; } if (!D || this.dirty) { this.dirty = false; const n = new Date(slot() * 3e5); D = light(S.h == null ? n.getHours() + n.getMinutes() / 60 : S.h); } const b = mix(.35 + .6 * cl(this.amb(true)[1] * 1.15), 1, this.tone()).toFixed(2); if (b !== this.rb) { this.rb = b; H.style.setProperty('--rdb', b); }
            let ev = false; if (!calm()) { sim(t, dt); ev = events(t, D); if (r) room(t, dt, D, r); } return { D, ev };
        },
        uni: () => ({ sd: S.sd, open: S.open, wo: S.wo, cw: S.cw, dkk: +S.pre, soft: D.soft, wa: D.A.w, wb: D.B.w, tm: M.t % 3000, rp: M.rp, sp: M.sp, sps: M.sps, drift: M.dr, wnd: calm() ? 0 : WIND[S.wd], gust: M.gu, amt: AMT[S.am], flash: M.fl, leafk: calm() || S.wx === 4 ? 0 : S.sn === 2 ? .28 + .72 * WIND[S.wd] : S.sn === 1 ? Math.max(0, WIND[S.wd] - .3) * .35 : 0, petk: calm() || S.wx === 4 || S.sn ? 0 : .38 + .62 * WIND[S.wd], mvk: drawn ? 1 : 0 }),
        sv: () => [0, 1, 2, 3].map(i => +(i === S.sn)), wv: () => [+(S.wx === 0), +(S.wx === 1), +(S.wx === 2 || (S.wx === 3 && S.am !== 3)), +(S.wx === 4)], sun: () => D.sun.map(v => v * (1 - M.cp)),
        tone: () => live() && !S.pre ? S.tp * .4 + ss(0, 1, S.tp) * .6 : 0,      // 원래 책상 색이 섞인 만큼
        rm: () => S.rv * (D.rm > .5 ? 1 - (1 - D.rm) * .4 : D.rm), lk: () => (1 - S.rv) * mix(1, mix(.16, 1, D.dk), S.open),
        /* 📔 다이어리에 드는 은은한 바깥빛 (js/bookdark.js) */
        amb: raw => { const b = [.0042, .0046, .0125]; if (!live() || !D) return raw ? [0, 0, 0] : b; const o = raw || !S.pre ? 1 : S.open; return b.map((v, i) => Math.round((v + (D.amb[i] + D.sun[i] * .22 * Math.max(D.A.w, D.B.w) * (raw ? 1 : S.open)) * o) * 200) / 200); },
        /* 📔 다이어리모드에 드는 창문 빛 (시안 218 · js/bookdark.js) : w 창문 쪽 빛 · s 반짝임 · sd 창문 자리 · 그림자 없이 창문 쪽이 밝고 멀수록 어두워요 */
        sky() {
            if (!live() || !D) return null; const l = v => v[0] * .3 + v[1] * .5 + v[2] * .2, day = ss(.10, .5, l(D.amb)), q = this.sun(), m = l(q), e = mix(.24, .36, ss(17, 18.2, D.h) * (1 - ss(19.3, 20, D.h))), k = mix(1, .80, day) * Math.max(D.A.w, D.B.w) * S.open, s = q.map(v => mix(v, m, e) * k), o = S.pre ? S.open : 1;
            return { sd: S.sd, s, w: D.amb.map((v, i) => v * mix(1.06, .80, day) * o + s[i] * .72 + [.72, .80, 1.12][i] * M.fl * .95 * S.open) };
        },
        bolt: () => M.fl > .003,
        shake: L => { if (MELT.length) for (const e of L) { const s = e.style, x = px(s.left), y = px(s.top), r = x + px(s.width), b = y + px(s.height); for (let i = MELT.length - 1; i >= 0; i--) { const o = MELT[i]; if (o.x > x - 8 && o.x < r + 8 && o.y > y - 8 && o.y < b + 8) MELT.splice(i, 1); } } },   // 옮기는 소품에 놓인 눈은 털려요
        end() { inC = off(inC); moC = off(moC); FLY.splice(0).forEach(o => { if (o.k !== 'rain' && o.k !== 'snow' && !o.to.out && stage()) set(o); }); MELT.length = 0; M.last = 0; M.stk = []; if (!S.st) { S.open = S.wo = S.cp = S.wp = S.cw = S.cv = 0; S.tp = 1; } this.rb = ''; H.style.removeProperty('--rdb'); },
        kill() { S.st = 0; S.tp = 1; S.open = S.wo = 0; this.end(); }
    };
    /* ---------- 바꾸기 · 기억하기 (적는 값 = st · 커튼을 걷어 둔 채 방 불을 켰으면 + 2) ---------- */
    const KEY = 'diary_room_win', LOCAL = 'malang_room_win', SIDE = 'diary_win_side', SLOCAL = 'malang_win_side', save = () => prefSet(KEY, LOCAL, S.st ? S.st + (S.lt ? 2 : 0) : 0);
    window.rwState = () => S.st;
    /* 바꾸기만 (적지 않아요) · load = 스르르 없이 바로 */
    window.rwSet = (v, load) => {
        v = cl(Math.round(+v || 0), 0, 2); if (v === S.st) return;
        if (!live()) { S.pre = rdOn(); S.tp = S.pre ? 0 : 1; S.rv = lit(); S.open = S.wo = S.cp = S.wp = S.cw = S.cv = 0; }
        if (!v) { if (!rdOn()) S.pre = false; S.lt = false; } S.st = v;   // 💡 방 불이 켜져 있으면 커튼을 쳐도 켜진 채로 (도련 01-02)
        const dark = v ? !S.lt : S.pre || rdOn(); if (dark !== rdOn()) { rdSet(dark, load); if (S.tp === 1) S.rv = lit(); }   // 커튼을 걷으면 방 불은 꺼져요
        if (load) { S.cp = S.open = +(v > 0); S.wp = S.wo = +(v === 2); S.tp = toneTo(); S.cw = S.cv = 0; S.rv = lit(); } rdWin(load);
    };
    window.rwGo = v => { rwSet(v); if (S.st === v) save(); };                       // 전원 버튼 창에서 = 적어요
    /* 💡 전원 버튼 창의 방 불 (js/roomexit.js) : 커튼을 걷어 둔 동안은 여기서 따로 → 했나 · rwDark = 지금 방 불이 꺼져 있나 (커튼을 치는 중이면 치고 난 뒤) */
    window.rwDark = () => S.st || !live() ? rdOn() : S.pre;
    window.rwLight = dark => { if (!live()) return false; if (!S.st) { S.pre = dark; return false; } S.lt = !dark; rdSet(dark); save(); return true; };
    const sideShow = () => document.querySelectorAll('#winSide [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'right') === (S.sd < 0)));
    window.rwSide = v => { prefSet(SIDE, SLOCAL, v === 'right' ? 'right' : 'left'); S.sd = v === 'right' ? -1 : 1; FLY.length = 0; sideShow(); rdWin(); };   // ⚙ 설정 🪟 창문 자리
    window.rwLoad = () => { S.sd = prefGet(SIDE, SLOCAL) === 'right' ? -1 : 1; sideShow(); const v = +prefGet(KEY, LOCAL) || 0; if ((v > 2 ? v - 2 : v) !== S.st) { S.lt = v > 2; rwSet(v > 2 ? v - 2 : v, true); } };   // js/drvload.js applyLoadedData
    window.rwTest = o => { const q = Object.assign({}, o); delete q.go; Object.assign(S, q); if ('wx' in o || 'wd' in o || 'sn' in o) { FLY.length = 0; M.stk = []; } if (o.go === 'bolt') M.ft = performance.now() / 1000; if (o.go === 'wipe') wipe(); RW.dirty = true; if (!S.st) rwSet(1); else rdWin(); return Object.assign({ land: LAND.length, nd: Object.assign({}, ND), melt: MELT.length, fly: FLY.length }, S); };   // 🧪 상황판 테스트 탭 · 시험 (이 화면에서만 · 적지 않아요)
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['roomwin'] = true;
