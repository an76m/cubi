/* 말랑달콤 다이어리 - js/glmotion.js
   🪄 필터 모션 부품이 쓰는 셰이더 (도련 12-26 '격리된 모션 코드를 가지고 와서 필터 기능을 보완') = 격리/모션_2177 그대로 + 필터 층 (cv = 내 그림) · 도트 층 (pixel) · 복제 크기 · 기울기 섞기 (효과공방 원본 셈) · 부르는 곳 = js/stackmo.js
   ⚡ 모션 재생기 (도련 12-24 '모션의 모든 것을 셰이더로 · 자바스크립트와 섞어 쓰지 않기')
   - 그리기 = 모두 셰이더 : 그림 칸 · 가져온 그림 · 글자 · 선 그림 · 그라데이션 · 모핑 · 붓 · ✨ 알갱이 · 테두리 · 그림자 · 빛남 · 표면 효과 · 휘기 · 칸 크기 · 아래 층 안에만 · 섞기 · 흐림 · 밝기 · 채도 · 색 돌리기
   - 자바스크립트 = 재료와 숫자만 : 한 순간 모습 (js/mocore.js pose) · 알갱이 자리 · 선 점 · 글자 = 처음 한 번 그림으로 · 그림 칸 · 모핑 마디 거리 (한 번)
   - 셰이더 글 = 여기 정해진 글만 · 모션 자료의 값은 숫자 · 색으로만 들어가요 (🛡 모션 자료 안의 글이 코드가 되지 않아요)
   - GlMotion.render(모션, t, size, ws, cx, cy) = 그림판 (js/motion.js moApp.render 와 같은 자리 · 같은 모습) · GlMotion.ok() · GlMotion.onReady = 그림 재료가 늦게 왔을 때 */
