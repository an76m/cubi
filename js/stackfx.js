/* 말랑달콤 다이어리 - js/stackfx.js
   🪄 쌓아서 필터 만들기 엔진 (도련 12-23 '노드는 너무 밑바닥 · 시안 방식으로 가되 좀 더 어렵게 · 엔진은 한 곳에서 깔끔히') = 이 파일 하나
   - 부품 = 한 가지 원리만 (무늬 · 자리 · 휘기 · 색 · 빛 · 섞기) · 완성된 모습을 내는 부품은 없어요 (불길 · 얼음판 · 금박 부품 없음)
   - 🧩 쪼개기 방침 (도련 12-23 '완성형을 낮추기만 하면 만들 수 없는 부품 · 쪼개서 조합할 수 있게') = 여러 원리가 합쳐진 부품은 없애고 빠진 원리만 새 부품으로 (빛 번짐 → 크게 흐리기 + 색 입히기 + 📦 칸을 위에 · 그림자 → 옮기기 + 밝기 + 크게 흐리기 + 뒤에 깔기 · 안쪽 그늘 → 옮기기 + 있는 곳 뒤집기 + 그림 안만 + 색 + 흐림 · 잔상 → 옮기기 + 섞기 되풀이)
   - 쌓은 차례 st = { v: 1, L: [{ t 부품, on, v: { 값 }, at: { 값 이름: 달기 } }], upto? } · 작업 층을 만들고 다듬다가 섞기 로 그림에 섞어요 (섞은 뒤 새 층을 또 시작해요)
   - 달기 = { k: 'cv' 줄 v: 한 바퀴 48칸 값 } 하나뿐 (🎞 커브 창 = 예전 모션 커브 창 그대로 · 도련 12-26) · 줄 값 = 셰이더에 24칸 (NP · CVL · 끝 → 처음 이어져요) · 한 바퀴 = 2초
   - 🎬 움직임 = 🎞 타임라인 부품 (가로 · 세로 · 크기 · 늘이기 · 회전 · 진하기 줄) · 미리 만든 움직임 부품 없음 (도련 12-26) · 일렁 · 색 바뀌기 · 나왔다 들어가기 · 길 · 그려지기 · 쓱 · 여러 개는 그대로
   - 📦 칸 (12-23 '기존 필터를 만들 수 있을 정도의 부품') = 담아두기 (지금 작업 층 → 가 · 나 · 다) · 꺼내기 · 칸으로 휘기 · 가리기 · 합치기 · 지금 결과 꺼내기 = 결과도 함수 줄 R0 → R1 … (섞을 때마다)
   - 엮기 = 쌓은 차례 → GLSL (js/envfxmore.js 의 HD 위 · fx 몸통) → EnvFx.addKind · 값은 유니폼 NP (모양이 같으면 다시 엮지 않아요 · 막대를 끌어도 바로)
   - 그리기 = js/envfx.js (레이어 · 움직임 · 씰 완료 그대로) · 레이어 값 env = { k, st, a, mv } · EnvFx.kind 가 처음 볼 때 StackFx.reg 로 엮어요
   - 🛡 받은 값은 clean 으로 (아는 부품 · 숫자 범위 · 색 글 #rrggbb 만) · 셰이더 글은 정해진 부품 글만 이어 붙여요 · 무게 = 읽는 횟수 곱 (HEAVY 넘으면 안 엮어요) */
