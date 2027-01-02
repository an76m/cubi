/* 말랑달콤 다이어리 - js/roomdark.js
   🌙 방 불 끄기 + 빛 반사 (도련 01-01 시안 185 ~ 189) : 켠 스탠드 · 캔들 · 전구줄만 방을 비춰요
   쓰는 부품 : desk · deskitem · roomwin · app · bookdark · deskdef · desklights
   - 책상 그림은 그대로 두고 그 위에 두 겹 = 어둠(곱하기) + 반짝임(스크린) → 시계 · 불꽃 · 서랍도 그대로 움직여요
   - 소품마다 겉모양(그림의 테두리 · 밝고 어두움으로 짐작한 둥근 정도) · 깊이 · 재질(종류 표 RD_MAT) 을 두고 그래픽 장치가 빛을 계산해요
   - 💡 전구줄 (도련 01-01) = 전구 자리마다 '그 전구 하나가 켜졌을 때의 빛' 을 색 없이 한 번만 계산해 둬요 (G.rp · 그림 한 장에 네 자리) → 깜빡임 · 색이 바뀌어도 다시 계산하지 않고 켜진 만큼 · 지금 색으로 더하기만 · 흔들린 전구 자리만 다시
   - 💻 컴퓨터 화면 = 네모난 불빛 (늘 켜져 있어요 · 화면 자리 = 소품.scr) : 화면만 밝고 몸통은 어두워요 · 앞으로만 비춰요 → 키보드는 화면 가까운 줄의 윗모서리만 · 앞 책상 · 옆 물건 테두리 · 책상에 비친 화면
   - 소품 = 2D 그림답게 거의 평평 (FLAT · 도련 01-02 시안 216) : 둥근 명암만 줄이고 받는 빛 (가까울수록 밝게 · 반짝임 · 윗면 빛) 은 그대로
   - 그림자 = 모든 불빛 (스탠드 · 캔들 · 전구) 이 모든 소품의 깊이를 보고 드리워요 (shadow · shade)
   - 계산 = 무언가 바뀌었을 때만 (자리 · 불 켜고 끄기) · 움직이는 동안 1초에 10번 · 멈추면 계산 안 해요 · 움직이는 소품은 따로 그려서 손을 바로 따라와요
   - 🪟 커튼을 걷으면 (js/roomwin.js) = 창문 빛도 여기서 같이 그려요 (winBake 굽기 → winLight 얹기 → show) · 방 불이 켜져 있어도 그래픽 장치를 써요 (busy)
   - 🪞 반사 (js/roomref.js) = 방 불이 켜진 평소 책상에서도 늘 → 소품 겉모양까지만 만들고 (빛 계산은 안 해요) 바뀔 때 한 장만 그려요 (refTick)
   - 저장 · 켤 때 그대로 = js/roomexit.js (여기는 빛만) · 다이어리모드 = js/bookdark.js */