(function () {
'use strict';
const M = window.MoCore;
const { clamp, lerp, TAU, RAD, W, hash, hex2rgb, rampAt, curveAt, pose, keyVal, scMany, fxParticles, mpAt, frac, myAt2, MYN, MPN, mpField, mpMix, mpDark } = M;
const FONTS = { round: '"Malgun Gothic","Apple SD Gothic Neo",sans-serif', jua: 'Jua,"Gowun Dodum",sans-serif', hand: '"Nanum Pen Script","Gaegu","Segoe Print",cursive', serif: '"Batang","Nanum Myeongjo",serif', mono: '"D2Coding",Consolas,monospace' };
const tfont = L => `${L.txt.b ? '800 ' : ''}${L.txt.size}px ${FONTS[L.txt.font] || FONTS.round}`;
const BRS = 400, FR = 230, FN = 192;   // 붓 그림판 · 🔀 모핑 거리 = ±230 을 192 칸

/* ════════ 1. 셰이더 글 (정해진 글만) ════════ */
const VI = `#version 300 es
layout(location=0) in vec2 a;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;
uniform mat3 uM;uniform vec2 uR;out vec2 vU,vL;out vec4 vA,vB;
void main(){vec2 c=(a-.5)*i0.zw;float s=sin(i1.x),k=cos(i1.x);vec2 l=i0.xy+vec2(c.x*k-c.y*s,c.x*s+c.y*k);vL=l;vU=a;vA=i1;vB=i2;vec3 p=uM*vec3(l,1.);gl_Position=vec4(p.xy/uR*2.-1.,0,1);}`;
const VC = `#version 300 es
layout(location=0) in vec2 a;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;
uniform mat3 uM;uniform vec2 uR;uniform float uPx;out vec2 vL;out vec4 vS,vA,vB;
void main(){vec2 p0=i0.xy,p1=i0.zw,d=p1-p0;float l=length(d);vec2 t=l>1e-5?d/l:vec2(1,0),n=vec2(-t.y,t.x);float e=i1.x+uPx*2.;
vec2 q=p0+t*mix(-e,l+e,a.x)+n*mix(-e,e,a.y);vL=q;vS=i0;vA=i1;vB=i2;vec3 p=uM*vec3(q,1.);gl_Position=vec4(p.xy/uR*2.-1.,0,1);}`;
const VF = `#version 300 es
layout(location=0) in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0,1);}`;
const HD = `#version 300 es
precision highp float;precision highp int;out vec4 o;`;
const FS = {
  spr: [VI, `in vec2 vU,vL;in vec4 vA,vB;uniform sampler2D uT;uniform int uMode;
void main(){vec4 c=texture(uT,vU);if(uMode==2)c=vec4(vB.rgb*c.a,c.a);else if(uMode==1&&c.a>0.){vec3 q=c.rgb/c.a;float l=dot(q,vec3(.299,.587,.114));vec3 r=l<.5?vB.rgb*(.35+1.3*l):mix(vB.rgb,vec3(1),(l-.5)*1.2);c=vec4(clamp(r,0.,1.)*c.a,c.a);}o=c*vA.y;}`],
  cap: [VC, `in vec2 vL;in vec4 vS,vA,vB;
void main(){vec2 pa=vL-vS.xy,ba=vS.zw-vS.xy;float l2=max(dot(ba,ba),1e-9),w=max(length(fwidth(vL))*.7,1e-4),d;
if(vA.z<.5){float h=clamp(dot(pa,ba)/l2,0.,1.);d=length(pa-ba*h)-vA.x;}
else{float L=sqrt(l2),t=dot(pa,ba)/L,e0=mod(vA.w,2.)>.5?vA.x:0.,e1=vA.w>1.5?vA.x:0.;d=max(abs(ba.x*pa.y-ba.y*pa.x)/L-vA.x,max(-e0-t,t-L-e1));}
o=vec4(vB.rgb,1)*clamp(.5-d/w,0.,1.)*vA.y;}`],
  fill: [VI, `in vec2 vU,vL;uniform highp sampler2D uP;uniform int uN,uGk,uB,uK;uniform vec4 uC,uC2,uG0,uG1;
vec4 pt(int i){return texelFetch(uP,ivec2(i%1024,i/1024),0);}
vec4 gc(float t){t=clamp(t,0.,1.);vec4 m=mix(uC,uC2,.5);return t<uG1.z?mix(uC,m,t/uG1.z):mix(m,uC2,(t-uG1.z)/(1.-uG1.z));}
void main(){vec2 p=vL;float D[16];int W[16];for(int k=0;k<16;k++){D[k]=1e9;W[k]=0;}
for(int i=0;i<uN;i++){vec4 A=pt(i);vec2 a=A.xy,b=pt(int(A.w)).xy,e=b-a,q=p-a;int k=int(A.z);float h=clamp(dot(q,e)/max(dot(e,e),1e-9),0.,1.);vec2 r=q-e*h;D[k]=min(D[k],dot(r,r));float c=e.x*q.y-e.y*q.x;
if(a.y<=p.y){if(b.y>p.y&&c>0.)W[k]++;}else if(b.y<=p.y&&c<0.)W[k]--;}
float s=(W[0]!=0?-1.:1.)*sqrt(D[0]);for(int k=1;k<16;k++){if(k>=uK)break;float t=(W[k]!=0?-1.:1.)*sqrt(D[k]);s=uB==1?min(s,t):uB==2?max(s,-t):max(s,t);}
vec4 C=uC;if(uGk==1){vec2 e=uG0.zw-uG0.xy;C=gc(dot(p-uG0.xy,e)/max(dot(e,e),1e-9));}
else if(uGk==2){vec2 F=uG0.xy,cd=uG0.zw-F,pd=p-F;float r0=uG1.x,dr=uG1.y-r0,A=dot(cd,cd)-dr*dr,B=dot(pd,cd)+r0*dr,Cc=dot(pd,pd)-r0*r0,t;if(abs(A)<1e-6)t=Cc/(2.*B);else{float qq=B*B-A*Cc;t=qq<0.?0.:(B+sqrt(qq))/A;}C=gc(t);}
float aa=max(length(fwidth(p))*.7,1e-4);o=vec4(C.rgb,1)*C.a*clamp(.5-s/aa,0.,1.);}`],
  rbox: [VI, `in vec2 vU,vL;in vec4 vA,vB;uniform sampler2D uT;uniform int uK;uniform vec2 uDir,uH;uniform float uRR,uRad,uN,uOff,uR0;
vec4 col(float v){return texture(uT,vec2(uN>0.?fract(v+uOff):v,.5));}
void main(){vec2 p=vL;float u=uK==1?length(p)/uRad:(dot(p,uDir)+uRR)/(2.*uRR);u=clamp(u,0.,1.)*40.;float i=floor(u);vec4 c=mix(col(i/40.),col(min(i+1.,40.)/40.),u-i);
vec2 q=abs(p)-uH+uR0;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR0,aa=max(length(fwidth(p))*.7,1e-4);o=vec4(c.rgb,1)*c.a*clamp(.5-d/aa,0.,1.)*vA.y;}`],
  morph: [VI, `in vec2 vU,vL;uniform sampler2D uA,uB;uniform float uU,uFa,uLa,uLw,uMid;uniform vec4 uFc,uLc,uG0,uG1,uS0,uS1,uSm;uniform int uGk;
float fd(sampler2D t,vec2 p){return texture(t,(p+${FR}.)/${FR * 2}.).r;}
vec4 gc(float t){t=clamp(t,0.,1.);return t<uMid?mix(uS0,uSm,t/uMid):mix(uSm,uS1,(t-uMid)/(1.-uMid));}
void main(){vec2 p=vL;float d=mix(fd(uA,p),fd(uB,p),uU),aa=max(fwidth(d),1e-4);vec4 f=uFc;
if(uGk==1){vec2 e=uG0.zw-uG0.xy;f=gc(dot(p-uG0.xy,e)/max(dot(e,e),1e-9));}
else if(uGk==2){vec2 F=uG0.xy,C=uG0.zw,cd=C-F,pd=p-F;float r0=uG1.x,dr=uG1.y-r0,A=dot(cd,cd)-dr*dr,B=dot(pd,cd)+r0*dr,Cc=dot(pd,pd)-r0*r0,t;
if(abs(A)<1e-6)t=Cc/(2.*B);else{float q=B*B-A*Cc;t=q<0.?0.:(B+sqrt(q))/A;}f=gc(t);}
vec4 r=vec4(f.rgb,1)*clamp(.5-d/aa,0.,1.)*uFa;vec4 l=vec4(uLc.rgb,1)*clamp(.5-(abs(d)-uLw*.5)/aa,0.,1.)*uLa;o=l+r*(1.-l.a);}`],
  copy: [VF, `uniform sampler2D uS;uniform vec2 uR,uOff,uM;uniform float uA;
void main(){vec2 q=(gl_FragCoord.xy-uOff)/uR;o=any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?vec4(0):texture(uS,q*uM)*uA;}`],
  show: [VF, `uniform sampler2D uS;uniform vec2 uR;void main(){vec2 q=gl_FragCoord.xy/uR;o=texture(uS,vec2(q.x,1.-q.y));}`],
  tint: [VF, `uniform sampler2D uS;uniform vec2 uR;uniform vec4 uC;void main(){o=vec4(uC.rgb,1)*uC.a*texture(uS,gl_FragCoord.xy/uR).a;}`],
  ring: [VF, `uniform sampler2D uS;uniform vec2 uR;uniform vec4 uC;uniform float uRad;uniform int uN;
void main(){vec2 f=gl_FragCoord.xy;float k=1.;for(int i=0;i<uN;i++){float a=float(i)/float(uN)*6.2831853;vec2 q=(f-vec2(cos(a),sin(a))*uRad)/uR;if(all(greaterThanEqual(q,vec2(0)))&&all(lessThanEqual(q,vec2(1))))k*=1.-texture(uS,q).a;}
vec4 c=texture(uS,f/uR);o=c+vec4(uC.rgb,1)*(1.-k)*(1.-c.a);}`],
  half: [VF, `uniform sampler2D uS;uniform vec2 uD;void main(){vec2 q=gl_FragCoord.xy*2.*uD;o=(texture(uS,q+vec2(-.5,-.5)*uD)+texture(uS,q+vec2(.5,-.5)*uD)+texture(uS,q+vec2(-.5,.5)*uD)+texture(uS,q+vec2(.5,.5)*uD))*.25;}`],
  blur: [VF, `uniform sampler2D uS;uniform vec2 uD,uR;uniform float uSg;
void main(){vec2 q=gl_FragCoord.xy/uR;int n=int(min(ceil(uSg*3.),36.));vec4 s=texture(uS,q);float w=1.;for(int i=1;i<=n;i++){float g=exp(-float(i*i)/(2.*uSg*uSg));s+=(texture(uS,q+uD*float(i))+texture(uS,q-uD*float(i)))*g;w+=2.*g;}o=s/w;}`],
  comp: [VF, `uniform sampler2D uS,uD;uniform vec2 uR,uM;uniform int uMode;uniform float uA,uBr;uniform mat3 uSa,uHu;
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 sl(vec3 b,vec3 s){vec3 d=mix(sqrt(b),((16.*b-12.)*b+4.)*b,step(b,vec3(.25)));return mix(b+(2.*s-1.)*(d-b),b-(1.-2.*s)*b*(1.-b),step(s,vec3(.5)));}
vec3 bf(vec3 b,vec3 s){if(uMode==1)return b+s-b*s;if(uMode==2)return b*s;if(uMode==3)return mix(1.-2.*(1.-b)*(1.-s),2.*b*s,step(b,vec3(.5)));if(uMode==5)return sl(b,s);if(uMode==6)return abs(b-s);
vec3 c=s+lu(b)-lu(s);float l=lu(c),n=min(min(c.r,c.g),c.b),x=max(max(c.r,c.g),c.b);if(n<0.)c=l+(c-l)*l/(l-n);if(x>1.)c=l+(c-l)*(1.-l)/(x-l);return c;}
void main(){vec2 f=gl_FragCoord.xy;vec4 d=texture(uD,f/uR),s=texture(uS,f/uR*uM);
if(s.a>0.){vec3 c=clamp(s.rgb/s.a*uBr,0.,1.);c=clamp(uHu*clamp(uSa*c,0.,1.),0.,1.);s=vec4(c*s.a,s.a);}s*=uA;
if(uMode==0)o=s+d*(1.-s.a);else if(uMode==9)o=d+s*(1.-d.a);else if(uMode==10)o=d*(1.-s.a);else if(uMode==11)o=max(s,d);else if(uMode==4)o=min(s+d,1.);else if(uMode==7)o=vec4(s.rgb*d.a+d.rgb*(1.-s.a),d.a);
else{vec3 cs=s.a>0.?s.rgb/s.a:vec3(0),cb=d.a>0.?d.rgb/d.a:vec3(0);o=vec4((1.-d.a)*s.rgb+(1.-s.a)*d.rgb+s.a*d.a*clamp(bf(cb,cs),0.,1.),s.a+d.a-s.a*d.a);}}`],
  warp: [VF, `uniform sampler2D uS;uniform vec2 uR;uniform float uP[${MYN}],uAmp,uY0,uLen,uRep,uPh,uSt;uniform int uY;
float my(float u){float f=fract(u)*${MYN}.,i=floor(f);int a=int(i)%${MYN},b=(a+1)%${MYN};return uP[a]+(uP[b]-uP[a])*(f-i);}
void main(){vec2 f=gl_FragCoord.xy;float v=uY==1?f.x:f.y;v=floor(v/uSt)*uSt;float d=uAmp*my((v-uY0)/uLen*uRep+uPh);vec2 q=uY==1?vec2(f.x,f.y-d):vec2(f.x-d,f.y);q/=uR;
o=any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))?vec4(0):texture(uS,q);}`],
  pix: [VF, `uniform sampler2D uS;uniform vec2 uR,uN;
void main(){vec2 b=floor(gl_FragCoord.xy/uR*uN),s=vec2(0);vec4 c=vec4(0);for(int j=0;j<4;j++)for(int i=0;i<4;i++)c+=texture(uS,(b+(vec2(i,j)+.5)/4.)/uN);o=c/16.;}`],
  surf: [VF, `uniform sampler2D uT,uRp,uTl;uniform vec2 uR,uC,uTO,uTS;uniform float uK,uOx,uOy,uAng,uRR,uBw,uOff,uP,uTA;uniform int uTile,uRib,uOne;
vec4 rib(vec2 w){vec2 d=w-uC;float c=cos(uAng),s=sin(uAng);vec2 q=vec2(d.x*c+d.y*s,-d.x*s+d.y*c);if(abs(q.y)>uRR)return vec4(0);
if(uOne==1){float u=(q.x-(uP-uBw*.5))/uBw;if(u<0.||u>1.)return vec4(0);return texture(uRp,vec2(floor(u*24.+.5)/24.,.5));}
if(abs(q.x)>uRR)return vec4(0);return texture(uRp,vec2(fract((q.x+uOff)/uBw),.5));}
void main(){vec2 f=gl_FragCoord.xy,w=(f-vec2(uOx,uOy))/uK;vec4 c=vec4(0);
if(uTile==1)c=texture(uTl,fract((w-uTO)/uTS));else if(uTile==2)c=texture(uT,f/uR);
if(uRib==1){vec4 r=rib(w);r=vec4(r.rgb,1)*r.a;c=uTile>0?r*c.a:r;}o=c;}`],
  lite: [VF, `uniform vec2 uL;uniform vec4 uC;uniform float uK,uOx,uOy,uRad,uSoft,uRot,uSx;
void main(){vec2 w=(gl_FragCoord.xy-vec2(uOx,uOy))/uK-uL;float c=cos(uRot),s=sin(uRot);vec2 q=vec2(w.x*c+w.y*s,-w.x*s+w.y*c);q.x/=uSx;float u=length(q)/uRad;
float a=u>=1.?0.:u<uSoft?mix(1.,.9,u/max(uSoft,1e-4)):mix(.9,0.,(u-uSoft)/max(1.-uSoft,1e-4));o=vec4(uC.rgb,1)*a;}`],
};

/* ════════ 2. 그래픽 카드 준비 ════════ */
let G = null, BAD = false;
function gl0() {
  if (G || BAD) return G;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) { BAD = true; return null; }
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const ib = gl.createBuffer(), va = gl.createVertexArray(); gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 1; i <= 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }
    const v2 = gl.createVertexArray(); gl.bindVertexArray(v2); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    G = { cv, gl, ib, va, v2, P: {}, F: {}, T: new Map() };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; });
  } catch (e) { BAD = true; }
  return G;
}
function prog(k) {
  const g = G, gl = g.gl; if (g.P[k]) return g.P[k]; const [vs, fs] = FS[k];
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('⚡ 모션 셰이더', k, gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HD + fs)); gl.linkProgram(p);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = { l: gl.getUniformLocation(p, a.name), i: a.type === gl.INT }; }
  return (g.P[k] = { p, u });
}
function texOf(w, h, data, o = {}) {   // 재료 그림 하나
  const gl = G.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = o.near ? gl.NEAREST : gl.LINEAR, wr = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  if (o.cv) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  else if (o.r16) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, data);
  else if (o.rg32) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, w, h, 0, gl.RG, gl.FLOAT, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  return t;
}
function tex(key, make) {   // 재료 그림 기억 (같은 재료 = 한 번만)
  const T = G.T; let o = T.get(key); if (o) { T.delete(key); T.set(key, o); return o; }
  o = make(); if (!o) return null; T.set(key, o);
  if (T.size > 160) { const k0 = T.keys().next().value, v = T.get(k0); T.delete(k0); if (v && v.t) G.gl.deleteTexture(v.t); }
  return o;
}
function fb(name, w, h) {   // 그리는 판 (이름마다 하나 · 크기가 바뀌면 다시)
  const gl = G.gl; let f = G.F[name];
  if (!f || f.w !== w || f.h !== h) {
    if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    const F = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    f = G.F[name] = { t, f: F, w, h, m: [1, 1], name };
  }
  f.m = [1, 1]; return f;
}
function swapFb(a, b) { const F = G.F; if (!F[b]) fb(b, F[a].w, F[a].h); const x = F[a]; F[a] = F[b]; F[b] = x; F[a].name = a; F[b].name = b; }
const BL = { none: null, over: [1, 0x0303], add: [1, 1], in: [0, 0x0302], out: [0, 0x0303] };   // ONE · ONE_MINUS_SRC_ALPHA · SRC_ALPHA
function target(f, clear, blend) {
  const gl = G.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : G.cv.width, f ? f.h : G.cv.height);
  if (clear) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  const b = BL[blend || 'none']; if (b) { gl.enable(gl.BLEND); gl.blendFunc(b[0], b[1]); } else gl.disable(gl.BLEND);
}
function uni(p, o) {   // 숫자만 넣어요
  const gl = G.gl, u = p.u; let unit = 0;
  for (const k in o) { const v = o[k], q = u[k]; if (!q) continue; const l = q.l;
    if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(l, unit++); }
    else if (typeof v === 'number') { if (q.i) gl.uniform1i(l, v); else gl.uniform1f(l, v); }
    else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 9) gl.uniformMatrix3fv(l, false, v); else gl.uniform1fv(l, v);
  }
  gl.activeTexture(gl.TEXTURE0);
}
function fsPass(k, f, o, blend, clear) { const gl = G.gl, p = prog(k); target(f, clear, blend); gl.useProgram(p.p); uni(p, o); gl.bindVertexArray(G.v2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function inst(k, f, o, rows, blend) {   // 한 번에 여러 개 (알갱이 · 선 조각 · 그림 한 장)
  if (!rows.length) return; const gl = G.gl, p = prog(k), n = rows.length / 12; target(f, false, blend || 'over'); gl.useProgram(p.p); uni(p, o);
  gl.bindVertexArray(G.va); gl.bindBuffer(gl.ARRAY_BUFFER, G.ib); gl.bufferData(gl.ARRAY_BUFFER, rows instanceof Float32Array ? rows : new Float32Array(rows), gl.STREAM_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
}
const col4 = (h, a = 1) => { const c = hex2rgb(h); return [c[0] / 255, c[1] / 255, c[2] / 255, a]; };
const pre = (h, a = 1) => { const c = col4(h); return [c[0] * a, c[1] * a, c[2] * a, a]; };
const mat = (a, b, c, d, e, f) => new Float32Array([a, b, 0, c, d, 0, e, f, 1]);
const mul = (A, B) => { const o = new Float32Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[j * 3 + i] = A[i] * B[j * 3] + A[3 + i] * B[j * 3 + 1] + A[6 + i] * B[j * 3 + 2]; return o; };
const trs = (x, y, r, sx, sy) => { const c = Math.cos(r), s = Math.sin(r); return mat(c * sx, s * sx, -s * sy, c * sy, x, y); };

/* ════════ 3. 재료 (자바스크립트 = 한 번만) ════════ */
function gridCv(Gd) { const c = document.createElement('canvas'); c.width = Gd.w; c.height = Gd.h; const x = c.getContext('2d'); Gd.d.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect(i % Gd.w, Math.floor(i / Gd.w), 1, 1); } }); return c; }
const gridTex = Gd => tex('g' + Gd.w + 'x' + Gd.h + Gd.d.join(','), () => ({ t: texOf(0, 0, null, { cv: gridCv(Gd), near: true }) }));
function rampTex(key, f) { return tex('r' + key, () => { const d = new Uint8Array(256 * 4); for (let i = 0; i < 256; i++) { const c = hex2rgb(f(i / 255)); d.set([c[0], c[1], c[2], 255], i * 4); } return { t: texOf(256, 1, d) }; }); }
const IMG = new Map();
function imgTex(src, w0) {   // 가져온 그림 · 붓 그림 (늦게 와요 = onReady)
  let o = IMG.get(src); if (o) return o.t ? o : null;
  o = {}; IMG.set(src, o); const im = new Image();
  im.onload = () => { if (!gl0()) return; let cv = im; if (w0) { cv = document.createElement('canvas'); cv.width = cv.height = w0; cv.getContext('2d').drawImage(im, 0, 0); o.bb = alphaBox(cv); } o.t = texOf(0, 0, null, { cv }); if (GlMotion.onReady) GlMotion.onReady(); };
  im.src = src; return null;
}
const CT = new Map();
function cvTex(cv, same) {   // 🪄 필터 층 그림 (캔버스) = 바뀔 때만 다시 올려요
  let o = CT.get(cv); if (o && o.g !== G) { CT.delete(cv); o = null; } if (o) { CT.delete(cv); CT.set(cv, o); if (same && o.w === cv.width && o.h === cv.height) return o.t; G.gl.deleteTexture(o.t); }
  o = { t: texOf(0, 0, null, { cv }), w: cv.width, h: cv.height, g: G }; CT.set(cv, o); if (CT.size > 10) { const k = CT.keys().next().value, v = CT.get(k); CT.delete(k); if (v.g === G) G.gl.deleteTexture(v.t); } return o.t;
}
function alphaBox(cv) { const n = cv.width, d = cv.getContext('2d').getImageData(0, 0, n, n).data; let a = n, b = n, c = -1, e = -1; for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (d[(y * n + x) * 4 + 3] > 8) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } return c < 0 ? null : { x0: a - n / 2 - 2, y0: b - n / 2 - 2, x1: c - n / 2 + 3, y1: e - n / 2 + 3 }; }
const MC = document.createElement('canvas').getContext('2d');
function textBox(L) { MC.font = tfont(L); const ls = L.txt.s.split('\n'), w = Math.max(10, ...ls.map(s => MC.measureText(s).width)), h = ls.length * L.txt.size * 1.15; return { x0: -w / 2, y0: -h / 2, x1: w / 2, y1: h / 2 }; }
function textTex(L, q) {   // 글자 = 그 크기로 한 번 그림 (크기가 많이 바뀔 때만 다시)
  const z = Math.min(4, Math.pow(2, Math.ceil(Math.log2(Math.max(.25, q)) * 4) / 4)), T = L.txt, key = 't' + [tfont(L), T.c, T.s, z].join('|');
  return tex(key, () => { const b = textBox(L), pad = 4, w = b.x1 - b.x0 + pad * 2, h = b.y1 - b.y0 + pad * 2, c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * z)); c.height = Math.max(1, Math.ceil(h * z));
    const x = c.getContext('2d'); x.scale(c.width / w, c.height / h); x.translate(w / 2, h / 2); x.font = tfont(L); x.fillStyle = T.c; x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = T.s.split('\n'), lh = T.size * 1.15; ls.forEach((s, i) => x.fillText(s, 0, (i - (ls.length - 1) / 2) * lh));
    return { t: texOf(0, 0, null, { cv: c }), w, h }; });
}
function fieldTex(sh) {   // 🔀 모핑 마디 = 거리 한 번 재기 (셰이더가 섞어요)
  return tex('f' + JSON.stringify(sh), () => { const F = mpField(sh), d = new Float32Array(FN * FN); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let j = 0; j < FN; j++) for (let i = 0; i < FN; i++) { const x = -FR + (i + .5) * FR * 2 / FN, y = -FR + (j + .5) * FR * 2 / FN, v = Math.max(-6e4, Math.min(6e4, F(x, y))); d[j * FN + i] = v; if (v < 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    return { t: texOf(FN, FN, d, { r16: true }), b: x0 < x1 ? { x0: x0 - 3, y0: y0 - 3, x1: x1 + 3, y1: y1 + 3 } : { x0: -40, y0: -40, x1: 40, y1: 40 } }; });
}
const VT = new WeakMap();
function strokePts(s) {   // ✍️ 선 = 부드러운 길 (그림판과 같은 곡선) 을 점으로
  let o = VT.get(s); if (o) return o; const p = s.p, n = p.length / 2; o = [];
  if (s.ln) { o = n < 2 ? [p[0], p[1], p[0] + .01, p[1]] : p.slice(); VT.set(s, o); return o; }   // 그림판 모양 길 = 점 그대로 (모서리 뾰족 · 곡선은 이미 촘촘)
  if (n < 2) o.push(p[0], p[1], p[0] + .01, p[1]); else if (n === 2) o.push(p[0], p[1], p[2], p[3]);
  else { o.push(p[0], p[1]); let ax = p[0], ay = p[1];
    for (let i = 1; i < n - 1; i++) { const cx = p[i * 2], cy = p[i * 2 + 1], bx = (cx + p[i * 2 + 2]) / 2, by = (cy + p[i * 2 + 3]) / 2, m = clamp(Math.ceil((Math.hypot(cx - ax, cy - ay) + Math.hypot(bx - cx, by - cy)) / 4), 1, 12);
      for (let j = 1; j <= m; j++) { const u = j / m, v = 1 - u; o.push(v * v * ax + 2 * v * u * cx + u * u * bx, v * v * ay + 2 * v * u * cy + u * u * by); } ax = bx; ay = by; }
    o.push(p[n * 2 - 2], p[n * 2 - 1]); }
  VT.set(s, o); return o;
}
const VLEN = new WeakMap();
function strokeLen(s) { let c = VLEN.get(s); if (c) return c; const p = s.p, n = p.length / 2; c = [0]; for (let i = 1; i < n; i++) c.push(c[c.length - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])); if (s.z && n > 2) c.push(c[c.length - 1] + Math.hypot(p[0] - p[n * 2 - 2], p[1] - p[n * 2 - 1])); VLEN.set(s, c); return c; }
function cbox(L) {
  switch (L.type) {
    case 'image': return { x0: -L.img.w / 2, y0: -L.img.h / 2, x1: L.img.w / 2, y1: L.img.h / 2 };
    case 'text': return textBox(L);
    case 'cv': return L.cv.b;
    case 'pixel': { const h = 80 * L.px.h / L.px.w; return { x0: -80, y0: -h, x1: 80, y1: h }; }
    case 'vector': { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of L.vec.strokes) { const p = s.p, m = s.w / 2; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i] - m); c = Math.max(c, p[i] + m); b = Math.min(b, p[i + 1] - m); d = Math.max(d, p[i + 1] + m); } } return a > c ? { x0: -50, y0: -50, x1: 50, y1: 50 } : { x0: a, y0: b, x1: c, y1: d }; }
    case 'fx': { const e = L.fx.emit === 'point' ? 0 : L.fx.esz; return { x0: -e - 14, y0: -e - 14, x1: e + 14, y1: e + 14 }; }
    case 'grad': return { x0: -L.gr.w / 2, y0: -L.gr.h / 2, x1: L.gr.w / 2, y1: L.gr.h / 2 };
    case 'brush': { const o = IMG.get(L.br.src); return (o && o.bb) || { x0: -60, y0: -60, x1: 60, y1: 60 }; }
    case 'morph': { let b = null; if (window.ShapeKit && L.mp) L.mp.nodes.forEach(n => { const o = fieldTex(n.sh).b; b = b ? { x0: Math.min(b.x0, o.x0), y0: Math.min(b.y0, o.y0), x1: Math.max(b.x1, o.x1), y1: Math.max(b.y1, o.y1) } : Object.assign({}, o); }); return b || { x0: -60, y0: -60, x1: 60, y1: 60 }; }
  }
}
function bbOf(L, P) { const b = cbox(L), c = Math.cos(P.r * RAD), s = Math.sin(P.r * RAD), sx = P.s * P.sx, sy = P.s * P.sy, q = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].map(([x, y]) => [P.x + x * sx * c - y * sy * s, P.y + x * sx * s + y * sy * c]), xs = q.map(v => v[0]), ys = q.map(v => v[1]); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; }

