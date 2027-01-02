/* 말랑달콤 다이어리 - js/roomwin.js
   🪟 커튼 · 창문 : 창문으로 드는 하루 빛 · 날씨 · 계절 · 바람 (도련 01-02 시안 195 ~ 197)
   쓰는 부품 : pref · roomdark · deskitem · desklights
   - 창문은 화면 밖 왼쪽 (또는 오른쪽 · ⚙ 설정) 벽에 있어요 → 책상에는 들어온 빛과 그림자만 보여요
   - 상태 st : 0 커튼 침 (처음) → 1 커튼 걷음 → 2 창문까지 엶 · 여는 차례 · 닫는 차례가 정해져 있어요 (js/roomexit.js 전원 버튼 창)
   - 하루 · 계절 · 날씨 = 빛 값 (해 자리 · 색 · 세기 · 번짐) 을 먼저 섞고 그림은 한 번만 그려요 (light)
   - 그리기 = js/roomdark.js 의 그래픽 장치를 같이 써요 (소품 겉모양 · 깊이가 거기 있어요) : wvis 창 모양 × 소품 그림자 (굽기) → wlight 나무 · 비 · 눈 · 잎 그림자를 얹기
   - 굽기 = 5분마다 한 번 (스르르 겹쳐 바꿔요) · 소품을 옮길 때 · 커튼을 움직일 때만 · 움직이는 날씨는 1초 24번 얹기만
   - 날씨 = 앱을 켤 때 한 번 정하고 끌 때까지 그대로 (달마다 다른 확률 · 아래 MONTH) · 새로 그리지 않는 것 = 움직임 줄이기를 켠 기기 */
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
    const AMT = [.06, .5, 1], WIND = [0, .4, 1];
    /* 달마다 날씨가 나올 몫 [맑음, 흐림, 비, 천둥번개, 눈] · 바람 [없음, 산들, 센] */
    const MONTH = [[50, 22, 5, 0, 23], [50, 23, 10, 0, 17], [50, 25, 22, 0, 3], [50, 25, 25, 0, 0], [52, 24, 24, 0, 0], [40, 28, 28, 4, 0], [24, 26, 40, 10, 0], [34, 26, 31, 9, 0], [46, 25, 27, 2, 0], [60, 22, 18, 0, 0], [50, 25, 23, 0, 2], [50, 22, 7, 0, 21]], BREEZE = [[38, 44, 18], [55, 37, 8], [34, 44, 22], [48, 37, 15]];
    const S = { st: 0, open: 0, wo: 0, rv: 1, sd: 1, wx: 0, am: 1, wd: 0, sn: 0, h: null };    // rv = 방 불이 켜진 만큼 · sd = 1 왼쪽 창 · -1 오른쪽 창 · h = 시험용 시각
    (function pick() {                                                       // 오늘 날씨 = 앱을 켤 때 한 번
        const d = new Date(); let s = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); const r = () => { s = (s * 16807 + 12345) % 2147483647; return s / 2147483647; }, of = L => { let n = r() * 100; return Math.max(0, L.findIndex(v => (n -= v) < 0)); }; r(); r();
        S.sn = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][d.getMonth()]; S.wx = of(MONTH[d.getMonth()]); S.am = of([35, 45, 20]); S.wd = S.wx === 3 ? 2 : of(BREEZE[S.sn]);
    })();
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
    const HD = '#version 300 es\nprecision highp float;in vec2 v;', COM = `uniform sampler2D N,M;uniform vec4 rg,wv,sv;uniform float sd,open,wo,soft;const float X0=500.;
vec2 wld(vec2 u){return rg.xy+u*rg.zw;}vec3 pos(vec2 w,vec3 m){return vec3(sd>0.?w.x:1920.-w.x,w.y-m.g*255.,m.r*600.);}
vec3 nor(vec2 u){vec2 q=(texture(N,u).rg*255.-128.)/127.;return vec3(q.x*sd,q.y,sqrt(max(.04,1.-dot(q,q))));}
vec2 wat(vec3 p,vec2 L){float t=p.x+X0;return vec2(p.z+t*L.y-850.,p.y-t*L.x-95.);}
float bx(float x,float h,float s){return smoothstep(h+s,h-s,abs(x));}
/* 창문 : 창틀 · 창살 · 걷어 둔 커튼 · 열면 한쪽 창이 옆으로 밀려나요 (wo) */
float win(vec3 p,vec2 L){float t=p.x+X0;if(t<0.)return 0.;vec2 w=wat(p,L);float s=(5.+t*.0052)*(1.+soft);vec2 h=vec2(262.,292.);
 float a=bx(w.x,h.x,s)*bx(w.y,h.y,s);if(a<.002)return 0.;float op=wo*smoothstep(-5.,5.,w.x),l=(1.-bx(abs(w.x)-139.,5.5,s))*(1.-bx(w.y+98.,6.,s))*(1.-bx(w.y-98.,6.,s));
 a*=1.-bx(w.x,15.,s);a*=mix(l,1.,op)*(1.-wo*.8*(1.-step(0.,w.x))*bx(w.x+158.,4.,s));
 float e=h.x*(open*.86+.02)+9.*sin(w.y*.021+1.)*open-18.*open*smoothstep(-60.,120.,w.y)*(1.-smoothstep(120.,292.,w.y)),c=smoothstep(e+s*1.6,e-s*1.6,abs(w.x)),f=.5+.5*sin(abs(w.x)*.19+w.y*.006);return a*mix((.10+.10*f)*open,1.,c)*smoothstep(0.,.12,open);}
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
        /* 얹기 : 구워 둔 것 (T 지금 · T0 바로 앞 5분) 위에 나무 · 비 · 눈 · 잎 · 새 그림자 → a 빛 (√(E/2)) · b 반짝임 */
        wlight: HD + COM + `layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform sampler2D T,T0,BN,TR,EV;uniform vec2 LA,LB;uniform vec3 amb,cs;uniform float wa,wb,fd,tm,rp,sp,drift,wnd,gust,amt,flash,leafk,petk,mvk;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.31));}
