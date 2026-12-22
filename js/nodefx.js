/* 말랑달콤 다이어리 - js/nodefx.js
   🧩 필터 만들기 노드 (도련 12-22 '어려운 셰이더를 평범한 사람도 이해하면서 창작' · '부품을 눌러 밑바닥까지')
   - 노드 = 셰이더 함수 하나 (위치 p 를 받아 vec4 를 돌려줘요) · 그림 = 색 (알파 곱함) · 값 = vec4(x) · 위치 = vec4(x, y, 0, 0) (0 ~ 1 · 위로 갈수록 1)
   - ① 기본 함수 · ② 언어 틀 · ③ 바깥 재료 = WebGL 셰이더에 원래 있는 것 (BASE) · 만든 부품 (PART) = 기본으로 조립한 것 (글 한 줄 src → 안쪽 노드 · 눌러서 밑바닥까지 볼 수 있어요)
   - 그래프 g = { n: [{ id, t, i: [들어오는 노드 id], p: [막대 값], x, y, s 놓은 차례 }] } · 'g' = 내 그림 · 'out' = 종이 (결과)
   - 그리기 = js/envfx.js (envfxmore 의 HD 위에 함수들 · 막대 값 = NP 유니폼) · EnvFx.kind({ k, g }) 가 처음 볼 때 저절로 엮어요
   - 자동 연결 = NodeFx.auto (도련 12-22 '선은 사람이 잇지 않고 놓으면 알아서') */