/* ════════ 4. 층 내용 그리기 (판 f · 바꿈 Mx = 층 자리 → 판 칸) ════════ */
let V = null, SC = null;   // 지금 그리는 판 크기 · 세상 → 판 (k · 밀기) · 지금 모션
const R2 = f => [f.w, f.h];
function quad(f, Mx, t, b, a, near) { if (!t) return; inst('spr', f, { uM: Mx, uR: R2(f), uT: { tex: t }, uMode: 0 }, [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.x1 - b.x0, b.y1 - b.y0, 0, a, 0, 0, 0, 0, 0, 0]); }
function caps(f, Mx, pts, closed, w, c, a, o = {}) {   // 선 = 조각들 · 둥근 끝 · 이음 (bt = 곧은 끝 · 이음은 뾰족 · d = 점선 2w 칸 1.6w = 그림판과 같아요)
  let n = pts.length / 2; const cc = col4(c), rows = [], r = w / 2, P = [];
  for (let i = 0; i < n; i++) P.push([pts[i * 2], pts[i * 2 + 1]]); if (closed && n > 2) P.push(P[0]); if (P.length < 2) P.push([P[0][0] + .01, P[0][1]]);
  const runs = [];
  if (o.d) { const D = 2 * w, Pd = 3.6 * w; let pos = 0, cur = null;   // 점선 = 길이로 잘라요 (칸 경계마다 한 번씩 · 늘 앞으로)
    for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1e-9) continue; const X = t => [A[0] + (B[0] - A[0]) * t / L, A[1] + (B[1] - A[1]) * t / L]; let u = 0;
      for (let g = 0; g < 100000 && u < L; g++) { const k = Math.floor(pos / Pd + 1e-9), ph = pos - k * Pd, on = ph < D - 1e-9, nb = on ? k * Pd + D : (k + 1) * Pd, du = Math.max(1e-6, Math.min(nb - pos, L - u));
        if (on) { if (!cur) { cur = [X(u)]; runs.push(cur); } cur.push(X(u + du)); } else cur = null;
        u += du; pos += du; if (on && pos >= nb - 1e-9) cur = null; } } }
  else runs.push(P);
  for (const R of runs) { const loop = !o.d && closed && n > 2;
    for (let i = 1; i < R.length; i++) { const e0 = o.bt ? (i > 1 || loop ? 1 : 0) : 0, e1 = o.bt ? (i < R.length - 1 || loop ? 2 : 0) : 0;
      rows.push(R[i - 1][0], R[i - 1][1], R[i][0], R[i][1], r, a, o.bt ? 1 : 0, e0 + e1, cc[0], cc[1], cc[2], 0); } }
  const s = Math.hypot(Mx[0], Mx[1]) || 1; inst('cap', f, { uM: Mx, uR: R2(f), uPx: 1 / s }, rows);
}
let PT = null;
const BOP = { union: 1, sub: 2, int: 3 };
function fillPoly(f, Mx, pts, c, a, gr, rb, bo) {   // rb = 고리 [점 수, 모양 번호] (없으면 고리 하나) · bo = ⊕ 합치기 · ⊖ 빼기 · ⊗ 겹친 곳 (모양마다 거리를 재서 섞어요)
  const n = pts.length / 2; if (n < 3) return; const gl = G.gl, w = Math.min(n, 1024), h = Math.ceil(n / 1024), d = new Float32Array(w * h * 4), R = rb || [[n, 0]]; let i = 0, K = 0;
  R.forEach(([m, k]) => { const i0 = i; K = Math.max(K, k + 1); for (let j = 0; j < m && i < n; j++, i++) { d[i * 4] = pts[i * 2]; d[i * 4 + 1] = pts[i * 2 + 1]; d[i * 4 + 2] = k; d[i * 4 + 3] = j === m - 1 || i === n - 1 ? i0 : i + 1; } });
  if (i < 3) return;
  if (!PT) PT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, PT); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, d);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); }
  const o = { uM: Mx, uR: R2(f), uP: { tex: PT }, uN: i, uB: BOP[bo] || 0, uK: rb ? K : 1, uC: col4(c, a), uC2: col4(gr ? gr.c2 : c, a), uGk: 0, uG0: [0, 0, 1, 0], uG1: [0, 1, .5, 0] };
  if (gr && gr.k === 'rad') { o.uGk = 2; o.uG0 = [gr.f[0], gr.f[1], gr.c[0], gr.c[1]]; o.uG1 = [gr.fr, gr.r, gr.mid, 0]; } else if (gr) { o.uGk = 1; o.uG0 = [gr.a[0], gr.a[1], gr.b[0], gr.b[1]]; o.uG1 = [0, 1, gr.mid, 0]; }
  inst('fill', f, o, [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0 + 4, y1 - y0 + 4, 0, 1, 0, 0, 0, 0, 0, 0]);
}
function drawVec(f, Mx, L, dr, a) {
  const ST = L.vec.strokes; if (!ST.length) return; const lens = ST.map(s => { const c = strokeLen(s); return c[c.length - 1] || .01; }), tot = lens.reduce((x, y) => x + y, 0) || 1; let budget = dr * tot;
  ST.forEach((s, i) => {
    let fr; if (L.vec.seq) { fr = clamp(budget / lens[i], 0, 1); budget -= lens[i]; } else fr = dr; if (fr <= 0) return; const p = s.p, n = p.length / 2, op = s.o != null && s.o < 1 ? Math.max(0, s.o) : 1;
    const T = op < 1 ? fb('V', f.w, f.h) : f, aa = op < 1 ? 1 : a, lk = { d: s.d, bt: s.bt }; if (op < 1) target(T, true);   // 투명도 = 칠 · 선을 한 장에 그린 뒤 그 장째 (겹친 곳이 진해지지 않게)
    if (s.f && s.z && n > 2) { const fa = clamp((fr - .8) / .2, 0, 1); if (fa > 0) fillPoly(T, Mx, strokePts(s), s.f, fa * aa, s.gr, s.rb, s.bo); }
    if (s.w > 0) {
      if (fr >= 1) caps(T, Mx, strokePts(s), s.z, s.w, s.c, aa, lk);
      else { const c = strokeLen(s), d = fr * c[c.length - 1], o = [p[0], p[1]];
        for (let j = 1; j < c.length; j++) { const jj = j % n, px = p[jj * 2], py = p[jj * 2 + 1]; if (c[j] <= d) o.push(px, py); else { const pj = j - 1, u = (d - c[j - 1]) / Math.max(1e-6, c[j] - c[j - 1]); o.push(lerp(p[pj * 2], px, u), lerp(p[pj * 2 + 1], py, u)); break; } }
        caps(T, Mx, o, false, s.w, s.c, aa, lk); }
    }
    if (op < 1) copy(T, f, { a: op * a }, 'over');
  });
}
function drawGrad(f, Mx, L, t, a) {
  const Gr = L.gr, w = Gr.w, h = Gr.h, an = Gr.ang * RAD, rt = rampTex(JSON.stringify(Gr.cols), u => rampAt(Gr.cols, u));
  const o = { uM: Mx, uR: R2(f), uT: { tex: rt.t }, uK: Gr.kind === 'radial' ? 1 : 0, uDir: [Math.cos(an), Math.sin(an)], uH: [w / 2, h / 2], uRR: (Math.abs(Math.cos(an)) * w + Math.abs(Math.sin(an)) * h) / 2, uRad: Math.max(w, h) / 2, uN: Gr.n ? 1 : 0, uOff: frac(Gr.n * t / SC.dur), uR0: Math.max(0, Math.min(Gr.r, w / 2, h / 2)) };
  inst('rbox', f, o, [0, 0, w + 4, h + 4, 0, a, 0, 0, 0, 0, 0, 0]);
}
function drawMorph(f, Mx, L, t, a) {
  if (!window.ShapeKit || !L.mp || L.mp.nodes.length < 1) return; const [A, B, k] = L.mp.nodes.length < 2 ? [L.mp.nodes[0], L.mp.nodes[0], 0] : mpAt(L, t), u = k / MPN;
  const fl = n => n.sh.fl || 'fill', fa = (1 - u) * (fl(A) !== 'line') + u * (fl(B) !== 'line'), la = (1 - u) * (fl(A) !== 'fill') + u * (fl(B) !== 'fill'), lc = n => n.sh.lc || mpDark(n.sh.c);
  const TA = fieldTex(A.sh), TB = fieldTex(B.sh), o = { uM: Mx, uR: R2(f), uA: { tex: TA.t }, uB: { tex: TB.t }, uU: u, uFa: fa * a, uLa: la * a, uLw: (A.sh.lw || 2) * (1 - u) + (B.sh.lw || 2) * u, uFc: col4(mpMix(A.sh.c, B.sh.c, u)), uLc: col4(mpMix(lc(A), lc(B), u)), uGk: 0, uMid: .5, uG0: [0, 0, 1, 0], uG1: [0, 1, 0, 0], uS0: [0, 0, 0, 1], uS1: [0, 0, 0, 1], uSm: [0, 0, 0, 1] };
  const gA = A.sh.gr, gB = B.sh.gr;
  if (gA || gB) { const Gr = (u < .5 ? gA : gB) || gA || gB, c2 = n => n.sh.gr ? (n.sh.gr.c2 || (n.sh.gr.pts ? n.sh.gr.pts[n.sh.gr.pts.length - 1].c : n.sh.c)) : n.sh.c, c1 = n => n.sh.gr && n.sh.gr.pts ? n.sh.gr.pts[0].c : n.sh.c, s0 = mpMix(c1(A), c1(B), u), s1 = mpMix(c2(A), c2(B), u);
    o.uS0 = col4(s0); o.uS1 = col4(s1); o.uSm = col4(mpMix(s0, s1, .5)); o.uMid = Math.min(.98, Math.max(.02, Gr.mid == null ? .5 : Gr.mid));
    if (Gr.k === 'rad') { const fr = Math.min(Gr.fr || 0, Gr.r * .9), d = [Gr.f[0] - Gr.c[0], Gr.f[1] - Gr.c[1]], l = Math.hypot(d[0], d[1]), mx = Math.max(0, Gr.r * .98 - fr), F = l > mx && l > 0 ? [Gr.c[0] + d[0] * mx / l, Gr.c[1] + d[1] * mx / l] : Gr.f; o.uGk = 2; o.uG0 = [F[0], F[1], Gr.c[0], Gr.c[1]]; o.uG1 = [fr, Math.max(Gr.r, fr + 1), 0, 0]; }
    else { const p0 = Gr.k === 'lin' ? Gr.a : Gr.pts[0].p, p1 = Gr.k === 'lin' ? Gr.b : Gr.pts[Gr.pts.length - 1].p; o.uGk = 1; o.uG0 = [p0[0], p0[1], p1[0], p1[1]]; } }
  inst('morph', f, o, [0, 0, FR * 2, FR * 2, 0, 1, 0, 0, 0, 0, 0, 0]);
}
function drawContent(f, Mx, L, P, a = 1) {
  switch (L.type) {
    case 'image': { const o = imgTex(L.img.src); if (o) quad(f, Mx, o.t, { x0: -L.img.w / 2, y0: -L.img.h / 2, x1: L.img.w / 2, y1: L.img.h / 2 }, a); break; }
    case 'text': { const q = Math.hypot(Mx[0], Mx[1]) * Math.max(1, Math.hypot(Mx[3], Mx[4]) / (Math.hypot(Mx[0], Mx[1]) || 1)), o = textTex(L, q); quad(f, Mx, o.t, { x0: -o.w / 2, y0: -o.h / 2, x1: o.w / 2, y1: o.h / 2 }, a); break; }
    case 'vector': drawVec(f, Mx, L, P ? P.dr : 1, a); break;
    case 'pixel': { const h = 80 * L.px.h / L.px.w; quad(f, Mx, gridTex(L.px).t, { x0: -80, y0: -h, x1: 80, y1: h }, a); break; }
    case 'cv': { const t = cvTex(L.cv.cv, L.cv.same || L.cv.up), q = L.cv.q; L.cv.up = true;
      if (L.mask && P && P.dr < 1) { const X = fb('X', f.w, f.h), Y = fb('Y', f.w, f.h); target(X, true); quad(X, Mx, t, q, a); target(Y, true); drawVec(Y, Mx, { vec: { strokes: L.mask, seq: true } }, P.dr, 1); copy(Y, X, null, 'in'); copy(X, f, null, 'over'); }   // ✍️ 길을 따라 드러나기
      else quad(f, Mx, t, q, a);
      if (L.pen) drawVec(f, Mx, { vec: { strokes: L.pen, seq: true } }, P ? P.dr : 1, a); break; }
    case 'grad': drawGrad(f, Mx, L, P ? P.t : 0, a); break;
    case 'morph': drawMorph(f, Mx, L, P ? P.t : 0, a); break;
    case 'brush': { const o = L.br.src ? imgTex(L.br.src, BRS) : null; if (o) quad(f, Mx, o.t, { x0: -BRS / 2, y0: -BRS / 2, x1: BRS / 2, y1: BRS / 2 }, a); break; }
  }
}