/* 💧 맺힌 방울 · 멈췄다 아래로만 흐르는 방울 · 창밖 빗줄기 */
float rain(vec2 w,float t,float gk){float b=0.,d=0.;
 for(int i=0;i<2;i++){float c=i==0?27.:16.;vec2 q=w/c+float(i)*7.7,id=floor(q),r=h2(id);float lf=fract(tm*(.04+r.x*.05)+r.y),a=smoothstep(0.,.1,lf)*smoothstep(1.,.75,lf)*step(mix(.80,.34,amt),h1(id+3.1));vec2 f=(fract(q)-.5-(r-.5)*.55)*c;float R=(i==0?4.9:3.)*(.55+.6*r.y),l=length(f*vec2(1.,.88));b+=a*smoothstep(R*.8,0.,l);d+=a*smoothstep(R*1.55,R*.9,l)*smoothstep(R*.3,R*.9,l);}
 for(int i=0;i<3;i++){float c=i==0?71.:i==1?49.:37.,X=w.x/c+float(i)*3.3,id=floor(X),r=h1(vec2(id,float(i)+2.)),r2=h1(vec2(id,float(i)+9.));if(h1(vec2(id,float(i)+5.))>mix(.22,.95,amt))continue;float T=t*(.045+.075*r)+r2*7.,n=floor(T),N=4.+floor(r2*5.),u=fract(T)*N,y=(floor(u)+smoothstep(mix(.55,.2,amt),1.,fract(u)))/N*1250.-560.;float x=(fract(X)-.5)*c+(h1(vec2(id,n))-.5)*c*.5+sin(w.y*.024+r*40.+n)*3.6+sin(w.y*.07+r*9.)*1.3,dy=w.y-y,up=smoothstep(-240.,0.,dy)*step(dy,0.),h=length(vec2(x,dy*.7));b+=smoothstep(2.3,0.,abs(x))*up*.5+smoothstep(4.4,0.,h);d+=smoothstep(5.2,2.6,abs(x))*smoothstep(1.,2.6,abs(x))*up*.55+smoothstep(7.5,4.6,h)*smoothstep(2.,4.6,h);}
 float s=0.;for(int i=0;i<2;i++){float c=i==0?23.:15.,X=(w.x-w.y*(.05+.55*wnd))/c+float(i)*9.1,id=floor(X),r=h1(vec2(id,float(i)+21.));float Y=(w.y-tm*(880.+380.*r))/230.+r*9.,j=floor(Y),k=h1(vec2(id,j+float(i)*3.));float f=fract(Y);s+=step(1.-mix(.10,.62,amt),k)*smoothstep(1.5,.2,abs((fract(X)-.5)*c+(k-.5)*6.))*smoothstep(.0,.25,f)*smoothstep(.62,.4,f);}
 return mix(1.,1.-.60*min(d,1.)+1.05*min(b,1.2),gk)*(1.-.30*min(s,1.));}