(function () {
'use strict';
const G = [['🖼 새 층', '#ff8fb8', '작업 층을 새로 시작해요'], ['🎯 자리', '#8fc7ff', '남길 곳을 골라요'], ['🌀 휘기', '#b89cff', '층을 옮기고 휘어요'], ['🎨 색', '#ffb36b', '층의 색을 바꿔요'], ['✨ 빛 · 결', '#ffd84d', '빛 · 흐림 · 새김'], null, ['🔗 다른 층 쓰기', '#c9a27a', '위에 쌓은 다른 층을 골라 휘기 · 가리기 · 합치기에 써요'], ['🎬 움직임', '#ff9e7a', '작업 층을 시간에 따라 되풀이해 움직여요']];
const GO = [0, 1, 2, 7, 3, 4, 6];   /* 왼쪽 묶음 차례 (🎬 움직임 = 휘기 다음 · 도련 12-23 '부품에 움직임 부품도') */
/* 부품 : g 무리 · t (src 새 층 · mod 다듬기 · 🧷 섞기 카드 = 영구 삭제 · 무늬 카드 겹치는 법 bm 으로 · 12-24) · ps = [키, 이름, 처음, 최소, 최대, 간격] · [키, 이름, '#색'] · [키, 이름, 처음, [고를 것]] · c = 몸통 (V(키) = 값 · W(q) = 앞 층) · r = 앞 층을 읽는 횟수 (무게) */
/* ✏️ 길 · 🖐 손 = s.pt 33점 (처음 = 0 · 길은 같은 간격 · 손은 같은 시간 간격) 을 따라 작업 층을 옮겨요 */
const pA = s => (s.pt && s.pt.length === 33 ? s.pt : Array.from({ length: 33 }, () => [0, 0])).map(p => `vec2(${(+p[0]).toFixed(4)},${(+p[1]).toFixed(4)})`).join(','), p0 = s => `vec2(${(s.p0 ? +s.p0[0] : .5).toFixed(4)},${(s.p0 ? +s.p0[1] : .42).toFixed(4)})`;   /* ✏️ 길 33점 (처음 = 0) · p0 = 길 처음 자리 (칸 s) */
function pathC(V, s, k) { const A = pA(s);   /* ✏️ 길 33점 위 = 한 바퀴 동안 처음 → 끝 (갔다 오기 = 끝에서 돌아와요) */
  return `const vec2 A[33]=vec2[33](${A});float u=${V('_u')};${k ? 'u=1.-abs(1.-2.*u);' : ''}float f=u*32.;int j=min(int(f),31);vec2 z=s-mix(A[j],A[j+1],f-float(j));${+V('o') ? 'vec2 d0=A[1]-A[0],d1=A[j+1]-A[j];z=SC+rot(z-SC,atan(d1.y,d1.x)-atan(d0.y,d0.x));' : ''}return W(z);`; }
const D = {
  solid: { g: 0, n: '단색', ic: '🟪', t: 'src', d: '온통 한 색', ps: [['c', '색', '#ff8fb8']], c: V => `return vec4(${V('c')},1.);` },
  spark: { g: 0, n: '반짝이 점', ic: '✦', t: 'src', tm: 1, d: '여기저기 반짝 (시간에 따라 깜박)', ps: [['z', '촘촘', 24, 5, 60, 1], ['n', '많이', .2, 0, 1, .01]], c: V => `vec2 g=floor(s*${V('z')}),f=fract(s*${V('z')})-.5;float h=h1(g);float on=step(1.-${V('n')},h)*(.5+.5*sin(ph*2.+h*40.));float st=max(smoothstep(.07,0.,abs(f.x))*smoothstep(.45,0.,abs(f.y)),smoothstep(.07,0.,abs(f.y))*smoothstep(.45,0.,abs(f.x)));return vec4(on*max(st,smoothstep(.18,0.,length(f))));` },
  ring: { g: 1, n: '둘레 거리로', ic: '◌', t: 'mod', d: '그림 테두리에서 이만큼 떨어진 곳만 (− 안쪽 · + 바깥)', ps: [['a', '시작', 0, -.2, .3, .005], ['b', '끝', .08, -.2, .4, .005], ['s', '부드럽게', .03, .002, .15, .002]], c: V => `float d=Sd(s);return W(s)*smoothstep(${V('a')}-${V('s')},${V('a')},d)*(1.-smoothstep(${V('b')},${V('b')}+${V('s')},d));` },
  inside: { g: 1, n: '그림 안만', ic: '◉', t: 'mod', d: '그림이 있는 곳만 남겨요', c: () => 'return W(s)*Sim(s).a;' },
  side: { g: 1, n: '한쪽만', ic: '◐', t: 'mod', d: '그쪽으로만 남기고 부드럽게 사라져요', ps: [['w', '쪽', 0, ['위쪽', '아래쪽', '왼쪽', '오른쪽']], ['c', '자리', .5, 0, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => { const w = +V('w'), q = w < 2 ? 's.y' : 's.x', k = `smoothstep(${V('c')}-${V('s')},${V('c')}+${V('s')},${q})`; return `return W(s)*${w % 2 ? k : '(1.-' + k + ')'};`; } },
  smear: { g: 2, n: '한쪽으로 번지기', ic: '💨', t: 'mod', r: 10, d: '한 방향으로 길게 끌려요 (270° = 위)', ps: [['a', '방향 (도)', 270, 0, 360, 1], ['l', '길이', .15, 0, .5, .005]], c: V => `vec2 d=vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')};vec4 m=vec4(0.);for(int i=0;i<10;i++){float f=float(i)/9.;m=max(m,W(s-d*f)*(1.-f*.7));}return m;` },
  blur: { g: 4, n: '흐림', ic: '💧', t: 'mod', r: 17, d: '뿌옇게 · 넓게 하면 번져요 (색을 입혀 뒤에 깔면 빛 번짐 · 그림자)', ps: [['r', '세기', .01, 0, .15, .001]], c: V => `vec4 m=W(s)*2.;for(int i=0;i<8;i++){vec2 u=vec2(cos(float(i)*.7854),sin(float(i)*.7854))*${V('r')};m+=W(s+u*.5)+W(s+u);}return m/18.;` },
  sweep: { g: 4, n: '빛 한 줄', ic: '⚡', t: 'mod', d: '층 위에 비스듬한 빛 한 줄 (자리에 움직임을 달면 지나가요)', ps: [['x', '자리', .5, -.6, 1.6, .005], ['w', '폭', .08, .01, .4, .005], ['a', '각도', 35, 0, 180, 1], ['k', '세기', 1, 0, 2, .01]], c: V => `vec4 w=W(s);float a=radians(${V('a')});float b=smoothstep(${V('w')},0.,abs(dot(s-vec2(${V('x')},.5),vec2(cos(a),sin(a)))))*${V('k')};return vec4(w.rgb+vec3(b)*w.a,w.a);` },
  lin: { g: 0, n: '판', ic: '🌅', t: 'src', d: '진하기 판 (한쪽 · 동그라미 · 둘레 거리 · 볼록) · 색 띠 · 가리기와 같이', vk: 'k', vis: { a: [0, 4], o: [0, 4], w: [0, 4], x: [1], y: [1], r: [1], dw: [2], do: [2] }, ps: [['k', '모양', 0, ['한쪽', '동그라미', '둘레 거리', '볼록', '줄무늬']], ['a', '방향 (도)', 90, 0, 360, 1], ['o', '밀기', 0, -1, 1, .01], ['w', '넓이', 1, .1, 3, .01], ['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['r', '크기', .4, .02, 1.5, .005], ['dw', '넓이', .08, .005, .4, .005], ['do', '밀기', 0, -.2, .2, .005]], c: V => { const k = +V('k'); return k === 0 ? `float a=radians(${V('a')});float v=clamp(dot(s-SC,vec2(cos(a),sin(a)))/${V('w')}+.5+${V('o')},0.,1.);return vec4(v);` : k === 1 ? `float v=clamp(1.-length(s-vec2(${V('x')},${V('y')}))/${V('r')},0.,1.);return vec4(v);` : k === 2 ? `float v=clamp(.5-(Sd(s)-${V('do')})/${V('dw')},0.,1.);return vec4(v);` : k === 4 ? `float a=radians(${V('a')});float v=clamp(fract(dot(s-SC,vec2(cos(a),sin(a)))/max(${V('w')},.01)+${V('o')}),.0005,.9995);return vec4(v);` : 'return vec4(clamp(Shh(s),0.,1.));'; } },   /* ▤ 줄무늬 (도련 12-26 홀로 결) = 넓이마다 되풀이 · 밀기 = 흘러요 · 색 띠 첫 색 = 끝 색이면 이음매가 없어요 */
  caus: { g: 0, n: '물빛 무늬', ic: '🫧', t: 'src', d: '물 밑에 일렁이는 빛 그물', ps: [['z', '크기', 1, .2, 4, .01], ['o', '일렁임', 0, 0, 6.283, .01]], c: V => `return vec4(clamp(caus((s-SC)/SK*.018*${V('z')},${V('o')}),0.,1.));` },
  grain: { g: 0, n: '알갱이', ic: '🌾', t: 'src', d: '자글자글한 점 (시간마다 바꾸기 가능)', ps: [['z', '알갱이 크기', 300, 20, 800, 1], ['o', '섞기 번호', 0, 0, 10, 1]], c: V => `return vec4(h1(floor(s*${V('z')})+${V('o')}*17.));` },
  zig: { g: 0, n: '번개선', ic: '🌩', t: 'src', d: '지그재그로 갈라진 선 (모양 번호에 깜박 = 번쩍)', ps: [['n', '줄 수', 1, 1, 3, 1], ['k', '꺾임', 8, 2, 30, 1], ['w', '굵기', .006, .001, .03, .0005], ['x', '자리', .5, 0, 1, .005], ['p', '퍼짐', .25, 0, 1, .01], ['o', '모양 번호', 0, 0, 20, 1]], c: V => `float v=0.;for(int j=0;j<3;j++){float J=float(j);if(J>=floor(${V('n')}))break;float y=s.y*${V('k')},i=floor(y),t=fract(y),sd=${V('o')}*7.+J*31.;float x=${V('x')}+(mix(h1(vec2(i,sd)),h1(vec2(i+1.,sd)),t)-.5)*${V('p')}+(J-1.)*.12*step(1.5,floor(${V('n')}));v=max(v,smoothstep(${V('w')},0.,abs(s.x-x)));}return vec4(v);` },
  glint: { g: 0, n: '빛 한 점', ic: '🌟', t: 'src', d: '십자로 빛나는 반짝 한 점', ps: [['x', '자리 가로', .3, 0, 1, .005], ['y', '자리 세로', .25, 0, 1, .005], ['r', '크기', .08, .01, .4, .005]], c: V => `vec2 q=s-vec2(${V('x')},${V('y')});return vec4(clamp(star(q,${V('r')})+smoothstep(${V('r')}*.25,0.,length(q)),0.,1.));` },
  emit: { g: 0, n: '알갱이 뿜기', ic: '✨', t: 'src', tm: 1, pth: 1, du: 1, gp: 4, d: '한 곳에서 알갱이가 뿜어져 나와요 (눈 · 불꽃 · 반짝이 · 비눗방울) · 종이에서 끌어요 = 노랑 나오는 곳 · 초록 방향 · 빠르기 · 분홍 퍼짐 · 파랑 중력 · 🌀 소용돌이', pre: (() => { const B = { m: 0, ea: 0, p: 40, gx: 0, dg: .3, j: 0, sw: 0, sp: 0, tw: 0, tl: 0, q: .5 }, X = o => Object.assign({}, B, o); return [   /* ⚡ 빠른 시작 (도련 12-26) = 값 한 번에 · 거기서 막대로 다듬어요 */
      ['❄️ 눈', X({ w: 0, e: 1, z: .22, a: 90, n: 40, r: .008, v: .35, gy: .3, l: 1, c: '#ffffff', c2: '#eaf4ff', p: 30, dg: 0, j: .6, x: .5, y: .13 })],
      ['🔥 불꽃', X({ w: 0, e: 2, z: .04, a: -90, n: 60, r: .014, v: .3, gy: -.2, l: .45, c: '#fff1a0', c2: '#ff4a26', p: 35, dg: .5, j: .5, q: .7, x: .5, y: .62 })],
      ['✨ 반짝이', X({ w: 1, e: 2, z: .15, a: -90, n: 22, r: .016, v: .05, gy: 0, l: .6, c: '#fffbd0', c2: '#ffd84d', p: 360, dg: 1, tw: .8, sp: .6, x: .5, y: .42 })],
      ['🫧 비눗방울', X({ w: 5, e: 1, z: .18, a: -90, n: 14, r: .03, v: .25, gy: -.1, l: 1, c: '#ffffff', c2: '#d6ecff', p: 30, j: .7, q: .6, x: .5, y: .7 })]]; })(), hide: ['x', 'y', 'a'], adv: ['m', 'ea', 'p', 'gx', 'dg', 'j', 'sw', 'sp', 'tw', 'tl', 'q', 'fr', 'fm', 'fc', 'ti'], vis: { z: ['e', [1, 2]], fr: ['w', [4]], fm: ['w', [4]], fc: ['w', [4]], ti: ['w', [4]] },
    ps: [['w', '모양', 0, ['동그라미', '별', '하트', '네모', '🗂 내 모양', '비눗방울']], ['e', '나오는 곳', 0, ['점', '선', '원', '내 그림 안', '✏️ 길 따라']], ['z', '나오는 곳 크기', .2, .01, .6, .005], ['a', '방향 (도)', -90, -180, 180, 1],
      ['n', '개수', 24, 1, 60, 1], ['r', '크기', .015, .002, .08, .001], ['v', '빠르기', 1, 0, 3, .01], ['gy', '떨어짐', .3, -2, 2, .01], ['l', '수명', .7, .05, 1, .01], ['c', '처음 색', '#ffd84d'], ['c2', '끝 색', '#ff8fb8'],
      ['m', '나오는 법', 0, ['계속', '한 번에 펑']], ['ea', '늦게 시작 (초)', 0, 0, 2, .1], ['p', '퍼짐 (도)', 50, 0, 360, 1], ['gx', '바람', 0, -2, 2, .01], ['dg', '느려지기', .3, 0, 3, .01], ['j', '흔들림', 0, 0, 1, .01], ['sw', '소용돌이', 0, -2, 2, .01], ['sp', '돌기', 0, 0, 3, .01], ['tw', '반짝', 0, 0, 1, .01], ['tl', '꼬리', 0, 0, 1, .01], ['q', '크기 제각각', .4, 0, 1, .01],
      ['fr', '내 모양 칸 수', 1, 1, 4, 1], ['fm', '칸 넘기기', 0, ['사는 동안 차례로', '알갱이마다 다르게']], ['fc', '차례로 몇 바퀴', 1, 1, 6, 1], ['ti', '내 모양 색 입히기', 0, 0, 1, .01], ['x', '가로', .5, -.5, 1.5, .005], ['y', '세로', .6, -.5, 1.5, .005]],
    c: (V, s) => { const w = +V('w'), m = +V('m'), e = +V('e'), fly = e === 4;   /* 🎆 사는 동안 크기 · 진하기 · 색 = 보기 좋은 값으로 고정 (도련 12-26 '알아서 정리') */
      const area = ['vec2 E=vec2(0.);', `vec2 E=vec2((h5*2.-1.)*${V('z')},0.);`, `vec2 E=vec2(cos(h6*P2),sin(h6*P2))*sqrt(h5)*${V('z')};`, `vec2 E=SC+(vec2(h5,h6)-.5)*.6-vec2(${V('x')},${V('y')});if(Sim(SC+(vec2(h5,h6)-.5)*.6).a<.5)continue;`, 'vec2 E=vec2(0.);'][e];
      const shape = [`float M=smoothstep(1.,.6,length(f));`, `float an=atan(f.x,-f.y),sk=cos(floor(.5+an/1.25664)*1.25664-an);float M=smoothstep(1.,.8,length(f)*(.62+.38*pow(1.-sk,.6)*3.2)*.95);`, `vec2 hf=vec2(f.x,-f.y)*1.25+vec2(0.,.15);float hq=dot(hf,hf)-1.;float M=smoothstep(.06,-.06,hq*hq*hq-hf.x*hf.x*hf.y*hf.y*hf.y);`, `float M=smoothstep(1.,.85,max(abs(f.x),abs(f.y)));`, `float FN=floor(${V('fr')});vec4 K=SgpN(f*.5,${+V('fm') ? 'floor(h3*FN*.999)' : `mod(floor(a*FN*floor(${V('fc')})),FN)`},FN);`, `float lf=length(f);float M=smoothstep(1.,.82,lf)*(.25+.75*smoothstep(.6,.86,lf))+smoothstep(.3,.1,length(f-vec2(-.35,-.35)))*.8;`][w];
      const DU = V('_D'), EA = `(${V('ea')}*.5)`;
      return (fly ? `const vec2 A[33]=vec2[33](${pA(s)});` : '') + `float N=floor(${V('n')});vec4 o=vec4(0.);for(int i=0;i<60;i++){float I=float(i);if(I>=N)break;float h=h1(vec2(I,3.1)),h3=h1(vec2(I,8.7)),h4=h1(vec2(I,5.3)),h5=h1(vec2(I,1.9)),h6=h1(vec2(I,6.4));`
        + (m ? `float bt=${EA}+h*.04,ag=T-bt;` : `float bt=${EA}+(I+h*.7)/N*${DU},ag=T-bt;if(ag<0.&&${EA}<.001&&${DU}>.999)ag+=1.;`) + `float Lf=${V('l')};if(ag<0.||ag>Lf)continue;float a=ag/Lf;`
        + `vec2 O=vec2(${V('x')},${V('y')});` + (fly ? `{float pu=clamp((bt-${EA})/max(${DU},1e-3),0.,1.),pf=pu*32.;int pj=min(int(pf),31);O=${p0(s)}+mix(A[pj],A[pj+1],pf-float(pj));}` : '') + area
        + `float dr=radians(${V('a')}+(h3-.5)*${V('p')});vec2 dv=vec2(cos(dr),sin(dr));float sp=${V('v')}*(.6+.8*h4),dk=max(${V('dg')},1e-3)*4.,dd=(1.-exp(-dk*ag))/dk;`
        + `vec2 p=O+E+dv*sp*dd+vec2(${V('gx')},${V('gy')})*.5*ag*ag;p+=vec2(-dv.y,dv.x)*${V('j')}*.03*sin(ag*30.+h*40.);p=O+rot(p-O,${V('sw')}*ag*6.);`
        + `vec2 vl=dv*sp*exp(-dk*ag)+vec2(${V('gx')},${V('gy')})*ag;float R=max(${V('r')}*(1.+${V('q')}*(h-.5)*2.)*C9(a,1.,1.,.95,.9,.8,.7,.6,.5,.4),1e-4);`
        + `float al=C9(a,0.,1.,1.,1.,1.,1.,.8,.4,0.)*mix(1.,.5+.5*sin(T*P2*8.+h*60.),${V('tw')});vec3 col=mix(${V('c')},${V('c2')},a);`
        + `vec2 f=rot(s-p,${V('sp')}*ag*P2*(h-.5)*2.)/R;` + shape
        + (w === 4 ? `K.rgb=mix(K.rgb,col*K.a,${V('ti')});vec4 C=K*al;` : `vec2 tv=vl*${V('tl')}*.15;float tq=clamp(dot(s-p,-tv)/max(dot(tv,tv),1e-8),0.,1.);M=max(M,smoothstep(1.,.5,length(s-p+tv*tq)/(R*(1.-tq*.7)))*step(1e-5,${V('tl')}));vec4 C=vec4(col,1.)*M*al;`)
        + `o=C+o*(1.-C.a);}return o;`; } },
  lay: { g: 0, n: '모양 레이어 가져오기', ic: '🗂', t: 'src', d: '💠 모양 레이어 (무늬 · 모양) 를 작업 층으로 · 끝없이 이어져요 (흐르기로 밀어도 끝이 없어요)', c: () => 'return Slay(s);' },
  orig: { g: 0, n: '내 그림', ic: '🖼', t: 'src', d: '이 레이어 그림을 새 작업 층으로 (뒤에 깔거나 다시 덮어요)', c: () => 'return Sim(s);' },
  getr: { g: 0, n: '지금 결과 꺼내기', ic: '🖼', t: 'src', d: '여기까지 섞은 결과를 작업 층으로 (결과를 비추거나 흐리게)', c: () => 'return R(s);' },
  rect: { g: 1, n: '도형 안만', ic: '⬜', t: 'mod', d: '네모 · 타원 칸 안만 남겨요 (칠판 · 화면 · 사진틀)', vk: 'k', vis: { r: [0] }, ps: [['k', '모양', 0, ['네모', '타원']], ['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['w', '가로', .5, .02, 1.5, .005], ['h', '세로', .6, .02, 1.5, .005], ['r', '모서리', .03, 0, .3, .005], ['s', '부드럽게', .005, .001, .2, .001]], c: V => `vec2 c=vec2(${V('x')},${V('y')}),h=vec2(${V('w')},${V('h')})*.5;${+V('k') ? 'float e=(length((s-c)/h)-1.)*min(h.x,h.y);' : `vec2 q=abs(s-c)-h+${V('r')};float e=length(max(q,0.))+min(max(q.x,q.y),0.)-${V('r')};`}return W(s)*(1.-smoothstep(-${V('s')},${V('s')},e));` },
  ainv: { g: 1, n: '있는 곳 뒤집기', ic: '🔲', t: 'mod', d: '층이 있는 곳 ↔ 없는 곳을 바꿔요 (안쪽 그늘 · 구멍 · 테두리)', c: () => 'float a=1.-W(s).a;return vec4(a);' },
  face: { g: 1, n: '그림 한쪽 면만', ic: '🌗', t: 'mod', d: '그림 테두리가 그쪽을 보는 곳만 (윗면 = 눈 쌓이는 곳)', ps: [['w', '면', 0, ['윗면', '아랫면', '왼쪽 면', '오른쪽 면']], ['s', '부드럽게', .3, .02, 1, .01]], c: V => `vec2 g=Sgd(s);float k=${['-g.y', 'g.y', '-g.x', 'g.x'][+V('w')]};return W(s)*smoothstep(.2-${V('s')},.2+${V('s')},k);` },
  band: { g: 1, n: '값 범위만', ic: '🎚', t: 'mod', d: '진하기 · 밝기가 이 사이인 곳만 남겨요 (또렷한 경계 · 등고선 · 밝은 곳만)', ps: [['m', '기준', 0, ['진하기', '밝기']], ['a', '부터', .5, 0, 1, .005], ['b', '까지', 1, 0, 1, .005], ['s', '부드럽게', .05, .002, .3, .002], ['f', '꽉 채우기', 0, ['끔', '켬']]], c: V => `vec4 w=W(s);float v=${+V('m') ? 'Slu(w)' : 'w.a*Slu(w)'};float k=smoothstep(${V('a')}-${V('s')},${V('a')},v)*(1.-smoothstep(${V('b')},${V('b')}+${V('s')},v));return ${+V('f') ? 'vec4(w.rgb/max(w.a,.001),1.)*k' : 'w*k'};` },   /* 꽉 채우기 (도련 12-26 타는 종이) = 남은 곳을 진하게 꽉 (옛 문턱) */
  colk: { g: 1, n: '비슷한 색만', ic: '🎯', t: 'mod', d: '고른 색과 비슷한 곳만 남겨요', ps: [['c', '색', '#ff8fb8'], ['k', '얼마나 비슷', .25, .02, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => `vec4 w=W(s);float d=distance(w.rgb/max(w.a,1e-4),${V('c')});return w*(1.-smoothstep(${V('k')},${V('k')}+${V('s')},d));` },
  mirror: { g: 2, n: '거울', ic: '🪞', t: 'mod', d: '줄 하나를 거울삼아 뒤집어요 (반만 비추면 대칭)', ps: [['d', '방향', 0, ['좌우', '위아래']], ['w', '방법', 0, ['모두 뒤집기', '앞쪽을 뒤에', '뒤쪽을 앞에']], ['x', '거울 자리', .5, 0, 1, .005]], c: V => { const w = +V('w'), x = V('x'), y = +V('d'), c = y ? 's.y' : 's.x', e = w === 0 ? `2.*${x}-${c}` : w === 1 ? `${x}-abs(${c}-${x})` : `${x}+abs(${c}-${x})`; return y ? `return W(vec2(s.x,${e}));` : `return W(vec2(${e},s.y));`; } },
  swirl: { g: 2, n: '소용돌이', ic: '🌀', t: 'mod', d: '가운데일수록 많이 돌아가요', ps: [['k', '세기', 3, -12, 12, .1], ['r', '넓이', .4, .05, 1.2, .01]], c: V => `vec2 q=s-SC;float t=max(0.,1.-length(q)/${V('r')});return W(SC+rot(q,${V('k')}*t*t));` },
  bulge: { g: 2, n: '볼록 렌즈', ic: '🔎', t: 'mod', d: '동그랗게 부풀리거나 (+) 오목하게 (−)', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['r', '넓이', .3, .02, 1, .005], ['k', '세기', .3, -.9, 1.5, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')}),q=s-c;float l=length(q)/${V('r')};return W(l<1.?c+q*pow(max(l,.001),${V('k')}):s);` },
  aff: { g: 2, n: '늘이고 기울이기', ic: '⏢', t: 'mod', d: '가로 · 세로로 늘이고 비스듬히 (그림자 · 창문 빛)', ps: [['x', '기준 가로', .5, 0, 1, .005], ['y', '기준 세로', .72, 0, 1, .005], ['sx', '가로', 1, .1, 3, .01], ['sy', '세로', 1, .05, 3, .01], ['k', '기울기', 0, -3, 3, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')}),q=s-c;q.x-=q.y*${V('k')};return W(c+q/vec2(${V('sx')},${V('sy')}));` },
  shatter: { g: 2, n: '조각 밀기', ic: '🧊', t: 'mod', d: '금 간 칸마다 조금씩 어긋나요', ps: [['z', '조각 수', 6, 1, 30, .1], ['k', '세기', .015, 0, .1, .001]], c: V => `vec3 v=vor(s*${V('z')});return W(s+(v.yz-.5)*2.*${V('k')});` },
  slice: { g: 2, n: '줄 밀림', ic: '📺', t: 'mod', d: '가로줄 몇 개가 삐끗 (번호에 깜박 = 지지직)', ps: [['n', '줄 수', 20, 2, 80, 1], ['k', '세기', .03, 0, .15, .001], ['p', '많이', .3, 0, 1, .01], ['o', '번호', 0, 0, 20, 1]], c: V => `float i=floor(s.y*${V('n')}),h=h1(vec2(i,${V('o')}*13.));return W(s+vec2((h1(vec2(i,${V('o')}*13.+5.))-.5)*2.*${V('k')}*step(1.-${V('p')},h),0.));` },
  pix: { g: 2, n: '모자이크', ic: '🟫', t: 'mod', d: '네모 칸으로 뭉뚱그려요', ps: [['z', '칸 수', 40, 4, 200, 1]], c: V => `return W((floor(s*${V('z')})+.5)/${V('z')});` },
  nwarp: { g: 2, n: '휘기', ic: '🫠', t: 'mod', d: '물결 · 펄럭 · 울퉁불퉁하게 밀어요 (밀기에 시간을 달면 출렁여요)', vk: 'k', vis: { f: [0], x: [1], n: [1], z: [2] }, ps: [['k', '모양', 0, ['물결', '펄럭', '울퉁불퉁']], ['a', '세기', .02, 0, .15, .001], ['f', '촘촘', 12, 1, 60, .5], ['x', '깃대 자리', .2, 0, 1, .005], ['n', '물결 수', 2, .2, 8, .1], ['z', '크기', 4, .5, 20, .1], ['o', '밀기', 0, 0, 6.283, .01]], c: V => { const k = +V('k'); return k === 0 ? `return W(s+vec2(sin(s.y*${V('f')}*P2+${V('o')})*${V('a')},0.));` : k === 1 ? `float x=s.x-${V('x')};return W(s+vec2(0.,sin(x*${V('n')}*P2-${V('o')})*${V('a')}*clamp(x/.6,0.,1.)));` : `vec2 q=s*${V('z')}+vec2(cos(${V('o')}),sin(${V('o')}))*1.5;return W(s+(vec2(vn(q),vn(q+19.7))-.5)*2.*${V('a')});`; } },
  tile: { g: 2, n: '반복하기', ic: '🔁', t: 'mod', d: '층을 바둑판처럼 되풀이해요', ps: [['z', '몇 번', 3, 1, 12, 1]], c: V => `return W(SC+(fract((s-SC)*${V('z')}/.6+.5)-.5)*.6);` },
  halftone: { g: 3, n: '망점', ic: '🔵', t: 'mod', d: '어두운 곳일수록 큰 점으로 (만화책) · 점만 나와요', ps: [['z', '촘촘', 60, 10, 200, 1], ['a', '각도', 45, 0, 90, 1], ['c', '점 색', '#3a2a3a']], c: V => `vec4 w=W(s);vec2 q=rot(s,radians(${V('a')}))*${V('z')};float r=(1.-Slu(w))*.62*step(.01,w.a);float v=1.-smoothstep(r-.06,r+.06,length(fract(q)-.5));return vec4(${V('c')},1.)*v*w.a;` },
  paper: { g: 3, n: '종이결', ic: '📜', t: 'mod', d: '거친 종이처럼 결이 생겨요', ps: [['k', '세기', .25, 0, 1, .01], ['z', '결 크기', 1, .3, 4, .01]], c: V => `vec4 w=W(s);float g=vn(s*vec2(900.,140.)*${V('z')})*.5+vn(s*300.*${V('z')})*.5;return vec4(clamp(w.rgb*(1.-${V('k')}*(g-.5)*2.),0.,1.),w.a);` },
  split: { g: 3, n: '색 어긋남', ic: '🎞', t: 'mod', r: 3, d: '빨강 · 파랑을 옆으로 밀어요 (3D 안경 · 글리치)', ps: [['l', '거리', .01, 0, .06, .001], ['a', '방향 (도)', 0, 0, 360, 1]], c: V => `vec2 d=vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')};vec4 r=W(s+d),g=W(s),b=W(s-d);return vec4(r.r,g.g,b.b,max(max(r.a,g.a),b.a));` },
  edge: { g: 4, n: '윤곽선', ic: '✏️', t: 'mod', r: 4, d: '층의 경계 (안쪽 선 = 밝기 경계도) 만 선으로', ps: [['w', '굵기', .004, .001, .02, .0005], ['k', '안쪽 선', 0, 0, 4, .05], ['c', '선 색', '#3a2a2a']], c: V => `float w=${V('w')};vec4 a=W(s+vec2(w,0.)),b=W(s-vec2(w,0.)),c=W(s+vec2(0.,w)),d=W(s-vec2(0.,w));float e=abs(a.a-b.a)+abs(c.a-d.a)+${V('k')}*(abs(a.a*Slu(a)-b.a*Slu(b))+abs(c.a*Slu(c)-d.a*Slu(d)));e=clamp(e*1.5,0.,1.);return vec4(${V('c')},1.)*e;` },
  light: { g: 4, n: '입체 빛', ic: '💡', t: 'mod', d: '그림이 볼록하다고 보고 빛을 비춰요 (풍선 · 젤리 · 금속)', ps: [['a', '빛 방향 (도)', 225, 0, 360, 1], ['k', '볼록함', 1, 0, 4, .01], ['l', '밝기', .6, 0, 2, .01], ['h', '반짝점', .6, 0, 2, .01]], c: V => `vec4 w=W(s);vec3 n=Snn(s,${V('k')});float a=radians(${V('a')});vec3 L=normalize(vec3(cos(a),sin(a),.9));float df=dot(n,L),sp=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),24.);vec3 c=w.rgb*(1.+(df-.7)*${V('l')})+vec3(sp*${V('h')})*w.a;return vec4(clamp(c,0.,1.),w.a);` },
  shine: { g: 4, n: '금속 반사결', ic: '🥄', t: 'mod', d: '볼록한 겉면에 주변이 비친 줄무늬 (움직임 = 결이 흘러요)', ps: [['k', '볼록함', 4, 0, 8, .01], ['o', '흐르기', 0, 0, 6.283, .01], ['m', '세기', .7, 0, 1, .01]], c: V => `vec4 w=W(s);vec3 n=Snn(s,${V('k')});float e=env(vec3(n.x,n.y+(s.y-SC.y)*2.7,n.z),${V('o')});vec3 g=mix(vec3(.12,.14,.22),vec3(.8,.86,.95),smoothstep(.1,.75,e))+smoothstep(.8,1.,e)*.5;return vec4(mix(w.rgb,min(g,1.)*w.a,${V('m')}),w.a);` },
  rays: { g: 4, n: '빛줄기', ic: '🌟', t: 'mod', r: 12, d: '한 점에서 퍼지는 빛살 (층을 그 점 쪽으로 끌어요)', ps: [['x', '빛 자리 가로', .5, -.5, 1.5, .005], ['y', '빛 자리 세로', -.1, -.8, 1.5, .005], ['l', '길이', .4, 0, 1, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')});vec4 m=vec4(0.);for(int i=0;i<12;i++){float f=float(i)/11.;m+=W(mix(s,c,f*${V('l')}))*(1.-f);}return m/6.5;` },
  grad: { g: 3, n: '색 띠', ic: '🌈', t: 'mod', gr: 1, d: '그림의 옅은 곳 → 진한 곳을 막대 색으로 · 위 칸 = 진하기 (불꽃 · 금박)', ps: [], c: (V, s) => grC(V, s, 'clamp(w.a*Slu(w),0.,.9999)') },
  ctl: { g: 3, n: '색 타임라인', ic: '🎨', t: 'mod', ctl: 1, gr: 1, d: '막대 하나 = 시간 · 아래 칸 = 색 · 위 칸 = 진하기', ps: [], c: (V, s) => grC(V, s, V('_u')) },
  outl: { g: 4, n: '테두리', ic: '🖍', t: 'mod', r: 13, d: '그림 둘레에 테두리', ps: [['w', '두께', .01, .001, .06, .001], ['c', '색', '#ffffff']], c: V => `vec4 w=W(s);float m=0.;for(int i=0;i<12;i++){float a=P2*float(i)/12.;m=max(m,W(s+vec2(cos(a),sin(a))*${V('w')}).a);}vec4 o=vec4(${V('c')}*m,m);return w+o*(1.-w.a);` },
  shad: { g: 4, n: '그림자', ic: '🌑', t: 'mod', r: 10, d: '그림 뒤에 그림자', ps: [['x', '가로', .015, -.1, .1, .001], ['y', '세로', .02, -.1, .1, .001], ['b', '흐림', .01, 0, .06, .001], ['k', '진하기', .5, 0, 1, .01], ['c', '색', '#5a3a4a']], c: V => `vec2 o=vec2(${V('x')},${V('y')});float a=W(s-o).a;for(int i=0;i<8;i++){float t=P2*float(i)/8.;a+=W(s-o+vec2(cos(t),sin(t))*${V('b')}).a;}a/=9.;vec4 sh=vec4(${V('c')}*a,a)*${V('k')};vec4 w=W(s);return w+sh*(1.-w.a);` },
  glw: { g: 4, n: '빛남', ic: '🌟', t: 'mod', r: 13, d: '그림 둘레가 은은하게 빛나요', ps: [['w', '크기', .02, .002, .1, .001], ['k', '세기', 1, 0, 2, .01], ['c', '빛 색', '#ffd6ea']], c: V => `float a=0.;for(int j=1;j<=2;j++)for(int i=0;i<6;i++){float t=P2*(float(i)+float(j)*.5)/6.;a+=W(s+vec2(cos(t),sin(t))*${V('w')}*float(j)/2.).a;}a=clamp(a/12.*${V('k')},0.,1.);vec4 g=vec4(${V('c')}*a,a);vec4 w=W(s);return w+g*(1.-w.a);` },
  refr: { g: 4, n: '볼록하게 굴절', ic: '🔮', t: 'mod', d: '그림이 볼록한 유리라고 보고 속을 굽혀 보여요', ps: [['k', '볼록함', 2, 0, 6, .01], ['l', '세기', .03, -.15, .15, .001]], c: V => `vec3 n=Snn(s,${V('k')});return W(s-n.xy*${V('l')});` },
  rim: { g: 4, n: '테두리 빛', ic: '💫', t: 'mod', d: '그림 안쪽 가장자리가 환해져요', ps: [['w', '넓이', .03, .002, .15, .001], ['k', '세기', 1, 0, 2, .01], ['c', '빛 색', '#ffffff']], c: V => `vec4 w=W(s);float d=Sd(s),e=smoothstep(-${V('w')},0.,d)*step(d,.002);return vec4(clamp(w.rgb+${V('c')}*e*${V('k')}*w.a,0.,1.),w.a);` },
  tl: { g: 7, n: '타임라인', ic: '🎞', t: 'mod', tl: 1, d: '좌우 · 위아래 · 돌기 · 크기 · 말랑 · 뒤집기 = 줄을 눌러 크게 다듬어요 (한 바퀴 · 끊김 없이 반복)', ps: [['dx', '↔ 좌우', { tr: [-200, 200, 0, '#8fd0ff'] }], ['dy', '↕ 위아래', { tr: [-200, 200, 0, '#7fdcc0'] }], ['rot', '↻ 돌기', { tr: [-360, 360, 0, '#ffe27a'] }], ['sc', '🔍 크기', { tr: [30, 200, 100, '#ff9bb9'] }], ['sq', '🍮 말랑', { tr: [-40, 40, 0, '#c9a8ff'] }], ['fp', '🃏 뒤집기', { tr: [-100, 100, 100, '#ffb36b'] }]],
    c: V => `vec2 d=rot(s-SC-vec2(${V('dx')},${V('dy')})*.0015,radians(${V('rot')}));float k=max(${V('sc')},1.)/100.,q=${V('sq')}/100.,f=${V('fp')}/100.;vec2 m=k*vec2((1.+q)*f,1.-q);if(abs(m.x)<.01||abs(m.y)<.01)return vec4(0.);return W(SC+d/m);` },
  path: { g: 7, n: '길 따라가기', ic: '✏️', t: 'mod', tm: 1, pth: 1, du: 1, d: '종이에 그은 길 (점선) 을 따라 한 바퀴 동안 가요 · 종이 위 점을 끌어 고쳐요', ps: [['o', '방향', 0, ['그대로', '길 따라 돌기']], ['k', '가는 법', 0, ['한 번', '갔다 오기']]], c: (V, s) => pathC(V, s, +V('k')) },
  drawon: { g: 7, n: '그려지기', ic: '✍️', t: 'mod', tm: 1, pth: 1, du: 1, d: '종이에 그은 길을 따라 ⏱ 시간 동안 · 내 그림 드러내기 (글씨 위로 길을 그어요) · 길 선 그리기 (길이 펜 선으로)', vis: { c: ['k', [1]], w: ['k', [1]] }, ps: [['k', '어떻게', 0, ['내 그림 드러내기', '길 선 그리기']], ['c', '선 색', '#7b5cff'], ['w', '굵기', .012, .002, .06, .001]],
    c: (V, s) => +V('k') ? `const vec2 A[33]=vec2[33](${pA(s)});vec2 P0=${p0(s)};float u=${V('_u')},bd=1e9;for(int i=0;i<32;i++){float tm=clamp(u*32.-float(i),0.,1.);if(tm<=0.)break;vec2 a=P0+A[i],b=P0+A[i+1],ab=b-a;float t=clamp(dot(s-a,ab)/max(dot(ab,ab),1e-8),0.,tm);bd=min(bd,length(s-a-ab*t));}float m=smoothstep(${V('w')},${V('w')}*.75,bd)*step(.001,u);vec4 C=vec4(${V('c')},1.)*m;return C+W(s)*(1.-C.a);`   /* ✏️ 길 선 그리기 (도련 12-26) = 지나간 만큼 펜 선 · 내 그림 위에 */
      : `const vec2 A[33]=vec2[33](${pA(s)});vec2 P0=${p0(s)};float u=${V('_u')},bd=1e9,bu=0.;for(int i=0;i<32;i++){vec2 a=P0+A[i],b=P0+A[i+1],ab=b-a;float t=clamp(dot(s-a,ab)/max(dot(ab,ab),1e-8),0.,1.),d=length(s-a-ab*t);if(d<bd){bd=d;bu=(float(i)+t)/32.;}}return W(s)*step(bd,.05)*(1.-smoothstep(u-.02,u,bu-.01))*step(.001,u);` },
  bendl: { g: 2, n: '줄로 휘기', ic: '〰', t: 'mod', tm: 1, pth: 1, d: '종이에 그은 줄 모양대로 그림을 휘어요', ps: [['w', '움직임', 0, ['그대로', '출렁', '흐르기']], ['k', '세기', 1, -2, 2, .01]], c: (V, s) => { const A = (s.pt && s.pt.length === 33 ? s.pt : Array.from({ length: 33 }, () => [0, 0])).map(p => `vec2(${(+p[0]).toFixed(4)},${(+p[1]).toFixed(4)})`).join(','), w = +V('w');
    return `const vec2 A[33]=vec2[33](${A});float u=clamp((s.y-SC.y+.3)/.6,0.,1.);${w === 2 ? 'u=fract(u+T);' : ''}float f=u*32.;int j=min(int(f),31);float dx=mix(A[j].x,A[j+1].x,f-float(j))-mix(A[0].x,A[32].x,u);return W(s-vec2(dx*${V('k')}${w === 1 ? '*sin(P2*T)' : ''},0.));`; } },
  pwarp: { g: 6, n: '다른 층 굴곡대로 휘기', ic: '🫗', t: 'mod', rs: 4, d: '고른 층의 진하기 굴곡대로 지금 층을 휘어요 (유리 · 물방울 · 아지랑이)', ps: [['l', '세기', .03, -.15, .15, .001]], c: V => `const float e=.004;vec4 a=S(s+vec2(e,0.)),b=S(s-vec2(e,0.)),c=S(s+vec2(0.,e)),d=S(s-vec2(0.,e));vec2 g=vec2(a.a*Slu(a)-b.a*Slu(b),c.a*Slu(c)-d.a*Slu(d));return W(s-g*${V('l')}*30.);` },
  pmask: { g: 6, n: '다른 층 모양대로 가리기', ic: '🎭', t: 'mod', rs: 1, d: '고른 층이 진한 곳만 남겨요 (옅은 곳만도 돼요)', ps: [['w', '방법', 0, ['진한 곳만', '옅은 곳만']]], c: V => `vec4 m=S(s);float v=m.a*Slu(m);return W(s)*${+V('w') ? '(1.-v)' : 'v'};` },
  pjoin: { g: 6, n: '다른 층과 합치기', ic: '➕', t: 'mod', rs: 1, d: '지금 층과 고른 층을 셈으로 합쳐요 (무늬 두 개 → 새 무늬)', ps: [['w', '셈', 0, ['곱하기', '더하기', '빼기', '큰 쪽', '작은 쪽', '고른 층을 위에']]], c: V => `vec4 a=W(s),b=S(s);return clamp(${['a*b', 'a+b', 'a-b', 'max(a,b)', 'min(a,b)', 'b+a*(1.-b.a)'][+V('w')]},0.,1.);` },
};
const MYN = 48, GS = 24;   /* 🎞 줄 = 한 바퀴 48칸 (커브 창) · 셰이더 = 24칸 */
const MODE = ['Sov', 'Sun', 'Sad', 'Smu', 'Sat', 'Srp', 'Sli', 'Sol', 'Ser'], MAXL = 40, HEAVY = 6000;
const BM = [[0, '보통'], [1, '뒤에'], [3, '곱하기'], [6, '밝게'], [7, '겹치기'], [8, '빼기']];   /* 🧷 무늬 카드 섞는 법 (MODE 번호 · 처음 = 보통 = 위에 덮기 · 도련 12-24 '레이어처럼 그냥 겹쳐요') */
const isNew = (d, t) => d.g === 0 && d.t === 'src' && !['getr'].includes(t);   /* 🖼 새 층 무늬 카드 = 앞 작업 층을 덮어쓰지 않고 그 위에 겹쳐요 */
const isCol = q => typeof q[2] === 'string', isSel = q => Array.isArray(q[3]), isCrv = q => !!q[2] && !!q[2].cv, isTrk = q => !!q[2] && !!q[2].tr;   /* 🎞 줄 값 = q[2] { tr: [가장 작게, 가장 크게, 그대로, 줄 색] } (타임라인) */
const trkOk = (a, lo, hi, z) => { if (!Array.isArray(a) || a.length !== MYN) return null; const o = a.map(x => num(x, lo, hi, z)); return o.every(x => Math.abs(x - z) < 1e-6) ? null : o; };   /* 늘 같은 줄 = 없음 */   /* ✏️ 줄 값 = q[2] { cv: 9칸 0 ~ 1 } (알갱이 사는 동안 크기 · 진하기 · 색) */
const CVN = 9, cvOk = (a, d) => Array.isArray(a) && a.length === CVN ? a.map((x, i) => num(x, 0, 1, d[i])) : d.slice();
/* 그림 가운데 = (0.5, 0.42) · 긴 쪽 = 0.6 인 칸 (s) ↔ envfx 세상 (p · 긴 쪽 400) */
const PRE = `const vec2 SC=vec2(.5,.42);const float SK=.0015;
vec4 Sim(vec2 s){return ob((s-SC)/SK,0.);}vec4 Slay(vec2 s){return og((s-SC)/SK);}vec4 Sgp(vec2 f){vec2 u=GC.xy+(f+.5)*GC.zw;return f.x<-.5||f.y<-.5||f.x>.5||f.y>.5?vec4(0.):textureLod(G,u,0.);}vec4 SgpN(vec2 f,float i,float n){if(n<1.5)return Sgp(f);vec2 u=GC.xy+vec2((i+f.x+.5)/n,.5+f.y/n)*GC.zw;return f.x<-.5||f.y<-.5||f.x>.5||f.y>.5?vec4(0.):textureLod(G,u,0.);}float NPv(int i){return NP[i>>2][i&3];}float CVL(float u,int i0){float f=fract(u-.5/24.)*24.;int j=int(f);return mix(NPv(i0+j),NPv(i0+(j+1)%24),f-float(j));}float C9(float u,float a0,float a1,float a2,float a3,float a4,float a5,float a6,float a7,float a8){float v[9]=float[9](a0,a1,a2,a3,a4,a5,a6,a7,a8);float f=clamp(u,0.,1.)*8.;int j=min(int(f),7);return mix(v[j],v[j+1],f-float(j));}float Shh(vec2 s){vec2 p=(s-SC)/SK;return max(abs(p.x),abs(p.y))>298.?0.:hh(p);}vec3 Snn(vec2 s,float k){return nn((s-SC)/SK,k);}vec2 Sgd(vec2 s){return gd((s-SC)/SK);}vec4 SZ(vec2 s){return vec4(0.);}float Sd(vec2 s){vec2 p=(s-SC)/SK;return max(abs(p.x),abs(p.y))>298.?1.:sd(p)*SK;}float Slu(vec4 w){return dot(w.rgb/max(w.a,1e-4),vec3(.3,.59,.11));}
vec4 Sov(vec4 R,vec4 W,float a){W*=a;return W+R*(1.-W.a);}vec4 Sun(vec4 R,vec4 W,float a){W*=a;return R+W*(1.-R.a);}
vec4 Sad(vec4 R,vec4 W,float a){W*=a;return vec4(min(R.rgb+W.rgb,1.),max(R.a,W.a));}vec4 Smu(vec4 R,vec4 W,float a){vec3 c=W.rgb/max(W.a,1e-4);return vec4(R.rgb*mix(vec3(1.),c,W.a*a),R.a);}
vec4 Sat(vec4 R,vec4 W,float a){W*=a*R.a;return W+R*(1.-W.a);}vec4 Srp(vec4 R,vec4 W,float a){return mix(R,W,a);}vec4 Sli(vec4 R,vec4 W,float a){W*=a;return vec4(max(R.rgb,W.rgb),max(R.a,W.a));}vec4 Sol(vec4 R,vec4 W,float a){vec3 r=R.rgb/max(R.a,1e-4),w=W.rgb/max(W.a,1e-4),o=mix(2.*r*w,1.-2.*(1.-r)*(1.-w),step(.5,r));return vec4(mix(R.rgb,o*R.a,W.a*a),R.a);}vec4 Ser(vec4 R,vec4 W,float a){return R*(1.-W.a*a);}
`;
/* ---- 새 단계 · 받은 값 고치기 ---- */
function grC(V, s, U) {   /* 🎨 막대 칸 셰이더 (색 띠 = 진하기 자리 · 색 타임라인 = 시간 자리) · 진하기 = 색이 덮는 정도 */
    const nc = s.gc.length, na = s.ga.length; let o = `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);float u=${U};`;
    o += '{vec3 g=' + V('gc0') + ';'; for (let j = 1; j < nc; j++) o += `g=mix(g,${V('gc' + j)},clamp((u-${V('gp' + (j - 1))})/max(${V('gp' + j)}-${V('gp' + (j - 1))},1e-4),0.,1.));`;
    o += '{float g2=' + V('aa0') + ';'; for (let j = 1; j < na; j++) o += `g2=mix(g2,${V('aa' + j)},clamp((u-${V('ap' + (j - 1))})/max(${V('ap' + j)}-${V('ap' + (j - 1))},1e-4),0.,1.));`;
    return o + 'c=mix(c,g,clamp(g2/100.,0.,1.));}}return vec4(c*w.a,w.a);'; }
const GMX = 6;   /* 🎨 막대 칸 (색 · 진하기) 많아야 */
function mk(t) { const d = D[t]; if (!d) return null; const s = { t, on: true, v: {}, at: {} }; (d.ps || []).forEach(q => { s.v[q[0]] = isCrv(q) ? q[2].cv.slice() : isTrk(q) ? null : q[2]; }); if (d.gr) { s.gc = d.ctl ? [[0, '#ff5c8a'], [1, '#4f8cff']] : [[0, '#c81400'], [.5, '#ff7a00'], [1, '#ffe680']]; s.ga = [[0, 100], [1, 100]]; } return s; }
const num = (v, a, b, dv) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : dv; };
function clean(st) {
  const L = Array.isArray(st && st.L) ? st.L : []; const out = { v: 1, L: [] };
  L.slice(0, MAXL).forEach(x => { const d = x && D[x.t]; if (!d) return; const s = mk(x.t); s.on = x.on !== false; const v = x.v || {}, at = x.at || {};
    (d.ps || []).forEach(q => { const k = q[0];
      if (isCol(q)) { s.v[k] = /^#[0-9a-f]{6}$/i.test(v[k]) ? v[k].toLowerCase() : q[2]; return; }
      if (isCrv(q)) { s.v[k] = cvOk(v[k], q[2].cv); return; }
      if (isTrk(q)) { const [lo, hi, z] = q[2].tr; s.v[k] = trkOk(v[k], lo, hi, z); return; }
      if (isSel(q)) { s.v[k] = Math.round(num(v[k], 0, q[3].length - 1, q[2])); return; }
      s.v[k] = num(v[k], q[3], q[4], q[2]); const a = at[k]; if (!a || typeof a !== 'object') return;
      if (a.k === 'cv') { const c = trkOk(a.v, q[3], q[4], s.v[k]); if (c) s.at[k] = { k: 'cv', v: c }; } });
    if (d.pth && Array.isArray(x.pt) && x.pt.length === 33) { s.pt = x.pt.map(p => [num(p && p[0], -3, 3, 0), num(p && p[1], -3, 3, 0)]); if (Array.isArray(x.p0)) s.p0 = [num(x.p0[0], -3, 3, .5), num(x.p0[1], -3, 3, .42)]; }   // ✏️ 길 = 숫자 33쌍만
    if (isNew(d, x.t) && BM.some(b => b[0] === +x.bm) && +x.bm) s.bm = +x.bm;
    if (isNew(d, x.t) && x.op != null) { const o = Math.round(num(x.op, 0, 1, 1) * 100) / 100; if (o < 1) s.op = o; }   // 👻 이 층 진하기 (겹치기 옆 · 도련 12-26)
    if (typeof x.uid === 'string' && /^[a-z0-9]{1,12}$/.test(x.uid)) s.uid = x.uid; if (d.rs && typeof x.ref === 'string' && /^[a-z0-9]{1,12}$/.test(x.ref)) s.ref = x.ref;   // 🔗 단계 이름표 · 고른 층 (글자 · 숫자만)
    if (x.du != null) { const u = Math.round(num(x.du, 0, 2, 2) * 10) / 10; if (u < 2) s.du = u; }   // ⏱ 이 부품 줄 시간 (0 = 멈춤 · ~ 2초 · 그 뒤 = 그대로)
    if (d.pth && Array.isArray(x.pp)) s.pp = x.pp.slice(0, 30).filter(Array.isArray).map(p => [num(p[0], -3, 3, .5), num(p[1], -3, 3, .5)]);   // ✏️ 고치는 점
    if (d.gr) { const gc = Array.isArray(x.gc) ? x.gc.slice(0, GMX).filter(Array.isArray).map(c => [num(c[0], 0, 1, 0), /^#[0-9a-f]{6}$/i.test(c[1]) ? c[1].toLowerCase() : '#ff8fb8']) : [], ga = Array.isArray(x.ga) ? x.ga.slice(0, GMX).filter(Array.isArray).map(c => [num(c[0], 0, 1, 0), Math.round(num(c[1], 0, 100, 100))]) : [];
      if (gc.length >= 2) s.gc = gc.sort((a, b) => a[0] - b[0]); if (ga.length >= 2) s.ga = ga.sort((a, b) => a[0] - b[0]); }   // 🎨 막대 = 색 칸 · 진하기 칸 (2 ~ 6개 · 자리 0 ~ 1)
    out.L.push(s); });
  if (st && st.upto != null) { const u = Math.round(+st.upto); if (u >= 0 && u < out.L.length) out.upto = u; }
  if (st && Number.isFinite(+st.ly) && +st.ly > 0) out.ly = Math.round(+st.ly);
   // 🗂 가져올 💠 모양 레이어 번호 (도안 안 · 숫자만)
  return out;
}
/* ---- 엮기 : 모양 (sig) 이 같으면 한 번만 · 값 = NP 칸 (차례대로) ---- */
const gv = (s, q) => q.get ? q.get(s) : s.v[q[0]];   /* 값 읽기 (🎨 막대 칸 = get) */
const psOf = s => { const d = D[s.t], P2 = d.ps || []; if (!d.gr) return P2; const X = [], g = (k, v) => { const q = [k, '', v, 0, 100]; q.get = () => v; X.push(q); };
  (s.gc || []).forEach((c, j) => { g('gp' + j, c[0]); g('gc' + j, c[1]); }); (s.ga || []).forEach((c, j) => { g('ap' + j, c[0]); g('aa' + j, c[1]); }); return P2.concat(X); };   /* 🎨 색 타임라인 = 막대 칸 (자리 · 색 · 진하기) */
const hasCv = s => !!(D[s.t].ctl || D[s.t].du) || psOf(s).some(q => (isTrk(q) && gv(s, q)) || (s.at[q[0]] && !isTrk(q)));   /* 줄이 있는 부품 = ⏱ 시간 칸 하나 */
function slots(st, cb) { let n = 0; const take = k => { const i = n; n += k; return i; };
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; if (hasCv(s)) cb(take(1), s, ['_du'], 'du'); psOf(s).forEach(q => { const k = q[0]; if (isSel(q)) return; if (isCol(q)) { cb(take(3), s, q, 'c'); return; } if (isCrv(q)) { cb(take(CVN), s, q, 'crv'); return; } if (isTrk(q)) { if (gv(s, q)) cb(take(GS), s, q, 'trk'); return; } const a = s.at[k]; if (!a) { cb(take(1), s, q, 'v'); return; } cb(take(GS), s, q, 'cv'); }); });
  return n; }
const NP = i => `NP[${i >> 2}].${'xyzw'[i & 3]}`;
function build(st) {
  const ref = new Map(); const n = slots(st, (i, s, q, k) => { if (!ref.has(s)) ref.set(s, {}); ref.get(s)[q[0]] = [i, k]; });
  if (n > 256) throw new Error('값이 너무 많아요 (부품을 줄여 주세요)');
  /* 함수 줄 : W 작업 층 (W0 = 내 그림) · R 결과 (R0 = 빈 칸 · W0 = 원본이 처음 작업 층 (필터 = 그 레이어를 바꿔 그려요 · 사본 없음 · 도련 12-25) · 섞을 때마다 새 R) · 칸 = 담아 둔 W 이름 · 무게 C = 그 함수 한 번에 그림을 읽는 횟수 */
  let pre = PRE + 'vec4 W0(vec2 s){return Sim(s);}\nvec4 R0(vec2 s){return vec4(0.);}\n', prev = 'W0', rv = 'R0', w = 0, r = 0, mv = false, dirty = true, cb = 0, co = 1; const C = { W0: 1, R0: 1, SZ: 0 }, names = {};   // 🔗 다른 층 = 그 단계까지 만든 층 (s.ref = 그 단계 s.uid · 위에 있는 것만)
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; const d = D[s.t], R = ref.get(s) || {};
    const V = k => { if (k === '_D') return `(${NP(R._du[0])}*.5)`; if (k === '_u') { mv = true; return `clamp(T*2./max(${NP(R._du[0])},1e-3)*step(.001,${NP(R._du[0])}),0.,.9999)`; } const q = psOf(s).find(x => x[0] === k) || [k]; if (isSel(q)) return String(s.v[k]); if (isTrk(q) && !gv(s, q)) return (+q[2].tr[2]).toFixed(4); const [i, kk] = R[k]; if (kk === 'c') return `vec3(${NP(i)},${NP(i + 1)},${NP(i + 2)})`; if (kk === 'crv') return Array.from({ length: CVN }, (_, j) => NP(i + j)).join(','); if (kk === 'v') return NP(i);
      const a = s.at[k];
      if (kk === 'trk' || kk === 'cv') { mv = true; return `CVL(clamp(T*2./max(${NP(R._du[0])},1e-3)*step(.001,${NP(R._du[0])}),0.,.9999),${i})`; }   // 🎞 줄 = 한 바퀴 24칸 (끝 → 처음 이어서)
      return NP(i); };
    if (isNew(d, s.t)) { if (dirty) { r++; const nm = 'R' + r; pre += `vec4 ${nm}(vec2 s){return ${MODE[cb]}(${rv}(s),${prev}(s),${co.toFixed(2)});}\n`; C[nm] = 1 + C[rv] + C[prev]; rv = nm; dirty = false; } cb = s.bm || 0; co = s.op != null ? s.op : 1; }   // 🧷 무늬 위에 무늬 = 앞 층을 결과에 겹쳐 두고 새로 (그 카드 섞는 법)
    if (d.tm) mv = true; const sl = d.rs && s.ref ? names[s.ref] || 'SZ' : 'SZ';
    const body = d.c(V, s), reads = d.t === 'src' ? 0 : d.r || 1; w++; const nm = 'W' + w;
    pre += `vec4 ${nm}(vec2 s){${body.replace(/\bW\(/g, prev + '(').replace(/\bS\(/g, sl + '(').replace(/\bR\(/g, rv + '(')}}\n`;
    C[nm] = 1 + reads * C[prev] + (d.rs || 0) * C[sl] + (s.t === 'getr' ? C[rv] : 0); prev = nm; if (s.uid) names[s.uid] = nm; dirty = true; });
  let out = rv; if (dirty) { pre += `vec4 RZ(vec2 s){return ${MODE[cb]}(${rv}(s),${prev}(s),${co.toFixed(2)});}\n`; C.RZ = 1 + C[rv] + C[prev]; out = 'RZ'; }
  const total = C[out]; if (total > HEAVY) throw new Error('너무 무거워요 (번지기 · 빛 번짐 · 흐림 · 빛줄기 · 칸 쓰기를 줄여 주세요)');
  return { pre, gl: `return ${out}(SC+p*SK);`, mv, n, total };
}
const sig = st => JSON.stringify(st.L.map((s, i) => !s.on || (st.upto != null && i > st.upto) ? 0 : [s.t, s.bm || 0, s.op != null ? s.op : 1, (D[s.t].ps || []).filter(isSel).map(q => s.v[q[0]]), s.ref ? st.L.findIndex(q => q.uid === s.ref) : -1, Object.keys(s.at).sort(), psOf(s).filter(isTrk).map(q => gv(s, q) ? 1 : 0).join(''), s.pt ? hash(JSON.stringify([s.pt, s.p0 || 0])) : 0, D[s.t].gr ? (s.gc || []).length * 10 + (s.ga || []).length : 0]));
const npv = st => { const a = new Float32Array(256), c = clean(st); slots(c, (i, s, q, k) => { if (k === 'du') { a[i] = s.du != null ? s.du : 2; return; } const v = gv(s, q);
  if (k === 'c') { const n = parseInt(v.slice(1), 16); a[i] = (n >> 16 & 255) / 255; a[i + 1] = (n >> 8 & 255) / 255; a[i + 2] = (n & 255) / 255; return; }
  if (k === 'v') { a[i] = v; return; } if (k === 'crv') { v.forEach((x, j) => { a[i + j] = x; }); return; } const A = k === 'trk' ? v : k === 'cv' ? s.at[q[0]].v : null; if (A) for (let j = 0; j < GS; j++) a[i + j] = (A[j * 2] + A[j * 2 + 1]) / 2; }); return a; };
const KC = new Map(); let NK = 0;
function reg(st0) {
  if (!window.EnvFx) return null; const st = clean(st0); if (!st.L.some(s => s.on)) return null; const key = 'stk' + hash(sig(st)); if (KC.has(key)) return key;
  let b; try { b = build(st); } catch (e) { window.StackFx.err = String(e && e.message || e); return null; } window.StackFx.err = '';
  const K = { k: 5000 + (NK++), n: '내 필터', gr: '내 필터', mv: b.mv ? 1 : 0, sec: b.mv ? 2 : 1, gl: b.gl, pre: b.pre, np: npv, stack: 1, tip: b.mv ? '움직여요' : '멈춘 그림이에요' };
  EnvFx.addKind(key, K); KC.set(key, K); return key;
}
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); }
/* 무게 (0 ~ 1 쯤 · 화면 막대) */
const weight = st => { try { return build(clean(st)).total / HEAVY; } catch (e) { return 1.2; } };
/* ⭐ 내 필터 = 드라이브 도안 폴더 '필터-<id>.json' { st, nm } · 표 x = { f: 1, s: 1 쌓기, nm } (docs 03) · 🛍 사 보기 중엔 저장 안 돼요 */
const coll = () => window.collOf && typeof DIRS !== 'undefined' && typeof dirPath === 'function' ? collOf(dirPath(DIRS.design), '필터-') : null;
const tryOn = () => { if (window.shopTryOn && shopTryOn()) throw (window.shopTryErr ? shopTryErr() : new Error('try')); };
const store = {
  async list() { const C = coll(); if (!C) return []; return (await collAll(C)).filter(e => e && e.x && e.x.f).sort((a, b) => (+b.id || 0) - (+a.id || 0)); },
  async get(id) { const C = coll(); const it = C ? await collItem(C, id) : null; return it && it.st ? { st: clean(it.st), nm: String(it.nm || '').slice(0, 30), mo: it.mo ? 1 : 0 } : it; },
  async save(id, item, th) { tryOn(); const C = coll(); if (!C) throw new Error('ready'); const v = { st: clean(item.st), nm: String(item.nm || '').slice(0, 30) }, x = { f: 1, s: 1, nm: v.nm }; if (item.mo) { v.mo = 1; x.mo = 1; } /* 🎬 움직임만 (불러오면 지금 필터 뒤에 이어 붙여요) */ if (id) { await collSet(C, id, v, th, x); return id; } return collAdd(C, v, th, x); },
  async drop(id) { tryOn(); const C = coll(); if (C) await collRemove(C, id); }
};
const useG = st => !!st && st.L.some(s => s.on !== false && D[s.t] && (s.t === 'lay' || s.t === 'skin' || (D[s.t].gp && +s.v.w === D[s.t].gp)));   /* 🗂 💠 모양 레이어 그림을 쓰는지 (가져오기 · 알갱이 내 모양) */
window.StackFx = { CVN, MYN, isCrv, isTrk, useG, G, GO, D, MODE, BM, isNew, mk, clean, reg, weight, isCol, isSel, store, err: '' };
})();