/* ════════ 5. ✨ 알갱이 ════════ */
function softTex(k) {   // 동그라미 · 별 · 하트 · 네모 · 비눗방울 (가장자리가 부드러운 흰 그림 한 장)
  return tex('soft' + k, () => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); if (k === 1) { x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.lineWidth = 12; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 25 : 54; x.lineTo(64 + Math.cos(a) * r, 68 + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); return { t: texOf(0, 0, null, { cv: c }) }; }
    const im = x.createImageData(n, n), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = (i + .5) / n * 2 - 1, Y = (j + .5) / n * 2 - 1, l = Math.hypot(X, Y); let m = 0;
      if (k === 0) m = ss(1, .6, l); else if (k === 2) { const a = X * 1.25, b = -Y * 1.25 + .15, q = a * a + b * b - 1; m = ss(.06, -.06, q * q * q - a * a * b * b * b); } else if (k === 3) m = ss(1, .85, Math.max(Math.abs(X), Math.abs(Y))); else m = Math.min(1, ss(1, .82, l) * (.25 + .75 * ss(.6, .86, l)) + ss(.3, .1, Math.hypot(X + .35, Y + .35)) * .8);
      const o = (j * n + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.round(m * 255); }
    x.putImageData(im, 0, 0); return { t: texOf(0, 0, null, { cv: c }) }; });
}
function drawFx(f, L, t) {
  const F = L.fx, ps = fxParticles(L, t); if (!ps.length) return; const Mx = V.M;
  if (F.trail > 0) { const rows = []; for (const q of ps) if (q.tr && q.tr.length) { const c = col4(q.c);
      if (F.trailK === 'line') { const w = Math.max(.8, 1.6 * q.z) / 2; let px = q.x, py = q.y; q.tr.forEach(p => { rows.push(px, py, p[0], p[1], w, clamp(q.a, 0, 1) * .8, 0, 0, c[0], c[1], c[2], 0); px = p[0]; py = p[1]; }); }
      else q.tr.forEach((p, i) => rows.push(p[0], p[1], p[0], p[1], Math.max(.8, 1.5 * q.z), clamp(q.a, 0, 1) * (1 - i / 7), 0, 0, c[0], c[1], c[2], 0)); }
    inst('cap', f, { uM: Mx, uR: R2(f), uPx: 1 / V.k }, rows); }
  if (F.shape === 'layer') {
    const src = F.srcL || SC.layers.find(l => l.id === F.src && l.type !== 'fx'); if (!src) return;
    if (F.srcL) {   // 🗂 내 모양 (💠 모양 레이어) = 가로로 칸을 나눠 · 사는 동안 차례로 · 알갱이마다 다르게
      const N = clamp(Math.round(F.fr || 1), 1, 4), B = cbox(src), bw = (B.x1 - B.x0) / N, m = Math.max(bw, B.y1 - B.y0) + 4, sc = 254 / m, gl = G.gl;
      for (let i = 0; i < N; i++) { const S3 = fb('src' + i, 256, 256), cw = Math.min(256, Math.ceil(bw * sc) + 2); target(S3, true); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(128 - cw / 2), 0, cw, 256);
        drawContent(S3, mul(mat(sc, 0, 0, sc, 128, 128), mat(1, 0, 0, 1, -(B.x0 + bw * (i + .5)), -(B.y0 + B.y1) / 2)), src, null); gl.disable(gl.SCISSOR_TEST);
        const rows = []; for (const q of ps) { if (q.a <= .005 || q.z <= .01) continue; const fi = F.fm ? Math.min(N - 1, Math.floor(q.h * N)) : Math.min(N - 1, Math.floor(frac(Math.min(q.u, .9999) * Math.max(1, F.fcyc)) * N)); if (fi !== i) continue; const s = q.z * 24, c = F.tint ? col4(q.c) : [0, 0, 0]; rows.push(q.x, q.y, s, s, q.r * RAD, clamp(q.a, 0, 1), 0, 0, c[0], c[1], c[2], 0); }
        inst('spr', f, { uM: Mx, uR: R2(f), uT: { tex: S3.t }, uMode: F.tint ? 1 : 0 }, rows); }
      return; }
    const S2 = fb('src', 256, 256); target(S2, true);
    const b = cbox(src), w = Math.ceil(b.x1 - b.x0) + 4, h = Math.ceil(b.y1 - b.y0) + 4, sc = Math.min(1, 254 / Math.max(w, h));
    drawContent(S2, mul(mat(sc, 0, 0, sc, 128, 128), mat(1, 0, 0, 1, -(b.x0 + b.x1) / 2, -(b.y0 + b.y1) / 2)), src, null);
    const rows = []; for (const q of ps) { if (q.a <= .005 || q.z <= .01) continue; const s = q.z * .35 * 256; rows.push(q.x, q.y, s, s, q.r * RAD, clamp(q.a, 0, 1), 0, 0, 0, 0, 0, 0); }
    inst('spr', f, { uM: Mx, uR: R2(f), uT: { tex: S2.t }, uMode: 0 }, rows); return;
  }
  if (F.shape === 'soft') { const rows = []; for (const q of ps) { if (q.a <= .005 || q.z <= .01) continue; const s = q.z * 24, c = col4(q.c); rows.push(q.x, q.y, s, s, q.r * RAD, clamp(q.a, 0, 1), 0, 0, c[0], c[1], c[2], 0); }   // ● 매끈한 모양 = 색 막대 색 그대로
    inst('spr', f, { uM: Mx, uR: R2(f), uT: { tex: softTex(F.soft).t }, uMode: 2 }, rows); return; }
  const nf = F.frames.length, TX = F.frames.map(gridTex); let fi0 = -1, rows = [];
  const flush = () => { if (rows.length) inst('spr', f, { uM: Mx, uR: R2(f), uT: { tex: TX[fi0].t }, uMode: F.tint ? 1 : 0 }, rows); rows = []; };
  for (const q of ps) {
    if (q.a <= .005 || q.z <= .01) continue; const fi = Math.min(nf - 1, Math.floor(frac(Math.min(q.u, .9999) * Math.max(1, F.fcyc)) * nf)), Gd = F.frames[fi];
    if (fi !== fi0) { flush(); fi0 = fi; } const c = F.tint ? col4(rampAt(F.cols, Math.min(15, Math.floor(q.u * 16)) / 15)) : [0, 0, 0];
    rows.push(q.x, q.y, Gd.w * 3 * q.z, Gd.h * 3 * q.z, q.r * RAD, clamp(q.a, 0, 1), 0, 0, c[0], c[1], c[2], 0);
  }
  flush();
}