/* ❄️ 눈송이마다 빠르기 · 크기 · 흔들림이 달라요 */
float snow(vec2 w){float o=0.;for(int i=0;i<5;i++){float f=float(i),c=62.-f*9.;vec2 q=w;q.x-=drift*(1.15-f*.15)-f*31.+sin(tm*.5+f*2.1+w.y*.005)*10.;float id=floor(q.x/c),s=h1(vec2(id,f+40.));q.y-=sp*(235.-f*33.)*(.42+1.05*s);vec2 e=vec2(c,c*1.5),k=vec2(id,floor(q.y/e.y)),r=h2(k+f*13.);vec2 g=(fract(q/e)-.5-(r-.5)*vec2(.4,.6))*e;g.x+=sin(tm*(.9+1.6*r.x)+r.y*6.3)*c*.13;float R=(8.4-f*1.25)*(.55+.65*r.y)*mix(.85,1.15,amt);o+=smoothstep(R*1.6,R*.3,length(g))*step(1.-mix(.15,.88,amt),h1(k+5.+f));}return 1.-.54*min(o,1.);}
/* 🍁🌸 날리는 잎 */
float fly(vec2 w,float c,float v,vec2 R,float dens,float sd){vec2 q=w;q.x-=drift*1.5+sin(tm*.7+w.y*.008+sd)*22.;float id=floor(q.x/c),s=h1(vec2(id,sd));q.y-=sp*v*(.55+.9*s)-sin(tm*1.1+s*9.)*14.;vec2 k=vec2(id,floor(q.y/c)),r=h2(k+sd);float a=tm*(.5+r.x)+drift*.013*(r.y+.4)+r.y*6.3;vec2 f=(fract(q/c)-.5-(r-.5)*.5)*c;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f/R;f.y/=.3+.7*abs(cos(a*1.3+r.x*5.));float d=abs(f.y)-(1.-f.x*f.x);d=min(d,max(abs(f.y)-.10,abs(f.x+1.2)-.42));return 1.-.74*smoothstep(.22,-.25,d)*step(1.-dens,h1(k+8.+sd));}
float mv(vec3 p,vec2 L){vec2 w0=wat(p,L);if(abs(w0.x)>300.||abs(w0.y)>330.)return 1.;vec2 w=vec2(w0.x/L.y,w0.y+w0.x*L.x/L.y),u0=vec2(w0.x/600.+.5,w0.y/640.+.5);float o=1.;
 vec2 sw=vec2(sin(tm*1.55+w0.y*.008+w0.x*.005)+.5*sin(tm*3.3+w0.y*.021)+gust*1.3,.55*sin(tm*2.1+w0.x*.011)+.35*sin(tm*4.1+w0.x*.03))*wnd*(.5+gust)*13.;o*=1.-dot(textureLod(TR,u0+sw/vec2(600.,640.),1.7+soft*.8),sv)*.64*(.42+.58*wv.x);
 if(wv.z>.01)o*=rain(w,rp,1.-wo*smoothstep(0.,10.,w0.x));if(wv.w>.01)o*=snow(w);
 if(leafk>.01){o*=fly(w,205.,62.,vec2(17.,8.5),leafk*.62,1.);o*=fly(w,138.,84.,vec2(11.5,6.),leafk*.55,7.);}if(petk>.01){o*=fly(w,112.,52.,vec2(9.5,6.5),petk*.7,3.);o*=fly(w,78.,70.,vec2(6.5,4.6),petk*.6,5.);}
 return mvk>.5?o*(1.-.96*texture(EV,u0).a):o;}
void one(vec2 L,vec3 C,float vis,float sf,vec3 n,vec3 V,vec3 p,float s,bool tb,inout vec3 E,inout vec3 X){vec3 S=normalize(vec3(-1.,-L.x,L.y));float d=dot(n,S);E+=C*vis*clamp((d+.12)/(S.z+.12),0.,1.7);vec3 h=normalize(S+V);float ed=1.001-n.z;
 if(!tb){float g=mix(8.,70.,s*s);X+=C*vis*s*(pow(max(.0001,dot(n,h)),g)*(.25+g*.02)+pow(ed,1.3)*smoothstep(.1,.9,d)*.9);if(s>.97){float f=fract((p.x*.9+p.y)/190.);X+=C*vis*(smoothstep(.6,.7,f)*smoothstep(.98,.88,f)*.22);}}else X+=C*vis*.05;X+=C*sf*.15*wv.x;}
