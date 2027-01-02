/* 말랑달콤 다이어리 - js/roomref.js
   🪞 반사 : 물건이 책상과 다른 물건에 은은하게 비쳐요 (도련 01-02 시안 208 ~ 213)
   쓰는 부품 : 없음
   - 늘 보여요 = 커튼 · 창문이 닫힌 평소 책상에서도, 방 불을 꺼도 · 비친 것만 얇은 그림판 (.rd-rf) 에 그려 책상 위에 얹어요 (소품 · 벽지 그림은 그대로)
   - 세 가지 = 책상에 비치기 · 물건끼리 비치기 (유리문 = 바로 앞에 있는 것만 · 좌우 그대로 · 시안 215 / 꽃병 · 캔들 · 가구 윗면) · 둘레 물건의 색이 물들기 (세기 = KA)
   - 소품의 겉모양 · 깊이 · 재질 = js/roomdark.js 가 만든 것 그대로 (G.fb) · 어디가 비치나 (fmir · fgi) 는 소품이 바뀔 때만 한 번 계산해 둬요
   - 평소 책상 = 바뀔 때 한 장만 그리고 쉬어요 · 불 끈 방 · 창문 빛 = 지금 빛을 읽어 와 (LT 어둠 · ST 반짝임) 가끔 다시 그려요 */