/* ════════ 6. 🎨 겉모습 (판끼리 = 셰이더) ════════ */
function blurOf(src, s) {   // 흐림 = 크면 반씩 줄여서 (js/cvfilter.js 와 같은 셈)
  let cur = src, lv = 0, sx = 1, sy = 1;
  while (s > 5 && Math.min(cur.w, cur.h) > 16) { const a = cur, o = fb('h' + (lv++ % 2), Math.ceil(a.w / 2), Math.ceil(a.h / 2)); fsPass('half', o, { uS: { tex: a.t }, uD: [1 / a.w, 1 / a.h] }, null, true); sx *= a.w / 2 / o.w; sy *= a.h / 2 / o.h; cur = o; s = Math.sqrt(Math.max(.25, s * s / 4 - .19)); }
  const A = fb('bA', cur.w, cur.h), B = fb('bB', cur.w, cur.h);
  fsPass('blur', A, { uS: { tex: cur.t }, uR: R2(cur), uD: [1 / cur.w, 0], uSg: Math.max(.3, s) }, null, true);
  fsPass('blur', B, { uS: { tex: A.t }, uR: R2(cur), uD: [0, 1 / cur.h], uSg: Math.max(.3, s) }, null, true);
  B.m = [sx, sy]; return B;
}
const copy = (src, dst, o, blend) => fsPass('copy', dst, { uS: { tex: src.t }, uR: R2(dst), uOff: o && o.off || [0, 0], uM: src.m || [1, 1], uA: o && o.a != null ? o.a : 1 }, blend);
const tint = (src, dst, c, a) => fsPass('tint', dst, { uS: { tex: src.t }, uR: R2(src), uC: col4(c, a) }, null, true);
const BLM = { 'source-over': 0, screen: 1, multiply: 2, overlay: 3, lighter: 4, 'soft-light': 5, difference: 6, 'source-atop': 7, color: 8, 'destination-over': 9, 'destination-out': 10, max: 11 };
const ID3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], satM = s => [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s];
const hueM = d => { const a = d * RAD, c = Math.cos(a), s = Math.sin(a); return [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]; };
const c3 = m => m ? [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]] : ID3;
function comp(src, dstName, outName, mode, a, flt) {   // 섞기 (아래 판 dst 위에) → out 과 dst 를 바꿔요
  const d = G.F[dstName], o = fb(outName, d.w, d.h); flt = flt || {};
  fsPass('comp', o, { uS: { tex: src.t }, uD: { tex: d.t }, uR: R2(d), uM: src.m || [1, 1], uMode: BLM[mode] != null ? BLM[mode] : 0, uA: clamp(a, 0, 1), uBr: flt.br == null ? 1 : flt.br / 100, uSa: c3(flt.sa == null || flt.sa === 100 ? null : satM(flt.sa / 100)), uHu: c3(flt.hu ? hueM(flt.hu) : null) }, null, true);
  swapFb(dstName, outName);
}
function warp(name, e, t, k, bb) {
  if (!e.amp || !e.prof || e.prof.every(v => !v)) return; const c = G.F[name], o = fb('w', c.w, c.h); let ph = t / SC.dur; if (e.steps > 0) { const q = Math.floor(ph * e.steps); ph = e.jit ? hash(q, 91) : q / e.steps; }
  const Y = e.dir === 'y', y0 = (Y ? bb.x0 * k + V.ox : bb.y0 * k + V.oy), len = Math.max(8, (Y ? bb.x1 - bb.x0 : bb.y1 - bb.y0) * k), pr = new Float32Array(MYN); for (let i = 0; i < MYN; i++) pr[i] = e.prof[i] || 0;
  fsPass('warp', o, { uS: { tex: c.t }, uR: R2(c), uP: pr, uAmp: e.amp * k, uY0: y0, uLen: len, uRep: e.rep, uPh: e.n * ph, uSt: Math.max(1, Math.round(2 * k)), uY: Y ? 1 : 0 }, null, true); swapFb(name, 'w');
}
function surf(name, e, t, k, bb) {   // 🎨 내 표면
  const D = SC.dur, ph = t / D, sc = e.tile && e.lay === 'scatter', glob = sc ? 1 : curveAt(e.op, frac(ph)), lit = e.lt && e.lt.on; if (glob <= .002 && !lit) return;
  const c = G.F[name], U = fb('U', c.w, c.h), w = bb.x1 - bb.x0, h = bb.y1 - bb.y0, cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, R = Math.hypot(w, h) / 2 + 4, a = e.ang * RAD, ca = Math.cos(a), sa = Math.sin(a);
  const st = e.cols.slice().sort((p, q) => p.p - q.p), col = u => e.hard ? st[Math.min(st.length - 1, Math.floor(clamp(u, 0, .9999) * st.length))].c : rampAt(st, u), rp = rampTex(JSON.stringify([st, !!e.hard]), col), bw = Math.max(4, e.bw);
  const o = { uR: R2(c), uK: k, uOx: V.ox, uOy: V.oy, uRp: { tex: rp.t }, uC: [cx, cy], uAng: a, uRR: R, uBw: bw, uOff: e.n * ph * bw, uOne: e.one ? 1 : 0, uTile: 0, uRib: 0, uTO: [0, 0], uTS: [1, 1], uP: 0 };
  if (e.one) { const ext = Math.abs(ca) * w + Math.abs(sa) * h; o.uP = e.n ? -R - bw / 2 + (2 * R + bw) * frac(e.n * ph) : ((e.pos != null ? e.pos : .5) - .5) * ext; }
  target(U, true);
  if (!e.tile) { if (e.cm !== 'off') { o.uRib = 1; fsPass('surf', U, o, null, true); } }
  else { const tt = gridTex(e.tile).t, s = Math.max(4, e.ts), th = s * e.tile.h / e.tile.w, nx = Math.round(e.n * ca), ny = Math.round(e.n * sa); o.uRib = e.cm === 'rib' ? 1 : 0;
    if (sc) { const rows = []; for (let i = 0; i < e.cnt; i++) { const al = curveAt(e.op, frac(ph + hash(e.seed, i + 77))); if (al <= .01) continue; const z = .6 + .8 * hash(e.seed + 2, i);
        rows.push(bb.x0 + frac(hash(e.seed, i) + nx * ph) * w, bb.y0 + frac(hash(e.seed + 1, i) + ny * ph) * h, s * z, th * z, 0, al, 0, 0, 0, 0, 0, 0); }
      const U2 = fb('U2', c.w, c.h); target(U2, true); inst('spr', U2, { uM: V.M, uR: R2(U2), uT: { tex: tt }, uMode: 0 }, rows); o.uTile = 2; o.uT = { tex: U2.t }; }
    else { o.uTile = 1; o.uTl = { tex: tex('rep' + JSON.stringify(e.tile), () => ({ t: texOf(0, 0, null, { cv: gridCv(e.tile), near: true, rep: true }) })).t }; o.uTO = [bb.x0 + frac(nx * ph) * s, bb.y0 + frac(ny * ph) * th]; o.uTS = [s, th]; }
    fsPass('surf', U, o, null, true); }
  if (lit) { const L2 = e.lt, i = Math.floor(frac(ph) * MYN), fx = L2.pth ? L2.pth.x[i] : L2.x, fy = L2.pth ? L2.pth.y[i] : L2.y;
    fsPass('lite', U, { uK: k, uOx: V.ox, uOy: V.oy, uL: [bb.x0 + fx * w, bb.y0 + fy * h], uC: col4(L2.c), uRad: Math.max(4, L2.r * Math.max(w, h)), uSoft: clamp(1 - L2.soft / 100, 0, .98), uRot: (L2.rot || 0) * RAD, uSx: L2.sx || 1 }, 'over'); }
  if (e.bl > 0) { const b = blurOf(U, e.bl * k); copy(b, fb('U3', c.w, c.h), null, null); swapFb('U', 'U3'); }
  if (e.wv && e.wv.on) warp('U', e.wv, t, k, bb);
  const U4 = G.F.U;
  if (e.edge > 0) { const b = blurOf(c, e.edge * k); copy(b, U4, null, 'out'); }
  copy(c, U4, null, 'in');
  comp(U4, name, 'w', e.mode || 'source-atop', e.a / 100 * glob);
}
function finishLook(name, L, k, P) {
  const lk = L.look, o = lk.outline, sh = lk.shadow, g = lk.glow;
  if (o.on && o.w > 0) { const c = G.F[name], r = o.w * k; fsPass('ring', fb('w', c.w, c.h), { uS: { tex: c.t }, uR: R2(c), uC: col4(o.c), uRad: r, uN: Math.max(12, Math.round(r * 2.4)) }, null, true); swapFb(name, 'w'); }
  const c = G.F[name], ga = g.on ? g.a / 100 * (P ? P.gl : 100) / 100 : 0, TA = g.on && g.add ? fb('TA', c.w, c.h) : null; if (TA) tint(c, TA, g.c, 1);
  if (sh.on || g.on) { const B = fb('w', c.w, c.h), T = fb('T', c.w, c.h); target(B, true);
    if (sh.on) { tint(c, T, sh.c, sh.a / 100); copy(blurOf(T, sh.b * k), B, { off: [sh.x * k, sh.y * k] }, 'over'); }
    if (g.on) { tint(c, T, g.c, Math.min(1, ga)); let b = blurOf(T, g.b * k); copy(b, B, null, 'over'); if (ga > 1) copy(b, B, { a: Math.min(1, ga - 1) }, 'over'); b = blurOf(T, g.b * k * .45); copy(b, B, null, 'over'); }
    copy(c, B, null, 'over'); swapFb(name, 'w'); }
  if (TA) copy(blurOf(TA, g.b * k * .6), G.F[name], { a: clamp(ga, 0, 1.6) * .35 }, 'add');
}