(function () {
    const FPS = 10, LW = 1280, U = .66, PAD = 4, NL = 16, ZM = 600, BACK = DESK_EDGE.back, FRONT = 1034;
    /* 재질 = [반짝임 0 ~ 1, 모서리 둥근 폭(px), 그림 속 굴곡] */
    const RD_MAT = { wallshelf: [.28, 9, .4], clock: [.55, 30, .12], peg: [.3, 4, .15], drawer: [.38, 16, .35], bookshelf: [.34, 12, .3], vase: [.8, 70, .9], lamp: [.7, 40, .3], riser: [.34, 9, .4], taperack: [.6, 7, .5], candle: [.9, 60, .2], phone: [.75, 16, .3], digicam: [.75, 16, .45], labeler: [.6, 12, .4], pencup: [.5, 60, .25], board: [.08, 14, .5], basket: [.45, 26, 1], computer: [.7, 14, .25], printer: [.5, 16, .35], app: [.7, 8, .1], deskcal: [.25, 8, .2], doll: [.07, 60, .7], 어항: [.95, 24, .2], book: [.24, 13, 0] }, MAT0 = [.25, 14, .3];
    let blink = '', on = false, G = null, sig = '', timer = 0, raf = 0, kickT = 0, swT = 0, kicked = new Set(), act = [], flames = 0, halo = null, need = false, still = false;
    const H = document.documentElement, stage = () => document.getElementById('deskStage'), num = (el, k) => parseFloat(el.style[k]) || 0;
    const seen = () => !document.hidden && H.classList.contains('desk-on') && !H.classList.contains('dk-bgon') && !!stage();
    const lin = c => { const n = parseInt(String(c).slice(1), 16), L = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)), m = Math.max(...L, .01); return L.map(v => v / m); };
    const tint = (c, k, t) => lin(/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#fff3c4').map((v, i) => v * t[i] * k);

    /* 🕯️ 캔들 불빛 색 : 맨 앞 (진짜 촛불) = 노란 주황 · 고른 색 = 그 색 그대로 비슷한 밝기로 */
    const FIRE0 = '#fff3c4', fireC = c => { if (!/^#[0-9a-f]{6}$/i.test(c || '') || c.toLowerCase() === FIRE0) return tint(FIRE0, 1, [.78, .333, .11]); const v = lin(c), k = Math.min(1.05, .36 / (v[0] * .2126 + v[1] * .7152 + v[2] * .0722)); return v.map(x => x * k); };
    const glow = (c, raw) => { const L = c.map(v => Math.pow(v / 255, 2.2)), m = Math.max(...L, .01), t = raw ? [1, 1, 1] : [1, .76, .85]; return L.map((v, i) => v / m * t[i]); };   // 전구 지금 색 [r, g, b] → 빛
    const fireH = (c, t) => !/^#[0-9a-f]{6}$/i.test(c || '') || c.toLowerCase() === FIRE0 ? tint(FIRE0, 1, t) : lin(c);

    const CN = 7, FX = 12, FY = [7, -15];                                     // 🕯️ 따로 흔들리는 촛불 수 (더 많으면 묶어요) · 미리 계산해 두는 네 모습 = 왼쪽 · 오른쪽으로 기움 × 작은 불꽃 · 큰 불꽃
    /* ---------- 셰이더 ---------- */
    /* 그림자 : 이 자리 → 불빛까지 걸어가며 앞을 막는 소품이 있나 (sn = 걸음 수) */
    /* 소품이 받는 빛 : nl = 둥근 모양대로 (FLAT 만큼만) · 나머지 = 납작한 판이 f 만큼 앞에 있는 불빛을 받듯이 · id 0 = 벽 · 책상 (그대로) */
    const FLAT = .04, FLT = `float flt(vec3 d,float nl,float id,float f){if(id<.002)return nl;vec3 e=d+vec3(0.,0.,f);return mix(e.z/max(length(e),1.),nl,${FLAT});}`;
    const SHD = FLT + `uniform sampler2D OR;float shadow(vec3 p,vec3 l,float nr,int n,float own){float o=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<40;i++){if(i>=n)break;vec3 q=mix(p,l,.03+.95*(float(i)+j)/float(n));if(distance(q,l)<nr)continue;vec2 s=(vec2(q.x,q.y+(q.z>90.?min(200.,q.z*.5):0.))-rg.xy)/rg.zw;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)continue;ivec2 k=ivec2(s*vec2(textureSize(O,0)));float z=texelFetch(O,k,0).r*${ZM}.;if(z>q.z+6.&&z<q.z+120.&&(own<=0.||abs(texelFetch(OR,k,0).a-own)>.002))o+=smoothstep(6.,20.,z-q.z);}return 1.-.82*smoothstep(0.,float(n)*.14,o);}`;
    const VS = '#version 300 es\nin vec2 p;out vec2 v;uniform vec4 q;void main(){vec2 t=p*.5+.5;v=t;gl_Position=vec4((q.xy+t*q.zw)*2.-1.,0,1);}';
    const HD = '#version 300 es\nprecision highp float;in vec2 v;', O2 = 'layout(location=0) out vec4 a;layout(location=1) out vec4 b;';
    const FS = {
        /* 벽 · 책상 면 (zero = 늘 0 : 0 을 바로 쓰면 어떤 그래픽 장치가 .502 로 잘못 묶어 벽이 안 어두워졌어요 · 도련 01-01) */
        base: HD + O2 + `uniform vec4 rg;uniform vec2 ln,zero;void main(){float y=rg.y+v.y*rg.w,d=y-ln.x;vec3 n=vec3(0.),m=vec3(0.,0.,.04);if(y>=ln.y){n.y=.05;m=vec3((ln.y-ln.x)*2.,ln.y-ln.x,.25);}else if(d>=0.){n.y=-.86;m=vec3(d*2.,d,.42);}a=vec4(n.x*.498+.502,n.y*.498+.502,zero);b=vec4(m.x/${ZM}.,m.y/255.,m.z,1.);}`,
        /* 소품 하나 (fl = 바닥에 깔린 것) */
        item: HD + O2 + `uniform sampler2D t1,t2;uniform vec4 rg,q;uniform vec2 ln,zo;uniform float rk,em,fl,mu;void main(){vec4 n=texture(t1,v);if(n.a<.5)discard;vec4 m=texture(t2,v);if(fl>.5){float d=max(0.,rg.y+(q.y+v.y*q.w)*rg.w-ln.x);a=vec4(.502,-.86*.498+.502,0.,rk);b=vec4(d*2./${ZM}.,d/255.,.05,1.);return;}a=vec4(n.rg,n.b*em,rk);b=vec4((zo.x+m.r*64.)/${ZM}.,zo.y/255.,m.g*mu,1.-m.b);}`,
        /* 빛 (스탠드) : L = 어둠 한 겹 · S = 반짝임 · O = 모든 소품의 깊이 (그림자) · NR = 불빛 둘레 · OW = 그 스탠드의 차례 (제 갓 · 제 몸에는 안 가려요 · 갓이 막는 쪽은 비추는 쪽 D 가 맡아요) */
        light: HD + O2 + `uniform sampler2D N,M,B,O;uniform vec4 P[${NL}],D[${NL}],rg;uniform vec3 C[${NL}];uniform int cnt,sn;uniform float amb,pass,NR[${NL}],OW[${NL}];
${SHD}
void main(){vec4 n4=texture(N,v);vec4 m4=texture(M,v);vec3 m=m4.rgb;vec2 q=(n4.rg*255.-128.)/127.;float e=n4.b,sc=1.-m4.a;vec3 n=vec3(q,sqrt(max(.04,1.-dot(q,q))));vec2 w=rg.xy+v*rg.zw;
 vec3 p=vec3(w.x,w.y-m.g*255.,m.r*${ZM}.);float s=m.b,gl=mix(7.,95.,s*s);float oc=1.;vec3 V=normalize(vec3((960.-w.x)*.25,-360.,900.)),dif=vec3(0.),spe=vec3(0.);bool tb=n.y<-.8&&s<.44;
 for(int i=0;i<${NL};i++){if(i>=cnt)break;vec4 l=P[i];vec3 d=l.xyz-p;float r=length(d);if(r>l.w*2.7)continue;vec3 K=d/max(r,1.);float at=1./(1.+pow(r/l.w,2.)*4.6);at*=smoothstep(l.w*2.7,l.w*.5,r);
  if(D[i].w==4.){ /* 💻 화면 : 네모에서 가장 가까운 점이 비춰요 */
   vec2 hf=D[i].xy;d=vec3(clamp(p.xy,l.xy-hf*.8,l.xy+hf*.8),l.z)-p;r=length(d);K=d/max(r,1.);float ow=step(abs(n4.a-OW[i]),.002),dn=w.y-(l.y+NR[i]+hf.y);
   if(ow>.5){vec2 o=max(abs(vec2(w.x-l.x,w.y-l.y-NR[i]))-hf,0.);float g=length(o);float kb=smoothstep(6.,44.,dn)*exp(-max(0.,dn-44.)/46.)*exp(-max(0.,abs(w.x-l.x)-hf.x*.7)/(hf.x*.45)),up=smoothstep(.04,.5,-n.y);dif+=C[i]*(.1*exp(-g/6.)+kb*(.17+1.05*up)*(1.-.85*smoothstep(.04,.4,n.y)));if(pass>.5)spe+=C[i]*s*.3*kb*up;oc=dn>0.?mix(.7,.22,smoothstep(40.,130.,dn)):.35;continue;}
   float em=smoothstep(-.22,.75,-K.z),a2=em/(1.+pow(r/l.w,2.)*4.6)*smoothstep(l.w*2.7,l.w*.5,r);if(pass>.5)a2*=shadow(p+n*4.,l.xyz,40.,sn,OW[i]);
   float nl=tb?.2-K.y*.8:dot(n,K);dif+=C[i]*a2*max(0.,((tb?nl:flt(d,nl,n4.a,110.))+.16)/1.16)*1.5;
   if(tb){float u=(p.z-l.z)*.95-(${BACK}.-l.y-hf.y),x=abs(p.x-l.x)-hf.x,b=10.+max(0.,p.z-l.z)*.12;spe+=C[i]*.3*smoothstep(b,-b,x)*smoothstep(-b,b,u)*smoothstep(hf.y*2.+b,hf.y*2.-b*3.,u)*exp(-max(0.,p.z-l.z)/210.);}
   else{vec3 h=normalize(K+V);float ed=max(0.,1.-n.z)+.0001;spe+=C[i]*a2*s*(pow(max(.0001,dot(n,h)),gl)*(.5+gl*.05)+pow(ed,1.2)*smoothstep(0.,.7,nl)*2.2);}continue;}
  float cn=1.;if(D[i].w==1.)cn=mix(abs(n4.a-OW[i])<.002?.035:.07,1.,smoothstep(.5,.96,dot(-K,normalize(D[i].xyz))));
  if(pass>.5)at*=shadow(p+n*4.,l.xyz,NR[i],sn,OW[i]);float nl=dot(n,K);dif+=C[i]*at*cn*max(0.,((tb?nl:flt(d,nl,n4.a,110.))+.16)/1.16)*1.25;vec3 h=normalize(K+V);float ed=max(0.,1.-n.z)+.0001,lit=smoothstep(-.1,.35,nl);
  if(!tb){spe+=C[i]*at*cn*lit*s*(pow(max(.0001,dot(n,h)),gl)*(.5+gl*.075)+pow(ed,1.2)*smoothstep(.1,.85,nl)*2.2);if(s>.98){float g=fract((w.x*.9+w.y)/190.);spe+=C[i]*at*cn*(smoothstep(.62,.72,g)*smoothstep(.98,.9,g)*.5+.1);}}
  else{float h2=max(20.,p.y-l.y),t=(p.z-l.z)/(h2*1.9),x=(p.x-l.x)/(20.+h2*.16*(.5+t));if(h2<330.)spe+=C[i]*(D[i].w==2.?.8:.4)*exp(-x*x)*smoothstep(-.06,.22,t)*(1.-smoothstep(.35,1.5,t))*mix(.34,.42,smoothstep(.05,.42,s))*1.1;}}
 if(pass<.5){a=vec4(sqrt(min(dif*.6,1.)),1.);b=vec4(0.);return;}
 vec3 bn=texture(B,v).rgb,L=dif+bn*bn*.9*oc+vec3(.0042,.0046,.0125)*amb;L=mix(L,max(L,vec3(.8,.69,.5)),min(1.,e*1.2));L=mix(L,vec3(.86,.88,.95),sc);spe=spe*(1.-min(1.,e*3.))*(1.-sc)+vec3(.04,.022,.006)*e*e;
 a=vec4(pow(min(L,1.),vec3(1./2.2)),1.);b=vec4(sqrt(min(spe,1.)),1.);}`,
        /* 💡 전구 네 자리를 한 번에 (색 없이 · R G B A = 자리 넷) */
        bulb: HD + O2 + `uniform sampler2D N,M,B,O;uniform vec4 P[4],rg;uniform int cnt,sn;uniform float pass;
${SHD}
void main(){vec4 n4=texture(N,v);vec3 m=texture(M,v).rgb;vec2 q=(n4.rg*255.-128.)/127.;vec3 n=vec3(q,sqrt(max(.04,1.-dot(q,q))));vec2 w=rg.xy+v*rg.zw;
 vec3 p=vec3(w.x,w.y-m.g*255.,m.r*${ZM}.);float s=m.b,gl=mix(7.,95.,s*s);vec3 V=normalize(vec3((960.-w.x)*.25,-360.,900.));vec4 dif=vec4(0.),spe=vec4(0.);bool tb=n.y<-.8&&s<.44;
 for(int i=0;i<4;i++){if(i>=cnt)break;vec4 l=P[i];vec3 d=l.xyz-p;float r=length(d);if(r>l.w*3.6)continue;vec3 K=d/max(r,1.);float at=1./(1.+pow(r/l.w,2.)*4.)*smoothstep(l.w*3.6,l.w*.5,r),nl=dot(n,K),ds=at*max(0.,((tb?nl:flt(d,nl,n4.a,110.))+.12)/1.12)*1.25,sp=0.;
  vec3 h=normalize(K+V);float ed=max(0.,1.-n.z)+.0001,lit=smoothstep(-.1,.35,nl);if(!tb)sp=at*lit*s*(pow(max(.0001,dot(n,h)),gl)*(.5+gl*.075)+pow(ed,1.2)*smoothstep(.1,.85,nl)*2.2);
  else{float h2=max(20.,p.y-l.y),t=(p.z-l.z)/(h2*1.9),x=(p.x-l.x)/(20.+h2*.16*(.5+t));if(h2<330.)sp=.8*exp(-x*x)*smoothstep(-.06,.22,t)*(1.-smoothstep(.35,1.5,t))*mix(.34,.42,smoothstep(.05,.42,s))*1.1;}
  float f=pass>.5&&ds+sp>.002?shadow(p+n*4.,l.xyz,14.,sn,0.):1.;dif[i]=ds*f;spe[i]=sp*f;}
 if(pass<.5){a=sqrt(min(dif*.6,vec4(1.)));b=vec4(0.);return;}
 vec4 bn=texture(B,v);float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;a=sqrt(min((dif+bn*bn*.9)*.5,vec4(1.)))+g;b=sqrt(min(spe*.5,vec4(1.)))+g;}`,
        /* 🕯️ 캔들 (도련 01-01 시안 192) : 아주 작은 불 = 가까이만 세고 금세 약해져요 · 초 몸통이 속에서 비치고 · 바로 아래는 제 몸통에 가려 어둡고 · 옆 물건은 그림자를 드리워요
           D = [몸통 반지름, 바닥에서 불꽃까지, 몸통 높이, 불꽃 밑 세로 자리] · O = 모든 소품의 깊이 (그림자) */
        candle: HD + O2 + `uniform sampler2D N,M,B,O;uniform vec4 P[4],D[4],rg;uniform int cnt,sn;uniform float pass,cm;
${FLT}
float shade(vec3 p,vec3 l,float rb){float o=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),e=.936/float(sn);for(int i=0;i<36;i++){if(i>=sn)break;vec3 q=mix(p,l,.04+e*(float(i)+j));if(abs(q.x-l.x)<rb+8.&&q.z>l.z-rb*2.-34.)continue;vec2 s=(vec2(q.x,q.y+(q.z>90.?min(200.,q.z*.5):0.))-rg.xy)/rg.zw;float z=textureLod(O,s,0.).r*${ZM}.;if(z>q.z+12.&&z<q.z+110.)o+=smoothstep(12.,26.,z-q.z);}return 1.-.8*smoothstep(0.,float(sn)/6.,o);}
void main(){vec4 n4=texture(N,v);vec3 m=texture(M,v).rgb;vec2 q=(n4.rg*255.-128.)/127.;vec3 n=vec3(q,sqrt(max(.04,1.-dot(q,q))));vec2 w=rg.xy+v*rg.zw;
 vec3 p=vec3(w.x,w.y-m.g*255.,m.r*${ZM}.);float s=m.b,gl=mix(7.,95.,s*s),wax=0.;vec3 V=normalize(vec3((960.-w.x)*.25,-360.,900.));vec4 dif=vec4(0.),spe=vec4(0.);bool tb=n.y<-.8&&s<.44;
 for(int i=0;i<4;i++){if(i>=cnt)break;vec4 b0=D[i];float sx=w.x-P[i].x,sy=w.y-b0.w;if(length(P[i].xyz-p)>760.)continue;
  if(abs(sx)<b0.x+5.&&sy>-16.&&sy<b0.z+10.&&s>.87&&s<.93){float t=max(0.,sy),k=min(1.,abs(sx)/b0.x);wax+=(1.15*exp(-t/15.)+.42*exp(-t/48.))*(1.-.45*k*k*k)/cm;continue;}
  for(int k=0;k<4;k++){vec4 l=P[i]+vec4(k%2==0?-${FX}.:${FX}.,k<2?${FY[0]}.:${FY[1]}.,0.,0.);vec3 d=l.xyz-p;float r=length(d);vec3 K=d/max(r,1.);float at=1./(.22+(r/l.w)*(r/l.w))*smoothstep(760.,300.,r),nl=dot(n,K);
   float sh=pass<.5?1.:shade(p,l.xyz,b0.x);if(tb){float dr=length(vec2(p.x-l.x,(p.z-l.z+28.)*.8));sh*=mix(.16,1.,smoothstep(b0.x*.9,b0.x*3.1,dr));at*=1.5;}
   dif[k]+=at*sh*max(0.,((tb?nl:flt(d,nl,n4.a,70.))+.1)/1.1);vec3 h=normalize(K+V);float ed=max(0.,1.-n.z),lit=smoothstep(-.05,.35,nl);
   if(!tb)spe[k]+=min(at,2.5)*sh*lit*s*(pow(max(.0001,dot(n,h)),gl)*(.35+gl*.05)+pow(ed+.0001,1.2)*smoothstep(.1,.85,nl)*.8);
   else{float h2=max(20.,p.y-l.y),t=(p.z-l.z)/(h2*1.9),x=(p.x-l.x)/(9.+h2*.10*max(.1,.4+t));if(h2<330.)spe[k]+=.5*exp(-x*x)*smoothstep(.05,.3,t)*(1.-smoothstep(.3,1.5,t))*.3*sh;}}}
 if(pass<.5){a=sqrt(min(dif*.6,vec4(1.)));b=vec4(0.);return;}
 vec4 bn=texture(B,v);float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;a=pow(min((dif+bn*bn*.8+wax*1.3)*.25,vec4(1.)),vec4(1./3.))+g;b=sqrt(min((spe+wax*.1)*.5,vec4(1.)))+g;}`,
        /* 촛불마다 지금 모습으로 섞기 : W = 네 모습의 몫 × 세기 · C = 색 */
        fire: HD + O2 + `uniform sampler2D ${[...Array(CN).keys()].map(i => 'X' + i + ',Y' + i).join()};uniform vec4 W[${CN}];uniform vec3 C[${CN}];uniform int cnt;
void main(){vec3 l=vec3(0.),s=vec3(0.);vec4 k;${[...Array(CN).keys()].map(i => `if(cnt>${i}){k=texture(X${i},v);l+=C[${i}]*dot(k*k*k*4.,W[${i}]);k=texture(Y${i},v);s+=C[${i}]*dot(k*k*2.,W[${i}]);}`).join('')}
 a=vec4(pow(min(l,1.),vec3(1./2.2)),1.);b=vec4(sqrt(min(s,1.)),1.);}`,
        blur: HD + 'out vec4 o;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=vec4(0.);float w=0.;for(int i=-12;i<=12;i++){float f=float(i),k=exp(-f*f/60.);c+=texture(t,v+d*f)*k;w+=k;}o=c/w;}',
        /* 화면에 : 움직이는 소품은 계산한 자리(cq)의 빛을 지금 자리에 */
        show: HD + `out vec4 o;uniform sampler2D L,S,FL,FS,N,t1,R0,R1,R2,R3,Q0,Q1,Q2,Q3,WE,WX;uniform vec3 wq;uniform float wk;uniform vec4 rg,cq,nq,G[${NL}];uniform vec3 GC[${NL}],RC[16];uniform int gn,bn,rn;uniform float md,mv,rk,br;uniform vec3 U[40],UC[40];uniform vec4 FP[8],FQ[8];uniform int fn;
vec3 dc(vec3 c){return pow(c,vec3(2.2));}vec3 mx(vec4 k,int i){k*=k*2.;return k.r*RC[i]+k.g*RC[i+1]+k.b*RC[i+2]+k.a*RC[i+3];}
void main(){vec2 w=vec2(v.x,1.-v.y),u=w,s=w;float al=1.;if(mv>.5){u=cq.xy+w*cq.zw;s=nq.xy+w*nq.zw;al=texture(t1,w).a;if(al<.02||texture(N,s).a>rk)discard;}
 vec3 l=dc(texture(L,u).rgb)+dc(texture(FL,u).rgb),c;if(rn>0)l+=mx(texture(R0,u),0);if(rn>4)l+=mx(texture(R1,u),4);if(rn>8)l+=mx(texture(R2,u),8);if(rn>12)l+=mx(texture(R3,u),12);float h=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 vec3 wx=vec3(0.);if(wq.x>.5){vec4 e4=texture(WE,u);vec3 e=e4.rgb;wx=texture(WX,u).rgb;wx*=wx*(1.-wq.y*.6);wx+=e*e*wq.y*.5;l=mix(l*mix(wq.z,1.,e4.a)+e*e*2.,mix(vec3(1.,.985,.965),vec3(1.),wk),wq.y);}   /* 🪟 wq = [창문 빛, 켠 방 불의 몫, 소품 불빛의 몫] · e4.a = 켜진 컴퓨터 화면 (낮에도 스스로 밝아요 · 도련 01-02) */
 vec2 pp=rg.xy+s*rg.zw;if(md<.5){c=pow(min(l,1.),vec3(1./2.2));if(mv>.5?rk<=br:texture(N,s).a<=br){for(int i=0;i<bn;i++){vec2 d=pp-U[i].xy;c=max(c,mix(c,UC[i],min(1.,1.3*U[i].z*exp(-dot(d,d)/150.))));}}float ra=mv>.5?rk:texture(N,s).a;for(int i=0;i<fn;i++){if(ra>FQ[i].y+.002)continue;float up=(FP[i].y-pp.y)/FP[i].w,x=(pp.x-FP[i].x-FQ[i].x*up*FP[i].w)/FP[i].z/.84;up=(up-.05)/.86;if(abs(x)<1.&&up>0.&&up<1.)c=mix(c,vec3(1.),textureLod(S,vec2((clamp(x*.5+.5,.01,.99)+float(i))/8.,1.-up),0.).a);}}else{vec3 x=texture(S,u).rgb,y=texture(FS,u).rgb;x=x*x+y*y;if(rn>0)x+=mx(texture(Q0,u),0);if(rn>4)x+=mx(texture(Q1,u),4);if(rn>8)x+=mx(texture(Q2,u),8);if(rn>12)x+=mx(texture(Q3,u),12);if(wq.x>.5){x=x*wq.z+wx+max(l-1.,0.)*.42;l=min(l,1.);}c=pow(l*.5+x,vec3(1./2.2))-pow(l*.5,vec3(1./2.2));vec2 p=pp;for(int i=0;i<gn;i++){float r=length(p-G[i].xy)/G[i].z;if(r<1.){float e=1.-r;e=e*e*e*(.35+.65*e*e)*G[i].w;c+=(1.-c)*GC[i]*e;}}}
 c=md<.5?mix(c,vec3(1.),wk):c*(1.-wk);o=vec4(c+h,al);}`   /* 🪟 wk = 원래 책상 색이 섞인 만큼 (커튼을 치면 천천히 1) */
    };
    function init() {
        const X = glOpen(Object.assign({}, FS, RW.FS, RF.FS), { name: '방 불', vs: VS, alpha: true, lazy: true, lost: x => { if (G === x) { drop(); need = true; } } }); if (!X) return null;   // 그래픽 장치가 끊기면 다음 확인 때 새로
        const sc = document.createElement('canvas'), rf = document.createElement('canvas'); X.cv.className = 'rd-cv m'; sc.className = 'rd-cv s'; rf.className = 'rd-rf'; [X.cv, sc, rf].forEach(c => c.setAttribute('aria-hidden', 'true'));
        return Object.assign(X, { sc, rf, c2: sc.getContext('2d'), w: 0, h: 0 });
    }
    const busy = () => on || RW.live();                                     // 그래픽 장치를 쓰는 중 = 방 불을 껐거나 커튼을 걷었어요
    function drop() { if (!G) return; G.cv.remove(); G.sc.remove(); G.rf.remove(); G = null; SPR.clear(); act = []; LIST = []; sig = ''; }
    const mkTex = (w, h, d) => glTex(G.g, [w, h, d]);
    function fbo(w, h, k) { const g = G.g, f = g.createFramebuffer(), t = []; for (let i = 0; i < k; i++) t.push(mkTex(w, h)); g.bindFramebuffer(g.FRAMEBUFFER, f); t.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0)); g.drawBuffers(t.map((x, i) => g.COLOR_ATTACHMENT0 + i)); return { f, t, w, h }; }
    function fireTex(U) {                                                      // 🕯️ 불꽃 그림들 → 한 장 (한 칸 128) · 그림이 바뀔 때만
        if (!U.length) return null; const I = U.map(imgOf), k = U.join(); if (!I.every(Boolean)) return null; if (G.fk === k) return G.ft;
        const c = mkCanvas(1024, 128), x = c.getContext('2d'); I.forEach((im, i) => { const q = mkCanvas(16, 16), y = q.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(im, 1, 1, 14, 14); x.drawImage(q, 0, 0, 16, 16, i * 128, 0, 128, 128); });   // 작게 그렸다 늘리기 = 가장자리 부드럽게 if (G.ft) G.g.deleteTexture(G.ft);
        G.fk = k; return G.ft = mkTex(1024, 128, new Uint8Array(x.getImageData(0, 0, 1024, 128).data.buffer));
    }
    function size(w, h) {                                                     // 화면 크기에 맞춘 그림판 (크기가 바뀔 때만)
        if (G.w === w && G.h === h) return; const g = G.g;
        RF.free(G); if (G.fb) [...G.fl, ...Object.values(G.rp), ...Object.values(G.cp)].forEach(b => { b.t.forEach(t => g.deleteTexture(t)); g.deleteFramebuffer(b.f); });
        if (G.W) Object.values(G.W).forEach(b => { b.t.forEach(t => g.deleteTexture(t)); g.deleteFramebuffer(b.f); }); G.W = null; G.wk = '';
        G.rp = {}; G.rk = {}; G.cp = {}; G.cs = []; G.w = w; G.h = h; G.cv.width = w; G.cv.height = h; G.sc.width = Math.round(w / 2); G.sc.height = Math.round(h / 2);
        G.fl = []; G.fb = {}; for (const [k, q] of Object.entries({ A: [w, h, 2], B: [w, h, 2], La: [w, h, 2], Lb: [w, h, 2], Fa: [w, h, 2], Fb: [w, h, 2], O: [w, h, 2], b1: [240, 135, 1], b2: [240, 135, 1] })) Object.defineProperty(G.fb, k, { configurable: true, get() { const v = fbo(...q); G.fl.push(v); Object.defineProperty(G.fb, k, { value: v }); return v; } });   // 쓸 때 하나씩 (평소 책상 = 반사에 쓰는 것만)
    }
    function use(k, o, T, q) {
        const g = G.g, P = G.P[k]; g.useProgram(P.P); g.bindFramebuffer(g.FRAMEBUFFER, o ? o.f : null); g.viewport(0, 0, o ? o.w : G.w, o ? o.h : G.h);
        Object.entries(T).forEach(([n, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(P.u(n), i); });
        g.uniform4f(P.u('q'), ...(q || [0, 0, 1, 1])); return P;
    }
    const quad = () => G.g.drawArrays(G.g.TRIANGLE_STRIP, 0, 4);

    /* ---------- 소품 겉모양 (그림 한 장에 한 번 · 기억해 둬요) ---------- */
    const SPR = new Map(), IMG = new Map();
    const imgOf = u => { let i = IMG.get(u); if (!i) { i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { need = true; }; i.src = u; IMG.set(u, i); } return i.complete && i.naturalWidth ? i : null; };
    function dist(M, w, h) {                                                  // 테두리까지 거리
        const D = new Float32Array(w * h), a = 1, b = Math.SQRT2;
        for (let i = 0; i < D.length; i++) D[i] = M[i] ? 1e6 : 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!D[i]) continue; if (!x || !y || x === w - 1 || y === h - 1) { D[i] = 1; continue; } D[i] = Math.min(D[i], D[i - 1] + a, D[i - w] + a, D[i - w - 1] + b, D[i - w + 1] + b); }
        for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + a, D[i + w] + a, D[i + w + 1] + b, D[i + w - 1] + b); }
        return D;
    }
    function blur(A, w, h, s) {
        const r = Math.max(1, Math.ceil(s * 2.5)), K = []; let t = 0; for (let i = -r; i <= r; i++) { const k = Math.exp(-i * i / (2 * s * s)); K.push(k); t += k; }
        const go = (S, dx, n, m) => { const O = new Float32Array(S.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = 0; const p = dx ? x : y; for (let i = -r; i <= r; i++) { const q = Math.max(0, Math.min(n, p + i)); c += S[dx ? y * w + q : q * w + x] * K[i + r]; } O[y * w + x] = c / t; } return O; };
        return go(go(A, true, w - 1), false, h - 1);
    }
    function fill(M, w, h) {                                                  // 안쪽 구멍 메우기 (바깥에서 닿지 않는 곳)
        const S = new Uint8Array(M.length), Q = []; const put = i => { if (!M[i] && !S[i]) { S[i] = 1; Q.push(i); } };
        for (let x = 0; x < w; x++) { put(x); put((h - 1) * w + x); } for (let y = 0; y < h; y++) { put(y * w); put(y * w + w - 1); }
        while (Q.length) { const i = Q.pop(), x = i % w; if (x) put(i - 1); if (x < w - 1) put(i + 1); if (i >= w) put(i - w); if (i < w * (h - 1)) put(i + w); }
        return S.map(v => v ? 0 : 1);
    }
    function build(c, k, it, lit, W0, H0) {                                   // c = 소품 그림 (빈 둘레 PAD) → 그래픽 그림 두 장
        const w = c.width, h = c.height, px = c.getContext('2d').getImageData(0, 0, w, h).data, [sp, rb, dt] = RD_MAT[k] || MAT0, n = w * h;
        const M = new Uint8Array(n), lum = new Float32Array(n), mf = new Float32Array(n); for (let i = 0; i < n; i++) { M[i] = px[i * 4 + 3] > 150 ? 1 : 0; mf[i] = M[i]; lum[i] = M[i] ? (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 765 : 0; }
        const M2 = k === 'wallshelf' || k === 'basket' ? M : fill(M, w, h), D = dist(M2, w, h); let mx = 0; for (const d of D) if (d > mx) mx = d;
        const R = Math.min(rb, Math.max(3, mx / U)); let Z = new Float32Array(n); for (let i = 0; i < n; i++) { const d = Math.min(1, D[i] / U / R); Z[i] = Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d))) * R * (R > 25 ? .75 : 1); }
        Z = blur(Z, w, h, (R < 20 ? 1.6 : 3) * U); const mb = blur(mf, w, h, 2 * U), lb = blur(lum, w, h, 2 * U); for (let i = 0; i < n; i++) lb[i] /= mb[i] + 1e-3;
        const A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), cyl = k === 'candle' || k === 'pencup', b8 = v => Math.max(0, Math.min(255, Math.round(v)));
        const glass = it && it.gl === 'door' && it.slots ? it.slots.filter((s, i) => { const v = String(it.see || '').split(','); return (v.length > 1 ? v[i] : v[0]) === '1'; }) : [], scr = it && scrOf(it), lamp = lit && k === 'lamp' && it && mouthOf(it), P = PAD * U;
        for (let y = 0; y < h; y++) {
            let l = -1, r = -1; if (cyl) for (let x = 0; x < w; x++) if (M2[y * w + x]) { if (l < 0) l = x; r = x; }
            for (let x = 0; x < w; x++) {
                const i = y * w + x, j = i * 4, al = px[j + 3]; A[j + 3] = al; A[j] = A[j + 1] = 128; if (!al) continue;
                const xa = Math.max(0, x - 1), xb = Math.min(w - 1, x + 1), ya = Math.max(0, y - 1) * w, yb = Math.min(h - 1, y + 1) * w;
                let gx = (Z[y * w + xb] - Z[y * w + xa]) / 2 * U, gy = (Z[yb + x] - Z[ya + x]) / 2 * U;
                if (cyl && r - l > 8) { const u = Math.max(-1, Math.min(1, (x - l) / (r - l) * 2 - 1)) * .95; gx = -u / Math.sqrt(Math.max(.06, 1 - u * u)) * .9; gy *= .3; }
                if (D[i] > 4 * U) { gx += (lb[y * w + xb] - lb[y * w + xa]) / 2 * U * dt * 7; gy += (lb[yb + x] - lb[ya + x]) / 2 * U * dt * 7; }
                const X = (x - P) / (w - 2 * P) * 100, Y = (y - P) / (h - 2 * P) * 100; let s = k === 'vase' && Y < 56 ? .1 : sp, e = 0;
                if (glass.some(q => X > q[0] && X < q[2] && Y > q[1] && Y < q[3])) { s = 1; gx *= .15; gy *= .15; }
                if (lamp) { const a = px[j], g = px[j + 1], b = px[j + 2]; e = lamp.shade ? (Y < lamp.y + 2 ? .85 : 0) : a > 236 && g > 222 && b > 110 && a - b > 20 && a - g < 24 ? 1 : 0; }
                let on = 0; if (scr) { const a = Math.min(X - scr[0], scr[2] - X) / 100 * W0, b = Math.min(Y - scr[1], scr[3] - Y) / 100 * H0, q = 9, d = a < q && b < q ? q - Math.hypot(q - a, q - b) : Math.min(a, b); on = Math.max(0, Math.min(1, d / 2.4)); if (on) gx = gy = 0; }   // 💻 켜진 화면 (모서리 둥글게)
                const nz = 1 / Math.sqrt(1 + gx * gx + gy * gy);
                A[j] = b8(-gx * nz * 127 + 128); A[j + 1] = b8(-gy * nz * 127 + 128); A[j + 2] = b8(e * 255); B[j] = b8(Math.min(60, Z[i]) * .8 / 64 * 255); B[j + 1] = b8(s * 255); B[j + 2] = b8(on * 255); B[j + 3] = 255;
            }
        }
        RD.s++; return { t1: mkTex(w, h, A), t2: mkTex(w, h, B), t3: glTex(G.g, c, true) };   // t3 = 색 (🪞 반사)
    }
    /* 💻 컴퓨터 화면 자리 [왼, 위, 오른, 아래] % (js/desk.js 작은 화면과 같은 자리) */
    const scrOf = it => (it.can || []).includes('pad') ? Array.isArray(it.scr) && it.scr.length === 4 ? it.scr.map(Number) : [3.8, 4.7, 96.3, 75.7] : null, SCRC = [.62, .74, 1];
    /* 💡 갓 입구 = 상품 glow 의 1 · 2번 점 · 비추는 쪽 = 나머지 점 · 입구가 넓고 아래를 보면 천 갓 (갓이 통째로 은은하게) */
    function mouthOf(it, fl) {
        const P = (Array.isArray(it.glow) ? it.glow : []).map(p => [fl ? 100 - p[0] : +p[0], +p[1]]); if (P.length < 3) return null;
        const x = (P[0][0] + P[1][0]) / 2, y = (P[0][1] + P[1][1]) / 2, R = P.slice(2), dx = (R.reduce((a, p) => a + p[0], 0) / R.length - x) * it.w, dy = (R.reduce((a, p) => a + p[1], 0) / R.length - y) * it.h, d = Math.hypot(dx, dy) || 1;
        return { x, y, dx: dx / d, dy: dy / d, shade: Math.abs(P[0][0] - P[1][0]) > 60 && Math.abs(P[0][1] - P[1][1]) < 6 && Math.abs(dx / d) < .35 };
    }
    /* 📔 책의 색 (반사에만) = 표지 그림 · 없으면 표지 색 */
    function face(el) { const s = el.style, im = el.querySelector(':scope > img'), u = (/url\(["']?([^"')]+)/.exec(s.getPropertyValue('--dyv-img')) || [])[1] || (im && im.src) || '', i = u && imgOf(u), c = s.getPropertyValue('--dy-c').trim(); return { c: /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#f2c3d1', im: i || null, k: c + (i ? u : '') }; }
    /* 📔 눕힌 책 = 화면에 보이는 기울어진 모양 그대로 (도련 01-02 '원근감 없이 그냥 사각형') : 표지 네 모서리 (css .dk-vol.p-lay .dv-cv 의 원근을 그대로 읽어요) + 앞에 보이는 종이 두께 */
    function lay(el) {
        const cv = el.classList.contains('p-lay') && el.querySelector(':scope > .dv-cv'); if (!cv || !cv.offsetWidth) return null;
        const cs = getComputedStyle(cv), m = new DOMMatrix(cs.transform), [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat), W = cv.offsetWidth, H = cv.offsetHeight, pg = el.querySelector(':scope > .dv-pg');
        const at = (x, y) => { const q = m.transformPoint(new DOMPoint(x - ox, y - oy)); return [cv.offsetLeft + ox + q.x / q.w, cv.offsetTop + oy + q.y / q.w]; };
        return { at, W, H, pg: pg && pg.offsetHeight ? [pg.offsetLeft, pg.offsetTop, pg.offsetWidth, pg.offsetHeight] : null, k: [at(0, 0), at(W, H)].flat().map(Math.round).join() };
    }
    function layDraw(x, L, vf) {
        if (L.pg) { x.fillStyle = '#efe3d2'; x.fillRect(...L.pg); }
        const C = [L.at(0, 0), L.at(L.W, 0), L.at(L.W, L.H), L.at(0, L.H)]; x.save(); x.beginPath(); const n = C[3], f = C[0]; x.moveTo((n[0] + f[0]) / 2, (n[1] + f[1]) / 2); C.forEach((p, i) => x.arcTo(...p, ...C[(i + 1) % 4], 5)); x.closePath(); x.fillStyle = vf.c; x.fill(); x.clip();
        if (vf.im) { const im = vf.im, k = Math.max(L.W / im.naturalWidth, L.H / im.naturalHeight), sw = L.W / k, sh = L.H / k, sx = (im.naturalWidth - sw) / 2, sy = (im.naturalHeight - sh) / 2, N = 48; for (let i = 0; i < N; i++) { const a = L.at(0, L.H * i / N), b = L.at(L.W, L.H * (i + 1) / N); x.drawImage(im, sx, sy + sh * i / N, sw, sh / N, a[0], a[1], b[0] - a[0], b[1] - a[1] + .6); } }
        x.restore();
    }
    function sprite(el) {
        const w = num(el, 'width'), h = num(el, 'height'), vol = el.classList.contains('dk-vol'), fr = el.classList.contains('dk-front'); if (!(w > 3 && h > 3)) return null;
        const it = vol || fr ? null : dkDef(el), k = vol ? 'book' : fr ? 'basket' : it.kind, lit = el.classList.contains('lit'), fl = el.classList.contains('dk-fl'), im = vol ? null : el.querySelector('img'), src = vol ? '' : im && im.src; if (!vol && !src) return null;
        const mk = fr ? (/url\(["']?([^"')]+)/.exec(el.style.getPropertyValue('--fm')) || [])[1] : '', vf = vol ? face(el) : null, ly = vol ? lay(el) : null, key = [vol ? 'vol' + vf.k + (ly ? ly.k : '') : src, w, h, lit, fl, mk, it && it.scr].join('|'); if (SPR.has(key)) return SPR.get(key);
        const a = vol ? 1 : imgOf(src), b = mk ? imgOf(mk) : 1; if (!a || !b) return null;
        const c = mkCanvas((w + PAD * 2) * U, (h + PAD * 2) * U), x = c.getContext('2d', { willReadFrequently: true }); x.scale(c.width / (w + PAD * 2), c.height / (h + PAD * 2)); x.translate(PAD, PAD);
        if (ly) layDraw(x, ly, vf);
        else if (vol) { x.fillStyle = vf.c; rrPath(x, 0, 0, w, h, 6); x.fill(); if (vf.im) { x.globalCompositeOperation = 'source-atop'; const k = Math.max(w / vf.im.naturalWidth, h / vf.im.naturalHeight), a = vf.im.naturalWidth * k, b = vf.im.naturalHeight * k; x.drawImage(vf.im, (w - a) / 2, (h - b) / 2, a, b); } }
        else { x.save(); if (fl) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(a, 0, 0, w, h); if (mk) { x.globalCompositeOperation = 'destination-in'; x.drawImage(b, 0, 0, w, h); } x.restore(); }
        const mit = it && fl ? Object.assign({}, it, { scr: scrOf(it) && (q => [100 - q[2], q[1], 100 - q[0], q[3]])(scrOf(it)), slots: (it.slots || []).map(q => [100 - q[2], q[1], 100 - q[0], q[3]]), flame: it.flame && [100 - it.flame[2], it.flame[1], 100 - it.flame[0], it.flame[3]] }) : it;
        let s = null; try { s = build(c, k, mit, lit, w, h); } catch (e) { console.warn('🌙 소품 겉모양', k, e); }
        if (SPR.size > 260) { SPR.forEach(o => { if (o) { G.g.deleteTexture(o.t1); G.g.deleteTexture(o.t2); G.g.deleteTexture(o.t3); } }); SPR.clear(); }
        SPR.set(key, s); return s;
    }

    /* ---------- 책상 읽기 ---------- */
    const ZS = new WeakMap();                                                 // 소품마다 깊이 (조금씩 따라가요 · 빛이 툭 바뀌지 않게)
    const els = () => [...stage().querySelectorAll('.desk-item, .dk-vol, .dk-front')].filter(e => e.style.display !== 'none' && !e.classList.contains('dk-lt') && !(e.classList.contains('cur') && e.classList.contains('dk-vol') && H.classList.contains('desk-show')));   // 떠 있는 다이어리 = 책상에 없어요 (그림자만 남아 둘로 보이던 것 · 도련 01-02)
    function region() { const R = stage().getBoundingClientRect(), s = DK.s || 1; return { x: -R.left / s, y: -R.top / s, w: innerWidth / s, h: innerHeight / s }; }
    function depth(el, sf, d) {
        const k = el.classList.contains('dk-vol') ? '' : dkDef(el).kind, b = num(el, 'top') + num(el, 'height');
        if (k === 'wallshelf') return 70; if (el.classList.contains('wall')) return 12;
        const up = d < 5 && (dkItemBox(el) || (deskOn(el, sf) || {}).el); if (up && up !== el) return depth(up, sf, d + 1) + (dkKindFurn(dkDef(up).kind) && dkDef(up).kind !== 'wallshelf' ? -8 : 10);
        return b >= BACK + 8 ? (b - BACK) * 2 : 40;
    }
    function signOf(L, r) { return [r.x, r.y, r.w, r.h].map(Math.round).join() + L.map(e => { const s = e.style, i = e.classList.contains('dk-vol') ? null : e.querySelector('img'); return Math.round(num(e, 'left')) + ',' + Math.round(num(e, 'top')) + s.width + s.zIndex + (e.classList.contains('lit') ? 'L' + s.getPropertyValue('--lt') : '') + (e.classList.contains('dk-fl') ? 'F' : '') + (i ? i.src.length + i.src.slice(-12) : ''); }).join('|') ; }

    /* ---------- 빛 계산 (1초에 많아도 10번) ---------- */
    let LIST = [], RG = null;
    function calc(L, r, moving) {
        const lit = busy(), g = G.g, now = performance.now(), k = (DK.bs || DK.s) / DK.s, ln = [BACK, BACK + (FRONT - BACK) * k], rg = [r.x, r.y, r.w, r.h]; RG = rg;
        size(Math.min(LW, Math.round(innerWidth * (devicePixelRatio || 1))), Math.round(Math.min(LW, innerWidth * (devicePixelRatio || 1)) * innerHeight / innerWidth));
        [G.cv, G.sc, G.rf].forEach((c, i) => { if (!lit && i < 2) { c.remove(); return; } if (c.parentNode !== stage()) stage().appendChild(c); Object.assign(c.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); });
        const sf = deskSurfs(null), mv = now < kickT ? kicked : new Set(); let soft = false;
        LIST = L.map(el => {
            const fr = el.classList.contains('dk-front'), base = fr ? L.find(e => e.dataset.u === el.dataset.fu && e !== el) || el : el, tz = depth(base, sf, 0), z0 = ZS.has(el) ? ZS.get(el) : tz, z = Math.abs(tz - z0) < 4 ? tz : z0 + (tz - z0) * .5; if (z !== tz) soft = true; ZS.set(el, z);
            const b = num(el, 'top') + num(el, 'height'), it = fr || el.classList.contains('dk-vol') ? null : dkDef(el);
            return { el, it, z, off: b >= BACK + 8 || z > 90 ? Math.min(200, Math.max(0, z / 2)) : 0, fl: el.classList.contains('flat') || !!(it && it.kind === 'vase' && it.w / it.h > 1.6), s: sprite(el), o: +el.style.zIndex || 0, mv: mv.has(el) };
        }).sort((a, b) => a.o - b.o);
        LIST.forEach((t, i) => { t.rk = (i + 1) / 255; });
        act = lit ? LIST.filter(t => t.mv && t.s && !t.fl) : []; G.rk = {}; G.wk = '';   // 방이 바뀌면 전구 자리도 모두 다시
        /* 불빛 */
        const Ls = [], Fs = [], hl = [];
        LIST.forEach(t => {
            const sq = t.it && scrOf(t.it); if (sq) {                              // 💻 컴퓨터 화면
                const e = t.el, w = num(e, 'width'), h = num(e, 'height'), cx = (sq[0] + sq[2]) / 200, dx = (e.classList.contains('dk-fl') ? 1 - cx : cx) * w, dy = (sq[1] + sq[3]) / 200 * h, a = (sq[2] - sq[0]) / 200 * w, b = (sq[3] - sq[1]) / 200 * h, k = Math.min(1, .45 + Math.sqrt(a * b) / 260);
                Ls.push({ x: num(e, 'left') + dx, y: num(e, 'top') + dy - t.off, z: t.z - 20, r: 120 + (a + b) * .8, c: SCRC.map(v => v * .8 * k), d: [a, b, 0, 4], nr: t.off, ow: t.rk }); hl.push({ el: e, dx, dy, r: (a + b) * 1.5, k: .06, c: SCRC }); return; }
            if (!t.it || !t.el.classList.contains('lit')) return; const el = t.el, x = num(el, 'left'), y = num(el, 'top'), w = num(el, 'width'), h = num(el, 'height'), c = el.style.getPropertyValue('--lt').trim(), fl = el.classList.contains('dk-fl');
            if (t.it.fire) {
                const q = t.it.flame, dx = (fl ? 100 - (q[0] + q[2]) / 2 : (q[0] + q[2]) / 2) / 100 * w, dy = (q[1] + q[3]) / 200 * h, top = q[3] / 100 * h;
                Fs.push({ el, x: x + dx, y: y + dy - t.off - 7, z: t.z + 30, r: 76, c: fireC(c), d: [w * .465, h - top + 16, h - top, y + top] });
                hl.push({ el, fire: 1, dx, dy: dy - 4, r: 46, k: .75, c: fireH(c, [1, .667, .39]), fb: top, fw: (q[2] - q[0]) / 200 * w, fh: (q[3] - q[1]) / 100 * h, fi: t.it.fire, rk: t.rk }, { el, fire: 1, dx, dy: dy - 8, r: 210, k: .17, c: fireH(c, [1, .444, .214]) }); return; }
            const m = mouthOf(t.it, fl); if (!m) return; const dx = m.x / 100 * w, dy = (m.shade ? m.y * .57 : m.y) / 100 * h;
            Ls.push(m.shade ? { x: x + dx, y: y + dy - t.off + 20, z: t.z + 50, r: 200, c: tint(c, .52, [1, .66, .47]), d: [0, 0, 1, 3], nr: w * .6, ow: t.rk } : { x: x + dx, y: y + dy - t.off, z: t.z + 24, r: 330, c: tint(c, 1, [1, .7, .55]), d: [m.dx, m.dy, -.34, 1], nr: 40, ow: t.rk });
            hl.push({ el, dx, dy, r: m.shade ? 180 : 105, k: m.shade ? .3 : .4, c: tint(c, 1, [1, .85, .85]) });
        });
        flames = on ? Fs.length : 0; halo = hl.slice(0, NL);
        /* 겉모양 한 장 */
        g.disable(g.BLEND); g.disable(g.SCISSOR_TEST);
        const at = el => [(num(el, 'left') - PAD - r.x) / r.w, (num(el, 'top') - PAD - r.y) / r.h, (num(el, 'width') + PAD * 2) / r.w, (num(el, 'height') + PAD * 2) / r.h];
        const base = f => { const P = use('base', f, {}); g.uniform4f(P.u('rg'), ...rg); g.uniform2f(P.u('ln'), ...ln); g.uniform2f(P.u('zero'), 0, 0); quad(); };
        const put = (t, f, mu = 1) => { if (!t.s) return; const P = use('item', f, { t1: t.s.t1, t2: t.s.t2 }, at(t.el)); g.uniform4f(P.u('rg'), ...rg); g.uniform2f(P.u('ln'), ...ln); g.uniform2f(P.u('zo'), t.z, t.off); g.uniform1f(P.u('rk'), t.rk); g.uniform1f(P.u('em'), 1); g.uniform1f(P.u('mu'), mu); g.uniform1f(P.u('fl'), t.fl ? 1 : 0); quad(); };
        const F = G.fb; base(F.A); LIST.forEach(t => { if (!act.includes(t)) put(t, F.A, !lit && t.mv ? 0 : 1); });
        const cut = t => { const q = at(t.el), x = Math.floor(q[0] * G.w) - 2, y = Math.floor(q[1] * G.h) - 2; g.scissor(x, y, Math.ceil(q[2] * G.w) + 4, Math.ceil(q[3] * G.h) + 4); };
        if (act.length) { g.enable(g.SCISSOR_TEST); act.forEach(t => { cut(t); base(F.B); }); g.disable(g.SCISSOR_TEST); act.forEach(t => { put(t, F.B); t.cq = at(t.el); }); }
        const occ = act.length ? F.O : F.A; if (act.length) { base(F.O); LIST.forEach(t => put(t, F.O, act.includes(t) ? 0 : 1)); }   // 그림자 = 움직이는 소품까지 모두 (mu 0 = 옮기는 소품 위에는 안 비쳐요 · 놓으면 다시)
        RF.bake(G, kit(at), LIST, rg, ln, occ, moving); if (!lit) return soft;
        const pass = (k, N, amb, fa, fb, sh) => {
            const pr = new Float32Array(NL * 4), dd = new Float32Array(NL * 4), cc = new Float32Array(NL * 3), nr = new Float32Array(NL), ow = new Float32Array(NL); N.slice(0, NL).forEach((l, i) => { pr.set([l.x + sh, l.y, l.z, l.r], i * 4); dd.set(l.d, i * 4); cc.set(l.c, i * 3); nr[i] = l.nr || 20; ow[i] = l.ow || 0; });
            const go = (f, src, p, bt) => { const P = use(k, f, { N: src.t[0], M: src.t[1], B: bt, O: occ.t[1], OR: occ.t[0] }); g.uniform4fv(P.u('P'), pr); g.uniform4fv(P.u('D'), dd); g.uniform3fv(P.u('C'), cc); g.uniform1i(P.u('cnt'), Math.min(NL, N.length)); g.uniform1fv(P.u('NR'), nr); g.uniform1fv(P.u('OW'), ow); g.uniform1i(P.u('sn'), moving ? 18 : 34); g.uniform4f(P.u('rg'), ...rg); g.uniform1f(P.u('amb'), amb); g.uniform1f(P.u('pass'), p); };
            go(F.b1, F.A, 0, F.b2.t[0]); quad(); let P = use('blur', F.b2, { t: F.b1.t[0] }); g.uniform2f(P.u('d'), 1 / 240, 0); quad(); P = use('blur', F.b1, { t: F.b2.t[0] }); g.uniform2f(P.u('d'), 0, 1 / 135); quad();
            go(fa, F.A, 1, F.b1.t[0]); quad(); if (act.length) { go(fb, F.B, 1, F.b1.t[0]); g.enable(g.SCISSOR_TEST); act.forEach(t => { cut(t); quad(); }); g.disable(g.SCISSOR_TEST); }
        };
        pass('light', Ls, 1, F.La, F.Lb, 0);
        /* 🕯️ 촛불 (도련 01-02 '살아 있는 것처럼 · 한 번만 계산해서 기억') : 촛불마다 네 모습의 빛 · 그림자를 색 없이 한 번만 (그림 한 장의 R G B A) → 흔들림 · 세기 · 크기 = 그 넷을 섞기만 (fires) */
        G.cs = []; Fs.forEach((l, i) => { if (i < CN) { G.cs.push([l]); return; } const q = G.cs.find(q => q.length < 4 && q[0].c.join() === l.c.join()) || G.cs[i % CN]; if (q.length < 4) q.push(l); });
        g.disable(g.SCISSOR_TEST); G.cs.forEach((q, n) => {
            const pr = new Float32Array(16), dd = new Float32Array(16); q.forEach((l, i) => { pr.set([l.x, l.y, l.z, l.r], i * 4); dd.set(l.d, i * 4); });
            const go = (f, src, p) => { const P = use('candle', f, { N: src.t[0], M: src.t[1], B: F[p ? 'b1' : 'b2'].t[0], O: occ.t[1] }); g.uniform4fv(P.u('P'), pr); g.uniform4fv(P.u('D'), dd); g.uniform1i(P.u('cnt'), q.length); g.uniform1i(P.u('sn'), moving ? 14 : 36); g.uniform4f(P.u('rg'), ...rg); g.uniform1f(P.u('pass'), p); g.uniform1f(P.u('cm'), Math.max(...q[0].c, .01)); };
            go(F.b1, F.A, 0); quad(); let P = use('blur', F.b2, { t: F.b1.t[0] }); g.uniform2f(P.u('d'), 1 / 240, 0); quad(); P = use('blur', F.b1, { t: F.b2.t[0] }); g.uniform2f(P.u('d'), 0, 1 / 135); quad();
            go(G.cp['a' + n] = G.cp['a' + n] || fbo(G.w, G.h, 2), F.A, 1); quad();
            if (act.length) { go(G.cp['b' + n] = G.cp['b' + n] || fbo(G.w, G.h, 2), F.B, 1); g.enable(g.SCISSOR_TEST); act.forEach(t => { cut(t); quad(); }); g.disable(g.SCISSOR_TEST); }
        });
        if (!flames) [F.Fa, F.Fb].forEach(f => { g.bindFramebuffer(g.FRAMEBUFFER, f.f); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); });
        return soft;
    }
    const kit = at => ({ use, quad, at, st: stage(), imgOf });
    /* 💡 전구 자리 (많으면 16자리로 묶어요 · 한 칸 건너 깜빡임이 섞이지 않게 홀수 · 짝수 따로) */
    function seats(B) {
        const per = Math.ceil(B.length / 16); if (per < 2) return B.map(b => [b]); const S = [];
        for (let i = 0; i < B.length; i += per * 2) { const q = B.slice(i, i + per * 2); [0, 1].forEach(k => { const s = q.filter((b, j) => j % 2 === k); if (s.length) S.push(s); }); } return S;
    }
    /* 💡 바뀐 자리만 계산해 둬요 → 다 됐나 (흔들리는 동안 = 거칠게 · 멈추면 한 번 곱게) */
    function bake(moving) {
        const g = G.g, F = G.fb, S = seats(window.dlBulbs ? dlBulbs() : []), occ = act.length ? F.O : F.A, av = (q, f) => q.reduce((s, b) => s + f(b), 0) / q.length; let n = 0;
        g.disable(g.BLEND); g.disable(g.SCISSOR_TEST);
        for (let k = 0; k * 4 < S.length; k++) {
            const T = S.slice(k * 4, k * 4 + 4).map(q => [av(q, b => b.sx), av(q, b => b.sy), 46, 84 + (q.length - 1) * 12]), old = G.rk[k], same = old && old.T.length === T.length && T.every((t, i) => Math.abs(t[0] - old.T[i][0]) < 2.5 && Math.abs(t[1] - old.T[i][1]) < 2.5), rough = moving || (old && !same);   // 줄이 아주 조금 떨리는 것은 그대로
            if (same && (!old.rough || rough)) continue;
            const pr = new Float32Array(16); T.forEach((t, i) => pr.set(t, i * 4)); n++;
            const go = (f, src, p) => { const P = use('bulb', f, { N: src.t[0], M: src.t[1], B: F[p ? 'b1' : 'b2'].t[0], O: occ.t[1], OR: occ.t[0] }); g.uniform4fv(P.u('P'), pr); g.uniform1i(P.u('cnt'), T.length); g.uniform1i(P.u('sn'), rough ? 9 : 26); g.uniform4f(P.u('rg'), ...RG); g.uniform1f(P.u('pass'), p); };
            go(F.b1, F.A, 0); quad(); let P = use('blur', F.b2, { t: F.b1.t[0] }); g.uniform2f(P.u('d'), 1 / 240, 0); quad(); P = use('blur', F.b1, { t: F.b2.t[0] }); g.uniform2f(P.u('d'), 0, 1 / 135); quad();
            go(G.rp['a' + k] = G.rp['a' + k] || fbo(G.w, G.h, 2), F.A, 1); quad();
            if (act.length) { go(G.rp['b' + k] = G.rp['b' + k] || fbo(G.w, G.h, 2), F.B, 1); g.enable(g.SCISSOR_TEST); act.forEach(t => { const q = t.cq; g.scissor(Math.floor(q[0] * G.w) - 2, Math.floor(q[1] * G.h) - 2, Math.ceil(q[2] * G.w) + 4, Math.ceil(q[3] * G.h) + 4); quad(); }); g.disable(g.SCISSOR_TEST); }
            G.rk[k] = { T, rough };
        }
        RD.b += n; return n;
    }
    /* 🕯️ 살아 있는 촛불 (캔들마다 달라요) : 숨 쉬듯 커졌다 작아졌다 + 잔떨림 + 가끔 바람이 스쳐 확 작아졌다 돌아오기 → { s 크기, h 세기 (크면 밝아요), l 기울기 } */
    const hs = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, ns = t => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hs(i) * (1 - u) + hs(i + 1) * u; }, SEED = new WeakMap();
    function wave(el) {
        if (!SEED.has(el)) SEED.set(el, Math.random() * 90 + 3); const T = performance.now() / 1000 + SEED.get(el), g = Math.max(0, ns(T * .33) - .7) / .3, d = .3 * (ns(T * .8) - .5) + .18 * (ns(T * 2.3 + 11) - .5) + .05 * (ns(T * 5.5 + 31) - .5) - .2 * g * ns(T * 4 + 5), s = 1 + (d < 0 ? d * .5 : d);   // 커질 때는 그대로 · 작아질 때는 조금만 (도련 01-02)
        return { s, h: Math.pow(s, 1.5), l: (ns(T * .9 + 20) - .5) * .9 + (ns(T * 4 + 40) - .5) * .4 + g * (ns(T * 3 + 70) - .5) * 2.2 };
    }
    const fireX = q => .9 + .1 * q.s;                                         // 불꽃 가로 (세로보다 조금만 바뀌어요)
    /* 촛불마다 지금 모습 → 계산해 둔 넷을 섞어 한 장으로 */
    function fires(wv) {
        const g = G.g, n = G.cs.length, W = new Float32Array(CN * 4), C = new Float32Array(CN * 3), c01 = v => Math.max(0, Math.min(1, v));
        G.cs.forEach((q, i) => { const w = wv(q[0].el), x = c01(.5 + w.l * .62), y = c01((w.s - .68) / .56); W.set([(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y].map(v => v * w.h), i * 4); C.set(q[0].c, i * 3); });
        g.disable(g.BLEND); g.disable(g.SCISSOR_TEST);
        for (const k of act.length ? ['a', 'b'] : ['a']) { const P = use('fire', G.fb['F' + k], Object.fromEntries([...Array(CN).keys()].flatMap(i => { const t = (G.cp[k + i] && i < n ? G.cp[k + i] : G.fb.A).t; return [['X' + i, t[0]], ['Y' + i, t[1]]]; }))); g.uniform4fv(P.u('W'), W); g.uniform3fv(P.u('C'), C); g.uniform1i(P.u('cnt'), n); quad(); }
    }
    /* ---------- 🪟 창문 빛 (js/roomwin.js) ---------- */
    function winCom(P, D) { const g = G.g; for (const [k, v] of Object.entries(RW.uni())) g.uniform1f(P.u(k), v); g.uniform4f(P.u('rg'), ...RG); g.uniform4fv(P.u('sv'), RW.sv()); g.uniform4fv(P.u('wv'), RW.wv()); g.uniform2f(P.u('LA'), D.A.e, D.A.k); g.uniform2f(P.u('LB'), D.B.e, D.B.k); }
    /* 굽기 = 창 모양 × 소품 그림자 : 바뀐 게 있을 때만 · 5분이 지난 것뿐이면 앞의 것과 스르르 겹쳐 바꿔요 */
    function winBake(D) {
        const g = G.g, F = G.fb, k = RW.key(), s = RW.slot(), same = G.wk === k; if (same && G.ws === s) return false;
        const a = Math.round(G.w * .75), b = Math.round(G.h * .75), W = G.W || (G.W = { t: fbo(a, b, 1), o: fbo(a, b, 1), n: fbo(a, b, 1), m: fbo(a, b, 1), s: fbo(240, 135, 1), l: fbo(G.w, G.h, 2), lb: fbo(G.w, G.h, 2) }), occ = act.length ? F.O : F.A; g.disable(g.BLEND); g.disable(g.SCISSOR_TEST);
        if (same) { const o = W.o; W.o = W.n; W.n = o; G.wt = performance.now(); } else G.wt = 0; G.wk = k; G.ws = s;
        const go = (src, to) => { let P = use('wvis', W.t, { N: src.t[0], M: src.t[1], O: occ.t[1] }); winCom(P, D); g.uniform1f(P.u('fine'), RW.moving() || act.length ? 20 : 42); quad(); P = use('wblur', to, { T: W.t.t[0], M: src.t[1] }); g.uniform2f(P.u('px'), 1 / a, 1 / b); quad(); };
        go(F.A, W.n); let P = use('blur', F.b2, { t: W.n.t[0] }); g.uniform2f(P.u('d'), 1 / 240, 0); quad(); P = use('blur', W.s, { t: F.b2.t[0] }); g.uniform2f(P.u('d'), 0, 1 / 135); quad(); if (act.length) go(F.B, W.m);
        RD.w++; return true;
    }
    function winLight(D, ev) {                                              // 얹기 = 구워 둔 것 × 나무 · 비 · 눈 · 잎 그림자
        const g = G.g, F = G.fb, W = G.W; if (!G.tr) { G.tr = RW.trees(g); G.ev = glTex(g, RW.ec); }
        if (ev) { g.bindTexture(g.TEXTURE_2D, G.ev); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, RW.ec); }
        const fd = G.wt ? Math.min(1, (performance.now() - G.wt) / 4000) : 1, go = (src, now, old, to, cq) => { const P = use('wlight', to, { N: src.t[0], M: src.t[1], T: now.t[0], T0: old.t[0], BN: W.s.t[0], TR: G.tr, EV: G.ev }); winCom(P, D); g.uniform1f(P.u('fd'), fd); g.uniform3fv(P.u('amb'), D.amb); g.uniform3fv(P.u('cs'), RW.sun()); (cq || [null]).forEach(q => { if (q) g.scissor(...q); quad(); }); };
        g.disable(g.BLEND); g.disable(g.SCISSOR_TEST); go(F.A, W.n, W.o, W.l); if (act.length) { g.enable(g.SCISSOR_TEST); go(F.B, W.m, W.m, W.lb, act.map(t => [Math.floor(t.cq[0] * G.w) - 2, Math.floor(t.cq[1] * G.h) - 2, Math.ceil(t.cq[2] * G.w) + 4, Math.ceil(t.cq[3] * G.h) + 4])); g.disable(g.SCISSOR_TEST); }
        return fd < 1;
    }
    /* ---------- 화면에 (가벼워요 · 촛불 흔들림 · 움직이는 소품 따라가기) ---------- */
    function show() {
        if (!G || !G.fb || !RG) return; const g = G.g, F = G.fb, W = new Map(), wv = el => W.get(el) || (W.set(el, wave(el)), W.get(el)), r = { x: RG[0], y: RG[1], w: RG[2], h: RG[3] };
        const win = RW.live(); let D = null; if (win) { const o = RW.step(performance.now(), r); D = o.D; winBake(D); G.wf = winLight(D, o.ev); } else winOff();
        const lk = win ? RW.lk() : on ? 1 : 0;
        if (flames) fires(wv);
        const gp = new Float32Array(NL * 4), gc = new Float32Array(NL * 3); halo.forEach((h, i) => { const q = h.fire ? wv(h.el) : null; gp.set([num(h.el, 'left') + h.dx + (q ? q.l * 8 : 0), num(h.el, 'top') + h.dy - (q ? (q.s - 1) * 12 : 0), h.r * (q ? .6 + .4 * q.s : 1), h.k * (q ? q.h : 1) * lk], i * 4); gc.set(h.c, i * 3); });
        W.forEach((q, el) => { const m = el.querySelector(':scope > .dk-flame'); if (m) m.style.transform = `skewX(${(-q.l * 13).toFixed(1)}deg) scale(${fireX(q).toFixed(3)}, ${q.s.toFixed(3)})`; });
        const BL = (window.dlBulbs ? dlBulbs() : []).slice(0, 40), ub = new Float32Array(120), uc = new Float32Array(120), SE = seats(window.dlBulbs ? dlBulbs() : []), rc = new Float32Array(48), rt = s => Object.fromEntries([0, 1, 2, 3].flatMap(k => { const q = G.rp[s + k] || F.b1; return [['R' + k, q.t[0]], ['Q' + k, (q.t[1] || q.t[0])]]; })), rz = BL.length ? LIST.filter(t => t.o <= BL[0].o).length / 255 + .001 : 0; BL.forEach((b, i) => { const m = Math.max(...b.c, 1); ub.set([b.sx, b.sy, b.b], i * 3); uc.set(b.c.map(v => .95 * (.35 + .65 * v / m)), i * 3); }); SE.forEach((q, i) => q.forEach(b => glow(b.c).forEach((v, j) => { rc[i * 3 + j] += v * .27 * b.b; })));   // 💡 켠 전구 = 바로 그 자리에서 밝게 (흔들려도 따라가요 · 앞에 놓인 것에는 안 비쳐요)
        /* 🕯️ 불꽃 자리 = 어둠을 비워 둬요 : 불꽃 그림 모양 그대로 (fireTex · 여덟 칸) 같은 기울기 · 높이로 같이 흔들려요 · 불꽃보다 조금 작고 가장자리가 부드러워요 (한 박자 어긋나도 밖으로 안 비쳐요 · 소품 그림에 넣으면 멈춘 불꽃이 뒤에 한 겹 더 보여요 · 도련 01-02) */
        const FM = halo.filter(h => h.fb).slice(0, 8), fp = new Float32Array(32), fq = new Float32Array(32); FM.forEach((h, i) => { const n = wv(h.el), o = h.w0 || n, q = { s: (n.s + o.s) / 2, l: (n.l + o.l) / 2 }; h.w0 = n; fp.set([num(h.el, 'left') + h.dx, num(h.el, 'top') + h.fb, h.fw * fireX(q), h.fh * q.s], i * 4); fq.set([Math.tan(q.l * 13 * Math.PI / 180), h.rk], i * 4); });
        const ft = fireTex(FM.map(h => h.fi));
        const wt = k => ({ WE: win ? G.W[k].t[0] : F.b1.t[0], WX: win ? G.W[k].t[1] : F.b1.t[0] });
        const com = (P, md) => { g.uniform1f(P.u('wk'), win ? RW.tone() : 0); g.uniform3f(P.u('wq'), win ? 1 : 0, win ? RW.rm() : 0, lk); g.uniform4fv(P.u('FP'), fp); g.uniform4fv(P.u('FQ'), fq); g.uniform1i(P.u('fn'), ft && lk > .3 ? FM.length : 0); g.uniform3fv(P.u('U'), ub); g.uniform3fv(P.u('UC'), uc); g.uniform3fv(P.u('RC'), rc); g.uniform1i(P.u('rn'), G.rk[0] ? SE.length : 0); g.uniform1i(P.u('bn'), lk > .3 ? BL.length : 0); g.uniform1f(P.u('br'), rz); g.uniform4f(P.u('rg'), ...RG); g.uniform4fv(P.u('G'), gp); g.uniform3fv(P.u('GC'), gc); g.uniform1i(P.u('gn'), halo.length); g.uniform1f(P.u('md'), md); };
        const ref = refT < 1 || !G.R || !G.R.L; refT = ref ? 3 : refT - 1;      // 🪞 비친 모습 = 세 번에 한 번 새로 (빛을 읽어 오느라 어둠을 한 번 더 그려요)
        for (const md of ref ? [1, 0, -1, 0] : [1, 0]) {
            if (md < 0) { RF.keep(G, 'LT'); g.bindFramebuffer(g.FRAMEBUFFER, null); g.colorMask(true, true, true, true); RF.draw(G, kit(), true); continue; }
            g.bindFramebuffer(g.FRAMEBUFFER, null); g.colorMask(true, true, true, true); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.colorMask(true, true, true, false);   // 어둠 · 반짝임은 빈틈없이 (비치는 것은 반사뿐)
            g.disable(g.BLEND); let P = use('show', null, { L: F.La.t[0], S: md ? F.La.t[1] : ft || F.La.t[1], FL: F.Fa.t[0], FS: F.Fa.t[1], N: F.A.t[0], t1: F.A.t[0], ...rt('a'), ...wt('l') }); com(P, md); g.uniform1f(P.u('mv'), 0); quad();
            if (act.length) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); act.forEach(t => {
                const q = [(num(t.el, 'left') - PAD - r.x) / r.w, (num(t.el, 'top') - PAD - r.y) / r.h, (num(t.el, 'width') + PAD * 2) / r.w, (num(t.el, 'height') + PAD * 2) / r.h];
                P = use('show', null, { L: F.Lb.t[0], S: md ? F.Lb.t[1] : ft || F.Lb.t[1], FL: F.Fb.t[0], FS: F.Fb.t[1], N: F.A.t[0], t1: t.s.t1, ...rt('b'), ...wt('lb') }, [q[0], 1 - q[1] - q[3], q[2], q[3]]); com(P, md); g.uniform1f(P.u('mv'), 1); g.uniform4f(P.u('cq'), ...t.cq); g.uniform4f(P.u('nq'), ...q); g.uniform1f(P.u('rk'), t.rk); quad(); }); }
            if (md) { G.c2.drawImage(G.cv, 0, 0, G.sc.width, G.sc.height); if (ref) RF.keep(G, 'ST'); }
        }
        g.colorMask(true, true, true, true);
    }
    /* 1초에 10번 살펴보기 : 바뀐 게 있을 때만 계산 */
    function tick() {
        timer = 0; winOff(); if (!busy()) return; timer = setTimeout(tick, 1000 / FPS);
        if (!seen() && LIST.length) { if (RW.live() && RW.anim()) RW.step(performance.now(), null); return; }                                    // 다이어리모드에서 불을 꺼도 책상은 미리 한 번 계산해 둬요
        if (!G) { G = init(); if (!G) { const w = RW.live(); on = false; RW.kill(); H.classList.remove('rd-on', 'rd-win'); if (!still) showMsg(w ? '이 기기에서는 창문 빛을 볼 수 없어요.' : '이 기기에서는 방 불을 끌 수 없어요.'); return; } }
        const L = els(), r = region(), moving = performance.now() < kickT, s = signOf(L, r) + (moving ? 'm' : '');
        if (LIST.some(t => !t.el.isConnected)) need = true;                    // 소품 그림을 새로 만들었어요 (책상 꾸미기 완성 · 취소) → 새 그림으로 다시 (예전엔 촛불이 멈췄어요 · 도련 01-02)
        if (s !== sig || need) { need = false; sig = s; refT = 0; if (calc(L, r, moving)) need = true; RD.n++; bake(moving || need); show(); } else { const q = window.dlBulbs ? dlBulbs().map(b => b.b.toFixed(1) + b.c).join() : '', n = bake(false), w = RW.live() && (RW.slot() !== G.ws || G.wf || ++idle % 5 === 0); if ((flames || n || w || q !== blink) && !raf) show(); blink = q; }   // 🪟 구름 · 5분마다
        if (RW.live() && !raf) raf = requestAnimationFrame(frame);   // 깜빡임 · 색 = 계산해 둔 것을 더하기만
    }
    let idle = 0, shown = 0, refT = 0;
    function frame() {                                                       // 소품이 움직일 때 = 바로바로 · 창밖이 움직일 때 = 1초 24번 · 커튼을 걷는 동안 = 1초 30번
        winOff(); const n = performance.now(), k = n <= Math.max(kickT, swT), w = RW.live() && (RW.gl() || RW.anim()); if (!busy() || !(k || w) || !seen()) { raf = 0; return; }
        raf = requestAnimationFrame(frame); if (k && n <= kickT || n - shown > (RW.anim() || k ? 30 : 40)) { shown = n; show(); }
    }
    /* 🪞 평소 책상 (방 불 켜짐 · 커튼 침) = 바뀌었을 때만 반사 한 장 · 소품을 옮기는 동안 1초에 10번 · 가만히 있으면 1초에 한 번 바뀐 게 있나 보기만 (그리지 않아요) */
    let rt = 0, rl = 0;
    function refTick() {
        rt = 0; if (busy() || RF.off) return; const now = performance.now(), moving = now < kickT; let wait = moving ? 100 : 1000;
        if (seen() && document.readyState === 'complete') {
            if (!G) { G = init(); if (!G) { RF.off = true; return; } sig = ''; } const L = els(), r = region(), s = signOf(L, r) + (moving ? 'm' : '');
            if (s !== sig || need || LIST.some(t => !t.el.isConnected)) {
                const n = RD.s; let late = false; for (const e of L) { sprite(e); if (RD.s > n && performance.now() - now > 10) { late = true; break; } }   // 소품 겉모양 = 조금씩 나눠서 (켤 때 안 멈칫하게)
                if (late && !moving) wait = 30; else { need = false; sig = s; rl = now; if (calc(L, r, moving)) { need = true; wait = 100; } RF.draw(G, kit(), false); }
            }
        }
        rt = setTimeout(refTick, wait);
    }
    const refSoon = ms => { if (busy() || RF.off) return; clearTimeout(rt); rt = setTimeout(refTick, ms); };
    window.rdRef = () => refSoon(G ? 60 : 500);                                // 소품을 놓거나 바꿨어요 (js/desk.js dkLayers)
    addEventListener('resize', () => refSoon(200));
    const RD = window.RD = { n: 0, b: 0, w: 0, s: 0 };                                    // 🔎 시험용 : 계산한 횟수 (b = 전구 자리)
    /* 소품이 움직여요 (끌기 · 떨어지기) → 이제부터 그 소품만 따로 그려요 */
    window.rdKick = L => {
        if (!busy()) { const now = performance.now(); if (now > kickT) kicked = new Set(); L.forEach(e => kicked.add(e)); kickT = now + 260; if (G) refSoon(Math.max(0, 100 - (now - rl))); return; } RW.shake(L); const now = performance.now(), fresh = now > kickT || L.some(e => !kicked.has(e)); if (now > kickT) kicked = new Set(); L.forEach(e => kicked.add(e)); kickT = now + 260;
        if (fresh && G && seen()) { clearTimeout(timer); tick(); } if (!raf) raf = requestAnimationFrame(frame);
    };
    window.rdSwing = () => { if (!busy()) return; swT = performance.now() + 150; if (!raf) raf = requestAnimationFrame(frame); };   // 💡 전구가 흔들리는 동안 = 화면에만 다시 (빛 계산은 안 해요)
    window.rdNow = () => { if (busy() && timer) { clearTimeout(timer); tick(); } };   // 📔 다이어리가 막 내려앉았어요 = 바로 다시 계산 (js/deskfly.js)
    window.rdOn = () => on;
    /* 방이나 펼친 다이어리가 보일 때만 끄고 켜요 (장소 · 창이 덮고 있으면 아니에요) */
    window.rdCan = () => { if (!H.classList.contains('desk-on') || !stage()) return false; const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !e || e === H || e === document.body || !!e.closest('#deskBg, #diaryWrapper'); };
    /* 📔 다이어리모드로 들어오는 빛 (js/bookdark.js) : 켠 것마다 { x 책상 자리, z 앞뒤, dx 갓이 보는 쪽, c 색, fire 캔들, shade 천 갓, scr 컴퓨터 화면, far 가구 · 선반 위 } · 전구줄은 네 묶음 */
    window.rdLamps = () => {
        if (!stage()) return []; const sf = deskSurfs(null), L = [];
        stage().querySelectorAll('.desk-item.lit').forEach(el => {
            const it = dkDef(el), fl = el.classList.contains('dk-fl'), x = num(el, 'left'), w = num(el, 'width'), c = tint(el.style.getPropertyValue('--lt').trim(), 1, [1, 1, 1]), z = Math.round(depth(el, sf, 0)), far = num(el, 'top') + num(el, 'height') < BACK;
            if (it.fire) { const q = (it.flame[0] + it.flame[2]) / 200; L.push({ x: x + (fl ? 1 - q : q) * w, z, c: fireC(el.style.getPropertyValue('--lt').trim()).map(v => v / .78), fire: wave(el), far }); return; }
            const m = mouthOf(it, fl); if (m) L.push({ x: x + m.x / 100 * w, z, c, dx: m.dx, shade: m.shade, far });
        });
        stage().querySelectorAll('.desk-item').forEach(el => { const it = dkDef(el), q = scrOf(it); if (q && el.style.display !== 'none') L.push({ x: num(el, 'left') + (el.classList.contains('dk-fl') ? 200 - q[0] - q[2] : q[0] + q[2]) / 200 * num(el, 'width'), z: Math.round(depth(el, sf, 0)), c: SCRC, scr: 1 }); });   // 💻
        const B = window.dlBulbs ? dlBulbs() : [], k = Math.ceil(B.length / 4); for (let i = 0; i < B.length; i += k) { const q = B.slice(i, i + k); L.push({ x: Math.round(q.reduce((a, b) => a + b.x, 0) / q.length / 4) * 4, z: 0, c: [0, 1, 2].map(j => Math.round(q.reduce((a, b) => a + glow(b.c, 1)[j] * b.b, 0) / q.length * 50) / 50), rope: 1, n: q.length }); }
        return L;
    };
    window.rdSet = (v, load) => {                                              // load = 앱을 켤 때 (못 꺼도 말하지 않아요)
        if (v === on) return; on = v; still = !!load; if (load && v) H.classList.add('rd-on');   // 켤 때 = 스르르 없이 처음부터 어두운 방 (문이 열리자마자 밝은 방이 안 비치게)
        sig = ''; if (window.bookDark) bookDark(busy());
        if (!v) { H.classList.remove('rd-on'); document.querySelectorAll('#deskStage .dk-flame').forEach(m => { m.style.transform = ''; }); }
        if (busy()) { clearTimeout(rt); clearTimeout(timer); tick(); if (on) requestAnimationFrame(() => H.classList.add('rd-on')); return; }
        rest();
    };
    function rest() { clearTimeout(timer); timer = 0; setTimeout(() => { if (busy() || !G) return; G.cv.remove(); G.sc.remove(); G.w = 0; sig = ''; LIST = []; refTick(); }, 800); }   // 밝아진 뒤 = 빛 그림판은 비우고 반사만
    function winOff() { if (!RW.live() && H.classList.contains('rd-win')) { winEnd(); sig = ''; } }   // 커튼을 다 쳤어요
    function winEnd() { H.classList.remove('rd-win', 'rd-back'); RW.end(); if (!on) { rest(); if (window.bookDark) bookDark(false); } }   // 방 불 = 그대로
    /* 🪟 커튼 · 창문이 바뀌었어요 (js/roomwin.js rwSet) */
    window.rdWin = load => {
        if (!RW.live()) { winOff(); return; } still = !!load; if (load) H.classList.add('rd-win'); H.classList.toggle('rd-back', !rwState() && !on); if (G) G.wk = ''; sig = '';   // 방 불이 켜진 채 걷어도 빛 그림판을 꼭 새로 (반사만 그리던 때와 소품이 같아서 건너뛰던 것 · 도련 01-02)
        if (window.bookDark) bookDark(true); clearTimeout(timer); tick(); if (RW.live()) requestAnimationFrame(() => H.classList.add('rd-win'));
    };
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['roomdark'] = true;
