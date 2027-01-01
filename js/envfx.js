/* 말랑달콤 다이어리 - js/envfx.js
   🪞 필터 = 평면 그림에 환경 (물 · 얼음 · 젖은 바닥 반사 · 햇빛 그림자 · 창문 빛 · 프리즘) 을 입혀요 (도련 12-22 '평면적인 그림에 입체적인 느낌을 · 현실에 맞게')
   쓰는 부품 : stackfx
   - EnvFx.run(그림 캔버스, o) → 캔버스 (한 벌을 돌려 써요 · 바로 옮겨 그려요) · 그래픽 칩 (WebGL2 셰이더) · 안 되는 기기 = null (그림 그대로)
       o = { k 종류, tr: 그림이 놓인 자리 [x, y, 가로, 세로], vr: 볼 자리 [x, y, 가로, 세로], W, H 결과 크기, box: 서 있는 자리 { x 가운데, y 바닥, h 키, w 폭 }, at: 지금 { x, y } (움직일 때), t 0 ~ 1 (한 바퀴), same 같은 그림, page 종이 [x, y, 가로, 세로] (있으면 = 끝에서 부드럽게 흐려져요 · 스티커), q 물결 촘촘하기 (안 주면 2 = 1초에 이어져요 · 클수록 간격이 좁고 한 바퀴가 짧아요 = 2 ÷ 초 · 빠르기는 같아요 · 도련 12-22 '꽃잎 1번에서 2번까지만') } + 레이어 값 { a 진하기, b 흐림, ln 높이, lx · ly 빛 자리 (키의 배), sc 배경도 같이 } · 자리는 모두 종이 px
   - 안에서는 키 = 400 인 세상으로 셈해요 (그림이 크든 작든 같은 모습) · 한 바퀴 뒤 = 처음과 이어져요
   - 배경을 안 깔면 = 투명 (스티커 · 종이 위에 얹혀요) · 쓰는 곳 = js/padpaint.js (레이어 값 L.env) */