/* ════════ 7. 한 층 · 한 장면 ════════ */
function renderLayer(name, L, t) {
  const k = V.k, f = fb(name, V.w, V.h), P = pose(L, t), sc = L.scat, many = scMany(L); target(f, true);
  if (L.type === 'fx') { if (P.o <= 0) return null; drawFx(f, L, t); }
  else { if (t < L.t0 - 1e-6 || t > L.t1 + 1e-6) return null;
    if (many) { const D = SC.dur, n = Math.round(clamp(keyVal(L, 'sn', t), 1, 60)), sw = keyVal(L, 'sw', t), shh = keyVal(L, 'sh', t), ph = clamp(keyVal(L, 'sp', t), 0, 100) / 100;   // 🎬 여러 개로 제각각 = 개수 · 퍼진 너비 · 높이 · 박자 차이 (◆ 키프레임 · 크기 · 기울기 섞기 = 💠 모양 패턴)
      for (let i = 0; i < n; i++) { const Pi = ph > 0 ? pose(L, (((t + hash(sc.seed, i + 50) * D * ph) % D) + D) % D) : P; if (Pi.o <= 0 || Pi.s <= 0) continue;
        const dx = (hash(sc.seed, i) - .5) * sw, dy = (hash(sc.seed + 1, i) - .5) * shh, fz = lerp(sc.s0 != null ? sc.s0 : 100, sc.s1 != null ? sc.s1 : 100, hash(sc.seed + 2, i)) / 100, rr = (hash(sc.seed + 3, i) - .5) * 2 * (sc.rot || 0);
        drawContent(f, mul(V.M, trs(Pi.x + dx, Pi.y + dy, (Pi.r + rr) * RAD, Pi.s * Pi.sx * fz, Pi.s * Pi.sy * fz)), L, Pi, clamp(Pi.o, 0, 1)); }
      P.o = 1; }
    else { if (P.o <= 0 || P.s <= 0) return null; drawContent(f, mul(V.M, trs(P.x, P.y, P.r * RAD, P.s * P.sx, P.s * P.sy)), L, P); } }
  const bb = L.type === 'fx' || many ? { x0: 0, y0: 0, x1: W, y1: W } : bbOf(L, P);
  for (const e of L.look.fx) if (!e.off) { if (e.k === 'warp') warp(name, e, t, k, bb); else if (e.k === 'my') surf(name, e, t, k, bb); }
  finishLook(name, L, k, P);
  if (P.px >= 2) { const c = G.F[name]; fsPass('pix', fb('w', c.w, c.h), { uS: { tex: c.t }, uR: R2(c), uN: [Math.max(1, Math.round(c.w / (P.px * k))), Math.max(1, Math.round(c.h / (P.px * k)))] }, null, true); swapFb(name, 'w'); }
  return P;
}
function renderScene(P, t, w, h, k, ox, oy) {   // 모션 하나 → 판 S 위에 (S 는 부르는 쪽이 비워요)
  V = { w, h, k, ox, oy, M: mat(k, 0, 0, k, ox, oy) }; SC = P; let base = false;
  const keep = M.cur; M.cur = keep && keep.P === P ? keep : { P };   // 모션 칸에서 그리는 중 = 칸 상태 그대로 (녹화 중 손 위치)
  try { for (const L of P.layers) {
    if (!L.vis) { if (!L.clip) base = false; continue; }
    const Q = renderLayer('L', L, t);
    if (L.clip) { if (!Q || !base) continue; copy(G.F.B, G.F.L, null, 'in'); }
    else if (!Q) { base = false; continue; }
    const fl = { bl: Q.bl * k, br: Q.br, sa: Q.sa, hu: Q.hu }, src = fl.bl > 0 ? blurOf(G.F.L, fl.bl) : G.F.L;
    comp(src, 'S', 'w', L.look.blend || 'source-over', Q.o, fl);
    if (!L.clip) { swapFb('L', 'B'); base = true; }
  } } finally { M.cur = keep; }
}
const show = (w, h) => { const cv = G.cv; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } fsPass('show', null, { uS: { tex: G.F.S.t }, uR: [w, h] }, null, true); return cv; };

