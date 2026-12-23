/* 말랑달콤 다이어리 - js/stackfx.js
   🧱 쌓아서 필터 만들기 엔진 (도련 12-23 '노드는 너무 밑바닥 · 시안 방식으로 가되 좀 더 어렵게 · 엔진은 한 곳에서 깔끔히') = 이 파일 하나
   - 부품 = 한 가지 원리만 (무늬 · 자리 · 휘기 · 색 · 빛 · 섞기) · 완성된 모습을 내는 부품은 없어요 (불길 · 얼음판 · 금박 부품 없음)
   - 쌓은 차례 st = { v: 1, L: [{ t 부품, on, v: { 값 }, at: { 값 이름: 달기 } }], upto? } · 작업 층을 만들고 다듬다가 섞기 로 그림에 섞어요 (섞은 뒤 새 층을 또 시작해요)
   - 달기 = { k: 'mv' 움직임 (w 0 출렁 · 1 흐르기 · 2 깜박 · n 한 바퀴에 몇 번), lo, hi } · { k: 'pt' 무늬 (w 0 구름 · 1 세로 · 2 가로 · 3 동그라미 · z 크기), lo, hi }
   - 🎬 움직임 부품 (12-23 '셰이더에서 움직임까지 · 부품에 움직임 부품도') = 출렁 · 튀기 · 두근 · 흔들 · 빙글 · 떨기 · 깜박 · 옅어지기 · 일렁 · 색 바뀌기 (T = 한 바퀴 · 몇 번 = 정수라 처음과 끝이 이어져요)
   - 📦 칸 (12-23 '기존 필터를 만들 수 있을 정도의 부품') = 담아두기 (지금 작업 층 → 가 · 나 · 다) · 꺼내기 · 칸으로 휘기 · 가리기 · 합치기 · 지금 결과 꺼내기 = 결과도 함수 줄 R0 → R1 … (섞을 때마다)
   - 엮기 = 쌓은 차례 → GLSL (js/envfxmore.js 의 HD 위 · fx 몸통) → EnvFx.addKind · 값은 유니폼 NP (모양이 같으면 다시 엮지 않아요 · 막대를 끌어도 바로)
   - 그리기 = js/envfx.js (레이어 · 움직임 · 씰 완료 그대로) · 레이어 값 env = { k, st, a, mv } · EnvFx.kind 가 처음 볼 때 StackFx.reg 로 엮어요
   - 🛡 받은 값은 clean 으로 (아는 부품 · 숫자 범위 · 색 글 #rrggbb 만) · 셰이더 글은 정해진 부품 글만 이어 붙여요 · 무게 = 읽는 횟수 곱 (HEAVY 넘으면 안 엮어요) */