(function () {
    'use strict';
    const FS = `#version 300 es
precision highp float;
#define M @M
#define SC @S
uniform sampler2D T;uniform vec2 O,D,TP,TZ;uniform float L,LB,TM,A,B;uniform vec2 SUN;uniform vec4 PG;uniform float Q;in vec2 v;out vec4 o;
#define P2 6.2831853
#define S .5
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec4 ob(vec2 p,float l){vec2 u=(p-TP)/TZ;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0);return textureLod(T,u,max(0.,l+LB));}
vec4 obb(vec2 p,float l){if(l<.15)return ob(p,l);float r=exp2(l)*S*.75;vec4 s=ob(p,l)*2.;for(int i=0;i<8;i++){float a=float(i)*P2/8.;s+=ob(p+vec2(cos(a),sin(a))*r,l);}return s/10.;}
vec2 nrm(vec2 p,float l){float e=exp2(l)*S;return vec2(obb(p-vec2(e,0),l).a-obb(p+vec2(e,0),l).a,obb(p-vec2(0,e),l).a-obb(p+vec2(0,e),l).a);}
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+h2(n+g)-f;float d=length(r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(b-a,h2(id));}
vec3 spec(float t){t=clamp(t,0.,1.);vec3 c=clamp(vec3(1.75-abs(t-.12)*3.6+max(0.,t-.82)*3.2,1.5-abs(t-.42)*3.9,1.5-abs(t-.80)*3.3),0.,1.);return c*c*(3.-2.*c);}
vec4 over(vec4 t,vec4 b){return t+b*(1.-t.a);}
float hill(float x,float k){return 26.*vn(vec2(x*.006+k,k))+14.*vn(vec2(x*.017+k*3.,k))+4.*vn(vec2(x*.06,k));}
vec3 sky(vec2 p,float hz,vec3 a,vec3 b){float t=clamp(1.-(hz-p.y)/620.,0.,1.);return mix(a,b,t*t);}
vec3 land(vec2 p,float hz,vec3 a,vec3 b,vec3 c){vec3 k=sky(p,hz,a,b);float y=hz-p.y;k=mix(k,mix(b,c,.35),smoothstep(1.5,-1.5,y-hill(p.x,2.)*1.9));k=mix(k,mix(b,c,.7),smoothstep(1.5,-1.5,y-hill(p.x,7.)));return k;}
void main(){vec2 p=v;float H=800.*S,hz=L-120.,d=p.y-L,ph=P2*TM;vec4 me=ob(p,0.);vec4 E=vec4(0);vec3 c=vec3(0);vec4 obj=me;if(SC==1&&(p.x<PG.x||p.y<PG.y||p.x>PG.z||p.y>PG.w)){o=vec4(0);return;}float dn=clamp(d/H,0.,1.5);if(SC==0&&M<5&&d<-34.){o=vec4(min(me.rgb,vec3(me.a)),me.a);return;}
if(M==1||M==2){bool rp=M==2;vec3 a=rp?vec3(.55,.66,.72):vec3(.45,.55,.72),b=rp?vec3(.80,.86,.86):vec3(.98,.82,.74),q=rp?vec3(.20,.31,.37):vec3(.42,.40,.55);
 vec2 w=(p-vec2(D.x,L))/vec2(1.,.24);float r=length(w),ring=0.,dep=max(d+120.,0.),s=log(1.+dep/60.)*9.;vec2 off=vec2(0);float gl=0.;
 if(rp){float k=exp(-r/190.)*smoothstep(4.,40.,r);ring=sin(r*.11*Q-ph)*k/Q;off.x=ring*20.*w.x/(r+1.);off.y=ring*10.;float am=(4.+20.*clamp(d/300.,0.,1.))/Q;
  float n=sin((s*3.1+p.x*.009)*Q+ph)+.7*sin((s*5.3-p.x*.014)*Q-ph+1.7)+.5*sin((s*9.7+p.x*.021)*Q+2.*ph);float n2=vn(vec2(p.x*.012,s*2.6));off.x+=am*(n*.45+(n2-.5)*1.6);off.y+=am*.5*sin((s*4.1+p.x*.02)*Q-ph);gl=pow(max(0.,sin((s*5.3-p.x*.014)*Q-ph+1.7)*n2),6.);}
 else{off.x=.8*sin(p.y*.35*Q+ph)*smoothstep(0.,300.,d);}
 vec2 m=vec2(p.x+off.x,2.*L-p.y+off.y);vec3 env=vec3(0);
 if(SC==1){if(p.y<hz)env=land(p,hz,a,b,q);else{vec2 e=vec2(p.x+off.x,2.*hz-p.y+off.y*.6);env=land(e,hz,a,b,q);float t=clamp((p.y-hz)/640.,0.,1.);env=mix(env,rp?vec3(.10,.19,.24):vec3(.28,.33,.48),rp?.45+.45*t:.18+.45*t);env+=gl*.35*vec3(.9,1.,1.);if(!rp)env+=.03*(vn(vec2(p.x*.01,p.y*.5))-.5);}}
 float mask=1.;if(SC==0){vec2 z=(p-vec2(D.x,L+H*.42))/vec2(360.,H*.62);mask=(1.-smoothstep(.45,1.,length(z)))*smoothstep(-34.,6.,d);if(mask<=0.){obj=me*step(d,0.);o=vec4(min(obj.rgb,vec3(obj.a)),obj.a);return;}}
 vec3 wat=SC==1?env:mix(rp?vec3(.55,.74,.82):vec3(.78,.87,.95),rp?vec3(.40,.62,.74):vec3(.62,.75,.90),clamp(d/400.,0.,1.));if(SC==0)wat+=gl*.4;
 if(d>0.){float l=B*(rp?2.4:4.6)*dn+.2;vec4 R=obb(m,l);float f=A*(1.-smoothstep(.05,1.05,dn)*.92);R.rgb=mix(R.rgb,R.a*(SC==1?env:wat),.14+.2*dn);wat=wat*(1.-R.a*f)+R.rgb*f;}
 if(rp){float g=cos(r*.11*Q-ph)*exp(-r/170.)*smoothstep(2.,30.,r);wat+=.34*max(0.,g)*vec3(.95,1.,1.)*smoothstep(.2,1.,abs(w.y)/(r+1.)+.25);wat-=.13*max(0.,-g);}
 float near=obb(vec2(p.x,L-4.),2.5).a;wat+=.45*near*exp(-abs(d-1.)*.5)*step(0.,d);wat-=.22*near*exp(-abs(d-7.)*.22)*step(0.,d);
 E=SC==1?vec4(wat,1.):vec4(clamp(wat,0.,1.)*mask,mask);obj=me*step(d,0.);}
else if(M==3){float hzz=L-95.;vec3 a=vec3(.62,.76,.90),b=vec3(.93,.96,1.),q=vec3(.62,.72,.86);vec2 g=vec2((p.x-400.)/(p.y-hzz+90.)*230.,1.25e5/(p.y-hzz+90.));float fz=fb(g*.028);vec3 vo=vor(g*.013+fz*.5),vo2=vor(g*.035+4.);
 float cr=smoothstep(.028,.0,vo.x)*step(.35,fz+.1),cr2=smoothstep(.022,.0,vo2.x)*smoothstep(.5,.62,fz)*.6,sc=0.;for(int i=0;i<4;i++){float an=float(i)*.9+.3;vec2 u=vec2(g.x*cos(an)+g.y*sin(an),g.y*cos(an)-g.x*sin(an));float k=vn(vec2(u.x*.012+float(i)*9.,floor(u.y*.11)));float y=fract(u.y*.11)-.5;sc+=smoothstep(.05,.0,abs(y+.22*sin(u.x*.012+floor(u.y*.11))))*smoothstep(.74,.95,k)*.5;}
 vec3 ice=mix(vec3(.80,.90,.97),vec3(.52,.70,.86),clamp((p.y-hzz)/520.,0.,1.));ice+=(fz-.5)*.20;ice=mix(ice,vec3(.36,.56,.76),smoothstep(.55,.8,1.-fz)*.35);
 float mask=1.;if(SC==0){vec2 z=(p-vec2(D.x,L+H*.4))/vec2(360.,H*.6);mask=(1.-smoothstep(.45,1.,length(z)+.15*(fz-.5)))*smoothstep(-34.,6.,d);if(mask<=0.){obj=me*step(d,0.);o=vec4(min(obj.rgb,vec3(obj.a)),obj.a);return;}}
 if(d>0.){vec4 R=obb(vec2(p.x+(fz-.5)*16.+(vo.y-.5)*9.,2.*L-p.y+(vo.z-.5)*9.),1.2+B*3.6*(.35+dn));float f=A*.86*(1.-smoothstep(.0,.95,dn)*.95)*(.72+.5*fz);R.rgb=mix(R.rgb,R.a*ice,.22);ice=ice*(1.-R.a*f)+R.rgb*f;}
 ice+=cr*vec3(.34,.33,.3)+cr2*.25+sc*.30;ice-=smoothstep(.06,.03,vo.x)*(1.-smoothstep(.03,.0,vo.x))*.10;float ao=obb(vec2(p.x,L-6.),3.5).a*exp(-max(d,0.)*.07)*step(0.,d);ice*=1.-.32*ao;
 E=SC==1?vec4(p.y<hzz?land(p,hzz,a,b,q):mix(vec3(.93,.96,1.),ice,smoothstep(0.,60.,p.y-hzz)),1.):vec4(clamp(ice,0.,1.)*mask,mask);obj=me*step(d,0.);}
else if(M==4){float hzz=L-80.;vec2 g=vec2((p.x-400.)/(p.y-hzz+120.)*260.,1.5e5/(p.y-hzz+120.));float pu=smoothstep(.43,.56,fb(g*.017+3.)),gr=vn(p*.9)*.6+vn(p*.37)*.4;vec3 wall=mix(vec3(.10,.10,.17),vec3(.22,.17,.28),clamp(p.y/hzz,0.,1.));
 vec3 li=vec3(0),lr=vec3(0);float f0=floor((p.x-450.)/112.);for(int i=0;i<9;i++){float fi=f0+float(i);int ci=int(mod(fi,3.));vec2 q=vec2(70.+fi*112.+30.*sin(fi*7.),hzz-150.-120.*h1(vec2(fi,3.)));vec3 k=ci==0?vec3(1.,.55,.30):ci==1?vec3(1.,.35,.60):vec3(.35,.70,1.);float ra=26.+16.*h1(vec2(fi,9.));li+=k*smoothstep(ra+3.,ra-3.,length(p-q))*.42;float dx=abs(p.x-q.x+(gr-.5)*22.)/ra;lr+=k*exp(-dx*dx*.9)*(.55*exp(-(p.y-hzz)/330.));}
 vec3 fl=mix(vec3(.13,.13,.19),vec3(.06,.06,.10),clamp((p.y-hzz)/400.,0.,1.))+(gr-.5)*.07;fl+=lr*mix(.45,1.,pu);if(SC==0)fl=vec3(.60,.64,.74)+(gr-.5)*.05;float mask=1.;if(SC==0){vec2 z=(p-vec2(D.x,L+H*.42))/vec2(340.,H*.6);mask=(1.-smoothstep(.4,1.,length(z)))*smoothstep(-20.,6.,d);if(mask<=0.){obj=me*step(d,0.);o=vec4(min(obj.rgb,vec3(obj.a)),obj.a);return;}}
 if(d>0.){vec4 R=vec4(0);float sp=(14.+150.*dn)*(.35+B)*mix(1.,.45,pu);for(int i=0;i<18;i++){float t=(float(i)+h1(p+float(i)))/18.-.5;R+=obb(vec2(p.x+(gr-.5)*mix(20.,5.,pu)*(.3+dn),2.*L-p.y+t*sp*2.),.6+B*2.*dn);}R/=18.;float f=A*mix(.62,1.08,pu)*(1.-smoothstep(.1,1.15,dn)*.95);f=min(f,1.);fl=fl*(1.-R.a*f*.9)+R.rgb*f;}
 float ao=obb(vec2(p.x,L-5.),3.).a*exp(-max(d,0.)*.09)*step(0.,d);fl*=1.-.5*ao;E=SC==1?vec4(p.y<hzz?wall+li:fl,1.):vec4(clamp(fl,0.,1.)*mask,mask);obj=me*step(d,0.);if(SC==1){vec2 n=nrm(p,3.);obj.rgb*=.86;obj.rgb+=me.a*(max(0.,n.x)*vec3(1.,.4,.6)+max(0.,-n.x)*vec3(.35,.7,1.))*.55;}}
else if(M==5){float bs=L,hzz=bs-70.;float el=max(bs-SUN.y,60.);float vx=clamp((O.x-SUN.x)/el,-2.4,2.4)*.95,vy=.30+90./el;vec3 wall=mix(vec3(.99,.90,.78),vec3(.98,.82,.66),clamp(p.y/hzz,0.,1.)),fl=mix(vec3(.95,.79,.61),vec3(.90,.69,.51),clamp((p.y-hzz)/450.,0.,1.));
 c=mix(wall,fl,smoothstep(-26.,26.,p.y-hzz));float gw=exp(-length(p-SUN)/230.);if(SC==1)c+=gw*vec3(.34,.25,.10);float t=(p.y-bs)/vy;
 float sh=0.;if(t>-20.){vec2 q=vec2(p.x-vx*max(t,0.),bs-t);float l=.6+B*5.2*clamp(t/H,0.,1.);sh=obb(q,l).a*(1.-smoothstep(.15,1.15,t/H)*.72);}
 sh=max(sh,exp(-pow(length((p-vec2(D.x,bs+2.))/vec2(H*.30,11.)),2.)*1.4)*.62*(1.-smoothstep(H*.04,H*.35,bs-D.y)));c=mix(c,c*vec3(.52,.42,.56),sh*A*1.05);
 vec2 ld=normalize(SUN-D+vec2(0,H*.5));vec2 n=nrm(p,4.6)*1.4+nrm(p,3.)*.7;float k=dot(n,-ld);obj.rgb=me.rgb*(1.+A*(.42*max(0.,-k)*vec3(1.1,1.,.75)-.62*max(0.,k)*vec3(.75,.95,.8)));obj.rgb+=me.a*pow(max(0.,-k),3.)*.35*A*vec3(1.,.9,.65);
 if(SC==1){vec2 sd=p-SUN;c+=smoothstep(34.,28.,length(sd))*vec3(.3,.25,.1);float ry=pow(max(0.,sin(atan(sd.y,sd.x)*9.+sin(ph)*.25)),4.)*exp(-length(sd)/330.);c+=ry*.10*vec3(1.,.85,.5);}float sa=min(.9,sh*A*.72);E=SC==1?vec4(c,1.):vec4(vec3(.33,.18,.38)*sa,sa);}
else if(M==6){vec3 wall=vec3(.90,.83,.77)+.03*(fb(p*.02)-.5);c=wall;vec2 ld=(vec2(O.x,O.y-H*.5)-SUN)/420.;vec2 of=vec2(ld.x*38.,30.+ld.y*14.);
 vec2 q=p-vec2(O.x,O.y-H*.52);float kx=clamp(ld.x,-1.2,1.2);q.y-=q.x*(.16+.30*kx);q.x-=(p.y-O.y+H*.5)*kx*.35;float bl=5.+B*22.;vec2 hs=vec2(230.,310.);float win=smoothstep(bl,-bl,abs(q.x)-hs.x)*smoothstep(bl,-bl,abs(q.y)-hs.y);win*=smoothstep(-bl*.7,bl*.7,abs(q.x)-9.);win*=smoothstep(-bl*.7,bl*.7,abs(abs(q.y)-103.)-9.);
 float le=0.,so=5.+B*12.;if(win>0.)for(int i=0;i<13;i++){float k=float(i)/12.;vec2 bp=vec2(250.-330.*k+16./Q*sin(ph)*k,-330.+300.*k*k*.75+8./Q*sin(ph+.6)*k);float an=2.62-k*.55+(i%2==0?.95:-.80)*(1.-.45*k)+.05/Q*sin(ph+k*3.);vec2 r=q-bp;r=vec2(r.x*cos(an)+r.y*sin(an),r.y*cos(an)-r.x*sin(an));float ln=170.-70.*k,t=clamp(r.x/ln,0.,1.);le=max(le,smoothstep(so,-so,abs(r.y+18.*t*t)-15.*pow(sin(t*3.1416),.7)+(r.x<0.?-r.x:max(0.,r.x-ln))));}
 win*=1.-.8*le;float cs=obb(p-of,2.2+B*3.).a;vec3 dk=vec3(.60,.55,.70),lt=vec3(1.10,1.02,.88);float a=A;c*=mix(vec3(1.),mix(dk,lt,win),a);c*=mix(vec3(1.),vec3(.62,.56,.66),cs*a*(.35+.65*win));if(SC==1)E=vec4(c,1.);else{float ed0=1.-smoothstep(300.,430.,length(q*vec2(1.,.8)));float da=(1.-win)*a*.44*ed0,la=win*a*.20*ed0,ca=cs*a*.40*(.35+.65*win);E=vec4(vec3(1.,.90,.55)*la,la);E=over(vec4(vec3(.36,.29,.52)*da,da),E);E=over(vec4(vec3(.30,.22,.36)*ca,ca),E);}
 if(me.a>0.){vec2 n=nrm(p,4.)*1.2;obj.rgb=me.rgb*mix(vec3(1.),mix(dk*1.02,lt*1.06,win),a);obj.rgb*=1.+a*.30*dot(n,normalize(ld+vec2(.001)))*-1.;}}
else{vec3 bg=mix(vec3(.02,.03,.08),vec3(.05,.08,.17),clamp(p.y/1000.,0.,1.));vec3 li=vec3(0);float bx=mix(SUN.x,D.x,clamp((p.y-SUN.y+130.)/(max(L-H-SUN.y+130.,10.)+H*.35),0.,1.)),bw=16.+max(p.y,0.)*.02;float bm=exp(-pow((p.x-bx)/bw,2.))+.35*exp(-pow((p.x-bx)/(bw*3.6),2.));bm*=1.-smoothstep(L-H*.75,L-H*.3,p.y);li+=bm*vec3(.72,.88,1.)*A;
 vec3 ir=vec3(0);if(SC==1||me.a>0.){vec2 n=nrm(p,3.4);vec3 fc=vor((p-O)/(H*.24)+3.);vec2 of=(fc.yz-.5)*17.*A+n*30.*A;vec3 cr;cr.r=ob(p+of*.62,.6).r;cr.g=ob(p+of,.6).g;cr.b=ob(p+of*1.4,.6).b;float ed=smoothstep(.06,.0,fc.x),hu=fract(fc.y*1.7+dot(n,vec2(.8,.5))+(p.x+p.y)*.0022);ir=spec(hu);vec3 bd=mix(me.rgb,cr,.8*A);bd=bd*mix(1.,.72+.5*fc.z,A)+ir*(.05+.30*pow(fc.y,2.))*A*me.a;bd+=ed*vec3(.55,.75,.95)*.42*A*me.a+pow(length(n),1.5)*mix(vec3(.6,.85,1.),ir,.6)*1.1*A*me.a;obj=vec4(bd,me.a)*step(d,0.);}
 float s=log(1.+max(d+20.,0.)/40.)*9.;vec2 w=(p-vec2(D.x,L))/vec2(1.,.24);float r=length(w);float rg=sin(r*.11*Q-ph)*exp(-r/200.)/Q;
 if(d>-70.){float wa=(sin((s*4.1+p.x*.01)*Q+ph)+.6*sin((s*7.3-p.x*.02)*Q-ph))*(3.+22.*dn)/Q+rg*12.;float sp=4.+20.*dn;float l=B*2.4*dn+.3;if(SC==1){vec2 m=vec2(p.x+wa,2.*L-p.y);vec4 r1=obb(m-vec2(sp,0),l),r2=obb(m,l),r3=obb(m+vec2(sp,0),l);float f=A*(1.-smoothstep(.1,1.1,dn)*.9)*step(0.,d);bg=bg*(1.-r2.a*f*.8)+vec3(r1.r,r2.g,r3.b)*f*.85+r2.a*f*ir*.10;}
  float cx=(p.x-D.x+wa*1.6)/(70.+d*.55);vec3 ca=mix(spec(cx*.5+.5),vec3(.62,.82,1.),.32)*exp(-cx*cx*2.2);float br=pow(vn(vec2(p.x*.02+wa*.03,s*3.4)),2.)*2.2;li+=ca*br*exp(-max(d,0.)/330.)*step(0.,d)*.72*A;float g=max(0.,cos(r*.11*Q-ph))*exp(-r/190.)*smoothstep(4.,40.,r);li+=g*vec3(.30,.48,.66)*A;}
 float fa=atan(p.x-D.x,p.y-(D.y-H*.45));float fr=length(p-vec2(D.x,D.y-H*.45));float ft=(abs(fa)-1.02)/.34;li+=spec(p.x>D.x?ft:1.-ft)*smoothstep(0.,.12,ft)*smoothstep(1.,.88,ft)*exp(-fr/330.)*smoothstep(H*.16,H*.34,fr)*.42*A*(1.-me.a);
 li+=exp(-length((p-vec2(D.x,D.y-H*.5))/vec2(H*.55))*2.2)*vec3(.16,.28,.46)*A;vec2 gs=floor(p/38.),hh=h2(gs);float tw=.5+.5*sin(ph*(1.+floor(hh.x*2.))+hh.y*P2);li+=smoothstep(2.4,.2,length(fract(p/38.)*38.-6.-hh*26.))*step(.80,h1(gs+5.))*tw*mix(vec3(.8,.92,1.),spec(hh.y),.4)*exp(-length(p-O+vec2(0,H*.3))/330.);
 if(SC==1)E=vec4(bg+li,1.);else{vec2 z=(p-vec2(D.x,L+H*.4))/vec2(340.,H*.6);float mk=(1.-smoothstep(.4,1.,length(z)))*smoothstep(-20.,6.,d)*.62;E=vec4(vec3(.78,.87,.97)*mk,mk);if(d>0.){vec4 R=obb(vec2(p.x+sin(s*4.1*Q+ph)*(3.+18.*dn)/Q,2.*L-p.y),B*2.4*dn+.3);E=over(R*A*(1.-smoothstep(.1,1.1,dn)*.95),E);}float mx=max(li.r,max(li.g,li.b)),la=min(.62,mx*.62);E=over(vec4(clamp(li/max(mx,.001),0.,1.)*la,la),E);}}
E=clamp(E,0.,1.);if(SC==0){vec2 g=min(p-PG.xy,PG.zw-p);E*=smoothstep(0.,60.,min(g.x,g.y));}obj.rgb=clamp(obj.rgb,vec3(0),vec3(obj.a));o=obj+E*(1.-obj.a);}`;
    const VS = `#version 300 es
in vec2 a;uniform vec4 V;out vec2 v;void main(){v=V.xy+vec2(a.x*.5+.5,.5-a.y*.5)*V.zw;gl_Position=vec4(a,0.,1.);}`;
    /* 🪞 처음 7가지 (배경 · 반사) · 새 필터는 js/envfxmore.js · k = 셰이더 번호 · mv = 움직여요 · ln = 수면선을 옮겨요 · sun = 빛을 옮겨요 */
    const KINDS = { still: { k: 1, n: '잔잔한 반사', mv: 1, ln: 1, tip: '거울 같은 물에 비쳐요' }, wave: { k: 2, n: '물결 반사', mv: 1, ln: 1, tip: '닿은 곳에서 물결이 퍼져요' }, ice: { k: 3, n: '얼음판 반사', ln: 1, tip: '금이 간 얼음에 뿌옇게 비쳐요' }, wet: { k: 4, n: '젖은 바닥', ln: 1, tip: '비 온 밤길처럼 번져요' },
        sun: { k: 5, n: '햇빛 그림자', ln: 1, sun: 1, tip: '빛 반대쪽 바닥에 그림자가 누워요' }, win: { k: 6, n: '창문 빛', mv: 1, sun: 1, tip: '창살과 나뭇잎 사이로 빛이 들어요' }, prism: { k: 7, n: '프리즘', mv: 1, ln: 1, sun: 1, tip: '빛이 지나며 무지개로 갈라져요' } };
    const DEF = { a: 75, b: 45, ln: 0, lx: -.525, ly: -1.075, mv: true, sc: false };
    let G = null, bad = false;
    const tex = gl => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q[0], q[1])); return x; };
    /* ✨ 알갱이 내 모양 = 가져온 그림의 그려진 곳 (정사각 · 0 ~ 1 칸) */
    function gBox(im) { const W = im.width, H = im.height, k = Math.min(1, 256 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return new Float32Array([0, 0, 1, 1]); const m = Math.max(x1 - x0 + 1, y1 - y0 + 1) * 1.04, cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2; return new Float32Array([(cx - m / 2) / w, (cy - m / 2) / h, m / w, m / h]); }
    const up = (gl, src) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); };
    /* 그리는 판 하나 = { cv, gl, 셰이더 (종류 · 배경마다 따로 = 안 쓰는 셈은 빠져요), 그림들 } · cv 를 주면 그 판에 (다이어리 = js/fxlive.js) */
    function make(cv) {
        const own = !cv; if (own) { cv = document.createElement('canvas'); cv.width = cv.height = 16; } const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false, antialias: false, depth: false }); if (!gl) return null;
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND);
        const o = { cv, gl, pr: {}, tx0: tex(gl), tx: new Map(), src: null, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G === o) G = null; }); return o;
    }
    function prog(g, k, sc, K) {
        const key = k * 2 + sc; if (g.pr[key]) return g.pr[key]; const gl = g.gl, p = gl.createProgram(), sh = (t, x) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
        gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, K.fs ? K.fs : K.gl ? (K.pre ? MORE.HD.replace('vec4 fx(', K.pre + '\nvec4 fx(') : MORE.HD) + K.gl + MORE.TL : FS.replace('@M', k).replace('@S', sc))); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        const u = {}; ['V', 'O', 'D', 'TP', 'TZ', 'L', 'LB', 'TM', 'A', 'B', 'SUN', 'PG', 'Q'].forEach(n => { u[n] = gl.getUniformLocation(p, n); }); if (K.gl) { gl.useProgram(p); ['I', 'F', 'T', 'B', 'LB', 'K'].forEach(n => { u[n] = gl.getUniformLocation(p, n); }); u.NP = gl.getUniformLocation(p, 'NP[0]'); u.G = gl.getUniformLocation(p, 'G'); u.GB = gl.getUniformLocation(p, 'GB'); u.GC = gl.getUniformLocation(p, 'GC'); gl.uniform1i(u.I, 0); gl.uniform1i(u.F, 1); gl.uniform1i(u.G, 2); } return (g.pr[key] = { p, u });
    }
    /* 🪞 새 필터 모음 (js/envfxmore.js) : 그림 가운데 = 0 · 긴 쪽 = 400 인 세상 · 그림마다 '가장자리까지 거리 · 볼록한 높이' 그림 한 장을 같이 써요 (field) */
    let MORE = null;
    function more(HD, TL, L, field) { MORE = { HD, TL, field }; L.forEach((f, i) => { KINDS[f[0]] = { k: 100 + i, n: f[1], gr: f[2], mv: f[3] ? 1 : 0, sec: f[3] || 1, gl: f[4], tip: f[3] ? '움직여요' : '멈춘 그림이에요' }; }); }
    function runMore(g, K, u, src, o, e, hold) {
        const gl = g.gl, bw = o.box.w || o.tr[2], q = Math.max(o.box.h, bw, 1) / 400, cx = o.box.x, cy = o.box.y - o.box.h / 2, B = [(o.tr[0] - cx) / q, (o.tr[1] - cy) / q, o.tr[2] / q, o.tr[3] / q], key = B.map(v => v.toFixed(1)).join();
        if (!hold.f || hold.fk !== key) { const F = MORE.field(src, B); gl.activeTexture(gl.TEXTURE1); if (!hold.f) hold.f = tex(gl); gl.bindTexture(gl.TEXTURE_2D, hold.f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 300, 300, 0, gl.RG, gl.FLOAT, F); hold.fk = key; }
        { const t2 = o.g2, T = o.g2tr; gl.activeTexture(gl.TEXTURE2);   // 🗂 가져온 💠 모양 레이어 (o.g2 캔버스 · o.g2tr 종이 자리 · o.g2k 바뀌면 다시 올려요) · 없으면 빈 1칸
            if (t2 && t2.width && T) { const h2 = hold.g2 || (hold.g2 = { x: tex(gl) }); gl.bindTexture(gl.TEXTURE_2D, h2.x); if (h2.c !== t2 || h2.k !== (o.g2k || '')) { up(gl, t2); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); h2.c = t2; h2.k = o.g2k || ''; h2.gc = gBox(t2); } gl.uniform4f(u.GB, (T[0] - cx) / q, (T[1] - cy) / q, T[2] / q, T[3] / q); gl.uniform4fv(u.GC, h2.gc); }
            else { if (!g.tz) { g.tz = tex(gl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } gl.bindTexture(gl.TEXTURE_2D, g.tz); gl.uniform4f(u.GB, 0, 0, 1, 1); gl.uniform4f(u.GC, 0, 0, 1, 1); } }
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, hold.f); gl.activeTexture(gl.TEXTURE0); gl.uniform4f(u.B, B[0], B[1], B[2], B[3]); gl.uniform1f(u.LB, Math.log2(src.width / B[2] / 1.6)); gl.uniform1f(u.K, Math.min(1, e.a / 75)); gl.uniform1f(u.T, K.mv && e.mv ? o.t || 0 : .2); if (K.np && u.NP) gl.uniform4fv(u.NP, K.np(o.st));
        gl.uniform4f(u.V, (o.vr[0] - cx) / q, (o.vr[1] - cy) / q, o.vr[2] / q, o.vr[3] / q); const p = o.page; if (p) gl.uniform4f(u.PG, (p[0] - cx) / q, (p[1] - cy) / q, (p[0] + p[2] - cx) / q, (p[1] + p[3] - cy) / q); else gl.uniform4f(u.PG, -1e5, -1e5, 1e5, 1e5);
    }
    const COPY = { fs: `#version 300 es
precision highp float;uniform sampler2D T;in vec2 v;out vec4 o;void main(){o=texture(T,v);}` };
    /* g = 다른 판 (없으면 공용) · o.at0 = [x, y] 그 판 안 자리 (왼쪽 아래부터 · 크기는 안 바꿔요) */
    function run(src, o, g) {
        const K = kind(o); if (!K || bad || !src.width) return null; if (!g) { if (!G) { try { G = make(); } catch (e) { console.warn('🪞 필터 webgl', e); } if (!G) { bad = true; return null; } } g = G; }
        if (K.mo) {   // 🎬 모션 부품이 든 필터 = 여러 번 나눠 그려요 (js/stackmo.js) · 판 (다이어리) 이 있으면 그 자리에 옮겨 붙여요
            const W = Math.max(1, Math.round(o.W)), H = Math.max(1, Math.round(o.H)), c = K.mo(src, Object.assign({}, o, { t: K.mv && o.mv !== false ? o.t || 0 : .2 }), W, H); if (!c || g === G) return c; const gl = g.gl, cv = g.cv, R = prog(g, 4999, 0, COPY), a = o.at0;
            if (!a && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; } gl.useProgram(R.p); gl.activeTexture(gl.TEXTURE0); if (!g.txm) g.txm = tex(gl); gl.bindTexture(gl.TEXTURE_2D, g.txm); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
            gl.uniform4f(R.u.V, 0, 0, 1, 1); gl.viewport(a ? a[0] : 0, a ? a[1] : 0, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3); return gl.isContextLost() ? null : cv; }
        const { gl, cv } = g, W = Math.max(1, Math.round(o.W)), H = Math.max(1, Math.round(o.H)); if (Math.max(W, H, src.width, src.height) > g.max) return null; let R; try { R = prog(g, K.k, o.sc && !K.gl ? 1 : 0, K); } catch (e) { console.warn('🪞 필터 셰이더', e); return null; } const u = R.u; gl.useProgram(R.p);
        let hold = g; if (o.keep) {                                                          // 그림마다 한 번만 올려요 (여러 장이 돌아가며 움직일 때)
            hold = g.tx.get(src); if (hold) gl.bindTexture(gl.TEXTURE_2D, hold.x); else { hold = { x: tex(gl) }; up(gl, src); g.tx.set(src, hold); }
        } else { gl.bindTexture(gl.TEXTURE_2D, g.tx0); if (!(o.same && g.src === src)) { up(gl, src); g.src = src; g.fk = ''; } }
        const at0 = o.at0; if (!at0 && (cv.width !== W || cv.height !== H)) { cv.width = W; cv.height = H; }
        const e = Object.assign({}, DEF, o); if (K.gl) { gl.viewport(at0 ? at0[0] : 0, at0 ? at0[1] : 0, W, H); runMore(g, K, u, src, o, e, hold); gl.drawArrays(gl.TRIANGLES, 0, 3); return gl.isContextLost() ? null : cv; }
        const q = Math.max(1, o.box.h) / 400, X = x => (x - o.box.x) / q + 400, Y = y => (y - o.box.y) / q + 560, at = o.at || o.box, tx = o.tr[2] / q / src.width;   // 그림 한 점 = 안쪽 세상 tx
        gl.viewport(at0 ? at0[0] : 0, at0 ? at0[1] : 0, W, H); gl.uniform4f(u.V, X(o.vr[0]), Y(o.vr[1]), o.vr[2] / q, o.vr[3] / q); gl.uniform2f(u.TP, X(o.tr[0]), Y(o.tr[1])); gl.uniform2f(u.TZ, o.tr[2] / q, o.tr[3] / q); gl.uniform1f(u.LB, Math.log2(.5 / tx));
        gl.uniform2f(u.O, 400, 560); gl.uniform2f(u.D, X(at.x), Y(at.y)); gl.uniform1f(u.L, 560 + (K.ln ? e.ln : 0) * 400); gl.uniform1f(u.TM, K.mv && e.mv ? o.t || 0 : .2); gl.uniform1f(u.A, e.a / 75 * .8); gl.uniform1f(u.B, e.b / 100); gl.uniform1f(u.Q, o.q || 2);
        gl.uniform2f(u.SUN, 400 + e.lx * 400, 560 + e.ly * 400); { const g2 = o.page; if (g2) gl.uniform4f(u.PG, X(g2[0]), Y(g2[1]), X(g2[0] + g2[2]), Y(g2[1] + g2[3])); else gl.uniform4f(u.PG, -1e5, -1e5, 1e5, 1e5); } gl.drawArrays(gl.TRIANGLES, 0, 3);
        return gl.isContextLost() ? null : cv;
    }
    /* 🧱 내가 쌓은 필터 (js/stackfx.js) = 목록 (KINDS) 에는 안 넣고 따로 · 레이어 값에 쌓은 차례 st 가 같이 있어서 처음 볼 때 엮어요 */
    const MINE = {};
    function addKind(k, K) { MINE[k] = K; }
    function kind(e) { if (!e) return null; const k = typeof e === 'string' ? e : e.k; if (KINDS[k]) return KINDS[k]; if (MINE[k]) return MINE[k]; if (typeof e === 'object' && e.st && window.StackFx) { const r = StackFx.reg(e.st); return r && MINE[r] ? MINE[r] : null; } return null; }
    const ok = () => { if (!G && !bad) { try { G = make(); } catch (e) { console.warn('🪞 필터 webgl', e); } if (!G) bad = true; } return !bad; };
    window.EnvFx = { KINDS, DEF, run, fs: () => FS, src: k => { const K = KINDS[k]; if (!K) return ''; if (K.gl) return K.gl; const i = FS.search(new RegExp('M==' + K.k + '\\b')); if (i < 0) return ''; const j = FS.indexOf('else if(M==', i + 4); return FS.slice(i, j < 0 ? FS.length : j); }, make, more, addKind, kind, sec: k => { const K = kind(k); return (K && K.sec) || 1; }, ok, anim: e => { const K = e && e.mv !== false && kind(e); return !!(K && K.mv); } };
})();