/* ════════ 8. 📔 스티커 = <svg data-gm="레시피"> (모션 자료 그대로 · js/fxlive.js 가 다이어리 위에서 움직여요) ════════
   레시피 = { v, W, H 종이, E 칼선 { r, c }, L: [ { m: 모션 } | { i: 그림 주소, tr: [x, y, w, h] 종이 자리 } ] (레이어 차례) } · 모션 세상 512 = 종이 긴 쪽 (가운데 맞춤)
   🛡 받을 때 걸러요 : 그림 주소 = data:image 만 · 💠 모양 부품 = 아는 것만 · 개수 · 크기 한도 (오래 걸리는 값 막기) · 글자 = 그림으로만 그려요 */
const num = (v, a, b, d) => { v = +v; return isFinite(v) ? clamp(v, a, b) : d; }, hex = v => typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v);
const okSrc = v => typeof v === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const grid = g => !!(g && g.w > 0 && g.h > 0 && g.w <= 96 && g.h <= 96 && Array.isArray(g.d) && g.d.length === g.w * g.h && g.d.every(v => !v || hex(v)));
function cleanSh(sh) { const K = window.ShapeKit; if (!sh || typeof sh !== 'object' || !K) return null; const o = JSON.parse(JSON.stringify(sh)); o.steps = (Array.isArray(o.steps) ? o.steps : []).slice(0, 60).filter(q => q && typeof q.t === 'string' && K.P[q.t] && q.t !== 'use'); if (!hex(o.c)) o.c = '#ff8fc2'; return o; }
function clean(P0) {   // 모션 자료 → 걸러진 것 (안 되면 null)
  let P; try { P = typeof P0 === 'string' ? JSON.parse(P0) : JSON.parse(JSON.stringify(P0)); } catch (e) { return null; }
  if (!P || !Array.isArray(P.layers)) return null; P.dur = num(P.dur, .1, 10, 2); P.loop = P.loop !== false; P.layers = P.layers.slice(0, 24);
  for (const L of P.layers) {
    if (!L || typeof L !== 'object') return null; L.t0 = num(L.t0, -1, 20, 0); L.t1 = num(L.t1, -1, 20, P.dur); if (!L.look || !L.move || !L.keys) return null;
    const lk = L.look; ['outline', 'shadow', 'glow'].forEach(k => { lk[k] = lk[k] || { on: false }; }); lk.outline.w = num(lk.outline.w, 0, 40, 0); lk.shadow.b = num(lk.shadow.b, 0, 80, 0); lk.glow.b = num(lk.glow.b, 0, 80, 0); lk.fx = (Array.isArray(lk.fx) ? lk.fx : []).slice(0, 8);
    lk.fx.forEach(e => { e.bl = num(e.bl, 0, 60, 0); e.edge = num(e.edge, 0, 60, 0); e.cnt = num(e.cnt, 0, 300, 0); e.ts = num(e.ts, 1, 400, 20); e.bw = num(e.bw, 1, 2000, 120); if (e.tile && !grid(e.tile)) e.tile = null; if (!Array.isArray(e.cols) || !e.cols.length) e.cols = [{ p: 0, c: '#ffffff' }]; if (!Array.isArray(e.op) || !e.op.length) e.op = [1]; });
    if (L.scat) { L.scat.n = num(L.scat.n, 1, 60, 1); L.scat.w = num(L.scat.w, 0, 600, 320); L.scat.h = num(L.scat.h, 0, 600, 220); L.scat.ph = num(L.scat.ph, 0, 100, 100); }
    for (const p in L.keys) { if (!Array.isArray(L.keys[p])) return null; L.keys[p] = L.keys[p].slice(0, 200); if (p === 'bl') L.keys[p].forEach(q => { q.v = num(q.v, 0, 60, 0); }); if (p === 'px') L.keys[p].forEach(q => { q.v = num(q.v, 0, 64, 0); }); }
    switch (L.type) {
      case 'image': if (!L.img || !okSrc(L.img.src)) L.img = { src: '', w: 1, h: 1 }; break;
      case 'brush': if (!L.br || !okSrc(L.br.src)) L.br = { src: '' }; break;
      case 'text': if (!L.txt) return null; L.txt.s = String(L.txt.s || '').slice(0, 300); L.txt.size = num(L.txt.size, 4, 400, 40); if (!hex(L.txt.c)) L.txt.c = '#ffffff'; break;
      case 'vector': { if (!L.vec || !Array.isArray(L.vec.strokes)) return null; let n = 0; L.vec.strokes = L.vec.strokes.slice(0, 80).filter(s => s && Array.isArray(s.p) && (n += s.p.length) < 40000); L.vec.strokes.forEach(s => { s.p = s.p.map(v => num(v, -1e4, 1e4, 0)); s.w = num(s.w, 0, 200, 4); if (s.o != null) s.o = num(s.o, 0, 1, 1); if (s.rb) { s.rb = Array.isArray(s.rb) ? s.rb.slice(0, 64).filter(Array.isArray).map(q => [num(q[0], 1, 4e4, 1) | 0, num(q[1], 0, 15, 0) | 0]) : null; s.bo = BOP[s.bo] ? s.bo : 'union'; if (!s.rb || !s.rb.length) { delete s.rb; delete s.bo; } } else delete s.bo; if (s.gr) { const g = s.gr, P2 = v => Array.isArray(v) && v.length === 2 ? v.map(q => num(q, -1e4, 1e4, 0)) : [0, 0]; s.gr = hex(g.c2) ? (g.k === 'rad' ? { k: 'rad', c2: g.c2, mid: num(g.mid, .02, .98, .5), f: P2(g.f), c: P2(g.c), fr: num(g.fr, 0, 1e4, 0), r: num(g.r, .1, 1e4, 10) } : { k: 'lin', c2: g.c2, mid: num(g.mid, .02, .98, .5), a: P2(g.a), b: P2(g.b) }) : null; } }); break; }
      case 'grad': if (!L.gr || !Array.isArray(L.gr.cols) || !L.gr.cols.length) return null; L.gr.w = num(L.gr.w, 1, 4000, 100); L.gr.h = num(L.gr.h, 1, 4000, 100); break;
      case 'morph': if (!L.mp || !Array.isArray(L.mp.nodes)) return null; L.mp.nodes = L.mp.nodes.slice(0, 12).map(n => ({ n: '', sh: cleanSh(n && n.sh) })).filter(n => n.sh); break;
      case 'fx': { const F = L.fx; if (!F || !Array.isArray(F.frames)) return null; F.frames = F.frames.slice(0, 8); if (!F.frames.every(grid) && F.shape !== 'layer') return null; F.rate = num(F.rate, 0, 200, 10); F.burst = num(F.burst, 0, 400, 0); F.life = num(F.life, .05, 10, 1); F.trail = num(F.trail, 0, 3, 0); if (F.paint && !Array.isArray(F.paint)) F.paint = []; break; }
      default: return null;
    }
  }
  return P;
}
function parse(u) {   // <svg data-gm="…"> → { vb, w, h, W, H, E, L } · 틀리면 null
  const t = decodeURIComponent(String(u).slice(String(u).indexOf(',') + 1)), root = t.slice(0, t.indexOf('>') + 1), A = k => (new RegExp(`\\s${k}="([^"]*)"`).exec(root) || [])[1];
  const vb = String(A('viewBox') || '').trim().split(/\s+/).map(Number), w = +A('width'), h = +A('height'); if (vb.length !== 4 || vb.some(v => !isFinite(v)) || !(w > 0 && h > 0) || !(vb[2] > 0 && vb[3] > 0)) return null;
  let J; try { J = JSON.parse(String(A('data-gm') || '').replace(/`/g, '"')); } catch (e) { return null; } if (!J || !Array.isArray(J.L)) return null;
  const L = []; for (const o of J.L.slice(0, 12)) { if (o && o.m) { const P = clean(o.m); if (!P) return null; L.push({ P }); } else if (o && okSrc(o.i) && Array.isArray(o.tr) && o.tr.length === 4 && o.tr.every(isFinite)) L.push({ href: o.i, tr: o.tr.map(Number) }); else return null; }
  if (!L.some(o => o.P)) return null; const E = J.E && +J.E.r > 0 ? { r: Math.min(60, +J.E.r), c: hex(J.E.c) ? J.E.c : '#ffffff' } : null;
  return { vb, w: Math.min(4096, Math.round(w)), h: Math.min(4096, Math.round(h)), W: num(J.W, 1, 8000, 900), H: num(J.H, 1, 8000, 1269), E, L };
}
function need(x) {   // 그림 · 글꼴이 올 때까지 (처음 한 번)
  const L = []; x.L.forEach(o => { if (o.href) L.push(o.href); else o.P.layers.forEach(l => { if (l.type === 'image' && l.img.src) L.push(l.img.src); if (l.type === 'brush' && l.br.src) L.push(l.br.src); }); });
  const F = []; x.L.forEach(o => o.P && o.P.layers.forEach(l => { if (l.type === 'text' && document.fonts) F.push(document.fonts.load(tfont(l), l.txt.s).catch(() => null)); }));
  if (!gl0()) return Promise.resolve(false);
  return Promise.all(L.map(s => new Promise(ok => { const o = IMG.get(s); if (o && o.t) return ok(); const was = GlMotion.onReady; imgTex(s, x.L.some(q => q.P && q.P.layers.some(l => l.type === 'brush' && l.br.src === s)) ? BRS : 0); const iv = setInterval(() => { const q = IMG.get(s); if (q && q.t) { clearInterval(iv); ok(); } }, 30); setTimeout(() => { clearInterval(iv); ok(); }, 4000); })).concat(F)).then(() => true);
}
function paint(x, t, w, h) {   // 그 순간 → 그림판 (w × h) · t = 초 (모션마다 제 길이로 돌아요)
  const g = gl0(); if (!g) return null; const s = w / x.vb[2], k0 = 512 / Math.max(x.W, x.H); target(fb('S', w, h), true);
  for (const o of x.L) {
    if (o.P) { const kk = s / k0, D = o.P.dur, tt = o.P.loop === false ? Math.min(t, D) : ((t % D) + D) % D; renderScene(o.P, tt, w, h, kk, (x.W / 2 - 256 / k0 - x.vb[0]) * s, (x.H / 2 - 256 / k0 - x.vb[1]) * s); }
    else { const q = imgTex(o.href); if (q) quad(G.F.S, mat(s, 0, 0, s, -x.vb[0] * s, -x.vb[1] * s), q.t, { x0: o.tr[0], y0: o.tr[1], x1: o.tr[0] + o.tr[2], y1: o.tr[1] + o.tr[3] }, 1); }
  }
  if (x.E) { const S = G.F.S, r = x.E.r * s; fsPass('ring', fb('w', w, h), { uS: { tex: S.t }, uR: [w, h], uC: col4(x.E.c), uRad: r, uN: clamp(Math.round(r * 2.4), 12, 96) }, null, true); swapFb('S', 'w'); }
  return show(w, h);
}
const GlMotion = {
  ok() { return !!gl0(); },
  render(p, t, size, ws, cx, cy) {   // js/motion.js moApp.render 와 같은 뜻 (ws = 가운데 몇 칸만 · cx · cy = 그 자리를 가운데로)
    let P = null; try { P = typeof p === 'string' ? (p ? JSON.parse(p) : null) : p; } catch (e) { }
    const g = gl0(); if (!g) return null; target(fb('S', size, size), true);
    if (P && P.layers && P.layers.length) { const w = ws || W, k = size / w, X = cx != null ? cx : W / 2, Y = cy != null ? cy : W / 2; renderScene(P, t == null ? P.dur * .5 : t, size, size, k, size / 2 - X * k, size / 2 - Y * k); }
    return show(size, size);
  },
  scene(P, t, w, h, k, ox, oy) { const g = gl0(); if (!g) return null; target(fb('S', w, h), true); renderScene(P, t, w, h, k, ox, oy); return show(w, h); },   // 🪄 필터 (js/stackmo.js) = 층들을 그 자리 · 그 크기로
  draw(ctx, p, t, size, ws, cx, cy) { const c = GlMotion.render(p, t, size, ws, cx, cy); if (c) ctx.drawImage(c, 0, 0); return !!c; },
  alphaAt(P, L, t, size, x, y) {   // 👆 고르기 = 그 층만 그려서 (x, y) 둘레 9칸 진하기 (0 ~ 255)
    const g = gl0(); if (!g) return 0; const k = size / W, keep = M.cur; V = { w: size, h: size, k, ox: 0, oy: 0, M: mat(k, 0, 0, k, 0, 0) }; SC = P; M.cur = keep && keep.P === P ? keep : { P };
    try { if (!renderLayer('L', L, t)) return 0; } finally { M.cur = keep; }
    const gl = g.gl, px = clamp(Math.round(x * k) - 4, 0, size - 9), py = clamp(Math.round(y * k) - 4, 0, size - 9), d = new Uint8Array(9 * 9 * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, G.F.L.f); gl.readPixels(px, py, 9, 9, gl.RGBA, gl.UNSIGNED_BYTE, d); let m = 0; for (let i = 3; i < d.length; i += 4) m = Math.max(m, d[i]); return m;
  },
  box: L => cbox(L),   // 층 내용 상자 (모션 칸 손잡이 · 모핑 = 마디 거리로 잰 것)
  clean, parse, need, paint,
  dur: x => Math.max(...x.L.filter(o => o.P).map(o => o.P.dur)),
  onReady: null,
};
window.GlMotion = GlMotion;
})();