(function () {
    const KA = [.22, .38, .42];                                               // 책상 · 물건끼리 · 색 물들기
    const HD = '#version 300 es\nprecision highp float;in vec2 v;', COM = `uniform sampler2D N,M;uniform vec4 rg;vec2 wl(vec2 u){return rg.xy+u*rg.zw;}vec2 uv(vec2 w){return (w-rg.xy)/rg.zw;}
ivec2 px(vec2 u){ivec2 s=textureSize(N,0);return clamp(ivec2(u*vec2(s)),ivec2(0),s-1);}float oid(vec2 u){return floor(texelFetch(N,px(u),0).a*255.+.5);}
bool tbl(vec2 u){vec4 n=texelFetch(N,px(u),0);return n.g*255.<26.;}`;
    const FS = {
        /* 색 한 장 : 벽 · 책상 = 고른 벽지 · 책상판의 색 · 소품 = 그림 그대로 */
        fbg: HD + 'out vec4 o;uniform vec4 rg;uniform vec2 ln;uniform vec3 cw,ct;void main(){float y=rg.y+v.y*rg.w;o=vec4(y<ln.x?cw:y<ln.y?ct:ct*.9,1.);}',
        fcol: HD + 'out vec4 o;uniform sampler2D t;void main(){o=texture(t,v);}',
        /* 🪞 어디가 비치나 : a 비친 자리 (16비트 x · y) · b [세기, 흐림, 책상 1 / 물건 0] · BX = 소품마다 네모 [왼 · 오른 / 위 · 아래] */
        fmir: HD + COM + `layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform sampler2D BX;uniform float fine;
vec4 box(float i){vec4 p=texelFetch(BX,ivec2(int(i),0),0)*255.,q=texelFetch(BX,ivec2(int(i),1),0)*255.;return vec4(p.x*256.+p.y,p.z*256.+p.w,q.x*256.+q.y,q.z*256.+q.w)*.25-4096.;}
vec2 scr(vec3 p){return uv(vec2(p.x,p.y+min(200.,max(0.,p.z*.5))));}float sh(vec2 u){return texelFetch(M,px(u),0).b;}
void main(){vec2 u=v,h=vec2(0.),W0=wl(u);vec4 m4=texelFetch(M,px(u),0),n4=texelFetch(N,px(u),0);vec3 m=m4.rgb,P=vec3(W0.x,W0.y-m.g*255.,m.r*600.);vec2 q=(n4.rg*255.-128.)/127.;vec3 n=vec3(q,sqrt(max(.04,1.-dot(q,q))));float s=m.b,w=0.,bl=0.,tb=0.,id=oid(u);
 if(n.y<-.8){tb=1.;                                                   /* 책상 : 눈길이 튕겨 뒤쪽 위로 올라가다 만나는 물건 */
  vec3 I=normalize(vec3((P.x-960.)*.16,400.,-900.)),D=vec3(I.x,-I.y,I.z);float pz=P.z,st=fine>.5?2.3:6.9;
  for(int i=0;i<300;i++){float t=1.5+float(i)*st;if(t>690.)break;vec3 c=P+D*t;if(c.z<4.)break;vec2 k=scr(c);if(k.x<0.||k.x>1.||k.y<0.)break;float o=oid(k);if(o>.5&&!tbl(k)){float z=texelFetch(M,px(k),0).r*600.,d=z-c.z;if(d>=-3.&&d<pz-c.z+7.){h=k;w=exp(-t/330.)*smoothstep(0.,1.,1.-t/760.);bl=.9+t*.0105;break;}}pz=c.z;}
  w*=s>.3?1.:.34;}
 else if(id>.5&&n4.b<.3&&m4.a>.5&&s>.2){vec4 B=box(id);float Wd=B.y-B.x,fl=1.-smoothstep(.10,.24,abs(n.x));      /* 물건 : 둥근 것 = 둘레가 휘어서 비쳐요 */
  float Rx=2.*n.x*n.z,Rz=max(2.*n.z*n.z-1.,.10),cx=P.x+(Rx/Rz)*(70.+Wd*.55);vec2 k=uv(vec2(cx,W0.y+n.y*130.+6.));float far=0.;
  if(fl>.5){k=vec2(-1.);vec3 D=vec3((P.x-960.)*.25,360.,900.)/900.;float pz=P.z,st=fine>.5?2.:5.;      /* 납작한 면 = 우리를 보는 거울 : 눈길이 튕겨 앞으로 나오다 만나는 것만 (옆에 있는 것은 안 비쳐요 · 좌우도 안 뒤집혀요) */
   for(int i=1;i<220;i++){float t=6.+float(i)*st;if(t>400.)break;vec3 c=P+D*t;vec2 e=scr(c);if(e.x<0.||e.x>1.||e.y>1.)break;float o=oid(e);if(o>.5&&o!=id&&!tbl(e)){float z=texelFetch(M,px(e),0).r*600.;if(c.z>=z-3.&&pz<=z+5.){k=e;far=t;break;}}pz=c.z;}}
  float f=pow(1.-n.z,1.05);w=s*s*mix(.17+2.1*f,s>.96?1.05:.2,fl);w*=smoothstep(.20,.46,n.z);for(int i=0;i<4;i++){vec2 e=vec2(i<2?float(i*2-1):0.,i<2?0.:float(i*2-5))*3.2/rg.zw;if(oid(u+e)!=id)w*=.45;}
  if(s>.96){vec2 e=vec2(24.);for(int i=1;i<12;i++){float d=float(i)*2.;if(e.x>23.&&(sh(u+vec2(d/rg.z,0.))<.96||sh(u-vec2(d/rg.z,0.))<.96))e.x=d;if(e.y>23.&&(sh(u+vec2(0.,d/rg.w))<.96||sh(u-vec2(0.,d/rg.w))<.96))e.y=d;}w*=smoothstep(24.,20.,length(24.-e))*smoothstep(0.,5.,min(e.x,e.y));}
  if(k.x<.002||k.x>.998||k.y>.998)w=0.;else{h=clamp(k,.002,.998);float o=oid(h);if(o==id)w=0.;else if(o<.5)w*=.42;if(fl>.5)w*=exp(-far/520.);bl=far*.004+mix(4.6,s>.96?.7:1.5,smoothstep(.3,.95,s))+(1.-fl)*.4;}
  /* 가구 · 소품 윗면 = 바로 위에 놓인 것이 거꾸로 */
  for(int i=1;i<20;i++){float d=float(i)*1.6;vec2 e=u-vec2(0.,d/rg.w);if(e.y<0.)break;float o=oid(e);if(o==id)continue;if(o>.5&&box(o).w<B.z+60.){float x=.62*exp(-d/15.)*smoothstep(.15,.45,s);if(x>w){w=x;h=u-vec2(0.,d*2.3/rg.w);bl=1.1+d*.05;}}break;}}
 vec2 g=clamp(h,0.,1.)*65535.,hi=floor(g/256.);a=vec4(hi/255.,(g-hi*256.)/255.);b=vec4(w,bl/8.,tb,1.);}`,
        /* 🎨 둘레 물건의 색이 얼마나 와 닿나 */
        fgi: HD + COM + `out vec4 o;uniform sampler2D A;void main(){vec2 u=v,W0=wl(u);vec4 n4=texelFetch(N,px(u),0);vec3 m=texelFetch(M,px(u),0).rgb,P=vec3(W0.x,W0.y-m.g*255.,m.r*600.);vec2 q=(n4.rg*255.-128.)/127.;vec3 n=vec3(q,sqrt(max(.04,1.-dot(q,q)))),C=vec3(0.);float id=oid(u),W=0.;
 for(int i=0;i<160;i++){float f=(float(i)+.5)/160.,r=5.+f*f*175.,t=float(i)*2.39996;vec2 k=u+vec2(cos(t),sin(t)*.9)*r/rg.zw;if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)continue;float o=oid(k);if(o==id||o<.5||tbl(k))continue;vec3 c=texelFetch(M,px(k),0).rgb;vec2 w1=wl(k);vec3 Q=vec3(w1.x,w1.y-c.g*255.,c.r*600.),d=Q-P;float L=length(d);d/=max(L,1.);float e=clamp(dot(n,d)*1.1+.18,0.,1.)*f/(1.+L*L/5200.);vec3 l=texture(A,k).rgb;l*=l;float g=dot(l,vec3(.3,.5,.2));C+=max(l/max(g,.04),0.)*e;W+=e;}
 C/=max(W,.0001);o=vec4(clamp(C*.33,0.,1.),clamp(W/16.,0.,1.));}`,
        fgib: HD + COM + `out vec4 o;uniform sampler2D T;uniform vec2 d1;void main(){float id=oid(v),W=0.;o=vec4(0.);for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec2 d=vec2(x,y);float k=exp(-dot(d,d)/7.)*(oid(clamp(v+d*d1,0.,1.))==id?1.:.02);o+=texture(T,v+d*d1)*k;W+=k;}o/=W;}`,
        /* 지금 보이는 모습 = 색 × 어둠 + 반짝임 */
        flit: HD + 'out vec4 o;uniform sampler2D K,LT,ST;void main(){vec2 s=vec2(v.x,1.-v.y);vec3 c=texture(K,v).rgb*texture(LT,s).rgb;o=vec4(1.-(1.-c)*(1.-texture(ST,s).rgb),1.);}',
        /* 얹기 : 비친 뒤의 색 T 가 되게 하는 가장 얇은 한 겹 (원래 그림의 무늬가 살아 있어요) */
        fput: HD + `out vec4 o;uniform sampler2D L,HA,HB,GI;uniform vec3 rk;uniform float sz;vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){vec2 u=vec2(v.x,1.-v.y);vec3 c0=texture(L,u).rgb,c=lin(c0);vec4 g=texture(GI,u);c*=mix(vec3(1.),clamp(g.rgb*3.,.45,1.9),clamp(g.a*rk.z,0.,.8));
 ivec2 S=textureSize(HA,0),p=min(ivec2(u*vec2(S)),S-1);vec4 h=texture(HB,u);float w=h.r*(h.b>.5?rk.x:rk.y);if(w>.004){vec4 k=texelFetch(HA,p,0)*255.;vec2 q=(k.xy*256.+k.zw)/65535.;float l=max(0.,h.g*8.+log2(sz/1280.));vec3 r=lin(textureLod(L,q,l).rgb);
  vec2 e=exp2(l)/vec2(1280.,720.)*.45;r=r*.4+.15*(lin(textureLod(L,q+vec2(e.x,0.),l).rgb)+lin(textureLod(L,q-vec2(e.x,0.),l).rgb)+lin(textureLod(L,q+vec2(0.,e.y),l).rgb)+lin(textureLod(L,q-vec2(0.,e.y),l).rgb));
  c=h.b>.5?mix(c,r*mix(vec3(1.),c/max(max(c.r,max(c.g,c.b)),.02),.35),min(w,.85)):c*(1.-w*.55)+r*w;}
 vec3 T=pow(min(c,1.),vec3(1./2.2)),x=mix((c0-T)/max(c0,.004),(T-c0)/max(1.-c0,.004),step(c0,T));float al=min(max(x.r,max(x.g,x.b)),max(w,.16*min(1.,g.a*rk.z*2.)));   /* 밝은 벽에서는 얇게만 (뒤에 있는 것을 가리지 않게) */
 if(al<.003){o=vec4(0.);return;}
 float d=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(clamp(T-c0*(1.-al)+d,0.,al),al);}`
    };
    const IDS = ['W', 'T'];
    let bgK = '', bgC = [[.985, .925, .945], [.965, .855, .89]];
    /* 벽 · 책상 색 = 지금 깔린 방 그림 (.desk-skin) 의 무늬를 한 점으로 줄여서 */
    function bgCol(st, imgOf) {
        const sk = st.querySelector(':scope > .desk-skin') || st.querySelector('svg[class*=skin]'); if (!sk) return bgC; const pt = k => [...sk.querySelectorAll('pattern')].find(p => p.id.endsWith(k)), P = IDS.map(pt), I = P.map(p => { const i = p && p.querySelector('image'); return i ? imgOf(i.href.baseVal) : null; }), base = [...sk.querySelectorAll('rect')].find(r => r.getAttribute('y') === '826' && /^#/.test(r.getAttribute('fill') || ''));
        const key = P.map((p, i) => p ? p.innerHTML.length + (I[i] ? I[i].src : '-') : '').join('|') + (base ? base.getAttribute('fill') : ''); if (key === bgK) return bgC; bgK = key;
        IDS.forEach((k, i) => { if (!I[i] && !(i && base)) return; const c = mkCanvas(24, 24), x = c.getContext('2d'); x.fillStyle = i && base ? base.getAttribute('fill') : '#fff'; x.fillRect(0, 0, 24, 24); if (I[i]) x.drawImage(I[i], 0, 0, 24, 24); try { const d = x.getImageData(0, 0, 24, 24).data, s = [0, 0, 0]; for (let j = 0; j < d.length; j++) if (j % 4 < 3) s[j % 4] += d[j]; bgC[i] = s.map(v => v / 576 / 255); } catch (e) { } });
        return bgC;
    }
    function buf(g, w, h, k, mip) { const f = g.createFramebuffer(), t = []; for (let i = 0; i < k; i++) t.push(glTex(g, [w, h], false, mip)); g.bindFramebuffer(g.FRAMEBUFFER, f); t.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0)); g.drawBuffers(t.map((x, i) => g.COLOR_ATTACHMENT0 + i)); return { f, t, w, h }; }
    const mipOf = (g, t) => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.generateMipmap(g.TEXTURE_2D); };
    const RF = window.RF = {
        FS, n: 0, d: 0,                                                       // 🔎 시험용 : n 어디가 비치나 계산 · d 그리기
        free(G) { if (!G.R) return; const g = G.g; for (const b of Object.values(G.R)) if (b.f) { b.t.forEach(t => g.deleteTexture(t)); g.deleteFramebuffer(b.f); } else g.deleteTexture(b); G.R = null; },
        /* 소품이 바뀌었어요 → 색 한 장 · 비치는 자리 · 물드는 색 (k = js/roomdark.js 의 것 : use · quad · at · st 책상 · imgOf) */
        bake(G, k, list, rg, ln, src, moving) {
            const g = G.g, R = G.R || (G.R = { K: buf(g, G.w, G.h, 1, true), H: buf(g, G.w, G.h, 2), a: buf(g, 480, 270, 1), b: buf(g, 480, 270, 1), B: glTex(g, [256, 2]) }), [cw, ct] = bgCol(k.st, k.imgOf); g.disable(g.SCISSOR_TEST); g.disable(g.BLEND);
            let P = k.use('fbg', R.K, {}); g.uniform4f(P.u('rg'), ...rg); g.uniform2f(P.u('ln'), ...ln); g.uniform3f(P.u('cw'), ...cw); g.uniform3f(P.u('ct'), ...ct); k.quad();
            g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); list.forEach(t => { if (!t.s || !t.s.t3) return; k.use('fcol', R.K, { t: t.s.t3 }, k.at(t.el)); k.quad(); }); g.disable(g.BLEND); mipOf(g, R.K.t[0]);
            const d = new Uint8Array(256 * 8), put = (o, v) => { const q = Math.max(0, Math.min(65535, Math.round((v + 4096) * 4))); d[o] = q >> 8; d[o + 1] = q & 255; }, px = (e, n) => parseFloat(e.style[n]) || 0;
            list.forEach((t, i) => { if (i > 253) return; const o = (i + 1) * 4, x = px(t.el, 'left'), y = px(t.el, 'top'); put(o, x); put(o + 2, x + px(t.el, 'width')); put(1024 + o, y); put(1024 + o + 2, y + px(t.el, 'height')); });
            g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, R.B); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 256, 2, g.RGBA, g.UNSIGNED_BYTE, d);
            const T = { N: src.t[0], M: src.t[1] }; P = k.use('fmir', R.H, Object.assign({ BX: R.B }, T)); g.uniform4f(P.u('rg'), ...rg); g.uniform1f(P.u('fine'), moving ? 0 : 1); k.quad();
            P = k.use('fgi', R.a, Object.assign({ A: R.K.t[0] }, T)); g.uniform4f(P.u('rg'), ...rg); k.quad(); for (const [a, b] of moving ? [['a', 'b']] : [['a', 'b'], ['b', 'a']]) { P = k.use('fgib', R[b], Object.assign({ T: R[a].t[0] }, T)); g.uniform2f(P.u('d1'), 1 / 480, 1 / 270); k.quad(); G.gi = b; } RF.n++;
        },
        /* 그리기 → 얇은 그림판에 옮겨요 · dark = 지금 빛을 읽어서 */
        draw(G, k, dark) {
            const R = G.R; if (!R) return; const g = G.g; g.disable(g.BLEND); g.disable(g.SCISSOR_TEST); let L = R.K.t[0];
            if (dark) { if (!R.L) return; k.use('flit', R.L, { K: R.K.t[0], LT: R.LT, ST: R.ST }); k.quad(); L = R.L.t[0]; mipOf(g, L); }
            const P = k.use('fput', null, { L, HA: R.H.t[0], HB: R.H.t[1], GI: R[G.gi].t[0] }); g.uniform3f(P.u('rk'), ...KA); g.uniform1f(P.u('sz'), G.w); k.quad();
            const c = G.rf; if (c.width !== G.w || c.height !== G.h) { c.width = G.w; c.height = G.h; } const x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(G.cv, 0, 0); c.classList.add('on'); RF.d++;
        },
        /* 방금 그린 어둠 · 반짝임을 기억해 둬요 */
        keep(G, n) { const g = G.g, R = G.R; if (!R) return; if (!R.L) { R.L = buf(g, G.w, G.h, 1, true); R.LT = glTex(g, [G.w, G.h]); R.ST = glTex(g, [G.w, G.h]); } g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, R[n]); g.copyTexSubImage2D(g.TEXTURE_2D, 0, 0, 0, 0, 0, G.w, G.h); }
    };
})();
(window.MALLANG_LOADED = window.MALLANG_LOADED || {})['roomref'] = true;