void main(){vec4 m4=texture(M,v);vec3 m=m4.rgb,n=nor(v),p=pos(wld(v),m);float s=m.b,sc=1.-m4.a;vec4 t=mix(texture(T0,v),texture(T,v),fd),bn=texture(BN,v);vec3 V=normalize(vec3((960.-p.x)*.25,-360.,900.));bool tb=n.y<-.8&&s<.44;
 float side=mix(1.10,.84,smoothstep(0.,1920.,p.x));vec3 E=amb*side*(1.-.10*n.y-.16*n.x)*open,X=vec3(0.);E+=cs*(wa*bn.r+wb*bn.g)*vec3(.20,.165,.17);float q=0.;
 if(wa>.003){float k=t.r>.004?t.r*mv(p,LA):0.;one(LA,cs*wa,k,t.b,n,V,p,s,tb,E,X);q=max(q,k*wa);}if(wb>.003){float k=t.g>.004?t.g*mv(p,LB):0.;one(LB,cs*wb,k,t.a,n,V,p,s,tb,E,X);q=max(q,k*wb);}
 E+=vec3(.72,.80,1.12)*flash*(.20*side+1.15*q);float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;a=vec4(sqrt(min(E*(1.-sc)*.5,1.))+g,1.);b=vec4(sqrt(min(X*(1.-sc),1.))+g,1.);}`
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
    const M = { rp: 50, sp: 20, dr: 0, gu: 0, fl: 0, cp: 0, ft: -9, nx: 0, t: 0, last: 0, stk: [], ev: {}, auto: {} }, hsh = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); }, nz = t => { const i = Math.floor(t), f = t - i; return mix(hsh(i), hsh(i + 1), f * f * (3 - 2 * f)); };
    function sim(t, dt) {
        const wn = WIND[S.wd], a = AMT[S.am]; M.gu = cl(nz(t * .42) * 1.5 - .35 + .35 * nz(t * 1.3 + 9)); M.dr += dt * wn * (70 + 260 * M.gu); M.rp += dt * (.75 + .9 * a); M.sp += dt * (.8 + .35 * a + .25 * wn); M.cp = S.wx ? 0 : .42 * ss(.5, .85, nz(t * (.10 + .22 * wn) + 40));
        if (S.wx === 3) { if (t > M.nx) { if (M.nx) M.ft = t; M.nx = t + 4.5 + hsh(Math.floor(t)) * 6; } } else M.nx = 0;
        const d = t - M.ft, pk = (a, k) => d > a ? k * Math.exp(-(d - a) * (d - a < .05 ? 0 : 5.5)) : 0; M.fl = d < 2.2 ? Math.max(pk(0, .7), pk(.22, 1), pk(.62, .5)) : 0;
        if (S.st === 2 && wn && window.dlWind) dlWind(S.sd * wn * (.25 + M.gu) * (.6 + .4 * Math.sin(t * 2.3)), dt);          // 💡 열린 창으로 바람 = 전구줄이 살랑
    }
    /* ---------- 창가를 지나가는 그림자 (그림판 하나 · 새 · 나비 · 유리에 붙은 낙엽) ---------- */
    const ec = document.createElement('canvas'), x = ec.getContext('2d'); ec.width = 300; ec.height = 320; let drawn = false;
    function leafPath(x,l){x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(-l*.2,-l*.72,l,0);x.quadraticCurveTo(-l*.2,l*.72,-l,0);x.fill();x.lineWidth=l*.13;x.beginPath();x.moveTo(-l*.8,0);x.lineTo(-l*1.5,l*.16);x.stroke()}
    function maple(x,l){for(let i=-2;i<=2;i++){x.save();x.rotate(i*.68);const s=l*(1.25-Math.abs(i)*.2);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.45,-s*.36,s,0);x.quadraticCurveTo(s*.45,s*.36,0,0);x.fill();x.restore()}x.lineWidth=l*.12;x.beginPath();x.moveTo(0,0);x.lineTo(-l*.9,l*.1);x.stroke()}
    function events(t, D) {                                                  // → 그릴 것이 있나
        const day = D.h > 6 && D.h < 18.9, A = M.auto, wn = WIND[S.wd], L = D.A.w > D.B.w ? D.A : D.B, put = (X, Y) => { x.translate(X, Y); x.transform(L.k, -L.e, 0, 1, 0, 0); }, top = (X, lim, y) => Math.min(y, lim - (X + 850) / L.k * L.e - 95);
        const may = (k, ok, a, b) => { if (!ok) { A[k] = 0; return; } if (!A[k]) A[k] = t + a * (.4 + Math.random()); if (t > A[k]) { M.ev[k] = { t, s: Math.random() }; A[k] = t + a + Math.random() * b; } };
        may('bird', day && S.wx < 2, 40, 60); may('fly', day && S.wx === 0 && S.sn === 0 && S.wd < 2, 25, 35);
        const want = S.sn === 2 && wn && S.wx !== 4 ? (wn > .7 ? 6 : 2) : 0; if (M.stk.length < want && Math.random() < M.dt * (wn > .7 ? 1.3 : .3)) M.stk.push({ x: -225 + Math.random() * 450, y: -250 + Math.random() * 470, a: Math.random() * 6.3, l: 22 + Math.random() * 11, m: Math.random() < .5, t, k: 3 + Math.random() * 2 });   // 🍂 3 ~ 5초 붙어 있어요
        const any = M.stk.length || M.ev.bird || M.ev.fly; if (!any && !drawn) return false; drawn = !!any;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 300, 320); x.setTransform(.5, 0, 0, .5, 150, 160); x.fillStyle = x.strokeStyle = '#000'; x.lineCap = x.lineJoin = 'round';
        M.stk = M.stk.filter(o => {
            const d = t - o.t; let X = o.x, Y = o.y, a = o.a, s = 1; if (S.wo > .5 && X > 0 && d < .5) return false;             // 열린 쪽에는 유리가 없어요
            if (d < .45) { const e = 1 - d / .45; X -= e * e * 330; Y -= e * e * 90; a += e * 5; } else if (d > o.k) { const e = d - o.k; if (e > 1.1) return false; X += e * e * 520 + e * 60; Y += Math.sin(e * 6) * 26 - e * 40; a += e * 9; } else { const q = wn * (.35 + M.gu); a += Math.sin(t * 23 + o.a * 9) * .09 * q + Math.sin(t * 3 + o.a) * .06; Y += (d - .45) * 3.2; s = 1 + Math.sin(t * 19 + o.a) * .05 * q; }
            x.save(); put(X, Y); x.scale(s, 1); x.rotate(a); if (o.m) maple(x, o.l * 1.1); else leafPath(x, o.l); x.restore(); return true;
        });
        const B = M.ev.bird, F = M.ev.fly;
        if (B) { const d = (t - B.t) / 2.9; if (d > 1) M.ev.bird = 0; else for (let i = 0; i < 4; i++) { const q = d * 1.5 - i * .11, X = -330 + q * 640, Y = top(X, 500, 40) - 90 * (q - .5) - 60 + B.s * 70 + (i % 2 ? -44 : 36) * (.5 + i * .25) + Math.sin(q * 9 + i) * 8, f = Math.sin(t * 15 + i * 1.7), s = 38 - i * 4; x.save(); put(X, Y); x.rotate(-.2); x.beginPath(); x.moveTo(-s * 1.3, -f * s * .8); x.quadraticCurveTo(-s * .5, -s * .34 - f * s * .45, 0, 0); x.quadraticCurveTo(s * .5, -s * .34 - f * s * .45, s * 1.3, -f * s * .8); x.quadraticCurveTo(s * .5, s * .02 - f * s * .2, 0, s * .34); x.quadraticCurveTo(-s * .5, s * .02 - f * s * .2, -s * 1.3, -f * s * .8); x.fill(); x.beginPath(); x.ellipse(0, s * .1, s * .22, s * .5, 1.2, 0, 7); x.fill(); x.restore(); } }
        if (F) {                                                             // 🦋 작게 · 크고 둥근 곡선을 그리며 지나가요
            const d = (t - F.t) / 13; if (d > 1) M.ev.fly = 0; else for (let i = 0; i < 2; i++) {
                const way = q => { const X = -330 + q * 660 + Math.sin(q * 7.5 + i * .9 + F.s * 6) * 105; return [X, top(X, 560, 60) - 70 + i * 44 + Math.sin(q * 6.1 + 1.1 + i * .7 + F.s * 3) * 118]; }, q = d * 1.12 - i * .07, [X, Y] = way(q), [X2, Y2] = way(q + .01), w = Math.abs(Math.cos(t * (8.5 + i) + i)) * .7 + .3, s = 22 - i * 5;
                x.save(); put(X, Y + Math.sin(t * 7 + i) * 4); x.rotate(Math.atan2(Y2 - Y, X2 - X) * .55 + .5); for (const m of [-1, 1]) { x.save(); x.scale(m * w, 1); x.beginPath(); x.moveTo(0, -s * .1); x.bezierCurveTo(s * .3, -s * 1.25, s * 1.45, -s * 1.2, s * 1.15, -s * .35); x.bezierCurveTo(s * 1.05, 0, s * .5, .05 * s, 0, s * .08); x.bezierCurveTo(s * .55, s * .1, s * 1.05, s * .45, s * .72, s * .92); x.bezierCurveTo(s * .45, s * 1.15, s * .12, s * .7, 0, s * .1); x.fill(); x.restore(); } x.beginPath(); x.ellipse(0, 0, s * .1, s * .5, 0, 0, 7); x.fill(); x.restore();
            }
        }
        return true;
    }

    /* ---------- 방 안 : 햇살 속 먼지 · 창문을 열면 들어오는 것 (비 · 눈 · 꽃잎 · 낙엽) ---------- */
    let inC = null, moC = null, P = [], owe = 0;
    const MO = [...Array(60)].map((_, i) => { const r = n => hsh(i * 7.3 + n * 31.7); return { x: r(1) * 1920, y: r(2) * 900, z: 60 + r(3) * 560, a: r(4) * 6.28, s: .7 + r(5) * 1.5, v: .3 + r(6) * .7 }; });
    function layer(old, cls, r) {                                            // 방에 까는 그림판 (책상 그림 좌표로 그려요)
        let c = old; if (!c) { c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); } if (c.parentNode !== stage()) stage().appendChild(c);
        const w = Math.round(Math.min(1280, innerWidth)), h = Math.round(w * r.h / r.w); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } Object.assign(c.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
        const g = c.getContext('2d'), k = w / r.w; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, -r.x * k, -r.y * k); if (S.sd < 0) g.transform(-1, 0, 0, 1, 1920, 0); return c;
    }
    const off = c => { if (c) c.remove(); return null; };
    function room(t, dt, D, r) {
        const sunny = D.A.w * (S.wx ? 0 : 1) * ss(5.9, 7, D.h) * (1 - ss(18, 18.9, D.h)) * S.open * (1 - S.rv * .5);
        if (sunny < .02) moC = off(moC); else {
            moC = layer(moC, 'rw-mo', r); const g = moC.getContext('2d'), c = D.sun, m = Math.max(...c), col = c.map(v => Math.round(255 * Math.pow(v / m, .45))), L = D.A;
            for (const o of MO) { const X = ((o.x + t * 7 * o.v + Math.sin(t * .35 + o.a) * 30) % 1960 + 1960) % 1960 - 20, y = ((o.y - t * 4 * o.v + Math.sin(t * .5 + o.a * 2) * 18) % 940 + 940) % 940, q = X + 500, a = o.z + q * L.k - 850, b = y - q * L.e - 95; if (Math.abs(a) > 225 || Math.abs(b) > 285 || Math.abs(a) < 16) continue; const al = sunny * (.35 + .65 * Math.abs(Math.sin(t * .8 * o.v + o.a))), Y = y + Math.min(200, o.z * .5), R = o.s * 3.6, G = g.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(255,255,250,${al})`); G.addColorStop(.35, `rgba(${col},${al * .6})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(X - R, Y - R, R * 2, R * 2); }
        }
        const wn = WIND[S.wd], a = AMT[S.am], kind = S.wx === 4 ? 'snow' : S.wx === 2 || S.wx === 3 ? 'rain' : S.sn === 0 ? 'petal' : S.sn === 2 && wn ? 'leaf' : '', rate = S.st === 2 ? ({ snow: 5 + 22 * a, rain: 4 + 26 * a, petal: .5 + 2.2 * wn, leaf: .25 + 1.1 * wn }[kind] || 0) * (.5 + .5 * wn + .8 * wn * M.gu) : 0;
        owe = Math.min(6, owe + rate * dt); while (owe >= 1) { owe--; if (P.length < 110) P.push({ k: kind, x: -50 - Math.random() * 60, y: kind === 'rain' ? 380 + Math.random() * 330 : 40 + Math.random() * 560, vx: (kind === 'rain' ? 240 : 95) * (.5 + Math.random()) * (1 + wn * 1.3), vy: kind === 'rain' ? 330 + Math.random() * 160 : kind === 'snow' ? 62 + Math.random() * 75 : 40 + Math.random() * 45, g: DESK_EDGE.back + 14 + Math.pow(Math.random(), 1.4) * 185, a: Math.random() * 6.3, w: 1 + Math.random() * 2, s: Math.random(), l: 0, m: Math.random() < .4 }); }
        if (!P.length) { inC = off(inC); return; }
        inC = layer(inC, 'rw-in', r); const g = inC.getContext('2d'); g.lineCap = 'round';
        P = P.filter(o => {
            const fall = o.k !== 'rain'; if (!o.l) { o.x += (o.vx + (fall ? Math.sin(t * o.w + o.a) * 46 + wn * M.gu * 150 : 0)) * dt; o.y += (o.vy + (fall ? Math.cos(t * o.w * .8 + o.a) * 22 : 0)) * dt; o.a += fall ? dt * o.w * 1.1 : 0; if (o.y >= o.g) { o.y = o.g; o.l = .001; } if (o.x > 1990) return false; } else o.l += dt;
            const rest = { snow: 1.8, rain: 2.6, petal: 7, leaf: 8 }[o.k], al = o.l ? 1 - ss(rest * .55, rest, o.l) : 1; if (al <= 0) return false; const z = .75 + .45 * (o.g - DESK_EDGE.back) / 200;
            if (o.k === 'snow') { const R = (3.2 + o.s * 4.4) * z, G = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, R * 1.5); G.addColorStop(0, `rgba(255,255,255,${al})`); G.addColorStop(.55, `rgba(255,255,255,${al * .92})`); G.addColorStop(.72, `rgba(176,160,196,${al * .34})`); G.addColorStop(1, 'rgba(176,160,196,0)'); g.save(); g.translate(o.x, o.y); if (o.l) g.scale(1, .5); g.translate(-o.x, -o.y); g.fillStyle = G; g.fillRect(o.x - R * 1.5, o.y - R * 1.5, R * 3, R * 3); g.restore(); }
            else if (o.k === 'rain') {
                if (!o.l) { const q = .026; g.strokeStyle = `rgba(150,172,214,${.62})`; g.lineWidth = 2.1 * z; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * q, o.y - o.vy * q); g.stroke(); }
                else { if (o.l < .28) { const q = o.l / .28; g.strokeStyle = `rgba(150,172,214,${.7 * (1 - q)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(o.x, o.y, 3 + q * 13 * z, 1.2 + q * 4.6 * z, 0, 0, 7); g.stroke(); for (const d of [-1, .2, 1]) { g.beginPath(); g.arc(o.x + d * q * 13, o.y - Math.sin(q * 3.1) * (9 + o.s * 7), 1.5, 0, 7); g.fillStyle = `rgba(150,172,214,${.8 * (1 - q)})`; g.fill(); } } const A = (4.5 + o.s * 5) * z; g.fillStyle = `rgba(128,150,200,${al * .36})`; g.beginPath(); g.ellipse(o.x, o.y, A, A * .5, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${al * .8})`; g.beginPath(); g.ellipse(o.x - A * .3, o.y - A * .16, A * .36, A * .15, 0, 0, 7); g.fill(); }
            } else {
                const leafy = o.k === 'leaf', l = (leafy ? 10 + o.s * 6 : 5 + o.s * 3) * z, tilt = o.l ? .5 : .35 + .65 * Math.abs(Math.cos(o.a * 1.3)); g.globalAlpha = al; if (o.l) { g.fillStyle = 'rgba(120,80,100,.16)'; g.beginPath(); g.ellipse(o.x + 1, o.y + l * .32, l * 1.05, l * .34, 0, 0, 7); g.fill(); }
                g.save(); g.translate(o.x, o.y); g.scale(1, tilt); g.rotate(o.a); g.fillStyle = leafy ? ['#e58a4b', '#d9653f', '#e8b04f', '#c8583f'][Math.floor(o.s * 4)] : o.m ? '#ffc4d6' : '#ffdbe6'; g.strokeStyle = leafy ? '#9c5038' : '#eda0ba'; if (leafy && o.m) maple(g, l * 1.15); else if (leafy) leafPath(g, l); else { g.beginPath(); g.moveTo(-l, 0); g.bezierCurveTo(-l * .5, -l, l * .8, -l * .9, l, -l * .18); g.lineTo(l * .72, 0); g.lineTo(l, l * .18); g.bezierCurveTo(l * .8, l * .9, -l * .5, l, -l, 0); g.fill(); g.lineWidth = .8; g.stroke(); } g.restore(); g.globalAlpha = 1;
            } return true;
        });
    }

    /* ---------- js/roomdark.js 가 쓰는 것 ---------- */
    const live = () => S.st > 0 || S.open > .003, near = (v, to, k) => Math.abs(to - v) < .004 ? to : v + (to - v) * k, slot = () => Math.floor(Date.now() / 3e5);
    let D = null, sl = -1;
    window.RW = {
        FS, live, trees, ec,
        anim: () => S.open !== +(S.st > 0) || S.wo !== +(S.st === 2) || S.rv !== +!rdOn(),
        gl: () => !calm() && (S.wx > 1 || S.wd > 0 || S.sn === 0 || S.sn === 2 || !!M.ev.bird || !!M.ev.fly),                    // 그래픽으로 계속 그려야 하는 날씨
        slot: () => S.h == null ? slot() : S.h, key: () => [S.open.toFixed(2), S.wo.toFixed(2), S.sd, S.wx, S.am, S.sn].join(),
        /* 한 장면 : 값 섞기 · 바람 · 방 안 (r = 보이는 자리) → { D, ev : 지나가는 그림자가 바뀌었나 } */
        step(now, r) {
            const t = now / 1000, dt = M.dt = Math.min(.1, M.last ? (now - M.last) / 1000 : 0); M.last = now; M.t = t; const k = 1 - Math.exp(-dt * 3.4); S.open = near(S.open, +(S.st > 0), k); S.wo = near(S.wo, +(S.st === 2), k); S.rv = near(S.rv, +!rdOn(), 1 - Math.exp(-dt * 6));
            const s = this.slot(); if (s !== sl || !D) { sl = s; D = null; } if (!D || this.dirty) { this.dirty = false; const n = new Date(slot() * 3e5); D = light(S.h == null ? n.getHours() + n.getMinutes() / 60 : S.h); H.style.setProperty('--rdb', (.35 + .6 * cl(this.amb(true)[1] * 1.15)).toFixed(3)); }
            let ev = false; if (!calm()) { sim(t, dt); ev = events(t, D); if (r) room(t, dt, D, r); } return { D, ev };
        },
        uni: () => ({ sd: S.sd, open: S.open, wo: S.wo, soft: D.soft, wa: D.A.w, wb: D.B.w, tm: M.t % 3000, rp: M.rp, sp: M.sp, drift: M.dr, wnd: calm() ? 0 : WIND[S.wd], gust: M.gu, amt: AMT[S.am], flash: M.fl, leafk: calm() || S.wx === 4 ? 0 : S.sn === 2 ? .28 + .72 * WIND[S.wd] : S.sn === 1 ? Math.max(0, WIND[S.wd] - .3) * .35 : 0, petk: calm() || S.wx === 4 || S.sn ? 0 : .38 + .62 * WIND[S.wd], mvk: drawn ? 1 : 0 }),
        sv: () => [0, 1, 2, 3].map(i => +(i === S.sn)), wv: () => [+(S.wx === 0), +(S.wx === 1), +(S.wx === 2 || S.wx === 3), +(S.wx === 4)], sun: () => D.sun.map(v => v * (1 - M.cp)),
        rm: () => S.rv * mix(1, D.rm > .5 ? 1 - (1 - D.rm) * .4 : D.rm, S.open), lk: () => (1 - S.rv) * mix(1, mix(.16, 1, D.dk), S.open),
        /* 📔 다이어리에 드는 은은한 바깥빛 (js/bookdark.js) */
        amb: raw => { const b = [.0042, .0046, .0125]; if (!live() || !D) return raw ? [0, 0, 0] : b; const o = raw ? 1 : S.open; return b.map((v, i) => Math.round((v + (D.amb[i] + D.sun[i] * .22 * Math.max(D.A.w, D.B.w)) * o) * 200) / 200); },
        end() { inC = off(inC); moC = off(moC); P = []; M.last = 0; M.stk = []; M.ev = {}; if (!S.st) S.open = S.wo = 0; H.style.removeProperty('--rdb'); },
        kill() { S.st = 0; S.open = S.wo = 0; this.end(); }
    };
    /* ---------- 바꾸기 · 기억하기 ---------- */
    const KEY = 'diary_room_win', LOCAL = 'malang_room_win', SIDE = 'diary_win_side', SLOCAL = 'malang_win_side';
    window.rwState = () => S.st;
    window.rwSet = (v, load) => { v = cl(Math.round(+v || 0), 0, 2); if (v === S.st) return; if (!live()) S.rv = +!rdOn(); S.st = v; if (load) { S.open = +(v > 0); S.wo = +(v === 2); S.rv = +!rdOn(); } rdWin(load); };          // 바꾸기만 (적지 않아요)
    window.rwGo = v => { rwSet(v); if (S.st === v) prefSet(KEY, LOCAL, v); };       // 전원 버튼 창에서 = 적어요
    const sideShow = () => document.querySelectorAll('#winSide [data-v]').forEach(b => b.classList.toggle('on', (b.dataset.v === 'right') === (S.sd < 0)));
    window.rwSide = v => { prefSet(SIDE, SLOCAL, v === 'right' ? 'right' : 'left'); S.sd = v === 'right' ? -1 : 1; P = []; sideShow(); rdWin(); };   // ⚙ 설정 🪟 창문 자리
    window.rwLoad = () => { S.sd = prefGet(SIDE, SLOCAL) === 'right' ? -1 : 1; sideShow(); rwSet(prefGet(KEY, LOCAL), true); };   // js/drvload.js applyLoadedData
    window.rwTest = o => { Object.assign(S, o); if ('wx' in o || 'wd' in o || 'sn' in o) { P = []; M.stk = []; M.ev = {}; } if (o.go) { M.ev[o.go] = { t: performance.now() / 1000, s: Math.random() }; if (o.go === 'bolt') M.ft = performance.now() / 1000; } RW.dirty = true; if (!S.st) rwSet(1); else rdWin(); return Object.assign({}, S); };   // 🧪 상황판 테스트 탭 (이 화면에서만 · 적지 않아요)
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['roomwin'] = true;