(function () {
    'use strict';
    const SL = (n, d, a, b, st, lw, rw) => [n, d, a, b, st || .01, null, lw || '', rw || ''], MD = (n, o, d) => [n, d || 0, 0, o.length - 1, 1, o];
    const PAL = ['분홍', '노랑', '하늘', '연두', '보라', '하양', '검정', '주황'];
    const HEX = [0xff8cbf, 0xffd84d, 0x73bfff, 0x99e673, 0xb88cff, 0xffffff, 0x221a22, 0xff9a40], CL = (n, i) => [n, HEX[i || 0], 0, 16777215, 1, 'color'];   /* 🎨 색 = 단추 하나 (도련 12-22 '색 고르는 버튼 1개로') · 값 = 0xRRGGBB 숫자 하나 */
    /* ---- ①②③ 밑바닥 (WebGL 에 원래 있는 것) : [글쇠, 이름, 묶음, GLSL 이름, 한 줄, 들어오는 것 [이름, 모양, 비었을 때], 나가는 모양, 막대, 몸통, 보기 (? 창에서 넣어 볼 것)] ---- */
    const B = {}, BL = [];
    const b = (k, n, gr, gn, d, ins, out, ps, f, demo, o) => { B[k] = Object.assign({ k, n, gr, gn, d, ins, out, ps: ps || [], f, demo: demo || [], base: 1 }, o || {}); BL.push(k); };
    const I1 = (f, d) => [['값', '*', d || 'Z']], I2 = (a, c) => [['가', '*', a || 'Z'], ['나', '*', c || 'Z']];
    const G1 = '① 삼각 (왕복 · 방향)', G2 = '① 되풀이 · 계단', G3 = '① 자르기 · 접기 · 섞기', G4 = '① 곡선 · 휘기', G5 = '① 거리 · 방향', G6 = '① 그림 읽기', G7 = '① 옆 칸과 차이', G8 = '① 계산 기호 · 숫자', LF = '② 언어 틀', MT = '③ 바깥 재료';
    const CK = 'clock()', UX = 'x(uv())', UY = 'y(uv())';
    /* ③ 바깥 재료 */
    b('GOM', '내 그림', MT, 'sampler2D', '그림을 셰이더에 올려요 (텍스처)', [], 'c', [], () => 'return ob(p,0.);');
    b('TIME', '시간', MT, 'uniform float time', '0 → 1 로 흘러요 (1초에 한 바퀴)', [], 'n', [], () => 'return vec4(T);');
    b('UNI', '막대 값', MT, 'uniform float', '밖에서 넣어 주는 숫자 (막대로 바꿔요)', [], 'n', [SL('값', .5, 0, 1, 0, '0', '1')], (I, K) => `return vec4(${K[0]});`);
    b('UV', '위치', MT, 'uv', '칸마다 자기 위치 (왼쪽 0 → 오른쪽 1 · 아래 0 → 위 1) · 그대로면 곰도 그대로', [], 'v', [], () => 'return vec4(U2(p),0.,0.);');
    b('SD', '거리 지도', MT, 'sampler2D 거리', '그림 테두리까지 거리 (밖 + · 안 −) · 미리 계산해서 넣어요', [], 'n', [], () => 'return vec4(sd(p)/100.);');
    b('HH', '볼록 지도', MT, 'sampler2D 높이', '그림 가운데일수록 볼록 (0 ~ 1) · 미리 계산해서 넣어요', [], 'n', [], () => 'return vec4(hh(p));');
    /* ① 기본 함수 */
    const f1 = g => I => `return ${g.replace(/A/g, I[0] + '(p)')};`, f2 = g => I => `return ${g.replace(/A/g, I[0] + '(p)').replace(/Q/g, I[1] + '(p)')};`;
    b('SIN', '왕복 (사인)', G1, 'sin', '바늘을 −1 ↔ 1 왕복으로', I1(), '*', [], f1('sin(A)'), [CK]);
    b('COS', '늦은 왕복 (코사인)', G1, 'cos', '사인보다 한 박자 먼저', I1(), '*', [], f1('cos(A)'), [CK]);
    b('TAN', '치솟기 (탄젠트)', G1, 'tan', '한쪽으로 치솟았다 돌아와요', I1(), '*', [], f1('clamp(tan(A),-20.,20.)'), [CK]);
    b('ASIN', '되돌리기 (아크사인)', G1, 'asin', '사인을 거꾸로', I1(), '*', [], f1('asin(clamp(A,-1.,1.))'), ['sin(' + CK + ')']);
    b('ACOS', '되돌리기 (아크코사인)', G1, 'acos', '코사인을 거꾸로', I1(), '*', [], f1('acos(clamp(A,-1.,1.))'), ['sin(' + CK + ')']);
    b('ATAN', '방향 (아크탄젠트)', G1, 'atan', '세로 · 가로 → 몇 도 방향인지', I2(), '*', [], f2('atan(A,Q)'), [UY + '-0.5', UX + '-0.5']);
    b('SINH', '쌍곡 사인', G1, 'sinh', '가운데는 완만 · 끝은 확', I1(), '*', [], f1('clamp(sinh(A),-50.,50.)'), [UX + '*4.-2.']);
    b('COSH', '쌍곡 코사인', G1, 'cosh', '그릇 모양으로 올라가요', I1(), '*', [], f1('clamp(cosh(A),-50.,50.)'), [UX + '*4.-2.']);
    b('TANH', '쌍곡 탄젠트', G1, 'tanh', '−1 과 1 사이로 부드럽게 눌러요', I1(), '*', [], f1('tanh(A)'), [UX + '*6.-3.']);
    b('RAD', '도 → 라디안', G1, 'radians', '360도 = 한 바퀴 (6.28)', I1(), '*', [], f1('radians(A)'), [UX + '*360.']);
    b('DEG', '라디안 → 도', G1, 'degrees', '6.28 = 360도', I1(), '*', [], f1('degrees(A)'), [UX + '*6.28']);
    b('FRACT', '톱니 (소수 부분)', G2, 'fract', '1 이 되면 0 으로 돌아가요', I1(), '*', [], f1('fract(A)'), [UX + '*4.']);
    b('MOD', '되풀이 (나머지)', G2, 'mod', '나 만큼씩 되풀이', I2('Z', 'O'), '*', [], f2('mod(A,Q)'), [UX + '*4.']);
    b('FLOOR', '계단 내림', G2, 'floor', '소수를 버리고 아래 계단으로', I1(), '*', [], f1('floor(A)'), [UX + '*4.']);
    b('CEIL', '계단 올림', G2, 'ceil', '위 계단으로 올려요', I1(), '*', [], f1('ceil(A)'), [UX + '*4.']);
    b('ROUND', '반올림', G2, 'round', '가까운 계단으로', I1(), '*', [], f1('floor(A+.5)'), [UX + '*4.']);
    b('TRUNC', '0 쪽으로 자르기', G2, 'trunc', '소수를 그냥 떼요', I1(), '*', [], f1('trunc(A)'), [UX + '*4.-2.']);
    b('STEP', '스위치', G2, 'step', '가 보다 크면 1 · 작으면 0', I2('H', 'Z'), '*', [], f2('step(A,Q)'), ['', UX]);
    b('SSTEP', '부드러운 스위치', G2, 'smoothstep', '가 → 나 사이에서 0 → 1 로 부드럽게', [['가', '*', 'Z'], ['나', '*', 'O'], ['값', '*', 'Z']], '*', [], I => `return smoothstep(${I[0]}(p),${I[1]}(p),${I[2]}(p));`, ['', '', UX]);
    b('ABS', '접기 (절댓값)', G3, 'abs', '− 를 + 로 접어요', I1(), '*', [], f1('abs(A)'), ['sin(' + CK + ')']);
    b('SIGN', '부호', G3, 'sign', '+ 면 1 · − 면 −1', I1(), '*', [], f1('sign(A)'), ['sin(' + CK + ')']);
    b('MIN', '작은 쪽', G3, 'min', '둘 중 작은 값', I2('Z', 'H'), '*', [], f2('min(A,Q)'), [UX]);
    b('MAX', '큰 쪽', G3, 'max', '둘 중 큰 값', I2('Z', 'H'), '*', [], f2('max(A,Q)'), [UX]);
    b('CLAMP', '범위 자르기', G3, 'clamp', '아래 ~ 위 사이로 잘라요', [['값', '*', 'Z'], ['아래', '*', 'Z'], ['위', '*', 'O']], '*', [], I => `return clamp(${I[0]}(p),${I[1]}(p),${I[2]}(p));`, ['sin(' + CK + ')*2.']);
    b('MIX', '섞기', G3, 'mix', '가 와 나 를 얼마나 만큼 섞어요', [['가', '*', 'Z'], ['나', '*', 'O'], ['얼마나', '*', 'H']], '*', [], I => `return mix(${I[0]}(p),${I[1]}(p),${I[2]}(p));`, ['img()', 'rgba(1.,.85,.3,1.)', UX]);
    b('POW', '휘기 (거듭제곱)', G4, 'pow', '가 를 나 번 곱해요 (1 보다 크면 늦게 올라가요)', I2('Z', 'T2'), '*', [], f2('pow(abs(A),Q)'), [UX]);
    b('SQRT', '제곱근', G4, 'sqrt', '빨리 올라갔다 천천히', I1(), '*', [], f1('sqrt(abs(A))'), [UX]);
    b('ISQRT', '제곱근 나누기', G4, 'inversesqrt', '1 ÷ 제곱근', I1(), '*', [], f1('inversesqrt(max(abs(A),1e-4))'), [UX + '+0.1']);
    b('EXP', '확 커지기 (지수)', G4, 'exp', '갈수록 빨리 커져요', I1(), '*', [], f1('min(exp(A),1e4)'), [UX + '*2.-1.']);
    b('EXP2', '2 의 거듭제곱', G4, 'exp2', '1 → 2 → 4 → 8', I1(), '*', [], f1('min(exp2(A),1e4)'), [UX + '*3.']);
    b('LOG', '천천히 (로그)', G4, 'log', '갈수록 천천히 커져요', I1(), '*', [], f1('log(max(A,1e-4))'), [UX + '*3.']);
    b('LOG2', '2 로 몇 번', G4, 'log2', '8 → 3 · 4 → 2', I1(), '*', [], f1('log2(max(A,1e-4))'), [UX + '*8.']);
    b('LEN', '길이', G5, 'length', '위치가 0 에서 얼마나 먼지', [['위치', '*', 'UV']], 'n', [], I => `return vec4(length(${I[0]}(p).xy));`, ['uv()-vec2(.5,.5)']);
    b('DIST', '두 점 거리', G5, 'distance', '가 와 나 사이 거리', [['가', '*', 'UV'], ['나', '*', 'Z']], 'n', [], I => `return vec4(distance(${I[0]}(p).xy,${I[1]}(p).xy));`, ['', 'vec2(.5,.5)']);
    b('DOT', '방향 맞춤 (내적)', G5, 'dot', '같은 쪽이면 크고 반대면 −', I2(), 'n', [], I => `return vec4(dot(${I[0]}(p),${I[1]}(p)));`, ['img()', 'rgba(.3,.59,.11,0.)']);
    b('NORM', '길이 1 로', G5, 'normalize', '화살표 길이를 모두 1로 · 어느 쪽을 보는지만 남아요', [['위치', 'v', 'UV']], 'v', [], I => `return vec4(normalize(${I[0]}(p).xy+1e-6),0.,0.);`, ['uv()-vec2(.5,.5)']);
    b('REFL', '반사', G5, 'reflect', '화살표가 벽 (나) 에 공처럼 튕긴 방향', [['방향', 'v', 'UV'], ['벽', 'v', 'Z']], 'v', [], I => `return vec4(reflect(${I[0]}(p).xy,normalize(${I[1]}(p).xy+vec2(0.,1e-6))),0.,0.);`, ['uv()-vec2(.5,.5)', 'vec2(0.,1.)']);
    b('REFR', '굴절', G5, 'refract', '화살표가 물 (나) 에 들어가며 꺾인 방향', [['방향', 'v', 'UV'], ['벽', 'v', 'Z']], 'v', [SL('꺾임', .75, .1, 1.5)], (I, K) => `return vec4(refract(normalize(${I[0]}(p).xy+1e-6),normalize(${I[1]}(p).xy+vec2(0.,1e-6)),${K[0]}),0.,0.);`, ['uv()-vec2(.5,.5)', 'vec2(0.,1.)']);
    b('TEX', '그림 가져오기', G6, 'texture', '그 위치의 그림 색을 읽어요', [['그림', 'c', 'IMG'], ['위치', 'v', 'UV']], 'c', [], I => `return ${I[0]}(W2(${I[1]}(p).xy));`, ['img()', 'uv()+vec2(sin(' + UY + '*12.+' + CK + ')*.03,0.)']);
    b('TEXL', '흐린 그림 가져오기', G6, 'textureLod', '둘레를 같이 읽어서 흐리게', [['그림', 'c', 'IMG'], ['위치', 'v', 'UV'], ['흐림', 'n', 'Q3']], 'c', [], I => `vec2 q=W2(${I[1]}(p).xy);float r=max(${I[2]}(p).x,0.)*24.;vec4 s=${I[0]}(q)*2.;for(int i=0;i<8;i++){float a=float(i)*.785398;s+=${I[0]}(q+vec2(cos(a),sin(a))*r);}return s/10.;`, ['img()', '', '(sin(' + CK + ')+1.)*.4']);
    b('TEXF', '칸 그림 가져오기', G6, 'texelFetch', '칸 한 개를 그대로 (부드럽게 섞지 않아요)', [['그림', 'c', 'IMG'], ['위치', 'v', 'UV']], 'c', [], I => `return ${I[0]}((floor(W2(${I[1]}(p).xy)/6.)+.5)*6.);`, ['img()']);
    b('DFDX', '가로 변화', G7, 'dFdx', '오른쪽 칸과 얼마나 다른지', [['값', '*', 'IMG']], '*', [], I => `return (${I[0]}(p+vec2(2.,0.))-${I[0]}(p))*20.;`, ['img()']);
    b('DFDY', '세로 변화', G7, 'dFdy', '아래 칸과 얼마나 다른지', [['값', '*', 'IMG']], '*', [], I => `return (${I[0]}(p+vec2(0.,2.))-${I[0]}(p))*20.;`, ['img()']);
    b('FWID', '변화 크기', G7, 'fwidth', '가로 · 세로 변화를 합쳐요 (테두리가 밝아요)', [['값', '*', 'IMG']], '*', [], I => `return (abs(${I[0]}(p+vec2(2.,0.))-${I[0]}(p))+abs(${I[0]}(p+vec2(0.,2.))-${I[0]}(p)))*20.;`, ['img()']);
    b('ADD', '더하기', G8, '+', '가 + 나 (나가 비면 0)', I2('Z', 'Z'), '*', [], f2('A+Q'), [CK, UY + '*6.']);
    b('SUB', '빼기', G8, '−', '가 − 나 (나가 비면 0)', I2('Z', 'Z'), '*', [], f2('A-Q'), [UX, '']);
    b('MUL', '곱하기', G8, '×', '가 × 나 (나가 비면 1)', I2('Z', 'O'), '*', [], f2('A*Q'), ['sin(' + CK + ')', UY]);
    b('DIV', '나누기', G8, '÷', '가 ÷ 나 (나가 비면 1)', I2('Z', 'O'), '*', [], I => `vec4 q=${I[1]}(p);return ${I[0]}(p)/(abs(q)+1e-4)*sign(q+1e-9);`, [UX, '']);
    b('NUM', '숫자', G8, '1.0', '정해 둔 숫자 하나', [], 'n', [SL('값', 1, -10, 10, .01)], (I, K) => `return vec4(${K[0]});`);
    /* ② 언어 틀 */
    b('VEC2', '위치 묶기', LF, 'vec2(가로, 세로)', '숫자 두 개 → 위치 하나 · 그림 = 곰을 그 위치에서 가져온 모습', [['가로', 'n', 'Z'], ['세로', 'n', 'Z']], 'v', [], I => `return vec4(${I[0]}(p).x,${I[1]}(p).x,0.,0.);`, [UX, 'sin(' + UX + '*12.+' + CK + ')*.1+' + UY]);
    b('VEC4', '색 묶기', LF, 'vec4(빨, 초, 파, 투명)', '숫자 네 개 → 색 하나', [['빨강', 'n', 'P0'], ['초록', 'n', 'P1'], ['파랑', 'n', 'P2'], ['투명', 'n', 'P3']], 'c', [SL('빨강', 1, 0, 1), SL('초록', .6, 0, 1), SL('파랑', .75, 0, 1), SL('투명', 1, 0, 1)], I => `return vec4(${I[0]}(p).x,${I[1]}(p).x,${I[2]}(p).x,${I[3]}(p).x);`, [UX, '', UY]);
    b('PICK', '꺼내기', LF, '.x .y .z .w', '묶음에서 한 칸만 꺼내요 (위치 = 가로 · 세로 / 색 = 빨 · 초 · 파 · 투명)', [['묶음', '*', 'Z']], 'n', [MD('칸', ['가로 · 빨강', '세로 · 초록', '파랑', '투명'])], (I, K) => `int m=int(${K[0]}+.5);vec4 c=${I[0]}(p);return vec4(m==0?c.x:m==1?c.y:m==2?c.z:c.w);`, ['img()']);
    b('INT', '정수로', LF, 'int()', '숫자 종류를 정수로 (소수를 떼요)', I1(), '*', [], f1('trunc(A)'), [UX + '*5.']);
    b('CMP', '비교', LF, 'a > b (bool)', '참이면 1 · 거짓이면 0', I2('Z', 'H'), 'n', [MD('어떻게', ['가 > 나', '가 < 나', '가 = 나'])], (I, K) => `float a=${I[0]}(p).x,q=${I[1]}(p).x;int m=int(${K[0]}+.5);return vec4(m==0?step(q+1e-5,a):m==1?step(a+1e-5,q):step(abs(a-q),.02));`, [UX, 'sin(' + CK + ')*.5+.5'], { pd: 1 });
    b('IF', '만약', LF, 'if · 조건 ? 가 : 나', '조건이 0.5 보다 큰 곳은 맞으면 · 나머지는 아니면 (줄에서 온 그림)', [['조건', 'n', 'Z'], ['맞으면', '*', 'O'], ['아니면', '*', 'IMG']], '*', [], I => `return ${I[0]}(p).x>.5?${I[1]}(p):${I[2]}(p);`, ['step(.5,' + UY + ')', 'rgba(.45,.7,1.,1.)*a(img())', 'img()'], { pic: 2 });
    /* 🔁 반복 (도련 12-23 필터를 노드로 · 셰이더 for 와 같게) : 방식 제자리 = 옮기지 않고 · 합치기 = 평균 · 더하기 · 겹치기 (나중 것이 위) · 안에서 '몇 번째' 카드 = i */
    b('REP', '반복', LF, 'for (int i … )', '같은 걸 여러 번 읽어서 합쳐요 (흐림 · 빛 · 꼬리 · 알갱이)', [['값', '*', 'IMG']], '*', [SL('횟수', 8, 1, 32, 1), SL('퍼짐', .3, 0, 1), MD('방식', ['둥글게', '옆으로', '가운데로', '제자리']), MD('합치기', ['평균', '더하기', '겹치기'])], (I, K) => `int n=int(${K[0]}+.5),m=int(${K[2]}+.5),h=int(${K[3]}+.5);float r=${K[1]}*40.,s0=gI;vec4 s=vec4(0.);for(int i=0;i<32;i++){if(i>=n)break;gI=float(i);float t=float(i)/float(max(n,1));vec2 o=m==0?vec2(cos(t*6.283185),sin(t*6.283185))*r:m==1?vec2((t-.5)*2.*r,0.):m==2?-p*t*${K[1]}*.5:vec2(0.);vec4 v=${I[0]}(p+o);s=h==2?v+s*(1.-v.a):s+v;}gI=s0;return h==0?s/float(max(n,1)):s;`, ['img()']);
    b('IDX', '몇 번째', LF, 'i (for 안)', '반복 안에서 지금 몇 번째인지 (0 · 1 · 2 …) · 반복 밖은 0', [], 'n', [], () => 'return vec4(gI);');
    b('MAT', '행렬 돌리기', LF, 'mat2', '위치를 가운데 기준으로 돌려요 (숫자를 네모로 묶어 한 번에)', [['위치', 'v', 'UV'], ['각도', 'n', 'Z']], 'v', [], I => `vec2 c=${I[0]}(p).xy-.5;float a=${I[1]}(p).x;return vec4(mat2(cos(a),-sin(a),sin(a),cos(a))*c+.5,0.,0.);`, ['', 'sin(' + CK + ')']);
    b('NAME', '이름표 붙이기', LF, 'float 이름 = …;', '값에 이름을 붙여 둬요 (변수)', [['값', '*', 'Z']], '*', [MD('이름', ['가', '나', '다', '라', '마', '바'])], I => `return ${I[0]}(p);`, [CK]);
    b('GET', '이름표 꺼내기', LF, '이름', '이름 붙인 값을 여기서 다시 써요', [], '*', [MD('이름', ['가', '나', '다', '라', '마', '바'])], () => 'return vec4(0.);');
    b('COLC', '색 숫자', LF, 'vec4(…) 상수', '정해 둔 색 하나', [], 'c', [CL('색')], (I, K) => `return PC(${K[0]});`);
    /* 셰이더에 있지만 노드로 놓지 않는 것 (? 창에서 보기만) */
    const INFO = [['칸마다 한 번', 'void main()', '종이의 모든 칸에서 같은 계산을 동시에 한 번씩 · 작업 판 전체가 이거예요'], ['꼭짓점 셰이더', 'gl_Position', '종이 네 귀퉁이 위치 · 필터는 네모 하나라 바꾸지 않아요'], ['배열', 'float 값[8]', '같은 종류 여러 개를 번호로 · 반복 노드 안에서 써요'], ['정밀도', 'precision highp', '숫자를 얼마나 정밀하게 셀지 · 늘 높게 맞춰 두었어요']];
    const INFO3 = [['손으로 그린 그림', 'sampler2D', '브러시 마스크 · 내 무늬 (다음에)'], ['앞 장면', '피드백', '방금 그린 결과를 다음 재료로 (다음에)'], ['화면 크기', 'uniform vec2', '필터는 그림 크기에 맞춰 두어서 안 써요'], ['손가락 위치', 'uniform vec2', '누른 위치 (다음에)']];
    /* ---- 만든 부품 = 기본으로 조립 (src = 글 한 줄 · in0 in1 = 들어오는 것 · $0 $1 = 막대 · let 이름 = … ;) ---- */
    const P = {}, PL = [];
    const pt = (k, n, gr, d, ins, out, ps, src, o) => { P[k] = Object.assign({ k, n, gr, d, ins, out, ps: ps || [], src }, o || {}); PL.push(k); };
    const PIC = ['그림', 'c', 'img()'], AMT = (d, demo) => ['얼마나', 'n', d || '0.', demo || 'sin(' + CK + ')'], WH = ['어디에', 'm', '1.'], TOP = ['위 그림', 'c', 'rgba(0.,0.,0.,0.)', 'rgba(1.,.85,.3,1.)*smoothstep(.45,.4,length(uv()-vec2(.6,.6)))'];
    const SP = (d, a, z) => SL('빠르기', d == null ? 1 : d, a == null ? 0 : a, z == null ? 3 : z, .01, '멈춤', '빠르게'), SZ = (d, a, z, l, r) => SL('크기', d, a, z, .01, l || '작게', r || '크게'), ST = (d, a, z) => SL('세기', d, a == null ? 0 : a, z == null ? 1 : z, .01, '조금', '많이');
    const PT1 = '시간 · 움직임', PT2 = '그라데이션', PT3 = '무늬', PT4 = '계산', PT5 = '마스크', PT6 = '변형', PT7 = '색 보정', PT8 = '빛 · 효과', PT9 = '합성 (블렌드)', PT10 = '재료';
    pt('clock', '시계', PT1, '바늘이 계속 돌아요', [], 'n', [SP()], 'time()*6.2831853*$0', { ang: 1 });
    pt('wave', '왕복', PT1, '왼쪽 ↔ 오른쪽 오가기', [['바늘', 'n', CK]], 'n', [], 'sin(in0)');
    pt('flow', '흐르기', PT1, '한쪽으로 가다 처음으로', [], 'n', [SP()], 'fract(time()*$0)');
    pt('blink', '깜빡임', PT1, '켜졌다 꺼졌다', [], 'n', [SP(2, 0, 6)], 'step(.5,fract(time()*$0))');
    pt('bounce', '튀기', PT1, '공처럼 통통', [], 'n', [SP()], 'abs(sin(time()*3.14159265*$0))');
    pt('ease', '부드럽게', PT1, '천천히 시작 · 천천히 끝', [], 'n', [SP()], 'smoothstep(0.,1.,abs(fract(time()*$0)*2.-1.))');
    pt('hash', '제멋대로 숫자', PT1, '위치마다 다른 아무 숫자 (해시)', [['위치', 'v', 'uv()', 'floor(uv()*12.)']], 'n', [], 'fract(sin(dot(in0,vec2(12.9898,78.233)))*43758.5453)');
    pt('rtime', '제멋대로 시간', PT1, '톡톡 아무렇게나', [], 'n', [SP(1, 0, 4)], 'hash(vec2(floor(time()*8.*$0),3.))');
    const PTD = '방향 재료';
    pt('raydir', '빛 방향 (가운데에서 밖으로)', PTD, '가운데에서 바깥으로 퍼지는 빛 · 굴절 · 반사의 방향 칸에', [], 'v', [], 'normalize(uv()-vec2(.5,.5))');
    pt('nup', '면 방향 (위)', PTD, '위를 보는 면 (물 표면 · 바닥) · 굴절 · 반사의 벽 칸에', [], 'v', [], 'vec2(0.,1.)');
    pt('nside', '면 방향 (옆)', PTD, '옆을 보는 면 (벽 · 거울)', [], 'v', [], 'vec2(1.,0.)');
    pt('nbulge', '면 방향 (그림 볼록한 면)', PTD, '그림이 볼록하다고 보고 그 면이 보는 쪽 (볼록 지도의 기울기)', [], 'v', [], 'normalize(vec2(0.-dfdx(hh()),dfdy(hh()))+vec2(0.,.0001))');
    pt('gv', '세로 그라데이션', PT2, '아래 0 → 위 1', [], 'n', [], UY);
    pt('gh', '가로 그라데이션', PT2, '왼쪽 0 → 오른쪽 1', [], 'n', [], UX);
    pt('gr', '원형 그라데이션', PT2, '가운데 0 → 바깥 1', [], 'n', [], 'length(uv()-vec2(.5,.5))*2.');
    pt('ga', '각도 그라데이션', PT2, '시계 방향으로 한 바퀴', [], 'n', [], 'atan(' + UY + '-.5,' + UX + '-.5)/6.2831853+.5');
    pt('gd', '대각선 그라데이션', PT2, '비스듬히', [], 'n', [], '(' + UX + '+' + UY + ')*.5');
    pt('luma', '명도', PT2, '그림이 밝은 곳일수록', [['그림', 'c', 'img()']], 'n', [], 'dot(in0,rgba(.3,.59,.11,0.))');
    pt('hue', '색상', PT2, '그림 색 (빨강 → 보라)', [['그림', 'c', 'img()']], 'n', [], 'atan(1.732*(g(in0)-b(in0)),2.*r(in0)-g(in0)-b(in0))/6.2831853+.5');
    pt('ge', '윤곽 그라데이션', PT2, '테두리에서 안쪽으로 멀수록', [], 'n', [SZ(.4, .05, 1.5, '좁게', '넓게')], 'clamp(-edge()/$0,0.,1.)');
    pt('vnoise', '값 노이즈', PT3, '칸마다 제멋대로 숫자를 부드럽게 이어요', [['위치', 'v', 'uv()*8.']], 'n', [], 'let i=floor(in0); let f=smoothstep(0.,1.,fract(in0)); mix(mix(hash(i),hash(i+vec2(1.,0.)),x(f)),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),x(f)),y(f))');
    pt('cloud', '구름 노이즈', PT3, '뭉게뭉게 (노이즈를 4번 겹쳐요)', [], 'n', [SZ(1, .2, 4)], 'let q=uv()*$0*4.; vnoise(q)*.5+vnoise(q*2.03+vec2(7.1,7.1))*.25+vnoise(q*4.1+vec2(3.3,9.2))*.125+vnoise(q*8.2+vec2(5.,1.))*.0625');
    pt('cellpt', '한 칸의 점까지', PT3, '셀 무늬 재료 · 옆 칸 점까지 거리', [['위치', 'v', 'uv()*6.'], ['옆 칸', 'v', 'vec2(0.,0.)']], 'n', [], 'let c=floor(in0)+in1; distance(fract(in0), in1+vec2(hash(c),hash(c+vec2(5.2,1.3))))');
    pt('cell', '셀 (깨진 유리)', PT3, '조각조각 칸 (옆 칸 9개 중 가까운 점)', [], 'n', [SZ(1, .2, 4)], 'let q=uv()*$0*6.; min(min(min(cellpt(q,vec2(-1.,-1.)),cellpt(q,vec2(0.,-1.))),min(cellpt(q,vec2(1.,-1.)),cellpt(q,vec2(-1.,0.)))),min(min(cellpt(q,vec2(0.,0.)),cellpt(q,vec2(1.,0.))),min(min(cellpt(q,vec2(-1.,1.)),cellpt(q,vec2(0.,1.))),cellpt(q,vec2(1.,1.)))))');
    pt('stripe', '줄무늬', PT3, '곧은 줄', [], 'n', [SZ(1, .2, 4, '굵게', '가늘게')], 'step(.5,fract(' + UX + '*$0*10.))');
    pt('check', '체크', PT3, '바둑판', [], 'n', [SZ(1, .2, 4, '크게', '잘게')], 'mod(floor(' + UX + '*$0*8.)+floor(' + UY + '*$0*8.),2.)');
    pt('dots', '도트', PT3, '동글동글 점', [], 'n', [SZ(1, .2, 4, '크게', '잘게')], 'step(length(fract(uv()*$0*8.)-vec2(.5,.5)),.3)');
    pt('ring', '동심원', PT3, '가운데서 퍼지는 고리', [], 'n', [SZ(1, .2, 4, '넓게', '촘촘')], 'fract(length(uv()-vec2(.5,.5))*$0*10.)');
    pt('wavy', '물결무늬', PT3, '구불구불 줄', [], 'n', [SZ(1, .2, 4, '넓게', '촘촘')], 'step(.5,fract(' + UY + '*$0*8.+sin(' + UX + '*12.)*.15))');
    pt('stars', '별가루', PT3, '흩뿌린 반짝 점', [], 'n', [SZ(1, .3, 3, '크게', '잘게')], 'let q=uv()*$0*20.; let c=floor(q); step(.93,hash(c))*smoothstep(.5,.1,length(fract(q)-vec2(.5,.5)))*(sin(time()*6.2831853+hash(c+vec2(2.,9.))*30.)*.5+.5)');
    pt('inv', '반전', PT4, '0 ↔ 1 뒤집기', [['값', 'n', UX]], 'n', [], '1.-in0');
    pt('level', '레벨', PT4, '아래 ~ 위 를 0 ~ 1 로 늘려요', [['값', 'n', UX]], 'n', [SL('아래', .2, 0, 1), SL('위', .8, 0, 1)], 'clamp((in0-$0)/max($1-$0,.001),0.,1.)');
    pt('thr', '임계값', PT4, '어디부터 켤지 자르기', [['값', 'n', UX]], 'n', [SL('기준', .5, 0, 1)], 'step($0,in0)');
    pt('rep', '되풀이', PT4, '같은 값을 여러 번', [['값', 'n', UX]], 'n', [SL('번', 4, 1, 12, 1)], 'fract(in0*$0)');
    pt('mg', '그라데이션 마스크', PT5, '한쪽으로 갈수록 (각도로 방향)', [], 'm', [SL('방향 (도)', 90, 0, 360, 1)], 'smoothstep(0.,1.,dot(uv()-vec2(.5,.5),vec2(cos(radians($0)),sin(radians($0))))+.5)');
    pt('mc', '원형 마스크', PT5, '가운데 동그라미', [], 'm', [SZ(.7, .1, 1.5)], 'smoothstep($0,$0*.6,length(uv()-vec2(.5,.5))*2.)');
    pt('me', '테두리 마스크', PT5, '그림 둘레만', [], 'm', [SL('두께', .3, .05, 1, .01, '얇게', '두껍게')], 'smoothstep($0,0.,abs(edge()))');
    pt('ms', '그림 모양 마스크', PT5, '그림이 있는 곳', [], 'm', [], 'clamp(a(img())*1.3,0.,1.)');
    pt('ml', '명도 마스크', PT5, '밝은 곳만', [], 'm', [SL('기준', .5, 0, 1)], 'smoothstep($0-.1,$0+.1,luma(img())/max(a(img()),.001))');
    pt('mk', '색 범위 마스크', PT5, '고른 색과 비슷한 곳만', [], 'm', [CL('색'), SL('범위', .35, .05, 1)], 'smoothstep($1,0.,distance(img()/max(a(img()),.001),colc(;$0)))*a(img())');
    pt('mp', '무늬 마스크', PT5, '무늬 모양으로 (도트)', [], 'm', [SZ(1, .2, 4, '크게', '잘게')], 'dots(;$0)');
    pt('mi', '마스크 반전', PT5, '고른 곳 ↔ 안 고른 곳', [['마스크', 'm', 'mc()']], 'm', [], '1.-in0');
    const TX = c => `tex(in0,${c})`;
    pt('psx', '옆 밀기', PT6, '얼마나 만큼 옆으로 · 어디에 안에서', [PIC, AMT(), WH], 'c', [ST(.4, 0, 1.5)], TX('uv()-vec2(in1*$0*.15*in2,0.)'));
    pt('psy', '위 밀기', PT6, '얼마나 만큼 위로', [PIC, AMT(), WH], 'c', [ST(.4, 0, 1.5)], TX('uv()-vec2(0.,in1*$0*.15*in2)'));
    pt('grw', '키우기', PT6, '얼마나 만큼 크게 · 작게', [PIC, AMT(), WH], 'c', [ST(.3)], TX('(uv()-vec2(.5,.5))/exp(in1*$0*in2)+vec2(.5,.5)'));
    pt('rot', '돌리기', PT6, '얼마나 만큼 돌려요', [PIC, AMT(), WH], 'c', [ST(.3)], TX('mat(uv(),in1*$0*in2)'));
    pt('swirl', '소용돌이', PT6, '가운데를 비틀기', [PIC, ['얼마나', 'n', '1.', 'sin(' + CK + ')']], 'c', [ST(.6, -2, 2)], TX('mat(uv(),in1*$0*6.*smoothstep(.5,0.,length(uv()-vec2(.5,.5))))'));
    pt('bulge', '부풀리기', PT6, '볼록 · 오목', [PIC], 'c', [SL('볼록', .6, .2, 2, .01, '볼록', '오목')], 'let c=uv()-vec2(.5,.5); ' + TX('c*pow(length(c)*2.,$0-1.)+vec2(.5,.5)'));
    pt('ripple', '물결 왜곡', PT6, '물속처럼 일렁', [PIC], 'c', [ST(.5), SL('촘촘', 1, .3, 3)], TX('uv()+vec2(sin(' + UY + '*$1*30.+time()*6.2831853)*$0*.02,0.)'));
    pt('tile', '타일', PT6, '여러 개로 늘어놓기', [PIC], 'c', [SL('개수', 2, 1, 6, 1)], TX('fract(uv()*$0)'));
    pt('mirror', '대칭', PT6, '거울처럼', [PIC], 'c', [], TX('vec2(.5-abs(' + UX + '-.5),' + UY + ')'));
    pt('kaleido', '만화경', PT6, '조각을 돌려 붙이기', [PIC], 'c', [SL('조각', 6, 2, 12, 1)], 'let c=uv()-vec2(.5,.5); let s=6.2831853/$0; let q=abs(mod(atan(y(c),x(c)),s)-s*.5); ' + TX('vec2(cos(q),sin(q))*length(c)+vec2(.5,.5)'));
    pt('pixel', '모자이크', PT6, '네모 칸으로', [PIC], 'c', [SL('칸 수', 24, 4, 80, 1)], TX('(floor(uv()*$0)+vec2(.5,.5))/$0'));
    pt('polar', '극좌표', PT6, '둥글게 말기', [PIC], 'c', [], 'let c=uv()-vec2(.5,.5); ' + TX('vec2(atan(y(c),x(c))/6.2831853+.5,length(c)*2.)'));
    pt('jitter', '흩뜨리기', PT6, '지글지글 부스러기', [PIC], 'c', [ST(.4)], 'let c=floor(uv()*80.); ' + TX('uv()+(vec2(hash(c),hash(c+vec2(7.,3.)))-vec2(.5,.5))*$0*.05'));
    const RGBA = 'rgba(1.,1.,1.,0.)';
    pt('bright', '밝기', PT7, '밝게 · 어둡게', [PIC], 'c', [SL('밝기', .3, -1, 1, .01, '어둡게', '밝게')], 'in0*rgba(1.+$0,1.+$0,1.+$0,1.)');
    pt('contrast', '대비', PT7, '또렷하게', [PIC], 'c', [SL('대비', .4, -1, 1, .01, '흐릿', '또렷')], 'mix(rgba(.5,.5,.5,1.)*a(in0),in0,1.+$0)');
    pt('sat', '채도', PT7, '진하게 · 흐리게', [PIC], 'c', [SL('채도', .5, -1, 1, .01, '흐리게', '진하게')], 'let L=luma(in0); mix(rgba(L,L,L,a(in0)),in0,1.+$0)');
    pt('huer', '색조 회전', PT7, '빨강을 노랑으로', [PIC], 'c', [SL('돌리기', .2, 0, 1, .01, '0', '한 바퀴')], 'let s=$0*6.2831853; let k=(1.-cos(s))/3.; let q=sin(s)*.57735; rgba(r(in0)*(cos(s)+k)+g(in0)*(k-q)+b(in0)*(k+q),r(in0)*(k+q)+g(in0)*(cos(s)+k)+b(in0)*(k-q),r(in0)*(k-q)+g(in0)*(k+q)+b(in0)*(cos(s)+k),a(in0))');
    pt('tint', '색 입히기', PT7, '한 색으로 물들이기', [PIC, ['얼마나', 'n', '1.', 'gv()'], WH], 'c', [CL('색'), ST(.7)], 'mix(in0,colc(;$0)*a(in0),clamp(in1,0.,1.)*$1*in2)');
    pt('gmap', '그라데이션 맵', PT7, '밝기를 색 띠로', [PIC], 'c', [CL('어두운 색', 4), CL('밝은 색', 1)], 'mix(colc(;$0),colc(;$1),luma(in0)/max(a(in0),.001))*a(in0)');
    pt('neg', '네거티브', PT7, '색 뒤집기', [PIC], 'c', [], 'rgba(a(in0)-r(in0),a(in0)-g(in0),a(in0)-b(in0),a(in0))');
    pt('poster', '포스터화', PT7, '색을 몇 단계로', [PIC], 'c', [SL('단계', 4, 2, 10, 1)], 'floor(in0*$0+rgba(.5,.5,.5,.5))/$0');
    pt('gray', '흑백', PT7, '회색으로', [PIC], 'c', [], 'let L=luma(in0); rgba(L,L,L,a(in0))');
    pt('opac', '불투명도', PT7, '비치게', [PIC], 'c', [SL('불투명', .5, 0, 1)], 'in0*$0');
    pt('blur', '흐림 (블러)', PT8, '흐릿하게 (둥글게 여러 번 읽기)', [PIC], 'c', [ST(.3)], 'repeat(in0;12,$0,0)');
    pt('glow', '글로우', PT8, '둘레에 빛', [PIC], 'c', [ST(.5), CL('색', 1)], 'in0+repeat(in0;12,$0,0)*colc(;$1)*(1.-a(in0))');
    pt('rays', '빛살', PT8, '빛줄기가 뻗어요 (가운데로 여러 번)', [PIC], 'c', [ST(.5)], 'in0+repeat(in0;14,$0,2)*rgba(1.,.95,.7,1.)*.7*(1.-a(in0))');
    pt('shadow', '그림자', PT8, '뒤로 떨어지는 그림자', [PIC], 'c', [SL('거리', .5, 0, 1)], 'let s=' + TX('uv()+vec2(-.025,.025)*$0') + '; in0+rgba(0.,0.,0.,a(s)*.45)*(1.-a(in0))');
    pt('stroke', '외곽선', PT8, '테두리 선', [PIC], 'c', [SL('두께', .25, .05, 1, .01, '얇게', '두껍게'), CL('색', 5)], 'in0+colc(;$1)*smoothstep($0,$0*.5,max(edge(),0.))*(1.-a(in0))');
    pt('emboss', '엠보스', PT8, '볼록 새김', [PIC], 'c', [ST(.6)], 'let d=luma(' + TX('uv()+vec2(.003,.003)') + ')-luma(' + TX('uv()-vec2(.003,.003)') + '); in0+rgba(d,d,d,0.)*$0*6.*a(in0)');
    pt('spark', '반짝이', PT8, '별이 반짝', [PIC], 'c', [SZ(1, .3, 3, '크게', '잘게')], 'in0+rgba(1.,1.,.85,1.)*stars(;$0)*a(in0)');
    pt('chroma', '색수차', PT8, 'RGB 어긋나기', [PIC], 'c', [ST(.4)], 'rgba(r(' + TX('uv()+vec2($0*.012,0.)') + '),g(in0),b(' + TX('uv()-vec2($0*.012,0.)') + '),a(in0))');
    pt('grain', '필름 그레인', PT8, '자글자글 입자', [PIC], 'c', [ST(.25)], 'let n=hash(floor(uv()*300.)+vec2(floor(time()*15.),0.))-.5; in0+rgba(n,n,n,0.)*$0*a(in0)');
    pt('halftone', '하프톤', PT8, '점으로 찍기', [PIC], 'c', [SL('촘촘', 1, .3, 3)], 'in0*step(length(fract(uv()*$0*40.)-vec2(.5,.5)),(1.-luma(in0)/max(a(in0),.001))*.7+.05)');
    pt('bnormal', '보통 겹치기', PT9, '위를 아래 위에', [PIC, TOP], 'c', [], 'in1+in0*(1.-a(in1))');
    pt('bmul', '곱하기 겹치기', PT9, '어둡게 겹치기', [PIC, TOP], 'c', [], 'in0*in1+in0*(1.-a(in1))+in1*(1.-a(in0))');
    pt('screen', '스크린', PT9, '밝게 겹치기', [PIC, TOP], 'c', [], 'in0+in1-in0*in1');
    pt('overlay', '오버레이', PT9, '대비 겹치기', [PIC, TOP], 'c', [], 'mix(in0*in1*2.,rgba(1.,1.,1.,1.)-(rgba(1.,1.,1.,1.)-in0)*(rgba(1.,1.,1.,1.)-in1)*2.,step(.5,in0))*a(in0)+in1*(1.-a(in0))');
    pt('badd', '더하기 (발광)', PT9, '빛처럼 더하기', [PIC, TOP], 'c', [], 'in0+in1');
    pt('diff', '차이', PT9, '다른 곳만 보이게', [PIC, TOP], 'c', [], 'abs(in0-in1)+rgba(0.,0.,0.,1.)*max(a(in0),a(in1))*0.');
    pt('bmask', '마스크로 합치기', PT9, '노란 곳만 위 그림', [PIC, TOP, ['어디에', 'm', '1.', 'mc()']], 'c', [], 'mix(in0,in1,in2)');
    pt('erase', '지우기', PT9, '노란 곳을 비우기', [PIC, ['어디에', 'm', '0.', 'mc()']], 'c', [], 'in0*(1.-in1)');
    pt('solid', '단색', PT10, '한 가지 색', [], 'c', [CL('색')], 'colc(;$0)');
    pt('band', '색 띠', PT10, '여러 색을 이어서', [], 'c', [CL('왼쪽 색'), CL('오른쪽 색', 2)], 'mix(colc(;$0),colc(;$1),' + UX + ')');
    /* ➕ 더 넣은 부품 (도련 12-22 시안 '필터 만들기 시안' 무늬 · 자리 · 휘기 + '부품은 많을수록 좋아') */
    const CC = 'uv()-vec2(.5,.5)';
    pt('mrays', '빛살 무늬', PT3, '가운데에서 뻗는 줄', [], 'n', [SL('줄 수', 1, .3, 3)], 'step(.5,fract((atan(' + UY + '-.5,' + UX + '-.5)/6.2831853+.5)*$0*16.))');
    pt('spiral', '소용돌이 무늬', PT3, '빙글빙글 감기는 줄', [], 'n', [SZ(1, .3, 3, '넓게', '촘촘')], 'let c=' + CC + '; step(.5,fract(atan(y(c),x(c))/6.2831853+length(c)*$0*8.-time()))');
    pt('zig', '번개선', PT3, '지그재그 줄', [], 'n', [SZ(1, .3, 3, '넓게', '촘촘')], 'step(.5,fract(' + UY + '*$0*8.+abs(fract(' + UX + '*$0*6.)-.5)*.9))');
    pt('scale', '비늘', PT3, '물고기 비늘처럼 반원을 엇갈려', [], 'n', [SZ(1, .3, 3, '크게', '잘게')], 'let q=uv()*$0*8.; let o=vec2(mod(floor(y(q)),2.)*.5,0.); smoothstep(.55,.48,length(fract(q+o)-vec2(.5,0.)))');
    pt('grid', '모눈', PT3, '가는 줄 격자', [], 'n', [SZ(1, .3, 3, '넓게', '촘촘')], 'max(step(.9,fract(' + UX + '*$0*10.)),step(.9,fract(' + UY + '*$0*10.)))');
    pt('diag', '빗금', PT3, '비스듬한 줄', [], 'n', [SZ(1, .3, 3, '굵게', '가늘게')], 'step(.5,fract((' + UX + '+' + UY + ')*$0*8.))');
    pt('sizzle', '지글지글', PT3, '아지랑이처럼 자글자글 움직여요', [], 'n', [SZ(1, .3, 3, '크게', '잘게')], 'vnoise(uv()*$0*40.+vec2(0.,time()*6.))');
    pt('sand', '모래알', PT3, '자잘한 알갱이 (멈춰 있어요)', [], 'n', [SZ(1, .3, 3, '크게', '잘게')], 'hash(floor(uv()*$0*150.))');
    pt('mall', '전체', PT5, '모든 곳 (1)', [], 'm', [], '1.');
    pt('mout', '바깥 둘레', PT5, '그림 바깥 가까운 곳', [], 'm', [SL('두께', .3, .05, 1, .01, '얇게', '두껍게')], 'step(0.,edge())*smoothstep($0,0.,edge())');
    pt('mtop', '위쪽 면', PT5, '그림의 위쪽 가장자리 (위가 비어 있는 곳)', [], 'm', [SL('두께', .5, .1, 1, .01, '얇게', '두껍게')], 'clamp(a(img())*1.3,0.,1.)*(1.-clamp(a(tex(img(),uv()+vec2(0.,$0*.08)))*1.3,0.,1.))');
    pt('mbot', '아래쪽 면', PT5, '그림의 아래쪽 가장자리 (아래가 비어 있는 곳)', [], 'm', [SL('두께', .5, .1, 1, .01, '얇게', '두껍게')], 'clamp(a(img())*1.3,0.,1.)*(1.-clamp(a(tex(img(),uv()-vec2(0.,$0*.08)))*1.3,0.,1.))');
    pt('mdark', '어두운 곳', PT5, '어두운 곳만', [], 'm', [SL('기준', .5, 0, 1)], '(1.-smoothstep($0-.1,$0+.1,luma(img())/max(a(img()),.001)))*clamp(a(img())*1.3,0.,1.)');
    pt('mstripe', '줄 마스크', PT5, '줄무늬 모양으로', [], 'm', [SZ(1, .2, 4, '굵게', '가늘게')], 'stripe(;$0)');
    pt('pdisp', '무늬대로 밀기', PT6, '무늬 값만큼 그림을 밀어요 (구름이면 일렁)', [PIC, ['무늬', 'n', '.5', 'cloud()']], 'c', [ST(.4, 0, 1.5)], TX('uv()+vec2(in1-.5,in1-.5)*$0*.12'));
    pt('flagw', '펄럭이기', PT6, '깃발처럼 오른쪽으로 갈수록 크게 출렁', [PIC], 'c', [ST(.5), SP(1, 0, 3)], TX('uv()+vec2(0.,sin(' + UX + '*10.-time()*6.2831853*$1)*$0*.035*' + UX + ')'));
    pt('tshift', '조각 밀기', PT6, '네모 조각마다 제멋대로 밀어요', [PIC], 'c', [ST(.4), SL('조각 수', 6, 2, 20, 1)], 'let c=floor(uv()*$1); ' + TX('uv()+(vec2(hash(c),hash(c+vec2(3.,7.)))-vec2(.5,.5))*$0*.12'));
    pt('rowsh', '줄 밀림', PT6, '가로줄마다 옆으로 어긋나요 (톡톡)', [PIC], 'c', [ST(.4), SL('줄 수', 12, 2, 40, 1)], 'let r=floor(' + UY + '*$1); ' + TX('uv()+vec2((hash(vec2(r,floor(time()*6.)))-.5)*$0*.12,0.)'));
    pt('shake', '떨기', PT6, '부르르 떨어요', [PIC], 'c', [ST(.4)], 'let t=floor(time()*20.); ' + TX('uv()+(vec2(hash(vec2(t,1.)),hash(vec2(t,2.)))-vec2(.5,.5))*$0*.04'));
    pt('bob', '둥실둥실', PT6, '위아래로 둥실', [PIC], 'c', [ST(.4), SP(1, 0, 3)], TX('uv()-vec2(0.,sin(time()*6.2831853*$1)*$0*.05)'));
    pt('breath', '숨쉬기', PT6, '커졌다 작아졌다', [PIC], 'c', [ST(.4), SP(1, 0, 3)], 'let c=' + CC + '; ' + TX('c/(1.+sin(time()*6.2831853*$1)*$0*.1)+vec2(.5,.5)'));
    pt('vign', '비네트', PT8, '가장자리를 어둡게', [PIC], 'c', [ST(.6)], 'let v=mix(1.,smoothstep(.75,.2,length(' + CC + ')),$0); in0*rgba(v,v,v,1.)');
    pt('scan', '스캔라인', PT8, '가로줄 무늬 (옛날 화면)', [PIC], 'c', [SL('촘촘', 1, .3, 3), ST(.35)], 'in0*(1.-step(.5,fract(' + UY + '*$0*120.))*$1)');
    pt('rainbow', '무지개 물들이기', PT7, '자리마다 다른 무지개 색이 흘러요', [PIC], 'c', [ST(.5), SP(.5, 0, 2)], 'let h=' + UX + '+' + UY + '*.5-time()*$1; mix(in0,rgba(.62+.38*cos(6.2831853*h),.62+.38*cos(6.2831853*(h+.33)),.62+.38*cos(6.2831853*(h+.67)),1.)*a(in0),$0)');
    /* 시안 부품 12 더 (도련 12-22 · 부품 같은 것만 · 필터처럼 혼자 끝나는 건 안 넣어요) */
    pt('smear', '한쪽으로 번지기', PT8, '빠르게 지나간 듯 옆으로 번져요', [PIC], 'c', [ST(.4)], 'repeat(in0;12,$0,1)');
    pt('lines', '선만 남기기', PT7, '색을 빼고 선만 (밝기가 바뀌는 곳)', [PIC], 'c', [ST(.5)], 'let e=abs(luma(' + TX('uv()+vec2(.002,0.)') + ')-luma(' + TX('uv()-vec2(.002,0.)') + '))+abs(luma(' + TX('uv()+vec2(0.,.002)') + ')-luma(' + TX('uv()-vec2(0.,.002)') + ')); let k=1.-clamp(e*$0*14.,0.,1.); rgba(k,k,k,a(in0))');
    pt('paper', '종이결', PT8, '거친 종이 느낌 (멈춰 있어요)', [PIC], 'c', [ST(.5)], 'let n=vnoise(uv()*vec2(260.,50.))*.6+hash(floor(uv()*380.))*.4-.5; in0+rgba(n,n,n,0.)*$0*.9*a(in0)');
    pt('hilite', '반짝 점', PT8, '동그란 빛 한 점 (왼쪽 위)', [PIC], 'c', [SZ(.6, .2, 1.5)], 'in0+rgba(1.,1.,1.,0.)*smoothstep($0*.18,0.,length(uv()-vec2(.4,.66)))*.9*a(in0)');
    pt('iglow', '테두리 빛', PT8, '안쪽 가장자리가 환해요', [PIC], 'c', [SL('두께', .3, .05, 1, .01, '얇게', '두껍게'), CL('색', 1)], 'let k=smoothstep(-$0,0.,edge())*step(edge(),0.)*.75; mix(in0,colc(;$1)*a(in0),k)');
    pt('ishade', '안쪽 그늘', PT8, '오목하게 (가장자리 안쪽에 그늘)', [PIC], 'c', [SL('거리', .5, 0, 1)], 'let s=a(' + TX('uv()+vec2(-.06,.06)*$0') + '); let k=1.-(1.-s)*.6; in0*rgba(k,k,k,1.)');
    pt('sweep', '빛 쓸기', PT8, '한 줄기 빛이 지나가요', [PIC], 'c', [SZ(.6, .2, 2, '가늘게', '굵게'), SP(1, 0, 3)], 'let d=abs(' + UX + '+' + UY + '*.5-(fract(time()*$1*.5)*2.-.25)); in0+rgba(1.,1.,1.,0.)*smoothstep($0*.1,0.,d)*.8*a(in0)');
    pt('bgcol', '뒤 색 깔기', PT8, '그림 뒤에 둥글게 번지는 바탕', [PIC], 'c', [CL('색', 2), ST(.8)], 'let b=colc(;$0)*smoothstep(.55,.1,length(' + CC + '))*$1; in0+b*(1.-a(in0))');
    pt('bands', '둘레 띠', PT8, '그림 밖을 겹겹이 두르기', [PIC], 'c', [SL('두께', .25, .05, .6, .01, '얇게', '두껍게'), CL('색', 0)], 'let e=edge(); let k=step(0.,e)*step(.5,fract(e/($0*.5)))*step(e,$0*3.); in0+colc(;$1)*k*(1.-a(in0))');
    pt('spread', '퍼져 나가기', PT1, '가운데서 바깥으로 계속 (고리)', [], 'n', [SP()], 'fract(length(' + CC + ')*3.-time()*$0)');
    pt('steps', '끊어 움직이기', PT1, '부드러운 값을 뚝뚝 끊어서', [['값', 'n', 'flow()']], 'n', [SL('칸 수', 4, 2, 12, 1)], 'floor(in0*$0)/$0');
    pt('delay', '시작 늦추기', PT1, '왼쪽부터 하나씩 차례로', [], 'n', [SL('늦춤', .5, 0, 2, .01, '조금', '많이'), SP()], 'fract(time()*$1-' + UX + '*$0)');
    /* ■ 어디에 (마스크) = 값 (float) 하나로 (도련 12-22 '확실한 정보만 · 같은 색끼리 이어요') : 셰이더에서 같은 float · 그림 보기만 노란 마스크 (mask) */
    [...Object.values(B), ...Object.values(P)].forEach(d => { if (d.out === 'm') { d.out = 'n'; d.mask = 1; } (d.ins || []).forEach(q => { if (q[1] === 'm') { q[1] = 'n'; q.mask = 1; } }); });
    /* 글 속 이름 → 밑바닥 */
    const AL = { sin: 'SIN', cos: 'COS', tan: 'TAN', asin: 'ASIN', acos: 'ACOS', atan: 'ATAN', radians: 'RAD', fract: 'FRACT', mod: 'MOD', floor: 'FLOOR', ceil: 'CEIL', step: 'STEP', smoothstep: 'SSTEP', abs: 'ABS', min: 'MIN', max: 'MAX', clamp: 'CLAMP', mix: 'MIX', pow: 'POW', sqrt: 'SQRT', exp: 'EXP', log: 'LOG', length: 'LEN', distance: 'DIST', dot: 'DOT', normalize: 'NORM', tex: 'TEX', vec2: 'VEC2', rgba: 'VEC4', time: 'TIME', uv: 'UV', img: 'GOM', edge: 'SD', mat: 'MAT', repeat: 'REP', idx: 'IDX', colc: 'COLC', dfdx: 'DFDX', dfdy: 'DFDY', hh: 'HH', refract: 'REFR', reflect: 'REFL' };
    const PK = { x: 0, y: 1, r: 0, g: 1, b: 2, a: 3 };
    /* ---- 글 → 노드 (안쪽 모습 · 엮기) ---- */
    const PC = new Map();
    function parse(src) {
        if (PC.has(src)) return PC.get(src);
        const T = src.match(/\$\d+|[A-Za-z_][A-Za-z_0-9]*|\d*\.\d+|\d+\.?|[-+*/(),;=]/g) || []; let i = 0; const N = [], V = {}; let nid = 0;
        const add = (t, ins, p) => { const id = 'k' + (nid++); N.push({ id, t, i: ins, p: p || [] }); return id; };
        const peek = () => T[i], eat = s => { if (T[i] !== s) throw new Error('글 ' + src + ' : ' + s + ' 위치에 ' + T[i]); i++; };
        const expr = () => { let a = term(); while (peek() === '+' || peek() === '-') { const o = T[i++]; a = add(o === '+' ? 'ADD' : 'SUB', [a, term()]); } return a; };
        const term = () => { let a = un(); while (peek() === '*' || peek() === '/') { const o = T[i++]; a = add(o === '*' ? 'MUL' : 'DIV', [a, un()]); } return a; };
        const un = () => { if (peek() === '-') { i++; const x = un(); return add('SUB', [add('NUM', [], [0]), x]); } return pri(); };
        const pri = () => {
            const t = T[i++]; if (t === '(') { const a = expr(); eat(')'); return a; }
            if (/^[\d.]/.test(t)) return add('NUM', [], [+t]);
            if (t[0] === '$') return add('PAR', [], [t]);
            if (/^in\d$/.test(t)) return add('IN', [], [+t.slice(2)]);
            if (peek() !== '(') { if (V[t]) return V[t]; throw new Error('글 ' + src + ' : ' + t); }
            eat('('); const A = [], Q = []; let pp = false;
            while (peek() !== ')') { if (peek() === ';') { i++; pp = true; continue; } if (peek() === ',') { i++; continue; } if (pp) { const v = T[i++]; Q.push(v[0] === '$' ? v : v === '-' ? -T[i++] : +v); } else A.push(expr()); }
            eat(')');
            if (t in PK && A.length === 1) return add('PICK', A, [PK[t]]);
            const k = AL[t] || (P[t] || B[t] ? t : null); if (!k) throw new Error('글 이름 ' + t);
            return add(k, A, Q);
        };
        while (T[i] === 'let') { i++; const nm = T[i++]; eat('='); V[nm] = expr(); eat(';'); }
        const out = expr(); if (i < T.length) throw new Error('글 끝 ' + src);
        const r = { n: N, out }; PC.set(src, r); return r;
    }
    const defOf = k => B[k] || P[k] || null;
    const nf = v => { const s = String(+v); return s.includes('.') || s.includes('e') ? s : s + '.'; };
    /* ---- 엮기 : 그래프 → GLSL 함수들 ---- */
    function compile(g, o) {
        o = o || {}; const L = [], E = new Map(), lit = !!o.lit, RN = new Map(); let uT = false, ud = 0;
        if (!g || !Array.isArray(g.n) || g.n.length > NODE_MAX) throw new Error('카드가 너무 많아요');
        const DF = { Z: 'D0', O: 'D1', H: 'DH', T2: 'D2', Q3: 'DQ3', IMG: 'DIMG', UV: 'DUV', N: 'D0' };
        const dflt = (c, K, full, j) => { if (DF[c]) return DF[c]; if (/^P\d$/.test(c)) { const nm = 'Fd' + full + '_' + j; L.push(`vec4 ${nm}(vec2 p){return vec4(${K(+c[1])});}`); return nm; } return 'D0'; };
        const top = g.n, map = {}; top.forEach(n => { map[n.id] = n; });
        const fn = (S, id) => {
            const full = S.pre + id; if (E.has(full)) return E.get(full); const nd = S.map[id]; if (!nd) return 'D0';
            const name = 'F' + full.replace(/[^A-Za-z0-9]/g, '_'); E.set(full, name);
            if (nd.t === 'IN') { const f = S.IN(nd.p[0]); E.set(full, f); return f; }
            if (nd.t === 'GET') { const m = S.top && top.find(x => x.t === 'NAME' && Math.round(+x.p[0] || 0) === Math.round(+nd.p[0] || 0)); const f = m && m.i[0] && m.id !== id ? fn(S, m.i[0]) : 'D0'; E.set(full, f); return f; }
            if (nd.t === 'NAME') { const f = nd.i[0] ? fn(S, nd.i[0]) : 'D0'; E.set(full, f); return f; }
            const D = defOf(nd.t); if (!D) return 'D0';
            const idx = S.top ? top.indexOf(nd) : -1;
            const K = j => { if (S.top && !lit) return `NP[${idx}].${'xyzw'[j]}`; const v = nd.p[j]; if (typeof v === 'string' && v[0] === '$') return S.K(+v.slice(1)); return nf(v == null ? (D.ps[j] ? D.ps[j][1] : 0) : v); };
            if (D.base) {
                const I = D.ins.map((q, j) => { const s = nd.i[j]; return s != null && s !== '' ? fn(S, s) : dflt(q[2], K, full.replace(/[^A-Za-z0-9]/g, '_'), j); });
                if (nd.t === 'TIME') uT = true; if (nd.t === 'PAR') { }
                if (nd.t === 'REP') { const v = +K(0); RN.set(name, isFinite(v) ? Math.max(1, Math.min(32, Math.round(v))) : 32); }
                L.push(`vec4 ${name}(vec2 p){${D.f(I, D.ps.map((q, j) => K(j)))}}`); return name;
            }
            const inner = parse(D.src), IN = D.ins.map((q, j) => { const s = nd.i[j]; if (s != null && s !== '') return fn(S, s); const dp = parse(q[2]); const S3 = { map: mapOf(dp.n), pre: full + 'd' + j + '_', K, IN: () => 'D0', top: false }; return fn(S3, dp.out); });
            const S2 = { map: mapOf(inner.n), pre: full + '_', K, IN: N => IN[N] || 'D0', top: false }, f = fn(S2, inner.out); E.set(full, f); return f;
        };
        const S0 = { map, pre: '', K: () => '0.', IN: () => 'D0', top: true };
        const out = map.out; const of = out && out.i[0] ? fn(S0, out.i[0]) : 'DIMG'; (o.also || []).forEach(id => fn(S0, id));
        heavy(L, RN, [of, ...(o.also || []).map(id => E.get(id)).filter(Boolean)]);
        return { pre: L.join('\n'), out: of, E, mv: uT, fn: id => E.get(id) || null, n: ud };
    }
    /* 🛡 너무 무거운 판 막기 (도련 12-23 점검 · 필터 스티커 · 공유로 남의 판이 와요) : 카드 NODE_MAX 장까지 · 한 칸 셈 (함수 부르는 횟수 · 반복 = 횟수만큼 곱하기) HEAVY_MAX 까지 → 넘으면 엮지 않아요 (원래 그림만 보여요) */
    const NODE_MAX = 400, HEAVY_MAX = 20000;
    function heavy(L, RN, roots) {
        const body = new Map(); L.forEach(t => { const m = /^vec4 (\w+)\(vec2 p\)\{/.exec(t); if (m) body.set(m[1], t.slice(m[0].length)); });
        const memo = new Map(), cost = (f, d) => { if (memo.has(f)) return memo.get(f); if (d > 200) return Infinity; const b = body.get(f); if (b == null) return 1; memo.set(f, Infinity); let c = 1; const seen = new Set(); (b.match(/\b(F\w+|Fd\w+)\(/g) || []).forEach(x => { const n = x.slice(0, -1); if (n !== f && !seen.has(n)) { seen.add(n); c += cost(n, d + 1); } }); if (RN.has(f)) c *= RN.get(f); memo.set(f, c); return c; };
        const t = roots.reduce((a, f) => a + cost(f, 0), 0); if (!(t <= HEAVY_MAX)) throw new Error('판이 너무 무거워요 (' + (isFinite(t) ? Math.round(t) : '∞') + ')');
    }
    const mapOf = N => { const m = {}; N.forEach(n => { m[n.id] = n; }); return m; };
    B.PAR = { k: 'PAR', n: '막대 값', gr: '', ins: [], out: 'n', ps: [['값', 0, 0, 1]], f: (I, K) => `return vec4(${K[0]});`, base: 1, hide: 1 };
    B.IN = { k: 'IN', n: '들어오는 것', ins: [], out: '*', ps: [], base: 1, hide: 1 };
    /* 엮을 때마다 위에 넣는 도우미 */
    const PRE = 'float gI=0.;vec2 U2(vec2 p){return vec2(p.x/400.+.5,.5-p.y/400.);}vec2 W2(vec2 u){return vec2((u.x-.5)*400.,(.5-u.y)*400.);}vec4 D0(vec2 p){return vec4(0.);}vec4 D1(vec2 p){return vec4(1.);}vec4 DH(vec2 p){return vec4(.5);}vec4 D2(vec2 p){return vec4(2.);}vec4 DQ3(vec2 p){return vec4(.3);}vec4 DIMG(vec2 p){return ob(p,0.);}vec4 DUV(vec2 p){return vec4(U2(p),0.,0.);}vec4 PC(float k){if(k>7.5){return vec4(floor(k/65536.),floor(mod(k,65536.)/256.),mod(k,256.),255.)/255.;}int i=int(k+.5);vec3 c=i==0?vec3(1.,.55,.75):i==1?vec3(1.,.85,.3):i==2?vec3(.45,.75,1.):i==3?vec3(.6,.9,.45):i==4?vec3(.72,.55,1.):i==5?vec3(1.):i==6?vec3(.12,.1,.12):vec3(1.,.6,.25);return vec4(c,1.);}\n';
    /* 보기 (작은 그림) : 그림 = 그대로 · 값 = 칸마다 화살표 + 바탕색 · 위치 = 휘는 모눈 · 어디에 = 노랑 · 바늘 = 시계 바늘 */
    const VIEW = {
        c: f => `return ${f}(p);`,
        n: f => `vec2 cs=vec2(100.),cc=(floor(p/cs)+.5)*cs,q=p-cc;float x=${f}(p).x,a=${f}(cc).x;float L=clamp(a*42.,-46.,46.);vec3 o3=x>=0.?mix(vec3(1.,.98,.99),vec3(1.,.78,.88),clamp(x,0.,1.)):mix(vec3(1.,.98,.99),vec3(.78,.85,1.),clamp(-x,0.,1.));float sh=(abs(q.y)<5.&&q.x*sign(L)>=0.&&abs(q.x)<=abs(L))?1.:0.;o3=mix(o3,vec3(.4),max(sh,smoothstep(8.,6.,length(q))*.7));o3=mix(o3,vec3(.35,.26,.66),smoothstep(14.,11.,length(q-vec2(L,0.))));return vec4(o3,1.);`,
        v: f => `vec2 u=${f}(p).xy;vec4 c=ob(W2(u),0.);vec2 g=abs(fract(u*6.)-.5);float l=smoothstep(.44,.49,max(g.x,g.y))*.22;vec4 o=over(c,vec4(1.,.98,.99,1.));o.rgb=mix(o.rgb,vec3(.4,.3,.62),l);return o;`,
        m: f => `float m=clamp(${f}(p).x,0.,1.);vec4 g=ob(p,0.)*.3;return over(vec4(1.,.78,.2,1.)*m*.9,g);`,
        p0: f => `float x=${f}(vec2(0.)).x;float t=clamp((x+256.)/512.,0.,1.)*16777215.;return vec4(floor(t/65536.),floor(mod(t,65536.)/256.),mod(floor(t),256.),255.)/255.;`,
        p1: f => `float x=${f}(vec2(0.)).y;float t=clamp((x+256.)/512.,0.,1.)*16777215.;return vec4(floor(t/65536.),floor(mod(t,65536.)/256.),mod(floor(t),256.),255.)/255.;`,
        nc: f => `float x=${f}(p).x;vec4 b=ob(p,0.);vec3 base=mix(vec3(1.,.98,.99),b.rgb/max(b.a,.001),b.a*.4);vec3 c=x>=0.?mix(base,vec3(.86,.3,.56),clamp(x,0.,1.)*.85):mix(base,vec3(.33,.47,.9),clamp(-x,0.,1.)*.85);return vec4(c,1.);`,
        o: f => `vec2 cs=vec2(118.),cc=(floor(p/cs)+.5)*cs,q=p-cc;vec2 dv=${f}(cc).xy*vec2(1.,-1.);float L=length(dv),len=clamp(L*700.,0.,40.);vec3 o3=mix(vec3(1.,.98,.99),ob(p,0.).rgb,ob(p,0.).a*.25);if(len>2.){vec2 d=dv/L,n=vec2(-d.y,d.x);float a=dot(q,d),c=abs(dot(q,n));float sh=step(-len,a)*step(a,len*.45)*smoothstep(5.,3.,c);float hd=step(len*.45,a)*step(a,len+8.)*step(c,(len+8.-a)*.62);o3=mix(o3,vec3(.35,.26,.66),max(sh,hd));}else o3=mix(o3,vec3(.35,.26,.66),smoothstep(7.,4.,length(q)));return vec4(o3,1.);`,
        d: f => `vec2 cs=vec2(118.),cc=(floor(p/cs)+.5)*cs,q=p-cc;vec2 dv=${f}(cc).xy*vec2(1.,-1.);float L=length(dv);vec3 o3=vec3(1.,.98,.99);if(L>1e-4){vec2 d=dv/L,n=vec2(-d.y,d.x);float a=dot(q,d),c=abs(dot(q,n));float sh=step(-34.,a)*step(a,16.)*smoothstep(5.,3.,c);float hd=step(16.,a)*step(a,38.)*step(c,(38.-a)*.62);o3=mix(o3,vec3(.35,.26,.66),max(sh,hd));}else o3=mix(o3,vec3(.35,.26,.66),smoothstep(8.,5.,length(q)));return vec4(o3,1.);`,
        u: f => `float x=${f}(vec2(0.)).x;vec2 q=p;float L=clamp(x,-1.2,1.2)*150.;float sh=(abs(q.y)<9.&&q.x*sign(L)>=0.&&abs(q.x)<=abs(L))?1.:0.;vec3 o3=mix(vec3(1.,.98,.99),vec3(.94,.9,.98),smoothstep(3.,0.,abs(q.y))*.0+step(abs(q.x),180.)*step(abs(q.y),1.5)*.8);o3=mix(o3,vec3(.42,.32,.7),max(sh,smoothstep(16.,12.,length(q))));o3=mix(o3,vec3(.35,.26,.66),smoothstep(24.,19.,length(q-vec2(L,0.))));return vec4(o3,1.);`,
        k: f => `float a=${f}(vec2(0.)).x;vec2 q=p;float R=150.;vec2 h=vec2(sin(a),-cos(a))*R*.82;float t=clamp(dot(q,h)/dot(h,h),0.,1.);float l=smoothstep(12.,8.,length(q-h*t)),ring=smoothstep(7.,3.,abs(length(q)-R));vec3 o3=vec3(1.,.98,.99);o3=mix(o3,vec3(.45),ring);o3=mix(o3,vec3(.36),l);o3=mix(o3,vec3(.36),smoothstep(14.,10.,length(q)));return vec4(o3,1.);`,
        a: f => `vec2 cs=vec2(100.),cc=(floor(p/cs)+.5)*cs,q=p-cc;float a=${f}(cc).x,R=36.;vec2 h=vec2(sin(a),-cos(a))*R;float t=clamp(dot(q,h)/dot(h,h),0.,1.);float l=smoothstep(5.,2.5,length(q-h*t)),ring=smoothstep(3.,0.,abs(length(q)-R*1.15))*.6;vec3 o3=mix(vec3(1.,.98,.99),vec3(.7,.65,.85),ring);o3=mix(o3,vec3(.36),l);o3=mix(o3,vec3(.35,.26,.66),smoothstep(9.,6.,length(q-h)));return vec4(o3,1.);`
    };
    /* ---- 모양 (점 모양) : 그림 c · 값 n · 위치 v · 어디에 m · 넣은 대로 * (첫 '*' 입구를 따라가요) ---- */
    function kindOf(g, id, seen) {
        const n = g.n.find(x => x.id === id); if (!n) return 'n'; const D = defOf(n.t); if (!D) return 'n';
        if (n.t === 'GET') { const m = g.n.find(x => x.t === 'NAME' && Math.round(+x.p[0] || 0) === Math.round(+n.p[0] || 0)); return m && m !== n && !(seen && seen.has(m.id)) ? kindOf(g, m.id, new Set([...(seen || []), id])) : '*'; }
        if (D.out !== '*') return D.out; seen = seen || new Set(); if (seen.has(id)) return 'n'; seen.add(id);
        /* 넣은 대로 = 들어온 것 중 큰 쪽 (그림 > 위치 > 값 · 셰이더 규칙) */
        if (D.pic == null && !D.fo) { const K = D.ins.map((q, j) => q[1] === '*' && n.i[j] ? kindOf(g, n.i[j], new Set(seen)) : null);
            return K.includes('c') ? 'c' : K.includes('v') ? 'v' : K.includes('n') ? 'n' : D.ins.some((q, j) => q[1] === '*' && q[2] === 'IMG' && !n.i[j]) ? 'c' : '*'; }
        const j = D.pic != null ? D.pic : 1, s = j >= 0 ? n.i[j] : null; return s ? kindOf(g, s, seen) : (D.pic != null ? 'c' : '*');
    }
    const angOf = (g, id, seen) => { const n = g.n.find(x => x.id === id); if (!n) return false; const D = defOf(n.t); if (D && D.ang) return true; if (!['ADD', 'SUB', 'MUL', 'NAME', 'GET'].includes(n.t)) return false; seen = seen || new Set(); if (seen.has(id)) return false; seen.add(id); return n.i.some(s => s && angOf(g, s, seen)); };
    /* 위치마다 같은 값인가 (시계 · 시간 · 숫자처럼) → 작은 그림을 하나로 (도련 12-22 '시안은 심플했는데 만든 건 정신없어') */
    const SPACE = { UV: 1, GOM: 1, SD: 1, HH: 1, DUV: 1 }, DUNI = { Z: 1, O: 1, N: 1 };
    function uniIn(N, map, id, IN, seen) {
        const n = map[id]; if (!n) return true; if (n.t === 'IN') return IN(n.p[0]); if (SPACE[n.t]) return false; if (n.t === 'NUM' || n.t === 'PAR' || n.t === 'TIME' || n.t === 'UNI' || n.t === 'COLC') return true;
        seen = seen || new Set(); if (seen.has(id)) return true; seen.add(id); const D = defOf(n.t); if (!D) return true;
        const inn = j => { const s = n.i[j]; if (s != null && s !== '') return uniIn(N, map, s, IN, seen); const q = D.ins[j]; if (D.base) return !!DUNI[q[2]] || /^P\d$/.test(q[2]); const dp = parse(q[2]); return uniIn(dp.n, mapOf(dp.n), dp.out, () => true); };
        if (D.base) { if (n.t === 'GET' || n.t === 'NAME') return true; return D.ins.every((q, j) => inn(j)); }
        const P2 = parse(D.src); return uniIn(P2.n, mapOf(P2.n), P2.out, N2 => inn(N2));
    }
    function uni(g, id) { const map = mapOf(g.n), n = map[id]; if (n && n.t === 'GET') { const m = g.n.find(x => x.t === 'NAME' && Math.round(+x.p[0] || 0) === Math.round(+n.p[0] || 0)); return m && m.i[0] ? uniIn(g.n, map, m.i[0], () => true) : true; } return uniIn(g.n, map, id, () => true); }
    const DIRT = { NORM: 1, REFL: 1, REFR: 1 }, dirOf = (N, id) => { const n = N.find(x => x.id === id); return !!n && (DIRT[n.t] || N.some(m => DIRT[m.t] && m.i.includes(id))); };
    const offOf = (N, id) => N.some(m => (m.t === 'ADD' || m.t === 'SUB') && m.i.includes(id) && m.i.some(z => { const k = N.find(x => x.id === z); return z !== id && k && k.t === 'UV'; }));
    const fit = (a, b) => a === '*' || b === '*' || a === b || (a !== 'c' && b !== 'c' && a !== 'v' && b !== 'v');
    const exact = (a, b) => a === b || a === '*' || b === '*';
    /* ---- 🔗 자동 연결 (도련 12-22) : X 를 막 놓았어요 → 이어진 것들 [{ src, dst, j }] ----
       1) 그림을 받아 그림을 내는 카드 = 곰 → … → 종이 줄 끝에 끼워요 (비어 있는 그림 칸이 있으면 거기 먼저)
       2) 빈 입구 ← 아직 아무 데도 안 쓴 출구 중 가장 최근 것 (같은 모양 먼저)
       3) 출구 → 빈 입구가 있는 가장 최근 카드 (위쪽 줄은 빼고) */
    function deps(g, id, S) { S = S || new Set(); const n = g.n.find(x => x.id === id); if (!n) return S; n.i.forEach(s => { if (s && !S.has(s)) { S.add(s); deps(g, s, S); } }); return S; }
    const used = (g, id) => g.n.some(n => n.i.includes(id));
    function autoTo(g, X, to) {                                                 // 빈 칸을 골라서 놓았어요 → 그 칸에 바로 (자기 입구만 자동)
        const D = defOf(X.t), L = [], H = g.n.find(n => n.id === to.id); if (!H) return auto(g, X); const HD = defOf(H.t), ci = D.ins.findIndex(q => q[1] === 'c');
        if (ci >= 0 && (D.out === 'c')) { const mj = HD ? HD.ins.findIndex(q => q[1] === 'c') : -1, src = (mj >= 0 && mj !== to.j && H.i[mj]) || 'g'; X.i[ci] = src; L.push({ src, dst: X.id, j: ci }); }
        const rec = g.n.filter(n => n.id !== X.id && n.t !== 'OUT').sort((a, b) => (b.s || 0) - (a.s || 0));
        D.ins.forEach((q, j) => { if (X.i[j] || q[1] === 'c') return; const c = rec.find(n => n.id !== 'g' && n.id !== H.id && !used(g, n.id) && !deps(g, n.id).has(X.id) && exact(kindOf(g, n.id), q[1]) && kindOf(g, n.id) !== 'c'); if (c) { X.i[j] = c.id; L.push({ src: c.id, dst: X.id, j }); } });
        H.i[to.j] = X.id; L.push({ src: X.id, dst: H.id, j: to.j }); return L;
    }
    function autoFrom(g, X, from) {                                             // 카드 출구를 고르고 놓았어요 → 그 출구를 새 카드의 맞는 칸에 · 나머지는 자동
        const D = defOf(X.t), fk = kindOf(g, from), f2 = fk === '*' ? 'n' : fk; let j = D.ins.findIndex(q => q[1] !== 'c' && q[1] === f2); if (j < 0) j = D.ins.findIndex(q => q[1] !== 'c' && (q[1] === '*' || fit(f2, q[1]))); if (j < 0 && f2 === 'c') j = D.ins.findIndex(q => q[1] === 'c' || q[1] === '*');
        const L = []; if (j >= 0) { X.i[j] = from; L.push({ src: from, dst: X.id, j }); } return L.concat(auto(g, X).filter(l => !(l.dst === X.id && l.j === j)));
    }
    function auto(g, X) {
        const D = defOf(X.t), L = [], rec = g.n.filter(n => n.id !== X.id && n.t !== 'OUT').sort((a, b) => (b.s || 0) - (a.s || 0)), byId = id => g.n.find(n => n.id === id);
        /* 그림을 받는 게 기본인 '넣은 대로' 카드 (반복 · 변화) = 그림 카드처럼 줄에 끼워요 (도련 12-22 '부품에선 결과에 들어가는데 기본에선 안 돼') */
        const pk = D.pic != null || (D.out === '*' && D.ins[0] && D.ins[0][1] === '*' && D.ins[0][2] === 'IMG'), ci = D.pic != null ? D.pic : pk ? 0 : D.ins.findIndex(q => q[1] === 'c'), pic = (D.out === 'c' || pk) && ci >= 0;
        if (pic) {
            let host = null, hj = -1;
            for (const h of rec) { const H = defOf(h.t); const j = H ? H.ins.findIndex((q, k) => q[1] === 'c' && !h.i[k] && !(H.ins.findIndex(z => z[1] === 'c') === k && H.out === 'c')) : -1; if (j >= 0) { host = h; hj = j; break; } }
            if (host) { const H = defOf(host.t), mj = H.ins.findIndex(q => q[1] === 'c'), src = (mj !== hj && host.i[mj]) || 'g'; X.i[ci] = src; L.push({ src, dst: X.id, j: ci }); host.i[hj] = X.id; L.push({ src: X.id, dst: host.id, j: hj }); }
            else { const o = byId('out'); X.i[ci] = o.i[0] || 'g'; L.push({ src: X.i[ci], dst: X.id, j: ci }); o.i[0] = X.id; L.push({ src: X.id, dst: 'out', j: 0 }); }
        }
        D.ins.forEach((q, j) => {
            if (X.i[j] || q[1] === 'c' || (pic && j === ci)) return; const ok = n => !used(g, n.id) && !deps(g, n.id).has(X.id) && n.id !== 'g';
            const c = rec.find(n => ok(n) && exact(kindOf(g, n.id), q[1]) && (q[1] !== '*' || kindOf(g, n.id) !== 'c')) || rec.find(n => ok(n) && fit(kindOf(g, n.id), q[1]) && kindOf(g, n.id) !== 'c');
            if (c) { X.i[j] = c.id; L.push({ src: c.id, dst: X.id, j }); }
        });
        /* 2-1) 받을 게 없으면 = 가장 최근 카드와 그 다음 카드 사이에 끼워요 (시계 → 옆 밀기 에 왕복을 놓으면 시계 → 왕복 → 옆 밀기) */
        if (!pic && D.ins.length && !D.ins.some((q, j) => X.i[j])) {
            const R = rec.find(n => n.id !== 'g' && used(g, n.id) && !deps(g, n.id).has(X.id));
            if (R) { const kr = kindOf(g, R.id), jj = D.ins.findIndex(q => q[1] !== 'c' && exact(kr, q[1])), cons = g.n.find(h => h.id !== X.id && h.i.includes(R.id));
                if (jj >= 0 && cons) { const j = cons.i.indexOf(R.id), C = defOf(cons.t), hk = cons.t === 'OUT' ? 'c' : C ? C.ins[j][1] : '*'; X.i[jj] = R.id; const k2 = kindOf(g, X.id);
                    if (exact(k2, hk) && (k2 === 'c') === (hk === 'c' || (hk === '*' && k2 === 'c'))) { cons.i[j] = X.id; L.push({ src: R.id, dst: X.id, j: jj }, { src: X.id, dst: cons.id, j }); } else X.i[jj] = null; } }
        }
        const ko = kindOf(g, X.id);
        if (!pic && !used(g, X.id)) {
            const up = deps(g, X.id);
            const pick = test => { for (const h of rec) { if (up.has(h.id)) continue; const H = defOf(h.t); if (!H) continue; const j = H.ins.findIndex((q, k) => !h.i[k] && test(q[1]) && !(q[1] === 'c' && H.ins.findIndex(z => z[1] === 'c') === k && H.out === 'c')); if (j >= 0) return [h, j]; } return null; };
            const r = ko === 'c' ? pick(k => k === 'c' || k === '*') : pick(k => exact(ko, k) && k !== 'c') || pick(k => fit(ko, k) && k !== 'c');
            if (r) { r[0].i[r[1]] = X.id; L.push({ src: X.id, dst: r[0].id, j: r[1] }); }
        }
        return L;
    }
    /* ❌ 빼기 = 끊긴 곳은 그 카드가 받던 것 (같은 모양) 으로 다시 이어요 */
    function drop(g, id) {
        const X = g.n.find(n => n.id === id); if (!X || id === 'g' || id === 'out') return [];
        const D = defOf(X.t), fix = []; g.n = g.n.filter(n => n !== X);
        g.n.forEach(h => h.i.forEach((s, j) => { if (s !== id) return; const H = defOf(h.t), k = h.t === 'OUT' ? 'c' : H ? H.ins[j][1] : '*'; const r = X.i.find((z, m) => z && D && fit(D.ins[m] ? D.ins[m][1] : '*', k) && (k !== 'c' || kindOf(g, z) === 'c')) || (k === 'c' && h.t === 'OUT' ? 'g' : null); h.i[j] = r; if (r) fix.push(h.id + ':' + j); }));
        return fix;
    }
    /* ---- 그래프 다루기 ---- */
    const blank = () => ({ v: 1, n: [{ id: 'g', t: 'GOM', i: [], p: [], x: 24, y: 520, s: 0 }, { id: 'out', t: 'OUT', i: ['g'], p: [], x: 760, y: 520, s: 0 }] });
    B.OUT = { k: 'OUT', n: '종이 (결과)', ins: [['그림', 'c', 'IMG']], out: 'c', ps: [], base: 1, hide: 1, f: I => `return ${I[0]}(p);` };
    const sig = g => { const s = JSON.stringify(g.n.map(n => [n.id, n.t, n.i, n.t === 'NAME' || n.t === 'GET' ? Math.round(+n.p[0] || 0) : 0])); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
    const npOf = g => { const a = new Float32Array(256); g.n.slice(0, 64).forEach((n, i) => (n.p || []).slice(0, 4).forEach((v, j) => { a[i * 4 + j] = +v || 0; })); return a; };
    const clean = g => ({ v: 1, n: g.n.map(n => ({ id: n.id, t: n.t, i: n.i.slice(), p: (n.p || []).map(v => Math.round(+v * 1000) / 1000), x: Math.round(n.x || 0), y: Math.round(n.y || 0), s: n.s || 0 })) });
    let NK = 0; const KC = new Map();
    /* 필터 종류로 엮기 (envfx 가 부르는 곳) → 글쇠 */
    function reg(g, view) {
        if (!g || !Array.isArray(g.n) || !window.EnvFx) return null; const key = 'u' + sig(g) + (g.lit ? 'L' + JSON.stringify(g.n.map(n => n.p)).length : '') + (view ? '~' + view.id + view.k : '');
        if (KC.has(key)) return key;
        let C; try { C = compile(g, { also: view && g.n.some(n => n.id === view.id) ? [view.id] : [], lit: !!g.lit }); } catch (e) { console.warn('🧩 노드 엮기', e); window.NodeFx.err = String(e && e.message || e); return null; } if (!view) window.NodeFx.err = '';
        const f = view ? C.fn(view.id) || (view.id === 'out' ? C.out : null) : C.out;
        const body = view ? (f ? VIEW[view.k](f) : 'return vec4(0.);') : `return ${C.out}(p);`;
        const K = { k: 1000 + (NK++), n: (g.nm || '내 필터'), gr: '내 필터', mv: C.mv ? 1 : 0, sec: 1, gl: body, pre: PRE + C.pre, np: npOf, node: 1, tip: C.mv ? '움직여요' : '멈춘 그림이에요' };
        EnvFx.addKind(key, K); KC.set(key, K); return key;
    }
    /* 칸 힌트 + 추천 카드 (도련 12-22 '방향 · 벽이 메뉴에서 뭔지 모르겠어') */
    const HINTK = { c: ['그림', ['GOM', 'solid', 'band']], n: ['숫자 값', ['NUM', 'clock', 'gv', 'UNI']], m: ['어디에 (노란 곳)', ['mc', 'mg', 'me', 'ms']], v: ['위치 · 방향', ['UV', 'VEC2', 'raydir']], '*': ['넣은 대로', ['NUM', 'clock', 'UV', 'GOM']] };
    const HINT = { REFL: [['빛이 가는 쪽', ['raydir', 'VEC2', 'UV']], ['면이 보는 쪽', ['nup', 'nside', 'nbulge']]], REFR: [['빛이 가는 쪽', ['raydir', 'VEC2', 'UV']], ['면이 보는 쪽', ['nup', 'nside', 'nbulge']]], NORM: [['방향으로 만들 위치', ['UV', 'VEC2']]], TEX: [['그림', ['GOM']], ['어디서 가져올지 (위치)', ['UV', 'VEC2', 'ADD']]], MAT: [['돌릴 위치', ['UV']], ['각도', ['clock', 'NUM', 'wave']]] };
    const hint = (t, j) => { const D = defOf(t); if (!D || !D.ins[j]) return null; const h = HINT[t] && HINT[t][j]; const q = D.ins[j]; return h ? { t: h[0], r: h[1], k: q[1] } : { t: (HINTK[q[1]] || HINTK['*'])[0], r: (HINTK[q[1]] || HINTK['*'])[1], k: q[1] }; };
    window.NodeFx = { autoFrom, fits: (a, b) => exact(a, b) || fit(a, b), exact, autoTo, hint, offOf, dirOf, uni, B, BL, P, PL, INFO, INFO3, PAL, parse, compile, reg, kindOf, angOf, auto, drop, deps, blank, clean, sig, npOf, defOf, VIEW, PRE };
})();