(function () {
'use strict';
const G = [['🖼 새 층', '#ff8fb8', '작업 층을 새로 시작해요'], ['🎯 자리', '#8fc7ff', '남길 곳을 골라요'], ['🌀 휘기', '#b89cff', '층을 옮기고 휘어요'], ['🎨 색', '#ffb36b', '층의 색을 바꿔요'], ['✨ 빛 · 결', '#ffd84d', '빛 · 흐림 · 새김'], ['🧷 섞기', '#7fd8b0', '작업 층을 그림에 섞어요'], ['📦 칸', '#c9a27a', '층을 담아 두고 나중에 다시 써요'], ['🎬 움직임', '#ff9e7a', '작업 층을 시간에 따라 되풀이해 움직여요']];
const GO = [0, 1, 2, 7, 3, 4, 5, 6];   /* 왼쪽 묶음 차례 (🎬 움직임 = 휘기 다음 · 도련 12-23 '부품에 움직임 부품도') */
/* 부품 : g 무리 · t (src 새 층 · mod 다듬기 · mix 섞기) · ps = [키, 이름, 처음, 최소, 최대, 간격] · [키, 이름, '#색'] · [키, 이름, 처음, [고를 것]] · c = 몸통 (V(키) = 값 · W(q) = 앞 층) · r = 앞 층을 읽는 횟수 (무게) */
const D = {
  img: { g: 0, n: '내 그림', ic: '🧸', t: 'src', d: '그림을 작업 층으로 가져와요', c: () => 'return Sim(s);' },
  solid: { g: 0, n: '단색', ic: '🟪', t: 'src', d: '온통 한 색', ps: [['c', '색', '#ff8fb8']], c: V => `return vec4(${V('c')},1.);` },
  cloud: { g: 0, n: '구름 무늬', ic: '☁️', t: 'src', d: '뭉게뭉게 (진한 곳 = 1)', ps: [['s', '크기', 2, .5, 8, .1], ['x', '가로 자리', 0, -4, 4, .01], ['y', '세로 자리', 0, -8, 8, .01]], c: V => `float v=fb(s*${V('s')}*3.+vec2(${V('x')},${V('y')}));return vec4(clamp(v,0.,1.));` },
  crack: { g: 0, n: '금 간 무늬', ic: '🕸', t: 'src', d: '조각 사이 금 (선 = 1)', ps: [['z', '조각 수', 4, 1, 30, .1], ['w', '금 굵기', .006, .001, .05, .0005]], c: V => `float v=1.-smoothstep(0.,${V('w')}*${V('z')},vor(s*${V('z')}).x);return vec4(v);` },
  stripe: { g: 0, n: '줄무늬', ic: '🦓', t: 'src', d: '물결치는 줄', ps: [['f', '줄 수', 10, 1, 40, .5], ['a', '각도', 45, 0, 180, 1], ['o', '밀기', 0, 0, 1, .01]], c: V => `float a=radians(${V('a')});float v=.5+.5*sin((dot(s,vec2(cos(a),sin(a)))*${V('f')}+${V('o')})*P2);return vec4(v);` },
  spark: { g: 0, n: '반짝이 점', ic: '✦', t: 'src', d: '여기저기 반짝 (시간에 따라 깜박)', ps: [['z', '촘촘', 24, 5, 60, 1], ['n', '많이', .2, 0, 1, .01]], c: V => `vec2 g=floor(s*${V('z')}),f=fract(s*${V('z')})-.5;float h=h1(g);float on=step(1.-${V('n')},h)*(.5+.5*sin(ph*2.+h*40.));float st=max(smoothstep(.07,0.,abs(f.x))*smoothstep(.45,0.,abs(f.y)),smoothstep(.07,0.,abs(f.y))*smoothstep(.45,0.,abs(f.x)));return vec4(on*max(st,smoothstep(.18,0.,length(f))));` },
  ring: { g: 1, n: '둘레 거리로', ic: '◌', t: 'mod', d: '그림 테두리에서 이만큼 떨어진 곳만 (− 안쪽 · + 바깥)', ps: [['a', '시작', 0, -.2, .3, .005], ['b', '끝', .08, -.2, .4, .005], ['s', '부드럽게', .03, .002, .15, .002]], c: V => `float d=Sd(s);return W(s)*smoothstep(${V('a')}-${V('s')},${V('a')},d)*(1.-smoothstep(${V('b')},${V('b')}+${V('s')},d));` },
  inside: { g: 1, n: '그림 안만', ic: '◉', t: 'mod', d: '그림이 있는 곳만 남겨요', c: () => 'return W(s)*Sim(s).a;' },
  outside: { g: 1, n: '그림 밖만', ic: '◎', t: 'mod', d: '그림 바깥만 남겨요', c: () => 'return W(s)*(1.-Sim(s).a);' },
  side: { g: 1, n: '한쪽만', ic: '◐', t: 'mod', d: '그쪽으로만 남기고 부드럽게 사라져요', ps: [['w', '쪽', 0, ['위쪽', '아래쪽', '왼쪽', '오른쪽']], ['c', '자리', .5, 0, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => { const w = +V('w'), q = w < 2 ? 's.y' : 's.x', k = `smoothstep(${V('c')}-${V('s')},${V('c')}+${V('s')},${q})`; return `return W(s)*${w % 2 ? k : '(1.-' + k + ')'};`; } },
  oval: { g: 1, n: '타원 안만', ic: '⬭', t: 'mod', d: '동그라미 · 타원 안만', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .5, 0, 1, .005], ['rx', '가로 반지름', .3, .02, .8, .005], ['ry', '세로 반지름', .3, .02, .8, .005], ['s', '부드럽게', .2, .01, 1, .01]], c: V => `float e=length((s-vec2(${V('x')},${V('y')}))/vec2(${V('rx')},${V('ry')}));return W(s)*(1.-smoothstep(1.-${V('s')},1.,e));` },
  thr: { g: 1, n: '문턱', ic: '⊿', t: 'mod', d: '기준보다 진한 곳만 남기고 나머지는 지워요 (경계를 또렷하게)', ps: [['t', '기준', .5, 0, 1, .005], ['s', '부드럽게', .1, .005, .5, .005]], c: V => `vec4 w=W(s);float a=smoothstep(${V('t')}-${V('s')},${V('t')}+${V('s')},w.a*Slu(w));return vec4(w.rgb/max(w.a,1e-4)*a,a);` },
  smear: { g: 2, n: '한쪽으로 번지기', ic: '💨', t: 'mod', r: 10, d: '한 방향으로 길게 끌려요 (270° = 위)', ps: [['a', '방향 (도)', 270, 0, 360, 1], ['l', '길이', .15, 0, .5, .005]], c: V => `vec2 d=vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')};vec4 m=vec4(0.);for(int i=0;i<10;i++){float f=float(i)/9.;m=max(m,W(s-d*f)*(1.-f*.7));}return m;` },
  wave: { g: 2, n: '물결 휘기', ic: '〰️', t: 'mod', d: '가로로 출렁출렁 밀어요', ps: [['a', '세기', .01, 0, .06, .001], ['f', '촘촘', 12, 1, 60, .5], ['o', '물결 밀기', 0, 0, 1, .01]], c: V => `return W(s+vec2(sin((s.y*${V('f')}+${V('o')})*P2)*${V('a')},0.));` },
  flip: { g: 2, n: '위아래 뒤집기', ic: '🔃', t: 'mod', d: '가로줄 하나를 거울삼아 위아래를 뒤집어요', ps: [['h', '거울 높이', .5, 0, 1, .005]], c: V => `return W(vec2(s.x,2.*${V('h')}-s.y));` },
  shift: { g: 2, n: '옮기기', ic: '↔️', t: 'mod', d: '층을 옮겨요', ps: [['x', '가로', 0, -.5, .5, .005], ['y', '세로', 0, -.5, .5, .005]], c: V => `return W(s-vec2(${V('x')},${V('y')}));` },
  grow: { g: 2, n: '키우기', ic: '🔍', t: 'mod', d: '그림 가운데를 기준으로', ps: [['k', '크기', 1, .3, 3, .01]], c: V => `return W(SC+(s-SC)/${V('k')});` },
  gray: { g: 3, n: '흑백', ic: '⚫', t: 'mod', d: '색을 빼고 밝기만', c: () => 'vec4 w=W(s);return vec4(vec3(Slu(w))*w.a,w.a);' },
  grad: { g: 3, n: '색 띠', ic: '🌈', t: 'mod', d: '진하기를 세 가지 색 띠로 (옅은 곳 → 진한 곳)', ps: [['a', '옅은 곳 색', '#c81400'], ['b', '가운데 색', '#ff7a00'], ['c', '진한 곳 색', '#ffe680'], ['o', '밝은 쪽으로', 0, -.5, .5, .01]], c: V => `vec4 w=W(s);float t=clamp(w.a*Slu(w)+${V('o')},0.,1.);vec3 c=t<.5?mix(${V('a')},${V('b')},t*2.):mix(${V('b')},${V('c')},t*2.-1.);return vec4(c*w.a,w.a);` },
  tint: { g: 3, n: '색 입히기', ic: '🖍', t: 'mod', d: '밝기는 두고 한 색으로 물들여요', ps: [['c', '색', '#9fd4ff'], ['k', '세기', .6, 0, 1, .01]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);c=mix(c,${V('c')}*(.35+.9*Slu(w)),${V('k')});return vec4(c*w.a,w.a);` },
  bright: { g: 3, n: '밝기 · 대비', ic: '☀️', t: 'mod', d: '밝게 · 어둡게 · 또렷하게', ps: [['b', '밝기', 0, -1, 1, .01], ['c', '대비', 0, -1, 1, .01]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);c=clamp((c-.5)*(1.+${V('c')})+.5+${V('b')},0.,1.);return vec4(c*w.a,w.a);` },
  opac: { g: 3, n: '진하기', ic: '🌫', t: 'mod', d: '층을 옅게', ps: [['k', '진하기', .7, 0, 1, .01]], c: V => `return W(s)*${V('k')};` },
  blur: { g: 4, n: '흐림', ic: '💧', t: 'mod', r: 9, d: '둘레를 같이 읽어 뿌옇게', ps: [['r', '세기', .01, 0, .05, .001]], c: V => `vec4 m=vec4(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)m+=W(s+vec2(float(i),float(j))*${V('r')});return m/9.;` },
  glow: { g: 4, n: '빛 번짐', ic: '🔆', t: 'mod', r: 25, d: '층 둘레로 빛이 번져요', ps: [['k', '세기', 1, 0, 3, .01], ['r', '넓이', .05, .005, .15, .001], ['c', '빛 색', '#ffcf4d']], c: V => `vec4 w=W(s);float g=0.;for(int i=0;i<12;i++){vec2 u=vec2(cos(float(i)*.5236),sin(float(i)*.5236))*${V('r')};g+=W(s+u*.5).a+W(s+u).a;}g=clamp(g/24.*${V('k')},0.,1.);return w+vec4(${V('c')},1.)*g*(1.-w.a);` },
  emboss: { g: 4, n: '볼록 새김', ic: '🪨', t: 'mod', r: 3, d: '왼쪽 위에서 빛을 비춘 듯 볼록하게', ps: [['k', '세기', .6, 0, 2, .01]], c: V => `vec4 a=W(s-vec2(.004)),b=W(s+vec2(.004)),w=W(s);float e=(Slu(a)*a.a-Slu(b)*b.a)*${V('k')}*2.;return vec4(clamp(w.rgb+e*w.a,0.,1.),w.a);` },
  sweep: { g: 4, n: '빛 한 줄', ic: '⚡', t: 'mod', d: '층 위에 비스듬한 빛 한 줄 (자리에 움직임을 달면 지나가요)', ps: [['x', '자리', .5, -.6, 1.6, .005], ['w', '폭', .08, .01, .4, .005], ['a', '각도', 35, 0, 180, 1], ['k', '세기', 1, 0, 2, .01]], c: V => `vec4 w=W(s);float a=radians(${V('a')});float b=smoothstep(${V('w')},0.,abs(dot(s-vec2(${V('x')},.5),vec2(cos(a),sin(a)))))*${V('k')};return vec4(w.rgb+vec3(b)*w.a,w.a);` },
  imgb: { g: 0, n: '흐린 내 그림', ic: '🌁', t: 'src', d: '뿌옇게 흐린 그림을 작업 층으로', ps: [['l', '흐림', 2, 0, 5, .1]], c: V => `return Simb(s,${V('l')});` },
  lin: { g: 0, n: '그라데이션 판', ic: '🌅', t: 'src', d: '한쪽에서 다른 쪽으로 진해지는 판 (색 띠와 같이)', ps: [['a', '방향 (도)', 90, 0, 360, 1], ['o', '밀기', 0, -1, 1, .01], ['w', '넓이', 1, .1, 3, .01]], c: V => `float a=radians(${V('a')});float v=clamp(dot(s-SC,vec2(cos(a),sin(a)))/${V('w')}+.5+${V('o')},0.,1.);return vec4(v);` },
  rad: { g: 0, n: '동그라미 판', ic: '🔘', t: 'src', d: '가운데가 진하고 밖으로 옅어지는 판', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['r', '크기', .4, .02, 1.5, .005]], c: V => `float v=clamp(1.-length(s-vec2(${V('x')},${V('y')}))/${V('r')},0.,1.);return vec4(v);` },
  dist: { g: 0, n: '둘레 거리 판', ic: '📏', t: 'src', d: '그림 테두리에서 멀수록 옅어지는 판 (안쪽 = 1)', ps: [['w', '넓이', .08, .005, .4, .005], ['o', '밀기', 0, -.2, .2, .005]], c: V => `float v=clamp(.5-(Sd(s)-${V('o')})/${V('w')},0.,1.);return vec4(v);` },
  bump: { g: 0, n: '볼록 높이 판', ic: '⛰', t: 'src', d: '그림 가운데가 볼록하게 높은 판 (높은 곳 = 1)', c: () => 'return vec4(clamp(Shh(s),0.,1.));' },
  caus: { g: 0, n: '물빛 무늬', ic: '🫧', t: 'src', d: '물 밑에 일렁이는 빛 그물', ps: [['z', '크기', 1, .2, 4, .01], ['o', '일렁임', 0, 0, 6.283, .01]], c: V => `return vec4(clamp(caus((s-SC)/SK*.018*${V('z')},${V('o')}),0.,1.));` },
  cells: { g: 0, n: '조각 색 무늬', ic: '🧩', t: 'src', d: '조각마다 다른 밝기 (조각 = 같은 값)', ps: [['z', '조각 수', 6, 1, 30, .1]], c: V => `return vec4(vor(s*${V('z')}).y);` },
  dots: { g: 0, n: '점 무늬', ic: '⚪', t: 'src', d: '줄 맞춘 동그란 점', ps: [['z', '촘촘', 20, 3, 80, .5], ['r', '점 크기', .3, .02, .7, .01], ['a', '각도', 45, 0, 90, 1]], c: V => `vec2 q=rot(s,radians(${V('a')}))*${V('z')};float v=1.-smoothstep(${V('r')}-.05,${V('r')}+.05,length(fract(q)-.5));return vec4(v);` },
  check: { g: 0, n: '체크 무늬', ic: '🏁', t: 'src', d: '바둑판 칸', ps: [['z', '칸 수', 10, 1, 60, .5]], c: V => `vec2 q=floor(s*${V('z')});return vec4(mod(q.x+q.y,2.));` },
  ripple: { g: 0, n: '동심원 물결', ic: '🎯', t: 'src', d: '가운데에서 퍼지는 고리 (밀기에 움직임을 달면 퍼져요)', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['f', '고리 수', 12, 1, 60, .5], ['o', '밀기', 0, 0, 1, .01]], c: V => `float v=.5+.5*sin((length(s-vec2(${V('x')},${V('y')}))*${V('f')}-${V('o')})*P2);return vec4(v);` },
  grain: { g: 0, n: '알갱이', ic: '🌾', t: 'src', d: '자글자글한 점 (시간마다 바꾸기 가능)', ps: [['z', '알갱이 크기', 300, 20, 800, 1], ['o', '섞기 번호', 0, 0, 10, 1]], c: V => `return vec4(h1(floor(s*${V('z')})+${V('o')}*17.));` },
  fall: { g: 0, n: '떨어지는 알갱이', ic: '❄️', t: 'src', tm: 1, d: '눈 · 비 · 꽃잎 · 거품처럼 한쪽으로 흘러가는 알갱이', ps: [['w', '모양', 0, ['동그라미', '긴 줄', '별', '하트']], ['z', '촘촘', 10, 2, 40, .5], ['r', '크기', .15, .02, .5, .01], ['n', '많이', .5, 0, 1, .01], ['a', '방향 (도)', 90, 0, 360, 1], ['v', '빠르기', 1, 1, 4, 1], ['j', '흔들림', .2, 0, 1, .01]], c: V => { const w = +V('w'); return `float a=radians(${V('a')});vec2 q=rot(s-SC,1.5708-a)*${V('z')};float c=floor(q.x),h=h1(vec2(c,7.)),m=1.+floor(h*2.),P=floor(${V('v')})*8.;q.y-=T*P*m+floor(h*97.);q.x+=${V('j')}*.3*sin(P2*q.y/P*4.+h*20.);vec2 g=vec2(c,mod(floor(q.y),P)),f=fract(q)-.5;float on=step(1.-${V('n')},h1(g+3.));f-=(h2(g)-.5)*.5;float R=${V('r')}*(.5+.5*h1(g+9.));` + ['float v=smoothstep(R,R*.5,length(f));', 'float v=smoothstep(R*.12,0.,abs(f.x))*smoothstep(R*2.,R,abs(f.y));', 'float v=star(f,R*1.6);', 'vec2 u=f/R*1.25;u.y=.25-u.y;float hv=pow(dot(u,u)-1.,3.)-u.x*u.x*u.y*u.y*u.y;float v=1.-smoothstep(-.02,.02,hv);'][w] + 'return vec4(on*v);'; } },
  spokes: { g: 0, n: '방사 줄무늬', ic: '✴️', t: 'src', d: '한 점에서 사방으로 뻗는 줄 (빛살 · 충격선)', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['n', '줄 수', 24, 3, 120, 1], ['w', '굵기', .3, .02, 1, .01], ['j', '들쭉날쭉', .5, 0, 1, .01], ['o', '돌리기', 0, 0, 1, .005]], c: V => `vec2 q=s-vec2(${V('x')},${V('y')});float a=(atan(q.y,q.x)/P2+.5+${V('o')})*floor(${V('n')}),i=floor(a),f=fract(a);float h=h1(vec2(i,3.));float v=smoothstep(${V('w')}*.5,0.,abs(f-.5))*mix(1.,step(.5,h)*h*2.,${V('j')});return vec4(v);` },
  getr: { g: 0, n: '지금 결과 꺼내기', ic: '🖼', t: 'src', d: '여기까지 섞은 결과를 작업 층으로 (결과를 비추거나 흐리게)', c: () => 'return R(s);' },
  rect: { g: 1, n: '네모 안만', ic: '⬜', t: 'mod', d: '네모난 칸 안만 남겨요 (칠판 · 화면 · 사진틀)', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['w', '가로', .5, .02, 1.5, .005], ['h', '세로', .6, .02, 1.5, .005], ['r', '모서리', .03, 0, .3, .005], ['s', '부드럽게', .005, .001, .2, .001]], c: V => `vec2 q=abs(s-vec2(${V('x')},${V('y')}))-vec2(${V('w')},${V('h')})*.5+${V('r')};float e=length(max(q,0.))+min(max(q.x,q.y),0.)-${V('r')};return W(s)*(1.-smoothstep(-${V('s')},${V('s')},e));` },
  face: { g: 1, n: '그림 한쪽 면만', ic: '🌗', t: 'mod', d: '그림 테두리가 그쪽을 보는 곳만 (윗면 = 눈 쌓이는 곳)', ps: [['w', '면', 0, ['윗면', '아랫면', '왼쪽 면', '오른쪽 면']], ['s', '부드럽게', .3, .02, 1, .01]], c: V => `vec2 g=Sgd(s);float k=${['-g.y', 'g.y', '-g.x', 'g.x'][+V('w')]};return W(s)*smoothstep(.2-${V('s')},.2+${V('s')},k);` },
  band: { g: 1, n: '값 띠만', ic: '🎚', t: 'mod', d: '진하기가 이 사이인 곳만 남겨요 (등고선 · 테두리 줄)', ps: [['a', '부터', .4, 0, 1, .005], ['b', '까지', .6, 0, 1, .005], ['s', '부드럽게', .03, .002, .3, .002]], c: V => `vec4 w=W(s);float v=w.a*Slu(w);float k=smoothstep(${V('a')}-${V('s')},${V('a')},v)*(1.-smoothstep(${V('b')},${V('b')}+${V('s')},v));return vec4(w.rgb/max(w.a,1e-4)*k,k);` },
  mirror: { g: 2, n: '좌우 뒤집기', ic: '🪞', t: 'mod', d: '세로줄을 거울삼아 (반만 비추면 대칭)', ps: [['w', '방법', 0, ['모두 뒤집기', '왼쪽을 오른쪽에', '오른쪽을 왼쪽에']], ['x', '거울 자리', .5, 0, 1, .005]], c: V => { const w = +V('w'), x = V('x'); return w === 0 ? `return W(vec2(2.*${x}-s.x,s.y));` : w === 1 ? `return W(vec2(${x}-abs(s.x-${x}),s.y));` : `return W(vec2(${x}+abs(s.x-${x}),s.y));`; } },
  rot: { g: 2, n: '빙글 돌리기', ic: '🔄', t: 'mod', d: '그림 가운데를 기준으로 돌려요', ps: [['a', '각도', 0, -180, 180, 1]], c: V => `return W(SC+rot(s-SC,radians(${V('a')})));` },
  swirl: { g: 2, n: '소용돌이', ic: '🌀', t: 'mod', d: '가운데일수록 많이 돌아가요', ps: [['k', '세기', 3, -12, 12, .1], ['r', '넓이', .4, .05, 1.2, .01]], c: V => `vec2 q=s-SC;float t=max(0.,1.-length(q)/${V('r')});return W(SC+rot(q,${V('k')}*t*t));` },
  bulge: { g: 2, n: '볼록 렌즈', ic: '🔎', t: 'mod', d: '동그랗게 부풀리거나 (+) 오목하게 (−)', ps: [['x', '가운데 가로', .5, 0, 1, .005], ['y', '가운데 세로', .42, 0, 1, .005], ['r', '넓이', .3, .02, 1, .005], ['k', '세기', .3, -.9, 1.5, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')}),q=s-c;float l=length(q)/${V('r')};return W(l<1.?c+q*pow(max(l,.001),${V('k')}):s);` },
  aff: { g: 2, n: '늘이고 기울이기', ic: '⏢', t: 'mod', d: '가로 · 세로로 늘이고 비스듬히 (그림자 · 창문 빛)', ps: [['x', '기준 가로', .5, 0, 1, .005], ['y', '기준 세로', .72, 0, 1, .005], ['sx', '가로', 1, .1, 3, .01], ['sy', '세로', 1, .05, 3, .01], ['k', '기울기', 0, -3, 3, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')}),q=s-c;q.x-=q.y*${V('k')};return W(c+q/vec2(${V('sx')},${V('sy')}));` },
  pix: { g: 2, n: '모자이크', ic: '🟫', t: 'mod', d: '네모 칸으로 뭉뚱그려요', ps: [['z', '칸 수', 40, 4, 200, 1]], c: V => `return W((floor(s*${V('z')})+.5)/${V('z')});` },
  nwarp: { g: 2, n: '울퉁불퉁 휘기', ic: '🫠', t: 'mod', d: '구름 무늬대로 이리저리 밀어요 (일렁임에 움직임 = 아지랑이)', ps: [['z', '크기', 4, .5, 20, .1], ['k', '세기', .02, 0, .15, .001], ['o', '일렁임', 0, 0, 6.283, .01]], c: V => `vec2 q=s*${V('z')}+vec2(cos(${V('o')}),sin(${V('o')}))*1.5;return W(s+(vec2(vn(q),vn(q+19.7))-.5)*2.*${V('k')});` },
  tile: { g: 2, n: '반복하기', ic: '🔁', t: 'mod', d: '층을 바둑판처럼 되풀이해요', ps: [['z', '몇 번', 3, 1, 12, 1]], c: V => `return W(SC+(fract((s-SC)*${V('z')}/.6+.5)-.5)*.6);` },
  rep: { g: 3, n: '값 되풀이', ic: '〽️', t: 'mod', d: '진하기를 여러 번 되풀이해 등고선처럼 (판 · 거리와 같이)', ps: [['n', '몇 번', 6, 1, 30, .5], ['o', '밀기', 0, 0, 1, .01], ['w', '모양', 0, ['물결', '톱니', '줄']]], c: V => { const f = `(w.a*Slu(w)*${V('n')}-${V('o')})`; return `vec4 w=W(s);float v=${['.5+.5*cos(P2*' + f + ')', 'fract(' + f + ')', 'step(.5,fract(' + f + '))'][+V('w')]};return vec4(v);`; } },
  opaq: { g: 3, n: '꽉 채우기', ic: '⬛', t: 'mod', d: '옅은 곳을 바탕색으로 채워 불투명하게 (판 · 무늬를 색으로 쓸 때)', ps: [['c', '바탕색', '#000000']], c: V => `vec4 w=W(s);return vec4(w.rgb+${V('c')}*(1.-w.a),1.);` },
  inv: { g: 3, n: '색 반전', ic: '🔳', t: 'mod', d: '밝은 곳 ↔ 어두운 곳', c: () => 'vec4 w=W(s);return vec4((1.-w.rgb/max(w.a,1e-4))*w.a,w.a);' },
  hue: { g: 3, n: '색 돌리기', ic: '🎡', t: 'mod', d: '색 바퀴를 돌려요 (움직임 = 무지개처럼)', ps: [['a', '돌리기', 0, 0, 1, .005]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);const vec3 k=vec3(.57735);float a=${V('a')}*P2;c=c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));return vec4(clamp(c,0.,1.)*w.a,w.a);` },
  rainbow: { g: 3, n: '무지개 색으로', ic: '🌈', t: 'mod', d: '진하기를 무지개 색으로 바꿔요', ps: [['o', '밀기', 0, 0, 1, .005], ['f', '몇 바퀴', 1, .2, 6, .1]], c: V => `vec4 w=W(s);return vec4(pal(w.a*Slu(w)*${V('f')}+${V('o')})*w.a,w.a);` },
  post: { g: 3, n: '색 단계', ic: '📶', t: 'mod', d: '색을 몇 계단으로 뚝뚝 끊어요 (만화 · 판화)', ps: [['n', '계단', 4, 2, 12, 1]], c: V => `vec4 w=W(s);vec3 c=floor(w.rgb/max(w.a,1e-4)*${V('n')}+.5)/${V('n')};return vec4(c*w.a,w.a);` },
  sat: { g: 3, n: '선명하게', ic: '💎', t: 'mod', d: '색을 진하게 (+) · 옅게 (−)', ps: [['k', '세기', .5, -1, 2, .01]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);c=clamp(mix(vec3(Slu(w)),c,1.+${V('k')}),0.,1.);return vec4(c*w.a,w.a);` },
  split: { g: 3, n: '색 어긋남', ic: '🎞', t: 'mod', r: 3, d: '빨강 · 파랑을 옆으로 밀어요 (3D 안경 · 글리치)', ps: [['l', '거리', .01, 0, .06, .001], ['a', '방향 (도)', 0, 0, 360, 1]], c: V => `vec2 d=vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')};vec4 r=W(s+d),g=W(s),b=W(s-d);return vec4(r.r,g.g,b.b,max(max(r.a,g.a),b.a));` },
  edge: { g: 4, n: '윤곽선', ic: '✏️', t: 'mod', r: 4, d: '층의 경계 (안쪽 선 = 밝기 경계도) 만 선으로', ps: [['w', '굵기', .004, .001, .02, .0005], ['k', '안쪽 선', 0, 0, 4, .05], ['c', '선 색', '#3a2a2a']], c: V => `float w=${V('w')};vec4 a=W(s+vec2(w,0.)),b=W(s-vec2(w,0.)),c=W(s+vec2(0.,w)),d=W(s-vec2(0.,w));float e=abs(a.a-b.a)+abs(c.a-d.a)+${V('k')}*(abs(a.a*Slu(a)-b.a*Slu(b))+abs(c.a*Slu(c)-d.a*Slu(d)));e=clamp(e*1.5,0.,1.);return vec4(${V('c')},1.)*e;` },
  light: { g: 4, n: '입체 빛', ic: '💡', t: 'mod', d: '그림이 볼록하다고 보고 빛을 비춰요 (풍선 · 젤리 · 금속)', ps: [['a', '빛 방향 (도)', 225, 0, 360, 1], ['k', '볼록함', 1, 0, 4, .01], ['l', '밝기', .6, 0, 2, .01], ['h', '반짝점', .6, 0, 2, .01]], c: V => `vec4 w=W(s);vec3 n=Snn(s,${V('k')});float a=radians(${V('a')});vec3 L=normalize(vec3(cos(a),sin(a),.9));float df=dot(n,L),sp=pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),24.);vec3 c=w.rgb*(1.+(df-.7)*${V('l')})+vec3(sp*${V('h')})*w.a;return vec4(clamp(c,0.,1.),w.a);` },
  shine: { g: 4, n: '금속 반사결', ic: '🥄', t: 'mod', d: '볼록한 겉면에 주변이 비친 줄무늬 (움직임 = 결이 흘러요)', ps: [['k', '볼록함', 4, 0, 8, .01], ['o', '흐르기', 0, 0, 6.283, .01], ['m', '세기', .7, 0, 1, .01]], c: V => `vec4 w=W(s);vec3 n=Snn(s,${V('k')});float e=env(vec3(n.x,n.y+(s.y-SC.y)*2.7,n.z),${V('o')});vec3 g=mix(vec3(.12,.14,.22),vec3(.8,.86,.95),smoothstep(.1,.75,e))+smoothstep(.8,1.,e)*.5;return vec4(mix(w.rgb,min(g,1.)*w.a,${V('m')}),w.a);` },
  rays: { g: 4, n: '빛줄기', ic: '🌟', t: 'mod', r: 12, d: '한 점에서 퍼지는 빛살 (층을 그 점 쪽으로 끌어요)', ps: [['x', '빛 자리 가로', .5, -.5, 1.5, .005], ['y', '빛 자리 세로', -.1, -.8, 1.5, .005], ['l', '길이', .4, 0, 1, .01]], c: V => `vec2 c=vec2(${V('x')},${V('y')});vec4 m=vec4(0.);for(int i=0;i<12;i++){float f=float(i)/11.;m+=W(mix(s,c,f*${V('l')}))*(1.-f);}return m/6.5;` },
  sway: { g: 7, n: '출렁 옮기기', ic: '↔️', t: 'mod', tm: 1, d: '한 방향으로 왔다 갔다 (둥실둥실 · 흔들흔들)', ps: [['a', '방향 (도)', 90, 0, 360, 1], ['l', '거리', .02, 0, .2, .001], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `float t=sin(P2*T*floor(${V('n')}));return W(s-vec2(cos(radians(${V('a')})),sin(radians(${V('a')})))*${V('l')}*t);` },
  bounce: { g: 7, n: '통통 튀기', ic: '🏀', t: 'mod', tm: 1, d: '바닥을 치고 위로 튀어 올라요', ps: [['h', '높이', .04, 0, .3, .001], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `return W(s+vec2(0.,${V('h')}*abs(sin(3.14159265*T*floor(${V('n')})))));` },
  pulse: { g: 7, n: '두근두근', ic: '💓', t: 'mod', tm: 1, d: '커졌다 작아졌다 (숨쉬기)', ps: [['k', '크기', .05, 0, .5, .005], ['y', '기준 높이', .42, 0, 1, .005], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `vec2 c=vec2(.5,${V('y')});float k=1.+${V('k')}*sin(P2*T*floor(${V('n')}));return W(c+(s-c)/k);` },
  rock: { g: 7, n: '흔들 돌리기', ic: '🎐', t: 'mod', tm: 1, d: '기준점을 잡고 좌우로 기울어요 (시계추)', ps: [['a', '각도', 10, 0, 60, .5], ['y', '기준 높이', .72, 0, 1, .005], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `vec2 c=vec2(.5,${V('y')});return W(c+rot(s-c,radians(${V('a')})*sin(P2*T*floor(${V('n')}))));` },
  spin: { g: 7, n: '빙글빙글', ic: '🌀', t: 'mod', tm: 1, d: '계속 한 방향으로 돌아요', ps: [['w', '방향', 0, ['시계 방향', '반대 방향']], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `return W(SC+rot(s-SC,P2*T*floor(${V('n')})*${+V('w') ? '-1.' : '1.'}));` },
  shake: { g: 7, n: '덜덜 떨기', ic: '📳', t: 'mod', tm: 1, d: '여기저기 마구 떨어요 (지진 · 깜짝)', ps: [['a', '세기', .008, 0, .05, .0005], ['n', '한 바퀴에 몇 번', 12, 2, 30, 1]], c: V => `vec2 o=(h2(vec2(floor(T*floor(${V('n')})),3.))-.5)*2.*${V('a')};return W(s-o);` },
  blink: { g: 7, n: '깜박이기', ic: '💡', t: 'mod', tm: 1, d: '켜졌다 꺼졌다', ps: [['r', '켜진 시간', .5, .05, .95, .01], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `return W(s)*step(fract(T*floor(${V('n')})),${V('r')});` },
  fade: { g: 7, n: '옅어졌다 짙어지기', ic: '🌗', t: 'mod', tm: 1, d: '스르르 옅어졌다가 다시 짙어져요', ps: [['k', '가장 옅을 때', 0, 0, 1, .01], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `return W(s)*mix(${V('k')},1.,.5+.5*cos(P2*T*floor(${V('n')})));` },
  wob: { g: 7, n: '일렁이기', ic: '🌊', t: 'mod', tm: 1, d: '물속처럼 여기저기 일렁여요', ps: [['a', '세기', .006, 0, .04, .0005], ['f', '촘촘', 20, 2, 80, .5], ['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `float t=P2*T*floor(${V('n')});return W(s+vec2(sin(s.y*${V('f')}+t),cos(s.x*${V('f')}+t))*${V('a')});` },
  hcyc: { g: 7, n: '색 바뀌기', ic: '🎨', t: 'mod', tm: 1, d: '색 바퀴를 계속 돌려요 (무지개처럼 바뀌어요)', ps: [['n', '한 바퀴에 몇 번', 1, 1, 4, 1]], c: V => `vec4 w=W(s);vec3 c=w.rgb/max(w.a,1e-4);const vec3 k=vec3(.57735);float a=P2*T*floor(${V('n')});c=c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));return vec4(clamp(c,0.,1.)*w.a,w.a);` },
  put: { g: 6, n: '📦 담아두기', ic: '📥', t: 'put', d: '지금 작업 층을 칸에 넣어 둬요 (작업 층은 그대로)', ps: [['k', '칸', 0, ['가', '나', '다']]] },
  getp: { g: 6, n: '📦 꺼내기', ic: '📤', t: 'src', d: '담아 둔 칸을 새 작업 층으로', ps: [['k', '칸', 0, ['가', '나', '다']]], rs: 1, c: () => 'return S(s);' },
  pwarp: { g: 6, n: '📦 칸으로 휘기', ic: '🫗', t: 'mod', rs: 4, d: '담아 둔 칸의 진하기 굴곡대로 층을 휘어요 (유리 · 물방울 · 아지랑이)', ps: [['k', '칸', 0, ['가', '나', '다']], ['l', '세기', .03, -.15, .15, .001]], c: V => `const float e=.004;vec4 a=S(s+vec2(e,0.)),b=S(s-vec2(e,0.)),c=S(s+vec2(0.,e)),d=S(s-vec2(0.,e));vec2 g=vec2(a.a*Slu(a)-b.a*Slu(b),c.a*Slu(c)-d.a*Slu(d));return W(s-g*${V('l')}*30.);` },
  pmask: { g: 6, n: '📦 칸으로 가리기', ic: '🎭', t: 'mod', rs: 1, d: '담아 둔 칸이 진한 곳만 남겨요 (뒤집기 = 옅은 곳만)', ps: [['k', '칸', 0, ['가', '나', '다']], ['w', '방법', 0, ['진한 곳만', '옅은 곳만']]], c: V => `vec4 m=S(s);float v=m.a*Slu(m);return W(s)*${+V('w') ? '(1.-v)' : 'v'};` },
  pjoin: { g: 6, n: '📦 칸과 합치기', ic: '➕', t: 'mod', rs: 1, d: '작업 층과 담아 둔 칸을 셈으로 합쳐요 (무늬 두 개 → 새 무늬)', ps: [['k', '칸', 0, ['가', '나', '다']], ['w', '셈', 0, ['곱하기', '더하기', '빼기', '큰 쪽', '작은 쪽', '칸을 위에']]], c: V => `vec4 a=W(s),b=S(s);return clamp(${['a*b', 'a+b', 'a-b', 'max(a,b)', 'min(a,b)', 'b+a*(1.-b.a)'][+V('w')]},0.,1.);` },
  mix: { g: 5, n: '섞기', ic: '🧷', t: 'mix', d: '지금 작업 층을 그림에 섞어요', ps: [['m', '섞는 법', 0, ['위에 덮기', '뒤에 깔기', '빛 더하기', '곱하기', '그림 안에만', '바꾸기']], ['a', '섞는 양', 1, 0, 1, .01]] }
};
const MODE = ['Sov', 'Sun', 'Sad', 'Smu', 'Sat', 'Srp'], MVN = ['출렁이기', '흐르기', '깜박이기'], PTN = ['구름', '세로', '가로', '동그라미'], MAXL = 40, HEAVY = 6000;
const isCol = q => typeof q[2] === 'string', isSel = q => Array.isArray(q[3]);
/* 그림 가운데 = (0.5, 0.42) · 긴 쪽 = 0.6 인 칸 (s) ↔ envfx 세상 (p · 긴 쪽 400) */
const PRE = `const vec2 SC=vec2(.5,.42);const float SK=.0015;
vec4 Sim(vec2 s){return ob((s-SC)/SK,0.);}vec4 Simb(vec2 s,float l){return obb((s-SC)/SK,l);}float Shh(vec2 s){vec2 p=(s-SC)/SK;return max(abs(p.x),abs(p.y))>298.?0.:hh(p);}vec3 Snn(vec2 s,float k){return nn((s-SC)/SK,k);}vec2 Sgd(vec2 s){return gd((s-SC)/SK);}vec4 SZ(vec2 s){return vec4(0.);}float Sd(vec2 s){vec2 p=(s-SC)/SK;return max(abs(p.x),abs(p.y))>298.?1.:sd(p)*SK;}float Slu(vec4 w){return dot(w.rgb/max(w.a,1e-4),vec3(.3,.59,.11));}
vec4 Sov(vec4 R,vec4 W,float a){W*=a;return W+R*(1.-W.a);}vec4 Sun(vec4 R,vec4 W,float a){W*=a;return R+W*(1.-R.a);}
vec4 Sad(vec4 R,vec4 W,float a){W*=a;return vec4(min(R.rgb+W.rgb,1.),max(R.a,W.a));}vec4 Smu(vec4 R,vec4 W,float a){vec3 c=W.rgb/max(W.a,1e-4);return vec4(R.rgb*mix(vec3(1.),c,W.a*a),R.a);}
vec4 Sat(vec4 R,vec4 W,float a){W*=a*R.a;return W+R*(1.-W.a);}vec4 Srp(vec4 R,vec4 W,float a){return mix(R,W,a);}
`;
/* ---- 새 단계 · 받은 값 고치기 ---- */
function mk(t) { const d = D[t]; if (!d) return null; const s = { t, on: true, v: {}, at: {} }; (d.ps || []).forEach(q => { s.v[q[0]] = q[2]; }); return s; }
const num = (v, a, b, dv) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : dv; };
function clean(st) {
  const L = Array.isArray(st && st.L) ? st.L : []; const out = { v: 1, L: [] };
  L.slice(0, MAXL).forEach(x => { const d = x && D[x.t]; if (!d) return; const s = mk(x.t); s.on = x.on !== false; const v = x.v || {}, at = x.at || {};
    (d.ps || []).forEach(q => { const k = q[0];
      if (isCol(q)) { s.v[k] = /^#[0-9a-f]{6}$/i.test(v[k]) ? v[k].toLowerCase() : q[2]; return; }
      if (isSel(q)) { s.v[k] = Math.round(num(v[k], 0, q[3].length - 1, q[2])); return; }
      s.v[k] = num(v[k], q[3], q[4], q[2]); const a = at[k]; if (!a || typeof a !== 'object') return;
      if (a.k === 'mv') s.at[k] = { k: 'mv', w: Math.round(num(a.w, 0, 2, 0)), n: Math.round(num(a.n, 1, 4, 1)), lo: num(a.lo, q[3], q[4], q[3]), hi: num(a.hi, q[3], q[4], q[4]) };
      else if (a.k === 'pt') s.at[k] = { k: 'pt', w: Math.round(num(a.w, 0, 3, 0)), z: num(a.z, .5, 8, 2), lo: num(a.lo, q[3], q[4], q[3]), hi: num(a.hi, q[3], q[4], q[4]) }; });
    out.L.push(s); });
  if (st && st.upto != null) { const u = Math.round(+st.upto); if (u >= 0 && u < out.L.length) out.upto = u; }
  return out;
}
/* ---- 엮기 : 모양 (sig) 이 같으면 한 번만 · 값 = NP 칸 (차례대로) ---- */
function slots(st, cb) { let n = 0; const take = k => { const i = n; n += k; return i; };
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; (D[s.t].ps || []).forEach(q => { const k = q[0]; if (isSel(q)) return; if (isCol(q)) { cb(take(3), s, q, 'c'); return; } const a = s.at[k]; if (!a) { cb(take(1), s, q, 'v'); return; } cb(take(3), s, q, a.k); }); });
  return n; }
const NP = i => `NP[${i >> 2}].${'xyzw'[i & 3]}`;
function build(st) {
  const ref = new Map(); const n = slots(st, (i, s, q, k) => { if (!ref.has(s)) ref.set(s, {}); ref.get(s)[q[0]] = [i, k]; });
  if (n > 256) throw new Error('값이 너무 많아요 (부품을 줄여 주세요)');
  /* 함수 줄 : W 작업 층 (W0 = 내 그림) · R 결과 (R0 = 내 그림 · 섞을 때마다 새 R) · 칸 = 담아 둔 W 이름 · 무게 C = 그 함수 한 번에 그림을 읽는 횟수 */
  let pre = PRE + 'vec4 W0(vec2 s){return Sim(s);}\nvec4 R0(vec2 s){return Sim(s);}\n', prev = 'W0', rv = 'R0', w = 0, r = 0, mv = false, dirty = false; const C = { W0: 1, R0: 1, SZ: 0 }, box = ['SZ', 'SZ', 'SZ'];
  st.L.forEach((s, si) => { if (!s.on || (st.upto != null && si > st.upto)) return; const d = D[s.t], R = ref.get(s) || {};
    const V = k => { const q = d.ps.find(x => x[0] === k); if (isSel(q)) return String(s.v[k]); const [i, kk] = R[k]; if (kk === 'c') return `vec3(${NP(i)},${NP(i + 1)},${NP(i + 2)})`; if (kk === 'v') return NP(i);
      const lo = NP(i), hi = NP(i + 1), z = NP(i + 2), a = s.at[k];
      if (kk === 'mv') { mv = true; const t = `(${z}*T)`; return `(${lo}+(${hi}-${lo})*${a.w === 0 ? `(.5+.5*sin(P2*${t}))` : a.w === 1 ? `fract(${t})` : `step(.5,fract(${t}))`})`; }
      return `(${lo}+(${hi}-${lo})*${['clamp(fb(s*' + z + '*3.),0.,1.)', 's.y', 's.x', 'clamp(length(s-SC)*2.,0.,1.)'][a.w]})`; };
    if (d.t === 'put') { box[s.v.k] = prev; return; }
    if (d.t === 'mix') { r++; const nm = 'R' + r; pre += `vec4 ${nm}(vec2 s){return ${MODE[s.v.m]}(${rv}(s),${prev}(s),${V('a')});}\n`; C[nm] = 1 + C[rv] + C[prev]; rv = nm; dirty = false; return; }
    if (d.tm || s.t === 'spark') mv = true; const sl = d.ps && d.ps.find(q => q[0] === 'k' && isSel(q) && q[3][0] === '가') ? box[s.v.k] : 'SZ';
    const body = d.c(V), reads = d.t === 'src' ? 0 : d.r || 1; w++; const nm = 'W' + w;
    pre += `vec4 ${nm}(vec2 s){${body.replace(/\bW\(/g, prev + '(').replace(/\bS\(/g, sl + '(').replace(/\bR\(/g, rv + '(')}}\n`;
    C[nm] = 1 + reads * C[prev] + (d.rs || 0) * C[sl] + (s.t === 'getr' ? C[rv] : 0); prev = nm; dirty = true; });
  let out = rv; if (dirty) { pre += `vec4 RZ(vec2 s){return Sov(${rv}(s),${prev}(s),1.);}\n`; C.RZ = 1 + C[rv] + C[prev]; out = 'RZ'; }
  const total = C[out]; if (total > HEAVY) throw new Error('너무 무거워요 (번지기 · 빛 번짐 · 흐림 · 빛줄기 · 칸 쓰기를 줄여 주세요)');
  return { pre, gl: `return ${out}(SC+p*SK);`, mv, n, total };
}
const sig = st => JSON.stringify(st.L.map((s, i) => !s.on || (st.upto != null && i > st.upto) ? 0 : [s.t, (D[s.t].ps || []).filter(isSel).map(q => s.v[q[0]]), Object.keys(s.at).sort().map(k => [k, s.at[k].k, s.at[k].w])]));
const npv = st => { const a = new Float32Array(256), c = clean(st); slots(c, (i, s, q, k) => { const v = s.v[q[0]];
  if (k === 'c') { const n = parseInt(v.slice(1), 16); a[i] = (n >> 16 & 255) / 255; a[i + 1] = (n >> 8 & 255) / 255; a[i + 2] = (n & 255) / 255; return; }
  if (k === 'v') { a[i] = v; return; } const at = s.at[q[0]]; a[i] = at.lo; a[i + 1] = at.hi; a[i + 2] = k === 'mv' ? at.n : at.z; }); return a; };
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
  async get(id) { const C = coll(); const it = C ? await collItem(C, id) : null; return it && it.st ? { st: clean(it.st), nm: String(it.nm || '').slice(0, 30) } : it; },
  async save(id, item, th) { tryOn(); const C = coll(); if (!C) throw new Error('ready'); const v = { st: clean(item.st), nm: String(item.nm || '').slice(0, 30) }, x = { f: 1, s: 1, nm: v.nm }; if (id) { await collSet(C, id, v, th, x); return id; } return collAdd(C, v, th, x); },
  async drop(id) { tryOn(); const C = coll(); if (C) await collRemove(C, id); }
};
window.StackFx = { G, GO, D, MODE, MVN, PTN, mk, clean, reg, weight, isCol, isSel, store, err: '' };
})();
